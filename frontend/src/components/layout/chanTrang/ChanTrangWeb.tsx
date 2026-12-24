'use client';

/**
 * Chân trang chung (21/12/2026, nhánh ui/chuyen-nghiep-2112) — kiểu chân trang NVIDIA: nền phẳng, nhóm cột có tiêu đề
 * đậm, mục con xếp dọc thoáng, không icon/ô màu; dưới cùng là chữ thương hiệu đơn sắc ở giữa + một hàng liên kết pháp
 * lý cách nhau bằng " | " + dòng bản quyền nhỏ.
 *
 * - Máy chủ dựng sẵn (24/12/2026) ⇒ HTML gốc có liên kết thật tới các khu chính.
 * - Gắn MỘT lần trong app/layout.tsx (bên trong <main>, sau trang) ⇒ trang nào cũng không phải tự dựng chân trang.
 * - Chỉ hiện ở trang nội dung/giới thiệu (danh sách `hienChanTrang`) — trang dạng ứng dụng (/feed, /messages, /work,
 *   /notes, trình học bài, phòng thi…) có khung riêng, chèn chân trang vào là vỡ bố cục.
 * - Chỉ hiện dưới `html.ui-v2` (CSS) ⇒ `?ui=v1` giữ nguyên chân trang cũ của từng trang.
 * - Mọi liên kết trỏ tới trang CÓ THẬT trong app/ (kiểm 21/12). Thêm liên kết ⇒ kiểm thư mục app/ trước.
 * - Màu qua token `--c-*` (sáng/tối theo `html.theme-dark`); KHÔNG dùng `dark:` của Tailwind (dành riêng cho Notes).
 */

import { useEffect, useRef, useState } from 'react';
import { LinkThe } from '@/components/common/LinkThe';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/context/LocaleContext';
import { COMMERCE_ENABLED } from '@/lib/featureFlags';
import s from './chanTrang.module.css';

/** Trang hiện chân trang: khớp đúng đường dẫn, hoặc đúng MỘT cấp dưới các mục trong `MOT_CAP` (vd. /courses/node-js —
 *  nhưng KHÔNG /courses/node-js/learn/…, nơi trình học bài chiếm trọn màn hình). */
const CHINH_XAC = new Set([
  '/',
  '/courses',
  '/academy',
  '/roadmap',
  '/language',
  '/ielts',
  '/code-lab',
  '/interview',
  '/exam',
  '/about',
  '/tech-trends',
  '/projects',
  '/download',
  '/ai-code',
  '/cli',
  '/gop-y',
  '/chinh-sach-bao-mat',
  '/dieu-khoan-su-dung',
  '/huong-dan-mua-hang',
  '/chinh-sach-thanh-toan',
  '/chinh-sach-giao-hang',
  '/chinh-sach-doi-tra',
]);
const MOT_CAP = ['/courses/', '/tech-trends/', '/roadmap/', '/projects/'];

export function hienChanTrang(duong: string | null): boolean {
  if (!duong) return false;
  const p = duong.length > 1 ? duong.replace(/\/+$/, '') : duong;
  if (CHINH_XAC.has(p)) return true;
  return MOT_CAP.some((goc) => p.startsWith(goc) && p.length > goc.length && !p.slice(goc.length).includes('/'));
}

type LienKet = { href: string; nhan: string; ngoai?: boolean };
type Nhom = { tieuDe: string; ds: LienKet[] };

const CHU = {
  vi: {
    nhanNav: 'Liên kết cuối trang',
    nhom: {
      hoc: 'Học',
      luyen: 'Luyện tập',
      sanPham: 'Sản phẩm',
      cuongThai: 'CuongThai',
      ketNoi: 'Kết nối',
    },
    lk: {
      khoaHoc: 'Khoá học',
      academy: 'FPTU Academy',
      loTrinh: 'Lộ trình',
      ngoaiNgu: 'Ngoại ngữ',
      ielts: 'IELTS',
      codeLab: 'Code Lab',
      phongVan: 'Luyện phỏng vấn',
      phongThi: 'Phòng thi',
      cv: 'CV Builder',
      ctWork: 'CT Work',
      aiCode: 'AI Code (app máy tính)',
      vsCode: 'AI Code cho VS Code',
      cli: 'CuongMini CLI',
      ctCourses: 'CT Courses (iPhone, iPad)',
      ctLanguage: 'CT Language',
      gioiThieu: 'Giới thiệu',
      blog: 'Blog',
      duAn: 'Dự án',
      gopY: 'Góp ý',
      baoMat: 'Chính sách bảo mật',
      dieuKhoan: 'Điều khoản sử dụng',
      muaHang: 'Hướng dẫn mua hàng',
      thanhToan: 'Thanh toán',
      giaoHang: 'Giao hàng',
      doiTra: 'Đổi trả & hoàn tiền',
      sitemap: 'Sơ đồ trang',
      rss: 'RSS',
    },
    ngonNgu: 'Ngôn ngữ',
    banQuyen: (nam: number) => `Bản quyền © ${nam} CuongThai. Xây dựng và viết bởi CuongHoang.`,
  },
  en: {
    nhanNav: 'Footer links',
    nhom: {
      hoc: 'Learn',
      luyen: 'Practise',
      sanPham: 'Products',
      cuongThai: 'CuongThai',
      ketNoi: 'Connect',
    },
    lk: {
      khoaHoc: 'Courses',
      academy: 'FPTU Academy',
      loTrinh: 'Roadmaps',
      ngoaiNgu: 'Languages',
      ielts: 'IELTS',
      codeLab: 'Code Lab',
      phongVan: 'Interview practice',
      phongThi: 'Exam Room',
      cv: 'CV Builder',
      ctWork: 'CT Work',
      aiCode: 'AI Code (desktop app)',
      vsCode: 'AI Code for VS Code',
      cli: 'CuongMini CLI',
      ctCourses: 'CT Courses (iPhone, iPad)',
      ctLanguage: 'CT Language',
      gioiThieu: 'About',
      blog: 'Blog',
      duAn: 'Projects',
      gopY: 'Feedback',
      baoMat: 'Privacy Policy',
      dieuKhoan: 'Terms of Use',
      muaHang: 'How to Buy',
      thanhToan: 'Payment',
      giaoHang: 'Delivery',
      doiTra: 'Returns & Refunds',
      sitemap: 'Sitemap',
      rss: 'RSS',
    },
    ngonNgu: 'Language',
    banQuyen: (nam: number) => `Copyright © ${nam} CuongThai. Built and written by CuongHoang.`,
  },
} as const;

export default function ChanTrangWeb() {
  const duong = usePathname();
  const { locale, setLocale } = useTranslation();
  const hangPhapLy = useRef<HTMLParagraphElement>(null);
  // Trang 404 do middleware viết lại đường: máy chủ thấy đường khác trình duyệt nên không vẽ chân trang. Lần vẽ đầu phải theo
  // đúng cái máy chủ đã vẽ (không lệch hydrate), xong mới theo đường thật.
  const [theoDuong, setTheoDuong] = useState(() => typeof window === 'undefined' || !!document.querySelector('[data-chan-trang]'));
  useEffect(() => setTheoDuong(true), []);
  const hien = theoDuong && hienChanTrang(duong);

  // Hàng " | " tự xuống dòng: mục đứng ĐẦU một dòng thì ẩn vạch của nó (visibility, giữ bề rộng ⇒ không nhảy dòng qua lại).
  useEffect(() => {
    const hang = hangPhapLy.current;
    if (!hang) return;
    const danh = () => {
      let tren = -1;
      hang.querySelectorAll<HTMLElement>('[data-muc]').forEach((el, i) => {
        el.toggleAttribute('data-dau-dong', i === 0 || el.offsetTop > tren + 2);
        tren = el.offsetTop;
      });
    };
    danh();
    const ro = new ResizeObserver(danh);
    ro.observe(hang);
    return () => ro.disconnect();
  }, [hien, locale]);

  if (!hien) return null;

  const c = CHU[locale === 'vi' ? 'vi' : 'en'];
  const l = c.lk;

  const nhom: Nhom[] = [
    {
      tieuDe: c.nhom.hoc,
      ds: [
        { href: '/courses', nhan: l.khoaHoc },
        { href: '/academy', nhan: l.academy },
        { href: '/roadmap', nhan: l.loTrinh },
        { href: '/language', nhan: l.ngoaiNgu },
        { href: '/ielts', nhan: l.ielts },
      ],
    },
    {
      tieuDe: c.nhom.luyen,
      ds: [
        { href: '/code-lab', nhan: l.codeLab },
        { href: '/interview', nhan: l.phongVan },
        { href: '/exam', nhan: l.phongThi },
        { href: '/cv', nhan: l.cv },
      ],
    },
    {
      tieuDe: c.nhom.sanPham,
      ds: [
        { href: '/ct-work', nhan: l.ctWork },
        { href: '/download', nhan: l.aiCode },
        { href: '/ai-code', nhan: l.vsCode },
        { href: '/cli', nhan: l.cli },
        { href: '/ct-courses', nhan: l.ctCourses },
        { href: '/language/app', nhan: l.ctLanguage },
      ],
    },
    {
      tieuDe: c.nhom.cuongThai,
      ds: [
        { href: '/about', nhan: l.gioiThieu },
        { href: '/tech-trends', nhan: l.blog },
        { href: '/projects', nhan: l.duAn },
        { href: '/gop-y', nhan: l.gopY },
      ],
    },
    {
      tieuDe: c.nhom.ketNoi,
      ds: [
        { href: 'https://github.com/cuonghoang1103', nhan: 'GitHub', ngoai: true },
        { href: 'https://www.linkedin.com/in/cuong-hoang-843a37258/', nhan: 'LinkedIn', ngoai: true },
        { href: 'https://www.facebook.com/share/1NUdMmmmcW/?mibextid=wwXIfr', nhan: 'Facebook', ngoai: true },
        { href: 'https://x.com/Hncuong311', nhan: 'X', ngoai: true },
      ],
    },
  ];

  // Hàng pháp lý: chính sách mua hàng chỉ hiện khi đang bán (lib/featureFlags.ts) — như chân trang cũ.
  const phapLy: LienKet[] = [
    { href: '/chinh-sach-bao-mat', nhan: l.baoMat },
    { href: '/dieu-khoan-su-dung', nhan: l.dieuKhoan },
    ...(COMMERCE_ENABLED
      ? [
          { href: '/huong-dan-mua-hang', nhan: l.muaHang },
          { href: '/chinh-sach-thanh-toan', nhan: l.thanhToan },
          { href: '/chinh-sach-giao-hang', nhan: l.giaoHang },
          { href: '/chinh-sach-doi-tra', nhan: l.doiTra },
        ]
      : []),
    { href: '/sitemap.xml', nhan: l.sitemap, ngoai: true },
    { href: '/tech-trends/rss.xml', nhan: l.rss, ngoai: true },
  ];

  const nam = new Date().getFullYear();

  return (
    <footer className={s.goc} data-chan-trang>
      <div className={s.khung}>
        <nav aria-label={c.nhanNav} className={s.luoi}>
          {nhom.map((n) => (
            <div key={n.tieuDe} className={s.nhom}>
              <h2 className={s.tieuDe}>{n.tieuDe}</h2>
              <ul className={s.ds}>
                {n.ds.map((lk) => (
                  <li key={lk.href}>
                    {lk.ngoai ? (
                      <a href={lk.href} target="_blank" rel="noreferrer" className={s.muc}>
                        {lk.nhan}
                      </a>
                    ) : (
                      <LinkThe href={lk.href} className={s.muc}>
                        {lk.nhan}
                      </LinkThe>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className={s.day}>
          <LinkThe href="/" className={s.chuThuongHieu} aria-label="CuongThai">
            CuongThai
          </LinkThe>

          <p className={s.phapLy} ref={hangPhapLy}>
            {phapLy.map((lk) => (
              <span key={lk.href} data-muc="" className={s.mucPhapLy}>
                <span aria-hidden="true" className={s.vach}>
                  |
                </span>
                {lk.ngoai ? (
                  <a href={lk.href} className={s.lkPhapLy}>
                    {lk.nhan}
                  </a>
                ) : (
                  <LinkThe href={lk.href} className={s.lkPhapLy}>
                    {lk.nhan}
                  </LinkThe>
                )}
              </span>
            ))}
          </p>

          <p className={s.ngonNgu}>
            <span className={s.ngonNguNhan}>{c.ngonNgu}:</span>
            <button type="button" className={s.lkPhapLy} aria-pressed={locale === 'vi'} onClick={() => setLocale('vi')} lang="vi">
              Tiếng Việt
            </button>
            <span aria-hidden="true" className={s.vach}>
              |
            </span>
            <button type="button" className={s.lkPhapLy} aria-pressed={locale !== 'vi'} onClick={() => setLocale('en')} lang="en">
              English
            </button>
          </p>

          <p className={s.banQuyen}>{c.banQuyen(nam)}</p>
        </div>
      </div>
    </footer>
  );
}
