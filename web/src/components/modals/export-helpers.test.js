import { describe, expect, it } from 'vitest';
import { buildExportFilename, formatBytes } from './ExportModal.jsx';

describe('ExportModal helpers', () => {
  it('能正确格式化字节大小', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.00 MB');
  });

  it('能按导出类型与时间范围生成规范文件名', () => {
    const fixedDate = new Date(2026, 11, 8);
    expect(buildExportFilename('excel', 'all', fixedDate)).toBe('HealthTrack_export_all_20261208.csv');
    expect(buildExportFilename('excel', '7', fixedDate)).toBe('HealthTrack_export_7d_20261208.csv');
    expect(buildExportFilename('json', '30', fixedDate)).toBe('HealthTrack_backup_v2_20261208.json');
    expect(buildExportFilename('archive', '30', fixedDate)).toBe('HealthTrack_summaries_30d_20261208.zip');
  });
});
