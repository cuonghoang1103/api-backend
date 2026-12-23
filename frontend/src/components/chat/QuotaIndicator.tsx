'use client';

/**
 * Trần chống lạm dụng chung của khung chat (GET /quota/me), khác với số câu theo từng model ở ô chọn model.
 * Bình thường KHÔNG hiện gì: 3.11 không giới hạn, một con số "197/500" ở góc chỉ làm người dùng tưởng sắp hết (24/12/2026).
 * Chỉ hiện khi trần thật sự gần tới.
 */
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/context/LocaleContext';

const GAN_TOI = 20;
interface TranChung { remaining: { day: number; month: number }; resetIn: { day: number } }

export default function QuotaIndicator({ refreshInterval = 120_000 }: { refreshInterval?: number }) {
  const dn = useAuthStore((s) => s.isAuthenticated);
  const { locale } = useTranslation();
  const [q, datQ] = useState<TranChung | null>(null);
  useEffect(() => {
    if (!dn) { datQ(null); return undefined; }
    let con = true;
    const nap = () => { if (document.hidden) return; api.get('/quota/me').then((r) => { const d = r.data?.data; if (con && d?.remaining) datQ(d); }).catch(() => undefined); };
    nap(); const hen = setInterval(nap, refreshInterval);
    return () => { con = false; clearInterval(hen); };
  }, [dn, refreshInterval]);
  if (!dn || !q) return null;
  const thang = q.remaining.month <= GAN_TOI; const so = Math.max(0, thang ? q.remaining.month : q.remaining.day);
  if (so > GAN_TOI) return null;
  const en = locale === 'en'; const gio = Math.max(1, Math.ceil((q.resetIn?.day ?? 3600) / 3600));
  return (
    <span className="text-[12.5px]" style={{ color: 'var(--ctc-muted, var(--text-muted))' }}>
      {thang ? (en ? `${so} messages left this month` : `Còn ${so} câu trong tháng này`) : en ? `${so} messages left, resets in about ${gio} h` : `Còn ${so} câu, khoảng ${gio} giờ nữa tính lại`}
    </span>
  );
}
