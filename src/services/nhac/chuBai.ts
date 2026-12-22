/** Chữ của tên bài / ca sĩ: giải mã thực thể HTML (MUS-05), gọn khoảng trắng, đoán bài bị đảo tên với ca sĩ (MUS-11). */
import { giaiMaThucThe } from '../../utils/boTheHtml.js';

export function sachChu(s: unknown, toiDa = 255): string {
  // YouTube có khi mã hai lớp (`&amp;amp;`) ⇒ giải tối đa hai lượt.
  let t = String(s ?? '');
  for (let i = 0; i < 2 && /&(#\d+|#x[\da-f]+|\w+);/i.test(t); i++) t = giaiMaThucThe(t);
  return t.replace(/\s+/g, ' ').trim().slice(0, toiDa);
}

const NHAN = /\b(official|audio|mv|m\/v|music video|lyrics?|video|visualizer|live)\b/i;
const boNhan = (s: string) => s
  .replace(/[([][^)\]]*\b(official|audio|mv|m\/v|lyrics?|video|visualizer)\b[^)\]]*[)\]]/gi, ' ')
  .split('|').map((x) => x.trim()).filter((x) => x && !(NHAN.test(x) && x.replace(NHAN, '').replace(/\b(official|music|audio|video|mv|lyrics?)\b/gi, '').trim() === '')).join(' | ')
  .replace(/\s+/g, ' ').trim();

/**
 * Bài có dấu hiệu đảo: ô TÊN chứa nhãn kiểu "SƠN TÙNG M-TP | AUDIO", ô CA SĨ lại không có nhãn. Chỉ GỢI Ý — chủ máy bấm mới đổi.
 */
export function goiYDao(title: string, artist: string): { title: string; artist: string } | null {
  if (!title.includes('|') || !NHAN.test(title) || NHAN.test(artist) || !artist.trim()) return null;
  const caSi = boNhan(title);
  if (!caSi || caSi.length > 80) return null;
  return { title: artist.trim(), artist: caSi };
}
