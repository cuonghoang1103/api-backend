/**
 * ============================================================
 * IndexNow Service — báo công cụ tìm kiếm crawl URL ngay
 *
 * IndexNow (indexnow.org) là một giao thức mở: gửi MỘT lời gọi
 * là báo cho Bing, Yandex, Coc Coc, Seznam… biết những URL nào
 * vừa đổi để chúng crawl lại — không phải chờ crawl định kỳ.
 * Miễn phí, không cần tài khoản; chỉ cần một file key công khai
 * đặt ở gốc site (frontend/public/<key>.txt) để chứng minh sở hữu.
 *
 * Ở đây ta lấy toàn bộ URL từ sitemap.xml rồi nộp một lượt. Chạy
 * theo cron (mỗi 6 giờ) — xem cron.service.ts.
 * ============================================================
 */

import { logger } from '../utils/logger.js';

const HOST = 'cuongthai.com';
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const DEFAULT_KEY = 'cb36d6e5ecc54ce3ded3fbc9fa441682';
const MAX_URLS = 10000; // giới hạn IndexNow cho một lời gọi

export interface IndexNowResult {
  ok: boolean;
  submitted: number;
  status?: number;
  error?: string;
}

/** THUẦN. Mọi `<loc>` của site trong một tệp sitemap (hoặc mục lục sitemap); `<image:loc>` không tính. */
export const urlTrongSitemap = (xml: string): string[] =>
  [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1]!.trim()).filter((u) => u.startsWith(`https://${HOST}`));

/**
 * Lấy mọi URL trong sitemap.xml rồi nộp cho IndexNow.
 *
 * KHÔNG BAO GIỜ throw — cron gọi nó, một lỗi mạng không được phép
 * làm chết job. Mọi nhánh đều trả về một object kết quả.
 */
export async function submitSitemapToIndexNow(): Promise<IndexNowResult> {
  // Tôn trọng việc tắt tay: đặt INDEXNOW_ENABLED=false để im hẳn.
  if (process.env.INDEXNOW_ENABLED === 'false') {
    return { ok: true, submitted: 0 };
  }

  const key = process.env.INDEXNOW_KEY || DEFAULT_KEY;
  const keyLocation = `https://${HOST}/${key}.txt`;

  try {
    // ── 1. Lấy sitemap ──
    const sitemapRes = await fetch(SITEMAP_URL, {
      signal: AbortSignal.timeout(8000),
    });
    if (!sitemapRes.ok) {
      logger.warn('IndexNow: không tải được sitemap', { status: sitemapRes.status });
      return { ok: false, submitted: 0, status: sitemapRes.status, error: 'sitemap fetch failed' };
    }

    // ── 2. Rút mọi URL của site. Từ 24/12/2026 sitemap.xml là MỤC LỤC ⇒ mở từng tệp con; tệp con hỏng thì thiếu tệp đó. ──
    const xml = await sitemapRes.text();
    const tep = /<sitemapindex[\s>]/i.test(xml)
      ? await Promise.all(urlTrongSitemap(xml).map(async (u) => {
        const r = await fetch(u, { signal: AbortSignal.timeout(30_000) }).catch(() => null);
        if (!r?.ok) { logger.warn('IndexNow: không tải được sitemap con', { url: u, status: r?.status }); return ''; }
        return r.text();
      }))
      : [xml];
    const urlList = [...new Set(tep.flatMap(urlTrongSitemap))].slice(0, MAX_URLS);

    if (urlList.length === 0) {
      logger.warn('IndexNow: sitemap không có URL nào của site', { host: HOST });
      return { ok: false, submitted: 0, error: 'no urls' };
    }

    // ── 3. Nộp cho IndexNow ──
    const postRes = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation, urlList }),
      signal: AbortSignal.timeout(8000),
    });

    // 200/202 = nhận rồi. Code khác thì cảnh báo nhưng KHÔNG throw.
    const ok = postRes.status === 200 || postRes.status === 202;
    if (ok) {
      logger.info('IndexNow: đã nộp URL', { submitted: urlList.length, status: postRes.status });
    } else {
      logger.warn('IndexNow: endpoint trả mã lạ', { submitted: urlList.length, status: postRes.status });
    }

    return { ok, submitted: urlList.length, status: postRes.status };
  } catch (err) {
    logger.error('IndexNow: lỗi khi nộp', { error: (err as Error).message });
    return { ok: false, submitted: 0, error: (err as Error).message };
  }
}
