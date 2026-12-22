'use client';
/**
 * Phần chạy toàn trang của tiếng nền: báo trạng thái cho các nút, tự nhỏ khi có giọng nói, thông báo hết giờ, và một thanh nhỏ ở góc
 * khi người học rời bài mà tiếng hoặc đồng hồ còn chạy (để luôn có chỗ tắt). Chỉ được tải khi có thứ đang chạy — xem ChoTiengNen.
 */
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones, X } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/context/LocaleContext';
import { chuKhongGian } from '@/lib/khongGian/chu';
import { dangChay } from '@/lib/khongGian/dongHo';
import { ngheHetGio, useKhongGian } from '@/lib/khongGian/kho';
import { theoDoiGiong } from '@/lib/khongGian/nhoKhiNoi';
import { useNhacHoc } from '@/lib/khongGian/nhacHoc';
import { useNapKhongGian } from '@/lib/khongGian/useNap';
import HopTiengNen from './HopTiengNen';
import { useSoDongHo } from './useSoDongHo';
import s from './tiengNen.module.css';

export default function ThanhTiengNen() {
  const { locale } = useTranslation(), t = chuKhongGian(locale), trang = usePathname(), trongCanh = !!trang?.startsWith('/music/khong-gian');
  const nhac = useNhacHoc((x) => x.phat), tiengBat = useKhongGian((x) => x.bat), bat = tiengBat || nhac, dh = useKhongGian((x) => dangChay(x.dh)), tatTieng = useKhongGian((x) => x.tatTieng), tat = () => { tatTieng(); useNhacHoc.getState().dung(); }, so = useSoDongHo();
  const [coNut, setCoNut] = useState(false), [mo, setMo] = useState(false), nut = useRef<HTMLButtonElement>(null), dong = useCallback(() => setMo(false), []);
  useNapKhongGian();
  useEffect(() => {
    const bao = () => { setCoNut(Number(document.documentElement.dataset.kgNut ?? 0) > 0); window.dispatchEvent(new CustomEvent('ct-kg:song', { detail: { bat, dh } })); };
    bao();
    window.addEventListener('ct-kg:hoi', bao);
    return () => window.removeEventListener('ct-kg:hoi', bao);
  }, [bat, dh]);
  useEffect(() => (bat ? theoDoiGiong() : undefined), [bat]);
  useEffect(() => (trongCanh ? undefined : ngheHetGio((k) => { toast.success(k.viec === 'tap' ? t.hetTap(k.phut, k.nghiPhut) : k.viec === 'nghi' ? t.hetNghi : t.hetDem, { id: 'kg-het-gio', duration: 12_000 }); })), [trongCanh, t]);
  if (trongCanh || coNut || (!bat && !dh && !mo)) return null;
  return (
    <div className={s.nho}>
      <button ref={nut} type="button" aria-expanded={mo} aria-haspopup="dialog" onClick={() => setMo((v) => !v)}><Headphones size={18} aria-hidden /><span>{dh ? so : t.bangNen}</span></button>
      {bat && <button type="button" aria-label={t.tat} title={t.tat} onClick={tat}><X size={18} aria-hidden /></button>}
      {mo && <HopTiengNen nut={nut.current} dong={dong} lang={locale} len />}
    </div>
  );
}
