import { h, render } from 'preact';
import { Icon } from '../ui/Icon.jsx';
import { openDataSheet, openSettings } from './modals/ModalsRoot.jsx';

export function HeaderBar() {
  return (
    <header class="pt-3.5 pb-3 px-4 bg-white border-b border-[#E2E8F0] flex justify-between items-center shrink-0 z-10">
      <div class="flex items-center space-x-2.5">
        <div class="w-8 h-8 rounded-lg bg-[#EBF2FC] border border-[#C5D8EE] text-[#2F639D] flex items-center justify-center font-bold text-[11px] font-mono tracking-tight">
          HT
        </div>
        <div>
          <h1 class="text-sm font-bold text-[#162032] leading-none tracking-tight">HealthTrack</h1>
          <p class="text-[10px] font-medium text-[#8494A7] mt-1 leading-none">个人生理追踪与 AI 归因</p>
        </div>
      </div>
      <div class="flex items-center space-x-1.5">
        <button
          id="btn-open-settings"
          type="button"
          title="AI 设置"
          aria-label="AI 设置"
          onClick={() => openSettings()}
          class="w-8 h-8 rounded-lg border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#EBF2FC]/60 active:scale-95 text-[#4B5B70] hover:text-[#2F639D] transition-all flex items-center justify-center"
        >
          <Icon name="settings" size={15} />
        </button>
        <button
          id="btn-open-data"
          type="button"
          title="数据管理：导入与导出"
          onClick={() => openDataSheet()}
          class="h-8 px-2.5 border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#EBF2FC]/60 active:scale-95 text-[#4B5B70] hover:text-[#2F639D] rounded-lg transition-all flex items-center space-x-1.5 text-[11px] font-medium"
        >
          <Icon name="download" size={14} />
          <span>数据</span>
        </button>
      </div>
    </header>
  );
}

/**
 * 挂载顶部状态栏至 #app-frame 头部槽位
 * @param {HTMLElement | null} frame
 */
export function mountHeader(frame) {
  if (!frame) return;
  let slot = document.getElementById('header-slot');
  if (!slot) {
    slot = document.createElement('div');
    slot.id = 'header-slot';
    slot.className = 'shrink-0';
    frame.prepend(slot);
  }
  render(h(HeaderBar, null), slot);
}
