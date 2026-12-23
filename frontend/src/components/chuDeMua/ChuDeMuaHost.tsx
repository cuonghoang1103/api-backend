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
import { SU_KIEN_MO_BANG, apChuDeLenDom, napChuDeWeb, useChuDeMua, useDatLe, useDomChuDe, useMucHieuUng } from '@/lib/chuDeMua/useChuDeMua';
import { giaiLe, lopMuaCanDung, type Mua } from '@/lib/chuDeMua/logic';

const NenMuaCanvas = dynamic(() => import('./NenMuaCanvas'), { ssr: false });
const BangChonChuDe = dynamic(() => import('./BangChonChuDe'), { ssr: false });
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
  const bangChon = bang ? <BangChonChuDe onDong={dongBang} /> : null;

  if (uiV2 === null) return null; // chưa biết giao diện nào ⇒ đợi, đừng dựng nhầm rồi gỡ
  const lop = lopMuaCanDung({ mua, yen, uiV2, hieuUng: hieuUngDong });
  if (!lop) return bangChon;
  // Tuyết chỉ của mùa đông, Noel và Năm mới; mọi chủ đề khác là một cảnh nhỏ (canh/LopCanh.tsx)
  if (lop === 'v2' && mua !== 'dong') return <>{bangChon}<LopCanh key={giaiLe(datLe) ?? mua} mua={mua as Mua} le={giaiLe(datLe)} yen={giamHdh || giamClass} /></>;
  if (lop === 'v2') return <>{bangChon}<LopMuaV2 key={`${muc}${giaiLe(datLe) ?? ''}${mua}`} mua={mua as Mua} le={giaiLe(datLe)} toi={toi} giam={giamHdh} dungYen={giamClass} />{giaiLe(datLe) === 'namMoi' && <LopCanh mua="dong" le="namMoi" yen={giamHdh || giamClass} />}</>;
  // 27/10/2026: "Giảm chuyển động" của HỆ ĐIỀU HÀNH (nhiều Mac bật sẵn để tiết kiệm pin) không còn làm đứng yên hẳn —
  // chỉ chậm còn một nửa. Đứng yên khi người dùng tắt "Hiệu ứng động" hoặc bật Giảm chuyển động của CHÍNH web.
  const chay = hieuUngDong && !giamClass;
  return <>{bangChon}<NenMuaCanvas mua={mua as Mua} toi={toi} chay={chay} tocDo={giamHdh ? 0.5 : 1} /></>;
}
