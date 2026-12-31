import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BaiViet from '@/components/dien-dan/BaiViet';

/** Bài do thành viên viết ⇒ không cho máy tìm kiếm lưu lại (người đăng xoá là mất hẳn, tin rác cũng không có đất). */
export const metadata: Metadata = { title: 'Tìm nhóm đồ án', robots: { index: false, follow: true } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
  return <BaiViet key={id} id={Number(id)} />;
}
