package repository

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"healthtrack/internal/model"
)

type RecordRepository struct {
	db *sql.DB
}

func NewRecordRepository(db *sql.DB) *RecordRepository {
	return &RecordRepository{db: db}
}

const healthRecordSelectColumns = `id, user_id, record_date, weight_am, weight_pm, waist_size,
	sleep_start_time, sleep_end_time, sleep_hours, sleep_tag,
	journal_text, activity_tags,
	sleep_bed_time, sleep_wake_time, exercise_json, cold_shower_json, concerta_json,
	morning_light, steps, lunch_json,
	created_at, updated_at`

const healthRecordInsertSQL = `
	INSERT INTO health_records (
		user_id, record_date, weight_am, weight_pm, waist_size,
		sleep_start_time, sleep_end_time, sleep_hours, sleep_tag,
		journal_text, activity_tags,
		sleep_bed_time, sleep_wake_time, exercise_json, cold_shower_json, concerta_json,
		morning_light, steps, lunch_json,
		updated_at
	) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
`

const healthRecordUpdateSQL = `
	UPDATE health_records SET
		weight_am = ?, weight_pm = ?, waist_size = ?,
		sleep_start_time = ?, sleep_end_time = ?, sleep_hours = ?, sleep_tag = ?,
		journal_text = ?, activity_tags = ?,
		sleep_bed_time = ?, sleep_wake_time = ?, exercise_json = ?, cold_shower_json = ?, concerta_json = ?,
		morning_light = ?, steps = ?, lunch_json = ?,
		updated_at = CURRENT_TIMESTAMP
	WHERE user_id = ? AND record_date = ?
`

type rowScanner interface {
	Scan(dest ...any) error
}

type recordQuerier interface {
	QueryRow(query string, args ...any) *sql.Row
	Query(query string, args ...any) (*sql.Rows, error)
}

func unmarshalExt[T any](ns sql.NullString) *T {
	if !ns.Valid || ns.String == "" || ns.String == "{}" {
		return nil
	}
	var out T
	if err := json.Unmarshal([]byte(ns.String), &out); err != nil {
		return nil
	}
	return &out
}

func coalescePtr[T any](newVal, oldVal *T) *T {
	if newVal != nil {
		return newVal
	}
	return oldVal
}

func marshalExt[T any](newVal, oldVal *T) string {
	target := newVal
	if target == nil {
		target = oldVal
	}
	if target == nil {
		return "{}"
	}
	b, err := json.Marshal(target)
	if err != nil {
		return "{}"
	}
	return string(b)
}

func scanHealthRecord(s rowScanner) (*model.HealthRecord, error) {
	rec := &model.HealthRecord{}
	var journalText, activityTags sql.NullString
	var sleepBedTime, sleepWakeTime, exerciseJSON, coldShowerJSON, concertaJSON sql.NullString
	var morningLight, steps sql.NullInt64
	var lunchJSON sql.NullString
	var createdAt, updatedAt string

	err := s.Scan(
		&rec.ID, &rec.UserID, &rec.RecordDate,
		&rec.WeightAM, &rec.WeightPM, &rec.WaistSize,
		&rec.SleepStartTime, &rec.SleepEndTime, &rec.SleepHours,
		&rec.SleepTag, &journalText, &activityTags,
		&sleepBedTime, &sleepWakeTime, &exerciseJSON, &coldShowerJSON, &concertaJSON,
		&morningLight, &steps, &lunchJSON,
		&createdAt, &updatedAt,
	)
	if err != nil {
		return nil, err
	}

	if journalText.Valid {
		rec.JournalText = journalText.String
	}
	if activityTags.Valid {
		rec.ActivityTags = activityTags.String
	}

	// 映射就寝与起床时间（空字符串视作未填写，回落到兼容列）
	if rec.SleepStartTime != nil && *rec.SleepStartTime == "" {
		rec.SleepStartTime = nil
	}
	if rec.SleepStartTime == nil && sleepBedTime.Valid && sleepBedTime.String != "" {
		val := sleepBedTime.String
		rec.SleepStartTime = &val
	}
	if rec.SleepEndTime != nil && *rec.SleepEndTime == "" {
		rec.SleepEndTime = nil
	}
	if rec.SleepEndTime == nil && sleepWakeTime.Valid && sleepWakeTime.String != "" {
		val := sleepWakeTime.String
		rec.SleepEndTime = &val
	}

	// 解析生物黑客 JSON
	rec.Exercise = unmarshalExt[model.ExerciseDetail](exerciseJSON)
	rec.ColdShower = unmarshalExt[model.ColdShowerDetail](coldShowerJSON)
	rec.Concerta = unmarshalExt[model.ConcertaDetail](concertaJSON)
	if morningLight.Valid {
		v := morningLight.Int64 != 0
		rec.MorningLight = &v
	}
	if steps.Valid {
		v := int(steps.Int64)
		rec.Steps = &v
	}
	rec.Lunch = unmarshalExt[model.LunchDetail](lunchJSON)

	rec.CreatedAt = parseSQLiteTime(createdAt)
	rec.UpdatedAt = parseSQLiteTime(updatedAt)

	return rec, nil
}

func getByDateWith(q recordQuerier, userID int64, dateStr string) (*model.HealthRecord, error) {
	query := fmt.Sprintf(`
	SELECT %s
	FROM health_records
	WHERE user_id = ? AND record_date = ?
	LIMIT 1
	`, healthRecordSelectColumns)

	rec, err := scanHealthRecord(q.QueryRow(query, userID, dateStr))
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // 记录不存在
		}
		return nil, fmt.Errorf("查询记录失败: %w", err)
	}
	return rec, nil
}

// GetByDate 根据用户ID和日期查询单条记录
func (r *RecordRepository) GetByDate(userID int64, dateStr string) (*model.HealthRecord, error) {
	return getByDateWith(r.db, userID, dateStr)
}

// SaveOrMerge 保存或增量合并单日记录 (单事务 UPSERT)
func (r *RecordRepository) SaveOrMerge(userID int64, dto *model.SaveRecordDTO, sleepTag string, activityTags string) (*model.HealthRecord, error) {
	tx, err := r.db.Begin()
	if err != nil {
		return nil, fmt.Errorf("开启记录事务失败: %w", err)
	}
	defer func() { _ = tx.Rollback() }()

	existing, err := getByDateWith(tx, userID, dto.RecordDate)
	if err != nil {
		return nil, err
	}

	if dto.Exercise != nil {
		// 落库前把多选类型规范化为 Types 并把兼容字段 Type 同步为首个类型
		dto.Exercise.SyncLegacyType()
	}
	if dto.ColdShower != nil {
		dto.ColdShower.NormalizeLiveInput()
	}

	if existing == nil {
		if _, err := tx.Exec(healthRecordInsertSQL,
			userID, dto.RecordDate, dto.WeightAM, dto.WeightPM, dto.WaistSize,
			dto.SleepStartTime, dto.SleepEndTime, dto.SleepHours, sleepTag,
			stringValue(dto.JournalText), activityTags,
			stringValue(dto.SleepStartTime), stringValue(dto.SleepEndTime),
			marshalExt(dto.Exercise, nil), marshalExt(dto.ColdShower, nil), marshalExt(dto.Concerta, nil),
			dto.MorningLight, dto.Steps, marshalExt(dto.Lunch, nil),
		); err != nil {
			return nil, fmt.Errorf("新增记录失败: %w", err)
		}
	} else {
		// 增量合并更新 (非空字段覆盖，空字段保留旧值)
		sleepStart := coalescePtr(dto.SleepStartTime, existing.SleepStartTime)
		sleepEnd := coalescePtr(dto.SleepEndTime, existing.SleepEndTime)

		tag := existing.SleepTag
		if dto.SleepStartTime != nil {
			tag = sleepTag
		}

		journal := existing.JournalText
		if dto.JournalText != nil {
			journal = *dto.JournalText
		}

		actTags := existing.ActivityTags
		if activityTags != "" {
			actTags = activityTags
		}

		// 晨光 / 步数 / 午餐以本次提交的整份表单为准：nil 即写 NULL（当天未记录 / 断点），
		// 这样「留空」才能真正清除历史值，不会被 merge 逻辑保留。
		if _, err := tx.Exec(healthRecordUpdateSQL,
			coalescePtr(dto.WeightAM, existing.WeightAM),
			coalescePtr(dto.WeightPM, existing.WeightPM),
			coalescePtr(dto.WaistSize, existing.WaistSize),
			sleepStart, sleepEnd, coalescePtr(dto.SleepHours, existing.SleepHours), tag,
			journal, actTags,
			stringValue(sleepStart), stringValue(sleepEnd),
			marshalExt(dto.Exercise, existing.Exercise),
			marshalExt(dto.ColdShower, existing.ColdShower),
			marshalExt(dto.Concerta, existing.Concerta),
			dto.MorningLight, dto.Steps, marshalExt(dto.Lunch, nil),
			userID, dto.RecordDate,
		); err != nil {
			return nil, fmt.Errorf("更新记录失败: %w", err)
		}
	}

	saved, err := getByDateWith(tx, userID, dto.RecordDate)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("提交记录事务失败: %w", err)
	}
	return saved, nil
}

func getRangeWith(q recordQuerier, userID int64, startDate, endDate string) ([]*model.HealthRecord, error) {
	query := fmt.Sprintf(`
	SELECT %s
	FROM health_records
	WHERE user_id = ? AND record_date >= ? AND record_date <= ?
	ORDER BY record_date ASC
	`, healthRecordSelectColumns)
	rows, err := q.Query(query, userID, startDate, endDate)
	if err != nil {
		return nil, fmt.Errorf("查询历史记录失败: %w", err)
	}
	defer rows.Close()

	var records []*model.HealthRecord
	for rows.Next() {
		rec, err := scanHealthRecord(rows)
		if err != nil {
			return nil, fmt.Errorf("扫描记录数据失败: %w", err)
		}
		records = append(records, rec)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("遍历历史记录失败: %w", err)
	}

	return records, nil
}

// GetRange 查询指定日期区间内的所有记录 (升序排列便于图表绘制)
func (r *RecordRepository) GetRange(userID int64, startDate, endDate string) ([]*model.HealthRecord, error) {
	return getRangeWith(r.db, userID, startDate, endDate)
}

// GetAll 导出全量数据
func (r *RecordRepository) GetAll(userID int64) ([]*model.HealthRecord, error) {
	return r.GetRange(userID, "1970-01-01", "2099-12-31")
}

// ImportUpsertRow 批量导入的写入单元：已完成预检、可直接落库的一行。
// ClearFields 为显式清空标记（CSV 中的 - / null），两种冲突模式下都会清空对应字段。
type ImportUpsertRow struct {
	Date            string
	DTO             model.SaveRecordDTO
	ClearFields     []string
	ActivityTags    string
	HasActivityTags bool
	SleepTag        string
}

// ImportUpsertSummary 睡前小结的写入单元。照片不参与导入，PhotoID 保持为空。
type ImportUpsertSummary struct {
	Date      string
	DoneItems []string
	NoteText  string
	Score     int
}

// ImportWriteCounts 批量写入的实际行数。
type ImportWriteCounts struct {
	Inserted        int
	Updated         int
	SummaryInserted int
	SummaryUpdated  int
}

// importExistingSummary 事务内读取的既有睡前小结。
type importExistingSummary struct {
	done  [3]string
	note  string
	score int
}

// ImportUpsertBatch 在单个事务内批量写入导入数据（健康记录 + 睡前小结）。
// 事务内先读既有记录再写，任何一步失败都会整体回滚（保证 0 行写入）。
// conflictMode 决定缺失字段的处理：merge 保留旧值，overwrite 清空；
// 运动 / 冷水澡 / 专注达等结构化扩展字段仅在导入数据中携带时覆盖，不会被清空。
func (r *RecordRepository) ImportUpsertBatch(userID int64, rows []ImportUpsertRow, summaries []ImportUpsertSummary, conflictMode string) (ImportWriteCounts, error) {
	var counts ImportWriteCounts
	if len(rows) == 0 && len(summaries) == 0 {
		return counts, nil
	}

	tx, err := r.db.Begin()
	if err != nil {
		return counts, fmt.Errorf("开启导入事务失败: %w", err)
	}
	defer func() { _ = tx.Rollback() }()

	minDate, maxDate := "", ""
	extendRange := func(date string) {
		if date == "" {
			return
		}
		if minDate == "" || date < minDate {
			minDate = date
		}
		if maxDate == "" || date > maxDate {
			maxDate = date
		}
	}
	for i := range rows {
		extendRange(rows[i].Date)
	}
	for i := range summaries {
		extendRange(summaries[i].Date)
	}

	existing, err := importExistingRecords(tx, userID, minDate, maxDate)
	if err != nil {
		return counts, err
	}
	existingSummaries, err := importExistingSummaries(tx, userID, minDate, maxDate)
	if err != nil {
		return counts, err
	}

	for i := range rows {
		row := &rows[i]
		old := existing[row.Date]
		if old == nil {
			if err := importInsertRecord(tx, userID, row); err != nil {
				return ImportWriteCounts{}, err
			}
			counts.Inserted++
			continue
		}
		if err := importUpdateRecord(tx, userID, row, old, conflictMode); err != nil {
			return ImportWriteCounts{}, err
		}
		counts.Updated++
	}

	counts.SummaryInserted, counts.SummaryUpdated, err = importWriteSummaries(tx, userID, summaries, existingSummaries, conflictMode)
	if err != nil {
		return ImportWriteCounts{}, err
	}

	if err := tx.Commit(); err != nil {
		return ImportWriteCounts{}, fmt.Errorf("提交导入事务失败: %w", err)
	}
	return counts, nil
}

// importExistingRecords 事务内取出日期区间内的既有记录，按日期建索引。
func importExistingRecords(tx *sql.Tx, userID int64, minDate, maxDate string) (map[string]*model.HealthRecord, error) {
	result := make(map[string]*model.HealthRecord)
	if minDate == "" {
		return result, nil
	}
	records, err := getRangeWith(tx, userID, minDate, maxDate)
	if err != nil {
		return nil, fmt.Errorf("读取导入目标记录失败: %w", err)
	}
	for _, rec := range records {
		result[rec.RecordDate] = rec
	}
	return result, nil
}

// importExistingSummaries 事务内取出日期区间内的既有睡前小结。
func importExistingSummaries(tx *sql.Tx, userID int64, minDate, maxDate string) (map[string]*importExistingSummary, error) {
	result := make(map[string]*importExistingSummary)
	if minDate == "" {
		return result, nil
	}
	rows, err := tx.Query(`
		SELECT record_date, COALESCE(done_1, ''), COALESCE(done_2, ''), COALESCE(done_3, ''),
		       COALESCE(note_text, ''), COALESCE(score, 0)
		FROM evening_summaries
		WHERE user_id = ? AND record_date >= ? AND record_date <= ?
	`, userID, minDate, maxDate)
	if err != nil {
		return nil, fmt.Errorf("读取导入目标小结失败: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		rec := &importExistingSummary{}
		var date string
		if err := rows.Scan(&date, &rec.done[0], &rec.done[1], &rec.done[2], &rec.note, &rec.score); err != nil {
			return nil, fmt.Errorf("扫描导入目标小结失败: %w", err)
		}
		result[date] = rec
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("遍历导入目标小结失败: %w", err)
	}
	return result, nil
}

// importWriteSummaries 写入睡前小结，返回新增与更新数量。
func importWriteSummaries(tx *sql.Tx, userID int64, summaries []ImportUpsertSummary, existing map[string]*importExistingSummary, mode string) (int, int, error) {
	inserted, updated := 0, 0
	for i := range summaries {
		s := &summaries[i]
		done := summaryDoneItems(s.DoneItems)
		old := existing[s.Date]
		if old == nil {
			if _, err := tx.Exec(`
				INSERT INTO evening_summaries (user_id, record_date, done_1, done_2, done_3, note_text, score, updated_at)
				VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
			`, userID, s.Date, done[0], done[1], done[2], s.NoteText, s.Score); err != nil {
				return 0, 0, fmt.Errorf("导入新增小结 %s 失败: %w", s.Date, err)
			}
			inserted++
			continue
		}

		finalDone, finalNote, finalScore := old.done, old.note, old.score
		if mode == model.ImportConflictOverwrite {
			finalDone, finalNote, finalScore = done, s.NoteText, s.Score
		} else {
			if hasDoneItems(done) {
				finalDone = done
			}
			if s.NoteText != "" {
				finalNote = s.NoteText
			}
			if s.Score > 0 {
				finalScore = s.Score
			}
		}

		if _, err := tx.Exec(`
			UPDATE evening_summaries SET
				done_1 = ?, done_2 = ?, done_3 = ?, note_text = ?, score = ?,
				updated_at = CURRENT_TIMESTAMP
			WHERE user_id = ? AND record_date = ?
		`, finalDone[0], finalDone[1], finalDone[2], finalNote, finalScore, userID, s.Date); err != nil {
			return 0, 0, fmt.Errorf("导入更新小结 %s 失败: %w", s.Date, err)
		}
		updated++
	}
	return inserted, updated, nil
}

// summaryDoneItems 把完成事项裁剪为固定 3 个槽位。
func summaryDoneItems(items []string) [3]string {
	var done [3]string
	for i := 0; i < len(items) && i < 3; i++ {
		done[i] = items[i]
	}
	return done
}

func hasDoneItems(done [3]string) bool {
	return done[0] != "" || done[1] != "" || done[2] != ""
}

// importInsertRecord 新增一行；结构化扩展字段仅在备份携带时写入。
func importInsertRecord(tx *sql.Tx, userID int64, row *ImportUpsertRow) error {
	tag := row.SleepTag
	if tag == "" {
		tag = "GREEN"
	}
	activityTags := ""
	if row.HasActivityTags {
		activityTags = row.ActivityTags
	}
	if row.DTO.Exercise != nil {
		row.DTO.Exercise.SyncLegacyType()
	}
	if row.DTO.ColdShower != nil {
		row.DTO.ColdShower.NormalizeDuration(row.Date)
	}
	_, err := tx.Exec(healthRecordInsertSQL,
		userID, row.Date, row.DTO.WeightAM, row.DTO.WeightPM, row.DTO.WaistSize,
		row.DTO.SleepStartTime, row.DTO.SleepEndTime, row.DTO.SleepHours, tag,
		stringValue(row.DTO.JournalText), activityTags,
		stringValue(row.DTO.SleepStartTime), stringValue(row.DTO.SleepEndTime),
		marshalExt(row.DTO.Exercise, nil),
		marshalExt(row.DTO.ColdShower, nil),
		marshalExt(row.DTO.Concerta, nil),
		row.DTO.MorningLight, row.DTO.Steps, marshalExt(row.DTO.Lunch, nil),
	)
	if err != nil {
		return fmt.Errorf("导入新增 %s 失败: %w", row.Date, err)
	}
	return nil
}

// importUpdateRecord 按冲突模式合并既有行。
func importUpdateRecord(tx *sql.Tx, userID int64, row *ImportUpsertRow, old *model.HealthRecord, mode string) error {
	cleared := make(map[string]bool, len(row.ClearFields))
	for _, field := range row.ClearFields {
		cleared[field] = true
	}

	weightAM := resolveImportField(mode, row.DTO.WeightAM, old.WeightAM, cleared["weight_am"])
	weightPM := resolveImportField(mode, row.DTO.WeightPM, old.WeightPM, cleared["weight_pm"])
	waistSize := resolveImportField(mode, row.DTO.WaistSize, old.WaistSize, cleared["waist_size"])
	sleepHours := resolveImportField(mode, row.DTO.SleepHours, old.SleepHours, cleared["sleep_hours"])
	sleepStart := resolveImportField(mode, row.DTO.SleepStartTime, old.SleepStartTime, cleared["sleep_start_time"])
	sleepEnd := resolveImportField(mode, row.DTO.SleepEndTime, old.SleepEndTime, cleared["sleep_end_time"])
	journal := resolveImportField(mode, row.DTO.JournalText, stringPtr(old.JournalText, old.JournalText != ""), cleared["journal_text"])

	activityTags := old.ActivityTags
	if cleared["activity_tags"] {
		activityTags = ""
	} else if row.HasActivityTags {
		activityTags = row.ActivityTags
	} else if mode == model.ImportConflictOverwrite {
		activityTags = ""
	}

	if row.DTO.Exercise != nil {
		row.DTO.Exercise.SyncLegacyType()
	}
	if row.DTO.ColdShower != nil {
		row.DTO.ColdShower.NormalizeDuration(row.Date)
	}

	_, err := tx.Exec(healthRecordUpdateSQL,
		weightAM, weightPM, waistSize,
		sleepStart, sleepEnd, sleepHours, resolveImportSleepTag(mode, row, old, cleared),
		stringValue(journal), activityTags,
		stringValue(sleepStart), stringValue(sleepEnd),
		marshalExt(row.DTO.Exercise, old.Exercise),
		marshalExt(row.DTO.ColdShower, old.ColdShower),
		marshalExt(row.DTO.Concerta, old.Concerta),
		resolveImportField(mode, row.DTO.MorningLight, old.MorningLight, false),
		resolveImportField(mode, row.DTO.Steps, old.Steps, false),
		marshalExt(row.DTO.Lunch, old.Lunch),
		userID, row.Date,
	)
	if err != nil {
		return fmt.Errorf("导入更新 %s 失败: %w", row.Date, err)
	}
	return nil
}

// resolveImportField 计算字段的最终值：显式清空优先；缺失字段 merge 保留旧值、overwrite 清空。
func resolveImportField[T any](mode string, newVal, oldVal *T, cleared bool) *T {
	if cleared {
		return nil
	}
	if newVal != nil {
		return newVal
	}
	if mode == model.ImportConflictOverwrite {
		return nil
	}
	return oldVal
}

// resolveImportSleepTag 就寝时间变化时按阈值重算；清空或覆盖缺失时回落到 GREEN。
func resolveImportSleepTag(mode string, row *ImportUpsertRow, old *model.HealthRecord, cleared map[string]bool) string {
	if row.DTO.SleepStartTime != nil && row.SleepTag != "" {
		return row.SleepTag
	}
	if cleared["sleep_start_time"] || mode == model.ImportConflictOverwrite {
		return "GREEN"
	}
	if old.SleepTag != "" {
		return old.SleepTag
	}
	return "GREEN"
}

func stringValue(p *string) string {
	if p == nil {
		return ""
	}
	return *p
}

func stringPtr(v string, valid bool) *string {
	if !valid {
		return nil
	}
	return &v
}
