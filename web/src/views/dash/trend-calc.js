/**
 * 看板与趋势深潜纯计算模块（零 DOM / Preact 依赖，100% 单元测试覆盖）
 * 统一淡蓝冷灰图谱色板、周期聚合（12w/24w/12m）、逐日详情（60/90/180/360d）与移动平均算法。
 */
import { localDateStr, shiftDateStr } from '../../utils/date.js';

export const TREND_WEEKS = 12;
export const TREND_RANGES = ['12w', '24w', '12m'];
export const TD_RANGES = [60, 90, 180, 360];
export const TD_DAYS = 90;

export const CHART_COLORS = {
  grid: '#EDF2F7',
  tick: '#8494A7',
  weightAm: '#2F639D',
  weightAmFill: 'rgba(47, 99, 157, 0.11)',
  weightAmRaw: 'rgba(47, 99, 157, 0.30)',
  weightPm: '#B98A54',
  weightPmFill: 'rgba(185, 138, 84, 0.08)',
  waist: '#576B98',
  waistFill: 'rgba(87, 107, 152, 0.11)',
  waistRaw: 'rgba(87, 107, 152, 0.30)',
  sleep: '#467C8F',
  sleepBand: 'rgba(70, 124, 143, 0.12)',
  sleepRaw: 'rgba(70, 124, 143, 0.30)',
  sleepGreen: '#4A9E74',
  sleepYellow: '#D49A4A',
  sleepRed: '#C86472',
  steps: '#3B7E8C',
  stepsFill: 'rgba(59, 126, 140, 0.11)',
  stepsRaw: 'rgba(59, 126, 140, 0.32)',
};

/**
 * @typedef {{
 *   key: 'weight' | 'waist' | 'sleep' | 'steps',
 *   tabLabel: string,
 *   dailyLabel: string,
 *   periodicLabel: string,
 *   field: string,
 *   unit: string,
 *   color: string,
 *   band: string,
 *   rawColor: string,
 *   int?: boolean,
 *   avgStat?: boolean,
 *   yMax?: number,
 *   yStep?: number,
 * }} TrendMetricConfig
 */

/** @type {Record<'weight' | 'waist' | 'sleep' | 'steps', TrendMetricConfig>} */
export const TREND_METRICS = {
  weight: {
    key: 'weight',
    tabLabel: '体重',
    dailyLabel: '体重逐日 (kg)',
    periodicLabel: '体重均值 (kg)',
    field: 'weight_am',
    unit: 'kg',
    color: CHART_COLORS.weightAm,
    band: CHART_COLORS.weightAmFill,
    rawColor: CHART_COLORS.weightAmRaw,
  },
  waist: {
    key: 'waist',
    tabLabel: '腰围',
    dailyLabel: '腰围逐日 (cm)',
    periodicLabel: '腰围均值 (cm)',
    field: 'waist_size',
    unit: 'cm',
    color: CHART_COLORS.waist,
    band: CHART_COLORS.waistFill,
    rawColor: CHART_COLORS.waistRaw,
  },
  sleep: {
    key: 'sleep',
    tabLabel: '睡眠',
    dailyLabel: '睡眠时长逐日 (小时)',
    periodicLabel: '睡眠均值 (小时)',
    field: 'sleep_hours',
    unit: '小时',
    color: CHART_COLORS.sleep,
    band: CHART_COLORS.sleepBand,
    rawColor: CHART_COLORS.sleepRaw,
    avgStat: true,
  },
  steps: {
    key: 'steps',
    tabLabel: '步数',
    dailyLabel: '步数逐日 (步)',
    periodicLabel: '步数均值 (步)',
    field: 'steps',
    unit: '步',
    color: CHART_COLORS.steps,
    band: CHART_COLORS.stepsFill,
    rawColor: CHART_COLORS.stepsRaw,
    int: true,
    avgStat: true,
    yMax: 20000,
    yStep: 5000,
  },
};

/**
 * 格式化数值（steps 整数千分位，其余保留 1 位小数）
 * @param {number} v
 * @param {boolean} [isInt]
 */
export function formatMetricValue(v, isInt = false) {
  return isInt ? Math.round(v).toLocaleString('en-US') : v.toFixed(1);
}

/**
 * 取本地日期所在自然周的周一（周一=0 ... 周日=6）
 * @param {Date} d
 * @returns {Date}
 */
export function trendMondayOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

/**
 * 构造近 weeks 个自然周桶（由旧到新，末桶为当前周）
 * @param {Date} [anchorDate]
 * @param {number} [weeks]
 * @returns {Array<{ start: string, end: string, label?: string }>}
 */
export function trendBuildBuckets(anchorDate = new Date(), weeks = TREND_WEEKS) {
  const monday = trendMondayOf(anchorDate);
  const buckets = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const s = new Date(monday);
    s.setDate(monday.getDate() - i * 7);
    const e = new Date(s);
    e.setDate(s.getDate() + 6);
    buckets.push({ start: localDateStr(s), end: localDateStr(e) });
  }
  return buckets;
}

/**
 * 构造近 months 个自然月桶（由旧到新，末桶为 anchorDate 所在月）
 * @param {Date} [anchorDate]
 * @param {number} [months]
 * @returns {Array<{ start: string, end: string, label: string }>}
 */
export function trendBuildMonthBuckets(anchorDate = new Date(), months = 12) {
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const startDt = new Date(anchorDate.getFullYear(), anchorDate.getMonth() - i, 1);
    const endDt = new Date(startDt.getFullYear(), startDt.getMonth() + 1, 0);
    const ym = `${startDt.getFullYear()}-${String(startDt.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      start: localDateStr(startDt),
      end: localDateStr(endDt),
      label: ym,
    });
  }
  return buckets;
}

/**
 * 计算周期首尾有效桶之间的变化 Δ
 * @param {Array<{ avg: number | null, n: number }>} aggs
 * @returns {{ firstIdx: number, lastIdx: number, firstAvg: number | null, lastAvg: number | null, delta: number | null, validCount: number }}
 */
export function trendPeriodDelta(aggs) {
  let firstIdx = -1;
  let lastIdx = -1;
  let validCount = 0;
  for (let i = 0; i < aggs.length; i++) {
    const a = aggs[i];
    if (a && a.n > 0 && a.avg !== null) {
      if (firstIdx < 0) firstIdx = i;
      lastIdx = i;
      validCount++;
    }
  }
  if (firstIdx < 0 || lastIdx < 0) {
    return { firstIdx: -1, lastIdx: -1, firstAvg: null, lastAvg: null, delta: null, validCount: 0 };
  }
  const firstAvg = aggs[firstIdx].avg;
  const lastAvg = aggs[lastIdx].avg;
  const delta = validCount >= 2 && firstAvg !== null && lastAvg !== null ? lastAvg - firstAvg : null;
  return { firstIdx, lastIdx, firstAvg, lastAvg, delta, validCount };
}

/**
 * 按周期桶聚合指标均值与 min/max 区间
 * @param {Array<Record<string, any>>} records
 * @param {Array<{ start: string, end: string }>} buckets
 * @param {string} field
 */
export function trendAggregate(records, buckets, field) {
  return buckets.map((b) => {
    /** @type {number[]} */
    const vals = [];
    records.forEach((r) => {
      if (r.record_date >= b.start && r.record_date <= b.end) {
        const v = r[field];
        if (v !== null && v !== undefined && v !== '' && !isNaN(Number(v))) {
          vals.push(Number(v));
        }
      }
    });
    if (vals.length === 0) return { avg: null, min: null, max: null, n: 0 };
    const sum = vals.reduce((a, c) => a + c, 0);
    return { avg: sum / vals.length, min: Math.min(...vals), max: Math.max(...vals), n: vals.length };
  });
}

/**
 * 构造近 totalDays 个自然日（由旧到新，含基准日）
 * @param {Date} [anchorDate]
 * @param {number} [totalDays]
 * @returns {string[]}
 */
export function tdBuildDays(anchorDate = new Date(), totalDays = TD_DAYS) {
  const days = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
    d.setDate(d.getDate() - i);
    days.push(localDateStr(d));
  }
  return days;
}

/**
 * 计算窗口为 windowSize 的尾部移动平均（至少 2 个有效点才绘制，避免单点孤立）
 * @param {Array<number | null>} values
 * @param {number} [windowSize]
 * @returns {Array<number | null>}
 */
export function tdMovingAverage(values, windowSize = 7) {
  const out = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    let sum = 0;
    let count = 0;
    for (let j = start; j <= i; j++) {
      const v = values[j];
      if (v !== null && v !== undefined && !isNaN(v)) {
        sum += v;
        count++;
      }
    }
    out.push(count >= 2 ? sum / count : null);
  }
  return out;
}

/**
 * 从记录中取出运动类型列表，兼容早期单值 type 字段
 * @param {any} ex
 * @returns {string[]}
 */
export function exerciseTypesOf(ex) {
  if (!ex) return [];
  let list = Array.isArray(ex.types) ? ex.types.slice() : [];
  if (list.length === 0 && ex.type) list = [ex.type];
  return list.filter((t) => t && t !== 'none');
}

/**
 * @param {any} v
 * @returns {number | null}
 */
function numOrNull(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}

/**
 * 构造看板 7/30 天序列与统计摘要（缺失日严格保留 null，绝不补 0）
 * @param {Array<Record<string, any>>} records
 * @param {string} startStr
 * @param {number} days
 */
export function buildDashboardSeries(records, startStr, days) {
  /** @type {Record<string, any>} */
  const byDate = Object.create(null);
  (records || []).forEach((r) => {
    if (r && r.record_date) byDate[r.record_date] = r;
  });

  const span = days || 7;
  const anchorStart = startStr || shiftDateStr(localDateStr(new Date()), -(span - 1));
  /** @type {string[]} */
  const daysList = [];
  for (let i = 0; i < span; i++) {
    daysList.push(shiftDateStr(anchorStart, i));
  }

  const seriesRecords = daysList.map((ds) => byDate[ds] || { record_date: ds });
  const labels = daysList.map((ds) => ds.slice(5));
  const weightAm = seriesRecords.map((r) => numOrNull(r.weight_am));
  const weightPm = seriesRecords.map((r) => numOrNull(r.weight_pm));
  const waist = seriesRecords.map((r) => numOrNull(r.waist_size));
  const sleepHours = seriesRecords.map((r) => numOrNull(r.sleep_hours));
  const steps = seriesRecords.map((r) => numOrNull(r.steps));

  const sleepColors = seriesRecords.map((r) => {
    if (r.sleep_hours === null || r.sleep_hours === undefined) return 'transparent';
    if (r.sleep_tag === 'RED') return CHART_COLORS.sleepRed;
    if (r.sleep_tag === 'YELLOW') return CHART_COLORS.sleepYellow;
    return CHART_COLORS.sleepGreen;
  });

  const validWeights = /** @type {number[]} */ (weightAm.filter((v) => v !== null));
  const validWaists = /** @type {number[]} */ (waist.filter((v) => v !== null));
  const validSleeps = /** @type {number[]} */ (sleepHours.filter((v) => v !== null));
  const validSteps = /** @type {number[]} */ (steps.filter((v) => v !== null));

  return {
    daysList,
    labels,
    seriesRecords,
    weightAm,
    weightPm,
    waist,
    sleepHours,
    sleepColors,
    steps,
    latestWeightAm: validWeights.length > 0 ? validWeights[validWeights.length - 1] : null,
    latestWaist: validWaists.length > 0 ? validWaists[validWaists.length - 1] : null,
    avgSleep: validSleeps.length > 0
      ? Number((validSleeps.reduce((a, b) => a + b, 0) / validSleeps.length).toFixed(1))
      : null,
    avgSteps: validSteps.length > 0
      ? Math.round(validSteps.reduce((a, b) => a + b, 0) / validSteps.length)
      : null,
  };
}

/**
 * 计算夜间排水差值与分级文案
 * @param {number | null | undefined} pm
 * @param {number | null | undefined} am
 * @returns {{ diff: number, note: string } | null}
 */
export function formatWeightDrainage(pm, am) {
  if (pm === null || pm === undefined || am === null || am === undefined) return null;
  const diff = Math.round((pm - am) * 10) / 10;
  let note;
  if (diff < 0.3) note = '偏低，可能高钠储水';
  else if (diff < 0.4) note = '偏低';
  else if (diff <= 0.9) note = '正常';
  else note = '偏高';
  return { diff, note };
}

/**
 * 提取近期活动打卡流水条目
 * @param {Array<Record<string, any>>} records
 * @returns {Array<{ date: string, tags: Array<{ text: string, tone: 'neutral' | 'warm' | 'blue' | 'teal' | 'indigo' }>, journal: string }>}
 */
export function extractActivityItems(records) {
  if (!Array.isArray(records) || records.length === 0) return [];
  /** @type {Array<{ date: string, tags: Array<{ text: string, tone: 'neutral' | 'warm' | 'blue' | 'teal' | 'indigo' }>, journal: string }>} */
  const items = [];

  for (let i = records.length - 1; i >= 0; i--) {
    const r = records[i];
    if (!r) continue;
    const rowExTypes = exerciseTypesOf(r.exercise);
    const hasConcerta = Boolean(r.concerta && r.concerta.taken);
    const hasColdShower = Boolean(r.cold_shower && r.cold_shower.enabled);
    if (!r.journal_text && !r.activity_tags && rowExTypes.length === 0 && !hasConcerta && !hasColdShower) {
      continue;
    }

    /** @type {Array<{ text: string, tone: 'neutral' | 'warm' | 'blue' | 'teal' | 'indigo' }>} */
    const tags = [];
    if (r.activity_tags) {
      try {
        const parsed = JSON.parse(r.activity_tags);
        if (Array.isArray(parsed)) {
          parsed.forEach((t) => {
            if (t !== null && t !== undefined && String(t).trim()) {
              tags.push({ text: String(t), tone: 'neutral' });
            }
          });
        }
      } catch (_) {}
    }

    rowExTypes.forEach((t) => {
      if (t === 'strength') tags.push({ text: '无氧', tone: 'warm' });
      else if (t === 'cardio') tags.push({ text: '有氧', tone: 'blue' });
      else tags.push({ text: String(t), tone: 'neutral' });
    });

    if (hasColdShower) {
      const csTemp = (r.cold_shower.water_temp === null || r.cold_shower.water_temp === undefined)
        ? ''
        : ` ${r.cold_shower.water_temp}℃`;
      let csDur = r.cold_shower.duration;
      let csDurText = '';
      if (csDur !== null && csDur !== undefined && csDur > 0) {
        if (csDur <= 10) csDur = csDur * 60;
        csDurText = ` · ${csDur}s`;
      }
      tags.push({ text: `冷水澡${csTemp}${csDurText}`, tone: 'teal' });
    }

    if (hasConcerta) {
      const dose = r.concerta.dose ? ` ${r.concerta.dose}mg` : '';
      tags.push({ text: `专注达${dose}`, tone: 'indigo' });
    }

    items.push({
      date: String(r.record_date || ''),
      tags,
      journal: String(r.journal_text || '无文字备注'),
    });
  }

  return items;
}
