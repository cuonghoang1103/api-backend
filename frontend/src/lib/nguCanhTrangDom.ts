/**
 * NGỮ CẢNH MẶC ĐỊNH từ DOM — cho MỌI trang chưa tự đăng ký `useNguCanhTrang` (21/12/2026, CUONGMINITRANG2112).
 *
 * Lấy: tiêu đề tài liệu, H1 + vài H2/H3 gần nhất, và các khối chữ (p, li, pre, td, blockquote, h1–h4) ĐANG NẰM
 * TRONG KHUNG NHÌN — tức đúng thứ người dùng đang đọc khi nói "đoạn này". Bỏ qua thanh điều hướng, chân trang,
 * hộp thoại (gồm chính khung CuongMini), phần tử ẩn, và mọi thứ gắn `data-cm-bo-qua`.
 *
 * ⚠️ Chỉ chạy ở trình duyệt, lúc người dùng bấm Gửi / mở khung (không chạy nền theo từng khung hình).
 * ⚠️ Phòng thi (`laTrangThi`) ⇒ KHÔNG trích chữ — chỉ tiêu đề, cờ `chan`.
 */
import { TRAN, laTrangThi, loaiTheoDuongDan, type NguCanhTrang } from './nguCanhTrang';

const BO_QUA = 'nav, header, footer, [role="dialog"], [role="navigation"], [aria-hidden="true"], [data-cm-bo-qua], [data-cm-chat], script, style, noscript, svg, canvas, button, select, textarea, input';
const KHOI = 'h1, h2, h3, h4, p, li, pre, blockquote, td, th, dd, dt, figcaption';

function hien(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return false;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  return r.bottom > 0 && r.top < vh;
}

function chuCua(el: Element): string {
  return ((el as HTMLElement).innerText ?? el.textContent ?? '').replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

/** Tiêu đề tài liệu bỏ đuôi thương hiệu ("… | CuongThai"). */
function tieuDeTaiLieu(): string {
  return (document.title || '').replace(/\s*[|·—–-]\s*(CuongThai|cuongthai\.com|Cuong Hoang).*$/i, '').trim();
}

export function docNguCanhTuDom(pathname: string, en = false): NguCanhTrang {
  const duongDan = typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : pathname;
  const loai = loaiTheoDuongDan(pathname);
  const goc = (document.querySelector('main article') || document.querySelector('article') || document.querySelector('main') || document.body) as HTMLElement;
  const h1 = goc.querySelector('h1') || document.querySelector('h1');
  const tenH1 = h1 ? chuCua(h1) : '';
  const tieuDe = (tenH1 || tieuDeTaiLieu() || (en ? 'This page' : 'Trang này')).slice(0, TRAN.tieuDe);

  if (laTrangThi(pathname)) return { loai: 'thi-that', tieuDe, duongDan, chan: true };

  // Mục lục nhỏ: H2/H3 đầu trang (cho biết bài có những phần nào).
  const tieuDePhu: string[] = [];
  goc.querySelectorAll('h2, h3').forEach((h) => {
    if (tieuDePhu.length >= 8 || h.closest(BO_QUA)) return;
    const t = chuCua(h);
    if (t && t.length < 140 && !tieuDePhu.includes(t)) tieuDePhu.push(t);
  });

  // Khối chữ đang hiện trong khung nhìn — lấy khối LÁ (không lấy <li> chứa cả <p> lẫn lặp chữ).
  const doan: string[] = [];
  let tong = 0;
  const daThay = new Set<string>();
  for (const el of Array.from(goc.querySelectorAll(KHOI))) {
    if (tong > TRAN.noiDung) break;
    if (el.closest(BO_QUA) || !hien(el)) continue;
    if (el.querySelector(KHOI)) continue;
    const t = chuCua(el);
    if (t.length < 2 || daThay.has(t)) continue;
    daThay.add(t);
    const dong = /^H[1-4]$/.test(el.tagName) ? `## ${t}` : el.tagName === 'PRE' ? '```\n' + t.slice(0, 1500) + '\n```' : t;
    doan.push(dong);
    tong += dong.length + 1;
  }
  // Trang dựng bằng div (không p/li): lùi về innerText của vùng chính, cắt ngắn.
  let noiDung = doan.join('\n');
  // Bản sao đã bỏ chân trang, thanh menu: vùng chính có khi là cả <body>.
  if (noiDung.length < 80) { const sao = goc.cloneNode(true) as HTMLElement; sao.querySelectorAll(BO_QUA).forEach((e) => e.remove()); noiDung = (sao.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 2500); }

  const nc: NguCanhTrang = { loai, tieuDe, duongDan, noiDung, ngonNguTrang: en ? 'en' : 'vi' };
  if (tieuDePhu.length) nc.muc = tieuDePhu.slice(0, 6);
  return nc;
}

/* ── Đoạn người dùng BÔI ĐEN ──
   Bấm vào ô nhập của khung chat là trình duyệt dời vùng chọn sang ô đó ⇒ lúc Gửi đã mất. Nên nghe `selectionchange`
   suốt và nhớ vùng chọn gần nhất NGOÀI khung chat (trong 3 phút). */
let doanChonGanNhat: { chu: string; luc: number } | null = null;
let daNghe = false;
export function ngheVungChon(): void {
  if (daNghe || typeof document === 'undefined') return;
  daNghe = true;
  let hen: ReturnType<typeof setTimeout> | null = null;
  document.addEventListener('selectionchange', () => {
    if (hen) clearTimeout(hen);
    hen = setTimeout(() => {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed) return;
      const goc = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
      if (!goc || goc.closest('[data-cm-chat], [data-cm-bo-qua], footer, textarea, input')) return;
      const t = sel.toString().trim();
      if (t.length >= 3) doanChonGanNhat = { chu: t.slice(0, TRAN.doanChon), luc: Date.now() };
    }, 250);
  });
}
export function layDoanChon(): string | undefined {
  if (!doanChonGanNhat || Date.now() - doanChonGanNhat.luc > 3 * 60_000) return undefined;
  return doanChonGanNhat.chu;
}
export function xoaDoanChon(): void { doanChonGanNhat = null; }
