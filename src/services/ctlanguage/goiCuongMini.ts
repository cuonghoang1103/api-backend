/**
 * CT Language — GỌI THOẠI CUONGMINI (bước 6, 13/11/2026).
 *
 * KHÔNG viết lại phòng trò chuyện: dùng nguyên `chayLuot` của web (`ielts/troChuyen/troChuyenLuong.service.ts` —
 * Whisper nghe ⇒ model chảy chữ ⇒ cắt câu ⇒ TTS từng câu, ba thứ tiếng, lùi cổng dự phòng, trần $/người/ngày). Chỗ này
 * chỉ thêm luật của app (docs mục 4 — user chốt 12/11): **AI là của Pro, bản miễn phí "vài lượt/ngày"**.
 *   · Free: `LUOT_FREE_NGAY` lượt NÓI mỗi ngày (giờ VN). Câu mở đầu (không audio) không tính — nó không gọi model.
 *   · Pro: không đếm ở đây (vẫn chịu trần 400 lượt/ngày + trần $ của `chayLuot`).
 *   · Chấm cả buổi (band/điểm): chỉ Pro.
 * Đếm trong RAM theo ngày — một tiến trình backend; khởi động lại thì đếm lại từ 0 (chấp nhận: lệch có lợi cho người dùng).
 */
import { AppError } from '../../middleware/errorHandler.js';
import { isProCtl } from './proThu.js';
import { dauNgayVn } from '../agent/anthropicChinhHang/hanMuc.js';
import { chamBuoi, chayLuot, type SuKienTC, type VaoLuot } from '../ielts/troChuyen/troChuyenLuong.service.js';
import { loiGiamKhao } from './thiNoi.js';
import { chuanBiLuotBai, dsDiemPhamVi, suKienPhu, type SuKienPhu } from './goiTheoBai.js';
import { baoCaoTheoBai, capNhatTienDo, docCheDo, docPhamVi, docTienDo, type BaoCaoTheoBai } from './goiTheoBaiThuan.js';
import type { KetQuaCham } from '../ielts/troChuyen/troChuyenLuong.service.js';

export const LUOT_FREE_NGAY = 10;
const dem = new Map<string, number>();
const khoa = (userId: number) => `${userId}:${dauNgayVn().toISOString().slice(0, 10)}`;
const daDung = (userId: number) => dem.get(khoa(userId)) ?? 0;

export async function luotGoi(userId: number) {
  const laPro = await isProCtl(userId);
  return { laPro, conLai: laPro ? null : Math.max(0, LUOT_FREE_NGAY - daDung(userId)), tran: laPro ? null : LUOT_FREE_NGAY };
}

export type SuKienGoi = SuKienTC | { type: 'luot'; conLai: number | null; laPro: boolean } | SuKienPhu;

/** Phụ thuộc ra ngoài — test thay bằng bản giả (không gọi AI, không đọc CSDL). */
export interface PhuThuocGoi {
  laPro: (userId: number) => Promise<boolean>;
  chay: typeof chayLuot;
  /** Thi nói: lời giám khảo của bước `buoc` (kiểm lượt thi đang mở của đúng người). Ném lỗi nếu không hợp lệ. */
  loiThi?: typeof loiGiamKhao;
  /** Gọi theo bài: dựng điểm phủ + chủ đề (test thay bằng dữ liệu bài giả). */
  chuanBiBai?: typeof chuanBiLuotBai;
}
const THAT: PhuThuocGoi = { laPro: isProCtl, chay: chayLuot, loiThi: loiGiamKhao, chuanBiBai: chuanBiLuotBai };

/**
 * Một lượt. Lượt free bị trừ TRƯỚC khi chạy (chặn hai yêu cầu song song lách trần), rồi HOÀN lại nếu lượt đó không
 * thành câu trả lời của AI: máy không nghe ra chữ (`nghe` rỗng — ồn, nói quá nhỏ) hoặc AI lỗi (`loi`).
 */
export async function chayLuotGoi(userId: number, vTho: VaoLuot & { nn?: unknown; luotThi?: unknown; buoc?: unknown; phamVi?: unknown; cheDo?: unknown; tienDo?: unknown }, gui: (e: SuKienGoi) => void, signal?: AbortSignal, pt: PhuThuocGoi = THAT) {
  // `loiSan` / `chuDeSan` chỉ máy chủ được đặt — xoá thứ app (có thể) gửi lên: không thì ai cũng mượn được máy đọc / viết prompt.
  const { loiSan: _bo, chuDeSan: _cd, ...v } = vTho;
  // THI NÓI với giám khảo AI (15/11/2026): app gửi `luotThi` (lượt đã mở ở /thi/noi/de/:id/bat-dau) + `buoc` (bước kế của
  // kịch bản). Không gọi model ⇒ KHÔNG tính vào 10 lượt nói miễn phí/ngày (giới hạn của thi nói là 1 đề/cấp/tuần, đếm lúc mở lượt).
  if (v.luotThi !== undefined) {
    let loi: { loi: string; nn: string };
    try { loi = await (pt.loiThi ?? loiGiamKhao)(userId, v.luotThi, v.buoc); }
    catch (e) { gui({ type: 'loi', lyDo: 'thi_noi', message: (e as Error).message.slice(0, 200) }); return; }
    gui({ type: 'luot', laPro: await pt.laPro(userId), conLai: null });
    await pt.chay(userId, { ...v, ngonNgu: loi.nn, lichSu: Array.isArray(v.lichSu) ? v.lichSu.slice(-2) : [], tiepTuc: false, loiSan: `[en]${loi.loi}[/en]` }, gui, signal);
    return;
  }
  const coNoi = !!v.audio?.length;
  // GỌI THEO BÀI (08/12/2026): app gửi `phamVi` {sach:'dekiru', bai:[…]} + `cheDo` + `tienDo` (lượt trước máy chủ trả ở sự
  // kiện `phu`). Dựng điểm phủ TRƯỚC khi trừ lượt — dữ liệu bài chưa tải được thì không mất lượt.
  let bai: Awaited<ReturnType<typeof chuanBiLuotBai>> | null = null;
  if (v.phamVi !== undefined && v.phamVi !== null) {
    try { bai = await (pt.chuanBiBai ?? chuanBiLuotBai)(v, !coNoi); }
    catch (e) {
      const coY = e instanceof AppError && e.statusCode < 500 || (e as AppError)?.statusCode === 503;
      gui({ type: 'loi', lyDo: 'bai', message: coY ? (e as Error).message.slice(0, 200) : 'Chưa tải được dữ liệu bài học — bạn thử lại sau nhé.' });
      return;
    }
  }
  const laPro = await pt.laPro(userId);
  const k = khoa(userId);
  let daTru = false;
  if (!laPro && coNoi) {
    if (daDung(userId) >= LUOT_FREE_NGAY) {
      gui({ type: 'loi', lyDo: 'can_pro', message: `Hôm nay bạn đã dùng hết ${LUOT_FREE_NGAY} lượt nói miễn phí. Nâng cấp Pro để gọi CuongMini thoải mái.` });
      return;
    }
    if (dem.size > 20_000) dem.clear();
    dem.set(k, (dem.get(k) ?? 0) + 1);
    daTru = true;
  }
  gui({ type: 'luot', laPro, conLai: laPro ? null : Math.max(0, LUOT_FREE_NGAY - daDung(userId)) });
  let hoan = false;
  const guiBoc = (e: SuKienTC) => {
    if (daTru && !hoan && ((e.type === 'nghe' && !e.text.trim()) || e.type === 'loi')) {
      hoan = true;
      dem.set(k, Math.max(0, (dem.get(k) ?? 1) - 1));
    }
    // Gọi theo bài: lượt xong ⇒ cập nhật điểm phủ từ JSON của model (dat/chuyen/sua) + chữ người học, gửi `phu` TRƯỚC `xong`.
    if (bai && e.type === 'xong' && coNoi) {
      const { td } = capNhatTienDo(bai.ds, bai.td, { meta: e.meta, nghe: e.nghe, keId: bai.ke?.id ?? null });
      gui(suKienPhu(bai.ds, td));
    }
    gui(e);
  };
  if (bai && !coNoi) gui(suKienPhu(bai.ds, bai.td));
  // App gửi `nn`; phòng của web đọc `ngonNgu`.
  await pt.chay(userId, { ...v, ngonNgu: bai ? 'ja' : v.ngonNgu ?? v.nn, ...(bai ? { chuDeSan: bai.chuDe } : {}) }, guiBoc, signal);
}

export async function chamBuoiGoi(userId: number, b: { nn?: unknown; ngonNgu?: unknown; chuDeId?: unknown; tenBai?: unknown; luot?: unknown; phamVi?: unknown; cheDo?: unknown; tienDo?: unknown }) {
  if (b.phamVi !== undefined && b.phamVi !== null) return chamTheoBai(userId, b);
  if (!(await isProCtl(userId))) throw new AppError('Chấm điểm cả buổi nói là tính năng Pro.', 403, 'CTL_CAN_PRO');
  return chamBuoi(userId, { ...b, ngonNgu: b.ngonNgu ?? b.nn });
}

/**
 * Kết buổi GỌI THEO BÀI: báo cáo phủ điểm theo bài (tính từ tiến độ — không gọi AI ⇒ cả bản free) + (Pro, đủ lượt) chấm
 * cả buổi bằng AI như phòng trò chuyện. `{ baoCao, cham, chamLyDo? }`.
 */
export async function chamTheoBai(userId: number, b: { luot?: unknown; phamVi?: unknown; cheDo?: unknown; tienDo?: unknown }, laPro: (u: number) => Promise<boolean> = isProCtl): Promise<{ baoCao: BaoCaoTheoBai; cham: KetQuaCham | null; chamLyDo?: string }> {
  const phamVi = docPhamVi(b.phamVi);
  if (!phamVi) throw new AppError('Chọn ít nhất một bài.', 400, 'CTL_BAI_SAI');
  const cheDo = docCheDo(b.cheDo);
  const { ds } = await dsDiemPhamVi(phamVi, cheDo);
  const baoCao = baoCaoTheoBai(phamVi, cheDo, ds, docTienDo(b.tienDo, ds));
  if (!(await laPro(userId))) return { baoCao, cham: null, chamLyDo: 'can_pro' };
  const r = await chamBuoi(userId, { ngonNgu: 'ja', tenBai: `できる日本語 Bài ${phamVi.bai.join(', ')} — mẫu câu và từ vựng của bài`, luot: b.luot });
  return 'lyDo' in r ? { baoCao, cham: null, chamLyDo: r.lyDo } : { baoCao, cham: r };
}
