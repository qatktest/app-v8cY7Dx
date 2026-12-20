// 投稿の一覧表示（日ごとの見出し・もっと見る・編集/削除ボタン）
import { PAGE_SIZE } from '../config.js';
import { $, el, chip, toast } from '../lib/dom.js';
import { on, emit } from '../lib/events.js';
import { dateKey, timeText, dayText } from '../lib/date.js';
import * as store from '../data/store.js';
import * as filter from './filter.js';

let limit = PAGE_SIZE;

function entryCard(entry) {
  const card = el('article', 'entry');
  card.append(el('time', '', timeText(entry.createdAt)));
  if (entry.text) card.append(el('p', 'body', entry.text));
  if (entry.photo) {
    const img = el('img');
    img.src = entry.photo;
    img.alt = '添付写真';
    img.loading = 'lazy';
    card.append(img);
  }
  if (entry.tags.length) {
    const tags = el('div', 'chips');
    tags.append(...entry.tags.map((t) => chip(`#${t}`, filter.isTagSelected(t), () => filter.toggleTag(t))));
    card.append(tags);
  }

  const tools = el('div', 'tools');
  const edit = el('button', '', '編集');
  const del = el('button', '', '削除');
  edit.type = del.type = 'button';
  edit.addEventListener('click', () => emit('edit-request', entry));
  del.addEventListener('click', async () => {
    if (!confirm('この投稿を削除しますか？（元に戻せません）')) return;
    try {
      await store.remove(entry.id);
      toast('削除しました');
    } catch (err) {
      console.error(err);
      toast('削除できませんでした');
    }
  });
  tools.append(edit, del);
  card.append(tools);
  return card;
}

function render() {
  const list = filter.apply(store.getEntries());
  const filtering = filter.isActive();
  $('filterStatus').hidden = !filtering;
  $('filterStatus').textContent = filter.describe(list.length);

  const nodes = [];
  let lastDay = '';
  list.slice(0, limit).forEach((e) => {
    const day = dateKey(e.createdAt);
    if (day !== lastDay) {
      nodes.push(el('h3', 'day', dayText(e.createdAt)));
      lastDay = day;
    }
    nodes.push(entryCard(e));
  });
  if (!nodes.length) {
    nodes.push(el('p', 'empty', filtering ? '条件に合う投稿はありません' : '最初のひとことを書いてみましょう'));
  }
  $('timeline').replaceChildren(...nodes);
  $('moreBtn').hidden = list.length <= limit;
}

export function init() {
  $('moreBtn').addEventListener('click', () => { limit += PAGE_SIZE; render(); });
  on('entries-changed', render);
  on('filter-changed', () => { limit = PAGE_SIZE; render(); });
}
