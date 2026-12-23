// Quét + sửa hai loại lỗi máy trong chuỗi quiz mọi khoá: số kiểu Việt ở phần EN (chỉ các khoá đã đọc tay, xem SO) và mã HTML hiện nguyên
// (trình làm quiz in chữ thuần, chỉ hiểu dấu `). Quét: node scripts/quiz-viet-lai/loi-may.mjs ; ghi vào nguồn: thêm chữ ghi. Kho sạch ⇒ TỔNG câu 0.
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';import * as acorn from 'acorn';
const W=path.resolve(import.meta.dirname,'../..')+'/';const GHI=process.argv[2]==='ghi';
const SO=new Set(['courses/tailwind-css','courses/socket-io']);const DINHDANG=new Set(['courses/du-an-mot-minh-5-vai','courses/operating-systems-for-developers','courses/tailwind-css','academy/OSG202']);
const BO=new Set();
const giu=(s)=>/HTML-encodes every string in req\.body|turning "'" into|L&#7853;p/.test(s)||/&(#39|lt);.{0,40}(entity|entities|thực thể)|(entity|entities|thực thể).{0,60}&(#39|lt|amp);/.test(s);
const TT={lt:'<',gt:'>',amp:'&',quot:'"',apos:"'",nbsp:'\u00a0'};
const giai=(s)=>s.replace(/&(?:(lt|gt|amp|quot|apos|nbsp)|#(\d+)|#x([0-9a-fA-F]+));/g,(m,a,d,h)=>a?TT[a]:String.fromCodePoint(d?+d:parseInt(h,16)));
const NUM=/(?<![\w.,/:$#\[-])\d+(?:[.,]\d+)+(?![\w]*[.,]\d)/g;
function so(s){if(!s.includes('|||'))return s;const i=s.indexOf('|||');const e=s.slice(0,i),v=s.slice(i);const vs=new Set(v.match(NUM)||[]);
 return e.replace(NUM,t=>{if(!vs.has(t))return t;if(!(/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)||/^\d+,\d+$/.test(t)))return t;return t.replace(/[.,]/g,c=>c==='.'?',':'.')})+v}
export function T(s,k){let r=s;
 if(SO.has(k))r=so(r);
 if(giu(r))return r;
 if(/<code>/.test(r)&&/<\/code>/.test(r))r=r.replace(/<code>([\s\S]*?)<\/code>/g,(m,x)=>{const y=giai(x);return y.includes('`')?'`` '+y+' ``':'`'+y+'`'});
 if(DINHDANG.has(k))r=r.replace(/<sub>([^<]*)<\/sub>/g,'_$1').replace(/<\/?(strong|em|b)>/g,'');
 r=giai(r);
 // backtick lồng: `throw new Error(`…`)` viết bằng &#96;
 if(s.includes('&#96;throw new Error(&#96;'))r=r.replace(/`(throw new Error\(`[^`]*`\))`/g,'`` $1 ``');
 return r}
const laCau=(x)=>x&&typeof x==='object'&&typeof x.question==='string'&&Array.isArray(x.options)&&x.options.length>1;
export function chuoiQuiz(m){const ds=[];const thay=new Set();const di=(x)=>{if(!x||typeof x!=='object'||thay.has(x))return;thay.add(x);if(laCau(x))ds.push(x);for(const k in x)di(x[k])};di({...m});return ds}
const tinh=(n)=>!n?null:n.type==='Literal'&&typeof n.value==='string'?n.value:n.type==='TemplateLiteral'&&!n.expressions.length?n.quasis[0].value.cooked:null;
function duyet(n,f){if(!n||typeof n.type!=='string')return;f(n);for(const k in n){if(k==='type')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>duyet(x,f));else if(v&&typeof v.type==='string')duyet(v,f)}}
const viet=(s,nh)=>{let t=s.replace(/\\/g,'\\\\').replace(/\r/g,'\\r').replace(/\n/g,nh==='`'?'\n':'\\n');t=nh==='`'?t.replace(/`/g,'\\`').replace(/\$\{/g,'\\${'):t.replaceAll(nh,'\\'+nh);return nh+t+nh};
function cay(k){const thay=new Map();const h=[W+'content/'+k+'.mjs'];while(h.length){const t=h.pop();if(thay.has(t)||!fs.existsSync(t)||!t.endsWith('.mjs'))continue;const chu=fs.readFileSync(t,'utf8');const ast=acorn.parse(chu,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true});const lit=[];duyet(ast,n=>{if(/^(Import|Export(Named|All))Declaration$/.test(n.type)&&typeof n.source?.value==='string'&&n.source.value.startsWith('.'))h.push(path.resolve(path.dirname(t),n.source.value));const v=tinh(n);if(v!=null&&v.length)lit.push({n,v})});thay.set(t,{chu,lit})}return thay}
if(path.resolve(process.argv[1]||'')===import.meta.filename){
const DS=['courses','academy'].flatMap(a=>fs.readdirSync(W+'content/'+a).filter(f=>f.endsWith('.mjs')).map(f=>a+'/'+f.slice(0,-4))).filter(k=>!BO.has(k));
const nhat=[];const tepSua=new Set();let tongCau=0,tongChuoi=0;
for(const k of DS){
 const m=await import(pathToFileURL(W+'content/'+k+'.mjs').href);const caus=chuoiQuiz(m);const can=new Map();let nc=0;
 for(const c of caus){let co=false;for(const s of [c.question,...c.options,c.explanation??'']){if(typeof s!=='string')continue;const t=T(s,k);if(t!==s){can.set(s,t);co=true}}if(co)nc++}
 if(!can.size)continue;
 const truoc=JSON.stringify(m);
 // chuỗi đích cần thay: nguyên chuỗi, hoặc từng nửa EN / VI khi nguồn viết q('en','vi')
 const thay=new Map(can);for(const [s,t] of can){const i=s.indexOf('|||');if(i<0)continue;const j=t.indexOf('|||');const e=s.slice(0,i),v=s.slice(i+3);if(e!==t.slice(0,j))thay.set(e,t.slice(0,j));if(v!==t.slice(j+3))thay.set(v,t.slice(j+3))}
 const C=cay(k);const ghi=new Map();let ch=0;const trung=new Set();
 for(const [tep,{chu,lit}] of C){const doan=lit.filter(l=>thay.has(l.v));if(!doan.length)continue;ch+=doan.length;doan.forEach(d=>trung.add(d.v));let r=chu;for(const d of [...doan].sort((a,b)=>b.n.start-a.n.start))r=r.slice(0,d.n.start)+viet(thay.get(d.v),chu[d.n.start])+r.slice(d.n.end);ghi.set(tep,r)}
 tongCau+=nc;tongChuoi+=can.size;
 for(const [s,t] of can)nhat.push({k,s,t});
 if(!GHI){console.log(k,'| câu',nc,'| chuỗi',can.size,'| chỗ nguồn',ch,'|',[...ghi.keys()].map(t=>t.replace(W+'content/','')).join(' '));continue}
 const cu=new Map([...ghi.keys()].map(t=>[t,C.get(t).chu]));for(const [t,r] of ghi)fs.writeFileSync(t,r);
 ghi.forEach((_,t)=>tepSua.add(t));
}
if(process.env.NHAT)fs.writeFileSync(process.env.NHAT,JSON.stringify(nhat,null,1));console.log('TỔNG câu',tongCau,'chuỗi',tongChuoi,'tệp',tepSua.size);
}
