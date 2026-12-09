/**
 * 📝 Mục "Đề thi 50 câu" cuối Bài 4–10 (10/12/2026) — khối `nganHang` chỉ có đề (dữ liệu deThiB310.ts, 3 đề × 50 câu/bài,
 * sinh bởi tao-de-3-10.py từ chính bài học: ngữ pháp & trợ từ · từ vựng · đọc chữ Hán · sắp xếp câu · hiểu câu).
 * Bài 1–3 đã có thẻ đề thi trong mục Kiểm tra (kiemTraBai13.ts). Chèn ở bai/index.ts › loadBai.
 */
import type { Lesson } from '@/components/sach-hoc/types';

export function deThiBai(n: number): Lesson {
  return {
    id: `b${n}-de-thi-50`,
    kind: 'review',
    title: `📝 Đề thi 50 câu Bài ${n} — 3 đề kiểu Socrative, tính giờ, chấm điểm`,
    goal: `Làm 3 đề × 50 câu phủ toàn bộ Bài ${n} như thi trắc nghiệm trên lớp; mỗi đề ≥ 45/50 là sẵn sàng.`,
    minutes: 25,
    blocks: [
      {
        t: 'recap',
        title: `Cách luyện — Bài ${n}`,
        items: [
          'Mỗi đề **50 câu** phủ đủ bài: ngữ pháp & trợ từ · từ vựng hai chiều · đọc chữ Hán · chọn câu đúng trật tự · hiểu nghĩa câu. **3 đề không trùng câu.**',
          'Lần đầu chọn **Luyện** (chấm ngay + giải thích); khi đã chắc thì **Thi thật** 25 phút, nộp bài mới chấm.',
          'Xem bảng điểm theo chủ đề: mảng nào thấp thì quay lại đúng mục đó của bài rồi làm lại đề.',
        ],
      },
      { t: 'nganHang', id: `b${n}-de-thi`, bai: [n], title: `Đề thi 50 câu Bài ${n}` },
    ],
  };
}
