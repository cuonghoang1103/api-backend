'use client';
/**
 * Thẻ <img> cho ảnh bìa: xin bản nhỏ vừa cỡ hiện (srcset, sizes); bản nhỏ chưa có trên kho thì tự lùi về bìa gốc; bìa gốc cũng hỏng thì gọi `onHong`.
 * Khung ngoài giữ tỉ lệ 16:9 (aspect-video) nên đổi ảnh không làm nhảy bố cục. `sizes="auto"` để trình duyệt tự đo ô thật với ảnh tải lười; trình duyệt
 * chưa hiểu thì dùng `rong`.
 */
import { useEffect, useRef, useState } from 'react';
import { srcSetBia } from '@/lib/anhBiaNho';
import { srcSetBiaVe } from '@/lib/khamPhaBia';

/** Bìa đã biết là chưa có bản nhỏ trong lần mở trang này: khỏi xin lại. */
const thieu = new Set<string>();
export function AnhBiaNho({ src, rong, className, onHong, ngay = false }: { src: string; /** bề rộng ô ở màn thường, dạng CSS: "142px" */ rong: string; className?: string; onHong?: () => void; /** nằm ngay đầu trang: không tải lười */ ngay?: boolean }) {
  const anh = useRef<HTMLImageElement>(null); const [luiVe, setLuiVe] = useState<string | null>(null); const goi = useRef(onHong); goi.current = onHong;
  const nho = luiVe === src || thieu.has(src) ? null : srcSetBiaVe(src) ?? srcSetBia(src);
  const hong = () => { if (nho) { thieu.add(src); setLuiVe(src); } else goi.current?.(); };
  /* Ảnh lỗi TRƯỚC khi React gắn onError (HTML dựng sẵn ở máy chủ) thì không có sự kiện nào nữa: kiểm lại sau khi gắn. */
  useEffect(() => { const el = anh.current; if (el && el.complete && el.naturalWidth === 0 && el.currentSrc) hong(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [src, nho]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={anh} key={nho ? 'nho' : 'goc'} src={src} srcSet={nho ?? undefined} sizes={nho ? (ngay ? rong : `auto, ${rong}`) : undefined} alt="" loading={ngay ? 'eager' : 'lazy'} decoding="async" onError={hong} className={className} />
  );
}
