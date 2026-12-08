import { useEffect, useRef, useState } from 'preact/hooks';
import { ApiError, api } from '../../services/api.js';
import { navigateTab } from '../../services/router.js';
import { store } from '../../services/state.js';
import { Icon } from '../../ui/Icon.jsx';
import { Modal } from '../../ui/Modal.jsx';
import { appConfirm } from '../../utils/dialog.js';
import { inputById } from '../../utils/dom.js';
import { loadRecordForDate } from '../../views/log/log-controller.js';
import { showToast } from '../Toast.js';
import { formatBytes } from './ExportModal.jsx';

/**
 * 批量导入与备忘录解析导入双弹窗
 * @param {{
 *   importOpen: boolean,
 *   memoOpen: boolean,
 *   fileResetKey: number,
 *   onCloseImport: () => void,
 *   onCloseMemo: () => void,
 *   onSwitchMemoToImport: () => void,
 * }} props
 */
export function ImportModal({
  importOpen,
  memoOpen,
  fileResetKey,
  onCloseImport,
  onCloseMemo,
  onSwitchMemoToImport,
}) {
  const [token, setToken] = useState(/** @type {string | null} */ (null));
  const [preview, setPreview] = useState(/** @type {Record<string, any> | null} */ (null));
  const [mode, setMode] = useState(/** @type {'merge' | 'overwrite'} */ ('merge'));
  const [skipErrors, setSkipErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [subtitle, setSubtitle] = useState('预检不写入数据，确认后才会导入');
  /** @type {[{ ok: boolean, message: string, stats?: { inserted: number, updated: number, skipped: number } } | null, any]} */
  const [result, setResult] = useState(null);
  const [memoText, setMemoText] = useState('');
  const [yearBase, setYearBase] = useState(() => new Date().getFullYear());

  /** @type {{ current: HTMLInputElement | null }} */
  const fileInputRef = useRef(null);

  const resetImportState = () => {
    setToken(null);
    setPreview(null);
    setMode('merge');
    setSkipErrors(false);
    setBusy(false);
    setSubtitle('预检不写入数据，确认后才会导入');
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    if (fileResetKey > 0) {
      resetImportState();
    }
  }, [fileResetKey]);

  /** @param {Event} e */
  const handleFileChange = async (e) => {
    const input = e.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('文件超过 5 MB，请按年份拆分后导入', false);
      input.value = '';
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('file_name', file.name || '');
      const json = await api.previewImportFile(form);
      if (!json || !json.data) {
        setPreview(null);
        setResult({ ok: false, message: '预检失败：服务端返回异常' });
        return;
      }
      setPreview(json.data);
      setToken(json.data.token || null);
      setSkipErrors(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '网络错误';
      setPreview(null);
      setResult({ ok: false, message: `预检失败：${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleMemoPreview = async () => {
    if (!memoText.trim()) {
      showToast('请先粘贴备忘录内容', false);
      return;
    }
    resetImportState();
    onCloseMemo();
    onSwitchMemoToImport();
    setSubtitle('正在预检粘贴内容…');
    setBusy(true);
    try {
      const json = await api.previewImportMemo(memoText, yearBase);
      setSubtitle('预检不写入数据，确认后才会导入');
      if (!json || !json.data) {
        setPreview(null);
        setResult({ ok: false, message: '预检失败：服务端返回异常' });
      } else {
        setPreview(json.data);
        setToken(json.data.token || null);
        setSkipErrors(false);
      }
    } catch (err) {
      setSubtitle('预检不写入数据，确认后才会导入');
      setPreview(null);
      const msg = err instanceof Error ? err.message : '网络错误';
      setResult({ ok: false, message: `预检失败：${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmImport = async () => {
    if (busy) return;
    if (!token) {
      showToast('预检已失效，请重新选择文件', false);
      return;
    }
    const p = preview || {};
    if ((p.errors || 0) > 0 && !skipErrors) {
      showToast('存在错误行：请勾选「跳过错误行」，或修正文件后重新导入', false);
      return;
    }

    const modeLabel = mode === 'overwrite' ? '替换（空值会清空旧数据）' : '合并（空单元格保留旧值）';
    const ok = await appConfirm(
      `将写入 ${p.inserted || 0} 条新增记录、更新 ${p.updated || 0} 条已有记录，冲突处理方式：${modeLabel}${
        skipErrors ? `，并跳过 ${p.errors || 0} 条错误行` : ''
      }。写入过程为单个事务，失败会整体回滚。`,
      { title: '确认导入？', confirmText: '开始导入', danger: false }
    );
    if (!ok) return;

    setBusy(true);
    try {
      const json = await api.confirmImport({
        token,
        conflict_mode: mode,
        skip_errors: skipErrors,
      });
      const data = json && json.data;
      if (!data) throw new Error('导入失败：返回数据异常');
      setResult({
        ok: true,
        message: '导入完成',
        stats: {
          inserted: data.inserted || 0,
          updated: data.updated || 0,
          skipped: data.skipped || 0,
        },
      });
      setToken(null);
      showToast('导入完成', true);

      const tab = store.state.currentTab || 'log';
      if (tab === 'log') {
        const dateVal = inputById('input-date')?.value;
        if (dateVal) loadRecordForDate(dateVal);
      } else {
        navigateTab(tab);
      }
    } catch (e) {
      const prefix = e instanceof ApiError && e.status === 409 ? '预检已过期，请重新选择文件：' : '导入失败：';
      const msg = e instanceof Error ? e.message : '网络错误';
      setResult({ ok: false, message: `${prefix}${msg}` });
      if (e instanceof ApiError && e.status) setToken(null);
      showToast('导入失败', false);
    } finally {
      setBusy(false);
    }
  };

  const hasErrors = Boolean(preview && (preview.errors || 0) > 0);
  const canConfirm = Boolean(!busy && token && preview && !preview.fatal && (!hasErrors || skipErrors));
  const issues = preview
    ? (preview.issues || []).filter((i) => i.level === 'error' || i.level === 'warning')
    : [];
  const diffs = (preview && preview.row_diffs) || [];
  const sourceLabel =
    preview?.source_type === 'json' ? 'JSON 备份' : preview?.source_type === 'memo' ? '备忘录粘贴' : 'CSV 文件';
  const curYear = new Date().getFullYear();

  return (
    <>
      <Modal
        id="import-modal"
        open={importOpen}
        onClose={onCloseImport}
        zClass="z-[60]"
        maxWidthClass="max-w-md sm:max-w-lg"
        sectionClassName="flex flex-col max-h-[88vh]"
        labelledBy="import-title"
      >
        <div class="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7] shrink-0">
          <div>
            <h2 id="import-title" class="font-bold text-[#162032] text-sm">导入数据</h2>
            <p id="import-subtitle" class="text-xs text-[#8494A7] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="关闭导入"
            onClick={onCloseImport}
            class="w-8 h-8 rounded-lg hover:bg-[#EEF3F8] text-[#4B5B70] flex items-center justify-center transition-colors"
          >
            <Icon name="x" size={14} />
          </button>
        </div>

        <div class="p-5 space-y-4 overflow-y-auto no-scrollbar">
          {!preview && (
            <div id="import-step-pick">
              <input
                ref={fileInputRef}
                id="import-file-input"
                type="file"
                accept="*/*"
                onChange={handleFileChange}
                class="hidden"
              />
              <button
                id="import-pick-btn"
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                class={`w-full py-2.5 rounded-xl bg-[#2F639D] text-white font-mono font-semibold text-xs hover:bg-[#244F80] transition-colors ${
                  busy ? 'opacity-50' : ''
                }`}
              >
                {busy ? '预检中…' : '选择文件'}
              </button>
              <p class="text-[11px] text-[#8494A7] mt-2 leading-relaxed">
                支持 CSV 模板与 HealthTrack JSON 备份，单次最多 5000 行 / 5 MB。手机端请先把文件保存到「下载」目录，xlsx 需另存为 CSV。
              </p>
            </div>
          )}

          {preview && (
            <div id="import-step-preview" class="space-y-3">
              <div class="rounded-xl bg-[#F4F7FA] border border-[#DCE4EE] px-3.5 py-3">
                <p id="import-file-meta" class="text-[11px] text-[#4B5B70] break-all">
                  <span class="font-bold text-[#162032]">{preview.file_name || sourceLabel}</span>
                  {' · '}
                  {sourceLabel}
                  {preview.file_size ? ` · ${formatBytes(preview.file_size)}` : ''}
                  {` · 编码 ${preview.encoding || '—'}`}
                  {preview.source_type !== 'memo' && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        onClick={resetImportState}
                        class="text-[#2F639D] font-semibold underline underline-offset-2"
                      >
                        重新选择
                      </button>
                    </>
                  )}
                </p>

                <div class="grid grid-cols-5 gap-1.5 mt-2.5 text-center font-mono">
                  <div>
                    <p class="text-[10px] text-[#8494A7]">总行数</p>
                    <p id="imp-stat-total" class="text-sm font-bold text-[#162032] tabular-nums">
                      {preview.total_rows || 0}
                    </p>
                  </div>
                  <div>
                    <p class="text-[10px] text-[#8494A7]">新增</p>
                    <p id="imp-stat-inserted" class="text-sm font-bold text-[#236B43] tabular-nums">
                      {preview.inserted || 0}
                    </p>
                  </div>
                  <div>
                    <p class="text-[10px] text-[#8494A7]">更新</p>
                    <p id="imp-stat-updated" class="text-sm font-bold text-[#2F639D] tabular-nums">
                      {preview.updated || 0}
                    </p>
                  </div>
                  <div>
                    <p class="text-[10px] text-[#8494A7]">警告</p>
                    <p id="imp-stat-warnings" class="text-sm font-bold text-[#9A5B0C] tabular-nums">
                      {preview.warnings || 0}
                    </p>
                  </div>
                  <div>
                    <p class="text-[10px] text-[#8494A7]">错误</p>
                    <p id="imp-stat-errors" class="text-sm font-bold text-[#B43446] tabular-nums">
                      {preview.errors || 0}
                    </p>
                  </div>
                </div>
              </div>

              {preview.duplicate && (
                <div class="rounded-xl bg-[#FDF6EB] border border-[#F2DFBE] px-3 py-2.5 text-[11px] leading-relaxed text-[#9A5B0C]">
                  这个文件在 {(preview.duplicate.created_at || '').slice(0, 10)} 已导入过一次（新增{' '}
                  {preview.duplicate.inserted} / 更新 {preview.duplicate.updated}），请确认不是重复操作。
                </div>
              )}

              {preview.fatal && (
                <div class="rounded-xl bg-[#FDF2F3] border border-[#F0CCD1] px-3 py-2.5 text-[11px] leading-relaxed text-[#B43446]">
                  {preview.fatal}
                </div>
              )}

              {issues.length > 0 && (
                <div>
                  <p class="text-xs font-bold text-[#162032] mb-1.5">
                    需要关注的行{' '}
                    <span class="text-[#8494A7] font-normal font-mono">
                      共 {preview.errors || 0} 条错误 / {preview.warnings || 0} 条警告
                      {preview.issues_truncated ? '（仅显示前 500 条）' : ''}
                    </span>
                  </p>
                  <div class="space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                    {issues.slice(0, 50).map((issue, idx) => {
                      const isErr = issue.level === 'error';
                      return (
                        <div key={idx} class="flex items-start gap-1.5 rounded-lg bg-[#F4F7FA] px-2.5 py-1.5">
                          <span
                            class={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 font-mono ${
                              isErr
                                ? 'bg-[#FDF2F3] text-[#B43446] border border-[#F0CCD1]'
                                : 'bg-[#FDF6EB] text-[#9A5B0C] border border-[#F2DFBE]'
                            }`}
                          >
                            {isErr ? '错误' : '警告'}
                          </span>
                          <span class="text-[11px] text-[#4B5B70] leading-snug break-all">
                            第 {issue.line} 行{issue.date ? ` · ${issue.date}` : ''}：{issue.message}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {diffs.length > 0 && (
                <div>
                  <p class="text-xs font-bold text-[#162032] mb-1.5">
                    将要写入的日期{' '}
                    <span class="text-[#8494A7] font-normal font-mono">
                      前 {diffs.length} 条{preview.diffs_truncated ? '（还有更多）' : ''}
                    </span>
                  </p>
                  <div class="space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                    {diffs.slice(0, 30).map((d, idx) => {
                      const isInsert = d.action === 'insert';
                      const changes = (d.changes || [])
                        .slice(0, 4)
                        .map((c) => `${c.label} ${c.old === '' ? '空' : c.old}→${c.new === '' ? '空' : c.new}`)
                        .join('，');
                      return (
                        <div key={idx} class="rounded-lg bg-white border border-[#DCE4EE] px-2.5 py-1.5">
                          <div class="flex items-center justify-between text-[11px] font-mono">
                            <span class="font-bold text-[#162032] tabular-nums">{d.date}</span>
                            <span class={isInsert ? 'text-[#236B43] font-semibold' : 'text-[#2F639D] font-semibold'}>
                              {isInsert ? '新增' : '更新'}
                            </span>
                          </div>
                          {changes && <p class="text-[10px] text-[#8494A7] mt-0.5 break-all">{changes}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {preview && !result?.ok && (
            <div id="import-step-options" class="space-y-3">
              <div>
                <p class="text-xs font-bold text-[#162032] mb-1.5">同一天已有数据时</p>
                <div class="space-y-2">
                  {[
                    { val: 'merge', title: '合并（推荐）', desc: '只覆盖文件中填写了值的字段，空单元格保留旧数据' },
                    { val: 'overwrite', title: '替换', desc: '整行覆盖，文件中的空值会清空原有数据' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      data-mode={opt.val}
                      onClick={() => setMode(/** @type {'merge' | 'overwrite'} */ (opt.val))}
                      class={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                        mode === opt.val
                          ? 'border-[#2F639D] ring-1 ring-[#2F639D] bg-[#EBF2FC]/50'
                          : 'border-[#DCE4EE] bg-white hover:border-[#BBD1EA]'
                      }`}
                    >
                      <span class="block text-xs font-bold text-[#162032]">{opt.title}</span>
                      <span class="block text-[11px] text-[#4B5B70] mt-0.5">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {hasErrors && !preview.fatal && (
                <label class="flex items-start gap-2 rounded-xl bg-[#FDF6EB] border border-[#F2DFBE] px-3 py-2.5">
                  <input
                    id="import-skip-errors"
                    type="checkbox"
                    checked={skipErrors}
                    onChange={(e) => setSkipErrors(e.currentTarget.checked)}
                    class="mt-0.5 accent-[#2F639D]"
                  />
                  <span class="text-[11px] leading-relaxed text-[#9A5B0C]">跳过错误行，只导入正常行。</span>
                </label>
              )}
            </div>
          )}

          {result && (
            <div
              id="import-result"
              class={`text-xs rounded-xl px-3 py-2.5 border ${
                result.ok
                  ? 'bg-[#EEF7F2] text-[#236B43] border-[#CBE5D6]'
                  : 'bg-[#FDF2F3] text-[#B43446] border-[#F0CCD1]'
              }`}
            >
              {result.ok && result.stats ? (
                <div>
                  <span class="font-bold">{result.message}</span>
                  <br />
                  <span class="font-mono tabular-nums">
                    新增 {result.stats.inserted} 条 · 更新 {result.stats.updated} 条
                    {result.stats.skipped ? ` · 跳过 ${result.stats.skipped} 行` : ''}
                  </span>
                </div>
              ) : (
                <span>{result.message}</span>
              )}
            </div>
          )}
        </div>

        <div class="px-5 py-4 border-t border-[#EDF2F7] shrink-0 flex gap-2">
          <button
            type="button"
            onClick={onCloseImport}
            class="flex-1 py-2.5 rounded-xl bg-[#EEF3F8] text-[#4B5B70] font-mono font-medium text-xs hover:bg-[#DCE4EE] transition-colors"
          >
            {result?.ok ? '关闭' : '取消'}
          </button>
          <button
            id="import-confirm-btn"
            type="button"
            disabled={!canConfirm}
            onClick={handleConfirmImport}
            class={`flex-1 py-2.5 rounded-xl bg-[#2F639D] text-white font-mono font-semibold text-xs hover:bg-[#244F80] transition-colors ${
              canConfirm ? '' : 'opacity-50'
            }`}
          >
            {result?.ok ? '已完成' : hasErrors && skipErrors ? '跳过错误行并导入' : '确认导入'}
          </button>
        </div>
      </Modal>

      <Modal
        id="memo-import-modal"
        open={memoOpen}
        onClose={onCloseMemo}
        zClass="z-[60]"
        maxWidthClass="max-w-md sm:max-w-lg"
        sectionClassName="flex flex-col max-h-[88vh]"
        labelledBy="memo-import-title"
      >
        <div class="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7] shrink-0">
          <div>
            <h2 id="memo-import-title" class="font-bold text-[#162032] text-sm">从备忘录导入</h2>
            <p class="text-xs text-[#8494A7] mt-0.5">粘贴后先预检，确认无误再写入</p>
          </div>
          <button
            type="button"
            aria-label="关闭备忘录导入"
            onClick={onCloseMemo}
            class="w-8 h-8 rounded-lg hover:bg-[#EEF3F8] text-[#4B5B70] flex items-center justify-center transition-colors"
          >
            <Icon name="x" size={14} />
          </button>
        </div>

        <div class="p-5 space-y-3 overflow-y-auto no-scrollbar">
          <textarea
            id="memo-import-text"
            rows={10}
            value={memoText}
            onInput={(e) => setMemoText(e.currentTarget.value)}
            placeholder={'例如：\n10-01 76.9 78.2 腰78 睡23:30-7:00\n10-02 76.8 早上有点累'}
            class="w-full border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-xl px-3 py-2.5 text-sm text-[#162032] outline-none focus:border-[#2F639D] resize-y font-mono transition-colors"
          />
          <div class="flex items-center justify-between">
            <label for="memo-year-base" class="text-xs font-mono font-medium text-[#4B5B70]">
              年份基准
            </label>
            <select
              id="memo-year-base"
              value={String(yearBase)}
              onChange={(e) => setYearBase(Number(e.currentTarget.value) || curYear)}
              class="border border-[#DCE4EE] rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold text-[#162032] bg-white outline-none focus:border-[#2F639D]"
            >
              {[curYear, curYear - 1, curYear - 2].map((y) => (
                <option key={y} value={String(y)}>
                  {y} 年
                </option>
              ))}
            </select>
          </div>
          <p class="text-[11px] text-[#8494A7] leading-relaxed">
            未写年份时按年份基准推断，晚于今天的日期归到上一年。
          </p>
        </div>

        <div class="px-5 py-4 border-t border-[#EDF2F7] shrink-0 flex gap-2">
          <button
            type="button"
            onClick={onCloseMemo}
            class="flex-1 py-2.5 rounded-xl bg-[#EEF3F8] text-[#4B5B70] font-mono font-medium text-xs hover:bg-[#DCE4EE] transition-colors"
          >
            取消
          </button>
          <button
            id="memo-preview-btn"
            type="button"
            disabled={busy}
            onClick={handleMemoPreview}
            class={`flex-1 py-2.5 rounded-xl bg-[#2F639D] text-white font-mono font-semibold text-xs hover:bg-[#244F80] transition-colors ${
              busy ? 'opacity-50' : ''
            }`}
          >
            预检
          </button>
        </div>
      </Modal>
    </>
  );
}
