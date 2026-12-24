'use client';
/**
 * Lớp mùa của giao diện mới (23/12/2026): hạt rơi trước nội dung, tuyết đọng trên ô nhập và thẻ (quét được, gom thành quả cầu),
 * để yên lâu thì mọc thành gò (dieuKhien.ts, tuyetDong.ts), tuyết rơi bằng hoạt ảnh trình duyệt (tuyetRoi.ts), và phần lễ
 * (xe tuần lộc, pháo hoa). CuongMini chơi tuyết ở CuongMiniDong.tsx. Mọi thứ `pointer-events: none`, trừ CuongMini và hai nút nhỏ của nó.
 * Chỉ nạp khi ChuDeMuaHost thấy cần (lib/chuDeMua/logic.ts › lopMuaCanDung). Không hiện ở màn tập trung (MAN_YEN).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicStore } from '@/store/musicStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { useMucHieuUng } from '@/lib/chuDeMua/useChuDeMua';
import { KHOA_BAC, bacBanDau, type Bac } from '@/lib/chuDeMua/mucHieuUng';
import { batAmMua, type AmMua } from './amMua';
import { muonSan, traSan } from '@/components/cuongmini/dieuKhienRobot';
import { khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { daChonMuc, doMay, docMuc, ngheMuc } from '@/components/cuongmini/mucMay';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import CuongMiniDong from './CuongMiniDong';
import TroTrenNut from './TroTrenNut';
import { XeTuanLoc } from './hinhNoel';
import { chayTuyetDong, type ChoDung } from './dieuKhien';
import { chayCanvasMua } from './canvasMua';
import { taoBongCuon, type BongCuon } from './bongCuon';
import { chayLopRoi, chayRoiTho, veLopRoi } from './tuyetRoi';
import s from './muaV2.module.css';

const KHOA_AM = 'chuDeMua.am';
const docAm = () => { try { return localStorage.getItem(KHOA_AM) === '1'; } catch { return false; } };

const docBac = () => { try { return sessionStorage.getItem(KHOA_BAC); } catch { return null; } };

/** Tuyết rơi, vẽ ở luồng phụ. Đang cuộn hoặc ẩn tab thì nghỉ hẳn: trình duyệt chỉ còn trượt lớp có sẵn. */
function TuyetRoi({ toi, cham }: { toi: boolean; cham: number }) {
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = goc.current; if (!g) return undefined; const cv = document.createElement('canvas'); g.appendChild(cv); let hen: ReturnType<typeof setTimeout> | undefined, cuon: ReturnType<typeof setTimeout> | undefined, dang = false; let huy = () => undefined as void;
    let bong: BongCuon | null = null;
    /* Lúc cuộn: trao từng bông cho mẩu nhỏ của nó rồi mới giấu tấm vẽ kín màn; ngừng cuộn thì luồng vẽ nhận lại đúng chỗ, vẽ xong mới giấu các mẩu. Chi tiết ở bongCuon.ts. */
    const tho = chayRoiTho(cv, window.innerWidth, window.innerHeight, toi, cham, (t) => {
      if (t.hinh) { bong?.huy(); bong = taoBongCuon(g, t.hinh, window.innerHeight, toi, cham); }
      if (t.cho && dang && bong) { bong.hien(t.cho); cv.style.visibility = 'hidden'; }
      if (t.san && !dang) requestAnimationFrame(() => { if (dang) return; cv.style.visibility = ''; requestAnimationFrame(() => { if (!dang) bong?.an(); }); });
    }); let anim: (() => void) | null = null;
    const dungCu = () => { anim?.(); veLopRoi(cv, window.innerWidth, window.innerHeight, 1, toi); anim = chayLopRoi(cv, window.innerHeight, 1, cham); }; if (tho) cv.style.cssText = 'left:0;width:100%;height:100%;will-change:auto'; else dungCu();
    const nghi = (v: boolean) => { if (tho) tho.nghi(v); else for (const a of cv.getAnimations()) { if (v) a.pause(); else a.play(); } };
    const khiCuon = () => { if (!dang) { dang = true; if (tho) tho.trao(); else nghi(true); g.parentElement?.setAttribute('data-cuon', ''); } clearTimeout(cuon); cuon = setTimeout(() => { dang = false; g.parentElement?.removeAttribute('data-cuon'); if (tho && bong) tho.nhan(bong.daRoi()); else nghi(false); if (document.visibilityState === 'hidden') nghi(true); }, 220); };
    const khiAn = () => nghi(document.visibilityState === 'hidden'); const khiCo = () => { clearTimeout(hen); hen = setTimeout(() => { if (tho) tho.co(window.innerWidth, window.innerHeight); else dungCu(); }, 220); };
    const C = { passive: true, capture: true } as const; window.addEventListener('scroll', khiCuon, C); window.addEventListener('resize', khiCo); document.addEventListener('visibilitychange', khiAn);
    huy = () => { clearTimeout(hen); clearTimeout(cuon); window.removeEventListener('scroll', khiCuon, C); window.removeEventListener('resize', khiCo); document.removeEventListener('visibilitychange', khiAn); tho?.huy(); bong?.huy(); anim?.(); cv.remove(); }; return huy;
  }, [toi, cham]);
  return <div ref={goc} className={s.roi} aria-hidden="true" />;
}
function CanvasMua(o: { mua: Mua; toi: boolean; phaoHoa: boolean; it: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), { mua, toi, phaoHoa, it } = o;
  useEffect(() => (cv.current ? chayCanvasMua(cv.current, { mua, toi, phaoHoa, it }) : undefined), [mua, toi, phaoHoa, it]);
  return <canvas ref={cv} className={s.canvas} aria-hidden="true" />;
}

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
  const en = useTranslation().locale !== 'vi';
  const [thanh, setThanh] = useState(0);
  const [xe, setXe] = useState(0);
  const [cho, setCho] = useState<ChoDung | null>(null); // chỗ CuongMini đứng
  /** Trang đang có nút trợ lý nổi: con trên nút tự diễn trò, không thêm một CuongMini thứ hai. */
  const coNut = useGiaSuBaiStore((x) => x.robotSan);
  /** Người dùng đã ẩn CuongMini thì cũng không cho con chơi tuyết hiện ở chỗ khác. */
  const anRobot = usePreferencesStore((x) => x.hienTroLy) === false;
  const muaVe: Mua = le === 'namMoi' ? 'dong' : mua;

  const duong = usePathname() || '/', duongRef = useRef(duong), may = useRef<AmMua | null>(null);
  useEffect(() => { duongRef.current = duong; }, [duong]);
  const { muc } = useMucHieuUng(), [bac0, setBac] = useState<Bac>(() => daChonMuc() === 'du' ? 0 : bacBanDau(navigator.hardwareConcurrency, (navigator as { deviceMemory?: number }).deviceMemory, muc, docBac()));
  const haThem = useCallback((n: number) => daChonMuc() === 'du' ? undefined : setBac((b) => { const m = Math.min(3, b + n) as Bac; try { sessionStorage.setItem(KHOA_BAC, String(m)); } catch { /* chế độ riêng tư */ } return m; }), []);
  /* Máy tự hạ xuống mức nhẹ giữa lúc cuộn: tuyết rơi tắt ngay bằng CSS (data-muc-may), còn việc dựng lại thì đợi trang ngừng. */
  const mucMay = useSyncExternalStore(ngheMuc, docMuc, () => 'du' as const), [nhe, setNhe] = useState(() => docMuc() === 'nhe'), chuNhe = useRef({});
  useEffect(() => { doMay(); }, []);
  useEffect(() => { khiNgungCuon(chuNhe.current, () => setNhe(mucMay === 'nhe')); }, [mucMay]);
  const dong = muaVe === 'dong', bac = nhe ? 3 : bac0, tinh = giam || dungYen || bac >= 3;
  useEffect(() => {
    if (!dong) return;
    return chayTuyetDong({ le, toi, tinh, duongDan: () => duongRef.current, coNut: () => useGiaSuBaiStore.getState().robotSan || usePreferencesStore.getState().hienTroLy === false, nhacPhat: () => useMusicStore.getState().isPlaying, am: () => may.current, baoBien: setThanh, baoCho: setCho, baoBac: haThem });
  }, [dong, le, toi, tinh, haThem]);

  /* Xe tuần lộc: lần đầu sau chừng hai mươi giây, rồi mỗi phút rưỡi. Xe mượn sân khấu của robot nên không bao giờ bay lúc robot đang diễn: hai thứ cùng cử động
     thì mỗi lần robot đổi hình kéo theo cả chùm khung thừa (đo 24/12/2026). Đang bay thì robot chỉ chớp mắt. */
  const sanXe = useRef({});
  useEffect(() => {
    if (le !== 'noel' || tinh || bac >= 1) return;
    const chu = sanXe.current; let h: ReturnType<typeof setTimeout>; const bay = () => { if (document.visibilityState !== 'hidden' && muonSan(chu)) { setXe(Date.now()); h = setTimeout(bay, 80_000 + Math.random() * 40_000); } else h = setTimeout(bay, 2500); };
    h = setTimeout(bay, 20_000); return () => { clearTimeout(h); traSan(chu); };
  }, [le, tinh, bac]);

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

  const datTieng = useNutNoiStore((x) => x.datTieng), doiAmRef = useRef(doiAm); doiAmRef.current = doiAm;
  useEffect(() => { if (!dong) return undefined; datTieng({ bat: am, doi: () => doiAmRef.current() }); return () => datTieng(null); }, [dong, am, datTieng]);

  const cheDo = dungYen ? 'yen' : giam || bac >= 2 ? 'cham' : 'chay', roi = !dungYen && bac < 2;
  return <>{dong && coNut && !tinh && bac < 2 && mucMay === 'du' && <TroTrenNut duong={duong} />}{dong && !coNut && !anRobot && <CuongMiniDong cho={cho} en={en} yen={tinh || bac >= 2} />}{createPortal(
    <div className={s.goc} data-lop-mua={muaVe} data-le={le ?? ''} data-che-do={cheDo} style={{ '--thanh': `${thanh}px` } as React.CSSProperties}>
      {dong && roi && <TuyetRoi toi={toi} cham={giam ? 2 : 1} />}
      {roi && (!dong || (le === 'namMoi' && !giam)) && <CanvasMua mua={muaVe} toi={toi} phaoHoa={le === 'namMoi'} it={giam || bac >= 1} />}
            {xe > 0 && <div key={xe} className={s.xe} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) { setXe(0); traSan(sanXe.current); } }}><div className={s.xeHinh}><XeTuanLoc /></div></div>}
    </div>, document.body)}</>;
}
