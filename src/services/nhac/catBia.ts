/** Cắt bìa YouTube thành hình vuông, bỏ viền đen trên dưới (MUS-10). Ảnh đã vuông hoặc đọc không được ⇒ null (giữ nguyên). */
import sharp from 'sharp';

export async function catBiaVuong(anh: Buffer): Promise<Buffer | null> {
  try {
    const { width: w = 0, height: h = 0 } = await sharp(anh).metadata();
    if (w < 80 || h < 80 || Math.abs(w - h) <= 2) return null;
    // Ảnh 4:3 của YouTube (hqdefault, sddefault) là khung 16:9 kèm viền đen ⇒ phần thật cao w × 9/16.
    const cao = Math.abs(w / h - 4 / 3) < 0.02 ? Math.min(h, Math.round((w * 9) / 16)) : h;
    const canh = Math.min(w, cao);
    return await sharp(anh).extract({ left: Math.round((w - canh) / 2), top: Math.round((h - canh) / 2), width: canh, height: canh }).jpeg({ quality: 88 }).toBuffer();
  } catch { return null; }
}
