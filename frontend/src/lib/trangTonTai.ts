/**
 * Trang chi tiết trong địa chỉ có thật không, hỏi TRƯỚC khi vẽ để trả đúng mã 404 (WEB-59, 24/12/2026). THUẦN, chạy ở middleware
 * (edge) + test: đừng import React, `node:*` hay `./api`. Vì sao phải ở middleware: xem `khoaTonTai.ts`.
 *
 * Thêm một trang động công khai dưới `app/` ⇒ thêm một dòng ở LUAT và một dòng ở `matcher` của middleware.ts, hoặc ghi lý do vào
 * MIEN_404. `trangTonTai.test.ts` quét thư mục `app/` và đỏ nếu thiếu.
 *
 * Chỉ kết luận "không có" khi backend trả ĐÚNG 404, hoặc địa chỉ sai dạng (mã số mà ghi chữ). 5xx, 429, quá giờ, mất mạng ⇒
 * 'khong-ro' ⇒ trang chạy như thường: một nhịp backend khởi động lại không được làm Google gỡ trang thật.
 */
import { trangThaiTuMa, type TrangThaiKhoa } from './khoaTonTai';

/** `api`: đường dưới /api/v1, 404 = không có. `trong`: 200 mà phải tìm thấy `trong.slug` trong danh sách. `noiBo`: hỏi chính máy chủ Next. */
export type CauHoi = { api: string; trong?: string } | { noiBo: string } | 'khong-co' | null;

export interface Luat {
  mau: RegExp;
  /** Trang tĩnh đứng cùng chỗ với đoạn động đầu tiên ⇒ không xét. */
  tinh?: readonly string[];
  hoi: (...doan: string[]) => CauHoi;
}

const m = encodeURIComponent;
const SO = /^[1-9]\d{0,9}$/;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const khoa = (slug: string): CauHoi => ({ api: `courses/${m(slug)}?gon=1` });
/** Ba tiếng có sẵn trong mã nguồn (kho podcast, bộ từ chuyên ngành); tiếng khác thì hỏi CSDL. */
const TIENG_CO_SAN = ['en', 'ja', 'zh'];

export const LUAT: readonly Luat[] = [
  { mau: /^\/blog\/([^/]+)$/, hoi: (s) => ({ api: `blog/posts/by-slug/${m(s)}?dem=0` }) },
  { mau: /^\/tech-trends\/([^/]+)$/, tinh: ['hoc-sql', 'ielts', 'news', 'on-thi-jpd113', 'rss.xml', 'tieng-anh-giao-tiep', 'viec-lam-claude-code'], hoi: (s) => ({ api: `tech-trends/articles/by-slug/${m(s)}?dem=0` }) },
  { mau: /^\/projects\/([^/]+)$/, tinh: ['search'], hoi: (s) => ({ api: `projects/${m(s)}` }) },
  { mau: /^\/games\/([^/]+)$/, tinh: ['doi-khang', 'leaderboard', 'love-me'], hoi: (s) => ({ api: `games/by-slug/${m(s)}` }) },
  { mau: /^\/voice\/([^/]+)$/, tinh: ['rss.xml'], hoi: (s) => ({ api: `voice/posts/${m(s)}` }) },
  { mau: /^\/exp-hub\/([^/]+)$/, hoi: (s) => ({ api: `snippets/slug/${m(s)}?dem=0` }) },
  { mau: /^\/kham-pha\/([^/]+)$/, hoi: (s) => ({ api: `kham-pha/${m(s)}` }) },
  { mau: /^\/maker-lab\/([^/]+)$/, hoi: (s) => ({ api: `maker-lab/projects/${m(s)}` }) },
  { mau: /^\/roadmap\/([^/]+)$/, hoi: (s) => ({ api: `roadmaps/${m(s)}` }) },
  { mau: /^\/shop\/([^/]+)$/, tinh: ['check-usage', 'payment-return'], hoi: (s) => ({ api: `shop/products/${m(s)}` }) },
  { mau: /^\/repos\/tag\/([^/]+)$/, hoi: (s) => ({ api: 'repos/tags', trong: s }) },
  { mau: /^\/repos\/([^/]+)$/, tinh: ['tag'], hoi: (s) => (UUID.test(s) ? { api: `repos/${s}` } : 'khong-co') },
  { mau: /^\/forum\/tim-nhom\/([^/]+)$/, tinh: ['dang'], hoi: (s) => (SO.test(s) ? { api: `forum/topics/${s}` } : 'khong-co') },
  { mau: /^\/forum\/([^/]+)$/, tinh: ['tim-nhom'], hoi: (s) => (SO.test(s) ? { api: `announcements/${s}` } : 'khong-co') },
  { mau: /^\/code-lab\/su-co\/([^/]+)$/, hoi: (s) => (SO.test(s) ? { api: `code-lab/incidents/${s}?dem=0` } : 'khong-co') },
  { mau: /^\/tu-dien-lenh\/nhom\/([^/]+)$/, hoi: (s) => ({ api: `tu-dien-lenh/nhom/${m(s)}` }) },
  { mau: /^\/tu-dien-lenh\/([^/]+)$/, tinh: ['nhom'], hoi: (s) => ({ api: `tu-dien-lenh/lenh/${m(s)}` }) },
  // Đề bằng số (`/exam/123`) là trang cần đăng nhập, không xét. Phần còn lại là mã môn.
  { mau: /^\/exam\/([^/]+)$/, tinh: ['attempt', 'mo-phong', 'phong', 'phong-chu'], hoi: (s) => (/^\d+$/.test(s) ? null : /^[A-Za-z][A-Za-z0-9-]{1,79}$/.test(s) ? { api: `exams/subjects/${m(s)}/papers` } : 'khong-co') },
  { mau: /^\/language\/([^/]+)\/(podcast|so-chuyen-nganh)\/([^/]+)$/, tinh: ['app', 'chu', 'linh-vat', 'linh-vat-sanh', 'notebook', 'pho'], hoi: (t, loai, s) => (TIENG_CO_SAN.includes(t) ? { api: `ctlanguage/${loai}/${t}/${m(s)}` } : { api: `my-language/${m(t)}` }) },
  { mau: /^\/language\/([^/]+)(?:\/.*)?$/, tinh: ['app', 'chu', 'linh-vat', 'linh-vat-sanh', 'notebook', 'pho'], hoi: (t) => (TIENG_CO_SAN.includes(t) ? null : { api: `my-language/${m(t)}` }) },
  { mau: /^\/(?:academy\/)?courses\/([^/]+)\/(?:learn|gop-y)$/, hoi: khoa },
  { mau: /^\/academy\/courses\/([^/]+)$/, hoi: khoa },
  { mau: /^\/(vi\/)?courses\/([^/]+)\/giao-trinh\/([^/]+)$/, hoi: (vi, k, b) => ({ api: `courses/${m(k)}/bai/${m(b)}/giao-trinh?lang=${vi ? 'vi' : 'en'}` }) },
  { mau: /^\/books\/([^/]+)$/, hoi: (s) => ({ noiBo: `loai=sach&ma=${m(s)}` }) },
  { mau: /^\/ai-templates\/([^/]+)\/([^/]+)\/([^/]+)$/, hoi: (t, c, n) => ({ noiBo: `loai=ai-templates&ma=${m(t)}&nhom=${m(c)}&ten=${m(n)}` }) },
];

/** Trang động KHÔNG kiểm ở đây, kèm lý do. Khoá = đầu đường dẫn thư mục dưới `app/`. */
export const MIEN_404: Readonly<Record<string, string>> = {
  'about/quy-trinh/[slug]': 'dynamicParams = false, Next tự trả 404',
  'about/studio/case/[slug]': 'dynamicParams = false, Next tự trả 404',
  'ai-templates/[type]/page': 'dynamicParams = false, Next tự trả 404',
  'code-lab/[trackSlug]': 'lib/codelabTonTai.ts',
  'courses/[slug]/page': 'lib/khoaTonTai.ts',
  'certificates/[number]': 'trang tra cứu: mã sai vẫn hiện ô nhập lại, noindex; backend chặn dò mã nên không hỏi hai lần',
  'proposal/[token]': 'link riêng theo mã, noindex, trang tự giải thích link hết hạn',
  'vo/xem/[token]': 'link riêng theo mã, noindex, trang tự giải thích link hết hạn',
  'work/': 'cần đăng nhập, hoặc link riêng theo mã (share, form, survey, invite, mockup-review); noindex cả cây',
  'profile/[id]': 'cần đăng nhập, noindex',
  'admin/': 'cần đăng nhập', 'creator/': 'cần đăng nhập', 'finance/': 'cần đăng nhập', 'hoc-tap/': 'cần đăng nhập', 'cv/builder/': 'cần đăng nhập',
  'interview/': 'cần đăng nhập', 'phong-video/': 'cần đăng nhập', 'code-lab/phong-lab/[id]': 'cần đăng nhập',
  'exam/attempt/': 'cần đăng nhập', 'exam/mo-phong/': 'cần đăng nhập', 'exam/phong/': 'cần đăng nhập',
};

/** Ảnh xem trước Next sinh cạnh trang (`/projects/opengraph-image-1a2b`): không phải mã của một bài. */
const ANH_NEXT = /\/(?:opengraph-image|twitter-image|icon|apple-icon)(?:-[\w-]+)?$/;

/** Địa chỉ ⇒ câu cần hỏi; null = không phải trang chi tiết cần kiểm. */
export function cauHoiCho(pathname: string): CauHoi {
  const p = pathname.replace(/\/+$/, '');
  if (ANH_NEXT.test(p)) return null;
  for (const l of LUAT) {
    const k = l.mau.exec(p);
    if (!k) continue;
    try {
      const doan = k.slice(1).map((x) => (x === undefined ? '' : decodeURIComponent(x)));
      return l.tinh?.includes(doan[0]!) ? null : l.hoi(...doan);
    } catch { return null; }
  }
  return null;
}

/*
 * Bộ nhớ ngắn ngay trong middleware: khách không phải chờ thêm ở trang vừa có người mở, bot quét không dồn tải lên backend.
 * "Có" 5 phút · "không có" 30 giây (bài vừa đăng không bị 404 lâu) · lỗi thì KHÔNG nhớ, lượt sau hỏi lại. Hai ngăn riêng để
 * bot thử hàng loạt địa chỉ bịa không đẩy các trang có thật ra khỏi bộ nhớ.
 */
export const NHO = { coMs: 5 * 60_000, khongMs: 30_000, toiDa: 5000, choMs: 800, boMs: 5000 } as const;
const ngan = { co: new Map<string, number>(), 'khong-co': new Map<string, number>() };
const dangHoi = new Map<string, Promise<TrangThaiKhoa>>();

function nhoLai(kq: 'co' | 'khong-co', khoaNho: string, bayGio: number) {
  const n = ngan[kq]; n.delete(khoaNho); // ghi lại ở cuối hàng ⇒ mục đầu hàng luôn là mục cũ nhất
  if (n.size >= NHO.toiDa) n.delete(n.keys().next().value as string);
  n.set(khoaNho, bayGio + (kq === 'co' ? NHO.coMs : NHO.khongMs));
  ngan[kq === 'co' ? 'khong-co' : 'co'].delete(khoaNho);
}

/** `goc`: backend; `gocNext`: chính máy chủ này. UA có chữ "bot" để backend không tính là một lượt xem. */
export async function kiemTrang(
  c: Exclude<CauHoi, null>, goc: string, gocNext: string, headers: Record<string, string> = {}, goi: typeof fetch = fetch, bayGio = Date.now(),
): Promise<TrangThaiKhoa> {
  if (c === 'khong-co') return 'khong-co';
  const url = 'noiBo' in c ? `${gocNext}/api/ton-tai?${c.noiBo}` : `${goc}/api/v1/${c.api}`;
  const trong = 'trong' in c ? c.trong : undefined;
  const nho = `${url}#${trong ?? ''}`;
  for (const kq of ['co', 'khong-co'] as const) if ((ngan[kq].get(nho) ?? 0) > bayGio) return kq;
  // Nhiều khách cùng mở một địa chỉ cùng lúc ⇒ chung một câu hỏi.
  let viec = dangHoi.get(nho);
  if (!viec) {
    viec = hoiMayChu(url, trong, headers, goi).then((kq) => { if (kq !== 'khong-ro') nhoLai(kq, nho, bayGio); return kq; }).finally(() => dangHoi.delete(nho));
    dangHoi.set(nho, viec);
  }
  // Khách chờ tối đa 800 ms rồi được cho qua: thà một địa chỉ bịa nhận 200 lúc máy chủ bận còn hơn bắt khách của trang thật chờ.
  // Câu hỏi vẫn chạy nốt (tối đa 5 giây) để ghi vào bộ nhớ, không thì trang có API chậm lượt nào cũng mất 800 ms.
  let hen: ReturnType<typeof setTimeout> | undefined;
  const qua = new Promise<TrangThaiKhoa>((x) => { hen = setTimeout(() => x('khong-ro'), NHO.choMs); });
  return Promise.race([viec, qua]).finally(() => clearTimeout(hen));
}

async function hoiMayChu(url: string, trong: string | undefined, headers: Record<string, string>, goi: typeof fetch): Promise<TrangThaiKhoa> {
  try {
    const r = await goi(url, {
      headers: { accept: 'application/json', 'user-agent': 'cuongthai-kiem-ton-tai-bot', ...headers }, cache: 'no-store', signal: AbortSignal.timeout(NHO.boMs),
    });
    const kq = trangThaiTuMa(r.status);
    if (trong === undefined || kq !== 'co') {
      void r.body?.cancel().catch(() => {});
      // 404 cho cả DANH SÁCH là tuyến hỏng, không phải mục thiếu.
      return trong !== undefined && kq === 'khong-co' ? 'khong-ro' : kq;
    }
    const ds = ((await r.json()) as { data?: Array<{ slug?: unknown }> })?.data;
    return !Array.isArray(ds) || ds.length === 0 ? 'khong-ro' : ds.some((x) => x?.slug === trong) ? 'co' : 'khong-co';
  } catch {
    return 'khong-ro';
  }
}
