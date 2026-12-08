/**
 * 顶部状态栏组件 (Header)
 * 极简淡蓝冷灰单线美学
 */
import { openSettings } from './modals/SettingsModal.js';
import { openDataSheet } from './modals/DataSheetModal.js';

export function renderHeader(container) {
  const html = `
    <header class="pt-3.5 pb-3 px-4 bg-white border-b border-[#E2E8F0] flex justify-between items-center shrink-0 z-10">
      <div class="flex items-center space-x-2.5">
        <div class="w-8 h-8 rounded-lg bg-[#EBF2FC] border border-[#C5D8EE] text-[#2F639D] flex items-center justify-center font-bold text-[11px] font-mono tracking-tight">HT</div>
        <div>
          <h1 class="text-sm font-bold text-[#162032] leading-none tracking-tight">HealthTrack</h1>
          <p class="text-[10px] font-medium text-[#8494A7] mt-1 leading-none">个人生理追踪与 AI 归因</p>
        </div>
      </div>
      <div class="flex items-center space-x-1.5">
        <button id="btn-open-settings" title="AI 设置" aria-label="AI 设置" class="w-8 h-8 rounded-lg border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#EBF2FC]/60 active:scale-95 text-[#4B5B70] hover:text-[#2F639D] transition-all flex items-center justify-center">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
        <button id="btn-open-data" title="数据管理：导入与导出" class="h-8 px-2.5 border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#EBF2FC]/60 active:scale-95 text-[#4B5B70] hover:text-[#2F639D] rounded-lg transition-all flex items-center space-x-1.5 text-[11px] font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>数据</span>
        </button>
      </div>
    </header>
  `;
  container.insertAdjacentHTML('afterbegin', html);

  document.getElementById('btn-open-settings')?.addEventListener('click', () => openSettings());
  document.getElementById('btn-open-data')?.addEventListener('click', () => openDataSheet());
}
