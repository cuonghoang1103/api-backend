'use client';

/**
 * Đổi khoá trong cùng một thứ tiếng (29/12/2026): nút có chữ, đứng ngay sau "Ngôn ngữ khác" ở mọi khung của khoá. Trước đây
 * khoá Giao tiếp, Từ số 0, 1000 câu nền chỉ có trong danh sách đồ nghề, người vào IELTS không thấy còn khoá khác.
 * Có mặt ở mọi khoá nên cũng là chỗ ghi "vừa mở khoá này" để nút "Học tiếp" về đúng khoá.
 */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import { cacKhoa, ghiChon, ghiMo, khoaCua, tenDoiKhoa } from '@/lib/mucTieuNgonNgu';
import { tiengCua, type MaTieng } from '@/lib/tienDoBaKhoa';
import { useBangNoi } from './useBangNoi';
import s from './loiRa.module.css';

const CHU = {
  vi: { nut: 'Đổi khoá', hoi: 'Bạn muốn học gì?', dong: 'Đóng', dang: 'Đang mở' },
  en: { nut: 'Switch course', hoi: 'What do you want to learn?', dong: 'Close', dang: 'Open now' },
};

export function NutDoiKhoa({ lop, tieng, gon }: { /** Lớp nút của khung đang đứng. */ lop: string; /** Trang không có thứ tiếng trong đường dẫn (sổ tay). */ tieng?: MaTieng; /** Thanh đã đông nút: màn dưới 1700px chỉ ghi "Đổi khoá". */ gon?: boolean }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[nn];
  const { duong, cho, dangMo, nut, bang, bam, dong, an } = useBangNoi(360);
  const t = tieng ?? tiengCua(duong);
  const dang = khoaCua(duong)?.ma ?? null;
  useEffect(() => { if (dang) ghiMo(dang); }, [dang]);
  if (!t) return null;
  const chu = `${c.nut}: ${tenDoiKhoa(t, dang, nn)}`;
  return (
    <>
      <button ref={nut} type="button" className={`${lop} ${s.nut} ${s.doiKhoa} ${gon ? s.luonGon : ''}`} aria-haspopup="dialog" aria-expanded={dangMo} aria-label={chu} onClick={bam} data-doi-khoa>
        <svg aria-hidden viewBox="0 0 20 20"><path d="M3 6.5h12.5M12 3l3.5 3.5L12 10M17 13.5H4.5M8 10l-3.5 3.5L8 17" /></svg><span className={s.dai}>{chu}</span><span className={s.gon}>{c.nut}</span>
      </button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={c.hoi} className={`${s.bang} ${s.bangKhoa}`} style={{ left: cho.trai, top: cho.tren }}>
          <h2>{c.hoi}</h2>
          <ul>
            {cacKhoa(t).map((k) => (
              <li key={k.ma}>
                <Link href={k.href} aria-current={k.ma === dang ? 'true' : undefined} onClick={() => { ghiChon(k.ma); an(); }}>
                  <b>{k.hoi[nn]}{k.ma === dang && <em>{c.dang}</em>}</b>
                  <small>{k.mo[nn]}</small>
                </Link>
              </li>
            ))}
          </ul>
          <footer><button type="button" onClick={dong}>{c.dong}</button></footer>
        </div>, document.body,
      )}
    </>
  );
}
