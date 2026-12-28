'use client';

/** Dữ liệu chung của trang /language cho cả hai phong cách (con phố, Cổ điển): tiến độ thật, nên học tiếp gì, từ của ngày. */
import { useEffect, useMemo, useState } from 'react';
import { languageApi } from '@/lib/language-api';
import { duongVao, khoaTiep, mocCuaTieng, type KhoaHoc } from '@/lib/mucTieuNgonNgu';
import { useNhoKhoa } from '@/lib/useNhoKhoa';
import { useTienDoBaKhoa } from '@/lib/useTienDoBaKhoa';
import { BA_KHOA, type KhoaCuaTieng, type MaTieng } from '@/lib/tienDoBaKhoa';
import { docVaGhiLanCuoi } from './linh-vat-sanh/lanCuoi';
import type { LanguageCard, VocabWord } from '@/types/language';

export type Tiem = KhoaCuaTieng & {
  bai: number | null; due: number; tu: number; counts: LanguageCard['counts'] | null;
  /** Khoá đang học gần nhất ở tiếng này; `href` trỏ sẵn tới đó. null = chưa có khoá nào. */
  dang: KhoaHoc | null;
  /** Người mới ở tiếng này: bấm vào thì hỏi "Bạn muốn học gì?". */
  hoi: boolean;
  /** Người cũ, chưa chọn mục tiêu và chưa bỏ qua: hiện dải câu hỏi nhỏ. */
  dai: boolean;
  /** Đã học ở tiếng này: tiệm có nút "Đổi khoá" ngay ở sảnh. */
  doi: boolean;
  /** Lần học gần nhất (ms); 0 = không rõ, -1 = chưa có. */
  moc: number;
};

export function useNgoaiNgu() {
  const td = useTienDoBaKhoa();
  const nho = useNhoKhoa();
  /** Khách thì biết ngay từ bản trên máy; đã đăng nhập thì chờ cả thẻ từ vựng của máy chủ rồi mới coi là người mới. */
  const biet = td.khoa !== null && (td.tieng !== null || !td.dangNhap);
  const tiem = useMemo<Tiem[]>(() => BA_KHOA.map((k) => {
    const l = td.tieng?.find((t) => t.code === k.code), due = l?.progress?.due ?? 0, tu = l?.progress?.learned ?? 0, td2 = td.khoa ?? {};
    const dang = khoaTiep(k.code, nho, td2), daHoc = due > 0 || tu > 0, x = nho[k.code];
    return { ...k, href: duongVao(k.code, nho, td2, daHoc), bai: td.bai?.[k.code] ?? null, due, tu, counts: l?.counts ?? null, dang, hoi: biet && !dang && !daHoc, dai: biet && (!!dang || daHoc) && !x?.chon && !x?.boQua, doi: biet && (!!dang || daHoc), moc: mocCuaTieng(k.code, nho, td2) };
  }), [td.tieng, td.bai, td.khoa, nho, biet]);

  /** Tiếng nên học tiếp: học gần đây nhất. Không rõ lúc nào thì nhiều thẻ đến hạn nhất, rồi nhiều bài nhất. Chưa học gì ⇒ null. */
  const tiep = useMemo<Tiem | null>(() => {
    const co = tiem.filter((t) => t.dang || t.due > 0 || t.tu > 0);
    return co.length ? [...co].sort((a, b) => Math.max(b.moc, 0) - Math.max(a.moc, 0) || b.due - a.due || (b.bai ?? 0) - (a.bai ?? 0) || b.tu - a.tu)[0] : null;
  }, [tiem]);

  /** Khoá đang học của từng tiếng, cho hộp "Bạn muốn học gì?" đổi tiếng tại chỗ. */
  const dangHoc = useMemo<Partial<Record<MaTieng, string>>>(() => Object.fromEntries(tiem.map((t) => [t.code, t.dang?.ma])), [tiem]);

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

  return { tiem, tiep, dangHoc, sanSang, sapMo, dangNhap: td.dangNhap, loi: td.loi, vangNgay, streak };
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
