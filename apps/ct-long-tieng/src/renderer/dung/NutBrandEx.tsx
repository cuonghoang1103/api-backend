/**
 * Thẻ Khung › Brand kit + EX hằng ngày: áp brand cho dự án đang mở (một bước ⌘Z) và chạy quy trình "một buổi quay ⇒
 * 4 sản phẩm" từ video đang dựng. Cùng đường với Trợ lý (ap_brand / ex_hang_ngay).
 */
import { useEffect, useState } from 'react';
import type { TrangThaiHangDemIpc } from '../../shared/ipc';
import { goiCongCu } from './troLyCongCu';

export function NutBrandEx({ baoToast }: { baoToast: (m: string) => void }) {
  const [ex, datEx] = useState<TrangThaiHangDemIpc['ex'] | null>(null);
  const [dang, datDang] = useState(false);
  useEffect(() => {
    if (!ex?.dang) return undefined;
    const h = window.setInterval(() => void window.ctlt.hangDemTrangThai().then((t) => {
      datEx(t.ex);
      if (!t.ex.dang) baoToast(t.ex.loi ? `EX hằng ngày lỗi: ${t.ex.loi}` : `EX hằng ngày xong: ${t.ex.thuMuc}`);
    }), 2500);
    return () => window.clearInterval(h);
  }, [ex?.dang, baoToast]);
  const chay = async (ten: string, ts: unknown) => {
    datDang(true);
    const r = await goiCongCu(ten, ts);
    datDang(false);
    baoToast(r.loi ?? String(r.ketQua));
    if (ten === 'ex_hang_ngay' && !r.loi) datEx((await window.ctlt.hangDemTrangThai()).ex);
  };
  return (
    <>
      <h3>Brand kit · EX hằng ngày</h3>
      <div className="khoi">
        <span className="goi-y">Brand: intro, lower third, outro, logo, kiểu phụ đề của kênh (chỉnh ở Cài đặt). EX hằng ngày: từ bản quay này ra video EX, YouTube tiếng Anh, Reel và TikTok — không đăng gì.</span>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut trong nho" disabled={dang} onClick={() => void chay('ap_brand', {})}>Áp brand kit</button>
          <button className="nut trong nho" disabled={dang || !!ex?.dang} onClick={() => void chay('ex_hang_ngay', { hanhDong: 'chay' })}>EX hằng ngày (4 sản phẩm)</button>
        </div>
        {ex?.dang && <span className="goi-y">Đang làm: {ex.buoc}</span>}
      </div>
    </>
  );
}
