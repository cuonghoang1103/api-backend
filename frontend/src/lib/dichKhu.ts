/**
 * Chữ giao diện hai ngôn ngữ cho khu viết sẵn tiếng Việt (/cv, /notes) — WEB-31, 22/12/2026.
 * `dn('Câu tiếng Việt {0}', x)` trả câu Việt, hoặc bản Anh trong từ điển của khu khi web đang ở tiếng Anh; câu chưa có bản
 * Anh thì hiện tiếng Việt. Chỉ dùng cho khung/nút/thông báo — KHÔNG bọc nội dung người dùng viết hay giá trị đem so sánh.
 *
 * Ngôn ngữ đọc từ cookie `locale` (như LocaleContext) và giữ ở biến module, nên gọi được cả ngoài component. Trang gọi
 * `useTranslation()` để vẽ lại khi đổi ngôn ngữ; layout của khu bọc `KhuDaNgu` để không vẽ ở máy chủ (tránh lệch HTML).
 * Hằng số ở đầu module phải là getter (`get label() { return dn('…'); }`), không thì kẹt ngôn ngữ lúc nạp tệp.
 */
export type NgonNguWeb = 'vi' | 'en';

export const docNgonNguWeb = (cookie: string): NgonNguWeb => (/(?:^|;\s*)locale=vi(?:;|$)/.test(cookie) ? 'vi' : 'en');

let hien: NgonNguWeb = typeof document === 'undefined' ? 'en' : docNgonNguWeb(document.cookie);
if (typeof window !== 'undefined') window.addEventListener('locale-changed', () => { hien = docNgonNguWeb(document.cookie); });

export const dienCho = (cau: string, tham: unknown[]): string =>
  tham.length ? cau.replace(/\{(\d)\}/g, (m, i: string) => (Number(i) < tham.length ? String(tham[Number(i)]) : m)) : cau;

/** Hàm dịch của một khu, gắn với từ điển Việt → Anh của khu đó. */
export const taoDn = (tuDien: Record<string, string>) =>
  (vi: string, ...tham: unknown[]): string => dienCho(hien === 'en' ? tuDien[vi] ?? vi : vi, tham);

/** Mã ngôn ngữ cho ngày giờ, số. */
export const vungNgay = (): string => (hien === 'en' ? 'en-GB' : 'vi-VN');
