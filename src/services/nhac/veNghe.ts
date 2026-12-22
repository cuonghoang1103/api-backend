/**
 * VÉ NGHE — link nhạc ký tạm (MUS-14, 22/12/2026).
 *
 * Thẻ `<audio crossOrigin="anonymous">` không gửi cookie lẫn Bearer, nên quyền phải nằm trong chính link:
 *   /api/v1/music/stream/154?ve=<người>.<hết hạn>.<phạm vi>.<chữ ký>
 * Vé sống 10 phút, gắn với người dùng; mỗi lần gọi máy chủ còn hỏi lại `quyenNhac` nên hết Pro là vé vô dụng ngay.
 *
 * KHÔNG NGẮT GIỮA BÀI: trình duyệt nạp dần bằng nhiều yêu cầu Range cùng một link, có thể rơi vào lúc vé đã hết hạn.
 * Vé đã dùng cho bài X khi còn hạn thì vẫn phát tiếp được ĐÚNG bài X, miễn lần gọi trước cách đây ≤ 15 phút và cả lượt
 * ≤ 4 giờ (sổ nằm trong RAM; máy chủ khởi động lại thì trình phát tự xin vé mới rồi nhảy về đúng giây đang nghe).
 */
import crypto from 'node:crypto';
import { config } from '../../config/env.js';

export const VE_SONG_GIAY = 10 * 60;
const NOI_TIEP_MS = 15 * 60_000;
const LUOT_TOI_DA_MS = 4 * 3600_000;
const SO_TOI_DA = 5000;

/** `n` = mọi bài của trang nhạc · `s<id>` = đúng một bài nhạc gắn bài viết. */
export type PhamViVe = 'n' | `s${number}`;
export type KetQuaVe = { ok: true; userId: number | null } | { ok: false; lyDo: 'sai' | 'het-han' };

const khoa = crypto.createHmac('sha256', config.jwtSecret).update('ve-nghe-nhac-v1').digest();
const ky = (s: string) => crypto.createHmac('sha256', khoa).update(s).digest('base64url').slice(0, 27);

export function taoVe(userId: number | null, phamVi: PhamViVe = 'n', giay = VE_SONG_GIAY, bayGio = Date.now()): string {
  const than = `${(userId ?? 0).toString(36)}.${Math.floor(bayGio / 1000 + giay).toString(36)}.${phamVi}`;
  return `${than}.${ky(than)}`;
}

const dangPhat = new Map<string, { dau: number; cuoi: number }>();

/** Kiểm vé cho MỘT tệp (`tep` = id bài). Ghi nhận lượt phát để vé hết hạn giữa bài vẫn nghe hết bài đó. */
export function kiemVe(ve: string, phamVi: PhamViVe, tep: number, bayGio = Date.now()): KetQuaVe {
  const p = ve.split('.');
  if (p.length !== 4 || ve.length > 120) return { ok: false, lyDo: 'sai' };
  const than = p.slice(0, 3).join('.');
  const dung = Buffer.from(ky(than));
  const nhan = Buffer.from(p[3]!);
  if (dung.length !== nhan.length || !crypto.timingSafeEqual(dung, nhan) || p[2] !== phamVi) return { ok: false, lyDo: 'sai' };
  const userId = parseInt(p[0]!, 36) || null;
  const con = parseInt(p[1]!, 36) * 1000 > bayGio;
  const k = `${p[3]}|${tep}`;
  const l = dangPhat.get(k);
  if (!con && !(l && bayGio - l.cuoi <= NOI_TIEP_MS && bayGio - l.dau <= LUOT_TOI_DA_MS)) return { ok: false, lyDo: 'het-han' };
  if (l) l.cuoi = bayGio;
  else {
    if (dangPhat.size >= SO_TOI_DA) {
      for (const [kk, v] of dangPhat) if (bayGio - v.cuoi > NOI_TIEP_MS) dangPhat.delete(kk);
      if (dangPhat.size >= SO_TOI_DA) dangPhat.delete(dangPhat.keys().next().value!);
    }
    dangPhat.set(k, { dau: bayGio, cuoi: bayGio });
  }
  return { ok: true, userId };
}

/** Bỏ tham số `ve` khỏi link (trước khi phát link cho người khác trong phòng nghe chung). */
export function boVe(url: string): string {
  if (!/[?&]ve=/.test(url)) return url;
  return url.replace(/([?&])ve=[^&#]*(&?)/, (_m, d: string, sau: string) => (sau ? d : '')).replace(/[?&]$/, '');
}

/* ── App desktop cũ (trước 22/12/2026) ─────────────────────────────────────────────────────────────
 * Bản đã cài gọi thẳng `/stream/<id>` không vé. Muốn chúng còn nghe được mà không mở kho cho người lạ: mỗi khi app đó gọi
 * API nhạc CÓ đăng nhập và ĐƯỢC quyền thì nhớ (IP → tài khoản) 3 giờ; chỉ yêu cầu phát mang dấu app desktop, từ đúng IP đó,
 * mới dùng được, và quyền vẫn hỏi lại. Tắt hẳn khi mọi người đã cập nhật: NHAC_APP_CU=0. */
const APP_CU_MS = 3 * 3600_000;
const ipAppCu = new Map<string, { userId: number; den: number }>();
type CoTieuDe = { headers: Record<string, unknown>; ip?: string };

export function laAppDesktop(req: CoTieuDe): boolean {
  return /^app:\/\//.test(String(req.headers.origin ?? '')) || /\bElectron\//.test(String(req.headers['user-agent'] ?? ''));
}
export function nhoAppCu(req: CoTieuDe, userId: number, bayGio = Date.now()): void {
  if (process.env.NHAC_APP_CU === '0' || !req.ip || !laAppDesktop(req)) return;
  if (ipAppCu.size > 2000) for (const [k, v] of ipAppCu) if (v.den < bayGio) ipAppCu.delete(k);
  ipAppCu.set(req.ip, { userId, den: bayGio + APP_CU_MS });
}
export function nguoiTuAppCu(req: CoTieuDe, bayGio = Date.now()): number | null {
  if (process.env.NHAC_APP_CU === '0' || !req.ip || !laAppDesktop(req)) return null;
  const v = ipAppCu.get(req.ip);
  if (!v || v.den < bayGio) return null;
  v.den = bayGio + APP_CU_MS;
  return v.userId;
}

export function xoaSoVeChoTest(): void { dangPhat.clear(); ipAppCu.clear(); }
