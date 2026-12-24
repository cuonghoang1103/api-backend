'use client';

/**
 * Giữ `data-mua` / `data-mua-yen` trên <html> đúng khi điều hướng phía client (script chống nháy chỉ chạy một
 * lần lúc tải trang), và chỉ NẠP lớp canvas khi thật sự cần.
 *
 * Mặc định (không chọn mùa) ⇒ trả về null và không tải gì thêm — web y nguyên như trước.
 */

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { SU_KIEN_MO_BANG, apChuDeLenDom, napChuDeWeb, useChuDeMua, useDatLe, useDomChuDe, useMucHieuUng, useTatChuDe } from '@/lib/chuDeMua/useChuDeMua';
import { giaiLe, lopMuaCanDung, trangThaiDom, type Mua } from '@/lib/chuDeMua/logic';

const NenMuaCanvas = dynamic(() => import('./NenMuaCanvas'), { ssr: false });
const BangChonChuDe = dynamic(() => import('./BangChonChuDe'), { ssr: false });
const NutHieuUng = dynamic(() => import('./NutHieuUng'), { ssr: false });
const LopCanh = dynamic(() => import('./canh/LopCanh'), { ssr: false });
const LopMuaV2 = dynamic(() => import('./v2/LopMuaV2'), { ssr: false });

/** `prefers-reduced-motion` của hệ điều hành (class `reduce-motion` là công tắc của web, đọc ở useDomChuDe). */
function useGiamHeDieuHanh() {
  const [v, setV] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setV(mql.matches);
    const f = () => setV(mql.matches);
    mql.addEventListener?.('change', f);
    return () => mql.removeEventListener?.('change', f);
  }, []);
  return v;
}

export default function ChuDeMuaHost() {
  const pathname = usePathname() || '/';
  const { chuDe, hieuUngDong } = useChuDeMua();
  const { mua, yen, toi, giamClass } = useDomChuDe();
  const giamHdh = useGiamHeDieuHanh(), { muc } = useMucHieuUng(); // đổi mức ⇒ dựng lại lớp
  const datLe = useDatLe();
  const [uiV2, setUiV2] = useState<boolean | null>(null);
  useEffect(() => {
    setUiV2(document.documentElement.classList.contains('ui-v2'));
  }, []);

  // Đổi trang / đổi lựa chọn ⇒ gắn lại. Quay lại tab (có thể đã qua nửa đêm 31/10 → 1/11) ⇒ tính lại "Tự động".
  useEffect(() => { apChuDeLenDom(pathname); }, [pathname, chuDe, datLe]);
  // Chủ đề mặc định do admin đặt (27/10/2026) — nạp lúc rảnh, không chặn lần vẽ đầu.
  useEffect(() => { napChuDeWeb(); }, []);
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'visible') apChuDeLenDom(window.location.pathname); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);

  const [bang, setBang] = useState(false), dongBang = useCallback(() => setBang(false), []);
  useEffect(() => { const f = () => setBang((v) => !v); window.addEventListener(SU_KIEN_MO_BANG, f); return () => window.removeEventListener(SU_KIEN_MO_BANG, f); }, []);
  useEffect(() => { setBang(false); }, [pathname]);
  // Nút nhanh ở góc: có ở mọi trang có hiệu ứng, kể cả lúc đang tắt để còn bật lại. Người chọn "Tắt" trong bảng thì xét như đang ở chế độ Tự động.
  const tatChuDe = useTatChuDe(), muaNut = mua ?? (tatChuDe ? trangThaiDom('tuDong', pathname).mua : null), yenNut = mua ? yen : trangThaiDom('tuDong', pathname).yen;
  const bangChon = <>{bang ? <BangChonChuDe onDong={dongBang} /> : null}{muaNut && !yenNut && <NutHieuUng loai={(mua ? giaiLe(datLe) : giaiLe('tuDong')) ?? (muaNut as Mua)} duong={pathname} giam={giamHdh || giamClass} />}</>;

  if (uiV2 === null) return null; // chưa biết giao diện nào ⇒ đợi, đừng dựng nhầm rồi gỡ
  const lop = lopMuaCanDung({ mua, yen, uiV2, hieuUng: hieuUngDong }), le = giaiLe(datLe), tinh = giamHdh || giamClass; let lopVe: React.ReactNode = null;
  // Tuyết chỉ của mùa đông, Noel và Năm mới; mọi chủ đề khác là một cảnh nhỏ (canh/LopCanh.tsx)
  if (lop === 'v2' && mua !== 'dong') lopVe = <LopCanh key={le ?? mua} mua={mua as Mua} le={le} yen={tinh} />;
  else if (lop === 'v2') lopVe = <><LopMuaV2 key={`${muc}${le ?? ''}${mua}`} mua={mua as Mua} le={le} toi={toi} giam={giamHdh} dungYen={giamClass} />{le === 'namMoi' && <LopCanh mua="dong" le="namMoi" yen={tinh} />}</>;
  // 27/10/2026: "Giảm chuyển động" của HỆ ĐIỀU HÀNH (nhiều Mac bật sẵn để tiết kiệm pin) không còn làm đứng yên hẳn —
  // chỉ chậm còn một nửa. Đứng yên khi người dùng tắt "Hiệu ứng động" hoặc bật Giảm chuyển động của CHÍNH web.
  else if (lop) lopVe = <NenMuaCanvas mua={mua as Mua} toi={toi} chay={hieuUngDong && !giamClass} tocDo={giamHdh ? 0.5 : 1} />;
  // Một khung duy nhất cho mọi trạng thái: tắt bật hiệu ứng thì nút và bảng chọn đứng yên, không mất tiêu điểm bàn phím
  return <>{bangChon}{lopVe}</>;
}
