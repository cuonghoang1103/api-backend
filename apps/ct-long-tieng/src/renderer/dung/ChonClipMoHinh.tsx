/**
 * Ô chọn CLIP HOẠT HOẠ của lớp mô hình 3D (.glb nhiều clip: Idle / Walk / Run…). Danh sách lấy từ lớp (`moHinh.dsClip`,
 * ghi lúc chèn) hoặc từ tệp đã nạp (lớp cũ). Chọn ⇒ `suaLop {moHinh: {clip, dsClip}}` — một bước ⌘Z; độ dài lớp tự đổi
 * theo clip (chuẩn hoá ở lopDong) ⇒ bản xuất chia khung động đúng clip mới.
 */
import type { LopAnh } from '../../shared/duAn';
import { chonClipMoHinh } from '../../shared/lopDong';
import { thongTinLopDong } from './lopDong';

type Sua = (thayDoi: Record<string, unknown>, khoa?: string | null) => void;

export function ChonClipMoHinh({ lop, sua }: { lop: LopAnh; sua: Sua }) {
  const mh = lop.moHinh;
  const ds = mh?.dsClip ?? thongTinLopDong(lop.tep)?.dsClip;
  if (!mh || !ds || ds.length < 2) return null;
  const dang = chonClipMoHinh(mh.clip, ds);
  const chon = (i: number) => {
    const c = ds[i];
    // Tên duy nhất ⇒ ghi tên (đọc được, bền khi tệp thêm clip); trùng / trống ⇒ ghi chỉ số.
    const theoTen = c.ten && ds.filter((x) => x.ten === c.ten).length === 1;
    sua({ moHinh: { clip: theoTen ? c.ten : i, dsClip: ds, ...(c.dai > 0 ? { coHoatHinh: true } : {}) } });
  };
  return (
    <>
      <label htmlFor="tt-clipmh">Clip hoạt hoạ</label>
      <select id="tt-clipmh" className="o-nhap" value={dang} onChange={(e) => chon(Number(e.target.value))}>
        {ds.map((c, i) => <option key={i} value={i} disabled={!(c.dai > 0)}>{`${c.ten || `Clip ${i + 1}`} · ${Math.round(c.dai * 10) / 10} s`}</option>)}
      </select>
    </>
  );
}
