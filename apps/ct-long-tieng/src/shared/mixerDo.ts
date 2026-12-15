/** J5 — kiểu kết quả ĐO ÂM của mixer (ffmpeg ebur128, đo ở main/mixerDo.ts) — dùng chung main ↔ renderer. */

export interface DoKenh {
  /** Độ to tích hợp (LUFS); null = im lặng / không đo được. */
  lufs: number | null;
  lra: number | null;
  /** Đỉnh thật (dBTP) và đỉnh mẫu (dBFS). */
  dinhThat: number | null;
  dinh: number | null;
  /** Độ to tức thời lớn nhất (LUFS, cửa sổ 400 ms). */
  mMax: number | null;
  /** Độ to tức thời mỗi `buoc` giây (LUFS; null = im) — để kiểm keyframe âm lượng theo thời gian. */
  theoGiay?: Array<number | null>;
  buoc?: number;
}
export type TenKenhDo = 'giong' | 'nhac' | 'sfx' | 'master';
export interface KetQuaDoAm { kenh: Partial<Record<TenKenhDo, DoKenh>>; mucTieu: number | null; luc: string; tep?: string }
