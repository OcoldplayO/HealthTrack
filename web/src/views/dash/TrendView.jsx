import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { navigateTab } from '../../services/router.js';
import { localDateStr } from '../../utils/date.js';
import { ChartCanvas } from '../../ui/ChartCanvas.jsx';
import { Icon } from '../../ui/Icon.jsx';
import {
  CHART_COLORS,
  TD_DAYS,
  TD_RANGES,
  TREND_METRICS,
  TREND_RANGES,
  TREND_WEEKS,
  formatMetricValue,
  formatWeightDrainage,
  tdBuildDays,
  tdMovingAverage,
  trendAggregate,
  trendBuildBuckets,
  trendBuildMonthBuckets,
  trendPeriodDelta,
} from './trend-calc.js';

const TREND_STORAGE_KEY = 'ht_trend_range';
const TD_STORAGE_KEY = 'ht_td_days';
const TD_FIT_MIN_W = 560;
const LANDSCAPE_MQ = '(orientation: landscape) and (max-height: 600px)';

/** @type {Record<number, number>} */
const TD_SCROLL_WIDTH = {
  60: 60 * 22,
  90: 90 * 18,
};

function loadSavedPeriodicRange() {
  try {
    const raw = localStorage.getItem(TREND_STORAGE_KEY);
    if (raw && TREND_RANGES.includes(raw)) return /** @type {'12w' | '24w' | '12m'} */ (raw);
  } catch (_) {}
  return '12w';
}

function loadSavedDailyDays() {
  try {
    const raw = Number(localStorage.getItem(TD_STORAGE_KEY));
    if (TD_RANGES.includes(raw)) return /** @type {60 | 90 | 180 | 360} */ (raw);
  } catch (_) {}
  return TD_DAYS;
}

/**
 * @param {'12w' | '24w' | '12m'} range
 * @param {Date} [anchorDate]
 */
function buildPeriodicBuckets(range, anchorDate = new Date()) {
  if (range === '24w') return trendBuildBuckets(anchorDate, 24);
  if (range === '12m') return trendBuildMonthBuckets(anchorDate, 12);
  return trendBuildBuckets(anchorDate, TREND_WEEKS);
}

/**
 * @typedef {{
 *   activate: (preferredMode?: 'periodic' | 'daily', preferredMetric?: 'weight' | 'waist' | 'sleep' | 'steps') => Promise<void>,
 *   deactivate: () => void,
 * }} TrendViewApi
 */

/**
 * 统一趋势深潜视图：合并「周期均值（12周/24周/1年）」与「逐日追踪（60/90/180/360天）」
 * @param {{ onRegisterApi?: (handle: TrendViewApi) => void }} props
 */
export function TrendView({ onRegisterApi }) {
  const [active, setActive] = useState(false);
  const [mode, setMode] = useState(/** @type {'periodic' | 'daily'} */ ('periodic'));
  const [metric, setMetric] = useState(/** @type {'weight' | 'waist' | 'sleep' | 'steps'} */ ('weight'));
  const [periodicRange, setPeriodicRange] = useState(loadSavedPeriodicRange);
  const [dailyDays, setDailyDays] = useState(loadSavedDailyDays);
  const [records, setRecords] = useState(/** @type {Array<Record<string, any>>} */ ([]));
  const [isLandscape, setIsLandscape] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(LANDSCAPE_MQ).matches
      : false
  );
  const [containerWidth, setContainerWidth] = useState(400);

  /** @type {[any, (v: any) => void]} */
  const [clickedNode, setClickedNode] = useState(null);

  /** @type {{ current: HTMLDivElement | null }} */
  const scrollRef = useRef(null);
  /** @type {{ current: any }} */
  const chartInstanceRef = useRef(null);
  const reqIdRef = useRef(0);

  const measureContainer = useCallback(() => {
    if (scrollRef.current) {
      const w = scrollRef.current.clientWidth;
      if (w > 0) setContainerWidth(w);
    } else if (typeof window !== 'undefined') {
      const frame = document.getElementById('app-frame');
      const w = frame ? frame.clientWidth - 48 : window.innerWidth - 48;
      if (w > 0) setContainerWidth(w);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(LANDSCAPE_MQ);
    const onResize = () => {
      setIsLandscape(mq.matches);
      measureContainer();
      if (chartInstanceRef.current) {
        chartInstanceRef.current.resize();
      }
    };
    window.addEventListener('resize', onResize);
    if (mq.addEventListener) mq.addEventListener('change', onResize);
    else if (mq.addListener) mq.addListener(onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (mq.removeEventListener) mq.removeEventListener('change', onResize);
      else if (mq.removeListener) mq.removeListener(onResize);
    };
  }, [measureContainer]);

  useEffect(() => {
    const frame = document.getElementById('app-frame');
    if (frame) {
      frame.classList.toggle('frame-wide', active && isLandscape);
    }
    if (active) {
      requestAnimationFrame(() => {
        measureContainer();
        if (chartInstanceRef.current) chartInstanceRef.current.resize();
      });
    }
  }, [active, isLandscape, mode, measureContainer]);

  const fetchForState = useCallback(async (targetMode, targetRange, targetDays) => {
    const reqId = ++reqIdRef.current;
    let startStr;
    let endStr;
    if (targetMode === 'periodic') {
      const buckets = buildPeriodicBuckets(targetRange);
      startStr = buckets[0].start;
      endStr = localDateStr(new Date());
    } else {
      const days = tdBuildDays(new Date(), targetDays);
      startStr = days[0];
      endStr = days[days.length - 1];
    }

    try {
      const res = await api.getHistoryRecords(startStr, endStr);
      if (reqId !== reqIdRef.current) return;
      const list = res && res.data ? res.data : (Array.isArray(res) ? res : []);
      setRecords(list);
    } catch (_) {
      if (reqId !== reqIdRef.current) return;
      setRecords([]);
    }
  }, []);

  useEffect(() => {
    if (!onRegisterApi) return undefined;
    onRegisterApi({
      activate: async (preferredMode, preferredMetric) => {
        const nextMode = preferredMode || mode;
        if (preferredMode) setMode(preferredMode);
        if (preferredMetric && TREND_METRICS[preferredMetric]) setMetric(preferredMetric);
        setClickedNode(null);
        setActive(true);
        await fetchForState(nextMode, periodicRange, dailyDays);
      },
      deactivate: () => {
        setActive(false);
        const frame = document.getElementById('app-frame');
        if (frame) frame.classList.remove('frame-wide');
      },
    });
  }, [onRegisterApi, mode, periodicRange, dailyDays, fetchForState]);

  const handleSwitchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setClickedNode(null);
    fetchForState(nextMode, periodicRange, dailyDays);
  };

  /** @param {'12w' | '24w' | '12m'} nextRange */
  const handleSelectPeriodicRange = (nextRange) => {
    setPeriodicRange(nextRange);
    setClickedNode(null);
    try {
      localStorage.setItem(TREND_STORAGE_KEY, nextRange);
    } catch (_) {}
    fetchForState('periodic', nextRange, dailyDays);
  };

  /** @param {60 | 90 | 180 | 360} nextDays */
  const handleSelectDailyDays = (nextDays) => {
    setDailyDays(nextDays);
    setClickedNode(null);
    try {
      localStorage.setItem(TD_STORAGE_KEY, String(nextDays));
    } catch (_) {}
    fetchForState('daily', periodicRange, nextDays);
  };

  /** @param {'weight' | 'waist' | 'sleep' | 'steps'} nextMetric */
  const handleSelectMetric = (nextMetric) => {
    setMetric(nextMetric);
    setClickedNode(null);
  };

  const cfg = TREND_METRICS[metric];

  // 周期均值派生数据
  const periodicModel = useMemo(() => {
    const isMonthly = periodicRange === '12m';
    const lowConfMax = isMonthly ? 7 : 3;
    const unitLabel = isMonthly ? '个月' : '周';
    const rangeTitle = periodicRange === '24w' ? '近 24 周' : (isMonthly ? '近 1 年' : '近 12 周');
    const buckets = buildPeriodicBuckets(periodicRange);
    const aggs = trendAggregate(records, buckets, cfg.field);
    const summary = trendPeriodDelta(aggs);

    const labels = buckets.map((b, idx) => {
      if (isMonthly && b.label) {
        return idx === 0 || b.label.endsWith('-01') ? b.label.slice(2).replace('-', '/') : `${b.label.slice(5)}月`;
      }
      if (periodicRange === '24w') {
        const prevYear = idx > 0 ? buckets[idx - 1].start.slice(0, 4) : '';
        const curYear = b.start.slice(0, 4);
        if (idx === 0 || curYear !== prevYear) return b.start.slice(2).replace('-', '/');
      }
      return b.start.slice(5);
    });

    const maxData = aggs.map((a) => a.max);
    const minData = aggs.map((a) => a.min);
    const avgData = aggs.map((a) => a.avg);
    const lowConf = aggs.map((a) => a.n >= 1 && a.n <= lowConfMax);

    let statText = '--';
    let noteLines = [`${rangeTitle}暂无数据`];
    let deltaLeft = `${rangeTitle}暂无变化数据`;

    if (summary.lastIdx >= 0) {
      const a = aggs[summary.lastIdx];
      const b = buckets[summary.lastIdx];
      if (a.avg !== null) statText = `${formatMetricValue(a.avg, cfg.int)} ${cfg.unit}`;
      const titleText = isMonthly && b.label
        ? `${b.label} 月均值`
        : `${b.start.slice(5)}~${b.end.slice(5)} 周均值`;
      noteLines = [titleText, `${a.n} 天数据${a.n <= lowConfMax ? '（低置信）' : ''}`];
      if (summary.delta !== null) {
        const absVal = Math.abs(summary.delta);
        const signed = summary.delta > 0
          ? `+${formatMetricValue(absVal, cfg.int)}`
          : (summary.delta < 0 ? `-${formatMetricValue(absVal, cfg.int)}` : '持平');
        deltaLeft = `${rangeTitle}变化 ${signed}${summary.delta === 0 ? '' : ` ${cfg.unit}`}`;
      } else {
        deltaLeft = `${rangeTitle}变化 待积累对比`;
      }
    }

    const deltaRight = `有效 ${summary.validCount}/${buckets.length}${unitLabel}`;
    return {
      isMonthly,
      lowConfMax,
      rangeTitle,
      buckets,
      aggs,
      summary,
      labels,
      maxData,
      minData,
      avgData,
      lowConf,
      statText,
      noteLines,
      deltaLeft,
      deltaRight,
    };
  }, [periodicRange, records, cfg]);

  // 逐日追踪派生数据
  const dailyModel = useMemo(() => {
    const days = tdBuildDays(new Date(), dailyDays);
    /** @type {Record<string, any>} */
    const byDate = Object.create(null);
    records.forEach((r) => {
      if (r && r.record_date) byDate[r.record_date] = r;
    });

    const values = days.map((ds) => {
      const r = byDate[ds];
      if (!r) return null;
      const v = r[cfg.field];
      if (v === null || v === undefined || v === '' || isNaN(Number(v))) return null;
      return Number(v);
    });
    const labels = days.map((ds) => ds.slice(5));
    const isLongRange = dailyDays >= 180;
    const valid = /** @type {number[]} */ (values.filter((v) => v !== null));
    const maValues = isLongRange ? tdMovingAverage(values, 7) : null;

    let statText = '--';
    let noteLines = [`近 ${dailyDays} 天暂无数据`];
    if (valid.length > 0) {
      if (cfg.avgStat) {
        const avg = valid.reduce((a, c) => a + c, 0) / valid.length;
        statText = cfg.key === 'sleep'
          ? `${avg.toFixed(1)} 小时 (均值)`
          : `${Math.round(avg).toLocaleString('en-US')} 步 (均值)`;
      } else {
        statText = `${valid[valid.length - 1]} ${cfg.unit}`;
      }
      noteLines = [`近 ${dailyDays} 天逐日`, `有效 ${valid.length} 天`];
    }

    return {
      days,
      byDate,
      values,
      labels,
      isLongRange,
      maValues,
      hasData: valid.length > 0,
      statText,
      noteLines,
    };
  }, [dailyDays, records, cfg]);

  const dailyScrollable = mode === 'daily' && dailyDays <= 90 && containerWidth < TD_FIT_MIN_W;
  const fitWide = containerWidth >= TD_FIT_MIN_W;
  const dailyPortraitW = TD_SCROLL_WIDTH[dailyDays] || 1620;

  useEffect(() => {
    if (!active || mode !== 'daily' || !dailyScrollable) return;
    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollLeft = el.scrollWidth;
    });
  }, [active, mode, dailyScrollable, dailyDays, metric, records]);

  // 详情栏文案
  const detailNode = useMemo(() => {
    if (!clickedNode) return null;
    if (clickedNode.type === 'periodic') {
      const { head, agg, isMonthly, lowConfMax } = clickedNode;
      return (
        <span>
          <b class="text-[#162032] font-mono">{head}</b>
          {'　'}均值 <span class="font-mono tabular-nums">{formatMetricValue(agg.avg, cfg.int)} {cfg.unit}</span>
          {' · '}区间 <span class="font-mono tabular-nums">{formatMetricValue(agg.min, cfg.int)}~{formatMetricValue(agg.max, cfg.int)}</span>
          {' · '}<span class="font-mono tabular-nums">{agg.n}</span> 天{agg.n <= lowConfMax ? `（${isMonthly ? '月' : '周'}低置信）` : ''}
        </span>
      );
    }

    const r = clickedNode.record;
    if (!r) return null;
    if (metric === 'weight') {
      const fmtW = (v) => (v === null || v === undefined ? '--' : `${v} kg`);
      const drain = formatWeightDrainage(r.weight_pm, r.weight_am);
      return (
        <span>
          <b class="text-[#162032] font-mono">{r.record_date}</b>
          {'　'}睡前 <span class="font-mono tabular-nums">{fmtW(r.weight_pm)}</span>
          {' · '}晨起 <span class="font-mono tabular-nums">{fmtW(r.weight_am)}</span>
          {drain && (
            <>
              {' · '}夜间排水 <b class="text-[#2F639D] font-mono tabular-nums">{drain.diff.toFixed(1)} kg</b>
            </>
          )}
        </span>
      );
    }
    if (metric === 'waist') {
      return (
        <span>
          <b class="text-[#162032] font-mono">{r.record_date}</b>
          {'　'}腰围 <span class="font-mono tabular-nums">{r.waist_size ?? '--'} cm</span>
        </span>
      );
    }
    if (metric === 'steps') {
      return (
        <span>
          <b class="text-[#162032] font-mono">{r.record_date}</b>
          {'　'}步数 <span class="font-mono tabular-nums">{Number(r.steps).toLocaleString('en-US')} 步</span>
          {r.morning_light === true ? ' · 已见晨光' : ''}
        </span>
      );
    }
    const tagText = r.sleep_tag === 'RED' ? '熬夜' : (r.sleep_tag === 'YELLOW' ? '轻度' : '正常');
    const hours = (r.sleep_hours === null || r.sleep_hours === undefined) ? '--' : `${r.sleep_hours} 小时`;
    return (
      <span>
        <b class="text-[#162032] font-mono">{r.record_date}</b>
        {'　'}就寝 <span class="font-mono tabular-nums">{r.sleep_start_time || '--'}</span>
        {' · '}起床 <span class="font-mono tabular-nums">{r.sleep_end_time || '--'}</span>
        {' · '}<span class="font-mono tabular-nums">{hours}</span> · {tagText}
      </span>
    );
  }, [clickedNode, metric, cfg]);

  const activeStat = mode === 'periodic' ? periodicModel.statText : dailyModel.statText;
  const activeNoteLines = mode === 'periodic' ? periodicModel.noteLines : dailyModel.noteLines;
  const activeLabel = mode === 'periodic'
    ? cfg.periodicLabel.replace('均值', periodicModel.isMonthly ? '月均值' : '周均值')
    : cfg.dailyLabel;

  const defaultHint = useMemo(() => {
    if (mode === 'periodic') {
      return periodicModel.summary.lastIdx >= 0
        ? `↑ 点击节点查看该${periodicModel.isMonthly ? '月' : '周'}均值与区间`
        : `${periodicModel.rangeTitle}暂无该指标数据，记录几天后再来看看`;
    }
    return dailyModel.isLongRange
      ? `全览近 ${dailyDays} 天（含 7 日均线）· 点击节点看当日详情`
      : `↔ 左右拖动看全 ${dailyDays} 天 · 点击节点看当日详情`;
  }, [mode, periodicModel, dailyModel.isLongRange, dailyDays]);

  return (
    <div class="space-y-3.5">
      {/* 顶部栏（横屏自动切为紧凑单行，对应 app.css #app-frame.frame-wide） */}
      <div id="trend-topbar" class="space-y-2.5">
        <div id="trend-header" class="flex justify-between items-center gap-2">
          <button
            type="button"
            data-action="back-dash"
            onClick={() => navigateTab('dash')}
            class="inline-flex items-center gap-1 text-[#4B5B70] hover:text-[#162032] transition-colors shrink-0"
          >
            <Icon name="chevronLeft" size={16} />
            <span class="text-xs font-semibold">返回</span>
          </button>

          {/* 模式切换：周期均值 / 逐日追踪 */}
          <div id="trend-mode-tabs" class="inline-flex bg-[#EEF3F8] border border-[#DCE4EE] p-0.5 rounded-lg">
            {[
              { id: /** @type {'periodic'} */ ('periodic'), label: '周期均值' },
              { id: /** @type {'daily'} */ ('daily'), label: '逐日追踪' },
            ].map((m) => {
              const isSelected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-action={`trend-mode-${m.id}`}
                  onClick={() => handleSwitchMode(m.id)}
                  class={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                    isSelected
                      ? 'bg-white text-[#2F639D] border border-[#C8DBF0]'
                      : 'text-[#4B5B70] hover:text-[#162032] border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <span id="trend-header-spacer" class="w-10 shrink-0" />
        </div>

        {/* 周期/天数切换 */}
        {mode === 'periodic' ? (
          <div id="trend-range-tabs" class="grid grid-cols-3 gap-1.5">
            {[
              { key: /** @type {'12w'} */ ('12w'), label: '12周' },
              { key: /** @type {'24w'} */ ('24w'), label: '24周' },
              { key: /** @type {'12m'} */ ('12m'), label: '1年 · 月均' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                id={`trend-range-${opt.key}`}
                onClick={() => handleSelectPeriodicRange(opt.key)}
                class={`ht-seg-btn py-1.5 text-center ${periodicRange === opt.key ? 'active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : (
          <div id="trend-range-tabs" class="grid grid-cols-4 gap-1.5">
            {TD_RANGES.map((d) => (
              <button
                key={d}
                type="button"
                id={`td-range-${d}`}
                onClick={() => handleSelectDailyDays(/** @type {60 | 90 | 180 | 360} */ (d))}
                class={`ht-seg-btn py-1.5 text-center ${dailyDays === d ? 'active' : ''}`}
              >
                {d}天
              </button>
            ))}
          </div>
        )}

        {/* 指标切换 */}
        <div id="trend-tabs" class="grid grid-cols-4 gap-1.5">
          {(['weight', 'waist', 'sleep', 'steps']).map((m) => (
            <button
              key={m}
              type="button"
              id={`trend-tab-${m}`}
              onClick={() => handleSelectMetric(/** @type {'weight' | 'waist' | 'sleep' | 'steps'} */ (m))}
              class={`ht-seg-btn py-1.5 text-center ${metric === m ? 'active' : ''}`}
            >
              {TREND_METRICS[m].tabLabel}
            </button>
          ))}
        </div>
      </div>

      {/* 主图表卡片 */}
      <div id="trend-card" class="ht-card space-y-3">
        <div id="trend-metric-head" class="space-y-2">
          <div class="flex justify-between items-start gap-2">
            <div class="min-w-0">
              <p class="text-[10px] uppercase font-semibold tracking-wider text-[#8494A7]">{activeLabel}</p>
              <p class="text-xl font-bold text-[#162032] tracking-tight mt-0.5 font-mono tabular-nums">{activeStat}</p>
            </div>
            <div class="text-[10px] font-mono text-[#4B5B70] text-right leading-relaxed shrink-0">
              {activeNoteLines.map((line, idx) => (
                <div key={idx}>{line}</div>
              ))}
            </div>
          </div>

          {mode === 'periodic' && (
            <div
              id="trend-delta-summary"
              class="flex items-center justify-between gap-2 pt-2 border-t border-[#EDF2F7] text-[10px] font-mono text-[#4B5B70] whitespace-nowrap"
            >
              <span class="truncate">{periodicModel.deltaLeft}</span>
              <span class="text-[#8494A7] shrink-0">{periodicModel.deltaRight}</span>
            </div>
          )}
        </div>

        {mode === 'periodic' ? (
          <div
            id="trend-chart-box"
            class="w-full"
            style={{ height: isLandscape ? '160px' : '224px' }}
          >
            <ChartCanvas
              deps={[periodicModel, cfg, isLandscape]}
              onChartInstance={(inst) => {
                chartInstanceRef.current = inst;
              }}
              buildConfig={() => {
                const { isMonthly, lowConfMax, buckets, aggs, labels, maxData, minData, avgData, lowConf } = periodicModel;
                const normalRadius = periodicRange === '24w' ? 2 : (isMonthly ? 3.5 : 3);
                const lowRadius = periodicRange === '24w' ? 3 : 4;
                const lineWidth = periodicRange === '24w' ? 1.8 : 2;
                const xTicksLimit = isMonthly ? 12 : (periodicRange === '24w' ? (isLandscape ? 10 : 6) : 6);

                return {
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
                        pointBackgroundColor: (c) => (lowConf[c.dataIndex] ? '#FFFFFF' : cfg.color),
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
                            return isMonthly && b.label
                              ? `${b.label} (${b.start.slice(5)} ~ ${b.end.slice(5)})`
                              : `${b.start} ~ ${b.end}`;
                          },
                          label: (item) => {
                            const a = aggs[item.dataIndex];
                            if (!a || a.n === 0 || a.avg === null || a.min === null || a.max === null) {
                              return `该${isMonthly ? '月' : '周'}无数据`;
                            }
                            return [
                              `${isMonthly ? '月' : '周'}均值：${formatMetricValue(a.avg, cfg.int)} ${cfg.unit}`,
                              `区间：${formatMetricValue(a.min, cfg.int)} ~ ${formatMetricValue(a.max, cfg.int)}`,
                              `样本：${a.n} 天${a.n <= lowConfMax ? '（低置信）' : ''}`,
                            ];
                          },
                        },
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: false,
                        grid: { color: CHART_COLORS.grid },
                        ticks: { font: { size: 10 }, color: CHART_COLORS.tick },
                      },
                      x: {
                        grid: { display: false },
                        ticks: { font: { size: 9 }, color: CHART_COLORS.tick, maxRotation: 0, autoSkip: true, maxTicksLimit: xTicksLimit },
                      },
                    },
                    onClick: (_evt, elements) => {
                      let idx = -1;
                      (elements || []).forEach((el) => {
                        if (el.datasetIndex === 2) idx = el.index;
                      });
                      if (idx < 0) return;
                      const a = aggs[idx];
                      const b = buckets[idx];
                      if (!a || a.n === 0 || a.avg === null || a.min === null || a.max === null) return;
                      const head = isMonthly && b.label ? b.label : `${b.start} ~ ${b.end}`;
                      setClickedNode({ type: 'periodic', head, agg: a, isMonthly, lowConfMax });
                    },
                  },
                };
              }}
            />
          </div>
        ) : (
          <div ref={scrollRef} id="td-chart-scroll" class="w-full overflow-x-auto no-scrollbar">
            <div
              id="td-chart-box"
              style={{
                width: dailyScrollable ? `${dailyPortraitW}px` : '100%',
                height: fitWide ? '150px' : '220px',
              }}
            >
              <ChartCanvas
                deps={[dailyModel, cfg, dailyDays, fitWide]}
                onChartInstance={(inst) => {
                  chartInstanceRef.current = inst;
                }}
                buildConfig={() => {
                  const { days, byDate, values, labels, isLongRange, maValues } = dailyModel;
                  const datasets = isLongRange
                    ? [
                        {
                          label: '日值',
                          data: values,
                          borderColor: cfg.rawColor,
                          backgroundColor: cfg.rawColor,
                          borderWidth: 1.2,
                          tension: 0.2,
                          spanGaps: false,
                          pointRadius: 0,
                          pointHoverRadius: 4,
                          pointHitRadius: 12,
                        },
                        {
                          label: '7日均线',
                          data: maValues || [],
                          borderColor: cfg.color,
                          backgroundColor: cfg.color,
                          borderWidth: 2,
                          tension: 0.3,
                          spanGaps: false,
                          pointRadius: 0,
                          pointHoverRadius: 0,
                          pointHitRadius: 0,
                        },
                      ]
                    : [
                        {
                          label: cfg.dailyLabel,
                          data: values,
                          borderColor: cfg.color,
                          backgroundColor: cfg.color,
                          borderWidth: 2,
                          tension: 0.25,
                          spanGaps: false,
                          pointHitRadius: 16,
                          pointRadius: dailyDays >= 90 ? 2.2 : 2.8,
                          pointBackgroundColor: '#FFFFFF',
                          pointBorderColor: cfg.color,
                          pointBorderWidth: 1.6,
                        },
                      ];

                  return {
                    type: 'line',
                    data: { labels, datasets },
                    options: {
                      responsive: true,
                      maintainAspectRatio: false,
                      interaction: { mode: 'index', intersect: false },
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          displayColors: false,
                          filter: (item) => !isLongRange || item.datasetIndex === 0,
                          callbacks: {
                            title: (items) => days[items[0].dataIndex],
                            label: (item) => {
                              const v = values[item.dataIndex];
                              if (v === null) return '当日无数据';
                              return `数值：${cfg.int ? Math.round(v).toLocaleString('en-US') : v} ${cfg.unit}`;
                            },
                          },
                        },
                      },
                      scales: {
                        y: cfg.yMax
                          ? {
                              beginAtZero: true,
                              suggestedMax: cfg.yMax,
                              grid: { color: CHART_COLORS.grid },
                              ticks: {
                                font: { size: 10 },
                                color: CHART_COLORS.tick,
                                stepSize: cfg.yStep,
                                callback: (v) => (v === 0 ? '0' : `${Number(v) / 10000}万`),
                              },
                            }
                          : {
                              beginAtZero: false,
                              grid: { color: CHART_COLORS.grid },
                              ticks: { font: { size: 10 }, color: CHART_COLORS.tick },
                            },
                        x: {
                          grid: { display: false },
                          ticks: {
                            font: { size: 9 },
                            color: CHART_COLORS.tick,
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: isLongRange ? (fitWide ? 12 : 7) : 20,
                            callback: (_val, index) => {
                              const ds = days[index];
                              if (!ds) return '';
                              if (!isLongRange) return ds.slice(5);
                              const ym = ds.slice(2, 7).replace('-', '/');
                              if (index === 0 || ds.slice(5, 7) === '01') return ym;
                              return `${ds.slice(5, 7)}月`;
                            },
                          },
                        },
                      },
                      onClick: (_evt, elements) => {
                        if (!elements?.length) return;
                        const idx = elements[0].index;
                        const ds = days[idx];
                        const r = byDate[ds];
                        if (!r || values[idx] === null) return;
                        setClickedNode({ type: 'daily', record: r });
                      },
                    },
                  };
                }}
              />
            </div>
          </div>
        )}

        <div id="trend-detail" class="text-[11px] text-[#4B5B70] pt-2 border-t border-[#EDF2F7] min-h-[24px] flex items-center">
          {detailNode || <span class="font-mono text-[10px] text-[#8494A7]">{defaultHint}</span>}
        </div>
      </div>

      {/* 图例与口径说明 */}
      <div id="trend-legend-card" class="ht-card !p-3.5 text-[11px] text-[#4B5B70] leading-relaxed space-y-1.5">
        {mode === 'periodic' ? (
          <>
            <p>
              <span class="inline-block w-4 h-2.5 rounded bg-[#D7E3F1] align-middle mr-1.5" />
              区间带 = 该{periodicModel.isMonthly ? '月' : '周'}内所有日值的 min ~ max（非标准差）
            </p>
            <p>
              <span class="inline-block w-2.5 h-2.5 rounded-full border-2 border-[#2F639D] bg-white align-middle mr-1.5" />
              空心节点 + 虚线 = 该{periodicModel.isMonthly ? '月' : '周'}仅 {periodicModel.isMonthly ? '1~7 天' : '1~3 天'}数据，均值置信偏低
            </p>
            <p>
              <span class="inline-block w-4 h-0.5 bg-[#CBD5E1] align-middle mr-1.5" />
              某{periodicModel.isMonthly ? '月' : '周'} 0 天数据时折线断开、区间带留空（不按 0 计）
            </p>
          </>
        ) : (
          <>
            <p>
              <span class="inline-block w-4 h-0.5 bg-[#CBD5E1] align-middle mr-1.5" />
              缺失日折线断开（不按 0 计）；60/90 天支持横向拖动精查，打开自动定位到最新日期
            </p>
            <p>
              <span class="inline-block w-4 h-2 rounded bg-[#D7E3F1] align-middle mr-1.5" />
              180/360 天与横屏模式自动压缩为一屏全貌，并叠加 7 日移动平均线观察长期走向
            </p>
          </>
        )}
      </div>
    </div>
  );
}
