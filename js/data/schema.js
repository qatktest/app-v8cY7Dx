// 「投稿」のデータ形式。項目を増やすときはここから
//   { id, createdAt, updatedAt, text, tags: string[], photo: dataURL|null }

export const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

// 外から読み込んだデータを検査して、正しい形に整える（不正なら null）
export function cleanEntry(e) {
  if (!e || typeof e.id !== 'string' || !Number.isFinite(e.createdAt) || typeof e.text !== 'string') return null;
  return {
    id: e.id,
    createdAt: e.createdAt,
    updatedAt: Number.isFinite(e.updatedAt) ? e.updatedAt : e.createdAt,
    text: e.text,
    tags: Array.isArray(e.tags) ? e.tags.filter((t) => typeof t === 'string' && t) : [],
    photo: typeof e.photo === 'string' && e.photo.startsWith('data:image/') ? e.photo : null,
  };
}
