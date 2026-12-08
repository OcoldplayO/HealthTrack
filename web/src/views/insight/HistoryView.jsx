import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { appConfirm, appToast } from '../../utils/dialog.js';
import { renderMarkdown } from '../../utils/format.js';
import { Icon } from '../../ui/Icon.jsx';
import { ThinkingBlock } from '../../ui/StreamPanel.jsx';
import {
  extractHistoryPreview,
  formatHistoryCardMeta,
  formatHistoryTime,
} from './insight-model.js';

/**
 * AI 洞察历史存档视图（游标分页、关键词检索、长按多选与批量删除）
 * @param {{
 *   onBack: () => void,
 *   onOpenCompareFromHistory: (monthA: string, monthB: string) => void,
 *   onDeleted: () => void,
 *   onRegisterOpen?: (fn: () => void) => void,
 * }} props
 */
export function HistoryView({ onBack, onOpenCompareFromHistory, onDeleted, onRegisterOpen }) {
  const [items, setItems] = useState(/** @type {Array<Record<string, any>>} */ ([]));
  const [beforeId, setBeforeId] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState(/** @type {0 | 7 | 30 | 60 | 'compare'} */ (0));
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(/** @type {Record<number, boolean>} */ ({}));
  const [details, setDetails] = useState(
    /** @type {Record<number, { content?: string, thinking?: string }>} */ ({})
  );
  const [manageMode, setManageMode] = useState(false);
  const [selected, setSelected] = useState(/** @type {Record<number, boolean>} */ ({}));

  /** @type {{ current: ReturnType<typeof setTimeout> | null }} */
  const searchTimerRef = useRef(null);
  /** @type {{ current: ReturnType<typeof setTimeout> | null }} */
  const pressTimerRef = useRef(null);
  const pressStateRef = useRef({ pointerId: -1, startX: 0, startY: 0, fired: false });
  const reqSeqRef = useRef(0);

  const fetchPage = useCallback(async ({ reset, nextFilter, nextQuery, cursor }) => {
    const seq = ++reqSeqRef.current;
    setLoading(true);
    if (reset) {
      setItems([]);
      setBeforeId(0);
      setHasMore(false);
      setError('');
      setExpanded({});
      setDetails({});
    }

    /** @type {Record<string, string>} */
    const params = { limit: '10' };
    if (!reset && cursor > 0) params.before_id = String(cursor);
    if (nextFilter === 'compare') params.scope = 'compare';
    else if (nextFilter > 0) params.range_days = String(nextFilter);
    if (nextQuery) params.q = nextQuery;

    try {
      const json = await api.getInsightHistory(params);
      if (seq !== reqSeqRef.current) return;
      const data = (json && json.data) || {};
      const pageItems = Array.isArray(data.items) ? data.items : [];
      setItems((prev) => (reset ? pageItems : prev.concat(pageItems)));
      setHasMore(Boolean(data.has_more));
      if (pageItems.length > 0) {
        setBeforeId(pageItems[pageItems.length - 1].id);
      }
    } catch (e) {
      if (seq !== reqSeqRef.current) return;
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (seq === reqSeqRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!onRegisterOpen) return;
    onRegisterOpen(() => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      setFilter(0);
      setQuery('');
      setManageMode(false);
      setSelected({});
      fetchPage({ reset: true, nextFilter: 0, nextQuery: '', cursor: 0 });
    });
  }, [onRegisterOpen, fetchPage]);

  useEffect(() => () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
  }, []);

  const cancelLongPress = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressStateRef.current.pointerId = -1;
  };

  /** @param {0 | 7 | 30 | 60 | 'compare'} nextFilter */
  const handleSelectFilter = (nextFilter) => {
    setFilter(nextFilter);
    setManageMode(false);
    setSelected({});
    fetchPage({ reset: true, nextFilter, nextQuery: query.trim(), cursor: 0 });
  };

  /** @param {Event} e */
  const handleSearchInput = (e) => {
    const el = e.currentTarget;
    if (!(el instanceof HTMLInputElement)) return;
    const nextVal = el.value;
    setQuery(nextVal);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      searchTimerRef.current = null;
      setManageMode(false);
      setSelected({});
      fetchPage({ reset: true, nextFilter: filter, nextQuery: nextVal.trim(), cursor: 0 });
    }, 300);
  };

  const toggleManageMode = () => {
    setManageMode((prev) => {
      if (prev) setSelected({});
      return !prev;
    });
  };

  const toggleSelectId = (id) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  };

  const selectedIds = items.map((it) => it.id).filter((id) => selected[id]);
  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const handleSelectAll = () => {
    if (allSelected) {
      setSelected({});
      return;
    }
    /** @type {Record<number, boolean>} */
    const next = {};
    items.forEach((it) => {
      next[it.id] = true;
    });
    setSelected(next);
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    const ok = await appConfirm(`确定删除所选 ${selectedIds.length} 条洞察存档？删除后不可恢复。`, {
      title: '删除洞察存档',
      confirmText: '确定删除',
    });
    if (!ok) return;

    try {
      await api.batchDeleteInsights(selectedIds);
      const delSet = new Set(selectedIds);
      setItems((prev) => {
        const remaining = prev.filter((it) => !delSet.has(it.id));
        if (remaining.length === 0) setManageMode(false);
        return remaining;
      });
      setExpanded((prev) => {
        const next = { ...prev };
        selectedIds.forEach((id) => delete next[id]);
        return next;
      });
      setDetails((prev) => {
        const next = { ...prev };
        selectedIds.forEach((id) => delete next[id]);
        return next;
      });
      setSelected({});
      onDeleted();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      appToast(`删除失败：${msg}`);
    }
  };

  const handleCardClick = async (item) => {
    if (pressStateRef.current.fired) {
      pressStateRef.current.fired = false;
      return;
    }
    if (manageMode) {
      toggleSelectId(item.id);
      return;
    }
    const meta = formatHistoryCardMeta(item);
    if (meta.isCompare && meta.monthA && meta.monthB) {
      onOpenCompareFromHistory(meta.monthA, meta.monthB);
      return;
    }

    const willExpand = !expanded[item.id];
    setExpanded((prev) => ({ ...prev, [item.id]: willExpand }));
    if (willExpand && !details[item.id]) {
      try {
        const json = await api.getInsightDetail(item.id);
        const detail = (json && json.data) ? json.data : { content: '加载失败', thinking: '' };
        setDetails((prev) => ({ ...prev, [item.id]: detail }));
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setDetails((prev) => ({ ...prev, [item.id]: { content: `加载失败：${msg}`, thinking: '' } }));
      }
    }
  };

  return (
    <div class="space-y-3.5">
      {/* 顶部栏 */}
      <div class="flex justify-between items-center gap-2">
        <button
          type="button"
          data-action="back-insight"
          onClick={onBack}
          class="inline-flex items-center gap-1 text-[#4B5B70] hover:text-[#162032] transition-colors"
        >
          <Icon name="chevronLeft" size={16} />
          <span class="text-xs font-mono font-medium">返回</span>
        </button>
        <h2 class="text-sm font-bold text-[#162032] font-mono">洞察历史存档</h2>
        <button
          type="button"
          id="history-manage-btn"
          onClick={toggleManageMode}
          class={`text-xs font-mono font-medium px-2.5 py-1 rounded-lg border transition-colors ${
            items.length === 0 && !manageMode ? 'invisible' : ''
          } ${
            manageMode
              ? 'bg-[#2F639D] border-[#2F639D] text-white'
              : 'bg-white border-[#DCE4EE] text-[#4B5B70] hover:border-[#9BBCE0] hover:text-[#2F639D]'
          }`}
        >
          {manageMode ? '完成' : '管理'}
        </button>
      </div>

      {/* 关键词搜索 */}
      <div class="relative">
        <input
          id="history-search"
          type="text"
          value={query}
          onInput={handleSearchInput}
          placeholder="搜索洞察内容关键词…"
          class="w-full bg-white border border-[#DCE4EE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#162032] placeholder-[#8494A7] focus:outline-none focus:border-[#2F639D] transition-colors"
        />
        <span class="text-[#8494A7] absolute left-3 top-2.5 pointer-events-none">
          <Icon name="search" size={14} />
        </span>
      </div>

      {/* 档位筛选 */}
      <div class="grid grid-cols-5 gap-1.5 font-mono">
        {([
          { id: /** @type {0} */ (0), label: '全部' },
          { id: /** @type {7} */ (7), label: '近7天' },
          { id: /** @type {30} */ (30), label: '近30天' },
          { id: /** @type {60} */ (60), label: '近60天' },
          { id: /** @type {'compare'} */ ('compare'), label: '对比' },
        ]).map((opt) => (
          <button
            key={String(opt.id)}
            type="button"
            id={`hfilter-${opt.id}`}
            onClick={() => handleSelectFilter(opt.id)}
            class={`ht-seg-btn py-1.5 text-center ${filter === opt.id ? 'active' : ''}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* 历史列表 */}
      <div id="history-list" class="space-y-2.5">
        {items.length === 0 ? (
          loading ? (
            <p class="text-center text-xs text-[#8494A7] font-mono py-8">加载中…</p>
          ) : error ? (
            <p class="text-center text-xs text-[#B43446] py-8">加载失败：{error}</p>
          ) : (
            <div class="ht-card border-dashed py-10 text-center text-xs text-[#8494A7]">
              暂无洞察存档
              <br />
              <span class="text-[11px] font-mono">在洞察页生成后会自动存档到这里</span>
            </div>
          )
        ) : (
          items.map((it) => {
            const meta = formatHistoryCardMeta(it);
            const isOpen = Boolean(expanded[it.id]);
            const isSelected = Boolean(selected[it.id]);
            const timeStr = formatHistoryTime(it.created_at);
            const preview = extractHistoryPreview(it.content);
            const full = details[it.id];

            return (
              <div
                key={it.id}
                data-hp-id={it.id}
                onPointerDown={(e) => {
                  if (manageMode) return;
                  cancelLongPress();
                  pressStateRef.current = {
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    fired: false,
                  };
                  pressTimerRef.current = setTimeout(() => {
                    pressTimerRef.current = null;
                    pressStateRef.current.fired = true;
                    setManageMode(true);
                    setSelected({ [it.id]: true });
                  }, 500);
                }}
                onPointerMove={(e) => {
                  const ps = pressStateRef.current;
                  if (e.pointerId !== ps.pointerId || !pressTimerRef.current) return;
                  if (Math.hypot(e.clientX - ps.startX, e.clientY - ps.startY) > 10) cancelLongPress();
                }}
                onPointerUp={cancelLongPress}
                onPointerCancel={cancelLongPress}
                onContextMenu={(e) => e.preventDefault()}
                class={`ht-card transition-colors ${
                  manageMode && isSelected ? '!border-[#2F639D] ring-1 ring-[#2F639D]' : ''
                }`}
              >
                <div
                  onClick={() => handleCardClick(it)}
                  class={`cursor-pointer select-none ${manageMode ? 'flex items-start gap-3' : ''}`}
                >
                  {manageMode && (
                    <div
                      class={`mt-0.5 w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#2F639D] border-[#2F639D] text-white'
                          : 'border-[#CBD5E1] bg-white'
                      }`}
                    >
                      {isSelected && <Icon name="check" size={11} />}
                    </div>
                  )}

                  <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center gap-2 mb-1.5">
                      <span class="text-xs font-bold text-[#162032] font-mono truncate">{meta.headTitle}</span>
                      <span
                        class={`text-[9px] px-1.5 py-0.5 rounded border font-mono font-medium shrink-0 ${
                          meta.isCompare
                            ? 'bg-[#EBF2FC] text-[#2F639D] border-[#C8DBF0]'
                            : 'bg-[#EEF3F8] text-[#4B5B70] border-[#DCE4EE]'
                        }`}
                      >
                        {meta.headBadge}
                      </span>
                    </div>

                    <p class={`text-xs text-[#4B5B70] leading-relaxed ${isOpen && !manageMode ? '' : 'line-clamp-2'}`}>
                      {preview}
                    </p>

                    <div class="flex justify-between items-center mt-2.5 pt-2 border-t border-[#EDF2F7] font-mono text-[10px]">
                      <span class="text-[#8494A7] truncate">
                        {timeStr}
                        {it.model ? ` · ${it.model}` : ''}
                      </span>
                      {!manageMode && (
                        <span class="text-[#2F639D] font-semibold shrink-0">
                          {meta.isCompare ? '查看对比 ›' : (isOpen ? '收起 ▴' : '展开 ▾')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!manageMode && isOpen && (
                  <div class="mt-2.5 pt-2.5 border-t border-[#EDF2F7]">
                    {!full ? (
                      <p class="text-[11px] font-mono text-[#8494A7]">加载全文…</p>
                    ) : (
                      <>
                        <ThinkingBlock thinking={full.thinking || ''} className="mb-2.5" />
                        <div
                          class="text-xs text-[#162032] leading-relaxed markdown-body"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(full.content || '') }}
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 游标分页加载更多 */}
      {hasMore && (
        <button
          type="button"
          id="history-loadmore"
          disabled={loading}
          onClick={() => fetchPage({ reset: false, nextFilter: filter, nextQuery: query.trim(), cursor: beforeId })}
          class="w-full py-2.5 rounded-xl ht-card text-xs font-mono font-medium text-[#2F639D] hover:border-[#9BBCE0] transition-colors"
        >
          {loading ? '加载中…' : '加载更多'}
        </button>
      )}

      {/* 管理模式底部操作条 */}
      {manageMode && items.length > 0 && (
        <div
          id="history-delete-bar"
          class="sticky bottom-2 z-10 flex items-center justify-between bg-[#162032]/95 backdrop-blur-md text-white rounded-xl px-4 py-2.5 shadow-lg border border-[#2A3952]"
        >
          <button
            type="button"
            onClick={handleSelectAll}
            class="text-xs font-mono font-medium text-[#C8DBF0] hover:text-white transition-colors"
          >
            {allSelected ? '取消全选' : '全选'}
          </button>
          <span class="text-xs font-mono text-[#8494A7]">已选 {selectedIds.length} 项</span>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleBatchDelete}
            class={`text-xs font-mono font-medium px-3.5 py-1.5 rounded-lg transition-colors ${
              selectedIds.length > 0
                ? 'bg-[#C85A68] hover:bg-[#B43446] text-white'
                : 'bg-[#2A3952] text-[#8494A7] cursor-not-allowed'
            }`}
          >
            {selectedIds.length > 0 ? `删除所选 (${selectedIds.length})` : '删除所选'}
          </button>
        </div>
      )}
    </div>
  );
}
