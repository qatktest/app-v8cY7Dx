// JSONの書き出し・読み込み
import { APP_ID, BACKUP_VERSION, KEYS } from '../config.js';
import { $, el, toast } from '../lib/dom.js';
import { dateKey, timeText, dayText } from '../lib/date.js';
import { storageGet, storageSet } from '../lib/storage.js';
import { cleanEntry } from '../data/schema.js';
import * as db from '../data/db.js';
import * as store from '../data/store.js';

function showLastBackup() {
  const t = Number(storageGet(KEYS.lastBackup));
  $('lastBackup').textContent = t ? `最後の書き出し：${dayText(t)} ${timeText(t)}` : 'まだ書き出していません';
}

async function exportJson() {
  try {
    const entries = await db.getAll();
    const json = JSON.stringify({ app: APP_ID, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), entries });
    const name = `diary-backup-${dateKey(Date.now())}.json`;
    const file = new File([json], name, { type: 'application/json' });

    // スマホで対応していれば共有メニュー（ファイルやクラウドに保存）を使う
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
    } else {
      const a = el('a');
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
    storageSet(KEYS.lastBackup, String(Date.now()));
    showLastBackup();
    toast(`${entries.length}件を書き出しました`);
  } catch (err) {
    if (err.name === 'AbortError') return; // 共有をキャンセルした
    console.error(err);
    toast('書き出せませんでした');
  }
}

async function importJson(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data?.app !== APP_ID || !Array.isArray(data.entries)) throw new Error('format');
    const count = await store.merge(data.entries.map(cleanEntry).filter(Boolean));
    toast(`${count}件を読み込みました`);
  } catch (err) {
    console.error(err);
    toast('読み込めませんでした。このアプリで書き出したJSONか確認してください');
  }
}

export function init() {
  showLastBackup();
  $('exportBtn').addEventListener('click', exportJson);
  $('importBtn').addEventListener('click', () => $('importInput').click());
  $('importInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importJson(file);
  });
}
