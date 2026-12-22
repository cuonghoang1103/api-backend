/**
 * Tệp nhạc nằm TRONG TRÌNH DUYỆT của người dùng (IndexedDB): tệp của chính họ, và bản tải về để nghe khi mất mạng.
 * Không gửi lên máy chủ, không chia sẻ được. Trình duyệt có thể tự dọn khi máy hết chỗ, trừ khi được cấp lưu lâu dài.
 */
import type { Track } from '@/types';

const TEN = 'nhac-may'; const BANG = 'tep';
export interface TepMay { id: string; ten: string; caSi: string; giay: number; co: number; luc: number; bia?: string; tep: Blob; ghiCong?: string }
export type MucMay = Omit<TepMay, 'tep'>;

let mo: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  mo ??= new Promise((ok, hong) => {
    const r = indexedDB.open(TEN, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(BANG, { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); mo = null; }; ok(r.result); };
    r.onerror = () => { mo = null; hong(r.error); };
  });
  return mo;
}
async function chay<T>(che: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((ok, hong) => {
    const tx = d.transaction(BANG, che); const r = f(tx.objectStore(BANG));
    tx.oncomplete = () => ok(r.result); tx.onerror = () => hong(tx.error); tx.onabort = () => hong(tx.error);
  });
}

const coSan = new Set<string>();
const link = new Map<string, string>();
/** Id bài có bản trong máy này (đã nạp danh sách). Bài thư viện dùng id số; tệp riêng dùng `may-…`. */
export const coBanMay = (id: string) => coSan.has(id);

export async function dsTepMay(): Promise<MucMay[]> {
  const ds = await chay<TepMay[]>('readonly', (s) => s.getAll() as IDBRequest<TepMay[]>);
  coSan.clear(); for (const t of ds) coSan.add(t.id);
  return ds.map(({ tep: _t, ...m }) => m).sort((a, b) => b.luc - a.luc);
}
export async function luuTepMay(t: TepMay): Promise<void> {
  await chay('readwrite', (s) => s.put(t));
  coSan.add(t.id);
  // Xin trình duyệt đừng tự xoá khi máy đầy; bị từ chối cũng không sao.
  void navigator.storage?.persist?.().catch(() => false);
}
export async function xoaTepMay(id: string): Promise<void> {
  await chay('readwrite', (s) => s.delete(id));
  coSan.delete(id);
  const u = link.get(id); if (u) { URL.revokeObjectURL(u); link.delete(id); }
}
/** Link blob: để phát. null = máy này không có tệp đó (trình duyệt đã dọn, hoặc mở trên máy khác). */
export async function linkTepMay(id: string): Promise<string | null> {
  const co = link.get(id); if (co) return co;
  const t = await chay<TepMay | undefined>('readonly', (s) => s.get(id) as IDBRequest<TepMay | undefined>).catch(() => undefined);
  if (!t) { coSan.delete(id); return null; }
  const u = URL.createObjectURL(t.tep); link.set(id, u); return u;
}
export async function dungLuong(): Promise<{ dung: number; tong: number } | null> {
  const e = await navigator.storage?.estimate?.().catch(() => null);
  return e?.quota ? { dung: e.usage ?? 0, tong: e.quota } : null;
}

export const laBaiMay = (id: string) => id.startsWith('may-');
export const mucThanhBai = (m: MucMay): Track => ({
  id: m.id, title: m.ten, artist: m.caSi, coverImage: m.bia ?? '', audioUrl: `may:${m.id}`, durationSeconds: m.giay || undefined,
  duration: m.giay ? `${Math.floor(m.giay / 60)}:${String(Math.floor(m.giay % 60)).padStart(2, '0')}` : '',
});

/** "Ca sĩ - Tên bài.mp3" ⇒ tách; không có gạch ⇒ cả tên tệp là tên bài. */
export function doanTen(tenTep: string): { ten: string; caSi: string } {
  const s = tenTep.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').replace(/^\d{1,3}[.)\-\s]+(?=\D)/, '').replace(/\s+/g, ' ').trim();
  const i = s.indexOf(' - ');
  return i > 0 ? { caSi: s.slice(0, i).trim(), ten: s.slice(i + 3).trim() || s } : { ten: s || 'Không tên', caSi: 'Tệp của bạn' };
}
export function doDai(tep: Blob): Promise<number> {
  return new Promise((ok) => {
    const u = URL.createObjectURL(tep); const a = new Audio();
    const xong = (g: number) => { URL.revokeObjectURL(u); ok(g); };
    const hen = setTimeout(() => xong(0), 8000);
    a.preload = 'metadata';
    a.onloadedmetadata = () => { clearTimeout(hen); xong(Number.isFinite(a.duration) ? a.duration : 0); };
    a.onerror = () => { clearTimeout(hen); xong(-1); };
    a.src = u;
  });
}
