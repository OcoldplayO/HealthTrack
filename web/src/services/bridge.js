/**
 * Android 原生桥接统一适配层 (bridge.js)
 * 集中管理 window.HealthTrack.* 调用与原生回调订阅
 */

/** @type {Set<(granted: boolean) => void>} */
const permListeners = new Set();
/** @type {Set<(rawSteps: number) => void>} */
const stepListeners = new Set();
/** @type {Set<(result: any) => void>} */
const exportListeners = new Set();
let bridgeHooksInstalled = false;

function ensureBridgeHooks() {
  if (bridgeHooksInstalled || typeof window === 'undefined') return;
  bridgeHooksInstalled = true;

  window.onStepPermissionResult = (granted) => {
    permListeners.forEach((fn) => fn(Boolean(granted)));
  };

  window.onNativeStepsUpdated = (rawSteps) => {
    stepListeners.forEach((fn) => fn(rawSteps));
  };

  window.onExportResult = (result) => {
    exportListeners.forEach((fn) => fn(result));
  };
}

export function hasNativeStepBridge() {
  return !!(
    typeof window !== 'undefined'
    && window.HealthTrack
    && typeof window.HealthTrack.isStepSensorAvailable === 'function'
    && window.HealthTrack.isStepSensorAvailable()
  );
}

export function hasStepPermission() {
  return !!(
    typeof window !== 'undefined'
    && window.HealthTrack
    && typeof window.HealthTrack.hasStepPermission === 'function'
    && window.HealthTrack.hasStepPermission()
  );
}

export function requestStepPermission() {
  if (typeof window !== 'undefined' && typeof window.HealthTrack?.requestStepPermission === 'function') {
    window.HealthTrack.requestStepPermission();
    return true;
  }
  return false;
}

export function refreshNativeSteps() {
  if (typeof window !== 'undefined' && typeof window.HealthTrack?.refreshSteps === 'function') {
    window.HealthTrack.refreshSteps();
    return true;
  }
  return false;
}

export function getTodayNativeSteps() {
  if (typeof window !== 'undefined' && typeof window.HealthTrack?.getTodaySteps === 'function') {
    return window.HealthTrack.getTodaySteps();
  }
  return -1;
}

/**
 * 订阅原生计步权限结果与步数更新
 * @param {{ onPermission?: (granted: boolean) => void, onSteps?: (rawSteps: number) => void }} handlers
 * @returns {() => void}
 */
export function subscribeNativeSteps(handlers) {
  ensureBridgeHooks();
  if (handlers.onPermission) permListeners.add(handlers.onPermission);
  if (handlers.onSteps) stepListeners.add(handlers.onSteps);
  return () => {
    if (handlers.onPermission) permListeners.delete(handlers.onPermission);
    if (handlers.onSteps) stepListeners.delete(handlers.onSteps);
  };
}

/**
 * 是否运行在具备原生下载能力的 Android WebView 环境中
 * @returns {boolean}
 */
export function hasNativeDownloadBridge() {
  return typeof window !== 'undefined' && Boolean(window.HealthTrack);
}

/**
 * 唤起 Android 原生系统下载目录
 */
export function openNativeDownloads() {
  if (typeof window !== 'undefined') {
    window.HealthTrack?.openDownloads?.();
  }
}

/**
 * 订阅原生 Android 下载结果回调 (window.onExportResult)
 * @param {(result: any) => void} handler
 * @returns {() => void}
 */
export function subscribeExportResult(handler) {
  ensureBridgeHooks();
  exportListeners.add(handler);
  return () => {
    exportListeners.delete(handler);
  };
}
