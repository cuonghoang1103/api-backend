import type { Metadata } from 'next';

// Client pages can't export metadata, so the SEO lives here in the server layout
// (same pattern as /language, /exp-hub). No canonical here: a layout's canonical is inherited by /interview/drill,
// /history, /session, /report and would declare them duplicates of /interview — it lives in page.tsx.
export const metadata: Metadata = {
  title: 'Interview Simulator — Luyện phỏng vấn kỹ thuật',
  description:
    'Luyện phỏng vấn kỹ thuật (Node.js, Database, System Design, Behavioral…) với ngân hàng câu hỏi có đáp án mẫu và rubric. Tự chấm, máy chỉ ra ý còn thiếu, hoàn toàn miễn phí.',
  openGraph: {
    title: 'Interview Simulator — Luyện phỏng vấn kỹ thuật',
    description: 'Mock interview với đáp án mẫu, rubric và tự đánh giá. Miễn phí, không cần AI.',
    type: 'website',
  },
};

export default function InterviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
