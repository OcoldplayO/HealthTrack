import { h, render } from 'preact';
import { navigateTab } from '../../services/router.js';
import { InsightView } from './InsightView.jsx';
import { HistoryView } from './HistoryView.jsx';
import { CompareView } from './CompareView.jsx';

/** @type {(() => Promise<void>) | null} */
let refreshInsight = null;
/** @type {(() => void) | null} */
let openHistory = null;
/** @type {import('./CompareView.jsx').CompareViewApi | null} */
let compareApi = null;
/** @type {'insight' | 'history'} */
let compareReturnTab = 'insight';

/**
 * 保证视图容器存在并挂载 Preact 组件
 * @param {HTMLElement} container
 * @param {string} id
 */
function ensureSection(container, id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('section');
    el.id = id;
    el.className = 'fade-in hidden';
    container.appendChild(el);
  }
  return el;
}

/**
 * AI 深度洞察 / 历史存档 / 阶段对比 视图挂载器（薄适配层）
 * @param {HTMLElement | null} container
 */
export function initInsightView(container) {
  if (!container) return;

  const insightSection = ensureSection(container, 'view-insight');
  const historySection = ensureSection(container, 'view-history');
  const compareSection = ensureSection(container, 'view-compare');

  const openCompare = (monthA, monthB, fromTab) => {
    compareReturnTab = fromTab === 'history' ? 'history' : 'insight';
    compareApi?.open(monthA, monthB);
    navigateTab('compare');
  };

  const openHistoryView = () => {
    openHistory?.();
    navigateTab('history');
  };

  render(
    h(InsightView, {
      onOpenCompare: () => openCompare(undefined, undefined, 'insight'),
      onOpenHistory: openHistoryView,
      onRegisterRefresh: (fn) => {
        refreshInsight = fn;
      },
    }),
    insightSection
  );

  render(
    h(HistoryView, {
      onBack: () => navigateTab('insight'),
      onOpenCompareFromHistory: (mA, mB) => openCompare(mA, mB, 'history'),
      onDeleted: () => {
        refreshInsight?.();
      },
      onRegisterOpen: (fn) => {
        openHistory = fn;
      },
    }),
    historySection
  );

  render(
    h(CompareView, {
      onBack: cmpBack,
      onRegisterApi: (apiHandle) => {
        compareApi = apiHandle;
      },
    }),
    compareSection
  );
}

export async function activateInsight() {
  if (refreshInsight) await refreshInsight();
}

export async function activateCompare() {
  if (compareApi) await compareApi.refresh();
}

export function cmpBack() {
  navigateTab(compareReturnTab === 'history' ? 'history' : 'insight');
}
