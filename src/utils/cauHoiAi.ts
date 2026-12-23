/**
 * Đọc phần CHỮ client gửi cho các route hỏi AI (gia sư bài học, phòng thi, Code Lab). THUẦN.
 * Cắt trần TRƯỚC mọi phép xử lý khác: body cho tới vài MB, còn regex và prompt thì không nên thấy cỡ đó.
 */

/** Chữ mắt không thấy: điều khiển, định dạng, vùng dùng riêng, chưa gán, và mọi ký tự "mặc định bỏ qua khi hiển thị". Giữ xuống dòng, tab. */
const RE_AN = /(?![\n\t])[\p{C}\p{Default_Ignorable_Code_Point}]/gu;
/** Thực thể số viết ra một ký tự như vậy: nơi hiển thị giải mã ra là nó lại vô hình. */
const RE_THUC_THE_SO = /&#(?:x([0-9a-f]{1,8})|(\d{1,8}));/gi;
const kyTu = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');

export const boKyTuAn = (s: string): string =>
  s.replace(/\r\n?/g, '\n')
    .replace(RE_THUC_THE_SO, (m, hex, thap) => { const c = kyTu(hex ? parseInt(hex, 16) : Number(thap)); return !c || c.replace(RE_AN, '') === '' ? '' : m; })
    .replace(RE_AN, '');

/** Dài hơn mọi trần câu hỏi của các service (1.200–1.500), nên câu quá dài vẫn bị báo "Câu hỏi dài quá" chứ không âm thầm bị cắt. */
const TRAN_CAU_HOI = 8000;
/** Câu hỏi: đúng chuỗi này vừa gửi AI, vừa lưu vào "Câu hỏi thường gặp". */
export const docCauHoi = (v: unknown): string => (typeof v === 'string' ? boKyTuAn(v.slice(0, TRAN_CAU_HOI)).trim() : '');
