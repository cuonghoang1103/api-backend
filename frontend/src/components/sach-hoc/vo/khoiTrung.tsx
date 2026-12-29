'use client';

/**
 * Phần riêng của tiếng Trung trong vỏ trang bài mới: khối gỗ công thức, loa cho ô bảng có chữ Hán, con dấu người nói.
 * Mọi hàm ở đây chỉ đổi cách VẼ: chữ đưa vào thế nào hiện ra đúng thế. Ngoài vỏ mới (hoặc khoá khác) trả nguyên bản cũ.
 */
import { useContext, type ReactNode } from 'react';
import { play } from '../audio';
import { Inline, Kj } from '../Blocks';
import { useCourse, VoMoiCtx } from '../tutorContext';
import { coDauSoan } from '../dauSoan';
import { docDuoc, tachCongThuc } from './chuTrung';
import s from './khoiTrung.module.css';
import { useChu } from '../chu/useChu';

export function useTrungMoi(): boolean {
  const moi = useContext(VoMoiCtx);
  return useCourse()?.lang === 'zh' && moi;
}

/** Tiêu đề, tên người, đáp án viết thẳng thành chuỗi: bọc từng chữ Hán để vỏ mới phóng đủ cỡ. */
export function ChuHan({ text }: { text: string }) {
  const moi = useTrungMoi();
  if (coDauSoan(text)) return <Inline text={text} />;
  return moi ? <Kj text={text} /> : <>{text}</>;
}
/** Như ChuHan nhưng chuỗi thường in y nguyên, không đổi cỡ chữ Hán. */
export const ChuTho = ({ text }: { text: string }) => (coDauSoan(text) ? <Inline text={text} /> : <>{text}</>);

/** Chỗ được xuống dòng, đứng TRƯỚC mỗi từ có pinyin: từ không bị chẻ đôi (pinyin ở dòng trên, chữ ở dòng dưới), dấu câu không rơi xuống đầu dòng. */
export function NgatDong() { return useTrungMoi() ? <wbr /> : null; }

/** Công thức "S + 很 + Adj" thành khối gỗ; phần có chữ Hán là khối sơn đỏ. */
export function CongThuc({ text, children }: { text: string; children: ReactNode }) {
  if (!useTrungMoi()) return <>{children}</>;
  return (
    <span className={s.hang}>
      {tachCongThuc(text).map((m, i) => (m.noi
        ? <span key={i} className={s.noi}>{m.chu}</span>
        : <span key={i} className={`${s.khoi} ${/[\u3400-\u9fff]/.test(m.chu) ? s.son : ''}`}><Inline text={m.chu} /></span>))}
    </span>
  );
}

/** Ô bảng bắt đầu bằng chữ Hán thì có loa đọc đúng phần tiếng Trung (câu gạch sai thì không đọc). */
export function OBangTrung({ text, children }: { text: string; children: ReactNode }) {
  const cx = useChu();
  const moi = useTrungMoi();
  const doc = moi ? docDuoc(text) : '';
  if (!doc) return <>{children}</>;
  return (
    <span className={s.o}>
      <button type="button" className={s.nutLoa} aria-label={cx.nghe(doc)} onClick={() => void play({ text: doc })}><Loa /></button>
      <span>{children}</span>
    </span>
  );
}

/** Đoạn bài đọc: loa đầu đoạn. */
export function LoaDoan({ text }: { text: string }) {
  const cx = useChu();
  if (!useTrungMoi()) return null;
  return <button type="button" className={s.docDoan} aria-label={cx.ngheDoan} onClick={() => void play({ text })}><Loa /></button>;
}

/** Người nói: con dấu khắc chữ cuối của tên (李老师 → 师, "Giám khảo" → 考). */
export function ConDau({ who, phai }: { who: string; phai: boolean }) {
  const han = who.match(/[\u3400-\u9fff]+/)?.[0];
  const chu = han ? han[han.length - 1] : /khảo/i.test(who) ? '考' : /sinh/i.test(who) ? '生' : who.trim()[0]?.toUpperCase();
  return <b className={`${s.anDau} ${phai ? s.anDen : ''}`} aria-hidden>{chu}</b>;
}

export const Loa = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
    <path d="M5 9.5v5h3.2L13 18.5v-13L8.2 9.5z" fill="currentColor" />
    <path d="M16 9a4.2 4.2 0 0 1 0 6M18.4 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);
