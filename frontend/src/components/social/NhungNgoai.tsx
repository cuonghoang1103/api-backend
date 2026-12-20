'use client';

/**
 * Nhúng nội dung NGOÀI vào thẻ bài: bài/video/Reels của Facebook và video YouTube (21/12/2026).
 *
 * Quyền riêng tư — CẢ HAI đều "bấm mới tải" (click-to-load): chưa bấm thì trang KHÔNG gọi tới facebook.com /
 * youtube.com (iframe của họ đặt cookie theo dõi mọi người đang lướt feed). Ảnh xem trước YouTube lấy từ i.ytimg.com
 * (ảnh tĩnh, không cookie); Facebook không có ảnh xem trước công khai nếu không dùng Graph API + token ⇒ thẻ chữ.
 *
 * Facebook: plugin chính thức `plugins/post.php` (bài) / `plugins/video.php` (video, Reels, fb.watch). KHÔNG cần token,
 * nhưng chỉ chạy với bài/video CÔNG KHAI của Trang (Page) — bài cá nhân/riêng tư hiện "nội dung không khả dụng".
 * Plugin cần `width` 350–750 px ⇒ đo bề rộng khung thật rồi mới dựng URL. Chiều cao không tự co giãn được (iframe khác
 * nguồn) ⇒ đặt theo loại: video ngang 16:9 + phần chữ, Reels dọc 9:16, bài viết 640 px (cuộn trong khung nếu dài hơn).
 *
 * CSP: `frame-src` đã có https://www.facebook.com + https://www.youtube-nocookie.com, `img-src` có i.ytimg.com
 * (frontend/next.config.js — CSP khai ở Next, nginx không khai CSP).
 */
import { useEffect, useRef, useState } from 'react';
import { FacebookLogo } from '@phosphor-icons/react/dist/csr/FacebookLogo';
import { YoutubeLogo } from '@phosphor-icons/react/dist/csr/YoutubeLogo';
import { Play } from '@phosphor-icons/react/dist/csr/Play';
import { ArrowSquareOut } from '@phosphor-icons/react/dist/csr/ArrowSquareOut';
import { ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import './xaHoi.css';

/* ─── Nhận diện link ─── */

/** Link đầu tiên trỏ tới một bài/Reel/video Facebook cụ thể (không nhận link trang chủ/hồ sơ trơn). */
export function timLinkFacebook(text: string): string | null {
  if (!text) return null;
  const re = /https?:\/\/(?:www\.|m\.|web\.|mbasic\.)?(?:facebook\.com|fb\.watch|fb\.com)\/[^\s<>"')\]]+/gi;
  for (const m of text.match(re) || []) {
    const u = m.replace(/[.,!?…;:]+$/, '');
    if (/fb\.watch\/[A-Za-z0-9_-]+/i.test(u)) return u;
    if (/\/(posts|videos|reel|reels|photos|permalink\.php|story\.php|watch|share\/(?:[prv]\/)?[A-Za-z0-9]+)\b|\/photo\/?\?fbid=|[?&](story_fbid|fbid|v)=/i.test(u)) return u;
  }
  return null;
}

export type LoaiFacebook = 'bai' | 'video' | 'reel';
export function loaiFacebook(url: string): LoaiFacebook {
  if (/\/(reel|reels)\b|\/share\/r\//i.test(url)) return 'reel';
  if (/\/(videos|watch)\b|fb\.watch|\/share\/v\/|[?&]v=/i.test(url)) return 'video';
  return 'bai';
}

/** Id video YouTube từ mọi dạng link (watch, youtu.be, shorts, embed, live). */
export function youtubeIdTu(url: string): string | null {
  if (!url) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(url)) return url;
  const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(url);
  return m ? m[1]! : null;
}

/** Link YouTube đầu tiên trong nội dung bài. */
export function timLinkYouTube(text: string): string | null {
  if (!text) return null;
  const re = /https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\/[^\s<>"')\]]+/gi;
  for (const m of text.match(re) || []) if (youtubeIdTu(m)) return m;
  return null;
}

/** Mốc bắt đầu `t=90` / `t=1m30s` trong link YouTube ⇒ giây. */
function giayBatDau(url: string): number {
  const m = /[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/.exec(url);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/* ─── YouTube ─── */

export function NhungYouTube({ url }: { url: string }) {
  const id = youtubeIdTu(url);
  const [mo, datMo] = useState(false);
  if (!id) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="ct-nhung ct-nhung__mo">
        <span className="ct-nhung__logo" style={{ background: '#ff0033' }}><YoutubeLogo size={22} weight="fill" /></span>
        <span className="ct-nhung__chu"><b>Video YouTube</b><span>{url}</span></span>
      </a>
    );
  }
  const bd = giayBatDau(url);
  const laShort = /\/shorts\//.test(url);
  return (
    <div className="ct-nhung">
      <div className="ct-yt" style={laShort ? { aspectRatio: '9 / 16', maxHeight: '80vh', marginInline: 'auto' } : undefined}>
        {mo ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1${bd ? `&start=${bd}` : ''}`}
            title="Video YouTube"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" onClick={() => datMo(true)} aria-label="Phát video YouTube">
            {/* hqdefault (480×360, viền đen trên/dưới) luôn có; object-cover trong khung 16:9 cắt đúng phần viền. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh i.ytimg.com (đã trong CSP img-src). */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="ct-yt__phat"><Play size={26} weight="fill" /></span>
            <span className="ct-yt__nhan"><YoutubeLogo size={13} weight="fill" style={{ display: 'inline', verticalAlign: '-2px' }} /> YouTube</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Facebook ─── */

export function NhungFacebook({ url }: { url: string }) {
  const [mo, datMo] = useState(false);
  const khung = useRef<HTMLDivElement>(null);
  const [rong, datRong] = useState(500);
  const loai = loaiFacebook(url);

  useEffect(() => {
    if (!mo || !khung.current) return;
    const el = khung.current;
    const do_ = () => datRong(Math.max(320, Math.min(560, Math.floor(el.clientWidth))));
    do_();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(do_);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mo]);

  const goc = loai === 'bai' ? 'https://www.facebook.com/plugins/post.php' : 'https://www.facebook.com/plugins/video.php';
  const src = `${goc}?href=${encodeURIComponent(url)}&show_text=true&width=${rong}${loai !== 'bai' ? '&t=0' : ''}`;
  const cao = loai === 'reel' ? Math.round(rong * 16 / 9) + 130 : loai === 'video' ? Math.round(rong * 9 / 16) + 96 : 640;
  const nhan = loai === 'reel' ? 'Reels trên Facebook' : loai === 'video' ? 'Video trên Facebook' : 'Bài viết trên Facebook';
  const ngan = url.replace(/^https?:\/\/(www\.|m\.|web\.)?/, '').replace(/[?#].*$/, '');

  return (
    <div className="ct-nhung" ref={khung}>
      {mo ? (
        <div className="ct-nhung__khung">
          <iframe
            src={src}
            title={nhan}
            width={rong}
            height={cao}
            style={{ border: 'none', overflow: 'hidden', maxWidth: '100%', display: 'block' }}
            scrolling={loai === 'bai' ? 'yes' : 'no'}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <button type="button" className="ct-nhung__mo" onClick={() => datMo(true)}>
          <span className="ct-nhung__logo" style={{ background: '#1877f2' }}><FacebookLogo size={24} weight="fill" /></span>
          <span className="ct-nhung__chu">
            <b>{nhan}</b>
            <span>{ngan}</span>
          </span>
          <span className="ct-nhung__nut">{loai === 'bai' ? 'Xem bài' : 'Xem video'}</span>
        </button>
      )}
      <div className="ct-nhung__duoi">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <ShieldCheck size={14} /> {mo ? 'Đang hiển thị từ Facebook' : 'Chỉ tải từ Facebook khi bạn bấm'}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer">Mở trên Facebook <ArrowSquareOut size={13} /></a>
      </div>
    </div>
  );
}
