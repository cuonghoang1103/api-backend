/**
 * CT Language — CHUỖI NGÀY HỌC CHUNG trên web (29/11/2026). MỘT con số cho web · desktop · iOS:
 * `GET /api/v1/ctlanguage/chuoi` hợp mọi nguồn ghi ngày học của tài khoản (sách học, câu nền, sổ tay app, thẻ ôn, thi…).
 * Luật ở máy chủ: `src/services/ctlanguage/chuoiChungThuan.ts`. Hợp đồng: docs/ctl-parity.md.
 * (`GET /ielts/chuoi?stage=…` cũng trả chuỗi chung ở cấp đầu — chuỗi riêng của khoá nằm trong `khoa`.)
 */
'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export type NguonChuoi = 'khoa' | 'soTu' | 'hoatDong' | 'onThe' | 'thiMay' | 'thi';

export interface ChuoiChung {
  homNay: string;
  chuoi: number;
  kyLuc: number;
  tongNgay: number;
  daHocHomNay: boolean;
  ngay: { day: string; viec: number; nguon?: NguonChuoi[] }[];
  /** Chỉ có khi đọc qua `/ielts/chuoi?stage=…`. */
  khoa?: { stage: string; chuoi: number; kyLuc: number; tongNgay: number; daHocHomNay: boolean };
}

export const layChuoiChung = async (): Promise<ChuoiChung> => (await api.get('/ctlanguage/chuoi')).data.data as ChuoiChung;

/** Chuỗi chung của người đang đăng nhập; `null` khi khách / chưa tải / lỗi mạng. `lamMoi` đổi ⇒ tải lại. */
export function useChuoiChung(dangNhap: boolean, lamMoi?: unknown): ChuoiChung | null {
  const [c, setC] = useState<ChuoiChung | null>(null);
  useEffect(() => {
    if (!dangNhap) { setC(null); return; }
    let song = true;
    layChuoiChung().then((x) => { if (song) setC(x); }).catch(() => { /* mất mạng: nơi gọi tự lùi về số trên máy */ });
    return () => { song = false; };
  }, [dangNhap, lamMoi]);
  return c;
}
