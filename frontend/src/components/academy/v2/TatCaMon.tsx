import type { Course, Semester } from '@/types';
import TatCaLienKet from '@/components/common/TatCaLienKet';
import { pickLang } from '@/lib/utils';
import { giaiMa, tenHocKy, type NgonNgu } from './chuAcademyV2';

/** "Tất cả môn theo học kỳ (N)" ở cuối /academy và sơ đồ môn: trang chỉ hiện một kỳ mỗi lúc, đây là chỗ thấy hết. */
export default function TatCaMon({ semesters, coursesBySemester, nn, className }: {
  semesters: Semester[]; coursesBySemester: Record<number, Course[]>; nn: NgonNgu; className?: string;
}) {
  const nhom = semesters.map((k) => ({
    ten: tenHocKy(k.name, nn),
    ds: (coursesBySemester[k.id] ?? []).map((m) => ({ href: `/courses/${m.slug}`, ten: [m.courseCode, giaiMa(pickLang(m.title, nn))].filter(Boolean).join(' · ') })),
  }));
  const tong = nhom.reduce((n, k) => n + k.ds.length, 0);
  return <TatCaLienKet className={className} tieuDe={nn === 'en' ? `All subjects by term (${tong})` : `Tất cả môn theo học kỳ (${tong})`} nhom={nhom} />;
}
