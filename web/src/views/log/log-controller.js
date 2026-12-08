import { h, render } from 'preact';
import { LogView } from './LogView.jsx';

/** @type {((dateStr: string) => Promise<void>) | null} */
let activeLoader = null;

/**
 * 供导入弹窗等外部模块刷新指定日期的记录
 * @param {string} dateStr
 */
export async function loadRecordForDate(dateStr) {
  if (activeLoader) {
    await activeLoader(dateStr);
  }
}

/**
 * 记一笔视图挂载器（薄适配层，核心逻辑位于 LogView.jsx 与 log-model.js）
 * @param {HTMLElement | null} container
 */
export function initLogView(container) {
  if (!container) return;
  let section = document.getElementById('view-log');
  if (!section) {
    section = document.createElement('section');
    section.id = 'view-log';
    section.className = 'fade-in';
    container.appendChild(section);
  }
  render(
    h(LogView, {
      onRegisterLoader: (fn) => {
        activeLoader = fn;
      },
    }),
    section
  );
}
