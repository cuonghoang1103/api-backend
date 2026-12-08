/**
 * 08/12/2026 — PHỦ HẾT 71 ポイント của できる日本語 Bài 1–7 (JPD113 + JPD123) bằng CÂU HỎI TRANH trong đề thi nói.
 *
 *  1. Gắn `pt` (số ポイント) cho mọi câu hỏi tranh của đề cũ (jpd113-noi-de-1…22, jpd123-noi-de-1…6, dekiru-noi-b1…b7) —
 *     bảng `PT_CU` dưới đây, đọc đề rồi xếp tay theo mẫu câu mà câu hỏi bắt người thi dùng.
 *  2. Sinh đề MỚI cho các ポイント còn thiếu tranh + các tranh chủ app yêu cầu (bảng tầng khác nhau; hai người chỉ chỗ bằng
 *     ここ／そこ／あそこ và こちら／そちら／あちら; đồ vật gần–xa cho これ／それ／あれ・この／その／あの・だれの・どこの・いくら):
 *     jpd113-noi-de-23…29 (khuôn JPD113: 1 câu không tranh + 3 câu tranh) và jpd123-noi-de-7…22 (khuôn JPD123: câu ① có
 *     tranh + 2 câu không tranh, tác phong 10). Mỗi đề một ảnh `ai-dtn-<id>`, prompt khai vào scripts/hinh/ai/de-thi-noi.json.
 *     Ảnh chưa vẽ ⇒ app/web hiện `moTaAnh` + thẻ `the.goiY` (đủ để trả lời) — không vỡ.
 *
 *   npx tsx scripts/ctlanguage/sinh-de-noi-phu-pt.mts
 * Vẽ ảnh (Mac, agy đăng nhập, R2 THẬT): VE_AI_CO=768 npx tsx scripts/hinh/ve-ai.mts --nhom de-thi-noi
 * Kiểm phủ: npx tsx --test src/services/ctlanguage/thiNoiThuan.test.ts (test "mọi ポイント 1–71 có câu hỏi tranh").
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deNoiJpd, kiemDeNoi, type CauJpd, type DeNoi, type NguonNoiJpd } from '../../src/services/ctlanguage/thiNoiThuan.ts';
import { TALK_QUESTIONS } from '../../frontend/src/app/tech-trends/on-thi-jpd113/data/speaking.ts';
import { docSo } from './sinh-jpd113-tranh.mts';

const API = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const THU_MUC = path.join(API, 'content/ctlanguage/de-thi-noi');
const TEP_ANH = path.join(API, 'scripts/hinh/ai/de-thi-noi.json');

/* ── 1. pt cho câu hỏi tranh của đề cũ (theo thứ tự các câu tranh trong đề; [] = không gắn) ── */
export const PT_CU: Record<string, number[][]> = {
  'jpd113-noi-de-1': [[3, 4], [3], [1, 2]],
  'jpd113-noi-de-2': [[7], [8, 14], [8, 11]],
  'jpd113-noi-de-3': [[9], [9], [9]],
  'jpd113-noi-de-4': [[9], [21], []],
  'jpd113-noi-de-5': [[10], [11], [11]],
  'jpd113-noi-de-6': [[], [16, 18], [16, 18]],
  'jpd113-noi-de-7': [[21], [21], [20]],
  'jpd113-noi-de-8': [[9], [18], []],
  'jpd113-noi-de-9': [[9], [1, 2], [18]],
  'jpd113-noi-de-10': [[17], [31], [19]],
  'jpd113-noi-de-11': [[7], [11], [14]],
  'jpd113-noi-de-12': [[7], [11], [13]],
  'jpd113-noi-de-13': [[7], [11], [14]],
  'jpd113-noi-de-14': [[11], [11], [13]],
  'jpd113-noi-de-15': [[7], [11], [13]],
  'jpd113-noi-de-16': [[11], [11], [13]],
  'jpd113-noi-de-17': [[7], [11], [21]],
  'jpd113-noi-de-18': [[7], [21], []],
  'jpd113-noi-de-19': [[7], [21], []],
  'jpd113-noi-de-20': [[3, 4], [3], [4, 5]],
  'jpd113-noi-de-21': [[3, 4], [3], [3, 4]],
  'jpd113-noi-de-22': [[11], [11], [13]],
  'jpd123-noi-de-1': [[61]],
  'jpd123-noi-de-2': [[64]],
  'jpd123-noi-de-3': [[30, 31]],
  'jpd123-noi-de-4': [[32]],
  'jpd123-noi-de-5': [[61]],
  'jpd123-noi-de-6': [[55, 56]],
  'dekiru-noi-b1-1': [[3, 4], [1, 2], [6, 2]],
  'dekiru-noi-b1-2': [[3, 4], [3, 4], [3, 1]],
  'dekiru-noi-b2-1': [[9], [8, 13, 11], [8, 14]],
  'dekiru-noi-b2-2': [[12], [8, 13, 11], [10]],
  'dekiru-noi-b3-1': [[19, 16], [18], [21]],
  'dekiru-noi-b3-2': [[20, 21], [17, 20], [17]],
  'dekiru-noi-b4-1': [[29, 30, 31], [28], [32, 25]],
  'dekiru-noi-b4-2': [[26, 24, 33], [24], [33]],
  'dekiru-noi-b5-1': [[46, 42, 37], [45, 37], [38]],
  'dekiru-noi-b5-2': [[39], [37, 44, 47], [41]],
  'dekiru-noi-b6-1': [[53], [55, 56], [48, 49]],
  'dekiru-noi-b6-2': [[51], [52], [48, 49]],
  'dekiru-noi-b7-1': [[61], [64], [68, 64]],
  'dekiru-noi-b7-2': [[62], [71, 64], [67]],
};

/** Gắn pt vào các câu hỏi tranh (theo thứ tự). Ném nếu số câu tranh lệch bảng. */
export function ganPt(de: DeNoi, bang: number[][]): DeNoi {
  const cau = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.kieu === 'hoi' && x.b.anh && !x.b.khongCham);
  if (cau.length !== bang.length) throw new Error(`${de.id}: ${cau.length} câu tranh ≠ ${bang.length} dòng PT_CU`);
  const buoc = de.buoc.map((b) => ({ ...b }));
  cau.forEach((x, k) => {
    const { pt: _cu, ...con } = buoc[x.i]!;
    buoc[x.i] = bang[k]!.length ? { ...con, pt: bang[k]! } : con;
  });
  return { ...de, buoc };
}

/* ── 2. Đề mới ─────────────────────────────────────────────────────── */

const PHONG = 'Flat vector illustration in the style of a Japanese language textbook (simple, clean outlines, bright flat colors, white background), no text, no letters, no numbers, no signs with writing anywhere in the image.';
const HAI_NGUOI = 'Two clearly different young adults: person A wears a bright RED shirt, person B wears a bright BLUE shirt.';
const GIOI = { gioiThieu: 'では、この えを みて ください。', gioiThieuHien: 'では、この えを みて ください。\nNghĩa: Nào, hãy nhìn bức tranh này.' };
const GIOI_123 = { gioiThieu: 'まず、この 絵を 見て ください。', gioiThieuHien: 'まず、この 絵（え）を 見て ください。\nNghĩa: Trước tiên, hãy nhìn bức tranh này.' };

const c = (loi: string, vi: string, mau: string, dapAn: string, pt: number[], hien = loi): CauJpd => ({ loi, hien, vi, mau, dapAn, pt });

// Câu không tranh JPD113 = ngân hàng THẬT của môn (speaking.ts) — như sinh-jpd113-tranh.mts.
const HO_SO: Record<string, string> = { name: 'グエン', country: 'ベトナム', job: 'がくせい', birthday: 'さんがつ よっか', hobby: 'サッカー', wake: 'ろくじ', sleep: 'じゅういちじ', breakfast: 'パン', weekend: 'えいがを みます', transport: 'バイク' };
const cauThat = (n: number): CauJpd => {
  const q = TALK_QUESTIONS.find((x) => x.n === n)!;
  const mau = q.answer.replace(/\{\{(\w+)\}\}/g, (_, k: string) => HO_SO[k] ?? k);
  return { loi: q.jp, hien: q.jp, vi: q.vi, mau, dapAn: `Trả lời đúng câu được hỏi, trọn câu です/ます (mẫu: ${mau})${q.note ? `. ${q.note}` : ''}`.slice(0, 400) };
};

interface DeMoi { cap: 'JPD113-NOI' | 'JPD123-NOI'; so: number; chuDe: string; khong: CauJpd[]; moTa: string; prompt: string; the: string[]; cau: CauJpd[] }

const TANG = 'Floor readings: 1階 いっかい · 2階 にかい · 3階 さんがい · 4階 よんかい · 5階 ごかい · 6階 ろっかい · 地下1階 ちか いっかい.';

export const DE_113: DeMoi[] = [
  { cap: 'JPD113-NOI', so: 23, chuDe: 'Bảng tầng さくらデパート (tầng hầm + 6 tầng)', khong: [cauThat(2)],
    moTa: 'Mặt cắt một trung tâm mua sắm có tầng hầm và 6 tầng nổi, thang máy chạy dọc bên phải. Từ dưới lên: tầng hầm (dưới mặt đất) là siêu thị có rau quả; tầng 1 bày giày; tầng 2 túi xách; tầng 3 đồng hồ; tầng 4 máy ảnh; tầng 5 hiệu sách; tầng 6 nhà hàng có bàn ăn.',
    prompt: `A bright cutaway front view of a department store building with one basement level clearly underground below a green grass line, and six floors above ground, a glass elevator shaft running up the right side. From bottom to top: basement = supermarket shelves with fruits and vegetables; 1st floor = racks of shoes; 2nd floor = handbags on shelves; 3rd floor = wristwatches and wall clocks in glass cases; 4th floor = cameras on display; 5th floor = bookstore shelves full of books; 6th floor = restaurant tables with plates and lamps. Each floor is visually distinct. ${PHONG}`,
    the: ['B1（ちか いっかい）：スーパー', '1かい：くつ', '2かい：かばん', '3かい：とけい', '4かい：カメラ', '5かい：ほんや', '6かい：レストラン'],
    cau: [
      c('カメラうりばは なんがいですか。', 'Quầy máy ảnh ở tầng mấy?', 'カメラうりばは よんかいです。', '4階 = よんかい + です (không nói よかい / しかい)', [9]),
      c('つぎに、レストランは なんがいですか。', 'Tiếp theo, nhà hàng ở tầng mấy?', 'レストランは ろっかいです。', '6階 = ろっかい (biến âm) + です', [9]),
      c('つぎに、スーパーは なんがいですか。', 'Tiếp theo, siêu thị ở tầng mấy?', 'スーパーは ちか いっかいです。', 'Tầng hầm 1 = ちか いっかい + です (đúng 地下)', [9]),
    ] },
  { cap: 'JPD113-NOI', so: 24, chuDe: 'Bảng tầng ひかりビル — ATM, 100円ショップ, nhà vệ sinh', khong: [cauThat(5)],
    moTa: 'Mặt cắt toà nhà ひかりビル có tầng hầm và 6 tầng nổi, thang máy bên trái. Từ dưới lên: tầng hầm là quán giải khát (bàn nhỏ, tách cà phê); tầng 1 quầy thông tin + máy ATM; tầng 2 cửa hàng 100 yên (rổ đồ lặt vặt); tầng 3 quần áo (quần, áo phông); tầng 4 máy tính và điện thoại; tầng 5 hiệu sách; tầng 6 nhà hàng. Biểu tượng nhà vệ sinh có ở tầng 3 và tầng 6.',
    prompt: `A cutaway front view of a small shopping building with one basement level below a grass line and six floors above, an elevator shaft on the LEFT side. From bottom to top: basement = small coffee shop with round tables and coffee cups; 1st floor = information counter with a staff member and an ATM cash machine; 2nd floor = discount variety store with baskets of small goods; 3rd floor = clothing (trousers and T-shirts on racks) plus a restroom door with a simple male/female pictogram; 4th floor = laptops and mobile phones on display tables; 5th floor = bookstore shelves; 6th floor = restaurant tables plus a restroom door with the same pictogram. ${PHONG}`,
    the: ['B1：きっさてん', '1かい：インフォメーション・ATM', '2かい：100円（ひゃくえん）ショップ', '3かい：ふく（ズボン・Tシャツ）・トイレ', '4かい：パソコン・けいたいでんわ', '5かい：ほんや', '6かい：レストラン・トイレ'],
    cau: [
      c('すみません、100えんショップは なんがいですか。', 'Xin lỗi, cửa hàng 100 yên ở tầng mấy?', '100えんショップは にかいです。', '2階 = にかい + です', [9], 'すみません、100円（ひゃくえん）ショップは 何階（なんがい）ですか。'),
      c('つぎに、パソコンうりばは なんがいですか。', 'Tiếp theo, quầy máy tính ở tầng mấy?', 'パソコンうりばは よんかいです。', '4階 = よんかい + です', [9]),
      c('つぎに、トイレは なんがいですか。', 'Tiếp theo, nhà vệ sinh ở tầng mấy?', 'トイレは さんがいと ろっかいです。', 'Hai tầng: 3階 さんがい と 6階 ろっかい — nối hai danh từ bằng と', [9, 5]),
    ] },
  { cap: 'JPD113-NOI', so: 25, chuDe: 'Hai người trong cửa hàng — ここ／そこ／あそこ', khong: [cauThat(8)],
    moTa: 'Bên trong một tầng cửa hàng. Người áo ĐỎ (A — là bạn) đứng ngay cạnh quầy giày ở phía trước bên trái. Người áo XANH (B — giám khảo) đứng ngay cạnh quầy túi xách ở phía trước bên phải, cách A vài bước. Ở rất xa phía cuối cửa hàng, xa cả hai người, là cửa thang máy và cửa nhà vệ sinh.',
    prompt: `Inside one floor of a store, seen from the front. ${HAI_NGUOI} Person A (red) stands right next to a shoe display rack in the front-left. Person B (blue) stands right next to a handbag display shelf in the front-right, a few steps away from A, and B is turned toward A as if asking a question. Far away at the back wall, clearly distant from both people, there is an elevator door and a restroom door with a simple pictogram. ${PHONG}`,
    the: ['A（áo ĐỎ）= あなた · B（áo XANH）= せんせい（giám khảo）', 'A の そば（cạnh bạn）：くつうりば', 'B の そば（cạnh giám khảo）：かばんうりば', 'とおく（xa cả hai）：エレベーター・トイレ'],
    cau: [
      c('すみません、くつうりばは どこですか。', 'Xin lỗi, quầy giày ở đâu?', 'ここです。', 'Quầy giày ở cạnh NGƯỜI NÓI (bạn, A) ⇒ ここです (くつうりばは ここです).', [9]),
      c('つぎに、かばんうりばは どこですか。', 'Tiếp theo, quầy túi xách ở đâu?', 'そこです。', 'Quầy túi ở cạnh NGƯỜI NGHE (giám khảo, B) ⇒ そこです.', [9]),
      c('つぎに、エレベーターは どこですか。', 'Tiếp theo, thang máy ở đâu?', 'あそこです。', 'Thang máy xa cả hai người ⇒ あそこです.', [9]),
    ] },
  { cap: 'JPD113-NOI', so: 26, chuDe: 'Nhân viên quầy thông tin — こちら／そちら／あちら', khong: [cauThat(12)],
    moTa: 'Bạn là nhân viên mặc đồng phục ĐỎ (A) đứng ở quầy thông tin; ngay sau lưng bạn là thang cuốn. Khách mặc áo XANH (B — giám khảo) đứng trước quầy; ngay cạnh khách là quầy thu ngân (レジ). Ở rất xa phía cuối tầng là thang máy.',
    prompt: `Inside a department store floor. A store clerk (person A) in a bright RED uniform stands behind an information counter; directly behind the clerk is an escalator. A customer (person B) in a bright BLUE shirt stands in front of the counter; right next to the customer is a cash register checkout counter. Far away at the back of the floor, distant from both, is an elevator door. ${PHONG}`,
    the: ['A（đồng phục ĐỎ）= あなた（てんいん）· B（áo XANH）= きゃく（giám khảo）', 'A の そば：エスカレーター', 'B の そば：レジ', 'とおく：エレベーター', 'てんいん ⇒ こちら／そちら／あちら（lịch sự）'],
    cau: [
      c('すみません、エスカレーターは どちらですか。', 'Xin lỗi, thang cuốn ở phía nào ạ?', 'エスカレーターは こちらです。', 'Nhân viên nói lịch sự; cạnh bạn ⇒ こちらです (ここです đúng vị trí nhưng kém lịch sự).', [9]),
      c('つぎに、レジは どちらですか。', 'Tiếp theo, quầy thu ngân ở phía nào?', 'レジは そちらです。', 'Cạnh khách (người nghe) ⇒ そちらです.', [9]),
      c('つぎに、エレベーターは どちらですか。', 'Tiếp theo, thang máy ở phía nào?', 'エレベーターは あちらです。', 'Xa cả hai ⇒ あちらです.', [9]),
    ] },
  { cap: 'JPD113-NOI', so: 27, chuDe: 'Đồ vật gần–xa — これ／それ／あれ, だれの, いくら', khong: [cauThat(3)],
    moTa: 'Người áo ĐỎ (A — bạn) cầm một chiếc kim từ điển điện tử trên tay. Người áo XANH (B — giám khảo) đứng cạnh, cầm một chiếc đồng hồ đeo tay. Ở xa phía sau, trên một chiếc bàn trưng bày, có một máy tính xách tay.',
    prompt: `Two people standing in a shop. ${HAI_NGUOI} Person A (red) holds a small electronic dictionary device in their hands, close to their own body. Person B (blue) stands beside A and holds a wristwatch in their hand, pointing at A's device with the other hand. Far in the background, on a display table distant from both, there is an open laptop computer. ${PHONG}`,
    the: ['A（bạn, áo ĐỎ）の て：でんしじしょ・18,000円（えん）', 'B（giám khảo, áo XANH）の て：とけい・やまださんの', 'とおく：パソコン・98,000円（えん）'],
    cau: [
      c('それは なんですか。', 'Cái đó (trên tay bạn) là gì?', 'これは でんしじしょです。', 'Vật trong tay NGƯỜI TRẢ LỜI ⇒ これは… (giám khảo nói それ thì bạn đáp これ).', [7]),
      c('つぎに、これは だれの とけいですか。', 'Tiếp theo, cái này (trên tay giám khảo) là đồng hồ của ai?', 'それは やまださんの とけいです。', 'Vật gần người hỏi ⇒ それは + やまださん の とけいです (đúng trợ từ の).', [14, 7]),
      c('つぎに、あれは いくらですか。', 'Tiếp theo, cái kia (máy tính ở xa) bao nhiêu tiền?', `あれは ${docSo(98000)} えんです。`, `98,000円 = ${docSo(98000)} えん (きゅうまん + はっせん; không nói はちせん).`, [11, 7]),
    ] },
  { cap: 'JPD113-NOI', so: 28, chuDe: 'この／その／あの — どこの, いくら, 〜語で', khong: [cauThat(17)],
    moTa: 'Người áo ĐỎ (A — bạn) cầm một chiếc ví da màu nâu. Người áo XANH (B — giám khảo) cầm một chiếc áo phông trắng. Ở xa phía sau, trong tủ kính, có một chiếc máy ảnh.',
    prompt: `Two people in a shop. ${HAI_NGUOI} Person A (red) holds a brown leather wallet close to their body. Person B (blue) holds up a plain white T-shirt. Far in the background, distant from both, a camera sits inside a glass display case. ${PHONG}`,
    the: ['A（bạn）の そば：さいふ・イタリアの', 'B（giám khảo）の そば：シャツ・1,500円（えん）', 'とおく：カメラ・にほんの', 'さいふ ＝ ví（tiếng Việt）'],
    cau: [
      c('その さいふは どこの さいふですか。', 'Chiếc ví đó (của bạn) là ví của nước nào?', 'この さいふは イタリアの さいふです。', 'Ví gần bạn ⇒ この さいふ; xuất xứ ⇒ イタリアの さいふです.', [8, 13]),
      c('つぎに、この シャツは いくらですか。', 'Tiếp theo, chiếc áo này (giám khảo cầm) bao nhiêu tiền?', `その シャツは ${docSo(1500)} えんです。`, `Gần người hỏi ⇒ その シャツ; 1,500円 = ${docSo(1500)} えん.`, [8, 11]),
      c('つぎに、「さいふ」は ベトナムごで なんですか。', 'Tiếp theo, "さいふ" tiếng Việt là gì?', '「ví」です。', '「さいふ」は ベトナム語で 「ví」です (～語で なんですか ⇒ 「X」です).', [15], 'つぎに、「さいふ」は ベトナム語（ご）で 何（なん）ですか。'),
    ] },
  { cap: 'JPD113-NOI', so: 29, chuDe: 'Cuối tuần của サラさん — 〜や〜など, どこも, Vません', khong: [cauThat(15)],
    moTa: 'Tranh hai ô cuối tuần của cô サラ. Ô thứ Bảy: サラ chơi tennis, xách túi mua sắm, và xem phim ở rạp. Ô Chủ nhật: サラ ngủ ở nhà cả ngày, không đi đâu. Góc dưới: bàn ăn sáng trống, không có đồ ăn (サラ không ăn sáng).',
    prompt: `A two-panel picture of one young woman's weekend. Left panel (Saturday): the same woman playing tennis, then carrying shopping bags, then watching a movie in a cinema — three small scenes. Right panel (Sunday): the same woman sleeping at home in bed all day, curtains closed. A small inset at the bottom shows an empty breakfast table with an empty plate and no food. ${PHONG}`,
    the: ['サラさんの しゅうまつ', 'どようび：テニス・かいもの・えいが', 'にちようび：どこも いきません（うちで ねます）', 'あさごはん：たべません'],
    cau: [
      c('サラさんは どようび、なにを しますか。', 'Thứ Bảy chị Sara làm gì?', 'テニスや かいものなどを します。', 'Liệt kê không hết ⇒ N1 や N2 など を します (ポイント 22).', [22, 18]),
      c('つぎに、にちようび、どこへ いきますか。', 'Tiếp theo, Chủ nhật chị ấy đi đâu?', 'どこも いきません。', 'Không đi đâu cả ⇒ どこ（へ）も いきません (ポイント 23).', [23, 17]),
      c('つぎに、サラさんは あさごはんを たべますか。', 'Tiếp theo, chị Sara có ăn sáng không?', 'いいえ、たべません。', 'Câu có/không ⇒ いいえ + Vません (ポイント 16).', [16]),
    ] },
];

// Câu không tranh JPD123 (Bài 4–7) — chủ đề bản thân / quê / sở thích / dự định như đề trường; mỗi đề hai câu.
const K = (loi: string, hien: string, vi: string, mau: string, dapAn: string): CauJpd => ({ loi, hien, vi, mau, dapAn });
const KHONG_123: CauJpd[] = [
  K('ベトナムの 夏は どうですか。', 'ベトナムの 夏（なつ）は どうですか。', 'Mùa hè ở Việt Nam thế nào?', 'とても あついです。そして、雨が 多いです。', 'どうですか ⇒ trả lời bằng tính từ (あついです); khuyến khích thêm そして.'),
  K('あなたの 学校は どんな 学校ですか。', 'あなたの 学校（がっこう）は どんな 学校ですか。', 'Trường bạn là trường như thế nào?', '大きい 学校です。そして、きれいです。', 'どんな N ⇒ A ＋ N です (大きい 学校です).'),
  K('うちから 学校まで 何で 行きますか。', 'うちから 学校（がっこう）まで 何（なに）で 行（い）きますか。', 'Từ nhà đến trường bạn đi bằng gì?', 'バイクで 行きます。', 'Phương tiện + で 行きます (đi bộ: 歩いて 行きます).'),
  K('ハノイは ベトナムの どこですか。', 'ハノイは ベトナムの どこですか。', 'Hà Nội ở đâu của Việt Nam?', 'ベトナムの 北です。', 'N（nước）の 北／南／真ん中 です.'),
  K('きのう、何を しましたか。', 'きのう、何（なに）を しましたか。', 'Hôm qua bạn đã làm gì?', 'うちで 日本語を べんきょうしました。', 'Quá khứ Vました; nơi làm việc dùng で.'),
  K('先週の 週末、どこかへ 行きましたか。', '先週（せんしゅう）の 週末（しゅうまつ）、どこかへ 行（い）きましたか。', 'Cuối tuần trước bạn có đi đâu không?', 'はい、こうえんへ 行きました。', 'はい ＋ N へ 行きました ／ いいえ、どこも 行きませんでした.'),
  K('どんな 食べ物が 好きですか。', 'どんな 食（た）べ物（もの）が 好（す）きですか。', 'Bạn thích món ăn như thế nào?', 'あまい 食べ物が 好きです。', 'A ＋ 食べ物 が 好きです (trợ từ が).'),
  K('夏休みに 何を したいですか。', '夏休（なつやす）みに 何（なに）を したいですか。', 'Nghỉ hè bạn muốn làm gì?', 'りょこうを したいです。', 'V(bỏ ます)たいです.'),
  K('日本の 料理と ベトナムの 料理と どちらが 好きですか。', '日本（にほん）の 料理（りょうり）と ベトナムの 料理と どちらが 好きですか。', 'Món Nhật và món Việt, bạn thích món nào hơn?', 'ベトナムの 料理の ほうが 好きです。', 'N の ほうが 好きです (どちらも 好きです cũng được).'),
  K('ベトナムで 何月が いちばん さむいですか。', 'ベトナムで 何月（なんがつ）が いちばん さむいですか。', 'Ở Việt Nam tháng mấy lạnh nhất?', '一月が いちばん さむいです。', '～月 が いちばん さむいです.'),
  K('家族で だれが いちばん いそがしいですか。', '家族（かぞく）で だれが いちばん いそがしいですか。', 'Trong gia đình ai bận nhất?', '父が いちばん いそがしいです。', 'N が いちばん A です (nói về bố mình: 父).'),
  K('今週の 土曜日、いっしょに カラオケに 行きませんか。', '今週（こんしゅう）の 土曜日（どようび）、いっしょに カラオケに 行きませんか。', 'Thứ Bảy tuần này đi karaoke cùng không?', 'いいですね。行きましょう。', 'Nhận lời: いいですね。V ましょう。Từ chối khéo: すみません、土曜日は ちょっと…'),
  K('もう ばんごはんを 食べましたか。', 'もう ばんごはんを 食（た）べましたか。', 'Bạn đã ăn tối chưa?', 'いいえ、まだです。', 'はい、もう 食べました ／ いいえ、まだです (không nói まだ食べませんでした).'),
  K('あなたの へやに 何が ありますか。', 'あなたの へやに 何（なに）が ありますか。', 'Trong phòng bạn có gì?', 'つくえと ベッドが あります。', 'N（nơi）に N が あります.'),
  K('毎日 何で 日本語を べんきょうしますか。', '毎日（まいにち） 何（なに）で 日本語（にほんご）を べんきょうしますか。', 'Hằng ngày bạn học tiếng Nhật bằng gì?', 'パソコンで べんきょうします。', 'N（dụng cụ）で V ます.'),
  K('きのうの 天気は どうでしたか。', 'きのうの 天気（てんき）は どうでしたか。', 'Thời tiết hôm qua thế nào?', 'いい 天気でした。', 'Quá khứ: いい天気でした ／ あつかったです.'),
  K('先週の 日曜日、だれと 何を しましたか。', '先週（せんしゅう）の 日曜日（にちようび）、だれと 何（なに）を しましたか。', 'Chủ nhật tuần trước bạn đã làm gì với ai?', '友だちと えいがを 見ました。', 'N（người）と V ました.'),
  K('あなたの 町に 何が ありますか。', 'あなたの 町（まち）に 何（なに）が ありますか。', 'Ở thành phố bạn có gì?', '大きい こうえんが あります。', 'N に N が あります.'),
  K('ハノイから ダナンまで 飛行機で どのくらいですか。', 'ハノイから ダナンまで 飛行機（ひこうき）で どのくらいですか。', 'Từ Hà Nội đến Đà Nẵng đi máy bay mất bao lâu?', '一時間ぐらいです。', '～時間／～分（ぐらい）です.'),
  K('誕生日に 何が ほしいですか。', '誕生日（たんじょうび）に 何（なに）が ほしいですか。', 'Sinh nhật bạn muốn có gì?', 'とけいが ほしいです。', 'N が ほしいです.'),
  K('日本で どこへ 行きたいですか。どうしてですか。', '日本（にほん）で どこへ 行（い）きたいですか。どうしてですか。', 'Ở Nhật bạn muốn đi đâu? Tại sao?', '京都へ 行きたいです。古い お寺を 見たいですから。', 'N へ 行きたいです ＋ lý do ～から.'),
  K('スポーツと 音楽と どちらが 好きですか。', 'スポーツと 音楽（おんがく）と どちらが 好（す）きですか。', 'Thể thao và âm nhạc, bạn thích cái nào hơn?', '音楽の ほうが 好きです。', 'N の ほうが 好きです.'),
  K('あした、やくそくが ありますか。', 'あした、やくそくが ありますか。', 'Ngày mai bạn có hẹn không?', 'はい、友だちと やくそくが あります。', 'はい、あります ／ いいえ、ありません (N が あります).'),
  K('ベトナムで 何が いちばん おいしいですか。', 'ベトナムで 何（なに）が いちばん おいしいですか。', 'Ở Việt Nam món gì ngon nhất?', 'フォーが いちばん おいしいです。', 'N が いちばん A です.'),
  K('休みの 日、だれと 何を しますか。', '休（やす）みの 日（ひ）、だれと 何（なに）を しますか。', 'Ngày nghỉ bạn làm gì với ai?', '家族と 買い物を します。', 'N（người）と V ます.'),
  K('あなたの 国の 冬は さむいですか。', 'あなたの 国（くに）の 冬（ふゆ）は さむいですか。', 'Mùa đông ở nước bạn có lạnh không?', 'いいえ、あまり さむくないです。', 'はい、とても さむいです ／ いいえ、あまり さむくないです.'),
  K('日本語の べんきょうは どうですか。', '日本語（にほんご）の べんきょうは どうですか。', 'Việc học tiếng Nhật thế nào?', 'むずかしいですが、おもしろいです。', 'Hai ý ngược nhau nối bằng ～が、～.'),
  K('きのう、何か 買いましたか。', 'きのう、何（なに）か 買（か）いましたか。', 'Hôm qua bạn có mua gì không?', 'いいえ、何も 買いませんでした。', 'はい、N を 買いました ／ いいえ、何も 買いませんでした.'),
  K('今、ハノイは さむいですか。', '今（いま）、ハノイは さむいですか。', 'Bây giờ Hà Nội có lạnh không?', 'はい、少し さむいです。', 'はい／いいえ ＋ tính từ (少し／とても／あまり).'),
  K('この 教室に 何が ありますか。', 'この 教室（きょうしつ）に 何（なに）が ありますか。', 'Trong phòng học này có gì?', 'つくえと いすが あります。', 'N に N が あります.'),
  K('あなたの うちに ねこが いますか。', 'あなたの うちに ねこが いますか。', 'Nhà bạn có mèo không?', 'いいえ、いません。', 'Con vật ⇒ います／いません (không dùng あります).'),
  K('週末、どこで 何を しましたか。', '週末（しゅうまつ）、どこで 何（なに）を しましたか。', 'Cuối tuần bạn đã làm gì ở đâu?', 'こうえんで サッカーを しました。', 'N（nơi）で V ました.'),
];

const k123 = (i: number) => [KHONG_123[(i * 2) % KHONG_123.length]!, KHONG_123[(i * 2 + 1) % KHONG_123.length]!];
const c1 = (loi: string, hien: string, vi: string, mau: string, dapAn: string, pt: number[]): CauJpd => ({ loi, hien, vi, mau, dapAn, pt });

export const DE_123: DeMoi[] = [
  { cap: 'JPD123-NOI', so: 7, chuDe: 'Hai toà tháp ở Tokyo — より', khong: k123(0),
    moTa: 'Hai toà tháp đứng cạnh nhau: bên trái là tháp Tokyo màu đỏ trắng (thấp hơn), bên phải là Tokyo Skytree màu trắng xanh, cao gần gấp đôi.',
    prompt: `Two famous towers side by side under a blue sky: on the left a red-and-white lattice tower (like Tokyo Tower), on the right a much taller slender white-blue tower (like Tokyo Skytree), clearly almost twice as tall. ${PHONG}`,
    the: ['東京（とうきょう）スカイツリー：634m', '東京タワー：333m'],
    cau: [c1('スカイツリーは 東京タワーより 高いですか。', 'スカイツリーは 東京（とうきょう）タワーより 高（たか）いですか。', 'Skytree có cao hơn tháp Tokyo không?', 'はい、スカイツリーは 東京タワーより 高いです。', 'はい ＋ N1 は N2 より 高いです (đúng trợ từ より; 634m > 333m).', [54])] },
  { cap: 'JPD123-NOI', so: 8, chuDe: 'Ramen rất cay và bánh không ngọt lắm — とても／あまり', khong: k123(1),
    moTa: 'Bên trái: một bát mì ramen nước dùng đỏ rực, có ớt, bốc hơi (rất cay). Bên phải: một miếng bánh ngọt kem trắng với ít trái cây, trông nhẹ nhàng (không ngọt lắm).',
    prompt: `On the left a bowl of ramen noodles with bright red spicy broth, chili peppers and steam rising; on the right a slice of plain white cream cake with a few berries on a small plate. ${PHONG}`,
    the: ['ラーメン：とても からい', 'ケーキ：あまり あまくない'],
    cau: [c1('この ケーキは あまいですか。', 'この ケーキは あまいですか。', 'Bánh này có ngọt không?', 'いいえ、あまり あまくないです。', 'いいえ ＋ あまり ＋ イA-くないです (あまり đi với phủ định).', [27, 24])] },
  { cap: 'JPD123-NOI', so: 9, chuDe: 'Căn phòng rộng và sáng — そして', khong: k123(2),
    moTa: 'Một căn phòng ký túc xá rộng, có cửa sổ lớn đầy nắng, giường, bàn học gọn gàng. Ngoài cửa sổ thấy nhà ga tàu ngay gần.',
    prompt: `A spacious bright student dormitory room with a big sunny window, a bed, a tidy study desk and a chair; through the window a small train station is visible very close by. ${PHONG}`,
    the: ['へや：ひろい・あかるい', 'えきから ちかい'],
    cau: [c1('この へやは どうですか。', 'この へやは どうですか。', 'Căn phòng này thế nào?', 'ひろいです。そして、あかるいです。', 'どうですか ⇒ tính từ; hai ý cùng chiều nối bằng そして (ポイント 34).', [34, 33])] },
  { cap: 'JPD123-NOI', so: 10, chuDe: 'Khách sạn đẹp nhưng đắt — 〜が、〜', khong: k123(3),
    moTa: 'Một khách sạn mới, sạch đẹp, sảnh lộng lẫy có đèn chùm. Một vị khách nhìn ví tiền với vẻ mặt lo lắng (giá đắt).',
    prompt: `A beautiful new hotel lobby with a chandelier and shiny floor; a young guest at the reception desk looks into an almost empty wallet with a worried face. ${PHONG}`,
    the: ['ホテル：きれい・あたらしい', '1ばん（một đêm）：30,000円（えん）— たかい'],
    cau: [c1('この ホテルは どうですか。', 'この ホテルは どうですか。', 'Khách sạn này thế nào?', 'きれいですが、たかいです。', 'Hai ý ngược nhau (đẹp ↔ đắt) nối bằng ～が、～ (ポイント 35).', [35, 33])] },
  { cap: 'JPD123-NOI', so: 11, chuDe: 'Chủ nhật tuần trước của リンさん — どこか', khong: k123(4),
    moTa: 'Cô リン ở bãi biển vào Chủ nhật tuần trước: đang bơi trên biển xanh, trên bờ có ô che nắng và khăn tắm.',
    prompt: `A young woman swimming happily in a blue sea on a sunny day; on the sandy beach there is a beach umbrella and a towel. ${PHONG}`,
    the: ['リンさん・せんしゅうの にちようび', 'うみへ いきました・およぎました'],
    cau: [c1('リンさんは 先週の 日曜日、どこかへ 行きましたか。', 'リンさんは 先週（せんしゅう）の 日曜日（にちようび）、どこかへ 行（い）きましたか。', 'Chủ nhật tuần trước chị Linh có đi đâu không?', 'はい、海へ 行きました。', 'どこかへ 行きましたか ⇒ はい ＋ N へ 行きました (không đi: いいえ、どこも 行きませんでした).', [43, 37])] },
  { cap: 'JPD123-NOI', so: 12, chuDe: 'Lịch của ナムさん — N が あります', khong: k123(5),
    moTa: 'Trang sổ tay của anh ナム: ô ngày mai buổi chiều có hình tờ bài kiểm tra và đồng hồ chỉ 3 giờ; ô ngày kia có hình bóng bay và bánh (tiệc).',
    prompt: `An open planner notebook with two day boxes: the first box shows an exam paper with a pencil and a clock showing three o'clock; the second box shows balloons and a party cake. ${PHONG}`,
    the: ['ナムさん', 'あした ごご 3じ：テスト', 'あさって：パーティー'],
    cau: [c1('ナムさんは あした 何が ありますか。', 'ナムさんは あした 何（なに）が ありますか。', 'Ngày mai anh Nam có việc gì?', 'あした ごご 三時に テストが あります。', 'N（sự kiện）が あります; thêm giờ: ごご さんじに (ポイント 50).', [50])] },
  { cap: 'JPD123-NOI', so: 13, chuDe: 'Giờ nghỉ trưa của ミンさん — もう／まだ', khong: k123(6),
    moTa: 'Anh ミン ngồi ở bàn làm việc, đồng hồ treo tường chỉ 12 giờ 30, hộp cơm trưa trước mặt vẫn còn đóng nắp (chưa ăn).',
    prompt: `A young office worker sitting at a desk looking at a computer; a wall clock shows half past twelve; a closed lunch box sits untouched on the desk. ${PHONG}`,
    the: ['いま：12:30', 'ミンさん：ひるごはんは まだ'],
    cau: [c1('ミンさんは もう 昼ごはんを 食べましたか。', 'ミンさんは もう 昼（ひる）ごはんを 食（た）べましたか。', 'Anh Minh đã ăn trưa chưa?', 'いいえ、まだです。', 'Chưa ⇒ いいえ、まだです (KHÔNG nói まだ 食べませんでした) — ポイント 57.', [57])] },
  { cap: 'JPD123-NOI', so: 14, chuDe: 'Chọn quà cho さとうさん — N は どうですか', khong: k123(7),
    moTa: 'Bạn đang ở cửa hàng chọn quà sinh nhật cho chị さとう (bong bóng nghĩ có nốt nhạc — chị thích âm nhạc). Trên kệ có đĩa CD, sách và đồng hồ.',
    prompt: `A young person in a gift shop thinking, with a thought bubble showing a smiling woman surrounded by music notes; on the shelf there are music CDs, books and clocks. ${PHONG}`,
    the: ['さとうさんの たんじょうび', 'さとうさん：おんがくが すき', 'みせ：CD・ほん・とけい'],
    cau: [c1('さとうさんの プレゼントは 何が いいですか。', 'さとうさんの プレゼントは 何（なに）が いいですか。', 'Quà cho chị Sato thì cái gì được nhỉ?', 'CDは どうですか。さとうさんは 音楽が 好きですから。', 'Đề xuất ⇒ N は どうですか (ポイント 58) ＋ lý do ～から.', [58, 47])] },
  { cap: 'JPD123-NOI', so: 15, chuDe: 'Hẹn gặp ở ga — xác nhận bằng ね', khong: k123(8),
    moTa: 'Hai người bạn đang nói chuyện điện thoại; bong bóng hẹn: thứ Bảy, đồng hồ 3 giờ chiều, trước cửa nhà ga.',
    prompt: `Two young friends talking on smartphones; between them a speech bubble shows a calendar page for Saturday, a clock at three o'clock and a train station entrance. ${PHONG}`,
    the: ['やくそく：どようび ごご 3じ', 'ばしょ：えきの まえ'],
    cau: [c1('じゃ、土曜日の 午後 三時に 駅の 前で 会いましょう。', 'じゃ、土曜日（どようび）の 午後（ごご） 三時（さんじ）に 駅（えき）の 前（まえ）で 会（あ）いましょう。', 'Vậy hẹn gặp nhau 3 giờ chiều thứ Bảy trước ga nhé.', '土曜日の 三時ですね。わかりました。', 'Nhắc lại thông tin để xác nhận ＋ ね (ポイント 59): 土曜日の 三時ですね／駅の 前ですね.', [59, 49])] },
  { cap: 'JPD123-NOI', so: 16, chuDe: 'Chỉ đường cho người lạ — 〜よ', khong: k123(9),
    moTa: 'Bạn (người địa phương) đứng trên phố; một người lạ mang ba lô hỏi đường. Ngay trước nhà ga có một ngân hàng.',
    prompt: `A street scene: a local young person stands near a train station; a tourist with a backpack and a map approaches to ask something; directly in front of the station entrance there is a bank building with a simple coin symbol. ${PHONG}`,
    the: ['ぎんこう：えきの まえ', 'あなた：この まちの ひと（người ở đây）'],
    cau: [c1('すみません、この 近くに 銀行が ありますか。', 'すみません、この 近（ちか）くに 銀行（ぎんこう）が ありますか。', 'Xin lỗi, gần đây có ngân hàng không?', 'ありますよ。駅の 前に ありますよ。', 'Báo thông tin người nghe chưa biết ⇒ ～よ (ポイント 60); N に N が あります.', [60, 62])] },
  { cap: 'JPD123-NOI', so: 17, chuDe: 'Lớp học nóng — V て ください', khong: k123(10),
    moTa: 'Phòng học nóng bức: học sinh quạt tay, đổ mồ hôi; cửa sổ đang đóng. Bạn là giáo viên (áo xanh) đứng trên bục, một học sinh đứng dậy hỏi.',
    prompt: `A hot classroom: students fanning themselves and sweating, all windows are shut; a teacher in a blue shirt stands at the front, and one student stands up as if asking the teacher a question. ${PHONG}`,
    the: ['あなた：せんせい（áo xanh）', 'へや：あつい・まど（cửa sổ）が しまって いる', 'まどを あけます（mở cửa sổ）'],
    cau: [c1('先生、何を しましょうか。', '先生（せんせい）、何（なに）を しましょうか。', 'Thưa thầy/cô, em làm gì ạ?', 'まどを あけて ください。', 'Nhờ / bảo ⇒ V て ください (あけます → あけて) — ポイント 63.', [63])] },
  { cap: 'JPD123-NOI', so: 18, chuDe: 'Cô giáo mang nhiều sách — V ましょうか', khong: k123(11),
    moTa: 'Cô giáo たなか ôm một chồng sách cao và nặng ở hành lang, vẻ mặt mệt. Bạn đứng ngay cạnh cô.',
    prompt: `In a school hallway a female teacher struggles to carry a tall heavy stack of books; a student stands right next to her, ready to help. ${PHONG}`,
    the: ['たなかせんせい：ほんが たくさん（nặng）', 'Bạn muốn giúp cô mang sách', 'もちます（mang, cầm）'],
    cau: [c1('ああ、本が 多いですね。おもいです。', 'ああ、本（ほん）が 多（おお）いですね。おもいです。', 'Ôi, nhiều sách quá. Nặng thật.', '先生、もちましょうか。', 'Đề nghị giúp ⇒ V ましょうか (ポイント 65): もちましょうか.', [65])] },
  { cap: 'JPD123-NOI', so: 19, chuDe: 'トムさん và đôi đũa — 〜かた', khong: k123(12),
    moTa: 'Anh トム (người nước ngoài) ngồi trước bát cơm, cầm đôi đũa sai cách, vẻ mặt bối rối.',
    prompt: `A foreign young man sitting in front of a rice bowl, awkwardly holding chopsticks the wrong way with a confused face and a question mark above his head. ${PHONG}`,
    the: ['トムさん', 'はし（đũa）の つかいかたが わかりません'],
    cau: [c1('トムさんは 何が わかりませんか。', 'トムさんは 何（なに）が わかりませんか。', 'Anh Tom không biết điều gì?', 'はしの つかいかたが わかりません。', '（N の）V(bỏ ます) 方 ⇒ はしの つかいかた (ポイント 66) が わかりません.', [66])] },
  { cap: 'JPD123-NOI', so: 20, chuDe: 'Ba cái túi trên kệ — どれ／どの', khong: k123(13),
    moTa: 'Một kệ ở xa có ba cái túi: túi đỏ bên trái, túi trắng ở giữa, túi đen bên phải. Túi đen là của bạn.',
    prompt: `A shelf at some distance holding three bags in a row: a red bag on the left, a white bag in the middle, a black bag on the right. ${PHONG}`,
    the: ['あかい かばん（ひだり）', 'しろい かばん（まんなか）', 'くろい かばん（みぎ）：あなたの かばん'],
    cau: [c1('あなたの かばんは どれですか。', 'あなたの かばんは どれですか。', 'Cái túi của bạn là cái nào?', 'あの くろい かばんです。', 'どれですか ⇒ あれです／あの くろい かばんです (ポイント 70, 69); túi ở xa ⇒ あの.', [70, 69])] },
  { cap: 'JPD123-NOI', so: 21, chuDe: 'マイさん muốn có máy ảnh mới — ほしい', khong: k123(14),
    moTa: 'Cô bé マイ đứng trước tủ kính cửa hàng, nhìn chăm chú một chiếc máy ảnh mới với ánh mắt thích thú.',
    prompt: `A young woman standing in front of a shop window, gazing longingly at a shiny new camera on display, with little sparkles around the camera. ${PHONG}`,
    the: ['マイさん', 'あたらしい カメラが ほしい'],
    cau: [c1('マイさんは 何が ほしいですか。', 'マイさんは 何（なに）が ほしいですか。', 'Chị Mai muốn có cái gì?', 'マイさんは あたらしい カメラが ほしいです。', 'N が ほしいです (trợ từ が) — ポイント 40.', [40])] },
  { cap: 'JPD123-NOI', so: 22, chuDe: 'Ngày tuyết rơi — そうですね', khong: k123(15),
    moTa: 'Trời tuyết rơi dày; hai người quàng khăn, co ro vì lạnh; nhiệt kế chỉ 0 độ.',
    prompt: `Heavy snow falling on a street; two people in scarves and coats shivering from the cold; a thermometer on a wall shows a very low temperature. ${PHONG}`,
    the: ['きょう：0℃（ど）', 'ゆき'],
    cau: [c1('今日は さむいですね。', '今日（きょう）は さむいですね。', 'Hôm nay lạnh nhỉ.', 'そうですね。とても さむいですね。', 'Đồng tình ⇒ そうですね (ポイント 36) ＋ とても さむいですね.', [36, 27])] },
];

function dung(t: DeMoi): DeNoi {
  const slug = `ai-dtn-${t.cap === 'JPD113-NOI' ? 'jpd113' : 'jpd123'}-noi-de-${t.so}`;
  const nguon: NguonNoiJpd = {
    cap: t.cap, so: t.so, chuDe: t.chuDe, khongTranh: t.khong,
    tranh: { anh: slug, moTa: t.moTa, the: t.the, ...(t.cap === 'JPD123-NOI' ? GIOI_123 : GIOI), cau: t.cau },
  };
  const de = deNoiJpd(nguon);
  const loi = kiemDeNoi(de);
  if (loi.length) throw new Error(`${de.id}: ${loi.join('; ')}`);
  return de;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const anh = JSON.parse(fs.readFileSync(TEP_ANH, 'utf8')) as Record<string, string>;
  // 1) Gắn pt vào đề cũ — giữ nguyên cách thụt dòng của tệp.
  for (const [id, bang] of Object.entries(PT_CU)) {
    const tep = path.join(THU_MUC, `${id}.json`);
    const tho = fs.readFileSync(tep, 'utf8');
    const thut = tho.match(/^\{\n( +)"/)?.[1]?.length ?? 2;
    const de = ganPt(JSON.parse(tho) as DeNoi, bang);
    const loi = kiemDeNoi(de);
    if (loi.length) throw new Error(`${id}: ${loi.join('; ')}`);
    fs.writeFileSync(tep, JSON.stringify(de, null, thut) + '\n');
  }
  console.log(`✓ gắn pt cho ${Object.keys(PT_CU).length} đề cũ`);
  // 2) Đề mới + prompt ảnh.
  for (const t of [...DE_113, ...DE_123]) {
    const de = dung(t);
    fs.writeFileSync(path.join(THU_MUC, `${de.id}.json`), JSON.stringify(de, null, 2) + '\n');
    anh[`ai-dtn-${de.id}`] = t.prompt;
    console.log(`✓ ${de.id} — ${t.chuDe}`);
  }
  fs.writeFileSync(TEP_ANH, JSON.stringify(anh, null, 2) + '\n');
  console.log(`✓ khai ${DE_113.length + DE_123.length} prompt ảnh vào scripts/hinh/ai/de-thi-noi.json`);
}
