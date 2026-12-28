'use client';

/**
 * Câu hỏi "Bạn muốn học gì?" (29/12/2026): ba, bốn mục tiêu viết như người học nói, bấm một cái là vào đúng khoá.
 * `HoiMucTieu` mở thành hộp trên trang /language; `CauHoi` đứng một mình ở /language/<tiếng> cho người mới vào thẳng địa chỉ đó.
 */
import { useEffect, useId, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import { ghiChon, hoiCua, type KhoaHoc } from '@/lib/mucTieuNgonNgu';
import { BA_KHOA, type MaTieng } from '@/lib/tienDoBaKhoa';
import { ANH_DO } from '../pho/anh';
import s from './cauHoi.module.css';

const CHU = {
  vi: { hoi: 'Bạn muốn học gì?', mo: (t: string) => `${t}: chọn một mục tiêu. Muốn đổi lúc nào cũng được.`, dang: 'Đang học', dong: 'Để sau' },
  en: { hoi: 'What do you want to learn?', mo: (t: string) => `${t}: pick one goal. You can switch at any time.`, dang: 'Learning now', dong: 'Later' },
};
export type Chon = (k: KhoaHoc, e: MouseEvent<HTMLAnchorElement>) => void;

export function CauHoi({ tieng, nn, dang, onChon, id, the: The = 'h1' }: { tieng: MaTieng; nn: 'vi' | 'en'; /** Khoá đang học. */ dang?: string; onChon?: Chon; id?: string; the?: 'h1' | 'h2' }) {
  const c = CHU[nn];
  return (
    <div className={s.hoi} data-tieng={tieng} data-cau-hoi>
      <The id={id}>{c.hoi}</The>
      <p>{c.mo(BA_KHOA.find((k) => k.code === tieng)!.ten[nn])}</p>
      <ul>
        {hoiCua(tieng).map((k) => (
          <li key={k.ma}>
            <Link href={k.href} aria-current={dang === k.ma ? 'true' : undefined} onClick={(e) => { ghiChon(k.ma); onChon?.(k, e); }}>
              <img src={ANH_DO[k.hinh]} alt="" width={360} height={330} decoding="async" />
              <span><b>{k.hoi[nn]}</b>{dang === k.ma && <em>{c.dang}</em>}<small>{k.mo[nn]}</small></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Hộp hỏi: thẻ <dialog> của trình duyệt giữ bàn phím ở trong, Esc đóng, đóng xong trả về đúng nút vừa bấm. */
export function HoiMucTieu({ onDong, ...p }: { tieng: MaTieng; nn: 'vi' | 'en'; dang?: string; onChon: Chon; onDong: () => void }) {
  const o = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = o.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={o} className={s.hop} aria-labelledby={id} onClose={onDong} onClick={(e) => { if (e.target === o.current) o.current?.close(); }}>
      <div className={s.trong}>
        <CauHoi {...p} id={id} the="h2" onChon={(k, e) => { p.onChon(k, e); if (e.defaultPrevented) o.current?.close(); }} />
        <button type="button" className={s.dong} onClick={() => o.current?.close()}>{CHU[p.nn].dong}</button>
      </div>
    </dialog>
  );
}
