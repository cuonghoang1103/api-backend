/**
 * Gợi ý khi rê chuột: mọi phần tử có `data-goi-y="Tên — mô tả (phím)"` hiện một bong bóng nhỏ sau 450 ms, đặt
 * bằng toạ độ cố định nên không bị cột cuộn cắt mất (CSS ::after thì bị). Một bộ nghe duy nhất cho cả app.
 */
import { useEffect, useState } from 'react';
import { ngayCucBo } from '../shared/thoiQuen';

export function GoiYRe() {
  const [goiY, datGoiY] = useState<{ chu: string; x: number; y: number; duoi: boolean } | null>(null);
  useEffect(() => {
    let hen = 0;
    let dang: Element | null = null;
    const vao = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-goi-y]') ?? null;
      if (el === dang) return;
      dang = el;
      window.clearTimeout(hen);
      datGoiY(null);
      if (!el) return;
      hen = window.setTimeout(() => {
        const chu = el.getAttribute('data-goi-y');
        if (!chu || !document.contains(el)) return;
        const r = el.getBoundingClientRect();
        const duoi = r.top < 60;
        datGoiY({ chu, x: Math.min(window.innerWidth - 12, Math.max(12, r.left + r.width / 2)), y: duoi ? r.bottom + 6 : r.top - 6, duoi });
      }, 450);
    };
    const an = () => { window.clearTimeout(hen); dang = null; datGoiY(null); };
    document.addEventListener('mouseover', vao);
    document.addEventListener('pointerdown', an, true);
    window.addEventListener('blur', an);
    return () => {
      window.clearTimeout(hen);
      document.removeEventListener('mouseover', vao);
      document.removeEventListener('pointerdown', an, true);
      window.removeEventListener('blur', an);
    };
  }, []);
  if (!goiY) return null;
  return (
    <div className={`bong-goi-y${goiY.duoi ? ' duoi' : ''}`} role="tooltip" style={{ left: goiY.x, top: goiY.y }}>
      {goiY.chu}
    </div>
  );
}

// ── Chuỗi ngày làm video (lưu trong máy) ───────────────────────────────────

const KHOA_CHUOI = 'ct-studio-ngay-xuat';

/** Ghi nhận hôm nay đã xuất một video (gọi khi xuất xong). */
export function ghiNgayXuat(d = new Date()): void {
  const ds = docNgayXuat();
  const n = ngayCucBo(d);
  if (!ds.includes(n)) localStorage.setItem(KHOA_CHUOI, JSON.stringify([...ds, n].slice(-400)));
}

export function docNgayXuat(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_CHUOI) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch { return []; }
}
