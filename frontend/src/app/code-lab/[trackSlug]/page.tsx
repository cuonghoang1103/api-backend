import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { coCookiePhien } from '@/lib/khoaTonTai';
import { layMon } from '../_mayChu';
import TrangMonClient from './TrangMonClient';

/**
 * Trang một môn (24/12/2026): máy chủ vẽ sẵn mục lục + danh sách bài cho khách và Google.
 *
 * Người đã đăng nhập nhận `banDau = null` ⇒ trang chạy Y NHƯ trước (tải lộ trình kèm tiến độ rồi mới vẽ): đưa bản công khai
 * trước thì tiến độ, nút Phòng Lab sẽ nhảy ra sau một nhịp. Mã 404 của lượt tải trang do middleware đặt; `notFound()` ở đây
 * lo điều hướng trong app. Lỗi tạm ⇒ `banDau = null`, trình duyệt tự tải lại.
 */
export default async function TrangMon({ params }: { params: { trackSlug: string } }) {
  const { mon, trangThai } = await layMon(params.trackSlug);
  const coPhien = coCookiePhien(cookies().toString());
  if (trangThai === 'khong-co' && !coPhien) notFound();
  return <TrangMonClient banDau={coPhien ? null : mon} />;
}
