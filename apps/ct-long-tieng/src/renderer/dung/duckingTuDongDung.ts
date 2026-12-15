/**
 * K5 — nối `shared/duckingTuDong.ts` vào trình dựng: mỗi lần lịch sử đổi ⇒ `khiDoi`; ducking đang bật thì 800 ms sau thay đổi cuối
 * đo lại lời (kênh giọng, `doDoanLoi`) và gộp đường ducking mới vào bước ⌘Z vừa làm.
 */
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { LichSu } from '../../shared/lenh';
import type { CauTg } from '../../shared/duAn';
import { taoBoDucking } from '../../shared/duckingTuDong';
import { doDoanLoi } from './amTuDongDung';

export function useDuckingTuDong(o: {
  mucId: string; ls: LichSu | null; lsRef: MutableRefObject<LichSu | null>; datLs: (ls: LichSu) => void;
  conMo: () => boolean; thoiLuong: number; cauVi: CauTg[];
}): void {
  const moi = useRef(o);
  moi.current = o;
  const [bo] = useState(() => taoBoDucking({
    layLs: () => moi.current.lsRef.current,
    ghiLs: (ls) => { moi.current.lsRef.current = ls; moi.current.datLs(ls); },
    conMo: () => moi.current.conMo(),
    doLoi: async (d) => (await doDoanLoi(moi.current.mucId, d, moi.current.cauVi)).doan,
    thoiLuong: () => moi.current.thoiLuong || Infinity,
    cau: () => moi.current.cauVi,
  }));
  useEffect(() => { bo.khiDoi(o.ls); }, [bo, o.ls]);
  useEffect(() => () => bo.huy(), [bo]);
}
