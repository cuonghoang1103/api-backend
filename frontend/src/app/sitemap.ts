import type { MetadataRoute } from 'next'
import { getServerApiBaseUrl } from '@/lib/server-api'
import { SHOP_ENABLED } from '@/lib/featureFlags'
import { TYPES as AI_TEMPLATE_TYPES } from '@/lib/ai-templates/catalog'
import { STAGES as PROCESS_STAGES } from '@/app/about/quy-trinh/data'
import { khoaCongKhai, layMoiTrang, ngayThat, type Trang } from '@/lib/seo/sitemapData'

/**
 * sitemap.xml — auto-generated at build time + ISR'd by Next.
 *
 * Strategy:
 * - Static pages (homepage, courses list, etc.) are hard-coded.
 *   These don't change often and don't depend on data.
 * - Dynamic URLs (individual course, blog post, music track, shop
 *   product) are pulled from the public API at build time. We
 *   fail-open: if the API is down, we still serve the sitemap with
 *   just the static URLs. Sitemap generation never throws.
 *
 * The Next.js MetadataRoute.Sitemap type is the same shape as
 * Google's sitemap protocol (loc, lastModified, changeFrequency,
 * priority, plus optional images). We don't need to escape & to
 * &amp; — Next.js does that for us when it serialises to XML.
 *
 * lastModified (22/12/2026): chỉ ghi khi có ngày THẬT. Trang tĩnh, từ điển lệnh… không có ngày ⇒ bỏ hẳn; ghi "giờ hiện
 * tại" ở mọi lượt gọi khiến Google bỏ qua lastmod của cả site. Khoá học và dự án cũng BỎ: xem ghi chú ở courseUrls.
 *
 * `revalidate = 3600` re-runs the data fetch every hour without
 * a full rebuild. Combined with Next's static caching, this means
 * a fresh sitemap within an hour of a new course / post going live.
 */

const SITE_URL = 'https://cuongthai.com'

// Render on-demand at RUNTIME (never build-time prerendered) so the dynamic
// URLs are always fetched against the INTERNAL backend, which is reachable at
// runtime but NOT during `npm run build`. This guarantees the sitemap always
// carries the full URL set (never a static-only subset). The fetches below run
// in parallel with a tight 3s timeout, so the live render stays fast (≤3s
// worst-case) — which is what avoids Google Search Console's fetch timeout.
export const dynamic = 'force-dynamic'

type ListResp<T> = {
  success: boolean
  data: T[]
  pagination?: { total: number; page: number; limit: number; totalPages?: number }
}

async function layTrang<T>(path: string, timeoutMs = 3000): Promise<Trang<T> | null> {
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1${path}`, {
      // sitemap runs on the server, hitting the internal backend directly.
      headers: { 'User-Agent': 'cuongthai-sitemap/1.0' },
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs), // 3s ceiling per fetch (was 8s)
    })
    if (!res.ok) return null
    const json = (await res.json()) as ListResp<T>
    return Array.isArray(json.data) ? { data: json.data, totalPages: json.pagination?.totalPages ?? 1 } : null
  } catch (err) {
    // Fail open — log to server console, return nothing, sitemap
    // still serves the static pages. NEVER throws → the route never 500s.
    console.warn(`[sitemap] failed to fetch ${path}:`, (err as Error).message)
    return null
  }
}

const safeFetch = async <T,>(path: string): Promise<T[]> => (await layTrang<T>(path))?.data ?? []

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Static pages ──────────────────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/courses`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/academy`, changeFrequency: 'weekly', priority: 0.8 },
    // /shop only listed while the shop is enabled (lib/featureFlags.ts)
    ...(SHOP_ENABLED ? [{ url: `${SITE_URL}/shop`, changeFrequency: 'daily' as const, priority: 0.9 }] : []),
    // `/blog` is not listed: it 301s to /tech-trends since the two blogs were
    // merged (2026-08-05). A redirecting URL in a sitemap is a soft error.
    // Individual `/blog/<slug>` resource posts DO still resolve and are
    // emitted below.
    { url: `${SITE_URL}/repos`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/projects`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/games`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/language`, changeFrequency: 'weekly', priority: 0.7 },
    // Trang chủ app CT Language (17/11/2026) — trong mục My Language.
    ...['', '/tinh-nang', '/huong-dan', '/pro', '/cong-dong', '/cap-nhat', '/tro-giup', '/gioi-thieu'].map((d) => ({
      url: `${SITE_URL}/language/app${d}`,
      changeFrequency: 'monthly' as const,
      priority: d ? 0.5 : 0.7,
    })),

    // ── Các trang công khai trước đây KHÔNG có trong sitemap ───────────────
    // Không trang nào ở đây đòi đăng nhập (đã đối chiếu từng cái với
    // middleware.ts và với chính page.tsx của nó — những trang có
    // `redirect('/login')` như /exam/[examId] cố ý KHÔNG nằm đây).
    //
    // `/code-lab` là cửa vào của phần nội dung lớn nhất web: nó liên kết
    // xuống toàn bộ track và bài tập được liệt kê ở cuối hàm này.
    { url: `${SITE_URL}/code-lab`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/algorithms`, changeFrequency: 'monthly', priority: 0.6 },
    // Phòng lab trực quan (28/10/2026): "Máy tính từ số 0" (CSI104/CEA201) và hệ điều hành.
    { url: `${SITE_URL}/cpu-lab`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/os-lab`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/net-lab`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/dev-lab`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/interview`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/cv`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/hub`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/about/quy-trinh`, changeFrequency: 'monthly', priority: 0.5 },
    // Luồng "Studio doanh nghiệp" (bản 2, 01/10/2026): giới thiệu → nhận dự án → quy trình.
    { url: `${SITE_URL}/about/studio`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/about/nhan-du-an`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/about/quy-trinh/to-chuc`, changeFrequency: 'monthly', priority: 0.4 },
    ...PROCESS_STAGES.map((s) => ({
      url: `${SITE_URL}/about/quy-trinh/${s.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    { url: `${SITE_URL}/download`, changeFrequency: 'monthly', priority: 0.5 },
    // Trang chủ app CT Work (17/11/2026) — trang chủ + 6 trang con (không có /pro: CT Work không có gói riêng).
    ...['', '/tinh-nang', '/huong-dan', '/cong-dong', '/cap-nhat', '/tro-giup', '/gioi-thieu'].map((d) => ({
      url: `${SITE_URL}/ct-work${d}`,
      changeFrequency: 'monthly' as const,
      priority: d ? 0.5 : 0.7,
    })),
    // Trang chủ app CT Courses (17/11/2026) — trang chủ + 7 trang con (có /pro: gói Pro dùng chung).
    ...['', '/tinh-nang', '/huong-dan', '/pro', '/cong-dong', '/cap-nhat', '/tro-giup', '/gioi-thieu'].map((d) => ({
      url: `${SITE_URL}/ct-courses${d}`,
      changeFrequency: 'monthly' as const,
      priority: d ? 0.5 : 0.7,
    })),
    // CuongMini Code (extension VS Code/Cursor/…) + CLI — trang giới thiệu có deep link cài một cú bấm.
    { url: `${SITE_URL}/ai-code`, changeFrequency: 'monthly', priority: 0.6 },
    // CuongMini CLI (17/10/2026) — AI Code trong terminal: cài một dòng + hướng dẫn dùng cho máy mới tinh.
    { url: `${SITE_URL}/cli`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/image-to-doc`, changeFrequency: 'monthly', priority: 0.4 },

    // Sân chơi 3D. Trước đây KHÔNG có ở đây, và trên trang chủ nó lại nấp sau
    // một <button> không href (đã sửa trong PlaygroundGate.tsx) — nên thực tế
    // Googlebot không có lối nào bò tới, dù đây là thứ khác biệt nhất của web.
    // Không có dấu gạch chéo cuối: `/playground` được rewrite sang
    // /playground/index.html trong next.config.js, còn `/playground/` thì Next
    // bỏ dấu gạch chéo và 308 ngược lại — URL chuyển hướng trong sitemap là
    // một lỗi mềm của Search Console.
    { url: `${SITE_URL}/playground`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/tech-trends`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${SITE_URL}/voice`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${SITE_URL}/forum`, changeFrequency: 'daily', priority: 0.5 },
    // (`/social` removed — that route 404s; the public feed lives at `/`.)

    // Kho AI Templates: liệt kê 10 trang DANH SÁCH, không liệt kê 1.877 trang
    // chi tiết. Trang chi tiết render lúc chạy và nội dung lấy từ GitHub — đẩy
    // cả ngần ấy URL vào sitemap là mời Googlebot nện VPS bằng 1.877 lượt
    // render kèm 1.877 lượt fetch ra ngoài. Trang danh sách đã liên kết tới tất
    // cả, nên bot vẫn bò tới được, chỉ là theo nhịp của nó.
    // (`/ai-templates` không có ở đây: nó 307 sang /ai-templates/skills.)
    ...AI_TEMPLATE_TYPES.map((t) => ({
      url: `${SITE_URL}/ai-templates/${t.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]

  // ── Dynamic URLs — fetched in PARALLEL (Promise.all) so the total wait is
  // the slowest single call (≤3s), not the sum of all four. Each safeFetch is
  // fail-open (returns [] on error/timeout), so one slow or down API never
  // fails the sitemap — it still renders the static routes plus whatever data
  // came back. The route never throws / never 500s.
  type CourseItem = { id: number | string; slug?: string; status?: string; isPublished?: boolean; thumbnailUrl?: string }
  type BlogItem = { id: number | string; slug?: string; updatedAt?: string; publishedAt?: string; createdAt?: string; thumbnailUrl?: string }
  type ShopItem = { id: number | string; slug?: string; updatedAt?: string; createdAt?: string; thumbnailUrl?: string }
  type ProjectItem = { id: number | string; slug?: string; thumbnailUrl?: string; thumbnail?: string }
  type TechTrendItem = { id: number | string; slug?: string; updatedAt?: string; publishedAt?: string; createdAt?: string; coverImageUrl?: string }
  type GameItem = { id: number | string; slug?: string; status?: string; updatedAt?: string; createdAt?: string; coverImage?: string }

  // Code Lab: một lời gọi cho TOÀN BỘ track + bài tập, ở dạng nhẹ nhất
  // (slug + updatedAt). Endpoint `/code-lab/sitemap` sinh ra riêng cho việc
  // này — xem `listSitemapEntries` ở backend để biết vì sao KHÔNG dùng
  // `/code-lab/exercises` (nó trả nguyên đề bài + lời giải, và chặn limit ở
  // 100 ⇒ 126 lượt gọi).
  type CodeLabSitemap = {
    tracks: { slug: string; updatedAt?: string }[]
    exercises: { slug: string; trackSlug: string; updatedAt?: string }[]
  }
  // Fail-open giống `safeFetch`, chỉ khác ở SHAPE trả về (một object hai mảng,
  // không phải `{ data: [...] }`) nên không dùng chung được. Thời hạn 8s thay
  // vì 3s: đây là truy vấn nặng nhất — nhưng backend đã nhớ tạm 1 giờ trong
  // tiến trình (`listSitemapEntries`), nên hầu hết lượt gọi về trong vài ms và
  // 8s chỉ là trần cho lần đầu sau khi khởi động lại.
  async function fetchCodeLab(): Promise<CodeLabSitemap> {
    const empty: CodeLabSitemap = { tracks: [], exercises: [] }
    try {
      const res = await fetch(`${getServerApiBaseUrl()}/api/v1/code-lab/sitemap`, {
        headers: { 'User-Agent': 'cuongthai-sitemap/1.0' },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) return empty
      const d = (await res.json())?.data
      return {
        tracks: Array.isArray(d?.tracks) ? d.tracks : [],
        exercises: Array.isArray(d?.exercises) ? d.exercises : [],
      }
    } catch (err) {
      console.warn('[sitemap] code-lab fetch failed:', (err as Error).message)
      return empty
    }
  }

  // Code Lab đi CÙNG Promise.all, không xếp sau nó. Gọi tuần tự thì tổng thời
  // gian là 3s + 8s = 11s, và Search Console bỏ cuộc trước khi sitemap kịp trả
  // — đúng thứ mà chú thích `dynamic = 'force-dynamic'` ở đầu file dặn tránh.
  // Chạy song song thì tổng chỉ bằng lời gọi chậm nhất.
  // ⌨️ Từ điển lệnh (30/11/2026): `/tu-dien-lenh/slugs` trả { lenh: string[], nhom: string[] } — dữ liệu tĩnh, nhẹ.
  async function fetchTuDienLenh(): Promise<{ lenh: string[]; nhom: string[] }> {
    try {
      const res = await fetch(`${getServerApiBaseUrl()}/api/v1/tu-dien-lenh/slugs`, {
        headers: { 'User-Agent': 'cuongthai-sitemap/1.0' },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(3000),
      })
      if (!res.ok) return { lenh: [], nhom: [] }
      const d = (await res.json())?.data
      return { lenh: Array.isArray(d?.lenh) ? d.lenh : [], nhom: Array.isArray(d?.nhom) ? d.nhom : [] }
    } catch (err) {
      console.warn('[sitemap] tu-dien-lenh fetch failed:', (err as Error).message)
      return { lenh: [], nhom: [] }
    }
  }

  // Khám phá cùng CuongMini (21/12/2026): trang danh sách + CHỈ video đã ra mắt (trang "Sắp ra mắt" là nội dung mỏng).
  const fetchKhamPha = async (): Promise<Array<{ slug: string; ngayRa?: string }>> => {
    try {
      const res = await fetch(`${getServerApiBaseUrl()}/api/v1/kham-pha`, {
        headers: { 'User-Agent': 'cuongthai-sitemap/1.0' }, cache: 'no-store', signal: AbortSignal.timeout(3000),
      })
      if (!res.ok) return []
      const ds = (await res.json())?.data?.video
      return Array.isArray(ds) ? ds.filter((v: { trangThai?: string }) => v.trangThai === 'co-video') : []
    } catch (err) {
      console.warn('[sitemap] kham-pha fetch failed:', (err as Error).message)
      return []
    }
  }

  const [[courses, posts, products, projects, techTrends, games], codeLab, tuDienLenh, khamPha] = await Promise.all([
    Promise.all([
      // Khoá học: `size` (API không đọc `limit`) + lặp trang ⇒ đủ mọi khoá công khai của /courses. `gon=1` = chỉ thẻ.
      // CỐ Ý không nộp môn Academy (`&academy=1`, 573 môn ngày 22/12/2026, nhiều môn mới có khung): cùng lý do với
      // trang bài tập Code Lab ở cuối tệp — trang mỏng ăn hết lượt bò. Bot vẫn tới được qua /academy.
      layMoiTrang((trang) => layTrang<CourseItem>(`/courses?gon=1&size=100&page=${trang}`)).then(khoaCongKhai),
      // `size`, not `limit` — the blog list endpoint ignores `limit` and falls
      // back to its default of 10, which would silently truncate the sitemap
      // once there are more than ten resource posts.
      safeFetch<BlogItem>('/blog/posts?size=100'),
      safeFetch<ShopItem>('/shop/products?size=100'),
      layMoiTrang((trang) => layTrang<ProjectItem>(`/projects?gon=1&size=100&page=${trang}`)),
      safeFetch<TechTrendItem>('/tech-trends/articles?size=100'),
      safeFetch<GameItem>('/games'),
    ]),
    fetchCodeLab(),
    fetchTuDienLenh(),
    fetchKhamPha(),
  ])
  const khamPhaUrls: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/kham-pha`, changeFrequency: 'weekly', priority: 0.7 },
    ...khamPha.map((v) => ({
      url: `${SITE_URL}/kham-pha/${v.slug}`,
      lastModified: ngayThat(v.ngayRa),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
  const tuDienLenhUrls: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/tu-dien-lenh`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/bo-cong-cu`, changeFrequency: 'monthly', priority: 0.8 },
    ...tuDienLenh.nhom.map((id) => ({ url: `${SITE_URL}/tu-dien-lenh/nhom/${id}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...tuDienLenh.lenh.map((slug) => ({ url: `${SITE_URL}/tu-dien-lenh/${slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ]

  // KHÔNG ghi lastModified cho khoá học và dự án: seed chạy lại ở MỖI lần deploy và ghi đè mọi hàng (course-seed.mjs,
  // academy-seed-course.mjs, project-seed.mjs) ⇒ `updatedAt` = giờ deploy, không phải ngày sửa nội dung; dự án còn bị
  // lượt xem đẩy lên. Khi các seed đó biết bỏ qua hàng không đổi thì thêm lại `ngayThat(c.updatedAt)` ở đây.
  const courseUrls: MetadataRoute.Sitemap = courses
    .map((c) => ({
      url: `${SITE_URL}/courses/${c.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: c.thumbnailUrl ? [c.thumbnailUrl] : undefined,
    }))

  // Slug NÀO cũng có ở tech-trends thì bỏ khỏi phần /blog/ — hai bảng `posts`
  // và `tech_trend_articles` có slug trùng nhau trong dữ liệu thật (xem
  // `coBenTechTrends` trong blog/[slug]/page.tsx), và những trang đó nay
  // canonical sang /tech-trends/. Nộp cả hai URL cho Google là tự khai báo
  // trùng lặp: bản không-canonical chỉ tổ làm loãng.
  //
  // Best-effort: `techTrends` lấy `size=100`, nên nếu có hơn 100 bài thì vài
  // slug trùng vẫn lọt. Canonical ở trang mới là hàng rào chính; đây chỉ là
  // dọn cho sạch đầu vào.
  const slugTechTrends = new Set(techTrends.map((a) => a.slug).filter(Boolean))

  const blogUrls: MetadataRoute.Sitemap = posts
    .filter((p) => p.slug && p.slug.length > 0 && !slugTechTrends.has(p.slug))
    .map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: ngayThat(p.publishedAt, p.updatedAt, p.createdAt),
      changeFrequency: 'monthly',
      priority: 0.7,
      images: p.thumbnailUrl ? [p.thumbnailUrl] : undefined,
    }))

  const shopUrls: MetadataRoute.Sitemap = (SHOP_ENABLED ? products : [])
    .filter((s) => s.slug)
    .map((s) => ({
      url: `${SITE_URL}/shop/${s.slug}`,
      lastModified: ngayThat(s.updatedAt, s.createdAt),
      changeFrequency: 'weekly',
      priority: 0.8,
      images: s.thumbnailUrl ? [s.thumbnailUrl] : undefined,
    }))

  const projectUrls: MetadataRoute.Sitemap = projects
    .filter((p) => p.slug)
    .map((p) => {
      const img = p.thumbnailUrl || p.thumbnail
      return {
        url: `${SITE_URL}/projects/${p.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
        images: img ? [img] : undefined,
      }
    })

  const techTrendUrls: MetadataRoute.Sitemap = techTrends
    .filter((a) => a.slug)
    .map((a) => ({
      url: `${SITE_URL}/tech-trends/${a.slug}`,
      lastModified: ngayThat(a.publishedAt, a.updatedAt, a.createdAt),
      changeFrequency: 'monthly',
      priority: 0.6,
      images: a.coverImageUrl ? [a.coverImageUrl] : undefined,
    }))

  // Games: only PUBLISHED get a URL — COMING_SOON pages exist but hold no
  // content worth indexing, and DRAFT 404s for non-admins.
  const gameUrls: MetadataRoute.Sitemap = games
    .filter((g) => g.slug && g.status === 'PUBLISHED')
    .map((g) => ({
      url: `${SITE_URL}/games/${g.slug}`,
      lastModified: ngayThat(g.updatedAt, g.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
      images: g.coverImage ? [g.coverImage] : undefined,
    }))

  // Voice Hub: the /voice list envelope is { data: { posts: [...] } }, which
  // safeFetch (expects json.data to be an array) can't read — fetch directly.
  type VoiceItem = { slug?: string; updatedAt?: string; publishedAt?: string; thumbnailUrl?: string }
  let voicePosts: VoiceItem[] = []
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1/voice?size=100`, {
      headers: { 'User-Agent': 'cuongthai-sitemap/1.0' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    })
    if (res.ok) {
      const json = await res.json()
      if (Array.isArray(json?.data?.posts)) voicePosts = json.data.posts as VoiceItem[]
    }
  } catch { /* fail open */ }

  const voiceUrls: MetadataRoute.Sitemap = voicePosts
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${SITE_URL}/voice/${p.slug}`,
      lastModified: ngayThat(p.publishedAt, p.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      images: p.thumbnailUrl ? [p.thumbnailUrl] : undefined,
    }))

  // Music tracks intentionally omitted — no per-track page (played in-place
  // on /music), so linking /music/:id would 404.

  // ── Code Lab ────────────────────────────────────────────────────────────
  // Đây là phần nội dung LỚN NHẤT của web (~12.500 bài tập) và trước
  // 23/08/2026 không có URL nào của nó trong sitemap — sitemap chỉ có 76 dòng
  // trong khi trang chủ khoe hàng nghìn bài.
  //
  // Điều kiện tiên quyết ĐÃ xong trước khi thêm vào đây: mỗi trang bài tập nay
  // có tiêu đề + mô tả + canonical riêng, nhờ
  // `code-lab/[trackSlug]/[exerciseSlug]/layout.tsx`. Nộp 12.500 URL trùng
  // tiêu đề thì Google gộp hoặc bỏ, nên thứ tự hai việc này không đảo được.
  const codeTrackUrls: MetadataRoute.Sitemap = codeLab.tracks
    .filter((t) => t.slug)
    .map((t) => ({
      url: `${SITE_URL}/code-lab/${t.slug}`,
      lastModified: ngayThat(t.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

  // ── CỐ Ý KHÔNG nộp ~7.500 trang bài tập con vào sitemap (14/09/2026) ──
  // Thực đo trên Search Console: nộp cả 7.500 URL bài tập chiếm 98,7% sitemap
  // (7.522/7.618) nhưng Google TỪ CHỐI index gần hết — Soft 404, "Crawled –
  // currently not indexed", "Found – not yet indexed" phình lên hàng nghìn,
  // và đống thin-content đó ngốn sạch crawl budget nên các trang GIÁ TRỊ
  // (trang chủ, courses, academy, projects) bị bỏ đói, không được index →
  // tìm "cuongthai" trên Google không ra. Cùng lý do mà AI Templates chỉ nộp
  // trang DANH SÁCH, không nộp 1.877 trang chi tiết. Trang bài tập vẫn được
  // Googlebot bò tới qua link nội bộ từ trang track, chỉ là theo nhịp của nó,
  // không còn nhấn chìm sitemap. Sitemap gọn lại còn ~130 URL chất lượng.
  const all = [
    ...staticPages,
    ...courseUrls,
    ...blogUrls,
    ...shopUrls,
    ...projectUrls,
    ...techTrendUrls,
    ...gameUrls,
    ...voiceUrls,
    ...codeTrackUrls,
    ...tuDienLenhUrls,
    ...khamPhaUrls,
  ]

  // Trần cứng của giao thức sitemap: 50.000 URL cho MỘT file. Hiện ~12.700 nên
  // còn rất rộng, nhưng Code Lab là phần tăng nhanh nhất và ngày chạm trần thì
  // Google lặng lẽ bỏ phần thừa, không báo gì. Cắt có kiểm soát + một dòng log
  // để lần đó ta biết mà tách file (`generateSitemaps`) thay vì phát hiện qua
  // việc mất index.
  const MAX_URLS = 50_000
  if (all.length > MAX_URLS) {
    console.warn(
      `[sitemap] ${all.length} URL vượt trần ${MAX_URLS} — đã cắt bớt. ` +
        'Đã đến lúc tách sitemap bằng generateSitemaps().',
    )
    return all.slice(0, MAX_URLS)
  }

  return all
}
