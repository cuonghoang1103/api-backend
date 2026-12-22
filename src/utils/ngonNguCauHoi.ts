/**
 * Câu hỏi viết bằng tiếng gì? (GIASUNGONNGU2212) Hỏi Anh đáp Anh, hỏi Việt đáp Việt. Câu quá ngắn, toàn mã, hay tiếng khác
 * (Nhật, Trung…) ⇒ null: nơi gọi theo ngôn ngữ của trang web. THUẦN.
 */
const CO_DAU = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const TU_ANH = new Set(('the is are was were what why how when where which who does do did can could should would will i you we they it my me your'
  + ' this that these those of to in on for from with and or not a an between about explain give show tell help please mean means example'
  + ' difference lesson question answer work works use using if then than be have has').split(' '));
/** Tiếng Việt gõ KHÔNG dấu. Bỏ những chữ trùng tiếng Anh (the, do, to, in, on, an). */
const TU_VIET = new Set(('la gi khong sao nhu nao cho em minh bai cau giai thich vi tai duoc cua va voi trong nay toi ban lam hoi dap dung sai'
  + ' cai nhung neu thi khi nhe nha ah a voi gium giup hieu chua roi hay luon tra loi viet dich').split(' '));

export function ngonNguCauHoi(cau: string): 'vi' | 'en' | null {
  const t = String(cau ?? '')
    .replace(/```[\s\S]*?(```|$)/g, ' ').replace(/`[^`]*`/g, ' ')       // mã
    .replace(/["“”«»][^"“”«»]{1,200}["“”«»]/g, ' ')                     // chữ trích của người khác
    .replace(/https?:\/\/\S+/g, ' ').replace(/<[^>]{1,200}>/g, ' ');
  // Định danh (useEffect, user_id, a.b) không thuộc tiếng nào.
  const tu = (t.match(/[\p{L}\p{M}_$][\p{L}\p{M}\p{N}_$.']*/gu) ?? []).map((w) => w.replace(/[.']+$/, ''))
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
