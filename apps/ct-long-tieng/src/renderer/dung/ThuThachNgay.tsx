/**
 * Động lực mỗi ngày: thử thách video hôm nay (chủ đề đổi theo ngày, đổi được), chuỗi ngày, thống kê, và nhờ Trợ lý AI
 * gợi ý chủ đề hôm nay dựa trên video thật trong thư viện (mở trình dựng ở chế độ Lên ý tưởng).
 */
import { useState } from 'react';
import { chuoiNgay } from '../../shared/thoiQuen';
import { chuDeHomNay, thongKe } from '../../shared/thuThach';
import { docNgayXuat, docSoBan } from '../GoiY';

export const KHOA_Y_TUONG = 'ct-studio-y-tuong-cho';

export function ThuThachNgay({ moDung, mucGanNhat }: { moDung: (id: string) => void; mucGanNhat: string | null }) {
  const [lech, datLech] = useState(0);
  const cd = chuDeHomNay(new Date(), lech);
  const ngay = docNgayXuat();
  const { chuoi } = chuoiNgay(ngay);
  const tk = thongKe(ngay, docSoBan());
  const nhoAi = () => {
    if (!mucGanNhat) return;
    localStorage.setItem(KHOA_Y_TUONG, JSON.stringify({
      mucId: mucGanNhat,
      cau: `Gợi ý cho mình 3 chủ đề video làm HÔM NAY (mỗi cái: hook 3 giây, dàn ý 4–6 cảnh, shot list, thể loại Reel/TikTok/YouTube). Xem thư viện (danh_sach_video, doc_loi_video) để bám vào thứ mình đã quay. Thử thách hôm nay app gợi ý: "${cd.chu}". Chuỗi hiện tại ${chuoi} ngày.`,
    }));
    moDung(mucGanNhat);
  };
  return (
    <div className="thuoc-tinh" aria-label="Thử thách hôm nay">
      <span className="nhan">Thử thách hôm nay</span>
      <span><b>{cd.chu}</b> <small className="goi-y">· {cd.the}</small></span>
      <span className="goi-y rong">{cd.goiY}</span>
      <div className="hang rong" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut trong nho" onClick={() => datLech((x) => x + 1)}>Chủ đề khác</button>
        <button className="nut nho" disabled={!mucGanNhat} onClick={nhoAi} data-goi-y="Mở dự án gần nhất, Trợ lý AI ở chế độ Lên ý tưởng">Nhờ AI gợi ý hôm nay</button>
      </div>
      <span className="nhan">Đã làm</span>
      <span className="so">{tk.tuanNay} ngày tuần này · {tk.thangNay} ngày tháng này · {tk.banTong} bản xuất · dài nhất {tk.ngayDaiNhat} ngày</span>
    </div>
  );
}
