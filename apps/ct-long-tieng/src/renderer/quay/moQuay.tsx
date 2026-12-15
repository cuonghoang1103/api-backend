/**
 * Lối vào hộp Quay (I1): một sự kiện cửa sổ ⇒ `HopQuay` (gắn MỘT lần ở App) tự mở. Trang nào muốn có nút Quay chỉ
 * thêm `<NutQuay />` — không phải truyền props qua các tầng.
 */

export const SU_KIEN_MO_QUAY = 'ctlt-mo-quay';
export const moQuay = (): void => { window.dispatchEvent(new CustomEvent(SU_KIEN_MO_QUAY)); };

/** Biểu tượng "quay": chấm tròn trong vòng. */
export const hinhQuay = (s = 14) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.75" fill="currentColor" stroke="none" />
  </svg>
);

export function NutQuay({ nho, chiHinh }: { nho?: boolean; chiHinh?: boolean }) {
  return (
    <button className={`nut${nho ? ' nho' : ''}${chiHinh ? ' vuong' : ''}`} onClick={moQuay} aria-label="Quay màn hình, camera, micro" data-goi-y="Quay màn hình + camera + micro ngay trong app — xong là có dự án dựng">
      {hinhQuay(nho ? 13 : 14)}{chiHinh ? null : ' Quay'}
    </button>
  );
}
