/** Chuỗi có ký hiệu soạn bài: **đậm** hoặc {漢字|かな}. Ô nào in chữ thô phải hỏi hàm này trước, có thì đưa qua <Inline>. */
export const coDauSoan = (t: string) => /\*\*[^*\n]+\*\*|\{[^{}|\n]+\|[^{}|\n]+\}/.test(t);
