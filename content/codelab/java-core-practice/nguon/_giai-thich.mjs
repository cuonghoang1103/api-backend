import { ideas, reviews, details } from './_dien-giai.mjs';
import { cap, hai } from './_chung.mjs';
import { pre, esc, tachDau } from '../../pro192-practice/nguon/_chung.mjs';

const inline = v => '<code>' + esc(v) + '</code>';
const paragraph = v => '<p>' + v + '</p>';
const heading = v => '<h4>' + v + '</h4>';

function relevantCode(files, file, focus, initial) {
  const {giai, khoi} = tachDau(files[file]);
  const source = initial?.[file] ?? khoi;
  const lines = giai.split('\n');
  const pos = lines.findIndex(line => line.includes(focus.split('\n')[0]));
  const old = source.split('\n').filter(line => line.trim() && !giai.includes(line.trim()));
  const changed = old.find(line => /return |throw |\.\w+\(/.test(line)) ?? old[0];
  const declaration = lines.slice(0, pos + 1).findLast(line => /\)\s*(?:throws [^{]+)?\s*\{$/.test(line) && !/\b(if|while|for|catch|switch|try)\s*\(/.test(line));
  const start = lines.indexOf(declaration);
  const end = lines.findIndex((line, i) => i > pos && line === declaration?.match(/^ */)[0] + '}');
  const block = start >= 0 && end > start && end - start <= 26
    ? lines.slice(start,end + 1) : lines.slice(Math.max(0, pos - 3),pos + 5);
  const spaces = Math.min(...block.filter(Boolean).map(line => line.match(/^ */)[0].length));
  return {old: changed?.trim(), line: lines[pos]?.trim(), block: block.map(line => line.slice(spaces)).join('\n')};
}

export function explain({title, kind, files, file, focus, initial, cases, sample, steps, trap, other, extra, observed}, l) {
  const vi = l === 'vi';
  const local = s => cap(s,l);
  const name = hai(title).en;
  const idea = ideas[name];
  if (!idea) throw Error(name);
  const {block} = relevantCode(files,file,focus,initial);
  const feature = inline(file);
  const trace = observed?.split('\n').find(s => s.includes(file + ':'));
  const evidence = trace ? inline(trace.trim()) : '';
  const [walk, failure, option] = details[name];
  // Chỉ giữ câu dẫn khi nó cho người học một chỗ cụ thể để nhìn: dòng lỗi thật trong dấu vết, hoặc hàm cần đọc của bài viết bộ kiểm.
  const intro = kind==='e' ? (vi?'Bắt đầu từ '+inline(files[file].split('\n').find(s=>s.includes('boolean accept('))?.trim())+' trong '+feature+'.':'Start with '+inline(files[file].split('\n').find(s=>s.includes('boolean accept('))?.trim())+' in '+feature+'.')
    : trace ? (vi?'Dấu vết lỗi chỉ thẳng vào '+evidence+'.':'The stack trace points at '+evidence+'.') : '';
  const codeLead = vi ? 'Phần quyết định nằm trong '+feature+':' : 'The deciding code is in '+feature+':';
  const reply = reviews[name]?.[1];
  const comment = reply ? heading(vi?'Gợi ý phản hồi đồng nghiệp':'Suggested review comment') + paragraph(local(reply)) : '';
  const more = extra ? heading(kind==='g'?(vi?'Trả lời và câu hỏi tiếp':'Spoken answer and follow-ups'):(vi?'Mô tả thay đổi':'Change summary')) + extra.map(t=>paragraph(local(t))).join('') : '';
  const value = local(idea);
  const follow = local(walk);
  const bad = local(failure ?? trap);
  const alternative = local(option ?? other);
  const snippet = heading(vi?'Đoạn mã cần đọc':'The implementation') + paragraph(codeLead) + pre(block);
  const mistake = heading(vi?'Khi nào kết quả sai?':'Where the bug appears') + paragraph(bad);
  const choice = heading(vi?'Lựa chọn khi triển khai':'Design choice') + paragraph(alternative);
  const base = heading(vi?'Cách nghĩ':'How to reason') + paragraph((intro + ' ' + value).trim());
  const sections = [base,paragraph(follow),snippet,mistake,choice,comment,more];
  return sections.join('');
}
