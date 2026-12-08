import { useEffect } from 'preact/hooks';

/**
 * 统一模态框容器（保持 hidden 类以便原生返回键 handleNativeBack 识别）
 * @param {{
 *   id: string,
 *   open: boolean,
 *   onClose: () => void,
 *   zClass?: string,
 *   maxWidthClass?: string,
 *   alignClass?: string,
 *   sectionClassName?: string,
 *   labelledBy?: string,
 *   children: any,
 * }} props
 */
export function Modal({
  id,
  open,
  onClose,
  zClass = 'z-[70]',
  maxWidthClass = 'max-w-[320px]',
  alignClass = 'p-4 flex items-center justify-center',
  sectionClassName = '',
  labelledBy,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      id={id}
      class={`${open ? '' : 'hidden '}fixed inset-0 ${zClass} bg-[#162032]/35 backdrop-blur-[2px] ${alignClass}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        class={`w-full ${maxWidthClass} bg-white rounded-xl border border-[#DCE4EE] shadow-lg overflow-hidden ${sectionClassName}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        {children}
      </section>
    </div>
  );
}
