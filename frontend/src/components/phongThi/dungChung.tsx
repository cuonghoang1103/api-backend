'use client';

/** Mảnh dùng chung của các trang phòng thi: chữ hai ngôn ngữ, nhãn đề, hộp thoại giữ tiêu điểm, nhớ vị trí cuộn. */
import { useEffect, useRef, type ReactNode } from 'react';
import type { LoaiDe, LuotThi, NhomMon } from '@/lib/phongThi/api';
import { anhTuyetDoi } from '@/lib/anhTuyetDoi';
import { giaiMaThucThe, pickLang } from '@/lib/utils';
import g from './goc.module.css';

export type L = 'en' | 'vi';
export const chu = (L: L) => (vi: string, en: string) => (L === 'vi' ? vi : en);
export const ten = (s: string | null | undefined, L: L) => giaiMaThucThe(pickLang(s, L));
/** Số nhiều tiếng Anh. */
export const dem = (n: number, mot: string, nhieu = `${mot}s`) => `${n} ${n === 1 ? mot : nhieu}`;

export const MAU_NHOM: Record<NhomMon, string> = {
  'lap-trinh': '#1f6f68', 'he-thong': '#31597f', toan: '#c98a12', 'ngon-ngu': '#c4533a', 'chinh-tri': '#8e2f2a', 'thiet-ke': '#b2476a', 'kinh-doanh': '#2f7a45', 'ky-nang': '#5d6672',
};
export const TEN_NHOM: Record<NhomMon, [string, string]> = {
  'lap-trinh': ['Lập trình', 'Programming'], 'he-thong': ['Máy tính và mạng', 'Computers and networks'], toan: ['Toán', 'Maths'], 'ngon-ngu': ['Ngôn ngữ', 'Languages'],
  'chinh-tri': ['Lý luận chính trị', 'Political theory'], 'thiet-ke': ['Thiết kế, truyền thông', 'Design and media'], 'kinh-doanh': ['Kinh doanh', 'Business'], 'ky-nang': ['Kỹ năng', 'Skills'],
};
export const TEN_LOAI: Record<LoaiDe, [string, string]> = { FE: ['Cuối kỳ (FE)', 'Final exam (FE)'], PE: ['Thực hành (PE)', 'Practical exam (PE)'], PT: ['Kiểm tra (PT)', 'Progress test (PT)'] };
/** Câu ảnh mà phương án cũng chỉ nằm trong ảnh: nút chỉ có chữ cái. Câu ảnh có chữ phương án thì hiện như câu chữ. */
export const chiChuCai = (c: { chiAnh?: boolean; options: { text: string }[] | null }) => !!c.chiAnh && (c.options ?? []).every((o, i) => o.text === 'ABCDEFGH'[i]);
export const anhMon = (hinh: string) => anhTuyetDoi(`/phong-thi/${hinh}.webp`);
export const diem1 = (n: number, L: L) => (Math.round(n * 10) / 10).toLocaleString(L === 'vi' ? 'vi-VN' : 'en-GB', { maximumFractionDigits: 1 });

export const tenLyDo = (l: LuotThi, L: L): string => {
  const t = chu(L);
  switch (l.lyDo) {
    case 'DANG_LAM': return t('Đang làm dở', 'In progress');
    case 'HET_GIO': return t('Hết giờ, chưa nộp', 'Ran out of time, not submitted');
    case 'CHUA_DAP_AN': return t('Đề chưa đủ đáp án', 'Not enough answers yet');
    case 'CHO_CHAM': return t('Đã nộp, chưa chấm', 'Submitted, not marked yet');
    default: return '';
  }
};
export const tenCheDo = (c: LuotThi['cheDo'], L: L) => ({ thi: chu(L)('Thi', 'Exam'), luyen: chu(L)('Luyện', 'Practice'), cuongmini: chu(L)('Cùng CuongMini', 'With CuongMini') }[c]);

export function thoiLuong(giay: number, L: L): string {
  const p = Math.round(giay / 60);
  if (giay < 60) return chu(L)(`${giay} giây`, dem(giay, 'second'));
  if (p < 60) return chu(L)(`${p} phút`, `${p} min`);
  return chu(L)(`${Math.floor(p / 60)} giờ ${p % 60} phút`, `${Math.floor(p / 60)} h ${p % 60} min`);
}
export const ngayGio = (s: string, L: L) => new Date(s).toLocaleString(L === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const ngayNgan = (s: string, L: L) => new Date(s).toLocaleDateString(L === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit' });

/** Hộp thoại: nền mờ, Esc đóng, giữ tiêu điểm bên trong, trả tiêu điểm về nút đã mở. */
export function Hop({ nhan, dong, children, lop, nhanDong }: { nhan: string; dong: () => void; children: ReactNode; lop?: string; nhanDong: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const dongRef = useRef(dong); dongRef.current = dong;
  useEffect(() => {
    const truoc = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const tim = () => [...(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]') ?? [])].filter((x) => x.offsetParent !== null);
    (el?.querySelector<HTMLElement>('[data-dau]') ?? tim()[0] ?? el)?.focus();
    const phim = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); dongRef.current(); return; }
      if (e.key !== 'Tab') return;
      const ds = tim(); if (!ds.length) return;
      const dau = ds[0]; const cuoi = ds[ds.length - 1];
      if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus(); }
      else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
    };
    document.addEventListener('keydown', phim, true);
    return () => { document.removeEventListener('keydown', phim, true); truoc?.focus?.(); };
  }, []);
  return (
    <>
      <button type="button" className={g.nenmo} aria-label={nhanDong} tabIndex={-1} onClick={dong} />
      <div ref={ref} className={lop ?? g.hop} role="dialog" aria-modal="true" aria-label={nhan} tabIndex={-1}>{children}</div>
    </>
  );
}

/** Bấm quay lại thì về đúng chỗ đang xem (EX-05): nhớ vị trí cuộn theo địa chỉ, trả lại khi danh sách đã vẽ xong. */
export function useNhoCuon(khoa: string, sanSang: boolean) {
  const daTra = useRef(false);
  useEffect(() => {
    if (!sanSang || daTra.current) return;
    daTra.current = true;
    try {
      const v = JSON.parse(sessionStorage.getItem(`pt-cuon:${khoa}`) || 'null') as { u: string; y: number } | null;
      if (v && v.u === window.location.pathname + window.location.search && v.y > 0) requestAnimationFrame(() => window.scrollTo(0, v.y));
    } catch { /* chế độ riêng tư */ }
  }, [khoa, sanSang]);
  useEffect(() => {
    const ghi = () => { try { sessionStorage.setItem(`pt-cuon:${khoa}`, JSON.stringify({ u: window.location.pathname + window.location.search, y: window.scrollY })); } catch { /* bỏ qua */ } };
    // Ghi lúc bấm liên kết (trước khi trang đổi) và lúc rời trang.
    const bam = (e: MouseEvent) => { if ((e.target as HTMLElement)?.closest?.('a[href]')) ghi(); };
    document.addEventListener('click', bam, true); window.addEventListener('pagehide', ghi);
    return () => { document.removeEventListener('click', bam, true); window.removeEventListener('pagehide', ghi); };
  }, [khoa]);
}

/** Đổi địa chỉ mà không tải lại, không thêm mục lịch sử. */
export function ghiDiaChi(b: Record<string, string | null | undefined>) {
  const u = new URL(window.location.href);
  for (const [k, v] of Object.entries(b)) { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }
  window.history.replaceState(window.history.state, '', u.pathname + (u.search || '') + u.hash);
}
