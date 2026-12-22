'use client';

/** Công cụ trong phòng thi: cỡ chữ, nền sáng tối, ngôn ngữ, toàn màn hình (thanh trên của web đang ẩn). */
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { chu, type L } from './dungChung';
import { useDoiNgonNgu } from './ngonNgu';
import g from './goc.module.css';
import s from './phong.module.css';

const KHOA = 'ctw-mo-phong-co-chu';
export function useCoChu(): [number, (d: number) => void] {
  const [co, setCo] = useState(1);
  useEffect(() => { try { const v = Number(localStorage.getItem(KHOA)); if (v >= 0.85 && v <= 1.5) setCo(v); } catch { /* chế độ riêng tư */ } }, []);
  return [co, (d) => setCo((c) => { const v = Math.round(Math.max(0.85, Math.min(1.5, c + d)) * 100) / 100; try { localStorage.setItem(KHOA, String(v)); } catch { /* bỏ qua */ } return v; })];
}

export default function CongCuPhong({ L, co, datCo }: { L: L; co: number; datCo: (d: number) => void }) {
  const t = chu(L);
  const { theme, toggleTheme } = useTheme();
  const doiNN = useDoiNgonNgu();
  const [mo, setMo] = useState(false);
  const [full, setFull] = useState(false); const [coFull, setCoFull] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setCoFull(!!document.documentElement.requestFullscreen);
    const f = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  useEffect(() => {
    if (!mo) return;
    const dong = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setMo(false); };
    document.addEventListener('pointerdown', dong); document.addEventListener('keydown', dong);
    return () => { document.removeEventListener('pointerdown', dong); document.removeEventListener('keydown', dong); };
  }, [mo]);
  return (
    <div className={s.cc} ref={ref}>
      <button type="button" className={g.phu} aria-expanded={mo} aria-label={t('Cỡ chữ và hiển thị', 'Text size and display')} onClick={() => setMo((x) => !x)}>Aa</button>
      {mo && (
        <div className={s.bangCc} role="group" aria-label={t('Hiển thị', 'Display')}>
          <div><span>{t('Cỡ chữ', 'Text size')}</span><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" className={g.phu} disabled={co <= 0.85} aria-label={t('Chữ nhỏ hơn', 'Smaller text')} onClick={() => datCo(-0.1)}>A−</button>
            <button type="button" className={g.phu} disabled={co >= 1.5} aria-label={t('Chữ lớn hơn', 'Larger text')} onClick={() => datCo(0.1)}>A+</button></span></div>
          <button type="button" className={g.phu} onClick={toggleTheme}>{theme === 'light' ? t('Nền tối', 'Dark background') : t('Nền sáng', 'Light background')}</button>
          <button type="button" className={g.phu} onClick={() => doiNN(L === 'vi' ? 'en' : 'vi')}>{L === 'vi' ? 'Read in English' : 'Đọc bằng tiếng Việt'}</button>
          {coFull && <button type="button" className={g.phu} onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => {}); }}>{full ? t('Thoát toàn màn hình', 'Exit full screen') : t('Toàn màn hình', 'Full screen')}</button>}
        </div>
      )}
    </div>
  );
}
