'use client';
/**
 * Lớp mùa của giao diện mới (23/12/2026): hạt rơi trước nội dung, tuyết đọng trên ô nhập và thẻ (quét được, gom thành quả cầu),
 * để yên lâu thì mọc thành gò (dieuKhien.ts, tuyetDong.ts), tuyết rơi bằng hoạt ảnh trình duyệt (tuyetRoi.ts), và phần lễ
 * (xe tuần lộc, pháo hoa). CuongMini chơi tuyết ở CuongMiniDong.tsx. Mọi thứ `pointer-events: none`, trừ CuongMini và hai nút nhỏ của nó.
 * Chỉ nạp khi ChuDeMuaHost thấy cần (lib/chuDeMua/logic.ts › lopMuaCanDung). Không hiện ở màn tập trung (MAN_YEN).
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { useTranslation } from '@/context/LocaleContext';
import { useMusicStore } from '@/store/musicStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { CAU_CHUC } from '@/lib/chuDeMua/leHoi';
import { useMucHieuUng } from '@/lib/chuDeMua/useChuDeMua';
import { KHOA_BAC, bacBanDau, type Bac } from '@/lib/chuDeMua/mucHieuUng';
import { batAmMua, type AmMua } from './amMua';
import { docMuc, ngheMuc } from '@/components/cuongmini/mucMay';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import CuongMiniDong from './CuongMiniDong';
import TroTrenNut from './TroTrenNut';
import BayNgang from './BayNgang';
import PhongCanh from './PhongCanh';
import RoiBay from './RoiBay';
import { layBo } from './boLe';
import { chayTuyetDong, type ChoDung } from './dieuKhien';
import { KHONG_DONG } from './veDong';
import { chayCanvasMua } from './canvasMua';
import { chayLopRoi, veLopRoi } from './tuyetRoi';
import s from './muaV2.module.css';

const KHOA_AM = 'chuDeMua.am';
const docAm = () => { try { return localStorage.getItem(KHOA_AM) === '1'; } catch { return false; } };

const docBac = () => { try { return sessionStorage.getItem(KHOA_BAC); } catch { return null; } };

/** Tuyết rơi: hai canvas vẽ một lần rồi trôi bằng hoạt ảnh của trình duyệt. */
function TuyetRoi({ toi, lop, cham }: { toi: boolean; lop: 1 | 2; cham: number }) {
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ds = [...(goc.current?.querySelectorAll('canvas') ?? [])]; let huy: Array<() => void> = [], hen: ReturnType<typeof setTimeout> | undefined;
    const dung = () => { huy.forEach((f) => f()); const w = window.innerWidth, h = window.innerHeight; huy = ds.map((c, i) => { const k = lop === 1 ? 1 : i; veLopRoi(c, w, h, k, toi); return chayLopRoi(c, h, k, cham); }); };
    const khiCo = () => { clearTimeout(hen); hen = setTimeout(dung, 220); }; dung(); window.addEventListener('resize', khiCo); return () => { clearTimeout(hen); window.removeEventListener('resize', khiCo); huy.forEach((f) => f()); };
  }, [toi, lop, cham]);
  return <div ref={goc} className={s.roi} aria-hidden="true">{Array.from({ length: lop }, (_, i) => <canvas key={i} />)}</div>;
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
  const [cho, setCho] = useState<ChoDung | null>(null); // chỗ CuongMini đứng
  /** Trang đang có nút trợ lý nổi: con trên nút tự diễn trò, không thêm một CuongMini thứ hai. */
  const coNut = useGiaSuBaiStore((x) => x.robotSan);
  /** Người dùng đã ẩn CuongMini thì cũng không cho con chơi theo mùa hiện ở chỗ khác. */
  const anRobot = usePreferencesStore((x) => x.hienTroLy) === false;
  const muaVe: Mua = le === 'namMoi' ? 'dong' : mua, bo = useMemo(() => layBo(mua, le), [mua, le]);

  // Pháo hoa chỉ lúc vừa mở trang, mười sáu giây rồi dỡ canvas
  const [phao, setPhao] = useState(bo.canvas === 'phao'); useEffect(() => { if (!phao) return; const h = setTimeout(() => setPhao(false), 16_000); return () => clearTimeout(h); }, [phao]);
  const duong = usePathname() || '/', duongRef = useRef(duong), may = useRef<AmMua | null>(null);
  useEffect(() => { duongRef.current = duong; }, [duong]);
  const { muc } = useMucHieuUng(), [bac, setBac] = useState<Bac>(() => bacBanDau(navigator.hardwareConcurrency, (navigator as { deviceMemory?: number }).deviceMemory, muc, docBac()));
  const haThem = useCallback((n: number) => setBac((b) => { const m = Math.min(3, b + n) as Bac; try { sessionStorage.setItem(KHOA_BAC, String(m)); } catch { /* chế độ riêng tư */ } return m; }), []);
  const tuyet = bo.roi === 'tuyet', dong = bo.dong !== null, tinh = giam || dungYen || bac >= 3;
  useEffect(() => {
    return chayTuyetDong({ le, toi, tinh: tinh || !dong, vl: bo.dong === 'tuyet' ? null : bo.dong ?? KHONG_DONG, duongDan: () => duongRef.current, coNut: () => useGiaSuBaiStore.getState().robotSan || usePreferencesStore.getState().hienTroLy === false, nhacPhat: () => useMusicStore.getState().isPlaying, am: () => may.current, baoBien: setThanh, baoCho: setCho, baoBac: haThem });
  }, [dong, bo, le, toi, tinh, haThem]);

  // Âm thanh: mặc định tắt; nhớ lựa chọn; trình duyệt đòi một lần chạm trước khi phát.
  const [am, setAm] = useState(false);
  const nhacChay = useMusicStore((m) => m.isPlaying), media = useMediaDangPhat();
  const [an, setAn] = useState(false);
  useEffect(() => { setAm(docAm()); const f = () => setAn(document.visibilityState === 'hidden'); f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const im = nhacChay || media || an;
  const mo = useCallback(() => { if (!may.current) may.current = batAmMua(le === 'noel' || le === 'namMoi', tuyet); }, [le, tuyet]);
  useEffect(() => {
    if (!am || !dong) { may.current?.dung(); may.current = null; return; }
    if (may.current) { may.current.tam(im); return; }
    if (im) return;
    const f = () => mo(); window.addEventListener('pointerdown', f, { once: true }); window.addEventListener('keydown', f, { once: true });
    return () => { window.removeEventListener('pointerdown', f); window.removeEventListener('keydown', f); };
  }, [am, im, mo, dong]);
  useEffect(() => () => { may.current?.dung(); may.current = null; }, []);
  const mucMay = useSyncExternalStore(ngheMuc, docMuc, () => 'du' as const);
  const doiAm = () => { const v = !am; try { localStorage.setItem(KHOA_AM, v ? '1' : '0'); } catch { /* chế độ riêng tư */ } if (v && !im) mo(); setAm(v); };

  const datTieng = useNutNoiStore((x) => x.datTieng), doiAmRef = useRef(doiAm); doiAmRef.current = doiAm;
  useEffect(() => { if (!dong) return undefined; datTieng({ bat: am, doi: () => doiAmRef.current() }); return () => datTieng(null); }, [dong, am, datTieng]);

  const cheDo = dungYen ? 'yen' : giam || bac >= 2 ? 'cham' : 'chay', roi = !dungYen && bac < 2;
  return <>{(dong || bo.troNut.length > 0) && coNut && !tinh && bac < 2 && mucMay === 'du' && <TroTrenNut duong={duong} bo={bo} />}
    {!coNut && !anRobot && <CuongMiniDong key={le ?? mua} cho={cho} en={en} yen={tinh || bac >= 2} dsTro={bo.tro} cau={CAU_CHUC[le ?? mua] ?? []} />}
    {bo.phong && createPortal(<PhongCanh loai={bo.phong} toi={toi} duong={duong} />, document.body)}{createPortal(
    <div className={s.goc} data-lop-mua={muaVe} data-le={le ?? ''} data-che-do={cheDo} style={{ '--thanh': `${thanh}px` } as React.CSSProperties}>
      {tuyet && roi && <TuyetRoi toi={toi} lop={1 /* hai lớp trôi cùng lúc tốn gấp ba một lớp (đo 24/12/2026: 0,83% so với 0,28% luồng chính), nên gộp bông to vào một lớp */} cham={giam ? 2 : 1} />}
      {roi && bo.roi && bo.roi !== 'tuyet' && <RoiBay hinh={bo.roi} co={bo.coRoi} it={bac >= 1 || giam} cham={giam ? 2 : 1} len={bo.len} />}
      {phao && roi && !giam && bac < 1 && <CanvasMua mua={muaVe} toi={toi} phaoHoa it />}
      {bo.bay && !tinh && bac < 1 && <BayNgang loai={bo.bay} mat={thanh} />}
    </div>, document.body)}</>;
}
