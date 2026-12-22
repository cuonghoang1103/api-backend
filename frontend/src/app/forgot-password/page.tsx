import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { ForgotPasswordForm } from './ForgotPasswordForm';

// Force dynamic rendering to avoid Suspense/prerender issues
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

// Trang vốn đã động ⇒ đọc cookie ngôn ngữ được: tên tab khớp ngôn ngữ của trang. Đuôi "| CuongThai" do layout gốc thêm.
export function generateMetadata(): Metadata {
  const vi = cookies().get('locale')?.value === 'vi';
  return {
    title: vi ? 'Quên mật khẩu' : 'Forgot password',
    description: vi ? 'Đặt lại mật khẩu tài khoản CuongThai.' : 'Reset the password of your CuongThai account.',
    robots: { index: false, follow: false },
  };
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
