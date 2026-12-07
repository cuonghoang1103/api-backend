'use client';

/** Khu "Khoá nổi bật / Đang hot / Nâng cao" của /courses (v2) — dữ liệu: `chonKhoaNoiBat` (tiêu chí ghi ở `chonNoiBat.ts`). */
import { useMemo } from 'react';
import type { MonChuongTrinh } from '@/types';
import { khoaDu100 } from '@/lib/khoaDu100';
import { pickLang } from '@/lib/utils';
import { tenNganh, type BoChu, type NgonNgu } from '../chuong-trinh/chu';
import KhuNoiBat, { CHU_NOI_BAT, type ChuNoiBat } from './KhuNoiBat';
import { chonKhoaNoiBat, CHU_DE_HOT, huyHieuKhoa, laMoi, type MucNoiBat, type TabNoiBat } from './chonNoiBat';

const CHU: Record<NgonNgu, Pick<ChuNoiBat, 'tieuDe' | 'moTa' | 'tab'> & { lyDo: (y: string[]) => string; gioVideo: string; done: string; moi: (d: string) => string; hot: string; cap: string }> = {
  vi: {
    tieuDe: 'Khoá nổi bật — học miễn phí trọn đời',
    moTa: 'Chọn từ dữ liệu thật: nhiều giờ video, đã soạn đủ bài, chủ đề đang được tuyển nhiều. Bấm là vào học ngay.',
    tab: { noiBat: 'Nổi bật', hot: 'Đang hot', nangCao: 'Nâng cao' },
    lyDo: (y) => `Vì sao ở đây: ${y.join(' · ')}`,
    gioVideo: 'giờ video',
    done: 'đủ video giọng mới',
    moi: (d) => `vừa hoàn thiện ${d}`,
    hot: 'chủ đề đang được tuyển nhiều',
    cap: 'trình độ trung cấp trở lên',
  },
  en: {
    tieuDe: 'Featured courses — free forever',
    moTa: 'Picked from real data: most video hours, fully written, topics employers are hiring for. One click and you are learning.',
    tab: { noiBat: 'Featured', hot: 'Trending', nangCao: 'Advanced' },
    lyDo: (y) => `Why it is here: ${y.join(' · ')}`,
    gioVideo: 'video hours',
    done: 'full video coverage',
    moi: (d) => `just completed ${d}`,
    hot: 'in-demand topic',
    cap: 'intermediate or above',
  },
};

export default function KhuNoiBatKhoa({ tatCa, nn, c, className }: { tatCa: MonChuongTrinh[]; nn: NgonNgu; c: BoChu; className?: string }) {
  const nhom = useMemo(() => {
    const bayGio = Date.now();
    const k = CHU[nn];
    const doi = (m: MonChuongTrinh, tab: TabNoiBat): MucNoiBat => {
      const ten = pickLang(m.title, nn);
      const gio = m.totalDurationSeconds >= 3600 ? c.gio(m.totalDurationSeconds) : '';
      const nganh = tenNganh(m.categorySlug, m.categoryName, nn);
      const lyDo: string[] = [];
      if (m.totalDurationSeconds >= 3600) lyDo.push(`${Math.round(m.totalDurationSeconds / 3600)} ${k.gioVideo}`);
      const moi = laMoi(m.slug, bayGio);
      if (moi) lyDo.push(k.moi(moi));
      else if (khoaDu100(m.slug)) lyDo.push(k.done);
      if (CHU_DE_HOT.has(m.slug)) lyDo.push(k.hot);
      if (m.level !== 'BEGINNER') lyDo.push(k.cap);
      return {
        khoa: m.slug,
        href: `/courses/${m.slug}`,
        ten,
        moTa: m.shortDescription ? pickLang(m.shortDescription, nn) : null,
        anh: m.thumbnailUrl,
        chuThay: m.courseCode || ten.split(/[:—(]/)[0]!.trim(),
        tren: [m.loTrinhKy ? c.kyNgan(m.loTrinhKy) : '', nganh].filter(Boolean).join(' · '),
        duoi: [m.totalLessons > 0 ? c.bai(m.totalLessons) : '', gio, c.capDo[m.level] ?? ''].filter(Boolean),
        huyHieu: huyHieuKhoa(m, tab, bayGio),
        lyDo: k.lyDo(lyDo),
      };
    };
    const ds = chonKhoaNoiBat(tatCa);
    return {
      noiBat: ds.noiBat.map((m) => doi(m, 'noiBat')),
      hot: ds.hot.map((m) => doi(m, 'hot')),
      nangCao: ds.nangCao.map((m) => doi(m, 'nangCao')),
    };
  }, [tatCa, nn, c]);

  if (!tatCa.length) return null;
  return (
    <KhuNoiBat
      id="khoa-noi-bat"
      chu={{ ...CHU_NOI_BAT[nn], ...CHU[nn] }}
      nhom={nhom}
      className={className}
    />
  );
}
