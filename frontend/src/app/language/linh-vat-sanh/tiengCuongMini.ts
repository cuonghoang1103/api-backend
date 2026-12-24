/**
 * Tiếng của CuongMini ở sảnh: MỘT thẻ audio phát tệp thu sẵn (24/12/2026).
 *
 * Trước đây gấu ở sảnh chỉ kêu líu ríu bằng Web Audio, không nói thành lời. Trên iPhone, iPad, Web Audio đi theo nút gạt im lặng còn thẻ
 * audio thì không, nên ở đây dùng thẻ audio. Trình duyệt chặn phát khi chưa ai chạm vào trang: lần chạm hoặc gõ phím đầu tiên mở khoá, trước đó chỉ hiện chữ.
 * Tệp hỏng hay mất mạng thì im lặng bỏ qua, chữ vẫn hiện.
 */
import { usePreferencesStore } from '@/store/preferencesStore';
import { datTiengSanh } from '@/components/cuongmini/tieng/phatTieng';
import { datTiengTat, tiengDangTat } from '@/components/cuongmini/tieng/useTiengRobot';

/** Nằm dưới /sounds/ để nginx cho trình duyệt giữ lại (đường khác bị no-store, mỗi lần nói là tải lại). Thu lại câu nào thì tăng PHIEN. */
const PHIEN = 1; const duong = (id: string) => `/sounds/cuongmini/${id}.mp3?v=${PHIEN}`;

/** Loa ở sảnh là loa chung của CuongMini: tắt ở đây thì cả web im, và ngược lại. */
export const dangTat = tiengDangTat;
export function datTat(tat: boolean) { datTiengTat(tat); if (tat) dung(); }

let the: HTMLAudioElement | null = null; let theNen: HTMLAudioElement | null = null; let lan = 0; let daCham = false;
const may = () => { if (!the) { the = new Audio(); the.preload = 'auto'; } return the; }; const mayNen = () => { if (!theNen) { theNen = new Audio(); theNen.volume = 0.5; } return theNen; };
/** Trên iPhone, iPad mỗi thẻ audio phải được phát lần đầu NGAY TRONG một cú chạm; sau đó mới phát được từ hẹn giờ. Lần chạm đầu phát mười mili giây im lặng ở cả hai thẻ. */
const IM_LANG = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='; const CHAM = ['click', 'touchend', 'keydown'] as const;
if (typeof window !== 'undefined') {
  const mo = () => { daCham = true; CHAM.forEach((t) => window.removeEventListener(t, mo, true)); [may(), mayNen()].forEach((a) => { if (a.src) return; a.src = IM_LANG; void a.play().catch(() => undefined); }); };
  CHAM.forEach((t) => window.addEventListener(t, mo, true));
}
export const daChamTrang = () => daCham;
datTiengSanh(() => !!the && !the.paused && !the.ended);
export function dung() { lan += 1; if (the && !the.paused) the.pause(); }

/** Phát một câu; `id` null là câu chưa thu tiếng: chỉ phát tiếng nền nếu có. `noi(true)` lúc có tiếng, `noi(false)` lúc hết hoặc không phát được. Trả về false nếu chưa được phép phát. */
export function phat(id: string | null, noi: (dangNoi: boolean) => void, nen?: string): boolean {
  if (typeof window === 'undefined' || !daCham || dangTat()) return false;
  if (nen) { const n = mayNen(); n.src = duong(nen); void n.play().catch(() => undefined); }
  if (!id) { dung(); return false; } const a = may(); lan += 1; const toi = lan; const xong = () => { if (toi === lan) noi(false); };
  a.onplaying = () => { if (toi === lan) noi(true); }; a.onended = xong; a.onerror = xong; a.onpause = () => { if (a.ended || toi !== lan) return; noi(false); };
  a.volume = Math.min(1, (usePreferencesStore.getState().amRobot ?? 0.7) / 0.7); a.src = duong(id); void a.play().catch(xong); return true;
}
/** Nạp trước một câu sắp dùng (rê hay chạm vào tiệm), để bấm là có tiếng ngay. */
const daNap = new Set<string>();
export function napTruoc(id: string) { if (dangTat() || daNap.has(id)) return; daNap.add(id); void fetch(duong(id)).catch(() => { daNap.delete(id); }); }
