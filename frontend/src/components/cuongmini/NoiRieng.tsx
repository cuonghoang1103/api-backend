'use client';

/** Những lúc CuongMini nói riêng trong khung: hết lượt hỏi, mời đăng nhập; thẻ khoá và bài dưới câu trả lời; tuyết rơi trong khung. */
import Link from 'next/link';
import { memo, useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Code2, FileQuestion, GraduationCap, Map as BanDo, MonitorPlay } from 'lucide-react';
import { api } from '@/lib/api';
import { pickLang } from '@/lib/utils';
import { getChatModel } from '@/lib/aiChatModels';
import { gioCoLai, modelTiep, type LoiModel } from '@/lib/cuongmini/luotModel';
import { layLienKet, type LoaiLienKet } from '@/lib/cuongmini/lienKetTraLoi';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';
import { CuongMiniRobot } from './CuongMiniRobot';
import './khungCuongMini.css';

const useL = () => { const en = useNgonNguGiaSu() === 'en'; return { en, L: (vi: string, e: string) => (en ? e : vi) }; };

/** `onDungTiep(model)`: gửi lại đúng câu vừa hỏi bằng model còn lượt. */
export function HetLuot({ loi, coTep = false, onDungTiep }: { loi: LoiModel; coTep?: boolean; onDungTiep: (model: string) => void }) {
  const { en, L } = useL(); const ten = getChatModel(loi.model).label; const gio = gioCoLai(loi.tinhLaiLuc, en); const tiep = modelTiep(loi, coTep); const n = loi.gioiHan; const Gio = gio.charAt(0).toUpperCase() + gio.slice(1);
  const chu = loi.code === 'HET_LUOT_MODEL' ? L(`Hôm nay bạn đã dùng hết ${n ? `${n} câu` : 'lượt'} của ${ten}. ${Gio} lại có ${n ? `${n} câu mới` : 'lượt mới'}.`, `You have used all ${n ? `${n} ` : ''}${ten} questions for today. You get ${n ? `${n} more` : 'more'} at ${gio}.`)
    : loi.code === 'HET_NGAN_DUNG_THU' ? L(`Lượt dùng thử ${ten} của cả web hôm nay đã hết. ${Gio} mở lại.`, `The site has used up today’s free ${ten} questions. They open again at ${gio}.`)
      : loi.code === 'MODEL_CAN_DANG_NHAP' ? L(`${ten} cần đăng nhập.${n ? ` Tài khoản miễn phí được hỏi ${n} câu mỗi ngày.` : ''}`, `${ten} needs an account.${n ? ` A free account gets ${n} questions a day.` : ''}`)
        : L(`Bạn xác thực email xong là dùng được ${ten} mỗi ngày.`, `Verify your email to use ${ten} every day.`);
  const di = loi.code === 'MODEL_CAN_DANG_NHAP' ? ['/login', L('Đăng nhập', 'Sign in')] : loi.code === 'MODEL_CAN_XAC_THUC_EMAIL' ? ['/settings', L('Mở Cài đặt', 'Open Settings')] : ['/pro', L('Nâng cấp tài khoản Pro', 'Upgrade to a Pro account')];
  return (
    <div className="cmk-noi" role="status">
      <CuongMiniRobot mood="buon" size={62} />
      <div>
        <p>{chu}</p>{tiep && <p>{L('Câu vừa rồi vẫn còn đây, mình trả lời được ngay bằng ', 'Your question is still here. I can answer it now with ')}{getChatModel(tiep).label}.</p>}
        <div className="cmk-nut">{tiep && <button type="button" className="cmk-chinh" onClick={() => onDungTiep(tiep)}>{L('Dùng tiếp ', 'Continue with ')}{getChatModel(tiep).label}</button>}<Link href={di[0]} className={tiep ? 'cmk-phu' : 'cmk-chinh'}>{di[1]}</Link></div>
      </div>
    </div>
  );
}

/** Khách: cuộc đang nói KHÔNG chuyển sang tài khoản, nên không hứa điều đó. */
export function MoiDangNhap({ gioiHan, onSau }: { gioiHan?: number | null; onSau: () => void }) {
  const { L } = useL();
  return (
    <div className="cmk-noi"><CuongMiniRobot mood="vay" size={62} /><div>
      <p>{L(`Đăng nhập miễn phí thì mỗi ngày bạn có ${gioiHan ? `${gioiHan} câu` : 'thêm lượt'} hỏi CuongMini Pro, và các cuộc trò chuyện từ lúc đó được lưu lại.`, `With a free account you get ${gioiHan ? `${gioiHan} ` : 'extra '}CuongMini Pro questions every day, and your conversations are saved from then on.`)}</p>
      <div className="cmk-nut"><Link href="/login" className="cmk-chinh">{L('Đăng nhập', 'Sign in')}</Link><button type="button" className="cmk-phu" onClick={onSau}>{L('Để sau', 'Not now')}</button></div>
    </div></div>
  );
}

interface TheKhoa { slug: string; title: string; thumbnailUrl?: string | null; totalLessons?: number; isFree?: boolean }
let dsKhoa: Promise<Map<string, TheKhoa>> | null = null;
/** Danh sách khoá công khai, tải một lần cho cả phiên và chỉ khi có thẻ khoá để hiện. */
const layDsKhoa = () => (dsKhoa ??= api.get('/courses', { params: { limit: 400 } }).then((r) => new Map(((r.data as { data?: TheKhoa[] })?.data ?? []).map((k) => [k.slug, k] as const))).catch(() => { dsKhoa = null; return new Map<string, TheKhoa>(); }));
const HINH: Record<LoaiLienKet, typeof BookOpen> = { khoa: GraduationCap, bai: BookOpen, codeLab: Code2, thi: FileQuestion, loTrinh: BanDo, moPhong: MonitorPlay };
const TEN: Record<LoaiLienKet, readonly [string, string]> = { khoa: ['Khoá học', 'Course'], bai: ['Bài học', 'Lesson'], codeLab: ['Code Lab', 'Code Lab'], thi: ['Phòng thi', 'Exam room'], loTrinh: ['Lộ trình', 'Roadmap'], moPhong: ['Mô phỏng', 'Simulation'] };
export const TheTraLoi = memo(function TheTraLoi({ chu }: { chu: string }) {
  const { en, L } = useL(); const ds = useMemo(() => layLienKet(chu, 4, en), [chu, en]); const [khoa, datKhoa] = useState<Map<string, TheKhoa> | null>(null); const can = ds.some((x) => x.loai === 'khoa');
  useEffect(() => { if (!can) return undefined; let con = true; void layDsKhoa().then((m) => { if (con) datKhoa(m); }); return () => { con = false; }; }, [can]);
  if (!ds.length) return null;
  return (
    <ul className="cmk-the" aria-label={L('Trang liên quan', 'Related pages')}>
      {ds.map((x) => { const k = x.loai === 'khoa' ? khoa?.get(x.slug) : undefined; const Icon = HINH[x.loai]; return (
        <li key={x.duong}><Link href={x.duong}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {k?.thumbnailUrl ? <img src={k.thumbnailUrl} alt="" loading="lazy" /> : <i aria-hidden><Icon size={18} /></i>}
          <span><b>{k ? pickLang(k.title, en ? 'en' : 'vi') : x.ten}</b><small>{TEN[x.loai][en ? 1 : 0]}{k?.isFree ? L(', miễn phí', ', free') : ''}{k?.totalLessons ? L(`, ${k.totalLessons} bài`, `, ${k.totalLessons} lessons`) : ''}</small></span><ChevronRight size={16} aria-hidden />
        </Link></li>); })}
    </ul>
  );
});

const HAT = [[8, 0, 1], [23, 3.4, 0.8], [41, 1.6, 1.1], [58, 5.2, 0.7], [74, 2.3, 0.95], [90, 4.3, 0.85]] as const;
/** Đổi `lan` (mở khung, trả lời xong) thì rơi lại một đợt. */
export const TuyetKhung = memo(function TuyetKhung({ lan }: { lan: number }) { return <span key={lan} className="cmk-tuyet" aria-hidden>{HAT.map(([x, d, k]) => <i key={x} style={{ left: `${x}%`, animationDelay: `${d}s`, scale: String(k) }} />)}</span>; });
