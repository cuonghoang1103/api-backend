'use client';

/** Dữ liệu chung của trang /language cho cả hai phong cách (con phố, Cổ điển): tiến độ thật, nên học tiếp gì, từ của ngày. */
import { useEffect, useMemo, useState } from 'react';
import { languageApi } from '@/lib/language-api';
import { useTienDoBaKhoa } from '@/lib/useTienDoBaKhoa';
import { BA_KHOA, type KhoaCuaTieng, type MaTieng } from '@/lib/tienDoBaKhoa';
import { docVaGhiLanCuoi } from '@/components/language/mascot/trangThaiBip';
import type { LanguageCard, VocabWord } from '@/types/language';

export type Tiem = KhoaCuaTieng & { bai: number | null; due: number; tu: number; counts: LanguageCard['counts'] | null };

export function useNgoaiNgu() {
  const td = useTienDoBaKhoa();
  const tiem = useMemo<Tiem[]>(() => BA_KHOA.map((k) => {
    const l = td.tieng?.find((t) => t.code === k.code);
    return { ...k, bai: td.bai?.[k.code] ?? null, due: l?.progress?.due ?? 0, tu: l?.progress?.learned ?? 0, counts: l?.counts ?? null };
  }), [td.tieng, td.bai]);

  /** Khoá nên học tiếp: nhiều thẻ đến hạn nhất, rồi tới nhiều bài đã học nhất. Chưa học gì ⇒ null. */
  const tiep = useMemo<Tiem | null>(() => {
    const co = tiem.filter((t) => t.due > 0 || t.tu > 0 || (t.bai ?? 0) > 0);
    return co.length ? [...co].sort((a, b) => b.due - a.due || (b.bai ?? 0) - (a.bai ?? 0) || b.tu - a.tu)[0] : null;
  }, [tiem]);

  /** Biết đủ để hiện lời gợi ý (không chớp "chưa học gì" với người đang học dở). */
  const sanSang = td.bai !== null && td.tieng !== null;
  const sapMo = useMemo(() => (td.tieng ?? []).filter((l) => !BA_KHOA.some((k) => k.code === l.code)), [td.tieng]);

  const [vangNgay, setVangNgay] = useState<number | null>(null);
  useEffect(() => { setVangNgay(docVaGhiLanCuoi()); }, []);
  const [streak, setStreak] = useState<number | undefined>(undefined);
  const maTiep = sanSang ? tiep?.code : undefined;
  useEffect(() => {
    if (!td.dangNhap || !maTiep) return;
    let con = true;
    languageApi.practice(maTiep).then((r) => { if (con) setStreak(r.data.data?.state?.streak ?? 0); }).catch(() => {});
    return () => { con = false; };
  }, [td.dangNhap, maTiep]);

  return { tiem, tiep, sanSang, sapMo, dangNhap: td.dangNhap, loi: td.loi, vangNgay, streak };
}

const ngayTrongNam = (d: Date) => Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86_400_000);
/** Cùng một ngày thì ai cũng thấy cùng một từ. */
export function useTuCuaNgay(code: MaTieng): VocabWord | null {
  const [tu, setTu] = useState<{ code: MaTieng; w: VocabWord } | null>(null);
  useEffect(() => {
    let con = true;
    languageApi.vocab(code, { limit: 100, page: 1 }).then((r) => {
      const ds = r.data.data ?? [];
      if (con && ds.length) setTu({ code, w: ds[ngayTrongNam(new Date()) % ds.length] });
    }).catch(() => {});
    return () => { con = false; };
  }, [code]);
  return tu?.code === code ? tu.w : null;
}
