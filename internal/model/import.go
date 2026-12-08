package model

import "time"

// 导入批次状态。写入阶段使用单事务，任何异常都会整体回滚，
// 因此 failed 批次一定对应 0 行写入。
const (
	ImportStatusSuccess = "success"
	ImportStatusPartial = "partial"
	ImportStatusFailed  = "failed"
)

// 同日冲突处理方式：merge 逐字段合并（缺失字段保留旧值），
// overwrite 整行替换（缺失字段清空）。显式清空标记（- / null）在两种模式下都生效。
const (
	ImportConflictMerge     = "merge"
	ImportConflictOverwrite = "overwrite"
)

// ImportRowIssue 行级问题，供预览展示。
// Level 为 warning 时照常写入；为 error 时该行不写入。
type ImportRowIssue struct {
	Line    int    `json:"line"`            // 文件行号，从 1 开始（含表头）
	Date    string `json:"date,omitempty"`  // 该行解析出的日期，可能为空
	Level   string `json:"level"`           // warning / error
	Field   string `json:"field,omitempty"` // 出问题的字段
	Message string `json:"message"`         // 人类可读的原因
	Raw     string `json:"raw,omitempty"`   // 原始片段，便于用户定位
}

// ImportBatch 一次导入的审计记录，用于记录结果与重复文件检测。
type ImportBatch struct {
	ID           int64      `json:"id"`
	UserID       int64      `json:"user_id"`
	SourceType   string     `json:"source_type"` // csv / json / memo
	FileName     string     `json:"file_name"`
	FileHash     string     `json:"file_hash"` // SHA-256，用于重复导入提醒
	FileSize     int64      `json:"file_size"`
	TotalRows    int        `json:"total_rows"`
	Inserted     int        `json:"inserted"`
	Updated      int        `json:"updated"`
	Skipped      int        `json:"skipped"`
	Warnings     int        `json:"warnings"`
	Errors       int        `json:"errors"`
	ConflictMode string     `json:"conflict_mode"` // merge / overwrite
	SkipErrors   bool       `json:"skip_errors"`
	Status       string     `json:"status"`
	ErrorMessage string     `json:"error_message"`
	CreatedAt    time.Time  `json:"created_at"`
	FinishedAt   *time.Time `json:"finished_at"`
}
