/**
 * Tìm SÂN cho cảnh của mùa: một đoạn mép (mép trên thẻ, đường kẻ ngang, hoặc sân có sẵn `data-san-mua`) mà phía trên là khoảng trống đủ rộng, đủ cao.
 * Luật của chủ web 24/12/2026: trang trí không đè lên hay chạm vào chữ, nút ở bất cứ đâu. Không có chỗ thì không dựng cảnh.
 */
import { doTrong, matThanh } from '../v2/dieuKhien';
import { DX } from '../v2/tuyetDong';
import { chonCo, type CoCanh } from './choTrong';

export type { CoCanh };

export interface San { /** sân có sẵn trong trang thì dựng vào trong nó; null = đặt theo toạ độ trang */ trong: HTMLElement | null; /** mép trái và mép dưới của cảnh */ x: number; y: number; ti: number; bo: number; /** không có mép nào thấy được dưới chân ⇒ cảnh tự kẻ nét đất */ ao: boolean }
export interface Mep { x: number; w: number; y: number; trong: HTMLElement | null; ao?: boolean }

const ro = (m: string) => m !== 'transparent' && !/, 0\)$/.test(m);

/** Các mép ngang đáng xét trong khung nhìn, từ trên xuống. `the` nhận khung các thẻ: cảnh không được cắt ngang viền thẻ khác. */
function timMep(w: number, h: number, mat: number, the: DOMRect[]): Mep[] {
  const ra: Mep[] = []; for (const e of document.querySelectorAll<HTMLElement>('[data-san-mua]')) { const b = e.getBoundingClientRect(); if (b.width > 200 && b.bottom > mat + 60 && b.bottom < h + 120) ra.push({ x: b.left, w: b.width, y: b.bottom, trong: e }); }
  if (ra.length) return ra;
  const ao: Mep[] = [], ds = document.querySelectorAll<HTMLElement>('main section, main article, main a, main li, main div, main hr, main footer'), hang = new Map<number, [number, number]>();
  for (let i = 0; i < ds.length && i < 1800; i++) {
    const e = ds[i], b = e.getBoundingClientRect(); if (b.width < 180 || b.bottom < mat || b.top > h - 8 || b.left < -2 || b.right > w + 2 || b.height > h * 3) continue;
    const g = getComputedStyle(e), ke = parseFloat(g.borderTopWidth) > 0 && ro(g.borderTopColor); if (g.position === 'fixed' || g.position === 'sticky' || g.opacity === '0' || g.visibility === 'hidden') continue;
    // Khoảng trống phía trên một mục không có đường kẻ: đứng cách tiêu đề mục đó 18 px
    if (e.tagName === 'SECTION' && !ke && b.width > w * 0.45 && b.top > mat + 160 && ao.length < 4) ao.push({ x: b.left, w: b.width, y: b.top - 18, trong: null, ao: true });
    if (!(ke && b.width > w * 0.5) && !((parseFloat(g.borderTopLeftRadius) || 0) >= 6 && b.height >= 64 && (ke || ro(g.backgroundColor) || g.backgroundImage !== 'none'))) continue;
    if (b.height > 8) the.push(b); if (b.top < mat + 90) continue; const y = [...hang.keys()].find((k) => Math.abs(k - b.top) < 3) ?? b.top, c = hang.get(y); hang.set(y, c ? [Math.min(c[0], b.left), Math.max(c[1], b.right)] : [b.left, b.right]);
  }
  return [...[...hang].sort((a, b) => a[0] - b[0]).slice(0, 14).map(([y, [a, b]]) => ({ x: a, w: b - a, y, trong: null })), ...ao];
}
/** Vật phải tránh mà `doTrong` không thấy: linh vật (không nhận chuột) và chỗ trang tự đánh dấu. */
const CAN = '.cmr, [data-tranh-mua], .ai-robot-fab, .cm-vet';
export function timSan(ds: readonly CoCanh[]): San | null {
  const w = window.innerWidth, h = window.innerHeight, mat = matThanh(), cao = Math.max(...ds.map((c) => c.cao)) + 4, can = [...document.querySelectorAll(CAN)].filter((e) => !e.closest('[data-canh-mua]')).map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
  const the: DOMRect[] = []; let tot: { san: San; diem: number } | null = null;
  for (const m of timMep(w, h, mat, the)) {
    const t = doTrong(m.x, m.w, m.y, cao, 10); for (const b of can) if (b.bottom > m.y - cao && b.top < m.y + 6 && b.right > m.x && b.left < m.x + m.w) for (let i = Math.max(0, Math.floor((b.left - 8 - m.x) / DX)); i <= Math.min(t.length - 1, Math.ceil((b.right + 8 - m.x) / DX)); i++) t[i] = Math.min(t[i], Math.max(0, m.y - b.bottom));
    for (const b of the) if (b.bottom > m.y - cao && b.bottom < m.y - 1 && b.right > m.x && b.left < m.x + m.w) for (let i = Math.max(0, Math.floor((b.left - 4 - m.x) / DX)); i <= Math.min(t.length - 1, Math.ceil((b.right + 4 - m.x) / DX)); i++) t[i] = Math.min(t[i], Math.max(0, m.y - b.bottom - 4));
    for (let i = 0; i < t.length; i++) t[i] = Math.min(t[i], m.y - mat - 6);
    const c = chonCo(t, ds); if (!c) continue; const rong = ds[c.bo].rong * c.ti, diem = -c.bo * 2 - (m.ao ? 0.6 : 0) + c.ti - Math.abs(m.y - h * 0.62) / (h * 4);
    if (tot && diem <= tot.diem) continue; const x = m.x + c.dau + Math.max(0, Math.min(c.dai - rong, (c.dai - rong) * (ds[c.bo].can ?? 0.5)));
    tot = { diem, san: { trong: m.trong, x: m.trong ? x - m.x : x + window.scrollX, y: m.trong ? 0 : m.y + window.scrollY, ti: c.ti, bo: c.bo, ao: !!m.ao } };
  }
  return tot?.san ?? null;
}
