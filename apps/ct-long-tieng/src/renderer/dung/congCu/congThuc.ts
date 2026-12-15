/**
 * Đợt M2 — CÔNG THỨC (chip bấm nhanh của khung chat) cho Trợ lý / Claude Code ngoài app.
 *
 *  - danh_sach_cong_thuc  12 công thức dựng sẵn + "Công thức của tôi" kèm tình trạng chạy được (lý do khi không).
 *  - chay_cong_thuc       công thức có chuỗi công cụ chạy thẳng ⇒ chạy ngay trong renderer (MỘT bước ⌘Z, trả tóm tắt);
 *                         còn lại ⇒ trả `huongDan` (prompt của công thức) để model đang gọi tự làm bằng công cụ ctlt.
 *
 * Khung chat (CongThucChat.tsx) gọi chính công cụ này qua `goiCongCu` ⇒ cùng một đường chạy cho chip và cho MCP.
 * troLyCongCu + sổ đăng ký nạp ĐỘNG (chúng nhập tệp này ⇒ nhập tĩnh thành vòng lúc khởi tạo).
 */
import {
  CONG_CU_LOI, CONG_THUC_SAN, kiemCongThuc, promptDayDu, timCongThuc, tomTatKetQua,
  type CongThuc, type CongThucCuaToi, type KetQuaKiem, type NguCanhKiem,
} from '../../../shared/congThuc';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { tongDaiChuoi } from '../../../shared/chuoi';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const tl = () => import('../troLyCongCu');
const soDangKy = () => import('./index');

/** Sự kiện cửa sổ mỗi khi một bước của chuỗi chạy thẳng xong (khung chat hiện tiến độ). */
export const SU_KIEN_BUOC = 'ctlt-cong-thuc-buoc';
export interface BuocDaChay { congThuc: string; i: number; tong: number; nhan: string; ok: boolean; chu: string }

/** Công thức của tôi ⇒ dạng CongThuc (chỉ chạy qua AI). */
export const tuCuaToi = (c: CongThucCuaToi): CongThuc => ({ id: c.id, ten: c.ten, moTa: c.prompt, prompt: c.prompt, cheDo: c.cheDo, cuaToi: true, taoLuc: c.taoLuc });

export async function docCuaToi(): Promise<CongThuc[]> {
  try { return (await window.ctlt.congThucDoc()).ds.map(tuCuaToi); } catch { return []; }
}

export async function nguCanhKiem(n: NguCanhTroLy, coNao: boolean): Promise<NguCanhKiem> {
  const { CONG_CU_THEM } = await soDangKy();
  const khoLoai: Record<string, number> = {};
  for (const m of n.kho) khoLoai[m.loai] = (khoLoai[m.loai] ?? 0) + 1;
  return {
    congCu: new Set<string>([...CONG_CU_LOI, ...Object.keys(CONG_CU_THEM)]),
    coPhuDe: n.cauVi.length > 0,
    coNhacDuAn: n.duAn.amPhu.some((a) => a.kieu === 'nhac'),
    khoLoai,
    tongDai: tongDaiChuoi(n.duAn.chuoi),
    coNao,
  };
}

export type CongThucCoTinhTrang = CongThuc & KetQuaKiem;

export async function dsCoTinhTrang(n: NguCanhTroLy, coNao: boolean): Promise<CongThucCoTinhTrang[]> {
  const nc = await nguCanhKiem(n, coNao);
  return [...CONG_THUC_SAN, ...(await docCuaToi())].map((c) => ({ ...c, ...kiemCongThuc(c, nc) }));
}

/** Nút Dừng của khung chat (UI04-TROLY): chuỗi đang chạy làm nốt bước hiện tại rồi bỏ các bước sau. */
let yeuCauDung = false;
export const dungChuoi = (): void => { yeuCauDung = true; };

/** Chạy chuỗi công cụ của công thức ngay trong renderer. Cả chuỗi chung MỘT khoá lượt ⇒ một bước ⌘Z. */
export async function chayChuoi(ct: CongThuc, n: NguCanhTroLy): Promise<{ daLam: Array<{ nhan: string; ok: boolean; chu: string }>; soLoi: number; daDung?: boolean }> {
  yeuCauDung = false;
  const { xuLyCongCuTroLy, layLuotGop, datLuotGop } = await tl();
  const tuDat = !layLuotGop();
  const khoa = layLuotGop() ?? `${TIEN_TO_LUOT}ct-${ct.id}-${Date.now()}`;
  if (tuDat) datLuotGop(khoa);
  const daLam: Array<{ nhan: string; ok: boolean; chu: string }> = [];
  let daDung = false;
  try {
    const ds = ct.buoc ?? [];
    for (const [i, b] of ds.entries()) {
      if (yeuCauDung) { daDung = true; break; }
      // Bước sau dùng khoá lượt của bước trước (công cụ có thể tự đặt/xoá khoá riêng) ⇒ đặt lại trước mỗi bước.
      if (tuDat) datLuotGop(khoa);
      const r = await xuLyCongCuTroLy(b.cong, b.thamSo ?? {}, n);
      const buoc = { nhan: b.nhan ?? b.cong, ok: !r.loi, chu: tomTatKetQua(r) };
      daLam.push(buoc);
      window.dispatchEvent(new CustomEvent<BuocDaChay>(SU_KIEN_BUOC, { detail: { congThuc: ct.id, i, tong: ds.length, ...buoc } }));
    }
  } finally {
    if (tuDat && layLuotGop() === khoa) datLuotGop(null);
    yeuCauDung = false;
  }
  return { daLam, soLoi: daLam.filter((x) => !x.ok).length, ...(daDung ? { daDung } : {}) };
}

const danhSach: XuLyCongCu = async (o, n) => {
  const ds = await dsCoTinhTrang(n, o.coNao !== false);
  return { ketQua: {
    goiY: 'chay_cong_thuc { ten } — cach "truc-tiep" chạy ngay trong app (một bước ⌘Z); cach "ai" trả huongDan để bạn tự làm bằng các công cụ ctlt.',
    congThuc: ds.map((c) => ({
      id: c.id, ten: c.ten, moTa: c.moTa.slice(0, 200), loai: c.cuaToi ? 'cua-toi' : 'dung-san',
      chay: c.chay, ...(c.cach ? { cach: c.cach } : {}), ...(c.lyDo ? { lyDo: c.lyDo } : {}),
    })),
  } };
};

const chay: XuLyCongCu = async (o, n) => {
  const ten = typeof o.ten === 'string' ? o.ten : '';
  if (!ten.trim()) return { loi: 'Thiếu ten — lấy bằng danh_sach_cong_thuc.' };
  const tatCa = [...CONG_THUC_SAN, ...(await docCuaToi())];
  const ct = timCongThuc(tatCa, ten);
  if (!ct) return { loi: `Không có công thức "${ten}". Có: ${tatCa.map((c) => c.ten).join(' · ')}.` };
  const k = kiemCongThuc(ct, await nguCanhKiem(n, o.coNao !== false));
  if (!k.chay) return { loi: `Công thức "${ct.ten}" chưa chạy được: ${k.lyDo}` };
  const muon = o.cach === 'ai' ? 'ai' : o.cach === 'truc-tiep' ? 'truc-tiep' : null;
  if (k.cach === 'truc-tiep' && muon !== 'ai') {
    const { daLam, soLoi, daDung } = await chayChuoi(ct, n);
    const tong = ct.buoc?.length ?? daLam.length;
    return { ketQua: {
      congThuc: ct.ten, cach: 'truc-tiep', daLam, ...(daDung ? { daDung: true } : {}),
      tomTat: `${ct.ten}: ${daLam.filter((x) => x.ok).length}/${daDung ? tong : daLam.length} bước xong${soLoi ? `, ${soLoi} lỗi` : ''}${daDung ? ', đã dừng theo yêu cầu' : ''} — cả công thức là MỘT bước ⌘Z.`,
    } };
  }
  if (muon === 'truc-tiep') return { loi: `Công thức "${ct.ten}" không chạy thẳng được (cần AI${ct.dieuKien?.canPhuDe ? ' hoặc phụ đề' : ''}) — gọi lại không kèm cach.` };
  return { ketQua: {
    congThuc: ct.ten, cach: 'ai', cheDo: ct.cheDo ?? 'sua', huongDan: promptDayDu(ct),
    goiY: 'Làm đúng theo huongDan bằng các công cụ ctlt (Claude Code ngoài app: các lời gọi liền nhau gộp một bước ⌘Z), rồi tóm tắt cho người dùng.',
  } };
};

export const CONG_CU_CONG_THUC: Record<string, XuLyCongCu> = {
  danh_sach_cong_thuc: danhSach,
  chay_cong_thuc: chay,
};
