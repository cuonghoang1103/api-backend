// chung-win.mjs — đồ vẽ riêng cho chương 20 (Windows): cửa sổ con mini(), khung lệnh khung(), lớp hiện dần b(n, svg).
import { M, T, g, hop, bt, nv, so, tron, noi, ten } from './khuon.mjs';
export const b = (n, s) => `<g data-b="${n}">${s}</g>`; // hiện từ trạng thái n (0 = có sẵn)
// một màu cho một shell, giữ suốt chương: cmd = cam, PowerShell = lam, bash = lục
export const K = {
  term: { t: 'Windows Terminal', m: M.nau, n: '#2b2f3a', dau: '#e9e4dc', c: '#404040' }, cmd: { t: 'cmd', m: M.cam, n: '#0c0c0c', dau: M.cam, p: 'C:\\>' },
  ps5: { t: 'PowerShell 5.1', m: M.lam, n: '#012456', dau: '#5b86ad', p: 'PS C:\\>' }, ps7: { t: 'PowerShell 7', m: M.lam, n: '#10141f', dau: M.lam, p: 'PS C:\\>' },
  git: { t: 'Git Bash', m: M.luc, n: '#141414', dau: '#5a9c74', p: '$' }, ubu: { t: 'Ubuntu', m: M.luc, n: '#300a24', dau: M.luc, p: 'an@may:~$' },
  ghi: { t: 'Notepad', m: M.xam, n: '#ffffff', dau: '#8a8a8a' }, con: { t: 'Old console', m: M.xam, n: '#0c0c0c', dau: '#8a8a8a' } };
/** cửa sổ con: mini('cmd', x, y, w, h) — thanh tên màu + dấu nhắc thật */
export const mini = (k, x, y, w, h, { ten = K[k].t, chu, c } = {}) => { const q = K[k], d = Math.min(64, h * 0.3), p = chu ?? q.p, than = h - d, cc = c ?? Math.min(46, than * 0.34);
  const trong = k === 'ghi' ? [0, 1, 2].map((i) => `<path d="M${x + 26} ${y + d + than * (0.26 + i * 0.25)} H${x + w * (0.86 - i * 0.16)}" stroke="#c9c9c9" stroke-width="9" stroke-linecap="round"/>`).join('')
    : k === 'term' ? [0, 1, 2].map((i) => hop(x + 20 + i * (w - 40) / 3, y + d + than * 0.24, (w - 40) / 3 - 12, than * 0.5, { n: [M.cam, M.lam, M.luc][i], r: 10 })).join('')
    : p ? T(x + 24, y + d + than / 2, p, { c: cc, a: 'start', mono: true, m: '#fff', giua: true, w: w - 40, d: 1 }) : `<rect x="${x + 24}" y="${y + d + than * 0.36}" width="26" height="${than * 0.3}" fill="#fff"/>`;
  return `<g data-hinh="1">${hop(x, y, w, h, { n: q.n, v: q.dau, day: 5, r: 16 })}<path d="M${x} ${y + d} V${y + 16} a16 16 0 0 1 16 -16 H${x + w - 16} a16 16 0 0 1 16 16 V${y + d} Z" fill="${q.dau}"/>${T(x + 20, y + d / 2, ten, { c: Math.min(38, d * 0.66), a: 'start', m: q.c ?? '#fff', w: w - 40, d: 1, giua: true })}${trong}</g>`; };
/** khung lệnh có thanh tên: khung(x, y, w, h, 'tên', màu, nền) */
export const khung = (x, y, w, h, t, m, n = M.toi) => `<g data-hinh="1">${hop(x, y, w, h, { n, v: m, day: 6, r: 22 })}<path d="M${x} ${y + 66} V${y + 22} a22 22 0 0 1 22 -22 H${x + w - 22} a22 22 0 0 1 22 22 V${y + 66} Z" fill="${m}"/>${T(x + 30, y + 34, t, { c: 40, a: 'start', m: '#fff', w: w - 60, d: 1, giua: true })}</g>`;
/** một dòng mã nhiều màu: dong(x, y, [['chữ', màu], …], cỡ) */
export const dong = (x, y, D, c = 40) => `<text x="${x}" y="${y + c * 0.35}" font-size="${c}" font-family="Menlo,Consolas,monospace" font-weight="700" xml:space="preserve">${D.map(([s, m = '#d5dbe8', k]) => `<tspan fill="${m}"${k ? ` data-m="${k}"` : ''}>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</tspan>`).join('')}</text>`;
/** phím bấm */
export const phim = (x, y, D) => { let X = x; return D.map((s, i) => { const w = Math.max(84, s.length * 26 + 48), r = `${hop(X, y - 42, w, 84, { n: '#fff', v: '#8a8a8a', day: 5, r: 16 })}<path d="M${X + 10} ${y + 46} H${X + w - 10}" stroke="#8a8a8a" stroke-width="7" stroke-linecap="round"/>${T(X + w / 2, y, s, { c: 42, giua: true })}${i < D.length - 1 ? T(X + w + 24, y, '+', { c: 42, m: M.nhat, giua: true }) : ''}`; X += w + 48; return r; }).join(''); };
export const chinh = (x, y, k, s, xoay) => g(x, y, k, s, xoay);
export { bt };

/** đánh dấu chỗ để bút vàng tô theo lời: ve-buoc.mjs tự đo toạ độ, ghi danhdau.json */
export const md = (k, s) => `<g data-m="${k}">${s}</g>`;
export const MA = { xanh: '#7be0a0', mo: '#7f899c', cam: '#ffb35c', lam: '#86bdf0', vang: '#ffd479', trang: '#ffffff', do: '#ff8f8f', tim: '#d98be8' };
/** câu hỏi 3 lựa chọn: hiện đáp án ở lớp 1. dung = 0..2 */
export const cau3 = (dau, y0, D, dung, ai) => `${dau}${nv(ai, 290, 945, Math.min(470, 960 - y0 - 40))}` + D.map((a, i) => { const h = Math.min(150, (945 - y0) / 3 - 22), y = y0 + i * (h + 22), m = [M.cam, M.lam, M.nau][i], w = 940;
  const ve = (mm, nn, d) => `${hop(560, y, 1270, h, { n: nn, v: mm, day: d, r: 26 })}${so('123'[i], 645, y + h / 2, 46, mm)}${T(725, y + h / 2, a, { c: 48, a: 'start', w, d: 2, giua: true, m: d > 5 ? mm : undefined })}`;
  return ve(m, '#fff', 5) + b(1, i === dung ? ve(M.luc, M.nenLuc, 9) + tron('check', 1750, y + h / 2, 46, M.luc) : `<rect x="552" y="${y - 8}" width="1286" height="${h + 16}" fill="#fff" opacity=".72"/>`); }).join('');
/** tóm tắt 4 thẻ hiện dần + bạn đồng hành nói một câu */
export const tom4 = (D, ai, cau) => D.map(([ic, h, p, m, n], i) => { const x = 90 + (i % 2) * 560, y = 230 + Math.floor(i / 2) * 365; return b(i + 1, `${hop(x, y, 530, 335, { n, v: m, day: 6, r: 32 })}${tron(ic, x + 265, y + 100, 72, m)}${T(x + 265, y + 238, h, { c: 54, m, w: 500, d: 1 })}${T(x + 265, y + 296, p, { c: 38, w: 496, d: 1 })}`); }).join('') + `${nv(ai, 1530, 945, 540)}${noi(1240, 225, 560, cau, { duoi: 1530, c: 44, m: M.cam })}`;
