/**
 * TIENDO2112 — thẻ việc lồng tiếng: giai đoạn (bước x/5), lỗi viết lại cho dễ hiểu + việc nên làm tiếp
 * (báo cáo GPT 21/12: "tiến độ lồng tiếng cần hiện giai đoạn, thời gian, lỗi dễ hiểu, hành động tiếp").
 * Hàm thuần; `trangThai.ts › tinhHienThi` gắn kết quả vào `HienThi`.
 */
export const GIAI_DOAN = ['Gửi video', 'Chờ trạm', 'Trạm tải video', 'Lồng tiếng', 'Tải về máy'] as const;

export interface LoiDeHieu { chu: string; goiY: string }

const MAU: Array<[RegExp, LoiDeHieu]> = [
  [/ENOSPC|no space left|ổ đĩa đầy/i, { chu: 'Ổ đĩa đầy.', goiY: 'Giải phóng dung lượng (hoặc đổi thư mục tải trong Cài đặt) rồi bấm Thử lại.' }],
  [/\b401\b|\b403\b|unauthori[sz]ed|forbidden|mã kết nối|token/i, { chu: 'Máy chủ từ chối mã kết nối (hết hạn hoặc bị thu hồi).', goiY: 'Vào Cài đặt › Kết nối, dán mã mới rồi bấm Thử lại.' }],
  [/\b413\b|too large|quá lớn|vượt quá dung lượng/i, { chu: 'Tệp video quá lớn so với giới hạn của máy chủ.', goiY: 'Cắt ngắn hoặc nén video rồi gửi lại.' }],
  [/sign in to confirm|bị chặn|tải video trên máy|unable to download|http error 403|không tải được link/i, { chu: 'Trạm không tải được link (trang video chặn máy chủ).', goiY: 'Bấm "Tải trên máy này" — app tải video bằng mạng của bạn rồi gửi lên.' }],
  [/ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|fetch failed|network|mạng/i, { chu: 'Mất kết nối tới máy chủ giữa chừng.', goiY: 'Kiểm tra Internet rồi bấm Thử lại — phần đã xong được giữ.' }],
  [/mất nhịp|heartbeat|quá 20 phút|soLanNhan|giành/i, { chu: 'Trạm xử lý bị ngắt nhiều lần (máy trạm bận hoặc khởi động lại).', goiY: 'Bấm Thử lại sau ít phút; lặp lại thì báo người quản lý trạm.' }],
  [/ffmpeg|invalid data|moov atom|codec|không đọc được video|định dạng/i, { chu: 'Không đọc được tệp video (hỏng hoặc định dạng lạ).', goiY: 'Mở thử video bằng trình phát; xuất lại sang MP4 (H.264) rồi gửi lại.' }],
  [/không (nghe|thấy) (lời|giọng)|no speech|im lặng/i, { chu: 'Không nghe thấy lời nói trong video.', goiY: 'Kiểm tra video có tiếng nói; chọn đúng ngôn ngữ gốc (Trung / Anh) rồi gửi lại.' }],
  [/LT_DICH|dịch|translate/i, { chu: 'Bước dịch không xong (cổng AI bận hoặc trả thiếu câu).', goiY: 'Bấm Thử lại — trạm giữ các bước đã xong, chỉ dịch lại phần thiếu.' }],
];

/** Câu lỗi gốc ⇒ câu dễ hiểu + việc nên làm. Không nhận ra ⇒ câu chung, vẫn có hướng đi. */
export function loiDeHieu(goc: string | null | undefined): LoiDeHieu {
  const s = (goc ?? '').normalize('NFC');
  for (const [re, kq] of MAU) if (re.test(s)) return kq;
  return { chu: s.trim() ? 'Việc dừng vì lỗi.' : 'Trạm báo lỗi nhưng không ghi lý do.', goiY: 'Bấm Thử lại; vẫn lỗi thì xem "Chi tiết kỹ thuật" và gửi cho người làm app.' };
}

export type TtGiaiDoan = 'xong' | 'dang' | 'cho' | 'loi';
/** Trạng thái từng giai đoạn để vẽ thanh bước. `hienTai` = chỉ số giai đoạn đang chạy / lỗi (GIAI_DOAN.length = xong hết). */
export function dsGiaiDoan(hienTai: number | null, loi: boolean): TtGiaiDoan[] {
  return GIAI_DOAN.map((_, i) => (hienTai === null ? 'cho' : i < hienTai ? 'xong' : i === hienTai ? (loi ? 'loi' : 'dang') : 'cho'));
}
