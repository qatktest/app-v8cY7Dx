// 機能同士が直接呼び合わないための、小さな連絡板。
// 使っているイベント：
//   entries-changed  投稿データが読み込み/更新された
//   entry-removed    投稿が削除された（payload: id）
//   edit-request     投稿の編集が求められた（payload: entry）
//   filter-changed   絞り込み条件が変わった
const handlers = new Map();

export function on(name, fn) {
  if (!handlers.has(name)) handlers.set(name, []);
  handlers.get(name).push(fn);
}

export function emit(name, payload) {
  (handlers.get(name) || []).forEach((fn) => fn(payload));
}
