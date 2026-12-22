/**
 * Cỡ chữ trên tờ hiện ở web (đơn vị cqw = 1% bề rộng tờ). Tên và tên khoá dài thì thu cỡ, rồi mới xuống dòng; chật chiều
 * cao thì thu đều cả khối. Ước bề rộng bằng bảng hệ số chứ không đo DOM: máy chủ và trình duyệt ra cùng một kết quả.
 */
const HEP = new Set([...'iìíỉĩịjlt.,:;\'!|()-fr ']);
/** Bề rộng ước tính của chuỗi, tính bằng em. Ước hơi dư để không bao giờ tràn. */
export function rongEm(s: string): number {
  let r = 0;
  for (const c of s.normalize('NFC')) r += HEP.has(c) ? 0.36 : /[mwMW@—]/.test(c) ? 0.96 : c !== c.toLowerCase() ? 0.76 : 0.58;
  return r;
}
const vua = (s: string, max: number, min: number, rong: number, dong: number) => {
  const em = rongEm(s); const mot = rong / em;
  if (mot >= Math.min(max, 0.62 * max)) return { co: Math.min(max, mot), dong: 1 };
  // Hai dòng không chia đều hoàn hảo ⇒ chừa 12%.
  return { co: Math.max(min, Math.min(max * 0.72, (rong * dong * 0.88) / em)), dong };
};
export function coChuTo(o: { ten: string; khoa: string; lyDo: string; loai: string }) {
  const ten = vua(o.ten, 6.3, 2.2, 74, 2);
  const emKh = rongEm(o.khoa); const kh = emKh * 3.5 <= 74 ? { co: 3.5, dong: 1 } : { co: Math.max(1.9, Math.min(3.5, (74 * 2 * 0.88) / emKh)), dong: 2 };
  const loai = Math.min(5.3, 74 / rongEm(o.loai)); const dongLy = rongEm(o.lyDo) * 1.72 > 58 ? 2 : 1;
  const cao = 2.7 + 1.6 + loai * 1.15 + 2 + 2.23 + 0.2 + ten.co * 1.2 * ten.dong + 1 + 2.32 * dongLy + 0.9 + kh.co * 1.2 * kh.dong;
  return { ten: ten.co, kh: kh.co, loai, k: Math.min(1, Math.round((38.6 / cao) * 1000) / 1000) };
}
