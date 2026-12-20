/**
 * Dấu hiệu CuongThai (21/12/2026): chữ C mở + hai tia sáng — "học tới đâu, sáng tới đó".
 * Phẳng, một màu chữ (currentColor) + tím thương hiệu cho tia sáng; tia sáng lấp lánh nhẹ khi rê chuột
 * (tắt khi prefers-reduced-motion). Bản ô vuông (favicon/app) ở public/favicon.svg.
 */
import s from './chanTrang.module.css';

export default function DauHieuCuongThai({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className={s.dauHieu}>
      <path d="M41.71 19.88 A19 19 0 1 0 41.71 48.12" fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" />
      <path className={s.tia1} d="M48 4 C49.98 13.02 49.98 13.02 59 15 C49.98 16.98 49.98 16.98 48 26 C46.02 16.98 46.02 16.98 37 15 C46.02 13.02 46.02 13.02 48 4Z" fill="#5B3DF5" />
      <path className={s.tia2} d="M58.5 24.5 C59.31 28.19 59.31 28.19 63.0 29 C59.31 29.81 59.31 29.81 58.5 33.5 C57.69 29.81 57.69 29.81 54.0 29 C57.69 28.19 57.69 28.19 58.5 24.5Z" fill="#5B3DF5" />
    </svg>
  );
}
