'use client';
/**
 * LỚP VẼ MỚI của CuongMiniRobot. Tệp này (và cả máy diễn) chỉ được tải khi cờ bật (gan/co.ts). Nó chỉ thay phần hình: chạm, kéo, né nút, giác quan, nhịp rảnh, thuộc tính
 * data-*, nhãn đọc màn hình vẫn do CuongMiniRobot giữ.
 * Nút nổi không được chớp hình (FloatingAIAssistant.tsx dặn): lớp cũ đứng nguyên cho tới khi lớp mới vẽ xong khung đầu; việc nào chưa có bản mới thì lớp cũ hiện lại, lớp mới ẩn chứ không gỡ.
 */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { The } from '../dang';
import { CAM_DO, DoCo, DoDau, NGU_DO, type CamDo, type DoRobot } from '../doDoi';
import type { Liec } from '../dieuKhienRobot';
import { DienVien, type PhuKien } from '../dien/DienVien';
import { doTuAm, type MotTieng } from '../dien/tieng';
import { treCua, type TenTieng } from '../tieng/boTieng';
import { ganTiengRobot, keuTieng, ngheTieng } from '../tieng/cauTieng';
import { DAU, doiDich, xongDien, type Dien, type Mood, type TrangDien } from './anhXa';

/** Nói khi chưa có tiếng thật (chữ đang chảy về): miệng nhép theo nhịp câu, có chỗ nghỉ. */
const nhepGia = () => { const t = performance.now() / 1000; return t % 2.7 > 2.15 ? 0 : Math.abs(Math.sin(t * 8.1)) * (0.5 + 0.4 * Math.sin(t * 2.9)); };
const LIEC: Record<Liec, [number, number, number]> = { trai: [-7, 1.5, -1.5], phai: [7, 1.5, 1.5], xuong: [-2, 6, 1], tho: [0, 0, 1] };

export interface ThanMoiProps { u: string; dich: Dien | 'cu'; mood: Mood; size: number; mac: DoRobot | null; liec: Liec | null; chop: boolean; /** chuyện này được kêu */ coTieng: boolean; /** con chính của trang: miệng nhép theo mọi tiếng đang phát */ chinh: boolean; /** lớp cũ có đang phải hiện không */ hienCu: (co: boolean) => void; nhinRef: React.MutableRefObject<((x: number, y: number, nghieng?: number) => void) | null> }
export const ThanMoi = memo(function ThanMoi({ u, dich, mood, size, mac, liec, chop, coTieng, chinh, hienCu, nhinRef }: ThanMoiProps) {
  const [tt, datTt] = useState<TrangDien>(DAU); const [san, datSan] = useState(false); const moodRef = useRef(mood); moodRef.current = mood;
  useLayoutEffect(() => { datTt((t) => doiDich(t, dich, moodRef.current, performance.now())); }, [dich]);
  const dang = tt.dang; const cu = dang === 'cu'; useLayoutEffect(() => { hienCu(!san || cu); }, [san, cu, hienCu]);
  useEffect(() => { nhinRef.current?.(...(liec ? LIEC[liec] : ([0, 0, 0] as [number, number, number]))); }, [liec, nhinRef]);
  /* Tiếng: động tác chỉ báo "tới lúc rồi", kêu hay im, giọng nào, to nhỏ ra sao là việc của tieng/phatTieng.ts. */
  const miengRef = useRef<((m: MotTieng, tre: number) => void) | null>(null); const henT = useRef(0); const onTieng = useMemo(() => (ten: string, _c: number, tre: number) => { window.clearTimeout(henT.current); henT.current = window.setTimeout(() => keuTieng(ten as TenTieng), Math.max(0, tre - treCua(ten as TenTieng)) * 1000); }, []); useEffect(() => () => window.clearTimeout(henT.current), []);
  useEffect(() => { if (!chinh) return undefined; ganTiengRobot(); return ngheTieng((t) => { const { data, nhip } = t.mau(); miengRef.current?.(doTuAm(data, nhip), t.tre); }); }, [chinh]);
  /* Đồ theo mùa: vẫn là bản vẽ của doDoi.tsx, dựng ẩn một lần rồi chép vào cây của máy diễn. */
  const ranh = !cu && dang.dongTac === null; const ngu = !cu && dang.dongTac === 'ngu'; const cam: CamDo | undefined = (mac && (ranh ? CAM_DO[mac] : ngu ? NGU_DO[mac]?.cam : undefined)) || undefined; const phu = ngu && mac ? NGU_DO[mac]?.phu : undefined; const the = useMemo<Partial<The> | undefined>(() => (ranh ? cam?.the : undefined), [ranh, cam]);
  const kho = useRef<SVGSVGElement>(null); const [pk, datPk] = useState<PhuKien | null>(null);
  useLayoutEffect(() => { const s = kho.current; if (!s) { datPk(null); return; } const lay = (k: string) => s.querySelector(`[data-l="${k}"]`)?.innerHTML ?? ''; datPk([{ o: 'do', html: lay('dau') }, { o: 'than', html: lay('co') }, { o: 'phu', html: lay('phu') }, ...(cam ? [{ o: cam.neo, html: lay('cam') }] : [])]); }, [mac, cam, phu]);
  const xong = useMemo(() => () => datTt((t) => xongDien(t, performance.now())), []); const veXong = useMemo(() => () => datSan(true), []);
  return <>
    {mac && <svg ref={kho} aria-hidden style={{ display: 'none' }}><g data-l="dau"><DoDau d={mac} u={`${u}m`} lung={false} /></g><g data-l="co"><DoCo d={mac} lung={false} tayCo={!!cam} /></g><g data-l="phu">{phu}</g><g data-l="cam">{/* ngủ thì tay đặt trên chân: ngả quạt ra ngoài cho khỏi che mặt */ ngu ? <g transform="rotate(38)">{cam?.ve}</g> : cam?.ve}</g></svg>}
    <span style={{ position: 'absolute', inset: 0, visibility: san && !cu ? undefined : 'hidden' }}>
      <DienVien trong size={size} dongTac={cu ? null : dang.dongTac} net={cu ? null : dang.net ?? null} the={the} phuKien={mac ? pk : null} chop={chop && !cu} tieng={!cu && dang.dongTac === 'noi' ? nhepGia : undefined} coTieng={coTieng} onTieng={onTieng} xong={xong} veXong={veXong} nhinRef={nhinRef} miengRef={miengRef} />
    </span>
  </>;
});
