package repository

import (
	"database/sql"
	"fmt"
	"healthtrack/internal/model"
	"time"
)

// ImportRepository 负责导入结果记录与同哈希重复文件检测。
type ImportRepository struct {
	db *sql.DB
}

func NewImportRepository(db *sql.DB) *ImportRepository {
	return &ImportRepository{db: db}
}

const importBatchColumns = `
	id, user_id, source_type, file_name, file_hash, file_size,
	total_rows, inserted, updated, skipped, warnings, errors,
	conflict_mode, skip_errors, status, error_message, created_at, finished_at
`

// Record 写入一条已完成的导入记录，并回填自增 ID。
func (r *ImportRepository) Record(b *model.ImportBatch) error {
	res, err := r.db.Exec(`
		INSERT INTO import_batches (
			user_id, source_type, file_name, file_hash, file_size,
			total_rows, inserted, updated, skipped, warnings, errors,
			conflict_mode, skip_errors, status, error_message, finished_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
	`,
		b.UserID, b.SourceType, b.FileName, b.FileHash, b.FileSize,
		b.TotalRows, b.Inserted, b.Updated, b.Skipped, b.Warnings, b.Errors,
		b.ConflictMode, b.SkipErrors, b.Status, b.ErrorMessage,
	)
	if err != nil {
		return fmt.Errorf("记录导入结果失败: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("获取导入批次 ID 失败: %w", err)
	}
	b.ID = id
	return nil
}

// FindLatestByHash 查询同一文件哈希下最近一次导入，用于重复导入提醒。
func (r *ImportRepository) FindLatestByHash(userID int64, hash string) (*model.ImportBatch, error) {
	if hash == "" {
		return nil, nil
	}
	row := r.db.QueryRow(`
		SELECT `+importBatchColumns+`
		FROM import_batches WHERE user_id = ? AND file_hash = ?
		ORDER BY id DESC LIMIT 1
	`, userID, hash)
	b, err := scanImportBatch(row)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("查询重复导入批次失败: %w", err)
	}
	return b, nil
}

// scanImportBatch 统一扫描批次字段，兼容 SQLite 的时间文本格式与可空时间。
func scanImportBatch(scanner rowScanner) (*model.ImportBatch, error) {
	b := &model.ImportBatch{}
	var createdAt string
	var finishedAt sql.NullString
	var skipErrors int

	err := scanner.Scan(
		&b.ID, &b.UserID, &b.SourceType, &b.FileName, &b.FileHash, &b.FileSize,
		&b.TotalRows, &b.Inserted, &b.Updated, &b.Skipped, &b.Warnings, &b.Errors,
		&b.ConflictMode, &skipErrors, &b.Status, &b.ErrorMessage, &createdAt, &finishedAt,
	)
	if err != nil {
		return nil, err
	}

	b.SkipErrors = skipErrors != 0
	b.CreatedAt = parseSQLiteTime(createdAt)
	if finishedAt.Valid {
		if t := parseSQLiteTime(finishedAt.String); !t.IsZero() {
			b.FinishedAt = &t
		}
	}
	return b, nil
}

// parseSQLiteTime 兼容驱动可能返回的两种时间文本：
// RFC3339（modernc 会把 DATETIME 解析为 time.Time 再转字符串）与 SQLite 默认格式。
func parseSQLiteTime(s string) time.Time {
	if s == "" {
		return time.Time{}
	}
	layouts := []string{
		"2006-01-02 15:04:05",
		time.RFC3339Nano,
		"2006-01-02T15:04:05",
	}
	for _, layout := range layouts {
		if t, err := time.Parse(layout, s); err == nil {
			return t
		}
	}
	return time.Time{}
}
