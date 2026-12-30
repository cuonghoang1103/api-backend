#!/usr/bin/env node
/** Đưa HTML của các bài đã soạn cho _trang.py làm theo ĐÚNG như người học: một thư mục dự án duy nhất, bài này nối bài kia.
 *  AGT_BO=<thư mục có data/> node _trang.mjs --py <python của môi trường> [--vi] [--tu 4 (bắt đầu so từ chương 4; các chương trước chỉ gõ tệp)] [--quen loop.py: giả vờ trang không hiện tệp đó, để thử chính bộ kiểm này] [--xa: chạy cả khối cần linux-nha] */
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { BAI, KHOI } from './_chung.mjs'; import khoa from '../ai-agents.mjs'; import { GIANG } from './giang/index.mjs';
const a = process.argv.slice(2); const lay = (t) => (a.includes(t) ? a[a.indexOf(t) + 1] : null); const n = a.includes('--vi') ? 1 : 0;
const chon = (s) => String(s).replace(/⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧/g, (_, en, vi) => (n ? vi : en));
const bai = khoa.sections.flatMap((s) => s.lessons).filter((l) => BAI.some((b) => b.slug === l.slug)).map((l) => {
  const [, en, vi] = l.content.slice((GIANG[l.slug] ?? '').length).match(/<div class="ml-en">([\s\S]*)<\/div>\n<div class="ml-vi">([\s\S]*)<\/div>/);
  return { slug: l.slug, so: l.slug.match(/^agt-(\d+-\d+)-/)[1], html: (n ? vi : en).replace(lay('--quen') ? new RegExp(`<p><code>${lay('--quen')}</code></p>\\s*<pre>[\\s\\S]*?</pre>`, 'g') : /$^/, '') };
});
const khoi = KHOI.map((k) => ({ ...k, lenh: k.lenh.map(chon), ra: k.ra[n], go: k.go && chon(k.go), tep: Object.fromEntries(Object.entries(k.tep).map(([t, s]) => [t, chon(s)])) }));
const r = spawnSync(lay('--py'), [fileURLToPath(new URL('_trang.py', import.meta.url)), String(lay('--tu') ?? 0), a.includes('--xa') ? 'xa' : ''], { input: JSON.stringify({ bai, khoi }), encoding: 'utf8', maxBuffer: 1 << 28 });
process.stdout.write(r.stdout + r.stderr); process.exit(r.status ?? 1);
