import { describe, expect, it } from 'vitest';
import {
  EVO_DEFAULT_BANDS,
  bandOfScore,
  daysAgo,
  filterSummaries,
  formatEntryCopyText,
  groupSummariesByMonth,
  monthLabel,
  nextTone,
  normalizeBands,
  weekdayLabel,
} from './evening-model.js';

describe('evening-model', () => {
  it('能正确匹配分档与循环配色', () => {
    const bands = normalizeBands(null);
    expect(bands).toHaveLength(EVO_DEFAULT_BANDS.length);
    expect(bandOfScore(bands, 1).label).toBe('很低落');
    expect(bandOfScore(bands, 7).tone).toBe('indigo');
    expect(bandOfScore(bands, 10).label).toBe('满分的一天');
    expect(nextTone('violet')).toBe('rose');
    expect(nextTone('rose')).toBe('amber');
  });

  it('能按日期窗口与评分档位组合筛选', () => {
    const items = [
      { record_date: '2026-06-10', score: 9 },
      { record_date: '2026-06-05', score: 7 },
      { record_date: '2026-06-03', score: 5 },
      { record_date: '2026-05-01', score: 3 },
    ];
    expect(daysAgo('2026-06-10', '2026-06-10')).toBe(0);
    expect(filterSummaries(items, { dateFilter: '7', scoreFilter: 'all', todayStr: '2026-06-10' })).toHaveLength(2);
    expect(filterSummaries(items, { dateFilter: '30', scoreFilter: 'mid', todayStr: '2026-06-10' })).toEqual([
      { record_date: '2026-06-03', score: 5 },
    ]);
    expect(filterSummaries(items, { dateFilter: 'all', scoreFilter: 'low', todayStr: '2026-06-10' })).toEqual([
      { record_date: '2026-05-01', score: 3 },
    ]);
  });

  it('跨月分组时 totalInMonth 保持全量筛选总数', () => {
    const allFiltered = [
      { record_date: '2026-06-10', score: 8 },
      { record_date: '2026-06-09', score: 7 },
      { record_date: '2026-06-08', score: 9 },
      { record_date: '2026-05-29', score: 6 },
    ];
    const visible = allFiltered.slice(0, 2);
    const groups = groupSummariesByMonth(visible, allFiltered);
    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('2026 年 6 月');
    expect(groups[0].totalInMonth).toBe(3);
    expect(groups[0].items).toHaveLength(2);
    expect(monthLabel('2026-05')).toBe('2026 年 5 月');
  });

  it('能格式化复制纯文本与星期标签', () => {
    expect(weekdayLabel('2026-06-10')).toBe('周三');
    const fullText = formatEntryCopyText({
      record_date: '2026-06-10',
      score: 8,
      done_items: ['早睡', '快走 40 分钟', ''],
      note_text: '节奏稳定',
    });
    expect(fullText).toContain('2026-06-10 周三 · 8 分');
    expect(fullText).toContain('1. 早睡\n2. 快走 40 分钟');
    expect(fullText).toContain('【当时的感想】\n节奏稳定');

    const emptyText = formatEntryCopyText({
      record_date: '2026-06-10',
      score: 7,
      done_items: [],
      note_text: '',
    });
    expect(emptyText).toContain('【完成事项】\n（未填写）');
    expect(emptyText).toContain('【当时的感想】\n（未填写）');
  });
});
