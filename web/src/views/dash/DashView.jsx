import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { store } from '../../services/state.js';
import { localDateStr, shiftDateStr } from '../../utils/date.js';
import { ChartCanvas, createAreaGradient } from '../../ui/ChartCanvas.jsx';
import { Icon } from '../../ui/Icon.jsx';
import {
  CHART_COLORS,
  buildDashboardSeries,
  extractActivityItems,
  formatWeightDrainage,
} from './trend-calc.js';

/** @type {Record<string, string>} */
const TAG_TONE_CLASSES = {
  neutral: 'bg-[#EEF3F8] text-[#4B5B70] border-[#DCE4EE]',
  warm: 'bg-[#FDF5E8] text-[#9A5B0C] border-[#F2DCB8]',
  blue: 'bg-[#EBF2FC] text-[#2F639D] border-[#C8DBF0]',
  teal: 'bg-[#ECF6F7] text-[#2D6E7A] border-[#C4E1E6]',
  indigo: 'bg-[#EFF1FA] text-[#4B5B94] border-[#CFD5EC]',
};

/**
 * 看板单指标图表卡片壳（消除 4 张图表卡片的重复结构）
 * @param {{
 *   title: string,
 *   statText: string,
 *   legends: Array<{ label: string, color: string }>,
 *   chartHeightClass?: string,
 *   detailContent: any,
 *   hintText: string,
 *   children: any,
 * }} props
 */
function MetricChartCard({
  title,
  statText,
  legends,
  chartHeightClass = 'h-44',
  detailContent,
  hintText,
  children,
}) {
  return (
    <div class="ht-card space-y-3">
      <div class="flex justify-between items-start gap-2">
        <div class="min-w-0">
          <p class="text-[10px] uppercase font-semibold tracking-wider text-[#8494A7]">{title}</p>
          <p class="text-xl font-bold text-[#162032] font-mono tabular-nums tracking-tight mt-0.5">{statText}</p>
        </div>
        <div class="flex items-center gap-2.5 text-[10px] text-[#4B5B70] font-mono shrink-0 pt-0.5">
          {legends.map((leg) => (
            <span key={leg.label} class="inline-flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: leg.color }} />
              {leg.label}
            </span>
          ))}
        </div>
      </div>

      <div class={`${chartHeightClass} w-full`}>{children}</div>

      <div class="text-[11px] text-[#4B5B70] pt-2 border-t border-[#EDF2F7] min-h-[24px] flex items-center">
        {detailContent || (
          <span class="font-mono text-[10px] text-[#8494A7]">{hintText}</span>
        )}
      </div>
    </div>
  );
}

/**
 * 鼠标悬停可点击图元时显示手型光标
 * @param {any} evt
 * @param {any[]} elements
 */
function pointerOnHover(evt, elements) {
  if (evt?.native?.target instanceof HTMLElement) {
    evt.native.target.style.cursor = elements?.length ? 'pointer' : 'default';
  }
}

/**
 * @param {{
 *   onOpenTrend: (mode: 'periodic' | 'daily', metric?: 'weight' | 'waist' | 'sleep' | 'steps') => void,
 *   onRegisterRefresh?: (fn: () => Promise<void>) => void,
 * }} props
 */
export function DashView({ onOpenTrend, onRegisterRefresh }) {
  const [range, setRange] = useState(/** @type {7 | 30} */ (store.state.dashRange === 30 ? 30 : 7));
  const [records, setRecords] = useState(/** @type {Array<Record<string, any>>} */ ([]));
  const [startStr, setStartStr] = useState(() => shiftDateStr(localDateStr(new Date()), -6));

  /** @type {[Record<string, any> | null, (v: Record<string, any> | null) => void]} */
  const [weightClick, setWeightClick] = useState(null);
  /** @type {[Record<string, any> | null, (v: Record<string, any> | null) => void]} */
  const [waistClick, setWaistClick] = useState(null);
  /** @type {[Record<string, any> | null, (v: Record<string, any> | null) => void]} */
  const [sleepClick, setSleepClick] = useState(null);
  /** @type {[Record<string, any> | null, (v: Record<string, any> | null) => void]} */
  const [stepsClick, setStepsClick] = useState(null);

  const loadData = useCallback(async (targetDays) => {
    const span = targetDays === 30 ? 30 : 7;
    const end = localDateStr(new Date());
    const start = shiftDateStr(end, -(span - 1));
    setStartStr(start);
    setWeightClick(null);
    setWaistClick(null);
    setSleepClick(null);
    setStepsClick(null);
    try {
      const res = await api.getHistoryRecords(start, end);
      const list = res && res.data ? res.data : (Array.isArray(res) ? res : []);
      setRecords(list);
    } catch (err) {
      console.error('加载看板数据失败:', err);
    }
  }, []);

  useEffect(() => {
    if (onRegisterRefresh) {
      onRegisterRefresh(() => loadData(range));
    }
  }, [onRegisterRefresh, loadData, range]);

  /** @param {7 | 30} nextRange */
  const handleSelectRange = (nextRange) => {
    setRange(nextRange);
    store.set({ dashRange: nextRange });
    loadData(nextRange);
  };

  const series = useMemo(
    () => buildDashboardSeries(records, startStr, range),
    [records, startStr, range]
  );

  const activityItems = useMemo(() => extractActivityItems(records), [records]);

  const weightDetailNode = useMemo(() => {
    if (!weightClick) return null;
    const fmtW = (v) => (v === null || v === undefined ? '--' : `${v} kg`);
    const drain = formatWeightDrainage(weightClick.weight_pm, weightClick.weight_am);
    return (
      <span class="leading-snug">
        <span class="font-mono font-semibold text-[#162032]">{weightClick.record_date}</span>
        {'　'}睡前 <span class="font-mono tabular-nums">{fmtW(weightClick.weight_pm)}</span>
        {' · '}晨起 <span class="font-mono tabular-nums">{fmtW(weightClick.weight_am)}</span>
        {drain && (
          <>
            {' · '}夜间排水 <b class="font-mono tabular-nums text-[#2F639D]">{drain.diff.toFixed(1)} kg</b>（{drain.note}）
          </>
        )}
      </span>
    );
  }, [weightClick]);

  const waistDetailNode = useMemo(() => {
    if (!waistClick) return null;
    return (
      <span>
        <span class="font-mono font-semibold text-[#162032]">{waistClick.record_date}</span>
        {'　'}腰围 <span class="font-mono tabular-nums">{waistClick.waist_size} cm</span>
      </span>
    );
  }, [waistClick]);

  const sleepDetailNode = useMemo(() => {
    if (!sleepClick) return null;
    const tagText = sleepClick.sleep_tag === 'RED' ? '熬夜' : (sleepClick.sleep_tag === 'YELLOW' ? '轻度' : '正常');
    const hours = (sleepClick.sleep_hours === null || sleepClick.sleep_hours === undefined)
      ? '--'
      : `${sleepClick.sleep_hours} 小时`;
    return (
      <span>
        <span class="font-mono font-semibold text-[#162032]">{sleepClick.record_date}</span>
        {'　'}就寝 <span class="font-mono tabular-nums">{sleepClick.sleep_start_time || '--'}</span>
        {' · '}起床 <span class="font-mono tabular-nums">{sleepClick.sleep_end_time || '--'}</span>
        {' · '}<span class="font-mono tabular-nums">{hours}</span> · {tagText}
      </span>
    );
  }, [sleepClick]);

  const stepsDetailNode = useMemo(() => {
    if (!stepsClick) return null;
    const stepsText = `${Number(stepsClick.steps).toLocaleString('en-US')} 步`;
    return (
      <span>
        <span class="font-mono font-semibold text-[#162032]">{stepsClick.record_date}</span>
        {'　'}步数 <span class="font-mono tabular-nums">{stepsText}</span>
        {stepsClick.morning_light === true ? ' · 已见晨光' : ''}
      </span>
    );
  }, [stepsClick]);

  return (
    <div class="space-y-3.5">
      {/* 顶部标题 + 7天/30天切换 */}
      <div class="flex justify-between items-center gap-2">
        <h2 class="text-sm font-bold text-[#162032] tracking-tight">数据趋势看板</h2>
        <div class="inline-flex bg-[#EEF3F8] border border-[#DCE4EE] p-0.5 rounded-lg">
          {[
            { days: /** @type {7 | 30} */ (7), label: '近7天' },
            { days: /** @type {7 | 30} */ (30), label: '近30天' },
          ].map((opt) => {
            const active = range === opt.days;
            return (
              <button
                key={opt.days}
                type="button"
                id={`btn-range-${opt.days}`}
                onClick={() => handleSelectRange(opt.days)}
                class={`px-3 py-1 rounded-md text-[11px] font-mono font-medium transition-all ${
                  active
                    ? 'bg-white text-[#2F639D] border border-[#C8DBF0] shadow-xs'
                    : 'text-[#4B5B70] hover:text-[#162032] border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 统一趋势深潜分析入口（整合逐日追踪 60~360 天 & 周期均值 12周~1年） */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenTrend('periodic')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenTrend('periodic');
          }
        }}
        class="ht-card !py-2.5 !px-3.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[#9BBCE0] transition-colors"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-7 h-7 rounded-lg bg-[#EBF2FC] border border-[#C8DBF0] flex items-center justify-center shrink-0 text-[#2F639D]">
            <Icon name="trending" size={14} />
          </div>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#162032] leading-tight">趋势深潜分析</p>
            <p class="text-[10px] font-mono text-[#8494A7] truncate mt-0.5">
              60~360天逐日 · 12周~1年周期均值
            </p>
          </div>
        </div>
        <div
          class="flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            data-action="open-trend-daily"
            onClick={() => onOpenTrend('daily')}
            class="pill-sm-btn font-mono hover:border-[#9BBCE0] hover:text-[#2F639D]"
          >
            逐日
          </button>
          <button
            type="button"
            data-action="open-trend-periodic"
            onClick={() => onOpenTrend('periodic')}
            class="pill-sm-btn font-mono bg-[#EBF2FC] text-[#2F639D] border-[#C8DBF0] hover:bg-[#DCE9FA]"
          >
            周期
          </button>
        </div>
      </div>

      {/* 1. 体重趋势图卡片 */}
      <MetricChartCard
        title="体重变化趋势 (kg)"
        statText={series.latestWeightAm !== null ? `${series.latestWeightAm} kg` : '--'}
        legends={[
          { label: '睡前', color: CHART_COLORS.weightPm },
          { label: '晨起空腹', color: CHART_COLORS.weightAm },
        ]}
        detailContent={weightDetailNode}
        hintText="↑ 点击折线查看当日睡前重 / 晨重与排水差值"
      >
        <ChartCanvas
          deps={[series]}
          buildConfig={(ctx) => ({
            type: 'line',
            data: {
              labels: series.labels,
              datasets: [
                {
                  label: '睡前体重',
                  data: series.weightPm,
                  borderColor: CHART_COLORS.weightPm,
                  borderWidth: 1.8,
                  backgroundColor: createAreaGradient(ctx, CHART_COLORS.weightPmFill),
                  fill: true,
                  tension: 0.32,
                  spanGaps: false,
                  pointBackgroundColor: '#FFFFFF',
                  pointBorderColor: CHART_COLORS.weightPm,
                  pointBorderWidth: 1.8,
                  pointRadius: range === 30 ? 2 : 3.5,
                  pointHoverRadius: 5,
                  pointHitRadius: 16,
                },
                {
                  label: '晨起体重',
                  data: series.weightAm,
                  borderColor: CHART_COLORS.weightAm,
                  borderWidth: 2.2,
                  backgroundColor: createAreaGradient(ctx, CHART_COLORS.weightAmFill),
                  fill: true,
                  tension: 0.32,
                  spanGaps: false,
                  pointBackgroundColor: '#FFFFFF',
                  pointBorderColor: CHART_COLORS.weightAm,
                  pointBorderWidth: 2,
                  pointRadius: range === 30 ? 2.2 : 3.5,
                  pointHoverRadius: 5.5,
                  pointHitRadius: 16,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: {
                legend: { display: false },
                tooltip: { itemSort: (a, b) => a.datasetIndex - b.datasetIndex },
              },
              onHover: pointerOnHover,
              onClick: (_evt, elements) => {
                if (!elements?.length) return;
                const r = series.seriesRecords[elements[0].index];
                if (r && (r.weight_am != null || r.weight_pm != null)) setWeightClick(r);
              },
              scales: {
                y: {
                  beginAtZero: false,
                  grid: { color: CHART_COLORS.grid },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick },
                },
                x: {
                  grid: { display: false },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick, maxTicksLimit: range === 30 ? 8 : 7 },
                },
              },
            },
          })}
        />
      </MetricChartCard>

      {/* 2. 腰围趋势图卡片 */}
      <MetricChartCard
        title="腰围变化趋势 (cm)"
        statText={series.latestWaist !== null ? `${series.latestWaist} cm` : '--'}
        legends={[{ label: '腰围', color: CHART_COLORS.waist }]}
        detailContent={waistDetailNode}
        hintText="↑ 点击折线查看当日腰围"
      >
        <ChartCanvas
          deps={[series]}
          buildConfig={(ctx) => ({
            type: 'line',
            data: {
              labels: series.labels,
              datasets: [
                {
                  label: '腰围',
                  data: series.waist,
                  borderColor: CHART_COLORS.waist,
                  borderWidth: 2,
                  backgroundColor: createAreaGradient(ctx, CHART_COLORS.waistFill),
                  fill: true,
                  tension: 0.32,
                  spanGaps: false,
                  pointBackgroundColor: '#FFFFFF',
                  pointBorderColor: CHART_COLORS.waist,
                  pointBorderWidth: 2,
                  pointRadius: range === 30 ? 2.2 : 3.5,
                  pointHoverRadius: 5.5,
                  pointHitRadius: 16,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: { legend: { display: false } },
              onHover: pointerOnHover,
              onClick: (_evt, elements) => {
                if (!elements?.length) return;
                const r = series.seriesRecords[elements[0].index];
                if (r && r.waist_size != null) setWaistClick(r);
              },
              scales: {
                y: {
                  beginAtZero: false,
                  grid: { color: CHART_COLORS.grid },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick },
                },
                x: {
                  grid: { display: false },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick, maxTicksLimit: range === 30 ? 8 : 7 },
                },
              },
            },
          })}
        />
      </MetricChartCard>

      {/* 3. 睡眠时长与熬夜分级柱状图 */}
      <MetricChartCard
        title="睡眠作息与质量 (小时)"
        statText={series.avgSleep !== null ? `${series.avgSleep.toFixed(1)} 小时 (均值)` : '--'}
        legends={[
          { label: '正常', color: CHART_COLORS.sleepGreen },
          { label: '轻度', color: CHART_COLORS.sleepYellow },
          { label: '熬夜', color: CHART_COLORS.sleepRed },
        ]}
        chartHeightClass="h-36"
        detailContent={sleepDetailNode}
        hintText="↑ 点击柱图查看就寝 / 起床时间"
      >
        <ChartCanvas
          deps={[series]}
          buildConfig={() => ({
            type: 'bar',
            data: {
              labels: series.labels,
              datasets: [
                {
                  label: '睡眠时长',
                  data: series.sleepHours,
                  backgroundColor: series.sleepColors,
                  borderRadius: 6,
                  borderSkipped: false,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              onHover: pointerOnHover,
              onClick: (_evt, elements) => {
                if (!elements?.length) return;
                const r = series.seriesRecords[elements[0].index];
                if (r && (r.sleep_hours != null || r.sleep_start_time)) setSleepClick(r);
              },
              scales: {
                y: {
                  beginAtZero: true,
                  max: 12,
                  grid: { color: CHART_COLORS.grid },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick },
                },
                x: {
                  grid: { display: false },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick, maxTicksLimit: range === 30 ? 8 : 7 },
                },
              },
            },
          })}
        />
      </MetricChartCard>

      {/* 4. 步数趋势图卡片 */}
      <MetricChartCard
        title="步数趋势 (步)"
        statText={series.avgSteps !== null ? `${series.avgSteps.toLocaleString('en-US')} 步 (均值)` : '--'}
        legends={[{ label: '每日步数', color: CHART_COLORS.steps }]}
        detailContent={stepsDetailNode}
        hintText="↑ 点击折线查看当日步数"
      >
        <ChartCanvas
          deps={[series]}
          buildConfig={(ctx) => ({
            type: 'line',
            data: {
              labels: series.labels,
              datasets: [
                {
                  label: '步数',
                  data: series.steps,
                  borderColor: CHART_COLORS.steps,
                  borderWidth: 2,
                  backgroundColor: createAreaGradient(ctx, CHART_COLORS.stepsFill),
                  fill: true,
                  tension: 0.32,
                  spanGaps: false,
                  pointBackgroundColor: '#FFFFFF',
                  pointBorderColor: CHART_COLORS.steps,
                  pointBorderWidth: 2,
                  pointRadius: range === 30 ? 2.2 : 3.5,
                  pointHoverRadius: 5.5,
                  pointHitRadius: 16,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: { legend: { display: false } },
              onHover: pointerOnHover,
              onClick: (_evt, elements) => {
                if (!elements?.length) return;
                const r = series.seriesRecords[elements[0].index];
                if (r && r.steps !== null && r.steps !== undefined) setStepsClick(r);
              },
              scales: {
                y: {
                  beginAtZero: true,
                  suggestedMax: 20000,
                  grid: { color: CHART_COLORS.grid },
                  ticks: {
                    font: { size: 10 },
                    color: CHART_COLORS.tick,
                    stepSize: 5000,
                    callback: (v) => (v === 0 ? '0' : `${Number(v) / 10000}万`),
                  },
                },
                x: {
                  grid: { display: false },
                  ticks: { font: { size: 10 }, color: CHART_COLORS.tick, maxTicksLimit: range === 30 ? 8 : 7 },
                },
              },
            },
          })}
        />
      </MetricChartCard>

      {/* 5. 近期活动打卡流水 */}
      <div class="ht-card space-y-2.5">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-[#162032]">近期活动打卡流水</p>
          <span class="text-[10px] font-mono text-[#8494A7] tabular-nums">{activityItems.length} 条</span>
        </div>
        <div id="dash-activities-list" class="space-y-2 text-xs max-h-56 overflow-y-auto no-scrollbar">
          {activityItems.length === 0 ? (
            <p class="text-[#8494A7] text-center py-3 font-mono text-[11px]">暂无活动记录</p>
          ) : (
            activityItems.map((item) => (
              <div key={item.date} class="p-2.5 bg-[#F7F9FC] rounded-lg border border-[#E5ECF4]">
                <div class="flex justify-between items-start gap-2 mb-1.5">
                  <span class="font-semibold text-[#162032] font-mono text-xs shrink-0">{item.date}</span>
                  <div class="flex flex-wrap gap-1 items-center justify-end">
                    {item.tags.map((tag, idx) => (
                      <span
                        key={`${tag.text}-${idx}`}
                        class={`px-1.5 py-0.5 rounded border text-[10px] font-medium font-mono ${TAG_TONE_CLASSES[tag.tone] || TAG_TONE_CLASSES.neutral}`}
                      >
                        {tag.text}
                      </span>
                    ))}
                  </div>
                </div>
                <p class="text-[#4B5B70] line-clamp-2 leading-relaxed">{item.journal}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
