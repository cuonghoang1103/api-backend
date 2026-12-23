'use client';
/** Ảnh xem trước của một chủ đề trong bảng chọn: vẽ đúng phông, thứ đọng và thứ rơi của chủ đề đó, một lần, đứng yên. */
import { useEffect, useRef } from 'react';
import { giaiLe, laLe, tuLuaChon, type LuaChon } from '@/lib/chuDeMua/leHoi';
import { giaiMua } from '@/lib/chuDeMua/logic';
import { layBo } from './v2/boLe';
import { veDay } from './v2/dayTrangTri';
import { dat, layHinh } from './v2/hinhVat';
import { ANH_SANG, DAM, vePhong } from './v2/vePhong';
import { ngau, TAU, taoThanh } from './v2/tuyetDong';
import { veDongVat } from './v2/veDong';
import { veThanh } from './v2/veTuyet';

export default function AnhChuDe({ chon, toi, w = 168, h = 84 }: { chon: LuaChon; toi: boolean; w?: number; h?: number }) {
  const cv = useRef<HTMLCanvasElement>(null), { chuDe, le: dat_ } = tuLuaChon(chon), mua = giaiMua(chuDe), le = laLe(chon) ? chon : giaiLe(dat_), bo = mua ? layBo(mua, le) : null, k = toi ? 0 : 1;
  useEffect(() => {
    const v = cv.current, c = v?.getContext('2d'); if (!v || !c) return; const D = 2; v.width = w * D; v.height = h * D; c.scale(D, D); c.clearRect(0, 0, w, h);
    if (bo?.phong) { const p = document.createElement('canvas'); vePhong(p, bo.phong, w * 2, h * 1.7, toi); c.globalAlpha = Math.min(1, DAM[bo.phong][k] * 1.8); c.drawImage(p, 0, h - h * 0.85, w, h * 0.85); c.globalAlpha = 1; }
    const x = w * 0.14, y = h * 0.56, rw = w * 0.72; c.fillStyle = toi ? '#262a35' : '#ffffff'; c.strokeStyle = toi ? '#3d4354' : '#d8dce6'; c.beginPath(); c.roundRect(x, y, rw, h * 0.24, 7); c.fill(); c.stroke(); c.fillStyle = toi ? '#59607a' : '#c4cad8'; c.beginPath(); c.roundRect(x + 9, y + h * 0.1, rw * 0.46, 3.4, 2); c.fill();
    if (bo?.dong) { const t = taoThanh({ x, y, w: rw, bo: 7, tran: 7.5, hat: 11 }, 1); if (bo.dong === 'tuyet') veThanh(c, t, toi); else veDongVat(c, t, bo.dong, toi); }
    if (bo?.roi) for (let i = 0; i < 13; i++) { const px = ngau(i, 81) * w, py = ngau(i, 82) * h * 0.5; if (bo.roi === 'tuyet') { c.fillStyle = toi ? '#e6eefc' : '#7f9fd8'; c.globalAlpha = 0.8; c.beginPath(); c.arc(px, py, 1 + ngau(i, 83) * 1.2, 0, TAU); c.fill(); } else dat(c, layHinh(bo.roi, i, bo.coRoi), px, py, 8 + ngau(i, 83) * 3, ngau(i, 84) * TAU); } c.globalAlpha = 1;
    if (chon === 'quocLe') { const f = 42, fx = (w - f) / 2, fy = 8; c.fillStyle = '#c9a24a'; c.fillRect(fx - 2, fy - 2, 2, y - fy + 2); c.fillStyle = '#da251d'; c.fillRect(fx, fy, f, (f * 2) / 3); c.fillStyle = '#ffff00'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - TAU / 4, r = (i % 2 ? 0.0764 : 0.2) * f; c[i ? 'lineTo' : 'moveTo'](fx + f / 2 + Math.cos(a) * r, fy + f / 3 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    if (bo?.canvas === 'phao') for (const [px, py, r, m] of [[w * 0.28, h * 0.26, 15, '#ff7aa8'], [w * 0.68, h * 0.2, 12, '#ffb52e'], [w * 0.5, h * 0.36, 8, '#5bbcf0']] as const) { c.strokeStyle = m; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(px + Math.cos(a) * r * 0.45, py + Math.sin(a) * r * 0.45); c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); c.stroke(); } }
    if (!bo?.day) return; let huy = false; const d = veDay(bo.day, toi, true); for (const u of [d.nen, ...d.sang.slice(0, 1)]) { const im = new Image(); im.onload = () => { if (!huy) for (let x2 = 0; x2 < w; x2 += d.rong) c.drawImage(im, x2, 0, d.rong, d.cao); }; im.src = u; } return () => { huy = true; };
  }, [bo, chon, toi, w, h, k]);
  return <canvas ref={cv} aria-hidden="true" style={{ display: 'block', width: '100%', aspectRatio: `${w} / ${h}`, backgroundColor: toi ? '#12141b' : '#f6f7f9', backgroundImage: bo?.phong ? ANH_SANG[bo.phong][k] : undefined }} />;
}
