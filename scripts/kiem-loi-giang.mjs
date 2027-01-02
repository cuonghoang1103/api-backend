import assert from 'node:assert/strict';

const plain = s => s.replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&lt;','<')
  .replaceAll('&gt;','>').replaceAll('&quot;','"').replace(/\s+/g,' ').trim();
const words = s => s.toLowerCase().match(/[\p{L}\p{N}_$]+/gu) ?? [];

// Compare contiguous words, ignoring punctuation and markup, across SVG text runs.
function commonRun(a,b) {
  let max=0,prev=new Array(b.length+1).fill(0);
  for(const word of a){
    const next=[0];
    for(let j=0;j<b.length;j++){
      next.push(word===b[j]?prev[j]+1:0);
      max=Math.max(max,next[j+1]);
    }
    prev=next;
  }
  return max;
}

export async function checkNarration(files,course) {
  const seen=new Map();
  for(const file of files){
    const {slides}=await import('./slides-src/'+file);
    const {default:html}=await import(new URL('giang/'+file,course));
    const rows=html.split('class="anh-slide"').slice(1);
    assert.equal(rows.length,slides.length,file);
    const chapter=file.split('-').slice(0,2).join('-');
    for(const [i,{body,t}] of slides.entries()){
      const id=file+' '+(i+1);
      // Exclude the logo, lesson identifier and footer from the word budget.
      const visible=[...body.matchAll(/<text\b([^>]*)>(.*?)<\/text>/gs)]
        .filter(([,attributes])=> {
          const y=Number(attributes.match(/\by="([\d.]+)"/)?.[1]);
          return y>65 && y<1008;
        })
        .map(([, ,value])=>plain(value)).filter(value=>!value.includes(' · Lesson ')).join(' ');
      for(const lang of ['en','vi']){
        const text=plain(rows[i].split('class="ml-'+lang+' giang">')[1]?.split('</div>')[0]??'');
        assert.ok(text,id+' thiếu lời giảng '+lang);
        const sentences=text.split(/(?<=[.!?])\s+/);
        assert.ok(sentences.length>=2&&sentences.length<=5,id+' '+lang+' '+sentences.length);
        if(lang==='vi')assert.ok(text.split(/\s+/).length<=75,id+' VI quá dài');
        for(const sentence of sentences){
          if(sentence.split(/\s+/).length<6)continue;
          const key=chapter+' '+lang+' '+words(sentence).join(' ');
          assert.ok(!seen.has(key),id+' trùng '+seen.get(key)+' '+sentence);
          seen.set(key,id);
        }
        if(lang==='en'){
          const speech=words(text),title=words(plain(t));
          assert.notDeepEqual(speech.slice(0,title.length),title,id+' chép tiêu đề');
          const source=words(visible);
          assert.ok(source.length>=title.length,id+' thiếu chữ trên ảnh');
          assert.ok(commonRun(speech,source)*2<=source.length,id+' chép chữ trên ảnh');
        }
      }
    }
  }
}
