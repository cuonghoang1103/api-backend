/**
 * "HỎI CUONGMINI VỀ …" — một lối CHUNG để một trang bất kỳ (Từ điển lệnh, Khám phá cùng CuongMini…) mở trợ lý AI SẴN
 * CÓ với câu hỏi soạn sẵn trong ô nhập. Không có cổng LLM mới: câu hỏi đi đúng đường `/ai/chat` mà robot vẫn dùng.
 *
 * Bên nhận (đã nối, 30/11/2026):
 *   • `FloatingAIAssistant` — thấy `yeuCau` đổi ⇒ mở khung robot (khi nút nổi đang hiện).
 *   • `ChatModal`           — lúc gắn / khi `yeuCau` đổi ⇒ `layCauCho()` ⇒ điền ô nhập ở chế độ trợ lý chung.
 *   • `/chat`               — lúc gắn ⇒ `layCauCho()` ⇒ điền ô soạn (đường lùi khi nút nổi bị ẩn: điện thoại, người dùng tắt).
 * Người dùng tự bấm Gửi — mở khung không tự tốn một lượt gọi model.
 *
 * Bên gọi: `hoiCuongMini(cau)` ⇒ trả `true` nếu nút robot nổi đang sẵn (khung sẽ tự mở); `false` ⇒ bên gọi tự chuyển
 * sang `/chat` (câu vẫn nằm chờ trong kho, trang chat lấy ra).
 *
 * `layCauCho` xoá ngay khi lấy ⇒ hai bên nhận cùng gắn cũng chỉ một bên nhận câu.
 * ⚠️ KHÔNG persist — câu chờ chỉ sống trong một lần bấm. ⚠️ Giữ nguyên tên `cauCho`/`yeuCau`/`layCauCho` — ba bên
 * nhận ở trên đọc đúng các tên này.
 */
'use client';

import { create } from 'zustand';
import { useGiaSuBaiStore } from './giaSuBaiStore';

interface HoiCuongMiniState {
  cauCho: string | null;
  /** Bộ đếm tăng dần — bên nhận so với số đã thấy, nên hỏi hai lần cùng một câu vẫn mở lại được. */
  yeuCau: number;
  hoi: (cau: string) => void;
  layCauCho: () => string | null;
}

export const useHoiCuongMiniStore = create<HoiCuongMiniState>((set, get) => ({
  cauCho: null,
  yeuCau: 0,
  hoi: (cau) => set((s) => ({ cauCho: cau, yeuCau: s.yeuCau + 1 })),
  layCauCho: () => {
    const c = get().cauCho;
    if (c != null) set({ cauCho: null });
    return c;
  },
}));

/** Đặt câu chờ + báo mở. Trả `true` nếu nút robot nổi đang hiện (khung tự mở); `false` ⇒ hãy chuyển sang `/chat`. */
export function hoiCuongMini(cau: string): boolean {
  useHoiCuongMiniStore.getState().hoi(cau);
  return useGiaSuBaiStore.getState().robotSan;
}
