'use client';

/**
 * 🗺 Sơ đồ khoá học / môn Academy (22/12/2026, bản 2) — đổi chương/bài của khoá về dữ liệu sơ đồ dùng chung rồi vẽ bằng
 * components/so-do-hoc/SoDoHoc (cùng thành phần với /roadmap/<slug>). Mở dạng hộp thoại phủ kín màn hình từ trang học
 * (nút "Lộ trình") và trang giới thiệu khoá.
 *
 * Dữ liệu: `sections` của khoá + `GET /courses/:slug/roadmap` (mô tả từng bài, tuỳ chọn). Sơ đồ vẽ NGAY từ `sections`,
 * không chờ mô tả; mô tả về sau thì điền vào bảng chi tiết và đánh dấu bài liên quan.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Code2, FileText, Languages, FlaskConical, Hammer, Layers, ListChecks, Play, Presentation, Sparkles, Star, Trophy, type LucideIcon } from 'lucide-react';
import { coursesApi } from '@/lib/api';
import { dungRoadmap, NHAN_LOAI_NUT, type ChuongVao, type LoaiNut, type MetaRoadmap } from '@/lib/roadmapKhoa';
import { baiHocDau } from '@/lib/hocNhanh';
import { useLocaleContext } from '@/context/LocaleContext';
import { chuSach, gioChu, lienQuan, mmss, nguCua, soNhieu, tachTen, type ChangSoDo } from '@/lib/soDoHoc';
import SoDoHoc, { lopSoDo as lop, type LoaiO, type TheDang } from '@/components/so-do-hoc/SoDoHoc';
import BangGiaoTrinh from '@/components/courses/giao-trinh/BangGiaoTrinh';
import BangBai, { type RuotBai } from './BangBai';

type Lang = 'vi' | 'en';
const ICON: Record<LoaiNut, LucideIcon> = {
  'bat-dau': Star, bai: Play, slide: Presentation, lab: FlaskConical, 'code-lab': Code2, quiz: ListChecks,
  'du-an': Hammer, 'de-thi': Trophy, 'on-tap': Layers, 'tai-lieu': FileText, 'chuyen-sau': Sparkles,
};
const T = {
  vi: {
    tieuDe: 'Lộ trình khoá học', tim: 'Tìm trong khoá', can: 'Cần có trước', xongKhoa: 'Học xong khoá này', hocTiep: 'Học tiếp', tu: (g: string) => `Học tiếp từ ${g}`,
    vao: 'Vào học', xemLai: 'Xem lại', lamBai: 'Làm bài', con: (g: string) => `còn ${g}`, viTri: (i: number, n: number, g: string) => `Bài ${i} trên ${n}${g ? `, còn ${g}` : ''}`, tong: (n: number, g: string) => `${n} bài${g ? `, ${g}` : ''}`,
    doiNgu: 'Đổi sang tiếng Anh', chiViet: '', baiSo: 'Bài', daHoc: 'đã học', dangHoc: 'đang học', chuaHoc: 'chưa học', hocThu: 'học thử miễn phí',
  },
  en: {
    tieuDe: 'Course map', tim: 'Search this course', can: 'Before you start', xongKhoa: 'After this course', hocTiep: 'Continue', tu: (g: string) => `Continue from ${g}`,
    vao: 'Start lesson', xemLai: 'Review', lamBai: 'Take the quiz', con: (g: string) => `${g} left`, viTri: (i: number, n: number, g: string) => `Lesson ${i} of ${n}${g ? `, ${g} left` : ''}`, tong: (n: number, g: string) => `${n} ${soNhieu(n, 'lesson')}${g ? `, ${g}` : ''}`,
    doiNgu: 'Switch to Vietnamese', chiViet: 'Currently available in Vietnamese only.', baiSo: 'Lesson', daHoc: 'done', dangHoc: 'in progress', chuaHoc: 'not started', hocThu: 'free preview',
  },
};

export interface SoDoKhoaProps {
  slug: string;
  sections: ChuongVao[] | null | undefined;
  tenKhoa?: string;
  xong?: (lessonId: number) => boolean;
  hienTai?: number | null;
  /** Giây đang dừng ở video của một bài (0 = chưa xem). */
  giayDang?: (lessonId: number) => number;
  onVaoHoc: (lessonId: number) => void;
  lang?: Lang;
  /** "Cần có trước" + "Học xong khoá này" (hai khối đầu sơ đồ). */
  yeuCau?: string[];
  hocDuoc?: string[];
  /** Chữ trên nút "Vào học" theo từng bài (trang giới thiệu chưa ghi danh). undefined ⇒ chữ mặc định. */
  nhanVao?: (lessonId: number) => string | undefined;
  onDong: () => void;
  /** Điểm gắn `BangGiaoTrinh` (nhánh web/giao-trinh-2212), xem RuotBai. */
  ruot?: RuotBai;
  /** Đường tới trang xem trước đầy đủ của bài; null ⇒ ẩn nút. */
  duongXemTruoc?: (lessonId: number, slug: string) => string | null;
}

const KHONG = () => false;
const DON_VI = { vi: () => 'bài', en: (n: number) => soNhieu(n, 'lesson') };

export default function SoDoKhoa({ slug, sections, tenKhoa, xong = KHONG, hienTai = null, giayDang, onVaoHoc, lang = 'vi', yeuCau, hocDuoc, nhanVao, onDong, ruot, duongXemTruoc }: SoDoKhoaProps) {
  const t = T[lang];
  const { setLocale } = useLocaleContext();
  const ruotMacDinh = useCallback<RuotBai>(({ bai, duPhong, onCo }) => <BangGiaoTrinh khoa={slug} bai={bai} ngon={lang} duPhong={duPhong} onCo={onCo} />, [slug, lang]);
  const [meta, setMeta] = useState<MetaRoadmap | null>(null);
  useEffect(() => {
    let song = true;
    coursesApi.getCourseRoadmap(slug, lang)
      .then((r) => { if (song) setMeta((r.data?.data as MetaRoadmap | null) ?? null); })
      .catch(() => { /* không có mô tả ⇒ sơ đồ vẫn vẽ từ chương/bài */ });
    return () => { song = false; };
  }, [slug, lang]);

  const rd = useMemo(() => dungRoadmap(sections, meta, { xong, hienTai, lang }), [sections, meta, xong, hienTai, lang]);
  const tatCa = useMemo(() => rd.chang.flatMap((c) => c.nut), [rd]);
  const dangId = rd.nutHienTai;
  const chang = useMemo<ChangSoDo[]>(() => rd.chang.map((c) => {
    const ten = tachTen(c.ten);
    return {
      id: c.id, so: c.so, nhan: c.nhan, ten: c.tenNgan ?? ten.ten, phu: c.tenNgan ? '' : ten.phu, moTa: c.hoc || c.moTa, tong: c.tong, xong: c.xong, phut: c.thoiLuong / 60, trangThai: c.trangThai,
      o: c.nut.map((n) => { const x = tachTen(n.ten); return { id: n.id, so: n.so, ten: x.ten, phu: x.phu, tenDu: n.ten, moTa: [n.moTa, n.hoc].join(' '), loai: n.loai, ben: n.ben, trangThai: n.trangThai, phut: n.thoiLuong / 60, thuTu: n.thuTu }; }),
    };
  }), [rd]);
  const loai = useMemo(() => Object.fromEntries((Object.keys(ICON) as LoaiNut[]).map((k) => [k, { nhan: NHAN_LOAI_NUT[k][lang], icon: ICON[k] }])) as Record<string, LoaiO>, [lang]);

  // Khung rộng: mở sẵn bảng của bài đang học (không giành con trỏ). Khung hẹp: chỉ mở khi bấm.
  const [chonId, setChonId] = useState<number | null>(() => (typeof window !== 'undefined' && window.innerWidth > 1180 ? hienTai : null));
  const [tuBam, setTuBam] = useState(false);
  const onChon = useCallback((id: number | null) => { setTuBam(true); setChonId(id); }, []);

  // Bài liên quan: hợp hai chiều "cần biết trước" ↔ "dùng lại ở", chỉ từ dữ liệu có thật.
  const { bangTruoc, viTri } = useMemo(() => {
    const m = new Map<number, number[]>(); const v = new Map(tatCa.map((n) => [n.id, n.thuTu]));
    const them = (sauId: number, truocId: number) => { if ((v.get(truocId) ?? 1e9) < (v.get(sauId) ?? -1)) m.set(sauId, [...(m.get(sauId) ?? []), truocId]); };
    tatCa.forEach((n) => { n.canBietBai.forEach((k) => them(n.id, k.id)); n.ketHopBai.forEach((k) => them(k.id, n.id)); });
    return { bangTruoc: m, viTri: v };
  }, [tatCa]);
  const lq = useMemo(() => lienQuan(chonId, bangTruoc, viTri), [chonId, bangTruoc, viTri]);

  const nutVao = useCallback((id: number) => {
    const rieng = nhanVao?.(id); if (rieng) return rieng;
    const n = tatCa.find((x) => x.id === id); const giay = giayDang?.(id) ?? 0;
    if (n?.trangThai === 'xong') return t.xemLai;
    if (n?.loai === 'quiz') return t.lamBai;
    return giay >= 5 ? t.tu(mmss(giay)) : id === dangId && rd.soXong > 0 ? t.hocTiep : t.vao;
  }, [nhanVao, tatCa, giayDang, t, dangId, rd.soXong]);

  const dang = dangId != null ? tatCa.find((n) => n.id === dangId) : undefined;
  const the = useMemo<TheDang>(() => {
    const giay = dang ? giayDang?.(dang.id) ?? 0 : 0; const dai = dang?.thoiLuong ?? 0;
    const conGiay = Math.max(0, dai - giay);
    return { phanTram: dang?.trangThai === 'xong' ? 100 : dai ? Math.min(100, Math.round((100 * giay) / dai)) : 0, con: dai ? (giay ? t.con(mmss(conGiay)) : gioChu(dai / 60, lang)) : '', nut: dang ? nutVao(dang.id) : '' };
  }, [dang, giayDang, t, lang, nutVao]);

  if (!chang.length || typeof document === 'undefined') return null;
  const conPhut = tatCa.filter((n) => n.trangThai !== 'xong').reduce((a, n) => a + n.thoiLuong, 0) / 60;
  const chon = chonId != null ? tatCa.find((n) => n.id === chonId) : undefined;
  const nut = (ds: number[]) => ds.map((i) => tatCa[viTri.get(i)!]);
  const khoiChu = (tieuDe: string, ds?: string[]) => {
    const y = (ds ?? []).slice(0, 4).map(chuSach); const viet = y.some((x) => nguCua(x, lang));
    return y.length ? <><h3>{tieuDe}</h3>{viet && <p>{t.chiViet}</p>}<ul lang={viet ? 'vi' : undefined}>{y.map((x) => <li key={x}>{x}</li>)}</ul></> : null;
  };

  return createPortal(
    <SoDoHoc
      ten={chuSach(tenKhoa) || t.tieuDe} lang={lang} donVi={DON_VI[lang]} goiYTim={t.tim} toanMan onDong={onDong}
      themDau={<button type="button" className={lop.nutNho} onClick={() => setLocale(lang === 'vi' ? 'en' : 'vi')} aria-label={t.doiNgu} title={t.doiNgu}><Languages size={17} aria-hidden="true" />{lang === 'vi' ? 'EN' : 'VI'}</button>}
      viTri={dang ? t.viTri(dang.thuTu + 1, tatCa.length, gioChu(conPhut, lang)) : t.tong(tatCa.length, gioChu(conPhut, lang))}
      chang={chang} loai={loai} dangId={dangId} the={the} onHocTiep={() => { if (dangId != null) onVaoHoc(dangId); }}
      batDauId={baiHocDau(tatCa)?.id} chonId={chonId} onChon={onChon} truoc={lq.truoc} sau={lq.sau}
      dauTrai={khoiChu(t.can, yeuCau)} dauPhai={khoiChu(t.xongKhoa, hocDuoc)}
      bang={chon && (
        <BangBai
          n={chon} c={rd.chang.find((c) => c.nut.includes(chon))} lang={lang} ten={tachTen(chon.ten)} layConTro={tuBam}
          meta={[chon.so ? `${t.baiSo} ${chon.so}` : '', chon.loai === 'bai' && lang === 'en' ? '' : NHAN_LOAI_NUT[chon.loai][lang].toLowerCase(), gioChu(chon.thoiLuong / 60, lang), chon.trangThai === 'xong' ? t.daHoc : chon.id === dangId ? t.dangHoc : t.chuaHoc, chon.hocThu ? t.hocThu : ''].filter(Boolean).join(', ')}
          truoc={nut(lq.truoc)} sau={nut(lq.sau)} coLui={chon.thuTu > 0} coToi={chon.thuTu < tatCa.length - 1}
          onLui={() => onChon(tatCa[chon.thuTu - 1].id)} onToi={() => onChon(tatCa[chon.thuTu + 1].id)}
          onDong={() => onChon(null)} onChon={onChon} onVao={() => onVaoHoc(chon.id)} nut={nutVao(chon.id)} ruot={ruot ?? ruotMacDinh} xemDayDu={duongXemTruoc ? duongXemTruoc(chon.id, chon.slug) : `/courses/${slug}/giao-trinh/${encodeURIComponent(chon.slug)}`}
        />
      )}
    />,
    document.body,
  );
}
