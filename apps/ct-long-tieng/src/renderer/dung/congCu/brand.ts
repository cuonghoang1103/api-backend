/**
 * Công cụ Trợ lý — BRAND KIT (G2): doc_brand, sua_brand, ap_brand. Tệp brand.json nằm ở main (IPC), việc áp là
 * chuỗi lệnh thuần (`lenhApBrand`) phát lại qua `thucHien` với một khoá lượt ⇒ cả brand = MỘT bước ⌘Z.
 */
import { BRAND_MAC_DINH, lenhApBrand, moTaBrand, suaBrand, TEP_BRAND, type BrandKit } from '../../../shared/brand';
import type { DuAn } from '../../../shared/duAn';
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

/** Áp brand cho dự án đang mở — một bước ⌘Z (hoặc nằm trong lượt Trợ lý đang chạy). */
export async function apBrand(n: NguCanhTroLy, tieuDe?: string): Promise<{ ketQua?: unknown; loi?: string }> {
  const { brand } = await window.ctlt.brandDoc();
  const r = lenhApBrand(n.duAn, brand, Infinity, { tieuDe: tieuDe ?? n.tenNguon(''), logoAnh: await logoAnh(n.mucId, brand) });
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}brand-${Date.now()}`;
  const loi = [...r.loi];
  for (const l of r.lenh) { const k = n.thucHien(l, gop); if (k.loi) loi.push(`${l.loai}: ${k.loi}`); }
  return { ketQua: `Đã áp brand kit (${r.lenh.length} lệnh) — ${moTaBrand(brand)}${loi.length ? ` Bỏ qua: ${loi.join('; ')}` : ''} ⌘Z một bước để bỏ.` };
}

/** Dự án MỚI mở lần đầu: brand bật "tự áp" ⇒ áp thẳng vào dự án đầu (trước khi có lịch sử hoàn tác). */
export async function brandChoDuAnMoi(mucId: string, d: DuAn, thoiLuong: number, tieuDe: string | undefined): Promise<DuAn> {
  try {
    const { brand } = await window.ctlt.brandDoc();
    if (!brand.tuApDuAnMoi) return d;
    return lenhApBrand(d, brand, thoiLuong || Infinity, { tieuDe, logoAnh: await logoAnh(mucId, brand) }).duAn;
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
