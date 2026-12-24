'use client';
/** Cảnh khách ghé chơi trên nút trợ lý: đi tới, chơi, vẫy, đi về. Chỉ tải khi có khách. Vẽ trong nút, không nhận chuột: bấm lúc nào cũng mở được khung chat. */
import { useEffect, useMemo, useState } from 'react';
import { KICH_BAN, daiKichBan } from '../dang';
import { BanNho } from './BanNho';
import { CanhNhom } from './CanhNhom';
import type { TenBan } from './daBan';
import { canhNhom, type TroNhom } from './troNhom';

export const CO = 66; const NHIP = 150; const BUOC = 8; const XA = 74;
/** Chỗ khách đứng: mép trái so với mép trái robot trong nút (px). */
export const choKhach = (tro: TroNhom): number => { const c = canhNhom(tro, 2); return ((c.cho[0].x - c.cho[1].x) * CO) / 168; };
export default function CanhKhach({ ai, tro, xong }: { ai: TenBan; tro: TroNhom; xong: () => void }) {
  const [pha, datPha] = useState<'vao' | 'choi' | 'vay' | 've'>('vao'); const [i, datI] = useState(0); const x = useMemo(() => choKhach(tro), [tro]);
  useEffect(() => {
    if (pha === 'choi') return undefined; if (pha === 'vay') { const h = window.setTimeout(() => { datI(0); datPha('ve'); }, daiKichBan(KICH_BAN.vay)); return () => window.clearTimeout(h); }
    const h = window.setTimeout(() => { if (i + 1 < BUOC) datI(i + 1); else if (pha === 'vao') datPha('choi'); else xong(); }, NHIP); return () => window.clearTimeout(h);
  }, [pha, i, xong]);
  if (pha === 'choi') return <span data-khach={ai} style={{ position: 'absolute', left: x, bottom: 0, display: 'block' }}><CanhNhom tro={tro} ai={[ai, 'cuongmini']} size={CO} xong={() => datPha('vay')} /></span>;
  const di = pha !== 'vay'; const tien = pha === 'vao' ? (i + 1) / BUOC : pha === 've' ? 1 - (i + 1) / BUOC : 1;
  return (
    <span data-khach={ai}>
      <span style={{ position: 'absolute', left: x, bottom: 0, transform: `translateX(${Math.round((tien - 1) * XA)}px)${pha === 've' ? ' scaleX(-1)' : ''}`, opacity: Math.min(1, tien * 2.5), transition: di ? `transform ${NHIP}ms steps(3), opacity ${NHIP}ms steps(3)` : undefined }}>
        {di ? <BanNho ai={ai} size={CO} dang="di" khung={i % 4} chuyen={110} /> : <BanNho ai={ai} size={CO} kichBan={KICH_BAN.vay} />}
      </span>
      {/* CuongMini quay sang nhìn khách, khách vẫy thì vẫy lại */}
      <span style={{ position: 'absolute', left: 0, bottom: 0, transform: 'scaleX(-1)' }}>{pha === 'vay' ? <BanNho ai="cuongmini" size={CO} kichBan={KICH_BAN.vay} lan={1} /> : <BanNho ai="cuongmini" size={CO} dang="xem" khung={0} />}</span>
    </span>
  );
}
