'use client';
/** Mục "Tìm nhóm đồ án": lọc theo vị trí nhóm đang cần, tìm theo tên/môn/thành phố, xem bài của mình và bài đã lưu. */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { BanNho } from '@/components/cuongmini/ban/BanNho';
import { useAuthStore } from '@/store/authStore';
import { dienDan, type BaiGon, type TrangBai, type ViTri } from './api';
import { anhNguoi, cauLoi, luc, tenMa, tenViTri, type Dich } from './chu';
import s from './dienDan.module.css';

const LOC: ViTri[] = ['FE', 'BE', 'DESIGN', 'MARKETING', 'MOBILE', 'AI'];

export function DongBai({ b, tr, vi }: { b: BaiGon; tr: Dich; vi: boolean }) {
  const can = b.roles.filter((r) => r.filled < r.slots);
  return <Link className={s.dong} href={`/forum/tim-nhom/${b.id}`}>
    <UserAvatar user={anhNguoi(b.author)} size={46} />
    <span><strong>{b.title}</strong><span className={s.nhoDong}><em>{b.subject}</em>{b.city && <span>{b.city}</span>}{b.hours && <span>{b.hours}</span>}{b.hidden && <span>{tr('Đang bị ẩn', 'Hidden')}</span>}</span></span>
    <span className={s.can}>{b.open ? can.map((r) => <span key={r.id}>{tenViTri(r, tr)}</span>) : <span>{b.con ? tr('Đã ngừng nhận', 'Closed') : tr('Đã đủ người', 'Team is full')}</span>}</span>
    <span className={s.cuoi}><span><b>{b.co}/{b.tong}</b> {tr('thành viên', 'members')}</span><span>{b.replyCount ? tr(`${b.replyCount} trả lời`, `${b.replyCount} ${b.replyCount === 1 ? 'reply' : 'replies'}`) : tr('Chưa ai trả lời', 'No replies yet')}</span><span>{luc(b.activeAt, vi)}</span></span>
  </Link>;
}

export function DanhSach({ tr, vi }: { tr: Dich; vi: boolean }) {
  const daVao = useAuthStore((x) => !!x.user); const [can, datCan] = useState(''), [cua, datCua] = useState(''), [go, datGo] = useState(''), [tim, datTim] = useState(''), [trang, datTrang] = useState(1), [d, datD] = useState<TrangBai | null>(null), [loi, datLoi] = useState(''), [lan, datLan] = useState(0);
  useEffect(() => { const t = setTimeout(() => { datTim(go.trim()); datTrang(1); }, 350); return () => clearTimeout(t); }, [go]);
  useEffect(() => { let con = true; datLoi(''); dienDan.ds({ can, cua, tim, trang }).then((x) => { if (con) datD(x); }, (e) => { if (con) datLoi(cauLoi(e, tr)); }); return () => { con = false; }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [can, cua, tim, trang, lan]);
  const chon = (c: string, k = '') => { datCan(c); datCua(k); datTrang(1); }; const dangLoc = !!(can || cua || tim);
  return <>
    <div className={s.loc}><span>{tr('Đang cần:', 'Looking for:')}</span><button aria-pressed={!can && !cua} onClick={() => chon('')}>{tr('Tất cả', 'All')}</button>{LOC.map((c) => <button key={c} aria-pressed={can === c} onClick={() => chon(c)}>{tenMa(c, tr)}</button>)}
      {daVao && <><button aria-pressed={cua === 'toi'} onClick={() => chon('', 'toi')}>{tr('Bài của mình', 'My posts')}</button><button aria-pressed={cua === 'luu'} onClick={() => chon('', 'luu')}>{tr('Đã lưu', 'Saved')}</button></>}
      <input className={`${s.nhap} ${s.tim}`} type="search" value={go} onChange={(e) => datGo(e.target.value)} maxLength={80} placeholder={tr('Tìm môn, thành phố', 'Subject or city')} aria-label={tr('Tìm bài', 'Search posts')} /></div>
    {loi ? <div className={`${s.o} ${s.trong}`}><h2>{loi}</h2><button className={s.phu} onClick={() => datLan((x) => x + 1)}>{tr('Tải lại', 'Reload')}</button></div>
      : !d ? <div aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className={s.xuong} />)}</div>
      : d.items.length ? <ul className={`${s.o} ${s.ds}`}>{d.items.map((b) => <li key={b.id}><DongBai b={b} tr={tr} vi={vi} /></li>)}</ul>
      : <div className={`${s.o} ${s.trong}`}><BanNho ai="buddy" size={84} dang="xem" /><h2>{dangLoc ? tr('Chưa có bài nào khớp', 'Nothing matches yet') : tr('Chưa có nhóm nào đăng bài', 'No teams have posted yet')}</h2><p>{dangLoc ? tr('Bạn bỏ bớt điều kiện lọc, hoặc đăng bài để người khác tìm tới mình.', 'Remove a filter, or post so others can find you.') : tr('Bạn đang thiếu người cho đồ án? Đăng bài đầu tiên, ghi rõ vị trí cần và lịch làm việc.', 'Short of people for a project? Write the first post: say which roles you need and when you work.')}</p><Link className={s.chinh} href="/forum/tim-nhom/dang">{tr('Đăng bài tìm nhóm', 'Post a team search')}</Link></div>}
    {d && d.pages > 1 && <div className={s.sotrang}><button className={s.phu} disabled={trang <= 1} onClick={() => datTrang((x) => x - 1)}>{tr('Trang trước', 'Previous')}</button><span>{d.page}/{d.pages}</span><button className={s.phu} disabled={trang >= d.pages} onClick={() => datTrang((x) => x + 1)}>{tr('Trang sau', 'Next')}</button></div>}
  </>;
}
