/**
 * Nút "Máy nhắc chữ" gắn được ở bất cứ đâu (trang chủ, trang Quay của I1): bấm ⇒ bảng điều khiển `MayNhacChu`.
 * `onMo` (tuỳ chọn) để trang gọi biết hộp vừa mở; `nho` = nút cỡ nhỏ.
 */
import { useState } from 'react';
import { Icon } from '../Hinh';
import { MayNhacChu } from './MayNhacChu';

export function NutNhacChu({ nho = false, nhan = 'Máy nhắc chữ', onMo }: { nho?: boolean; nhan?: string; onMo?: () => void }) {
  const [mo, datMo] = useState(false);
  return (
    <>
      <button className={`nut${nho ? ' nho' : ''}`} data-goi-y="Máy nhắc chữ: đọc kịch bản sát camera khi tự quay" onClick={() => { datMo(true); onMo?.(); }}>
        {Icon.chu(nho ? 12 : 14)} {nhan}
      </button>
      {mo && <MayNhacChu onDong={() => datMo(false)} />}
    </>
  );
}
