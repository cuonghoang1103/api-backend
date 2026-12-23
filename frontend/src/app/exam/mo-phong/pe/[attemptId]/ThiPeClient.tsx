'use client';

/** Giữ tên cũ cho app máy tính (features/exam/moPhongTuyen.tsx): cùng một phòng thi. */
import PhongThi from '@/components/phongThi/PhongThi';

export default function ThiPeClient({ attemptId }: { attemptId: number }) {
  return <PhongThi luot={attemptId} />;
}
