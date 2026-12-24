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

/**
 * Chữ TỰ DO có lẫn tên song ngữ "EN|||VI" (đoạn RAG, chữ trên trang) ⇒ không còn dấu "|||". Tên nằm trong ngoặc kép, đậm hay `[…]` thì lấy đúng nửa
 * theo ngôn ngữ; ranh giới không rõ thì đổi thành " / ". Dòng bảng Markdown (bắt đầu bằng "|") giữ nguyên. Bản cho trình duyệt: `frontend/src/lib/cuongmini/lienKetTraLoi.ts`.
 */
export function boDauGachDung(s: string, ngon: 'vi' | 'en'): string {
  if (!s.includes('|||')) return s;
  return s.split('\n').map((d) => (!d.includes('|||') || d.trimStart().startsWith('|') ? d : d
    .replace(/(["“*[])([^"“”*[\]|\n]{1,200})\|\|\|([^"“”*[\]|\n]{1,200})(?=["”*\]])/g, (_a, mo: string, en: string, vi: string) => mo + ((ngon === 'en' ? en : vi).trim() || en.trim()))
    .replace(/ {0,3}\|\|\| {0,3}/g, ' / '))).join('\n');
}
