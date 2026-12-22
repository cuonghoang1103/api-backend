'use client';

import { useEffect } from 'react';
import { apLopUiV2 } from '@/lib/uiV2';

/**
 * Fades out and removes the boot splash (`#app-splash`) that is rendered
 * directly in the server HTML (see app/layout.tsx). The splash paints
 * instantly on the home page / PWA launch (before React hydrates); this
 * component dismisses it once the app is interactive.
 *
 * Renders nothing. Keeps a small minimum on-screen time so a fast load
 * doesn't produce a jarring one-frame flash, and a hard safety timeout so
 * the splash can never get "stuck" if something goes wrong.
 */
export default function AppBootSplash() {
  useEffect(() => {
    // Gắn lại lớp `ui-v2` nếu React vừa dựng lại <html> (hydrate lỗi) — trang không dùng useUiV2 cũng được che.
    apLopUiV2();
    const el = document.getElementById('app-splash');
    if (!el) return;
    const html = document.documentElement;
    // Trang con: splash chưa từng hiện (lib/bootSplash.ts) ⇒ không có gì để tắt.
    if (!html.hasAttribute('data-splash')) return;

    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      el.classList.add('app-splash--hide');
      // Remove from the DOM after the fade so it can't intercept anything.
      window.setTimeout(() => { el.remove(); html.removeAttribute('data-splash'); }, 500);
    };

    // Show for at least ~400ms (feels intentional, not a flash), then hide
    // on the next paint after the app is mounted.
    const MIN_MS = 400;
    const started = Number(el.dataset.t0 || Date.now());
    const elapsed = Date.now() - started;
    const t = window.setTimeout(remove, Math.max(0, MIN_MS - elapsed));

    // Safety net: never let it linger.
    const safety = window.setTimeout(remove, 6000);

    return () => {
      window.clearTimeout(t);
      window.clearTimeout(safety);
    };
  }, []);

  return null;
}
