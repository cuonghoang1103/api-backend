/**
 * Timeline nhiều rãnh: thước + mốc, các rãnh lớp phủ (trên cùng = vẽ sau cùng), rãnh video (mép cắt đầu/cuối, vùng
 * cắt bỏ), rãnh phụ đề Việt / gốc, rãnh âm thanh. Kéo khối = dời, kéo mép = đổi thời gian; điểm kéo "hít" vào đầu
 * phát, mốc, mép lớp khác và điểm cắt (giữ ⌥ để tắt hít). Mọi thay đổi là lệnh — kéo liên tục chỉ một bước hoàn tác.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CauTg, DuAn, Lop } from '../../shared/duAn';
import { Icon } from '../Hinh';
import { tgChinhXac, type ThucHien } from './TrinhDung';

const CAO_THUOC = 24;
const CAO_RANH = 30;
const BUOC_VACH = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1200];
const PPS_MAX = 240;

const tenVach = (s: number, buoc: number) => {
  const m = Math.floor(s / 60);
  const g = s - m * 60;
  return buoc < 1 ? `${m}:${g.toFixed(1).padStart(4, '0')}` : `${m}:${String(Math.round(g)).padStart(2, '0')}`;
};

const TEN_LOP = (l: Lop) => l.ten || (l.loai === 'chu' ? l.noiDung.split('\n')[0] : l.loai === 'nhan' ? l.kyTu : l.loai === 'anh' ? 'Ảnh' : 'Hình');

export function DongThoiGian({ duAn, thoiLuong, t, tua, chon, datChon, thucHien, io, cauVi, cauGoc, tuQuay }: {
  duAn: DuAn; thoiLuong: number; t: number; tua: (t: number) => void; chon: string | null; datChon: (id: string | null) => void;
  thucHien: ThucHien; io: { vao: number | null; ra: number | null }; cauVi: CauTg[]; cauGoc: CauTg[]; tuQuay: boolean;
}) {
  const cuon = useRef<HTMLDivElement>(null);
  const dau = useRef<HTMLDivElement>(null);
  const [rongNhin, datRongNhin] = useState(800);
  const [cuonX, datCuonX] = useState(0);
  const [zoom, datZoom] = useState(0);
  const [hit, datHit] = useState(true);
  const dai = Math.max(1, thoiLuong);

  useLayoutEffect(() => {
    const el = cuon.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => datRongNhin(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ppsVua = Math.max(0.02, (rongNhin - 24) / dai);
  const pps = ppsVua * Math.pow(Math.max(1, PPS_MAX / ppsVua), zoom);
  const rongTong = dai * pps + 24;
  const buoc = BUOC_VACH.find((b) => b * pps >= 72) ?? 1200;
  const t0 = Math.max(0, cuonX / pps - buoc);
  const t1 = (cuonX + rongNhin) / pps + buoc;

  // Đầu phát chạy ra ngoài vùng nhìn (đang phát / tua bằng phím) ⇒ cuộn theo.
  useEffect(() => {
    const el = cuon.current;
    if (!el) return;
    const x = t * pps;
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 20) el.scrollLeft = Math.max(0, x - el.clientWidth * 0.15);
  }, [t, pps]);

  // Zoom quanh đầu phát.
  const doiZoom = (z: number) => {
    const el = cuon.current;
    const zz = Math.max(0, Math.min(1, z));
    const ppsMoi = ppsVua * Math.pow(Math.max(1, PPS_MAX / ppsVua), zz);
    datZoom(zz);
    if (el) requestAnimationFrame(() => { el.scrollLeft = Math.max(0, t * ppsMoi - (t * pps - el.scrollLeft)); });
  };

  const moc = useMemo(() => {
    const ds = [0, dai, duAn.catDau, ...(duAn.catCuoi !== null ? [duAn.catCuoi] : []), ...duAn.danhDau.map((d) => d.t)];
    for (const c of duAn.catBo) ds.push(c.a, c.b);
    return ds;
  }, [duAn, dai]);

  /** Hít `x` (giây) vào mốc gần nhất trong 8 px. */
  const hitVao = (x: number, boQua: string | null, ev: PointerEvent) => {
    if (!hit || ev.altKey) return x;
    const nguong = 8 / pps;
    let tot = x;
    let kc = nguong;
    const xet = (m: number) => { const d = Math.abs(m - x); if (d < kc) { kc = d; tot = m; } };
    xet(t);
    for (const m of moc) xet(m);
    for (const l of duAn.lop) if (l.id !== boQua) { xet(l.batDau); xet(l.ketThuc); }
    return tot;
  };

  const tuaTheoChuot = (e: React.PointerEvent) => {
    const el = cuon.current!;
    const r = el.getBoundingClientRect();
    const tg = (cx: number) => Math.max(0, Math.min(dai, (cx - r.left + el.scrollLeft) / pps));
    tua(tg(e.clientX));
    const di = (ev: PointerEvent) => tua(tg(ev.clientX));
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  const keoLop = (e: React.PointerEvent, l: Lop, kieu: 'giua' | 'trai' | 'phai') => {
    e.stopPropagation();
    e.preventDefault();
    datChon(l.id);
    const x0 = e.clientX;
    const { batDau: a0, ketThuc: b0 } = l;
    const khoa = `tl-${l.id}-${kieu}`;
    let daDi = false;
    const di = (ev: PointerEvent) => {
      const d = (ev.clientX - x0) / pps;
      if (!daDi && Math.abs(ev.clientX - x0) < 3) return;
      daDi = true;
      if (kieu === 'giua') {
        let a = Math.max(0, a0 + d);
        const aHit = hitVao(a, l.id, ev);
        const bHit = hitVao(a + (b0 - a0), l.id, ev);
        a = aHit !== a ? aHit : bHit !== a + (b0 - a0) ? bHit - (b0 - a0) : a;
        a = Math.max(0, a);
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { batDau: a, ketThuc: a + (b0 - a0) } }, khoa);
      } else if (kieu === 'trai') {
        const a = Math.max(0, Math.min(b0 - 0.1, hitVao(a0 + d, l.id, ev)));
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { batDau: a } }, khoa);
      } else {
        const b = Math.max(a0 + 0.1, hitVao(b0 + d, l.id, ev));
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { ketThuc: b } }, khoa);
      }
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  const keoMepVideo = (e: React.PointerEvent, phia: 'dau' | 'cuoi') => {
    e.stopPropagation();
    e.preventDefault();
    const x0 = e.clientX;
    const g0 = phia === 'dau' ? duAn.catDau : duAn.catCuoi ?? dai;
    const di = (ev: PointerEvent) => {
      const g = Math.max(0, Math.min(dai, hitVao(g0 + (ev.clientX - x0) / pps, null, ev)));
      thucHien(phia === 'dau' ? { loai: 'catDauCuoi', dau: g } : { loai: 'catDauCuoi', cuoi: g }, `cat-${phia}`);
      tua(g);
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  const lopTren = [...duAn.lop].reverse();
  const cuoi = duAn.catCuoi ?? dai;
  const ranh: Array<{ k: string; ten: string; mau: string }> = [
    ...lopTren.map((l) => ({ k: l.id, ten: TEN_LOP(l), mau: l.loai === 'chu' ? 'var(--clip-chu)' : l.loai === 'anh' ? 'var(--clip-anh)' : 'var(--clip-hinh)' })),
    { k: 'video', ten: 'Video', mau: 'var(--clip-video)' },
    ...(cauVi.length ? [{ k: 'pd-vi', ten: 'Phụ đề Việt', mau: 'var(--viet)' }] : []),
    ...(cauGoc.length ? [{ k: 'pd-goc', ten: 'Phụ đề gốc', mau: 'var(--goc)' }] : []),
    { k: 'am', ten: 'Âm thanh', mau: duAn.amThanh.ranh === 'tat' ? 'var(--chu-mo)' : 'var(--viet)' },
  ];
  const x = (s: number) => s * pps;
  const ioA = io.vao !== null && io.ra !== null ? Math.min(io.vao, io.ra) : null;
  const ioB = io.vao !== null && io.ra !== null ? Math.max(io.vao, io.ra) : null;
  const tenAm = duAn.amThanh.ranh === 'tat' ? 'Không tiếng' : tuQuay ? 'Âm thanh gốc' : duAn.amThanh.ranh === 'viGoc' ? 'Việt + giọng gốc' : 'Giọng Việt';

  return (
    <section className="dong-tg" aria-label="Dòng thời gian">
      <div className="cong-cu-tl">
        <button className="nut trong nho" data-goi-y="Bỏ phần trước đầu phát (Q)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'truoc' })}>{Icon.keo(13)} Cắt trước</button>
        <button className="nut trong nho" data-goi-y="Bỏ phần sau đầu phát (W)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'sau' })}>Cắt sau</button>
        <span className="duong-ke" style={{ width: 1, height: 16 }} />
        <button className="nut trong nho" data-goi-y="Đặt mốc (M)" onClick={() => thucHien({ loai: 'themDanhDau', t })}>{Icon.moc(13)} Mốc</button>
        <button className="nut trong nho" aria-pressed={hit} data-goi-y="Hít vào đầu phát, mốc, mép lớp (giữ ⌥ khi kéo để tạm tắt)" onClick={() => datHit(!hit)} style={hit ? { color: 'var(--nhan)' } : undefined}>Hít</button>
        {io.vao !== null && <span className="goi-y so">Vào {tgChinhXac(io.vao)}{io.ra !== null ? ` · Ra ${tgChinhXac(io.ra)} — X để cắt bỏ` : ' — O đặt điểm ra'}</span>}
        <span className="gian" />
        <div className="zoom">
          <button className="nut trong nho vuong" aria-label="Thu nhỏ" onClick={() => doiZoom(zoom - 0.1)}>−</button>
          <input type="range" min={0} max={1000} value={Math.round(zoom * 1000)} onChange={(e) => doiZoom(Number(e.target.value) / 1000)} aria-label="Thu phóng timeline" />
          <button className="nut trong nho vuong" aria-label="Phóng to" onClick={() => doiZoom(zoom + 0.1)}>+</button>
          <button className="nut trong nho" onClick={() => doiZoom(0)} data-goi-y="Xem cả video">Vừa</button>
        </div>
      </div>

      <div className="dau-ranh" ref={dau}>
        <div className="o-thuoc" />
        {ranh.map((r) => (
          <div key={r.k} className="ten-ranh" aria-selected={r.k === chon} onClick={() => { if (duAn.lop.some((l) => l.id === r.k)) datChon(r.k); }} data-goi-y={r.ten}>
            <i style={{ background: r.mau }} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.ten}</span>
          </div>
        ))}
      </div>

      <div
        className="cuon-tl"
        ref={cuon}
        onScroll={(e) => { datCuonX(e.currentTarget.scrollLeft); if (dau.current) dau.current.scrollTop = e.currentTarget.scrollTop; }}
        onWheel={(e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); doiZoom(zoom - e.deltaY * 0.002); } }}
      >
        <div className="noi-tl" style={{ width: rongTong }}>
          <div className="thuoc" onPointerDown={tuaTheoChuot}>
            {(() => {
              const ra = [];
              for (let s = Math.floor(t0 / buoc) * buoc; s <= Math.min(dai, t1); s += buoc) {
                ra.push(<span key={`v${s}`} className="vach lon" style={{ left: x(s) }} />, <span key={`s${s}`} className="so-tg" style={{ left: x(s) }}>{tenVach(s, buoc)}</span>);
                const nho = buoc / 5;
                if (nho * pps >= 8) for (let k = 1; k < 5; k += 1) ra.push(<span key={`n${s}-${k}`} className="vach" style={{ left: x(s + k * nho) }} />);
              }
              return ra;
            })()}
            {duAn.danhDau.map((d) => (
              <span
                key={d.t}
                className={`moc-dd ${d.loai}`}
                style={{ left: x(d.t) }}
                data-goi-y={`${d.ten || 'Mốc'} ${tgChinhXac(d.t)} — nhấp đúp để xoá`}
                onPointerDown={(e) => { e.stopPropagation(); tua(d.t); }}
                onDoubleClick={(e) => { e.stopPropagation(); thucHien({ loai: 'xoaDanhDau', t: d.t, saiSo: 0.001 }); }}
              />
            ))}
          </div>

          {lopTren.map((l) => (
            <div key={l.id} className="ranh" onPointerDown={(e) => { if (e.target === e.currentTarget) { datChon(null); tuaTheoChuot(e); } }}>
              <div
                className={`khoi-tl ${l.loai}${l.an ? ' an' : ''}`}
                aria-selected={l.id === chon}
                style={{ left: x(l.batDau), width: Math.max(4, x(l.ketThuc - l.batDau)) }}
                onPointerDown={(e) => keoLop(e, l, 'giua')}
                data-goi-y={`${TEN_LOP(l)} · ${tgChinhXac(l.batDau)} – ${tgChinhXac(l.ketThuc)}`}
              >
                <span>{TEN_LOP(l)}</span>
                <i className="mep trai" onPointerDown={(e) => keoLop(e, l, 'trai')} />
                <i className="mep phai" onPointerDown={(e) => keoLop(e, l, 'phai')} />
              </div>
            </div>
          ))}

          <div className="ranh" onPointerDown={(e) => { if (e.target === e.currentTarget) tuaTheoChuot(e); }}>
            <div className="khoi-video" style={{ left: x(duAn.catDau), width: Math.max(8, x(cuoi - duAn.catDau)) }} onPointerDown={tuaTheoChuot}>
              <i className="mep trai" data-goi-y="Kéo để cắt đầu" onPointerDown={(e) => keoMepVideo(e, 'dau')} />
              <i className="mep phai" data-goi-y="Kéo để cắt cuối" onPointerDown={(e) => keoMepVideo(e, 'cuoi')} />
            </div>
            {duAn.catBo.map((c) => (
              <div
                key={`${c.a}-${c.b}`}
                className="vung-cat"
                style={{ left: x(c.a), width: Math.max(2, x(c.b - c.a)) }}
                data-goi-y={`Đã cắt bỏ ${tgChinhXac(c.a)} – ${tgChinhXac(c.b)} — nhấp đúp để khôi phục`}
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={() => thucHien({ loai: 'giuLaiDoan', a: c.a, b: c.b })}
              />
            ))}
          </div>

          {cauVi.length > 0 && (
            <div className="ranh" onPointerDown={tuaTheoChuot}>
              {cauVi.filter((c) => c.ketThuc >= t0 && c.batDau <= t1).map((c, i) => (
                <div key={i} className="cau-tl viet" style={{ left: x(c.batDau), width: Math.max(2, x(c.ketThuc - c.batDau) - 1) }} data-goi-y={c.chu}>{c.chu}</div>
              ))}
            </div>
          )}
          {cauGoc.length > 0 && (
            <div className="ranh" onPointerDown={tuaTheoChuot}>
              {cauGoc.filter((c) => c.ketThuc >= t0 && c.batDau <= t1).map((c, i) => (
                <div key={i} className="cau-tl goc" style={{ left: x(c.batDau), width: Math.max(2, x(c.ketThuc - c.batDau) - 1) }} data-goi-y={c.chu}>{c.chu}</div>
              ))}
            </div>
          )}

          <div className="ranh" onPointerDown={tuaTheoChuot}>
            <div className={`khoi-am ${duAn.amThanh.ranh === 'tat' ? 'tat' : duAn.amThanh.ranh === 'viGoc' ? 'goc' : 'viet'}`} style={{ left: x(duAn.catDau), width: Math.max(8, x(cuoi - duAn.catDau)) }}>
              {tenAm}{duAn.amThanh.ranh !== 'tat' && duAn.amThanh.amLuong !== 1 ? ` · ${Math.round(duAn.amThanh.amLuong * 100)}%` : ''}
            </div>
          </div>

          {/* Phần bị cắt (ngoài đầu/cuối + cắt bỏ) phủ tối mọi rãnh để thấy ngay bản dựng gồm những gì. */}
          <div className="ngoai-cat" style={{ left: 0, width: x(duAn.catDau), top: CAO_THUOC }} />
          <div className="ngoai-cat" style={{ left: x(cuoi), width: Math.max(0, x(dai - cuoi)), top: CAO_THUOC }} />
          {duAn.catBo.map((c) => <div key={`n${c.a}`} className="ngoai-cat" style={{ left: x(c.a), width: x(c.b - c.a), top: CAO_THUOC + (lopTren.length + 1) * CAO_RANH }} />)}
          {ioA !== null && ioB !== null && <div className="moc-io" style={{ left: x(ioA), width: Math.max(1, x(ioB - ioA)), top: CAO_THUOC }} />}
          {io.vao !== null && io.ra === null && <div className="moc-io" style={{ left: x(io.vao), width: 1, top: CAO_THUOC }} />}
          {duAn.danhDau.map((d) => <div key={`l${d.t}`} className={`vach-dd ${d.loai}`} style={{ left: x(d.t) }} />)}
          <div className="dau-phat" style={{ left: x(t) }} />
        </div>
      </div>
    </section>
  );
}
