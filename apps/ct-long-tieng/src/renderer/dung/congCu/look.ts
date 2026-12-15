/**
 * Công cụ Trợ lý nhóm LOOK (K1): `ap_look` (preset điện ảnh 1 chạm cho cả dự án / một clip, kèm chỉnh thông số) +
 * `doc_look` (danh sách preset + look đang áp). Đi qua lớp lệnh `apLook` / `datLook` ⇒ một lượt = một bước ⌘Z.
 * Schema MCP: resources/mcp/cong-cu/look.json.
 */
import { viTriTrongChuoi } from '../../../shared/chuoi';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { danhSachLook, lookCoTacDung, PRESET_LOOK, type Look } from '../../../shared/look';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

/** pham_vi: "du-an" (mặc định) | "clip" (clip ở đầu phát) | id clip. */
function clipCua(n: NguCanhTroLy, v: unknown): { id?: string; loi?: string } {
  if (v === undefined || v === null || v === '' || v === 'du-an') return {};
  if (v === 'clip') {
    const vt = viTriTrongChuoi(n.duAn.chuoi, n.t);
    return vt ? { id: n.duAn.chuoi[vt.i].id } : { loi: 'Rãnh video trống.' };
  }
  if (typeof v === 'string' && n.duAn.chuoi.some((c) => c.id === v)) return { id: v };
  return { loi: `pham_vi "${String(v)}" không hợp lệ — dùng "du-an", "clip" hoặc id clip (${n.duAn.chuoi.map((c) => c.id).join(', ')}).` };
}

const tomTat = (l: Look | undefined) => (l ? { preset: l.preset || 'tuy-chinh', cuongDo: l.cuongDo, tacDung: lookCoTacDung(l), lut: l.lut, lutManh: l.lutManh, hat: l.hat, hatCo: l.hatCo, quang: l.quang, bloom: l.bloom, toiVien: l.toiVien, vienMau: l.vienMau, khungDen: l.khungDen || null } : null);

export const CONG_CU_LOOK: Record<string, XuLyCongCu> = {
  doc_look: async (_o, n) => ({
    ketQua: {
      preset: danhSachLook(),
      duAn: tomTat(n.duAn.look),
      clipLookRieng: n.duAn.chuoi.flatMap((c, i) => (c.look ? [{ id: c.id, thuTu: i + 1, ...tomTat(c.look) }] : [])),
      khung: n.duAn.xuat.khung,
    },
  }),
  ap_look: async (o, n) => {
    const pv = clipCua(n, o.pham_vi ?? o.phamVi);
    if (pv.loi) return { loi: pv.loi };
    const gop = layLuotGop() ?? `${TIEN_TO_LUOT}look-${Date.now()}`;
    const preset = o.preset === null || o.preset === undefined ? null : String(o.preset);
    if (preset !== null && preset !== 'khong' && preset !== 'giu' && !PRESET_LOOK[preset]) return { loi: `Không có look "${preset}" — có: ${Object.keys(PRESET_LOOK).join(', ')}.` };
    const clip = pv.id ? { clip: pv.id } : {};
    let d = n.duAn;
    if (preset !== 'giu') {
      const r = n.thucHien({ loai: 'apLook', preset, ...(typeof o.cuongDo === 'number' ? { cuongDo: o.cuongDo } : {}), ...clip }, gop);
      if (r.loi) return { loi: r.loi };
      d = r.duAn;
    }
    if (o.thayDoi && typeof o.thayDoi === 'object') {
      const r = n.thucHien({ loai: 'datLook', thayDoi: o.thayDoi as Partial<Look>, ...clip }, gop);
      if (r.loi) return { loi: r.loi };
      d = r.duAn;
    }
    const l = pv.id ? d.chuoi.find((c) => c.id === pv.id)?.look ?? d.look : d.look;
    return {
      ketQua: {
        ok: true, phamVi: pv.id ? `clip ${pv.id}` : 'du-an', look: tomTat(l),
        ghiChu: `${preset === null ? (pv.id ? 'Clip về theo look dự án.' : 'Đã bỏ look.') : preset === 'khong' ? 'Đã đặt không look.' : `Đã áp look "${PRESET_LOOK[preset]?.ten ?? preset}".`} Xem bằng xem_khung (khung bản xuất có look). Chỉnh tiếp: ap_look {preset: "giu", thayDoi: {...}} hoặc thuc_hien_lenh datLook.`
          + (l?.khungDen && ['9:16', '4:5'].includes(n.duAn.xuat.khung) ? ' Lưu ý: khung dọc + khung đen ⇒ dải đen rất dày; cân nhắc thayDoi {khungDen: ""}.' : ''),
      },
    };
  },
};
