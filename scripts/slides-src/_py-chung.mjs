/**
 * _py-chung.mjs — khuôn slide khoá /courses/python (deck py-NN-M; 23/12/2026): khuôn hai thứ tiếng của _fde-chung.mjs + mã và output LẤY THẲNG
 * từ bài (content/courses/python, đã chạy thật bằng Python 3.15.3) theo id khối, nên slide không thể lệch với bài.
 *   const B = lamPy({ so: '0.1', chuong: 0 }, (t, en, K) => [ { t: t('EN','VI'), body: K.ma('s00-who'), g: … }, … ]);
 *   K.ma(id, { tep, dong: [từ, đến], hl: [dòng tô], sm })   mã nguồn của khối (tệp thứ nhất nếu không khai tep)
 *     to: [số dòng TRONG TỆP] ⇒ tự đổi ra dòng hiển thị (hai dòng trống liền nhau hiện thành một)
 *   K.out(id, { dong: [từ, đến], hl })                      output thật, kể cả dòng lệnh
 *   K.chay(id, {…})                                          mã + output cạnh nhau (doc: true ⇒ trên dưới)
 *   K.vet(id)                                                bảng vết chạy do Python tính
 */
import fs from 'node:fs';
import { lamHai, bg } from './_fde-chung.mjs';
import * as G from './_ts-chung.mjs';
export * from './_fde-chung.mjs';
/** Hai cột; cột nào có dòng mã dài hơn thì rộng hơn, để mã không bị cắt ở mép (đo bằng số chữ của dòng dài nhất). */
const dai = (h) => Math.max(0, ...[...h.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].flatMap((m) => m[1].replace(/<span class="ln[^>]*>|<br>|<\/div>/g, '\n').replace(/<[^>]*>/g, '').replace(/&#?\w+;/g, '#').split('\n').map((x) => x.length)));
export const two = (a, b, ti = '') => {
  const x = dai(a), y = dai(b); if (Math.max(x, y) <= 57 || ti) return `<div class="hai ${ti}">${a}${b}</div>`;
  const k = Math.min(0.66, Math.max(0.34, (x || 45) / ((x || 45) + (y || 45))));
  const nho = x + y > 114 ? `zoom:${Math.max(0.88, 114 / (x + y)).toFixed(3)};` : '';
  return `<div class="hai" style="${nho}grid-template-columns:${k.toFixed(3)}fr ${(1 - k).toFixed(3)}fr">${a}${b}</div>`;
};

process.env.PY_CHAY = '1';                       // để _chung.mjs gom nguồn của mọi khối vào VIEC
const GOC = new URL('../../content/courses/python/', import.meta.url);
const { VIEC } = await import(new URL('_chung.mjs', GOC).href);
await import(new URL('_cac-chuong.mjs', GOC).href);
const KQ = JSON.parse(fs.readFileSync(new URL('_ket-qua.json', GOC), 'utf8'));
const viec = new Map(VIEC.map((v) => [v.id, v]));
const lay = (id) => { const v = viec.get(id), k = KQ[id]; if (!v || !k || k.bam !== v.bam) throw new Error(`khối ${id} không có hoặc output đã cũ`); return { v, ra: k.ra }; };
const cat = (s, d) => { const l = s.replace(/\n+$/, '').split('\n'); return (d ? l.slice(d[0] - 1, d[1]) : l).join('\n'); };
const hienThi = (src, d, to) => { const L = src.replace(/\n+$/, '').split('\n'), [a, b] = d ?? [1, L.length], ra = []; let k = 0; for (let i = a; i <= b; i++) { if (!L[i - 1] && i > a && !L[i - 2]) continue; k++; if (to.includes(i)) ra.push(k); } return ra; };
const LANG = { py: 'python', js: 'javascript', mjs: 'javascript', toml: 'ini', json: 'json', csv: 'plaintext', txt: 'plaintext' };

const MD = {
  en: { khoa: 'Python', duong: 'courses/python', bieuTuong: '🐍', khau: 'for people who already write JavaScript' },
  vi: { khoa: 'Python', duong: 'courses/python', bieuTuong: '🐍', khau: 'cho người đã biết JavaScript' },
};
const CH = [['Section 0 — Why Python', 'Mục 0 — Vì sao Python'], ['Chapter 1 — Types and control flow', 'Chương 1 — Kiểu dữ liệu và luồng'], ['Chapter 2 — Functions and modules', 'Chương 2 — Hàm và module'],
  ['Chapter 3 — Data structures', 'Chương 3 — Cấu trúc dữ liệu'], ['Chapter 4 — Object-oriented Python', 'Chương 4 — Hướng đối tượng'], ['Chapter 5 — Errors and files', 'Chương 5 — Lỗi và tệp'], ['Chapter 6 — Modern tooling', 'Chương 6 — Công cụ hiện đại'], ['Chapter 7 — Testing with pytest', 'Chương 7 — Test với pytest'], ['Chapter 8 — Calling HTTP APIs', 'Chương 8 — Gọi HTTP API'],
  ['Chapter 9 — Async Python', 'Chương 9 — Python bất đồng bộ'], ['Chapter 10 — Data basics', 'Chương 10 — Nền dữ liệu'], ['Chapter 11 — Small data tool', 'Chương 11 — Công cụ dữ liệu nhỏ'], ['Chapter 12 — Final project', 'Chương 12 — Dự án cuối']];
const tepNhan = (ten) => `<div style="font:700 17px Menlo,monospace;color:#336791;margin-bottom:-12px">${ten}</div>`;

export const lamPy = ({ so, chuong }, noiDung) => lamHai(MD, { so, chuong: CH[chuong] }, (t, en) => {
  const n = en ? 0 : 1;
  const K = {
    nguon: (id, tep) => { const { v } = lay(id), o = v.viec[n]; const ten = tep ?? Object.keys(o.tep ?? {})[0]; return { ten, src: o.src ?? o.tep[ten] }; },
    ma: (id, { tep, dong, hl, to, sm, nhan = true, boChuThich = false } = {}) => { const { ten, src } = K.nguon(id, tep); if (to) hl = hienThi(src, dong, to); return `<div style="display:flex;flex-direction:column;gap:16px;min-width:0">${nhan && ten ? tepNhan(ten) : ''}${G.sql(cat(src, dong).replace(/\n{3,}/g, '\n\n').split('\n').map((x) => (boChuThich ? x.replace(/(\S) {2,}#.*/, '$1') : x.length > 58 ? x.replace(/(\S) {3,}#/, '$1  #') : x)).join('\n'), { lang: LANG[(ten ?? 'x.py').split('.').pop()] ?? 'plaintext', sm, hl })}</div>`; },
    tho: (src, ten) => `<div style="display:flex;flex-direction:column;gap:16px">${tepNhan(ten)}${G.sql(src, { lang: 'plaintext' })}</div>`,
    out: (id, { dong, hl, sm = true, title = 'terminal — Python 3.15.3', wrap = 98 } = {}) => G.tc(cat(lay(id).ra[n], dong), { title, sm, hl, wrap }),
    chay: (id, o = {}) => { const a = K.ma(id, { tep: o.tep, dong: o.dong, hl: o.hl, sm: o.sm ?? !o.doc }), b = K.out(id, { dong: o.dongOut, hl: o.hlOut, wrap: o.wrap ?? (o.doc ? 98 : 52) }); return o.doc ? a + b : two(a, b); },
    vet: (id, { hl = [], fs: co = 19, dong, ngang = false } = {}) => { const ca = JSON.parse(lay(id).ra[n]).buoc, b = dong ? ca.slice(dong[0] - 1, dong[1]) : ca; return bg([t('Step', 'Bước'), t('Line just run', 'Dòng vừa chạy'), t('Names now', 'Các tên lúc này')], b.map((x, i) => [i + 1, `<code>${G.esc(x.ma)}</code>`, Object.entries(x.bien).map(([k, v]) => `<code>${G.esc(k)} → ${G.esc(v)}</code>`).join(ngang ? ' &nbsp; ' : '<br>')]), { hl, fs: co }); },
  };
  return noiDung(t, en, K);
});
/** Bảng JS ↔ Python: hàng [js, py, chú ý?]; ô mã tự bọc <code>. */
export const jsPy = (t, hang, o = {}) => bg(['JavaScript', 'Python', t('Watch out', 'Để ý')], hang.map(([a, b, c = '']) => [`<code style="white-space:pre-wrap">${G.esc(a)}</code>`, `<code style="white-space:pre-wrap;color:#245077;font-weight:700">${G.esc(b)}</code>`, c]), { fs: 20, ...o });
