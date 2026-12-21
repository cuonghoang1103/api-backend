'use client';

/**
 * Thanh "nhảy tới phần" của một bài học (21/12/2026, sổ lỗi BAIDAI2112).
 *
 * Bài có phần "📑 Học theo slide" (walkNode trong content/courses/<khoá>/_slides.mjs) xếp 10–20 ảnh slide lớn, mỗi ảnh
 * kèm lời giảng, TRƯỚC "📖 Bài đọc chi tiết". Mẫu người dùng kiểm (Node.js 2.2, 15 slide): phải cuộn rất dài mới tới bài
 * đọc, không có lối tắt. Nội dung bài là HTML qua sanitizeHtml — thuộc tính `id` bị lọc, nên không thể đặt neo trong tệp
 * nội dung. Thanh này dò DOM sau khi bài đã đổ ra:
 *   • đầu phần slide  = tiêu đề h2/h3 bắt đầu bằng 📑 (không có thì ảnh .anh-slide đầu tiên)
 *   • bài đọc         = tiêu đề bắt đầu bằng 📖
 *   • thực hành       = tiêu đề bắt đầu bằng 🧪
 * — chỉ lấy tiêu đề của ngôn ngữ đang xem (.ml-en / .ml-vi), nên EN/VI đều đúng.
 *
 * "Thu gọn slide": thêm lớp `slide-gon` vào khung nội dung ⇒ CSS (globals.css) ẩn .anh-slide + .giang trên MÀN HÌNH;
 * DOM giữ nguyên (SEO, tìm trong trang bằng trình duyệt sau khi mở lại, và bản IN vẫn đủ slide vì luật chỉ áp
 * `@media screen`). Mặc định MỞ; lựa chọn nhớ trong localStorage.
 *
 * Bàn phím: mọi điều khiển là <button>; nút thu gọn có aria-expanded + aria-controls; nhảy tới đâu thì chuyển focus tới
 * tiêu đề đích (tabindex=-1) để người dùng trình đọc màn hình nghe đúng chỗ mới.
 */
import { useEffect, useState, type RefObject } from 'react';
import { cn } from '@/lib/utils';

type KhoaMuc = 'video' | 'slide' | 'doc' | 'thuc-hanh';
interface Muc { khoa: KhoaMuc; el: HTMLElement }

const NHO_GON = 'ct-slide-gon';
const NHAN: Record<KhoaMuc, { vi: string; en: string }> = {
  video: { vi: 'Video', en: 'Video' },
  slide: { vi: 'Slide', en: 'Slides' },
  doc: { vi: 'Bài đọc', en: 'Reading' },
  'thuc-hanh': { vi: 'Thực hành', en: 'Practice' },
};

export interface NhayPhanBaiProps {
  /** Khung chứa HTML bài (cùng ref mà trang học đã dùng để tô màu code). */
  noiDungRef: RefObject<HTMLDivElement>;
  /** Khung video (nếu bài có video). */
  videoRef?: RefObject<HTMLDivElement>;
  /** id của khung nội dung — cho aria-controls của nút thu gọn. */
  idNoiDung: string;
  /** HTML bài — đổi bài / tải xong nội dung thì dò lại. */
  noiDung: string;
  locale: string;
  coVideo: boolean;
  /** Lớp Tailwind cho vị trí dính (dưới thanh trên cùng của trang). */
  lopDinh?: string;
}

export default function NhayPhanBai({
  noiDungRef, videoRef, idNoiDung, noiDung, locale, coVideo, lopDinh = 'top-14',
}: NhayPhanBaiProps) {
  const en = locale === 'en';
  const [muc, setMuc] = useState<Muc[]>([]);
  const [soSlide, setSoSlide] = useState(0);
  const [gon, setGon] = useState(false);

  useEffect(() => {
    try { setGon(localStorage.getItem(NHO_GON) === '1'); } catch { /* localStorage bị chặn ⇒ mặc định mở */ }
  }, []);

  // Dò các phần sau khi HTML đã vào DOM (effect chạy sau commit, khung nội dung đã có con).
  useEffect(() => {
    const goc = noiDungRef.current;
    if (!goc) { setMuc([]); setSoSlide(0); return; }
    const dungNgonNgu = (el: Element) => {
      const vo = el.closest('.ml-en, .ml-vi');
      return !vo || vo.classList.contains(en ? 'ml-en' : 'ml-vi');
    };
    const tieuDe = Array.from(goc.querySelectorAll<HTMLElement>('h2, h3')).filter(dungNgonNgu);
    const batDau = (kyHieu: string) => tieuDe.find((h) => (h.textContent || '').trim().startsWith(kyHieu));
    const anh = goc.querySelectorAll<HTMLElement>('.anh-slide');
    const ds: Muc[] = [];
    if (coVideo && videoRef?.current) ds.push({ khoa: 'video', el: videoRef.current });
    const dauSlide = batDau('📑') ?? anh[0];
    if (dauSlide) ds.push({ khoa: 'slide', el: dauSlide });
    const doc = batDau('📖');
    if (doc) ds.push({ khoa: 'doc', el: doc });
    const thucHanh = batDau('🧪');
    if (thucHanh) ds.push({ khoa: 'thuc-hanh', el: thucHanh });
    setMuc(ds);
    setSoSlide(anh.length);
  }, [noiDungRef, videoRef, noiDung, en, coVideo]);

  // Áp/bỏ lớp thu gọn trên khung nội dung (HTML do dangerouslySetInnerHTML đổ ra ⇒ đặt lớp bằng DOM).
  useEffect(() => {
    const goc = noiDungRef.current;
    if (!goc) return;
    goc.classList.toggle('slide-gon', gon && soSlide > 0);
  }, [noiDungRef, gon, soSlide, noiDung]);

  const nhay = (el: HTMLElement) => {
    const giam = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.style.scrollMarginTop = '7.5rem'; // thanh trên cùng (3,5rem) + thanh này
    el.scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'start' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  const doiGon = () => {
    const moi = !gon;
    setGon(moi);
    try { localStorage.setItem(NHO_GON, moi ? '1' : '0'); } catch { /* bỏ qua */ }
  };

  // Bài ngắn, không slide: không vẽ gì (tránh rối mắt).
  const coSlide = soSlide >= 3;
  if (!coSlide && muc.filter((m) => m.khoa !== 'video').length < 2) return null;

  const nut = 'ct-anim ct-focus inline-flex min-h-9 items-center rounded-ct-sm px-3 text-ct-sm font-medium transition-colors duration-[120ms]';
  return (
    <nav
      aria-label={en ? 'Jump to a part of this lesson' : 'Nhảy tới một phần của bài'}
      className={cn(
        'sticky z-20 mt-6 flex flex-wrap items-center gap-1.5 rounded-ct-md border border-ct-border bg-ct-surface px-2 py-1.5 shadow-ct-1 print:hidden',
        lopDinh,
      )}
    >
      <span className="px-1 text-ct-xs font-semibold text-ct-text-2">{en ? 'Jump to:' : 'Đi tới:'}</span>
      {muc.map((m) => (
        <button key={m.khoa} type="button" onClick={() => nhay(m.el)} className={cn(nut, 'text-ct-text hover:bg-ct-surface-2')}>
          {NHAN[m.khoa][en ? 'en' : 'vi']}
          {m.khoa === 'slide' && soSlide > 0 && <span className="ml-1 text-ct-text-2">({soSlide})</span>}
        </button>
      ))}
      {coSlide && (
        <button
          type="button"
          onClick={doiGon}
          aria-expanded={!gon}
          aria-controls={idNoiDung}
          className={cn(nut, 'ml-auto border border-ct-border text-ct-accent-text hover:bg-ct-surface-2')}
        >
          {gon
            ? (en ? `Show all ${soSlide} slides` : `Mở lại ${soSlide} slide`)
            : (en ? 'Collapse slides' : 'Thu gọn slide')}
        </button>
      )}
      {coSlide && gon && (
        <span className="basis-full px-1 text-ct-xs text-ct-text-2" role="status">
          {en
            ? `${soSlide} slides and their notes are hidden on screen (still printed). The written lesson below is complete.`
            : `${soSlide} slide và lời giảng đang ẩn trên màn hình (bản in vẫn đủ). Bài đọc bên dưới đầy đủ nội dung.`}
        </span>
      )}
    </nav>
  );
}
