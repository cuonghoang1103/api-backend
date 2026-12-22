/** Dữ liệu "Cân thanh điệu": bản thu Audio-CMN (CC BY-SA) và đường cao độ đo sẵn từ chính bản thu đó. Hàm THUẦN. */
export type ThanhAm = { /** Độ dài tệp, giây. */ dai: number; /** [giây, Hz]. */ f0: [number, number][]; /** mp3 base64. */ am: string };
export type KhoThanh = Record<string, ThanhAm>;
/** Chữ, âm không dấu, thanh đúng, nghĩa. */
export const LUOT: readonly (readonly [chu: string, am: string, thanh: 1 | 2 | 3 | 4, nghia: string])[] = [
  ['妈', 'ma', 1, 'mẹ'], ['茶', 'cha', 2, 'trà'], ['马', 'ma', 3, 'con ngựa'], ['是', 'shi', 4, 'là'], ['书', 'shu', 1, 'sách'],
];
export const DAU: Record<string, readonly string[]> = { ma: ['mā', 'má', 'mǎ', 'mà'], cha: ['chā', 'chá', 'chǎ', 'chà'], shi: ['shī', 'shí', 'shǐ', 'shì'], shu: ['shū', 'shú', 'shǔ', 'shù'] };
export const KE = ['Giọng cao và giữ ngang.', 'Giọng từ giữa vút lên.', 'Giọng xuống thấp rồi nhấc lên.', 'Giọng từ cao rơi thẳng xuống.'];

/** Đường cao độ thành path trong khung 400 × 190; `toi` = chỉ vẽ tới giây đó. */
export function duongCaoDo(f0: readonly [number, number][], toi = Infinity): string {
  const a = f0[0][0], b = f0[f0.length - 1][0];
  return f0.filter(([t]) => t <= toi).map(([t, h], i) => `${i ? 'L' : 'M'}${(22 + ((t - a) / (b - a)) * 356).toFixed(1)} ${(95 - Math.log2(h / 215) * 118).toFixed(1)}`).join('');
}
/** Góc đòn cân (độ) ở giây `t`: giọng lên thì đĩa lên. Ngoài khoảng có giọng ⇒ 0. */
export function gocCan(f0: readonly [number, number][], t: number): number {
  if (t < f0[0][0] || t > f0[f0.length - 1][0] + 0.12) return 0;
  let i = 0;
  while (i < f0.length - 1 && f0[i + 1][0] <= t) i++;
  return Math.max(-16, Math.min(16, Math.log2(f0[i][1] / 215) * 24));
}
