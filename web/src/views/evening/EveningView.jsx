import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { Icon } from '../../ui/Icon.jsx';
import { ThinkingBlock, useChatStream } from '../../ui/StreamPanel.jsx';
import { localDateStr } from '../../utils/date.js';
import { appConfirm, appToast } from '../../utils/dialog.js';
import { renderMarkdown } from '../../utils/format.js';
import { EveningHistory } from './EveningHistory.jsx';
import {
  bandOfScore,
  cloneDefaultBands,
  compressEveningImage,
  formatClockHm,
  formatMmdd,
  nextTone,
  normalizeBands,
  rangeLabel,
  toneOf,
} from './evening-model.js';

const DONE_PLACEHOLDERS = [
  '最有成就感的那件事',
  '其次推进的一件事',
  '哪怕很小，也算（可留空）',
];

/**
 * 睡前小结主视图
 * @param {{
 *   onRegisterRefresh?: (fn: () => Promise<void>) => void,
 *   onOpenPhoto: (src: string, alt?: string) => void,
 * }} props
 */
export function EveningView({ onRegisterRefresh, onOpenPhoto }) {
  const [date, setDate] = useState(() => localDateStr(new Date()));
  const [doneItems, setDoneItems] = useState(/** @type {[string, string, string]} */ (['', '', '']));
  const [noteText, setNoteText] = useState('');
  const [score, setScore] = useState(7);

  const [photoId, setPhotoId] = useState(/** @type {number | null} */ (null));
  const [photoSrc, setPhotoSrc] = useState('');
  const [photoMeta, setPhotoMeta] = useState('');
  const [pendingBlob, setPendingBlob] = useState(/** @type {Blob | null} */ (null));

  const [bands, setBands] = useState(cloneDefaultBands);
  const [bandEditorOpen, setBandEditorOpen] = useState(false);
  const [savingBands, setSavingBands] = useState(false);
  const [saving, setSaving] = useState(false);

  const [summaries, setSummaries] = useState(
    /** @type {import('./evening-model.js').EveningSummaryItem[]} */ ([])
  );

  const [insightRange, setInsightRange] = useState(/** @type {7 | 30} */ (7));
  const [hasInsight, setHasInsight] = useState(false);
  const [insightMeta, setInsightMeta] = useState('');
  const stream = useChatStream();

  const dateRef = useRef(date);
  const dirtyRef = useRef(false);
  const loadSeqRef = useRef(0);
  const bandsLoadedRef = useRef(false);
  const blobUrlRef = useRef(/** @type {string | null} */ (null));
  /** @type {{ current: HTMLInputElement | null }} */
  const dateInputRef = useRef(null);
  /** @type {{ current: HTMLInputElement | null }} */
  const photoInputRef = useRef(null);

  const revokePendingBlobUrl = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, []);

  useEffect(() => () => revokePendingBlobUrl(), [revokePendingBlobUrl]);

  const resetPhotoState = useCallback(() => {
    revokePendingBlobUrl();
    setPhotoId(null);
    setPendingBlob(null);
    setPhotoSrc('');
    setPhotoMeta('');
    if (photoInputRef.current) photoInputRef.current.value = '';
  }, [revokePendingBlobUrl]);

  const loadSummaries = useCallback(async () => {
    try {
      const json = await api.getEveningSummaries();
      setSummaries((json && json.data && json.data.items) || []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      appToast(`加载往期小结失败：${msg}`);
      setSummaries([]);
    }
  }, []);

  const ensureBands = useCallback(async () => {
    if (bandsLoadedRef.current) return;
    try {
      const json = await api.getConfig();
      const raw = json && json.data && json.data.summary_score_bands;
      if (Array.isArray(raw) && raw.length) {
        setBands(normalizeBands(raw));
      }
    } catch (_) {}
    bandsLoadedRef.current = true;
  }, []);

  const loadInsight = useCallback(
    async (targetDate, seq) => {
      const isStale = () => seq !== loadSeqRef.current || targetDate !== dateRef.current;
      stream.stop();
      stream.reset('');
      setHasInsight(false);
      setInsightMeta('');
      try {
        const json = await api.getEveningInsight(targetDate);
        if (isStale()) return;
        const data = json ? json.data : null;
        if (data && data.content) {
          const rDays = Number(data.range_days);
          if (rDays === 7 || rDays === 30) setInsightRange(rDays);
          const rangeText = rDays === 7 || rDays === 30 ? `${rangeLabel(rDays)} · ` : '';
          setInsightMeta(
            `${formatMmdd(data.start_date || targetDate)} · ${rangeText}生成于 ${formatClockHm(data.created_at)}`
          );
          stream.setArchive({
            content: data.content || '',
            thinking: data.thinking || '',
            status: '',
          });
          setHasInsight(true);
        }
      } catch (_) {}
    },
    [stream]
  );

  const loadSummaryForDate = useCallback(
    async (targetDate) => {
      const seq = ++loadSeqRef.current;
      const isStale = () => seq !== loadSeqRef.current || targetDate !== dateRef.current;

      dirtyRef.current = false;
      resetPhotoState();
      try {
        const json = await api.getEveningSummary(targetDate);
        if (isStale()) return;
        const data = json ? json.data : null;
        if (data) {
          setDoneItems([
            (data.done_items && data.done_items[0]) || '',
            (data.done_items && data.done_items[1]) || '',
            (data.done_items && data.done_items[2]) || '',
          ]);
          setNoteText(data.note_text || '');
          setScore(Number(data.score) || 7);
          if (data.photo_id) {
            setPhotoId(data.photo_id);
            setPhotoSrc(`/api/v1/evening/photo/${data.photo_id}`);
            setPhotoMeta('');
          }
        } else {
          setDoneItems(['', '', '']);
          setNoteText('');
          setScore(7);
        }
        dirtyRef.current = false;
      } catch (e) {
        if (isStale()) return;
        const msg = e instanceof Error ? e.message : String(e);
        appToast(`读取该日小结失败：${msg}`);
      }
      if (!isStale()) {
        await loadInsight(targetDate, seq);
      }
    },
    [loadInsight, resetPhotoState]
  );

  const refreshAll = useCallback(async () => {
    const activeDate = dateRef.current || localDateStr(new Date());
    dateRef.current = activeDate;
    setDate(activeDate);
    if (dateInputRef.current) dateInputRef.current.value = activeDate;
    await Promise.all([ensureBands(), loadSummaryForDate(activeDate)]);
    await loadSummaries();
  }, [ensureBands, loadSummaries, loadSummaryForDate]);

  useEffect(() => {
    onRegisterRefresh?.(refreshAll);
  }, [onRegisterRefresh, refreshAll]);

  const switchDate = useCallback(
    async (target) => {
      if (!target || target === dateRef.current) return false;
      if (dirtyRef.current) {
        const ok = await appConfirm(
          `当前日期的小结有未保存改动，切换到 ${target} 后未保存内容将会丢失，确定切换吗？`,
          { title: '未保存改动', confirmText: '仍然切换', danger: false }
        );
        if (!ok) {
          if (dateInputRef.current) dateInputRef.current.value = dateRef.current;
          return false;
        }
      }
      dateRef.current = target;
      setDate(target);
      if (dateInputRef.current) dateInputRef.current.value = target;
      await loadSummaryForDate(target);
      return true;
    },
    [loadSummaryForDate]
  );

  const handleSetToday = async () => {
    const today = localDateStr(new Date());
    if (dateRef.current === today) {
      appToast('已在今日');
      return;
    }
    const switched = await switchDate(today);
    if (switched) appToast('已回到今日');
  };

  /** @param {Event} e */
  const handlePhotoPick = async (e) => {
    const input = e.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      appToast('请选择图片文件');
      return;
    }
    try {
      const blob = await compressEveningImage(file);
      revokePendingBlobUrl();
      const objUrl = URL.createObjectURL(blob);
      blobUrlRef.current = objUrl;
      setPendingBlob(blob);
      setPhotoSrc(objUrl);
      setPhotoMeta(
        `原图 ${Math.round(file.size / 1024)} KB · 压缩后约 ${Math.round(blob.size / 1024)} KB（长边 ≤1600px, JPEG q0.8）`
      );
      dirtyRef.current = true;
      appToast('图片已就绪，保存小结时上传');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appToast(`图片处理失败：${msg}`);
    }
  };

  const handleRemovePhoto = async () => {
    const ok = await appConfirm('删除今天这张图片？删除后不可恢复。', {
      title: '删除图片',
      confirmText: '删除',
    });
    if (!ok) return;
    if (photoId) {
      try {
        await api.deletePhoto(photoId);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        appToast(`删除图片失败：${msg}`);
        return;
      }
    }
    resetPhotoState();
    appToast('已删除今日图片');
  };

  const handleSaveSummary = async () => {
    const curDate = dateRef.current || localDateStr(new Date());
    const done = doneItems.map((s) => s.trim()).filter(Boolean);
    const note = noteText.trim();
    const hasPhoto = Boolean(pendingBlob || photoId);
    if (!done.length && !note && !hasPhoto) {
      appToast('至少填写三件事、图片或感想中的一项');
      return;
    }
    setSaving(true);
    try {
      let nextPhotoId = photoId;
      if (pendingBlob) {
        const upJson = await api.uploadEveningPhoto(curDate, pendingBlob);
        nextPhotoId = upJson.data && upJson.data.photo_id ? upJson.data.photo_id : null;
      }
      await api.saveEveningSummary({
        record_date: curDate,
        done_items: done,
        note_text: note,
        score,
        photo_id: nextPhotoId || null,
      });

      setPhotoId(nextPhotoId);
      if (pendingBlob && nextPhotoId) {
        revokePendingBlobUrl();
        setPhotoSrc(`/api/v1/evening/photo/${nextPhotoId}`);
        setPhotoMeta('已保存 · 长边 ≤1600px, JPEG q0.8');
      }
      setPendingBlob(null);
      dirtyRef.current = false;
      appToast('今日小结已保存');
      await loadSummaries();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appToast(`保存失败：${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBands = async () => {
    setSavingBands(true);
    try {
      await api.saveSummaryScoreBands(
        bands.map((b) => ({ range: [b.range[0], b.range[1]], label: b.label, tone: b.tone }))
      );
      appToast('评分文案已保存并生效');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appToast(`保存失败：${msg}`);
    } finally {
      setSavingBands(false);
    }
  };

  const handleGenerateInsight = async () => {
    if (stream.streaming) {
      stream.stop();
      return;
    }
    const curDate = dateRef.current || localDateStr(new Date());
    loadSeqRef.current++;
    setHasInsight(true);
    setInsightMeta(`${formatMmdd(curDate)} · ${rangeLabel(insightRange)} · 生成中…`);
    const tzOffset = -new Date().getTimezoneOffset();
    const res = await stream.start({
      url: `/api/v1/evening/insight/stream?date=${encodeURIComponent(curDate)}&days=${insightRange}&tz_offset=${tzOffset}`,
      runningStatus: `${formatMmdd(curDate)} · ${rangeLabel(insightRange)} · 生成中…`,
      emptyErrorText: '未能获取到分析内容，请检查大模型配置。',
      serviceLabel: 'AI 洞察服务',
      onComplete: () => {
        setInsightMeta(`${formatMmdd(curDate)} · ${rangeLabel(insightRange)} · 生成于 ${formatClockHm(new Date())}`);
      },
    });
    if (res?.aborted) {
      if (res.content || res.thinking) {
        setInsightMeta(`${formatMmdd(curDate)} · ${rangeLabel(insightRange)} · 已停止`);
      } else {
        setHasInsight(false);
        setInsightMeta('');
      }
    }
  };

  const handleClearInsight = async () => {
    const ok = await appConfirm('清除这一天的小结洞察？清除后可重新生成。', {
      title: '清除洞察',
      confirmText: '清除',
    });
    if (!ok) return;
    const curDate = dateRef.current || localDateStr(new Date());
    try {
      await api.deleteEveningInsight(curDate);
      stream.stop();
      stream.reset('');
      setHasInsight(false);
      setInsightMeta('');
      appToast('已清除该日小结洞察');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appToast(`清除失败：${msg}`);
    }
  };

  const handleRequestDeleteSummary = async (targetDate) => {
    const entry = summaries.find((x) => x.record_date === targetDate);
    const ok = await appConfirm(
      `${formatMmdd(targetDate)}${entry ? ` · ${entry.score} 分` : ''}，删除后不可恢复。`,
      { title: '删除这篇小结？', confirmText: '删除' }
    );
    if (!ok) return false;
    try {
      await api.deleteEveningSummary(targetDate);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appToast(`删除失败：${msg}`);
      return false;
    }
  };

  const handleFinalizeDeleteSummary = (targetDate) => {
    setSummaries((prev) => prev.filter((x) => x.record_date !== targetDate));
    if (dateRef.current === targetDate) {
      dirtyRef.current = false;
      const today = localDateStr(new Date());
      dateRef.current = today;
      setDate(today);
      if (dateInputRef.current) dateInputRef.current.value = today;
      loadSummaryForDate(today);
    }
  };

  const doneFilledCount = doneItems.filter((s) => s.trim()).length;
  const activeBand = bandOfScore(bands, score);
  const activeBandStyle = toneOf(activeBand.tone);
  const trimmedInsight = (stream.content || '').trim();
  const renderedInsightHtml = useMemo(
    () => (trimmedInsight ? renderMarkdown(stream.content) : ''),
    [stream.content, trimmedInsight]
  );

  return (
    <div class="space-y-3.5">
      {/* 顶部标题栏与日期切换 */}
      <div class="flex justify-between items-center gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-8 h-8 rounded-lg bg-[#EBF2FC] border border-[#C8DBF0] flex items-center justify-center text-[#2F639D] shrink-0">
            <Icon name="moon" size={15} />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-bold text-[#162032] leading-none truncate">睡前小结</h2>
            <span class="text-[10px] font-mono text-[#8494A7]">EVENING REVIEW</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 font-mono">
          <input
            ref={dateInputRef}
            type="date"
            id="summary-date"
            value={date}
            onChange={(e) => switchDate(e.currentTarget.value)}
            class="bg-white border border-[#DCE4EE] text-[#162032] text-xs font-mono font-medium rounded-lg px-2 py-1 w-[138px] outline-none focus:border-[#2F639D] transition-colors"
          />
          <button
            type="button"
            onClick={handleSetToday}
            class="h-8 px-2.5 bg-white border border-[#DCE4EE] hover:border-[#2F639D]/50 hover:bg-[#F4F7FA] rounded-lg text-[11px] text-[#4B5B70] font-medium transition-all active:scale-95"
          >
            今日
          </button>
        </div>
      </div>

      {/* 主卡：今日最难忘的一张图 + 感想 */}
      <div class="ht-card space-y-3">
        <div class="flex items-center justify-between pb-1">
          <span class="text-xs font-bold text-[#162032]">今日最难忘的一张图</span>
          <span class="text-[9px] font-mono text-[#8494A7]">1 PHOTO · LOCAL ONLY</span>
        </div>

        {!photoSrc ? (
          <label for="photo-input" class="block cursor-pointer">
            <div class="border border-dashed border-[#C8D4E2] hover:border-[#2F639D]/60 bg-[#F4F7FA] hover:bg-[#EBF2FC]/50 rounded-xl py-7 flex flex-col items-center justify-center transition-all active:scale-[0.99]">
              <div class="w-10 h-10 rounded-lg border border-[#DCE4EE] bg-white flex items-center justify-center text-[#2F639D] mb-2">
                <Icon name="camera" size={18} />
              </div>
              <span class="text-xs font-medium text-[#162032]">选择今天的这一张</span>
              <span class="text-[10px] font-mono text-[#8494A7] mt-0.5">自动压缩后仅存本机</span>
            </div>
          </label>
        ) : (
          <div>
            <div class="relative rounded-xl overflow-hidden bg-[#EEF3F8] border border-[#DCE4EE]">
              <img
                id="photo-preview"
                src={photoSrc}
                alt="今日图片"
                onClick={() => onOpenPhoto(photoSrc, '今日图片')}
                class="w-full h-48 object-cover cursor-zoom-in"
              />
              <div class="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#162032]/55 to-transparent" />
              <span class="absolute top-2 left-2 text-[10px] font-mono font-medium text-white bg-[#162032]/65 backdrop-blur px-2 py-0.5 rounded-md">
                TODAY PHOTO
              </span>
              <div class="absolute bottom-2 right-2 flex items-center gap-1.5 font-mono">
                <label
                  for="photo-input"
                  class="text-[10px] font-medium text-[#162032] bg-white/95 hover:bg-white px-2.5 py-1 rounded-md cursor-pointer active:scale-95 transition-transform border border-[#DCE4EE]"
                >
                  替换
                </label>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  class="text-[10px] font-medium text-[#B43446] bg-white/95 hover:bg-white px-2.5 py-1 rounded-md active:scale-95 transition-transform border border-[#F0CCD1]"
                >
                  删除
                </button>
              </div>
            </div>
            {photoMeta && <p class="pt-1.5 text-[10px] font-mono text-[#8494A7]">{photoMeta}</p>}
          </div>
        )}
        <input ref={photoInputRef} type="file" id="photo-input" accept="image/*" onChange={handlePhotoPick} class="hidden" />

        <div class="pt-2 border-t border-dashed border-[#DCE4EE]">
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">那一刻的感想</span>
            <span class="text-[10px] font-mono text-[#8494A7] tabular-nums">{noteText.length} 字</span>
          </div>
          <textarea
            id="note-text"
            rows={3}
            value={noteText}
            onInput={(e) => {
              setNoteText(e.currentTarget.value);
              dirtyRef.current = true;
            }}
            class="evo-selectable w-full bg-[#F4F7FA] text-[#162032] border border-[#DCE4EE] rounded-lg p-2.5 text-xs outline-none focus:border-[#2F639D] focus:bg-white transition-all resize-none leading-relaxed placeholder:text-[#8494A7]"
            placeholder="记录下为什么这张图值得被记住…"
          />
        </div>
      </div>

      {/* 今日完成的三件事 */}
      <div class="ht-card space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-[#162032]">今日完成的三件事</span>
          <span
            class={`text-[10px] font-mono font-bold tabular-nums transition-colors ${
              doneFilledCount === 0 ? 'text-[#8494A7]' : 'text-[#2F639D]'
            }`}
          >
            {doneFilledCount} / 3
          </span>
        </div>
        <div class="space-y-2">
          {[0, 1, 2].map((idx) => {
            const val = doneItems[idx];
            const filled = Boolean(val && val.trim());
            return (
              <div
                key={idx}
                class="flex items-center gap-2.5 bg-[#F4F7FA] border border-[#DCE4EE] rounded-lg px-2.5 py-2 focus-within:border-[#2F639D] focus-within:bg-white transition-all"
              >
                <span
                  class={`w-5 h-5 rounded-md flex-none flex items-center justify-center text-[10px] font-bold font-mono border transition-colors ${
                    filled
                      ? 'bg-[#2F639D] text-white border-[#2F639D]'
                      : 'bg-[#EEF3F8] text-[#8494A7] border-[#DCE4EE]'
                  }`}
                >
                  {idx + 1}
                </span>
                <input
                  id={`done-${idx + 1}`}
                  type="text"
                  maxLength={200}
                  value={val}
                  placeholder={DONE_PLACEHOLDERS[idx]}
                  onInput={(e) => {
                    const nextVal = e.currentTarget.value;
                    setDoneItems((prev) => {
                      /** @type {[string, string, string]} */
                      const copy = [prev[0], prev[1], prev[2]];
                      copy[idx] = nextVal;
                      return copy;
                    });
                    dirtyRef.current = true;
                  }}
                  class="evo-selectable flex-1 bg-transparent text-xs text-[#162032] outline-none placeholder:text-[#8494A7]"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 今日自评分 + 分档文案配置 */}
      <div class="ht-card space-y-2">
        <div class="flex items-end justify-between">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-[#162032]">今日自评分</span>
            <button
              type="button"
              onClick={() => setBandEditorOpen((v) => !v)}
              class={`text-[10px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 transition-all active:scale-95 border ${
                bandEditorOpen
                  ? 'bg-[#EBF2FC] text-[#2F639D] border-[#C8DBF0]'
                  : 'bg-[#EEF3F8] text-[#4B5B70] border-[#DCE4EE] hover:bg-[#EBF2FC]/60'
              }`}
            >
              <Icon name="settings" size={10} />
              <span>文案</span>
            </button>
          </div>
          <div class="flex items-baseline gap-1 font-mono">
            <span id="score-value" class="text-3xl font-black text-[#162032] tabular-nums leading-none">
              {score}
            </span>
            <span class="text-xs text-[#8494A7]">/ 10</span>
          </div>
        </div>

        <div class="pt-1">
          <input
            type="range"
            id="score-range"
            min="1"
            max="10"
            step="1"
            value={score}
            onInput={(e) => {
              setScore(Number(e.currentTarget.value) || 7);
              dirtyRef.current = true;
            }}
            class="ht-range w-full"
          />
          <div class="flex justify-between text-[10px] font-mono text-[#8494A7] px-0.5 mt-1 tabular-nums">
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
            <span>6</span>
            <span>7</span>
            <span>8</span>
            <span>9</span>
            <span>10</span>
          </div>
        </div>

        <div id="score-text" class={`mt-2 text-center text-xs font-mono font-medium rounded-lg py-2 transition-colors ${activeBandStyle.band}`}>
          {activeBand.label}
        </div>

        {bandEditorOpen && (
          <div class="mt-3 pt-3 border-t border-dashed border-[#DCE4EE]">
            <div class="flex items-center justify-between mb-2">
              <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">评分文案设置</span>
              <button
                type="button"
                onClick={() => {
                  setBands(cloneDefaultBands());
                  appToast('已恢复默认文案，点击「保存设置」生效');
                }}
                class="text-[10px] font-mono text-[#4B5B70] hover:text-[#2F639D] active:scale-95 transition-transform"
              >
                恢复默认
              </button>
            </div>
            <div class="space-y-1.5">
              {bands.map((b, idx) => (
                <div
                  key={`${b.range[0]}-${b.range[1]}`}
                  class="flex items-center gap-2 bg-[#F4F7FA] border border-[#DCE4EE] rounded-lg px-2.5 py-1.5"
                >
                  <span class="text-[11px] font-bold font-mono text-[#4B5B70] tabular-nums w-9 shrink-0">
                    {b.range[0]}-{b.range[1]}
                  </span>
                  <button
                    type="button"
                    title="点击切换配色"
                    onClick={() =>
                      setBands((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, tone: nextTone(item.tone) } : item))
                      )
                    }
                    class="w-3.5 h-3.5 rounded-full shrink-0 border border-[#DCE4EE] active:scale-90 transition-transform"
                    style={{ background: toneOf(b.tone).dot }}
                  />
                  <input
                    type="text"
                    value={b.label}
                    maxLength={20}
                    onInput={(e) => {
                      const val = e.currentTarget.value;
                      setBands((prev) => prev.map((item, i) => (i === idx ? { ...item, label: val } : item)));
                    }}
                    class="flex-1 min-w-0 bg-transparent text-xs text-[#162032] outline-none font-sans"
                  />
                </div>
              ))}
            </div>
            <div class="flex items-center justify-between mt-3">
              <p class="text-[10px] text-[#8494A7] leading-relaxed font-mono">改动保存后立即生效并同步历史小结。</p>
              <button
                type="button"
                disabled={savingBands}
                onClick={handleSaveBands}
                class={`shrink-0 ml-2 text-[11px] font-mono font-semibold text-white bg-[#2F639D] hover:bg-[#244F80] px-3 py-1.5 rounded-lg active:scale-95 transition-all ${
                  savingBands ? 'opacity-60' : ''
                }`}
              >
                保存设置
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 保存按钮 */}
      <button
        type="button"
        id="ev-save-btn"
        disabled={saving}
        onClick={handleSaveSummary}
        class={`w-full h-11 bg-[#2F639D] hover:bg-[#244F80] text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
          saving ? 'opacity-60' : ''
        }`}
      >
        <Icon name="save" size={14} />
        <span>保存今日小结</span>
      </button>

      {/* 小结深度洞察 */}
      <div class="ht-card space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-[#EDF2F7]">
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-md bg-[#EBF2FC] border border-[#C8DBF0] flex items-center justify-center text-[#2F639D] shrink-0">
              <Icon name="sparkle" size={13} />
            </div>
            <div>
              <h3 class="text-xs font-bold text-[#162032] leading-none">小结深度洞察</h3>
              <span class="text-[9px] font-mono text-[#8494A7]">SUMMARY INSIGHT</span>
            </div>
          </div>
          <span class="text-[10px] font-mono text-[#8494A7]">独立于全周期洞察</span>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-[10px] font-mono uppercase tracking-wider text-[#8494A7]">关联生理数据</span>
          <div class="flex gap-1" id="ev-insight-range">
            {([7, 30]).map((daysVal) => (
              <button
                key={daysVal}
                type="button"
                disabled={stream.streaming}
                class={`ht-seg-btn ${insightRange === daysVal ? 'active' : ''}`}
                onClick={() => setInsightRange(/** @type {7 | 30} */ (daysVal))}
              >
                近{daysVal}天
              </button>
            ))}
          </div>
        </div>

        {!hasInsight && !stream.streaming && !stream.errorText && !trimmedInsight ? (
          <div class="pt-1">
            <p class="text-xs text-[#4B5B70] leading-relaxed">
              从小结的<b class="text-[#162032]">自评与文字</b>出发，结合所选区间内的体重、睡眠与打卡趋势，深度解读心理状态与成就感。
            </p>
            <button
              type="button"
              id="ev-insight-btn"
              onClick={handleGenerateInsight}
              class="mt-3 w-full h-10 bg-[#2F639D] hover:bg-[#244F80] text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <Icon name="play" size={13} />
              <span>生成小结深度洞察</span>
            </button>
          </div>
        ) : (
          <div class="space-y-2.5 pt-1">
            <div class="flex items-center justify-between text-[10px] font-mono">
              <span class="text-[#8494A7] truncate">{insightMeta}</span>
              <div class="flex items-center gap-1.5 shrink-0">
                {stream.streaming ? (
                  <button
                    type="button"
                    onClick={stream.stop}
                    class="text-[#B43446] bg-[#FDF2F3] border border-[#F0CCD1] hover:bg-[#F9E3E6] px-2 py-0.5 rounded font-mono transition-colors"
                  >
                    停止生成
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClearInsight}
                    class="text-[#8494A7] hover:text-[#162032] px-1 font-mono transition-colors"
                  >
                    清除
                  </button>
                )}
              </div>
            </div>

            <ThinkingBlock
              thinking={stream.thinking}
              streaming={stream.streaming}
              hasContent={Boolean(trimmedInsight)}
              className="mb-2"
            />

            {stream.errorText ? (
              <p class="text-[#B43446] text-xs font-mono leading-relaxed">{stream.errorText}</p>
            ) : trimmedInsight ? (
              <div
                class={`markdown-body text-xs text-[#162032] leading-relaxed ${stream.streaming ? 'typing-cursor' : ''}`}
                dangerouslySetInnerHTML={{ __html: renderedInsightHtml }}
              />
            ) : stream.streaming ? (
              <p class="text-[#8494A7] font-mono text-xs typing-cursor">（正在推导…）</p>
            ) : (
              <p class="text-[#8494A7] text-xs">未能获取到分析内容，请检查大模型配置。</p>
            )}
          </div>
        )}
      </div>

      {/* 往期回顾 */}
      <EveningHistory
        summaries={summaries}
        bands={bands}
        onOpenPhoto={onOpenPhoto}
        onRequestDelete={handleRequestDeleteSummary}
        onFinalizeDelete={handleFinalizeDeleteSummary}
      />
    </div>
  );
}
