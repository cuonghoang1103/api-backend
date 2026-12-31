'use client';
/** Hộp báo xấu (ai cũng dùng) và danh sách báo xấu cho admin. */
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { dienDan, LY_DO, type BaoXau, type LyDo } from './api';
import { cauLoi, luc, tenLyDo, tenNguoi, type Dich } from './chu';
import s from './dienDan.module.css';

/** Hỏi máy chủ, vì danh sách vai trò lưu ở trình duyệt hay trống sau khi tải lại trang. Máy chủ vẫn tự chặn, đây chỉ để ẩn/hiện nút. */
export function useLaAdmin(): boolean {
  const [la, dat] = useState(false);
  useEffect(() => { let con = true; fetch('/api/auth/admin-check', { credentials: 'include', cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (con && ((j?.data?.roles ?? []) as string[]).some((r) => r.replace('ROLE_', '').toUpperCase() === 'ADMIN')) dat(true); }).catch(() => {}); return () => { con = false; }; }, []);
  return la;
}

export function HopBaoXau({ topicId, replyId, dong, tr }: { topicId: number; replyId?: number; dong: () => void; tr: Dich }) {
  const [ly, datLy] = useState<LyDo>('SPAM'), [note, datNote] = useState(''), [ban, datBan] = useState(false);
  const gui = async () => { datBan(true); try { await dienDan.bao(topicId, { replyId, reason: ly, note }); toast.success(tr('Đã gửi, quản trị viên sẽ xem', 'Sent. An admin will look at it')); dong(); } catch (e) { toast.error(cauLoi(e, tr)); datBan(false); } };
  return <Modal open onClose={dong} title={tr('Báo xấu', 'Report')} footer={<button className={s.chinh} style={{ background: '#4c5ad3' }} disabled={ban} onClick={gui}>{tr('Gửi báo xấu', 'Send report')}</button>}><div className={s.hop}><div className={s.chonVt} role="radiogroup">{LY_DO.map((l) => <label key={l}><input type="radio" name="ly" checked={ly === l} onChange={() => datLy(l)} />{tenLyDo(l, tr)}</label>)}</div><textarea className={s.nhap} maxLength={500} value={note} onChange={(e) => datNote(e.target.value)} placeholder={tr('Ghi thêm nếu cần', 'Add details if useful')} aria-label={tr('Ghi thêm', 'Details')} /></div></Modal>;
}

export function BaoXauAdmin({ tr, vi }: { tr: Dich; vi: boolean }) {
  const [ds, dat] = useState<BaoXau[] | null>(null); const tai = useCallback(() => dienDan.dsBao().then(dat, (e) => { toast.error(cauLoi(e, tr)); dat([]); }), [tr]); // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void tai(); }, []);
  const lam = async (v: () => Promise<unknown>) => { try { await v(); await tai(); } catch (e) { toast.error(cauLoi(e, tr)); } };
  if (!ds) return <div className={s.xuong} style={{ marginTop: 16 }} />; if (!ds.length) return <div className={`${s.o} ${s.trong}`} style={{ marginTop: 16 }}><h2>{tr('Không có báo xấu nào', 'No reports')}</h2></div>;
  return <ul className={`${s.o} ${s.don}`} style={{ marginTop: 16 }}>{ds.map((b) => { const loai = b.reply ? 'reply' : 'topic', ma = b.reply?.id ?? b.topic.id, an = !!(b.reply ? b.reply.hiddenAt : b.topic.hiddenAt), chu = (b.reply ?? b.topic).author; return <li key={b.id} style={{ gridTemplateColumns: 'minmax(0,1fr)' }}><div><b>{tenLyDo(b.reason, tr)}</b> <small>{tr('do', 'by')} {tenNguoi(b.user)}, {luc(b.createdAt, vi)}</small>{b.note && <p>{b.note}</p>}<p><Link className={s.bat} href={`/forum/tim-nhom/${b.topic.id}`}>{b.topic.title}</Link></p><p>{tenNguoi(chu)}: {(b.reply?.body ?? b.topic.intro).slice(0, 400)}</p></div><div>{!an && <button className={`${s.phu} ${s.nguy}`} onClick={() => lam(async () => { await dienDan.an(loai, ma, true, tenLyDo(b.reason, (x) => x)); await dienDan.xongBao(b.id); })}>{tr('Ẩn nội dung', 'Hide it')}</button>}<button className={s.phu} onClick={() => lam(() => dienDan.xongBao(b.id))}>{an ? tr('Đã xử lý', 'Mark done') : tr('Bỏ qua', 'Dismiss')}</button></div></li>; })}</ul>;
}
