/**
 * Màu nâng cao (cả video): đường cong (curves), bánh xe màu 3 vùng, HSL theo dải màu, làm mịn da + scopes
 * (histogram RGB + waveform độ sáng) đo trên KHUNG THẬT dựng bằng ffmpeg — đúng như bản xuất.
 */
import { useEffect, useRef, useState } from 'react';
import { DAI_MAU, DUONG_CONG_SAN, type DaiMau, type MauToanBai } from '../../shared/hieuUng';
import type { DuAn } from '../../shared/duAn';
import type { ThucHien } from './TrinhDung';
import { Truot } from './BangHieuUng';

type Ba = [number, number, number];
const KHONG: Ba = [0, 0, 0];
const VUNG: Array<{ k: 'toi' | 'trung' | 'sang'; ten: string }> = [{ k: 'toi', ten: 'Vùng tối' }, { k: 'trung', ten: 'Vùng giữa' }, { k: 'sang', ten: 'Vùng sáng' }];

/** Điểm trên bánh xe (góc = sắc độ, bán kính = lượng) ⇒ đẩy [r, g, b] cân bằng quanh 0. */
export function banhXeSangRgb(goc: number, ban: number): Ba {
  const k = (lech: number) => Math.cos(goc - lech) * ban;
  return [k(0), k((2 * Math.PI) / 3), k((4 * Math.PI) / 3)].map((x) => Math.round(x * 100) / 100) as Ba;
}
function rgbSangBanhXe(v: Ba): { x: number; y: number } {
  // Ngược gần đúng: vectơ tổng của ba trục màu.
  const x = v[0] + v[1] * Math.cos((2 * Math.PI) / 3) + v[2] * Math.cos((4 * Math.PI) / 3);
  const y = v[1] * Math.sin((2 * Math.PI) / 3) + v[2] * Math.sin((4 * Math.PI) / 3);
  return { x: (x * 2) / 3, y: (y * 2) / 3 };
}

function BanhXe({ ten, gt, doi }: { ten: string; gt: Ba; doi: (v: Ba) => void }) {
  const p = rgbSangBanhXe(gt);
  const R = 34;
  const chon = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / R;
    const dy = (e.clientY - r.top - r.height / 2) / R;
    const ban = Math.min(1, Math.hypot(dx, dy));
    doi(ban < 0.06 ? KHONG : banhXeSangRgb(Math.atan2(dy, dx), ban));
  };
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 2 }}>
      <svg width={R * 2 + 4} height={R * 2 + 4} viewBox={`${-R - 2} ${-R - 2} ${R * 2 + 4} ${R * 2 + 4}`} role="slider" aria-label={ten}
        aria-valuetext={gt.join(', ')} style={{ cursor: 'crosshair', touchAction: 'none' }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); chon(e); }} onPointerMove={(e) => { if (e.buttons) chon(e); }} onDoubleClick={() => doi(KHONG)}>
        <circle r={R} fill="url(#ctlt-banh-xe)" opacity={0.75} />
        <defs>
          <radialGradient id="ctlt-banh-xe"><stop offset="0%" stopColor="#888" /><stop offset="100%" stopColor="#888" stopOpacity={0.2} /></radialGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={Math.cos((i * Math.PI) / 3) * (R - 4)} cy={Math.sin((i * Math.PI) / 3) * (R - 4)} r={3} fill={['#f44', '#fd4', '#4f4', '#4ff', '#44f', '#f4f'][i]} />)}
        <circle cx={p.x * R} cy={p.y * R} r={4} fill="none" stroke="currentColor" strokeWidth={2} />
      </svg>
      <small className="goi-y">{ten}</small>
    </div>
  );
}

/** Histogram RGB + waveform độ sáng của một ảnh (data URL). */
function Scopes({ url }: { url: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const w = 160;
      const h = Math.max(1, Math.round((img.height / img.width) * w));
      const o = document.createElement('canvas');
      o.width = w; o.height = h;
      const c0 = o.getContext('2d')!;
      c0.drawImage(img, 0, 0, w, h);
      const px = c0.getImageData(0, 0, w, h).data;
      const hist = [new Array(64).fill(0), new Array(64).fill(0), new Array(64).fill(0)];
      const wf = new Array(w * 64).fill(0);
      for (let i = 0; i < px.length; i += 4) {
        for (let k = 0; k < 3; k += 1) hist[k][px[i + k] >> 2] += 1;
        const y = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) | 0;
        wf[((i / 4) % w) * 64 + (y >> 2)] += 1;
      }
      const c = cv.current?.getContext('2d');
      if (!c) return;
      c.clearRect(0, 0, 320, 80);
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 0, 320, 80);
      const max = Math.max(1, ...hist.flat());
      c.globalCompositeOperation = 'lighter';
      ['#e33', '#3d3', '#36f'].forEach((m, k) => { c.fillStyle = m; hist[k].forEach((v, j) => { const hh = (v / max) * 76; c.fillRect(j * 2.5, 80 - hh, 2.5, hh); }); });
      c.globalCompositeOperation = 'source-over';
      const mw = Math.max(1, ...wf) * 0.35;
      for (let x = 0; x < w; x += 1) for (let j = 0; j < 64; j += 1) { const v = wf[x * 64 + j]; if (v) { c.fillStyle = `rgba(200,255,200,${Math.min(1, v / mw)})`; c.fillRect(160 + x, 78 - j * 1.2, 1, 1.2); } }
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(160, 0, 1, 80);
    };
    img.src = url;
  }, [url]);
  return <canvas ref={cv} width={320} height={80} aria-label="Histogram RGB và waveform độ sáng" style={{ width: '100%', borderRadius: 4 }} />;
}

export function MauNangCao({ duAn, thucHien, layKhung }: { duAn: DuAn; thucHien: ThucHien; layKhung: () => Promise<string | null> }) {
  const m = duAn.mau;
  const dat = (x: Partial<MauToanBai>, khoa?: string) => thucHien({ loai: 'datMau', thayDoi: x }, khoa ?? null);
  const [dai, datDai] = useState<DaiMau>('do');
  const [anh, datAnh] = useState<string | null>(null);
  const [dang, datDang] = useState(false);
  const bx = m.banhXe ?? { toi: KHONG, trung: KHONG, sang: KHONG };
  const h = m.hsl?.[dai] ?? { sac: 0, bao: 0, sang: 0 };
  const datHsl = (x: Partial<typeof h>) => dat({ hsl: { ...(m.hsl ?? {}), [dai]: { ...h, ...x } } }, `mau-hsl-${dai}`);
  const doScope = async () => { datDang(true); datAnh(await layKhung()); datDang(false); };
  useEffect(() => { if (anh) void doScope(); /* đổi màu ⇒ đo lại */ }, [JSON.stringify(m)]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <h3 style={{ padding: '6px 0 0' }}>Đường cong</h3>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut trong nho" aria-pressed={!m.duongCong} onClick={() => dat({ duongCong: [] })}>Thẳng</button>
        {Object.entries(DUONG_CONG_SAN).map(([k, v]) => (
          <button key={k} className="nut trong nho" aria-pressed={JSON.stringify(m.duongCong) === JSON.stringify(v.diem)} onClick={() => dat({ duongCong: v.diem })}>{v.ten}</button>
        ))}
      </div>
      <h3 style={{ padding: '6px 0 0' }}>Bánh xe màu</h3>
      <div className="hang" style={{ gap: 8, justifyContent: 'space-around' }}>
        {VUNG.map((v) => <BanhXe key={v.k} ten={v.ten} gt={bx[v.k]} doi={(x) => dat({ banhXe: { ...bx, [v.k]: x } }, `mau-bx-${v.k}`)} />)}
      </div>
      <span className="goi-y">Kéo trong vòng để đẩy màu, bấm đúp để về giữa. Vd: vùng tối ngả lam + vùng sáng ấm = teal &amp; cam.</span>
      <h3 style={{ padding: '6px 0 0' }}>HSL theo dải màu</h3>
      <div className="phan-doan" style={{ flexWrap: 'wrap' }}>
        {(Object.keys(DAI_MAU) as DaiMau[]).map((k) => <button key={k} aria-pressed={dai === k} onClick={() => datDai(k)}>{DAI_MAU[k].ten}</button>)}
      </div>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <Truot nhan="Sắc độ" gt={h.sac} min={-60} max={60} buoc={1} hs={1} donVi="°" doi={(v) => datHsl({ sac: v })} />
        <Truot nhan="Bão hoà" gt={h.bao} min={-1} max={1} doi={(v) => datHsl({ bao: v })} />
        <Truot nhan="Độ sáng" gt={h.sang} min={-1} max={1} doi={(v) => datHsl({ sang: v })} />
        <Truot nhan="Làm mịn da" gt={m.lamMin ?? 0} min={0} max={1} doi={(v) => dat({ lamMin: v }, 'mau-min')} />
      </div>
      <h3 style={{ padding: '6px 0 0' }}>Scopes</h3>
      <button className="nut nho" disabled={dang} onClick={() => void doScope()}>{dang ? 'Đang dựng khung…' : anh ? 'Đo lại ở đầu phát' : 'Đo histogram + waveform ở đầu phát'}</button>
      {anh && <Scopes url={anh} />}
      {anh && <span className="goi-y">Trái: histogram R/G/B · Phải: waveform độ sáng (trên = trắng). Đo trên khung thật đã áp màu.</span>}
    </>
  );
}
