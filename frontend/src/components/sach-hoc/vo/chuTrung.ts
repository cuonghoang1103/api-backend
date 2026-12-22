/** Tách chữ của khoá tiếng Trung cho vỏ trang bài mới. Hàm THUẦN, kiểm bằng vo/trung.test.ts trên mọi bài thật. */

const NOI = /^(\s*(?:\+|→|·)\s*|\s+(?:HOẶC|=)\s+)/;

/** "S + 很 + Adj。 · S + 不 + Adj" → các khối và dấu nối. Trong ngoặc thì không cắt. Nối lại đúng nguyên văn. */
export function tachCongThuc(text: string): { chu: string; noi: boolean }[] {
  const ra: { chu: string; noi: boolean }[] = [];
  let sau = 0, chu = '';
  /** Dấu cuối câu đứng ngoài khối: "Adj。" ⇒ khối Adj rồi "。" */
  const dong = () => {
    const m = /^([\s\S]*[^。！？!?…])([。！？!?…]+)$/u.exec(chu);
    if (chu) ra.push({ chu: m ? m[1] : chu, noi: false });
    if (m) ra.push({ chu: m[2], noi: true });
    chu = '';
  };
  for (let i = 0; i < text.length;) {
    const m = sau === 0 ? NOI.exec(text.slice(i)) : null;
    if (m) { dong(); ra.push({ chu: m[1], noi: true }); i += m[1].length; continue; }
    const c = text[i];
    if ('([（{'.includes(c)) sau += 1;
    else if (')]）}'.includes(c)) sau = Math.max(0, sau - 1);
    chu += c; i += 1;
  }
  dong();
  return ra;
}

/** Chữ chỉ có trong tiếng Việt, không có trong pinyin ⇒ ô đang là lời giảng chứ không phải từ / câu Trung. */
const VIET = /[ăâđêôơưạảãầấậẩẫằắặẳẵẹẻẽềếệểễịỉĩọỏõồốộổỗờớợởỡụủũừứựửữỳỵỷỹ]/i;
/** Bộ thủ, nét rời: máy đọc không ra tiếng đúng. */
const BO = /[亻氵扌讠艹灬宀冂彳厶囗丿丨丶㇏㇀亅忄乙丂]|\u{200cd}/u;
const CAU = /^[\u3400-\u9fff\d\s，。！？、：；“”‘’…]+/u;

/** Phần tiếng Trung máy nên đọc trong một ô bảng; '' = không đặt loa. */
export function docDuoc(o: string): string {
  if (/~~|✗/.test(o)) return '';
  const tran = o.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1').replace(/\*\*|==/g, '');
  const ra: string[] = [];
  for (const manh of tran.split(/\s*[·/\n]\s*/)) {
    let m = manh.trim();
    // "xiǎo 小": pinyin đứng trước chữ.
    const p = m.match(/^([\p{Script=Latin}'’\s]+)(?=[\u3400-\u9fff])/u);
    if (p) { if (VIET.test(p[1])) return ''; m = m.slice(p[1].length); }
    if (!/^[\u3400-\u9fff“]/.test(m)) continue;
    const c = m.match(CAU)![0].trim();
    if (BO.test(c) || !/[\u3400-\u9fff]/.test(c)) continue;
    ra.push(c.replace(/[、，]$/, ''));
  }
  return ra.join('，').replace(/([。！？])，/g, '$1');
}
