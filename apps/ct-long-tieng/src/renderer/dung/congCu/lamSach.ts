/**
 * I3 — công cụ Trợ lý "Làm sạch tiếng thu".
 *  - lam_sach_tieng  đo (ồn nền dBFS, LUFS, đỉnh, RT60 ước lượng, học hồ sơ ồn từ đoạn im) ⇒ đặt các bước (hoặc tu_de_xuat)
 *                    ⇒ nghe thử A/B ở main (số đo gốc/đã làm sạch) ⇒ áp vào dự án (một bước ⌘Z, trong lượt Trợ lý nếu có).
 *  - doc_lam_sach    đọc cấu hình đang áp + phép đo / bản nghe thử gần nhất + đề xuất theo phép đo.
 */
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { chuanHoaLamSach, coLamSach, deXuatLamSach, LS_MAC_DINH, type LamSachThu } from '../../../shared/lamSachThu';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import { chenhLech, doanTaiDauPhat, doTieng, ganDo, ngheThu, trangThaiLamSach } from '../lamSachDung';
import type { XuLyCongCu } from './index';

const GHI_CHU = 'Khử vang là GẦN ĐÚNG (cổng phổ: cắt đuôi vang sau âm tiết, không tách vang chồng lên lời). Bản xuất dùng đúng chuỗi lọc đã nghe thử; bật thì thay khuNhieu + lamRoGiong. "Nghe như bản xuất" (WebAudio) không mô phỏng các bước này — nghe bằng A/B.';

function tomTat(c: LamSachThu | undefined) {
  if (!c) return null;
  const b = (x: { bat: boolean; muc: string }) => (x.bat ? x.muc : false);
  return { bat: c.bat, khuOn: b(c.khuOn), khuVang: b(c.khuVang), tho: b(c.tho), eq: c.eq.bat ? c.eq.preset : false, nen: b(c.nen), daHocOn: !!c.hoSo, mucLoi: c.mucLoi ?? null, nenDb: c.nenDb ?? null };
}

const docLamSach: XuLyCongCu = async (_o, n) => {
  const c = n.duAn.amThanh.lamSach;
  const s = trangThaiLamSach.mucId === n.mucId ? trangThaiLamSach : null;
  return {
    ketQua: {
      dangAp: coLamSach(c), cauHinh: tomTat(c),
      do: s?.do ? { ...s.do, hoSo: s.do.hoSo ? 'có (15 dải)' : null } : null,
      ngheThuGanNhat: s?.nghe ? { doan: [s.nghe.a, s.nghe.b], nguon: s.nghe.nguon, goc: s.nghe.doGoc, sach: s.nghe.doSach, chenh: chenhLech(s.nghe) } : null,
      deXuat: s?.do ? deXuatLamSach(s.do).lyDo : 'Chưa đo — gọi lam_sach_tieng {do:true, ap_dung:false}.',
      ghiChu: GHI_CHU,
    },
  };
};

const lamSachTieng: XuLyCongCu = async (o, n: NguCanhTroLy) => {
  if (n.duAn.amThanh.ranh === 'tat') return { loi: 'Dự án đang để "Không tiếng" — bật rãnh âm thanh trước.' };
  if (o.tat === true) {
    const gop = layLuotGop() ?? `${TIEN_TO_LUOT}lam-sach-${Date.now()}`;
    const k = n.thucHien({ loai: 'datAmThanh', lamSach: { bat: false } }, gop);
    return k.loi ? { loi: k.loi } : { ketQua: { daTat: true } };
  }
  const nguon = typeof o.nguon === 'string' ? o.nguon : (doanTaiDauPhat(n.duAn, n.t)?.nguon ?? '');
  const di = o.doan_im as { a?: unknown; b?: unknown } | undefined;
  const doanIm = di && typeof di.a === 'number' && typeof di.b === 'number' ? { a: di.a, b: di.b } : null;
  let c: LamSachThu = { ...(n.duAn.amThanh.lamSach ?? LS_MAC_DINH), bat: true };
  // Đo khi được bảo, khi chỉ đoạn im, khi muốn đề xuất, hoặc khi chưa có số đo nào cho nguồn này.
  let x = trangThaiLamSach.mucId === n.mucId && trangThaiLamSach.nguon === nguon ? trangThaiLamSach.do : null;
  if (o.do === true || doanIm || (!x && o.do !== false && (o.tu_de_xuat === true || !c.hoSo))) {
    const r = await doTieng(n.mucId, n.duAn, nguon, doanIm);
    if (r.loi) return { loi: r.loi };
    x = r.do ?? null;
  }
  let lyDo: string[] | undefined;
  if (o.tu_de_xuat === true && x) { const r = deXuatLamSach(x); c = { ...r.cauHinh, bat: true }; lyDo = r.lyDo; }
  c = ganDo(c, x);
  const sua: Record<string, unknown> = {};
  for (const [k, ten] of [['khuOn', 'khu_on'], ['khuVang', 'khu_vang'], ['tho', 'tho'], ['nen', 'nen'], ['eq', 'eq']] as const) if (o[ten] !== undefined) sua[k] = o[ten];
  c = chuanHoaLamSach({ ...c, ...sua, bat: true }, c) ?? c;
  if (!coLamSach(c)) return { loi: 'Không bước nào bật.' };
  let ngheThuKq: unknown = null;
  if (o.nghe_thu !== false) {
    const doan = typeof o.tu === 'number'
      ? (() => { const d = doanTaiDauPhat(n.duAn, n.t, typeof o.dai === 'number' ? o.dai : 15, nguon); return d ? { ...d, a: o.tu as number, b: (o.tu as number) + (typeof o.dai === 'number' ? o.dai : 15) } : null; })()
      : doanTaiDauPhat(n.duAn, n.t, typeof o.dai === 'number' ? o.dai : 15, nguon);
    if (!doan) return { loi: 'Không tìm được đoạn để nghe thử.' };
    const r = await ngheThu(n.mucId, doan, c);
    if (r.loi || !r.nghe) return { loi: r.loi ?? 'Không nghe thử được.' };
    ngheThuKq = { doan: [r.nghe.a, r.nghe.b], nguon: r.nghe.nguon, goc: r.nghe.doGoc, sach: r.nghe.doSach, chenh: chenhLech(r.nghe), nghe: 'Người dùng nghe A/B ở thẻ Âm thanh › Làm sạch tiếng thu.' };
  }
  let daAp = false;
  if (o.ap_dung !== false) {
    const gop = layLuotGop() ?? `${TIEN_TO_LUOT}lam-sach-${Date.now()}`;
    const k = n.thucHien({ loai: 'datAmThanh', lamSach: c as unknown as Record<string, unknown> }, gop);
    if (k.loi) return { loi: k.loi };
    daAp = true;
  }
  return {
    ketQua: {
      daAp, cauHinh: tomTat(c),
      do: x ? { lufs: x.lufs, nenDb: x.nenDb, dinhDb: x.dinhDb, rt60: x.rt60, doanIm: x.doanIm ?? null, daHocOn: !!x.hoSo } : null,
      ...(lyDo ? { lyDo } : {}), ngheThu: ngheThuKq, ghiChu: GHI_CHU,
    },
  };
};

export const CONG_CU_LAM_SACH: Record<string, XuLyCongCu> = { lam_sach_tieng: lamSachTieng, doc_lam_sach: docLamSach };
