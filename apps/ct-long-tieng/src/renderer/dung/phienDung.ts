/**
 * Phiên của MỘT lần mở trình dựng (một mục thư viện) — chặn việc của dự án này rơi sang dự án khác khi người dùng
 * (hoặc Claude Code) đổi dự án lúc còn việc dở.
 *
 * Trình dựng remount theo `key={mucDung}` mỗi lần đổi dự án. Trước đây:
 *  - sửa đổi trong 0,7 s cuối trước khi đổi dự án bị BỎ (cleanup chỉ `clearTimeout`, không lưu);
 *  - công cụ dài (cắt khoảng lặng, bắt nhịp, velocity, phụ đề…) đang chạy thì kết quả rơi vào trình dựng đã đóng: mất
 *    câm mà công cụ vẫn báo "Đã cắt 4 chỗ";
 *  - `mo_xuat` / `hook_ab` phát sự kiện `ctlt-mo-xuat` cho CỬA SỔ ⇒ trình dựng MỚI nhận và xuất dự án kia;
 *  - lượt Trợ lý trong app hỏi cho dự án X vẫn chạy tiếp, các lời gọi công cụ sau đó sửa dự án Y.
 * Module thuần (không React, không window) để test được bằng vitest.
 */

import { layCauDung } from '../../shared/huyMuc';

export const loiDaChuyen = (ten: string): string => `Bạn đã chuyển sang dự án khác — lệnh cho dự án "${ten.replace(/^\d{4}-\d{2}-\d{2} /, '')}" đã huỷ.`;

export interface PhienDung {
  mucId: string;
  conMo(): boolean;
  dong(): void;
  /** Câu lỗi khi việc của phiên đã đóng định áp kết quả. */
  loi(): string;
}

export function taoPhien(mucId: string, ten: () => string = () => mucId): PhienDung {
  let mo = true;
  return { mucId, conMo: () => mo, dong: () => { mo = false; }, loi: () => loiDaChuyen(ten() || mucId) };
}

type KetQua = { ketQua?: unknown; loi?: string };

/**
 * Chạy một lời gọi công cụ trong phiên: phiên đã đóng ⇒ không chạy; lượt AI đang chạy thuộc dự án khác ⇒ không chạy
 * (`kiemLuot`, chỉ cho lời gọi đến từ MCP); xong mà phiên đã đóng giữa chừng ⇒ trả lỗi thay cho kết quả (lệnh đã bị
 * trình dựng đóng từ chối, không có gì được áp).
 */
export async function goiTrongPhien(phien: PhienDung, chay: () => Promise<KetQua>, kiemLuot?: () => string | null): Promise<KetQua> {
  if (!phien.conMo()) return { loi: phien.loi() };
  const mucLuot = kiemLuot?.() ?? null;
  if (mucLuot && mucLuot !== phien.mucId) return { loi: loiDaChuyen(tenLuot.get(mucLuot) ?? mucLuot) };
  try {
    const r = await chay();
    // Việc nặng ở main bị dừng vì đổi dự án ⇒ trả nguyên câu "Đã dừng <việc> … để chạy lại." (có tên việc) cho MCP,
    // kể cả khi công cụ gói lỗi vào ketQua (vd reframe_theo_nguoi: lỗi theo từng clip).
    return phien.conMo() ? r : { loi: timCauDung(r) ?? phien.loi() };
  } catch (e) {
    if (!phien.conMo()) return { loi: phien.loi() };
    throw e;
  }
}

/** Câu "Đã dừng … để chạy lại." đầu tiên trong kết quả công cụ (duyệt chuỗi lồng nhau, có giới hạn). */
function timCauDung(x: unknown, sau = 0): string | null {
  if (typeof x === 'string') return layCauDung(x);
  if (!x || typeof x !== 'object' || sau > 5) return null;
  for (const v of Array.isArray(x) ? x.slice(0, 50) : Object.values(x).slice(0, 50)) {
    const c = timCauDung(v, sau + 1);
    if (c) return c;
  }
  return null;
}

/**
 * `mucId` tuỳ chọn trong tham số công cụ MCP: tách ra (công cụ không thấy nó); lệch mục đang mở ⇒ lỗi rõ, không chạy.
 * Không có `mucId` ⇒ giữ hành vi cũ (lệnh vào dự án đang mở) để Claude Code ngoài app không gãy.
 */
export function tachMucId(ts: unknown, mucDangMo: string, tenDangMo?: string): { ts: unknown; loi?: string } {
  if (!ts || typeof ts !== 'object' || Array.isArray(ts) || !('mucId' in ts)) return { ts };
  const { mucId, ...con } = ts as Record<string, unknown>;
  if (mucId === undefined || mucId === null || mucId === '' || mucId === mucDangMo) return { ts: con };
  const bo = (x: string) => x.replace(/^\d{4}-\d{2}-\d{2} /, '');
  return {
    ts: con,
    loi: `Lệnh gửi cho dự án "${bo(String(mucId))}" nhưng trình dựng đang mở "${bo(tenDangMo || mucDangMo)}" — đã huỷ, không sửa gì. Người dùng vừa đổi dự án: hỏi lại họ, hoặc mo_du_an đúng mục rồi gọi lại.`,
  };
}

// ── Lượt Trợ lý trong app gắn với mục lúc bắt đầu ──

const luotCuaMuc = new Map<string, { muc: string; huy?: () => void }>();
const tenLuot = new Map<string, string>();

/** Lượt (khoá `luot:ai-…`) bắt đầu cho mục `muc`; `huy` = dừng lượt (claude -p / CuongMini) khi đóng dự án đó. */
export function ganLuot(khoa: string, muc: string, huy?: () => void, ten?: string): void {
  luotCuaMuc.set(khoa, { muc, huy });
  if (ten) tenLuot.set(muc, ten);
}
export function boLuot(khoa: string): void { luotCuaMuc.delete(khoa); }
/** Mục mà lượt `khoa` thuộc về (null = không phải lượt của Trợ lý trong app, vd Claude Code ngoài app). */
export function mucCuaLuot(khoa: string | null): string | null { return khoa ? luotCuaMuc.get(khoa)?.muc ?? null : null; }
/** Đóng trình dựng của `muc` ⇒ dừng mọi lượt của nó; trả các khoá đã dừng (để gỡ khoá gộp ⌘Z đang treo). */
export function huyLuotCuaMuc(muc: string): string[] {
  const ds: string[] = [];
  for (const [k, v] of luotCuaMuc) {
    if (v.muc !== muc) continue;
    luotCuaMuc.delete(k);
    ds.push(k);
    try { v.huy?.(); } catch { /* lượt đã xong */ }
  }
  return ds;
}

// ── Tự lưu: hẹn sau `tre` ms, LƯU NGAY khi đóng / đổi dự án / tải lại ──

export interface TuLuu<T> {
  /** Trạng thái mới của dự án. Lần đầu = mốc đã có trên đĩa (không lưu). Trả true nếu vừa hẹn một lần lưu. */
  doi(d: T): boolean;
  /** Còn thay đổi chưa gửi ⇒ gửi ngay (đúng mục của phiên này). Trả true nếu có gửi. */
  xaNgay(): boolean;
  /** Còn thay đổi chưa gửi không. */
  conCho(): boolean;
}

export function taoTuLuu<T>(
  luu: (d: T) => void,
  tre = 700,
  hen: (f: () => void, ms: number) => unknown = (f, ms) => setTimeout(f, ms),
  bo: (h: unknown) => void = (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
): TuLuu<T> {
  let daGui: T | undefined;
  let co = false;
  let cho: T | undefined;
  let h: unknown = null;
  const gui = () => {
    if (h !== null) { bo(h); h = null; }
    if (cho === undefined) return false;
    const d = cho;
    cho = undefined;
    daGui = d;
    luu(d);
    return true;
  };
  return {
    doi(d) {
      if (!co) { co = true; daGui = d; return false; }
      if (d === daGui) { if (h !== null) { bo(h); h = null; } cho = undefined; return false; }
      cho = d;
      if (h !== null) bo(h);
      h = hen(() => { h = null; gui(); }, tre);
      return true;
    },
    xaNgay: gui,
    conCho: () => cho !== undefined,
  };
}
