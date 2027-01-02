// cd frontend && node scripts/ptl-xem.mjs — tạo một HTML độc lập, không cần máy chủ.
import {rollup} from 'rollup'
import ts from 'typescript'
import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
const read=file=>readFileSync(file,'utf8')
const main=resolve('scripts/ptl-xem.tsx')
const bundle=await rollup({input:main,external:['react','lucide-react'],plugins:[{
  name:'preview',
  resolveId(id,from){
    if(['./chung','./usePhut','next/link','@tanstack/react-query','next/navigation','@/store/hoiCuongMiniStore'].includes(id))return main
    if(id==='three')return resolve('node_modules/three/build/three.module.js')
    if(id.startsWith('three/addons/'))return resolve('node_modules/three/examples/jsm/'+id.slice(13))
    if(id.startsWith('.')){
      const base=resolve(dirname(from),id)
      return [base,base+'.tsx',base+'.ts'].find(existsSync)
    }
  },
  transform(code,fileName){
    if(fileName.endsWith('.ts')||fileName.endsWith('.tsx'))return ts.transpileModule(code,{fileName,compilerOptions:{
      jsx:ts.JsxEmit.React,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2021
    }}).outputText
    if(fileName.endsWith('/ho-so.mjs'))return code.replace("'/mascots/3d/cuongmini.glb'",'window.model')
  }
}],onwarn(w,warn){if(w.code!=='CIRCULAR_DEPENDENCY')warn(w)}})
const {output:[{code}]}=await bundle.generate({format:'iife',name:'Mau',exports:'named',inlineDynamicImports:true,globals:{react:'React','lucide-react':'LucideReact'}})
const vendor=['react/umd/react.production.min.js','react-dom/umd/react-dom.production.min.js','lucide-react/dist/umd/lucide-react.min.js']
const src=vendor.map(f=>read('node_modules/'+f)).join(';\nwindow.react=window.React;\n')
const base64=file=>readFileSync('public/mascots/3d/'+file).toString('base64')
const assets=`window.model=URL.createObjectURL(new Blob([Uint8Array.from(atob('${base64('cuongmini.glb')}'),x=>x.charCodeAt(0))],{type:'model/gltf-binary'}))
const images=${JSON.stringify(Object.fromEntries(['THUONG','TAP_TRUNG','KHOE','NGU','MET'].map(k=>[k,'data:image/webp;base64,'+base64('cuongmini-'+k+'.webp')])))};`
const css=read('src/app/ui-v2.css')+read('src/components/phatTrien/trang.module.css').replaceAll(':global(html.theme-dark)','html.theme-dark')
const local=code.replace(/\/images\/bots\/(claude-mini|codex-x)\.svg/g,url=>'data:image/svg+xml;base64,'+readFileSync('public'+url).toString('base64'))
const frame=`<!doctype html><html class="theme-dark"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>
.big .page :is(.slot,.slot time,.slot span,.slot small){font-size:20.8px}body{margin:0;background:#131419;--app-nav-h:0px;color-scheme:dark}button{font:inherit}svg{display:block}a{color:inherit}
${css}</style><div id="app"></div><script>${src}\n${assets}\n${local.replaceAll('`/mascots/3d/${n.than}-${n.trangThai === \'VUA_VE\' ? \'THUONG\' : n.trangThai}.webp`','images[n.trangThai]')}</script></html>`
const times=['08:30','12:20','13:30','15:15','20:00','23:20','01:00']
const html=`<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>CuongMini · Một ngày cùng bạn</title><style>
*{box-sizing:border-box}body{margin:0;background:#09090f;color:#ecebf7;font:15px system-ui;display:flex;flex-direction:column;height:100dvh}
header,nav{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:center}header{padding:8px 12px;border-bottom:1px solid #302d40}
select{background:#393250;color:white;min-height:44px;border:0;border-radius:8px}button{font:inherit;background:none;border:none;color:#cdc8e6;padding:0 12px;border-radius:10px;min-height:44px;min-width:44px;cursor:pointer}
button:hover,button[aria-pressed=true]{background:#393250;color:white}button[aria-pressed=true]{box-shadow:inset 0 -2px #ab98ff}
iframe{width:100%;flex:1;border:0;display:block;margin:auto;min-height:0}iframe.phone{width:min(390px,100%)}@media(max-width:650px){nav{flex-wrap:nowrap;overflow:auto;justify-content:start;width:100%}button{flex:none}}
</style><header><nav>${Object.entries({...Object.fromEntries(times.map(x=>[x,x])),one:'Xong một việc',all:'Xong hết',news:'Tin Claude',week:'Tuần mới',write:'Viết ghi chú',short:'Việc ngắn',book:'Sổ · 5 ghi chú',review:'Ôn lại',answer:'Mở đáp án'}).map(([id,v])=>'<button data-id="'+id+'">'+v+'</button>').join('')}</nav>
<button id="phone">Điện thoại</button><select aria-label="Khổ rộng" id="width"><option>390</option><option>360</option><option>320</option></select><button id="zoom">130%</button><button id="lang">EN</button><button id="hide">Ẩn thanh · Esc</button></header>
<iframe title="Dashboard"></iframe><script>
const f=document.querySelector('iframe'),head=document.querySelector('header')
const [phone,lang,hide]=['phone','lang','hide'].map(id=>document.getElementById(id))
let id='08:30',en=false
function pick(k){id=k;for(const b of document.querySelectorAll('[data-id]'))b.setAttribute('aria-pressed',b.dataset.id===k);f.contentWindow.postMessage({id,en},'*')}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>pick(b.dataset.id))
const widthSelect=document.getElementById('width'),zoom=document.getElementById('zoom')
function resize(small){phone.setAttribute('aria-pressed',small);f.style.width=small?'min('+widthSelect.value+'px,100%)':'100%'}
widthSelect.onchange=()=>resize(true)
phone.onclick=()=>resize(phone.getAttribute('aria-pressed')!=='true')
zoom.onclick=()=>{const big=zoom.getAttribute('aria-pressed')!=='true';zoom.setAttribute('aria-pressed',big);f.contentDocument.documentElement.classList.toggle('big',big)}
lang.onclick=()=>{en=!en;lang.textContent=en?'VI':'EN';pick(id)}
const toggle=()=>head.style.display=head.style.display==='none'?'':'none'
hide.onclick=toggle
function keys(e){if(e.key==='Escape'&&!f.contentDocument.querySelector('dialog[open]'))toggle()}
onkeydown=keys
f.onload=()=>{f.contentWindow.onkeydown=keys;pick(id)}
f.srcdoc=${JSON.stringify(frame).replaceAll('<','\\u003c')}
</script></html>`
mkdirSync('.next-ptl',{recursive:true})
writeFileSync('.next-ptl/ptl-nhom-ban.html',html)
console.log('frontend/.next-ptl/ptl-nhom-ban.html',html.length)
