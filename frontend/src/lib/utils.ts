import DOMPurify from 'isomorphic-dompurify';
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { thoatDauNhoHon } from './dauNhoHon';

// 14/11/2026: tailwind-merge không biết bóng tuỳ biến trong tailwind.config.ts
// (theme.extend.boxShadow) ⇒ cn('shadow-neon', 'shadow-lg') giữ CẢ HAI lớp và
// neon luôn thắng bất kể thứ tự. Khai báo để lớp sau đè lớp trước như mọi shadow-*.
// Thêm bóng mới vào boxShadow thì thêm tên vào đây.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      shadow: [{ shadow: ['neon', 'neon-lg', 'neon-cyan', 'premium-card', 'premium-card-hover', 'studio-card', 'studio-card-hover', 'ct-1', 'ct-2', 'ct-3'] }],
      'font-size': [{ text: ['ct-display', 'ct-h1', 'ct-h2', 'ct-h3', 'ct-h4', 'ct-body-lg', 'ct-body', 'ct-sm', 'ct-xs', 'ct-caption'] }],
    },
  },
});

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

/**
 * Bilingual plain-text field. Academy/Courses store titles & short strings as
 * `English|||Tiếng Việt`; pick the half for the active locale. Falls back to
 * the other half if one side is empty, and returns the whole string unchanged
 * when there is no `|||` delimiter (so non-bilingual courses render as-is).
 * Content HTML uses `.ml-en`/`.ml-vi` blocks + a `data-ml` wrapper instead —
 * this helper is for plain strings (titles, descriptions, quiz options).
 */
export function pickLang(text: string | null | undefined, locale: 'en' | 'vi'): string {
  if (!text) return '';
  const i = text.indexOf('|||');
  if (i === -1) return text;
  const en = text.slice(0, i).trim();
  const vi = text.slice(i + 3).trim();
  return locale === 'vi' ? (vi || en) : (en || vi);
}

const THUC_THE: Record<string, string> = {
  nbsp: '\u00A0', quot: '"', apos: "'", lt: '<', gt: '>', rarr: '→', larr: '←', rArr: '⇒', lArr: '⇐',
  harr: '↔', mdash: '—', ndash: '–', hellip: '…', ge: '≥', le: '≤', ne: '≠', times: '×', divide: '÷',
  laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', deg: '°', plusmn: '±', copy: '©',
};

/**
 * Giải mã thực thể HTML cho chuỗi in dạng CHỮ THƯỜNG (text node React, `<pre>`, khối code markdown).
 * Dữ liệu đề lưu `It&#39;s`, `&quot;`, `&rarr;`… — qua innerHTML thì trình duyệt tự giải mã, còn in
 * thẳng `{chuoi}` thì hiện nguyên "&#39;" (12/12/2026, rubric/lời giải mẫu PE). Một lượt duy nhất nên
 * "&amp;lt;" ra đúng "&lt;", không bị giải mã hai lần thành "<".
 */
export function giaiMaThucThe(s: string | null | undefined): string {
  if (!s) return '';
  if (!s.includes('&')) return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (m, ma: string) => {
    if (ma[0] === '#') {
      const n = ma[1] === 'x' || ma[1] === 'X' ? parseInt(ma.slice(2), 16) : parseInt(ma.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    if (ma === 'amp') return '&';
    return THUC_THE[ma] ?? m;
  });
}

/**
 * Strip inline `color` / `background-color` declarations from an HTML string.
 *
 * Rich text pasted from Word / Docs / a website carries the SOURCE text
 * colour (usually near-black), which is invisible on our dark editor + dark
 * lesson pages. We remove ONLY those inline declarations — class-based syntax
 * highlighting (.tok-* / .hljs-*) and other style props (text-align, etc.) are
 * kept — so old content becomes readable (inherits the theme colour) without
 * losing code colours. Regex-based so it works on the server and client.
 */
export function stripInlineColors(html: string): string {
  if (!html) return html;
  return html.replace(/style\s*=\s*"([^"]*)"/gi, (_m, style: string) => {
    const cleaned = style
      .split(';')
      .filter((decl) => {
        const prop = decl.split(':')[0]?.trim().toLowerCase();
        return prop && prop !== 'color' && prop !== 'background-color' && prop !== 'background';
      })
      .join('; ')
      .trim();
    return cleaned ? `style="${cleaned}"` : '';
  });
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Sanitize HTML/Markdown content rendered via dangerouslySetInnerHTML.
 * Removes script tags, event handlers, and other XSS vectors.
 * Use this on every dangerouslySetInnerHTML usage.
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty) return '';
  // Dấu "<" của công thức (`x<y`) phải thành chữ trước khi lọc, không thì phần sau nó bị nuốt (WEB-48).
  // `<br>` kèm ký tự xuống dòng ⇒ chỉ giữ `<br>`: khung giữ nguyên dòng (`.out`, `pre`) vẽ cả hai thành hai dòng (sổ lỗi BRDOI2712).
  return DOMPurify.sanitize(thoatDauNhoHon(dirty).replace(/(<br\s*\/?>)\r?\n/gi, '$1'), {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote',
      'a', 'img',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'span', 'div', 'hr',
      // Thẻ định dạng thuần tuý, không mang thuộc tính nguy hiểm nào. Thiếu
      // chúng thì DOMPurify lặng lẽ gỡ thẻ, giữ chữ: 11/09/2026 đếm được
      // 13.600+ chỗ in đậm/nghiêng/số mũ biến mất trong 60 file Academy
      // ("Keep in mind:" dính liền vào câu sau, 10<sup>20</sup> thành "1020").
      'b', 'i', 'sup', 'sub', 'small',
      // Khối gập/mở: lời giải "🛠 Tự gõ tiếp dự án" của khoá React đóng sẵn trong <details> (25/09/2026).
      // Không kèm thuộc tính nào mới (kể cả `open`) ⇒ mọi khối luôn đóng khi tải trang.
      'details', 'summary',
    ],
    // `start`: <ol start="4"> — danh sách đánh số tiếp từ slide trước (thiếu nó thì mọi
    // danh sách lại đếm từ 1, SWT301 11/09/2026). Chỉ nhận số, vô hại.
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel', 'style', 'data-language', 'language', 'start'],
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target'],
  });
}

/**
 * Sanitize HTML for rich content coming from the TipTap editor
 * (Lesson Content / Teaching Notes). Same allowlist as
 * sanitizeHtml but with `data-language` exposed so future
 * server-side syntax highlight tokens survive the trip.
 */
export function sanitizeRichHtml(dirty: string): string {
  return sanitizeHtml(dirty);
}

export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * Format a VND amount as "1.234.567 ₫" (no decimals). Accepts number | string
 * (the finance API returns Decimal fields as strings to preserve precision).
 * Used everywhere in the MoneyFlow module.
 */
export const formatVnd = (value: number | string | null | undefined): string => {
  const n = typeof value === 'string' ? Number(value) : (value ?? 0);
  if (!Number.isFinite(n)) return '0 ₫';
  return `${Math.round(n).toLocaleString('vi-VN')} ₫`;
};

/** Format a USD amount as "$1,234.56" (2 decimals, en-US grouping). */
export const formatUsd = (value: number | string | null | undefined): string => {
  const n = typeof value === 'string' ? Number(value) : (value ?? 0);
  if (!Number.isFinite(n)) return '$0.00';
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/** Currency-aware money formatter for MoneyFlow: VND (default) or USD. */
export const formatMoney = (value: number | string | null | undefined, currency?: string | null): string =>
  currency === 'USD' ? formatUsd(value) : formatVnd(value);

/** Compact VND for tight spaces: 1.2tr / 950k / 500. */
export const formatVndCompact = (value: number | string | null | undefined): string => {
  const n = typeof value === 'string' ? Number(value) : (value ?? 0);
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}tỷ`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}tr`;
  if (abs >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(Math.round(n));
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
};

export const getImageUrl = (url?: string): string => {
  if (!url) return '/placeholder.jpg';
  if (url.startsWith('http')) return url;
  return `${process.env.NEXT_PUBLIC_API_URL}${url}`;
};

/**
 * Build a playable URL for a track / audio file.
 *
 * `localPath` from the backend can be one of three things, and
 * each needs a different host. We pick the right one in a single
 * place so the rules don't drift across components (admin page,
 * playlist view, music store, audio hook, etc.).
 *
 * 1. R2 bucket key, e.g. `audio/songs/abc.mp3`. Never starts
 *    with `/`, `uploads/`, or `http`. → public CDN URL so the
 *    browser streams directly from Cloudflare (Range support,
 *    no backend hop).
 * 2. Legacy local path, e.g. `uploads/songs/abc.mp3` or
 *    `/uploads/songs/abc.mp3`. → backend origin so nginx
 *    serves the file from disk. Used for the few pre-migration
 *    tracks still in the DB.
 * 3. A full https URL (YouTube, Spotify, direct R2 public URL).
 *    Return it as-is.
 * 4. Nothing useful. → backend streaming endpoint, which has
 *    the same R2-vs-local logic and will return a signed URL
 *    or 404.
 */
export const getMediaUrl = (
  localPath: string | null | undefined,
  audioUrl: string | null | undefined,
  trackId?: number | string,
): string => {
  const cdnBase =
    // Dự phòng = tên miền CDN công khai. KHÔNG dùng endpoint API
    // `<account>.r2.cloudflarestorage.com`: nó đòi chữ ký (GET trần ⇒ 403),
    // không qua CDN, và lộ account id trong gói JS (sửa 14/11/2026).
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL || 'https://media.cuongthai.com';
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || 'https://api.cuongthai.com';

  const lp = (localPath ?? '').trim();
  const au = (audioUrl ?? '').trim();

  // (0) Object/data URLs are optimistic local previews created with
  // URL.createObjectURL()/FileReader while an upload is in flight
  // (e.g. avatar/cover cropper, image message preview). They are
  // already directly renderable by the browser — NEVER prepend the
  // CDN base to them. Doing so produced
  // `https://<r2>.cloudflarestorage.com/blob:https://.../<uuid>`
  // which 400s at R2. Return them untouched.
  if (lp.startsWith('blob:') || lp.startsWith('data:')) return lp;
  if (au.startsWith('blob:') || au.startsWith('data:')) return au;

  // (0b) Link phát của trang nhạc (máy chủ trả kèm vé 10 phút, 22/12/2026) ⇒ giữ dạng KHÔNG vé làm địa chỉ cố định của bài;
  // MusicAudioController ghép vé tươi ngay lúc phát (lib/veNhac.ts).
  if (trackId != null && /\/api\/v1\/music\/stream\/\d+/.test(au)) {
    return `${apiBase}/api/v1/music/stream/${trackId}`;
  }

  // (1) R2 key → backend stream endpoint. We deliberately go
  // through the API instead of pointing directly at
  // `https://media.cuongthai.com/<key>` because:
  //
  //   - MusicAudioController creates the <audio> element with
  //     `crossOrigin = 'anonymous'` (needed by the Web Audio
  //     AnalyserNode that powers the visualizer).
  //   - With crossOrigin = 'anonymous', the browser performs a
  //     CORS check on the byte stream.
  //   - Cloudflare R2's bucket has no CORS policy — the deployed
  //     R2 access token does not carry `s3:PutBucketCORS`, and
  //     the dashboard is not reachable from this code path.
  //     Without CORS headers, direct requests to
  //     media.cuongthai.com are rejected by the browser, and
  //     signed R2 URLs hit the same wall.
  //
  // The backend's /api/v1/music/stream/:id endpoint now streams
  // the R2 bytes itself (proxy, not redirect), and the backend
  // already serves CORS headers for the cuongthai.com origin
  // via the global `cors()` middleware. So the <audio> sees a
  // same-first-party response and starts playing.
  //
  // Cost: one extra hop through Node.js per play. Acceptable for
  // the music workload; the alternative is to disable the
  // visualizer (`crossOrigin = null`) which is the more visible
  // regression.
  if (
    lp &&
    !lp.startsWith('/') &&
    !lp.startsWith('uploads/') &&
    !lp.startsWith('http')
  ) {
    if (trackId != null) {
      return `${apiBase}/api/v1/music/stream/${trackId}`;
    }
    // No track ID — fall back to the direct CDN URL. This path
    // is rare (only hit by components that build media URLs
    // outside the track context, e.g. cover-art previews); those
    // components render <img>, not <audio>, so the CORS issue
    // doesn't apply.
    return `${cdnBase}/${lp}`;
  }

  // (2) Legacy local path
  if (lp.startsWith('uploads/')) {
    return `${apiBase}/${lp}`;
  }
  if (lp.startsWith('/')) {
    return `${apiBase}${lp}`;
  }

  // (3) Remote URL (YouTube, Spotify, etc.). These are full
  // https URLs the browser can hit directly; crossOrigin + CORS
  // are still required for the audio element but the upstream
  // YouTube/Spotify hosts already set Access-Control-Allow-Origin
  // for the public web, so they work.
  if (au.startsWith('http')) {
    return au;
  }

  // (4) Backend stream endpoint fallback (handles missing-key 404).
  if (trackId != null) {
    return `${apiBase}/api/v1/music/stream/${trackId}`;
  }
  return '';
};
