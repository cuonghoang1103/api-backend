/**
 * Khám phá cùng CuongMini — thư viện CÁ NHÂN của người xem: tiến độ ("tiếp tục xem"), lịch sử, đã thích, xem sau.
 *
 * Chỉ nằm ở localStorage (yêu cầu 30/11/2026) — máy chủ không lưu gì, khách chưa đăng nhập vẫn dùng đủ. Đổi máy thì mất:
 * chấp nhận được với một trang khám phá; lúc nào cần đồng bộ thì mới đưa lên tài khoản.
 *
 * ⚠️ Kho persist đọc localStorage NGAY khi tạo ⇒ HTML máy chủ (rỗng) khác lần vẽ đầu ở trình duyệt. Mọi chỗ hiện dữ liệu
 * từ kho này phải chờ `useDaGan()` (đã gắn ở client) rồi mới vẽ, không thì React báo lệch hydrate.
 *
 * Trần kích thước: lịch sử giữ 200 mục gần nhất — mỗi video xem để lại một mục, không chặn thì nó lớn vô hạn.
 */
'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ssrSafeStorage } from './ssrSafeStorage';

export interface TienDoKP {
  /** Giây đã xem tới. */
  giay: number;
  /** Thời lượng thật đọc từ trình phát (có thể lệch số trong dữ liệu vài giây). */
  thoiLuong: number;
  /** Lần cuối mở (ms). */
  luc: number;
}

interface KhamPhaState {
  tienDo: Record<string, TienDoKP>;
  /** slug → lúc thích (ms). */
  daThich: Record<string, number>;
  /** slug → lúc thêm (ms). */
  xemSau: Record<string, number>;

  ghiTienDo: (slug: string, giay: number, thoiLuong: number) => void;
  /** Mở trang xem (kể cả video sắp ra) ⇒ có mặt trong lịch sử. */
  ghiDaMo: (slug: string) => void;
  xoaLichSu: (slug?: string) => void;
  batThich: (slug: string) => boolean;
  batXemSau: (slug: string) => boolean;
}

const TRAN_LICH_SU = 200;

function catBot(td: Record<string, TienDoKP>): Record<string, TienDoKP> {
  const ds = Object.entries(td);
  if (ds.length <= TRAN_LICH_SU) return td;
  return Object.fromEntries(ds.sort((a, b) => b[1].luc - a[1].luc).slice(0, TRAN_LICH_SU));
}

export const useKhamPhaStore = create<KhamPhaState>()(
  persist(
    (set, get) => ({
      tienDo: {},
      daThich: {},
      xemSau: {},

      ghiTienDo: (slug, giay, thoiLuong) => set((s) => ({
        tienDo: catBot({ ...s.tienDo, [slug]: { giay: Math.max(0, Math.floor(giay)), thoiLuong: Math.max(0, Math.floor(thoiLuong)), luc: Date.now() } }),
      })),
      ghiDaMo: (slug) => set((s) => {
        const cu = s.tienDo[slug];
        return { tienDo: catBot({ ...s.tienDo, [slug]: { giay: cu?.giay ?? 0, thoiLuong: cu?.thoiLuong ?? 0, luc: Date.now() } }) };
      }),
      xoaLichSu: (slug) => set((s) => {
        if (!slug) return { tienDo: {} };
        const con = { ...s.tienDo };
        delete con[slug];
        return { tienDo: con };
      }),
      batThich: (slug) => {
        const co = !!get().daThich[slug];
        set((s) => {
          const con = { ...s.daThich };
          if (co) delete con[slug]; else con[slug] = Date.now();
          return { daThich: con };
        });
        return !co;
      },
      batXemSau: (slug) => {
        const co = !!get().xemSau[slug];
        set((s) => {
          const con = { ...s.xemSau };
          if (co) delete con[slug]; else con[slug] = Date.now();
          return { xemSau: con };
        });
        return !co;
      },
    }),
    {
      name: 'ct-kham-pha',
      version: 1,
      storage: createJSONStorage(() => ssrSafeStorage),
      partialize: (s) => ({ tienDo: s.tienDo, daThich: s.daThich, xemSau: s.xemSau }),
    },
  ),
);

/** Tỉ lệ đã xem 0–1 (0 nếu chưa biết thời lượng). */
export function tiLeDaXem(td: TienDoKP | undefined): number {
  if (!td || !td.thoiLuong) return 0;
  return Math.min(1, td.giay / td.thoiLuong);
}

/** "Tiếp tục xem" = đã xem > 10 giây và chưa tới 95%. */
export function dangXemDo(td: TienDoKP | undefined): boolean {
  const r = tiLeDaXem(td);
  return !!td && td.giay > 10 && r < 0.95;
}

/** `true` sau lần vẽ đầu ở client — xem cảnh báo đầu tệp. */
export function useDaGan(): boolean {
  const [g, datG] = useState(false);
  useEffect(() => { datG(true); }, []);
  return g;
}
