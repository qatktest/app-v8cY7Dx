// localStorage（下書きなどの軽いメモ用）。使えない環境でも落ちないようにしている
export function storageGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
export function storageSet(key, value) { try { localStorage.setItem(key, value); } catch { /* 保存できなくても続行 */ } }
