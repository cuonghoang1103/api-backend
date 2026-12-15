/**
 * Công cụ Trợ lý — BRAND KIT (G2): doc_brand, sua_brand, ap_brand. Tệp brand.json nằm ở main (IPC), việc áp là
 * chuỗi lệnh thuần (`lenhApBrand`) phát lại qua `thucHien` với một khoá lượt ⇒ cả brand = MỘT bước ⌘Z.
 */
import { BRAND_MAC_DINH, lenhApBrand, moTaBrand, suaBrand, TEP_BRAND, type BrandKit } from '../../../shared/brand';
import { kichThuocXuat, type DuAn } from '../../../shared/duAn';
import { lenhSuaSoat, soat } from '../../../shared/soatBanXuat';
import { tongDaiChuoi } from '../../../shared/chuoi';
import { apDung } from '../../../shared/lenh';
import { chaySoat, doHopChu } from './soat';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const tiLeAnh = (url: string) => new Promise<number>((res) => {
  const img = new Image();
  img.onload = () => res(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1);
  img.onerror = () => res(1);
  img.src = url;
});

/** Logo ảnh của brand (nếu có) ⇒ tài nguyên của mục + tỉ lệ. */
async function logoAnh(mucId: string, b: BrandKit): Promise<{ tep: string; tiLe: number } | null> {
  if (!b.logo.bat || !b.logo.tep) return null;
  const r = await window.ctlt.brandLogoVaoMuc(mucId);
  return r.ok && r.tep && r.url ? { tep: r.tep, tiLe: await tiLeAnh(r.url) } : null;
}

/** Khung xuất thật của dự án: tỉ lệ rộng/cao + có DỌC không (khung 9:16, hoặc "Tỉ lệ gốc" của nguồn quay dọc). */
async function khungThat(mucId: string, d: DuAn): Promise<{ doc: boolean; tiLe?: number }> {
  try {
    const md = await window.ctlt.docDuAn(mucId);
    const k = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
    return { doc: k.cao > k.rong * 1.3, tiLe: k.rong / k.cao };
  } catch { return { doc: d.xuat.khung === '9:16' }; }
}

/** Áp brand cho dự án đang mở — một bước ⌘Z (hoặc nằm trong lượt Trợ lý đang chạy). */
export async function apBrand(n: NguCanhTroLy, tieuDe?: string): Promise<{ ketQua?: unknown; loi?: string }> {
  const { brand } = await window.ctlt.brandDoc();
  const { doc, tiLe } = await khungThat(n.mucId, n.duAn);
  const r = lenhApBrand(n.duAn, brand, Infinity, { tieuDe: tieuDe ?? n.tenNguon(''), logoAnh: await logoAnh(n.mucId, brand), doc, tiLe });
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}brand-${Date.now()}`;
  const loi = [...r.loi];
  for (const l of r.lenh) { const k = n.thucHien(l, gop); if (k.loi) loi.push(`${l.loai}: ${k.loi}`); }
  // Dọc: đo hộp chữ THẬT của các lớp brand (cùng phép đo với soat_ban_xuat) rồi dời/thu nhỏ lớp nào lấn vùng giao
  // diện TikTok/Reels — trong CÙNG khoá gộp ⇒ vẫn một bước ⌘Z.
  let daDoi = 0;
  if (doc) {
    await napFontDo(brand);
    const kq = await chaySoat(n, null, true);
    if (typeof kq !== 'string') {
      const idBrand = new Set(n.duAn.lop.filter((l) => l.ten.startsWith('Brand · ')).map((l) => l.id));
      const chon = kq.loi.filter((l) => l.loai === 'vung-an-toan' && l.sua.length && idBrand.has(l.ma.replace(/^vung-/, '')));
      for (const l of lenhSuaSoat(chon, n.duAn).lenh) { const k = n.thucHien(l, gop); if (!k.loi) daDoi += 1; }
    }
  }
  return { ketQua: `Đã áp brand kit (${r.lenh.length} lệnh${doc ? `, khung dọc${daDoi ? ` — dời ${daDoi} lớp vào vùng an toàn TikTok/Reels` : ''}` : ''}) — ${moTaBrand(brand)}${loi.length ? ` Bỏ qua: ${loi.join('; ')}` : ''} ⌘Z một bước để bỏ.` };
}

/** Đo hộp chữ khi font brand CHƯA nạp ⇒ canvas đo bằng font thay thế (hẹp hơn) ⇒ dời thiếu. Nạp trước khi đo. */
async function napFontDo(b: BrandKit): Promise<void> {
  const ho = [...new Set([b.font.tieuDe, b.font.noiDung])];
  await Promise.all(ho.flatMap((f) => ['400', '700'].map((w) => document.fonts.load(`${w} 48px "${f}"`, 'Cường')))).catch(() => undefined);
}

/** Khung dọc: đo hộp chữ thật của lớp "Brand · …" theo khung xuất (cạnh ngắn 1080) ⇒ dời/thu nhỏ lớp lấn vùng UI. */
export function doiBrandVaoVungAnToan(d: DuAn, tiLe: number, thoiLuong: number): DuAn {
  const W = 1080;
  const H = Math.round(W / tiLe);
  const tong = tongDaiChuoi(d.chuoi);
  const idBrand = new Set(d.lop.filter((l) => l.ten.startsWith('Brand · ')).map((l) => l.id));
  const loi = soat(null, { duAn: { ...d, xuat: { ...d.xuat, khung: '9:16' } }, tong, tu: null, cau: [], hop: doHopChu(d, [], W, H, tong) }, { rong: W, cao: H })
    .filter((l) => l.loai === 'vung-an-toan' && l.sua.length && idBrand.has(l.ma.replace(/^vung-/, '')));
  let x = d;
  for (const l of lenhSuaSoat(loi, d).lenh) { const r = apDung(x, l, thoiLuong); if (!r.loi) x = r.duAn; }
  return x;
}

/** Dự án MỚI mở lần đầu: brand bật "tự áp" ⇒ áp thẳng vào dự án đầu (trước khi có lịch sử hoàn tác). */
export async function brandChoDuAnMoi(mucId: string, d: DuAn, thoiLuong: number, tieuDe: string | undefined): Promise<DuAn> {
  try {
    const { brand } = await window.ctlt.brandDoc();
    if (!brand.tuApDuAnMoi) return d;
    const kt = await khungThat(mucId, d);
    let x = lenhApBrand(d, brand, thoiLuong || Infinity, { tieuDe, logoAnh: await logoAnh(mucId, brand), ...kt }).duAn;
    // Dọc: dời lớp brand lấn vùng UI TikTok/Reels — cùng phép đo hộp chữ + cùng lệnh sửa với soat_ban_xuat.
    if (kt.doc && kt.tiLe) { await napFontDo(brand); x = doiBrandVaoVungAnToan(x, kt.tiLe, thoiLuong || Infinity); }
    return x;
  } catch { return d; }
}

export const CONG_CU_BRAND: Record<string, XuLyCongCu> = {
  doc_brand: async () => {
    const r = await window.ctlt.brandDoc();
    return { ketQua: { tep: `${r.thuMuc}/${TEP_BRAND}`, brand: r.brand, tomTat: moTaBrand(r.brand), ...(r.canhBao ? { canhBao: r.canhBao } : {}) } };
  },
  sua_brand: async (o) => {
    const sua = o.sua && typeof o.sua === 'object' ? o.sua : o.datLai === true ? BRAND_MAC_DINH : null;
    if (!sua) return { loi: 'Cần sua: {một phần brand, vd {"mau": {"chinh": "#22d3e6"}, "intro": {"bat": false}}} hoặc datLai: true.' };
    const { brand } = await window.ctlt.brandDoc();
    const moi = o.datLai === true ? BRAND_MAC_DINH : suaBrand(brand, sua);
    const r = await window.ctlt.brandGhi(moi);
    if (!r.ok || !r.brand) return { loi: r.loi ?? 'Không ghi được brand.' };
    window.dispatchEvent(new CustomEvent('ctlt-brand-doi'));
    return { ketQua: { daLuu: true, tomTat: moTaBrand(r.brand), goiY: 'Gọi ap_brand để áp vào dự án đang mở.' } };
  },
  ap_brand: (o, n) => apBrand(n, typeof o.tieuDe === 'string' && o.tieuDe.trim() ? o.tieuDe.trim().slice(0, 120) : undefined),
};
