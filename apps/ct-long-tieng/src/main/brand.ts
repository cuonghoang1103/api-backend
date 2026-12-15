/**
 * Brand kit — phía main: một tệp JSON đọc được bằng mắt + thư mục tài nguyên.
 *
 *   ~/Documents/ct-studio-brand/brand.json   (xem `src/shared/brand.ts` — mọi trường đều chuẩn hoá khi đọc)
 *   ~/Documents/ct-studio-brand/logo/…        (logo ảnh người dùng chọn — app CHÉP vào đây)
 *
 * Chưa có tệp ⇒ tạo brand mặc định của kênh. Tệp hỏng ⇒ dùng mặc định nhưng KHÔNG ghi đè (người dùng sửa tay dở).
 * Chế độ thử (--mock) dùng `<userData>/ct-studio-brand` để phiên thử không đụng brand thật; `CTLT_BRAND_DIR` đè cả hai.
 */
import { app, dialog, type BrowserWindow } from 'electron';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { BRAND_MAC_DINH, chuanHoaBrand, laTepBrand, TEP_BRAND, type BrandKit } from '../shared/brand';
import { chepAnhVaoMuc } from './trinhDung';

let laThu = false;
export const datCheDoThuBrand = (v: boolean): void => { laThu = v; };

export function thuMucBrand(): string {
  if (process.env.CTLT_BRAND_DIR) return path.resolve(process.env.CTLT_BRAND_DIR);
  return laThu ? path.join(app.getPath('userData'), 'ct-studio-brand') : path.join(os.homedir(), 'Documents', 'ct-studio-brand');
}

async function ghiNguyenTu(p: string, s: string): Promise<void> {
  const tam = `${p}.tam`;
  await fsp.writeFile(tam, s, 'utf8');
  await fsp.rename(tam, p);
}

export async function docBrand(): Promise<{ brand: BrandKit; thuMuc: string; canhBao?: string }> {
  const thuMuc = thuMucBrand();
  const tep = path.join(thuMuc, TEP_BRAND);
  let tho: string;
  try { tho = await fsp.readFile(tep, 'utf8'); } catch {
    await fsp.mkdir(path.join(thuMuc, 'logo'), { recursive: true });
    await ghiNguyenTu(tep, `${JSON.stringify(BRAND_MAC_DINH, null, 2)}\n`);
    return { brand: BRAND_MAC_DINH, thuMuc };
  }
  try {
    const b = chuanHoaBrand(JSON.parse(tho));
    if (b.logo.tep && !fs.existsSync(path.join(thuMuc, b.logo.tep))) return { brand: { ...b, logo: { ...b.logo, tep: null } }, thuMuc, canhBao: `Không thấy tệp logo ${b.logo.tep} — tạm dùng logo chữ.` };
    return { brand: b, thuMuc };
  } catch {
    return { brand: BRAND_MAC_DINH, thuMuc, canhBao: `${tep} không phải JSON hợp lệ — đang dùng brand mặc định (tệp giữ nguyên tới khi bạn lưu).` };
  }
}

export async function ghiBrand(v: unknown): Promise<BrandKit> {
  const thuMuc = thuMucBrand();
  await fsp.mkdir(path.join(thuMuc, 'logo'), { recursive: true });
  const b = chuanHoaBrand(v);
  await ghiNguyenTu(path.join(thuMuc, TEP_BRAND), `${JSON.stringify(b, null, 2)}\n`);
  return b;
}

/** Chọn logo ảnh bằng hộp thoại ⇒ chép vào `logo/` của thư mục brand ⇒ ghi brand. */
export async function chonLogoBrand(cuaSo: BrowserWindow | null): Promise<{ ok: boolean; loi?: string; brand?: BrandKit }> {
  const r = cuaSo
    ? await dialog.showOpenDialog(cuaSo, { title: 'Chọn logo của kênh', properties: ['openFile'], filters: [{ name: 'Ảnh', extensions: ['png', 'jpg', 'jpeg', 'webp', 'svg'] }] })
    : await dialog.showOpenDialog({ title: 'Chọn logo của kênh', properties: ['openFile'], filters: [{ name: 'Ảnh', extensions: ['png', 'jpg', 'jpeg', 'webp', 'svg'] }] });
  const p = r.filePaths[0];
  if (r.canceled || !p) return { ok: false };
  const st = await fsp.stat(p);
  if (st.size > 25 * 1024 * 1024) return { ok: false, loi: 'Ảnh lớn quá 25 MB.' };
  const ten = `logo/${path.basename(p).replace(/[^A-Za-z0-9._ -]/g, '_').slice(-80)}`;
  if (!laTepBrand(ten)) return { ok: false, loi: 'Chỉ nhận PNG, JPG, WebP hoặc SVG.' };
  const thuMuc = thuMucBrand();
  await fsp.mkdir(path.join(thuMuc, 'logo'), { recursive: true });
  await fsp.copyFile(p, path.join(thuMuc, ten));
  const { brand } = await docBrand();
  return { ok: true, brand: await ghiBrand({ ...brand, logo: { ...brand.logo, tep: ten, bat: true } }) };
}

/** Logo ảnh của brand ⇒ tài nguyên của mục (để dùng làm lớp ảnh). Không có logo ảnh ⇒ ok, không tệp. */
export async function logoBrandVaoMuc(goc: string, mucId: string): Promise<{ ok: boolean; loi?: string; tep?: string; url?: string }> {
  const { brand, thuMuc } = await docBrand();
  if (!brand.logo.tep) return { ok: true };
  try { return { ok: true, ...(await chepAnhVaoMuc(goc, mucId, path.join(thuMuc, brand.logo.tep))) }; } catch (e) { return { ok: false, loi: (e as Error).message }; }
}
