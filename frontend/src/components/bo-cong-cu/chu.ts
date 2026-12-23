/** Chữ của trang và bài Bộ công cụ, hai ngôn ngữ đủ cặp (test: boCongCu.test.ts). */
import type { CongCu, HeDieuHanh, MucDung } from '../../lib/boCongCuThuan';

export const TEN_HDH: Record<HeDieuHanh, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };
const vi = {
  loai: { 'giao-dien': 'Ứng dụng', terminal: 'Dòng lệnh', nen: 'Nền chạy', online: 'Trên web' } as Record<CongCu['loai'], string>,
  muc: { ngay: 'Cần ngay', toi: 'Dùng tới sau', nangcao: 'Nâng cao, biết để làm gì' } as Record<MucDung, string>,
  dan: 'Video và bài giảng của khoá làm mọi thứ bằng dòng lệnh. Ứng dụng có cửa sổ là phần thêm: cài khi bạn muốn nhìn cho dễ, không cài vẫn học trọn khoá.',
  dan0: 'Cài xong phần “Cần ngay” là bắt đầu được. Những thứ khác, tới chương nào hẵng cài.',
  mayBan: 'Máy của bạn', tomTat: (n: number) => `${n} thứ cần cài`, taiVe: (s: string, thieu: boolean) => `tải về ${thieu ? 'hơn' : 'khoảng'} ${s}`, phut: (p: number) => `khoảng ${p} phút`,
  daCaiDem: (a: number, b: number) => `Đã cài ${a}/${b}`, xongHet: 'Cài đủ rồi. Sang bài tiếp theo thôi.', daCai: 'Đã cài', danhDau: (t: string) => `Đánh dấu đã cài ${t}`,
  tuyChon: 'không bắt buộc', sanCo: 'có sẵn, không cài riêng',
  tuKhoa: (k: string) => `Bạn đã đánh dấu ở ${k}, bỏ qua bước này được.`, noiTrang: 'trang Bộ công cụ',
  tai: 'Tải về', moWeb: 'Mở trang', coSan: 'Máy có sẵn', lenhCai: 'Lệnh cài', kiem: 'Kiểm tra', chep: 'Chép', daChep: 'Đã chép', chepNhan: 'Chép lệnh',
  banKhoa: (v: string) => `Khoá dùng bản ${v}`, banMoi: (v: string) => `Bản mới nhất ${v}`, chiTiet: 'Yêu cầu máy, bản quyền và lỗi hay gặp', banQuyen: 'Bản quyền', yeuCau: 'Yêu cầu', loi: 'Lỗi hay gặp',
  caiKy: 'Cài từng bước ở bài', hocKy: 'Học kỹ ở khoá', dungO: 'Dùng ở', toiGt: 'Chưa cần cài bây giờ.', ncGt: 'Không cài vẫn học trọn khoá. Biết nó để làm gì là đủ.', khac_may: 'Máy bạn dùng gì thay', nhacO: 'Có ở bài', mkMau: 'Mật khẩu trong lệnh chỉ để học trên máy mình. Đừng dùng nó trên máy chủ thật.',
  truong: 'Ở trường và trong khoá', truongA: 'Ở trường dùng', truongB: 'Trong khoá dùng', khong: 'Máy yếu hoặc chưa cài được?',
  hai: 'Một việc, hai cách', app: 'Bằng ứng dụng', lenh: 'Bằng dòng lệnh', khac: 'Khác nhau ở đâu', diLam: 'Khi đi làm', viecKhac: 'Nhóm công cụ',
  docDau: 'Đọc dấu nhắc: dòng bắt đầu bằng $ là lệnh bạn gõ (không gõ dấu $). Dòng test> hay postgres=# là bạn đang ở bên trong chương trình đó. Dòng không có dấu nhắc là kết quả máy in ra. Nút Sao chép chỉ lấy phần lệnh.',
  ngayKiem: (d: string) => `Link và phiên bản kiểm ngày ${d}.`, trangTong: 'Xem mọi công cụ theo nghề', video: 'Video hướng dẫn công cụ',
  chuaVideo: 'Video cài công cụ riêng cho khoá này đang làm. Phần chữ bên dưới đã đủ để bạn cài xong.', videoVi: 'Vì sao cần công cụ và terminal (chung mọi khoá)',
  dauTieuDe: 'Cần cài gì trước?', dauMo: 'Mở bài Bộ công cụ', dauDu: 'Bạn đã cài đủ công cụ cho khoá này.',
  tlTieuDe: 'Bộ công cụ', tlTong: (a: number, b: number) => `Cần ngay ${b} thứ, đã cài ${a}`,
  trangTieuDe: 'Bộ công cụ cho người học lập trình', trangDan: 'Chọn hướng bạn học, chọn hệ điều hành, rồi cài lần lượt từ trên xuống. Mọi link đều dẫn tới trang chính thức.',
  huong: 'Hướng học', tatCa: 'Tất cả', khoaLien: 'Khoá dùng bộ này', khongLoc: 'Không có công cụ nào khớp.', viSao: 'Vì sao nên biết cả hai',
  viSaoY: [
    ['Ứng dụng giúp bạn nhìn', 'Bảng, nhánh Git, container hiện ra trước mắt. Hợp cho ngày đầu và khi cần tìm nhanh.'],
    ['Dòng lệnh giúp bạn hiểu', 'Mỗi lệnh nói đúng một việc. Máy chủ thật, Docker và CI chỉ có dòng lệnh.'],
    ['Cách học', 'Tạo database bằng ứng dụng một lần cho biết hình dạng, rồi làm lại đúng việc đó bằng lệnh.'],
  ] as Array<[string, string]>,
};
type BoChu = typeof vi;
const en: BoChu = {
  loai: { 'giao-dien': 'App', terminal: 'Command line', nen: 'Runtime', online: 'On the web' },
  muc: { ngay: 'Needed now', toi: 'Used later', nangcao: 'Advanced, good to know' },
  dan: 'The videos and lessons in this course do everything on the command line. Apps with windows are extra: install one when you want to see things, or finish the course without them.',
  dan0: 'Install the “Needed now” part and you can start. Install the rest when you reach its chapter.',
  mayBan: 'Your computer', tomTat: (n) => `${n} ${n === 1 ? 'thing' : 'things'} to install`, taiVe: (s, thieu) => `${thieu ? 'over' : 'about'} ${s} to download`, phut: (p) => `about ${p} minutes`,
  daCaiDem: (a, b) => `${a}/${b} installed`, xongHet: 'Everything is installed. Go to the next lesson.', daCai: 'Installed', danhDau: (t) => `Mark ${t} as installed`,
  tuyChon: 'optional', sanCo: 'included, nothing to install',
  tuKhoa: (k) => `You ticked this in ${k}, so you can skip it.`, noiTrang: 'the Toolkit page',
  tai: 'Download', moWeb: 'Open site', coSan: 'Already on your machine', lenhCai: 'Install command', kiem: 'Check', chep: 'Copy', daChep: 'Copied', chepNhan: 'Copy command',
  banKhoa: (v) => `Course uses version ${v}`, banMoi: (v) => `Latest version ${v}`, chiTiet: 'System needs, licence and common errors', banQuyen: 'Licence', yeuCau: 'Requirements', loi: 'Common errors',
  caiKy: 'Step-by-step setup in lesson', hocKy: 'Taught in depth in', dungO: 'Used in', toiGt: 'Do not install these yet.', ncGt: 'You can finish the course without these. Knowing what they are for is enough.', khac_may: 'What to use on your computer', nhacO: 'Covered in', mkMau: 'The password in this command is for learning on your own computer. Never use it on a real server.',
  truong: 'At school and in this course', truongA: 'School uses', truongB: 'This course uses', khong: 'Slow computer, or cannot install?',
  hai: 'One job, two ways', app: 'With an app', lenh: 'With commands', khac: 'What is different', diLam: 'At work', viecKhac: 'Tool group',
  docDau: 'Reading prompts: a line starting with $ is a command you type (do not type the $). A line with test> or postgres=# means you are inside that program. A line with no prompt is output. The Copy button takes only the commands.',
  ngayKiem: (d) => `Links and versions checked on ${d}.`, trangTong: 'See every tool by career path', video: 'Tool videos',
  chuaVideo: 'The setup video for this course is being made. The steps below are complete, so you can install everything now.', videoVi: 'Why you need tools and a terminal (same for every course)',
  dauTieuDe: 'What do I install first?', dauMo: 'Open the Toolkit lesson', dauDu: 'You have every tool this course needs.',
  tlTieuDe: 'Toolkit', tlTong: (a, b) => `${b} needed now, ${a} installed`,
  trangTieuDe: 'The toolkit for learning to code', trangDan: 'Pick your path and your operating system, then install from top to bottom. Every link goes to the official site.',
  huong: 'Path', tatCa: 'All', khoaLien: 'Courses using this set', khongLoc: 'No matching tools.', viSao: 'Why learn both',
  viSaoY: [
    ['Apps help you see', 'Tables, Git branches and containers appear in front of you. Good for day one and for finding things quickly.'],
    ['Commands help you understand', 'Each command says exactly one thing. Real servers, Docker and CI only have the command line.'],
    ['How to learn', 'Create a database in the app once to see its shape, then do the same job again with commands.'],
  ],
};
export const CHU_BCC = { vi, en };
export type NgonNgu = 'vi' | 'en';
export const ngayDep = (d: string, n: NgonNgu) => { const [y, m, dd] = d.split('-'); return n === 'vi' ? `${dd}/${m}/${y}` : `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1]} ${y}`; };
