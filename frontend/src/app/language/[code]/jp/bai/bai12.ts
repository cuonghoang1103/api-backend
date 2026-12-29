/**
 * KHOÁ JP · Bài 12 — Quá khứ & so sánh: N／A(な) でした, A(い) ～かったです／～くなかったです, どうでしたか,
 * A は B より, どちらが, ～のほうが, いちばん, ずっと・もっと・どちらも・おなじ (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 8 (tính từ い・な ở hiện tại) và Bài 10 (中): cùng hai nhóm đó ở quá khứ, rồi đem so sánh.
 * ほど～ない để cấp sau; nối tính từ (～くて) để Bài 16.
 *
 * Chữ viết: chữ Hán N5 có furigana ({空|そら}, {白|しろ}い, {高|たか}かったです);
 * từ có chữ ngoài N5 viết kana (はる, あき, りょこう, いちばん).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) · てんいん (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng các dạng phủ định cùng nghĩa ở hiện tại và quá khứ.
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
      // じゃありませんでした ≈ じゃなかったです · くなかったです ≈ くありませんでした · くないです ≈ くありません
      for (const x of [
        b,
        b.replace(/じゃありませんでした/g, 'じゃなかったです'),
        b.replace(/じゃありません(?!でした)/g, 'じゃないです'),
        b.replace(/くなかったです/g, 'くありませんでした'),
        b.replace(/くないです/g, 'くありません'),
      ]) {
        out.add(x);
        out.add(x.replace(/じゃ(あり|ない|なか)/g, 'では$1'));
      }
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b12-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: りょこうは どうでしたか・どちらが はやいですか・いつが いちばん すきですか',
  goal: 'Kể một chuyến đi đã qua bằng tính từ quá khứ, so sánh hai thứ để chọn, và nói mình thích cái gì nhất.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 12 — hôm nay học gì',
      items: [
        'Tính từ **い** ở quá khứ: bỏ い, thêm **かったです** → たのし**かったです**.',
        'Tính từ **な** và danh từ ở quá khứ: thêm **でした** → しずか**でした**, {雨|あめ}**でした**.',
        'Hỏi cảm nhận về việc đã qua: **どうでしたか**.',
        'So sánh hai thứ: **A は B より** ～ · hỏi chọn: **A と B と どちらが** ～か → **A のほうが** ～.',
        'Nhất trong nhóm: **～の{中|なか}で N が いちばん** ～.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 12 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Tanaka hỏi chuyến đi', 'Kể thời tiết, khách sạn, cảnh vật của chuyến đi đã qua.', 'どうでしたか, たのしかったです, {雨|あめ}でした'],
        ['2. Mike chọn tàu hay xe buýt', 'So nhanh chậm, đắt rẻ rồi khuyên nên chọn cái nào.', 'どちらがいいですか, ～のほうが, ～より'],
        ['3. Cô giáo hỏi cả lớp', 'Nói mùa mình thích nhất và lý do.', 'いつがいちばんすきですか'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: tiếng Việt không chia tính từ theo thời gian. "Hôm qua **vui**" và "hôm nay **vui**" dùng cùng một chữ. Tiếng Nhật thì **chính tính từ phải đổi đuôi**. Vì vậy mỗi khi kể chuyện đã qua, hãy tập kiểm tra cả câu: động từ ました, tính từ **かったです** hoặc **でした**.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Chuyến đi Kyoto: りょこうはどうでしたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Cuối tuần Lan đi Kyoto. Sáng thứ Hai, Tanaka hỏi chuyện. Lan gặp một ngày mưa nhưng vẫn rất vui.',
    },
    {
      t: 'dialogue',
      title: 'Sáng thứ Hai',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさん、{京都|きょうと}のりょこうはどうでしたか。', ro: 'Ran-san, Kyōto no ryokō wa dō deshita ka.', vi: 'Lan, chuyến đi Kyoto thế nào?' },
        { who: 'ラン', role: 'a', text: 'とてもたのしかったです。', ro: 'Totemo tanoshikatta desu.', vi: 'Vui lắm.' },
        { who: 'たなか', role: 'b', text: '{天気|てんき}はよかったですか。', ro: 'Tenki wa yokatta desu ka.', vi: 'Thời tiết có đẹp không?' },
        { who: 'ラン', role: 'a', text: 'どようびは{雨|あめ}でした。でも、にちようびはいい{天気|てんき}でした。', ro: 'Doyōbi wa ame deshita. Demo, nichiyōbi wa ii tenki deshita.', vi: 'Thứ Bảy thì mưa. Nhưng Chủ nhật trời đẹp.' },
        { who: 'たなか', role: 'b', text: '{人|ひと}は{多|おお}かったですか。', ro: 'Hito wa ōkatta desu ka.', vi: 'Có đông người không?' },
        { who: 'ラン', role: 'a', text: 'はい、とても{多|おお}かったです。でも、あさのおてらはしずかでした。', ro: 'Hai, totemo ōkatta desu. Demo, asa no otera wa shizuka deshita.', vi: 'Có, đông lắm. Nhưng chùa buổi sáng thì yên tĩnh.' },
        { who: 'たなか', role: 'b', text: 'ホテルは{高|たか}かったですか。', ro: 'Hoteru wa takakatta desu ka.', vi: 'Khách sạn có đắt không?' },
        { who: 'ラン', role: 'a', text: 'いいえ、あまり{高|たか}くなかったです。へやもきれいでした。', ro: 'Iie, amari takakunakatta desu. Heya mo kirei deshita.', vi: 'Không, không đắt lắm. Phòng cũng sạch đẹp.' },
        { who: 'たなか', role: 'b', text: 'いいですね。ぼくも{行|い}きたいです。', ro: 'Ii desu ne. Boku mo ikitai desu.', vi: 'Thích nhỉ. Mình cũng muốn đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どうでしたか** hỏi cảm nhận về việc **đã xong**. Còn đang diễn ra thì どうですか (Bài 8).',
        '**たのしかったです**: たのしい bỏ い, thêm かった. **です giữ nguyên**, không đổi thành でした.',
        '**{雨|あめ}でした** ／ **いい{天気|てんき}でした**: danh từ thì です mới đổi thành **でした**.',
        '**よかったです** là quá khứ của **いい**. Không có ~~いかったです~~.',
        '**{高|たか}くなかったです** = đã không đắt. Lấy {高|たか}くない rồi đổi đuôi ない thành **なかった**.',
        '**{行|い}きたいです** = muốn đi. Mẫu ～たい học ở **Bài 13**, lúc này chỉ cần nghe hiểu.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'りょこうはどうでしたか。', ro: 'Ryokō wa dō deshita ka.', vi: 'Chuyến đi thế nào?' },
        { en: 'とてもたのしかったです。', ro: 'Totemo tanoshikatta desu.', vi: 'Rất vui.' },
        { en: 'どようびは{雨|あめ}でした。', ro: 'Doyōbi wa ame deshita.', vi: 'Thứ Bảy trời mưa.' },
        { en: '{人|ひと}が{多|おお}かったです。', ro: 'Hito ga ōkatta desu.', vi: 'Người đông.' },
        { en: 'おてらはしずかでした。', ro: 'Otera wa shizuka deshita.', vi: 'Chùa yên tĩnh.' },
        { en: 'ホテルはあまり{高|たか}くなかったです。', ro: 'Hoteru wa amari takakunakatta desu.', vi: 'Khách sạn không đắt lắm.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Chọn cách đi: しんかんせんのほうがはやいです' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tháng sau Mike đi Osaka. Mike hỏi Lan nên đi xe buýt hay tàu Shinkansen.',
    },
    {
      t: 'dialogue',
      title: 'Trong lớp, giờ nghỉ',
      lines: [
        { who: 'マイク', role: 'b', text: '{来月|らいげつ}、おおさかへ{行|い}きます。バスとしんかんせんとどちらがいいですか。', ro: 'Raigetsu, Ōsaka e ikimasu. Basu to shinkansen to dochira ga ii desu ka.', vi: 'Tháng sau mình đi Osaka. Xe buýt và Shinkansen, cái nào tốt hơn?' },
        { who: 'ラン', role: 'a', text: 'しんかんせんのほうがはやいですよ。{二時間|にじかん}{半|はん}ぐらいです。', ro: 'Shinkansen no hō ga hayai desu yo. Nijikan han gurai desu.', vi: 'Shinkansen nhanh hơn đấy. Khoảng hai tiếng rưỡi.' },
        { who: 'マイク', role: 'b', text: 'バスはどのくらいかかりますか。', ro: 'Basu wa dono kurai kakarimasu ka.', vi: 'Xe buýt mất bao lâu?' },
        { who: 'ラン', role: 'a', text: 'よるからあさまでかかります。', ro: 'Yoru kara asa made kakarimasu.', vi: 'Mất từ tối tới sáng.' },
        { who: 'マイク', role: 'b', text: 'しんかんせんはバスよりずっとはやいですね。', ro: 'Shinkansen wa basu yori zutto hayai desu ne.', vi: 'Shinkansen nhanh hơn xe buýt nhiều nhỉ.' },
        { who: 'ラン', role: 'a', text: 'ええ。でも、バスのほうがずっと{安|やす}いです。', ro: 'Ē. Demo, basu no hō ga zutto yasui desu.', vi: 'Ừ. Nhưng xe buýt rẻ hơn nhiều.' },
        { who: 'マイク', role: 'b', text: 'そうですね……。お{金|かね}があまりありませんから、バスで{行|い}きます。', ro: 'Sō desu ne…… Okane ga amari arimasen kara, basu de ikimasu.', vi: 'Để xem nào… Mình không có nhiều tiền nên sẽ đi xe buýt.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**A と B と どちらが** ～か: hỏi chọn một trong **hai**. どちら ở Bài 3 là "đâu, phía nào" (lịch sự); ở đây là "cái nào".',
        '**しんかんせんのほうが** = "phía Shinkansen thì (hơn)". Trả lời câu どちら luôn dùng **～のほうが**.',
        '**バスより** = **so với** xe buýt. より đứng ngay sau thứ **kém hơn**, thứ dùng làm mốc.',
        '**ずっとはやい** = nhanh hơn **hẳn, nhiều**. Chênh ít thì dùng **{少|すこ}し**.',
        '**そうですね……** kéo dài giọng = "để xem nào", đang nghĩ. Khác với そうですね dứt khoát = "đúng vậy nhỉ".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'バスとしんかんせんとどちらがはやいですか。', ro: 'Basu to shinkansen to dochira ga hayai desu ka.', vi: 'Xe buýt và Shinkansen, cái nào nhanh hơn?' },
        { en: 'しんかんせんのほうがはやいです。', ro: 'Shinkansen no hō ga hayai desu.', vi: 'Shinkansen nhanh hơn.' },
        { en: 'しんかんせんはバスよりはやいです。', ro: 'Shinkansen wa basu yori hayai desu.', vi: 'Shinkansen nhanh hơn xe buýt.' },
        { en: 'バスのほうがずっと{安|やす}いです。', ro: 'Basu no hō ga zutto yasui desu.', vi: 'Xe buýt rẻ hơn nhiều.' },
        { en: 'バスで{行|い}きます。', ro: 'Basu de ikimasu.', vi: 'Tôi đi bằng xe buýt.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Mùa thích nhất: いつがいちばんすきですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trong giờ học, cô Yamada hỏi cả lớp thích mùa nào nhất, rồi hỏi Lan về khí hậu Việt Nam.',
    },
    {
      t: 'dialogue',
      title: 'Giờ học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'みなさん、きせつの{中|なか}でいつがいちばんすきですか。', ro: 'Minasan, kisetsu no naka de itsu ga ichiban suki desu ka.', vi: 'Các em, trong các mùa, em thích mùa nào nhất?' },
        { who: 'ラン', role: 'a', text: 'わたしはあきがいちばんすきです。すずしいですから。', ro: 'Watashi wa aki ga ichiban suki desu. Suzushii desu kara.', vi: 'Em thích mùa thu nhất ạ. Vì mát mẻ.' },
        { who: 'マイク', role: 'b', text: 'ぼくはふゆです。ゆきがだいすきです。', ro: 'Boku wa fuyu desu. Yuki ga daisuki desu.', vi: 'Em thì mùa đông. Em rất thích tuyết.' },
        { who: 'キム', role: 'c', text: 'わたしははるです。さくらがいちばんきれいですから。', ro: 'Watashi wa haru desu. Sakura ga ichiban kirei desu kara.', vi: 'Em thì mùa xuân. Vì hoa anh đào đẹp nhất ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさん、ハノイと{東京|とうきょう}とどちらがあついですか。', ro: 'Ran-san, Hanoi to Tōkyō to dochira ga atsui desu ka.', vi: 'Lan này, Hà Nội và Tokyo, nơi nào nóng hơn?' },
        { who: 'ラン', role: 'a', text: 'ハノイのほうがあついです。でも、{東京|とうきょう}のなつもとてもあつかったです。', ro: 'Hanoi no hō ga atsui desu. Demo, Tōkyō no natsu mo totemo atsukatta desu.', vi: 'Hà Nội nóng hơn ạ. Nhưng mùa hè ở Tokyo cũng rất nóng.' },
        { who: 'やまだ先生', role: 'c', text: 'そうですね。きょねんのなつはたいへんでしたね。', ro: 'Sō desu ne. Kyonen no natsu wa taihen deshita ne.', vi: 'Đúng vậy. Mùa hè năm ngoái vất vả nhỉ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**いつがいちばんすきですか**: mùa là thời gian nên hỏi bằng **いつ**. Đồ vật thì **{何|なに}が**, nơi chốn thì **どこが**, người thì **だれが**.',
        '**きせつの{中|なか}で** = trong các mùa. {中|なか} (Bài 10) mở rộng từ "bên trong cái hộp" sang "trong một nhóm".',
        '**ぼくはふゆです** = "tớ thì mùa đông". Đã rõ đang nói chuyện gì thì trả lời ngắn vậy là đủ.',
        '**とてもあつかったです**: mùa hè đã qua nên tính từ ở quá khứ.',
        '**たいへんでした**: たいへん là tính từ な → **でした**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'いつがいちばんすきですか。', ro: 'Itsu ga ichiban suki desu ka.', vi: 'Bạn thích mùa nào nhất?' },
        { en: 'あきがいちばんすきです。', ro: 'Aki ga ichiban suki desu.', vi: 'Tôi thích mùa thu nhất.' },
        { en: 'すずしいですから。', ro: 'Suzushii desu kara.', vi: 'Vì mát mẻ.' },
        { en: 'ハノイのほうがあついです。', ro: 'Hanoi no hō ga atsui desu.', vi: 'Hà Nội nóng hơn.' },
        { en: '{東京|とうきょう}のなつはとてもあつかったです。', ro: 'Tōkyō no natsu wa totemo atsukatta desu.', vi: 'Mùa hè ở Tokyo rất nóng.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Đổi です thay vì đổi tính từ: ~~たのしいでした~~ → **たのしかったです**.',
        'Gắn かった vào tính từ な: ~~しずかかったです~~, ~~きれかったです~~ → **しずかでした**, **きれいでした**.',
        'Quên phải chia quá khứ: ~~きのうはあついです~~ → **きのうはあつかったです**.',
        'Đặt より theo trật tự Việt "nhanh hơn xe buýt": ~~はやいよりバス~~ → **バスよりはやい**.',
        'Trả lời どちら mà thiếu ほう: ~~しんかんせんがはやいです~~ người nghe vẫn hiểu, nhưng câu chuẩn là **しんかんせんのほうがはやいです**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b12-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: mùa và thời tiết, tính từ mới, chuyến đi, món ăn để so sánh, từ so sánh',
  goal: 'Nhớ 53 từ: bốn mùa và thời tiết, 11 tính từ mới, từ kể chuyến đi, tên món để đem ra so sánh, và các từ より, ほう, いちばん, ずっと.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **mùa – thời tiết**, **tính từ mới**, **chuyến đi đã qua**, **đồ ăn uống**, **từ so sánh**.',
        'Học tính từ theo **cặp ngược nghĩa**: ひろい ↔ せまい, おもい ↔ かるい, はやい ↔ おそい.',
        'Mỗi tính từ い mới, hãy tự chia luôn 4 dạng: ひろい – ひろくない – ひろかった – ひろくなかった.',
        'Từ bài này, **しろい** viết là **{白|しろ}い** và **そら** (bầu trời) viết là **{空|そら}**.',
      ],
    },
    { t: 'h', text: '1. Mùa và thời tiết' },
    {
      t: 'vocab',
      items: [
        { w: 'きせつ', pos: 'danh từ', ipa: 'kisetsu', vi: 'mùa', ex: 'どのきせつがすきですか。', exRo: 'Dono kisetsu ga suki desu ka.', exVi: 'Bạn thích mùa nào?', more: 'Chữ Hán 季節 (QUÝ TIẾT).' },
        { w: 'はる', pos: 'danh từ', ipa: 'haru', vi: 'mùa xuân', ex: 'はるはさくらがきれいです。', exRo: 'Haru wa sakura ga kirei desu.', exVi: 'Mùa xuân hoa anh đào đẹp.', more: 'Chữ Hán 春 (XUÂN). はるやすみ: nghỉ xuân.' },
        { w: 'なつ', pos: 'danh từ', ipa: 'natsu', vi: 'mùa hè', ex: '{日本|にほん}のなつはあついです。', exRo: 'Nihon no natsu wa atsui desu.', exVi: 'Mùa hè Nhật nóng.', more: 'Chữ Hán 夏 (HẠ). なつ{休|やす}み đã gặp ở Bài 4.' },
        { w: 'あき', pos: 'danh từ', ipa: 'aki', vi: 'mùa thu', ex: 'あきは{山|やま}がきれいです。', exRo: 'Aki wa yama ga kirei desu.', exVi: 'Mùa thu núi đẹp.', more: 'Chữ Hán 秋 (THU).' },
        { w: 'ふゆ', pos: 'danh từ', ipa: 'fuyu', vi: 'mùa đông', ex: 'ふゆにゆきを{見|み}ました。', exRo: 'Fuyu ni yuki o mimashita.', exVi: 'Tôi đã ngắm tuyết vào mùa đông.', more: 'Chữ Hán 冬 (ĐÔNG).' },
        { w: '{空|そら}', pos: 'danh từ', ipa: 'sora', vi: 'bầu trời', ex: '{今日|きょう}は{空|そら}がとてもあおいです。', exRo: 'Kyō wa sora ga totemo aoi desu.', exVi: 'Hôm nay trời rất xanh.', more: 'Hán Việt **KHÔNG**. Cũng là chữ くう trong くうこう (sân bay).' },
        { w: 'ゆき', pos: 'danh từ', ipa: 'yuki', vi: 'tuyết', ex: 'きのうはゆきでした。', exRo: 'Kinō wa yuki deshita.', exVi: 'Hôm qua có tuyết.', more: 'Chữ Hán 雪 (TUYẾT). ⚠️ Khác **{行|い}き** (chuyến đi).' },
        { w: 'はれ', pos: 'danh từ', ipa: 'hare', vi: 'trời nắng, quang', ex: 'あしたははれです。', exRo: 'Ashita wa hare desu.', exVi: 'Ngày mai trời nắng.', more: 'Từ hay gặp trong dự báo thời tiết. Quá khứ: はれでした.' },
        { w: 'くもり', pos: 'danh từ', ipa: 'kumori', vi: 'trời nhiều mây', ex: '{午後|ごご}はくもりでした。', exRo: 'Gogo wa kumori deshita.', exVi: 'Buổi chiều trời nhiều mây.', more: 'Danh từ nên dùng です／でした.' },
        { w: 'あたたかい', pos: 'tính từ い', ipa: 'atatakai', vi: 'ấm áp', ex: 'きのうはあたたかかったです。', exRo: 'Kinō wa atatakakatta desu.', exVi: 'Hôm qua trời ấm.', more: '⚠️ Quá khứ có hai chữ か liền nhau: あたた**かか**った.' },
        { w: 'すずしい', pos: 'tính từ い', ipa: 'suzushii', vi: 'mát mẻ', ex: 'あさはすずしかったです。', exRo: 'Asa wa suzushikatta desu.', exVi: 'Buổi sáng trời mát.', more: 'Chỉ nói **thời tiết, không khí**. Đồ uống mát lạnh là つめたい.' },
      ],
    },
    { t: 'h', text: '2. Tính từ mới, học theo cặp' },
    {
      t: 'vocab',
      items: [
        { w: 'ひろい', pos: 'tính từ い', ipa: 'hiroi', vi: 'rộng', ex: 'このへやはひろいですね。', exRo: 'Kono heya wa hiroi desu ne.', exVi: 'Phòng này rộng nhỉ.', more: 'Ngược với せまい.' },
        { w: 'せまい', pos: 'tính từ い', ipa: 'semai', vi: 'hẹp, chật', ex: 'りょうのへやは{少|すこ}しせまいです。', exRo: 'Ryō no heya wa sukoshi semai desu.', exVi: 'Phòng ký túc xá hơi chật.', more: 'Phòng "nhỏ" người Nhật hay nói せまい hơn {小|ちい}さい.' },
        { w: 'おもい', pos: 'tính từ い', ipa: 'omoi', vi: 'nặng', ex: 'このにもつはおもかったです。', exRo: 'Kono nimotsu wa omokatta desu.', exVi: 'Hành lý này nặng.', more: 'Ngược với かるい.' },
        { w: 'かるい', pos: 'tính từ い', ipa: 'karui', vi: 'nhẹ', ex: 'このパソコンはとてもかるいです。', exRo: 'Kono pasokon wa totemo karui desu.', exVi: 'Máy tính này rất nhẹ.', more: '⚠️ Đừng lẫn với **からい** (cay).' },
        { w: 'はやい', pos: 'tính từ い', ipa: 'hayai', vi: 'nhanh; sớm', ex: 'しんかんせんはとてもはやいです。', exRo: 'Shinkansen wa totemo hayai desu.', exVi: 'Shinkansen rất nhanh.', more: 'はやく (Bài 9) là dạng phó từ: はやくねます.' },
        { w: 'おそい', pos: 'tính từ い', ipa: 'osoi', vi: 'chậm; muộn', ex: 'このバスはおそいです。', exRo: 'Kono basu wa osoi desu.', exVi: 'Xe buýt này chậm.', more: 'Đã khuya rồi: もうおそいです.' },
        { w: 'あかるい', pos: 'tính từ い', ipa: 'akarui', vi: 'sáng; vui tươi', ex: 'あかるいへやがすきです。', exRo: 'Akarui heya ga suki desu.', exVi: 'Tôi thích phòng sáng.', more: 'Nói về người: あかるい{人|ひと} = người vui vẻ.' },
        { w: 'くらい', pos: 'tính từ い', ipa: 'kurai', vi: 'tối', ex: 'えいがかんの{中|なか}はくらかったです。', exRo: 'Eigakan no naka wa kurakatta desu.', exVi: 'Trong rạp phim tối.', more: '⚠️ Khác くらい = ぐらい (khoảng).' },
        { w: 'わかい', pos: 'tính từ い', ipa: 'wakai', vi: 'trẻ', ex: 'わかい{人|ひと}が{多|おお}いです。', exRo: 'Wakai hito ga ōi desu.', exVi: 'Nhiều người trẻ.', more: '⚠️ Khác **{分|わ}かります** (hiểu). Trẻ **con** là {子|こ}ども.' },
        { w: 'つまらない', pos: 'tính từ い', ipa: 'tsumaranai', vi: 'chán, không hay', ex: 'そのえいがはつまらなかったです。', exRo: 'Sono eiga wa tsumaranakatta desu.', exVi: 'Phim đó chán.', more: 'Trông như phủ định nhưng là một từ. Phủ định: つまらなくないです.' },
        { w: 'かわいい', pos: 'tính từ い', ipa: 'kawaii', vi: 'dễ thương', ex: 'このいぬはとてもかわいいですね。', exRo: 'Kono inu wa totemo kawaii desu ne.', exVi: 'Con chó này dễ thương quá nhỉ.', more: '⚠️ Khác **こわい** (đáng sợ).' },
        { w: 'せ', pos: 'danh từ', ipa: 'se', vi: 'vóc người, chiều cao', ex: 'あにはせが{高|たか}いです。', exRo: 'Ani wa se ga takai desu.', exVi: 'Anh tôi cao.', more: 'Người cao: せが{高|たか}い; người thấp: せが**ひくい**. Chữ Hán 背.' },
      ],
    },
    { t: 'h', text: '3. Chuyến đi đã qua' },
    {
      t: 'vocab',
      items: [
        { w: 'おととい', pos: 'danh từ (thời gian)', ipa: 'ototoi', vi: 'hôm kia', ex: 'おととい、{友|とも}だちに{会|あ}いました。', exRo: 'Ototoi, tomodachi ni aimashita.', exVi: 'Hôm kia tôi đã gặp bạn.', more: 'Dãy ngày: おととい – きのう – {今日|きょう} – あした – あさって.' },
        { w: 'ゆうべ', pos: 'danh từ (thời gian)', ipa: 'yūbe', vi: 'tối qua, đêm qua', ex: 'ゆうべはさむかったです。', exRo: 'Yūbe wa samukatta desu.', exVi: 'Đêm qua lạnh.', more: 'Cũng nói きのうのばん.' },
        { w: 'おととし', pos: 'danh từ (thời gian)', ipa: 'ototoshi', vi: 'năm kia', ex: 'おととし{日本|にほん}へ{来|き}ました。', exRo: 'Ototoshi Nihon e kimashita.', exVi: 'Tôi đến Nhật năm kia.', more: 'おととし – きょねん – {今年|ことし}.' },
        { w: 'りょこう', pos: 'danh từ', ipa: 'ryokō', vi: 'chuyến du lịch', ex: 'なつ{休|やす}みのりょこうはたのしかったです。', exRo: 'Natsuyasumi no ryokō wa tanoshikatta desu.', exVi: 'Chuyến du lịch hè vui.', more: 'Chữ Hán 旅行 (LỮ HÀNH). Động từ: りょこうします.' },
        { w: 'ホテル', pos: 'danh từ', ipa: 'hoteru', vi: 'khách sạn', ex: 'ホテルのへやはきれいでした。', exRo: 'Hoteru no heya wa kirei deshita.', exVi: 'Phòng khách sạn sạch đẹp.', more: 'Tiếng Anh *hotel*.' },
        { w: 'りょかん', pos: 'danh từ', ipa: 'ryokan', vi: 'quán trọ kiểu Nhật', ex: 'りょかんのごはんはおいしかったです。', exRo: 'Ryokan no gohan wa oishikatta desu.', exVi: 'Cơm ở quán trọ ngon.', more: 'Có phòng trải chiếu và bữa ăn Nhật.' },
        { w: 'おんせん', pos: 'danh từ', ipa: 'onsen', vi: 'suối nước nóng', ex: 'おんせんはとてもあつかったです。', exRo: 'Onsen wa totemo atsukatta desu.', exVi: 'Suối nước nóng rất nóng.', more: 'Chữ Hán 温泉 (ÔN TUYỀN).' },
        { w: 'おてら', pos: 'danh từ', ipa: 'otera', vi: 'chùa', ex: '{京都|きょうと}に{古|ふる}いおてらがたくさんあります。', exRo: 'Kyōto ni furui otera ga takusan arimasu.', exVi: 'Ở Kyoto có nhiều chùa cổ.', more: 'Đền Thần đạo có cổng đỏ là **じんじゃ**.' },
        { w: 'けしき', pos: 'danh từ', ipa: 'keshiki', vi: 'phong cảnh', ex: '{山|やま}の{上|うえ}のけしきはきれいでした。', exRo: 'Yama no ue no keshiki wa kirei deshita.', exVi: 'Phong cảnh trên núi đẹp.', more: 'Chữ Hán 景色 (CẢNH SẮC).' },
        { w: 'しあい', pos: 'danh từ', ipa: 'shiai', vi: 'trận đấu', ex: 'サッカーのしあいはおもしろかったです。', exRo: 'Sakkā no shiai wa omoshirokatta desu.', exVi: 'Trận bóng đá hay.', more: 'Chữ Hán 試合.' },
      ],
    },
    { t: 'h', text: '4. Đồ ăn, đồ uống để đem ra so sánh' },
    {
      t: 'vocab',
      items: [
        { w: 'とりにく', pos: 'danh từ', ipa: 'toriniku', vi: 'thịt gà', ex: 'とりにくは{安|やす}いです。', exRo: 'Toriniku wa yasui desu.', exVi: 'Thịt gà rẻ.', more: 'とり = con chim, con gà.' },
        { w: 'ぎゅうにく', pos: 'danh từ', ipa: 'gyūniku', vi: 'thịt bò', ex: 'ぎゅうにくはとりにくより{高|たか}いです。', exRo: 'Gyūniku wa toriniku yori takai desu.', exVi: 'Thịt bò đắt hơn thịt gà.', more: 'Giống phần đầu của ぎゅうにゅう (sữa bò).' },
        { w: 'ぶたにく', pos: 'danh từ', ipa: 'butaniku', vi: 'thịt lợn', ex: 'ぶたにくのりょうりをつくりました。', exRo: 'Butaniku no ryōri o tsukurimashita.', exVi: 'Tôi đã nấu món thịt lợn.', more: 'ぶた = con lợn.' },
        { w: 'うどん', pos: 'danh từ', ipa: 'udon', vi: 'mì udon', ex: 'うどんはあたたかかったです。', exRo: 'Udon wa atatakakatta desu.', exVi: 'Mì udon ấm nóng.', more: 'Sợi trắng, to, làm từ bột mì.' },
        { w: 'そば', pos: 'danh từ', ipa: 'soba', vi: 'mì soba', ex: 'そばとうどんとどちらがすきですか。', exRo: 'Soba to udon to dochira ga suki desu ka.', exVi: 'Bạn thích soba hay udon hơn?', more: 'Sợi nâu, mảnh, làm từ kiều mạch.' },
        { w: 'てんぷら', pos: 'danh từ', ipa: 'tenpura', vi: 'tempura, đồ chiên tẩm bột', ex: 'この{店|みせ}のてんぷらはおいしかったです。', exRo: 'Kono mise no tenpura wa oishikatta desu.', exVi: 'Tempura quán này ngon.', more: 'Tôm, cá, rau tẩm bột chiên.' },
        { w: 'こうちゃ', pos: 'danh từ', ipa: 'kōcha', vi: 'trà đen, hồng trà', ex: 'こうちゃを{飲|の}みました。', exRo: 'Kōcha o nomimashita.', exVi: 'Tôi đã uống hồng trà.', more: 'Chữ Hán 紅茶 (HỒNG TRÀ). おちゃ thường là trà xanh.' },
        { w: 'ジュース', pos: 'danh từ', ipa: 'jūsu', vi: 'nước ngọt, nước quả', ex: 'つめたいジュースを{買|か}いました。', exRo: 'Tsumetai jūsu o kaimashita.', exVi: 'Tôi đã mua nước quả lạnh.', more: 'Tiếng Anh *juice*. Có âm dài ū.' },
      ],
    },
    { t: 'h', text: '5. Từ dùng để so sánh' },
    {
      t: 'vocab',
      items: [
        { w: 'より', pos: 'trợ từ', ipa: 'yori', vi: 'so với, hơn', ex: '{今日|きょう}はきのうよりさむいです。', exRo: 'Kyō wa kinō yori samui desu.', exVi: 'Hôm nay lạnh hơn hôm qua.', more: 'Đứng ngay sau thứ làm **mốc**.' },
        { w: 'ほう', pos: 'danh từ', ipa: 'hō', vi: 'phía, bên (hơn)', ex: 'こちらのほうが{安|やす}いです。', exRo: 'Kochira no hō ga yasui desu.', exVi: 'Cái này rẻ hơn.', more: 'Chữ Hán 方 (PHƯƠNG). Dùng trong **Nのほうが**. Đọc ほ dài.' },
        { w: 'どちら', pos: 'từ để hỏi', ipa: 'dochira', vi: 'cái nào (trong hai)', ex: 'どちらがいいですか。', exRo: 'Dochira ga ii desu ka.', exVi: 'Cái nào tốt hơn?', more: 'Bài 3: "đâu" (lịch sự). Thân mật: どっち.' },
        { w: 'どちらも', pos: 'cụm từ', ipa: 'dochira mo', vi: 'cả hai đều', ex: 'どちらもすきです。', exRo: 'Dochira mo suki desu.', exVi: 'Tôi thích cả hai.', more: 'Với phủ định: どちらもすきじゃありません (không thích cái nào).' },
        { w: 'いちばん', pos: 'phó từ', ipa: 'ichiban', vi: 'nhất', ex: 'ふじ{山|さん}は{日本|にほん}でいちばん{高|たか}い{山|やま}です。', exRo: 'Fujisan wa Nihon de ichiban takai yama desu.', exVi: 'Núi Phú Sĩ là ngọn núi cao nhất Nhật Bản.', more: 'Chữ Hán 一番 (NHẤT PHIÊN), nghĩa gốc: số một.' },
        { w: 'ずっと', pos: 'phó từ', ipa: 'zutto', vi: '(hơn) hẳn, nhiều', ex: 'ひこうきのほうがずっとはやいです。', exRo: 'Hikōki no hō ga zutto hayai desu.', exVi: 'Máy bay nhanh hơn nhiều.', more: 'Có っ. Chênh ít: **{少|すこ}し**.' },
        { w: 'もっと', pos: 'phó từ', ipa: 'motto', vi: 'hơn nữa, thêm nữa', ex: 'もっと{大|おお}きいシャツはありますか。', exRo: 'Motto ōkii shatsu wa arimasu ka.', exVi: 'Có áo nào to hơn nữa không?', more: 'Câu nói vàng khi mua đồ. Khác もう{一|ひと}つ (thêm một cái).' },
        { w: 'おなじ', pos: 'tính từ (đặc biệt)', ipa: 'onaji', vi: 'giống nhau, cùng', ex: 'わたしとキムさんはおなじクラスです。', exRo: 'Watashi to Kimu-san wa onaji kurasu desu.', exVi: 'Tôi và Kim cùng lớp.', more: 'Trước danh từ **không thêm な**. Chữ Hán 同じ (ĐỒNG).' },
        { w: 'せかい', pos: 'danh từ', ipa: 'sekai', vi: 'thế giới', ex: 'せかいでいちばん{高|たか}い{山|やま}はどこですか。', exRo: 'Sekai de ichiban takai yama wa doko desu ka.', exVi: 'Ngọn núi cao nhất thế giới ở đâu?', more: 'Chữ Hán 世界 (THẾ GIỚI).' },
        { w: 'どうでしたか', pos: 'câu nói', ipa: 'dō deshita ka', vi: '(đã) thế nào?', ex: 'しけんはどうでしたか。', exRo: 'Shiken wa dō deshita ka.', exVi: 'Bài kiểm tra thế nào?', more: 'Quá khứ của どうですか.' },
        { w: 'すごいですね', pos: 'câu nói', ipa: 'sugoi desu ne', vi: 'giỏi quá, ghê quá', ex: '{100|ひゃく}てんですか。すごいですね。', exRo: 'Hyakuten desu ka. Sugoi desu ne.', exVi: '100 điểm à? Giỏi quá nhỉ.', more: 'Khen hoặc ngạc nhiên. すごい là tính từ い.' },
        { w: 'やっぱり', pos: 'phó từ', ipa: 'yappari', vi: 'đúng là, rốt cuộc vẫn', ex: 'やっぱり{日本|にほん}のおちゃがいちばんすきです。', exRo: 'Yappari Nihon no ocha ga ichiban suki desu.', exVi: 'Rốt cuộc tôi vẫn thích trà Nhật nhất.', more: 'Nghĩ đi nghĩ lại vẫn thế. Trang trọng hơn: やはり.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**はやい** (nhanh, sớm) ↔ **やすい** (rẻ) ↔ **やさしい** (hiền, dễ).',
        '**かるい** (nhẹ) ↔ **からい** (cay) ↔ **くらい** (tối): chỉ khác nguyên âm, đọc chậm từng cái.',
        '**おととい** (hôm kia) ↔ **おととし** (năm kia) ↔ **おとうと** (em trai).',
        '**ずっと** (hơn nhiều) ↔ **もっと** (thêm nữa) ↔ **ちょっと** (một chút).',
        '**あつい** nói được cả trời nóng lẫn đồ vật nóng. **さむい** chỉ trời lạnh, đồ vật lạnh là **つめたい** (Bài 8).',
      ],
    },
    {
      t: 'mcq',
      id: 'b12-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Ngược với **ひろい** là:', options: ['{小|ちい}さい', 'せまい', 'みじかい', 'かるい'], correct: 1, why: 'ひろい (rộng) ↔ せまい (chật). {小|ちい}さい ngược với {大|おお}きい, みじかい với {長|なが}い, かるい với おもい.' },
        { q: 'Trời mùa thu dễ chịu, không nóng không lạnh:', options: ['つめたい', 'つまらない', 'すずしい', 'せまい'], correct: 2, why: 'Thời tiết mát → すずしい. つめたい nói đồ uống, đồ vật lạnh.' },
        { q: '**ゆうべ** là khi nào?', options: ['tối qua', 'sáng nay', 'hôm kia', 'tối nay'], correct: 0, why: 'ゆうべ = tối qua. Sáng nay là けさ, hôm kia là おととい, tối nay là こんばん.' },
        { q: 'Hành lý khó xách vì:', options: ['おもいです。', 'かるいです。', 'わかいです。', 'あかるいです。'], correct: 0, why: 'Nặng → おもい. かるい là nhẹ, わかい là trẻ, あかるい là sáng.' },
        { q: 'Câu nào khen phim **không hay**?', options: ['おもしろかったです。', 'たのしかったです。', 'すごかったです。', 'つまらなかったです。'], correct: 3, why: 'つまらない = chán. おもしろい, たのしい, すごい đều là khen.' },
        { q: '**どちらもすきです** nghĩa là:', options: ['Tôi thích cái này hơn', 'Tôi không thích cái nào', 'Tôi thích cả hai', 'Tôi thích nhất cái đó'], correct: 2, why: 'どちらも + khẳng định = cả hai đều. Không thích cái nào thì động từ, tính từ ở phủ định.' },
        { q: 'Ở cửa hàng, áo bị chật. Bạn hỏi:', options: ['もっと{小|ちい}さいシャツはありますか。', 'もっと{大|おお}きいシャツはありますか。', 'いちばん{小|ちい}さいシャツはどれですか。', 'おなじシャツはありますか。'], correct: 1, why: 'Áo chật cần cái **to hơn nữa** → もっと{大|おお}きい. おなじ là "giống hệt".' },
        { q: '"Nhanh hơn **nhiều**":', options: ['{少|すこ}しはやい', 'もうはやい', 'ときどきはやい', 'ずっとはやい'], correct: 3, why: 'Chênh nhiều → ずっと. {少|すこ}し là chênh ít.' },
        { q: 'Trời nhiều mây là:', options: ['くもり', 'はれ', 'ゆき', '{空|そら}'], correct: 0, why: 'くもり = nhiều mây. はれ là nắng, ゆき là tuyết, {空|そら} là bầu trời.' },
        { q: 'Xem ảnh con mèo con, bạn nói:', options: ['おもいですね。', 'かわいいですね。', 'おそいですね。', 'せまいですね。'], correct: 1, why: 'Dễ thương → かわいい.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b12-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜でした, 〜かったです, どうでしたか, A は B より, どちらが, 〜のほうが, いちばん',
  goal: 'Chia quá khứ cho danh từ và hai loại tính từ, hỏi – đáp về việc đã qua, so sánh hai thứ và nói cái nhất trong nhóm.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① danh từ, tính từ な + でした ② tính từ い → かったです ③ どうでしたか ④ A は B より ⑤ どちらが, ～のほうが ⑥ いちばん ⑦ ずっと・{少|すこ}し・もっと・どちらも・おなじ.',
        '**Quy tắc gốc của quá khứ**: tính từ い **tự đổi đuôi**, です đứng yên. Danh từ và tính từ な đứng yên, **です đổi**.',
        '**Quy tắc gốc của so sánh**: tính từ tiếng Nhật **không có dạng "hơn"** như tiếng Anh. Ý "hơn" nằm ở より và ほう.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N ／ A(な) でした ・ じゃありませんでした — Đã là, đã …' },
    {
      t: 'p',
      text: 'Danh từ và tính từ な không tự chia. Muốn nói quá khứ thì đổi **です → でした**, **じゃありません → じゃありませんでした**. Động từ ở Bài 5 cũng theo đúng kiểu này: ません → ません**でした**.',
    },
    {
      t: 'table',
      caption: 'Đổi sang quá khứ',
      head: ['Hiện tại', 'Quá khứ', 'Nghĩa'],
      rows: [
        ['{雨|あめ}**です**', '{雨|あめ}**でした**', 'trời (đã) mưa'],
        ['{休|やす}み**じゃありません**', '{休|やす}み**じゃありませんでした**', 'không phải ngày nghỉ'],
        ['しずか**です**', 'しずか**でした**', '(đã) yên tĩnh'],
        ['きれい**じゃありません**', 'きれい**じゃありませんでした**', '(đã) không sạch, không đẹp'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N でした',
          vi: 'Đã là N',
          examples: [
            { en: 'きのうは{休|やす}みでした。', ro: 'Kinō wa yasumi deshita.', vi: 'Hôm qua là ngày nghỉ.' },
            { en: 'おとといはゆきでした。', ro: 'Ototoi wa yuki deshita.', vi: 'Hôm kia có tuyết.' },
          ],
        },
        {
          formula: 'A(な) でした',
          vi: 'Đã … (nhóm な)',
          examples: [
            { en: 'りょかんの{人|ひと}はとてもしんせつでした。', ro: 'Ryokan no hito wa totemo shinsetsu deshita.', vi: 'Người ở quán trọ rất tốt bụng.' },
            { en: 'おまつりはにぎやかでした。', ro: 'Omatsuri wa nigiyaka deshita.', vi: 'Lễ hội rất náo nhiệt.' },
          ],
        },
        {
          formula: 'N ／ A(な) じゃありませんでした',
          vi: 'Đã không …',
          examples: [
            { en: 'きのうはいい{天気|てんき}じゃありませんでした。', ro: 'Kinō wa ii tenki ja arimasen deshita.', vi: 'Hôm qua thời tiết không đẹp.' },
            { en: 'しけんはかんたんじゃありませんでした。', ro: 'Shiken wa kantan ja arimasen deshita.', vi: 'Bài kiểm tra không dễ.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'きのうは{雨|あめ}でしたか。', ro: 'Kinō wa ame deshita ka.', vi: 'Hôm qua có mưa không?' },
        { who: 'ラン', role: 'a', text: 'いいえ、{雨|あめ}じゃありませんでした。くもりでした。', ro: 'Iie, ame ja arimasen deshita. Kumori deshita.', vi: 'Không, không mưa. Trời nhiều mây.' },
        { who: 'たなか', role: 'b', text: 'おまつりはにぎやかでしたか。', ro: 'Omatsuri wa nigiyaka deshita ka.', vi: 'Lễ hội có đông vui không?' },
        { who: 'ラン', role: 'a', text: 'はい、とてもにぎやかでした。', ro: 'Hai, totemo nigiyaka deshita.', vi: 'Có, rất đông vui.' },
      ],
    },
    { t: 'rule', formula: 'N ／ A(な) です → でした ／ じゃありませんでした', vi: 'Trong lời nói cũng hay nghe じゃなかったです, cùng nghĩa.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~しずかかったです~~, ~~きれかったです~~ → **しずかでした**, **きれいでした**. かった chỉ dành cho nhóm い.',
        '~~しずかなでした~~ → **しずかでした**. な chỉ đứng trước danh từ.',
        '~~{雨|あめ}じゃありましたせん~~, ~~{雨|あめ}じゃありません~~ khi kể hôm qua → **{雨|あめ}じゃありませんでした**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② A(い) → 〜かったです ・ 〜くなかったです' },
    {
      t: 'p',
      text: 'Tính từ い tự mang quá khứ ở đuôi: bỏ **い**, thêm **かった**, rồi mới tới です. Phủ định quá khứ lấy từ **くない**: vì ない cũng tận cùng bằng い nên nó đổi y như vậy → **くなかった**. Chỉ cần nhớ một phép đổi い → かった là dùng được cho cả hai.',
    },
    {
      t: 'table',
      caption: 'Bốn dạng của tính từ い',
      head: ['Từ điển', 'Hiện tại, có', 'Hiện tại, không', 'Quá khứ, có', 'Quá khứ, không'],
      rows: [
        ['{高|たか}い', '{高|たか}いです', '{高|たか}くないです', '{高|たか}**かったです**', '{高|たか}く**なかったです**'],
        ['おいしい', 'おいしいです', 'おいしくないです', 'おいし**かったです**', 'おいしく**なかったです**'],
        ['さむい', 'さむいです', 'さむくないです', 'さむ**かったです**', 'さむく**なかったです**'],
        ['**いい**', 'いいです', '**よくない**です', '**よかった**です', '**よくなかった**です'],
      ],
    },
    {
      t: 'table',
      caption: 'Đặt hai nhóm cạnh nhau',
      head: ['', 'Nhóm い', 'Nhóm な và danh từ'],
      rows: [
        ['Quá khứ, có', 'あつ**かったです**', 'ひま**でした** ／ {雨|あめ}**でした**'],
        ['Quá khứ, không', 'あつく**なかったです**', 'ひま**じゃありませんでした**'],
        ['Phần nào đổi?', '**tính từ** đổi, です đứng yên', 'tính từ đứng yên, **です** đổi'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A(bỏ い) かったです',
          vi: 'Đã … (nhóm い)',
          examples: [
            { en: 'きのうはとてもさむかったです。', ro: 'Kinō wa totemo samukatta desu.', vi: 'Hôm qua rất lạnh.' },
            { en: 'このホテルは{安|やす}かったです。', ro: 'Kono hoteru wa yasukatta desu.', vi: 'Khách sạn này rẻ.' },
            { en: 'せんしゅうはいそがしかったです。', ro: 'Senshū wa isogashikatta desu.', vi: 'Tuần trước tôi bận.' },
          ],
        },
        {
          formula: 'A(bỏ い) くなかったです',
          vi: 'Đã không … (nhóm い)',
          examples: [
            { en: 'えいがはおもしろくなかったです。', ro: 'Eiga wa omoshirokunakatta desu.', vi: 'Phim không hay.' },
            { en: 'にもつはあまりおもくなかったです。', ro: 'Nimotsu wa amari omokunakatta desu.', vi: 'Hành lý không nặng lắm.' },
          ],
        },
        {
          formula: 'よかったです ／ よくなかったです',
          vi: 'Đã tốt ／ đã không tốt',
          examples: [
            { en: '{天気|てんき}はよかったです。', ro: 'Tenki wa yokatta desu.', vi: 'Thời tiết đẹp.' },
            { en: 'へやはあまりよくなかったです。', ro: 'Heya wa amari yokunakatta desu.', vi: 'Phòng không tốt lắm.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: きのうは ＿＿ です。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['nóng', 'きのうはあつかったです。', 'Kinō wa atsukatta desu.'],
        ['ấm', 'きのうはあたたかかったです。', 'Kinō wa atatakakatta desu.'],
        ['mát', 'きのうはすずしかったです。', 'Kinō wa suzushikatta desu.'],
        ['vui', 'きのうはたのしかったです。', 'Kinō wa tanoshikatta desu.'],
        ['không bận', 'きのうはいそがしくなかったです。', 'Kinō wa isogashikunakatta desu.'],
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        'Chỉ có **một**: **いい → よかった**, よくなかった. Các từ ghép với いい cũng vậy: かっこいい → かっこ**よかった**.',
        '**つまらない** tận cùng ない nhưng là tính từ い bình thường: つまらな**かった**.',
        'Kiểu trang trọng của くなかったです là **くありませんでした**: {高|たか}くありませんでした. Đi thi gặp cả hai.',
        '**よかったです！** đứng một mình còn nghĩa là "**may quá**": さいふがありました。よかったです！',
      ],
    },
    { t: 'rule', formula: 'A(い) → A かったです ／ A くなかったです', vi: 'です đứng yên. いい → よかったです.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{高|たか}いでした~~, ~~たのしいでした~~ → **{高|たか}かったです**, **たのしかったです**. Đây là lỗi số một của bài.',
        '~~{高|たか}いかったです~~ → phải **bỏ い** trước: **{高|たか}かったです**.',
        '~~{高|たか}くないでした~~ → **{高|たか}くなかったです**.',
        '~~いかったです~~, ~~いくなかったです~~ → **よかったです**, **よくなかったです**.',
        'Viết きれい, ゆうめい, きらい theo nhóm い: ~~きらかったです~~ → **きらいでした**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ N は どうでしたか — (Đã) thế nào?' },
    {
      t: 'p',
      text: 'Hỏi cảm nhận về việc đã xong: chuyến đi, bài kiểm tra, bộ phim, cuối tuần. Trả lời bằng một hoặc hai tính từ **quá khứ**, rồi thêm một câu kể. Muốn nối hai nhận xét thì dùng そして, でも, が như Bài 8.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は どうでしたか',
          vi: 'N (đã) thế nào?',
          examples: [
            { en: 'しあいはどうでしたか。——おもしろかったです。', ro: 'Shiai wa dō deshita ka. — Omoshirokatta desu.', vi: 'Trận đấu thế nào? — Hay.' },
            { en: 'りょこうはどうでしたか。——たのしかったですが、{少|すこ}したいへんでした。', ro: 'Ryokō wa dō deshita ka. — Tanoshikatta desu ga, sukoshi taihen deshita.', vi: 'Chuyến đi thế nào? — Vui nhưng hơi mệt nhọc.' },
          ],
        },
        {
          formula: 'どんな N でしたか',
          vi: '(Đã) là N như thế nào?',
          examples: [
            { en: 'どんなえいがでしたか。——とても{長|なが}いえいがでした。', ro: 'Donna eiga deshita ka. — Totemo nagai eiga deshita.', vi: 'Phim như thế nào? — Là phim rất dài.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Trả lời dài hơn một câu',
      head: ['Bước', 'Câu'],
      rows: [
        ['1. Nhận xét chung', 'とてもたのしかったです。'],
        ['2. Một chi tiết tốt', 'けしきがきれいでした。'],
        ['3. Một điều chưa ưng', 'でも、{人|ひと}が{多|おお}かったです。'],
        ['4. Việc đã làm', 'おんせんで{二時間|にじかん}{休|やす}みました。'],
      ],
    },
    {
      t: 'note',
      title: 'Tính từ đứng trước danh từ thì sao?',
      items: [
        'Khi tính từ đứng **trước danh từ**, chỉ cần です cuối câu ở quá khứ: **いいりょこうでした** (một chuyến đi hay), **{古|ふる}いホテルでした** (một khách sạn cũ).',
        'Không cần nói ~~よかったりょこうでした~~.',
      ],
    },
    { t: 'rule', formula: 'N は どうでしたか', vi: 'Trả lời: A かったです ／ A でした.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~りょこうはどうですか~~ khi người ta đã đi về rồi → **どうでしたか**.',
        'Trả lời ~~はい、たのしかったです~~. Câu có từ để hỏi どう thì bỏ はい.',
        'Lẫn hiện tại và quá khứ: ~~りょこうはたのしかったです。けしきはきれいです~~. Vẫn đang kể chuyến đi thì giữ quá khứ: **きれいでした**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ A は B より 〜 — A hơn B' },
    {
      t: 'p',
      text: '**より** nghĩa là "so với", đứng ngay sau **B**, thứ được đem làm mốc. Tính từ **không đổi gì cả**, vì tiếng Nhật không có đuôi "-er" như tiếng Anh. Trật tự là: A thì, so với B, cao. Người Việt nói "A cao **hơn B**" nên hay đặt より ở sai chỗ.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A は B より [tính từ] です',
          vi: 'A … hơn B',
          examples: [
            { en: 'ひこうきはしんかんせんよりはやいです。', ro: 'Hikōki wa shinkansen yori hayai desu.', vi: 'Máy bay nhanh hơn Shinkansen.' },
            { en: 'このへやはわたしのへやよりひろいです。', ro: 'Kono heya wa watashi no heya yori hiroi desu.', vi: 'Phòng này rộng hơn phòng tôi.' },
            { en: '{今年|ことし}のふゆはきょねんよりさむいです。', ro: 'Kotoshi no fuyu wa kyonen yori samui desu.', vi: 'Mùa đông năm nay lạnh hơn năm ngoái.' },
          ],
        },
        {
          formula: 'A は B より [tính từ な] です',
          vi: 'A … hơn B (nhóm な)',
          examples: [
            { en: '{電車|でんしゃ}は{車|くるま}よりべんりです。', ro: 'Densha wa kuruma yori benri desu.', vi: 'Tàu điện tiện hơn ô tô.' },
            { en: 'あねはわたしよりりょうりが{上手|じょうず}です。', ro: 'Ane wa watashi yori ryōri ga jōzu desu.', vi: 'Chị tôi nấu ăn giỏi hơn tôi.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ は ＿＿ より ＿＿ です。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['thịt bò – thịt gà – đắt', 'ぎゅうにくはとりにくより{高|たか}いです。', 'Gyūniku wa toriniku yori takai desu.'],
        ['hôm nay – hôm qua – ấm', '{今日|きょう}はきのうよりあたたかいです。', 'Kyō wa kinō yori atatakai desu.'],
        ['anh tôi – tôi – cao', 'あにはわたしよりせが{高|たか}いです。', 'Ani wa watashi yori se ga takai desu.'],
        ['Tokyo – Đà Nẵng – đông vui', '{東京|とうきょう}はダナンよりにぎやかです。', 'Tōkyō wa Danan yori nigiyaka desu.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý vài chỗ',
      items: [
        '**せが{高|たか}い** = cao (người). せ là vóc dáng. Người thì không nói ~~あには{高|たか}いです~~.',
        'Câu "A không … hơn B" (A không cao bằng B) tiếng Nhật nói theo mẫu khác, **ほど～ない**, học ở cấp sau. Lúc này hãy đảo câu: B は A より {高|たか}いです.',
        'So sánh việc đã qua: きのうは**おとといより**さむ**かったです**.',
      ],
    },
    { t: 'rule', formula: 'A は B より [tính từ]', vi: 'より đứng sau thứ làm mốc. Tính từ giữ nguyên.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~AはたかいよりB~~ (theo trật tự Việt) → **AはBより{高|たか}いです**.',
        'Thêm もっと hoặc いちばん cho ra ý "hơn": ~~AはBよりいちばん{高|たか}い~~ → chỉ cần **より**.',
        'Đặt より sau nhầm thứ: {東京|とうきょう}**より**ハノイはあつい nghĩa là **Hà Nội** nóng hơn. Thứ đứng trước より là thứ **kém hơn**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ A と B と どちらが 〜か — B のほうが 〜' },
    {
      t: 'p',
      text: 'Hỏi chọn một trong **hai** thứ. Kể tên hai thứ, sau mỗi thứ có **と**, rồi **どちらが**. Câu trả lời dùng **～のほうが** ("phía … thì hơn"). どちら dùng cho mọi loại: đồ vật, người, nơi chốn, thời gian, không cần đổi sang だれ hay いつ.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A と B と どちらが ～か',
          vi: 'A và B, cái nào … hơn?',
          examples: [
            { en: 'コーヒーとこうちゃとどちらがすきですか。', ro: 'Kōhī to kōcha to dochira ga suki desu ka.', vi: 'Cà phê và hồng trà, bạn thích loại nào hơn?' },
            { en: 'バスと{電車|でんしゃ}とどちらがはやいですか。', ro: 'Basu to densha to dochira ga hayai desu ka.', vi: 'Xe buýt và tàu điện, cái nào nhanh hơn?' },
            { en: 'たなかさんとマイクさんとどちらがわかいですか。', ro: 'Tanaka-san to Maiku-san to dochira ga wakai desu ka.', vi: 'Tanaka và Mike, ai trẻ hơn?' },
          ],
        },
        {
          formula: 'A のほうが ～',
          vi: 'A … hơn',
          examples: [
            { en: 'こうちゃのほうがすきです。', ro: 'Kōcha no hō ga suki desu.', vi: 'Tôi thích hồng trà hơn.' },
            { en: '{電車|でんしゃ}のほうがはやいです。', ro: 'Densha no hō ga hayai desu.', vi: 'Tàu điện nhanh hơn.' },
          ],
        },
        {
          formula: 'どちらも ～',
          vi: 'Cả hai đều …',
          examples: [
            { en: 'どちらもすきです。', ro: 'Dochira mo suki desu.', vi: 'Tôi thích cả hai.' },
            { en: 'どちらもあまりすきじゃありません。', ro: 'Dochira mo amari suki ja arimasen.', vi: 'Cả hai tôi đều không thích lắm.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'キム', role: 'c', text: 'なつとふゆとどちらがすきですか。', ro: 'Natsu to fuyu to dochira ga suki desu ka.', vi: 'Mùa hè và mùa đông, bạn thích mùa nào hơn?' },
        { who: 'マイク', role: 'b', text: 'ふゆのほうがすきです。キムさんは？', ro: 'Fuyu no hō ga suki desu. Kimu-san wa?', vi: 'Mình thích mùa đông hơn. Còn Kim?' },
        { who: 'キム', role: 'c', text: 'わたしはどちらもすきです。', ro: 'Watashi wa dochira mo suki desu.', vi: 'Mình thích cả hai.' },
      ],
    },
    {
      t: 'note',
      title: 'Khi nào ほうが, khi nào より?',
      items: [
        '**Trả lời câu どちら** → **Aのほうが**. Đây là chỗ đề thi hay hỏi.',
        '**Tự mình đưa ra nhận xét** → A は B より.',
        'Nói đủ cả hai cũng được: **BよりAのほうが**{高|たか}いです = so với B thì A đắt hơn.',
        'Bạn bè nói **どっち** thay cho どちら: コーヒーとこうちゃと、どっちがいい？',
        'Trong lời nói, chữ と thứ hai hay được bỏ: コーヒーとこうちゃ、どちらがすきですか.',
      ],
    },
    { t: 'rule', formula: 'A と B と どちらが ～か → A のほうが ～', vi: 'Cả hai: どちらも ～.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~コーヒーとこうちゃと{何|なに}がすきですか~~: chỉ có **hai** thứ thì dùng **どちら**.',
        '~~こうちゃほうがすきです~~ → có **の**: **こうちゃのほうが**.',
        '~~こうちゃのほうはすきです~~ → **が**.',
        '~~どちらもがすきです~~ → **どちらもすきです**. も thay chỗ が.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ 〜(の{中|なか})で N が いちばん 〜 — … nhất' },
    {
      t: 'p',
      text: 'Từ **ba thứ trở lên** thì dùng **いちばん** (nhất), đặt ngay **trước tính từ**. Nhóm để so được đánh dấu bằng **で**: {日本|にほん}**で**, クラス**で**, くだものの{中|なか}**で**. Từ để hỏi đổi theo loại: đồ vật {何|なに}, người だれ, nơi どこ, thời gian いつ, chọn trong mấy cái trước mắt どれ.',
    },
    {
      t: 'table',
      caption: 'Hỏi bằng từ nào?',
      head: ['Hỏi về', 'Từ để hỏi', 'Ví dụ'],
      rows: [
        ['đồ vật, món ăn, môn', '**{何|なに}**が', 'スポーツの{中|なか}で**{何|なに}**がいちばんすきですか。'],
        ['người', '**だれ**が', 'かぞくで**だれ**がいちばんせが{高|たか}いですか。'],
        ['nơi chốn', '**どこ**が', 'ベトナムで**どこ**がいちばんにぎやかですか。'],
        ['thời gian', '**いつ**が', '{一年|いちねん}で**いつ**がいちばんさむいですか。'],
        ['vài món trước mắt', '**どれ**が', 'この{中|なか}で**どれ**がいちばん{安|やす}いですか。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～で N が いちばん A です',
          vi: 'Trong … thì N … nhất',
          examples: [
            { en: 'クラスでマイクさんがいちばんせが{高|たか}いです。', ro: 'Kurasu de Maiku-san ga ichiban se ga takai desu.', vi: 'Trong lớp Mike cao nhất.' },
            { en: 'くだものの{中|なか}でみかんがいちばんすきです。', ro: 'Kudamono no naka de mikan ga ichiban suki desu.', vi: 'Trong các loại quả tôi thích quýt nhất.' },
            { en: '{一年|いちねん}で{2月|にがつ}がいちばんさむいです。', ro: 'Ichinen de nigatsu ga ichiban samui desu.', vi: 'Trong một năm tháng Hai lạnh nhất.' },
          ],
        },
        {
          formula: 'いちばん A + N',
          vi: 'N … nhất',
          examples: [
            { en: 'これはこの{店|みせ}でいちばん{安|やす}いかばんです。', ro: 'Kore wa kono mise de ichiban yasui kaban desu.', vi: 'Đây là cái cặp rẻ nhất cửa hàng này.' },
            { en: 'せかいでいちばん{高|たか}い{山|やま}はエベレストです。', ro: 'Sekai de ichiban takai yama wa Eberesuto desu.', vi: 'Ngọn núi cao nhất thế giới là Everest.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'で hay の{中|なか}で?',
      items: [
        'Quy tắc gọn, đủ dùng ở mức này: nơi chốn, tổ chức thì chỉ cần **で**: {日本|にほん}で, クラスで, かぞくで.',
        'Một **loại** đồ vật thì thêm **の{中|なか}**: くだもの**の{中|なか}で**, スポーツ**の{中|なか}で**. Bỏ の{中|なか} vẫn nghe thấy trong lời nói.',
        'いちばん không dùng cho hai thứ. Hai thứ thì **どちら／のほうが**.',
        'Hai anh em, người lớn hơn: chỉ có hai người nên あに**のほうが**, không いちばん.',
      ],
    },
    { t: 'rule', formula: '[nhóm] で N が いちばん ～', vi: 'Từ ba thứ trở lên. いちばん đứng trước tính từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{高|たか}いいちばん~~ (theo "cao nhất") → **いちばん{高|たか}い**.',
        '~~{日本|にほん}に いちばん{高|たか}い{山|やま}~~ → **{日本|にほん}で**. Phạm vi so sánh dùng で.',
        '~~{何|なん}はいちばんすきですか~~ → **{何|なに}が**. Từ để hỏi làm chủ ngữ luôn đi với が.',
        '~~どちらがいちばんすきですか~~ cho ba thứ → **どれが／{何|なに}が**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ずっと ・ {少|すこ}し ・ もっと ・ おなじ — Hơn bao nhiêu?' },
    {
      t: 'p',
      text: 'Bốn từ nhỏ giúp câu so sánh rõ hơn. Ba từ đầu đứng **ngay trước tính từ**. おなじ là "giống nhau", dùng khi hai bên không ai hơn ai.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'ずっと A',
          vi: '… hơn nhiều',
          examples: [
            { en: 'ひこうきはバスよりずっと{高|たか}いです。', ro: 'Hikōki wa basu yori zutto takai desu.', vi: 'Máy bay đắt hơn xe buýt nhiều.' },
          ],
        },
        {
          formula: '{少|すこ}し A',
          vi: '… hơn một chút',
          examples: [
            { en: '{今日|きょう}はきのうより{少|すこ}しあたたかいです。', ro: 'Kyō wa kinō yori sukoshi atatakai desu.', vi: 'Hôm nay ấm hơn hôm qua một chút.' },
          ],
        },
        {
          formula: 'もっと A',
          vi: '… hơn nữa',
          examples: [
            { en: 'もっと{安|やす}いホテルはありますか。', ro: 'Motto yasui hoteru wa arimasu ka.', vi: 'Có khách sạn nào rẻ hơn nữa không?' },
          ],
        },
        {
          formula: 'A と B は おなじです',
          vi: 'A và B giống nhau',
          examples: [
            { en: 'このくつとそのくつはねだんがおなじです。', ro: 'Kono kutsu to sono kutsu wa nedan ga onaji desu.', vi: 'Đôi giày này và đôi giày đó giá như nhau.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'ずっと hay もっと?',
      head: ['Từ', 'Ý', 'Dùng khi'],
      rows: [
        ['**ずっと**', 'chênh lệch **lớn** giữa A và B', 'đã có hai thứ để so: AはBよりずっと～'],
        ['**もっと**', '**thêm** mức nữa so với hiện có', 'xin, tìm cái hơn cái đang có: もっと{大|おお}きいの'],
        ['**{少|すこ}し**', 'chênh **ít**', 'AはBより{少|すこ}し～'],
        ['**とても**', 'rất, **không** so với gì', 'とても{高|たか}いです。 Không nói ~~Bよりとても{高|たか}い~~'],
      ],
    },
    {
      t: 'note',
      title: 'Sẽ gặp trong lời nói',
      items: [
        '**もっと{大|おお}きいの** ／ **もっと{安|やす}いの**: chữ **の** thay cho đồ vật đang nói tới ("cái to hơn"). Ở cửa hàng rất hay dùng. Lúc này bạn cứ nói đủ danh từ: もっと{大|おお}きい**シャツ**.',
        '**ねだん** = giá tiền.',
        '**ずっと** còn nghĩa "suốt": ずっとべんきょうしました (học suốt). Đứng trước **động từ** thì là nghĩa này.',
      ],
    },
    { t: 'rule', formula: 'ずっと ／ {少|すこ}し ／ もっと + tính từ', vi: 'Ở mức này: trong câu có より thì dùng ずっと, không dùng とても.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~AはBよりとても{高|たか}いです~~ → **AはBよりずっと{高|たか}いです**.',
        '~~おなじなクラス~~, ~~おなじのクラス~~ → **おなじクラス**.',
        '~~{高|たか}いずっと~~ → **ずっと{高|たか}い**.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b12-np-ghep',
      title: 'Ghép câu — Bài 12',
      items: [
        { vi: 'Hôm qua rất lạnh.', chips: ['きのうは', 'とても', 'さむかった', 'です。', 'さむいでした。'], answer: ['きのうは', 'とても', 'さむかった', 'です。'], ro: 'Kinō wa totemo samukatta desu.' },
        { vi: 'Thứ Bảy trời mưa.', chips: ['どようび', 'は', '{雨|あめ}', 'でした。', 'です。'], answer: ['どようび', 'は', '{雨|あめ}', 'でした。'], ro: 'Doyōbi wa ame deshita.' },
        { vi: 'Khách sạn không đắt lắm.', chips: ['ホテルは', 'あまり', '{高|たか}くなかった', 'です。', '{高|たか}いじゃなかった'], answer: ['ホテルは', 'あまり', '{高|たか}くなかった', 'です。'], ro: 'Hoteru wa amari takakunakatta desu.' },
        { vi: 'Thời tiết đẹp chứ?', chips: ['{天気|てんき}は', 'よかった', 'ですか。', 'いかった'], answer: ['{天気|てんき}は', 'よかった', 'ですか。'], ro: 'Tenki wa yokatta desu ka.' },
        { vi: 'Shinkansen nhanh hơn xe buýt.', chips: ['しんかんせんは', 'バス', 'より', 'はやいです。', 'ほう'], answer: ['しんかんせんは', 'バス', 'より', 'はやいです。'], ro: 'Shinkansen wa basu yori hayai desu.' },
        { vi: 'Cà phê và hồng trà, bạn thích loại nào hơn?', chips: ['コーヒーと', 'こうちゃと', 'どちらが', 'すきですか。', 'いちばん'], answer: ['コーヒーと', 'こうちゃと', 'どちらが', 'すきですか。'], alt: [['こうちゃと', 'コーヒーと', 'どちらが', 'すきですか。']], ro: 'Kōhī to kōcha to dochira ga suki desu ka.' },
        { vi: 'Tôi thích hồng trà hơn.', chips: ['こうちゃ', 'の', 'ほうが', 'すきです。', 'より'], answer: ['こうちゃ', 'の', 'ほうが', 'すきです。'], ro: 'Kōcha no hō ga suki desu.' },
        { vi: 'Trong lớp Mike cao nhất.', chips: ['クラスで', 'マイクさんが', 'いちばん', 'せが{高|たか}いです。', 'ずっと'], answer: ['クラスで', 'マイクさんが', 'いちばん', 'せが{高|たか}いです。'], alt: [['マイクさんが', 'クラスで', 'いちばん', 'せが{高|たか}いです。']], ro: 'Kurasu de Maiku-san ga ichiban se ga takai desu.' },
        { vi: 'Máy bay đắt hơn nhiều.', chips: ['ひこうきの', 'ほうが', 'ずっと', '{高|たか}いです。', 'とても'], answer: ['ひこうきの', 'ほうが', 'ずっと', '{高|たか}いです。'], ro: 'Hikōki no hō ga zutto takai desu.' },
        { vi: 'Chuyến đi thế nào?', chips: ['りょこうは', 'どう', 'でしたか。', 'ですか。'], answer: ['りょこうは', 'どう', 'でしたか。'], ro: 'Ryokō wa dō deshita ka.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b12-np-dien',
      title: 'Điền đuôi hoặc từ còn thiếu',
      kind: 'fill',
      items: [
        { q: 'きのうは{休|やす}み ___。（đã là ngày nghỉ）', answers: ['でした'], why: 'Danh từ, quá khứ → でした.' },
        { q: 'しけんはむずかし ___ です。（đã khó）', answers: ['かった'], why: 'Tính từ い: bỏ い + かった.' },
        { q: 'へやはきれいじゃありません ___。（đã không sạch）', answers: ['でした'], why: 'Phủ định quá khứ của nhóm な → じゃありませんでした.' },
        { q: 'きのうはあつく ___ です。（đã không nóng）', answers: ['なかった'], why: 'くない → くなかった.' },
        { q: '{天気|てんき}は ___ かったです。（いい → quá khứ）', answers: ['よ'], why: 'いい → よかった.' },
        { q: '{今日|きょう}はきのう ___ さむいです。（hơn hôm qua）', answers: ['より'], why: 'Sau thứ làm mốc → より.' },
        { q: 'うどんとそばと ___ がすきですか。', answers: ['どちら', 'どっち'], why: 'Chọn một trong hai → どちら.' },
        { q: 'そばの ___ がすきです。', answers: ['ほう', '方'], why: 'Trả lời câu どちら → ～のほうが.' },
        { q: 'くだものの{中|なか} ___ {何|なに}がいちばんすきですか。', answers: ['で'], why: 'Phạm vi so sánh → で.' },
        { q: 'かぞくで ___ がいちばんせが{高|たか}いですか。——あにです。', answers: ['だれ'], why: 'Hỏi người → だれが.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Hôm qua vui lắm":', options: ['きのうはとてもたのしいでした。', 'きのうはとてもたのしかったです。', 'きのうはとてもたのしいです。', 'きのうはとてもたのしいかったです。'], correct: 1, why: 'Tính từ い tự đổi: たのしい → たのしかったです. です đứng yên và phải bỏ い.' },
        { q: '"Chùa yên tĩnh" (kể chuyến đi tuần trước):', options: ['おてらはしずかかったです。', 'おてらはしずかなでした。', 'おてらはしずかくなかったです。', 'おてらはしずかでした。'], correct: 3, why: 'しずか là nhóm な → でした.' },
        { q: '"Phim không hay":', options: ['えいがはおもしろくなかったです。', 'えいがはおもしろくないでした。', 'えいがはおもしろいじゃありませんでした。', 'えいがはおもしろなかったです。'], correct: 0, why: 'おもしろくない → おもしろくなかった. Phần くない tự đổi, です đứng yên.' },
        { q: '{東京|とうきょう}はダナンよりにぎやかです。 Nơi nào đông vui hơn?', options: ['Đà Nẵng', 'Hai nơi như nhau', 'Tokyo', 'Câu không nói rõ'], correct: 2, why: 'Thứ đứng trước より (Đà Nẵng) là mốc, kém hơn.' },
        { q: '「いぬとねことどちらがすきですか。」 Câu đáp đúng:', options: ['ねこのほうがすきです。', 'ねこよりすきです。', 'ねこがいちばんすきです。', 'はい、ねこがすきです。'], correct: 0, why: 'Trả lời どちら → ～のほうが. Chỉ có hai con nên không dùng いちばん, và không đáp はい.' },
        { q: '"Núi Phú Sĩ cao nhất Nhật Bản":', options: ['ふじ{山|さん}は{日本|にほん}にいちばん{高|たか}いです。', 'ふじ{山|さん}は{日本|にほん}でいちばん{高|たか}いです。', 'ふじ{山|さん}は{日本|にほん}で{高|たか}いいちばんです。', 'ふじ{山|さん}は{日本|にほん}よりいちばん{高|たか}いです。'], correct: 1, why: 'Phạm vi → で, いちばん đứng trước tính từ.' },
        { q: '"Xe buýt rẻ hơn máy bay nhiều":', options: ['バスはひこうきよりとても{安|やす}いです。', 'ひこうきはバスよりずっと{安|やす}いです。', 'バスはひこうきよりずっと{安|やす}いです。', 'バスはひこうきのほうが{安|やす}いです。'], correct: 2, why: 'Có より thì "nhiều" là ずっと, không phải とても.' },
        { q: 'Câu nào **SAI**?', options: ['きのうはよかったです。', 'きのうははれでした。', 'きのうはひまでした。', 'きのうはいいでした。'], correct: 3, why: 'いい → よかったです. Ba câu kia đúng.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b12-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 空・白・気・元・天・雨・週',
  goal: 'Đọc và viết chữ về bầu trời, thời tiết; đọc trôi tính từ chữ Hán ở dạng quá khứ (高かった, 安くなかった).',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '2 chữ mới của N5: **{空|そら}**, **{白|しろ}**. Các chữ **気**, **週** trước đây chỉ cần nhận mặt, giờ tập **viết**.',
        '**天**, **{雨|あめ}** đã học, gặp lại trong nhóm từ thời tiết. **元** nhiều danh sách xếp vào N4, ở đây chỉ cần **đọc được** trong {元気|げんき}.',
        'Phần quan trọng nhất: chữ Hán **đứng yên**, chỉ phần hiragana phía sau đổi. {高|たか}い → {高|たか}くない → {高|たか}かった.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 12 (✍ nên viết được · 👁 chỉ cần đọc)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['空', 'KHÔNG', 'クウ', 'そら', 'bầu trời; trống', '{空|そら} · くうこう (空港, sân bay)', '✍'],
        ['白', 'BẠCH', 'ハク', 'しろ・しろ(い)', 'trắng', '{白|しろ}い · {白|しろ} (màu trắng)', '✍'],
        ['気', 'KHÍ', 'キ・ケ', '—', 'khí; tinh thần', '{天気|てんき} · {元気|げんき} · {電気|でんき}', '✍'],
        ['週', 'CHU', 'シュウ', '—', 'tuần', '{先週|せんしゅう} · {毎週|まいしゅう} · {一週間|いっしゅうかん}', '✍'],
        ['天', 'THIÊN', 'テン', '—', 'trời', '{天気|てんき}', '✍'],
        ['雨', 'VŨ', 'ウ', 'あめ', 'mưa', '{雨|あめ}', '✍'],
        ['元', 'NGUYÊN', 'ゲン・ガン', 'もと', 'gốc', '{元気|げんき}', '👁'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**空**: trên là 穴 (cái hang, khoảng trống), dưới là 工. Khoảng trống lớn nhất trên đầu ta là **bầu trời**.',
        '**白**: mặt trời 日 có một tia nhỏ chĩa lên. Nắng gắt nhìn đâu cũng **trắng**.',
        '**気**: phần trên là làn hơi bốc lên. **Khí** trong thời tiết, điện khí, khí thế.',
        '**週**: bộ ⻌ (đi) chạy vòng quanh 周. Bảy ngày đi hết một **vòng**.',
        '**天**: 大 thêm một gạch trên đầu người. Trên đầu người là **trời**.',
        '**雨**: khung cửa sổ với bốn giọt nước.',
        '**元**: hai nét ngang trên đôi chân 儿. Chân là **gốc** đỡ cả người.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{白|しろ}** ↔ **日** ↔ **百** ↔ **{目|め}**: {白|しろ} có nét phẩy nhỏ trên đầu; 百 thêm một nét ngang nữa ở trên; {目|め} có hai gạch bên trong.',
        '**天** ↔ **大** ↔ **犬**: 天 có hai nét ngang.',
        '**{元気|げんき}** đọc げん**き**, **{天気|てんき}** đọc てん**き**. Người Việt hay đọc lẫn ký âm "nguyên khí", "thiên khí": khi thấy chữ thì hãy nghĩ thẳng tới từ tiếng Nhật.',
        '**{空|そら}** một mình đọc **そら**. Trong sân bay くうこう mới đọc くう.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán đứng yên, đuôi đổi',
      head: ['Hiện tại', 'Không', 'Quá khứ', 'Quá khứ, không'],
      rows: [
        ['{高|たか}い', '{高|たか}くない', '{高|たか}かった', '{高|たか}くなかった'],
        ['{安|やす}い', '{安|やす}くない', '{安|やす}かった', '{安|やす}くなかった'],
        ['{新|あたら}しい', '{新|あたら}しくない', '{新|あたら}しかった', '{新|あたら}しくなかった'],
        ['{古|ふる}い', '{古|ふる}くない', '{古|ふる}かった', '{古|ふる}くなかった'],
        ['{大|おお}きい', '{大|おお}きくない', '{大|おお}きかった', '{大|おお}きくなかった'],
        ['{多|おお}い', '{多|おお}くない', '{多|おお}かった', '{多|おお}くなかった'],
        ['{白|しろ}い', '{白|しろ}くない', '{白|しろ}かった', '{白|しろ}くなかった'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b12-kj-doc',
      title: 'Đọc to — thời tiết và tính từ quá khứ',
      note: 'Đọc cả câu không nhìn furigana. Chú ý đuôi: かった, くなかった đọc liền, không ngắt.',
      items: [
        { text: '{今日|きょう}はいい{天気|てんき}です。', ro: 'Kyō wa ii tenki desu.', vi: 'Hôm nay trời đẹp.' },
        { text: 'きのうは{雨|あめ}でした。', ro: 'Kinō wa ame deshita.', vi: 'Hôm qua trời mưa.' },
        { text: '{空|そら}がとてもきれいでした。', ro: 'Sora ga totemo kirei deshita.', vi: 'Bầu trời rất đẹp.' },
        { text: '{白|しろ}いいぬがいます。', ro: 'Shiroi inu ga imasu.', vi: 'Có một con chó trắng.' },
        { text: 'お{元気|げんき}ですか。', ro: 'Ogenki desu ka.', vi: 'Bạn khoẻ không?' },
        { text: '{先週|せんしゅう}はいそがしかったです。', ro: 'Senshū wa isogashikatta desu.', vi: 'Tuần trước tôi bận.' },
        { text: '{毎週|まいしゅう}テニスをします。', ro: 'Maishū tenisu o shimasu.', vi: 'Tuần nào tôi cũng chơi quần vợt.' },
        { text: 'この{本|ほん}は{高|たか}かったです。', ro: 'Kono hon wa takakatta desu.', vi: 'Quyển sách này đắt.' },
        { text: '{人|ひと}が{多|おお}かったです。', ro: 'Hito ga ōkatta desu.', vi: 'Người đông.' },
        { text: '{店|みせ}は{大|おお}きくなかったです。', ro: 'Mise wa ōkikunakatta desu.', vi: 'Cửa hàng không to.' },
        { text: '{電車|でんしゃ}は{新|あたら}しかったです。', ro: 'Densha wa atarashikatta desu.', vi: 'Tàu điện mới.' },
        { text: 'ゆうべのゆきは{白|しろ}かったです。', ro: 'Yūbe no yuki wa shirokatta desu.', vi: 'Tuyết đêm qua trắng.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**空**', options: ['くう', 'そら', 'あめ', 'しろ'], correct: 1, why: '空 một mình = そら. くう chỉ dùng trong từ ghép như くうこう.' },
        { q: '**白い**', options: ['くろい', 'ひろい', 'しろい', 'ふるい'], correct: 2, why: '白い = しろい (trắng). くろい là đen.' },
        { q: '**天気**', options: ['てんき', 'でんき', 'げんき', 'てんけ'], correct: 0, why: '天気 = てんき (thời tiết). でんき là 電気, げんき là 元気.' },
        { q: '**先週**', options: ['らいしゅう', 'まいしゅう', 'せんしゅ', 'せんしゅう'], correct: 3, why: '先週 = せんしゅう, しゅう có âm dài. らいしゅう là 来週.' },
        { q: '**元気**', options: ['てんき', 'げんき', 'もとき', 'がんき'], correct: 1, why: '元気 = げんき (khoẻ).' },
        { q: '**高かった** です', options: ['たかかった', 'たかった', 'たかいかった', 'やすかった'], correct: 0, why: '高い = たか・い → たか・かった, có **hai** chữ か liền nhau.' },
        { q: '**安くなかった** です', options: ['やすなかった', 'たかくなかった', 'やさしくなかった', 'やすくなかった'], correct: 3, why: '安い = やすい → やすくなかった.' },
        { q: 'Chữ nào là "**trắng**"?', options: ['日', '百', '白', '目'], correct: 2, why: '白 có nét phẩy trên đầu. 日 là mặt trời, 百 là trăm, 目 là mắt.' },
      ],
    },
    {
      t: 'write',
      id: 'b12-kj-viet',
      title: 'Tập viết chữ Hán Bài 12',
      note: 'Viết 6 chữ ✍: 空・白・気・週・天・雨. Chú ý 空 viết phần mái ở trên trước, 工 sau cùng; 白 viết nét phẩy nhỏ trước tiên; 気 có dấu chéo nhỏ メ ở trong; 週 viết 周 trước, bộ ⻌ sau cùng; 天 nét ngang trên dài hơn nét dưới khi in, viết tay ngang nhau cũng được.',
      chars: ['空', '白', '気', '週', '天', '雨'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b12-nghe',
  kind: 'listening',
  title: 'Nghe: đã thế nào, cái nào hơn, cái nào nhất?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: cảm nhận thật về việc đã qua, thứ được chọn cuối cùng sau khi so sánh, và lý do.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Tính từ quá khứ: nghe **đuôi**. ～かったです là "có", ～くなかったです là "không". Âm **くな** là chỗ quyết định.',
        'So sánh: nghe thấy **より** thì thứ vừa nói là thứ **kém hơn**; nghe thấy **のほうが** thì thứ vừa nói là thứ **hơn**.',
        'Người nói hay khen một điều rồi **でも** chê điều khác. Đợi hết câu hãy chọn.',
      ],
    },
    {
      t: 'listen',
      id: 'b12-nghe-1',
      title: 'Bài nghe 1 — Kim mua cái nào? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Kim mua cái cặp **nào**?". Có ba cái: đỏ, trắng, đen.',
      lines: [
        { who: 'てんいん', voice: 'ja-nam', text: 'いらっしゃいませ。かばんですか。', ro: 'Irasshaimase. Kaban desu ka.', vi: 'Kính chào quý khách. Quý khách tìm cặp ạ?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい。このあかいかばんはかわいいですね。いくらですか。', ro: 'Hai. Kono akai kaban wa kawaii desu ne. Ikura desu ka.', vi: 'Vâng. Cái cặp đỏ này dễ thương nhỉ. Bao nhiêu ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: '{8,000円|はっせんえん}です。', ro: 'Hassen\'en desu.', vi: '8.000 yên ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'ちょっと{高|たか}いですね。もっと{安|やす}いかばんはありますか。', ro: 'Chotto takai desu ne. Motto yasui kaban wa arimasu ka.', vi: 'Hơi đắt nhỉ. Có cái nào rẻ hơn không ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: 'この{白|しろ}いかばんは{5,000円|ごせんえん}です。くろいかばんは{4,000円|よんせんえん}です。くろいかばんがいちばん{安|やす}いです。', ro: 'Kono shiroi kaban wa gosen\'en desu. Kuroi kaban wa yonsen\'en desu. Kuroi kaban ga ichiban yasui desu.', vi: 'Cái trắng này 5.000 yên. Cái đen 4.000 yên. Cái đen là rẻ nhất ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'くろいかばんは{少|すこ}しおもいですね。{白|しろ}いかばんのほうがかるいです。', ro: 'Kuroi kaban wa sukoshi omoi desu ne. Shiroi kaban no hō ga karui desu.', vi: 'Cái đen hơi nặng nhỉ. Cái trắng nhẹ hơn.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'ええ、{白|しろ}いかばんはとてもかるいですよ。', ro: 'Ē, shiroi kaban wa totemo karui desu yo.', vi: 'Vâng, cái trắng rất nhẹ đấy ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、これをください。', ro: 'Ja, kore o kudasai.', vi: 'Vậy cho tôi cái này.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Kim mua cái cặp nào?', options: ['Cái đỏ', 'Cái trắng', 'Cái đen', 'Không mua cái nào'], correct: 1, why: '{白|しろ}いかばんのほうがかるいです → じゃ、これをください. Cái đen rẻ nhất nhưng nặng.' },
        { q: 'Vì sao Kim **không** mua cái đen?', options: ['Vì đắt nhất', 'Vì quá nhỏ', 'Vì nặng', 'Vì màu không đẹp'], correct: 2, why: 'くろいかばんは{少|すこ}しおもいですね. Cái đắt nhất là cái đỏ (8.000 yên).' },
        { q: 'Kim trả bao nhiêu?', options: ['4.000 yên', '8.000 yên', '9.000 yên', '5.000 yên'], correct: 3, why: 'Cái trắng giá {5,000円|ごせんえん}. {4,000円|よんせんえん} là cái đen, {8,000円|はっせんえん} là cái đỏ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b12-nghe-2',
      title: 'Bài nghe 2 — Cuối tuần của Tanaka (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Điều gì **không** tốt ở chuyến đi?". Nghe kỹ câu sau でも.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'たなかさん、おんせんのりょこうはどうでしたか。', ro: 'Tanaka-san, onsen no ryokō wa dō deshita ka.', vi: 'Tanaka ơi, chuyến đi suối nước nóng thế nào?' },
        { who: 'たなか', voice: 'ja-nam', text: 'たのしかったですよ。りょかんは{古|ふる}かったですが、とてもきれいでした。', ro: 'Tanoshikatta desu yo. Ryokan wa furukatta desu ga, totemo kirei deshita.', vi: 'Vui lắm. Quán trọ thì cũ nhưng rất sạch đẹp.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ごはんはおいしかったですか。', ro: 'Gohan wa oishikatta desu ka.', vi: 'Cơm có ngon không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'はい、{魚|さかな}がいちばんおいしかったです。', ro: 'Hai, sakana ga ichiban oishikatta desu.', vi: 'Có, món cá ngon nhất.' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。ゆきはありましたか。', ro: 'Ii desu ne. Yuki wa arimashita ka.', vi: 'Thích nhỉ. Có tuyết không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいえ、ゆきはありませんでした。{雨|あめ}でした。でも、あまりさむくなかったです。', ro: 'Iie, yuki wa arimasen deshita. Ame deshita. Demo, amari samukunakatta desu.', vi: 'Không, không có tuyết. Trời mưa. Nhưng không lạnh lắm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Quán trọ thế nào?', options: ['Mới và sạch đẹp', 'Cũ và không sạch', 'Mới nhưng chật', 'Cũ nhưng sạch đẹp'], correct: 3, why: '{古|ふる}かったですが、とてもきれいでした.' },
        { q: 'Thời tiết hôm đó thế nào?', options: ['Có tuyết, rất lạnh', 'Mưa, không lạnh lắm', 'Nắng, ấm', 'Mưa, rất lạnh'], correct: 1, why: '{雨|あめ}でした。でも、あまりさむくなかったです. Tuyết thì không có.' },
        { q: 'Tanaka khen món nào nhất?', options: ['Thịt bò', 'Rau', 'Cá', 'Tempura'], correct: 2, why: '{魚|さかな}がいちばんおいしかったです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b12-nghe-3',
      title: 'Bài nghe 3 — Đi bằng gì tới nhà cô Yamada? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Hai người đi bằng gì, **vì sao**?". Ghi ra giấy ba phương tiện và điều Kim nói về từng cái.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'あした、やまだ{先生|せんせい}のうちまで{何|なに}で{行|い}きましょうか。バスと{電車|でんしゃ}とどちらがいいですか。', ro: 'Ashita, Yamada-sensei no uchi made nani de ikimashō ka. Basu to densha to dochira ga ii desu ka.', vi: 'Mai mình đi gì tới nhà cô Yamada nhỉ? Xe buýt hay tàu điện thì hơn?' },
        { who: 'キム', voice: 'ja-nu', text: '{電車|でんしゃ}のほうがはやいですよ。{電車|でんしゃ}は{一時間|いちじかん}、バスは{二時間|にじかん}ぐらいです。', ro: 'Densha no hō ga hayai desu yo. Densha wa ichijikan, basu wa nijikan gurai desu.', vi: 'Tàu nhanh hơn đấy. Tàu một tiếng, xe buýt khoảng hai tiếng.' },
        { who: 'マイク', voice: 'ja-nam', text: 'タクシーはどうですか。', ro: 'Takushī wa dō desu ka.', vi: 'Taxi thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'タクシーはいちばんはやいですが、いちばん{高|たか}いですよ。', ro: 'Takushī wa ichiban hayai desu ga, ichiban takai desu yo.', vi: 'Taxi nhanh nhất nhưng cũng đắt nhất đấy.' },
        { who: 'マイク', voice: 'ja-nam', text: 'そうですか。じゃ、{電車|でんしゃ}ですか。', ro: 'Sō desu ka. Ja, densha desu ka.', vi: 'Vậy à. Thế đi tàu nhé?' },
        { who: 'キム', voice: 'ja-nu', text: 'でも、あしたはにもつが{多|おお}いですから、{電車|でんしゃ}はたいへんです。バスのほうがいいです。', ro: 'Demo, ashita wa nimotsu ga ōi desu kara, densha wa taihen desu. Basu no hō ga ii desu.', vi: 'Nhưng mai mình mang nhiều đồ nên đi tàu vất vả. Xe buýt thì hơn.' },
        { who: 'マイク', voice: 'ja-nam', text: 'そうですね。じゃ、はやく{行|い}きましょう。', ro: 'Sō desu ne. Ja, hayaku ikimashō.', vi: 'Đúng nhỉ. Vậy mình đi sớm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Hai người đi bằng gì?', options: ['Tàu điện', 'Taxi', 'Đi bộ rồi đi tàu', 'Xe buýt'], correct: 3, why: 'Lúc đầu Kim nói tàu nhanh hơn, sau đó đổi: バスのほうがいいです.' },
        { q: 'Vì sao họ chọn như vậy?', options: ['Vì nhanh nhất', 'Vì rẻ nhất', 'Vì mang nhiều đồ', 'Vì xe buýt ít người'], correct: 2, why: 'にもつが{多|おお}いですから. Nhanh nhất là taxi; bài không nói xe buýt rẻ nhất.' },
        { q: 'Đi xe buýt mất khoảng bao lâu?', options: ['2 tiếng', '1 tiếng', '1 tiếng rưỡi', '3 tiếng'], correct: 0, why: 'バスは{二時間|にじかん}ぐらい. Một tiếng là tàu điện.' },
      ],
    },
    {
      t: 'listen',
      id: 'b12-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn mình vừa đi du lịch về, bạn muốn hỏi chuyến đi ra sao. **Tình huống B**: cái áo bạn thử bị chật, bạn hỏi nhân viên.',
      lines: [
        { who: 'A-1', voice: 'ja-nam', text: 'りょこうはいつですか。', ro: 'Ryokō wa itsu desu ka.', vi: 'Chuyến du lịch là khi nào?' },
        { who: 'A-2', voice: 'ja-nam', text: 'りょこうはどうでしたか。', ro: 'Ryokō wa dō deshita ka.', vi: 'Chuyến du lịch thế nào?' },
        { who: 'A-3', voice: 'ja-nam', text: 'りょこうへ{行|い}きませんか。', ro: 'Ryokō e ikimasen ka.', vi: 'Đi du lịch không?' },
        { who: 'B-1', voice: 'ja-nu', text: 'もっと{大|おお}きいシャツはありますか。', ro: 'Motto ōkii shatsu wa arimasu ka.', vi: 'Có áo nào to hơn không ạ?' },
        { who: 'B-2', voice: 'ja-nu', text: 'このシャツは{大|おお}きかったです。', ro: 'Kono shatsu wa ōkikatta desu.', vi: 'Cái áo này to.' },
        { who: 'B-3', voice: 'ja-nu', text: 'いちばん{小|ちい}さいシャツをください。', ro: 'Ichiban chiisai shatsu o kudasai.', vi: 'Cho tôi cái áo nhỏ nhất.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (bạn mình vừa đi về) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Hỏi cảm nhận về việc đã xong → どうでしたか. {行|い}きませんか là lời rủ.' },
        { q: 'Tình huống B (áo chật) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Chật → cần cái to hơn: もっと{大|おお}きい. Câu 3 xin cái nhỏ nhất thì càng chật.' },
      ],
    },
    {
      t: 'listen',
      id: 'b12-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'しけんはむずかしかったですか。', ro: 'Shiken wa muzukashikatta desu ka.', vi: 'Bài kiểm tra có khó không?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'コーヒーとこうちゃとどちらがいいですか。', ro: 'Kōhī to kōcha to dochira ga ii desu ka.', vi: 'Cà phê và hồng trà, bạn muốn loại nào?' },
        { who: 'Câu 3', voice: 'ja-nu', text: '{日本|にほん}の{食|た}べもので{何|なに}がいちばんすきですか。', ro: 'Nihon no tabemono de nani ga ichiban suki desu ka.', vi: 'Trong các món Nhật bạn thích món gì nhất?' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'きのうはあつかったですね。', ro: 'Kinō wa atsukatta desu ne.', vi: 'Hôm qua nóng nhỉ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: しけんはむずかしかったですか。', options: ['いいえ、むずかしいです。', 'いいえ、かんたんでした。', 'はい、むずかしくなかったです。'], correct: 1, why: 'Đáp ở quá khứ và khớp はい／いいえ: いいえ → かんたんでした.' },
        { q: 'Câu 2: コーヒーとこうちゃとどちらがいいですか。', options: ['はい、いいです。', 'こうちゃよりいいです。', 'こうちゃのほうがいいです。'], correct: 2, why: 'どちら → chọn một thứ + のほうが. Câu này không đáp はい.' },
        { q: 'Câu 3: {日本|にほん}の{食|た}べもので{何|なに}がいちばんすきですか。', options: ['てんぷらです。', 'レストランです。', 'とてもすきです。'], correct: 0, why: 'Hỏi món gì → nêu tên món. レストラン là nơi chốn.' },
        { q: 'Câu 4: きのうはあつかったですね。', options: ['ええ、あついですか。', 'ええ、あつかったですね。', 'いいえ、さむいですよ。'], correct: 1, why: 'Người ta nhận xét về hôm qua → đồng ý bằng quá khứ. さむいです nói hiện tại, lệch thời gian.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b12-noi',
  kind: 'speaking',
  title: 'Nói: kể một chuyến đi, so sánh hai nơi, nói cái mình thích nhất',
  goal: 'Đọc trôi 12 câu mẫu có quá khứ và so sánh, rồi tự kể kỳ nghỉ vừa rồi, so quê mình với nơi đang ở.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: âm ngắt trong **かった** (ka-nghỉ-ta), **ずっと**, **もっと**; âm dài trong **ほう**, **りょこう**.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": kỳ nghỉ vừa rồi và mùa yêu thích.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b12-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 12',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Trong かった, chữ っ là một nhịp im lặng. Bỏ nhịp đó thì người nghe khó nhận ra quá khứ.',
      items: [
        { text: 'よかったです。', ipa: 'yokatta desu', vi: 'Tốt quá, may quá.' },
        { text: 'たのしかったです。', ipa: 'tanoshikatta desu', vi: '(Đã) vui.' },
        { text: 'どうでしたか。', ipa: 'dō deshita ka', vi: '(Đã) thế nào?' },
        { text: 'きのうは{雨|あめ}でした。', ipa: 'kinō wa ame deshita', vi: 'Hôm qua trời mưa.' },
        { text: 'どちらがいいですか。', ipa: 'dochira ga ii desu ka', vi: 'Cái nào tốt hơn?' },
        { text: 'どちらもすきです。', ipa: 'dochira mo suki desu', vi: 'Tôi thích cả hai.' },
        { text: 'こうちゃのほうがすきです。', ipa: 'kōcha no hō ga suki desu', vi: 'Tôi thích hồng trà hơn.' },
        { text: 'もっと{安|やす}いシャツはありますか。', ipa: 'motto yasui shatsu wa arimasu ka', vi: 'Có áo nào rẻ hơn không?' },
        { text: 'ホテルはあまり{高|たか}くなかったです。', ipa: 'hoteru wa amari takakunakatta desu', vi: 'Khách sạn không đắt lắm.' },
        { text: '{今日|きょう}はきのうよりあたたかいです。', ipa: 'kyō wa kinō yori atatakai desu', vi: 'Hôm nay ấm hơn hôm qua.' },
        { text: 'きせつの{中|なか}であきがいちばんすきです。', ipa: 'kisetsu no naka de aki ga ichiban suki desu', vi: 'Trong các mùa tôi thích mùa thu nhất.' },
        { text: 'しんかんせんはバスよりずっとはやいです。', ipa: 'shinkansen wa basu yori zutto hayai desu', vi: 'Shinkansen nhanh hơn xe buýt nhiều.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**たのしかった**: thiếu nhịp ngắt thì thành ~~tanoshikata~~. Đếm nhịp: ta-no-shi-ka-(nghỉ)-ta.',
        '**あたたかかった**: hai chữ か liền nhau, đọc đủ cả hai: a-ta-ta-ka-ka-(nghỉ)-ta.',
        '**ほう** đọc hō, một chữ ô kéo dài, không đọc "hô-u" rời ra.',
        '**りょこう** (chuyến du lịch): ryo ngắn, kō dài. Đừng đọc りょうこう.',
        '**いちばん**: ち đọc nhẹ, không nhấn như "chi" tiếng Việt.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về kỳ nghỉ',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'なつ{休|やす}みはどうでしたか。', ro: 'Natsuyasumi wa dō deshita ka.', vi: 'Kỳ nghỉ hè của bạn thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: 'とてもたのしかったです。かぞくとダナンへ{行|い}きました。', ro: 'Totemo tanoshikatta desu. Kazoku to Danan e ikimashita.', vi: 'Vui lắm ạ. Em đi Đà Nẵng với gia đình.' },
        { who: 'Giám khảo', role: 'examiner', text: '{天気|てんき}はよかったですか。', ro: 'Tenki wa yokatta desu ka.', vi: 'Thời tiết có đẹp không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、よかったです。でも、{人|ひと}がとても{多|おお}かったです。', ro: 'Hai, yokatta desu. Demo, hito ga totemo ōkatta desu.', vi: 'Dạ có. Nhưng rất đông người ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'ダナンとハノイとどちらがすきですか。', ro: 'Danan to Hanoi to dochira ga suki desu ka.', vi: 'Đà Nẵng và Hà Nội, bạn thích nơi nào hơn?' },
        { who: 'Thí sinh', role: 'candidate', text: 'ダナンのほうがすきです。うみがきれいですから。', ro: 'Danan no hō ga suki desu. Umi ga kirei desu kara.', vi: 'Em thích Đà Nẵng hơn. Vì biển đẹp ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{食|た}べもので{何|なに}がいちばんすきですか。', ro: 'Tabemono de nani ga ichiban suki desu ka.', vi: 'Bạn thích món ăn gì nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: 'フォーがいちばんすきです。', ro: 'Fō ga ichiban suki desu.', vi: 'Em thích phở nhất ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **どうでしたか** → một tính từ quá khứ **trước**, rồi kể một việc: たのしかったです。ダナンへ{行|い}きました。',
        'Bí từ thì có ba câu dùng được cho gần như mọi chuyến đi: **たのしかったです**, **きれいでした**, **{人|ひと}が{多|おお}かったです**.',
        'Hỏi **どちらが** → ～のほうが + **から** nói lý do. Thêm lý do là câu trả lời dài gấp đôi.',
        'Không chọn được thì nói **どちらもすきです**. Đó là câu trả lời đầy đủ, không phải né tránh.',
      ],
    },
    {
      t: 'speak',
      id: 'b12-noi-ghi-am',
      part: '1',
      questions: [
        'せんしゅうの しゅうまつは どう でしたか。',
        'あなたの くにと にほんと どちらが あつい ですか。',
        'きせつの なかで いつが いちばん すき ですか。どうして ですか。',
        'でんしゃと バスと どちらが すき ですか。',
        'たべものの なかで なにが いちばん すき ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b12-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 12 — dịch, chia quá khứ, ghép câu so sánh, đọc hiểu',
  goal: 'Tự viết câu quá khứ với cả hai nhóm tính từ, so sánh hai thứ và nói cái nhất; đọc hiểu một bài kể chuyến đi.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được; じゃありませんでした hay じゃなかったです đều được).',
        '**Trắc nghiệm** 12 câu: chia quá khứ, より và ほう, từ để hỏi, ずっと và もっと.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Hai chuyến đi" của Kim.',
      ],
    },
    {
      t: 'quiz',
      id: 'b12-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N／A(な) でした · A(い) かったです／くなかったです · A は B より · A と B と どちらが · ～のほうが · いちばん',
      items: [
        { q: 'Hôm qua trời mưa.', answers: ans('きのうは{雨|あめ}でした。'), hint: 'きのう, 雨' },
        { q: 'Chuyến đi rất vui.', answers: ans('りょこうはとてもたのしかったです。'), hint: 'りょこう, とても, たのしい', why: 'Tính từ い: たのしい → たのしかったです.' },
        { q: 'Khách sạn không đắt.', answers: ans('ホテルは{高|たか}くなかったです。'), hint: 'ホテル, 高い', why: '{高|たか}くない → {高|たか}くなかった.' },
        { q: 'Phòng yên tĩnh (kể chuyện đã qua).', answers: ans('へやはしずかでした。'), hint: 'へや, しずか', why: 'しずか là nhóm な → でした.' },
        { q: 'Thời tiết không đẹp (kể chuyện đã qua).', answers: ans('{天気|てんき}はよくなかったです。', 'いい{天気|てんき}じゃありませんでした。'), hint: '天気, いい', why: 'いい → よくなかった.' },
        { q: 'Bài kiểm tra thế nào? (đã thi xong)', answers: ans('しけんはどうでしたか。'), hint: 'しけん, どう' },
        { q: 'Shinkansen nhanh hơn xe buýt.', answers: ans('しんかんせんはバスよりはやいです。', 'しんかんせんのほうがバスよりはやいです。', 'バスよりしんかんせんのほうがはやいです。'), hint: 'しんかんせん, バス, より' },
        { q: 'Cà phê và hồng trà, bạn thích loại nào hơn?', answers: ans('コーヒーとこうちゃとどちらがすきですか。', 'コーヒーとこうちゃとどっちがすきですか。', 'こうちゃとコーヒーとどちらがすきですか。', 'コーヒーとこうちゃ、どちらがすきですか。'), hint: 'コーヒー, こうちゃ, どちら' },
        { q: 'Tôi thích hồng trà hơn.', answers: ans('こうちゃのほうがすきです。', 'わたしはこうちゃのほうがすきです。'), hint: 'こうちゃ, ほう' },
        { q: 'Trong các mùa, tôi thích mùa thu nhất.', answers: ans('きせつの{中|なか}であきがいちばんすきです。', 'わたしはきせつの{中|なか}であきがいちばんすきです。', 'きせつであきがいちばんすきです。'), hint: 'きせつ, あき, いちばん' },
        { q: 'Hôm nay lạnh hơn hôm qua nhiều.', answers: ans('{今日|きょう}はきのうよりずっとさむいです。'), hint: '今日, きのう, ずっと, さむい', why: 'Có より thì "nhiều" = ずっと.' },
        { q: 'Có cái cặp nào to hơn nữa không?', answers: ans('もっと{大|おお}きいかばんはありますか。', 'もっと{大|おお}きいかばんがありますか。'), hint: 'もっと, 大きい, かばん' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'おとといはとてもいそがし ___ です。', options: ['でした', 'い', 'くない', 'かった'], correct: 3, why: 'おととい là quá khứ, いそがしい nhóm い → いそがしかったです.' },
        { q: 'りょかんの{人|ひと}はしんせつ ___。', options: ['でした', 'かったです', 'なでした', 'くなかったです'], correct: 0, why: 'しんせつ là nhóm な → でした.' },
        { q: 'ゆうべはあまりさむ ___ です。', options: ['かった', 'くないでした', 'くなかった', 'じゃなかった'], correct: 2, why: 'あまり kéo theo phủ định, ゆうべ là quá khứ → さむくなかったです.' },
        { q: 'そのえいがは ___ です。', options: ['つまらないでした', 'つまらなかった', 'つまらく', 'つまらかった'], correct: 1, why: 'つまらない → つまらな + かった.' },
        { q: 'このへやはあのへや ___ ひろいです。', options: ['ほう', 'から', 'より', 'まで'], correct: 2, why: 'So với phòng kia → より.' },
        { q: '「どちらがいいですか。」「あかいかさ ___ がいいです。」', options: ['のほう', 'より', 'ほう', 'の{中|なか}'], correct: 0, why: 'Trả lời どちら → Nのほうが. Phải có の.' },
        { q: 'スポーツの{中|なか}で ___ がいちばんすきですか。', options: ['どちら', '{何|なん}', 'だれ', 'いつ'], correct: 1, why: 'Môn thể thao, nhiều hơn hai → {何|なに}が. どちら chỉ dùng cho hai thứ.' },
        { q: '{一年|いちねん}で ___ がいちばんいそがしいですか。', options: ['どこ', 'だれ', 'どちら', 'いつ'], correct: 3, why: 'Hỏi thời gian trong năm → いつが.' },
        { q: 'バスはタクシーより ___ {安|やす}いです。', options: ['ずっと', 'とても', 'いちばん', 'たくさん'], correct: 0, why: 'Có より, chênh nhiều → ずっと.' },
        { q: 'すみません、___ かるいかばんはありますか。', options: ['ずっと', 'より', 'もっと', 'ほう'], correct: 2, why: 'Xin cái "hơn nữa" so với cái đang cầm → もっと.' },
        { q: 'マイクさんとわたしは ___ クラスです。', options: ['おなじな', 'おなじ', 'おなじの', 'おなじで'], correct: 1, why: 'おなじ đứng thẳng trước danh từ, không thêm な hay の.' },
        { q: '「うどんとそばとどちらがすきですか。」「___ すきです。」', options: ['どちらが', 'どちらの', 'どちらで', 'どちらも'], correct: 3, why: 'Thích cả hai → どちらも.' },
      ],
    },
    {
      t: 'build',
      id: 'b12-bt-ghep',
      title: 'Ghép câu — quá khứ và so sánh',
      items: [
        { vi: 'Suối nước nóng rất tuyệt.', chips: ['おんせんは', 'とても', 'よかった', 'です。', 'いかった'], answer: ['おんせんは', 'とても', 'よかった', 'です。'], ro: 'Onsen wa totemo yokatta desu.' },
        { vi: 'Hôm kia không phải ngày nghỉ.', chips: ['おとといは', '{休|やす}み', 'じゃありません', 'でした。', 'かったです。'], answer: ['おとといは', '{休|やす}み', 'じゃありません', 'でした。'], ro: 'Ototoi wa yasumi ja arimasen deshita.' },
        { vi: 'Chị tôi nấu ăn giỏi hơn tôi.', chips: ['あねは', 'わたし', 'より', 'りょうりが', '{上手|じょうず}です。', 'ほう'], answer: ['あねは', 'わたし', 'より', 'りょうりが', '{上手|じょうず}です。'], alt: [['あねは', 'りょうりが', 'わたし', 'より', '{上手|じょうず}です。']], ro: 'Ane wa watashi yori ryōri ga jōzu desu.' },
        { vi: 'Mùa hè và mùa đông, bạn thích mùa nào hơn?', chips: ['なつと', 'ふゆと', 'どちらが', 'すきですか。', 'いちばん'], answer: ['なつと', 'ふゆと', 'どちらが', 'すきですか。'], alt: [['ふゆと', 'なつと', 'どちらが', 'すきですか。']], ro: 'Natsu to fuyu to dochira ga suki desu ka.' },
        { vi: 'Đây là khách sạn rẻ nhất trong thành phố này.', chips: ['これは', 'このまちで', 'いちばん', '{安|やす}い', 'ホテルです。', 'より'], answer: ['これは', 'このまちで', 'いちばん', '{安|やす}い', 'ホテルです。'], ro: 'Kore wa kono machi de ichiban yasui hoteru desu.' },
        { vi: 'Máy tính này nhẹ hơn máy tính của tôi.', chips: ['このパソコンは', 'わたしのパソコン', 'より', 'かるいです。', 'のほうが'], answer: ['このパソコンは', 'わたしのパソコン', 'より', 'かるいです。'], ro: 'Kono pasokon wa watashi no pasokon yori karui desu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — {二|ふた}つのりょこう (Hai chuyến đi)',
      intro: 'Kim viết về hai chuyến du lịch trong năm. Đọc rồi trả lời câu hỏi. Từ mới: **ゆっくり** = thong thả · **ほっかいどう** = Hokkaido (đảo phía bắc) · **おきなわ** = Okinawa (đảo phía nam).',
      paras: [
        { label: '1', text: 'わたしは{今年|ことし}{二|に}かいりょこうをしました。{2月|にがつ}にほっかいどうへ、{7月|しちがつ}におきなわへ{行|い}きました。' },
        { label: '2', text: 'ほっかいどうはとてもさむかったです。{毎日|まいにち}ゆきでした。でも、{空|そら}がきれいでした。よるはりょかんのおんせんでゆっくり{休|やす}みました。りょかんは{古|ふる}かったですが、ごはんがとてもおいしかったです。' },
        { label: '3', text: 'おきなわはあつかったですが、うみがとてもきれいでした。ホテルはうみの{前|まえ}にありました。へやはひろくなかったですが、あかるかったです。{人|ひと}が{多|おお}かったですから、{店|みせ}は{少|すこ}したいへんでした。' },
        { label: '4', text: 'ひこうきはほっかいどうのほうが{安|やす}かったです。でも、ホテルはおきなわのほうがずっと{高|たか}かったです。どちらもたのしかったですが、わたしはゆきがすきですから、ほっかいどうのほうがすきです。{来年|らいねん}も{行|い}きます。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Năm nay tôi đi du lịch hai lần. Tháng 2 đi Hokkaido, tháng 7 đi Okinawa.',
        '**2**: Hokkaido rất lạnh. Ngày nào cũng có tuyết. Nhưng bầu trời đẹp. Buổi tối tôi nghỉ ngơi thong thả ở suối nước nóng của quán trọ. Quán trọ cũ nhưng cơm rất ngon.',
        '**3**: Okinawa nóng nhưng biển rất đẹp. Khách sạn ở trước biển. Phòng không rộng nhưng sáng. Vì đông người nên đi cửa hàng hơi vất vả.',
        '**4**: Vé máy bay thì Hokkaido rẻ hơn. Nhưng khách sạn thì Okinawa đắt hơn nhiều. Cả hai đều vui, nhưng vì thích tuyết nên tôi thích Hokkaido hơn. Năm sau tôi lại đi.',
      ],
    },
    {
      t: 'mcq',
      id: 'b12-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Thời tiết ở Hokkaido thế nào?', options: ['Rất lạnh, ngày nào cũng có tuyết', 'Lạnh nhưng ngày nào cũng nắng', 'Ấm và nhiều mây', 'Mưa suốt chuyến đi'], correct: 0, why: 'とてもさむかったです。{毎日|まいにち}ゆきでした.' },
        { q: 'Phòng khách sạn ở Okinawa thế nào?', options: ['Rộng và sáng', 'Không rộng nhưng sáng', 'Không rộng và tối', 'Rộng nhưng cũ'], correct: 1, why: 'へやはひろくなかったですが、あかるかったです. Cũ là quán trọ ở Hokkaido.' },
        { q: 'Khoản nào ở Okinawa đắt hơn nhiều?', options: ['Đồ ăn', 'Vé tàu', 'Khách sạn', 'Suối nước nóng'], correct: 2, why: 'ホテルはおきなわのほうがずっと{高|たか}かったです.' },
        { q: 'Vì sao Kim thích Hokkaido hơn?', options: ['Vì cơm rẻ hơn', 'Vì phòng rộng hơn', 'Vì ít người hơn', 'Vì thích tuyết'], correct: 3, why: 'ゆきがすきですから、ほっかいどうのほうがすきです.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Kim đi Okinawa vào mùa đông', 'Khách sạn ở Okinawa xa biển', 'Cả hai chuyến đi đều vui', 'Năm sau Kim không đi đâu'], correct: 2, why: 'どちらもたのしかったです. Okinawa đi tháng 7; khách sạn ở trước biển; năm sau Kim lại đi.' },
      ],
    },
  ],
};

export const BAI_12: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
