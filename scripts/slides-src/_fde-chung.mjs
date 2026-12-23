/**
 * _fde-chung.mjs — khuôn slide khoá /courses/forward-deployed-engineer (deck fde-NN-M; 23/12/2026). KHÔNG chép CSS: dùng khuôn chuẩn
 * (`_ts-chung.mjs` ← `_pg-chung.mjs`) + bộ hình của `_pr-chung.mjs`.
 *
 * MỖI DECK CÓ HAI THỨ TIẾNG TỪ MỘT NGUỒN: viết bằng t('EN', 'VI') — lamFde chạy hàm nội dung hai lượt.
 *   const B = lamFde({ so: '0.1', chuong: ['Section 0 — …', 'Mục 0 — …'] }, (t, en) => [ { t: t('…','…'), body: …, g: t('<p>EN</p>','<p>VI</p>') }, … ]);
 *   export const slides = B.en, slidesVi = B.vi, giang = B.giang;
 * Dựng: node scripts/_render-slides.mjs --deck scripts/slides-src/fde-00-8.mjs --out <dir>                 ⇒ <dir>/fde-00-8/
 *       node scripts/_render-slides.mjs --deck scripts/slides-src/fde-00-8.mjs --out <dir> --ngon-ngu vi    ⇒ <dir>/fde-00-8-vi/
 * Lời giảng (`g`) nằm ngay trong deck; `node scripts/giang-hai-tieng.mjs` SINH content/courses/forward-deployed-engineer/giang/<deck>.mjs từ đó.
 * Số liệu Cò Trắng lấy từ content/courses/forward-deployed-engineer/_ma.mjs (chạy thật). Hình là sơ đồ/biểu đồ/bảng, KHÔNG ảnh AI.
 */
import * as G from './_ts-chung.mjs';
export * from './_ts-chung.mjs';
export { ico, icards, cmp, hub } from './_pr-chung.mjs';

const esc = G.esc;
const MAC_DINH = {
  en: { khoa: 'Forward Deployed Engineer', duong: 'courses/forward-deployed-engineer', bieuTuong: '🧭', khau: 'from the first meeting to daily use' },
  vi: { khoa: 'Forward Deployed Engineer', duong: 'courses/forward-deployed-engineer', bieuTuong: '🧭', khau: 'từ buổi gặp đầu tới lúc dùng hằng ngày' },
};
/** Khối đứng dưới nhau cách nhau một khoảng đều (khuôn gốc để khối dính sát). */
const GIAN = '<style>.pg .tst-fit{display:flex;flex-direction:column;gap:20px}.pg .tst-fit>*{margin-top:0!important;margin-bottom:0!important}.pg .to .kw{margin:3px 0}.pg .nd .o .h{text-transform:none;letter-spacing:0;font-size:19px}</style>';
/** Hai bộ slide từ một nguồn. so: '0.1' hoặc nhãn riêng ['Start 1/2', 'Bắt đầu 1/2']. */
export const lamFde = (dau, noiDung) => lamHai(MAC_DINH, dau, noiDung);
/** Như lamFde cho khoá khác: MD = { en: { khoa, duong, bieuTuong, khau }, vi: {…} }. */
export function lamHai(MD, { so, chuong }, noiDung) {
  const mot = (en) => {
    const t = (a, b) => (en ? a : b), items = noiDung(t, en), k = en ? 0 : 1, md = MD[en ? 'en' : 'vi'];
    const nhanBai = Array.isArray(so) ? so[k] : `${en ? 'Lesson' : 'Bài'} ${so}`;
    const slides = items.map((it, i) => ({ t: '', kind: undefined, body: G.pg({ ...md, ...it, body: `${GIAN}${it.body || ''}`, topic: `${md.khoa} · ${chuong[k]}`, bai: nhanBai, page: i + 1, nhan: `${chuong[k]} · ${nhanBai}` }) }));
    return { items, slides };
  };
  const a = mot(true), b = mot(false);
  if (a.items.length !== b.items.length) throw new Error('hai thứ tiếng phải cùng số slide');
  const chu = (s) => String(s).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  const giang = a.items.map((x, i) => { if (!x.g || !b.items[i].g) throw new Error(`slide ${i + 1} thiếu lời giảng`); return [i + 1, chu(x.t), chu(b.items[i].t), x.g, b.items[i].g]; });
  return { en: a.slides, vi: b.slides, giang };
}

/* ───────── hình riêng của khoá ───────── */
const dong = (s) => (Array.isArray(s) ? s : [s]);
/** Chữ nhiều dòng trong SVG, canh giữa quanh (x, y). */
const chuGiua = (x, y, ds, fs, mau, dam = 700) => dong(ds).map((l, i, a) => `<text x="${x}" y="${y + (i - (a.length - 1) / 2) * fs * 1.2 + fs * 0.35}" text-anchor="middle" font-size="${fs}" font-weight="${dam}" fill="${mau}">${l}</text>`).join('');
/**
 * Đường đi trái → phải, tự xuống hàng (hàng 2 đi từ phải về trái), có vòng quay lại.
 * nguoc: [từ, đến] — nét đứt quay từ một ô hàng dưới về ô hàng trên.
 * o: [{ t: 'chữ' | ['dòng 1','dòng 2'], bieu: '🔍', mau?, on? }] · vong: [từ, đến, 'nhãn'] (chỉ số ô, cùng hàng)
 */
export function duong(o, { w = 1110, cot = 4, bh = 108, vong, nguoc } = {}) {
  const gap = 52, bw = (w - gap * (cot - 1)) / cot, hang = Math.ceil(o.length / cot), rh = bh + 74, h = hang * rh - 74 + (vong ? 66 : 10);
  const vt = o.map((_, i) => { const r = Math.floor(i / cot), k = i % cot; return { x: (r % 2 ? cot - 1 - k : k) * (bw + gap), y: r * rh + 4, r }; });
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="dg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker><marker id="dgx" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  o.forEach((it, i) => {
    const { x, y, r } = vt[i], m = it.mau || '#336791';
    s += `<rect x="${x + 2}" y="${y}" width="${bw - 4}" height="${bh}" rx="14" fill="${it.on ? '#fff3e2' : m + '12'}" stroke="${it.on ? '#e08a1e' : m}" stroke-width="${it.on ? 4 : 2.6}"/>`;
    if (it.bieu) s += `<text x="${x + bw / 2}" y="${y + 38}" text-anchor="middle" font-size="30">${it.bieu}</text>`;
    s += chuGiua(x + bw / 2, y + (it.bieu ? (dong(it.t).length > 1 ? 74 : 72) : bh / 2), it.t, dong(it.t).length > 1 ? 19 : 21, it.on ? '#8a3d12' : m, 800);
    const n = vt[i + 1]; if (!n) return;
    if (n.r === r) { const p = r % 2 === 0; s += `<line x1="${p ? x + bw + 1 : x - 1}" y1="${y + bh / 2}" x2="${p ? n.x - 3 : n.x + bw + 3}" y2="${y + bh / 2}" stroke="#b85a2b" stroke-width="3.2" marker-end="url(#dg)"/>`; }
    else s += `<line x1="${x + bw / 2}" y1="${y + bh + 1}" x2="${x + bw / 2}" y2="${n.y - 4}" stroke="#b85a2b" stroke-width="3.2" marker-end="url(#dg)"/>`;
  });
  if (vong) { const [a, b, nh] = vong, A = vt[a], B = vt[b], y = A.y + bh, xa = A.x + bw / 2 - 26, xb = B.x + bw / 2 + 26; s += `<path d="M${xa} ${y + 2} V${y + 40} H${xb} V${y + 6}" fill="none" stroke="#2f7d4f" stroke-width="3.2" stroke-dasharray="8 6" marker-end="url(#dg)"/><text x="${(xa + xb) / 2}" y="${y + 64}" text-anchor="middle" font-size="19" font-weight="700" fill="#2f7d4f">${nh}</text>`; }
  if (nguoc) { const A = vt[nguoc[0]], B = vt[nguoc[1]], xa = A.x + 40, xb = B.x + bw / 2, y = A.y - 32; s += `<path d="M${xa} ${A.y - 1} V${y} H${xb} V${B.y + bh + 5}" fill="none" stroke="#2f7d4f" stroke-width="3.2" stroke-dasharray="8 6" marker-end="url(#dgx)"/>`; }
  return s + '</svg>';
}
/** Các tầng xếp dọc, nối bằng mũi tên xuống: items [[biểu tượng, nhãn trái, chữ phải, mau?]]. */
export const tang = (items, { fs = 23, trai = 210 } = {}) => `<div style="display:flex;flex-direction:column">${items.map(([b, t, p, m = '#336791'], i) => `${i ? '<div style="height:20px;text-align:center;line-height:20px;font-size:20px;color:#b85a2b">▼</div>' : ''}<div style="display:flex;align-items:center;gap:16px;border:2.5px solid ${m};background:${m}10;border-radius:14px;padding:11px 20px;font-size:${fs}px"><span style="font-size:${fs + 6}px;line-height:1">${b}</span><b style="flex:none;width:${trai}px;color:${m}">${t}</b><span>${p}</span></div>`).join('')}</div>`;
/** Thanh ngang cho số ĐẾM có nguồn: rows [[nhãn, số, mau?, ghi chú?]]; tren = mẫu số (vẽ vạch nền). */
export function thanh(rows, { w = 1110, rh = 44, nhan = 420, fs = 20, tren, don = '' } = {}) {
  const max = tren ?? Math.max(...rows.map((r) => r[1])), dai = w - nhan - 210, h = rows.length * rh + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  rows.forEach(([t, v, mau = '#336791', ghi = ''], i) => { const y = 3 + i * rh, bw = Math.max(4, (v / max) * dai);
    s += `<text x="${nhan - 14}" y="${y + rh / 2 + 7}" text-anchor="end" font-size="${fs}" fill="#262626">${t}</text>`;
    if (tren) s += `<rect x="${nhan}" y="${y + 7}" width="${dai}" height="${rh - 14}" rx="6" fill="#eef1f4"/>`;
    s += `<rect x="${nhan}" y="${y + 7}" width="${bw}" height="${rh - 14}" rx="6" fill="${mau}"/><text x="${nhan + (tren ? dai : bw) + 12}" y="${y + rh / 2 + 7}" font-size="${fs}" font-weight="800" fill="${mau}">${v}${don}${ghi ? `<tspan fill="#666" font-weight="400" font-size="${fs - 3}">  ${ghi}</tspan>` : ''}</text>`; });
  return s + '</svg>';
}
/** Ngồi với khách: bong bóng thoại. ds: [['khach'|'em', 'tên', 'vai', 'lời', ghi chú bên lề?]] */
export const ngoi = (ds) => `<div style="display:flex;flex-direction:column;gap:12px">${ds.map(([ai, ten, vai, loi, le]) => { const k = ai === 'khach'; return `<div style="display:grid;grid-template-columns:${le ? '1fr 300px' : '1fr'};gap:16px;align-items:center"><div style="display:flex;gap:14px;align-items:flex-start;${k ? '' : 'flex-direction:row-reverse'}"><div style="flex:none;width:118px;text-align:center"><div style="font-size:40px;line-height:1.1">${k ? '🧑‍💼' : '🧑‍💻'}</div><div style="font-weight:800;font-size:17px;color:${k ? '#8a3d12' : '#245077'}">${ten}</div><div style="font-size:14px;color:#777;line-height:1.2">${vai}</div></div><div style="background:${k ? '#fff7ef' : '#eef4fa'};border:2px solid ${k ? '#e3c9ae' : '#c9dbec'};border-radius:16px;padding:11px 17px;font-size:22px;line-height:1.38">${loi}</div></div>${le ? `<div style="border-left:5px solid #2f7d4f;background:#f1f9f4;border-radius:0 8px 8px 0;padding:8px 12px;font-size:18px;color:#1f6b40;font-weight:700">✍️ ${le}</div>` : ''}</div>`; }).join('')}</div>`;
/** Terminal: output THẬT trên bộ dữ liệu Cò Trắng. */
export const tr = (text, opts = {}) => G.tc(text, { title: 'khach-co-trang · Python 3 · SQLite', wrap: 98, sm: true, ...opts });
export const nguon = (html) => `<div class="cap" style="font-size:16px">🔗 ${html}</div>`;
/** Bảng chữ thường (không đơn cách). */
export const bg = (dau, hang, { hl = [], fs = 20 } = {}) => `<table class="t" style="font-size:${fs}px"><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr>${hang.map((h, i) => `<tr${hl.includes(i) ? ' style="outline:4px solid #e08a1e"' : ''}>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
