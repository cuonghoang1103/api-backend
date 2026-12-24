'use client';
/**
 * Một dáng cũ (dang.ts) vẽ bằng máy mới: dùng cho mọi nơi tự giữ nhịp (`dang` + `khung` + `chuyen`), nhép miệng riêng (`net`), biểu tượng đứng yên, và cảnh quà Noel.
 * Đồ vật của cảnh vẫn là bản vẽ ở hinhRobot.tsx, chép vào đúng bàn tay của cây hình mới. Chỉ tải khi cờ bật.
 */
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Dang } from '../dang';
import { DoCo, DoDau, type CamDo, type DoRobot } from '../doDoi';
import { MatRobot, NAM, TaiNghe, VAT } from '../hinhRobot';
import { DienVien, type PhuKien } from '../dien/DienVien';
import type { ChoDeo } from '../dien/hinhDien';
import { tuDangCu } from '../dien/tuDangCu';

const LUOI = <path d="M-7 11 V15 M7 11 V15 M-15 16 H13 Q18 16 17.5 11" stroke="#8fa3d8" strokeWidth="4" strokeLinecap="round" fill="none" />;
export const DangMoi = memo(function DangMoi({ d, net = d, ms, mac, cam, size, u, vach, veXong }: { d: Dang; net?: Dang; ms: number; mac: DoRobot | null; cam?: CamDo; size: number; u: string; vach?: (dai: number) => number; veXong: () => void }) {
  const truoc = useRef<{ d: Dang; net: Dang } | null>(null);
  const truc = useMemo(() => { const c = truoc.current; truoc.current = { d, net }; return tuDangCu(d, net, c && c.d === d && c.net !== net ? Math.min(ms, 90) : ms); }, [d, net, ms]);
  /* Đồ của dáng: [chỗ đeo, vẽ trước bàn tay, hình]. Đồ giữa hai tay nằm trong nhóm thân nên xoay ngược lại phần thân nghiêng. */
  const lung = !!d.lung; const mu = d.khongMu ? null : mac; const { vat, luoi } = d; const r = cam || vat?.some((v) => v.neo === 'giua') ? d.r : 0; const xoan = net.mat === 'chong'; const ds = useMemo(() => {
    const o: Array<[ChoDeo, boolean, React.ReactNode]> = [];
    for (const v of vat ?? []) { if (v.ten === 'taiNghe') { o.push(['do', false, <TaiNghe key="tn" />]); continue; } const h = VAT[v.ten]; if (!h) continue; const x = v.x || v.y || v.r ? <g transform={`translate(${v.x ?? 0} ${v.y ?? 0}) rotate(${v.r ?? 0})`}>{h}</g> : h; if (v.neo === 'dat') o.push(['san', !!v.truoc, x]); else if (v.neo === 'giua') o.push(['giua', !!v.truoc, <g key="g" transform={`rotate(${-r})`}>{x}</g>]); else { o.push([v.neo, !!v.truoc, x]); if (NAM[v.ten]) o.push([v.neo, true, NAM[v.ten]]); } }
    if (cam) o.push(cam.neo === 'P' ? ['P', false, cam.ve] : ['giua', false, <g key="c" transform={`rotate(${-r})`}>{cam.ve}</g>]); if (luoi) o.push(['chanT', false, LUOI], ['chanP', false, LUOI]); if (xoan) o.push(['nhin', false, <MatRobot key="x" k="chong" />]);
    if (mu) { o.push(['do', false, <DoDau key="d" d={mu} u={`${u}m`} lung={lung} />]); o.push(['than', false, <DoCo key="k" d={mu} lung={lung} tayCo={!!cam} />]); } return o;
  }, [vat, luoi, r, cam, xoan, mu, lung, u]);
  const kho = useRef<SVGSVGElement>(null); const [pk, datPk] = useState<PhuKien | null>(null); const co = ds.length > 0;
  useLayoutEffect(() => { const s = kho.current; const moi = s ? ds.map(([o, truocTay], i) => ({ o, truoc: truocTay, html: s.children[i]?.innerHTML ?? '' })) : null; /* đồ không đổi thì để yên cây hình */ datPk((c) => (c && moi && c.length === moi.length && c.every((x, i) => x.o === moi[i].o && x.truoc === moi[i].truoc && x.html === moi[i].html) ? c : moi)); }, [ds]);
  /* Cảnh ném tuyết hỏi chỗ bàn tay ([data-k="hP"]) để biết quả cầu bay từ đâu. */ const k = size / 168;
  return <>{co && <svg ref={kho} aria-hidden style={{ display: 'none' }}>{ds.map(([o, t, h], i) => <g key={`${o}${t}${i}`}>{h}</g>)}</svg>}<i data-k="hP" style={{ position: 'absolute', left: d.tP[0] * k, top: d.tP[1] * k, width: 0, height: 0 }} />
    <DienVien trong size={size} truc={truc} vach={vach} phuKien={co ? pk : null} chop={false} veXong={veXong} /></>;
});
