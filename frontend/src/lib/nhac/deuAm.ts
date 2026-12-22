/** Đều âm lượng: hệ số nhân để bài về −14 LUFS mà đỉnh không vượt −1 dB. Chưa đo ⇒ 1 (giữ nguyên). */
export const DICH_LUFS = -14;
export const DINH_TOI_DA = -1;
const lan = (db: number) => 10 ** (db / 20);

export function heSoDeuAm(b: { lufs?: number | null; dinhDb?: number | null } | null | undefined): number {
  if (typeof b?.lufs !== 'number' || !Number.isFinite(b.lufs)) return 1;
  const theoLufs = lan(DICH_LUFS - b.lufs);
  const theoDinh = typeof b.dinhDb === 'number' && Number.isFinite(b.dinhDb) ? lan(DINH_TOI_DA - b.dinhDb) : 1;
  return Math.max(0.1, Math.min(4, theoLufs, theoDinh));
}

/** Âm lượng của hai đĩa lúc nối bài, cân công suất (cos/sin) nên giữa chừng không hụt tiếng. `p` từ 0 tới 1. */
export function mucNoiBai(p: number): { cu: number; moi: number } {
  const x = Math.max(0, Math.min(1, p)) * (Math.PI / 2);
  return { cu: Math.cos(x), moi: Math.sin(x) };
}
