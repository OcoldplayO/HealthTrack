package handler

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"healthtrack/internal/config"
	"healthtrack/internal/model"
	"healthtrack/internal/repository"
	"healthtrack/internal/service"
)

func TestExportJSONV2IncludesSummariesAndExcludesPhotos(t *testing.T) {
	dir := t.TempDir()
	mgr, err := repository.InitDB(filepath.Join(dir, "health.db"), filepath.Join(dir, "backup"))
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	t.Cleanup(func() { _ = mgr.Close() })

	recordRepo := repository.NewRecordRepository(mgr.DB)
	eveningRepo := repository.NewEveningRepository(mgr.DB)

	weight := 76.0
	if _, err := recordRepo.SaveOrMerge(1, &model.SaveRecordDTO{
		RecordDate: "2026-10-01", WeightAM: &weight,
	}, "GREEN", ""); err != nil {
		t.Fatalf("预置记录失败: %v", err)
	}
	photoID := int64(9)
	if _, err := eveningRepo.Upsert(1, &model.SaveEveningDTO{
		RecordDate: "2026-10-01", DoneItems: []string{"完成 A"}, NoteText: "感想", Score: 7, PhotoID: &photoID,
	}); err != nil {
		t.Fatalf("预置小结失败: %v", err)
	}

	recordService := service.NewRecordService(recordRepo, config.NewRuntimeStore(&config.Config{}, ""))
	h := NewRecordHandler(recordService, eveningRepo)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/export/json", nil)
	rec := httptest.NewRecorder()
	h.ExportJSON(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("导出失败: %d %s", rec.Code, rec.Body.String())
	}

	var backup model.BackupFile
	if err := json.Unmarshal(rec.Body.Bytes(), &backup); err != nil {
		t.Fatalf("备份 JSON 无法解析: %v", err)
	}
	if backup.SchemaVersion != model.BackupSchemaVersion {
		t.Fatalf("schema_version 应为 %d，实际 %d", model.BackupSchemaVersion, backup.SchemaVersion)
	}
	if backup.RecordCount != 1 || backup.SummaryCount != 1 || len(backup.EveningSummaries) != 1 {
		t.Fatalf("备份统计错误: %+v", backup)
	}
	if len(backup.Excluded) != 2 {
		t.Fatalf("应声明排除照片与 AI 洞察: %+v", backup.Excluded)
	}
	if backup.EveningSummaries[0].PhotoID != nil {
		t.Fatal("照片不进入备份，小结的 photo_id 应为空")
	}

	// 导出的备份应可直接回灌预检。
	h2, _, _ := newTestImportHandler(t)
	raw, _ := json.Marshal(backup)
	preview := previewFile(t, h2, "backup.json", string(raw))
	if preview.Fatal != "" || preview.TotalRows != 1 || preview.SummaryRows != 1 || !preview.CanConfirm {
		t.Fatalf("导出的备份应可回灌: %+v", preview)
	}
}

func TestExportCSVIncludesExtendedColumnsAndSanitizesFormulas(t *testing.T) {
	dir := t.TempDir()
	mgr, err := repository.InitDB(filepath.Join(dir, "health.db"), filepath.Join(dir, "backup"))
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	t.Cleanup(func() { _ = mgr.Close() })

	recordRepo := repository.NewRecordRepository(mgr.DB)
	eveningRepo := repository.NewEveningRepository(mgr.DB)

	weight := 71.5
	steps := 9200
	light := true
	journal := "=CMD('calc')"
	if _, err := recordRepo.SaveOrMerge(1, &model.SaveRecordDTO{
		RecordDate:   "2026-11-20",
		WeightAM:     &weight,
		JournalText:  &journal,
		Steps:        &steps,
		MorningLight: &light,
		Exercise: &model.ExerciseDetail{
			Types:     []string{"cardio", "strength"},
			Duration:  50,
			Intensity: "failure",
		},
		Lunch: &model.LunchDetail{
			Eaten:    "eaten",
			Protein:  []string{"chicken"},
			ProteinG: 25,
			Staple:   "rice",
			CarbG:    "20_35",
			Cooking:  "steam",
		},
	}, "GREEN", ""); err != nil {
		t.Fatalf("预置记录失败: %v", err)
	}

	recordService := service.NewRecordService(recordRepo, config.NewRuntimeStore(&config.Config{}, ""))
	h := NewRecordHandler(recordService, eveningRepo)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/export?tz_offset=480", nil)
	rec := httptest.NewRecorder()
	h.ExportCSV(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("CSV 导出失败: %d", rec.Code)
	}
	body := rec.Body.Bytes()
	if !bytes.HasPrefix(body, []byte{0xEF, 0xBB, 0xBF}) {
		t.Fatal("CSV 导出缺少 UTF-8 BOM")
	}
	csvText := string(body)
	for _, want := range []string{
		"运动类型", "冷水澡", "专注达", "晨光", "步数", "午餐",
		"'=CMD('calc')", "cardio+strength", "9200", "鸡胸·约25g蛋白·白米饭·碳水20-35g·蒸煮",
	} {
		if !strings.Contains(csvText, want) {
			t.Fatalf("导出的 CSV 缺少期望内容 %q:\n%s", want, csvText)
		}
	}

	// 验证追加列后的 CSV 依然能够通过 ImportHandler 预检导回
	h2, _, _ := newTestImportHandler(t)
	preview := previewFile(t, h2, "export.csv", csvText)
	if preview.Fatal != "" || preview.TotalRows != 1 || !preview.CanConfirm {
		t.Fatalf("导出的 CSV 应可被预检导回: %+v", preview)
	}
}

func TestExportCSVHeadReturnsContentLengthWithoutBody(t *testing.T) {
	dir := t.TempDir()
	mgr, err := repository.InitDB(filepath.Join(dir, "health.db"), filepath.Join(dir, "backup"))
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	t.Cleanup(func() { _ = mgr.Close() })

	recordRepo := repository.NewRecordRepository(mgr.DB)
	eveningRepo := repository.NewEveningRepository(mgr.DB)
	recordService := service.NewRecordService(recordRepo, config.NewRuntimeStore(&config.Config{}, ""))
	h := NewRecordHandler(recordService, eveningRepo)

	req := httptest.NewRequest(http.MethodHead, "/api/v1/export?tz_offset=480", nil)
	rec := httptest.NewRecorder()
	h.ExportCSV(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("HEAD 导出应返回 200，实际 %d", rec.Code)
	}
	if rec.Header().Get("Content-Length") == "" || rec.Header().Get("Content-Length") == "0" {
		t.Fatalf("HEAD 导出应返回非零 Content-Length，实际 %q", rec.Header().Get("Content-Length"))
	}
	if rec.Body.Len() != 0 {
		t.Fatalf("HEAD 响应体应为空，实际 %d 字节", rec.Body.Len())
	}
}

func TestExportJSONRoundtripPreservesExtendedFields(t *testing.T) {
	dir := t.TempDir()
	mgr, err := repository.InitDB(filepath.Join(dir, "health.db"), filepath.Join(dir, "backup"))
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	t.Cleanup(func() { _ = mgr.Close() })

	recordRepo := repository.NewRecordRepository(mgr.DB)
	eveningRepo := repository.NewEveningRepository(mgr.DB)

	weight := 72.1
	steps := 8800
	light := true
	if _, err := recordRepo.SaveOrMerge(1, &model.SaveRecordDTO{
		RecordDate:   "2026-11-21",
		WeightAM:     &weight,
		Steps:        &steps,
		MorningLight: &light,
		Lunch: &model.LunchDetail{
			Eaten:    "eaten",
			Protein:  []string{"egg"},
			ProteinG: 10,
			Staple:   "grains",
			CarbG:    "lt20",
			Cooking:  "steam",
		},
	}, "GREEN", ""); err != nil {
		t.Fatalf("预置记录失败: %v", err)
	}
	// 仅包含步数/晨光的记录也应能在回灌时被识别为非空行
	stepsOnly := 6400
	lightFalse := false
	if _, err := recordRepo.SaveOrMerge(1, &model.SaveRecordDTO{
		RecordDate:   "2026-11-22",
		Steps:        &stepsOnly,
		MorningLight: &lightFalse,
	}, "GREEN", ""); err != nil {
		t.Fatalf("预置仅扩展字段记录失败: %v", err)
	}

	recordService := service.NewRecordService(recordRepo, config.NewRuntimeStore(&config.Config{}, ""))
	h := NewRecordHandler(recordService, eveningRepo)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/export/json", nil)
	rec := httptest.NewRecorder()
	h.ExportJSON(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("JSON 导出失败: %d", rec.Code)
	}

	h2, targetRepo, _ := newTestImportHandler(t)
	preview := previewFile(t, h2, "backup.json", rec.Body.String())
	if preview.Fatal != "" || preview.TotalRows != 2 || preview.Errors != 0 || !preview.CanConfirm {
		t.Fatalf("JSON 回灌预检失败: %+v", preview)
	}

	confirmBody, _ := json.Marshal(map[string]any{
		"token":         preview.Token,
		"conflict_mode": "merge",
		"skip_errors":   false,
	})
	confirmReq := httptest.NewRequest(http.MethodPost, "/api/v1/import/confirm", bytes.NewReader(confirmBody))
	confirmReq.Header.Set("Content-Type", "application/json")
	confirmRec := httptest.NewRecorder()
	h2.Confirm(confirmRec, confirmReq)
	if confirmRec.Code != http.StatusOK {
		t.Fatalf("JSON 回灌确认失败: %d %s", confirmRec.Code, confirmRec.Body.String())
	}

	restored1, err := targetRepo.GetByDate(1, "2026-11-21")
	if err != nil || restored1 == nil {
		t.Fatalf("回灌后未查到 2026-11-21 记录: %v", err)
	}
	if restored1.MorningLight == nil || !*restored1.MorningLight {
		t.Fatalf("回灌后丢失 MorningLight: %+v", restored1.MorningLight)
	}
	if restored1.Steps == nil || *restored1.Steps != 8800 {
		t.Fatalf("回灌后丢失 Steps: %+v", restored1.Steps)
	}
	if restored1.Lunch == nil || restored1.Lunch.ProteinG != 10 || restored1.Lunch.Staple != "grains" {
		t.Fatalf("回灌后丢失 Lunch: %+v", restored1.Lunch)
	}

	restored2, err := targetRepo.GetByDate(1, "2026-11-22")
	if err != nil || restored2 == nil || restored2.Steps == nil || *restored2.Steps != 6400 {
		t.Fatalf("仅包含步数/晨光的记录回灌失败: %+v err=%v", restored2, err)
	}
}
