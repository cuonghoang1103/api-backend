/** Học xong một bài thì cái cây mùa xuân đọc lại số bài ngay lần xem sau, không đợi hết 15 phút nhớ tạm. Tệp riêng để trang học không phải tải cả cảnh. */
export const KHOA_DIEM_CAY = 'leHoi.xuan.diem';
export const quenDiemCay = () => { try { localStorage.removeItem(KHOA_DIEM_CAY); } catch { /* chế độ riêng tư */ } };
