/** J3 — trạng thái sửa mặt nạ dùng chung giữa bảng thuộc tính (BangMatNa) và khung xem (LopMatNa / MatNaXem). */
import { useSyncExternalStore } from 'react';

export type CongCuMatNa = 'chu-nhat' | 'elip' | 'duong' | 'roto';
export interface TrangThaiMatNa {
  /** Đang vẽ hình mới bằng công cụ này cho đối tượng `doiTuong` (thêm vào `vung` nếu có). */
  congCu: { kieu: CongCuMatNa; doiTuong: string; vung?: string } | null;
  /** Hình đang sửa trên khung xem. */
  sua: { doiTuong: string; vung: string; hinh: string } | null;
  /** Điểm roto đã bấm: [x, y, nhãn] khung ra. */
  diemRoto: number[][];
  /** Lượt roto đang chạy. */
  dangRoto: boolean;
  /** Vật roto "trước" đã cắt sẵn cho khung đang hiện (TrinhDung vẽ giữa lớp sau-người và lớp thường). */
  truoc: HTMLCanvasElement | null;
  n: number;
}

let tt: TrangThaiMatNa = { congCu: null, sua: null, diemRoto: [], dangRoto: false, truoc: null, n: 0 };
const nghe = new Set<() => void>();
export function datMatNa(p: Partial<TrangThaiMatNa>): void {
  tt = { ...tt, ...p, n: tt.n + 1 };
  for (const f of nghe) f();
}
export const layMatNa = (): TrangThaiMatNa => tt;
export function useMatNa(): TrangThaiMatNa {
  return useSyncExternalStore((f) => { nghe.add(f); return () => { nghe.delete(f); }; }, () => tt);
}
