/**
 * Thử thách video hằng ngày: chủ đề đổi theo ngày (theo thể loại), thống kê số ngày/bản xuất. Hàm thuần.
 */
import { ngayCucBo } from './thoiQuen';

export const CHU_DE: Array<{ the: 'EX' | 'vlog' | 'tiktok' | 'youtube'; chu: string; goiY: string }> = [
  { the: 'EX', chu: '1 lệnh Git bạn dùng nhiều nhất', goiY: 'Hook: "Lệnh này cứu mình 3 lần tuần trước". 30–45 giây, quay màn hình + mặt.' },
  { the: 'EX', chu: 'Giải thích Docker container trong 30 giây', goiY: 'So sánh hộp cơm: đóng gói đủ thứ, mở ở đâu cũng ăn được.' },
  { the: 'EX', chu: 'Lỗi hôm qua mình gặp và cách sửa', goiY: 'Kể như truyện: triệu chứng → nghi ngờ → thủ phạm → bài học.' },
  { the: 'EX', chu: '3 phím tắt VS Code tiết kiệm 1 giờ/tuần', goiY: 'Quay màn hình, chữ to tên phím, cắt nhanh theo nhịp.' },
  { the: 'EX', chu: 'Từ tiếng Anh IT của ngày', goiY: 'Phát âm + 1 câu ví dụ thật trong công việc. Phụ đề song ngữ.' },
  { the: 'EX', chu: 'SQL JOIN bằng hình vẽ', goiY: 'Hai vòng tròn, B-roll bảng dữ liệu, kết bằng câu hỏi cho người xem.' },
  { the: 'vlog', chu: 'Một buổi học của mình trong 60 giây', goiY: 'Shot list: bàn học, tay gõ phím, cửa sổ, ly cà phê, mặt cười cuối.' },
  { the: 'vlog', chu: 'Góc làm việc của mình', goiY: 'Lia chậm từ trái qua phải, nhạc chill, 5–7 cảnh 2 giây.' },
  { the: 'tiktok', chu: 'Trước / sau khi biết mẹo này', goiY: 'Chia đôi màn hình hoặc cắt theo phách mạnh, chữ móc câu 2 giây đầu.' },
  { the: 'tiktok', chu: 'POV: lần đầu deploy lên production', goiY: 'Biểu cảm + chữ POV, nhạc xu hướng, 15 giây.' },
  { the: 'youtube', chu: 'Lộ trình tự học trong tháng này', goiY: 'Intro 5 giây, 3 mục có gạch đầu dòng hiện dần, kêu gọi đăng ký.' },
  { the: 'youtube', chu: 'Review công cụ mình mới dùng', goiY: 'Ưu / nhược / ai nên dùng — mỗi phần một chương.' },
];

export function chuDeHomNay(ngay = new Date(), lech = 0): (typeof CHU_DE)[number] {
  const n = Math.floor(Date.UTC(ngay.getFullYear(), ngay.getMonth(), ngay.getDate()) / 86_400_000) + lech;
  return CHU_DE[((n * 7) % CHU_DE.length + CHU_DE.length) % CHU_DE.length];
}

/** Thống kê từ danh sách ngày có xuất (YYYY-MM-DD, mỗi ngày một lần) + số bản xuất theo ngày. */
export function thongKe(ngayXuat: string[], soBan: Record<string, number>, homNay = new Date()): { tuanNay: number; thangNay: number; tong: number; ngayDaiNhat: number; banTong: number } {
  const co = new Set(ngayXuat);
  const tuan = new Date(homNay); tuan.setDate(tuan.getDate() - ((tuan.getDay() + 6) % 7));
  let tuanNay = 0;
  for (const d = new Date(tuan); ngayCucBo(d) <= ngayCucBo(homNay); d.setDate(d.getDate() + 1)) if (co.has(ngayCucBo(d))) tuanNay += 1;
  const thang = ngayCucBo(homNay).slice(0, 7);
  const ds = [...co].sort();
  let dai = 0; let cur = 0; let truoc: string | null = null;
  for (const x of ds) {
    if (truoc) { const d = new Date(`${truoc}T12:00:00`); d.setDate(d.getDate() + 1); cur = ngayCucBo(d) === x ? cur + 1 : 1; } else cur = 1;
    dai = Math.max(dai, cur); truoc = x;
  }
  return { tuanNay, thangNay: ds.filter((x) => x.startsWith(thang)).length, tong: ds.length, ngayDaiNhat: dai, banTong: Object.values(soBan).reduce((s, v) => s + v, 0) || ds.length };
}
