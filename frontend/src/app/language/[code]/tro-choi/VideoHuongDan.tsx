'use client';

import { useEffect, useRef, useState } from 'react';
import type { NnGame } from './khung';
import s from './trochoi.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';

/**
 * ▶ Video hướng dẫn chơi ~30 giây (08/12/2026) — người mới "đọc cách chơi không hiểu và lười".
 * Cùng tệp với app iOS (`VideoHuongDanGameCTL.swift`): quay cảnh chơi thật, phụ đề tiếng Việt, giọng đọc cuong8, mỗi ngôn ngữ một bản.
 * Dựng lại video ⇒ tải lên dưới PHIÊN BẢN mới (CDN giữ bản cũ của khoá bị ghi đè) rồi đổi `PHIEN_BAN` ở cả hai nơi.
 * ⚠️ Cloudflare giữ cả 404: mở URL TRƯỚC khi tải lên ⇒ edge nhớ 404 hàng giờ (v1 dính 08/12) ⇒ tải lên trước, mở sau.
 */
const PHIEN_BAN = 'v3';
/** Trò của web đã có video (Đối Đáp chỉ có trên web, chưa quay). */
const CO_VIDEO = new Set(['cau-chu', 'tai-thinh']);
const KHOA_DA_GOI_Y = 'ctl.web.troChoi.daGoiYVideo';

export const urlVideoHuongDan = (ma: string, nn: NnGame) =>
  CO_VIDEO.has(ma) ? `https://media.cuongthai.com/videos/huong-dan-game/${PHIEN_BAN}/${ma}-${nn}.mp4` : null;

function daGoiY(ma: string): boolean {
  try { return (localStorage.getItem(KHOA_DA_GOI_Y) ?? '').split(',').includes(ma); } catch { return true; }
}
function ghiDaGoiY(ma: string) {
  try {
    const cu = (localStorage.getItem(KHOA_DA_GOI_Y) ?? '').split(',').filter(Boolean);
    if (!cu.includes(ma)) localStorage.setItem(KHOA_DA_GOI_Y, [...cu, ma].join(','));
  } catch { /* chế độ riêng tư — bỏ qua */ }
}

/** Thẻ ở sảnh: "▶ Xem cách chơi (30 giây)". Lần đầu vào trò ⇒ lời mời nổi bật hơn (không tự bật tiếng). */
export function NutVideoHuongDan({ ma, ten, nn }: { ma: string; ten: string; nn: NnGame }) {
  const tx = CHU[useTranslation().locale];
  const url = urlVideoHuongDan(ma, nn);
  const [mo, setMo] = useState(false);
  const [lanDau, setLanDau] = useState(false);
  useEffect(() => { setLanDau(!daGoiY(ma)); }, [ma]);
  if (!url) return null;
  const bat = () => { setMo(true); ghiDaGoiY(ma); setLanDau(false); };
  return (
    <>
      <button type="button" className={`${s.theVideo} ${lanDau ? s.theVideoMoi : ''}`} onClick={bat} data-testid="xem-video-huong-dan">
        <span className={s.theVideoNut} aria-hidden>▶</span>
        <span className={s.theVideoChu}>
          <b>{lanDau ? tx.lanDau : tx.xemCach}</b>
          <small>{tx.videoMo}</small>
        </span>
      </button>
      {mo && <HopVideo url={url} ten={ten} onDong={() => setMo(false)} />}
    </>
  );
}

function HopVideo({ url, ten, onDong }: { url: string; ten: string; onDong: () => void }) {
  const tx = CHU[useTranslation().locale];
  const ref = useRef<HTMLVideoElement>(null);
  const [loi, setLoi] = useState(false);
  useEffect(() => {
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') onDong(); };
    window.addEventListener('keydown', phim);
    const cuon = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', phim); document.body.style.overflow = cuon; };
  }, [onDong]);
  return (
    <div className={s.hopVideoNen} role="dialog" aria-modal="true" aria-label={tx.cachChoiTen(ten)} onClick={onDong}>
      <div className={s.hopVideo} onClick={(e) => e.stopPropagation()}>
        <div className={s.hopVideoDau}>
          <b>{tx.cachChoiTen(ten)}</b>
          <button type="button" className={s.nutPhu} onClick={onDong}>{tx.dong}</button>
        </div>
        {loi ? (
          <p className={s.canhBao}>{tx.loiVideo}</p>
        ) : (
          // Bấm nút mới mở hộp ⇒ có thao tác người dùng ⇒ trình duyệt cho tự phát cả tiếng.
          <video ref={ref} className={s.hopVideoPhim} src={url} controls autoPlay playsInline preload="auto" onError={() => setLoi(true)} />
        )}
      </div>
    </div>
  );
}
