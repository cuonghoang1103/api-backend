'use client';

/**
 * "Hỏi CuongMini" trên trang một lệnh: mở trợ lý AI SẴN CÓ của web (khung `ChatModal` của robot nổi) với câu hỏi điền
 * sẵn ngữ cảnh lệnh (`store/hoiCuongMiniStore.ts`). Robot nổi đang hiện ⇒ nó tự mở khung; bị ẩn (điện thoại, người dùng
 * tắt trợ lý) ⇒ trang tự dựng một `ChatModal`. Không có cổng LLM mới.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { hoiCuongMini } from '@/store/hoiCuongMiniStore';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { cauHoiCuongMini, type Lenh } from '@/lib/tuDienLenh';
import s from './tuDienLenh.module.css';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

const ChatModal = dynamic(() => import('@/components/chat/ChatModal'), { ssr: false });

/** Mở trợ lý với một câu — dùng chung cho nút chính và nút "Hỏi" trên từng ví dụ. */
export function useMoCuongMini() {
  const robotSan = useGiaSuBaiStore((st) => st.robotSan);
  const [moRieng, datMoRieng] = useState(false);
  const mo = (cau: string) => {
    hoiCuongMini(cau);
    if (!robotSan) datMoRieng(true);
  };
  const khung = (
    <AnimatePresence>{moRieng ? <ChatModal onClose={() => datMoRieng(false)} /> : null}</AnimatePresence>
  );
  return { mo, khung };
}

const LUA_CHON: Array<{ y: 'giai-thich' | 'vi-du' | 'loi' | 'tu-do'; ten: string; mo: string }> = [
  { y: 'giai-thich', ten: 'Giải thích kỹ hơn', mo: 'Lệnh làm gì bên trong, khi nào nên và không nên dùng' },
  { y: 'vi-du', ten: 'Cho tình huống thực tế', mo: 'Ba tình huống ở công ty, giải thích từng phần' },
  { y: 'loi', ten: 'Mình gặp lỗi khi chạy', mo: 'Dán thông báo lỗi vào sau câu hỏi' },
  { y: 'tu-do', ten: 'Tự đặt câu hỏi', mo: 'Ngữ cảnh lệnh đã điền sẵn' },
];

export default function NutHoiCuongMini({ lenh, mo }: { lenh: Lenh; mo: (cau: string) => void }) {
  const [moMenu, datMo] = useState(false);
  const boc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!moMenu) return;
    const ngoai = (e: MouseEvent) => { if (boc.current && !boc.current.contains(e.target as Node)) datMo(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') datMo(false); };
    document.addEventListener('mousedown', ngoai);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', ngoai); document.removeEventListener('keydown', esc); };
  }, [moMenu]);
  return (
    <div className={s.hoiBoc} ref={boc}>
      <button type="button" className={s.nutChinh} aria-expanded={moMenu} aria-haspopup="menu" onClick={() => datMo((v) => !v)}>
        <CuongMiniRobot size={22} tinh /> Hỏi CuongMini <ChevronDown size={15} aria-hidden />
      </button>
      {moMenu ? (
        <div className={s.hoiMenu} role="menu">
          {LUA_CHON.map((c) => (
            <button key={c.y} type="button" role="menuitem" onClick={() => { datMo(false); mo(cauHoiCuongMini(lenh, c.y)); }}>
              {c.ten}<small>{c.mo}</small>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
