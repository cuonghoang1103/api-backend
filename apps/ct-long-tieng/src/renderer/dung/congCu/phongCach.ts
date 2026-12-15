/**
 * L2 — công cụ Trợ lý `phong_cach`: HỌC THEO MẪU. hanhDong hoc | ds | xem | ap | doi_ten | xoa.
 * Đo ở main (`main/phongCach.ts`), phần thuần + áp ⇒ lệnh ở `shared/phongCach.ts`. Schema MCP: cong-cu/phong-cach.json.
 * Áp = một khoá lượt ⇒ cả lượt (màu + phụ đề + chuyển cảnh + nhịp + âm) là MỘT bước ⌘Z.
 */
import { kichThuocXuat, type DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { gopThongKe, type ThongKeLab } from '../../../shared/mauLop';
import {
  diemCatNhip, giayNhipAp, lenhApPhongCach, lenhZoomXenKe, moTaPhongCach, nhipKhongSuyDuoc, PHAN_AP, timPhongCach, type PhanApPC, type PhongCach,
} from '../../../shared/phongCach';
import { thongKeClip } from '../khopMau';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const chu = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

async function khungDoc(mucId: string, d: DuAn): Promise<boolean> {
  try {
    const md = await window.ctlt.docDuAn(mucId);
    const k = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
    return k.cao > k.rong * 1.3;
  } catch { return d.xuat.khung === '9:16'; }
}

/** Thống kê màu bản dựng: ≤ 4 clip rải đều (3 khung mỗi clip, khung màu thật trước look). */
async function thongKeDuAn(n: NguCanhTroLy): Promise<ThongKeLab | null> {
  const ds = n.duAn.chuoi;
  if (!ds.length) return null;
  const buoc = Math.max(1, Math.ceil(ds.length / 4));
  const tk: ThongKeLab[] = [];
  for (let i = 0; i < ds.length && tk.length < 4; i += buoc) {
    try { tk.push(await thongKeClip(n.mucId, n.duAn, ds[i].id)); } catch { /* clip không dựng được khung ⇒ bỏ qua */ }
  }
  return tk.length ? gopThongKe(tk) : null;
}

async function layDs(): Promise<PhongCach[]> { return (await window.ctlt.phongCachDoc()).ds; }

const hoc: XuLyCongCu = async (o) => {
  const anh = Array.isArray(o.anh) ? o.anh.filter((x): x is string => typeof x === 'string') : chu(o.anh) ? [chu(o.anh)] : [];
  const r = await window.ctlt.phongCachHoc({
    ...(chu(o.mucMau) ? { mucId: chu(o.mucMau) } : {}), ...(chu(o.tep) ? { tep: chu(o.tep) } : {}),
    ...(chu(o.link) ? { link: chu(o.link) } : {}), ...(anh.length ? { anh } : {}), ...(chu(o.moTa) ? { moTa: chu(o.moTa) } : {}),
    ...(chu(o.ten) ? { ten: chu(o.ten).slice(0, 60) } : {}),
  });
  if (!r.ok || !r.pc) return { loi: r.loi ?? 'Không học được phong cách.' };
  window.dispatchEvent(new CustomEvent('ctlt-phong-cach-doi'));
  return { ketQua: { id: r.pc.id, ten: r.pc.ten, tomTat: moTaPhongCach(r.pc), ...(r.doMat ? { giayDo: r.doMat } : {}), goiY: `Áp: phong_cach { hanhDong: "ap", id: "${r.pc.id}" }. Preset chỉ chứa số đo, không chứa hình / lời / chữ / nhạc của mẫu.` } };
};

const ap: XuLyCongCu = async (o, n) => {
  const khoa = chu(o.id) || chu(o.ten);
  if (!khoa) return { loi: 'Thiếu id (lấy bằng phong_cach { hanhDong: "ds" }).' };
  const pc = timPhongCach(await layDs(), khoa);
  if (!pc) return { loi: `Không có preset "${khoa}".` };
  const phan = (Array.isArray(o.phan) ? o.phan.filter((x): x is PhanApPC => PHAN_AP.includes(x as PhanApPC)) : [...PHAN_AP]);
  if (!phan.length) return { loi: `phan rỗng — chọn trong: ${PHAN_AP.join(', ')}.` };
  const cachMau = o.cachMau === 'look' || o.cachMau === 'ca-hai' ? o.cachMau : 'khop';
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}phong-cach-${Date.now()}`;
  const loi: string[] = [];
  const thongKeDich = phan.includes('mau') && pc.mau && cachMau !== 'look' ? await thongKeDuAn(n) : null;
  let soLenh = 0;
  const daLamNhip: string[] = [];
  const boQuaNhip: string[] = [];
  // NHỊP TRƯỚC, rồi mới phần còn lại: chuyển cảnh của preset cần chỗ nối — trước đây tính trên dự án 1 clip TRƯỚC khi
  // tách ⇒ luôn "dự án chỉ có 1 clip", preset "cắt nhanh + whip" chỉ tách mà không có chuyển cảnh nào (đo thật 16/12).
  if (phan.includes('nhip')) {
    if (!pc.nhip) boQuaNhip.push(pc.nguon.loai === 'chu' ? 'nhịp: mô tả không nói tới nhịp (nhanh / chậm / nhẹ nhàng…)' : pc.nguon.loai === 'anh' ? 'nhịp: học từ ảnh — không có số đo nhịp' : 'nhịp: preset không có số đo nhịp');
    else if (nhipKhongSuyDuoc(pc)) boQuaNhip.push('nhịp: mẫu là một cảnh quay liền (không cắt cảnh) — không suy ra được nhịp, giữ nguyên bản dựng');
    else if (!n.cauVi.length) boQuaNhip.push('nhịp: chưa có phụ đề / câu nói (tao_phu_de trước) — chỉ tách ở khe giữa hai câu');
    else {
      const ts = diemCatNhip(n.duAn, n.cauVi, pc);
      let tach = 0;
      for (const t of ts) { const k = n.thucHien({ loai: 'catTai', t }, gop); if (k.loi) loi.push(`catTai ${t}: ${k.loi}`); else tach += 1; }
      let zoom = 0;
      for (const l of lenhZoomXenKe(n.duAn, ts)) { const k = n.thucHien(l, gop); if (!k.loi) zoom += 1; }
      soLenh += tach + zoom;
      if (tach) daLamNhip.push(`nhịp: tách ${tach} chỗ ở khe giữa câu (~${(giayNhipAp(pc) ?? 0).toFixed(1)} s/đoạn), ${zoom} đoạn zoom chậm xen kẽ — không xoá gì`);
      else boQuaNhip.push('nhịp: bản dựng đã nhanh bằng mẫu, hoặc không có khe câu phù hợp');
    }
  }
  // n.duAn là getter ⇒ đã gồm các clip vừa tách.
  const r = lenhApPhongCach(n.duAn, pc, {
    thongKeDich, khungDoc: await khungDoc(n.mucId, n.duAn), phan, cachMau,
    ...(typeof o.manhMau === 'number' ? { manhMau: o.manhMau } : {}),
  });
  for (const l of r.lenh) { const k = n.thucHien(l, gop); if (k.loi) loi.push(`${l.loai}: ${k.loi}`); else soLenh += 1; }
  const daLam = [...daLamNhip, ...r.daLam];
  r.boQua.unshift(...boQuaNhip);
  return { ketQua: {
    preset: pc.ten, soLenh, daLam, boQua: r.boQua, goiY: r.goiY, ...(loi.length ? { loi } : {}),
    ghiChu: soLenh ? 'Một bước ⌘Z bỏ cả lượt áp. Nên xem_khung / tu_kiem để kiểm.' : 'Không có thay đổi nào.',
  } };
};

export const CONG_CU_PHONG_CACH: Record<string, XuLyCongCu> = {
  phong_cach: async (o, n) => {
    const hd = chu(o.hanhDong);
    if (hd === 'hoc') return hoc(o, n);
    if (hd === 'ap') return ap(o, n);
    if (hd === 'ds') {
      const r = await window.ctlt.phongCachDoc();
      return { ketQua: { tep: r.tep, ...(r.canhBao ? { canhBao: r.canhBao } : {}), ds: r.ds.map((x) => ({ id: x.id, ten: x.ten, nguon: x.nguon.loai, tao: x.taoLuc.slice(0, 10), tomTat: moTaPhongCach(x).split('\n').slice(1, 3).join(' ') })) } };
    }
    if (hd === 'xem') {
      const pc = timPhongCach(await layDs(), chu(o.id) || chu(o.ten));
      return pc ? { ketQua: { tomTat: moTaPhongCach(pc), preset: pc } } : { loi: 'Không có preset đó — xem phong_cach { hanhDong: "ds" }.' };
    }
    if (hd === 'doi_ten' || hd === 'xoa') {
      const r = await window.ctlt.phongCachSua(hd === 'xoa' ? 'xoa' : 'doi-ten', chu(o.id) || chu(o.ten), chu(o.tenMoi));
      if (!r.ok) return { loi: r.loi ?? 'Không sửa được.' };
      window.dispatchEvent(new CustomEvent('ctlt-phong-cach-doi'));
      return { ketQua: hd === 'xoa' ? `Đã xoá preset "${r.pc?.ten}".` : `Đã đổi tên thành "${r.pc?.ten}".` };
    }
    return { loi: 'hanhDong: hoc | ds | xem | ap | doi_ten | xoa.' };
  },
};
