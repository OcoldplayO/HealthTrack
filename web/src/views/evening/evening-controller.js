import { h, render } from 'preact';
import { byId, imgById } from '../../utils/dom.js';
import { EveningView } from './EveningView.jsx';

/** @type {(() => Promise<void>) | null} */
let refreshEvening = null;
let evPhotoHistoryPushed = false;
let photoViewerBound = false;

/**
 * 打开全屏看图弹窗（与 Android 原生返回键 history.pushState 协同）
 * @param {string} src
 * @param {string} [alt]
 */
function openEveningPhoto(src, alt) {
  if (!src) return;
  const viewer = byId('ev-photo-viewer');
  const img = imgById('ev-photo-viewer-img');
  if (!viewer || !img) return;
  img.src = src;
  img.alt = alt || '小结图片';
  if (viewer.classList.contains('hidden')) {
    viewer.classList.remove('hidden');
    if (!evPhotoHistoryPushed) {
      history.pushState({ evPhoto: 1 }, '');
      evPhotoHistoryPushed = true;
    }
  }
}

/**
 * 关闭全屏看图弹窗
 * @param {boolean} [fromPop]
 */
export function closeEveningPhoto(fromPop) {
  const viewer = byId('ev-photo-viewer');
  const img = imgById('ev-photo-viewer-img');
  if (!viewer || viewer.classList.contains('hidden')) return;
  viewer.classList.add('hidden');
  img?.removeAttribute('src');
  if (evPhotoHistoryPushed && !fromPop) {
    evPhotoHistoryPushed = false;
    history.back();
  }
}

function bindPhotoViewerEvents() {
  if (photoViewerBound) return;
  photoViewerBound = true;
  byId('ev-photo-viewer')?.addEventListener('click', () => {
    closeEveningPhoto();
  });
  window.addEventListener('popstate', () => {
    if (!evPhotoHistoryPushed) return;
    evPhotoHistoryPushed = false;
    closeEveningPhoto(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEveningPhoto();
  });
}

/**
 * 睡前小结视图挂载器（薄适配层）
 * @param {HTMLElement | null} container
 */
export function initEveningView(container) {
  if (!container) return;
  let section = document.getElementById('view-evening');
  if (!section) {
    section = document.createElement('section');
    section.id = 'view-evening';
    section.className = 'fade-in hidden';
    container.appendChild(section);
  }
  bindPhotoViewerEvents();
  render(
    h(EveningView, {
      onOpenPhoto: openEveningPhoto,
      onRegisterRefresh: (fn) => {
        refreshEvening = fn;
      },
    }),
    section
  );
}

export async function activateEvening() {
  if (refreshEvening) await refreshEvening();
}
