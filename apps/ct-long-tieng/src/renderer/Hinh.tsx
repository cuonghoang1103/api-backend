/**
 * Hình vẽ dùng chung: con robot CuongMini (chép bản vẽ từ `frontend/src/components/cuongmini/CuongMiniRobot.tsx`,
 * bản tĩnh + tai nghe — "đang nghe để lồng tiếng") và bộ biểu tượng nét mảnh.
 */
import type { ReactNode } from 'react';

export function Robot({ size = 64, vui = false }: { size?: number; vui?: boolean }) {
  return (
    <svg className="robot" width={size} height={Math.round(size * 0.98)} viewBox="0 0 168 165" aria-hidden>
      <g>
        <rect x="62" y="130" width="19" height="20" rx="9.5" fill="#8b9bf5" />
        <rect x="87" y="130" width="19" height="20" rx="9.5" fill="#8b9bf5" />
      </g>
      <g>
        <rect x="52" y="103" width="64" height="36" rx="17" fill="#6b7cf0" />
        <rect x="62" y="111" width="44" height="21" rx="8" fill="#1b2142" />
        <path d="M70 117 l5 4 l-5 4" stroke="#7fe6c9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="80" y="123" width="14" height="3" rx="1.5" fill="#7fe6c9" />
      </g>
      <g className="robot-dau">
        <path d="M30 62 a26 26 0 0 1 20 -32 a30 30 0 0 1 30 -18 a30 30 0 0 1 30 16 a26 26 0 0 1 26 30 a24 24 0 0 1 -12 34 h-84 a24 24 0 0 1 -10 -30 z" fill="#8b9bf5" />
        <path d="M42 46 a20 20 0 0 1 17 -18 a22 22 0 0 1 15 4" stroke="#b9c4ff" strokeWidth="5.5" strokeLinecap="round" fill="none" opacity="0.55" />
        {/* Tai nghe */}
        <path d="M30 70 a54 54 0 0 1 108 0" stroke="#3d4aa8" strokeWidth="6" fill="none" strokeLinecap="round" />
        <rect x="22" y="62" width="16" height="30" rx="8" fill="#3d4aa8" />
        <rect x="130" y="62" width="16" height="30" rx="8" fill="#3d4aa8" />
        <rect x="40" y="50" width="88" height="54" rx="20" fill="#1b2142" />
        <rect x="40" y="50" width="88" height="54" rx="20" fill="none" stroke="#3d4aa8" strokeWidth="3" />
        {vui ? (
          <>
            <path d="M54 82 Q65 66 76 82" stroke="#7fe6c9" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M92 82 Q103 66 114 82" stroke="#7fe6c9" strokeWidth="6" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <path className="robot-mat" d="M54 74 h22 a2.5 2.5 0 0 1 2.5 2.5 v4 a13.5 13.5 0 0 1 -27 0 v-4 a2.5 2.5 0 0 1 2.5 -2.5 z" fill="#7fe6c9" />
            <path className="robot-mat" d="M92 74 h22 a2.5 2.5 0 0 1 2.5 2.5 v4 a13.5 13.5 0 0 1 -27 0 v-4 a2.5 2.5 0 0 1 2.5 -2.5 z" fill="#7fe6c9" />
          </>
        )}
      </g>
      <g>
        <rect x="36" y="104" width="18" height="31" rx="9" fill="#8b9bf5" />
        <rect x="114" y="104" width="18" height="31" rx="9" fill="#8b9bf5" />
      </g>
    </svg>
  );
}

const nen = (con: ReactNode, size = 18) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {con}
  </svg>
);

export const Icon = {
  micro: (s?: number) => nen(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>, s),
  thuVien: (s?: number) => nen(<><rect x="3" y="4" width="18" height="14" rx="2" /><path d="m10 9 5 2.5-5 2.5z" /><path d="M7 21h10" /></>, s),
  caiDat: (s?: number) => nen(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>, s),
  link: (s?: number) => nen(<><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>, s),
  tep: (s?: number) => nen(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>, s),
  taiLen: (s?: number) => nen(<><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>, s),
  taiVe: (s?: number) => nen(<><path d="M12 3v12M7 10l5 5 5-5" /><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>, s),
  thuMuc: (s?: number) => nen(<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />, s),
  phat: (s?: number) => nen(<path d="m7 4 13 8-13 8z" />, s),
  dung: (s?: number) => nen(<><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>, s),
  thuLai: (s?: number) => nen(<><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>, s),
  xoa: (s?: number) => nen(<><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></>, s),
  huy: (s?: number) => nen(<><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>, s),
  dong: (s?: number) => nen(<path d="M6 6l12 12M18 6 6 18" />, s),
  tim: (s?: number) => nen(<><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>, s),
  lui10: (s?: number) => nen(<><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><text x="12" y="15.5" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none">10</text></>, s),
  toi10: (s?: number) => nen(<><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /><text x="12" y="15.5" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none">10</text></>, s),
  toanManHinh: (s?: number) => nen(<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />, s),
  ngoai: (s?: number) => nen(<><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>, s),
  mayTinh: (s?: number) => nen(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>, s),
  dungPhim: (s?: number) => nen(<><path d="M4 20 14.5 9.5" /><path d="m13 6 5 5" /><path d="M16 3l5 5-2.5 2.5-5-5z" /><path d="M5 5h3M6.5 3.5v3M19 15h3M20.5 13.5v3" /></>, s),
  luoi: (s?: number) => nen(<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>, s),
  danhSach: (s?: number) => nen(<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />, s),
  keo: (s?: number) => nen(<><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></>, s),
  chu: (s?: number) => nen(<path d="M5 6V4.5h14V6M12 4.5V20M9 20h6" />, s),
  anh: (s?: number) => nen(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>, s),
  hinh: (s?: number) => nen(<><rect x="3" y="11" width="9" height="9" rx="1.5" /><circle cx="16.5" cy="7.5" r="4.5" /></>, s),
  nhan: (s?: number) => nen(<><path d="M20 12a8 8 0 1 1-8-8h8z" /><path d="M9 14.5a3.5 3.5 0 0 0 6 0M9.5 10h.01M14.5 10h.01" /></>, s),
  phuDe: (s?: number) => nen(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 15h4M13 15h4M7 11h10" /></>, s),
  loa: (s?: number) => nen(<><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></>, s),
  im: (s?: number) => nen(<><path d="M4 9v6h4l5 4V5L8 9z" /><path d="m17 9 5 5M22 9l-5 5" /></>, s),
  xuat: (s?: number) => nen(<><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>, s),
  hoanTac: (s?: number) => nen(<><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></>, s),
  lamLai: (s?: number) => nen(<><path d="m15 14 5-5-5-5" /><path d="M20 9H9a5 5 0 0 0 0 10h3" /></>, s),
  them: (s?: number) => nen(<path d="M12 5v14M5 12h14" />, s),
  mat: (s?: number) => nen(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>, s),
  matTat: (s?: number) => nen(<><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" /></>, s),
  bia: (s?: number) => nen(<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 15h18M7 19h4" /></>, s),
  khung: (s?: number) => nen(<><rect x="7" y="3" width="10" height="18" rx="1.5" /><rect x="2" y="7" width="20" height="10" rx="1.5" /></>, s),
  the: (s?: number) => nen(<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.5" /></>, s),
  danhDau: (s?: number) => nen(<path d="M20 6 9 17l-5-5" />, s),
  ba: (s?: number) => nen(<path d="M5 12h.01M12 12h.01M19 12h.01" />, s),
  sao: (s?: number) => nen(<><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>, s),
  len: (s?: number) => nen(<path d="m6 15 6-6 6 6" />, s),
  xuong: (s?: number) => nen(<path d="m6 9 6 6 6-6" />, s),
  quayLai: (s?: number) => nen(<path d="M15 18 9 12l6-6" />, s),
  hieuUng: (s?: number) => nen(<><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z" /><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 16l.6 1.4 1.4.6-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z" /></>, s),
  chuyenCanh: (s?: number) => nen(<><rect x="3" y="6" width="10" height="12" rx="1.5" /><path d="M16 6h3.5A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5H16" /><path d="m9 10 2 2-2 2" /></>, s),
  boLoc: (s?: number) => nen(<><circle cx="9" cy="9" r="5.5" /><circle cx="15" cy="9" r="5.5" /><circle cx="12" cy="15" r="5.5" /></>, s),
  dieuChinh: (s?: number) => nen(<><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>, s),
  mauDung: (s?: number) => nen(<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 9v12" /></>, s),
  ai: (s?: number) => nen(<><rect x="4" y="7" width="16" height="12" rx="3" /><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5" /></>, s),
  la: (s?: number) => nen(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></>, s),
  lua: (s?: number) => nen(<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1.5 2-2 3.5-2 5-1-1-2-3-2-5-3 2.5-6 6-6 9a7 7 0 0 0 7 7z" />, s),
  moc: (s?: number) => nen(<><path d="M6 4v16M18 4v16" /><path d="M6 12h12" /></>, s),
};
