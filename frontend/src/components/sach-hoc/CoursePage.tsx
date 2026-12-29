'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { baoHoc, nghiDuoc } from '../cuongmini/gan/baoHoc';
import { loiMoKhoa, loiXongPhan } from '../cuongmini/loiNhan/loiDan';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, List, X, Clock, CalendarDays, BookOpen, Wrench, RotateCcw } from 'lucide-react';
import api from '@/lib/api';
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useLangUser } from '@/components/language/primitives';
import { isReady, lessonText, type Course } from './course';
import type { Block, Lesson } from './types';
import { Blocks, Inline } from './Blocks';
import { GiaSu, type Turn } from './GiaSu';
import { docLichSu, ghiLichSu, khoaLichSu, vaLuot } from './lichSuGiaSu';
import { TutorCtx, CourseCtx, VoMoiCtx, type TutorAsk } from './tutorContext';
import type { VoBaiProps } from './vo/kieu';
import { chiaTrang, mocTrang } from './vo/chiaTrang';
import { TracNghiemCtx, type KhoiMcq } from './tracNghiem';
import { quenBaiLam } from './nhoBaiLam';
import { setDefaultVoice, AI_TIMEOUT, dangPhatTieng, getRate, setRate, onRate, stopAudio } from './audio';
import { useTienDo, type Plan } from './useTienDo';
import { TongQuanBuoi, dayDone } from './TongQuan';
import { NhomHocList, NutHocTiep } from './NhomHocList';
import { xepNhomHoc } from './nhomHoc';
import { KanjiHost } from './KanjiSheet';
import { DanhSachVideoBai, VideoBai, VideoTheoMuc, chiaNeo, neoId, veLessonVideo } from './VideoBai';
import { NutDoiKhoa } from '@/components/language/loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import { docTruyVan, ghiTruyVan, laAppDesktop } from './moiTruong';
import dynamic from 'next/dynamic';
// Nạp chậm nhưng vẫn dựng ở máy chủ: khoá có trang tổng quan riêng thì không tải.
const KeHoach = dynamic(() => import('./KeHoach'));
const GoiGiaSu = dynamic(() => import('./GoiGiaSu'), { ssr: false });
// Màn chào mỗi ngày (05/10/2026) — tải chậm: chỉ khi hôm nay chưa chào khoá này.
const ChaoBuoiSang = dynamic(() => import('./ChaoBuoiSang'), { ssr: false });
import { daChaoHomNay, ghiDaChao } from './chaoNgay';
import { HuanLuyen } from './HuanLuyen';
import { CongCu } from './CongCu';
import NutTiengNen from '@/components/tieng-nen/NutTiengNen';
// 📖 Bản sách (in được) — chunk riêng, chỉ tải khi mở ?sach=N.
function ChoSach() {
  const cx = useChu(); return <div className={s.soonBox} aria-busy="true">{cx.dungSach}</div>; }
const BanSach = dynamic(() => import('./BanSach'), { ssr: false, loading: () => <ChoSach /> });
import { useLopHtml } from '@/hooks/useLopHtml';
import s from './course.module.css';
import { useChu } from './chu/useChu';
import { khoaTheoNgonNgu, type KhoaEn } from './chu/khoa';
import { GhiChuTiengViet } from './chu/GhiChuTiengViet';
import { useNgonNgu } from './chu/nen';

/** Thứ khung giao cho trang tổng quan RIÊNG của một khoá (prop `tongQuan`) — cùng dữ liệu với KeHoach. */
export type TongQuanProps = {
  course: Course;
  done: string[];
  scores: Record<string, number>;
  plan: Plan | null;
  savePlan: (p: Plan | null) => void;
  loggedIn: boolean;
  /** Đã biết tiến độ thật (đọc máy + hỏi máy chủ). false ⇒ chưa hiện số. */
  sanSang: boolean;
  furi: boolean;
  roma: boolean;
  /** Bật/tắt chữ nhỏ trên chữ Hán (furigana / pinyin) — chung với nút trên thanh đầu trang bài. */
  onFuri: () => void;
  onOpen: (l: Lesson) => void;
  onOpenDay: (n: number) => void;
  onMucLuc: () => void;
  onCongCu: () => void;
  /** Mở khung CuongMini. */
  onHoi: () => void;
  rate: number;
  onRate: (r: number) => void;
  nutVo?: ReactNode;
  /** Trang tự đặt nút trên cùng của mình (`tran`) phải vẽ nút này. */
  nutPhongCach?: (lop: string) => ReactNode;
};

/** Vỏ trang bài học mới của một khoá (components/sach-hoc/vo). `n` = 0: các bài đứng ngoài buổi (mở đầu, tra cứu). Buổi không nhận thì mở bằng giao diện cũ. */
export type VoBai = { Bai: ComponentType<VoBaiProps>; nhanBuoi: (n: number) => boolean };

/** Trang đang mở: một bài, tổng quan một buổi, hoặc kế hoạch & tiến độ. */
type View = { t: 'lesson'; id: string } | { t: 'day'; n: number } | { t: 'plan' } | { t: 'sach'; n: number };

function viewFromUrl(course: Course): View | null {
  const q = docTruyVan();
  const bai = q.get('bai');
  if (bai && course.readyLessons.some((l) => l.id === bai)) return { t: 'lesson', id: bai };
  const buoi = Number(q.get('buoi'));
  if (buoi >= 1 && buoi <= course.days.length) return { t: 'day', n: buoi };
  const sach = Number(q.get('sach'));
  if (sach >= 1 && sach <= course.days.length) return { t: 'sach', n: sach };
  if (q.get('xem') === 'ke-hoach') return { t: 'plan' };
  return null;
}

function viewToQuery(v: View): [string, string] {
  return v.t === 'lesson' ? ['bai', v.id] : v.t === 'day' ? ['buoi', String(v.n)] : v.t === 'sach' ? ['sach', String(v.n)] : ['xem', 'ke-hoach'];
}

/**
 * Trang một khoá học kiểu sách: mục lục · bài · gia sư, cộng Tổng quan buổi và
 * Kế hoạch & tiến độ. Nội dung đến từ `course` (vd. IELTS trong
 * app/language/[code]/ielts/data.ts).
 */
export default function CoursePage({ course: goc, en, lessonExtra, tongQuan, tracNghiem = null, khung, nutVo, mucAmThanh, nutPhongCach, voBai, tran = false }: {
  course: Course;
  /** Tên khoá, tên bài, tên nhóm bằng tiếng Anh. Không truyền ⇒ chỉ dịch phần chung (đơn vị, loại bài). */
  en?: KhoaEn;
  /** Khối thêm ở đầu mỗi bài (vd. thẻ 📷 Sách gốc của Dekiru, chỉ hiện với tài khoản được phép). */
  lessonExtra?: (lesson: Lesson, dayN: number | undefined) => ReactNode;
  /** Trang tổng quan riêng, thay "Kế hoạch & tiến độ" chung (vd. ga tàu của Dekiru). Không truyền ⇒ như cũ. */
  tongQuan?: (p: TongQuanProps) => ReactNode;
  /** Cách vẽ trắc nghiệm riêng của khoá (vd. cổng soát vé). Không truyền ⇒ danh sách chung. */
  tracNghiem?: ComponentType<{ b: KhoiMcq }> | null;
  /** Lớp CSS đặt lại biến màu --lh-* cho riêng khoá này. Không truyền ⇒ bộ màu chung. */
  khung?: string;
  /** Chỗ thứ hai để đổi phong cách học (NutVoGiaoDien): cuối trang tổng quan và trong ngăn Công cụ. */
  nutVo?: ReactNode;
  /** Mục Âm thanh trong ngăn Công cụ (language/vo/MucAmThanh). */
  mucAmThanh?: ReactNode;
  /** Nút "Phong cách học" trên thanh trên cùng, nhận lớp nút của khung đang đứng (NutPhongCach). Khoá có một phong cách thì không truyền. */
  nutPhongCach?: (lop: string) => ReactNode;
  /** Vỏ trang bài học mới (chia trang, tab các phần) cho những buổi nó nhận. Không truyền ⇒ trang bài như cũ. */
  voBai?: VoBai;
  /** Trang tổng quan riêng tràn cả màn: không thanh trên, không cột gia sư (tự đặt nút của mình). */
  tran?: boolean;
}) {
  const cx = useChu();
  const ngonNgu = useNgonNgu();
  /** Khoá theo ngôn ngữ giao diện: cùng id, cùng khoá lưu, cùng nội dung; chỉ tên hiện ra khác. */
  const course = useMemo(() => khoaTheoNgonNgu(goc, ngonNgu, en), [goc, ngonNgu, en]);
  const DAYS = course.days;
  const INTRO = course.intro;
  const READY_LESSONS = course.readyLessons;
  const { isAuthenticated } = useLangUser();
  const tien = useTienDo(isAuthenticated, course.stage, course.storageKey);
  // Đặt NGAY lúc render (không chỉ trong effect): khối PhatAm/GoiGiaSu đọc `ngonNguKhoa()` ngay lần vẽ đầu.
  setDefaultVoice(course.voice);
  useEffect(() => { setDefaultVoice(course.voice); }, [course.voice]);

  // Mặc định là trang Kế hoạch — nó là "bàn học": hôm nay học buổi nào, đã
  // xong bao nhiêu. Người lần đầu vào sẽ thấy form đặt lịch ngay ở đó.
  const [view, setView] = useState<View>({ t: 'plan' });
  // Chuyển bài / buổi / trang kế hoạch: dừng tiếng đang phát (bài cũ không được nói tiếp).
  const viewKey = view.t === 'lesson' ? `l:${view.id}` : view.t === 'day' ? `d:${view.n}` : view.t === 'sach' ? `s:${view.n}` : 'plan';
  useEffect(() => { stopAudio(); }, [viewKey]);
  // Đổi bài / buổi ⇒ thẻ đang mở theo bài mới (bỏ lựa chọn tay cũ).
  useEffect(() => { setDayMo(null); }, [viewKey]);
  const [tocOpen, setTocOpen] = useState(false);
  // Tập đang mở trong bộ nhiều tập (khớp DÀI NHẤT: '/ielts/tap-2' thắng '/ielts').
  const duongDan = usePathname() ?? '';
  const tapDangMo = useMemo(() => {
    const ds = course.boTap ?? [];
    let tot = -1;
    ds.forEach((t, i) => { if ((duongDan === t.href || duongDan.startsWith(t.href + '/')) && (tot < 0 || t.href.length > ds[tot].href.length)) tot = i; });
    return tot;
  }, [course.boTap, duongDan]);
  // Nhóm mục lục đang MỞ theo người dùng: khoá `${buổi}:${nhóm}` → true/false (không có = theo mặc định).
  const [nhomMo, setNhomMo] = useState<Record<string, boolean>>({});
  /**
   * Mục lục kiểu "thẻ bài" (09/11/2026 — người học: "show hết mọi bài + nội dung nhìn rối, không biết bài nào ra bài nào").
   * Chỉ MỘT buổi mở ra (buổi đang học); các buổi khác gập thành một thẻ: số bài to + tên bài + tiến độ.
   * null = để mặc định (buổi chứa bài đang mở / buổi đang xem tổng quan / buổi đầu chưa xong).
   */
  const [dayMo, setDayMo] = useState<number | null>(null);
  const theDayRef = useRef<HTMLDivElement>(null);
  /** Thẻ "Mở đầu · tra cứu · ôn thi": null = mặc định (mở khi đang xem một mục trong đó). */
  const [phuMo, setPhuMo] = useState<boolean | null>(null);
  /** 🧰 Ngăn Công cụ & tra cứu (mặc định ẩn). */
  const [congCuMo, setCongCuMo] = useState(false);
  useEffect(() => { setCongCuMo(false); setTocOpen(false); }, [khung]); // vừa đổi giao diện ⇒ đóng ngăn đang mở để thấy trang
  /** Trang tổng quan riêng dùng cả bề ngang: cột mục lục thành ngăn kéo (nút "Mục lục"), gia sư vẫn ở bên phải. */
  const rongTrang = !!tongQuan && view.t === 'plan';
  useEffect(() => {
    if (!rongTrang || !tocOpen) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setTocOpen(false); };
    window.addEventListener('keydown', f);
    dongMucLucRef.current?.focus();
    return () => window.removeEventListener('keydown', f);
  }, [rongTrang, tocOpen]);
  const dongMucLucRef = useRef<HTMLButtonElement>(null);
  const dongCongCu = useCallback(() => setCongCuMo(false), []);
  const [sheetOpen, setSheetOpen] = useState(false);
  /**
   * Ẩn cột gia sư trên máy tính (≥1280px) — bài giảng giãn rộng. Nhớ trên máy.
   * Màn hẹp hơn thì gia sư vốn là ngăn kéo, không bị ảnh hưởng.
   */
  const [anGiaSu, setAnGiaSu] = useState(false);
  const gocRef = useRef<HTMLDivElement>(null);
  useEffect(() => { try { setAnGiaSu(localStorage.getItem('sachhoc:an-gia-su') === '1'); } catch { /* bỏ qua */ } }, []);
  /** Khung gia sư cỡ rộng (mục 92: 1024×660 khung hẹp, chữ nhỏ) — nhớ trên máy. */
  const [giaSuRong, setGiaSuRong] = useState(false);
  useEffect(() => { try { setGiaSuRong(localStorage.getItem('sachhoc:gia-su-rong') === '1'); } catch { /* bỏ qua */ } }, []);
  const doiGiaSuRong = () => setGiaSuRong((x) => { try { localStorage.setItem('sachhoc:gia-su-rong', x ? '0' : '1'); } catch { /* bỏ qua */ } return !x; });
  const doiGiaSu = (an: boolean) => { setAnGiaSu(an); try { localStorage.setItem('sachhoc:an-gia-su', an ? '1' : '0'); } catch { /* bỏ qua */ } };
  const moGiaSu = () => {
    // Máy tính: hiện lại cột bên phải. Màn hẹp: mở ngăn kéo như cũ.
    // Trên web đo cửa sổ (khớp @media của CSS). Trong app desktop CSS đo VÙNG NỘI DUNG
    // (@container ctnoidung) — thanh bên của app ăn ~220px — nên phải đo đúng vùng đó.
    const rong = laAppDesktop() ? (gocRef.current?.clientWidth ?? 0) : window.innerWidth;
    if (rong >= 1280) doiGiaSu(false);
    else setSheetOpen(true);
  };
  /**
   * Hội thoại gia sư GẮN VỚI TRANG đang mở (21/12/2026 — mục 87): mỗi bài/buổi một lịch sử, lưu localStorage
   * (lichSuGiaSu.ts) ⇒ tải lại / mất mạng / chuyển bài rồi quay lại vẫn còn câu hỏi lẫn câu trả lời.
   * `k` = khoá của trang mà `turns` thuộc về; vẽ khi khoá chưa khớp trang hiện tại thì coi như rỗng.
   */
  const khoaGiaSu = khoaLichSu(course.stage, viewKey);
  const [hoiThoai, setHoiThoai] = useState<{ k: string; turns: Turn[] }>({ k: '', turns: [] });
  const turns = hoiThoai.k === khoaGiaSu ? hoiThoai.turns : [];
  const khoaGiaSuRef = useRef(khoaGiaSu);
  khoaGiaSuRef.current = khoaGiaSu;
  useEffect(() => { setHoiThoai({ k: khoaGiaSu, turns: docLichSu(khoaGiaSu) }); }, [khoaGiaSu]);
  useEffect(() => { if (hoiThoai.k) ghiLichSu(hoiThoai.k, hoiThoai.turns); }, [hoiThoai]);
  const [asking, setAsking] = useState(false);
  /** Chặn gửi trùng NGAY trong cùng nhịp bấm (state `asking` chưa kịp vẽ lại) — mục 78: bấm "Nhờ gia sư chấm" lặp ⇒ nhiều lượt. */
  const askingRef = useRef(false);
  const [selection, setSelection] = useState('');
  // Khoá tiếng Nhật: bật/tắt furigana (chữ nhỏ trên chữ Hán) — tắt để tự luyện đọc.
  // Khoá CH (05/10/2026) dùng chung hai nút: chữ nhỏ trên chữ Hán là PINYIN, dòng phiên âm cũng là pinyin.
  const isZh = course.voice.startsWith('zh');
  const isJa = course.voice.startsWith('ja') || isZh;
  const [furi, setFuri] = useState(true);
  const [roma, setRoma] = useState(true);
  const [rate, setRateState] = useState(1);
  useEffect(() => { setRateState(getRate()); return onRate(setRateState); }, []);
  const articleRef = useRef<HTMLElement>(null);

  // Đọc URL trong effect thay vì useSearchParams: hook đó bắt trang bọc
  // Suspense, còn ở đây chỉ cần đọc một lần lúc vào.
  useEffect(() => {
    const v = viewFromUrl(course);
    if (v) setView(v);
  }, [course]);

  const go = useCallback((v: View) => {
    setView(v);
    setTocOpen(false);
    setSelection('');
    const [k, val] = viewToQuery(v);
    ghiTruyVan((q) => { ['bai', 'buoi', 'xem', 'sach', 'trang'].forEach((x) => q.delete(x)); q.set(k, val); });
    window.scrollTo({ top: 0 });
  }, []);
  const open = useCallback((l: Lesson) => {
    if (isReady(l)) go({ t: 'lesson', id: l.id });
  }, [go]);
  // Khối 🔗 moBai (Blocks2.tsx, 28/11/2026) bắn `sachhoc:mo-bai` với id bài ⇒ mở bài đó tại chỗ.
  useEffect(() => {
    const h = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (typeof id === 'string' && READY_LESSONS.some((l) => l.id === id)) go({ t: 'lesson', id });
    };
    window.addEventListener('sachhoc:mo-bai', h);
    return () => window.removeEventListener('sachhoc:mo-bai', h);
  }, [go, READY_LESSONS]);

  const lesson = view.t === 'lesson' ? course.allLessons.find((l) => l.id === view.id) ?? INTRO : null;
  // Thẻ bài đang MỞ trong mục lục: người dùng chọn (dayMo) ⇒ buổi chứa bài đang mở ⇒ buổi đang xem ⇒ buổi đầu chưa xong.
  const dayMacDinh =
    (lesson ? DAYS.find((d) => d.lessons.some((l) => l.id === lesson.id))?.n : undefined) ??
    (view.t === 'day' || view.t === 'sach' ? view.n : undefined) ??
    DAYS.find((d) => d.lessons.some(isReady) && !dayDone(d, tien.done))?.n;
  const dayMoThat = dayMo === -1 ? null : dayMo ?? dayMacDinh ?? null;
  // Thẻ vừa mở nằm ngoài vùng nhìn của mục lục ⇒ cuộn MỤC LỤC (không cuộn cả trang) tới nó.
  useEffect(() => {
    const the = theDayRef.current; const nav = the?.closest('nav');
    if (!the || !nav || nav.scrollHeight <= nav.clientHeight) return;
    const tren = the.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop;
    if (tren < nav.scrollTop || tren > nav.scrollTop + nav.clientHeight - 80) nav.scrollTo({ top: Math.max(0, tren - 12), behavior: 'smooth' });
  }, [dayMoThat]);
  const day = view.t === 'day' ? DAYS[view.n - 1] : lesson ? course.dayOf(lesson.id) : undefined;
  // Nội dung của buổi đang mở tải theo yêu cầu (một chunk mỗi buổi): `tick`
  // vẽ lại khi nó về, `loadErr` giữ buổi tải hỏng để hiện nút thử lại.
  const [tick, setTick] = useState(0);
  const [loadErr, setLoadErr] = useState<number | null>(null);
  const [retry, setRetry] = useState(0);
  const [luotLam, setLuotLam] = useState(0);
  const dayN = day?.n;
  useEffect(() => {
    if (!dayN) return;
    let live = true;
    setLoadErr(null);
    course.load(dayN).then(
      () => {
        if (!live) return;
        setTick((t) => t + 1);
        course.prefetch(dayN + 1);
      },
      () => { if (live) setLoadErr(dayN); },
    );
    return () => { live = false; };
  }, [course, dayN, retry]);
  // Bài đầy đủ (có blocks); undefined = buổi của nó đang tải.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const full = useMemo(() => (lesson ? course.fullLesson(lesson) : undefined), [course, lesson, tick]);

  /** Bài tập cần cuộn tới sau khi bài mở xong (Huấn luyện → "Bài tập nên làm lại", mục 88). */
  const [neoBaiTap, setNeoBaiTap] = useState<string | null>(null);
  useEffect(() => {
    if (!neoBaiTap || !full) return;
    let lan = 0;
    let hen: ReturnType<typeof setTimeout>;
    const thu = () => {
      const el = document.getElementById(`bt-${neoBaiTap}`);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); setNeoBaiTap(null); return; }
      if (++lan < 20) hen = setTimeout(thu, 150); else setNeoBaiTap(null);
    };
    hen = setTimeout(thu, 80);
    return () => clearTimeout(hen);
  }, [neoBaiTap, full]);

  const idx = lesson ? READY_LESSONS.findIndex((l) => l.id === lesson.id) : -1;
  const prev = idx > 0 ? READY_LESSONS[idx - 1] : null;
  const next = idx >= 0 && idx < READY_LESSONS.length - 1 ? READY_LESSONS[idx + 1] : null;

  /** Vỏ bài mới báo trang đang mở ⇒ gia sư nhận đúng nội dung trang đó thay vì cả bài (bị cắt ở 4.000 ký tự). */
  const [trangMo, setTrangMo] = useState<{ ten: string; blocks: Block[] } | null>(null);
  /** Bài đứng ngoài các buổi (Bắt đầu tại đây, tra cứu) cũng vào vỏ mới, như một buổi số 0. */
  const dayVo = useMemo(() => day ?? (lesson ? { n: 0, lessons: [INTRO, ...(course.extras ?? [])] } : undefined), [day, lesson, INTRO, course]);
  const dungVoBai = !!voBai && !!dayVo && (view.t === 'lesson' || view.t === 'day') && voBai.nhanBuoi(dayVo.n) && dayVo.lessons.some(isReady);
  const tranMan = tran && !!tongQuan && view.t === 'plan';

  const viewTitle = lesson && trangMo && dungVoBai ? `${lesson.title} · ${trangMo.ten}` : lesson ? lesson.title : view.t === 'day' ? cx.tongQuanBuoi(view.n, course.dayName(view.n)) : view.t === 'sach' ? `${cx.banSach} — ${course.dayName(view.n)}` : cx.keHoach;
  const contextText = useMemo(() => {
    // Chưa tải xong thì gia sư chỉ có tên + mục tiêu bài.
    if (lesson && trangMo && dungVoBai) return lessonText({ ...lesson, title: `${lesson.title} · ${trangMo.ten}`, blocks: trangMo.blocks });
    if (lesson) return lessonText(full ?? lesson);
    if (view.t === 'day' || view.t === 'sach') return (course.contentOf(view.n) ?? DAYS[view.n - 1].lessons).map(lessonText).join('\n').slice(0, 3900);
    return course.planContext;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, full, view, DAYS, course, tick, trangMo, dungVoBai]);

  // Chữ người học bôi đen TRONG BÀI — để hỏi gia sư đúng chỗ đó.
  useEffect(() => {
    const onSel = () => {
      const sel = window.getSelection();
      const txt = sel?.toString().trim() ?? '';
      if (!txt) return;
      if (sel?.anchorNode && articleRef.current?.contains(sel.anchorNode)) setSelection(txt.slice(0, 2000));
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  /**
   * Hiện khung gia sư ở đúng chỗ của bố cục hiện tại (mục 78: trước đây ask chỉ bật ngăn kéo — mà ngăn kéo
   * bị CSS ẩn ở màn ≥1280px khi người học đã "Ẩn gia sư" ⇒ bấm "Nhờ gia sư chấm" không thấy gì).
   */
  const hienGiaSu = () => {
    const rong = laAppDesktop() ? (gocRef.current?.clientWidth ?? 0) : window.innerWidth;
    if (rong >= 1280) doiGiaSu(false);
    else setSheetOpen(true);
  };
  const ask = useCallback(async (a: TutorAsk) => {
    hienGiaSu();
    if (!isAuthenticated) return;
    if (askingRef.current) return; // đang chờ câu trả lời trước ⇒ không gửi chồng (nút chip cũng đang khoá)
    askingRef.current = true;
    const chu = a.chu ?? (selection || viewTitle);
    setAsking(true);
    const q = selection && !a.chu ? `${a.label} — “${selection.slice(0, 60)}${selection.length > 60 ? '…' : ''}”` : a.label;
    const k0 = khoaGiaSu;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const askLuu: TutorAsk = { ...a, chu };
    setHoiThoai((h) => ({ k: k0, turns: [...(h.k === k0 ? h.turns : []), { id, q, a: null, ask: askLuu }] }));
    // Câu trả lời về khi người học đã sang trang khác ⇒ vá thẳng vào lịch sử ĐÃ LƯU của trang cũ.
    const finish = (patch: Partial<Turn>) => {
      if (khoaGiaSuRef.current === k0) setHoiThoai((h) => (h.k === k0 ? { ...h, turns: vaLuot(h.turns, id, { err: undefined, cu: false, ...patch }) } : h));
      else ghiLichSu(k0, vaLuot(docLichSu(k0), id, { err: undefined, ...patch }));
    };
    try {
      const res = await api.post('/ielts/ai/hoi', {
        chu,
        ...(a.y ? { y: a.y } : {}),
        ...(a.cauHoi ? { cauHoi: a.cauHoi.slice(0, 500) } : {}),
        boiCanh: contextText,
        mon: course.tutor.mon,
        giaoDien: ngonNgu,
        // Ba lượt đã trả lời gần nhất — cho câu hỏi tiếp "dễ hơn nữa", "ví dụ khác".
        lichSu: turns.filter((x) => x.a).slice(-3).map((x) => ({ q: x.ask?.cauHoi && x.ask.cauHoi !== x.q ? `${x.q}\n${x.ask.cauHoi}`.slice(0, 600) : x.q, a: x.a })),
      }, AI_TIMEOUT);
      const d = res.data?.data as { traLoi: string | null; lyDo?: string } | undefined;
      if (d?.traLoi) finish({ a: d.traLoi });
      else finish({ err: d?.lyDo === 'ai_unavailable' ? cx.giaSuTat : cx.giaSuChua });
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      finish({ err: msg || cx.giaSuMang });
    } finally {
      askingRef.current = false;
      setAsking(false);
      setSelection('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, selection, viewTitle, contextText, turns, khoaGiaSu, cx, ngonNgu]);
  /** Hỏi lại một lượt lỗi / bị gián đoạn: bỏ lượt hỏng, gửi lại đúng câu hỏi gốc. */
  const hoiLai = useCallback((i: number) => {
    const t = turns[i];
    if (!t?.ask || askingRef.current) return;
    setHoiThoai((h) => ({ ...h, turns: h.turns.filter((_, j) => j !== i) }));
    void ask(t.ask);
  }, [turns, ask]);

  const ctx = useMemo(() => ({ ask, report: tien.report }), [ask, tien.report]);

  const doneDays = DAYS.filter((d) => dayDone(d, tien.done)).length;
  // Tiến độ theo BÀI cho chip trên cùng — đánh dấu một bài là thấy nhích ngay (05/10/2026).
  const baiCo = DAYS.flatMap((d) => d.lessons).filter(isReady);
  const baiXong = baiCo.filter((l) => tien.done.includes(l.id)).length;
  const ptKhoa = baiCo.length ? Math.round((baiXong / baiCo.length) * 100) : 0;

  // 📞 Luyện phát âm cùng gia sư: câu mẫu = khối luyện phát âm của bài đang mở (không có thì máy chủ dùng ngân hàng chung).
  const [goiMo, setGoiMo] = useState(false);
  const [cheDoGoi, setCheDoGoi] = useState<'phat-am' | 'tro-chuyen'>('phat-am');
  /* Hàm ỔN ĐỊNH (không tạo mới mỗi lần trang vẽ lại): phòng CuongMini gắn phím tắt theo nó. */
  const dongGoi = useCallback(() => { stopAudio(); setGoiMo(false); }, []);
  /* ☀️ Màn chào mỗi ngày: lần đầu mở khoá này trong ngày (từ 5h sáng), đã đăng nhập, tiến độ đã đồng bộ. */
  const [chaoMo, setChaoMo] = useState(false);
  useEffect(() => {
    if (!isAuthenticated || !tien.synced || chaoMo) return;
    if (daChaoHomNay(course.stage)) return;
    ghiDaChao(course.stage); // ghi NGAY lúc mở: rời trang hoặc tải lại trước khi bấm đóng thì không chào lại nữa (WEB-40)
    setChaoMo(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, tien.synced, course.stage]);
  const baiTiep = useMemo(() => {
    const l = course.readyLessons.find((x) => x.kind !== 'intro' && !tien.done.includes(x.id));
    if (!l) return null;
    const d = course.dayOf(l.id);
    return { id: l.id, title: l.title, minutes: l.minutes, ngay: d ? course.dayName(d.n) : '' };
  }, [course, tien.done]);
  /* CuongMini chào lúc mở khoá và nhắc bài kế. Mỗi khoá một lần trong phiên; đợi màn chào buổi sáng đóng; mở thẳng vào một bài thì im, vì đang đọc rồi. */
  const doiChao = chaoMo || (isAuthenticated && !tien.synced) || (view.t === 'lesson' && view.id !== INTRO.id);
  useEffect(() => {
    if (doiChao) return undefined; const k = `cm.moKhoa.${course.storageKey}`;
    const h = window.setTimeout(() => { try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { return; } baoHoc('mo', { keo: loiMoKhoa(baiTiep, baiTiep?.ngay ?? '') }); }, 2200);
    return () => window.clearTimeout(h);
  }, [doiChao, baiTiep, course.storageKey]);
  const danhSachGoi = useMemo(
    () => (full?.blocks ?? []).flatMap((b) => (b.t === 'phatam' ? b.items.map((x) => ({ text: x.text, ipa: x.ipa })) : [])),
    [full],
  );
  const tutorProps = {
    // Mọi khoá đều có 📞 Luyện nói với CuongMini (05/10/2026: thêm JP, CH, Dekiru) — máy chủ đổi theo `ngonNgu`.
    onGoi: () => { setCheDoGoi('phat-am'); setSheetOpen(false); stopAudio(); setGoiMo(true); },
    huanLuyen: (
      <HuanLuyen
        course={course}
        done={tien.done}
        scores={tien.scores}
        loggedIn={isAuthenticated}
        onMoBai={(id) => { setSheetOpen(false); go({ t: 'lesson', id }); }}
        onMoBuoi={(n) => { setSheetOpen(false); go({ t: 'day', n }); }}
        onMoBaiTap={(id, quizId) => { setSheetOpen(false); setNeoBaiTap(quizId); go({ t: 'lesson', id }); }}
        onGoi={(c) => { setCheDoGoi(c); setSheetOpen(false); stopAudio(); setGoiMo(true); }}
      />
    ),
    name: course.tutor.name,
    lessonTitle: viewTitle,
    turns,
    asking,
    loggedIn: isAuthenticated,
    selection,
    onAsk: ask,
    onRetry: hoiLai,
    rong: giaSuRong,
    onRong: doiGiaSuRong,
    onClear: () => setHoiThoai({ k: khoaGiaSu, turns: [] }),
  };

  const tocItem = (l: Lesson, sub?: string, so?: number) => {
    const ready = isReady(l);
    const isDone = tien.done.includes(l.id);
    return (
      <button
        key={l.id}
        type="button"
        disabled={!ready}
        onClick={() => open(l)}
        className={`${s.tocItem} ${lesson?.id === l.id ? s.tocActive : ''}`}
        style={{ '--k': course.hue(l.kind) } as CSSProperties}
      >
        <span className={`${s.tocDot} ${isDone ? s.tocDotDone : ''} ${so != null && !isDone ? s.tocDotSo : ''}`}>
          {isDone ? <Check size={11} strokeWidth={3} /> : so ?? null}
        </span>
        <span className="min-w-0">
          <span className={s.tocKind}>{sub ?? course.label(l.kind)}{so != null && l.minutes ? ` · ~${cx.phut(l.minutes)}` : ''}</span>
          {/* {漢字|かな} ⇒ ruby (ẩn theo nút "Ẩn furigana"), không hiện thô cú pháp. */}
          <Inline text={l.title} />
        </span>
      </button>
    );
  };

  // Bài tập có điểm trong bài đang mở — để "Xoá điểm và làm lại" chỉ đụng đúng bài này.
  const baiTapIds = (full?.blocks ?? []).flatMap((b) => (['quiz', 'mcq', 'dictation', 'build', 'readkanji', 'write'].includes(b.t) && 'id' in b && b.id ? [String(b.id)] : []));
  const daLam = baiTapIds.filter((id) => tien.scores[id] !== undefined);
  const xoaDiem = () => {
    if (!window.confirm(cx.xoaDiemHoi(daLam.length))) return;
    tien.clearScores(daLam);
    quenBaiLam(course.storageKey, baiTapIds);
    setLuotLam((n) => n + 1); // dựng lại các bài tập ở trạng thái trống
  };
  /** Vừa xong một phần: khen, chỉ phần kế; nửa buổi thì rủ nghỉ; trọn buổi thì mừng to. */
  const mungXong = (id: string, im = false) => {
    const d = course.dayOf(id), sau = d ? DAYS.slice(DAYS.indexOf(d) + 1).find((x) => x.lessons.some(isReady)) : undefined;
    const r = loiXongPhan({ cacPhan: d?.lessons.filter(isReady) ?? [], id, done: tien.done, buoi: d ? course.dayName(d.n) : '', buoiSau: sau ? course.dayName(sau.n) : null });
    baoHoc(r.nghi && nghiDuoc() ? 'nghi' : r.viec, { im, keo: r.keo });
  };
  const xongBai = () => { if (lesson && !tien.done.includes(lesson.id)) { tien.setDone(lesson.id, true); mungXong(lesson.id); } };
  const markDone = () => { if (!lesson) return; if (tien.done.includes(lesson.id)) tien.setDone(lesson.id, false); else xongBai(); };
  // Video theo MỤC của bài đang mở (videoNeo) — hàm thuần, tính một lần mỗi lần vẽ.
  const neoBai = lesson ? chiaNeo(lesson.id, course.videoNeo?.[lesson.id], full?.blocks) : null;

  /* Khoá có vỏ bài mới mà buổi này chưa làm bản mới ⇒ trang bài cũ giữ nguyên bộ màu cũ. */
  const lopKhung = khung && (!voBai || dungVoBai || (tongQuan && view.t === 'plan')) ? khung : undefined;
  const dauBai = lesson ? (
    <>
      {lessonExtra?.(lesson, day?.n)}
      {/* Video theo MỤC (videoNeo): danh sách "🎬 Video của bài" + video đầu bài; video của
          từng mục chèn ngay dưới tiêu đề mục đó (Blocks › sauTieuDe). Chưa tải nội dung bài
          thì chưa biết neo nào khớp ⇒ tạm chỉ hiện video đầu bài. */}
      {full && neoBai?.coMuc && <DanhSachVideoBai nhom={neoBai.tatCa} />}
      <VideoBai
        videos={[...(course.videos?.[lesson.id] ?? []), ...(neoBai?.dauBai ?? []).flatMap((n) => n.videos.map(veLessonVideo))]}
        id={neoBai?.dauBai[0]?.id ?? neoId(lesson.id, 'dau-bai')}
      />
      {neoBai?.dauBai.slice(1).map((n) => <span key={n.id} id={n.id} />)}
    </>
  ) : null;
  /* Đổi phong cách giữa bài: giữ đúng phần đang học. `?trang=` là số trang của vỏ mới; ở Cổ điển (một trang dài) nó đi theo chỗ đang cuộn. */
  const coHaiVo = !!nutVo;
  useLopHtml('vo-noi', coHaiVo);
  /* Cột hỏi đáp đang mở: robot nổi đứng cao hơn ô gõ và nút gửi (luật ở ui-v2.css). */
  useLopHtml('co-cot-gia-su', !dungVoBai && !anGiaSu && !tranMan);
  /* Ngăn kéo hỏi đáp (dưới 1280px, hoặc bài tràn màn): trong đó đã có CuongMini, con ở góc nhường nút gửi. */
  useLopHtml('co-ngan-gia-su', sheetOpen && !tranMan); useLopHtml('co-ngan-mo', sheetOpen && tranMan);
  const moc = useMemo(() => (coHaiVo && full?.blocks ? mocTrang(chiaTrang(full.blocks)) : []), [coHaiVo, full]);
  const mocKhoi = useMemo(() => { const h = new Set((full?.blocks ?? []).flatMap((b, i) => (b.t === 'h' ? [`vt-${i}`] : []))); return new Set(moc.filter((m): m is string => !!m && !h.has(m))); }, [moc, full]);
  const voTruoc = useRef(dungVoBai);
  useEffect(() => {
    const vuaDoi = voTruoc.current !== dungVoBai;
    voTruoc.current = dungVoBai;
    if (!lesson || !moc.length) return;
    if (dungVoBai) {
      if (vuaDoi) requestAnimationFrame(() => articleRef.current?.parentElement?.scrollIntoView({ block: 'start' }));
      return;
    }
    const tim = (i: number) => { for (let k = i; k > 0; k--) { const e = moc[k] ? document.getElementById(moc[k]!) : null; if (e) return e; } return null; };
    let so = Math.min(moc.length, Number(docTruyVan().get('trang')) || 1) - 1, dat = so > 0 || vuaDoi, khung = 0;
    const cuon = () => { if (so > 0) tim(so)?.scrollIntoView({ block: 'start' }); else if (vuaDoi) window.scrollTo({ top: 0 }); };
    const hen = [setTimeout(cuon, 60), setTimeout(() => { if (dat) cuon(); dat = false; }, 500)]; // lần hai: ảnh, video phía trên vừa đẩy bố cục
    const thoi = () => { dat = false; };
    const theo = () => {
      if (dat || khung) return;
      khung = requestAnimationFrame(() => {
        khung = 0;
        let i = 0;
        moc.forEach((m, k) => { const e = m && document.getElementById(m); if (e && e.getBoundingClientRect().top < window.innerHeight * 0.4) i = k; });
        if (i === so) return;
        so = i;
        ghiTruyVan((q) => { if (i > 0) q.set('trang', String(i + 1)); else q.delete('trang'); });
      });
    };
    window.addEventListener('scroll', theo, { passive: true });
    window.addEventListener('wheel', thoi, { passive: true }); window.addEventListener('touchstart', thoi, { passive: true });
    return () => { hen.forEach(clearTimeout); cancelAnimationFrame(khung); window.removeEventListener('scroll', theo); window.removeEventListener('wheel', thoi); window.removeEventListener('touchstart', thoi); };
  }, [dungVoBai, moc, lesson]);
  const sauTieuDe = neoBai?.coMuc ? (i: number) => {
    const nhom = neoBai.theoKhoi.get(i);
    return nhom ? <VideoTheoMuc nhom={nhom} /> : null;
  } : undefined;

  return (
    <CourseCtx.Provider value={course}>
    <TutorCtx.Provider value={ctx}>
    <TracNghiemCtx.Provider value={tracNghiem}>
      <div ref={gocRef} data-khung={lopKhung ? '' : undefined} data-vo-noi={nutVo ? '' : undefined} className={`${s.root} ${lopKhung ?? ''} ${isJa ? s.ja : ''} ${isJa && !furi ? s.noFuri : ''} ${isJa && !roma ? s.noRo : ''}`}>
        {dungVoBai && voBai && dayVo && (
          <VoMoiCtx.Provider value>
            <voBai.Bai
              course={course}
              day={dayVo}
              lesson={lesson}
              full={full}
              noiDung={dayVo.n ? course.contentOf(dayVo.n) : dayVo.lessons}
              loiTai={loadErr === dayVo.n}
              onThuLai={() => setRetry((r) => r + 1)}
              done={tien.done}
              scores={tien.scores}
              plan={tien.plan}
              sanSang={tien.sanSang}
              loggedIn={isAuthenticated}
              onMoBai={open}
              onMoNgay={() => go(dayVo.n ? { t: 'day', n: dayVo.n } : { t: 'plan' })}
              onVe={() => go({ t: 'plan' })}
              onSach={() => go({ t: 'sach', n: dayVo.n })}
              onDanhDau={tien.setDone}
              onMungXong={mungXong}
              onXoaDiem={daLam.length > 0 ? xoaDiem : undefined}
              luotLam={luotLam}
              dauBai={dauBai}
              sauTieuDe={sauTieuDe}
              onMoBaiTap={(id, quizId) => { setNeoBaiTap(quizId); go({ t: 'lesson', id }); }}
              neoBaiTap={neoBaiTap}
              onTrang={setTrangMo}
              rate={rate}
              onRate={setRate}
              giaSu={anGiaSu ? null : <GiaSu {...tutorProps} onClose={() => doiGiaSu(true)} closeLabel={cx.anGiaSu} />}
              onHoi={moGiaSu}
              onTuKiem={() => ask({ label: cx.kiemCaBuoi(dayVo.n, course.dayName(dayVo.n)), y: 'kiemtra', chu: `Buổi ${dayVo.n}` })}
              nutChu={isZh ? [
                { ten: furi ? cx.anPinyinChu : cx.hienPinyinChu, doi: () => setFuri(!furi) },
                { ten: roma ? cx.anPinyinDong : cx.hienPinyinDong, doi: () => setRoma(!roma) },
              ] : undefined}
              giayRef={articleRef}
              nutVo={nutVo}
              nutPhongCach={nutPhongCach}
            />
          </VoMoiCtx.Provider>
        )}
        {!dungVoBai && !tranMan && <div className={s.bar}>
          <div className={s.barInner}>
            <NutDoiNgonNgu lop={`${s.iconBtn} ${s.doiNgonNgu}`} />
            <NutDoiKhoa lop={`${s.iconBtn} ${s.doiNgonNgu} ${s.doiKhoa}`} gon={isJa} />
            <span className={s.barTitle}>{course.title}</span>
            {course.boTap && course.boTap.length > 1 && (
              <nav className={s.boTapBar} aria-label={cx.chonTap}>
                {course.boTap.map((t, i) => (
                  <Link key={t.href} href={t.href} className={`${s.boTapPill} ${tapDangMo === i ? s.boTapPillOn : ''}`} title={`${t.ten} — ${t.mota}`} aria-current={tapDangMo === i ? 'page' : undefined}>
                    {t.ten.replace(/^Tập\s*/, 'T').replace(/^Book\s*/, 'B')}
                  </Link>
                ))}
              </nav>
            )}
            <button type="button" className={`${s.iconBtn} ${s.barProgress}`} onClick={() => go({ t: 'plan' })}>
              <CalendarDays size={15} /> {baiXong}/{baiCo.length}<span className={s.btnLabel}>&nbsp;{cx.chipTien(doneDays, DAYS.length, course.unit.toLowerCase())}</span>
              <span className={s.chipVach} aria-hidden><i style={{ width: `${ptKhoa}%` }} /></span>
            </button>
            {isJa && (
              <button type="button" className={s.iconBtn} onClick={() => setFuri(!furi)} aria-pressed={furi} aria-label={isZh ? cx.pinyinTrenChu : 'Furigana'} title={isZh ? cx.batPinyin : cx.batFuri}>
                {isZh ? <ruby>汉<rt style={{ visibility: 'visible' }}>hàn</rt></ruby> : <ruby>漢<rt style={{ visibility: 'visible' }}>かん</rt></ruby>}<span className={s.btnLabel}>{isZh ? (furi ? cx.anPinyinChu : cx.hienPinyinChu) : furi ? cx.anFuri : cx.hienFuri}</span>
              </button>
            )}
            {isJa && (
              <button type="button" className={s.iconBtn} onClick={() => setRoma(!roma)} aria-pressed={roma} aria-label={isZh ? cx.dongPinyin : 'Romaji'} title={isZh ? cx.batDongPinyin : cx.batRomaji}>
                <span style={{ fontFamily: 'var(--font-jetbrains-mono), monospace', fontSize: 13 }}>Aa</span><span className={s.btnLabel}>{isZh ? (roma ? cx.anPinyinDong : cx.hienPinyinDong) : roma ? cx.anRomaji : cx.hienRomaji}</span>
              </button>
            )}
            {/* Tốc độ đọc cho mọi nút 🔊 — nhớ trên máy. */}
            <div className={s.rateGroup} role="group" aria-label={cx.tocDoNghe}>
              <span className={s.btnLabel}>🔊</span>
              {[0.75, 1, 1.25].map((r) => (
                <button key={r} type="button" className={`${s.rateBtn} ${rate === r ? s.rateOn : ''}`} onClick={() => setRate(r)}>
                  {r}×
                </button>
              ))}
            </div>
            {nutPhongCach?.(`${s.iconBtn} ${s.phongCachNut}`)}
            <button type="button" className={s.iconBtn} onClick={() => setCongCuMo(true)} aria-label={cx.congCu} title={cx.congCuTip}>
              <Wrench size={16} /><span className={s.btnLabel}>{cx.congCu}</span>
            </button>
            <NutTiengNen lang={ngonNgu} className={s.iconBtn} coGiong={dangPhatTieng} coIcon={17} />
            <button type="button" className={`${s.iconBtn} ${s.tocBtn} ${rongTrang ? s.tocBtnHien : ''}`} onClick={() => setTocOpen(true)} aria-label={cx.mucLuc} title={cx.mucLuc} aria-expanded={tocOpen}>
              <List size={17} /><span className={s.btnLabel}>{cx.mucLuc}</span>
            </button>
            <button type="button" className={`${s.tutorBtn} ${anGiaSu ? s.tutorBtnHien : ''}`} onClick={moGiaSu} aria-label={cx.moGiaSu} title={cx.moGiaSu}>
              <CuongMiniRobot size={22} tinh /><span className={s.btnLabel}>{cx.giaSu}</span>
            </button>
          </div>
        </div>}

        {!dungVoBai && <div className={`${s.layout} ${rongTrang ? s.layoutTrang : ''} ${anGiaSu || tranMan ? s.layoutRong : giaSuRong ? s.layoutGiaSuRong : ''}`}>
          {rongTrang && tocOpen && <div className={s.tocMan} onClick={() => setTocOpen(false)} />}
          <nav className={tocOpen ? s.tocOpen : s.toc} aria-label={cx.mucLucKhoa}>
            <div className={s.tocClose}>
              <button ref={dongMucLucRef} type="button" className={s.iconBtn} onClick={() => setTocOpen(false)} aria-label={cx.dongMucLuc}><X size={18} /></button>
            </div>
            {course.boTap && course.boTap.length > 1 && (
              <div className={s.boTapToc}>
                <div className={s.boTapTocHead}>{cx.loTrinhTap(course.boTap.length, course.boTap[tapDangMo]?.ten ?? '…')}</div>
                <div className={s.boTapTocList}>
                  {course.boTap.map((t, i) => (
                    <Link key={t.href} href={t.href} className={`${s.boTapItem} ${tapDangMo === i ? s.boTapItemOn : ''}`} aria-current={tapDangMo === i ? 'page' : undefined}>
                      <b>{t.ten}</b>
                      <small>{t.mota}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {course.ghim && (
              <button
                type="button"
                className={`${s.ghimNut} ${lesson?.id === course.ghim.id ? s.ghimNutMo : ''}`}
                onClick={() => course.ghim && open(course.ghim)}
                title={course.ghim.goal}
              >
                <span className={s.ghimIcon} aria-hidden>あ</span>
                <span className={s.ghimChu}>
                  <b>{course.ghim.title}</b>
                  <small>{cx.ghimMo}</small>
                </span>
              </button>
            )}
            <button type="button" className={s.tocPlan} onClick={() => go({ t: 'plan' })} style={view.t === 'plan' ? { borderColor: 'var(--lh-accent)' } : undefined}>
              <CalendarDays size={16} /> {cx.keHoach}
            </button>
            {(course.links ?? []).map((k) => (
              <Link key={k.href} href={k.href} className={s.tocPlan}>{khung ? k.label.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '') : k.label}</Link>
            ))}
            {(() => {
              // Mở đầu + tra cứu + ôn thi: gom thành MỘT thẻ gập (09/11/2026) — trước đây trải dài cả màn hình trên đầu mục lục.
              const phu = [INTRO, ...(course.extras ?? [])];
              const dangMo = phuMo ?? (!!lesson && phu.some((l) => l.id === lesson.id));
              const xongPhu = phu.filter((l) => tien.done.includes(l.id)).length;
              return (
                <div className={`${s.theBai} ${dangMo ? s.theBaiMo : ''}`}>
                  <button type="button" className={s.theBaiDau} aria-expanded={dangMo} onClick={() => setPhuMo(!dangMo)}>
                    <span className={s.theBaiSo} aria-hidden>📚</span>
                    <span className={s.theBaiChu}>
                      <span className={s.theBaiNhan}>{phu.length > 1 ? cx.phuNhieu : cx.moDau}</span>
                      <span className={s.theBaiTen}>{phu.length > 1 ? cx.phuTen(phu.length - 1) : INTRO.title}</span>
                      <span className={s.theBaiTien}><small>{cx.daXem(xongPhu, phu.length)}</small></span>
                    </span>
                    <span className={s.theBaiMui} aria-hidden>{dangMo ? '▾' : '▸'}</span>
                  </button>
                  {dangMo && (
                    <div className={s.theBaiThan}>
                      {tocItem(INTRO, cx.moDau)}
                      {(course.extras ?? []).map((l) => tocItem(l, cx.traCuu))}
                    </div>
                  )}
                </div>
              );
            })()}
            <div className={s.theBaiMucLuc}>{cx.cacBaiTieuDe}</div>
            {DAYS.map((d) => {
              const ready = d.lessons.some(isReady);
              const isDone = dayDone(d, tien.done);
              const mo = d.n === dayMoThat;
              const coBai = d.lessons.filter(isReady);
              const xong = coBai.filter((l) => tien.done.includes(l.id)).length;
              const pt = coBai.length ? Math.round((xong / coBai.length) * 100) : 0;
              const ten = d.title ?? d.lessons.slice(0, 2).map((l) => l.title).join(' · ');
              const so = course.dayName(d.n).replace(/^\S+\s*/, '');
              const trangThai = isDone ? 'xong' : mo ? 'dang' : xong > 0 ? 'do' : ready ? 'moi' : 'sap';
              return (
                <div key={d.n} ref={mo ? theDayRef : undefined} className={`${s.theBai} ${mo ? s.theBaiMo : ''} ${isDone ? s.theBaiXong : ''}`}>
                  <button
                    type="button"
                    className={s.theBaiDau}
                    aria-expanded={mo}
                    disabled={!ready}
                    onClick={() => {
                      if (mo && view.t === 'day' && view.n === d.n) { setDayMo(-1); return; } // bấm lần nữa = gập
                      setDayMo(d.n);
                      go({ t: 'day', n: d.n });
                    }}
                    title={ready ? `${course.dayName(d.n)} — ${ten}` : cx.sapCo}
                  >
                    <span className={s.theBaiSo} aria-hidden>{isDone ? <Check size={18} strokeWidth={3} /> : so}</span>
                    <span className={s.theBaiChu}>
                      <span className={s.theBaiNhan}>
                        {course.dayName(d.n)}
                        {trangThai === 'dang' && <em className={s.theBaiChip}>{cx.dangHoc}</em>}
                        {trangThai === 'do' && <em className={`${s.theBaiChip} ${s.theBaiChipMoi}`}>{cx.hocDo}</em>}
                        {trangThai === 'sap' && <em className={`${s.theBaiChip} ${s.theBaiChipSap}`}>{cx.sapCo}</em>}
                      </span>
                      <span className={s.theBaiTen}>{ten}</span>
                      {ready && (
                        <span className={s.theBaiTien}>
                          <span className={s.theBaiVach}><i style={{ width: `${pt}%` }} /></span>
                          <small>{xong}/{coBai.length}</small>
                        </span>
                      )}
                    </span>
                    {ready && <span className={s.theBaiMui} aria-hidden>{mo ? '▾' : '▸'}</span>}
                  </button>
                  {mo && ready && (
                    <div className={s.theBaiThan}>
                      <button
                        type="button"
                        className={`${s.theBaiTongQuan} ${view.t === 'day' && view.n === d.n ? s.tocDayBtnActive : ''}`}
                        onClick={() => go({ t: 'day', n: d.n })}
                      >
                        <span className={s.emo} aria-hidden>📋 </span>{cx.tongQuanMuc(course.dayName(d.n))}
                      </button>
                      {(() => {
                        // Nhóm HỌC (29/11/2026, chung với app iOS): nhóm có số + Học tiếp; khoá không khai ⇒ cách cũ.
                        const nh = xepNhomHoc(d.lessons, course.nhomHoc);
                        if (nh) {
                          return (
                            <>
                              <NutHocTiep nhom={nh} done={tien.done} onOpen={open} gon />
                              <NhomHocList
                                nhom={nh}
                                done={tien.done}
                                moKey={String(d.n)}
                                mo={nhomMo}
                                setMo={setNhomMo}
                                activeId={lesson?.id}
                                renderItem={(l, so) => tocItem(l, undefined, so)}
                              />
                            </>
                          );
                        }
                        const ng = course.nhomMuc?.(d.lessons);
                        if (!ng) return d.lessons.map((l) => tocItem(l));
                        return ng.map((n) => {
                          const k = `${d.n}:${n.key}`;
                          const chuaXong = n.lessons.filter((l) => isReady(l) && !tien.done.includes(l.id)).length;
                          const moN = nhomMo[k] ?? (!!n.batDau || (!!lesson && n.lessons.some((l) => l.id === lesson.id)));
                          return (
                            <div key={k} className={s.tocNhom}>
                              <button type="button" className={s.tocNhomHead} aria-expanded={moN} onClick={() => setNhomMo({ ...nhomMo, [k]: !moN })}>
                                <span className={s.tocNhomTen}>{n.ten}</span>
                                <small className={s.tocDem}>{n.lessons.length - chuaXong}/{n.lessons.length} {moN ? '▾' : '▸'}</small>
                              </button>
                              {n.batDau && <div className={s.tocNhomBatDau}>★ {cx.batDauDay}</div>}
                              {moN && <p className={s.tocNhomMota}>{n.mota}</p>}
                              {moN && n.lessons.map((l) => tocItem(l))}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <article
            ref={articleRef}
            className={s.article}
            style={{ '--k': lesson ? course.hue(lesson.kind) : khung ? 'var(--lh-accent)' : '#6366f1' } as CSSProperties}
          >
            {view.t === 'plan' && tongQuan?.({
              course,
              done: tien.done,
              scores: tien.scores,
              plan: tien.plan,
              savePlan: tien.savePlan,
              loggedIn: isAuthenticated,
              sanSang: tien.sanSang,
              furi,
              roma,
              onFuri: () => setFuri((x) => !x),
              onOpen: open,
              onOpenDay: (n) => go({ t: 'day', n }),
              onMucLuc: () => setTocOpen(true),
              onCongCu: () => setCongCuMo(true),
              onHoi: () => (tranMan ? setSheetOpen(true) : moGiaSu()),
              rate,
              onRate: setRate,
              nutVo,
              nutPhongCach,
            })}
            {view.t === 'plan' && !tongQuan && (
              <KeHoach
                course={course}
                done={tien.done}
                scores={tien.scores}
                plan={tien.plan}
                onOpen={open}
                onOpenDay={(n) => go({ t: 'day', n })}
                savePlan={tien.savePlan}
                loggedIn={isAuthenticated}
              />
            )}

            {view.t === 'plan' && !tranMan && nutVo && <div className={s.nutVoCuoi}>{nutVo}</div>}

            {view.t === 'sach' && (
              <BanSach course={course} n={view.n} onBack={() => go({ t: 'day', n: view.n })} />
            )}

            {view.t === 'day' && day && day.lessons.some(isReady) && (
              <div className={s.nutSach}>
                <button type="button" className={s.btnGhost} onClick={() => go({ t: 'sach', n: day.n })}>
                  <BookOpen size={15} /> {cx.xemBanSach}
                </button>
              </div>
            )}
            {view.t === 'day' && day && (
              <TongQuanBuoi
                course={course}
                day={day}
                done={tien.done}
                scores={tien.scores}
                plan={tien.plan}
                onOpen={open}
                onAskDay={() => ask({ label: cx.kiemCaBuoi(day.n, course.dayName(day.n)), y: 'kiemtra', chu: `Buổi ${day.n}` })}
              />
            )}

            {lesson && (
              <>
                {/* Đầu bài kiểu trang sách: khối "Day 01" + tên phần tiếng Anh. */}
                <header className={s.dayHead}>
                  <div className={s.dayBadge}>
                    <span className={s.dayWord}>{day ? course.badgeWord : 'Start'}</span>
                    <span className={s.dayNum}>{day ? course.dayNum(day.n) : '00'}</span>
                  </div>
                  <div className="min-w-0">
                    <div className={s.dayKind}>{course.en(lesson.kind)}</div>
                    <h1 className={s.h1}>{lesson.title}</h1>
                  </div>
                </header>
                <div className={s.goal}>
                  <b>{cx.mucTieuAims}</b> {lesson.goal}
                  <span className={s.muted} style={{ marginLeft: 8, whiteSpace: 'nowrap' }}>
                    <Clock size={13} className="inline" style={{ marginTop: -2 }} /> ~{cx.phut(lesson.minutes)}
                  </span>
                </div>
                {day && (
                  <div className={s.nutSach}>
                    <button type="button" className={s.linkBtn} onClick={() => go({ t: 'sach', n: day.n })}>
                      <BookOpen size={14} className="inline" style={{ marginTop: -2 }} /> {cx.banSachCa(course.dayName(day.n))}
                    </button>
                  </div>
                )}
                {!full?.blocks?.every((b) => b.t === 'chia') && <GhiChuTiengViet />}
                {dauBai}

                {full ? (
                  <Blocks
                    key={`${lesson.id}:${luotLam}`}
                    blocks={full.blocks ?? []}
                    framed={lesson.kind === 'grammar'}
                    sauTieuDe={coHaiVo ? (i) => <><span id={`vt-${i}`} className={s.mocTrang} />{sauTieuDe?.(i)}</> : sauTieuDe}
                    moc={mocKhoi}
                  />
                ) : loadErr === day?.n ? (
                  <div className={s.soonBox} role="alert">
                    {cx.loiTaiNoiDung}{' '}
                    <button type="button" className={s.linkBtn} onClick={() => setRetry((r) => r + 1)}>{cx.thuLai}</button>
                  </div>
                ) : (
                  <div className={s.soonBox} aria-busy="true">{cx.dangTaiBai}</div>
                )}

                <div className={s.pager}>
                  {prev ? (
                    <button type="button" className={s.btnGhost} onClick={() => open(prev)}>
                      <ArrowLeft size={15} /> {prev.title}
                    </button>
                  ) : <span />}
                  <div className="flex flex-wrap gap-2">
                    {/* Nút nào đánh dấu đã học thì nói rõ trên nút; sang phần khác không tự tính là học xong (NEXTXONG2912). */}
                    {tien.done.includes(lesson.id) || !(next || day) ? (
                      <button type="button" className={s.btnGhost} onClick={markDone}>
                        <Check size={15} /> {tien.done.includes(lesson.id) ? cx.daHocXong : cx.danhDau}
                      </button>
                    ) : (
                      <button type="button" className={s.btnGhost} onClick={() => { if (next) open(next); else if (day) go({ t: 'day', n: day.n }); }}>
                        {cx.sangChuaXong}
                      </button>
                    )}
                    {daLam.length > 0 && (
                      <button type="button" className={s.btnGhost} onClick={xoaDiem}>
                        <RotateCcw size={15} /> {cx.xoaDiem}
                      </button>
                    )}
                    {next ? (
                      <button
                        type="button"
                        className={s.btn}
                        onClick={() => {
                          xongBai();
                          open(next);
                        }}
                      >
                        {tien.done.includes(lesson.id) ? cx.baiTiepNhan : cx.xongRoiSang} {next.title} <ArrowRight size={15} />
                      </button>
                    ) : day ? (
                      <button
                        type="button"
                        className={s.btn}
                        onClick={() => {
                          xongBai();
                          go({ t: 'day', n: day.n });
                        }}
                      >
                        {tien.done.includes(lesson.id) ? '' : `${cx.xongRoiSang} `}{cx.xemTongKet(day.n, course.dayName(day.n))} <ArrowRight size={15} />
                      </button>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </article>

          {!anGiaSu && !tranMan && (
            <aside className={s.tutorCol}>
              <GiaSu {...tutorProps} onClose={() => doiGiaSu(true)} closeLabel={cx.anGiaSu} />
            </aside>
          )}
        </div>}

        {/* Thẻ chữ Hán: chạm chữ Hán bất kỳ trong bài (chỉ khoá có dữ liệu chữ Hán). */}
        <CongCu course={course} mo={congCuMo} dong={dongCongCu} moBai={open} dau={mucAmThanh ? <>{mucAmThanh}{nutVo}</> : nutVo} />
        {course.kanji && <KanjiHost course={course} />}

        {chaoMo && (
          <ChaoBuoiSang
            stage={course.stage}
            nn={course.lang}
            tenKhoa={course.title}
            xong={baiXong}
            tong={baiCo.length}
            baiTiep={baiTiep}
            daHoc={tien.done.slice(-3).reverse().map((id) => course.allLessons.find((l) => l.id === id)?.title).filter((t): t is string => !!t)}
            onDong={() => setChaoMo(false)}
            onMoBai={(id) => go({ t: 'lesson', id })}
          />
        )}
        {goiMo && (
          <GoiGiaSu ngonNgu={course.lang} stage={course.stage} cheDoDau={cheDoGoi} danhSach={danhSachGoi} maBai={lesson?.id} chuDe={lesson ? lesson.title : cx.amHaySai} onClose={dongGoi} />
        )}

        {sheetOpen && (
          <>
            <div className={`${s.scrim} ${tranMan ? s.luonHien : ''}`} onClick={() => setSheetOpen(false)} />
            <div className={`${s.tutorSheet} ${tranMan ? s.luonHien : ''} ${giaSuRong ? s.tutorSheetRong : ''}`}>
              <GiaSu {...tutorProps} onClose={() => setSheetOpen(false)} />
            </div>
          </>
        )}
      </div>
    </TracNghiemCtx.Provider>
    </TutorCtx.Provider>
    </CourseCtx.Provider>
  );
}
