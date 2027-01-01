export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/DM5';

export function walkDm5(deck, en, vi, rows) {
  if (!/^dm5-\d\d-\d+$/.test(deck) || !rows.length) throw new Error(deck);
  const code = deck.toUpperCase().replace(/^DM5-0?(\d+)-/, 'DM5 $1.');
  const body = rows.map(([n, title, english, vietnamese], i) => {
    if (n !== i + 1 || !english || !vietnamese) throw new Error(`${deck} slide ${i + 1}`);
    const src = `${CDN_ROOT}/v1/${deck}/${String(n).padStart(3, '0')}.webp`;
    const label = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
    return `<div class="anh-slide"><img src="${src}" alt="${code} slide ${n}: ${label}" loading="lazy" width="1280" height="720" />` +
      `<p class="chu-thich">📑 <strong>${code}</strong> · slide ${n}/${rows.length} — ${label}</p></div>
<div class="ml-en giang">${english}</div>
<div class="ml-vi giang">${vietnamese}</div>`;
  });
  return [
    `<div class="ml-en"><h2>📑 Slides — ${en}</h2></div>`,
    `<div class="ml-vi"><h2>📑 Học theo slide — ${vi}</h2></div>`,
    ...body,
    '<div class="ml-en"><h2>📖 Full written lesson</h2></div>',
    '<div class="ml-vi"><h2>📖 Bài đọc chi tiết</h2></div>',
  ].join('\n');
}
