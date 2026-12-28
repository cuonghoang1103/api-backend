'use client';

/**
 * /language/<tiếng> (29/12/2026): đang học khoá nào thì vào thẳng khoá đó, chưa học gì thì hỏi "Bạn muốn học gì?".
 * Trước đây địa chỉ này luôn đẩy vào một khoá (tiếng Anh là IELTS) dù người học muốn giao tiếp.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/context/LocaleContext';
import { duongVao } from '@/lib/mucTieuNgonNgu';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { useNhoKhoa } from '@/lib/useNhoKhoa';
import { useTienDoBaKhoa } from '@/lib/useTienDoBaKhoa';
import { CauHoi } from './CauHoi';
import s from './cauHoi.module.css';

/** Mạng chậm: quá chừng này thì hỏi luôn, không để trang trống. */
const CHO_MS = 2500;

export function VaoTieng({ tieng }: { tieng: MaTieng }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const router = useRouter();
  const nho = useNhoKhoa();
  const td = useTienDoBaKhoa();
  const [het, setHet] = useState(false);
  const [hoi, setHoi] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHet(true), CHO_MS); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (hoi) return; // đã hỏi thì đứng yên, không giật trang dưới tay người đang chọn
    const p = td.tieng?.find((t) => t.code === tieng)?.progress;
    const den = duongVao(tieng, nho, td.khoa ?? {}, (p?.due ?? 0) > 0 || (p?.learned ?? 0) > 0);
    if (den !== `/language/${tieng}`) router.replace(den);
    else if (het || (td.khoa && (td.tieng || !td.dangNhap))) setHoi(true);
  }, [hoi, het, nho, td.khoa, td.tieng, td.dangNhap, tieng, router]);
  if (!hoi) return <div className={s.trangHoi} aria-busy="true" />;
  return (
    <main className={s.trangHoi}><div>
      <CauHoi tieng={tieng} nn={nn} />
      <Link href="/language" className={s.ve}>{nn === 'vi' ? 'Chọn ngôn ngữ khác' : 'Choose another language'}</Link>
    </div></main>
  );
}
