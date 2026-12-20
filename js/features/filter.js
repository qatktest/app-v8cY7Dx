// 絞り込み（期間・タグ）。条件を持ち、投稿の一覧から該当分を選ぶ
import { $, chip } from '../lib/dom.js';
import { on, emit } from '../lib/events.js';
import { dateKey } from '../lib/date.js';
import * as store from '../data/store.js';

const tags = new Set();

export const isTagSelected = (t) => tags.has(t);
export const isActive = () => !!($('fromDate').value || $('toDate').value || tags.size);

export function toggleTag(tag) {
  if (!tags.delete(tag)) tags.add(tag);
  emit('filter-changed');
}

export function describe(count) {
  return `絞り込み中：${count}件 ${[...tags].map((t) => '#' + t).join(' ')}`;
}

// 条件に合う投稿だけを返す（存在しなくなったタグ条件はここで外す）
export function apply(entries) {
  const existing = new Set(store.allTags());
  tags.forEach((t) => { if (!existing.has(t)) tags.delete(t); });
  const from = $('fromDate').value;
  const to = $('toDate').value;
  return entries.filter((e) => {
    const day = dateKey(e.createdAt);
    return (!from || day >= from) && (!to || day <= to) && [...tags].every((t) => e.tags.includes(t));
  });
}

function renderTagChips() {
  $('filterTags').replaceChildren(...store.allTags().map((t) =>
    chip(`#${t}`, tags.has(t), () => toggleTag(t))));
}

export function init() {
  ['fromDate', 'toDate'].forEach((id) => $(id).addEventListener('change', () => emit('filter-changed')));
  $('clearFilter').addEventListener('click', () => {
    $('fromDate').value = $('toDate').value = '';
    tags.clear();
    emit('filter-changed');
  });
  on('entries-changed', renderTagChips);
  on('filter-changed', renderTagChips);
}
