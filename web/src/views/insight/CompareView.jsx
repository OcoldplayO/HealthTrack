import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { appConfirm, appToast } from '../../utils/dialog.js';
import { Icon } from '../../ui/Icon.jsx';
import { StreamPanel, useChatStream } from '../../ui/StreamPanel.jsx';
import {
  buildCompareRows,
  buildCompareWarnings,
  formatClockHm,
  isFutureMonth,
  monthLabel,
  monthStrOffset,
  shiftMonth,
} from './insight-model.js';

const COMPARE_EMPTY_TEXT = '选择两个月份，点击「生成阶段对比综述」，AI 将对两期的体重、腰围、睡眠、运动与服药情况进行横向对比与综合归因。';

/**
 * @typedef {{
 *   open: (monthA?: string, monthB?: string) => void,
 *   refresh: () => Promise<void>,
 * }} CompareViewApi
 */

/**
 * 阶段对比视图：两月选择器 + 指标对比快照表 + AI 对比综述
 * @param {{
 *   onBack: () => void,
 *   onRegisterApi?: (handle: CompareViewApi) => void,
 * }} props
 */
export function CompareView({ onBack, onRegisterApi }) {
  const [monthA, setMonthA] = useState(() => monthStrOffset(-1));
  const [monthB, setMonthB] = useState(() => monthStrOffset(-2));
  const [metricsA, setMetricsA] = useState(/** @type {Record<string, any> | null} */ (null));
  const [metricsB, setMetricsB] = useState(/** @type {Record<string, any> | null} */ (null));
  const [generated, setGenerated] = useState(false);
  const [archiveHm, setArchiveHm] = useState('');

  const monthARef = useRef(monthA);
  const monthBRef = useRef(monthB);
  const loadSeqRef = useRef(0);
  const stream = useChatStream();

  const refreshPeriod = useCallback(async (mA, mB) => {
    const seq = ++loadSeqRef.current;
    const tzOffset = -new Date().getTimezoneOffset();
    setArchiveHm('');
    stream.reset('加载中…');

    try {
      const json = await api.checkComparePeriod(mA, mB, tzOffset);
      if (seq !== loadSeqRef.current) return;
      const data = json && json.data;
      if (!data) throw new Error('加载失败');
      setMetricsA(data.metrics_a || null);
      setMetricsB(data.metrics_b || null);
      if (data.exists && data.insight) {
        setGenerated(true);
        const hm = formatClockHm(data.insight.created_at);
        setArchiveHm(hm);
        stream.setArchive({
          content: data.insight.content || '',
          thinking: data.insight.thinking || '',
          status: `${monthLabel(mA)} vs ${monthLabel(mB)} · 生成于 ${hm}`,
        });
      } else {
        setGenerated(false);
        stream.reset('点击上方按钮开始');
      }
    } catch (e) {
      if (seq !== loadSeqRef.current) return;
      setMetricsA(null);
      setMetricsB(null);
      setGenerated(false);
      const msg = e instanceof Error ? e.message : String(e);
      stream.setArchive({ content: '', thinking: '', status: '加载失败' });
      appToast(`加载对比数据失败：${msg}`);
    }
  }, [stream]);

  useEffect(() => {
    if (!onRegisterApi) return;
    onRegisterApi({
      open: (mA, mB) => {
        const nextA = (mA && mB) ? mA : (monthARef.current || monthStrOffset(-1));
        const nextB = (mA && mB) ? mB : (monthBRef.current || monthStrOffset(-2));
        monthARef.current = nextA;
        monthBRef.current = nextB;
        setMonthA(nextA);
        setMonthB(nextB);
      },
      refresh: () => refreshPeriod(monthARef.current, monthBRef.current),
    });
  }, [onRegisterApi, refreshPeriod]);

  /**
   * @param {'a' | 'b'} which
   * @param {-1 | 1} delta
   */
  const stepMonth = (which, delta) => {
    if (stream.streaming) return;
    const cur = which === 'a' ? monthA : monthB;
    const next = shiftMonth(cur, delta);
    if (isFutureMonth(next)) {
      appToast('不能选择未来的月份');
      return;
    }
    const nextA = which === 'a' ? next : monthA;
    const nextB = which === 'b' ? next : monthB;
    monthARef.current = nextA;
    monthBRef.current = nextB;
    setMonthA(nextA);
    setMonthB(nextB);
    refreshPeriod(nextA, nextB);
  };

  const handleGenerate = async () => {
    if (stream.streaming) {
      stream.stop();
      return;
    }
    if (generated) {
      const ok = await appConfirm(
        `「${monthLabel(monthA)} vs ${monthLabel(monthB)}」已生成过阶段对比综述，重新生成会新增一条存档并重新消耗大模型额度，确定继续吗？`,
        { title: '重新生成阶段对比', confirmText: '确定重新生成', danger: false }
      );
      if (!ok) return;
    }

    loadSeqRef.current++;
    const tzOffset = -new Date().getTimezoneOffset();
    await stream.start({
      url: `/api/v1/insights/compare/stream?month_a=${monthA}&month_b=${monthB}&tz_offset=${tzOffset}`,
      runningStatus: 'AI 正在推导两月差异…',
      serviceLabel: 'AI 对比服务',
      emptyErrorText: '未能获取到对比内容，请检查后端大模型连接。',
      onComplete: () => {
        setGenerated(true);
        setArchiveHm(formatClockHm(new Date()));
      },
    });
  };

  const rows = useMemo(() => buildCompareRows(metricsA, metricsB), [metricsA, metricsB]);
  const warnings = useMemo(
    () => buildCompareWarnings(monthA, metricsA, monthB, metricsB),
    [monthA, metricsA, monthB, metricsB]
  );

  const tableMeta = useMemo(() => {
    return [metricsA, metricsB]
      .filter((m) => m && m.record_days !== null && m.record_days !== undefined)
      .map((m) => `${m.month} ${m.record_days} 天`)
      .join(' · ');
  }, [metricsA, metricsB]);

  const aNextDisabled = stream.streaming || !monthA || isFutureMonth(shiftMonth(monthA, 1));
  const bNextDisabled = stream.streaming || !monthB || isFutureMonth(shiftMonth(monthB, 1));

  const statusText = !stream.streaming && archiveHm
    ? `${monthLabel(monthA)} vs ${monthLabel(monthB)} · 生成于 ${archiveHm}`
    : (stream.statusText || '点击上方按钮开始');

  return (
    <div class="space-y-3.5">
      {/* 顶部栏 */}
      <div class="flex justify-between items-center">
        <button
          type="button"
          data-action="cmp-back"
          onClick={onBack}
          class="inline-flex items-center gap-1 text-[#4B5B70] hover:text-[#162032] transition-colors"
        >
          <Icon name="chevronLeft" size={16} />
          <span class="text-xs font-mono font-medium">返回</span>
        </button>
        <h2 class="text-sm font-bold text-[#162032] font-mono">阶段对比</h2>
        <span class="w-10" />
      </div>

      {/* 两月选择器 */}
      <div class="ht-card space-y-2.5">
        <div class="space-y-2">
          {[
            { key: /** @type {'a'} */ ('a'), label: '对比月 A', ym: monthA, nextDisabled: aNextDisabled },
            { key: /** @type {'b'} */ ('b'), label: '对比月 B', ym: monthB, nextDisabled: bNextDisabled },
          ].map((item, idx) => (
            <>
              {idx === 1 && (
                <div key="vs" class="flex items-center gap-2">
                  <div class="flex-1 h-px bg-[#EDF2F7]" />
                  <span class="text-[9px] font-mono font-bold text-[#8494A7] shrink-0">VS</span>
                  <div class="flex-1 h-px bg-[#EDF2F7]" />
                </div>
              )}
              <div key={item.key} class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-mono font-medium text-[#4B5B70] whitespace-nowrap">
                  {item.label}
                </span>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    id={`cmp-${item.key}-prev`}
                    disabled={stream.streaming}
                    onClick={() => stepMonth(item.key, -1)}
                    class={`w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-[#DCE4EE] text-[#4B5B70] hover:border-[#9BBCE0] hover:text-[#2F639D] text-sm font-mono font-bold transition-colors ${
                      stream.streaming ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                  >
                    ‹
                  </button>
                  <span class="w-[104px] text-center text-xs font-bold font-mono text-[#162032] whitespace-nowrap tabular-nums">
                    {monthLabel(item.ym)}
                  </span>
                  <button
                    type="button"
                    id={`cmp-${item.key}-next`}
                    disabled={item.nextDisabled}
                    onClick={() => stepMonth(item.key, 1)}
                    class={`w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-[#DCE4EE] text-[#4B5B70] hover:border-[#9BBCE0] hover:text-[#2F639D] text-sm font-mono font-bold transition-colors ${
                      item.nextDisabled ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                  >
                    ›
                  </button>
                </div>
              </div>
            </>
          ))}
        </div>
        <p class="text-[10px] text-[#8494A7] text-center font-mono">
          默认「上月 vs 上上月」· 独立两月 · 支持跨年对比
        </p>
      </div>

      {/* 警告条 */}
      {warnings.length > 0 && (
        <div
          id="cmp-warn"
          class="bg-[#FDF5E8] border border-[#F2DCB8] text-[#9A5B0C] rounded-xl px-3 py-2 text-[11px] font-mono leading-relaxed"
        >
          {warnings.map((w, i) => (
            <div key={i}>{w}</div>
          ))}
        </div>
      )}

      {/* 生成按钮 */}
      <button
        type="button"
        id="compare-gen-btn"
        onClick={handleGenerate}
        class={`w-full h-11 font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
          stream.streaming
            ? 'bg-[#FDEEEF] border border-[#F2C6CD] hover:bg-[#FADCE0] text-[#B43446]'
            : 'bg-[#2F639D] hover:bg-[#244F80] text-white'
        }`}
      >
        <Icon name={stream.streaming ? 'stop' : 'play'} size={13} />
        <span>{stream.streaming ? '停止生成' : (generated ? '重新生成阶段对比' : '生成阶段对比综述')}</span>
      </button>

      {/* 指标对比快照表 */}
      <div class="ht-card space-y-2.5">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#EDF2F7]">
          <span class="text-xs font-bold text-[#162032] font-mono shrink-0">指标对比快照</span>
          <span id="cmp-table-meta" class="text-[10px] font-mono text-[#8494A7] text-right truncate">{tableMeta}</span>
        </div>
        <div class="w-full overflow-x-auto">
          <table class="w-full table-fixed text-[11px]">
            <colgroup>
              <col class="w-[32%]" />
              <col class="w-[26%]" />
              <col class="w-[26%]" />
              <col class="w-[16%]" />
            </colgroup>
            <thead>
              <tr class="text-[10px] font-mono text-[#8494A7] border-b border-[#EDF2F7]">
                <th class="text-left font-medium pb-2 pr-1">指标</th>
                <th class="text-right font-medium pb-2 pl-1 whitespace-nowrap">{monthA || '—'}</th>
                <th class="text-right font-medium pb-2 pl-1 whitespace-nowrap">{monthB || '—'}</th>
                <th class="text-right font-medium pb-2 pl-1">Δ</th>
              </tr>
            </thead>
            <tbody id="compare-table-body" class="font-mono divide-y divide-[#EDF2F7]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} class="py-6 text-center text-[#8494A7]">暂无数据</td>
                </tr>
              ) : (
                rows.map((row) => {
                  const deltaCls = row.deltaTone === 'good'
                    ? 'text-[#236B43]'
                    : (row.deltaTone === 'bad' ? 'text-[#B43446]' : 'text-[#8494A7]');
                  return (
                    <tr key={row.label}>
                      <td class="py-2 pr-1 text-[#4B5B70] font-sans leading-snug align-top">{row.label}</td>
                      <td class="py-2 pl-1 text-right font-bold text-[#162032] tabular-nums align-top">
                        {row.aText}
                        {row.aSub && <span class="block text-[9px] text-[#8494A7] font-normal leading-tight mt-0.5">{row.aSub}</span>}
                      </td>
                      <td class="py-2 pl-1 text-right font-bold text-[#162032] tabular-nums align-top">
                        {row.bText}
                        {row.bSub && <span class="block text-[9px] text-[#8494A7] font-normal leading-tight mt-0.5">{row.bSub}</span>}
                      </td>
                      <td class={`py-2 pl-1 text-right font-bold whitespace-nowrap tabular-nums align-top ${deltaCls}`}>
                        {row.deltaText}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI 阶段对比综述卡片 */}
      <StreamPanel
        title="阶段对比综述"
        status={statusText}
        statusId="cmp-status-tag"
        contentId="compare-insight-card"
        thinking={stream.thinking}
        content={stream.content}
        streaming={stream.streaming}
        errorText={stream.errorText}
        emptyText={COMPARE_EMPTY_TEXT}
      />
    </div>
  );
}
