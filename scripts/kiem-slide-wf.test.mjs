import assert from 'node:assert/strict';
import test from 'node:test';
import { checkNarration } from './kiem-loi-giang.mjs';
import chapter from '../content/courses/web-foundations/s15-browser-internals.mjs';

const course=new URL('../content/courses/web-foundations/',import.meta.url);
const files=[1,2,3,4,5].map(i=>'wf-15-'+i+'.mjs');
const plain = s => s.replace(/<[^>]+>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
const source = html => [...html.matchAll(/<pre[^>]*>(.*?)<\/pre>|<div class="out"[^>]*>(.*?)<\/div>|<code[^>]*>(.*?)<\/code>/gs)]
  .map(m=>plain(m[1]??m[2]??m[3])).join('\n');

test('WF 15 · đủ năm bài, chân trang và lời giảng khớp từng ảnh',async()=>{
  const orders=new Set();
  for(const n of [1,2,3,4,5]){
    const key='wf-15-'+n;
    const {deck,slides}=await import('./slides-src/'+key+'.mjs');
    const {default:html}=await import('../content/courses/web-foundations/giang/'+key+'.mjs');
    assert.equal(key,deck.key);
    assert.ok(slides.length>=18 && slides.length<=24);
    const rows=html.split('class="anh-slide"').slice(1);
    assert.equal(rows.length,slides.length);
    const kinds=slides.map(s=>s.kind);
    assert.ok(!orders.has(kinds.join('/')));
    orders.add(kinds.join('/'));
    for(const kind of new Set(kinds))assert.ok(kinds.filter(k=>k===kind).length<=(kind==='cursor'?3:2),key+' '+kind);
    for(const [i,{t,body}] of slides.entries()){
      const label=key+' '+(i+1);
      assert.doesNotMatch(body,/undefined|NaN|\[object|Java Core|Web Security|Pending/,label);
      assert.ok(body.includes('Lesson 15.'+n),label);
      const foot=body.slice(body.lastIndexOf('<rect y="1008"'));
      assert.equal(foot.match(/<text /g).length,4,label);
      assert.doesNotMatch(body,/>Pull request<|<text [^>]*font-size="34"[^>]*>\d+<\/text>/,label);
      for(const part of ['cuongthai.com/courses/web-foundations','Web Programming Foundations','Browser and JavaScript','>'+String(i+1)+'</text>'])assert.ok(foot.includes(part),label);
      assert.ok(rows[i].includes('/WF/v1/'+key+'/'+String(i+1).padStart(3,'0')+'.webp'),label);
      assert.ok(plain(rows[i]).includes(t),label);
      for(const lang of ['en','vi']){
        const paragraph=rows[i].split('class="ml-'+lang+' giang"><p>')[1]?.split('</p>')[0];
        assert.ok(paragraph?.trim(),label);
        const count=paragraph.split(/\s+/).length;
        if(lang==='vi')assert.ok(count<=75,label+' '+count);
      }
    }
  }
});

test('WF 15 · đối chiếu từng dòng mã và kết quả với bài chữ',async()=>{
  for(const n of [1,2,3,4,5]){
    const key='wf-15-'+n;
    const {slides}=await import('./slides-src/'+key+'.mjs');
    const {pages}=await import('./slides-src/_aic-cam/bai/'+key+'.mjs');
    const examples=source(chapter.lessons.find(l=>l.title.startsWith('15.'+n+' ')).content.split('<div class="ml-vi">')[0]);
    let count=0;
    for(const [i,{kind,body}] of slides.entries()){
      if(kind==='measure'){
        for(const raw of pages[i].slice(3,5)){
          assert.ok(examples.includes(raw),key+' '+raw);
          for(const value of raw.split(/\s{2,}(?=heap|DOM nodes|listeners)/))
            assert.ok(plain(body).includes(value.replace(/ +/g,' ')),key+' '+value);
        }
      }
      if(!body.includes('data-sec-code="1"'))continue;
      count++;
      const label=key+' '+(i+1);
      const excerpts=kind==='delta'?pages[i].slice(3,5):[pages[i][4]];
      const groups=[...body.matchAll(/<g data-sec-code="1">(.*?)<\/g>/gs)];
      assert.equal(groups.length,excerpts.length,label);
      let lineCount=0;
      for(const [j,raw] of excerpts.entries()){
        assert.doesNotMatch(raw,/\s+(?:\/\/|#)\s/,label);
        for(const line of raw.split('\n'))assert.ok(examples.replace(/ +/g,' ').includes(line.trim().replace(/ +/g,' ')),label+' '+line);
        const lines=[...groups[j][1].matchAll(/<text [^>]*font-size="(\d+)"[^>]*font-family="Menlo[^>]*>(.*?)<\/text>/gs)];
        lineCount+=lines.length;
        assert.ok(lines.every(m=>Number(m[1])>=30),label);
        const chunks=lines.map(m=>plain(m[2]));
        assert.equal(chunks.join(''),raw.replaceAll('\n',''),label);
        for(let p=1;p<chunks.length;p++){
          const left=chunks[p-1].match(/[\w$]+$/)?.[0],right=chunks[p].match(/^[\w$]+/)?.[0];
          if(left&&right)assert.ok(!raw.includes(left+right),label+' '+left+right);
        }
      }
      assert.ok(lineCount<=9,label);
    }
    assert.ok(count>=4,key);
  }
});

test('WF 15 · Node xác nhận vị trí lỗi, thứ tự next() và cùng thời điểm ở hai múi giờ',async()=>{
  const {execFileSync}=await import('node:child_process');
  const {fileURLToPath}=await import('node:url');
  const root=new URL('../content/courses/web-foundations/_demo/',import.meta.url);
  const run=(file,TZ='Asia/Ho_Chi_Minh')=>execFileSync(process.execPath,[fileURLToPath(new URL(file,root))],{encoding:'utf8',env:{...process.env,TZ}});
  const {pages:errors}=await import('./slides-src/_aic-cam/bai/wf-15-2.mjs');
  const trace=run('15-2/anatomy.js');
  assert.ok(trace.includes(errors[2][4]));
  const {pages:iter}=await import('./slides-src/_aic-cam/bai/wf-15-3.mjs');
  const data=run('15-3/by-hand.js').trim().split('\n');
  assert.deepEqual(data.map(line=>line.match(/done: (true|false)/)[1]),['false','false','true','true']);
  const values=iter.filter(row=>row[0]==='cursor').map(row=>row[7]);
  assert.deepEqual(values,['value x · done false','value y · done false','No next value · done true']);
  assert.ok(data[0].includes("value: 'x'")&&data[1].includes("value: 'y'"));
  const {pages:dates}=await import('./slides-src/_aic-cam/bai/wf-15-5.mjs');
  const zone=dates[4];
  for(const [i,tz] of ['Asia/Ho_Chi_Minh','America/New_York'].entries()){
    const printed=run('_t15/ngay/1-mot-con-so.js',tz);
    assert.ok(printed.includes(dates[3][4]));
    assert.ok(printed.includes(zone[3+i]));
  }
});

test('WF · lời giảng riêng cho từng trang',()=>checkNarration(files,course));
