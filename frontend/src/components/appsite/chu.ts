/** Chữ khung của bộ trang chủ app. App chưa có bản tiếng Anh (`nn` bỏ trống) ⇒ tiếng Việt như cũ. */
import type { AppSite } from './types';

const VI = {
  trangChu: 'Trang chủ', tinhNang: 'Tính năng', huongDan: 'Hướng dẫn', congDong: 'Cộng đồng', capNhat: 'Cập nhật', troGiup: 'Trợ giúp', gioiThieu: 'Giới thiệu',
  taiApp: 'Tải app', sapCo: 'Sắp có trên App Store', daCo: 'Đã có trên App Store', sapRaMat: 'Sắp ra mắt',
  baoSapCo: (ten: string) => `${ten} chưa lên App Store. Trang này giới thiệu bản sắp phát hành; trong lúc chờ, bạn học trên web bằng cùng tài khoản.`,
  phienBan: 'phiên bản', danhGia: 'đánh giá', mucTrang: 'Mục trang app',
  quetDeTai: 'Quét để tải', quetBang: 'Quét bằng camera iPhone để mở App Store', anhTruoc: 'Ảnh trước', anhSau: 'Ảnh sau',
  ungDung: 'Ứng dụng', chinhSach: 'Chính sách', lienHe: 'Liên hệ', banQuyen: 'Apple, logo Apple và App Store là nhãn hiệu của Apple Inc.',
  gauChao: (ten: string) => `Gấu chào mừng bạn tới ${ten}`, chaoBan: (ten: string) => `Chào bạn! Đây là ${ten} ✨`, conSo: 'Con số',
  viSao: 'Vì sao chọn', coGiKhac: (ten: string) => `${ten} có gì khác`,
  xemTruoc: 'Xem trước', benTrong: 'Bên trong app', anhThat: 'Ảnh chụp thật từ bản đang có trên App Store.', anhSap: 'Ảnh chụp thật từ bản sắp phát hành.', trenIpad: 'Trên iPad',
  moiThu: 'Mọi thứ trong một app', xemDu: (n: number) => `Xem đủ ${n} tính năng`,
  batDau: 'Bắt đầu', baBuoc: 'Ba bước để bắt đầu', baBuocSap: 'Ba bước khi app phát hành', xemHuongDan: 'Xem hướng dẫn chi tiết', soSanh: (ten: string) => `So sánh miễn phí và ${ten}`,
  hocCung: 'Học cùng mọi người', hoiNhanh: 'Hỏi nhanh', cauHoi: 'Câu hỏi thường gặp', xemCauHoi: 'Xem tất cả câu hỏi',
  sanSang: 'Sẵn sàng chưa?', taiNgay: (ten: string) => `Tải ${ten} miễn phí và bắt đầu ngay hôm nay.`,
  trongLucCho: 'Trong lúc chờ app', hocTrenWeb: 'Mọi nội dung đã có trên web, cùng tài khoản và cùng tiến độ với app sau này.',
  tatCaTinhNang: (ten: string) => `Tất cả tính năng của ${ten}`, bamMuc: 'Bấm một mục ở mục lục để tới thẳng phần đó.', mucLucTinhNang: 'Mục lục tính năng', tren: (ten: string) => `${ten} trên iPad`,
  dungTu: (ten: string) => `Dùng ${ten} từ A tới Z`, tungBuoc: 'Từng bước ngắn, làm theo thứ tự là dùng được.', mucLucHuongDan: 'Mục lục hướng dẫn',
  mienPhi: 'Miễn phí', co: 'Có', khong: 'Không',
  hoiDapChiaSe: 'Hỏi đáp, chia sẻ, học cùng nhau', quyTac: 'Quy tắc', quyTacCongDong: 'Quy tắc cộng đồng',
  coGiMoi: 'Có gì mới', nhatKy: 'Nhật ký các bản phát hành, mới nhất ở trên.', nhatKySap: 'App chưa phát hành. Dưới đây là nội dung của bản đầu tiên.', PhienBan: 'Phiên bản', sapPhatHanh: 'sắp phát hành',
  chung: 'Chung', khongThay: 'Không thấy câu trả lời? Viết cho chúng mình ở cuối trang.', traLoi: 'chúng mình trả lời trong 1–2 ngày làm việc.',
  ve: (ten: string) => `Về ${ten}`, giaTri: 'Giá trị', dieuGiu: 'Điều chúng mình giữ',
};

export type ChuApp = typeof VI;

const EN: ChuApp = {
  trangChu: 'Home', tinhNang: 'Features', huongDan: 'Guide', congDong: 'Community', capNhat: 'What’s new', troGiup: 'Help', gioiThieu: 'About',
  taiApp: 'Get the app', sapCo: 'Coming soon to the App Store', daCo: 'Now on the App Store', sapRaMat: 'Coming soon',
  baoSapCo: (ten) => `${ten} is not on the App Store yet. This page describes the upcoming release; until then you can learn on the web with the same account.`,
  phienBan: 'version', danhGia: 'ratings', mucTrang: 'App page sections',
  quetDeTai: 'Scan to download', quetBang: 'Scan with your iPhone camera to open the App Store', anhTruoc: 'Previous image', anhSau: 'Next image',
  ungDung: 'App', chinhSach: 'Policies', lienHe: 'Contact', banQuyen: 'Apple, the Apple logo and App Store are trademarks of Apple Inc.',
  gauChao: (ten) => `A bear welcoming you to ${ten}`, chaoBan: (ten) => `Hi! This is ${ten} ✨`, conSo: 'Numbers',
  viSao: 'Why this app', coGiKhac: (ten) => `What makes ${ten} different`,
  xemTruoc: 'Preview', benTrong: 'Inside the app', anhThat: 'Real screenshots of the version on the App Store.', anhSap: 'Real screenshots of the upcoming version.', trenIpad: 'On iPad',
  moiThu: 'Everything in one app', xemDu: (n) => `See all ${n} features`,
  batDau: 'Get started', baBuoc: 'Three steps to get started', baBuocSap: 'Three steps once the app is out', xemHuongDan: 'Read the full guide', soSanh: (ten) => `Compare free and ${ten}`,
  hocCung: 'Learn together', hoiNhanh: 'Quick answers', cauHoi: 'Frequently asked questions', xemCauHoi: 'See all questions',
  sanSang: 'Ready?', taiNgay: (ten) => `Get ${ten} for free and start today.`,
  trongLucCho: 'While you wait for the app', hocTrenWeb: 'Everything is already on the web, with the same account and progress the app will use.',
  tatCaTinhNang: (ten) => `Every feature of ${ten}`, bamMuc: 'Pick an item to jump straight to it.', mucLucTinhNang: 'Feature list', tren: (ten) => `${ten} on iPad`,
  dungTu: (ten) => `Using ${ten} from A to Z`, tungBuoc: 'Short steps — follow them in order.', mucLucHuongDan: 'Guide contents',
  mienPhi: 'Free', co: 'Yes', khong: 'No',
  hoiDapChiaSe: 'Ask, share and learn together', quyTac: 'Rules', quyTacCongDong: 'Community rules',
  coGiMoi: 'What’s new', nhatKy: 'Release notes, newest first.', nhatKySap: 'The app is not out yet. This is what the first version contains.', PhienBan: 'Version', sapPhatHanh: 'coming soon',
  chung: 'General', khongThay: 'Can’t find your answer? Write to us at the bottom of this page.', traLoi: 'we reply within 1–2 working days.',
  ve: (ten) => `About ${ten}`, giaTri: 'Values', dieuGiu: 'What we stand by',
};

export const chuApp = (site: Pick<AppSite, 'nn'>): ChuApp => (site.nn === 'en' ? EN : VI);
