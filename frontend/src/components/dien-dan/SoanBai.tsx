'use client';
/** Đăng hoặc sửa bài tìm nhóm. Chia ô sẵn nên bài nào hiện ra cũng gọn; đang gõ dở thì tự nhớ trong máy. */
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { dienDan, VI_TRI, type BaiSoan, type ViTri, type ViTriSoan } from './api';
import { cauLoi, tenMa } from './chu';
import { useDich } from './DienDan';
import s from './dienDan.module.css';

const VT = (): ViTriSoan => ({ code: 'FE', name: '', slots: 1, priority: false, needs: '' });
const TRONG: BaiSoan = { title: '', subject: '', city: '', hours: '', meet: '', deadline: '', have: 1, intro: '', teamInfo: '', workInfo: '', goal: '', applyInfo: '', roles: [VT()] };
const KHOA = 'dienDan.nhap.v1';
const O = ({ ten, phu, children }: { ten: string; phu?: string; children: ReactNode }) => <label className={s.o1}><span>{ten}{phu && <em> ({phu})</em>}</span>{children}</label>;

export default function SoanBai() {
  const { tr } = useDich(), router = useRouter(), sua = Number(useSearchParams()?.get('sua')) || 0, daVao = useAuthStore((x) => !!x.user), san = useAuthStore((x) => x.isHydrated);
  const [b, dat] = useState<BaiSoan>(TRONG), [tai, datTai] = useState(!!sua), [loi, datLoi] = useState<Record<string, string>>({}), [ban, datBan] = useState(false); const doc = useRef(false);
  useEffect(() => { if (san && !daVao) router.replace(`/login?redirect=${encodeURIComponent(`/forum/tim-nhom/dang${sua ? `?sua=${sua}` : ''}`)}`); }, [san, daVao, router, sua]);
  useEffect(() => {
    if (sua) { dienDan.bai(sua).then((x) => { if (!x.mine) { router.replace(`/forum/tim-nhom/${sua}`); return; } const c = (v: string | null | undefined) => v ?? ''; dat({ title: x.title, subject: x.subject, city: c(x.city), hours: c(x.hours), meet: c(x.meet), deadline: c(x.deadline), have: x.have, intro: x.intro, teamInfo: c(x.teamInfo), workInfo: c(x.workInfo), goal: c(x.goal), applyInfo: c(x.applyInfo), roles: x.roles.map((r) => ({ id: r.id, code: r.code, name: c(r.name), slots: r.slots, priority: r.priority, needs: c(r.needs) })) }); datTai(false); }, (e) => { toast.error(cauLoi(e, tr)); router.replace('/forum'); }); return; }
    try { const n = JSON.parse(localStorage.getItem(KHOA) ?? 'null') as BaiSoan | null; if (n && Array.isArray(n.roles) && n.roles.length) dat({ ...TRONG, ...n }); } catch { /* chế độ riêng tư */ } doc.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sua]);
  useEffect(() => { if (!sua && doc.current) try { localStorage.setItem(KHOA, JSON.stringify(b)); } catch { /* chế độ riêng tư */ } }, [b, sua]);
  const o = (k: Exclude<keyof BaiSoan, 'roles' | 'have'>) => ({ className: s.nhap, value: b[k], 'aria-invalid': !!loi[k], onChange: (e: { target: { value: string } }) => dat({ ...b, [k]: e.target.value }) });
  const vt = (i: number, d: Partial<ViTriSoan>) => dat({ ...b, roles: b.roles.map((r, j) => (j === i ? { ...r, ...d } : r)) });
  const bao = (k: string) => loi[k] && <span className={s.loi} role="alert">{loi[k]}</span>;
  const gui = async () => {
    const l: Record<string, string> = {}; if (b.title.trim().length < 8) l.title = tr('Tiêu đề cần ít nhất 8 ký tự', 'Use at least 8 characters'); if (b.subject.trim().length < 2) l.subject = tr('Ghi mã môn hoặc tên dự án', 'Enter a subject code or project name'); if (b.intro.trim().length < 20) l.intro = tr('Viết ít nhất 20 ký tự để người khác hiểu nhóm bạn làm gì', 'Write at least 20 characters so people know what you are building');
    b.roles.forEach((r, i) => { if (r.code === 'OTHER' && !r.name.trim()) l[`r${i}`] = tr('Ghi tên vị trí', 'Name this role'); }); datLoi(l);
    if (Object.keys(l).length) { setTimeout(() => document.querySelector<HTMLElement>(`.${s.soan} [aria-invalid="true"]`)?.focus(), 0); return; }
    datBan(true); try { const { id } = sua ? await dienDan.sua(sua, b) : await dienDan.dang(b); if (!sua) try { localStorage.removeItem(KHOA); } catch { /* chế độ riêng tư */ } doc.current = false; toast.success(sua ? tr('Đã lưu bài', 'Saved') : tr('Đã đăng bài', 'Posted')); router.push(`/forum/tim-nhom/${id}`); } catch (e) { toast.error(cauLoi(e, tr)); datBan(false); }
  };
  if (!daVao || tai) return <main className={s.trang} aria-busy="true"><div className={s.rong}><div className={s.xuong} style={{ height: 420, marginTop: 18 }} /></div></main>;
  const khong = tr('không bắt buộc', 'optional'), dong = tr('Mỗi ý một dòng', 'One point per line');
  return <main className={s.trang}><div className={s.rong}><div className={s.soan}><h1>{sua ? tr('Sửa bài tìm nhóm', 'Edit your post') : tr('Đăng bài tìm nhóm', 'Post a team search')}</h1>
    <section className={s.o}><h2>{tr('Dự án', 'The project')}</h2>
      <O ten={tr('Tiêu đề', 'Title')}><input {...o('title')} maxLength={140} placeholder={tr('Nhóm EXE101 cần 2 bạn IT và 1 bạn thiết kế', 'EXE101 team needs 2 developers and 1 designer')} />{bao('title')}</O>
      <div className={s.hai}><O ten={tr('Môn hoặc dự án', 'Subject or project')}><input {...o('subject')} maxLength={20} placeholder="EXE101" />{bao('subject')}</O><O ten={tr('Nhóm đang có mấy người', 'People you have now')}><input className={s.nhap} type="number" inputMode="numeric" min={1} max={20} value={b.have || ''} onChange={(e) => dat({ ...b, have: Math.min(20, Math.max(0, Math.trunc(+e.target.value) || 0)) })} onBlur={() => { if (!b.have) dat({ ...b, have: 1 }); }} /></O></div>
      <O ten={tr('Giới thiệu', 'Introduction')}><textarea {...o('intro')} rows={4} maxLength={3000} placeholder={tr('Nhóm định làm gì, cần thêm ai', 'What you are building and who you need')} />{bao('intro')}</O><O ten={tr('Nhóm hiện có', 'The team so far')} phu={khong}><textarea {...o('teamInfo')} rows={3} maxLength={1500} placeholder={dong} /></O></section>
    <section className={s.o}><h2>{tr('Vị trí cần tìm', 'Roles you need')}</h2>{b.roles.map((r, i) => <div key={r.id ?? `m${i}`} className={s.vt}><div className={s.vtTren}><O ten={tr('Vị trí', 'Role')}><select className={s.nhap} value={r.code} onChange={(e) => vt(i, { code: e.target.value as ViTri, name: '' })}>{VI_TRI.map((c) => <option key={c} value={c}>{tenMa(c, tr)}</option>)}</select></O><O ten={tr('Số chỗ', 'Places')}><select className={s.nhap} value={r.slots} onChange={(e) => vt(i, { slots: +e.target.value })}>{Array.from({ length: 10 }, (_, k) => <option key={k}>{k + 1}</option>)}</select></O>{b.roles.length > 1 && <button className={s.phu} onClick={() => dat({ ...b, roles: b.roles.filter((_, j) => j !== i) })}>{tr('Bỏ', 'Remove')}</button>}</div>
      {r.code === 'OTHER' && <O ten={tr('Tên vị trí', 'Role name')}><input className={s.nhap} maxLength={60} value={r.name} aria-invalid={!!loi[`r${i}`]} onChange={(e) => vt(i, { name: e.target.value })} />{bao(`r${i}`)}</O>}<O ten={tr('Yêu cầu', 'What they should know')} phu={khong}><textarea className={s.nhap} rows={2} maxLength={600} value={r.needs} onChange={(e) => vt(i, { needs: e.target.value })} placeholder={dong} /></O><label className={s.tich}><input type="checkbox" checked={r.priority} onChange={(e) => vt(i, { priority: e.target.checked })} />{tr('Ưu tiên tìm vị trí này trước', 'Fill this role first')}</label></div>)}
      {b.roles.length < 6 && <div><button className={s.phu} onClick={() => dat({ ...b, roles: [...b.roles, VT()] })}>{tr('Thêm vị trí', 'Add a role')}</button></div>}</section>
    <section className={s.o}><h2>{tr('Cách làm việc', 'How you work')}</h2><p>{tr('Điền càng rõ thì càng ít phải trả lời lại.', 'The clearer this is, the fewer questions you get.')}</p>
      <div className={s.hai}><O ten={tr('Thời gian mỗi tuần', 'Time per week')} phu={khong}><input {...o('hours')} maxLength={40} placeholder={tr('10–13 giờ/tuần', '10–13 hours')} /></O><O ten={tr('Thành phố', 'City')} phu={khong}><input {...o('city')} maxLength={60} placeholder={tr('TP. HCM', 'Ho Chi Minh City')} /></O><O ten={tr('Lịch gặp', 'Meetings')} phu={khong}><input {...o('meet')} maxLength={80} placeholder={tr('1 buổi/tuần', 'Once a week')} /></O><O ten={tr('Hạn đăng ký', 'Apply by')} phu={khong}><input {...o('deadline')} type="date" /></O></div>
      <O ten={tr('Cách phối hợp', 'Working style')} phu={khong}><textarea {...o('workInfo')} rows={3} maxLength={1500} placeholder={dong} /></O><O ten={tr('Mục tiêu', 'Goal')} phu={khong}><textarea {...o('goal')} rows={2} maxLength={800} /></O><O ten={tr('Gửi gì khi ứng tuyển', 'What applicants should send')} phu={khong}><textarea {...o('applyInfo')} rows={2} maxLength={800} placeholder={dong} /></O></section>
    <p className={s.goiY}>{tr('Bài đăng ai cũng xem được. Đừng ghi số điện thoại hay mã số sinh viên trong bài, người ứng tuyển sẽ nhắn riêng cho bạn.', 'Anyone can read this post. Leave out phone numbers and student IDs: applicants will message you privately.')}</p>
    <div className={s.nut} style={{ marginTop: 0 }}><button className={s.chinh} disabled={ban} onClick={gui}>{sua ? tr('Lưu bài', 'Save post') : tr('Đăng bài', 'Post')}</button><button className={s.phu} onClick={() => router.back()}>{tr('Quay lại', 'Go back')}</button></div>
  </div></div></main>;
}
