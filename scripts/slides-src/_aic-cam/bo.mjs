// bo.mjs — đồ dùng chung cho mọi bài: xuất lại khung + vài hình hay dùng
export * from './khung-a.mjs';
import { M, T, hop, bt, tron, so, ten, b, md, nenA, canh as canhF } from './khung-a.mjs';
export const taoCanh = () => { const canh = []; return { canh, them: (...a) => canh.push(canhF(...a)) }; };
export const TIM = '#6b4fa0', NTIM = '#efeaf8';
/** bảng 2–3 cột có hàng hiện dần: bang2(['Cột 1','Cột 2'], [[ô, ô, màu, mk],…], { tu: lớp hàng đầu, y, cao, chia: [tỉ lệ], mono: [cột mã] }) */
export const bang2 = (H, R, { tu = 0, y = 220, cao = 720, chia = [0.42, 0.58], mono = [], c = 44, ic } = {}) => { const W = chia.map((k) => 1740 * k), X = W.map((_, i) => 90 + W.slice(0, i).reduce((p, q) => p + q, 0)), hd = H ? 84 : 0, k = (cao - hd) / R.length;
  return (H ? H.map((t, i) => `${hop(X[i] + 5, y, W[i] - 10, 72, { n: M.nau, r: 14 })}${T(X[i] + 30, y + 36, t, { c: 40, a: 'start', m: '#fff', w: W[i] - 50, d: 1, giua: true })}`).join('') : '') + R.map((r, i) => { const Y = y + hd + i * k, h = k - 14, m = r[H ? H.length : chia.length] ?? [M.cam, M.lam, M.luc, M.nau, M.do][i % 5], mk = r[(H ? H.length : chia.length) + 1];
    const than = `${hop(90, Y, 1740, h, { n: nenA(m), v: m, day: 5, r: 20 })}` + chia.map((_, j) => { const t = T(X[j] + 34, Y + h / 2, r[j], { c, a: 'start', w: W[j] - 60, d: 2, mono: mono.includes(j), m: j ? M.xam : m, giua: true }); return mk && j === (typeof mk === 'string' ? 1 : mk[1]) ? md(typeof mk === 'string' ? mk : mk[0], t) : t; }).join('');
    return tu ? hop(90, Y, 1740, h, { n: '#fafafa', v: '#e2e2e2', day: 4, r: 20 }) + b(tu + i, than) : than; }).join(''); };
/** dây trạm ngang: tram([[icon, tên, màu],…], { y, sang: [chỉ số sáng], r, noi: mũi tên }) */
export const tram = (D, { y = 380, sang = D.map((_, i) => i), r = 74, c = 38, x = 90, w = 1740 } = {}) => { const k = w / D.length, X = (i) => x + k * (i + 0.5); return D.map((d, i) => { const s = sang.includes(i), m = s ? d[2] : '#d2d2d2'; return `${i ? ten(X(i - 1) + r + 10, y, X(i) - r - 8, y, { m: s && sang.includes(i - 1) ? M.nau : '#dcdcdc', day: 9 }) : ''}${tron(d[0], X(i), y, r, m)}${T(X(i), y + r + 46, d[1], { c, w: k - 16, d: 1, m: s ? d[2] : '#b5b5b5', giua: true })}`; }).join(''); };
export const TX = (n, i, x = 90, w = 1740) => x + (w / n) * (i + 0.5);
// tramB — như tram nhưng mỗi trạm hiện dần ở bước i+1; d = [icon, chữ, màu, dấu?]
export const tramB = (D, { y = 430, r = 105, c = 50, x = 90, w = 1740, buoc = (i) => i + 1 } = {}) => { const k = w / D.length, X = (i) => x + k * (i + 0.5); return D.map((d, i) => { const s = T(X(i), y + r + 74, d[1], { c, w: k - 16, d: 2, m: d[2], giua: true }); return b(buoc(i), `${i ? ten(X(i - 1) + r + 16, y, X(i) - r - 14, y, { m: d[2], day: 12 }) : ''}${tron(d[0], X(i), y, r, d[2])}${d[3] ? md(d[3], s) : s}`); }).join(''); };
export * from './kien-truc.mjs';
