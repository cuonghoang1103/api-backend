/**
 * Một dòng trong hộp Xuất: chọn bộ mã hoá hình (đợt H5). Lựa chọn là của MÁY chứ không của dự án (cùng dự án mở trên
 * máy không có chip mã hoá vẫn xuất được) ⇒ nhớ ở localStorage, gửi kèm `xuatChay`; main tự lùi bộ kế nếu bộ chọn hỏng.
 */
import { useState } from 'react';
import type { LuaChonMaHoa } from '../../shared/lenhXuat';

const KHOA = 'td-xuat-ma-hoa';
const CHON: Array<{ ma: LuaChonMaHoa; ten: string; goiY: string }> = [
  { ma: 'tu-dong', ten: 'Tự động', goiY: 'H.264 bằng chip mã hoá của máy (VideoToolbox) — nhanh nhất; máy không có thì tự dùng x264' },
  { ma: 'phan-mem', ten: 'x264', goiY: 'H.264 mã hoá phần mềm — tệp nhỏ hơn một chút ở cùng chất lượng, đổi lại ngốn CPU gấp nhiều lần (máy nóng, khó làm việc khác lúc xuất)' },
  { ma: 'hevc', ten: 'HEVC', goiY: 'H.265 bằng chip mã hoá — tệp nhỏ hơn H.264 khoảng 10–15 % ở cùng chất lượng; mở được trên iPhone / Mac / TikTok / YouTube, máy cũ có thể không phát. Máy không có thì tự dùng H.264' },
];

export function docLuaChonMaHoa(): LuaChonMaHoa {
  const v = localStorage.getItem(KHOA);
  return v === 'phan-mem' || v === 'hevc' ? v : 'tu-dong';
}

export function ChonMaHoa() {
  const [chon, datChon] = useState<LuaChonMaHoa>(docLuaChonMaHoa);
  return (
    <>
      <label>Mã hoá</label>
      <div className="phan-doan">
        {CHON.map((c) => (
          <button key={c.ma} aria-pressed={chon === c.ma} data-goi-y={c.goiY} onClick={() => { localStorage.setItem(KHOA, c.ma); datChon(c.ma); }}>{c.ten}</button>
        ))}
      </div>
    </>
  );
}
