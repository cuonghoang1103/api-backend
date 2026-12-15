/**
 * Cờ "Giao diện 0.4" (UI04-KHUNG, 16/12/2026) — MỘT chỗ duy nhất đọc / ghi / áp cờ.
 *
 * - Bật ⇒ `<html class="ui-04">`: mọi style mới nằm dưới `html.ui-04 …` (ui04.css, ui04-troly.css) và các phần tử chỉ có ở
 *   0.4 (dải kênh, mixer dock, nhãn vùng, trạng thái trống) được dựng. Tắt ⇒ bỏ class, các phần tử đó không dựng ⇒ giao
 *   diện 0.3.1 y nguyên.
 * - Lưu ở `localStorage` như các tuỳ chọn giao diện khác của renderer (xem cauNoi.ts) — đọc ĐỒNG BỘ lúc khởi động nên
 *   không nháy giao diện cũ trước khi cài đặt từ main về. Mặc định BẬT cho 0.4.
 * - Đổi trong Cài đặt có hiệu lực ngay (không khởi động lại): `datUi04` áp class + báo mọi nơi dùng `useUi04`.
 * - Agent khác (Trợ lý AI) chỉ đọc cờ qua class trên `<html>`, không tạo cờ riêng.
 */
import { useSyncExternalStore } from 'react';

export const KHOA_UI04 = 'ctlt-ui-04';
export const LOP_UI04 = 'ui-04';
/** Giá trị khi chưa ai chọn: bản 0.4 mặc định dùng giao diện mới. */
export const UI04_MAC_DINH = true;

type KhoLuu = Pick<Storage, 'getItem' | 'setItem'>;
type GocHtml = { classList: Pick<DOMTokenList, 'toggle'> };

const khoMacDinh = (): KhoLuu | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };
const gocMacDinh = (): GocHtml | null => (typeof document === 'undefined' ? null : document.documentElement);

/** Đọc cờ: '1' bật, '0' tắt, thiếu / hỏng / không đọc được ⇒ mặc định. */
export function docUi04(kho: KhoLuu | null = khoMacDinh()): boolean {
  try {
    const v = kho?.getItem(KHOA_UI04);
    return v === '1' ? true : v === '0' ? false : UI04_MAC_DINH;
  } catch { return UI04_MAC_DINH; }
}

/** Áp cờ lên `<html>` (thêm / bỏ class `ui-04`). */
export function apUi04(bat: boolean, goc: GocHtml | null = gocMacDinh()): void {
  goc?.classList.toggle(LOP_UI04, bat);
}

let hien = docUi04();
const nghe = new Set<() => void>();

export const ui04Bat = (): boolean => hien;

/** Đổi cờ: ghi lại, áp class, báo mọi component đang dùng `useUi04`. */
export function datUi04(bat: boolean, kho: KhoLuu | null = khoMacDinh(), goc: GocHtml | null = gocMacDinh()): void {
  try { kho?.setItem(KHOA_UI04, bat ? '1' : '0'); } catch { /* chế độ riêng tư: vẫn đổi trong phiên */ }
  apUi04(bat, goc);
  if (bat === hien) return;
  hien = bat;
  for (const f of nghe) f();
}

/** Gọi MỘT lần lúc khởi động renderer (main.tsx), trước khi dựng React. */
export function khoiDongUi04(kho: KhoLuu | null = khoMacDinh(), goc: GocHtml | null = gocMacDinh()): boolean {
  hien = docUi04(kho);
  apUi04(hien, goc);
  return hien;
}

const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
/** Cờ hiện hành, vẽ lại khi Cài đặt đổi cờ. */
export function useUi04(): boolean { return useSyncExternalStore(dangKy, ui04Bat, ui04Bat); }

// Móc thử (CDP): bật / tắt giao diện 0.4 như công tắc Cài đặt — để chụp ảnh trước / sau.
if (typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__ctltUi04 = { bat: (b: boolean) => datUi04(b), la: ui04Bat };
