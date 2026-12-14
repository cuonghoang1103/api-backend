/**
 * Tour lần đầu mở trình dựng: 5 bước chỉ vào từng vùng (công cụ, khung xem, thuộc tính, timeline, xuất). Bỏ qua
 * được, chỉ hiện một lần (localStorage); mở lại bằng nút "?" trên thanh trình dựng.
 */
import { useLayoutEffect, useState } from 'react';

export const KHOA_TOUR = 'ct-studio-tour-xong';

const BUOC: Array<{ chon: string; tieuDe: string; chu: string }> = [
  { chon: '.cong-cu', tieuDe: 'Công cụ', chu: 'Chọn thứ muốn thêm: chữ, logo, sticker, phụ đề… Bấm một mẫu là nó nằm ngay ở đầu phát. Rê chuột lên biểu tượng để xem nó làm gì.' },
  { chon: '.xem-truoc', tieuDe: 'Khung xem', chu: 'Xem đúng như bản xuất. Bấm vào chữ/logo để chọn, kéo để dời, kéo góc để đổi cỡ. Space để phát.' },
  { chon: '.thuoc-tinh-bang', tieuDe: 'Thuộc tính', chu: 'Chỉnh chi tiết lớp đang chọn: font, màu, viền, thời gian hiện. Tab "Trợ lý AI" là chỗ chat ra lệnh dựng ở đợt sau.' },
  { chon: '.dong-tg', tieuDe: 'Timeline', chu: 'Mỗi lớp một rãnh. Kéo khối để dời, kéo mép để đổi thời gian; kéo mép trắng rãnh Video để cắt đầu/cuối. I, O rồi X để cắt bỏ một đoạn.' },
  { chon: '.td-tren .nut.xuat', tieuDe: 'Xuất', chu: 'Xong thì xuất ra tệp mới “… [chỉnh sửa].mp4” — video gốc giữ nguyên. ⌘Z hoàn tác mọi thứ bất cứ lúc nào.' },
];

export function Tour({ xong }: { xong: () => void }) {
  const [i, datI] = useState(0);
  const [hop, datHop] = useState<DOMRect | null>(null);
  useLayoutEffect(() => {
    const capNhat = () => datHop(document.querySelector(BUOC[i].chon)?.getBoundingClientRect() ?? null);
    capNhat();
    window.addEventListener('resize', capNhat);
    return () => window.removeEventListener('resize', capNhat);
  }, [i]);
  const ket = () => { localStorage.setItem(KHOA_TOUR, '1'); xong(); };
  const b = BUOC[i];
  // Đặt thẻ cạnh vùng: bên phải nếu còn chỗ, không thì bên trái / phía trên.
  const W = 300;
  let x = 20;
  let y = 20;
  if (hop) {
    if (hop.right + W + 16 < window.innerWidth) { x = hop.right + 12; y = hop.top + 12; }
    else if (hop.left - W - 16 > 0) { x = hop.left - W - 12; y = hop.top + 12; }
    else { x = Math.max(12, hop.left + 12); y = Math.max(12, hop.top - 190); }
    y = Math.min(y, window.innerHeight - 200);
  }
  return (
    <div className="tour" role="dialog" aria-label="Hướng dẫn nhanh">
      {hop && <div className="tour-vung" style={{ left: hop.left - 4, top: hop.top - 4, width: hop.width + 8, height: hop.height + 8 }} />}
      <div className="tour-the" style={{ left: x, top: y, width: W }}>
        <small className="so">{i + 1}/{BUOC.length}</small>
        <b>{b.tieuDe}</b>
        <p>{b.chu}</p>
        <div className="hang-tour">
          <button className="nut trong nho" onClick={ket}>Bỏ qua</button>
          <span style={{ flex: 1 }} />
          {i > 0 && <button className="nut nho" onClick={() => datI(i - 1)}>Trước</button>}
          {i < BUOC.length - 1
            ? <button className="nut chinh nho" onClick={() => datI(i + 1)}>Tiếp</button>
            : <button className="nut chinh nho" onClick={ket}>Bắt đầu dựng</button>}
        </div>
      </div>
    </div>
  );
}
