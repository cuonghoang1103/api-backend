/**
 * Phần chữ ở đầu khung gia sư trong robot: tên, rồi MỘT dòng phụ "đã xem video · tên bài · gia sư bài học" tự cắt bằng dấu ba chấm (WEB-61, 24/12/2026).
 * Khung rộng 420 px mà có tới năm nút bên phải nên chữ chỉ còn khoảng 130 px: huy hiệu đứng cạnh tên là đè lên nhau ở tiếng Anh. Tên bài đứng trước vì chỗ chỉ đủ hiện phần đầu. Đừng thêm huy hiệu lại vào đây.
 */
import { Video } from 'lucide-react';

export function DauGiaSu({ nhan, ten, maMon, videoTitle, dangSoan }: {
  /** "Gia sư bài học" / "Lesson tutor". */
  nhan: string; ten: string; maMon?: string;
  /** Có ⇒ gia sư đã đọc phụ đề video: hiện biểu tượng, chữ này là lời giải thích khi rê chuột và cho máy đọc màn hình. */
  videoTitle?: string;
  /** Có ⇒ đang trả lời, thay cho tên bài. */
  dangSoan?: string;
}) {
  const phu = dangSoan ?? [ten, maMon, nhan].filter(Boolean).join(' · ');
  return (
    <div className="gsb-dau-khoi">
      <div className="gsb-dau-ten">CuongMini</div>
      <div className="gsb-dau-phu" title={phu}>
        {videoTitle && <span className="gsb-dau-video" role="img" aria-label={videoTitle} title={videoTitle}><Video size={13} aria-hidden /></span>}
        {phu}
      </div>
    </div>
  );
}
