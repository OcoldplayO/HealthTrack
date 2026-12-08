import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { localDateStr } from '../utils/date.js';
import { Modal } from './Modal.jsx';
import { Icon } from './Icon.jsx';

export const DATE_MODAL_ID = 'ht-date-picker-modal';
export const TIME_MODAL_ID = 'ht-time-picker-modal';

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const QUICK_MINUTES = [0, 15, 30, 45];

/**
 * 生成指定年月的 6×7 日历网格（周日为首列）
 * @param {number} year
 * @param {number} monthIndex 0-11
 * @returns {Array<{ ymd: string, day: number, inMonth: boolean }>}
 */
export function buildMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(year, monthIndex, 1 - startOffset + i);
    cells.push({
      ymd: localDateStr(d),
      day: d.getDate(),
      inMonth: d.getFullYear() === year && d.getMonth() === monthIndex,
    });
  }
  return cells;
}

/**
 * @param {string} ymd
 * @returns {{ year: number, monthIndex: number, day: number } | null}
 */
export function parseYmd(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || '')) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return { year: y, monthIndex: m - 1, day: d };
}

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
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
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

function isOutOfRange(ymd, minYmd, maxYmd) {
  return Boolean((minYmd && ymd < minYmd) || (maxYmd && ymd > maxYmd));
}

function commitInputValue(input, nextVal) {
  if (!input) return;
  const changed = input.value !== nextVal;
  input.value = nextVal;
  if (changed) {
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

/** @type {{ openDate?: (input: HTMLInputElement) => void, closeDate?: () => void, openTime?: (input: HTMLInputElement) => void, closeTime?: () => void }} */
const controller = {};
let mounted = false;
let interceptorsBound = false;

function DateTimePickersRoot() {
  // Date state
  const [dateOpen, setDateOpen] = useState(false);
  const [dateInput, setDateInput] = useState(/** @type {HTMLInputElement | null} */ (null));
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [selectedYmd, setSelectedYmd] = useState(localDateStr(new Date()));

  // Time state
  const [timeOpen, setTimeOpen] = useState(false);
  const [timeInput, setTimeInput] = useState(/** @type {HTMLInputElement | null} */ (null));
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState(30);
  const [scrollTick, setScrollTick] = useState(0);
  const hoursRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const minsRef = useRef(/** @type {HTMLDivElement | null} */ (null));

  controller.openDate = (input) => {
    const parsed = parseYmd(input.value) || parseYmd(localDateStr(new Date()));
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.monthIndex);
      setSelectedYmd(
        `${parsed.year}-${String(parsed.monthIndex + 1).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`
      );
    }
    setDateInput(input);
    setDateOpen(true);
  };
  controller.closeDate = () => {
    setDateOpen(false);
    setDateInput(null);
  };

  controller.openTime = (input) => {
    const parsed = parseHm(input.value);
    if (parsed) {
      setHour(parsed.hour);
      setMinute(parsed.minute);
    } else {
      const now = new Date();
      setHour(now.getHours());
      setMinute(now.getMinutes());
    }
    setTimeInput(input);
    setTimeOpen(true);
    setScrollTick((t) => t + 1);
  };
  controller.closeTime = () => {
    setTimeOpen(false);
    setTimeInput(null);
  };

  useEffect(() => {
    if (!timeOpen) return;
    const hStr = String(hour).padStart(2, '0');
    const mStr = String(minute).padStart(2, '0');
    hoursRef.current?.querySelector(`button[data-val="${hStr}"]`)?.scrollIntoView?.({ block: 'center', behavior: 'instant' });
    minsRef.current?.querySelector(`button[data-val="${mStr}"]`)?.scrollIntoView?.({ block: 'center', behavior: 'instant' });
  }, [timeOpen, scrollTick]);

  const minYmd = dateInput?.min || '';
  const maxYmd = dateInput?.max || '';
  const todayYmd = localDateStr(new Date());
  const parsedSel = parseYmd(selectedYmd);
  const dateHeaderLabel = parsedSel
    ? `${selectedYmd} · ${WEEKDAYS[new Date(parsedSel.year, parsedSel.monthIndex, parsedSel.day).getDay()]}`
    : '选择日期';

  const shiftMonth = (delta) => {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  const previewDate = (ymd) => {
    if (isOutOfRange(ymd, minYmd, maxYmd)) return;
    setSelectedYmd(ymd);
    const p = parseYmd(ymd);
    if (p && (p.year !== viewYear || p.monthIndex !== viewMonth)) {
      setViewYear(p.year);
      setViewMonth(p.monthIndex);
    }
  };

  const confirmDate = () => {
    if (isOutOfRange(selectedYmd, minYmd, maxYmd)) return;
    const target = dateInput;
    const ymd = selectedYmd;
    controller.closeDate?.();
    commitInputValue(target, ymd);
  };

  const confirmTime = () => {
    const target = timeInput;
    const hm = formatHm(hour, minute);
    controller.closeTime?.();
    commitInputValue(target, hm);
  };

  const cells = buildMonthGrid(viewYear, viewMonth);

  return (
    <>
      <Modal
        id={DATE_MODAL_ID}
        open={dateOpen}
        onClose={() => controller.closeDate?.()}
        maxWidthClass="max-w-[320px]"
        labelledBy="ht-dp-selected-label"
      >
        <div class="bg-[#2F639D] text-white px-4 py-3">
          <p id="ht-dp-selected-label" class="text-sm font-bold font-mono tracking-tight tabular-nums leading-none">
            {dateHeaderLabel}
          </p>
        </div>

        <div class="px-3 py-2.5 flex items-center justify-between border-b border-[#EDF2F7]">
          <div class="flex items-center gap-0.5">
            <button type="button" aria-label="上一年" onClick={() => shiftMonth(-12)} class="w-7 h-7 rounded-lg flex items-center justify-center text-[#4B5B70] hover:text-[#2F639D] hover:bg-[#EBF2FC] transition-colors">
              <Icon name="chevronsLeft" size={14} />
            </button>
            <button type="button" aria-label="上一月" onClick={() => shiftMonth(-1)} class="w-7 h-7 rounded-lg flex items-center justify-center text-[#4B5B70] hover:text-[#2F639D] hover:bg-[#EBF2FC] transition-colors">
              <Icon name="chevronLeft" size={14} />
            </button>
          </div>
          <span class="text-xs font-mono font-semibold text-[#162032] tabular-nums">
            {viewYear}年 {String(viewMonth + 1).padStart(2, '0')}月
          </span>
          <div class="flex items-center gap-0.5">
            <button type="button" aria-label="下一月" onClick={() => shiftMonth(1)} class="w-7 h-7 rounded-lg flex items-center justify-center text-[#4B5B70] hover:text-[#2F639D] hover:bg-[#EBF2FC] transition-colors">
              <Icon name="chevronRight" size={14} />
            </button>
            <button type="button" aria-label="下一年" onClick={() => shiftMonth(12)} class="w-7 h-7 rounded-lg flex items-center justify-center text-[#4B5B70] hover:text-[#2F639D] hover:bg-[#EBF2FC] transition-colors">
              <Icon name="chevronsRight" size={14} />
            </button>
          </div>
        </div>

        <div class="grid grid-cols-7 text-center text-[10px] font-mono text-[#8494A7] px-3 pt-2.5 pb-1">
          <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
        </div>
        <div class="grid grid-cols-7 gap-1 px-3 pb-3 font-mono text-xs tabular-nums">
          {cells.map((cell) => {
            const disabled = isOutOfRange(cell.ymd, minYmd, maxYmd);
            const isSel = cell.ymd === selectedYmd;
            const isToday = cell.ymd === todayYmd;
            let cls = 'h-9 rounded-lg flex items-center justify-center transition-colors ';
            if (disabled) cls += 'text-[#CBD5E1] cursor-not-allowed';
            else if (isSel) cls += 'bg-[#2F639D] text-white font-bold';
            else if (isToday) cls += 'border border-[#9BBCE0] bg-[#EBF2FC]/60 text-[#2F639D] font-semibold';
            else if (cell.inMonth) cls += 'text-[#162032] hover:bg-[#EBF2FC]';
            else cls += 'text-[#A6B3C2] hover:bg-[#F4F7FA]';
            return (
              <button key={cell.ymd} type="button" disabled={disabled} onClick={() => previewDate(cell.ymd)} class={cls}>
                {cell.day}
              </button>
            );
          })}
        </div>

        <div class="px-3.5 py-3 border-t border-[#EDF2F7] bg-[#F4F7FA] flex items-center justify-between font-mono">
          <button type="button" onClick={confirmDate} class="min-w-[80px] py-1.5 px-4 rounded-lg bg-[#2F639D] hover:bg-[#244F80] text-white text-xs font-semibold transition-all active:scale-95">确定</button>
          <button type="button" onClick={() => controller.closeDate?.()} class="min-w-[80px] py-1.5 px-4 rounded-lg bg-white border border-[#DCE4EE] hover:bg-[#EEF3F8] text-[#4B5B70] text-xs font-medium transition-all active:scale-95">取消</button>
        </div>
      </Modal>

      <Modal
        id={TIME_MODAL_ID}
        open={timeOpen}
        onClose={() => controller.closeTime?.()}
        maxWidthClass="max-w-[300px]"
        labelledBy="ht-tp-display"
      >
        <div class="bg-[#2F639D] text-white px-4 py-3 flex items-center justify-between">
          <span class="text-xs font-mono text-white/75">选择时间</span>
          <p id="ht-tp-display" class="text-lg font-bold font-mono tabular-nums tracking-tight leading-none">
            {formatHm(hour, minute)}
          </p>
        </div>

        <div class="px-3 py-2 border-b border-[#EDF2F7] bg-[#F4F7FA] flex items-center gap-1.5">
          {QUICK_MINUTES.map((m) => {
            const active = minute === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMinute(m);
                  setScrollTick((t) => t + 1);
                }}
                class={`flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border transition-colors ${
                  active
                    ? 'border-[#2F639D] bg-[#2F639D] text-white font-semibold'
                    : 'border-[#DCE4EE] bg-white text-[#4B5B70] hover:border-[#9BBCE0] hover:text-[#2F639D]'
                }`}
              >
                :{String(m).padStart(2, '0')}
              </button>
            );
          })}
        </div>

        <div class="grid grid-cols-2 text-center text-[10px] font-mono text-[#8494A7] border-b border-[#EDF2F7] py-1.5">
          <span>时</span>
          <span>分</span>
        </div>

        <div class="grid grid-cols-2 divide-x divide-[#EDF2F7]">
          <div ref={hoursRef} class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">
            {Array.from({ length: 24 }, (_, h) => {
              const label = String(h).padStart(2, '0');
              const active = hour === h;
              return (
                <button
                  key={h}
                  type="button"
                  data-val={label}
                  onClick={() => setHour(h)}
                  class={`w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors ${
                    active ? 'bg-[#2F639D] text-white font-bold' : 'text-[#162032] hover:bg-[#EBF2FC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div ref={minsRef} class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">
            {Array.from({ length: 60 }, (_, m) => {
              const label = String(m).padStart(2, '0');
              const active = minute === m;
              return (
                <button
                  key={m}
                  type="button"
                  data-val={label}
                  onClick={() => setMinute(m)}
                  class={`w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors ${
                    active ? 'bg-[#2F639D] text-white font-bold' : 'text-[#162032] hover:bg-[#EBF2FC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div class="px-3.5 py-3 border-t border-[#EDF2F7] bg-[#F4F7FA] flex items-center justify-between font-mono">
          <button type="button" onClick={confirmTime} class="min-w-[80px] py-1.5 px-4 rounded-lg bg-[#2F639D] hover:bg-[#244F80] text-white text-xs font-semibold transition-all active:scale-95">确定</button>
          <button type="button" onClick={() => controller.closeTime?.()} class="min-w-[80px] py-1.5 px-4 rounded-lg bg-white border border-[#DCE4EE] hover:bg-[#EEF3F8] text-[#4B5B70] text-xs font-medium transition-all active:scale-95">取消</button>
        </div>
      </Modal>
    </>
  );
}

export function mountDateTimePickers(container) {
  if (typeof document === 'undefined') return;
  if (!mounted && container) {
    mounted = true;
    const host = document.createElement('div');
    host.id = 'ht-pickers-root';
    container.appendChild(host);
    render(<DateTimePickersRoot />, host);
  }

  document.querySelectorAll('input[type="date"], input[type="time"]').forEach((el) => {
    if (el instanceof HTMLInputElement) el.readOnly = true;
  });

  if (interceptorsBound) return;
  interceptorsBound = true;

  const intercept = (target, e) => {
    if (!(target instanceof HTMLInputElement) || target.disabled) return;
    if (target.type !== 'date' && target.type !== 'time') return;
    e.preventDefault();
    e.stopPropagation();
    target.readOnly = true;
    target.blur();
    if (target.type === 'date') controller.openDate?.(target);
    else controller.openTime?.(target);
  };

  document.addEventListener('click', (e) => intercept(e.target, e), true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') intercept(e.target, e);
  }, true);
}

export function openDatePicker(input) {
  controller.openDate?.(input);
}

export function closeDatePicker() {
  controller.closeDate?.();
}

export function openTimePicker(input) {
  controller.openTime?.(input);
}

export function closeTimePicker() {
  controller.closeTime?.();
}
