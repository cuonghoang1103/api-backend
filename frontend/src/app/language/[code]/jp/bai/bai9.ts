/**
 * KHOÁ JP · Bài 9 — Thích, giỏi, hiểu: N が すき・きらい・上手・下手, N が 分かります, どんな N が,
 * N1 は N2 が [tính từ], ～から (lý do), どうして (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 8 (すき, 上手 là tính từ な) và Bài 6 (を): dạy khi nào phải đổi sang が.
 * "Thích LÀM gì" (danh từ hoá động từ) để bài sau; ở đây chỉ dùng danh từ.
 *
 * Chữ viết: chữ Hán N5 có furigana ({上手|じょうず}, {下手|へた}, {分|わ}かります, {少|すこ}し);
 * từ có chữ ngoài N5 viết kana (すき, うた, あたま, びょうき).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng các dạng phủ định cùng nghĩa (じゃ/では, くないです/くありません).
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
      for (const x of [b, b.replace(/じゃありません/g, 'じゃないです'), b.replace(/くないです/g, 'くありません')]) {
        out.add(x);
        out.add(x.replace(/じゃ(あり|ない)/g, 'では$1'));
      }
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b9-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: どんな スポーツが すきですか・どうしてですか',
  goal: 'Nói mình thích gì, giỏi hay kém gì, hiểu tới đâu; từ chối lời rủ cho khéo và nói được lý do.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 9 — hôm nay học gì',
      items: [
        '**N が すきです** = thích N · **N が きらいです** = ghét N.',
        '**N が {上手|じょうず}です** = giỏi N · **N が {下手|へた}です** = kém N.',
        '**N が {分|わ}かります** = hiểu N. Mức độ: よく → だいたい → {少|すこ}し → あまり～ません → ぜんぜん～ません.',
        '**～から、…** = **vì** ～ nên … · hỏi lý do: **どうしてですか**.',
        'Điểm chung của cả bài: thứ mình thích, giỏi, hiểu đi với **が**, không đi với を.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 9 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Tanaka hỏi sở thích', 'Nói thích môn gì, chơi có giỏi không, hiểu luật hay không.', 'どんな N が すきですか, {上手|じょうず}じゃありません, ぜんぜん{分|わ}かりません'],
        ['2. Cô giáo khen tiếng Nhật', 'Nói hiểu tới đâu, đáp lời khen cho đúng kiểu Nhật.', 'Nが{分|わ}かりますか, まだまだです'],
        ['3. Mike rủ đi karaoke', 'Từ chối khéo, nói lý do.', '～はちょっと……, どうしてですか, ～から'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: tiếng Việt nói "thích **bóng đá**", "hiểu **tiếng Nhật**", trông như có tân ngữ. Tiếng Nhật coi すき, {上手|じょうず} là **tính từ**, nghĩa gần với "bóng đá thì (tôi) ưa". Tính từ không có tân ngữ nên không có を. Hãy học cả cụm: **サッカーがすき**, **{日本語|にほんご}が{分|わ}かります**.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Tanaka hỏi sở thích: どんなスポーツがすきですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ, Tanaka thấy Lan xem ảnh một trận bóng trên điện thoại nên hỏi chuyện. Lan thích bóng đá nhưng không biết gì về bóng chày.',
    },
    {
      t: 'dialogue',
      title: 'Giờ nghỉ',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさんはスポーツがすきですか。', ro: 'Ran-san wa supōtsu ga suki desu ka.', vi: 'Lan có thích thể thao không?' },
        { who: 'ラン', role: 'a', text: 'はい、すきです。', ro: 'Hai, suki desu.', vi: 'Có, mình thích.' },
        { who: 'たなか', role: 'b', text: 'どんなスポーツがすきですか。', ro: 'Donna supōtsu ga suki desu ka.', vi: 'Bạn thích môn nào?' },
        { who: 'ラン', role: 'a', text: 'サッカーがだいすきです。でも、あまり{上手|じょうず}じゃありません。', ro: 'Sakkā ga daisuki desu. Demo, amari jōzu ja arimasen.', vi: 'Mình rất thích bóng đá. Nhưng chơi không giỏi lắm.' },
        { who: 'たなか', role: 'b', text: 'ぼくはやきゅうがすきです。よくテレビで{見|み}ます。', ro: 'Boku wa yakyū ga suki desu. Yoku terebi de mimasu.', vi: 'Mình thích bóng chày. Mình hay xem trên ti vi.' },
        { who: 'ラン', role: 'a', text: 'やきゅうですか。わたしはやきゅうがぜんぜん{分|わ}かりません。', ro: 'Yakyū desu ka. Watashi wa yakyū ga zenzen wakarimasen.', vi: 'Bóng chày à. Mình chẳng hiểu gì về bóng chày cả.' },
        { who: 'たなか', role: 'b', text: 'じゃ、どようびにいっしょに{見|み}ませんか。おもしろいですよ。', ro: 'Ja, doyōbi ni isshoni mimasen ka. Omoshiroi desu yo.', vi: 'Vậy thứ Bảy cùng xem không? Hay lắm đấy.' },
        { who: 'ラン', role: 'a', text: 'いいですね。{見|み}ましょう。', ro: 'Ii desu ne. Mimashō.', vi: 'Hay đấy. Xem đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**スポーツがすきですか** hỏi chung. **どんなスポーツがすきですか** hỏi cụ thể môn nào. Hỏi chung trước, cụ thể sau là cách bắt chuyện tự nhiên.',
        'Trả lời ngắn chỉ cần **はい、すきです**. Không cần nhắc lại スポーツが.',
        '**だいすき** = rất thích. Nói だいすき rồi thì không thêm とても.',
        '**{上手|じょうず}じゃありません**: {上手|じょうず} là tính từ な, phủ định như Bài 8.',
        '**ぜんぜん{分|わ}かりません** = hoàn toàn không hiểu. ぜんぜん kéo theo **phủ định**, giống あまり.',
        '**やきゅうですか** với giọng xuống nhẹ là nhắc lại điều vừa nghe ("bóng chày à"), không phải câu hỏi thật.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'スポーツがすきですか。', ro: 'Supōtsu ga suki desu ka.', vi: 'Bạn có thích thể thao không?' },
        { en: 'どんなスポーツがすきですか。', ro: 'Donna supōtsu ga suki desu ka.', vi: 'Bạn thích môn thể thao nào?' },
        { en: 'サッカーがだいすきです。', ro: 'Sakkā ga daisuki desu.', vi: 'Tôi rất thích bóng đá.' },
        { en: 'あまり{上手|じょうず}じゃありません。', ro: 'Amari jōzu ja arimasen.', vi: 'Tôi không giỏi lắm.' },
        { en: 'やきゅうがぜんぜん{分|わ}かりません。', ro: 'Yakyū ga zenzen wakarimasen.', vi: 'Tôi chẳng hiểu gì về bóng chày.' },
        { en: 'いっしょに{見|み}ませんか。', ro: 'Isshoni mimasen ka.', vi: 'Cùng xem không?' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Cô giáo khen: {日本語|にほんご}が{上手|じょうず}ですね' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan đứng nhìn tờ giấy dán trên bảng. Cô Yamada tới hỏi có đọc được không. Cô khen, và Lan đáp lại theo kiểu người Nhật hay đáp.',
    },
    {
      t: 'dialogue',
      title: 'Trước bảng tin',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ランさん、このかんじが{分|わ}かりますか。', ro: 'Ran-san, kono kanji ga wakarimasu ka.', vi: 'Lan, em có hiểu chữ Hán này không?' },
        { who: 'ラン', role: 'a', text: 'はい、{少|すこ}し{分|わ}かります。でも、いみがよく{分|わ}かりません。', ro: 'Hai, sukoshi wakarimasu. Demo, imi ga yoku wakarimasen.', vi: 'Dạ, em hiểu một chút. Nhưng nghĩa thì em không rõ ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'これは「{上手|じょうず}」です。いいことばですよ。', ro: 'Kore wa "jōzu" desu. Ii kotoba desu yo.', vi: 'Đây là chữ "jōzu". Một từ hay đấy.' },
        { who: 'ラン', role: 'a', text: 'あ、{分|わ}かりました。ありがとうございます。', ro: 'A, wakarimashita. Arigatō gozaimasu.', vi: 'A, em hiểu rồi. Em cảm ơn cô ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさんは{日本語|にほんご}が{上手|じょうず}ですね。', ro: 'Ran-san wa Nihongo ga jōzu desu ne.', vi: 'Lan giỏi tiếng Nhật nhỉ.' },
        { who: 'ラン', role: 'a', text: 'いいえ、まだまだです。', ro: 'Iie, madamada desu.', vi: 'Dạ không, em còn kém lắm ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'かんじはすきですか。', ro: 'Kanji wa suki desu ka.', vi: 'Em có thích chữ Hán không?' },
        { who: 'ラン', role: 'a', text: 'はい。むずかしいですが、おもしろいですから、すきです。', ro: 'Hai. Muzukashii desu ga, omoshiroi desu kara, suki desu.', vi: 'Có ạ. Khó nhưng vì thú vị nên em thích.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**いみがよく{分|わ}かりません** = không hiểu **rõ** nghĩa. よく ở đây là "rõ, kỹ", không phải "hay, thường".',
        '**{分|わ}かりました** (đã hiểu) dùng lúc **vừa hiểu ra**. **{分|わ}かります** nói về khả năng hiểu.',
        '**まだまだです** = "còn kém lắm". Được khen {上手|じょうず}ですね thì đáp như vậy là vừa. Đáp はい、{上手|じょうず}です nghe tự cao.',
        '**かんじはすきですか**: chỗ này dùng **は** vì chữ Hán đang là đề tài hai người nói từ nãy. Hỏi lần đầu thì dùng **が**.',
        '**おもしろいですから、すきです**: lý do đứng **trước** から, kết quả đứng sau.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'このかんじが{分|わ}かりますか。', ro: 'Kono kanji ga wakarimasu ka.', vi: 'Bạn có hiểu chữ Hán này không?' },
        { en: 'はい、{少|すこ}し{分|わ}かります。', ro: 'Hai, sukoshi wakarimasu.', vi: 'Có, tôi hiểu một chút.' },
        { en: 'いみがよく{分|わ}かりません。', ro: 'Imi ga yoku wakarimasen.', vi: 'Tôi không hiểu rõ nghĩa.' },
        { en: '{日本語|にほんご}が{上手|じょうず}ですね。', ro: 'Nihongo ga jōzu desu ne.', vi: 'Bạn giỏi tiếng Nhật nhỉ.' },
        { en: 'いいえ、まだまだです。', ro: 'Iie, madamada desu.', vi: 'Không, tôi còn kém lắm.' },
        { en: 'おもしろいですから、すきです。', ro: 'Omoshiroi desu kara, suki desu.', vi: 'Vì thú vị nên tôi thích.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Từ chối cho khéo: こんばんはちょっと……' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike rủ cả nhóm đi karaoke. Lan mai có bài kiểm tra, còn Kim ngại vì hát dở. Hãy để ý cách Lan từ chối mà không nói thẳng chữ "không".',
    },
    {
      t: 'dialogue',
      title: 'Sau giờ học',
      lines: [
        { who: 'マイク', role: 'b', text: 'こんばんみんなでカラオケへ{行|い}きませんか。', ro: 'Konban minnade karaoke e ikimasen ka.', vi: 'Tối nay cả nhóm đi karaoke không?' },
        { who: 'ラン', role: 'a', text: 'すみません。こんばんはちょっと……。', ro: 'Sumimasen. Konban wa chotto……', vi: 'Xin lỗi nhé. Tối nay thì hơi…' },
        { who: 'マイク', role: 'b', text: 'そうですか。しゅくだいですか。', ro: 'Sō desu ka. Shukudai desu ka.', vi: 'Vậy à. Bạn có bài tập à?' },
        { who: 'ラン', role: 'a', text: 'いいえ、あしたはしけんですから、うちでべんきょうします。', ro: 'Iie, ashita wa shiken desu kara, uchi de benkyō shimasu.', vi: 'Không, mai có bài kiểm tra nên mình học ở nhà.' },
        { who: 'マイク', role: 'b', text: 'ざんねんですね。キムさんは？', ro: 'Zannen desu ne. Kimu-san wa?', vi: 'Tiếc nhỉ. Còn Kim?' },
        { who: 'キム', role: 'c', text: 'わたしも{行|い}きません。うたが{下手|へた}ですから。', ro: 'Watashi mo ikimasen. Uta ga heta desu kara.', vi: 'Mình cũng không đi. Vì mình hát dở.' },
        { who: 'マイク', role: 'b', text: 'だいじょうぶですよ。ぼくも{下手|へた}です。でも、うたがだいすきです。', ro: 'Daijōbu desu yo. Boku mo heta desu. Demo, uta ga daisuki desu.', vi: 'Không sao đâu. Mình cũng hát dở. Nhưng mình rất thích hát.' },
        { who: 'キム', role: 'c', text: 'じゃ、{行|い}きます！', ro: 'Ja, ikimasu!', vi: 'Vậy thì đi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**こんばんはちょっと……** bỏ lửng là đủ hiểu "không tiện". Đây là cách từ chối thường gặp nhất, và người Nhật ít khi hỏi dồn sau câu này.',
        '**こんばん は** ở đây là "tối nay thì", は đọc **wa**. Trông giống lời chào こんばんは vì gốc của lời chào chính là cụm này.',
        '**あしたはしけんですから、うちでべんきょうします**: lý do + から, rồi tới việc mình làm.',
        '**うたが{下手|へた}ですから。** Kết quả đã nói ở câu trước (không đi) nên câu lý do đứng một mình, kết thúc bằng **から**.',
        '**ざんねんですね** = tiếc nhỉ. Câu đáp lịch sự khi bị từ chối.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'カラオケへ{行|い}きませんか。', ro: 'Karaoke e ikimasen ka.', vi: 'Đi karaoke không?' },
        { en: 'すみません。こんばんはちょっと……。', ro: 'Sumimasen. Konban wa chotto……', vi: 'Xin lỗi. Tối nay thì hơi…' },
        { en: 'あしたはしけんですから、うちでべんきょうします。', ro: 'Ashita wa shiken desu kara, uchi de benkyō shimasu.', vi: 'Mai có bài kiểm tra nên tôi học ở nhà.' },
        { en: 'うたが{下手|へた}ですから。', ro: 'Uta ga heta desu kara.', vi: 'Vì tôi hát dở.' },
        { en: 'ざんねんですね。', ro: 'Zannen desu ne.', vi: 'Tiếc nhỉ.' },
        { en: 'うたがだいすきです。', ro: 'Uta ga daisuki desu.', vi: 'Tôi rất thích hát.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Dùng を theo tiếng Việt: ~~サッカーをすきです~~ → **サッカーがすきです**.',
        'Chia すき như động từ: ~~すきます~~, ~~すきません~~ → **すきです**, **すきじゃありません**.',
        'Tự khen: ~~わたしは{日本語|にほんご}が{上手|じょうず}です~~ → **{日本語|にほんご}が{少|すこ}し{分|わ}かります**.',
        'Để から sau kết quả như "vì" tiếng Việt: ~~からしけんです、べんきょうします~~ → **しけんですから、べんきょうします**.',
        'Quên です trước から khi lý do là danh từ: ~~しけんから、…~~ → **しけんですから、…**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b9-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: thích và ghét, sở thích, học tiếng, cơ thể, lý do',
  goal: 'Nhớ 56 từ: nhóm từ đi với が (すき, 上手, 分かります), tên các sở thích, từ dùng khi học tiếng, bộ phận cơ thể và từ nói lý do.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '7 nhóm: **thích – giỏi**, **hiểu và mức độ**, **sở thích**, **học tiếng**, **con vật – đồ uống – màu**, **cơ thể – nhiều ít**, **lý do**.',
        'Học thuộc cả **が** đi kèm: ＿**が**すき, ＿**が**{上手|じょうず}, ＿**が**{分|わ}かります.',
        '**すき, きらい, {上手|じょうず}, {下手|へた}** đều là **tính từ な**. きらい tận cùng là い mà vẫn thuộc nhóm な, như きれい ở Bài 8.',
        'Từ bài này trở đi, **すこし** viết là **{少|すこ}し** và **わかります** viết là **{分|わ}かります**.',
      ],
    },
    { t: 'h', text: '1. Thích, ghét, giỏi, kém' },
    {
      t: 'vocab',
      items: [
        { w: 'すき', pos: 'tính từ な', ipa: 'suki', vi: 'thích', ex: 'わたしはねこがすきです。', exRo: 'Watashi wa neko ga suki desu.', exVi: 'Tôi thích mèo.', more: 'Chữ Hán 好き (HẢO). ⚠️ Nói với một người 「～さんがすきです」 là **tỏ tình**.' },
        { w: 'だいすき', pos: 'tính từ な', ipa: 'daisuki', vi: 'rất thích', ex: 'いもうとはアニメがだいすきです。', exRo: 'Imōto wa anime ga daisuki desu.', exVi: 'Em gái tôi rất thích phim hoạt hình.', more: 'だい (大) + すき. Không cần とても.' },
        { w: 'きらい', pos: 'tính từ な', ipa: 'kirai', vi: 'ghét, không thích', ex: 'おとうとはやさいがきらいです。', exRo: 'Otōto wa yasai ga kirai desu.', exVi: 'Em trai tôi ghét rau.', more: '⚠️ Nghe **mạnh**. Lịch sự hơn: あまり すき じゃ ありません. Đừng lẫn với **きれい** (đẹp).' },
        { w: '{上手|じょうず}', pos: 'tính từ な', ipa: 'jōzu', vi: 'giỏi, khéo', ex: 'たなかさんはテニスが{上手|じょうず}です。', exRo: 'Tanaka-san wa tenisu ga jōzu desu.', exVi: 'Anh Tanaka giỏi quần vợt.', more: '{上手|じょうず}: THƯỢNG + THỦ, "tay trên". Dùng để khen **người khác**.' },
        { w: '{下手|へた}', pos: 'tính từ な', ipa: 'heta', vi: 'kém, vụng', ex: 'わたしはうたが{下手|へた}です。', exRo: 'Watashi wa uta ga heta desu.', exVi: 'Tôi hát dở.', more: '{下手|へた}: HẠ + THỦ, "tay dưới". Nói về **mình** thì tự nhiên; nói về người khác là chê thẳng.' },
      ],
    },
    { t: 'h', text: '2. Hiểu và mức độ' },
    {
      t: 'vocab',
      items: [
        { w: '{分|わ}かります', pos: 'động từ nhóm I', ipa: 'wakarimasu', vi: 'hiểu, nắm được', ex: '{母|はは}はえいごが{分|わ}かります。', exRo: 'Haha wa eigo ga wakarimasu.', exVi: 'Mẹ tôi hiểu tiếng Anh.', more: '⚠️ Đi với **が**, không đi với を. 分 còn là chữ "phút" ở Bài 4.' },
        { w: 'だいたい', pos: 'phó từ', ipa: 'daitai', vi: 'đại khái, phần lớn', ex: '{先生|せんせい}の{日本語|にほんご}はだいたい{分|わ}かります。', exRo: 'Sensei no Nihongo wa daitai wakarimasu.', exVi: 'Tiếng Nhật của cô giáo thì tôi hiểu đại khái.', more: 'Khoảng 70–80%.' },
        { w: 'ぜんぜん', pos: 'phó từ', ipa: 'zenzen', vi: 'hoàn toàn (không)', ex: 'フランス{語|ご}はぜんぜん{分|わ}かりません。', exRo: 'Furansugo wa zenzen wakarimasen.', exVi: 'Tiếng Pháp thì tôi hoàn toàn không hiểu.', more: '⚠️ Đi với **phủ định**. Trong lời nói thân mật có nghe ぜんぜん だいじょうぶ, chưa cần dùng.' },
        { w: 'たくさん', pos: 'phó từ', ipa: 'takusan', vi: 'nhiều', ex: 'かんじをたくさん{書|か}きました。', exRo: 'Kanji o takusan kakimashita.', exVi: 'Tôi đã viết nhiều chữ Hán.', more: 'Đứng ngay trước động từ, không cần trợ từ.' },
        { w: 'はやく', pos: 'phó từ', ipa: 'hayaku', vi: 'sớm; nhanh', ex: 'こんばんははやくねます。', exRo: 'Konban wa hayaku nemasu.', exVi: 'Tối nay tôi ngủ sớm.', more: 'Từ tính từ はやい. Cả "sớm" lẫn "nhanh" đều đọc はやく.' },
        { w: 'まだまだです', pos: 'câu nói', ipa: 'madamada desu', vi: 'tôi còn kém lắm', ex: 'いいえ、まだまだです。', exRo: 'Iie, madamada desu.', exVi: 'Không, tôi còn kém lắm.', more: 'Đáp khi được khen. Có まだ (vẫn chưa) của Bài 7 bên trong.' },
      ],
    },
    { t: 'h', text: '3. Sở thích' },
    {
      t: 'vocab',
      items: [
        { w: 'しゅみ', pos: 'danh từ', ipa: 'shumi', vi: 'sở thích', ex: 'しゅみはりょうりです。', exRo: 'Shumi wa ryōri desu.', exVi: 'Sở thích của tôi là nấu ăn.', more: 'Chữ Hán 趣味 (THÚ VỊ — nhưng nghĩa là "sở thích"). Hỏi lịch sự: **ごしゅみ は {何|なん} です か**.' },
        { w: 'スポーツ', pos: 'danh từ', ipa: 'supōtsu', vi: 'thể thao', ex: 'スポーツをよくします。', exRo: 'Supōtsu o yoku shimasu.', exVi: 'Tôi hay chơi thể thao.', more: 'Chơi thể thao = スポーツ **を します**.' },
        { w: 'サッカー', pos: 'danh từ', ipa: 'sakkā', vi: 'bóng đá', ex: '{友|とも}だちとサッカーをしました。', exRo: 'Tomodachi to sakkā o shimashita.', exVi: 'Tôi đã đá bóng với bạn.', more: 'Tiếng Anh *soccer*.' },
        { w: 'テニス', pos: 'danh từ', ipa: 'tenisu', vi: 'quần vợt', ex: 'しゅうまつにテニスをします。', exRo: 'Shūmatsu ni tenisu o shimasu.', exVi: 'Cuối tuần tôi chơi quần vợt.', more: 'Tiếng Anh *tennis*.' },
        { w: 'やきゅう', pos: 'danh từ', ipa: 'yakyū', vi: 'bóng chày', ex: '{父|ちち}はやきゅうがすきです。', exRo: 'Chichi wa yakyū ga suki desu.', exVi: 'Bố tôi thích bóng chày.', more: 'Chữ Hán 野球 (DÃ CẦU). Môn rất được yêu thích ở Nhật.' },
        { w: 'うた', pos: 'danh từ', ipa: 'uta', vi: 'bài hát, việc hát', ex: 'このうたはゆうめいです。', exRo: 'Kono uta wa yūmei desu.', exVi: 'Bài hát này nổi tiếng.', more: '"Hát giỏi" là うた が {上手|じょうず}.' },
        { w: 'カラオケ', pos: 'danh từ', ipa: 'karaoke', vi: 'karaoke', ex: 'カラオケはたのしいです。', exRo: 'Karaoke wa tanoshii desu.', exVi: 'Karaoke vui.', more: 'から (trống) + オケ (dàn nhạc): nhạc nền không có lời.' },
        { w: 'ダンス', pos: 'danh từ', ipa: 'dansu', vi: 'nhảy, khiêu vũ', ex: 'あねはダンスが{上手|じょうず}です。', exRo: 'Ane wa dansu ga jōzu desu.', exVi: 'Chị tôi nhảy giỏi.', more: 'Tiếng Anh *dance*.' },
        { w: 'ギター', pos: 'danh từ', ipa: 'gitā', vi: 'đàn ghi-ta', ex: 'ギターが{少|すこ}し{下手|へた}です。', exRo: 'Gitā ga sukoshi heta desu.', exVi: 'Tôi chơi ghi-ta hơi kém.', more: '"Chơi đàn" có động từ riêng, học sau.' },
        { w: 'ピアノ', pos: 'danh từ', ipa: 'piano', vi: 'đàn piano', ex: 'ピアノをならいました。', exRo: 'Piano o naraimashita.', exVi: 'Tôi đã học đàn piano.', more: 'ならいます ở Bài 7: học có người dạy.' },
        { w: 'え', pos: 'danh từ', ipa: 'e', vi: 'tranh', ex: 'キムさんはえが{上手|じょうず}です。', exRo: 'Kimu-san wa e ga jōzu desu.', exVi: 'Kim vẽ giỏi.', more: 'Chữ Hán 絵 (HỘI). "Vẽ giỏi" là え が {上手|じょうず}.' },
        { w: 'アニメ', pos: 'danh từ', ipa: 'anime', vi: 'phim hoạt hình', ex: '{日本|にほん}のアニメがだいすきです。', exRo: 'Nihon no anime ga daisuki desu.', exVi: 'Tôi rất thích hoạt hình Nhật.', more: 'Rút gọn của アニメーション.' },
        { w: 'ゲーム', pos: 'danh từ', ipa: 'gēmu', vi: 'trò chơi (điện tử)', ex: 'よるゲームをします。', exRo: 'Yoru gēmu o shimasu.', exVi: 'Buổi tối tôi chơi điện tử.', more: 'Chơi = ゲーム **を します**.' },
      ],
    },
    { t: 'h', text: '4. Học tiếng' },
    {
      t: 'vocab',
      items: [
        { w: 'かんじ', pos: 'danh từ', ipa: 'kanji', vi: 'chữ Hán', ex: 'かんじはむずかしいですか。', exRo: 'Kanji wa muzukashii desu ka.', exVi: 'Chữ Hán có khó không?', more: 'Chữ Hán 漢字 (HÁN TỰ).' },
        { w: 'ひらがな', pos: 'danh từ', ipa: 'hiragana', vi: 'chữ hiragana', ex: 'ひらがなで{書|か}きました。', exRo: 'Hiragana de kakimashita.', exVi: 'Tôi đã viết bằng hiragana.', more: '"Bằng chữ gì" dùng **で**, như phương tiện ở Bài 5.' },
        { w: 'カタカナ', pos: 'danh từ', ipa: 'katakana', vi: 'chữ katakana', ex: 'カタカナがあまり{分|わ}かりません。', exRo: 'Katakana ga amari wakarimasen.', exVi: 'Tôi không rành katakana lắm.', more: 'Dùng cho từ mượn: コーヒー, テレビ.' },
        { w: 'じ', pos: 'danh từ', ipa: 'ji', vi: 'chữ (viết)', ex: '{先生|せんせい}のじはきれいです。', exRo: 'Sensei no ji wa kirei desu.', exVi: 'Chữ của cô giáo đẹp.', more: 'Chữ Hán 字 (TỰ). "Chữ đẹp" là じ が **きれい** hoặc **{上手|じょうず}**.' },
        { w: 'ことば', pos: 'danh từ', ipa: 'kotoba', vi: 'từ, lời nói, ngôn ngữ', ex: '{新|あたら}しいことばをたくさん{書|か}きました。', exRo: 'Atarashii kotoba o takusan kakimashita.', exVi: 'Tôi đã viết nhiều từ mới.', more: 'Chữ Hán 言葉.' },
        { w: 'いみ', pos: 'danh từ', ipa: 'imi', vi: 'nghĩa, ý nghĩa', ex: 'このことばのいみは{何|なん}ですか。', exRo: 'Kono kotoba no imi wa nan desu ka.', exVi: 'Nghĩa của từ này là gì?', more: 'Chữ Hán 意味 (Ý VỊ).' },
        { w: '{話|はなし}', pos: 'danh từ', ipa: 'hanashi', vi: 'câu chuyện, lời nói', ex: '{先生|せんせい}の{話|はなし}はおもしろいです。', exRo: 'Sensei no hanashi wa omoshiroi desu.', exVi: 'Chuyện cô giáo kể hay.', more: 'Từ {話|はな}します (nói) ở Bài 7. Danh từ viết {話|はなし}, không có し.' },
        { w: 'はつおん', pos: 'danh từ', ipa: 'hatsuon', vi: 'phát âm', ex: 'ランさんのはつおんはいいです。', exRo: 'Ran-san no hatsuon wa ii desu.', exVi: 'Phát âm của Lan tốt.', more: 'Chữ Hán 発音 (PHÁT ÂM).' },
      ],
    },
    { t: 'h', text: '5. Con vật, đồ uống, màu' },
    {
      t: 'vocab',
      items: [
        { w: 'いぬ', pos: 'danh từ', ipa: 'inu', vi: 'chó', ex: 'いぬがすきですか。', exRo: 'Inu ga suki desu ka.', exVi: 'Bạn có thích chó không?', more: 'Chữ Hán 犬 (KHUYỂN).' },
        { w: 'ねこ', pos: 'danh từ', ipa: 'neko', vi: 'mèo', ex: 'このねこはとても{小|ちい}さいです。', exRo: 'Kono neko wa totemo chiisai desu.', exVi: 'Con mèo này rất nhỏ.', more: 'Chữ Hán 猫 (MIÊU).' },
        { w: 'どうぶつ', pos: 'danh từ', ipa: 'dōbutsu', vi: 'động vật', ex: '{子|こ}どもはどうぶつがだいすきです。', exRo: 'Kodomo wa dōbutsu ga daisuki desu.', exVi: 'Trẻ con rất thích động vật.', more: 'Chữ Hán 動物 (ĐỘNG VẬT).' },
        { w: '{飲|の}みもの', pos: 'danh từ', ipa: 'nomimono', vi: 'đồ uống', ex: 'どんな{飲|の}みものがすきですか。', exRo: 'Donna nomimono ga suki desu ka.', exVi: 'Bạn thích đồ uống nào?', more: '{飲|の}みます + もの. Cặp với {食|た}べもの ở Bài 8.' },
        { w: 'おさけ', pos: 'danh từ', ipa: 'osake', vi: 'rượu, đồ uống có cồn', ex: '{父|ちち}はおさけを{飲|の}みません。', exRo: 'Chichi wa osake o nomimasen.', exVi: 'Bố tôi không uống rượu.', more: 'お là tiếp đầu lịch sự. Ở Nhật từ 20 tuổi mới được uống.' },
        { w: 'ビール', pos: 'danh từ', ipa: 'bīru', vi: 'bia', ex: 'ビールはあまりすきじゃありません。', exRo: 'Bīru wa amari suki ja arimasen.', exVi: 'Bia thì tôi không thích lắm.', more: '⚠️ Kéo dài bī-ru. Đọc ngắn ビル là "toà nhà".' },
        { w: 'さしみ', pos: 'danh từ', ipa: 'sashimi', vi: 'gỏi cá sống', ex: 'さしみは{少|すこ}し{高|たか}いです。', exRo: 'Sashimi wa sukoshi takai desu.', exVi: 'Sashimi hơi đắt.', more: 'すし có cơm, さしみ chỉ có cá.' },
        { w: 'いろ', pos: 'danh từ', ipa: 'iro', vi: 'màu', ex: 'どんないろがすきですか。', exRo: 'Donna iro ga suki desu ka.', exVi: 'Bạn thích màu nào?', more: 'Chữ Hán 色 (SẮC). Tên màu dạng danh từ: あお, あか, しろ, くろ.' },
      ],
    },
    { t: 'h', text: '6. Cơ thể, nhiều và ít' },
    {
      t: 'vocab',
      items: [
        { w: '{目|め}', pos: 'danh từ', ipa: 'me', vi: 'mắt', ex: 'キムさんは{目|め}が{大|おお}きいです。', exRo: 'Kimu-san wa me ga ōkii desu.', exVi: 'Kim có đôi mắt to.', more: '{目|め} Hán Việt **MỤC**.' },
        { w: '{耳|みみ}', pos: 'danh từ', ipa: 'mimi', vi: 'tai', ex: 'このいぬは{耳|みみ}が{長|なが}いです。', exRo: 'Kono inu wa mimi ga nagai desu.', exVi: 'Con chó này tai dài.', more: '{耳|みみ} Hán Việt **NHĨ**.' },
        { w: '{手|て}', pos: 'danh từ', ipa: 'te', vi: 'tay', ex: '{手|て}がつめたいです。', exRo: 'Te ga tsumetai desu.', exVi: 'Tay tôi lạnh.', more: '{手|て} Hán Việt **THỦ**. Có trong {上手|じょうず}, {下手|へた}.' },
        { w: '{足|あし}', pos: 'danh từ', ipa: 'ashi', vi: 'chân, bàn chân', ex: 'マイクさんは{足|あし}が{大|おお}きいです。', exRo: 'Maiku-san wa ashi ga ōkii desu.', exVi: 'Mike có bàn chân to.', more: '{足|あし} Hán Việt **TÚC**.' },
        { w: 'あたま', pos: 'danh từ', ipa: 'atama', vi: 'đầu', ex: 'あたまがいたいです。', exRo: 'Atama ga itai desu.', exVi: 'Tôi đau đầu.', more: 'あたま が いい = thông minh.' },
        { w: 'いたい', pos: 'tính từ い', ipa: 'itai', vi: 'đau', ex: '{目|め}がいたいです。', exRo: 'Me ga itai desu.', exVi: 'Tôi đau mắt.', more: 'Chỗ đau đi với **が**. Chữ Hán 痛い (THỐNG).' },
        { w: '{多|おお}い', pos: 'tính từ い', ipa: 'ōi', vi: 'nhiều, đông', ex: 'しんじゅくは{人|ひと}が{多|おお}いです。', exRo: 'Shinjuku wa hito ga ōi desu.', exVi: 'Shinjuku đông người.', more: '多 Hán Việt **ĐA**. ⚠️ Không nói ~~{多|おお}い{人|ひと}~~; nói {人|ひと}が**{多|おお}いです**.' },
        { w: '{少|すく}ない', pos: 'tính từ い', ipa: 'sukunai', vi: 'ít', ex: 'このまちは{店|みせ}が{少|すく}ないです。', exRo: 'Kono machi wa mise ga sukunai desu.', exVi: 'Thị trấn này ít cửa hàng.', more: '少 Hán Việt **THIỂU**. Cùng chữ với {少|すこ}し nhưng đọc **すく**ない.' },
      ],
    },
    { t: 'h', text: '7. Nói lý do' },
    {
      t: 'vocab',
      items: [
        { w: '{雨|あめ}', pos: 'danh từ', ipa: 'ame', vi: 'mưa', ex: 'あしたは{雨|あめ}です。', exRo: 'Ashita wa ame desu.', exVi: 'Ngày mai mưa.', more: '{雨|あめ} Hán Việt **VŨ**. "Trời mưa" lúc này nói gọn là {雨|あめ} です.' },
        { w: 'びょうき', pos: 'danh từ', ipa: 'byōki', vi: 'bệnh, ốm', ex: 'マイクさんはびょうきです。', exRo: 'Maiku-san wa byōki desu.', exVi: 'Mike bị ốm.', more: 'Chữ Hán 病気 (BỆNH KHÍ). Trái nghĩa {元気|げんき}.' },
        { w: 'つかれました', pos: 'câu nói', ipa: 'tsukaremashita', vi: 'tôi mệt rồi', ex: '{今日|きょう}はつかれました。', exRo: 'Kyō wa tsukaremashita.', exVi: 'Hôm nay tôi mệt rồi.', more: 'Là quá khứ của つかれます. "Đang mệt" vẫn nói つかれました.' },
        { w: 'どうして', pos: 'từ để hỏi', ipa: 'dōshite', vi: 'tại sao', ex: 'どうして{休|やす}みましたか。', exRo: 'Dōshite yasumimashita ka.', exVi: 'Sao bạn nghỉ?', more: 'Hỏi lại một mình: **どうしてですか**.' },
        { w: 'から', pos: 'trợ từ nối câu', ipa: 'kara', vi: 'vì … nên', ex: 'さむいですから、うちへかえります。', exRo: 'Samui desu kara, uchi e kaerimasu.', exVi: 'Vì lạnh nên tôi về nhà.', more: 'Đứng **sau** lý do. Khác から "từ" ở Bài 4, đứng sau danh từ.' },
        { w: 'もちろん', pos: 'phó từ', ipa: 'mochiron', vi: 'tất nhiên', ex: 'もちろん、{行|い}きます。', exRo: 'Mochiron, ikimasu.', exVi: 'Tất nhiên là tôi đi.', more: 'Đáp nhanh khi được rủ.' },
        { w: 'ざんねんですね', pos: 'câu nói', ipa: 'zannen desu ne', vi: 'tiếc nhỉ', ex: '{雨|あめ}ですか。ざんねんですね。', exRo: 'Ame desu ka. Zannen desu ne.', exVi: 'Mưa à. Tiếc nhỉ.', more: 'Chữ Hán 残念 (TÀN NIỆM).' },
        { w: 'ちょっと……', pos: 'câu nói', ipa: 'chotto…', vi: '(cái đó thì) hơi…', ex: 'どようびはちょっと……。', exRo: 'Doyōbi wa chotto……', exVi: 'Thứ Bảy thì hơi…', more: 'Cách từ chối bỏ lửng. Giọng kéo nhẹ, xuống dần.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**きらい** (ghét) ↔ **きれい** (đẹp). Chỉ khác **ra** và **re**. Khen hoa mà nói きらいですね là thành chê.',
        '**{上手|じょうず}** đọc じょうず, **{下手|へた}** đọc へた. Hai cách đọc đặc biệt, không ghép từ âm của từng chữ.',
        '**よく** có hai nghĩa: よく{行|い}きます (**hay** đi) và よく{分|わ}かります (hiểu **rõ**).',
        '**{少|すこ}し** (すこし, một chút) ↔ **{少|すく}ない** (すくない, ít).',
        '**え** (tranh) ↔ **え？** (tiếng hỏi lại "hả?"). Có が hay を đi sau là "tranh".',
        '**あし** (chân) ↔ **あした** (ngày mai) ↔ **あさ** (sáng).',
      ],
    },
    {
      t: 'mcq',
      id: 'b9-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Trái nghĩa của **{上手|じょうず}**:', options: ['きらい', '{下手|へた}', '{少|すく}ない', 'わるい'], correct: 1, why: '{上手|じょうず} (giỏi) ↔ {下手|へた} (kém). きらい trái với すき, {少|すく}ない trái với {多|おお}い, わるい trái với いい.' },
        { q: 'Từ nào nghĩa là **ghét**?', options: ['きれい', 'いたい', 'きらい', '{少|すく}ない'], correct: 2, why: 'きらい = ghét. きれい = đẹp, いたい = đau, {少|すく}ない = ít.' },
        { q: '**ぜんぜん** đi với câu nào?', options: ['ぜんぜん{分|わ}かりません。', 'ぜんぜん{分|わ}かります。', 'ぜんぜんすきです。', 'ぜんぜん{上手|じょうず}ですか。'], correct: 0, why: 'ぜんぜん + phủ định = hoàn toàn không. Ba câu kia ở dạng khẳng định.' },
        { q: 'よく{分|わ}かります。 Chữ **よく** ở đây nghĩa là:', options: ['rõ, kỹ', 'thường, hay', 'một chút', 'nhanh, sớm'], correct: 0, why: 'Với {分|わ}かります, よく là "rõ". Nghĩa "thường" đi với việc lặp lại: よく{行|い}きます. Một chút = {少|すこ}し, sớm = はやく.' },
        { q: '"**Tay** tôi lạnh":', options: ['{足|あし}がつめたいです。', '{耳|みみ}がつめたいです。', '{目|め}がつめたいです。', '{手|て}がつめたいです。'], correct: 3, why: '{手|て} = tay. {足|あし} = chân, {耳|みみ} = tai, {目|め} = mắt.' },
        { q: 'Được khen {日本語|にほんご}が{上手|じょうず}ですね, câu đáp khiêm tốn là:', options: ['はい、{上手|じょうず}です。', 'いいえ、きらいです。', 'いいえ、まだまだです。', 'ざんねんですね。'], correct: 2, why: 'まだまだです = còn kém lắm. はい、{上手|じょうず}です nghe tự cao; hai câu còn lại lạc đề.' },
        { q: '**ひらがなで{書|か}きました** nghĩa là:', options: ['đã viết ở lớp hiragana', 'đã viết bằng hiragana', 'đã đọc chữ hiragana', 'đã viết chữ Hán'], correct: 1, why: 'で chỉ phương tiện: viết **bằng** chữ gì. {書|か}きました là viết, không phải đọc.' },
        { q: '"Thị trấn này **ít** cửa hàng": このまちは{店|みせ}が ___ です。', options: ['{少|すこ}し', '{小|ちい}さい', '{多|おお}い', '{少|すく}ない'], correct: 3, why: '{少|すく}ない = ít. {少|すこ}し là phó từ, không đứng trước です với nghĩa này; {小|ちい}さい = nhỏ; {多|おお}い = nhiều.' },
        { q: 'Hỏi lý do thì dùng:', options: ['どうして', 'どんな', 'どこ', 'だれ'], correct: 0, why: 'どうして = tại sao. どんな = như thế nào, どこ = ở đâu, だれ = ai.' },
        { q: 'Bạn rủ đi chơi, bạn kia đáp **「どようびはちょっと……」**. Ý là:', options: ['Thứ Bảy đi một lát', 'Thứ Bảy không đi được', 'Thứ Bảy đi muộn một chút', 'Thứ Bảy nhất định đi'], correct: 1, why: 'Bỏ lửng sau ちょっと là từ chối khéo. Ở đây ちょっと không có nghĩa "một lát" hay "một chút".' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b9-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: N が すき・きらい・上手・下手, 分かります, どんな N が, N1 は N2 が, 〜から, どうして',
  goal: 'Nói thích – ghét, giỏi – kém, hiểu tới đâu với trợ từ が; hỏi sở thích; nêu lý do bằng から và hỏi lý do bằng どうして.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① N が すき／きらい ② N が {上手|じょうず}／{下手|へた} ③ N が {分|わ}かります và thang mức độ ④ どんな N が, {何|なん} が ⑤ N1 は N2 が [tính từ] ⑥ ～から、… ⑦ どうして.',
        '**Quy tắc gốc**: năm từ すき, きらい, {上手|じょうず}, {下手|へた}, {分|わ}かります đi với **が**. Động từ hành động của Bài 6 vẫn đi với **を**.',
        'すき, きらい, {上手|じょうず}, {下手|へた} là **tính từ な**, nên phủ định và ghép danh từ y như Bài 8.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N が すきです ／ きらいです — Thích, ghét' },
    {
      t: 'p',
      text: '"Tôi thích mèo" tiếng Nhật là **わたしはねこがすきです**. Tôi là chủ đề (**は**), mèo là thứ khiến tôi thích (**が**). すき không phải động từ mà là **tính từ な**, vì vậy không có を và không chia ます.',
    },
    {
      t: 'table',
      caption: 'Đủ các dạng của すき và きらい',
      head: ['Dạng', 'すき', 'きらい'],
      rows: [
        ['Khẳng định', 'すき**です**', 'きらい**です**'],
        ['Phủ định', 'すき**じゃありません**', 'きらい**じゃありません**'],
        ['Hỏi', 'すき**ですか**', 'きらい**ですか**'],
        ['Trước danh từ', 'すき**な**{食|た}べもの', 'きらい**な**{食|た}べもの'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が すきです',
          vi: 'Thích N',
          examples: [
            { en: 'わたしはねこがすきです。', ro: 'Watashi wa neko ga suki desu.', vi: 'Tôi thích mèo.' },
            { en: 'たなかさんはコーヒーがだいすきです。', ro: 'Tanaka-san wa kōhī ga daisuki desu.', vi: 'Anh Tanaka rất thích cà phê.' },
            { en: 'いぬがすきですか。——はい、すきです。', ro: 'Inu ga suki desu ka. — Hai, suki desu.', vi: 'Bạn có thích chó không? — Có, thích.' },
          ],
        },
        {
          formula: 'N が すきじゃありません ／ きらいです',
          vi: 'Không thích ／ ghét N',
          examples: [
            { en: 'ビールがあまりすきじゃありません。', ro: 'Bīru ga amari suki ja arimasen.', vi: 'Tôi không thích bia lắm.' },
            { en: 'おとうとはやさいがきらいです。', ro: 'Otōto wa yasai ga kirai desu.', vi: 'Em trai tôi ghét rau.' },
          ],
        },
        {
          formula: 'すきな N',
          vi: 'N (mà mình) thích',
          examples: [
            { en: 'すきないろはあおです。', ro: 'Suki na iro wa ao desu.', vi: 'Màu tôi thích là xanh.' },
            { en: 'わたしのすきな{食|た}べものはすしです。', ro: 'Watashi no suki na tabemono wa sushi desu.', vi: 'Món tôi thích là sushi.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý: は hay が ở câu phủ định',
      items: [
        'Hỏi **さしみがすきですか**, đáp "không" thường nghe **いいえ、さしみはすきじゃありません**. Chữ は ở đây mang ý "sashimi **thì** không".',
        'Hai vế đối nhau thì cả hai dùng は: **すしはすきですが、さしみはすきじゃありません** (sushi thì thích nhưng sashimi thì không).',
        'Dùng が trong câu phủ định cũng không sai ngữ pháp. Mới học thì cứ nhớ mẫu gốc **N が すき**.',
        '**きらい** nghe mạnh. Với đồ người ta mời, nói **～はちょっと……** hoặc **あまりすきじゃありません**.',
      ],
    },
    { t: 'rule', formula: 'N が すきです ／ N が きらいです', vi: 'Tính từ な, đi với が. Phủ định: すきじゃありません.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~ねこをすきです~~ → **ねこがすきです**. Trong lời nói có lúc bạn nghe を, nhưng khi học và khi thi hãy dùng が.',
        '~~すきます~~, ~~すきくないです~~ → **すきです**, **すきじゃありません**.',
        '~~すきのいろ~~, ~~すきいろ~~ → **すきないろ**.',
        '"Tôi thích **ăn** sushi": chưa ghép thẳng động từ được. Nói **すしがすきです** là đủ; mẫu có động từ học sau.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② N が {上手|じょうず}です ／ {下手|へた}です — Giỏi, kém' },
    {
      t: 'p',
      text: 'Môn mình giỏi hay kém cũng đi với **が**: **キムさんはえが{上手|じょうず}です**. Tiếng Việt nói "giỏi tiếng Nhật", "**vẽ** giỏi", "**hát** giỏi"; tiếng Nhật dùng **danh từ** chỉ môn đó: {日本語|にほんご}, え, うた.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が {上手|じょうず}です',
          vi: 'Giỏi N',
          examples: [
            { en: 'キムさんはえが{上手|じょうず}です。', ro: 'Kimu-san wa e ga jōzu desu.', vi: 'Kim vẽ giỏi.' },
            { en: 'やまだ{先生|せんせい}はえいごが{上手|じょうず}ですか。', ro: 'Yamada-sensei wa eigo ga jōzu desu ka.', vi: 'Cô Yamada có giỏi tiếng Anh không?' },
            { en: 'マイクさんは{上手|じょうず}な{日本語|にほんご}で{話|はな}しました。', ro: 'Maiku-san wa jōzu na Nihongo de hanashimashita.', vi: 'Mike đã nói bằng tiếng Nhật giỏi.' },
          ],
        },
        {
          formula: 'N が {下手|へた}です ／ {上手|じょうず}じゃありません',
          vi: 'Kém N ／ không giỏi N',
          examples: [
            { en: 'わたしはうたが{下手|へた}です。', ro: 'Watashi wa uta ga heta desu.', vi: 'Tôi hát dở.' },
            { en: 'ぼくはテニスがあまり{上手|じょうず}じゃありません。', ro: 'Boku wa tenisu ga amari jōzu ja arimasen.', vi: 'Tôi chơi quần vợt không giỏi lắm.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Phép lịch sự: khen người, đừng khen mình',
      items: [
        '**{上手|じょうず}** dành cho **người khác**. Nói về mình thì dùng **{少|すこ}し**: ギターが{少|すこ}し{分|わ}かります, hoặc kể việc mình làm: {毎日|まいにち}ギターをならいます.',
        'Khen người trên bằng {上手|じょうず} cũng nên cẩn thận: khen **thầy cô dạy tiếng Nhật** là {日本語|にほんご}が{上手|じょうず}ですね thì kỳ, vì đó là nghề của họ.',
        '**{下手|へた}** nói về mình là khiêm tốn; nói về người khác thì dùng **あまり{上手|じょうず}じゃありません** cho nhẹ.',
        'Sau này có thêm cặp **とくい** (sở trường) và **にがて** (sở đoản), dùng cho bản thân rất hợp. にがて cũng là cách nói tránh của きらい.',
      ],
    },
    { t: 'rule', formula: 'N が {上手|じょうず}です ／ N が {下手|へた}です', vi: 'Đọc じょうず, へた. Tính từ な, đi với が.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{日本語|にほんご}を{上手|じょうず}です~~ → **{日本語|にほんご}が{上手|じょうず}です**.',
        '~~{日本語|にほんご}が{上手|じょうず}{話|はな}します~~: muốn "nói giỏi" thì ở bài này nói **{日本語|にほんご}が{上手|じょうず}です**.',
        'Đọc {上手|じょうず} theo từng chữ thành ~~うえて~~ → **じょうず**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ N が {分|わ}かります — Hiểu, và hiểu tới đâu' },
    {
      t: 'p',
      text: '{分|わ}かります là **động từ**, chia ます như Bài 5, nhưng thứ được hiểu vẫn đi với **が**. Có thể hình dung: "tiếng Nhật **trở nên rõ** (với tôi)". Muốn nói hiểu tới đâu thì đặt phó từ trước động từ.',
    },
    {
      t: 'table',
      caption: 'Thang mức độ hiểu',
      head: ['Khoảng', 'Câu', 'Nghĩa'],
      rows: [
        ['100%', '**よく**{分|わ}かります。', 'hiểu rõ'],
        ['80%', '**だいたい**{分|わ}かります。', 'hiểu đại khái'],
        ['30%', '**{少|すこ}し**{分|わ}かります。', 'hiểu một chút'],
        ['10%', '**あまり**{分|わ}かり**ません**。', 'không hiểu lắm'],
        ['0%', '**ぜんぜん**{分|わ}かり**ません**。', 'hoàn toàn không hiểu'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が {分|わ}かります',
          vi: 'Hiểu N',
          examples: [
            { en: 'このかんじが{分|わ}かりますか。', ro: 'Kono kanji ga wakarimasu ka.', vi: 'Bạn có hiểu chữ Hán này không?' },
            { en: '{先生|せんせい}のことばはだいたい{分|わ}かります。', ro: 'Sensei no kotoba wa daitai wakarimasu.', vi: 'Lời cô giáo nói thì tôi hiểu đại khái.' },
            { en: 'すずきさんはベトナム{語|ご}が{少|すこ}し{分|わ}かります。', ro: 'Suzuki-san wa Betonamugo ga sukoshi wakarimasu.', vi: 'Ông Suzuki hiểu một chút tiếng Việt.' },
          ],
        },
        {
          formula: 'N が あまり ／ ぜんぜん {分|わ}かりません',
          vi: 'Không hiểu N lắm ／ chẳng hiểu gì N',
          examples: [
            { en: 'このことばのいみがよく{分|わ}かりません。', ro: 'Kono kotoba no imi ga yoku wakarimasen.', vi: 'Tôi không hiểu rõ nghĩa của từ này.' },
            { en: 'フランス{語|ご}はぜんぜん{分|わ}かりません。', ro: 'Furansugo wa zenzen wakarimasen.', vi: 'Tiếng Pháp thì tôi chẳng hiểu gì.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'みなさん、{分|わ}かりましたか。', ro: 'Minasan, wakarimashita ka.', vi: 'Các em hiểu chưa?' },
        { who: 'ラン', role: 'a', text: 'はい、よく{分|わ}かりました。', ro: 'Hai, yoku wakarimashita.', vi: 'Dạ, em hiểu rõ rồi ạ.' },
        { who: 'マイク', role: 'b', text: 'すみません、あまり{分|わ}かりません。', ro: 'Sumimasen, amari wakarimasen.', vi: 'Xin lỗi cô, em không hiểu lắm ạ.' },
      ],
    },
    {
      t: 'note',
      title: '{分|わ}かります ↔ {分|わ}かりました ↔ しっています',
      items: [
        '**{分|わ}かります**: có khả năng hiểu. **{分|わ}かりました**: vừa hiểu ra, hoặc "vâng, tôi rõ rồi" (đã nhận lời dặn).',
        'Trả lời "không biết" cho một câu hỏi: **{分|わ}かりません** hoặc **すみません、ちょっと{分|わ}かりません**.',
        '"**Biết** một người, biết một chỗ" lại là động từ khác, **しっています**, gặp ở phần thể て. Đừng dùng {分|わ}かります cho "tôi biết anh Tanaka".',
      ],
    },
    { t: 'rule', formula: 'N が {分|わ}かります', vi: 'Động từ nhưng đi với が. よく → だいたい → {少|すこ}し → あまり～ません → ぜんぜん～ません.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{日本語|にほんご}を{分|わ}かります~~ → **{日本語|にほんご}が{分|わ}かります**.',
        '~~ぜんぜん{分|わ}かります~~, ~~あまり{分|わ}かります~~ → hai phó từ này cần **ません**.',
        '~~{分|わ}かりますじゃありません~~ → đây là động từ, phủ định là **{分|わ}かりません**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ どんな N が ～か ／ {何|なん} が ～か — Hỏi sở thích' },
    {
      t: 'p',
      text: 'Hỏi "thích môn nào, loại nào" thì dùng **どんな + N + が**. Hỏi trống không "thích cái gì" thì dùng **{何|なに}が**. Trong câu hỏi, từ để hỏi luôn đi với **が**, không đi với は.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'どんな N が すきですか',
          vi: 'Thích N nào, loại N nào?',
          examples: [
            { en: 'どんなおんがくがすきですか。——{日本|にほん}のうたがすきです。', ro: 'Donna ongaku ga suki desu ka. — Nihon no uta ga suki desu.', vi: 'Bạn thích nhạc nào? — Tôi thích bài hát Nhật.' },
            { en: 'どんなスポーツが{上手|じょうず}ですか。——テニスです。', ro: 'Donna supōtsu ga jōzu desu ka. — Tenisu desu.', vi: 'Bạn giỏi môn nào? — Quần vợt.' },
          ],
        },
        {
          formula: '{何|なに}が すきですか',
          vi: 'Thích gì?',
          examples: [
            { en: '{飲|の}みものは{何|なに}がすきですか。——おちゃがすきです。', ro: 'Nomimono wa nani ga suki desu ka. — Ocha ga suki desu.', vi: 'Đồ uống thì bạn thích gì? — Tôi thích trà.' },
            { en: 'どうぶつは{何|なに}がすきですか。——いぬとねこがすきです。', ro: 'Dōbutsu wa nani ga suki desu ka. — Inu to neko ga suki desu.', vi: 'Động vật thì bạn thích con gì? — Chó và mèo.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: どんな ＿＿ が すき です か。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['món ăn nào', 'どんな{食|た}べものがすきですか。', 'Donna tabemono ga suki desu ka.'],
        ['phim nào', 'どんなえいががすきですか。', 'Donna eiga ga suki desu ka.'],
        ['con vật nào', 'どんなどうぶつがすきですか。', 'Donna dōbutsu ga suki desu ka.'],
        ['màu nào', 'どんないろがすきですか。', 'Donna iro ga suki desu ka.'],
        ['người như thế nào', 'どんな{人|ひと}がすきですか。', 'Donna hito ga suki desu ka.'],
      ],
    },
    {
      t: 'note',
      title: 'Khác gì どんな ở Bài 8?',
      items: [
        'Bài 8: **どんなまちですか** hỏi **tính chất**, đáp bằng tính từ (きれいなまちです).',
        'Bài 9: **どんなスポーツがすきですか** hỏi **chọn trong một nhóm**, đáp bằng **tên** (サッカーがすきです).',
        'Hỏi cả hai trong một câu cũng được: どんなえいががすきですか。——{長|なが}いえいがはすきじゃありません。おもしろいえいががすきです。',
      ],
    },
    { t: 'rule', formula: 'どんな N が すきですか ／ N は {何|なに}が すきですか', vi: 'Từ để hỏi + が. Câu đáp giữ が: ～がすきです.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~どんなスポーツはすきですか~~ → **どんなスポーツがすきですか**.',
        '~~{何|なん}スポーツがすきですか~~ → **どんなスポーツがすきですか**.',
        'Trả lời bằng はい: ~~はい、サッカーがすきです~~. Câu có từ để hỏi thì đáp thẳng **サッカーがすきです**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ N1 は N2 が [tính từ] です — "Kim mắt to", "tôi đau đầu"' },
    {
      t: 'p',
      text: 'Muốn tả **một phần** của người hay vật, tiếng Nhật lấy cả người làm chủ đề (**は**) rồi nói về phần đó (**が**). Tiếng Việt có câu giống hệt: "Kim **thì mắt** to", "Tokyo **thì người** đông". Mẫu này cùng khung với すき, {上手|じょうず}.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N1 は N2 が [tính từ] です',
          vi: 'N1 có N2 …, N1 thì N2 …',
          examples: [
            { en: 'キムさんは{目|め}が{大|おお}きいです。', ro: 'Kimu-san wa me ga ōkii desu.', vi: 'Kim mắt to.' },
            { en: 'わたしはあたまがいたいです。', ro: 'Watashi wa atama ga itai desu.', vi: 'Tôi đau đầu.' },
            { en: 'とうきょうは{人|ひと}が{多|おお}いです。', ro: 'Tōkyō wa hito ga ōi desu.', vi: 'Tokyo đông người.' },
            { en: 'この{店|みせ}はケーキがおいしいです。', ro: 'Kono mise wa kēki ga oishii desu.', vi: 'Quán này bánh ngọt ngon.' },
          ],
        },
        {
          formula: 'N1 は N2 が [phủ định]',
          vi: 'N1 thì N2 không …',
          examples: [
            { en: 'このまちは{電車|でんしゃ}が{多|おお}くないです。', ro: 'Kono machi wa densha ga ōkunai desu.', vi: 'Thị trấn này không nhiều tàu điện.' },
            { en: 'マイクさんは{手|て}が{大|おお}きくないです。', ro: 'Maiku-san wa te ga ōkikunai desu.', vi: 'Tay Mike không to.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý với {多|おお}い và {少|すく}ない',
      items: [
        'Hai từ này đứng **cuối câu**, không đứng thẳng trước danh từ: ~~{多|おお}い{人|ひと}~~, ~~{少|すく}ない{店|みせ}~~ nghe sai trong câu đơn giản.',
        '"Nhiều người" → **{人|ひと}が{多|おお}いです**. "Mua nhiều sách" → **{本|ほん}をたくさん{買|か}いました**, dùng phó từ たくさん.',
        'Nói **わたしのあたまはいたいです** thì ngữ pháp không hỏng, nhưng người Nhật nói **あたまがいたいです**.',
      ],
    },
    { t: 'rule', formula: 'N1 は N2 が [tính từ] です', vi: 'は = cả người, cả nơi; が = phần được nói tới.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~キムさんは{大|おお}きい{目|め}です~~ (Kim là đôi mắt to) → **キムさんは{目|め}が{大|おお}きいです**.',
        '~~しんじゅくは{多|おお}い{人|ひと}です~~ → **しんじゅくは{人|ひと}が{多|おお}いです**.',
        '~~あたまをいたいです~~ → **あたまがいたいです**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ S1 から、S2 — Vì S1 nên S2' },
    {
      t: 'p',
      text: 'Đặt **から** ngay sau câu lý do, rồi nói kết quả. Chữ "vì" tiếng Việt đứng **trước** lý do, còn から đứng **sau** lý do. Vế lý do giữ nguyên です／ます.',
    },
    {
      t: 'table',
      caption: 'Lắp から vào từng loại câu',
      head: ['Lý do là', 'Trước から', 'Ví dụ'],
      rows: [
        ['động từ', '～**ます**／**ました**', 'よく{分|わ}かりません**から**'],
        ['tính từ い', '～**いです**', 'さむいです**から**'],
        ['tính từ な', '～**です**', 'すきです**から**'],
        ['danh từ', '～**です**', '{雨|あめ}です**から**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S1 から、S2',
          vi: 'Vì S1 nên S2',
          examples: [
            { en: '{雨|あめ}ですから、うちでえいがを{見|み}ます。', ro: 'Ame desu kara, uchi de eiga o mimasu.', vi: 'Vì mưa nên tôi xem phim ở nhà.' },
            { en: 'あたまがいたいですから、はやくねます。', ro: 'Atama ga itai desu kara, hayaku nemasu.', vi: 'Vì đau đầu nên tôi ngủ sớm.' },
            { en: 'かんじが{分|わ}かりませんから、{先生|せんせい}に{聞|き}きます。', ro: 'Kanji ga wakarimasen kara, sensei ni kikimasu.', vi: 'Vì không hiểu chữ Hán nên tôi hỏi cô giáo.' },
          ],
        },
        {
          formula: 'S1 から、～ませんか ／ ～ましょう',
          vi: 'Vì S1 nên … nhé',
          examples: [
            { en: 'いい{天気|てんき}ですから、さんぽしませんか。', ro: 'Ii tenki desu kara, sanpo shimasen ka.', vi: 'Trời đẹp nên mình đi dạo nhé?' },
            { en: 'つかれましたから、{少|すこ}し{休|やす}みましょう。', ro: 'Tsukaremashita kara, sukoshi yasumimashō.', vi: 'Mệt rồi nên nghỉ một chút đi.' },
          ],
        },
        {
          formula: 'S2。S1 から。',
          vi: 'S2. Vì S1.',
          examples: [
            { en: 'わたしは{行|い}きません。ダンスが{下手|へた}ですから。', ro: 'Watashi wa ikimasen. Dansu ga heta desu kara.', vi: 'Tôi không đi. Vì tôi nhảy dở.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        '**から** ở Bài 4 đứng sau **danh từ chỉ giờ, nơi chốn**: {9時|くじ}**から** = **từ** 9 giờ. **から** ở bài này đứng sau **cả câu**: {9時|くじ}**ですから** = **vì** (đã) 9 giờ.',
        'Vì thế đừng bỏ です: {雨|あめ}**です**から = vì mưa.',
        'Lý do đi kèm lời xin lỗi với người trên thì から có thể nghe như **phân bua**. Có mẫu mềm hơn là ので, học ở cấp sau. Lúc này nói **すみません。びょうきでした** (xin lỗi, tôi bị ốm) là ổn.',
      ],
    },
    { t: 'rule', formula: 'S1 (です／ます) から、S2', vi: 'Lý do trước, から, rồi kết quả.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~からさむいです、かえります~~ → **さむいですから、かえります**.',
        '~~{雨|あめ}から、{行|い}きません~~ → **{雨|あめ}ですから、{行|い}きません**.',
        '~~さむいだから~~ → **さむいですから、…**. Nói thân mật có さむいから (bỏ です), học ở Bài 20; bây giờ cứ giữ です.',
        'Thêm でも, そして trước kết quả: ~~{雨|あめ}ですから、でも{行|い}きません~~ → bỏ でも. Tiếng Việt có "nên", tiếng Nhật không cần từ nào.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ どうして ～か ——～から — Hỏi và đáp lý do' },
    {
      t: 'p',
      text: '**どうして** đứng đầu câu hỏi. Câu đáp kết bằng **から**, không phải nhắc lại kết quả. Muốn hỏi gọn "sao vậy?" thì nói **どうしてですか**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'どうして ～か',
          vi: 'Tại sao …?',
          examples: [
            { en: 'どうしてきのう{休|やす}みましたか。——びょうきでしたから。', ro: 'Dōshite kinō yasumimashita ka. — Byōki deshita kara.', vi: 'Sao hôm qua bạn nghỉ? — Vì tôi bị ốm.' },
            { en: 'どうして{日本語|にほんご}をべんきょうしますか。——{日本|にほん}のアニメがすきですから。', ro: 'Dōshite Nihongo o benkyō shimasu ka. — Nihon no anime ga suki desu kara.', vi: 'Sao bạn học tiếng Nhật? — Vì tôi thích hoạt hình Nhật.' },
          ],
        },
        {
          formula: 'どうしてですか',
          vi: 'Sao vậy?',
          examples: [
            { en: 'あしたは{行|い}きません。——どうしてですか。——しけんですから。', ro: 'Ashita wa ikimasen. — Dōshite desu ka. — Shiken desu kara.', vi: 'Mai tôi không đi. — Sao vậy? — Vì có bài kiểm tra.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý khi rủ rê',
      items: [
        '**どうして{行|い}きませんか** là "**tại sao** bạn không đi?", nghe như trách. Lời rủ là **{行|い}きませんか**, không có どうして.',
        'Người ta đã nói ～はちょっと…… thì đừng hỏi どうしてですか nếu chưa thân. Đáp **そうですか。ざんねんですね。** là lịch sự.',
        '**なぜ** cũng là "tại sao", trang trọng hơn, hay gặp trong bài viết.',
      ],
    },
    { t: 'rule', formula: 'どうして ～か ——～から。', vi: 'Hỏi bằng どうして, đáp kết thúc bằng から.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Đáp thiếu から: どうして{休|やす}みましたか。—— ~~びょうきでした。~~ → **びょうきでしたから。** Nghe vẫn hiểu, nhưng thiếu ý "vì".',
        'Để どうして cuối câu theo khẩu ngữ Việt "nghỉ sao vậy?": ~~{休|やす}みましたかどうして~~ → **どうして{休|やす}みましたか**.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b9-np-ghep',
      title: 'Ghép câu — Bài 9',
      items: [
        { vi: 'Tôi thích mèo.', chips: ['わたしは', 'ねこ', 'が', 'すきです。', 'を'], answer: ['わたしは', 'ねこ', 'が', 'すきです。'], ro: 'Watashi wa neko ga suki desu.' },
        { vi: 'Kim vẽ giỏi.', chips: ['キムさんは', 'え', 'が', '{上手|じょうず}です。', 'を'], answer: ['キムさんは', 'え', 'が', '{上手|じょうず}です。'], ro: 'Kimu-san wa e ga jōzu desu.' },
        { vi: 'Tôi hoàn toàn không hiểu tiếng Pháp.', chips: ['フランス{語|ご}が', 'ぜんぜん', '{分|わ}かりません。', '{分|わ}かります。'], answer: ['フランス{語|ご}が', 'ぜんぜん', '{分|わ}かりません。'], ro: 'Furansugo ga zenzen wakarimasen.' },
        { vi: 'Bạn thích đồ uống nào?', chips: ['どんな', '{飲|の}みもの', 'が', 'すきですか。', 'は'], answer: ['どんな', '{飲|の}みもの', 'が', 'すきですか。'], ro: 'Donna nomimono ga suki desu ka.' },
        { vi: 'Tokyo đông người.', chips: ['とうきょうは', '{人|ひと}', 'が', '{多|おお}いです。', 'の'], answer: ['とうきょうは', '{人|ひと}', 'が', '{多|おお}いです。'], ro: 'Tōkyō wa hito ga ōi desu.' },
        { vi: 'Vì mưa nên tôi không đi.', chips: ['{雨|あめ}', 'です', 'から、', '{行|い}きません。', 'でも、'], answer: ['{雨|あめ}', 'です', 'から、', '{行|い}きません。'], ro: 'Ame desu kara, ikimasen.' },
        { vi: 'Sao hôm qua bạn nghỉ?', chips: ['どうして', 'きのう', '{休|やす}みましたか。', 'どんな'], answer: ['どうして', 'きのう', '{休|やす}みましたか。'], alt: [['きのう', 'どうして', '{休|やす}みましたか。']], ro: 'Dōshite kinō yasumimashita ka.' },
        { vi: 'Màu tôi thích là xanh.', chips: ['すき', 'な', 'いろは', 'あおです。', 'の'], answer: ['すき', 'な', 'いろは', 'あおです。'], ro: 'Suki na iro wa ao desu.' },
        { vi: 'Em trai tôi không thích rau lắm.', chips: ['おとうとは', 'やさいが', 'あまり', 'すきじゃありません。', 'すきくないです。'], answer: ['おとうとは', 'やさいが', 'あまり', 'すきじゃありません。'], alt: [['おとうとは', 'あまり', 'やさいが', 'すきじゃありません。']], ro: 'Otōto wa yasai ga amari suki ja arimasen.' },
        { vi: 'Vì đau đầu nên tôi ngủ sớm.', chips: ['あたまが', 'いたいです', 'から、', 'はやく', 'ねます。', 'を'], answer: ['あたまが', 'いたいです', 'から、', 'はやく', 'ねます。'], ro: 'Atama ga itai desu kara, hayaku nemasu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b9-np-dien',
      title: 'Điền が・な・から hoặc từ còn thiếu (よく・ぜんぜん・どんな・どうして・じゃ…)',
      kind: 'fill',
      items: [
        { q: 'わたしはサッカー ___ すきです。', answers: ['が'], why: 'Thứ mình thích đi với が.' },
        { q: 'すき ___ {食|た}べものはすしです。', answers: ['な'], why: 'すき là tính từ な, đứng trước danh từ → な.' },
        { q: '{日本語|にほんご} ___ {少|すこ}し{分|わ}かります。', answers: ['が'], why: '{分|わ}かります đi với が.' },
        { q: 'このことばは ___ {分|わ}かりません。（hoàn toàn không）', answers: ['ぜんぜん'], why: 'Mức 0% → ぜんぜん + phủ định.' },
        { q: '{雨|あめ}です ___、うちでべんきょうします。', answers: ['から'], why: 'Sau lý do → から.' },
        { q: '___ いろがすきですか。——あかです。（nào）', answers: ['どんな'], why: 'Hỏi chọn trong một nhóm, ngay sau là danh từ いろ → どんな.' },
        { q: '___ ですか。——しけんですから。（sao vậy）', answers: ['どうして'], why: 'Câu đáp kết bằng から nên câu hỏi là どうして.' },
        { q: 'わたしはうたが{上手|じょうず} ___ ありません。', answers: ['じゃ', 'では'], why: '{上手|じょうず} là tính từ な → じゃ／では ありません.' },
        { q: 'キムさんは{目|め} ___ {大|おお}きいです。', answers: ['が'], why: 'N1 は N2 **が** [tính từ].' },
        { q: 'あしたはしけん ___ から、はやくねます。', answers: ['です'], why: 'Lý do là danh từ thì phải có です trước から.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi thích cà phê":', options: ['コーヒーをすきです。', 'コーヒーがすきです。', 'コーヒーがすきます。', 'コーヒーをすきます。'], correct: 1, why: 'すき là tính từ な: đi với が và です. Không có dạng すきます.' },
        { q: '"Tôi không thích rau lắm":', options: ['やさいがあまりすきくないです。', 'やさいがあまりすきです。', 'やさいをあまりすきありません。', 'やさいがあまりすきじゃありません。'], correct: 3, why: 'すき là tính từ な → じゃありません; あまり cần phủ định. すきくない là chia nhầm theo nhóm い.' },
        { q: 'Bạn hỏi bạn mình thích **môn thể thao nào**:', options: ['どんなスポーツがすきですか。', 'どんなスポーツはすきですか。', 'どうスポーツがすきですか。', 'スポーツがすきですか。'], correct: 0, why: 'どんな + danh từ, và cụm hỏi đi với が. Câu スポーツがすきですか chỉ hỏi có thích thể thao hay không.' },
        { q: '"Tokyo đông người":', options: ['とうきょうは{多|おお}い{人|ひと}です。', 'とうきょうが{人|ひと}は{多|おお}いです。', 'とうきょうは{人|ひと}が{多|おお}いです。', 'とうきょうは{人|ひと}を{多|おお}いです。'], correct: 2, why: 'Cả nơi chốn đi với は, phần được nói tới đi với が. {多|おお}い không đứng trước danh từ trong câu này.' },
        { q: '"Vì đắt nên tôi không mua":', options: ['{高|たか}いですから、{買|か}いません。', 'から{高|たか}いです、{買|か}いません。', '{買|か}いませんから、{高|たか}いです。', '{高|たか}いからです、{買|か}いません。'], correct: 0, why: 'から đứng ngay sau lý do {高|たか}いです. {買|か}いませんから、{高|たか}いです nghĩa là "vì không mua nên đắt".' },
        { q: 'Ai đó khen bạn: 「{日本語|にほんご}が{上手|じょうず}ですね。」 Câu đáp hợp nhất:', options: ['はい、とても{上手|じょうず}です。', 'いいえ、まだまだです。', 'どうしてですか。', 'ざんねんですね。'], correct: 1, why: 'Đáp khiêm tốn: まだまだです. はい、とても{上手|じょうず}です nghe tự cao; hai câu còn lại lạc đề.' },
        { q: 'Câu nào **SAI**?', options: ['{母|はは}は{日本語|にほんご}が{分|わ}かりません。', '{母|はは}は{日本語|にほんご}が{少|すこ}し{分|わ}かります。', '{母|はは}は{日本語|にほんご}を{分|わ}かります。', '{母|はは}は{日本語|にほんご}がすきです。'], correct: 2, why: '{分|わ}かります đi với が, không đi với を. Ba câu kia đều đúng trợ từ.' },
        { q: '「どうして{休|やす}みましたか。」 Câu đáp đúng:', options: ['はい、きのう{休|やす}みました。', 'うちで{休|やす}みました。', 'きのう{休|やす}みました。', 'びょうきでしたから。'], correct: 3, why: 'どうして hỏi lý do → câu đáp kết bằng から. うちで trả lời "ở đâu", きのう trả lời "khi nào".' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b9-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 上・下・手・目・耳・足・多・少・雨・分',
  goal: 'Đọc được 上手, 下手, 分かります, 多い, 少ない, 少し, 雨 và các bộ phận cơ thể 目, 耳, 手, 足; viết tay 8 chữ ✍.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Cơ thể**: {目|め} (mắt) · {耳|みみ} (tai) · {手|て} (tay) · {足|あし} (chân).',
        '**Trên – dưới**: 上 · 下. Ghép với {手|て} thành **{上手|じょうず}** (giỏi) và **{下手|へた}** (kém), đọc theo cách riêng.',
        '**Nhiều – ít**: 多 · 少. Thêm {雨|あめ} (mưa) và 分 đọc kiểu mới: **{分|わ}かります**.',
        'Chữ 少 có hai cách đọc theo đuôi: 少**し** (すこし) và 少**ない** (すくない).',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 9 (✍ = nên viết thuộc · 👁 = nhìn nhận ra là đủ)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['上', 'THƯỢNG', 'ジョウ', 'うえ', 'trên', '{上手|じょうず} (giỏi) · {上|うえ} (phía trên, Bài 10)', '✍'],
        ['下', 'HẠ', 'カ・ゲ', 'した', 'dưới', '{下手|へた} (kém) · {下|した} (phía dưới, Bài 10)', '✍'],
        ['手', 'THỦ', 'シュ', 'て', 'tay', '{手|て} · {上手|じょうず}', '✍'],
        ['目', 'MỤC', 'モク', 'め', 'mắt', '{目|め}', '✍'],
        ['耳', 'NHĨ', 'ジ', 'みみ', 'tai', '{耳|みみ}', '✍'],
        ['足', 'TÚC', 'ソク', 'あし', 'chân; đủ', '{足|あし}', '✍'],
        ['多', 'ĐA', 'タ', 'おお(い)', 'nhiều', '{多|おお}い', '👁'],
        ['少', 'THIỂU', 'ショウ', 'すく(ない)・すこ(し)', 'ít; một chút', '{少|すく}ない · {少|すこ}し', '✍'],
        ['雨', 'VŨ', 'ウ', 'あめ', 'mưa', '{雨|あめ}', '✍'],
        ['分', 'PHÂN', 'フン・ブン', 'わ(かる)', 'chia; phút; hiểu', '{分|わ}かります · {5分|ごふん} (ôn Bài 4)', '👁'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**{目|め}**: hình con **mắt** dựng đứng, hai vạch giữa là tròng đen.',
        '**{耳|みみ}**: vành **tai** với các nếp gấp, nét sổ phải kéo dài xuống.',
        '**{手|て}**: bàn **tay** xoè các ngón, có móc ở cuối nét giữa.',
        '**{足|あし}**: phần 口 trên là đầu gối, phần dưới là bàn **chân** đang bước.',
        '**上** và **下**: vạch ngang là mặt đất. Phần nhô **lên** là trên, phần cắm **xuống** là dưới.',
        '**少**: chữ 小 (nhỏ) bị cắt thêm một nét phẩy → còn **ít**.',
        '**多**: hai chữ 夕 (chiều tối) chồng lên nhau, hết tối này tới tối khác → **nhiều**.',
        '**{雨|あめ}**: bầu trời, đám mây và bốn giọt nước → **mưa**.',
        '**分**: 八 (tách ra) + 刀 (dao) → **chia** ra; chia nhỏ vấn đề thì **hiểu**; giờ chia nhỏ thành **phút**.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{上手|じょうず}** đọc **じょうず**, **{下手|へた}** đọc **へた**. Không ghép うえ + て.',
        '**{少|すこ}し** đọc すこし, còn **{少|すく}ない** đọc すくない. Nhìn đuôi hiragana để biết.',
        '**{分|わ}かります** đọc **わ**かります, còn {5分|ごふん} đọc ご**ふん**, {10分|じゅっぷん} đọc じゅっ**ぷん**.',
        '**{多|おお}い** đọc **おお**い, hai nhịp o. Đọc thiếu thành ~~oi~~ là người nghe không hiểu.',
        '**{目|め}** ↔ **日**: {目|め} có hai vạch ở giữa, 日 (ngày, mặt trời) có một.',
        '**少** ↔ **小**: 少 có nét phẩy dài phía dưới.',
      ],
    },
    {
      t: 'table',
      caption: 'Đọc to theo cặp',
      head: ['Chữ', 'Đọc', 'Nghĩa'],
      rows: [
        ['{上手|じょうず}です ↔ {下手|へた}です', 'じょうずです ↔ へたです', 'giỏi ↔ kém'],
        ['{多|おお}いです ↔ {少|すく}ないです', 'おおいです ↔ すくないです', 'nhiều ↔ ít'],
        ['{少|すこ}し{分|わ}かります', 'すこしわかります', 'hiểu một chút'],
        ['{目|め}がいたいです', 'めがいたいです', 'đau mắt'],
        ['{耳|みみ}が{長|なが}いです', 'みみがながいです', 'tai dài'],
        ['{手|て}が{小|ちい}さいです', 'てがちいさいです', 'tay nhỏ'],
        ['{足|あし}が{大|おお}きいです', 'あしがおおきいです', 'chân to'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b9-kj-doc',
      title: 'Đọc to — cơ thể, giỏi kém, nhiều ít',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 上手 (じょうず), 下手 (へた), 少し (すこし) ↔ 少ない (すくない).',
      items: [
        { text: '{日本語|にほんご}が{上手|じょうず}ですね。', ro: 'Nihongo ga jōzu desu ne.', vi: 'Bạn giỏi tiếng Nhật nhỉ.' },
        { text: 'わたしはうたが{下手|へた}です。', ro: 'Watashi wa uta ga heta desu.', vi: 'Tôi hát dở.' },
        { text: '{少|すこ}し{分|わ}かります。', ro: 'Sukoshi wakarimasu.', vi: 'Tôi hiểu một chút.' },
        { text: '{今日|きょう}は{雨|あめ}です。', ro: 'Kyō wa ame desu.', vi: 'Hôm nay mưa.' },
        { text: '{目|め}がいたいです。', ro: 'Me ga itai desu.', vi: 'Tôi đau mắt.' },
        { text: 'このいぬは{耳|みみ}が{小|ちい}さいです。', ro: 'Kono inu wa mimi ga chiisai desu.', vi: 'Con chó này tai nhỏ.' },
        { text: '{父|ちち}は{手|て}が{大|おお}きいです。', ro: 'Chichi wa te ga ōkii desu.', vi: 'Bố tôi tay to.' },
        { text: '{足|あし}がいたいですから、{休|やす}みます。', ro: 'Ashi ga itai desu kara, yasumimasu.', vi: 'Vì đau chân nên tôi nghỉ.' },
        { text: 'この{店|みせ}は{人|ひと}が{多|おお}いです。', ro: 'Kono mise wa hito ga ōi desu.', vi: 'Cửa hàng này đông người.' },
        { text: '{学生|がくせい}が{少|すく}ないです。', ro: 'Gakusei ga sukunai desu.', vi: 'Ít học sinh.' },
        { text: '{先生|せんせい}の{話|はなし}がよく{分|わ}かりました。', ro: 'Sensei no hanashi ga yoku wakarimashita.', vi: 'Tôi đã hiểu rõ lời cô giáo nói.' },
        { text: '{雨|あめ}の{日|ひ}は{本|ほん}を{読|よ}みます。', ro: 'Ame no hi wa hon o yomimasu.', vi: 'Ngày mưa tôi đọc sách.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**上手**', options: ['うえて', 'じょうず', 'へた', 'じょうしゅ'], correct: 1, why: '上手 = じょうず (giỏi), cách đọc đặc biệt của cả cụm. へた là 下手.' },
        { q: '**下手**', options: ['したて', 'じょうず', 'へた', 'げしゅ'], correct: 2, why: '下手 = へた (kém). Không ghép した + て.' },
        { q: '**少ない**', options: ['すくない', 'すこない', 'ちいさない', 'しょうない'], correct: 0, why: '少ない = すくない (ít). すこ chỉ dùng trong 少し.' },
        { q: '**少し**', options: ['すくし', 'しょうし', 'ちいし', 'すこし'], correct: 3, why: '少し = すこし (một chút).' },
        { q: '**分かります**', options: ['ふんかります', 'わかります', 'ぶんかります', 'わけります'], correct: 1, why: '分かります = わかります (hiểu). ふん, ぶん là âm On.' },
        { q: '**耳**', options: ['みみ', 'め', 'て', 'あし'], correct: 0, why: '耳 = みみ (tai). め là 目, て là 手, あし là 足.' },
        { q: '**多い**', options: ['おい', 'すくない', 'とおい', 'おおい'], correct: 3, why: '多い = おおい (nhiều), hai nhịp お. とおい là "xa".' },
        { q: '**雨**', options: ['ゆき', 'あま', 'あめ', 'かみ'], correct: 2, why: '雨 = あめ (mưa). ゆき là tuyết, viết bằng chữ khác.' },
      ],
    },
    {
      t: 'write',
      id: 'b9-kj-viet',
      title: 'Tập viết chữ Hán Bài 9',
      note: '8 chữ ✍ viết trước: 上・下・手・目・耳・足・少・雨. 多 và 分 là 👁, viết thử nếu còn sức. Chú ý 上 viết nét sổ trước rồi nét ngang ngắn; 下 viết nét ngang trước; 耳 nét sổ bên phải viết cuối cùng.',
      chars: ['上', '下', '手', '目', '耳', '足', '少', '雨', '多', '分'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b9-nghe',
  kind: 'listening',
  title: 'Nghe: thích gì, giỏi gì, vì sao?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: ai thích gì, hiểu tới mức nào, lý do thật sự đứng trước から.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Câu hỏi "vì sao" thì tai chờ chữ **から**. Lý do nằm **ngay trước** から.',
        'Người nói hay nêu một lý do rồi **bác bỏ** nó (いいえ、…). Lý do sau いいえ mới là đáp án.',
        'Nghe **すき** thì để ý phần cuối: すき**です** hay すき**じゃありません**.',
      ],
    },
    {
      t: 'listen',
      id: 'b9-nghe-1',
      title: 'Bài nghe 1 — Mua gì tặng Kim? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Lan và Tanaka mua **gì** cho Kim?". Gạch dần món nào bị loại.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: '{来週|らいしゅう}はキムさんのたんじょうびですね。', ro: 'Raishū wa Kimu-san no tanjōbi desu ne.', vi: 'Tuần sau là sinh nhật Kim nhỉ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。キムさんは{何|なに}がすきですか。', ro: 'Hai. Kimu-san wa nani ga suki desu ka.', vi: 'Ừ. Kim thích gì nhỉ?' },
        { who: 'たなか', voice: 'ja-nam', text: '{花|はな}はどうですか。', ro: 'Hana wa dō desu ka.', vi: 'Hoa thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: '{花|はな}はきれいですが、{高|たか}いです。ケーキは？', ro: 'Hana wa kirei desu ga, takai desu. Kēki wa?', vi: 'Hoa đẹp nhưng đắt. Bánh kem thì sao?' },
        { who: 'たなか', voice: 'ja-nam', text: 'キムさんはあまい{食|た}べものがあまりすきじゃありませんよ。', ro: 'Kimu-san wa amai tabemono ga amari suki ja arimasen yo.', vi: 'Kim không thích đồ ngọt lắm đâu.' },
        { who: 'ラン', voice: 'ja-nu', text: 'そうですか。キムさんはねこがだいすきですから、ねこの{本|ほん}はどうですか。', ro: 'Sō desu ka. Kimu-san wa neko ga daisuki desu kara, neko no hon wa dō desu ka.', vi: 'Vậy à. Kim rất thích mèo, nên sách về mèo thì sao?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいですね。じゃ、{本|ほん}を{買|か}いましょう。', ro: 'Ii desu ne. Ja, hon o kaimashō.', vi: 'Hay đấy. Vậy mua sách đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Hai người mua gì cho Kim?', options: ['Hoa', 'Sách', 'Bánh kem', 'Con mèo'], correct: 1, why: '{本|ほん}を{買|か}いましょう. Hoa thì đắt, bánh kem thì Kim không thích; mèo chỉ là đề tài của cuốn sách.' },
        { q: 'Vì sao không mua **bánh kem**?', options: ['Vì bánh kem đắt hơn hoa', 'Vì hôm đó Kim bị ốm', 'Vì Kim không thích đồ ngọt', 'Vì cửa hàng bánh ở xa'], correct: 2, why: 'あまい{食|た}べものがあまりすきじゃありません. Đắt là hoa; hai ý còn lại không được nhắc tới.' },
        { q: 'Kim rất thích gì?', options: ['Hoa', 'Chó', 'Đồ ngọt', 'Mèo'], correct: 3, why: 'ねこがだいすきです. Đồ ngọt thì Kim không thích lắm; chó không được nhắc tới.' },
      ],
    },
    {
      t: 'listen',
      id: 'b9-nghe-2',
      title: 'Bài nghe 2 — Vì sao Mike không tới lớp? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "**Vì sao** hôm qua Mike nghỉ học?". Cẩn thận: cô giáo đoán một lý do trước.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'マイクさん、きのうどうして{休|やす}みましたか。びょうきでしたか。', ro: 'Maiku-san, kinō dōshite yasumimashita ka. Byōki deshita ka.', vi: 'Mike, sao hôm qua em nghỉ? Em ốm à?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いいえ、びょうきじゃありません。{元気|げんき}です。', ro: 'Iie, byōki ja arimasen. Genki desu.', vi: 'Dạ không, em không ốm. Em khoẻ ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'じゃ、どうしてですか。', ro: 'Ja, dōshite desu ka.', vi: 'Vậy thì sao?' },
        { who: 'マイク', voice: 'ja-nam', text: '{父|ちち}がアメリカから{来|き}ましたから、くうこうへ{行|い}きました。すみませんでした。', ro: 'Chichi ga Amerika kara kimashita kara, kūkō e ikimashita. Sumimasen deshita.', vi: 'Vì bố em từ Mỹ sang nên em ra sân bay. Em xin lỗi cô ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'そうですか。お{父|とう}さんは{日本語|にほんご}が{分|わ}かりますか。', ro: 'Sō desu ka. Otōsan wa Nihongo ga wakarimasu ka.', vi: 'Vậy à. Bố em có hiểu tiếng Nhật không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いいえ、ぜんぜん{分|わ}かりません。でも、{日本|にほん}の{食|た}べものがだいすきです。', ro: 'Iie, zenzen wakarimasen. Demo, Nihon no tabemono ga daisuki desu.', vi: 'Dạ không, hoàn toàn không ạ. Nhưng bố em rất thích đồ ăn Nhật.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Vì sao hôm qua Mike nghỉ học?', options: ['Vì bị ốm', 'Vì về Mỹ', 'Vì mệt', 'Vì đi đón bố'], correct: 3, why: '{父|ちち}がアメリカから{来|き}ましたから、くうこうへ{行|い}きました. Mike đã phủ định chuyện ốm. アメリカから ở đây là "**từ** Mỹ".' },
        { q: 'Bố của Mike hiểu tiếng Nhật tới đâu?', options: ['Hiểu một chút', 'Không hiểu gì', 'Hiểu đại khái', 'Hiểu rất rõ'], correct: 1, why: 'ぜんぜん{分|わ}かりません = hoàn toàn không hiểu.' },
        { q: 'Bố của Mike rất thích gì?', options: ['Tiếng Nhật', 'Hoạt hình Nhật', 'Đồ ăn Nhật', 'Máy bay'], correct: 2, why: '{日本|にほん}の{食|た}べものがだいすきです. Tiếng Nhật thì ông không hiểu.' },
      ],
    },
    {
      t: 'listen',
      id: 'b9-nghe-3',
      title: 'Bài nghe 3 — Ai giỏi môn gì? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Kim và Lan, ai giỏi gì, ai kém gì?". Kẻ bảng hai cột **キム** và **ラン**, đánh dấu {上手|じょうず} và {下手|へた}.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'キムさん、これはキムさんのえですか。{上手|じょうず}ですね。', ro: 'Kimu-san, kore wa Kimu-san no e desu ka. Jōzu desu ne.', vi: 'Kim ơi, đây là tranh của Kim à? Đẹp quá nhỉ.' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、まだまだです。でも、えはだいすきです。', ro: 'Iie, madamada desu. Demo, e wa daisuki desu.', vi: 'Không, mình còn kém lắm. Nhưng mình rất thích vẽ.' },
        { who: 'マイク', voice: 'ja-nam', text: 'うたも{上手|じょうず}ですか。', ro: 'Uta mo jōzu desu ka.', vi: 'Kim hát cũng giỏi à?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、うたは{下手|へた}です。ランさんはうたがとても{上手|じょうず}ですよ。', ro: 'Iie, uta wa heta desu. Ran-san wa uta ga totemo jōzu desu yo.', vi: 'Không, mình hát dở. Lan hát giỏi lắm đấy.' },
        { who: 'マイク', voice: 'ja-nam', text: 'そうですか。じゃ、ランさんはダンスも{上手|じょうず}ですか。', ro: 'Sō desu ka. Ja, Ran-san wa dansu mo jōzu desu ka.', vi: 'Vậy à. Thế Lan nhảy cũng giỏi à?' },
        { who: 'キム', voice: 'ja-nu', text: 'ダンスはあまり{上手|じょうず}じゃありません。', ro: 'Dansu wa amari jōzu ja arimasen.', vi: 'Nhảy thì bạn ấy không giỏi lắm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Kim giỏi gì?', options: ['Hát', 'Nhảy', 'Đàn', 'Vẽ'], correct: 3, why: 'Mike khen tranh: {上手|じょうず}ですね. Kim đáp まだまだです chỉ là khiêm tốn; còn hát thì Kim nói mình {下手|へた}.' },
        { q: 'Ai hát giỏi?', options: ['Kim', 'Mike', 'Lan', 'Không ai cả'], correct: 2, why: 'ランさんはうたがとても{上手|じょうず}です. Kim hát dở; Mike không nói về mình.' },
        { q: 'Câu nào **đúng** về Lan?', options: ['Hát giỏi, nhảy không giỏi lắm', 'Nhảy giỏi, hát không giỏi lắm', 'Hát giỏi và nhảy cũng giỏi', 'Vẽ giỏi nhưng hát rất dở'], correct: 0, why: 'うたがとても{上手|じょうず}です, còn ダンスはあまり{上手|じょうず}じゃありません. Vẽ là chuyện của Kim.' },
      ],
    },
    {
      t: 'listen',
      id: 'b9-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn được rủ đi uống bia tối thứ Sáu nhưng không đi được, bạn muốn từ chối khéo. **Tình huống B**: bạn muốn biết người bạn mới thích loại phim nào.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'きんようびはちょっと……。', ro: 'Kin\'yōbi wa chotto……', vi: 'Thứ Sáu thì hơi…' },
        { who: 'A-2', voice: 'ja-nu', text: 'ビールは{少|すこ}しです。', ro: 'Bīru wa sukoshi desu.', vi: 'Bia thì một chút.' },
        { who: 'A-3', voice: 'ja-nu', text: 'きんようびに{行|い}きましょう。', ro: 'Kin\'yōbi ni ikimashō.', vi: 'Thứ Sáu đi nhé.' },
        { who: 'B-1', voice: 'ja-nam', text: 'えいがを{見|み}ましたか。', ro: 'Eiga o mimashita ka.', vi: 'Bạn đã xem phim chưa?' },
        { who: 'B-2', voice: 'ja-nam', text: 'どうしてえいがを{見|み}ますか。', ro: 'Dōshite eiga o mimasu ka.', vi: 'Sao bạn xem phim?' },
        { who: 'B-3', voice: 'ja-nam', text: 'どんなえいががすきですか。', ro: 'Donna eiga ga suki desu ka.', vi: 'Bạn thích phim nào?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (từ chối khéo) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: '～はちょっと…… bỏ lửng là từ chối. {行|い}きましょう là đồng ý đi.' },
        { q: 'Tình huống B (hỏi loại phim bạn ấy thích) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Hỏi loại nào → どんなえいががすきですか. Câu đầu hỏi đã xem chưa, câu thứ hai hỏi lý do.' },
      ],
    },
    {
      t: 'listen',
      id: 'b9-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'どうしてきのう{休|やす}みましたか。', ro: 'Dōshite kinō yasumimashita ka.', vi: 'Sao hôm qua bạn nghỉ?' },
        { who: 'Câu 2', voice: 'ja-nu', text: '{日本語|にほんご}が{上手|じょうず}ですね。', ro: 'Nihongo ga jōzu desu ne.', vi: 'Bạn giỏi tiếng Nhật nhỉ.' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'このかんじが{分|わ}かりますか。', ro: 'Kono kanji ga wakarimasu ka.', vi: 'Bạn có hiểu chữ Hán này không?' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'どんなおんがくがすきですか。', ro: 'Donna ongaku ga suki desu ka.', vi: 'Bạn thích nhạc nào?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: どうしてきのう{休|やす}みましたか。', options: ['はい、きのう{休|やす}みました。', 'びょうきでしたから。', 'うちで{休|やす}みました。'], correct: 1, why: 'どうして hỏi lý do → câu đáp có から.' },
        { q: 'Câu 2: {日本語|にほんご}が{上手|じょうず}ですね。', options: ['はい、{日本語|にほんご}です。', 'ええ、とても{下手|へた}ですね。', 'いいえ、まだまだです。'], correct: 2, why: 'Được khen thì đáp まだまだです.' },
        { q: 'Câu 3: このかんじが{分|わ}かりますか。', options: ['すみません、{分|わ}かりません。', 'はい、{分|わ}かりません。', 'いいえ、かんじじゃありません。'], correct: 0, why: 'Không hiểu → {分|わ}かりません, có thể thêm すみません. はい không đi với phủ định.' },
        { q: 'Câu 4: どんなおんがくがすきですか。', options: ['はい、すきです。', '{日本|にほん}のうたがすきです。', 'おんがくは{上手|じょうず}です。'], correct: 1, why: 'Có từ để hỏi どんな nên đáp bằng tên loại nhạc, không đáp はい.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b9-noi',
  kind: 'speaking',
  title: 'Nói: sở thích của mình và lý do',
  goal: 'Đọc trôi 12 câu mẫu, rồi tự nói mình thích gì, vì sao học tiếng Nhật, và từ chối một lời rủ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: じ**ょう**ず (dài), さ**っ**かー, きらい ↔ きれい, が đọc rõ nhưng nhẹ.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": sở thích và lý do học tiếng Nhật.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b9-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 9',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". が dính liền với từ đứng trước: neko-ga, không nghỉ giữa chừng.',
      items: [
        { text: 'よく{分|わ}かりました。', ipa: 'yoku wakarimashita', vi: 'Tôi hiểu rõ rồi.' },
        { text: 'まだまだです。', ipa: 'madamada desu', vi: 'Tôi còn kém lắm.' },
        { text: 'ねこがだいすきです。', ipa: 'neko ga daisuki desu', vi: 'Tôi rất thích mèo.' },
        { text: 'どうしてですか。', ipa: 'dōshite desu ka', vi: 'Sao vậy?' },
        { text: '{日本語|にほんご}が{上手|じょうず}ですね。', ipa: 'nihongo ga jōzu desu ne', vi: 'Bạn giỏi tiếng Nhật nhỉ.' },
        { text: 'うたが{下手|へた}です。', ipa: 'uta ga heta desu', vi: 'Tôi hát dở.' },
        { text: 'どんなスポーツがすきですか。', ipa: 'donna supōtsu ga suki desu ka', vi: 'Bạn thích môn thể thao nào?' },
        { text: 'このかんじがぜんぜん{分|わ}かりません。', ipa: 'kono kanji ga zenzen wakarimasen', vi: 'Tôi hoàn toàn không hiểu chữ Hán này.' },
        { text: 'こんばんはちょっと……。', ipa: 'konban wa chotto……', vi: 'Tối nay thì hơi…' },
        { text: 'あたまがいたいですから、{休|やす}みます。', ipa: 'atama ga itai desu kara, yasumimasu', vi: 'Vì đau đầu nên tôi nghỉ.' },
        { text: '{雨|あめ}ですから、うちでえいがを{見|み}ます。', ipa: 'ame desu kara, uchi de eiga o mimasu', vi: 'Vì mưa nên tôi xem phim ở nhà.' },
        { text: '{日本|にほん}のアニメがすきですから、{日本語|にほんご}をべんきょうします。', ipa: 'nihon no anime ga suki desu kara, Nihongo o benkyō shimasu', vi: 'Vì thích hoạt hình Nhật nên tôi học tiếng Nhật.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**じょうず** đọc **jō-zu**, o kéo dài. Đọc ngắn thành ~~jozu~~ nghe rất lạ.',
        '**すき** thường nghe gần như **s\'ki**: âm u bị nuốt. Đừng cố đọc rõ "xu-ki".',
        '**きらい** (ki-**ra**-i) và **きれい** (ki-**re**-i): mở miệng to ở ra.',
        '**ぜんぜん**: hai âm n đều đủ một nhịp, ze-n-ze-n.',
        '**ちょっと……** khi từ chối: kéo chữ cuối, hạ giọng, rồi dừng. Nói dứt khoát quá thì mất ý khéo.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về sở thích',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'ごしゅみは{何|なん}ですか。', ro: 'Goshumi wa nan desu ka.', vi: 'Sở thích của bạn là gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'スポーツです。サッカーがだいすきです。', ro: 'Supōtsu desu. Sakkā ga daisuki desu.', vi: 'Thể thao ạ. Em rất thích bóng đá.' },
        { who: 'Giám khảo', role: 'examiner', text: 'サッカーが{上手|じょうず}ですか。', ro: 'Sakkā ga jōzu desu ka.', vi: 'Bạn chơi giỏi không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'いいえ、まだまだです。でも、{毎週|まいしゅう}{友|とも}だちとします。', ro: 'Iie, madamada desu. Demo, maishū tomodachi to shimasu.', vi: 'Dạ không, em còn kém lắm. Nhưng tuần nào em cũng chơi với bạn.' },
        { who: 'Giám khảo', role: 'examiner', text: 'どうして{日本語|にほんご}をべんきょうしますか。', ro: 'Dōshite Nihongo o benkyō shimasu ka.', vi: 'Vì sao bạn học tiếng Nhật?' },
        { who: 'Thí sinh', role: 'candidate', text: '{日本|にほん}のアニメがすきですから。そして、{日本|にほん}の{会社|かいしゃ}ではたらきますから。', ro: 'Nihon no anime ga suki desu kara. Soshite, Nihon no kaisha de hatarakimasu kara.', vi: 'Vì em thích hoạt hình Nhật. Và vì em sẽ làm ở công ty Nhật ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'かんじが{分|わ}かりますか。', ro: 'Kanji ga wakarimasu ka.', vi: 'Bạn có hiểu chữ Hán không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{少|すこ}し{分|わ}かります。むずかしいですが、おもしろいです。', ro: 'Sukoshi wakarimasu. Muzukashii desu ga, omoshiroi desu.', vi: 'Em hiểu một chút. Khó nhưng thú vị ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **ごしゅみは{何|なん}ですか** → đáp **không có ご**: しゅみは～です. ご chỉ dùng cho người khác.',
        'Hỏi **どうして** → đáp một câu, kết bằng **から**. Có hai lý do thì nối bằng **そして、…から**.',
        'Thích thì nói thêm **một chi tiết**: chơi với ai, ngày nào, xem ở đâu.',
        'Không hiểu câu hỏi: **すみません、よく{分|わ}かりません。** Nói vậy tốt hơn là im lặng.',
      ],
    },
    {
      t: 'speak',
      id: 'b9-noi-ghi-am',
      part: '1',
      questions: [
        'ごしゅみは なん ですか。',
        'どんな たべものが すき ですか。',
        'あなたは なんが じょうず ですか。',
        'かんじが わかりますか。',
        'どうして にほんごを べんきょうしますか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b9-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 9 — dịch, chọn trợ từ, ghép câu, đọc hiểu',
  goal: 'Tự viết câu về sở thích, khả năng, mức độ hiểu và lý do; đọc hiểu bài giới thiệu bạn cùng lớp.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ kana hay chữ Hán đều được).',
        '**Trắc nghiệm** 12 câu: が hay を, mức độ hiểu, から đặt ở đâu, どんな／どうして.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Bạn bè của tôi" của Lan.',
      ],
    },
    {
      t: 'quiz',
      id: 'b9-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N が すき ／ きらい ／ 上手 ／ 下手 です · N が 分かります · どんな N が すきですか · N1 は N2 が A · S1 から、S2 · どうして ～か',
      items: [
        { q: 'Tôi thích mèo.', answers: ans('わたしはねこがすきです。', 'ねこがすきです。'), hint: 'ねこ, すき', why: 'Thứ mình thích đi với **が**.' },
        { q: 'Bạn thích đồ ăn nào?', answers: ans('どんな{食|た}べものがすきですか。'), hint: 'どんな, 食べもの, すき' },
        { q: 'Tôi không thích bia lắm.', answers: ans('ビールがあまりすきじゃありません。', 'ビールはあまりすきじゃありません。', 'わたしはビールがあまりすきじゃありません。'), hint: 'ビール, あまり, すき' },
        { q: 'Anh Tanaka giỏi quần vợt.', answers: ans('たなかさんはテニスが{上手|じょうず}です。'), hint: 'たなかさん, テニス, 上手' },
        { q: 'Tôi hát dở.', answers: ans('わたしはうたが{下手|へた}です。', 'うたが{下手|へた}です。'), hint: 'うた, 下手' },
        { q: 'Bạn có hiểu chữ Hán này không?', answers: ans('このかんじが{分|わ}かりますか。', 'このかんじは{分|わ}かりますか。'), hint: 'この, かんじ, 分かります' },
        { q: 'Tôi hoàn toàn không hiểu tiếng Pháp.', answers: ans('フランス{語|ご}がぜんぜん{分|わ}かりません。', 'フランス{語|ご}はぜんぜん{分|わ}かりません。', 'わたしはフランス{語|ご}がぜんぜん{分|わ}かりません。'), hint: 'フランス語, ぜんぜん', why: 'ぜんぜん cần phủ định ở cuối.' },
        { q: 'Shinjuku đông người.', answers: ans('しんじゅくは{人|ひと}が{多|おお}いです。'), hint: 'しんじゅく, 人, 多い', why: 'Không nói ~~{多|おお}い{人|ひと}~~.' },
        { q: 'Tôi đau đầu.', answers: ans('あたまがいたいです。', 'わたしはあたまがいたいです。'), hint: 'あたま, いたい' },
        { q: 'Vì mưa nên tôi không đi.', answers: ans('{雨|あめ}ですから、{行|い}きません。', '{雨|あめ}ですから、わたしは{行|い}きません。'), hint: '雨, から, 行きません', why: 'Lý do là danh từ thì giữ です trước から.' },
        { q: 'Sao hôm qua bạn nghỉ?', answers: ans('どうしてきのう{休|やす}みましたか。', 'きのうどうして{休|やす}みましたか。'), hint: 'どうして, きのう, 休みました' },
        { q: 'Màu tôi thích là xanh.', answers: ans('すきないろはあおです。', 'わたしのすきないろはあおです。'), hint: 'すき, いろ, あお', why: 'すき + **な** + danh từ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-bt-chon',
      title: 'Chọn từ đúng',
      items: [
        { q: 'わたしはさしみ ___ すきです。', options: ['を', 'に', 'で', 'が'], correct: 3, why: 'すき đi với が.' },
        { q: '{毎日|まいにち}{日本語|にほんご} ___ べんきょうします。', options: ['を', 'が', 'に', 'で'], correct: 0, why: 'べんきょうします là động từ hành động → を, như Bài 6. Đừng thấy bài này có が mà đổi hết.' },
        { q: '{母|はは}はえいご ___ {分|わ}かりません。', options: ['を', 'へ', 'が', 'と'], correct: 2, why: '{分|わ}かります đi với が, dạng phủ định cũng vậy.' },
        { q: '{先生|せんせい}の{話|はなし}は ___ {分|わ}かりました。（80%）', options: ['ぜんぜん', 'だいたい', 'あまり', 'どうして'], correct: 1, why: 'Hiểu phần lớn → だいたい. ぜんぜん, あまり cần phủ định; どうして là từ để hỏi.' },
        { q: 'すき ___ えいがは{何|なん}ですか。', options: ['の', 'が', 'な', 'を'], correct: 2, why: 'すき là tính từ な, đứng trước danh từ → な.' },
        { q: 'わたしはダンスが{上手|じょうず} ___。', options: ['じゃありません', 'くないです', 'ません', 'ないです'], correct: 0, why: '{上手|じょうず} là tính từ な → じゃありません. くない dành cho tính từ い, ません dành cho động từ.' },
        { q: 'あしたはしけん ___、はやくねます。', options: ['から', 'ですから', 'からです', 'でも'], correct: 1, why: 'Danh từ + です + から. Thiếu です thì しけんから nghĩa là "từ bài kiểm tra".' },
        { q: '「___ きのう{来|き}ませんでしたか。」「びょうきでしたから。」', options: ['どんな', 'どこ', 'だれ', 'どうして'], correct: 3, why: 'Câu đáp kết bằng から → hỏi lý do → どうして.' },
        { q: '「どんなどうぶつがすきですか。」「___」', options: ['いぬがすきです。', 'はい、すきです。', 'どうぶつは{大|おお}きいです。', 'いいえ、いぬです。'], correct: 0, why: 'どんな là từ để hỏi → đáp tên con vật, không dùng はい／いいえ.' },
        { q: 'マイクさんは{足|あし} ___ {大|おお}きいです。', options: ['の', 'を', 'が', 'に'], correct: 2, why: 'N1 は N2 が [tính từ].' },
        { q: '"Quán này ít khách": この{店|みせ}は{人|ひと}が ___。', options: ['{少|すこ}しです', '{少|すく}ないです', '{小|ちい}さいです', 'きらいです'], correct: 1, why: '{少|すく}ない = ít. {少|すこ}し là "một chút", {小|ちい}さい là "nhỏ", きらい là "ghét".' },
        { q: 'うちへかえります。___ から。', options: ['つかれますか', 'つかれ', 'つかれません', 'つかれました'], correct: 3, why: '"Vì mệt rồi" → つかれました + から. Câu hỏi không đứng trước から; つかれません là "không mệt", ngược nghĩa.' },
      ],
    },
    {
      t: 'build',
      id: 'b9-bt-ghep',
      title: 'Ghép câu — sở thích và lý do',
      items: [
        { vi: 'Em gái tôi rất thích động vật.', chips: ['いもうとは', 'どうぶつ', 'が', 'だいすきです。', 'を'], answer: ['いもうとは', 'どうぶつ', 'が', 'だいすきです。'], ro: 'Imōto wa dōbutsu ga daisuki desu.' },
        { vi: 'Tôi hiểu tiếng Nhật một chút.', chips: ['{日本語|にほんご}が', '{少|すこ}し', '{分|わ}かります。', '{上手|じょうず}です。'], answer: ['{日本語|にほんご}が', '{少|すこ}し', '{分|わ}かります。'], alt: [['{少|すこ}し', '{日本語|にほんご}が', '{分|わ}かります。']], ro: 'Nihongo ga sukoshi wakarimasu.' },
        { vi: 'Trời đẹp nên mình đi dạo nhé?', chips: ['いい{天気|てんき}です', 'から、', 'さんぽしませんか。', 'どうして'], answer: ['いい{天気|てんき}です', 'から、', 'さんぽしませんか。'], ro: 'Ii tenki desu kara, sanpo shimasen ka.' },
        { vi: 'Kim mắt to.', chips: ['キムさんは', '{目|め}', 'が', '{大|おお}きいです。', 'を'], answer: ['キムさんは', '{目|め}', 'が', '{大|おお}きいです。'], ro: 'Kimu-san wa me ga ōkii desu.' },
        { vi: 'Sao bạn học tiếng Nhật?', chips: ['どうして', '{日本語|にほんご}を', 'べんきょうしますか。', '{日本語|にほんご}が'], answer: ['どうして', '{日本語|にほんご}を', 'べんきょうしますか。'], alt: [['{日本語|にほんご}を', 'どうして', 'べんきょうしますか。']], ro: 'Dōshite Nihongo o benkyō shimasu ka.' },
        { vi: 'Sushi thì tôi thích nhưng sashimi thì không thích.', chips: ['すしは', 'すきですが、', 'さしみは', 'すきじゃありません。', 'から'], answer: ['すしは', 'すきですが、', 'さしみは', 'すきじゃありません。'], ro: 'Sushi wa suki desu ga, sashimi wa suki ja arimasen.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — わたしの{友|とも}だち (Bạn bè của tôi)',
      intro: 'Lan viết về bạn cùng lớp để dán lên bảng tin. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'わたしのクラスの{友|とも}だちはみんなおもしろいです。マイクさんはアメリカ{人|じん}です。{足|あし}が{大|おお}きいです。スポーツがだいすきですが、やきゅうはあまり{上手|じょうず}じゃありません。' },
        { label: '2', text: 'キムさんはかんこく{人|じん}です。えがとても{上手|じょうず}です。しゅみはアニメです。{日本|にほん}のアニメがすきですから、{毎日|まいにち}{日本語|にほんご}で{見|み}ます。でも、ことばはだいたい{分|わ}かりますが、かんじは{少|すこ}しです。' },
        { label: '3', text: 'たなかさんは{日本人|にほんじん}です。しずかな{人|ひと}です。{本|ほん}がすきですから、よくとしょかんへ{行|い}きます。ベトナム{語|ご}が{少|すこ}し{分|わ}かります。わたしがおしえました。' },
        { label: '4', text: 'わたしはうたがすきです。どようびのよる、みんなでカラオケへ{行|い}きました。たなかさんは{行|い}きませんでした。うたが{下手|へた}ですから。ざんねんですね。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Bạn cùng lớp tôi ai cũng thú vị. Mike là người Mỹ. Bàn chân to. Rất thích thể thao nhưng chơi bóng chày không giỏi lắm.',
        '**2**: Kim là người Hàn Quốc. Vẽ rất giỏi. Sở thích là phim hoạt hình. Vì thích hoạt hình Nhật nên ngày nào cũng xem bằng tiếng Nhật. Nhưng lời thoại thì hiểu đại khái, còn chữ Hán thì chỉ một chút.',
        '**3**: Tanaka là người Nhật. Là người ít nói. Vì thích sách nên hay đến thư viện. Anh hiểu một chút tiếng Việt. Tôi đã dạy anh.',
        '**4**: Tôi thích hát. Tối thứ Bảy cả nhóm đã đi karaoke. Tanaka không đi. Vì anh hát dở. Tiếc nhỉ.',
        'Từ mới: **クラス** = lớp (class). Để ý **わたしがおしえました**: が nhấn "**chính tôi** đã dạy".',
      ],
    },
    {
      t: 'mcq',
      id: 'b9-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Mike thế nào với bóng chày?', options: ['Chơi không giỏi lắm', 'Chơi rất giỏi', 'Hoàn toàn không hiểu luật', 'Rất ghét'], correct: 0, why: 'やきゅうはあまり{上手|じょうず}じゃありません. Mike rất thích thể thao; bài không nói Mike ghét hay không hiểu luật.' },
        { q: 'Vì sao ngày nào Kim cũng xem phim bằng tiếng Nhật?', options: ['Vì cô giáo bảo xem', 'Vì thích hoạt hình Nhật', 'Vì vẽ rất giỏi', 'Vì không hiểu chữ Hán'], correct: 1, why: '{日本|にほん}のアニメがすきですから. Vẽ giỏi có trong bài nhưng không phải lý do.' },
        { q: 'Ai hiểu một chút tiếng Việt?', options: ['Kim', 'Mike', 'Tanaka', 'Cô Yamada'], correct: 2, why: 'ベトナム{語|ご}が{少|すこ}し{分|わ}かります nằm ở đoạn nói về Tanaka, và Lan là người dạy.' },
        { q: 'Vì sao Tanaka không đi karaoke?', options: ['Vì bị ốm', 'Vì bận học ở thư viện', 'Vì không thích Mike', 'Vì hát dở'], correct: 3, why: 'うたが{下手|へた}ですから. Thư viện là nơi anh hay đến, không phải lý do của tối thứ Bảy.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Mike là người ít nói nhất lớp', 'Lan không đi karaoke tối thứ Bảy', 'Kim hiểu chữ Hán chỉ một chút', 'Tanaka ghét sách nhưng thích hát'], correct: 2, why: 'かんじは{少|すこ}しです. Người ít nói là Tanaka; Lan có đi karaoke; Tanaka thích sách.' },
      ],
    },
  ],
};

export const BAI_9: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
