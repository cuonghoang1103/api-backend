'use client';
/**
 * Một cư dân của làng (24/12/2026, chủ web duyệt hình mới): cùng bộ xương, cùng emote với CuongMini (components/cuongmini/ban). Bộ máy của AgentScene ra lệnh
 * thẳng qua tay cầm (`dat`, `chop`, `nghi`), không đi qua state của cả cảnh: đổi dáng một bạn thì chỉ bạn đó vẽ lại.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { BanNho } from '@/components/cuongmini/ban/BanNho';
import type { Khung } from '@/components/cuongmini/dang';
import { toiVach } from '@/components/cuongmini/kichBan';
import type { AgentKind } from './agents';

export type VaiDien = { k: 'dung' } | { k: 'di' } | { k: 'dien'; ds: readonly Khung[] };
export interface TayCamCuDan { dat: (v: VaiDien) => void; chop: () => void; nghi: (v: boolean) => void }
/** Mỗi bước chân. Chậm hơn thì chân trượt trên đất, nhanh hơn thì chạy. */
const BUOC = 180;

const CuDan = forwardRef<TayCamCuDan, { kind: AgentKind; size: number }>(function CuDan({ kind, size }, ref) {
  const [vai, datVai] = useState<{ v: VaiDien; lan: number }>({ v: { k: 'dung' }, lan: 0 }); const [khung, datKhung] = useState(0); const [nham, datNham] = useState(false); const [nghi, datNghi] = useState(true); const hen = useRef(0);
  useImperativeHandle(ref, () => ({
    dat: (v) => datVai((x) => (v.k !== 'dien' && x.v.k === v.k ? x : { v, lan: x.lan + 1 })),
    chop: () => { datNham(true); window.clearTimeout(hen.current); hen.current = window.setTimeout(() => datNham(false), toiVach(130)); }, nghi: datNghi,
  }), []);
  useEffect(() => () => window.clearTimeout(hen.current), []);
  const di = vai.v.k === 'di'; useEffect(() => { if (!di || nghi) return undefined; let h = 0; const buoc = () => { datKhung((x) => (x + 1) % 4); h = window.setTimeout(buoc, toiVach(12, BUOC)); }; h = window.setTimeout(buoc, toiVach(12, BUOC)); return () => window.clearTimeout(h); }, [di, nghi]);
  const ai = kind === 'panda' ? 'cuongmini' : kind;
  return di ? <BanNho ai={ai} size={size} dang="di" khung={khung} chuyen={150} nho /> : <BanNho ai={ai} size={size} kichBan={vai.v.k === 'dien' ? vai.v.ds : undefined} lan={vai.lan} nham={nham} nghi={nghi} nho />;
});
export default CuDan;
