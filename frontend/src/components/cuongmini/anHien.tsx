/** Ẩn và hiện lại CuongMini ở góc màn hình. Lựa chọn đi theo tài khoản (preferencesStore.hienTroLy). */
import { toast } from 'react-hot-toast';
import { usePreferencesStore } from '@/store/preferencesStore';

const KHOA = 'cm.hienLai2412';
const danhDau = () => { try { localStorage.setItem(KHOA, '1'); } catch { /* chế độ riêng tư */ } };
export function hienCuongMini() { danhDau(); usePreferencesStore.getState().setHienTroLy(true); }
export function anCuongMini(en: boolean) {
  danhDau(); usePreferencesStore.getState().setHienTroLy(false);
  toast((t) => (
    <span className="flex items-center gap-3 text-sm">
      {en ? 'Hidden. Turn it back on in Settings.' : 'Đã ẩn, bật lại ở Cài đặt.'}
      <button type="button" className="min-h-[36px] shrink-0 font-semibold underline underline-offset-2" onClick={() => { hienCuongMini(); toast.dismiss(t.id); }}>{en ? 'Undo' : 'Hoàn tác'}</button>
    </span>
  ), { duration: 7000 });
}
/** Nút X cũ rất dễ bấm nhầm: ai đang ở trạng thái ẩn từ trước 24/12/2026 thì hiện lại MỘT lần, sau đó tôn trọng lựa chọn mới. */
export function hienLaiMotLan() { try { if (localStorage.getItem(KHOA)) return; } catch { return; } hienCuongMini(); }
