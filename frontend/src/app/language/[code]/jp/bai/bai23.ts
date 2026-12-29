/**
 * KHOÁ JP · Bài 23 — ～とき (る ↔ た), V る と: hễ … là …, chỉ đường, ～と ～く／に なります, V ます + ながら (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả lời hẹn 子どものとき (Bài 13), ～とき (Bài 19). ～たら, ～ば để N4, chỉ nêu tên.
 * Chữ viết: あきます, しまります viết kana; 押, 引, 開, 閉 nêu riêng để nhận mặt trên cửa và thang máy; ôn chữ cũ trong từ ghép
 * ({左右|さゆう}, {出入口|でいりぐち}).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん, うけつけ, てんいん, いしゃ (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng へ/に trước động từ di chuyển.
 * Phần tử ĐẦU là bản chữ Hán đầy đủ (trang hiện nó làm "Đáp án").
 */
const RUBY = /\{([^|}]+)\|([^}]+)\}/g;
function ans(...forms: string[]): string[] {
  const out = new Set<string>();
  for (const f of forms) {
    const n = [...f.matchAll(RUBY)].length;
    const bases: string[] = [];
    if (n <= 6) {
      for (let mask = 0; mask < 1 << n; mask++) {
        let i = 0;
        bases.push(f.replace(RUBY, (_m, k: string, r: string) => ((mask >> i++) & 1 ? r : k)));
      }
    } else {
      bases.push(f.replace(RUBY, '$1'), f.replace(RUBY, '$2'));
    }
    for (const b of bases) {
      // "N へ 行く" ≈ "N に 行く" — chấp nhận cả hai.
      out.add(b);
      out.add(b.replace(/へ(行|い|来|き|く|こ|かえ)/g, 'に$1'));
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b23-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: この ボタンを おすと・ひまな とき、何を しますか・おんがくを 聞きながら はしります',
  goal: 'Chỉ đường và chỉ cách dùng máy bằng と, nói "khi…" bằng とき, nói hai việc làm cùng lúc bằng ながら.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 23 — hôm nay học gì',
      items: [
        '**V る と** = hễ … là …: kết quả luôn xảy ra. Dùng để chỉ đường, chỉ cách dùng máy.',
        '**～とき** = khi …: {子|こ}ども**の とき**, ひま**な とき**, ねる **とき**.',
        '**V ます bỏ ます + ながら** = vừa … vừa …: {聞|き}き**ながら** はしります.',
        '**と** không đi với rủ rê, nhờ vả, ý muốn. Đó là chỗ người Việt hay sai nhất.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 23 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Ở ga, trước máy bán vé', 'Chỉ cách dùng máy, chỉ đường.', 'この ボタンを おす**と** …'],
        ['2. Nói chuyện lúc rảnh', 'Nói khi rảnh, khi buồn, hồi nhỏ làm gì.', 'ひまな **とき**, {子|こ}どもの **とき**'],
        ['3. Buổi sáng của Tanaka', 'Kể hai việc làm cùng lúc.', '{聞|き}き**ながら** はしります'],
      ],
    },
    {
      t: 'p',
      text: 'Bạn đã gặp **～とき** ở phần từ vựng Bài 19 và vài câu đọc hiểu. Hôm nay học đủ bốn cách nối.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Trước máy bán vé: この ボタンを おすと' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike không biết nạp tiền vào thẻ tàu. Nhân viên ga chỉ giúp, rồi chỉ đường ra.',
    },
    {
      t: 'dialogue',
      title: 'Trước máy',
      lines: [
        { who: 'マイク', role: 'b', text: 'すみません、このきかいのつかいかたをおしえてください。', ro: 'Sumimasen, kono kikai no tsukaikata o oshiete kudasai.', vi: 'Xin lỗi, chỉ giúp tôi cách dùng máy này.' },
        { who: 'うけつけ', role: 'b', text: 'はい。ここにカードを{入|い}れて、このボタンをおします。', ro: 'Hai. Koko ni kādo o irete, kono botan o oshimasu.', vi: 'Vâng. Anh cho thẻ vào đây rồi bấm nút này.' },
        { who: 'マイク', role: 'b', text: 'ボタンをおすと、どうなりますか。', ro: 'Botan o osu to, dō narimasu ka.', vi: 'Bấm nút thì sẽ thế nào ạ?' },
        { who: 'うけつけ', role: 'b', text: 'お{金|かね}を{入|い}れるところがあきます。', ro: 'Okane o ireru tokoro ga akimasu.', vi: 'Chỗ cho tiền sẽ mở ra.' },
        { who: 'マイク', role: 'b', text: 'あ、あきました。ありがとうございます。それから、{南口|みなみぐち}はどちらですか。', ro: 'A, akimashita. Arigatō gozaimasu. Sorekara, minamiguchi wa dochira desu ka.', vi: 'A, mở rồi. Cảm ơn anh. Với lại, cửa nam ở phía nào ạ?' },
        { who: 'うけつけ', role: 'b', text: 'このかいだんを{上|あ}がると、{右|みぎ}にあります。', ro: 'Kono kaidan o agaru to, migi ni arimasu.', vi: 'Lên cầu thang này là thấy ở bên phải.' },
        { who: 'マイク', role: 'b', text: '{南口|みなみぐち}を{出|で}ると、バスていがありますか。', ro: 'Minamiguchi o deru to, basutei ga arimasu ka.', vi: 'Ra cửa nam thì có bến xe buýt không ạ?' },
        { who: 'うけつけ', role: 'b', text: 'はい、{出|で}るとすぐ{左|ひだり}にあります。', ro: 'Hai, deru to sugu hidari ni arimasu.', vi: 'Có, ra là thấy ngay bên trái.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**ボタンをおすと、…あきます** = hễ bấm nút là mở: lần nào cũng vậy → **と**.',
        '**{上|あ}がると、{右|みぎ}にあります**: chỉ đường luôn dùng V る + と + (nơi) に あります.',
        '**どうなりますか** = sẽ thế nào, chuyện gì xảy ra. Hỏi kết quả.',
        'Vế sau と kể **kết quả**, không phải lời nhờ: ~~{上|あ}がると、{右|みぎ}へ{行|い}ってください~~.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ボタンをおすと、きっぷが{出|で}ます。', ro: 'Botan o osu to, kippu ga demasu.', vi: 'Bấm nút là vé ra.' },
        { en: 'このかいだんを{上|あ}がると、{右|みぎ}にあります。', ro: 'Kono kaidan o agaru to, migi ni arimasu.', vi: 'Lên cầu thang này là thấy ở bên phải.' },
        { en: '{南口|みなみぐち}を{出|で}ると、バスていがあります。', ro: 'Minamiguchi o deru to, basutei ga arimasu.', vi: 'Ra cửa nam là có bến xe buýt.' },
        { en: 'おすと、どうなりますか。', ro: 'Osu to, dō narimasu ka.', vi: 'Bấm thì sẽ thế nào?' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Lúc rảnh: ひまな とき、{何|なに}を しますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ, Lan và cô Yamada nói chuyện.',
    },
    {
      t: 'dialogue',
      title: 'Giờ nghỉ',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ランさんは、ひまなとき、{何|なに}をしますか。', ro: 'Ran-san wa, himana toki, nani o shimasu ka.', vi: 'Khi rảnh Lan làm gì?' },
        { who: 'ラン', role: 'a', text: 'ひまなときは、まんがを{読|よ}みます。{先生|せんせい}は？', ro: 'Himana toki wa, manga o yomimasu. Sensei wa?', vi: 'Khi rảnh em đọc truyện tranh ạ. Còn cô?' },
        { who: 'やまだ先生', role: 'c', text: 'わたしはピアノをひきます。{子|こ}どものとき、{毎日|まいにち}れんしゅうしました。', ro: 'Watashi wa piano o hikimasu. Kodomo no toki, mainichi renshū shimashita.', vi: 'Cô chơi piano. Hồi nhỏ ngày nào cô cũng tập.' },
        { who: 'ラン', role: 'a', text: 'すごいですね。さびしいときもひきますか。', ro: 'Sugoi desu ne. Sabishii toki mo hikimasu ka.', vi: 'Giỏi quá ạ. Khi buồn cô cũng chơi ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'ええ。つかれたときや、ねむくないときもひきますよ。', ro: 'Ē. Tsukareta toki ya, nemukunai toki mo hikimasu yo.', vi: 'Ừ. Cả khi mệt hay khi không buồn ngủ cô cũng chơi.' },
        { who: 'ラン', role: 'a', text: 'わたしはさびしいとき、{国|くに}の{母|はは}に{電話|でんわ}します。', ro: 'Watashi wa sabishii toki, kuni no haha ni denwa shimasu.', vi: 'Khi buồn em gọi cho mẹ ở quê nhà ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'こまったときは、いつでも{話|はな}してくださいね。', ro: 'Komatta toki wa, itsudemo hanashite kudasai ne.', vi: 'Khi gặp khó khăn thì lúc nào cũng cứ nói với cô nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        'Nối とき theo loại từ: ひま**な**とき · {子|こ}ども**の**とき · さびし**い**とき · つかれ**た**とき.',
        '**とき、…** ↔ **ときは、…**: thêm は khi nêu thành chủ đề "những khi…".',
        '**こまったとき** = khi (đã) gặp khó khăn: việc xảy ra trước nên dùng た.',
        'Vế sau とき **được** dùng てください. Đây là khác biệt lớn với と.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ひまなとき、まんがを{読|よ}みます。', ro: 'Himana toki, manga o yomimasu.', vi: 'Khi rảnh tôi đọc truyện tranh.' },
        { en: '{子|こ}どものとき、{毎日|まいにち}れんしゅうしました。', ro: 'Kodomo no toki, mainichi renshū shimashita.', vi: 'Hồi nhỏ ngày nào tôi cũng tập.' },
        { en: 'さびしいとき、{母|はは}に{電話|でんわ}します。', ro: 'Sabishii toki, haha ni denwa shimasu.', vi: 'Khi buồn tôi gọi cho mẹ.' },
        { en: 'こまったときは、{話|はな}してください。', ro: 'Komatta toki wa, hanashite kudasai.', vi: 'Khi gặp khó khăn thì hãy nói nhé.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Buổi sáng của Tanaka: {聞|き}きながら はしります' },
    {
      t: 'p',
      text: '**Bối cảnh.** Kim gặp Tanaka vừa chạy bộ về. Nói thân mật.',
    },
    {
      t: 'dialogue',
      title: 'Sáng sớm',
      lines: [
        { who: 'キム', role: 'c', text: 'おはよう。まいあさはしるの？', ro: 'Ohayō. Maiasa hashiru no?', vi: 'Chào buổi sáng. Sáng nào cũng chạy à?' },
        { who: 'たなか', role: 'b', text: 'うん。おんがくを{聞|き}きながら{30分|さんじゅっぷん}はしる。', ro: 'Un. Ongaku o kikinagara sanjuppun hashiru.', vi: 'Ừ. Vừa nghe nhạc vừa chạy 30 phút.' },
        { who: 'キム', role: 'c', text: '{聞|き}きながらはしると、あぶなくない？', ro: 'Kikinagara hashiru to, abunakunai?', vi: 'Vừa nghe vừa chạy thì không nguy hiểm à?' },
        { who: 'たなか', role: 'b', text: 'こうえんの{中|なか}だけだよ。{道|みち}をわたるときは、イヤホンをとる。', ro: 'Kōen no naka dake da yo. Michi o wataru toki wa, iyahon o toru.', vi: 'Chỉ trong công viên thôi. Khi sang đường tớ tháo tai nghe.' },
        { who: 'キム', role: 'c', text: 'なるほど。わたしはあさごはんを{食|た}べながらニュースを{見|み}る。', ro: 'Naruhodo. Watashi wa asagohan o tabenagara nyūsu o miru.', vi: 'Ra vậy. Tớ thì vừa ăn sáng vừa xem tin tức.' },
        { who: 'たなか', role: 'b', text: 'それもいいね。はしると、よるよくねることができるよ。', ro: 'Sore mo ii ne. Hashiru to, yoru yoku neru koto ga dekiru yo.', vi: 'Thế cũng hay. Chạy bộ thì tối ngủ ngon đấy.' },
        { who: 'キム', role: 'c', text: 'じゃ、あしたからいっしょにはしる！', ro: 'Ja, ashita kara isshoni hashiru!', vi: 'Vậy từ mai tớ chạy cùng!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{聞|き}きながらはしる**: việc **chính** là はしる (cuối câu), việc **kèm theo** đứng trước ながら.',
        '**はしると、よくねることができる**: chạy bộ là ngủ ngon → quy luật, dùng と.',
        '**わたるとき**: đang/sắp sang đường → thể từ điển.',
        '**はしるの？**: の ở cuối câu hỏi thân mật (Bài 20).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'おんがくを{聞|き}きながらはしります。', ro: 'Ongaku o kikinagara hashirimasu.', vi: 'Tôi vừa nghe nhạc vừa chạy.' },
        { en: 'あさごはんを{食|た}べながらニュースを{見|み}ます。', ro: 'Asagohan o tabenagara nyūsu o mimasu.', vi: 'Tôi vừa ăn sáng vừa xem tin tức.' },
        { en: '{道|みち}をわたるとき、イヤホンをとります。', ro: 'Michi o wataru toki, iyahon o torimasu.', vi: 'Khi sang đường tôi tháo tai nghe.' },
        { en: 'はしると、よるよくねることができます。', ro: 'Hashiru to, yoru yoku neru koto ga dekimasu.', vi: 'Chạy bộ thì tối ngủ ngon.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        '~~ボタンをおすと、カードを{入|い}れてください~~ → **ボタンをおして、カードを{入|い}れてください**. Sau と không nhờ vả.',
        '~~{子|こ}どもとき~~ → **{子|こ}どものとき**. ~~ひまとき~~ → **ひまなとき**.',
        '~~{聞|き}くながら~~, ~~{聞|き}いてながら~~ → **{聞|き}きながら**.',
        '~~{上|あ}がりますと~~: có trong lời rất lịch sự, nhưng ở mức này dùng **{上|あ}がると**.',
        'Hai người khác nhau làm hai việc thì **không** dùng ながら.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b23-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: máy móc và nút bấm, đi đường, chỉ đường, việc nhà và buổi sáng, sức khoẻ và cảm xúc, thời điểm',
  goal: 'Nhớ 47 từ để chỉ cách dùng máy, chỉ đường và nói về từng thời điểm trong ngày.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **máy móc**, **đi đường**, **việc nhà, buổi sáng**, **sức khoẻ, cảm xúc**, **thời điểm**.',
        'Cặp động từ **tự xảy ra** ↔ **người làm**: ドアが**あきます** ↔ ドアを**あけます**. Sau と hay gặp loại tự xảy ra.',
        'Học động từ kèm trợ từ: かいだん**を** {上|あ}がります, かど**を** まがります.',
      ],
    },
    { t: 'h', text: '1. Máy móc, nút bấm' },
    {
      t: 'vocab',
      items: [
        { w: 'きかい', pos: 'danh từ', ipa: 'kikai', vi: 'máy, máy móc', ex: 'このきかいはべんりです。', exRo: 'Kono kikai wa benri desu.', exVi: 'Máy này tiện.', more: 'Chữ Hán 機械 (CƠ GIỚI).' },
        { w: 'スイッチ', pos: 'danh từ', ipa: 'suitchi', vi: 'công tắc', ex: 'スイッチをおすと、{電気|でんき}がつきます。', exRo: 'Suitchi o osu to, denki ga tsukimasu.', exVi: 'Bấm công tắc là đèn sáng.', more: 'Tiếng Anh *switch*. Nút bấm: ボタン (Bài 16).' },
        { w: 'リモコン', pos: 'danh từ', ipa: 'rimokon', vi: 'điều khiển từ xa', ex: 'リモコンはどこですか。', exRo: 'Rimokon wa doko desu ka.', exVi: 'Điều khiển ở đâu?', more: 'Rút gọn từ *remote control*.' },
        { w: 'ひきます', pos: 'động từ nhóm I', ipa: 'hikimasu', vi: 'kéo', ex: 'ドアをひいてください。', exRo: 'Doa o hiite kudasai.', exVi: 'Hãy kéo cửa.', more: 'Cùng âm với ひきます (chơi đàn). Trên cửa ghi {引|ひ}く = kéo.' },
        { w: 'うごきます', pos: 'động từ nhóm I', ipa: 'ugokimasu', vi: 'chuyển động, chạy (máy)', ex: 'このとけいはうごいていません。', exRo: 'Kono tokei wa ugoite imasen.', exVi: 'Đồng hồ này không chạy.', more: 'Người: からだがうごきます.' },
        { w: 'とまります', pos: 'động từ nhóm I', ipa: 'tomarimasu', vi: 'dừng lại', ex: 'バスがとまりました。', exRo: 'Basu ga tomarimashita.', exVi: 'Xe buýt dừng rồi.', more: 'Cùng âm với とまります (trọ lại, Bài 19).' },
        { w: 'あきます', pos: 'động từ nhóm I', ipa: 'akimasu', vi: '(cửa) mở ra', ex: 'ドアがあきます。', exRo: 'Doa ga akimasu.', exVi: 'Cửa mở ra.', more: 'Tự mở: **が**. Mình mở: ドア**を** あけます.' },
        { w: 'しまります', pos: 'động từ nhóm I', ipa: 'shimarimasu', vi: '(cửa) đóng lại', ex: 'ドアがしまります。', exRo: 'Doa ga shimarimasu.', exVi: 'Cửa đóng lại.', more: 'Mình đóng: しめます. Câu này nghe trên tàu hằng ngày.' },
        { w: 'つきます', pos: 'động từ nhóm I', ipa: 'tsukimasu', vi: '(đèn, máy) bật lên', ex: '{電気|でんき}がつきました。', exRo: 'Denki ga tsukimashita.', exVi: 'Đèn sáng rồi.', more: 'Mình bật: つけます.' },
        { w: 'きえます', pos: 'động từ nhóm II', ipa: 'kiemasu', vi: '(đèn) tắt, biến mất', ex: '{電気|でんき}がきえました。', exRo: 'Denki ga kiemashita.', exVi: 'Đèn tắt rồi.', more: 'Mình tắt: けします.' },
        { w: 'おと', pos: 'danh từ', ipa: 'oto', vi: 'âm thanh, tiếng (vật)', ex: 'へんなおとがします。', exRo: 'Henna oto ga shimasu.', exVi: 'Có tiếng lạ.', more: 'Tiếng người: こえ.' },
        { w: 'じゅうでんします', pos: 'động từ nhóm III', ipa: 'jūden shimasu', vi: 'sạc pin', ex: 'ねるまえにスマホをじゅうでんします。', exRo: 'Neru mae ni sumaho o jūden shimasu.', exVi: 'Trước khi ngủ tôi sạc điện thoại.', more: 'Chữ Hán 充電します.' },
      ],
    },
    { t: 'h', text: '2. Đi đường, chỉ đường' },
    {
      t: 'vocab',
      items: [
        { w: 'ほどう', pos: 'danh từ', ipa: 'hodō', vi: 'vỉa hè', ex: 'ほどうをあるいてください。', exRo: 'Hodō o aruite kudasai.', exVi: 'Hãy đi trên vỉa hè.', more: 'Chữ Hán 歩{道|みち} (BỘ ĐẠO).' },
        { w: 'とおります', pos: 'động từ nhóm I', ipa: 'tōrimasu', vi: 'đi ngang qua', ex: '{毎日|まいにち}{学校|がっこう}の{前|まえ}をとおります。', exRo: 'Mainichi gakkō no mae o tōrimasu.', exVi: 'Ngày nào tôi cũng đi ngang qua trường.', more: 'Nơi đi qua: **を**.' },
        { w: 'すすみます', pos: 'động từ nhóm I', ipa: 'susumimasu', vi: 'tiến lên, đi tiếp', ex: 'まっすぐすすむと、はしがあります。', exRo: 'Massugu susumu to, hashi ga arimasu.', exVi: 'Cứ đi thẳng là có cây cầu.', more: 'Chữ Hán 進みます.' },
        { w: 'もどります', pos: 'động từ nhóm I', ipa: 'modorimasu', vi: 'quay lại', ex: '{駅|えき}にもどりましょう。', exRo: 'Eki ni modorimashō.', exVi: 'Ta quay lại ga đi.', more: 'Về nhà thì dùng かえります.' },
        { w: 'こうさてん', pos: 'danh từ', ipa: 'kōsaten', vi: 'ngã tư', ex: 'こうさてんをまっすぐ{行|い}きます。', exRo: 'Kōsaten o massugu ikimasu.', exVi: 'Đi thẳng qua ngã tư.', more: 'Chữ Hán 交差点.' },
        { w: 'まよいます', pos: 'động từ nhóm I', ipa: 'mayoimasu', vi: 'lạc (đường), phân vân', ex: '{道|みち}にまよいました。', exRo: 'Michi ni mayoimashita.', exVi: 'Tôi bị lạc đường.', more: 'Đi với **に**: {道|みち}に まよいます.' },
        { w: '{上|あ}がります', pos: 'động từ nhóm I', ipa: 'agarimasu', vi: 'đi lên, tăng', ex: 'かいだんを{上|あ}がります。', exRo: 'Kaidan o agarimasu.', exVi: 'Tôi đi lên cầu thang.', more: 'Tay giơ lên: {手|て}**を** あげます (Bài 14).' },
        { w: '{下|さ}がります', pos: 'động từ nhóm I', ipa: 'sagarimasu', vi: 'lùi xuống, giảm', ex: 'ねつが{下|さ}がりました。', exRo: 'Netsu ga sagarimashita.', exVi: 'Hạ sốt rồi.', more: 'Trái nghĩa: {上|あ}がります.' },
        { w: 'バスてい', pos: 'danh từ', ipa: 'basutei', vi: 'bến xe buýt', ex: 'バスていで{友|とも}だちをまちます。', exRo: 'Basutei de tomodachi o machimasu.', exVi: 'Tôi đợi bạn ở bến xe buýt.', more: 'Trạm dừng ven đường.' },
        { w: 'つきあたり', pos: 'danh từ', ipa: 'tsukiatari', vi: 'cuối đường (chỗ cụt)', ex: 'つきあたりにトイレがあります。', exRo: 'Tsukiatari ni toire ga arimasu.', exVi: 'Cuối lối có nhà vệ sinh.', more: 'Hay gặp khi hỏi đường trong toà nhà.' },
      ],
    },
    { t: 'h', text: '3. Việc nhà, buổi sáng' },
    {
      t: 'vocab',
      items: [
        { w: 'イヤホン', pos: 'danh từ', ipa: 'iyahon', vi: 'tai nghe', ex: 'イヤホンでおんがくを{聞|き}きます。', exRo: 'Iyahon de ongaku o kikimasu.', exVi: 'Tôi nghe nhạc bằng tai nghe.', more: 'Tiếng Anh *earphone*.' },
        { w: 'とります', pos: 'động từ nhóm I', ipa: 'torimasu', vi: 'tháo ra, lấy', ex: 'めがねをとってください。', exRo: 'Megane o totte kudasai.', exVi: 'Hãy tháo kính ra.', more: 'Cùng âm với とります (chụp ảnh).' },
        { w: 'ラジオたいそう', pos: 'danh từ', ipa: 'rajio taisō', vi: 'thể dục theo đài', ex: 'こうえんでラジオたいそうをします。', exRo: 'Kōen de rajio taisō o shimasu.', exVi: 'Tôi tập thể dục theo đài ở công viên.', more: 'Bài thể dục quen thuộc với người Nhật.' },
        { w: 'はみがきします', pos: 'động từ nhóm III', ipa: 'hamigaki shimasu', vi: 'đánh răng', ex: 'はみがきしながら、かがみを{見|み}ます。', exRo: 'Hamigaki shinagara, kagami o mimasu.', exVi: 'Tôi vừa đánh răng vừa soi gương.', more: 'Danh từ: はみがき.' },
        { w: 'メモします', pos: 'động từ nhóm III', ipa: 'memo shimasu', vi: 'ghi chép', ex: '{電話|でんわ}しながらメモします。', exRo: 'Denwa shinagara memo shimasu.', exVi: 'Tôi vừa nghe điện thoại vừa ghi.', more: 'Danh từ: メモ.' },
        { w: 'かんがえごと', pos: 'danh từ', ipa: 'kangaegoto', vi: 'việc phải nghĩ ngợi', ex: 'かんがえごとをしながらあるきます。', exRo: 'Kangaegoto o shinagara arukimasu.', exVi: 'Tôi vừa đi vừa nghĩ.', more: 'かんがえます + こと.' },
        { w: 'かがみ', pos: 'danh từ', ipa: 'kagami', vi: 'gương', ex: 'かがみの{前|まえ}に{立|た}ちます。', exRo: 'Kagami no mae ni tachimasu.', exVi: 'Tôi đứng trước gương.', more: 'Chữ Hán 鏡 (KÍNH).' },
        { w: 'すいはんき', pos: 'danh từ', ipa: 'suihanki', vi: 'nồi cơm điện', ex: 'すいはんきのボタンをおします。', exRo: 'Suihanki no botan o oshimasu.', exVi: 'Tôi bấm nút nồi cơm điện.', more: 'Chữ Hán 炊飯器.' },
        { w: 'めざまし', pos: 'danh từ', ipa: 'mezamashi', vi: 'đồng hồ báo thức', ex: 'めざましを{6時|ろくじ}にします。', exRo: 'Mezamashi o rokuji ni shimasu.', exVi: 'Tôi đặt báo thức 6 giờ.', more: 'Đầy đủ: めざましどけい.' },
      ],
    },
    { t: 'h', text: '4. Sức khoẻ, cảm xúc' },
    {
      t: 'vocab',
      items: [
        { w: 'けが', pos: 'danh từ', ipa: 'kega', vi: 'vết thương', ex: 'けがをしたとき、びょういんへ{行|い}きました。', exRo: 'Kega o shita toki, byōin e ikimashita.', exVi: 'Khi bị thương tôi đã tới bệnh viện.', more: 'Bị thương: けが**を します**.' },
        { w: 'ころびます', pos: 'động từ nhóm I', ipa: 'korobimasu', vi: 'ngã, té', ex: 'ゆきの{日|ひ}にころびました。', exRo: 'Yuki no hi ni korobimashita.', exVi: 'Tôi bị ngã hôm trời tuyết.', more: 'Thể て: ころん**で**.' },
        { w: 'すべります', pos: 'động từ nhóm I', ipa: 'suberimasu', vi: 'trượt chân, trơn', ex: '{雨|あめ}がふると、この{道|みち}はすべります。', exRo: 'Ame ga furu to, kono michi wa suberimasu.', exVi: 'Cứ mưa là đường này trơn.', more: 'Biển báo: すべります = coi chừng trơn.' },
        { w: '{気分|きぶん}', pos: 'danh từ', ipa: 'kibun', vi: 'tâm trạng, cảm giác trong người', ex: '{花|はな}を{見|み}ると、{気分|きぶん}がよくなります。', exRo: 'Hana o miru to, kibun ga yoku narimasu.', exVi: 'Ngắm hoa là tâm trạng tốt lên.', more: 'Đã gặp ở phần chữ Hán Bài 19.' },
        { w: 'びっくりします', pos: 'động từ nhóm III', ipa: 'bikkuri shimasu', vi: 'giật mình, ngạc nhiên', ex: '{大|おお}きいおとにびっくりしました。', exRo: 'Ōkii oto ni bikkuri shimashita.', exVi: 'Tôi giật mình vì tiếng động lớn.', more: 'Nguyên nhân: **に**.' },
        { w: 'きんちょうします', pos: 'động từ nhóm III', ipa: 'kinchō shimasu', vi: 'hồi hộp, căng thẳng', ex: 'スピーチのとき、きんちょうします。', exRo: 'Supīchi no toki, kinchō shimasu.', exVi: 'Khi phát biểu tôi hồi hộp.', more: 'Chữ Hán 緊張します.' },
        { w: 'あんしんします', pos: 'động từ nhóm III', ipa: 'anshin shimasu', vi: 'yên tâm', ex: '{母|はは}のこえを{聞|き}くと、あんしんします。', exRo: 'Haha no koe o kiku to, anshin shimasu.', exVi: 'Nghe giọng mẹ là tôi yên tâm.', more: 'Trái nghĩa: しんぱいします.' },
        { w: 'いねむりします', pos: 'động từ nhóm III', ipa: 'inemuri shimasu', vi: 'ngủ gật', ex: 'じゅぎょうでいねむりしました。', exRo: 'Jugyō de inemuri shimashita.', exVi: 'Tôi ngủ gật trong giờ học.', more: 'Ngủ trưa: ひるねします.' },
      ],
    },
    { t: 'h', text: '5. Thời điểm' },
    {
      t: 'vocab',
      items: [
        { w: 'いつでも', pos: 'phó từ', ipa: 'itsudemo', vi: 'lúc nào cũng được', ex: 'いつでも{来|き}てください。', exRo: 'Itsudemo kite kudasai.', exVi: 'Lúc nào tới cũng được.', more: 'いつ + でも.' },
        { w: '{子|こ}どものとき', pos: 'cụm từ', ipa: 'kodomo no toki', vi: 'hồi nhỏ', ex: '{子|こ}どものとき、いなかにすんでいました。', exRo: 'Kodomo no toki, inaka ni sunde imashita.', exVi: 'Hồi nhỏ tôi sống ở quê.', more: 'Cũng nói: {小|ちい}さい とき.' },
        { w: 'わかいとき', pos: 'cụm từ', ipa: 'wakai toki', vi: 'hồi trẻ', ex: '{父|ちち}はわかいとき、{外国|がいこく}ではたらきました。', exRo: 'Chichi wa wakai toki, gaikoku de hatarakimashita.', exVi: 'Hồi trẻ bố tôi làm việc ở nước ngoài.', more: 'わかい = trẻ.' },
        { w: 'きゅうけい', pos: 'danh từ', ipa: 'kyūkei', vi: 'giờ giải lao', ex: 'きゅうけいのとき、おちゃを{飲|の}みます。', exRo: 'Kyūkei no toki, ocha o nomimasu.', exVi: 'Lúc giải lao tôi uống trà.', more: 'Chữ Hán 休憩. Nghỉ học, nghỉ làm: {休|やす}み.' },
        { w: 'しばらく', pos: 'phó từ', ipa: 'shibaraku', vi: 'một lúc, một thời gian', ex: 'しばらくまつと、バスが{来|き}ます。', exRo: 'Shibaraku matsu to, basu ga kimasu.', exVi: 'Đợi một lúc là xe buýt tới.', more: 'Dùng cho cả vài phút lẫn vài tháng.' },
        { w: 'あつまります', pos: 'động từ nhóm I', ipa: 'atsumarimasu', vi: 'tụ tập, tập trung', ex: '{駅前|えきまえ}に{人|ひと}があつまっています。', exRo: 'Ekimae ni hito ga atsumatte imasu.', exVi: 'Người ta tập trung trước ga.', more: 'Mình gom lại: あつめます (Bài 18).' },
        { w: 'るす', pos: 'danh từ', ipa: 'rusu', vi: 'vắng nhà', ex: 'るすのとき、だれか{来|き}ました。', exRo: 'Rusu no toki, dareka kimashita.', exVi: 'Lúc tôi vắng nhà có ai đó tới.', more: 'Chữ Hán 留守 (LƯU THỦ).' },
        { w: 'すぐに', pos: 'phó từ', ipa: 'sugu ni', vi: 'ngay lập tức', ex: 'ボタンをおすと、すぐに{出|で}ます。', exRo: 'Botan o osu to, sugu ni demasu.', exVi: 'Bấm nút là ra ngay.', more: 'Như すぐ, nhấn hơn một chút.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**あきます** (tự mở, が) ↔ **あけます** (mình mở, を). Tương tự しまります／しめます, つきます／つけます, きえます／けします.',
        '**おと** (tiếng đồ vật) ↔ **こえ** (tiếng người, thú).',
        '**ひきます** = kéo hoặc chơi đàn; **とります** = tháo ra hoặc chụp ảnh; **とまります** = dừng hoặc trọ lại; **つきます** = bật sáng hoặc tới nơi: nhìn trợ từ và câu.',
        '**おします** (đẩy, bấm, Bài 16) ↔ **ひきます** (kéo).',
        '**もどります** (quay lại chỗ vừa rời) ↔ **かえります** (về nhà, về nước).',
        'Động từ di chuyển đi với **を** (chỗ đi qua): {道|みち}**を** わたります, かど**を** まがります, {前|まえ}**を** とおります.',
      ],
    },
    {
      t: 'mcq',
      id: 'b23-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: '"Cửa mở ra" (tự mở): ドアが ___', options: ['あけます', 'あきます', 'しまります', 'しめます'], correct: 1, why: 'Tự mở → があきます.' },
        { q: 'Bị lạc đường: {道|みち}に ___', options: ['もどりました', 'すすみました', 'まよいました', 'とおりました'], correct: 2, why: '{道|みち}にまよいます.' },
        { q: 'Tiếng của **đồ vật** là:', options: ['おと', 'こえ', 'うた', 'ことば'], correct: 0, why: 'Tiếng người là こえ.' },
        { q: 'Trên cửa ghi 引く, bạn phải:', options: ['kéo', 'đẩy', 'bấm nút', 'đợi'], correct: 0, why: 'ひく = kéo; おす = đẩy.' },
        { q: '**こうさてん** là:', options: ['vỉa hè', 'bến xe buýt', 'cuối đường', 'ngã tư'], correct: 3, why: 'Vỉa hè là ほどう.' },
        { q: 'Trái nghĩa của **しんぱいします**:', options: ['びっくりします', 'きんちょうします', 'あんしんします', 'いねむりします'], correct: 2, why: 'Lo lắng ↔ yên tâm.' },
        { q: '"Hạ sốt rồi": ねつが ___', options: ['{上|あ}がりました', '{下|さ}がりました', 'きえました', 'とまりました'], correct: 1, why: '{下|さ}がります = giảm.' },
        { q: 'Pin hết, bạn cần: スマホを ___', options: ['はみがきします', 'メモします', 'ころびます', 'じゅうでんします'], correct: 3, why: 'じゅうでんします = sạc.' },
        { q: 'Tháo tai nghe: イヤホンを ___', options: ['とります', 'つきます', 'しまります', 'あつまります'], correct: 0, why: 'とります = tháo ra.' },
        { q: 'Lúc tôi **vắng nhà**: ___ のとき', options: ['かど', 'るす', 'きぶん', 'きかい'], correct: 1, why: 'るす = vắng nhà.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b23-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜とき (の・な・い・る・た・ない), 〜と (hễ … là …), 〜と 〜く なります, 〜ながら',
  goal: 'Nối とき đúng theo loại từ, phân biệt る とき và た とき, dùng と cho quy luật và chỉ đường, dùng ながら cho hai việc cùng lúc.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① N の／な な ／い + とき ② V る とき ↔ V た とき ③ V て いる とき, V ない とき ④ V る と: hễ … là … ⑤ と chỉ đường, chỉ cách dùng; việc không làm được ⑥ ～と、～く／に なります ⑦ ～ながら.',
        '**とき** là một danh từ, nên nối y như Bài 22: phần tả + とき.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N の ・ な な ・ い + とき — khi …' },
    {
      t: 'p',
      text: '**とき** (lúc, khi) là danh từ. Vậy nối nó giống nối mọi danh từ khác: danh từ + **の**, tính từ な + **な**, tính từ い giữ nguyên.',
    },
    {
      t: 'table',
      caption: 'Nối とき',
      head: ['Loại từ', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['Danh từ + **の**', '{子|こ}ども**の** とき', 'hồi nhỏ'],
        ['Tính từ な + **な**', 'ひま**な** とき', 'khi rảnh'],
        ['Tính từ い', 'さびし**い** とき', 'khi buồn'],
        ['Động từ', 'ねる とき／ねた とき', 'khi ngủ (điểm ②)'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N の とき',
          vi: 'khi là …, hồi …',
          examples: [
            { en: '{学生|がくせい}のとき、{東京|とうきょう}にすんでいました。', ro: 'Gakusei no toki, Tōkyō ni sunde imashita.', vi: 'Hồi sinh viên tôi sống ở Tokyo.' },
            { en: '{雨|あめ}のときは、バスで{行|い}きます。', ro: 'Ame no toki wa, basu de ikimasu.', vi: 'Khi mưa tôi đi xe buýt.' },
          ],
        },
        {
          formula: 'い ／ な な + とき',
          vi: 'khi …',
          examples: [
            { en: 'ねむいとき、コーヒーを{飲|の}みます。', ro: 'Nemui toki, kōhī o nomimasu.', vi: 'Khi buồn ngủ tôi uống cà phê.' },
            { en: 'ひまなとき、あそびに{来|き}てください。', ro: 'Himana toki, asobi ni kite kudasai.', vi: 'Khi rảnh hãy tới chơi.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: '{子|こ}どものとき、{何|なに}がすきでしたか。', ro: 'Kodomo no toki, nani ga suki deshita ka.', vi: 'Hồi nhỏ bạn thích gì?' },
        { who: 'キム', role: 'c', text: 'にんぎょうがすきでした。マイクさんは？', ro: 'Ningyō ga suki deshita. Maiku-san wa?', vi: 'Mình thích búp bê. Còn Mike?' },
        { who: 'マイク', role: 'b', text: 'ぼくは{電車|でんしゃ}がすきでした。', ro: 'Boku wa densha ga suki deshita.', vi: 'Mình thích tàu điện.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Quá khứ đặt ở **cuối câu**: {子|こ}どものとき、すき**でした**. Ở mức này không cần đổi chỗ とき.',
        '**とき、** kể một lần hoặc thói quen; **ときは、** nêu thành chủ đề, hay đi với lời khuyên.',
        'Có mốc giờ thì dùng に: {6時|ろくじ}**に**. Không nói ~~{6時|ろくじ}のとき~~.',
      ],
    },
    { t: 'rule', formula: 'N の ／ な な ／ い + とき', vi: 'Như nối trước danh từ (Bài 22).' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{子|こ}どもとき~~, ~~{子|こ}どもなとき~~ → **{子|こ}どものとき**.',
        '~~ひまとき~~, ~~ひまのとき~~ → **ひまなとき**.',
        '~~さびしいのとき~~ → **さびしいとき**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V る とき ↔ V た とき — việc nào trước?' },
    {
      t: 'p',
      text: 'Trước とき dùng **る** hay **た** tuỳ **việc đó đã xong chưa vào lúc việc chính xảy ra**, không phụ thuộc cả câu là hiện tại hay quá khứ.',
    },
    {
      t: 'table',
      caption: 'So sánh từng cặp',
      head: ['Câu', 'Lúc làm việc chính', 'Nghĩa'],
      rows: [
        ['{国|くに}へ **かえる** とき、おみやげを {買|か}いました。', 'chưa về', 'mua quà **trước** khi về (mua ở Nhật)'],
        ['{国|くに}へ **かえった** とき、おみやげを {買|か}いました。', 'đã về tới', 'mua quà **sau** khi về (mua ở quê)'],
        ['ごはんを **{食|た}べる** とき、「いただきます」と {言|い}います。', 'chưa ăn', 'nói trước khi ăn'],
        ['ごはんを **{食|た}べた** とき、「ごちそうさま」と {言|い}います。', 'ăn xong', 'nói sau khi ăn'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る とき',
          vi: 'khi (sắp) V',
          examples: [
            { en: 'うちを{出|で}るとき、かぎをかけます。', ro: 'Uchi o deru toki, kagi o kakemasu.', vi: 'Khi ra khỏi nhà tôi khoá cửa.' },
            { en: '{道|みち}をわたるときは、{車|くるま}に{気|き}をつけてください。', ro: 'Michi o wataru toki wa, kuruma ni ki o tsukete kudasai.', vi: 'Khi sang đường hãy chú ý xe cộ.' },
          ],
        },
        {
          formula: 'V た とき',
          vi: 'khi (đã) V',
          examples: [
            { en: 'うちにかえったとき、「ただいま」と{言|い}います。', ro: 'Uchi ni kaetta toki, "tadaima" to iimasu.', vi: 'Khi về tới nhà người ta nói "tadaima".' },
            { en: 'こまったときは、{電話|でんわ}してください。', ro: 'Komatta toki wa, denwa shite kudasai.', vi: 'Khi gặp khó khăn hãy gọi điện.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'ラン', role: 'a', text: 'あさ、{先生|せんせい}に{会|あ}ったとき、{何|なん}と{言|い}いますか。', ro: 'Asa, sensei ni atta toki, nan to iimasu ka.', vi: 'Buổi sáng khi gặp thầy cô thì nói gì?' },
        { who: 'たなか', role: 'b', text: '「おはようございます」と{言|い}います。', ro: '"Ohayō gozaimasu" to iimasu.', vi: 'Nói "ohayō gozaimasu".' },
        { who: 'ラン', role: 'a', text: 'じゃ、かえるときは？', ro: 'Ja, kaeru toki wa?', vi: 'Thế khi ra về?' },
        { who: 'たなか', role: 'b', text: '「さようなら」です。', ro: '"Sayōnara" desu.', vi: '"Sayōnara".' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo',
      items: [
        'Thử thay bằng **trước khi / sau khi**: hợp "trước khi, lúc sắp" → **る**; hợp "sau khi, khi đã" → **た**.',
        'Hai việc đúng cùng lúc hoặc trạng thái thì dùng **ている** hoặc tính từ (điểm ③).',
        '**まえに** (Bài 18) và **たあとで** (Bài 19) nhấn thứ tự; **とき** nhấn "vào dịp đó".',
      ],
    },
    { t: 'rule', formula: 'V る とき = trước ・ V た とき = sau', vi: 'Xét theo việc chính, không theo thì của cả câu.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{会|あ}うとき「おはよう」と{言|い}います~~: chưa gặp thì nói với ai → **{会|あ}ったとき**.',
        '~~かえりますとき~~ → **かえるとき**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V て いる とき ・ V ない とき' },
    {
      t: 'p',
      text: 'Việc chính xảy ra **trong lúc** đang làm việc kia: **V て いる とき**. Khi **không** …: thể ない + とき.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V て いる とき',
          vi: 'trong lúc đang V',
          examples: [
            { en: 'ねているとき、{電話|でんわ}がありました。', ro: 'Nete iru toki, denwa ga arimashita.', vi: 'Lúc tôi đang ngủ có điện thoại.' },
            { en: 'りょうりをしているとき、{友|とも}だちが{来|き}ました。', ro: 'Ryōri o shite iru toki, tomodachi ga kimashita.', vi: 'Lúc tôi đang nấu ăn thì bạn tới.' },
          ],
        },
        {
          formula: 'V ない とき',
          vi: 'khi không V',
          examples: [
            { en: 'ことばが{分|わ}からないとき、スマホでしらべます。', ro: 'Kotoba ga wakaranai toki, sumaho de shirabemasu.', vi: 'Khi không hiểu từ, tôi tra bằng điện thoại.' },
            { en: '{時間|じかん}がないときは、パンだけ{食|た}べます。', ro: 'Jikan ga nai toki wa, pan dake tabemasu.', vi: 'Khi không có thời gian tôi chỉ ăn bánh mì.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'すずき', role: 'b', text: 'かんじが{分|わ}からないとき、どうしますか。', ro: 'Kanji ga wakaranai toki, dō shimasu ka.', vi: 'Khi không hiểu chữ Hán em làm thế nào?' },
        { who: 'マイク', role: 'b', text: '{友|とも}だちに{聞|き}きます。{友|とも}だちがいないときは、アプリをつかいます。', ro: 'Tomodachi ni kikimasu. Tomodachi ga inai toki wa, apuri o tsukaimasu.', vi: 'Em hỏi bạn. Khi không có bạn thì em dùng ứng dụng.' },
        { who: 'すずき', role: 'b', text: 'いいですね。', ro: 'Ii desu ne.', vi: 'Hay đấy.' },
      ],
    },
    { t: 'rule', formula: 'V て いる とき ・ V ない とき', vi: 'ある → ない: {時間|じかん}がないとき.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~ねるとき、{電話|でんわ}がありました~~ có nghĩa "lúc sắp đi ngủ". Đang ngủ → **ねているとき**.',
        '~~{分|わ}かりませんとき~~ → **{分|わ}からないとき**. ~~{時間|じかん}があらないとき~~ → **{時間|じかん}がないとき**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V る と … — hễ … là …' },
    {
      t: 'p',
      text: '**と** nối điều kiện với kết quả **luôn luôn** xảy ra: tự nhiên, máy móc, thói quen. Trước と là **thể từ điển** hoặc **thể ない**, kể cả khi nói chuyện quá khứ.',
    },
    {
      t: 'table',
      caption: 'Trước と',
      head: ['Loại từ', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['V る', 'はる に な**る**と、さくらが さきます。', 'Hễ sang xuân là hoa anh đào nở.'],
        ['V ない', '{水|みず}を の**まない**と、びょうきに なります。', 'Không uống nước là sinh bệnh.'],
        ['い', '{天気|てんき}が い**い**と、ふじ{山|さん}が {見|み}えます。', 'Trời đẹp là thấy núi Phú Sĩ.'],
        ['な ／ N', 'ひま**だ**と、すぐ ねます。', 'Cứ rảnh là tôi ngủ ngay.'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る と、…',
          vi: 'hễ V là …',
          examples: [
            { en: 'このボタンをおすと、{水|みず}が{出|で}ます。', ro: 'Kono botan o osu to, mizu ga demasu.', vi: 'Bấm nút này là nước chảy ra.' },
            { en: 'おさけを{飲|の}むと、かおがあかくなります。', ro: 'Osake o nomu to, kao ga akaku narimasu.', vi: 'Cứ uống rượu là tôi đỏ mặt.' },
          ],
        },
        {
          formula: 'V ない と、…',
          vi: 'không V thì …',
          examples: [
            { en: 'はやく{出|で}ないと、{電車|でんしゃ}におくれます。', ro: 'Hayaku denai to, densha ni okuremasu.', vi: 'Không ra sớm thì trễ tàu.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'キム', role: 'c', text: 'このドア、あきません。', ro: 'Kono doa, akimasen.', vi: 'Cửa này không mở.' },
        { who: 'うけつけ', role: 'b', text: 'カードを{入|い}れると、あきますよ。', ro: 'Kādo o ireru to, akimasu yo.', vi: 'Cho thẻ vào là mở đấy ạ.' },
        { who: 'キム', role: 'c', text: 'あ、ほんとうだ。', ro: 'A, hontō da.', vi: 'A, đúng thật.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Bốn chữ と đã gặp: パン**と**おちゃ (và) · {友|とも}だち**と**{行|い}きます (cùng) · いい**と**おもいます (rằng) · おす**と**あきます (hễ). Phân biệt bằng thứ đứng trước và sau.',
        '**{見|み}えます** = nhìn thấy được (tự lọt vào mắt). Dạng riêng, đi với **が**.',
        '"Nếu" cho một lần cụ thể (nếu mai mưa thì…) thường dùng **～たら**: để N4, giờ nhận mặt là đủ.',
      ],
    },
    { t: 'rule', formula: 'V る ／ V ない + と、[kết quả luôn xảy ra]', vi: 'Vế sau ở hiện tại: ～ます.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~おしたと、あきます~~, ~~おすだと~~ → **おすと、あきます**.',
        '~~ひまと、ねます~~ → **ひまだと、ねます**.',
        '~~あした{雨|あめ}がふると、{行|い}きません~~: chuyện một lần, ý định của mình → chưa dùng と.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ と chỉ đường, chỉ cách dùng — và khi nào không dùng と' },
    {
      t: 'p',
      text: 'Chỉ đường: **[đi, rẽ, qua] + と、[địa điểm] が あります**. Nghe câu này mỗi lần hỏi đường ở Nhật.',
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — [ ] と、ぎんこうが あります',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['rẽ ở góc kia', 'あのかどをまがると、ぎんこうがあります。', 'Ano kado o magaru to, ginkō ga arimasu.'],
        ['băng qua cầu', 'はしをわたると、ぎんこうがあります。', 'Hashi o wataru to, ginkō ga arimasu.'],
        ['đi thẳng đường này', 'この{道|みち}をまっすぐ{行|い}くと、ぎんこうがあります。', 'Kono michi o massugu iku to, ginkō ga arimasu.'],
        ['ra khỏi ga', '{駅|えき}を{出|で}ると、ぎんこうがあります。', 'Eki o deru to, ginkō ga arimasu.'],
      ],
    },
    {
      t: 'table',
      caption: 'Vế sau と: được và không được',
      head: ['Vế sau', 'Dùng と?', 'Nói thế nào'],
      rows: [
        ['kết quả tự nhiên, máy móc', 'được', 'おすと、{出|で}ます。'],
        ['vị trí', 'được', 'まがると、あります。'],
        ['nhờ vả ～てください', '**không**', 'まがっ**て**、まっすぐ {行|い}ってください。'],
        ['rủ rê ～ましょう', '**không**', '{駅|えき}に つい**てから**、{電話|でんわ}しましょう。'],
        ['ý muốn ～たい', '**không**', 'ひまな **とき**、{行|い}きたいです。'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi đường',
      lines: [
        { who: 'ラン', role: 'a', text: 'すみません、びょういんはどこですか。', ro: 'Sumimasen, byōin wa doko desu ka.', vi: 'Xin lỗi, bệnh viện ở đâu ạ?' },
        { who: 'すずき', role: 'b', text: 'こうさてんを{右|みぎ}にまがると、{左|ひだり}にあります。', ro: 'Kōsaten o migi ni magaru to, hidari ni arimasu.', vi: 'Rẽ phải ở ngã tư là thấy bên trái.' },
        { who: 'ラン', role: 'a', text: 'ここからとおいですか。', ro: 'Koko kara tōi desu ka.', vi: 'Từ đây có xa không ạ?' },
        { who: 'すずき', role: 'b', text: 'いいえ、{5分|ごふん}ぐらいあるくと、つきますよ。', ro: 'Iie, gofun gurai aruku to, tsukimasu yo.', vi: 'Không, đi bộ khoảng 5 phút là tới.' },
      ],
    },
    { t: 'rule', formula: 'chỉ đường: V る と、… が あります', vi: 'Vế sau と không có てください, ましょう, たい.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~かどをまがると、まっすぐ{行|い}ってください~~ → かどを**まがって**、まっすぐ{行|い}ってください.',
        'Hai câu cũng được: かどをまがります。まがる**と**、ぎんこうがあります.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ ～と、～く ／ に なります — hễ … thì trở nên …' },
    {
      t: 'p',
      text: 'Ghép と với **なります** (Bài 14) để nói thay đổi có quy luật: thời tiết, sức khoẻ, tâm trạng.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る と、い → く なります',
          vi: 'hễ … thì trở nên …',
          examples: [
            { en: 'よるになると、さむくなります。', ro: 'Yoru ni naru to, samuku narimasu.', vi: 'Cứ tối là trời lạnh.' },
            { en: 'あまいものを{食|た}べると、{元気|げんき}になります。', ro: 'Amai mono o taberu to, genki ni narimasu.', vi: 'Cứ ăn đồ ngọt là tôi khoẻ ra.' },
          ],
        },
        {
          formula: 'N に なる と',
          vi: 'cứ tới …',
          examples: [
            { en: 'なつになると、まつりがたくさんあります。', ro: 'Natsu ni naru to, matsuri ga takusan arimasu.', vi: 'Cứ sang hè là có nhiều lễ hội.' },
            { en: '{12月|じゅうにがつ}になると、いそがしくなります。', ro: 'Jūnigatsu ni naru to, isogashiku narimasu.', vi: 'Cứ tới tháng 12 là bận.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'このくすりを{飲|の}むと、どうなる？', ro: 'Kono kusuri o nomu to, dō naru?', vi: 'Uống thuốc này thì sao?' },
        { who: 'ラン', role: 'a', text: 'ねむくなるよ。{車|くるま}のうんてんはだめだよ。', ro: 'Nemuku naru yo. Kuruma no unten wa dame da yo.', vi: 'Buồn ngủ đấy. Không được lái xe đâu.' },
        { who: 'たなか', role: 'b', text: 'じゃ、ねるまえに{飲|の}む。', ro: 'Ja, neru mae ni nomu.', vi: 'Vậy trước khi ngủ tớ mới uống.' },
      ],
    },
    { t: 'rule', formula: '～と、[い → く ／ な・N に] なります', vi: 'いい → よくなります.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~さむいになります~~ → **さむくなります**. ~~{元気|げんき}くなります~~ → **{元気|げんき}になります**.',
        '~~よるになったと~~ → **よるになると**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ V ます + ながら — vừa … vừa …' },
    {
      t: 'p',
      text: 'Bỏ ます, thêm **ながら**. Một người làm **hai việc cùng lúc**. Việc **chính** ở cuối câu, việc kèm theo trước ながら.',
    },
    {
      t: 'table',
      caption: 'Tạo ながら',
      head: ['ます', 'Bỏ ます', 'ながら'],
      rows: [
        ['{聞|き}きます', '{聞|き}き', '{聞|き}き**ながら**'],
        ['{食|た}べます', '{食|た}べ', '{食|た}べ**ながら**'],
        ['{見|み}ます', '見', '{見|み}**ながら**'],
        ['します', 'し', 'し**ながら**'],
        ['{話|はな}します', '{話|はな}し', '{話|はな}し**ながら**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 ながら V2',
          vi: 'vừa V1 vừa V2',
          examples: [
            { en: 'テレビを{見|み}ながらごはんを{食|た}べます。', ro: 'Terebi o minagara gohan o tabemasu.', vi: 'Tôi vừa xem ti vi vừa ăn cơm.' },
            { en: 'あるきながら{話|はな}しましょう。', ro: 'Arukinagara hanashimashō.', vi: 'Ta vừa đi vừa nói chuyện nhé.' },
          ],
        },
        {
          formula: 'V ながら V て いる {人|ひと}',
          vi: 'người vừa … vừa …',
          examples: [
            { en: 'あるきながらスマホを{見|み}ている{人|ひと}が{多|おお}いです。', ro: 'Arukinagara sumaho o mite iru hito ga ōi desu.', vi: 'Nhiều người vừa đi vừa xem điện thoại.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'べんきょうのとき、おんがくを{聞|き}きますか。', ro: 'Benkyō no toki, ongaku o kikimasu ka.', vi: 'Khi học em có nghe nhạc không?' },
        { who: 'マイク', role: 'b', text: 'はい、{聞|き}きながらべんきょうします。', ro: 'Hai, kikinagara benkyō shimasu.', vi: 'Có, em vừa nghe vừa học.' },
        { who: 'やまだ先生', role: 'c', text: '{話|はな}しながらはだめですよ。', ro: 'Hanashinagara wa dame desu yo.', vi: 'Không được vừa nói chuyện vừa học đâu nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Hai người khác nhau: không dùng ながら. "Tôi nấu ăn còn em trai xem ti vi" → わたしはりょうりをします。おとうとはテレビを{見|み}ます.',
        'Việc kéo dài cùng lúc cả tháng, cả năm cũng được: はたらき**ながら**{大学|だいがく}へ{行|い}っています.',
        'Trên tàu, ngoài đường hay thấy: **あるきスマホ** = vừa đi vừa xem điện thoại (bị nhắc nhở).',
      ],
    },
    { t: 'rule', formula: 'V ます + ながら + V2', vi: 'V2 là việc chính, chia thì ở V2.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{見|み}るながら~~, ~~{見|み}てながら~~ → **{見|み}ながら**.',
        '~~ここにすわりながら{食|た}べます~~: ngồi xuống chỉ một lát → **すわって{食|た}べます**.',
        '~~{父|ちち}は{新聞|しんぶん}を{読|よ}みながら、{母|はは}はりょうりをします~~: hai người, không dùng.',
      ],
    },
    { t: 'h', text: 'Luyện ngữ pháp Bài 23' },
    {
      t: 'build',
      id: 'b23-np-ghep',
      title: 'Ghép câu — Bài 23',
      items: [
        { vi: 'Bấm nút này là vé ra.', chips: ['このボタンを', 'おす', 'と、', 'きっぷが', '{出|で}ます。', 'おした'], answer: ['このボタンを', 'おす', 'と、', 'きっぷが', '{出|で}ます。'], ro: 'Kono botan o osu to, kippu ga demasu.' },
        { vi: 'Hồi nhỏ tôi sống ở quê.', chips: ['{子|こ}ども', 'の', 'とき、', 'いなかに', 'すんでいました。', 'な'], answer: ['{子|こ}ども', 'の', 'とき、', 'いなかに', 'すんでいました。'], ro: 'Kodomo no toki, inaka ni sunde imashita.' },
        { vi: 'Khi rảnh bạn làm gì?', chips: ['ひま', 'な', 'とき、', '{何|なに}を', 'しますか。', 'の'], answer: ['ひま', 'な', 'とき、', '{何|なに}を', 'しますか。'], ro: 'Hima na toki, nani o shimasu ka.' },
        { vi: 'Tôi vừa nghe nhạc vừa học.', chips: ['おんがくを', '{聞|き}き', 'ながら', 'べんきょうします。', '{聞|き}いて'], answer: ['おんがくを', '{聞|き}き', 'ながら', 'べんきょうします。'], ro: 'Ongaku o kiki nagara benkyō shimasu.' },
        { vi: 'Rẽ ở góc kia là có ngân hàng.', chips: ['あのかどを', 'まがると、', 'ぎんこうが', 'あります。', 'まがってくださいと、'], answer: ['あのかどを', 'まがると、', 'ぎんこうが', 'あります。'], ro: 'Ano kado o magaru to, ginkō ga arimasu.' },
        { vi: 'Khi về tới nhà người ta nói "tadaima".', chips: ['うちに', 'かえった', 'とき、', '「ただいま」と', '{言|い}います。', 'かえる'], answer: ['うちに', 'かえった', 'とき、', '「ただいま」と', '{言|い}います。'], ro: 'Uchi ni kaetta toki, "tadaima" to iimasu.' },
        { vi: 'Cứ tối là trời lạnh.', chips: ['よるに', 'なると、', 'さむく', 'なります。', 'さむいに'], answer: ['よるに', 'なると、', 'さむく', 'なります。'], ro: 'Yoru ni naru to, samuku narimasu.' },
        { vi: 'Khi không hiểu từ tôi tra ngay.', chips: ['ことばが', '{分|わ}からない', 'とき、', 'すぐ', 'しらべます。', '{分|わ}かりません'], answer: ['ことばが', '{分|わ}からない', 'とき、', 'すぐ', 'しらべます。'], ro: 'Kotoba ga wakaranai toki, sugu shirabemasu.' },
        { vi: 'Lúc tôi đang ngủ có điện thoại.', chips: ['ねている', 'とき、', '{電話|でんわ}が', 'ありました。', 'ねる'], answer: ['ねている', 'とき、', '{電話|でんわ}が', 'ありました。'], ro: 'Nete iru toki, denwa ga arimashita.' },
        { vi: 'Ta vừa đi vừa nói chuyện nhé.', chips: ['あるき', 'ながら', '{話|はな}しましょう。', 'あるく'], answer: ['あるき', 'ながら', '{話|はな}しましょう。'], ro: 'Aruki nagara hanashimashō.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b23-np-dien',
      title: 'Điền dạng đúng hoặc trợ từ',
      kind: 'fill',
      items: [
        { q: '{学生|がくせい} ___ とき、よくりょこうしました。', answers: ['の'], why: 'Danh từ + の + とき.' },
        { q: 'ひま ___ とき、えいがを{見|み}ます。', answers: ['な'], why: 'Tính từ な + な + とき.' },
        { q: '{右|みぎ}に ___ と、{駅|えき}があります。（まがります）', answers: ['まがる'], why: 'Trước と: thể từ điển.' },
        { q: 'テレビを ___ ながらごはんを{食|た}べます。（{見|み}ます）', answers: ['見', 'み'], why: 'Bỏ ます + ながら.' },
        { q: '{先生|せんせい}に ___ とき、「おはようございます」と{言|い}います。（{会|あ}います）', answers: ['会った', 'あった'], why: 'Gặp rồi mới chào → た.' },
        { q: 'うちを ___ とき、{電気|でんき}をけします。（{出|で}ます）', answers: ['出る', 'でる'], why: 'Chưa ra → る.' },
        { q: 'はやく ___ と、バスにおくれます。（{行|い}きません）', answers: ['行かない', 'いかない'], why: 'ません → ない + と.' },
        { q: 'はるになると、あたたか___ なります。', answers: ['く'], why: 'い → く なります.' },
        { q: '{時間|じかん}が ___ ときは、タクシーで{行|い}きます。（ありません）', answers: ['ない'], why: 'ありません → ない.' },
        { q: 'ひま ___ と、すぐねます。', answers: ['だ'], why: 'Tính từ な + だと.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Rẽ phải là có bưu điện":', options: ['{右|みぎ}にまがったと、ゆうびんきょくがあります。', '{右|みぎ}にまがると、ゆうびんきょくがあります。', '{右|みぎ}にまがりますとき、ゆうびんきょくです。', '{右|みぎ}にまがりながら、ゆうびんきょくです。'], correct: 1, why: 'V る + と.' },
        { q: 'Câu nào **SAI**?', options: ['かどをまがって、まっすぐ{行|い}ってください。', 'かどをまがると、ぎんこうがあります。', 'かどをまがるとき、{気|き}をつけてください。', 'かどをまがると、まっすぐ{行|い}ってください。'], correct: 3, why: 'Sau と không có てください.' },
        { q: '"Hồi nhỏ" là:', options: ['{子|こ}どものとき', '{子|こ}どもなとき', '{子|こ}どもとき', '{子|こ}どもだとき'], correct: 0, why: 'Danh từ + の.' },
        { q: '「{国|くに}へかえるとき、おみやげを{買|か}いました。」 Mua quà ở đâu?', options: ['ở quê nhà, sau khi đã về tới', 'trên máy bay, lúc đang bay về', 'ở nơi đang sống, trước khi về', 'câu không cho biết là ở đâu'], correct: 2, why: 'かえ**る**とき: chưa về.' },
        { q: '"Vừa nghe nhạc vừa chạy":', options: ['おんがくを{聞|き}きながらはしります。', 'おんがくを{聞|き}くながらはしります。', 'おんがくを{聞|き}いてながらはしります。', 'はしりながらですおんがくを{聞|き}く。'], correct: 0, why: 'Bỏ ます + ながら.' },
        { q: '「お{母|かあ}さんが{来|き}たとき、わたしは ___。」 (đang ngủ)', options: ['ねます', 'ねていました', 'ねながら', 'ねると'], correct: 1, why: 'Đang trong lúc đó → ていました.' },
        { q: '"Uống thuốc này là buồn ngủ":', options: ['このくすりを{飲|の}むと、ねむいになります。', 'このくすりを{飲|の}んだと、ねむくなります。', 'このくすりを{飲|の}むと、ねむくなります。', 'このくすりを{飲|の}みながら、ねむくなります。'], correct: 2, why: 'と + くなります.' },
        { q: 'Hai người làm hai việc khác nhau thì:', options: ['dùng V ます + ながら', 'dùng V る + と', 'nối bằng も', 'không dùng ながら'], correct: 3, why: ' ながら chỉ cho một người.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b23-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 左右・東西・南北・上下・出入口・右手・左手・前後',
  goal: 'Đọc 8 từ ghép chỉ phương hướng và biển chỉ dẫn, đọc trôi câu chỉ đường, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép làm từ chữ N5 đã học, đều là cặp đối nhau.',
        '**{左右|さゆう}** (さゆう) thứ tự trái trước phải sau, ngược với "phải trái" của tiếng Việt.',
        '**{出入口|でいりぐち}** (でいりぐち) = lối ra vào, có trên hầu hết biển ở ga.',
        '**{右手|みぎて}, {左手|ひだりて}** ngoài nghĩa bàn tay còn dùng chỉ đường: {右手|みぎて}に = ở phía tay phải.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['左右', 'TẢ HỮU', '{左右|さゆう}', 'trái và phải', '{左|ひだり} · {右|みぎ}'],
        ['東西', 'ĐÔNG TÂY', '{東西|とうざい}', 'đông và tây', '{東京|とうきょう} · {西|にし}'],
        ['南北', 'NAM BẮC', '{南北|なんぼく}', 'nam và bắc', '{南口|みなみぐち} · {北|きた}'],
        ['上下', 'THƯỢNG HẠ', '{上下|じょうげ}', 'trên dưới, lên xuống', '{上|うえ} · {下|した}'],
        ['出入口', 'XUẤT NHẬP KHẨU', '{出入口|でいりぐち}', 'lối ra vào', '{出口|でぐち} · {入口|いりぐち}'],
        ['右手', 'HỮU THỦ', '{右手|みぎて}', 'tay phải, phía tay phải', '{右|みぎ} · {手|て}'],
        ['左手', 'TẢ THỦ', '{左手|ひだりて}', 'tay trái, phía tay trái', '{左|ひだり} · {手|て}'],
        ['前後', 'TIỀN HẬU', '{前後|ぜんご}', 'trước sau; khoảng chừng', '{午前|ごぜん} · {午後|ごご}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**On + on**: {左右|さゆう} サユウ, {東西|とうざい} トウザイ, {南北|なんぼく} ナンボク, {上下|じょうげ} ジョウゲ, {前後|ぜんご} ゼンゴ.',
        '**Kun + kun**: {右手|みぎて} みぎ·て, {左手|ひだりて} ひだり·て, {出入口|でいりぐち} で·いり·ぐち.',
        'Âm đục hay gặp: {西|にし} サイ → **ザ**イ, {北|きた} ホク → **ボ**ク, {下|した} カ → **ゲ**.',
        '**{前後|ぜんご}** sau số = "khoảng": {30分|さんじゅっぷん}{前後|ぜんご} = khoảng 30 phút.',
      ],
    },
    {
      t: 'table',
      caption: 'Động từ chỉ đường viết bằng chữ Hán',
      head: ['Viết', 'Đọc', 'Nghĩa'],
      rows: [
        ['{行|い}くと', '**い**くと', 'hễ đi'],
        ['{出|で}ると', '**で**ると', 'hễ ra'],
        ['{入|はい}ると', '**はい**ると', 'hễ vào'],
        ['{上|あ}がると', '**あ**がると', 'hễ đi lên'],
        ['{下|さ}がると', '**さ**がると', 'hễ lùi xuống, giảm'],
        ['{立|た}つ', '**た**つ', 'đứng'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 và ngoài N5 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['押', 'ÁP', 'おす → {押|お}す', 'ngoài N5; trên cửa = đẩy'],
        ['引', 'DẪN', 'ひく → {引|ひ}く', 'ngoài N5; trên cửa = kéo'],
        ['開', 'KHAI', 'あきます → {開|あ}きます', 'chữ N4; nút mở cửa thang máy'],
        ['閉', 'BẾ', 'しまります → {閉|し}まります', 'ngoài N5; nút đóng cửa thang máy'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**左** (dưới có 工) ↔ **右** (dưới có 口).',
        '**入口** (いりぐち) ↔ **出口** (でぐち) ↔ **出入口** (でいりぐち).',
        '**上がる** (あがる) ↔ **上** (うえ) ↔ **上手** (じょうず).',
        '**開** ↔ **閉**: cùng khung 門, 開 trong có 开, 閉 trong có 才.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b23-kj-doc',
      title: 'Đọc to — chỉ đường và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 出入口 (でいりぐち), 上下 (じょうげ), 上がる (あがる).',
      items: [
        { text: '{左右|さゆう}をよく{見|み}てください。', ro: 'Sayū o yoku mite kudasai.', vi: 'Hãy nhìn kỹ trái phải.' },
        { text: 'この{道|みち}は{東西|とうざい}に{長|なが}いです。', ro: 'Kono michi wa tōzai ni nagai desu.', vi: 'Con đường này chạy dài theo hướng đông tây.' },
        { text: '{南北|なんぼく}に{川|かわ}があります。', ro: 'Nanboku ni kawa ga arimasu.', vi: 'Có con sông theo hướng nam bắc.' },
        { text: '{上下|じょうげ}がちがいます。', ro: 'Jōge ga chigaimasu.', vi: 'Ngược trên dưới rồi.' },
        { text: '{出入口|でいりぐち}は{一|ひと}つだけです。', ro: 'Deiriguchi wa hitotsu dake desu.', vi: 'Chỉ có một lối ra vào.' },
        { text: '{右手|みぎて}に{学校|がっこう}が{見|み}えます。', ro: 'Migite ni gakkō ga miemasu.', vi: 'Phía tay phải thấy trường học.' },
        { text: '{左手|ひだりて}で{書|か}くことができますか。', ro: 'Hidarite de kaku koto ga dekimasu ka.', vi: 'Bạn viết được bằng tay trái không?' },
        { text: '{人|ひと}は{1000人|せんにん}{前後|ぜんご}です。', ro: 'Hito wa sennin zengo desu.', vi: 'Khoảng 1000 người.' },
        { text: 'ここを{上|あ}がると、{出口|でぐち}です。', ro: 'Koko o agaru to, deguchi desu.', vi: 'Lên chỗ này là lối ra.' },
        { text: '{駅|えき}を{出|で}ると、{右|みぎ}にあります。', ro: 'Eki o deru to, migi ni arimasu.', vi: 'Ra khỏi ga là ở bên phải.' },
        { text: '{子|こ}どものとき、{山|やま}へ{行|い}きました。', ro: 'Kodomo no toki, yama e ikimashita.', vi: 'Hồi nhỏ tôi đã đi núi.' },
        { text: '{聞|き}きながら{書|か}いてください。', ro: 'Kikinagara kaite kudasai.', vi: 'Hãy vừa nghe vừa viết.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**左右**', options: ['みぎひだり', 'さゆう', 'うさ', 'さう'], correct: 1, why: '左 サ + 右 ユウ.' },
        { q: '**出入口**', options: ['でぐち', 'いりぐち', 'でいりぐち', 'しゅつにゅうこう'], correct: 2, why: 'で + いり + ぐち.' },
        { q: '**上下**', options: ['じょうげ', 'うえした', 'じょうか', 'しょうげ'], correct: 0, why: '下 ở đây đọc ゲ.' },
        { q: '**右手**', options: ['ひだりて', 'うしゅ', 'みきて', 'みぎて'], correct: 3, why: 'みぎ + て.' },
        { q: '**東西**', options: ['とうさい', 'とうざい', 'ひがしにし', 'とうきょう'], correct: 1, why: '西 ở đây đọc ザイ.' },
        { q: 'かいだんを **上がる** と', options: ['あがる', 'うえがる', 'のぼがる', 'さがる'], correct: 0, why: '上がる = あがる; 下がる = さがる.' },
        { q: 'Trước và sau là:', options: ['午後', '左右', '前日', '前後'], correct: 3, why: '前 (trước) + 後 (sau).' },
        { q: '「みなみときた」 là:', options: ['東西', '北口', '南北', '南口'], correct: 2, why: '南 + 北.' },
      ],
    },
    {
      t: 'write',
      id: 'b23-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 左・右・東・西・南・北. Chú ý 左 viết nét ngang trước, 右 viết nét phẩy trước; 東 nét sổ xuyên qua 日; 北 hai nửa quay lưng vào nhau.',
      chars: ['左', '右', '東', '西', '南', '北'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b23-nghe',
  kind: 'listening',
  title: 'Nghe: chỉ đường, chỉ cách dùng máy, khi nào thì …',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: lối đi, thứ tự bấm nút, việc xảy ra trước hay sau.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Chỉ đường: vẽ nhanh ngã tư ra giấy, mỗi **まがると, わたると** là một mũi tên.',
        '**る とき** = lúc chưa xong; **た とき** = đã xong. Nghe đuôi động từ trước とき.',
        '**～ながら**: việc chính nằm ở cuối câu.',
      ],
    },
    {
      t: 'listen',
      id: 'b23-nghe-1',
      title: 'Bài nghe 1 — Bưu điện ở đâu? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Bưu điện ở **đâu**?". Vẽ đường ra giấy.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、ゆうびんきょくはどこですか。', ro: 'Sumimasen, yūbinkyoku wa doko desu ka.', vi: 'Xin lỗi, bưu điện ở đâu ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'この{道|みち}をまっすぐ{行|い}くと、こうさてんがあります。', ro: 'Kono michi o massugu iku to, kōsaten ga arimasu.', vi: 'Đi thẳng đường này là có ngã tư.' },
        { who: 'ラン', voice: 'ja-nu', text: 'こうさてんですね。', ro: 'Kōsaten desu ne.', vi: 'Ngã tư ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'こうさてんを{左|ひだり}にまがると、{小|ちい}さいはしがあります。', ro: 'Kōsaten o hidari ni magaru to, chiisai hashi ga arimasu.', vi: 'Rẽ trái ở ngã tư là có cây cầu nhỏ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'はしをわたりますか。', ro: 'Hashi o watarimasu ka.', vi: 'Cháu có qua cầu không ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'はい。はしをわたると、{右|みぎ}にあります。スーパーのとなりです。', ro: 'Hai. Hashi o wataru to, migi ni arimasu. Sūpā no tonari desu.', vi: 'Có. Qua cầu là thấy bên phải. Cạnh siêu thị.' },
        { who: 'ラン', voice: 'ja-nu', text: '{分|わ}かりました。ありがとうございます。', ro: 'Wakarimashita. Arigatō gozaimasu.', vi: 'Cháu hiểu rồi. Cảm ơn bác.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Ở ngã tư, Lan phải làm gì?', options: ['Rẽ phải', 'Rẽ trái', 'Đi thẳng', 'Quay lại'], correct: 1, why: 'こうさてんを{左|ひだり}にまがると.' },
        { q: 'Sau khi qua cầu, bưu điện ở phía nào?', options: ['Bên trái', 'Ngay trước mặt', 'Bên phải', 'Cuối đường'], correct: 2, why: 'はしをわたると、{右|みぎ}にあります.' },
        { q: 'Bên cạnh bưu điện là gì?', options: ['Ngân hàng', 'Nhà ga', 'Bệnh viện', 'Siêu thị'], correct: 3, why: 'スーパーのとなりです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b23-nghe-2',
      title: 'Bài nghe 2 — Cách dùng máy photocopy (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike làm gì **đầu tiên**?". Đánh số từng bước.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、コピーをしたいですが、つかいかたが{分|わ}かりません。', ro: 'Sumimasen, kopī o shitai desu ga, tsukaikata ga wakarimasen.', vi: 'Xin lỗi, tôi muốn photo nhưng không biết dùng.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'はじめに、ここにお{金|かね}を{入|い}れてください。', ro: 'Hajime ni, koko ni okane o irete kudasai.', vi: 'Đầu tiên quý khách cho tiền vào đây.' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。{入|い}れました。', ro: 'Hai. Iremashita.', vi: 'Vâng. Tôi cho rồi.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'お{金|かね}を{入|い}れると、このボタンがあおくなります。', ro: 'Okane o ireru to, kono botan ga aoku narimasu.', vi: 'Cho tiền vào thì nút này chuyển sang màu xanh.' },
        { who: 'マイク', voice: 'ja-nam', text: 'あ、あおくなりました。', ro: 'A, aoku narimashita.', vi: 'A, xanh rồi.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'つぎに、かみをおいて、ボタンをおします。おすと、すぐコピーが{出|で}ます。', ro: 'Tsugi ni, kami o oite, botan o oshimasu. Osu to, sugu kopī ga demasu.', vi: 'Tiếp theo đặt giấy vào rồi bấm nút. Bấm là bản sao ra ngay.' },
        { who: 'マイク', voice: 'ja-nam', text: 'かんたんですね。おつりは？', ro: 'Kantan desu ne. Otsuri wa?', vi: 'Dễ nhỉ. Còn tiền thừa ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: 'さいごに、このあかいボタンをおすと、おつりが{出|で}ます。', ro: 'Saigo ni, kono akai botan o osu to, otsuri ga demasu.', vi: 'Cuối cùng bấm nút đỏ này là tiền thừa ra.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Việc đầu tiên là gì?', options: ['Đặt giấy', 'Bấm nút xanh', 'Bấm nút đỏ', 'Cho tiền vào'], correct: 3, why: 'はじめに、ここにお{金|かね}を{入|い}れてください.' },
        { q: 'Cho tiền vào rồi thì điều gì xảy ra?', options: ['Tiền thừa rơi ra', 'Nút chuyển màu xanh', 'Máy tự dừng lại', 'Bản sao tự ra'], correct: 1, why: 'お{金|かね}を{入|い}れると、このボタンがあおくなります.' },
        { q: 'Muốn lấy tiền thừa thì làm gì?', options: ['Bấm nút xanh', 'Gọi nhân viên', 'Bấm nút đỏ', 'Đợi một lúc'], correct: 2, why: 'あかいボタンをおすと、おつりが{出|で}ます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b23-nghe-3',
      title: 'Bài nghe 3 — Buổi sáng của Kim (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Kim làm hai việc nào **cùng lúc**?".',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キムさんはまいあさいそがしいですか。', ro: 'Kimu-san wa maiasa isogashii desu ka.', vi: 'Sáng nào Kim cũng bận à?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい。{6時|ろくじ}におきて、シャワーをあびます。', ro: 'Hai. Rokuji ni okite, shawā o abimasu.', vi: 'Vâng. Mình dậy lúc 6 giờ rồi tắm.' },
        { who: 'たなか', voice: 'ja-nam', text: 'あさごはんは{食|た}べますか。', ro: 'Asagohan wa tabemasu ka.', vi: 'Có ăn sáng không?' },
        { who: 'キム', voice: 'ja-nu', text: 'ええ、ニュースを{見|み}ながら{食|た}べます。でも、{時間|じかん}がないときは、{電車|でんしゃ}でパンを{食|た}べます。', ro: 'Ē, nyūsu o minagara tabemasu. Demo, jikan ga nai toki wa, densha de pan o tabemasu.', vi: 'Có, mình vừa xem tin tức vừa ăn. Nhưng khi không có thời gian thì mình ăn bánh mì trên tàu.' },
        { who: 'たなか', voice: 'ja-nam', text: '{電車|でんしゃ}では{何|なに}をしますか。', ro: 'Densha de wa nani o shimasu ka.', vi: 'Trên tàu bạn làm gì?' },
        { who: 'キム', voice: 'ja-nu', text: 'ことばをおぼえます。{前|まえ}はおんがくを{聞|き}きながらおぼえましたが、{今|いま}は{聞|き}きません。', ro: 'Kotoba o oboemasu. Mae wa ongaku o kikinagara oboemashita ga, ima wa kikimasen.', vi: 'Mình học từ. Trước đây mình vừa nghe nhạc vừa học, giờ thì không nghe nữa.' },
        { who: 'たなか', voice: 'ja-nam', text: 'どうしてですか。', ro: 'Dōshite desu ka.', vi: 'Sao thế?' },
        { who: 'キム', voice: 'ja-nu', text: '{聞|き}きながらべんきょうすると、すぐわすれますから。', ro: 'Kikinagara benkyō suru to, sugu wasuremasu kara.', vi: 'Vì cứ vừa nghe vừa học là quên ngay.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Bây giờ Kim làm hai việc nào cùng lúc?', options: ['Nghe nhạc và học từ', 'Tắm và nghe nhạc', 'Đọc sách và ăn bánh', 'Xem tin tức và ăn sáng'], correct: 3, why: 'ニュースを{見|み}ながら{食|た}べます.' },
        { q: 'Khi không có thời gian Kim ăn sáng ở đâu?', options: ['Ở trường', 'Ở nhà', 'Trên tàu', 'Ở quán'], correct: 2, why: '{時間|じかん}がないときは、{電車|でんしゃ}でパンを{食|た}べます.' },
        { q: 'Vì sao Kim không nghe nhạc khi học nữa?', options: ['Vì quên ngay', 'Vì buồn ngủ', 'Vì ồn', 'Vì hỏng tai nghe'], correct: 0, why: 'すぐわすれますから.' },
      ],
    },
    {
      t: 'listen',
      id: 'b23-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'このボタンをおすと、どうなりますか。', ro: 'Kono botan o osu to, dō narimasu ka.', vi: '(Chưa biết công dụng của nút) Bấm nút này thì sẽ thế nào?' },
        { who: 'すずき', voice: 'ja-nam', text: '{道|みち}をわたるときは、{気|き}をつけてください。', ro: 'Michi o wataru toki wa, ki o tsukete kudasai.', vi: '(Nhắc trẻ con sang đường) Khi sang đường hãy cẩn thận nhé.' },
        { who: 'キム', voice: 'ja-nu', text: '{食|た}べながら{話|はな}しましょう。', ro: 'Tabenagara hanashimashō.', vi: '(Rủ vừa ăn vừa nói chuyện) Ta vừa ăn vừa nói chuyện nhé.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{分|わ}からないときは、いつでも{聞|き}いてください。', ro: 'Wakaranai toki wa, itsudemo kiite kudasai.', vi: '(Nói với học trò) Khi không hiểu thì lúc nào cũng cứ hỏi nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Bạn muốn biết công dụng của một cái nút:', options: ['このボタンをおしてもいいですよ。', 'このボタンをおすと、どうなりますか。', 'このボタンはどの{人|ひと}ですか。'], correct: 1, why: '～と、どうなりますか = hỏi kết quả.' },
        { q: 'Bạn nhắc em nhỏ cẩn thận khi sang đường:', options: ['{道|みち}をわたると、気をつけます。', '{道|みち}をわたりながら、{気|き}です。', '{道|みち}をわたるときは、{気|き}をつけて。'], correct: 2, why: 'Nhắc nhở → とき + てください.' },
      ],
    },
    {
      t: 'listen',
      id: 'b23-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ひまなとき、{何|なに}をしますか。', ro: 'Himana toki, nani o shimasu ka.', vi: 'Khi rảnh em làm gì?' },
        { who: 'マイク', voice: 'ja-nam', text: 'ゲームをします。', ro: 'Gēmu o shimasu.', vi: 'Em chơi điện tử ạ.' },
        { who: 'ラン', voice: 'ja-nu', text: '{出口|でぐち}はどちらですか。', ro: 'Deguchi wa dochira desu ka.', vi: 'Lối ra ở phía nào ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'かいだんをおりると、{左|ひだり}にあります。', ro: 'Kaidan o oriru to, hidari ni arimasu.', vi: 'Xuống cầu thang là thấy bên trái.' },
        { who: 'すずき', voice: 'ja-nam', text: '{子|こ}どものとき、どこにすんでいましたか。', ro: 'Kodomo no toki, doko ni sunde imashita ka.', vi: 'Hồi nhỏ em sống ở đâu?' },
        { who: 'キム', voice: 'ja-nu', text: '{小|ちい}さいまちにすんでいました。', ro: 'Chiisai machi ni sunde imashita.', vi: 'Em sống ở một thị trấn nhỏ ạ.' },
        { who: 'たなか', voice: 'ja-nam', text: 'つかれたときは、どうしますか。', ro: 'Tsukareta toki wa, dō shimasu ka.', vi: 'Khi mệt thì bạn làm thế nào?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あまいものを{食|た}べます。', ro: 'Amai mono o tabemasu.', vi: 'Mình ăn đồ ngọt.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「このドアはどうあきますか。」', options: ['はい、ドアがありますよ。', 'カードを{入|い}れると、あきます。', 'ドアをしめてください。'], correct: 1, why: 'Chỉ cách dùng → V ると.' },
        { q: '「{子|こ}どものとき、{何|なに}がすきでしたか。」', options: ['どうぶつがすきでした。', '{子|こ}どもがすきです。', 'どうぶつになりました。'], correct: 0, why: 'Quá khứ → でした.' },
        { q: '「びょういんはどこですか。」', options: ['はしをわたりましたよ。', 'びょういんへ{行|い}きました。', 'はしをわたると、ありますよ。'], correct: 2, why: 'Chỉ đường → V ると、あります.' },
        { q: '「うんてんしながら{電話|でんわ}してもいいですか。」', options: ['はい、うんてんしました。', 'いいえ、{電話|でんわ}です。', 'いいえ、あぶないですよ。'], correct: 2, why: 'Lái xe mà gọi điện là nguy hiểm.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b23-noi',
  kind: 'speaking',
  title: 'Nói: chỉ đường, chỉ cách dùng, kể chuyện "khi…"',
  goal: 'Đọc trôi 12 câu có と, とき, ながら, rồi tự chỉ đường từ ga về nhà mình và kể hồi nhỏ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: nghỉ hơi **sau** と, とき, ながら. Đó là dấu 、 trong câu viết.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": lúc rảnh, hồi nhỏ, chỉ đường.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b23-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 23',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Nghỉ một nhịp ở dấu 、.',
      items: [
        { text: 'ひまなとき、{何|なに}をしますか。', ipa: 'himana toki, nani o shimasu ka', vi: 'Khi rảnh bạn làm gì?' },
        { text: '{子|こ}どものとき、{元気|げんき}でした。', ipa: 'kodomo no toki, genki deshita', vi: 'Hồi nhỏ tôi khoẻ mạnh.' },
        { text: 'おすと、{出|で}ます。', ipa: 'osu to, demasu', vi: 'Bấm là ra.' },
        { text: '{右|みぎ}にまがると、あります。', ipa: 'migi ni magaru to, arimasu', vi: 'Rẽ phải là có.' },
        { text: 'うたいながらあるきます。', ipa: 'utainagara arukimasu', vi: 'Tôi vừa đi vừa hát.' },
        { text: 'よるになると、さむくなります。', ipa: 'yoru ni naru to, samuku narimasu', vi: 'Cứ tối là trời lạnh.' },
        { text: 'こまったときは、{電話|でんわ}してください。', ipa: 'komatta toki wa, denwa shite kudasai', vi: 'Khi gặp khó khăn hãy gọi điện.' },
        { text: '{駅|えき}を{出|で}ると、{左|ひだり}にあります。', ipa: 'eki o deru to, hidari ni arimasu', vi: 'Ra khỏi ga là ở bên trái.' },
        { text: 'テレビを{見|み}ながらごはんを{食|た}べます。', ipa: 'terebi o minagara gohan o tabemasu', vi: 'Tôi vừa xem ti vi vừa ăn cơm.' },
        { text: 'うちにかえったとき、「ただいま」と{言|い}います。', ipa: 'uchi ni kaetta toki, "tadaima" to iimasu', vi: 'Khi về tới nhà người ta nói "tadaima".' },
        { text: 'はやく{出|で}ないと、{電車|でんしゃ}におくれます。', ipa: 'hayaku denai to, densha ni okuremasu', vi: 'Không ra sớm thì trễ tàu.' },
        { text: '{学生|がくせい}のとき、{日本|にほん}にすんでいました。', ipa: 'gakusei no toki, Nihon ni sunde imashita', vi: 'Hồi sinh viên tôi sống ở Nhật.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**おすと、** ngắt sau と. Nói liền "osutodemasu" thì khó nghe.',
        '**とき** (to-ki): hai nhịp ngắn, không kéo thành "tô-kì".',
        '**ながら** (na-ga-ra): r Nhật gần l nhẹ, đừng rung lưỡi.',
        '**まがる** ↔ **まわる**: ga và wa.',
        '**なると** (naru to) ↔ **なっと(う)**: ru là một nhịp riêng.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi lúc rảnh và đường về nhà',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'ひまなとき、{何|なに}をしますか。', ro: 'Himana toki, nani o shimasu ka.', vi: 'Khi rảnh bạn làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'おんがくを{聞|き}きながら、りょうりをします。', ro: 'Ongaku o kikinagara, ryōri o shimasu.', vi: 'Em vừa nghe nhạc vừa nấu ăn ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{子|こ}どものとき、どんな{子|こ}どもでしたか。', ro: 'Kodomo no toki, donna kodomo deshita ka.', vi: 'Hồi nhỏ bạn là đứa trẻ thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: 'よくなく{子|こ}どもでした。でも、{母|はは}のうたを{聞|き}くと、すぐねました。', ro: 'Yoku naku kodomo deshita. Demo, haha no uta o kiku to, sugu nemashita.', vi: 'Em là đứa hay khóc ạ. Nhưng cứ nghe mẹ hát là em ngủ ngay.' },
        { who: 'Giám khảo', role: 'examiner', text: '{駅|えき}からうちまで、どう{行|い}きますか。', ro: 'Eki kara uchi made, dō ikimasu ka.', vi: 'Từ ga về nhà bạn đi thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{南口|みなみぐち}を{出|で}て、まっすぐ{行|い}きます。はしをわたると、{右|みぎ}にうちがあります。', ro: 'Minamiguchi o dete, massugu ikimasu. Hashi o wataru to, migi ni uchi ga arimasu.', vi: 'Em ra cửa nam rồi đi thẳng. Qua cầu là nhà em bên phải ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'よく{分|わ}かりました。', ro: 'Yoku wakarimashita.', vi: 'Tôi hiểu rõ rồi.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Chỉ đường: dùng **て** cho các bước đầu, chỉ dùng **と** một lần ở bước cuối, trước "là tới, là thấy".',
        'Kể hồi nhỏ: **{子|こ}どものとき、～でした／～ていました**.',
        'Trả lời khi rảnh: hai việc cùng lúc bằng ながら nghe tự nhiên hơn liệt kê.',
        'Quên câu dài thì cắt đôi: まっすぐ{行|い}きます。はしがあります。わたると、{右|みぎ}です.',
      ],
    },
    {
      t: 'speak',
      id: 'b23-noi-ghi-am',
      part: '1',
      questions: [
        'ひまな とき、なにを しますか。',
        'こどもの とき、なにが すき でしたか。',
        'つかれた とき、どう しますか。',
        'えき や バスてい から うち まで、どう いきますか。',
        'べんきょうしながら、おんがくを ききますか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b23-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 23 — dịch, る とき hay た とき, chỉ đường, đọc hiểu',
  goal: 'Tự viết câu có とき, と, ながら; chọn đúng る／た trước とき; đọc hiểu bài viết về bốn mùa và hồi nhỏ.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: と hay とき, る hay た, tự động từ sau と.',
        '**Ghép câu** 6 câu và **đọc hiểu** thư Lan viết về hồi nhỏ.',
      ],
    },
    {
      t: 'quiz',
      id: 'b23-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: '～とき · V る と · ～く／に なります · V ます + ながら',
      items: [
        { q: 'Khi rảnh bạn làm gì?', answers: ans('ひまなとき、{何|なに}をしますか。', 'ひまなときは、{何|なに}をしますか。', 'ひまなとき{何|なに}をしますか。'), hint: 'ひま, とき', why: 'Tính từ な + な + とき.' },
        { q: 'Hồi nhỏ tôi sống ở quê. (vùng quê)', answers: ans('{子|こ}どものとき、いなかにすんでいました。', 'わたしは{子|こ}どものとき、いなかにすんでいました。', '{小|ちい}さいとき、いなかにすんでいました。'), hint: '子ども, いなか', why: 'Danh từ + の + とき.' },
        { q: 'Bấm nút này là vé ra.', answers: ans('このボタンをおすと、きっぷが{出|で}ます。', 'このボタンをおすときっぷが{出|で}ます。'), hint: 'ボタン, おします, きっぷ', why: 'Thể từ điển + と.' },
        { q: 'Rẽ phải ở góc kia là có ngân hàng.', answers: ans('あのかどを{右|みぎ}にまがると、ぎんこうがあります。', 'あのかどを{右|みぎ}へまがると、ぎんこうがあります。', 'あのかどを{右|みぎ}にまがるとぎんこうがあります。'), hint: 'かど, 右, まがります, ぎんこう' },
        { q: 'Tôi vừa nghe nhạc vừa học.', answers: ans('おんがくを{聞|き}きながらべんきょうします。', 'わたしはおんがくを{聞|き}きながらべんきょうします。', 'おんがくを{聞|き}きながら、べんきょうします。'), hint: 'おんがく, 聞きます', why: 'Bỏ ます + ながら.' },
        { q: 'Cứ tối là trời lạnh.', answers: ans('よるになると、さむくなります。', 'よるになるとさむくなります。'), hint: 'よる, さむい', why: 'さむい → さむくなります.' },
        { q: 'Khi gặp khó khăn thì hãy gọi điện nhé.', answers: ans('こまったときは、{電話|でんわ}してください。', 'こまったとき、{電話|でんわ}してください。', 'こまったときは、{電話|でんわ}をしてください。'), hint: 'こまります, 電話', why: 'Đã gặp khó khăn → た + とき.' },
        { q: 'Lúc tôi đang ngủ thì bạn tới.', answers: ans('ねているとき、{友|とも}だちが{来|き}ました。', 'わたしがねているとき、{友|とも}だちが{来|き}ました。'), hint: 'ねます, 友だち', why: 'Đang ngủ → ている + とき.' },
        { q: 'Khi không có thời gian tôi đi taxi.', answers: ans('{時間|じかん}がないとき、タクシーで{行|い}きます。', '{時間|じかん}がないときは、タクシーで{行|い}きます。', '{時間|じかん}がないとき、タクシーにのります。', '{時間|じかん}がないときは、タクシーにのります。'), hint: '時間, タクシー', why: 'ありません → ない.' },
        { q: 'Không ra sớm thì trễ tàu.', answers: ans('はやく{出|で}ないと、{電車|でんしゃ}におくれます。', 'はやくうちを{出|で}ないと、{電車|でんしゃ}におくれます。'), hint: 'はやく, 出ます, おくれます', why: 'Thể ない + と.' },
        { q: 'Ta vừa đi bộ vừa nói chuyện nhé.', answers: ans('あるきながら{話|はな}しましょう。', 'あるきながら、{話|はな}しましょう。'), hint: 'あるきます, 話します' },
        { q: 'Uống thuốc này là buồn ngủ.', answers: ans('このくすりを{飲|の}むと、ねむくなります。', 'このくすりを{飲|の}むとねむくなります。'), hint: 'くすり, ねむい', why: 'ねむい → ねむくなります.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b23-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'あさ{先生|せんせい}に ___ とき、「おはようございます」と{言|い}います。', options: ['{会|あ}う', '{会|あ}い', '{会|あ}って', '{会|あ}った'], correct: 3, why: 'Gặp rồi mới chào.' },
        { q: 'うちを ___ とき、「いってきます」と{言|い}います。', options: ['{出|で}る', '{出|で}た', '{出|で}て', '{出|で}ます'], correct: 0, why: 'Nói lúc sắp ra → る.' },
        { q: 'かいだんを ___ と、トイレがあります。', options: ['{上|あ}がった', '{上|あ}がって', '{上|あ}がる', '{上|あ}がり'], correct: 2, why: 'Trước と: thể từ điển.' },
        { q: 'ボタンをおすと、ドアが ___。', options: ['しめます', 'しまります', 'しめました', 'しめて'], correct: 1, why: 'Kết quả tự xảy ra → があきます／しまります.' },
        { q: 'かどを ___、まっすぐ{行|い}ってください。', options: ['まがると', 'まがった', 'まがり', 'まがって'], correct: 3, why: 'Vế sau là てください → dùng て.' },
        { q: 'しずか ___ ときに、べんきょうします。', options: ['の', 'だ', 'な', 'く'], correct: 2, why: 'Tính từ な + な + とき.' },
        { q: 'そうじすると、へやが ___ なります。', options: ['きれいく', 'きれいで', 'きれいと', 'きれいに'], correct: 3, why: 'Tính từ な + に.' },
        { q: '{電話|でんわ}を ___ ながらうんてんしてはいけません。', options: ['し', 'する', 'して', 'します'], correct: 0, why: 'します → し + ながら.' },
        { q: 'かぜの ___、くすりを{飲|の}みます。', options: ['と', 'ながら', 'とき', 'まで'], correct: 2, why: 'Danh từ + の + とき.' },
        { q: 'スイッチをおすと、{電気|でんき}が ___。', options: ['つけます', 'つきます', 'おします', 'とります'], correct: 1, why: 'Tự sáng → つきます.' },
        { q: '{毎日|まいにち}れんしゅうする ___、{上手|じょうず}になります。', options: ['の', 'と', 'を', 'から'], correct: 1, why: 'Hễ luyện là giỏi → と.' },
        { q: '{国|くに}へかえったとき、おみやげを{買|か}いました。Mua ở đâu?', options: ['ở quê nhà', 'ở sân bay Nhật', 'trên máy bay', 'trước khi về'], correct: 0, why: 'かえっ**た**とき: đã về tới.' },
      ],
    },
    {
      t: 'build',
      id: 'b23-bt-ghep',
      title: 'Ghép câu — khi, hễ, vừa',
      items: [
        { vi: 'Ra cửa nam là có bến xe buýt.', chips: ['{南口|みなみぐち}を', '{出|で}ると、', 'バスていが', 'あります。', '{出|で}たと、'], answer: ['{南口|みなみぐち}を', '{出|で}ると、', 'バスていが', 'あります。'], ro: 'Minamiguchi o deru to, basutei ga arimasu.' },
        { vi: 'Khi mưa tôi đi xe buýt.', chips: ['{雨|あめ}', 'の', 'ときは、', 'バスで', '{行|い}きます。', 'な'], answer: ['{雨|あめ}', 'の', 'ときは、', 'バスで', '{行|い}きます。'], ro: 'Ame no toki wa, basu de ikimasu.' },
        { vi: 'Tôi vừa đánh răng vừa đọc tin tức.', chips: ['はみがきし', 'ながら', 'ニュースを', '{読|よ}みます。', 'はみがきする'], answer: ['はみがきし', 'ながら', 'ニュースを', '{読|よ}みます。'], ro: 'Hamigakishi nagara nyūsu o yomimasu.' },
        { vi: 'Cứ nghe giọng mẹ là tôi yên tâm.', chips: ['{母|はは}の', 'こえを', '{聞|き}くと、', 'あんしんします。', '{聞|き}いたと、'], answer: ['{母|はは}の', 'こえを', '{聞|き}くと、', 'あんしんします。'], ro: 'Haha no koe o kiku to, anshin shimasu.' },
        { vi: 'Hồi trẻ bố tôi làm việc ở nước ngoài.', chips: ['{父|ちち}は', 'わかい', 'とき、', '{外国|がいこく}で', 'はたらきました。', 'わかいの'], answer: ['{父|ちち}は', 'わかい', 'とき、', '{外国|がいこく}で', 'はたらきました。'], alt: [['わかい', 'とき、', '{父|ちち}は', '{外国|がいこく}で', 'はたらきました。']], ro: 'Chichi wa wakai toki, gaikoku de hatarakimashita.' },
        { vi: 'Khi không biết đường thì hãy hỏi nhân viên nhà ga.', chips: ['{道|みち}が', '{分|わ}からない', 'ときは、', 'えきいんに', '{聞|き}いてください。', '{分|わ}からないと'], answer: ['{道|みち}が', '{分|わ}からない', 'ときは、', 'えきいんに', '{聞|き}いてください。'], ro: 'Michi ga wakaranai toki wa, ekiin ni kiite kudasai.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — {子|こ}どものとき (Hồi nhỏ)',
      intro: 'Lan viết cho báo tường của lớp về quê mình. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: '{子|こ}どものとき、わたしはうみのちかくの{小|ちい}さいまちにすんでいました。まどをあけると、いつもうみが{見|み}えました。' },
        { label: '2', text: 'なつになると、{毎日|まいにち}およぎに{行|い}きました。あねとうたいながら、うみまであるきました。うちから{10分|じゅっぷん}ぐらいあるくと、うみでした。' },
        { label: '3', text: 'ある日、つよいかぜがふいているとき、わたしは{一人|ひとり}でうみへ{行|い}きました。{母|はは}はとてもしんぱいしました。うちにかえったとき、{母|はは}はないていました。「{天気|てんき}がわるいときは、うみへ{行|い}かないでください」と{母|はは}は{言|い}いました。' },
        { label: '4', text: '{今|いま}は{東京|とうきょう}にすんでいます。さびしいとき、うみのしゃしんを{見|み}ます。しゃしんを{見|み}ると、{母|はは}のこえをおもい{出|だ}します。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Hồi nhỏ tôi sống ở một thị trấn nhỏ gần biển. Cứ mở cửa sổ là luôn thấy biển.',
        '**2**: Cứ sang hè là ngày nào tôi cũng đi bơi. Tôi vừa hát với chị vừa đi bộ ra biển. Đi bộ từ nhà khoảng 10 phút là tới biển.',
        '**3**: Một hôm, lúc gió đang thổi mạnh, tôi ra biển một mình. Mẹ rất lo. Khi tôi về tới nhà, mẹ đang khóc. Mẹ nói: "Khi thời tiết xấu thì con đừng ra biển nhé."',
        '**4**: Giờ tôi sống ở Tokyo. Khi buồn, tôi ngắm ảnh biển. Cứ ngắm ảnh là tôi nhớ lại giọng của mẹ.',
        'Từ mới: **{見|み}えます** = nhìn thấy được · **ある日** = một hôm · **かぜがふく** = gió thổi · **おもい{出|だ}します** = nhớ lại.',
        'Chuyện lặp lại hồi xưa: trước と vẫn là V る, chỉ vế sau đổi sang quá khứ.',
      ],
    },
    {
      t: 'mcq',
      id: 'b23-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Hồi nhỏ Lan sống ở đâu?', options: ['Trên núi', 'Gần biển', 'Ở Tokyo', 'Gần ga'], correct: 1, why: 'うみのちかくの{小|ちい}さいまち.' },
        { q: 'Lan ra biển bằng cách nào?', options: ['Đi xe đạp', 'Đi xe buýt', 'Đi bộ', 'Bố chở'], correct: 2, why: 'うみまであるきました.' },
        { q: 'Khi Lan về tới nhà, mẹ đang làm gì?', options: ['Nấu ăn', 'Khóc', 'Ngủ', 'Hát'], correct: 1, why: '{母|はは}はないていました.' },
        { q: 'Mẹ dặn gì?', options: ['Đừng về nhà quá muộn', 'Phải đi cùng với chị', 'Đừng nói chuyện với người lạ', 'Trời xấu thì đừng ra biển'], correct: 3, why: '{天気|てんき}がわるいときは、うみへ{行|い}かないでください.' },
        { q: 'Khi buồn Lan làm gì?', options: ['Ngắm ảnh biển', 'Gọi cho mẹ', 'Đi bơi', 'Hát'], correct: 0, why: 'さびしいとき、うみのしゃしんを{見|み}ます.' },
      ],
    },
  ],
};

export const BAI_23: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
