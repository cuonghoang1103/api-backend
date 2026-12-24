/**
 * Câu hỏi viết bằng tiếng gì? (GIASUNGONNGU2212) Hỏi Anh đáp Anh, hỏi Việt đáp Việt. Câu quá ngắn, toàn mã, hay tiếng khác
 * (Nhật, Trung…) ⇒ null: nơi gọi theo ngôn ngữ của trang web. THUẦN.
 */
const CO_DAU = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const TU_ANH = new Set(('the is are was were what why how when where which who does do did can could should would will i you we they it my me your'
  + ' this that these those of to in on for from with and or not a an between about explain give show tell help please mean means example'
  + ' difference lesson question answer work works use using if then than be have has'
  // cách nhắn tin: "wheres kafka in ur 15 terms", "any course abt docker pls"
  + ' wheres whats hows whos thats its im ive ill id dont doesnt didnt cant wont isnt arent ur u r abt any some there here got need want wanna gonna gotta pls plz thx btw idk lol tho cuz bro hey but just like know learn course courses lessons'
  + ' chapter chapters term terms page site website free much many get make find first next last all one two three where someone something anything really actually im gotta should also only every still').split(' '));
/** Tiếng Việt gõ KHÔNG dấu. Bỏ những chữ trùng tiếng Anh (the, do, to, in, on, an). */
const TU_VIET = new Set(('la gi khong sao nhu nao cho em minh bai cau giai thich vi tai duoc cua va voi trong nay toi ban lam hoi dap dung sai'
  + ' cai nhung neu thi khi nhe nha ah a voi gium giup hieu chua roi hay luon tra loi viet dich ko dc hoc khoa muon duoc oi may xin day chi biet nhieu qua cung con vay mon chuong gio').split(' '));

/** Đoán tiếng chỉ cần phần đầu câu; cắt TRƯỚC mọi regex để thời gian chạy không phụ thuộc độ dài client gửi (REDOSNGONNGU2312). */
const TRAN_XET = 2000;
/** Bỏ dấu `.` và `'` ở cuối. Vòng lặp thay cho /[.']+$/ vì regex đó tốn thời gian theo BÌNH PHƯƠNG độ dài. */
function boDuoi(w: string): string {
  let n = w.length;
  while (n > 0 && (w[n - 1] === '.' || w[n - 1] === "'")) n--;
  return w.slice(0, n);
}

export function ngonNguCauHoi(cau: string): 'vi' | 'en' | null {
  const t = String(cau ?? '').slice(0, TRAN_XET)
    .replace(/```[\s\S]*?(```|$)/g, ' ').replace(/`[^`]*`/g, ' ')       // mã
    .replace(/["“”«»][^"“”«»]{1,200}["“”«»]/g, ' ')                     // chữ trích của người khác
    .replace(/https?:\/\/\S+/g, ' ').replace(/<[^>]{1,200}>/g, ' ');
  // Định danh (useEffect, user_id, a.b) không thuộc tiếng nào.
  const tu = (t.match(/[\p{L}\p{M}_$][\p{L}\p{M}\p{N}_$.']*/gu) ?? []).map(boDuoi)
    .filter((w) => w && !/[_$.]/.test(w) && !/[a-z][A-Z]/.test(w));
  if (!tu.length) return null;
  const dau = tu.filter((w) => CO_DAU.test(w)).length;
  const anh = tu.filter((w) => TU_ANH.has(w.toLowerCase())).length;
  if (dau && (dau / tu.length >= 0.25 || anh < 2)) return 'vi';
  const viet = tu.filter((w) => TU_VIET.has(w.toLowerCase())).length;
  if (anh >= 2 && anh > viet) return 'en';
  if (viet >= 2 && viet >= anh) return 'vi';
  return null;
}

/** Khoá dạy NGOẠI NGỮ: người học hay gõ câu của ngôn ngữ đang học để hỏi nghĩa, nên không suy ngôn ngữ trả lời từ câu hỏi. */
export function laKhoaNgoaiNgu(courseCode?: string | null, slug?: string | null): boolean {
  return /^(JPD|CHN|CHI|CHS|KOR|ENT|ENG|ENP|ENH|ENM|ENB|ENW|TRS|VOV|CAV|CAL)\d/i.test(courseCode ?? '')
    || /(^|-)(tieng-(anh|nhat|trung|han)|english|japanese|chinese|korean|ielts)(-|$)/i.test(slug ?? '');
}
