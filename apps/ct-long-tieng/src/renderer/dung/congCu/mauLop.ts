/**
 * Công cụ Trợ lý nhóm CHỈNH MÀU NHIỀU LỚP (J6): `lop_mau` (đọc / thêm / sửa / xoá / đổi thứ tự lớp của dự án hoặc clip),
 * `khop_mau` (khớp màu clip theo clip/ảnh tham chiếu, báo ΔE00 trước/sau đo trên khung bản xuất), `do_kinh` (số tóm tắt
 * waveform / vectorscope / histogram). Đi qua lệnh `lopMau` ⇒ một lượt = một bước ⌘Z. Schema: resources/mcp/cong-cu/mau-lop.json.
 */
import { viTriTrongChuoi } from '../../../shared/chuoi';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { lopCoTacDung, MAU_LOP, type LenhLopMau, type LopMau } from '../../../shared/mauLop';
import { urlKho } from '../../cauNoi';
import { doKinh, khopMau, tomTatThongKe } from '../khopMau';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

/** "du-an" | "clip" (clip ở đầu phát) | id clip | số thứ tự clip (1 = đầu). */
function clipCua(n: NguCanhTroLy, v: unknown, macDinhClip = false): { id?: string; loi?: string } {
  if (v === undefined || v === null || v === '') return macDinhClip ? clipCua(n, 'clip') : {};
  if (v === 'du-an') return {};
  if (v === 'clip') {
    const vt = viTriTrongChuoi(n.duAn.chuoi, n.t);
    return vt ? { id: n.duAn.chuoi[vt.i].id } : { loi: 'Rãnh video trống.' };
  }
  const so = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : NaN;
  if (Number.isInteger(so) && so >= 1 && so <= n.duAn.chuoi.length && !n.duAn.chuoi.some((c) => c.id === String(v))) return { id: n.duAn.chuoi[so - 1].id };
  if (typeof v === 'string' && n.duAn.chuoi.some((c) => c.id === v)) return { id: v };
  return { loi: `Clip "${String(v)}" không có — dùng "clip" (đầu phát), số thứ tự 1..${n.duAn.chuoi.length} hoặc id (${n.duAn.chuoi.map((c) => c.id).join(', ')}).` };
}

const r2 = (x: number) => Math.round(x * 1000) / 1000;
export function tomTatLop(l: LopMau) {
  const b = (x: number[]) => (x.some((y) => Math.abs(y) > 1e-4) ? x.map(r2) : undefined);
  return {
    id: l.id, ten: l.ten, bat: l.bat, manh: l.manh, tacDung: lopCoTacDung(l),
    lift: b(l.lift), gamma: b(l.gamma), gain: b(l.gain), offset: b(l.offset),
    ...(l.phoiSang ? { phoiSang: l.phoiSang } : {}), ...(l.tuongPhan ? { tuongPhan: l.tuongPhan } : {}),
    ...(Object.values(l.cong).some((x) => x.length) ? { cong: l.cong } : {}), ...(l.sacBao.length ? { sacBao: l.sacBao } : {}),
    ...(Object.keys(l.hsl).length ? { hsl: l.hsl } : {}),
    ...(l.baoHoa ? { baoHoa: l.baoHoa } : {}), ...(l.nhietDo ? { nhietDo: l.nhietDo } : {}), ...(l.tint ? { tint: l.tint } : {}),
    ...(l.lut ? { lut: l.lut } : {}), ...(l.khop ? { khop: l.khop } : {}), matNa: l.matNa,
  };
}

export const CONG_CU_MAU_LOP: Record<string, XuLyCongCu> = {
  lop_mau: async (o, n) => {
    const hd = String(o.hanhDong ?? 'doc');
    const pv = clipCua(n, o.pham_vi ?? o.phamVi);
    if (pv.loi) return { loi: pv.loi };
    if (hd === 'doc') {
      return {
        ketQua: {
          mau: Object.entries(MAU_LOP).map(([ma, m]) => ({ ma, ten: m.ten, moTa: m.moTa })),
          duAn: (n.duAn.mauLop ?? []).map(tomTatLop),
          clip: n.duAn.chuoi.flatMap((c, i) => (c.mauLop?.length ? [{ id: c.id, thuTu: i + 1, lop: c.mauLop.map(tomTatLop) }] : [])),
          ghiChu: 'Lớp của clip áp trước, rồi lớp dự án, rồi look. Toạ độ mặt nạ chuẩn 0..1 theo khung ra — xem_khung trước để biết mặt người ở đâu.',
        },
      };
    }
    if (!['them', 'sua', 'xoa', 'thuTu', 'xoaHet'].includes(hd)) return { loi: `hanhDong "${hd}" không hợp lệ — doc | them | sua | xoa | thuTu | xoaHet.` };
    const gop = layLuotGop() ?? `${TIEN_TO_LUOT}mau-lop-${Date.now()}`;
    const lenh: LenhLopMau = {
      loai: 'lopMau', hanhDong: hd as LenhLopMau['hanhDong'],
      ...(pv.id ? { clip: pv.id } : {}),
      ...(typeof o.id === 'string' ? { id: o.id } : {}),
      ...(typeof o.mau === 'string' ? { mau: o.mau } : {}),
      ...(o.lop && typeof o.lop === 'object' ? { lop: o.lop as Partial<LopMau> } : {}),
      ...(o.thayDoi && typeof o.thayDoi === 'object' ? { thayDoi: o.thayDoi as LenhLopMau['thayDoi'] } : {}),
      ...(typeof o.viTri === 'number' ? { viTri: o.viTri } : {}),
    };
    const r = n.thucHien(lenh, gop);
    if (r.loi) return { loi: r.loi };
    const ds = (pv.id ? r.duAn.chuoi.find((c) => c.id === pv.id)?.mauLop : r.duAn.mauLop) ?? [];
    return { ketQua: { ok: true, phamVi: pv.id ? `clip ${pv.id}` : 'du-an', idMoi: r.idMoi ?? null, lop: ds.map(tomTatLop), ghiChu: 'Kiểm bằng xem_khung (khung bản xuất có lớp màu) hoặc do_kinh.' } };
  },
  khop_mau: async (o, n) => {
    const den = clipCua(n, o.den, true);
    if (den.loi || !den.id) return { loi: den.loi ?? 'Thiếu clip đích.' };
    let thamChieu: { clip: string } | { anh: string };
    if (typeof o.anh_kho === 'string' && o.anh_kho) thamChieu = { anh: urlKho(o.anh_kho) };
    else {
      const tu = clipCua(n, o.tu);
      if (tu.loi || !tu.id) return { loi: tu.loi ?? 'Thiếu tu (clip tham chiếu) hoặc anh_kho.' };
      if (tu.id === den.id) return { loi: 'Clip tham chiếu trùng clip đích.' };
      thamChieu = { clip: tu.id };
    }
    const gop = layLuotGop() ?? `${TIEN_TO_LUOT}khop-mau-${Date.now()}`;
    try {
      const k = await khopMau({ mucId: n.mucId, duAn: n.duAn, thamChieu, den: den.id, cach: o.cach === 'histogram' ? 'histogram' : 'thong-ke', ...(typeof o.manh === 'number' ? { manh: o.manh } : {}), thucHien: n.thucHien, gop });
      return {
        ketQua: {
          ok: true, den: den.id, thamChieu: 'clip' in thamChieu ? thamChieu.clip : o.anh_kho,
          deltaE00: { truoc: k.deTruoc, sau: k.deSau }, labTB: { thamChieu: tomTatThongKe(k.thamChieu), truoc: tomTatThongKe(k.truoc), sau: tomTatThongKe(k.sau) },
          lop: k.lop ? tomTatLop(k.lop) : null,
          ghiChu: 'ΔE00 giữa màu trung bình (Lab) đo trên khung bản xuất (3 mốc mỗi clip, trước look). < 2 ≈ khó thấy khác. Lớp "Khớp màu" (id khop-mau) sửa tay được bằng lop_mau sua (khop / manh).',
        },
      };
    } catch (e) { return { loi: (e as Error).message }; }
  },
  do_kinh: async (o, n) => {
    const t = typeof o.t === 'number' && Number.isFinite(o.t) ? o.t : n.t;
    try {
      const k = await doKinh(n.mucId, n.duAn, t);
      const loai = String(o.loai ?? 'tat-ca');
      const wf = { lumaMin: k.lumaMin, lumaMax: k.lumaMax, lumaTB: k.lumaTB, lumaP5: k.lumaP5, lumaP95: k.lumaP95, chayPhanTram: k.chay, denKitPhanTram: k.denKit };
      const vs = { baoHoaTB: k.baoHoaTB, tongDa: k.tongDa };
      return {
        ketQua: {
          t, donVi: 'luma % (Y\' 709, 0–100); baoHoaTB = độ dài CbCr trung bình ×100; tongDa.lech = độ lệch (độ) của màu da trung bình so với đường da 123° trên vectorscope (+ = ngả vàng/lục, − = ngả đỏ/tím).',
          ...(loai === 'waveform' || loai === 'tat-ca' ? { waveform: wf } : {}),
          ...(loai === 'vectorscope' || loai === 'tat-ca' ? { vectorscope: vs } : {}),
          ...(loai === 'histogram' || loai === 'tat-ca' ? { histogram16: k.histogram } : {}),
        },
      };
    } catch (e) { return { loi: (e as Error).message }; }
  },
};
