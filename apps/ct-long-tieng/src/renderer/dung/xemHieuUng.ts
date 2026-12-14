/**
 * Xem trước GẦN ĐÚNG các hiệu ứng hình chỉ có ở bản xuất (ffmpeg): màu toàn bài, hiệu ứng nhịp, chuyển cảnh.
 * Trả `filter` + `transform` CSS cho lớp video ở giây dựng t. LUT không mô phỏng bằng CSS được — dùng "Xem khung màu thật".
 */
import type { DuAn } from '../../shared/duAn';
import { CHUYEN_SAN, giaiChuyen } from '../../shared/hieuUng';

const xung = (moc: number[], t: number, dai: number) => {
  let p = 0;
  for (const m of moc) if (t >= m && t < m + dai) p = Math.max(p, 1 - (t - m) / dai);
  return p;
};

export function cssXemTruoc(d: DuAn, t: number, dauClip: number[]): { filter?: string; transform?: string } {
  const m = d.mau;
  const loc: string[] = [];
  if (m.sang) loc.push(`brightness(${1 + m.sang * 0.25})`);
  if (m.tuongPhan) loc.push(`contrast(${1 + m.tuongPhan * 0.5})`);
  if (m.baoHoa) loc.push(`saturate(${Math.max(0, 1 + m.baoHoa)})`);
  if (m.nhietDo > 0) loc.push(`sepia(${m.nhietDo * 0.35})`);
  if (m.nhietDo < 0) loc.push(`hue-rotate(${m.nhietDo * 12}deg) saturate(${1 + m.nhietDo * 0.15})`);
  let scale = 1;
  let dx = 0;
  let dy = 0;
  let quay = 0;
  const n = d.hieuUngNhip;
  if (n.punch || n.rung || n.chop) {
    const moc = d.danhDau.filter((x) => (n.theo === 'beat' ? x.loai !== 'tay' : x.loai === 'downbeat')).map((x) => x.t);
    if (n.punch) scale *= 1 + 0.16 * n.punch * xung(moc, t, 0.28);
    if (n.rung) { const r = xung(moc, t, 0.35); dx += 1.4 * n.rung * Math.sin(t * 83) * r; dy += 1.1 * n.rung * Math.cos(t * 71) * r; }
    if (n.chop) { const r = xung(moc, t, 0.18); if (r > 0) loc.push(`brightness(${1 + 0.9 * n.chop * r})`); }
  }
  // Chuyển cảnh: quanh chỗ nối (±d/2) làm mờ / phóng / xoay / lệch cho dễ hình dung.
  for (let i = 1; i < d.chuoi.length; i += 1) {
    const ch = d.chuoi[i].chuyen;
    if (!ch) continue;
    const T = dauClip[i];
    const k = Math.abs(t - T) / (ch.dai / 2);
    if (k >= 1) continue;
    const p = 1 - k;
    const g = giaiChuyen(ch.kieu);
    const kieu = CHUYEN_SAN[ch.kieu] ? ch.kieu : g?.xfade ?? '';
    if (/whip|slide|smooth|wind/.test(kieu)) { loc.push(`blur(${6 * p}px)`); dx += (t < T ? -1 : 1) * 12 * p * (kieu.includes('right') || kieu.includes('phai') ? -1 : 1); }
    else if (/zoom/.test(kieu)) { scale *= 1 + 0.35 * p; loc.push(`blur(${3 * p}px)`); }
    else if (/spin/.test(kieu)) { quay += (t < T ? -1 : 1) * 180 * (1 - k); scale *= 1 + 0.2 * p; }
    else if (/glitch|pixel/.test(kieu)) { dx += (Math.random() - 0.5) * 6 * p; loc.push(`hue-rotate(${90 * p}deg) contrast(${1 + p})`); }
    else if (/flash|white/.test(kieu)) loc.push(`brightness(${1 + 2 * p})`);
    else if (/den|black/.test(kieu)) loc.push(`brightness(${1 - p})`);
    else loc.push(`blur(${4 * p}px)`);
  }
  const tf: string[] = [];
  if (dx || dy) tf.push(`translate(${dx}%, ${dy}%)`);
  if (scale !== 1) tf.push(`scale(${scale})`);
  if (quay) tf.push(`rotate(${quay}deg)`);
  return { ...(loc.length ? { filter: loc.join(' ') } : {}), ...(tf.length ? { transform: tf.join(' ') } : {}) };
}

/** Tối viền + hạt phim xem trước bằng lớp CSS phủ. */
export function lopMauXem(d: DuAn): { toiVien: number; hat: number } {
  return { toiVien: d.mau.toiVien, hat: d.mau.hat };
}
