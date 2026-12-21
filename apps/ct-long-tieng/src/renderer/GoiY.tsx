/**
 * Gợi ý khi rê chuột: mọi phần tử có `data-goi-y="Tên — mô tả (phím)"` hiện một bong bóng nhỏ sau 450 ms, đặt
 * bằng toạ độ cố định nên không bị cột cuộn cắt mất (CSS ::after thì bị). Một bộ nghe duy nhất cho cả app.
 */
import { useEffect, useState } from 'react';
import { ngayCucBo } from '../shared/thoiQuen';
import { chuBiCat, type KieuCat, type NutDo } from './chuBiCat';

const kieuCatCua = (n: NutDo): KieuCat => {
  const cs = getComputedStyle(n as unknown as Element);
  if (cs.textOverflow === 'ellipsis' && cs.overflowX !== 'visible') return 'ngang';
  const kep = cs.getPropertyValue('-webkit-line-clamp');
  return kep && kep !== 'none' ? 'dong' : null;
};

export function GoiYRe() {
  const [goiY, datGoiY] = useState<{ chu: string; x: number; y: number; duoi: boolean } | null>(null);
  useEffect(() => {
    let hen = 0;
    let dang: Element | null = null;
    const vao = (e: MouseEvent) => {
      const goc = e.target as HTMLElement | null;
      const coGoiY = goc?.closest?.('[data-goi-y]') ?? null;
      // UIDOC2112: không có gợi ý riêng ⇒ nhãn bị cắt "…" hiện chữ đầy đủ.
      const cat = coGoiY ? null : chuBiCat(goc, kieuCatCua);
      const el = coGoiY ?? (cat ? goc : null);
      if (el === dang) return;
      dang = el;
      window.clearTimeout(hen);
      datGoiY(null);
      if (!el) return;
      hen = window.setTimeout(() => {
        const chu = coGoiY ? el.getAttribute('data-goi-y') : cat;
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
      {(() => { const { chu, phim } = tachPhimTat(goiY.chu); return <>{chu}{phim.map((k) => <kbd key={k}>{k}</kbd>)}</>; })()}
    </div>
  );
}

const PHIM = /^[⌘⇧⌥⌃]*(?:[A-Z0-9]|F\d{1,2}|Space|Esc|Enter|Tab|⌫|⌦|←|→|↑|↓|[,.\/\[\]=+-])$/;
/**
 * Tách phím tắt ở cuối gợi ý — "Tách clip (S hoặc ⌘B)" ⇒ chữ "Tách clip" + phím [S, ⌘B] — để bong bóng vẽ phím
 * thành ô <kbd> như Final Cut / Resolve. Ngoặc cuối chứa chữ thường ("giữ ⌥ khi kéo…") thì giữ nguyên làm chữ.
 */
export function tachPhimTat(goc: string): { chu: string; phim: string[] } {
  const m = /\s*\(([^()]{1,30})\)\s*$/.exec(goc);
  if (!m) return { chu: goc, phim: [] };
  const phim = m[1].split(/\s+hoặc\s+|,\s+|\s+·\s+|\s+\/\s+/).map((x) => x.trim()).filter(Boolean);
  if (!phim.length || !phim.every((k) => PHIM.test(k))) return { chu: goc, phim: [] };
  return { chu: goc.slice(0, m.index), phim };
}

// ── Chuỗi ngày làm video (lưu trong máy) ───────────────────────────────────

const KHOA_CHUOI = 'ct-studio-ngay-xuat';

/** Ghi nhận hôm nay đã xuất một video (gọi khi xuất xong). */
export function ghiNgayXuat(d = new Date()): void {
  const ds = docNgayXuat();
  const n = ngayCucBo(d);
  const so = docSoBan();
  so[n] = (so[n] ?? 0) + 1;
  localStorage.setItem(KHOA_SO_BAN, JSON.stringify(so));
  if (!ds.includes(n)) localStorage.setItem(KHOA_CHUOI, JSON.stringify([...ds, n].slice(-400)));
}

const KHOA_SO_BAN = 'ct-studio-so-ban-xuat';

/** Số bản xuất theo ngày (thống kê). */
export function docSoBan(): Record<string, number> {
  try { const v = JSON.parse(localStorage.getItem(KHOA_SO_BAN) ?? '{}'); return v && typeof v === 'object' ? v as Record<string, number> : {}; } catch { return {}; }
}

export function docNgayXuat(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_CHUOI) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch { return []; }
}
