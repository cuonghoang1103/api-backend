'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Ảnh đại diện có thay thế: thiếu ảnh HOẶC tệp ảnh hỏng (404) ⇒ hiện `thay` (thường là chữ cái đầu) thay vì biểu
 * tượng ảnh vỡ kèm chữ tràn (WEB-44). Chỉ dựng `<img>` — khung tròn/vuông do nơi gọi quyết.
 */
export default function AnhDaiDien({ src, alt = '', className, thay }: {
  src?: string | null; alt?: string; className?: string; thay: ReactNode;
}) {
  // Nhớ ĐỊA CHỈ hỏng, không phải cờ bật/tắt: đổi ảnh mới là tự hiện lại.
  const [hong, setHong] = useState<string | null>(null);
  const ref = useRef<HTMLImageElement>(null);
  // Ảnh hỏng trước khi React gắn sự kiện (HTML dựng sẵn ở máy chủ) thì onError không bao giờ tới.
  useEffect(() => {
    const el = ref.current;
    if (src && el?.complete && el.naturalWidth === 0) setHong(src);
  }, [src]);
  if (!src || hong === src) return <>{thay}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} className={className} onError={() => setHong(src)} />;
}
