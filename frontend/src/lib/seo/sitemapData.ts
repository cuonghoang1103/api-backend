/**
 * Phần THUẦN của sitemap.xml — tách khỏi sitemapTrang.ts để test được bằng node:test.
 * Chạy test từ gốc repo: npx tsx --test frontend/src/lib/seo/seo.test.ts
 */

/** Ngày thật đầu tiên đọc được. Không có ⇒ undefined (BỎ lastmod): Google bỏ qua lastmod của cả site khi thấy nó bịa. */
export function ngayThat(...ds: Array<string | null | undefined>): Date | undefined {
  for (const d of ds) {
    if (!d) continue
    const n = new Date(d)
    if (!Number.isNaN(n.getTime())) return n
  }
  return undefined
}

export type Trang<T> = { data: T[]; totalPages: number }

/**
 * Lấy ĐỦ mọi trang của một danh sách. API danh sách nhận `size` (không phải `limit`) và phân trang ⇒ gọi một lần rồi tin
 * là đủ đã làm sitemap thiếu khoá. Trang đầu cho biết tổng số trang, các trang sau lấy song song.
 * `lay` tự nuốt lỗi (trả null): trang nào hỏng thì thiếu đúng trang đó.
 */
export async function layMoiTrang<T>(lay: (trang: number) => Promise<Trang<T> | null>, tran = 20): Promise<T[]> {
  const dau = await lay(1)
  if (!dau) return []
  const so = Math.min(tran, Math.max(1, Math.floor(dau.totalPages) || 1))
  const sau = await Promise.all(Array.from({ length: so - 1 }, (_, i) => lay(i + 2)))
  return [dau, ...sau].flatMap((t) => t?.data ?? [])
}

export type KhoaSitemap = { slug?: string; status?: string; isPublished?: boolean }

/**
 * Khoá đưa vào sitemap: có slug, đã xuất bản, không phải khoá riêng admin / sắp ra mắt; bỏ slug trùng.
 * API danh sách đã lọc rồi — đây là lớp thứ hai để một lần nới lỏng API không đẩy khoá riêng lên Google.
 */
export function khoaCongKhai<T extends KhoaSitemap>(ds: T[]): T[] {
  const co = new Set<string>()
  return ds.filter((c) => {
    if (!c.slug || c.isPublished === false || c.status === 'ADMIN_ONLY' || c.status === 'COMING_SOON') return false
    if (co.has(c.slug)) return false
    co.add(c.slug)
    return true
  })
}
