'use client';
/**
 * Phát tiếng cảm thán của CuongMini. Gọi `phatTieng('dung')` ở nơi người dùng vừa làm gì hoặc có mốc thật; hàm này tự lo mọi luật im (boTieng.ts).
 * Dùng Web Audio chứ không dùng thẻ audio: trên iPhone nó theo nút gạt im lặng và không ngắt nhạc của app khác. Mở trang không tạo gì, không tải gì:
 * tệp chỉ tải lúc cần kêu lần đầu, sau đó giữ trong trang.
 */
import { useMusicStore } from '@/store/musicStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { dangXem } from '../loiNhan/timCho';
import { boNgon } from '../loiNhan/trangCam';
import { useNutNoiStore } from '../nutNoiStore';
import { baoTieng } from './cauTieng';
import { AM_MAC_DINH, docGiong, doTo, duongTieng, giongCho, imVi, laTiengChat, treCua, type GiongRobot, type TenTieng } from './boTieng';

let ctx: AudioContext | null = null; let dang: AudioBufferSourceNode | null = null; let lan = 0; let nguDi = 0; let truoc = 0; let truocChat = 0; const cung = new Map<TenTieng, number>(); const cach = new Map<string, 1 | 2>(); const nho = new Map<string, Promise<AudioBuffer>>();
let daCham = false; const micro = new Set<MediaStreamTrack>();
function moAm(): AudioContext | null { if (ctx) return ctx; const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AC) return null; try { ctx = new AC(); } catch { return null; } return ctx; }
/** Gọi một lần khi robot có mặt trên trang. Lần chạm đầu chỉ ghi nhớ là được phép kêu; iPhone cần mở khoá ngay trong cú chạm thì mở rồi cho ngủ lại. */
let daGan = false;
export function ganTieng(): void {
  if (daGan || typeof window === 'undefined') return; daGan = true; const T = ['pointerup', 'keydown', 'touchend'] as const;
  const cham = () => { daCham = true; T.forEach((t) => window.removeEventListener(t, cham, true)); if (usePreferencesStore.getState().tiengRobot === false) return; if (/iP(?:hone|ad|od)|Macintosh.*Mobile/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform))) { const c = moAm(); void c?.resume().then(() => hoanNgu()); } }; T.forEach((t) => window.addEventListener(t, cham, true));
  /* Biết trang nào đang dùng micro mà không phải sửa từng nơi thu âm: ghi nhớ track lúc xin quyền, còn sống là đang thu. */
  const m = navigator.mediaDevices; if (m?.getUserMedia) { const goc = m.getUserMedia.bind(m); try { m.getUserMedia = async (r) => { const s = await goc(r); s.getAudioTracks().forEach((x) => micro.add(x)); return s; }; } catch { /* trình duyệt không cho bọc: vẫn còn luật theo trang */ } }
}
export const dangThuAm = () => { for (const x of micro) if (x.readyState !== 'live') micro.delete(x); return micro.size > 0; };
const hoanNgu = () => { window.clearTimeout(nguDi); nguDi = window.setTimeout(() => { if (!dang) void ctx?.suspend(); }, 4000); };
const coTiengKhac = () => useNutNoiStore.getState().manDay > 0 || !!window.speechSynthesis?.speaking || [...document.querySelectorAll('audio')].some((a) => !a.paused && !a.muted) || tiengSanh();
let tiengSanh = () => false; /** Sảnh ngoại ngữ tự báo lúc đang nói câu dài, để hai giọng không chồng nhau. */
export const datTiengSanh = (f: () => boolean) => { tiengSanh = f; };

const layTep = (url: string, c: AudioContext) => { let p = nho.get(url); if (!p) { p = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)); p.catch(() => nho.delete(url)); nho.set(url, p); } return p; };
async function keu(g: GiongRobot, t: TenTieng, to: number): Promise<boolean> {
  const c = moAm(); if (!c || to <= 0) return false; const k = `${g}/${t}`; const n: 1 | 2 = cach.get(k) === 1 ? 2 : 1; cach.set(k, n); lan += 1; const toi = lan; window.clearTimeout(nguDi); const thuc = c.resume();
  try { const b = await layTep(duongTieng(g, t, n), c); await thuc; if (toi !== lan || document.hidden) return false; dungTieng(false); const s = c.createBufferSource(); const v = c.createGain(); v.gain.value = to; s.buffer = b; s.connect(v).connect(c.destination); s.onended = () => { if (dang === s) { dang = null; hoanNgu(); } }; dang = s; const tre = treCua(t); s.start(c.currentTime + tre); baoTieng({ ten: t, giong: g, cach: n, tre, mau: () => ({ data: b.getChannelData(0), nhip: b.sampleRate }) }); return true; } catch { hoanNgu(); return false; }
}
/** Dừng tiếng đang kêu và bỏ tiếng đang tải. */
export function dungTieng(boTai = true): void { if (boTai) lan += 1; const s = dang; dang = null; if (s) { try { s.stop(); } catch { /* đã dừng */ } } }

/** Kêu một tiếng nếu đúng lúc. Trả về false khi im. Không bao giờ ném lỗi: tiếng là phần thêm vào, hỏng thì thôi. */
export function phatTieng(ten: TenTieng): boolean {
  if (typeof window === 'undefined') return false; const p = usePreferencesStore.getState(); if (p.tiengRobot === false) return false; const nay = performance.now(); const duong = boNgon(window.location.pathname); const tu = (x: number | undefined) => (x ? nay - x : null);
  const im = imVi(ten, { bat: true, duong, daCham: daCham || !!navigator.userActivation?.hasBeenActive, an: document.hidden, video: dangXem(), nhac: useMusicStore.getState().isPlaying, ghiAm: dangThuAm(), dangNoi: coTiengKhac(), tuTruoc: tu(truoc), tuCung: tu(cung.get(ten)), tuChat: tu(truocChat) }); if (im) return false;
  truoc = nay; cung.set(ten, nay); if (laTiengChat(ten)) truocChat = nay; void keu(giongCho(duong, docGiong(p.giongRobot)), ten, doTo(p.amRobot ?? AM_MAC_DINH, new Date().getHours())); return true;
}
/** Nghe thử trong Cài đặt: người dùng bấm để nghe nên bỏ qua luật giãn cách và giờ khuya. */
export const ngheThu = (g: GiongRobot, t: TenTieng = 'chao'): Promise<boolean> => keu(g, t, doTo(usePreferencesStore.getState().amRobot ?? AM_MAC_DINH, 12));
/** Sảnh ngoại ngữ: robot vừa chạy vừa reo. Sảnh tự lo lúc nào được kêu và to bao nhiêu. */
export const keuSanh = (g: GiongRobot, t: TenTieng, to: number): void => { void keu(g, t, to * 0.6); };
