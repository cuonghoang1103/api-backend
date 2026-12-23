/** _fde4-chung.mjs — hình dùng chung cho các deck FDE Chương 4 (tích hợp): lược đồ hai cột có mũi tên thời gian, và cắt đoạn mã. */
import { CODE } from '../../content/courses/forward-deployed-engineer/_ma.mjs';
export const V = '#336791', C = '#b85a2b', X = '#2f7d4f', T = '#7c3aed', D = '#b3261e', G = '#666666';
export const CH4 = ['Chapter 4 — Old systems', 'Chương 4 — Nối vào hệ thống cũ'];
export const c = (x) => `<code class="i">${x}</code>`;
/** Lấy đoạn mã từ dòng có chữ a tới dòng có chữ b. */
export const doan = (k, a, b) => { const L = CODE[k].split('\n'), i = L.findIndex((l) => l.includes(a)), j = L.findIndex((l, n) => n >= i && l.includes(b)); if (i < 0 || j < 0) throw new Error(`${k}: không thấy đoạn ${a} … ${b}`); const K = L.slice(i, j + 1), t = Math.min(...K.filter((l) => l.trim()).map((l) => l.search(/\S/))); return K.map((l) => l.slice(t)).join('\n'); };
/**
 * Hai cột (trái: mình, phải: bên kia) và các mũi tên theo thời gian.
 * tin: [['>'|'<'|'x<'|'o' (ghi chú bên phải)|'t' (ghi chú bên trái), chữ, màu?]] · 'x<' = câu trả lời không ai nghe.
 */
export const haiBen = (trai, phai, tin, { w = 1110, rh = 50 } = {}) => { const xa = 210, xb = w - 210, h = 74 + tin.length * rh + 10;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs>${[V, C, X, T, D, G].map((m, i) => `<marker id="hb${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`).join('')}</defs>${[[xa, trai, V], [xb, phai, C]].map(([x, t, m]) => `<rect x="${x - 190}" y="4" width="380" height="50" rx="12" fill="${m}14" stroke="${m}" stroke-width="3"/><text x="${x}" y="37" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${t}</text><line x1="${x}" y1="56" x2="${x}" y2="${h - 4}" stroke="${m}" stroke-width="3" stroke-dasharray="3 7"/>`).join('')}${tin.map(([k, t, m = V], i) => { const y = 74 + i * rh + rh * 0.62, id = [V, C, X, T, D, G].indexOf(m);
    if (k === 'o' || k === 't') { const x = k === 'o' ? xb : xa; return `<rect x="${x - 185}" y="${y - 27}" width="370" height="38" rx="9" fill="#fff" stroke="${m}" stroke-width="2.6"/><text x="${x}" y="${y - 1}" text-anchor="middle" font-size="18.5" font-weight="700" fill="${m}">${t}</text>`; }
    const p = k === '>', x1 = p ? xa + 6 : xb - 6, x2 = k === 'x<' ? xa + 190 : p ? xb - 6 : xa + 6; return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${m}" stroke-width="3.4" ${k === 'x<' ? 'stroke-dasharray="9 7"' : ''} marker-end="url(#hb${id})"/>${k === 'x<' ? `<text x="${xa + 172}" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="900" fill="${D}">✗</text>` : ''}<text x="${(xa + xb) / 2 + (k === 'x<' ? 70 : 0)}" y="${y - 9}" text-anchor="middle" font-size="19" font-weight="600" fill="#222">${t}</text>`; }).join('')}</svg>`; };
