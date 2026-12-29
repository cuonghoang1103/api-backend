'use client';
import { useLopHtml } from '@/hooks/useLopHtml';

/** Đặt trong thanh "Nghe cả bài": báo cho robot nổi đứng cao hơn thanh (luật `co-thanh-nghe` ở ui-v2.css), khỏi che nút tốc độ. */
export function BaoThanhNghe() {
  useLopHtml('co-thanh-nghe');
  return null;
}
