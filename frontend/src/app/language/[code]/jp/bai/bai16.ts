/**
 * KHOÁ JP · Bài 16 — Nối câu: V て、V, V てから, A くて, A(な)／N で, V て (cách thức), どうやって (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả các lời hẹn: 安くておいしい (Bài 8), nối việc bằng て (Bài 14), あるいて (Bài 5).
 * ～まえに để Bài 18; ～ないで, ～ながら để sau.
 *
 * Chữ viết: ôn chữ cũ trong từ ghép ({食後|しょくご}, {一日中|いちにちじゅう});
 * chữ N4 gặp trong từ của bài (起, 作, 着) ghi rõ "nhận mặt là đủ".
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん (nam, vai b).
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
  id: 'b16-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: どうやって 行きますか・カードを 入れて ください・せが 高くて、かみが 長いです',
  goal: 'Kể nhiều việc liền nhau trong một câu, hỏi và chỉ cách đi tàu, làm theo từng bước ở máy rút tiền, tả một người bằng hai ba nét.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 16 — hôm nay học gì',
      items: [
        '**V1 て、V2 て、V3** = làm V1, rồi V2, rồi V3.',
        '**V1 てから、V2** = sau khi V1 xong mới V2.',
        '**{安|やす}くて、おいしい** = rẻ **và** ngon · **しずかで、きれい** = yên tĩnh **và** đẹp.',
        '**どうやって {行|い}きますか** = đi bằng cách nào?',
        'Cả bài vẫn chỉ dùng **thể て** của Bài 14, thêm cách nối tính từ.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 16 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Hỏi đường đi tàu', 'Hỏi cách tới một nơi, hiểu lên tuyến nào, đổi ở đâu, xuống ga nào.', 'どうやって, のって、おりて'],
        ['2. Máy rút tiền', 'Làm theo lời chỉ từng bước: đầu tiên, tiếp theo, cuối cùng.', 'まず, つぎに, さいごに, ～てから'],
        ['3. Xem ảnh gia đình', 'Tả ngoại hình và tính cách trong một câu.', '～くて、…, ～で、…'],
      ],
    },
    {
      t: 'p',
      text: 'Từ Bài 6 bạn kể chuyện bằng những câu rời, nối nhau bằng それから. Hôm nay học cách nói liền mạch như người Nhật: **bỏ ます của việc trước, đổi thành て, rồi nói tiếp**. Câu dài hơn nhưng không khó hơn.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Đi Ueno thế nào: どうやって {行|い}きますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike ở ga gần nhà, muốn đi sở thú Ueno. Anh hỏi Lan cách đi.',
    },
    {
      t: 'dialogue',
      title: 'Trước cổng soát vé',
      lines: [
        { who: 'マイク', role: 'b', text: 'ランさん、うえのどうぶつえんまでどうやって{行|い}きますか。', ro: 'Ran-san, Ueno dōbutsuen made dōyatte ikimasu ka.', vi: 'Lan ơi, tới sở thú Ueno đi thế nào?' },
        { who: 'ラン', role: 'a', text: 'まず、ここで{電車|でんしゃ}にのって、しんじゅくでおりてください。', ro: 'Mazu, koko de densha ni notte, Shinjuku de orite kudasai.', vi: 'Đầu tiên bạn lên tàu ở đây, xuống ở Shinjuku nhé.' },
        { who: 'マイク', role: 'b', text: 'しんじゅくですね。それから？', ro: 'Shinjuku desu ne. Sorekara?', vi: 'Shinjuku nhỉ. Rồi sao nữa?' },
        { who: 'ラン', role: 'a', text: 'しんじゅくでやまのてせんにのりかえて、うえのでおります。', ro: 'Shinjuku de Yamanotesen ni norikaete, Ueno de orimasu.', vi: 'Ở Shinjuku đổi sang tuyến Yamanote, rồi xuống ở Ueno.' },
        { who: 'マイク', role: 'b', text: '{駅|えき}からとおいですか。', ro: 'Eki kara tōi desu ka.', vi: 'Từ ga có xa không?' },
        { who: 'ラン', role: 'a', text: 'いいえ。{駅|えき}を{出|で}て、{5分|ごふん}ぐらいあるきます。', ro: 'Iie. Eki o dete, gofun gurai arukimasu.', vi: 'Không. Ra khỏi ga rồi đi bộ khoảng năm phút.' },
        { who: 'マイク', role: 'b', text: 'ありがとうございます。どうぶつえんを{見|み}てから、びじゅつかんへも{行|い}きたいです。', ro: 'Arigatō gozaimasu. Dōbutsuen o mite kara, bijutsukan e mo ikitai desu.', vi: 'Cảm ơn bạn. Xem sở thú xong mình còn muốn tới bảo tàng mỹ thuật nữa.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どうやって** = bằng cách nào. Hỏi cả đường đi lẫn cách làm.',
        '**{電車|でんしゃ}にのって、しんじゅくでおりて**ください: hai việc, một chữ ください ở cuối. ください áp dụng cho **cả hai**.',
        '**～にのります** (lên), **～をおります** hoặc **[ga]でおります** (xuống), **～にのりかえます** (đổi sang).',
        '**{駅|えき}を{出|で}て、**{5分|ごふん}あるきます: đây là câu bạn gặp ở bài đọc Bài 14. Giờ thì hiểu: ra khỏi ga **rồi** đi bộ.',
        '**{見|み}てから** = xem xong **rồi mới**. Nhấn rằng việc trước phải xong.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'うえのまでどうやって{行|い}きますか。', ro: 'Ueno made dōyatte ikimasu ka.', vi: 'Tới Ueno đi thế nào?' },
        { en: '{電車|でんしゃ}にのって、しんじゅくでおりてください。', ro: 'Densha ni notte, Shinjuku de orite kudasai.', vi: 'Hãy lên tàu rồi xuống ở Shinjuku.' },
        { en: 'しんじゅくでやまのてせんにのりかえます。', ro: 'Shinjuku de Yamanotesen ni norikaemasu.', vi: 'Đổi sang tuyến Yamanote ở Shinjuku.' },
        { en: '{駅|えき}を{出|で}て、{5分|ごふん}ぐらいあるきます。', ro: 'Eki o dete, gofun gurai arukimasu.', vi: 'Ra khỏi ga rồi đi bộ khoảng năm phút.' },
        { en: 'どうぶつえんを{見|み}てから、びじゅつかんへ{行|い}きます。', ro: 'Dōbutsuen o mite kara, bijutsukan e ikimasu.', vi: 'Xem sở thú xong rồi tới bảo tàng mỹ thuật.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Máy rút tiền: まず、カードを {入|い}れて ください' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan lần đầu rút tiền ở Nhật. Tanaka đứng cạnh chỉ từng bước.',
    },
    {
      t: 'dialogue',
      title: 'Trước máy rút tiền',
      lines: [
        { who: 'ラン', role: 'a', text: 'たなかさん、お{金|かね}をおろしたいです。どうやってつかいますか。', ro: 'Tanaka-san, okane o oroshitai desu. Dōyatte tsukaimasu ka.', vi: 'Tanaka ơi, mình muốn rút tiền. Dùng thế nào?' },
        { who: 'たなか', role: 'b', text: 'まず、このボタンをおして、カードを{入|い}れてください。', ro: 'Mazu, kono botan o oshite, kādo o irete kudasai.', vi: 'Đầu tiên bấm nút này rồi cho thẻ vào.' },
        { who: 'ラン', role: 'a', text: 'はい、{入|い}れました。つぎは？', ro: 'Hai, iremashita. Tsugi wa?', vi: 'Rồi, mình cho vào rồi. Tiếp theo?' },
        { who: 'たなか', role: 'b', text: 'つぎに、あんしょうばんごうをおしてください。それから、いくらおろしますか。', ro: 'Tsugini, anshōbangō o oshite kudasai. Sorekara, ikura oroshimasu ka.', vi: 'Tiếp theo bấm mã PIN. Rồi bạn rút bao nhiêu?' },
        { who: 'ラン', role: 'a', text: '{5,000円|ごせんえん}です。はい、おしました。', ro: 'Gosen\'en desu. Hai, oshimashita.', vi: '5.000 yên. Rồi, mình bấm rồi.' },
        { who: 'たなか', role: 'b', text: 'さいごに、カードとお{金|かね}をとってください。', ro: 'Saigoni, kādo to okane o totte kudasai.', vi: 'Cuối cùng lấy thẻ và tiền ra.' },
        { who: 'ラン', role: 'a', text: 'ありがとうございます。お{金|かね}をおろしてから、いっしょにひるごはんを{食|た}べませんか。', ro: 'Arigatō gozaimasu. Okane o oroshite kara, isshoni hirugohan o tabemasen ka.', vi: 'Cảm ơn bạn. Rút tiền xong mình cùng ăn trưa nhé?' },
        { who: 'たなか', role: 'b', text: 'いいですね。{駅|えき}の{前|まえ}に、{安|やす}くておいしい{店|みせ}がありますよ。', ro: 'Ii desu ne. Eki no mae ni, yasukute oishii mise ga arimasu yo.', vi: 'Hay đấy. Trước ga có một quán rẻ mà ngon.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**まず** (đầu tiên) → **つぎに** (tiếp theo) → **さいごに** (cuối cùng): ba mốc để chỉ từng bước.',
        '**ボタンをおして、カードを{入|い}れて**ください: làm lần lượt theo đúng thứ tự nói.',
        '**カードをとってください**: とります ở đây là "lấy ra".',
        '**おろしてから**: rút tiền **xong rồi mới** ăn.',
        '**{安|やす}くて おいしい** = rẻ và ngon. Đây là câu Bài 8 hẹn bạn: hai tính từ い, tính từ trước đổi い thành **くて**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'まず、カードを{入|い}れてください。', ro: 'Mazu, kādo o irete kudasai.', vi: 'Đầu tiên hãy cho thẻ vào.' },
        { en: 'つぎに、あんしょうばんごうをおしてください。', ro: 'Tsugini, anshōbangō o oshite kudasai.', vi: 'Tiếp theo hãy bấm mã PIN.' },
        { en: 'さいごに、お{金|かね}をとってください。', ro: 'Saigoni, okane o totte kudasai.', vi: 'Cuối cùng hãy lấy tiền.' },
        { en: 'お{金|かね}をおろしてから、ひるごはんを{食|た}べます。', ro: 'Okane o oroshite kara, hirugohan o tabemasu.', vi: 'Rút tiền xong rồi ăn trưa.' },
        { en: '{安|やす}くておいしい{店|みせ}です。', ro: 'Yasukute oishii mise desu.', vi: 'Là quán rẻ và ngon.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Ảnh gia đình: せが {高|たか}くて、かみが {長|なが}いです' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan cho Kim xem ảnh gia đình trên điện thoại.',
    },
    {
      t: 'dialogue',
      title: 'Xem ảnh',
      lines: [
        { who: 'キム', role: 'c', text: 'これはランさんのごかぞくですか。', ro: 'Kore wa Ran-san no gokazoku desu ka.', vi: 'Đây là gia đình Lan à?' },
        { who: 'ラン', role: 'a', text: 'ええ。この{人|ひと}があねです。せが{高|たか}くて、かみが{長|なが}いです。', ro: 'Ē. Kono hito ga ane desu. Se ga takakute, kami ga nagai desu.', vi: 'Ừ. Người này là chị mình. Cao và tóc dài.' },
        { who: 'キム', role: 'c', text: 'きれいですね。おしごとは？', ro: 'Kirei desu ne. Oshigoto wa?', vi: 'Xinh nhỉ. Chị làm nghề gì?' },
        { who: 'ラン', role: 'a', text: 'いしゃです。まじめで、やさしいです。{毎日|まいにち}あさはやくおきて、びょういんへ{行|い}きます。', ro: 'Isha desu. Majime de, yasashii desu. Mainichi asa hayaku okite, byōin e ikimasu.', vi: 'Bác sĩ. Chị chăm chỉ và hiền. Ngày nào cũng dậy sớm rồi tới bệnh viện.' },
        { who: 'キム', role: 'c', text: 'この{男|おとこ}の{子|こ}は？', ro: 'Kono otoko no ko wa?', vi: 'Còn cậu bé này?' },
        { who: 'ラン', role: 'a', text: 'おとうとです。{13|じゅうさん}さいで、{中学生|ちゅうがくせい}です。サッカーが{上手|じょうず}で、とても{元気|げんき}です。', ro: 'Otōto desu. Jūsansai de, chūgakusei desu. Sakkā ga jōzu de, totemo genki desu.', vi: 'Em trai mình. Em 13 tuổi, là học sinh cấp hai. Đá bóng giỏi và rất hiếu động.' },
        { who: 'キム', role: 'c', text: 'いいかぞくですね。わたしもかぞくに{会|あ}いたいです。', ro: 'Ii kazoku desu ne. Watashi mo kazoku ni aitai desu.', vi: 'Gia đình bạn đáng mến thật. Mình cũng muốn gặp gia đình mình.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**せが{高|たか}くて**、かみが{長|なが}い: tính từ **い** → bỏ い thêm **くて**.',
        '**まじめで**、やさしい: tính từ **な** → thêm **で**.',
        '**{13|じゅうさん}さいで、{中学生|ちゅうがくせい}です**: danh từ cũng nối bằng **で**. "13 tuổi và là học sinh cấp hai."',
        '**はやくおきて、びょういんへ{行|い}きます**: はやく là phó từ của はやい (Bài 15), おきて nối sang việc sau.',
        '**せが{高|たか}い** (cao), **かみが{長|なが}い** (tóc dài): khung "người は bộ phận が tính từ" học ở Bài 9.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'あねはせが{高|たか}くて、かみが{長|なが}いです。', ro: 'Ane wa se ga takakute, kami ga nagai desu.', vi: 'Chị tôi cao và tóc dài.' },
        { en: 'あねはまじめで、やさしいです。', ro: 'Ane wa majime de, yasashii desu.', vi: 'Chị tôi chăm chỉ và hiền.' },
        { en: 'おとうとは{13|じゅうさん}さいで、{中学生|ちゅうがくせい}です。', ro: 'Otōto wa jūsansai de, chūgakusei desu.', vi: 'Em trai tôi 13 tuổi, là học sinh cấp hai.' },
        { en: '{毎日|まいにち}はやくおきて、びょういんへ{行|い}きます。', ro: 'Mainichi hayaku okite, byōin e ikimasu.', vi: 'Ngày nào cũng dậy sớm rồi tới bệnh viện.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Nối bằng と: ~~おきます と {食|た}べます~~. と chỉ nối **danh từ**. Nối động từ phải dùng **て**: おき**て**、{食|た}べます.',
        'Chia quá khứ ở giữa câu: ~~おきましたて~~ → **おきて、{食|た}べました**. Chỉ động từ cuối mang thì.',
        '~~きれくて~~ → **きれいで**: きれい là tính từ な.',
        '~~いくて~~ → **よくて**: いい chia theo よい.',
        'Lạm dụng: một câu nối quá ba bốn việc nghe rất mệt. Ngắt câu rồi dùng **それから**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b16-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: việc buổi sáng, đi tàu và đổi tuyến, ngoại hình và tính cách, tính chất, làm theo từng bước',
  goal: 'Nhớ 48 từ: động từ trong một ngày, từ dùng ở nhà ga, từ tả người, tính từ mới, từ nối các bước.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **việc trong ngày**, **đi tàu**, **tả người**, **tính chất**, **làm theo từng bước**.',
        'Động từ mới nào cũng tập nối ngay: かおをあらって、はをみがいて、でかけます.',
        'Nhóm "đi tàu" phải nhớ kèm trợ từ: **に**のります, **を**おります, **に**のりかえます, **に**つきます.',
      ],
    },
    { t: 'h', text: '1. Việc trong một ngày' },
    {
      t: 'vocab',
      items: [
        { w: 'あらいます', pos: 'động từ nhóm I', ipa: 'araimasu', vi: 'rửa, giặt', ex: '{手|て}をあらって、ごはんを{食|た}べます。', exRo: 'Te o aratte, gohan o tabemasu.', exVi: 'Tôi rửa tay rồi ăn cơm.', more: 'Thể て: **あらって**. Chữ Hán 洗.' },
        { w: 'みがきます', pos: 'động từ nhóm I', ipa: 'migakimasu', vi: 'đánh, chải (răng), lau bóng', ex: '{歯|は}をみがいて、ねます。', exRo: 'Ha o migaite, nemasu.', exVi: 'Tôi đánh răng rồi đi ngủ.', more: 'Thể て: **みがいて**. はをみがきます = đánh răng.' },
        { w: 'かお', pos: 'danh từ', ipa: 'kao', vi: 'mặt', ex: 'かおをあらいました。', exRo: 'Kao o araimashita.', exVi: 'Tôi đã rửa mặt.', more: 'Chữ Hán 顔 (NHAN).' },
        { w: 'は', pos: 'danh từ', ipa: 'ha', vi: 'răng', ex: '{歯|は}がいたいです。', exRo: 'Ha ga itai desu.', exVi: 'Tôi đau răng.', more: 'Chữ Hán 歯 (XỈ). Đọc **ha**, không phải trợ từ wa.' },
        { w: 'きがえます', pos: 'động từ nhóm II', ipa: 'kigaemasu', vi: 'thay quần áo', ex: 'うちできがえて、でかけます。', exRo: 'Uchi de kigaete, dekakemasu.', exVi: 'Tôi thay quần áo ở nhà rồi ra ngoài.', more: 'Thể て: **きがえて**. き (mặc) + かえます (thay).' },
        { w: 'でかけます', pos: 'động từ nhóm II', ipa: 'dekakemasu', vi: 'ra ngoài, đi chơi', ex: '{8時|はちじ}にでかけました。', exRo: 'Hachiji ni dekakemashita.', exVi: 'Tôi ra khỏi nhà lúc 8 giờ.', more: 'Thể て: **でかけて**.' },
        { w: 'かよいます', pos: 'động từ nhóm I', ipa: 'kayoimasu', vi: 'đi (học, làm) đều đặn', ex: 'バスで{学校|がっこう}にかよっています。', exRo: 'Basu de gakkō ni kayotte imasu.', exVi: 'Tôi đi học bằng xe buýt (hằng ngày).', more: 'Thể て: **かよって**. Đi với **に**.' },
        { w: 'にっき', pos: 'danh từ', ipa: 'nikki', vi: 'nhật ký', ex: 'まいばん{日本語|にほんご}でにっきを{書|か}きます。', exRo: 'Maiban Nihongo de nikki o kakimasu.', exVi: 'Mỗi tối tôi viết nhật ký bằng tiếng Nhật.', more: 'Chữ Hán 日記 (NHẬT KÝ).' },
        { w: 'ラジオ', pos: 'danh từ', ipa: 'rajio', vi: 'radio, đài', ex: 'ラジオを{聞|き}いて、べんきょうします。', exRo: 'Rajio o kiite, benkyō shimasu.', exVi: 'Tôi nghe đài để học.', more: 'Tiếng Anh *radio*.' },
      ],
    },
    { t: 'h', text: '2. Đi tàu, đổi tuyến' },
    {
      t: 'vocab',
      items: [
        { w: 'のります', pos: 'động từ nhóm I', ipa: 'norimasu', vi: 'lên, đi (tàu, xe)', ex: 'バスにのって、{駅|えき}へ{行|い}きます。', exRo: 'Basu ni notte, eki e ikimasu.', exVi: 'Tôi đi xe buýt tới ga.', more: 'Thể て: **のって**. Đi với **に**.' },
        { w: 'おります', pos: 'động từ nhóm II', ipa: 'orimasu', vi: 'xuống (tàu, xe)', ex: 'つぎの{駅|えき}でおります。', exRo: 'Tsugi no eki de orimasu.', exVi: 'Tôi xuống ở ga tiếp theo.', more: 'Thể て: **おりて**. Âm i mà là nhóm II. {電車|でんしゃ}**を**おります.' },
        { w: 'のりかえます', pos: 'động từ nhóm II', ipa: 'norikaemasu', vi: 'đổi tàu, chuyển tuyến', ex: '{東京駅|とうきょうえき}でのりかえてください。', exRo: 'Tōkyōeki de norikaete kudasai.', exVi: 'Hãy đổi tàu ở ga Tokyo.', more: 'Thể て: **のりかえて**. Đổi **sang** tuyến nào: ～**に**.' },
        { w: 'つきます', pos: 'động từ nhóm I', ipa: 'tsukimasu', vi: 'tới nơi', ex: '{9時|くじ}に{駅|えき}につきました。', exRo: 'Kuji ni eki ni tsukimashita.', exVi: 'Tôi tới ga lúc 9 giờ.', more: 'Thể て: **ついて**. Đi với **に**. ⚠️ Khác つけます (bật).' },
        { w: 'わたります', pos: 'động từ nhóm I', ipa: 'watarimasu', vi: 'qua, băng qua', ex: 'はしをわたって、{右|みぎ}へまがってください。', exRo: 'Hashi o watatte, migi e magatte kudasai.', exVi: 'Hãy qua cầu rồi rẽ phải.', more: 'Thể て: **わたって**. Đi với **を**.' },
        { w: '～せん', pos: 'hậu tố', ipa: '～sen', vi: 'tuyến (tàu)', ex: 'やまのてせんにのります。', exRo: 'Yamanotesen ni norimasu.', exVi: 'Tôi đi tuyến Yamanote.', more: 'Chữ Hán 線 (TUYẾN).' },
        { w: 'ホーム', pos: 'danh từ', ipa: 'hōmu', vi: 'sân ga', ex: '{2|に}ばんせんのホームでまっています。', exRo: 'Nibansen no hōmu de matte imasu.', exVi: 'Tôi đang đợi ở sân ga số 2.', more: 'Từ *platform* rút gọn.' },
        { w: 'かいさつ', pos: 'danh từ', ipa: 'kaisatsu', vi: 'cổng soát vé', ex: 'かいさつの{前|まえ}で{会|あ}いましょう。', exRo: 'Kaisatsu no mae de aimashō.', exVi: 'Mình gặp nhau trước cổng soát vé nhé.', more: 'Chữ Hán 改札 (CẢI TRÁT).' },
        { w: 'のりば', pos: 'danh từ', ipa: 'noriba', vi: 'bến, chỗ lên xe', ex: 'タクシーののりばはどこですか。', exRo: 'Takushī no noriba wa doko desu ka.', exVi: 'Bến taxi ở đâu?', more: 'のり (lên) + ば (chỗ).' },
        { w: 'どうやって', pos: 'từ để hỏi', ipa: 'dōyatte', vi: 'bằng cách nào', ex: 'どうやってつくりますか。', exRo: 'Dōyatte tsukurimasu ka.', exVi: 'Làm bằng cách nào?', more: 'Đáp bằng ～て、～て.' },
      ],
    },
    { t: 'h', text: '3. Tả người' },
    {
      t: 'vocab',
      items: [
        { w: 'かみ', pos: 'danh từ', ipa: 'kami', vi: 'tóc', ex: 'キムさんはかみがみじかいです。', exRo: 'Kimu-san wa kami ga mijikai desu.', exVi: 'Kim tóc ngắn.', more: 'Chữ Hán 髪 (PHÁT). Cùng âm với かみ (giấy), nghe câu mà đoán.' },
        { w: 'からだ', pos: 'danh từ', ipa: 'karada', vi: 'cơ thể', ex: 'やさいはからだにいいです。', exRo: 'Yasai wa karada ni ii desu.', exVi: 'Rau tốt cho cơ thể.', more: 'Chữ Hán 体 (THỂ). ～にいい = tốt cho ….' },
        { w: 'ひくい', pos: 'tính từ い', ipa: 'hikui', vi: 'thấp', ex: 'あにはせがひくいです。', exRo: 'Ani wa se ga hikui desu.', exVi: 'Anh tôi thấp.', more: 'Ngược với {高|たか}い (cao). Đồ rẻ thì {安|やす}い, không dùng ひくい.' },
        { w: 'ほそい', pos: 'tính từ い', ipa: 'hosoi', vi: 'thon, mảnh, hẹp (đường)', ex: 'あねはせが{高|たか}くて、ほそいです。', exRo: 'Ane wa se ga takakute, hosoi desu.', exVi: 'Chị tôi cao và thon.', more: 'Chữ Hán 細 (TẾ).' },
        { w: 'つよい', pos: 'tính từ い', ipa: 'tsuyoi', vi: 'mạnh, khoẻ', ex: 'マイクさんはスポーツが{上手|じょうず}で、つよいです。', exRo: 'Maiku-san wa supōtsu ga jōzu de, tsuyoi desu.', exVi: 'Mike giỏi thể thao và khoẻ.', more: 'かぜがつよい = gió mạnh.' },
        { w: 'よわい', pos: 'tính từ い', ipa: 'yowai', vi: 'yếu', ex: 'わたしはおさけによわいです。', exRo: 'Watashi wa osake ni yowai desu.', exVi: 'Tôi uống rượu kém.', more: '～によわい = yếu về ….' },
        { w: 'かっこいい', pos: 'tính từ い', ipa: 'kakkoii', vi: 'ngầu, bảnh', ex: 'あの{人|ひと}はかっこいいですね。', exRo: 'Ano hito wa kakkoii desu ne.', exVi: 'Người kia trông ngầu nhỉ.', more: 'Nối câu: **かっこよくて** (chia theo いい).' },
        { w: 'まじめ', pos: 'tính từ な', ipa: 'majime', vi: 'nghiêm túc, chăm chỉ', ex: 'たなかさんはまじめな{学生|がくせい}です。', exRo: 'Tanaka-san wa majime na gakusei desu.', exVi: 'Tanaka là sinh viên chăm chỉ.', more: 'Nối câu: まじめ**で**.' },
        { w: 'めがねをかけます', pos: 'cụm động từ', ipa: 'megane o kakemasu', vi: 'đeo kính', ex: 'あにはめがねをかけています。', exRo: 'Ani wa megane o kakete imasu.', exVi: 'Anh tôi đeo kính.', more: 'Đang đeo → かけて**います**. Cởi, tháo: とります.' },
        { w: 'あたまがいい', pos: 'cụm từ', ipa: 'atama ga ii', vi: 'thông minh', ex: 'おとうとはあたまがよくて、べんきょうがすきです。', exRo: 'Otōto wa atama ga yokute, benkyō ga suki desu.', exVi: 'Em trai tôi thông minh và thích học.', more: 'Nối câu: あたまが**よくて**.' },
      ],
    },
    { t: 'h', text: '4. Tính chất của nơi chốn, đồ vật' },
    {
      t: 'vocab',
      items: [
        { w: 'きたない', pos: 'tính từ い', ipa: 'kitanai', vi: 'bẩn', ex: 'このくつは{古|ふる}くて、きたないです。', exRo: 'Kono kutsu wa furukute, kitanai desu.', exVi: 'Đôi giày này cũ và bẩn.', more: 'Ngược với きれい.' },
        { w: 'ふべん', pos: 'tính từ な', ipa: 'fuben', vi: 'bất tiện', ex: 'うちは{駅|えき}からとおくて、ふべんです。', exRo: 'Uchi wa eki kara tōkute, fuben desu.', exVi: 'Nhà tôi xa ga nên bất tiện.', more: 'Ngược với べんり. Chữ Hán 不便 (BẤT TIỆN).' },
        { w: 'じょうぶ', pos: 'tính từ な', ipa: 'jōbu', vi: 'bền, chắc', ex: 'このかばんはかるくて、じょうぶです。', exRo: 'Kono kaban wa karukute, jōbu desu.', exVi: 'Cái cặp này nhẹ và bền.', more: 'Chữ Hán 丈夫 (TRƯỢNG PHU).' },
        { w: 'しんせん', pos: 'tính từ な', ipa: 'shinsen', vi: 'tươi (đồ ăn)', ex: 'この{店|みせ}の{魚|さかな}はしんせんで、おいしいです。', exRo: 'Kono mise no sakana wa shinsen de, oishii desu.', exVi: 'Cá của quán này tươi và ngon.', more: 'Chữ Hán 新鮮 (TÂN TIÊN).' },
        { w: 'あんぜん', pos: 'tính từ な', ipa: 'anzen', vi: 'an toàn', ex: 'このまちはしずかで、あんぜんです。', exRo: 'Kono machi wa shizuka de, anzen desu.', exVi: 'Khu này yên tĩnh và an toàn.', more: 'Chữ Hán 安全 (AN TOÀN). Ngược với あぶない.' },
        { w: 'まずい', pos: 'tính từ い', ipa: 'mazui', vi: 'dở, không ngon', ex: 'このスープはつめたくて、まずいです。', exRo: 'Kono sūpu wa tsumetakute, mazui desu.', exVi: 'Món súp này nguội và dở.', more: 'Nặng lời. Trước mặt người nấu thì nói あまり おいしくない.' },
        { w: 'じんじゃ', pos: 'danh từ', ipa: 'jinja', vi: 'đền Thần đạo', ex: 'じんじゃへ{行|い}って、しゃしんをとりました。', exRo: 'Jinja e itte, shashin o torimashita.', exVi: 'Tôi tới đền rồi chụp ảnh.', more: 'Có cổng đỏ とりい. Chùa Phật là おてら.' },
        { w: 'みどり', pos: 'danh từ', ipa: 'midori', vi: 'màu xanh lá; cây xanh', ex: 'このこうえんはみどりが{多|おお}くて、きれいです。', exRo: 'Kono kōen wa midori ga ōkute, kirei desu.', exVi: 'Công viên này nhiều cây xanh và đẹp.', more: 'みどりのシャツ = áo xanh lá.' },
      ],
    },
    { t: 'h', text: '5. Làm theo từng bước' },
    {
      t: 'vocab',
      items: [
        { w: 'まず', pos: 'phó từ', ipa: 'mazu', vi: 'đầu tiên, trước hết', ex: 'まず、{手|て}をあらってください。', exRo: 'Mazu, te o aratte kudasai.', exVi: 'Trước hết hãy rửa tay.', more: 'Mở đầu chuỗi các bước.' },
        { w: 'つぎに', pos: 'phó từ', ipa: 'tsugini', vi: 'tiếp theo', ex: 'つぎに、{名前|なまえ}を{書|か}いてください。', exRo: 'Tsugini, namae o kaite kudasai.', exVi: 'Tiếp theo hãy viết tên.', more: 'つぎの + danh từ; つぎに + việc.' },
        { w: 'さいごに', pos: 'phó từ', ipa: 'saigoni', vi: 'cuối cùng', ex: 'さいごに、{電気|でんき}をけします。', exRo: 'Saigoni, denki o keshimasu.', exVi: 'Cuối cùng tắt đèn.', more: 'Chữ Hán 最後 (TỐI HẬU).' },
        { w: 'おします', pos: 'động từ nhóm I', ipa: 'oshimasu', vi: 'bấm, ấn, đẩy', ex: 'このボタンをおしてください。', exRo: 'Kono botan o oshite kudasai.', exVi: 'Hãy bấm nút này.', more: 'Thể て: **おして**. Trên cửa: おす = đẩy.' },
        { w: 'ボタン', pos: 'danh từ', ipa: 'botan', vi: 'nút, cúc áo', ex: 'あかいボタンをおします。', exRo: 'Akai botan o oshimasu.', exVi: 'Bấm nút đỏ.', more: 'Tiếng Bồ Đào Nha *botão*.' },
        { w: 'おろします', pos: 'động từ nhóm I', ipa: 'oroshimasu', vi: 'rút (tiền), hạ xuống', ex: 'ぎんこうでお{金|かね}をおろします。', exRo: 'Ginkō de okane o oroshimasu.', exVi: 'Tôi rút tiền ở ngân hàng.', more: 'Thể て: **おろして**.' },
        { w: 'あんしょうばんごう', pos: 'danh từ', ipa: 'anshōbangō', vi: 'mã PIN, mật mã', ex: 'あんしょうばんごうをわすれました。', exRo: 'Anshōbangō o wasuremashita.', exVi: 'Tôi quên mã PIN.', more: 'Đừng nói cho ai biết.' },
        { w: 'げんきん', pos: 'danh từ', ipa: 'genkin', vi: 'tiền mặt', ex: 'この{店|みせ}はげんきんだけです。', exRo: 'Kono mise wa genkin dake desu.', exVi: 'Quán này chỉ nhận tiền mặt.', more: 'Chữ Hán 現金 (HIỆN KIM).' },
        { w: 'おつり', pos: 'danh từ', ipa: 'otsuri', vi: 'tiền thừa, tiền thối lại', ex: 'おつりは{200円|にひゃくえん}です。', exRo: 'Otsuri wa nihyakuen desu.', exVi: 'Tiền thừa là 200 yên.', more: 'Nhân viên hay nói {200円|にひゃくえん}のおかえしです.' },
        { w: 'きります', pos: 'động từ nhóm I', ipa: 'kirimasu', vi: 'cắt', ex: 'やさいをきって、カレーをつくります。', exRo: 'Yasai o kitte, karē o tsukurimasu.', exVi: 'Tôi cắt rau rồi nấu cà ri.', more: 'Thể て: **きって**. ⚠️ Khác きて (mặc) và きって (con tem, cùng âm).' },
        { w: 'スープ', pos: 'danh từ', ipa: 'sūpu', vi: 'súp, canh', ex: 'さむいですから、あたたかいスープが{飲|の}みたいです。', exRo: 'Samui desu kara, atatakai sūpu ga nomitai desu.', exVi: 'Trời lạnh nên tôi muốn ăn súp nóng.', more: 'Người Nhật **{飲|の}みます** スープ.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**おります** (xuống xe, nhóm II, おり**て**) ↔ **おします** (bấm, nhóm I, おし**て**) ↔ **おきます** (đặt, おい**て**).',
        '**つきます** (tới nơi) ↔ **つけます** (bật) ↔ **つかいます** (dùng).',
        '**ひくい** nói chiều cao; **{安|やす}い** nói giá. {高|たか}い thì dùng cho cả hai.',
        '**かみ** ① tóc ② giấy. **は** ① răng (ha) ② trợ từ (wa).',
        '**やさしい** ở Bài 8 là "dễ" (đề thi). Nói về **người** thì là **hiền, tốt bụng**.',
      ],
    },
    {
      t: 'mcq',
      id: 'b16-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Lên xe buýt: バス ___ のります.', options: ['を', 'に', 'で', 'が'], correct: 1, why: 'のります đi với に. Xuống thì バスをおります.' },
        { q: '**のりかえます** nghĩa là:', options: ['lên tàu', 'xuống tàu', 'đổi tàu', 'lỡ tàu'], correct: 2, why: 'のり (lên) + かえます (đổi).' },
        { q: 'Anh ấy cao 1m90. Bạn nói:', options: ['せが{高|たか}いです。', 'せがひくいです。', 'せが{長|なが}いです。', 'せがつよいです。'], correct: 0, why: 'Chiều cao người → せが{高|たか}い.' },
        { q: 'Thứ tự đúng khi chỉ các bước:', options: ['まず → つぎに → さいごに', 'つぎに → まず → さいごに', 'さいごに → つぎに → まず', 'まず → さいごに → つぎに'], correct: 0, why: 'Đầu tiên → tiếp theo → cuối cùng.' },
        { q: 'Quán chỉ nhận **げんきん**. Bạn trả bằng:', options: ['thẻ', 'điện thoại', 'chuyển khoản', 'tiền mặt'], correct: 3, why: 'げんきん = tiền mặt.' },
        { q: '**{歯|は}をみがきます** nghĩa là:', options: ['rửa mặt', 'chải tóc', 'đánh răng', 'giặt đồ'], correct: 2, why: 'は = răng.' },
        { q: 'Từ trái nghĩa với **べんり**:', options: ['じょうぶ', 'ふべん', 'あんぜん', 'しんせん'], correct: 1, why: 'ふべん = bất tiện.' },
        { q: 'Bạn trả 1.000 yên cho món 800 yên. 200 yên nhận lại gọi là:', options: ['おかし', 'おみやげ', 'お{金|かね}', 'おつり'], correct: 3, why: 'おつり = tiền thừa.' },
        { q: '**どうやってつくりますか** hỏi về:', options: ['cách làm', 'người làm', 'nơi làm', 'lý do làm'], correct: 0, why: 'どうやって = bằng cách nào.' },
        { q: 'Người luôn làm bài tập đầy đủ, đi học đúng giờ là người:', options: ['かっこいい', 'まじめ', 'よわい', 'まずい'], correct: 1, why: 'まじめ = nghiêm túc, chăm chỉ.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b16-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: V て、V て, V てから, A くて, A(な)／N で, V て (cách thức), どうやって, まず・つぎに・さいごに',
  goal: 'Nối nhiều việc thành một câu, nói rõ việc nào phải xong trước, nối tính từ và danh từ để tả người, vật, và hỏi đáp cách làm.',
  minutes: 55,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① V て、V て ② thì của cả câu ③ V てから ④ tính từ い: ～くて ⑤ tính từ な và danh từ: ～で ⑥ V て chỉ cách làm ⑦ どうやって và từ nối các bước.',
        'Việc cần nhớ: **nửa đầu câu không mang thì**, chỉ từ cuối cùng mới mang.',
        'Bảng nối: động từ → **て** · tính từ い → **くて** · tính từ な, danh từ → **で**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① V1 て、V2 て、V3 — Làm V1, rồi V2, rồi V3' },
    {
      t: 'p',
      text: 'Kể các việc theo **thứ tự thời gian**. Đổi mọi động từ sang thể て, trừ động từ cuối. Dấu phẩy 、 đặt sau て cho dễ đọc.',
    },
    {
      t: 'table',
      caption: 'Từ câu rời tới câu nối',
      head: ['Câu rời (Bài 6)', 'Câu nối (Bài 16)'],
      rows: [
        ['あさ おきます。それから、かおを あらいます。', 'あさ おき**て**、かおを あらいます。'],
        ['{駅|えき}へ {行|い}きます。{電車|でんしゃ}に のります。', '{駅|えき}へ {行|い}っ**て**、{電車|でんしゃ}に のります。'],
        ['うちへ かえります。ごはんを {食|た}べます。ねます。', 'うちへ かえっ**て**、ごはんを {食|た}べ**て**、ねます。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 て、V2',
          vi: 'V1 rồi V2',
          examples: [
            { en: '{手|て}をあらって、ごはんを{食|た}べます。', ro: 'Te o aratte, gohan o tabemasu.', vi: 'Tôi rửa tay rồi ăn cơm.' },
            { en: 'としょかんへ{行|い}って、{本|ほん}をかりました。', ro: 'Toshokan e itte, hon o karimashita.', vi: 'Tôi tới thư viện rồi mượn sách.' },
          ],
        },
        {
          formula: 'V1 て、V2 て、V3',
          vi: 'V1, V2 rồi V3',
          examples: [
            { en: 'あさおきて、シャワーをあびて、でかけます。', ro: 'Asa okite, shawā o abite, dekakemasu.', vi: 'Buổi sáng tôi dậy, tắm rồi ra ngoài.' },
            { en: 'きのうは{友|とも}だちに{会|あ}って、えいがを{見|み}て、しょくじをしました。', ro: 'Kinō wa tomodachi ni atte, eiga o mite, shokuji o shimashita.', vi: 'Hôm qua tôi gặp bạn, xem phim rồi đi ăn.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Thứ tự nói **phải** là thứ tự xảy ra. ごはんを{食|た}べて、{手|て}をあらいます = ăn xong mới rửa tay.',
        'Nên dừng ở **hai tới ba** việc. Nhiều hơn thì ngắt câu, mở câu sau bằng **それから**.',
        'Ở mức này, hai việc nối bằng て là do **cùng một người làm** (hoặc cùng nhóm người). Hai người khác nhau thì tách câu: ランさんは りょうりをします。わたしは そうじをします。',
      ],
    },
    { t: 'rule', formula: 'V1 て、V2 (て、V3)', vi: 'Thứ tự nói = thứ tự xảy ra.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~おきますと、{食|た}べます~~, ~~おきます、そして {食|た}べます~~ → **おきて、{食|た}べます**.',
        '~~{行|い}きて~~ → **{行|い}って**; ~~かえて~~ → **かえって** (nhóm I).',
        '~~シャワーをあびって~~ → **あびて** (nhóm II đặc biệt, học ở Bài 15).',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② Thì của cả câu nằm ở động từ cuối' },
    {
      t: 'p',
      text: 'Thể て **không có thì**. Người nghe chờ tới từ cuối mới biết là đã làm, đang làm, muốn làm hay nhờ làm. Đuôi cuối đó áp dụng cho **cả chuỗi**.',
    },
    {
      t: 'table',
      caption: 'Cùng một chuỗi, đổi đuôi cuối: スーパーへ {行|い}って、にくを ＿＿',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['thói quen', 'スーパーへ{行|い}って、にくを{買|か}います。', 'Sūpā e itte, niku o kaimasu.'],
        ['đã làm', 'スーパーへ{行|い}って、にくを{買|か}いました。', 'Sūpā e itte, niku o kaimashita.'],
        ['muốn làm', 'スーパーへ{行|い}って、にくを{買|か}いたいです。', 'Sūpā e itte, niku o kaitai desu.'],
        ['rủ', 'スーパーへ{行|い}って、にくを{買|か}いましょう。', 'Sūpā e itte, niku o kaimashō.'],
        ['nhờ', 'スーパーへ{行|い}って、にくを{買|か}ってください。', 'Sūpā e itte, niku o katte kudasai.'],
        ['xin phép', 'スーパーへ{行|い}って、にくを{買|か}ってもいいですか。', 'Sūpā e itte, niku o katte mo ii desu ka.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Dịch câu nhờ: "Hãy tới siêu thị **và** mua thịt". Cả hai việc đều được nhờ, dù ください chỉ xuất hiện một lần.',
        'Muốn nói việc đầu **không làm** thì dùng mẫu khác (～ないで, để cấp sau).',
      ],
    },
    { t: 'rule', formula: 'V1 て + V2(ます／ました／たいです／てください)', vi: 'Chỉ đuôi cuối mang thì và thái độ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~きのう {友|とも}だちに{会|あ}いましたて、…~~ → きのう {友|とも}だちに**{会|あ}って**、えいがを見**ました**.',
        'Dịch "đã … rồi đã …" thành hai lần ました trong một câu: không cần, một lần ở cuối là đủ.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V1 てから、V2 — Sau khi V1 xong mới V2' },
    {
      t: 'p',
      text: '**て** chỉ kể lần lượt. Thêm **から** thì nhấn mạnh: việc trước **phải xong**, rồi mới tới việc sau. から ở đây là "từ" (mốc bắt đầu, như {9時|くじ}から), không phải から "vì".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 てから、V2',
          vi: 'Sau khi V1 thì V2',
          examples: [
            { en: '{手|て}をあらってから、{食|た}べてください。', ro: 'Te o aratte kara, tabete kudasai.', vi: 'Rửa tay xong rồi hãy ăn.' },
            { en: 'しゅくだいをしてから、ゲームをします。', ro: 'Shukudai o shite kara, gēmu o shimasu.', vi: 'Làm bài tập xong tôi mới chơi game.' },
          ],
        },
        {
          formula: 'V てから、[khoảng thời gian] です',
          vi: 'Từ khi V tới giờ đã …',
          examples: [
            { en: '{日本|にほん}へ{来|き}てから、{三か月|さんかげつ}です。', ro: 'Nihon e kite kara, sankagetsu desu.', vi: 'Từ khi sang Nhật tới giờ đã ba tháng.' },
            { en: 'けっこんしてから、{五年|ごねん}です。', ro: 'Kekkon shite kara, gonen desu.', vi: 'Từ khi cưới tới giờ đã năm năm.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Hai から đừng lẫn',
      head: ['Câu', 'から nào', 'Nghĩa'],
      rows: [
        ['ごはんを **{食|た}べてから**、でかけます。', 'sau thể て', 'Ăn cơm **xong** rồi ra ngoài.'],
        ['おなかが **すきましたから**、{食|た}べます。', 'sau ます／です', '**Vì** đói nên ăn.'],
        ['じゅぎょうは **{9時|くじ}から** です。', 'sau mốc giờ', 'Giờ học bắt đầu **từ** 9 giờ.'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'ラン', role: 'a', text: 'テレビを{見|み}てもいいですか。', ro: 'Terebi o mite mo ii desu ka.', vi: 'Mình xem ti vi được không?' },
        { who: 'キム', role: 'c', text: 'しゅくだいをしてから、{見|み}てください。', ro: 'Shukudai o shite kara, mite kudasai.', vi: 'Làm bài tập xong rồi hãy xem.' },
        { who: 'ラン', role: 'a', text: 'はい。じゃ、すぐします。', ro: 'Hai. Ja, sugu shimasu.', vi: 'Ừ. Vậy mình làm ngay.' },
      ],
    },
    { t: 'rule', formula: 'V1 て + から、V2', vi: 'V1 xong rồi mới V2.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べましたから、でかけます~~ khi muốn nói "ăn xong rồi đi" → **{食|た}べてから、でかけます**. Câu trên nghĩa là "**vì** đã ăn nên đi".',
        'Dùng てから hai lần trong một câu (ở mức này nên tránh): ~~おきてから、{食|た}べてから、{行|い}きます~~ → おきて、{食|た}べて**から**、{行|い}きます.',
        '"Trước khi V" chưa học: để **Bài 18** (～まえに).',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ Tính từ い nối bằng ～くて' },
    {
      t: 'p',
      text: '"Rẻ **và** ngon": bỏ い của tính từ trước, thêm **くて**. Tính từ cuối giữ nguyên và mang thì. Bài 8 bạn chỉ nối được bằng そして giữa hai câu; giờ gộp được làm một.',
    },
    {
      t: 'table',
      caption: 'Đổi sang くて',
      head: ['Tính từ', 'Nối', 'Ví dụ'],
      rows: [
        ['{安|やす}い', '{安|やす}**くて**', '{安|やす}くて おいしい です。'],
        ['{大|おお}きい', '{大|おお}き**くて**', '{大|おお}きくて おもい です。'],
        ['あかるい', 'あかる**くて**', 'あかるくて ひろい です。'],
        ['いい', '**よくて**', 'あたまが よくて、かっこいい です。'],
        ['ほしい, ～たい', 'ほし**くて**, ～た**くて**', '(để cấp sau)'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A(い) くて、A',
          vi: 'A và A',
          examples: [
            { en: 'この{店|みせ}は{安|やす}くて、おいしいです。', ro: 'Kono mise wa yasukute, oishii desu.', vi: 'Quán này rẻ và ngon.' },
            { en: 'わたしのへやはせまくて、くらいです。', ro: 'Watashi no heya wa semakute, kurai desu.', vi: 'Phòng tôi chật và tối.' },
          ],
        },
        {
          formula: 'A くて A + N',
          vi: 'N vừa … vừa …',
          examples: [
            { en: '{大|おお}きくておもいかばんですね。', ro: 'Ōkikute omoi kaban desu ne.', vi: 'Cái cặp vừa to vừa nặng nhỉ.' },
            { en: 'おもしろくてやさしい{先生|せんせい}です。', ro: 'Omoshirokute yasashii sensei desu.', vi: 'Là một thầy giáo thú vị và hiền.' },
          ],
        },
        {
          formula: 'A くて、A かったです',
          vi: 'Đã A và A',
          examples: [
            { en: 'りょうりはあたたかくて、おいしかったです。', ro: 'Ryōri wa atatakakute, oishikatta desu.', vi: 'Món ăn nóng hổi và ngon.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Ở mức này, chỉ nối hai tính từ **cùng chiều** (cùng khen, cùng chê). Trái chiều thì dùng **が** (Bài 8): {安|やす}いです**が**、まずいです (rẻ nhưng dở).',
        'そして cũng đúng nhưng là hai câu: {安|やす}いです。そして、おいしいです.',
      ],
    },
    { t: 'rule', formula: 'A(い): い → くて', vi: 'いい → よくて.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{安|やす}いで おいしいです~~, ~~{安|やす}いと おいしいです~~ → **{安|やす}くて おいしいです**.',
        '~~いくて~~ → **よくて**. ~~かっこいくて~~ → **かっこよくて**.',
        '~~{安|やす}くて まずいです~~ → **{安|やす}いですが、まずいです** (hai ý ngược nhau).',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ Tính từ な và danh từ nối bằng ～で' },
    {
      t: 'p',
      text: 'Với tính từ な và danh từ, đuôi です đổi thành **で**. Dùng để giới thiệu người: tên, tuổi, nghề trong một câu.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A(な) で、…',
          vi: 'A và …',
          examples: [
            { en: 'このまちはしずかで、きれいです。', ro: 'Kono machi wa shizuka de, kirei desu.', vi: 'Khu này yên tĩnh và đẹp.' },
            { en: 'ランさんは{元気|げんき}で、おもしろいです。', ro: 'Ran-san wa genki de, omoshiroi desu.', vi: 'Lan năng động và thú vị.' },
          ],
        },
        {
          formula: 'N で、…',
          vi: 'là N, và …',
          examples: [
            { en: 'キムさんはかんこく{人|じん}で、{大学生|だいがくせい}です。', ro: 'Kimu-san wa Kankokujin de, daigakusei desu.', vi: 'Kim là người Hàn Quốc và là sinh viên.' },
            { en: '{父|ちち}は{55|ごじゅうご}さいで、いしゃです。', ro: 'Chichi wa gojūgosai de, isha desu.', vi: 'Bố tôi 55 tuổi, là bác sĩ.' },
            { en: 'ここはうけつけで、となりはしょくどうです。', ro: 'Koko wa uketsuke de, tonari wa shokudō desu.', vi: 'Đây là quầy tiếp tân, còn bên cạnh là nhà ăn.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Trộn hai loại tính từ',
      head: ['Từ trước', 'Cách nối', 'Ví dụ'],
      rows: [
        ['tính từ い', 'くて', 'わか**くて**、まじめです'],
        ['tính từ な', 'で', 'まじめ**で**、わかいです'],
        ['きれい (な)', '**きれいで**', 'きれい**で**、{安|やす}いです'],
        ['danh từ', 'で', '{学生|がくせい}**で**、はたちです'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Bốn chữ **で** đã gặp: ① nơi làm việc (うち**で**) ② phương tiện (バス**で**) ③ phạm vi ({日本|にほん}**で**いちばん) ④ nối câu ({学生|がくせい}**で**、…). Nhìn từ đứng trước mà phân biệt.',
        'Tả người theo khung: **[tên]は[nước／nghề]で、[tuổi]です。[tính cách]で、[tính cách]です。**',
      ],
    },
    { t: 'rule', formula: 'A(な)／N + で、…', vi: 'で thay cho です ở giữa câu.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~きれくて~~, ~~ゆうめくて~~ → **きれいで**, **ゆうめいで**. Hai từ này là tính từ な.',
        '~~{学生|がくせい}くて~~ → **{学生|がくせい}で**.',
        '~~しずかなで~~ → **しずかで**: な chỉ xuất hiện trước danh từ.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ V て chỉ cách làm — Làm V2 bằng cách V1' },
    {
      t: 'p',
      text: 'Hai việc có thể xảy ra **cùng lúc**: việc trước cho biết việc sau được làm **thế nào**. Bạn đã biết một ví dụ từ Bài 5: **あるいて{行|い}きます** (đi bộ tới).',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 て V2',
          vi: 'V2 bằng cách V1',
          examples: [
            { en: '{毎日|まいにち}あるいて{学校|がっこう}へ{行|い}きます。', ro: 'Mainichi aruite gakkō e ikimasu.', vi: 'Ngày nào tôi cũng đi bộ tới trường.' },
            { en: '{電車|でんしゃ}にのってかよっています。', ro: 'Densha ni notte kayotte imasu.', vi: 'Tôi đi lại bằng tàu điện.' },
            { en: 'えいがを{見|み}て、{日本語|にほんご}をべんきょうします。', ro: 'Eiga o mite, Nihongo o benkyō shimasu.', vi: 'Tôi học tiếng Nhật bằng cách xem phim.' },
            { en: 'いすにすわって{話|はな}しましょう。', ro: 'Isu ni suwatte hanashimashō.', vi: 'Mình ngồi xuống ghế nói chuyện nhé.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Phương tiện có hai cách nói: **バスで**{行|い}きます (gọn) ↔ **バスにのって**{行|い}きます (rõ hành động lên xe).',
        'Với cách làm thường không cần dấu phẩy: あるいて{行|い}きます, すわって{話|はな}します.',
      ],
    },
    { t: 'rule', formula: 'V1 て + V2', vi: 'V1 = cách thức. あるいて, のって, すわって, {見|み}て.' },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ どうやって, và まず・つぎに・それから・さいごに' },
    {
      t: 'p',
      text: '**どうやって** hỏi "bằng cách nào". Câu trả lời là một chuỗi て, hoặc nhiều câu ngắn có từ đánh dấu bước. Chỉ cách làm nên chọn kiểu câu ngắn: người nghe theo kịp hơn.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'どうやって V ますか',
          vi: 'V bằng cách nào?',
          examples: [
            { en: 'うえのまでどうやって{行|い}きますか。', ro: 'Ueno made dōyatte ikimasu ka.', vi: 'Tới Ueno đi thế nào?' },
            { en: 'このりょうりはどうやってつくりますか。', ro: 'Kono ryōri wa dōyatte tsukurimasu ka.', vi: 'Món này làm thế nào?' },
          ],
        },
        {
          formula: 'まず、… つぎに、… さいごに、…',
          vi: 'Đầu tiên … Tiếp theo … Cuối cùng …',
          examples: [
            { en: 'まず、やさいをきってください。', ro: 'Mazu, yasai o kitte kudasai.', vi: 'Đầu tiên hãy cắt rau.' },
            { en: 'つぎに、にくとやさいを{入|い}れてください。', ro: 'Tsugini, niku to yasai o irete kudasai.', vi: 'Tiếp theo cho thịt và rau vào.' },
            { en: 'さいごに、しおを{入|い}れます。', ro: 'Saigoni, shio o iremasu.', vi: 'Cuối cùng cho muối.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'すずき', role: 'b', text: 'このせんたくきはどうやってつかいますか。', ro: 'Kono sentakuki wa dōyatte tsukaimasu ka.', vi: 'Cái máy giặt này dùng thế nào nhỉ?' },
        { who: 'マイク', role: 'b', text: 'まず、ふくを{入|い}れて、お{金|かね}を{入|い}れてください。つぎに、あおいボタンをおします。', ro: 'Mazu, fuku o irete, okane o irete kudasai. Tsugini, aoi botan o oshimasu.', vi: 'Đầu tiên cho quần áo và cho tiền vào. Tiếp theo bấm nút xanh.' },
        { who: 'すずき', role: 'b', text: 'かんたんですね。', ro: 'Kantan desu ne.', vi: 'Dễ nhỉ.' },
      ],
    },
    {
      t: 'table',
      caption: 'Trợ từ của nhóm đi tàu',
      head: ['Động từ', 'Trợ từ', 'Ví dụ'],
      rows: [
        ['のります', '**に**', '{電車|でんしゃ}**に** のります'],
        ['おります', '**を**, hoặc nơi + **で**', '{電車|でんしゃ}**を** おります ／ しんじゅく**で** おります'],
        ['のりかえます', 'tuyến mới + **に**', 'ちかてつ**に** のりかえます'],
        ['つきます', '**に**', '{駅|えき}**に** つきます'],
        ['{出|で}ます', '**を**', '{駅|えき}**を** {出|で}ます'],
        ['わたります', '**を**', 'はし**を** わたります'],
      ],
    },
    { t: 'rule', formula: 'どうやって + V ますか', vi: 'Đáp bằng ～て、～ます hoặc まず／つぎに／さいごに.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{電車|でんしゃ}をのります~~ → **{電車|でんしゃ}にのります**.',
        'Hỏi đường bằng ~~どうですか~~ → **どうやって{行|い}きますか**. どうですか hỏi cảm nhận.',
        '~~つぎ、… さいご、…~~ trong văn viết nên đủ **つぎに、さいごに**.',
      ],
    },
    { t: 'h', text: 'Luyện ngữ pháp Bài 16' },
    {
      t: 'build',
      id: 'b16-np-ghep',
      title: 'Ghép câu — Bài 16',
      items: [
        { vi: 'Buổi sáng tôi dậy rồi rửa mặt.', chips: ['あさ', 'おきて、', 'かおを', 'あらいます。', 'おきます'], answer: ['あさ', 'おきて、', 'かおを', 'あらいます。'], ro: 'Asa okite, kao o araimasu.' },
        { vi: 'Tôi tới thư viện rồi mượn sách.', chips: ['としょかんへ', '{行|い}って、', '{本|ほん}を', 'かりました。', '{行|い}きました'], answer: ['としょかんへ', '{行|い}って、', '{本|ほん}を', 'かりました。'], ro: 'Toshokan e itte, hon o karimashita.' },
        { vi: 'Rửa tay xong rồi hãy ăn.', chips: ['{手|て}を', 'あらって', 'から、', '{食|た}べて', 'ください。', 'まで'], answer: ['{手|て}を', 'あらって', 'から、', '{食|た}べて', 'ください。'], ro: 'Te o aratte kara, tabete kudasai.' },
        { vi: 'Quán này rẻ và ngon.', chips: ['この{店|みせ}は', '{安|やす}くて、', 'おいしい', 'です。', '{安|やす}いで'], answer: ['この{店|みせ}は', '{安|やす}くて、', 'おいしい', 'です。'], ro: 'Kono mise wa yasukute, oishii desu.' },
        { vi: 'Khu này yên tĩnh và đẹp.', chips: ['このまちは', 'しずかで、', 'きれい', 'です。', 'しずかなで'], answer: ['このまちは', 'しずかで、', 'きれい', 'です。'], ro: 'Kono machi wa shizuka de, kirei desu.' },
        { vi: 'Kim là người Hàn Quốc và là sinh viên.', chips: ['キムさんは', 'かんこく{人|じん}', 'で、', '{大学生|だいがくせい}です。', 'くて'], answer: ['キムさんは', 'かんこく{人|じん}', 'で、', '{大学生|だいがくせい}です。'], ro: 'Kimu-san wa Kankokujin de, daigakusei desu.' },
        { vi: 'Tới Ueno đi thế nào?', chips: ['うえのまで', 'どうやって', '{行|い}きます', 'か。', 'どうです'], answer: ['うえのまで', 'どうやって', '{行|い}きます', 'か。'], ro: 'Ueno made dōyatte ikimasu ka.' },
        { vi: 'Hãy lên xe buýt rồi xuống trước ga.', chips: ['バスに', 'のって、', '{駅|えき}の{前|まえ}で', 'おりて', 'ください。', 'バスを'], answer: ['バスに', 'のって、', '{駅|えき}の{前|まえ}で', 'おりて', 'ください。'], ro: 'Basu ni notte, eki no mae de orite kudasai.' },
        { vi: 'Từ khi sang Nhật tới giờ đã ba tháng.', chips: ['{日本|にほん}へ', '{来|き}て', 'から、', '{三か月|さんかげつ}', 'です。', '{来|き}ました'], answer: ['{日本|にほん}へ', '{来|き}て', 'から、', '{三か月|さんかげつ}', 'です。'], ro: 'Nihon e kite kara, sankagetsu desu.' },
        { vi: 'Chị tôi cao và tóc dài.', chips: ['あねは', 'せが{高|たか}くて、', 'かみが', '{長|なが}いです。', '{高|たか}いで'], answer: ['あねは', 'せが{高|たか}くて、', 'かみが', '{長|なが}いです。'], ro: 'Ane wa se ga takakute, kami ga nagai desu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b16-np-dien',
      title: 'Điền từ hoặc dạng đúng (trong ngoặc là từ gốc)',
      kind: 'fill',
      items: [
        { q: '{歯|は}を ___、ねます。（みがきます）', answers: ['みがいて', '磨いて'], why: 'き → いて.' },
        { q: 'うちへ ___、テレビを{見|み}ました。（かえります）', answers: ['かえって', '帰って'], why: 'Nhóm I: り → って.' },
        { q: 'このへやは ___、あかるいです。（ひろい）', answers: ['ひろくて', '広くて'], why: 'Tính từ い: い → くて.' },
        { q: 'あにはまじめ ___、やさしいです。', answers: ['で'], why: 'Tính từ な → で.' },
        { q: 'あたまが ___、かっこいいです。（いい）', answers: ['よくて', '良くて'], why: 'いい → よくて.' },
        { q: '{電車|でんしゃ} ___ のって、{大学|だいがく}へ{行|い}きます。', answers: ['に'], why: 'のります đi với に.' },
        { q: 'しゅくだいをして ___、あそびに{行|い}きます。', answers: ['から'], why: 'Xong rồi mới → てから.' },
        { q: '「___ つくりますか。」「まず、やさいをきります。」', answers: ['どうやって'], why: 'Hỏi cách làm.' },
        { q: 'マイクさんはアメリカ{人|じん} ___、{学生|がくせい}です。', answers: ['で'], why: 'Danh từ → で.' },
        { q: 'つぎの{駅|えき}で{電車|でんしゃ}を ___ ください。（おります）', answers: ['おりて', '降りて'], why: 'Nhóm II đặc biệt: おりて.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi dậy, ăn sáng rồi đi làm":', options: ['おきますとあさごはんを{食|た}べますと{会社|かいしゃ}へ{行|い}きます。', 'おきて、あさごはんを{食|た}べて、{会社|かいしゃ}へ{行|い}きます。', 'おきました、{食|た}べました、{行|い}きます。', '{会社|かいしゃ}へ{行|い}って、{食|た}べて、おきます。'], correct: 1, why: 'Nối động từ bằng て, thứ tự nói là thứ tự xảy ra.' },
        { q: '"Rẻ nhưng dở":', options: ['{安|やす}くてまずいです。', '{安|やす}いでまずいです。', '{安|やす}いからまずいです。', '{安|やす}いですが、まずいです。'], correct: 3, why: 'Hai ý ngược nhau → が.' },
        { q: '"Ăn cơm **xong rồi** mới học bài": ごはんを ___、べんきょうします。', options: ['{食|た}べてから', '{食|た}べましたから', '{食|た}べますから', '{食|た}べるから'], correct: 0, why: 'Xong việc trước → てから. ～ましたから là "vì đã …".' },
        { q: 'Câu nào **SAI**?', options: ['このへやはきれいで、ひろいです。', 'このへやはひろくて、きれいです。', 'このへやはきれくて、ひろいです。', 'このへやはひろくて、あかるいです。'], correct: 2, why: 'きれい là tính từ な → きれいで.' },
        { q: '"Hôm qua tôi gặp bạn rồi xem phim":', options: ['きのう{友|とも}だちに{会|あ}って、えいがを{見|み}ました。', 'きのう{友|とも}だちに{会|あ}いましたて、えいがを{見|み}ました。', 'きのう{友|とも}だちに{会|あ}って、えいがを{見|み}ます。', 'きのう{友|とも}だちに会うて、えいがを{見|み}ました。'], correct: 0, why: 'Chỉ động từ cuối mang quá khứ.' },
        { q: 'Bạn đi học bằng cách đi bộ:', options: ['あるきます{学校|がっこう}へ{行|い}きます。', 'あるいて{学校|がっこう}へ{行|い}きます。', 'あるいてから{学校|がっこう}です。', 'あるくで{学校|がっこう}へ{行|い}きます。'], correct: 1, why: 'Cách thức → V て.' },
        { q: 'Hỏi cách tới bưu điện:', options: ['ゆうびんきょくまでどうですか。', 'ゆうびんきょくまでどうして{行|い}きますか。', 'ゆうびんきょくまでどうやって{行|い}きますか。', 'ゆうびんきょくまでどの{行|い}きますか。'], correct: 2, why: 'どうやって = bằng cách nào; どうして = vì sao.' },
        { q: '"Đổi sang tàu điện ngầm":', options: ['ちかてつをのりかえます。', 'ちかてつでのりかえます。', 'ちかてつがのりかえます。', 'ちかてつにのりかえます。'], correct: 3, why: 'Tuyến mới + に のりかえます.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b16-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 食後・午前中・一日中・小学生・中学生・高校生・人気・花火',
  goal: 'Đọc 8 từ ghép làm từ chữ N5 đã học, đọc trôi thể て nối tiếp nhau trong câu dài, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        'Tiếp tục như Bài 15: **không thêm chữ mới**, đọc chữ cũ trong từ ghép và trong câu dài hơn.',
        '**{中|なか}** có thêm một âm: **じゅう** = suốt, khắp ({一日中|いちにちじゅう}). Âm **ちゅう** = trong khoảng ({午前中|ごぜんちゅう}).',
        'Ba cấp học **小・{中|なか}・高** ghép với {学生|がくせい}／校生.',
        'Ba chữ N4 gặp trong từ của bài được ghi riêng ở cuối: nhận mặt là đủ.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['食後', 'THỰC HẬU', '{食後|しょくご}', 'sau bữa ăn', '{食|た}べます · {後|うし}ろ'],
        ['午前中', 'NGỌ TIỀN TRUNG', '{午前中|ごぜんちゅう}', 'trong buổi sáng', '{午前|ごぜん} · {中|なか}'],
        ['一日中', 'NHẤT NHẬT TRUNG', '{一日中|いちにちじゅう}', 'suốt cả ngày', '{一日|いちにち} · {中|なか}'],
        ['小学生', 'TIỂU HỌC SINH', '{小学生|しょうがくせい}', 'học sinh tiểu học', '{小|ちい}さい · {学生|がくせい}'],
        ['中学生', 'TRUNG HỌC SINH', '{中学生|ちゅうがくせい}', 'học sinh cấp hai', '{中|なか} · {学生|がくせい}'],
        ['高校生', 'CAO HIỆU SINH', '{高校生|こうこうせい}', 'học sinh cấp ba', '{高|たか}い · {学校|がっこう}'],
        ['人気', 'NHÂN KHÍ', '{人気|にんき}', 'được ưa chuộng', '{人|ひと} · {元気|げんき}'],
        ['花火', 'HOA HOẢ', '{花火|はなび}', 'pháo hoa', '{花|はな} · {火|ひ}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**食後** ↔ **食前** (しょくぜん, trước bữa ăn): hai từ in trên túi thuốc.',
        '**高校生** là **こうこうせい**, không có chữ 学. Trường cấp ba là 高校 (こうこう), rút từ 高等{学校|がっこう}.',
        '**花火** đọc kun cả cụm: はな + ひ, và ひ biến thành **び**.',
        '**人気** đọc **にんき**. {人|ひと} có hai âm on: **ニン** ({人気|にんき}, {三人|さんにん}) và **ジン** ({日本人|にほんじん}).',
        '**{人気|にんき}があります** = được nhiều người thích: このまんがは{人気|にんき}があります.',
      ],
    },
    {
      t: 'note',
      title: '{中|なか}: なか, ちゅう hay じゅう?',
      items: [
        '**なか** khi đứng một mình: へやの**{中|なか}**.',
        '**ちゅう** = đang, trong khoảng: {電話|でんわ}**{中|なか}**, {午前|ごぜん}**{中|なか}**.',
        '**じゅう** = suốt, khắp: {一日|いちにち}**{中|なか}** (cả ngày), {日本|にほん}**{中|なか}** (にほんじゅう, khắp nước Nhật).',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['起', 'KHỞI', 'おきます → {起|お}きます', 'chữ N4, nhận mặt là đủ'],
        ['作', 'TÁC', 'つくります → {作|つく}ります', 'chữ N4, nhận mặt là đủ'],
        ['着', 'TRỨ', 'つきます → {着|つ}きます · きます → {着|き}ます', 'chữ N4, nhận mặt là đủ. Một chữ, hai động từ: tới nơi, mặc'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**一日** đọc **いちにち** (một ngày) hoặc **ついたち** (ngày mùng 1). {一日中|いちにちじゅう} luôn là いちにちじゅう.',
        '**小学生** đọc **しょう**, không đọc ~~ちいがくせい~~.',
        '**{行|い}って** (いって) ↔ **{来|き}て** (きて) ↔ **{出|で}て** (でて): trong câu nối dài rất dễ vấp.',
        '**午** (ngọ) ↔ **牛** (con bò, N4): 牛 có nét sổ nhô lên trên.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b16-kj-doc',
      title: 'Đọc to — câu nối dài và từ ghép',
      note: 'Đọc cả câu không nhìn furigana, một hơi tới dấu phẩy rồi nghỉ.',
      items: [
        { text: 'おとうとは{中学生|ちゅうがくせい}です。', ro: 'Otōto wa chūgakusei desu.', vi: 'Em trai tôi là học sinh cấp hai.' },
        { text: 'いもうとは{小学生|しょうがくせい}で、かわいいです。', ro: 'Imōto wa shōgakusei de, kawaii desu.', vi: 'Em gái tôi là học sinh tiểu học và dễ thương.' },
        { text: 'あには{高校生|こうこうせい}です。', ro: 'Ani wa kōkōsei desu.', vi: 'Anh tôi là học sinh cấp ba.' },
        { text: '{食後|しょくご}におちゃを{飲|の}みます。', ro: 'Shokugo ni ocha o nomimasu.', vi: 'Sau bữa ăn tôi uống trà.' },
        { text: '{午前中|ごぜんちゅう}はうちにいます。', ro: 'Gozenchū wa uchi ni imasu.', vi: 'Trong buổi sáng tôi ở nhà.' },
        { text: 'きのうは{一日中|いちにちじゅう}{雨|あめ}でした。', ro: 'Kinō wa ichinichijū ame deshita.', vi: 'Hôm qua mưa suốt cả ngày.' },
        { text: 'この{店|みせ}は{安|やす}くて、{人気|にんき}があります。', ro: 'Kono mise wa yasukute, ninki ga arimasu.', vi: 'Quán này rẻ và được ưa chuộng.' },
        { text: 'なつに{花火|はなび}を{見|み}ました。', ro: 'Natsu ni hanabi o mimashita.', vi: 'Mùa hè tôi đã xem pháo hoa.' },
        { text: '{駅|えき}へ{行|い}って、{電車|でんしゃ}にのります。', ro: 'Eki e itte, densha ni norimasu.', vi: 'Tôi tới ga rồi lên tàu.' },
        { text: '{手|て}をあらって、{食|た}べます。', ro: 'Te o aratte, tabemasu.', vi: 'Tôi rửa tay rồi ăn.' },
        { text: '{友|とも}だちに{会|あ}って、{話|はな}しました。', ro: 'Tomodachi ni atte, hanashimashita.', vi: 'Tôi gặp bạn rồi nói chuyện.' },
        { text: '{本|ほん}を{買|か}って、{読|よ}みました。', ro: 'Hon o katte, yomimashita.', vi: 'Tôi mua sách rồi đọc.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**食後**', options: ['たべご', 'しょくご', 'しょくぜん', 'しょっこう'], correct: 1, why: '食 ショク + 後 ゴ = しょくご. しょくぜん là 食前 (trước bữa ăn).' },
        { q: '**一日中**', options: ['いちにちなか', 'ついたちちゅう', 'いちにちじゅう', 'いちにちちゅう'], correct: 2, why: 'Suốt cả ngày → じゅう.' },
        { q: '**午前中**', options: ['ごぜんちゅう', 'ごぜんなか', 'ごぜんじゅう', 'ごごちゅう'], correct: 0, why: 'Trong buổi sáng → ちゅう.' },
        { q: '**高校生**', options: ['こうがくせい', 'たかこうせい', 'こうこせい', 'こうこうせい'], correct: 3, why: '高 コウ + 校 コウ + 生 セイ. Hai trường âm liền nhau.' },
        { q: '**人気**', options: ['じんき', 'にんき', 'ひとき', 'げんき'], correct: 1, why: '人 ở đây đọc ニン. げんき là 元気.' },
        { q: '**花火**', options: ['はなび', 'はなひ', 'かか', 'はなか'], correct: 0, why: 'はな + ひ → はな**び**.' },
        { q: '「あさ、友だちに **あって**、学校へ行きます。」', options: ['合って', '行って', '見って', '会って'], correct: 3, why: 'Gặp người → 会って.' },
        { q: 'Học sinh tiểu học là:', options: ['少学生', '中学生', '小学生', '大学生'], correct: 2, why: '小 (nhỏ) mới đúng. 少 là ít.' },
      ],
    },
    {
      t: 'write',
      id: 'b16-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 後・午・校・気・花・火. Chú ý 後 có bộ 彳 bên trái; 午 nét sổ không nhô lên đầu; 校 bên phải là 交; 火 viết hai chấm trước, chữ 人 sau.',
      chars: ['後', '午', '校', '気', '花', '火'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b16-nghe',
  kind: 'listening',
  title: 'Nghe: việc nào trước, đi bằng cách nào, người nào trong ảnh?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: thứ tự các việc, đường đi và ga đổi tàu, đặc điểm của một người.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Đề hỏi thứ tự thì ghi số ①②③ cạnh từng việc. Nghe **てから** là biết việc trước phải xong.',
        'Đề hay cài bẫy: nói việc B trước, rồi mới bảo "**まず** A". Chờ nghe hết rồi mới đánh số.',
        'Tả người: ghi hai cột **tóc** và **chiều cao**.',
      ],
    },
    {
      t: 'listen',
      id: 'b16-nghe-1',
      title: 'Bài nghe 1 — Hôm nay làm gì trước? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike làm việc gì **đầu tiên**?". Đánh số ①②③ trong lúc nghe.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'マイクさん、{今日|きょう}はしゅくだいがありますよ。', ro: 'Maiku-san, kyō wa shukudai ga arimasu yo.', vi: 'Mike này, hôm nay có bài tập đấy.' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。{先生|せんせい}、うちへかえってからします。', ro: 'Hai. Sensei, uchi e kaette kara shimasu.', vi: 'Vâng. Em về nhà rồi làm ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'まず、としょかんへ{行|い}って、この{本|ほん}をかりてください。うちにはありませんから。', ro: 'Mazu, toshokan e itte, kono hon o karite kudasai. Uchi ni wa arimasen kara.', vi: 'Trước hết em tới thư viện mượn quyển sách này đã. Vì ở nhà em không có.' },
        { who: 'マイク', voice: 'ja-nam', text: '{分|わ}かりました。{本|ほん}を{読|よ}んでから、しゅくだいを{書|か}きますね。', ro: 'Wakarimashita. Hon o yonde kara, shukudai o kakimasu ne.', vi: 'Em hiểu rồi. Em đọc sách xong rồi viết bài ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ええ。あしたの{午前中|ごぜんちゅう}に{出|だ}してください。', ro: 'Ē. Ashita no gozenchū ni dashite kudasai.', vi: 'Ừ. Em nộp trong buổi sáng mai nhé.' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい、{分|わ}かりました。', ro: 'Hai, wakarimashita.', vi: 'Vâng, em nhớ rồi ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mike làm gì đầu tiên?', options: ['Về nhà ngay sau giờ học', 'Tới thư viện mượn sách', 'Viết bài tập', 'Đọc sách'], correct: 1, why: 'まず、としょかんへ{行|い}って、この{本|ほん}をかりてください.' },
        { q: 'Thứ tự đúng là gì?', options: ['viết bài → mượn sách → đọc', 'đọc → mượn sách → viết bài', 'mượn sách → đọc → viết bài', 'viết bài → đọc → mượn sách'], correct: 2, why: '{本|ほん}を{読|よ}んでから、しゅくだいを{書|か}きます.' },
        { q: 'Mike phải nộp bài khi nào?', options: ['Chiều mai', 'Tối nay', 'Tuần sau', 'Sáng mai'], correct: 3, why: 'あしたの{午前中|ごぜんちゅう}に{出|だ}してください.' },
      ],
    },
    {
      t: 'listen',
      id: 'b16-nghe-2',
      title: 'Bài nghe 2 — Đi tới bảo tàng (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Đổi tàu ở **đâu**, xuống ở **đâu**?". Tên ga trong bài là tên đặt ra: **みなみまち**, **さくらまち**.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'すみません、さくらびじゅつかんまでどうやって{行|い}きますか。', ro: 'Sumimasen, Sakura Bijutsukan made dōyatte ikimasu ka.', vi: 'Xin lỗi, tới bảo tàng mỹ thuật Sakura đi thế nào ạ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ここで{電車|でんしゃ}にのって、みなみまちでおりてください。', ro: 'Koko de densha ni notte, Minamimachi de orite kudasai.', vi: 'Bạn lên tàu ở đây rồi xuống ở Minamimachi.' },
        { who: 'キム', voice: 'ja-nu', text: 'みなみまちですね。{駅|えき}からちかいですか。', ro: 'Minamimachi desu ne. Eki kara chikai desu ka.', vi: 'Minamimachi nhỉ. Có gần ga không ạ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいえ。みなみまちでちかてつにのりかえて、さくらまちでおります。', ro: 'Iie. Minamimachi de chikatetsu ni norikaete, Sakuramachi de orimasu.', vi: 'Không. Ở Minamimachi đổi sang tàu điện ngầm rồi xuống ở Sakuramachi.' },
        { who: 'キム', voice: 'ja-nu', text: 'それから、あるきますか。', ro: 'Sorekara, arukimasu ka.', vi: 'Sau đó đi bộ ạ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ええ。{駅|えき}を{出|で}て、はしをわたってください。はしのとなりです。', ro: 'Ē. Eki o dete, hashi o watatte kudasai. Hashi no tonari desu.', vi: 'Vâng. Ra khỏi ga thì đi qua cầu. Bảo tàng ở cạnh cầu.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Kim đổi tàu ở đâu?', options: ['Sakuramachi', 'Ở ga đầu tiên', 'Không phải đổi tàu', 'Minamimachi'], correct: 3, why: 'みなみまちでちかてつにのりかえて.' },
        { q: 'Ra khỏi ga Sakuramachi, Kim phải làm gì?', options: ['Lên xe buýt', 'Đi qua cầu', 'Rẽ phải ở góc đường', 'Đổi tàu lần nữa'], correct: 1, why: '{駅|えき}を{出|で}て、はしをわたってください.' },
        { q: 'Bảo tàng ở đâu?', options: ['Cạnh ga Minamimachi', 'Trong ga Sakuramachi', 'Cạnh cây cầu', 'Trước ga tàu điện ngầm'], correct: 2, why: 'はしのとなりです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b16-nghe-3',
      title: 'Bài nghe 3 — Ai là chị của Tanaka? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Trong ảnh có ba người phụ nữ, **ai là chị** của Tanaka?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'たなかさん、しゃしんを{見|み}てもいいですか。', ro: 'Tanaka-san, shashin o mite mo ii desu ka.', vi: 'Tanaka ơi, mình xem ảnh được không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'どうぞ。{先週|せんしゅう}のパーティーです。あねもいますよ。', ro: 'Dōzo. Senshū no pātī desu. Ane mo imasu yo.', vi: 'Bạn xem đi. Bữa tiệc tuần trước đấy. Có cả chị mình.' },
        { who: 'ラン', voice: 'ja-nu', text: 'おねえさんはこの{人|ひと}ですか。せが{高|たか}くて、かみが{長|なが}いですね。', ro: 'Onēsan wa kono hito desu ka. Se ga takakute, kami ga nagai desu ne.', vi: 'Chị bạn là người này à? Cao và tóc dài nhỉ.' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいえ、それは{友|とも}だちです。あねはせがひくくて、かみがみじかいです。', ro: 'Iie, sore wa tomodachi desu. Ane wa se ga hikukute, kami ga mijikai desu.', vi: 'Không, đó là bạn. Chị mình thấp và tóc ngắn.' },
        { who: 'ラン', voice: 'ja-nu', text: 'あ、この{人|ひと}ですね。めがねをかけていますか。', ro: 'A, kono hito desu ne. Megane o kakete imasu ka.', vi: 'A, người này nhỉ. Chị có đeo kính không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ええ。あかるくて、おもしろい{人|ひと}です。', ro: 'Ē. Akarukute, omoshiroi hito desu.', vi: 'Có. Chị vui vẻ và thú vị lắm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Chị của Tanaka trông thế nào?', options: ['Cao, tóc dài, đeo kính', 'Thấp, tóc dài, không đeo kính', 'Cao, tóc ngắn, không đeo kính', 'Thấp, tóc ngắn, đeo kính'], correct: 3, why: 'せがひくくて、かみがみじかいです. Có đeo kính: ええ.' },
        { q: 'Người cao, tóc dài là ai?', options: ['Chị của Tanaka', 'Lan', 'Bạn của Tanaka', 'Mẹ của Tanaka'], correct: 2, why: 'いいえ、それは{友|とも}だちです.' },
        { q: 'Tính cách của chị Tanaka?', options: ['Vui vẻ, thú vị', 'Hiền, ít nói', 'Nghiêm túc, chăm chỉ', 'Yếu đuối'], correct: 0, why: 'あかるくて、おもしろい{人|ひと}です. あかるい nói về người = vui vẻ, cởi mở.' },
      ],
    },
    {
      t: 'listen',
      id: 'b16-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn muốn hỏi cách dùng máy bán vé. **Tình huống B**: con bạn vừa đi chơi về, tay bẩn, muốn ăn ngay.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'これはどうやってつかいますか。', ro: 'Kore wa dōyatte tsukaimasu ka.', vi: 'Cái này dùng thế nào ạ?' },
        { who: 'A-2', voice: 'ja-nu', text: 'これはどうしてつかいますか。', ro: 'Kore wa dōshite tsukaimasu ka.', vi: 'Vì sao lại dùng cái này?' },
        { who: 'A-3', voice: 'ja-nu', text: 'これをつかってもいいです。', ro: 'Kore o tsukatte mo ii desu.', vi: 'Dùng cái này cũng được.' },
        { who: 'B-1', voice: 'ja-nam', text: '{食|た}べてから、{手|て}をあらってください。', ro: 'Tabete kara, te o aratte kudasai.', vi: 'Ăn xong rồi hãy rửa tay.' },
        { who: 'B-2', voice: 'ja-nam', text: '{手|て}をあらってから、{食|た}べてください。', ro: 'Te o aratte kara, tabete kudasai.', vi: 'Rửa tay xong rồi hãy ăn.' },
        { who: 'B-3', voice: 'ja-nam', text: '{手|て}をあらって、{食|た}べました。', ro: 'Te o aratte, tabemashita.', vi: 'Tôi đã rửa tay rồi ăn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (hỏi cách dùng) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Bằng cách nào → どうやって. どうして là "vì sao".' },
        { q: 'Tình huống B (tay bẩn) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Rửa tay **xong rồi mới** ăn → あらってから、{食|た}べてください. Câu 1 ngược thứ tự.' },
      ],
    },
    {
      t: 'listen',
      id: 'b16-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: '{学校|がっこう}までどうやって{来|き}ますか。', ro: 'Gakkō made dōyatte kimasu ka.', vi: 'Bạn tới trường bằng cách nào?' },
        { who: 'Câu 2', voice: 'ja-nam', text: '{新|あたら}しいアパートはどうですか。', ro: 'Atarashii apāto wa dō desu ka.', vi: 'Căn hộ mới thế nào?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'きのうのよる、{何|なに}をしましたか。', ro: 'Kinō no yoru, nani o shimashita ka.', vi: 'Tối qua bạn làm gì?' },
        { who: 'Câu 4', voice: 'ja-nam', text: '{日本|にほん}へ{来|き}てから、どのくらいですか。', ro: 'Nihon e kite kara, dono kurai desu ka.', vi: 'Bạn sang Nhật được bao lâu rồi?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: {学校|がっこう}までどうやって{来|き}ますか。', options: ['{8時|はちじ}に{来|き}ます。', 'バスにのって{来|き}ます。', 'ええ、{来|き}ます。'], correct: 1, why: 'Hỏi cách đi → nêu phương tiện. {8時|はちじ}に trả lời "mấy giờ".' },
        { q: 'Câu 2: {新|あたら}しいアパートはどうですか。', options: ['{駅|えき}の{前|まえ}にあります。', 'はい、アパートです。', 'ひろくて、きれいです。'], correct: 2, why: 'Hỏi cảm nhận → tính từ.' },
        { q: 'Câu 3: きのうのよる、{何|なに}をしましたか。', options: ['しゅくだいをして、ねました。', 'しゅくだいをして、ねます。', 'しゅくだいをしてください。'], correct: 0, why: 'Hỏi quá khứ → động từ cuối là ました.' },
        { q: 'Câu 4: {日本|にほん}へ{来|き}てから、どのくらいですか。', options: ['{三月|さんがつ}です。', '{三か月|さんかげつ}です。', '{三|さん}かいです。'], correct: 1, why: 'Hỏi khoảng thời gian → {三か月|さんかげつ}. {三月|さんがつ} là tháng Ba.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b16-noi',
  kind: 'speaking',
  title: 'Nói: kể một ngày, chỉ cách đi, tả một người',
  goal: 'Đọc trôi 12 câu nối dài, rồi tự kể một ngày của mình, chỉ đường tới trường và tả một người trong gia đình.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Câu dài thì **nghỉ ở dấu phẩy**, ngay sau て. Không nghỉ giữa động từ.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": một ngày của bạn, cách tới trường, gia đình.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b16-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 16',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Sau て hơi lên giọng rồi nghỉ, người nghe biết là còn nói tiếp.',
      items: [
        { text: '{安|やす}くて、おいしいです。', ipa: 'yasukute, oishii desu', vi: 'Rẻ và ngon.' },
        { text: 'しずかで、きれいです。', ipa: 'shizuka de, kirei desu', vi: 'Yên tĩnh và đẹp.' },
        { text: 'どうやって{行|い}きますか。', ipa: 'dōyatte ikimasu ka', vi: 'Đi thế nào?' },
        { text: 'バスにのってください。', ipa: 'basu ni notte kudasai', vi: 'Hãy lên xe buýt.' },
        { text: 'つぎの{駅|えき}でおります。', ipa: 'tsugi no eki de orimasu', vi: 'Tôi xuống ở ga tiếp theo.' },
        { text: '{手|て}をあらって、{食|た}べます。', ipa: 'te o aratte, tabemasu', vi: 'Tôi rửa tay rồi ăn.' },
        { text: 'あねはせが{高|たか}くて、かみが{長|なが}いです。', ipa: 'ane wa se ga takakute, kami ga nagai desu', vi: 'Chị tôi cao và tóc dài.' },
        { text: 'うちへかえって、ねました。', ipa: 'uchi e kaette, nemashita', vi: 'Tôi về nhà rồi ngủ.' },
        { text: 'しんじゅくでのりかえてください。', ipa: 'shinjuku de norikaete kudasai', vi: 'Hãy đổi tàu ở Shinjuku.' },
        { text: 'しゅくだいをしてから、あそびます。', ipa: 'shukudai o shite kara, asobimasu', vi: 'Làm bài tập xong tôi mới chơi.' },
        { text: 'あさおきて、かおをあらって、でかけます。', ipa: 'asa okite, kao o aratte, dekakemasu', vi: 'Buổi sáng tôi dậy, rửa mặt rồi ra ngoài.' },
        { text: 'まず、カードを{入|い}れて、ボタンをおしてください。', ipa: 'mazu, kādo o irete, botan o oshite kudasai', vi: 'Đầu tiên hãy cho thẻ vào rồi bấm nút.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**のって** (lên xe) ↔ **ぬって**: miệng tròn, âm "ô" chứ không phải "u".',
        '**おりて** (xuống) ↔ **おいて** (đặt): ri và i. Đọc lướt chữ r là thành từ khác.',
        '**くて** đọc ngắn, chữ u gần như mất: yasu-kte, taka-kte.',
        '**せが{高|たか}い**: **se** ngắn, không kéo thành せい.',
        'Đừng thêm chữ "và" (そして) sau て: て đã là "rồi, và".',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về một ngày của bạn',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{毎日|まいにち}{何時|なんじ}におきますか。', ro: 'Mainichi nanji ni okimasu ka.', vi: 'Hằng ngày bạn dậy lúc mấy giờ?' },
        { who: 'Thí sinh', role: 'candidate', text: '{6時|ろくじ}におきて、シャワーをあびて、あさごはんを{食|た}べます。', ro: 'Rokuji ni okite, shawā o abite, asagohan o tabemasu.', vi: 'Em dậy lúc 6 giờ, tắm rồi ăn sáng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{学校|がっこう}までどうやって{行|い}きますか。', ro: 'Gakkō made dōyatte ikimasu ka.', vi: 'Bạn tới trường bằng cách nào?' },
        { who: 'Thí sinh', role: 'candidate', text: 'バスにのって、{駅|えき}の{前|まえ}でおります。それから、{5分|ごふん}あるきます。', ro: 'Basu ni notte, eki no mae de orimasu. Sorekara, gofun arukimasu.', vi: 'Em đi xe buýt, xuống trước ga. Rồi đi bộ 5 phút ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'うちへかえってから、{何|なに}をしますか。', ro: 'Uchi e kaette kara, nani o shimasu ka.', vi: 'Về nhà xong bạn làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'しゅくだいをして、ばんごはんをつくります。', ro: 'Shukudai o shite, bangohan o tsukurimasu.', vi: 'Em làm bài tập rồi nấu bữa tối ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'ごかぞくはどんな{人|ひと}ですか。', ro: 'Gokazoku wa donna hito desu ka.', vi: 'Gia đình bạn là người thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{母|はは}はやさしくて、りょうりが{上手|じょうず}です。', ro: 'Haha wa yasashikute, ryōri ga jōzu desu.', vi: 'Mẹ em hiền và nấu ăn giỏi ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Kể một ngày: **ba việc một câu**, rồi chấm câu, mở câu sau bằng それから.',
        'Chỉ đường đi tàu: **[lên]にのって、[ga]で[xuống]。[ga]から[đi bộ mấy phút]です。**',
        'Tả người: ngoại hình trước (せ, かみ), tính cách sau (やさしい, まじめ). Mỗi phần nối bằng て/で.',
        'Quên một từ thì nói câu ngắn lại, đừng dừng giữa chừng sau て.',
      ],
    },
    {
      t: 'speak',
      id: 'b16-noi-ghi-am',
      part: '1',
      questions: [
        'あさ おきて から、なにを しますか。',
        'がっこう や かいしゃ まで どうやって いきますか。',
        'きのうの よる、なにを しましたか。',
        'おかあさんは どんな ひと ですか。',
        'あなたの まちは どんな まち ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b16-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 16 — dịch, nối câu, ghép câu, đọc hiểu',
  goal: 'Tự viết câu nối nhiều việc, câu てから, câu tả người; đọc hiểu nhật ký một ngày đi chơi.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: て, てから hay から; くて hay で; trợ từ khi đi tàu.',
        '**Ghép câu** 6 câu và **đọc hiểu** nhật ký của Kim.',
      ],
    },
    {
      t: 'quiz',
      id: 'b16-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'V1 て、V2 · V1 て から、V2 · A(い) くて · A(な)／N で · どうやって V ます か',
      items: [
        { q: 'Tôi rửa tay rồi ăn cơm.', answers: ans('{手|て}をあらって、ごはんを{食|た}べます。', 'わたしは{手|て}をあらって、ごはんを{食|た}べます。'), hint: '手, あらいます, ごはん', why: 'Nối động từ bằng て.' },
        { q: 'Hôm qua tôi gặp bạn rồi xem phim.', answers: ans('きのう{友|とも}だちに{会|あ}って、えいがを{見|み}ました。', 'きのう、{友|とも}だちに{会|あ}って、えいがを{見|み}ました。', 'きのうは{友|とも}だちに{会|あ}って、えいがを{見|み}ました。'), hint: 'きのう, 友だち, 会います, えいが', why: 'Chỉ động từ cuối mang quá khứ.' },
        { q: 'Làm bài tập xong tôi mới chơi game.', answers: ans('しゅくだいをしてから、ゲームをします。'), hint: 'しゅくだい, から, ゲーム', why: 'Xong rồi mới → てから.' },
        { q: 'Quán này rẻ và ngon.', answers: ans('この{店|みせ}は{安|やす}くて、おいしいです。'), hint: 'この, 店, 安い, おいしい' },
        { q: 'Phòng của tôi yên tĩnh và sạch.', answers: ans('わたしのへやはしずかで、きれいです。'), hint: 'へや, しずか, きれい', why: 'Tính từ な → で.' },
        { q: 'Kim là người Hàn Quốc và là sinh viên.', answers: ans('キムさんはかんこく{人|じん}で、{大学生|だいがくせい}です。', 'キムさんはかんこく{人|じん}で、{学生|がくせい}です。'), hint: 'かんこく人, 大学生', why: 'Danh từ → で.' },
        { q: 'Tới Shinjuku đi thế nào?', answers: ans('しんじゅくまでどうやって{行|い}きますか。', 'しんじゅくへどうやって{行|い}きますか。', 'しんじゅくにはどうやって{行|い}きますか。', 'どうやってしんじゅくへ{行|い}きますか。', 'しんじゅくにどうやって{行|い}きますか。', 'しんじゅくへはどうやって{行|い}きますか。'), hint: 'しんじゅく, まで, どうやって' },
        { q: 'Hãy lên xe buýt rồi xuống trước ga.', answers: ans('バスにのって、{駅|えき}の{前|まえ}でおりてください。'), hint: 'バス, のります, 駅の前, おります' },
        { q: 'Chị tôi cao và tóc dài.', answers: ans('あねはせが{高|たか}くて、かみが{長|なが}いです。'), hint: 'あね, せ, 高い, かみ, 長い' },
        { q: 'Đầu tiên hãy bấm nút này.', answers: ans('まず、このボタンをおしてください。', 'まずこのボタンをおしてください。'), hint: 'まず, ボタン, おします' },
        { q: 'Tôi đi bộ tới trường.', answers: ans('あるいて{学校|がっこう}へ{行|い}きます。', 'わたしはあるいて{学校|がっこう}へ{行|い}きます。', '{学校|がっこう}へあるいて{行|い}きます。', 'あるいて{学校|がっこう}に{行|い}きます。', '{学校|がっこう}まであるいて{行|い}きます。', '{学校|がっこう}にあるいて{行|い}きます。'), hint: 'あるきます, 学校' },
        { q: 'Từ khi sang Nhật tới giờ đã ba tháng.', answers: ans('{日本|にほん}へ{来|き}てから、{三か月|さんかげつ}です。', '{日本|にほん}に{来|き}てから、{三か月|さんかげつ}です。'), hint: '日本, 来ます, から, 三か月' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'きのうはデパートへ ___、くつを{買|か}いました。', options: ['{行|い}きて', '{行|い}きました', '行くて', '{行|い}って'], correct: 3, why: 'Nối việc → て; {行|い}きます → {行|い}って.' },
        { q: 'このりんごは ___、おいしいです。', options: ['あまくて', 'あまいで', 'あまで', 'あまいくて'], correct: 0, why: 'Tính từ い: い → くて.' },
        { q: 'やまだ{先生|せんせい}はしんせつ ___、おもしろい{先生|せんせい}です。', options: ['くて', 'な', 'で', 'と'], correct: 2, why: 'Tính từ な → で.' },
        { q: 'ばんごはんを ___、テレビを{見|み}ます。', options: ['{食|た}べましたから', '{食|た}べてから', '{食|た}べますまで', '{食|た}べから'], correct: 1, why: '"Ăn xong rồi" → てから.' },
        { q: 'バス ___ のって、びょういんへ{行|い}きます。', options: ['を', 'で', 'に', 'へ'], correct: 2, why: 'のります đi với に.' },
        { q: '{雨|あめ}がふっています ___、うちにいます。', options: ['から', 'て', 'てから', 'で'], correct: 0, why: '"Vì trời đang mưa" → ます + から (lý do).' },
        { q: 'つぎの{駅|えき}で{電車|でんしゃ} ___ おりてください。', options: ['に', 'を', 'へ', 'が'], correct: 1, why: 'Rời khỏi xe → を.' },
        { q: 'このカメラは{小|ちい}さいです ___、{高|たか}いです。', options: ['くて', 'で', 'と', 'が'], correct: 3, why: 'Nhỏ **nhưng** đắt: hai ý ngược → が.' },
        { q: '「このかんじは ___ {書|か}きますか。」「ここから{書|か}いてください。」', options: ['どうやって', 'どうして', 'どれ', 'どんな'], correct: 0, why: 'Hỏi cách viết → どうやって.' },
        { q: 'マイクさんはせが ___、かっこいいです。', options: ['{高|たか}いで', '高で', '{高|たか}くて', '{高|たか}いくて'], correct: 2, why: '{高|たか}い → {高|たか}くて.' },
        { q: '{手|て}を ___ から、りょうりをつくってください。', options: ['あらいます', 'あらって', 'あらい', 'あらった'], correct: 1, why: 'から "sau khi" đứng sau thể て.' },
        { q: 'しんじゅくでちかてつ ___ のりかえます。', options: ['を', 'が', 'と', 'に'], correct: 3, why: 'Đổi sang tuyến nào → に.' },
      ],
    },
    {
      t: 'build',
      id: 'b16-bt-ghep',
      title: 'Ghép câu — nối việc, tả người',
      items: [
        { vi: 'Tôi về nhà rồi thay quần áo.', chips: ['うちへ', 'かえって、', 'ふくを', 'きがえます。', 'かえります'], answer: ['うちへ', 'かえって、', 'ふくを', 'きがえます。'], ro: 'Uchi e kaette, fuku o kigaemasu.' },
        { vi: 'Hãy ra khỏi ga rồi qua cầu.', chips: ['{駅|えき}を', '{出|で}て、', 'はしを', 'わたって', 'ください。', '{駅|えき}に'], answer: ['{駅|えき}を', '{出|で}て、', 'はしを', 'わたって', 'ください。'], ro: 'Eki o dete, hashi o watatte kudasai.' },
        { vi: 'Rút tiền xong tôi đi mua sắm.', chips: ['お{金|かね}を', 'おろして', 'から、', '{買|か}いもの', 'します。', 'まで'], answer: ['お{金|かね}を', 'おろして', 'から、', '{買|か}いもの', 'します。'], ro: 'Okane o oroshite kara, kaimono shimasu.' },
        { vi: 'Bố tôi 55 tuổi, là bác sĩ.', chips: ['{父|ちち}は', '{55|ごじゅうご}さい', 'で、', 'いしゃです。', 'くて'], answer: ['{父|ちち}は', '{55|ごじゅうご}さい', 'で、', 'いしゃです。'], ro: 'Chichi wa gojūgosai de, isha desu.' },
        { vi: 'Phòng này sáng và rộng.', chips: ['このへやは', 'あかるくて、', 'ひろい', 'です。', 'あかるいで'], answer: ['このへやは', 'あかるくて、', 'ひろい', 'です。'], ro: 'Kono heya wa akarukute, hiroi desu.' },
        { vi: 'Buổi sáng tôi nghe đài và học tiếng Nhật.', chips: ['あさ、', 'ラジオを', '{聞|き}いて、', '{日本語|にほんご}を', 'べんきょうします。', '{聞|き}きます'], answer: ['あさ、', 'ラジオを', '{聞|き}いて、', '{日本語|にほんご}を', 'べんきょうします。'], ro: 'Asa, rajio o kiite, Nihongo o benkyō shimasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — キムさんのにっき (Nhật ký của Kim)',
      intro: 'Kim viết về ngày thứ Bảy. Đọc rồi trả lời câu hỏi. Từ mới: **あさくさ** = khu Asakusa ở Tokyo.',
      paras: [
        { label: '1', text: '{今日|きょう}は{天気|てんき}がよくて、あたたかかったです。ランさんといっしょにあさくさへ{行|い}きました。{10時|じゅうじ}に{駅|えき}のかいさつの{前|まえ}で{会|あ}って、{電車|でんしゃ}にのりました。' },
        { label: '2', text: 'あさくさは{人|ひと}が{多|おお}くて、にぎやかでした。まず、{大|おお}きいおてらを{見|み}て、しゃしんをたくさんとりました。それから、{小|ちい}さい{店|みせ}でおみやげを{買|か}いました。{店|みせ}の{人|ひと}はしんせつで、おもしろかったです。' },
        { label: '3', text: '{買|か}いものをしてから、てんぷらを{食|た}べました。{安|やす}くて、とてもおいしかったです。ランさんは{三|みっ}つ、わたしは{五|いつ}つ{食|た}べました。' },
        { label: '4', text: 'おなかがいっぱいでしたから、{駅|えき}まであるいて{行|い}きました。{6時|ろくじ}にうちへかえって、おふろに{入|はい}って、このにっきを{書|か}いています。{少|すこ}しつかれましたが、たのしい{一日|いちにち}でした。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Hôm nay thời tiết đẹp và ấm. Mình cùng Lan đi Asakusa. Hai đứa gặp nhau lúc 10 giờ trước cổng soát vé ở ga rồi lên tàu.',
        '**2**: Asakusa đông người và náo nhiệt. Đầu tiên tụi mình xem ngôi chùa lớn, chụp nhiều ảnh. Sau đó mua quà ở một cửa hàng nhỏ. Người bán hàng tốt bụng và vui tính.',
        '**3**: Mua sắm xong tụi mình ăn tempura. Rẻ và rất ngon. Lan ăn ba cái, mình ăn năm cái.',
        '**4**: Vì no quá nên tụi mình đi bộ tới ga. 6 giờ mình về nhà, tắm rồi giờ đang viết nhật ký này. Hơi mệt nhưng là một ngày vui.',
        'Từ mới: **たのしい{一日|いちにち}** = một ngày vui ({一日|いちにち} đọc いちにち).',
      ],
    },
    {
      t: 'mcq',
      id: 'b16-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Kim và Lan gặp nhau ở đâu?', options: ['Trước cổng soát vé', 'Trước ngôi chùa', 'Trên tàu', 'Ở quán tempura'], correct: 0, why: '{駅|えき}のかいさつの{前|まえ}で{会|あ}って.' },
        { q: 'Ở Asakusa, việc gì làm **trước**?', options: ['Mua quà', 'Xem chùa', 'Ăn tempura', 'Đi bộ tới ga'], correct: 1, why: 'まず、{大|おお}きいおてらを{見|み}て. Mua quà rồi mới ăn: {買|か}いものをしてから.' },
        { q: 'Tempura thế nào?', options: ['Đắt nhưng ngon', 'Rẻ nhưng dở', 'Rẻ và rất ngon', 'Ít và đắt'], correct: 2, why: '{安|やす}くて、とてもおいしかったです.' },
        { q: 'Vì sao hai người đi bộ tới ga?', options: ['Vì không có xe buýt', 'Vì hết tiền', 'Vì ga rất gần', 'Vì no quá'], correct: 3, why: 'おなかがいっぱいでしたから.' },
        { q: 'Khi viết những dòng này, Kim đã làm gì rồi?', options: ['Đang ở trên tàu', 'Chưa về nhà', 'Đã tắm', 'Đang ăn tối'], correct: 2, why: 'うちへかえって、おふろに{入|はい}って、このにっきを{書|か}いています.' },
      ],
    },
  ],
};

export const BAI_16: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
