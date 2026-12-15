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

/**
 * Bộ biểu tượng của app — vẽ tay một bộ, cùng một luật để nhìn ra "một nhà":
 *   lưới 24 · nét 1.5 · đầu/khớp tròn · không tô đặc (trừ nút phát/dừng) · không lấp lánh ✨, không đũa thần, không robot.
 * Cỡ mặc định 16px (panel); 14px trong thanh công cụ dày, 18px ở ray công cụ.
 */
const nen = (con: ReactNode, size = 16) => (
  <svg className="ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {con}
  </svg>
);

/** Dấu app trên thanh tiêu đề: khung hình + sóng tiếng — "lồng tiếng cho video". Đơn sắc, theo màu chữ. */
export function DauApp({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M7.5 10v4M10.5 8v8M13.5 9.5v5M16.5 11v2" />
    </svg>
  );
}

export const Icon = {
  micro: (s?: number) => nen(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>, s),
  thuVien: (s?: number) => nen(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M8 5v4M16 5v4" /></>, s),
  caiDat: (s?: number) => nen(<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>, s),
  link: (s?: number) => nen(<><path d="M10 14a4.5 4.5 0 0 0 6.4.2l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" /><path d="M14 10a4.5 4.5 0 0 0-6.4-.2l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" /></>, s),
  tep: (s?: number) => nen(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>, s),
  taiLen: (s?: number) => nen(<><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>, s),
  taiVe: (s?: number) => nen(<><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>, s),
  thuMuc: (s?: number) => nen(<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />, s),
  phat: (s?: number) => nen(<path d="M7.5 5v14l11-7z" fill="currentColor" />, s),
  dung: (s?: number) => nen(<><rect x="6.5" y="5" width="3.5" height="14" rx="0.75" fill="currentColor" /><rect x="14" y="5" width="3.5" height="14" rx="0.75" fill="currentColor" /></>, s),
  thuLai: (s?: number) => nen(<><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" /><path d="M4 4v4.5h4.5" /></>, s),
  xoa: (s?: number) => nen(<><path d="M4 6.5h16M9 6.5V4.5h6v2M6.5 6.5l1 13h9l1-13" /><path d="M10 10.5v5.5M14 10.5v5.5" /></>, s),
  huy: (s?: number) => nen(<><circle cx="12" cy="12" r="8.5" /><path d="m9 9 6 6M15 9l-6 6" /></>, s),
  dong: (s?: number) => nen(<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />, s),
  tim: (s?: number) => nen(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4" /></>, s),
  lui10: (s?: number) => nen(<><path d="M11 7 6 12l5 5" /><path d="M18 7l-5 5 5 5" /></>, s),
  toi10: (s?: number) => nen(<><path d="M13 7l5 5-5 5" /><path d="M6 7l5 5-5 5" /></>, s),
  toanManHinh: (s?: number) => nen(<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />, s),
  ngoai: (s?: number) => nen(<><path d="M14 4h6v6M20 4l-8.5 8.5" /><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></>, s),
  mayTinh: (s?: number) => nen(<><rect x="3" y="4.5" width="18" height="12" rx="1.5" /><path d="M8.5 20h7M12 16.5V20" /></>, s),
  /** Trang Dựng: các đoạn so le trên timeline (thay đũa thần lấp lánh). */
  dungPhim: (s?: number) => nen(<><path d="M3 6.5h9M15 6.5h6M3 12h4M10 12h11M3 17.5h12M18 17.5h3" /></>, s),
  luoi: (s?: number) => nen(<><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></>, s),
  danhSach: (s?: number) => nen(<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />, s),
  keo: (s?: number) => nen(<><circle cx="6" cy="6.5" r="2.5" /><circle cx="6" cy="17.5" r="2.5" /><path d="M20 4.5 8 15.5M14.2 13.6 20 19.5M8 8.5l3.2 2.9" /></>, s),
  chu: (s?: number) => nen(<path d="M5 7V5h14v2M12 5v14M9 19h6" />, s),
  anh: (s?: number) => nen(<><rect x="3" y="4.5" width="18" height="15" rx="1.5" /><circle cx="8.5" cy="9.5" r="1.75" /><path d="m21 15.5-4.5-4.5L7 19.5" /></>, s),
  hinh: (s?: number) => nen(<><rect x="3.5" y="11" width="9" height="9" rx="1" /><circle cx="16" cy="8" r="4.5" /></>, s),
  nhan: (s?: number) => nen(<><path d="M20 12a8 8 0 1 1-8-8h8z" /><path d="M9 14.5a3.5 3.5 0 0 0 6 0M9.5 10h.01M14.5 10h.01" /></>, s),
  phuDe: (s?: number) => nen(<><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M7 15h4M13.5 15H17M7 11.5h10" /></>, s),
  loa: (s?: number) => nen(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></>, s),
  im: (s?: number) => nen(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="m16 9.5 5 5M21 9.5l-5 5" /></>, s),
  xuat: (s?: number) => nen(<><path d="M12 14V3.5M7.5 8 12 3.5 16.5 8" /><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" /></>, s),
  hoanTac: (s?: number) => nen(<><path d="M9 13.5 4.5 9 9 4.5" /><path d="M4.5 9H15a4.5 4.5 0 0 1 0 9h-3" /></>, s),
  lamLai: (s?: number) => nen(<><path d="m15 13.5 4.5-4.5L15 4.5" /><path d="M19.5 9H9a4.5 4.5 0 0 0 0 9h3" /></>, s),
  them: (s?: number) => nen(<path d="M12 5v14M5 12h14" />, s),
  mat: (s?: number) => nen(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.75" /></>, s),
  matTat: (s?: number) => nen(<><path d="M3.5 3.5l17 17" /><path d="M10.6 5.6A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7M6.6 6.6A16 16 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9 9 0 0 0 5-1.5" /></>, s),
  bia: (s?: number) => nen(<><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M4 15h16M7.5 18h5" /></>, s),
  khung: (s?: number) => nen(<><rect x="7.5" y="3" width="9" height="18" rx="1.25" /><path d="M7.5 7.5H3.5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h4M16.5 7.5h4a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-4" /></>, s),
  the: (s?: number) => nen(<><path d="M3.5 12V4.5h7.5l9.5 9.5-7 7z" /><circle cx="7.75" cy="8.25" r="1.25" /></>, s),
  danhDau: (s?: number) => nen(<path d="M19.5 6.5 9.5 16.5 4.5 11.5" />, s),
  ba: (s?: number) => nen(<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" />, s),
  sao: (s?: number) => nen(<><rect x="8" y="8" width="12" height="12" rx="1.5" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></>, s),
  len: (s?: number) => nen(<path d="m6.5 14.5 5.5-5.5 5.5 5.5" />, s),
  xuong: (s?: number) => nen(<path d="m6.5 9.5 5.5 5.5 5.5-5.5" />, s),
  quayLai: (s?: number) => nen(<path d="M14.5 17.5 9 12l5.5-5.5" />, s),
  /** Hiệu ứng: ống kính + quầng (thay lấp lánh ✨). */
  hieuUng: (s?: number) => nen(<><circle cx="12" cy="12" r="4" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></>, s),
  chuyenCanh: (s?: number) => nen(<><rect x="3" y="6" width="9" height="12" rx="1.25" /><path d="M15 6h4.75A1.25 1.25 0 0 1 21 7.25v9.5A1.25 1.25 0 0 1 19.75 18H15" strokeDasharray="2 2.4" /><path d="m10 12 4 0M12.5 10l2 2-2 2" /></>, s),
  boLoc: (s?: number) => nen(<><circle cx="9" cy="9.5" r="5.25" /><circle cx="15" cy="9.5" r="5.25" /><circle cx="12" cy="14.5" r="5.25" /></>, s),
  dieuChinh: (s?: number) => nen(<><path d="M6 4v4M6 12v8M12 4v10M12 18v2M18 4v2M18 10v10" /><path d="M4 10h4M10 16h4M16 8h4" /></>, s),
  mauDung: (s?: number) => nen(<><rect x="3" y="4" width="18" height="16" rx="1.5" /><path d="M3 9h18M9 9v11" /></>, s),
  /** Trợ lý: bong bóng hội thoại có dấu nhắc lệnh (thay mặt robot). */
  ai: (s?: number) => nen(<><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" /><path d="m8 8.5 2.5 1.75L8 12M12.5 12H16" /></>, s),
  la: (s?: number) => nen(<><path d="M9.5 18h5M10.5 21h3" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></>, s),
  lua: (s?: number) => nen(<><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /><path d="m9 14.5 2 2 4-4" /></>, s),
  nguoi: (s?: number) => nen(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>, s),
  nhac: (s?: number) => nen(<><path d="M9 18V5.5l11-2V16" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></>, s),
  hoi: (s?: number) => nen(<><circle cx="12" cy="12" r="8.5" /><path d="M9.75 9.5a2.4 2.4 0 0 1 4.6.9c0 1.6-2.35 2.1-2.35 3.6M12 16.75h.01" /></>, s),
  moc: (s?: number) => nen(<path d="M7 4v16M7 4h10l-2.5 3.5L17 11H7" />, s),
};
