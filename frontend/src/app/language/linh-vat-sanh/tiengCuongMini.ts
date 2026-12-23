/**
 * Tiếng của CuongMini ở sảnh: MỘT thẻ audio phát tệp thu sẵn (24/12/2026).
 *
 * Trước đây gấu ở sảnh chỉ kêu líu ríu bằng Web Audio (giongGau.ts), không nói thành lời. Trên iPhone, iPad, Web Audio đi theo nút gạt im lặng còn thẻ
 * audio thì không, nên ở đây dùng thẻ audio. Trình duyệt chặn phát khi chưa ai chạm vào trang: lần chạm hoặc gõ phím đầu tiên mở khoá, trước đó chỉ hiện chữ.
 * Tệp hỏng hay mất mạng thì im lặng bỏ qua, chữ vẫn hiện.
 */
const KHOA_TAT = 'langMascotMute'; // giữ khoá cũ: ai đã tắt tiếng gấu thì vẫn đang tắt
const GOC = '/language/cuongmini/';

export function dangTat(): boolean { try { return window.localStorage.getItem(KHOA_TAT) === '1'; } catch { return false; } }
export function datTat(tat: boolean) { try { window.localStorage.setItem(KHOA_TAT, tat ? '1' : '0'); } catch { /* chế độ riêng tư: chỉ nhớ trong lần mở này */ } if (tat) dung(); }

let the: HTMLAudioElement | null = null; let lan = 0; let daCham = false;
if (typeof window !== 'undefined') {
  const mo = () => { daCham = true; ['pointerdown', 'keydown'].forEach((t) => window.removeEventListener(t, mo, true)); };
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, mo, true));
}
export const daChamTrang = () => daCham;
const may = () => { if (!the) { the = new Audio(); the.preload = 'auto'; } return the; };
export function dung() { lan += 1; if (the && !the.paused) the.pause(); }

/** Phát một câu. `noi(true)` lúc có tiếng, `noi(false)` lúc hết hoặc không phát được. Trả về false nếu chưa được phép phát. */
let theNen: HTMLAudioElement | null = null;
export function phat(id: string, noi: (dangNoi: boolean) => void, nen?: string): boolean {
  if (typeof window === 'undefined' || !daCham || dangTat()) return false; const a = may(); lan += 1; const toi = lan; const xong = () => { if (toi === lan) noi(false); };
  a.onplaying = () => { if (toi === lan) noi(true); }; a.onended = xong; a.onerror = xong; a.onpause = () => { if (a.ended || toi !== lan) return; noi(false); };
  a.src = `${GOC}${id}.mp3`; void a.play().catch(xong);
  if (nen) { theNen ??= new Audio(); theNen.volume = 0.5; theNen.src = `${GOC}${nen}.mp3`; void theNen.play().catch(() => undefined); } return true;
}
/** Nạp trước một câu sắp dùng (rê hay chạm vào tiệm), để bấm là có tiếng ngay. */
const daNap = new Set<string>();
export function napTruoc(id: string) { if (dangTat() || daNap.has(id)) return; daNap.add(id); void fetch(`${GOC}${id}.mp3`).catch(() => { daNap.delete(id); }); }
