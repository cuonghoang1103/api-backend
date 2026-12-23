/** Chạy một kịch bản: dãy bước, mỗi bước giữ `ms` mili giây rồi sang bước sau, hết thì gọi `het`. Chỉ có hẹn giờ, không vòng lặp nào. */
import { useEffect, useRef, useState } from 'react';
import { boCho, khiNgungCuon } from '../../cuongmini/giacQuan';

export interface BuocKich { ms: number }
export function useKich<T extends BuocKich>(ds: readonly T[], chay: boolean, het: () => void): T {
  const [i, setI] = useState(0), truoc = useRef(ds), hetRef = useRef(het); hetRef.current = het;
  if (truoc.current !== ds) { truoc.current = ds; if (i) setI(0); }
  const k = Math.min(i, ds.length - 1);
  useEffect(() => { if (!chay) return; const chu = {}; /* đang cuộn thì đứng yên hình hiện tại, ngừng cuộn mới sang bước sau */ const h = setTimeout(() => khiNgungCuon(chu, () => { if (k + 1 < ds.length) setI(k + 1); else hetRef.current(); }), ds[k].ms); return () => { clearTimeout(h); boCho(chu); }; }, [k, ds, chay]);
  return ds[k];
}
