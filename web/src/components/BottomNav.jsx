import { h, render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { store } from '../services/state.js';
import { Icon } from '../ui/Icon.jsx';

const NAV_ITEMS = [
  { key: 'log', label: '记一笔', icon: /** @type {const} */ ('plus') },
  { key: 'dash', label: '看板', icon: /** @type {const} */ ('barChart') },
  { key: 'insight', label: '洞察', icon: /** @type {const} */ ('zap') },
  { key: 'evening', label: '睡前', icon: /** @type {const} */ ('moon') },
];

function resolveNavKey(tab) {
  if (tab === 'history' || tab === 'compare') return 'insight';
  if (tab === 'trend' || tab === 'trend-detail') return 'dash';
  return tab || 'log';
}

/**
 * @param {{ onTabSwitch?: (tab: string) => void }} props
 */
export function BottomNav({ onTabSwitch }) {
  const [activeKey, setActiveKey] = useState(() => resolveNavKey(store.state.currentTab));

  useEffect(() => {
    return store.subscribe((state) => {
      setActiveKey(resolveNavKey(state.currentTab));
    });
  }, []);

  return (
    <nav
      class="shrink-0 flex border-t border-[#E2E8F0] bg-white pb-5 pt-2 px-2 justify-between z-10"
      id="bottom-nav"
    >
      {NAV_ITEMS.map((item) => {
        const active = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            data-tab={item.key}
            id={`tab-${item.key}`}
            onClick={() => onTabSwitch?.(item.key)}
            class={`ht-nav-btn flex flex-col items-center flex-1 transition-all active:scale-95 ${
              active ? 'active text-[#2F639D]' : 'text-[#8494A7] hover:text-[#4B5B70]'
            }`}
          >
            <span class="mb-1 inline-flex">
              <Icon name={item.icon} size={18} />
            </span>
            <span class="text-[10px] font-medium font-mono">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

/**
 * 挂载底部导航栏至 #app-frame 尾部槽位
 * @param {HTMLElement | null} frame
 * @param {(tab: string) => void} onTabSwitch
 */
export function mountBottomNav(frame, onTabSwitch) {
  if (!frame) return;
  let slot = document.getElementById('nav-slot');
  if (!slot) {
    slot = document.createElement('div');
    slot.id = 'nav-slot';
    slot.className = 'shrink-0';
    frame.append(slot);
  }
  render(h(BottomNav, { onTabSwitch }), slot);
}
