'use client';

import s from './trochoi.module.css';

export type TamTrangGau = 'cho' | 'vui' | 'buon' | 'nghe' | 'wow';

/**
 * 🐻 Gấu — linh vật của mọi trò (vẽ SVG thuần, không ảnh ngoài). Tâm trạng đổi mắt/miệng; `phuKien` thêm đồ theo trò
 * (nón lá ngồi câu, tai nghe).
 */
export default function Gau({ tamTrang = 'cho', phuKien, size = 120, className }: {
  tamTrang?: TamTrangGau; phuKien?: 'non' | 'tai-nghe'; size?: number; className?: string;
}) {
  const vui = tamTrang === 'vui' || tamTrang === 'wow';
  const buon = tamTrang === 'buon';
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={`${s.gau} ${vui ? s.gauVui : ''} ${buon ? s.gauBuon : ''} ${className ?? ''}`} aria-hidden>
      <defs>
        <radialGradient id="gauLong" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#c98a55" />
          <stop offset="100%" stopColor="#9a5f33" />
        </radialGradient>
      </defs>
      {/* tai */}
      <circle cx="30" cy="30" r="15" fill="#9a5f33" /><circle cx="30" cy="30" r="8" fill="#f1c9a0" />
      <circle cx="90" cy="30" r="15" fill="#9a5f33" /><circle cx="90" cy="30" r="8" fill="#f1c9a0" />
      {/* thân */}
      <ellipse cx="60" cy="98" rx="34" ry="24" fill="url(#gauLong)" />
      <ellipse cx="60" cy="102" rx="20" ry="15" fill="#f6dcbd" />
      {/* đầu */}
      <ellipse cx="60" cy="54" rx="40" ry="36" fill="url(#gauLong)" />
      <ellipse cx="60" cy="66" rx="20" ry="15" fill="#f6dcbd" />
      {/* má */}
      <circle cx="33" cy="64" r="6" fill="#ff8f8f" opacity={vui ? 0.75 : 0.4} />
      <circle cx="87" cy="64" r="6" fill="#ff8f8f" opacity={vui ? 0.75 : 0.4} />
      {/* mắt */}
      {vui ? (
        <g fill="none" stroke="#2b1a10" strokeWidth="3.4" strokeLinecap="round">
          <path d="M39 51 q6 -7 12 0" /><path d="M69 51 q6 -7 12 0" />
        </g>
      ) : buon ? (
        <g fill="none" stroke="#2b1a10" strokeWidth="3.4" strokeLinecap="round">
          <path d="M39 49 q6 6 12 0" /><path d="M69 49 q6 6 12 0" />
        </g>
      ) : (
        <g className={s.gauMat}>
          <circle cx="45" cy="50" r={tamTrang === 'nghe' ? 5.5 : 4.6} fill="#2b1a10" /><circle cx="46.6" cy="48.2" r="1.6" fill="#fff" />
          <circle cx="75" cy="50" r={tamTrang === 'nghe' ? 5.5 : 4.6} fill="#2b1a10" /><circle cx="76.6" cy="48.2" r="1.6" fill="#fff" />
        </g>
      )}
      {/* mũi + miệng */}
      <ellipse cx="60" cy="61" rx="6" ry="4.4" fill="#2b1a10" />
      {tamTrang === 'wow'
        ? <ellipse cx="60" cy="72" rx="5" ry="6" fill="#7a2d2d" />
        : buon
          ? <path d="M52 74 q8 -6 16 0" fill="none" stroke="#2b1a10" strokeWidth="2.6" strokeLinecap="round" />
          : vui
            ? <path d="M50 68 q10 12 20 0 z" fill="#7a2d2d" stroke="#2b1a10" strokeWidth="2" strokeLinejoin="round" />
            : <path d="M52 69 q8 7 16 0" fill="none" stroke="#2b1a10" strokeWidth="2.6" strokeLinecap="round" />}
      {phuKien === 'non' && (
        <g>
          <path d="M14 30 L60 2 L106 30 Q60 40 14 30 Z" fill="#f2d48a" stroke="#c9a14c" strokeWidth="2" strokeLinejoin="round" />
          <path d="M36 21 L60 4 L84 21" fill="none" stroke="#c9a14c" strokeWidth="1.4" opacity="0.7" />
        </g>
      )}
      {phuKien === 'tai-nghe' && (
        <g>
          <path d="M20 52 Q20 10 60 10 Q100 10 100 52" fill="none" stroke="#3b3f52" strokeWidth="6" strokeLinecap="round" />
          <rect x="11" y="42" width="16" height="26" rx="8" fill="#ff6b6b" stroke="#3b3f52" strokeWidth="2.5" />
          <rect x="93" y="42" width="16" height="26" rx="8" fill="#ff6b6b" stroke="#3b3f52" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
