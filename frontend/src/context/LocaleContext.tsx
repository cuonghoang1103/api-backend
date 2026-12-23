'use client';

import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { diaChiTheoNgon, ngonBatBuoc } from '@/lib/diaChiNgonNgu';
// Static imports (≈17–19KB raw each) so translations exist during SSR and
// the very first client render alike. The old dynamic import() left the
// cache EMPTY at SSR — t() rendered raw keys ("hero.badge") into the server
// HTML, then React 18 selective hydration sometimes ran after the import
// resolved, so the client rendered the real text → hydration error #425
// on /about. Deterministic data on both sides kills the mismatch AND puts
// real copy (not i18n keys) in the SEO-visible server HTML.
import enMessages from '../../messages/en.json';
import viMessages from '../../messages/vi.json';

type Locale = 'vi' | 'en';

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isLoaded: boolean;
}

export const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

// Translation data — statically bundled, identical on server and client.
const translations: Record<Locale, Record<string, any>> = {
  vi: viMessages as Record<string, any>,
  en: enMessages as Record<string, any>,
};

// Kept as an async no-op so existing `loadTranslations(x).then(...)`
// call sites keep working unchanged.
async function loadTranslations(_locale: Locale): Promise<void> {}

function getNestedValue(obj: any, path: string): string | undefined {
  const keys = path.split('.');
  let value: any = obj;
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return undefined;
    }
  }
  return typeof value === 'string' ? value : undefined;
}

const ghiCookie = (l: Locale) => { document.cookie = `locale=${l}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`; };

export function LocaleProvider({ children }: { children: ReactNode }) {
  // `chon` = lựa chọn của người dùng (cookie). Địa chỉ /vi/… luôn hiện tiếng Việt dù đã chọn EN, và KHÔNG ghi đè lựa chọn đó.
  const [chon, setLocaleState] = useState<Locale>('en');
  const batBuoc = ngonBatBuoc(usePathname());
  const locale: Locale = batBuoc ?? chon;
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedLocale = document.cookie
      .split('; ')
      .find(row => row.startsWith('locale='))
      ?.split('=')[1] as Locale;

    const daChon = savedLocale === 'vi' || savedLocale === 'en';
    // Khách mới vào thẳng địa chỉ /vi/ (từ Google) và chưa từng chọn: nhớ tiếng Việt, để bấm sang trang khác không bị đổi sang Anh.
    const tuDiaChi = daChon ? null : ngonBatBuoc(window.location.pathname);
    if (tuDiaChi) ghiCookie(tuDiaChi);
    const resolved: Locale = daChon ? savedLocale : tuDiaChi ?? 'en';
    setLocaleState(resolved);

    loadTranslations(resolved).then(() => setIsLoaded(true));

    // KHÔNG so với `locale` ở đây. Effect này chạy MỘT lần nên `locale` trong
    // closure là giá trị của lần render đầu — luôn là 'en'. Bản cũ viết
    // `if (valid !== locale)` nên bấm EN trên LanguageSwitcher không bao giờ
    // lọt qua: nút đổi chữ, trang đứng yên, phải F5 (/about lộ rõ nhất vì cả
    // trang chạy bằng t()). React tự bỏ qua setState trùng giá trị, nên cứ
    // đặt thẳng là đủ.
    const handleChange = () => {
      const updated = document.cookie
        .split('; ')
        .find(row => row.startsWith('locale='))
        ?.split('=')[1] as Locale;
      const valid = (updated && (updated === 'vi' || updated === 'en')) ? updated : 'en';
      setLocaleState(valid);
      loadTranslations(valid);
    };

    window.addEventListener('locale-changed', handleChange);
    return () => window.removeEventListener('locale-changed', handleChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // <html lang> đi theo ngôn ngữ đang hiển thị để trình đọc màn hình và :lang() đọc đúng. Layout gốc gửi "en",
  // script trong localeBoot.ts đã đổi theo cookie trước lần vẽ đầu ⇒ chờ đọc xong cookie rồi mới ghi, không thì
  // người dùng tiếng Việt bị kéo về "en" một nhịp.
  useEffect(() => {
    if (isLoaded) document.documentElement.lang = locale;
  }, [locale, isLoaded]);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    ghiCookie(newLocale);
    loadTranslations(newLocale);
    window.dispatchEvent(new Event('locale-changed'));
    // Trang có địa chỉ riêng cho từng ngôn ngữ ⇒ đổi ngôn ngữ là sang địa chỉ kia (chỉ khi người dùng bấm, không bao giờ tự chuyển).
    const den = diaChiTheoNgon(window.location.pathname, newLocale);
    if (den && den !== window.location.pathname) router.push(den);
  };

  // 27/10/2026: nhận tham số — trước đây bỏ qua params nên admin hiện nguyên "{count} sản phẩm", "{start}–{end}".
  // Câu dịch dùng cả {{x}} lẫn {x} ⇒ thay cả hai.
  const dien = (s: string, params?: Record<string, string | number>) =>
    params ? s.replace(/\{\{?(\w+)\}?\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : s;
  const t = (key: string, params?: Record<string, string | number>): string => {
    const result = getNestedValue(translations[locale], key);
    if (typeof result === 'string') return dien(result, params);
    if (locale !== 'en') {
      const fallback = getNestedValue(translations['en'], key);
      if (typeof fallback === 'string') return dien(fallback, params);
    }
    return key;
  };

  // Đọc đường dẫn ở đây khiến provider vẽ lại mỗi lần đổi trang ⇒ giữ nguyên giá trị khi ngôn ngữ không đổi, không thì mọi
  // component dùng t() cũng vẽ lại theo.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const giaTri = useMemo(() => ({ locale, setLocale, t, isLoaded }), [locale, isLoaded, router]);

  // Always render children - don't block rendering while loading
  return (
    <LocaleContext.Provider value={giaTri}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocaleContext() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocaleContext must be used within a LocaleProvider');
  }
  return context;
}

export function useTranslation() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    // Fallback when not in provider
    return {
      t: (key: string, _params?: Record<string, string | number>): string => key,
      locale: 'en' as Locale,
      setLocale: () => {},
      isLoaded: false
    };
  }
  return context;
}

