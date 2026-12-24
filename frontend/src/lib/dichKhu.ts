/**
 * Chữ giao diện hai ngôn ngữ cho khu viết sẵn tiếng Việt (/cv, /notes) — WEB-31, 22/12/2026.
 * `dn('Câu tiếng Việt {0}', x)` trả câu Việt, hoặc bản Anh trong từ điển của khu khi web đang ở tiếng Anh; câu chưa có bản
 * Anh thì hiện tiếng Việt. Chỉ dùng cho khung/nút/thông báo — KHÔNG bọc nội dung người dùng viết hay giá trị đem so sánh.
 *
 * - Ngôn ngữ giữ ở biến module nên `dn` gọi được cả ngoài component. Component phải gọi `useNgonNguDn()` khi: là trang gốc
 *   của khu, là NodeView của TipTap (vẽ qua portal, không vẽ lại theo cha), hoặc có `useMemo` chứa `dn` (đưa `nn` vào deps).
 * - Máy chủ luôn vẽ tiếng Anh, lượt gắn (hydrate) đầu cũng tiếng Anh cho khớp HTML, xong mới đổi theo cookie — như các trang
 *   dùng LocaleContext.
 * - App desktop không có cookie lẫn LocaleProvider: vỏ app đặt `__CT_NGON_NGU_APP__` (desktop/src/renderer/i18n/index.ts).
 * - Hằng số ở đầu module phải là getter (`get label() { return dn('…'); }`), không thì kẹt ngôn ngữ lúc nạp tệp.
 * - Một câu Việt mang hai nghĩa: thêm tiền tố ngữ cảnh, `dn('nhan|Thẻ')` ⇒ tiếng Việt vẫn hiện "Thẻ".
 * - Số nhiều tiếng Anh: `{0|row|rows}` chọn chữ theo tham số 0 (không in số); không truyền tham số ⇒ số nhiều.
 */
import { useSyncExternalStore } from 'react';
import { ghiNgonHien } from './dich';

export type NgonNguWeb = 'vi' | 'en';

export const docNgonNguWeb = (cookie: string): NgonNguWeb => (/(?:^|;\s*)locale=vi(?:;|$)/.test(cookie) ? 'vi' : 'en');

function docHien(): NgonNguWeb {
  const app = (globalThis as { __CT_NGON_NGU_APP__?: unknown }).__CT_NGON_NGU_APP__;
  if (app === 'vi' || app === 'en') return app;
  return typeof document === 'undefined' ? 'en' : docNgonNguWeb(document.cookie);
}

let hien: NgonNguWeb = 'en';
/** false = `hien` đang là 'en' tạm cho lượt gắn HTML máy chủ. */
let daDoc = false;
const nghe = new Set<() => void>();

/** Đọc ngôn ngữ thật. Gọi trước `dn` ở mã chạy theo sự kiện mà không có component nào của khu đang mở. */
export function dongBoNgonNgu(): NgonNguWeb {
  if (!daDoc) { hien = ghiNgonHien(docHien()); daDoc = true; }
  return hien;
}
/** React chỉ gọi hàm này ở máy chủ và lúc hydrate ⇒ `dn` trong lượt vẽ đó phải ra tiếng Anh như HTML máy chủ. */
const luotGan = (): NgonNguWeb => { hien = ghiNgonHien('en'); daDoc = false; return hien; };

if (typeof window !== 'undefined') {
  const doi = () => { hien = ghiNgonHien(docHien()); daDoc = true; nghe.forEach((f) => f()); };
  window.addEventListener('locale-changed', doi);
  window.addEventListener('ct-ngon-ngu', doi);
}

const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };

/** Vẽ lại component khi đổi ngôn ngữ; trả ngôn ngữ đang hiện. Đặt TRƯỚC mọi lời gọi `dn` trong component. */
export const useNgonNguDn = (): NgonNguWeb => useSyncExternalStore(dangKy, dongBoNgonNgu, luotGan);

export const dienCho = (cau: string, tham: unknown[]): string => cau
  .replace(/\{(\d)\|([^|{}]*)\|([^|{}]*)\}/g, (_m, i: string, mot: string, nhieu: string) => (Number(tham[Number(i)]) === 1 ? mot : nhieu))
  .replace(/\{(\d)\}/g, (m, i: string) => (Number(i) < tham.length ? String(tham[Number(i)]) : m));

/** `'nhan|Thẻ'` → `'Thẻ'`. */
export const boNguCanh = (cau: string): string => cau.replace(/^[a-z]{2,12}\|/, '');

/** Hàm dịch của một khu, gắn với từ điển Việt → Anh của khu đó. */
export const taoDn = (tuDien: Record<string, string>) =>
  (vi: string, ...tham: unknown[]): string => dienCho(hien === 'en' ? tuDien[vi] ?? boNguCanh(vi) : boNguCanh(vi), tham);

/** Mã ngôn ngữ cho ngày giờ, số. */
export const vungNgay = (): string => (hien === 'en' ? 'en-GB' : 'vi-VN');
