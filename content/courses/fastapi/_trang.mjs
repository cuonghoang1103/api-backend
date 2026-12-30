#!/usr/bin/env node
/** Đưa HTML của các bài đã soạn cho _trang.py làm theo. --goi <thư mục tra-don đã uv sync> [--vi] [--bai 1.6 | --bai 5: cả chương] [--quen show.py: giả vờ trang không hiện tệp đó, để thử chính bộ kiểm này] */
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { BAI, KHOI } from './_chung.mjs'; import khoa from '../fastapi.mjs';
const a = process.argv.slice(2); const lay = (t) => (a.includes(t) ? a[a.indexOf(t) + 1] : null);
const bai = khoa.course && khoa.sections.flatMap((s) => s.lessons).filter((l) => BAI.some((b) => b.slug === l.slug && (!lay('--bai') || (String(b.so) === lay('--bai') || String(b.so).startsWith(`${lay('--bai')}.`)))));
const vao = bai.map((l) => ({ slug: l.slug, html: l.content.match(a.includes('--vi') ? /<div class="ml-vi">([\s\S]*)<\/div>/ : /<div class="ml-en">([\s\S]*)<\/div>\n<div class="ml-vi">/)[1].replace(lay('--quen') ? new RegExp(`<p><code>${lay('--quen')}</code></p>\\s*<pre>[\\s\\S]*?</pre>`, 'g') : /$^/, '') }));
/** Khối đo giờ hay ngẫu nhiên: số mỗi máy mỗi khác, nên chỉ so phần chữ. */
const doGio = [...new Set(KHOI.filter((k) => k.motLan).flatMap((k) => k.lenh))].map((l) => l.replace(/ ⟨\d+⟩$/, ''));
const r = spawnSync(`${lay('--goi')}/.venv/bin/python`, [fileURLToPath(new URL('_trang.py', import.meta.url)), lay('--goi')], { input: JSON.stringify({ bai: vao, doGio }), encoding: 'utf8', maxBuffer: 1 << 28 });
process.stdout.write(r.stdout + r.stderr); process.exit(r.status ?? 1);
