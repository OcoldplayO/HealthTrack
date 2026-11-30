/**
 * 周期平均趋势分析（独立视图，前端聚合，不改后端接口）
 * 支持三档周期：
 *   - 12w：近 12 个自然周（周一 ~ 周日）
 *   - 24w：近 24 个自然周（半年）
 *   - 12m：近 12 个自然月（1 年，按月聚合）
 * 均值线 = 周期内算术平均（0 天断点）；区间带 = min ~ max；低样本周期空心节点 + 虚线。
 */
import { api } from '../../services/api.js';
import { navigateTab } from '../../services/router.js';
import { store } from '../../services/state.js';
import { localDateStr } from '../../utils/date.js';
import { byId, canvasById, closestEl } from '../../utils/dom.js';

export const TREND_WEEKS = 12;
export const TREND_RANGES = ['12w', '24w', '12m'];
const TREND_STORAGE_KEY = 'ht_trend_range';

const TREND_METRICS = {
  weight: { label: '体重均值 (kg)', field: 'weight_am', unit: 'kg', color: '#1e293b', band: 'rgba(30, 41, 59, 0.08)' },
  waist: { label: '腰围均值 (cm)', field: 'waist_size', unit: 'cm', color: '#7c3aed', band: 'rgba(124, 58, 237, 0.08)' },
  sleep: { label: '睡眠均值 (小时)', field: 'sleep_hours', unit: '小时', color: '#4f46e5', band: 'rgba(79, 70, 229, 0.12)' },
  steps: { label: '步数均值 (步)', field: 'steps', unit: '步', color: '#ea580c', band: 'rgba(234, 88, 12, 0.08)', int: true },
};

function loadSavedTrendRange() {
  try {
    const raw = localStorage.getItem(TREND_STORAGE_KEY);
    if (raw && TREND_RANGES.includes(raw)) return raw;
  } catch (_) {}
  return '12w';
}

const trendState = {
  metric: 'weight',
  range: loadSavedTrendRange(),
  /** @type {Array<Record<string, any>>} */
  records: [],
  /** @type {Array<{ start: string, end: string, label?: string }>} */
  buckets: [],
  /** @type {Array<{ avg: number | null, min: number | null, max: number | null, n: number }>} */
  aggs: [],
};
let trendChart = null;
let trendBound = false;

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

function trendIsPhoneLandscape() {
  return window.matchMedia('(orientation: landscape) and (max-height: 600px)').matches;
}

function trendSyncFrame() {
  const frame = byId('app-frame');
  if (!frame) return;
  frame.classList.toggle('frame-wide', store.state.currentTab === 'trend' && trendIsPhoneLandscape());
}

function trendApplyHeight() {
  const box = byId('trend-chart-box');
  if (!box) return;
  box.style.height = trendIsPhoneLandscape() ? '160px' : '224px';
  if (trendChart) trendChart.resize();
}

function trendRelayout() {
  trendSyncFrame();
  trendApplyHeight();
}

function trendWatchOrientation() {
  const handler = () => {
    if (store.state.currentTab === 'trend') trendRelayout();
  };
  window.addEventListener('resize', handler);
  const mq = window.matchMedia('(orientation: landscape) and (max-height: 600px)');
  if (mq.addEventListener) mq.addEventListener('change', handler);
  else if (mq.addListener) mq.addListener(handler);
}

export function initTrendWeekly() {
  if (trendBound) return;
  const view = byId('view-trend');
  if (!view) return;
  trendBound = true;

  view.addEventListener('click', (e) => {
    const target = closestEl(e.target, '[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'back-dash') {
      navigateTab('dash');
    } else if (action === 'trend-metric') {
      const metric = target.dataset.metric;
      if (metric) setTrendMetric(metric);
    } else if (action === 'trend-range') {
      const range = target.dataset.range;
      if (range && TREND_RANGES.includes(range)) {
        setTrendRange(range);
      }
    }
  });

  trendWatchOrientation();
  syncTrendRangeUI();
}

export function openTrendView() {
  syncTrendRangeUI();
  setTrendMetric(trendState.metric);
  navigateTab('trend');
}

function syncTrendRangeUI() {
  TREND_RANGES.forEach((r) => {
    const el = byId(`trend-range-${r}`);
    if (!el) return;
    el.className = r === trendState.range
      ? 'py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all'
      : 'py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all';
  });
}

/**
 * @param {string} range
 */
export function setTrendRange(range) {
  if (!TREND_RANGES.includes(range)) return;
  trendState.range = range;
  try {
    localStorage.setItem(TREND_STORAGE_KEY, range);
  } catch (_) {}
  syncTrendRangeUI();
  if (store.state.currentTab === 'trend') {
    loadTrendData();
  }
}

/**
 * @param {string} metric
 */
export function setTrendMetric(metric) {
  if (!TREND_METRICS[metric]) return;
  trendState.metric = metric;
  ['weight', 'waist', 'sleep', 'steps'].forEach((m) => {
    const el = byId(`trend-tab-${m}`);
    if (!el) return;
    el.className = m === metric
      ? 'flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all'
      : 'flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all';
  });
  if (store.state.currentTab === 'trend') renderTrendChart();
}

export async function activateTrend() {
  syncTrendRangeUI();
  await loadTrendData();
}

/**
 * @param {Date} [anchorDate]
 * @returns {Array<{ start: string, end: string, label?: string }>}
 */
function buildActiveBuckets(anchorDate = new Date()) {
  if (trendState.range === '24w') return trendBuildBuckets(anchorDate, 24);
  if (trendState.range === '12m') return trendBuildMonthBuckets(anchorDate, 12);
  return trendBuildBuckets(anchorDate, TREND_WEEKS);
}

async function loadTrendData() {
  const buckets = buildActiveBuckets();
  const startStr = buckets[0].start;
  const endStr = localDateStr(new Date());
  try {
    const res = await api.getHistoryRecords(startStr, endStr);
    trendState.records = (res && res.data) ? res.data : (Array.isArray(res) ? res : []);
  } catch (_) {
    trendState.records = [];
  }
  renderTrendChart();
}

function renderTrendChart() {
  const cfg = TREND_METRICS[trendState.metric];
  const range = trendState.range;
  const isMonthly = range === '12m';
  const lowConfMax = isMonthly ? 7 : 3;
  const unitLabel = isMonthly ? '个月' : '周';
  const rangeTitle = range === '24w' ? '近 24 周' : (isMonthly ? '近 1 年' : '近 12 周');

  /** @param {number} v */
  const fmtTrend = (v) => (cfg.int ? Math.round(v).toLocaleString('en-US') : v.toFixed(1));
  const buckets = buildActiveBuckets();
  const aggs = trendAggregate(trendState.records, buckets, cfg.field);
  trendState.buckets = buckets;
  trendState.aggs = aggs;

  const labels = buckets.map((b, idx) => {
    if (isMonthly && b.label) {
      return (idx === 0 || b.label.endsWith('-01')) ? b.label.slice(2).replace('-', '/') : `${b.label.slice(5)}月`;
    }
    if (range === '24w') {
      const prevYear = idx > 0 ? buckets[idx - 1].start.slice(0, 4) : '';
      const curYear = b.start.slice(0, 4);
      if (idx === 0 || curYear !== prevYear) {
        return b.start.slice(2).replace('-', '/');
      }
    }
    return b.start.slice(5);
  });

  const maxData = aggs.map((a) => a.max);
  const minData = aggs.map((a) => a.min);
  const avgData = aggs.map((a) => a.avg);
  const lowConf = aggs.map((a) => a.n >= 1 && a.n <= lowConfMax);

  const labelEl = byId('trend-metric-label');
  if (labelEl) {
    const baseName = cfg.label.replace('均值', isMonthly ? '月均值' : '周均值');
    labelEl.innerText = baseName;
  }

  const statEl = byId('trend-metric-stat');
  const noteEl = byId('trend-metric-note');
  const deltaEl = byId('trend-delta-summary');
  const summary = trendPeriodDelta(aggs);

  if (summary.lastIdx >= 0) {
    const a = aggs[summary.lastIdx];
    const b = buckets[summary.lastIdx];
    if (statEl && a.avg !== null) statEl.innerText = `${fmtTrend(a.avg)} ${cfg.unit}`;
    if (noteEl) {
      const titleText = isMonthly && b.label ? `${b.label} 月均值` : `${b.start.slice(5)}~${b.end.slice(5)} 周均值`;
      noteEl.innerHTML = `${titleText}<br>${a.n} 天数据${a.n <= lowConfMax ? '（低置信）' : ''}`;
    }
    if (deltaEl) {
      let leftText;
      if (summary.delta !== null) {
        const absVal = Math.abs(summary.delta);
        const signed = summary.delta > 0 ? `+${fmtTrend(absVal)}` : (summary.delta < 0 ? `-${fmtTrend(absVal)}` : '持平');
        const suffix = summary.delta === 0 ? '' : ` ${cfg.unit}`;
        leftText = `${rangeTitle}变化 ${signed}${suffix}`;
      } else {
        leftText = `${rangeTitle}变化 待积累对比`;
      }
      const rightText = `有效 ${summary.validCount}/${buckets.length}${unitLabel}`;
      deltaEl.innerHTML = `<span class="truncate">${leftText}</span><span class="text-neutral-400 shrink-0">${rightText}</span>`;
    }
  } else {
    if (statEl) statEl.innerText = '--';
    if (noteEl) noteEl.innerHTML = `${rangeTitle}暂无数据`;
    if (deltaEl) {
      deltaEl.innerHTML = `<span class="truncate">${rangeTitle}暂无变化数据</span><span class="text-neutral-400 shrink-0">有效 0/${buckets.length}${unitLabel}</span>`;
    }
  }

  const detailEl = byId('trend-detail');
  if (detailEl) {
    detailEl.innerHTML = summary.lastIdx >= 0
      ? `<span class="font-mono text-[10px] text-neutral-400">↑ 点击节点查看该${isMonthly ? '月' : '周'}均值与区间</span>`
      : `<span class="font-mono text-[10px] text-neutral-400">${rangeTitle}暂无该指标数据，记录几天后再来看看</span>`;
  }

  const legendEl = byId('trend-legend-card');
  if (legendEl) {
    const periodNoun = isMonthly ? '月' : '周';
    const lowConfText = isMonthly ? '1~7 天' : '1~3 天';
    legendEl.innerHTML = `
      <p><span class="inline-block w-4 h-2.5 rounded bg-slate-300/70 align-middle mr-1.5"></span>区间带 = 该${periodNoun}内所有日值的 min ~ max（非标准差）</p>
      <p><span class="inline-block w-2.5 h-2.5 rounded-full border-2 border-slate-400 bg-white align-middle mr-1.5"></span>空心节点 + 虚线 = 该${periodNoun}仅 ${lowConfText}数据，均值置信偏低</p>
      <p><span class="inline-block w-4 h-0.5 bg-slate-300 align-middle mr-1.5"></span>某${periodNoun} 0 天数据时折线断开、区间带留空（不按 0 计）</p>
    `;
  }

  const canvas = canvasById('chart-trend');
  if (!canvas) return;
  if (trendChart) {
    trendChart.destroy();
    trendChart = null;
  }
  const existingChart = (typeof Chart !== 'undefined' && Chart.getChart) ? Chart.getChart(canvas) : null;
  if (existingChart) existingChart.destroy();
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const normalRadius = range === '24w' ? 2 : (isMonthly ? 3.5 : 3);
  const lowRadius = range === '24w' ? 3 : 4;
  const lineWidth = range === '24w' ? 1.8 : 2;
  const xTicksLimit = isMonthly ? 12 : (range === '24w' ? (trendIsPhoneLandscape() ? 10 : 6) : 6);

  trendChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '区间最大',
          data: maxData,
          borderColor: 'transparent',
          backgroundColor: cfg.band,
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: { target: 1 },
          spanGaps: false,
          tension: 0.25,
        },
        {
          label: '区间最小',
          data: minData,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          pointRadius: 0,
          pointHoverRadius: 0,
          spanGaps: false,
          tension: 0.25,
        },
        {
          label: isMonthly ? '月均值' : '周均值',
          data: avgData,
          borderColor: cfg.color,
          backgroundColor: cfg.color,
          borderWidth: lineWidth,
          tension: 0.25,
          spanGaps: false,
          pointHitRadius: 16,
          pointRadius: (c) => (lowConf[c.dataIndex] ? lowRadius : normalRadius),
          pointBackgroundColor: (c) => (lowConf[c.dataIndex] ? '#ffffff' : cfg.color),
          pointBorderColor: cfg.color,
          pointBorderWidth: (c) => (lowConf[c.dataIndex] ? 2 : 0),
          segment: {
            borderDash: (c) => ((lowConf[c.p1DataIndex] || lowConf[c.p0DataIndex]) ? [5, 4] : undefined),
          },
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: (item) => item.datasetIndex === 2,
          displayColors: false,
          callbacks: {
            title: (items) => {
              const b = buckets[items[0].dataIndex];
              return isMonthly && b.label ? `${b.label} (${b.start.slice(5)} ~ ${b.end.slice(5)})` : `${b.start} ~ ${b.end}`;
            },
            label: (item) => {
              const a = aggs[item.dataIndex];
              if (!a || a.n === 0 || a.avg === null || a.min === null || a.max === null) {
                return `该${isMonthly ? '月' : '周'}无数据`;
              }
              return [
                `${isMonthly ? '月' : '周'}均值：${fmtTrend(a.avg)} ${cfg.unit}`,
                `区间：${fmtTrend(a.min)} ~ ${fmtTrend(a.max)}`,
                `样本：${a.n} 天${a.n <= lowConfMax ? '（低置信）' : ''}`,
              ];
            },
          },
        },
      },
      scales: {
        y: { beginAtZero: false, ticks: { font: { size: 10 } } },
        x: { ticks: { font: { size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: xTicksLimit } },
      },
      onClick: (_evt, elements) => {
        let idx = -1;
        (elements || []).forEach((el) => {
          if (el.datasetIndex === 2) idx = el.index;
        });
        if (idx < 0 || !detailEl) return;
        const a = aggs[idx];
        const b = buckets[idx];
        if (!a || a.n === 0 || a.avg === null || a.min === null || a.max === null) return;
        const head = isMonthly && b.label ? b.label : `${b.start} ~ ${b.end}`;
        detailEl.innerHTML = `<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${head}</b>　均值 ${fmtTrend(a.avg)} ${cfg.unit} · 区间 ${fmtTrend(a.min)}~${fmtTrend(a.max)} · ${a.n} 天${a.n <= lowConfMax ? '（低置信）' : ''}</span>`;
      },
    },
  });

  trendRelayout();
}
