import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bắc cầu nghe–nói tiếng Anh A1 → A2',
  description: 'Nối từ câu đơn tới nói liền một phút: nghe chậm rồi nghe tốc độ thường, nói theo cụm, thay từ, trả lời câu hỏi bất ngờ, tự nói có ghi âm. Lộ trình 20 ngày, đã có Ngày 1–15, phần còn lại đang soạn.',
  alternates: { canonical: 'https://cuongthai.com/language/en/bac-cau' },
};

export default function BacCauLayout({ children }: { children: React.ReactNode }) {
  return children;
}
