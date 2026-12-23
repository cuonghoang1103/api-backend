/** Kiểm ngoặc, chuỗi chưa đóng và căn lề theo ngoặc nhọn, cho Java, C, C#, Python, SQL. Hàm thuần, có test. */
export interface LoiMa { tai: number; vi: string; en: string }
const CAP: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

/** Duyệt mã, bỏ qua chuỗi và chú thích; gọi `f` cho mỗi ký tự mã thật. */
function duyet(s: string, ngon: string, f: (c: string, i: number) => void, chuoiHo: (i: number) => void) {
  const py = ngon === 'python'; const sql = ngon === 'sql';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; const hai = s.slice(i, i + 2);
    if ((py && c === '#') || (!py && !sql && hai === '//') || (sql && hai === '--')) { while (i < s.length && s[i] !== '\n') i++; f('\n', i); continue; }
    if (!py && hai === '/*') { const k = s.indexOf('*/', i + 2); if (k < 0) { chuoiHo(i); return; } i = k + 1; continue; }
    const ba = s.slice(i, i + 3);
    if (ba === '"""' || (py && ba === "'''")) { const k = s.indexOf(ba, i + 3); if (k < 0) { chuoiHo(i); return; } i = k + 2; continue; }
    if (c === '"' || c === "'") {
      let k = i + 1;
      while (k < s.length && s[k] !== c && (sql || s[k] !== '\n')) { if (s[k] === '\\' && !sql) k++; k++; }
      if (s[k] !== c) chuoiHo(i);
      i = s[k] === '\n' ? k - 1 : k; continue;
    }
    f(c, i);
  }
}
export function loiNgoac(s: string, ngon: string): LoiMa[] {
  const ra: LoiMa[] = []; const chong: Array<[string, number]> = [];
  duyet(s, ngon, (c, i) => {
    if ('([{'.includes(c) && c !== '\n') chong.push([c, i]);
    else if (CAP[c]) {
      if (chong.length && chong[chong.length - 1][0] === CAP[c]) chong.pop();
      else ra.push({ tai: i, vi: `Dấu ${c} thừa, hoặc thiếu dấu ${CAP[c]} trước đó.`, en: `Unexpected ${c}, or a missing ${CAP[c]} before it.` });
    }
  }, (i) => ra.push({ tai: i, vi: 'Chuỗi hoặc chú thích chưa đóng.', en: 'Unclosed string or comment.' }));
  for (const [c, i] of chong) ra.push({ tai: i, vi: `Dấu ${c} chưa có dấu đóng.`, en: `${c} is never closed.` });
  return ra.slice(0, 20);
}

/** Căn lề lại theo độ sâu ngoặc nhọn; không đụng tới nội dung trong dòng. */
export function canLe(s: string, rong: number): string {
  const dong = s.split('\n'); const dau: number[] = []; let n = 0; for (const d of dong) { dau.push(n); n += d.length + 1; }
  const doi = new Int32Array(dong.length); const kyTuDau = new Map<number, string>(); let k = 0; const trongChuoi = new Set<number>();
  const coMa = new Uint8Array(dong.length);
  const daTham = new Uint8Array(s.length + 1);
  duyet(s, 'java', (c, i) => { daTham[i] = 1; while (k + 1 < dau.length && dau[k + 1] <= i) k += 1; if (c === '{') doi[k] += 1; else if (c === '}') doi[k] -= 1; if (!coMa[k] && c.trim()) { coMa[k] = 1; kyTuDau.set(k, c); } }, () => { /* mã dở: căn phần đọc được */ });
  // Dòng nằm giữa một chú thích hay chuỗi nhiều dòng: giữ nguyên.
  dong.forEach((d, i) => { const t = d.trim(); if (t && !coMa[i] && !/^(\/\/|\/\*|["'])/.test(t) && !daTham[dau[i] + d.search(/\S/)]) trongChuoi.add(i); });
  let sau = 0;
  return dong.map((d, i) => {
    const t = d.trim(); const lui = kyTuDau.get(i) === '}' ? 1 : 0;
    const muc = Math.max(0, sau - lui); sau = Math.max(0, sau + doi[i]);
    if (!t) return '';
    if (trongChuoi.has(i)) return /^\*/.test(t) ? `${' '.repeat(muc * rong)} ${t}` : d;
    return /^#/.test(t) ? t : ' '.repeat(muc * rong) + t.replace(/\s+$/, '');
  }).join('\n');
}
