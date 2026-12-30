/** Đồ dùng chung của chương 10 trở đi: thoát ký tự, khối mã, khối kết quả, link tài liệu chính thức, thẻ sang bài khác, khung "kiểm ngày". */
export const NGAY = '30/12/2026'; export const BAN = '2.1.358';
export const e = (s) => s.replace(/^\n|\n$/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const ma = (loai, s) => `<pre><code class="language-${loai}">${e(s)}</code></pre>`;
export const ra = (s) => `<div class="out">${e(s)}</div>`;
export const D = 'https://code.claude.com/docs/en';
export const ngoai = (url, chu) => `<a href="${url}" target="_blank" rel="noopener">${chu}</a>`;
export const lk = (p, chu) => ngoai(`${D}/${p}`, chu);
export const cheo = (slug, bai, ico, ten, vi) => `<a class="link-card lien-ket-cheo" href="/courses/${slug}/learn?lessonSlug=${bai}" target="_blank" rel="noopener"><span class="lc-ico">${ico}</span><span class="lc-body"><span class="lc-title">${ten}</span><span class="lc-sub">${vi}</span></span></a>`;
export const bang = (dau, hang) => `<table><thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
/** Khung chống lỗi thời đầu bài. hang: [[bền, hay đổi]…]; congCu: dòng "kiểm với phiên bản nào", xem: lệnh tự xem phiên bản. */
export const kiem = (lang, hang, congCu = `Claude Code ${BAN}`, xem = 'claude --version') => lang === 'vi'
  ? `<div class="callout warn"><p><strong>Kiểm ngày ${NGAY} với ${congCu}.</strong> Xem phiên bản của bạn: <code>${xem}</code>.</p>${bang(['Bền lâu', 'Hay đổi, xem lại ở đây'], hang)}</div>`
  : `<div class="callout warn"><p><strong>Checked on ${NGAY} with ${congCu}.</strong> See your own version: <code>${xem}</code>.</p>${bang(['Lasts for years', 'Changes often, look again here'], hang)}</div>`;
export const hoi = (cap) => cap.map(([h, d]) => `<details><summary>${h}</summary><p>${d}</p></details>`).join('\n');
export const ds = (x) => `<ul>\n${x.map((i) => `<li>${i}</li>`).join('\n')}\n</ul>`;
export const so = (x) => `<ol>\n${x.map((i) => `<li>${i}</li>`).join('\n')}\n</ol>`;
