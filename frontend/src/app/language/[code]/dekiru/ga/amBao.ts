'use client';

/** Âm báo ga: tự phát bằng Web Audio, mặc định TẮT, nhớ lựa chọn trên máy (nút ở trang tổng quan, dùng chung cả khoá). */
import { useCallback, useEffect, useState } from 'react';

/** [tần số Hz, bắt đầu sau (giây), dài (giây)] */
export type Not = [tan: number, luc: number, dai: number];
export const TIENG = {
  lenTau: [[659, 0, 0.25], [784, 0.16, 0.25], [988, 0.32, 0.25], [1319, 0.48, 0.6]],
  dongDau: [[110, 0.25, 0.3], [784, 0.7, 0.3], [1047, 0.85, 0.5]],
  thu: [[784, 0, 0.2], [988, 0.14, 0.3]],
  dung: [[1760, 0, 0.12], [2349, 0.1, 0.22]],
  sai: [[220, 0, 0.2], [196, 0.2, 0.35]],
} satisfies Record<string, Not[]>;

let ac: AudioContext | null = null; // một bộ phát cho cả trang: mỗi bài học có thể có hàng chục khối trắc nghiệm
function phat(not: Not[]) {
  try {
    const A = (ac ??= new AudioContext());
    void A.resume();
    for (const [f, luc, dai] of not) {
      const o = A.createOscillator(); const g = A.createGain(); const t = A.currentTime + luc;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + dai);
      o.connect(g).connect(A.destination); o.start(t); o.stop(t + dai);
    }
  } catch { /* trình duyệt không cho phát */ }
}

export function useAmBao(storageKey: string) {
  const khoa = `${storageKey}:am-bao`;
  const [bat, setBat] = useState(false);
  useEffect(() => { try { setBat(localStorage.getItem(khoa) === '1'); } catch { /* bị chặn lưu trữ */ } }, [khoa]);
  const doi = () => {
    const moi = !bat;
    setBat(moi);
    try { localStorage.setItem(khoa, moi ? '1' : '0'); } catch { /* bỏ qua */ }
    if (moi) phat(TIENG.thu);
  };
  const keu = useCallback((n: Not[]) => { if (bat) phat(n); }, [bat]);
  return { bat, doi, keu };
}
