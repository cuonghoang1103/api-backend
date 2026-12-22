'use client';

/** Khoá phụ (Nền tảng A0, Giao tiếp, JLPT tự học): khung sách học chung, mặc bộ màu của tiếng mình theo nút "Phong cách học". */
import CoursePage from '@/components/sach-hoc/CoursePage';
import type { Course } from '@/components/sach-hoc/course';
import coDien from '@/components/sach-hoc/coDien.module.css';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { BaoDoiPhongCach, NutPhongCach } from './NutPhongCach';

export function KhoaPhu({ course, khoa, mau }: { course: Course; khoa: 'anh' | 'nhat'; /** Lớp màu của phong cách riêng (dia/khung hoặc ga/khung). */ mau: string }) {
  const { vo } = useVoGiaoDien(khoa);
  return (
    <>
      <BaoDoiPhongCach khoa={khoa} />
      <CoursePage course={course} khung={vo === 'moi' ? mau : `${coDien.coDien} ${coDien[khoa]}`} nutPhongCach={(lop) => <NutPhongCach khoa={khoa} vo={vo} lop={lop} />} />
    </>
  );
}
