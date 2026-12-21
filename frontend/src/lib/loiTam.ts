/**
 * Lỗi TẠM THỜI (mất mạng, 408, 429, 5xx) khác hẳn "không có dữ liệu" (404/403): gặp lỗi tạm thì giữ dữ liệu cũ và
 * mời thử lại, KHÔNG nói "không tìm thấy" / "chưa có gì" (WEB-41, 22/12/2026).
 */
type LoiHttp = {
  response?: { status?: number; headers?: Record<string, unknown> & { get?: (k: string) => unknown }; data?: { retryAfter?: unknown; code?: unknown } };
  request?: unknown; code?: string;
};

export function laLoiTam(err: unknown): boolean {
  if (!err) return false;
  const e = err as LoiHttp;
  const st = e.response?.status;
  if (st === undefined) return !!e.request || ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'].includes(e.code ?? '');
  return st === 408 || st === 429 || st >= 500;
}

/** Số giây phải chờ của một lỗi 429 (`Retry-After` là giây hoặc ngày HTTP); null nếu không phải 429 / máy chủ không nói. */
export function giayPhaiCho(err: unknown, now = Date.now()): number | null {
  const r = (err as LoiHttp)?.response;
  if (r?.status !== 429) return null;
  const tho = r.data?.retryAfter ?? r.headers?.['retry-after'] ?? r.headers?.get?.('retry-after');
  if (tho === undefined || tho === null || tho === '') return null;
  const so = Number(tho);
  const giay = Number.isFinite(so) ? so : (Date.parse(String(tho)) - now) / 1000;
  return Number.isFinite(giay) ? Math.max(1, Math.ceil(giay)) : null;
}

/** "45 giây", hoặc phút khi chờ lâu ("872 giây" không ai đọc được). */
export function chuCho(giay: number, vi: boolean): string {
  if (giay < 120) return vi ? `${giay} giây` : `${giay} second${giay === 1 ? '' : 's'}`;
  const p = Math.ceil(giay / 60);
  return vi ? `${p} phút` : `${p} minutes`;
}

export function cauQuaNhanh(giay: number | null, vi: boolean): string {
  if (giay === null) return vi ? 'Bạn thao tác hơi nhanh, đợi một chút rồi thử lại.' : "You're going a little fast. Wait a moment and try again.";
  return vi ? `Bạn thao tác hơi nhanh, thử lại sau ${chuCho(giay, true)}.` : `You're going a little fast. Try again in ${chuCho(giay, false)}.`;
}

/** Trần chung của web (backend) hoặc của nginx — khác 429 riêng của AI, đăng nhập, OTP… (chúng có câu riêng). */
export const laTranChung = (err: unknown) => {
  const r = (err as LoiHttp)?.response;
  return r?.status === 429 && (r.data?.code === 'RATE_LIMIT_EXCEEDED' || r.data?.code === 'RATE_LIMITED');
};

/** React Query: lỗi 4xx (gồm 429) thử lại ngay chỉ tốn thêm lượt; lỗi mạng/5xx thử lại tối đa `toiDa` lần. */
export const thuLaiNeuTam = (toiDa: number) => (lan: number, err: unknown) => {
  const st = (err as LoiHttp)?.response?.status;
  return lan < toiDa && (st === undefined || st === 408 || st >= 500);
};
