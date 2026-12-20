// 投稿データの置き場。画面側はここを通して読み書きし、変化は連絡板で知らせる
import * as db from './db.js';
import { emit } from '../lib/events.js';

let entries = []; // 新しい順

export const getEntries = () => entries;

export async function load() {
  entries = (await db.getAll()).sort((a, b) => b.createdAt - a.createdAt);
  emit('entries-changed');
}

export async function save(entry) {
  await db.put(entry);
  await load();
}

export async function remove(id) {
  await db.remove(id);
  await load();
  emit('entry-removed', id);
}

// 取り込み：同じ投稿は新しいほうを残す（今あるデータは消さない）。取り込んだ件数を返す
export async function merge(list) {
  const current = new Map((await db.getAll()).map((e) => [e.id, e.updatedAt]));
  const incoming = list.filter((e) => !current.has(e.id) || e.updatedAt > current.get(e.id));
  await db.putMany(incoming);
  await load();
  return incoming.length;
}

// 過去のタグ（よく使う順）
export function allTags() {
  const count = new Map();
  entries.forEach((e) => e.tags.forEach((t) => count.set(t, (count.get(t) || 0) + 1)));
  return [...count.keys()].sort((a, b) => count.get(b) - count.get(a) || a.localeCompare(b, 'ja'));
}
