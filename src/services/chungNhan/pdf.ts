/** PDF A4 ngang dựng ở máy chủ: chữ là chữ thật (chọn, tìm, đọc được), phông nhúng kèm, hoa văn là nét vẽ nên in ra vẫn sắc. */
import PDFDocument from 'pdfkit';
import { anhDau, nhoLai, khoaNho } from './anh.js';
import { boTri } from './boTri.js';
import { mienTru, tenLoai, tieuDeChiaSe, type NN, type ToGiay } from './chu.js';
import { H, W, hoaVan } from './hoaVan.js';
import { rong, tepPhong, type TenPhong } from './phong.js';

const AN_TOAN = 0.96;

export const vePdf = (t: ToGiay, nn: NN): Promise<Buffer> => nhoLai(`pdf ${khoaNho(t, nn)}`, async () => {
  const b = boTri(t, nn, { mienTru: true }); const url = `https://cuongthai.com/certificates/${t.ma}`;
  const dau = await anhDau(b.dau.ten, b.dau.giay, 420, Math.round(420 * b.dau.h / b.dau.w));
  const doc = new PDFDocument({
    size: 'A4', layout: 'landscape', margin: 0, lang: nn === 'vi' ? 'vi-VN' : 'en-US', displayTitle: true,
    info: { Title: tieuDeChiaSe(t, nn), Author: 'CuongThai', Subject: `${tenLoai(t, nn)}. ${mienTru(t.theoMonFptu, nn)}`, Keywords: t.ma, Creator: 'cuongthai.com', ...(t.ngayCap ? { CreationDate: t.ngayCap } : {}) },
  });
  const manh: Buffer[] = []; const xong = new Promise<Buffer>((r, l) => { doc.on('data', (c: Buffer) => manh.push(c)); doc.on('end', () => r(Buffer.concat(manh))); doc.on('error', l); });
  for (const p of ['thuong', 'dam', 'dam7', 'chan', 'nghieng'] as TenPhong[]) doc.registerFont(p, tepPhong(p));
  doc.scale(doc.page.width / W, doc.page.height / H);
  const nen = doc.linearGradient(120, 0, 1365, 1050); nen.stop(0, '#fbf7ec').stop(0.62, '#f4eedf').stop(1, '#ede5d2'); doc.rect(0, 0, W, H).fill(nen);
  // Giấy tràn mép, còn hoa văn và chữ lùi vào hơn 5 mm: máy in thường không in được sát mép nên viền không bị mất.
  doc.translate(W * (1 - AN_TOAN) / 2, H * (1 - AN_TOAN) / 2).scale(AN_TOAN);
  for (const h of hoaVan(t.ma, b)) {
    doc.save().opacity(h.mo ?? 1); doc.path(h.d);
    if (h.to) doc.fill(h.to); else doc.lineWidth(h.day ?? 1).lineJoin('round').stroke(h.net);
    doc.restore();
  }
  doc.image(dau, b.dau.x, b.dau.y, { width: b.dau.w, height: b.dau.h });
  for (const c of b.chu) {
    const dan = (c.dan ?? 0) * c.co; const r = rong(c.s, c.phong, c.co, c.dan);
    const x = c.neo === 'giua' ? c.x - r / 2 : c.neo === 'phai' ? c.x - r : c.x;
    doc.font(c.phong).fontSize(c.co).fillColor(c.mau).text(c.s, x, c.y, { lineBreak: false, baseline: 'alphabetic', characterSpacing: dan });
    if (c.s.includes('cuongthai.com/certificates/')) doc.link(x, c.y - c.co, r, c.co * 1.4, url);
  }
  doc.end(); return xong;
});
