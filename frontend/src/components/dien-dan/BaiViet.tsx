'use client';
/** Trang một bài tìm nhóm: đầu bài có ô tóm tắt, thân bài chia mục, đơn ứng tuyển (chủ bài), trả lời, cột phải dẫn sang bài học. */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Bell, Bookmark, Heart, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/UserAvatar';
import { BanNho } from '@/components/cuongmini/ban/BanNho';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/store/authStore';
import { pickLang } from '@/lib/utils';
import { dienDan, type BaiDay, type Nguoi, type TraLoi } from './api';
import { HopBaoXau, useLaAdmin } from './BaoXau';
import { anhNguoi as dang, cauLoi, khoaNenHoc, luc, ngayGon, tachDong, tenMa, tenNguoi, tenViTri, type Dich } from './chu';
import { useDich } from './DienDan';
import { DayCo, TrangTri, useDipVui } from './TrangTri';
import s from './dienDan.module.css';

function Doan({ t }: { t: string | null | undefined }) { const d = tachDong(t); return d.length > 1 ? <ul>{d.map((x, i) => <li key={i}>{x}</li>)}</ul> : d.length ? <p>{d[0]}</p> : null; }
function CotNguoi({ n, vai, children }: { n: Nguoi; vai?: string; children?: React.ReactNode }) { return <aside className={s.ng}><UserAvatar user={dang(n)} size={76} linkToProfile /><Link className={s.tenNg} href={`/profile/${n.id}/v2`}>{tenNguoi(n)}</Link>{vai && <small>{vai}</small>}{children}</aside>; }

function HopUngTuyen({ b, tr, dong, xong }: { b: BaiDay; tr: Dich; dong: () => void; xong: () => Promise<unknown> }) {
  const con = b.roles.filter((r) => r.filled < r.slots); const [r, datR] = useState(con[0]?.id ?? 0), [l, datL] = useState(''), [ban, datBan] = useState(false);
  const gui = async () => { datBan(true); try { await dienDan.ungTuyen(b.id, r, l); toast.success(tr('Đã gửi cho trưởng nhóm', 'Sent to the team lead')); await xong(); dong(); } catch (e) { toast.error(cauLoi(e, tr)); datBan(false); } };
  return <Modal open onClose={dong} title={tr('Ứng tuyển vào nhóm', 'Apply to this team')} description={tr('Chỉ người đăng bài đọc được lời nhắn này.', 'Only the person who posted can read this message.')} footer={<button className={s.chinh} style={{ background: '#4c5ad3' }} disabled={ban || l.trim().length < 10} onClick={gui}>{tr('Gửi ứng tuyển', 'Send application')}</button>}>
    <div className={s.hop}><div className={s.chonVt} role="radiogroup" aria-label={tr('Vị trí', 'Role')}>{con.map((x) => <label key={x.id}><input type="radio" name="vt" checked={r === x.id} onChange={() => datR(x.id)} />{tenViTri(x, tr)}<small>{tr(`Còn ${x.slots - x.filled} chỗ`, `${x.slots - x.filled} left`)}</small></label>)}</div>
      <textarea className={s.nhap} rows={5} maxLength={1000} value={l} onChange={(e) => datL(e.target.value)} aria-label={tr('Lời nhắn', 'Message')} placeholder={tr('Bạn đã làm gì, rảnh lúc nào, liên hệ qua đâu', 'What you have built, when you are free, how to reach you')} /></div></Modal>;
}

function MotTraLoi({ r, so, b, tr, vi, lam, bao }: { r: TraLoi; so: number; b: BaiDay; tr: Dich; vi: boolean; lam: (v: () => Promise<unknown>) => void; bao: () => void }) {
  return <article id={`tl-${r.id}`} className={`${s.o} ${s.mot} ${r.hidden ? s.mo2 : ''}`}><CotNguoi n={r.author} vai={r.authorId === b.authorId ? tr('Người đăng bài', 'Post author') : undefined} /><div className={s.than}><div className={s.moc}><time dateTime={r.createdAt}>{luc(r.createdAt, vi)}</time><span>#{so}</span></div>
    <p className={s.nguyen}>{r.body}</p>{r.hidden && <p><b>{tr('Đang bị ẩn', 'Hidden')}</b>{r.hiddenReason && `: ${r.hiddenReason}`}</p>}
    <div className={s.cuoiBai}><button className={r.thanked ? s.bat : ''} aria-pressed={r.thanked} onClick={() => lam(() => dienDan.camOn(b.id, r.id))}><Heart fill={r.thanked ? 'currentColor' : 'none'} />{tr('Cảm ơn', 'Thanks')}{r.thanks > 0 && ` (${r.thanks})`}</button>{r.canDelete && !b.mine && !r.hidden && <button onClick={() => { if (window.confirm(tr('Xoá trả lời này?', 'Delete this reply?'))) lam(() => dienDan.xoaTraLoi(r.id)); }}>{tr('Xoá', 'Delete')}</button>}<button className={s.phai} onClick={bao}>{tr('Báo xấu', 'Report')}</button></div></div></article>;
}

export default function BaiViet({ id }: { id: number }) {
  const { tr, vi } = useDich(), router = useRouter(), daVao = useAuthStore((x) => !!x.user), admin = useLaAdmin(), vui = useDipVui();
  const [b, dat] = useState<BaiDay | null>(null), [loi, datLoi] = useState(''), [ung, datUng] = useState(false), [bao, datBao] = useState<{ r?: number } | null>(null), [viet, datViet] = useState(''), [ban, datBan] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tai = useCallback(() => dienDan.bai(id).then((x) => { dat(x); datLoi(''); }, (e) => datLoi(cauLoi(e, tr))), [id]);
  useEffect(() => { void tai(); }, [tai]);
  const canVao = (v: () => void) => () => { if (daVao) v(); else router.push(`/login?redirect=${encodeURIComponent(`/forum/tim-nhom/${id}`)}`); };
  const lam = (v: () => Promise<unknown>) => { canVao(async () => { try { await v(); await tai(); } catch (e) { toast.error(cauLoi(e, tr)); } })(); };
  if (loi && !b) return <main className={s.trang}><div className={s.rong}><div className={`${s.o} ${s.trong}`} style={{ marginTop: 18 }}><BanNho ai="buddy" size={84} dang="xem" /><h2>{loi}</h2><Link className={s.phu} href="/forum">{tr('Về diễn đàn', 'Back to the forum')}</Link></div></div></main>;
  if (!b) return <main className={s.trang} aria-busy="true"><div className={s.rong}><div className={s.xuong} style={{ height: 260, marginTop: 18 }} /><div className={s.xuong} style={{ height: 480 }} /></div></main>;

  const khoa = khoaNenHoc(b.roles.map((r) => r.code)), don = b.myApplication, cho = b.tong <= 12;
  const gui = canVao(async () => { datBan(true); try { await dienDan.traLoi(id, viet); datViet(''); await tai(); } catch (e) { toast.error(cauLoi(e, tr)); } finally { datBan(false); } });
  const an = () => { const ly = window.prompt(tr('Lý do ẩn bài (người đăng sẽ thấy)', 'Why hide it (the author will see this)')); if (ly !== null) lam(() => dienDan.an('topic', id, true, ly)); };
  return <main className={s.trang}><TrangTri /><div className={s.rong}><div className={s.luoi}><div className={s.cot}>
    <header className={`${s.o} ${s.dauBai}`}><nav className={s.duong}><Link href="/forum">{tr('Diễn đàn', 'Forum')}</Link><i /><Link href="/forum">{tr('Tìm nhóm đồ án', 'Find a team')}</Link><i /><span>{b.subject}</span></nav>
      <h1><span className={`${s.nhan} ${b.open ? '' : s.nhanDong}`}>{b.open ? tr('Tìm nhóm', 'Team search') : b.con ? tr('Đã ngừng nhận', 'Closed') : tr('Đã đủ người', 'Team is full')}</span>{b.title}</h1>
      <p className={s.ai}><Link href={`/profile/${b.author.id}/v2`}>{tenNguoi(b.author)}</Link><time dateTime={b.createdAt}>{luc(b.createdAt, vi)}</time><span>{tr(`${b.replyCount} trả lời`, `${b.replyCount} ${b.replyCount === 1 ? 'reply' : 'replies'}`)}</span></p>
      <div className={s.tom}><div><small>{tr('Thành viên', 'Members')}</small><b>{b.co}/{b.tong}{b.con > 0 && tr(`, còn ${b.con} chỗ`, `, ${b.con} open`)}</b>{cho && <span className={s.cho} aria-hidden="true">{Array.from({ length: b.tong }, (_, i) => <i key={i} className={i < b.co ? s.co : ''} />)}</span>}</div>
        {b.hours && <div><small>{tr('Thời gian', 'Time')}</small><b>{b.hours}</b></div>}{(b.city || b.meet) && <div><small>{tr('Gặp mặt', 'Meeting')}</small><b>{[b.city, b.meet].filter(Boolean).join(', ')}</b></div>}{b.deadline && <div><small>{tr('Hạn đăng ký', 'Apply by')}</small><b>{ngayGon(b.deadline, vi)}</b></div>}</div>
      <div className={s.nut}>{b.mine ? <><Link className={s.chinh} href={`/forum/tim-nhom/dang?sua=${id}`}>{tr('Sửa bài', 'Edit post')}</Link><button className={s.phu} onClick={() => lam(() => dienDan.dongMo(id, b.status !== 'OPEN'))}>{b.status === 'OPEN' ? tr('Ngừng nhận người', 'Stop taking people') : tr('Nhận người lại', 'Reopen')}</button><button className={`${s.phu} ${s.nguy}`} onClick={() => { if (window.confirm(tr('Xoá bài này cùng mọi trả lời và đơn ứng tuyển? Không lấy lại được.', 'Delete this post with all replies and applications? This cannot be undone.'))) void dienDan.xoa(id).then(() => router.push('/forum'), (e) => toast.error(cauLoi(e, tr))); }}>{tr('Xoá bài', 'Delete post')}</button></>
        : <>{don ? don.status === 'PENDING' ? <button className={s.phu} onClick={() => lam(() => dienDan.rutDon(id))}>{tr('Rút đơn ứng tuyển', 'Withdraw application')}</button> : null : b.open && <button className={s.chinh} onClick={canVao(() => datUng(true))}>{tr('Ứng tuyển', 'Apply')}</button>}
          <button className={`${s.phu} ${b.follow ? s.bat : ''}`} aria-pressed={b.follow} onClick={() => lam(() => dienDan.danhDau(id, { follow: !b.follow }))}><Bell />{b.follow ? tr('Đang theo dõi', 'Following') : tr('Theo dõi', 'Follow')}</button><button className={`${s.phu} ${b.saved ? s.bat : ''}`} aria-pressed={b.saved} onClick={() => lam(() => dienDan.danhDau(id, { saved: !b.saved }))}><Bookmark fill={b.saved ? 'currentColor' : 'none'} />{b.saved ? tr('Đã lưu', 'Saved') : tr('Lưu', 'Save')}</button></>}
        {admin && <button className={`${s.phu} ${s.nguy}`} onClick={b.hidden ? () => lam(() => dienDan.an('topic', id, false)) : an}>{b.hidden ? tr('Hiện lại bài', 'Unhide post') : tr('Ẩn bài (admin)', 'Hide post (admin)')}</button>}</div></header>

    {b.hidden && <div className={`${s.o} ${s.bao}`}><b>{tr('Bài đang bị ẩn', 'This post is hidden')}</b>{b.hiddenReason && `: ${b.hiddenReason}`}. {tr('Chỉ bạn và quản trị viên còn thấy.', 'Only you and the admins can see it.')}</div>}
    {don && <div className={`${s.o} ${s.bao}`} role="status"><b>{don.status === 'ACCEPTED' ? tr('Nhóm đã nhận bạn', 'The team accepted you') : don.status === 'DECLINED' ? tr('Nhóm chưa nhận bạn lần này', 'The team did not accept you this time') : tr('Đã gửi, đang chờ nhóm trả lời', 'Sent, waiting for the team')}</b>. {don.status === 'ACCEPTED' && <Link className={s.bat} href={`/profile/${b.author.id}/v2`}>{tr('Mở trang trưởng nhóm để nhắn tin', 'Open the lead’s profile to message them')}</Link>}</div>}

    {b.applications && b.applications.length > 0 && <section className={`${s.o} ${s.don}`}><h2>{tr('Người ứng tuyển', 'Applicants')}</h2><ul>{b.applications.map((d) => { const r = b.roles.find((x) => x.id === d.roleId), day = !!r && r.filled >= r.slots; return <li key={d.id}><UserAvatar user={dang(d.user)} size={40} linkToProfile /><div><b>{tenNguoi(d.user)}</b> <small>{r && tenViTri(r, tr)}, {luc(d.createdAt, vi)}</small><p>{d.message}</p></div><div>{d.status === 'PENDING' ? <>{!day && <button className={s.chinh} onClick={() => lam(() => dienDan.quyet(d.id, true))}>{tr('Nhận', 'Accept')}</button>}<button className={s.phu} onClick={() => lam(() => dienDan.quyet(d.id, false))}>{tr('Từ chối', 'Decline')}</button></> : <small>{d.status === 'ACCEPTED' ? tr('Đã nhận', 'Accepted') : tr('Đã từ chối', 'Declined')}</small>}</div></li>; })}</ul></section>}

    <article className={`${s.o} ${s.mot}`}><CotNguoi n={b.author} vai={tr('Người đăng bài', 'Post author')}><dl><dt>{tr('Bài đăng', 'Posts')}</dt><dd>{b.authorPosts}</dd>{b.author.createdAt && <><dt>{tr('Tham gia', 'Joined')}</dt><dd>{b.author.createdAt.slice(5, 7)}/{b.author.createdAt.slice(0, 4)}</dd></>}</dl></CotNguoi>
      <div className={s.than}><div className={s.moc}><time dateTime={b.createdAt}>{luc(b.createdAt, vi)}</time><span>#1</span></div><p className={s.mo}>{b.intro}</p>
        {b.teamInfo && <><h2>{tr('Nhóm hiện có', 'The team so far')}</h2><Doan t={b.teamInfo} /></>}
        <h2>{tr('Vị trí đang tìm', 'Roles we need')}</h2>{b.roles.map((r) => <div key={r.id}><h3>{tenViTri(r, tr)}<em>{r.filled >= r.slots ? tr('đã đủ', 'filled') : tr(`${r.slots - r.filled} chỗ`, `${r.slots - r.filled} open`)}{r.priority && tr(', ưu tiên', ', priority')}</em></h3><Doan t={r.needs} /></div>)}
        {b.workInfo && <><h2>{tr('Cách làm việc', 'How we work')}</h2><Doan t={b.workInfo} /></>}{b.goal && <><h2>{tr('Mục tiêu', 'Goal')}</h2><Doan t={b.goal} /></>}{b.applyInfo && <><h2>{tr('Gửi gì khi ứng tuyển', 'What to send')}</h2><Doan t={b.applyInfo} /></>}
        <div className={s.cuoiBai}><button className={b.thanked ? s.bat : ''} aria-pressed={b.thanked} disabled={b.mine} onClick={() => lam(() => dienDan.camOn(id))}><Heart fill={b.thanked ? 'currentColor' : 'none'} />{tr('Cảm ơn', 'Thanks')}{b.thanks > 0 && ` (${b.thanks})`}</button><button onClick={canVao(() => document.getElementById('viet-tra-loi')?.focus())}><MessageSquare />{tr('Trả lời', 'Reply')}</button>{!b.mine && <button className={s.phai} onClick={canVao(() => datBao({}))}>{tr('Báo xấu', 'Report')}</button>}</div></div></article>
    {b.replies.map((r, i) => <MotTraLoi key={r.id} r={r} so={i + 2} b={b} tr={tr} vi={vi} lam={lam} bao={canVao(() => datBao({ r: r.id }))} />)}
    <div className={`${s.o} ${s.viet}`}><textarea id="viet-tra-loi" className={s.nhap} rows={3} maxLength={3000} value={viet} onChange={(e) => datViet(e.target.value)} onFocus={() => { if (!daVao) canVao(() => {})(); }} aria-label={tr('Viết trả lời', 'Write a reply')} placeholder={tr('Viết trả lời cho nhóm này', 'Write a reply to this team')} /><div><button className={s.chinh} disabled={ban || viet.trim().length < 2} onClick={gui}>{tr('Gửi trả lời', 'Send reply')}</button></div></div></div>

    <aside className={s.ben}>
      {b.course && <section className={`${s.o} ${s.the}`}>{vui && <DayCo nho />}<h2><BanNho ai="tutor" size={44} dang="omVat" />{tr(`Học ${b.subject}`, `Study ${b.subject}`)}<Link href={`/courses/${b.course.slug}`}>{tr(`Cả ${b.course.total} bài`, `All ${b.course.total}`)}</Link></h2><ul>{b.course.lessons.map((l) => <li key={l.slug}><Link href={`/courses/${b.course!.slug}/learn?lessonSlug=${encodeURIComponent(l.slug)}`}>{pickLang(l.title, vi ? 'vi' : 'en')}</Link></li>)}</ul></section>}
      {khoa.length > 0 && <section className={`${s.o} ${s.the}`}>{vui && <DayCo nho />}<h2><BanNho ai="coder" size={44} dang="xem" />{tr('Khoá nên học', 'Useful courses')}<Link href="/courses">{tr('Xem tất cả', 'See all')}</Link></h2><ul>{khoa.map((k) => <li key={k.slug}><Link href={`/courses/${k.slug}`}>{k.ten}</Link><small>{tenMa(k.cho, tr)}</small></li>)}</ul></section>}
      <section className={`${s.o} ${s.the}`}>{vui && <DayCo nho />}<h2><BanNho ai="builder" size={44} dang="nhan" />{b.others.length ? tr('Nhóm khác cần người', 'Other teams') : tr('Bạn cũng cần người?', 'Need people too?')}</h2>{b.others.length > 0 && <ul>{b.others.map((x) => <li key={x.id}><Link href={`/forum/tim-nhom/${x.id}`}>{x.title}</Link><small>{tr(`${x.con} chỗ`, `${x.con} open`)}</small></li>)}</ul>}<Link className={s.them} href="/forum/tim-nhom/dang">{tr('Đăng bài tìm nhóm', 'Post a team search')}</Link></section>
      {vui && <div className={s.vui}><BanNho ai="cuongmini" size={100} dang="nhan" /></div>}</aside></div></div>
    {ung && <HopUngTuyen b={b} tr={tr} dong={() => datUng(false)} xong={tai} />}{bao && <HopBaoXau topicId={id} replyId={bao.r} dong={() => datBao(null)} tr={tr} />}</main>;
}
