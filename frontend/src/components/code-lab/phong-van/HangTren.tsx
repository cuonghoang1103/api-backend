'use client';

/**
 * Hàng trên của /code-lab/phong-van: "Bài hôm nay" (tất định theo ngày giờ VN, máy chủ chọn) +
 * chuỗi ngày (streak) + lịch hoạt động 12 tuần kiểu GitHub/LeetCode.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Flame, Layers, Timer } from 'lucide-react';
import type { PvCuaToi, PvDe } from '@/types/code-lab';
import { NHAN_DO_KHO, luoiLich, trangThaiCua } from './logic';
import { useDich } from '@/lib/useDich';
import { dich, vung } from '@/lib/dich';

function conLaiToiNgayMoi(now: number): string {
  // nửa đêm giờ VN tiếp theo = 17:00 UTC
  const vn = now + 7 * 3_600_000;
  const conMs = 86_400_000 - (vn % 86_400_000);
  const h = Math.floor(conMs / 3_600_000);
  const m = Math.floor((conMs % 3_600_000) / 60_000);
  return h > 0 ? dich(`${h} giờ ${m} phút`, `${h} h ${m} min`) : dich(`${m} phút`, `${m} min`);
}

const fmtNgay = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export interface DeTiep { de: PvDe; href: string; tenDang: string }

export function BaiHomNay({ de, tenDang, me, href, homNay, tiep }: { de: PvDe | null; tenDang: string; me: PvCuaToi | null; href: string; homNay: string; tiep: DeTiep | null }) {
  const tr = useDich();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!de) {
    return (
      <section className="pv-card pv-daily" aria-label={tr('Bài hôm nay', "Today's problem")}>
        <div className="pv-eyebrow"><CalendarDays size={14} /> {tr('Bài hôm nay', "Today's problem")}</div>
        <p className="pv-muted text-sm">{tr('Chưa có đề nào có máy chấm để chọn.', 'There is no auto-graded problem to pick yet.')}</p>
      </section>
    );
  }
  const st = trangThaiCua(de.id, me);
  return (
    <section className="pv-card pv-daily" aria-labelledby="pv-daily-h">
      <div className="pv-eyebrow">
        <CalendarDays size={14} /> {tr('Bài hôm nay', "Today's problem")} <span className="pv-muted">· {fmtNgay(homNay)}</span>
      </div>
      <h2 id="pv-daily-h" className="pv-daily-title"><Link href={href}>{de.title}</Link></h2>
      <div className="pv-meta">
        <span className="pv-diff" data-d={de.difficulty}>{NHAN_DO_KHO[de.difficulty]}</span>
        <span><Layers size={14} /> {tenDang}</span>
        {de.minutes != null && <span><Timer size={14} /> ~{de.minutes} {tr('phút', 'min')}</span>}
        {de.acceptance != null && <span className="pv-num">{tr('Tỉ lệ đạt', 'Acceptance')} {de.acceptance.toLocaleString(vung())}%</span>}
      </div>
      <div className="pv-daily-foot">
        <Link href={href} className="pv-btn">
          {st === 'SOLVED' ? tr('Làm lại', 'Redo') : st === 'IN_PROGRESS' ? tr('Làm tiếp', 'Continue') : tr('Giải ngay', 'Solve it now')} <ArrowRight size={16} />
        </Link>
        {st === 'SOLVED'
          ? <span className="pv-chip-ok"><CheckCircle2 size={13} /> {tr('Đã đạt', 'Solved')}</span>
          : <span className="pv-muted text-[13px]"><Clock size={13} className="mr-1 inline" />{tr('Đề mới sau', 'Next problem in')} {conLaiToiNgayMoi(now)}</span>}
      </div>
      {tiep && (
        <Link href={tiep.href} className="pv-next">
          <span className="pv-next-h">{me ? tr('Học tiếp theo lộ trình', 'Continue along the path') : tr('Bắt đầu lộ trình', 'Start the path')}</span>
          <span className="pv-next-t">{tiep.de.title}</span>
          <span className="pv-next-m"><span className="pv-diff" data-d={tiep.de.difficulty}>{NHAN_DO_KHO[tiep.de.difficulty]}</span> · {tiep.tenDang}</span>
          <ArrowRight size={16} className="pv-next-ic" aria-hidden />
        </Link>
      )}
    </section>
  );
}

const THU = ['T2', '', 'T4', '', 'T6', '', 'CN'];

export function ChuoiNgay({ me, homNay, loginHref }: { me: PvCuaToi | null; homNay: string; loginHref: string }) {
  const tr = useDich();
  const luoi = useMemo(() => (me ? luoiLich(me.tuNgay, homNay, me.hoatDong) : []), [me, homNay]);
  if (!me) {
    return (
      <section className="pv-card pv-guest" aria-label={tr('Chuỗi ngày luyện', 'Practice streak')}>
        <div className="pv-eyebrow"><Flame size={14} /> {tr('Chuỗi ngày luyện', 'Practice streak')}</div>
        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--c-text-2)' }}>
          {tr('Đăng nhập để lưu lượt nộp, giữ', 'Log in to keep your submissions, hold your')} <b>{tr('chuỗi ngày', 'streak')}</b> {tr('(mỗi ngày có ít nhất một lượt', '(at least one accepted')} <b>{tr('Nộp', 'Submit')}</b> {tr('đạt) và xem lịch hoạt động 12 tuần.', 'each day) and see 12 weeks of activity.')}
        </p>
        <div><Link href={loginHref} className="pv-btn is-ghost is-sm">{tr('Đăng nhập', 'Log in')}</Link></div>
      </section>
    );
  }
  const { hienTai, daiNhat, homNayXong } = me.streak;
  const tongDat = Object.values(me.hoatDong).reduce((s, h) => s + h.dat, 0);
  return (
    <section className="pv-card pv-streak" aria-label={tr('Chuỗi ngày luyện', 'Practice streak')}>
      <div className="pv-flame">
        <div className={`pv-flame-ic${hienTai ? '' : ' is-off'}`} aria-hidden><Flame size={28} /></div>
        <div className="flex flex-col items-center gap-1 max-[640px]:items-start">
          <b className="pv-num">{hienTai}</b>
          <small>{tr('ngày liên tiếp', 'days in a row')}<br />{tr('Dài nhất:', 'Longest:')} <span className="pv-num">{daiNhat}</span></small>
          {homNayXong
            ? <span className="pv-chip-ok"><CheckCircle2 size={12} /> {tr('Hôm nay xong', 'Done for today')}</span>
            : <span className="pv-chip-wait">{hienTai ? tr('Nộp đạt hôm nay để giữ chuỗi', 'Get one accepted today to keep your streak') : tr('Bắt đầu hôm nay', 'Start today')}</span>}
        </div>
      </div>
      <div className="min-w-0">
        <div className="pv-cal-h">
          <span>{tr('Hoạt động 12 tuần', '12 weeks of activity')}</span>
          <span className="pv-muted text-[12px] font-medium pv-num">{me.tongNop} {tr('lượt nộp ·', me.tongNop === 1 ? 'submission ·' : 'submissions ·')} {tongDat} {tr('đạt', 'accepted')}</span>
        </div>
        <div className="pv-cal">
          <div className="pv-cal-days" aria-hidden>{THU.map((t, i) => <span key={i}>{t}</span>)}</div>
          <div className="pv-cal-grid" role="img" aria-label={tr(`Lịch hoạt động 12 tuần: ${me.tongNop} lượt nộp`, `12 weeks of activity: ${me.tongNop} submissions`)}>
            {luoi.flat().map((o) => (
              <span
                key={o.ngay}
                className="pv-cell"
                data-m={o.tuongLai ? 0 : o.muc}
                data-f={o.tuongLai}
                data-today={o.ngay === homNay}
                title={o.tuongLai ? undefined : tr(`${fmtNgay(o.ngay)}: ${o.nop} lượt nộp, ${o.dat} đạt`, `${fmtNgay(o.ngay)}: ${o.nop} submissions, ${o.dat} accepted`)}
              />
            ))}
          </div>
        </div>
        <div className="pv-legend" aria-hidden>
          {tr('Ít', 'Less')} {[0, 1, 2, 3, 4].map((m) => <span key={m} className="pv-cell" data-m={m} />)} {tr('Nhiều', 'More')}
        </div>
      </div>
    </section>
  );
}

