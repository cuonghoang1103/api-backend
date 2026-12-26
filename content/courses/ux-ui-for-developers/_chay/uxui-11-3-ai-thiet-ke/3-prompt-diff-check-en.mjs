// audit.mjs: node audit.mjs draft.html (no args = demo)
import fs from 'node:fs';
const lum=x=>{
 const h=x.slice(1),n=parseInt(h.length<4?h.replace(/./g,'$&$&'):h,16);
 return[n>>16,n>>8,n].reduce((t,c,i)=>t+[.2126,.7152,.0722][i]*((c=(c&255)/255)<=.04045?c/12.92:((c+.055)/1.055)**2.4),0);
},cr=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05);};
const all=(s,r)=>[...s.matchAll(r)],rx=p=>RegExp(`${p}:\\s*(#[0-9a-f]{3,6}|var\\(--[\\w-]+\\))`,'i'),st=/<style[^>]*>([\s\S]*?)<\/style>/gi;
function audit(s){
 const w=s.replace(/<!--[\s\S]*?-->/g,''),css=all(w,st).map(m=>m[1]).join('\n'),html=w.replace(st,''),
 vars=Object.fromEntries(all(css.match(/:root\s*\{([^}]*)\}/)?.[1]??'',/(--[\w-]+):\s*(#[0-9a-f]{3,6})\b/gi).map(m=>[m[1],m[2]])),
 v=x=>x?.startsWith('var(')?vars[x.slice(4,-1).trim()]:x,b=css.replace(/:root\s*\{[^}]*\}/g,''),e=[];
 if(/___/.test(w))e.push('Unfilled ___ placeholder');
 for(const[,sel,blk]of all(b,/([^{}@]+)\{([^}]+)\}/g)){
  const fg=v(blk.match(rx('(?:^|[;\\s])color'))?.[1]);if(!fg)continue;
  const r=cr(fg,v(blk.match(rx('background(?:-color)?'))?.[1])??vars['--surface']??'#fff');
  if(r<4.5)e.push(`Contrast (${sel.trim()}): ${r.toFixed(2)}:1 under 4.5:1`);
 }
 const hx=b.replace(/[^{}]+(?=\{)/g,'').match(/#[0-9a-f]{3}(?:[0-9a-f]{3})?\b/gi)??[],
 off=all(b,/(?:^|[;{\s])(?:padding|margin|gap)[^:]*:([^;}]+)/g).flatMap(m=>all(m[1],/(\d+)px/g).map(x=>+x[1])).filter(p=>p>2&&p%4),
 d=all(b,/(?:^|[;{\s])(?:min-)?(?:width|height):\s*(\d+)px/g).map(m=>+m[1]),m=Math.min(...d),
 ms=['loading','empty','error'].filter(x=>!RegExp(`\\b${x}\\b`,'i').test(html));
 if(hx.length)e.push(`Raw hex outside :root: ${hx.length}`);
 if(off.length)e.push(`Off 4px scale: ${off.join('px, ')}px`);
 if(/<div\b[^>]*\bonclick=/i.test(html))e.push('Clickable <div> found');
 if(/outline:\s*none/i.test(b)&&!/:focus-visible/.test(b))e.push('Missing :focus-visible');
 if(d.length&&m<24)e.push(`Target ${m}px under 24px (AA)`);
 if(ms.length)e.push(`Missing states: ${ms.join(', ')}`);
 return e;
}
const run=(k,s)=>{const e=audit(s);console.log(`${k} (${e.length} issues):\n`+(e.length?e.map(x=>'  - '+x).join('\n'):'  All clean.'));},f=process.argv[2];
f?run(f,fs.readFileSync(f,'utf8')):(
 run('Before','<style>.c{padding:18px;color:#94a3b8;background:#fff}.b{width:20px;outline:none}</style><div onclick="save()">Save</div>'),
 run('After','<style>:root{--surface:#fff;--ink:#1d2320;--accent:#0f6e56}.c{padding:16px;color:var(--ink)}.b{min-width:44px;min-height:44px}.b:focus-visible{outline:3px solid var(--accent)}</style><section data-states="default loading empty error"><button type="button" class="b">Save</button></section>')
);
