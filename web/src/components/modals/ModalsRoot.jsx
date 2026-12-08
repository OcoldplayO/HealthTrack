import { h, render } from 'preact';
import { useState } from 'preact/hooks';
import { Icon } from '../../ui/Icon.jsx';
import { DataSheetModal } from './DataSheetModal.jsx';
import { ExportModal } from './ExportModal.jsx';
import { ImportModal } from './ImportModal.jsx';
import { SettingsModal } from './SettingsModal.jsx';

/** @type {'settings' | 'datasheet' | 'export' | 'import' | 'memo' | null} */
let activeModalState = null;
/** @type {((v: 'settings' | 'datasheet' | 'export' | 'import' | 'memo' | null) => void) | null} */
let setModalState = null;
/** @type {(() => void) | null} */
let bumpFileReset = null;

function ModalsRootView() {
  const [active, setActive] = useState(activeModalState);
  const [fileResetKey, setFileResetKey] = useState(0);

  setModalState = (next) => {
    activeModalState = next;
    setActive(next);
  };
  bumpFileReset = () => setFileResetKey((k) => k + 1);

  return (
    <>
      <SettingsModal open={active === 'settings'} onClose={() => setModalState?.(null)} />

      <DataSheetModal
        open={active === 'datasheet'}
        onClose={() => setModalState?.(null)}
        onOpenFileImport={() => {
          bumpFileReset?.();
          setModalState?.('import');
        }}
        onOpenMemoImport={() => setModalState?.('memo')}
        onOpenExport={() => setModalState?.('export')}
      />

      <ExportModal open={active === 'export'} onClose={() => setModalState?.(null)} />

      <ImportModal
        importOpen={active === 'import'}
        memoOpen={active === 'memo'}
        fileResetKey={fileResetKey}
        onCloseImport={() => setModalState?.(null)}
        onCloseMemo={() => setModalState?.(null)}
        onSwitchMemoToImport={() => setModalState?.('import')}
      />

      {/* 通用确认弹窗（供 utils/dialog.js appConfirm() 驱动） */}
      <div
        id="app-confirm-modal"
        class="hidden fixed inset-0 z-[70] bg-[#162032]/35 backdrop-blur-[2px] p-4 flex items-center justify-center"
      >
        <section
          class="w-full max-w-xs bg-white rounded-xl border border-[#DCE4EE] shadow-lg overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-confirm-title"
        >
          <div class="px-5 pt-5">
            <h2 id="app-confirm-title" class="font-bold text-[#162032] text-sm">请确认</h2>
            <p id="app-confirm-msg" class="text-xs text-[#4B5B70] mt-2 leading-relaxed" />
          </div>
          <div class="p-5 flex gap-2">
            <button
              id="app-confirm-cancel"
              type="button"
              class="flex-1 py-2.5 rounded-xl bg-[#EEF3F8] text-[#4B5B70] font-mono font-medium text-xs hover:bg-[#DCE4EE] transition-colors"
            >
              取消
            </button>
            <button
              id="app-confirm-ok"
              type="button"
              class="flex-1 py-2.5 rounded-xl bg-[#C23B4B] text-white font-mono font-semibold text-xs hover:bg-[#A62E3C] transition-colors"
            >
              确定删除
            </button>
          </div>
        </section>
      </div>

      {/* 小结图片全屏查看（由 evening-controller.js 控制显隐） */}
      <div
        id="ev-photo-viewer"
        class="hidden fixed inset-0 z-[85] bg-[#162032]/95 flex items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label="查看小结图片"
      >
        <img id="ev-photo-viewer-img" src="" alt="" class="w-full h-full object-contain p-4 select-none" />
        <button
          type="button"
          aria-label="关闭图片"
          class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center backdrop-blur active:scale-95 transition-transform"
        >
          <Icon name="x" size={16} />
        </button>
        <p class="absolute bottom-6 inset-x-0 text-center text-[11px] font-mono text-white/60">点击任意处关闭</p>
      </div>
    </>
  );
}

/**
 * 挂载应用级弹窗容器
 * @param {HTMLElement | null} container
 */
export function mountAllModals(container) {
  if (!container) return;
  let host = document.getElementById('ht-modals-root');
  if (!host) {
    host = document.createElement('div');
    host.id = 'ht-modals-root';
    container.appendChild(host);
  }
  render(h(ModalsRootView, null), host);
}

export function openSettings() {
  setModalState?.('settings');
}

export function closeSettings() {
  setModalState?.(null);
}

export function openDataSheet() {
  setModalState?.('datasheet');
}

export function closeDataSheet() {
  setModalState?.(null);
}

export function openExportModal() {
  setModalState?.('export');
}

export function closeExport() {
  setModalState?.(null);
}

export function openImportModal() {
  bumpFileReset?.();
  setModalState?.('import');
}

export function closeImport() {
  setModalState?.(null);
}

export function openMemoImportModal() {
  setModalState?.('memo');
}

export function closeMemo() {
  setModalState?.(null);
}
