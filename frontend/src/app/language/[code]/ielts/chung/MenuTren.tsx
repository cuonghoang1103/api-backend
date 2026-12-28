'use client';

/**
 * Thanh menu trên gọn cho phòng thi máy tính / Flashcards / Sổ lỗi (07/10/2026)
 * + tuỳ chọn hiển thị dùng chung (tối, cỡ chữ, kiểu chữ) nhớ trên máy.
 * Link viết theo đường web `/language/en/ielts…` — app desktop tự đổi sang `/ielts…` (shim doiDuongApp).
 */
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { NutDoiKhoa } from '@/components/language/loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import s from './cdt.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';

export type TrangMenu = 'khoa' | 'tap-2' | 'tap-3' | 'tap-4' | 'tap-5' | 'grammar' | 'the-tu' | 'thi-may' | 'so-loi';

const MUC = (lg: Lg): { id: TrangMenu; href: string; ten: string }[] => ([
  { id: 'khoa', href: '/language/en/ielts', ten: 'IELTS Course' },
  // IELTS Tập 2 (12/11/2026) — khoá riêng ở /tap-2, dùng chung Online Test / Flashcards / Sổ lỗi.
  { id: 'tap-2', href: '/language/en/ielts/tap-2', ten: CHU[lg].tap2 },
  { id: 'tap-3', href: '/language/en/ielts/tap-3', ten: CHU[lg].tap3 },
  { id: 'tap-4', href: '/language/en/ielts/tap-4', ten: CHU[lg].tap4 },
  { id: 'tap-5', href: '/language/en/ielts/tap-5', ten: CHU[lg].tap5 },
  { id: 'grammar', href: '/language/en/ielts?bai=tra-cong-thuc', ten: 'Grammar' },
  { id: 'the-tu', href: '/language/en/ielts/the-tu', ten: 'Flashcards' },
  { id: 'thi-may', href: '/language/en/ielts/thi-may', ten: 'Online Test' },
  { id: 'so-loi', href: '/language/en/ielts/so-loi', ten: CHU[lg].soLoi },
]);

export function MenuTren({ dang, children }: { dang: TrangMenu; children?: React.ReactNode }) {
  const lg = useTranslation().locale;
  return (
    <nav className={s.menu} aria-label="IELTS">
      <NutDoiNgonNgu lop={s.doiNn} />
      <NutDoiKhoa lop={s.doiNn} />
      <Link href="/language/en/ielts" className={s.logo}>
        <span className={s.logoO} aria-hidden>CT</span>
        <span>CuongThai <b>IELTS</b></span>
      </Link>
      <div className={s.menuLinks}>
        {MUC(lg).map((m) => (
          <Link key={m.id} href={m.href} className={`${s.menuA} ${m.id === dang ? s.menuOn : ''}`} aria-current={m.id === dang ? 'page' : undefined}>
            {m.ten}
          </Link>
        ))}
        {children}
      </div>
    </nav>
  );
}

/**
 * toi: null = THEO giao diện của web (class `theme-dark` trên <html>); true/false = người học tự chọn bằng nút ☾/☀.
 * mau (12/11/2026, Settings của phòng thi như máy thi thật): 'auto' theo web · 'bw' Black on white · 'wb' White on black ·
 * 'yb' Yellow on black — áp cho cả bài đọc lẫn câu hỏi (biến màu ở cdt.module.css `.goc[data-mau]`).
 */
export type MauThi = 'auto' | 'bw' | 'wb' | 'yb';
export type TuyChon = { toi: boolean | null; co: number; serif: boolean; mau: MauThi };
// Khoá mới (07/10): bản đầu lưu `toi:false` mỗi lần đổi cỡ chữ ⇒ ép sáng mãi dù web tối — khoá cũ bỏ.
const KHOA = 'ielts-cdt:hien-thi-v2';
const MAC_DINH: TuyChon = { toi: null, co: 16, serif: false, mau: 'auto' };
/** Cỡ chữ theo 3 mức của máy thi thật. */
export const CO_CHU: { id: 'standard' | 'large' | 'xlarge'; ten: string; co: number }[] = [
  { id: 'standard', ten: 'Standard', co: 16 }, { id: 'large', ten: 'Large', co: 19 }, { id: 'xlarge', ten: 'Extra large', co: 22 },
];

/** Web có đang để giao diện tối không — theo dõi class `theme-dark` trên <html> (đổi giao diện không cần tải lại trang). */
function useWebToi(): boolean {
  const [toi, setToi] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const doc = () => setToi(html.classList.contains('theme-dark'));
    doc();
    const mo = new MutationObserver(doc);
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return toi;
}

/** Tuỳ chọn hiển thị — mặc định THEO giao diện sáng/tối của web (đồng bộ mọi trang khác); nút ☾/☀ để tự chọn. */
export function useHienThi() {
  const [luu, setTc] = useState<TuyChon>(MAC_DINH);
  const webToi = useWebToi();
  // Bảng màu của phòng thi thắng nút ☾/☀: 'bw' luôn sáng, 'wb'/'yb' luôn tối.
  const mau: MauThi = luu.mau ?? 'auto';
  const tc: TuyChon = { ...luu, mau, toi: mau === 'bw' ? false : mau === 'wb' || mau === 'yb' ? true : luu.toi ?? webToi };
  useEffect(() => {
    try { const r = localStorage.getItem(KHOA); if (r) setTc({ ...MAC_DINH, ...(JSON.parse(r) as Partial<TuyChon>) }); } catch { /* bỏ qua */ }
  }, []);
  const doi = useCallback((p: Partial<TuyChon>) => {
    setTc((cu) => {
      const moi = { ...cu, ...p, co: Math.min(24, Math.max(13, p.co ?? cu.co)) };
      try { localStorage.setItem(KHOA, JSON.stringify(moi)); } catch { /* bỏ qua */ }
      return moi;
    });
  }, []);
  const thuocTinh = {
    'data-toi': tc.toi ? '1' : '0',
    'data-serif': tc.serif ? '1' : '0',
    'data-mau': tc.mau,
    style: { ['--co-chu' as string]: `${tc.co}px` } as React.CSSProperties,
  };
  return { tc, doi, thuocTinh };
}

/** Cụm nút A− A+ · Aa (serif/sans) · ☾ (tối). */
export function NutHienThi({ tc, doi }: { tc: TuyChon; doi: (p: Partial<TuyChon>) => void }) {
  const tx = CHU[useTranslation().locale];
  return (
    <>
      <button type="button" className={s.iconBtn} onClick={() => doi({ co: tc.co - 1 })} aria-label={tx.chuNho} title={tx.chuNho}>A−</button>
      <button type="button" className={s.iconBtn} onClick={() => doi({ co: tc.co + 1 })} aria-label={tx.chuTo} title={tx.chuTo}>A+</button>
      <button type="button" className={s.iconBtn} onClick={() => doi({ serif: !tc.serif })} aria-pressed={tc.serif} aria-label={tx.kieuChu} title={tx.kieuChu} style={{ fontFamily: tc.serif ? 'Georgia, serif' : undefined }}>Aa</button>
      <button type="button" className={s.iconBtn} onClick={() => doi({ toi: !tc.toi })} aria-label={tc.toi ? tx.sang : tx.toi} title={tc.toi ? tx.sang : tx.toi}>{tc.toi ? '☀' : '☾'}</button>
    </>
  );
}
