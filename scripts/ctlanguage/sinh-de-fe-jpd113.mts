/**
 * 02/12/2026 — sinh đề luyện FE JPD113 (viết, 30 câu / 45 phút) TỰ SOẠN theo CẤU TRÚC đề trường (đọc kanji · viết kanji ·
 * số–tiền–giờ–ngày · trợ từ · từ để hỏi · sắp xếp câu), phạm vi できる日本語 第1–3課. KHÔNG chép câu đề thật
 * (content/exams/JPD113*.mjs là đề thật — luật content/ctlanguage/de-thi/_KHUON.md). Cách đọc số/giờ/ngày sinh bằng mã
 * (sinh-jpd113-tranh.mts, có test); kanji + câu trợ từ là bảng đóng soạn tay, mỗi câu một đáp án duy nhất (loại phương án
 * cũng-đúng khỏi danh sách nhiễu).
 *
 *   npx tsx scripts/ctlanguage/sinh-de-fe-jpd113.mts      # ghi content/ctlanguage/de-thi/jpd113-fe-de-1…4.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { docSo, docGio } from './sinh-jpd113-tranh.mts';
import { kiemDe, type DeThi, type CauThi } from '../../src/services/ctlanguage/thiThuan.ts';

// ─── RNG cố định theo số đề (đề sinh lại y hệt) ─────────────────
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
function xao<T>(a: T[], r: () => number): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; }
/** Câu chọn: đáp án + nhiễu (đã khác nhau) ⇒ xáo, trả luaChon + dapAn. */
function chon(dung: string, nhieu: string[], r: () => number) {
  const ds = xao([dung, ...[...new Set(nhieu.filter((x) => x && x !== dung))].slice(0, 3)], r);
  if (ds.length < 4) throw new Error(`thiếu nhiễu cho ${dung}`);
  return { luaChon: ds, dapAn: ds.indexOf(dung) };
}

// ─── 1. Từ có kanji (bảng đóng, Dekiru 1–3) ─────────────────────
const TU: Array<{ k: string; doc: string; vi: string; bay?: string[] }> = [
  { k: '私', doc: 'わたし', vi: 'tôi', bay: ['わだし', 'あたし'] },
  { k: '学生', doc: 'がくせい', vi: 'học sinh, sinh viên', bay: ['がくせ', 'かくせい'] },
  { k: '先生', doc: 'せんせい', vi: 'giáo viên', bay: ['せんせ', 'せいせい'] },
  { k: '日本', doc: 'にほん', vi: 'Nhật Bản', bay: ['にっぽ', 'ひほん'] },
  { k: '日本語', doc: 'にほんご', vi: 'tiếng Nhật', bay: ['にほんこ', 'にほんごう'] },
  { k: '会社員', doc: 'かいしゃいん', vi: 'nhân viên công ty', bay: ['かいしゃいい', 'がいしゃいん'] },
  { k: '名前', doc: 'なまえ', vi: 'tên', bay: ['めいまえ', 'なまい'] },
  { k: '国', doc: 'くに', vi: 'đất nước', bay: ['こく', 'ぐに'] },
  { k: '今', doc: 'いま', vi: 'bây giờ', bay: ['こん', 'いまい'] },
  { k: '何時', doc: 'なんじ', vi: 'mấy giờ', bay: ['なにじ', 'なんとき'] },
  { k: '一人', doc: 'ひとり', vi: 'một người', bay: ['いちにん', 'いちじん'] },
  { k: '二人', doc: 'ふたり', vi: 'hai người', bay: ['ににん', 'にじん'] },
  { k: '大学', doc: 'だいがく', vi: 'đại học', bay: ['たいがく', 'だいかく'] },
  { k: '学校', doc: 'がっこう', vi: 'trường học', bay: ['がこう', 'がくこう'] },
  { k: '時間', doc: 'じかん', vi: 'thời gian', bay: ['しかん', 'じがん'] },
  { k: '毎日', doc: 'まいにち', vi: 'hằng ngày', bay: ['まいび', 'まいひ'] },
  { k: '今日', doc: 'きょう', vi: 'hôm nay', bay: ['こんにち', 'いまひ'] },
  { k: '月曜日', doc: 'げつようび', vi: 'thứ Hai', bay: ['つきようび', 'がつようび'] },
  { k: '水曜日', doc: 'すいようび', vi: 'thứ Tư', bay: ['みずようび', 'すようび'] },
  { k: '金曜日', doc: 'きんようび', vi: 'thứ Sáu', bay: ['かねようび', 'ぎんようび'] },
  { k: '土曜日', doc: 'どようび', vi: 'thứ Bảy', bay: ['つちようび', 'とようび'] },
  { k: '日曜日', doc: 'にちようび', vi: 'Chủ nhật', bay: ['ひようび', 'にっようび'] },
  { k: '円', doc: 'えん', vi: 'yên (tiền Nhật)', bay: ['まる', 'えい'] },
  { k: '中国', doc: 'ちゅうごく', vi: 'Trung Quốc', bay: ['ちゅうこく', 'なかくに'] },
  { k: '英語', doc: 'えいご', vi: 'tiếng Anh', bay: ['えご', 'えいこ'] },
  { k: '何', doc: 'なん', vi: 'gì (trước です/じ/さい…)', bay: ['か', 'なに'] },
];
// 何 đọc なん/なに đều đúng tuỳ chỗ ⇒ chỉ dùng ở câu viết kanji, không dùng ở câu đọc kanji.
const TU_DOC = TU.filter((t) => t.k !== '何');

// ─── 2. Số – tiền – giờ – ngày ─────────────────────────────────
const NGAY: Record<number, string> = { 1: 'ついたち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
const NGAY_SAI: Record<number, string[]> = { 1: ['いちにち', 'ひとか'], 2: ['にか', 'ふたか'], 3: ['さんにち', 'みか'], 4: ['よんか', 'よか'], 5: ['ごか', 'いっか'], 6: ['ろっか', 'むか'], 7: ['しちか', 'ななか'], 8: ['はちか', 'やっか'], 9: ['きゅうか', 'くか'], 10: ['じゅうか', 'とか'], 14: ['じゅうよんか', 'じゅうよか'], 20: ['にじゅうか', 'はたち'], 24: ['にじゅうよんか', 'にじゅうよか'] };
/** Cách đọc "ngây thơ" không biến âm — nhiễu kinh điển. */
const ngayTho = (k: string) => k.replace('さんびゃく', 'さんひゃく').replace('ろっぴゃく', 'ろくひゃく').replace('はっぴゃく', 'はちひゃく')
  .replace('さんぜん', 'さんせん').replace('はっせん', 'はちせん');
const TIEN = [300, 600, 800, 3000, 8000, 3600, 8600, 1800, 6300, 13800, 10600, 35900, 49800, 135000];
const GIO: Array<[number, 0 | 30]> = [[4, 0], [7, 0], [9, 0], [9, 30], [14, 0], [16, 30], [19, 0], [21, 30]];
const GIO_SAI: Record<number, string> = { 4: 'よんじ', 7: 'ななじ', 9: 'きゅうじ', 16: 'よんじ', 19: 'ななじ', 21: 'きゅうじ' };

// ─── 3. Trợ từ (câu soạn tay, mỗi câu 1 trợ từ đúng; `ngoai` = trợ từ cũng-đúng phải loại khỏi nhiễu) ─────
const TRO_TU = ['は', 'の', 'も', 'か', 'を', 'へ', 'に', 'で', 'と', 'から', 'まで', 'が'];
// `boSauXao` = trợ từ cũng-đúng bỏ SAU khi xáo: không đổi số lần gọi RNG nên các câu khác của đề giữ nguyên.
const CAU_TRO: Array<{ de: string; dung: string; ngoai?: string[]; boSauXao?: string[]; vi: string; ly: string }> = [
  { de: 'わたし（　）ベトナムじんです。', dung: 'は', ngoai: ['も'], boSauXao: ['が'], vi: 'Tôi là người Việt Nam.', ly: 'は đánh dấu chủ đề câu (đọc "wa"). も (cũng) cũng thành câu đúng nên không đưa vào lựa chọn.' },
  { de: 'これは わたし（　）ほんです。', dung: 'の', vi: 'Đây là sách của tôi.', ly: 'の nối hai danh từ = "của": わたしの ほん.' },
  { de: 'リンさんは がくせいです。マイさん（　）がくせいです。', dung: 'も', ngoai: ['は'], vi: 'Linh là sinh viên. Mai cũng là sinh viên.', ly: 'Câu trước đã nói Linh là sinh viên ⇒ "cũng" = も.' },
  { de: 'あなたは がくせいです（　）。', dung: 'か', vi: 'Bạn là sinh viên phải không?', ly: 'か cuối câu biến câu khẳng định thành câu hỏi.' },
  { de: 'まいあさ パン（　）たべます。', dung: 'を', boSauXao: ['も', 'は'], vi: 'Mỗi sáng tôi ăn bánh mì.', ly: 'を đánh dấu tân ngữ của động từ (たべます, のみます, みます…).' },
  { de: 'バス（　）がっこうへ いきます。', dung: 'で', boSauXao: ['が', 'は', 'も', 'から'], vi: 'Tôi đi đến trường bằng xe buýt.', ly: 'で = phương tiện (バスで, でんしゃで). Đi bộ thì あるいて, không có で.' },
  { de: 'ともだち（　）こうえんへ いきます。', dung: 'と', boSauXao: ['は', 'が', 'も', 'から'], vi: 'Tôi đi công viên với bạn.', ly: 'と = cùng với (ai).' },
  { de: 'ぎんこうは ９じ（　）３じまでです。', dung: 'から', vi: 'Ngân hàng mở từ 9 giờ đến 3 giờ.', ly: 'から ~ まで = từ ~ đến (giờ, ngày, nơi).' },
  { de: 'ひるやすみは １２じから １じ（　）です。', dung: 'まで', vi: 'Nghỉ trưa từ 12 giờ đến 1 giờ.', ly: 'Có から ở trước ⇒ cuối khoảng là まで.' },
  { de: 'としょかん（　）べんきょうします。', dung: 'で', vi: 'Tôi học ở thư viện.', ly: 'で = nơi diễn ra hành động (học, ăn, làm việc ở đâu).' },
  { de: 'まいにち ６じ（　）おきます。', dung: 'に', vi: 'Hằng ngày tôi dậy lúc 6 giờ.', ly: 'に đứng sau giờ cụ thể (６じに). Từ không có số như まいにち, あした thì KHÔNG dùng に.' },
  { de: '「ぶたにく」は えいご（　）「pork」です。', dung: 'で', vi: '"Thịt lợn" tiếng Anh là "pork".', ly: 'Mẫu 「〜」は 〜ご で 「〜」です — で = bằng (ngôn ngữ).' },
  { de: 'この かばんは だれ（　）ですか。', dung: 'の', vi: 'Cái túi này là của ai?', ly: 'だれの = của ai. Danh từ sau の đã rõ (かばん) nên được lược.' },
  { de: 'あした とうきょう（　）いきます。', dung: 'へ', ngoai: ['に'], boSauXao: ['から', 'まで', 'も', 'は'], vi: 'Ngày mai tôi đi Tokyo.', ly: 'へ (đọc "e") = hướng đi đến. に cũng dùng được nên không đưa vào lựa chọn.' },
  { de: 'コーヒー（　）ジュースを のみます。', dung: 'と', vi: 'Tôi uống cà phê và nước ép.', ly: 'と nối hai danh từ = "và" (liệt kê đầy đủ).' },
  { de: 'つくえの うえに ほん（　）あります。', dung: 'が', boSauXao: ['は', 'も'], vi: 'Trên bàn có quyển sách.', ly: '〜に 〜が あります: vật tồn tại đánh dấu bằng が.' },
];

const nhieuTro = (q: (typeof CAU_TRO)[number], r: () => number) =>
  xao(TRO_TU.filter((x) => x !== q.dung && !(q.ngoai ?? []).includes(x)), r).filter((x) => !(q.boSauXao ?? []).includes(x));

// ─── 4. Từ để hỏi ───────────────────────────────────────────────
const HOI = ['なん', 'だれ', 'どこ', 'いつ', 'いくら', 'なんじ', 'なんさい', 'どちら'];
const CAU_HOI: Array<{ de: string; dung: string; ngoai?: string[]; ly: string }> = [
  { de: 'A：これは（　）ですか。\nB：ほんです。', dung: 'なん', ly: 'Hỏi đồ vật là gì ⇒ なん (なんですか).' },
  { de: 'A：あの ひとは（　）ですか。\nB：リンさんです。', dung: 'だれ', ly: 'Hỏi người ⇒ だれ (lịch sự hơn: どなた).' },
  { de: 'A：トイレは（　）ですか。\nB：あそこです。', dung: 'どこ', ngoai: ['どちら'], ly: 'Hỏi nơi chốn ⇒ どこ. どちら (lịch sự) cũng đúng nên không đưa vào lựa chọn.' },
  { de: 'A：たんじょうびは（　）ですか。\nB：３がつ よっかです。', dung: 'いつ', ly: 'Hỏi thời điểm (ngày) ⇒ いつ.' },
  { de: 'A：この かばんは（　）ですか。\nB：３,６００えんです。', dung: 'いくら', ly: 'Hỏi giá ⇒ いくら.' },
  { de: 'A：いま（　）ですか。\nB：４じです。', dung: 'なんじ', ly: 'Hỏi giờ ⇒ なんじ. ４じ đọc よじ.' },
  { de: 'A：リンさんは（　）ですか。\nB：はたちです。', dung: 'なんさい', ly: 'Hỏi tuổi ⇒ なんさい (lịch sự hơn: おいくつ). はたち = 20 tuổi.' },
  { de: 'A：おくには（　）ですか。\nB：ベトナムです。', dung: 'どちら', ngoai: ['どこ'], ly: 'おくには どちらですか — cách hỏi lịch sự "bạn từ nước nào". どこ cũng hiểu được nên không đưa vào lựa chọn.' },
];

// ─── 5. Sắp xếp câu ─────────────────────────────────────────────
const SAP: Array<{ manh: string[]; dung: string[]; vi: string }> = [
  { manh: ['これは', 'わたしの', 'ほん', 'です'], dung: ['これはわたしのほんです'], vi: 'Đây là sách của tôi.' },
  { manh: ['リンさんは', 'ベトナム', 'じん', 'です'], dung: ['リンさんはベトナムじんです'], vi: 'Linh là người Việt Nam.' },
  { manh: ['ぎんこうは', '９じから', '３じまで', 'です'], dung: ['ぎんこうは９じから３じまでです'], vi: 'Ngân hàng mở từ 9 giờ đến 3 giờ.' },
  { manh: ['バスで', 'がっこうへ', 'いきます', 'わたしは'], dung: ['わたしはバスでがっこうへいきます', 'わたしはがっこうへバスでいきます'], vi: 'Tôi đi đến trường bằng xe buýt.' },
  { manh: ['この', 'かばんは', 'いくら', 'ですか'], dung: ['このかばんはいくらですか'], vi: 'Cái túi này bao nhiêu tiền?' },
  { manh: ['まいあさ', 'パンを', 'たべます', 'わたしは'], dung: ['わたしはまいあさパンをたべます', 'まいあさわたしはパンをたべます', 'わたしはパンをまいあさたべます'], vi: 'Mỗi sáng tôi ăn bánh mì.' },
];

function sinhDe(so: number): DeThi {
  const r = rng(1130 + so * 97);
  let id = 0;
  const c = (x: Omit<CauThi, 'id'>): CauThi => ({ id: String(++id), ...x }) as CauThi;

  const docK = xao(TU_DOC, r).slice(0, 6).map((t) => c({
    kieu: 'chon', de: `「${t.k}」の よみかたは どれですか。`,
    ...chon(t.doc, [...(t.bay ?? []), ...xao(TU_DOC.filter((x) => x.doc !== t.doc), r).map((x) => x.doc)], r),
    giaiThich: `${t.k} đọc là ${t.doc} — nghĩa: ${t.vi}.${t.bay?.length ? ` Bẫy: ${t.bay.join(', ')} là cách đọc sai hay gặp.` : ''}`, tu: [t.k],
  }));
  const vietK = xao(TU, r).slice(0, 6).map((t) => c({
    kieu: 'chon', de: `「${t.doc}」を かんじで かくと どれですか。`,
    ...chon(t.k, xao(TU.filter((x) => x.k !== t.k && x.doc !== t.doc), r).map((x) => x.k), r),
    giaiThich: `${t.doc} (${t.vi}) viết là ${t.k}. Các phương án còn lại là từ khác trong bài 1–3.`, tu: [t.k],
  }));
  const tien = xao(TIEN, r).slice(0, 3).map((n) => {
    const dung = `${docSo(n)} えん`;
    const tho = `${ngayTho(docSo(n))} えん`;
    const gan = [n + 100, n - 100, n * 10 >= 1_000_000 ? n + 1000 : n * 10].filter((x) => x > 0).map((x) => `${docSo(x)} えん`);
    return c({ kieu: 'chon', de: `「${n.toLocaleString('en-US')}円」の よみかたは どれですか。`, ...chon(dung, [tho, ...gan], r),
      giaiThich: `${n.toLocaleString('en-US')}円 = ${dung}. Tách 4 số cuối để đọc 万 (まん); nhớ biến âm 300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく · 3000 さんぜん · 8000 はっせん.`, tu: ['円'] });
  });
  const gio = xao(GIO, r).slice(0, 2).map(([h, m]) => {
    const dung = docGio(h, m);
    const nh = [GIO_SAI[h] ? dung.replace(/(ごぜん|ごご) \S+?じ/, (x) => `${x.split(' ')[0]} ${GIO_SAI[h]}`) : '', docGio((h + 1) % 24, m), docGio(h, m === 0 ? 30 : 0), docGio((h + 12) % 24, m)];
    return c({ kieu: 'chon', de: `「${h < 12 ? 'ごぜん' : 'ごご'} ${h % 12 === 0 ? 12 : h % 12}:${m === 30 ? '30' : '00'}」の よみかたは どれですか。`, ...chon(dung, nh, r),
      giaiThich: `= ${dung}. Giờ bất quy tắc: 4 giờ よじ, 7 giờ しちじ, 9 giờ くじ; :30 = はん (時 = じ).`, tu: ['時'] });
  });
  const ngayK = xao(Object.keys(NGAY).map(Number), r).slice(0, 1).map((d) => c({
    kieu: 'chon', de: `「${d}日（ngày ${d}）」の よみかたは どれですか。`, ...chon(NGAY[d]!, [...NGAY_SAI[d]!, ...Object.values(NGAY).filter((x) => x !== NGAY[d])], r),
    giaiThich: `Ngày ${d} đọc ${NGAY[d]}. Ngày 1–10, 14, 20, 24 đọc bất quy tắc — phải thuộc lòng.`, tu: ['日'] }));

  const troTu = xao(CAU_TRO, r).slice(0, 8).map((q) => c({
    kieu: 'chon', de: q.de, ...chon(q.dung, nhieuTro(q, r), r),
    giaiThich: `${q.vi} — ${q.ly}`, tu: [q.dung] }));
  const tuHoi = xao(CAU_HOI, r).slice(0, 2).map((q) => c({
    kieu: 'chon', de: q.de, ...chon(q.dung, xao(HOI.filter((x) => x !== q.dung && !(q.ngoai ?? []).includes(x)), r), r),
    giaiThich: `Điền ${q.dung}: ${q.ly}`, tu: [q.dung] }));
  const sap = xao(SAP, r).slice(0, 2).map((q) => c({
    kieu: 'sapXep', de: `Sắp xếp thành câu đúng: "${q.vi}"`, manh: xao(q.manh, r), dapAn: q.dung,
    giaiThich: `Câu đúng: ${q.dung[0]} — ${q.vi} Trật tự cơ bản: chủ đề は → (thời gian) → (phương tiện/nơi) → tân ngữ を → động từ / です.`, tu: [q.manh[0]!] }));

  return {
    id: `jpd113-fe-de-${so}`, nn: 'ja', kyThi: 'JPD', cap: 'JPD113', ten: `JPD113 · FE tự soạn · Đề ${so}`, thuTu: so,
    moTa: 'Đề luyện phần VIẾT cuối kỳ JPD113 (できる日本語 第1–3課), tự soạn theo cấu trúc đề trường: đọc/viết kanji, số–tiền–giờ–ngày, trợ từ, từ để hỏi, sắp xếp câu.',
    diemDat: 40, xepHang: true,
    phan: [
      { id: 'tu-vung', ten: 'Chữ & từ vựng 文字・語彙', kyNang: 'tu-vung', phut: 25, diemToiDa: 60, nhom: [
        { huongDan: 'Phần 1 — Chọn cách đọc đúng của chữ Hán.', cau: docK },
        { huongDan: 'Phần 2 — Chọn chữ Hán đúng cho từ viết bằng hiragana.', cau: vietK },
        { huongDan: 'Phần 3 — Chọn cách đọc đúng của số tiền, giờ, ngày.', cau: [...tien, ...gio, ...ngayK] },
      ] },
      { id: 'ngu-phap', ten: 'Ngữ pháp 文法', kyNang: 'ngu-phap', phut: 20, diemToiDa: 40, nhom: [
        { huongDan: 'Phần 4 — Chọn trợ từ đúng điền vào（　）.', cau: troTu },
        { huongDan: 'Phần 5 — Chọn từ để hỏi đúng điền vào（　）.', cau: tuHoi },
        { huongDan: 'Phần 6 — Sắp xếp các mảnh thành câu đúng.', cau: sap },
      ] },
    ],
  } as unknown as DeThi;
}


// ─── 6. SMALL TEST (kana + Bài 1 · Bài 2–3), 32 câu / 35 phút ─────────────────
const HIRA: Array<[string, string, string]> = [
  ['いぬ', 'inu', 'con chó'], ['ねこ', 'neko', 'con mèo'], ['さかな', 'sakana', 'con cá'], ['くるま', 'kuruma', 'xe ô tô'], ['がっこう', 'gakkou', 'trường học'],
  ['きって', 'kitte', 'tem thư'], ['おかあさん', 'okaasan', 'mẹ'], ['せんせい', 'sensei', 'giáo viên'], ['ひこうき', 'hikouki', 'máy bay'], ['でんしゃ', 'densha', 'tàu điện'],
  ['りんご', 'ringo', 'quả táo'], ['みず', 'mizu', 'nước'], ['しゃしん', 'shashin', 'ảnh chụp'], ['きょう', 'kyou', 'hôm nay'], ['ちょっと', 'chotto', 'một chút'],
  ['つくえ', 'tsukue', 'cái bàn'], ['じしょ', 'jisho', 'từ điển'], ['おにいさん', 'oniisan', 'anh trai'], ['ざっし', 'zasshi', 'tạp chí'], ['びょういん', 'byouin', 'bệnh viện'],
];
const KATA: Array<[string, string, string]> = [
  ['コーヒー', 'koohii', 'cà phê'], ['テレビ', 'terebi', 'tivi'], ['カメラ', 'kamera', 'máy ảnh'], ['ノート', 'nooto', 'vở'], ['ケーキ', 'keeki', 'bánh kem'],
  ['サッカー', 'sakkaa', 'bóng đá'], ['ベトナム', 'betonamu', 'Việt Nam'], ['タクシー', 'takushii', 'taxi'], ['ホテル', 'hoteru', 'khách sạn'], ['ラーメン', 'raamen', 'mì ramen'],
  ['ジュース', 'juusu', 'nước ép'], ['チーズ', 'chiizu', 'phô mai'], ['シャツ', 'shatsu', 'áo sơ mi'], ['パソコン', 'pasokon', 'máy tính'], ['ゲーム', 'geemu', 'trò chơi'],
  ['ピアノ', 'piano', 'đàn piano'], ['メール', 'meeru', 'thư điện tử'], ['スーパー', 'suupaa', 'siêu thị'], ['ベッド', 'beddo', 'giường'], ['フォーク', 'fooku', 'cái nĩa'],
];
/** Nhiễu romaji: bỏ phụ âm đôi (âm ngắt), rút nguyên âm dài (trường âm), đổi sh/ch/ts, đổi đục/trong ở chữ đầu. */
function romajiSai(r: string): string[] {
  const ds = [r.replace(/([kstpcgbdzfj])\1/, '$1'), r.replace(/(aa|ii|uu|ee|oo|ou)/, (x) => x[0]!), r.replace('sh', 's'), r.replace('ch', 't'), r.replace('ts', 's'),
    r.replace(/^[kgsztdhbp]/, (x) => ({ k: 'g', g: 'k', s: 'z', z: 's', t: 'd', d: 't', h: 'b', b: 'p', p: 'b' } as Record<string, string>)[x] ?? x)];
  return ds.filter((x) => x !== r);
}
const QUOC = [['ベトナム', 'Việt Nam'], ['にほん', 'Nhật Bản'], ['ちゅうごく', 'Trung Quốc'], ['かんこく', 'Hàn Quốc'], ['アメリカ', 'Mỹ'], ['タイ', 'Thái Lan']];

function sinhST(so: 1 | 2): DeThi {
  const r = rng(7300 + so * 131);
  let id = 0;
  const c = (x: Omit<CauThi, 'id'>): CauThi => ({ id: String(++id), ...x }) as CauThi;
  const romaji = (bang: Array<[string, string, string]>, n: number, loai: string) => xao(bang, r).slice(0, n).map(([k, ro, vi]) => c({
    kieu: 'chon', de: `「${k}」の ローマじ（romaji）は どれですか。`,
    ...chon(ro, [...romajiSai(ro), ...xao(bang.filter((x) => x[1] !== ro), r).map((x) => x[1])], r),
    giaiThich: `${k} = ${ro} (${vi}). ${loai}: chú ý âm ngắt っ/ッ (gấp đôi phụ âm), trường âm (ー hoặc nguyên âm kéo dài), shi/chi/tsu.`, tu: [k] }));
  let tuVung: CauThi[], nguPhap: CauThi[];
  if (so === 1) {
    tuVung = [...romaji(HIRA, 10, 'Hiragana'), ...romaji(KATA, 10, 'Katakana')];
    const bai1 = CAU_TRO.filter((q) => ['は', 'の', 'も', 'か'].includes(q.dung)).map((q) => c({
      kieu: 'chon', de: q.de, ...chon(q.dung, nhieuTro(q, r), r), giaiThich: `${q.vi} — ${q.ly}`, tu: [q.dung] }));
    const quoc = xao(QUOC, r).slice(0, 4).flatMap(([q, vi], i) => {
      const nguoi = i % 2 === 0;
      return [c({ kieu: 'chon', de: nguoi ? `${q}の ひとは ${q}（　）です。` : `${q}の ことばは ${q}（　）です。`,
        ...chon(nguoi ? 'じん' : 'ご', ['じん', 'ご', 'ひと', 'ごじん', 'の'].filter((x) => x !== (nguoi ? 'じん' : 'ご')), r),
        giaiThich: `Tên nước + じん (人) = người nước đó; tên nước + ご (語) = tiếng nước đó. ${q}${nguoi ? 'じん = người ' : 'ご = tiếng '}${vi}.`, tu: [nguoi ? '人' : '語'] })];
    });
    const hoi = CAU_HOI.filter((q) => ['なん', 'だれ', 'どちら'].includes(q.dung)).map((q) => c({
      kieu: 'chon', de: q.de, ...chon(q.dung, xao(HOI.filter((x) => x !== q.dung && !(q.ngoai ?? []).includes(x)), r), r), giaiThich: `Điền ${q.dung}: ${q.ly}`, tu: [q.dung] }));
    const sap = [SAP[1]!].map((q) => c({ kieu: 'sapXep', de: `Sắp xếp thành câu đúng: "${q.vi}"`, manh: xao(q.manh, r), dapAn: q.dung,
      giaiThich: `Câu đúng: ${q.dung[0]} — ${q.vi} Khung: ＿さんは ＿じんです。`, tu: [q.manh[0]!] }));
    nguPhap = [...bai1, ...quoc, ...hoi, ...sap].slice(0, 12);
  } else {
    const fe = sinhDe(10 + so);
    const tv = fe.phan[0]!.nhom.flatMap((n) => n.cau), np = fe.phan[1]!.nhom.flatMap((n) => n.cau);
    tuVung = [...tv, ...romaji(KATA, 2, 'Katakana')].map(({ id: _b, ...x }) => c(x));
    nguPhap = np.map(({ id: _b, ...x }) => c(x));
  }
  return {
    id: `jpd113-small-test-${so}`, nn: 'ja', kyThi: 'JPD', cap: 'JPD113-ST', thuTu: so,
    ten: so === 1 ? 'JPD113 · Small test 1 — Kana + Bài 1' : 'JPD113 · Small test 2 — Bài 2–3',
    moTa: so === 1 ? 'Bài kiểm tra nhỏ bấm giờ 35 phút (tự soạn theo cấu trúc): đọc Hiragana/Katakana (âm ngắt, trường âm, âm ghép) + Bài 1 (は・の・も・か, quốc tịch じん/ご, từ để hỏi).'
      : 'Bài kiểm tra nhỏ bấm giờ 35 phút (tự soạn theo cấu trúc): kanji, số–tiền–giờ–ngày, trợ từ, từ để hỏi, sắp xếp câu của Bài 2–3.',
    diemDat: 40, xepHang: true,
    phan: [
      { id: 'tu-vung', ten: so === 1 ? 'Chữ cái 文字' : 'Chữ & từ vựng 文字・語彙', kyNang: 'tu-vung', phut: 20, diemToiDa: 60, nhom: [{ huongDan: so === 1 ? 'Chọn cách viết romaji đúng.' : 'Chọn cách đọc / chữ đúng.', cau: tuVung }] },
      { id: 'ngu-phap', ten: 'Ngữ pháp 文法', kyNang: 'ngu-phap', phut: 15, diemToiDa: 40, nhom: [{ huongDan: 'Chọn từ đúng điền vào（　）, hoặc sắp xếp thành câu.', cau: nguPhap }] },
    ],
  } as unknown as DeThi;
}

const THU_MUC = path.join(process.cwd(), 'content/ctlanguage/de-thi');
for (let so = 1; so <= 4; so++) {
  const de = sinhDe(so);
  const loi = kiemDe(de);
  if (loi.length) throw new Error(`${de.id}: ${loi.slice(0, 8).join('; ')}`);
  fs.writeFileSync(path.join(THU_MUC, `${de.id}.json`), JSON.stringify(de, null, 2) + '\n');
  console.log(`✓ ${de.id}`);
}
for (const so of [1, 2] as const) {
  const de = sinhST(so);
  const loi = kiemDe(de);
  if (loi.length) throw new Error(`${de.id}: ${loi.slice(0, 8).join('; ')}`);
  fs.writeFileSync(path.join(THU_MUC, `${de.id}.json`), JSON.stringify(de, null, 2) + '\n');
  console.log(`✓ ${de.id}`);
}
