import { Icon } from '../../ui/Icon.jsx';
import { Modal } from '../../ui/Modal.jsx';
import { appConfirm } from '../../utils/dialog.js';
import { downloadFile } from './ExportModal.jsx';

/**
 * 数据管理底部/居中抽屉面板（集成导入与导出入口，选项 2 已精简导入批次历史）
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onOpenFileImport: () => void,
 *   onOpenMemoImport: () => void,
 *   onOpenExport: () => void,
 * }} props
 */
export function DataSheetModal({
  open,
  onClose,
  onOpenFileImport,
  onOpenMemoImport,
  onOpenExport,
}) {
  const handleDownloadTemplate = async () => {
    const ok = await appConfirm(
      '将下载 CSV 导入模板（HealthTrack_import_template.csv），用于按列填写历史健康数据。',
      { title: '下载导入模板？', confirmText: '确认下载', danger: false }
    );
    if (!ok) return;
    onClose();
    downloadFile('/api/v1/import/template', 'HealthTrack_import_template.csv', '模板已下载');
  };

  return (
    <Modal
      id="data-sheet"
      open={open}
      onClose={onClose}
      zClass="z-[60]"
      alignClass="p-0 sm:p-4 flex items-end sm:items-center justify-center"
      maxWidthClass="max-w-md sm:max-w-sm"
      sectionClassName="rounded-b-none sm:rounded-xl"
      labelledBy="data-sheet-title"
    >
      <div class="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#EDF2F7]">
        <div>
          <h2 id="data-sheet-title" class="font-bold text-[#162032] text-sm">数据管理</h2>
          <p class="text-[11px] font-mono text-[#8494A7] mt-0.5">历史数据导入与安全备份</p>
        </div>
        <button
          type="button"
          id="btn-close-datasheet"
          aria-label="关闭数据管理"
          onClick={onClose}
          class="w-8 h-8 rounded-lg hover:bg-[#EEF3F8] text-[#4B5B70] flex items-center justify-center transition-colors"
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      <div class="px-5 py-4 space-y-3 font-mono">
        <div>
          <p class="text-[10px] font-medium text-[#8494A7] mb-1.5 uppercase tracking-wider">导入</p>
          <div class="space-y-1.5">
            <button
              id="btn-open-file-import"
              type="button"
              onClick={() => {
                onClose();
                onOpenFileImport();
              }}
              class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#DCE4EE] hover:border-[#2F639D]/50 hover:bg-[#F4F7FA] transition-all text-left"
            >
              <span class="flex items-center gap-2.5">
                <span class="text-[#2F639D] shrink-0">
                  <Icon name="upload" size={16} />
                </span>
                <span>
                  <span class="block text-xs font-medium text-[#162032]">从文件导入</span>
                  <span class="block text-[10px] text-[#8494A7] mt-0.5">CSV 模板 / JSON 备份</span>
                </span>
              </span>
              <span class="text-[#8494A7] text-xs">
                <Icon name="chevronRight" size={14} />
              </span>
            </button>

            <button
              id="btn-open-memo-import"
              type="button"
              onClick={() => {
                onClose();
                onOpenMemoImport();
              }}
              class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#DCE4EE] hover:border-[#2F639D]/50 hover:bg-[#F4F7FA] transition-all text-left"
            >
              <span class="flex items-center gap-2.5">
                <span class="text-[#2F639D] shrink-0">
                  <Icon name="note" size={16} />
                </span>
                <span>
                  <span class="block text-xs font-medium text-[#162032]">便签文本导入</span>
                  <span class="block text-[10px] text-[#8494A7] mt-0.5">多日自然语言快速解析</span>
                </span>
              </span>
              <span class="text-[#8494A7] text-xs">
                <Icon name="chevronRight" size={14} />
              </span>
            </button>
          </div>

          <button
            id="btn-dl-template"
            type="button"
            onClick={handleDownloadTemplate}
            class="mt-2 w-full py-2 rounded-lg border border-[#DCE4EE] hover:border-[#2F639D]/50 hover:bg-[#F4F7FA] text-[11px] font-medium text-[#4B5B70] transition-colors"
          >
            下载 CSV 导入模板
          </button>
        </div>

        <div class="pt-2 border-t border-[#EDF2F7]">
          <p class="text-[10px] font-medium text-[#8494A7] mb-1.5 uppercase tracking-wider">导出</p>
          <button
            id="btn-open-export"
            type="button"
            onClick={() => {
              onClose();
              onOpenExport();
            }}
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#DCE4EE] hover:border-[#2F639D]/50 hover:bg-[#F4F7FA] transition-all text-left"
          >
            <span class="flex items-center gap-2.5">
              <span class="text-[#2F639D] shrink-0">
                <Icon name="download" size={16} />
              </span>
              <span>
                <span class="block text-xs font-medium text-[#162032]">导出数据备份</span>
                <span class="block text-[10px] text-[#8494A7] mt-0.5">支持 Excel / JSON / 图文归档</span>
              </span>
            </span>
            <span class="text-[#8494A7] text-xs">
              <Icon name="chevronRight" size={14} />
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
