'use client';

/**
 * Lời bài hát chạy theo nhạc: đọc, dán LRC, hoặc dán lời thường rồi GÕ THEO NHỊP để gắn giờ. Thanh dưới luôn có nút phát và
 * thanh tua. Chỉ quản trị sửa được (máy chủ chặn `requireRole`).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { toast } from 'sonner';
import { useMusicStore } from '@/store/musicStore';
import { useLaAdminNhac } from '@/hooks/useNhacAdmin';
import { useDeleteLyrics, useSaveLyrics, useTrackLyrics } from '@/hooks/useMusicQueries';
import { chiaLrc, ganNhip, mocLrc, thanhLrc, type DongGo } from '@/lib/nhac/lrc';
import ThanhTruot from './ThanhTruot';

const gio = (t: number) => (Number.isFinite(t) && t > 0 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00');

export default function KhungLoi({ open, onClose, trackId, title, artist }: { open: boolean; onClose: () => void; trackId: number | null; title: string; artist: string }) {
  const laChu = useLaAdminNhac();
  const { currentTime, duration, isPlaying, togglePlay, setCurrentTime, setIsSeeking } = useMusicStore();
  const { data: loi, isLoading } = useTrackLyrics(trackId, open);
  const luu = useSaveLyrics(); const xoa = useDeleteLyrics();
  const [che, setChe] = useState<'doc' | 'sua' | 'go'>('doc');
  const [chu, setChu] = useState('');
  const [go, setGo] = useState<DongGo[]>([]);
  const [i, setI] = useState(0);
  const hop = useRef<HTMLDivElement>(null);
  const dangHat = useRef<HTMLButtonElement>(null);

  const dong = useMemo(() => (Array.isArray(loi?.synced) ? loi.synced : []), [loi]);
  const coGio = loi?.format === 'synced' && dong.length > 0;
  const vt = useMemo(() => { let k = -1; if (coGio) for (let j = 0; j < dong.length && dong[j]!.t <= currentTime + 0.15; j++) k = j; return k; }, [coGio, dong, currentTime]);

  useEffect(() => { setChe('doc'); }, [trackId, open]);
  useEffect(() => { if (open) hop.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open || che !== 'doc') return;
    dangHat.current?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [vt, open, che]);

  if (!open) return null;

  const ghi = async (synced: Array<{ t: number; text: string }>, plain: string) => {
    if (!trackId) return;
    if (!synced.length && !plain.trim()) { toast.error('Chưa có dòng lời nào để lưu.'); return; }
    try { await luu.mutateAsync({ trackId, ...(synced.length ? { synced } : { plain }) }); toast.success('Đã lưu lời'); setChe('doc'); }
    catch (e) { toast.error((e as Error).message || 'Chưa lưu được lời'); }
  };
  const batDauGo = () => {
    const { dong: d, thuong } = chiaLrc(chu);
    const ds = thuong.length ? thuong : d.map((x) => x.text);
    if (!ds.length) { toast.error('Dán lời vào ô trước đã.'); return; }
    setGo(ds.map((text) => ({ text, t: null }))); setI(0); setChe('go'); setCurrentTime(0); useMusicStore.getState().play();
  };
  const gan = () => { if (i >= go.length) return; setGo((g) => ganNhip(g, i, useMusicStore.getState().currentTime)); setI(i + 1); };
  const lui = () => { if (i <= 0) return; const t = go[i - 1]!.t ?? 0; setGo((g) => ganNhip(g, i - 1, null)); setI(i - 1); setCurrentTime(Math.max(0, t - 2)); };

  return (
    <div
      ref={hop} role="dialog" aria-modal="true" aria-label="Lời bài hát" tabIndex={-1} data-tren-youtube
      className="fixed inset-0 z-[200] flex flex-col outline-none" style={{ background: '#0b1020', color: '#f8fafc' }}
      onKeyDown={(e) => {
        const oNhap = /^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName);
        if (e.key === 'Escape') { e.stopPropagation(); if (che === 'doc') onClose(); else setChe('doc'); return; }
        if (che === 'go' && !oNhap) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); gan(); }
          if (e.key === 'Backspace') { e.preventDefault(); lui(); }
        }
      }}
    >
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{title}</p><p className="truncate text-xs text-slate-400">{artist}</p></div>
        {laChu && che === 'doc' && <button type="button" className="nhac-nut-toi" onClick={() => { setChu(coGio ? thanhLrc(dong) : loi?.plain ?? ''); setChe('sua'); }}>{loi ? 'Sửa lời' : 'Thêm lời'}</button>}
        <button type="button" className="nhac-nut-toi" onClick={onClose} aria-label="Đóng lời bài hát"><X className="h-4 w-4" aria-hidden /></button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {che === 'sua' && (
          <div className="mx-auto flex h-full max-w-2xl flex-col gap-3 py-5">
            <label htmlFor="o-loi" className="text-sm text-slate-300">Dán lời thường, hoặc LRC dạng <code>[01:23.45] câu hát</code>.</label>
            <textarea id="o-loi" value={chu} onChange={(e) => setChu(e.target.value)} spellCheck={false} className="min-h-[40vh] flex-1 rounded-xl border border-white/15 bg-black/30 p-4 text-base leading-relaxed outline-none focus:border-violet-400" />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="nhac-nut-toi" data-chinh disabled={luu.isPending} onClick={() => { const r = chiaLrc(chu); void ghi(r.dong, r.thuong.join('\n')); }}>{luu.isPending ? 'Đang lưu…' : 'Lưu'}</button>
              <button type="button" className="nhac-nut-toi" onClick={batDauGo}>Gõ theo nhịp để gắn giờ</button>
              <button type="button" className="nhac-nut-toi" onClick={() => setChe('doc')}>Thôi</button>
              {loi && <button type="button" className="nhac-nut-toi ml-auto" onClick={() => { if (trackId) xoa.mutateAsync({ trackId }).then(() => { toast.success('Đã xoá lời'); setChe('doc'); }).catch(() => toast.error('Chưa xoá được lời')); }}>Xoá lời</button>}
            </div>
          </div>
        )}
        {che === 'go' && (
          <div className="mx-auto max-w-2xl py-8 text-center">
            <p className="text-sm text-slate-400">Nhấn Enter hoặc phím cách đúng lúc câu bắt đầu. Backspace để làm lại câu trước.</p>
            <p className="mt-10 min-h-[1.5em] text-base text-slate-500">{go[i - 1]?.text}</p>
            <p className="my-3 min-h-[1.3em] text-2xl font-semibold sm:text-3xl" aria-live="polite">{go[i]?.text ?? 'Xong, bấm Lưu.'}</p>
            <p className="min-h-[1.5em] text-base text-slate-500">{go[i + 1]?.text}</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button type="button" className="nhac-nut-toi" data-chinh disabled={i >= go.length} onClick={gan}>Gắn giờ câu này ({i}/{go.length})</button>
              <button type="button" className="nhac-nut-toi" disabled={i === 0} onClick={lui}>Lùi một câu</button>
              <button type="button" className="nhac-nut-toi" disabled={i === 0 || luu.isPending} onClick={() => void ghi(go.filter((d): d is { text: string; t: number } => d.t !== null).sort((a, b) => a.t - b.t), '')}>{i < go.length ? `Lưu ${i} câu đã gắn` : 'Lưu'}</button>
              <button type="button" className="nhac-nut-toi" onClick={() => { setChu(go.map((d) => (d.t === null ? d.text : `[${mocLrc(d.t)}] ${d.text}`)).join('\n')); setChe('sua'); }}>Về ô sửa</button>
            </div>
          </div>
        )}
        {che === 'doc' && (isLoading ? <p className="py-24 text-center text-sm text-slate-400">Đang tải lời…</p>
          : coGio ? (
            <div className="mx-auto max-w-2xl space-y-1 py-[30vh] text-center">
              {dong.map((d, j) => (
                <button key={`${d.t}-${j}`} ref={j === vt ? dangHat : undefined} type="button" aria-current={j === vt || undefined} onClick={() => setCurrentTime(d.t)}
                  className={`block w-full rounded-lg px-3 py-1.5 font-semibold transition-colors ${j === vt ? 'text-2xl text-white' : 'text-lg text-slate-500 hover:text-slate-300'}`}>{d.text}</button>
              ))}
            </div>
          ) : loi?.plain ? <p className="mx-auto max-w-2xl whitespace-pre-wrap py-10 text-center text-lg leading-loose">{loi.plain}</p>
          : <p className="py-24 text-center text-sm text-slate-400">{laChu ? 'Bài này chưa có lời. Bấm “Thêm lời” ở trên.' : 'Bài này chưa có lời.'}</p>)}
      </div>

      <footer className="flex items-center gap-3 border-t border-white/10 px-4 py-3" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>
        <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Tạm dừng' : 'Phát'} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
          {isPlaying ? <Pause className="h-5 w-5" fill="currentColor" aria-hidden /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden />}
        </button>
        <span className="w-10 text-right text-xs tabular-nums text-slate-400">{gio(currentTime)}</span>
        <ThanhTruot className="flex-1" giaTri={currentTime} toiDa={duration} buoc={5} nhan="Vị trí bài hát" chu={`${gio(currentTime)} trên ${gio(duration)}`} onDoi={setCurrentTime} onKeo={setIsSeeking} />
        <span className="w-10 text-xs tabular-nums text-slate-400">{gio(duration)}</span>
      </footer>
    </div>
  );
}
