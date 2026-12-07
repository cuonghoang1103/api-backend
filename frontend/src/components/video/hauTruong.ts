/**
 * Video 3D giới thiệu "cách làm" CT Work và AI Code (giai đoạn 7b, 07/12/2026).
 *
 * Hai video này từng tự phát trên trang chủ cũ (`landing/FlagshipShowcase` + `flagshipData.ts`). Chủ web dặn: KHÔNG đưa
 * lên trang chủ nữa — đặt vào bài/trang nói về CÁCH LÀM của từng sản phẩm:
 *   · bài blog "cách làm" (bảng `tech_trend_articles`, slug ở `baiViet`) — nhúng ở `app/tech-trends/[slug]/page.tsx`
 *     theo slug, KHÔNG sửa nội dung bài trong CSDL;
 *   · CT Work còn có trang `/ct-work/gioi-thieu` (mục "Hậu trường", qua `AppSite.hauTruong`).
 * Video dựng từ thao tác THẬT (Remotion, ~/Documents/video-san-pham), 1080p60 + bản nhẹ 720p60 trên R2.
 */
export interface ChuongVideo {
  t: number;
  nhan: string;
}

export interface VideoHauTruong {
  id: 'ct-work' | 'ai-code';
  ten: string;
  tieuDe: string;
  moTa: string;
  video: string;
  videoNhe: string;
  poster: string;
  thoiLuong: string;
  chuong: ChuongVideo[];
  /** Bài blog "cách làm" trên /tech-trends (đã kiểm 200 ngày 07/12/2026). */
  baiViet: { slug: string; nhan: string };
}

export const VIDEO_HAU_TRUONG: Record<VideoHauTruong['id'], VideoHauTruong> = {
  'ct-work': {
    id: 'ct-work',
    ten: 'CT Work',
    tieuDe: 'Xem CT Work chạy thật trong 1 phút',
    moTa: 'Dựng từ thao tác thật trên sản phẩm: việc của tôi, sprint & board, hồ sơ SRS và sơ đồ, kiểm thử, hỏi AI, app desktop và agent qua MCP.',
    video: 'https://media.cuongthai.com/videos/flagship/ct-work-v2-1080p60.mp4',
    videoNhe: 'https://media.cuongthai.com/videos/flagship/ct-work-v2-720p60.mp4',
    poster: '/images/flagship/ct-work-poster.jpg',
    thoiLuong: '1:04',
    chuong: [
      { t: 5.5, nhan: 'Việc của tôi' },
      { t: 10.2, nhan: 'Sprint & board' },
      { t: 20.9, nhan: 'SRS & sơ đồ' },
      { t: 29.9, nhan: 'Kiểm thử' },
      { t: 34.8, nhan: 'Hỏi AI' },
      { t: 42.5, nhan: 'App desktop' },
      { t: 49.1, nhan: 'Agent & MCP' },
    ],
    baiViet: { slug: 'xay-dung-ct-work-cong-cu-quan-ly-du-an-kieu-jira', nhan: 'Đọc câu chuyện xây dựng CT Work' },
  },
  'ai-code': {
    id: 'ai-code',
    ten: 'AI Code',
    tieuDe: 'Xem AI Code làm một việc từ đầu tới cuối',
    moTa: 'Giao việc, agent đọc dự án, lập kế hoạch, xin phép trước việc rủi ro, chạy test, tự mở trình duyệt kiểm rồi báo kết quả.',
    video: 'https://media.cuongthai.com/videos/flagship/ai-code-v2-1080p60.mp4',
    videoNhe: 'https://media.cuongthai.com/videos/flagship/ai-code-v2-720p60.mp4',
    poster: '/images/flagship/ai-code-poster.jpg',
    thoiLuong: '~1:00',
    chuong: [
      { t: 3.5, nhan: 'Giao việc' },
      { t: 9.3, nhan: 'Đọc dự án' },
      { t: 16.6, nhan: 'Kế hoạch' },
      { t: 21.2, nhan: 'Xin phép' },
      { t: 25.1, nhan: 'Chạy test' },
      { t: 31.3, nhan: 'Tự kiểm' },
      { t: 35.9, nhan: 'Kết quả' },
      { t: 52.4, nhan: 'Chọn model' },
    ],
    baiViet: { slug: 'ai-code-agent-lap-trinh-trong-app-desktop', nhan: 'Đọc câu chuyện xây dựng AI Code' },
  },
};

/** slug bài blog "cách làm" ⇒ video nhúng đầu bài. */
export const VIDEO_THEO_BAI_VIET: Record<string, VideoHauTruong> = Object.fromEntries(
  Object.values(VIDEO_HAU_TRUONG).map((v) => [v.baiViet.slug, v]),
);
