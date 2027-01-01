/**
 * ma-mau.mjs — thẻ "📦 Tải mã của khoá" cho mọi bài bảo người học chạy `chay/<bài>/<tệp>` (02/01/2027).
 *
 * 900 bài ở 23 khoá ghi lệnh kiểu `node chay/swarch-3-2-…/03-….ts` trong khi web chưa từng cho tải các tệp đó (WEB-159).
 * Mỗi khoá có MỘT tệp zip trên R2, giải nén ra thư mục `chay/` nên lệnh trong bài chạy đúng nguyên văn.
 * Bảng kê: content/ma-mau.json = { "<slug khoá>": { url, mb, tep, npm, bai: "<thư mục bài> <thư mục bài> …" } }.
 * (một chuỗi cách nhau bằng dấu cách: viết dạng mảng thì bộ quét bí mật nhầm "…fastapi", "…" với khoá API)
 * Bộ seed gọi `themMaMau(content, slugKhoa)` sau withSimulation, nên không tệp nội dung nào phải sửa tay.
 * Khoá hoặc thư mục bài không có trong bảng kê ⇒ trả nguyên vẹn (không hứa thứ chưa có).
 */
import fs from 'node:fs';

const TEP = new URL('../../content/ma-mau.json', import.meta.url);
let bang = null;
export const bangKeMaMau = () => (bang ??= fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, 'utf8')) : {});

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Các thư mục `chay/<bài>/` mà bài nhắc tới và có trong gói của khoá. */
export function thuMucMa(content, goi) {
  if (!content || !goi) return [];
  const co = new Set(goi.bai.split(' '));
  return [...new Set([...content.matchAll(/(?<![\w/.-])chay\/([\w][\w.-]*)/g)].map((m) => m[1]))].filter((d) => co.has(d));
}

function the(goi, bai, ng) {
  const mb = goi.mb < 1 ? '&lt; 1 MB' : `${String(goi.mb).replace('.', ng === 'vi' ? ',' : '.')} MB`;
  const thu = bai.slice(0, 2).map((b) => `<code>chay/${e(b)}</code>`).join(', ');
  const npm = !goi.npm ? '' : ng === 'vi' ? ' Lần đầu, chạy <code>npm install</code> ở thư mục đó.' : ' The first time, run <code>npm install</code> in that folder.';
  const chu = ng === 'vi'
    ? ['Mã mẫu', 'Lệnh trong bài dùng các tệp có sẵn.', `Tải gói mã của khoá rồi giải nén, bạn có thư mục <code>chay/</code>. Mở terminal ở thư mục chứa nó rồi chạy lệnh như trong bài.${npm} Mã của bài này nằm ở ${thu}.`, `Tải mã (${mb})`]
    : ['Sample code', 'The commands in this lesson use ready-made files.', `Download the course code and unzip it to get a <code>chay/</code> folder. Open a terminal in the folder that contains it, then run the commands as written.${npm} This lesson uses ${thu}.`, `Download code (${mb})`];
  return `\n<figure class="sim-card ma-mau">\n  <figcaption><span class="sim-tag">${chu[0]}</span> ${chu[1]} <span class="sim-hint">${chu[2]}</span> <a class="sim-open" href="${e(goi.url)}" download>${chu[3]} ↓</a></figcaption>\n</figure>\n`;
}

const RE_VO = /<div class="ml-(en|vi)">([\s\S]*?)<\/div>\s*(?=<div class="ml-(?:en|vi)">|$)/g;

export function themMaMau(content, slugKhoa, kho = bangKeMaMau()) {
  const goi = kho[slugKhoa];
  const bai = thuMucMa(content, goi);
  if (!bai.length || content.includes('sim-card ma-mau')) return content;
  // Một thẻ cho mỗi ngôn ngữ, ngay sau đoạn mở bài; bài không có đoạn mở thì sau <h2> đầu tiên không phải của phần slide.
  const vo = [...content.matchAll(RE_VO)].map((m) => ({ at: m.index, lang: m[1], body: m[2] }));
  const neo = (b) => b.match(/<p class="lead">[\s\S]*?<\/p>/) ?? b.match(/<h2>(?!\s*(?:📑|📖))[\s\S]*?<\/h2>/);
  const chon = new Map();
  for (const lang of ['en', 'vi']) {
    const cua = vo.filter((v) => v.lang === lang);
    const dich = cua.find((v) => /<p class="lead">/.test(v.body)) ?? cua.find((v) => neo(v.body));
    if (dich) chon.set(dich.at, neo(dich.body));
  }
  if (chon.size !== 2) return content;
  return content.replace(RE_VO, (ca, lang, body, at) => {
    const n = chon.get(at);
    if (!n) return ca;
    const cat = n.index + n[0].length;
    return `<div class="ml-${lang}">${body.slice(0, cat)}${the(goi, bai, lang)}${body.slice(cat)}</div>`;
  });
}
