'use client';

/**
 * CUONGMINI: linh vật của cả web. Một con, một bản vẽ, mọi trang dùng component này.
 *
 * Số liệu dáng và kịch bản ở dang.ts, bản vẽ ở hinhRobot.tsx, máy chuyển dáng ở RobotKhop.tsx, đồ đội ở doDoi.tsx, nhịp sống ở dieuKhienRobot.ts và giacQuan.ts.
 * NHẸ MÁY: đứng yên thì không có vòng lặp nào; chỉ lúc đổi dáng mới ghi vài thuộc tính, chừng 25 lần một giây. SVG nội tuyến, không ảnh, không Lottie.
 */
import { memo, useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';
import './cuongMiniRobot.css';
import { DANG, KICH_BAN, LAP, MUNG, TRANG_THAI, VUI, type Dang, type DangRobot, type Khung, type KieuMat, type ViecRobot } from './dang';
import { useRobot } from './dieuKhienRobot';
import { CAM_DO, NGU_DO, useDo, type DoRobot } from './doDoi';
import { RobotKhop } from './RobotKhop';

/**
 * thuong: bình thường · nghi: chờ chữ đầu, chống cằm · noi: chữ đang chảy về, viết vào vở · vui: vừa xong, gật đầu rồi vẫy · vay: chào · mung: ăn mừng ·
 * nghe: chú ý · ngu: lâu không ai hỏi · boiRoi: hỏi lỗi · lo: lỗi nặng · matMang: mất mạng · buon: hết lượt hỏi trong ngày, pin cạn trên ngực.
 */
export type CamXucCuongMini = 'thuong' | 'nghi' | 'noi' | 'vui' | 'vay' | 'mung' | 'nghe' | 'ngu' | 'boiRoi' | 'lo' | 'matMang' | 'buon';

const CHOC = new Set<ViecRobot>(['nhot', 'nhay', 'doi', 'chong']); const MO = new Set<KieuMat>(['nghi', 'mo', 'lim', 'ngac', 'lech']);
const VUI_YEN: Dang = { ...TRANG_THAI.thuong, mat: 'cuoi', mieng: 'cuoi' }; const LIEC = { trai: { lx: -7, ly: 1.5, hr: -1.5 }, phai: { lx: 7, ly: 1.5, hr: 1.5 }, xuong: { lx: -2, ly: 6, hr: 1 }, tho: { ly: 0, hy: 1.5, hr: 1 } } as const;
interface Nguon { khoa: string; ds: readonly Khung[]; /** lặp lại từ khung này */ tu?: number }
const nguonCua = (mood: CamXucCuongMini, v: ViecRobot | null): Nguon | null => {
  if (v) return { khoa: `v-${v}`, ds: KICH_BAN[v], tu: v === 'ngu' ? 1 : undefined };
  switch (mood) { case 'nghi': case 'noi': return { khoa: mood, ...LAP[mood] }; case 'vui': return { khoa: mood, ds: VUI }; case 'mung': return { khoa: mood, ds: MUNG }; case 'vay': return { khoa: mood, ds: KICH_BAN.vay }; case 'ngu': return { khoa: mood, ds: KICH_BAN.ngu, tu: 1 }; default: return null; }
};
/** Khung đứng lâu nhất: hình thay cho cả kịch bản khi máy đặt giảm chuyển động hoặc avatar đứng yên. */
const khungChinh = (ds: readonly Khung[]) => ds.reduce((a, b) => (b.giu > a.giu ? b : a)).d;
/** Đi hết kịch bản, từng khung một. Lặp thì tối đa chừng ba phút (ngủ quên), rồi đứng ở khung cuối. */
function useKichBan(n: Nguon | null, chay: boolean): { b: Khung | null; i: number } {
  const [tt, datTt] = useState({ khoa: '', i: 0, dem: 0 }); const i = n && tt.khoa === n.khoa ? tt.i : 0; const dem = n && tt.khoa === n.khoa ? tt.dem : 0; const b = n ? n.ds[Math.min(i, n.ds.length - 1)] : null;
  useEffect(() => {
    if (!n || !b || !chay) return undefined; const cuoi = i >= n.ds.length - 1; if (cuoi && (n.tu === undefined || dem > 180_000)) return undefined;
    const h = window.setTimeout(() => datTt({ khoa: n.khoa, i: cuoi ? n.tu ?? 0 : i + 1, dem: dem + b.ms + b.giu }), b.ms + b.giu); return () => window.clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n?.khoa, i, dem, chay]);
  return { b, i };
}
const ngheGiam = (f: () => void) => { const m = window.matchMedia?.('(prefers-reduced-motion: reduce)'); m?.addEventListener?.('change', f); return () => m?.removeEventListener?.('change', f); };
const layGiam = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');

export const CuongMiniRobot = memo(function CuongMiniRobot({ mood: mood0 = 'thuong', size = 64, hover = false, chopMat = true, className = '', title, tinh = false, choi, viecEp, dang, khung = 0, chuyen = 240, mu = false, do: doEp }: {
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
  /** Dáng theo số khung (dang.ts › DANG): nơi gọi giữ nhịp, robot tự chuyển mềm giữa hai khung trong `chuyen` ms. 0 = đổi ngay. */
  dang?: DangRobot;
  khung?: number;
  chuyen?: number;
  /** Đội mũ Noel khi trang không ở mùa nào có đồ riêng. */
  mu?: boolean;
  /** Ép một món đồ, hoặc `null` để không đội gì. Bỏ trống = theo mùa của trang. */
  do?: DoRobot | null;
}) {
  const theoTrang = useDo(doEp); const mac = theoTrang ?? (mu && doEp === undefined ? 'noel' : null); const giam = useSyncExternalStore(ngheGiam, layGiam, () => false);
  const u = `cmr${useId().replace(/:/g, '')}`; const yen = tinh || !!dang;
  const { ref, viec, nhay, liec, bam, su, phanXa, hien } = useRobot({ bat: !yen, choi: !yen && !viecEp && (choi ?? size >= 40), chopMat, ranh: mood0 === 'thuong' && !hover });
  const bamVao = viec && CHOC.has(viec) ? viec : null;
  const v = dang ? null : viecEp ?? su ?? (mood0 === 'thuong' ? bamVao ?? phanXa ?? (hover ? 'vay' : viec) : null);
  /** Đang diễn chuyện vừa xảy ra thì mặt mũi theo chuyện đó, không theo trạng thái trả lời. */
  const mood: CamXucCuongMini = su && !dang ? 'thuong' : mood0; const n = dang ? null : nguonCua(mood, v); const dungYen = tinh || giam;
  const { b, i } = useKichBan(dungYen ? null : n, hien); const dangNgu = !dang && (v === 'ngu' || (!v && mood === 'ngu'));
  const goc: Dang = dang ? DANG[dang][Math.min(khung, DANG[dang].length - 1)] : b ? b.d : n ? (tinh && (mood === 'vui' || mood === 'vay' || mood === 'mung') ? VUI_YEN : khungChinh(n.ds)) : TRANG_THAI[mood as keyof typeof TRANG_THAI] ?? TRANG_THAI.thuong;
  const ranh = !dang && !n && mood === 'thuong'; const cam = (mac && (ranh ? CAM_DO[mac] : dangNgu ? NGU_DO[mac]?.cam : undefined)) || undefined; const mat2 = ranh && liec ? LIEC[liec] : null;
  const d = useMemo<Dang>(() => (cam || mat2 ? { ...goc, ...cam?.the, ...mat2 } : goc), [goc, cam, mat2]);
  const ms = dang ? chuyen : ranh ? (liec ? 160 : 320) : b?.ms ?? 260; const nhamMat = nhay && MO.has(d.mat); const hien2 = useMemo<Dang>(() => (nhamMat ? { ...d, mat: 'nham' } : d), [d, nhamMat]);
  const dong = !dungYen && hien && (d.nguc === 'den' || d.nguc === 'song'); const [dem, datDem] = useState(0); useEffect(() => { if (!dong) return undefined; const h = window.setInterval(() => datDem((x) => x + 1), 380); return () => window.clearInterval(h); }, [dong]);
  return (
    <span ref={ref} className={`cmr ${className}`} data-mood={dang ? undefined : mood} data-viec={v ?? undefined} data-khung={n ? i : undefined} data-tinh={yen || undefined} data-mac={mac ?? undefined} style={{ width: size, height: Math.round(size * 0.98) }}
      onPointerDown={bam} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <RobotKhop d={d} net={hien2} ms={giam ? 0 : ms} u={u} mac={mac} tinh={tinh || (!!dang && chuyen === 0)} phu={dangNgu && mac ? NGU_DO[mac]?.phu : undefined} cam={cam} dem={dem} />
    </span>
  );
});

export default CuongMiniRobot;
