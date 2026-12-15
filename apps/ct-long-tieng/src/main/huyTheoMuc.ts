/**
 * CHEO — huỷ việc nặng ở main khi người dùng đổi dự án.
 *
 * Mỗi lời gọi IPC từ trình dựng của CỬA SỔ CHÍNH chạy trong một ngữ cảnh {mục, AbortController} (AsyncLocalStorage, đi
 * theo mọi await / hàng đợi bên dưới). Chỗ sinh tiến trình nặng (nhịp, phụ đề, roto, độ sâu, theo dõi mặt) bọc
 * `theoMuc(spawn(...))`. Cửa sổ chính rời mục ⇒ `huyViecMuc` ⇒ SIGTERM (3 s sau còn sống thì SIGKILL); mã lỗi sẵn có của
 * từng chỗ reject và dọn thư mục tạm của nó; `kiemHuy()` chặn bước ghi kết quả cuối (không để tệp dở / bộ đệm sai).
 * Việc của cửa sổ ẩn (hàng đợi đêm) và lời gọi ngoài ngữ cảnh không bị đụng.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import { cauDungViec } from '../shared/huyMuc';

interface NguCanh { mucId: string; dk: AbortController }
interface TienTrinh { kill: (s?: NodeJS.Signals) => boolean; once: (ev: 'exit', f: () => void) => unknown; exitCode: number | null; signalCode: NodeJS.Signals | string | null }

const als = new AsyncLocalStorage<NguCanh>();
// Một AbortController cho mỗi mục đang mở (không theo từng lời gọi): việc tách rời (`void hangNangChay(...)`, IPC đã
// trả lời) vẫn huỷ được. Huỷ xong thì xoá ⇒ lần mở lại mục nhận bộ điều khiển mới.
const dangChay = new Map<string, AbortController>();
const boNgay = (x: string) => x.replace(/^\d{4}-\d{2}-\d{2} /, '');

// Tên dự án NGƯỜI DÙNG THẤY (tiêu đề thư viện), tra một lần khi mục có bộ điều khiển mới — câu báo không dùng mucId.
let timTen: ((mucId: string) => Promise<string | null>) | null = null;
const tenMuc = new Map<string, string>();
export function datTimTenMuc(f: ((mucId: string) => Promise<string | null>) | null): void { timTen = f; }
// Báo cửa sổ chính (toast trung tính) MỘT lần cho mỗi việc bị dừng — giao diện gọi việc đã đóng theo dự án cũ.
let baoDung: ((cau: string) => void) | null = null;
const daBao = new WeakMap<AbortController, Set<string>>();
export function datBaoDung(f: ((cau: string) => void) | null): void { baoDung = f; }

export function chayTheoMuc<R>(mucId: string, fn: () => R): R {
  let dk = dangChay.get(mucId);
  if (!dk) {
    dk = new AbortController();
    dangChay.set(mucId, dk);
    void timTen?.(mucId).then((t) => { if (t) tenMuc.set(mucId, t); }, () => undefined);
  }
  return als.run({ mucId, dk }, fn);
}

/** Huỷ mọi việc đã chạy trong ngữ cảnh của mục (kể cả việc tách rời). */
export function huyViecMuc(mucId: string): boolean {
  const dk = dangChay.get(mucId);
  if (!dk) return false;
  dangChay.delete(mucId);
  dk.abort();
  return true;
}

/**
 * Ngữ cảnh hiện tại bị huỷ vì người dùng rời dự án ⇒ câu trung tính "Đã dừng <việc> … mở lại dự án "<tên>" để chạy lại."
 * Không bị huỷ / ngoài ngữ cảnh ⇒ null (lỗi thật, người dùng tự huỷ: giữ câu sẵn có của chỗ gọi).
 */
export function cauDung(tenViec: string): string | null {
  const c = als.getStore();
  if (!c?.dk.signal.aborted) return null;
  const cau = cauDungViec(tenViec, tenMuc.get(c.mucId) ?? boNgay(c.mucId));
  let s = daBao.get(c.dk);
  if (!s) { s = new Set(); daBao.set(c.dk, s); }
  if (!s.has(tenViec)) { s.add(tenViec); try { baoDung?.(cau); } catch { /* cửa sổ đã đóng */ } }
  return cau;
}

/** Bị huỷ ⇒ ném câu của `cauDung` (đặt NGAY TRƯỚC bước ghi kết quả cuối). Ngoài ngữ cảnh: không làm gì. */
export function kiemHuy(tenViec: string): void {
  const s = cauDung(tenViec);
  if (s) throw new Error(s);
}

/** Gắn tiến trình con vào ngữ cảnh hiện tại: mục bị huỷ ⇒ SIGTERM, 3 s sau còn sống ⇒ SIGKILL. */
export function theoMuc<T extends TienTrinh>(p: T, treGiet = 3000): T {
  const c = als.getStore();
  if (!c) return p;
  const giet = () => {
    try { p.kill('SIGTERM'); } catch { /* đã chết */ }
    const h = setTimeout(() => { if (p.exitCode === null && p.signalCode === null) { try { p.kill('SIGKILL'); } catch { /* đã chết */ } } }, treGiet);
    h.unref?.();
  };
  if (c.dk.signal.aborted) { giet(); return p; }
  c.dk.signal.addEventListener('abort', giet, { once: true });
  p.once('exit', () => c.dk.signal.removeEventListener('abort', giet));
  return p;
}

// ── Theo dõi mục của cửa sổ chính ──
let mucChinh: string | null = null;
const henHuy = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Cửa sổ chính đổi mục (null = rời trình dựng). Huỷ việc của mục cũ sau `tre` ms nếu nó không được mở lại — khoảng
 * chờ để StrictMode (gỡ rồi gắn lại cùng mục) và tải lại trang không giết nhầm việc đang chạy.
 */
export function doiMucCuaSoChinh(id: string | null, tre = 1500): void {
  if (id) { const h = henHuy.get(id); if (h) { clearTimeout(h); henHuy.delete(id); } }
  const cu = mucChinh;
  mucChinh = id;
  if (!cu || cu === id || henHuy.has(cu)) return;
  henHuy.set(cu, setTimeout(() => {
    henHuy.delete(cu);
    if (mucChinh !== cu) huyViecMuc(cu);
  }, tre));
}
