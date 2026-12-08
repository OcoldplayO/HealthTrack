import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { store } from '../../services/state.js';
import { localDateStr, shiftDateStr } from '../../utils/date.js';
import { appConfirm, appToast } from '../../utils/dialog.js';
import { Icon } from '../../ui/Icon.jsx';
import { StreamPanel, useChatStream } from '../../ui/StreamPanel.jsx';
import { formatClockHm } from './insight-model.js';

const DEFAULT_WELCOME = '系统将自动提取选定周期内的晨起/睡前体重、夜间失水、熬夜红黄绿分布、运动与饮食打卡，由大模型进行深度因果归因与复盘。';

/**
 * AI 深度洞察视图
 * @param {{
 *   onOpenCompare: () => void,
 *   onOpenHistory: () => void,
 *   onRegisterRefresh?: (fn: () => Promise<void>) => void,
 * }} props
 */
export function InsightView({ onOpenCompare, onOpenHistory, onRegisterRefresh }) {
  const [days, setDays] = useState(/** @type {7 | 30 | 60} */ (30));
  const [endMode, setEndMode] = useState(/** @type {'today' | 'yesterday' | 'custom'} */ ('today'));
  const [endDate, setEndDate] = useState(() => localDateStr(new Date()));
  const [periodGenerated, setPeriodGenerated] = useState(false);
  /** @type {[{ days: number, endDate: string, hm: string } | null, (v: { days: number, endDate: string, hm: string } | null) => void]} */
  const [archiveMeta, setArchiveMeta] = useState(null);

  const loadSeqRef = useRef(0);
  const stream = useChatStream();

  const resolveEndDate = useCallback((modeVal, customVal) => {
    const today = localDateStr(new Date());
    if (modeVal === 'yesterday') return shiftDateStr(today, -1);
    if (modeVal === 'custom' && customVal) return customVal;
    return today;
  }, []);

  const checkPeriod = useCallback(async (targetDays, targetEndDate) => {
    const seq = ++loadSeqRef.current;
    const tzOffset = -new Date().getTimezoneOffset();
    try {
      const json = await api.checkInsightPeriod(targetDays, targetEndDate, tzOffset);
      if (seq !== loadSeqRef.current) return;
      const data = json && json.data;
      if (!data || !data.exists || !data.insight) {
        setPeriodGenerated(false);
        setArchiveMeta(null);
        stream.reset('点击上方按钮开始');
        return;
      }
      const item = data.insight;
      setPeriodGenerated(true);
      setArchiveMeta({
        days: targetDays,
        endDate: targetEndDate,
        hm: formatClockHm(item.created_at),
      });
      stream.setArchive({
        content: item.content || '',
        thinking: item.thinking || '',
        status: '',
      });
    } catch (_) {
      if (seq !== loadSeqRef.current) return;
      setPeriodGenerated(false);
      setArchiveMeta(null);
      stream.reset('点击上方按钮开始');
    }
  }, [stream]);

  useEffect(() => {
    if (!onRegisterRefresh) return;
    onRegisterRefresh(async () => {
      const resolved = resolveEndDate(endMode, endDate);
      setEndDate(resolved);
      await checkPeriod(days, resolved);
    });
  }, [onRegisterRefresh, checkPeriod, days, endMode, endDate, resolveEndDate]);

  useEffect(() => {
    const refreshOnResume = () => {
      if (document.visibilityState !== 'visible') return;
      if (store.state.currentTab !== 'insight' || stream.streaming) return;
      const resolved = resolveEndDate(endMode, endDate);
      checkPeriod(days, resolved);
    };
    document.addEventListener('visibilitychange', refreshOnResume);
    window.addEventListener('pageshow', refreshOnResume);
    return () => {
      document.removeEventListener('visibilitychange', refreshOnResume);
      window.removeEventListener('pageshow', refreshOnResume);
    };
  }, [checkPeriod, days, endMode, endDate, resolveEndDate, stream.streaming]);

  /** @param {7 | 30 | 60} nextDays */
  const handleSelectDays = (nextDays) => {
    if (stream.streaming) return;
    setDays(nextDays);
    setPeriodGenerated(false);
    setArchiveMeta(null);
    stream.reset('点击上方按钮开始');
    checkPeriod(nextDays, resolveEndDate(endMode, endDate));
  };

  /** @param {'today' | 'yesterday'} nextMode */
  const handleSelectEndMode = (nextMode) => {
    if (stream.streaming) return;
    const resolved = resolveEndDate(nextMode, endDate);
    setEndMode(nextMode);
    setEndDate(resolved);
    setPeriodGenerated(false);
    setArchiveMeta(null);
    stream.reset('点击上方按钮开始');
    checkPeriod(days, resolved);
  };

  /** @param {Event} e */
  const handleDateChange = (e) => {
    if (stream.streaming) return;
    const input = e.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    const val = input.value;
    const today = localDateStr(new Date());
    if (!val || val > today) {
      appToast('截止日不能晚于今天');
      input.value = resolveEndDate(endMode, endDate);
      return;
    }
    setEndMode('custom');
    setEndDate(val);
    setPeriodGenerated(false);
    setArchiveMeta(null);
    stream.reset('点击上方按钮开始');
    checkPeriod(days, val);
  };

  const handleGenerate = async () => {
    if (stream.streaming) {
      stream.stop();
      return;
    }
    const resolved = resolveEndDate(endMode, endDate);
    setEndDate(resolved);

    if (periodGenerated) {
      const ok = await appConfirm(
        `截至 ${resolved} 的近 ${days} 天已生成过洞察，重新生成会新增一条存档并重新消耗大模型额度，确定继续吗？`,
        { title: '重新生成洞察', confirmText: '确定重新生成', danger: false }
      );
      if (!ok) return;
    }

    loadSeqRef.current++;
    setArchiveMeta(null);
    const tzOffset = -new Date().getTimezoneOffset();

    await stream.start({
      url: `/api/v1/insights/stream?days=${days}&end_date=${resolved}&tz_offset=${tzOffset}`,
      runningStatus: 'AI 正在推导生理因果…',
      serviceLabel: 'AI 洞察服务',
      onComplete: () => {
        setPeriodGenerated(true);
        setArchiveMeta({
          days,
          endDate: resolved,
          hm: formatClockHm(new Date()),
        });
      },
    });
  };

  const today = localDateStr(new Date());
  const statusNode = !stream.streaming && archiveMeta ? (
    <span class="font-mono">
      近 {archiveMeta.days} 天（截至 {archiveMeta.endDate}）· 生成于 {archiveMeta.hm} ·{' '}
      <button
        type="button"
        data-action="open-history"
        onClick={onOpenHistory}
        class="text-[#2F639D] hover:text-[#244F80] font-semibold cursor-pointer"
      >
        点击查看
      </button>
    </span>
  ) : (
    stream.statusText || '点击上方按钮开始'
  );

  return (
    <div class="space-y-3.5">
      {/* 顶部标题栏 */}
      <div class="flex justify-between items-center gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-lg bg-[#EBF2FC] border border-[#C8DBF0] flex items-center justify-center text-[#2F639D] shrink-0">
            <Icon name="sparkle" size={15} />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-bold text-[#162032] leading-none truncate">AI 深度洞察</h2>
            <span class="text-[10px] font-mono text-[#8494A7] tracking-wide">CAUSAL REVIEW</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 font-mono">
          <button
            type="button"
            data-action="open-compare"
            onClick={onOpenCompare}
            class="pill-sm-btn h-8 px-2.5 inline-flex items-center gap-1 hover:border-[#9BBCE0] hover:text-[#2F639D]"
          >
            <Icon name="compare" size={12} />
            <span>阶段对比</span>
          </button>
          <button
            type="button"
            data-action="open-history"
            onClick={onOpenHistory}
            class="pill-sm-btn h-8 px-2.5 inline-flex items-center gap-1 hover:border-[#9BBCE0] hover:text-[#2F639D]"
          >
            <Icon name="clock" size={12} />
            <span>历史</span>
          </button>
        </div>
      </div>

      {/* 分析参数控制卡 */}
      <div class="ht-card space-y-2.5">
        <div class="flex justify-between items-center gap-2">
          <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">分析周期</span>
          <div class="flex gap-1">
            {([7, 30, 60]).map((d) => (
              <button
                key={d}
                type="button"
                id={`pill-${d}`}
                disabled={stream.streaming}
                onClick={() => handleSelectDays(/** @type {7 | 30 | 60} */ (d))}
                class={`ht-seg-btn ${days === d ? 'active' : ''} ${stream.streaming ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                近{d}天
              </button>
            ))}
          </div>
        </div>

        <div class="pt-2.5 border-t border-[#EDF2F7] flex items-center justify-between gap-2">
          <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7] shrink-0">截止日期</span>
          <div class="flex items-center gap-1.5 font-mono">
            {([
              { id: /** @type {'today'} */ ('today'), label: '今日' },
              { id: /** @type {'yesterday'} */ ('yesterday'), label: '昨日' },
            ]).map((opt) => (
              <button
                key={opt.id}
                type="button"
                id={`endpill-${opt.id}`}
                disabled={stream.streaming}
                onClick={() => handleSelectEndMode(opt.id)}
                class={`ht-seg-btn ${endMode === opt.id ? 'active' : ''} ${stream.streaming ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {opt.label}
              </button>
            ))}
            <input
              type="date"
              id="insight-end-date"
              max={today}
              value={endDate}
              disabled={stream.streaming}
              onChange={handleDateChange}
              class={`bg-white border text-[11px] font-mono text-[#162032] rounded-lg px-2 py-1 outline-none w-[138px] transition-colors ${
                endMode === 'custom' ? 'border-[#2F639D] bg-[#EBF2FC]/40' : 'border-[#DCE4EE] focus:border-[#2F639D]'
              } ${stream.streaming ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
          </div>
        </div>
      </div>

      {/* 主操作按钮 */}
      <button
        type="button"
        id="btn-generate-insight"
        onClick={handleGenerate}
        class={`w-full h-11 font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
          stream.streaming
            ? 'bg-[#FDEEEF] border border-[#F2C6CD] hover:bg-[#FADCE0] text-[#B43446]'
            : 'bg-[#2F639D] hover:bg-[#244F80] text-white'
        }`}
      >
        <Icon name={stream.streaming ? 'stop' : 'play'} size={13} />
        <span>{stream.streaming ? '停止生成' : (periodGenerated ? '重新生成' : '生成阶段深度洞察')}</span>
      </button>

      {/* 流式洞察渲染卡片 */}
      <StreamPanel
        title="归因分析与复盘结论"
        status={statusNode}
        statusId="insight-status-tag"
        contentId="insight-content"
        thinking={stream.thinking}
        content={stream.content}
        streaming={stream.streaming}
        errorText={stream.errorText}
        emptyText={DEFAULT_WELCOME}
      />
    </div>
  );
}
