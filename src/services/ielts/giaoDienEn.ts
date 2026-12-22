/**
 * Lời nhắc của CuongMini khi người học dùng giao diện TIẾNG ANH (23/12/2026). THUẦN, dùng chung cho gia sư và các bộ chấm của khoá ngoại ngữ.
 *
 * Web gửi `giaoDien: 'en'`; vắng hay giá trị khác (app iOS, web tiếng Việt) ⇒ trả ĐÚNG lời nhắc cũ, không thêm một chữ. Lời nhắc gốc viết
 * cho người Việt và có nhiều chỗ dặn "bằng tiếng Việt", nên bản EN vừa đổi các chỗ đó vừa thêm một luật ở cuối: chỉ thêm luật thì hai lời
 * dặn trái nhau, model lúc nghe theo câu này lúc câu kia.
 */
export type GiaoDien = 'vi' | 'en';
export const docGiaoDien = (x: unknown): GiaoDien => (x === 'en' ? 'en' : 'vi');

const DOI: [vi: string, en: string][] = [
  ['bằng TIẾNG VIỆT', 'bằng TIẾNG ANH dễ hiểu'],
  ['→ nghĩa tiếng Việt', '→ nghĩa tiếng Anh'],
  ['kèm bản dịch tiếng Việt', 'kèm nghĩa bằng tiếng Anh dễ hiểu'],
  ['mô tả cách đọc bằng tiếng Việt (ví dụ: "ơ-ĐRES, nhấn vần hai")', 'mô tả cách đọc bằng tiếng Anh (ví dụ: "uh-DRESS, stress on the second syllable")'],
  ['Dịch sang tiếng Việt tự nhiên, không dịch từng từ. Chỉ trả về bản dịch, không giải thích.', 'Viết lại nội dung phần được chọn bằng tiếng Anh dễ hiểu (chữ gốc là ngôn ngữ khác thì dịch sang tiếng Anh tự nhiên). Chỉ trả về bản viết lại, không giải thích.'],
  ['"**Đáp án**"', '"**Answers**"'],
  ['Mở đầu bằng **Đúng** hoặc **Chưa đúng** (hoặc **Đúng một phần**)', 'Mở đầu bằng **Correct** hoặc **Not quite** (hoặc **Partly correct**)'],
  ['"Band ước lượng của bài"', '"Estimated band"'],
  ['"khoảng 7–7.5"', '"about 7–7.5"'],
  ['"SỬA NGAY"', '"FIX THESE FIRST"'],
  ['"NÓI LẠI THẾ NÀY"', '"SAY IT LIKE THIS"'],
  ['"⚠️ Band này do AI ước lượng từ bản chữ, không phải điểm thi thật."', '"⚠️ This band is an AI estimate from the text, not a real test score."'],
  ['"⚠️ Band này do AI ước lượng từ bản phiên âm, không phải điểm thi thật."', '"⚠️ This band is an AI estimate from the transcript, not a real test score."'],
  ['"✅ Làm được"', '"✅ What went well"'],
  ['"🔧 Sửa"', '"🔧 Fix"'],
  ['"Không có lỗi cần sửa"', '"Nothing to fix"'],
  ['"🗣️ Nói lại thế này"', '"🗣️ Say it like this"'],
  ['kèm nghĩa tiếng Việt', 'kèm một câu giải nghĩa bằng tiếng Anh dễ hơn'],
  ['nhanXet: tiếng Việt', 'nhanXet: tiếng Anh dễ hiểu'],
  ['`### Mẹo`', '`### Tips`'],
];

export const LUAT_TRA_LOI_EN = [
  'NGÔN NGỮ TRẢ LỜI (thắng mọi dòng trên): người học đang dùng giao diện TIẾNG ANH.',
  '- Viết toàn bộ lời giải thích, tiêu đề, nhận xét, nghĩa của từ và của ví dụ bằng tiếng Anh DỄ HIỂU: câu ngắn, từ thông dụng, thuật ngữ khó thì giải thích ngay.',
  '- Áp dụng cả khi câu hỏi, bài đang học hay các lượt trước viết tiếng Việt. Chỗ nào ở trên dặn phần giải thích, nghĩa hay nhận xét là "tiếng Việt" thì viết tiếng Anh.',
  '- Chỉ dùng tiếng Việt khi trích nguyên văn chữ của bài hoặc của người học, hay khi người học yêu cầu trả lời bằng tiếng Việt.',
  '- Giữ nguyên định dạng đã dặn: khuôn markdown, tên khoá JSON, dòng `ĐIỂM: NN` nếu có.',
].join('\n');

export function theoGiaoDien(system: string, giaoDien: GiaoDien): string {
  if (giaoDien !== 'en') return system;
  return `${DOI.reduce((s, [v, e]) => s.split(v).join(e), system)}\n\n${LUAT_TRA_LOI_EN}`;
}

/**
 * Lời NÓI của CuongMini (máy đọc to). Khoá tiếng Anh: nói hẳn bằng tiếng Anh. Khoá Nhật/Trung: chữ ngoài thẻ `[en]` do giọng Việt đọc nên
 * lời nói giữ tiếng Việt, chỉ phần chữ hiện trên màn (JSON) đổi sang tiếng Anh.
 */
export function theoGiaoDienNoi(system: string, giaoDien: GiaoDien, nn: 'en' | 'ja' | 'zh', coJson: boolean): string {
  if (giaoDien !== 'en') return system;
  const luat = [
    ...(nn === 'en' ? ['- LỜI NÓI: chỉ dùng tiếng Anh dễ hiểu, câu ngắn, kể cả khi giải thích hay sửa lỗi và khi người học nói tiếng Việt. Không chen câu tiếng Việt nào. Bọc TOÀN BỘ lời nói trong [en]…[/en].'] : []),
    ...(coJson ? ['- Trong JSON: "viSao", "nghia" và "dich" viết bằng tiếng Anh dễ hiểu, không viết tiếng Việt.'] : []),
  ];
  return luat.length ? `${system}\nNgười học đang dùng giao diện TIẾNG ANH (thắng mọi dòng trên):\n${luat.join('\n')}` : system;
}
