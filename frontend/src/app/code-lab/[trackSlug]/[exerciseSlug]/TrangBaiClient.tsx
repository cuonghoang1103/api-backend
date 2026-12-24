'use client';

/**
 * Code Lab — trang làm MỘT bài, kiểu LeetCode (đợt 1 14/10/2026 · máy chấm thật đợt Academy 28/10/2026).
 *
 *   ≥1024px (web):  ┌ thanh mảnh: breadcrumb · 📺 bài giảng · Trước · 3/7 · Sau ─────────────────────┐
 *                   │ TRÁI (cuộn riêng)                    ┃ PHẢI                                  │
 *                   │ Đề · Gợi ý · Lỗi hay gặp · Lời giải  ┃ Code của bạn (Workspace đa tệp)       │
 *                   │ · Lượt nộp · AI (· Coach)            ┃ ▶ Chạy thử · ⬆ Nộp · Lưu              │
 *                   │ thẻ đề / "bản in" đề lớn             ┃ Kiểm mẫu | Kết quả (từng kiểm, điểm)  │
 *                   └───────────── kéo thanh ┃ để chỉnh độ rộng (nhớ theo máy) ─────────────────────┘
 *   <1024px:        hai tab "Đề | Code" dính trên, mỗi lúc một ngăn.
 *
 * MÁY CHẤM chạy TRONG TRÌNH DUYỆT (components/code-lab/cham): dom/react trong iframe sandbox, js/console/
 * module trong Worker, choice/order/table thuần JS. Chạy thử = kiểm mẫu (có sẵn trong payload); Nộp =
 * bộ kiểm đủ (`GET /exercises/:id/tests`) ⇒ `POST /exercises/:id/submissions` (đạt 100% ⇒ Đã giải).
 * Đề không có máy chấm (Java/SQL/Bash chờ máy chấm máy chủ, hoặc bài tự đánh dấu) giữ nút cũ.
 *
 * Cột trái/phải giữ lớp `cl-ex-trai` / `cl-ex-phai` trong `cl-ex-luoi`: app desktop dựng 2 cột bằng
 * container query riêng (desktop/…/codelab-desk.css); luật 2 cột + thanh kéo của WEB (code-lab.css) loại
 * trừ khung app `.ct-cl-khung`.
 *
 * `?bai=<slug bài học>&khoa=<slug khoá>`: Trước/Sau chạy trong bộ luyện của bài học (endpoint bộ luyện);
 * không có `bai` ⇒ trong module của đề. `?ref=&reflabel=` giữ nút quay về bài học.
 *
 * `banDau` (24/12/2026): đề công khai do `page.tsx` tải ở máy chủ cho khách ⇒ HTML có sẵn tiêu đề, đề bài, ví dụ, bài
 * trước/sau. Cột phải (soạn mã, chấm) chỉ dựng sau khi trình duyệt tải bản đủ (`sanSang`) — như trước. Không có `banDau`
 * (đã đăng nhập, app desktop, backend lỗi tạm) ⇒ trang tự tải hết như cũ.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { dien } from '@/components/cuongmini/giacQuan';
import Link from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft, Loader2, CheckCircle2, Save, Play, ChevronLeft, ChevronRight, FileText, KeyRound, Sparkles,
  GraduationCap, Code2, X, Terminal, Lightbulb, Bug, History, Upload, MonitorPlay, ListChecks, Youtube, Lock, Square,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { codeLabApi } from '@/lib/code-lab-api';
import type { CodeExercise, CodeBlock, CodeSubmission } from '@/types/code-lab';
import { useAuthStore } from '@/store/authStore';
import { hoiVeTrang, useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { cauHoiVeBuoc } from '@/lib/nguCanhTrang';
import { pickLang } from '@/lib/utils';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { carryQS, duongDangNhap, layBoLuyenTapUi, type SolutionFlags } from '@/lib/codelabUi';
import { deCungBaiHoc, type BanDauBai, type DeCongKhai, type DeKe } from '@/lib/codelabCongKhai';
import { duongBaiHoc, duongMucLuc, soChuongCuaModule, soChuongTuSlug, tenBoSo } from '@/lib/codelabToc';
import { CourseBackLink } from '@/components/code-lab/CourseBackLink';
import { Workspace, flavorFor } from '@/components/code-lab/Workspace';
import { AiExplain } from '@/components/code-lab/AiExplain';
import { CoachPanel } from '@/components/code-lab/CoachPanel';
import { ProblemCard } from '@/components/code-lab/ProblemCard';
import { ChuCoMa } from '@/components/code-lab/ChuCoMa';
import { SolutionPanel } from '@/components/code-lab/SolutionPanel';
import { BanIn, laDeLon } from '@/components/code-lab/BanIn';
import { TomTatLuotNop, dinhDangMs } from '@/components/code-lab/LuotNopTomTat';
import { TestPanel, CHAM_RONG, type TrangThaiCham } from '@/components/code-lab/TestPanel';
import { TraLoiTinh } from '@/components/code-lab/TraLoiTinh';
import { KhungAnToan } from '@/components/code-lab/KhungAnToan';
import { chayJs } from '@/components/code-lab/chayJs';
import {
  chamBai, chamDuoc, chapNhan, moTruocTs, moTruocPython, dungPython, theoDoiPython, type TrangThaiPython, coDaNgon, tinhDiem, LOAI_MAY_CHU, LOAI_TINH, TEN_LOAI,
  type KetQuaKiem, type NgonLam, type TestsJson,
} from '@/components/code-lab/cham';
import { bienDichReact, dungTrangDom, dungTrangReact } from '@/components/code-lab/cham/chamKhung';
import { docKieu } from '@/components/code-lab/cham/daNgon.mjs';
import { TEN_NGON, laTepCua, ngonCuaLuot, tepCuaLuot, filesSauKhiNap, seMatBanNhap } from '@/components/code-lab/luotNop';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

/** Đề đa ngôn ngữ (07/12/2026): mọi tệp ở chung `files` (lưu/nộp một lần), editor chỉ hiện tệp của ngôn ngữ đang chọn — `laTepCua` (luotNop.ts). */
const TEP_KHOI_DAU: Record<Exclude<NgonLam, 'javascript'>, string> = { java: 'Solution.java', python: 'solution.py' };
const KHOA_NGON = 'codelab.ngon';

function defaultFileName(ex: { language: string; track?: { slug?: string } | null }): string {
  return flavorFor(ex.track?.slug ?? '', ex.language).defaultFile;
}

type LeftTab = 'de' | 'goiy' | 'loi' | 'giai' | 'nop' | 'ai' | 'coach';
type Sibling = DeKe;

const KHOA_TY_LE = 'codelab.tyLeCot';
/** Trước khi vẽ (điều hướng trong app không nháy ngôn ngữ/bề rộng); trên máy chủ không có layout nên dùng useEffect cho êm. */
const useTruocKhiVe = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Đáp án mặc định của câu "sắp xếp": thứ tự đang hiện (không kéo gì = chấp nhận thứ tự đó). */
function traLoiKhoiDau(tj: TestsJson | null | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (tj?.loai !== 'order' || !Array.isArray(tj.cauHoi)) return out;
  for (const c of tj.cauHoi as Array<{ ma: string; muc?: Array<{ ma: string }> }>) out[String(c.ma)] = (c.muc ?? []).map((m) => String(m.ma));
  return out;
}

export default function ExerciseDetailPage({ banDau = null }: { banDau?: BanDauBai | null }) {
  const params = useParams<{ trackSlug: string; exerciseSlug: string }>();
  const searchParams = useSearchParams();
  const qs = carryQS(searchParams);
  const bai = searchParams.get('bai') || '';
  const khoa = searchParams.get('khoa') || '';
  const reflabel = searchParams.get('reflabel') || '';
  const pathname = usePathname();
  const router = useRouter();
  const isAuthed = useAuthStore((s) => s.isAuthenticated);
  const isLab211 = params.trackSlug === 'lab211';

  const [ex, setEx] = useState<CodeExercise | null>(banDau?.de ?? null);
  const [loading, setLoading] = useState(!banDau);
  // Đã có bản ĐỦ của đề (mã khởi đầu, bộ kiểm, gợi ý) từ trình duyệt; bản máy chủ chỉ có phần đọc.
  const [sanSang, setSanSang] = useState(false);
  const [loiTai, setLoiTai] = useState(false);
  const [daChay, setDaChay] = useState(false); // đã qua hydrate
  const [siblings, setSiblings] = useState<Sibling[]>(bai ? [] : (banDau?.anhEm ?? []));
  const [boCaChuong, setBoCaChuong] = useState(false);

  const [files, setFiles] = useState<CodeBlock[]>([]);
  const [status, setStatus] = useState<'IN_PROGRESS' | 'SOLVED' | null>(null);
  const [saving, setSaving] = useState(false);
  const [lang, setLang] = useState<'en' | 'vi'>('en');

  const [leftTab, setLeftTab] = useState<LeftTab>('de');
  const [visited, setVisited] = useState<Record<LeftTab, boolean>>({ de: true, goiy: false, loi: false, giai: false, nop: false, ai: false, coach: false });
  const [solutionShown, setSolutionShown] = useState(false);
  const [pane, setPane] = useState<'de' | 'code'>('de');
  const [goiYMo, setGoiYMo] = useState(0);

  // máy chấm
  const [cham, setCham] = useState<TrangThaiCham>(CHAM_RONG);
  const [traLoi, setTraLoi] = useState<Record<string, unknown>>({});
  const [luotNop, setLuotNop] = useState<CodeSubmission[] | null>(null);
  const [xemTruoc, setXemTruoc] = useState<string | null>(null);
  const [runOut, setRunOut] = useState<string | null>(null);
  // đề đa ngôn ngữ (07/12/2026): ngôn ngữ đang làm — nhớ theo máy
  const [ngon, setNgon] = useState<NgonLam>('javascript');

  // bố cục web ≥1024px
  const gridRef = useRef<HTMLDivElement>(null);
  const [wsH, setWsH] = useState<number | null>(null);
  const [isWide, setIsWide] = useState(false);
  const [inDesk, setInDesk] = useState(false);
  const [tyLe, setTyLe] = useState(46);

  useTruocKhiVe(() => {
    setDaChay(true);
    try {
      const saved = window.localStorage.getItem('codelab.lessonLang');
      if (saved === 'vi' || saved === 'en') setLang(saved);
      const t = Number(window.localStorage.getItem(KHOA_TY_LE));
      if (t >= 25 && t <= 75) setTyLe(t);
      const n = window.localStorage.getItem(KHOA_NGON);
      if (n === 'java' || n === 'python' || n === 'javascript') setNgon(n);
    } catch { /* storage bị chặn — giữ mặc định */ }
  }, []);

  const pickLangUi = (next: 'en' | 'vi') => {
    setLang(next);
    try { window.localStorage.setItem('codelab.lessonLang', next); } catch { /* ignore */ }
  };

  useEffect(() => {
    (async () => {
      // Đang hiện đúng đề này rồi (bản máy chủ) ⇒ tải lặng; hỏng thì giữ đề, cột phải mời tải lại.
      if (ex?.slug !== params.exerciseSlug) { setLoading(true); setSanSang(false); }
      setLoiTai(false);
      try {
        const res = await codeLabApi.getExercise(params.exerciseSlug);
        const data = res.data.data;
        setEx(data);
        // Đề tiếng Việt gốc (problemHtmlVi rỗng, problemHtml là VI) vẫn đọc bằng nút EN mặc định — không sao.
        const starterFiles: CodeBlock[] = (data.starterCodeJson ?? []).length
          ? data.starterCodeJson!.map((b) => ({ ...b }))
          : [{ name: defaultFileName(data), language: data.language, code: '' }];
        let seed: CodeBlock[] = starterFiles;
        setTraLoi(traLoiKhoiDau(data.testsJson));
        if (isAuthed) {
          try {
            const p = await codeLabApi.myProgress(data.trackId);
            const mine = (p.data.data || []).find((it) => it.exerciseId === data.id);
            if (mine) {
              setStatus(mine.status);
              if (mine.savedCode?.length) {
                seed = mine.savedCode.map((b, i) => ({
                  ...b,
                  name: b.name && b.name !== 'Solution' ? b.name : (starterFiles[i]?.name ?? defaultFileName(data)),
                }));
              }
            }
          } catch { /* ignore */ }
        }
        setFiles(seed);
        setSanSang(true);
      } catch { setLoiTai(true); setEx((cu) => (cu?.slug === params.exerciseSlug ? cu : null)); } finally { setLoading(false); }
    })();
    setStatus(null);
    setSolutionShown(false);
    setLeftTab('de');
    setVisited({ de: true, goiy: false, loi: false, giai: false, nop: false, ai: false, coach: false });
    setRunOut(null);
    setPane('de');
    setCham(CHAM_RONG);
    setLuotNop(null);
    setXemTruoc(null);
    setGoiYMo(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.exerciseSlug, isAuthed]);

  // Bộ đề cho Trước/Sau
  const nhomSlug = bai || ex?.module?.slug || '';
  useEffect(() => {
    if (!nhomSlug || (!bai && banDau?.anhEm.length)) return; // máy chủ đã đưa sẵn bộ trước/sau
    let alive = true;
    setBoCaChuong(false);
    const theoTrack = () => codeLabApi.getTrack(params.trackSlug)
      .then((res) => {
        if (!alive) return;
        setSiblings(deCungBaiHoc(res.data.data, nhomSlug));
      })
      .catch(() => { if (alive) setSiblings([]); });
    if (bai && khoa) {
      layBoLuyenTapUi(khoa, bai)
        .then((bo) => {
          if (!alive) return;
          if (!bo.items.length) { void theoTrack(); return; }
          setBoCaChuong(bo.scope === 'chapter');
          setSiblings(bo.items.map((it, i) => ({ slug: it.slug, title: it.title, difficulty: it.difficulty, sortOrder: i })));
        })
        .catch(() => { if (alive) void theoTrack(); });
    } else {
      void theoTrack();
    }
    return () => { alive = false; };
  }, [params.trackSlug, nhomSlug, bai, khoa, banDau]);

  const nav = useMemo(() => {
    const idx = siblings.findIndex((s) => s.slug === params.exerciseSlug);
    if (idx < 0) return { idx, total: siblings.length, prev: null, next: null };
    return { idx, total: siblings.length, prev: idx > 0 ? siblings[idx - 1] : null, next: idx < siblings.length - 1 ? siblings[idx + 1] : null };
  }, [siblings, params.exerciseSlug]);

  // ─── loại chấm ───
  const tj = ex?.testsJson ?? null;
  const loai = ex?.gradeKind ?? tj?.loai ?? null;
  const coMayCham = !!tj && chamDuoc(loai) && (tj.soKiem ?? (tj.kiem?.length ?? 0)) > 0;
  const laTinh = !!loai && LOAI_TINH.has(loai);
  const choMayChu = !!loai && LOAI_MAY_CHU.has(loai);
  // ─── đề đa ngôn ngữ (07/12/2026): JS + Python chấm trong trình duyệt, Java ở máy chấm máy nhà ───
  const ngonMayChu = sanSang ? null : (ex as DeCongKhai | null)?.ngonLam;
  const ngonCo = useMemo<NgonLam[]>(() => {
    if (ngonMayChu) return ngonMayChu.length ? ['javascript', ...ngonMayChu] : [];
    if (!tj || !coMayCham) return [];
    const khac = (['java', 'python'] as const).filter((n) => coDaNgon(tj, n));
    return khac.length ? ['javascript', ...khac] : [];
  }, [tj, coMayCham, ngonMayChu]);
  const ngonDung: NgonLam = ngonCo.includes(ngon) ? ngon : 'javascript';
  const daNgonDe = (tj?.daNgon ?? null) as { kieu?: string; ham?: string; khoiDau?: Record<string, string> } | null;
  const tenThamSo = useMemo(() => {
    try { return daNgonDe?.kieu && daNgonDe.ham ? docKieu(daNgonDe.kieu, daNgonDe.ham).vao.map((v) => v.ten) : []; } catch { return []; }
  }, [daNgonDe]);
  const filesHien = useMemo(() => (ngonCo.length ? files.filter(laTepCua(ngonDung)) : files), [files, ngonCo.length, ngonDung]);
  const tepMap = useMemo(() => Object.fromEntries(filesHien.map((f) => [f.name, f.code])), [filesHien]);
  // chọn Java/Python lần đầu ⇒ thêm tệp khởi đầu sinh từ `kieu` của đề (code JS + các ngôn ngữ khác vẫn giữ nguyên)
  useEffect(() => {
    if (ngonDung === 'javascript' || !daNgonDe?.khoiDau) return;
    const ma = daNgonDe.khoiDau[ngonDung];
    if (typeof ma !== 'string') return;
    setFiles((ds) => (ds.some(laTepCua(ngonDung)) ? ds : [...ds, { name: TEP_KHOI_DAU[ngonDung], language: ngonDung, code: ma }]));
  }, [ngonDung, daNgonDe, files.length]);
  useEffect(() => { if (ngonDung === 'python') moTruocPython(); }, [ngonDung]);
  const chonNgon = (n: NgonLam) => {
    setNgon(n);
    setCham(CHAM_RONG);
    try { window.localStorage.setItem(KHOA_NGON, n); } catch { /* ignore */ }
  };
  // ts (01/11/2026): mở trước trình biên dịch TypeScript 6.0.3 (tự lưu ở /vendor/, ~2 MB nén) ngay khi trang MỘT đề `ts` mở,
  // để lần Chạy đầu không phải đợi tải — trang đề loại khác không bao giờ tải nó.
  useEffect(() => { if (sanSang && loai === 'ts' && coMayCham) moTruocTs(); }, [sanSang, loai, coMayCham]);
  // py (23/12/2026): bài Python thuần ⇒ mở trước Pyodide như trên
  useEffect(() => { if (sanSang && loai === 'py' && coMayCham) moTruocPython(Array.isArray(tj?.goi) ? tj.goi.map(String) : []); }, [sanSang, loai, coMayCham, tj]);
  const dungPy = loai === 'py' || ngonDung === 'python';
  const [ttPy, setTtPy] = useState<TrangThaiPython>('chua');
  useEffect(() => (dungPy ? theoDoiPython(setTtPy) : undefined), [dungPy]);

  // "Chạy" console cũ cho bài JS không có bộ kiểm
  const jsFile = useMemo(
    () => files.find((f) => /\.(m?js|ts)$/i.test(f.name) || ['javascript', 'js', 'typescript', 'ts'].includes((f.language || '').toLowerCase())),
    [files],
  );
  // đề 'manual' chạy trên MÁY người học (Testing: PostgreSQL/Playwright/HTTP thật — `tj.chayTaiMay`): chạy tệp test như JS
  // thường trong trang chỉ ra lỗi vô nghĩa ⇒ không hiện nút Run (JS); đề nói rõ lệnh chạy ở máy + tự đánh dấu.
  const chayConsole = !coMayCham && !!jsFile && !(tj?.loai === 'manual' && !!tj.chayTaiMay);
  const runJs = useCallback(async () => {
    setRunOut('Đang chạy…');
    setRunOut(await chayJs(jsFile?.code ?? ''));
  }, [jsFile]);

  /** Java (07/12/2026): chấm ở máy chấm máy nhà qua backend — cần đăng nhập; 'nop' được máy chủ lưu luôn. */
  const chamJava = useCallback(async (cheDo: 'chay' | 'nop') => {
    if (!ex || !tj || cham.dang) return;
    setPane('code');
    if (!isAuthed) { setCham({ ...CHAM_RONG, loi: 'Đăng nhập để chấm Java — code Java chạy trên máy chấm máy chủ (JavaScript/Python chấm ngay trong trình duyệt).' }); return; }
    setCham({ ...CHAM_RONG, dang: cheDo });
    const t0 = performance.now();
    try {
      const res = await codeLabApi.chamMayChu(ex.id, { ngon: 'java', code: files, cheDo });
      const d = res.data.data;
      const moTaCua = new Map((tj.kiem ?? []).map((k, idx) => [typeof k.i === 'number' ? k.i : idx, k.moTa]));
      const ketQua: KetQuaKiem[] = d.ketQua.map((k) => ({ ...k, moTa: moTaCua.get(k.i) ?? k.moTa }));
      const dat = ketQua.filter((k) => k.dat).length;
      setCham({
        ...CHAM_RONG, cheDo, ketQua, diem: d.diem, dat, tong: ketQua.length, ms: Math.round(performance.now() - t0),
        daLuu: cheDo === 'nop' ? !!d.luu : null, bienDich: d.bienDich.ok ? null : (d.bienDich.loi || 'Lỗi biên dịch'),
      });
      if (d.luu) {
        setStatus(d.luu.status);
        if (d.luu.submission.accepted) { dien('coVu'); toast.success('Accepted — bài đã được tính là ĐÃ GIẢI 🎉'); }
        setLuotNop((ds) => (ds ? [d.luu!.submission, ...ds] : ds));
      }
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCham({ ...CHAM_RONG, loi: msg || (e instanceof Error ? e.message : String(e)) });
    }
  }, [ex, tj, cham.dang, isAuthed, files]);

  /** Đếm kiểm đã chấm xong để hiện "12/37" trong lúc chờ (onTung của máy chấm). */
  const demTienDo = useCallback(() => {
    setCham((c) => (c.dang && c.tienDo ? { ...c, tienDo: { ...c.tienDo, xong: c.tienDo.xong + 1 } } : c));
  }, []);

  const chayThu = useCallback(async () => {
    if (!ex || !tj || cham.dang || laTinh) return; // trắc nghiệm/bảng: chỉ có Nộp
    if (ngonDung === 'java') { void chamJava('chay'); return; }
    const tongMau = Array.isArray(tj.kiem) ? tj.kiem.length : 0;
    setCham({ ...CHAM_RONG, dang: 'chay', tienDo: { xong: 0, tong: tongMau } });
    setPane('code');
    try {
      const r = await chamBai({ exerciseId: ex.id, tj, files: tepMap, ngon: ngonDung, onTung: demTienDo });
      setCham({ ...CHAM_RONG, cheDo: 'chay', ketQua: r.ketQua, diem: r.diem, dat: r.dat, tong: r.tong, ms: r.ms, loiNap: r.loiNap });
    } catch (e) {
      setCham({ ...CHAM_RONG, loi: e instanceof Error ? e.message : String(e) });
    }
  }, [ex, tj, tepMap, cham.dang, laTinh, ngonDung, chamJava, demTienDo]);

  const nop = useCallback(async () => {
    if (!ex || !tj || cham.dang) return;
    if (ngonDung === 'java') { void chamJava('nop'); return; }
    setCham({ ...CHAM_RONG, dang: 'nop' });
    setPane('code');
    const t0 = performance.now();
    try {
      let tjDu: TestsJson = tj;
      if (!laTinh) {
        const r = await codeLabApi.getSubmitTests(ex.id);
        tjDu = r.data.data.testsJson;
      }
      if (Array.isArray(tjDu.kiem)) setCham((c) => ({ ...c, tienDo: { xong: 0, tong: tjDu.kiem!.length } }));
      const r = await chamBai({ exerciseId: ex.id, tj: tjDu, files: tepMap, traLoi, ngon: ngonDung, onTung: demTienDo });
      const ms = Math.round(performance.now() - t0);
      if (!isAuthed) {
        setCham({ ...CHAM_RONG, cheDo: 'nop', ketQua: r.ketQua, diem: r.diem, dat: r.dat, tong: r.tong, ms, daLuu: false, loiNap: r.loiNap });
        return;
      }
      try {
        const res = await codeLabApi.submit(ex.id, laTinh
          ? { answers: traLoi, ms }
          : { code: files, results: r.ketQua.map((k) => ({ dat: k.dat && !k.boQua, thay: k.thay, ms: k.ms })), ms, ...(ngonDung === 'python' ? { ngon: 'python' as const } : {}) });
        const d = res.data.data;
        // loại tĩnh: kết quả của MÁY CHỦ là chuẩn
        const ketQua = laTinh ? d.ketQua.map((k) => ({ ...k })) : r.ketQua;
        const dat = ketQua.filter((k) => k.dat).length;
        setCham({ ...CHAM_RONG, cheDo: 'nop', ketQua, diem: d.diem ?? tinhDiem(tjDu, ketQua), dat, tong: ketQua.length, ms, daLuu: true, loiNap: laTinh ? null : r.loiNap });
        setStatus(d.status);
        if (d.submission.accepted) { dien('coVu'); toast.success('Accepted — bài đã được tính là ĐÃ GIẢI 🎉'); }
        setLuotNop((ds) => (ds ? [d.submission, ...ds] : ds));
      } catch (e) {
        const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
        setCham({ ...CHAM_RONG, cheDo: 'nop', ketQua: r.ketQua, diem: r.diem, dat: r.dat, tong: r.tong, ms, loiNap: r.loiNap, loi: msg ? `Không lưu được lượt nộp: ${msg}` : 'Không lưu được lượt nộp (mạng?). Kết quả chấm vẫn ở dưới.' });
      }
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCham({ ...CHAM_RONG, loi: msg || (e instanceof Error ? e.message : String(e)) });
    }
  }, [ex, tj, tepMap, traLoi, files, isAuthed, laTinh, cham.dang, ngonDung, chamJava, demTienDo]);

  const moXemTruoc = useCallback(async () => {
    if (!ex || !tj) return;
    try {
      const cfg = { id: 'xem', kiem: [] as unknown[], truoc: [], choToiDa: 0, khoCucBo: null, fetchGia: tj.fetchGia ?? null, url: tj.url ?? null, jsonServer: tj.jsonServer ?? null, files: tepMap } as Record<string, unknown>;
      if (tj.loai === 'react') {
        const r = await bienDichReact(tepMap);
        if ('loi' in r) { toast.error(r.loi); return; }
        cfg.maDich = r.maDich;
        cfg.react = { tepChinh: tj.tepChinh ?? null, renderTu: tj.renderTu ?? (tj.tepChinh ? null : 'src/App.js') };
        setXemTruoc(dungTrangReact(tj, tepMap, cfg));
      } else {
        setXemTruoc(dungTrangDom({ ...tj, chayScript: true }, tepMap, cfg));
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Không dựng được trang xem trước'); }
  }, [ex, tj, tepMap]);

  // Lượt nộp: tải khi mở tab
  useEffect(() => {
    if (!ex || !isAuthed || leftTab !== 'nop' || luotNop) return;
    codeLabApi.mySubmissions(ex.id).then((r) => setLuotNop(r.data.data)).catch(() => setLuotNop([]));
  }, [ex, isAuthed, leftTab, luotNop]);

  // Đo khung (web ≥1024px). Trong app desktop bố cục do codelab-desk.css lo.
  useEffect(() => {
    if (loading || !ex) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = gridRef.current;
        if (!el) return;
        const desk = !!el.closest('.ct-cl-khung');
        setInDesk(desk);
        setIsWide(mq.matches);
        if (!desk && mq.matches) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          setWsH(Math.max(480, Math.round(window.innerHeight - top - 12)));
        }
      });
    };
    measure();
    window.addEventListener('resize', measure);
    mq.addEventListener?.('change', measure);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); mq.removeEventListener?.('change', measure); };
  }, [loading, ex]);

  // Kéo thanh giữa hai cột
  const keoCot = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    if (!grid) return;
    e.preventDefault();
    const r = grid.getBoundingClientRect();
    let cuoi = tyLe;
    const move = (ev: PointerEvent) => {
      cuoi = Math.min(72, Math.max(28, ((ev.clientX - r.left) / r.width) * 100));
      setTyLe(cuoi);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      try { window.localStorage.setItem(KHOA_TY_LE, String(Math.round(cuoi))); } catch { /* ignore */ }
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }, [tyLe]);

  const coThanhKiem = coMayCham && !laTinh;
  // Khung kiểm thử thấp khi chưa chạy (đủ thấy vài kiểm mẫu), cao hơn khi có kết quả — editor nhường chỗ.
  const tpH = coThanhKiem ? (cham.ketQua || cham.dang || cham.loi ? 360 : 196) : 0;
  const rightChrome = 150 + tpH + (runOut != null ? 178 : 0) + (choMayChu ? 40 : 0) + (ngonDung !== 'javascript' ? 64 : 0);
  const editorHeight = inDesk ? 440 : isWide && wsH ? Math.min(1400, Math.max(200, wsH - rightChrome)) : 340;

  const save = async (markSolved = false) => {
    if (!ex) return;
    if (!isAuthed) { toast.error('Đăng nhập để lưu bài làm.'); return; }
    setSaving(true);
    try {
      const res = await codeLabApi.saveProgress(ex.id, { status: markSolved ? 'SOLVED' : 'IN_PROGRESS', savedCode: files });
      setStatus(res.data.data.status);
      toast.success(markSolved ? 'Đã đánh dấu là đã giải 🎉' : 'Đã lưu');
    } catch (e) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Không lưu được.');
    } finally { setSaving(false); }
  };

  const openTab = (t: LeftTab) => {
    setLeftTab(t);
    setVisited((v) => (v[t] ? v : { ...v, [t]: true }));
  };

  /*
   * NGỮ CẢNH cho CuongMini (21/12/2026, CUONGMINITRANG2112): đề (chữ, bỏ thẻ HTML), ngôn ngữ, code người học đang viết
   * (đúng các tệp editor đang hiện), kết quả Chạy thử / Nộp / lỗi biên dịch gần nhất. KHÔNG gửi lời giải mẫu.
   * Phải nằm TRÊN các `return` sớm bên dưới (luật hook).
   */
  useNguCanhTrang(ex ? (() => {
    const boThe = (h?: string | null) => (h ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|li|div|h\d|pre|tr)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
    const de = boThe(lang === 'vi' && ex.problemHtmlVi ? ex.problemHtmlVi : ex.problemHtml);
    const vd = (ex.examplesJson ?? []).slice(0, 3).map((e, k) => `Ví dụ ${k + 1}: vào ${e.input} ⇒ ra ${e.output}`).join('\n');
    const kq: string[] = [];
    if (cham.bienDich) kq.push(`Lỗi biên dịch: ${cham.bienDich}`);
    if (cham.loi) kq.push(`Lỗi: ${cham.loi}`);
    if (cham.ketQua && !cham.dang) {
      kq.push(`${cham.cheDo === 'nop' ? 'Nộp' : 'Chạy thử'}: đạt ${cham.dat}/${cham.tong}`);
      for (const k of cham.ketQua.filter((x) => !x.dat && !x.boQua).slice(0, 6)) {
        kq.push(`✗ ${typeof k.moTa === 'string' ? k.moTa : `kiểm ${k.i + 1}`}${k.thay ? ` — nhận: ${k.thay}` : ''}${k.mong ? ` — mong đợi: ${k.mong}` : ''}`);
      }
    }
    if (runOut && runOut !== 'Đang chạy…') kq.push(`Console (Chạy): ${runOut}`);
    return {
      loai: 'code-lab' as const,
      tieuDe: `Code Lab · ${pickLang(ex.title, lang)}`,
      muc: ['Code Lab', ex.track?.name ?? '', ex.module?.name ? pickLang(ex.module.name, lang) : ''].filter(Boolean),
      buoc: `Đề: ${pickLang(ex.title, lang)} · độ khó ${ex.difficulty} · ngôn ngữ đang làm: ${ngonCo.length ? ngonDung : ex.language}${status === 'SOLVED' ? ' · đã giải' : ''}${solutionShown ? ' · đã mở lời giải' : ' · chưa mở lời giải'}`,
      noiDung: [de, ex.inputSpec ? `Input: ${ex.inputSpec}` : '', ex.outputSpec ? `Output: ${ex.outputSpec}` : '', ex.constraints ? `Ràng buộc: ${ex.constraints}` : '', vd].filter(Boolean).join('\n'),
      code: filesHien.length ? { ngonNgu: ngonCo.length ? ngonDung : ex.language, ma: filesHien.map((f) => (filesHien.length > 1 ? `// ── ${f.name}\n` : '') + f.code).join('\n\n') } : undefined,
      ketQua: kq.join('\n') || undefined,
      ngonNguTrang: lang,
    };
  })() : null);

  // ─── Mọi hook ở TRÊN dòng này (build không chạy lint — bài học #310) ───
  if (loading) return <div className="flex justify-center py-24"><Loader2 className="animate-spin" style={{ color: 'var(--text-muted)' }} /></div>;
  if (!ex) return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center" style={{ color: 'var(--text-muted)' }}>
      Không tìm thấy bài tập. <Link href="/code-lab" className="underline">Về Code Lab</Link>
    </div>
  );

  const solution = ex.solutionCodeJson || [];
  const flags = ex as CodeExercise & SolutionFlags;
  const hasSolution = flags.hasSolution ?? (solution.length > 0 || !!ex.solutionExplanationHtml);
  const qsNow = searchParams.toString();
  const loginHref = duongDangNhap(`${pathname}${qsNow ? `?${qsNow}` : ''}`);
  const trackAccent = ex.track?.color || 'var(--accent-color)';
  const orderLabel = nav.idx >= 0 && nav.total > 0 ? `Đề ${nav.idx + 1}/${nav.total} của bài học` : null;
  const trackSlugNow = params.trackSlug as string;
  const soChuong = boCaChuong ? soChuongTuSlug(bai) : (ex.module ? soChuongCuaModule(ex.module, trackSlugNow) : null);
  const tenBaiHoc = boCaChuong
    ? (reflabel || (soChuong != null ? `Cả chương ${soChuong}` : 'Cả chương'))
    : (ex.module?.name ? tenBoSo(pickLang(ex.module.name, lang)) : (reflabel || ex.track?.name || 'Bài học'));
  const duongBaiHocNay = bai || !ex.module
    ? `/code-lab/${trackSlugNow}${qs}`
    : duongBaiHoc(trackSlugNow, ex.module.slug, { ref: searchParams.get('ref'), reflabel });
  const deLon = laDeLon(ex);
  const hints = (ex.hintsJson || []).map((h) => pickLang(h, lang)).filter(Boolean);
  const loiHay = ex.mistakesJson || [];
  // Bản máy chủ chỉ có SỐ gợi ý / lỗi hay gặp ⇒ các tab hiện đúng ngay từ đầu, nội dung tới cùng bản đủ.
  const soGoiY = sanSang ? hints.length : ((ex as DeCongKhai).soGoiY ?? 0);
  const soLoiHay = sanSang ? loiHay.length : ((ex as DeCongKhai).soLoiHay ?? 0);
  const video = ex.videoRef?.courseSlug && ex.videoRef?.lessonSlug
    ? `/courses/${ex.videoRef.courseSlug}/learn?lessonSlug=${encodeURIComponent(ex.videoRef.lessonSlug)}${ex.videoRef.giay ? `&t=${ex.videoRef.giay}` : ''}`
    : null;
  const daGiai = status === 'SOLVED';
  // mutation (01/11/2026): đạt = test xanh với code đúng + diệt ≥ ngưỡng đột biến (chapNhan); loại khác: mọi kiểm đạt
  const daDat = cham.cheDo === 'nop' && !!cham.ketQua && cham.tong > 0 && chapNhan(tj, cham.ketQua);

  /**
   * Nạp code của một lượt nộp (mục 69, 21/12/2026). Đề đa ngôn ngữ: mở đúng tab ngôn ngữ của lượt, CHỈ thay tệp của
   * ngôn ngữ đó (nháp ngôn ngữ khác giữ nguyên), hỏi trước khi ghi đè bản đang soạn và cho Hoàn tác trong toast.
   */
  const napLuot = (s: CodeSubmission) => {
    const tep = tepCuaLuot(s.code);
    if (!tep.length) return;
    const n = ngonCo.length ? ngonCuaLuot(s) : null;
    const sau = filesSauKhiNap(files, tep, n);
    const maKhoiDau = n && n !== 'javascript' ? daNgonDe?.khoiDau?.[n] : undefined;
    const khoiDau: CodeBlock[] = !n || n === 'javascript'
      ? (ex.starterCodeJson ?? []).filter(n ? laTepCua('javascript') : () => true)
      : typeof maKhoiDau === 'string' ? [{ name: TEP_KHOI_DAU[n], language: n, code: maKhoiDau }] : [];
    const luc = new Date(s.createdAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
    const tenN = n ? ` (${TEN_NGON[n]})` : '';
    if (seMatBanNhap(files, sau, n, khoiDau)
      && !window.confirm(`Nạp code lượt ${luc}${tenN} sẽ THAY bản đang soạn${n ? ` của ${TEN_NGON[n]}` : ''} trong editor (chưa lưu thì sẽ mất — có nút Hoàn tác ngay sau khi nạp). Tiếp tục?`)) return;
    const truoc = files;
    const ngonTruoc = ngonDung;
    setFiles(sau);
    if (n && n !== ngonDung) chonNgon(n);
    setPane('code');
    toast((t) => (
      <span className="inline-flex items-center gap-2 text-sm">
        Đã nạp code lượt {luc}{tenN}.
        <button type="button" className="underline" onClick={() => { setFiles(truoc); if (n && n !== ngonTruoc) chonNgon(ngonTruoc); toast.dismiss(t.id); }}>Hoàn tác</button>
      </span>
    ), { duration: 8000 });
  };

  const TABS: Array<{ id: LeftTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'de', label: deLon ? 'Đề (bản in)' : 'Đề bài', icon: <FileText size={14} /> },
    ...(soGoiY ? [{ id: 'goiy' as LeftTab, label: 'Gợi ý', icon: <Lightbulb size={14} />, badge: soGoiY }] : []),
    ...(soLoiHay ? [{ id: 'loi' as LeftTab, label: 'Lỗi hay gặp', icon: <Bug size={14} />, badge: soLoiHay }] : []),
    { id: 'giai', label: 'Lời giải', icon: <KeyRound size={14} /> },
    ...(coMayCham ? [{ id: 'nop' as LeftTab, label: 'Lượt nộp', icon: <History size={14} /> }] : []),
    { id: 'ai', label: 'Giải thích AI', icon: <Sparkles size={14} /> },
    ...(isLab211 ? [{ id: 'coach' as LeftTab, label: 'Coach', icon: <GraduationCap size={14} /> }] : []),
  ];

  return (
    <div
      className="cl-root cl-ex cl-ws mx-auto max-w-3xl px-4 pb-10 pt-20"
      data-pane={pane}
      data-cho={banDau?.de.problemHtmlVi && !daChay ? 'vi' : undefined}
      style={{
        color: 'var(--text-primary)',
        ['--cl-accent' as string]: trackAccent,
        ['--cl-trai' as string]: `${tyLe}fr`,
        ['--cl-phai' as string]: `${100 - tyLe}fr`,
        ['--cl-tp-h' as string]: `${tpH || 260}px`,
        ...(wsH ? { ['--cl-ws-h' as string]: `${wsH}px` } : {}),
      } as React.CSSProperties}
    >
      {/* ── Thanh mảnh ── */}
      <div className="cl-ws-top">
        <div className="cl-ws-backlink"><CourseBackLink /></div>
        <nav className="cl-crumbs min-w-0 flex-1" aria-label="Vị trí">
          <Link href="/code-lab" className="hidden sm:inline">Code Lab</Link>
          <ChevronRight size={13} aria-hidden className="hidden shrink-0 sm:inline" />
          <Link href={duongMucLuc(trackSlugNow)} className="hidden sm:inline">{ex.track?.name || 'Lộ trình'}</Link>
          {soChuong != null && (
            <>
              <ChevronRight size={13} aria-hidden className="hidden shrink-0 sm:inline" />
              <Link href={duongMucLuc(trackSlugNow, soChuong)} className="hidden sm:inline">Chương {soChuong}</Link>
            </>
          )}
          <ChevronRight size={13} aria-hidden className="hidden shrink-0 sm:inline" />
          <Link href={duongBaiHocNay} className="inline-flex min-w-0 items-center gap-1" title={`Bài học: ${tenBaiHoc}`} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            <ArrowLeft size={14} className="shrink-0 sm:hidden" /> <span className="truncate">{tenBaiHoc}</span>
          </Link>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            className="cl-navbtn"
            onClick={() => { if (!hoiVeTrang(cauHoiVeBuoc('code-lab', lang === 'en'), pathname ?? '/code-lab', lang === 'en')) router.push('/chat'); /* router, KHÔNG tải lại trang: câu chờ + ngữ cảnh nằm trong kho bộ nhớ */ }}
            title="Hỏi CuongMini về đề này — đề, code đang viết và kết quả chạy gần nhất tự đi kèm"
            aria-label="Hỏi CuongMini về đề này"
          >
            <CuongMiniRobot size={22} tinh /> <span className="hidden md:inline">Hỏi CuongMini</span>
          </button>
          {video && (
            <Link href={video} className="cl-navbtn" title="Xem lại đoạn video bài giảng của đề này">
              <Youtube size={15} /> <span className="hidden md:inline">Bài giảng</span>
            </Link>
          )}
          {nav.prev ? (
            <Link href={`/code-lab/${params.trackSlug}/${nav.prev.slug}${qs}`} className="cl-navbtn" title={`Bài trước: ${nav.prev.title}`}>
              <ChevronLeft size={16} /> <span className="hidden sm:inline">Trước</span>
            </Link>
          ) : <span className="cl-navbtn" aria-disabled="true"><ChevronLeft size={16} /> <span className="hidden sm:inline">Trước</span></span>}
          {nav.idx >= 0 && nav.total > 0 && <span className="px-1 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>{nav.idx + 1}/{nav.total}</span>}
          {nav.next ? (
            <Link href={`/code-lab/${params.trackSlug}/${nav.next.slug}${qs}`} className="cl-navbtn" data-primary="true" title={`Bài sau: ${nav.next.title}`}>
              <span className="hidden sm:inline">Sau</span> <ChevronRight size={16} />
            </Link>
          ) : <span className="cl-navbtn" aria-disabled="true"><span className="hidden sm:inline">Sau</span> <ChevronRight size={16} /></span>}
        </div>
      </div>

      {/* ── Điện thoại / màn hẹp: hai tab Đề | Code ── */}
      <div className="cl-ws-mtabs" role="tablist" aria-label="Đề hoặc code">
        <button type="button" role="tab" aria-selected={pane === 'de'} onClick={() => setPane('de')}><FileText size={15} /> Đề</button>
        <button type="button" role="tab" aria-selected={pane === 'code'} onClick={() => setPane('code')}>
          <Code2 size={15} /> {laTinh ? 'Trả lời' : 'Code'}
          {cham.ketQua && !cham.dang && <span className="cl-mtab-kq" data-ok={cham.dat === cham.tong ? 'true' : 'false'}>{cham.dat}/{cham.tong}</span>}
        </button>
      </div>

      <div ref={gridRef} className="cl-ex-luoi cl-ws-grid">
        {/* ── TRÁI ── */}
        <div className="cl-ex-trai cl-ws-left">
          <div className="cl-ws-tabs" role="tablist" aria-label="Nội dung bài">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={leftTab === t.id} onClick={() => openTab(t.id)}>
                {t.icon}{t.label}{t.badge ? <span className="cl-tab-badge">{t.badge}</span> : null}
              </button>
            ))}
          </div>
          <div className="cl-ws-leftbody">
            <div hidden={leftTab !== 'de'}>
              {deLon ? (
                <BanIn ex={ex} lang={lang} onPickLang={pickLangUi} tenTep={sanSang ? undefined : (ex as DeCongKhai).tenTepKhoiDau} />
              ) : (
                <ProblemCard key={ex.id} ex={ex} lang={lang} onPickLang={pickLangUi} solved={daGiai} orderLabel={orderLabel} isLab211={isLab211} anGoiY={soGoiY > 0}
                  ngonHien={ngonCo.length ? { dang: TEN_NGON[ngonDung], tatCa: ngonCo.map((n) => TEN_NGON[n]) } : null} />
              )}
              {soGoiY > 0 && !deLon && (
                <button type="button" className="cl-hint-cta" onClick={() => openTab('goiy')}><Lightbulb size={14} /> Bí? Mở gợi ý từng bước ({soGoiY})</button>
              )}
            </div>

            <div hidden={leftTab !== 'goiy'}>
              <section className="cl-side-card">
                <h2 className="cl-side-h"><Lightbulb size={16} /> Gợi ý theo bậc</h2>
                <p className="cl-side-sub">Mở từng gợi ý một — gợi ý sau gần lời giải hơn. Thử tự làm thêm một lúc trước khi mở cái tiếp theo.</p>
                <ol className="cl-hint-steps">
                  {hints.map((h, i) => (
                    <li key={i} data-open={i < goiYMo ? 'true' : undefined}>
                      <div className="cl-hint-step-h"><span>Gợi ý {i + 1}</span>{i >= goiYMo && <Lock size={12} />}</div>
                      {i < goiYMo ? <p><ChuCoMa chu={h} /></p> : i === goiYMo ? (
                        <button type="button" className="cl-btn cl-btn-ghost" onClick={() => setGoiYMo(i + 1)}><Lightbulb size={14} /> Mở gợi ý {i + 1}</button>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div hidden={leftTab !== 'loi'}>
              <section className="cl-side-card">
                <h2 className="cl-side-h"><Bug size={16} /> Lỗi hay gặp</h2>
                <p className="cl-side-sub">Những chỗ người học (và người chấm) hay vấp ở bài này — soát lại code của bạn theo từng dòng.</p>
                <ul className="cl-mistakes">
                  {loiHay.map((m, i) => (
                    <li key={i}>
                      <div className="prose-cl" dangerouslySetInnerHTML={{ __html: sanitizeHtml(pickLang(m.loi, lang)) }} />
                      {m.viDu && <pre className="cl-mistake-code">{m.viDu}</pre>}
                      {m.cachSua && <p className="cl-mistake-fix"><b>Sửa:</b> <span dangerouslySetInnerHTML={{ __html: sanitizeHtml(pickLang(m.cachSua, lang)) }} /></p>}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div hidden={leftTab !== 'giai'}>
              <SolutionPanel
                key={ex.id}
                exerciseId={ex.id}
                lang={lang}
                solution={solution}
                explanationHtml={ex.solutionExplanationHtml}
                explanationHtmlVi={ex.solutionExplanationHtmlVi}
                hasSolution={hasSolution}
                needLogin={!!flags.solutionLocked && !isAuthed}
                gate={isAuthed ? flags.solutionGate : undefined}
                loginHref={loginHref}
                revealed={solutionShown}
                onReveal={setSolutionShown}
                ngon={ngonCo.length ? ngonDung : null}
              />
            </div>

            {coMayCham && (
              <div hidden={leftTab !== 'nop'}>
                <section className="cl-side-card">
                  <h2 className="cl-side-h"><History size={16} /> Lượt nộp của bạn</h2>
                  {!isAuthed ? (
                    <p className="cl-side-sub"><Link href={loginHref} className="underline">Đăng nhập</Link> để lưu từng lượt Nộp, xem lại code đã nộp và tiến độ.</p>
                  ) : luotNop == null ? (
                    <p className="cl-side-sub"><Loader2 size={14} className="mr-1 inline animate-spin" /> Đang tải…</p>
                  ) : luotNop.length === 0 ? (
                    <p className="cl-side-sub">Chưa có lượt nộp nào. Bấm <b>Nộp</b> để chấm toàn bộ kiểm (kể cả kiểm ẩn).</p>
                  ) : (
                    <>
                    <TomTatLuotNop luot={luotNop} daNgon={ngonCo.length > 0} phongVan={params.trackSlug === 'dsa-interview-practice' || params.trackSlug === 'csd201-practice'} />
                    <table className="cl-subs">
                      <thead><tr><th>Lúc</th>{ngonCo.length > 0 && <th>Ngôn ngữ</th>}<th>Kết quả</th><th>Kiểm</th><th>Điểm</th><th>Thời gian</th><th /></tr></thead>
                      <tbody>
                        {luotNop.map((s) => {
                          const nL = ngonCuaLuot(s);
                          const coTep = tepCuaLuot(s.code).length > 0;
                          return (
                          <tr key={s.id} data-ok={s.accepted ? 'true' : 'false'}>
                            <td className="whitespace-nowrap">{new Date(s.createdAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                            {ngonCo.length > 0 && <td className="whitespace-nowrap">{TEN_NGON[nL]}</td>}
                            <td className="font-semibold">{s.accepted ? 'Accepted' : 'Chưa đạt'}</td>
                            <td className="tabular-nums">{s.passed}/{s.total}</td>
                            <td className="tabular-nums">{s.score != null ? (s.maxScore === 100 ? `${s.score}%` : `${s.score}/${s.maxScore}`) : '—'}</td>
                            <td className="tabular-nums whitespace-nowrap" title={nL === 'java' ? 'Thời gian máy chấm máy chủ chạy toàn bộ kiểm (Java)' : 'Thời gian máy chấm chạy toàn bộ kiểm (đo trong trình duyệt của bạn)'}>{dinhDangMs(s.ms)}</td>
                            <td>
                              {coTep && (
                                <button type="button" className="cl-subs-load" onClick={() => napLuot(s)}
                                  title={ngonCo.length > 0 ? `Nạp code ${TEN_NGON[nL]} của lượt này (mở tab ${TEN_NGON[nL]})` : 'Nạp code của lượt này vào editor'}>Nạp code</button>
                              )}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    </>
                  )}
                </section>
              </div>
            )}

            {visited.ai && <div hidden={leftTab !== 'ai'}><AiExplain exerciseId={ex.id} /></div>}
            {isLab211 && visited.coach && <div hidden={leftTab !== 'coach'}><CoachPanel exerciseId={ex.id} /></div>}
          </div>
        </div>

        {/* ── thanh kéo chỉnh độ rộng (web ≥1024px) ── */}
        <div className="cl-ws-split" role="separator" aria-orientation="vertical" aria-label="Kéo để chỉnh độ rộng hai cột" onPointerDown={keoCot} onDoubleClick={() => { setTyLe(46); try { window.localStorage.removeItem(KHOA_TY_LE); } catch { /* ignore */ } }} />

        {/* ── PHẢI ── */}
        <div
          className="cl-ex-phai cl-ws-right"
          onKeyDown={(e) => {
            if (!sanSang || !(e.metaKey || e.ctrlKey) || e.key !== 'Enter') return;
            e.preventDefault();
            if (coMayCham) { if (e.shiftKey || laTinh) void nop(); else void chayThu(); } else if (chayConsole) void runJs();
          }}
        >
          <div className="cl-ws-righthead">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {laTinh ? <ListChecks size={15} style={{ color: 'var(--cl-accent)' }} /> : <Code2 size={15} style={{ color: 'var(--cl-accent)' }} />}
              {laTinh ? 'Câu trả lời của bạn' : 'Code của bạn'}
            </span>
            {!laTinh && ngonCo.length === 0 && <span className="cl-meta-chip cl-meta-chip-theme">{ex.language}</span>}
            {ngonCo.length > 0 && (
              <span className="cl-ngon" role="radiogroup" aria-label="Ngôn ngữ làm bài">
                {ngonCo.map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={ngonDung === n} onClick={() => chonNgon(n)} disabled={!!cham.dang}
                    title={n === 'java' ? 'Java 21 — chấm trên máy chấm máy chủ (cần đăng nhập)' : n === 'python' ? 'Python 3 (Pyodide) — chấm ngay trong trình duyệt' : 'JavaScript — chấm ngay trong trình duyệt'}>
                    {TEN_NGON[n]}
                  </button>
                ))}
              </span>
            )}
            {coMayCham && <span className="cl-meta-chip cl-chip-cham" title={`Bài này có máy chấm tự động — ${TEN_LOAI[loai ?? ''] ?? loai}`}>Tự chấm<span className="max-sm:hidden"> · {TEN_LOAI[loai ?? ''] ?? loai}</span></span>}
            {daGiai && <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold" style={{ color: '#16a34a' }}><CheckCircle2 size={14} /> Đã giải</span>}
          </div>

          {!sanSang ? (
            <div className="flex items-center justify-center gap-2 text-sm" style={{ minHeight: 340, color: 'var(--text-muted)' }} role="status">
              {loiTai
                ? <>Chưa tải được khung làm bài. <button type="button" className="underline" onClick={() => window.location.reload()}>Tải lại trang</button></>
                : <Loader2 className="animate-spin" aria-label="Đang tải khung làm bài" />}
            </div>
          ) : laTinh && tj ? (
            <TraLoiTinh tj={tj} traLoi={traLoi} onChange={setTraLoi} ketQua={cham.ketQua} daNop={cham.cheDo === 'nop'} />
          ) : (
            <Workspace
              key={ngonCo.length ? ngonDung : 'mot'}
              files={filesHien}
              onChange={(next) => setFiles((ds) => (ngonCo.length ? [...ds.filter((f) => !laTepCua(ngonDung)(f)), ...next] : next))}
              exerciseId={ex.id}
              trackSlug={params.trackSlug as string}
              language={ngonCo.length ? ngonDung : (ex.language || 'text')}
              projectName={ex.slug}
              editorHeight={editorHeight}
              compact={!inDesk}
            />
          )}

          {sanSang && <div className="cl-ws-actions">
            {coMayCham ? (
              <>
                {!laTinh && (
                  <button type="button" onClick={() => void chayThu()} disabled={!!cham.dang} className="cl-btn cl-btn-ghost" title="Chạy các kiểm mẫu (Ctrl/⌘ + Enter)">
                    {cham.dang === 'chay' ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />} Chạy thử
                  </button>
                )}
                <button type="button" onClick={() => void nop()} disabled={!!cham.dang} className="cl-btn cl-btn-run" title={laTinh ? 'Chấm câu trả lời' : 'Chấm TOÀN BỘ kiểm, kể cả kiểm ẩn (Ctrl/⌘ + Shift + Enter)'}>
                  {cham.dang === 'nop' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Nộp
                </button>
                {dungPy && !!cham.dang && (
                  <button type="button" onClick={dungPython} className="cl-btn cl-btn-ghost" title="Ngắt code Python đang chạy">
                    <Square size={14} /> Dừng
                  </button>
                )}
                {(loai === 'dom' || loai === 'react') && (
                  <button type="button" onClick={() => void moXemTruoc()} className="cl-btn cl-btn-ghost" title="Xem trang bạn đang làm">
                    <MonitorPlay size={15} /> Xem trang
                  </button>
                )}
                {!laTinh && (
                  <button type="button" onClick={() => save(false)} disabled={saving} className="cl-btn cl-btn-ghost cl-btn-icon-sm" title="Lưu bài làm">
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} <span className="max-sm:hidden">Lưu</span>
                  </button>
                )}
                <span className="cl-kbd-hint">{laTinh ? '⌘/Ctrl + Enter: nộp' : '⌘/Ctrl + Enter: chạy · + Shift: nộp'}</span>
              </>
            ) : (
              <>
                {chayConsole && (
                  <button type="button" onClick={() => void runJs()} className="cl-btn cl-btn-run" title="Chạy (Ctrl/⌘ + Enter)"><Play size={15} /> Chạy</button>
                )}
                <button type="button" onClick={() => save(false)} disabled={saving} className="cl-btn cl-btn-ghost">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Lưu
                </button>
                <button type="button" onClick={() => save(true)} disabled={saving} className="cl-btn cl-btn-solve" title="Bài này chưa có máy chấm — bạn tự xác nhận đã làm xong">
                  <CheckCircle2 size={15} /> Tự đánh dấu đã giải
                </button>
              </>
            )}
          </div>}

          {choMayChu && (
            <p className="cl-note-server">⚙ Bài {TEN_LOAI[loai ?? ''] ?? loai}: <b>máy chấm máy chủ — sắp có</b>. Tạm thời chạy trên máy của bạn rồi tự đánh dấu.</p>
          )}
          {ngonDung === 'java' && (
            <p className="cl-note-server">☕ <b>Java 21</b> — chấm trên <b>máy chấm máy chủ</b> (hộp cát không mạng, chỉ đọc): viết trong <code>class Solution</code>, giữ đúng chữ ký; <code>ListNode</code>/<code>TreeNode</code> có sẵn. Mỗi kiểm tối đa 4 giây (không tính biên dịch). Một lượt mất khoảng 1–3 giây; máy chấm bận/tắt thì báo ngay — JavaScript/Python vẫn chấm trong trình duyệt.</p>
          )}
          {ngonDung === 'python' && (
            <p className="cl-note-server">🐍 <b>Python 3</b> (Pyodide) — chạy ngay trong trình duyệt: viết <code>class Solution</code> (hoặc hàm cùng tên), có sẵn <code>List</code>/<code>Optional</code>, <code>ListNode</code>/<code>TreeNode</code>. Mỗi kiểm tối đa 12 giây. Lần đầu tải ~10 MB (rồi trình duyệt giữ lại).</p>
          )}

          {loai === 'sql' && (
            <details className="cl-note-sql">
              <summary>🐘 <b>Chạy trên PostgreSQL 18 (WASM) trong trình duyệt</b> · chế độ giống SQL Server — viết SQL chuẩn chạy được cả hai hệ</summary>
              <p className="mt-1">So chuỗi không phân biệt hoa thường, AVG của cột số nguyên cắt phần lẻ, GROUP BY chặt — như SQL Server. Cú pháp riêng T-SQL (TOP, ISNULL, GETDATE, YEAR()…) hay riêng PostgreSQL (LIMIT, ILIKE, ::, ||) bị <b>báo, không chấm</b>. T-SQL (procedure, trigger) chấm bằng máy chủ SQL Server — <b>sắp có</b>. Lần chạy đầu tải ~5 MB.</p>
              <p className="mt-1 opacity-80">Runs on PostgreSQL 18 (WASM) in SQL Server mode: case-insensitive strings, integer AVG, strict GROUP BY. Write portable SQL — T-SQL-only and PostgreSQL-only syntax is flagged, not graded.</p>
            </details>
          )}
          {loai === 'sql-pg' && (
            <details className="cl-note-sql">
              <summary>🐘 <b>Chạy trên PostgreSQL 18 (WASM) trong trình duyệt</b> · PostgreSQL nguyên bản</summary>
              <p className="mt-1">Mọi cú pháp PostgreSQL đều chạy: LIMIT, ILIKE, <code>::</code>, RETURNING, ON CONFLICT, DISTINCT ON, CTE đệ quy, hàm cửa sổ, PL/pgSQL. Chuỗi so sánh <b>phân biệt hoa thường</b>, AVG trả số thập phân — đúng như máy chủ PostgreSQL thật. Mỗi kiểm chạy trên CSDL mẫu sạch rồi huỷ; truy vấn chạy quá giờ bị dừng. Lần chạy đầu tải ~5 MB (rồi trình duyệt giữ lại).</p>
              <p className="mt-1 opacity-80">Native PostgreSQL 18 (WASM): every PostgreSQL feature works; strings are case-sensitive and AVG returns numeric, exactly like a real server. Each check runs on a fresh sample database and is rolled back; runaway queries are stopped.</p>
            </details>
          )}

          {loai === 'sql-pgvector' && (
            <details className="cl-note-sql">
              <summary>🐘 <b>Chạy trên PostgreSQL 18 + pgvector (WASM) trong trình duyệt</b></summary>
              <p className="mt-1">PostgreSQL nguyên bản, đã bật sẵn <code>vector</code> (0.8.1) và <code>unaccent</code>: kiểu <code>vector(n)</code>, các toán tử <code>&lt;=&gt;</code> <code>&lt;#&gt;</code> <code>&lt;-&gt;</code>, index HNSW và IVFFlat. Khoá học dùng bản 1.0; mọi đề ở đây chạy giống nhau trên cả hai bản. Mỗi kiểm chạy trên CSDL mẫu sạch rồi huỷ. Lần chạy đầu tải ~5 MB.</p>
              <p className="mt-1 opacity-80">Native PostgreSQL 18 (WASM) with <code>vector</code> 0.8.1 and <code>unaccent</code> switched on. The course uses 1.0; every task here behaves the same on both. Each check runs on a fresh sample database and is rolled back.</p>
            </details>
          )}

          {loai === 'mutation' && (
            <details className="cl-note-sql">
              <summary>🧬 <b>Bài viết TEST — chấm bằng đột biến (mutation testing)</b> · Vitest thu gọn chạy ngay trong trình duyệt</summary>
              <p className="mt-1">Bạn chỉ sửa tệp <code>*.test.js</code>. Máy chấm luôn dùng bản code đúng của đề (sửa tệp code trong editor không có tác dụng), chạy bộ test của bạn — phải <b>xanh hết</b> — rồi chạy lại với từng bản cài sẵn một lỗi: test đỏ ⇒ đột biến bị <b>diệt</b>. Có sẵn <code>describe / it / test / it.each / beforeEach</code> và <code>expect</code> với <code>toBe, toEqual, toStrictEqual, toMatchObject, toThrow, toBeCloseTo, toBeTruthy/Falsy, toContain, toHaveLength, toHaveProperty, toMatch, toBeGreaterThan…</code>, <code>.not</code>, <code>.resolves/.rejects</code>. Test không có <code>expect</code> bị tính đỏ (requireAssertions, như cấu hình khoá).</p>
              <p className="mt-1 opacity-80">Edit only the <code>*.test.js</code> file. The grader runs your suite against the correct code (must be all green), then against each planted bug: a red suite kills the mutant. A test without any expect() fails (requireAssertions).</p>
            </details>
          )}

          {loai === 'ts' && (
            <details className="cl-note-sql">
              <summary>🟦 <b>Chấm bằng trình biên dịch TypeScript thật trong trình duyệt</b> · tsc (strict) + chạy test như Node 22</summary>
              <p className="mt-1">Mỗi kiểm là một phép của máy chấm khoá: <b>biên dịch sạch</b> với tsconfig của khoá (strict, noUncheckedIndexedAccess, nodenext), mỗi dòng <code>// expect TSxxxx</code> trong tệp <code>kiem/…</code> <b>phải bị tsc từ chối</b> đúng mã đó, và <code>node --test</code> / <code>node src/…</code> vẫn chạy đúng khi kiểu bị bỏ. Chỉ sửa tệp của bạn — test và tệp <code>kiem/</code> luôn lấy bản gốc của đề. Lần đầu tải TypeScript 6.0.3 (~2 MB, rồi trình duyệt giữ lại); khoá dùng tsc 7.0.2 — cùng ngôn ngữ, một đề lệch mã lỗi đã được tính sẵn.</p>
              <p className="mt-1 opacity-80">Graded by the real TypeScript compiler in your browser: the files must compile under the course tsconfig, every <code>// expect TSxxxx</code> line must be refused with that code, and the tests must pass when the types are stripped, as Node 22 runs them. Edit only your files; the first run downloads TypeScript 6.0.3 (~2 MB, cached afterwards).</p>
            </details>
          )}

          {dungPy && (ttPy === 'tai' || ttPy === 'loi') && (
            <p className="cl-note-sql flex items-center gap-2" role="status" aria-live="polite">
              {ttPy === 'tai'
                ? <><Loader2 size={14} className="animate-spin" /> Đang tải Python, lần đầu khoảng 10 MB. Bạn cứ viết code trong lúc chờ.</>
                : <>Chưa tải được Python. Kiểm tra mạng rồi bấm Chạy thử để tải lại.</>}
            </p>
          )}
          {loai === 'py' && (
            <details className="cl-note-sql">
              <summary>🐍 <b>Python thật chạy ngay trong trình duyệt</b> · CPython 3.14 (Pyodide)</summary>
              <p className="mt-1">Mỗi kiểm nạp lại bài của bạn từ đầu trong một thư mục trống, rồi gọi hàm hoặc chạy cả chương trình và so kết quả. So cả <b>kiểu</b>: 3 khác 3.0, list khác tuple. Vòng lặp không dừng bị cắt sau 12 giây, hoặc ngay khi bạn bấm Dừng. Lần đầu tải khoảng 10 MB, sau đó trình duyệt giữ lại. Muốn chạy ở máy mình thì chép tệp ra và gõ <code>python3 tên_tệp.py</code>.</p>
              <p className="mt-1 opacity-80">Every check loads your files into an empty folder, then calls a function or runs the whole program and compares the result, including its type: 3 is not 3.0, a list is not a tuple. Endless loops are stopped after 12 seconds. The first run downloads about 10 MB, cached afterwards.</p>
            </details>
          )}

          {daDat && nav.next && (
            <Link href={`/code-lab/${params.trackSlug}/${nav.next.slug}${qs}`} className="cl-accepted-next">
              <CheckCircle2 size={18} /> <span className="min-w-0 flex-1 truncate">Accepted! Bài tiếp theo: <b>{nav.next.title}</b></span> <ChevronRight size={16} />
            </Link>
          )}

          {sanSang && coThanhKiem && <TestPanel tj={tj} st={cham} videoHref={video} ngon={ngonDung} tenThamSo={tenThamSo} />}
          {laTinh && (cham.ketQua || cham.loi || cham.dang) && <TestPanel tj={tj} st={cham} videoHref={video} chiKetQua />}

          {runOut != null && (
            <div className="cl-console">
              <div className="cl-console-head">
                <span className="inline-flex items-center gap-1.5"><Terminal size={13} /> Console</span>
                <button type="button" onClick={() => setRunOut(null)} aria-label="Đóng console" className="ml-auto"><X size={14} /></button>
              </div>
              <pre>{runOut}</pre>
            </div>
          )}
          {!isAuthed && <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}><Link href={loginHref} className="underline">Đăng nhập</Link> để lưu bài làm, lượt nộp và tiến độ.</p>}
          {nav.next && !daDat && (
            <Link href={`/code-lab/${params.trackSlug}/${nav.next.slug}${qs}`} className="cl-nextlink">
              <span className="min-w-0 truncate">Bài tiếp theo: <b>{nav.next.title}</b></span>
              <ChevronRight size={15} className="shrink-0" />
            </Link>
          )}
        </div>
      </div>

      {xemTruoc && (
        <div className="cl-demo" role="dialog" aria-modal="true" aria-label="Xem trang" onClick={(e) => { if (e.target === e.currentTarget) setXemTruoc(null); }}>
          <div className="cl-demo-khung">
            <div className="cl-demo-head">
              <MonitorPlay size={15} /> <b>Trang của bạn</b>
              <span className="cl-demo-ghi">Dựng từ code hiện tại trong editor (chạy trong khung cách ly).</span>
              <button type="button" onClick={() => setXemTruoc(null)} aria-label="Đóng" className="ml-auto"><X size={16} /></button>
            </div>
            <KhungAnToan html={xemTruoc} title="Xem trang" className="cl-demo-if" />
          </div>
        </div>
      )}
    </div>
  );
}
