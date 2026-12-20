'use client';

/**
 * Tuỳ chỉnh từng đoạn chat: CHỦ ĐỀ màu (bong bóng mình + màu nhấn + nền) và
 * CẢM XÚC NHANH (nút 👍 khi ô soạn trống) — kiểu Messenger (21/12/2026).
 *
 * Lưu ở localStorage theo từng hội thoại, CHƯA đồng bộ lên máy chủ (luật đợt
 * này: không đổi schema). Hệ quả: chủ đề chỉ hiện trên trình duyệt đã chọn, và
 * người kia không thấy. Muốn đồng bộ: thêm khoá `theme`/`quickEmoji` vào cột
 * JSONB `preferences` của `MessageThread` (đã có, theo từng người xem) — xem
 * `setThreadPreference` ở messagingStore.
 *
 * Trang đầy đủ và khung chat nổi cùng đọc qua `useTuyChinhHoiThoai()` ⇒ đổi
 * chủ đề ở một nơi, nơi kia đổi theo ngay (sự kiện tự phát + sự kiện `storage`
 * cho tab khác).
 */
import { useSyncExternalStore, type CSSProperties } from 'react';

export interface ChuDeHoiThoai {
  id: string;
  ten: string;
  /** Nền bong bóng của mình (màu hoặc gradient CSS). */
  own: string;
  /** Màu nhấn: icon ô soạn, nút gọi, liên kết… */
  accent: string;
  /** Lớp nền khung chat (định nghĩa trong styles/tin-nhan.css). */
  nen?: string;
}

/** Chủ đề mặc định dùng biến CSS ⇒ tự đổi sắc theo giao diện sáng/tối. */
export const CHU_DE: ChuDeHoiThoai[] = [
  { id: 'mac-dinh', ten: 'Tím CuongThai', own: 'var(--ms-brand-own)', accent: 'var(--ms-brand)' },
  { id: 'bien', ten: 'Biển xanh', own: '#0a7cff', accent: '#0a7cff' },
  { id: 'dai-duong', ten: 'Đại dương', own: 'linear-gradient(180deg,#00b4ff 0%,#0063f2 100%)', accent: '#0a84ff', nen: 'ms-nen-bien' },
  { id: 'hoa-ca', ten: 'Hoa cà', own: 'linear-gradient(180deg,#a36bff 0%,#e8509a 100%)', accent: '#b44fd6' },
  { id: 'hoang-hon', ten: 'Hoàng hôn', own: 'linear-gradient(180deg,#ff9f1c 0%,#ef3e6d 55%,#9b2de0 100%)', accent: '#ea4a6a', nen: 'ms-nen-hoang-hon' },
  { id: 'dao', ten: 'Đào', own: 'linear-gradient(180deg,#ff9a5a 0%,#f7576c 100%)', accent: '#f0604d' },
  { id: 'la-non', ten: 'Lá non', own: 'linear-gradient(180deg,#34c46f 0%,#0f9a57 100%)', accent: '#16a35b' },
  { id: 'dem-sao', ten: 'Đêm sao', own: 'linear-gradient(180deg,#8a6bff 0%,#3f2bbf 100%)', accent: '#7a5cff', nen: 'ms-nen-sao' },
  { id: 'giay-kem', ten: 'Giấy kem', own: '#b5652f', accent: '#b5652f', nen: 'ms-nen-giay' },
  { id: 'oai-huong', ten: 'Oải hương', own: '#7f63ee', accent: '#7f63ee', nen: 'ms-nen-cham' },
];

export const CAM_XUC_NHANH_MAC_DINH = '👍';
export const LUA_CHON_CAM_XUC_NHANH = ['👍', '❤️', '😆', '🔥', '🎉', '🙏', '😍', '💯', '✨', '🥰', '😎', '🤝', '👏', '🌸', '☕', '🐻'];

export interface TuyChinh {
  chuDe?: string;
  camXuc?: string;
}

const KHOA = 'ct-tin-nhan-tuy-chinh';
const SU_KIEN = 'ct-tin-nhan-tuy-chinh';
const RONG: Record<string, TuyChinh> = {};
let boNho: Record<string, TuyChinh> | null = null;

function docKho(): Record<string, TuyChinh> {
  if (boNho) return boNho;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KHOA) : null;
    const v = raw ? JSON.parse(raw) : {};
    boNho = v && typeof v === 'object' ? v : {};
  } catch {
    boNho = {};
  }
  return boNho!;
}

function dangKy(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === KHOA) { boNho = null; cb(); } };
  window.addEventListener(SU_KIEN, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SU_KIEN, cb);
    window.removeEventListener('storage', onStorage);
  };
}

export function datTuyChinh(threadId: number, doi: TuyChinh): void {
  const cu = docKho();
  const moi = { ...cu, [threadId]: { ...cu[threadId], ...doi } };
  boNho = moi;
  try { localStorage.setItem(KHOA, JSON.stringify(moi)); } catch { /* chế độ riêng tư: chỉ giữ trong phiên */ }
  window.dispatchEvent(new Event(SU_KIEN));
}

export function timChuDe(id?: string | null): ChuDeHoiThoai {
  return CHU_DE.find((c) => c.id === id) ?? CHU_DE[0]!;
}

export function useTuyChinhHoiThoai(threadId: number | null | undefined): {
  chuDe: ChuDeHoiThoai;
  camXuc: string;
} {
  const kho = useSyncExternalStore(dangKy, docKho, () => RONG);
  const tc = threadId != null ? kho[threadId] : undefined;
  return { chuDe: timChuDe(tc?.chuDe), camXuc: tc?.camXuc || CAM_XUC_NHANH_MAC_DINH };
}

/** Style gắn lên gốc hội thoại: bong bóng mình + màu nhấn theo chủ đề. */
export function bienChuDe(c: ChuDeHoiThoai): CSSProperties {
  // `--ms-accent-soft` khai lại TẠI ĐÂY: biến tính từ biến khác được chốt ở
  // phần tử khai nó (.ms-root), đổi `--ms-accent` ở con thì bản "soft" không đổi theo.
  return {
    ['--ms-own' as string]: c.own,
    ['--ms-accent' as string]: c.accent,
    ['--ms-accent-soft' as string]: `color-mix(in srgb, ${c.accent} 13%, transparent)`,
  };
}

/* ── Thời gian kiểu Messenger ─────────────────────────────────────────── */

/** "vừa xong" · "5 phút" · "3 giờ" · "2 ngày" · "1 tuần" · "1 năm" — danh sách đoạn chat. */
export function thoiGianGon(iso?: string | null): string {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'vừa xong';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} phút`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày`;
  if (d < 365) return `${Math.floor(d / 7)} tuần`;
  return `${Math.floor(d / 365)} năm`;
}

const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const hai = (n: number) => String(n).padStart(2, '0');

/** Mốc giữa các cụm tin: "14:05" · "Hôm qua 14:05" · "T3 14:05" · "12/10/2026 14:05". */
export function nhanMocThoiGian(d: Date, now = new Date()): string {
  const gio = `${hai(d.getHours())}:${hai(d.getMinutes())}`;
  const dau = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const lechNgay = Math.round((dau(now) - dau(d)) / 86_400_000);
  if (lechNgay <= 0) return gio;
  if (lechNgay === 1) return `Hôm qua ${gio}`;
  if (lechNgay < 7) return `${THU[d.getDay()]} ${gio}`;
  return `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()} ${gio}`;
}

/** Hai tin cách nhau hơn chừng này thì chèn mốc thời gian ở giữa (Messenger ≈ 15 phút). */
export const KHOANG_MOC_MS = 15 * 60 * 1000;

/** Màu nền chữ cái đầu cho người chưa có ảnh — ổn định theo tên, dịu mắt cả hai giao diện. */
const BANG_MAU = ['#7c6cf2', '#e0699a', '#2f9e8f', '#e2873b', '#4a8fe7', '#9a6bd6', '#3ea76a', '#d65c5c'];
export function mauChuCai(ten: string): string {
  let h = 0;
  for (let i = 0; i < ten.length; i++) h = (h * 31 + ten.charCodeAt(i)) >>> 0;
  return BANG_MAU[h % BANG_MAU.length]!;
}

/** Dòng xem trước ở danh sách đoạn chat: "Bạn: …" / "đã gửi một ảnh" … */
export function xemTruocHoiThoai(
  lm: { content?: string | null; senderId: number; hasAttachment?: boolean; attachmentMime?: string | null } | null | undefined,
  selfId: number | null | undefined,
): string {
  if (!lm) return 'Chưa có tin nhắn';
  const laToi = selfId != null && lm.senderId === selfId;
  const ban = laToi ? 'Bạn: ' : '';
  const chu = lm.content?.trim();
  if (chu) return ban + chu;
  const dt = laToi ? 'Bạn đã gửi' : 'Đã gửi';
  if (lm.hasAttachment) {
    if (lm.attachmentMime?.startsWith('image/')) return `${dt} một ảnh`;
    if (lm.attachmentMime?.startsWith('audio/')) return `${dt} tin nhắn thoại`;
    if (lm.attachmentMime?.startsWith('video/')) return `${dt} một video`;
    return `${dt} một tệp`;
  }
  return `${dt} một nhãn dán`;
}
