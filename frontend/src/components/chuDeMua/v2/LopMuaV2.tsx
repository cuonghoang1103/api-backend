'use client';
/**
 * Lớp mùa của giao diện mới (23/12/2026): hạt rơi trước nội dung, tuyết đọng trên ô nhập và thẻ (quét được, gom thành quả cầu),
 * tuyết phủ khi treo tab (dieuKhien.ts, tuyetDong.ts, phuKinh.ts), sương góc màn, và phần lễ
 * (dây đèn, gấu tuyết pixel, xe tuần lộc, pháo hoa). Mọi thứ `pointer-events: none`, trừ gấu và hai nút nhỏ của nó.
 * Chỉ nạp khi ChuDeMuaHost thấy cần (lib/chuDeMua/logic.ts › lopMuaCanDung). Không hiện ở màn tập trung (MAN_YEN).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicStore } from '@/store/musicStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { datHieuUngDong } from '@/lib/chuDeMua/useChuDeMua';
import { batAmMua, type AmMua } from './amMua';
import { GauTuyet, XeTuanLoc } from './hinhNoel';
import { chayLopMua } from './dieuKhien';
import s from './muaV2.module.css';

const KHOA_AM = 'chuDeMua.am';
const docAm = () => { try { return localStorage.getItem(KHOA_AM) === '1'; } catch { return false; } };
const CHU = {
  vi: { gau: 'Gấu tuyết: âm thanh và ẩn hiệu ứng', bat: 'Bật tiếng gió tuyết', tat: 'Tắt tiếng gió tuyết', an: 'Ẩn hiệu ứng mùa', nhac: 'Di chuột để lau tuyết, bấm phím bất kỳ để dọn hết', cham: 'Chạm vào màn hình để dọn tuyết', daAn: 'Bật lại ở Cài đặt → Giao diện → Hiệu ứng động' },
  en: { gau: 'Snow bear: sound and hide effects', bat: 'Turn on the winter sound', tat: 'Turn off the winter sound', an: 'Hide seasonal effects', nhac: 'Move the mouse to wipe the snow, press any key to clear it', cham: 'Tap the screen to clear the snow', daAn: 'Turn it back on in Settings → Appearance' },
};

/** Có video hoặc âm thanh nào trên trang đang phát tiếng không (bắt mọi thẻ media, kể cả thêm sau). */
function useMediaDangPhat(): boolean {
  const [co, setCo] = useState(false);
  useEffect(() => {
    const ds = new Set<HTMLMediaElement>();
    const f = (e: Event) => { const m = e.target as HTMLMediaElement; if (!(m instanceof HTMLMediaElement)) return; if (!m.paused && !m.ended && !m.muted && m.volume > 0) ds.add(m); else ds.delete(m); for (const x of ds) if (x.paused || !x.isConnected) ds.delete(x); setCo(ds.size > 0); };
    const loai = ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied'];
    loai.forEach((l) => document.addEventListener(l, f, true));
    return () => loai.forEach((l) => document.removeEventListener(l, f, true));
  }, []);
  return co;
}

export default function LopMuaV2({ mua, le, toi, giam, dungYen }: { mua: Mua; le: Le | null; toi: boolean; /** hệ điều hành giảm chuyển động */ giam: boolean; /** công tắc của web */ dungYen: boolean }) {
  const cv = useRef<HTMLCanvasElement | null>(null);
  const en = useTranslation().locale !== 'vi';
  const t = CHU[en ? 'en' : 'vi'];
  const [day, setDay] = useState(0); // chừa thanh cố định ở đáy
  const [thanh, setThanh] = useState(0);
  const [xe, setXe] = useState(0);
  const [moNut, setMoNut] = useState(false);
  const [phu, setPhu] = useState(false); // đang phủ dày: hiện lời nhắc cách dọn
  const [xuong, setXuong] = useState(false); // điện thoại: cuộn xuống thì gấu lánh đi, không che nút của trang
  const muaVe: Mua = le === 'namMoi' ? 'dong' : mua;

  const duong = usePathname() || '/', duongRef = useRef(duong), may = useRef<AmMua | null>(null);
  // Trang chọn môn: cột lọc ở góc trái, robot ở góc phải, thẻ môn kín giữa. Gấu đứng ở hàng tiêu đề khi trang còn ở đầu, cuộn thì lánh đi.
  const thi = duong === '/exam'; const [dinh, setDinh] = useState(true);
  useEffect(() => { if (!thi) return; const f = () => setDinh(window.scrollY < 40); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, [thi]);
  useEffect(() => { duongRef.current = duong; }, [duong]);
  useEffect(() => {
    if (!cv.current) return;
    return chayLopMua(cv.current, {
      mua: muaVe, le, toi, giam, dungYen, duongDan: () => duongRef.current, nhacPhat: () => useMusicStore.getState().isPlaying, am: () => may.current,
      baoBien: (tren, duoi) => { setThanh(tren); setDay(duoi); }, baoCuon: setXuong, baoPhu: setPhu,
    });
  }, [muaVe, le, toi, giam, dungYen]);

  // Xe tuần lộc: lần đầu sau 6 giây, rồi mỗi 50–80 giây.
  useEffect(() => {
    if (le !== 'noel' || dungYen || giam) return;
    let h: ReturnType<typeof setTimeout>; const bay = () => { if (document.visibilityState !== 'hidden') setXe((n) => n + 1); h = setTimeout(bay, 50_000 + Math.random() * 30_000); };
    h = setTimeout(bay, 6000); return () => clearTimeout(h);
  }, [le, dungYen, giam]);

  // Âm thanh: mặc định tắt; nhớ lựa chọn; trình duyệt đòi một lần chạm trước khi phát.
  const [am, setAm] = useState(false);
  const nhacChay = useMusicStore((m) => m.isPlaying), media = useMediaDangPhat();
  const [an, setAn] = useState(false);
  useEffect(() => { setAm(docAm()); const f = () => setAn(document.visibilityState === 'hidden'); f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const im = nhacChay || media || an;
  const mo = useCallback(() => { if (!may.current) may.current = batAmMua(le === 'noel' || le === 'namMoi'); }, [le]);
  useEffect(() => {
    if (!am || muaVe !== 'dong') { may.current?.dung(); may.current = null; return; }
    if (may.current) { may.current.tam(im); return; }
    if (im) return;
    const f = () => mo(); window.addEventListener('pointerdown', f, { once: true }); window.addEventListener('keydown', f, { once: true });
    return () => { window.removeEventListener('pointerdown', f); window.removeEventListener('keydown', f); };
  }, [am, im, mo, muaVe]);
  useEffect(() => () => { may.current?.dung(); may.current = null; }, []);
  const doiAm = () => { const v = !am; try { localStorage.setItem(KHOA_AM, v ? '1' : '0'); } catch { /* chế độ riêng tư */ } if (v && !im) mo(); setAm(v); };

  const dong = muaVe === 'dong', cheDo = dungYen ? 'yen' : giam ? 'cham' : 'chay';
  return createPortal(
    <div className={s.goc} data-lop-mua={muaVe} data-le={le ?? ''} data-che-do={cheDo} style={{ '--thanh': `${thanh}px`, '--day': `${day}px` } as React.CSSProperties}>
      {dong && <div className={s.suong} aria-hidden="true"><i /><i /></div>}
      <canvas ref={cv} className={s.canvas} aria-hidden="true" />
      {phu && <p className={s.nhac} aria-hidden="true">{window.matchMedia('(hover: none)').matches ? t.cham : t.nhac}</p>}
      {le === 'noel' && [0, 1, 2, 3].map((k) => <div key={k} className={s.den} data-sang={k || undefined} aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <i key={i} />)}</div>)}
      {xe > 0 && <div key={xe} className={s.xe} aria-hidden="true"><XeTuanLoc className={s.xeHinh} /></div>}
      {dong && (
        <div className={s.gau} data-phai={duong.startsWith('/chat') || undefined} data-cao={duong === '/feed' || undefined} data-thi={thi || undefined} data-dinh={dinh || undefined} data-xuong={(xuong && !thi && !moNut) || undefined}>
          <div className={s.nut} data-mo={moNut || undefined}>
            <button type="button" onClick={doiAm} aria-pressed={am} aria-label={am ? t.tat : t.bat} title={am ? t.tat : t.bat}>{am ? <Volume2 size={15} aria-hidden /> : <VolumeX size={15} aria-hidden />}</button>
            <button type="button" onClick={() => datHieuUngDong(false)} aria-label={t.an} title={`${t.an}. ${t.daAn}`}><X size={15} aria-hidden /></button>
          </div>
          <button type="button" className={s.gauNut} onClick={() => setMoNut((v) => !v)} aria-expanded={moNut} aria-label={t.gau}><GauTuyet noel={le === 'noel'} className={s.gauHinh} /></button>
        </div>
      )}
    </div>, document.body);
}
