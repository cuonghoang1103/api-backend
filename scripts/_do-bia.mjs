/**
 * _do-bia.mjs — hàm chạy TRONG trang (page.evaluate(doBia)): chữ trên bìa có bị biểu tượng, hình hoặc chữ khác đè không, có lọt ra
 * ngoài khung 1280×720 không. Dùng ở _render-slides.mjs (báo đỏ lúc dựng) và _kiem-bia-slide.mjs (quét cả kho).
 * Trả { de: ['chữ«…» × hình«…» rộng×cao'], ra: ['chữ lọt khung'], co: số vùng đo được }.
 */
export const doBia = ()=>{
 const goc=document.querySelector('.bia,.pg,[class*=bia]')??document.querySelector('.slide'); const V=[]; const w=document.createTreeWalker(goc,NodeFilter.SHOW_TEXT); let n;
 while(n=w.nextNode()){ if(!n.textContent.trim()||/^(STYLE|SCRIPT)$/.test(n.parentElement.tagName)) continue; const cs=getComputedStyle(n.parentElement); if(cs.visibility==='hidden'||+cs.opacity<.3) continue; const r=document.createRange(); r.selectNodeContents(n); const emo=/^\s*\p{Extended_Pictographic}/u.test(n.textContent)&&n.textContent.trim().length<6; for(const q of r.getClientRects()) if(q.width>3&&q.height>3){ const fs=parseFloat(cs.fontSize), cat=emo?0:Math.max(0,(q.height-fs)/2); V.push({k:emo?'hình':'chữ',t:n.textContent.trim().slice(0,50),el:n.parentElement,x:q.left,y:q.top+cat,r:q.right,b:q.bottom-cat}); } }
 for(const e of goc.querySelectorAll('img,svg')){ if(e.closest('svg')!==e&&e.tagName!=='IMG') continue; const q=e.getBoundingClientRect(); if(q.width<20||+getComputedStyle(e).opacity<.3) continue; V.push({k:'hình',t:e.tagName,el:e,x:q.left,y:q.top,r:q.right,b:q.bottom}); }
 const de=[]; for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){ const a=V[i],b=V[j]; if(a.el===b.el||a.el.contains(b.el)&&b.k==='chữ'&&a.k==='chữ'||b.el.contains(a.el)) continue; if(a.k==='hình'&&b.k==='hình') continue; const dx=Math.min(a.r,b.r)-Math.max(a.x,b.x), dy=Math.min(a.b,b.b)-Math.max(a.y,b.y); if(dx>4&&dy>4) de.push(`${a.k}«${a.t}» × ${b.k}«${b.t}» ${Math.round(dx)}×${Math.round(dy)}`); }
 const ra=V.filter(v=>v.r>1282||v.b>722||v.x<-2||v.y<-2).map(v=>v.t); return {de,ra,co:V.length}; };
