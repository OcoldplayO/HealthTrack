import { useMemo, useRef, useState } from 'preact/hooks';
import { Icon } from '../../ui/Icon.jsx';
import { appCopyText, appToast } from '../../utils/dialog.js';
import { localDateStr } from '../../utils/date.js';
import {
  bandOfScore,
  filterSummaries,
  formatEntryCopyText,
  formatMmdd,
  groupSummariesByMonth,
  toneOf,
  weekdayLabel,
} from './evening-model.js';

const PAGE_SIZE = 6;
const SWIPE_WIDTH = 84;
const SWIPE_SNAP = 42;

const DATE_FILTERS = [
  { val: 'all', label: '全部' },
  { val: '7', label: '近 7 天' },
  { val: '30', label: '近 30 天' },
];

const SCORE_FILTERS = [
  { val: 'all', label: '全部' },
  { val: 'high', label: '9-10' },
  { val: 'good', label: '7-8' },
  { val: 'mid', label: '5-6' },
  { val: 'low', label: '1-4' },
];

const THUMB_STYLE = {
  width: '40px',
  height: '40px',
  minWidth: '40px',
  minHeight: '40px',
  maxWidth: '40px',
  maxHeight: '40px',
  objectFit: 'cover',
};

/**
 * 往期回顾单条卡片（含折叠详情、左滑删除、缩略图预览与一键复制）
 * @param {{
 *   item: import('./evening-model.js').EveningSummaryItem,
 *   bands: import('./evening-model.js').ScoreBand[],
 *   isExpanded: boolean,
 *   isSwipeOpen: boolean,
 *   isRemoving: boolean,
 *   onToggleExpand: (date: string) => void,
 *   onSetSwipeOpen: (date: string | null) => void,
 *   onOpenPhoto: (src: string, alt?: string) => void,
 *   onDelete: (date: string) => void,
 *   onCopy: (item: import('./evening-model.js').EveningSummaryItem) => void,
 * }} props
 */
function HistoryEntryCard({
  item,
  bands,
  isExpanded,
  isSwipeOpen,
  isRemoving,
  onToggleExpand,
  onSetSwipeOpen,
  onOpenPhoto,
  onDelete,
  onCopy,
}) {
  /** @type {{ current: HTMLDivElement | null }} */
  const panelRef = useRef(null);
  const dragRef = useRef(
    /** @type {{ id: number, x0: number, y0: number, axis: 'x' | 'y' | null, base: number, off: number } | null} */ (null)
  );
  const suppressClickUntilRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const scoreVal = item.score != null && item.score > 0 ? item.score : 7;
  const tone = toneOf(bandOfScore(bands, scoreVal).tone);
  const mmdd = formatMmdd(item.record_date);
  const items = (item.done_items || []).filter((d) => d && d.trim());
  const preview = items.length ? items[0] : '（未填完成事项）';

  /** @param {PointerEvent} e */
  const handlePointerDown = (e) => {
    const panel = panelRef.current;
    if (!panel || isRemoving) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed && sel.anchorNode && panel.contains(sel.anchorNode)) return;
    dragRef.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      axis: null,
      base: isSwipeOpen ? -SWIPE_WIDTH : 0,
      off: 0,
    };
  };

  /** @param {PointerEvent} e */
  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    const panel = panelRef.current;
    if (!drag || !panel || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'x') {
        setDragging(true);
        try {
          panel.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    }
    if (drag.axis !== 'x') return;
    let off = drag.base + dx;
    if (off > 0) off *= 0.28;
    else if (off < -SWIPE_WIDTH) off = -SWIPE_WIDTH - (Math.abs(off) - SWIPE_WIDTH) * 0.25;
    drag.off = off;
    panel.style.transform = `translateX(${off}px)`;
    if (e.cancelable) e.preventDefault();
  };

  /** @param {PointerEvent} e */
  const handlePointerUp = (e) => {
    const drag = dragRef.current;
    const panel = panelRef.current;
    if (!drag || !panel || e.pointerId !== drag.id) return;
    setDragging(false);
    panel.style.transform = '';
    if (drag.axis === 'x') {
      onSetSwipeOpen(drag.off < -SWIPE_SNAP ? item.record_date : null);
      suppressClickUntilRef.current = Date.now() + 320;
    }
    dragRef.current = null;
  };

  const handleHeadClick = () => {
    if (Date.now() < suppressClickUntilRef.current) return;
    if (isSwipeOpen) {
      onSetSwipeOpen(null);
      return;
    }
    onSetSwipeOpen(null);
    onToggleExpand(item.record_date);
  };

  return (
    <div class="evo-tl-item" data-date={item.record_date}>
      <span class="evo-tl-node" />
      <span class="evo-tl-line" />
      <div
        class={`evo-swipe ${isSwipeOpen ? 'open' : ''} ${dragging ? 'dragging' : ''} ${isRemoving ? 'removing' : ''}`}
        data-date={item.record_date}
      >
        <div class="evo-swipe-action">
          <button
            type="button"
            class="evo-swipe-del"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.record_date);
            }}
          >
            <Icon name="trash" size={15} />
            <span>删除</span>
          </button>
        </div>

        <div
          ref={panelRef}
          class="evo-swipe-panel"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div class="ht-card p-0 overflow-hidden">
            <div
              onClick={handleHeadClick}
              class="p-2.5 px-3 flex items-center gap-2.5 cursor-pointer hover:bg-[#F4F7FA]/80 active:bg-[#EEF3F8] transition-colors"
            >
              {item.photo_id ? (
                <img
                  src={`/api/v1/evening/photo/${item.photo_id}`}
                  alt={`${mmdd} 小结图片`}
                  style={THUMB_STYLE}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPhoto(`/api/v1/evening/photo/${item.photo_id}`, `${mmdd} 小结图片`);
                  }}
                  class="rounded-lg shrink-0 border border-[#DCE4EE] bg-[#EEF3F8] cursor-zoom-in"
                />
              ) : (
                <span
                  style={THUMB_STYLE}
                  class="rounded-lg shrink-0 border border-dashed border-[#DCE4EE] bg-[#F4F7FA] flex items-center justify-center text-[10px] text-[#8494A7] font-mono font-semibold"
                >
                  无图
                </span>
              )}

              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-1.5">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="text-xs font-bold font-mono text-[#162032] tabular-nums">{mmdd}</span>
                    <span class="text-[10px] text-[#8494A7] font-mono">{weekdayLabel(item.record_date)}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span
                      class={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border tabular-nums ${tone.chip}`}
                    >
                      {scoreVal} 分
                    </span>
                    <span
                      class={`text-[#8494A7] transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    >
                      <Icon name="chevron" size={12} />
                    </span>
                  </div>
                </div>
                <p class="text-xs text-[#4B5B70] truncate mt-0.5 font-sans">{preview}</p>
              </div>
            </div>

            {isExpanded && (
              <div class="px-3 pb-3 pt-2.5 border-t border-[#EDF2F7] space-y-2.5">
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <p class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">完成事项</p>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCopy(item);
                        }}
                        aria-label="复制这天的记录"
                        class="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#4B5B70] bg-[#EEF3F8] border border-[#DCE4EE] hover:bg-[#EBF2FC] hover:text-[#2F639D] px-2 py-0.5 rounded-md transition-colors active:scale-95"
                      >
                        <Icon name="copy" size={11} />
                        <span>复制</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(item.record_date);
                        }}
                        aria-label="删除这篇小结"
                        class="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#B43446] bg-[#FDF2F3] border border-[#F0CCD1] hover:bg-[#F9E3E6] px-2 py-0.5 rounded-md transition-colors active:scale-95"
                      >
                        <Icon name="trash" size={11} />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>
                  <ol class="space-y-1 evo-selectable">
                    {[0, 1, 2].map((i) => {
                      const val = (item.done_items && item.done_items[i]) || '';
                      const filled = Boolean(val && val.trim());
                      return (
                        <li
                          key={i}
                          class={`flex items-start gap-1.5 text-xs leading-relaxed ${
                            filled ? 'text-[#162032]' : 'text-[#A0AEC0]'
                          }`}
                        >
                          <span class="font-mono text-[10px] mt-0.5 tabular-nums text-[#8494A7]">{i + 1}.</span>
                          <span>{filled ? val : '未记录'}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div class="bg-[#F4F7FA] border border-[#DCE4EE] rounded-lg p-2.5">
                  <div class="flex items-center justify-between mb-1">
                    <p class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">当时的感想</p>
                    <span class="font-mono text-[10px] text-[#4B5B70] tabular-nums">自评：{scoreVal} / 10 分</span>
                  </div>
                  <p class="text-xs text-[#4B5B70] leading-relaxed evo-selectable">
                    {item.note_text && item.note_text.trim() ? item.note_text : '（未填写）'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 睡前小结 - 往期回顾时间轴列表组件
 * @param {{
 *   summaries: import('./evening-model.js').EveningSummaryItem[],
 *   bands: import('./evening-model.js').ScoreBand[],
 *   onOpenPhoto: (src: string, alt?: string) => void,
 *   onRequestDelete: (date: string) => Promise<boolean>,
 *   onFinalizeDelete: (date: string) => void,
 * }} props
 */
export function EveningHistory({
  summaries,
  bands,
  onOpenPhoto,
  onRequestDelete,
  onFinalizeDelete,
}) {
  const [dateFilter, setDateFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [visible, setVisible] = useState(PAGE_SIZE);
  /** @type {[Record<string, boolean>, any]} */
  const [expandedMap, setExpandedMap] = useState({});
  const [openSwipeDate, setOpenSwipeDate] = useState(/** @type {string | null} */ (null));
  const [removingDate, setRemovingDate] = useState(/** @type {string | null} */ (null));

  const todayStr = localDateStr(new Date());

  const filtered = useMemo(
    () => filterSummaries(summaries, { dateFilter, scoreFilter, todayStr }),
    [summaries, dateFilter, scoreFilter, todayStr]
  );

  const shown = useMemo(() => filtered.slice(0, visible), [filtered, visible]);
  const monthGroups = useMemo(() => groupSummariesByMonth(shown, filtered), [shown, filtered]);
  const remain = filtered.length - shown.length;
  const hasFilter = dateFilter !== 'all' || scoreFilter !== 'all';

  const handleToggleExpand = (date) => {
    setExpandedMap((prev) => ({ ...prev, [date]: !prev[date] }));
  };

  const handleCopy = async (item) => {
    const ok = await appCopyText(formatEntryCopyText(item));
    appToast(ok ? `已复制 ${formatMmdd(item.record_date)} 的小结` : '复制失败，请长按文字手动复制');
  };

  const handleDelete = async (date) => {
    const ok = await onRequestDelete(date);
    if (!ok) {
      setOpenSwipeDate(null);
      return;
    }
    setRemovingDate(date);
    setTimeout(() => {
      setRemovingDate((cur) => (cur === date ? null : cur));
      setOpenSwipeDate((cur) => (cur === date ? null : cur));
      onFinalizeDelete(date);
      appToast(`已删除 ${formatMmdd(date)} 的小结`);
    }, 260);
  };

  return (
    <div class="pt-2 space-y-3">
      <div class="flex items-center justify-between px-0.5">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-[#162032]">往期回顾</span>
          <span id="ev-history-total" class="text-[10px] font-mono font-bold text-[#8494A7] tabular-nums">
            {summaries.length} 篇
          </span>
        </div>
        <span class="text-[10px] font-mono text-[#8494A7]">左滑卡片可删除</span>
      </div>

      <div class="ht-card p-3 space-y-2.5">
        <div class="flex items-center gap-2">
          <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7] w-8 shrink-0">日期</span>
          <div class="flex flex-wrap gap-1.5" id="ev-filter-date">
            {DATE_FILTERS.map((opt) => (
              <button
                key={opt.val}
                type="button"
                class={`ht-seg-btn ${dateFilter === opt.val ? 'active' : ''}`}
                onClick={() => {
                  setDateFilter(opt.val);
                  setVisible(PAGE_SIZE);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7] w-8 shrink-0">评分</span>
          <div class="flex flex-wrap gap-1.5" id="ev-filter-score">
            {SCORE_FILTERS.map((opt) => (
              <button
                key={opt.val}
                type="button"
                class={`ht-seg-btn ${scoreFilter === opt.val ? 'active' : ''}`}
                onClick={() => {
                  setScoreFilter(opt.val);
                  setVisible(PAGE_SIZE);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between px-0.5 text-[10px] font-mono">
        <span class="text-[#8494A7]">
          筛选结果 <b id="ev-filter-count" class="text-[#162032] tabular-nums">{filtered.length}</b> 篇
        </span>
        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setDateFilter('all');
              setScoreFilter('all');
              setVisible(PAGE_SIZE);
            }}
            class="text-[#2F639D] hover:text-[#244F80] active:scale-95 transition-transform"
          >
            清除筛选
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div id="ev-history-empty" class="ht-card p-8 text-center space-y-1">
          <p class="font-mono text-xs text-[#8494A7]">NO DATA</p>
          <p class="text-xs font-semibold text-[#162032]">没有符合条件的小结</p>
          <p class="text-[10px] font-mono text-[#8494A7]">试着放宽日期或评分范围</p>
        </div>
      ) : (
        <div id="ev-history-list" class="space-y-0">
          {monthGroups.map((group) => (
            <div key={group.monthKey}>
              <div class="flex items-center gap-2 pt-2 pb-2.5 pl-6 font-mono text-[10px]">
                <span class="font-bold text-[#4B5B70] tracking-wider">{group.label}</span>
                <span class="flex-1 h-px bg-[#DCE4EE]" />
                <span class="text-[#8494A7] tabular-nums">{group.totalInMonth} 篇</span>
              </div>
              {group.items.map((item) => (
                <HistoryEntryCard
                  key={item.record_date}
                  item={item}
                  bands={bands}
                  isExpanded={Boolean(expandedMap[item.record_date])}
                  isSwipeOpen={openSwipeDate === item.record_date}
                  isRemoving={removingDate === item.record_date}
                  onToggleExpand={handleToggleExpand}
                  onSetSwipeOpen={setOpenSwipeDate}
                  onOpenPhoto={onOpenPhoto}
                  onDelete={handleDelete}
                  onCopy={handleCopy}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <div class="pt-1 pb-3 text-center">
          {remain > 0 ? (
            <button
              type="button"
              id="ev-load-more"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
              class="px-4 py-1.5 bg-white border border-[#DCE4EE] hover:border-[#2F639D]/40 rounded-lg text-xs font-mono text-[#4B5B70] transition-all active:scale-95 tabular-nums"
            >
              加载更多（剩 {remain} 篇）
            </button>
          ) : (
            <p class="text-[10px] font-mono text-[#8494A7]">ALL SUMMARIES LOADED</p>
          )}
        </div>
      )}
    </div>
  );
}
