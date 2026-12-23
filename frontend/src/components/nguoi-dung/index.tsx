'use client';
/**
 * Khung ảnh đại diện, tên và huy hiệu dùng chung cho mọi nơi hiện một người (23/12/2026).
 *
 *   <AnhNguoiDung src={u.avatarUrl} ten={ten} co={32} muc={u.muc} tinh={u.tinh} />
 *   <TenNguoiDung ten={ten} muc={u.muc} tinh={u.tinh} huyHieu="chu" />
 *
 * Người thường (`muc` trống) ⇒ ảnh và chữ trơn, không thêm lớp nào. `tinh` ⇒ còn khung, màu và huy hiệu, không chuyển động.
 */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from '@/context/LocaleContext';
import { useHieuUng } from './useHieuUng';
import { KIEU_MAC_DINH, NGUONG_LON, NHAN_MUC, type KieuKhung, type MucHoSo } from './muc';
import s from './nguoiDung.module.css';

export { docMuc, mucCuaToi } from './muc';
export type { CoMuc, KieuKhung, MucHoSo } from './muc';

const HINH: Record<MucHoSo, ReactNode> = {
  // kim cương · vương miện · mũ cử nhân · khiên có dấu tích
  pro: <path d="M7.2 4h9.6L21 9.4 12 20.5 3 9.4 7.2 4Zm.9 2L5.9 9h3.6l1-3H8.1Zm5.4 0 1 3h3.6l-2.2-3h-2.4Zm-1.5 9.6L13.9 11h-3.8l1.9 4.6Z" />,
  'vinh-vien': <path d="M3 7.5 7.4 11 12 4.5l4.6 6.5L21 7.5 19.3 17H4.7L3 7.5ZM5 18.6h14V21H5v-2.4Z" />,
  'giang-vien': <path d="M12 4 1.8 9 12 14l8-3.9V16h2V9L12 4ZM6 13.2V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.8l-6 2.9-6-2.9Z" />,
  'quan-tri': <path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Zm-1.2 13.6-3.4-3.4 1.5-1.5 1.9 1.9 4.3-4.3 1.5 1.5-5.8 5.8Z" />,
};
const Hinh = ({ muc }: { muc: MucHoSo }) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{HINH[muc]}</svg>;
const useVi = () => useTranslation().locale === 'vi';

const MAU = ['#6366f1', '#8b5cf6', '#db2777', '#dc2626', '#b45309', '#047857', '#0f766e', '#0369a1', '#2563eb', '#9333ea'];
function mauTheoTen(t: string): string { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return MAU[h % MAU.length]; }

export interface AnhNguoiDungProps {
  src?: string | null; ten: string; co?: number; muc?: MucHoSo | null; tinh?: boolean | null; kieu?: KieuKhung;
  /** Ẩn huy hiệu góc (chỗ đã có huy hiệu cạnh tên). */
  anDau?: boolean; className?: string;
  /** Cỡ (px) từ màn 1024px trở lên, khi khác `co`. */
  coRong?: number;
  /** Nội dung thay cho ảnh mặc định (vd. thành phần ảnh có sẵn của trang hồ sơ). */
  children?: ReactNode;
}

export function AnhNguoiDung({ src, ten, co = 32, muc, tinh, kieu = KIEU_MAC_DINH, anDau = false, className = '', coRong, children }: AnhNguoiDungProps) {
  const [hong, setHong] = useState(false);
  const lon = Math.max(co, coRong ?? 0) >= NGUONG_LON;
  const { ref, chay, luot, lan, chayLai } = useHieuUng(!!muc && !tinh, lon);
  const anh = children ?? (src && !hong
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={src} alt={ten} width={co} height={co} loading="lazy" decoding="async" onError={() => setHong(true)} />
    : <span className={s.chuDau} style={{ background: mauTheoTen(ten) }} role="img" aria-label={ten}>{(ten.trim()[0] ?? '?').toUpperCase()}</span>);
  const kieuDang = { '--co1': `${co}px`, '--co2': `${coRong ?? co}px`, '--lan': lan } as CSSProperties;
  if (!muc) return <span className={`${s.khung} ${className}`} style={kieuDang}><span className={s.anh}>{anh}</span></span>;
  return (
    <span ref={ref} className={`${s.khung} ${s.muc} ${className}`} data-muc={muc} data-kieu={kieu} data-chay={chay || undefined} style={kieuDang} onPointerEnter={chayLai}>
      <span className={s.hao} aria-hidden="true" />
      {kieu === 'huy-chuong' && <span className={s.vien2} aria-hidden="true" />}
      <span className={s.vong} aria-hidden="true"><span key={luot} className={s.xoay} /></span>
      <span className={s.anh}>{anh}</span>
      {chay && <span key={`t${luot}`} aria-hidden="true"><i className={`${s.tia} ${s.t1}`} /><i className={`${s.tia} ${s.t2}`} />{lon && <i className={`${s.tia} ${s.t3}`} />}</span>}
      {kieu === 'huy-chuong' && muc === 'vinh-vien' && <svg className={s.dinh} viewBox="0 0 48 26" aria-hidden="true"><path d="M3 5 13 15 24 2l11 13L45 5l-5 19H8L3 5Z" fill="#f0b429" stroke="#8a5a00" strokeWidth="1.4" strokeLinejoin="round" /><circle cx="24" cy="17" r="2.6" fill="#7c5cff" /></svg>}
      {!anDau && <span className={s.dau} aria-hidden="true"><Hinh muc={muc} /></span>}
    </span>
  );
}

/** Huy hiệu cạnh tên. `gon` = chỉ biểu tượng (chỗ hẹp), tên mức nằm ở nhãn cho trình đọc màn hình. */
export function HuyHieuMuc({ muc, gon = false }: { muc?: MucHoSo | null; gon?: boolean }) {
  const vi = useVi();
  if (!muc) return null;
  const n = NHAN_MUC[muc], ngu = vi ? 'vi' : 'en';
  return (
    <span className={`${s.chip} ${s.muc}`} data-muc={muc} data-gon={gon || undefined} title={n.day[ngu]} {...(gon ? { role: 'img', 'aria-label': n.day[ngu] } : {})}>
      <span className={s.chipDau} aria-hidden="true"><Hinh muc={muc} /></span>{!gon && n.ngan[ngu]}
    </span>
  );
}

export interface TenNguoiDungProps {
  ten: string; muc?: MucHoSo | null; tinh?: boolean | null; kieu?: KieuKhung; huyHieu?: 'chu' | 'gon' | 'khong';
  /** Tên dài được xuống dòng (đầu trang hồ sơ) thay vì cắt bằng dấu ba chấm. */
  xuongDong?: boolean; className?: string;
}

export function TenNguoiDung({ ten, muc, tinh, kieu = KIEU_MAC_DINH, huyHieu = 'chu', xuongDong = false, className = '' }: TenNguoiDungProps) {
  const { ref, chay, luot, lan, chayLai } = useHieuUng(!!muc && !tinh, xuongDong);
  if (!muc) return <span className={className}>{ten}</span>;
  return (
    <span ref={ref} className={`${s.ten} ${s.muc} ${className}`} data-muc={muc} data-kieu={kieu} data-chay={chay || undefined} data-xuong={xuongDong || undefined} style={{ '--lan': lan } as CSSProperties} onPointerEnter={chayLai}>
      <span className={s.boc}>
        <span className={s.chu}>{ten}</span>
        {chay && <span key={luot} className={s.quet} data-chu={ten} aria-hidden="true" />}
      </span>
      {huyHieu !== 'khong' && <HuyHieuMuc muc={muc} gon={huyHieu === 'gon'} />}
    </span>
  );
}
