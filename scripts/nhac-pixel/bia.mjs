/** Bìa pixel cho bài chưa có bìa: 9 loại × 3 bảng màu, khung 44×44 đơn vị. k = 1 cho danh sách, k = 3 cho đĩa than và thẻ playlist. */
import { Cat, DaGiac, E, Gop, Hop, Tranh, V, Vong } from './may-ve.mjs';
export const CAC_LOAI = ['den', 'sen', 'dan', 'pho', 'nui', 'remix', 'lofi', 'piano', 'bien'];
const S = 44, nen = (t, mau, muot = 0.22, y0 = 0, h = S) => t.khoi(Hop(0, y0, S, h, (x, y) => (y - y0) / h), mau, { vien: null, nguong: mau.slice(1).map((_, i) => (i + 1) / mau.length), muot });
const ngau = (h) => () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sao = (t, n, hat, h = 24, c = '#f3f0ff') => { const r = ngau(hat); for (let i = 0; i < n; i++) { const x = r() * S, y = r() * h; t.khoi(E(x, y, 0.62, 0.62), [c], { vien: null, nguong: [] }); if (r() > 0.8) t.khoi(Gop(E(x, y, 1.9, 0.5), E(x, y, 0.5, 1.9)), [c], { vien: null, nguong: [] }); } };
const n0 = { vien: null };
const VE = {
  den(t, v) {
    nen(t, [['#16224a', '#22356b', '#3a4f8c', '#7a6aa0'], ['#123c44', '#1b5a5c', '#2f8076', '#79b08a'], ['#3a1a44', '#5e2a5c', '#924468', '#d97a6c']][v]);
    const r = ngau(v + 5); for (let i = 0; i < 7; i++) t.khoi(E(r() * S, 6 + r() * 34, 1.4 + r() * 1.6, 1.4 + r() * 1.6), ['#ffd98a55', '#ffe7b066'].map((c) => c.slice(0, 7)).map((c) => c), n0);
    const M = [[['#8e1f2f', '#cf3a3f', '#f06a55', '#ffab7a'], '#4d1023'], [['#b06a10', '#e59a22', '#ffc548', '#ffe695'], '#5c3208'], [['#2a5f9a', '#4690cf', '#7ac0ee', '#c4e8ff'], '#14305a']];
    const long = (x, y, rx, ry, [m, vi]) => { t.khoi(V(x, 0, x, y - ry, 0.55), ['#2a1c22'], { ...n0, nguong: [] }).khoi(E(x, y, rx + 3, ry + 3), ['#ffcf7a'].map(() => '#ffcf7a'), { vien: null, nguong: [2] }); };
    const ve = (x, y, rx, ry, [m, vi]) => { t.khoi(V(x, -2, x, y - ry, 0.6), ['#2a1c22'], { ...n0, nguong: [] }).khoi(V(x, y + ry, x, y + ry + 6, 0.9, 0.5), ['#e8b23c', '#ffd98a'], n0).khoi(E(x, y, rx, ry, 2.3), m, { vien: null, tach: vi }); t.moi((a, b, q) => { const u = (a - x) / rx, w = (b - y) / ry; if (u * u + w * w >= 0.94) return; const c = Math.sqrt(1 - w * w); for (const g of [-0.62, -0.22, 0.22, 0.62]) if (Math.abs(u - g * c) < 0.3 / rx) t.p[q] = m[0]; }); t.khoi(E(x, y - ry + 0.4, rx * 0.5, 1.7, 5), ['#6b3a1c', '#a8682f', '#e0a050'], { vien: null, tach: vi }).khoi(E(x, y + ry - 0.4, rx * 0.5, 1.7, 5), ['#6b3a1c', '#a8682f', '#e0a050'], { vien: null, tach: vi }); };
    ve(36, 13, 5.4, 5, M[(v + 1) % 3]); ve(6.5, 17, 4.8, 4.4, M[(v + 2) % 3]); ve(21, 22, 11.5, 10.2, M[v]); void long;
  },
  sen(t, v) {
    nen(t, [['#bfe0d2', '#8cc3b4', '#4f988f', '#2c6f72'], ['#27365f', '#2b4a74', '#266378', '#1c5566'], ['#f8dcb0', '#f0b894', '#b98a8e', '#5f7f8c']][v], 0.2);
    const la = [['#1d5a4a', '#2f7f5e', '#54a878', '#8fd39a'], ['#123f45', '#1f6660', '#3a917d', '#74c4a2'], ['#2f5a4a', '#4a805c', '#74aa72', '#aed692']][v];
    t.khoi(E(8, 34, 12, 4.4), la, n0).khoi(E(36, 37, 13, 5), la, n0).khoi(E(21, 41, 11, 3.6), la, n0).khoi(V(22, 30, 21, 40, 1), [la[1]], { ...n0, nguong: [] });
    const c = [['#c23a6a', '#ea6b92', '#ffa3ba', '#ffdbe4'], ['#b65aa8', '#e08ad0', '#ffbfe8', '#ffe9fa'], ['#d0483f', '#f27a62', '#ffb197', '#ffe2d2']][v], vi = '#7a1f47';
    for (const [a, r, ry, y] of [[-1.15, 4.2, 12, 29], [1.15, 4.2, 12, 29], [-0.62, 4.8, 13, 28], [0.62, 4.8, 13, 28], [0, 5.4, 14, 27]]) t.khoi(E(22 + Math.sin(a) * 9.5, y - Math.cos(a) * 9.5, r, ry * 0.82, 1.75, a), c, { vien: null, tach: vi });
    for (const s of [-1, 1]) t.khoi(E(22 + s * 5.4, 26, 3.8, 7.6, 1.8, s * 0.42), c, { vien: null, tach: vi }); t.khoi(E(22, 27.4, 4, 5.6, 1.8), c, { vien: null, tach: vi });
    t.khoi(Hop(3, 39.4, 9, 0.9), ['#ffffff'], { ...n0, nguong: [] }).khoi(Hop(30, 32.2, 7, 0.8), ['#ffffff'], { ...n0, nguong: [] });
  },
  dan(t, v) {
    nen(t, [['#4d7d78', '#3f6b6c', '#2f5560'], ['#c9d9e6', '#a9c2d8', '#7fa0c0'], ['#4a3560', '#5f4474', '#80588a']][v], 0.18);
    t.khoi(Hop(0, 36, S, 8, (x, y) => (y < 37 ? 0.9 : 0.4)), ['#4a2d22', '#6d4331', '#9a6644'], n0);
    const g = [['#8a4a18', '#c2762a', '#eba548', '#ffd68a'], ['#7a2a22', '#b0483a', '#db7355', '#ffad84'], ['#a8641c', '#dc9634', '#f8c25c', '#ffe5a0']][v], vi = '#3a1c10', xo = 0.5, dx = (a, b) => [22 + a * Math.cos(xo) - b * Math.sin(xo), 25 + a * Math.sin(xo) + b * Math.cos(xo)];
    const [ax, ay] = dx(0, 6), [bx, by] = dx(0, -5), [c1, d1] = dx(0, -8), [c2, d2] = dx(0, -25), [hx, hy] = dx(0, -26);
    t.khoi(Gop(E(ax, ay, 11, 9.4, 2, xo), E(bx, by, 8, 7, 2, xo), V(ax, ay, bx, by, 6.4)), g, { vien: null, tach: vi });
    t.khoi(V(c1, d1, c2, d2, 1.9), ['#2c1812', '#4a2c20', '#6d4633'], { vien: null, tach: vi }).khoi(E(hx, hy, 2.8, 4.2, 4, xo), ['#2c1812', '#5a3826', '#84583c'], { vien: null, tach: vi });
    const [ox, oy] = dx(0, 0.4); t.khoi(E(ox, oy, 3.8, 3.8), ['#f6d9a0'], { ...n0, nguong: [] }).khoi(E(ox, oy, 2.9, 2.9), ['#1c0f0c', '#2c1812'], n0); const [p1, q1] = dx(-4, 9.4), [p2, q2] = dx(4, 9.4); t.khoi(V(p1, q1, p2, q2, 1.1), ['#2c1812', '#4a2c20'], n0);
    for (const o of [-1, 0, 1]) { const [u1, w1] = dx(o * 1.05, 9), [u2, w2] = dx(o * 0.8, -24); t.khoi(V(u1, w1, u2, w2, 0.34), ['#f3ead8'], { ...n0, nguong: [] }); }
  },
  pho(t, v) {
    const m = [[['#141b3f', '#22306a', '#40508f', '#8a7fb8'], '#0d1128', '#1b2350', '#ffd977'], [['#3a2352', '#7a3a68', '#d8697a', '#ffb98a'], '#1f1436', '#3c2456', '#ffe39a'], [['#0f3340', '#17525c', '#2c7d7c', '#8cc6a4'], '#0a1e2a', '#123846', '#ffe08a']][v];
    nen(t, m[0]); if (v !== 1) sao(t, 11, 4 + v, 20); t.khoi(E(33, 10, 5.4, 5.4), ['#e8d9b0', '#fff0c8', '#fffbea'], n0); if (v !== 1) t.khoi(E(31.4, 9.4, 1, 1), ['#dcc795'], { ...n0, nguong: [] }).khoi(E(35, 12, 0.8, 0.8), ['#dcc795'], { ...n0, nguong: [] });
    const r = ngau(31 + v); let x = -1; while (x < S) { const w = 5 + r() * 4, h = 14 + r() * 9; t.khoi(Hop(x, S - h, w, h), [m[2]], { ...n0, nguong: [] }); x += w; }
    x = -2; while (x < S) { const w = 6 + Math.floor(r() * 4), h = 9 + Math.floor(r() * 16); t.khoi(Hop(x, S - h, w - 0.4, h), [m[1]], { ...n0, nguong: [] }).khoi(Hop(x, S - h, 0.7, h), [m[2]], { ...n0, nguong: [] }); if (r() > 0.6) t.khoi(V(x + w / 2, S - h - 4, x + w / 2, S - h, 0.4), [m[1]], { ...n0, nguong: [] }).khoi(E(x + w / 2, S - h - 4, 0.8, 0.8), ['#ff7a6b'], { ...n0, nguong: [] }); for (let j = S - h + 2; j < S - 1; j += 2.6) for (let i = 1.4; i < w - 1.6; i += 2) if (r() > 0.42) t.khoi(Hop(x + i, j, 1.05, 1.3), [r() > 0.8 ? '#fff6d6' : m[3]], { ...n0, nguong: [] }); x += w; }
  },
  nui(t, v) {
    const m = [[['#f7e6cf', '#f3cdb2', '#e6a994', '#cfe0da'], '#e2574c', ['#7fa8a4', '#a9c8c0'], ['#3f7274', '#5f9490'], '#1f4249'], [['#14213f', '#20345f', '#38538a', '#7f93bd'], '#fff1c6', ['#3f5a90', '#5f7db4'], ['#25396a', '#3a5488'], '#101a34'], [['#e8eef0', '#cfdee4', '#aac6d0', '#dcdfe0'], '#f0a24c', ['#8b9fb8', '#b3c3d3'], ['#4f6884', '#718aa3'], '#25374c']][v];
    nen(t, m[0]); if (v === 1) sao(t, 9, 7, 16); t.khoi(E(13, 11, 5.6, 5.6), [m[1]], { ...n0, nguong: [] });
    const doi = (y, bd, a, ph) => (px, py) => py > y - bd * Math.abs(Math.sin(px * a + ph)) ** 0.8; const may = (cx, cy, rx) => t.khoi(Gop(E(cx, cy, rx, 1.5), E(cx - rx * 0.3, cy - 1, rx * 0.4, 1.6), E(cx + rx * 0.35, cy - 0.7, rx * 0.34, 1.3)), [m[0][3], '#ffffff'], n0);
    t.khoi(Cat(Hop(0, 0, S, S, (x) => (Math.sin(x * 0.115 + 0.5) * Math.cos(x * 0.115 + 0.5) > 0 ? 0.9 : 0.2)), doi(33, 18, 0.115, 0.5)), m[2], n0); may(12, 27, 11); may(38, 25, 9);
    t.khoi(Cat(Hop(0, 0, S, S, (x) => (Math.sin(x * 0.16 + 2.2) * Math.cos(x * 0.16 + 2.2) > 0 ? 0.9 : 0.2)), doi(40, 12, 0.16, 2.2)), m[3], n0); may(30, 34, 12);
    const c = m[4], px = 33; t.khoi(E(20, 48, 30, 10), [c], { ...n0, nguong: [] }); for (let i = 0; i < 3; i++) { const y = 36 - i * 5, w = 7 - i * 1.6; t.khoi(Hop(px - w * 0.55, y - 3, w * 1.1, 4), [c], { ...n0, nguong: [] }).khoi(DaGiac([[px - w - 1, y - 2], [px - w * 0.5, y - 5], [px + w * 0.5, y - 5], [px + w + 1, y - 2], [px + w, y - 1.4], [px - w, y - 1.4]]), [c], { ...n0, nguong: [] }); } t.khoi(V(px, 18, px, 24, 0.5), [c], { ...n0, nguong: [] }).khoi(Hop(px - 0.9, 34.6, 1.8, 2.4), ['#ffd977'], { ...n0, nguong: [] });
  },
  remix(t, v) {
    const m = [['#ff6b57', '#4fd1c5'], ['#ffc548', '#ff7fae'], ['#8be36b', '#6fb7ff']][v]; nen(t, [['#2b2f45', '#20243a', '#171a2b'], ['#382a4e', '#2b2040', '#1d162e'], ['#1f3a3e', '#182d33', '#101f26']][v], 0.15);
    t.khoi(E(22, 23, 20, 17.5, 9), ['#2c3048', '#434a68', '#5f688c', '#8d97bd'], { vien: null, nguong: [0.1, 0.5, 0.93] });
    t.khoi(E(18, 23, 13.4, 13.4), ['#0d0e16', '#171925'], { vien: null, nguong: [0.6], tach: '#0b0c14' }); t.moi((x, y, q) => { const d = Math.hypot(x - 18, y - 23), a = Math.atan2(y - 23, x - 18), s = Math.abs(Math.cos(a + 0.9)) > 0.93; if (d > 5.6 && d < 12.8) { const r = Math.abs((d % 2.2) - 1.1) < 0.42; if (r) t.p[q] = s ? '#9aa3cc' : '#2b2f45'; else if (s) t.p[q] = '#4a5072'; } });
    t.khoi(E(18, 23, 4.7, 4.7), [m[0]].flatMap((c) => [c, '#ffffff']), { vien: null, nguong: [0.97] }).khoi(E(18, 23, 1, 1), ['#12131c'], { ...n0, nguong: [] });
    t.khoi(E(36, 12, 2.8, 2.8), ['#5f688c', '#aab3d4', '#eef1ff'], { vien: null, tach: '#20243a' }).khoi(V(36, 12, 35, 24, 0.9), ['#8d97bd', '#dfe4fa'], { vien: null, tach: '#20243a' }).khoi(V(35, 24, 27.6, 29, 0.9), ['#8d97bd', '#dfe4fa'], { vien: null, tach: '#20243a' }).khoi(E(27, 29.6, 2, 1.5, 3, -0.6), [m[1]], { ...n0, nguong: [] });
    t.khoi(V(36, 28, 36, 36, 0.8), ['#171a2b'], { ...n0, nguong: [] }).khoi(E(36, 31, 2.4, 1.4, 5), ['#aab3d4', '#ffffff'], n0); const r = ngau(9 + v); for (let i = 0; i < 9; i++) { const h = 1 + r() * 3.4; t.khoi(Hop(3 + i * 4.4, 4.6 - h, 2.6, h), [m[i % 2]], { ...n0, nguong: [] }); }
  },
  lofi(t, v) {
    const m = [[['#6fa08e', '#4f8478', '#3a6a66'], ['#d9b98a', '#f0dcb4', '#fdf2d8'], '#e07a4a', '#7a4a34'], [['#8a74b0', '#6d5a96', '#523f78'], ['#d9b0c4', '#f3d5e0', '#ffeef4'], '#e26a92', '#5e3a5c'], [['#f2c56a', '#e0a448', '#c4823a'], ['#a9c4d6', '#d3e4ee', '#f2f9fd'], '#3f86ad', '#2f4f66']][v]; nen(t, m[0], 0.18);
    t.khoi(E(23, 25.5, 19, 13.4, 9), ['#2a2233'], { ...n0, nguong: [2] }).khoi(E(22, 23, 19, 13, 9), m[1], { vien: null, tach: m[3], nguong: [0.2, 0.7] });
    t.khoi(E(22, 18.6, 15.4, 6.2, 9), [m[2]], { ...n0, nguong: [] }).khoi(E(22, 17.6, 13.4, 3, 9), ['#fffaf0'], { ...n0, nguong: [] }).khoi(Hop(11, 16.4, 13, 0.9), [m[3]], { ...n0, nguong: [] }).khoi(Hop(11, 18.4, 8, 0.8), ['#c9b8a8'], { ...n0, nguong: [] });
    t.khoi(E(22, 27.4, 11, 4, 6), ['#1d1a26', '#2c2838', '#443f55'], { vien: null, tach: m[3], nguong: [0.3, 0.9] }); for (const s of [-1, 1]) { const x = 22 + s * 6.4; t.khoi(E(x, 27.4, 2.9, 2.9), ['#b9bccb', '#e4e6ef', '#ffffff'], n0).khoi(E(x, 27.4, 1.3, 1.3), ['#1d1a26'], { ...n0, nguong: [] }); for (let i = 0; i < 6; i++) t.khoi(E(x + Math.cos(i * 1.047) * 2.1, 27.4 + Math.sin(i * 1.047) * 2.1, 0.42, 0.42), ['#1d1a26'], { ...n0, nguong: [] }); } t.khoi(Hop(19.6, 25.4, 4.8, 4), ['#6d4331', '#8a5a40'], { ...n0, nguong: [0.5] });
    t.khoi(DaGiac([[12, 36], [14, 32.6], [30, 32.6], [32, 36]], 0.6), m[1], { vien: null, tach: m[3] }); for (const [x, y] of [[5, 12], [39, 12], [5, 34], [39, 34]]) t.khoi(E(x, y, 0.8, 0.8), [m[3]], { ...n0, nguong: [] });
  },
  piano(t, v) {
    nen(t, [['#1c2546', '#2a3560', '#43508a', '#7b6fa0'], ['#5a2a38', '#7c3a45', '#a85a56', '#dc9270'], ['#dfe9ea', '#bfd3d8', '#93b2bf', '#7296a8']][v]);
    if (v !== 2) t.khoi(E(33.5, 11, 9, 9), ['#ffcf7a', '#ffcf7a'], { vien: null, nguong: [2] }); if (v !== 2) t.moi((x, y, q) => { const d = Math.hypot(x - 33.5, y - 10); if (d < 9.5) { const a = [['#5a5580', '#8a7a8c', '#c9a880'], ['#c07a60', '#e09a6a', '#f6c080']][v]; t.p[q] = a[d < 3.6 ? 2 : d < 6.4 ? 1 : 0]; } });
    t.khoi(V(33.5, 15, 33.5, 23, 2.4), ['#cfc0b0', '#efe4d4', '#ffffff'], n0).khoi(V(33.5, 12.6, 33.5, 14, 0.4), ['#3a2a22'], { ...n0, nguong: [] }).khoi(E(33.5, 9.4, 1.9, 3.6, 1.7), ['#ff8a3a', '#ffb548', '#fff0b0'], n0);
    t.khoi(Hop(0, 22, S, 4.4, (x, y) => (y < 22.9 ? 0.95 : 0.3)), ['#15151f', '#4d5068'], n0).khoi(Hop(0, 26.4, S, 18, (x, y) => (y > 41 ? 0.2 : y > 28 ? 0.9 : 0.5)), ['#b9b3c6', '#dcd8e4', '#fbf9f6'], { ...n0, nguong: [0.35, 0.72] });
    for (let i = 0; i <= 7; i++) t.khoi(Hop(i * 6.3 - 0.4, 26.4, 0.75, 18), ['#8f88a3'], { ...n0, nguong: [] }); for (const i of [1, 2, 4, 5, 6]) t.khoi(E(i * 6.3, 31, 1.95, 6.4, 12), ['#12121b', '#1d1e2b'], { vien: null, nguong: [2] }).khoi(Hop(i * 6.3 - 1.1, 26.4, 0.8, 8.4), ['#4d5068'], { ...n0, nguong: [] }).khoi(Hop(i * 6.3 - 1.6, 35, 3.2, 1.4), ['#34364a'], { ...n0, nguong: [] });
    const c = v === 2 ? '#24455a' : '#ffffff'; t.khoi(E(8, 16.4, 2.7, 2, 2, -0.35), [c], { ...n0, nguong: [] }).khoi(E(17, 14.4, 2.7, 2, 2, -0.35), [c], { ...n0, nguong: [] }).khoi(V(10.2, 16, 10.2, 7, 0.55), [c], { ...n0, nguong: [] }).khoi(V(19.2, 14, 19.2, 5, 0.55), [c], { ...n0, nguong: [] }).khoi(V(10.2, 7, 19.2, 5, 1), [c], { ...n0, nguong: [] });
  },
  bien(t, v) {
    const m = [[['#5a4a8a', '#c2688a', '#ff9d78', '#ffd68c'], ['#ffd977', '#fff0b8', '#fffbe8'], ['#1f3f6b', '#2f6488', '#4f8fa4'], '#ffd9a0'], [['#5fb4dc', '#8ed0ea', '#bfe6f2', '#eef8f4'], ['#fff0b0', '#fffbe0', '#ffffff'], ['#14688a', '#2490ac', '#52bcc8'], '#ffffff'], [['#0f1838', '#1a2858', '#2c4280', '#5a6aa8'], ['#e8dcb4', '#fff3cc', '#fffdf0'], ['#101f48', '#1c3668', '#345a90'], '#fff3cc']][v];
    nen(t, m[0], 0.22, 0, 25); if (v === 2) sao(t, 10, 13, 16); t.khoi(E(21, v === 1 ? 10 : 18, 7, 7), m[1], n0); if (v === 1) t.khoi(Gop(E(34, 8, 6, 2.2), E(32, 6.4, 3, 2.6), E(36, 6.8, 2.6, 2)), ['#dcecf4', '#ffffff'], n0);
    t.khoi(Hop(0, 24, S, 20, (x, y) => 1 - (y - 24) / 20), m[2], { ...n0, nguong: [0.34, 0.7], muot: 0.22 }); for (let i = 0; i < 7; i++) { const y = 25.4 + i * 2.6, w = 6.4 - i * 0.55; t.khoi(E(21 + (i % 2 ? 1.4 : -1.2), y, w, 0.62, 4), [m[3]], { ...n0, nguong: [] }); }
    const r = ngau(17 + v); for (let i = 0; i < 8; i++) t.khoi(E(r() * S, 27 + r() * 15, 2 + r() * 2, 0.45, 4), [m[2][2]], { ...n0, nguong: [] });
    const x = 34, y = 28; t.khoi(DaGiac([[x - 7, y], [x + 7, y], [x + 4.6, y + 3.6], [x - 4.6, y + 3.6]], (a, b) => (b < y + 1.1 ? 0.95 : 0.4)), ['#6b2f2a', '#a8503c', '#f0c08a'], { ...n0, nguong: [0.35, 0.8] }).khoi(V(x, y, x, y - 14, 0.5), ['#5a3a2c'], { ...n0, nguong: [] }).khoi(DaGiac([[x + 0.9, y - 13.6], [x + 7.4, y - 1.4], [x + 0.9, y - 1.4]], (a) => (a > x + 4 ? 0.3 : 0.9)), ['#e2d6cc', '#ffffff'], n0).khoi(DaGiac([[x - 0.9, y - 11.4], [x - 5.6, y - 1.4], [x - 0.9, y - 1.4]], 0.6), ['#e2574c', '#f6806a'], n0).khoi(E(x, y + 4.6, 6, 0.6, 4), [m[2][0]], { ...n0, nguong: [] });
  },
};
export function bia(loai, v = 0, k = 1) { const t = new Tranh(S, S, k); VE[loai](t, v); return t; }
export { Vong };
