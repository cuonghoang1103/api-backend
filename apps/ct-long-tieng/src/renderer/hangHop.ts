/**
 * Xếp hàng hộp thoại: hộp tự bật lên (hộp hỏi tải model — do tính năng hay Trợ lý AI gọi bất chợt) phải NHƯỜNG mọi hộp
 * đang mở (tour hướng dẫn lần đầu, hộp xuất, quay, đăng bài…). Không bao giờ có hai hộp chồng nhau: hộp nhường ẩn đi
 * (vẫn giữ trạng thái, việc tải vẫn chạy) và hiện lại ngay khi hộp kia đóng.
 *
 * Không sửa từng hộp của người khác: nhận diện qua DOM — `.tour`, `.nen-hop`, `[role=dialog][aria-modal=true]`.
 */
import { useEffect, useState, type RefObject } from 'react';

export const CHON_HOP = '.tour, .nen-hop, [role="dialog"][aria-modal="true"]';

/** Có hộp nào KHÁC đang mở không (bỏ qua chính hộp `minh` và mọi thứ nằm trong nó). */
export function coHopKhac<T extends { contains(o: T): boolean }>(goc: { querySelectorAll(chon: string): ArrayLike<T> }, minh: T | null): boolean {
  const ds = goc.querySelectorAll(CHON_HOP);
  for (let i = 0; i < ds.length; i += 1) {
    const x = ds[i];
    if (minh && (minh === x || minh.contains(x) || x.contains(minh))) continue;
    return true;
  }
  return false;
}

/** true khi tới lượt hiện: không có hộp khác. Theo dõi DOM nên hiện lại ngay khi hộp kia đóng. */
export function useToiLuot(muonHien: boolean, minh: RefObject<Element | null>): boolean {
  const [toi, datToi] = useState(() => !muonHien || !coHopKhac(document, minh.current));
  useEffect(() => {
    if (!muonHien) return;
    const xet = () => datToi(!coHopKhac(document, minh.current));
    xet();
    const mo = new MutationObserver(xet);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role', 'aria-modal'] });
    return () => mo.disconnect();
  }, [muonHien, minh]);
  return toi;
}
