'use client';

/**
 * Cổng của mọi trang /music/* (22/12/2026). Hỏi quyền TRƯỚC khi dựng trang con, nên người chưa được nghe không thoáng thấy
 * tên bài, bìa hay thanh phát. Máy chủ vẫn là chốt thật (`middleware/congNhac.ts`); đây chỉ là phần nhìn.
 *
 * Trang KHÔNG đi qua cổng: Không gian (học và thư giãn) — mọi người luôn dùng được.
 */
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useMusicAccess } from '@/hooks/useMusicAccess';
import { useAuthStore } from '@/store/authStore';
import { xinVe } from '@/lib/veNhac';

const MO_CHO_MOI_NGUOI = ['/music/khong-gian'];

export default function CongTrangNhac({ children }: { children: React.ReactNode }) {
  const duong = usePathname() ?? '';
  const mo = MO_CHO_MOI_NGUOI.some((p) => duong === p || duong.startsWith(`${p}/`));
  if (mo) return <>{children}</>;
  return <CoCong>{children}</CoCong>;
}

function CoCong({ children }: { children: React.ReactNode }) {
  const { hasAccess, isLoading, mode } = useMusicAccess();
  const choPro = mode === 'PRO';
  const daDangNhap = useAuthStore((s) => s.isAuthenticated);
  // Lấy sẵn vé nghe: bấm phát bài đầu tiên không phải chờ mạng.
  useEffect(() => { if (hasAccess) void xinVe(); }, [hasAccess]);

  if (isLoading) return <div className="min-h-screen" style={{ background: 'var(--bg-page, var(--bg-primary))' }} aria-busy="true" />;
  if (hasAccess) return <>{children}</>;
  return (
    <main className="flex min-h-screen items-center justify-center px-5 pb-24 pt-28">
      <div className="w-full max-w-md text-center">
        <Lock className="mx-auto h-9 w-9 text-ct-text-3" aria-hidden />
        <h1 className="mt-5 font-ct-heading text-ct-h3 text-ct-text">{choPro ? 'Trang nhạc dành cho thành viên Pro' : 'Trang nhạc đang đóng'}</h1>
        <p className="mt-2 text-ct-body text-ct-text-2">
          {choPro
            ? 'Thư viện, playlist và phòng nghe chung mở khi tài khoản có Pro. Nếu bạn từng có Pro, playlist cũ vẫn được giữ.'
            : 'Hiện chỉ người được cấp riêng mới vào được. Playlist bạn từng tạo vẫn được giữ.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {choPro && <Link href="/pro" className="inline-flex min-h-11 items-center rounded-xl bg-ct-accent px-5 text-ct-sm font-semibold text-ct-on-accent">Xem gói Pro</Link>}
          {!daDangNhap && (
            <Link href={`/login?redirect=${encodeURIComponent('/music')}`} className="inline-flex min-h-11 items-center rounded-xl border border-ct-border px-5 text-ct-sm font-semibold text-ct-text">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
