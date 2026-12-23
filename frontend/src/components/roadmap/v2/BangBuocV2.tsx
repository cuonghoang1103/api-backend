'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  GitBranch,
  Lightbulb,
  MessageCircle,
  X,
} from 'lucide-react';
import { hoiVeTrang, useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { cauHoiVeBuoc, type NguCanhTrang } from '@/lib/nguCanhTrang';
import {
  roadmapApi,
  type ResourceItemT,
  type RoadmapLessonT,
  type RoadmapNodeBodyT,
  type RoadmapNodeT,
} from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { coChuViet } from '@/lib/soDoHoc';
import { LESSON_KIND, RES_KIND, type Lang, type Strings } from '../roadmapUi';
import { baiDocTheoNgu } from './nhomLoTrinhV2';
import { linkCu, type BoChuMotLoTrinhV2 } from './chuMotLoTrinhV2';
import s from './motLoTrinhV2.module.css';

function KhungChoBaiDoc() {
  return (
    <div className="space-y-2.5 py-1" aria-hidden="true">
      <div className="h-3.5 w-[92%] animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
      <div className="h-3.5 w-full animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
      <div className="h-3.5 w-[76%] animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
      <div className="h-3.5 w-[88%] animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
      <div className="h-3.5 w-[64%] animate-pulse rounded-ct-xs bg-ct-surface-2 motion-reduce:animate-none" />
    </div>
  );
}

const BaiDocBuocV2 = dynamic(() => import('./BaiDocBuocV2'), {
  ssr: false,
  loading: () => <KhungChoBaiDoc />,
});

const boNhoBody = new Map<string, RoadmapNodeBodyT>();

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface BuocDangMoV2 {
  node: RoadmapNodeT;
  stageLabel: string;
  stageNo: number;
  stepIndex: number;
  totalSteps: number;
}

export interface BangBuocV2Props {
  slug: string;
  /** Tên lộ trình (vd. "Backend") — để ngữ cảnh CuongMini nói đúng tên thay vì slug. */
  tenLoTrinh?: string;
  active: BuocDangMoV2 | null;
  lang: Lang;
  oldStrings: Strings;
  c: BoChuMotLoTrinhV2;
  done: ReadonlySet<number>;
  currentId: number | null;
  isAuthenticated: boolean;
  toggling: boolean;
  triggerRef: MutableRefObject<HTMLElement | null>;
  onToggleDone: (nodeId: number) => void;
  onClose: () => void;
  onSelectStepId: (nodeId: number) => void;
  prevId: number | null;
  nextId: number | null;
  /** 'cot' = cột bên phải của sơ đồ (không phủ trang, không khoá cuộn, Esc do sơ đồ lo). Mặc định: ngăn trượt / tấm dưới. */
  cheDo?: 'ngan' | 'cot';
  /** Bước nên xong trước / bước dùng lại bước này (từ `canTruoc`). */
  canTruoc?: RoadmapNodeT[];
  dungLai?: RoadmapNodeT[];
  /** "Học xong làm được gì" (soạn tay); thiếu thì ẩn. */
  lamDuoc?: string | null;
}

/*
 * NGỮ CẢNH cho CuongMini (22/12/2026, CUONGMINIV22212): bước đang mở trong khung bước v2 — lộ trình, chặng, vị trí i/N,
 * tiêu đề/mô tả, đã xong chưa, bài đọc của bước (khi đã tải), bài học trên web, tài liệu đọc thêm. Tương đương
 * `StepPanel` (v1). Trước bản này ngữ cảnh chỉ gắn ở v1 trong khi production chạy v2 ⇒ CuongMini không biết bước nào.
 */
function nguCanhBuocV2({
  slug,
  tenLoTrinh,
  b,
  isDone,
  isCurrent,
  body,
  dangTai,
  en,
}: {
  slug: string;
  tenLoTrinh?: string;
  b: BuocDangMoV2;
  isDone: boolean;
  isCurrent: boolean;
  body: string;
  dangTai: boolean;
  en: boolean;
}): NguCanhTrang {
  const { node, stageLabel, stageNo, stepIndex, totalSteps } = b;
  const ten = tenLoTrinh || slug;
  const lessons = node.lessons ?? [];
  const resources = node.resources ?? [];
  const nhanKieu =
    node.kind === 'alternative'
      ? en ? ' [optional / alternative]' : ' [tuỳ chọn / thay thế]'
      : node.kind === 'info'
        ? en ? ' [concept]' : ' [khái niệm]'
        : '';
  const trangThai = isDone
    ? en ? '\n(The learner has marked this step done)' : '\n(Người học đã đánh dấu xong bước này)'
    : isCurrent
      ? en ? '\n(This is the next step the learner is working on)' : '\n(Đây là bước người học đang học tới)'
      : '';
  return {
    loai: 'roadmap',
    tieuDe: `Roadmap ${ten} · ${node.title}`,
    muc: ['Roadmap', ten, `${en ? 'Stage' : 'Chặng'} ${stageNo}: ${stageLabel}`, node.title],
    buoc:
      `${en ? 'Step' : 'Bước'} ${stepIndex + 1}/${totalSteps} — ${node.title}${node.subtitle ? ` (${node.subtitle})` : ''}${nhanKieu}` +
      `${node.description ? `\n${node.description}` : ''}${trangThai}`,
    noiDung: [
      body
        ? `${en ? 'Step reading' : 'Bài đọc của bước'}:\n${body}`
        : dangTai
          ? en ? '(step reading is loading)' : '(bài đọc đang tải)'
          : node.hasBody
            ? ''
            : en ? '(this step has no write-up yet)' : '(bước này chưa có bài đọc chi tiết)',
      lessons.length
        ? `${en ? 'Learn on the web' : 'Học trên web'}: ${lessons.map((l) => `${l.ten}${l.nguon ? ` (${l.nguon})` : ''}`).join(' · ')}`
        : '',
      resources.length
        ? `${en ? 'Further reading' : 'Đọc thêm'}: ${resources.slice(0, 8).map((r) => r.title).join(' · ')}`
        : '',
    ].filter(Boolean).join('\n\n'),
    ngonNguTrang: en ? 'en' : 'vi',
  };
}

interface BanChupBuoc extends BuocDangMoV2 {
  prevId: number | null;
  nextId: number | null;
}

// Clicking a lesson link intentionally does NOT close the drawer: ?buoc=<id> must stay on the URL
// so browser Back returns to this exact step, and calling replaceState mid-navigation can cancel
// Next.js client transitions.
function HangBaiHoc({
  l,
  lang,
  c,
  featured,
}: {
  l: RoadmapLessonT & { external?: boolean };
  lang: Lang;
  c: BoChuMotLoTrinhV2;
  featured: boolean;
}) {
  const kindMeta = LESSON_KIND[l.kieu] ?? LESSON_KIND['bai-doc'];
  const KindIcon = kindMeta.icon;
  const nhanKieu = lang === 'en' ? kindMeta.en : kindMeta.vi;

  const noiDung = (
    <>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-sm bg-ct-surface-2 text-ct-text-2"
      >
        <KindIcon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5 text-ct-caption text-ct-text-3">
          {featured && <Badge tone="accent">{c.deXuat}</Badge>}
          <span>{nhanKieu}</span>
          {l.academy && (
            <Badge tone="neutral">
              {l.ma ? `${c.academy} · ${l.ma}` : c.academy}
            </Badge>
          )}
        </span>
        <span title={l.ten} className="mt-0.5 line-clamp-2 break-words text-ct-sm font-medium text-ct-text">
          {l.ten}
        </span>
        {l.nguon && (
          <span title={l.nguon} className="mt-0.5 block truncate text-ct-caption text-ct-text-3">
            {l.nguon}
          </span>
        )}
      </span>
    </>
  );

  if (l.external) {
    return (
      <a
        href={l.href}
        target="_blank"
        rel="noopener noreferrer"
        className="ct-anim ct-focus flex items-center gap-3 rounded-ct-md border border-ct-border bg-ct-surface p-3 transition-colors duration-[120ms] hover:bg-ct-surface-2"
      >
        {noiDung}
        <ExternalLink size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
      </a>
    );
  }

  return (
    <div className="ct-anim flex items-center rounded-ct-md border border-ct-border bg-ct-surface transition-colors duration-[120ms] hover:bg-ct-surface-2">
      <Link
        href={l.href}
        className="ct-focus flex min-w-0 flex-1 items-center gap-3 rounded-l-ct-md p-3"
      >
        {noiDung}
      </Link>
      <a
        href={l.href}
        target="_blank"
        rel="noopener noreferrer"
        title={c.moTabMoi}
        aria-label={c.moTabMoiNhan(l.ten)}
        className="ct-anim ct-focus mr-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-ct-sm text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-3 hover:text-ct-text sm:mr-2 sm:h-8 sm:w-8"
      >
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    </div>
  );
}

function HangTaiLieu({ r, lang }: { r: ResourceItemT; lang: Lang }) {
  const resMeta = RES_KIND[r.type] ?? RES_KIND.article;
  const nhanLoai = lang === 'en' ? resMeta.en : resMeta.vi;
  const noiBo = r.url.startsWith('/') && !r.url.startsWith('//');
  const cls =
    'ct-anim ct-focus flex min-h-10 items-center gap-2.5 rounded-ct-md px-2.5 py-2 transition-colors duration-[120ms] hover:bg-ct-surface-2';

  const phanThan = (
    <>
      <Badge tone="neutral" className="shrink-0">
        {nhanLoai}
      </Badge>
      <span className="min-w-0 flex-1 text-ct-sm text-ct-text">{r.title}</span>
      {noiBo ? (
        <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-ct-text-3" />
      ) : (
        <ExternalLink size={15} aria-hidden="true" className="shrink-0 text-ct-text-3" />
      )}
    </>
  );

  if (noiBo) {
    return (
      <Link href={r.url} className={cls}>
        {phanThan}
      </Link>
    );
  }
  return (
    <a href={r.url} target="_blank" rel="noopener noreferrer" className={cls}>
      {phanThan}
    </a>
  );
}

export default function BangBuocV2({
  slug,
  tenLoTrinh,
  active,
  lang,
  oldStrings,
  c,
  done,
  currentId,
  isAuthenticated,
  toggling,
  triggerRef,
  onToggleDone,
  onClose,
  onSelectStepId,
  prevId,
  nextId,
  cheDo = 'ngan',
  canTruoc,
  dungLai,
  lamDuoc,
}: BangBuocV2Props) {
  const cot = cheDo === 'cot';
  const headingId = useId();
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  const [daGan, setDaGan] = useState(false);
  const [veSheet, setVeSheet] = useState(false);
  const [sheetHien, setSheetHien] = useState(false);
  const [banChup, setBanChup] = useState<BanChupBuoc | null>(null);
  const [daTaiMap, setDaTaiMap] = useState<{
    key: string;
    data: RoadmapNodeBodyT | null;
  } | null>(null);
  const [dangTaiBody, setDangTaiBody] = useState(false);

  const dangMo = active !== null;
  const activeNode = active?.node ?? null;
  const activeNodeId = activeNode?.id ?? null;

  useEffect(() => {
    setDaGan(true);
  }, []);

  // Snapshot active step so exit transition keeps content visible until unmounted.
  useEffect(() => {
    if (!active) return;
    setBanChup({ ...active, prevId, nextId });
  }, [active, prevId, nextId]);

  // Mount and animate responsive drawer/sheet (respects prefers-reduced-motion).
  useEffect(() => {
    if (dangMo) {
      setVeSheet(true);
      const giam =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('reduce-motion');
      if (giam) {
        setSheetHien(true);
        return undefined;
      }
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setSheetHien(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setSheetHien(false);
    const giam =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('reduce-motion');
    if (giam) {
      setVeSheet(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVeSheet(false), 200);
    return () => window.clearTimeout(timer);
  }, [dangMo]);

  // Body scroll lock, Escape close, Tab trap, ArrowLeft/ArrowRight navigation, and focus restoration.
  useEffect(() => {
    if (cot) return undefined;
    if (!dangMo) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const el = triggerRef.current;
        triggerRef.current = null;
        if (el && el.isConnected) {
          el.focus();
        }
      }
      return undefined;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      if (!triggerRef.current && document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      // Phím gõ trong khung CuongMini (panel bên phải) không điều khiển khung bước: Esc ở đó chỉ đóng chat,
      // Tab không bị kéo về khung bước, ←/→ không chuyển bước.
      if ((e.target as HTMLElement | null)?.closest?.('[data-cm-chat]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const activeEl = document.activeElement;

        if (e.shiftKey) {
          if (activeEl === first || activeEl === panel || !panel.contains(activeEl)) {
            e.preventDefault();
            last.focus();
          }
        } else if (activeEl === last || !panel.contains(activeEl)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight' && nextId !== null) {
        e.preventDefault();
        onSelectStepId(nextId);
      } else if (e.key === 'ArrowLeft' && prevId !== null) {
        e.preventDefault();
        onSelectStepId(prevId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [cot, dangMo, onClose, onSelectStepId, prevId, nextId, triggerRef]);

  // Focus the drawer heading on initial open and when moving to previous/next step.
  useEffect(() => {
    if (activeNodeId !== null && veSheet) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [activeNodeId, veSheet]);

  // Lazy-fetch step markdown body with module-level cache and stale-response cancellation.
  useEffect(() => {
    bodyScrollRef.current?.scrollTo({ top: 0 });
    if (!activeNode) return undefined;
    const key = `${slug}:${activeNode.id}`;
    const coSan = boNhoBody.get(key);
    if (coSan) {
      setDaTaiMap({ key, data: coSan });
      setDangTaiBody(false);
      return undefined;
    }
    if (!activeNode.hasBody) {
      setDaTaiMap({ key, data: null });
      setDangTaiBody(false);
      return undefined;
    }
    let alive = true;
    setDangTaiBody(true);
    roadmapApi
      .node(slug, activeNode.id)
      .then((res) => {
        const d = res.data.data ?? null;
        if (d) boNhoBody.set(key, d);
        if (alive) setDaTaiMap({ key, data: d });
      })
      .catch(() => {
        if (alive) setDaTaiMap({ key, data: null });
      })
      .finally(() => {
        if (alive) setDangTaiBody(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, activeNode]);

  const hienTai: BanChupBuoc | null = active ? { ...active, prevId, nextId } : banChup;

  // Ngữ cảnh CuongMini — chỉ khi khung ĐANG mở (`active`, không dùng bản chụp lúc đóng). uuTien 1 ⇒ thắng ngữ cảnh
  // tổng quan của trang lộ trình. Phải nằm TRƯỚC `return null` bên dưới (luật hook).
  const ncKey = active ? `${slug}:${active.node.id}` : '';
  const ncChiTiet = active
    ? (boNhoBody.get(ncKey) ?? (daTaiMap?.key === ncKey ? daTaiMap.data : null))
    : null;
  useNguCanhTrang(
    active
      ? nguCanhBuocV2({
          slug,
          tenLoTrinh,
          b: active,
          isDone: done.has(active.node.id),
          isCurrent: !done.has(active.node.id) && currentId === active.node.id,
          body: baiDocTheoNgu(ncChiTiet, lang),
          dangTai: Boolean(active.node.hasBody) && !ncChiTiet && (dangTaiBody || daTaiMap?.key !== ncKey),
          en: lang === 'en',
        })
      : null,
    1,
  );
  const hoiCuongMiniVeBuoc = () => {
    // Khung nổi không mở được (điện thoại ẩn robot, người dùng tắt trợ lý) ⇒ `/chat` bằng router (KHÔNG tải lại trang:
    // câu chờ + ngữ cảnh nằm trong kho bộ nhớ, tải lại là mất).
    if (!hoiVeTrang(cauHoiVeBuoc('roadmap', lang === 'en'), `/roadmap/${slug}`, lang === 'en')) router.push('/chat');
  };

  if (!daGan || !veSheet || !hienTai) return null;

  const { node, stageLabel, stageNo, stepIndex, totalSteps } = hienTai;
  const isDone = done.has(node.id);
  const isCurrent = !isDone && currentId === node.id;
  const lessons = node.lessons ?? [];
  // Bài học chia theo việc: học, làm thử, tự kiểm tra — đúng ba loại đang có trong dữ liệu.
  const baiThu = lessons.filter((l) => l.kieu === 'lab' || l.kieu === 'code-lab' || l.kieu === 'mo-phong');
  const baiKiem = lessons.filter((l) => l.kieu === 'quiz');
  const baiHoc = lessons.filter((l) => !baiThu.includes(l) && !baiKiem.includes(l));
  const cu = linkCu(node, oldStrings);
  const trungCu = Boolean(cu && lessons.some((l) => l.href === cu.href));
  const coMucHocNgay = baiHoc.length > 0 || Boolean(cu && !trungCu);

  const resources = node.resources ?? [];
  const free = resources.filter((r) => !r.premium);
  const premium = resources.filter((r) => r.premium);

  const hienTaiKey = `${slug}:${node.id}`;
  const chiTiet =
    boNhoBody.get(hienTaiKey) ?? (daTaiMap?.key === hienTaiKey ? daTaiMap.data : null);
  const dangTai =
    node.hasBody &&
    !boNhoBody.has(hienTaiKey) &&
    (dangTaiBody || daTaiMap?.key !== hienTaiKey);
  const body = baiDocTheoNgu(chiTiet, lang);

  const coHuyHieu =
    isDone || isCurrent || node.kind === 'alternative' || node.kind === 'info';

  const nhomBuoc = (tieuDe: string, ds: RoadmapNodeT[] | undefined, mau: string) =>
    ds && ds.length > 0 ? (
      <section>
        <h3 className="text-ct-h4 font-semibold text-ct-text">{tieuDe}</h3>
        <ul className="mt-1.5">
          {ds.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => onSelectStepId(n.id)}
                className="ct-focus flex min-h-10 w-full items-center gap-2 rounded-ct-sm text-left text-ct-sm text-ct-text hover:underline"
              >
                {done.has(n.id) ? (
                  <Check size={15} aria-label={c.daXong} className="shrink-0 text-ct-success" />
                ) : (
                  <ArrowRight size={15} aria-hidden="true" className={cn('shrink-0', mau)} />
                )}
                <span>{n.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  const ruot = (
    <>
        {/* Mobile grab handle */}
        {!cot && (
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-ct-border-strong sm:hidden"
          />
        )}

        {/* Sticky drawer header */}
        <header className="shrink-0 border-b border-ct-border px-4 pb-4 pt-2.5 sm:px-6 sm:pt-4">
          <div className="flex items-center justify-between gap-3">
            <p title={`${c.changSo(stageNo, stageLabel)} · ${c.buocViTri(stepIndex + 1, totalSteps)}`} className="min-w-0 truncate text-ct-caption tabular-nums text-ct-text-3">
              <span>{c.buocViTri(stepIndex + 1, totalSteps)}</span>
              <span aria-hidden="true"> · </span>
              <span>{c.changSo(stageNo, stageLabel)}</span>
            </p>

            <div className="flex shrink-0 items-center gap-0.5">
              <Button
                variant="ghost"
                size="md"
                className="h-10 w-10 px-0 text-ct-text-2"
                disabled={hienTai.prevId === null}
                aria-label={c.buocTruoc}
                title={c.buocTruocPhim}
                onClick={() => {
                  if (hienTai.prevId !== null) onSelectStepId(hienTai.prevId);
                }}
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="md"
                className="h-10 w-10 px-0 text-ct-text-2"
                disabled={hienTai.nextId === null}
                aria-label={c.buocTiep}
                title={c.buocTiepPhim}
                onClick={() => {
                  if (hienTai.nextId !== null) onSelectStepId(hienTai.nextId);
                }}
              >
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="md"
                className="h-10 w-10 px-0 text-ct-text-2"
                aria-label={c.dong}
                title={c.dongPhim}
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </div>
          </div>

          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 break-words font-ct-heading text-ct-h2 font-semibold text-ct-text [overflow-wrap:anywhere] focus:outline-none"
          >
            {node.title}
          </h2>

          {node.subtitle && (
            <p className="mt-1 text-ct-sm text-ct-text-2">{node.subtitle}</p>
          )}

          {coHuyHieu && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {isDone && (
                <Badge tone="success">
                  <Check size={12} aria-hidden="true" />
                  <span>{c.daXong}</span>
                </Badge>
              )}
              {isCurrent && <Badge tone="accent">{c.dangHoc}</Badge>}
              {(node.kind === 'alternative' || node.nhomChon) && (
                <Badge tone="neutral">
                  <GitBranch size={12} aria-hidden="true" />
                  <span>{node.nhomChon ? c.chonMot : c.tuyChon}</span>
                </Badge>
              )}
              {node.kind === 'info' && (
                <Badge tone="neutral">
                  <Lightbulb size={12} aria-hidden="true" />
                  <span>{c.khaiNiem}</span>
                </Badge>
              )}
            </div>
          )}
        </header>

        {/* Scrollable drawer body */}
        <div
          ref={bodyScrollRef}
          className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6"
        >
          {/* 1. Learn it here on CuongThai */}
          {coMucHocNgay && (
            <section>
              <h3 className="text-ct-h4 font-semibold text-ct-text">{c.hocNgayTieuDe}</h3>
              <p className="mt-0.5 text-ct-sm text-ct-text-2">{c.hocNgayPhu}</p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2">
                {baiHoc.map((l, idx) => (
                  <HangBaiHoc
                    key={l.href}
                    l={l}
                    lang={lang}
                    c={c}
                    featured={idx === 0}
                  />
                ))}
                {cu && !trungCu && (
                  <HangBaiHoc
                    l={cu}
                    lang={lang}
                    c={c}
                    featured={baiHoc.length === 0}
                  />
                )}
              </div>
            </section>
          )}

          {lamDuoc && (
            <section>
              <h3 className="text-ct-h4 font-semibold text-ct-text">{c.lamDuocTieuDe}</h3>
              <p className="mt-1.5 text-ct-body text-ct-text">{lamDuoc}</p>
            </section>
          )}

          {nhomBuoc(c.canTruocTieuDe, canTruoc, 'text-ct-info')}

          {/* 2. Explained */}
          <section>
            <h3 className="text-ct-h4 font-semibold text-ct-text">{c.giangGiaiTieuDe}</h3>
            <div className="mt-3">
              {dangTai ? (
                <KhungChoBaiDoc />
              ) : body ? (
                <>
                  {lang === 'en' && coChuViet(body) && (
                    <p className="mb-3 text-ct-sm text-ct-text-2">This reading is currently available in Vietnamese only.</p>
                  )}
                  <div lang={coChuViet(body) ? 'vi' : lang}>
                    <BaiDocBuocV2 content={body} />
                  </div>
                </>
              ) : (
                <>
                  {node.description && (
                    <p className="mb-3 text-ct-body text-ct-text">{node.description}</p>
                  )}
                  <p className="rounded-ct-md bg-ct-surface-2 p-3 text-ct-sm text-ct-text-2">
                    {c.chuaCoBaiDoc}
                  </p>
                </>
              )}
            </div>
          </section>

          {([[c.thucHanhTieuDe, baiThu], [c.tuKiemTraTieuDe, baiKiem]] as const).map(([tieuDe, ds]) => ds.length > 0 && (
            <section key={tieuDe}>
              <h3 className="text-ct-h4 font-semibold text-ct-text">{tieuDe}</h3>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2">
                {ds.map((l) => (
                  <HangBaiHoc key={l.href} l={l} lang={lang} c={c} featured={false} />
                ))}
              </div>
            </section>
          ))}

          {nhomBuoc(c.dungLaiTieuDe, dungLai, 'text-ct-warning')}

          {/* 3. Further reading */}
          {resources.length > 0 && (
            <section>
              <h3 className="text-ct-h4 font-semibold text-ct-text">{c.docThemTieuDe}</h3>
              <p className="mt-0.5 text-ct-sm text-ct-text-2">{c.docThemPhu}</p>
              <div className="mt-3 rounded-ct-lg border border-ct-border bg-ct-surface p-1.5">
                {free.map((r, idx) => (
                  <HangTaiLieu key={`f-${idx}-${r.url}`} r={r} lang={lang} />
                ))}
                {premium.length > 0 && (
                  <>
                    <p className="mb-1 mt-3 px-2.5 text-ct-caption font-semibold text-ct-text-3">
                      {c.nangCao}
                    </p>
                    {premium.map((r, idx) => (
                      <HangTaiLieu key={`p-${idx}-${r.url}`} r={r} lang={lang} />
                    ))}
                  </>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Sticky drawer footer */}
        <footer className="shrink-0 border-t border-ct-border bg-ct-surface px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              loading={toggling}
              aria-pressed={isDone}
              leftIcon={
                <Check
                  size={16}
                  className={cn(isDone ? 'text-ct-success' : 'text-ct-text-3')}
                />
              }
              onClick={() => onToggleDone(node.id)}
              className="flex-1"
            >
              {isDone ? c.daXong : c.danhDauDaXong}
            </Button>

            <Button
              variant="secondary"
              size="md"
              leftIcon={<MessageCircle size={16} className="text-ct-accent-text" />}
              title={c.hoiCuongMiniNhan}
              aria-label={c.hoiCuongMiniNhan}
              onClick={hoiCuongMiniVeBuoc}
            >
              {/* Cột 400 px của sơ đồ: chỉ còn biểu tượng (tên đầy đủ ở aria-label), không thì nút "Bước tiếp" bị đẩy ra ngoài. */}
              <span className={cot ? 'sr-only' : 'hidden sm:inline'}>{c.hoiCuongMini}</span>
            </Button>

            {hienTai.nextId !== null && (
              <Button
                variant="primary"
                size="md"
                rightIcon={<ArrowRight size={16} />}
                className={cot ? 'grow' : 'grow sm:grow-0'}
                onClick={() => {
                  if (hienTai.nextId !== null) onSelectStepId(hienTai.nextId);
                }}
              >
                {c.buocTiep}
              </Button>
            )}
          </div>

          {!isAuthenticated && (
            <p className="mt-2 text-center text-ct-caption text-ct-text-3">
              {c.dangNhapDeLuu}
            </p>
          )}
        </footer>
    </>
  );

  if (cot) {
    return (
      <aside
        ref={panelRef}
        aria-labelledby={headingId}
        className="flex min-h-0 min-w-0 flex-col border-l border-ct-border-strong bg-ct-surface text-ct-text"
      >
        {ruot}
      </aside>
    );
  }

  return createPortal(
    /* `cm-duoi-chat` + `right: --cm-ben`: khi panel CuongMini mở (≥1024px) khung bước lùi sang trái và nằm DƯỚI khung
       chat (globals.css) — vừa đọc bước vừa hỏi được. Biến không có ⇒ 0px, bố cục y như cũ. */
    <div className="cm-duoi-chat fixed inset-0 z-[200]" style={{ right: 'var(--cm-ben, 0px)' }}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(s.manChe, sheetHien && s.manCheMo, 'absolute inset-0 bg-ct-overlay')}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        style={{ right: 'var(--cm-ben, 0px)' }}
        className={cn(
          s.nganBuoc,
          sheetHien && s.nganBuocMo,
          'fixed inset-x-0 bottom-0 flex max-h-[92dvh] w-full flex-col rounded-t-ct-xl border-t border-ct-border bg-ct-surface text-ct-text shadow-ct-3 sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:max-w-[680px] sm:rounded-none sm:border-l sm:border-t-0',
        )}
      >
        {ruot}
      </div>
    </div>,
    document.body,
  );
}
