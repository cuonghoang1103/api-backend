/**
 * Thẻ "Màu" (J6): chỉnh màu nhiều lớp kiểu node-lite — danh sách lớp (bật/tắt, thứ tự, độ mạnh) + bánh xe lift/gamma/
 * gain/offset + đường cong master/R/G/B + hue-vs-sat + HSL theo dải + LUT + mặt nạ hình; so sánh trước/sau (chia đôi kéo
 * được / giữ xem gốc); khớp màu theo clip hoặc ảnh; kính đo WebGL. Mỗi thao tác = lệnh `lopMau` (kéo gộp một bước ⌘Z).
 */
import { useMemo, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { DAI_MAU, type DaiMau } from '../../shared/hieuUng';
import { bangCong, MAT_NA_MAC_DINH, MAU_LOP, type Banh, type Diem, type LopMau, type MatNaMau } from '../../shared/mauLop';
import { Icon } from '../Hinh';
import { Truot } from './BangHieuUng';
import { useKho } from './KhoLuoi';
import { KinhDoMau } from './KinhDoMau';
import { khopMau } from './khopMau';
import { soSanhMau, useSoSanhMau } from './xemMauLop';
import type { ThucHien } from './TrinhDung';

const BANH: Array<{ k: 'lift' | 'gamma' | 'gain' | 'offset'; ten: string }> = [
  { k: 'lift', ten: 'Lift (tối)' }, { k: 'gamma', ten: 'Gamma (giữa)' }, { k: 'gain', ten: 'Gain (sáng)' }, { k: 'offset', ten: 'Offset' },
];
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Bánh xe màu: góc = sắc độ, bán kính = lượng ⇒ [r, g, b] cân bằng quanh 0 (kênh tổng giữ nguyên). */
function BanhXeMau({ ten, gt, doi }: { ten: string; gt: Banh; doi: (v: Banh) => void }) {
  const R = 30;
  const x = (gt[0] - (gt[1] + gt[2]) / 2) * 0.667;
  const y = ((gt[1] - gt[2]) * Math.sqrt(3)) / 3;
  const chon = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - b.left - b.width / 2) / R;
    const dy = (e.clientY - b.top - b.height / 2) / R;
    const ban = Math.min(1, Math.hypot(dx, dy)) * 0.5;
    const g = Math.atan2(-dy, dx);
    const k = (lech: number) => r2(Math.cos(g - lech) * ban);
    doi(ban < 0.03 ? [0, 0, 0, gt[3]] : [k(0), k((2 * Math.PI) / 3), k((4 * Math.PI) / 3), gt[3]]);
  };
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 2 }}>
      <svg width={R * 2 + 4} height={R * 2 + 4} viewBox={`${-R - 2} ${-R - 2} ${R * 2 + 4} ${R * 2 + 4}`} role="slider" aria-label={ten} aria-valuetext={gt.slice(0, 3).join(', ')}
        style={{ cursor: 'crosshair', touchAction: 'none' }} onDoubleClick={() => doi([0, 0, 0, gt[3]])}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); chon(e); }} onPointerMove={(e) => { if (e.buttons) chon(e); }}>
        <circle r={R} fill="#888" opacity={0.3} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={Math.cos((-i * Math.PI) / 3) * (R - 4)} cy={Math.sin((-i * Math.PI) / 3) * (R - 4)} r={2.5} fill={['#f44', '#fd4', '#4f4', '#4ff', '#44f', '#f4f'][i]} />)}
        <circle cx={x * 2 * R} cy={-y * 2 * R} r={4} fill="none" stroke="currentColor" strokeWidth={2} />
      </svg>
      <small className="goi-y">{ten}</small>
      <input type="range" min={-1} max={1} step={0.01} value={gt[3]} aria-label={`${ten} — tổng`} style={{ width: R * 2 + 4 }}
        onChange={(e) => doi([gt[0], gt[1], gt[2], Number(e.target.value)])} onDoubleClick={() => doi([gt[0], gt[1], gt[2], 0])} />
    </div>
  );
}

/** Đường cong: bấm thêm điểm, kéo điểm, bấm đúp xoá điểm. */
function SuaCong({ diem, doi, mau }: { diem: Diem[]; doi: (d: Diem[]) => void; mau: string }) {
  const S = 150;
  const d = diem.length >= 2 ? diem : [[0, 0], [1, 1]] as Diem[];
  const bang = useMemo(() => bangCong(d, 64), [JSON.stringify(d)]); // eslint-disable-line react-hooks/exhaustive-deps
  const [keo, datKeo] = useState<number | null>(null);
  const toaDo = (e: React.PointerEvent) => { const b = (e.currentTarget as SVGElement).getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, 1 - (e.clientY - b.top) / b.height))] as Diem; };
  return (
    <svg width="100%" viewBox={`0 0 ${S} ${S}`} style={{ maxWidth: 220, background: 'rgba(0,0,0,0.35)', borderRadius: 4, touchAction: 'none' }} aria-label="Đường cong"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = toaDo(e);
        const i = d.findIndex(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 0.06);
        if (i >= 0) { datKeo(i); return; }
        const moi = [...d, p].sort((a, b) => a[0] - b[0]);
        doi(moi);
        datKeo(moi.indexOf(p));
      }}
      onPointerMove={(e) => { if (keo === null || !e.buttons) return; const p = toaDo(e); const moi = d.map((x, i) => (i === keo ? [r2(p[0]), r2(p[1])] as Diem : x)); doi(moi); }}
      onPointerUp={() => datKeo(null)}
      onDoubleClick={(e) => { const p = toaDo(e as unknown as React.PointerEvent); const i = d.findIndex(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 0.06); if (i > 0 && i < d.length - 1) doi(d.filter((_, j) => j !== i)); }}>
      {[0.25, 0.5, 0.75].map((g) => <g key={g} stroke="currentColor" strokeOpacity={0.15}><line x1={g * S} x2={g * S} y1={0} y2={S} /><line y1={g * S} y2={g * S} x1={0} x2={S} /></g>)}
      <polyline fill="none" stroke={mau} strokeWidth={1.5} points={Array.from(bang).map((v, i) => `${(i / 63) * S},${(1 - v) * S}`).join(' ')} />
      {d.map(([x, y], i) => <circle key={i} cx={x * S} cy={(1 - y) * S} r={3.5} fill={mau} />)}
    </svg>
  );
}

export function TabMau({ duAn, t, chon, thucHien, mucId }: { duAn: DuAn; t: number; chon: string | null; thucHien: ThucHien; mucId: string }) {
  const { kho } = useKho();
  const ss = useSoSanhMau();
  const [phamVi, datPhamVi] = useState<'du-an' | 'clip'>('clip');
  const [idLop, datIdLop] = useState<string | null>(null);
  const [mauMoi, datMauMoi] = useState('sang-mat');
  const [kenh, datKenh] = useState<'tong' | 'r' | 'g' | 'b'>('tong');
  const [dai, datDai] = useState<DaiMau>('do');
  const [thamChieu, datThamChieu] = useState<string>('');
  const [anhThamChieu, datAnhThamChieu] = useState<{ ten: string; url: string } | null>(null);
  const [cach, datCach] = useState<'thong-ke' | 'histogram'>('thong-ke');
  const [khop, datKhop] = useState<{ dang: boolean; kq?: string; loi?: string }>({ dang: false });
  const vt = viTriTrongChuoi(duAn.chuoi, t);
  const clip = duAn.chuoi.find((c) => c.id === chon) ?? (vt ? duAn.chuoi[vt.i] : null);
  const iClip = clip ? duAn.chuoi.indexOf(clip) : -1;
  const laClip = phamVi === 'clip' && !!clip;
  const ds = (laClip ? clip!.mauLop : duAn.mauLop) ?? [];
  const lop = ds.find((l) => l.id === idLop) ?? ds[0] ?? null;
  const theo = laClip ? { clip: clip!.id } : {};
  const luts = useMemo(() => (kho?.muc ?? []).filter((x) => x.loai === 'mau' && x.duongDan && !(x as { laChuyenDoiLog?: boolean }).laChuyenDoiLog), [kho]);
  const sua = (td: Partial<LopMau>, khoa?: string) => { if (lop) thucHien({ loai: 'lopMau', hanhDong: 'sua', id: lop.id, thayDoi: td, ...theo }, khoa ? `mau-lop-${khoa}-${lop.id}` : null); };
  const matNa = (x: Partial<MatNaMau>, khoa?: string) => sua({ matNa: { ...(lop?.matNa ?? MAT_NA_MAC_DINH), ...x } }, khoa);
  const them = () => { const r = thucHien({ loai: 'lopMau', hanhDong: 'them', mau: mauMoi, ...theo }); if (r.idMoi) datIdLop(r.idMoi); };

  const chayKhop = async () => {
    if (!clip) return;
    datKhop({ dang: true });
    try {
      const k = await khopMau({ mucId, duAn, thamChieu: anhThamChieu ? { anh: anhThamChieu.url } : { clip: thamChieu }, den: clip.id, cach, thucHien });
      datKhop({ dang: false, kq: `ΔE00 màu trung bình: ${k.deTruoc} ⇒ ${k.deSau}` });
      datPhamVi('clip');
      datIdLop('khop-mau');
    } catch (e) { datKhop({ dang: false, loi: (e as Error).message }); }
  };

  const sacBao = (h: number) => lop?.sacBao.find(([x]) => Math.abs(x - h) < 0.01)?.[1] ?? 1;
  const datSacBao = (h: number, v: number) => {
    if (!lop) return;
    const pts = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6].map((x) => [x, Math.abs(x - h) < 0.01 ? v : sacBao(x)] as Diem);
    sua({ sacBao: pts.every(([, y]) => Math.abs(y - 1) < 1e-3) ? [] : pts }, `sb${h}`);
  };

  return (
    <>
      <h3>Chỉnh màu nhiều lớp</h3>
      <span className="goi-y">Lớp nối tiếp như node DaVinci: lớp của clip áp trước, rồi lớp của dự án, rồi look. Xem trước bằng GPU dùng chung LUT với bản xuất.</span>
      <div className="hang-nut">
        <span className="goi-y">Áp cho</span>
        <div className="phan-doan">
          <button aria-pressed={laClip} disabled={!clip} onClick={() => datPhamVi('clip')} data-goi-y="Clip đang chọn (không chọn thì clip ở đầu phát)">{clip ? `Clip ${iClip + 1}` : 'Clip'}</button>
          <button aria-pressed={!laClip} onClick={() => datPhamVi('du-an')}>Cả dự án</button>
        </div>
      </div>
      <div className="hang-nut">
        <span className="goi-y">So sánh</span>
        <div className="phan-doan">
          <button aria-pressed={ss.che === 'tat'} onClick={() => soSanhMau.dat({ che: 'tat' })}>Tắt</button>
          <button aria-pressed={ss.che === 'chia'} onClick={() => soSanhMau.dat({ che: 'chia' })} data-goi-y="Trái = gốc, phải = đã chỉnh — kéo đường chia trên khung xem">Chia</button>
          <button aria-pressed={ss.che === 'goc'} onPointerDown={() => soSanhMau.dat({ che: 'goc' })} onPointerUp={() => soSanhMau.dat({ che: 'tat' })} onPointerLeave={() => { if (soSanhMau.lay().che === 'goc') soSanhMau.dat({ che: 'tat' }); }}
            data-goi-y="Bấm giữ để xem bản gốc">Giữ xem gốc</button>
        </div>
      </div>

      <div className="hang-nut">
        <select className="o-nhap" value={mauMoi} onChange={(e) => datMauMoi(e.target.value)} aria-label="Mẫu lớp">
          {Object.entries(MAU_LOP).map(([k, m]) => <option key={k} value={k} title={m.moTa}>{m.ten}</option>)}
        </select>
        <button className="nut trong nho" onClick={them} disabled={ds.length >= 12}>Thêm lớp</button>
      </div>
      {ds.length === 0 && <span className="goi-y">{laClip ? `Clip ${iClip + 1}` : 'Dự án'} chưa có lớp chỉnh màu. Hai lớp hay dùng: "Sáng mặt người" và "Hạ nền".</span>}
      <div style={{ display: 'grid', gap: 3 }}>
        {ds.map((l, i) => (
          <div key={l.id} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto auto auto', gap: 4, alignItems: 'center' }}>
            <input type="checkbox" checked={l.bat} aria-label={`Bật lớp ${l.ten}`} onChange={(e) => thucHien({ loai: 'lopMau', hanhDong: 'sua', id: l.id, thayDoi: { bat: e.target.checked }, ...theo })} />
            <button className="nut trong nho" aria-pressed={lop?.id === l.id} style={{ justifyContent: 'flex-start', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} onClick={() => datIdLop(l.id)}>
              {i + 1}. {l.ten}{l.matNa ? ' (mặt nạ)' : ''}{l.manh < 0.999 ? ` · ${Math.round(l.manh * 100)} %` : ''}
            </button>
            <button className="nut trong nho vuong" disabled={i === 0} aria-label="Lên" onClick={() => thucHien({ loai: 'lopMau', hanhDong: 'thuTu', id: l.id, viTri: i - 1, ...theo })}>↑</button>
            <button className="nut trong nho vuong" disabled={i === ds.length - 1} aria-label="Xuống" onClick={() => thucHien({ loai: 'lopMau', hanhDong: 'thuTu', id: l.id, viTri: i + 1, ...theo })}>↓</button>
            <button className="nut trong nho vuong" aria-label="Xoá lớp" data-goi-y="Xoá lớp" onClick={() => thucHien({ loai: 'lopMau', hanhDong: 'xoa', id: l.id, ...theo })}>{Icon.xoa(13)}</button>
          </div>
        ))}
      </div>

      {lop && (
        <>
          <h3 style={{ padding: '6px 0 0' }}>Lớp · {lop.ten}</h3>
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <Truot nhan="Độ mạnh" gt={lop.manh} min={0} max={1} buoc={0.01} doi={(v) => sua({ manh: v }, 'manh')} donVi="%" />
          </div>
          <div className="hang-nut" style={{ justifyContent: 'space-between' }}>
            {BANH.map((b) => <BanhXeMau key={b.k} ten={b.ten} gt={lop[b.k]} doi={(v) => sua({ [b.k]: v } as Partial<LopMau>, b.k)} />)}
          </div>
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <Truot nhan="Phơi sáng" gt={lop.phoiSang} min={-3} max={3} buoc={0.05} hs={1} donVi=" stop" doi={(v) => sua({ phoiSang: v }, 'ps')} />
            <Truot nhan="Tương phản" gt={lop.tuongPhan} min={-1} max={1} buoc={0.01} doi={(v) => sua({ tuongPhan: v }, 'tp')} />
            <Truot nhan="Bão hoà" gt={lop.baoHoa} min={-1} max={1} buoc={0.01} doi={(v) => sua({ baoHoa: v }, 'bh')} />
            <Truot nhan="Nhiệt độ" gt={lop.nhietDo} min={-1} max={1} buoc={0.01} doi={(v) => sua({ nhietDo: v }, 'nd')} />
            <Truot nhan="Tint" gt={lop.tint} min={-1} max={1} buoc={0.01} doi={(v) => sua({ tint: v }, 'tint')} />
            <label>Đường cong</label>
            <div className="phan-doan">
              {(['tong', 'r', 'g', 'b'] as const).map((k) => <button key={k} aria-pressed={kenh === k} onClick={() => datKenh(k)}>{k === 'tong' ? 'Tổng' : k.toUpperCase()}</button>)}
            </div>
          </div>
          <div className="hang-nut" style={{ alignItems: 'flex-end' }}>
            <SuaCong diem={lop.cong[kenh]} mau={{ tong: '#888', r: '#e33', g: '#3d3', b: '#36f' }[kenh]} doi={(d) => sua({ cong: { ...lop.cong, [kenh]: d } }, `cong-${kenh}`)} />
            <button className="nut trong nho" onClick={() => sua({ cong: { ...lop.cong, [kenh]: [] } })}>Thẳng lại</button>
          </div>
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <label>Sắc ⇒ bão hoà</label>
            <div className="hang" style={{ gap: 3, flexWrap: 'wrap' }}>
              {(Object.keys(DAI_MAU) as DaiMau[]).map((k, i) => (
                <input key={k} type="range" min={0} max={2} step={0.05} value={sacBao(i / 6)} title={DAI_MAU[k].ten} aria-label={`Bão hoà theo sắc ${DAI_MAU[k].ten}`}
                  style={{ width: 44 }} onChange={(e) => datSacBao(i / 6, Number(e.target.value))} onDoubleClick={() => datSacBao(i / 6, 1)} />
              ))}
            </div>
            <label>HSL theo dải</label>
            <select className="o-nhap" value={dai} onChange={(e) => datDai(e.target.value as DaiMau)} aria-label="Dải màu">
              {(Object.keys(DAI_MAU) as DaiMau[]).map((k) => <option key={k} value={k}>{DAI_MAU[k].ten}</option>)}
            </select>
            {(['sac', 'bao', 'sang'] as const).map((f) => {
              const h = lop.hsl[dai] ?? { sac: 0, bao: 0, sang: 0 };
              return <Truot key={f} nhan={{ sac: 'Sắc (độ)', bao: 'Bão hoà', sang: 'Độ sáng' }[f]} gt={h[f]} min={f === 'sac' ? -180 : -1} max={f === 'sac' ? 180 : 1} buoc={f === 'sac' ? 1 : 0.01} hs={f === 'sac' ? 1 : 100}
                doi={(v) => sua({ hsl: { ...lop.hsl, [dai]: { ...h, [f]: v } } }, `hsl-${dai}-${f}`)} />;
            })}
            <label>LUT</label>
            <select className="o-nhap" value={lop.lut?.tep ?? ''} aria-label="LUT của lớp"
              onChange={(e) => { const x = luts.find((m) => m.duongDan === e.target.value); sua({ lut: x ? { tep: x.duongDan!, ten: x.tenVi, manh: lop.lut?.manh ?? 1 } : null }); }}>
              <option value="">Không LUT</option>
              {luts.map((x) => <option key={x.id} value={x.duongDan!}>{x.nhom} · {x.tenVi}</option>)}
            </select>
            {lop.lut && <Truot nhan="Độ mạnh LUT" gt={lop.lut.manh} min={0} max={1} buoc={0.01} doi={(v) => sua({ lut: { ...lop.lut!, manh: v } }, 'lut')} donVi="%" />}
            <label>Mặt nạ</label>
            <div className="phan-doan">
              <button aria-pressed={!lop.matNa} onClick={() => sua({ matNa: null })}>Không</button>
              <button aria-pressed={lop.matNa?.hinh === 'elip'} onClick={() => matNa({ hinh: 'elip' })}>Elip</button>
              <button aria-pressed={lop.matNa?.hinh === 'chu-nhat'} onClick={() => matNa({ hinh: 'chu-nhat' })}>Chữ nhật</button>
            </div>
            {lop.matNa && (
              <>
                <Truot nhan="Tâm ngang" gt={lop.matNa.cx} min={0} max={1} buoc={0.01} doi={(v) => matNa({ cx: v }, 'mcx')} donVi="%" />
                <Truot nhan="Tâm dọc" gt={lop.matNa.cy} min={0} max={1} buoc={0.01} doi={(v) => matNa({ cy: v }, 'mcy')} donVi="%" />
                <Truot nhan="Rộng" gt={lop.matNa.rx} min={0.02} max={1} buoc={0.01} doi={(v) => matNa({ rx: v }, 'mrx')} donVi="%" />
                <Truot nhan="Cao" gt={lop.matNa.ry} min={0.02} max={1} buoc={0.01} doi={(v) => matNa({ ry: v }, 'mry')} donVi="%" />
                <Truot nhan="Xoay" gt={lop.matNa.xoay} min={-180} max={180} buoc={1} hs={1} donVi="°" doi={(v) => matNa({ xoay: v }, 'mxoay')} />
                <Truot nhan="Feather" gt={lop.matNa.mem} min={0} max={1} buoc={0.01} doi={(v) => matNa({ mem: v }, 'mmem')} donVi="%" />
                <label>Vùng</label>
                <div className="phan-doan">
                  <button aria-pressed={!lop.matNa.dao} onClick={() => matNa({ dao: false })}>Trong</button>
                  <button aria-pressed={lop.matNa.dao} onClick={() => matNa({ dao: true })}>Ngoài</button>
                </div>
              </>
            )}
            {lop.khop && (
              <>
                <label>Khớp màu</label>
                <span className="goi-y">Lab: sáng ×{lop.khop.kL} {lop.khop.cL >= 0 ? '+' : ''}{lop.khop.cL}, a ×{lop.khop.ka} {lop.khop.ca >= 0 ? '+' : ''}{lop.khop.ca}, b ×{lop.khop.kb} {lop.khop.cb >= 0 ? '+' : ''}{lop.khop.cb}</span>
                <Truot nhan="Bù sáng (L)" gt={lop.khop.cL} min={-40} max={40} buoc={0.5} hs={1} doi={(v) => sua({ khop: { ...lop.khop!, cL: v } }, 'kcl')} />
                <Truot nhan="Lục ⇄ đỏ (a)" gt={lop.khop.ca} min={-40} max={40} buoc={0.5} hs={1} doi={(v) => sua({ khop: { ...lop.khop!, ca: v } }, 'kca')} />
                <Truot nhan="Lam ⇄ vàng (b)" gt={lop.khop.cb} min={-60} max={60} buoc={0.5} hs={1} doi={(v) => sua({ khop: { ...lop.khop!, cb: v } }, 'kcb')} />
              </>
            )}
          </div>
        </>
      )}

      <h3 style={{ padding: '6px 0 0' }}>Khớp màu</h3>
      <span className="goi-y">Tính một lớp "Khớp màu" để {clip ? `clip ${iClip + 1}` : 'clip đang chọn'} giống tham chiếu (trung bình + độ lệch trong Lab, có giới hạn để không bể màu). Đo trên khung bản xuất.</span>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <label>Tham chiếu</label>
        <select className="o-nhap" value={anhThamChieu ? '__anh' : thamChieu} aria-label="Clip tham chiếu" onChange={(e) => { datAnhThamChieu(null); datThamChieu(e.target.value); }}>
          <option value="">Chọn clip…</option>
          {duAn.chuoi.map((c, i) => (c.id === clip?.id ? null : <option key={c.id} value={c.id}>Clip {i + 1}</option>))}
          {anhThamChieu && <option value="__anh">Ảnh · {anhThamChieu.ten}</option>}
        </select>
        <label>Hoặc ảnh</label>
        <label className="nut trong nho" style={{ justifySelf: 'start' }}>
          Chọn ảnh…
          <input type="file" accept="image/*" aria-label="Ảnh tham chiếu" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) datAnhThamChieu({ ten: f.name, url: URL.createObjectURL(f) }); }} />
        </label>
        <label>Cách</label>
        <div className="phan-doan">
          <button aria-pressed={cach === 'thong-ke'} onClick={() => datCach('thong-ke')} data-goi-y="Trung bình + độ lệch trong Lab">Lab</button>
          <button aria-pressed={cach === 'histogram'} onClick={() => datCach('histogram')}>Histogram</button>
        </div>
      </div>
      <div className="hang-nut">
        <button className="nut trong nho" disabled={!clip || khop.dang || (!thamChieu && !anhThamChieu)} onClick={() => void chayKhop()}>{khop.dang ? 'Đang đo…' : 'Khớp màu'}</button>
        {khop.kq && <span className="goi-y">{khop.kq}</span>}
        {khop.loi && <span className="goi-y">{khop.loi}</span>}
      </div>

      <h3 style={{ padding: '6px 0 0' }}>Kính đo</h3>
      <KinhDoMau />
    </>
  );
}
