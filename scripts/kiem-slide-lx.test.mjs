import assert from 'node:assert/strict';
import test from 'node:test';
import { checkNarration } from './kiem-loi-giang.mjs';
import appendix from '../content/courses/linux-bash/s17-phu-luc.mjs';
import windows from '../content/courses/linux-bash/s20-lam-chu-windows.mjs';

const chapters = [[17,appendix,3],[20,windows,6]];
const plain = s => s.replace(/<[^>]+>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
const source = html => [...html.matchAll(/<pre[^>]*>(.*?)<\/pre>|<div class="out"[^>]*>(.*?)<\/div>|<code[^>]*>(.*?)<\/code>/gs)]
  .map(m=>plain(m[1]??m[2]??m[3])).join('\n');

const course=new URL('../content/courses/linux-bash/',import.meta.url);
const files=chapters.flatMap(([ch,,n])=>Array.from({length:n},(_,i)=>'lx-'+ch+'-'+(i+1)+'.mjs'));
for(const [ch,chapter,count] of chapters){
  for(let n=1;n<=count;n++){
    const key='lx-'+ch+'-'+n;
    test(key+' · đối chiếu bài chữ, một bộ ảnh EN và lời giảng',async()=>{
      const module=await import('./slides-src/'+key+'.mjs');
      const {deck,slides}=module;
      const {pages}=await import('./slides-src/_aic-cam/bai/'+key+'.mjs');
      const {default:html}=await import('../content/courses/linux-bash/giang/'+key+'.mjs');
      const examples=source(chapter.lessons[n-1].content);
      assert.equal(deck.key,key);
      assert.ok(!('slidesVi' in module));
      assert.doesNotMatch(html,/-vi\/\d+\.webp/);
      assert.ok(slides.length>=18&&slides.length<=24);
      const rows=html.split('class="anh-slide"').slice(1);
      assert.equal(rows.length,slides.length);
      const title=ch===17?'Appendix':'Windows command line';
      let code=0;
      for(const [i,{body,t,kind}] of slides.entries()){
        const label=key+' '+(i+1);
        assert.doesNotMatch(body,/undefined|NaN|\[object|Web Security|Java Core|Pending|cuong@/i,label);
        const foot=body.slice(body.lastIndexOf('<rect y="1008"'));
        assert.equal(foot.match(/<text /g).length,4,label);
        assert.doesNotMatch(body,/>Pull request<|<text [^>]*font-size="34"[^>]*>\d+<\/text>/,label);
        assert.ok(foot.includes('cuongthai.com/courses/linux-bash'),label);
        assert.ok(plain(foot).includes('Linux & Bash'),label);
        const text=[...foot.matchAll(/<text [^>]*>(.*?)<\/text>/gs)].map(m=>plain(m[1])).join(' ');
        assert.ok(text.includes(title),label+' '+text);
        assert.ok(foot.includes('>'+(i+1)+'</text>'),label);
        assert.ok(body.includes('Lesson '+ch+'.'+n),label);
        const row=rows[i];
        assert.ok(row.includes('/LX/v1/'+key+'/'+String(i+1).padStart(3,'0')+'.webp'),label);
        assert.ok(plain(row).includes(t),label);
        if(!body.includes('data-sec-code="1"'))continue;
        code++;
        const excerpts=kind==='delta'?pages[i].slice(3,5):[pages[i][4]];
        const groups=[...body.matchAll(/<g data-sec-code="1">(.*?)<\/g>/gs)];
        assert.equal(groups.length,excerpts.length,label);
        let count=0;
        for(const [j,raw] of excerpts.entries()){
          assert.doesNotMatch(raw,/\s+(?:\/\/|#)\s/,label);
          for(const line of raw.split('\n'))assert.ok(examples.replace(/ +/g,' ').includes(line.trim().replace(/ +/g,' ')),label+' '+line);
          const lines=[...groups[j][1].matchAll(/<text [^>]*font-size="(\d+)"[^>]*font-family="Menlo[^>]*>(.*?)<\/text>/gs)];
          count+=lines.length;
          assert.ok(lines.every(m=>Number(m[1])>=30),label);
          const chunks=lines.map(m=>plain(m[2]));
          assert.equal(chunks.join(''),raw.replaceAll('\n',''),label);
          for(let p=1;p<chunks.length;p++){
            const left=chunks[p-1].match(/[\w$]+$/)?.[0],right=chunks[p].match(/^[\w$]+/)?.[0];
            if(left&&right)assert.ok(!raw.includes(left+right),label+' '+left+right);
          }
        }
        assert.ok(count<=9,label);
      }
      assert.ok(code>=4,key);
    });
  }
}

test('LX · thứ tự bố cục riêng từng bài và câu hỏi có lời giải kế tiếp', async()=>{
  const orders=new Set();
  for(const [chapter,,count] of chapters){
    for(let n=1;n<=count;n++){
      const key='lx-'+chapter+'-'+n;
      const {slides}=await import('./slides-src/'+key+'.mjs');
      const kinds=slides.map(s=>s.kind);
      for(const kind of new Set(kinds))assert.ok(kinds.filter(k=>k===kind).length<=2,key+' '+kind);
      assert.ok(!orders.has(kinds.join('/')),key);
      orders.add(kinds.join('/'));
      const quiz=kinds.indexOf('quiz');
      assert.ok(quiz>0 && ['verdict','patch','response'].includes(kinds[quiz+1]),key);
      assert.ok(!kinds.includes('interview'),key);
    }
  }
});

test('LX · lời giảng riêng cho từng trang',()=>checkNarration(files,course));
