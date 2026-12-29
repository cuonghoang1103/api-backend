'use client';

/**
 * Trang học khi CHƯA có quyền học cả khoá (khách, hoặc đã đăng nhập mà khoá cần mua / cần mã) — 22/12/2026.
 *  - `KhoaBaiHoc` (mặc định): thay cho nội dung bài ngoài phần học thử. "Bài tiếp" sau bài thử cuối dẫn tới đây.
 *  - `NhacHocThu`: dải mời ở đầu bài học thử.
 * Chỉ là lớp giao diện: nội dung bài khoá không hề được máy chủ gửi về — luật ở src/services/course/hocThu.ts.
 */
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { kemQuayVe } from '@/lib/duongQuayVe';

interface Props {
  slug: string;
  lessonId: number;
  locale: 'vi' | 'en';
  daDangNhap: boolean;
  /** 'FREE' | 'PRO' | 'PAID' | 'CODE' (chế độ đang hiệu lực do máy chủ tính) — quyết lời mời. */
  accessType?: string | null;
}

type Kieu = 'khachFree' | 'khachMo' | 'khachPro' | 'pro' | 'mua' | 'ma';
const kieuMoi = (p: Props): Kieu => {
  const loai = String(p.accessType ?? 'FREE').toUpperCase();
  if (!p.daDangNhap) return loai === 'FREE' ? 'khachFree' : loai === 'PRO' ? 'khachPro' : 'khachMo';
  return loai === 'CODE' ? 'ma' : loai === 'PRO' ? 'pro' : 'mua';
};

const CHU: Record<'vi' | 'en', {
  khoa: Record<Kieu, [tieuDe: string, moTa: string]>; thu: Record<Kieu, string>;
  dangKy: string; dangNhap: string; xemKhoa: string; nhapMa: string; xemPro: string;
}> = {
  vi: {
    khoa: {
      khachFree: ['Đăng ký miễn phí để học tiếp', 'Bài này nằm ngoài phần học thử. Tạo tài khoản là mở toàn bộ khoá này, không mất phí. Đăng nhập xong bạn quay lại đúng bài này.'],
      khachMo: ['Đăng ký tài khoản để học tiếp', 'Bài này nằm ngoài phần học thử. Khoá này cần mua hoặc nhập mã sau khi đăng nhập. Đăng nhập xong bạn quay lại đúng bài này.'],
      khachPro: ['Đăng ký tài khoản để học tiếp', 'Bài này nằm ngoài phần học thử. Khoá này dành cho tài khoản Pro. Đăng nhập xong bạn quay lại đúng bài này.'],
      pro: ['Khoá này dành cho tài khoản Pro', 'Bài này nằm ngoài phần học thử. Các bài còn lại mở khi tài khoản của bạn là Pro.'],
      mua: ['Mở khoá học để học tiếp', 'Bài này nằm ngoài phần học thử. Các bài còn lại mở sau khi bạn mua khoá hoặc nhập mã kích hoạt.'],
      ma: ['Nhập mã kích hoạt để học tiếp', 'Bài này nằm ngoài phần học thử. Các bài còn lại mở sau khi bạn nhập mã kích hoạt ở trang khoá học.'],
    },
    thu: {
      khachFree: 'Bạn đang học thử, chưa cần tài khoản. Đăng ký miễn phí để học cả khoá và lưu tiến độ.',
      khachMo: 'Bạn đang học thử, chưa cần tài khoản. Đăng ký để mở khoá này và lưu tiến độ.',
      khachPro: 'Bạn đang học thử, chưa cần tài khoản. Các bài còn lại dành cho tài khoản Pro.',
      pro: 'Đây là bài học thử. Các bài còn lại dành cho tài khoản Pro.',
      mua: 'Đây là bài học thử. Mở khoá học để học các bài còn lại và lưu tiến độ.',
      ma: 'Đây là bài học thử. Nhập mã kích hoạt để học các bài còn lại và lưu tiến độ.',
    },
    dangKy: 'Đăng ký', dangNhap: 'Đăng nhập', xemKhoa: 'Xem cách mở khoá học', nhapMa: 'Nhập mã', xemPro: 'Xem gói Pro',
  },
  en: {
    khoa: {
      khachFree: ['Sign up free to keep learning', 'This lesson is outside the preview. An account opens this whole course at no cost, and brings you straight back to this lesson.'],
      khachMo: ['Create an account to keep learning', 'This lesson is outside the preview. After logging in, buy this course or enter a code to open it. You will come straight back to this lesson.'],
      khachPro: ['Create an account to keep learning', 'This lesson is outside the preview. This course is for Pro accounts. You will come straight back to this lesson after logging in.'],
      pro: ['This course is for Pro accounts', 'This lesson is outside the preview. The remaining lessons open when your account is Pro.'],
      mua: ['Unlock the course to keep learning', 'This lesson is outside the preview. The remaining lessons open once you buy the course or enter an activation code.'],
      ma: ['Enter your activation code to keep learning', 'This lesson is outside the preview. The remaining lessons open once you enter an activation code on the course page.'],
    },
    thu: {
      khachFree: 'You are previewing this course, no account needed. Sign up free to take the whole course and save your progress.',
      khachMo: 'You are previewing this course, no account needed. Sign up to unlock it and save your progress.',
      khachPro: 'You are previewing this course, no account needed. The remaining lessons are for Pro accounts.',
      pro: 'This is a preview lesson. The remaining lessons are for Pro accounts.',
      mua: 'This is a preview lesson. Unlock the course to open the rest and save your progress.',
      ma: 'This is a preview lesson. Enter an activation code to open the rest and save your progress.',
    },
    dangKy: 'Sign up', dangNhap: 'Log in', xemKhoa: 'See how to unlock', nhapMa: 'Enter code', xemPro: 'See Pro',
  },
};

function NutMoi({ nho = false, ...p }: Props & { nho?: boolean }) {
  const c = CHU[p.locale];
  const co = nho ? 'sm' : 'md';
  if (p.daDangNhap) {
    const k = kieuMoi(p);
    return (
      <Button variant={nho ? 'secondary' : 'primary'} size={co} href={k === 'pro' ? '/pro' : `/courses/${p.slug}#dang-ky`}>
        {k === 'pro' ? c.xemPro : k === 'ma' ? c.nhapMa : c.xemKhoa}
      </Button>
    );
  }
  const ve = `/courses/${p.slug}/learn?lessonId=${p.lessonId}`;
  return (
    <>
      <Button variant={nho ? 'secondary' : 'primary'} size={co} href={kemQuayVe('/register', ve)} prefetch={false}>{c.dangKy}</Button>
      <Button variant={nho ? 'ghost' : 'secondary'} size={co} href={kemQuayVe('/login', ve)} prefetch={false}>{c.dangNhap}</Button>
    </>
  );
}

export default function KhoaBaiHoc(p: Props) {
  const [tieuDe, moTa] = CHU[p.locale].khoa[kieuMoi(p)];
  return (
    <section className="mt-6 rounded-ct-lg border border-ct-border bg-ct-surface p-6 sm:p-8">
      <Lock size={24} aria-hidden="true" className="text-ct-text-3" />
      <h2 className="mt-4 text-ct-h4 font-semibold text-ct-text">{tieuDe}</h2>
      <p className="mt-2 text-ct-body text-ct-text-2">{moTa}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2"><NutMoi {...p} /></div>
    </section>
  );
}

export function NhacHocThu(p: Props) {
  return (
    <aside className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-ct-lg border border-ct-border bg-ct-surface p-4">
      <p className="min-w-0 flex-1 basis-64 text-ct-sm text-ct-text-2">{CHU[p.locale].thu[kieuMoi(p)]}</p>
      <div className="flex shrink-0 flex-wrap items-center gap-2"><NutMoi {...p} nho /></div>
    </aside>
  );
}
