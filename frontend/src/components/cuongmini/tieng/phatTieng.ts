'use client';
/**
 * Phát tiếng cảm thán của CuongMini. Gọi `phatTieng('dung')` ở nơi người dùng vừa làm gì hoặc có mốc thật; hàm này tự lo mọi luật im (boTieng.ts).
 * Dùng Web Audio chứ không dùng thẻ audio: trên iPhone nó theo nút gạt im lặng và không ngắt nhạc của app khác. Mở trang không tạo gì, không tải gì:
 * tệp chỉ tải lúc cần kêu lần đầu, sau đó giữ trong trang.
 */
import { banTieng, khiBanTieng, themTiengRobot } from '@/lib/banTieng';
import { useMusicStore } from '@/store/musicStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { dangXem } from '../loiNhan/timCho';
import { boNgon } from '../loiNhan/trangCam';
import { useNutNoiStore } from '../nutNoiStore';
import { chonLoiHoc } from '../gan/chuoiHoc';
import { CHOC_HOP, duongCau, SO_CAU, type CauNoi } from '../phanUng/bang';
import type { ViecRobot } from '../dang';
import { baoTieng } from './cauTieng';
import { AM_MAC_DINH, docGiong, doTo, duongTieng, giongO, imVi, laTiengChat, TIENG_CAU, treCua, type GiongRobot, type TenTieng } from './boTieng';

let ctx: AudioContext | null = null; let dang: AudioBufferSourceNode | null = null; let phu: AudioBufferSourceNode | null = null; let lan = 0; let nguDi = 0; let truoc = 0; let truocChat = 0; const cung = new Map<TenTieng, number>(); const cach = new Map<string, 1 | 2>(); const nho = new Map<string, Promise<AudioBuffer>>();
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
/** Mở máy âm thanh lần đầu chặn luồng chính vài trăm ms trên máy bàn (đo 372 ms), rơi đúng lúc con lớn đang nhảy ra thì khựng. Chỗ học hâm sẵn một lần khi tay vừa rảnh sau cú chạm đầu, rồi cho ngủ lại. Đang im vì bất cứ luật nào thì không mở. */
export function hamTieng(): void { if (ctx || typeof window === 'undefined') return; window.setTimeout(() => { const chay = () => { if (ctx || usePreferencesStore.getState().tiengRobot === false || imVi('dung', { ...canhTieng(boNgon(window.location.pathname), null, null), tuChat: null })) return; if (moAm()) hoanNgu(); }; if (window.requestIdleCallback) window.requestIdleCallback(chay, { timeout: 2_000 }); else chay(); }, 700); }
export const dangThuAm = () => { for (const x of micro) if (x.readyState !== 'live') micro.delete(x); return micro.size > 0; };
/** Tiếng động của khoá nhỏ xuống trong lúc này. Xét cả giờ hết câu: máy âm thanh bị cho ngủ giữa câu thì `onended` không tới. */
let hetLuc = 0; themTiengRobot(() => !!dang && ctx?.state === 'running' && ctx.currentTime < hetLuc && usePreferencesStore.getState().tiengRobot !== false);
const hoanNgu = () => { window.clearTimeout(nguDi); nguDi = window.setTimeout(() => { if (!dang) void ctx?.suspend(); }, 4000); };
const coTiengKhac = () => useNutNoiStore.getState().manDay > 0 || banTieng() || tiengSanh();
/** Đang nói mà bài học bật tiếng (hay bấm loa rồi đang chờ tiếng): nhỏ dần trong một nhịp rồi thôi, không nói bù. */
let loa: GainNode | null = null; let thoiCanh = () => {};
const nhuong = () => { const l = loa; if (l && ctx) l.gain.setTargetAtTime(0, ctx.currentTime, 0.04); lan += 1; const toi = lan; window.setTimeout(() => { if (toi === lan) dungTieng(); }, 160); };
const canhBaiHoc = () => { thoiCanh(); thoiCanh = khiBanTieng(nhuong, dangXem); };
let tiengSanh = () => false; /** Sảnh ngoại ngữ tự báo lúc đang nói câu dài, để hai giọng không chồng nhau. */
export const datTiengSanh = (f: () => boolean) => { tiengSanh = f; };

const layTep = (url: string, c: AudioContext) => { let p = nho.get(url); if (!p) { p = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)); p.catch(() => nho.delete(url)); nho.set(url, p); } return p; };
async function keu(g: GiongRobot, t: TenTieng, to: number): Promise<boolean> {
  const c = moAm(); if (!c || to <= 0) return false; const k = `${g}/${t}`; const n: 1 | 2 = cach.get(k) === 1 ? 2 : 1; cach.set(k, n); lan += 1; const toi = lan; window.clearTimeout(nguDi); const thuc = c.resume();
  try { const b = await layTep(duongTieng(g, t, n), c); await thuc; if (toi !== lan || document.hidden || banTieng()) { hoanNgu(); return false; } dungTieng(false); const s = c.createBufferSource(); const v = c.createGain(); loa = v; v.gain.value = to; s.buffer = b; s.connect(v).connect(c.destination); s.onended = () => { if (dang === s) { dang = null; thoiCanh(); hoanNgu(); } }; dang = s; canhBaiHoc(); const tre = treCua(t); s.start(c.currentTime + tre); hetLuc = c.currentTime + tre + b.duration; baoTieng({ ten: t, giong: g, cach: n, tre, mau: () => ({ data: b.getChannelData(0), nhip: b.sampleRate }) }); return true; } catch { hoanNgu(); return false; }
}
/** Dừng tiếng đang kêu và bỏ tiếng đang tải. */
export function dungTieng(boTai = true): void { if (boTai) lan += 1; thoiCanh(); const ds = [phu, dang]; phu = dang = null; ds.forEach((s) => { try { s?.stop(); } catch { /* đã dừng */ } }); }

/** Tắt ở nút nào, trong Cài đặt hay từ máy khác đồng bộ về: im ngay giữa câu, bỏ cả tệp đang tải. Bật lại không nói bù. */
usePreferencesStore.subscribe((s, t) => { if (s.tiengRobot === false && t.tiengRobot !== false) dungTieng(); });

/** Phát nối tiếp: tiếng cảm thán rồi câu nói. Tệp nào không tải được thì bỏ tệp đó. */
async function keuChuoi(ds: Array<{ url: string; ten: TenTieng; g: GiongRobot; cach: 1 | 2; cau?: CauNoi }>, to: number, tre: number): Promise<void> {
  const c = moAm(); if (!c || to <= 0 || !ds.length) return; lan += 1; const toi = lan; window.clearTimeout(nguDi); const thuc = c.resume(); const hen = c.currentTime + tre;
  try { const bs = await Promise.all(ds.map((x) => layTep(x.url, c).catch(() => null))); await thuc; if (toi !== lan || document.hidden || banTieng() || !bs.some(Boolean)) { hoanNgu(); return; } dungTieng(false); const v = c.createGain(); loa = v; canhBaiHoc(); v.gain.value = to; v.connect(c.destination); let luc = Math.max(c.currentTime + 0.02, hen); let truocDo: AudioBufferSourceNode | null = null;
    bs.forEach((b, i) => { if (!b) return; const s = c.createBufferSource(); s.buffer = b; s.connect(v); s.start(luc); const nghi = luc - c.currentTime; window.setTimeout(() => { if (dang === s || phu === s) baoTieng({ ten: ds[i].ten, cau: ds[i].cau, giong: ds[i].g, cach: ds[i].cach, tre: 0, mau: () => ({ data: b.getChannelData(0), nhip: b.sampleRate }) }); }, nghi * 1000); hetLuc = luc + b.duration; luc += b.duration + 0.05; phu = truocDo; dang = truocDo = s; s.onended = () => { if (dang === s) { dang = null; thoiCanh(); hoanNgu(); } }; }); } catch { hoanNgu(); }
}
const canhTieng = (duong: string, tuTruoc: number | null, tuCung: number | null) => ({ bat: true, duong, daCham: daCham || !!navigator.userActivation?.hasBeenActive, an: document.hidden, video: dangXem(), nhac: useMusicStore.getState().isPlaying, ghiAm: dangThuAm(), dangNoi: coTiengKhac(), tuTruoc, tuCung });
/** Giọng của trang này: giọng đang chọn, hay giọng gốc của thứ tiếng đang học. null: thứ tiếng chưa có giọng, im. */
export const giongNay = (): GiongRobot | null => giongO(boNgon(window.location.pathname), docGiong(usePreferencesStore.getState().giongRobot));
/** Phản ứng lớn, hoặc lúc rảnh cất lời: một tiếng cảm thán và (nếu có) một câu nói, cùng một giọng; giọng chưa thu câu thì chỉ kêu cảm thán. Qua đúng những luật im của `phatTieng`; chỉ riêng tiếng vừa kêu xong chưa lâu thì bỏ tiếng đó, vẫn nói câu. */
export function phatPhanUng(ten: TenTieng | null, noi: CauNoi | null, tre = 0): boolean {
  if (typeof window === 'undefined') return false; const g = giongNay(); const cau = g && noi && duongCau(g, noi); if (!g || (!ten && !cau)) return false; const p = usePreferencesStore.getState(); if (p.tiengRobot === false) return false; const nay = performance.now(); const duong = boNgon(window.location.pathname); const tu = (x: number | undefined) => (x ? nay - x : null);
  const im = imVi(ten ?? 'dung', { ...canhTieng(duong, tu(truoc), ten ? tu(cung.get(ten)) : null), tuChat: null }); if (im && !(im === 'lap' && cau)) return false;
  truoc = nay; const ds: Parameters<typeof keuChuoi>[0] = []; if (ten && !im) { cung.set(ten, nay); const k = `${g}/${ten}`; const n: 1 | 2 = cach.get(k) === 1 ? 2 : 1; cach.set(k, n); ds.push({ url: duongTieng(g, ten, n), ten, g, cach: n }); } if (cau && noi) ds.push({ url: cau, ten: ten ?? 'dung', g, cach: 1, cau: noi });
  void keuChuoi(ds, doTo(p.amRobot ?? AM_MAC_DINH, new Date().getHours()), tre); return true;
}

const ganCau = new Map<keyof typeof SO_CAU, number[]>();
/** Lúc rảnh thì nói hẳn một câu; bị bấm thì có lúc nói, có lúc chỉ kêu, để mỗi lần mỗi khác. Giọng chưa thu câu thì chỉ kêu. */
export function phatRieng(ten: TenTieng, chuyen: keyof typeof SO_CAU, viec?: ViecRobot, ngau = Math.random()): boolean {
  const g = typeof window === 'undefined' ? null : giongNay(); if (!g) return false; if (!TIENG_CAU[g] || (chuyen === 'choc' && ngau > 0.6)) return phatTieng(ten);
  const gan = ganCau.get(chuyen) ?? []; const i = chonLoiHoc(SO_CAU[chuyen], gan, Math.random(), viec && CHOC_HOP[viec]); const duoc = phatPhanUng(chuyen === 'choc' ? ten : null, [chuyen, i]); if (duoc) ganCau.set(chuyen, [...gan, i].slice(-(SO_CAU[chuyen] - 1))); return duoc;
}

/** Kêu một tiếng nếu đúng lúc. Trả về false khi im. Không bao giờ ném lỗi: tiếng là phần thêm vào, hỏng thì thôi. */
export function phatTieng(ten: TenTieng): boolean {
  if (typeof window === 'undefined') return false; const g = giongNay(); const p = usePreferencesStore.getState(); if (!g || p.tiengRobot === false) return false; const nay = performance.now(); const duong = boNgon(window.location.pathname); const tu = (x: number | undefined) => (x ? nay - x : null);
  const im = imVi(ten, { ...canhTieng(duong, tu(truoc), tu(cung.get(ten))), tuChat: tu(truocChat) }); if (im) return false;
  truoc = nay; cung.set(ten, nay); if (laTiengChat(ten)) truocChat = nay; void keu(g, ten, doTo(p.amRobot ?? AM_MAC_DINH, new Date().getHours())); return true;
}
/** Nghe thử trong Cài đặt: người dùng bấm để nghe nên bỏ qua luật giãn cách và giờ khuya. */
export const ngheThu = (g: GiongRobot, t: TenTieng = 'chao'): Promise<boolean> => keu(g, t, doTo(usePreferencesStore.getState().amRobot ?? AM_MAC_DINH, 12));
/** Sảnh ngoại ngữ: robot vừa chạy vừa reo, hoặc tới câu mà giọng đang chọn chưa thu. Sảnh tự lo lúc nào được kêu và to bao nhiêu. */
export const keuSanh = (t: TenTieng, to: number): Promise<boolean> => { const g = giongNay(); return g ? keu(g, t, to * 0.6) : Promise.resolve(false); };
