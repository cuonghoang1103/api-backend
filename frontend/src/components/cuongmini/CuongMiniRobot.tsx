'use client';

/**
 * CUONGMINI: linh vật của cả web. Một con, một bản vẽ, mọi trang dùng component này.
 *
 * Số liệu dáng và kịch bản ở dang.ts, bản vẽ ở hinhRobot.tsx, máy chuyển dáng ở RobotKhop.tsx, đồ đội ở doDoi.tsx, nhịp sống ở dieuKhienRobot.ts và giacQuan.ts.
 * NHẸ MÁY: đứng yên thì không có vòng lặp nào; chỉ lúc đổi dáng mới ghi vài thuộc tính, chừng 25 lần một giây. SVG nội tuyến, không ảnh, không Lottie.
 */
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import './cuongMiniRobot.css';
import { DANG, KICH_BAN, LAP, MUNG, TRANG_THAI, VUI, type Dang, type DangRobot, type KieuMat, type ViecRobot } from './dang';
import { datNhanNhin, useRobot } from './dieuKhienRobot';
import { CAM_DO, NGU_DO, useDo, type DoRobot } from './doDoi';
import { ChanLoi, useLopMoi } from './gan/lop';
import { chonDong, KHI_TRO } from './gan/khoDien';
import { TINH_HUONG, useTinhHuong, type TinhHuong } from './gan/tinhHuong';
import { khungChinh, layGiam, ngheGiam, toiVach, useKichBan, type Nguon } from './kichBan';
import type { TenDongTac } from './dien/kho';
import { RobotKhop } from './RobotKhop';

/**
 * thuong: bình thường · nghi: chờ chữ đầu, chống cằm · noi: chữ đang chảy về, viết vào vở · vui: vừa xong, gật đầu rồi vẫy · vay: chào · mung: ăn mừng ·
 * nghe: chú ý · ngu: lâu không ai hỏi · boiRoi: hỏi lỗi · lo: lỗi nặng · matMang: mất mạng · buon: hết lượt hỏi trong ngày, pin cạn trên ngực.
 */
export type CamXucCuongMini = 'thuong' | 'nghi' | 'noi' | 'vui' | 'vay' | 'mung' | 'nghe' | 'ngu' | 'boiRoi' | 'lo' | 'matMang' | 'buon';

const MO = new Set<KieuMat>(['nghi', 'mo', 'lim', 'ngac', 'lech']);
const VUI_YEN: Dang = { ...TRANG_THAI.thuong, mat: 'cuoi', mieng: 'cuoi' }; const LIEC = { trai: { lx: -7, ly: 1.5, hr: -1.5 }, phai: { lx: 7, ly: 1.5, hr: 1.5 }, xuong: { lx: -2, ly: 6, hr: 1 }, tho: { ly: 0, hy: 1.5, hr: 1 } } as const;
const nguonCua = (mood: CamXucCuongMini, v: ViecRobot | null): Nguon | null => {
  if (v) return { khoa: `v-${v}`, ds: KICH_BAN[v], tu: v === 'ngu' ? 1 : undefined };
  switch (mood) { case 'nghi': case 'noi': return { khoa: mood, ...LAP[mood] }; case 'vui': return { khoa: mood, ds: VUI }; case 'mung': return { khoa: mood, ds: MUNG }; case 'vay': return { khoa: mood, ds: KICH_BAN.vay }; case 'ngu': return { khoa: mood, ds: KICH_BAN.ngu, tu: 1 }; default: return null; }
};
export const CuongMiniRobot = memo(function CuongMiniRobot({ mood: mood0 = 'thuong', size = 64, hover = false, chopMat = true, className = '', title, tinh = false, choi, viecEp, dongTacEp, dang, khung = 0, chuyen = 240, net, mu = false, do: doEp }: {
  mood?: CamXucCuongMini;
  /** Bề ngang (px). Cao ≈ 0,98 × ngang. */
  size?: number;
  /** Con trỏ đang ở trên nút chứa robot: vẫy tay. */
  hover?: boolean;
  chopMat?: boolean;
  className?: string;
  /** Có thì ảnh có nghĩa (role=img); không thì trang trí (aria-hidden). */
  title?: string;
  /** Đứng yên hẳn: avatar của các lượt cũ. */
  tinh?: boolean;
  /** Tự làm việc nhỏ lúc rảnh, nhìn theo chuột, bấm vào thì nhột. Mặc định: con từ 40px. */
  choi?: boolean;
  /** Ép một việc (trang giới thiệu, ảnh mẫu). */
  viecEp?: ViecRobot;
  /** Ép một động tác của máy diễn mới; máy mới chưa có thì diễn `viecEp`. Con này nhép miệng theo tiếng đang phát. */
  dongTacEp?: TenDongTac;
  /** Dáng theo số khung (dang.ts › DANG): nơi gọi giữ nhịp, robot tự chuyển mềm giữa hai khung trong `chuyen` ms. 0 = đổi ngay. */
  dang?: DangRobot;
  khung?: number;
  chuyen?: number;
  /** Ép riêng mắt hoặc miệng, thân giữ nguyên dáng: miệng nhép theo tiếng đang phát, chớp mắt khi đang giữ dáng. Giữ nguyên đối tượng cũ khi không đổi gì (useMemo). */
  net?: Partial<Pick<Dang, 'mat' | 'mieng'>>;
  /** Đội mũ Noel khi trang không ở mùa nào có đồ riêng. */
  mu?: boolean;
  /** Ép một món đồ, hoặc `null` để không đội gì. Bỏ trống = theo mùa của trang. */
  do?: DoRobot | null;
}) {
  const theoTrang = useDo(doEp); const mac = theoTrang ?? (mu && doEp === undefined ? 'noel' : null); const giam = useSyncExternalStore(ngheGiam, layGiam, () => false);
  const u = `cmr${useId().replace(/:/g, '')}`; const yen = tinh || !!dang;
  const lop0 = useLopMoi(); /* biểu tượng nhỏ trong nút, trong dòng chữ: bản cũ */ const lop = size >= 28 ? lop0 : null; const chinh = !yen && !viecEp && (choi ?? size >= 40); const th = useTinhHuong(!!lop && chinh && mood0 === 'thuong');
  /* đưa chuột lên: mỗi lần một kiểu chào khác */ const dangTro = useMemo(() => (hover && lop && !viecEp ? chonDong('tro', KHI_TRO) : null), [hover, lop, viecEp]);
  const { ref, viec, tro, biBam, nhay, liec, bam, su, phanXa, hien } = useRobot({ bat: !yen, choi: chinh, chopMat, ranh: mood0 === 'thuong' && !hover && !th });
  const bamVao = biBam ? viec : null;
  const v = dang ? null : viecEp ?? su ?? (mood0 === 'thuong' ? bamVao ?? phanXa ?? (hover ? 'vay' : viec) : null);
  /** Đang diễn chuyện vừa xảy ra thì mặt mũi theo chuyện đó, không theo trạng thái trả lời. */
  const mood: CamXucCuongMini = su && !dang ? 'thuong' : mood0; const n = dang ? null : nguonCua(mood, v); const dungYen = tinh || giam;
  /* đích cho máy mới: chuyện của trang trước, rồi tới việc và cảm xúc như bản cũ */ const dich = useMemo(() => (!lop || tinh || dang || net ? null : th ? { dongTac: th.dongTac, net: (TINH_HUONG[th.ma] as TinhHuong).net } : dongTacEp ? { dongTac: dongTacEp } : tro && !v && mood === 'thuong' ? { dongTac: tro } : dangTro && v === 'vay' && !biBam && mood === 'thuong' ? { dongTac: dangTro } : lop.anhXa({ mood, viec: v, tuGiuNhip: !!dang || !!net })), [lop, tinh, th, mood, v, dang, net, dongTacEp, tro, dangTro, biBam]); const [canCu, datCanCu] = useState(true); const hienCu = useCallback((co: boolean) => datCanCu(co), []); /* nơi gọi tự giữ dáng, hoặc biểu tượng đứng yên: cũng máy mới, đứng đúng dáng cũ (gan/DangMoi.tsx) */ const truc = !!lop && !dich; const veCu = !lop || canCu; const nhinRef = useRef<((x: number, y: number, nghieng?: number) => void) | null>(null);
  useEffect(() => { const el = ref.current; if (!el || !dich) return undefined; datNhanNhin(el, (x, y) => nhinRef.current?.(x, y)); return () => datNhanNhin(el, null); }, [dich, ref]);
  useEffect(() => { if (!lop) datCanCu(true); }, [lop]); const xongTruc = useCallback(() => datCanCu(false), []);
  const { b, i } = useKichBan(dungYen || (!veCu && !!dich) ? null : n, hien); const dangNgu = !dang && (v === 'ngu' || (!v && mood === 'ngu'));
  const goc: Dang = dang ? DANG[dang][Math.min(khung, DANG[dang].length - 1)] : b ? b.d : n ? (tinh && (mood === 'vui' || mood === 'vay' || mood === 'mung') ? VUI_YEN : khungChinh(n.ds)) : TRANG_THAI[mood as keyof typeof TRANG_THAI] ?? TRANG_THAI.thuong;
  const ranh = !dang && !n && mood === 'thuong'; const cam = (mac && (ranh ? CAM_DO[mac] : dangNgu ? NGU_DO[mac]?.cam : undefined)) || undefined; const mat2 = ranh && liec ? LIEC[liec] : null;
  const d = useMemo<Dang>(() => (cam || mat2 ? { ...goc, ...cam?.the, ...mat2 } : goc), [goc, cam, mat2]);
  const ms = dang ? chuyen : ranh ? (liec ? 160 : 320) : b?.ms ?? 260; const nhamMat = nhay && MO.has(d.mat); const hien2 = useMemo<Dang>(() => (nhamMat || net ? { ...d, ...(nhamMat && { mat: 'nham' as const }), ...net } : d), [d, nhamMat, net]);
  const dong = !dungYen && hien && (d.nguc === 'den' || d.nguc === 'song'); const [dem, datDem] = useState(0); useEffect(() => { if (!dong) return undefined; let h = 0; const buoc = () => { h = window.setTimeout(() => { datDem((x) => x + 1); buoc(); }, toiVach(400)); }; buoc(); return () => window.clearTimeout(h); }, [dong]);
  return (
    <span ref={ref} className={`cmr ${className}`} data-mood={dang ? undefined : mood} data-viec={v ?? (tro ? `m:${tro}` : undefined)} data-khung={n ? i : undefined} data-tinh={yen || undefined} data-mac={mac ?? undefined} style={{ width: size, height: Math.round(size * 0.98) }}
      onPointerDown={bam} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {dich && lop && <ChanLoi><lop.ThanMoi key={size} u={u} dich={dich} mood={mood} size={size} mac={mac} liec={liec} chop={chopMat} coTieng={!!th && !th.im && !!(TINH_HUONG[th.ma] as TinhHuong).tieng} chinh={chinh || !!dongTacEp} hienCu={hienCu} nhinRef={nhinRef} /></ChanLoi>}
      {truc && lop && <ChanLoi><lop.DangMoi key={size} u={u} d={d} net={hien2} ms={giam || tinh ? 0 : ms} mac={mac} cam={cam} size={size} veXong={xongTruc} /></ChanLoi>}
      {veCu && <RobotKhop d={d} net={hien2} ms={giam ? 0 : ms} u={u} mac={mac} tinh={tinh || (!!dang && chuyen === 0)} phu={dangNgu && mac ? NGU_DO[mac]?.phu : undefined} cam={cam} dem={dem} nho={size < 100} />}
    </span>
  );
});

export default CuongMiniRobot;
