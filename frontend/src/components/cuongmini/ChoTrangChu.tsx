'use client';

/**
 * Chỗ đứng của CuongMini ở trang chủ: khoảng trống sẵn có cạnh hai nút của phần đầu, nằm trong bố cục nên không nổi đè lên chữ hay thẻ nào.
 * Cuộn qua phần đầu thì nút nhỏ ở góc (FloatingAIAssistant) thay chỗ. Lần đầu ghé có một câu chào, vài giây tự ẩn, không lặp lại.
 */
import { useEffect, useRef, useState } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';
import { CuongMiniRobot } from './CuongMiniRobot';
import { khiNgungCuon } from './giacQuan';
import NutLoa from './tieng/NutLoa';
import { phatTieng } from './tieng/phatTieng';
import { useNutNoiStore } from './nutNoiStore';
import { usePhuDe } from './phanUng/usePhuDe';

const KHOA = 'cm.daChao';
export default function ChoTrangChu({ en }: { en: boolean }) {
  const bat = usePreferencesStore((s) => s.hienTroLy) !== false; const ref = useRef<HTMLButtonElement>(null); const datChoTrang = useNutNoiStore((s) => s.datChoTrang); const mo = useNutNoiStore((s) => s.mo); const ban = useNutNoiStore((s) => s.ban); const coSan = useNutNoiStore((s) => s.coSan);
  const [re, datRe] = useState(false); const [chao, datChao] = useState(false); const phuDe = usePhuDe();
  useEffect(() => {
    const el = ref.current; if (!bat || !el) return undefined; const io = new IntersectionObserver(([x]) => { const thay = x.isIntersecting; khiNgungCuon(el, () => datChoTrang(thay)); }, { rootMargin: '-64px 0px 0px 0px', threshold: 0.35 }); io.observe(el);
    return () => { io.disconnect(); khiNgungCuon(el, () => undefined); datChoTrang(false); };
  }, [bat, datChoTrang]);
  useEffect(() => {
    if (!bat) return undefined; try { if (localStorage.getItem(KHOA)) return undefined; } catch { return undefined; }
    const a = window.setTimeout(() => { datChao(true); try { localStorage.setItem(KHOA, '1'); } catch { /* chế độ riêng tư */ } }, 1800); const b = window.setTimeout(() => datChao(false), 9000); return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [bat]);
  if (!bat) return null;
  const ten = en ? 'Ask CuongMini' : 'Hỏi CuongMini';
  return (
    <div className="cm-cho" style={coSan ? { visibility: 'hidden' } : undefined}>
      <span className="cm-cho-chao" data-hien={chao || undefined} role="status">{chao && phuDe !== 'tat' && (phuDe === 'en' ? 'I am CuongMini. Ask me anything.' : 'Mình là CuongMini, hỏi mình gì cũng được.')}</span>
      <button ref={ref} type="button" className="cmr-fab cm-cho-nut" onClick={(e) => { datChao(false); if (e.detail === 0) phatTieng('chao'); mo(); }} onMouseEnter={() => datRe(true)} onMouseLeave={() => datRe(false)} aria-label={ten} title={ten}>
        {/* có cảnh theo mùa thì gỡ hẳn, không chỉ ẩn: ẩn vẫn diễn trò, tốn 1,3% luồng chính (đo 24/12/2026) */}
        {!coSan && <CuongMiniRobot size={84} mood={chao ? 'vay' : 'thuong'} hover={re && !ban} tinh={ban} />}
      </button>
      {!coSan && <NutLoa en={en} />}
    </div>
  );
}
