// Chữ thường ở vế tiếng Anh của thân bài (khối ml-en), bỏ mã, lệnh và output. Trả [vị trí, chữ] theo từng đoạn giữa hai thẻ.
const THE_MA = /^(pre|code|script|style|svg|kbd|samp|textarea|title)$/i;
const LOP_MA = /\b(out|output|console|terminal|term|code|cli|log|tok-[\w]+|path|url|cmd|ket-qua|dau-ra)\b/;
const THE_DON = /^(img|br|hr|input|meta|link|source|col|wbr|path|rect|line|circle|use)$/;
// { ngoai: true }: lấy phần chữ đứng NGOÀI cả hai khối ml-en / ml-vi (người đọc thứ tiếng nào cũng thấy).
export function doanEn(h, { ngoai = false } = {}) {
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  const chong = []; const ra = []; let en = 0; let vi = 0; let ma = 0; let cu = 0; let m;
  const them = (a, b) => { if ((ngoai ? !en : en) && !vi && !ma && b > a) ra.push([a, h.slice(a, b)]); };
  while ((m = re.exec(h))) {
    them(cu, m.index); cu = re.lastIndex;
    if (m[0].startsWith('<!--')) continue;
    const ten = m[2].toLowerCase();
    if (m[1]) {
      for (let i = chong.length - 1; i >= 0; i--) if (chong[i].ten === ten) { for (const x of chong.splice(i)) { en -= x.en; vi -= x.vi; ma -= x.ma; } break; }
    } else if (!/\/$/.test(m[3]) && !THE_DON.test(ten)) {
      const lop = /class="([^"]*)"/.exec(m[3])?.[1] || '';
      const x = { ten, en: +/\bml-en\b/.test(lop), vi: +/\bml-vi\b/.test(lop), ma: +(THE_MA.test(ten) || LOP_MA.test(lop)) };
      chong.push(x); en += x.en; vi += x.vi; ma += x.ma;
    }
  }
  them(cu, h.length); return ra;
}
