// IndexedDB の読み書きだけを担当。他のファイルはここ経由でしか保存しない
import { DB_NAME } from '../config.js';

const STORE = 'entries';
let dbPromise;

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      // 将来データの形を変えるときは、バージョンを上げてここに移行処理を足す
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

// トランザクションが完了してから結果を返す
async function run(mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = work(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req && req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const getAll = () => run('readonly', (s) => s.getAll());
export const put = (entry) => run('readwrite', (s) => s.put(entry));
export const putMany = (list) => run('readwrite', (s) => { list.forEach((e) => s.put(e)); });
export const remove = (id) => run('readwrite', (s) => s.delete(id));
