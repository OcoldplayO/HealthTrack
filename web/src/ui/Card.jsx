import { useState } from 'preact/hooks';
import { Icon } from './Icon.jsx';

/**
 * 统一 1px 淡蓝冷灰单线卡片容器
 * @param {{ title?: string, subtitle?: string, icon?: any, right?: any, className?: string, children: any }} props
 */
export function Card({ title, subtitle, icon, right, className = '', children }) {
  return (
    <div class={`ht-card ${className}`}>
      {(title || right) && (
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="flex items-center gap-2 min-w-0">
            {icon && (
              <div class="w-7 h-7 rounded-lg bg-[#EBF2FC]/70 border border-[#D4E2F2] flex items-center justify-center shrink-0 text-[#2F639D]">
                <Icon name={icon} size={14} />
              </div>
            )}
            <div class="min-w-0">
              {title && <p class="text-xs font-semibold text-[#162032] leading-tight truncate">{title}</p>}
              {subtitle && <p class="text-[10px] font-mono text-[#8494A7] truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {right && <div class="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * 折叠卡片容器
 * @param {{ title: string, subtitle?: string, icon?: any, headerRight?: any, defaultOpen?: boolean, children: any }} props
 */
export function CollapsibleCard({ title, subtitle, icon, headerRight, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div class="ht-card !p-0 overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        class="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer select-none hover:bg-[#F4F7FA]/70 transition-colors"
      >
        <div class="flex items-center gap-2 min-w-0">
          {icon && (
            <div class="w-7 h-7 rounded-lg bg-[#EBF2FC]/70 border border-[#D4E2F2] flex items-center justify-center shrink-0 text-[#2F639D]">
              <Icon name={icon} size={14} />
            </div>
          )}
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#162032] leading-tight">{title}</p>
            {subtitle && <p class="text-[10px] text-[#8494A7] truncate font-mono mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          {headerRight && (
            <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
              {headerRight}
            </div>
          )}
          <Icon
            name="chevron"
            size={14}
            className={`text-[#8494A7] transition-transform duration-200 ${open ? 'rotate-180 text-[#2F639D]' : ''}`}
          />
        </div>
      </div>
      {open && (
        <div class="px-3.5 pb-3.5 pt-2.5 border-t border-[#EDF2F7]">{children}</div>
      )}
    </div>
  );
}
