/**
 * Kịch bản 2 — Tầng bộ nhớ đệm: Cloudflare CDN và Redis.
 *
 * Bài học cốt lõi mà hoạt hình này truyền tải rõ hơn mọi slide: HIT và MISS
 * không khác nhau ở "nhanh/chậm" — chúng khác nhau ở SỐ CHẶNG phải đi.
 * HIT dừng ở chặng thứ nhất; MISS đi hết dây chuyền rồi còn phải quay lại
 * ghi cache. Người xem thấy tận mắt quãng đường dài ra bao nhiêu.
 *
 * Rà soát 21/12/2026 (mục 58): đối chiếu Cloudflare docs “Cloudflare cache
 * responses” + “Default cache behavior” (cập nhật 04/09/2026), RFC 9111/5861,
 * Redis SET, TanStack Query v5. Số ms là MINH HOẠ (tổng = cộng chip từng chặng).
 * Giả định: đã có Cache Rule cho /posts/* (Cloudflare mặc định KHÔNG cache JSON).
 */

import { Zap } from 'lucide-react';
import type { Scenario, SimStep } from '../types';

const nodes = [
  { id: 'client', label: 'Browser', kind: 'client' as const, x: 105, y: 300, sublabel: { vi: 'Người dùng ở Hà Nội', en: 'User in Hanoi' } },
  { id: 'cdn', label: 'Cloudflare', kind: 'edge' as const, x: 330, y: 300, sublabel: { vi: 'Edge PoP · Singapore', en: 'Edge PoP · Singapore' } },
  { id: 'api', label: 'Origin API', kind: 'server' as const, x: 575, y: 300, sublabel: { vi: 'Node.js · VPS', en: 'Node.js · VPS' } },
  { id: 'redis', label: 'Redis', kind: 'cache' as const, x: 820, y: 145, sublabel: { vi: 'Bộ đệm trong RAM', en: 'In-memory cache' } },
  { id: 'db', label: 'PostgreSQL', kind: 'db' as const, x: 820, y: 430, sublabel: { vi: 'Nguồn sự thật', en: 'Source of truth' } },
];

const edges = [
  { id: 'e_client_cdn', from: 'client', to: 'cdn' },
  { id: 'e_cdn_api', from: 'cdn', to: 'api' },
  { id: 'e_api_redis', from: 'api', to: 'redis' },
  { id: 'e_api_db', from: 'api', to: 'db' },
];

const ARTICLE = {
  id: 42,
  title: 'Event loop giải thích dễ hiểu',
  author: 'Cường Hoàng',
  views: 12840,
  renderedAt: '2026-07-28T09:12:44.010Z',
};

export const cachingScenario: Scenario = {
  id: 'caching',
  name: { vi: 'Tầng đệm — CDN & Redis', en: 'Caching layer — CDN & Redis' },
  tagline: {
    vi: 'So sánh HIT, MISS, bản cũ + tái xác thực và purge sau khi ghi ở hai tầng đệm Cloudflare CDN và Redis — kèm TTL, ETag/304, cache-aside và bài toán cache stampede. Số ms là minh hoạ.',
    en: 'Compare HIT, MISS, stale + revalidate and purge-after-write across a Cloudflare CDN tier and a Redis tier — with TTL, ETag/304, cache-aside and the cache-stampede problem. Milliseconds are illustrative.',
  },
  icon: Zap,
  accent: '#a855f7',
  keywords: ['cache', 'bo nho dem', 'CDN', 'Cloudflare', 'CF-Cache-Status', 'Redis', 'TTL', 'HIT', 'MISS', 'EXPIRED', 'DYNAMIC', 'BYPASS', 'UPDATING', 'stale-while-revalidate', 'ETag', '304', 'purge', 'invalidation', 'cache-aside', 'stampede', 'SET NX', 'invalidateQueries', 'TanStack'],
  // Tên đúng nghĩa cho từng màu luồng trong kịch bản này.
  flowLabels: {
    GET: { vi: 'GET (HTTP đọc)', en: 'GET (HTTP read)' },
    PUT: { vi: 'Ghi dữ liệu (PUT / UPDATE)', en: 'Write data (PUT / UPDATE)' },
    POST: { vi: 'Ghi vào đệm (Redis SET … EX)', en: 'Write to cache (Redis SET … EX)' },
    DELETE: { vi: 'Làm mất hiệu lực (DEL / purge)', en: 'Invalidate (DEL / purge)' },
    QUERY: { vi: 'Tra khoá Redis / truy vấn SQL', en: 'Redis lookup / SQL query' },
    CACHE_HIT: { vi: 'Trả từ đệm (HIT / bản cũ)', en: 'Served from cache (HIT / stale)' },
    CACHE_MISS: { vi: 'Trượt đệm (MISS)', en: 'Cache miss' },
    RESPONSE: { vi: 'Phản hồi', en: 'Response' },
    INTERNAL: { vi: 'Làm mới ở nền', en: 'Background refresh' },
  },
  references: [
    {
      title: 'Cloudflare Docs — Cloudflare cache responses (CF-Cache-Status), cập nhật 04/09/2026',
      url: 'https://developers.cloudflare.com/cache/concepts/cache-responses/',
      kind: 'official',
      note: {
        vi: 'Phân biệt HIT · MISS · EXPIRED · STALE (origin không liên lạc được) · UPDATING (SWR bất đồng bộ) · BYPASS · DYNAMIC; Age đặt lại khi tái xác thực/purge.',
        en: 'HIT · MISS · EXPIRED · STALE (origin unreachable) · UPDATING (async SWR) · BYPASS · DYNAMIC; Age resets on revalidation/purge.',
      },
    },
    {
      title: 'Cloudflare Docs — Default cache behavior',
      url: 'https://developers.cloudflare.com/cache/concepts/default-cache-behavior/',
      kind: 'official',
      note: { vi: 'Mặc định cache theo đuôi tệp; không cache HTML/JSON nếu không có Cache Rule.', en: 'Caches by file extension by default; no HTML/JSON without a Cache Rule.' },
    },
    {
      title: 'RFC 5861 — HTTP Cache-Control Extensions for Stale Content',
      url: 'https://www.rfc-editor.org/rfc/rfc5861',
      kind: 'official',
      note: { vi: '§3 stale-while-revalidate, §4 stale-if-error.', en: '§3 stale-while-revalidate, §4 stale-if-error.' },
    },
    {
      title: 'Redis Docs — SET (NX, EX; mẫu khoá đơn giản và Redlock)',
      url: 'https://redis.io/docs/latest/commands/set/',
      kind: 'official',
      note: { vi: 'Mục Patterns: SET … NX EX làm khoá, giải phóng bằng token; khuyên Redlock khi cần bảo đảm hơn.', en: 'Patterns: SET … NX EX as a lock, release with a token; Redlock recommended for stronger guarantees.' },
    },
    {
      title: 'TanStack Query v5 — Query Invalidation',
      url: 'https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation',
      kind: 'official',
      note: { vi: 'invalidateQueries: đánh dấu stale + refetch nền nếu đang hiển thị; không đụng HTTP cache.', en: 'invalidateQueries: marks stale + background refetch if rendered; does not touch the HTTP cache.' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '12.1',
    slug: 'nodejs-12-1-redis-co-ban',
    title: { vi: 'Redis thực chất là gì, và thời gian trôi đi đâu', en: 'What Redis really is, and where the time goes' },
  },
  nodes,
  edges,
  options: [
    {
      id: 'layer',
      label: { vi: 'Tầng đệm', en: 'Cache tier' },
      defaultValue: 'cdn',
      choices: [
        { value: 'cdn', label: 'Cloudflare CDN', color: '#f97316', hint: { vi: 'Đệm ở biên, gần người dùng', en: 'Edge cache, close to the user' } },
        { value: 'redis', label: 'Redis', color: '#a855f7', hint: { vi: 'Đệm phía server, dùng chung', en: 'Server-side shared cache' } },
      ],
    },
    {
      id: 'result',
      label: { vi: 'Kết quả tra đệm', en: 'Cache outcome' },
      defaultValue: 'hit',
      choices: [
        { value: 'hit', label: 'HIT', color: '#a855f7' },
        { value: 'miss', label: 'MISS', color: '#b08968' },
        { value: 'stale', label: 'STALE + revalidate', color: '#38bdf8', hint: { vi: 'Trả bản cũ ngay, làm mới ngầm', en: 'Serve stale now, refresh in background' } },
        { value: 'invalidate', label: 'PURGE sau khi ghi', color: '#f43f5e', hint: { vi: 'Ghi dữ liệu → xoá đệm', en: 'Write data → drop the cache' } },
      ],
    },
  ],

  build({ layer = 'cdn', result = 'hit' }) {
    const steps: SimStep[] = [];
    const atCdn = layer === 'cdn';

    const isWrite = result === 'invalidate';
    steps.push({
      id: 'req',
      edge: 'e_client_cdn',
      kind: isWrite ? 'PUT' : 'GET',
      duration: 1100,
      latencyMs: 18,
      packetLabel: isWrite ? 'PUT /posts/42' : 'GET /posts/42',
      title: isWrite
        ? { vi: 'Tác giả lưu bản sửa của bài viết', en: 'The author saves an edit to the article' }
        : { vi: 'Người dùng mở bài viết', en: 'User opens the article' },
      detail: isWrite
        ? {
            vi: 'Lần này là một REQUEST GHI: trình duyệt gửi PUT /posts/42 kèm nội dung mới. Nó vẫn đi qua Cloudflare (proxy) như mọi request khác. Câu hỏi của nhánh này: sau khi ghi, các bản đệm cũ được dọn thế nào? Nhánh này giống nhau ở cả hai lựa chọn “Tầng đệm”: giả định bài viết đang được đệm ở CẢ Redis lẫn CDN.',
            en: 'This time it is a WRITE: the browser sends PUT /posts/42 with the new content. It still passes through Cloudflare (the proxy) like any request. This branch asks: after the write, how do the old cached copies get cleaned up? It is the same for both “Cache tier” choices: assume the article is cached in BOTH Redis and the CDN.',
          }
        : {
            vi: 'BỘ ĐỆM (cache) là nơi giữ sẵn bản sao câu trả lời để lần sau khỏi tính lại; mỗi bản sao được tìm bằng một KHOÁ (ở CDN thường là URL). Request đi tới một điểm hiện diện (PoP — trung tâm dữ liệu biên) của Cloudflare. Anycast + định tuyến mạng thường đưa bạn tới PoP gần về mặt MẠNG, nhưng không bảo đảm gần nhất về địa lý (tuỳ định tuyến, peering, gói dịch vụ) — ví dụ này giả định PoP Singapore. (REQUEST = yêu cầu đi từ trình duyệt; RESPONSE = phản hồi quay về; mỗi chặng trên hình có mũi tên chỉ hướng.)',
            en: 'A CACHE keeps ready-made copies of answers so they need not be recomputed; each copy is found by a KEY (at a CDN usually the URL). The request reaches a Cloudflare point of presence (PoP — an edge data centre). Anycast plus network routing usually lands you at a PoP that is close in NETWORK terms, but not guaranteed to be the geographically nearest (routing, peering and plan matter) — this example assumes the Singapore PoP. (REQUEST = what the browser sends; RESPONSE = what comes back; each leg in the picture has an arrow showing direction.)',
          },
      headers: isWrite
        ? { 'Content-Type': 'application/json', Authorization: 'Bearer …' }
        : { Accept: 'application/json', Host: 'cuongthai.com' },
      nodeStates: { client: 'active', cdn: 'processing' },
      sfx: 'swoosh',
    });

    /* ── Nhánh HIT ở CDN ───────────────────────────────────────── */
    if (atCdn && result === 'hit') {
      steps.push({
        id: 'cdn-hit',
        at: 'cdn',
        kind: 'CACHE_HIT',
        duration: 1200,
        latencyMs: 4,
        title: { vi: 'CACHE HIT tại biên', en: 'CACHE HIT at the edge' },
        detail: {
          vi: 'HIT = tìm thấy bản sao còn HẠN (TTL — thời gian sống — chưa hết). PoP có bản còn hạn của khoá này nên trả lời luôn; origin (máy chủ gốc) không nhận request này — VPS, Node, Postgres không phải làm gì. Giả định: đã có Cache Rule cho phép cache /posts/* (Cloudflare mặc định KHÔNG cache JSON/HTML — khi đó trạng thái là DYNAMIC). Header Age = số giây bản sao đã nằm trong cache; với Tiered Cache, Age có thể kế thừa từ tầng trên. Lợi ích lớn của CDN thường là gánh bớt tải khỏi origin, không chỉ bớt vài chục ms.',
          en: 'HIT = a copy that is still FRESH (its TTL — time to live — has not run out). The PoP holds a fresh copy for this key and answers at once; the origin (your server) never gets this request — VPS, Node and Postgres do nothing. Assumption: a Cache Rule allows caching /posts/* (Cloudflare does NOT cache JSON/HTML by default — that would show DYNAMIC). The Age header = seconds the copy has been in cache; with Tiered Cache, Age may be inherited from an upper tier. A CDN’s big win is usually load removed from the origin, not just a few dozen ms.',
        },
        headers: { 'CF-Cache-Status': 'HIT', Age: '243', 'Cache-Control': 'public, max-age=600', ETag: '"a1b2c3"' },
        payload: ARTICLE,
        nodeStates: { cdn: 'success' },
        sfx: 'ping',
        log: { vi: 'CF-Cache-Status: HIT · Age: 243s · edge=SIN', en: 'CF-Cache-Status: HIT · Age: 243s · edge=SIN' },
        teachingNote: {
          vi: 'Nhấn mạnh: với HIT, origin không nhận request nào. Chỉ dữ liệu CÔNG KHAI mới nên nằm ở cache CHUNG như CDN; dữ liệu riêng theo người dùng/phân quyền cần Cache-Control: private hoặc no-store.',
          en: 'Emphasise: on a HIT the origin receives nothing. Only PUBLIC data belongs in a SHARED cache like a CDN; per-user or permission-gated data needs Cache-Control: private or no-store.',
        },
      });
      steps.push(...hitResponse('cdn'));
      return steps;
    }

    /* ── Nhánh STALE-WHILE-REVALIDATE ──────────────────────────── */
    if (result === 'stale' && !atCdn) {
      steps.push(...redisStale());
      return steps;
    }
    if (result === 'stale') {
      steps.push({
        id: 'cdn-stale',
        at: 'cdn',
        kind: 'CACHE_HIT',
        duration: 1200,
        latencyMs: 4,
        title: { vi: 'CDN: bản đệm hết hạn nhưng còn trong cửa sổ stale-while-revalidate', en: 'CDN: the copy expired but is inside the stale-while-revalidate window' },
        detail: {
          vi: 'STALE (cũ) = bản sao đã quá max-age. Header `stale-while-revalidate=600` (RFC 5861) cho phép cache CHUNG trả bản cũ trong tối đa 600 giây SAU khi hết hạn, đồng thời làm mới ở nền. Người dùng nhận ngay độ trễ cỡ HIT; đổi lại dữ liệu có thể cũ tới max-age + 600 s (cộng thời gian làm mới), không phải “vài giây”. Ở Cloudflare, trạng thái của lượt này là UPDATING (theo tài liệu); còn CF-Cache-Status: STALE nghĩa là bản cũ được phục vụ vì KHÔNG liên lạc được origin. Hỗ trợ thật tuỳ CDN/cấu hình (ví dụ must-revalidate tắt cơ chế này).',
          en: 'STALE = the copy is past its max-age. The header `stale-while-revalidate=600` (RFC 5861) lets a SHARED cache serve the stale copy for up to 600 seconds AFTER expiry while refreshing in the background. The user gets HIT-like latency; in exchange the data may be up to max-age + 600 s old (plus refresh time), not “a few seconds”. At Cloudflare this request’s status is UPDATING (per the docs); CF-Cache-Status: STALE instead means the stale copy was served because the origin could NOT be reached. Real support depends on the CDN/config (e.g. must-revalidate disables it).',
        },
        headers: { 'CF-Cache-Status': 'UPDATING', 'Cache-Control': 'public, max-age=60, stale-while-revalidate=600', Age: '95' },
        payload: ARTICLE,
        nodeStates: { cdn: 'success' },
        sfx: 'ping',
        log: { vi: 'CF-Cache-Status: UPDATING · Age 95s > max-age 60s · trong cửa sổ SWR 600s', en: 'CF-Cache-Status: UPDATING · Age 95s > max-age 60s · inside SWR window 600s' },
      });
      steps.push(...hitResponse('cdn', true));
      steps.push({
        id: 'revalidate',
        edge: 'e_cdn_api',
        kind: 'INTERNAL',
        duration: 1000,
        packetLabel: 'If-None-Match',
        title: { vi: 'CDN tái xác thực với origin ở nền', en: 'The CDN revalidates with the origin in the background' },
        detail: {
          vi: 'Người dùng đã nhận dữ liệu và không chờ bước này. TÁI XÁC THỰC: Cloudflare gửi về origin một request CÓ ĐIỀU KIỆN kèm ETag (mã phiên bản của nội dung) cũ: “bản `\"a1b2c3\"` còn đúng không?”. Chi phí được dời khỏi đường găng (critical path) của người dùng. Nếu origin lỗi hoặc không phản hồi, bản cũ vẫn có thể được phục vụ tiếp trong giới hạn cấu hình (stale-if-error).',
          en: 'The user already has the data and is not waiting. REVALIDATION: Cloudflare sends the origin a CONDITIONAL request carrying the old ETag (a version tag for the content): “is `\"a1b2c3\"` still current?”. The cost moved off the user’s critical path. If the origin errors or does not answer, the stale copy may keep being served within configured limits (stale-if-error).',
        },
        headers: { 'If-None-Match': '"a1b2c3"' },
        nodeStates: { api: 'processing' },
        sfx: 'blip',
      });
      steps.push({
        id: 'revalidate-done',
        at: 'api',
        kind: 'RESPONSE',
        duration: 900,
        title: { vi: 'Đệm được làm mới, Age về 0', en: 'Cache refreshed, Age back to 0' },
        detail: {
          vi: 'Hai khả năng: nội dung KHÔNG đổi (ETag khớp) ⇒ origin trả 304 Not Modified, không gửi lại thân, CDN giữ bản cũ và gia hạn; nội dung ĐÃ đổi ⇒ origin trả 200 kèm bản mới thay thế. Theo tài liệu Cloudflare, Age được đặt lại khi tái xác thực. 304 chỉ có khi origin hỗ trợ request có điều kiện (ETag/Last-Modified).',
          en: 'Two outcomes: content UNCHANGED (ETag matches) ⇒ the origin answers 304 Not Modified with no body, the CDN keeps and re-freshens its copy; content CHANGED ⇒ the origin answers 200 with the new copy. Per Cloudflare’s docs, Age resets on revalidation. A 304 only happens if the origin supports conditional requests (ETag/Last-Modified).',
        },
        status: 304,
        nodeStates: { api: 'success', cdn: 'success' },
        sfx: 'success',
      });
      return steps;
    }

    /* ── Nhánh PURGE sau khi ghi ───────────────────────────────── */
    if (result === 'invalidate') {
      steps.push({
        id: 'write',
        edge: 'e_cdn_api',
        kind: 'PUT',
        duration: 1000,
        packetLabel: 'PUT /posts/42',
        title: { vi: 'Lệnh ghi được chuyển thẳng về origin', en: 'The write is forwarded straight to the origin' },
        detail: {
          vi: 'Trong luồng HTTP/CDN này, PUT được chuyển thẳng về origin — CDN không trả lời một lệnh ghi bằng bản đệm. Đó là giới hạn của ví dụ: ở tầng ứng dụng vẫn có chiến lược ghi QUA đệm như write-through (ghi đệm và CSDL cùng lúc) hay write-back (ghi đệm trước, CSDL sau). Ở đây dùng cache-aside: ghi CSDL rồi làm mất hiệu lực đệm.',
          en: 'In this HTTP/CDN flow the PUT is forwarded to the origin — a CDN does not answer a write from cache. That is a limit of the example: at the application level there are write-THROUGH-the-cache strategies such as write-through (cache and DB together) or write-back (cache first, DB later). Here it is cache-aside: write the DB, then invalidate the cache.',
        },
        headers: { 'Cache-Control': 'no-store' },
        nodeStates: { cdn: 'active', api: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'db-write',
        edge: 'e_api_db',
        kind: 'PUT',
        duration: 1000,
        latencyMs: 12,
        packetLabel: 'UPDATE',
        title: { vi: 'Ghi vào nguồn sự thật', en: 'Write to the source of truth' },
        detail: {
          vi: 'CSDL được cập nhật trước. Lý do thứ tự này thường được chọn: nếu xoá đệm TRƯỚC, một request đọc chen vào giữa có thể đọc dòng cũ từ CSDL rồi nạp lại đệm bằng giá trị cũ. Ghi CSDL rồi mới xoá thu hẹp cửa sổ đó nhưng KHÔNG loại bỏ mọi tình huống đua (một lượt đọc bắt đầu trước khi ghi vẫn có thể nạp bản cũ sau lệnh xoá). Cách giảm thêm: TTL làm lưới an toàn, xoá trễ lần hai, khoá có phiên bản.',
          en: 'The database is updated first. Why this order is usually chosen: delete the cache FIRST and a read slipping in between may load the old row and refill the cache with it. Write-then-delete narrows that window but does NOT remove every race (a read that began before the write can still refill the old value after the delete). Further mitigations: a TTL as a safety net, a delayed second delete, versioned keys.',
        },
        nodeStates: { db: 'processing' },
        sfx: 'click',
      });
      steps.push({
        id: 'purge',
        edge: 'e_api_redis',
        kind: 'DELETE',
        duration: 1000,
        packetLabel: 'DEL post:42',
        title: { vi: 'Tầng 1 — Redis: xoá đúng một khoá (DEL)', en: 'Tier 1 — Redis: delete exactly one key (DEL)' },
        detail: {
          vi: 'LÀM MẤT HIỆU LỰC (invalidation) bản đệm Redis bằng `DEL post:42` — xoá khoá thay vì ghi đè. Lý do thường gặp: hai lệnh ghi song song mà ghi đè thì có thể để lại giá trị của lệnh cũ hơn; xoá thì lần đọc sau phải nạp lại từ CSDL. Kết quả `(integer) 1` = đã xoá 1 khoá; `0` = khoá vốn không có. Bước này CHỈ chạm Redis — bản trên CDN vẫn còn nguyên (bước sau).',
          en: 'INVALIDATE the Redis copy with `DEL post:42` — delete rather than overwrite. Usual reason: with two concurrent writes an overwrite may leave the older value; a delete makes the next read reload from the DB. Result `(integer) 1` = one key deleted; `0` = the key was not there. This step touches ONLY Redis — the CDN copy is still intact (next step).',
        },
        nodeStates: { db: 'success', redis: 'error' },
        sfx: 'buzz',
        log: { vi: 'DEL post:42 → (integer) 1', en: 'DEL post:42 → (integer) 1' },
      });
      steps.push({
        id: 'purge-cdn',
        edge: 'e_cdn_api',
        reverse: true,
        kind: 'DELETE',
        duration: 1000,
        packetLabel: 'purge URL / tag',
        title: { vi: 'Tầng 2 — CDN: purge đúng URL hoặc tag', en: 'Tier 2 — CDN: purge the exact URL or tag' },
        detail: {
          vi: 'Một thao tác KHÁC hẳn DEL: origin gọi API purge của Cloudflare để xoá bản đệm của `/posts/42` theo URL, hoặc theo tag `post-42` nếu tài khoản hỗ trợ purge theo tag. Lệnh lan ra các PoP cần một khoảng thời gian, và có thể THẤT BẠI (lỗi mạng, hết hạn mức API) — nên cần kiểm kết quả, thử lại, và để TTL làm lưới an toàn. Hình vẽ API → PoP cho gọn; thực tế lệnh đi qua API của Cloudflare.',
          en: 'A very DIFFERENT operation from DEL: the origin calls Cloudflare’s purge API to drop the cached `/posts/42`, by URL, or by tag `post-42` if the account supports tag purge. Propagation to the PoPs takes some time and the call can FAIL (network error, API rate limit) — so check the result, retry, and keep a TTL as a safety net. Drawn as API → PoP for simplicity; in reality it goes through Cloudflare’s API.',
        },
        nodeStates: { api: 'processing', cdn: 'error' },
        sfx: 'buzz',
        log: { vi: 'purge files=[/posts/42] → success: true (hoặc lỗi ⇒ thử lại)', en: 'purge files=[/posts/42] → success: true (or error ⇒ retry)' },
        teachingNote: {
          vi: 'Nhắc học viên: purge đúng URL/tag cần thiết, tránh “purge everything” khi không cần — purge sạch giữa giờ cao điểm làm mọi request cùng MISS và dồn về origin.',
          en: 'Remind learners: purge just the URL/tag needed and avoid “purge everything” unless necessary — a full purge at peak makes every request MISS and pile onto the origin.',
        },
      });
      steps.push({
        id: 'purge-res',
        edge: 'e_cdn_api',
        reverse: true,
        kind: 'RESPONSE',
        duration: 900,
        status: 200,
        packetLabel: '200 OK',
        title: { vi: 'Trả kết quả ghi — khoá đã xoá ở Redis và CDN', en: 'Write acknowledged — key dropped in Redis and the CDN' },
        detail: {
          vi: 'Nếu cả DEL lẫn purge thành công và không có tình huống đua, lượt đọc kế tiếp sẽ MISS rồi nạp bản mới từ CSDL — một lần MISS có kiểm soát thường tốt hơn phục vụ dữ liệu sai. Nhưng đó KHÔNG phải bảo đảm: một lượt đọc đồng thời có thể nạp lại bản cũ, purge có thể chưa lan hết hoặc thất bại, và bản trên trình duyệt người khác vẫn còn tới khi hết max-age.',
          en: 'If both DEL and purge succeed and no race occurs, the next read will MISS and load the new row from the DB — a controlled miss usually beats serving wrong data. But it is NOT guaranteed: a concurrent read may refill the old copy, the purge may not have propagated or may have failed, and copies in other people’s browsers stay until max-age runs out.',
        },
        nodeStates: { api: 'success', cdn: 'idle' },
        sfx: 'success',
      });
      steps.push({
        id: 'purge-client',
        edge: 'e_client_cdn',
        reverse: true,
        kind: 'RESPONSE',
        duration: 950,
        status: 200,
        packetLabel: '200 OK',
        title: { vi: 'Client nhận xác nhận', en: 'Client receives the acknowledgement' },
        detail: {
          vi: 'Frontend thường gọi `queryClient.invalidateQueries({ queryKey: [“post”, 42] })` (TanStack Query v5). Lệnh này đánh dấu query đó là stale, và nếu nó đang được hiển thị thì refetch ở nền — KHÔNG xoá HTTP cache của trình duyệt, cũng không bảo đảm refetch thành công. Đây là hai lớp khác nhau: cache ỨNG DỤNG (bộ nhớ của TanStack trong JS) và HTTP CACHE của trình duyệt (theo Cache-Control). Nếu phản hồi GET còn hạn trong HTTP cache (max-age=600), lần refetch có thể nhận lại bản cũ — nên API dữ liệu hay đổi thường đặt max-age ngắn cho trình duyệt.',
          en: 'The frontend typically calls `queryClient.invalidateQueries({ queryKey: [“post”, 42] })` (TanStack Query v5). It marks that query stale and, if it is currently rendered, refetches in the background — it does NOT clear the browser’s HTTP cache, nor guarantee the refetch succeeds. These are two different layers: the APPLICATION cache (TanStack’s in-memory store in JS) and the browser’s HTTP CACHE (driven by Cache-Control). If the GET response is still fresh in the HTTP cache (max-age=600), the refetch may get the old copy back — so frequently changing API data usually gets a short browser max-age.',
        },
        nodeStates: { client: 'success' },
        sfx: 'ping',
      });
      return steps;
    }

    /* ── Nhánh MISS (mặc định) ─────────────────────────────────── */
    if (atCdn) {
      steps.push({
        id: 'cdn-miss',
        at: 'cdn',
        kind: 'CACHE_MISS',
        duration: 1100,
        latencyMs: 6,
        title: { vi: 'CACHE MISS tại biên', en: 'CACHE MISS at the edge' },
        detail: {
          vi: 'MISS = khoá ĐỦ ĐIỀU KIỆN cache nhưng PoP chưa có bản nào (ví dụ: chưa ai ở PoP này mở bài, hoặc bản cũ đã bị purge/đẩy ra). Cloudflare phân biệt rõ các trường hợp khác: EXPIRED — có bản nhưng hết hạn, phục vụ từ origin; DYNAMIC — KHÔNG đủ điều kiện cache ngay lúc request (ví dụ JSON không có Cache Rule), đi thẳng về origin, không tra cache; BYPASS — đủ điều kiện lúc request nhưng phản hồi origin không cho lưu (no-store, private, Set-Cookie…). Ở đây là MISS thật: đi tiếp về origin.',
          en: 'MISS = the key IS eligible for cache but this PoP has no copy (e.g. nobody at this PoP opened it yet, or it was purged/evicted). Cloudflare distinguishes the other cases: EXPIRED — a copy exists but expired, served from the origin; DYNAMIC — NOT eligible at request time (e.g. JSON with no Cache Rule), straight to the origin without a cache lookup; BYPASS — eligible at request time but the origin response forbade storing (no-store, private, Set-Cookie…). This is a true MISS: on to the origin.',
        },
        headers: { 'CF-Cache-Status': 'MISS' },
        nodeStates: { cdn: 'error' },
        sfx: 'buzz',
        log: { vi: 'CF-Cache-Status: MISS · fetch origin', en: 'CF-Cache-Status: MISS · fetch origin' },
      });
    }

    steps.push({
      id: 'to-origin',
      edge: 'e_cdn_api',
      kind: 'GET',
      duration: 1100,
      latencyMs: 46,
      packetLabel: 'GET /posts/42',
      title: { vi: 'Đi tiếp về origin', en: 'Travel on to the origin' },
      detail: atCdn
        ? {
            vi: 'Chặng dài nhất trong ví dụ: từ PoP về VPS (46 ms minh hoạ). Đây là quãng đường mà một lần HIT ở CDN đã cắt bỏ.',
            en: 'The longest leg in the example: PoP back to the VPS (46 ms, illustrative). This is the distance a CDN HIT removes.',
          }
        : {
            vi: 'Góc nhìn Redis: giả định đường dẫn này KHÔNG được cache ở CDN (DYNAMIC/BYPASS), nên Cloudflare chỉ chuyển tiếp request về VPS (46 ms minh hoạ). Mọi quyết định đệm ở nhánh này nằm trong ứng dụng Node.',
            en: 'Redis view: assume this path is NOT cached at the CDN (DYNAMIC/BYPASS), so Cloudflare simply forwards the request to the VPS (46 ms, illustrative). Every caching decision in this branch lives in the Node app.',
          },
      nodeStates: { cdn: 'active', api: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'redis-lookup',
      edge: 'e_api_redis',
      kind: 'QUERY',
      duration: 950,
      latencyMs: 1,
      packetLabel: 'GET post:42',
      title: { vi: 'Tra Redis trước khi đụng tới CSDL', en: 'Check Redis before touching the database' },
      detail: {
        vi: 'Redis là kho khoá–giá trị giữ dữ liệu trong RAM. Ứng dụng dùng mô hình CACHE-ASIDE: hỏi đệm trước, chỉ khi không có mới hỏi CSDL rồi tự nạp đệm. Một lượt GET trong mạng nội bộ thường dưới 1 ms (ví dụ minh hoạ 1 ms) — nhưng không phải mọi lượt: khoá lớn, mạng xa, Redis quá tải đều làm chậm. Kết quả tra (HIT hay MISS) ở bước kế tiếp.',
        en: 'Redis is a key–value store holding data in RAM. The app uses CACHE-ASIDE: ask the cache first, and only on a miss query the DB and fill the cache itself. A GET on a local network is often under 1 ms (1 ms here, illustrative) — but not always: big values, distant networks or an overloaded Redis slow it down. The outcome (HIT or MISS) is the next step.',
      },
      nodeStates: { redis: 'processing' },
      sfx: 'blip',
    });

    if (layer === 'redis' && result === 'hit') {
      steps.push({
        id: 'redis-hit',
        at: 'redis',
        kind: 'CACHE_HIT',
        duration: 1150,
        title: { vi: 'Redis HIT — chuỗi dừng tại đây', en: 'Redis HIT — the chain stops here' },
        detail: {
          vi: 'Khoá còn, TTL còn 412 giây. PostgreSQL không bị gọi. Ví dụ minh hoạ: 10.000 lượt xem/phút, TTL 600 s và không có purge thì CSDL chỉ nhận khoảng 1 truy vấn mỗi lần khoá hết hạn — cộng thêm mọi lượt trượt đồng thời lúc nạp lại (xem stampede ở nhánh MISS). Con số thật tuỳ tải, TTL, số lần nạp và mức đồng thời.',
          en: 'The key exists with 412 s of TTL left. PostgreSQL is not called. Illustrative: at 10,000 views/minute with a 600 s TTL and no purges, the DB sees roughly 1 query per expiry — plus any concurrent misses during the refill (see stampede in the MISS branch). Real numbers depend on load, TTL, refills and concurrency.',
        },
        payload: ARTICLE,
        nodeStates: { redis: 'success' },
        sfx: 'ping',
        log: { vi: 'GET post:42 → HIT · TTL 412s · 0.4ms', en: 'GET post:42 → HIT · TTL 412s · 0.4ms' },
      });
      steps.push({
        id: 'redis-hit-back',
        edge: 'e_api_redis',
        reverse: true,
        kind: 'CACHE_HIT',
        duration: 900,
        packetLabel: 'cached JSON',
        title: { vi: 'Trả giá trị đệm cho API', en: 'Return the cached value to the API' },
        detail: {
          vi: 'API chỉ việc gửi thẳng chuỗi này đi, không cần tuần tự hoá lại — nhiều hệ thống đệm luôn cả chuỗi JSON đã render sẵn để tiết kiệm cả CPU.',
          en: 'The API can ship this string as-is with no re-serialisation — many systems cache the pre-rendered JSON string precisely to save that CPU too.',
        },
        nodeStates: { redis: 'idle', api: 'success' },
        sfx: 'swoosh',
      });
      steps.push(...hitResponse('api'));
      return steps;
    }

    steps.push({
      id: 'redis-miss',
      at: 'redis',
      kind: 'CACHE_MISS',
      duration: 1000,
      title: { vi: 'Redis MISS — khoá không tồn tại', en: 'Redis MISS — key not present' },
      detail: {
        vi: 'Khoá không có (nil). Đây là chỗ cần nghĩ tới CACHE STAMPEDE: nếu 500 request cùng MISS một lúc, cả 500 có thể cùng truy vấn CSDL. Một cách giảm: khoá `SET lock:post:42 <token ngẫu nhiên> NX EX 5` — chỉ request lấy được khoá đi nạp, số còn lại chờ ngắn rồi đọc lại đệm (hoặc nhận bản cũ). Khoá này cần: TTL để không kẹt khi tiến trình chết, token để chỉ chủ khoá được giải phóng, timeout cho người chờ, và xử lý khi nạp lỗi. Tài liệu Redis còn khuyên Redlock khi cần bảo đảm mạnh hơn. Không có khoá nào bảo đảm tuyệt đối.',
        en: 'The key is nil. This is where to think about a CACHE STAMPEDE: 500 simultaneous misses may all query the DB. One mitigation: a lock `SET lock:post:42 <random token> NX EX 5` — only the request holding it refills, the rest wait briefly and re-read the cache (or get a stale copy). The lock needs: a TTL so it cannot stick if the process dies, a token so only the owner releases it, a timeout for waiters, and error handling if the refill fails. The Redis docs recommend Redlock for stronger guarantees. No lock is an absolute guarantee.',
      },
      nodeStates: { redis: 'error' },
      sfx: 'buzz',
      log: { vi: 'GET post:42 → (nil)', en: 'GET post:42 → (nil)' },
      teachingNote: {
        vi: 'Điểm dừng để giảng cache stampede / thundering herd — lỗi kinh điển khiến website sập ngay sau khi cache bị purge.',
        en: 'Pause point for cache stampede / thundering herd — the classic reason a site falls over right after a cache purge.',
      },
    });

    steps.push({
      id: 'db-read',
      edge: 'e_api_db',
      kind: 'QUERY',
      duration: 1050,
      latencyMs: 15,
      packetLabel: 'SELECT',
      title: { vi: 'Buộc phải hỏi PostgreSQL', en: 'Fall through to PostgreSQL' },
      detail: {
        vi: 'Truy vấn thật, có join và tính toán. Trong ví dụ minh hoạ là 15 ms so với 1 ms của Redis (~15 lần); tỉ lệ thật tuỳ truy vấn, chỉ mục, tải và mạng — có thể nhỏ hơn hoặc lớn hơn nhiều. Chênh lệch này là một lý do chính để có tầng đệm.',
        en: 'A real query with joins and computation. In this illustration it is 15 ms vs Redis’s 1 ms (~15×); the real ratio depends on the query, indexes, load and network — it can be much smaller or larger. This gap is a main reason a cache tier exists.',
      },
      nodeStates: { api: 'waiting', db: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'db-res',
      edge: 'e_api_db',
      reverse: true,
      kind: 'RESPONSE',
      duration: 950,
      packetLabel: 'row',
      title: { vi: 'CSDL trả dữ liệu', en: 'Database returns the row' },
      detail: {
        vi: 'Trong mô hình này CSDL là NGUỒN SỰ THẬT, nên đây là bản mới nhất mà hệ thống có tại thời điểm đọc (với một máy CSDL; nếu đọc từ bản sao chép — replica — có thể trễ). Đổi lại là chặng đắt nhất trong chuỗi.',
        en: 'In this model the DB is the SOURCE OF TRUTH, so this is the newest copy the system has at read time (with a single DB server; reading from a replica may lag). In exchange it is the most expensive hop in the chain.',
      },
      nodeStates: { db: 'success', api: 'processing' },
      sfx: 'ping',
    });

    steps.push({
      id: 'fill',
      edge: 'e_api_redis',
      kind: 'POST',
      duration: 1000,
      latencyMs: 1,
      packetLabel: 'SET … EX 600',
      title: { vi: 'Ghi vào đệm kèm TTL (lệnh SET của Redis)', en: 'Write to the cache with a TTL (Redis SET)' },
      detail: {
        vi: '`SET post:42 <json> EX 600` — lệnh GHI của Redis (không liên quan HTTP POST). TTL 600 s giới hạn tuổi của MỤC NÀY trong Redis kể từ lúc nạp; nó KHÔNG tự bảo đảm dữ liệu người dùng thấy cũ tối đa 10 phút: tình huống đua có thể nạp bản cũ, và các tầng khác (CDN, trình duyệt) có TTL riêng cộng thêm. Thêm chút ngẫu nhiên vào TTL (jitter) GIẢM khả năng hàng nghìn khoá hết hạn cùng một lúc — giảm chứ không bảo đảm.',
        en: '`SET post:42 <json> EX 600` — Redis’s WRITE command (nothing to do with HTTP POST). The 600 s TTL bounds the age of THIS entry in Redis since it was loaded; it does NOT by itself guarantee users see data at most 10 minutes old: a race can load an old copy, and other tiers (CDN, browser) add their own TTLs. Adding a little randomness to the TTL (jitter) REDUCES the chance of thousands of keys expiring at once — reduces, not guarantees.',
      },
      payload: { key: 'post:42', ttl: 600, bytes: 1284 },
      nodeStates: { redis: 'success' },
      sfx: 'click',
    });

    steps.push({
      id: 'miss-res-api',
      edge: 'e_cdn_api',
      reverse: true,
      kind: 'RESPONSE',
      duration: 950,
      latencyMs: 46,
      status: 200,
      packetLabel: '200 OK',
      title: atCdn
        ? { vi: 'Phản hồi quay ra biên và được đệm lại', en: 'Response returns to the edge and gets stored' }
        : { vi: 'Phản hồi quay ra biên (CDN chỉ chuyển tiếp)', en: 'Response returns to the edge (the CDN just forwards it)' },
      detail: atCdn
        ? {
            vi: 'Cloudflare đọc Cache-Control (và CDN-Cache-Control nếu có) để quyết định có lưu không. Nếu origin trả no-store hoặc private, đường dẫn ĐÓ sẽ BYPASS ở CDN — mỗi request về origin; tài nguyên khác (ảnh, JS, CSS) vẫn được cache bình thường. Lưu xong, request kế tiếp TỚI CÙNG PoP với cùng khoá có thể HIT — còn tuỳ TTL, PoP/tầng cache, quy tắc và purge.',
            en: 'Cloudflare reads Cache-Control (and CDN-Cache-Control if present) to decide whether to store it. If the origin sends no-store or private, THAT path becomes BYPASS at the CDN — every request goes to the origin; other assets (images, JS, CSS) still cache normally. Once stored, the next request REACHING THE SAME PoP with the same key may HIT — depending on TTL, PoP/cache tier, rules and purges.',
          }
        : {
            vi: 'Theo giả định của góc nhìn Redis, CDN không lưu phản hồi này (DYNAMIC/BYPASS) và chỉ chuyển nó về người dùng. Bản đệm duy nhất vừa được tạo nằm ở Redis.',
            en: 'Under the Redis-view assumption, the CDN does not store this response (DYNAMIC/BYPASS) and simply forwards it. The only cached copy just created lives in Redis.',
          },
      headers: atCdn
        ? { 'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600', 'CF-Cache-Status': 'MISS', ETag: '"a1b2c3"' }
        : { 'Cache-Control': 'private, no-store', 'CF-Cache-Status': 'DYNAMIC' },
      nodeStates: { api: 'idle', cdn: 'success' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'miss-res-client',
      edge: 'e_client_cdn',
      reverse: true,
      kind: 'RESPONSE',
      duration: 1000,
      status: 200,
      latencyMs: 18,
      packetLabel: '200 OK',
      title: atCdn
        ? { vi: 'Người dùng nhận dữ liệu — tổng ~151 ms (minh hoạ)', en: 'User receives the data — ~151 ms total (illustrative)' }
        : { vi: 'Người dùng nhận dữ liệu — tổng ~145 ms (minh hoạ)', en: 'User receives the data — ~145 ms total (illustrative)' },
      detail: atCdn
        ? {
            vi: 'Cộng các chip độ trễ trên từng chặng: MISS ≈ 151 ms, còn HIT ở CDN ≈ 40 ms — số MINH HOẠ, phụ thuộc mạng và tải. MISS còn tốn CPU origin và một kết nối CSDL. Người kế tiếp có thể được HIT nếu tới cùng PoP, cùng khoá, bản đệm còn hạn và chưa bị purge.',
            en: 'Summing the latency chips on each leg: MISS ≈ 151 ms, a CDN HIT ≈ 40 ms — ILLUSTRATIVE numbers that depend on network and load. The MISS also used origin CPU and a DB connection. The next person may HIT if they reach the same PoP, with the same key, while the copy is fresh and not purged.',
          }
        : {
            vi: 'Cộng các chip độ trễ: MISS ≈ 145 ms, còn Redis HIT ≈ 129 ms — số MINH HOẠ. Ở góc nhìn Redis, cái lợi chính không phải mili giây của một người mà là CSDL không phải chạy truy vấn cho các lượt đọc sau, trong lúc khoá còn hạn.',
            en: 'Summing the latency chips: MISS ≈ 145 ms, a Redis HIT ≈ 129 ms — ILLUSTRATIVE numbers. In the Redis view the main win is not one user’s milliseconds but that the DB skips the query for later reads while the key is fresh.',
          },
      payload: ARTICLE,
      nodeStates: { cdn: 'idle', client: 'success' },
      sfx: 'success',
    });

    return steps;
  },
};

/**
 * Chặng cuối chung cho các nhánh HIT.
 *
 * `from = 'cdn'` → chỉ một chặng biên → client (đây là điều làm HIT ở CDN
 * nhanh đến thế). `from = 'api'` → hai chặng, vì dữ liệu vẫn phải đi ngược
 * từ VPS qua PoP rồi mới tới người dùng.
 */
function hitResponse(from: 'cdn' | 'api', stale = false): SimStep[] {
  const label = stale ? '200 (stale)' : '200 HIT';
  const last: SimStep = {
    id: 'hit-res-client',
    edge: 'e_client_cdn',
    reverse: true,
    kind: 'CACHE_HIT',
    duration: 1000,
    latencyMs: 18,
    status: 200,
    packetLabel: label,
    title: {
      vi: from === 'cdn' ? 'Trả về từ biên — tổng ~40 ms (minh hoạ)' : 'Về tới người dùng — tổng ~129 ms (minh hoạ)',
      en: from === 'cdn' ? 'Served from the edge — ~40 ms total (illustrative)' : 'Back at the user — ~129 ms total (illustrative)',
    },
    detail: {
      vi:
        from === 'cdn'
          ? 'Request đi tới PoP rồi quay về, xong (cộng chip: 18 + 4 + 18 ms, minh hoạ). Một request đơn lẻ không tạo ra p95: p95 là mức mà 95% PHÉP ĐO trong một tập (ví dụ mọi request trong 5 phút) nhanh hơn. Nếu phần lớn lưu lượng HIT ở biên, cả tập phép đo dịch về phía nhanh — đo bằng số liệu thật mới biết bao nhiêu lượt không chạm origin.'
          : 'Vẫn phải đi tới VPS nhưng không gọi CSDL (cộng chip: 18 + 46 + 1 + 46 + 18 ms, minh hoạ). Trong ví dụ này Redis gánh phần “đúng nhưng đắt”, CDN gánh phần “xa nhưng lặp lại” — dùng cả hai có lợi ở đây, nhưng không phải quy tắc cho mọi loại dữ liệu.',
      en:
        from === 'cdn'
          ? 'The request goes to the PoP and back, done (chips: 18 + 4 + 18 ms, illustrative). A single request does not make a p95: p95 is the value 95% of MEASUREMENTS in a set (e.g. all requests over 5 minutes) are faster than. If most traffic HITs at the edge, the whole distribution shifts faster — only real measurements tell how many requests skipped the origin.'
          : 'Still a trip to the VPS but no DB call (chips: 18 + 46 + 1 + 46 + 18 ms, illustrative). In this example Redis absorbs the “correct but expensive” part and the CDN the “distant but repetitive” part — using both helps here, but it is not a rule for every kind of data.',
    },
    nodeStates: { client: 'success', cdn: 'idle' },
    sfx: 'success',
  };

  if (from === 'cdn') return [last];

  return [
    {
      id: 'hit-res-edge',
      edge: 'e_cdn_api',
      reverse: true,
      kind: 'CACHE_HIT',
      duration: 950,
      latencyMs: 46,
      status: 200,
      packetLabel: label,
      title: { vi: 'Phản hồi từ origin ra biên', en: 'Response leaves the origin for the edge' },
      detail: {
        vi: 'Chặng dài này là thứ một lần HIT ở CDN sẽ cắt bỏ — với dữ liệu công khai, đọc lặp lại, đệm ở cả hai tầng thường có lợi.',
        en: 'This long leg is what a CDN HIT removes — for public, frequently re-read data, caching at both tiers often pays off.',
      },
      nodeStates: { api: 'idle', cdn: 'processing' },
      sfx: 'swoosh',
    },
    last,
  ];
}

/**
 * Nhánh “bản cũ + làm mới” ở tầng Redis. Redis KHÔNG có sẵn
 * stale-while-revalidate (đó là chỉ thị HTTP); ứng dụng tự làm bằng
 * hạn LOGIC (freshUntil) lưu cùng giá trị, còn TTL thật của khoá dài hơn.
 */
function redisStale(): SimStep[] {
  return [
    {
      id: 'to-origin',
      edge: 'e_cdn_api',
      kind: 'GET',
      duration: 1100,
      latencyMs: 46,
      packetLabel: 'GET /posts/42',
      title: { vi: 'CDN chuyển tiếp về origin', en: 'The CDN forwards to the origin' },
      detail: {
        vi: 'Góc nhìn Redis: giả định đường dẫn này không được cache ở CDN (DYNAMIC/BYPASS), nên Cloudflare chỉ chuyển tiếp request về VPS (46 ms minh hoạ).',
        en: 'Redis view: assume this path is not cached at the CDN (DYNAMIC/BYPASS), so Cloudflare just forwards the request to the VPS (46 ms, illustrative).',
      },
      nodeStates: { cdn: 'active', api: 'processing' },
      sfx: 'swoosh',
    },
    {
      id: 'redis-lookup',
      edge: 'e_api_redis',
      kind: 'QUERY',
      duration: 950,
      latencyMs: 1,
      packetLabel: 'GET post:42',
      title: { vi: 'Tra Redis', en: 'Look up Redis' },
      detail: {
        vi: 'Khoá vẫn còn trong Redis vì TTL THẬT của nó dài (EX 3600). Bên trong giá trị, ứng dụng lưu thêm một mốc hạn LOGIC `freshUntil` ngắn hơn (ví dụ 60 s sau lúc nạp).',
        en: 'The key is still in Redis because its REAL TTL is long (EX 3600). Inside the value the app also stores a shorter LOGICAL deadline `freshUntil` (e.g. 60 s after loading).',
      },
      nodeStates: { redis: 'processing' },
      sfx: 'blip',
    },
    {
      id: 'redis-stale',
      at: 'redis',
      kind: 'CACHE_HIT',
      duration: 1200,
      title: { vi: 'Có giá trị, nhưng đã quá hạn logic', en: 'A value exists, but past its logical deadline' },
      detail: {
        vi: 'Redis KHÔNG có sẵn stale-while-revalidate — đó là chỉ thị HTTP cho cache như CDN/trình duyệt. Ở đây ỨNG DỤNG tự làm: thấy `freshUntil` đã qua nhưng khoá còn ⇒ trả NGAY bản cũ cho người dùng và hẹn làm mới ở nền. Đổi lại: dữ liệu có thể cũ tới TTL thật (3600 s) nếu việc làm mới cứ thất bại — nên cần log/giám sát lần làm mới.',
        en: 'Redis has NO built-in stale-while-revalidate — that is an HTTP directive for caches like CDNs/browsers. Here the APPLICATION does it: `freshUntil` has passed but the key still exists ⇒ serve the stale copy NOW and schedule a background refresh. The cost: data may be as old as the real TTL (3600 s) if refreshes keep failing — so log/monitor refreshes.',
      },
      payload: { key: 'post:42', freshUntil: '09:13:44', now: '09:14:39', ttl: 3545 },
      nodeStates: { redis: 'success' },
      sfx: 'ping',
      log: { vi: 'GET post:42 → có · freshUntil đã qua 55s · TTL thật 3545s', en: 'GET post:42 → found · freshUntil passed 55s ago · real TTL 3545s' },
    },
    ...hitResponse('api', true),
    {
      id: 'stale-lock',
      edge: 'e_api_redis',
      kind: 'POST',
      duration: 1000,
      latencyMs: 1,
      packetLabel: 'SET lock NX EX 10',
      title: { vi: 'Nền: chỉ MỘT tiến trình được đi làm mới', en: 'Background: only ONE process may refresh' },
      detail: {
        vi: '`SET lock:post:42 <token> NX EX 10` — NX: chỉ ghi nếu khoá CHƯA có; EX 10: tự hết sau 10 s nếu tiến trình chết. Trả `OK` ⇒ tiến trình này đi làm mới; trả nil ⇒ đã có người khác làm, bỏ qua. Nhờ vậy 500 lượt đọc bản cũ cùng lúc thường chỉ sinh MỘT truy vấn CSDL (không tuyệt đối — khoá hết hạn giữa chừng vẫn có thể cho người thứ hai vào).',
        en: '`SET lock:post:42 <token> NX EX 10` — NX: write only if the key does NOT exist; EX 10: expires after 10 s if the process dies. `OK` ⇒ this process refreshes; nil ⇒ someone else is on it, skip. So 500 concurrent stale reads usually produce ONE DB query (not absolutely — a lock expiring mid-refresh can let a second one in).',
      },
      nodeStates: { api: 'processing', redis: 'processing' },
      sfx: 'click',
      log: { vi: 'SET lock:post:42 … NX EX 10 → OK', en: 'SET lock:post:42 … NX EX 10 → OK' },
    },
    {
      id: 'stale-db',
      edge: 'e_api_db',
      kind: 'QUERY',
      duration: 1050,
      latencyMs: 15,
      packetLabel: 'SELECT',
      title: { vi: 'Nền: đọc bản mới từ PostgreSQL', en: 'Background: read the fresh row from PostgreSQL' },
      detail: {
        vi: 'Người dùng đã nhận dữ liệu ở bước trước; truy vấn này nằm ngoài đường găng của họ. Nếu truy vấn lỗi, ứng dụng giữ bản cũ và thử lại sau (không xoá khoá).',
        en: 'The user already has the data; this query is off their critical path. If it fails the app keeps the stale copy and retries later (it does not delete the key).',
      },
      nodeStates: { db: 'processing' },
      sfx: 'swoosh',
    },
    {
      id: 'stale-fill',
      edge: 'e_api_redis',
      kind: 'POST',
      duration: 1000,
      latencyMs: 1,
      packetLabel: 'SET … EX 3600',
      title: { vi: 'Nền: ghi bản mới, đặt lại hạn logic', en: 'Background: write the fresh copy, reset the logical deadline' },
      detail: {
        vi: '`SET post:42 <json + freshUntil mới> EX 3600`, rồi giải phóng khoá bằng cách kiểm token trước khi DEL (để không xoá nhầm khoá của tiến trình khác — tài liệu Redis gợi ý dùng script cho bước này). Lượt đọc kế tiếp sẽ thấy bản còn hạn.',
        en: '`SET post:42 <json + new freshUntil> EX 3600`, then release the lock by checking the token before DEL (so you never delete another process’s lock — the Redis docs suggest a script for this). The next read sees a fresh copy.',
      },
      nodeStates: { db: 'success', redis: 'success', api: 'success' },
      sfx: 'success',
    },
  ];
}
