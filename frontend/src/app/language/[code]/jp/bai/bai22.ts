/**
 * KHOÁ JP · Bài 22 — Câu bổ nghĩa cho danh từ: V thể thường + N, N1 が V N2, ～て いる 人, V る 時間／やくそく／よてい, ～の (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả lời hẹn 行きたい人 (Bài 17), 上で見たそら (Bài 19). の thay が trong phần tả chỉ nêu, ～んです để N4.
 * Chữ viết: わたし, すんでいる, まち viết kana (私, 住, 町 là chữ N4, nêu riêng để nhận mặt); ôn chữ cũ trong từ ghép
 * ({店長|てんちょう}, {生年月日|せいねんがっぴ}).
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
  id: 'b22-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: わたしが すんで いる まち・あの めがねを かけて いる 人・きのう 買った かさ',
  goal: 'Giới thiệu nơi mình sống, chỉ ra một người trong đám đông, tả món đồ đánh mất bằng câu bổ nghĩa cho danh từ.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 22 — hôm nay học gì',
      items: [
        '**[câu ngắn ở thể thường] + danh từ**: わたしが**すんで いる** まち = khu phố **mà tôi đang sống**.',
        'Tiếng Việt đặt phần tả **sau** danh từ, tiếng Nhật đặt **trước**. Đảo lại là xong.',
        'Chủ ngữ nằm trong phần tả đi với **が**, không phải は.',
        '**～の** thay cho danh từ đã biết: あかい**の** = cái màu đỏ.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 22 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Giới thiệu khu mình ở', 'Tả nơi chốn bằng việc diễn ra ở đó.', 'わたしが すんで いる まち'],
        ['2. Ở bữa tiệc', 'Hỏi và chỉ ra ai là ai.', 'あの ～て いる {人|ひと}'],
        ['3. Quầy đồ thất lạc', 'Tả món đồ: mua ở đâu, ai tặng, màu gì.', 'きのう {買|か}った かさ, ～の'],
      ],
    },
    {
      t: 'p',
      text: 'Bạn đã gặp mẫu này nhiều lần mà chưa phân tích: {行|い}きたい**{人|ひと}** (Bài 17), {食|た}べた**ケーキ**, {上|うえ}で{見|み}た**そら** (Bài 19), {分|わ}からない**ことば** (Bài 21). Hôm nay học cách tự đặt.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Giới thiệu khu phố: わたしが すんで いる まち' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ thuyết trình. Lan cho cả lớp xem ảnh khu phố mình đang ở.',
    },
    {
      t: 'dialogue',
      title: 'Giờ thuyết trình',
      lines: [
        { who: 'ラン', role: 'a', text: 'これはわたしがすんでいるまちのしゃしんです。', ro: 'Kore wa watashi ga sunde iru machi no shashin desu.', vi: 'Đây là ảnh khu phố em đang sống ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'みどりが{多|おお}いまちですね。', ro: 'Midori ga ōi machi desu ne.', vi: 'Khu phố nhiều cây xanh nhỉ.' },
        { who: 'ラン', role: 'a', text: 'はい。{駅|えき}からりょうまであるく{道|みち}がとてもきれいです。', ro: 'Hai. Eki kara ryō made aruku michi ga totemo kirei desu.', vi: 'Dạ. Con đường đi bộ từ ga về ký túc xá rất đẹp ạ.' },
        { who: 'マイク', role: 'b', text: 'この{大|おお}きい{木|き}があるところはどこですか。', ro: 'Kono ōkii ki ga aru tokoro wa doko desu ka.', vi: 'Chỗ có cái cây to này là đâu thế?' },
        { who: 'ラン', role: 'a', text: '{毎週|まいしゅう}さんぽするこうえんです。となりに、よく{行|い}くやおやがあります。', ro: 'Maishū sanpo suru kōen desu. Tonari ni, yoku iku yaoya ga arimasu.', vi: 'Là công viên tuần nào mình cũng đi dạo. Bên cạnh có cửa hàng rau mình hay tới.' },
        { who: 'マイク', role: 'b', text: 'あ、この{人|ひと}は？', ro: 'A, kono hito wa?', vi: 'A, còn người này?' },
        { who: 'ラン', role: 'a', text: 'りんごをくれたおばさんです。とてもしんせつな{人|ひと}ですよ。', ro: 'Ringo o kureta obasan desu. Totemo shinsetsuna hito desu yo.', vi: 'Là cô đã cho mình táo. Cô ấy tốt bụng lắm.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさんがすきなまちだと{分|わ}かりました。', ro: 'Ran-san ga sukina machi da to wakarimashita.', vi: 'Cô hiểu đây là khu phố Lan yêu thích rồi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        'Đọc cụm dài thì tìm **danh từ cuối** trước: わたしがすんでいる**まち** → "khu phố" → khu phố gì? → tôi đang sống.',
        '**{毎週|まいしゅう}さんぽするこうえん** = công viên mà tuần nào cũng đi dạo. Không có "mà", không có の.',
        '**みどりが{多|おお}いまち** = khu phố nhiều cây xanh: tính từ い đứng trước danh từ như cũ, chỉ thêm みどりが.',
        '**りんごをくれたおばさん** = cô đã cho tôi táo: việc đã qua → thể た.',
        '**すきなまち**: tính từ な vẫn cần **な**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'これはわたしがすんでいるまちです。', ro: 'Kore wa watashi ga sunde iru machi desu.', vi: 'Đây là khu phố tôi đang sống.' },
        { en: '{毎週|まいしゅう}さんぽするこうえんです。', ro: 'Maishū sanpo suru kōen desu.', vi: 'Đó là công viên tuần nào tôi cũng đi dạo.' },
        { en: 'りんごをくれたおばさんです。', ro: 'Ringo o kureta obasan desu.', vi: 'Đó là cô đã cho tôi táo.' },
        { en: 'みどりが{多|おお}いまちです。', ro: 'Midori ga ōi machi desu.', vi: 'Đó là khu phố nhiều cây xanh.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Ở bữa tiệc: どの {人|ひと} です か' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tiệc ở nhà ông Suzuki. Kim chưa quen ai nên hỏi Tanaka.',
    },
    {
      t: 'dialogue',
      title: 'Trong phòng khách',
      lines: [
        { who: 'キム', role: 'c', text: 'たなか、すずきさんのおくさんはどの{人|ひと}？', ro: 'Tanaka, Suzuki-san no okusan wa dono hito?', vi: 'Tanaka này, vợ ông Suzuki là người nào?' },
        { who: 'たなか', role: 'b', text: 'あのあおいワンピースをきている{人|ひと}だよ。', ro: 'Ano aoi wanpīsu o kite iru hito da yo.', vi: 'Người đang mặc váy liền màu xanh kia kìa.' },
        { who: 'キム', role: 'c', text: 'めがねをかけている{人|ひと}？', ro: 'Megane o kakete iru hito?', vi: 'Người đeo kính á?' },
        { who: 'たなか', role: 'b', text: 'ううん、となりでわらっている{人|ひと}。', ro: 'Uun, tonari de waratte iru hito.', vi: 'Không, người đang cười bên cạnh cơ.' },
        { who: 'キム', role: 'c', text: 'ああ、かみがみじかい{人|ひと}ね。じゃ、ギターをひいている{人|ひと}は？', ro: 'Ā, kami ga mijikai hito ne. Ja, gitā o hiite iru hito wa?', vi: 'À, người tóc ngắn nhỉ. Thế người đang chơi ghi ta?' },
        { who: 'たなか', role: 'b', text: 'しらない。はじめて{見|み}る{人|ひと}だ。', ro: 'Shiranai. Hajimete miru hito da.', vi: 'Tớ không biết. Người này tớ mới thấy lần đầu.' },
        { who: 'キム', role: 'c', text: '{日本語|にほんご}が{上手|じょうず}な{人|ひと}だね。どこから{来|き}た{人|ひと}かな。', ro: 'Nihongo ga jōzuna hito da ne. Doko kara kita hito ka na.', vi: 'Người ấy giỏi tiếng Nhật nhỉ. Không biết từ đâu tới.' },
        { who: 'たなか', role: 'b', text: 'あとで{聞|き}くよ。', ro: 'Atode kiku yo.', vi: 'Lát nữa tớ hỏi cho.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どの{人|ひと}** = người nào (trong nhóm nhìn thấy). どの luôn đi kèm danh từ.',
        'Tả người đang mặc, đeo gì: **～ている{人|ひと}**. きている, かけている, かぶっている.',
        '**かみがみじかい{人|ひと}**, **{日本語|にほんご}が{上手|じょうず}な{人|ひと}**: phần có **が** đứng trước tính từ.',
        '**どこから{来|き}た{人|ひと}**: từ để hỏi cũng nằm được trong phần tả.',
        '**～かな** = không biết … nhỉ (tự hỏi, thân mật).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'あおいワンピースをきている{人|ひと}です。', ro: 'Aoi wanpīsu o kite iru hito desu.', vi: 'Là người đang mặc váy liền màu xanh.' },
        { en: 'めがねをかけている{人|ひと}はだれですか。', ro: 'Megane o kakete iru hito wa dare desu ka.', vi: 'Người đeo kính là ai?' },
        { en: 'かみがみじかい{人|ひと}です。', ro: 'Kami ga mijikai hito desu.', vi: 'Là người tóc ngắn.' },
        { en: '{日本語|にほんご}が{上手|じょうず}な{人|ひと}ですね。', ro: 'Nihongo ga jōzuna hito desu ne.', vi: 'Người ấy giỏi tiếng Nhật nhỉ.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Quầy đồ thất lạc: きのう {買|か}った かさ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike để quên ô trên tàu nên tới quầy đồ thất lạc ở ga.',
    },
    {
      t: 'dialogue',
      title: 'Ở quầy',
      lines: [
        { who: 'マイク', role: 'b', text: 'すみません、{電車|でんしゃ}にかさをわすれました。', ro: 'Sumimasen, densha ni kasa o wasuremashita.', vi: 'Xin lỗi, tôi để quên ô trên tàu.' },
        { who: 'うけつけ', role: 'b', text: 'どんなかさですか。', ro: 'Donna kasa desu ka.', vi: 'Ô thế nào ạ?' },
        { who: 'マイク', role: 'b', text: 'きのうデパートで{買|か}ったかさです。くろいのです。', ro: 'Kinō depāto de katta kasa desu. Kuroi no desu.', vi: 'Cái ô tôi mua hôm qua ở trung tâm thương mại. Cái màu đen.' },
        { who: 'うけつけ', role: 'b', text: 'くろいかさはたくさんあります。{名前|なまえ}を{書|か}いたものですか。', ro: 'Kuroi kasa wa takusan arimasu. Namae o kaita mono desu ka.', vi: 'Ô đen thì có nhiều lắm. Có viết tên không ạ?' },
        { who: 'マイク', role: 'b', text: 'いいえ。でも、{友|とも}だちがくれたにんぎょうがついています。', ro: 'Iie. Demo, tomodachi ga kureta ningyō ga tsuite imasu.', vi: 'Không. Nhưng có gắn con búp bê bạn tôi tặng.' },
        { who: 'うけつけ', role: 'b', text: 'のった{電車|でんしゃ}は{何時|なんじ}のですか。', ro: 'Notta densha wa nanji no desu ka.', vi: 'Chuyến tàu anh đi là chuyến mấy giờ?' },
        { who: 'マイク', role: 'b', text: '{8時|はちじ}に{東京駅|とうきょうえき}を{出|で}た{電車|でんしゃ}です。', ro: 'Hachiji ni Tōkyō-eki o deta densha desu.', vi: 'Chuyến rời ga Tokyo lúc 8 giờ.' },
        { who: 'うけつけ', role: 'b', text: 'あ、これですか。', ro: 'A, kore desu ka.', vi: 'A, có phải cái này không ạ?' },
        { who: 'マイク', role: 'b', text: 'はい、それです！ありがとうございます。', ro: 'Hai, sore desu! Arigatō gozaimasu.', vi: 'Vâng, đúng nó rồi! Cảm ơn anh.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**くろいの** = cái màu đen: **の** thay cho かさ, khỏi lặp lại.',
        '**{友|とも}だちがくれたにんぎょう** = con búp bê (mà) bạn tôi tặng: chủ ngữ bên trong là {友|とも}だち**が**.',
        '**{8時|はちじ}に{東京駅|とうきょうえき}を{出|で}た{電車|でんしゃ}**: phần tả có thể dài, có đủ trợ từ を, に, で.',
        '**ついています** = có gắn, dính vào. **{東京駅|とうきょうえき}を{出|で}ます**: rời khỏi → を.',
        '**{何時|なんじ}の** = chuyến mấy giờ (の thay cho {電車|でんしゃ}).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'きのう{買|か}ったかさです。', ro: 'Kinō katta kasa desu.', vi: 'Là cái ô tôi mua hôm qua.' },
        { en: '{友|とも}だちがくれたにんぎょうです。', ro: 'Tomodachi ga kureta ningyō desu.', vi: 'Là con búp bê bạn tôi tặng.' },
        { en: 'くろいのです。', ro: 'Kuroi no desu.', vi: 'Là cái màu đen.' },
        { en: '{8時|はちじ}に{東京駅|とうきょうえき}を{出|で}た{電車|でんしゃ}です。', ro: 'Hachiji ni Tōkyō-eki o deta densha desu.', vi: 'Là chuyến tàu rời ga Tokyo lúc 8 giờ.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Đặt phần tả ra sau như tiếng Việt: ~~まちわたしがすんでいる~~ → **わたしがすんでいるまち**.',
        'Chèn の sau động từ: ~~きのう{買|か}ったのかさ~~ → **きのう{買|か}ったかさ**.',
        'Dùng ます trong phần tả: ~~きのう{買|か}いましたかさ~~ → **{買|か}ったかさ**.',
        'Dùng は cho chủ ngữ bên trong: ~~わたしはすんでいるまち~~ → **わたしがすんでいるまち**.',
        '~~めがねをかけます{人|ひと}~~ → **めがねをかけている{人|ひと}**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b22-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: nơi mình sống, trang phục và nhận ra người, đồ vật và kỷ niệm, thời gian và kế hoạch, động từ tả sự việc',
  goal: 'Nhớ 45 từ để tả nơi chốn, người và đồ vật bằng cả một câu ngắn.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **nơi mình sống**, **trang phục, nhận ra người**, **đồ vật, kỷ niệm**, **thời gian, kế hoạch**, **động từ tả sự việc**.',
        'Học từ theo cụm có sẵn phần tả: ぼうしを**かぶっている**{人|ひと}.',
        '**どの** + danh từ = nào (chọn trong nhóm đang thấy).',
      ],
    },
    { t: 'h', text: '1. Nơi mình sống' },
    {
      t: 'vocab',
      items: [
        { w: 'いなか', pos: 'danh từ', ipa: 'inaka', vi: 'quê, vùng quê', ex: 'わたしのいなかはしずかです。', exRo: 'Watashi no inaka wa shizuka desu.', exVi: 'Quê tôi yên tĩnh.', more: 'Nghĩa ① nông thôn ② quê nhà.' },
        { w: 'とかい', pos: 'danh từ', ipa: 'tokai', vi: 'thành phố lớn, đô thị', ex: 'とかいはべんりですが、うるさいです。', exRo: 'Tokai wa benri desu ga, urusai desu.', exVi: 'Đô thị tiện nhưng ồn.', more: 'Trái nghĩa: いなか. Chữ Hán 都会.' },
        { w: 'きんじょ', pos: 'danh từ', ipa: 'kinjo', vi: 'hàng xóm, quanh nhà', ex: 'きんじょの{人|ひと}はしんせつです。', exRo: 'Kinjo no hito wa shinsetsu desu.', exVi: 'Người quanh nhà tốt bụng.', more: 'Chữ Hán 近所 (CẬN SỞ).' },
        { w: 'おおやさん', pos: 'danh từ', ipa: 'ōyasan', vi: 'chủ nhà cho thuê', ex: 'おおやさんにかぎをもらいました。', exRo: 'Ōyasan ni kagi o moraimashita.', exVi: 'Tôi nhận chìa khoá từ chủ nhà.', more: 'Chữ Hán 大家さん.' },
        { w: 'やちん', pos: 'danh từ', ipa: 'yachin', vi: 'tiền thuê nhà', ex: 'やちんが{安|やす}いへやです。', exRo: 'Yachin ga yasui heya desu.', exVi: 'Đó là phòng có tiền thuê rẻ.', more: 'Chữ Hán 家賃 (GIA NHẪM).' },
        { w: 'にわ', pos: 'danh từ', ipa: 'niwa', vi: 'sân, vườn', ex: 'にわにさくらの{木|き}があります。', exRo: 'Niwa ni sakura no ki ga arimasu.', exVi: 'Trong vườn có cây anh đào.', more: 'Chữ Hán 庭 (ĐÌNH).' },
        { w: 'ベランダ', pos: 'danh từ', ipa: 'beranda', vi: 'ban công', ex: 'ベランダで{花|はな}をそだてています。', exRo: 'Beranda de hana o sodatete imasu.', exVi: 'Tôi trồng hoa ở ban công.', more: 'Tiếng Anh *veranda*.' },
        { w: 'やおや', pos: 'danh từ', ipa: 'yaoya', vi: 'cửa hàng rau quả', ex: 'やおやでりんごを{買|か}いました。', exRo: 'Yaoya de ringo o kaimashita.', exVi: 'Tôi mua táo ở cửa hàng rau.', more: 'Đuôi **や** = tiệm: パンや, {本|ほん}や.' },
        { w: 'こうがい', pos: 'danh từ', ipa: 'kōgai', vi: 'ngoại ô', ex: 'こうがいのやちんは{安|やす}いです。', exRo: 'Kōgai no yachin wa yasui desu.', exVi: 'Tiền thuê nhà ở ngoại ô rẻ.', more: 'Chữ Hán 郊{外|そと} (GIAO NGOẠI).' },
        { w: 'しょうがっこう', pos: 'danh từ', ipa: 'shōgakkō', vi: 'trường tiểu học', ex: 'むすめがかよっているしょうがっこうです。', exRo: 'Musume ga kayotte iru shōgakkō desu.', exVi: 'Đó là trường tiểu học con gái tôi học.', more: 'Chữ Hán 小{学校|がっこう}: đều là chữ N5 ({小学生|しょうがくせい}, Bài 16).' },
      ],
    },
    { t: 'h', text: '2. Trang phục, nhận ra người' },
    {
      t: 'vocab',
      items: [
        { w: 'どの～', pos: 'đại từ', ipa: 'dono～', vi: '… nào', ex: 'どの{人|ひと}がすずきさんですか。', exRo: 'Dono hito ga Suzuki-san desu ka.', exVi: 'Người nào là anh Suzuki?', more: 'Chọn trong nhóm. Một mình thì どれ.' },
        { w: 'かぶります', pos: 'động từ nhóm I', ipa: 'kaburimasu', vi: 'đội (mũ)', ex: 'ぼうしをかぶっている{人|ひと}です。', exRo: 'Bōshi o kabutte iru hito desu.', exVi: 'Là người đang đội mũ.', more: 'Áo: きます · quần, giày: はきます · kính: かけます.' },
        { w: 'スーツ', pos: 'danh từ', ipa: 'sūtsu', vi: 'com lê, bộ vest', ex: 'スーツをきている{人|ひと}が{社長|しゃちょう}です。', exRo: 'Sūtsu o kite iru hito ga shachō desu.', exVi: 'Người mặc com lê là giám đốc.', more: 'Tiếng Anh *suit*.' },
        { w: 'ワンピース', pos: 'danh từ', ipa: 'wanpīsu', vi: 'váy liền', ex: 'しろいワンピースがほしいです。', exRo: 'Shiroi wanpīsu ga hoshii desu.', exVi: 'Tôi muốn có váy liền trắng.', more: 'Chân váy là スカート.' },
        { w: 'サングラス', pos: 'danh từ', ipa: 'sangurasu', vi: 'kính râm', ex: 'サングラスをかけています。', exRo: 'Sangurasu o kakete imasu.', exVi: 'Người ấy đang đeo kính râm.', more: 'Đi với かけます.' },
        { w: 'ネックレス', pos: 'danh từ', ipa: 'nekkuresu', vi: 'dây chuyền', ex: '{母|はは}がくれたネックレスです。', exRo: 'Haha ga kureta nekkuresu desu.', exVi: 'Là dây chuyền mẹ tôi tặng.', more: 'Đeo: ネックレスを**します**.' },
        { w: 'マフラー', pos: 'danh từ', ipa: 'mafurā', vi: 'khăn quàng cổ', ex: 'マフラーをしている{女|おんな}の{子|こ}です。', exRo: 'Mafurā o shite iru onna no ko desu.', exVi: 'Là cô bé quàng khăn.', more: 'Đi với します.' },
        { w: 'ひげ', pos: 'danh từ', ipa: 'hige', vi: 'râu', ex: 'ひげがある{人|ひと}はだれですか。', exRo: 'Hige ga aru hito wa dare desu ka.', exVi: 'Người có râu là ai?', more: 'Cạo râu: ひげをそります (cấp sau).' },
        { w: 'おくさん', pos: 'danh từ', ipa: 'okusan', vi: 'vợ (của người khác)', ex: 'すずきさんのおくさんは{先生|せんせい}です。', exRo: 'Suzuki-san no okusan wa sensei desu.', exVi: 'Vợ anh Suzuki là giáo viên.', more: 'Vợ mình: つま.' },
        { w: 'ごしゅじん', pos: 'danh từ', ipa: 'goshujin', vi: 'chồng (của người khác)', ex: 'ごしゅじんはお{元気|げんき}ですか。', exRo: 'Goshujin wa ogenki desu ka.', exVi: 'Chồng chị có khoẻ không?', more: 'Chồng mình: おっと.' },
        { w: 'おばさん', pos: 'danh từ', ipa: 'obasan', vi: 'cô, bác gái', ex: 'となりのおばさんに{会|あ}いました。', exRo: 'Tonari no obasan ni aimashita.', exVi: 'Tôi gặp cô hàng xóm.', more: 'ば ngắn. おばあさん (bà) thì あ kéo dài.' },
        { w: 'おじさん', pos: 'danh từ', ipa: 'ojisan', vi: 'chú, bác trai', ex: 'おじさんはやおやです。', exRo: 'Ojisan wa yaoya desu.', exVi: 'Chú tôi bán rau.', more: 'じ ngắn. おじいさん (ông) thì い kéo dài.' },
      ],
    },
    { t: 'h', text: '3. Đồ vật, kỷ niệm' },
    {
      t: 'vocab',
      items: [
        { w: 'わすれもの', pos: 'danh từ', ipa: 'wasuremono', vi: 'đồ bỏ quên', ex: '{電車|でんしゃ}でわすれものをしました。', exRo: 'Densha de wasuremono o shimashita.', exVi: 'Tôi để quên đồ trên tàu.', more: 'わすれます + もの. Quầy nhận đồ: わすれものセンター.' },
        { w: 'にんぎょう', pos: 'danh từ', ipa: 'ningyō', vi: 'búp bê', ex: '{子|こ}どものときもらったにんぎょうです。', exRo: 'Kodomo no toki moratta ningyō desu.', exVi: 'Là con búp bê tôi được tặng hồi nhỏ.', more: 'Chữ Hán {人|ひと}形 (NHÂN HÌNH).' },
        { w: 'おもいで', pos: 'danh từ', ipa: 'omoide', vi: 'kỷ niệm', ex: '{日本|にほん}でのいいおもいでです。', exRo: 'Nihon de no ii omoide desu.', exVi: 'Đó là kỷ niệm đẹp ở Nhật.', more: 'Chữ Hán 思い出.' },
        { w: 'アルバム', pos: 'danh từ', ipa: 'arubamu', vi: 'album ảnh', ex: 'アルバムを{見|み}せてください。', exRo: 'Arubamu o misete kudasai.', exVi: 'Cho tôi xem album.', more: 'Tiếng Anh *album*.' },
        { w: 'えはがき', pos: 'danh từ', ipa: 'ehagaki', vi: 'bưu thiếp có ảnh', ex: 'りょこうで{買|か}ったえはがきです。', exRo: 'Ryokō de katta ehagaki desu.', exVi: 'Là bưu thiếp tôi mua lúc đi du lịch.', more: 'え (tranh) + はがき.' },
        { w: 'せいひん', pos: 'danh từ', ipa: 'seihin', vi: 'sản phẩm', ex: 'この{会社|かいしゃ}がつくったせいひんです。', exRo: 'Kono kaisha ga tsukutta seihin desu.', exVi: 'Là sản phẩm công ty này làm.', more: 'Chữ Hán 製品 (CHẾ PHẨM).' },
        { w: 'ふくろ', pos: 'danh từ', ipa: 'fukuro', vi: 'túi, bao', ex: 'ふくろに{入|い}れてください。', exRo: 'Fukuro ni irete kudasai.', exVi: 'Cho vào túi giúp tôi.', more: 'Túi mua hàng: レジぶくろ.' },
      ],
    },
    { t: 'h', text: '4. Thời gian, kế hoạch' },
    {
      t: 'vocab',
      items: [
        { w: 'よてい', pos: 'danh từ', ipa: 'yotei', vi: 'dự định, lịch', ex: 'あしたのよていは{何|なん}ですか。', exRo: 'Ashita no yotei wa nan desu ka.', exVi: 'Lịch ngày mai của bạn là gì?', more: 'Chữ Hán 予定 (DỰ ĐỊNH).' },
        { w: 'けいけん', pos: 'danh từ', ipa: 'keiken', vi: 'kinh nghiệm', ex: 'はたらいたけいけんがあります。', exRo: 'Hataraita keiken ga arimasu.', exVi: 'Tôi có kinh nghiệm đi làm.', more: 'Chữ Hán 経験.' },
        { w: 'チャンス', pos: 'danh từ', ipa: 'chansu', vi: 'cơ hội', ex: '{日本語|にほんご}を{話|はな}すチャンスです。', exRo: 'Nihongo o hanasu chansu desu.', exVi: 'Đó là cơ hội nói tiếng Nhật.', more: 'Tiếng Anh *chance*.' },
        { w: 'つごう', pos: 'danh từ', ipa: 'tsugō', vi: 'điều kiện (thời gian)', ex: 'げつようびはつごうがわるいです。', exRo: 'Getsuyōbi wa tsugō ga warui desu.', exVi: 'Thứ Hai tôi không tiện.', more: 'つごうが**いい／わるい**. Lời từ chối nhẹ nhàng.' },
        { w: 'じゆう', pos: 'tính từ な', ipa: 'jiyū', vi: 'tự do, rảnh rang', ex: 'じゆうな{時間|じかん}が{少|すく}ないです。', exRo: 'Jiyūna jikan ga sukunai desu.', exVi: 'Tôi ít thời gian tự do.', more: 'Chữ Hán 自由 (TỰ DO).' },
      ],
    },
    { t: 'h', text: '5. Động từ tả sự việc' },
    {
      t: 'vocab',
      items: [
        { w: 'うります', pos: 'động từ nhóm I', ipa: 'urimasu', vi: 'bán', ex: 'きってをうっている{店|みせ}はどこですか。', exRo: 'Kitte o utte iru mise wa doko desu ka.', exVi: 'Cửa hàng bán tem ở đâu?', more: 'Trái nghĩa: {買|か}います. うりば (Bài 3) = chỗ bán.' },
        { w: 'そだてます', pos: 'động từ nhóm II', ipa: 'sodatemasu', vi: 'nuôi, trồng', ex: '{母|はは}がそだてた{花|はな}です。', exRo: 'Haha ga sodateta hana desu.', exVi: 'Là hoa mẹ tôi trồng.', more: 'Dùng cho con cái, cây, thú.' },
        { w: 'みつけます', pos: 'động từ nhóm II', ipa: 'mitsukemasu', vi: 'tìm thấy', ex: 'いいアルバイトを{見|み}つけました。', exRo: 'Ii arubaito o mitsukemashita.', exVi: 'Tôi đã tìm được việc làm thêm tốt.', more: 'Viết {見|み}つけます. Tìm (chưa thấy): さがします.' },
        { w: 'さがします', pos: 'động từ nhóm I', ipa: 'sagashimasu', vi: 'tìm', ex: 'へやをさがしています。', exRo: 'Heya o sagashite imasu.', exVi: 'Tôi đang tìm phòng.', more: 'Thể た: さがし**た**.' },
        { w: 'こわれます', pos: 'động từ nhóm II', ipa: 'kowaremasu', vi: 'hỏng, vỡ', ex: 'とけいがこわれました。', exRo: 'Tokei ga kowaremashita.', exVi: 'Đồng hồ hỏng rồi.', more: 'Đang trong tình trạng hỏng: こわれて**います**.' },
        { w: 'なくなります', pos: 'động từ nhóm I', ipa: 'nakunarimasu', vi: 'mất, hết', ex: 'かぎがなくなりました。', exRo: 'Kagi ga nakunarimashita.', exVi: 'Chìa khoá mất rồi.', more: 'Mình làm mất: かぎ**を**なくしました (Bài 17).' },
        { w: 'かざります', pos: 'động từ nhóm I', ipa: 'kazarimasu', vi: 'trang trí, bày', ex: 'へやに{花|はな}をかざります。', exRo: 'Heya ni hana o kazarimasu.', exVi: 'Tôi bày hoa trong phòng.', more: 'Nơi bày: に.' },
        { w: 'はります', pos: 'động từ nhóm I', ipa: 'harimasu', vi: 'dán', ex: 'かべにちずをはりました。', exRo: 'Kabe ni chizu o harimashita.', exVi: 'Tôi dán bản đồ lên tường.', more: 'Nơi dán: に.' },
        { w: 'にています', pos: 'động từ', ipa: 'niteimasu', vi: 'giống', ex: 'ランさんはお{母|かあ}さんににています。', exRo: 'Ran-san wa okāsan ni nite imasu.', exVi: 'Lan giống mẹ.', more: 'Người được so: **に**. Luôn dùng ている.' },
        { w: 'ついています', pos: 'cụm từ', ipa: 'tsuiteimasu', vi: 'có gắn, có dính', ex: 'かばんににんぎょうがついています。', exRo: 'Kaban ni ningyō ga tsuite imasu.', exVi: 'Cặp có gắn con búp bê.', more: 'Vật gắn: **が**, chỗ gắn: **に**. Thể từ điển: つく.' },
        { w: 'ならびます', pos: 'động từ nhóm I', ipa: 'narabimasu', vi: 'xếp hàng', ex: '{店|みせ}の{前|まえ}にならんでいる{人|ひと}が{多|おお}いです。', exRo: 'Mise no mae ni narande iru hito ga ōi desu.', exVi: 'Nhiều người đang xếp hàng trước quán.', more: 'Thể て: ならん**で**.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**さがします** (đang tìm) ↔ **みつけます** (tìm ra rồi): さがしましたが、{見|み}つけることができませんでした.',
        '**なくします** (mình làm mất, を) ↔ **なくなります** (tự mất, hết, が).',
        '**おばさん／おばあさん**, **おじさん／おじいさん**: âm ngắn là cô chú, âm dài là ông bà.',
        '**どの**{人|ひと} (người nào, trong nhóm) ↔ **どんな**{人|ひと} (người thế nào) ↔ **だれ** (ai).',
        'Bốn động từ "mặc, đeo": **きる** (áo), **はく** (quần, giày), **かぶる** (mũ), **かける** (kính). Phụ kiện thì **する**.',
      ],
    },
    {
      t: 'mcq',
      id: 'b22-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Đội mũ: ぼうしを ___', options: ['かけます', 'かぶります', 'はきます', 'きます'], correct: 1, why: 'Mũ → かぶります.' },
        { q: '**やちん** là:', options: ['người chủ nhà', 'ban công nhà', 'tiền thuê nhà', 'sân, vườn nhà'], correct: 2, why: 'Chủ nhà là おおやさん.' },
        { q: 'Hỏi chọn một người trong ảnh: ___ {人|ひと}ですか。', options: ['どの', 'どれ', 'どんな', 'どこ'], correct: 0, why: 'どの + danh từ.' },
        { q: 'Đang tìm mà chưa thấy:', options: ['さがしています', '{見|み}つけました', 'なくしました', 'かざりました'], correct: 0, why: 'さがします = tìm.' },
        { q: '**にています** nghĩa là:', options: ['dính vào', 'đang bán', 'bị hỏng', 'giống nhau'], correct: 3, why: 'お{母|かあ}さん**に**にています.' },
        { q: 'Bày hoa trong phòng: {花|はな}を ___', options: ['はります', 'うります', 'かざります', 'ならびます'], correct: 2, why: 'かざります = trang trí, bày.' },
        { q: '"Thứ Hai tôi không tiện": げつようびは ___ がわるいです。', options: ['よてい', 'つごう', 'けいけん', 'チャンス'], correct: 1, why: 'つごうがわるい = không tiện.' },
        { q: 'Nói về **vợ của người khác**:', options: ['つま', 'ごしゅじん', 'おばあさん', 'おくさん'], correct: 3, why: 'Vợ mình mới là つま.' },
        { q: 'Đồng hồ bị hỏng: とけいが ___', options: ['こわれました', 'なくなりました', 'ならびました', 'そだてました'], correct: 0, why: 'こわれます = hỏng.' },
        { q: 'Trái nghĩa của **いなか**:', options: ['きんじょ', 'とかい', 'にわ', 'しま'], correct: 1, why: 'とかい = đô thị.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b22-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: câu bổ nghĩa cho danh từ — V thể thường + N, 〜が〜N, 〜て いる N, 〜の, V る 時間・やくそく',
  goal: 'Tả danh từ bằng cả một câu ngắn, đặt cụm đó vào mọi vị trí trong câu, và đọc hiểu được cụm dài.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① phần tả đứng trước ② V thể thường + N ③ chủ ngữ bên trong đi với が ④ V て いる N, tính từ có が ⑤ đặt cụm vào câu lớn ⑥ V る {時間|じかん} ／ やくそく ⑦ ～の thay danh từ.',
        'Mẹo đọc: tìm **danh từ ngay sau động từ thể thường**, rồi dịch ngược lên.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Phần tả luôn đứng trước danh từ' },
    {
      t: 'p',
      text: 'Bạn đã biết ba kiểu tả danh từ. Kiểu thứ tư hôm nay cùng một nguyên tắc: **phần tả trước, danh từ sau**. Tiếng Việt thì ngược lại, nên khi nói hãy nghĩ tới danh từ trước rồi quay lại đặt phần tả lên đầu.',
    },
    {
      t: 'table',
      caption: 'Bốn kiểu tả danh từ',
      head: ['Phần tả', 'Nối bằng', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['Danh từ', '**の**', '{日本語|にほんご}**の** {本|ほん}', 'sách tiếng Nhật'],
        ['Tính từ い', 'không gì', '**おもしろい** {本|ほん}', 'sách hay'],
        ['Tính từ な', '**な**', 'ゆうめい**な** {本|ほん}', 'sách nổi tiếng'],
        ['**Câu ngắn**', 'không gì (**thể thường**)', '**きのう {買|か}った** {本|ほん}', 'sách tôi mua hôm qua'],
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'これは{日本語|にほんご}の{本|ほん}です。', ro: 'Kore wa Nihongo no hon desu.', vi: 'Đây là sách tiếng Nhật.' },
        { en: 'これはきのう{買|か}った{本|ほん}です。', ro: 'Kore wa kinō katta hon desu.', vi: 'Đây là sách tôi mua hôm qua.' },
        { en: 'これは{友|とも}だちがくれた{本|ほん}です。', ro: 'Kore wa tomodachi ga kureta hon desu.', vi: 'Đây là sách bạn tôi tặng.' },
      ],
    },
    { t: 'rule', formula: '[phần tả] + danh từ', vi: 'Câu ngắn làm phần tả thì động từ ở thể thường, không の.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{本|ほん}きのう{買|か}った~~ (theo thứ tự tiếng Việt) → **きのう{買|か}った{本|ほん}**.',
        '~~きのう{買|か}ったの{本|ほん}~~ → **きのう{買|か}った{本|ほん}**. の chỉ nối danh từ với danh từ.',
        '~~きのう{買|か}ったな{本|ほん}~~: な chỉ dành cho tính từ な.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V thể thường + N — bốn dạng' },
    {
      t: 'p',
      text: 'Động từ trong phần tả ở **thể thường** (Bài 20), đủ bốn dạng. Chọn dạng theo nghĩa của phần tả, độc lập với động từ cuối câu.',
    },
    {
      t: 'table',
      caption: 'Bốn dạng đứng trước danh từ',
      head: ['Dạng', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['**る**', 'あした {会|あ}**う** {人|ひと}', 'người (tôi) sẽ gặp ngày mai'],
        ['**ない**', 'にくを {食|た}べ**ない** {人|ひと}', 'người không ăn thịt'],
        ['**た**', 'きのう {会|あ}**った** {人|ひと}', 'người (tôi) đã gặp hôm qua'],
        ['**なかった**', 'きのう {来|こ}**なかった** {人|ひと}', 'người hôm qua không tới'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る N',
          vi: 'N (sẽ, thường) V',
          examples: [
            { en: 'ここは{毎日|まいにち}べんきょうするへやです。', ro: 'Koko wa mainichi benkyō suru heya desu.', vi: 'Đây là phòng ngày nào tôi cũng học.' },
          ],
        },
        {
          formula: 'V た N',
          vi: 'N đã V',
          examples: [
            { en: 'これはハノイでとったしゃしんです。', ro: 'Kore wa Hanoi de totta shashin desu.', vi: 'Đây là ảnh chụp ở Hà Nội.' },
          ],
        },
        {
          formula: 'V ない N',
          vi: 'N không V',
          examples: [
            { en: 'つかわないものはすててください。', ro: 'Tsukawanai mono wa sutete kudasai.', vi: 'Đồ không dùng thì hãy vứt đi.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — これは [ ] です',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['món mẹ nấu', 'これは{母|はは}がつくったりょうりです。', 'Kore wa haha ga tsukutta ryōri desu.'],
        ['ảnh chụp năm ngoái', 'これはきょねんとったしゃしんです。', 'Kore wa kyonen totta shashin desu.'],
        ['thuốc uống trước khi ngủ', 'これはねるまえに{飲|の}むくすりです。', 'Kore wa neru mae ni nomu kusuri desu.'],
        ['từ tôi không hiểu', 'これは{分|わ}からないことばです。', 'Kore wa wakaranai kotoba desu.'],
      ],
    },
    { t: 'rule', formula: 'V る ／ ない ／ た ／ なかった + N', vi: 'Không bao giờ ます, です trước danh từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{会|あ}いました{人|ひと}~~ → **{会|あ}った{人|ひと}**.',
        '~~{食|た}べて{人|ひと}~~ → **{食|た}べた{人|ひと}** hoặc **{食|た}べている{人|ひと}**.',
        '~~{来|こ}ない の{人|ひと}~~ → **{来|こ}ない{人|ひと}**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ Chủ ngữ bên trong đi với が' },
    {
      t: 'p',
      text: 'Khi phần tả có **chủ ngữ riêng**, chủ ngữ ấy đi với **が**. Chữ **は** để dành cho chủ đề của **cả câu**.',
    },
    {
      t: 'table',
      caption: 'は của câu lớn, が của phần tả',
      head: ['Câu', 'は nói về', 'が nói về'],
      rows: [
        ['これ**は** {父|ちち}**が** つくった いす です。', 'これ (cái này)', '{父|ちち} (người đóng ghế)'],
        ['わたし**が** すんで いる まち**は** しずか です。', 'まち (khu phố)', 'わたし (người sống)'],
        ['キムさん**は** ラン**が** すきな {店|みせ}**を** しって います。', 'キムさん', 'ラン (người thích)'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N1 が V N2',
          vi: 'N2 mà N1 V',
          examples: [
            { en: 'これはわたしが{書|か}いた{名前|なまえ}です。', ro: 'Kore wa watashi ga kaita namae desu.', vi: 'Đây là tên tôi viết.' },
            { en: '{友|とも}だちがすんでいるアパートは{駅|えき}からちかいです。', ro: 'Tomodachi ga sunde iru apāto wa eki kara chikai desu.', vi: 'Căn hộ bạn tôi ở gần ga.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'これはだれがかいたえですか。', ro: 'Kore wa dare ga kaita e desu ka.', vi: 'Tranh này ai vẽ thế?' },
        { who: 'マイク', role: 'b', text: 'キムさんがかいたえです。', ro: 'Kimu-san ga kaita e desu.', vi: 'Là tranh Kim vẽ ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'じゃ、マイクさんがかいたえは？', ro: 'Ja, Maiku-san ga kaita e wa?', vi: 'Thế tranh Mike vẽ?' },
        { who: 'マイク', role: 'b', text: 'まだかいていません。', ro: 'Mada kaite imasen.', vi: 'Em chưa vẽ ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Tiếng Nhật có khi dùng **の** thay が trong phần tả: わたし**の**すきな{店|みせ}. Đúng cả hai. Ở mức này dùng **が** cho chắc.',
        'Chủ ngữ là mình và đã rõ thì bỏ: きのう{買|か}った{本|ほん} (sách **tôi** mua).',
      ],
    },
    { t: 'rule', formula: '[N1 が … V] N2 は …', vi: 'は thuộc câu lớn, が thuộc phần tả.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~これはわたしはつくったケーキです~~ → **これはわたしがつくったケーキです**.',
        'Dịch {母|はは}がつくった**りょうり** thành "mẹ nấu ăn": không phải câu trọn vẹn, đây là **món** mẹ nấu.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V て いる N ・ tính từ có が' },
    {
      t: 'p',
      text: 'Tả người đang làm gì, mặc gì, trông thế nào: **V て いる {人|ひと}**. Bộ phận, năng lực thì để nguyên **N が A** (Bài 16) rồi đặt trước danh từ.',
    },
    {
      t: 'table',
      caption: 'Tả một người',
      head: ['Câu miêu tả', 'Đặt trước {人|ひと}'],
      rows: [
        ['ぼうしを かぶって います。', 'ぼうしを **かぶって いる** {人|ひと}'],
        ['あそこに {立|た}って います。', 'あそこに **{立|た}って いる** {人|ひと}'],
        ['せが {高|たか}いです。', 'せが **{高|たか}い** {人|ひと}'],
        ['{目|め}が きれいです。', '{目|め}が きれい**な** {人|ひと}'],
        ['{日本語|にほんご}が {分|わ}かります。', '{日本語|にほんご}が **{分|わ}かる** {人|ひと}'],
        ['{日本語|にほんご}が {分|わ}かりません。', '{日本語|にほんご}が **{分|わ}からない** {人|ひと}'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V て いる N',
          vi: 'N đang V',
          examples: [
            { en: 'あそこで{本|ほん}を{読|よ}んでいる{人|ひと}はだれですか。', ro: 'Asoko de hon o yonde iru hito wa dare desu ka.', vi: 'Người đang đọc sách đằng kia là ai?' },
          ],
        },
        {
          formula: 'N が い ／ な N',
          vi: 'N có … thì …',
          examples: [
            { en: 'あにはせが{高|たか}い{人|ひと}です。', ro: 'Ani wa se ga takai hito desu.', vi: 'Anh tôi là người cao.' },
            { en: 'りょうりが{上手|じょうず}な{人|ひと}がすきです。', ro: 'Ryōri ga jōzuna hito ga suki desu.', vi: 'Tôi thích người nấu ăn giỏi.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'ラン', role: 'a', text: 'やまだ{先生|せんせい}のごしゅじんはどの{人|ひと}ですか。', ro: 'Yamada-sensei no goshujin wa dono hito desu ka.', vi: 'Chồng cô Yamada là người nào?' },
        { who: 'たなか', role: 'b', text: 'まどの{前|まえ}に{立|た}っている、せが{高|たか}い{人|ひと}です。', ro: 'Mado no mae ni tatte iru, se ga takai hito desu.', vi: 'Là người cao, đang đứng trước cửa sổ.' },
        { who: 'ラン', role: 'a', text: 'サングラスをかけている{人|ひと}ですか。', ro: 'Sangurasu o kakete iru hito desu ka.', vi: 'Người đeo kính râm ạ?' },
        { who: 'たなか', role: 'b', text: 'いいえ、そのとなりの{人|ひと}です。', ro: 'Iie, sono tonari no hito desu.', vi: 'Không, người bên cạnh.' },
      ],
    },
    { t: 'rule', formula: '… て いる ／ … が A + {人|ひと}', vi: 'Tính từ な giữ な trước danh từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~ぼうしをかぶる{人|ひと}~~ khi chỉ người đang đội → **かぶっている{人|ひと}**. かぶる{人|ひと} là "người hay đội mũ".',
        '~~{目|め}がきれい{人|ひと}~~ → {目|め}が**きれいな**{人|ひと}.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ Đặt cả cụm vào câu lớn' },
    {
      t: 'p',
      text: 'Cụm [phần tả + danh từ] cư xử **như một danh từ**: gắn は, が, を, に, で, と đều được.',
    },
    {
      t: 'table',
      caption: 'Cùng một cụm きのう {買|か}った {本|ほん}',
      head: ['Vai trò', 'Câu', 'Nghĩa'],
      rows: [
        ['chủ đề', '[きのう{買|か}った{本|ほん}]**は** おもしろいです。', 'Cuốn sách mua hôm qua hay.'],
        ['tân ngữ', '[きのう{買|か}った{本|ほん}]**を** {読|よ}んでいます。', 'Tôi đang đọc cuốn sách mua hôm qua.'],
        ['trong', '[きのう{買|か}った{本|ほん}]**に** {名前|なまえ}を{書|か}きました。', 'Tôi viết tên vào cuốn sách mua hôm qua.'],
        ['vị ngữ', 'これは [きのう{買|か}った{本|ほん}]**です**。', 'Đây là cuốn sách tôi mua hôm qua.'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[…N] は',
          vi: '…',
          examples: [
            { en: '{先週|せんしゅう}{見|み}たえいがはあまりおもしろくなかったです。', ro: 'Senshū mita eiga wa amari omoshirokunakatta desu.', vi: 'Phim xem tuần trước không hay lắm.' },
          ],
        },
        {
          formula: '[…N] を',
          vi: '…',
          examples: [
            { en: '{母|はは}がつくったケーキを{食|た}べました。', ro: 'Haha ga tsukutta kēki o tabemashita.', vi: 'Tôi đã ăn bánh mẹ làm.' },
          ],
        },
        {
          formula: '[…N] に／で',
          vi: '…',
          examples: [
            { en: '{友|とも}だちがはたらいている{店|みせ}で{買|か}いました。', ro: 'Tomodachi ga hataraite iru mise de kaimashita.', vi: 'Tôi mua ở cửa hàng bạn tôi làm.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc cụm dài',
      items: [
        'Bước 1: tìm **động từ cuối** của cả câu. Bước 2: tìm danh từ đứng **ngay sau một động từ thể thường**, gạch chân. Bước 3: mọi thứ trước nó (tới は hay dấu 、 gần nhất) là phần tả.',
        '{先週|せんしゅう} **ランさんが つくった** りょうりは おいしかったです。 → món **Lan nấu tuần trước** ngon.',
      ],
    },
    { t: 'rule', formula: '[phần tả + N] + は／が／を／に／で', vi: 'Cụm dài mấy cũng chỉ là một danh từ.' },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ V る {時間|じかん} ・ やくそく ・ ようじ' },
    {
      t: 'p',
      text: 'Đặt động từ **thể từ điển** trước mấy danh từ này để nói "thời gian để V", "có hẹn V", "việc phải V".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る {時間|じかん} が あります／ありません',
          vi: 'có / không có thời gian V',
          examples: [
            { en: 'あさごはんを{食|た}べる{時間|じかん}がありません。', ro: 'Asagohan o taberu jikan ga arimasen.', vi: 'Tôi không có thời gian ăn sáng.' },
          ],
        },
        {
          formula: 'V る やくそく が あります',
          vi: 'có hẹn V',
          examples: [
            { en: '{友|とも}だちとえいがを{見|み}るやくそくがあります。', ro: 'Tomodachi to eiga o miru yakusoku ga arimasu.', vi: 'Tôi có hẹn đi xem phim với bạn.' },
          ],
        },
        {
          formula: 'V る よてい です',
          vi: 'dự định V',
          examples: [
            { en: '{来月|らいげつ}ひっこすよていです。', ro: 'Raigetsu hikkosu yotei desu.', vi: 'Tháng sau tôi định chuyển nhà.' },
          ],
        },
        {
          formula: 'V る {人|ひと} ／ ところ ／ もの',
          vi: 'người / nơi / đồ để V',
          examples: [
            { en: '{飲|の}むものがありますか。', ro: 'Nomu mono ga arimasu ka.', vi: 'Có gì để uống không?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'こんばん、{飲|の}みに{行|い}かない？', ro: 'Konban, nomi ni ikanai?', vi: 'Tối nay đi uống không?' },
        { who: 'ラン', role: 'a', text: 'ごめん、キムと{会|あ}うやくそくがある。', ro: 'Gomen, Kimu to au yakusoku ga aru.', vi: 'Xin lỗi, tớ có hẹn gặp Kim rồi.' },
        { who: 'たなか', role: 'b', text: 'じゃ、しゅうまつは？', ro: 'Ja, shūmatsu wa?', vi: 'Thế cuối tuần?' },
        { who: 'ラン', role: 'a', text: 'しゅうまつはいなかへかえるよていだ。', ro: 'Shūmatsu wa inaka e kaeru yotei da.', vi: 'Cuối tuần tớ định về quê.' },
      ],
    },
    { t: 'rule', formula: 'V る + {時間|じかん}／やくそく／よてい', vi: 'Việc chưa làm nên luôn là thể từ điển.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べます{時間|じかん}~~ → **{食|た}べる{時間|じかん}**. ~~{食|た}べるの{時間|じかん}~~ → bỏ の.',
        'Phủ định đặt ở ありません, không ở động từ: ~~{食|た}べない{時間|じかん}があります~~ → {食|た}べる{時間|じかん}が**ありません**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ～の — cái …, chuyến …' },
    {
      t: 'p',
      text: 'Danh từ đã rõ thì thay bằng **の** cho khỏi lặp. Đứng sau tính từ, sau động từ thể thường, sau danh từ đều được.',
    },
    {
      t: 'table',
      caption: 'N → の',
      head: ['Đầy đủ', 'Thay bằng の'],
      rows: [
        ['あかい かばんが ほしいです。', 'あかい**の**が ほしいです。'],
        ['きれいな かばんが いいです。', 'きれいな**の**が いいです。'],
        ['きのう {買|か}った かばんです。', 'きのう {買|か}った**の**です。'],
        ['わたしの かばんです。', 'わたし**の**です。 (không ~~わたしのの~~)'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'い ／ な + の',
          vi: 'cái …',
          examples: [
            { en: 'もっと{小|ちい}さいのはありませんか。', ro: 'Motto chiisai no wa arimasen ka.', vi: 'Có cái nào nhỏ hơn không?' },
          ],
        },
        {
          formula: 'V + の',
          vi: 'cái mà … V',
          examples: [
            { en: 'きのう{食|た}べたのは{何|なん}ですか。', ro: 'Kinō tabeta no wa nan desu ka.', vi: 'Món ăn hôm qua là món gì?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Ở cửa hàng',
      lines: [
        { who: 'てんいん', role: 'b', text: 'どのかばんがいいですか。', ro: 'Dono kaban ga ii desu ka.', vi: 'Quý khách thích cái cặp nào ạ?' },
        { who: 'キム', role: 'c', text: 'あのくろいのを{見|み}せてください。', ro: 'Ano kuroi no o misete kudasai.', vi: 'Cho tôi xem cái màu đen kia.' },
        { who: 'てんいん', role: 'b', text: 'こちらですか。', ro: 'Kochira desu ka.', vi: 'Cái này ạ?' },
        { who: 'キム', role: 'c', text: 'いいえ、となりにあるのです。', ro: 'Iie, tonari ni aru no desu.', vi: 'Không, cái ở bên cạnh cơ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'の chỉ thay cho **đồ vật, sự việc**. Với người thì nói **{人|ひと}**: あの せが{高|たか}い**{人|ひと}** (nói の nghe thiếu lễ phép).',
        'な giữ nguyên trước の: きれい**な**の.',
      ],
    },
    { t: 'rule', formula: '[phần tả] + の = cái …', vi: 'Danh từ thay thế phải rõ từ trước đó.' },
    { t: 'h', text: 'Luyện ngữ pháp Bài 22' },
    {
      t: 'build',
      id: 'b22-np-ghep',
      title: 'Ghép câu — Bài 22',
      items: [
        { vi: 'Đây là khu phố tôi đang sống.', chips: ['これは', 'わたしが', 'すんでいる', 'まちです。', 'わたしは'], answer: ['これは', 'わたしが', 'すんでいる', 'まちです。'], ro: 'Kore wa watashi ga sunde iru machi desu.' },
        { vi: 'Người đeo kính là ai?', chips: ['めがねを', 'かけている', '{人|ひと}は', 'だれですか。', 'かけます'], answer: ['めがねを', 'かけている', '{人|ひと}は', 'だれですか。'], ro: 'Megane o kakete iru hito wa dare desu ka.' },
        { vi: 'Tôi đã ăn bánh mẹ làm.', chips: ['{母|はは}が', 'つくった', 'ケーキを', '{食|た}べました。', 'つくりました'], answer: ['{母|はは}が', 'つくった', 'ケーキを', '{食|た}べました。'], ro: 'Haha ga tsukutta kēki o tabemashita.' },
        { vi: 'Tôi không có thời gian ăn sáng.', chips: ['あさごはんを', '{食|た}べる', '{時間|じかん}が', 'ありません。', '{食|た}べます'], answer: ['あさごはんを', '{食|た}べる', '{時間|じかん}が', 'ありません。'], ro: 'Asagohan o taberu jikan ga arimasen.' },
        { vi: 'Phim xem tuần trước rất hay.', chips: ['{先週|せんしゅう}', '{見|み}た', 'えいがは', 'とても', 'おもしろかったです。', '{見|み}たの'], answer: ['{先週|せんしゅう}', '{見|み}た', 'えいがは', 'とても', 'おもしろかったです。'], ro: 'Senshū mita eiga wa totemo omoshirokatta desu.' },
        { vi: 'Cho tôi xem cái màu đen kia.', chips: ['あの', 'くろい', 'のを', '{見|み}せて', 'ください。', 'な'], answer: ['あの', 'くろい', 'のを', '{見|み}せて', 'ください。'], ro: 'Ano kuroi no o misete kudasai.' },
        { vi: 'Tôi thích người nấu ăn giỏi.', chips: ['りょうりが', '{上手|じょうず}な', '{人|ひと}が', 'すきです。', '{上手|じょうず}'], answer: ['りょうりが', '{上手|じょうず}な', '{人|ひと}が', 'すきです。'], ro: 'Ryōri ga jōzuna hito ga suki desu.' },
        { vi: 'Đồ không dùng thì hãy vứt đi.', chips: ['つかわない', 'ものは', 'すてて', 'ください。', 'つかいません'], answer: ['つかわない', 'ものは', 'すてて', 'ください。'], ro: 'Tsukawanai mono wa sutete kudasai.' },
        { vi: 'Tranh này là tranh Kim vẽ.', chips: ['これは', 'キムさんが', 'かいた', 'えです。', 'キムさんは'], answer: ['これは', 'キムさんが', 'かいた', 'えです。'], ro: 'Kore wa Kimu-san ga kaita e desu.' },
        { vi: 'Tôi có hẹn gặp bạn.', chips: ['{友|とも}だちと', '{会|あ}う', 'やくそくが', 'あります。', '{会|あ}って'], answer: ['{友|とも}だちと', '{会|あ}う', 'やくそくが', 'あります。'], ro: 'Tomodachi to au yakusoku ga arimasu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b22-np-dien',
      title: 'Điền dạng đúng hoặc trợ từ',
      kind: 'fill',
      items: [
        { q: 'きのう ___ {人|ひと}はだれですか。（{会|あ}いました）', answers: ['会った', 'あった'], why: 'Trước danh từ: thể thường.' },
        { q: 'これは{母|はは} ___ つくったりょうりです。', answers: ['が'], why: 'Chủ ngữ của phần tả → が.' },
        { q: 'あそこに ___ いる{人|ひと}はたなかさんです。（{立|た}ちます）', answers: ['立って', 'たって'], why: 'Tả trạng thái → て いる.' },
        { q: 'テレビを{見|み}る{時間|じかん}が ___。（không có）', answers: ['ありません', 'ない', 'ないです'], why: 'Phủ định ở ありません.' },
        { q: 'もっと{大|おお}きい ___ をください。（cái）', answers: ['の'], why: 'Thay danh từ → の.' },
        { q: '{目|め}がきれい ___ {人|ひと}です。', answers: ['な'], why: 'Tính từ な + な + danh từ.' },
        { q: 'にくを ___ {人|ひと}もいます。（{食|た}べません）', answers: ['食べない', 'たべない'], why: 'ません → ない.' },
        { q: '{来月|らいげつ}ひっこす ___ です。（dự định）', answers: ['よてい', '予定'], why: 'V る + よてい.' },
        { q: '___ {人|ひと}が{先生|せんせい}ですか。（người nào）', answers: ['どの'], why: 'どの + danh từ.' },
        { q: '{駅|えき}で ___ しゃしんを{見|み}せてください。（とりました）', answers: ['とった', '撮った'], why: 'とって → とった.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Đây là ảnh tôi chụp ở Kyoto":', options: ['これはわたしは{京都|きょうと}でとったしゃしんです。', 'これはわたしが{京都|きょうと}でとったしゃしんです。', 'これはわたしが{京都|きょうと}でとりましたしゃしんです。', 'これはしゃしんわたしが{京都|きょうと}でとったです。'], correct: 1, why: 'が + thể thường + danh từ.' },
        { q: '"Người đang đội mũ":', options: ['ぼうしをかぶります{人|ひと}', 'ぼうしをかぶるの{人|ひと}', '{人|ひと}ぼうしをかぶっている', 'ぼうしをかぶっている{人|ひと}'], correct: 3, why: 'Đang đội → て いる {人|ひと}.' },
        { q: 'Câu nào **SAI**?', options: ['きのう{買|か}ったの{本|ほん}です。', 'きのう{買|か}った{本|ほん}です。', 'きのう{買|か}ったのです。', '{日本|にほん}の{本|ほん}です。'], correct: 0, why: 'Động từ + danh từ: không の. {買|か}ったの (cái đã mua) đứng một mình thì đúng.' },
        { q: '「{母|はは}がすきな{花|はな}はばらです。」 Ai thích hoa?', options: ['tôi', 'người bán hoa', 'mẹ', 'không rõ'], correct: 2, why: '{母|はは}**が** là chủ ngữ của すき. (ばら = hoa hồng)' },
        { q: '"Tôi không có thời gian ngủ":', options: ['ねる{時間|じかん}がありません。', 'ねない{時間|じかん}があります。', 'ねます{時間|じかん}がありません。', 'ねるの{時間|じかん}がないです。'], correct: 0, why: 'V る {時間|じかん} が ありません.' },
        { q: '"Có cái nào rẻ hơn không?":', options: ['もっと{安|やす}いはありませんか。', 'もっと{安|やす}いのはありませんか。', 'もっと{安|やす}いなのはありませんか。', 'もっと{安|やす}くのはありませんか。'], correct: 1, why: 'い + の.' },
        { q: '「{先週|せんしゅう}ランさんが{行|い}った{店|みせ}」 nghĩa là:', options: ['Lan đã đi quán tuần trước', 'tuần trước quán tới chỗ Lan', 'quán Lan đã đi tuần trước', 'Lan mở quán tuần trước'], correct: 2, why: 'Danh từ cuối là {店|みせ} → "quán…".' },
        { q: '"Người không biết tiếng Nhật":', options: ['{日本語|にほんご}が{分|わ}かりません{人|ひと}', '{日本語|にほんご}が{分|わ}からないの{人|ひと}', '{日本語|にほんご}が{分|わ}かって{人|ひと}', '{日本語|にほんご}が{分|わ}からない{人|ひと}'], correct: 3, why: 'Thể ない + danh từ.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b22-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 店長・校長・社長・駅前・山道・水道・国道・生年月日',
  goal: 'Đọc 8 từ ghép về người đứng đầu và đường sá, đọc trôi cụm bổ nghĩa viết bằng chữ Hán, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép làm từ chữ N5 đã học.',
        'Bộ ba **～長** (TRƯỞNG): {店長|てんちょう}, {校長|こうちょう}, {社長|しゃちょう} = người đứng đầu cửa hàng, trường, công ty.',
        'Chữ **{道|みち}** đọc **みち** trong {山道|やまみち}, đọc **ドウ** trong {水道|すいどう}, {国道|こくどう}.',
        '**{生年月日|せいねんがっぴ}** (せいねんがっぴ) có trên mọi tờ khai ở Nhật: nên nhớ mặt.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['店長', 'ĐIẾM TRƯỞNG', '{店長|てんちょう}', 'cửa hàng trưởng', '{書店|しょてん} · {長男|ちょうなん}'],
        ['校長', 'HIỆU TRƯỞNG', '{校長|こうちょう}', 'hiệu trưởng', '{学校|がっこう} · {長女|ちょうじょ}'],
        ['社長', 'XÃ TRƯỞNG', '{社長|しゃちょう}', 'giám đốc', '{会社|かいしゃ} · {長男|ちょうなん}'],
        ['駅前', 'DỊCH TIỀN', '{駅前|えきまえ}', 'trước ga', '{駅|えき} · {前|まえ}'],
        ['山道', 'SƠN ĐẠO', '{山道|やまみち}', 'đường núi', '{山|やま} · {道|みち}'],
        ['水道', 'THUỶ ĐẠO', '{水道|すいどう}', 'nước máy, đường nước', '{水分|すいぶん} · {書道|しょどう}'],
        ['国道', 'QUỐC ĐẠO', '{国道|こくどう}', 'quốc lộ', '{入国|にゅうこく} · {道|みち}'],
        ['生年月日', 'SINH NIÊN NGUYỆT NHẬT', '{生年月日|せいねんがっぴ}', 'ngày tháng năm sinh', '{先生|せんせい} · {来年|らいねん} · {3月|さんがつ} · {日|ひ}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**On + on**: {店長|てんちょう} テンチョウ, {校長|こうちょう} コウチョウ, {社長|しゃちょう} シャチョウ, {水道|すいどう} スイドウ, {国道|こくどう} コクドウ.',
        '**Kun + kun**: {駅前|えきまえ} えき·まえ, {山道|やまみち} やま·みち.',
        '**{月|つき}日** đọc がっぴ chỉ trong cụm này: {月|つき} ガッ, 日 ピ. Học thuộc cả từ.',
        'Gọi người: {店長|てんちょう}, {校長先生|こうちょうせんせい}, {社長|しゃちょう} dùng thay tên, không cần さん.',
      ],
    },
    {
      t: 'table',
      caption: 'Cụm bổ nghĩa viết bằng chữ Hán',
      head: ['Cụm', 'Đọc', 'Nghĩa'],
      rows: [
        ['{会|あ}った{人|ひと}', '**あ**った**ひと**', 'người đã gặp'],
        ['{買|か}った{本|ほん}', '**か**った**ほん**', 'sách đã mua'],
        ['{来|こ}なかった{人|ひと}', '**こ**なかった**ひと**', 'người đã không tới'],
        ['{出|で}る{時間|じかん}', '**で**る**じかん**', 'giờ khởi hành'],
        ['{見|み}たい{山|やま}', '**み**たい**やま**', 'ngọn núi muốn ngắm'],
        ['{行|い}く{店|みせ}', '**い**く**みせ**', 'quán hay đi'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['私', 'TƯ', 'わたし → {私|わたし}', 'chữ N4. Rất hay gặp, nên nhớ mặt'],
        ['住', 'TRÚ', 'すんでいます → {住|す}んでいます', 'chữ N4. Có trong {住所|じゅうしょ}'],
        ['町', 'ĐINH', 'まち → {町|まち}', 'chữ N4: ruộng 田 + 丁'],
        ['売', 'MẠI', 'うります → {売|う}ります', 'chữ N4, trái nghĩa với 買'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**会社** (かいしゃ, công ty) ↔ **社長** (しゃちょう, giám đốc): 社 đứng sau hay trước.',
        '**水道** (すいどう) ↔ **書道** (しょどう) ↔ **国道** (こくどう): chung chữ {道|みち}.',
        '**買った本** ↔ **会った人**: か hay あ.',
        'Tên bài này viết đủ chữ Hán là {私|わたし}が{住|す}んでいる{町|まち}.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b22-kj-doc',
      title: 'Đọc to — cụm bổ nghĩa và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Đọc liền một hơi phần tả rồi mới nghỉ ở danh từ.',
      items: [
        { text: '{店長|てんちょう}は{今日|きょう}{休|やす}みです。', ro: 'Tenchō wa kyō yasumi desu.', vi: 'Hôm nay cửa hàng trưởng nghỉ.' },
        { text: '{校長先生|こうちょうせんせい}の{話|はなし}を{聞|き}きました。', ro: 'Kōchōsensei no hanashi o kikimashita.', vi: 'Tôi đã nghe thầy hiệu trưởng nói chuyện.' },
        { text: '{社長|しゃちょう}は{外国|がいこく}へ{行|い}っています。', ro: 'Shachō wa gaikoku e itte imasu.', vi: 'Giám đốc đang ở nước ngoài.' },
        { text: '{駅前|えきまえ}の{店|みせ}で{会|あ}いましょう。', ro: 'Ekimae no mise de aimashō.', vi: 'Gặp nhau ở quán trước ga nhé.' },
        { text: '{山道|やまみち}はあぶないです。', ro: 'Yamamichi wa abunai desu.', vi: 'Đường núi nguy hiểm.' },
        { text: '{水道|すいどう}の{水|みず}を{飲|の}むことができます。', ro: 'Suidō no mizu o nomu koto ga dekimasu.', vi: 'Uống được nước máy.' },
        { text: '{国道|こくどう}をまっすぐ{行|い}ってください。', ro: 'Kokudō o massugu itte kudasai.', vi: 'Hãy đi thẳng theo quốc lộ.' },
        { text: '{生年月日|せいねんがっぴ}を{書|か}いてください。', ro: 'Seinengappi o kaite kudasai.', vi: 'Hãy viết ngày tháng năm sinh.' },
        { text: '{先週|せんしゅう}{会|あ}った{人|ひと}は{先生|せんせい}です。', ro: 'Senshū atta hito wa sensei desu.', vi: 'Người tôi gặp tuần trước là giáo viên.' },
        { text: '{母|はは}が{買|か}った{花|はな}はきれいです。', ro: 'Haha ga katta hana wa kirei desu.', vi: 'Hoa mẹ mua đẹp.' },
        { text: '{来|こ}なかった{人|ひと}は{三人|さんにん}です。', ro: 'Konakatta hito wa sannin desu.', vi: 'Có ba người không tới.' },
        { text: 'バスが{出|で}る{時間|じかん}は{何時|なんじ}ですか。', ro: 'Basu ga deru jikan wa nanji desu ka.', vi: 'Giờ xe buýt chạy là mấy giờ?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**店長**', options: ['みせちょう', 'てんちょう', 'てんなが', 'しゃちょう'], correct: 1, why: '店 テン + 長 チョウ.' },
        { q: '**生年月日**', options: ['せいねんげつにち', 'しょうねんがつひ', 'せいねんがっぴ', 'せいとしつきひ'], correct: 2, why: 'Học thuộc: 月日 = がっぴ.' },
        { q: '**駅前**', options: ['えきまえ', 'えきぜん', 'えきめ', 'えきさき'], correct: 0, why: 'Đọc kun: えき + まえ.' },
        { q: '**水道**', options: ['みずみち', 'すいとう', 'しょどう', 'すいどう'], correct: 3, why: '水 スイ + 道 ドウ.' },
        { q: '**山道**', options: ['さんどう', 'やまみち', 'やまどう', 'ふじさん'], correct: 1, why: 'Đọc kun: やま + みち.' },
        { q: '**買った** 本', options: ['かった', 'あった', 'うった', 'とった'], correct: 0, why: '買います → 買った. あった là 会った.' },
        { q: 'Giám đốc công ty là:', options: ['会社', '校長', '店長', '社長'], correct: 3, why: '社 (công ty) + 長 (đứng đầu).' },
        { q: '「きのう **こなかった** 人はだれですか。」', options: ['木なかった', '子なかった', '来なかった', '小なかった'], correct: 2, why: '来ない → 来なかった.' },
      ],
    },
    {
      t: 'write',
      id: 'b22-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 店・校・社・駅・道・生. Chú ý 店 mái 广 trùm lên 占; 道 viết 首 trước, bộ ⻌ sau cùng; 生 có ba nét ngang, nét dưới cùng dài nhất.',
      chars: ['店', '校', '社', '駅', '道', '生'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b22-nghe',
  kind: 'listening',
  title: 'Nghe: người nào, cái nào, khu phố nào?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: tả người trong ảnh, tả món đồ, cụm bổ nghĩa dài trong câu.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Phần tả tới **trước**: nghe かぶっている, かけている thì ghi ngay, chờ danh từ.',
        'Loại dần: mỗi chi tiết bỏ được một phương án. Chi tiết sau **いいえ, ううん** mới là đúng.',
        'Nghe **～の** thì nhớ lại món đang nói tới là gì.',
      ],
    },
    {
      t: 'listen',
      id: 'b22-nghe-1',
      title: 'Bài nghe 1 — Ai là cô Honda? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "**ほんださん** là người nào?". Ghi ba chi tiết: mũ, kính, đang làm gì.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、ほんださんはどの{人|ひと}ですか。', ro: 'Sumimasen, Honda-san wa dono hito desu ka.', vi: 'Xin lỗi, chị Honda là người nào ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'ほんださんですか。あそこでコーヒーを{飲|の}んでいる{人|ひと}です。', ro: 'Honda-san desu ka. Asoko de kōhī o nonde iru hito desu.', vi: 'Chị Honda ạ? Là người đang uống cà phê đằng kia.' },
        { who: 'マイク', voice: 'ja-nam', text: 'ぼうしをかぶっている{人|ひと}ですか。', ro: 'Bōshi o kabutte iru hito desu ka.', vi: 'Người đội mũ ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'いいえ、ぼうしをかぶっている{人|ひと}はたかはしさんです。', ro: 'Iie, bōshi o kabutte iru hito wa Takahashi-san desu.', vi: 'Không, người đội mũ là chị Takahashi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、そのとなりの、めがねをかけている{人|ひと}ですか。', ro: 'Ja, sono tonari no, megane o kakete iru hito desu ka.', vi: 'Vậy là người bên cạnh, đeo kính ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'はい、そうです。かみが{長|なが}い{人|ひと}です。', ro: 'Hai, sō desu. Kami ga nagai hito desu.', vi: 'Vâng, đúng rồi. Người tóc dài.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Chị Honda trông thế nào?', options: ['Đội mũ, tóc dài', 'Đeo kính, tóc dài', 'Đeo kính, tóc ngắn', 'Đội mũ, đeo kính'], correct: 1, why: 'めがねをかけている{人|ひと}です…かみが{長|なが}い{人|ひと}です.' },
        { q: 'Người đội mũ là ai?', options: ['Chị Honda', 'Mike', 'Chị Takahashi', 'Nhân viên lễ tân'], correct: 2, why: 'ぼうしをかぶっている{人|ひと}はたかはしさんです.' },
        { q: 'Chị Honda đang làm gì?', options: ['Đọc sách', 'Nói điện thoại', 'Ăn trưa', 'Uống cà phê'], correct: 3, why: 'あそこでコーヒーを{飲|の}んでいる{人|ひと}です.' },
      ],
    },
    {
      t: 'listen',
      id: 'b22-nghe-2',
      title: 'Bài nghe 2 — Mua quà (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Lan mua cái túi **nào**?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: '{母|はは}にあげるかばんをさがしています。', ro: 'Haha ni ageru kaban o sagashite imasu.', vi: 'Tôi đang tìm cái túi để tặng mẹ.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'こちらのあかいのはいかがですか。とても{人気|にんき}があります。', ro: 'Kochira no akai no wa ikaga desu ka. Totemo ninki ga arimasu.', vi: 'Cái màu đỏ này thì sao ạ? Rất được ưa chuộng.' },
        { who: 'ラン', voice: 'ja-nu', text: 'きれいですね。でも、{母|はは}はあかいのはあまりつかいません。', ro: 'Kirei desu ne. Demo, haha wa akai no wa amari tsukaimasen.', vi: 'Đẹp nhỉ. Nhưng mẹ tôi ít dùng màu đỏ.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'じゃ、このしろいのは？', ro: 'Ja, kono shiroi no wa?', vi: 'Vậy cái màu trắng này?' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。でも、{少|すこ}し{大|おお}きいです。もう{少|すこ}し{小|ちい}さいのはありませんか。', ro: 'Ii desu ne. Demo, sukoshi ōkii desu. Mō sukoshi chiisai no wa arimasen ka.', vi: 'Được đấy. Nhưng hơi to. Có cái nào nhỏ hơn chút không?' },
        { who: 'てんいん', voice: 'ja-nam', text: 'おなじいろで{小|ちい}さいのがあります。こちらです。', ro: 'Onaji iro de chiisai no ga arimasu. Kochira desu.', vi: 'Có cái nhỏ cùng màu. Đây ạ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'じゃ、それをください。', ro: 'Ja, sore o kudasai.', vi: 'Vậy cho tôi cái đó.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Lan mua cái túi nào?', options: ['Trắng, to', 'Đỏ, nhỏ', 'Đỏ, to', 'Trắng, nhỏ'], correct: 3, why: 'おなじいろで{小|ちい}さいの = cùng màu trắng, cỡ nhỏ.' },
        { q: 'Túi để tặng ai?', options: ['Chị gái', 'Mẹ', 'Bạn', 'Cô giáo'], correct: 1, why: '{母|はは}にあげるかばん.' },
        { q: 'Vì sao không lấy cái màu đỏ?', options: ['Giá đắt quá', 'Cỡ hơi to', 'Mẹ ít dùng màu đỏ', 'Kiểu không đẹp'], correct: 2, why: '{母|はは}はあかいのはあまりつかいません.' },
      ],
    },
    {
      t: 'listen',
      id: 'b22-nghe-3',
      title: 'Bài nghe 3 — Tìm nhà (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike muốn phòng **thế nào**?".',
      lines: [
        { who: 'うけつけ', voice: 'ja-nam', text: 'どんなへやをさがしていますか。', ro: 'Donna heya o sagashite imasu ka.', vi: 'Anh đang tìm phòng thế nào ạ?' },
        { who: 'マイク', voice: 'ja-nam', text: '{駅|えき}からちかくて、やちんが{安|やす}いへやです。', ro: 'Eki kara chikakute, yachin ga yasui heya desu.', vi: 'Phòng gần ga, tiền thuê rẻ ạ.' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'うーん、{駅前|えきまえ}で{安|やす}いへやは{少|すく}ないですよ。ペットはいませんか。', ro: 'Ūn, ekimae de yasui heya wa sukunai desu yo. Petto wa imasen ka.', vi: 'Ừm, trước ga mà rẻ thì ít lắm. Anh không nuôi thú cưng chứ?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いません。でも、ギターをひくことができるへやがいいです。', ro: 'Imasen. Demo, gitā o hiku koto ga dekiru heya ga ii desu.', vi: 'Không ạ. Nhưng tôi muốn phòng chơi được ghi ta.' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'うーん……あ、{駅|えき}からバスで{10分|じゅっぷん}のへやがあります。にわがあるアパートです。', ro: 'Ūn……a, eki kara basu de juppun no heya ga arimasu. Niwa ga aru apāto desu.', vi: 'A, có phòng cách ga 10 phút xe buýt. Là căn hộ có sân vườn.' },
        { who: 'マイク', voice: 'ja-nam', text: 'ギターはだいじょうぶですか。', ro: 'Gitā wa daijōbu desu ka.', vi: 'Ghi ta thì được không ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'はい、よる{9時|くじ}までだいじょうぶです。', ro: 'Hai, yoru kuji made daijōbu desu.', vi: 'Được, tới 9 giờ tối.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、そのへやを{見|み}せてください。', ro: 'Ja, sono heya o misete kudasai.', vi: 'Vậy cho tôi xem phòng đó.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Điều gì **không** đúng với phòng Mike sẽ xem?', options: ['Có sân vườn', 'Chơi được ghi ta', 'Đi xe buýt từ ga 10 phút', 'Ở ngay trước ga'], correct: 3, why: '{駅|えき}からバスで{10分|じゅっぷん}のへや.' },
        { q: 'Được chơi ghi ta tới mấy giờ?', options: ['10 giờ tối', '8 giờ tối', '9 giờ tối', 'Cả đêm'], correct: 2, why: 'よる{9時|くじ}までだいじょうぶです.' },
        { q: 'Mike có nuôi thú cưng không?', options: ['Không', 'Có một con mèo', 'Có một con chó', 'Định nuôi'], correct: 0, why: 'いません.' },
      ],
    },
    {
      t: 'listen',
      id: 'b22-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'もっと{小|ちい}さいのはありませんか。', ro: 'Motto chiisai no wa arimasen ka.', vi: '(Áo hơi rộng) Có cái nào nhỏ hơn không ạ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'あのしろいシャツをきている{人|ひと}はだれですか。', ro: 'Ano shiroi shatsu o kite iru hito wa dare desu ka.', vi: '(Muốn hỏi tên một người) Người mặc áo sơ mi trắng kia là ai?' },
        { who: 'ラン', voice: 'ja-nu', text: 'これは{母|はは}がつくったおかしです。どうぞ。', ro: 'Kore wa haha ga tsukutta okashi desu. Dōzo.', vi: '(Mời bánh mẹ làm) Đây là bánh mẹ mình làm. Mời bạn.' },
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、{友|とも}だちと{会|あ}うやくそくがあります。', ro: 'Sumimasen, tomodachi to au yakusoku ga arimasu.', vi: '(Từ chối lời rủ) Xin lỗi, mình có hẹn gặp bạn rồi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Áo bạn thử hơi rộng, bạn nói:', options: ['もっと{大|おお}きいのをください。', 'もっと{小|ちい}さいのはありませんか。', '{小|ちい}さいのはいりません。'], correct: 1, why: 'Xin cái nhỏ hơn → もっと{小|ちい}さいの.' },
        { q: 'Mời bạn ăn bánh mẹ làm:', options: ['{母|はは}はおかしをつくりましたか。', '{母|はは}がすきなおかしは{何|なん}ですか。', '{母|はは}がつくったおかしです。どうぞ。'], correct: 2, why: '{母|はは}がつくったおかし.' },
      ],
    },
    {
      t: 'listen',
      id: 'b22-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'すずきさんはどの{人|ひと}ですか。', ro: 'Suzuki-san wa dono hito desu ka.', vi: 'Anh Suzuki là người nào?' },
        { who: 'マイク', voice: 'ja-nam', text: 'あのせが{高|たか}い{人|ひと}です。', ro: 'Ano se ga takai hito desu.', vi: 'Là người cao kia kìa.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'どちらのいろがいいですか。', ro: 'Dochira no iro ga ii desu ka.', vi: 'Quý khách thích màu nào ạ?' },
        { who: 'キム', voice: 'ja-nu', text: 'あおいのをください。', ro: 'Aoi no o kudasai.', vi: 'Cho tôi cái màu xanh.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'これはだれが{書|か}いたレポートですか。', ro: 'Kore wa dare ga kaita repōto desu ka.', vi: 'Báo cáo này ai viết?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ぼくが{書|か}いたのです。', ro: 'Boku ga kaita no desu.', vi: 'Là bài em viết ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'こんばん{時間|じかん}がありますか。', ro: 'Konban jikan ga arimasu ka.', vi: 'Tối nay em có thời gian không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、アルバイトに{行|い}くよていです。', ro: 'Sumimasen, arubaito ni iku yotei desu.', vi: 'Xin lỗi, em định đi làm thêm ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「やまだ{先生|せんせい}はどの{人|ひと}ですか。」', options: ['とてもしんせつでいい{人|ひと}ですよ。', 'あのめがねをかけている{人|ひと}です。', 'はい、あの{人|ひと}はどの{人|ひと}ですか。'], correct: 1, why: 'どの{人|ひと} hỏi nhận ra người, không hỏi tính cách.' },
        { q: '「これはだれがとったしゃしんですか。」', options: ['わたしがとったしゃしんです。', 'わたしをとりました。', 'しゃしんをとってください。'], correct: 0, why: 'だれが → わたしが.' },
        { q: '「どのかばんがいいですか。」', options: ['はい、かばんがいいです。', 'それはくろいかばんでした。', 'そのくろいのがいいです。'], correct: 2, why: 'Chọn một → ～のがいいです.' },
        { q: '「いっしょにひるごはんを{食|た}べませんか。」', options: ['すみません、{食|た}べない{時間|じかん}です。', 'はい、{食|た}べた{時間|じかん}です。', 'すみません、{食|た}べる{時間|じかん}がありません。'], correct: 2, why: 'Từ chối: V る {時間|じかん}がありません.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b22-noi',
  kind: 'speaking',
  title: 'Nói: tả nơi mình sống, tả một người, tả món đồ',
  goal: 'Đọc trôi 12 câu có cụm bổ nghĩa, rồi tự tả khu mình ở, một người trong gia đình và món đồ yêu thích.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: đọc **liền** từ phần tả tới danh từ, nghỉ **sau** danh từ.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": nơi sống, người mình quý.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b22-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 22',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc liền cả phần tả, nghỉ sau danh từ.',
      items: [
        { text: 'どの{人|ひと}ですか。', ipa: 'dono hito desu ka', vi: 'Là người nào?' },
        { text: 'くろいのです。', ipa: 'kuroi no desu', vi: 'Là cái màu đen.' },
        { text: 'きのう{買|か}ったかさです。', ipa: 'kinō katta kasa desu', vi: 'Là cái ô tôi mua hôm qua.' },
        { text: 'せが{高|たか}い{人|ひと}です。', ipa: 'se ga takai hito desu', vi: 'Là người cao.' },
        { text: '{母|はは}がつくったりょうりです。', ipa: 'haha ga tsukutta ryōri desu', vi: 'Là món mẹ tôi nấu.' },
        { text: 'めがねをかけている{人|ひと}です。', ipa: 'megane o kakete iru hito desu', vi: 'Là người đang đeo kính.' },
        { text: 'もっと{小|ちい}さいのはありませんか。', ipa: 'motto chiisai no wa arimasen ka', vi: 'Có cái nào nhỏ hơn không?' },
        { text: '{食|た}べる{時間|じかん}がありません。', ipa: 'taberu jikan ga arimasen', vi: 'Tôi không có thời gian ăn.' },
        { text: 'わたしがすんでいるまちです。', ipa: 'watashi ga sunde iru machi desu', vi: 'Là khu phố tôi đang sống.' },
        { text: '{友|とも}だちと{会|あ}うやくそくがあります。', ipa: 'tomodachi to au yakusoku ga arimasu', vi: 'Tôi có hẹn gặp bạn.' },
        { text: 'これは{日本|にほん}でとったしゃしんです。', ipa: 'kore wa Nihon de totta shashin desu', vi: 'Đây là ảnh chụp ở Nhật.' },
        { text: '{先週|せんしゅう}{見|み}たえいがはおもしろかったです。', ipa: 'senshū mita eiga wa omoshirokatta desu', vi: 'Phim xem tuần trước hay.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**すんでいる / まち**: đọc liền "sundeirumachi", nghỉ sau まち. Nghỉ trước まち nghe thành hai câu.',
        '**おばさん** ↔ **おばあさん**: thiếu một nhịp là gọi cô thành bà.',
        '**{買|か}った** ↔ **{会|あ}った** ↔ **かった**: đọc rõ k, a đầu từ.',
        '**～の は**: no-wa, không dính thành "nồ-a".',
        '**どの** ↔ **その** ↔ **この**: đ, s, k rõ phụ âm đầu.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về nơi sống và người thân',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'どんなまちにすんでいますか。', ro: 'Donna machi ni sunde imasu ka.', vi: 'Bạn sống ở khu phố thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: 'みどりが{多|おお}くて、しずかなまちです。{駅前|えきまえ}によく{行|い}くパンやがあります。', ro: 'Midori ga ōkute, shizukana machi desu. Ekimae ni yoku iku pan\'ya ga arimasu.', vi: 'Khu phố nhiều cây xanh, yên tĩnh ạ. Trước ga có tiệm bánh em hay tới.' },
        { who: 'Giám khảo', role: 'examiner', text: 'かぞくで、いちばんよく{話|はな}す{人|ひと}はだれですか。', ro: 'Kazoku de, ichiban yoku hanasu hito wa dare desu ka.', vi: 'Trong nhà, bạn hay nói chuyện với ai nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: 'あねです。あねはかみが{長|なが}くて、よくわらう{人|ひと}です。', ro: 'Ane desu. Ane wa kami ga nagakute, yoku warau hito desu.', vi: 'Chị gái em ạ. Chị em tóc dài, là người hay cười.' },
        { who: 'Giám khảo', role: 'examiner', text: 'たいせつなものは{何|なん}ですか。', ro: 'Taisetsuna mono wa nan desu ka.', vi: 'Vật quý của bạn là gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'たんじょうびに{父|ちち}がくれたとけいです。', ro: 'Tanjōbi ni chichi ga kureta tokei desu.', vi: 'Là chiếc đồng hồ bố tặng em hôm sinh nhật ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'いいおもいでですね。', ro: 'Ii omoide desu ne.', vi: 'Kỷ niệm đẹp nhỉ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Muốn nói dài mà không rối: đặt câu ngắn trước, rồi gộp. これはとけいです。{父|ちち}がくれました。→ これは**{父|ちち}がくれたとけい**です.',
        'Tả người: **một đặc điểm nhìn thấy** + **một thói quen** (よくわらう{人|ひと}).',
        'Không nhớ tên món đồ thì tả bằng cụm: {水|みず}を{飲|の}む**もの**, {本|ほん}を{読|よ}む**ところ**. Đây là cách nói vòng rất hữu ích.',
        'Đừng ghép quá hai việc trong một phần tả.',
      ],
    },
    {
      t: 'speak',
      id: 'b22-noi-ghi-am',
      part: '1',
      questions: [
        'どんな まちに すんで いますか。',
        'まちで いちばん すきな ところは どこ ですか。',
        'おかあさんは どんな ひと ですか。',
        'たいせつな ものは なん ですか。',
        'いま いちばん ほしい ものは なん ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b22-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 22 — dịch, gộp câu, ghép câu, đọc hiểu',
  goal: 'Tự viết câu có cụm bổ nghĩa ở nhiều vị trí, gộp hai câu ngắn thành một, đọc hiểu bài văn có cụm dài.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: thể thường trước danh từ, が hay は, ～の.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài văn của Lan về khu phố.',
      ],
    },
    {
      t: 'quiz',
      id: 'b22-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: '[thể thường] + N · N が V + N · ～て いる 人 · V る 時間／やくそく · ～の',
      items: [
        { q: 'Đây là khu phố tôi đang sống.', answers: ans('これはわたしがすんでいるまちです。', 'ここはわたしがすんでいるまちです。', 'これはすんでいるまちです。'), hint: 'すみます, まち', why: 'Chủ ngữ của phần tả → が.' },
        { q: 'Đây là cuốn sách tôi mua hôm qua.', answers: ans('これはきのう{買|か}った{本|ほん}です。', 'これはわたしがきのう{買|か}った{本|ほん}です。', 'これはきのうわたしが{買|か}った{本|ほん}です。'), hint: '買います, 本', why: 'Không の giữa động từ và danh từ.' },
        { q: 'Người đeo kính kia là ai?', answers: ans('あのめがねをかけている{人|ひと}はだれですか。', 'めがねをかけているあの{人|ひと}はだれですか。', 'あのめがねをかけている{人|ひと}はどなたですか。', 'あのめがねの{人|ひと}はだれですか。'), hint: 'めがね, かけます', why: 'Đang đeo → かけている.' },
        { q: 'Tôi đã ăn bánh mẹ làm. (bánh ngọt)', answers: ans('{母|はは}がつくったケーキを{食|た}べました。', 'わたしは{母|はは}がつくったケーキを{食|た}べました。'), hint: '母, つくります, ケーキ' },
        { q: 'Phim tôi xem tuần trước rất hay.', answers: ans('{先週|せんしゅう}{見|み}たえいがはとてもおもしろかったです。', 'わたしが{先週|せんしゅう}{見|み}たえいがはとてもおもしろかったです。', '{先週|せんしゅう}わたしが{見|み}たえいがはとてもおもしろかったです。'), hint: '先週, えいが, 見ます', why: '{見|み}ました → {見|み}た.' },
        { q: 'Tôi không có thời gian ăn sáng.', answers: ans('あさごはんを{食|た}べる{時間|じかん}がありません。', 'わたしはあさごはんを{食|た}べる{時間|じかん}がありません。'), hint: 'あさごはん, 時間', why: 'Thể từ điển + {時間|じかん}.' },
        { q: 'Tôi có hẹn gặp bạn.', answers: ans('{友|とも}だちと{会|あ}うやくそくがあります。', '{友|とも}だちに{会|あ}うやくそくがあります。', 'わたしは{友|とも}だちと{会|あ}うやくそくがあります。'), hint: 'やくそく, 会います' },
        { q: 'Có cái nào nhỏ hơn không?', answers: ans('もっと{小|ちい}さいのはありませんか。', 'もっと{小|ちい}さいのがありますか。', 'もう{少|すこ}し{小|ちい}さいのはありませんか。', 'もっと{小|ちい}さいのはありますか。'), hint: '小さい, もっと', why: 'Thay danh từ → の.' },
        { q: 'Tôi thích người nấu ăn giỏi.', answers: ans('りょうりが{上手|じょうず}な{人|ひと}がすきです。', 'わたしはりょうりが{上手|じょうず}な{人|ひと}がすきです。'), hint: 'りょうり, 上手', why: '{上手|じょうず} + な + {人|ひと}.' },
        { q: 'Người không tới là Tanaka. (việc đã qua)', answers: ans('{来|こ}なかった{人|ひと}はたなかさんです。'), hint: '来ます', why: '{来|こ}ない → {来|こ}なかった.' },
        { q: 'Đây là đồng hồ bố tặng tôi.', answers: ans('これは{父|ちち}がくれたとけいです。', 'これは{父|ちち}にもらったとけいです。', 'これは{父|ちち}がわたしにくれたとけいです。'), hint: '父, くれます, とけい' },
        { q: 'Tháng sau tôi định chuyển nhà.', answers: ans('{来月|らいげつ}ひっこすよていです。', 'わたしは{来月|らいげつ}ひっこすよていです。', '{来月|らいげつ}、ひっこすよていです。'), hint: 'ひっこします, よてい', why: 'Thể từ điển + よてい.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b22-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: '{先生|せんせい}が ___ {本|ほん}を{読|よ}みました。', options: ['{書|か}きました', '{書|か}いて', '{書|か}いたの', '{書|か}いた'], correct: 3, why: 'Trước danh từ: thể thường, không の.' },
        { q: 'わたし ___ すきな{花|はな}はさくらです。', options: ['が', 'は', 'を', 'に'], correct: 0, why: 'Chủ ngữ của phần tả → が.' },
        { q: 'サングラスを ___ {人|ひと}がいしゃです。', options: ['かけます', 'かぶっている', 'かけている', 'はいている'], correct: 2, why: 'Kính → かけている.' },
        { q: 'このくつはちょっと{大|おお}きいです。もっと{小|ちい}さい ___ をください。', options: ['が', 'の', 'な', 'ものの'], correct: 1, why: 'Thay くつ → の.' },
        { q: 'バスを ___ {人|ひと}がならんでいます。', options: ['まちます', 'まって', 'まち', 'まっている'], correct: 3, why: 'Đang đợi → まっている{人|ひと}.' },
        { q: '「{先月|せんげつ}けっこんしたあに」 nghĩa là:', options: ['anh trai cưới vào tháng tới', 'tháng trước gặp anh trai', 'anh trai đã cưới tháng trước', 'đám cưới của anh trai'], correct: 2, why: 'Danh từ cuối là あに.' },
        { q: 'とけいが ___。{新|あたら}しいのを{買|か}いたいです。', options: ['ならびました', 'かざりました', 'そだてました', 'こわれました'], correct: 3, why: 'Hỏng → こわれます.' },
        { q: '{本|ほん}を{読|よ}む{時間|じかん}が ___。', options: ['ほしいです', '{読|よ}みたいです', 'よていです', 'すんでいます'], correct: 0, why: 'Muốn có thời gian → がほしい.' },
        { q: '{電車|でんしゃ}でなくしたかさを ___ います。', options: ['{見|み}つけて', 'うって', 'さがして', 'はって'], correct: 2, why: 'Đang tìm → さがしている.' },
        { q: 'お{母|かあ}さんによく ___ {女|おんな}の{子|こ}ですね。', options: ['にる', 'にている', 'にます', 'にたの'], correct: 1, why: 'にています → にている + {人|ひと}.' },
        { q: '{日本語|にほんご}が ___ {人|ひと}は{手|て}をあげてください。', options: ['{分|わ}かりません', '{分|わ}からない', '{分|わ}からなくて', '{分|わ}からないの'], correct: 1, why: 'Thể ない + danh từ.' },
        { q: 'これは{子|こ}ども ___ {読|よ}む{本|ほん}です。', options: ['が', 'は', 'で', 'へ'], correct: 0, why: 'Chủ ngữ của phần tả → が.' },
      ],
    },
    {
      t: 'build',
      id: 'b22-bt-ghep',
      title: 'Ghép câu — cụm bổ nghĩa',
      items: [
        { vi: 'Đây là ảnh em gái tôi chụp.', chips: ['これは', 'いもうとが', 'とった', 'しゃしんです。', 'いもうとは'], answer: ['これは', 'いもうとが', 'とった', 'しゃしんです。'], ro: 'Kore wa imōto ga totta shashin desu.' },
        { vi: 'Người đang đứng trước cửa hàng là cửa hàng trưởng.', chips: ['{店|みせ}の{前|まえ}に', '{立|た}っている', '{人|ひと}が', '{店長|てんちょう}です。', '{立|た}ちます'], answer: ['{店|みせ}の{前|まえ}に', '{立|た}っている', '{人|ひと}が', '{店長|てんちょう}です。'], ro: 'Mise no mae ni tatte iru hito ga tenchō desu.' },
        { vi: 'Tôi đang tìm chìa khoá đánh mất hôm qua.', chips: ['きのう', 'なくした', 'かぎを', 'さがしています。', 'なくなった'], answer: ['きのう', 'なくした', 'かぎを', 'さがしています。'], ro: 'Kinō nakushita kagi o sagashite imasu.' },
        { vi: 'Căn hộ bạn tôi ở có vườn.', chips: ['{友|とも}だちが', 'すんでいる', 'アパートには', 'にわが', 'あります。', 'すみます'], answer: ['{友|とも}だちが', 'すんでいる', 'アパートには', 'にわが', 'あります。'], alt: [['にわが', '{友|とも}だちが', 'すんでいる', 'アパートには', 'あります。']], ro: 'Tomodachi ga sunde iru apāto ni wa niwa ga arimasu.' },
        { vi: 'Thứ Bảy tôi định đi xem kabuki.', chips: ['どようびに', 'かぶきを', '{見|み}る', 'よていです。', '{見|み}た'], answer: ['どようびに', 'かぶきを', '{見|み}る', 'よていです。'], ro: 'Doyōbi ni kabuki o miru yotei desu.' },
        { vi: 'Từ tôi không hiểu thì tôi tra ngay.', chips: ['{分|わ}からない', 'ことばは', 'すぐ', 'しらべます。', '{分|わ}かりません'], answer: ['{分|わ}からない', 'ことばは', 'すぐ', 'しらべます。'], ro: 'Wakaranai kotoba wa sugu shirabemasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — わたしがすんでいるまち (Khu phố tôi đang sống)',
      intro: 'Bài văn của Lan. Có nhiều cụm bổ nghĩa dài. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'わたしがすんでいるまちは、{東京|とうきょう}のこうがいにあります。{新|あたら}しいたてものは{少|すく}ないですが、みどりが{多|おお}くて、しずかなところです。' },
        { label: '2', text: '{駅前|えきまえ}に、おじさんとおばさんが{二人|ふたり}ではたらいている{小|ちい}さいやおやがあります。{安|やす}くておいしいやさいをうっている{店|みせ}です。わたしがかぜをひいたとき、おばさんはあたたかいスープをくれました。' },
        { label: '3', text: 'りょうから{学校|がっこう}へ{行|い}く{道|みち}に、とても{大|おお}きいさくらの{木|き}があります。はるには、しゃしんをとる{人|ひと}がたくさん{来|き}ます。わたしも{国|くに}のかぞくに{見|み}せるしゃしんをとりました。' },
        { label: '4', text: '{来年|らいねん}、わたしはほかのまちへひっこすよていです。でも、このまちで{会|あ}った{人|ひと}や、{毎日|まいにち}あるいた{道|みち}をわすれることはできないとおもいます。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Khu phố tôi đang sống nằm ở ngoại ô Tokyo. Ít toà nhà mới nhưng nhiều cây xanh và yên tĩnh.',
        '**2**: Trước ga có một cửa hàng rau nhỏ do hai bác làm. Đó là cửa hàng bán rau vừa rẻ vừa ngon. Hồi tôi bị cảm, bác gái đã cho tôi món súp nóng.',
        '**3**: Trên con đường từ ký túc xá tới trường có một cây anh đào rất to. Mùa xuân có nhiều người tới chụp ảnh. Tôi cũng chụp ảnh để cho gia đình ở quê nhà xem.',
        '**4**: Sang năm tôi định chuyển tới khu khác. Nhưng tôi nghĩ mình không thể quên những người đã gặp ở đây và con đường ngày nào cũng đi.',
        'Từ mới: **かぜをひいたとき** = khi bị cảm (V + とき, học ở Bài 23).',
      ],
    },
    {
      t: 'mcq',
      id: 'b22-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Khu phố của Lan thế nào?', options: ['Nhiều toà nhà mới', 'Yên tĩnh, nhiều cây', 'Ở trung tâm Tokyo', 'Ồn mà tiện'], correct: 1, why: 'みどりが{多|おお}くて、しずかなところです.' },
        { q: 'Ai làm ở cửa hàng rau?', options: ['Lan', 'Bạn của Lan', 'Hai bác', 'Gia đình Lan'], correct: 2, why: 'おじさんとおばさんが{二人|ふたり}ではたらいている.' },
        { q: 'Bác gái đã cho Lan cái gì?', options: ['Rau rẻ', 'Súp nóng', 'Quả táo', 'Tấm ảnh'], correct: 1, why: 'あたたかいスープをくれました.' },
        { q: 'Lan chụp ảnh cây anh đào để làm gì?', options: ['Đem bán', 'Dán ở lớp', 'Tặng bác gái', 'Cho gia đình xem'], correct: 3, why: '{国|くに}のかぞくに{見|み}せるしゃしん.' },
        { q: 'Sang năm Lan định làm gì?', options: ['Chuyển nhà', 'Về nước', 'Làm ở cửa hàng rau', 'Trồng cây'], correct: 0, why: 'ほかのまちへひっこすよていです.' },
      ],
    },
  ],
};

export const BAI_22: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
