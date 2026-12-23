const CHU_VIET = /[ăâđêôơưạảãàáằắẳẵặầấẩẫậẻẽẹềếểễệỉĩịỏõọồốổỗộờớởỡợủũụừứửữựỳỷỹỵ]/i;
const DANG_THI = 'You have a timed attempt on this paper that is not submitted yet. Submit it and this opens again.';
/** Máy chủ trả câu báo tiếng Việt; đang xem tiếng Anh thì dùng câu mặc định của nơi gọi (hoặc bản Anh của lỗi hay gặp). */
export const loiCua = (e: unknown, macDinh: string, L: 'vi' | 'en' = 'vi'): string => {
  const d = (e as { response?: { data?: { message?: string; code?: string } } })?.response?.data;
  if (L === 'en') return d?.code === 'DE_DANG_THI' ? DANG_THI : d?.message && !CHU_VIET.test(d.message) ? d.message : macDinh;
  return d?.message || macDinh;
};
