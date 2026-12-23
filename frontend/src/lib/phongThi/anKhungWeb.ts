'use client';

import { useEffect } from 'react';

/** Gắn lớp lên <html> khi đang ở trong phòng thi: `kin` ẩn thanh web, `tinhGio` ẩn thêm nút CuongMini nổi (EX-10). */
export function useAnKhungWeb(kin: boolean, tinhGio: boolean): void {
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('phong-thi-kin', kin);
    c.toggle('phong-thi-tinh-gio', kin && tinhGio);
    return () => { c.remove('phong-thi-kin', 'phong-thi-tinh-gio'); };
  }, [kin, tinhGio]);
}
