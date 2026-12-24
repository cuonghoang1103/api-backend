/** Phần không gọi mạng của tao-bia-nho.mjs: đọc tham số, đặt tên bản nhỏ, lập việc. Luật đặt tên PHẢI giống frontend/src/lib/anhBiaNho.ts (có test so hai bên). */
export const RONG = [480, 960];
/** Thư mục riêng cho bản nhỏ. Kịch bản không được ghi ra ngoài chỗ này. */
export const KHO = 'images/bia-nho/v1/';
const BIA = /^https:\/\/media\.cuongthai\.com\/images\/course-covers\/([\w./-]+)\.(?:png|jpe?g|webp)(?:\?v=([\w.-]+))?$/;
/** Bìa gốc → tên bản nhỏ trên R2. `null` = không thuộc diện (bìa Academy đã là webp chừng 16 KB, ảnh nơi khác). Đổi `?v=` thì ra tên khác, nên thay bìa mới không bị dính bản nhỏ cũ. */
export function tenNho(url, rong) { const m = BIA.exec(url ?? ''); return m && !m[1].includes('..') ? `${KHO}${m[1]}${m[2] ? `-v${m[2]}` : ''}-${rong}.webp` : null; }

export function docThamSo(argv) {
  const lay = (k) => argv.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3); const la = argv.filter((x) => !/^--(kho|day|kiem|ra=.+|chi=.+|goc=https?:\/\/.+)$/.test(x)); if (la.length) throw new Error(`Không hiểu tham số: ${la.join(' ')}`);
  const che = ['kho', 'day', 'kiem'].filter((x) => argv.includes(`--${x}`)); const ra = lay('ra') ?? null; if (che.length + (ra ? 1 : 0) !== 1) throw new Error('Chọn đúng một: --kho (chỉ in kế hoạch và dung lượng), --ra=<thư mục> (ghi ra máy để xem), --day (đưa lên R2), --kiem (ở máy phát triển: xem bản nhỏ nào đã có, ghi danh sách cho web). Thêm --chi=<chữ trong tên> để làm vài bìa.');
  return { che: ra ? 'ra' : che[0], ra, chi: lay('chi') ?? '', goc: lay('goc') ?? null };
}
/** Mọi địa chỉ bìa nằm trong dữ liệu chương trình học, bỏ trùng, giữ thứ tự. */
export function gomBia(x, ra = new Set()) { if (Array.isArray(x)) for (const y of x) gomBia(y, ra); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k === 'thumbnailUrl' && typeof v === 'string') ra.add(v); else gomBia(v, ra); return ra; }
export function lapViec(ds, chi = '') { const viec = []; const bo = []; for (const url of ds) { if (chi && !url.includes(chi)) continue; if (!tenNho(url, 480)) { bo.push(url); continue; } viec.push({ url, tep: RONG.map((r) => ({ rong: r, key: tenNho(url, r) })) }); } return { viec, bo }; }
/** Tên bìa trong danh sách của web, chưa kèm bề rộng. */
export const maBia = (url) => tenNho(url, 480)?.slice(KHO.length, -'-480.webp'.length) ?? null;
export const mb = (b) => `${(b / 1048576).toFixed(2)} MB`; export const kb = (b) => `${Math.round(b / 1024)} KB`;
