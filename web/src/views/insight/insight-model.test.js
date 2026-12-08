import { describe, it, expect } from 'vitest';
import {
  buildCompareRows,
  buildCompareWarnings,
  extractHistoryPreview,
  formatClockHm,
  formatHistoryCardMeta,
  isFutureMonth,
  monthLabel,
  monthStrOffset,
  shiftMonth,
} from './insight-model.js';

describe('insight month and compare helpers', () => {
  it('computes month offsets and shifts cleanly across year boundaries', () => {
    const jan2026 = new Date(2026, 0, 31); // day 31 must not skip February
    expect(monthStrOffset(0, jan2026)).toBe('2026-01');
    expect(monthStrOffset(-1, jan2026)).toBe('2025-12');
    expect(monthStrOffset(1, jan2026)).toBe('2026-02');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2025-12', 1)).toBe('2026-01');
    expect(monthLabel('2026-03')).toBe('2026 年 3 月');
    expect(monthLabel('')).toBe('—');
  });

  it('detects future months relative to current date', () => {
    const now = new Date(2026, 10, 15);
    expect(isFutureMonth('2026-10', now)).toBe(false);
    expect(isFutureMonth('2026-11', now)).toBe(false);
    expect(isFutureMonth('2026-12', now)).toBe(true);
    expect(isFutureMonth('2027-01', now)).toBe(true);
  });

  it('builds compare snapshot rows with directional delta tones and warnings', () => {
    const rows = buildCompareRows(
      {
        weight_avg: 71.2,
        weight_delta: -1.1,
        waist_avg: 80.5,
        waist_delta: -0.8,
        sleep_avg_hours: 7.4,
        green_days: 18,
        yellow_days: 4,
        red_days: 2,
        workout_days: 12,
        workout_light: 4,
        workout_medium: 6,
        workout_failure: 2,
        concerta_days: 20,
        night_loss_avg: 0.65,
      },
      {
        weight_avg: 72.5,
        weight_delta: -0.3,
        waist_avg: 81.2,
        waist_delta: -0.2,
        sleep_avg_hours: 6.9,
        green_days: 12,
        yellow_days: 7,
        red_days: 5,
        workout_days: 8,
        concerta_days: 16,
        night_loss_avg: 0.55,
      }
    );

    expect(rows).toHaveLength(9);
    expect(rows[0]).toMatchObject({ label: '体重均值 (kg)', aText: '71.2', bText: '72.5', deltaText: '-1.3', deltaTone: 'good' });
    expect(rows[4]).toMatchObject({ label: '平均睡眠时长 (小时)', aText: '7.4', bText: '6.9', deltaText: '+0.5', deltaTone: 'good' });
    expect(rows[5]).toMatchObject({ aText: '18 / 4 / 2', bText: '12 / 7 / 5', deltaText: '—', deltaTone: 'muted' });
    expect(rows[6]).toMatchObject({ aText: '12', aSub: '(轻 4 / 中 6 / 力竭 2)', bText: '8', deltaText: '+4', deltaTone: 'good' });
    expect(rows[7]).toMatchObject({ deltaText: '+4', deltaTone: 'muted' });
    expect(rows[8]).toMatchObject({ deltaText: '+0.10', deltaTone: 'bad' });

    const warnings = buildCompareWarnings(
      '2026-11',
      { incomplete_month: true },
      '2026-10',
      { data_insufficient: true }
    );
    expect(warnings).toEqual([
      '提示：2026 年 11 月尚未过完，结论置信度低',
      '提示：2026 年 10 月数据不足，结论置信度低',
    ]);
  });

  it('formats insight history preview, clock hm, and compare card metadata', () => {
    expect(formatClockHm(new Date(2026, 10, 5, 9, 4))).toBe('09:04');
    expect(extractHistoryPreview('### 阶段结论\n- **体重** 稳步下降')).toBe('阶段结论 体重 稳步下降');
    expect(extractHistoryPreview('')).toBe('（无正文）');

    expect(
      formatHistoryCardMeta({
        scope: 'compare',
        meta: { month_a: '2026-10', month_b: '2026-09' },
        start_date: '2026-10-01',
        end_date: '2026-09-30',
      })
    ).toEqual({
      isCompare: true,
      headTitle: '2026-10 vs 2026-09',
      headBadge: '阶段对比',
      monthA: '2026-10',
      monthB: '2026-09',
    });

    expect(
      formatHistoryCardMeta({
        range_days: 30,
        start_date: '2026-10-01',
        end_date: '2026-10-30',
      })
    ).toEqual({
      isCompare: false,
      headTitle: '2026-10-01 ~ 2026-10-30',
      headBadge: '近 30 天',
      monthA: '2026-10',
      monthB: '2026-10',
    });
  });
});
