'use client';

/**
 * Cảm xúc của CuongMini theo trạng thái gia sư — một chỗ, để khung robot và mục cuối bài cùng "diễn" như nhau.
 *
 *   mới mở khung        → vẫy tay (2 s)
 *   đang chờ chữ đầu    → nghĩ (chống cằm, đèn ngực chạy)
 *   chữ đang chảy về    → trả lời (cười, viết vào vở)
 *   vừa trả lời xong    → vui (gật đầu rồi vẫy, 2,2 s)
 *   hỏi hỏng            → bối rối (nghiêng đầu, dấu hỏi trên ngực, 4 s)
 *   lâu không ai hỏi    → ngáp rồi ngủ: do giacQuan.ts lo cho mọi con trên trang
 *   hết lượt trong ngày → buồn (`hetLuot`), cho tới khi đổi model hoặc hỏi lại được
 *
 * Hẹn giờ nằm Ở ĐÂY, cảm xúc tạm (vui/bối rối/vẫy) tự hết hạn — cha không phải nhớ dọn.
 */
import { useEffect, useRef, useState } from 'react';
import { dungRobot } from './giacQuan';
import type { CamXucCuongMini } from './CuongMiniRobot';

export function useCamXucGiaSu({ dangHoi, coChu, soLoi, chao = true, hetLuot = false }: {
  /** Đang chờ / đang nhận câu trả lời. */
  dangHoi: boolean;
  /** Câu trả lời đã có chữ (đang chảy về). */
  coChu: boolean;
  /** Bộ đếm lỗi — tăng là bối rối. */
  soLoi: number;
  /** Vẫy tay lúc vừa mở. */
  chao?: boolean;
  /** Model đang chọn đã hết lượt hôm nay. */
  hetLuot?: boolean;
}): CamXucCuongMini {
  const [tam, datTam] = useState<CamXucCuongMini | null>(chao ? 'vay' : null);
  const henTam = useRef<number | undefined>(undefined);

  const choTam = (m: CamXucCuongMini, ms: number) => {
    window.clearTimeout(henTam.current);
    datTam(m);
    henTam.current = window.setTimeout(() => datTam(null), ms);
  };

  // Lần mở đầu: vẫy tay rồi về bình thường.
  useEffect(() => {
    if (chao) henTam.current = window.setTimeout(() => datTam(null), 2000);
    return () => window.clearTimeout(henTam.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Vừa xong một lượt (dangHoi true → false) ⇒ vui.
  const truoc = useRef(dangHoi);
  const loiTruoc = useRef(soLoi);
  useEffect(() => {
    if (soLoi !== loiTruoc.current) { loiTruoc.current = soLoi; choTam('boiRoi', 4000); }
    else if (truoc.current && !dangHoi) choTam('vui', 2200);
    truoc.current = dangHoi;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dangHoi, soLoi]);

  // Hỏi hoặc vừa nhận câu trả lời là đang dùng tới robot ⇒ tính lại giờ ngủ.
  useEffect(() => { dungRobot(); }, [dangHoi, soLoi]);

  if (dangHoi) return coChu ? 'noi' : 'nghi';
  if (hetLuot) return 'buon';
  if (tam) return tam;
  return 'thuong';
}
