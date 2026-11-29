import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Trò chơi học ngoại ngữ — CT Language',
  description: 'Vừa học vừa chơi vừa nhớ: Gấu Câu Chữ, Gấu Tai Thính, Gấu Đối Đáp — tiếng Nhật (Dekiru), tiếng Trung, tiếng Anh; từ có ảnh, giọng đọc, sổ nhớ lặp lại ngắt quãng.',
};

export default function TroChoiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
