'use client';

/**
 * Phát âm thanh cho khoá IELTS: ưu tiên file mp3 giọng Anh thật do máy chủ
 * sinh (Google WaveNet, `POST /ielts/doc`, lưu trên R2), lùi về giọng máy
 * của trình duyệt khi chưa đăng nhập / máy chủ chưa có khoá / mất mạng.
 *
 * Một hàng đợi toàn trang: bấm loa khác thì câu đang đọc dừng ngay — hai
 * giọng chồng lên nhau là thứ người học ghét nhất.
 */
import api from '@/lib/api';
import { phaThe, themNguonTieng, type TrangThaiTieng } from '@/lib/banTieng';
import { tepTinh } from './moiTruong';

import type { Voice } from './types';
export type { Voice };

/**
 * Thời gian chờ cho mọi lời gọi AI của khoá học (gia sư, chấm viết/nói/chữ).
 * Mặc định của axios là 30 giây — đúng bằng lúc cổng rambo treo mới bị coi là
 * hỏng, nên trang bỏ cuộc NGAY trước khi máy chủ kịp chuyển sang cổng dự phòng
 * (đo thật 27/09: rambo treo 2×30s rồi mới lùi sang modelapi).
 */
export const AI_TIMEOUT = { timeout: 150_000 };
export type Clip = {
  text: string;
  voice?: Voice;
  /** Tốc độ 0,6–1,2 (mặc định 0,95). */
  toc?: number;
  /** 'danhvan': "W, A, L, S, H" — đọc từng tên chữ cái, ngắt nhịp. */
  kieu?: 'danhvan';
  /** Phát tệp âm thanh có sẵn (nhạc hiệu) thay vì đọc `text`. */
  sfx?: string;
  /** Im lặng chừng ấy mili-giây (thời gian đọc câu hỏi) thay vì đọc `text`. */
  pauseMs?: number;
  /** Đoạn TIẾNG VIỆT — tự nhận khi chữ có dấu Việt. Máy chủ (/ielts/doc) chỉ có giọng ngoại ngữ ⇒ đọc bằng
   *  giọng vi-VN của máy; máy không có giọng Việt thì bỏ qua (chữ vẫn hiện) — KHÔNG để giọng Anh đọc bồi. */
  viet?: boolean;
  /** Hỏi giọng máy chủ qua tuyến CÔNG KHAI `POST /ctlanguage/doc` (khách chưa đăng nhập cũng nghe được giọng Azure — đúng
   *  tuyến app CT Language dùng, `GiongSachHoc.choPhepKhach`). Cùng dịch vụ `docTo` + cùng tệp R2 với `/ielts/doc`; chỉ khác
   *  danh tính tính trần (khách ⇒ theo IP). Tuyến đó nhận ≤ 600 ký tự ⇒ đoạn dài hơn vẫn đi `/ielts/doc`. */
  congKhai?: boolean;
};

/** Trần ký tự của `POST /ctlanguage/doc` (api-backend `ctlanguage.doc.routes.ts`). */
const TOI_DA_CONG_KHAI = 600;

const DAU_VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
const laViet = (c: Clip) => !c.sfx && !c.pauseMs && (c.viet || DAU_VIET.test(c.text));

/**
 * Tốc độ nghe người học chọn (0,75 / 1 / 1,25) — nhớ trên máy. Áp bằng
 * `playbackRate` nên đổi tốc độ KHÔNG phải sinh lại file.
 */
const RATE_KEY = 'sachhoc:toc-do';
let userRate = 1;
try { const v = Number(localStorage.getItem(RATE_KEY)); if (v >= 0.5 && v <= 1.5) userRate = v; } catch { /* SSR / chế độ riêng tư */ }
const rateSubs = new Set<(r: number) => void>();
export function getRate() { return userRate; }
export function setRate(r: number) {
  userRate = r;
  try { localStorage.setItem(RATE_KEY, String(r)); } catch { /* bỏ qua */ }
  if (audio) audio.playbackRate = r * (audio.dataset.nam === '1' ? NAM_RATE : 1);
  rateSubs.forEach((f) => f(r));
}
export function onRate(f: (r: number) => void) { rateSubs.add(f); return () => { rateSubs.delete(f); }; }

/**
 * Giọng Google Dịch chỉ có MỘT giọng mỗi thứ tiếng. Để hai người trong hội
 * thoại nghe khác nhau, câu của vai NAM phát chậm lại một chút và KHÔNG giữ
 * cao độ (preservesPitch = false) — giọng trầm xuống rõ rệt. Có khoá WaveNet
 * thì máy chủ trả giọng nam thật và mẹo này tự tắt.
 */
const NAM_RATE = 0.86;

type Kq = { url: string | null; don: boolean };
/** Kết quả theo câu — lưu cả lượt ĐANG TẢI (Promise) để bấm liên tục không gửi trùng. */
const cache = new Map<string, Promise<Kq>>();
let audio: HTMLAudioElement | null = null;
let run = 0;
/** Kết thúc lời chờ của đoạn đang phát — dừng giữa chừng thì `ended` không bao giờ bắn. */
let cancelCur: (() => void) | null = null;
/** `onEnd` của lượt đang phát — gọi NGAY khi lượt bị dừng/bị lượt mới chen vào. */
let curOnEnd: (() => void) | null = null;
/** Máy chủ nói không có khoá TTS → khỏi hỏi lại cho mỗi câu. */
let serverOff = false;

/**
 * MỘT phần tử <audio> dùng chung cho cả trang, "mở khoá" ngay trong cú bấm.
 * Safari/iPad chỉ cho phát âm thanh trong lúc xử lý cú bấm; ta phải chờ mạng
 * (máy chủ tạo giọng ~0,1–2,5 giây) rồi mới có tệp, nên `new Audio().play()`
 * sau lúc chờ bị chặn ⇒ lần bấm đầu im lặng, bấm lần hai (tệp đã có) mới kêu.
 * Phần tử đã được play() trong cú bấm thì về sau đổi `src` và phát tiếp được.
 */
// Tệp im lặng 0,15 giây CÙNG tên miền — `data:` bị CSP media-src chặn (đo 03/10).
const SILENT = '/audio/im-lang.mp3';
let el: HTMLAudioElement | null = null;
/** Âm lượng 0–1 (thanh âm lượng của phòng thi Listening, 12/11/2026) — nhớ trên máy, áp ngay lên tệp đang phát. */
const VOL_KEY = 'sachhoc:am-luong';
let userVolume = 1;
try { const v = Number(localStorage.getItem(VOL_KEY)); if (v >= 0 && v <= 1 && !Number.isNaN(v) && localStorage.getItem(VOL_KEY) != null) userVolume = v; } catch { /* SSR */ }
export function getVolume() { return userVolume; }
export function setVolume(v: number) {
  userVolume = Math.min(1, Math.max(0, v));
  if (el) el.volume = userVolume;
  try { localStorage.setItem(VOL_KEY, String(userVolume)); } catch { /* bỏ qua */ }
}
function moKhoa() {
  if (typeof window === 'undefined') return;
  if (!el) {
    el = new Audio();
    el.preload = 'auto';
    el.volume = userVolume;
    el.src = tepTinh(SILENT); // app desktop: tệp tĩnh phải xin bằng địa chỉ tuyệt đối
    el.play().catch(() => { /* ngoài cú bấm — lần sau sẽ mở được */ });
  }
}

/** Giọng mặc định của khoá đang mở (IELTS: uk-nu, tiếng Nhật: ja-nu) — CoursePage đặt. */
let defaultVoice: Voice = 'uk-nu';
export function setDefaultVoice(v: Voice) { defaultVoice = v; }
/** Thứ tiếng của khoá đang mở, suy từ giọng mặc định — PhatAm/GoiGiaSu dùng. */
export function ngonNguKhoa(): 'en' | 'ja' | 'zh' { return defaultVoice.startsWith('ja') ? 'ja' : defaultVoice.startsWith('zh') ? 'zh' : 'en'; }

const keyOf = (c: Clip) => `${c.voice ?? defaultVoice}|${c.toc ?? 0.95}|${c.kieu ?? ''}|${c.text}`;

function urlFor(c: Clip): Promise<Kq> {
  if (serverOff) return Promise.resolve({ url: null, don: false });
  const k = keyOf(c);
  const co = cache.get(k);
  if (co) return co;
  const duong = c.congKhai && c.text.length <= TOI_DA_CONG_KHAI ? '/ctlanguage/doc' : '/ielts/doc';
  const p = api.post(duong, { text: c.text, giong: c.voice ?? defaultVoice, toc: c.toc, kieu: c.kieu })
    .then((res) => {
      const d = res.data?.data as { url: string | null; lyDo?: string; giongDon?: boolean } | undefined;
      if (d?.lyDo === 'no_tts_key') serverOff = true;
      return { url: d?.url ?? null, don: !!d?.giongDon };
    })
    .catch(() => {
      cache.delete(k); // 401 (chưa đăng nhập) hay mất mạng: lần này đọc bằng trình duyệt, lần sau hỏi lại
      return { url: null, don: false };
    });
  cache.set(k, p);
  return p;
}

/** Tải trước (không chờ) — để câu sau đã sẵn khi câu trước đọc xong. */
function taiTruoc(c?: Clip) {
  if (c && !c.sfx && !c.pauseMs && c.text && !laViet(c)) {
    void urlFor(c).then((r) => {
      if (r.url) { const a = new Audio(); a.preload = 'auto'; a.src = r.url; } // trình duyệt kéo tệp vào bộ đệm
    });
  }
}

function browserVoice(v?: Voice): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis.getVoices();
  const vv = v ?? defaultVoice;
  const nam = vv.endsWith('nam');
  const lang = vv.startsWith('ja') ? 'ja' : vv.startsWith('zh') ? 'zh' : 'en';
  const want = vv.startsWith('ja') ? 'ja-JP' : vv.startsWith('zh') ? 'zh-CN' : vv.startsWith('us') ? 'en-US' : vv.startsWith('au') ? 'en-AU' : vv.startsWith('ca') ? 'en-CA' : vv.startsWith('nz') ? 'en-NZ' : vv.startsWith('ie') ? 'en-IE' : 'en-GB';
  const pool = all.filter((x) => x.lang?.replace('_', '-').startsWith(lang));
  // Giọng hệ thống không ghi giới tính — đoán theo tên quen thuộc của macOS/Windows/Chrome.
  const MALE = /(daniel|alex|fred|tom|oliver|arthur|aaron|rishi|david|mark|george|guy|ryan|otoya|hattori|ichiro|keita|male|男)/i;
  const FEMALE = /(samantha|karen|serena|kate|moira|tessa|victoria|susan|zira|hazel|libby|sonia|kyoko|o-ren|haruka|ayumi|nanami|female|女)/i;
  // Ưu tiên giọng chất lượng cao (Premium/Enhanced/Natural/Google) hơn giọng "compact".
  const score = (x: SpeechSynthesisVoice) =>
    (x.lang?.replace('_', '-') === want ? 4 : 0) + (/premium|enhanced|natural|neural|google/i.test(x.name) ? 3 : 0)
    + ((nam ? MALE : FEMALE).test(x.name) ? 5 : 0) - ((nam ? FEMALE : MALE).test(x.name) ? 5 : 0);
  return pool.sort((a, b) => score(b) - score(a))[0];
}

function browserSay(c: Clip): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return resolve();
    // Đánh vần: mỗi chữ một câu riêng, nếu gộp "W, A, L" giọng máy đọc "A" như mạo từ.
    const parts = c.kieu === 'danhvan' ? c.text.split(/\s*,\s*/) : [c.text];
    if (laViet(c)) {
      const vi = window.speechSynthesis.getVoices().filter((x) => x.lang?.replace('_', '-').toLowerCase().startsWith('vi'));
      if (!vi.length) return resolve();
      const u = new SpeechSynthesisUtterance(c.text);
      u.voice = vi.sort((a, b) => Number(/premium|enhanced|natural|google/i.test(b.name)) - Number(/premium|enhanced|natural|google/i.test(a.name)))[0]!;
      u.lang = u.voice.lang;
      u.rate = 0.95 * userRate;
      u.onend = () => resolve(); u.onerror = () => resolve();
      window.speechSynthesis.speak(u);
      return;
    }
    const voice = browserVoice(c.voice);
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || ((c.voice ?? defaultVoice).startsWith('ja') ? 'ja-JP' : (c.voice ?? defaultVoice).startsWith('zh') ? 'zh-CN' : 'en-GB');
      u.rate = (c.toc ?? 0.95) * (c.kieu === 'danhvan' ? 0.85 : 0.95) * userRate;
      if ((c.voice ?? defaultVoice).endsWith('nam')) u.pitch = 0.8;
      if (i === parts.length - 1) { u.onend = () => resolve(); u.onerror = () => resolve(); }
      window.speechSynthesis.speak(u);
    });
  });
}

/** Bỏ qua đoạn đang phát (một câu dẫn, khoảng lặng, nhạc hiệu) — phát tiếp đoạn sau. */
export function skipClip() {
  audio?.pause();
  cancelCur?.();
}

/** Lượt phát đang chạy (kể cả khoảng lặng giữa hai câu, giờ đọc câu hỏi của bài nghe). 0 = không có. */
let luotMo = 0;
/** Đoạn thứ mấy từ lúc mở trang, và đang ở khoảng lặng cố ý (nghỉ giữa hai câu, giờ đọc câu hỏi). */
let doan = 0;
let dangNghi = false;
/**
 * Bộ đọc này đang phát, đang chờ tệp hay im. Thẻ audio của nó tạo bằng `new Audio()` nên không ai
 * dò thấy trong trang; CuongMini từng cất tiếng đè lên câu tiếng Trung đang tải vì vậy (29/12/2026).
 */
export function trangThaiDoc(): TrangThaiTieng {
  if (dangTamDung) return { pha: 'im' };
  const p = audio ? phaThe(audio) : 'im';
  if (p === 'phat' || (luotMo !== 0 && dangNghi)) return { pha: 'phat' };
  return { pha: luotMo !== 0 || p === 'cho' ? 'cho' : 'im', luot: doan };
}
if (typeof window !== 'undefined') themNguonTieng(trangThaiDoc);
export const dangCoLuotPhat = () => luotMo !== 0 || dangPhatTieng();

export function stopAudio() {
  dangTamDung = false;
  dangNghi = false;
  luotMo = 0;
  run += 1;
  audio?.pause();
  cancelCur?.();
  cancelCur = null;
  audio = null;
  try { window.speechSynthesis?.cancel(); } catch { /* bỏ qua */ }
  // Báo lượt cũ đã dừng NGAY BÂY GIỜ. Trước 03/10 nó báo muộn — sau khi lượt
  // mới đã chạy — và tắt nhầm đèn "đang phát" của lượt mới ⇒ người học tưởng
  // chưa phát, bấm lại, thành dừng… phải bấm 2–3 lần mới nghe.
  const f = curOnEnd;
  curOnEnd = null;
  f?.();
}

/**
 * ⏸ TẠM DỪNG tại chỗ (19/10/2026 — phòng CuongMini): dừng tiếng đang phát mà KHÔNG kết thúc
 * lượt (không gọi onEnd) — `tiepAudio()` phát tiếp đúng chỗ đang dở. Khác `stopAudio()` (hủy hẳn).
 */
let dangTamDung = false;
export function tamDungAudio(): boolean {
  if (dangTamDung) return true;
  let co = false;
  if (audio && !audio.paused && !audio.ended) { audio.pause(); co = true; }
  try { if (window.speechSynthesis?.speaking) { window.speechSynthesis.pause(); co = true; } } catch { /* bỏ qua */ }
  dangTamDung = co;
  return co;
}
export function tiepAudio(): void {
  if (!dangTamDung) return;
  dangTamDung = false;
  if (audio && audio.paused && !audio.ended) audio.play().catch(() => cancelCur?.());
  try { window.speechSynthesis?.resume(); } catch { /* bỏ qua */ }
}

/** Có tiếng đang phát ngay lúc này không — nhân vật gia sư mấp máy môi theo cái này (đọc mỗi khung hình). */
export function dangPhatTieng(): boolean {
  if (audio && !audio.paused && !audio.ended) return true;
  try { return !!window.speechSynthesis?.speaking; } catch { return false; }
}

/** Đang phát tới đâu trong tệp hiện tại (0–1) — tô chữ chạy theo tiếng. null khi không phát hoặc đang dùng giọng trình duyệt. */
export function phanDaPhat(): number | null {
  if (!audio || audio.ended || !Number.isFinite(audio.duration) || audio.duration <= 0) return null;
  return Math.min(1, audio.currentTime / audio.duration);
}

/* Rời trang, ẩn tab trình duyệt: dừng — không để tiếng chạy khi người học đã đi chỗ khác. */
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => stopAudio());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });
}

/**
 * Phát lần lượt các đoạn; `onEnd` gọi khi xong hết hoặc bị dừng.
 * `opt.onClip(i)` báo đoạn thứ i bắt đầu (tô sáng dòng đang đọc), `opt.gapMs`
 * nghỉ giữa hai đoạn (người học kịp chép bài nghe).
 */
export async function play(clips: Clip | Clip[], onEnd?: () => void, opt?: { onClip?: (i: number) => void; gapMs?: number }) {
  // Thứ tự quan trọng: dừng lượt cũ (gọi onEnd CŨ) rồi mới ghi onEnd MỚI. Bên gọi
  // có đèn trạng thái phải gọi play() TRƯỚC rồi mới bật đèn của mình.
  stopAudio();
  moKhoa();
  const my = run;
  luotMo = my;
  curOnEnd = onEnd ?? null;
  // Bỏ markup trước khi đọc: {漢字|かな} → 漢字, **đậm** → đậm. Cụm có CHỮ SỐ ({1日|ついたち},
  // {20日|はつか}, {7時|しちじ}) thì đọc theo furigana — máy đọc "1日" dễ ra いちにち (05/10/2026).
  // Chỉ khi furigana là kana: khoá CH dùng cùng cú pháp cho pinyin, không đọc chữ Latin.
  const clean = (t: string) => t
    .replace(/\{([^|}]+)\|([^}]+)\}/g, (_m, goc: string, doc: string) => (/[0-9０-９]/.test(goc) && /^[\u3040-\u30ffー]+$/.test(doc) ? doc : goc))
    .replace(/\*\*|==|~~/g, '');
  const list = (Array.isArray(clips) ? clips : [clips]).map((c) => ({ ...c, text: clean(c.text) }));
  // Hỏi máy chủ ngay cho câu đầu và hai câu kế — không đợi tới lượt.
  list.slice(0, 3).forEach(taiTruoc);
  try {
    for (const [i, c] of list.entries()) {
      if (my !== run) return;
      if (i > 0 && opt?.gapMs) {
        dangNghi = true;
        await new Promise((r) => setTimeout(r, opt.gapMs));
        if (my !== run) return;
        dangNghi = false;
      }
      doan += 1;
      taiTruoc(list[i + 2]);
      if (c.pauseMs) {
        opt?.onClip?.(i);
        dangNghi = true;
        await new Promise<void>((resolve) => { const t = setTimeout(resolve, c.pauseMs); cancelCur = () => { clearTimeout(t); resolve(); }; });
        if (my === run) dangNghi = false;
        continue;
      }
      const { url, don } = c.sfx ? { url: c.sfx, don: false } : laViet(c) ? { url: null, don: false } : await urlFor(c);
      if (my !== run) return;
      opt?.onClip?.(i);
      if (url && el) {
        await new Promise<void>((resolve) => {
          const a = el!;
          const nam = don && (c.voice ?? defaultVoice).endsWith('nam');
          a.onended = null; a.onerror = null;
          a.src = url;
          a.dataset.nam = nam ? '1' : '0';
          a.preservesPitch = !nam;
          // Nhạc hiệu luôn phát đúng tốc độ gốc — chỉnh 0.75× là cho lời nói.
          a.defaultPlaybackRate = c.sfx ? 1 : userRate * (nam ? NAM_RATE : 1);
          a.playbackRate = a.defaultPlaybackRate;
          audio = a;
          cancelCur = resolve;
          a.onended = () => resolve();
          // Nhạc hiệu hỏng thì bỏ qua lặng lẽ — không đọc chữ rỗng.
          const lui = () => { if (my === run) (c.sfx ? Promise.resolve() : browserSay(c)).then(resolve); else resolve(); };
          a.onerror = lui;
          a.play().catch(lui);
        });
      } else {
        await new Promise<void>((resolve) => {
          cancelCur = resolve;
          browserSay(c).then(resolve);
        });
      }
    }
  } finally {
    if (luotMo === my) luotMo = 0;
    // Chỉ lượt CÒN HIỆU LỰC tự báo xong; lượt bị chen ngang đã được stopAudio() báo rồi.
    if (my === run && curOnEnd === (onEnd ?? null)) {
      curOnEnd = null;
      onEnd?.();
    }
  }
}
