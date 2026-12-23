/** Nút trợ lý nổi đang bận gì. Lớp mùa đọc để biết lúc nào cho robot trên nút diễn trò tuyết. Nút có mặt hay không: giaSuBaiStore.robotSan. */
import { create } from 'zustand';

export const useNutNoiStore = create<{ /** khung chat đang mở, đang trả lời, hoặc vừa bấm */ ban: boolean; datBan: (v: boolean) => void }>((set) => ({
  ban: false, datBan: (v) => set((s) => (s.ban === v ? s : { ban: v })),
}));
