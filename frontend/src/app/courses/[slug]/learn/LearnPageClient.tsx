'use client';

import { useMoTaBaiEn } from '@/lib/useMoTaBaiEn';
import { baoTinhHuong } from '@/components/cuongmini/gan/tinhHuong';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronLeft, ChevronRight, CheckCircle, Circle, Lock, Menu, X,
  Download, BookOpen, Loader2, Play, ChevronDown, ChevronUp, ArrowLeft,
  Code2, ExternalLink, FileText, Github, Award, Ticket, Eye, Map as MapIcon
} from 'lucide-react';
import GopYNhanhBai from '@/components/courses/gop-y/GopYNhanhBai';
import { coursesApi, certificatesApi } from '@/lib/api';
import { CourseTutor } from '@/components/academy/CourseTutor';
import { CourseRoadmapPanel } from '@/components/academy/CourseRoadmap';
import { KhoiLuyenChuong } from '@/components/academy/ChapterQuiz';
import { useAuthStore } from '@/store/authStore';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { phatTieng } from '@/components/cuongmini/tieng/phatTieng';
import { sanitizeHtml, stripInlineColors, pickLang } from '@/lib/utils';
import { altAnhSlide } from '@/lib/altAnhSlide';
import { useTranslation } from '@/context/LocaleContext';
import { loadYouTubeAPI, isYouTubeUrl } from '@/lib/youtube-player';
import { moTaTheoNgonNgu } from '@/lib/moTaBai';
import ChoThanBai from '@/components/courses/hoc/ChoThanBai';
import MoiVaoPhongVideo from '@/components/academy/MoiVaoPhongVideo';
import MucLucVideo from '@/components/academy/giaSu/MucLucVideo';
import LenhTrongVideo from '@/components/academy/giaSu/LenhTrongVideo';
import { useNutHoiSlide } from '@/components/academy/giaSu/nutHoiSlide';
import LuyenTapCodeLab from '@/components/courses/LuyenTapCodeLab';
import { KhoiTaiLieuBen, ThuVienTaiLieu } from '@/components/courses/tai-lieu/TaiLieuKhoa';
import { baiHocDau } from '@/lib/hocNhanh';
import { boBaiCongCu, laBaiCongCu } from '@/lib/boCongCu';
import BaiBoCongCu from '@/components/bo-cong-cu/BaiBoCongCu';
import { DaiCongCu } from '@/components/bo-cong-cu/DaiCongCu';
import SoDoKhoa from '@/components/courses/so-do/SoDoKhoa';
import DuAnTrongBai from '@/components/courses/du-an/DuAnTrongBai';
import LessonQuizPlayer, { type QuizData } from './LessonQuizPlayer';
import LessonPdfViewer from './LessonPdfViewer';
import type { Course, LessonDto, LessonProgress, LessonDetail, LessonVideoTrack, VideoTrackKey } from '@/types';
import { useToMauCode } from '@/lib/toMauCode';
import { LAB_SELECTOR } from '@/components/labs/selector';
import { useUiV2 } from '@/lib/useUiV2';
import { lamMoiPhien, xuLyHetPhien } from '@/lib/hetPhien';
import KhoaBaiHoc, { NhacHocThu } from '@/components/courses/hoc/KhoaBaiHoc';
import TrangHocV2, { type TrangHocV2Props } from '@/components/courses/hoc/v2/TrangHocV2';
import { KhungChoHocV2, LoiHocV2 } from '@/components/courses/hoc/v2/KhungChoHocV2';
import dynamic from 'next/dynamic';
import { useNoi } from '@/lib/noi';
import { quenDiemCay } from '@/components/chuDeMua/canh/quenDiemCay';

// Bôi đen → "📝 Lưu vào sổ tay" + mục "Ghi chú của bạn cho bài này".
// Tải lười, và tự tắt khi chưa đăng nhập — xem LuuVaoSoTay.tsx.
const LuuVaoSoTay = dynamic(() => import('./LuuVaoSoTay'), { ssr: false });
// Bảng học (03/12/2026): sổ tay 3 dòng + 3 câu tự kiểm của bài — cũng tải lười, khách không thấy.
const SoTayTuKiem = dynamic(() => import('./SoTayTuKiem'), { ssr: false });

function formatDuration(seconds: number): string {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(v >= 10 ? 0 : 1)} ${units[i]}`;
}

// Normalize a YouTube watch / share / short URL into the canonical
// embed form so we can play it inside an <iframe> on the learn page.
function toEmbedUrl(raw?: string): string {
  if (!raw) return '';
  if (raw.includes('youtube.com/embed/') || raw.includes('youtube-nocookie.com/embed/')) return raw;
  const watchMatch = raw.match(/[?&]v=([^&]+)/);
  if (watchMatch?.[1]) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = raw.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch?.[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  if (/^[a-zA-Z0-9_-]{6,}$/.test(raw)) return `https://www.youtube.com/embed/${raw}`;
  return raw;
}

interface FlatLesson {
  sectionId: number;
  sectionTitle: string;
  sectionLocked: boolean;
  lesson: LessonDto;
}

/* ── Video tracks: VN / EN / YT ────────────────────────────────────────────
   A lesson can carry up to three recordings of the same material: the
   instructor's Vietnamese one, the English one, and a curated third-party
   YouTube lecture. Until the first two are recorded, YT is the only one
   present — the switcher still shows all three so the learner can see what
   is coming, with the empty ones greyed out. */
const VIDEO_TRACK_ORDER: VideoTrackKey[] = ['VI', 'EN', 'YT'];
// 28/11/2026: ô EN đổi thành EX — video Cường TỰ GIẢNG lại bài + làm bài tập (người thật 100%). Khoá dữ liệu vẫn là
// 'EN' (cột video_url_en) để không phải migrate; chỉ đổi nhãn/gợi ý.
const TRACK_LABEL: Record<VideoTrackKey, string> = { VI: 'VN', EN: 'EX', YT: 'YT' };
const TRACK_HINT: Record<VideoTrackKey, { vi: string; en: string }> = {
  VI: { vi: 'Bài giảng tiếng Việt', en: 'Vietnamese lecture' },
  EN: { vi: 'Cường tự giảng lại & thực hành', en: 'Cuong explains it himself & practises' },
  YT: { vi: 'Video tuyển chọn trên YouTube', en: 'Hand-picked YouTube lecture' },
};
// Where the learner's last choice is remembered, so someone who prefers the
// English track doesn't re-click it on every lesson.
const TRACK_PREF_KEY = 'cuongthai.courseVideoTrack';

/** Tracks the API gave us, falling back to the legacy single `videoUrl` for
 *  payloads served before the multi-track columns existed. */
function getVideoTracks(lesson: LessonDto | null, detail?: LessonDetail): LessonVideoTrack[] {
  if (!lesson) return [];
  if (lesson.videoTracks?.length) return lesson.videoTracks;
  const url = detail?.videoUrl || lesson.videoUrl || '';
  if (!url) return [];
  const platform = detail?.videoPlatform || lesson.videoPlatform || 'EMBED';
  const { isYT } = isYouTubeUrl(url);
  return [{ track: isYT ? 'YT' : 'VI', url, platform }];
}

// Backend (NestJS + Prisma) returns the nested detail object under
// the key `details` (plural — matches the Prisma relation name).
// Older API responses used `detail` (singular). To stay
// forward-compatible with both shapes we read whichever is
// present and treat them as the same object.
function getLessonDetail(lesson: LessonDto): LessonDetail | undefined {
  const anyLesson = lesson as any;
  return anyLesson.details || lesson.detail;
}

// Append the currently-viewed lesson id to any internal "back to course" ref
// embedded in a lesson's HTML. The /code-lab and /exp-hub practice cards carry
// href="…?ref=%2Fcourses%2F<slug>%2Flearn&reflabel=…". Without a lessonId the
// "Quay lại" button on Code Lab / Exp Hub returns to the course's FIRST lesson;
// injecting %3FlessonId%3D<id> makes the ref decode to
// /courses/<slug>/learn?lessonId=<id> so the learner lands back on the exact
// lesson they left from. Runs on the rendered HTML each time, keyed to the
// current lesson — so it stays correct even as they move between lessons.
// Applied per-render on the raw stored content, so it works for EVERY course
// with no re-seed.
function withLessonRef(html: string, lessonId?: number | null): string {
  if (!html || !lessonId) return html || '';
  return html.replace(
    /(ref=%2Fcourses%2F[A-Za-z0-9-]+%2Flearn)(?!%3FlessonId)/g,
    `$1%3FlessonId%3D${lessonId}`,
  );
}

interface LearnPageClientProps {
  slug: string;
}

export default function LearnPageClient({ slug }: LearnPageClientProps) {
  const uiV2 = useUiV2();
  // The server-side wrapper (page.tsx) has already verified
  // the backend_token httpOnly cookie is present, so we don't
  // need the multi-source auth gate (mounted && isHydrated &&
  // isSessionReady) the previous version had — that gate
  // could sit in 'false' indefinitely when Zustand's localStorage
  // copy was out of sync with the cookie, which left the page
  // stuck in the loading branch forever. The API client sends
  // the cookie on every request, so a stale Zustand state can
  // only delay `isEnrolled` derivation by one extra render at
  // most.
  const router = useRouter();
  const { locale, setLocale } = useTranslation();
  const noi = useNoi();
  const [course, setCourse] = useState<Course | null>(null);
  useMoTaBaiEn(slug, course, setCourse, locale);
  const [currentLesson, setCurrentLesson] = useState<LessonDto | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingProgress, setSavingProgress] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Sidebar là w-80 (320px) và shrink-0, nên trên cửa sổ hẹp nó chiếm gần hết
  // bề ngang: đo 17/09/2026 ở viewport 375px thì vùng nội dung chỉ còn 55px và
  // tràn 196px — bài học trông như bị sidebar đè. Giá trị KHỞI TẠO vẫn là true
  // để bản render trên máy chủ không lệch với bản trên trình duyệt; việc đóng
  // xảy ra sau khi mount. Người dùng bấm mở lại lúc nào cũng được.
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const apply = (narrow: boolean) => {
      setIsNarrow(narrow);
      if (narrow) setSidebarOpen(false);
    };
    apply(mq.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());
  const [videoKey, setVideoKey] = useState(0);
  // Which of VN / EN / YT is playing. null = "not chosen yet on this lesson",
  // which makes the effect below pick the learner's sticky preference or the
  // lesson's own default.
  const [videoTrack, setVideoTrack] = useState<VideoTrackKey | null>(null);
  const trackPrefRef = useRef<VideoTrackKey | null>(null);

  // ── Góp ý nhanh (14/11/2026, docs/gop-y-khoa-hoc.md): bộ điều khiển của player ĐANG hiện ──
  // Player (<video> DIRECT hoặc YouTube IFrame API) tự đăng ký khi sẵn sàng; ô góp ý đọc mốc hiện tại qua đây và
  // bấm mốc trong danh sách thì tua qua đây. Tua lúc player chưa sẵn sàng (đổi track, `?t=` trên URL) ⇒ xếp hàng ở
  // tuaChoRef, player đăng ký xong là tua ngay.
  const playerRef = useRef<BoDieuKhienVideo | null>(null);
  const tuaChoRef = useRef<number | null>(null);
  const khungVideoRef = useRef<HTMLDivElement | null>(null);
  const dangKyPlayer = useCallback((h: BoDieuKhienVideo) => {
    playerRef.current = h;
    if (tuaChoRef.current != null) {
      const g = tuaChoRef.current;
      tuaChoRef.current = null;
      h.tua(g);
    }
    return () => { if (playerRef.current === h) playerRef.current = null; };
  }, []);
  const layGiayVideo = useCallback(() => playerRef.current?.layGiay() ?? null, []);
  const { isAuthenticated: isBackendAuth } = useAuthStore();
  const { status: sessionStatus } = useSession();
  const [daMount, setDaMount] = useState(false);
  useEffect(() => setDaMount(true), []);
  const daDangNhap = daMount && (isBackendAuth || sessionStatus === 'authenticated');
  // Khung chứa nội dung bài — dùng để tô màu code + gắn nút Sao chép.
  const khungNoiDungRef = useRef<HTMLDivElement | null>(null);
  // Chạy lại mỗi khi đổi bài hoặc đổi ngôn ngữ hiển thị (nội dung được thay).
  // Tên tab theo BÀI đang mở (đổi bài không tải lại trang nên máy chủ không đặt được).
  useEffect(() => {
    if (!currentLesson?.title) return;
    const khoa = pickLang(course?.title, locale);
    document.title = `${pickLang(currentLesson.title, locale)}${khoa ? ` · ${khoa}` : ''} | CuongThai`;
  }, [currentLesson?.title, course?.title, locale]);
  useToMauCode(() => khungNoiDungRef.current, [currentLesson?.id, currentLesson?.content, locale]);
  /* Vẽ sơ đồ mermaid trong bài giảng. Trang này TRƯỚC ĐÂY KHÔNG GỌI bộ vẽ —
     chỉ `Markdown.tsx` (blog / exp-hub / case-study) gọi — nên mọi sơ đồ trong
     bài Academy hiện ra dưới dạng mã nguồn thô. Người dùng báo 20/09/2026 khi
     xem NWC204 bài 1.1.
     ⚠️ Bộ vẽ chỉ nhận `code.language-mermaid`, KHÔNG nhận `<pre class="mermaid">`.
     Nội dung phải viết đúng dạng `<pre><code class="language-mermaid">…`; bộ tô
     màu code đã chừa sẵn lớp này (toMauCode.ts) nên hai bộ không giẫm nhau.
     Hỏng thì sơ đồ vẫn đọc được dạng chữ — không chặn bài học. */
  useEffect(() => {
    const root = khungNoiDungRef.current;
    if (!root) return;
    let huy = false;
    (async () => {
      const { renderMermaidBlocks } = await import('@/components/markdown/mermaidRuntime');
      if (!huy && khungNoiDungRef.current) await renderMermaidBlocks(khungNoiDungRef.current);
    })().catch(() => { /* để nguyên khối mã, vẫn đọc được */ });
    return () => { huy = true; };
  }, [currentLesson?.id, currentLesson?.content, locale]);
  /* Phòng lab trực quan nhúng trong bài (28/10/2026): khoá "Operating Systems for Developers" (`os-lab`) và
     "Máy tính từ số 0" của CSI104/CEA201 (`cpu-lab`). Bài nhúng `<div class="<ns> <ns>-sim-<tên> <ns>-p-<preset>">`
     — chỉ class, qua được sanitizeHtml, không chạy mã tuỳ ý (tên phải có trong components/labs/registry.ts).
     Không có khối nào thì không tải gì cả. Academy dùng CHUNG trang học này (academy/courses/[slug]/learn chuyển hướng về đây). */
  useEffect(() => {
    const root = khungNoiDungRef.current;
    if (!root || !root.querySelector(LAB_SELECTOR)) return;
    let huy = false;
    let don: (() => void) | null = null;
    import('@/components/labs/mount').then(({ mountLabs }) => {
      if (!huy && khungNoiDungRef.current) don = mountLabs(khungNoiDungRef.current, locale === 'en' ? 'en' : 'vi');
    }).catch(() => { /* vẫn còn link mở /os-lab, /cpu-lab trong khối */ });
    return () => { huy = true; don?.(); };
  }, [currentLesson?.id, currentLesson?.content, locale]);
  /* "💬 Hỏi slide này" trên chú thích từng ảnh slide (17/11/2026) — xem `nutHoiSlide.ts`. */
  // Đang xem thử (khách / chưa ghi danh): chỉ mở bài `isFreePreview`, không gọi API nào cần tài khoản.
  const xemThu = Boolean(course && !course.isEnrolled);
  useNutHoiSlide(() => (xemThu ? null : khungNoiDungRef.current), currentLesson?.id ?? null, locale, [currentLesson?.id, currentLesson?.content, locale, xemThu]);
  // Only the setter is used now (we reset it on lesson change / completion);
  // the value itself is no longer read since we dropped the YouTube auto-mark.
  const [, setVideoCompleted] = useState(false);
  // Course-level documents (the fixed "Tài liệu" area shown at the top of
  // Course Content, above the chapters).
  const [courseDocs, setCourseDocs] = useState<
    Array<{ id: number; title: string; fileUrl: string; fileType?: string | null; fileSizeBytes: number; createdAt?: string }>
  >([]);
  // Ngăn "Tài liệu khoá học" (thư viện kiểu Classroom) — xem components/courses/tai-lieu/TaiLieuKhoa.tsx.
  const [thuVienMo, setThuVienMo] = useState(false);
  const dongThuVien = useCallback(() => setThuVienMo(false), []);
  // 🗺 Sơ đồ lộ trình cả khoá (kiểu roadmap.sh) — mở từ nút "Lộ trình" trên thanh đầu trang.
  const [soDoMo, setSoDoMo] = useState(false);
  // Document id currently being resolved for in-browser preview (spinner on
  // its "Xem" button while we fetch the signed URL for the office viewer).
  const [previewingDocId, setPreviewingDocId] = useState<number | null>(null);
  // Certificate (earned at 100%) + the 10%-off code redeemed from it.
  const [certificate, setCertificate] = useState<{ id: number; certificateNumber: string } | null>(null);
  // Đủ bài mà máy chủ chưa cấp chứng nhận (còn quiz dưới 80%) ⇒ nói rõ, không để người học chờ một tờ không tới.
  const [thieuQuiz, setThieuQuiz] = useState(false);
  const [lanHoiCn, setLanHoiCn] = useState(0);
  const [redeemCode, setRedeemCode] = useState<{ code: string; expiresAt: string | null } | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  useEffect(() => {
    loadCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const [loadError, setLoadError] = useState<string | null>(null);

  /** Bài đã tải đủ trong phiên — quay lại là có chữ ngay (vẫn tải lại sau đó vì link video ký có hạn). */
  const baiDaTaiRef = useRef<Map<number, LessonDto>>(new Map());
  /** Ghép thân bài vào bài đang mở; người học đã chuyển bài thì bỏ qua. `null` = tải hỏng ⇒ báo lỗi, không để trang trống. */
  const nhanChiTiet = useCallback((id: number, detail: LessonDto | null) => {
    if (detail) baiDaTaiRef.current.set(id, detail);
    setCurrentLesson((prev) => {
      if (prev?.id !== id) return prev;
      return detail ?? (prev.content === undefined ? { ...prev, content: null, taiLoi: true } : prev);
    });
  }, []);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      // Bản GỌN (không thân bài): bản đầy đủ của khoá redis nặng 5,3 MB và chặn cả trang; thân bài lấy theo TỪNG bài bên dưới.
      let data = (await coursesApi.getBySlug(slug, true)).data.data as Course;
      if (!data) {
        setLoadError('NOT_FOUND');
        return;
      }
      const dangDangNhap = useAuthStore.getState().isAuthenticated;
      if (!data.isEnrolled && dangDangNhap && data.accessType === 'FREE' && !data.comingSoon) {
        // Đăng nhập + khoá miễn phí thì luôn có quyền ⇒ máy chủ coi mình là khách nghĩa là phiên đã mất cookie.
        const kq = await lamMoiPhien();
        if (kq === 'het') { void xuLyHetPhien(); return; }
        if (kq === 'ok') data = ((await coursesApi.getBySlug(slug, true)).data.data as Course) ?? data;
      }
      const thu = !data.isEnrolled;
      // Khoá "Sắp ra mắt" chưa có gì để học ⇒ về trang giới thiệu.
      if (thu && data.comingSoon) { router.push(`/courses/${slug}`); return; }
      const baiHocThu = (data.sections ?? []).flatMap(s => s.lessons || []).filter(l => l.isFreePreview);

      // Enrollment expired: hasPaidAccess is false but enrollment row exists.
      if (data.enrollmentExpiresAt && !data.hasPaidAccess) {
        toast.error(noi('Quyền truy cập đã hết hạn. Vui lòng gia hạn để tiếp tục học.', 'Your access has expired. Renew it to keep learning.'));
        router.push(`/courses/${slug}`);
        return;
      }

      // CODE enrollment gate: requires re-entry of the activation code each browser
      // session. Bypassed entirely for: PAID enrollments; admins (full access via
      // role); users with paid/Pro access; and FREE courses — which must never ask
      // for a code even when a legacy CODE enrollment row lingers on the account.
      const isPaidEnrollment = data.enrollmentSource === 'PAID';
      const bypassCodeGate =
        Boolean(data.isAdmin) ||
        Boolean(data.hasPaidAccess) ||
        data.accessType === 'FREE' ||
        Boolean(data.isFree);
      if (
        !thu &&
        !bypassCodeGate &&
        !isPaidEnrollment &&
        data.enrollmentSource === 'CODE' &&
        !sessionStorage.getItem(`code_session_${data.id}`)
      ) {
        toast.info(noi('Vui lòng nhập mã kích hoạt để tiếp tục phiên học', 'Enter your activation code to continue'));
        router.push(`/courses/${slug}`);
        return;
      }
      setCourse(data);

      // Fixed course-level documents — shown at the top of Course Content.
      // Không chờ: danh sách tài liệu không cần cho bài đang mở. Khách / chưa ghi danh ⇒ đường này đòi quyền, không gọi.
      if (!thu) void coursesApi.getCourseDocuments(data.id)
        .then((dr) => setCourseDocs((dr.data?.data as typeof courseDocs) ?? []))
        .catch(() => setCourseDocs([]));

      // Sections start COLLAPSED by default (per request). The section
      // holding the active lesson is auto-expanded in selectLesson().
      setExpandedSections(new Set());

      // Load progress
      // Progress is non-critical (failure ⇒ empty list). Requested here, awaited below, so it runs in PARALLEL
      // with the lesson body instead of delaying it; still set before the player mounts (resume position).
      const tienDo: Promise<LessonProgress[]> = thu ? Promise.resolve([])
        : coursesApi.getProgress(data.id).then((r) => r.data.data || []).catch(() => []);

      // Pick first lesson or last accessed, honouring ?lessonId= in URL.
      //
      // IMPORTANT: do this synchronously from the data we just
      // received. We can't call the `selectLesson` function from
      // here because the `course` state captured in its closure is
      // still null (React batches setCourse) — the early `if
      // (!course) return` would silently drop the auto-select and
      // the page would sit there with the spinner forever showing
      // an empty main column.
      if (data.sections && data.sections.length > 0) {
        const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const requestedLessonId = Number(qs?.get('lessonId')) || null;
        // `?lessonSlug=` là đường về từ /simulation. Slug ổn định qua mọi lần
        // seed lại, còn id thì chỉ biết được sau khi đã ghi vào CSDL — nên khối
        // mô phỏng trong thân bài chỉ có thể trỏ bằng slug.
        const requestedSlug = qs?.get('lessonSlug') || null;
        const allLessons = data.sections.flatMap(s => s.lessons || []);
        // Slug cũ (vd link in sẵn trong video đã render: `typescript-3-1-tham-so-tra-ve`
        // trong khi bài đã đổi slug thành `typescript-3-1-tham-so`) ⇒ nhận bài DUY NHẤT
        // cùng tiền tố `<khoá>-<chương>-<bài>`; mơ hồ thì thôi, không đoán.
        const theoTienTo = (() => {
          const pre = requestedSlug?.match(/^(.*?-\d+-\d+)(?:-|$)/)?.[1];
          if (!pre) return undefined;
          const khop = allLessons.filter(l => l.slug === pre || (l.slug ?? '').startsWith(pre + '-'));
          return khop.length === 1 ? khop[0] : undefined;
        })();
        const target = (requestedLessonId && allLessons.find(l => l.id === requestedLessonId))
          || (requestedSlug && allLessons.find(l => l.slug === requestedSlug))
          || theoTienTo
          || (thu ? baiHocThu[0] : undefined)
          || baiHocDau(allLessons);
        const chiTiet = target && (!thu || target.isFreePreview) ? coursesApi.getLesson(data.id, target.id, true).then((r) => r?.data?.data ?? null).catch(() => null) : null;
        setProgress(await tienDo);
        if (target) {
          // `?t=<giây>&track=VI|EN|YT` (link mốc từ trang góp ý) ⇒ mở bài rồi tua tới đó, đúng track.
          const tQ = Number(qs?.get('t'));
          if (requestedLessonId && target.id === requestedLessonId && Number.isFinite(tQ) && tQ > 0) {
            tuaChoRef.current = tQ;
            const trQ = qs?.get('track');
            if (trQ === 'VI' || trQ === 'EN' || trQ === 'YT') trackPrefRef.current = trQ;
          }
          setCurrentLesson(target);
          // Mục chứa bài đang mở phải bung ra, nếu không người quay về từ
          // /simulation thấy đúng bài ở khung chính nhưng thanh bên thì đóng
          // kín, không biết mình đang đứng ở đâu trong khoá.
          const holder = data.sections.find(s => (s.lessons || []).some(l => l.id === target.id));
          if (holder) setExpandedSections(new Set([holder.id]));
          setVideoKey(k => k + 1);
          setVideoCompleted(false);
          void chiTiet?.then((d) => nhanChiTiet(target.id, d));
        }
      }
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error('[learn] loadCourse ERROR', err?.response?.status, err?.message);
      // Distinguish 404 from 401/network so the error UI is
      // actionable instead of the catch-all "Course not found".
      const status = err?.response?.status;
      if (status === 404) {
        setLoadError('NOT_FOUND');
      } else if (status === 401) {
        // Token expired mid-session — push them back to login,
        // this time the auth flow will pick up the fresh cookie.
        const callback = encodeURIComponent(`/courses/${slug}/learn`);
        router.push(`/login?callbackUrl=${callback}`);
        return;
      } else {
        setLoadError('NETWORK');
        toast.error(noi('Không tải được khóa học. Vui lòng thử lại.', 'Could not load the course. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  }, [router, slug, nhanChiTiet]);

  const selectLesson = useCallback(async (lesson: LessonDto) => {
    if (!course) return;
    // Bài từ mục lục không kèm thân bài ⇒ `content` undefined = đang tải (khung chờ).
    setCurrentLesson(baiDaTaiRef.current.get(lesson.id) ?? { ...lesson, taiLoi: undefined, content: undefined });
    // Trên màn hình hẹp sidebar chiếm trọn bề ngang, nên chọn xong phải trả
    // màn hình lại cho bài học — nếu không người dùng vẫn nhìn vào danh sách.
    if (isNarrow) setSidebarOpen(false);
    // Keep the section that holds this lesson expanded (sections are
    // collapsed by default).
    const sec = course.sections?.find(s => s.lessons?.some(l => l.id === lesson.id));
    if (sec) setExpandedSections(prev => new Set(prev).add(sec.id));
    setVideoKey(k => k + 1);
    setVideoCompleted(false);
    // Let the new lesson re-resolve its own track (a lesson may not have the
    // one that was playing before).
    setVideoTrack(null);
    if (!course.isEnrolled && !lesson.isFreePreview) return; // bài khoá: hiện ổ khoá, không gọi API để nhận 401/402
    try {
      const res = await coursesApi.getLesson(course.id, lesson.id, true);
      nhanChiTiet(lesson.id, res?.data?.data ?? null);
    } catch {
      nhanChiTiet(lesson.id, null);
    }
  }, [course, isNarrow, nhanChiTiet]);

  const isCompleted = (lessonId: number) =>
    progress.find(p => p.lessonId === lessonId)?.isCompleted || false;
  // Bản ổn định cho sơ đồ lộ trình (chỉ đổi khi tiến độ đổi ⇒ sơ đồ không dựng lại mỗi lần render).
  const daXongBai = useCallback((lessonId: number) => progress.some(p => p.lessonId === lessonId && p.isCompleted), [progress]);

  const markComplete = async () => {
    if (!course || !currentLesson || savingProgress || xemThu || laBaiCongCu(currentLesson)) return; // bài Bộ công cụ không tính tiến độ
    setSavingProgress(true);
    try {
      await coursesApi.updateProgress(course.id, {
        lessonId: currentLesson.id,
        isCompleted: true,
        watchTimeSeconds: currentLesson.videoDurationSeconds,
        lastPositionSeconds: 0,
      });
      setProgress(prev => [...prev.filter(p => p.lessonId !== currentLesson.id), {
        lessonId: currentLesson.id,
        isCompleted: true,
        watchTimeSeconds: currentLesson.videoDurationSeconds || 0,
        lastPositionSeconds: 0,
      }]);
      setVideoCompleted(true);
      quenDiemCay();
      toast.success('Lesson completed!'); if (!baoTinhHuong('bai.xong')) phatTieng('xongBai');
    } catch {
      toast.error('Unable to save progress');
    } finally {
      setSavingProgress(false);
    }
  };

  // Periodically persist the playhead so the student resumes exactly
  // where they left off. Throttled (12s) to avoid hammering the API;
  // also called on pause and when leaving a lesson. We deliberately
  // omit isCompleted so a partial watch never flips completion state.
  const lastPosSaveRef = useRef(0);
  const savePosition = useCallback((seconds: number, force = false) => {
    if (!course?.isEnrolled || !currentLesson || !Number.isFinite(seconds) || seconds < 1) return;
    const now = Date.now();
    if (!force && now - lastPosSaveRef.current < 12000) return;
    lastPosSaveRef.current = now;
    const secs = Math.round(seconds);
    setProgress(prev => {
      const existing = prev.find(p => p.lessonId === currentLesson.id);
      const merged: LessonProgress = {
        ...(existing as LessonProgress),
        lessonId: currentLesson.id,
        isCompleted: existing?.isCompleted || false,
        watchTimeSeconds: Math.max(existing?.watchTimeSeconds || 0, secs),
        lastPositionSeconds: secs,
      };
      return [...prev.filter(p => p.lessonId !== currentLesson.id), merged];
    });
    coursesApi
      .updateProgress(course.id, { lessonId: currentLesson.id, watchTimeSeconds: secs, lastPositionSeconds: secs })
      .catch(() => { /* best-effort — never block playback */ });
  }, [course, currentLesson]);

  // Thời lượng do máy chủ trả (đo từ tệp lúc gắn video) — trình phát ở đây KHÔNG đo lại: track đang phát có thể là video
  // YouTube tham khảo, thứ không tính vào giờ của khoá.
  const lessonDuration = (lesson: { videoDurationSeconds?: number }) => lesson.videoDurationSeconds ?? 0;
  const sectionDuration = (section: { totalDurationSeconds?: number }) => section.totalDurationSeconds ?? 0;

  // Once every lesson is complete the backend has issued a certificate
  // (auto-issued by the progress endpoint). Fetch it so we can show the
  // completion banner + redeem CTA.
  useEffect(() => {
    if (!course || !course.totalLessons || certificate) return;
    const completed = progress.filter(p => p.isCompleted).length;
    if (completed >= course.totalLessons) {
      certificatesApi.getForCourse(course.id)
        .then(res => {
          const c = res.data?.data as { id: number; certificateNumber: string } | undefined;
          if (c?.id) setCertificate({ id: c.id, certificateNumber: c.certificateNumber });
        })
        .catch((e) => { if ((e as { response?: { status?: number } })?.response?.status === 404) setThieuQuiz(true); });
    }
  }, [progress, course, certificate, lanHoiCn]);
  // Nộp quiz xong mà máy chủ vừa cấp tờ ⇒ LessonQuizPlayer báo qua sự kiện này, hỏi lại ngay.
  useEffect(() => {
    const nghe = () => setLanHoiCn((n) => n + 1);
    window.addEventListener('ct:chung-nhan', nghe);
    return () => window.removeEventListener('ct:chung-nhan', nghe);
  }, []);

  const handleRedeem = async () => {
    if (!certificate || redeeming) return;
    setRedeeming(true);
    try {
      const res = await certificatesApi.redeem(certificate.id);
      const d = res.data.data;
      setRedeemCode({ code: d.code, expiresAt: d.expiresAt });
      toast.success(d.alreadyRedeemed ? noi('Đây là mã giảm giá của bạn', 'Here is your discount code') : noi('Đổi mã giảm 10% thành công!', 'You got a 10% discount code!'));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || noi('Đổi mã thất bại', 'Could not redeem the code'));
    } finally {
      setRedeeming(false);
    }
  };

  const getFlatLessons = (): FlatLesson[] => {
    if (!course?.sections) return [];
    return course.sections.flatMap(section =>
      (section.lessons || []).map(lesson => ({
        sectionId: section.id,
        sectionTitle: pickLang(section.title, locale),
        sectionLocked: section.isLocked || false,
        lesson,
      }))
    );
  };

  const flatLessons = getFlatLessons();
  const currentIndex = currentLesson ? flatLessons.findIndex(f => f.lesson.id === currentLesson.id) : -1;
  const prevLesson = currentIndex > 0 ? flatLessons[currentIndex - 1]?.lesson : null;
  const nextLesson = currentIndex < flatLessons.length - 1 ? flatLessons[currentIndex + 1]?.lesson : null;
  /** Chương chứa bài đang mở — khối "Quiz & thực hành chương" ở đầu trang quiz cần nó. */
  const chuongCuaBai = currentIndex >= 0 ? flatLessons[currentIndex] : null;

  // Resume the current lesson's video from the last saved position —
  // but only if the lesson isn't already completed (a finished lesson
  // should start from the top on rewatch).
  const resumeAt = currentLesson
    ? (progress.find(p => p.lessonId === currentLesson.id && !p.isCompleted)?.lastPositionSeconds || 0)
    : 0;

  // ── VN / EN / YT tracks for the lesson on screen ───────────────────────
  const videoTracks = getVideoTracks(currentLesson, currentLesson ? getLessonDetail(currentLesson) : undefined);
  const activeTrack: VideoTrackKey | null =
    (videoTrack && videoTracks.some(t => t.track === videoTrack) ? videoTrack : null)
    ?? (trackPrefRef.current && videoTracks.some(t => t.track === trackPrefRef.current) ? trackPrefRef.current : null)
    ?? (currentLesson?.defaultVideoTrack && videoTracks.some(t => t.track === currentLesson.defaultVideoTrack)
      ? (currentLesson.defaultVideoTrack as VideoTrackKey)
      : null)
    ?? videoTracks[0]?.track
    ?? null;
  const activeVideo = videoTracks.find(t => t.track === activeTrack) ?? null;
  const trackMacDinh = videoTracks.find(t => t.track === currentLesson?.defaultVideoTrack)?.track ?? videoTracks[0]?.track ?? null;

  // Restore the learner's sticky track preference once, on mount.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TRACK_PREF_KEY);
      if (saved === 'VI' || saved === 'EN' || saved === 'YT') trackPrefRef.current = saved;
    } catch { /* private mode / storage disabled — just use the lesson default */ }
  }, []);

  const chooseTrack = (track: VideoTrackKey) => {
    if (track === activeTrack) return;
    trackPrefRef.current = track;
    try { window.localStorage.setItem(TRACK_PREF_KEY, track); } catch { /* ignore */ }
    setVideoTrack(track);
    // Remount the player: swapping the source on a live YouTube iframe or a
    // <video> element leaves the old buffer and the old duration behind.
    setVideoKey(k => k + 1);
    setVideoCompleted(false);
  };

  /** Bấm mốc trong danh sách góp ý ⇒ tua video; mốc của track khác ⇒ chuyển track rồi tua (player mới tua khi sẵn sàng). */
  const tuaToiMoc = (giay: number, track: VideoTrackKey | null) => {
    khungVideoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (track && track !== activeTrack && videoTracks.some(t => t.track === track)) {
      tuaChoRef.current = giay;
      chooseTrack(track);
      return;
    }
    if (playerRef.current) playerRef.current.tua(giay);
    else toast.info(locale === 'en' ? 'This video cannot be seeked automatically — drag to the time yourself.' : 'Video này không cho tua tự động — kéo tới mốc đó giúp mình nhé.');
  };

  const toggleSection = (id: number) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // ── Document preview ("Xem" — open in-browser without downloading) ────
  // PDFs/images: the browser renders them natively, so a plain ?inline=1
  // link (no Content-Disposition: attachment) is enough — same trick
  // LessonPdfViewer uses. Office formats (docx/pptx/xlsx) have no native
  // browser renderer, so those go through Google Docs Viewer, which needs
  // a URL it can fetch itself (no auth cookie) — hence the resolve=1 JSON
  // round-trip to get a short-lived public signed URL first.
  const previewKind = (doc: { title: string; fileType?: string | null }): 'pdf' | 'image' | 'office' | null => {
    const t = (doc.fileType || '').toLowerCase();
    const ext = (doc.title.split('.').pop() || '').toLowerCase();
    if (t === 'link') return null;
    if (t.includes('pdf') || ext === 'pdf') return 'pdf';
    if (t.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
    if (t.includes('word') || t.includes('presentation') || t.includes('sheet') || ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext)) return 'office';
    return null;
  };

  const previewDocument = async (doc: { id: number; title: string; fileType?: string | null }) => {
    const kind = previewKind(doc);
    if (!kind) return;
    if (kind === 'pdf' || kind === 'image') {
      window.open(`${coursesApi.downloadDocumentUrl(doc.id)}?inline=1`, '_blank', 'noopener,noreferrer');
      return;
    }
    setPreviewingDocId(doc.id);
    try {
      const r = await coursesApi.resolveDocumentUrl(doc.id);
      const signedUrl = r.data.data.url;
      const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(signedUrl)}&embedded=true`;
      window.open(viewerUrl, '_blank', 'noopener,noreferrer');
    } catch {
      toast.error(noi('Không mở được bản xem trước — thử tải về nhé.', 'The preview could not be opened. Try downloading the file.'));
    } finally {
      setPreviewingDocId(null);
    }
  };

  if (loading) {
    if (uiV2) return <KhungChoHocV2 />;
    return (
      <div className="min-h-screen bg-darkbg flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-neon-violet" />
      </div>
    );
  }

  if (loadError === 'NOT_FOUND' || (!course && loadError)) {
    if (uiV2) return <LoiHocV2 kieu={loadError === 'NETWORK' ? 'NETWORK' : 'NOT_FOUND'} slug={slug} en={locale === 'en'} onThuLai={loadError === 'NETWORK' ? loadCourse : undefined} />;
    return (
      <div className="min-h-screen bg-darkbg flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-2">
            {noi('Không tìm thấy khóa học', 'Course not found')}
          </h2>
          <p className="text-text-secondary text-sm mb-6">
            {noi('Khóa học', 'The course')} <span className="font-mono text-text-primary">{slug}</span> {noi('không tồn tại hoặc đã bị xoá.', 'does not exist or has been removed.')}
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/courses"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium text-sm hover:opacity-90 transition-opacity"
            >
              {noi('Về danh sách khóa học', 'Back to all courses')}
            </Link>
            <Link
              href="/academy"
              className="px-5 py-2.5 rounded-xl border border-darkborder text-text-secondary hover:bg-white/5 text-sm"
            >
              {noi('Về Academy', 'Back to Academy')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loadError === 'NETWORK') {
    if (uiV2) return <LoiHocV2 kieu="NETWORK" slug={slug} en={locale === 'en'} onThuLai={loadCourse} />;
    return (
      <div className="min-h-screen bg-darkbg flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-2">
            {noi('Mất kết nối', 'Connection lost')}
          </h2>
          <p className="text-text-secondary text-sm mb-6">
            {noi('Không tải được khóa học. Vui lòng kiểm tra mạng và thử lại.', 'Could not load the course. Check your connection and try again.')}
          </p>
          <button
            onClick={loadCourse}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium text-sm"
          >
            {noi('Thử lại', 'Try again')}
          </button>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  // Derive the nested detail object once. The backend returns it
  // under either `details` (current Prisma relation name) or
  // `detail` (legacy alias) — read whichever is present so the
  // Source code / Teaching notes / Video sections all populate
  // even when the API shape flips between deploys.
  const lessonDetail = currentLesson ? getLessonDetail(currentLesson) : undefined;

  const overallProgress = course.totalLessons > 0
    ? Math.round((progress.filter(p => p.isCompleted).length / course.totalLessons) * 100)
    : 0;

  const hocV2: TrangHocV2Props = {
    slug,
    locale,
    setLocale,
    course,
    currentLesson,
    lessonDetail,
    progress,
    isCompleted,
    daXongBai,
    overallProgress,
    flatLessons,
    currentIndex,
    prevLesson,
    nextLesson,
    chuongCuaBai,
    selectLesson,
    markComplete,
    savingProgress,
    expandedSections,
    setExpandedSections,
    toggleSection,
    lessonDuration,
    sectionDuration,
    videoTracks,
    activeTrack,
    activeVideo,
    chooseTrack,
    videoKey,
    resumeAt,
    dangKyPlayer,
    savePosition,
    layGiayVideo,
    tuaToiMoc,
    khungVideoRef,
    khungNoiDungRef,
    daDangNhap,
    xemThu,
    certificate,
    thieuQuiz: thieuQuiz && !certificate,
    redeemCode,
    redeeming,
    handleRedeem,
    courseDocs,
    thuVienMo,
    setThuVienMo,
    dongThuVien,
    previewKind,
    previewDocument,
    previewingDocId,
    withLessonRef,
    toEmbedUrl,
    CourseVideoPlayer,
    LessonYouTubePlayer,
  };
  if (uiV2) return <TrangHocV2 {...hocV2} />;

  return (
    <div className="h-screen bg-darkbg flex flex-col pt-16 overflow-hidden">
      {/* Top bar */}
      <header className="h-14 bg-darkcard border-b border-darkborder/50 flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-darkbg rounded-lg transition-colors text-text-muted hover:text-text-primary"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link href={`/courses/${slug}`} className="text-text-muted hover:text-text-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-sm font-semibold text-text-primary line-clamp-1">{pickLang(course.title, locale)}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-24 h-1.5 bg-darkbg rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-neon-indigo to-neon-violet transition-all" style={{ width: `${overallProgress}%` }} />
              </div>
              <span className="text-xs text-text-muted">{overallProgress}% completed</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Realtime EN/VN toggle — shares the global app locale. */}
          <div className="flex items-center rounded-full border border-darkborder/60 p-0.5 text-xs font-semibold">
            <button
              onClick={() => setLocale('en')}
              className={`px-2 py-0.5 rounded-full transition-colors ${locale === 'en' ? 'bg-neon-violet text-white' : 'text-text-muted hover:text-text-primary'}`}
              aria-pressed={locale === 'en'}
            >EN</button>
            <button
              onClick={() => setLocale('vi')}
              className={`px-2 py-0.5 rounded-full transition-colors ${locale === 'vi' ? 'bg-neon-violet text-white' : 'text-text-muted hover:text-text-primary'}`}
              aria-pressed={locale === 'vi'}
            >VN</button>
          </div>
          <button
            type="button"
            onClick={() => setSoDoMo(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-tone-amber transition-colors hover:bg-amber-400/20"
            title={locale === 'en' ? 'Course roadmap' : 'Sơ đồ lộ trình cả khoá'}
          >
            <MapIcon className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{locale === 'en' ? 'Roadmap' : 'Lộ trình'}</span>
          </button>
          <Link href="/my-courses" className="text-sm text-neon-violet hover:text-neon-indigo transition-colors">
            My Courses
          </Link>
        </div>
      </header>

      {soDoMo && (
        <SoDoKhoa
          slug={slug}
          tenKhoa={pickLang(course.title, locale)}
          sections={boBaiCongCu(course.sections ?? [])}
          xong={daXongBai}
          hienTai={currentLesson?.id ?? null}
          lang={locale === 'en' ? 'en' : 'vi'}
          yeuCau={course.requirements ? pickLang(course.requirements, locale).split(/\n+|•/).map(x => x.replace(/^[-*\s]+/, '').trim()).filter(x => x.length > 3).slice(0, 4) : undefined}
          hocDuoc={course.whatYouLearn ? pickLang(course.whatYouLearn, locale).split(/\n+|;\s+|•/).map(x => x.replace(/^[-*\s]+/, '').trim()).filter(x => x.length > 3).slice(0, 4) : undefined}
          onDong={() => setSoDoMo(false)}
          onVaoHoc={(id) => {
            const f = flatLessons.find(x => x.lesson.id === id);
            setSoDoMo(false);
            if (f && id !== currentLesson?.id) { void selectLesson(f.lesson); window.scrollTo({ top: 0, behavior: 'smooth' }); }
          }}
        />
      )}

      <ThuVienTaiLieu
        mo={thuVienMo}
        dong={dongThuVien}
        tenKhoa={pickLang(course.title, locale)}
        ghiChu={course.documentsNote}
        tep={courseDocs}
        coTheXem={(d) => previewKind(d) !== null}
        dangXemId={previewingDocId}
        onXem={(d) => { void previewDocument(d); }}
        linkTai={(d) => coursesApi.downloadDocumentUrl(d.id)}
        laAdmin={Boolean(course.isAdmin)}
        slugKhoa={slug}
        locale={locale === 'en' ? 'en' : 'vi'}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? (isNarrow ? 'w-full' : 'w-80') : 'w-0'} bg-darkcard border-r border-darkborder/50 overflow-y-auto thin-scroll transition-all shrink-0 flex-shrink-0`}>
          <div className="p-4">
            <h2 className="font-semibold text-text-primary text-sm mb-4">Course Content</h2>
            <div className="space-y-1">
              {/* 📁 Tài liệu khoá học (28/11/2026) — thẻ gọn ở đầu Course Content; bấm ⇒ thư viện kiểu Classroom
                  (link tham chiếu bấm được, mở tab mới + tệp tải về có xem trước). Luôn hiện, kể cả khi trống. */}
              {!xemThu && <KhoiTaiLieuBen ghiChu={course.documentsNote} tep={courseDocs} onMo={() => setThuVienMo(true)} />}
              {course.sections?.map(section => (
                <div key={section.id} className="border border-darkborder/20 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between p-3 bg-darkbg/50 hover:bg-darkbg transition-colors text-left"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-sm font-medium text-text-primary line-clamp-2">{pickLang(section.title, locale)}</p>
                      <p className="text-xs text-text-muted mt-0.5">
                        {section.lessonCount} lessons{sectionDuration(section) > 0 ? ` • ${formatDuration(sectionDuration(section))}` : ''} • {section.lessons?.filter(l => isCompleted(l.id)).length || 0}/{section.lessonCount} completed
                      </p>
                    </div>
                    {expandedSections.has(section.id)
                      ? <ChevronUp className="w-4 h-4 text-text-muted shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />
                    }
                  </button>
                  {expandedSections.has(section.id) && (
                    <div className="divide-y divide-darkborder/10">
                      {section.lessons?.map(lesson => (
                        <button
                          key={lesson.id}
                          onClick={() => selectLesson(lesson)}
                          className={`w-full flex items-start gap-2.5 p-3 pl-4 text-left transition-colors ${
                            currentLesson?.id === lesson.id
                              ? 'bg-neon-violet/10 border-l-2 border-neon-violet'
                              : 'hover:bg-darkbg/50'
                          }`}
                        >
                          <span className={`mt-0.5 shrink-0 ${
                            isCompleted(lesson.id) ? 'text-green-400' :
                            currentLesson?.id === lesson.id ? 'text-neon-violet' : 'text-text-muted'
                          }`}>
                            {isCompleted(lesson.id)
                              ? <CheckCircle className="w-4 h-4" />
                              : <Circle className="w-4 h-4" />
                            }
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-medium line-clamp-2 ${
                              currentLesson?.id === lesson.id ? 'text-neon-violet' : 'text-text-secondary'
                            }`}>
                              {pickLang(lesson.title, locale)}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {lesson.isFreePreview && (
                                <span className="text-xs text-green-400 font-medium">Preview</span>
                              )}
                              <span className="text-xs text-text-muted">
                                {lesson.lessonType === 'QUIZ' ? noi('📝 Trắc nghiệm', '📝 Quiz')
                                  : lesson.lessonType === 'EXERCISE' ? `📄 ${noi('Bài tập', 'Exercise')}${lessonDuration(lesson) > 0 ? ` · ${formatDuration(lessonDuration(lesson))}` : ''}`
                                  : lesson.lessonType === 'SOLUTION' ? noi('✅ Đáp án', '✅ Solution')
                                  : lesson.chiThamKhao ? (locale === 'en' ? 'Reference video' : 'Video tham khảo')
                                  : lessonDuration(lesson) > 0 ? formatDuration(lessonDuration(lesson)) : ''}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className={`flex-1 min-w-0 overflow-y-auto thin-scroll ${isNarrow && sidebarOpen ? 'hidden' : ''}`}>
          {currentLesson && xemThu && !currentLesson.isFreePreview ? (
            <div className="max-w-4xl mx-auto px-4 py-8">
              <h2 className="text-2xl font-heading font-bold text-text-primary">{pickLang(currentLesson.title, locale)}</h2>
              <KhoaBaiHoc slug={slug} lessonId={currentLesson.id} locale={locale === 'en' ? 'en' : 'vi'} daDangNhap={daDangNhap} accessType={course.accessType} />
            </div>
          ) : currentLesson ? (
            <div className="max-w-4xl mx-auto px-4 py-8">
              {xemThu && <NhacHocThu slug={slug} lessonId={currentLesson.id} locale={locale === 'en' ? 'en' : 'vi'} daDangNhap={daDangNhap} accessType={course.accessType} />}
              {/* Course-completion banner — appears once every lesson is
                  done. Links to the issued certificate and lets the
                  student redeem a one-time 10%-off code for their next
                  course. */}
              {certificate && (
                <div className="mb-6 rounded-2xl border border-green-500/30 bg-gradient-to-r from-green-500/10 to-neon-violet/10 p-5">
                  <div className="flex items-start gap-4 flex-wrap">
                    <div className="w-12 h-12 rounded-xl bg-green-500/15 text-green-400 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-heading font-bold text-text-primary">{noi('Chúc mừng! Bạn đã hoàn thành khóa học', 'Congratulations! You completed the course')}</h3>
                      <p className="text-sm text-text-secondary mt-0.5">
                        {noi('Chứng nhận đã được cấp. Xem, tải chứng nhận và đổi mã giảm 10% cho khóa học tiếp theo.', 'Your certificate is ready. View or download it, and get 10% off your next course.')}
                      </p>
                      <div className="flex items-center gap-3 mt-3 flex-wrap">
                        <Link
                          href={`/certificates/${certificate.certificateNumber}`}
                          target="_blank"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          <Award className="w-4 h-4" /> {noi('Xem chứng nhận', 'View certificate')}
                        </Link>
                        {redeemCode ? (
                          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-darkbg border border-green-500/40 text-sm">
                            <Ticket className="w-4 h-4 text-green-400" />
                            <span className="text-text-secondary">{noi('Mã giảm 10%:', '10% off code:')}</span>
                            <button
                              onClick={() => { navigator.clipboard.writeText(redeemCode.code); toast.success(noi('Đã copy mã', 'Code copied')); }}
                              className="font-mono font-bold text-green-400 hover:underline"
                              title={noi('Bấm để copy', 'Click to copy')}
                            >
                              {redeemCode.code}
                            </button>
                          </span>
                        ) : (
                          <button
                            onClick={handleRedeem}
                            disabled={redeeming}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neon-violet/40 text-neon-violet text-sm font-medium hover:bg-neon-violet/10 transition-colors disabled:opacity-60"
                          >
                            {redeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ticket className="w-4 h-4" />}
                            {noi('Đổi mã giảm 10%', 'Get 10% off')}
                          </button>
                        )}
                      </div>
                      {redeemCode?.expiresAt && (
                        <p className="text-xs text-text-muted mt-2">
                          {noi('Hạn dùng đến', 'Valid until')} {new Date(redeemCode.expiresAt).toLocaleDateString(noi('vi-VN', 'en-US'))} · {noi('dùng 1 lần cho khóa tiếp theo.', 'one use, for your next course.')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* QUIZ & THỰC HÀNH CỦA CHƯƠNG — đầu trang quiz (22/09/2026).
                  Người dùng: quiz chuyên sâu từ Phòng Thi trước nằm trong "Lộ
                  trình học" (gập sẵn), dưới cả bài quiz 52 câu, nên "nhiều user
                  không biết có bài quiz chuyên sâu này". Giờ nó đứng ĐẦU trang,
                  bấm một cái là vào thi. Khối trong Lộ trình học vẫn giữ nguyên.
                  Chương chưa có câu nào thì khối tự ẩn. */}
              {currentLesson.lessonType === 'QUIZ' && chuongCuaBai && !xemThu && (
                <KhoiLuyenChuong
                  key={chuongCuaBai.sectionId}
                  courseId={course.id}
                  courseCode={course.courseCode ?? undefined}
                  sectionId={chuongCuaBai.sectionId}
                  sectionTitle={chuongCuaBai.sectionTitle}
                />
              )}

              {/* QUIZ lesson — timer + MCQ, auto-graded, replayable. */}
              {currentLesson.lessonType === 'QUIZ' && (currentLesson as { quizData?: QuizData }).quizData && (
                <div className="mb-6">
                  <LessonQuizPlayer
                    key={currentLesson.id}
                    quiz={(currentLesson as { quizData?: QuizData }).quizData as QuizData}
                    locale={locale}
                    luuLuotCho={daDangNhap ? currentLesson.id : undefined}
                    onSubmitted={() => { if (!isCompleted(currentLesson.id)) markComplete(); }}
                  />
                </div>
              )}

              {/* EXERCISE / SOLUTION lesson — inline PDF (first PDF attachment). */}
              {!xemThu && (currentLesson.lessonType === 'EXERCISE' || currentLesson.lessonType === 'SOLUTION') && (() => {
                const pdf = (currentLesson.documents || []).find(
                  (d) => (d.fileType || '').toLowerCase().includes('pdf')
                    || /\.pdf(\?|$)/i.test(d.fileUrl || '')
                    || /\.pdf(\?|$)/i.test(d.title || ''),
                );
                // Lab của khoá Courses là bài viết + video, không có PDF ⇒ chỉ báo thiếu khi bài thật sự trống.
                if (!pdf && (videoTracks.length > 0 || currentLesson.content || currentLesson.content === undefined)) return null;
                if (!pdf) return (
                  <div className="mb-6 rounded-2xl border border-darkborder bg-darkcard p-6 text-sm text-text-muted">
                    {noi('Chưa có file PDF cho bài này.', 'This lesson has no PDF yet.')}
                  </div>
                );
                return (
                  <div className="mb-6">
                    <LessonPdfViewer key={pdf.id} url={coursesApi.downloadDocumentUrl(pdf.id)} title={pdf.title} />
                  </div>
                );
              })()}

              {/* Video — up to three recordings of the same lesson (VN / EN /
                  YT), each either a YouTube embed or a direct file (mp4/webm)
                  depending on its platform. The switcher above the frame is
                  shown whenever the lesson has ANY video, with the tracks that
                  are not recorded yet greyed out as "sắp có". */}
              {videoTracks.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                    <div
                      role="tablist"
                      aria-label={locale === 'en' ? 'Video language' : 'Ngôn ngữ video'}
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-darkcard border border-darkborder"
                    >
                      {VIDEO_TRACK_ORDER.map((key) => {
                        const has = videoTracks.some(t => t.track === key);
                        const on = activeTrack === key;
                        const hint = TRACK_HINT[key][locale === 'en' ? 'en' : 'vi'];
                        return (
                          <button
                            key={key}
                            role="tab"
                            aria-selected={on}
                            disabled={!has}
                            onClick={() => chooseTrack(key)}
                            title={has ? hint : (locale === 'en' ? `${hint} — coming soon` : `${hint} — sắp có`)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                              on
                                ? 'bg-neon-violet/20 text-neon-violet ring-1 ring-neon-violet/40'
                                : has
                                  ? 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                                  : 'text-text-muted/50 cursor-not-allowed'
                            }`}
                          >
                            {TRACK_LABEL[key]}
                            {!has && <span className="ml-1.5 font-normal opacity-70">{locale === 'en' ? 'soon' : 'sắp có'}</span>}
                          </button>
                        );
                      })}
                    </div>
                    {activeVideo?.credit && (
                      <p className="text-xs text-text-muted">
                        {locale === 'en' ? 'Source: ' : 'Nguồn: '}
                        <span className="text-text-secondary">{activeVideo.credit}</span>
                      </p>
                    )}
                  </div>

                  <div ref={khungVideoRef} className="aspect-video bg-black rounded-2xl overflow-hidden scroll-mt-20">
                    {(() => {
                      const platform = activeVideo?.platform || 'EMBED';
                      const url = activeVideo?.url || '';
                      const frameKey = `${videoKey}-${activeTrack}`;
                      if (!url) {
                        // Track exists but its URL was withheld (private R2 in a
                        // curriculum payload) — the single-lesson fetch fills it in.
                        return (
                          <div className="w-full h-full flex items-center justify-center text-sm text-text-muted">
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            {locale === 'en' ? 'Loading video…' : 'Đang tải video…'}
                          </div>
                        );
                      }
                      if (platform === 'DIRECT' || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.startsWith('blob:')) {
                        return (
                          <CourseVideoPlayer
                            key={frameKey}
                            src={url}
                            startAt={resumeAt}
                            dangKy={dangKyPlayer}
                            onProgressTick={savePosition}
                            onEnded={() => {
                              // Native video fires a real 'ended' — this is
                              // genuine completion (unlike the old YouTube
                              // 1.5s-after-load hack we removed).
                              if (!isCompleted(currentLesson.id)) markComplete();
                              // Professional touch: auto-advance to the next
                              // lesson so a binge session flows hands-free.
                              if (nextLesson) {
                                toast.info(noi('Chuyển sang bài tiếp theo…', 'Moving to the next lesson…'));
                                window.setTimeout(() => selectLesson(nextLesson), 1500);
                              }
                            }}
                          />
                        );
                      }
                      // YouTube — use the IFrame API player so we can read the
                      // real duration (fills in "0 min") AND detect genuine
                      // completion via the ENDED state (no more load-hack).
                      const { isYT, videoId } = isYouTubeUrl(url);
                      if (isYT && videoId) {
                        return (
                          <LessonYouTubePlayer
                            key={frameKey}
                            videoId={videoId}
                            title={currentLesson.title}
                            dangKy={dangKyPlayer}
                            onEnded={() => {
                              if (!isCompleted(currentLesson.id)) markComplete();
                              if (nextLesson) {
                                toast.info(noi('Chuyển sang bài tiếp theo…', 'Moving to the next lesson…'));
                                window.setTimeout(() => selectLesson(nextLesson), 1500);
                              }
                            }}
                          />
                        );
                      }
                      // Non-YouTube embed fallback — plain iframe (no duration
                      // / ended signals available; manual "Mark as Complete").
                      const embedUrl = toEmbedUrl(url);
                      return (
                        <iframe
                          key={frameKey}
                          src={embedUrl}
                          title={currentLesson.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      );
                    })()}
                  </div>

                  {activeTrack === 'VI' && currentLesson.videoChungVoi && (() => {
                    const goc = course.sections?.flatMap(s => s.lessons || []).find(l => l.id === currentLesson.videoChungVoi?.id);
                    const tenGoc = pickLang(currentLesson.videoChungVoi.title, locale);
                    return (
                      <p className="mt-2 text-sm text-text-secondary">
                        {noi('Video này cũng là video của bài ', 'This is the same video as ')}
                        {goc
                          ? <button type="button" onClick={() => selectLesson(goc)} className="font-semibold text-neon-violet underline underline-offset-2">{tenGoc}</button>
                          : <span className="font-semibold">{tenGoc}</span>}
                        {noi('. Nếu đã xem ở đó, bạn bỏ qua video và đọc phần chữ bên dưới.', '. If you watched it there, skip the video and read the text below.')}
                      </p>
                    );
                  })()}

                  {/* 📑 Mục lục video + "Hỏi phần này" / "Hỏi đoạn đang xem" / "Tóm tắt video" (17/11/2026). Nó cũng
                      công bố video cho gia sư ⇒ CuongMini nghe kèm phụ đề + giây đang xem ở mọi câu hỏi. */}
                  {!xemThu && (
                    <MucLucVideo
                      lessonId={currentLesson.id}
                      track={activeVideo?.url ? activeTrack : null}
                      layGiay={layGiayVideo}
                      tua={(g) => tuaToiMoc(g, null)}
                    />
                  )}

                  {/* 💻 Lệnh & code trong video (20/11/2026): mọi lệnh terminal + khối code trên hình, theo thứ tự, mốc bấm
                      để tua, giải thích từng cờ/dòng. Chỉ video riêng VI/EN; không có dữ liệu ⇒ không vẽ gì. */}
                  {!xemThu && (
                    <LenhTrongVideo
                      lessonId={currentLesson.id}
                      track={activeVideo?.url ? activeTrack : null}
                      layGiay={layGiayVideo}
                      tua={(g) => tuaToiMoc(g, null)}
                    />
                  )}

                  {/* 🏋️ Luyện tập trên Code Lab — NGAY dưới khung video (giọng
                      đọc cuối video chỉ vào đây). Khoá trong chương trình luyện
                      tập thì thẻ luôn hiện, kể cả khi bộ của bài đang soạn. */}
                  <LuyenTapCodeLab
                    courseSlug={slug}
                    lessonSlug={currentLesson.slug}
                    lessonId={currentLesson.id}
                    lessonTitle={pickLang(currentLesson.title, locale)}
                    locale={locale}
                  />

                  {/* A borrowed lecture always gets a way out to its own page —
                      credit the author, and let the learner subscribe there. */}
                  {activeTrack === 'YT' && activeVideo?.url && (
                    <a
                      href={activeVideo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-xs text-text-muted hover:text-neon-violet transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {locale === 'en' ? 'Watch on YouTube' : 'Xem trên YouTube'}
                    </a>
                  )}

                  {/*
                    Mời vào phòng học video cùng AI. Tự ẩn hẳn khi bài không có
                    phụ đề — xem ghi chú trong `MoiVaoPhongVideo`.

                    ⚠️ Đường về mang theo `?lessonId=`: chọn bài KHÔNG ghi vào
                    URL (xem `selectLesson`), nên `/courses/<slug>/learn` trần
                    sẽ mở lại bài ĐẦU TIÊN của khoá. Trang này đã đọc sẵn tham
                    số đó ở chỗ `requestedLessonId`.
                  */}
                  {!xemThu && (
                    <MoiVaoPhongVideo
                      lessonId={currentLesson.id}
                      duongDanVe={`/courses/${slug}/learn?lessonId=${currentLesson.id}`}
                      track={activeTrack}
                    />
                  )}

                  {/* Góp ý nhanh NGAY dưới video (14/11/2026): chip loại + mốc video tự điền + danh sách góp ý của bài. */}
                  <GopYNhanhBai
                    courseSlug={slug}
                    lessonId={currentLesson.id}
                    locale={locale}
                    daDangNhap={daDangNhap}
                    coVideo={Boolean(activeVideo?.url)}
                    track={activeTrack}
                    layGiay={layGiayVideo}
                    tuaToi={tuaToiMoc}
                  />
                </div>
              )}

              {/* Lesson info */}
              <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-heading font-bold text-text-primary mb-2">
                    {pickLang(currentLesson.title, locale)}
                  </h2>
                  {moTaTheoNgonNgu(currentLesson.description, locale) && (
                    <p className="text-text-secondary leading-relaxed">{moTaTheoNgonNgu(currentLesson.description, locale)}</p>
                  )}
                </div>
                {!xemThu && !laBaiCongCu(currentLesson) && <button
                  onClick={markComplete}
                  disabled={savingProgress || isCompleted(currentLesson.id)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isCompleted(currentLesson.id)
                      ? 'bg-green-500/10 text-green-400 cursor-default'
                      : 'bg-neon-indigo/10 text-neon-indigo hover:bg-neon-indigo/20'
                  }`}
                >
                  {savingProgress ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isCompleted(currentLesson.id) ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                  {isCompleted(currentLesson.id) ? 'Completed' : 'Mark as Complete'}
                </button>}
              </div>

              {/* Lộ trình học tương tác — gập/mở, sinh từ course.sections + tiến độ thật.
                  Thay bản đồ HTML tĩnh cũ; bấm bài là nhảy tới bài đó. */}
              {course.sections && course.sections.length > 0 && (
                <CourseRoadmapPanel
                  sections={boBaiCongCu(course.sections)}
                  isCompleted={isCompleted}
                  currentLessonId={currentLesson.id}
                  overallProgress={overallProgress}
                  courseId={course.id}
                  courseCode={course.courseCode ?? undefined}
                  onJump={selectLesson}
                />
              )}

              {/* Text content */}
              <ChoThanBai bai={currentLesson} locale={locale} onThuLai={() => void selectLesson(currentLesson)} />
              {currentIndex === 0 && (() => { const bcc = flatLessons.find((f) => laBaiCongCu(f.lesson)); return bcc ? <div className="mb-8"><DaiCongCu slug={slug} locale={locale === 'en' ? 'en' : 'vi'} onMo={() => { void selectLesson(bcc.lesson); }} /></div> : null; })()}
              {laBaiCongCu(currentLesson) && <div className="mb-8"><BaiBoCongCu slug={slug} locale={locale === 'en' ? 'en' : 'vi'} tenKhoa={pickLang(course.title, locale)} duPhong={<div data-ml={locale} className="rich-content" dangerouslySetInnerHTML={{ __html: sanitizeHtml(currentLesson.content || '') }} />} /></div>}
              {currentLesson.content && !laBaiCongCu(currentLesson) && (
                <div className="bg-darkcard border border-darkborder/50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-neon-violet" />
                    <h3 className="font-semibold text-text-primary">Lesson Content</h3>
                  </div>
                  {/* ref: để useToMauCode tô màu cú pháp + gắn nút Sao chép
                      cho mọi khối code sau khi HTML được đổ ra DOM. */}
                  <div ref={khungNoiDungRef} data-ml={locale} className="rich-content text-text-secondary leading-relaxed prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: withLessonRef(altAnhSlide(sanitizeHtml(stripInlineColors(currentLesson.content || "")), locale), currentLesson.id) }} />
                </div>
              )}

              {/* 🎯/🛠/🎓 Dự án xuyên suốt khoá (21/11/2026, docs/du-an-hop-dong.md): bài có vai trò trong dự án của khoá
                  (đăng ký đề tài / mốc / bảo vệ — tra theo slug trong spec dự án) ⇒ vẽ đúng khối ngay dưới nội dung bài.
                  Khoá không có dự án ⇒ không vẽ gì. */}
              {!xemThu && (
                <DuAnTrongBai
                  courseSlug={slug}
                  lessonSlug={currentLesson.slug}
                  locale={locale}
                  daDangNhap={daDangNhap}
                  onXongMoc={() => { if (!isCompleted(currentLesson.id)) markComplete(); }}
                  denBai={(lessonSlug) => {
                    const f = flatLessons.find((x) => x.lesson.slug === lessonSlug);
                    if (f) { void selectLesson(f.lesson); window.scrollTo({ top: 0, behavior: 'smooth' }); }
                  }}
                />
              )}

              {/* Teaching notes — instructor's notes attached
                  to the lesson (LessonDetail.teachingNotes). Renders as
                  sanitized HTML. */}
              {lessonDetail?.teachingNotes && (
                <div className="bg-darkcard border border-darkborder/50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-neon-violet" />
                    <h3 className="font-semibold text-text-primary">{noi('Ghi chú giảng dạy', 'Teaching notes')}</h3>
                  </div>
                  <div
                    data-ml={locale}
                    className="rich-content text-text-secondary leading-relaxed prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: withLessonRef(sanitizeHtml(stripInlineColors(lessonDetail.teachingNotes || "")), currentLesson.id) }}
                  />
                </div>
              )}

              <LuuVaoSoTay courseSlug={slug} lessonId={currentLesson.id} />
              <SoTayTuKiem lessonId={currentLesson.id} />

              {/* Gia sư AI — hỏi bất cứ điều gì về bài đang học (bắt đầu từ đâu,
                  chỗ khó, kiến thức nền, tạo/chữa bài tập, review). Pro-gated. */}
              {course && !xemThu && (
                <CourseTutor
                  lessonId={currentLesson.id}
                  courseCode={course.courseCode ?? undefined}
                  courseTitle={pickLang(course.title, locale)}
                  lessonTitle={pickLang(currentLesson.title, locale)}
                  /* Nội dung bài → danh sách slide → mục "hỏi theo slide" ở cả
                     mục cuối bài lẫn con robot. Xem `docSlide.ts`. */
                  noiDungHtml={altAnhSlide(currentLesson.content ?? '', locale)}
                  locale={locale}
                />
              )}

              {/* GitHub source code link — single button, large and
                  obvious. New tab so we don't kick the student out of
                  the player. */}
              {lessonDetail?.sourceCodeUrl && (
                <div className="bg-darkcard border border-darkborder/50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Code2 className="w-5 h-5 text-neon-violet" />
                    <h3 className="font-semibold text-text-primary">Source code</h3>
                  </div>
                  <a
                    href={lessonDetail.sourceCodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-indigo/10 text-neon-indigo border border-neon-indigo/30 hover:bg-neon-indigo/20 transition-colors text-sm font-medium"
                  >
                    <Github className="w-4 h-4" />
                    {noi('Xem source trên GitHub', 'View source on GitHub')}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <p className="text-xs text-text-muted mt-2 break-all">
                    {lessonDetail.sourceCodeUrl}
                  </p>
                </div>
              )}

              {/* Documents — tài liệu đính kèm do admin upload.
                  Liên kết đi qua endpoint download của backend
                  (/api/v1/courses/documents/:id/download) để
                  tăng downloadCount và bảo vệ URL thật của file. */}
              {!xemThu && currentLesson.documents && currentLesson.documents.length > 0 && (
                <div className="bg-darkcard border border-darkborder/50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Download className="w-5 h-5 text-neon-violet" />
                    <h3 className="font-semibold text-text-primary">{noi('Tài liệu đính kèm', 'Attachments')}</h3>
                  </div>
                  <div className="space-y-2">
                    {currentLesson.documents.map(doc => {
                      // Use the proxied download URL so we get
                      // downloadCount tracking + auth. The
                      // backend will 302-redirect to the real
                      // file path under /uploads/.
                      const downloadHref = coursesApi.downloadDocumentUrl(doc.id);
                      const ext = (doc.fileType || doc.title.split('.').pop() || '').toLowerCase();
                      const emoji =
                        ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) ? '📦' :
                        ['pdf'].includes(ext) ? '📕' :
                        ['doc', 'docx'].includes(ext) ? '📘' :
                        ['xls', 'xlsx', 'csv'].includes(ext) ? '📗' :
                        ['ppt', 'pptx'].includes(ext) ? '📙' :
                        ['txt', 'md'].includes(ext) ? '📄' :
                        ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext) ? '🖼️' :
                        '📄';
                      const canPreview = previewKind(doc) !== null;
                      return (
                        <div key={doc.id} className="flex items-center gap-3 p-3 bg-darkbg rounded-xl hover:bg-darkbg/80 transition-colors group">
                          <a href={downloadHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-neon-indigo/10 flex items-center justify-center shrink-0 text-lg">
                              {emoji}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-text-primary group-hover:text-neon-violet transition-colors truncate">
                                {doc.title}
                              </p>
                              <p className="text-xs text-text-muted">
                                {formatBytes(doc.fileSizeBytes)} • {doc.downloadCount} {noi('lượt tải', doc.downloadCount === 1 ? 'download' : 'downloads')}
                              </p>
                            </div>
                          </a>
                          {canPreview && (
                            <button
                              type="button"
                              onClick={() => previewDocument(doc)}
                              disabled={previewingDocId === doc.id}
                              title={noi('Xem trực tiếp, không cần tải về', 'Preview without downloading')}
                              className="shrink-0 p-2 rounded-lg text-text-muted hover:text-neon-violet hover:bg-neon-violet/10 transition-colors disabled:opacity-50"
                            >
                              {previewingDocId === doc.id
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <Eye className="w-4 h-4" />}
                            </button>
                          )}
                          <a href={downloadHref} target="_blank" rel="noopener noreferrer" title={noi('Tải về', 'Download')}
                            className="shrink-0 p-2 rounded-lg text-text-muted hover:text-neon-indigo transition-colors">
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bài KHÔNG có video: ô góp ý nhanh ở đáy bài (bài có video thì nó nằm ngay dưới video, ở trên). */}
              {videoTracks.length === 0 && (
                <div className="mb-8">
                  <GopYNhanhBai
                    courseSlug={slug}
                    lessonId={currentLesson.id}
                    locale={locale}
                    daDangNhap={daDangNhap}
                    coVideo={false}
                    track={null}
                    layGiay={layGiayVideo}
                    tuaToi={tuaToiMoc}
                  />
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between pt-6 border-t border-darkborder/30">
                {prevLesson ? (
                  <button
                    onClick={() => selectLesson(prevLesson)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-darkcard border border-darkborder/50 rounded-xl text-text-primary hover:border-neon-violet/30 transition-colors text-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Lesson
                  </button>
                ) : <div />}
                {nextLesson && (
                  <button
                    onClick={() => selectLesson(nextLesson)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium rounded-xl hover:opacity-90 transition-opacity text-sm"
                  >
                    Next Lesson
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Play className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <p className="text-text-muted">Select a lesson to get started</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/** Bộ điều khiển player cho ô góp ý nhanh: đọc mốc hiện tại (giây, null = không đọc được) + tua tới mốc. */
type BoDieuKhienVideo = { layGiay: () => number | null; tua: (giay: number) => void };

// ─── YouTube player (IFrame API) ───────────────────────────────────────────
// Renders a lesson's YouTube video via the IFrame API instead of a bare
// <iframe> so we can (1) read the real duration on ready → fill in the
// "0 min" labels, and (2) fire onEnded on genuine completion. The player
// target is created imperatively inside a React-owned wrapper so YT's
// DOM replacement never collides with React reconciliation.
function LessonYouTubePlayer({
  videoId,
  title,
  dangKy,
  onDuration,
  onEnded,
}: {
  videoId: string;
  title: string;
  /** Góp ý nhanh: đăng ký đọc mốc / tua khi player sẵn sàng (trả về hàm huỷ đăng ký). */
  dangKy?: (h: BoDieuKhienVideo) => () => void;
  onDuration?: (seconds: number) => void;
  onEnded?: () => void;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<{ destroy?: () => void } | null>(null);
  const onDurationRef = useRef(onDuration);
  const onEndedRef = useRef(onEnded);
  const dangKyRef = useRef(dangKy);
  onDurationRef.current = onDuration;
  onEndedRef.current = onEnded;
  dangKyRef.current = dangKy;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    let cancelled = false;

    const target = document.createElement('div');
    const elId = `yt-lesson-${videoId}-${Math.floor(Math.random() * 1e9)}`;
    target.id = elId;
    target.className = 'w-full h-full';
    wrapper.appendChild(target);

    let huyDangKy: (() => void) | null = null;
    loadYouTubeAPI().then(() => {
      if (cancelled || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(elId, {
        videoId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onReady: (e: unknown) => {
            const p = (e as { target?: { getDuration?: () => number; getCurrentTime?: () => number; seekTo?: (s: number, allowSeekAhead: boolean) => void; playVideo?: () => void } })?.target;
            const d = p?.getDuration?.();
            if (d && d > 0) onDurationRef.current?.(d);
            // IFrame API cho đọc mốc (getCurrentTime) + tua (seekTo) ⇒ góp ý nhanh tự điền mốc cả ở track YT.
            if (p && !cancelled && dangKyRef.current) {
              huyDangKy = dangKyRef.current({
                layGiay: () => { const t = p.getCurrentTime?.(); return typeof t === 'number' && Number.isFinite(t) ? t : null; },
                tua: (giay) => { try { p.seekTo?.(giay, true); p.playVideo?.(); } catch { /* player đã huỷ */ } },
              });
            }
          },
          onStateChange: (e: unknown) => {
            if ((e as { data?: number })?.data === window.YT.PlayerState.ENDED) onEndedRef.current?.();
          },
        },
      }) as unknown as { destroy?: () => void };
    });

    return () => {
      cancelled = true;
      huyDangKy?.();
      try { playerRef.current?.destroy?.(); } catch { /* ignore */ }
      try { wrapper.innerHTML = ''; } catch { /* ignore */ }
    };
  }, [videoId]);

  return <div ref={wrapperRef} title={title} className="w-full h-full" />;
}

const TOC_DO = [0.5, 0.75, 0.85, 1, 1.25, 1.5, 1.75, 2];
const TOC_DO_KEY = 'ct-video-toc-do';

// ─── Custom video player for direct course videos ──────────────────────────
// Replaces the native <video controls> with the same dark translucent control
// bar used across the app: layered input-range scrubber, auto-hide overlay,
// fullscreen on container, keyboard shortcuts (Space/k, ←/→ ±5s).
// The key={videoKey} prop on the call site causes React to remount this
// component on lesson change, resetting all internal state automatically.

function CourseVideoPlayer({
  src,
  onEnded,
  startAt = 0,
  dangKy,
  onProgressTick,
  onDuration,
}: {
  src: string;
  onEnded?: () => void;
  startAt?: number;
  /** Góp ý nhanh: đăng ký đọc mốc / tua (trả về hàm huỷ đăng ký). */
  dangKy?: (h: BoDieuKhienVideo) => () => void;
  onProgressTick?: (seconds: number, force?: boolean) => void;
  onDuration?: (seconds: number) => void;
}) {
  const noi = useNoi();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const didSeekRef = useRef(false);
  const onProgressRef = useRef(onProgressTick);
  onProgressRef.current = onProgressTick;

  // Góp ý nhanh: mốc = currentTime của chính <video> này; tua trước khi có metadata ⇒ chờ loadedmetadata (và chặn
  // bước "tiếp tục từ chỗ đã xem" ghi đè mốc vừa tua).
  useEffect(() => {
    if (!dangKy) return;
    return dangKy({
      layGiay: () => { const v = videoRef.current; return v && Number.isFinite(v.currentTime) ? v.currentTime : null; },
      tua: (giay) => {
        const v = videoRef.current;
        if (!v) return;
        didSeekRef.current = true;
        const lam = () => {
          const t = Number.isFinite(v.duration) && v.duration > 0 ? Math.min(giay, Math.max(0, v.duration - 0.5)) : giay;
          v.currentTime = t;
          setCurrentTime(t);
          v.play().catch(() => {});
        };
        if (v.readyState >= 1) lam();
        else v.addEventListener('loadedmetadata', lam, { once: true });
      },
    });
  }, [dangKy]);

  // On unmount (lesson change / navigate away) flush the final position
  // so resume is accurate even if the 12s throttle hadn't fired yet.
  useEffect(() => {
    return () => {
      const v = videoRef.current;
      if (v && v.currentTime > 1) onProgressRef.current?.(v.currentTime, true);
    };
  }, []);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 17/11: chỉnh tốc độ (user: video nhanh, phải tua đi tua lại). Nhớ lựa chọn cho mọi bài, giữ qua lần mở sau.
  const [tocDo, setTocDo] = useState<number>(1);
  const [moTocDo, setMoTocDo] = useState(false);
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(TOC_DO_KEY));
      if (TOC_DO.includes(v) && v !== 1) { setTocDo(v); if (videoRef.current) videoRef.current.playbackRate = v; }
    } catch { /* bỏ qua */ }
  }, []);
  const datTocDo = (r: number) => {
    setTocDo(r);
    if (videoRef.current) videoRef.current.playbackRate = r;
    try { localStorage.setItem(TOC_DO_KEY, String(r)); } catch { /* bỏ qua */ }
  };
  const lui = (giay: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, v.currentTime - giay);
    setCurrentTime(v.currentTime);
    resetHideTimer();
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  useEffect(() => {
    // KH-03: không cho trình duyệt tự cuộn tới khung video — cuộn đó đẩy tên bài chui xuống dưới thanh trên.
    containerRef.current?.focus({ preventScroll: true });
  }, []);

  const resetHideTimer = () => {
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setShowControls(false);
    }, 2000);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); } else { v.pause(); }
    resetHideTimer();
  };

  const handlePause = () => {
    setPlaying(false);
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    // Flush position on pause so resume is precise even for a short watch.
    onProgressTick?.(videoRef.current?.currentTime ?? 0, true);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) { videoRef.current.volume = val; videoRef.current.muted = val === 0; }
    setMuted(val === 0);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); }
    else { el.requestFullscreen().catch(() => {}); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const v = videoRef.current;
    if (!v) return;
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      v.currentTime = Math.max(0, v.currentTime - 5);
      setCurrentTime(v.currentTime);
      resetHideTimer();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      v.currentTime = Math.min(duration, v.currentTime + 5);
      setCurrentTime(v.currentTime);
      resetHideTimer();
    } else if (e.key === '<' || e.key === '>') {
      // Shift+, / Shift+. như YouTube: chậm / nhanh một nấc
      e.preventDefault();
      const i = TOC_DO.indexOf(tocDo);
      const j = e.key === '<' ? Math.max(0, i - 1) : Math.min(TOC_DO.length - 1, i + 1);
      datTocDo(TOC_DO[j]);
      resetHideTimer();
    }
  };

  const fmt = (t: number) => {
    if (!t || isNaN(t)) return '0:00';
    return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative h-full w-full bg-black outline-none"
      onMouseMove={resetHideTimer}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => { if (playing) setShowControls(false); }}
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        className="h-full w-full cursor-pointer object-contain"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={handlePause}
        onTimeUpdate={() => {
          const t = videoRef.current?.currentTime ?? 0;
          setCurrentTime(t);
          onProgressTick?.(t);
        }}
        onLoadedMetadata={() => {
          const d = videoRef.current?.duration ?? 0;
          setDuration(d);
          if (videoRef.current) videoRef.current.playbackRate = tocDo;
          if (d > 0) onDuration?.(d);
          // Resume from the last saved position (only once, and never
          // so close to the end that it feels like nothing happened).
          if (!didSeekRef.current && startAt > 2 && startAt < d - 5 && videoRef.current) {
            videoRef.current.currentTime = startAt;
            setCurrentTime(startAt);
          }
          didSeekRef.current = true;
        }}
        onVolumeChange={() => {
          const v = videoRef.current;
          if (!v) return;
          setVolume(v.muted ? 0 : v.volume);
          setMuted(v.muted);
        }}
        onEnded={onEnded}
      />

      {/* Big play indicator when paused */}
      {!playing && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-black/40 p-5 backdrop-blur-sm">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-10"
            style={{
              background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
            }}
          >
            {/* Scrubber */}
            <div className="group/cscrub relative mb-3 w-full cursor-pointer py-2">
              <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/25">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-violet-500"
                  style={{ width: `${progress}%` }}
                />
                <div
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 scale-0 rounded-full bg-white shadow-md transition-transform duration-150 group-hover/cscrub:scale-100"
                  style={{ left: `calc(${progress}% - 7px)` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (videoRef.current) videoRef.current.currentTime = val;
                  setCurrentTime(val);
                  resetHideTimer();
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Seek"
              />
            </div>

            {/* Controls row */}
            <div className="flex items-center gap-3 text-white">
              {/* Play/Pause */}
              <button onClick={togglePlay} className="shrink-0 transition-opacity hover:opacity-75" aria-label={playing ? 'Pause' : 'Play'}>
                {playing ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                )}
              </button>

              {/* Time */}
              <span className="text-[13px] tabular-nums opacity-80">
                {fmt(currentTime)} / {fmt(duration)}
              </span>

              {/* Lùi 10 giây — nghe lại câu vừa rồi */}
              <button onClick={() => lui(10)} className="shrink-0 text-[12px] font-semibold transition-opacity hover:opacity-75" aria-label={noi('Lùi 10 giây', 'Back 10 seconds')} title={noi('Lùi 10 giây (←: 5 giây)', 'Back 10 seconds (←: 5 seconds)')}>
                ↺ 10s
              </button>

              <div className="flex-1" />

              {/* Tốc độ phát */}
              <div className="relative">
                <button
                  onClick={() => { setMoTocDo((x) => !x); resetHideTimer(); }}
                  className="rounded px-1.5 py-0.5 text-[13px] font-semibold tabular-nums ring-1 ring-white/30 transition-opacity hover:opacity-75"
                  aria-label={noi('Tốc độ phát', 'Playback speed')}
                  aria-expanded={moTocDo}
                  title={noi('Tốc độ phát (Shift + , / Shift + .)', 'Playback speed (Shift + , / Shift + .)')}
                >
                  {tocDo === 1 ? '1x' : `${tocDo}x`}
                </button>
                {moTocDo && (
                  <div className="absolute bottom-full right-0 mb-2 flex flex-col overflow-hidden rounded-md bg-black/90 py-1 text-[13px] ring-1 ring-white/20">
                    {TOC_DO.map((r) => (
                      <button
                        key={r}
                        onClick={() => { datTocDo(r); setMoTocDo(false); }}
                        className={`px-4 py-1 text-left tabular-nums hover:bg-white/10 ${r === tocDo ? 'text-violet-300' : ''}`}
                      >
                        {r === 1 ? noi('Bình thường', 'Normal') : `${r}x`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Volume */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.muted = !videoRef.current.muted;
                      setMuted(videoRef.current.muted);
                    }
                  }}
                  className="transition-opacity hover:opacity-75"
                  aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
                >
                  {muted || volume === 0 ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 cursor-pointer accent-violet-500"
                  aria-label="Volume"
                />
              </div>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="ml-1 transition-opacity hover:opacity-75" aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
                {isFullscreen ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M8 3v3a2 2 0 0 1-2 2H3" /><path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                    <path d="M3 16h3a2 2 0 0 1 2 2v3" /><path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                    <path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                  </svg>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
