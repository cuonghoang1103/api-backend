'use client';
/**
 * My Language: CuongMini ở các trang luyện, câu khen và tiếng chíp nhỏ.
 *
 * Tiếng chíp để ở đây vì là việc của trình duyệt: một bộ tổng hợp Web Audio tí xíu, không đáng tải tệp.
 * Tệp tên chữ thường `mascot.tsx`: macOS không phân biệt hoa thường nhưng Docker trên Linux thì có.
 */
import CuongMiniRobot, { type CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import type { ViecRobot } from '@/components/cuongmini/dang';
import { datTiengTat, tiengDangTat } from '@/components/cuongmini/tieng/useTiengRobot';
import { banTieng } from '@/lib/banTieng';
import type { Emotion } from '@/lib/mascotData';

export type { Emotion };

// ─── Cute synth voice ────────────────────────────────────────────
let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function mascotMuted(): boolean {
  return typeof window !== 'undefined' && tiengDangTat();
}
export function setMascotMuted(m: boolean): void {
  datTiengTat(m);
}

/** One soft chirp: quick attack, exponential decay — reads as "cute", not "alarm". */
function note(ac: AudioContext, freq: number, at: number, dur: number, type: OscillatorType, gain: number): void {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

/** Sounds only ever play right after a user gesture, which is also what iOS
 *  requires before it lets a page make noise. */
export function playMascotSound(kind: 'praise' | 'cheer' | 'sad' | 'wow' | 'hello'): void {
  if (mascotMuted() || banTieng()) return; // bài học đang phát hay đang tải tiếng thì thôi
  const ac = audio();
  if (!ac) return;
  // Pitch contour carries the emotion the way it does in Animal Crossing babble.
  if (kind === 'praise') {
    note(ac, 988, 0, 0.12, 'triangle', 0.12);
    note(ac, 1319, 0.1, 0.16, 'triangle', 0.12);
  } else if (kind === 'cheer') {
    note(ac, 784, 0, 0.1, 'triangle', 0.12);
    note(ac, 988, 0.09, 0.1, 'triangle', 0.12);
    note(ac, 1175, 0.18, 0.1, 'triangle', 0.12);
    note(ac, 1568, 0.27, 0.22, 'triangle', 0.13);
  } else if (kind === 'sad') {
    note(ac, 523, 0, 0.18, 'sine', 0.1);
    note(ac, 392, 0.16, 0.3, 'sine', 0.09);
  } else if (kind === 'wow') {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1500, ac.currentTime + 0.28);
    g.gain.setValueAtTime(0.11, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.45);
  } else {
    note(ac, 880, 0, 0.1, 'triangle', 0.09);
    note(ac, 1047, 0.09, 0.12, 'triangle', 0.09);
  }
}

// ─── Câu khen, câu động viên sau mỗi câu trả lời ──
const PRAISES_VI = [
  'Tuyệt vời! 🎉', 'Giỏi quá đi!', 'Chuẩn không cần chỉnh!', 'Đỉnh thật đấy!',
  'Yeahhh, đúng rồi!', 'Xuất sắc luôn!', 'Bạn học nhanh ghê!', 'Quá là siêu!',
];
const COMFORTS_VI = [
  'Không sao, thử lại nhé!', 'Suýt đúng rồi, tiếc ghê!', 'Sai một lần, nhớ mười lần!',
  'Câu này khó mà — cố lên!', 'Đừng buồn, mình học tiếp nha!', 'Hít thở sâu… làm lại nào! 💪',
];
const COMBOS_VI = ['Chuỗi %d câu đúng! 🔥', 'Combo x%d! Không cản nổi!', '%d câu liên tiếp — quá đỉnh! ⚡'];
/** Bản tiếng Anh, cùng nhóm. */
const PRAISES_EN = ['Wonderful! 🎉', 'You nailed it!', 'Spot on!', 'Brilliant!', 'Yes, that is right!', 'Excellent work!', 'You learn so fast!', 'Superb!'];
const COMFORTS_EN = ['No worries, try again!', 'So close!', 'One mistake helps you remember!', 'That was a tricky one. Keep going!', 'Chin up, let us carry on!', 'Deep breath… and again! 💪'];
const COMBOS_EN = ['%d in a row! 🔥', 'Combo x%d! Unstoppable!', '%d correct answers straight. Amazing! ⚡'];

export function praisePhrase(streak: number, nn: 'vi' | 'en' = 'vi'): string {
  const COMBOS = nn === 'en' ? COMBOS_EN : COMBOS_VI, PRAISES = nn === 'en' ? PRAISES_EN : PRAISES_VI;
  if (streak >= 3) return COMBOS[streak % COMBOS.length].replace('%d', String(streak));
  return PRAISES[Math.floor(Math.random() * PRAISES.length)];
}
export function comfortPhrase(nn: 'vi' | 'en' = 'vi'): string {
  const COMFORTS = nn === 'en' ? COMFORTS_EN : COMFORTS_VI;
  return COMFORTS[Math.floor(Math.random() * COMFORTS.length)];
}

// ─── CuongMini theo nét mặt ──────────────────────────────────────
const DIEN: Record<Emotion, { mood?: CamXucCuongMini; viecEp?: ViecRobot }> = { happy: {}, cheer: { mood: 'mung' }, think: { mood: 'nghi' }, sad: { mood: 'lo' }, wow: { viecEp: 'ngacNhien' } };

export function Mascot({ emotion = 'happy', size = 160, className = '' }: { emotion?: Emotion; size?: number; className?: string }) {
  return <CuongMiniRobot size={size} {...DIEN[emotion]} choi={emotion === 'happy' && size >= 60} className={`shrink-0 ${className}`} />;
}
