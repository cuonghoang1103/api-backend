/**
 * 02/12/2026 — sinh 12 đề thi nói JPD113 dạng "Questions with pictures" (đúng khuôn lớp học: tranh + thẻ thông tin,
 * giám khảo hỏi これは なんですか / いくらですか / なんじから なんじまでですか / やすみは なんようびですか / hồ sơ người).
 * Cách đọc SỐ TIỀN, GIỜ, TUỔI sinh bằng MÃ (bảng biến âm đóng) — không gõ tay — và có test ở sinh-jpd113-tranh.test.mts.
 *
 *   npx tsx scripts/ctlanguage/sinh-jpd113-tranh.mts          # ghi content/ctlanguage/de-thi-noi/jpd113-noi-de-11…22.json
 *                                                            # + khai prompt ảnh ai-dtn-jpd113-noi-de-N vào scripts/hinh/ai/de-thi-noi.json
 * Vẽ ảnh: VE_AI_CO=768 npx tsx scripts/hinh/ve-ai.mts --nhom de-thi-noi
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deNoiJpd, kiemDeNoi, type CauJpd, type NguonNoiJpd } from '../../src/services/ctlanguage/thiNoiThuan.ts';

// ─── Đọc số (kana) ─────────────────────────────────────────────
const DV = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const CHUC = ['', 'じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう'];
const TRAM = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const NGHIN = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];

/** 1…9999 ⇒ các cụm kana (cách nhau 1 dấu cách trong câu mẫu). */
function duoi1Van(x: number): string[] {
  const n = Math.floor(x / 1000), t = Math.floor((x % 1000) / 100), c = Math.floor((x % 100) / 10), d = x % 10;
  return [NGHIN[n], TRAM[t], CHUC[c], DV[d]].filter(Boolean);
}

/** Số nguyên 1…99.999.999 ⇒ cách đọc kana, mỗi cụm cách nhau dấu cách. 万 (まん) = tách 4 số cuối. */
export function docSo(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 99_999_999) throw new Error(`docSo: ngoài phạm vi ${n}`);
  const van = Math.floor(n / 10000), le = n % 10000;
  const cum: string[] = [];
  if (van) cum.push(`${duoi1Van(van).join('').replace(/^せん/, 'いっせん')}まん`); // 1000万 = いっせんまん
  if (le) cum.push(...duoi1Van(le));
  return cum.join(' ');
}

/** Giải thích tách 万 cho người Việt: 10,600 = 1万 + 600. */
export function tachVan(n: number): string {
  const van = Math.floor(n / 10000), le = n % 10000;
  if (!van) return `${n.toLocaleString('en-US')} < 1万 ⇒ đọc thẳng: ${docSo(n)}`;
  return `${n.toLocaleString('en-US')} = ${van}万（${docSo(van * 10000)}）${le ? ` + ${le.toLocaleString('en-US')}（${docSo(le)}）` : ''} — tách 4 số cuối: ${van}|${String(le).padStart(4, '0')}`;
}

const GIO = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
/** 0–23 giờ, phút 0 hoặc 30 ⇒ ごぜん/ごご + giờ (+ はん). */
export function docGio(h: number, m: 0 | 30): string {
  if (h < 0 || h > 23) throw new Error(`docGio: ${h}`);
  const buoi = h < 12 ? 'ごぜん' : 'ごご';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${buoi} ${GIO[h12]}${m === 30 ? 'はん' : ''}`;
}
export const vietGio = (h: number, m: 0 | 30) => `${h < 12 ? 'AM' : 'PM'} ${h % 12 === 0 ? 12 : h % 12}:${m === 30 ? '30' : '00'}`;

/** Tuổi 1–99 ⇒ 〜さい (biến âm いっさい/はっさい/じゅっさい; 20 = はたち). */
export function docTuoi(n: number): string {
  if (n === 20) return 'はたち';
  const c = Math.floor(n / 10), d = n % 10;
  const dv = d === 0 ? '' : ({ 1: 'いっ', 8: 'はっ' } as Record<number, string>)[d] ?? DV[d];
  const ch = c === 0 ? '' : CHUC[c];
  if (d === 0) return `${ch.replace(/じゅう$/, 'じゅっ')}さい`;
  return `${ch}${dv}さい`;
}

const THU: Record<string, { kana: string; vi: string }> = {
  getsu: { kana: 'げつようび', vi: 'thứ Hai' }, ka: { kana: 'かようび', vi: 'thứ Ba' }, sui: { kana: 'すいようび', vi: 'thứ Tư' },
  moku: { kana: 'もくようび', vi: 'thứ Năm' }, kin: { kana: 'きんようび', vi: 'thứ Sáu' }, do: { kana: 'どようび', vi: 'thứ Bảy' },
  nichi: { kana: 'にちようび', vi: 'Chủ nhật' },
};

// ─── Câu hỏi không tranh (về bản thân, Dekiru 第1–3課) ──────────
const KHONG: CauJpd[] = [
  { loi: 'おくには どちらですか。', hien: 'おくには どちらですか。', vi: 'Bạn đến từ nước nào?', mau: '（わたしは）ベトナムから きました。／ベトナムです。', dapAn: 'tên nước + です / から きました (trọn câu)' },
  { loi: 'おしごとは なんですか。', hien: 'おしごとは なんですか。', vi: 'Bạn làm nghề gì?', mau: 'わたしは がくせいです。', dapAn: 'nghề nghiệp (がくせい/かいしゃいん…) + です' },
  { loi: 'しゅみは なんですか。', hien: 'しゅみは なんですか。', vi: 'Sở thích của bạn là gì?', mau: 'しゅみは サッカーです。', dapAn: 'しゅみは + sở thích + です' },
  { loi: 'まいにち なんじに ねますか。', hien: 'まいにち なんじに ねますか。', vi: 'Mỗi ngày bạn đi ngủ lúc mấy giờ?', mau: 'じゅういちじに ねます。', dapAn: 'giờ + に ねます (đúng trợ từ に, đúng cách đọc giờ: よじ・しちじ・くじ)' },
  { loi: 'がっこうは なんじから なんじまでですか。', hien: 'がっこうは なんじから なんじまでですか。', vi: 'Trường học từ mấy giờ đến mấy giờ?', mau: 'ごぜん しちじから ごご ごじまでです。', dapAn: 'giờ + から + giờ + まで + です' },
  { loi: 'やすみは なんようびですか。', hien: 'やすみは なんようびですか。', vi: 'Ngày nghỉ của bạn là thứ mấy?', mau: 'やすみは どようびと にちようびです。', dapAn: 'thứ (〜ようび) + です; nhiều ngày nối bằng と' },
];

// ─── Mẫu câu hỏi về tranh ──────────────────────────────────────
const cauNaniDesuka = (ten: string, kana: string, vi: string): CauJpd => ({
  loi: 'これは なんですか。', hien: 'これは なんですか。', vi: 'Đây là cái gì?',
  mau: `それは ${kana}です。`, dapAn: `${kana} (${vi}) — nói trọn câu それは／これは ${kana}です。 (${ten})`,
});
const cauIkura = (kana: string, vi: string, gia: number, mo = true): CauJpd => ({
  loi: `つぎに、${mo ? `${kana}は ` : ''}いくらですか。`, hien: `つぎに、${mo ? `${kana}は ` : ''}いくらですか。`, vi: `Tiếp theo, ${vi} bao nhiêu tiền?`,
  mau: `${kana}は ${docSo(gia)} えんです。`,
  dapAn: `${gia.toLocaleString('en-US')}円 = ${docSo(gia)} えん. ${tachVan(gia)}. Sai biến âm (さんひゃく, はちせん, ろくひゃく…) ⇒ trừ điểm.`,
});
const cauDareNo = (kana: string, vi: string, chu: string): CauJpd => ({
  loi: `つぎに、これは だれの ${kana}ですか。`, hien: `つぎに、これは だれの ${kana}ですか。`, vi: `Tiếp theo, đây là ${vi} của ai?`,
  mau: `${chu}の ${kana}です。`, dapAn: `${chu} + の + ${kana} + です (đúng trợ từ の)`,
});
const cauDokoNo = (kana: string, vi: string, noi: string, noiVi: string): CauJpd => ({
  loi: `つぎに、これは どこの ${kana}ですか。`, hien: `つぎに、これは どこの ${kana}ですか。`, vi: `Tiếp theo, đây là ${vi} của đâu (nước/hãng nào)?`,
  mau: `${noi}の ${kana}です。`, dapAn: `${noi} (${noiVi}) + の ${kana}です`,
});
const cauGio = (noi: string, noiVi: string, h1: number, m1: 0 | 30, h2: number, m2: 0 | 30): CauJpd => ({
  loi: `つぎに、${noi}は なんじから なんじまでですか。`, hien: `つぎに、${noi}は なんじから なんじまでですか。`, vi: `Tiếp theo, ${noiVi} mở từ mấy giờ đến mấy giờ?`,
  mau: `${docGio(h1, m1)}から ${docGio(h2, m2)}までです。`,
  dapAn: `${vietGio(h1, m1)} – ${vietGio(h2, m2)} ⇒ ${docGio(h1, m1)}から ${docGio(h2, m2)}まで (đúng から/まで; 4 giờ = よじ, 7 giờ = しちじ, 9 giờ = くじ, :30 = はん)`,
});
const cauNghi = (noi: string, noiVi: string, thu: keyof typeof THU): CauJpd => ({
  loi: `つぎに、${noi}の やすみは なんようびですか。`, hien: `つぎに、${noi}の やすみは なんようびですか。`, vi: `Tiếp theo, ${noiVi} nghỉ vào thứ mấy?`,
  mau: `${THU[thu].kana}です。`, dapAn: `${THU[thu].kana} (${THU[thu].vi}) + です`,
});

type The = { so: number; chuDe: string; khong: number; moTa: string; prompt: string; the: string[]; cau: CauJpd[] };
const GIOI = { gioiThieu: 'では、この えを みて ください。', gioiThieuHien: 'では、この えを みて ください。\nNghĩa: Nào, hãy nhìn bức tranh này.' };
const PHONG = 'Flat vector illustration in the style of a Japanese language textbook (simple, clean outlines, bright flat colors, white background), no text, no letters, no numbers, no price tags anywhere in the image.';

const DS: The[] = [
  { so: 11, chuDe: 'Giày thể thao giá 8.600円', khong: 0,
    moTa: 'Tranh một đôi giày thể thao màu trắng sọc đỏ đặt trên kệ cửa hàng. Thẻ: アディダス・8,600円・ラムさん.',
    prompt: `A pair of white sneakers with red stripes on a small shop display shelf. ${PHONG}`,
    the: ['くつ（giày）', 'アディダス（Adidas）', '8,600円（えん）', 'ラムさんの くつ'],
    cau: [cauNaniDesuka('giày', 'くつ', 'giày'), cauIkura('くつ', 'đôi giày', 8600), cauDareNo('くつ', 'đôi giày', 'ラムさん')] },
  { so: 12, chuDe: 'Đồng hồ Thuỵ Sĩ giá 35.900円', khong: 1,
    moTa: 'Tranh một chiếc đồng hồ đeo tay dây xanh dương, mặt kim trắng. Thẻ: スイス・35,900円.',
    prompt: `A wristwatch with a blue strap and a white analog face, shown large in the center. ${PHONG}`,
    the: ['とけい（đồng hồ）', 'スイス（Thuỵ Sĩ）', '35,900円（えん）'],
    cau: [cauNaniDesuka('đồng hồ', 'とけい', 'đồng hồ'), cauIkura('とけい', 'chiếc đồng hồ', 35900), cauDokoNo('とけい', 'đồng hồ', 'スイス', 'Thuỵ Sĩ')] },
  { so: 13, chuDe: 'Túi xách giá 3.600円', khong: 2,
    moTa: 'Tranh một chiếc túi tote vải màu trắng quai xanh dương. Thẻ: 3,600円・ミンさん.',
    prompt: `A white canvas tote bag with blue handles, shown large in the center. ${PHONG}`,
    the: ['かばん（túi）', '3,600円（えん）', 'ミンさんの かばん'],
    cau: [cauNaniDesuka('túi', 'かばん', 'túi xách'), cauIkura('かばん', 'chiếc túi', 3600), cauDareNo('かばん', 'chiếc túi', 'ミンさん')] },
  { so: 14, chuDe: 'Cà vạt 4.700円 và quần 10.600円', khong: 3,
    moTa: 'Tranh hai món treo trong cửa hàng quần áo: cà vạt sọc xanh dương bên trái, quần dài màu xanh lá bên phải. Thẻ: ネクタイ 4,700円 (イタリア) · ズボン 10,600円.',
    prompt: `Inside a clothing shop: on the left a blue striped necktie hanging, on the right a pair of bright green trousers hanging. Two separate items clearly side by side. ${PHONG}`,
    the: ['ネクタイ（cà vạt）：4,700円（えん）・イタリア', 'ズボン（quần）：10,600円（えん）'],
    cau: [cauIkura('ネクタイ', 'cái cà vạt', 4700), cauIkura('ズボン', 'cái quần', 10600), cauDokoNo('ネクタイ', 'cà vạt', 'イタリア', 'Ý')] },
  { so: 15, chuDe: 'Rượu vang Pháp giá 13.800円', khong: 4,
    moTa: 'Tranh một chai rượu vang đỏ cạnh một ly rượu. Thẻ: フランス・13,800円.',
    prompt: `A dark bottle of red wine with a blank label next to a wine glass half filled with red wine. ${PHONG}`,
    the: ['ワイン（rượu vang）', 'フランス（Pháp）', '13,800円（えん）'],
    cau: [cauNaniDesuka('rượu vang', 'ワイン', 'rượu vang'), cauIkura('ワイン', 'chai rượu vang', 13800), cauDokoNo('ワイン', 'rượu vang', 'フランス', 'Pháp')] },
  { so: 16, chuDe: 'Tivi 49.800円 và máy tính xách tay 135.000円', khong: 5,
    moTa: 'Tranh cửa hàng điện máy: một chiếc tivi màn hình xanh bên trái, một máy tính xách tay mở bên phải. Thẻ: テレビ 49,800円 · パソコン 135,000円 (にほん).',
    prompt: `An electronics store counter: on the left a flat-screen TV with a light blue screen on a stand, on the right an open laptop computer. ${PHONG}`,
    the: ['テレビ（tivi）：49,800円（えん）', 'パソコン（máy tính）：135,000円（えん）・にほん'],
    cau: [cauIkura('テレビ', 'cái tivi', 49800), cauIkura('パソコン', 'máy tính xách tay', 135000), cauDokoNo('パソコン', 'máy tính', 'にほん', 'Nhật Bản')] },
  { so: 17, chuDe: 'Bánh kem dâu ở tiệm bánh Sakura 600円', khong: 0,
    moTa: 'Tranh một miếng bánh kem dâu (shortcake) trên đĩa trong tiệm bánh. Thẻ: さくらケーキや・600円・ごぜん じゅうじ〜ごご はちじ.',
    prompt: `A slice of Japanese strawberry shortcake with whipped cream and a red strawberry on top, on a small plate in a cute bakery. ${PHONG}`,
    the: ['ケーキ（bánh kem）：600円（えん）', 'さくらケーキや（tiệm bánh Sakura）', 'AM 10:00 – PM 8:00'],
    cau: [cauNaniDesuka('bánh kem', 'ケーキ', 'bánh kem dâu'), cauIkura('ケーキ', 'miếng bánh', 600), cauGio('さくらケーキや', 'tiệm bánh Sakura', 10, 0, 20, 0)] },
  { so: 18, chuDe: 'Cửa hàng tiện lợi: giờ mở cửa và ngày nghỉ', khong: 1,
    moTa: 'Tranh mặt tiền một cửa hàng tiện lợi (コンビニ) có cửa kính xanh. Thẻ: AM 6:00 – PM 11:30 · やすみ：すいようび.',
    prompt: `The front of a small Japanese convenience store with glass doors and a striped awning, a few shelves visible inside. ${PHONG}`,
    the: ['コンビニ（cửa hàng tiện lợi）', 'AM 6:00 – PM 11:30', 'やすみ（nghỉ）：すいようび'],
    cau: [cauNaniDesuka('cửa hàng tiện lợi', 'コンビニ', 'cửa hàng tiện lợi'), cauGio('コンビニ', 'cửa hàng tiện lợi', 6, 0, 23, 30), cauNghi('コンビニ', 'cửa hàng tiện lợi', 'sui')] },
  { so: 19, chuDe: 'Nhà thi đấu: giờ mở cửa và ngày nghỉ', khong: 2,
    moTa: 'Tranh bên trong nhà thi đấu (たいいくかん) có sàn gỗ và rổ bóng rổ. Thẻ: AM 5:00 – PM 6:30 · やすみ：げつようび.',
    prompt: `Inside a school gymnasium with a shiny wooden floor, a basketball hoop and big windows. ${PHONG}`,
    the: ['たいいくかん（nhà thi đấu）', 'AM 5:00 – PM 6:30', 'やすみ（nghỉ）：げつようび'],
    cau: [cauNaniDesuka('nhà thi đấu', 'たいいくかん', 'nhà thi đấu'), cauGio('たいいくかん', 'nhà thi đấu', 5, 0, 18, 30), cauNghi('たいいくかん', 'nhà thi đấu', 'getsu')] },
  { so: 20, chuDe: 'Thẻ hồ sơ: ナタポンさん', khong: 3,
    moTa: 'Tranh thẻ hồ sơ một nam sinh viên trẻ tóc ngắn, mặc áo thun, ôm quả bóng đá, đeo tai nghe. Thẻ: ナタポン・タイ・20さい・がくせい・しゅみ：サッカーと おんがく.',
    prompt: `A profile card portrait of a smiling young male university student with short black hair, wearing a T-shirt, holding a soccer ball, with headphones around his neck. ${PHONG}`,
    the: ['なまえ：ナタポン', 'くに：タイ', '20さい・がくせい', 'しゅみ：サッカーと おんがく'],
    cau: [
      { loi: 'この ひとの なまえは なんですか。', hien: 'この ひとの なまえは なんですか。', vi: 'Tên của người này là gì?', mau: 'ナタポンさんです。', dapAn: 'ナタポンさん + です (thêm さん khi nói về người khác)' },
      { loi: 'つぎに、ナタポンさんは なんさいですか。', hien: 'つぎに、ナタポンさんは なんさいですか。', vi: 'Tiếp theo, Natapon bao nhiêu tuổi?', mau: `${docTuoi(20)}です。`, dapAn: `20 tuổi = ${docTuoi(20)} (cách nói chuẩn; にじゅっさい / にじっさい cũng chấp nhận)` },
      { loi: 'つぎに、ナタポンさんの しゅみは なんですか。', hien: 'つぎに、ナタポンさんの しゅみは なんですか。', vi: 'Tiếp theo, sở thích của Natapon là gì?', mau: 'サッカーと おんがくです。', dapAn: 'サッカー と おんがく + です (nối hai danh từ bằng と)' },
    ] },
  { so: 21, chuDe: 'Thẻ hồ sơ: マリアさん', khong: 4,
    moTa: 'Tranh thẻ hồ sơ một nữ nhân viên công ty trẻ tóc nâu dài, mặc vest, đeo thẻ nhân viên, cầm cuốn sách nấu ăn. Thẻ: マリア・ブラジル・23さい・かいしゃいん・しゅみ：りょうり.',
    prompt: `A profile card portrait of a smiling young woman office worker with long brown hair, wearing a business suit and an employee ID badge, holding a cookbook. ${PHONG}`,
    the: ['なまえ：マリア', 'くに：ブラジル', '23さい・かいしゃいん', 'しゅみ：りょうり'],
    cau: [
      { loi: 'この ひとの おくには どちらですか。', hien: 'この ひとの おくには どちらですか。', vi: 'Người này đến từ nước nào?', mau: 'ブラジルです。', dapAn: 'ブラジル + です' },
      { loi: 'つぎに、マリアさんは なんさいですか。', hien: 'つぎに、マリアさんは なんさいですか。', vi: 'Tiếp theo, Maria bao nhiêu tuổi?', mau: `${docTuoi(23)}です。`, dapAn: `23 tuổi = ${docTuoi(23)}` },
      { loi: 'つぎに、マリアさんの おしごとは なんですか。', hien: 'つぎに、マリアさんの おしごとは なんですか。', vi: 'Tiếp theo, Maria làm nghề gì?', mau: 'かいしゃいんです。', dapAn: 'かいしゃいん (nhân viên công ty) + です' },
    ] },
  { so: 22, chuDe: 'Điện thoại 89.800円 và tai nghe 6.300円', khong: 5,
    moTa: 'Tranh quầy điện thoại: một chiếc điện thoại thông minh màu đen bên trái, một đôi tai nghe không dây trắng trong hộp bên phải. Thẻ: スマホ 89,800円 · イヤホン 6,300円・アメリカ.',
    prompt: `A phone shop counter: on the left a black smartphone standing upright, on the right a pair of white wireless earbuds in an open charging case. ${PHONG}`,
    the: ['スマホ（điện thoại）：89,800円（えん）', 'イヤホン（tai nghe）：6,300円（えん）・アメリカ'],
    cau: [cauIkura('スマホ', 'chiếc điện thoại', 89800), cauIkura('イヤホン', 'tai nghe', 6300), cauDokoNo('イヤホン', 'tai nghe', 'アメリカ', 'Mỹ')] },
];

const API = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const thuMuc = path.join(API, 'content/ctlanguage/de-thi-noi');
  const tepAnh = path.join(API, 'scripts/hinh/ai/de-thi-noi.json');
  const anh = JSON.parse(fs.readFileSync(tepAnh, 'utf8')) as Record<string, string>;
  for (const t of DS) {
    const slug = `ai-dtn-jpd113-noi-de-${t.so}`;
    const nguon: NguonNoiJpd = {
      cap: 'JPD113-NOI', so: t.so, chuDe: t.chuDe, khongTranh: [KHONG[t.khong]],
      // Câu đầu về tranh không mở bằng 「つぎに、」 (giám khảo vừa đưa tranh).
      tranh: { anh: slug, moTa: t.moTa, the: t.the, ...GIOI, cau: t.cau.map((c, i) => (i ? c : { ...c, loi: c.loi.replace(/^つぎに、/, ''), hien: c.hien.replace(/^つぎに、/, ''), vi: c.vi.replace(/^Tiếp theo, /, '').replace(/^./, (x) => x.toUpperCase()) })) },
    };
    const de = deNoiJpd(nguon);
    const loi = kiemDeNoi(de);
    if (loi.length) throw new Error(`${de.id}: ${loi.join('; ')}`);
    fs.writeFileSync(path.join(thuMuc, `${de.id}.json`), JSON.stringify(de, null, 2) + '\n');
    anh[slug] = t.prompt;
    console.log(`✓ ${de.id} — ${t.chuDe}`);
  }
  fs.writeFileSync(tepAnh, JSON.stringify(anh, null, 2) + '\n');
  console.log(`✓ khai ${DS.length} prompt ảnh vào scripts/hinh/ai/de-thi-noi.json`);
}
