import { h, render } from 'preact';
import { navigateTab } from '../../services/router.js';
import { store } from '../../services/state.js';
import { DashView } from './DashView.jsx';
import { TrendView } from './TrendView.jsx';

/** @type {(() => Promise<void>) | null} */
let refreshDash = null;
/** @type {import('./TrendView.jsx').TrendViewApi | null} */
let trendApi = null;
/** @type {'periodic' | 'daily' | undefined} */
let pendingMode;
/** @type {'weight' | 'waist' | 'sleep' | 'steps' | undefined} */
let pendingMetric;
let unsubStore = null;

/**
 * 数据看板与趋势深潜视图挂载器（薄适配层）
 * @param {HTMLElement | null} container
 */
export function initDashView(container) {
  if (!container) return;

  let dashSection = document.getElementById('view-dash');
  if (!dashSection) {
    dashSection = document.createElement('section');
    dashSection.id = 'view-dash';
    dashSection.className = 'fade-in hidden';
    container.appendChild(dashSection);
  }

  let trendSection = document.getElementById('view-trend');
  if (!trendSection) {
    trendSection = document.createElement('section');
    trendSection.id = 'view-trend';
    trendSection.className = 'fade-in hidden';
    container.appendChild(trendSection);
  }

  render(
    h(DashView, {
      onOpenTrend: (mode, metric) => {
        pendingMode = mode;
        pendingMetric = metric;
        navigateTab('trend');
      },
      onRegisterRefresh: (fn) => {
        refreshDash = fn;
      },
    }),
    dashSection
  );

  render(
    h(TrendView, {
      onRegisterApi: (apiHandle) => {
        trendApi = apiHandle;
      },
    }),
    trendSection
  );

  if (unsubStore) unsubStore();
  unsubStore = store.subscribe((next) => {
    if (next.currentTab !== 'trend') {
      trendApi?.deactivate();
    }
  });
}

export async function activateDash() {
  if (refreshDash) await refreshDash();
}

export async function activateTrend() {
  const mode = pendingMode;
  const metric = pendingMetric;
  pendingMode = undefined;
  pendingMetric = undefined;
  if (trendApi) await trendApi.activate(mode, metric);
}

/**
 * 兼容旧入口：统一切入 TrendView 逐日模式
 */
export function activateTrendDetail() {
  openTrendDetailView();
}

export function openTrendView(metric) {
  pendingMode = 'periodic';
  pendingMetric = metric;
  navigateTab('trend');
}

export function openTrendDetailView(metric) {
  pendingMode = 'daily';
  pendingMetric = metric;
  navigateTab('trend');
}
