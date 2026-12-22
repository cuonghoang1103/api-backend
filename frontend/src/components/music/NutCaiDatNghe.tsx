'use client';

/** Nút "Cài đặt nghe": nối bài mờ dần, đều âm lượng, hẹn giờ tắt, tốc độ, giữ màn hình sáng. */
import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useCaiDatNghe } from '@/store/caiDatNghe';
import { useMusicStore } from '@/store/musicStore';

const Hang = ({ ten, ghi, children }: { ten: string; ghi?: string; children: React.ReactNode }) => (
  <fieldset className="py-2.5">
    <legend className="mb-1.5 text-xs font-semibold nhac-c1">{ten}</legend>
    <div className="flex flex-wrap gap-1.5">{children}</div>
    {ghi && <p className="mt-1.5 text-[11px] leading-snug nhac-c3">{ghi}</p>}
  </fieldset>
);
const Chon = ({ bat, onClick, children }: { bat: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-pressed={bat} onClick={onClick} className="nhac-lua">{children}</button>
);

export default function NutCaiDatNghe({ className = '' }: { className?: string }) {
  const [mo, setMo] = useState(false);
  const [camUng, setCamUng] = useState(false);
  const [, veLai] = useState(0);
  const khung = useRef<HTMLDivElement>(null);
  const { noiBai, deuAm, giuSang, henTat, dat } = useCaiDatNghe();
  const rate = useMusicStore((s) => s.playbackRate); const setRate = useMusicStore((s) => s.setPlaybackRate);

  useEffect(() => setCamUng(!!window.matchMedia?.('(pointer: coarse)')?.matches), []);
  useEffect(() => {
    if (!mo) return;
    const dong = (e: MouseEvent | KeyboardEvent) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !khung.current?.contains(e.target as Node)) setMo(false); };
    document.addEventListener('mousedown', dong); document.addEventListener('keydown', dong);
    const t = setInterval(() => veLai((n) => n + 1), 15_000); // số phút còn lại
    return () => { document.removeEventListener('mousedown', dong); document.removeEventListener('keydown', dong); clearInterval(t); };
  }, [mo]);

  const con = typeof henTat === 'number' ? Math.max(1, Math.ceil((henTat - Date.now()) / 60_000)) : null;
  return (
    <div ref={khung} className={`relative ${className}`}>
      <button type="button" onClick={() => setMo((v) => !v)} aria-expanded={mo} aria-haspopup="dialog" className="nhac-nut-phu" title="Cài đặt nghe">
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">{con ? `Tắt sau ${con} phút` : henTat ? 'Tắt khi hết bài' : 'Cài đặt nghe'}</span>
      </button>
      {mo && (
        <div role="dialog" aria-label="Cài đặt nghe" data-tren-youtube className="nhac-bang-noi absolute bottom-full right-0 z-40 mb-2 w-[min(320px,calc(100vw-3rem))] rounded-2xl px-4 py-2">
          <Hang ten="Hẹn giờ tắt">
            {[15, 30, 45, 60, 90].map((p) => <Chon key={p} bat={false} onClick={() => dat({ henTat: Date.now() + p * 60_000 })}>{p} phút</Chon>)}
            <Chon bat={henTat === 'het-bai'} onClick={() => dat({ henTat: 'het-bai' })}>Hết bài này</Chon>
            {henTat !== null && <Chon bat onClick={() => dat({ henTat: null })}>Bỏ hẹn{con ? ` (còn ${con} phút)` : ''}</Chon>}
          </Hang>
          {!camUng && (
            <Hang ten="Nối bài mờ dần" ghi="Chỉ với bài phát bằng tệp. Bài YouTube chuyển thẳng.">
              {[0, 3, 6, 10].map((g) => <Chon key={g} bat={noiBai === g} onClick={() => dat({ noiBai: g })}>{g ? `${g} giây` : 'Tắt'}</Chon>)}
            </Hang>
          )}
          <Hang ten="Đều âm lượng giữa các bài" ghi="Bài quá to được hạ xuống, bài nhỏ được nâng lên. Không áp cho YouTube.">
            <Chon bat={deuAm} onClick={() => dat({ deuAm: true })}>Bật</Chon><Chon bat={!deuAm} onClick={() => dat({ deuAm: false })}>Tắt</Chon>
          </Hang>
          <Hang ten="Tốc độ">
            {[0.75, 1, 1.25, 1.5, 2].map((v) => <Chon key={v} bat={Math.abs(rate - v) < 0.01} onClick={() => setRate(v)}>{v === 1 ? 'Thường' : `${String(v).replace('.', ',')}×`}</Chon>)}
          </Hang>
          <Hang ten="Giữ màn hình sáng" ghi="Bài YouTube dừng khi điện thoại khoá màn hình. Bật mục này để nghe tiếp.">
            <Chon bat={giuSang} onClick={() => dat({ giuSang: true })}>Bật</Chon><Chon bat={!giuSang} onClick={() => dat({ giuSang: false })}>Tắt</Chon>
          </Hang>
        </div>
      )}
    </div>
  );
}
