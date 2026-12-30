/** Chữ của khung "Kiểm bài của bạn" (30/12/2026). Tên đề, kết quả mẫu, tên tệp là DỮ LIỆU, không dịch ở đây. */
import type { LyDoBo } from './napTep';
import type { KieuLech } from './soKetQua';

const VI = {
  tieuDe: 'Kiểm bài của bạn', cach: 'Cách đưa bài vào', viet: 'Viết ở đây', mo: 'Mở tệp', dan: 'Dán kết quả',
  // viết ở đây
  vietMay: 'Viết ở khung trên, bấm Chạy thử để xem kiểm mẫu, bấm Nộp để chấm cả kiểm ẩn.', vietTay: 'Bài này chạy trên máy bạn. Viết ở đây hoặc trong VS Code, IntelliJ, NetBeans, chạy xong thì dán kết quả vào để so.', vietKhongMau: 'Bài này không có kết quả in ra để so. Bạn đối chiếu với lời giải, rồi tự đánh dấu.',
  // mở tệp
  keoVao: 'Kéo tệp vào đây, hoặc', chonTep: 'Chọn tệp', chonLai: 'Chọn tệp khác', moGhi: 'Một tệp, nhiều tệp hoặc một .zip. Tệp chỉ được đọc trong trình duyệt của bạn.', dangDoc: 'Đang đọc tệp…',
  hoiDe: (n: number) => `Bạn đang viết dở. Mở tệp sẽ thay mã trong ${n} tệp ở khung soạn, sau đó vẫn hoàn tác được. Tiếp tục?`, daHuy: 'Chưa thay gì. Mã đang viết còn nguyên.', daVao: 'Đã đưa vào khung soạn:', khongCo: 'Không có tệp mã nào dùng được.', hoanTac: 'Hoàn tác', daHoanTac: 'Đã trả lại mã cũ.', dangChay: 'Đang chạy kiểm mẫu với tệp vừa mở. Xem kết quả ở ngay dưới.', roiDan: 'Chạy trên máy bạn, rồi sang mục Dán kết quả để so.',
  giuGoc: (s: string) => `Giữ bản gốc của đề: ${s}.`, boQua: (s: string) => `Máy chấm chỉ đọc một tệp, nên bỏ qua: ${s}.`, conNua: (n: number) => ` và ${n} tệp nữa`,
  lyDo: { quaLon: 'lớn quá', quaNhieu: 'quá nhiều tệp', loaiKhac: 'không phải tệp mã', nhiPhan: 'không phải tệp chữ', bangMa: 'không phải UTF-8, hãy lưu lại bằng UTF-8', zipHong: 'không mở được .zip này' } as Record<LyDoBo, string>,
  // dán kết quả
  ca: (n: number) => `Ví dụ ${n}`, goVao: 'Dữ liệu gõ vào', chep: 'Chép', daChep: 'Đã chép', oDan: 'Kết quả chạy trên máy bạn', oDanGoi: 'Dán nguyên phần chữ trong console. Dòng lệnh và khoảng trắng cuối dòng được bỏ qua.', so: 'So kết quả', xoa: 'Xoá',
  tuAnh: 'Đọc từ ảnh', dangDocAnh: 'Đang đọc chữ trong ảnh…', anhXong: 'Chữ này đọc từ ảnh, có thể sai vài ký tự. Bạn sửa cho giống màn hình rồi bấm So kết quả.', anhCon: (n: number) => `Hôm nay còn ${n} lượt đọc ảnh.`, anhGhi: 'Ảnh được gửi đi để đọc chữ, không lưu lại.', canDangNhap: 'Đăng nhập để đọc chữ từ ảnh. Dán chữ thì không cần.',
  loiAnh: { CODELAB_ANH_QUA_LON: 'Ảnh lớn quá 5 MB. Bạn cắt bớt hoặc chụp riêng vùng console.', CODELAB_ANH_SAI_LOAI: 'Chỉ nhận ảnh PNG, JPG hoặc WebP.', CODELAB_ANH_HET_LUOT: 'Hôm nay bạn đã dùng hết lượt đọc ảnh. Dán chữ thì không giới hạn.', CODELAB_ANH_KHONG_CHU: 'Chưa thấy chữ console trong ảnh. Bạn chụp gần hơn, hoặc dán chữ vào.', CODELAB_ANH_NHANH: 'Bạn gửi ảnh hơi nhanh. Chờ một phút rồi thử lại.' } as Record<string, string>, loiAnhKhac: 'Chưa đọc được ảnh. Bạn thử lại, hoặc dán chữ vào.',
  // so
  mau: 'Kết quả mẫu', cua: 'Của bạn', choDan: 'Kết quả của bạn sẽ hiện ở đây, cạnh kết quả mẫu.', dongTrong: 'dòng trống', khongCoDong: 'không có dòng này', trong: 'Chưa có dòng kết quả nào. Bạn dán phần chương trình in ra, không chỉ dòng lệnh.',
  khop: (n: number) => (n === 1 ? 'Giống kết quả mẫu.' : `Giống cả ${n} dòng.`), khopGhi: 'Chữ in ra giống mẫu, nhưng chưa qua bộ kiểm nào. Thử thêm dữ liệu khác trước khi tin là xong.', lech: (d: number, k: KieuLech) => `Lệch đầu tiên ở dòng ${d}: ${VI.kieu[k]}.`, conLech: (n: number) => `Còn ${n} dòng lệch phía sau.`, boGo: 'Đã bỏ qua phần chữ bạn gõ vào.', catBot: (n: number) => `Còn ${n} dòng không hiện.`, sangCa: (n: number) => `Đây là kết quả của Ví dụ ${n}, mình đã chuyển sang đó.`,
  kieu: { khoangTrang: 'khác khoảng trắng', hoaThuong: 'khác chữ hoa, chữ thường', dauViet: 'khác dấu tiếng Việt', dauCau: 'khác dấu câu', so: 'khác con số', noiDung: 'khác nội dung', thieuDong: 'thiếu dòng này', thuaDong: 'thừa dòng này' } as Record<KieuLech, string>,
  ghi: 'Ghi lại: đã đối chiếu', daGhi: (a: number, b: number) => `Đã đối chiếu kết quả ${a}/${b} ví dụ.`, daGhiRo: 'Do bạn tự so, khác với qua máy chấm.', loiGhi: 'Chưa ghi được. Bạn thử lại nhé.',
  // CuongMini
  bot: 'Cho CuongMini yên hơn', goi: 'Gọi CuongMini lại', mucNay: { vui: 'CuongMini đang nhảy ra mỗi khi có kết quả.', vua: 'CuongMini chỉ nhảy ra ở mốc lớn.', yen: 'CuongMini đứng yên ở góc.' },
};
const EN: typeof VI = {
  tieuDe: 'Check your work', cach: 'How to hand in your work', viet: 'Write here', mo: 'Open files', dan: 'Paste output',
  vietMay: 'Write in the editor above. Run tests checks the samples, Submit also runs the hidden tests.', vietTay: 'This one runs on your machine. Write here or in VS Code, IntelliJ or NetBeans, run it, then paste the output to compare.', vietKhongMau: 'This problem has no printed output to compare. Check it against the solution, then mark it yourself.',
  keoVao: 'Drop files here, or', chonTep: 'Choose files', chonLai: 'Choose other files', moGhi: 'One file, several files or a .zip. Files are only read inside your browser.', dangDoc: 'Reading files…',
  hoiDe: (n) => `You have unsaved work. Opening these files replaces the code in ${n} editor ${n === 1 ? 'file' : 'files'}. You can still undo it afterwards. Continue?`, daHuy: 'Nothing was replaced. Your code is untouched.', daVao: 'Loaded into the editor:', khongCo: 'None of these are usable code files.', hoanTac: 'Undo', daHoanTac: 'Your previous code is back.', dangChay: 'Running the sample tests on the files you opened. The result is just below.', roiDan: 'Run it on your machine, then go to Paste output to compare.',
  giuGoc: (s) => `Kept the original from the problem: ${s}.`, boQua: (s) => `The grader reads a single file, so these were skipped: ${s}.`, conNua: (n) => ` and ${n} more`,
  lyDo: { quaLon: 'too large', quaNhieu: 'too many files', loaiKhac: 'not a code file', nhiPhan: 'not a text file', bangMa: 'not UTF-8, save it again as UTF-8', zipHong: 'this .zip cannot be opened' },
  ca: (n) => `Example ${n}`, goVao: 'Input to type', chep: 'Copy', daChep: 'Copied', oDan: 'Output from your machine', oDanGoi: 'Paste the whole console text. Command lines and trailing spaces are ignored.', so: 'Compare', xoa: 'Clear',
  tuAnh: 'Read from image', dangDocAnh: 'Reading the text in your image…', anhXong: 'This text was read from an image and may have a few wrong characters. Fix it to match your screen, then press Compare.', anhCon: (n) => `${n} image ${n === 1 ? 'reading' : 'readings'} left today.`, anhGhi: 'The image is sent out to be read and is not stored.', canDangNhap: 'Log in to read text from an image. Pasting text needs no account.',
  loiAnh: { CODELAB_ANH_QUA_LON: 'The image is over 5 MB. Crop it, or capture only the console.', CODELAB_ANH_SAI_LOAI: 'Only PNG, JPG or WebP images are accepted.', CODELAB_ANH_HET_LUOT: 'You have used all your image readings for today. Pasting text has no limit.', CODELAB_ANH_KHONG_CHU: 'No console text was found in the image. Take a closer capture, or paste the text.', CODELAB_ANH_NHANH: 'That was a lot of images at once. Wait a minute and try again.' }, loiAnhKhac: 'The image could not be read. Try again, or paste the text.',
  mau: 'Sample output', cua: 'Yours', choDan: 'Your output will appear here, next to the sample.', dongTrong: 'blank line', khongCoDong: 'no such line', trong: 'There is no output yet. Paste what the program printed, not just the command.',
  khop: (n) => (n === 1 ? 'Same as the sample.' : `All ${n} lines match.`), khopGhi: 'The printed text matches, but no test has run. Try other inputs before you call it done.', lech: (d, k) => `First difference at line ${d}: ${EN.kieu[k]}.`, conLech: (n) => `${n} more ${n === 1 ? 'line differs' : 'lines differ'} after it.`, boGo: 'The text you typed in was ignored.', catBot: (n) => `${n} more lines not shown.`, sangCa: (n) => `This is the output of Example ${n}, so we switched to it.`,
  kieu: { khoangTrang: 'different spacing', hoaThuong: 'different letter case', dauViet: 'different Vietnamese accents', dauCau: 'different punctuation', so: 'a different number', noiDung: 'different text', thieuDong: 'this line is missing', thuaDong: 'this line is extra' },
  ghi: 'Record it as compared', daGhi: (a, b) => `Output compared for ${a}/${b} examples.`, daGhiRo: 'You compared it yourself. The grader has not run.', loiGhi: 'Not recorded. Please try again.',
  bot: 'Calm CuongMini down', goi: 'Bring CuongMini back', mucNay: { vui: 'CuongMini pops out whenever there is a result.', vua: 'CuongMini pops out only for big moments.', yen: 'CuongMini stays in the corner.' },
};
export type ChuKiemBai = typeof VI;
export const CHU_KIEM_BAI: Record<'vi' | 'en', ChuKiemBai> = { vi: VI, en: EN };
