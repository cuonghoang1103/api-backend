'use client';
/**
 * Lớp mùa của giao diện mới (23/12/2026): hạt rơi trước nội dung, tuyết đọng trên ô nhập và thẻ (quét được, gom thành quả cầu),
 * để yên lâu thì mọc thành gò (dieuKhien.ts, tuyetDong.ts), tuyết rơi bằng hoạt ảnh trình duyệt (tuyetRoi.ts), và phần lễ
 * (xe tuần lộc, pháo hoa). CuongMini chơi tuyết ở CuongMiniDong.tsx. Mọi thứ `pointer-events: none`, trừ CuongMini và hai nút nhỏ của nó.
 * Chỉ nạp khi ChuDeMuaHost thấy cần (lib/chuDeMua/logic.ts › lopMuaCanDung). Không hiện ở màn tập trung (MAN_YEN).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicStore } from '@/store/musicStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { batAmMua, type AmMua } from './amMua';
import { muonSan, traSan } from '@/components/cuongmini/dieuKhienRobot';
import { boCho, khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { doMay, docNac, ngheNac, type Nac } from '@/components/cuongmini/mucMay';
import { CUON_NAC } from '@/components/cuongmini/luatMuot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import CuongMiniDong from './CuongMiniDong';
import TroTrenNut from './TroTrenNut';
import { XeTuanLoc } from './hinhNoel';
import { chayTuyetDong, type ChoDung } from './dieuKhien';
import { taoBongCuon, type BongCuon } from './bongCuon';
import { chayLopRoi, chayRoiTho, veLopRoi } from './tuyetRoi';
import s from './muaV2.module.css';

/** Ông Noel thả quà cho CuongMini, chỉ ở trang chủ lúc Noel. */
const QuaNoel = dynamic(() => import('./qua/QuaNoel').catch(() => ({ default: () => null })), { ssr: false });
const KHOA_AM = 'chuDeMua.am';
const docAm = () => { try { return localStorage.getItem(KHOA_AM) === '1'; } catch { return false; } };


/** Tuyết rơi, vẽ ở luồng phụ. Đang cuộn hoặc ẩn tab thì nghỉ hẳn: trình duyệt chỉ còn trượt lớp có sẵn. */
function TuyetRoi({ toi, cham, nac }: { toi: boolean; cham: number; /** bộ điều tiết: bớt bông, thưa nhịp, đổi ngay không dựng lại */ nac: Nac }) {
  const goc = useRef<HTMLDivElement>(null), nacRef = useRef(nac), doiNac = useRef<(n: Nac) => void>(() => undefined); nacRef.current = nac;
  useEffect(() => { doiNac.current(nac); }, [nac]);
  useEffect(() => {
    const g = goc.current; if (!g) return undefined; const cv = document.createElement('canvas'); g.appendChild(cv); let hen: ReturnType<typeof setTimeout> | undefined, cuon: ReturnType<typeof setTimeout> | undefined, dang = false; let huy = () => undefined as void;
    let bong: BongCuon | null = null;
    /* Lúc cuộn: trao từng bông cho mẩu nhỏ của nó rồi mới giấu tấm vẽ kín màn; ngừng cuộn thì luồng vẽ nhận lại đúng chỗ, vẽ xong mới giấu các mẩu. Chi tiết ở bongCuon.ts. */
    const tho = chayRoiTho(cv, window.innerWidth, window.innerHeight, toi, cham, (t) => {
      if (t.hinh) { bong?.huy(); bong = taoBongCuon(g, t.hinh, window.innerHeight, toi, cham, CUON_NAC[nacRef.current]); }
      if (t.cho && dang && bong) { bong.hien(t.cho); cv.style.visibility = 'hidden'; }
      if (t.san && !dang) requestAnimationFrame(() => { if (dang) return; cv.style.visibility = ''; requestAnimationFrame(() => { if (!dang) bong?.an(); }); });
    }); let anim: (() => void) | null = null;
    const dungCu = () => { anim?.(); veLopRoi(cv, window.innerWidth, window.innerHeight, 1, toi); anim = chayLopRoi(cv, window.innerHeight, 1, cham); }; if (tho) cv.style.cssText = 'left:0;width:100%;height:100%;will-change:auto'; else dungCu();
    tho?.nac(nacRef.current); doiNac.current = (n) => tho?.nac(n);
    const nghi = (v: boolean) => { if (tho) tho.nghi(v); else for (const a of cv.getAnimations()) { if (v) a.pause(); else a.play(); } };
    const khiCuon = () => { if (!dang) { dang = true; if (tho) tho.trao(); else nghi(true); g.parentElement?.setAttribute('data-cuon', ''); } clearTimeout(cuon); cuon = setTimeout(() => { dang = false; g.parentElement?.removeAttribute('data-cuon'); if (tho && bong) tho.nhan(bong.daRoi()); else nghi(false); if (document.visibilityState === 'hidden') nghi(true); }, 220); };
    const khiAn = () => nghi(document.visibilityState === 'hidden'); const khiCo = () => { clearTimeout(hen); hen = setTimeout(() => { if (tho) tho.co(window.innerWidth, window.innerHeight); else dungCu(); }, 220); };
    const C = { passive: true, capture: true } as const; window.addEventListener('scroll', khiCuon, C); window.addEventListener('resize', khiCo); document.addEventListener('visibilitychange', khiAn);
    huy = () => { clearTimeout(hen); clearTimeout(cuon); window.removeEventListener('scroll', khiCuon, C); window.removeEventListener('resize', khiCo); document.removeEventListener('visibilitychange', khiAn); tho?.huy(); bong?.huy(); anim?.(); cv.remove(); }; return huy;
  }, [toi, cham]);
  return <div ref={goc} className={s.roi} aria-hidden="true" />;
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
  /** Cảnh Năm mới đã có CuongMini đứng trong đó. */
  const coSan = useNutNoiStore((x) => x.coSan || x.manDay > 0);
  /** Màn chào hay cuộc gọi gia sư đang che kín trang: hạt rơi nằm trên mọi thứ nên sẽ đè lên chữ của nó, nghỉ hẳn. */
  const nghi = useNutNoiStore((x) => x.manDay > 0);
  const muaVe: Mua = le === 'namMoi' ? 'dong' : mua;

  const duong = usePathname() || '/', duongRef = useRef(duong), may = useRef<AmMua | null>(null);
  useEffect(() => { duongRef.current = duong; }, [duong]);
  /* Bộ điều tiết đổi nấc giữa lúc cuộn thì đợi trang ngừng mới làm theo, trừ tuyết lúc cuộn đã thưa sẵn. Nấc 3: tuyết đọng nằm yên, vài bông vẫn rơi, xe và quà Noel vẫn có. */
  const nacMoi = useSyncExternalStore(ngheNac, docNac, () => 0 as Nac), [nac, setNac] = useState<Nac>(docNac), nhe = nac === 3, chuNhe = useRef({});
  useEffect(() => { doMay(); }, []);
  useEffect(() => { const c = chuNhe.current; khiNgungCuon(c, () => setNac(nacMoi)); return () => boCho(c); }, [nacMoi]);
  const dong = muaVe === 'dong', tinh = giam || dungYen;
  useEffect(() => {
    if (!dong) return;
    return chayTuyetDong({ le, toi, tinh: tinh || nhe, duongDan: () => duongRef.current, coNut: () => useGiaSuBaiStore.getState().robotSan || usePreferencesStore.getState().hienTroLy === false, nhacPhat: () => useMusicStore.getState().isPlaying, am: () => may.current, baoBien: setThanh, baoCho: setCho });
  }, [dong, le, toi, tinh, nhe]);

  /* Xe tuần lộc: lần đầu sau chừng hai mươi giây, rồi mỗi phút rưỡi. Xe mượn sân khấu của robot nên không bao giờ bay lúc robot đang diễn: hai thứ cùng cử động
     thì mỗi lần robot đổi hình kéo theo cả chùm khung thừa (đo 24/12/2026). Đang bay thì robot chỉ chớp mắt. */
  const sanXe = useRef({}), dangBay = useRef(false), dangGiu = useRef(false);
  /** Cảnh tặng quà kéo dài hơn chuyến bay: ai xong sau thì người đó trả sân khấu cho robot. */
  const giuSan = useCallback((v: boolean) => { dangGiu.current = v; if (v) muonSan(sanXe.current); else if (!dangBay.current) traSan(sanXe.current); }, []);
  useEffect(() => {
    if (le !== 'noel' || tinh) return;
    const chu = sanXe.current; let h: ReturnType<typeof setTimeout>; const bay = () => { if (document.visibilityState !== 'hidden' && muonSan(chu)) { dangBay.current = true; setXe(Date.now()); h = setTimeout(bay, 80_000 + Math.random() * 40_000); } else h = setTimeout(bay, 2500); };
    h = setTimeout(bay, 20_000); return () => { clearTimeout(h); dangBay.current = false; traSan(chu); };
  }, [le, tinh]);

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

  const cheDo = dungYen ? 'yen' : giam ? 'cham' : 'chay', roi = !dungYen && !nghi;
  return <>{le === 'noel' && duong === '/' && coNut && !nghi && <QuaNoel xe={xe} en={en} toi={toi} tinh={giam || dungYen} giu={giuSan} />}{dong && coNut && !coSan && !tinh && !nhe && <TroTrenNut duong={duong} />}{dong && !coNut && !coSan && !anRobot && <CuongMiniDong cho={cho} en={en} yen={tinh || nhe} />}{createPortal(
    <div className={s.goc} hidden={nghi} data-lop-mua={muaVe} data-le={le ?? ''} data-che-do={cheDo} style={{ '--thanh': `${thanh}px` } as React.CSSProperties}>
      {dong && roi && <TuyetRoi toi={toi} cham={giam ? 2 : 1} nac={nac} />}
            {xe > 0 && <div key={xe} className={s.xe} data-xe-noel="" aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) { setXe(0); dangBay.current = false; if (!dangGiu.current) traSan(sanXe.current); } }}><div className={s.xeHinh}><XeTuanLoc /></div></div>}
    </div>, document.body)}</>;
}
