'use client';

/**
 * Lối ra của ba khoá ngoại ngữ (22/12/2026): nút ĐẦU TIÊN bên trái ở mọi trang của khoá, mọi phong cách. Bấm mở bảng nhỏ
 * chọn Anh / Nhật / Trung hoặc về trang Ngoại ngữ. Đi thẳng, không hỏi lại: đáp án và trang đang mở đã được nhớ sẵn.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/context/LocaleContext';
import { BA_KHOA, tiengCua } from '@/lib/tienDoBaKhoa';
import { useTienDoBaKhoa } from '@/lib/useTienDoBaKhoa';
import { HinhPhongCach } from '../vo/NutPhongCach';
import s from './loiRa.module.css';

const CHU = {
  vi: { nut: 'Ngôn ngữ khác', ngan: 'Ngôn ngữ', dong: 'Đóng', dang: 'Đang mở', ve: 'Trang Ngoại ngữ', veMo: 'Học từ vựng, podcast, sổ tay, trò chơi', bai: (n: number) => (n ? `Đã học ${n} bài` : 'Chưa học bài nào'), on: (n: number) => `${n} thẻ cần ôn` },
  en: { nut: 'Other languages', ngan: 'Language', dong: 'Close', dang: 'Open now', ve: 'Languages page', veMo: 'Vocabulary, podcasts, notebook, games', bai: (n: number) => (n ? `${n} lesson${n > 1 ? 's' : ''} done` : 'Not started'), on: (n: number) => `${n} card${n > 1 ? 's' : ''} to review` },
};

export function NutDoiNgonNgu({ lop }: { /** Lớp nút của khung đang đứng. */ lop: string }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[nn];
  const duong = usePathname() ?? '';
  const dangO = tiengCua(duong);
  const [cho, setCho] = useState<{ trai: number; tren: number } | null>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const bang = useRef<HTMLDivElement>(null);
  const dangMo = !!cho;
  const td = useTienDoBaKhoa(dangMo);
  const dong = useCallback(() => { setCho(null); nut.current?.focus({ preventScroll: true }); }, []);
  const mo = () => {
    if (cho) { dong(); return; }
    const r = nut.current!.getBoundingClientRect(), rong = document.documentElement.clientWidth;
    setCho({ trai: Math.max(8, Math.min(r.left, rong - 348)), tren: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 400)) });
  };
  useEffect(() => { setCho(null); }, [duong]);
  useEffect(() => {
    if (!dangMo) return;
    bang.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const ngoai = (e: PointerEvent) => { const t = e.target as Node; if (!bang.current?.contains(t) && !nut.current?.contains(t)) setCho(null); };
    window.addEventListener('keydown', phim); window.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); };
  }, [dangMo, dong]);

  return (
    <>
      <button ref={nut} type="button" className={`${lop} ${s.nut}`} aria-haspopup="dialog" aria-expanded={dangMo} aria-label={c.nut} title={c.nut} onClick={mo} data-doi-ngon-ngu>
        <svg aria-hidden viewBox="0 0 20 20"><path d="M17 10H4M9 4.5 3.5 10 9 15.5" /></svg><span className={s.du}>{c.nut}</span><span className={s.ngan}>{c.ngan}</span>
      </button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={c.nut} className={s.bang} style={{ left: cho.trai, top: cho.tren }}>
          <ul>
            {BA_KHOA.map((k) => {
              const due = td.tieng?.find((t) => t.code === k.code)?.progress?.due ?? 0;
              return (
                <li key={k.code}>
                  <Link href={k.href} aria-current={dangO === k.code ? 'true' : undefined} onClick={() => setCho(null)}>
                    <HinhPhongCach khoa={k.khoa} ma="moi" />
                    <span>
                      <b>{k.ten[nn]}{dangO === k.code && <em>{c.dang}</em>}</b>
                      <small>{k.toi}</small>
                      <small>{td.bai ? c.bai(td.bai[k.code]) : '\u00a0'}{due > 0 && <>, {c.on(due)}</>}</small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <footer>
            <Link href="/language" onClick={() => setCho(null)}><b>{c.ve}</b><small>{c.veMo}</small></Link>
            <button type="button" onClick={dong}>{c.dong}</button>
          </footer>
        </div>, document.body,
      )}
    </>
  );
}
