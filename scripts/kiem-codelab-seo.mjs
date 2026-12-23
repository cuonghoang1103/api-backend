#!/usr/bin/env node
/**
 * Kiểm Code Lab trên bản ĐANG CHẠY (24/12/2026): Google đọc được đề, địa chỉ bịa trả 404, không lộ lời giải; kèm Academy + chân trang. CHỈ ĐỌC, giãn cách
 * 2,6 giây mỗi yêu cầu, thoát mã 1 nếu có điều hỏng.
 *
 *   node scripts/kiem-codelab-seo.mjs                          # https://cuongthai.com
 *   node scripts/kiem-codelab-seo.mjs http://localhost:3000    # bản dựng production ở máy
 *   … --so 10        thêm 10 bài lấy ngẫu nhiên từ /api/v1/code-lab/sitemap (mặc định 5)
 *   … --nghi 0       không giãn cách (chỉ dùng với máy của mình)
 */
const doi = process.argv.slice(2);
const co = (ten, md) => { const i = doi.indexOf(`--${ten}`); return i < 0 ? md : Number(doi[i + 1]); };
const B = (doi.find((x) => /^https?:\/\//.test(x)) ?? 'https://cuongthai.com').replace(/\/+$/, '');
const NGHI = co('nghi', 2600); const SO = co('so', 5);
let hong = 0; let lanCuoi = 0;
const bao = (dung, ten, them = '') => { if (!dung) hong++; console.log(`  ${dung ? '✓' : '✗'} ${ten}${them ? ` — ${them}` : ''}`); };

async function lay(duong, o = {}) {
  await new Promise((r) => setTimeout(r, Math.max(0, lanCuoi + NGHI - Date.now()))); lanCuoi = Date.now();
  const r = await fetch(B + duong, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (kiem-codelab-seo)' }, signal: AbortSignal.timeout(30_000), ...o });
  return { ma: r.status, noi: r.headers.get('location') ?? '', than: await r.text() };
}
const api = async (d) => { const r = await lay(`/api/v1/code-lab/${d}`); try { return JSON.parse(r.than).data ?? null; } catch { return null; } };

const boKhoi = (h) => h.replace(/<(script|style|header|footer|nav|head|template)\b[\s\S]*?<\/\1>/gi, ' ');
const goi = (s) => String(s ?? '').replace(/&nbsp;|&#160;/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const chu = (h) => goi(h.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-z][^>]*>/gi, ' '));
/** Mọi thẻ robots: trang 404 của Next có cả `noindex` lẫn `index, follow` thừa từ layout gốc — Google theo thẻ chặt nhất. */
const robots = (h) => [...h.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]).join(' | ');
/** Chữ thấy được khi TẮT JavaScript: bỏ phần React gửi sau trong <div hidden id="S:…"> (chỉ hiện khi có JS). */
const khongJs = (h) => { const i = h.search(/<div hidden id="S:/); return i < 0 ? h : h.slice(0, i); };

async function kiemBai(mon, slug, doanDe) {
  const { ma, than } = await lay(`/code-lab/${mon}/${slug}`);
  const e = await api(`exercises/${slug}?dem=0`);
  const h = boKhoi(than); const c = chu(h);
  console.log(`\n/code-lab/${mon}/${slug} — ${ma}, ${c.length} ký tự`);
  bao(ma === 200, 'mã 200'); if (ma !== 200 || !e) { bao(!!e, 'API trả đề'); return; }
  bao((than.replace(/<script[\s\S]*?<\/script>/gi, '').match(/<h1[\s>]/g) ?? []).length === 1, 'có đúng một h1'); // tính cả <header> của thẻ đề
  bao(c.includes(doanDe ?? chu(e.problemHtml.split('|||')[0]).slice(0, 80)), 'đề bài nằm trong HTML (không tính thẻ script)');
  bao(chu(boKhoi(khongJs(than))).includes(chu(e.problemHtml.split('|||')[0]).slice(0, 80)), 'tắt JavaScript vẫn thấy đề');
  if (!e.kind || e.kind === 'practice') {
    if (e.inputSpec) bao(c.includes(goi(e.inputSpec.split('|||')[0])), 'đầu vào');
    if (e.outputSpec) bao(c.includes(goi(e.outputSpec.split('|||')[0])), 'đầu ra');
    const vd = (e.examplesJson ?? []).filter((v) => v.output);
    if (vd.length) bao(vd.every((v) => c.includes(goi(v.output.split('|||')[0]))), `${vd.length} ví dụ`);
  }
  bao(than.includes(`href="/code-lab/${mon}"`), 'link trang môn');
  const t = await api(`tracks/${mon}`);
  const cung = (t?.modules ?? []).find((m) => m.slug === e.module?.slug)?.exercises ?? [];
  if (cung.length > 1) bao(cung.some((x) => x.slug !== slug && h.includes(`href="/code-lab/${mon}/${x.slug}"`)), 'link bài trước / bài sau');
  bao(/index/.test(robots(than)) && !/noindex/.test(robots(than)), 'robots cho lập chỉ mục', robots(than));
  // Lộ: API công khai trả gợi ý, mã khởi đầu, kiểm mẫu cho trang làm bài; KHÔNG thứ nào được nằm sẵn trong HTML.
  const tho = goi(than.replace(/\\+n/g, ' ').replace(/\\+"/g, '"'));
  const kin = [['gợi ý', e.hintsJson ?? []], ['mã khởi đầu', (e.starterCodeJson ?? []).map((b) => b.code)], ['lỗi hay gặp', (e.mistakesJson ?? []).map((m) => m.cachSua)]];
  const de = goi(JSON.stringify([e.problemHtml, e.problemHtmlVi, e.examplesJson, e.constraints]).replace(/\\+n/g, ' ').replace(/\\+"/g, '"'));
  for (const [ten, ds] of kin) {
    const lo = ds.filter((s) => { const x = goi(String(s ?? '').split('|||')[0]); return x.length >= 40 && !de.includes(x) && tho.includes(x); });
    bao(lo.length === 0, `không lộ ${ten}`, lo[0]?.slice(0, 80));
  }
  bao(!/solutionCodeJson|solutionExplanationHtml|aiExplanationJson|hintsJson|starterCodeJson/.test(than), 'không có trường lời giải, gợi ý, mã khởi đầu trong dữ liệu kèm trang');
  bao(!('solutionCodeJson' in e) && !('solutionExplanationHtml' in e) && !('aiExplanationJson' in e), 'API công khai không trả lời giải cho khách');
}

console.log(`Kiểm ${B}`);
console.log('\nĐịa chỉ không tồn tại');
for (const d of ['/code-lab/python/khong-co-that-123', '/code-lab/mon-khong-co-that', '/code-lab/mon-khong-co-that/bai-khong-co']) {
  const { ma, than } = await lay(d);
  bao(ma === 404, `${d} trả 404`, String(ma)); bao(/noindex/.test(robots(than)), `${d} có noindex`, robots(than));
}
const sai = await lay('/code-lab/python/anagram-checker-using-pointer-arithmetic?ref=/x');
bao(sai.ma === 308 && sai.noi.includes('/code-lab/c/anagram-checker-using-pointer-arithmetic'), 'bài có thật mà sai môn ⇒ 308 về đúng môn', `${sai.ma} ${sai.noi}`);

for (const mon of ['python', 'fer202-practice']) {
  const { ma, than } = await lay(`/code-lab/${mon}`); const t = await api(`tracks/${mon}`);
  const bai = (t?.modules ?? []).flatMap((m) => m.exercises); const thieu = bai.filter((x) => !than.includes(`href="/code-lab/${mon}/${x.slug}"`));
  console.log(`\n/code-lab/${mon} — ${ma}, ${chu(boKhoi(than)).length} ký tự, ${bai.length} bài`);
  bao(ma === 200, 'mã 200'); bao(/<h1[\s>]/.test(than), 'có h1');
  bao(bai.length > 0 && thieu.length === 0, 'có <a href> tới mọi bài', thieu.length ? `thiếu ${thieu.length}, vd ${thieu[0].slug}` : '');
  bao(/<details[^>]*><summary[^>]*>[\s\S]{0,600}?Tất cả đề của môn/.test(than), 'danh sách bài là mục mở được, không phải khối ẩn');
}

await kiemBai('c', 'anagram-checker-using-pointer-arithmetic', 'pointer arithmetic instead of array indexing');
await kiemBai('git', 'navigate-commit-history-and-restore-earlier-project-state');
const sm = (await api('sitemap'))?.exercises ?? [];
for (let i = 0; i < SO && sm.length; i++) { const x = sm[Math.floor(Math.random() * sm.length)]; await kiemBai(x.trackSlug, x.slug); }

for (const d of ['/academy', '/academy/so-do-mon-hoc', '/academy/so-do-mon-hoc?faculty=it&major=se&combo=react-nodejs']) {
  const { ma, than } = await lay(d); const n = new Set([...than.matchAll(/href="\/courses\/([^"/]+)"/g)].map((m) => m[1])).size;
  console.log(`\n${d} — ${ma}, ${chu(boKhoi(than)).length} ký tự, link tới ${n} môn`);
  bao(ma === 200 && /<h1[\s>]/.test(than), 'có h1'); bao(chu(boKhoi(than)).length > 2000, 'có chữ'); bao(n > 300, 'có link tới các môn');
}

console.log('\nChân trang'); const tr = await lay('/courses/docker');
bao(/<footer[\s\S]*<a [^>]*href="\/courses"[\s\S]*<\/footer>/.test(tr.than), 'HTML gốc của trang khoá có chân trang thật với <a href="/courses">');
console.log(hong ? `\n✗ ${hong} điều hỏng` : '\n✓ Đạt hết'); process.exit(hong ? 1 : 0);
