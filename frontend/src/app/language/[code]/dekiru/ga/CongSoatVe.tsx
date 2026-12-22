'use client';

/**
 * Trắc nghiệm trong bài của khoá tiếng Nhật, kiểu cổng soát vé (22/12/2026): mỗi câu là một tấm vé.
 * Đúng ⇒ cổng mở, vé chạy qua. Sai ⇒ vé lắc, cổng đóng. Cả hai đều hiện lời giải.
 * Chấm, báo điểm, nhớ đáp án: `useTracNghiem` — dùng chung với danh sách trắc nghiệm của khoá khác.
 *
 * Mọi câu mở sẵn, làm theo thứ tự nào cũng được; hoạt ảnh (≤ 0,6 giây) chỉ ở câu vừa bấm nên không chặn câu sau.
 * Nút đã trả lời dùng `aria-disabled` chứ không `disabled`: nút `disabled` đánh rơi tiêu điểm bàn phím về đầu trang.
 */
import { useId, useState, type KeyboardEvent } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { Inline } from '@/components/sach-hoc/Blocks';
import { useCourse } from '@/components/sach-hoc/tutorContext';
import { useTracNghiem, type KhoiMcq } from '@/components/sach-hoc/tracNghiem';
import { TIENG, useAmBao } from './amBao';
import { CHU } from './chu';
import { boRuby, phimDapAn } from './tuyen';
import { TauNho } from './TauNho';
import s from './cong.module.css';

const chuCai = (j: number) => String.fromCharCode(97 + j);

/** Cảnh vé + cổng. `kq`: undefined = chưa làm. `lac` = vừa trả lời sai trong lần mở trang này. */
function Cong({ so, kq, lac }: { so: number; kq?: boolean; lac?: boolean }) {
  return (
    <div aria-hidden className={s.canh} data-kq={kq === undefined ? undefined : kq ? 'dung' : 'sai'}>
      <div className={s.canhTrong}>
        <span className={s.tam}><i data-trai /><i data-phai /></span>
        <span className={s.ve} data-lac={lac || undefined}><b>{String(so).padStart(2, '0')}</b><i /></span>
        <span className={s.tru} data-trai><i /></span>
        <span className={s.tru} data-phai><i /></span>
        <span className={s.bang}>{kq === undefined ? null : kq ? <Check size={16} strokeWidth={4} /> : <X size={16} strokeWidth={4} />}</span>
      </div>
    </div>
  );
}

export default function CongSoatVe({ b }: { b: KhoiMcq }) {
  const c = CHU[useTranslation().locale === 'vi' ? 'vi' : 'en'];
  const { pick, choose, done, score, lamLai } = useTracNghiem(b);
  const am = useAmBao(useCourse()?.storageKey ?? 'sach-hoc');
  const id = useId();
  const [vuaSai, setVuaSai] = useState<Record<number, boolean>>({});
  const n = b.items.length;

  const chon = (i: number, j: number) => {
    if (pick[i] !== undefined) return;
    const dung = j === b.items[i].correct;
    choose(i, j);
    if (!dung) setVuaSai((x) => ({ ...x, [i]: true }));
    am.keu(dung ? TIENG.dung : TIENG.sai);
  };
  // Đang đứng trong một câu: phím 1–6 hoặc a–f chọn thẳng đáp án.
  const phim = (e: KeyboardEvent, i: number) => {
    if (e.ctrlKey || e.metaKey || e.altKey || pick[i] !== undefined) return;
    const j = phimDapAn(e.key, b.items[i].options.length);
    if (j === null) return;
    e.preventDefault();
    const nut = e.currentTarget.querySelectorAll('button')[j];
    nut?.focus();
    chon(i, j);
  };

  return (
    <div className={s.khoi} id={`bt-${b.id}`}>
      <div className={s.dau}>
        <h3>{b.title}</h3>
        <p>{c.congMo} <span className={s.phim}>{c.congPhim}</span></p>
      </div>
      <div aria-hidden className={s.tienDo} style={{ '--p': n ? done / n : 0 } as React.CSSProperties}><i /><i data-qua /><span><TauNho /></span></div>
      {b.items.map((it, i) => {
        const da = pick[i];
        const lam = da !== undefined;
        const dung = lam && da === it.correct;
        const ngan = it.options.every((o) => boRuby(o).length <= 14);
        return (
          <div key={i} className={s.cau} role="group" aria-labelledby={`${id}-${i}`} onKeyDown={(e) => phim(e, i)}>
            <p className={s.hoi} id={`${id}-${i}`}><span className="sr-only">{c.cau(i + 1, n)}: </span><Inline text={it.q} /></p>
            <Cong so={i + 1} kq={lam ? dung : undefined} lac={vuaSai[i]} />
            <div className={s.dsDapAn} data-ngan={ngan || undefined}>
              {it.options.map((o, j) => {
                const tt = !lam ? undefined : j === it.correct ? 'dung' : j === da ? 'sai' : 'khac';
                return (
                  <button key={j} type="button" aria-disabled={lam || undefined} data-tt={tt} onClick={() => chon(i, j)}>
                    <span className={s.chuCai}>{chuCai(j)}</span>
                    <span className={s.noiDung}><Inline text={o} /></span>
                    {tt === 'dung' && <><Check size={20} strokeWidth={3} aria-hidden /><span className="sr-only">, {j === da ? c.banChonDung : c.dapAnDung}</span></>}
                    {tt === 'sai' && <><X size={20} strokeWidth={3} aria-hidden /><span className="sr-only">, {c.banChonSai}</span></>}
                  </button>
                );
              })}
            </div>
            <div className={s.kq} role="status" data-kq={lam ? (dung ? 'dung' : 'sai') : undefined}>
              {lam && (
                <p>
                  <strong>{dung ? <Check size={17} strokeWidth={3} aria-hidden /> : <X size={17} strokeWidth={3} aria-hidden />} {dung ? c.congDung : c.congSai(chuCai(it.correct))}</strong>{' '}
                  <Inline text={it.why} />
                </p>
              )}
            </div>
          </div>
        );
      })}
      <div className={s.chan}>
        <span>{done ? c.daLam(done, n, score) : c.chuaLam(n)}</span>
        {done > 0 && <button type="button" onClick={() => { lamLai(); setVuaSai({}); }}><RotateCcw size={16} aria-hidden /> {c.lamLai}</button>}
      </div>
    </div>
  );
}
