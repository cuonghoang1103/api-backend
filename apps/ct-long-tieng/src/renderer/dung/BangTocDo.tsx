/**
 * Bảng J7 của clip đang chọn: TRÌNH CHỈNH ĐƯỜNG CONG TỐC ĐỘ (speed ramp kiểu CapCut/Premiere — kéo điểm, đường nội suy
 * mượt như bezier, đúng hàm `noiSuyDiem` mà bản xuất dùng), preset, tiếng khi đổi tốc độ, ĐÓNG BĂNG KHUNG, CHẠY NGƯỢC.
 * Mọi thao tác là lệnh có kiểu (tocDo / dongBang / chayNguoc) — kéo một điểm là MỘT bước ⌘Z.
 */
import { useRef, useState } from 'react';
import type { Clip, DuAn } from '../../shared/duAn';
import { coDuongCong, daiDung, diemCuaPreset, heSoTai, noiSuyDiem, TOC_MAX, TOC_MIN, type DiemToc, type DuongCong, type TiengToc } from '../../shared/toc';
import { tgChinhXac, type ThucHien } from './TrinhDung';
import { CongTac } from './BangCongCu';

const PRESET: Array<[DuongCong, string]> = [
  ['montage', 'Montage'], ['hero', 'Hero'], ['bullet', 'Bullet'], ['jump-cut', 'Jump Cut'], ['flash-vao', 'Flash in'], ['flash-ra', 'Flash out'],
];
const W = 260;
const H = 112;
const LMIN = Math.log2(TOC_MIN);
const LMAX = Math.log2(TOC_MAX);
const yCua = (v: number) => H - 6 - ((Math.log2(Math.max(TOC_MIN, Math.min(TOC_MAX, v))) - LMIN) / (LMAX - LMIN)) * (H - 12);
const vCua = (y: number) => 2 ** (LMIN + ((H - 6 - y) / (H - 12)) * (LMAX - LMIN));
const xCua = (u: number) => 6 + u * (W - 12);
const uCua = (x: number) => Math.max(0, Math.min(1, (x - 6) / (W - 12)));
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Điểm kéo được của clip: đường tự chỉnh nguyên vẹn, hoặc điểm đại diện của preset / khúc đường cong đang thấy. */
function diemHien(c: Clip): DiemToc[] {
  if (c.diemToc && !c.cuaSo) return c.diemToc;
  if (c.duongCong && !c.cuaSo) return diemCuaPreset(c.duongCong);
  if (coDuongCong(c)) return [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((u) => [u, r3(heSoTai(c, u))] as DiemToc);
  return [[0, 1], [1, 1]];
}

export function BangTocDo({ clip, duAn, t, thucHien }: { clip: Clip; duAn: DuAn; t: number; thucHien: ThucHien }) {
  const [giuDai, datGiuDai] = useState(false);
  const [daiDb, datDaiDb] = useState(1);
  const [zoomDb, datZoomDb] = useState(false);
  const [chuDb, datChuDb] = useState('');
  const keo = useRef<{ i: number; ds: DiemToc[]; khoa: string } | null>(null);
  const [nhap, datNhap] = useState<DiemToc[] | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);

  if (clip.dongBang) {
    return (
      <div className="nhom-tt">
        <h3>Đóng băng khung</h3>
        <div className="thuoc-tinh">
          <span className="nhan">Khung tại</span><span className="so">giây nguồn {tgChinhXac(clip.a)}</span>
          <label>Đứng hình</label>
          <div className="hang">
            <input type="range" min={0.1} max={10} step={0.1} value={clip.dongBang} aria-label="Độ dài đóng băng"
              onChange={(e) => thucHien({ loai: 'dongBang', id: clip.id, dai: Number(e.target.value) }, `db-${clip.id}`)} />
            <output>{clip.dongBang.toFixed(1).replace('.', ',')} s</output>
          </div>
          <label>Zoom chậm</label>
          <div className="hang"><CongTac bat={clip.chuyenDong === 'zoom-vao'} doi={(b) => thucHien({ loai: 'dongBang', id: clip.id, zoom: b })} nhan="Zoom chậm trong lúc đứng hình" /></div>
        </div>
      </div>
    );
  }

  const ds = nhap ?? diemHien(clip);
  const toc = clip.toc ?? 1;
  const cong = coDuongCong(clip);
  // Đường đang hiệu lực (đúng hàm nội suy của bản xuất), nhân tốc độ gốc.
  const duong = Array.from({ length: 65 }, (_, k) => {
    const u = k / 64;
    const v = nhap ? noiSuyDiem(nhap, u) * toc : (cong ? heSoTai(clip, u) : 1) * toc;
    return `${k ? 'L' : 'M'}${xCua(u).toFixed(1)},${yCua(v).toFixed(1)}`;
  }).join(' ');
  const dau = duAn.chuoi.slice(0, duAn.chuoi.findIndex((c) => c.id === clip.id)).reduce((s, c) => s + daiDung(c), 0);
  const dai = daiDung(clip);
  const uDau = t >= dau && t <= dau + dai && dai > 0 ? (t - dau) / dai : null;

  const toaDo = (e: React.PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const ghi = (moi: DiemToc[], khoa: string | null) => thucHien({ loai: 'tocDo', id: clip.id, diem: moi.map(([u, v]) => [r3(u), r3(v / (toc || 1))]) }, khoa);
  const batDauKeo = (e: React.PointerEvent, i: number) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    keo.current = { i, ds: ds.map(([u, v]) => [u, v * toc] as DiemToc), khoa: `toc-cong-${clip.id}-${Date.now()}` };
  };
  const diChuyen = (e: React.PointerEvent) => {
    const k = keo.current;
    if (!k) return;
    const [x, y] = toaDo(e);
    const moi = k.ds.slice();
    const dau0 = k.i === 0;
    const cuoi = k.i === moi.length - 1;
    const u = dau0 ? 0 : cuoi ? 1 : Math.max(moi[k.i - 1][0] + 0.02, Math.min(moi[k.i + 1][0] - 0.02, uCua(x)));
    moi[k.i] = [r3(u), r3(Math.max(TOC_MIN, Math.min(TOC_MAX, vCua(y))))];
    k.ds = moi;
    datNhap(moi.map(([a, b]) => [a, b / (toc || 1)] as DiemToc));
    ghi(moi, k.khoa);
  };
  const thaKeo = () => { keo.current = null; datNhap(null); };
  const themDiem = (e: React.MouseEvent) => {
    const r = svg.current!.getBoundingClientRect();
    const u = uCua(((e.clientX - r.left) / r.width) * W);
    const v = vCua(((e.clientY - r.top) / r.height) * H);
    const moi = [...ds.map(([a, b]) => [a, b * toc] as DiemToc), [r3(u), r3(v)] as DiemToc].sort((p, q) => p[0] - q[0]);
    if (moi.length <= 16) ghi(moi, null);
  };
  const boDiem = (i: number) => {
    if (i === 0 || i === ds.length - 1 || ds.length <= 2) return;
    ghi(ds.filter((_, k) => k !== i).map(([a, b]) => [a, b * toc] as DiemToc), null);
  };

  return (
    <div className="nhom-tt">
      <h3>Speed ramp · đóng băng · chạy ngược</h3>
      <div className="hang" style={{ flexWrap: 'wrap', gap: 4, padding: '6px 12px 0' }}>
        {PRESET.map(([k, ten]) => (
          <button key={k} className="nut trong nho" aria-pressed={!clip.diemToc && clip.duongCong === k}
            onClick={() => thucHien({ loai: 'tocDo', id: clip.id, preset: k, ...(giuDai ? { giuDai: true } : {}) })}>{ten}</button>
        ))}
        <button className="nut trong nho" aria-pressed={!cong} onClick={() => thucHien({ loai: 'tocDo', id: clip.id, preset: null })}>Đều</button>
      </div>
      <div style={{ padding: '6px 12px 0' }}>
        <svg ref={svg} width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Đường cong tốc độ — kéo điểm, bấm đúp nền để thêm điểm, bấm đúp điểm để bỏ"
          style={{ display: 'block', background: 'var(--nen-sau)', borderRadius: 6, touchAction: 'none', cursor: 'crosshair' }}
          onPointerMove={diChuyen} onPointerUp={thaKeo} onPointerCancel={thaKeo} onDoubleClick={themDiem}>
          {[0.25, 0.5, 2, 4].map((v) => <line key={v} x1={6} x2={W - 6} y1={yCua(v)} y2={yCua(v)} stroke="var(--vien-nhat)" strokeWidth={0.6} />)}
          <line x1={6} x2={W - 6} y1={yCua(1)} y2={yCua(1)} stroke="var(--vien)" strokeWidth={1} strokeDasharray="3 3" />
          <text x={W - 8} y={yCua(1) - 3} textAnchor="end" fontSize={8} fill="var(--chu-mo)">1×</text>
          <text x={W - 8} y={yCua(4) - 3} textAnchor="end" fontSize={8} fill="var(--chu-mo)">4×</text>
          <text x={W - 8} y={yCua(0.25) - 3} textAnchor="end" fontSize={8} fill="var(--chu-mo)">0,25×</text>
          {uDau !== null && <line x1={xCua(uDau)} x2={xCua(uDau)} y1={4} y2={H - 4} stroke="var(--do)" strokeWidth={1} />}
          <path d={duong} fill="none" stroke="var(--nhan)" strokeWidth={2} />
          {ds.map(([u, v], i) => (
            <circle key={i} cx={xCua(u)} cy={yCua(v * toc)} r={5} fill="var(--nen)" stroke="var(--nhan)" strokeWidth={2} style={{ cursor: 'grab' }}
              onPointerDown={(e) => batDauKeo(e, i)} onDoubleClick={(e) => { e.stopPropagation(); boDiem(i); }}>
              <title>{`${Math.round(u * 100)}% · ${(v * toc).toFixed(2).replace('.', ',')}×`}</title>
            </circle>
          ))}
        </svg>
      </div>
      <div className="thuoc-tinh">
        <span className="nhan">Dài mới</span><span className="so">{tgChinhXac(dai)}{clip.nguoc ? ' · chạy ngược' : ''}</span>
        <label>Giữ độ dài</label>
        <div className="hang"><CongTac bat={giuDai} doi={datGiuDai} nhan="Áp preset mà giữ nguyên độ dài clip" /><span className="goi-y">khi áp preset</span></div>
        <label>Tiếng</label>
        <select className="o-nhap" value={clip.tiengToc ?? 'giu'} aria-label="Tiếng khi đổi tốc độ"
          onChange={(e) => thucHien({ loai: 'tocDo', id: clip.id, tieng: e.target.value as TiengToc })}>
          <option value="giu">Giữ cao độ</option><option value="tat-nhanh">Tắt khi đổi nhanh</option><option value="tat">Tắt hẳn</option>
        </select>
        <label>Đóng băng</label>
        <div className="hang" style={{ gap: 6 }}>
          <input className="o-nhap" type="number" min={0.1} max={30} step={0.1} value={daiDb} style={{ width: 64 }} aria-label="Giây đứng hình" onChange={(e) => datDaiDb(Number(e.target.value) || 1)} />
          <span className="goi-y">s</span>
          <CongTac bat={zoomDb} doi={datZoomDb} nhan="Zoom chậm khi đứng hình" /><span className="goi-y">zoom</span>
        </div>
        <label>Chú thích</label>
        <input className="o-nhap" value={chuDb} placeholder="(không bắt buộc)" aria-label="Chữ chú thích lúc đóng băng" onChange={(e) => datChuDb(e.target.value)} />
        <span className="rong hang" style={{ gap: 6 }}>
          <button className="nut nho" onClick={() => thucHien({ loai: 'dongBang', t, dai: daiDb, zoom: zoomDb, ...(chuDb.trim() ? { chu: chuDb.trim() } : {}) })}>Đóng băng tại đầu phát</button>
          <button className="nut trong nho" onClick={() => thucHien(clip.nguoc ? { loai: 'chayNguoc', id: clip.id, bo: true } : { loai: 'chayNguoc', id: clip.id })}>{clip.nguoc ? 'Bỏ chạy ngược' : 'Chạy ngược clip'}</button>
        </span>
      </div>
    </div>
  );
}
