'use client';

/**
 * Lối ra của ba khoá ngoại ngữ (22/12/2026): nút ĐẦU TIÊN bên trái ở mọi trang của khoá, mọi phong cách. Bấm mở bảng nhỏ
 * chọn Anh / Nhật / Trung hoặc về trang Ngoại ngữ. Đi thẳng, không hỏi lại: đáp án và trang đang mở đã được nhớ sẵn.
 */
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import { bienCua, duongVao } from '@/lib/mucTieuNgonNgu';
import { BA_KHOA, tiengCua } from '@/lib/tienDoBaKhoa';
import { useNhoKhoa } from '@/lib/useNhoKhoa';
import { useTienDoBaKhoa } from '@/lib/useTienDoBaKhoa';
import { HinhPhongCach } from '../vo/NutPhongCach';
import { useBangNoi } from './useBangNoi';
import s from './loiRa.module.css';

const CHU = {
  vi: { nut: 'Ngôn ngữ khác', ngan: 'Ngôn ngữ', dong: 'Đóng', dang: 'Đang mở', ve: 'Trang Ngoại ngữ', veMo: 'Học từ vựng, podcast, sổ tay, trò chơi', bai: (n: number) => (n ? `Đã học ${n} bài` : 'Chưa học bài nào'), on: (n: number) => `${n} thẻ cần ôn` },
  en: { nut: 'Other languages', ngan: 'Language', dong: 'Close', dang: 'Open now', ve: 'Languages page', veMo: 'Vocabulary, podcasts, notebook, games', bai: (n: number) => (n ? `${n} lesson${n > 1 ? 's' : ''} done` : 'Not started'), on: (n: number) => `${n} card${n > 1 ? 's' : ''} to review` },
};

export function NutDoiNgonNgu({ lop }: { /** Lớp nút của khung đang đứng. */ lop: string }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[nn];
  const { duong, cho, dangMo, nut, bang, bam, dong, an } = useBangNoi(340);
  const dangO = tiengCua(duong);
  const td = useTienDoBaKhoa(dangMo);
  const nho = useNhoKhoa();

  return (
    <>
      <button ref={nut} type="button" className={`${lop} ${s.nut}`} aria-haspopup="dialog" aria-expanded={dangMo} aria-label={c.nut} title={c.nut} onClick={bam} data-doi-ngon-ngu>
        <svg aria-hidden viewBox="0 0 20 20"><path d="M17 10H4M9 4.5 3.5 10 9 15.5" /></svg><span className={s.du}>{c.nut}</span><span className={s.ngan}>{c.ngan}</span>
      </button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={c.nut} className={s.bang} style={{ left: cho.trai, top: cho.tren }}>
          <ul>
            {BA_KHOA.map((k) => {
              const p = td.tieng?.find((t) => t.code === k.code)?.progress, due = p?.due ?? 0;
              const den = duongVao(k.code, nho, td.khoa ?? {}, due > 0 || (p?.learned ?? 0) > 0); // khoá đang học của tiếng đó; chưa học thì được hỏi
              return (
                <li key={k.code}>
                  <Link href={den} aria-current={dangO === k.code ? 'true' : undefined} onClick={an}>
                    <HinhPhongCach khoa={k.khoa} ma="moi" />
                    <span>
                      <b>{k.ten[nn]}{dangO === k.code && <em>{c.dang}</em>}</b>
                      <small>{bienCua(k.code)[nn]}</small>
                      <small>{td.bai ? c.bai(td.bai[k.code]) : '\u00a0'}{due > 0 && <>, {c.on(due)}</>}</small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <footer>
            <Link href="/language" onClick={an}><b>{c.ve}</b><small>{c.veMo}</small></Link>
            <button type="button" onClick={dong}>{c.dong}</button>
          </footer>
        </div>, document.body,
      )}
    </>
  );
}
