import { permanentRedirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/** Lượt mở từ liên kết cũ: cùng một phòng thi. */
export default function LuotCu({ params }: { params: { attemptId: string } }) {
  permanentRedirect(`/exam/phong/${encodeURIComponent(params.attemptId)}`);
}
