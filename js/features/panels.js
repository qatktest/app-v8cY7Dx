// ヘッダーのボタンで「絞り込み」「バックアップ」パネルを開閉する
import { $ } from '../lib/dom.js';

export function init() {
  document.querySelectorAll('[data-panel]').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = $(button.dataset.panel);
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) panel.scrollIntoView({ block: 'center' });
    });
  });
}
