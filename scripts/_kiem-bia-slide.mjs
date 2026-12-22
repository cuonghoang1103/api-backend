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
const doBia=async(s)=>{ await p.setContent(html(s),{waitUntil:'domcontentloaded'}); return p.evaluate(()=>{
 const goc=document.querySelector('.bia,.pg,[class*=bia]')??document.querySelector('.slide'); const V=[]; const w=document.createTreeWalker(goc,NodeFilter.SHOW_TEXT); let n;
 while(n=w.nextNode()){ if(!n.textContent.trim()||/^(STYLE|SCRIPT)$/.test(n.parentElement.tagName)) continue; const cs=getComputedStyle(n.parentElement); if(cs.visibility==='hidden'||+cs.opacity<.3) continue; const r=document.createRange(); r.selectNodeContents(n); const emo=/^\s*\p{Extended_Pictographic}/u.test(n.textContent)&&n.textContent.trim().length<6; for(const q of r.getClientRects()) if(q.width>3&&q.height>3){ const fs=parseFloat(cs.fontSize), cat=emo?0:Math.max(0,(q.height-fs)/2); V.push({k:emo?'hình':'chữ',t:n.textContent.trim().slice(0,50),el:n.parentElement,x:q.left,y:q.top+cat,r:q.right,b:q.bottom-cat}); } }
 for(const e of goc.querySelectorAll('img,svg')){ if(e.closest('svg')!==e&&e.tagName!=='IMG') continue; const q=e.getBoundingClientRect(); if(q.width<20||+getComputedStyle(e).opacity<.3) continue; V.push({k:'hình',t:e.tagName,el:e,x:q.left,y:q.top,r:q.right,b:q.bottom}); }
 const de=[]; for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){ const a=V[i],b=V[j]; if(a.el===b.el||a.el.contains(b.el)&&b.k==='chữ'&&a.k==='chữ'||b.el.contains(a.el)) continue; if(a.k==='hình'&&b.k==='hình') continue; const dx=Math.min(a.r,b.r)-Math.max(a.x,b.x), dy=Math.min(a.b,b.b)-Math.max(a.y,b.y); if(dx>4&&dy>4) de.push(`${a.k}«${a.t}» × ${b.k}«${b.t}» ${Math.round(dx)}×${Math.round(dy)}`); }
 const ra=V.filter(v=>v.r>1282||v.b>722||v.x<-2||v.y<-2).map(v=>v.t); return {de,ra,co:V.length}; }); };
// tự kiểm bộ đo
const g=(top)=>({t:'',body:`<div class="bia" style="position:fixed;inset:0;background:#fff;z-index:9"><h1 style="position:absolute;top:100px;left:0">${'chữ dài '.repeat(20)}</h1><div style="position:absolute;right:50px;top:${top}px;font-size:150px">🔐</div></div>`});
const a=await doBia(g(60)), b=await doBia(g(400)); if(!a.de.length||b.de.length) throw new Error('bộ đo hỏng '+JSON.stringify([a,b]));
const ra=[]; for(const s of B){ const r=await doBia(s); if(r.de.length||r.ra.length){ ra.push({f:s.f,...r}); console.log(s.f,r.de.slice(0,2).join(' ; '),r.ra.length?`· ngoài khung: ${r.ra[0]}`:''); } }
await br.close(); if(val('--ra')) fs.writeFileSync(val('--ra'),JSON.stringify(ra,null,1));
console.log(`${B.length} bìa · ${ra.length} nghi có chữ bị đè`);
