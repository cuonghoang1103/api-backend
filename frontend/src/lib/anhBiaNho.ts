/**
 * Bản nhỏ của ảnh bìa khoá học (24/12/2026). Bìa gốc là PNG 1200 px chừng 185 KB mà thẻ chỉ hiện 142 px: cuộn hết /courses là 20 MB, bản nhỏ còn 1 MB.
 * Bản nhỏ do scripts/anh-bia/tao-bia-nho.mjs tạo; luật đặt tên ở đây PHẢI giống scripts/anh-bia/keHoach.mjs (có test so hai bên).
 *
 * CHỈ xin bản nhỏ đã chắc chắn có trên kho: danh sách ở anhBiaNho.co.json, do `tao-bia-nho.mjs --kiem` ghi SAU khi đưa ảnh lên. Đoán địa chỉ rồi xin
 * thử thì CDN nhớ luôn câu trả lời 404 hơn nửa ngày, ảnh lên sau vẫn hỏng (docs/so-loi.md, 29/11/2026). Bìa chưa có trong danh sách thì dùng bìa gốc.
 *
 * Dữ liệu và API vẫn trả địa chỉ bìa gốc như cũ, nên app máy tính, app iOS và ảnh chia sẻ không đổi gì.
 */
import co from './anhBiaNho.co.json';

export const RONG_BIA = [480, 960] as const;
const BIA = /^https:\/\/media\.cuongthai\.com\/images\/course-covers\/([\w./-]+)\.(?:png|jpe?g|webp)(?:\?v=([\w.-]+))?$/;
export function bienNho(url: string | null | undefined, rong: number): string | null { const m = BIA.exec(url ?? ''); return m && !m[1].includes('..') ? `https://media.cuongthai.com/images/bia-nho/v1/${m[1]}${m[2] ? `-v${m[2]}` : ''}-${rong}.webp` : null; }
const CO = new Set<string>(co);
/** Tên trong danh sách: phần sau thư mục, chưa kèm bề rộng. `react.png?v=1` → `react-v1`. */
export const maBia = (url: string | null | undefined): string | null => /\/bia-nho\/v1\/(.+)-480\.webp$/.exec(bienNho(url, 480) ?? '')?.[1] ?? null;
/** `null` = ảnh này không có bản nhỏ, dùng địa chỉ gốc. */
export function srcSetBia(url: string | null | undefined, coSan: ReadonlySet<string> = CO): string | null { const ma = maBia(url); if (!ma || !coSan.has(ma)) return null; const ds = RONG_BIA.map((r) => [bienNho(url, r), r] as const); return ds.every(([u]) => u) ? ds.map(([u, r]) => `${u} ${r}w`).join(', ') : null; }
