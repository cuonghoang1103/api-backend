import type { Metadata } from 'next';

/** Nguyên mẫu — chưa gắn menu, chưa cho máy tìm kiếm lập chỉ mục. */
export const metadata: Metadata = {
  title: 'Trò chơi học ngoại ngữ — CT Language (nguyên mẫu)',
  description: 'Vừa học vừa chơi vừa nhớ: Gấu Câu Chữ, Gấu Tai Thính — từ vựng Dekiru Bài 1–10 có ảnh và giọng đọc.',
  robots: { index: false, follow: false },
};

export default function TroChoiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
