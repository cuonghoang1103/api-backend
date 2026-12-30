/** Next.js · 17.3 — metadata theo trang, canonical, robots + sitemap. Lời giải đã đối chiếu với bộ giải metadata thật của Next 16.5.3. */
import { doiDau, KHOA, jsBai, nguon, goi, tn } from './_next.mjs';

/* ── 1. title + description mà Google đọc được ── */
function pageHead(layout, page) {
  const cha = layout.title;
  const con = page.title;
  let title;
  if (con && typeof con === 'object') title = con.absolute; // { absolute } thoát khỏi template
  else if (typeof con === 'string') {
    const mau = cha && typeof cha === 'object' ? cha.template : undefined;
    title = mau ? mau.replaceAll('%s', con) : con;
  } else title = typeof cha === 'string' ? cha : cha && cha.default; // trang không khai title: dùng của layout
  return {
    title: title || null,
    description: page.description || layout.description || null,
  };
}
const L = { title: { default: 'CT Lab', template: '%s | CT Lab' }, description: 'Book a lab room online.' };
const M1 = jsBai({
  ten: 'SEO 1: Which title does Google see?', kho: 'EASY', phut: 12,
  en: `<p>The blue line in a search result is the page's <code>&lt;title&gt;</code>. In the App Router it comes from two <code>metadata</code> objects: the root layout's and the page's. Write <code>pageHead(layout, page)</code> and return the <code>{ title, description }</code> that ends up in the HTML.</p><ul>
<li><code>layout.title</code> is a string, or <code>{ default, template }</code>, or missing.</li>
<li>Page title is a <b>string</b>: put it into the template at every <code>%s</code>. No template: use it unchanged.</li>
<li>Page title is <code>{ absolute }</code>: use that text and ignore the template.</li>
<li>Page has <b>no title</b>: use the layout's string or its <code>default</code>.</li>
<li>Description: the page's, otherwise the layout's. Anything still missing is <code>null</code>.</li></ul>`,
  vi: `<p>Dòng chữ xanh trong kết quả tìm kiếm là <code>&lt;title&gt;</code> của trang. Ở App Router nó đến từ hai object <code>metadata</code>: của layout gốc và của trang. Viết <code>pageHead(layout, page)</code>, trả về <code>{ title, description }</code> cuối cùng nằm trong HTML.</p><ul>
<li><code>layout.title</code> là chuỗi, hoặc <code>{ default, template }</code>, hoặc không có.</li>
<li>Title của trang là <b>chuỗi</b>: đặt vào template ở mọi chỗ <code>%s</code>. Không có template: giữ nguyên.</li>
<li>Title của trang là <code>{ absolute }</code>: dùng đúng chữ đó, bỏ qua template.</li>
<li>Trang <b>không có title</b>: dùng chuỗi của layout, hoặc <code>default</code> của nó.</li>
<li>Description: của trang, không có thì của layout. Vẫn thiếu thì trả <code>null</code>.</li></ul>`,
  dauVao: ['layout, page: two metadata objects.', 'layout, page: hai object metadata.'],
  dauRa: ['{ title, description }: strings or null.', '{ title, description }: chuỗi hoặc null.'],
  vdGt: ['The page title goes into the layout template.', 'Title của trang được đặt vào template của layout.'],
  goiY: [['Look at the type of page.title first: object, string or missing. Each type has one rule.', 'Xét kiểu của page.title trước: object, chuỗi hay không có. Mỗi kiểu một luật.'], ['template.replace("%s", x) replaces only the first %s. replaceAll replaces every one.', 'template.replace("%s", x) chỉ thay %s đầu tiên. replaceAll thay hết.']],
  loi: [['Putting the default title through the template: the home page becomes “CT Lab | CT Lab”.', 'Đưa cả title mặc định qua template: trang chủ thành "CT Lab | CT Lab".'], ['Applying the template to { absolute }, which exists exactly to escape it.', 'Áp template lên { absolute }, trong khi nó sinh ra để thoát khỏi template.']],
  gt: ['A template keeps the brand on every page while each page only writes its own words. If a page forgets its title, it inherits the default, and a hundred such pages share one title in Google. That is why a unique title per route is the first thing to check.', 'Template giữ tên thương hiệu ở mọi trang, còn mỗi trang chỉ viết phần của mình. Trang quên khai title sẽ nhận default, và một trăm trang như thế có chung một title trên Google. Vì vậy việc đầu tiên cần kiểm là mỗi route có title riêng.'],
  kn: ['metadata', 'title template'],
  tns: [tn('title template', 'khuôn tiêu đề'), tn('crawler', 'chương trình thu thập trang')],
  dau: `// layout.title: 'text' | { default, template } | undefined
// page.title:   'text' | { absolute } | undefined
function pageHead(layout, page) {
  // Write your solution here
  return { title: page.title, description: page.description };
}
`,
  giai: nguon(pageHead),
  saiMau: {
    'default qua template': 'function pageHead(l,p){const t=l.title&&l.title.template;const x=p.title&&p.title.absolute?null:(p.title||(l.title&&l.title.default)||l.title);return{title:p.title&&p.title.absolute||(t&&x?t.replaceAll("%s",x):x)||null,description:p.description||l.description||null}}',
    'absolute vẫn qua template': 'function pageHead(l,p){const t=l.title&&l.title.template;const c=p.title&&(p.title.absolute||p.title);return{title:(c?(t?t.replaceAll("%s",c):c):(l.title&&l.title.default||l.title))||null,description:p.description||l.description||null}}',
    'chỉ thay %s đầu': nguon(pageHead).replace('replaceAll', 'replace'),
  },
  cases: [
    { moTa: ['A page title goes into the template', 'Title của trang vào template'], goi: goi('pageHead', L, { title: 'Room A1', description: '12 seats, projector.' }), mong: { title: 'Room A1 | CT Lab', description: '12 seats, projector.' } },
    { moTa: ['A page without metadata uses the defaults', 'Trang không khai metadata dùng mặc định'], goi: goi('pageHead', L, {}), mong: { title: 'CT Lab', description: 'Book a lab room online.' } },
    { moTa: ['absolute ignores the template', 'absolute bỏ qua template'], goi: goi('pageHead', L, { title: { absolute: 'Welcome to CT Lab' } }), mong: { title: 'Welcome to CT Lab', description: 'Book a lab room online.' } },
    { an: true, goi: goi('pageHead', { title: 'CT Lab' }, { title: 'Room A1' }), mong: { title: 'Room A1', description: null } },
    { an: true, goi: goi('pageHead', { title: 'CT Lab' }, {}), mong: { title: 'CT Lab', description: null } },
    { an: true, goi: goi('pageHead', {}, {}), mong: { title: null, description: null } },
    { an: true, goi: goi('pageHead', { title: { default: 'D', template: '%s - book %s' } }, { title: 'A1' }), mong: { title: 'A1 - book A1', description: null } },
    { an: true, goi: goi('pageHead', { title: { default: 'D' } }, { title: 'Only page', description: 'x' }), mong: { title: 'Only page', description: 'x' } },
  ],
});

/* ── 2. canonical ── */
function canonicalUrl(base, rawUrl) {
  const goc = new URL(base);
  const u = new URL(rawUrl, goc);
  // Chỉ giữ tham số làm đổi NỘI DUNG; tham số theo dõi không tạo ra trang mới
  const giu = [...u.searchParams]
    .filter(([k, v]) => !/^utm_/i.test(k) && !['fbclid', 'gclid', 'ref'].includes(k) && !(k === 'page' && v === '1'))
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const duong = u.pathname.replace(/\/+$/, '');
  const q = new URLSearchParams(giu).toString();
  return goc.origin + duong + (q ? '?' + q : '');
}
const B = 'https://ctlab.example';
const M2 = jsBai({
  ten: 'SEO 2: One page, one canonical URL', kho: 'MEDIUM', phut: 20,
  en: `<p>The same course page is reached through many addresses: a Facebook link adds <code>fbclid</code>, a newsletter adds <code>utm_source</code>, a preview deployment has its own domain. Google may treat them as copies of one page. The value of <code>alternates.canonical</code> names the original.</p><p>Write <code>canonicalUrl(base, rawUrl)</code>:</p><ol>
<li>The origin is always <code>base</code>'s, whatever host <code>rawUrl</code> has. <code>rawUrl</code> can also be a path such as <code>/courses</code>.</li>
<li>Remove the <code>#hash</code> and every trailing <code>/</code>. The home page is the bare origin.</li>
<li>Remove the parameters <code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>, <code>ref</code>, and <code>page=1</code> (it shows the same content as no page number).</li>
<li>Keep every other parameter, sorted by name.</li></ol>`,
  vi: `<p>Cùng một trang khoá học được mở bằng nhiều địa chỉ: link Facebook thêm <code>fbclid</code>, thư tin thêm <code>utm_source</code>, bản xem trước có tên miền riêng. Google có thể coi chúng là các bản sao của một trang. Giá trị của <code>alternates.canonical</code> chỉ ra bản gốc.</p><p>Viết <code>canonicalUrl(base, rawUrl)</code>:</p><ol>
<li>Origin luôn là của <code>base</code>, bất kể <code>rawUrl</code> ở tên miền nào. <code>rawUrl</code> cũng có thể chỉ là đường dẫn như <code>/courses</code>.</li>
<li>Bỏ <code>#hash</code> và mọi dấu <code>/</code> ở cuối. Trang chủ là origin trần.</li>
<li>Bỏ các tham số <code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>, <code>ref</code>, và <code>page=1</code> (nội dung giống hệt khi không có số trang).</li>
<li>Giữ mọi tham số khác, sắp theo tên.</li></ol>`,
  dauVao: ['base: the production address. rawUrl: a full URL or a path.', 'base: địa chỉ bản chính. rawUrl: URL đầy đủ hoặc đường dẫn.'],
  dauRa: ['The canonical URL as a string.', 'URL canonical, dạng chuỗi.'],
  vdGt: ['Tracking parameters and the slash at the end do not make a new page.', 'Tham số theo dõi và dấu gạch chéo cuối không tạo ra trang mới.'],
  goiY: [['new URL(rawUrl, base) reads both forms. Then take pathname and searchParams from it, but origin from base.', 'new URL(rawUrl, base) đọc được cả hai dạng. Sau đó lấy pathname và searchParams từ nó, còn origin lấy từ base.'], ['Spread searchParams into an array of [name, value], filter it, sort it, then give it to new URLSearchParams(...).', 'Trải searchParams thành mảng [tên, giá trị], lọc, sắp xếp, rồi đưa vào new URLSearchParams(...).']],
  loi: [['Dropping the whole query string: page 2 of a list then claims to be page 1 and drops out of the index.', 'Bỏ sạch phần truy vấn: trang 2 của danh sách tự nhận là trang 1 rồi biến mất khỏi chỉ mục.'], ['Keeping the host of the request: a preview deployment then names itself as the original.', 'Giữ tên miền của lượt truy cập: bản xem trước tự nhận mình là bản gốc.']],
  gt: ['A canonical answers one question: which address is this content filed under? So the host comes from configuration, not from the request, and a parameter stays only when it changes what the reader sees. Never put one fixed canonical in the root layout: every page inherits it and tells Google it is a copy of the home page.', 'Canonical trả lời một câu hỏi: nội dung này được ghi dưới địa chỉ nào? Vì vậy tên miền lấy từ cấu hình chứ không từ lượt truy cập, và một tham số chỉ được giữ khi nó làm đổi thứ người đọc nhìn thấy. Đừng đặt một canonical cố định ở layout gốc: mọi trang sẽ thừa hưởng và báo với Google rằng mình là bản sao của trang chủ.'],
  kn: ['canonical', 'duplicate content'],
  tns: [tn('canonical URL', 'địa chỉ gốc của trang'), tn('tracking parameter', 'tham số theo dõi')],
  dau: `// canonicalUrl('https://ctlab.example', '/courses/?utm_source=mail') => 'https://ctlab.example/courses'
function canonicalUrl(base, rawUrl) {
  // Write your solution here
  return rawUrl.split('?')[0];
}
`,
  giai: nguon(canonicalUrl),
  saiMau: {
    'bỏ sạch truy vấn': 'function canonicalUrl(b,r){const g=new URL(b);return g.origin+new URL(r,g).pathname.replace(/\\/+$/,"")}',
    'giữ host của lượt truy cập': nguon(canonicalUrl).replace('return goc.origin', 'return u.origin'),
    'giữ dấu / cuối': nguon(canonicalUrl).replace(".replace(/\\/+$/, '')", ''),
    'không sắp': nguon(canonicalUrl).replace(/\n\s+\.sort\(.*\);/, ';'),
  },
  cases: [
    { moTa: ['Tracking parameters and the trailing slash go', 'Bỏ tham số theo dõi và dấu / cuối'], goi: goi('canonicalUrl', B, 'https://ctlab.example/courses/nextjs/?utm_source=mail&fbclid=x1'), mong: `${B}/courses/nextjs` },
    { moTa: ['Page 2 is a different page', 'Trang 2 là một trang khác'], goi: goi('canonicalUrl', B, '/courses?page=2&ref=home'), mong: `${B}/courses?page=2` },
    { moTa: ['A preview host is replaced', 'Tên miền xem trước bị thay'], goi: goi('canonicalUrl', B, 'https://ctlab-git-dev.vercel.app/rooms/a1#map'), mong: `${B}/rooms/a1` },
    { an: true, goi: goi('canonicalUrl', B, 'https://www.ctlab.example/'), mong: B },
    { an: true, goi: goi('canonicalUrl', B + '/', '/courses?page=1'), mong: `${B}/courses` },
    { an: true, goi: goi('canonicalUrl', B, '/rooms?sort=price&floor=2&UTM_Campaign=t'), mong: `${B}/rooms?floor=2&sort=price` },
    { an: true, goi: goi('canonicalUrl', B, '/rooms?page=10'), mong: `${B}/rooms?page=10` },
    { an: true, goi: goi('canonicalUrl', B, '/search?q=may%20chieu&gclid=9'), mong: `${B}/search?q=may+chieu` },
    { an: true, goi: goi('canonicalUrl', B, '?utm_medium=qr'), mong: B },
  ],
});

/* ── 3. robots + sitemap ── */
function robotsFor(env, base) {
  // Chỉ mở khi CHẮC CHẮN là bản chính; thiếu biến thì đóng
  if (env !== 'production') return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
    sitemap: base + '/sitemap.xml',
  };
}
function sitemapFor(base, courses) {
  const muc = courses
    .filter((c) => c.status === 'PUBLISHED' && !c.noindex)
    .map((c) => ({ url: base + '/courses/' + encodeURIComponent(c.slug), lastModified: c.updatedAt }));
  const moiNhat = muc.map((m) => m.lastModified).sort().at(-1);
  return [moiNhat ? { url: base, lastModified: moiNhat } : { url: base }, ...muc];
}
const K = [
  { slug: 'nextjs', status: 'PUBLISHED', updatedAt: '2026-12-01' },
  { slug: 'rust', status: 'DRAFT', updatedAt: '2026-12-20' },
  { slug: 'redis', status: 'PUBLISHED', updatedAt: '2026-12-12' },
];
const M3 = jsBai({
  ten: 'SEO 3: robots and sitemap for each environment', kho: 'MEDIUM', phut: 20,
  en: `<p><code>app/robots.ts</code> and <code>app/sitemap.ts</code> only return plain objects; Next writes the files. Write the two functions they would call.</p><p><code>robotsFor(env, base)</code></p><ul>
<li><code>env</code> is exactly <code>'production'</code>: return <code>{ rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }, sitemap: base + '/sitemap.xml' }</code>.</li>
<li>Any other value, <b>including a missing one</b>: return <code>{ rules: { userAgent: '*', disallow: '/' } }</code>, with no sitemap.</li></ul>
<p><code>sitemapFor(base, courses)</code> returns an array of <code>{ url, lastModified }</code>:</p><ul>
<li>First the home page, <code>base</code>. Its <code>lastModified</code> is the newest date among the listed courses. With no course listed, leave the key out.</li>
<li>Then <code>base/courses/&lt;slug&gt;</code> for each course that is <code>PUBLISHED</code> and not <code>noindex</code>, in the given order. Encode the slug with <code>encodeURIComponent</code>.</li></ul>`,
  vi: `<p><code>app/robots.ts</code> và <code>app/sitemap.ts</code> chỉ trả về object thường; Next viết ra tệp. Viết hai hàm mà chúng sẽ gọi.</p><p><code>robotsFor(env, base)</code></p><ul>
<li><code>env</code> đúng bằng <code>'production'</code>: trả <code>{ rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }, sitemap: base + '/sitemap.xml' }</code>.</li>
<li>Mọi giá trị khác, <b>kể cả khi thiếu biến</b>: trả <code>{ rules: { userAgent: '*', disallow: '/' } }</code>, không có sitemap.</li></ul>
<p><code>sitemapFor(base, courses)</code> trả mảng <code>{ url, lastModified }</code>:</p><ul>
<li>Đầu tiên là trang chủ, <code>base</code>. <code>lastModified</code> của nó là ngày mới nhất trong các khoá được liệt kê. Không có khoá nào thì bỏ hẳn khoá này.</li>
<li>Sau đó là <code>base/courses/&lt;slug&gt;</code> cho mỗi khoá có trạng thái <code>PUBLISHED</code> và không bật <code>noindex</code>, giữ thứ tự đầu vào. Mã hoá slug bằng <code>encodeURIComponent</code>.</li></ul>`,
  yc: [['Return the objects; do not build the text of the files yourself.', 'Trả về object; không tự ghép chữ của tệp.'], ['Do not modify the arguments.', 'Không sửa các đối số.']],
  dauVao: ['env: string or undefined. courses: { slug, status, updatedAt, noindex? }[], dates as YYYY-MM-DD.', 'env: chuỗi hoặc undefined. courses: { slug, status, updatedAt, noindex? }[], ngày dạng YYYY-MM-DD.'],
  dauRa: ['The object for robots.ts and the array for sitemap.ts.', 'Object cho robots.ts và mảng cho sitemap.ts.'],
  vdGt: ['A staging site closes the whole site to crawlers.', 'Bản thử đóng toàn bộ trang với chương trình thu thập.'],
  goiY: [['Test for the one safe value (=== "production"), not for the list of unsafe ones.', 'So với đúng một giá trị an toàn (=== "production"), đừng liệt kê các giá trị không an toàn.'], ['Dates written YYYY-MM-DD sort correctly as plain strings.', 'Ngày viết YYYY-MM-DD thì sắp như chuỗi thường là đúng thứ tự.']],
  loi: [['Writing env === "staging" ? closed : open. A preview build that forgot the variable is then open to Google.', 'Viết env === "staging" ? đóng : mở. Bản xem trước quên khai biến thì mở toang cho Google.'], ['Listing drafts in the sitemap: crawlers get 404s and unreleased courses become public.', 'Đưa bài nháp vào sitemap: chương trình thu thập gặp 404, còn khoá chưa ra mắt thì lộ.']],
  gt: ['Both files are produced at build time from your own data, so they cannot drift from the real routes. The robots rule fails closed: forgetting the variable costs a hidden preview, while failing open costs a copy of your site in the index. robots.txt is a request to polite crawlers, not a lock: private pages still need a login. A page that must never appear in results needs noindex and must stay crawlable, or Google cannot read that tag.', 'Cả hai tệp được tạo lúc build từ dữ liệu của bạn nên không lệch khỏi các route thật. Luật robots đóng khi nghi ngờ: quên khai biến thì chỉ mất một bản xem trước bị ẩn, còn mở nhầm thì cả một bản sao của trang lọt vào chỉ mục. robots.txt là lời đề nghị với chương trình thu thập lịch sự, không phải ổ khoá: trang riêng tư vẫn cần đăng nhập. Trang không bao giờ được hiện trong kết quả thì cần noindex và vẫn phải cho thu thập, nếu không Google không đọc được thẻ đó.'],
  kn: ['robots.ts', 'sitemap.ts', 'fail closed'],
  tns: [tn('sitemap', 'sơ đồ trang web'), tn('fail closed', 'nghi ngờ thì đóng'), tn('staging', 'bản chạy thử')],
  dau: `function robotsFor(env, base) {
  // Write your solution here
  return { rules: { userAgent: '*', allow: '/' }, sitemap: base + '/sitemap.xml' };
}

function sitemapFor(base, courses) {
  // Write your solution here
  return courses.map((c) => ({ url: base + '/courses/' + c.slug, lastModified: c.updatedAt }));
}
`,
  giai: nguon(robotsFor, sitemapFor),
  saiMau: {
    'mở khi thiếu biến': nguon(robotsFor, sitemapFor).replace("env !== 'production'", "env === 'staging'"),
    'có bản nháp': nguon(robotsFor, sitemapFor).replace("c.status === 'PUBLISHED' && ", ''),
    'ngày mới nhất tính cả bản nháp': nguon(robotsFor, sitemapFor).replace('muc.map((m) => m.lastModified)', 'courses.map((c) => c.updatedAt)'),
    'không mã hoá slug': nguon(robotsFor, sitemapFor).replace('encodeURIComponent(c.slug)', 'c.slug'),
  },
  cases: [
    { moTa: ['Staging is closed', 'Bản thử thì đóng'], goi: goi('robotsFor', 'staging', B), mong: { rules: { userAgent: '*', disallow: '/' } } },
    { moTa: ['Production is open, except private paths', 'Bản chính mở, trừ đường riêng'], goi: goi('robotsFor', 'production', B), mong: { rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }, sitemap: `${B}/sitemap.xml` } },
    { moTa: ['The sitemap skips drafts', 'Sitemap bỏ qua bản nháp'], goi: goi('sitemapFor', B, K), mong: [{ url: B, lastModified: '2026-12-12' }, { url: `${B}/courses/nextjs`, lastModified: '2026-12-01' }, { url: `${B}/courses/redis`, lastModified: '2026-12-12' }] },
    { an: true, goi: `robotsFor(undefined, ${JSON.stringify(B)})`, mong: { rules: { userAgent: '*', disallow: '/' } } },
    { an: true, goi: goi('robotsFor', 'Production', B), mong: { rules: { userAgent: '*', disallow: '/' } } },
    { an: true, goi: goi('sitemapFor', B, []), mong: [{ url: B }] },
    { an: true, goi: goi('sitemapFor', B, [K[1]]), mong: [{ url: B }] },
    { an: true, goi: goi('sitemapFor', B, [{ ...K[0], noindex: true }, { slug: 'c & c++', status: 'PUBLISHED', updatedAt: '2026-11-02' }]), mong: [{ url: B, lastModified: '2026-11-02' }, { url: `${B}/courses/c%20%26%20c%2B%2B`, lastModified: '2026-11-02' }] },
  ],
});

export default doiDau({ slug: 'nextjs-17-3-seo', ten: '17.3 SEO: titles, canonical, robots and sitemap', khoa: KHOA, baiHoc: 'nextjs-17-3-seo', de: [M1, M2, M3] });
