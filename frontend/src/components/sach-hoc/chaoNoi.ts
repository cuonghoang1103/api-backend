/**
 * CuongMini nói màn chào mỗi ngày bằng tệp thu sẵn (29/12/2026). Thuần: máy phát và đồng hồ đưa từ ngoài vào nên thử được không cần trình duyệt.
 *
 * Chữ không bao giờ đợi tiếng: loa tắt (kể cả tắt giữa câu), trình duyệt chưa cho phát, tệp hỏng hay mạng treo thì câu vẫn đứng đủ lâu để đọc rồi sang câu sau, và bảng vẫn tự đóng.
 * Chưa ai chạm trang thì như ở sảnh: chữ hiện trước, cú chạm đầu tiên thì nói câu đang hiện.
 */
import type { Cau, NgonNgu } from './chaoCau';

export const TEP_CHAO = (nn: NgonNgu, ma: string) => `chao-khoa/${nn}/${ma}`;
/** Đủ để đọc hết câu bằng mắt. Chữ Nhật, Trung một chữ nhiều nghĩa hơn nên tính dài hơn. */
export const docBangMat = (nn: NgonNgu, noi: string): number => 1600 + noi.length * (nn === 'en' ? 45 : 90);
/** Tải lâu hơn chừng này thì thôi, đi tiếp bằng chữ. */ export const CHO_TAI = 4_000;
/** Câu dài nhất chừng sáu giây; quá chừng này mà chưa báo hết là thẻ audio kẹt. */ export const CHO_HET = 12_000;
export const NGHI_CAU = 450;

export interface MayNoi { /** false: không được phát (loa tắt, chưa chạm, bài học đang bận loa) */ phat: (id: string, noi: (dangNoi: boolean) => void) => boolean; dung: () => void; hen: (f: () => void, ms: number) => unknown; huy: (h: unknown) => void; nay: () => number; /** CuongMini đang bị tắt tiếng */ tat?: () => boolean }
export function noiChao(cau: readonly Cau[], nn: NgonNgu, may: MayNoi, goi: { buoc: (i: number) => void; xong: () => void }) {
  let lan = 0; let buoc = 0; let daCoTieng = false; let hen: unknown = null; const henLai = (f: () => void, ms: number) => { may.huy(hen); hen = may.hen(f, ms); };
  const noiCau = (i: number) => {
    lan += 1; const toi = lan; buoc = i; goi.buoc(i); const c = cau[i]; const tu = may.nay(); let nghe = false;
    const sang = () => { if (toi !== lan) return; const con = nghe && !may.tat?.() ? NGHI_CAU : Math.max(NGHI_CAU, docBangMat(nn, c.noi) - (may.nay() - tu)); henLai(() => { if (toi !== lan) return; if (i + 1 < cau.length) noiCau(i + 1); else goi.xong(); }, con); };
    const tep = (k: number) => {
      if (toi !== lan) return; if (k >= c.tep.length) { sang(); return; } let het = false; const roi = () => { if (het || toi !== lan) return; het = true; tep(k + 1); };
      const duoc = may.phat(TEP_CHAO(nn, c.tep[k]), (dang) => { if (het || toi !== lan) return; if (dang) { nghe = daCoTieng = true; henLai(() => { may.dung(); roi(); }, CHO_HET); } else roi(); });
      if (!duoc) { sang(); return; } if (!het && !nghe) henLai(() => { may.dung(); roi(); }, CHO_TAI); else if (!het && k > 0) henLai(() => { may.dung(); roi(); }, CHO_HET);
    };
    tep(0);
  };
  if (cau.length) noiCau(0);
  return { /** Người học vừa chạm trang: chưa câu nào ra tiếng thì nói lại câu đang hiện. */ cham: () => { if (!daCoTieng && cau.length) noiCau(buoc); }, thoi: () => { lan += 1; may.huy(hen); may.dung(); } };
}
