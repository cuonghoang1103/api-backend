/**
 * Giao diện LỚP HÌNH (J4):
 * - `CongCuVeHinh`: nút chọn công cụ vẽ (thẻ Sticker › Hình trang trí).
 * - `LopVeHinh`: lớp trên khung xem — công cụ đang bật thì kéo để tạo hình (đường/mũi tên: kéo từ đuôi tới mũi; tự do:
 *   rê theo tay); lớp đường đang chọn có tay nắm từng điểm để sửa.
 * - `ThuocTinhHinh`: bảng thuộc tính phần mới (đa giác/sao, mũi tên, nét đứt, vẽ dần, biểu thức).
 * Mọi thay đổi đi qua LỆNH (⌘Z được, cùng đường với Trợ lý AI).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { DuAn, KieuHinh, Lop, LopHinh } from '../../shared/duAn';
import { diemTuyetDoi, hopTuDiem, laKieuDuong, type Diem } from '../../shared/hinh';
import { noiSuy } from '../../shared/hoatHinh';
import { phanTich, TEN_THUOC_TINH_BT, THUOC_TINH_BT, type ThuocTinhBt } from '../../shared/bieuThuc';
import { CongTac } from './BangCongCu';
import { tongDaiChuoi } from '../../shared/chuoi';
import type { ThucHien } from './TrinhDung';

// ── Công cụ vẽ đang bật (một kho nhỏ dùng chung giữa nút ở bảng và lớp trên khung xem) ──

export type CongCuVe = 'chu-nhat' | 'khung' | 'elip' | 'da-giac' | 'sao' | 'duong' | 'mui-ten' | 'tu-do';
const TEN_CONG_CU: Array<[CongCuVe, string]> = [
  ['khung', 'Khung'], ['elip', 'Elip'], ['chu-nhat', 'Khối'], ['mui-ten', 'Mũi tên'], ['duong', 'Đường'], ['tu-do', 'Tự do'], ['da-giac', 'Đa giác'], ['sao', 'Sao'],
];
let dangVe: CongCuVe | null = null;
const nghe = new Set<() => void>();
export function datCongCuVe(c: CongCuVe | null): void {
  dangVe = c;
  for (const f of nghe) f();
}
const useCongCuVe = () => useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, () => dangVe);

export function CongCuVeHinh() {
  const c = useCongCuVe();
  return (
    <>
      <div className="phan-doan" style={{ flexWrap: 'wrap' }} role="group" aria-label="Công cụ vẽ hình">
        {TEN_CONG_CU.map(([k, ten]) => (
          <button key={k} aria-pressed={c === k} onClick={() => datCongCuVe(c === k ? null : k)} data-goi-y={`Vẽ ${ten.toLowerCase()} trên khung xem (Esc để thôi)`}>{ten}</button>
        ))}
      </div>
      <span className="goi-y">{c ? 'Kéo trên khung xem để vẽ — mũi tên kéo từ đuôi tới mũi nhọn, tự do thì rê theo tay.' : 'Chọn công cụ rồi kéo trên khung xem. Lớp đường có tay nắm từng điểm để sửa.'}</span>
    </>
  );
}

// ── Lớp trên khung xem ──

/** Điểm khung (0..1) → px trong hộp đang hiện của lớp (đã áp khung hoá vị trí/xoay/phóng ở giây t). */
function bienDoi(l: LopHinh, t: number) {
  const g = noiSuy(l, t - l.batDau);
  const a = (g.xoay * Math.PI) / 180;
  const rong = g.rong ?? l.rong;
  const cao = g.cao ?? l.cao;
  return { g, a, rong, cao };
}

export function LopVeHinh({ duAn, t, fw, fh, chon, datChon, thucHien }: {
  duAn: DuAn; t: number; fw: number; fh: number; chon: string | null; datChon: (id: string | null) => void; thucHien: ThucHien;
}) {
  const c = useCongCuVe();
  const [nhap, datNhap] = useState<Diem[] | null>(null);
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!c) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { datCongCuVe(null); datNhap(null); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [c]);

  const diemTu = (e: { clientX: number; clientY: number }): Diem => {
    const r = goc.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / fw, (e.clientY - r.top) / fh];
  };

  const tao = (ds: Diem[]) => {
    if (!c) return;
    const a = t;
    const tong = tongDaiChuoi(duAn.chuoi);
    const b = Math.min(tong > a + 0.2 ? tong : a + 4, a + 4);
    const [p, q] = [ds[0], ds[ds.length - 1]];
    const nho = Math.hypot((q[0] - p[0]) * fw, (q[1] - p[1]) * fh) < 6;
    let r;
    if (c === 'duong' || c === 'mui-ten') {
      const den: Diem = nho ? [p[0] + 0.2, p[1]] : q;
      r = thucHien({ loai: 'themHinh', kieu: 'duong', batDau: a, ketThuc: b, tu: p, den, thuocTinh: { day: 8, ...(c === 'mui-ten' ? { muiDau: true } : {}) } });
    } else if (c === 'tu-do') {
      if (ds.length < 2 || nho) { datNhap(null); return; }
      // Bớt điểm: giữ điểm cách điểm trước ≥ 0,8 % khung, tối đa 160 điểm.
      const gon: Diem[] = [ds[0]];
      for (const d of ds) { const z = gon[gon.length - 1]; if (Math.hypot((d[0] - z[0]) * fw, (d[1] - z[1]) * fh) >= Math.min(fw, fh) * 0.008) gon.push(d); }
      if (gon[gon.length - 1] !== q) gon.push(q);
      const buoc = Math.ceil(gon.length / 160);
      const ds2 = gon.filter((_, i) => i % buoc === 0 || i === gon.length - 1);
      r = thucHien({ loai: 'themHinh', kieu: 'tu-do', batDau: a, ketThuc: b, diemKhung: ds2, thuocTinh: { day: 8, cong: true } });
    } else {
      const kieu: KieuHinh = c === 'elip' ? 'tron' : c;
      const x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
      const hop = nho ? { x: p[0], y: p[1], rong: 0.2, cao: (0.2 * fw) / fh } : { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rong: Math.max(0.01, x1 - x0), cao: Math.max(0.01, y1 - y0) };
      r = thucHien({ loai: 'themHinh', kieu, batDau: a, ketThuc: b, thuocTinh: { ...hop, ...(c === 'elip' ? { doMoNen: 0 } : {}), ...(c === 'khung' || c === 'elip' ? { day: 6 } : {}) } });
    }
    datNhap(null);
    datCongCuVe(null);
    if (r?.idMoi) datChon(r.idMoi);
  };

  const batDauVe = (e: React.PointerEvent) => {
    if (!c) return;
    e.stopPropagation();
    e.preventDefault();
    const p = diemTu(e);
    let ds: Diem[] = [p];
    datNhap(ds);
    const di = (ev: PointerEvent) => {
      const q = diemTu(ev);
      ds = c === 'tu-do' ? [...ds, q] : [p, q];
      datNhap(ds);
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); tao(ds); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  // Tay nắm từng điểm của lớp đường đang chọn.
  const lc = duAn.lop.find((l): l is LopHinh => l.id === chon && l.loai === 'hinh' && laKieuDuong(l.kieu) && !!l.diem && !l.an && l.batDau <= t && t < l.ketThuc);
  const tayNam = lc ? (() => {
    const { g, a, rong, cao } = bienDoi(lc, t);
    const ds0 = lc.diem ?? [];
    // Đường tự do vẽ tay nhiều điểm: chỉ tay nắm hai đầu (đỡ rối), còn lại sửa bằng vẽ lại.
    const chiSo = ds0.length > 16 ? [0, ds0.length - 1] : ds0.map((_, i) => i);
    return chiSo.map((i) => {
      const d = ds0[i];
      const lx = d[0] * rong * fw * g.tiLe, ly = d[1] * cao * fh * g.tiLe;
      return { i, x: g.x * fw + lx * Math.cos(a) - ly * Math.sin(a), y: g.y * fh + lx * Math.sin(a) + ly * Math.cos(a) };
    });
  })() : [];
  const keoDiem = (e: React.PointerEvent, i: number) => {
    if (!lc) return;
    e.stopPropagation();
    e.preventDefault();
    const khoa = `diem-${lc.id}-${i}-${Date.now()}`;
    const { g, a, rong, cao } = bienDoi(lc, t);
    const coKhoaViTri = !!lc.khoa?.some((k) => k.x !== undefined || k.y !== undefined || k.xoay !== undefined || k.tiLe !== undefined);
    const di = (ev: PointerEvent) => {
      const [px, py] = diemTu(ev);
      // Ngược phép biến hình (dời, xoay, phóng) về toạ độ hộp.
      const dx = (px - g.x) * fw, dy = (py - g.y) * fh;
      const lx = (dx * Math.cos(-a) - dy * Math.sin(-a)) / g.tiLe, ly = (dx * Math.sin(-a) + dy * Math.cos(-a)) / g.tiLe;
      const diem = (lc.diem ?? []).map((d, j): Diem => (j === i ? [lx / (rong * fw), ly / (cao * fh)] : d));
      // Không khung hoá vị trí, không xoay ⇒ dựng lại hộp bao cho gọn (ô chọn khớp đường).
      if (!coKhoaViTri && !lc.xoay && !lc.khoa?.some((k) => k.rong !== undefined || k.cao !== undefined)) {
        const abs = diemTuyetDoi({ ...lc, diem });
        thucHien({ loai: 'suaLop', id: lc.id, thayDoi: hopTuDiem(abs) }, khoa);
      } else thucHien({ loai: 'suaLop', id: lc.id, thayDoi: { diem } }, khoa);
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  if (!c && !tayNam.length) return null;
  return (
    <div ref={goc} style={{ position: 'absolute', inset: 0, pointerEvents: c ? 'auto' : 'none', cursor: c ? 'crosshair' : undefined }} onPointerDown={batDauVe} aria-label={c ? 'Vùng vẽ hình' : undefined}>
      {nhap && nhap.length > 1 && (
        <svg width={fw} height={fh} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }} aria-hidden>
          {c === 'duong' || c === 'mui-ten' || c === 'tu-do'
            ? <polyline points={nhap.map((p) => `${p[0] * fw},${p[1] * fh}`).join(' ')} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" />
            : (() => {
              const [p, q] = [nhap[0], nhap[nhap.length - 1]];
              const x = Math.min(p[0], q[0]) * fw, y = Math.min(p[1], q[1]) * fh, w = Math.abs(q[0] - p[0]) * fw, h = Math.abs(q[1] - p[1]) * fh;
              return c === 'elip'
                ? <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" />
                : <rect x={x} y={y} width={w} height={h} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" />;
            })()}
        </svg>
      )}
      {!c && tayNam.length > 0 && (
        <div className="hop-chon" style={{ inset: 0, border: 'none', boxShadow: 'none', cursor: 'default', pointerEvents: 'none' }}>
          {tayNam.map((p) => (
            <span key={p.i} className="tay" style={{ left: p.x - 5, top: p.y - 5, cursor: 'move', pointerEvents: 'auto' }} onPointerDown={(e) => keoDiem(e, p.i)}
              data-goi-y={p.i === 0 ? 'Điểm đầu (đuôi)' : p.i === (lc?.diem?.length ?? 0) - 1 ? 'Điểm cuối (mũi)' : `Điểm ${p.i + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Bảng thuộc tính ──

function Thanh({ nhan, gt, min, max, buoc = 1, hs = 1, donVi = '', doi }: { nhan: string; gt: number; min: number; max: number; buoc?: number; hs?: number; donVi?: string; doi: (v: number) => void }) {
  return (
    <>
      <label>{nhan}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={Math.round((gt * hs) / buoc) * buoc} onChange={(e) => doi(Number(e.target.value) / hs)} aria-label={nhan} />
        <output>{Math.round(gt * hs)}{donVi}</output>
      </div>
    </>
  );
}

function BieuThucLop({ lop, thucHien }: { lop: Lop; thucHien: ThucHien }) {
  const dsThuocTinh = THUOC_TINH_BT.filter((k) => lop.loai === 'hinh' || ['x', 'y', 'xoay', 'doMo', 'tiLe'].includes(k) || (lop.loai === 'anh' && k === 'rong'));
  const [tt, datTt] = useState<ThuocTinhBt>('x');
  const [chu, datChu] = useState('');
  const [loi, datLoi] = useState<string | null>(null);
  const bt = lop.bieuThuc ?? {};
  const kiem = chu.trim() ? phanTich(chu.trim()).loi ?? null : null;
  const dat = () => {
    const r = thucHien({ loai: 'datBieuThuc', id: lop.id, thuocTinh: tt, bieuThuc: chu.trim() || null });
    datLoi(r.loi ?? null);
    if (!r.loi) datChu('');
  };
  return (
    <div className="nhom-tt">
      <h3>Biểu thức</h3>
      <div className="thuoc-tinh">
        {(Object.keys(bt) as ThuocTinhBt[]).map((k) => (
          <div key={k} style={{ display: 'contents' }}>
            <label>{TEN_THUOC_TINH_BT[k]}</label>
            <div className="hang">
              <code style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} data-goi-y={bt[k]}>{bt[k]}</code>
              <button className="nut trong nho" onClick={() => { datTt(k); datChu(bt[k] ?? ''); }}>Sửa</button>
              <button className="nut trong nho" onClick={() => thucHien({ loai: 'datBieuThuc', id: lop.id, thuocTinh: k, bieuThuc: null })}>Bỏ</button>
            </div>
          </div>
        ))}
        <label htmlFor={`bt-tt-${lop.id}`}>Thuộc tính</label>
        <select id={`bt-tt-${lop.id}`} className="o-nhap" value={tt} onChange={(e) => { const k = e.target.value as ThuocTinhBt; datTt(k); datChu(bt[k] ?? ''); }}>
          {dsThuocTinh.map((k) => <option key={k} value={k}>{TEN_THUOC_TINH_BT[k]}</option>)}
        </select>
        <input className="o-nhap rong" value={chu} spellCheck={false} placeholder="vd wiggle(2, 0.01) · sin(time*3)*10 · lop(&quot;l2&quot;).x + 0.1"
          onChange={(e) => datChu(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !kiem) dat(); }} aria-label="Biểu thức" />
        <span className="rong hang" style={{ gap: 6 }}>
          <button className="nut nho" disabled={!!kiem} onClick={dat}>{chu.trim() ? 'Áp biểu thức' : 'Bỏ biểu thức'}</button>
          <span className="goi-y">{kiem ?? loi ?? 'value = giá trị sau khung hoá; time = giây dựng. Không phải JS.'}</span>
        </span>
      </div>
    </div>
  );
}

/** Phần thuộc tính mới của lớp hình + biểu thức cho mọi lớp. Gắn một dòng ở BangThuocTinh. */
export function ThuocTinhHinh({ lop, t, thucHien }: { lop: Lop; t: number; thucHien: ThucHien }) {
  const [dai, datDai] = useState(0.6);
  if (lop.loai !== 'hinh') return <BieuThucLop lop={lop} thucHien={thucHien} />;
  const sua = (thayDoi: Record<string, unknown>, khoa: string | null = null) => thucHien({ loai: 'suaLop', id: lop.id, thayDoi }, khoa);
  const k = lop.kieu;
  const laDuong = laKieuDuong(k);
  const g = noiSuy(lop, t - lop.batDau);
  const coKhoaVe = !!lop.khoa?.some((x) => x.veTu !== undefined || x.veDen !== undefined);
  const veTu = g.veTu ?? 0;
  const veDen = g.veDen ?? 1;
  const datVe = (truong: 'tu' | 'den', v: number) => {
    // Có khoá vẽ dần ⇒ đặt khoá tại đầu phát (auto-key); không thì sửa giá trị tĩnh.
    if (coKhoaVe) thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: truong === 'tu' ? { veTu: v } : { veDen: v } }, `ve-${truong}-${lop.id}`);
    else sua({ veDan: { tu: truong === 'tu' ? v : veTu, den: truong === 'den' ? v : veDen } }, `ve-${truong}-${lop.id}`);
  };
  const moi = k === 'da-giac' || k === 'sao' || laDuong;
  return (
    <>
      <div className="nhom-tt">
        <h3>Hình</h3>
        <div className="thuoc-tinh">
          {(k === 'da-giac' || k === 'sao') && <Thanh nhan={k === 'sao' ? 'Số cánh' : 'Số cạnh'} gt={lop.soCanh ?? 5} min={3} max={24} doi={(v) => sua({ soCanh: v }, `sc-${lop.id}`)} />}
          {k === 'sao' && <Thanh nhan="Độ sâu cánh" gt={lop.trong ?? 0.45} min={10} max={95} hs={100} donVi="%" doi={(v) => sua({ trong: v }, `tr-${lop.id}`)} />}
          {moi && (
            <>
              <label>{laDuong ? 'Màu nét' : 'Màu viền'}</label>
              <div className="hang">
                <input type="color" value={lop.mauVien} onChange={(e) => sua({ mauVien: e.target.value }, `mv2-${lop.id}`)} aria-label="Màu nét" />
                {(!laDuong || lop.kin) && <input type="color" value={lop.mau} onChange={(e) => sua({ mau: e.target.value }, `m2-${lop.id}`)} aria-label="Màu tô" data-goi-y="Màu tô" />}
              </div>
              {(!laDuong || lop.kin) && <Thanh nhan="Độ đục tô" gt={lop.doMoNen} min={0} max={100} hs={100} donVi="%" doi={(v) => sua({ doMoNen: v }, `dn2-${lop.id}`)} />}
            </>
          )}
          {laDuong && (
            <>
              <label>Mũi tên</label>
              <div className="phan-doan">
                <button aria-pressed={!!lop.muiDuoi} onClick={() => sua({ muiDuoi: !lop.muiDuoi })}>Ở đuôi</button>
                <button aria-pressed={!!lop.muiDau} onClick={() => sua({ muiDau: !lop.muiDau })}>Ở mũi</button>
              </div>
            </>
          )}
          {k === 'tu-do' && (
            <>
              <label>Cong mượt</label>
              <div className="hang"><CongTac bat={!!lop.cong} doi={(b) => sua({ cong: b })} nhan="Cong mượt" /></div>
              <label>Khép kín</label>
              <div className="hang"><CongTac bat={!!lop.kin} doi={(b) => sua({ kin: b })} nhan="Khép kín" /></div>
            </>
          )}
          {k !== 'gach' && k !== 'mui-ten' && <Thanh nhan="Nét đứt" gt={lop.netDut ?? 0} min={0} max={80} doi={(v) => sua({ netDut: v }, `nd-${lop.id}`)} />}
        </div>
      </div>
      <div className="nhom-tt">
        <h3>Vẽ dần (trim path)</h3>
        <div className="thuoc-tinh">
          <Thanh nhan="Từ" gt={veTu} min={0} max={100} hs={100} donVi="%" doi={(v) => datVe('tu', v)} />
          <Thanh nhan="Đến" gt={veDen} min={0} max={100} hs={100} donVi="%" doi={(v) => datVe('den', v)} />
          <label htmlFor={`ve-dai-${lop.id}`}>Vẽ trong</label>
          <div className="hang">
            <input id={`ve-dai-${lop.id}`} type="number" className="o-nhap so-nho" min={0.1} max={10} step={0.1} value={dai} onChange={(e) => datDai(Math.max(0.1, Number(e.target.value) || 0.6))} aria-label="Thời gian vẽ (giây)" />
            <span className="goi-y">giây</span>
          </div>
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut nho" onClick={() => thucHien({ loai: 'veDanHinh', id: lop.id, batDau: Math.max(lop.batDau, Math.min(t, lop.ketThuc - 0.1)), dai })}>Vẽ dần từ đầu phát</button>
            {coKhoaVe && <button className="nut trong nho" onClick={() => thucHien({ loai: 'veDanHinh', id: lop.id, bo: true })}>Bỏ vẽ dần</button>}
          </span>
          {coKhoaVe && <span className="rong goi-y">Có khoá vẽ dần (◆ trên timeline): kéo Từ / Đến = đặt khoá ở đầu phát.</span>}
        </div>
      </div>
      <BieuThucLop lop={lop} thucHien={thucHien} />
    </>
  );
}
