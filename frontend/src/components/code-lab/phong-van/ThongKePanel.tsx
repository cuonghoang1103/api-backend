'use client';

/** Thống kê cá nhân: vòng tiến độ + số đề đạt theo độ khó + dạng mạnh/yếu (bấm ⇒ lọc bảng theo dạng). */
import Link from 'next/link';
import { BarChart3, TrendingDown, TrendingUp } from 'lucide-react';
import type { ThongKe } from './logic';
import { NHAN_DO_KHO } from './logic';
import { useDich } from '@/lib/useDich';

export function ThongKePanel({ tk, dangNhap, loginHref, onChonDang }: { tk: ThongKe; dangNhap: boolean; loginHref: string; onChonDang: (id: number) => void }) {
  const tr = useDich();
  const R = 44;
  const C = 2 * Math.PI * R;
  const pct = tk.tong ? tk.dat / tk.tong : 0;
  return (
    <section className="pv-card pv-panel" aria-labelledby="pv-tk-h">
      <div className="pv-panel-h"><span id="pv-tk-h" className="inline-flex items-center gap-2"><BarChart3 size={16} /> {tr('Thống kê của bạn', 'Your stats')}</span></div>
      <div className="pv-stat">
        <div className="pv-ring">
          <svg viewBox="0 0 104 104" aria-hidden>
            <circle cx="52" cy="52" r={R} fill="none" stroke="var(--c-surface-3)" strokeWidth="8" />
            <circle cx="52" cy="52" r={R} fill="none" stroke="var(--c-accent)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${C * pct} ${C}`} />
          </svg>
          <div className="pv-ring-c">
            <b className="pv-num">{tk.dat}</b>
            <small className="pv-num">/ {tk.tong} {tr('đề', tk.tong === 1 ? 'problem' : 'problems')}</small>
          </div>
        </div>
        <div className="pv-bars">
          {tk.theoDoKho.map((d) => (
            <div key={d.doKho}>
              <div className="pv-bar-h">
                <span className="pv-diff" data-d={d.doKho}>{NHAN_DO_KHO[d.doKho]}</span>
                <span className="pv-num"><b>{d.dat}</b><span className="pv-muted">/{d.tong}</span></span>
              </div>
              <div className="pv-bar" data-d={d.doKho}><span style={{ width: `${d.tong ? (d.dat * 100) / d.tong : 0}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      {dangNhap ? (
        (tk.manh.length > 0 || tk.yeu.length > 0) && (
          <div className="pv-sw">
            {tk.manh.length > 0 && (
              <div>
                <div className="pv-sw-h"><TrendingUp size={12} className="mr-1 inline" />{tr('Dạng mạnh', 'Strongest patterns')}</div>
                <div className="pv-chips">
                  {tk.manh.map((d) => (
                    <button key={d.id} type="button" className="pv-chip is-strong" onClick={() => onChonDang(d.id)} title={d.ten}>
                      <span>{d.ten.split(':')[0]}</span><em className="pv-num">{d.dat}/{d.tong}</em>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {tk.yeu.length > 0 && (
              <div>
                <div className="pv-sw-h"><TrendingDown size={12} className="mr-1 inline" />{tr('Nên luyện tiếp', 'Practise next')}</div>
                <div className="pv-chips">
                  {tk.yeu.map((d) => (
                    <button key={d.id} type="button" className="pv-chip is-weak" onClick={() => onChonDang(d.id)} title={d.ten}>
                      <span>{d.ten.split(':')[0]}</span><em className="pv-num">{d.dat}/{d.tong}</em>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        <p className="pv-sw text-[13px]" style={{ color: 'var(--c-text-2)' }}>
          <span><Link href={loginHref} className="font-semibold underline" style={{ color: 'var(--c-accent-text)' }}>{tr('Đăng nhập', 'Log in')}</Link> {tr('để đếm số đề bạn đã đạt và biết dạng nào còn yếu.', 'to count the problems you have solved and see which patterns need work.')}</span>
        </p>
      )}
    </section>
  );
}
