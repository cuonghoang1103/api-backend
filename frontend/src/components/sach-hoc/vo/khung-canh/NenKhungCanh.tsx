'use client';

/** Lớp nền của khung cảnh. Đặt làm con ĐẦU TIÊN của khung có `position: relative; isolation: isolate`. Mỗi cảnh là một gói riêng, chỉ tải khi chọn. */
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { MaCanh } from './khungCanh';
import type { KhungCanhDangDung } from './useKhungCanh';
import s from './khungCanh.module.css';

export type CanhProps = { hieuUng: boolean };
const CANH: Partial<Record<MaCanh, ComponentType<CanhProps>>> = {
  xuan: dynamic(() => import('./canh/xuan'), { ssr: false }),
  ha: dynamic(() => import('./canh/ha'), { ssr: false }),
  thu: dynamic(() => import('./canh/thu'), { ssr: false }),
  dong: dynamic(() => import('./canh/dong'), { ssr: false }),
  'mua-dem': dynamic(() => import('./canh/muaDem'), { ssr: false }),
  bien: dynamic(() => import('./canh/bien'), { ssr: false }),
  rung: dynamic(() => import('./canh/rung'), { ssr: false }),
};

export function NenKhungCanh({ kc, kieu }: { kc: KhungCanhDangDung; kieu: 'ban' | 'bai' }) {
  const C = kc.canh ? CANH[kc.canh] : undefined;
  return (
    <div className={s.nen} data-kieu={kieu} data-nen={kc.canh ?? 'cho'} data-buoi={kc.buoi} aria-hidden>
      <div className={s.man}>{C && <C key={kc.canh} hieuUng={kc.hieuUng} />}</div>
    </div>
  );
}
