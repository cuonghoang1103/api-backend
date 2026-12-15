/**
 * Thẻ Media › "B-roll từ kho": video stock (thành phố, thiên nhiên, gõ phím…) + ảnh stock của kho CT Studio. Rê chuột
 * xem thử; bấm ⇒ chèn tại đầu phát; KÉO lên timeline ⇒ chèn đúng giây chỗ thả. Cùng đường với Trợ lý (`them_tu_kho`):
 * video stock ⇒ video phủ phủ kín khung (tiếng tắt), ảnh stock ⇒ lớp ảnh; nguồn CC BY tự ghi khi xuất.
 */
import { KhoLuoi } from './KhoLuoi';
import { goiCongCu } from './troLyCongCu';

export function KhoStock({ t, baoToast, chon }: { t: number; baoToast: (m: string) => void; chon: (r: { idMoi?: string }) => void }) {
  return (
    <>
      <h3>B-roll từ kho</h3>
      <div className="khoi">
        <KhoLuoi
          loai={['video-stock', 'anh-stock']}
          nhanDung="Chèn"
          dung={(mk) => void goiCongCu('them_tu_kho', { id: mk.id, batDau: t }).then((r) => {
            if (r.loi) { baoToast(r.loi); return; }
            chon((r.ketQua ?? {}) as { idMoi?: string });
            baoToast(mk.loai === 'video-stock' ? `Đã phủ B-roll “${mk.tenVi}” — ⌘Z để hoàn tác.` : `Đã chèn ảnh “${mk.tenVi}”.`);
          })}
        />
        <span className="goi-y">Rê chuột để xem thử. Bấm để chèn tại đầu phát, hoặc kéo lên timeline để đặt đúng giây. Video stock thành video phủ kín khung (tiếng tắt), dài tối đa 5 giây — kéo mép khối trên rãnh “Video phủ” để đổi. Nguồn Wikimedia/NASA tự ghi khi xuất.</span>
      </div>
    </>
  );
}
