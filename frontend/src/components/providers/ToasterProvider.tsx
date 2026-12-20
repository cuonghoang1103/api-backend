'use client';

import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';

/** Theo theme của web (`html.theme-dark`), không cứng "dark" như trước — toast nền tối giữa trang sáng trông như lỗi. */
function useThemeHienTai(): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  useEffect(() => {
    const html = document.documentElement;
    const doc = () => setTheme(html.classList.contains('theme-dark') ? 'dark' : 'light');
    doc();
    const mo = new MutationObserver(doc);
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

export default function ToasterProvider() {
  const theme = useThemeHienTai();
  return (
    <Toaster
      position="top-right"
      // Sonner's default offset drops a toast inside the band the fixed navbar
      // occupies — it landed in the nav's backdrop-blur and read as stuck
      // behind it. Clear the nav (plus the notch, which makes the nav taller on
      // an installed PWA). `offset` alone is NOT enough: sonner switches to a
      // separate `mobileOffset` (default 16px) under 600px — the exact devices
      // with a notch — so the first fix worked everywhere except on phones.
      offset="calc(var(--app-nav-h, 4rem) + 0.75rem)"
      mobileOffset="calc(var(--app-nav-h, 4rem) + 0.5rem)"
      expand={false}
      // 21/12/2026: bỏ richColors (tô kín xanh/đỏ — chói). Dưới ui-v2, ui-v3.css vẽ toast trung tính theo token, icon mang
      // màu trạng thái. `?ui=v1` vẫn có nền tối như cũ nhờ `style` dưới đây (ui-v3.css chỉ đè khi có html.ui-v2).
      closeButton
      theme={theme}
      toastOptions={{
        style: {
          background: 'var(--darkcard, #12121a)',
          border: '1px solid var(--darkborder, #1e1e2e)',
          color: '#e2e8f0',
        },
      }}
    />
  );
}
