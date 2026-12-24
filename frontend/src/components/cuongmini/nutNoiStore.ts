/** Nút trợ lý: đang bận gì, đứng ở đâu. Lớp mùa đọc để biết lúc nào cho robot trên nút diễn trò. Nút có mặt hay không: giaSuBaiStore.robotSan. */
import { useEffect } from 'react';
import { create } from 'zustand';
import { useLopHtml } from '@/hooks/useLopHtml';

interface Kho {
  /** khung chat đang mở, đang trả lời, hoặc vừa bấm */ ban: boolean; datBan: (v: boolean) => void;
  /** trang chủ: chỗ đứng riêng của CuongMini đang thấy ⇒ góc màn hình không vẽ con thứ hai */ choTrang: boolean; datChoTrang: (v: boolean) => void;
  /** một cảnh theo mùa đang thấy trên trang và CuongMini đang đứng trong đó (chuDeMua/canh/SanKhau) ⇒ nút ở góc và chỗ đứng trang chủ nhường */ coCanh: boolean; datCoCanh: (v: boolean) => void;
  /** trang có cảnh như vậy, đang thấy hay đã cuộn qua ⇒ chỗ đứng trang chủ không dựng robot nữa */ coSan: boolean; datCoSan: (v: boolean) => void;
  /** số màn che kín trang đang mở (màn chào mỗi ngày, cuộc gọi gia sư): đã có CuongMini lớn ⇒ nút ở góc, hạt rơi, cảnh lễ đều nhường */ manDay: number; doiManDay: (them: 1 | -1) => void;
  /** tăng một ⇒ mở khung chat (bấm robot ở trang chủ, vệt mở lại) */ moLan: number; mo: () => void;
  /** tiếng tuyết, chỉ có khi lớp mùa đang chạy; null = không có để bật */ tieng: { bat: boolean; doi: () => void } | null; datTieng: (t: Kho['tieng']) => void;
}
export const useNutNoiStore = create<Kho>((set) => ({
  ban: false, datBan: (v) => set((s) => (s.ban === v ? s : { ban: v })), choTrang: false, datChoTrang: (v) => set((s) => (s.choTrang === v ? s : { choTrang: v })),
  coSan: false, datCoSan: (v) => set((s) => (s.coSan === v ? s : { coSan: v })), coCanh: false, datCoCanh: (v) => set((s) => (s.coCanh === v ? s : { coCanh: v })),
  manDay: 0, doiManDay: (them) => set((s) => ({ manDay: Math.max(0, s.manDay + them) })), moLan: 0, mo: () => set((s) => ({ moLan: s.moLan + 1 })), tieng: null, datTieng: (tieng) => set({ tieng }),
}));
/** Gọi trong thành phần che kín màn hình có CuongMini lớn: mỗi màn chỉ một con, và không gì rơi đè lên chữ. */
export function useManDay() { useLopHtml('man-day'); const doi = useNutNoiStore((s) => s.doiManDay); useEffect(() => { doi(1); return () => doi(-1); }, [doi]); }
