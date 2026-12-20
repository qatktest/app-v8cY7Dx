// 投稿の入力欄：本文・タグ・写真・日時・下書き・編集
import { KEYS } from '../config.js';
import { $, chip, toast } from '../lib/dom.js';
import { on } from '../lib/events.js';
import { dateKey, inputDateTime } from '../lib/date.js';
import { storageGet, storageSet } from '../lib/storage.js';
import { newId } from '../data/schema.js';
import * as store from '../data/store.js';
import { resizePhoto } from './photo.js';

const state = {
  tags: [],
  photo: null,      // data URL
  editing: null,    // 編集中の投稿
  busy: false,
  photoLoading: false,
};

// ---------- 下書き（授乳などで中断しても消えないように） ----------
function saveDraft() {
  if (state.editing) return;
  storageSet(KEYS.draft, JSON.stringify({ text: $('text').value, tags: state.tags }));
}

function loadDraft() {
  try {
    const draft = JSON.parse(storageGet(KEYS.draft));
    $('text').value = draft?.text || '';
    state.tags = Array.isArray(draft?.tags) ? draft.tags : [];
  } catch { /* 壊れた下書きは無視 */ }
}

// ---------- 表示 ----------
function updatePostButton() {
  const empty = !$('text').value.trim() && !state.photo;
  $('postBtn').disabled = empty || state.busy || state.photoLoading;
}

function render() {
  $('selectedTags').replaceChildren(...state.tags.map((t) =>
    chip(`#${t} ×`, true, () => {
      state.tags = state.tags.filter((x) => x !== t);
      saveDraft();
      render();
    })));

  const typed = $('tagInput').value.trim().replace(/^[#＃]+/, '').toLowerCase();
  const candidates = store.allTags().filter((t) => !state.tags.includes(t) && t.toLowerCase().includes(typed));
  $('tagSuggestions').replaceChildren(...candidates.slice(0, 20).map((t) =>
    chip(`+ ${t}`, false, () => {
      $('tagInput').value = '';
      addTags(t);
    })));

  $('preview').hidden = !state.photo;
  if (state.photo) $('previewImg').src = state.photo;
  $('editingLabel').hidden = !state.editing;
  $('cancelEdit').hidden = !state.editing;
  $('postBtn').textContent = state.editing ? '更新する' : '投稿する';
  updatePostButton();
}

// ---------- タグ ----------
// 読点・カンマ・スペースで区切って、まとめて追加できる
function addTags(raw) {
  raw.split(/[,、，\s]+/)
    .map((t) => t.replace(/^[#＃]+/, ''))
    .filter(Boolean)
    .forEach((t) => { if (!state.tags.includes(t)) state.tags.push(t); });
  saveDraft();
  render();
}

function commitTagInput() {
  const value = $('tagInput').value;
  $('tagInput').value = '';
  addTags(value);
}

// ---------- 投稿・編集 ----------
function reset() {
  state.editing = null;
  state.tags = [];
  state.photo = null;
  $('composer').reset();
  $('dateDetails').open = false;
}

async function submit(event) {
  event.preventDefault();
  commitTagInput(); // 「追加」を押し忘れたタグも拾う
  const text = $('text').value.trim();
  if (state.busy || state.photoLoading || (!text && !state.photo)) return;
  state.busy = true;
  updatePostButton();

  const now = Date.now();
  const picked = $('dateInput').value ? new Date($('dateInput').value).getTime() : NaN;
  const entry = {
    id: state.editing ? state.editing.id : newId(),
    createdAt: Number.isFinite(picked) ? picked : (state.editing ? state.editing.createdAt : now),
    updatedAt: now,
    text,
    tags: [...state.tags],
    photo: state.photo,
  };

  try {
    const wasEditing = !!state.editing;
    await store.save(entry);
    reset();
    if (wasEditing) loadDraft(); else saveDraft();
    toast(wasEditing ? '更新しました' : '投稿しました');
  } catch (err) {
    console.error(err);
    toast('保存できませんでした。端末の空き容量を確認してください');
  } finally {
    state.busy = false;
    render();
  }
}

function startEdit(entry) {
  saveDraft();
  reset();
  state.editing = entry;
  state.tags = [...entry.tags];
  state.photo = entry.photo;
  $('text').value = entry.text;
  $('dateInput').value = inputDateTime(entry.createdAt);
  render();
  $('composer').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEdit() {
  reset();
  loadDraft();
  render();
}

// ---------- 初期化 ----------
export function init() {
  loadDraft();
  render();

  $('composer').addEventListener('submit', submit);
  $('text').addEventListener('input', () => { saveDraft(); updatePostButton(); });
  $('text').addEventListener('keydown', (e) => {
    // PCでは Ctrl+Enter で投稿
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('composer').requestSubmit(); }
  });
  $('tagInput').addEventListener('input', render);
  $('tagInput').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.isComposing && e.keyCode !== 229) commitTagInput(); // 日本語変換の確定Enterは無視
  });
  $('addTagBtn').addEventListener('click', commitTagInput);

  $('photoInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    state.photoLoading = true;
    updatePostButton();
    try {
      state.photo = await resizePhoto(file);
    } catch {
      toast('この写真は読み込めません（JPEGかPNGでお試しください）');
    } finally {
      state.photoLoading = false;
      render();
    }
  });
  $('removePhoto').addEventListener('click', () => { state.photo = null; render(); });
  $('cancelEdit').addEventListener('click', cancelEdit);

  on('edit-request', startEdit);
  on('entry-removed', (id) => { if (state.editing?.id === id) cancelEdit(); });
  on('entries-changed', render); // タグ候補を最新にする
}
