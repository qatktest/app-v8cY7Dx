const pad = (n) => String(n).padStart(2, '0');

export const dateKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const timeText = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const dayText = (t) => new Date(t).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
// <input type="datetime-local"> 用
export const inputDateTime = (t) => `${dateKey(t)}T${timeText(t)}`;
