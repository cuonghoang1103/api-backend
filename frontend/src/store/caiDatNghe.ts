import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Tuỳ chọn nghe nhạc của người dùng, nhớ ở máy này. */
interface CaiDatNghe {
  /** Giây nối bài mờ dần; 0 = tắt (vẫn nạp trước bài kế). Chỉ máy tính. */
  noiBai: number;
  /** Đều âm lượng giữa các bài (−14 LUFS). */
  deuAm: boolean;
  /** Giữ màn hình sáng khi đang phát. */
  giuSang: boolean;
  /** Hẹn tắt: mốc giờ (ms), 'het-bai', hoặc null. Không lưu qua lần mở sau. */
  henTat: number | 'het-bai' | null;
  dat: (v: Partial<Pick<CaiDatNghe, 'noiBai' | 'deuAm' | 'giuSang' | 'henTat'>>) => void;
}
export const useCaiDatNghe = create<CaiDatNghe>()(persist(
  (set) => ({ noiBai: 0, deuAm: true, giuSang: false, henTat: null, dat: (v) => set(v) }),
  { name: 'nhac-cai-dat-v1', partialize: ({ noiBai, deuAm, giuSang }) => ({ noiBai, deuAm, giuSang }) },
));
