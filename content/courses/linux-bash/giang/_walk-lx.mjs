import { img } from '../_slides.mjs';

// Both narrations accompany the same English image.
export function walkLx(deck, en, vi, rows) {
  const code = deck.toUpperCase().replace(/^LX-(\d+)-/, 'LX $1.');
  const body = rows.map(([n, title, english, vietnamese], i) => {
    if (n !== i + 1 || !english || !vietnamese) throw Error(deck + ' ' + n);
    const label = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
    return `<div class="anh-slide"><img src="${img(deck, n)}" alt="${code} slide ${n}: ${label}" loading="lazy" width="1280" height="720" />` +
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
