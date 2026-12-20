// 画面部品づくりの道具
export const $ = (id) => document.getElementById(id);

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // textContent なので入力内容がHTMLとして実行されない
  return node;
}

export function chip(label, on, onClick) {
  const b = el('button', on ? 'chip on' : 'chip', label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

let toastTimer;
export function toast(message) {
  const node = $('toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 3000);
}
