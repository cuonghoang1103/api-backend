import { useEffect, useRef } from 'react';
import type { ThemChuyen } from './tinhHuong';
import { baoHoc, type ViecHoc } from './baoHoc';

/** Báo CuongMini một lần mỗi khi `khi` chuyển từ sai sang đúng: màn tổng kết vừa hiện, hết bộ thẻ, hết hàng câu. */
export function useBaoKhi(khi: boolean, viec: ViecHoc, them?: ThemChuyen): void { const o = useRef(them); o.current = them; useEffect(() => { if (khi) baoHoc(viec, o.current); }, [khi, viec]); }
