// ホーム画面に追加・オフライン起動のための設定。file:// で開いたときは使えないので何もしない
export function register() {
  navigator.storage?.persist?.().catch(() => {}); // 「データを勝手に消さないで」とブラウザに依頼
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn(err));
  }
}
