/** Chạy một kịch bản: dãy bước, mỗi bước giữ `ms` mili giây rồi sang bước sau, hết thì gọi `het`. Chỉ có hẹn giờ, không vòng lặp nào. */
import { useEffect, useRef, useState } from 'react';
import { dangCuon } from '../../cuongmini/giacQuan';

/**
 * Làm việc `f` sau `ms`, nhưng chỉ khi trang thật sự yên: đang cuộn thì hỏi lại mỗi 0,7 giây. Không dùng khiNgungCuon ở đây: máy chậm có khung dài gần
 * 300 ms, dài hơn ngưỡng "ngừng cuộn" 220 ms của nó, nên cảnh đổi hình ngay giữa lúc cuộn và khựng thêm (đo 24/12/2026).
 */
export function khiYen(f: () => void, ms: number): () => void { let h = setTimeout(function thu() { if (dangCuon()) h = setTimeout(thu, 700); else f(); }, ms); return () => clearTimeout(h); }

export interface BuocKich { ms: number }
export function useKich<T extends BuocKich>(ds: readonly T[], chay: boolean, het: () => void): T {
  const [i, setI] = useState(0), truoc = useRef(ds), hetRef = useRef(het); hetRef.current = het;
  if (truoc.current !== ds) { truoc.current = ds; if (i) setI(0); }
  const k = Math.min(i, ds.length - 1);
  useEffect(() => { if (!chay) return undefined; return khiYen(() => { if (k + 1 < ds.length) setI(k + 1); else hetRef.current(); }, ds[k].ms); }, [k, ds, chay]);
  return ds[k];
}
