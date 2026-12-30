// khung-a.mjs — khuôn gọn của phần A: một tệp bài sinh ra kịch bản + cảnh + slide (xem sinh.mjs). Hình dùng khuon.mjs + chung-win.mjs như 7 bài đã duyệt.
export * from './khuon.mjs'; export { b, md, MA, mini, khung, phim, cau3, tom4 } from './chung-win.mjs';
import { M, T, hop, bt, tron, so, nv, ten, noi, trang, bia as biaGoc, nen } from './khuon.mjs';
import { b, md, MA, khung, dong } from './chung-win.mjs';
const MAU = { x: MA.xanh, m: MA.mo, c: MA.cam, l: MA.lam, v: MA.vang, d: MA.do, t: MA.tim, w: MA.trang };
/** một dòng mã: «v:chữ» = màu, «v#ten:chữ» = màu + chỗ gạch chân; dòng "$ " là lệnh */
const tach = (s) => { const R = []; let mac = MA.trang; if (s.startsWith('$ ')) { R.push(['$ ', MA.mo]); s = s.slice(2); mac = MA.vang; } else if (s.startsWith('# ')) mac = MA.mo;
  for (const p of s.split(/(«[^»]*»)/)) { if (!p) continue; const m = /^«(\w)(?:#(\w+))?:([\s\S]*)»$/.exec(p); R.push(m ? [m[3], MAU[m[1]] ?? mac, m[2]] : [p, mac]); } return R; };
export const dai = (s) => s.replace(/«\w(?:#\w+)?:([^»]*)»/g, '$1').length;
/** dòng rời: ln(x, y, 'chữ', cỡ, rộng tối đa) */
export const ln = (x, y, s, c = 44, w = 0) => dong(x, y, tach(s), w ? Math.min(c, w / (dai(s) * 0.602)) : c);
/** cửa sổ lệnh: term(x,y,w,h,'tên',màu,[dòng | {b:lớp, s:dòng}],{c,cach}) — cỡ chữ tự vừa bề rộng */
export const term = (x, y, w, h, t, m, D, { c = 46, cach = 74 } = {}) => { const L = D.map((d) => (typeof d === 'string' ? { s: d } : d)), cc = Math.min(c, (w - 64) / (Math.max(1, ...L.map((l) => dai(l.s))) * 0.602)), k = Math.min(cach, (h - 66 - 24) / L.length), y0 = y + 66 + (h - 66 - k * L.length) / 2;
  return khung(x, y, w, h, t, m) + L.map((l, i) => { const s = l.s ? dong(x + 34, y0 + k * (i + 0.5), tach(l.s), Math.min(cc, k * 0.72)) : ''; return l.b ? b(l.b, s) : s; }).join(''); };
/** hộp có biểu tượng + chữ */
export const the1 = (x, y, w, h, m, { ic, t, p, c = 52, cp = 42, mk, co } = {}) => { const X = x + w / 2, I = co ?? Math.min(150, h * 0.4), cao = (ic ? I + 26 : 0) + (t ? c * 1.1 : 0) + (p ? cp * 1.5 : 0); let Y = y + (h - cao) / 2; const r = [hop(x, y, w, h, { n: nen(m), v: m, day: 7, r: 32 })];
  if (ic) { r.push(bt(ic, X, Y + I / 2, I, m)); Y += I + 26; } if (t) { const s = T(X, Y + c * 0.55, t, { c, m, w: w - 50, d: 1, giua: true }); r.push(mk ? md(mk, s) : s); Y += c * 1.1; } if (p) r.push(T(X, Y + cp * 0.75, p, { c: cp, w: w - 50, d: 1, giua: true })); return r.join(''); };
/** khung mờ có sẵn từ lớp 0, để màn hình không trống lúc lời chưa tới */
export const bong = (x, y, w, h, n = '?') => `${hop(x, y, w, h, { n: '#fafafa', v: '#dedede', day: 4, r: 30 })}${bt(typeof n === 'number' || n === '?' ? 'ellipsis' : n, x + w / 2, y + h / 2, Math.min(130, h * 0.55), '#d6d6d6')}`;
/** thẻ ngang: icon trái, chữ, chữ nhỏ bên phải. hang([[ic, t, p, màu],…], { tu: lớp đầu, y, cao, x, w }) */
export const hang = (D, { tu = 0, y = 225, cao = 720, x = 90, w = 1740, c = 54, cp = 44, so: danh = false, wt } = {}) => { const k = cao / D.length, h = k - 22; return (tu ? D.map((_, i) => bong(x, y + i * k, w, h, i + 1)).join('') : '') + D.map(([ic, t, p, m, mk], i) => { const Y = y + i * k, r = Math.min(58, h * 0.36), Wt = p ? (wt ?? (w - 200) * 0.45) : w - 220; return b(tu + i, `${hop(x, Y, w, h, { n: nen(m), v: m, day: 6, r: 28 })}${danh ? so(i + 1, x + 95, Y + h / 2, r, m) : tron(ic, x + 95, Y + h / 2, r, m)}${((s) => (mk ? md(mk, s) : s))(T(x + 190, Y + h / 2, t, { c, a: 'start', m, w: Wt, d: 1, giua: true }))}${p ? T(x + w - 45, Y + h / 2, p, { c: cp, a: 'end', w: w - 250 - Wt, d: 2, giua: true }) : ''}`); }).join(''); };
/** 2–4 cột: cot([[ic, t, p, màu, mk],…], { tu, y, cao, noi: true = có mũi tên nối }) */
export const cot = (D, { tu = 0, y = 230, cao = 480, muiten = false, c = 54, cp = 42 } = {}) => { const n = D.length, k = muiten ? 80 : 40, w = (1740 - k * (n - 1)) / n; return (tu ? D.map((d, i) => bong(90 + i * (w + k), y, w, cao, d[0])).join('') : '') + D.map(([ic, t, p, m, mk], i) => { const x = 90 + i * (w + k); return b(tu + i, `${muiten && i ? ten(x - k + 8, y + cao / 2, x - 8, y + cao / 2, { m: M.nau, day: 13 }) : ''}${the1(x, y, w, cao, m, { ic, t, p, mk, c, cp })}`); }).join(''); };
export const banner = (y, h, ic, s, m, { x = 90, w = 1740, c = 52, mk } = {}) => { const t = T(x + h + 30, y + h / 2, s, { c, a: 'start', w: w - h - 60, d: 1, m, giua: true }); return `${hop(x, y, w, h, { n: nen(m), v: m, day: 7, r: 30 })}${bt(ic, x + h / 2 + 10, y + h / 2, h * 0.56, m)}${mk ? md(mk, t) : t}`; };
export const bia = (t, sub, svg) => ({ bia: [t, sub, svg] });
/** canh('id', 'Tên trên thanh', ['câu {1}…', 'câu|2.8'], 'Tiêu đề slide' | bia(…), svg, chặng) */
export const canh = (id, tenC, cau, t, svg, buoc) => ({ id, ten: tenC, cau, slide: t?.bia ? biaGoc(...t.bia) : trang(t, svg, buoc ? { buoc } : {}) });
/** Hỏi–đoán giữa bài: câu hỏi lớn + nhân vật, đáp án ở lớp tu */
export const doan = (q, D, ai = 'cuongmini/nghi', { tu = 1, y = 560 } = {}) => `${nv(ai, 300, 945, 470)}${noi(560, 235, 1270, q, { m: M.cam, huong: 'trai', duoi: 380, c: 58 })}${b(tu, D.map(([ic, t, m, mk], i) => { const h = Math.min(150, (945 - y) / D.length - 20), Y = y + i * (h + 20); return banner(Y, h, ic, t, m, { x: 560, w: 1270, c: 50, mk }); }).join(''))}`;
export { nen as nenA } from './khuon.mjs';
