'use client';

/** CuongMini ở sảnh nói gì, lúc nào. Dùng chung cho Con phố và Cổ điển. Chữ luôn hiện; tiếng chỉ phát sau lần chạm đầu tiên và khi loa đang bật. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { chonCau, CO_TIENG, nhomTheoTinhHinh, type CauNoi, type NhomCau, type TinhHinhSanh } from './cauNoi';
import { daChamTrang, dangTat, datTat, dung, phat } from './tiengCuongMini';

export function useCuongMiniSanh(tinhHinh: TinhHinhSanh | null) {
  const [cau, datCau] = useState<CauNoi | null>(null); const [dangNoi, datDangNoi] = useState(false); const [tat, datTatLoa] = useState(false); const truoc = useRef<string | undefined>(undefined); const hen = useRef(0); const chuaChao = useRef<CauNoi | null>(null); const dangQuaCua = useRef(false);
  useEffect(() => { datTatLoa(dangTat()); return () => { window.clearTimeout(hen.current); if (!dangQuaCua.current) dung(); }; }, []); // đang qua cửa thì để câu mời nói nốt trong lúc trang học hiện ra

  const noiCau = useCallback((c: CauNoi, imLang = false, nen?: string) => {
    truoc.current = c.id; dangQuaCua.current = c.nhom.startsWith('vao'); datCau(c); window.clearTimeout(hen.current); datDangNoi(true); chuaChao.current = null;
    // Không có tiếng (loa tắt, chưa chạm, lỗi tải) thì vẫn làm nét mặt đủ lâu để đọc xong câu.
    const phatDuoc = !imLang && phat(CO_TIENG[c.tieng] ? c.id : null, (n) => { window.clearTimeout(hen.current); datDangNoi(n); }, nen); if (!phatDuoc) hen.current = window.setTimeout(() => datDangNoi(false), 1600 + (c.latin ?? c.en).length * 45); return phatDuoc;
  }, []);
  /** Tiếng chưa thu xong thì chỉ hiện chữ, không đọc bằng tiếng khác. `imLang`: chỉ đổi chữ. `nen`: tiếng nền phát cùng lúc (chuông cửa, cổng soát vé, rèm). */
  const noi = useCallback((nhom: NhomCau, imLang = false, nen?: string) => noiCau(chonCau(nhom, truoc.current), imLang, nen), [noiCau]);

  /* Lời chào theo tình hình học, một lần khi đã biết đủ. Lúc đó trình duyệt chưa cho phát tiếng: giữ lại, chạm vào trang lần đầu thì nói đúng câu đang hiện. */
  const nhom = tinhHinh && nhomTheoTinhHinh(tinhHinh);
  useEffect(() => { if (!nhom) return; const c = chonCau(nhom, truoc.current); if (!noiCau(c) && !daChamTrang()) chuaChao.current = c; }, [nhom, noiCau]);
  useEffect(() => {
    const f = (e: Event) => { const c = chuaChao.current; chuaChao.current = null; if (!c || dangTat() || (e.target instanceof Element && e.target.closest('a, [data-cm-sanh]'))) return; window.setTimeout(() => noiCau(c), 60); };
    window.addEventListener('pointerup', f, { once: true }); return () => window.removeEventListener('pointerup', f);
  }, [noiCau]);

  const doiLoa = useCallback(() => { const m = !dangTat(); datTat(m); datTatLoa(m); if (m) datDangNoi(false); else if (cau) noiCau(cau); }, [cau, noiCau]);
  return { cau, dangNoi, tat, noi, noiCau, doiLoa, im: dung };
}
