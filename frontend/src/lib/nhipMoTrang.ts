/**
 * Ba quyết định nhỏ lúc mở trang từng làm mỗi thứ bị gọi hai lần (WEB-41, 22/12/2026). Tách ra hàm thuần để kiểm được.
 */

/**
 * Socket báo "đã nối" thì làm gì? Một lần nối đầu được báo HAI lượt (lib/socket.ts › baoSocketMoi rồi init), lúc đó init
 * còn chưa tải (`napDauLuc` = 0) ⇒ không làm gì, init sắp tải ngay sau. Bản cũ lấy "bây giờ − 0 > 5 giây" nên lượt báo
 * thứ hai bắt kịp luôn: online và unread bị gọi thêm một lần ở MỌI trang.
 */
export function viecKhiNoi(p: { daTungNoi: boolean; daDut: boolean; napDauLuc: number; bayGio: number }): 'BAT_KIP' | 'KHONG' {
  if (p.daTungNoi && p.daDut) return 'BAT_KIP';
  return p.napDauLuc > 0 && p.bayGio - p.napDauLuc > 5_000 ? 'BAT_KIP' : 'KHONG';
}

/**
 * Cài đặt ở máy này có cần đẩy lên máy chủ không? Chỉ khi máy này MỚI HƠN (hoặc máy chủ chưa có gì). Sau mỗi lần đồng bộ hai
 * mốc bằng nhau; bản cũ coi bằng nhau cũng là "phải đẩy" ⇒ mỗi lần mở trang là một GET rồi một PATCH vô ích.
 */
export const phaiDayCaiDat = (oMay: string | null | undefined, mayChu: string | null | undefined): boolean =>
  !!oMay && (!mayChu || new Date(oMay).getTime() > new Date(mayChu).getTime());

/**
 * next-auth phát tin "session" bằng một BroadcastChannel MỚI mỗi lần đọc phiên, nên chính tab đó cũng nhận được và đọc
 * `/api/auth/session` lần hai. Gắn mã tab vào tin đi, bỏ tin mang mã của mình; tab khác vẫn nhận (đăng nhập, đăng xuất, đổi
 * tài khoản ở tab này thì tab kia vẫn đọc lại).
 */
export function boTinTuMinh(w: { BroadcastChannel?: typeof BroadcastChannel }, ten = 'next-auth', ma = Math.random().toString(36).slice(2)): void {
  const Goc = w.BroadcastChannel as (typeof BroadcastChannel & { __boTinTuMinh?: boolean }) | undefined;
  if (!Goc || Goc.__boTinTuMinh) return;
  type Nghe = Parameters<BroadcastChannel['addEventListener']>[1];
  class Kenh extends Goc {
    static __boTinTuMinh = true;
    private boc = new Map<unknown, (e: Event) => void>();
    postMessage(m: unknown) { super.postMessage(this.name === ten && m && typeof m === 'object' ? { ...m, tab: ma } : m); }
    addEventListener(loai: string, nghe: Nghe, tuy?: boolean | AddEventListenerOptions) {
      if (this.name !== ten || loai !== 'message' || typeof nghe !== 'function') { super.addEventListener(loai, nghe as EventListener, tuy); return; }
      const f = (e: Event) => { if ((e as MessageEvent).data?.tab !== ma) (nghe as (e: Event) => void).call(this, e); };
      this.boc.set(nghe, f);
      super.addEventListener(loai, f, tuy);
    }
    removeEventListener(loai: string, nghe: Nghe, tuy?: boolean | EventListenerOptions) { super.removeEventListener(loai, (this.boc.get(nghe) ?? nghe) as EventListener, tuy); }
  }
  w.BroadcastChannel = Kenh as unknown as typeof BroadcastChannel;
}
