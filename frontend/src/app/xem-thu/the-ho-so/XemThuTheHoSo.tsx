'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { socialUserApi } from '@/lib/api';
import { TheHoSo, NoiDungTheHoSo, type HoSoTomTat } from '@/components/common/hoSo/TheHoSo';
import { NhanVaiTro } from '@/components/common/hoSo/NhanVaiTro';

/** Hồ sơ mẫu (không phải người thật) để thấy đủ các biến thể nhãn. */
const MAU: HoSoTomTat[] = [
  { id: 900001, username: 'minhanh.dev', displayName: 'Minh Anh', roles: ['ROLE_USER'], isPro: true, isOnline: true, createdAt: '2026-03-02T00:00:00Z', jobTitle: 'Sinh viên SE · thực tập Frontend', followerCount: 128, followingCount: 64, postCount: 23 },
  { id: 900002, username: 'tuan_backend', displayName: 'Tuấn Nguyễn', roles: ['ROLE_USER'], isPro: false, isOnline: false, createdAt: '2025-11-18T00:00:00Z', bio: 'Đang học Spring Boot, thích viết blog ngắn về lỗi mình gặp.', followerCount: 12, followingCount: 40, postCount: 4 },
];

export default function XemThuTheHoSo() {
  const sp = useSearchParams();
  const id = Number(sp.get('id') || 1);
  const q = useQuery({
    queryKey: ['xem-thu-ho-so', id],
    queryFn: async () => ((await socialUserApi.getProfile(id)).data as { data: HoSoTomTat }).data,
  });

  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 pt-24" style={{ color: 'var(--c-text)' }}>
      <h1 className="text-xl font-semibold">Xem thử: thẻ hồ sơ + nhãn vai trò</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--c-text-3)' }}>
        Dữ liệu thật từ <code>GET /users/{id}</code> (cột 1) và hồ sơ mẫu (cột 2–3). Rê chuột vào hàng tác giả bên dưới để thấy thẻ nổi.
      </p>

      <section className="mt-6 flex flex-wrap items-center gap-2" aria-label="Nhãn vai trò">
        <NhanVaiTro vaiTro="admin" />
        <NhanVaiTro vaiTro="pro" />
        <NhanVaiTro vaiTro="giangvien" />
        <NhanVaiTro vaiTro="bot" />
        <NhanVaiTro vaiTro="thanhvien" />
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-3" aria-label="Thẻ mở sẵn">
        <div className="ct-the-hs" style={{ position: 'relative' }}>
          <NoiDungTheHoSo hoSo={q.data ?? undefined} dangTai={q.isLoading} loi={q.isError} />
        </div>
        {MAU.map((h) => (
          <div key={h.id} className="ct-the-hs" style={{ position: 'relative' }}>
            <NoiDungTheHoSo hoSo={h} />
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl border p-4" style={{ borderColor: 'var(--c-border)', background: 'var(--c-surface)' }} aria-label="Hàng tác giả kiểu bài đăng">
        <div className="flex items-center gap-3">
          <TheHoSo userId={id} chamDeMo>
            <a href={`/profile/${id}`} className="block h-11 w-11 overflow-hidden rounded-full" data-neo-anh>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {q.data?.avatarUrl ? <img src={q.data.avatarUrl} alt="" className="h-full w-full object-cover" /> : <span className="block h-full w-full" style={{ background: 'var(--c-accent-soft)' }} />}
            </a>
          </TheHoSo>
          <div className="min-w-0">
            <TheHoSo userId={id} className="inline-flex min-w-0">
              <a href={`/profile/${id}`} className="font-semibold hover:underline" data-neo-ten>{q.data?.displayName || q.data?.username || '…'}</a>
            </TheHoSo>
            <div className="text-xs" style={{ color: 'var(--c-text-3)' }}>@{q.data?.username ?? '…'} · 2 giờ</div>
          </div>
        </div>
        <p className="mt-3 text-[15px]">Bài viết mẫu để thử thẻ hồ sơ khi rê chuột vào ảnh hoặc tên.</p>
      </section>
    </main>
  );
}
