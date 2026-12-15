/**
 * Hướng dẫn TỪNG BƯỚC tạo app developer + giới hạn của từng nền tảng (đợt N) — người dùng tự làm trên trang chính
 * thức; app không đăng nhập hộ, không nhập mật khẩu / mã.
 */
import type { NhomKetNoi } from '../../shared/dangBaiIpc';

export interface HuongDan { ten: string; trang: string; buoc: string[]; gioiHan: string[]; canSecret: boolean; canCong: boolean }

export const HUONG_DAN: Record<NhomKetNoi, HuongDan> = {
  google: {
    ten: 'YouTube (Google)',
    trang: 'https://console.cloud.google.com/',
    canSecret: true,
    canCong: false,
    buoc: [
      'Mở Google Cloud Console, tạo một Project mới (vd "CT Studio đăng bài").',
      'APIs & Services › Library › tìm "YouTube Data API v3" › Enable.',
      'APIs & Services › OAuth consent screen: chọn External, điền tên app + email của bạn; mục Scopes thêm ".../auth/youtube.upload" và ".../auth/youtube.readonly" (chỉ để hiện tên kênh); mục Test users thêm chính Gmail của kênh.',
      'APIs & Services › Credentials › Create credentials › OAuth client ID › Application type: Desktop app. Chép Client ID và Client secret dán vào ô bên dưới.',
      'Bấm "Kết nối": trình duyệt mở trang đăng nhập Google — bạn tự đăng nhập và bấm Cho phép. App nhận mã qua 127.0.0.1 (cổng ngẫu nhiên, PKCE).',
    ],
    gioiHan: [
      'App ở chế độ "Testing" của Google: phiên đăng nhập hết hạn sau ~7 ngày, phải bấm Kết nối lại. Muốn lâu dài thì gửi app cho Google xác minh.',
      'Video tải lên bằng app CHƯA được Google kiểm duyệt (audit) có thể bị khoá ở chế độ riêng tư — xem mục "API Services Audit" của YouTube nếu gặp.',
      'Quota mặc định 10.000 đơn vị/ngày; mỗi lần tải video tốn nhiều đơn vị (xem bảng quota trong Console). Hết quota ⇒ app tự thử lại sau 0h giờ Thái Bình Dương.',
      'Ảnh bìa tuỳ chỉnh cần kênh đã xác minh số điện thoại.',
      'Lên lịch dùng status.publishAt — YouTube tự công khai đúng giờ, Mac tắt cũng được. Video dọc ≤ 3 phút ⇒ Shorts.',
    ],
  },
  meta: {
    ten: 'Facebook Page + Instagram Reels (Meta)',
    trang: 'https://developers.facebook.com/apps/',
    canSecret: true,
    canCong: true,
    buoc: [
      'Instagram phải là tài khoản Business hoặc Creator và đã NỐI với một Trang Facebook (Instagram › Cài đặt › Tài khoản › Trang đã liên kết).',
      'Mở Meta for Developers › My Apps › Create App › loại "Business".',
      'Thêm sản phẩm "Facebook Login for Business" (hoặc Facebook Login) và "Instagram Graph API".',
      'Facebook Login › Settings › Valid OAuth Redirect URIs: thêm đúng http://127.0.0.1:<cổng>/callback (cổng mặc định 8765 — đổi ở ô Cổng bên dưới nếu trùng).',
      'App settings › Basic: chép App ID (= Client ID) và App secret dán vào ô bên dưới. Ở chế độ Development, thêm chính tài khoản của bạn vào Roles.',
      'Bấm "Kết nối": trình duyệt mở hộp đăng nhập Facebook — bạn tự chọn Trang + Instagram và cho phép các quyền pages_manage_posts, publish_video, instagram_content_publish…',
    ],
    gioiHan: [
      'Facebook Page: lên lịch bằng scheduled_publish_time (10 phút tới 30 ngày) — Facebook tự đăng, Mac tắt cũng được.',
      'Instagram Reels KHÔNG có lịch qua API: app đăng đúng giờ ⇒ CẦN MAC BẬT lúc đó (hoặc bật "Đăng bù khi Mac mở lại").',
      'Instagram chỉ nhận ảnh bìa có URL công khai ⇒ bìa Reels chọn trong app Instagram nếu cần.',
      'Graph API có giới hạn tốc độ (và ~50 bài Reels / 24 giờ) — gặp lỗi giới hạn app tự lùi rồi thử lại.',
    ],
  },
  tiktok: {
    ten: 'TikTok',
    trang: 'https://developers.tiktok.com/apps/',
    canSecret: true,
    canCong: true,
    buoc: [
      'Mở TikTok for Developers › Manage apps › Connect an app (loại Desktop).',
      'Thêm sản phẩm "Login Kit" và "Content Posting API"; scope: user.info.basic và video.upload.',
      'Login Kit › Redirect URI: thêm http://127.0.0.1:<cổng>/callback (mặc định 8765).',
      'Chép Client key (= Client ID) và Client secret dán vào ô bên dưới. Ở chế độ Sandbox, thêm tài khoản TikTok của bạn làm Target user.',
      'Bấm "Kết nối": trình duyệt mở trang đăng nhập TikTok — bạn tự đăng nhập và cho phép.',
    ],
    gioiHan: [
      'App CHƯA qua kiểm duyệt (audit) của TikTok chỉ được đẩy video vào HỘP NHÁP (inbox) / chế độ riêng tư. App dùng "upload to inbox": tới giờ, video vào hộp thư TikTok trên điện thoại — BẠN mở app TikTok, dán chú thích + hashtag rồi bấm Đăng.',
      'Không có lịch qua API ⇒ cần Mac bật lúc tới giờ (hoặc bật "Đăng bù khi Mac mở lại").',
    ],
  },
};

export const GHI_CHU_CUONG_THAI = [
  'cuongthai.com dùng CHÍNH mã kết nối ctlt_ app đang dùng (Cài đặt › Kết nối) — không cần đăng nhập thêm.',
  'Bài lên feed trang cá nhân của bạn: video + tiêu đề + mô tả + hashtag (+ ảnh bìa).',
  'Feed chưa có trường hẹn giờ ⇒ app đăng đúng giờ, cần Mac bật (hoặc bật "Đăng bù khi Mac mở lại").',
];
