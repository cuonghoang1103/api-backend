// Lời giải viết tay: nguon/loi-giai/<slug>.txt, mỗi đề một khối "=== <số thứ tự>" gồm [vi] và [en].
// Cú pháp: đoạn cách nhau dòng trống, "- " là gạch đầu dòng, **đậm**, `mã`, khối ``` và
// dòng [code] (chèn lại đúng đoạn mã đáp án mà bộ dựng đã trích).
import {readFileSync, existsSync} from 'node:fs';

const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const inline = s => s.split(/(`[^`]+`)/).map((part,i) => i % 2
  ? '<code>'+esc(part.slice(1,-1))+'</code>'
  : esc(part).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')).join('');

function toHtml(text, excerpt, where) {
  const out = [];
  const lines = text.trim().split('\n');
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line === '[code]') {
      if (!excerpt) throw Error('Không có đoạn mã để chèn: '+where);
      out.push(excerpt); i++; continue;
    }
    if (line.startsWith('```')) {
      const end = lines.indexOf('```', i+1);
      if (end < 0) throw Error('Khối mã chưa đóng: '+where);
      out.push('<pre><code>'+esc(lines.slice(i+1,end).join('\n'))+'</code></pre>'); i = end+1; continue;
    }
    if (line.startsWith('- ')) {
      const items = [];
      while (lines[i]?.startsWith('- ')) items.push('<li>'+inline(lines[i++].slice(2))+'</li>');
      out.push('<ul>'+items.join('')+'</ul>'); continue;
    }
    const para = [];
    while (lines[i]?.trim() && !/^(- |```|\[code\]$)/.test(lines[i])) para.push(lines[i++]);
    out.push('<p>'+inline(para.join(' '))+'</p>');
  }
  return out.join('');
}

export function thayLoiGiai(de, slug) {
  const file = new URL('./loi-giai/'+slug+'.txt', import.meta.url);
  if (!existsSync(file)) return;
  const blocks = readFileSync(file,'utf8').split(/^=== /m).slice(1);
  const seen = new Set();
  for (const block of blocks) {
    const m = block.match(/^(\d+)\n\[vi\]\n([\s\S]*?)\n\[en\]\n([\s\S]*)$/);
    if (!m) throw Error('Sai khuôn lời giải: '+slug+' '+block.slice(0,20));
    const index = Number(m[1])-1, ex = de[index];
    if (!ex || seen.has(index)) throw Error('Số đề sai trong lời giải: '+slug+' '+m[1]);
    seen.add(index);
    const excerpt = l => ex.giaiThich[l].match(/<pre><code>[\s\S]*?<\/code><\/pre>/)?.[0];
    // Giữ lại phần "Trả lời mẫu" (đề phỏng vấn), "Mô tả thay đổi" (đề theo phiếu) và "Góp ý mẫu" (đề góp ý) của bản dựng.
    const tail = l => ex.giaiThich[l].match(/<h4>(Trả lời mẫu|Sample answer|Mô tả thay đổi|Change summary)<\/h4>[\s\S]*$/)?.[0]
      ?? ex.giaiThich[l].match(/<p><b>(Góp ý mẫu|Sample comment|Sample review comment|Review comment)<\/b>.*?<\/p>/)?.[0] ?? '';
    ex.giaiThich = {vi: toHtml(m[2], excerpt('vi'), slug+' '+m[1]) + tail('vi'),
      en: toHtml(m[3], excerpt('en'), slug+' '+m[1]) + tail('en')};
  }
  if (seen.size !== de.length) throw Error('Thiếu lời giải: '+slug+' '+seen.size+'/'+de.length);
}
