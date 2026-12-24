/**
 * TRA KHO HƯỚNG DẪN CỦA CT WORK, CT LANGUAGE (24/12/2026): từng câu trong trang giới thiệu và 65 bài trợ giúp là một dòng tra được, nên hỏi giới hạn hay chi tiết
 * ("link mời hết hạn sau mấy ngày", "điểm danh kiểu gì") có đúng câu của tài liệu thay vì phải soạn tay lại. Không AI, không CSDL.
 */
import { KIEN_THUC_APP } from '../../config/kienThucApp.gen.js';
import { ChiMucBm25, tachTu, type YTim } from '../search/bm25.js';
import { boDau } from './chatWeb.js';

const BO = new Set('la gi va cua cho voi cac nhung mot thi ma nhu khi nao sao the co khong duoc bi da dang se can phai muon minh toi em anh chi ban nay kia do day o tren trong ra vao hay hoac neu vay a nhi nhe nha roi u oi giup lam cach vi hoi biet xem dung may bao nhieu lau dau cai con ai hoi app web the an is are to of in on for and or not do does how what when where which who can could i you it this that my me please'.split(' '));
const tu = (s: string) => tachTu(boDau(s), false).filter((t) => t.length > 1 && !BO.has(t)); const cap = (d: string[]) => d.slice(1).map((t, i) => `${d[i]}_${t}`);
/** Tên app chỉ để chọn kho; để lại trong từ khoá thì mọi dòng có chữ "CT Work" đều khớp và đẩy dòng đúng xuống. */
const TEN_APP = /\bct ?(?:work|language|courses?)\b/gi;
let kho: { chiMuc: ChiMucBm25; dong: Array<{ m: number; i: number }> } | null = null;
function lay() {
  if (kho) return kho; const dong: Array<{ m: number; i: number }> = []; const tai: Array<{ tu: string[] }> = [];
  KIEN_THUC_APP.forEach((m, a) => { const de = tu(`${m.de} ${m.en ?? ''}`); m.dong.forEach((d, i) => { dong.push({ m: a, i }); const t = tu(d); tai.push({ tu: [...t, ...cap(t), ...de, ...cap(tu(m.de)), ...tu(m.dongEn?.[i] ?? '')] }); }); });
  return (kho = { dong, chiMuc: new ChiMucBm25(tai) });
}
/** Hỏi về app: có tên app, hoặc nói tới thứ chỉ có trong app. */
const VE_APP = /\b(ct ?work|ctwork|ct ?language|jira|kanban|scrum|sprint|backlog|board|burndown|velocity|epic|story point|jql|issue|the viec|cot (review|done|todo)|bang tin (lop|du an)|link moi|loi moi|moi (thanh vien|ban|nguoi|vao (nhom|du an|lop))|vai tro (teacher|member|viewer|admin)|khong gian lam viec|workspace|du an (nhom|cua nhom)|do an|lop hoc|ma lop|classroom|class ?code|diem danh|so diem|rubric|nop bai (nhom|lop|cho thay)|giao bai|giang vien|quiz (lop|cua lop)|thung rac|hop nhom|bien ban|worklog|log gio|timesheet|test case|test cycle|srs|rtm|webhook|automation|swp391|invite|members?|attendance|gradebook|join (a |the )?class|vao lop|lop cua thay|keo (duoc )?the|xoa nham (the|du an|khong gian)|khoi phuc (the|du an)|nop (bai )?(tre|muon)|trang thai the|assignee|deadline (cua )?(the|viec))\b/;

/** THUẦN: các dòng tài liệu khớp nhất. */
export function timTrongApp(cau: string, o: { en?: boolean; toiDa?: number; cauTruoc?: string } = {}): string[] {
  const t = boDau(cau); const truoc = o.cauTruoc && cau.split(/\s+/).length <= 12 ? boDau(o.cauTruoc) : ''; if (!VE_APP.test(t) && !(truoc && VE_APP.test(truoc))) return [];
  const w = [...new Set(tu(`${cau} ${VE_APP.test(t) ? '' : o.cauTruoc ?? ''}`.replace(TEN_APP, ' ')))].slice(0, 14); if (!w.length) return []; const k = lay();
  const y: YTim[] = [...w.map((x) => ({ cach: [[x]], nang: k.chiMuc.co(x) ? 1 : 0.3 })), ...cap(w).filter((c) => k.chiMuc.co(c)).map((c) => ({ cach: [[c]], nang: 1.2 }))];
  const app = /\bct ?language\b/.test(`${t} ${truoc}`) ? 'CT Language' : /\bct ?work|ctwork\b/.test(`${t} ${truoc}`) ? 'CT Work' : null; const r = k.chiMuc.tim(y, 60).filter((x) => !app || KIEN_THUC_APP[k.dong[x.doc]!.m]!.app === app); const dau = r[0]?.diem ?? 0;
  const ra: string[] = []; let dai = 0; for (const x of r) { if (x.diem < dau * 0.45 || ra.length >= (o.toiDa ?? 8)) break; const { m, i } = k.dong[x.doc]!; const a = KIEN_THUC_APP[m]!; const d = `[${a.app} · ${a.de}] ${(o.en && a.dongEn?.[i]) || a.dong[i]}`.slice(0, 420); if (ra.includes(d)) continue; if ((dai += d.length) > 2200) break; ra.push(d); }
  return ra;
}
export function khoiApp(cau: string, o: { en?: boolean; cauTruoc?: string } = {}): string {
  try { const d = timTrongApp(cau, o); return d.length ? `\n## Tài liệu của app khớp câu hỏi (trích nguyên văn trang hướng dẫn; con số, giới hạn, tên nút lấy đúng ở đây)\n${d.map((x) => `- ${x}`).join('\n')}\nXem thêm: https://cuongthai.com/ct-work/huong-dan, https://cuongthai.com/language/app/huong-dan. Điều không có trong các dòng trên thì nói là mình chưa có thông tin chắc chắn.\n` : ''; } catch { return ''; }
}
