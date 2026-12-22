/** Phần thuần (không React) của từ điển hai thứ tiếng: số nhiều, mã vùng, tên ngôn ngữ. Từ điển và test nhập từ đây. */
export type V = string | number;
export type Tieng = 'vi' | 'en';

/** Số nhiều tiếng Anh: so(1, 'word') ⇒ "1 word" · so(2, 'word') ⇒ "2 words". Nhận cả số đã định dạng ("1,200"). */
export const so = (n: V, mot: string, nhieu = `${mot}s`) => `${n} ${String(n) === '1' ? mot : nhieu}`;

/** Mã cho toLocaleString / Intl. */
export const maVung = (nn: Tieng) => (nn === 'en' ? 'en-GB' : 'vi-VN');

const TEN_TIENG: Record<string, Record<Tieng, string>> = {
  en: { vi: 'Tiếng Anh', en: 'English' }, ja: { vi: 'Tiếng Nhật', en: 'Japanese' }, zh: { vi: 'Tiếng Trung', en: 'Chinese' },
  ko: { vi: 'Tiếng Hàn', en: 'Korean' }, fr: { vi: 'Tiếng Pháp', en: 'French' },
};
/** Tên ngôn ngữ học theo mã; mã lạ ⇒ giữ tên máy chủ trả (`du`). */
export const tenTieng = (ma: string, nn: Tieng, du = ma) => TEN_TIENG[ma.toLowerCase()]?.[nn] ?? du;

export const CO_DAU = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
/** Câu báo lỗi cho người học. Máy chủ báo lỗi bằng tiếng Việt: giao diện EN thì đổi sang câu tiếng Anh theo mã lỗi, không có thì `duPhong`. */
export function loiMayChu(e: unknown, nn: Tieng, duPhong: string): string {
  const r = (e as { response?: { status?: number; data?: { message?: string } } })?.response;
  const cau = r?.data?.message;
  if (cau && (nn === 'vi' || !CO_DAU.test(cau))) return cau;
  if (nn === 'en') {
    if (r?.status === 401) return 'Please log in first.';
    if (r?.status === 403) return 'Your plan does not include this yet.';
    if (r?.status === 429) return 'You have reached the limit for now. Please try again later.';
  }
  return duPhong;
}
