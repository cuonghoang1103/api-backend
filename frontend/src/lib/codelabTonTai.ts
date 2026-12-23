/**
 * Code Lab: môn/bài trong địa chỉ có tồn tại không (24/12/2026). THUẦN, chạy ở middleware (edge) + test — đừng import React,
 * `node:*` hay tệp nào nạp `./api` (kéo axios và kho trạng thái vào gói middleware).
 *
 * Trước: địa chỉ bịa vẫn trả 200 + `index, follow` ⇒ Google coi là "404 mềm". Mã 404 phải chốt ở middleware vì
 * `app/loading.tsx` bọc mọi trang trong Suspense — tới lúc trang gọi `notFound()` thì mã 200 đã gửi đi rồi (`khoaTonTai.ts`).
 */
import { trangThaiTuMa, type TrangThaiKhoa } from './khoaTonTai';

// ─── Địa chỉ ───────────────────────────────────────────────────────────

/** Trang tĩnh đứng cùng chỗ với `/code-lab/<môn>`. Thêm thư mục mới dưới `app/code-lab` thì thêm tên ở đây (có test so). */
export const TRANG_TINH_CODELAB: ReadonlySet<string> = new Set(['search', 'phong-lab', 'phong-van', 'su-co']);

export interface DiaChiCodeLab { mon: string; bai: string | null }

/** `/code-lab/<môn>` hoặc `/code-lab/<môn>/<bài>` ⇒ slug; trang tĩnh và mọi đường khác ⇒ null. */
export function diaChiCodeLab(pathname: string): DiaChiCodeLab | null {
  const m = /^\/code-lab\/([^/]+)(?:\/([^/]+))?\/?$/.exec(pathname);
  if (!m) return null;
  try {
    const mon = decodeURIComponent(m[1]!);
    return TRANG_TINH_CODELAB.has(mon) ? null : { mon, bai: m[2] ? decodeURIComponent(m[2]) : null };
  } catch { return null; }
}

// ─── Có tồn tại không ──────────────────────────────────────────────────

/** `monDung`: bài có thật nhưng thuộc môn khác với môn trong địa chỉ ⇒ slug môn đúng, để chuyển hướng 308. */
export interface KetQuaTonTai { trangThai: TrangThaiKhoa; monDung?: string }

// Đã xác nhận CÓ thì 5 phút sau mới hỏi lại. 'khong-co' và 'khong-ro' không nhớ: bài vừa đăng phải mở được ngay, backend
// vừa khởi động lại xong thì lượt sau phải thấy.
const NHO_MS = 5 * 60_000;
const NHO_TOI_DA = 5000;
const daThay = new Map<string, { het: number; mon: string }>();

const ketQua = (c: DiaChiCodeLab, mon: string): KetQuaTonTai =>
  (c.bai && mon !== c.mon ? { trangThai: 'co', monDung: mon } : { trangThai: 'co' });

/**
 * Chỉ kết luận "không có" khi backend trả ĐÚNG 404. 5xx, 429, quá giờ, mất mạng, JSON hỏng ⇒ 'khong-ro' ⇒ trang chạy như
 * thường: một nhịp backend khởi động lại không được làm Google gỡ 12.600 bài thật.
 */
export async function kiemCodeLab(
  c: DiaChiCodeLab, goc: string, headers: Record<string, string> = {}, goi: typeof fetch = fetch, bayGio = Date.now(),
): Promise<KetQuaTonTai> {
  const khoa = c.bai ? `b:${c.bai}` : `m:${c.mon}`;
  const nho = daThay.get(khoa);
  if (nho && nho.het > bayGio) return ketQua(c, nho.mon);
  // `/meta` không đếm lượt xem. Môn chưa có bản nhẹ, nhưng cả web chỉ ~75 môn và có nhớ 5 phút.
  const duong = c.bai ? `exercises/${encodeURIComponent(c.bai)}/meta` : `tracks/${encodeURIComponent(c.mon)}`;
  try {
    const r = await goi(`${goc}/api/v1/code-lab/${duong}`, {
      headers: { accept: 'application/json', ...headers }, cache: 'no-store', signal: AbortSignal.timeout(2500),
    });
    const trangThai = trangThaiTuMa(r.status);
    let mon = c.mon;
    if (trangThai === 'co' && c.bai) {
      const d = (await r.json()) as { data?: { track?: { slug?: unknown } } };
      if (typeof d?.data?.track?.slug !== 'string') return { trangThai: 'khong-ro' };
      mon = d.data.track.slug;
    } else {
      void r.body?.cancel().catch(() => {});
    }
    if (trangThai !== 'co') return { trangThai };
    if (daThay.size >= NHO_TOI_DA) daThay.clear();
    daThay.set(khoa, { het: bayGio + NHO_MS, mon });
    return ketQua(c, mon);
  } catch {
    return { trangThai: 'khong-ro' };
  }
}

/**
 * IP khách thật chuyển tiếp cho backend: mọi lời gọi của máy chủ Next đi từ MỘT IP container, không chuyển thì cả web chung
 * một thùng 2.000 lượt / 15 phút và một đợt bot quét là khách nhận 429. Cùng luật với `headerIpKhach` (backendServer.ts) —
 * tệp đó kéo `node:crypto` nên middleware edge không import được.
 */
export function ipChuyenTiep(h: { get(k: string): string | null }): Record<string, string> {
  const ip = h.get('x-real-ip')?.trim();
  return ip && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? { 'x-forwarded-for': ip } : {};
}
