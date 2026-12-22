/**
 * Dòng Sổ lỗi được lưu bằng tiếng Việt (câu hỏi là một phần khoá chống trùng nên KHÔNG đổi lúc ghi). Giao diện tiếng Anh đổi các
 * nhãn cố định lúc HIỆN; lời giải thích của bài giữ nguyên.
 */
const DOI: [RegExp, string][] = [
  [/^\[(.+?) · câu (\d+)\]/, '[$1 · question $2]'],
  [/\(bỏ trống\)/g, '(left blank)'],
  [/(^|\n)Lựa chọn: /g, '$1Options: '],
  [/ — nhãn số (\d+)/g, ' — label $1'],
  [/^Viết lại cho đúng: /, 'Rewrite correctly: '],
  [/^Nghe và gõ lại từ: /, 'Listen and type the word: '],
  [/^Chính tả \(nghe – gõ\)$/, 'Dictation (listen and type)'],
  [/^Điền lời$/, 'Fill the gaps'],
];
export const hienMuc = (lg: 'vi' | 'en', s: string) => (lg === 'vi' ? s : DOI.reduce((t, [tim, thay]) => t.replace(tim, thay), s));
