'use client';
/** Phát lời của đề qua bộ đọc chung (sach-hoc/audio.ts), và biết chắc bài nghe đã phát TRỌN, bị ngắt, hay máy không ra tiếng. */
import { play, type Clip } from '@/components/sach-hoc/audio';
import type { CauNghe } from './kieu';

const NGHI_CAU_MS = 500, NGHI_LUOT_MS = 1500;
export type KetNghe = 'xong' | 'ngat' | 'cam';

/** Đọc quá nhanh so với số chữ thì máy không có giọng của tiếng này: không phải lượt nghe thật. */
export const camTieng = (soChu: number, ms: number) => ms < Math.max(250, soChu * 25);

export function phatLoi(loi: readonly CauNghe[], soLuot: number, ket: (k: KetNghe) => void): void {
  const clips: Clip[] = [];
  for (let l = 0; l < soLuot; l++) {
    if (l) clips.push({ text: '', pauseMs: NGHI_LUOT_MS });
    for (const x of loi) clips.push({ text: x.t, voice: x.g, congKhai: true });
  }
  // Đoạn lặng cuối chỉ chạy khi mọi câu trước đã đọc hết: `onEnd` của bộ đọc gọi cả khi bị dừng.
  clips.push({ text: '', pauseMs: 60 });
  let dau = 0, het = 0;
  const nghi = (clips.length - 1) * NGHI_CAU_MS + (soLuot - 1) * NGHI_LUOT_MS;
  void play(clips, () => {
    if (!het) { ket('ngat'); return; }
    ket(camTieng(loi.reduce((a, x) => a + x.t.length, 0) * soLuot, het - dau - nghi) ? 'cam' : 'xong');
  }, { gapMs: NGHI_CAU_MS, onClip: (i) => { if (!dau) dau = performance.now(); if (i === clips.length - 1) het = performance.now(); } });
}
