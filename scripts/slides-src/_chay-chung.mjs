/**
 * _chay-chung.mjs — khuôn slide cho khoá có mã CHẠY THẬT (Python, RAG): mã và output lấy thẳng từ bài theo id khối, nên slide không thể lệch với bài.
 * Khoá phải có _chung.mjs (xuất VIEC khi PY_CHAY=1), _cac-chuong.mjs, _ket-qua.json — xem content/courses/python/_chung.mjs.
 *   export const lamX = await taoKhoa({ goc: 'python', MD, CH, title });     MD: chữ ở bìa + chân trang (xem _fde-chung.mjs › lamHai) · CH: [[tên chương EN, VI]…]
 *   const B = lamX({ so: '0.1', chuong: 0 }, (t, en, K) => [ { t: t('EN','VI'), body: K.ma('s00-who'), g: … }, … ]);
 *   K.ma(id, { tep, dong: [từ, đến], hl: [dòng tô], sm })   mã nguồn của khối (tệp thứ nhất nếu không khai tep)
 *     to: [số dòng TRONG TỆP] ⇒ tự đổi ra dòng hiển thị (hai dòng trống liền nhau hiện thành một) · nhan: false bỏ tên tệp · boChuThich
 *   K.out(id, { dong: [từ, đến], hl })                      output thật, kể cả dòng lệnh
 *   K.chay(id, {…})                                          mã + output cạnh nhau (doc: true ⇒ trên dưới)
 *   K.so(id, /mẫu (nhóm)/)                                 một con số lấy từ output, để chữ trên slide không gõ số tay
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
const cat = (s, d) => { const l = s.replace(/\n+$/, '').split('\n'); return (d ? l.slice(d[0] - 1, d[1]) : l).join('\n'); };
const hienThi = (src, d, to) => { const L = src.replace(/\n+$/, '').split('\n'), [a, b] = d ?? [1, L.length], ra = []; let k = 0; for (let i = a; i <= b; i++) { if (!L[i - 1] && i > a && !L[i - 2]) continue; k++; if (to.includes(i)) ra.push(k); } return ra; };
const LANG = { py: 'python', js: 'javascript', mjs: 'javascript', ts: 'typescript', sql: 'sql', toml: 'ini', json: 'json', csv: 'plaintext', txt: 'plaintext' };
const tepNhan = (ten) => `<div style="font:700 17px Menlo,monospace;color:#336791;margin-bottom:-12px">${ten}</div>`;

export async function taoKhoa({ goc, MD, CH, title }) {
  process.env.PY_CHAY = '1';                       // để _chung.mjs gom nguồn của mọi khối vào VIEC
  const GOC = new URL(`../../content/courses/${goc}/`, import.meta.url);
  const { VIEC } = await import(new URL('_chung.mjs', GOC).href);
  await import(new URL('_cac-chuong.mjs', GOC).href);
  const KQ = JSON.parse(fs.readFileSync(new URL('_ket-qua.json', GOC), 'utf8'));
  const viec = new Map(VIEC.map((v) => [v.id, v]));
  const lay = (id) => { const v = viec.get(id), k = KQ[id]; if (!v || !k || k.bam !== v.bam) throw new Error(`khối ${id} không có hoặc output đã cũ`); return { v, ra: k.ra }; };
  return ({ so, chuong }, noiDung) => lamHai(MD, { so, chuong: CH[chuong] }, (t, en) => {
    const n = en ? 0 : 1;
    const K = {
      nguon: (id, tep) => { const { v } = lay(id), o = v.viec[n]; const ten = tep ?? Object.keys(o.tep ?? {})[0]; return { ten, src: o.src ?? o.tep[ten] }; },
      ma: (id, { tep, dong, hl, to, sm, nhan = true, boChuThich = false } = {}) => { const { ten, src } = K.nguon(id, tep); if (to) hl = hienThi(src, dong, to); return `<div style="display:flex;flex-direction:column;gap:16px;min-width:0">${nhan && ten ? tepNhan(ten) : ''}${G.sql(cat(src, dong).replace(/\n{3,}/g, '\n\n').split('\n').map((x) => (boChuThich ? x.replace(/(\S) {2,}#.*/, '$1') : x.length > 58 ? x.replace(/(\S) {3,}#/, '$1  #') : x)).join('\n'), { lang: LANG[(ten ?? 'x.py').split('.').pop()] ?? 'plaintext', sm, hl })}</div>`; },
      tho: (src, ten) => `<div style="display:flex;flex-direction:column;gap:16px">${tepNhan(ten)}${G.sql(src, { lang: 'plaintext' })}</div>`,
      out: (id, { dong, hl, sm = true, title: ti = title, wrap = 98 } = {}) => G.tc(cat(lay(id).ra[n], dong), { title: ti, sm, hl, wrap }),
      chay: (id, o = {}) => { const a = K.ma(id, { tep: o.tep, dong: o.dong, hl: o.hl, sm: o.sm ?? !o.doc }), b = K.out(id, { dong: o.dongOut, hl: o.hlOut, wrap: o.wrap ?? (o.doc ? 98 : 52) }); return o.doc ? a + b : two(a, b); },
      /** Một con số (nhóm 1) của output thật; không khớp là lỗi. */
      so: (id, mau) => { const m = lay(id).ra[n].match(mau); if (!m) throw new Error(`${id}: không thấy ${mau}`); return m[1]; },
      vet: (id, { hl = [], fs: co = 19, dong, ngang = false } = {}) => { const ca = JSON.parse(lay(id).ra[n]).buoc, b = dong ? ca.slice(dong[0] - 1, dong[1]) : ca; return bg([t('Step', 'Bước'), t('Line just run', 'Dòng vừa chạy'), t('Names now', 'Các tên lúc này')], b.map((x, i) => [i + 1, `<code>${G.esc(x.ma)}</code>`, Object.entries(x.bien).map(([k, v]) => `<code>${G.esc(k)} → ${G.esc(v)}</code>`).join(ngang ? ' &nbsp; ' : '<br>')]), { hl, fs: co }); },
    };
    return noiDung(t, en, K);
  });
}
