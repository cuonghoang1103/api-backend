'use client';

/** CuongMini ở sảnh nói gì, lúc nào. Dùng chung cho Con phố và Cổ điển. Chữ luôn hiện; tiếng chỉ phát sau lần chạm đầu tiên và khi loa đang bật. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { dangCuon } from '@/components/cuongmini/giacQuan';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { useMusicStore } from '@/store/musicStore';
import { chonCau, chonCauRanh, CO_TIENG, NHO_SANH, nhomTheoTinhHinh, tiengLuot, type CauNoi, type NhomCau, type TiengNoi, type TinhHinhSanh } from './cauNoi';
import { daChamTrang, dangTat, datTat, dung, phat } from './tiengCuongMini';

/** nói xong nghỉ chừng này rồi nói câu khác */ const NGHI = 17_000; const NGHI_THEM = 9_000; /** không ai động tới trang lâu quá thì thôi nói một mình */ const VANG = 120_000;
const thayRobot = () => { const r = document.querySelector('[data-cm-sanh]')?.getBoundingClientRect(); return !!r && r.bottom > 40 && r.top < window.innerHeight - 40; };

/** `dangO`: robot đang đứng ở tiệm nào. `dangBan`: đang bước vào cửa thì đừng nói chen. */
export function useCuongMiniSanh(tinhHinh: TinhHinhSanh | null, dangO?: () => TiengNoi | null, dangBan?: () => boolean) {
  const gan = useRef<string[]>([]); const lanRanh = useRef(0); const hoiO = useRef({ dangO, dangBan }); hoiO.current = { dangO, dangBan };
  const [cau, datCau] = useState<CauNoi | null>(null); const [dangNoi, datDangNoi] = useState(false); const [tat, datTatLoa] = useState(false); const truoc = useRef<string | undefined>(undefined); const hen = useRef(0); const chuaChao = useRef<CauNoi | null>(null); const dangQuaCua = useRef(false);
  useEffect(() => { datTatLoa(dangTat()); return () => { window.clearTimeout(hen.current); if (!dangQuaCua.current) dung(); }; }, []); // đang qua cửa thì để câu mời nói nốt trong lúc trang học hiện ra

  const noiCau = useCallback((c: CauNoi, imLang = false, nen?: string) => {
    truoc.current = c.id; gan.current = [...gan.current.filter((x) => x !== c.id), c.id].slice(-NHO_SANH); dangQuaCua.current = c.nhom.startsWith('vao'); datCau(c); window.clearTimeout(hen.current); datDangNoi(true); chuaChao.current = null;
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

  /** Bấm vào robot: một câu lúc rảnh, không trùng câu gần đây. */
  const noiRanh = useCallback((tieng: TiengNoi) => noiCau(chonCauRanh(tieng, gan.current)), [noiCau]);
  /* Nói đều đều lúc rảnh: câu trước nói xong mới hẹn câu sau nên không bao giờ chồng tiếng. Đang có nhạc thì chỉ đổi chữ. */
  useEffect(() => {
    if (!cau || dangNoi) return undefined; let h = 0; let cuoi = Date.now(); const cham = () => { cuoi = Date.now(); if (!h) hen(4000); };
    const hen = (ms: number) => { h = window.setTimeout(() => {
      h = 0; if (Date.now() - cuoi > VANG) return; const k = useNutNoiStore.getState(); if (document.hidden || k.ban || k.manDay || dangCuon() || hoiO.current.dangBan?.() || !thayRobot()) { hen(5000); return; }
      const c = chonCauRanh(tiengLuot(lanRanh.current++, hoiO.current.dangO?.() ?? null), gan.current); if (!noiCau(c, useMusicStore.getState().isPlaying) && !daChamTrang()) chuaChao.current = c;
    }, ms); };
    hen(NGHI + Math.random() * NGHI_THEM); const P = { passive: true } as const; const DS = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const; DS.forEach((t) => window.addEventListener(t, cham, P)); return () => { window.clearTimeout(h); DS.forEach((t) => window.removeEventListener(t, cham)); };
  }, [cau, dangNoi, noiCau]);

  const doiLoa = useCallback(() => { const m = !dangTat(); datTat(m); datTatLoa(m); if (m) datDangNoi(false); else if (cau) noiCau(cau); }, [cau, noiCau]);
  return { cau, dangNoi, tat, noi, noiCau, noiRanh, doiLoa, im: dung };
}
