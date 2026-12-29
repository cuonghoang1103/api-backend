/**
 * Tiếng của CuongMini ở sảnh: MỘT thẻ audio phát tệp thu sẵn (24/12/2026).
 *
 * Trước đây gấu ở sảnh chỉ kêu líu ríu bằng Web Audio, không nói thành lời. Trên iPhone, iPad, Web Audio đi theo nút gạt im lặng còn thẻ
 * audio thì không, nên ở đây dùng thẻ audio. Trình duyệt chặn phát khi chưa ai chạm vào trang: lần chạm hoặc gõ phím đầu tiên mở khoá, trước đó chỉ hiện chữ.
 * Tệp hỏng hay mất mạng thì im lặng bỏ qua, chữ vẫn hiện.
 */
import { banTieng, khiBanTieng, phaThe, themTiengRobot } from '@/lib/banTieng';
import { usePreferencesStore } from '@/store/preferencesStore';
import { GIONG_SANH, heSoDem } from '@/components/cuongmini/tieng/boTieng';
import { dangThuAm, datTiengSanh, dungTieng, giongNay, keuSanh } from '@/components/cuongmini/tieng/phatTieng';
import { datTiengTat, tiengDangTat } from '@/components/cuongmini/tieng/useTiengRobot';

/** Nằm dưới /sounds/ để nginx cho trình duyệt giữ lại (đường khác bị no-store, mỗi lần nói là tải lại). Thu lại câu nào thì tăng PHIEN. */
const PHIEN = 1; const duong = (id: string) => `/sounds/cuongmini/${id}.mp3?v=${PHIEN}`;

/** Loa ở sảnh là loa chung của CuongMini: tắt ở đây thì cả web im, và ngược lại. */
export const dangTat = tiengDangTat;
export const datTat = datTiengTat;

let the: HTMLAudioElement | null = null; let theNen: HTMLAudioElement | null = null; let lan = 0; let daCham = false;
const may = () => { if (!the) { the = new Audio(); the.preload = 'auto'; } return the; }; const mayNen = () => { if (!theNen) { theNen = new Audio(); theNen.volume = 0.5; } return theNen; };
/**
 * Trên iPhone, iPad mỗi thẻ audio phải được phát lần đầu NGAY TRONG một cú chạm; sau đó mới phát được từ hẹn giờ. Lần chạm đầu phát một tệp im lặng ở cả hai thẻ.
 * Phải là TỆP THẬT cùng nguồn: chính sách của trang (media-src) chặn data: và blob:, play() ném lỗi là thẻ không được mở khoá và cả sảnh câm (gặp trên web thật 25/12/2026).
 */
const IM_LANG = '/sounds/cuongmini/im.mp3'; const CHAM = ['click', 'touchend', 'keydown'] as const;
if (typeof window !== 'undefined') {
  const mo = () => { daCham = true; CHAM.forEach((t) => window.removeEventListener(t, mo, true)); [may(), mayNen()].forEach((a) => { if (a.src) return; a.src = IM_LANG; void a.play().catch(() => undefined); }); };
  CHAM.forEach((t) => window.addEventListener(t, mo, true));
}
export const daChamTrang = () => daCham;
/** Thẻ này đang nói: con lớn ở màn chào nhép miệng theo. */
export const dangNoiThanhCau = (): boolean => !!the && !the.paused && !the.ended;
datTiengSanh(dangNoiThanhCau);
/** Tiếng động của khoá nhỏ xuống khi câu thật sự ra loa: còn đang tải, hay chỉ là tệp im lặng để mở khoá, thì chưa. */
themTiengRobot(() => !!the && phaThe(the) === 'phat' && !the.src.endsWith(IM_LANG) && !dangTat());
let thoiCanh = () => {}; let haDan = 0; const thoiHa = () => { window.clearInterval(haDan); haDan = 0; };
let baoThoi: (() => void) | null = null;
/** Tắt ở nút nào, trong Cài đặt hay từ máy khác đồng bộ về cũng qua đây: im ngay, không nhỏ dần, và báo nơi gọi là đã thôi nói để chữ đi tiếp. */
usePreferencesStore.subscribe((s, t) => { if (s.tiengRobot !== false || t.tiengRobot === false) return; const f = the && !the.paused ? baoThoi : null; theNen?.pause(); dung(); f?.(); });
export function dung() { thoiHa(); thoiCanh(); lan += 1; if (the && !the.paused) the.pause(); }
/** Dừng êm câu đang nói: nhỏ dần trong 120 ms rồi thôi, không cụp ngang. iPhone không cho trang chỉnh âm lượng thẻ audio, ở đó thì chỉ dừng. */
export function dungEm() { if (!the || the.paused || haDan) return; lan += 1; haNhoRoiThoi(); }
/** Bài học lên tiếng giữa câu: cũng nhỏ dần, nhưng vẫn báo cho nơi gọi là đã thôi nói (`noi(false)`) để chữ và nét mặt đi tiếp. */
function haNhoRoiThoi() { const a = the; if (!a || a.paused || haDan) return; thoiCanh(); const v = a.volume; let n = 0; haDan = window.setInterval(() => { n += 1; a.volume = Math.max(0, v * (1 - n / 6)); if (n >= 6) { thoiHa(); a.pause(); } }, 20); }
const doLon = () => Math.min(1, (usePreferencesStore.getState().amRobot ?? 0.7) / 0.7) * heSoDem(new Date().getHours());
/** MỘT GIỌNG (29/12/2026): câu ở sảnh mỗi tiếng do một giọng đọc. Chỉ phát câu của đúng giọng của trang này (boTieng.ts › giongO); câu khác thì chữ vẫn hiện, còn nó chỉ kêu cảm thán. */
export const noiDuoc = (tieng: 'en' | 'ja' | 'zh'): boolean => GIONG_SANH[tieng] === giongNay();
/** Tiếng cảm thán ngắn lúc robot chạy sang tiệm khác. */
export function keuDuongDi(lanThu: number) { if (!daCham || dangTat() || dangThuAm() || banTieng()) return; void keuSanh((['phanKhich', 'cuoiTit', 'ngacNhien'] as const)[lanThu % 3], doLon()); }
/** Thay cho câu mà giọng đang chọn chưa thu. Thưa, để sảnh không thành tiếng kêu liên hồi. */
let lucThay = 0; const THAY = ['chao', 'cuoiTit', 'hoi', 'tuHao'] as const;
export function keuThay() { const nay = Date.now(); if (!daCham || dangTat() || dangThuAm() || banTieng() || nay - lucThay < 20_000) return; const lanThu = Math.floor(nay / 1000) % THAY.length; lucThay = nay; void keuSanh(THAY[lanThu], doLon()); }

/** Phát một câu; `id` null là câu chưa thu tiếng: chỉ phát tiếng nền nếu có. `noi(true)` lúc có tiếng, `noi(false)` lúc hết hoặc không phát được. Trả về false nếu chưa được phép phát.
 * `cuThu`: trình duyệt nhớ là trang này đã được chạm (vào khoá từ trang khác) thì cứ thử phát, dù tệp này nạp sau cú chạm ấy; bị chặn thì báo `noi(false)`. */
export function phat(id: string | null, noi: (dangNoi: boolean) => void, nen?: string, cuThu = false): boolean {
  if (typeof window === 'undefined' || !(daCham || (cuThu && navigator.userActivation?.hasBeenActive)) || dangTat() || dangThuAm() || banTieng()) return false; thoiHa(); thoiCanh(); dungTieng();
  if (nen) { const n = mayNen(); n.src = duong(nen); void n.play().catch(() => undefined); }
  if (!id) { dung(); return false; } const a = may(); lan += 1; const toi = lan; const xong = () => { if (toi === lan) { thoiCanh(); noi(false); } }; baoThoi = () => noi(false);
  a.onplaying = () => { if (toi === lan) noi(true); }; a.onended = xong; a.onerror = xong; a.onpause = () => { if (a.ended || toi !== lan) return; xong(); };
  a.volume = doLon(); a.src = duong(id); void a.play().catch(xong); thoiCanh = khiBanTieng(haNhoRoiThoi); return true;
}
/** Nạp trước một câu sắp dùng (rê hay chạm vào tiệm), để bấm là có tiếng ngay. */
const daNap = new Set<string>();
export function napTruoc(id: string) { if (dangTat() || daNap.has(id)) return; daNap.add(id); void fetch(duong(id)).catch(() => { daNap.delete(id); }); }
