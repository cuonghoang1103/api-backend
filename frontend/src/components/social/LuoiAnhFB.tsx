'use client';

/**
 * Lưới ảnh kiểu Facebook cho bài có ≥ 2 ẢNH (21/12/2026). Bài có video vẫn dùng băng trượt cũ của MediaGrid.
 *
 *   2 ảnh: hai ô cạnh nhau (dọc ⇒ 1:1.25 mỗi ô; ngang ⇒ chồng trên/dưới)
 *   3 ảnh: một ô lớn trái + hai ô phải (ảnh đầu dọc) — hoặc một ô lớn trên + hai ô dưới (ảnh đầu ngang)
 *   4 ảnh: 2×2
 *   5+ ảnh: 2 ô trên + 3 ô dưới, ô cuối phủ "+N"
 * Bấm ô ⇒ trình xem ảnh toàn màn hình có ←/→, phím mũi tên, Esc, vuốt.
 * Ảnh vỡ (404/CORS) ⇒ ô hiện "Không tải được ảnh" thay vì biểu tượng ảnh hỏng của trình duyệt.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CaretLeft } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { X } from '@phosphor-icons/react/dist/csr/X';
import { ImageBroken } from '@phosphor-icons/react/dist/csr/ImageBroken';
import { getMediaUrl } from '@/lib/utils';
import type { SocialMedia } from '@/types/social';
import './xaHoi.css';

const laDoc = (m?: SocialMedia) => !!(m?.width && m?.height && m.height > m.width * 1.05);

function O({ m, onClick, them, style, uuTien }: { m: SocialMedia; onClick: () => void; them?: number; style?: React.CSSProperties; uuTien?: boolean }) {
  const [vo, datVo] = useState(false);
  return (
    <button type="button" className="ct-luoi-anh__o" style={style} onClick={onClick} aria-label={them ? `Xem thêm ${them} ảnh` : 'Xem ảnh'}>
      {vo ? (
        <span className="ct-luoi-anh__vo"><ImageBroken size={26} /> Không tải được ảnh</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh R2/CDN đã nén; next/image không hợp lưới động.
        <img src={getMediaUrl(m.thumbnail && m.type !== 'IMAGE' ? m.thumbnail : m.url, m.url)} alt={m.fileName ?? ''}
          loading={uuTien ? 'eager' : 'lazy'} decoding="async" onError={() => datVo(true)} />
      )}
      {them ? <span className="ct-luoi-anh__them">+{them}</span> : null}
    </button>
  );
}

function TrinhXemAnh({ anh, batDau, onClose }: { anh: SocialMedia[]; batDau: number; onClose: () => void }) {
  const [i, datI] = useState(batDau);
  const keo = useRef<number | null>(null);
  const toi = useCallback((h: 1 | -1) => datI((x) => (x + h + anh.length) % anh.length), [anh.length]);
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') toi(1);
      else if (e.key === 'ArrowLeft') toi(-1);
    };
    document.addEventListener('keydown', phim);
    const cu = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', phim); document.body.style.overflow = cu; };
  }, [onClose, toi]);
  const m = anh[i]!;
  return createPortal(
    <div
      className="ct-xem-anh"
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={(e) => { keo.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        if (keo.current == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? keo.current) - keo.current;
        keo.current = null;
        if (Math.abs(dx) > 50) toi(dx < 0 ? 1 : -1);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={getMediaUrl(m.url, m.url)} alt={m.fileName ?? ''} />
      {anh.length > 1 && <span className="ct-xem-anh__dem">{i + 1} / {anh.length}</span>}
      <button type="button" className="ct-xem-anh__nut" style={{ top: 14, right: 14 }} onClick={onClose} aria-label="Đóng"><X size={22} weight="bold" /></button>
      {anh.length > 1 && (
        <>
          <button type="button" className="ct-xem-anh__nut" style={{ left: 14, top: '50%', transform: 'translateY(-50%)' }} onClick={() => toi(-1)} aria-label="Ảnh trước"><CaretLeft size={24} weight="bold" /></button>
          <button type="button" className="ct-xem-anh__nut" style={{ right: 14, top: '50%', transform: 'translateY(-50%)' }} onClick={() => toi(1)} aria-label="Ảnh sau"><CaretRight size={24} weight="bold" /></button>
        </>
      )}
    </div>,
    document.body,
  );
}

export default function LuoiAnhFB({ anh }: { anh: SocialMedia[] }) {
  const [mo, datMo] = useState<number | null>(null);
  const n = anh.length;
  const dauDoc = laDoc(anh[0]);
  const moO = (i: number) => () => datMo(i);

  let luoi: React.ReactNode;
  if (n === 2) {
    const doc = anh.every(laDoc) || !anh.some((m) => m.width && m.height);
    luoi = (
      <div className="ct-luoi-anh" style={doc ? { gridTemplateColumns: '1fr 1fr', aspectRatio: '1 / 0.62' } : { gridTemplateRows: '1fr 1fr', aspectRatio: '1 / 1.05' }}>
        <O m={anh[0]!} onClick={moO(0)} uuTien />
        <O m={anh[1]!} onClick={moO(1)} />
      </div>
    );
  } else if (n === 3) {
    luoi = dauDoc ? (
      <div className="ct-luoi-anh" style={{ gridTemplateColumns: '1.4fr 1fr', gridTemplateRows: '1fr 1fr', aspectRatio: '1 / 0.9' }}>
        <O m={anh[0]!} onClick={moO(0)} style={{ gridRow: '1 / 3' }} uuTien />
        <O m={anh[1]!} onClick={moO(1)} />
        <O m={anh[2]!} onClick={moO(2)} />
      </div>
    ) : (
      <div className="ct-luoi-anh" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1.5fr 1fr', aspectRatio: '1 / 1' }}>
        <O m={anh[0]!} onClick={moO(0)} style={{ gridColumn: '1 / 3' }} uuTien />
        <O m={anh[1]!} onClick={moO(1)} />
        <O m={anh[2]!} onClick={moO(2)} />
      </div>
    );
  } else if (n === 4) {
    luoi = (
      <div className="ct-luoi-anh" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', aspectRatio: '1 / 1' }}>
        {anh.map((m, i) => <O key={m.id ?? i} m={m} onClick={moO(i)} uuTien={i === 0} />)}
      </div>
    );
  } else {
    luoi = (
      <div className="ct-luoi-anh" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gridTemplateRows: '1.25fr 1fr', aspectRatio: '1 / 0.95' }}>
        <O m={anh[0]!} onClick={moO(0)} style={{ gridColumn: 'span 3' }} uuTien />
        <O m={anh[1]!} onClick={moO(1)} style={{ gridColumn: 'span 3' }} />
        {anh.slice(2, 5).map((m, k) => (
          <O key={m.id ?? k} m={m} onClick={moO(k + 2)} style={{ gridColumn: 'span 2' }} them={k === 2 && n > 5 ? n - 5 : undefined} />
        ))}
      </div>
    );
  }

  return (
    <>
      {luoi}
      {mo != null && <TrinhXemAnh anh={anh} batDau={mo} onClose={() => datMo(null)} />}
    </>
  );
}
