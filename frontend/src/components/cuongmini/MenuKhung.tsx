'use client';

/** Nút "⋯" trên đầu khung CuongMini: ẩn robot ở góc màn hình, bật tắt tiếng tuyết, tới khối cài đặt CuongMini. Trước 24/12/2026 các nút này nằm cạnh robot, bấm nhầm là mất. */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { EyeOff, MoreHorizontal, Settings, Volume2, VolumeX } from 'lucide-react';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';
import { useNutNoiStore } from './nutNoiStore';
import { anCuongMini } from './anHien';
import { useTiengRobot } from './tieng/useTiengRobot';

export default function MenuKhung({ onDong }: { onDong: () => void }) {
  const en = useNgonNguGiaSu() === 'en'; const L = (vi: string, e: string) => (en ? e : vi); const [mo, datMo] = useState(false); const ref = useRef<HTMLDivElement>(null); const tieng = useNutNoiStore((s) => s.tieng); const loa = useTiengRobot();
  useEffect(() => {
    if (!mo) return undefined;
    const ngoai = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) datMo(false); }; const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); datMo(false); } };
    document.addEventListener('pointerdown', ngoai); document.addEventListener('keydown', phim, true); return () => { document.removeEventListener('pointerdown', ngoai); document.removeEventListener('keydown', phim, true); };
  }, [mo]);
  return (
    <div ref={ref} className="cmk-menu">
      <button type="button" className="gsb-nut-tron" aria-haspopup="menu" aria-expanded={mo} onClick={() => datMo((v) => !v)} title={L('Tuỳ chọn', 'Options')} aria-label={L('Tuỳ chọn CuongMini', 'CuongMini options')}><MoreHorizontal className="h-4 w-4" /></button>
      {mo && (
        <div role="menu" className="cmk-menu-bang">
          <button type="button" role="menuitemcheckbox" aria-checked={loa.bat} onClick={() => { loa.doi(); datMo(false); }}>{loa.bat ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}{loa.bat ? L('Tắt tiếng CuongMini', 'Mute CuongMini') : L('Bật tiếng CuongMini', 'Unmute CuongMini')}</button>
          {tieng && <button type="button" role="menuitemcheckbox" aria-checked={tieng.bat} onClick={() => { tieng.doi(); datMo(false); }}>{tieng.bat ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}{tieng.bat ? L('Tắt tiếng tuyết rơi', 'Turn off the snow sound') : L('Bật tiếng tuyết rơi', 'Turn on the snow sound')}</button>}
          <Link role="menuitem" href="/settings/appearance#cuongmini" onClick={() => { datMo(false); onDong(); }}><Settings size={16} aria-hidden />{L('Cài đặt CuongMini', 'CuongMini settings')}</Link>
          <button type="button" role="menuitem" onClick={() => { datMo(false); onDong(); anCuongMini(en); }}><EyeOff size={16} aria-hidden />{L('Ẩn CuongMini ở góc màn hình', 'Hide CuongMini from the corner')}</button>
        </div>
      )}
    </div>
  );
}
