import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tiếng Anh từ số 0 — Nền tảng A0 (28 ngày)',
  description: 'Bắt đầu tiếng Anh từ số 0: bảng chữ cái, phiên âm IPA, các âm người Việt hay sai, mẫu câu nói ngay, tự giới thiệu và phỏng vấn thực tập IT — mỗi ngày 30–45 phút, có âm thanh, máy chấm phát âm và đáp án.',
  alternates: { canonical: 'https://cuongthai.com/language/en/nen-tang' },
};

export default function NenTangLayout({ children }: { children: React.ReactNode }) {
  return children;
}
