'use client';

import { BiaPixel } from '@/components/music/pixel';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useMusicStore } from '@/store/musicStore';
import { useKhoiPhucNhac } from '@/hooks/useKhoiPhucNhac';
import { laBaiYouTube } from '@/hooks/useNhacAdmin';
import CyberAudioVisualizer from '@/components/music/CyberAudioVisualizer';
import GhiCong from '@/components/music/GhiCong';
import KhungLoi from '@/components/music/KhungLoi';
import ListenTogether from '@/components/music/ListenTogether';
import NutCaiDatNghe from '@/components/music/NutCaiDatNghe';
import OYouTube from '@/components/music/OYouTube';
import ShareTrackModal from '@/components/music/ShareTrackModal';
import ThanhTruot from '@/components/music/ThanhTruot';

const gio = (t: number) => (Number.isFinite(t) && t > 0 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00');

export default function NowPlayingPage() {
  const s = useMusicStore();
  const { dangTai } = useKhoiPhucNhac();
  const [bang, setBang] = useState<'loi' | 'chia-se' | 'thong-tin' | null>(null);
  const [biaHong, setBiaHong] = useState<string | null>(null);
  const bai = s.currentTrack;
  const bia = bai?.coverImage?.startsWith('http') && biaHong !== bai.id ? bai.coverImage : '';
  const oThongTin = useRef<HTMLDListElement>(null);
  // Bảng nằm dưới hàng nút ⇒ mở ra thì kéo tới, không thì bấm xong như không có gì xảy ra.
  useEffect(() => { if (bang === 'thong-tin') oThongTin.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [bang]);
  const doi = (b: typeof bang) => setBang((v) => (v === b ? null : b));
  const RepeatIcon = s.repeatMode === 'one' ? Repeat1 : Repeat;
  const lap = { none: 'Lặp: tắt', all: 'Lặp cả danh sách', one: 'Lặp một bài' }[s.repeatMode];

  return (
    // `overflow-clip`, không `overflow-hidden`: hidden vẫn cho cuộn bằng mã nên cả trang bị đẩy lệch khi mở bảng (MUS-04).
    <div className="nhac-toi-luon relative min-h-screen overflow-clip" style={{ background: 'linear-gradient(135deg,#0f172a,#1e1b4b 45%,#0f172a)', color: '#f8fafc' }}>
      {bia && <div aria-hidden className="absolute inset-0 opacity-45" style={{ backgroundImage: `linear-gradient(rgba(11,16,32,.35),rgba(11,16,32,.95)),url("${encodeURI(bia)}")`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(70px)' }} />}

      <div className="relative z-10 flex min-h-screen flex-col pt-16">
        <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 py-4 sm:px-6">
          <Link href="/music" className="nhac-nut-toi"><ArrowLeft className="h-4 w-4" aria-hidden /> <span className="sr-only sm:not-sr-only">Về thư viện</span></Link>
          {bai && (
            <div className="contents sm:ml-auto sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              <ListenTogether onOpen={() => setBang(null)} />
              <button type="button" className="nhac-nut-toi" onClick={() => doi('loi')}>Lời</button>
              <button type="button" className="nhac-nut-toi" onClick={() => doi('chia-se')}>Chia sẻ</button>
              <button type="button" className="nhac-nut-toi" aria-expanded={bang === 'thong-tin'} onClick={() => doi('thong-tin')}>Thông tin</button>
            </div>
          )}
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-32 md:gap-6 pt-4 sm:px-6">
          {!bai ? (
            <div className="text-center">
              <p className="text-base text-slate-300">{dangTai ? 'Đang mở lại bài đang nghe…' : 'Chưa chọn bài nào.'}</p>
              {!dangTai && <Link href="/music" className="nhac-nut-toi mt-4" data-chinh>Chọn bài trong thư viện</Link>}
            </div>
          ) : (
            <>
              {laBaiYouTube(bai) ? <OYouTube className="w-full max-w-xl" />
                : bia ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={bia} alt="" className="nhac-bia aspect-square w-[min(300px,70vw,27vh)] md:w-[min(300px,70vw)] rounded-3xl object-cover shadow-2xl" onError={() => setBiaHong(bai.id)} />
                ) : <div className="flex aspect-square w-[min(300px,70vw,27vh)] md:w-[min(300px,70vw)] overflow-hidden rounded-3xl shadow-2xl" aria-hidden><BiaPixel bai={bai} /></div>}

              <div className="max-w-xl text-center">
                <h1 className="text-balance text-2xl font-bold sm:text-3xl">{bai.title}</h1>
                <p className="mt-1.5 text-sm text-slate-300">{bai.artist}</p>
                <GhiCong bai={bai} className="mt-2 text-slate-400" />
              </div>
              <div className="w-full max-w-2xl"><CyberAudioVisualizer isPlaying={s.isPlaying} currentTrack={bai} /></div>

              <div className="w-full max-w-2xl">
                <ThanhTruot giaTri={s.currentTime} toiDa={s.duration} buoc={5} nhan="Vị trí bài hát" chu={`${gio(s.currentTime)} trên ${gio(s.duration)}`} onDoi={s.setCurrentTime} onKeo={s.setIsSeeking} />
                <div className="mt-1 flex justify-between text-xs tabular-nums text-slate-400"><span>{gio(s.currentTime)}</span><span>{gio(s.duration)}</span></div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4">
                <button type="button" className="nhac-nut-tron" aria-label="Trộn bài" aria-pressed={s.isShuffled} title="Trộn bài" onClick={s.toggleShuffle}><Shuffle aria-hidden /></button>
                <button type="button" className="nhac-nut-tron" aria-label="Bài trước" title="Bài trước (Shift+P)" onClick={s.previous}><SkipBack fill="currentColor" aria-hidden /></button>
                <button type="button" className="nhac-nut-tron" data-lon aria-label={s.isPlaying ? 'Tạm dừng' : 'Phát'} title="Phím cách" onClick={s.togglePlay}>{s.isPlaying ? <Pause fill="currentColor" aria-hidden /> : <Play fill="currentColor" aria-hidden />}</button>
                <button type="button" className="nhac-nut-tron" aria-label="Bài sau" title="Bài sau (Shift+N)" onClick={s.next}><SkipForward fill="currentColor" aria-hidden /></button>
                <button type="button" className="nhac-nut-tron" aria-label={lap} title={lap} data-bat={s.repeatMode !== 'none' || undefined} onClick={s.cycleRepeat}><RepeatIcon aria-hidden /></button>
              </div>

              <div className="flex w-full max-w-md items-center gap-3">
                <button type="button" className="nhac-nut-tron" aria-label={s.isMuted ? 'Bật tiếng' : 'Tắt tiếng'} aria-pressed={s.isMuted} onClick={s.toggleMute}>{s.isMuted || s.volume === 0 ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}</button>
                <ThanhTruot className="flex-1" giaTri={s.isMuted ? 0 : s.volume} toiDa={1} buoc={0.05} nhan="Âm lượng" chu={`${Math.round((s.isMuted ? 0 : s.volume) * 100)}%`} onDoi={s.setVolume} />
                <NutCaiDatNghe />
              </div>

              {bang === 'thong-tin' && (
                <dl ref={oThongTin} className="w-full max-w-lg divide-y divide-white/10 rounded-2xl bg-black/30 px-4 text-sm">
                  {([['Tên bài', bai.title], ['Ca sĩ', bai.artist], ['Thời lượng', gio(s.duration || bai.durationSeconds || 0)], ['Vị trí trong danh sách', `${s.currentIndex + 1} trên ${s.tracks.length}`],
                    ['Đường phát', laBaiYouTube(bai) ? 'Trình phát YouTube' : 'Tệp trên máy chủ, nghe nền được'], ...(typeof bai.lufs === 'number' ? [['Độ to', `${bai.lufs.toFixed(1).replace('.', ',')} LUFS`]] : [])] as string[][]).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="shrink-0 text-slate-400">{k}</dt><dd className="min-w-0 break-words text-right">{v}</dd></div>
                  ))}
                </dl>
              )}
            </>
          )}
        </main>
      </div>

      {bai && <KhungLoi open={bang === 'loi'} onClose={() => setBang(null)} trackId={/^\d+$/.test(bai.id) ? Number(bai.id) : null} title={bai.title} artist={bai.artist} />}
      <ShareTrackModal open={bang === 'chia-se'} onClose={() => setBang(null)} item={bai ? { kind: 'track', title: bai.title, artist: bai.artist, audioUrl: bai.audioUrl } : null} />
    </div>
  );
}
