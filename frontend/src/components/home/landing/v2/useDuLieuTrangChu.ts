'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { Enrollment } from '@/types';
import {
  DU_LIEU_RONG,
  demKyAcademy,
  tomTatChuongTrinh,
  tomTatLoTrinh,
  tomTatThongKe,
  type DuLieuTrangChu,
} from './duLieuTrangChu';

// `fetch` thẳng (không qua `@/lib/api`): trang chủ là trang vào nhiều nhất, không đáng kéo axios + cả tệp api (~110 KB).
const layData = (duong: string): Promise<unknown> =>
  fetch(`/api/v1${duong}`, { credentials: 'include', headers: { accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { data?: unknown } | null) => j?.data ?? null)
    .catch(() => null);

/**
 * Bản máy chủ dựng sẵn (ISR) là nguồn chính. Phần nào máy chủ chưa có (lần dựng lúc `next build`, backend chậm)
 * thì trình duyệt gọi lại đúng phần đó — chỉ GET công khai, không ghi gì.
 */
export function useDuLieuTrangChu(banDau: DuLieuTrangChu | undefined): DuLieuTrangChu {
  const [duLieu, setDuLieu] = useState<DuLieuTrangChu>(banDau ?? DU_LIEU_RONG);

  useEffect(() => {
    const d = banDau ?? DU_LIEU_RONG;
    let huy = false;
    const viec: Promise<void>[] = [];
    const ghep = (phan: Partial<DuLieuTrangChu>) => {
      if (!huy) setDuLieu((cu) => ({ ...cu, ...phan }));
    };
    if (!d.chuongTrinh) {
      viec.push(layData('/courses/chuong-trinh').then((x) => ghep({ chuongTrinh: tomTatChuongTrinh(x as never) })));
    }
    if (!d.loTrinh) {
      viec.push(layData('/roadmaps').then((x) => ghep({ loTrinh: tomTatLoTrinh(x as never) })));
    }
    if (!d.thongKe) {
      viec.push(
        Promise.all([layData('/code-lab/stats'), layData('/about/stats')]).then(([cl, ab]) =>
          ghep({ thongKe: tomTatThongKe(cl, ab) }),
        ),
      );
    }
    if (d.soKyAcademy == null) {
      viec.push(layData('/academy/semesters').then((x) => ghep({ soKyAcademy: demKyAcademy(x) })));
    }
    void Promise.all(viec);
    return () => {
      huy = true;
    };
  }, [banDau]);

  return duLieu;
}

export interface MucHocTiep {
  slug: string;
  ten: string;
  baiCuoi: string;
  phanTram: number;
  anh: string | null;
  href: string;
}

/** Khoá đang học dở của người đã đăng nhập (mới mở gần nhất trước). `null` = khách / chưa biết. */
export function useHocTiep(): { daDangNhap: boolean; muc: MucHocTiep[]; dangTai: boolean } {
  const daDangNhap = useAuthStore((s) => s.isAuthenticated);
  const [muc, setMuc] = useState<MucHocTiep[]>([]);
  /**
   * Đang chờ `/courses/my` (21/12/2026). Thiếu cờ này thì hero vẽ "Choose a course / See roadmaps" trong lúc chờ rồi đổi
   * sang "Continue learning / Courses I wrote" — nút nhảy dưới con trỏ, bấm nhầm. Trong lúc chờ hero giữ chỗ trung tính.
   */
  const [dangTai, setDangTai] = useState(false);

  useEffect(() => {
    if (!daDangNhap) {
      setMuc([]);
      setDangTai(false);
      return;
    }
    let huy = false;
    setDangTai(true);
    // Trần chờ 1,5 s (21/12/2026): backend chậm thì hero hiện CTA mặc định thay vì ô giữ chỗ trống mãi (user thấy
    // "khung đen" ~26 s). Kết quả về muộn vẫn cập nhật dải "Học tiếp" bên dưới.
    const tran = setTimeout(() => {
      if (!huy) setDangTai(false);
    }, 1500);
    layData('/courses/my')
      .then((x) => {
        const ds = (Array.isArray(x) ? x : []) as Enrollment[];
        const dangHoc = ds
          .filter((e) => e.courseSlug && (e.progressPercent ?? 0) < 100)
          .sort((a, b) => Date.parse(b.lastAccessedAt || b.enrolledAt || '') - Date.parse(a.lastAccessedAt || a.enrolledAt || ''))
          .slice(0, 3)
          .map<MucHocTiep>((e) => ({
            slug: e.courseSlug,
            ten: e.courseTitle,
            baiCuoi: e.lastLessonTitle ?? '',
            phanTram: Math.max(0, Math.min(100, Math.round(e.progressPercent ?? 0))),
            anh: e.courseThumbnail ?? null,
            href: `/courses/${e.courseSlug}/learn${e.lastLessonId ? `?lessonId=${e.lastLessonId}` : ''}`,
          }));
        if (!huy) { setMuc(dangHoc); setDangTai(false); }
      })
      .catch(() => {
        if (!huy) { setMuc([]); setDangTai(false); }
      });
    return () => {
      huy = true;
      clearTimeout(tran);
    };
  }, [daDangNhap]);

  return { daDangNhap, muc, dangTai };
}
