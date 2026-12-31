'use client';
/** Vỏ trang /forum: đầu trang + các mục. Mục đang mở nằm trên URL (?muc=) nên gửi link hay bấm quay lại đều đúng chỗ. */
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BanNho } from '@/components/cuongmini/ban/BanNho';
import { useLocaleContext } from '@/context/LocaleContext';
import { BaoXauAdmin, useLaAdmin } from './BaoXau';
import { DanhSach } from './DanhSach';
import ThongBao from './ThongBao';
import { TrangTri } from './TrangTri';
import s from './dienDan.module.css';

export function useDich() { const { locale } = useLocaleContext(); const vi = locale === 'vi'; return { vi, tr: (a: string, b: string) => (vi ? a : b) }; }

export default function DienDan() {
  const { tr, vi } = useDich(); const q = useSearchParams(), admin = useLaAdmin(); const x = q?.get('muc'), muc = x === 'thong-bao' || (x === 'bao-xau' && admin) ? x : 'tim-nhom';
  const mo = (m: string) => window.history.replaceState(null, '', m === 'tim-nhom' ? '/forum' : `/forum?muc=${m}`);
  const cac = [['tim-nhom', tr('Tìm nhóm đồ án', 'Find a team')], ['thong-bao', tr('Thông báo', 'Announcements')], ...(admin ? [['bao-xau', tr('Báo xấu', 'Reports')]] : [])] as const;
  return <main className={s.trang}><TrangTri /><div className={s.rong}>
    <div className={s.dau}><div><h1>{tr('Diễn đàn', 'Forum')}</h1><p>{tr('Tìm đồng đội cho đồ án và xem thông báo của web.', 'Find teammates for your project and read site announcements.')}</p></div>
      <div className={s.nhom} aria-hidden="true"><BanNho ai="builder" size={70} dang="nhan" /><BanNho ai="cuongmini" size={82} dang="noiChuyen" /><BanNho ai="translator" size={70} dang="nhan" /></div><Link className={s.chinh} href="/forum/tim-nhom/dang">{tr('Đăng bài tìm nhóm', 'Post a team search')}</Link></div>
    <div className={s.muc} role="tablist">{cac.map(([m, ten]) => <button key={m} role="tab" aria-selected={muc === m} onClick={() => mo(m)}>{ten}</button>)}</div>
    {muc === 'thong-bao' ? <ThongBao /> : muc === 'bao-xau' ? <BaoXauAdmin tr={tr} vi={vi} /> : <DanhSach tr={tr} vi={vi} />}
  </div></main>;
}
