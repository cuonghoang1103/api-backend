'use client';
/** Ảnh nhỏ của một chủ đề trong bảng chọn: đúng cảnh của chủ đề đó, đứng yên. Mùa đông vẽ khung có tuyết; "Tắt" là khung trống. */
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import { giaiLe, laLe, tuLuaChon, type LuaChon } from '@/lib/chuDeMua/leHoi';
import { giaiMua } from '@/lib/chuDeMua/logic';
import { ngau, TAU, taoThanh } from './v2/tuyetDong';
import { veThanh } from './v2/veTuyet';

const W = 168, H = 84;
const AnhTet = dynamic(() => import('./canh/CanhTet').then((m) => m.AnhTet), { ssr: false });
const AnhXuan = dynamic(() => import('./canh/CanhXuan').then((m) => m.AnhXuan), { ssr: false });
export default function AnhChuDe({ chon, toi }: { chon: LuaChon; toi: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), { chuDe, le: dat } = tuLuaChon(chon), mua = giaiMua(chuDe), le = laLe(chon) ? chon : giaiLe(dat), dong = mua === 'dong', phao = le === 'namMoi';
  useEffect(() => {
    const v = cv.current, c = v?.getContext('2d'); if (!v || !c) return; v.width = W * 2; v.height = H * 2; c.scale(2, 2); c.clearRect(0, 0, W, H);
    const x = W * 0.14, y = H * 0.56, rw = W * 0.72; c.fillStyle = toi ? '#262a35' : '#ffffff'; c.strokeStyle = toi ? '#3d4354' : '#d8dce6'; c.beginPath(); c.roundRect(x, y, rw, H * 0.24, 7); c.fill(); c.stroke(); c.fillStyle = toi ? '#59607a' : '#c4cad8'; c.beginPath(); c.roundRect(x + 9, y + H * 0.1, rw * 0.46, 3.4, 2); c.fill();
    if (!dong) return; veThanh(c, taoThanh({ x, y, w: rw, bo: 7, tran: 7.5, hat: 11 }, 1), toi); c.fillStyle = toi ? '#e6eefc' : '#7f9fd8'; for (let i = 0; i < 15; i++) { c.globalAlpha = 0.8; c.beginPath(); c.arc(ngau(i, 81) * W, ngau(i, 82) * H * 0.5, 1 + ngau(i, 83) * 1.2, 0, TAU); c.fill(); } c.globalAlpha = 1;
    if (phao) for (const [px, py, r, m] of [[W * 0.28, H * 0.26, 15, '#ff7aa8'], [W * 0.68, H * 0.2, 12, '#ffb52e'], [W * 0.5, H * 0.36, 8, '#5bbcf0']] as const) { c.strokeStyle = m; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(px + Math.cos(a) * r * 0.45, py + Math.sin(a) * r * 0.45); c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); c.stroke(); } }
  }, [dong, phao, toi]);
  return <span aria-hidden="true" style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: `${W} / ${H}`, overflow: 'hidden', backgroundColor: toi ? '#12141b' : '#f6f7f9' }}>{le === 'tet' ? <AnhTet /> : mua === 'xuan' && !le ? <AnhXuan /> : <canvas ref={cv} style={{ display: 'block', width: '100%', height: '100%' }} />}</span>;
}
