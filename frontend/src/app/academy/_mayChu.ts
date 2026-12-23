import { cookies } from 'next/headers';
import { QueryClient, dehydrate, type DehydratedState } from '@tanstack/react-query';
import { academyKeys } from '@/lib/academyKeys';
import { rutKy, rutMonHoc } from '@/lib/academyCongKhai';
import { coCookiePhien } from '@/lib/khoaTonTai';
import { getServerApiBaseUrl } from '@/lib/server-api';

async function lay(duong: string): Promise<unknown> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/${duong}`, {
      headers: { accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(4000),
    });
    return r.ok ? ((await r.json())?.data ?? null) : null;
  } catch { return null; }
}

/**
 * 9 kỳ + môn của từng kỳ, nạp sẵn vào React Query cho khách và Google (24/12/2026). `undefined` ⇒ trang tự tải như trước: đã đăng
 * nhập (tiến độ, ngành đã chọn tới sau sẽ làm trang nhảy) hoặc backend lỗi. Thiếu một kỳ cũng bỏ cả gói — thà vòng chờ như
 * cũ còn hơn số môn sai. Đọc cookie TRƯỚC ⇒ lúc build Next dừng ở đây, không gọi backend.
 */
export async function layAcademy(): Promise<DehydratedState | undefined> {
  if (coCookiePhien(cookies().toString())) return undefined;
  const ky = rutKy(await lay('academy/semesters'));
  if (!ky.length) return undefined;
  const mon = await Promise.all(ky.map((k) => lay(`courses/semester/${k.id}?gon=1`)));
  if (mon.some((m) => !Array.isArray(m))) return undefined;
  const qc = new QueryClient();
  // updatedAt: 1 ⇒ coi là cũ: trình duyệt tải bản đủ ngay, lặng lẽ thay vào.
  qc.setQueryData(academyKeys.semesters(), ky, { updatedAt: 1 });
  ky.forEach((k, i) => qc.setQueryData(academyKeys.coursesBySemester(k.id), rutMonHoc(mon[i]), { updatedAt: 1 }));
  return dehydrate(qc);
}
