/**
 * 📌 THI THỬ CUỐI KỲ JPD113 THEO KHUÔN CÔ (slide Slot 30 "Ôn tập tổng hợp", mục "LƯU Ý KHI THI CUỐI KÌ") — 10/12/2026.
 *
 *   DE_KHUON_CO: CauDeThi[][] — 2 đề, mỗi đề 58 câu = 12 câu NGHE + 42 câu TRẮC NGHIỆM (1 điểm) + 4 câu ĐỌC HIỂU (3 điểm).
 *   Phòng thi: nhat/ThiThuKhuon.tsx → DeThi50.tsx (nghe tối đa 2 lần/câu ở chế độ Thi, chấm theo trọng số, 65/50 phút).
 *   Mục bài học: `co113-b3-thi-thu-khuon-co` (onThi113Co.ts, chèn cuối Bài 3).
 *
 * Khuôn của cô (chỉ dùng làm ĐỀ CƯƠNG, không chép câu nào):
 *   ★ NGHE 10–15 câu, mỗi câu nghe 2 lần, có thời gian đọc câu hỏi + phương án trước. Dạng: nghe hội thoại rồi trả lời
 *     (tuổi, nghề, quốc tịch, ngày sinh, số điện thoại, thứ, giờ phút) · nghe rồi chọn câu dịch đúng · nghe số rồi chọn số.
 *     Nhãn đề thật: もんだい1/2/3 (phần), いちばん/にばん… (câu).
 *   ★ TRẮC NGHIỆM 50 phút: 40–45 câu từ vựng/ngữ pháp/chữ Hán × 1 điểm + 3–5 câu đọc hiểu đoạn ngắn × 3 điểm.
 *
 * Phạm vi: từ vựng, ngữ pháp (ポイント 1–23) và chữ Hán Bài 1–3 Dekiru (bai1.ts/bai2.ts/bai3.ts, jp113B12.ts, jp113B3.ts).
 * Mọi câu, hội thoại, đoạn đọc VIẾT MỚI; nhân vật theo bảng nhân vật của khoá (bai1.ts). Hai đề không trùng câu.
 * Lời nghe (`nghe`): `女：`/`男：` = giọng nữ/nam, dòng trần = người dẫn (giọng Nhật `ja2-nu`) — xem deThiThuan.ts › tachNghe.
 * Chữ trần (không furigana): đề thật không có furigana ở phần chữ Hán; từ được hỏi đặt trong 【 】.
 *
 * ⚠️ Tệp nạp bởi trình duyệt (dynamic import) — chỉ `import type`.
 */
import type { CauDeThi } from '@/components/sach-hoc/types';

const NGHE = 'Nghe';
const MC = 'Trắc nghiệm';
const DH = 'Đọc hiểu';

const c = (phan: string, chuDe: string, de: string, chon: string[], dung: number, giaiThich: string, them: Partial<CauDeThi> = {}): CauDeThi =>
  ({ chuDe, de, chon, dung, giaiThich, nguon: 'tay', phan, ...them });

/** Nghe hội thoại rồi trả lời (もんだい1). `nghe`: người dẫn đọc số câu + câu hỏi, hội thoại, rồi đọc lại câu hỏi. */
const hoiThoai = (so: string, hoi: string, viHoi: string, thoai: string[], chon: string[], dung: number, giai: string, moDau = '') =>
  c(NGHE, 'Nghe · hội thoại', `もんだい1・${so}：${hoi}（${viHoi}）`, chon, dung, giai,
    { nghe: [`${moDau}${so}。${hoi}`, ...thoai, hoi].join('\n') });
/** Nghe một câu rồi chọn bản dịch đúng (もんだい2). */
const dich = (so: string, cau: string, chon: string[], dung: number, giai: string, moDau = '') =>
  c(NGHE, 'Nghe · chọn câu dịch', `もんだい2・${so}：Nghe rồi chọn câu dịch đúng.`, chon, dung, giai, { nghe: `${moDau}${so}。\n${cau}` });
/** Nghe số / giờ rồi chọn đáp án (もんだい3). */
const so = (soCau: string, doc: string, chon: string[], dung: number, giai: string, moDau = '') =>
  c(NGHE, 'Nghe · số', `もんだい3・${soCau}：Nghe rồi chọn đáp án đúng.`, chon, dung, giai, { nghe: `${moDau}${soCau}。\n${doc}` });

const DOC = 'Cách đọc của từ trong 【 】: ';
const HAN = 'Chọn chữ Hán cho từ trong 【 】: ';
const docHan = (de: string, chon: string[], dung: number, giai: string) => c(MC, 'Đọc chữ Hán', DOC + de, chon, dung, giai);
const chonHan = (de: string, chon: string[], dung: number, giai: string) => c(MC, 'Chọn chữ Hán', HAN + de, chon, dung, giai);
const tu = (de: string, chon: string[], dung: number, giai: string) => c(MC, 'Từ vựng', de, chon, dung, giai);
const np = (de: string, chon: string[], dung: number, giai: string) => c(MC, 'Ngữ pháp · trợ từ · từ hỏi', de, chon, dung, giai);
const ht = (de: string, chon: string[], dung: number, giai: string) => c(MC, 'Hội thoại · câu đáp', de, chon, dung, giai);
const doc = (doan: string, de: string, chon: string[], dung: number, giai: string) => c(DH, 'Đọc hiểu', de, chon, dung, giai, { doan, diem: 3 });

const X = 'X (không điền)';

/* ══════════════════════════════ ĐỀ 1 ══════════════════════════════ */

const DOAN_1A = '私は マイです。ベトナム人です。FPT大学の 学生です。毎朝 六時に 起きます。朝ごはんは パンと 牛乳です。'
  + '授業は 七時半から 十一時半までです。午後は 図書館で 勉強します。土曜日は レストランで アルバイトを します。日曜日は うちで テレビを 見ます。';
const DOAN_1B = 'ここは みどりショッピングビルです。一階は くつ屋です。二階と 三階は 本屋です。地下一階は スーパーです。レストランは 七階です。'
  + 'カルロスさんは 七階の レストランで カレーを 食べます。カレーは 九百円です。カルロスさんは 地下一階で りんごを 三つ 買います。';

const DE_1: CauDeThi[] = [
  // ── NGHE ──
  hoiThoai('いちばん', 'キムさんは なんさいですか。', 'Anh Kim bao nhiêu tuổi?', [
    '女：キムさん、なんさいですか。', '男：じゅうきゅうさいです。', '女：そうですか。わたしは はたちです。',
  ], ['20 tuổi', '9 tuổi', '19 tuổi', '17 tuổi'], 2,
  'じゅうきゅうさい = 19 tuổi (じゅう 10 + きゅう 9). はたち (20 tuổi) là tuổi của người nữ.', 'もんだい いち。'),
  hoiThoai('にばん', 'マルコさんの しごとは なんですか。', 'Anh Marco làm nghề gì?', [
    '女：マルコさん、おしごとは？', '男：ぎんこういんです。', '女：そうですか。わたしは かいしゃいんです。',
  ], ['Nhân viên công ty', 'Nhân viên ngân hàng', 'Giáo viên', 'Bác sĩ'], 1,
  'ぎんこういん = nhân viên ngân hàng (ぎんこう ngân hàng + いん nhân viên). かいしゃいん là nghề của người nữ.'),
  hoiThoai('さんばん', 'ナタポンさんの おくには どちらですか。', 'Anh Natapon đến từ nước nào?', [
    '男：はじめまして。ナタポンです。よろしく おねがいします。', '女：はじめまして。アンナです。ナタポンさん、おくには どちらですか。',
    '男：タイです。アンナさんは？', '女：ロシアです。',
  ], ['Nga', 'Thái Lan', 'Việt Nam', 'Ý'], 1, 'Natapon: タイです = Thái Lan. ロシア (Nga) là nước của Anna.'),
  hoiThoai('よんばん', 'ワンさんの たんじょうびは いつですか。', 'Sinh nhật chị Wang là ngày nào?', [
    '男：ワンさん、たんじょうびは いつですか。', '女：しがつ ようかです。', '男：しちがつ ようかですか。', '女：いいえ、しがつ ようかです。',
  ], ['Ngày 8 tháng 7', 'Ngày 4 tháng 8', 'Ngày 8 tháng 4', 'Ngày 4 tháng 4'], 2,
  'しがつ = tháng 4 (しちがつ mới là tháng 7), ようか = ngày 8 (よっか là ngày 4).'),
  hoiThoai('ごばん', 'パクさんの でんわばんごうは なんばんですか。', 'Số điện thoại của chị Park là số mấy?', [
    '男：パクさん、でんわばんごうは なんばんですか。', '女：ゼロきゅうゼロの よんにさんいちの はちごななろくです。',
    '男：ゼロきゅうゼロの よんにさんいちの はちごななろくですね。', '女：はい、そうです。',
  ], ['090-4213-8576', '090-4231-8576', '080-4231-8576', '090-4231-8567'], 1,
  'Số điện thoại đọc từng chữ số, の = gạch nối: ゼロきゅうゼロ (090) - よん に さん いち (4231) - はち ご なな ろく (8576).'),
  hoiThoai('ろくばん', 'カルロスさんは まいあさ なんじに おきますか。', 'Sáng nào anh Carlos cũng dậy lúc mấy giờ?', [
    '女：カルロスさん、まいあさ なんじに おきますか。', '男：ろくじはんに おきます。', '女：そうですか。わたしは しちじに おきます。',
  ], ['7 giờ', '6 giờ rưỡi', '6 giờ', '7 giờ rưỡi'], 1, 'ろくじはん = 6 giờ rưỡi (はん = rưỡi). しちじ (7 giờ) là giờ của người nữ.'),
  dich('いちばん', 'わたしは まいばん テレビを みます。',
    ['Tôi xem ti vi mỗi sáng.', 'Tôi không xem ti vi buổi tối.', 'Tối nay tôi xem ti vi.', 'Tôi xem ti vi mỗi tối.'], 3,
    'まいばん = mỗi tối (まいあさ = mỗi sáng); みます (khẳng định) = xem.', 'もんだい に。'),
  dich('にばん', 'この かばんは いくらですか。',
    ['Cái túi đó bao nhiêu tiền?', 'Cái túi này bao nhiêu tiền?', 'Cái túi này của ai?', 'Cái túi kia bao nhiêu tiền?'], 1,
    'この = này (その = đó, あの = kia); いくら = bao nhiêu tiền (だれの = của ai).'),
  dich('さんばん', 'エレベーターは あそこです。',
    ['Thang máy ở đằng kia.', 'Thang máy ở chỗ đó.', 'Thang cuốn ở đằng kia.', 'Thang máy ở đâu?'], 0,
    'エレベーター = thang máy (エスカレーター = thang cuốn); あそこ = đằng kia (そこ = chỗ đó, どこ = ở đâu).'),
  so('いちばん', 'さんぜんろっぴゃくごじゅうえん。', ['3560 yên', '6350 yên', '3650 yên'], 2,
    'さんぜん 3000 + ろっぴゃく 600 + ごじゅう 50 = 3650 yên.', 'もんだい さん。'),
  so('にばん', 'いちまんはっせんよんひゃくえん。', ['18400 yên', '14800 yên', '10840 yên'], 0,
    'いちまん 10000 + はっせん 8000 + よんひゃく 400 = 18400 yên.'),
  so('さんばん', 'ごご よじ よんじゅっぷん。', ['4:14 chiều', '4:40 chiều', '7:40 chiều'], 1,
    'ごご = buổi chiều; よじ = 4 giờ (しちじ mới là 7 giờ); よんじゅっぷん = 40 phút (14 phút là じゅうよんぷん).'),
  // ── TRẮC NGHIỆM: đọc chữ Hán ──
  docHan('やまだ【先生】は 日本人です。', ['せんせ', 'せんせい', 'せいせん', 'さきせい'], 1, '先生 = せんせい (thầy/cô giáo) — có い kéo dài ở cuối.'),
  docHan('まいあさ【七時】に おきます。', ['しちにち', 'なのか', 'しちじ', 'ななつ'], 2, '七時 = しちじ (7 giờ). しちにち/なのか là ngày, ななつ là 7 cái.'),
  docHan('【月曜日】に ぎんこうへ いきます。', ['がつようび', 'げつようび', 'つきようび', 'げつようひ'], 1, '月曜日 = げつようび (thứ Hai). 月 trong thứ đọc げつ; がつ là trong tên tháng.'),
  docHan('【図書館】で ほんを よみます。', ['としょかん', 'どしょかん', 'としょうかん', 'ずしょかん'], 0, '図書館 = としょかん (thư viện): 図 ở từ này đọc と, 書 đọc しょ (ngắn).'),
  docHan('【毎晩】 テレビを みます。', ['まいにち', 'まいあさ', 'まいばん', 'まいとし'], 2, '毎晩 = まいばん (mỗi tối). まいにち = 毎日, まいあさ = 毎朝.'),
  docHan('この【時計】は いくらですか。', ['じけい', 'とけい', 'どけい', 'ときけい'], 1, '時計 = とけい (đồng hồ) — cách đọc đặc biệt, không theo âm từng chữ.'),
  docHan('レストランは【一階】です。', ['いちかい', 'いちがい', 'ひとかい', 'いっかい'], 3, '一階 = いっかい (tầng 1): いち + かい biến âm có っ.'),
  docHan('【会社】は 九時から 五時までです。', ['かいしゃ', 'がいしゃ', 'かいしや', 'あいしゃ'], 0, '会社 = かいしゃ (công ty) — しゃ có ゃ nhỏ.'),
  // ── chọn chữ Hán ──
  chonHan('【やすみ】は どようびと にちようびです。', ['体み', '休み', '木み', '付み'], 1, 'やすみ = 休み (nghỉ): 休 = người (亻) dựa gốc cây (木). 体 (thân thể) nhìn giống.'),
  chonHan('【まいにち】 にほんごを べんきょうします。', ['海日', '毎目', '毎日', '母日'], 2, 'まいにち = 毎日 (mỗi ngày). 海 (biển) có thêm bộ nước; 目 (mắt) khác 日.'),
  chonHan('あさ【ぎゅうにゅう】を のみます。', ['午乳', '牛乳', '半乳', '牛礼'], 1, 'ぎゅうにゅう = 牛乳 (sữa bò): 牛 (bò) có nét sổ trồi lên trên, 午 (ngọ) thì không.'),
  chonHan('【ごご】 さんじに かえります。', ['午後', '牛後', '午役', '年後'], 0, 'ごご = 午後 (buổi chiều): 午 không trồi nét lên như 牛; 後 (sau) khác 役.'),
  chonHan('【みず】を ください。', ['氷', '永', '水', '木'], 2, 'みず = 水 (nước). 氷 (băng) có thêm chấm, 永 (vĩnh) có nét trên.'),
  chonHan('【びょういん】は どこですか。', ['病完', '疾院', '病院', '病除'], 2, 'びょういん = 病院 (bệnh viện): 病 (bệnh) + 院 (viện).'),
  // ── từ vựng ──
  tu('「ゆうびんきょく」 nghĩa là gì?', ['ngân hàng', 'bưu điện', 'bệnh viện', 'thư viện'], 1, 'ゆうびんきょく (郵便局) = bưu điện. ぎんこう = ngân hàng, びょういん = bệnh viện, としょかん = thư viện.'),
  tu('Từ nào KHÁC loại với ba từ còn lại?', ['コーヒー', 'こうちゃ', 'パン', 'ビール'], 2, 'パン (bánh mì) là đồ ăn; コーヒー, こうちゃ (hồng trà), ビール (bia) là đồ uống.'),
  tu('「たべます」 nghĩa là gì?', ['uống', 'xem', 'mua', 'ăn'], 3, 'たべます = ăn. のみます = uống, みます = xem, かいます = mua.'),
  tu('"Thứ Tư" tiếng Nhật là:', ['かようび', 'もくようび', 'すいようび', 'きんようび'], 2, 'Thứ Tư = すいようび (水曜日). かようび thứ Ba, もくようび thứ Năm, きんようび thứ Sáu.'),
  tu('「くつ」 nghĩa là gì?', ['giày', 'túi xách', 'ví tiền', 'đồng hồ'], 0, 'くつ = giày. かばん = túi xách, さいふ = ví tiền, とけい = đồng hồ.'),
  tu('Chọn từ điền vào chỗ trống: としょかんで ほんを（　）。', ['ききます', 'ねます', 'よみます', 'のみます'], 2, 'ほんを よみます = đọc sách. ききます = nghe, ねます = ngủ (không đi với を), のみます = uống.'),
  tu('「けしゴム」 nghĩa là gì?', ['bút', 'cục tẩy', 'từ điển', 'sách'], 1, 'けしゴム = cục tẩy. ペン = bút, じしょ = từ điển, ほん = sách.'),
  tu('Từ nào nghĩa là "bữa sáng"?', ['ひるごはん', 'ばんごはん', 'あさごはん', 'おべんとう'], 2, 'あさごはん = bữa sáng (あさ = sáng). ひるごはん = bữa trưa, ばんごはん = bữa tối, おべんとう = cơm hộp.'),
  // ── ngữ pháp ──
  np('まいあさ コーヒー（　）のみます。', ['に', 'を', 'で', 'へ'], 1, 'Tân ngữ của động từ (uống CÁI GÌ) ⇒ を (ポイント 18).'),
  np('どようびに ぎんこう（　）いきます。', ['を', 'で', 'へ', 'の'], 2, 'Đi ĐẾN nơi nào ⇒ へ (ポイント 17; に cũng được nhưng không có trong lựa chọn).'),
  np('うち（　）テレビを みます。', ['で', 'へ', 'に', 'を'], 0, 'Nơi DIỄN RA hành động (xem ti vi Ở nhà) ⇒ で (ポイント 20).'),
  np('まいばん じゅういちじ（　）ねます。', ['で', 'を', X, 'に'], 3, 'Thời điểm có con số (giờ) ⇒ に: じゅういちじに ねます (ポイント 19).'),
  np('まいにち（　）にほんごを べんきょうします。', ['に', 'で', X, 'を'], 2, 'まいにち / まいあさ / いま / きょう… KHÔNG đi với に (ポイント 19).'),
  np('じゅぎょうは くじ（　）じゅうにじ（　）です。', ['まで／から', 'から／まで', 'に／まで', 'から／に'], 1, 'Từ … đến … ⇒ N から N まで (ポイント 21).'),
  np('A：これは（　）の ほんですか。B：わたしのです。', ['なん', 'どこ', 'だれ', 'いつ'], 2, 'B trả lời chủ sở hữu (của tôi) ⇒ hỏi だれの (của ai) — ポイント 14.'),
  np('A：これは（　）の ワインですか。B：フランスの ワインです。', ['どこ', 'だれ', 'いつ', 'いくつ'], 0, 'B trả lời nơi sản xuất (nước Pháp) ⇒ hỏi どこの — ポイント 13.'),
  np('A：すみません、（　）かばんは いくらですか。（chiếc túi ở gần người nghe B）B：この かばんですか。ごせんえんです。', ['それ', 'あの', 'その', 'そこ'], 2,
    'Đứng trước danh từ + gần người nghe ⇒ その かばん (ポイント 8). それ đứng một mình, không đi kèm danh từ.'),
  np('A：トイレは（　）ですか。B：あそこです。', ['どれ', 'どこ', 'どの', 'だれ'], 1, 'Hỏi nơi chốn ⇒ どこ (ポイント 9). どれ = cái nào, どの + N, だれ = ai.'),
  np('どようびは どこ（　）いきません。', ['へも', 'でも', 'をも', 'にを'], 0, 'Không đi đâu cả ⇒ どこ（へ）も + V ません (ポイント 23).'),
  np('A：あさ、なにを たべますか。B：なにも（　）。', ['たべます', 'のみます', 'たべません', 'のみません'], 2, 'なにも + V ません = không … gì cả; câu hỏi về ĂN ⇒ なにも たべません.'),
  np('コンビニで パン（　）たまご（　）を かいます。', ['と／も', 'や／など', 'も／や', 'を／など'], 1, 'Liệt kê vài thứ tiêu biểu ⇒ N1 や N2 など (ポイント 22).'),
  np('A：いま（　）ですか。B：よじ じゅうごふんです。', ['なんぷん', 'いつ', 'なんじ', 'なんようび'], 2, 'Hỏi giờ ⇒ いま なんじですか. B trả lời 4 giờ 15.'),
  // ── hội thoại ──
  ht('A：コーヒーを ください。B：はい、（　）。', ['どうぞ', 'いってきます', 'こちらこそ', 'ただいま'], 0, 'Đưa đồ cho khách: はい、どうぞ (Vâng, xin mời).'),
  ht('A：すみません、これは いくらですか。B：ひゃくえんです。A：じゃ、これを（　）ください。（mua 2 cái）', ['ふたり', 'にかい', 'ふたつ', 'ふつか'], 2,
    'Đếm đồ vật ⇒ 〜つ: ふたつ = 2 cái (ポイント 10). ふたり = 2 người, にかい = tầng 2, ふつか = ngày 2.'),
  ht('A：どようびも がっこうへ いきますか。B：いいえ、（　）。', ['いきます', 'いきません', 'きます', 'かえります'], 1, 'いいえ ⇒ phủ định: いきません.'),
  ht('A：まいにち なんじに かえりますか。B：（　）。', ['しちじを かえります', 'しちじに おきます', 'しちじが かえります', 'しちじに かえります'], 3,
    'Giờ + に + động từ được hỏi (かえります): しちじに かえります.'),
  ht('A："clock" は にほんごで なんですか。B：（　）。', ['「とけい」です', 'にほんごです', '「とけい」ですか', 'とけいの にほんごです'], 0,
    'N は 〜語で なんですか ⇒ trả lời 「từ đó」です (ポイント 15).'),
  ht('Muốn hỏi bưu điện làm việc từ mấy giờ đến mấy giờ, câu đúng là:', [
    'ゆうびんきょくは なんじに なんじまでですか。', 'ゆうびんきょくは なんじから なんじまでですか。',
    'ゆうびんきょくは なんじから なんじからですか。', 'ゆうびんきょくは いつから どこまでですか。',
  ], 1, 'Giờ mở/đóng cửa: N は なんじから なんじまでですか (ポイント 21).'),
  // ── ĐỌC HIỂU (3 điểm/câu) ──
  doc(DOAN_1A, 'マイさんは 毎朝 何時に 起きますか。', ['6 giờ rưỡi', '6 giờ', '7 giờ rưỡi', '11 giờ rưỡi'], 1, '毎朝 六時に 起きます = sáng nào cũng dậy lúc 6 giờ.'),
  doc(DOAN_1A, 'Câu nào ĐÚNG với đoạn văn?', [
    'Mai làm thêm ở nhà hàng vào Chủ nhật.', 'Bữa sáng của Mai là cơm và sữa.', 'Buổi chiều Mai học ở thư viện.', 'Giờ học từ 7 giờ đến 11 giờ.',
  ], 2, '午後は 図書館で 勉強します = buổi chiều học ở thư viện. Làm thêm vào THỨ BẢY (土曜日); bữa sáng là BÁNH MÌ (パン) và sữa; học từ 7 giờ RƯỠI đến 11 giờ RƯỠI.'),
  doc(DOAN_1B, '本屋は 何階ですか。', ['Tầng 1', 'Tầng hầm 1', 'Tầng 2 và tầng 3', 'Tầng 7'], 2, '二階と 三階は 本屋です = hiệu sách ở tầng 2 và tầng 3. Tầng 1 là hiệu giày (くつ屋).'),
  doc(DOAN_1B, 'Câu nào ĐÚNG với đoạn văn?', [
    'Carlos mua 3 quả táo ở tầng 1.', 'Carlos ăn cà ri ở tầng 7, giá 900 yên.', 'Siêu thị ở tầng 7.', 'Cà ri giá 9000 yên.',
  ], 1, 'Nhà hàng ở tầng 7, カレーは 九百円 (900 yên). Táo mua ở TẦNG HẦM 1 (地下一階), siêu thị cũng ở tầng hầm 1.'),
];

/* ══════════════════════════════ ĐỀ 2 ══════════════════════════════ */

const DOAN_2A = 'はじめまして。私は ナムです。ベトナム人です。二十歳です。さくら日本語学校の 学生です。しゅみは サッカーと 音楽です。'
  + '月曜日から 金曜日まで 学校で 日本語を 勉強します。授業は 九時から 三時までです。毎晩 十時に 寝ます。土曜日は 公園で サッカーを します。';
const DOAN_2B = 'ここは レストランです。マリヤムさんと ダニエルさんは メニューを 見ます。マリヤムさんは カレーと 紅茶を 注文します。'
  + 'ダニエルさんは とんかつと ビールを 注文します。カレーは 八百円です。紅茶は 三百円です。とんかつは 千二百円です。ビールは 五百円です。';

const DE_2: CauDeThi[] = [
  // ── NGHE ──
  hoiThoai('いちばん', 'アンナさんは なんさいですか。', 'Chị Anna bao nhiêu tuổi?', [
    '男：アンナさん、おいくつですか。', '女：にじゅうにさいです。', '男：にじゅういっさいですか。', '女：いいえ、にじゅうにさいです。',
  ], ['21 tuổi', '22 tuổi', '20 tuổi', '12 tuổi'], 1, 'にじゅうにさい = 22 tuổi. にじゅういっさい (21) là câu hỏi lại bị chị Anna sửa.', 'もんだい いち。'),
  hoiThoai('にばん', 'やまださんの しごとは なんですか。', 'Anh Yamada làm nghề gì?', [
    '女：やまださんは がくせいですか。', '男：いいえ、がくせいじゃ ありません。きょうしです。', '女：そうですか。どこの がっこうですか。', '男：さくらこうこうです。',
  ], ['Học sinh THPT', 'Sinh viên đại học', 'Giáo viên', 'Nhân viên công ty'], 2,
  'きょうしです = giáo viên (dạy ở さくらこうこう — trường THPT Sakura). がくせいじゃ ありません = không phải học sinh.'),
  hoiThoai('さんばん', 'メアリーさんの おくには どちらですか。', 'Chị Mary đến từ nước nào?', [
    '男：メアリーさんは オーストラリアじんですか。', '女：いいえ、オーストラリアじんじゃ ありません。アメリカじんです。', '男：あ、そうですか。',
  ], ['Úc', 'Ý', 'Mỹ', 'Nga'], 2, 'アメリカじんです = người Mỹ. オーストラリアじんじゃ ありません = không phải người Úc.'),
  hoiThoai('よんばん', 'ダニエルさんの たんじょうびは いつですか。', 'Sinh nhật anh Daniel là ngày nào?', [
    '女：ダニエルさん、たんじょうびは いつですか。', '男：じゅういちがつ はつかです。', '女：じゅういちがつ ついたちですか。', '男：いいえ、はつかです。',
  ], ['Ngày 1 tháng 11', 'Ngày 20 tháng 11', 'Ngày 20 tháng 1', 'Ngày 8 tháng 11'], 1,
  'じゅういちがつ = tháng 11, はつか = ngày 20 (ついたち = ngày 1).'),
  hoiThoai('ごばん', 'にしかわさんの でんわばんごうは なんばんですか。', 'Số điện thoại của anh Nishikawa là số mấy?', [
    '女：にしかわさん、でんわばんごうは なんばんですか。', '男：ゼロはちゼロの ろくきゅうにいちの さんよんななゼロです。',
    '女：ゼロはちゼロの ろくきゅうにいちの さんよんななゼロですね。', '男：はい。',
  ], ['080-6912-3470', '080-6921-3407', '080-6921-3470', '090-6921-3470'], 2,
  'ゼロはちゼロ (080) - ろく きゅう に いち (6921) - さん よん なな ゼロ (3470).'),
  hoiThoai('ろくばん', 'パクさんは なんようびに テニスを しますか。', 'Chị Park chơi tennis vào thứ mấy?', [
    '男：パクさん、テニスは まいにち しますか。', '女：いいえ。かようびと きんようびに します。', '男：そうですか。',
  ], ['Thứ Hai và thứ Sáu', 'Thứ Ba và thứ Sáu', 'Thứ Ba và thứ Năm', 'Hằng ngày'], 1,
  'かようび = thứ Ba, きんようび = thứ Sáu. いいえ ⇒ không phải hằng ngày (まいにち).'),
  dich('いちばん', 'どようびは こうえんへ いきません。',
    ['Thứ Bảy tôi đi công viên.', 'Thứ Bảy tôi không đi công viên.', 'Chủ nhật tôi không đi công viên.', 'Thứ Bảy tôi không đến bệnh viện.'], 1,
    'どようび = thứ Bảy; こうえん = công viên (びょういん = bệnh viện); いきません = không đi.', 'もんだい に。'),
  dich('にばん', 'それは だれの さいふですか。',
    ['Cái ví này của ai?', 'Cái ví đó bao nhiêu tiền?', 'Cái ví đó của ai?', 'Cái ví kia của ai?'], 2,
    'それ = cái đó (これ = cái này, あれ = cái kia); だれの = của ai (いくら = bao nhiêu tiền).'),
  dich('さんばん', 'ゆうびんきょくは ごぜん はちじから ごご ごじまでです。', [
    'Bưu điện làm việc từ 8 giờ sáng đến 4 giờ chiều.', 'Bưu điện làm việc từ 8 giờ sáng đến 5 giờ chiều.',
    'Ngân hàng làm việc từ 8 giờ sáng đến 5 giờ chiều.', 'Bưu điện làm việc từ 4 giờ sáng đến 5 giờ chiều.',
  ], 1, 'ゆうびんきょく = bưu điện; ごぜん はちじ = 8 giờ sáng; ごご ごじ = 5 giờ chiều (よじ mới là 4 giờ).'),
  so('いちばん', 'よんせんななひゃくえん。', ['7400 yên', '4700 yên', '4070 yên'], 1, 'よんせん 4000 + ななひゃく 700 = 4700 yên.', 'もんだい さん。'),
  so('にばん', 'にまんさんぜんごひゃくえん。', ['32500 yên', '23050 yên', '23500 yên'], 2, 'にまん 20000 + さんぜん 3000 + ごひゃく 500 = 23500 yên.'),
  so('さんばん', 'ごぜん しちじ じゅっぷん。', ['7:10 sáng', '1:10 sáng', '7:10 chiều'], 0,
    'ごぜん = buổi sáng (ごご = chiều); しちじ = 7 giờ (いちじ = 1 giờ); じゅっぷん = 10 phút.'),
  // ── TRẮC NGHIỆM: đọc chữ Hán ──
  docHan('【火曜日】に テニスを します。', ['ひようび', 'かようび', 'かいようび', 'がようび'], 1, '火曜日 = かようび (thứ Ba). 火 một mình đọc ひ, nhưng trong thứ đọc か.'),
  docHan('【今】 何時ですか。', ['こん', 'きょう', 'いま', 'いまに'], 2, '今 = いま (bây giờ). きょう là 今日 (hôm nay); こん là âm Hán dùng trong từ ghép.'),
  docHan('【銀行】は 三時までです。', ['ぎんこう', 'きんこう', 'ぎんいく', 'ぎんごう'], 0, '銀行 = ぎんこう (ngân hàng): 銀 = ぎん, 行 = こう.'),
  docHan('【病院】へ 行きます。', ['びよういん', 'びょういん', 'びょうき', 'ひょういん'], 1, '病院 = びょういん (bệnh viện) — ょ nhỏ. びよういん (よ to) là tiệm làm tóc; びょうき = bệnh.'),
  docHan('これは【英語】の 本です。', ['えご', 'えいこ', 'えいご', 'あいご'], 2, '英語 = えいご (tiếng Anh).'),
  docHan('【四時】に 帰ります。', ['よじ', 'よんじ', 'しじ', 'よっじ'], 0, '四時 = よじ (4 giờ) — cách đọc riêng, không đọc よんじ hay しじ.'),
  docHan('【水】を 飲みます。', ['すい', 'みず', 'こおり', 'みづ'], 1, '水 đứng một mình = みず (nước). すい là âm Hán (水曜日 = すいようび).'),
  docHan('【公園】で 本を 読みます。', ['こうえい', 'こえん', 'こうえん', 'こううん'], 2, '公園 = こうえん (công viên).'),
  // ── chọn chữ Hán ──
  chonHan('【きんようび】に 銀行へ 行きます。', ['金曜日', '全曜日', '金曜目', '金躍日'], 0, 'きんようび = 金曜日 (thứ Sáu). 全 (toàn) nhìn giống 金; 目 khác 日; 躍 khác 曜.'),
  chonHan('【あさ】 コーヒーを 飲みます。', ['潮', '朝', '期', '胡'], 1, 'あさ = 朝 (buổi sáng). 潮 (thuỷ triều) có thêm bộ nước; 期, 胡 là chữ khác.'),
  chonHan('スーパーで 肉を【かいます】。', ['員います', '貝います', '買います', '賈います'], 2, 'かいます = 買います (mua): 罒 ở trên + 貝. 員 là chữ "viên" trong 会社員.'),
  chonHan('【よる】 テレビを 見ます。', ['夜', '液', '役', '校'], 0, 'よる = 夜 (buổi tối, ban đêm). 液 có thêm bộ nước; 役, 校 là chữ khác.'),
  chonHan('この ペンは【せんえん】です。', ['干円', '千円', '十円', '午円'], 1, 'せんえん = 千円 (1000 yên): 千 có nét phẩy trên đầu; 干 nằm ngang, 十 = 10.'),
  chonHan('【やさい】を 食べます。', ['野采', '理菜', '野葉', '野菜'], 3, 'やさい = 野菜 (rau): 野 + 菜 (có bộ thảo 艹 ở trên).'),
  // ── từ vựng ──
  tu('「しんぶん」 nghĩa là gì?', ['báo', 'tạp chí', 'sách', 'thư'], 0, 'しんぶん (新聞) = báo, tờ báo.'),
  tu('Từ nào KHÁC loại với ba từ còn lại?', ['なつ', 'あき', 'はなび', 'ふゆ'], 2, 'はなび = pháo hoa; なつ (hè), あき (thu), ふゆ (đông) là mùa.'),
  tu('「はたらきます」 nghĩa là gì?', ['nghỉ', 'làm việc', 'học', 'ngủ'], 1, 'はたらきます = làm việc. やすみます = nghỉ, べんきょうします = học, ねます = ngủ.'),
  tu('"Thứ Năm" tiếng Nhật là:', ['きんようび', 'かようび', 'どようび', 'もくようび'], 3, 'Thứ Năm = もくようび (木曜日). きんようび thứ Sáu, かようび thứ Ba, どようび thứ Bảy.'),
  tu('「さかな」 nghĩa là gì?', ['thịt', 'cá', 'trứng', 'rau'], 1, 'さかな = cá. にく = thịt, たまご = trứng, やさい = rau.'),
  tu('Chọn từ điền vào chỗ trống: CDで おんがくを（　）。', ['みます', 'よみます', 'ききます', 'かきます'], 2, 'おんがくを ききます = nghe nhạc.'),
  tu('「エレベーター」 nghĩa là gì?', ['thang cuốn', 'nhà vệ sinh', 'quầy thông tin', 'thang máy'], 3, 'エレベーター = thang máy. エスカレーター = thang cuốn, トイレ = nhà vệ sinh, うけつけ = quầy thông tin.'),
  tu('Từ nào nghĩa là "mùa xuân"?', ['はる', 'なつ', 'あき', 'ふゆ'], 0, 'はる = mùa xuân. なつ hè, あき thu, ふゆ đông.'),
  // ── ngữ pháp ──
  np('まいばん ほん（　）よみます。', ['で', 'を', 'に', 'へ'], 1, 'Đọc CÁI GÌ ⇒ を (ポイント 18).'),
  np('なつやすみに にほん（　）いきます。', ['で', 'を', 'へ', 'の'], 2, 'Đi ĐẾN nơi nào ⇒ へ (ポイント 17).'),
  np('スーパー（　）やさいを かいます。', ['で', 'に', 'へ', 'を'], 0, 'Nơi diễn ra hành động mua ⇒ で (ポイント 20).'),
  np('どようび（　）なにを しますか。', ['で', 'に', 'を', 'へ'], 1, 'Thứ trong tuần + に ⇒ làm việc gì vào thứ Bảy (ポイント 19).'),
  np('きょう（　）としょかんへ いきます。', ['に', X, 'を', 'で'], 1, 'きょう / まいにち / いま… KHÔNG đi với に (ポイント 19).'),
  np('ひるやすみは じゅうにじ（　）いちじ（　）です。', ['から／まで', 'まで／から', 'に／から', 'から／に'], 0, 'Từ 12 giờ đến 1 giờ ⇒ から／まで (ポイント 21).'),
  np('A：これは（　）の CDですか。B：おんがくの CDです。', ['だれ', 'どこ', 'いつ', 'なん'], 3, 'B trả lời nội dung (CD nhạc) ⇒ hỏi なんの (ポイント 12).'),
  np('A：これは（　）の かばんですか。B：アンナさんのです。', ['だれ', 'なん', 'どこ', 'どちら'], 0, 'B trả lời chủ sở hữu ⇒ だれの (ポイント 14).'),
  np('A：すみません、（　）は なんですか。（món ăn ở xa cả hai người）B：あれは すしです。', ['それ', 'あれ', 'この', 'あそこ'], 1,
    'Vật ở xa cả người nói lẫn người nghe ⇒ あれ (ポイント 7). B cũng đáp あれは.'),
  np('A：すみません、エレベーターは どこですか。B：（　）です。（thang máy ở ngay cạnh người hỏi A）', ['ここ', 'あそこ', 'そこ', 'どこ'], 2,
    'Nơi ở gần người NGHE (A) ⇒ B nói そこ (ポイント 9).'),
  np('あさは なに（　）たべません。', ['を', 'も', 'が', 'で'], 1, 'Không ăn gì cả ⇒ なにも + V ません (ポイント 23).'),
  np('A：まいにち べんきょうしますか。B：いいえ、（　）。', ['べんきょうします', 'べんきょうじゃありません', 'べんきょうですか', 'べんきょうしません'], 3,
    'Phủ định của động từ: V ます → V ません (ポイント 16). じゃありません dùng cho danh từ.'),
  np('パンや くだもの（　）を かいます。', ['など', 'も', 'と', 'や'], 0, 'N1 や N2 など = N1, N2… (liệt kê tiêu biểu) — ポイント 22.'),
  np('A：いま なんじですか。B：（　）です。（10:30）', ['じゅうにじはん', 'じゅうじはん', 'じゅうじはんぷん', 'とおじはん'], 1,
    '10:30 = じゅうじはん (はん = rưỡi; cũng nói じゅうじ さんじゅっぷん). じゅうにじはん = 12:30; はん không thêm ぷん; とお là "10 cái".'),
  // ── hội thoại ──
  ht('A：いらっしゃいませ。B：すみません、この とけいは いくらですか。A：（　）。', ['いちまんえんですか', 'ひとつです', 'いちまんえんです', 'いっかいです'], 2,
    'Hỏi いくら ⇒ trả lời giá: いちまんえんです (10.000 yên).'),
  ht('A：ジュースを（　）ください。（3 ly）', ['みっか', 'みっつ', 'さんがい', 'さんにん'], 1, '3 cái/ly ⇒ みっつ (〜つ). みっか = ngày 3, さんがい = tầng 3, さんにん = 3 người.'),
  ht('A：にちようびに なにを しますか。B：（　）。', ['うちで ほんを よみます', 'にちようびです', 'うちへ ほんを よみます', 'はい、します'], 0,
    'Hỏi なにを しますか ⇒ trả lời hoạt động: うちで ほんを よみます (nơi hành động ⇒ で).'),
  ht('Buổi tối trước khi đi ngủ, bạn chào người nhà:', ['おはようございます', 'おやすみなさい', 'いってきます', 'こんにちは'], 1, 'Chúc ngủ ngon: おやすみなさい.'),
  ht('A：「さようなら」は えいごで なんですか。B：（　）。', ['えいごです', '「Goodbye」ですか', '「Goodbye」です', 'はい、えいごです'], 2,
    'N は 〜語で なんですか ⇒ 「từ đó」です (ポイント 15).'),
  ht('Muốn hỏi "Bạn thường đi ngủ lúc mấy giờ?", câu đúng là:', ['なんじを ねますか。', 'なんじに ねますか。', 'なんじで ねますか。', 'なんじへ ねますか。'], 1,
    'Thời điểm có con số ⇒ に: なんじに ねますか.'),
  // ── ĐỌC HIỂU (3 điểm/câu) ──
  doc(DOAN_2A, 'ナムさんの しゅみは 何ですか。', ['Bóng đá và đọc sách', 'Bóng đá và âm nhạc', 'Tennis và âm nhạc', 'Du lịch và âm nhạc'], 1,
    'しゅみは サッカーと 音楽です = bóng đá và âm nhạc.'),
  doc(DOAN_2A, 'Câu nào ĐÚNG với đoạn văn?', [
    'Nam 22 tuổi.', 'Giờ học từ 9 giờ đến 4 giờ.', 'Chủ nhật Nam chơi bóng đá ở công viên.', 'Nam học tiếng Nhật ở trường từ thứ Hai đến thứ Sáu.',
  ], 3, '月曜日から 金曜日まで 学校で 日本語を 勉強します. Nam 20 tuổi (二十歳 = はたち); học từ 9 giờ đến 3 giờ; đá bóng vào THỨ BẢY.'),
  doc(DOAN_2B, 'マリヤムさんは 何を 飲みますか。', ['Bia', 'Cà phê', 'Hồng trà', 'Nước hoa quả'], 2, 'マリヤムさんは カレーと 紅茶 (こうちゃ = hồng trà) を 注文します. Bia là của Daniel.'),
  doc(DOAN_2B, 'Món ăn và đồ uống của Daniel tổng cộng bao nhiêu tiền?', ['1100 yên', '1700 yên', '1200 yên', '1500 yên'], 1,
    'Daniel gọi とんかつ 千二百円 (1200) + ビール 五百円 (500) = 1700 yên. 1100 yên là phần của Mariyam (800 + 300).'),
];

export const DE_KHUON_CO: CauDeThi[][] = [DE_1, DE_2];
