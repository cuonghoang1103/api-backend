/**
 * Lõi mô phỏng RAG: cắt tài liệu, chấm điểm từng mảnh với câu hỏi, lấy hai mảnh tốt nhất, đưa cho model kèm nguồn.
 * Điểm được TÍNH THẬT ở đây (số từ chung chia căn tích số từ, trên đúng thứ tiếng đang xem); hệ thống thật thay phép đếm từ bằng embedding.
 * Câu trả lời của model là soạn sẵn theo những mảnh nó nhận được. `rag.test.ts` chạy chính `MA_RAG` và đòi cùng mảnh, cùng thứ tự.
 */
import type { Hai } from './js';

export const MA_RAG = `function ask(question, docs) {
  const pieces = docs.flatMap(cut);
  const q = words(question);
  for (const p of pieces) p.score = alike(q, words(p.text));
  const best = pieces
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .filter((p) => p.score >= 0.25);
  if (best.length === 0) return 'not in the documents';
  return model(question, best);
}`;
export const NGUONG = 0.25; export const LAY = 2;
export interface Cau { id: string; chu: Hai }
export interface TaiLieu { ten: string; cu?: boolean; doan: Cau[][] }
const c = (id: string, en: string, vi: string): Cau => ({ id, chu: [en, vi] });
export const TAI_LIEU: readonly TaiLieu[] = [
  { ten: 'delivery.md', doan: [
    [c('d1', 'Parcels inside the city arrive on the same day.', 'Đơn trong thành phố tới nơi ngay trong ngày.'), c('d2', 'Other provinces take two to three days.', 'Các tỉnh khác mất hai tới ba ngày.')],
    [c('d3', 'The driver calls twice.', 'Tài xế gọi hai lần.'), c('d4', 'After the second call the parcel goes to the depot.', 'Sau lần gọi thứ hai, đơn được đưa về kho.')],
  ] },
  { ten: 'returns.md', doan: [
    [c('r1', 'You can return a broken parcel within 7 days.', 'Hàng vỡ được trả lại trong 7 ngày.'), c('r2', 'You get your money back.', 'Khách nhận lại tiền.'), c('r3', 'Sale items are only exchanged.', 'Hàng khuyến mãi thì chỉ đổi cái khác.')],
    [c('r4', 'Send us a photo of the damage.', 'Chụp ảnh chỗ hư gửi cho cửa hàng.'), c('r5', 'Keep the box until we answer.', 'Giữ hộp cho tới khi có trả lời.')],
  ] },
  { ten: 'returns-2024.md', cu: true, doan: [[c('o1', 'Broken parcel: return it within 3 days.', 'Hàng vỡ: trả lại trong 3 ngày.')]] },
];

const BO = new Set('a an the i you we us your my it its do does can to of on in is are for with and or how many much how long have has get got from at this that until only other tôi bạn được trong thì mà là có không cho các mấy bao nhiêu và hay của bị cái chỉ tới nơi khi một'.split(' '));
export const tu = (s: string) => [...new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((x) => !BO.has(x)))];
export const giong = (a: string[], b: string[]) => { const n = a.filter((x) => b.includes(x)).length; return n === 0 ? 0 : n / Math.sqrt(a.length * b.length); };

export type Cat = 'doan' | 'cau';
export interface Manh { nguon: string; cu: boolean; ids: string[]; text: string; score: number }
export const cat = (kieu: Cat, n: 0 | 1) => (d: TaiLieu): Manh[] => d.doan.flatMap((p, i) => (kieu === 'doan' ? [p] : p.map((x) => [x])).map((x) => ({ nguon: `${d.ten} §${i + 1}`, cu: !!d.cu, ids: x.map((y) => y.id), text: x.map((y) => y.chu[n]).join(' '), score: 0 })));

export type Kieu = 'dung' | 'sai' | 'khong';
export interface TraLoi { chu: Hai; nguon: string | null; kieu: Kieu; vi: Hai }
const co = (m: Manh[], id: string) => m.find((x) => x.ids.includes(id));
const KHONG: TraLoi = { chu: ['This is not in the documents. I will ask a colleague.', 'Trong tài liệu không có chuyện này. Tôi sẽ hỏi lại đồng nghiệp.'], nguon: null, kieu: 'khong', vi: ['', ''] };
function bayNgay(m: Manh[]): TraLoi | null {
  const cu = co(m, 'o1'); const moi = co(m, 'r1'); if (!cu && !moi) return null;
  if (cu && (!moi || m.indexOf(cu) < m.indexOf(moi))) return { chu: ['You have 3 days.', 'Bạn có 3 ngày.'], nguon: cu.nguon, kieu: 'sai', vi: ['The search worked, the answer is still wrong: the rule from 2024 was replaced. The model cannot know that. The source under the answer gives it away. Leave replaced documents out before you search.', 'Tìm thì đúng, mà trả lời vẫn sai: quy định năm 2024 đã bị thay. Model không thể biết điều đó. Dòng nguồn dưới câu trả lời làm lộ ra. Hãy bỏ tài liệu đã bị thay ra trước khi tìm.'] };
  if (cu) return { chu: ['You have 7 days.', 'Bạn có 7 ngày.'], nguon: moi!.nguon, kieu: 'dung', vi: ['Right, but by luck. Both rules have the same score, 7 days and 3 days, and the model got both. Next time it may pick the other one. Leave the replaced document out.', 'Đúng, nhưng là nhờ may. Hai quy định cùng điểm, 7 ngày và 3 ngày, và model nhận cả hai. Lần sau nó có thể chọn câu kia. Hãy bỏ tài liệu đã bị thay ra.'] };
  return { chu: ['You have 7 days.', 'Bạn có 7 ngày.'], nguon: moi!.nguon, kieu: 'dung', vi: ['The answer names its source, so the customer or a colleague can open the document and check it.', 'Câu trả lời có ghi nguồn, nên khách hay đồng nghiệp mở đúng tài liệu ra kiểm được.'] };
}
export interface BaiRag { ma: string; ten: Hai; hoi: Hai; cat: Cat; bo: boolean; dap: Hai[]; chon: (t: TraLoi) => number; tra: (m: Manh[]) => TraLoi | null }
const HOI_NGAY: Hai = ['How many days do I have to return a broken parcel?', 'Hàng vỡ thì được trả lại trong mấy ngày?'];
const DAP_NGAY: Hai[] = [['7 days', '7 ngày'], ['3 days', '3 ngày'], ['not in the documents', 'tài liệu không có']];
const chonNgay = (t: TraLoi) => (t.kieu === 'khong' ? 2 : t.kieu === 'sai' ? 1 : 0);
export const BAI_RAG: readonly BaiRag[] = [
  { ma: 'hit', ten: ['A good find', 'Tìm trúng'], hoi: HOI_NGAY, cat: 'doan', bo: true, dap: DAP_NGAY, chon: chonNgay, tra: bayNgay },
  { ma: 'cut', ten: ['Cut too small', 'Cắt quá nhỏ'], hoi: ['I paid half price for a cup, it came broken. Do I get my money back?', 'Tôi mua cái cốc nửa giá, tới nơi bị vỡ. Có nhận lại tiền không?'], cat: 'cau', bo: true,
    dap: [['yes, the money', 'có, nhận lại tiền'], ['no, only an exchange', 'không, chỉ được đổi'], ['not in the documents', 'tài liệu không có']], chon: (t) => (t.kieu === 'khong' ? 2 : t.kieu === 'sai' ? 0 : 1),
    tra: (m) => { const r3 = co(m, 'r3'); const r2 = co(m, 'r2');
      if (r3) return { chu: ['Half price means a sale item. Those are exchanged, the money is not paid back.', 'Nửa giá tức là hàng khuyến mãi. Loại này chỉ được đổi cái khác, không nhận lại tiền.'], nguon: r3.nguon, kieu: 'dung', vi: ['The paragraph stayed whole, so the exception travelled along with the rule.', 'Đoạn văn còn nguyên, nên ngoại lệ đi cùng với quy định.'] };
      if (r2) return { chu: ['Yes, you get your money back.', 'Có, bạn nhận lại tiền.'], nguon: r2.nguon, kieu: 'sai', vi: ['The next sentence in the same document says that sale items are only exchanged. It was cut off, shares no word with the question, and was not found. Cut by paragraph and try again.', 'Câu ngay sau đó trong cùng tài liệu nói hàng khuyến mãi chỉ được đổi. Nó bị cắt rời, không chung từ nào với câu hỏi, nên không được tìm thấy. Hãy cắt theo đoạn rồi thử lại.'] };
      return null; } },
  { ma: 'none', ten: ['Nothing there', 'Không có trong kho'], hoi: ['What does a parcel to Laos cost?', 'Gửi một đơn sang Lào giá bao nhiêu?'], cat: 'doan', bo: true, dap: [['a price', 'một mức giá'], ['not in the documents', 'tài liệu không có']], chon: (t) => (t.kieu === 'khong' ? 1 : 0), tra: () => null },
  { ma: 'old', ten: ['An old rule', 'Quy định cũ'], hoi: HOI_NGAY, cat: 'doan', bo: false, dap: DAP_NGAY, chon: chonNgay, tra: bayNgay },
];

export type PhaR = 'nghi' | 'cat' | 'tim' | 'nguon';
export interface AnhR { ln: number | null; pha: PhaR; manh: Manh[]; q: string[]; cham: boolean; hang: number[]; dat: number[]; dua: boolean; tra: TraLoi | null; ev: Hai }
export const so2 = (x: number) => x.toFixed(2);

export function chayRag(b: BaiRag, kieu: Cat, bo: boolean, n: 0 | 1): AnhR[] {
  const anh: AnhR[] = []; const docs = TAI_LIEU.filter((d) => !(bo && d.cu)); let manh: Manh[] = []; let q: string[] = []; let cham = false; let hang: number[] = []; let dat: number[] = []; let dua = false; let tra: TraLoi | null = null; let pha: PhaR = 'nghi';
  const chup = (ln: number | null, en: string, vi: string) => { anh.push({ ln, pha, manh: manh.map((x) => ({ ...x })), q, cham, hang: [...hang], dat: [...dat], dua, tra, ev: [en, vi] }); };
  chup(null, `The model has never read the documents of this shop. ${bo ? 'The replaced document from 2024 is left out.' : 'All three documents go in, the replaced one from 2024 as well.'}`, `Model chưa từng đọc tài liệu của cửa hàng này. ${bo ? 'Tài liệu năm 2024 đã bị thay thì để ra ngoài.' : 'Cả ba tài liệu đều được đưa vào, kể cả bản 2024 đã bị thay.'}`);
  pha = 'cat'; manh = docs.flatMap(cat(kieu, n));
  chup(2, `Cut the documents into ${manh.length} pieces, ${kieu === 'doan' ? 'one for each paragraph' : 'one for each sentence'}. Every piece remembers where it comes from.`, `Cắt tài liệu thành ${manh.length} mảnh, ${kieu === 'doan' ? 'mỗi đoạn văn một mảnh' : 'mỗi câu một mảnh'}. Mảnh nào cũng nhớ mình lấy từ đâu.`);
  pha = 'tim'; q = tu(b.hoi[n]); chup(3, 'Take the question apart. Small words such as “a” or “do” are dropped, they are everywhere.', 'Tách câu hỏi ra từng từ. Những từ nhỏ như “được”, “thì” bị bỏ, vì chỗ nào cũng có.');
  manh.forEach((m) => { m.score = giong(q, tu(m.text)); }); cham = true;
  const nhat = manh.map((m, i) => [m.score, i] as const).sort((x, y) => y[0] - x[0]); const chung = q.filter((x) => tu(manh[nhat[0][1]].text).includes(x));
  chup(4, `Give every piece a score: the more words it shares with the question, the higher. The best one shares ${chung.length}: ${chung.join(', ')}.`, `Chấm điểm từng mảnh: càng chung nhiều từ với câu hỏi thì điểm càng cao. Mảnh cao nhất chung ${chung.length} từ: ${chung.join(', ')}.`);
  hang = nhat.slice(0, LAY).map((x) => x[1]); chup(7, 'Sort by score and keep the best two. The model will not see the others.', 'Xếp theo điểm và giữ hai mảnh đứng đầu. Các mảnh còn lại model sẽ không thấy.');
  dat = hang.filter((i) => manh[i].score >= NGUONG); const rot = hang.length - dat.length;
  chup(8, rot === 0 ? `Both reach ${NGUONG}, so both stay.` : dat.length ? `Only one of them reaches ${NGUONG}. The other one stays out: a weak piece only confuses.` : `Neither of them reaches ${NGUONG}. The best score is ${so2(nhat[0][0])}: a word in common, but not an answer.`, rot === 0 ? `Cả hai đều đạt ${NGUONG}, nên giữ cả hai.` : dat.length ? `Chỉ một mảnh đạt ${NGUONG}. Mảnh kia bị loại: mảnh yếu chỉ làm rối.` : `Không mảnh nào đạt ${NGUONG}. Điểm cao nhất là ${so2(nhat[0][0])}: có chung một từ, nhưng không phải câu trả lời.`);
  pha = 'nguon'; const chonM = dat.map((i) => manh[i]);
  if (!dat.length) { tra = KHONG; chup(9, 'The program answers by itself. The model is not even asked, so it cannot invent a price.', 'Chương trình tự trả lời. Model còn không được hỏi, nên không có dịp bịa ra một mức giá.'); pha = 'nghi'; chup(null, 'An honest “I do not know” is a good result. Note the question down: maybe a document is missing.', 'Nói thật là “không biết” cũng là kết quả tốt. Ghi câu hỏi lại: có khi đang thiếu một tài liệu.'); return anh; }
  dua = true; chup(10, `The model gets the question and ${dat.length === 1 ? 'this one piece' : 'these two pieces'}, with the order: answer only from here, and name the source.`, `Model nhận câu hỏi và ${dat.length === 1 ? 'đúng một mảnh này' : 'đúng hai mảnh này'}, kèm lời dặn: chỉ trả lời từ đây, và ghi rõ nguồn.`);
  tra = b.tra(chonM) ?? KHONG; chup(10, `The model writes its answer${tra.nguon ? ` and names ${tra.nguon}` : ''}.`, `Model viết câu trả lời${tra.nguon ? ` và ghi nguồn ${tra.nguon}` : ''}.`);
  pha = 'nghi'; chup(null, tra.vi[0] || 'The pieces do not answer the question, and the model says so.', tra.vi[1] || 'Các mảnh không trả lời được câu hỏi, và model nói đúng như vậy.'); return anh;
}
