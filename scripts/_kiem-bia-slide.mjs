/**
 * _kiem-bia-slide.mjs — trang BÌA có chữ bị biểu tượng (hoặc chữ khác) đè không? Các bộ đo sẵn có đều bỏ qua bìa.
 * Hai bước, vì nguồn deck cần cả kho còn trình duyệt thì chạy ở máy nhà:
 *
 *   node scripts/_kiem-bia-slide.mjs --xuat bia.json              # nạp mọi deck, không mở trình duyệt
 *   node scripts/_kiem-bia-slide.mjs --do bia.json [--ra ra.json] # máy nào có playwright (nice -n 10)
 *
 * Emoji của Linux rộng hơn của macOS vài chục px ⇒ danh sách ra là NGHI NGỜ, phải mở ảnh thật để chốt.
 * Kết quả đợt 23/12/2026: docs/bia-de-chu-2312.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { doBia } from './_do-bia.mjs';

const val = (f) => { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : undefined; };

if (val('--xuat')) {
  const src = fs.readFileSync('scripts/_render-slides.mjs', 'utf8').match(/\nconst CSS = `([\s\S]*?)\n`;/);
  if (!src) throw new Error('không tách được khối CSS của _render-slides.mjs');
  const css = src[1].replace(/\$\{W\}/g, 1280).replace(/\$\{H\}/g, 720);
  const D = path.resolve('scripts/slides-src'); const bia = [];
  for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.mjs') && !x.startsWith('_')).sort()) {
    const m = await import(pathToFileURL(path.join(D, f)).href).catch(() => null);
    const s = m?.slides?.[0]; if (!s) continue;
    bia.push({ f, kind: s.kind, t: s.t ?? '', sub: s.sub ?? '', body: s.body ?? '', code: m.deck?.code ?? '', title: m.deck?.title ?? '' });
  }
  fs.writeFileSync(val('--xuat'), JSON.stringify({ css, bia })); console.log(`✓ ${bia.length} bìa → ${val('--xuat')}`);
  process.exit(0);
}
if (!val('--do')) { console.error('cần --xuat <tệp> hoặc --do <tệp>'); process.exit(1); }

const { chromium } = await import('playwright');
const { css: CSS, bia: B } = JSON.parse(fs.readFileSync(val('--do'), 'utf8'));
const br=await chromium.launch(); const p=await br.newPage({viewport:{width:1280,height:720}});
const html=(s)=>`<!doctype html><meta charset="utf-8"><style>${CSS}</style><div class="slide ${s.kind==='cover'?'cover':''}"><div class="bar"></div>${s.kind==='cover'?'':`<div class="hd"><span>${s.code} · ${s.title}</span><span>1 / 9</span></div>`}<h1>${s.t}</h1>${s.sub?`<p class="sub">${s.sub}</p>`:''}<div class="bd">${s.body}</div></div>`;
const do1=async(s)=>{ await p.setContent(html(s),{waitUntil:'domcontentloaded'}); return p.evaluate(doBia); };
// tự kiểm bộ đo
const g=(top)=>({t:'',body:`<div class="bia" style="position:fixed;inset:0;background:#fff;z-index:9"><h1 style="position:absolute;top:100px;left:0">${'chữ dài '.repeat(20)}</h1><div style="position:absolute;right:50px;top:${top}px;font-size:150px">🔐</div></div>`});
const a=await do1(g(60)), b=await do1(g(400)); if(!a.de.length||b.de.length) throw new Error('bộ đo hỏng '+JSON.stringify([a,b]));
const ra=[]; for(const s of B){ const r=await do1(s); if(r.de.length||r.ra.length){ ra.push({f:s.f,...r}); console.log(s.f,r.de.slice(0,2).join(' ; '),r.ra.length?`· ngoài khung: ${r.ra[0]}`:''); } }
await br.close(); if(val('--ra')) fs.writeFileSync(val('--ra'),JSON.stringify(ra,null,1));
console.log(`${B.length} bìa · ${ra.length} nghi có chữ bị đè`);
