package repository

import (
	"path/filepath"
	"testing"

	"healthtrack/internal/model"
)

func newTestImportRepo(t *testing.T) (*ImportRepository, *DBManager) {
	t.Helper()
	dir := t.TempDir()
	mgr, err := InitDB(filepath.Join(dir, "health.db"), filepath.Join(dir, "backup"))
	if err != nil {
		t.Fatalf("初始化测试数据库失败: %v", err)
	}
	t.Cleanup(func() { _ = mgr.Close() })
	return NewImportRepository(mgr.DB), mgr
}

func TestImportBatchRecordAndFindLatestByHash(t *testing.T) {
	repo, _ := newTestImportRepo(t)

	if missing, err := repo.FindLatestByHash(1, ""); err != nil || missing != nil {
		t.Fatalf("空哈希应返回 nil, nil，实际 got=%+v err=%v", missing, err)
	}
	if missing, err := repo.FindLatestByHash(1, "not-found"); err != nil || missing != nil {
		t.Fatalf("未知哈希应返回 nil, nil，实际 got=%+v err=%v", missing, err)
	}

	first := &model.ImportBatch{
		UserID:       1,
		SourceType:   "csv",
		FileName:     "HealthTrack_export_all_20261022.csv",
		FileHash:     "abc123",
		FileSize:     12697,
		TotalRows:    46,
		Inserted:     10,
		Updated:      5,
		ConflictMode: model.ImportConflictMerge,
		Status:       model.ImportStatusSuccess,
	}
	if err := repo.Record(first); err != nil {
		t.Fatalf("记录首次导入失败: %v", err)
	}
	if first.ID == 0 {
		t.Fatal("期望回填自增 ID")
	}

	second := &model.ImportBatch{
		UserID:       1,
		SourceType:   "csv",
		FileName:     "HealthTrack_export_all_20261022.csv",
		FileHash:     "abc123",
		FileSize:     12697,
		TotalRows:    46,
		Inserted:     12,
		Updated:      28,
		Skipped:      2,
		Warnings:     4,
		Errors:       2,
		ConflictMode: model.ImportConflictMerge,
		SkipErrors:   true,
		Status:       model.ImportStatusPartial,
	}
	if err := repo.Record(second); err != nil {
		t.Fatalf("记录第二次导入失败: %v", err)
	}

	latest, err := repo.FindLatestByHash(1, "abc123")
	if err != nil || latest == nil {
		t.Fatalf("按哈希查询最近批次失败: %v %+v", err, latest)
	}
	if latest.ID != second.ID || latest.Status != model.ImportStatusPartial ||
		latest.Inserted != 12 || latest.Updated != 28 || latest.Skipped != 2 || !latest.SkipErrors {
		t.Fatalf("期望返回同哈希最新记录，实际 %+v", latest)
	}
	if latest.FinishedAt == nil {
		t.Fatal("期望写入完成时间")
	}
}
