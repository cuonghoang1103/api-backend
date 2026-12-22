/** Tiêu đề khoá/chương/bài lưu dạng "EN|||VI" ⇒ phần tiếng Việt (thiếu thì phần tiếng Anh). Dùng cho thư và chữ lưu lại ở máy chủ. */
export function tieuDeVi(s: string | null | undefined): string {
  const [en = '', vi = ''] = (s ?? '').split('|||').map((x) => x.trim());
  return vi || en;
}

/** Chọn nửa theo ngôn ngữ; thiếu nửa đó thì lấy nửa còn lại (cùng luật với `pickLang` của web). */
export function pickLang(s: string | null | undefined, ngon: 'vi' | 'en'): string {
  const [en = '', vi = ''] = (s ?? '').split('|||').map((x) => x.trim());
  return (ngon === 'en' ? en : vi) || en;
}
