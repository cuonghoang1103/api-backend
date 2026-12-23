/** Chọn hình bìa pixel cho bài chưa có bìa. Thứ tự hàng phải khớp CAC_LOAI trong scripts/nhac-pixel/bia.mjs (có test). */
export const CAC_LOAI = ['den', 'sen', 'dan', 'pho', 'nui', 'remix', 'lofi', 'piano', 'bien'] as const;
export type LoaiBia = (typeof CAC_LOAI)[number];
export interface BaiCanBia { id: string | number; title: string; artist?: string; category?: string | null; tamTrang?: string | null; language?: string | null }

export const bam = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const CHU_HAN = /[㐀-鿿]/, DAU_VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

/** Loại theo điều biết chắc trước (mục Remix, thẻ tâm trạng, tên bài), rồi ngôn ngữ, cuối cùng chia đều theo mã bài. */
export function loaiBia(b: BaiCanBia): LoaiBia {
  const ten = `${b.title} ${b.artist ?? ''}`.toLowerCase(), the = (b.tamTrang ?? '').split(','), n = bam(String(b.id));
  if (b.category === 'REMIX' || /\b(remix|vinahouse|edm|house|dj)\b/.test(ten)) return 'remix';
  if (/piano|nocturne|sonata|không lời|instrumental/.test(ten) || the.includes('khong-loi')) return 'piano';
  if (/lo-?fi|chill/.test(ten) || the.includes('lofi') || the.includes('tap-trung')) return 'lofi';
  if (/acoustic|guitar|unplugged|mộc/.test(ten)) return 'dan';
  if (the.includes('thien-nhien') || the.includes('thu-gian') || the.includes('mua') || /\b(sea|ocean|beach|summer)\b|biển|đại dương/.test(ten)) return 'bien';
  const nn = b.language || (CHU_HAN.test(ten) ? 'zh' : DAU_VIET.test(ten) ? 'vi' : '');
  if (nn === 'zh') return 'nui';
  if (nn === 'vi') return (['den', 'sen', 'dan', 'bien', 'den', 'sen'] as const)[n % 6];
  return (['pho', 'lofi', 'pho', 'bien', 'dan', 'pho'] as const)[n % 6];
}
/** Vị trí ô trong tấm bìa: cột = bảng màu, hàng = loại. */
export const oBia = (b: BaiCanBia): [number, number] => [(bam(String(b.id)) >>> 8) % 3, CAC_LOAI.indexOf(loaiBia(b))];
/** Cỡ hiện của một ô (px CSS) và tấm dùng, sao cho mỗi điểm lưới luôn là số nguyên điểm ảnh trên màn thường lẫn Retina. */
export function chonTam(co: number): { tam: 44 | 88 | 132; hien: number } {
  for (const [hien, tam] of [[44, 44], [66, 132], [88, 88], [132, 132], [176, 88], [264, 132], [352, 88]] as const) if (hien >= co) return { hien, tam };
  return { hien: Math.ceil(co / 88) * 88, tam: 88 };
}
