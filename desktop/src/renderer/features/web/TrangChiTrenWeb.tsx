/**
 * Trang web KHÔNG dựng được trong app (29/11/2026) — vd. trang chủ app CT Language `/language/app/**`: khung của nó
 * (`KhungApp`) là server component async của Next (hỏi iTunes ở máy chủ), app nhúng mã web phía trình duyệt nên không vẽ
 * được. Có tuyến riêng để `/language/app` KHÔNG rơi vào `/language/:code` (đọc "app" thành mã ngôn ngữ ⇒ trang hỏng),
 * và người dùng có nút mở đúng trang đó trên trình duyệt.
 */
import { MoTrenWeb } from '../../components/MoTrenWeb';
import { usePathname } from '../../shims/next-navigation';

export default function TrangChiTrenWeb() {
  const duong = usePathname();
  return (
    <div className="ct-page">
      <div className="ct-empty">
        <h1>Trang này mở trên trình duyệt</h1>
        <p>Trang giới thiệu app CT Language chỉ có trên cuongthai.com.</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <MoTrenWeb duong={duong} />
        </div>
      </div>
    </div>
  );
}
