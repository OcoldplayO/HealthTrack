import { describe, it, expect } from 'vitest';
import { localDateStr } from '../../utils/date.js';
import {
  CHART_COLORS,
  TD_DAYS,
  TREND_WEEKS,
  buildDashboardSeries,
  extractActivityItems,
  formatWeightDrainage,
  tdBuildDays,
  tdMovingAverage,
  trendAggregate,
  trendBuildBuckets,
  trendBuildMonthBuckets,
  trendMondayOf,
  trendPeriodDelta,
} from './trend-calc.js';

describe('weekly and monthly trend helpers', () => {
  it('finds Monday of week across Monday, mid-week, and Sunday', () => {
    expect(localDateStr(trendMondayOf(new Date(2026, 10, 16)))).toBe('2026-11-16'); // Mon
    expect(localDateStr(trendMondayOf(new Date(2026, 10, 19)))).toBe('2026-11-16'); // Thu
    expect(localDateStr(trendMondayOf(new Date(2026, 10, 22)))).toBe('2026-11-16'); // Sun
  });

  it('builds 12 and 24 continuous Monday-to-Sunday buckets oldest to newest', () => {
    const buckets12 = trendBuildBuckets(new Date(2026, 10, 21)); // Sat 2026-11-21
    expect(buckets12).toHaveLength(TREND_WEEKS);
    expect(buckets12[buckets12.length - 1]).toEqual({
      start: '2026-11-16',
      end: '2026-11-22',
    });
    expect(buckets12[0]).toEqual({
      start: '2026-08-31',
      end: '2026-09-06',
    });

    const buckets24 = trendBuildBuckets(new Date(2026, 10, 21), 24);
    expect(buckets24).toHaveLength(24);
    expect(buckets24[buckets24.length - 1]).toEqual({
      start: '2026-11-16',
      end: '2026-11-22',
    });
    expect(buckets24[0]).toEqual({
      start: '2026-06-08',
      end: '2026-06-14',
    });
  });

  it('builds 12 calendar month buckets across year boundary and leap February', () => {
    const buckets = trendBuildMonthBuckets(new Date(2024, 2, 15), 12); // Mar 2024 -> Apr 2023..Mar 2024
    expect(buckets).toHaveLength(12);
    expect(buckets[0]).toEqual({ start: '2023-04-01', end: '2023-04-30', label: '2023-04' });
    expect(buckets[10]).toEqual({ start: '2024-02-01', end: '2024-02-29', label: '2024-02' });
    expect(buckets[11]).toEqual({ start: '2024-03-01', end: '2024-03-31', label: '2024-03' });
  });

  it('aggregates period average/min/max and computes period delta', () => {
    const buckets = [
      { start: '2026-11-02', end: '2026-11-08' },
      { start: '2026-11-09', end: '2026-11-15' },
      { start: '2026-11-16', end: '2026-11-22' },
    ];
    const records = [
      { record_date: '2026-11-03', weight_am: 73.0 },
      { record_date: '2026-11-05', weight_am: 72.0 },
      // second week has only missing/null values -> must break cleanly with n=0
      { record_date: '2026-11-10', weight_am: null },
      { record_date: '2026-11-16', weight_am: 71.5 },
      { record_date: '2026-11-17', weight_am: 71.0 },
      { record_date: '2026-11-18', weight_am: 71.8 },
      { record_date: '2026-11-19', weight_am: 70.9 },
    ];

    const aggs = trendAggregate(records, buckets, 'weight_am');
    expect(aggs[0]).toEqual({ avg: 72.5, min: 72.0, max: 73.0, n: 2 });
    expect(aggs[1]).toEqual({ avg: null, min: null, max: null, n: 0 });
    expect(aggs[2].n).toBe(4);
    expect(aggs[2].min).toBe(70.9);
    expect(aggs[2].max).toBe(71.8);
    expect(aggs[2].avg).toBeCloseTo(71.3, 5);

    const delta = trendPeriodDelta(aggs);
    expect(delta.firstIdx).toBe(0);
    expect(delta.lastIdx).toBe(2);
    expect(delta.validCount).toBe(2);
    expect(delta.delta).toBeCloseTo(-1.2, 5);

    const single = trendPeriodDelta([aggs[0], aggs[1]]);
    expect(single.validCount).toBe(1);
    expect(single.delta).toBeNull();
  });
});

describe('daily trend detail helpers', () => {
  it('builds 60, 90 (default), 180, and 360 contiguous calendar days ending at anchorDate', () => {
    const anchor = new Date(2026, 10, 21);
    const days60 = tdBuildDays(anchor, 60);
    expect(days60).toHaveLength(60);
    expect(days60[0]).toBe('2026-09-23');
    expect(days60[days60.length - 1]).toBe('2026-11-21');

    const daysDefault = tdBuildDays(anchor);
    expect(daysDefault).toHaveLength(TD_DAYS);
    expect(daysDefault).toHaveLength(90);
    expect(daysDefault[0]).toBe('2026-08-24');
    expect(daysDefault[daysDefault.length - 1]).toBe('2026-11-21');

    expect(tdBuildDays(anchor, 180)).toHaveLength(180);
    expect(tdBuildDays(anchor, 360)).toHaveLength(360);
  });

  it('computes 7-day trailing moving average ignoring null gaps and requiring >= 2 samples', () => {
    const ma = tdMovingAverage([70, null, 72, 74, null, null, null, null, null, null, 68], 7);
    expect(ma[0]).toBeNull(); // only 1 sample
    expect(ma[1]).toBeNull(); // still only 1 sample
    expect(ma[2]).toBe(71); // (70 + 72) / 2
    expect(ma[3]).toBe(72); // (70 + 72 + 74) / 3
    expect(ma[9]).toBeNull(); // window [3..9] has only 1 sample (74)
    expect(ma[10]).toBeNull(); // window [4..10] has only 1 sample (68)
  });
});

describe('dashboard series and activity helpers', () => {
  it('preserves null gaps on missing days without zero-filling and computes stats', () => {
    const records = [
      { record_date: '2026-11-15', weight_am: 72.4, weight_pm: 73.1, waist_size: 81.5, sleep_hours: 7.5, sleep_tag: 'GREEN', steps: 8200 },
      // 2026-11-16 intentionally missing
      { record_date: '2026-11-17', weight_am: 71.9, sleep_hours: 5.5, sleep_tag: 'RED', steps: 4000 },
    ];
    const s = buildDashboardSeries(records, '2026-11-15', 3);
    expect(s.labels).toEqual(['11-15', '11-16', '11-17']);
    expect(s.weightAm).toEqual([72.4, null, 71.9]);
    expect(s.weightPm).toEqual([73.1, null, null]);
    expect(s.waist).toEqual([81.5, null, null]);
    expect(s.steps).toEqual([8200, null, 4000]);
    expect(s.sleepColors).toEqual([CHART_COLORS.sleepGreen, 'transparent', CHART_COLORS.sleepRed]);
    expect(s.latestWeightAm).toBe(71.9);
    expect(s.latestWaist).toBe(81.5);
    expect(s.avgSleep).toBe(6.5);
    expect(s.avgSteps).toBe(6100);
  });

  it('classifies nocturnal weight drainage across thresholds', () => {
    expect(formatWeightDrainage(null, 70)).toBeNull();
    expect(formatWeightDrainage(70.2, 70)).toEqual({ diff: 0.2, note: '偏低，可能高钠储水' });
    expect(formatWeightDrainage(70.3, 70)).toEqual({ diff: 0.3, note: '偏低' });
    expect(formatWeightDrainage(70.7, 70)).toEqual({ diff: 0.7, note: '正常' });
    expect(formatWeightDrainage(71.1, 70)).toEqual({ diff: 1.1, note: '偏高' });
  });

  it('extracts reversed activity items with tags, exercise, cold shower normalization, and concerta', () => {
    const items = extractActivityItems([
      {
        record_date: '2026-11-15',
        activity_tags: '["外出聚餐"]',
        exercise: { types: ['strength', 'cardio'] },
        cold_shower: { enabled: true, water_temp: 16, duration: 2 },
        concerta: { taken: true, dose: 18 },
        journal_text: '训练状态不错',
      },
      { record_date: '2026-11-16' }, // empty day skipped
      {
        record_date: '2026-11-17',
        journal_text: '居家恢复',
      },
    ]);

    expect(items).toHaveLength(2);
    expect(items[0].date).toBe('2026-11-17');
    expect(items[1].date).toBe('2026-11-15');
    expect(items[1].tags.map((t) => t.text)).toEqual([
      '外出聚餐',
      '无氧',
      '有氧',
      '冷水澡 16℃ · 120s',
      '专注达 18mg',
    ]);
  });
});
