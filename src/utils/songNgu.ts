/** Tiêu đề khoá/chương/bài lưu dạng "EN|||VI" ⇒ phần tiếng Việt (thiếu thì phần tiếng Anh). Dùng cho thư và chữ lưu lại ở máy chủ. */
export function tieuDeVi(s: string | null | undefined): string {
  const [en = '', vi = ''] = (s ?? '').split('|||').map((x) => x.trim());
  return vi || en;
}
