/**
 * Công cụ Trợ lý nhóm TỰ ZOOM THEO CON TRỎ (I6b): `tu_zoom_con_tro {mucDo?, toiDa?}` — đọc rãnh con trỏ của bản quay
 * (`window.ctlt.docConTro`), áp lệnh `tuZoomTheoConTro` (một bước ⌘Z) rồi báo các lượt zoom theo GIÂY DỰNG.
 * Dùng chung với nút ở giao diện (TuZoomConTro.tsx). Schema MCP: resources/mcp/cong-cu/tu-zoom.json.
 */
import { batDauClip } from '../../../shared/chuoi';
import type { DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { dungTai } from '../../../shared/toc';
import { tomTatTuZoom } from '../../../shared/tuZoom';
import { layLuotGop } from '../troLyCongCu';
import type { ThucHien } from '../TrinhDung';
import type { XuLyCongCu } from './index';

const tron = (x: number) => Math.round(x * 100) / 100;

/** Các lượt zoom của dự án theo giây DỰNG (mỗi clip của video chính một phần). */
export function luotZoomDung(d: DuAn): Array<{ tu: number; den: number; z: number; soChoDung: number }> {
  const dau = batDauClip(d.chuoi);
  const ra: Array<{ tu: number; den: number; z: number; soChoDung: number }> = [];
  d.chuoi.forEach((c, i) => {
    if (!c.tuZoom) return;
    for (const l of tomTatTuZoom(c.tuZoom)) {
      const tu = Math.max(c.a, l.tu);
      const den = Math.min(c.b, l.den);
      if (den - tu < 0.05) continue;
      ra.push({ tu: tron(dau[i] + dungTai(c, tu)), den: tron(dau[i] + dungTai(c, den)), z: l.z, soChoDung: l.soChoDung });
    }
  });
  return ra;
}

export async function apTuZoomConTro(n: { mucId: string; thucHien: ThucHien }, o: { mucDo?: unknown; toiDa?: unknown }, gop?: string | null): Promise<{ ketQua?: { soLuot: number; luot: ReturnType<typeof luotZoomDung> }; loi?: string }> {
  const r = await window.ctlt.docConTro(n.mucId);
  if (!r.ok || !r.mau) return { loi: r.loi ?? 'Không đọc được rãnh con trỏ.' };
  const x = n.thucHien({
    loai: 'tuZoomTheoConTro', mau: r.mau,
    ...(typeof o.mucDo === 'number' ? { mucDo: o.mucDo } : {}), ...(typeof o.toiDa === 'number' ? { toiDa: o.toiDa } : {}),
  }, gop);
  if (x.loi) return { loi: x.loi };
  const luot = luotZoomDung(x.duAn);
  return { ketQua: { soLuot: luot.length, luot } };
}

export const CONG_CU_TU_ZOOM: Record<string, XuLyCongCu> = {
  tu_zoom_con_tro: async (o, n) => {
    const r = await apTuZoomConTro(n, o, layLuotGop() ?? `${TIEN_TO_LUOT}tu-zoom-${Date.now()}`);
    if (r.loi || !r.ketQua) return { loi: r.loi ?? 'Lỗi.' };
    return {
      ketQua: {
        ...r.ketQua, luot: r.ketQua.luot.slice(0, 60),
        ghiChu: 'tu/den = giây DỰNG (timeline) lúc đã zoom hết mức → lúc về 1×. Xem thử bằng xem_khung ở giữa một lượt. Bỏ: thuc_hien_lenh {loai:"xoaTuZoom"}. Gọi lại với mucDo khác = thay kết quả cũ.',
      },
    };
  },
};
