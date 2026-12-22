'use client';

/**
 * Bài kiểu giáo trình trong bảng chi tiết của sơ đồ khoá: tự tải, chờ thì có khung, bài chưa có gì hoặc tải hỏng thì hiện
 * `duPhong` (bảng 4 ý cũ). Bề rộng do nơi đặt quyết — ruột tự đổi bố cục.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { coursesApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import GiaoTrinh from './GiaoTrinh';
import type { GiaoTrinhBai } from './kieu';

const nho = new Map<string, GiaoTrinhBai>();

export default function BangGiaoTrinh({ khoa, bai, ngon, duPhong, onCo }: {
  khoa: string; bai: number; ngon: 'vi' | 'en'; duPhong: ReactNode;
  /** Báo cho vỏ biết bài có trang giáo trình (để hiện nút Mở rộng). */
  onCo?: (co: boolean) => void;
}) {
  const dangNhap = useAuthStore((s) => s.isAuthenticated);
  const ma = `${khoa}:${bai}:${ngon}:${dangNhap ? 1 : 0}`;
  const [st, setSt] = useState<{ ma: string; d: GiaoTrinhBai | null } | null>(() => (nho.has(ma) ? { ma, d: nho.get(ma)! } : null));
  useEffect(() => {
    if (nho.has(ma)) { setSt({ ma, d: nho.get(ma)! }); return; }
    let song = true;
    coursesApi.getGiaoTrinh(khoa, bai, ngon)
      .then((r) => { const d = (r.data?.data as GiaoTrinhBai | null) ?? null; if (d) { nho.set(ma, d); if (nho.size > 40) nho.delete(nho.keys().next().value as string); } if (song) setSt({ ma, d }); })
      .catch(() => { if (song) setSt({ ma, d: null }); });
    return () => { song = false; };
  }, [ma, khoa, bai, ngon]);
  const d = st?.ma === ma ? st.d : undefined;
  const co = !!d?.coNoiDung && !d.dangSoan;
  useEffect(() => { onCo?.(co); }, [co, onCo]);
  if (d === undefined) {
    return (
      <div aria-busy="true" aria-label={ngon === 'en' ? 'Loading the lesson' : 'Đang tải bài'} className="space-y-3 motion-safe:animate-pulse">
        <div className="aspect-video w-full rounded-xl" style={{ background: 'var(--bg-surface)' }} />
        {[92, 78, 86, 60].map((w) => <div key={w} className="h-4 rounded" style={{ width: `${w}%`, background: 'var(--bg-surface)' }} />)}
      </div>
    );
  }
  return co ? <GiaoTrinh bai={d!} ngon={ngon} daDangNhap={dangNhap} duongVe={`/courses/${khoa}/giao-trinh/${d!.slug ?? bai}`} /> : <>{duPhong}</>;
}
