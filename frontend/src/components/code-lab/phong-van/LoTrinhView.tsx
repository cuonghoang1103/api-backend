'use client';

/** Lộ trình theo dạng (kiểu NeetCode roadmap): chương theo thứ tự học, mỗi dạng một dòng x/y — bấm ⇒ lọc bảng. */
import { CheckCircle2 } from 'lucide-react';
import type { ChuongLoTrinh } from './logic';
import { useDich } from '@/lib/useDich';

export function LoTrinhView({ chuongs, onChonDang }: { chuongs: ChuongLoTrinh[]; onChonDang: (id: number) => void }) {
  const tr = useDich();
  if (!chuongs.length) return <div className="pv-empty">{tr('Bộ đề này chưa có dạng bài nào.', 'This set has no patterns yet.')}</div>;
  return (
    <div className="pv-road">
      {chuongs.map((c, i) => {
        const xong = c.tong > 0 && c.dat === c.tong;
        return (
          <section key={`${c.so ?? 'x'}-${i}`} className="pv-road-ch" data-xong={xong} aria-label={c.ten}>
            <div>
              <div className="pv-road-no">{c.so != null && c.so !== i + 1 ? tr(`Chặng ${i + 1} · Chương ${c.so}`, `Stage ${i + 1} · Chapter ${c.so}`) : tr(`Chặng ${i + 1}`, `Stage ${i + 1}`)}</div>
              <div className="pv-road-ten">{c.ten}</div>
            </div>
            <div className="pv-road-prog">
              <div className="pv-bar"><span style={{ width: `${c.tong ? (c.dat * 100) / c.tong : 0}%` }} /></div>
              <span className="pv-num">{c.dat}/{c.tong}</span>
              {xong && <CheckCircle2 size={14} style={{ color: 'var(--c-success)' }} aria-label={tr('Đã xong', 'Done')} />}
            </div>
            <ul className="pv-road-list">
              {c.dangs.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => onChonDang(d.id)} title={tr(`Xem ${d.tong} đề dạng “${d.ten}”`, `See ${d.tong} “${d.ten}” problems`)}>
                    <span className="pv-ma">{d.ma ?? '—'}</span>
                    <span className="pv-t">{d.ten.split(':')[0]}</span>
                    <span className="pv-x" data-xong={d.dat === d.tong}>{d.dat}/{d.tong}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
