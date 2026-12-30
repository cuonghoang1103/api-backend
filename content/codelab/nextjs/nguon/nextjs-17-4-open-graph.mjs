/** Next.js · 17.4 — Open Graph: kế thừa giữa layout và trang, soát thẻ của một trang. Đối chiếu với bộ giải metadata thật của Next 16.5.3. */
import { doiDau, KHOA, jsBai, nguon, goi, tn } from './_next.mjs';

/* ── 1. thẻ chia sẻ lấy gì từ đâu ── */
function openGraphFor(layout, page) {
  // Khối openGraph của trang THAY CẢ khối của layout, không trộn từng trường
  const og = page.openGraph || layout.openGraph;
  if (!og) return null;
  const goc = layout.metadataBase;
  const tuyetDoi = (x) => /^https?:\/\//.test(x);
  let url = og.url || null;
  if (url && goc && !tuyetDoi(url)) url = goc + url;
  let image = og.image || null;
  if (image && !tuyetDoi(image)) image = (goc || 'http://localhost:3000') + image;
  return { title: og.title || page.title, description: og.description || page.description || null, url, image };
}
const B = 'https://ctlab.example';
const OG = { title: 'CT Lab', description: 'The lab site', image: '/og-site.png' };
const M1 = jsBai({
  ten: 'Open Graph 1: Why does the card show the wrong page?', kho: 'HARD', phut: 25,
  en: `<p>In lesson 17.4 a deep page set only its own <code>title</code>, and the shared card showed the layout's title, linked to the home page and pointed its picture at localhost. Reproduce Next's rules in <code>openGraphFor(layout, page)</code> so you can predict the card before you share a link.</p><ol>
<li>If the page has an <code>openGraph</code> block, it <b>replaces the whole block</b> of the layout. Fields are not merged. If it has none, it inherits the layout's block. Neither has one: return <code>null</code>.</li>
<li>In the chosen block, a missing <code>title</code> or <code>description</code> is filled from the page's own <code>title</code> / <code>description</code> (still missing: <code>null</code>).</li>
<li><code>url</code> starting with <code>/</code>: put <code>layout.metadataBase</code> in front. Without metadataBase it stays relative.</li>
<li><code>image</code> starting with <code>/</code>: put <code>layout.metadataBase</code> in front. Without metadataBase the build uses <code>http://localhost:3000</code>.</li>
<li>Absolute values (<code>http://</code>, <code>https://</code>) stay unchanged. Missing <code>url</code> or <code>image</code> is <code>null</code>.</li></ol><p>To keep the exercise short, <code>image</code> is one string (Next uses <code>images</code>) and <code>metadataBase</code> has no slash at the end. The page always has a title.</p>`,
  vi: `<p>Ở bài 17.4, một trang sâu chỉ khai <code>title</code> của mình, còn thẻ chia sẻ lại hiện title của layout, dẫn về trang chủ và trỏ ảnh vào localhost. Viết lại luật của Next trong <code>openGraphFor(layout, page)</code> để đoán được thẻ trước khi chia sẻ link.</p><ol>
<li>Trang có khối <code>openGraph</code> thì khối đó <b>thay cả khối</b> của layout, không trộn từng trường. Trang không có thì thừa hưởng khối của layout. Cả hai đều không có: trả <code>null</code>.</li>
<li>Trong khối được chọn, thiếu <code>title</code> hoặc <code>description</code> thì lấy <code>title</code> / <code>description</code> của chính trang (vẫn thiếu: <code>null</code>).</li>
<li><code>url</code> bắt đầu bằng <code>/</code>: ghép <code>layout.metadataBase</code> vào trước. Không có metadataBase thì để nguyên dạng tương đối.</li>
<li><code>image</code> bắt đầu bằng <code>/</code>: ghép <code>layout.metadataBase</code> vào trước. Không có metadataBase thì bản build dùng <code>http://localhost:3000</code>.</li>
<li>Giá trị tuyệt đối (<code>http://</code>, <code>https://</code>) giữ nguyên. Thiếu <code>url</code> hoặc <code>image</code> thì là <code>null</code>.</li></ol><p>Cho gọn đề, <code>image</code> là một chuỗi (Next dùng <code>images</code>) và <code>metadataBase</code> không có dấu gạch chéo cuối. Trang luôn có title.</p>`,
  dauVao: ['layout: { metadataBase?, openGraph? }. page: { title, description?, openGraph? }.', 'layout: { metadataBase?, openGraph? }. page: { title, description?, openGraph? }.'],
  dauRa: ['{ title, description, url, image } or null.', '{ title, description, url, image } hoặc null.'],
  vdGt: ['The page has no openGraph block, so the card shows the layout title, not “Lesson 17.4”.', 'Trang không có khối openGraph nên thẻ hiện title của layout, không phải "Lesson 17.4".'],
  goiY: [['Choose one block first: page.openGraph || layout.openGraph. Never spread the two together.', 'Chọn một khối trước: page.openGraph || layout.openGraph. Đừng trải hai khối vào nhau.'], ['url and image use the same base but behave differently when it is missing.', 'url và image dùng chung một gốc nhưng khác nhau khi thiếu gốc.']],
  loi: [['Merging with { ...layout.openGraph, ...page.openGraph }: you predict a picture that the real page does not have.', 'Trộn bằng { ...layout.openGraph, ...page.openGraph }: bạn đoán có ảnh trong khi trang thật không có.'], ['Thinking the page title always wins: it only fills a gap in the chosen block.', 'Nghĩ title của trang luôn thắng: nó chỉ lấp chỗ trống trong khối được chọn.']],
  gt: ['Next merges metadata one level deep: title, description and openGraph are separate keys, and a nested object is replaced as a whole. That gives the two classic bugs: a shared openGraph.url in the root layout sends every card to the home page, and a page that writes its own openGraph silently loses the shared picture. The fix is metadataBase in the root layout, no url in the shared block, and a full block on each page that people share.', 'Next chỉ trộn metadata ở một tầng: title, description và openGraph là các khoá riêng, còn object lồng bên trong bị thay cả khối. Từ đó có hai lỗi kinh điển: openGraph.url chung ở layout gốc dẫn mọi thẻ về trang chủ, và trang tự khai openGraph thì âm thầm mất ảnh dùng chung. Cách sửa: khai metadataBase ở layout gốc, không đặt url trong khối chung, và viết đủ khối cho những trang hay được chia sẻ.'],
  kn: ['Open Graph', 'metadataBase', 'shallow merge'],
  tns: [tn('Open Graph', 'chuẩn thẻ xem trước khi chia sẻ link'), tn('shallow merge', 'trộn một tầng')],
  dau: `// layout: { metadataBase?, openGraph? }   page: { title, description?, openGraph? }
// openGraph: { title?, description?, url?, image? }
function openGraphFor(layout, page) {
  // Write your solution here
  return { ...layout.openGraph, ...page.openGraph, title: page.title };
}
`,
  giai: nguon(openGraphFor),
  saiMau: {
    'trộn hai khối': nguon(openGraphFor).replace('page.openGraph || layout.openGraph', '(page.openGraph || layout.openGraph) && { ...layout.openGraph, ...page.openGraph }'),
    'title của trang luôn thắng': nguon(openGraphFor).replace('og.title || page.title', 'page.title'),
    'url cũng rơi về localhost': nguon(openGraphFor).replace('if (url && goc && !tuyetDoi(url)) url = goc + url;', "if (url && !tuyetDoi(url)) url = (goc || 'http://localhost:3000') + url;"),
  },
  cases: [
    { moTa: ['No block on the page: the layout block is inherited whole', 'Trang không có khối: thừa hưởng cả khối của layout'], goi: goi('openGraphFor', { openGraph: { ...OG, url: B } }, { title: 'Lesson 17.4' }), mong: { title: 'CT Lab', description: 'The lab site', url: B, image: 'http://localhost:3000/og-site.png' } },
    { moTa: ['A block on the page replaces the layout block: no picture', 'Khối của trang thay khối của layout: mất ảnh'], goi: goi('openGraphFor', { metadataBase: B, openGraph: OG }, { title: 'Room A1', description: '12 seats', openGraph: { url: '/rooms/a1' } }), mong: { title: 'Room A1', description: '12 seats', url: `${B}/rooms/a1`, image: null } },
    { moTa: ['Nobody sets openGraph', 'Không ai khai openGraph'], goi: goi('openGraphFor', { metadataBase: B }, { title: 'Room A1' }), mong: null },
    { an: true, goi: goi('openGraphFor', {}, { title: 'Room A1', openGraph: { url: '/rooms/a1', image: '/a1.png' } }), mong: { title: 'Room A1', description: null, url: '/rooms/a1', image: 'http://localhost:3000/a1.png' } },
    { an: true, goi: goi('openGraphFor', { metadataBase: B, openGraph: OG }, { title: 'Room A1', openGraph: { title: 'See you in A1', image: 'https://cdn.example/a1.png', url: 'https://ctlab.example/rooms/a1' } }), mong: { title: 'See you in A1', description: null, url: `${B}/rooms/a1`, image: 'https://cdn.example/a1.png' } },
    { an: true, goi: goi('openGraphFor', { metadataBase: B, openGraph: { image: '/og-site.png' } }, { title: 'Room A1', description: '12 seats' }), mong: { title: 'Room A1', description: '12 seats', url: null, image: `${B}/og-site.png` } },
  ],
});

/* ── 2. soát HTML như máy đọc thẻ ── */
function auditCard(html, pageUrl) {
  const giaiMa = (s) => s.replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  const thuocTinh = (the, ten) => { const m = the.match(new RegExp('\\s' + ten + '="([^"]*)"')); return m ? giaiMa(m[1]) : null; };
  const meta = {};
  for (const the of html.match(/<meta\s[^>]*>/g) || []) {
    const ten = thuocTinh(the, 'property');
    if (ten && !(ten in meta)) meta[ten] = thuocTinh(the, 'content') || '';
  }
  const lienKet = (html.match(/<link\s[^>]*>/g) || []).find((the) => thuocTinh(the, 'rel') === 'canonical');
  const canonical = lienKet ? thuocTinh(lienKet, 'href') : null;
  const tuyetDoi = (x) => /^https?:\/\//.test(x);
  const cungTrang = (a, b) => a.replace(/\/$/, '') === b.replace(/\/$/, '');
  const loi = [];
  if (!meta['og:title']) loi.push('NO_TITLE');
  const anh = meta['og:image'];
  if (!anh) loi.push('NO_IMAGE');
  else if (!tuyetDoi(anh)) loi.push('IMAGE_NOT_ABSOLUTE');
  else if (/^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(anh)) loi.push('IMAGE_ON_LOCALHOST');
  const url = meta['og:url'];
  if (url && !tuyetDoi(url)) loi.push('URL_NOT_ABSOLUTE');
  else if (url && !cungTrang(url, pageUrl)) loi.push('URL_IS_ANOTHER_PAGE');
  if (canonical && !cungTrang(canonical, pageUrl)) loi.push('CANONICAL_IS_ANOTHER_PAGE');
  return loi;
}
const A1 = `${B}/rooms/a1`;
const TOT = `<title>Room A1</title><link rel="canonical" href="${A1}"/><meta property="og:title" content="Room A1"/><meta property="og:url" content="${A1}"/><meta property="og:image" content="${B}/a1.png"/>`;
const M2 = jsBai({
  ten: 'Open Graph 2: Audit a page like the scraper does', kho: 'HARD', phut: 30,
  en: `<p>The build prints one warning for a wrong picture and nothing at all for a wrong link. So teams check the real HTML before the first share. Write <code>auditCard(html, pageUrl)</code>: read the tags out of the HTML and return the problem codes, in this order (<code>[]</code> = ready to share):</p><ol>
<li><code>NO_TITLE</code>: <code>og:title</code> is missing or empty.</li>
<li>One of: <code>NO_IMAGE</code> (missing or empty), <code>IMAGE_NOT_ABSOLUTE</code> (does not start with <code>http://</code> or <code>https://</code>), <code>IMAGE_ON_LOCALHOST</code> (the host is <code>localhost</code> or <code>127.0.0.1</code>).</li>
<li>If <code>og:url</code> exists, one of: <code>URL_NOT_ABSOLUTE</code>, <code>URL_IS_ANOTHER_PAGE</code> (differs from <code>pageUrl</code>).</li>
<li><code>CANONICAL_IS_ANOTHER_PAGE</code>: <code>&lt;link rel="canonical"&gt;</code> exists and its <code>href</code> differs from <code>pageUrl</code>.</li></ol><p>One slash at the end makes no difference when you compare addresses. Attributes come in any order and always use double quotes; decode <code>&amp;amp;</code> to <code>&amp;</code>. If a property appears twice, the first one counts.</p>`,
  vi: `<p>Bản build chỉ in một cảnh báo khi ảnh sai và không in gì khi link sai. Vì vậy các nhóm kiểm HTML thật trước lần chia sẻ đầu tiên. Viết <code>auditCard(html, pageUrl)</code>: đọc các thẻ trong HTML rồi trả về mã lỗi theo đúng thứ tự này (<code>[]</code> = chia sẻ được):</p><ol>
<li><code>NO_TITLE</code>: thiếu <code>og:title</code> hoặc để rỗng.</li>
<li>Một trong: <code>NO_IMAGE</code> (thiếu hoặc rỗng), <code>IMAGE_NOT_ABSOLUTE</code> (không bắt đầu bằng <code>http://</code> hay <code>https://</code>), <code>IMAGE_ON_LOCALHOST</code> (máy chủ là <code>localhost</code> hoặc <code>127.0.0.1</code>).</li>
<li>Nếu có <code>og:url</code>, một trong: <code>URL_NOT_ABSOLUTE</code>, <code>URL_IS_ANOTHER_PAGE</code> (khác <code>pageUrl</code>).</li>
<li><code>CANONICAL_IS_ANOTHER_PAGE</code>: có <code>&lt;link rel="canonical"&gt;</code> và <code>href</code> của nó khác <code>pageUrl</code>.</li></ol><p>Khi so hai địa chỉ, một dấu gạch chéo ở cuối không tính là khác. Thuộc tính đứng theo thứ tự bất kỳ và luôn dùng nháy kép; giải mã <code>&amp;amp;</code> thành <code>&amp;</code>. Một property xuất hiện hai lần thì lấy lần đầu.</p>`,
  dauVao: ['html: the text of the page. pageUrl: the absolute address you will share.', 'html: nội dung trang dạng chữ. pageUrl: địa chỉ tuyệt đối sắp chia sẻ.'],
  dauRa: ['An array of codes in the fixed order.', 'Mảng mã theo thứ tự cố định.'],
  vdGt: ['Every tag is present and points to this page.', 'Đủ thẻ và thẻ nào cũng trỏ đúng trang này.'],
  goiY: [['Work in two steps: first cut out each <meta ...> tag, then read property and content from that one tag.', 'Làm hai bước: cắt ra từng thẻ <meta ...> trước, rồi đọc property và content trong đúng thẻ đó.'], ['Write one helper that compares two addresses after removing a final slash, and use it for og:url and for the canonical.', 'Viết một hàm phụ so hai địa chỉ sau khi bỏ dấu / cuối, dùng cho cả og:url lẫn canonical.']],
  loi: [['A regex that needs property before content: valid HTML with the other order reports NO_TITLE.', 'Biểu thức chính quy đòi property đứng trước content: HTML hợp lệ viết ngược lại bị báo NO_TITLE.'], ['Checking localhost anywhere in the address: https://cdn.example/localhost.png is a fine picture.', 'Tìm chữ localhost ở bất kỳ đâu: https://cdn.example/localhost.png là ảnh bình thường.']],
  gt: ['The scraper reads only these tags; it never sees your React code. Checking the HTML catches both kinds of mistake: a value you wrote wrong and a value inherited from a layout you forgot about. Run the same check with curl on the real address after each deploy, because platforms cache the first answer they get.', 'Chương trình đọc thẻ chỉ đọc đúng các thẻ này, không bao giờ thấy mã React của bạn. Kiểm HTML bắt được cả hai loại lỗi: giá trị viết sai và giá trị thừa hưởng từ một layout bạn đã quên. Sau mỗi lần deploy hãy chạy phép kiểm này bằng curl trên địa chỉ thật, vì các nền tảng lưu lại câu trả lời đầu tiên chúng nhận được.'],
  kn: ['Open Graph', 'HTML scraping', 'canonical'],
  tns: [tn('scraper', 'chương trình đọc thẻ trong trang'), tn('absolute URL', 'địa chỉ đầy đủ có tên miền')],
  dau: `function auditCard(html, pageUrl) {
  // Write your solution here
  const problems = [];
  if (!html.includes('og:title')) problems.push('NO_TITLE');
  if (!html.includes('og:image')) problems.push('NO_IMAGE');
  return problems;
}
`,
  giai: nguon(auditCard),
  saiMau: {
    'đòi property trước content': nguon(auditCard).replace('for (const the of html.match(/<meta\\s[^>]*>/g) || [])', 'for (const the of html.match(/<meta\\sproperty[^>]*>/g) || [])'),
    'localhost ở bất kỳ đâu': nguon(auditCard).replace('/^https?:\\/\\/(localhost|127\\.0\\.0\\.1)([:/]|$)/.test(anh)', "anh.includes('localhost')"),
    'dấu / cuối tính là khác': nguon(auditCard).replace("a.replace(/\\/$/, '') === b.replace(/\\/$/, '')", 'a === b'),
    'không giải mã &amp;': nguon(auditCard).replace(".replaceAll('&amp;', '&')", ''),
  },
  cases: [
    { moTa: ['A complete card', 'Thẻ đầy đủ'], goi: goi('auditCard', TOT, A1), mong: [] },
    { moTa: ['The bug of lesson 17.4: everything comes from the layout', 'Lỗi ở bài 17.4: mọi thứ lấy từ layout'], goi: goi('auditCard', `<link rel="canonical" href="${B}"/><meta property="og:title" content="CT Lab"/><meta property="og:url" content="${B}"/><meta property="og:image" content="http://localhost:3000/og-site.png"/>`, A1), mong: ['IMAGE_ON_LOCALHOST', 'URL_IS_ANOTHER_PAGE', 'CANONICAL_IS_ANOTHER_PAGE'] },
    { moTa: ['A page with no card at all', 'Trang không có thẻ nào'], goi: goi('auditCard', '<title>Room A1</title><meta name="description" content="12 seats"/>', A1), mong: ['NO_TITLE', 'NO_IMAGE'] },
    { an: true, goi: goi('auditCard', `<meta content="Room A1" property="og:title"><meta content="https://cdn.example/localhost.png" property="og:image">`, A1), mong: [] },
    { an: true, goi: goi('auditCard', `<meta property="og:title" content=""/><meta property="og:image" content="/a1.png"/><meta property="og:url" content="/rooms/a1"/>`, A1), mong: ['NO_TITLE', 'IMAGE_NOT_ABSOLUTE', 'URL_NOT_ABSOLUTE'] },
    { an: true, goi: goi('auditCard', TOT, `${A1}/`), mong: [] },
    { an: true, goi: goi('auditCard', `<meta property="og:title" content="Rooms"/><meta property="og:image" content="http://127.0.0.1/a.png"/><meta property="og:url" content="${B}/rooms?floor=2&amp;sort=price"/>`, `${B}/rooms?floor=2&sort=price`), mong: ['IMAGE_ON_LOCALHOST'] },
    { an: true, goi: goi('auditCard', `<link rel="icon" href="/favicon.ico"/>${TOT}<meta property="og:title" content=""/>`, A1), mong: [] },
    { an: true, goi: goi('auditCard', TOT, `${B}/rooms/a2`), mong: ['URL_IS_ANOTHER_PAGE', 'CANONICAL_IS_ANOTHER_PAGE'] },
  ],
});

export default doiDau({ slug: 'nextjs-17-4-open-graph', ten: '17.4 Open Graph: the card of a shared link', khoa: KHOA, baiHoc: 'nextjs-17-4-open-graph', de: [M1, M2] });
