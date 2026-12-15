/**
 * Rãnh MULTICAM (J1) trên timeline — nằm ngay trên rãnh video chính: mỗi khối là một đoạn dùng một góc (màu theo góc).
 *   • Bấm khối ⇒ tua tới chỗ bấm (rồi phím 1–4 đổi góc cả đoạn đó, như Final Cut).
 *   • Kéo MÉP TRÁI của khối (chỉ ở điểm chuyển góc, không phải chỗ nối clip) ⇒ dời điểm chuyển, một bước ⌘Z cho cả lần kéo.
 *   • Chuột phải khối ⇒ đổi sang góc kế tiếp.
 * Gắn vào DongThoiGian bằng hai dòng (`TenRanhMulticam`, `HangMulticam`).
 */
import { useMemo } from 'react';
import type { DuAn } from '../../shared/duAn';
import type { KetQuaLenh, Lenh } from '../../shared/lenh';
import { doanMulticam, doiCat } from '../../shared/multicam';
import { MAU_GOC } from './Multicam';

export function TenRanhMulticam({ duAn }: { duAn: DuAn }) {
  if (!duAn.multicam) return null;
  return <div className="ten-ranh phu" data-goi-y="Multicam: phím 1–4 khi phát để cắt góc; kéo mép để dời điểm chuyển"><i style={{ background: 'var(--clip-phu)' }} /><span>Multicam · {duAn.multicam.goc.length} góc</span></div>;
}

export function HangMulticam({ duAn, pps, tua, thucHien }: {
  duAn: DuAn;
  pps: number;
  tua: (t: number) => void;
  thucHien: (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
}) {
  const m = duAn.multicam;
  const doan = useMemo(() => doanMulticam(duAn), [duAn.chuoi, duAn.multicam]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null;
  const laCat = (s: number) => m.cat.some((c) => Math.abs(c.t - s) < 1e-4);
  const keoMep = (e: React.PointerEvent, s0: number) => {
    e.stopPropagation();
    e.preventDefault();
    const x0 = e.clientX;
    const goc = m;
    const khoa = `keo-mc-${s0}-${Date.now()}`;
    const di = (ev: PointerEvent) => thucHien({ loai: 'datCatMulticam', cat: doiCat(goc, s0, s0 + (ev.clientX - x0) / pps) }, khoa);
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };
  const tuaTheoChuot = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).closest('.ranh')!.getBoundingClientRect();
    tua((e.clientX - r.left) / pps);
  };
  return (
    <div className="ranh ranh-phu ranh-multicam" onPointerDown={(e) => { if (e.target === e.currentTarget) tuaTheoChuot(e); }}>
      {doan.map((x) => (
        <div
          key={`${x.i}-${x.s0}`}
          className="khoi-tl multicam"
          style={{ left: x.T0 * pps, width: Math.max(2, (x.T1 - x.T0) * pps), ['--mau-khoi' as string]: MAU_GOC[x.goc - 1], cursor: 'pointer' }}
          onPointerDown={(e) => { if (e.button === 0) tuaTheoChuot(e); }}
          onContextMenu={(e) => { e.preventDefault(); thucHien({ loai: 'chuyenGoc', t: (x.T0 + x.T1) / 2, goc: (x.goc % m.goc.length) + 1, caDoan: true }); }}
          data-goi-y={`Góc ${x.goc} · ${(x.T1 - x.T0).toFixed(1)} s — bấm để tua, phím 1–${m.goc.length} đổi góc đoạn này, chuột phải = góc kế`}
        >
          <span>{x.goc}</span>
          {laCat(x.s0) && <i className="mep trai" onPointerDown={(e) => keoMep(e, x.s0)} data-goi-y="Kéo để dời điểm chuyển góc" />}
        </div>
      ))}
    </div>
  );
}
