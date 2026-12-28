'use client';

/**
 * Hai cách mời đổi mục tiêu ở trang /language, cho người đang học: lần đầu là một dải nhỏ có câu hỏi, bỏ qua được; bỏ qua rồi
 * (hoặc đã từng chọn) thì còn một nút "Đổi mục tiêu". Không bao giờ chặn nút "Học tiếp".
 */
import { useRef } from 'react';
import { dongBoQua } from '@/lib/mucTieuNgonNgu';
import type { ChuNN } from '../chuNgoaiNgu';
import type { Tiem } from '../useNgoaiNgu';

export function DaiHoi({ t, c, lopDai, lopNut, onMo }: { t: Tiem; c: ChuNN; lopDai: string; lopNut: string; onMo: () => void }) {
  const o = useRef<HTMLSpanElement>(null);
  const boQua = () => { dongBoQua(t.code); requestAnimationFrame(() => o.current?.querySelector('button')?.focus({ preventScroll: true })); };
  return (
    <span ref={o} style={{ display: 'contents' }}>
      {t.dai ? (
        <span className={lopDai} role="group" aria-label={c.hoiMucTieu}>
          <b>{c.hoiMucTieu}</b>
          <button type="button" onClick={onMo}>{c.doiMucTieu}</button>
          <button type="button" onClick={boQua} aria-label={c.boQua} title={c.boQua}><svg viewBox="0 0 20 20" aria-hidden><path d="m5 5 10 10M15 5 5 15" /></svg></button>
        </span>
      ) : <button type="button" className={lopNut} onClick={onMo}>{c.doiMucTieu}</button>}
    </span>
  );
}
