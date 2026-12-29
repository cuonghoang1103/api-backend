'use client';
/** Bài đọc dạng hình: cuộn dọc, chạm để mở to, vuốt sang trang. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';
import { EmptyState } from '@/components/language/primitives';
import { useChu } from '@/app/language/chu/chung';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';

export function ImageReader({ images, reduced }: { images: string[]; reduced: boolean }) {
  const tx = useChu(CHU_NGHE_DOC);
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (images.length === 0) {
    return <EmptyState emoji="🖼️" title={tx.chuaCoHinh} />;
  }
  return (
    <>
      <div className="flex flex-col gap-3">
        {images.map((img, i) => (
          <button
            key={`${img}-${i}`}
            type="button"
            onClick={() => setLightbox(i)}
            className="group relative w-full overflow-hidden rounded-2xl bg-[var(--bg-surface)] ring-1 ring-[var(--border-color)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ao-nhan/50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getImageUrl(img)}
              alt={tx.trangSo(i + 1)}
              className="w-full object-contain"
              loading="lazy"
            />
            <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
              <ZoomIn size={13} /> {tx.trangSo(i + 1)}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox
            images={images}
            index={lightbox}
            reduced={reduced}
            onIndex={setLightbox}
            onClose={() => setLightbox(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function Lightbox({
  images,
  index,
  reduced,
  onIndex,
  onClose,
}: {
  images: string[];
  index: number;
  reduced: boolean;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const tx = useChu(CHU_NGHE_DOC);
  const [zoom, setZoom] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const dur = reduced ? 0 : 0.2;

  const go = useCallback(
    (dir: 1 | -1) => {
      setZoom(false);
      onIndex((index + dir + images.length) % images.length);
    },
    [index, images.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col bg-black/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: dur, ease: 'easeOut' } }}
      transition={{ duration: dur, ease: 'easeOut' }}
      style={{ pointerEvents: 'auto' }}
      onClick={onClose}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 text-white" onClick={(e) => e.stopPropagation()}>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm">
          {index + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            aria-pressed={zoom}
            aria-label={tx.phongTo}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition ${
              zoom ? 'bg-ao-nhan/40' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <ZoomIn size={18} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.dong}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Image stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-auto p-2"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          const end = e.changedTouches[0]?.clientX ?? null;
          if (start !== null && end !== null && Math.abs(end - start) > 50) {
            go(end < start ? 1 : -1);
          }
          touchStartX.current = null;
        }}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={tx.trangTruoc}
            className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={index}
          src={getImageUrl(images[index])}
          alt={tx.trangSo(index + 1)}
          onClick={() => setZoom((z) => !z)}
          className="max-h-full max-w-full origin-center cursor-zoom-in select-none object-contain transition-transform duration-200"
          style={{ transform: zoom ? 'scale(1.9)' : 'scale(1)', cursor: zoom ? 'zoom-out' : 'zoom-in' }}
          draggable={false}
        />
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={tx.trangSau}
            className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
