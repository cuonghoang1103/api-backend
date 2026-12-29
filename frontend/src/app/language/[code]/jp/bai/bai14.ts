/**
 * KHOÁ JP · Bài 14 — Thể て ①: ba nhóm động từ, chia thể て, ～てください, ～てくださいませんか,
 * ～ています (đang làm · tình trạng), まだ～ていません (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả các lời hẹn trước đó: nhóm động từ (Bài 6), まだ～ていません (Bài 7), あるいて (Bài 5).
 * ～てもいい／～てはいけません để Bài 15; nối việc bằng ～て để Bài 16; ～ないでください để Bài 17.
 *
 * Chữ viết: chữ Hán N5 có furigana ({駅|えき}, {道|みち}, {言|い}って, {立|た}って);
 * từ có chữ ngoài N5 viết kana (まちます, あけます, しんごう).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん (chủ nhà trọ), うんてんしゅ (tài xế) (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp.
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
      out.add(b);
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b14-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 右へ まがって ください・今 何を して いますか・どこに すんで いますか',
  goal: 'Chỉ đường cho tài xế taxi, nhờ người khác giúp cho lịch sự, nói mình đang làm gì và gia đình đang sống, làm việc ở đâu.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 14 — hôm nay học gì',
      items: [
        '**Thể て** là một dạng của động từ dùng để ghép với từ khác. Bài này học cách chia và hai chỗ dùng đầu tiên.',
        '**V て ください** = hãy V, xin hãy V: まって**ください**.',
        '**V て くださいませんか** = anh/chị … giúp tôi được không ạ.',
        '**V て います** ① đang làm: {食|た}べて**います** ② tình trạng còn kéo dài: すんで**います**.',
        '**まだ V て いません** = vẫn chưa V.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 14 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Trên taxi', 'Bảo tài xế rẽ, đi thẳng, dừng lại.', '{右|みぎ}へまがってください, とめてください'],
        ['2. Tanaka gọi điện', 'Nói mình đang làm gì, việc gì chưa xong.', '{何|なに}をしていますか, まだおわっていません'],
        ['3. Giúp ông Suzuki', 'Nhận lời giúp, kể gia đình sống ở đâu, làm gì.', '～てくださいませんか, すんでいます, はたらいています'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: tiếng Việt chỉ cần thêm chữ "hãy", "đang" trước động từ. Tiếng Nhật thì **động từ phải đổi sang thể て trước**, rồi mới gắn ください hay います. Thể て còn dùng suốt từ đây tới N1, nên bài này đáng để dành nhiều thời gian nhất từ đầu khoá. Hãy đọc to bảng chia mỗi ngày một lần trong một tuần.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Trên taxi: つぎのしんごうを{右|みぎ}へまがってください' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan đi taxi tới bảo tàng mỹ thuật. Tài xế không chắc đường nên Lan nhìn bản đồ trên điện thoại rồi chỉ.',
    },
    {
      t: 'dialogue',
      title: 'Trên taxi',
      lines: [
        { who: 'ラン', role: 'a', text: 'すみません、このじゅうしょまでおねがいします。', ro: 'Sumimasen, kono jūsho made onegaishimasu.', vi: 'Xin lỗi, cho tôi tới địa chỉ này ạ.' },
        { who: 'うんてんしゅ', role: 'b', text: 'はい。この{道|みち}をまっすぐですか。', ro: 'Hai. Kono michi o massugu desu ka.', vi: 'Vâng. Đi thẳng đường này phải không ạ?' },
        { who: 'ラン', role: 'a', text: 'はい、まっすぐ{行|い}ってください。つぎのしんごうを{右|みぎ}へまがってください。', ro: 'Hai, massugu itte kudasai. Tsugi no shingō o migi e magatte kudasai.', vi: 'Vâng, anh đi thẳng ạ. Tới đèn tín hiệu tiếp theo thì rẽ phải.' },
        { who: 'うんてんしゅ', role: 'b', text: '{右|みぎ}ですね。……あの{白|しろ}いたてものですか。', ro: 'Migi desu ne. …… Ano shiroi tatemono desu ka.', vi: 'Rẽ phải ạ. … Toà nhà trắng kia phải không ạ?' },
        { who: 'ラン', role: 'a', text: 'はい、そうです。{入口|いりぐち}の{前|まえ}でとめてください。', ro: 'Hai, sō desu. Iriguchi no mae de tomete kudasai.', vi: 'Vâng, đúng rồi. Anh dừng trước lối vào giúp tôi.' },
        { who: 'うんてんしゅ', role: 'b', text: 'はい。{1,200円|せんにひゃくえん}です。', ro: 'Hai. Sennihyakuen desu.', vi: 'Vâng. 1.200 yên ạ.' },
        { who: 'ラン', role: 'a', text: '{5,000円|ごせんえん}でおねがいします。', ro: 'Gosen\'en de onegaishimasu.', vi: 'Tôi gửi 5.000 yên ạ.' },
        { who: 'うんてんしゅ', role: 'b', text: 'ありがとうございます。ちょっとまってください。', ro: 'Arigatō gozaimasu. Chotto matte kudasai.', vi: 'Cảm ơn quý khách. Xin chờ một chút ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**まがってください**: まがります → まがっ**て** + ください.',
        '**しんごうを{右|みぎ}へ**まがります: chỗ rẽ đi với **を**, hướng rẽ đi với **へ**.',
        '**{道|みち}をまっすぐ**: đi dọc theo đường cũng dùng **を**.',
        '**～の{前|まえ}でとめてください** = dừng ở trước … Câu nên thuộc khi đi taxi.',
        '**{5,000円|ごせんえん}でおねがいします**: đưa tờ tiền ra trả. で ở đây là "bằng".',
        '**ちょっとまってください** = chờ một chút. Đây là câu thể て bạn sẽ nghe nhiều nhất ở Nhật.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'まっすぐ{行|い}ってください。', ro: 'Massugu itte kudasai.', vi: 'Hãy đi thẳng.' },
        { en: 'つぎのしんごうを{右|みぎ}へまがってください。', ro: 'Tsugi no shingō o migi e magatte kudasai.', vi: 'Tới đèn tín hiệu tiếp theo hãy rẽ phải.' },
        { en: '{入口|いりぐち}の{前|まえ}でとめてください。', ro: 'Iriguchi no mae de tomete kudasai.', vi: 'Hãy dừng trước lối vào.' },
        { en: 'このじゅうしょまでおねがいします。', ro: 'Kono jūsho made onegaishimasu.', vi: 'Cho tôi tới địa chỉ này.' },
        { en: 'ちょっとまってください。', ro: 'Chotto matte kudasai.', vi: 'Xin chờ một chút.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Cuộc gọi buổi tối: {今|いま}、{何|なに}をしていますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tanaka gọi rủ Lan đi ăn tối. Lan chưa làm xong bài tập, và ngoài trời đang mưa.',
    },
    {
      t: 'dialogue',
      title: 'Qua điện thoại',
      lines: [
        { who: 'たなか', role: 'b', text: 'もしもし、ランさん。{今|いま}、{何|なに}をしていますか。', ro: 'Moshimoshi, Ran-san. Ima, nani o shite imasu ka.', vi: 'A lô, Lan à. Bây giờ bạn đang làm gì đấy?' },
        { who: 'ラン', role: 'a', text: 'へやでしゅくだいをしています。たなかさんは？', ro: 'Heya de shukudai o shite imasu. Tanaka-san wa?', vi: 'Mình đang làm bài tập trong phòng. Còn Tanaka?' },
        { who: 'たなか', role: 'b', text: '{駅|えき}の{前|まえ}でマイクさんをまっています。いっしょにばんごはんを{食|た}べませんか。', ro: 'Eki no mae de Maiku-san o matte imasu. Isshoni bangohan o tabemasen ka.', vi: 'Mình đang đợi Mike trước ga. Cùng ăn tối không?' },
        { who: 'ラン', role: 'a', text: '{食|た}べたいですが、しゅくだいがまだおわっていません。', ro: 'Tabetai desu ga, shukudai ga mada owatte imasen.', vi: 'Mình muốn ăn nhưng bài tập vẫn chưa xong.' },
        { who: 'たなか', role: 'b', text: 'だいじょうぶですよ。きっさてんでまっています。', ro: 'Daijōbu desu yo. Kissaten de matte imasu.', vi: 'Không sao. Bọn mình đợi ở quán cà phê.' },
        { who: 'ラン', role: 'a', text: 'すみません。{30分|さんじゅっぷん}ぐらいまってください。', ro: 'Sumimasen. Sanjuppun gurai matte kudasai.', vi: 'Xin lỗi nhé. Đợi mình khoảng 30 phút.' },
        { who: 'たなか', role: 'b', text: 'はい。{雨|あめ}がふっていますから、ゆっくり{来|き}てください。', ro: 'Hai. Ame ga futte imasu kara, yukkuri kite kudasai.', vi: 'Ừ. Trời đang mưa nên bạn cứ đi từ từ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{何|なに}をしていますか** = đang làm gì. Câu mở đầu cuộc gọi rất thường gặp.',
        '**まっています** = đang đợi. まちます → ま**って**.',
        '**まだおわっていません** = vẫn chưa xong. Đây là câu đầy đủ của まだです (Bài 7).',
        '**{雨|あめ}がふっています** = trời đang mưa. Tiếng Nhật nói "mưa đang rơi".',
        '**{来|き}てください**: {来|き}ます → **き**て. Chữ Hán đứng yên, vẫn đọc ki.',
        '**ゆっくり{来|き}てください** = cứ thong thả, không cần vội. Câu nói chu đáo với người đang tới muộn.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{今|いま}、{何|なに}をしていますか。', ro: 'Ima, nani o shite imasu ka.', vi: 'Bây giờ bạn đang làm gì?' },
        { en: 'しゅくだいをしています。', ro: 'Shukudai o shite imasu.', vi: 'Tôi đang làm bài tập.' },
        { en: 'マイクさんをまっています。', ro: 'Maiku-san o matte imasu.', vi: 'Tôi đang đợi Mike.' },
        { en: 'しゅくだいがまだおわっていません。', ro: 'Shukudai ga mada owatte imasen.', vi: 'Bài tập vẫn chưa xong.' },
        { en: '{雨|あめ}がふっています。', ro: 'Ame ga futte imasu.', vi: 'Trời đang mưa.' },
        { en: 'ゆっくり{来|き}てください。', ro: 'Yukkuri kite kudasai.', vi: 'Cứ đi từ từ.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Giúp ông Suzuki: もってくださいませんか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Ông Suzuki, chủ nhà trọ, đang khuân mấy cái hộp nặng. Ông nhờ Lan một tay, rồi hai người nói chuyện về gia đình Lan.',
    },
    {
      t: 'dialogue',
      title: 'Ở cầu thang nhà trọ',
      lines: [
        { who: 'すずき', role: 'b', text: 'ランさん、すみませんが、このはこをもってくださいませんか。', ro: 'Ran-san, sumimasenga, kono hako o motte kudasaimasen ka.', vi: 'Lan ơi, phiền cháu cầm giúp bác cái hộp này được không?' },
        { who: 'ラン', role: 'a', text: 'はい、いいですよ。どこへもって{行|い}きましょうか。', ro: 'Hai, ii desu yo. Doko e motte ikimashō ka.', vi: 'Dạ được ạ. Cháu mang đi đâu ạ?' },
        { who: 'すずき', role: 'b', text: '{二|に}かいのへやへおねがいします。……ありがとう。ごかぞくはお{元気|げんき}ですか。', ro: 'Nikai no heya e onegaishimasu. …… Arigatō. Gokazoku wa ogenki desu ka.', vi: 'Lên phòng tầng hai giúp bác. … Cảm ơn cháu. Gia đình cháu khoẻ không?' },
        { who: 'ラン', role: 'a', text: 'はい、{元気|げんき}です。りょうしんはハノイにすんでいます。', ro: 'Hai, genki desu. Ryōshin wa Hanoi ni sunde imasu.', vi: 'Dạ khoẻ ạ. Bố mẹ cháu sống ở Hà Nội.' },
        { who: 'すずき', role: 'b', text: 'おねえさんはけっこんしていますか。', ro: 'Onēsan wa kekkonshite imasu ka.', vi: 'Chị cháu lập gia đình chưa?' },
        { who: 'ラン', role: 'a', text: 'はい。けっこんして、ダナンにすんでいます。びょういんではたらいています。', ro: 'Hai. Kekkonshite, Danan ni sunde imasu. Byōin de hataraite imasu.', vi: 'Dạ rồi ạ. Chị cháu lấy chồng, sống ở Đà Nẵng. Chị làm việc ở bệnh viện.' },
        { who: 'すずき', role: 'b', text: 'そうですか。わたしのむすめもびょういんではたらいていますよ。', ro: 'Sō desu ka. Watashi no musume mo byōin de hataraite imasu yo.', vi: 'Vậy à. Con gái bác cũng làm ở bệnh viện đấy.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**もってくださいませんか** lịch sự hơn もってください. Nhờ người khác việc riêng của mình thì nên dùng kiểu này.',
        '**すみませんが、** mở đầu lời nhờ, giống "phiền bác…" của tiếng Việt.',
        '**もって{行|い}きます** = mang **đi** · **もって{来|き}ます** = mang **tới**.',
        '**すんでいます** = đang sống (ở). Tiếng Việt nói "sống ở Hà Nội" không cần "đang"; tiếng Nhật **bắt buộc** có ています.',
        '**けっこんしています** = đã có gia đình (tình trạng hiện tại).',
        '**けっこんして、…すんでいます**: thể て nối hai việc lại. Cách nối này học kỹ ở **Bài 16**.',
        '**むすめ** = con gái (của mình).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'このはこをもってくださいませんか。', ro: 'Kono hako o motte kudasaimasen ka.', vi: 'Bác cầm giúp cháu cái hộp này được không ạ?' },
        { en: 'はい、いいですよ。', ro: 'Hai, ii desu yo.', vi: 'Vâng, được ạ.' },
        { en: 'りょうしんはハノイにすんでいます。', ro: 'Ryōshin wa Hanoi ni sunde imasu.', vi: 'Bố mẹ tôi sống ở Hà Nội.' },
        { en: 'あねはけっこんしています。', ro: 'Ane wa kekkonshite imasu.', vi: 'Chị tôi đã có gia đình.' },
        { en: 'びょういんではたらいています。', ro: 'Byōin de hataraite imasu.', vi: '(Chị ấy) làm việc ở bệnh viện.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Gắn ください thẳng vào ます: ~~まちますください~~ → **まってください**.',
        'Chia {行|い}きます theo mẫu き: ~~行いてください~~ → **{行|い}ってください**. Đây là ngoại lệ duy nhất.',
        'Nói "sống ở" ở dạng ます: ~~ハノイにすみます~~ (nghe thành "sẽ dọn tới sống") → **すんでいます**.',
        'Dùng で với すんでいます: ~~ハノイですんでいます~~ → **ハノイにすんでいます**.',
        'Kể việc chưa xong bằng ました: ~~まだおわりませんでした~~ → **まだおわっていません**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b14-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: động từ hay nhờ vả, bật – tắt – mở – đóng, tình trạng, chỉ đường, trong lớp và qua điện thoại',
  goal: 'Nhớ 49 từ, và với mỗi động từ mới thì thuộc luôn thể て: まちます → まって, けします → けして, あけます → あけて.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **việc hay nhờ người khác**, **bật – tắt – mở – đóng và đi lại**, **tình trạng**, **chỉ đường**, **trong lớp và qua điện thoại**.',
        'Cột ghi chú có **thể て** của từng động từ. Học động từ mới từ giờ thì học **hai dạng cùng lúc**: まちます・まって.',
        'Từ bài này, **えき** viết là **{駅|えき}** và **みち** (đường) viết là **{道|みち}**.',
      ],
    },
    { t: 'h', text: '1. Việc hay nhờ người khác' },
    {
      t: 'vocab',
      items: [
        { w: 'まちます', pos: 'động từ nhóm I', ipa: 'machimasu', vi: 'đợi', ex: 'ここでまってください。', exRo: 'Koko de matte kudasai.', exVi: 'Hãy đợi ở đây.', more: 'Thể て: **まって**. Đợi ai: ～**を**まちます.' },
        { w: '{言|い}います', pos: 'động từ nhóm I', ipa: 'iimasu', vi: 'nói', ex: 'もういちど{言|い}ってください。', exRo: 'Mō ichido itte kudasai.', exVi: 'Hãy nói lại một lần nữa.', more: 'Thể て: **{言|い}って** (いって), đọc giống {行|い}って. Nghe ngữ cảnh mà đoán.' },
        { w: '{立|た}ちます', pos: 'động từ nhóm I', ipa: 'tachimasu', vi: 'đứng dậy', ex: 'みなさん、{立|た}ってください。', exRo: 'Minasan, tatte kudasai.', exVi: 'Các em đứng dậy.', more: 'Thể て: **{立|た}って** (たって).' },
        { w: 'すわります', pos: 'động từ nhóm I', ipa: 'suwarimasu', vi: 'ngồi', ex: 'どうぞ、すわってください。', exRo: 'Dōzo, suwatte kudasai.', exVi: 'Mời anh chị ngồi.', more: 'Thể て: **すわって**. Ngồi vào đâu: ～**に**すわります.' },
        { w: '{見|み}せます', pos: 'động từ nhóm II', ipa: 'misemasu', vi: 'cho xem', ex: 'そのしゃしんを{見|み}せてください。', exRo: 'Sono shashin o misete kudasai.', exVi: 'Cho tôi xem bức ảnh đó.', more: 'Thể て: **{見|み}せて**. Cho **ai** xem: người + に.' },
        { w: 'てつだいます', pos: 'động từ nhóm I', ipa: 'tetsudaimasu', vi: 'giúp một tay', ex: 'すみません、てつだってください。', exRo: 'Sumimasen, tetsudatte kudasai.', exVi: 'Xin lỗi, giúp tôi một tay.', more: 'Thể て: **てつだって**. Giúp **làm việc**.' },
        { w: 'よびます', pos: 'động từ nhóm I', ipa: 'yobimasu', vi: 'gọi', ex: 'タクシーをよんでください。', exRo: 'Takushī o yonde kudasai.', exVi: 'Hãy gọi taxi giúp tôi.', more: 'Thể て: **よんで**. Trùng âm với {読|よ}んで (đọc).' },
        { w: 'うたいます', pos: 'động từ nhóm I', ipa: 'utaimasu', vi: 'hát', ex: 'みんなでうたをうたいました。', exRo: 'Minna de uta o utaimashita.', exVi: 'Mọi người đã cùng hát.', more: 'Thể て: **うたって**. うた (bài hát) đã học ở Bài 9.' },
        { w: 'しらべます', pos: 'động từ nhóm II', ipa: 'shirabemasu', vi: 'tra, tìm hiểu', ex: 'じしょでことばをしらべました。', exRo: 'Jisho de kotoba o shirabemashita.', exVi: 'Tôi đã tra từ trong từ điển.', more: 'Thể て: **しらべて**. Tra bằng gì: **で**.' },
        { w: 'おぼえます', pos: 'động từ nhóm II', ipa: 'oboemasu', vi: 'ghi nhớ, học thuộc', ex: 'このかんじをおぼえてください。', exRo: 'Kono kanji o oboete kudasai.', exVi: 'Hãy học thuộc chữ Hán này.', more: 'Thể て: **おぼえて**. おぼえています = còn nhớ.' },
        { w: 'わすれます', pos: 'động từ nhóm II', ipa: 'wasuremasu', vi: 'quên', ex: 'かさをわすれました。', exRo: 'Kasa o wasuremashita.', exVi: 'Tôi để quên ô.', more: 'Thể て: **わすれて**. Vừa là quên trong đầu, vừa là bỏ quên đồ.' },
      ],
    },
    { t: 'h', text: '2. Bật, tắt, mở, đóng và đi lại' },
    {
      t: 'vocab',
      items: [
        { w: 'もちます', pos: 'động từ nhóm I', ipa: 'mochimasu', vi: 'cầm, mang', ex: 'このにもつをもってください。', exRo: 'Kono nimotsu o motte kudasai.', exVi: 'Hãy cầm giúp hành lý này.', more: 'Thể て: **もって**. もっています = có, đang có.' },
        { w: 'つけます', pos: 'động từ nhóm II', ipa: 'tsukemasu', vi: 'bật (đèn, máy)', ex: '{電気|でんき}をつけてください。', exRo: 'Denki o tsukete kudasai.', exVi: 'Hãy bật đèn.', more: 'Thể て: **つけて**. Ngược với けします.' },
        { w: 'けします', pos: 'động từ nhóm I', ipa: 'keshimasu', vi: 'tắt; xoá', ex: 'テレビをけしてください。', exRo: 'Terebi o keshite kudasai.', exVi: 'Hãy tắt ti vi.', more: 'Thể て: **けして**. Cũng là "xoá" chữ, bảng.' },
        { w: 'あけます', pos: 'động từ nhóm II', ipa: 'akemasu', vi: 'mở (cửa, hộp)', ex: 'まどをあけてください。', exRo: 'Mado o akete kudasai.', exVi: 'Hãy mở cửa sổ.', more: 'Thể て: **あけて**. ⚠️ Khác **あげます** (cho).' },
        { w: 'しめます', pos: 'động từ nhóm II', ipa: 'shimemasu', vi: 'đóng (cửa)', ex: 'さむいですから、ドアをしめてください。', exRo: 'Samui desu kara, doa o shimete kudasai.', exVi: 'Vì lạnh nên hãy đóng cửa.', more: 'Thể て: **しめて**. Ngược với あけます.' },
        { w: 'とめます', pos: 'động từ nhóm II', ipa: 'tomemasu', vi: 'dừng, đỗ (xe)', ex: 'あそこでとめてください。', exRo: 'Asoko de tomete kudasai.', exVi: 'Hãy dừng ở đằng kia.', more: 'Thể て: **とめて**.' },
        { w: 'まがります', pos: 'động từ nhóm I', ipa: 'magarimasu', vi: 'rẽ, quẹo', ex: 'あのかどを{左|ひだり}へまがってください。', exRo: 'Ano kado o hidari e magatte kudasai.', exVi: 'Hãy rẽ trái ở góc kia.', more: 'Thể て: **まがって**. Chỗ rẽ + を, hướng + へ.' },
        { w: 'いそぎます', pos: 'động từ nhóm I', ipa: 'isogimasu', vi: 'vội, làm gấp', ex: '{時間|じかん}がありません。いそいでください。', exRo: 'Jikan ga arimasen. Isoide kudasai.', exVi: 'Không có thời gian. Hãy nhanh lên.', more: 'Thể て: **いそいで** (có dấu nháy).' },
        { w: 'あるきます', pos: 'động từ nhóm I', ipa: 'arukimasu', vi: 'đi bộ', ex: '{毎日|まいにち}{30分|さんじゅっぷん}あるいています。', exRo: 'Mainichi sanjuppun aruite imasu.', exVi: 'Ngày nào tôi cũng đi bộ 30 phút.', more: 'Thể て: **あるいて**, đã gặp ở Bài 5.' },
        { w: 'ふります', pos: 'động từ nhóm I', ipa: 'furimasu', vi: 'rơi (mưa, tuyết)', ex: 'ゆきがふっています。', exRo: 'Yuki ga futte imasu.', exVi: 'Tuyết đang rơi.', more: 'Thể て: **ふって**. {雨|あめ}**が**ふります.' },
        { w: 'おわります', pos: 'động từ nhóm I', ipa: 'owarimasu', vi: 'kết thúc, xong', ex: 'じゅぎょうは{4時|よじ}におわります。', exRo: 'Jugyō wa yoji ni owarimasu.', exVi: 'Giờ học kết thúc lúc 4 giờ.', more: 'Thể て: **おわって**. Ngược với はじまります (bắt đầu).' },
      ],
    },
    { t: 'h', text: '3. Tình trạng còn kéo dài' },
    {
      t: 'vocab',
      items: [
        { w: 'すんでいます', pos: 'cụm từ', ipa: 'sunde imasu', vi: 'sống ở, đang sống ở', ex: '{東京|とうきょう}にすんでいます。', exRo: 'Tōkyō ni sunde imasu.', exVi: 'Tôi sống ở Tokyo.', more: 'Từ すみます. Nơi ở đi với **に**.' },
        { w: 'しっています', pos: 'cụm từ', ipa: 'shitte imasu', vi: 'biết', ex: 'このうたをしっていますか。', exRo: 'Kono uta o shitte imasu ka.', exVi: 'Bạn có biết bài hát này không?', more: '⚠️ Không biết = **しりません**, không nói しっていません.' },
        { w: 'けっこんしています', pos: 'cụm từ', ipa: 'kekkon shite imasu', vi: 'đã có gia đình', ex: 'あにはけっこんしています。', exRo: 'Ani wa kekkonshite imasu.', exVi: 'Anh tôi đã có gia đình.', more: 'Chưa: まだけっこんしていません, hoặc どくしんです (độc thân).' },
        { w: 'もっています', pos: 'cụm từ', ipa: 'motte imasu', vi: 'có, sở hữu', ex: 'いいカメラをもっています。', exRo: 'Ii kamera o motte imasu.', exVi: 'Tôi có một cái máy ảnh tốt.', more: 'Đồ vật mình sở hữu. あります cũng dùng được.' },
        { w: 'もって{来|き}ます', pos: 'cụm động từ', ipa: 'motte kimasu', vi: 'mang tới', ex: 'あしたじしょをもって{来|き}てください。', exRo: 'Ashita jisho o motte kite kudasai.', exVi: 'Ngày mai hãy mang từ điển tới.', more: 'Mang **tới** chỗ người nói. Với người thì dùng từ khác (つれて{来|き}ます).' },
        { w: 'もって{行|い}きます', pos: 'cụm động từ', ipa: 'motte ikimasu', vi: 'mang đi', ex: 'かさをもって{行|い}きます。', exRo: 'Kasa o motte ikimasu.', exVi: 'Tôi mang ô đi.', more: 'Mang **đi** khỏi chỗ đang nói.' },
      ],
    },
    { t: 'h', text: '4. Chỉ đường' },
    {
      t: 'vocab',
      items: [
        { w: '{道|みち}', pos: 'danh từ', ipa: 'michi', vi: 'con đường', ex: 'この{道|みち}をまっすぐ{行|い}ってください。', exRo: 'Kono michi o massugu itte kudasai.', exVi: 'Hãy đi thẳng đường này.', more: 'Hán Việt **ĐẠO**. Đi dọc theo đường: {道|みち}**を**.' },
        { w: 'しんごう', pos: 'danh từ', ipa: 'shingō', vi: 'đèn tín hiệu giao thông', ex: 'つぎのしんごうでとめてください。', exRo: 'Tsugi no shingō de tomete kudasai.', exVi: 'Hãy dừng ở đèn tín hiệu tiếp theo.', more: 'Chữ Hán 信号 (TÍN HIỆU).' },
        { w: 'かど', pos: 'danh từ', ipa: 'kado', vi: 'góc đường', ex: 'かどにコンビニがあります。', exRo: 'Kado ni konbini ga arimasu.', exVi: 'Ở góc đường có cửa hàng tiện lợi.', more: 'Chữ Hán 角 (GIÁC).' },
        { w: 'はし', pos: 'danh từ', ipa: 'hashi', vi: 'cây cầu', ex: 'はしの{前|まえ}でまっています。', exRo: 'Hashi no mae de matte imasu.', exVi: 'Tôi đang đợi trước cây cầu.', more: 'Chữ Hán 橋 (KIỀU). ⚠️ Viết kana giống はし (đũa), khác cao độ.' },
        { w: 'じゅうしょ', pos: 'danh từ', ipa: 'jūsho', vi: 'địa chỉ', ex: 'ここにじゅうしょを{書|か}いてください。', exRo: 'Koko ni jūsho o kaite kudasai.', exVi: 'Hãy viết địa chỉ vào đây.', more: 'Chữ Hán 住所 (TRÚ SỞ).' },
        { w: 'ちず', pos: 'danh từ', ipa: 'chizu', vi: 'bản đồ', ex: 'ちずを{見|み}せてください。', exRo: 'Chizu o misete kudasai.', exVi: 'Cho tôi xem bản đồ.', more: 'Chữ Hán 地図 (ĐỊA ĐỒ).' },
        { w: 'まっすぐ', pos: 'phó từ', ipa: 'massugu', vi: 'thẳng', ex: 'まっすぐ{行|い}ってください。', exRo: 'Massugu itte kudasai.', exVi: 'Hãy đi thẳng.', more: 'Có っ. すぐ một mình là "ngay".' },
        { w: 'うんてんしゅ', pos: 'danh từ', ipa: 'untenshu', vi: 'tài xế', ex: 'タクシーのうんてんしゅに{道|みち}を{聞|き}きました。', exRo: 'Takushī no untenshu ni michi o kikimashita.', exVi: 'Tôi đã hỏi đường tài xế taxi.', more: 'Chữ Hán 運転手 (VẬN CHUYỂN THỦ).' },
      ],
    },
    { t: 'h', text: '5. Trong lớp và qua điện thoại' },
    {
      t: 'vocab',
      items: [
        { w: 'こえ', pos: 'danh từ', ipa: 'koe', vi: 'giọng nói, tiếng', ex: '{大|おお}きいこえで{読|よ}んでください。', exRo: 'Ōkii koe de yonde kudasai.', exVi: 'Hãy đọc to.', more: 'Của người, con vật. Tiếng đồ vật là おと.' },
        { w: 'しつもん', pos: 'danh từ', ipa: 'shitsumon', vi: 'câu hỏi', ex: 'しつもんがありますか。', exRo: 'Shitsumon ga arimasu ka.', exVi: 'Có câu hỏi không?', more: 'Chữ Hán 質問 (CHẤT VẤN). Hỏi: しつもんします.' },
        { w: 'ページ', pos: 'danh từ', ipa: 'pēji', vi: 'trang (sách)', ex: '{20|にじゅっ}ページを{見|み}てください。', exRo: 'Nijuppēji o mite kudasai.', exVi: 'Hãy xem trang 20.', more: 'Tiếng Anh *page*.' },
        { w: 'エアコン', pos: 'danh từ', ipa: 'eakon', vi: 'máy điều hoà', ex: 'あついですから、エアコンをつけてください。', exRo: 'Atsui desu kara, eakon o tsukete kudasai.', exVi: 'Vì nóng nên hãy bật điều hoà.', more: 'Rút gọn của *air conditioner*.' },
        { w: 'しお', pos: 'danh từ', ipa: 'shio', vi: 'muối', ex: 'すみません、しおをとってください。', exRo: 'Sumimasen, shio o totte kudasai.', exVi: 'Xin lỗi, lấy giúp tôi lọ muối.', more: 'とって = とります (lấy).' },
        { w: 'もういちど', pos: 'cụm từ', ipa: 'mō ichido', vi: 'một lần nữa', ex: 'もういちどおねがいします。', exRo: 'Mō ichido onegaishimasu.', exVi: 'Làm ơn lại một lần nữa.', more: 'もう + số (Bài 11): thêm một lần.' },
        { w: 'ゆっくり', pos: 'phó từ', ipa: 'yukkuri', vi: 'chậm rãi, thong thả', ex: 'ゆっくり{話|はな}してください。', exRo: 'Yukkuri hanashite kudasai.', exVi: 'Hãy nói chậm.', more: 'Câu cứu nguy khi nghe không kịp.' },
        { w: 'すぐ', pos: 'phó từ', ipa: 'sugu', vi: 'ngay, lập tức', ex: 'すぐ{行|い}きます。', exRo: 'Sugu ikimasu.', exVi: 'Tôi đi ngay đây.', more: 'すぐに cũng được.' },
        { w: 'あとで', pos: 'phó từ', ipa: 'atode', vi: 'lát nữa, sau', ex: 'あとで{電話|でんわ}します。', exRo: 'Atode denwashimasu.', exVi: 'Lát nữa tôi gọi.', more: 'Ngược với {今|いま} hoặc すぐ.' },
        { w: 'もしもし', pos: 'thán từ', ipa: 'moshimoshi', vi: 'a lô', ex: 'もしもし、ランです。', exRo: 'Moshimoshi, Ran desu.', exVi: 'A lô, Lan đây ạ.', more: 'Chỉ dùng khi gọi điện.' },
        { w: 'いいですよ', pos: 'câu nói', ipa: 'ii desu yo', vi: 'được, được ạ', ex: '「てつだってください。」「いいですよ。」', exRo: '"Tetsudatte kudasai." "Ii desu yo."', exVi: '"Giúp tôi với." "Được."', more: 'Nhận lời nhờ. ⚠️ いいです một mình có khi là từ chối.' },
        { w: 'しつれいします', pos: 'câu nói', ipa: 'shitsurei shimasu', vi: 'tôi xin phép', ex: '{先生|せんせい}、しつれいします。', exRo: 'Sensei, shitsureishimasu.', exVi: 'Em chào cô, em xin phép ạ.', more: 'Khi vào phòng, ra về, dập máy.' },
        { w: 'むすめ', pos: 'danh từ', ipa: 'musume', vi: 'con gái (của mình)', ex: 'むすめは{大学生|だいがくせい}です。', exRo: 'Musume wa daigakusei desu.', exVi: 'Con gái tôi là sinh viên.', more: 'Con trai: **むすこ**. Của người khác: むすめさん.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**あけます** (mở) ↔ **あげます** (cho): chỉ khác ke – ge.',
        '**けします** (tắt) ↔ **かします** (cho mượn) ↔ **かえします** (trả lại).',
        '**まって** (đợi) ↔ **もって** (cầm) ↔ **まがって** (rẽ): nghe âm đầu.',
        '**よんで**: {読|よ}んで (đọc) hoặc よんで (gọi). **いって**: {行|い}って (đi) hoặc {言|い}って (nói). Phân biệt nhờ từ đứng trước.',
        '**すぐ** (ngay) ↔ **まっすぐ** (thẳng) ↔ **もうすぐ** (sắp).',
      ],
    },
    {
      t: 'mcq',
      id: 'b14-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Trời tối, bạn nhờ:', options: ['{電気|でんき}をけしてください。', '{電気|でんき}をつけてください。', 'ドアをしめてください。', 'まどをあけてください。'], correct: 1, why: 'Bật đèn → つけます. けします là tắt.' },
        { q: '**ここにすわってください** nghĩa là:', options: ['Hãy đứng đây', 'Hãy đợi đây', 'Hãy ngồi đây', 'Hãy dừng đây'], correct: 2, why: 'すわります = ngồi. {立|た}ちます là đứng, まちます là đợi, とめます là dừng.' },
        { q: 'Nghe không kịp, bạn nói:', options: ['もういちどおねがいします。', 'もうおわりました。', 'いいですよ。', 'もしもし。'], correct: 0, why: 'Một lần nữa → もういちど.' },
        { q: '**しおをとってください** — người nói muốn:', options: ['được đưa lọ muối', 'mua thêm muối', 'bỏ muối vào', 'cất lọ muối đi'], correct: 0, why: 'とってください = lấy giúp tôi.' },
        { q: 'Ngược với **あけます** là:', options: ['けします', 'つけます', 'あげます', 'しめます'], correct: 3, why: 'Mở ↔ đóng → しめます. けします là tắt.' },
        { q: '"Đi **thẳng**":', options: ['すぐ{行|い}きます', 'ゆっくり{行|い}きます', 'まっすぐ{行|い}きます', 'あとで{行|い}きます'], correct: 2, why: 'まっすぐ = thẳng. すぐ là ngay lập tức.' },
        { q: 'Được bạn nhờ 「てつだってください」, bạn đồng ý:', options: ['しつれいします。', 'いいですよ。', 'もしもし。', 'わすれました。'], correct: 1, why: 'Nhận lời → いいですよ.' },
        { q: '**{道|みち}を{聞|き}きます** nghĩa là:', options: ['nghe đường', 'qua đường', 'tìm bản đồ', 'hỏi đường'], correct: 3, why: '{聞|き}きます còn nghĩa là hỏi.' },
        { q: 'Chỗ hai con đường gặp nhau:', options: ['かど', 'こえ', 'はし', 'ページ'], correct: 0, why: 'かど = góc đường. はし là cây cầu.' },
        { q: 'Câu nói trước khi ra khỏi phòng thầy cô:', options: ['いただきます。', 'しつれいします。', 'もしもし。', 'ただいま。'], correct: 1, why: 'Xin phép → しつれいします. ただいま nói khi về tới nhà.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b14-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: ba nhóm động từ, thể て, 〜てください, 〜てくださいませんか, 〜ています, まだ〜ていません',
  goal: 'Xếp động từ vào ba nhóm, chia thể て không cần nghĩ lâu, rồi dùng để nhờ vả, nói việc đang làm, tình trạng và việc chưa xong.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① ba nhóm động từ ② chia thể て ③ ～てください ④ ～てくださいませんか ⑤ ～ています (đang) ⑥ ～ています (tình trạng, công việc) ⑦ まだ～ていません.',
        '**Hai điểm đầu là nền móng**. Chưa chia được thể て thì chưa nên sang điểm ③.',
        'Thể て **không có thì**. Quá khứ hay hiện tại do từ đứng sau quyết định: まって**います** ／ まって**いました**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Ba nhóm động từ — nhìn chữ đứng trước ます' },
    {
      t: 'p',
      text: 'Từ Bài 6 mỗi động từ đều ghi nhóm I, II, III. Giờ mới cần dùng. Cách nhận: bỏ ます, nhìn **âm cuối còn lại**. Âm cuối thuộc hàng **i** (ki, mi, ri…) thì gần như là **nhóm I**. Âm cuối thuộc hàng **e** (be, me, te…) là **nhóm II**. **します** và **{来|き}ます** là **nhóm III**.',
    },
    {
      t: 'table',
      caption: 'Ba nhóm',
      head: ['Nhóm', 'Trước ます', 'Ví dụ'],
      rows: [
        ['**I**', 'âm **i**', '{行|い}**き**ます, {飲|の}**み**ます, {買|か}**い**ます, {話|はな}**し**ます, かえ**り**ます, ま**ち**ます'],
        ['**II**', 'âm **e**', '{食|た}**べ**ます, ね**ます**, あ**け**ます, {見|み}**せ**ます, おぼ**え**ます'],
        ['**II**, đặc biệt', 'âm **i** nhưng vẫn là nhóm II', '{見|み}ます, います, おきます, かります'],
        ['**III**', 'chỉ có hai', 'します (và べんきょうします, けっこんします…), {来|き}ます'],
      ],
    },
    {
      t: 'note',
      title: 'Bốn từ phải học thuộc',
      items: [
        '**{見|み}ます, います, おきます, かります** trông như nhóm I nhưng là **nhóm II**. Ở N5 còn gặp thêm vài từ như きます (mặc), できます (có thể), sẽ học sau.',
        '**{話|はな}します** (nói) tận cùng "shi" nhưng là **nhóm I**, không phải nhóm III. Nhóm III là động từ **します** đứng riêng hoặc ghép sau danh từ: べんきょう + します.',
        '**{出|で}ます** (で) → nhóm II. **{出|だ}します** (だし) → nhóm I.',
      ],
    },
    { t: 'rule', formula: 'âm i → nhóm I · âm e → nhóm II · します, {来|き}ます → nhóm III', vi: 'Nhóm II đặc biệt: {見|み}ます, います, おきます, かります.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Xếp かえります vào nhóm II vì thấy chữ え ở giữa. Chỉ nhìn âm **ngay trước ます**: り → nhóm I.',
        'Xếp {入|はい}ります vào nhóm II → đúng là **nhóm I** (はい**り**ます).',
        'Xếp かります (mượn) vào nhóm I → đúng là **nhóm II**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② Chia thể て' },
    {
      t: 'p',
      text: '**Nhóm II và III** dễ: bỏ ます, thêm **て**. **Nhóm I** thay đổi theo âm trước ます, chia làm bốn kiểu. Học bằng cách đọc to từng hàng, giống học bài vè.',
    },
    {
      t: 'table',
      caption: 'Nhóm I — bốn kiểu',
      head: ['Trước ます', 'Thành', 'Ví dụ'],
      rows: [
        ['**い ・ ち ・ り**', '**って**', '{買|か}**い**ます → {買|か}**って** · ま**ち**ます → ま**って** · かえ**り**ます → かえ**って**'],
        ['**み ・ び ・ に**', '**んで**', '{飲|の}**み**ます → {飲|の}**んで** · よ**び**ます → よ**んで** (に chỉ có một từ hiếm)'],
        ['**き**', '**いて**', '{書|か}**き**ます → {書|か}**いて** · {聞|き}**き**ます → {聞|き}**いて**'],
        ['**ぎ**', '**いで**', 'およ**ぎ**ます → およ**いで** · いそ**ぎ**ます → いそ**いで**'],
        ['**し**', '**して**', '{話|はな}**し**ます → {話|はな}**して** · け**し**ます → け**して**'],
        ['⚠️ **{行|い}きます**', '**{行|い}って**', 'ngoại lệ **duy nhất**, không phải ~~いいて~~'],
      ],
    },
    {
      t: 'table',
      caption: 'Nhóm II và III — bỏ ます, thêm て',
      head: ['Nhóm', 'Dạng ます', 'Thể て'],
      rows: [
        ['II', '{食|た}べます', '{食|た}べ**て**'],
        ['II', 'ねます', 'ね**て**'],
        ['II', 'あけます', 'あけ**て**'],
        ['II', '{見|み}ます', '{見|み}**て**'],
        ['II', 'おきます', 'おき**て**'],
        ['II', '{出|で}ます', '{出|で}**て**'],
        ['III', 'します', 'し**て**'],
        ['III', 'べんきょうします', 'べんきょうし**て**'],
        ['III', '{来|き}ます', '{来|き}**て**'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng đọc to mỗi ngày — động từ đã học',
      head: ['Kiểu', 'Động từ', 'Thể て'],
      rows: [
        ['って', '{買|か}います・{会|あ}います・もらいます・つかいます・てつだいます', '{買|か}って・{会|あ}って・もらって・つかって・てつだって'],
        ['って', 'まちます・もちます・{立|た}ちます', 'まって・もって・{立|た}って'],
        ['って', 'かえります・{入|はい}ります・とります・つくります・すわります・まがります', 'かえって・{入|はい}って・とって・つくって・すわって・まがって'],
        ['んで', '{飲|の}みます・{読|よ}みます・{休|やす}みます・すみます', '{飲|の}んで・{読|よ}んで・{休|やす}んで・すんで'],
        ['んで', 'あそびます・よびます', 'あそんで・よんで'],
        ['いて／いで', '{書|か}きます・{聞|き}きます・はたらきます・およぎます・いそぎます', '{書|か}いて・{聞|き}いて・はたらいて・およいで・いそいで'],
        ['して', '{話|はな}します・{出|だ}します・かします・かえします・けします', '{話|はな}して・{出|だ}して・かして・かえして・けして'],
        ['II', '{食|た}べます・{見|み}せます・おしえます・しめます・かります', '{食|た}べて・{見|み}せて・おしえて・しめて・かりて'],
        ['ngoại lệ', '{行|い}きます', '**{行|い}って**'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ',
      items: [
        'Hát theo điệu bài nào bạn thuộc: **い・ち・り → って, み・び・に → んで, き → いて, ぎ → いで, し → して**.',
        'Có dấu nháy thì て cũng có dấu nháy: **ぎ** → い**で**, **び** → ん**で**. Riêng み không có dấu nháy vẫn ra ん**で**.',
        'Hai động từ khác nhau có thể ra cùng thể て: {読|よ}みます và よびます đều là **よんで**; {行|い}きます và {言|い}います đều là **いって**.',
      ],
    },
    { t: 'rule', formula: 'いちり → って · みびに → んで · き → いて · ぎ → いで · し → して', vi: 'Nhóm II, III: bỏ ます + て. Ngoại lệ: {行|い}って.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{飲|の}みて~~, ~~{飲|の}んて~~ → **{飲|の}んで** (で có dấu nháy).',
        '~~行いて~~ → **{行|い}って**.',
        '~~かえて~~ khi muốn nói "về" → **かえって**, có っ.',
        '~~おきいて~~, ~~おいて~~ cho おきます → nhóm II nên là **おきて**.',
        '~~{話|はなし}って~~ → し thì ra **して**: **{話|はな}して**.',
      ],
    },
    {
      t: 'quiz',
      id: 'b14-np-chia',
      title: 'Chia thể て (gõ chữ Hán hay kana đều được)',
      kind: 'fill',
      items: [
        { q: '{飲|の}みます → ___', answers: ['飲んで', 'のんで'], why: 'み → んで.' },
        { q: 'まちます → ___', answers: ['まって', '待って'], why: 'ち → って.' },
        { q: '{書|か}きます → ___', answers: ['書いて', 'かいて'], why: 'き → いて.' },
        { q: '{行|い}きます → ___', answers: ['行って', 'いって'], why: 'Ngoại lệ duy nhất.' },
        { q: '{食|た}べます → ___', answers: ['食べて', 'たべて'], why: 'Nhóm II: bỏ ます + て.' },
        { q: 'およぎます → ___', answers: ['およいで', '泳いで'], why: 'ぎ → いで.' },
        { q: '{話|はな}します → ___', answers: ['話して', 'はなして'], why: 'し → して (nhóm I).' },
        { q: 'かります → ___', answers: ['かりて', '借りて'], why: 'Nhóm II đặc biệt.' },
        { q: '{来|き}ます → ___', answers: ['来て', 'きて'], why: 'Nhóm III, đọc きて.' },
        { q: '{買|か}います → ___', answers: ['買って', 'かって'], why: 'い → って.' },
        { q: 'あそびます → ___', answers: ['あそんで', '遊んで'], why: 'び → んで.' },
        { q: 'おきます → ___', answers: ['おきて', '起きて'], why: 'Nhóm II đặc biệt, không phải おいて.' },
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V て ください — Hãy V, xin hãy V' },
    {
      t: 'p',
      text: 'Gắn **ください** sau thể て. Dùng để **hướng dẫn, yêu cầu** (thầy với trò, nhân viên với khách), hoặc **mời** người khác làm điều có lợi cho họ (mời ngồi, mời ăn). Bài 3 bạn đã học **N をください** (cho tôi N); giờ là phần còn lại của ください.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V て ください (hướng dẫn, yêu cầu)',
          vi: 'Hãy V',
          examples: [
            { en: '{20|にじゅっ}ページを{見|み}てください。', ro: 'Nijuppēji o mite kudasai.', vi: 'Hãy xem trang 20.' },
            { en: 'ここに{名前|なまえ}を{書|か}いてください。', ro: 'Koko ni namae o kaite kudasai.', vi: 'Hãy viết tên vào đây.' },
            { en: 'つぎのかどを{左|ひだり}へまがってください。', ro: 'Tsugi no kado o hidari e magatte kudasai.', vi: 'Hãy rẽ trái ở góc tiếp theo.' },
          ],
        },
        {
          formula: 'どうぞ、V て ください (mời)',
          vi: 'Mời V',
          examples: [
            { en: 'どうぞ、{入|はい}ってください。', ro: 'Dōzo, haitte kudasai.', vi: 'Mời vào.' },
            { en: 'たくさん{食|た}べてください。', ro: 'Takusan tabete kudasai.', vi: 'Hãy ăn nhiều vào nhé.' },
            { en: 'ゆっくり{休|やす}んでください。', ro: 'Yukkuri yasunde kudasai.', vi: 'Hãy nghỉ ngơi cho thoải mái.' },
          ],
        },
        {
          formula: 'すみませんが、V て ください (nhờ)',
          vi: 'Làm ơn V giúp tôi',
          examples: [
            { en: 'すみませんが、もういちど{言|い}ってください。', ro: 'Sumimasenga, mō ichido itte kudasai.', vi: 'Xin lỗi, hãy nói lại một lần nữa.' },
            { en: 'すみませんが、ペンをかしてください。', ro: 'Sumimasenga, pen o kashite kudasai.', vi: 'Xin lỗi, cho tôi mượn cây bút.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — câu cứu nguy trong lớp: ＿＿ ください。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['nói chậm', 'ゆっくり{話|はな}してください。', 'Yukkuri hanashite kudasai.'],
        ['nói lại', 'もういちど{言|い}ってください。', 'Mō ichido itte kudasai.'],
        ['viết ra', 'ここに{書|か}いてください。', 'Koko ni kaite kudasai.'],
        ['chỉ, dạy cho tôi', 'おしえてください。', 'Oshiete kudasai.'],
        ['đợi một chút', 'ちょっとまってください。', 'Chotto matte kudasai.'],
      ],
    },
    {
      t: 'note',
      title: 'Phép lịch sự',
      items: [
        'ください nghe khá thẳng. Với **việc riêng của mình**, nhất là với người trên, hãy thêm **すみませんが** hoặc dùng mẫu ở điểm ④.',
        'Khi **mời** thì ngược lại, ～てください rất ấm áp: {食|た}べてください, すわってください.',
        'Bạn bè thân bỏ luôn ください: ちょっと**まって**. Học ở Bài 20.',
        '**Đừng V** (đừng quên, đừng vào) có mẫu khác: ～ないでください, học ở **Bài 17**.',
      ],
    },
    { t: 'rule', formula: 'V て + ください', vi: 'Nhờ vả thì mở đầu bằng すみませんが.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{書|か}きますください~~, ~~{書|か}きください~~ → **{書|か}いてください**.',
        '~~{書|か}いてをください~~: を chỉ đi với danh từ (ペンをください). Sau thể て không có を.',
        '~~すみません、{水|みず}を{飲|の}んでください~~ khi muốn **xin** nước → **{水|みず}をください**. Câu trên thành ra bảo người ta uống.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V て くださいませんか — Nhờ cho lịch sự' },
    {
      t: 'p',
      text: 'Thêm **ませんか** vào sau ください, câu nhờ thành câu **hỏi**: "anh có thể … giúp tôi không ạ". Người nghe có chỗ để từ chối nên nghe lịch sự hơn hẳn. Tiếng Việt cũng vậy: "mở cửa giúp tôi" và "anh mở cửa giúp tôi **được không ạ**".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'すみませんが、V て くださいませんか',
          vi: 'Anh/chị V giúp tôi được không ạ?',
          examples: [
            { en: '{先生|せんせい}、このことばのいみをおしえてくださいませんか。', ro: 'Sensei, kono kotoba no imi o oshiete kudasaimasen ka.', vi: 'Thưa cô, cô giảng giúp em nghĩa của từ này được không ạ?' },
            { en: 'すみませんが、しゃしんをとってくださいませんか。', ro: 'Sumimasenga, shashin o totte kudasaimasen ka.', vi: 'Xin lỗi, anh chụp giúp tôi tấm ảnh được không ạ?' },
            { en: 'ちょっとてつだってくださいませんか。', ro: 'Chotto tetsudatte kudasaimasen ka.', vi: 'Anh giúp tôi một tay được không ạ?' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Từ thẳng tới mềm',
      head: ['Mức', 'Câu', 'Nói với ai'],
      rows: [
        ['thẳng, giữa bạn bè', 'ちょっとまって。', 'bạn thân'],
        ['bình thường, hướng dẫn', 'ちょっと**まってください**。', 'người ngang hàng, khách'],
        ['lịch sự', 'ちょっと**まってくださいませんか**。', 'thầy cô, người lạ, cấp trên'],
      ],
    },
    {
      t: 'table',
      caption: 'Đáp lại lời nhờ',
      head: ['Nhận lời', 'Từ chối khéo'],
      rows: [
        ['はい、いいですよ。 (Vâng, được ạ.)', 'すみません、{今|いま}はちょっと……。 (Xin lỗi, bây giờ thì hơi…)'],
        ['はい、どうぞ。 (Đây ạ. — khi đưa đồ)', 'すみません、{今|いま}、{時間|じかん}がありません。 (Xin lỗi, giờ tôi không có thời gian.)'],
      ],
    },
    { t: 'rule', formula: 'すみませんが、V て くださいませんか', vi: 'Đáp: はい、いいですよ ／ すみません、ちょっと……' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~まってくださいますか~~ không sai, nhưng ở N5 hãy thuộc **くださいませんか**.',
        '~~まってください**ません**~~ thiếu か thì hỏng câu.',
        'Đáp はい、ください khi nhận lời giúp → phải là **はい、いいですよ**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ V て います ① — Đang V' },
    {
      t: 'p',
      text: 'Thể て + **います** nói việc **đang diễn ra**. います ở đây chính là います "có mặt" của Bài 10, nên chia đủ bốn dạng: います, いません, いました, いませんでした. Câu hỏi hay gặp nhất: **{何|なに}をしていますか**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '{今|いま}、V て います',
          vi: 'Bây giờ đang V',
          examples: [
            { en: '{父|ちち}は{今|いま}{新聞|しんぶん}を{読|よ}んでいます。', ro: 'Chichi wa ima shinbun o yonde imasu.', vi: 'Bố tôi đang đọc báo.' },
            { en: '{子|こ}どもが{外|そと}であそんでいます。', ro: 'Kodomo ga soto de asonde imasu.', vi: 'Bọn trẻ đang chơi bên ngoài.' },
            { en: '{雨|あめ}がふっていますか。——いいえ、ふっていません。', ro: 'Ame ga futte imasu ka. — Iie, futte imasen.', vi: 'Trời đang mưa à? — Không, không mưa.' },
          ],
        },
        {
          formula: 'V て いました',
          vi: '(Lúc đó) đang V',
          examples: [
            { en: 'きのうの{8時|はちじ}ごろ、ばんごはんをつくっていました。', ro: 'Kinō no hachiji goro, bangohan o tsukutte imashita.', vi: 'Khoảng 8 giờ hôm qua tôi đang nấu bữa tối.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'キムさん、{何|なに}をしていますか。', ro: 'Kimu-san, nani o shite imasu ka.', vi: 'Kim, em đang làm gì thế?' },
        { who: 'キム', role: 'c', text: 'かんじをおぼえています。', ro: 'Kanji o oboete imasu.', vi: 'Em đang học thuộc chữ Hán ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'マイクさんもべんきょうしていますか。', ro: 'Maiku-san mo benkyōshite imasu ka.', vi: 'Mike cũng đang học à?' },
        { who: 'キム', role: 'c', text: 'いいえ、マイクさんはねています。', ro: 'Iie, Maiku-san wa nete imasu.', vi: 'Không ạ, Mike đang ngủ.' },
      ],
    },
    {
      t: 'table',
      caption: 'ます hay ています?',
      head: ['Câu', 'Nghĩa'],
      rows: [
        ['コーヒーを{飲|の}み**ます**。', 'Tôi (sẽ, thường) uống cà phê.'],
        ['コーヒーを{飲|の}ん**でいます**。', 'Tôi đang uống cà phê.'],
        ['コーヒーを{飲|の}み**ました**。', 'Tôi đã uống cà phê.'],
        ['コーヒーを{飲|の}ん**でいました**。', 'Lúc đó tôi đang uống cà phê.'],
      ],
    },
    {
      t: 'note',
      title: 'Trong lời nói',
      items: [
        'Người Nhật nói nhanh thường nuốt chữ い: **してます**, **まってます**. Nghe hiểu là được; viết và thi thì giữ đủ **しています**.',
        'Động từ **di chuyển** {行|い}きます, {来|き}ます, かえります ở mức này coi như **không** dùng ています để nói "đang trên đường". {日本|にほん}へ{来|き}**ています** nghĩa là "đã đến và đang ở Nhật". "Tôi đang tới" hãy nói **{今|いま}、{行|い}きます**.',
      ],
    },
    { t: 'rule', formula: 'V て います = đang V', vi: 'Phủ định ていません · quá khứ ていました.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{今|いま}、{食|た}べます~~ khi miệng đang nhai → **{今|いま}、{食|た}べています**.',
        '~~{食|た}べてあります~~ → **{食|た}べています**. Việc đang làm luôn là います.',
        '~~{何|なに}をしますか~~ khi hỏi "đang làm gì" → **{何|なに}をしていますか**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ V て います ② — Tình trạng, công việc, thói quen' },
    {
      t: 'p',
      text: 'Cùng một hình thức nhưng nghĩa rộng hơn "đang": việc đã xảy ra và **kết quả còn giữ tới giờ** (đã kết hôn, đã biết, đã có), hoặc việc **lặp lại đều** (làm ở công ty, học ở trường). Tiếng Việt không nói "đang" ở những câu này nên người Việt hay quên ています.',
    },
    {
      t: 'table',
      caption: 'Những từ hầu như luôn đi với ています',
      head: ['Câu', 'Nghĩa', 'Trợ từ'],
      rows: [
        ['ハノイ**に**すん**でいます**。', 'sống ở Hà Nội', 'に'],
        ['けっこんし**ています**。', 'đã có gia đình', 'người + と'],
        ['{車|くるま}を**もっています**。', 'có ô tô', 'を'],
        ['ランさんを**しっています**。', 'biết Lan', 'を'],
        ['びょういん**で**はたらい**ています**。', 'làm ở bệnh viện', 'で'],
        ['{大学|だいがく}**で**{日本語|にほんご}を**べんきょうしています**。', 'học tiếng Nhật ở đại học', 'で'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] に すんでいます',
          vi: 'Sống ở …',
          examples: [
            { en: 'どこにすんでいますか。——しんじゅくにすんでいます。', ro: 'Doko ni sunde imasu ka. — Shinjuku ni sunde imasu.', vi: 'Bạn sống ở đâu? — Tôi sống ở Shinjuku.' },
          ],
        },
        {
          formula: '[nơi] で はたらいています',
          vi: 'Làm việc ở …',
          examples: [
            { en: 'あにはぎんこうではたらいています。', ro: 'Ani wa ginkō de hataraite imasu.', vi: 'Anh tôi làm ở ngân hàng.' },
          ],
        },
        {
          formula: 'N を しっていますか',
          vi: 'Bạn có biết N không?',
          examples: [
            { en: 'このかんじをしっていますか。——はい、しっています。', ro: 'Kono kanji o shitte imasu ka. — Hai, shitte imasu.', vi: 'Bạn có biết chữ Hán này không? — Có, tôi biết.' },
            { en: 'すずきさんの{電話|でんわ}ばんごうをしっていますか。——いいえ、しりません。', ro: 'Suzuki-san no denwabangō o shitte imasu ka. — Iie, shirimasen.', vi: 'Bạn có biết số điện thoại ông Suzuki không? — Không, tôi không biết.' },
          ],
        },
        {
          formula: '{毎日|まいにち} ／ {毎週|まいしゅう} V て います',
          vi: '(Đều đặn) V',
          examples: [
            { en: '{毎週|まいしゅう}テニスをしています。', ro: 'Maishū tenisu o shite imasu.', vi: 'Tuần nào tôi cũng chơi quần vợt.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Biết và không biết',
      items: [
        'Biết → **しっています**. Không biết → **しりません**, không phải ~~しっていません~~. Đây là cặp lệch duy nhất, thuộc luôn.',
        '**しっています** (biết một thông tin, một người) khác **{分|わ}かります** (hiểu). Không hiểu bài: {分|わ}かりません. Không biết số điện thoại: しりません.',
        'Trả lời thầy cô hay khách bằng しりません dễ nghe thành cộc. Nói **すみません、{分|わ}かりません** thì mềm hơn.',
      ],
    },
    {
      t: 'note',
      title: 'Làm sao biết là "đang" hay "tình trạng"?',
      items: [
        'Nhìn **động từ**. Việc kéo dài, thấy được ({食|た}べます, {読|よ}みます, まちます) + ています = **đang**.',
        'Việc xảy ra trong chớp mắt (けっこんします, しります, もちます) + ています = **tình trạng sau đó**.',
        'Có {毎日|まいにち}, {毎週|まいしゅう} thì hiểu là **thói quen**.',
      ],
    },
    { t: 'rule', formula: 'すんでいます ・ はたらいています ・ けっこんしています ・ もっています ・ しっています', vi: 'Không biết = しりません.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~ハノイにすみます~~ khi nói nơi đang ở → **ハノイにすんでいます**.',
        '~~あねはけっこんします~~ khi chị đã có chồng → **けっこんしています**. けっこんします là **sẽ** cưới.',
        '~~しりますか~~ → **しっていますか**.',
        '~~びょういんにはたらいています~~ → nơi làm việc dùng **で**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ もう 〜ましたか — いいえ、まだ 〜て いません' },
    {
      t: 'p',
      text: 'Bài 7 bạn đáp ngắn **まだです**. Câu đầy đủ là **まだ + V ていません**: tới giờ vẫn ở tình trạng chưa làm. Người Việt hay nói まだ～ませんでした vì nghĩ "chưa" là quá khứ. Tiếng Nhật coi "chưa" là **tình trạng hiện tại**, nên dùng ています ở dạng phủ định.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'もう V ましたか',
          vi: 'Đã V chưa?',
          examples: [
            { en: 'もうひるごはんを{食|た}べましたか。', ro: 'Mō hirugohan o tabemashita ka.', vi: 'Bạn đã ăn trưa chưa?' },
            { en: '——はい、もう{食|た}べました。', ro: '— Hai, mō tabemashita.', vi: '— Rồi, tôi ăn rồi.' },
            { en: '——いいえ、まだ{食|た}べていません。', ro: '— Iie, mada tabete imasen.', vi: '— Chưa, tôi chưa ăn.' },
          ],
        },
        {
          formula: 'まだ V ていません',
          vi: 'Vẫn chưa V',
          examples: [
            { en: 'バスがまだ{来|き}ていません。', ro: 'Basu ga mada kite imasen.', vi: 'Xe buýt vẫn chưa tới.' },
            { en: 'この{本|ほん}はまだ{読|よ}んでいません。', ro: 'Kono hon wa mada yonde imasen.', vi: 'Quyển này tôi vẫn chưa đọc.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Ba câu dễ lẫn',
      head: ['Câu', 'Nghĩa'],
      rows: [
        ['まだ{食|た}べ**ていません**。', '**Chưa** ăn (lát nữa có thể ăn).'],
        ['{食|た}べ**ませんでした**。', '**Đã không** ăn (chuyện xong rồi).'],
        ['{食|た}べ**ません**。', '**Không** ăn (không định ăn, hoặc không bao giờ ăn).'],
      ],
    },
    { t: 'rule', formula: 'まだ V て いません', vi: '= chưa. Đáp ngắn: まだです.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~まだ{食|た}べませんでした~~ → **まだ{食|た}べていません**.',
        '~~まだ{食|た}べました~~ → まだ (chưa) đi với phủ định; đã rồi thì dùng **もう**.',
        '~~もう{食|た}べていません~~ khi muốn nói "chưa ăn" → **まだ**. もう～ていません nghĩa là "không còn … nữa".',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b14-np-ghep',
      title: 'Ghép câu — Bài 14',
      items: [
        { vi: 'Hãy đợi một chút.', chips: ['ちょっと', 'まって', 'ください。', 'まちます'], answer: ['ちょっと', 'まって', 'ください。'], ro: 'Chotto matte kudasai.' },
        { vi: 'Hãy rẽ phải ở đèn tín hiệu tiếp theo.', chips: ['つぎの', 'しんごうを', '{右|みぎ}へ', 'まがって', 'ください。', 'まがります'], answer: ['つぎの', 'しんごうを', '{右|みぎ}へ', 'まがって', 'ください。'], ro: 'Tsugi no shingō o migi e magatte kudasai.' },
        { vi: 'Bây giờ bạn đang làm gì?', chips: ['{今|いま}、', '{何|なに}を', 'して', 'いますか。', 'ありますか。'], answer: ['{今|いま}、', '{何|なに}を', 'して', 'いますか。'], ro: 'Ima, nani o shite imasu ka.' },
        { vi: 'Bố tôi đang đọc báo.', chips: ['{父|ちち}は', '{新聞|しんぶん}を', '{読|よ}んで', 'います。', '{読|よ}みて'], answer: ['{父|ちち}は', '{新聞|しんぶん}を', '{読|よ}んで', 'います。'], ro: 'Chichi wa shinbun o yonde imasu.' },
        { vi: 'Chị tôi sống ở Đà Nẵng.', chips: ['あねは', 'ダナン', 'に', 'すんでいます。', 'で'], answer: ['あねは', 'ダナン', 'に', 'すんでいます。'], ro: 'Ane wa Danan ni sunde imasu.' },
        { vi: 'Anh tôi làm việc ở ngân hàng.', chips: ['あには', 'ぎんこう', 'で', 'はたらいています。', 'に'], answer: ['あには', 'ぎんこう', 'で', 'はたらいています。'], ro: 'Ani wa ginkō de hataraite imasu.' },
        { vi: 'Tôi vẫn chưa ăn trưa.', chips: ['まだ', 'ひるごはんを', '{食|た}べて', 'いません。', 'いました。'], answer: ['まだ', 'ひるごはんを', '{食|た}べて', 'いません。'], alt: [['ひるごはんを', 'まだ', '{食|た}べて', 'いません。']], ro: 'Mada hirugohan o tabete imasen.' },
        { vi: 'Cô nói chậm giúp em được không ạ?', chips: ['すみませんが、', 'ゆっくり', '{話|はな}して', 'くださいませんか。', '{話|はな}します'], answer: ['すみませんが、', 'ゆっくり', '{話|はな}して', 'くださいませんか。'], ro: 'Sumimasenga, yukkuri hanashite kudasaimasen ka.' },
        { vi: 'Hãy viết tên vào đây.', chips: ['ここに', '{名前|なまえ}を', '{書|か}いて', 'ください。', '{書|か}きて'], answer: ['ここに', '{名前|なまえ}を', '{書|か}いて', 'ください。'], alt: [['{名前|なまえ}を', 'ここに', '{書|か}いて', 'ください。']], ro: 'Koko ni namae o kaite kudasai.' },
        { vi: 'Trời đang mưa.', chips: ['{雨|あめ}', 'が', 'ふって', 'います。', 'を'], answer: ['{雨|あめ}', 'が', 'ふって', 'います。'], ro: 'Ame ga futte imasu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b14-np-dien',
      title: 'Điền thể て hoặc từ còn thiếu (trong ngoặc là động từ gốc)',
      kind: 'fill',
      items: [
        { q: 'まどを ___ ください。（あけます）', answers: ['あけて', '開けて'], why: 'Nhóm II: あけます → あけて.' },
        { q: 'この{道|みち}をまっすぐ ___ ください。（{行|い}きます）', answers: ['行って', 'いって'], why: 'Ngoại lệ: {行|い}って.' },
        { q: 'ランさんは{今|いま}{本|ほん}を ___ います。（{読|よ}みます）', answers: ['読んで', 'よんで'], why: 'み → んで.' },
        { q: 'りょうしんはハノイ ___ すんでいます。', answers: ['に'], why: 'Nơi sinh sống → に.' },
        { q: 'あねはびょういん ___ はたらいています。', answers: ['で'], why: 'Nơi làm việc → で.' },
        { q: '「このうたをしっていますか。」「いいえ、___。」', answers: ['しりません', '知りません'], why: 'Không biết = しりません.' },
        { q: 'しゅくだいは ___ おわっていません。', answers: ['まだ'], why: 'Chưa → まだ + ていません.' },
        { q: '{電気|でんき}を ___ ください。（けします）', answers: ['けして', '消して'], why: 'し → して.' },
        { q: 'すみませんが、てつだってください ___。（lịch sự hơn）', answers: ['ませんか'], why: 'くださいませんか.' },
        { q: '{子|こ}どもがへやで ___ います。（ねます）', answers: ['ねて', '寝て'], why: 'Nhóm II: ねて.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Hãy uống nước":', options: ['{水|みず}を{飲|の}みてください。', '{水|みず}を{飲|の}んでください。', '{水|みず}を{飲|の}んてください。', '{水|みず}を飲いてください。'], correct: 1, why: 'み → んで, で có dấu nháy.' },
        { q: '"Hãy về nhà ngay":', options: ['すぐうちへかえてください。', 'すぐうちへかえんでください。', 'すぐうちへかえいてください。', 'すぐうちへかえってください。'], correct: 3, why: 'かえります nhóm I, り → って.' },
        { q: 'Nhờ cô giáo xem giúp bài viết, câu nào hợp nhất?', options: ['これを{見|み}てくださいませんか。', 'これを{見|み}て。', 'これを{見|み}ますか。', 'これを{見|み}たいですか。'], correct: 0, why: 'Với thầy cô → くださいませんか.' },
        { q: '「{今|いま}、{何|なに}をしていますか。」 Câu đáp đúng:', options: ['てがみを{書|か}きました。', 'てがみを{書|か}いてください。', 'てがみを{書|か}いています。', 'てがみがあります。'], correct: 2, why: 'Hỏi đang làm gì → đáp bằng ています.' },
        { q: '"Anh tôi đã có gia đình":', options: ['あにはけっこんしています。', 'あにはけっこんします。', 'あにはけっこんしたいです。', 'あにはけっこんしてください。'], correct: 0, why: 'Tình trạng hiện tại → けっこんしています. けっこんします là sẽ cưới.' },
        { q: '「もうえいがを{見|み}ましたか。」「いいえ、___。」', options: ['まだ{見|み}ませんでした', 'まだ{見|み}ていません', 'もう{見|み}ています', 'まだ{見|み}ました'], correct: 1, why: 'Chưa → まだ + ていません.' },
        { q: 'Thể て của **かります**:', options: ['かって', 'かりって', 'かりて', 'かんで'], correct: 2, why: 'かります là nhóm II đặc biệt → かりて. かって là {買|か}って (mua).' },
        { q: 'Câu nào **SAI**?', options: ['{東京|とうきょう}ではたらいています。', '{東京|とうきょう}にすんでいます。', '{東京|とうきょう}へ{行|い}ってください。', '{東京|とうきょう}ですんでいます。'], correct: 3, why: 'すんでいます đi với に.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b14-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 言・話・立・駅・道・電',
  goal: 'Đọc và viết 6 chữ dùng khi hỏi đường, nói chuyện, gọi điện; đọc trôi thể て của các động từ viết bằng chữ Hán.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '4 chữ mới của N5: **言, 立, {駅|えき}, {道|みち}**. Hai chữ **{話|はなし}, 電** trước đây chỉ cần nhận mặt, giờ tập **viết**.',
        '**言** là gốc của cả một họ chữ về lời nói: **{話|はなし}, 語, 読** đều có 言 ở bên trái.',
        'Phần luyện quan trọng nhất: thể て của động từ viết chữ Hán. {来|き}て đọc **き**て, {行|い}って đọc **い**って.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 14 (cả 6 chữ đều ✍ — nên viết được)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['言', 'NGÔN', 'ゲン・ゴン', 'い(う)・こと', 'nói', '{言|い}います · {言|い}って', '✍'],
        ['話', 'THOẠI', 'ワ', 'はな(す)・はなし', 'nói chuyện', '{話|はな}します · {電話|でんわ}', '✍'],
        ['立', 'LẬP', 'リツ', 'た(つ)', 'đứng', '{立|た}ちます · {立|た}って', '✍'],
        ['駅', 'DỊCH', 'エキ', '—', 'nhà ga', '{駅|えき} · {東京駅|とうきょうえき}', '✍'],
        ['道', 'ĐẠO', 'ドウ', 'みち', 'con đường', '{道|みち}', '✍'],
        ['電', 'ĐIỆN', 'デン', '—', 'điện', '{電車|でんしゃ} · {電話|でんわ} · {電気|でんき}', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**言**: cái miệng 口 ở dưới, bốn nét ngang phía trên là **lời** bay ra.',
        '**話**: 言 (lời) + 舌 (cái lưỡi). Dùng lưỡi để **nói chuyện**.',
        '**立**: một người dang chân **đứng** trên mặt đất.',
        '**駅**: bên trái là con ngựa 馬. Trạm đổi ngựa ngày xưa, nay là **nhà ga**.',
        '**道**: 首 (cái đầu) + ⻌ (đi). Đầu hướng về đâu thì **đường** ở đó.',
        '**電**: {雨|あめ} (mưa) ở trên, tia chớp ở dưới. Sét trong cơn mưa là **điện**.',
      ],
    },
    {
      t: 'note',
      title: 'Họ chữ 言 — bốn chữ một bộ',
      items: [
        '**言** nói · **{話|はなし}** nói chuyện · **語** tiếng, ngôn ngữ · **読** đọc. Thấy 言 bên trái thì đoán ngay: liên quan tới **lời nói, chữ nghĩa**.',
        'Đoán thêm hai chữ sẽ gặp ở N4: **計** (đếm, tính), **説** (giải thích).',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{行|い}って** và **{言|い}って** cùng đọc いって. Nhìn chữ Hán là biết ngay: 行 (đi), 言 (nói). Đây là lúc chữ Hán giúp ích thật sự.',
        '**{話|はなし}** ↔ **語** ↔ **読**: bên phải lần lượt là 舌, 吾, 売.',
        '**電** ↔ **{雨|あめ}** ↔ **雪**: 電 có đuôi móc cong ở dưới.',
        '**{道|みち}** đọc **みち** khi đứng một mình. ドウ dùng trong từ ghép như ほっかい**どう** (北海道).',
      ],
    },
    {
      t: 'table',
      caption: 'Thể て của động từ viết chữ Hán',
      head: ['Dạng ます', 'Thể て', 'Đọc'],
      rows: [
        ['行きます', '行って', '**い**って'],
        ['来ます', '来て', '**き**て'],
        ['言います', '言って', '**い**って'],
        ['立ちます', '立って', '**た**って'],
        ['会います', '会って', '**あ**って'],
        ['買います', '買って', '**か**って'],
        ['入ります', '入って', '**はい**って'],
        ['飲みます', '飲んで', '**の**んで'],
        ['読みます', '読んで', '**よ**んで'],
        ['休みます', '休んで', '**やす**んで'],
        ['書きます', '書いて', '**か**いて'],
        ['聞きます', '聞いて', '**き**いて'],
        ['話します', '話して', '**はな**して'],
        ['出します', '出して', '**だ**して'],
        ['出ます', '出て', '**で**て'],
        ['食べます', '食べて', '**た**べて'],
        ['見ます', '見て', '**み**て'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b14-kj-doc',
      title: 'Đọc to — đường, ga, nói năng',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 来て (きて), 入って (はいって), 出て (でて) khác 出して (だして).',
      items: [
        { text: '{駅|えき}はどこですか。', ro: 'Eki wa doko desu ka.', vi: 'Ga ở đâu?' },
        { text: 'この{道|みち}を{行|い}ってください。', ro: 'Kono michi o itte kudasai.', vi: 'Hãy đi đường này.' },
        { text: 'もういちど{言|い}ってください。', ro: 'Mō ichido itte kudasai.', vi: 'Hãy nói lại một lần nữa.' },
        { text: 'みなさん、{立|た}ってください。', ro: 'Minasan, tatte kudasai.', vi: 'Các em đứng dậy.' },
        { text: '{電車|でんしゃ}が{来|き}ていません。', ro: 'Densha ga kite imasen.', vi: 'Tàu điện chưa tới.' },
        { text: '{電話|でんわ}で{話|はな}しています。', ro: 'Denwa de hanashite imasu.', vi: '(Tôi) đang nói chuyện điện thoại.' },
        { text: 'どうぞ、{入|はい}ってください。', ro: 'Dōzo, haitte kudasai.', vi: 'Mời vào.' },
        { text: '{水|みず}を{飲|の}んでください。', ro: 'Mizu o nonde kudasai.', vi: 'Hãy uống nước.' },
        { text: '{新聞|しんぶん}を{読|よ}んでいます。', ro: 'Shinbun o yonde imasu.', vi: '(Tôi) đang đọc báo.' },
        { text: '{名前|なまえ}を{書|か}いてください。', ro: 'Namae o kaite kudasai.', vi: 'Hãy viết tên.' },
        { text: '{駅|えき}を{出|で}て、{右|みぎ}です。', ro: 'Eki o dete, migi desu.', vi: 'Ra khỏi ga là bên phải.' },
        { text: 'しゅくだいを{出|だ}してください。', ro: 'Shukudai o dashite kudasai.', vi: 'Hãy nộp bài tập.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**駅**', options: ['みせ', 'えき', 'みち', 'まち'], correct: 1, why: '駅 = えき (nhà ga).' },
        { q: '**道**', options: ['まち', 'えき', 'みち', 'くび'], correct: 2, why: '道 = みち (con đường). まち là thành phố.' },
        { q: '**言って** ください', options: ['いって', 'はなして', 'きいて', 'よんで'], correct: 0, why: '言います → 言って (いって).' },
        { q: '**立って** ください', options: ['まって', 'すわって', 'りって', 'たって'], correct: 3, why: '立ちます → 立って (たって).' },
        { q: '**来て** ください', options: ['くて', 'きて', 'らいて', 'いて'], correct: 1, why: '来ます → 来て (きて).' },
        { q: '**入って** ください', options: ['はいって', 'いって', 'いりて', 'でて'], correct: 0, why: '入ります (はいります) → はいって.' },
        { q: '**電話**', options: ['でんしゃ', 'でんき', 'てんき', 'でんわ'], correct: 3, why: '電話 = でんわ. でんしゃ là 電車, でんき là 電気.' },
        { q: 'Chữ nào là "**đọc**"?', options: ['話', '語', '読', '言'], correct: 2, why: '読みます (đọc): 言 + 売. 話 là nói chuyện, 語 là tiếng.' },
      ],
    },
    {
      t: 'write',
      id: 'b14-kj-viet',
      title: 'Tập viết chữ Hán Bài 14',
      note: 'Viết 6 chữ: 言・話・立・駅・道・電. Chú ý 言 viết từ trên xuống, 口 sau cùng; 道 viết 首 trước, bộ ⻌ sau cùng; 駅 bên trái là 馬 với bốn chấm ở dưới; 電 viết 雨 phía trên dẹt lại.',
      chars: ['言', '話', '立', '駅', '道', '電'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b14-nghe',
  kind: 'listening',
  title: 'Nghe: phải làm gì, đang làm gì, đã xong chưa?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: việc được nhờ làm, đường đi tới nơi, ai đang làm gì, việc nào chưa xong.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        '**～てください** là việc **người nghe phải làm**. Dạng 課題理解 gần như luôn hỏi đúng chỗ này.',
        'Nghe chỉ đường: cầm bút vẽ. **まっすぐ** kẻ thẳng, **{右|みぎ}／{左|ひだり}へまがって** bẻ góc.',
        '**もう～ました** (xong rồi) ↔ **まだ～ていません** (chưa): việc nào còn まだ là việc còn phải làm.',
      ],
    },
    {
      t: 'listen',
      id: 'b14-nghe-1',
      title: 'Bài nghe 1 — Bưu điện ở đâu? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Mike phải đi **thế nào**?". Vẽ đường ra giấy trong lúc nghe. Từ mới: **ふたつめ** = thứ hai.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、ゆうびんきょくはどこですか。', ro: 'Sumimasen, yūbinkyoku wa doko desu ka.', vi: 'Xin lỗi, bưu điện ở đâu ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'この{道|みち}をまっすぐ{行|い}ってください。ふたつめのしんごうを{左|ひだり}へまがってください。', ro: 'Kono michi o massugu itte kudasai. Futatsume no shingō o hidari e magatte kudasai.', vi: 'Cháu đi thẳng đường này. Tới đèn tín hiệu thứ hai thì rẽ trái.' },
        { who: 'マイク', voice: 'ja-nam', text: 'ふたつめのしんごうを{左|ひだり}ですね。', ro: 'Futatsume no shingō o hidari desu ne.', vi: 'Rẽ trái ở đèn thứ hai ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'はい。ぎんこうがあります。ゆうびんきょくはぎんこうのとなりです。', ro: 'Hai. Ginkō ga arimasu. Yūbinkyoku wa ginkō no tonari desu.', vi: 'Ừ. Ở đó có ngân hàng. Bưu điện ở cạnh ngân hàng.' },
        { who: 'マイク', voice: 'ja-nam', text: 'ここからどのくらいかかりますか。', ro: 'Koko kara dono kurai kakarimasu ka.', vi: 'Từ đây mất bao lâu ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'あるいて{10分|じゅっぷん}ぐらいです。{5時|ごじ}までですから、いそいでください。', ro: 'Aruite juppun gurai desu. Goji made desu kara, isoide kudasai.', vi: 'Đi bộ khoảng 10 phút. Bưu điện chỉ mở tới 5 giờ nên cháu nhanh lên.' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。ありがとうございました。', ro: 'Hai. Arigatō gozaimashita.', vi: 'Vâng. Cháu cảm ơn bác ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mike phải rẽ ở đâu, hướng nào?', options: ['Đèn thứ nhất, rẽ trái', 'Đèn thứ hai, rẽ trái', 'Đèn thứ hai, rẽ phải', 'Góc có ngân hàng, rẽ phải'], correct: 1, why: 'ふたつめのしんごうを{左|ひだり}へまがってください. ふたつめ = thứ hai.' },
        { q: 'Bưu điện ở đâu?', options: ['Trước ngân hàng', 'Trong ngân hàng', 'Cạnh ngân hàng', 'Sau ga'], correct: 2, why: 'ゆうびんきょくはぎんこうのとなりです.' },
        { q: 'Vì sao Mike phải đi nhanh?', options: ['Vì trời sắp mưa', 'Vì bưu điện rất xa', 'Vì ngân hàng sắp đóng cửa', 'Vì bưu điện sắp đóng cửa'], correct: 3, why: '{5時|ごじ}までですから、いそいでください. Đi bộ chỉ khoảng 10 phút, không xa.' },
      ],
    },
    {
      t: 'listen',
      id: 'b14-nghe-2',
      title: 'Bài nghe 2 — Ai đang làm gì? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Ở bữa tiệc, **ai đang làm gì**?". Ghi tên từng người và một việc.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'もしもし、たなかさん。もうみんな{来|き}ていますよ。', ro: 'Moshimoshi, Tanaka-san. Mō minna kite imasu yo.', vi: 'A lô, Tanaka à. Mọi người tới cả rồi đấy.' },
        { who: 'たなか', voice: 'ja-nam', text: 'すみません。{今|いま}、{駅|えき}にいます。みんな{何|なに}をしていますか。', ro: 'Sumimasen. Ima, eki ni imasu. Minna nani o shite imasu ka.', vi: 'Xin lỗi. Mình đang ở ga. Mọi người đang làm gì?' },
        { who: 'キム', voice: 'ja-nu', text: 'ランさんはりょうりをつくっています。マイクさんはうたをうたっています。', ro: 'Ran-san wa ryōri o tsukutte imasu. Maiku-san wa uta o utatte imasu.', vi: 'Lan đang nấu ăn. Mike đang hát.' },
        { who: 'たなか', voice: 'ja-nam', text: 'キムさんは？', ro: 'Kimu-san wa?', vi: 'Còn Kim?' },
        { who: 'キム', voice: 'ja-nu', text: 'わたしはランさんをてつだっています。', ro: 'Watashi wa Ran-san o tetsudatte imasu.', vi: 'Mình đang giúp Lan.' },
        { who: 'たなか', voice: 'ja-nam', text: '{飲|の}みものはありますか。', ro: 'Nomimono wa arimasu ka.', vi: 'Có đồ uống chưa?' },
        { who: 'キム', voice: 'ja-nu', text: 'まだ{買|か}っていません。コンビニでジュースを{買|か}ってください。', ro: 'Mada katte imasen. Konbini de jūsu o katte kudasai.', vi: 'Chưa mua. Bạn mua nước quả ở cửa hàng tiện lợi nhé.' },
        { who: 'たなか', voice: 'ja-nam', text: '{分|わ}かりました。すぐ{行|い}きます。', ro: 'Wakarimashita. Sugu ikimasu.', vi: 'Ừ. Mình tới ngay.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Kim đang làm gì?', options: ['Hát với Mike', 'Mua đồ uống', 'Đợi ở ga', 'Giúp Lan nấu ăn'], correct: 3, why: 'わたしはランさんをてつだっています, mà Lan đang nấu ăn.' },
        { q: 'Ai đang hát?', options: ['Lan', 'Mike', 'Kim', 'Tanaka'], correct: 1, why: 'マイクさんはうたをうたっています. うたをうたっています = đang hát.' },
        { q: 'Tanaka phải làm gì trước khi tới?', options: ['Nấu ăn', 'Đón Mike ở ga', 'Mua nước quả', 'Gọi điện cho Lan'], correct: 2, why: 'コンビニでジュースを{買|か}ってください.' },
      ],
    },
    {
      t: 'listen',
      id: 'b14-nghe-3',
      title: 'Bài nghe 3 — Đã chuẩn bị xong chưa? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Trước chuyến đi, việc nào **chưa** xong?". Lập hai cột: もう và まだ.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ランさん、あしたのりょこう、だいじょうぶですか。', ro: 'Ran-san, ashita no ryokō, daijōbu desu ka.', vi: 'Lan này, chuyến đi ngày mai ổn chứ?' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。きっぷはもう{買|か}いました。', ro: 'Hai. Kippu wa mō kaimashita.', vi: 'Dạ. Vé em mua rồi ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ホテルは？', ro: 'Hoteru wa?', vi: 'Khách sạn thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: 'ホテルにももう{電話|でんわ}しました。でも、にもつがまだおわっていません。', ro: 'Hoteru ni mo mō denwashimashita. Demo, nimotsu ga mada owatte imasen.', vi: 'Khách sạn em cũng gọi rồi. Nhưng hành lý thì chưa xong ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{京都|きょうと}は{今|いま}、さむいですよ。コートをもって{行|い}ってください。', ro: 'Kyōto wa ima, samui desu yo. Kōto o motte itte kudasai.', vi: 'Kyoto bây giờ lạnh đấy. Em mang áo khoác đi nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。{先生|せんせい}、{京都|きょうと}のちずをもっていますか。', ro: 'Hai. Sensei, Kyōto no chizu o motte imasu ka.', vi: 'Vâng. Cô có bản đồ Kyoto không ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ええ。あとで{見|み}せます。', ro: 'Ē. Atode misemasu.', vi: 'Có. Lát nữa cô cho xem.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Việc gì **chưa** xong?', options: ['Mua vé', 'Gọi cho khách sạn', 'Mua áo khoác', 'Xếp hành lý'], correct: 3, why: 'にもつがまだおわっていません. Vé và khách sạn đều もう～ました.' },
        { q: 'Cô Yamada bảo Lan mang gì?', options: ['Ô', 'Bản đồ', 'Áo khoác', 'Từ điển'], correct: 2, why: 'コートをもって{行|い}ってください. Bản đồ là thứ Lan hỏi cô.' },
        { q: 'Lát nữa cô Yamada làm gì?', options: ['Cho Lan xem bản đồ', 'Gọi cho khách sạn', 'Đi Kyoto với Lan', 'Mua vé cho Lan'], correct: 0, why: 'あとで{見|み}せます = lát nữa cho xem.' },
      ],
    },
    {
      t: 'listen',
      id: 'b14-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: cô giáo nói nhanh quá, bạn không nghe kịp. **Tình huống B**: bạn muốn nhờ người lạ chụp ảnh giúp.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'すみません、ゆっくり{話|はな}してくださいませんか。', ro: 'Sumimasen, yukkuri hanashite kudasaimasen ka.', vi: 'Xin lỗi, cô nói chậm giúp em được không ạ?' },
        { who: 'A-2', voice: 'ja-nu', text: 'すみません、ゆっくり{話|はな}します。', ro: 'Sumimasen, yukkuri hanashimasu.', vi: 'Xin lỗi, em sẽ nói chậm.' },
        { who: 'A-3', voice: 'ja-nu', text: 'ゆっくり{休|やす}んでください。', ro: 'Yukkuri yasunde kudasai.', vi: 'Hãy nghỉ ngơi thong thả.' },
        { who: 'B-1', voice: 'ja-nam', text: 'しゃしんを{見|み}てください。', ro: 'Shashin o mite kudasai.', vi: 'Hãy xem ảnh.' },
        { who: 'B-2', voice: 'ja-nam', text: 'しゃしんをとっています。', ro: 'Shashin o totte imasu.', vi: 'Tôi đang chụp ảnh.' },
        { who: 'B-3', voice: 'ja-nam', text: 'すみませんが、しゃしんをとってくださいませんか。', ro: 'Sumimasenga, shashin o totte kudasaimasen ka.', vi: 'Xin lỗi, anh chụp ảnh giúp tôi được không ạ?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (nghe không kịp) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Nhờ người khác nói chậm → {話|はな}してくださいませんか. Câu 2 là mình hứa sẽ nói chậm.' },
        { q: 'Tình huống B (nhờ người lạ chụp ảnh) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Nhờ → とってくださいませんか. とっています là "đang chụp".' },
      ],
    },
    {
      t: 'listen',
      id: 'b14-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'すみません、ちょっとてつだってください。', ro: 'Sumimasen, chotto tetsudatte kudasai.', vi: 'Xin lỗi, giúp tôi một tay.' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'もうしゅくだいを{出|だ}しましたか。', ro: 'Mō shukudai o dashimashita ka.', vi: 'Bạn đã nộp bài tập chưa?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'どこにすんでいますか。', ro: 'Doko ni sunde imasu ka.', vi: 'Bạn sống ở đâu?' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'キムさんの{電話|でんわ}ばんごうをしっていますか。', ro: 'Kimu-san no denwabangō o shitte imasu ka.', vi: 'Bạn có biết số điện thoại của Kim không?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: すみません、ちょっとてつだってください。', options: ['はい、てつだいました。', 'はい、いいですよ。', 'いいえ、てつだってください。'], correct: 1, why: 'Nhận lời giúp → いいですよ.' },
        { q: 'Câu 2: もうしゅくだいを{出|だ}しましたか。', options: ['いいえ、もう{出|だ}しました。', 'はい、{出|だ}してください。', 'いいえ、まだ{出|だ}していません。'], correct: 2, why: 'Chưa → まだ + ていません.' },
        { q: 'Câu 3: どこにすんでいますか。', options: ['{駅|えき}のちかくです。', 'かぞくとです。', 'ぎんこうではたらいています。'], correct: 0, why: 'Hỏi nơi ở → nêu nơi chốn. はたらいています nói về nơi làm việc.' },
        { q: 'Câu 4: キムさんの{電話|でんわ}ばんごうをしっていますか。', options: ['いいえ、しってください。', 'いいえ、しりません。', 'はい、{電話|でんわ}しています。'], correct: 1, why: 'Không biết → しりません.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b14-noi',
  kind: 'speaking',
  title: 'Nói: nhờ vả, chỉ đường, kể mình đang sống và làm việc ở đâu',
  goal: 'Đọc trôi 12 câu mẫu có thể て, rồi tự nhờ người khác, chỉ đường từ ga về nhà, kể gia đình đang ở đâu làm gì.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: âm ngắt trong **まって, とって, {行|い}って**; âm **んで** trong {飲|の}んで, {読|よ}んで.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": nơi ở, gia đình, việc học.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b14-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 14',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Chữ っ là một nhịp im lặng: ma-(nghỉ)-te. Thiếu nhịp đó, まって nghe thành từ khác.',
      items: [
        { text: 'ちょっとまってください。', ipa: 'chotto matte kudasai', vi: 'Xin chờ một chút.' },
        { text: 'もういちど{言|い}ってください。', ipa: 'mō ichido itte kudasai', vi: 'Hãy nói lại một lần nữa.' },
        { text: 'ゆっくり{話|はな}してください。', ipa: 'yukkuri hanashite kudasai', vi: 'Hãy nói chậm.' },
        { text: 'まっすぐ{行|い}ってください。', ipa: 'massugu itte kudasai', vi: 'Hãy đi thẳng.' },
        { text: '{今|いま}、{何|なに}をしていますか。', ipa: 'ima, nani o shite imasu ka', vi: 'Bây giờ bạn đang làm gì?' },
        { text: '{本|ほん}を{読|よ}んでいます。', ipa: 'hon o yonde imasu', vi: 'Tôi đang đọc sách.' },
        { text: 'ハノイにすんでいます。', ipa: 'hanoi ni sunde imasu', vi: 'Tôi sống ở Hà Nội.' },
        { text: 'まだ{食|た}べていません。', ipa: 'mada tabete imasen', vi: 'Tôi vẫn chưa ăn.' },
        { text: 'この{道|みち}をしっていますか。', ipa: 'kono michi o shitte imasu ka', vi: 'Bạn có biết đường này không?' },
        { text: 'つぎのかどを{右|みぎ}へまがってください。', ipa: 'tsugi no kado o migi e magatte kudasai', vi: 'Hãy rẽ phải ở góc tiếp theo.' },
        { text: 'あねはびょういんではたらいています。', ipa: 'ane wa byōin de hataraite imasu', vi: 'Chị tôi làm việc ở bệnh viện.' },
        { text: 'すみませんが、しゃしんをとってくださいませんか。', ipa: 'sumimasenga, shashin o totte kudasaimasen ka', vi: 'Xin lỗi, anh chụp ảnh giúp tôi được không ạ?' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**まって** (đợi): thiếu nhịp nghỉ thành ~~mate~~. Tập: ma-(nghỉ)-te.',
        '**{行|い}って** (có nghỉ) ↔ **いて** (không nghỉ): {書|か}いて là ka-i-te, không có nhịp nghỉ.',
        '**{飲|の}んで, {読|よ}んで**: ん là **một nhịp riêng**, no-n-de. Đừng đọc gọn thành "nôn-đê" hai nhịp.',
        '**しています**: âm i ở し và cuối ます gần như không thành tiếng: shte-i-mas. Nghe mẫu rồi bắt chước.',
        '**くださいませんか**: lên giọng nhẹ ở か. Đọc ngang nghe như ra lệnh.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về cuộc sống hiện tại',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{今|いま}、どこにすんでいますか。', ro: 'Ima, doko ni sunde imasu ka.', vi: 'Hiện nay bạn sống ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{東京|とうきょう}にすんでいます。{学校|がっこう}のちかくです。', ro: 'Tōkyō ni sunde imasu. Gakkō no chikaku desu.', vi: 'Em sống ở Tokyo ạ. Gần trường.' },
        { who: 'Giám khảo', role: 'examiner', text: '{何|なに}をしていますか。', ro: 'Nani o shite imasu ka.', vi: 'Bạn đang làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{日本語学校|にほんごがっこう}でべんきょうしています。コンビニでアルバイトもしています。', ro: 'Nihongogakkō de benkyōshite imasu. Konbini de arubaito mo shite imasu.', vi: 'Em đang học ở trường tiếng Nhật. Em cũng làm thêm ở cửa hàng tiện lợi.' },
        { who: 'Giám khảo', role: 'examiner', text: 'ごかぞくはどこにすんでいますか。', ro: 'Gokazoku wa doko ni sunde imasu ka.', vi: 'Gia đình bạn sống ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: 'すみません、もういちどおねがいします。', ro: 'Sumimasen, mō ichido onegaishimasu.', vi: 'Xin lỗi, thầy cô nhắc lại giúp em ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'ごかぞくはどこにすんでいますか。', ro: 'Gokazoku wa doko ni sunde imasu ka.', vi: 'Gia đình bạn sống ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: 'ハノイにすんでいます。{父|ちち}は{会社|かいしゃ}ではたらいています。', ro: 'Hanoi ni sunde imasu. Chichi wa kaisha de hataraite imasu.', vi: 'Sống ở Hà Nội ạ. Bố em làm ở công ty.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **{何|なに}をしていますか** mà không có {今|いま} thì thường là hỏi **công việc, việc học**, không phải hỏi tay đang làm gì.',
        'Khung ba câu giới thiệu cuộc sống: **[nơi]にすんでいます。[nơi]で[việc]しています。[người]は…はたらいています。**',
        'Không nghe kịp thì đừng im lặng: **すみません、もういちどおねがいします**. Giám khảo không trừ điểm câu này.',
        'Chỉ đường thì mỗi câu một bước: まっすぐ{行|い}ってください。/ …をまがってください。/ …のとなりです。',
      ],
    },
    {
      t: 'speak',
      id: 'b14-noi-ghi-am',
      part: '1',
      questions: [
        'いま、どこに すんで いますか。',
        'いま、なにを して いますか。',
        'ごかぞくは どこで はたらいて いますか。',
        'えき から あなたの うち まで、みちを おしえて ください。',
        'もう ばんごはんを たべましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b14-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 14 — dịch, chia thể て, ghép câu, đọc hiểu',
  goal: 'Tự viết câu nhờ vả, câu "đang", câu tình trạng và câu "chưa"; đọc hiểu một bức thư kể về khu nhà trọ.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: chia thể て, に hay で, đang hay chưa, biết hay không biết.',
        '**Ghép câu** 6 câu và **đọc hiểu** bức thư Lan viết cho bạn ở Việt Nam.',
      ],
    },
    {
      t: 'quiz',
      id: 'b14-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'V て ください · V て くださいませんか · V て います · まだ V て いません · [nơi] に すんでいます · [nơi] で はたらいています',
      items: [
        { q: 'Xin chờ một chút.', answers: ans('ちょっとまってください。'), hint: 'ちょっと, まちます', why: 'まちます → まって.' },
        { q: 'Hãy nói lại một lần nữa.', answers: ans('もういちど{言|い}ってください。', 'もう{一|いち}ど{言|い}ってください。'), hint: 'もういちど, 言います' },
        { q: 'Hãy rẽ phải ở đèn tín hiệu tiếp theo.', answers: ans('つぎのしんごうを{右|みぎ}へまがってください。', 'つぎのしんごうを{右|みぎ}にまがってください。', 'つぎのしんごうで{右|みぎ}にまがってください。', 'つぎのしんごうで{右|みぎ}へまがってください。'), hint: 'つぎ, しんごう, 右, まがります' },
        { q: 'Bây giờ bạn đang làm gì?', answers: ans('{今|いま}、{何|なに}をしていますか。', '{今|いま}は{何|なに}をしていますか。'), hint: '今, 何, します' },
        { q: 'Bố tôi đang đọc báo.', answers: ans('{父|ちち}は{新聞|しんぶん}を{読|よ}んでいます。', '{父|ちち}は{今|いま}{新聞|しんぶん}を{読|よ}んでいます。'), hint: '父, 新聞, 読みます' },
        { q: 'Tôi sống ở Tokyo.', answers: ans('{東京|とうきょう}にすんでいます。', 'わたしは{東京|とうきょう}にすんでいます。'), hint: '東京, すみます', why: 'Nơi ở đi với に.' },
        { q: 'Anh tôi làm việc ở ngân hàng.', answers: ans('あにはぎんこうではたらいています。'), hint: 'あに, ぎんこう, はたらきます', why: 'Nơi làm việc đi với で.' },
        { q: 'Tôi vẫn chưa làm bài tập.', answers: ans('まだしゅくだいをしていません。', 'しゅくだいをまだしていません。', 'しゅくだいはまだしていません。', 'わたしはまだしゅくだいをしていません。'), hint: 'まだ, しゅくだい, します', why: 'Chưa → まだ + ていません.' },
        { q: 'Bạn có biết bài hát này không?', answers: ans('このうたをしっていますか。'), hint: 'この, うた, しっています' },
        { q: 'Không, tôi không biết.', answers: ans('いいえ、しりません。'), hint: 'いいえ', why: 'Không nói しっていません.' },
        { q: 'Trời đang mưa.', answers: ans('{雨|あめ}がふっています。', '{今|いま}、{雨|あめ}がふっています。'), hint: '雨, ふります' },
        { q: 'Xin lỗi, anh chụp ảnh giúp tôi được không ạ?', answers: ans('すみませんが、しゃしんをとってくださいませんか。', 'すみません、しゃしんをとってくださいませんか。', 'すみませんがしゃしんをとってくださいませんか。'), hint: 'すみませんが, しゃしん, とります' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'あついですから、まどを ___ ください。', options: ['あけって', 'あきて', 'あげて', 'あけて'], correct: 3, why: 'あけます nhóm II → あけて. あげて là "cho".' },
        { q: 'このかんじの{読|よ}みかたを ___ ください。', options: ['おしえて', 'おしえって', 'おしいて', 'おしえんで'], correct: 0, why: 'おしえます nhóm II → おしえて. {読|よ}みかた = cách đọc.' },
        { q: '{友|とも}だちと{電話|でんわ}で ___ います。', options: ['{話|はなし}って', '{話|はなし}んで', '{話|はな}して', '{話|はなし}いて'], correct: 2, why: '{話|はな}します: し → して.' },
        { q: 'あねはダナン ___ すんでいます。', options: ['で', 'に', 'を', 'へ'], correct: 1, why: 'すんでいます đi với に.' },
        { q: '{父|ちち}は{大|おお}きい{会社|かいしゃ} ___ はたらいています。', options: ['に', 'を', 'で', 'が'], correct: 2, why: 'Nơi làm việc → で.' },
        { q: '「マイクさんはどこですか。」「あそこでコーヒーを ___。」', options: ['{飲|の}んでいます', '{飲|の}みませんでした', '{飲|の}んでください', '{飲|の}みたかったです'], correct: 0, why: 'Đang ở kia uống cà phê → {飲|の}んでいます.' },
        { q: 'じゅぎょうはまだ ___。', options: ['おわりました', 'おわっていません', 'おわりませんでした', 'おわっています'], correct: 1, why: 'まだ + ていません = vẫn chưa xong.' },
        { q: '「すずきさんをしっていますか。」「はい、___。」', options: ['しります', 'しりません', 'しってください', 'しっています'], correct: 3, why: 'Biết → しっています. しりません là không biết.' },
        { q: 'ゆきが ___ います。ゆっくりあるいてください。', options: ['ふって', 'ふりて', 'ふんで', 'ふいて'], correct: 0, why: 'ふります nhóm I: り → って.' },
        { q: 'つぎのかど ___ {左|ひだり}へまがってください。', options: ['が', 'と', 'を', 'は'], correct: 2, why: 'Chỗ rẽ đi với を (hoặc で).' },
        { q: '{先生|せんせい}、すみませんが、ちょっと ___。', options: ['まちますか', 'まってくださいませんか', 'まっています', 'まちましょう'], correct: 1, why: 'Nhờ thầy cô → ～てくださいませんか.' },
        { q: 'Thể て của **{行|い}きます** và **{聞|き}きます** lần lượt là:', options: ['行いて・{聞|き}いて', '{行|い}って・聞って', '行いて・聞って', '{行|い}って・{聞|き}いて'], correct: 3, why: 'き → いて ({聞|き}いて), riêng {行|い}きます → {行|い}って.' },
      ],
    },
    {
      t: 'build',
      id: 'b14-bt-ghep',
      title: 'Ghép câu — nhờ vả, đang, chưa',
      items: [
        { vi: 'Hãy cho tôi xem bản đồ.', chips: ['ちず', 'を', '{見|み}せて', 'ください。', '{見|み}て'], answer: ['ちず', 'を', '{見|み}せて', 'ください。'], ro: 'Chizu o misete kudasai.' },
        { vi: 'Vì lạnh nên hãy đóng cửa sổ.', chips: ['さむいです', 'から、', 'まどを', 'しめて', 'ください。', 'あけて'], answer: ['さむいです', 'から、', 'まどを', 'しめて', 'ください。'], ro: 'Samui desu kara, mado o shimete kudasai.' },
        { vi: 'Lan đang nấu ăn.', chips: ['ランさんは', 'りょうりを', 'つくって', 'います。', 'つくりて'], answer: ['ランさんは', 'りょうりを', 'つくって', 'います。'], ro: 'Ran-san wa ryōri o tsukutte imasu.' },
        { vi: 'Anh tôi có hai chiếc ô tô.', chips: ['あには', '{車|くるま}を', '{二|に}だい', 'もっています。', 'もってください。'], answer: ['あには', '{車|くるま}を', '{二|に}だい', 'もっています。'], ro: 'Ani wa kuruma o nidai motte imasu.' },
        { vi: 'Xe buýt vẫn chưa tới.', chips: ['バスが', 'まだ', '{来|き}て', 'いません。', 'もう'], answer: ['バスが', 'まだ', '{来|き}て', 'いません。'], alt: [['まだ', 'バスが', '{来|き}て', 'いません。']], ro: 'Basu ga mada kite imasen.' },
        { vi: 'Ngày mai hãy mang từ điển tới.', chips: ['あした', 'じしょを', 'もって{来|き}て', 'ください。', 'もって{行|い}って'], answer: ['あした', 'じしょを', 'もって{来|き}て', 'ください。'], alt: [['じしょを', 'あした', 'もって{来|き}て', 'ください。']], ro: 'Ashita jisho o motte kite kudasai.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — ランさんのてがみ (Thư của Lan)',
      intro: 'Lan viết thư cho một người bạn đang học tiếng Nhật ở Việt Nam. Đọc rồi trả lời câu hỏi. Từ mới: **ホアさん** = bạn Hoa · **まいばん** = mỗi tối.',
      paras: [
        { label: '1', text: 'ホアさん、お{元気|げんき}ですか。わたしは{元気|げんき}です。{今|いま}、{東京|とうきょう}の{小|ちい}さいまちにすんでいます。{駅|えき}からあるいて{10分|じゅっぷん}です。' },
        { label: '2', text: '{今日|きょう}は{雨|あめ}がふっていますから、うちにいます。となりのへやでキムさんがギターをひいています。とても{上手|じょうず}です。マイクさんはまだねています。もう{11時|じゅういちじ}ですが、まだおきていません。' },
        { label: '3', text: 'わたしは{毎日|まいにち}{学校|がっこう}でべんきょうしています。まいばんかんじを{五|いつ}つおぼえています。まだ{新聞|しんぶん}は{読|よ}んでいませんが、{来年|らいねん}は{読|よ}みたいです。どようびはコンビニではたらいています。てんちょうはとてもしんせつです。' },
        { label: '4', text: 'なつ{休|やす}みに{日本|にほん}へあそびに{来|き}てください。{駅|えき}を{出|で}て、まっすぐ{来|き}てください。はしの{前|まえ}のかどを{左|ひだり}へまがってください。{白|しろ}いたてものがわたしのりょうです。まっています。ラン' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Hoa ơi, bạn khoẻ không? Mình khoẻ. Bây giờ mình sống ở một khu phố nhỏ của Tokyo. Từ ga đi bộ mất 10 phút.',
        '**2**: Hôm nay trời đang mưa nên mình ở nhà. Ở phòng bên cạnh Kim đang chơi ghi ta. Kim chơi rất giỏi. Mike vẫn đang ngủ. Đã 11 giờ rồi mà chưa dậy.',
        '**3**: Ngày nào mình cũng học ở trường. Mỗi tối mình học thuộc năm chữ Hán. Mình vẫn chưa đọc báo (tiếng Nhật), nhưng năm sau muốn đọc. Thứ Bảy mình làm ở cửa hàng tiện lợi. Anh cửa hàng trưởng rất tốt bụng.',
        '**4**: Nghỉ hè bạn sang Nhật chơi nhé. Ra khỏi ga, bạn đi thẳng. Tới góc trước cây cầu thì rẽ trái. Toà nhà trắng là ký túc xá của mình. Mình đợi bạn. Lan',
        'Từ mới: **ギターをひきます** = chơi đàn ghi ta · **{駅|えき}を{出|で}て、** = ra khỏi ga rồi… (nối bằng て, Bài 16).',
      ],
    },
    {
      t: 'mcq',
      id: 'b14-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Vì sao hôm nay Lan ở nhà?', options: ['Vì trời đang mưa', 'Vì bị ốm', 'Vì phải đi làm thêm', 'Vì đang đợi Hoa'], correct: 0, why: '{雨|あめ}がふっていますから、うちにいます.' },
        { q: '11 giờ, Mike đang làm gì?', options: ['Chơi ghi ta', 'Ngủ', 'Học chữ Hán', 'Đi làm'], correct: 1, why: 'マイクさんはまだねています. Người chơi ghi ta là Kim.' },
        { q: 'Lan đã đọc được báo tiếng Nhật chưa?', options: ['Rồi, đọc mỗi tối', 'Rồi, đọc ở trường', 'Chưa, năm sau muốn đọc', 'Chưa, và không muốn đọc'], correct: 2, why: 'まだ{新聞|しんぶん}は{読|よ}んでいませんが、{来年|らいねん}は{読|よ}みたいです.' },
        { q: 'Từ ga tới ký túc xá đi thế nào?', options: ['Đi thẳng, qua cây cầu rồi rẽ phải', 'Rẽ trái ngay khi ra khỏi ga', 'Đi xe buýt 10 phút rồi rẽ trái', 'Đi thẳng, rẽ trái ở góc trước cầu'], correct: 3, why: 'まっすぐ{来|き}てください。はしの{前|まえ}のかどを{左|ひだり}へまがってください.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Lan làm thêm ngày nào cũng có', 'Hoa đang sống ở Tokyo', 'Ký túc xá của Lan là toà nhà trắng', 'Kim chơi ghi ta không giỏi'], correct: 2, why: '{白|しろ}いたてものがわたしのりょうです. Lan làm thêm thứ Bảy; Hoa ở Việt Nam; Kim chơi rất giỏi.' },
      ],
    },
  ],
};

export const BAI_14: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
