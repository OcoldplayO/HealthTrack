/**
 * HealthTrack 3.0 极简黑白时间选择器 (TimePickerModal)
 * 拦截全站 <input type="time">，替代 Android System WebView 不可换肤的原生绿色时钟弹窗。
 */
import { byId, closestEl } from '../../utils/dom.js';

const MODAL_ID = 'ht-time-picker-modal';
const QUICK_MINUTES = [0, 15, 30, 45];

/** @type {HTMLInputElement | null} */
let activeInput = null;
let selectedHour = 7;
let selectedMinute = 30;
let initialized = false;

/**
 * 解析 HH:mm 字符串；非法返回 null
 * @param {string} str
 * @returns {{ hour: number, minute: number } | null}
 */
export function parseHm(str) {
  if (typeof str !== 'string') return null;
  const trimmed = str.trim();
  if (!/^\d{2}:\d{2}$/.test(trimmed)) return null;
  const [h, m] = trimmed.split(':').map(Number);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return { hour: h, minute: m };
}

/**
 * 边界夹紧并格式化为零填充 HH:mm
 * @param {number} hour
 * @param {number} minute
 * @returns {string}
 */
export function formatHm(hour, minute) {
  const h = Math.max(0, Math.min(23, Math.trunc(Number(hour) || 0)));
  const m = Math.max(0, Math.min(59, Math.trunc(Number(minute) || 0)));
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function modalMarkup() {
  const hoursHtml = Array.from({ length: 24 }, (_, h) => {
    const label = String(h).padStart(2, '0');
    return `<button type="button" data-action="tp-hour" data-val="${label}" class="w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100">${label}</button>`;
  }).join('');

  const minutesHtml = Array.from({ length: 60 }, (_, m) => {
    const label = String(m).padStart(2, '0');
    return `<button type="button" data-action="tp-min" data-val="${label}" class="w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100">${label}</button>`;
  }).join('');

  const quickHtml = QUICK_MINUTES.map((m) => {
    const label = `:${String(m).padStart(2, '0')}`;
    return `<button type="button" data-action="tp-min-quick" data-min="${m}" class="flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-colors">${label}</button>`;
  }).join('');

  return `
    <div id="${MODAL_ID}" class="hidden fixed inset-0 z-[70] bg-neutral-950/40 backdrop-blur-[2px] p-4 flex items-center justify-center">
      <section class="w-full max-w-[300px] bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="ht-tp-display">
        <div class="bg-neutral-900 text-white px-4 py-3 flex items-center justify-between">
          <span class="text-xs font-mono text-neutral-400">选择时间</span>
          <p id="ht-tp-display" class="text-lg font-bold font-mono tabular-nums tracking-tight leading-none"></p>
        </div>

        <div class="px-3 py-2 border-b border-neutral-100 bg-neutral-50/70 flex items-center gap-1.5" id="ht-tp-quick">
          ${quickHtml}
        </div>

        <div class="grid grid-cols-2 text-center text-[10px] font-mono text-neutral-400 border-b border-neutral-100 py-1.5">
          <span>时</span>
          <span>分</span>
        </div>

        <div class="grid grid-cols-2 divide-x divide-neutral-100">
          <div id="ht-tp-hours" class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">${hoursHtml}</div>
          <div id="ht-tp-minutes" class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">${minutesHtml}</div>
        </div>

        <div class="px-3.5 py-3 border-t border-neutral-100 bg-neutral-50/70 flex items-center justify-between font-mono">
          <button type="button" data-action="tp-confirm" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-all active:scale-95">确定</button>
          <button type="button" data-action="tp-cancel" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-600 text-xs font-medium transition-all active:scale-95">取消</button>
        </div>
      </section>
    </div>
  `;
}

function renderTimePicker({ scroll = false } = {}) {
  const displayEl = byId('ht-tp-display');
  if (displayEl) {
    displayEl.innerText = formatHm(selectedHour, selectedMinute);
  }

  const hStr = String(selectedHour).padStart(2, '0');
  const mStr = String(selectedMinute).padStart(2, '0');

  const hoursBox = byId('ht-tp-hours');
  if (hoursBox) {
    hoursBox.querySelectorAll('button[data-val]').forEach((btn) => {
      const active = btn.getAttribute('data-val') === hStr;
      btn.className = active
        ? 'w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors bg-neutral-900 text-white font-bold'
        : 'w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100';
      if (scroll && active && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }

  const minsBox = byId('ht-tp-minutes');
  if (minsBox) {
    minsBox.querySelectorAll('button[data-val]').forEach((btn) => {
      const active = btn.getAttribute('data-val') === mStr;
      btn.className = active
        ? 'w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors bg-neutral-900 text-white font-bold'
        : 'w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100';
      if (scroll && active && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }

  const quickBox = byId('ht-tp-quick');
  if (quickBox) {
    quickBox.querySelectorAll('button[data-min]').forEach((btn) => {
      const active = Number(btn.getAttribute('data-min')) === selectedMinute;
      btn.className = active
        ? 'flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-900 bg-neutral-900 text-white font-semibold transition-colors'
        : 'flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-colors';
    });
  }
}

function commitSelection() {
  const target = activeInput;
  const hm = formatHm(selectedHour, selectedMinute);
  closeTimePicker();

  if (target) {
    const changed = target.value !== hm;
    target.value = hm;
    if (changed) {
      target.dispatchEvent(new Event('input', { bubbles: true }));
      target.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
}

/**
 * @param {HTMLInputElement} input
 */
export function openTimePicker(input) {
  const modal = byId(MODAL_ID);
  if (!modal) return;

  activeInput = input;
  const parsed = parseHm(input.value);
  if (parsed) {
    selectedHour = parsed.hour;
    selectedMinute = parsed.minute;
  } else {
    const now = new Date();
    selectedHour = now.getHours();
    selectedMinute = now.getMinutes();
  }

  modal.classList.remove('hidden');
  renderTimePicker({ scroll: true });
}

export function closeTimePicker() {
  const modal = byId(MODAL_ID);
  if (modal) modal.classList.add('hidden');
  activeInput = null;
}

/**
 * @param {ParentNode} root
 */
function markTimeInputsReadonly(root) {
  root.querySelectorAll('input[type="time"]').forEach((el) => {
    if (el instanceof HTMLInputElement) {
      el.readOnly = true;
    }
  });
}

/**
 * @param {HTMLElement} container
 */
export function initTimePickerModal(container) {
  if (!container) return;
  if (!byId(MODAL_ID)) {
    container.insertAdjacentHTML('beforeend', modalMarkup());
  }
  markTimeInputsReadonly(document);

  if (initialized) return;
  initialized = true;

  const modal = byId(MODAL_ID);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeTimePicker();
      return;
    }
    const btn = closestEl(e.target, '[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'tp-cancel') {
      closeTimePicker();
    } else if (action === 'tp-confirm') {
      commitSelection();
    } else if (action === 'tp-hour') {
      const h = Number(btn.getAttribute('data-val'));
      if (!isNaN(h)) {
        selectedHour = Math.max(0, Math.min(23, h));
        renderTimePicker({ scroll: false });
      }
    } else if (action === 'tp-min') {
      const m = Number(btn.getAttribute('data-val'));
      if (!isNaN(m)) {
        selectedMinute = Math.max(0, Math.min(59, m));
        renderTimePicker({ scroll: false });
      }
    } else if (action === 'tp-min-quick') {
      const m = Number(btn.getAttribute('data-min'));
      if (!isNaN(m)) {
        selectedMinute = Math.max(0, Math.min(59, m));
        renderTimePicker({ scroll: true });
      }
    }
  });

  // 捕获阶段拦截全站 <input type="time"> 点击与键盘唤起，阻止 WebView 弹出原生绿色时钟
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.type === 'time' && !target.disabled) {
      e.preventDefault();
      e.stopPropagation();
      target.readOnly = true;
      target.blur();
      openTimePicker(target);
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = byId(MODAL_ID);
      if (m && !m.classList.contains('hidden')) {
        closeTimePicker();
      }
      return;
    }
    const target = e.target;
    if (
      target instanceof HTMLInputElement
      && target.type === 'time'
      && !target.disabled
      && (e.key === 'Enter' || e.key === ' ')
    ) {
      e.preventDefault();
      e.stopPropagation();
      target.readOnly = true;
      target.blur();
      openTimePicker(target);
    }
  }, true);
}
