/**
 * Dựng ảnh của tờ ở máy chủ: hoa văn (webp trong suốt), cả tờ (png) và ảnh chia sẻ 1200 × 630. Kết quả chỉ phụ thuộc vào
 * nội dung tờ nên nhớ lại được; nhiều nhất hai lượt dựng cùng lúc để một đợt quét không chiếm hết máy chủ.
 */
import sharp, { type OverlayOptions } from 'sharp';
import { boTri, mucCua } from './boTri.js';
import type { NN, ToGiay } from './chu.js';
import { H, W, hoaVan, raSvg } from './hoaVan.js';
import { netChu, rong, tepAnh } from './phong.js';

const nho = new Map<string, Buffer>(); const dangDung = new Map<string, Promise<Buffer>>(); const TRAN = 60;
let chay = 0; const cho: (() => void)[] = []; const TRAN_CHO = 20;
/** Hàng chờ đã đầy: nơi gọi trả 503 kèm Retry-After thay vì giữ thêm kết nối. */
export class DongQua extends Error { constructor() { super('Hàng chờ dựng tờ chứng nhận đã đầy'); this.name = 'DongQua'; } }
export async function nhoLai(khoa: string, dung: () => Promise<Buffer>): Promise<Buffer> {
  const co = nho.get(khoa); if (co) { nho.delete(khoa); nho.set(khoa, co); return co; }
  const dang = dangDung.get(khoa); if (dang) return dang;
  if (chay >= 2 && cho.length >= TRAN_CHO) throw new DongQua();
  const p = (async () => {
    if (chay >= 2) await new Promise<void>((r) => cho.push(r)); else chay++;
    try { const b = await dung(); nho.set(khoa, b); if (nho.size > TRAN) nho.delete(nho.keys().next().value!); return b; }
    finally { const ke = cho.shift(); if (ke) ke(); else chay--; dangDung.delete(khoa); }
  })();
  dangDung.set(khoa, p); return p;
}
export const khoaNho = (t: ToGiay, nn: NN): string => JSON.stringify([t, nn]);

const giayNen = `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="1365" y2="1050"><stop offset="0" stop-color="#fbf7ec"/><stop offset=".62" stop-color="#f4eedf"/><stop offset="1" stop-color="#ede5d2"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`;

/** Dấu dập trên giấy ngả theo màu giấy (thay cho mix-blend-mode: multiply, để ảnh và PDF ra giống nhau). */
export async function anhDau(ten: string, giay: boolean, w: number, h: number): Promise<Buffer> {
  const a = sharp(tepAnh(ten)).resize(Math.round(w), Math.round(h), { fit: 'fill' });
  return (giay ? a.linear([0.955, 0.93, 0.87, 1], [0, 0, 0, 0]) : a).png().toBuffer();
}

export function veHoaVan(t: Pick<ToGiay, 'ma' | 'loai'>): Promise<Buffer> {
  const m = mucCua(t);
  return nhoLai(`hv ${t.ma} ${m.muc} ${m.kieu}`, () =>
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${raSvg(hoaVan(t.ma, m))}</svg>`)).webp({ quality: 82, alphaQuality: 90 }).toBuffer());
}

async function dungTo(t: ToGiay, nn: NN, rongAnh: number, mienTru: boolean): Promise<Buffer> {
  const b = boTri(t, nn, { mienTru }); const k = rongAnh / W; const cao = Math.round(H * k);
  const chu = b.chu.map((c) => { const r = rong(c.s, c.phong, c.co, c.dan); return `<path fill="${c.mau}" d="${netChu(c.s, c.phong, c.co, c.neo === 'giua' ? c.x - r / 2 : c.neo === 'phai' ? c.x - r : c.x, c.y, c.dan)}"/>`; }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${rongAnh}" height="${cao}" viewBox="0 0 ${W} ${H}">${giayNen}${raSvg(hoaVan(t.ma, b))}${chu}</svg>`;
  const d = b.dau; const [dw, dh] = [Math.round(d.w * k), Math.round(d.h * k)]; const png = await anhDau(d.ten, d.giay, dw, dh); const ds: OverlayOptions[] = [];
  const [x, y] = [Math.round(d.x * k), Math.round(d.y * k)];
  if (!d.giay) {
    const le = Math.round(12 * k); const bong = await sharp(png).ensureAlpha().extractChannel(3).linear(0.34, 0).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
    const den = await sharp({ create: { width: dw, height: dh, channels: 3, background: { r: 60, g: 40, b: 10 } } }).joinChannel(bong.data, { raw: { width: dw, height: dh, channels: 1 } }).png().toBuffer();
    ds.push({ input: await sharp(den).extend({ top: le, bottom: le, left: le, right: le, background: { r: 60, g: 40, b: 10, alpha: 0 } }).blur(Math.max(0.5, 4 * k)).png().toBuffer(), left: x - le, top: y - le + Math.round(7 * k) });
  }
  ds.push({ input: png, left: x, top: y });
  return sharp(Buffer.from(svg)).composite(ds).removeAlpha().png({ compressionLevel: 9 }).toBuffer();
}
/** Ảnh cả tờ để tải về, đủ nét cho khổ A4 (khoảng 200 điểm một inch), có dòng miễn trừ. */
export const veTo = (t: ToGiay, nn: NN) => nhoLai(`to ${khoaNho(t, nn)}`, () => dungTo(t, nn, 2340, true));

/** Ảnh chia sẻ: tờ giấy đặt trên nền nỉ xanh. */
export const veChiaSe = (t: ToGiay, nn: NN) => nhoLai(`cs ${khoaNho(t, nn)}`, async () => {
  const w = 800; const h = Math.round(w * H / W); const to = await dungTo(t, nn, w, false); const [x, y] = [Math.round((1200 - w) / 2), Math.round((630 - h) / 2)];
  const bong = await sharp({ create: { width: w + 80, height: h + 80, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: { create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0.5 } } }, left: 40, top: 40 }]).png().toBuffer().then((b) => sharp(b).blur(14).png().toBuffer());
  const nen = await sharp(tepAnh('ni')).resize(1200, 630, { fit: 'cover' }).toBuffer();
  const lop = await sharp(bong).extract({ left: 0, top: 0, width: w + 80, height: Math.min(h + 80, 630 - (y - 26)) }).png().toBuffer();
  return sharp(nen).composite([{ input: lop, left: x - 40, top: y - 26 }, { input: to, left: x, top: y }]).png({ compressionLevel: 9 }).toBuffer();
});
