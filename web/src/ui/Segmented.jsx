/**
 * 单选 / 可取消胶囊组（PillGroup）与多选芯片组（ChipGroup）
 */

/**
 * @param {{
 *   options: Array<{ value: string | number, label: string }>,
 *   value: string | number | null | undefined,
 *   onChange: (val: any) => void,
 *   allowDeselect?: boolean,
 *   variant?: 'seg' | 'pill' | 'sm',
 *   className?: string,
 * }} props
 */
export function PillGroup({
  options,
  value,
  onChange,
  allowDeselect = false,
  variant = 'sm',
  className = '',
}) {
  const baseCls = variant === 'seg' ? 'ht-seg-btn' : variant === 'pill' ? 'pill-btn' : 'pill-sm-btn';
  return (
    <div class={`flex flex-wrap gap-1.5 ${className}`}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            class={`${baseCls} ${active ? 'active' : ''}`}
            onClick={() => onChange(allowDeselect && active ? null : opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * @param {{
 *   options: Array<{ value: string, label: string, warn?: boolean }>,
 *   values: string[],
 *   onChange: (next: string[]) => void,
 *   className?: string,
 * }} props
 */
export function ChipGroup({ options, values, onChange, className = '' }) {
  const list = Array.isArray(values) ? values : [];
  const toggle = (val) => {
    const exists = list.includes(val);
    onChange(exists ? list.filter((v) => v !== val) : [...list, val]);
  };

  return (
    <div class={`flex flex-wrap gap-1.5 ${className}`}>
      {options.map((opt) => {
        const active = list.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            class={`chip ${opt.warn ? 'chip-warn' : ''} ${active ? 'active' : ''}`}
            onClick={() => toggle(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
