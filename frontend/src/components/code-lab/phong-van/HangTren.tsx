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

function conLaiToiNgayMoi(now: number): string {
  // nửa đêm giờ VN tiếp theo = 17:00 UTC
  const vn = now + 7 * 3_600_000;
  const conMs = 86_400_000 - (vn % 86_400_000);
  const h = Math.floor(conMs / 3_600_000);
  const m = Math.floor((conMs % 3_600_000) / 60_000);
  return h > 0 ? `${h} giờ ${m} phút` : `${m} phút`;
}

const fmtNgay = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export interface DeTiep { de: PvDe; href: string; tenDang: string }

export function BaiHomNay({ de, tenDang, me, href, homNay, tiep }: { de: PvDe | null; tenDang: string; me: PvCuaToi | null; href: string; homNay: string; tiep: DeTiep | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!de) {
    return (
      <section className="pv-card pv-daily" aria-label="Bài hôm nay">
        <div className="pv-eyebrow"><CalendarDays size={14} /> Bài hôm nay</div>
        <p className="pv-muted text-sm">Chưa có đề nào có máy chấm để chọn.</p>
      </section>
    );
  }
  const st = trangThaiCua(de.id, me);
  return (
    <section className="pv-card pv-daily" aria-labelledby="pv-daily-h">
      <div className="pv-eyebrow">
        <CalendarDays size={14} /> Bài hôm nay <span className="pv-muted">· {fmtNgay(homNay)}</span>
      </div>
      <h2 id="pv-daily-h" className="pv-daily-title"><Link href={href}>{de.title}</Link></h2>
      <div className="pv-meta">
        <span className="pv-diff" data-d={de.difficulty}>{NHAN_DO_KHO[de.difficulty]}</span>
        <span><Layers size={14} /> {tenDang}</span>
        {de.minutes != null && <span><Timer size={14} /> ~{de.minutes} phút</span>}
        {de.acceptance != null && <span className="pv-num">Tỉ lệ đạt {de.acceptance.toLocaleString('vi-VN')}%</span>}
      </div>
      <div className="pv-daily-foot">
        <Link href={href} className="pv-btn">
          {st === 'SOLVED' ? 'Làm lại' : st === 'IN_PROGRESS' ? 'Làm tiếp' : 'Giải ngay'} <ArrowRight size={16} />
        </Link>
        {st === 'SOLVED'
          ? <span className="pv-chip-ok"><CheckCircle2 size={13} /> Đã đạt</span>
          : <span className="pv-muted text-[13px]"><Clock size={13} className="mr-1 inline" />Đề mới sau {conLaiToiNgayMoi(now)}</span>}
      </div>
      {tiep && (
        <Link href={tiep.href} className="pv-next">
          <span className="pv-next-h">{me ? 'Học tiếp theo lộ trình' : 'Bắt đầu lộ trình'}</span>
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
  const luoi = useMemo(() => (me ? luoiLich(me.tuNgay, homNay, me.hoatDong) : []), [me, homNay]);
  if (!me) {
    return (
      <section className="pv-card pv-guest" aria-label="Chuỗi ngày luyện">
        <div className="pv-eyebrow"><Flame size={14} /> Chuỗi ngày luyện</div>
        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--c-text-2)' }}>
          Đăng nhập để lưu lượt nộp, giữ <b>chuỗi ngày</b> (mỗi ngày có ít nhất một lượt <b>Nộp</b> đạt) và xem lịch hoạt động 12 tuần.
        </p>
        <div><Link href={loginHref} className="pv-btn is-ghost is-sm">Đăng nhập</Link></div>
      </section>
    );
  }
  const { hienTai, daiNhat, homNayXong } = me.streak;
  const tongDat = Object.values(me.hoatDong).reduce((s, h) => s + h.dat, 0);
  return (
    <section className="pv-card pv-streak" aria-label="Chuỗi ngày luyện">
      <div className="pv-flame">
        <div className={`pv-flame-ic${hienTai ? '' : ' is-off'}`} aria-hidden><Flame size={28} /></div>
        <div className="flex flex-col items-center gap-1 max-[640px]:items-start">
          <b className="pv-num">{hienTai}</b>
          <small>ngày liên tiếp<br />Dài nhất: <span className="pv-num">{daiNhat}</span></small>
          {homNayXong
            ? <span className="pv-chip-ok"><CheckCircle2 size={12} /> Hôm nay xong</span>
            : <span className="pv-chip-wait">{hienTai ? 'Nộp đạt hôm nay để giữ chuỗi' : 'Bắt đầu hôm nay'}</span>}
        </div>
      </div>
      <div className="min-w-0">
        <div className="pv-cal-h">
          <span>Hoạt động 12 tuần</span>
          <span className="pv-muted text-[12px] font-medium pv-num">{me.tongNop} lượt nộp · {tongDat} đạt</span>
        </div>
        <div className="pv-cal">
          <div className="pv-cal-days" aria-hidden>{THU.map((t, i) => <span key={i}>{t}</span>)}</div>
          <div className="pv-cal-grid" role="img" aria-label={`Lịch hoạt động 12 tuần: ${me.tongNop} lượt nộp`}>
            {luoi.flat().map((o) => (
              <span
                key={o.ngay}
                className="pv-cell"
                data-m={o.tuongLai ? 0 : o.muc}
                data-f={o.tuongLai}
                data-today={o.ngay === homNay}
                title={o.tuongLai ? undefined : `${fmtNgay(o.ngay)}: ${o.nop} lượt nộp, ${o.dat} đạt`}
              />
            ))}
          </div>
        </div>
        <div className="pv-legend" aria-hidden>
          Ít {[0, 1, 2, 3, 4].map((m) => <span key={m} className="pv-cell" data-m={m} />)} Nhiều
        </div>
      </div>
    </section>
  );
}

