'use client';

/**
 * Khu "Môn nổi bật ngành SE / Đang hot mùa thi / Nâng cao" của /academy (v2) — giai đoạn 7b.
 *
 * Tiêu chí (dữ liệu thật từ `GET /courses/semester/:id?gon=1` + sổ DONE):
 *  - Nổi bật ngành SE: mã môn trong `MON_SE_NOI_BAT` (chuyên ngành hẹp Node.js SDN302·MMA301·WDP301, .NET PRN212·222·232,
 *    đồ án SWP391, FER202) — giữ thứ tự danh sách (thứ tự học).
 *  - Đang hot mùa thi: mã trong `MON_MUA_THI` (môn nền hay trượt, có đề PE/FE/PT ở Phòng thi), nhiều bài trước.
 *  - Nâng cao: môn mã ngành phần mềm (PRN/SDN/MMA/WDP/SWD/SWP/PRJ/SWT/SWR/FER/CSD/DBI/LAB) level ≠ BEGINNER, nhiều bài trước.
 *  Chỉ môn có ít nhất 1 bài. API theo kỳ không trả giờ video ⇒ không dùng giờ ở đây.
 */
import { useMemo } from 'react';
import type { Course, Semester } from '@/types';
import { khoaDu100 } from '@/lib/khoaDu100';
import { pickLang } from '@/lib/utils';
import { giaiMa } from '@/components/courses/khoa/v2/chuKhoaV2';
import type { BoChu, NgonNgu } from '../chuong-trinh/chu';
import KhuNoiBat, { CHU_NOI_BAT, type ChuNoiBat } from './KhuNoiBat';
import { laMoi, MON_MUA_THI, MON_SE_NOI_BAT, SO_MUC, type LoaiHuyHieu, type MucNoiBat, type TabNoiBat } from './chonNoiBat';

const MA_NGANH_PM = /^(PRN|SDN|MMA|WDP|SWD|SWP|PRJ|SWT|SWR|FER|CSD|DBI|LAB)\d/i;

const CHU: Record<NgonNgu, Pick<ChuNoiBat, 'tieuDe' | 'moTa' | 'tab'> & { ky: (n: string) => string; lyDo: (y: string[]) => string; se: string; thi: string; done: string; moi: (d: string) => string; cap: string }> = {
  vi: {
    tieuDe: 'Môn nổi bật — miễn phí trọn đời',
    moTa: 'Môn chuyên ngành Kỹ thuật phần mềm (Node.js, React Native, .NET, đồ án) và các môn đang hot mùa thi — có bài giảng, slide và đề ôn.',
    tab: { noiBat: 'Ngành SE', hot: 'Hot mùa thi', nangCao: 'Nâng cao' },
    ky: (n) => n,
    lyDo: (y) => `Vì sao ở đây: ${y.join(' · ')}`,
    se: 'môn chuyên ngành SE',
    thi: 'có đề ôn PE/FE trong Phòng thi',
    done: 'đủ video giọng mới',
    moi: (d) => `vừa hoàn thiện ${d}`,
    cap: 'môn trung cấp trở lên',
  },
  en: {
    tieuDe: 'Featured subjects — free forever',
    moTa: 'Software Engineering specialisation subjects (Node.js, React Native, .NET, capstone) and the subjects everyone is cramming for this exam season.',
    tab: { noiBat: 'SE major', hot: 'Exam season', nangCao: 'Advanced' },
    ky: (n) => n.replace(/^K[ỳy]\s*/i, 'Term ').replace(/Thực tập/i, 'Internship'),
    lyDo: (y) => `Why it is here: ${y.join(' · ')}`,
    se: 'SE specialisation subject',
    thi: 'PE/FE practice in the Exam Room',
    done: 'full video coverage',
    moi: (d) => `just completed ${d}`,
    cap: 'intermediate or above',
  },
};

export default function KhuNoiBatMon({
  allCourses,
  semesters,
  nn,
  c,
  className,
}: {
  allCourses: Course[];
  semesters: Semester[];
  nn: NgonNgu;
  c: BoChu;
  className?: string;
}) {
  const nhom = useMemo(() => {
    const bayGio = Date.now();
    const k = CHU[nn];
    const tenKy = new Map(semesters.map((s) => [s.id, s.name]));
    const theoMa = new Map<string, Course>();
    for (const m of allCourses) {
      const ma = (m.courseCode || '').trim().toUpperCase();
      if (ma && (m.totalLessons || 0) > 0 && !theoMa.has(ma)) theoMa.set(ma, m);
    }
    const doi = (m: Course, tab: TabNoiBat): MucNoiBat => {
      const ma = (m.courseCode || '').trim().toUpperCase();
      const ten = giaiMa(pickLang(m.title, nn));
      const laSe = MON_SE_NOI_BAT.includes(ma);
      const laThi = MON_MUA_THI.includes(ma);
      const moi = laMoi(m.slug, bayGio);
      const nangCao = m.level !== 'BEGINNER';
      const co: Record<LoaiHuyHieu, boolean> = { hot: laThi, moi: moi != null, noiBat: laSe || Boolean(khoaDu100(m.slug)), nangCao };
      const thuTu: LoaiHuyHieu[] =
        tab === 'hot' ? ['hot', 'moi', 'noiBat', 'nangCao'] : tab === 'nangCao' ? ['nangCao', 'moi', 'hot', 'noiBat'] : ['noiBat', 'moi', 'hot', 'nangCao'];
      const lyDo: string[] = [];
      if (laSe) lyDo.push(k.se);
      if (laThi) lyDo.push(k.thi);
      if (moi) lyDo.push(k.moi(moi));
      else if (khoaDu100(m.slug)) lyDo.push(k.done);
      if (nangCao) lyDo.push(k.cap);
      const ky = m.semesterId != null ? tenKy.get(m.semesterId) : undefined;
      return {
        khoa: `${ma}-${m.id}`,
        href: `/courses/${m.slug}`,
        ten,
        moTa: m.shortDescription ? giaiMa(pickLang(m.shortDescription, nn)) : null,
        anh: m.thumbnailUrl ?? null,
        chuThay: ma || ten,
        tren: [ma, ky ? k.ky(ky) : ''].filter(Boolean).join(' · '),
        duoi: [m.totalLessons > 0 ? c.bai(m.totalLessons) : '', c.capDo[m.level] ?? ''].filter(Boolean),
        huyHieu: thuTu.filter((h) => co[h]).slice(0, 2),
        lyDo: k.lyDo(lyDo),
      };
    };
    const lay = (ds: readonly string[]) => ds.map((ma) => theoMa.get(ma)).filter((m): m is Course => Boolean(m));
    const nhieuBai = (a: Course, b: Course) => (b.totalLessons || 0) - (a.totalLessons || 0);
    const nangCao = [...theoMa.entries()]
      .filter(([ma, m]) => MA_NGANH_PM.test(ma) && m.level !== 'BEGINNER')
      .map(([, m]) => m)
      .sort(nhieuBai);
    return {
      noiBat: lay(MON_SE_NOI_BAT).slice(0, SO_MUC).map((m) => doi(m, 'noiBat')),
      hot: lay(MON_MUA_THI).sort(nhieuBai).slice(0, SO_MUC).map((m) => doi(m, 'hot')),
      nangCao: nangCao.slice(0, SO_MUC).map((m) => doi(m, 'nangCao')),
    };
  }, [allCourses, semesters, nn, c]);

  if (!allCourses.length) return null;
  return <KhuNoiBat id="mon-noi-bat" chu={{ ...CHU_NOI_BAT[nn], ...CHU[nn] }} nhom={nhom} className={className} />;
}
