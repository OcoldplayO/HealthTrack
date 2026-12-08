import { useEffect, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import {
  hasNativeDownloadBridge,
  openNativeDownloads,
  subscribeExportResult,
} from '../../services/bridge.js';
import { Icon } from '../../ui/Icon.jsx';
import { Modal } from '../../ui/Modal.jsx';
import { appConfirm } from '../../utils/dialog.js';
import { showToast } from '../Toast.js';

const TYPE_OPTIONS = [
  { val: 'excel', label: 'Excel', subtitle: '导出为 CSV，可用 Excel / WPS 打开', btnText: '开始导出' },
  { val: 'json', label: 'JSON', subtitle: '全量备份，包含健康记录与睡前小结', btnText: '导出 JSON 备份' },
  { val: 'archive', label: '图文归档', subtitle: '小结表格 + 难忘图片，打包为 ZIP', btnText: '导出图文归档' },
];

const RANGE_OPTIONS = [
  { val: '7', label: '最近7天' },
  { val: '30', label: '最近30天' },
  { val: 'all', label: '全部' },
];

/**
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/**
 * 生成导出默认文件名
 * @param {'excel' | 'json' | 'archive'} type
 * @param {'7' | '30' | 'all'} range
 * @param {Date} [now]
 * @returns {string}
 */
export function buildExportFilename(type, range, now = new Date()) {
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  if (type === 'json') return `HealthTrack_backup_v2_${ymd}.json`;
  const key = range === '7' ? '7d' : range === '30' ? '30d' : 'all';
  if (type === 'archive') return `HealthTrack_summaries_${key}_${ymd}.zip`;
  return `HealthTrack_export_${key}_${ymd}.csv`;
}

function rangeLabel(range) {
  if (range === '7') return '最近 7 天';
  if (range === '30') return '最近 30 天';
  return '全部记录';
}

function triggerBrowserBlobDownload(blob, filename) {
  const a = document.createElement('a');
  const blobUrl = URL.createObjectURL(blob);
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}

/**
 * 统一下载：手机端交给原生 DownloadManager，PC 端 fetch 成 blob 触发下载
 * @param {string} url
 * @param {string} filename
 * @param {string} [okMessage]
 */
export async function downloadFile(url, filename, okMessage) {
  if (hasNativeDownloadBridge()) {
    window.location.href = url;
    showToast('已开始下载', true);
    return;
  }
  try {
    const blob = await api.fetchBlob(url);
    triggerBrowserBlobDownload(blob, filename);
    showToast(okMessage || '文件已下载', true);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '网络错误';
    showToast(`下载失败：${msg}`, false);
  }
}

/**
 * 数据导出弹窗
 * @param {{ open: boolean, onClose: () => void }} props
 */
export function ExportModal({ open, onClose }) {
  const [exportType, setExportType] = useState(/** @type {'excel' | 'json' | 'archive'} */ ('excel'));
  const [exportRange, setExportRange] = useState(/** @type {'7' | '30' | 'all'} */ ('all'));
  const [busy, setBusy] = useState(false);
  /** @type {[{ ok: boolean, filename?: string, size?: number | null, location?: string, message?: string } | null, any]} */
  const [result, setResult] = useState(null);

  const openRef = useRef(open);
  openRef.current = open;
  const pendingSizeRef = useRef(/** @type {number | null} */ (0));
  const busyTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  useEffect(() => {
    if (open) {
      setExportType('excel');
      setExportRange('all');
      setResult(null);
    }
  }, [open]);

  useEffect(() => {
    const unsub = subscribeExportResult((res) => {
      if (busyTimerRef.current) {
        clearTimeout(busyTimerRef.current);
        busyTimerRef.current = null;
      }
      setBusy(false);
      const size = res && res.size != null ? res.size : pendingSizeRef.current;
      pendingSizeRef.current = null;
      if (res && res.ok) {
        if (openRef.current) {
          setResult({
            ok: true,
            filename: res.filename,
            size,
            location: res.location || '下载目录 Download/',
          });
        }
        showToast(res.filename ? `已保存：${res.filename}` : '导出成功', true);
      } else {
        const errMsg = (res && res.message) || '未知错误';
        if (openRef.current) {
          setResult({ ok: false, message: `导出失败：${errMsg}` });
        }
        showToast(`导出失败：${errMsg}`, false);
      }
    });
    return () => {
      unsub();
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
    };
  }, []);

  const runExport = async () => {
    if (busy) return;
    const filename = buildExportFilename(exportType, exportRange);

    let confirmTitle = '确认导出 Excel 表格？';
    let confirmMsg = `将导出「${rangeLabel(exportRange)}」的健康记录为 CSV 表格（${filename}），可用 Excel / WPS 打开。`;
    if (exportType === 'json') {
      confirmTitle = '导出完整备份？';
      confirmMsg = '将导出全部健康记录与睡前小结为一个 JSON 文件（不含小结照片与 AI 洞察），不受时间范围限制。导出后可原样回灌到本应用。';
    } else if (exportType === 'archive') {
      confirmTitle = '确认导出图文归档？';
      confirmMsg = `将打包导出「${rangeLabel(exportRange)}」的睡前小结表格与难忘图片（${filename}）。`;
    }

    const ok = await appConfirm(confirmMsg, { title: confirmTitle, confirmText: '确认导出', danger: false });
    if (!ok) return;

    const tzOffset = -new Date().getTimezoneOffset();
    const qs = new URLSearchParams({ tz_offset: String(tzOffset) });
    if (exportRange !== 'all') qs.set('range', exportRange);
    const url =
      exportType === 'json'
        ? '/api/v1/export/json'
        : exportType === 'archive'
          ? `/api/v1/export/summaries.zip?${qs.toString()}`
          : `/api/v1/export?${qs.toString()}`;

    if (hasNativeDownloadBridge()) {
      pendingSizeRef.current = await api.probeContentLength(url);
      setBusy(true);
      if (busyTimerRef.current) clearTimeout(busyTimerRef.current);
      busyTimerRef.current = setTimeout(() => {
        setBusy(false);
        busyTimerRef.current = null;
      }, 15000);
      window.location.href = url;
      return;
    }

    setBusy(true);
    try {
      const blob = await api.fetchBlob(url);
      triggerBrowserBlobDownload(blob, filename);
      setResult({ ok: true, filename, size: blob.size, location: '浏览器默认下载目录' });
      showToast(exportType === 'json' ? '备份已导出' : '导出成功', true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : '网络错误';
      setResult({ ok: false, message: `导出失败：${msg}` });
      showToast('导出失败', false);
    } finally {
      setBusy(false);
    }
  };

  const activeMeta = TYPE_OPTIONS.find((t) => t.val === exportType) || TYPE_OPTIONS[0];
  const isNative = hasNativeDownloadBridge();

  return (
    <Modal
      id="export-modal"
      open={open}
      onClose={onClose}
      zClass="z-[60]"
      maxWidthClass="max-w-sm"
      labelledBy="export-title"
    >
      <div class="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7]">
        <div>
          <h2 id="export-title" class="font-bold text-[#162032] text-sm">导出数据</h2>
          <p id="export-subtitle" class="text-xs text-[#8494A7] mt-0.5">{activeMeta.subtitle}</p>
        </div>
        <button
          type="button"
          aria-label="关闭导出"
          onClick={onClose}
          class="w-8 h-8 rounded-lg hover:bg-[#EEF3F8] text-[#4B5B70] flex items-center justify-center transition-colors"
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      <div class="p-5 space-y-4">
        <div class="grid grid-cols-3 gap-2" id="export-type-pills">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.val}
              type="button"
              data-type={opt.val}
              onClick={() => {
                setExportType(/** @type {'excel' | 'json' | 'archive'} */ (opt.val));
                setResult(null);
              }}
              class={`py-2 rounded-lg text-xs font-mono transition-all ${
                exportType === opt.val
                  ? 'font-semibold bg-[#2F639D] text-white'
                  : 'font-medium bg-[#EEF3F8] text-[#4B5B70] hover:bg-[#EBF2FC] hover:text-[#2F639D]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {exportType !== 'json' && (
          <div id="export-range-panel">
            <label class="block text-xs font-mono font-medium text-[#4B5B70] mb-2">导出范围</label>
            <div class="grid grid-cols-3 gap-2" id="export-range-pills">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  data-range={opt.val}
                  onClick={() => {
                    setExportRange(/** @type {'7' | '30' | 'all'} */ (opt.val));
                    setResult(null);
                  }}
                  class={`py-2 rounded-lg text-xs font-mono transition-all ${
                    exportRange === opt.val
                      ? 'font-semibold bg-[#2F639D] text-white'
                      : 'font-medium bg-[#EEF3F8] text-[#4B5B70] hover:bg-[#EBF2FC] hover:text-[#2F639D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {exportType === 'json' && (
          <div id="export-json-panel" class="rounded-xl bg-[#FDF6EB] border border-[#F2DFBE] px-3.5 py-3 text-[11px] leading-relaxed text-[#9A5B0C]">
            <p class="font-bold text-xs mb-1.5">这是完整备份，不是筛选导出</p>
            <ul class="space-y-1 list-disc list-inside">
              <li>包含全部健康记录与睡前小结，不受时间范围限制</li>
              <li>不包含小结照片与 AI 洞察</li>
              <li>之后可在「导入数据」中原样回灌，用于换机或重装恢复</li>
            </ul>
          </div>
        )}

        {exportType === 'archive' && (
          <div id="export-archive-panel" class="rounded-xl bg-[#F4F7FA] border border-[#DCE4EE] px-3.5 py-3 text-[11px] leading-relaxed text-[#4B5B70]">
            <p class="font-bold text-xs text-[#162032] mb-1.5">图文小结归档（ZIP）</p>
            <ul class="space-y-1 list-disc list-inside">
              <li>包含所选范围内的小结表格与全部难忘图片</li>
              <li>解压后：summaries.csv + photos/ 日期.jpg + manifest.json</li>
              <li>图片为应用内保存的压缩版，不包含手机相册原文件</li>
            </ul>
          </div>
        )}

        {result && (
          <div
            id="export-result"
            class={`text-xs rounded-xl px-3 py-2.5 border ${
              result.ok
                ? 'bg-[#EEF7F2] text-[#236B43] border-[#CBE5D6]'
                : 'bg-[#FDF2F3] text-[#B43446] border-[#F0CCD1]'
            }`}
          >
            {result.ok ? (
              <div>
                <div>
                  文件已保存：<span class="font-bold break-all font-mono">{result.filename}</span>
                  {result.size != null ? `（${formatBytes(result.size)}）` : ''}
                </div>
                <div>位置：{result.location}</div>
                <div class="mt-1.5">
                  {isNative ? (
                    <button
                      type="button"
                      onClick={openNativeDownloads}
                      class="text-[#236B43] underline underline-offset-2 font-bold"
                    >
                      打开下载目录
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={runExport}
                      class="text-[#236B43] underline underline-offset-2 font-bold"
                    >
                      重新下载
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <span>{result.message}</span>
            )}
          </div>
        )}

        <button
          id="export-start-btn"
          type="button"
          disabled={busy}
          onClick={runExport}
          class={`w-full py-2.5 rounded-xl bg-[#2F639D] text-white font-mono font-semibold text-xs hover:bg-[#244F80] transition-colors ${
            busy ? 'opacity-50' : ''
          }`}
        >
          {busy ? '导出中…' : activeMeta.btnText}
        </button>
      </div>
    </Modal>
  );
}
