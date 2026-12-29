/**
 * KHOÁ JP · Bài 13 — Muốn: N が ほしいです, V たいです (4 dạng), V／N に 行きます (đi để làm gì),
 * 何か・どこか ↔ 何も・どこへも, ～にします (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 12 (tính từ い chia bốn dạng: たい, ほしい chia y hệt) và Bài 6 (ます, ～ませんか).
 * Ý muốn của người thứ ba (～たがっています) để cấp sau, trong bài chỉ dặn tránh.
 *
 * Chữ viết: chữ Hán N5 có furigana ({入|はい}ります, {出|で}ます, {飲|の}みたいです);
 * từ có chữ ngoài N5 viết kana (ほしい, あそびます, しょうらい).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん, てんいん (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng へ/に (đi tới một nơi) và たくないです/たくありません.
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
      for (const x of [b, b.replace(/くないです/g, 'くありません')]) {
        out.add(x);
        // "N へ 行きます" ≈ "N に 行きます" — chấp nhận cả hai.
        out.add(x.replace(/へ(行|い|来|き|かえ)/g, 'に$1'));
        out.add(x.replace(/へ(?=.*に(行|い)きます)/g, 'に'));
      }
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b13-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 何が ほしいですか・何か 飲みたいです・ゆきを 見に 行きます',
  goal: 'Nói mình muốn có gì, muốn làm gì, không muốn làm gì; nói đi đâu để làm gì khi kể kế hoạch.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 13 — hôm nay học gì',
      items: [
        '**N が ほしいです** = muốn **có** N.',
        '**V~~ます~~ たいです** = muốn **làm** V: {飲|の}み~~ます~~ → {飲|の}み**たい**です.',
        'ほしい và ～たい chia như **tính từ い**: ほし**くない**です, {飲|の}み**たくない**です, {飲|の}み**たかった**です.',
        '**[nơi] へ V~~ます~~ に {行|い}きます** = đi đến nơi nào **để làm** V: {見|み}**に**{行|い}きます.',
        '**{何|なに}か** (cái gì đó) ↔ **{何|なに}も** (không gì cả) · **どこか** (đâu đó) ↔ **どこへも** (không đâu cả).',
      ],
    },
    { t: 'h', text: 'Học xong Bài 13 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Kim hỏi về quà sinh nhật', 'Nói món mình muốn có, nói lý do.', '{何|なに}がほしいですか, ～がほしいです'],
        ['2. Vào quán sau khi đi bộ', 'Nói khát, đói, muốn uống gì, không muốn ăn gì, rồi gọi món.', '{飲|の}みたいです, {食|た}べたくないです, ～にします'],
        ['3. Kế hoạch nghỉ đông', 'Kể đi đâu để làm gì, rủ bạn tới nhà chơi.', '{見|み}に{行|い}きます, あそびに{来|き}ませんか'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: tiếng Việt dùng một chữ "muốn" cho cả hai việc: muốn **một cái máy ảnh** và muốn **uống nước**. Tiếng Nhật tách đôi. Sau "muốn" là **đồ vật** thì dùng **ほしい**, sau "muốn" là **hành động** thì dùng **～たい**. Trước khi nói, hãy tự hỏi: mình muốn có hay muốn làm?',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Quà sinh nhật: {何|なに}がほしいですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sắp đến sinh nhật Lan. Kim dò hỏi Lan thích gì để mua quà.',
    },
    {
      t: 'dialogue',
      title: 'Trong ký túc xá',
      lines: [
        { who: 'キム', role: 'c', text: 'ランさん、もうすぐたんじょうびですね。{何|なに}がほしいですか。', ro: 'Ran-san, mōsugu tanjōbi desu ne. Nani ga hoshii desu ka.', vi: 'Lan ơi, sắp tới sinh nhật bạn rồi nhỉ. Bạn muốn có gì?' },
        { who: 'ラン', role: 'a', text: 'そうですね……。{新|あたら}しいカメラがほしいです。', ro: 'Sō desu ne…… Atarashii kamera ga hoshii desu.', vi: 'Để xem nào… Mình muốn có máy ảnh mới.' },
        { who: 'キム', role: 'c', text: 'カメラですか。ちょっと{高|たか}いですね。', ro: 'Kamera desu ka. Chotto takai desu ne.', vi: 'Máy ảnh à. Hơi đắt nhỉ.' },
        { who: 'ラン', role: 'a', text: 'そうですね。じゃ、ぼうしがほしいです。ふゆはさむいですから。', ro: 'Sō desu ne. Ja, bōshi ga hoshii desu. Fuyu wa samui desu kara.', vi: 'Ừ nhỉ. Vậy mình muốn có mũ. Vì mùa đông lạnh.' },
        { who: 'キム', role: 'c', text: 'どんなぼうしがいいですか。', ro: 'Donna bōshi ga ii desu ka.', vi: 'Bạn thích mũ như thế nào?' },
        { who: 'ラン', role: 'a', text: '{白|しろ}いぼうしがいいです。キムさんは{何|なに}がほしいですか。', ro: 'Shiroi bōshi ga ii desu. Kimu-san wa nani ga hoshii desu ka.', vi: 'Mũ trắng thì thích. Còn Kim, bạn muốn có gì?' },
        { who: 'キム', role: 'c', text: 'わたしはお{金|かね}より{時間|じかん}がほしいです。{毎日|まいにち}アルバイトですから。', ro: 'Watashi wa okane yori jikan ga hoshii desu. Mainichi arubaito desu kara.', vi: 'Mình muốn có thời gian hơn là tiền. Vì ngày nào cũng làm thêm.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**カメラがほしいです**: ほしい là **tính từ い**, giống すき ở Bài 9, nên đi với **が**.',
        '**もうすぐ** = sắp, chẳng bao lâu nữa.',
        '**どんなぼうしがいいですか** hỏi loại nào thì được. いい ở đây là "thích, chọn", nghe nhẹ hơn ほしい.',
        '**お{金|かね}より{時間|じかん}がほしいです**: より của Bài 12, "so với tiền thì muốn có thời gian".',
        'Hỏi thẳng {何|なに}がほしいですか chỉ hợp với **bạn bè, người nhà**. Với thầy cô, người lớn tuổi thì không hỏi vậy.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{何|なに}がほしいですか。', ro: 'Nani ga hoshii desu ka.', vi: 'Bạn muốn có gì?' },
        { en: '{新|あたら}しいカメラがほしいです。', ro: 'Atarashii kamera ga hoshii desu.', vi: 'Tôi muốn có máy ảnh mới.' },
        { en: '{白|しろ}いぼうしがいいです。', ro: 'Shiroi bōshi ga ii desu.', vi: 'Mũ trắng thì thích.' },
        { en: 'お{金|かね}より{時間|じかん}がほしいです。', ro: 'Okane yori jikan ga hoshii desu.', vi: 'Tôi muốn có thời gian hơn là tiền.' },
        { en: 'もうすぐたんじょうびです。', ro: 'Mōsugu tanjōbi desu.', vi: 'Sắp tới sinh nhật rồi.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Vào quán cà phê: {何|なに}か{飲|の}みたいです' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike và Lan đi bộ cả buổi trong công viên. Hai người khát nên rẽ vào quán cà phê.',
    },
    {
      t: 'dialogue',
      title: 'Trước quán và trong quán',
      lines: [
        { who: 'マイク', role: 'b', text: 'のどがかわきましたね。{何|なに}か{飲|の}みたいです。', ro: 'Nodo ga kawakimashita ne. Nanika nomitai desu.', vi: 'Khát nhỉ. Mình muốn uống gì đó.' },
        { who: 'ラン', role: 'a', text: 'わたしもです。あのきっさてんに{入|はい}りませんか。', ro: 'Watashi mo desu. Ano kissaten ni hairimasen ka.', vi: 'Mình cũng vậy. Vào quán cà phê kia không?' },
        { who: 'マイク', role: 'b', text: 'いいですね。そうしましょう。', ro: 'Ii desu ne. Sō shimashō.', vi: 'Hay đấy. Vậy đi.' },
        { who: 'てんいん', role: 'b', text: 'いらっしゃいませ。ごちゅうもんは？', ro: 'Irasshaimase. Gochūmon wa?', vi: 'Kính chào quý khách. Mình dùng gì ạ?' },
        { who: 'マイク', role: 'b', text: 'ぼくはコーヒーとケーキにします。ランさんは？', ro: 'Boku wa kōhī to kēki ni shimasu. Ran-san wa?', vi: 'Mình lấy cà phê và bánh ngọt. Còn Lan?' },
        { who: 'ラン', role: 'a', text: 'つめたいこうちゃが{飲|の}みたいです。ケーキは{食|た}べたくないです。おなかがいっぱいですから。', ro: 'Tsumetai kōcha ga nomitai desu. Kēki wa tabetakunai desu. Onaka ga ippai desu kara.', vi: 'Mình muốn uống hồng trà lạnh. Bánh thì không muốn ăn. Vì mình no rồi.' },
        { who: 'マイク', role: 'b', text: 'じゃ、コーヒーとこうちゃとケーキを{一|ひと}つください。', ro: 'Ja, kōhī to kōcha to kēki o hitotsu kudasai.', vi: 'Vậy cho tôi cà phê, hồng trà và một bánh ngọt.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{飲|の}みたいです**: bỏ ます của {飲|の}みます, thêm たい.',
        '**{何|なに}か** = "cái gì đó", chưa biết cụ thể. Sau {何|なに}か thường không cần を.',
        '**きっさてんに{入|はい}ります**: vào **trong** một nơi thì dùng **に**.',
        '**～にします** = "chọn, lấy". Câu gọi món hay nghe nhất: コーヒー**に**します.',
        '**{食|た}べたくないです** = không muốn ăn. **ケーキは**: は nêu riêng "bánh thì", hợp với câu phủ định.',
        '**そうしましょう** = "làm vậy đi", đồng ý với một đề nghị.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'のどがかわきました。', ro: 'Nodo ga kawakimashita.', vi: 'Tôi khát.' },
        { en: '{何|なに}か{飲|の}みたいです。', ro: 'Nanika nomitai desu.', vi: 'Tôi muốn uống gì đó.' },
        { en: 'あのきっさてんに{入|はい}りませんか。', ro: 'Ano kissaten ni hairimasen ka.', vi: 'Vào quán cà phê kia không?' },
        { en: 'わたしはコーヒーにします。', ro: 'Watashi wa kōhī ni shimasu.', vi: 'Tôi lấy cà phê.' },
        { en: 'ケーキは{食|た}べたくないです。', ro: 'Kēki wa tabetakunai desu.', vi: 'Bánh ngọt thì tôi không muốn ăn.' },
        { en: 'おなかがいっぱいです。', ro: 'Onaka ga ippai desu.', vi: 'Tôi no rồi.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Kế hoạch nghỉ đông: ゆきを{見|み}に{行|い}きます' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trước kỳ nghỉ đông, cô Yamada hỏi học viên có kế hoạch gì. Mike không về nước được, và Tanaka có một lời mời.',
    },
    {
      t: 'dialogue',
      title: 'Cuối giờ học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ふゆ{休|やす}みにどこかへ{行|い}きますか。', ro: 'Fuyuyasumi ni dokoka e ikimasu ka.', vi: 'Nghỉ đông các em có đi đâu không?' },
        { who: 'ラン', role: 'a', text: 'はい。キムさんとほっかいどうへゆきを{見|み}に{行|い}きます。', ro: 'Hai. Kimu-san to Hokkaidō e yuki o mi ni ikimasu.', vi: 'Dạ có. Em với Kim đi Hokkaido ngắm tuyết.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。スキーもしますか。', ro: 'Ii desu ne. Sukī mo shimasu ka.', vi: 'Thích nhỉ. Có trượt tuyết không?' },
        { who: 'ラン', role: 'a', text: 'はい、したいです。でも、{少|すこ}しこわいです。', ro: 'Hai, shitai desu. Demo, sukoshi kowai desu.', vi: 'Dạ em muốn ạ. Nhưng hơi sợ.' },
        { who: 'マイク', role: 'b', text: 'ぼくは{国|くに}へかえりたいですが、ひこうきが{高|たか}いです。どこへも{行|い}きません。', ro: 'Boku wa kuni e kaeritai desu ga, hikōki ga takai desu. Doko e mo ikimasen.', vi: 'Em muốn về nước nhưng vé máy bay đắt. Em không đi đâu cả.' },
        { who: 'たなか', role: 'b', text: 'じゃ、おしょうがつにうちへあそびに{来|き}ませんか。', ro: 'Ja, oshōgatsu ni uchi e asobi ni kimasen ka.', vi: 'Vậy Tết bạn tới nhà mình chơi không?' },
        { who: 'マイク', role: 'b', text: 'えっ、いいですか。ぜひ{行|い}きたいです。', ro: 'E, ii desu ka. Zehi ikitai desu.', vi: 'Ơ, được à? Mình rất muốn tới.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どこかへ{行|い}きますか** = "có đi **đâu đó** không". Đây là câu hỏi có/không nên đáp **はい** hoặc **いいえ**. Khác どこへ{行|い}きますか (đi đâu).',
        '**ゆきを{見|み}に{行|い}きます**: {見|み}~~ます~~ + **に** + {行|い}きます = đi **để** ngắm.',
        '**うちへあそびに{来|き}ませんか** = tới nhà mình chơi không. Người Nhật rủ bạn tới nhà gần như luôn nói câu này.',
        '**どこへも{行|い}きません** = không đi đâu cả. も đứng sau へ, động từ phủ định.',
        '**{国|くに}へかえりたいですが、…**: muốn nhưng không được. ～たいですが là cách nói tiếc rất tự nhiên.',
        '**こわい** = sợ, đáng sợ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'どこかへ{行|い}きますか。', ro: 'Dokoka e ikimasu ka.', vi: 'Bạn có đi đâu không?' },
        { en: 'ほっかいどうへゆきを{見|み}に{行|い}きます。', ro: 'Hokkaidō e yuki o mi ni ikimasu.', vi: 'Tôi đi Hokkaido ngắm tuyết.' },
        { en: '{国|くに}へかえりたいです。', ro: 'Kuni e kaeritai desu.', vi: 'Tôi muốn về nước.' },
        { en: 'どこへも{行|い}きません。', ro: 'Doko e mo ikimasen.', vi: 'Tôi không đi đâu cả.' },
        { en: 'うちへあそびに{来|き}ませんか。', ro: 'Uchi e asobi ni kimasen ka.', vi: 'Bạn tới nhà tôi chơi không?' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Dùng ほしい cho hành động: ~~飲むほしいです~~, ~~{飲|の}みますがほしいです~~ → **{飲|の}みたいです**.',
        'Giữ ます trước たい: ~~{飲|の}みますたいです~~ → **{飲|の}みたいです**.',
        'Phủ định sai: ~~{食|た}べたいじゃありません~~ → **{食|た}べたくないです**.',
        'Quên に chỉ mục đích: ~~ゆきを{見|み}{行|い}きます~~, hoặc dùng で: ~~{見|み}で{行|い}きます~~ → **{見|み}に{行|い}きます**.',
        'Đáp どこかへ{行|い}きますか bằng tên nơi mà thiếu はい: nên nói **はい、ほっかいどうへ{行|い}きます**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b13-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: thứ muốn có, việc muốn làm, đi để làm gì, đói khát và gọi món, 何か・どこか',
  goal: 'Nhớ 50 từ: đồ dùng hay muốn mua, động từ ghép được với たい và に行きます, từ nói đói khát, câu gọi món, và các cặp 何か ↔ 何も.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **thứ muốn có**, **việc muốn làm**, **đi để làm gì**, **đói khát – gọi món**, **đâu đó – tương lai**.',
        'Với mỗi động từ mới, hãy đọc luôn cả hai dạng: およぎます → およぎ**たい** → およぎ**に{行|い}きます**.',
        'Từ bài này, **{入|はい}ります** (vào) và **{出|で}ます** (ra) viết bằng chữ Hán.',
      ],
    },
    { t: 'h', text: '1. Thứ muốn có' },
    {
      t: 'vocab',
      items: [
        { w: 'ほしい', pos: 'tính từ い', ipa: 'hoshii', vi: 'muốn có', ex: '{新|あたら}しいくつがほしいです。', exRo: 'Atarashii kutsu ga hoshii desu.', exVi: 'Tôi muốn có giày mới.', more: 'Đi với **が**. Phủ định: ほしくないです.' },
        { w: 'もの', pos: 'danh từ', ipa: 'mono', vi: 'đồ, vật', ex: 'あまいものが{食|た}べたいです。', exRo: 'Amai mono ga tabetai desu.', exVi: 'Tôi muốn ăn đồ ngọt.', more: 'Có mặt trong {食|た}べ**もの**, {飲|の}み**もの**, {買|か}い**もの**. Chữ Hán 物 (VẬT).' },
        { w: 'カメラ', pos: 'danh từ', ipa: 'kamera', vi: 'máy ảnh', ex: 'かるいカメラがほしいです。', exRo: 'Karui kamera ga hoshii desu.', exVi: 'Tôi muốn có máy ảnh nhẹ.', more: 'Tiếng Anh *camera*. Đếm bằng だい.' },
        { w: 'ふく', pos: 'danh từ', ipa: 'fuku', vi: 'quần áo', ex: 'デパートでふくを{買|か}いました。', exRo: 'Depāto de fuku o kaimashita.', exVi: 'Tôi đã mua quần áo ở trung tâm thương mại.', more: 'Chữ Hán 服 (PHỤC).' },
        { w: 'ぼうし', pos: 'danh từ', ipa: 'bōshi', vi: 'mũ', ex: '{白|しろ}いぼうしをもらいました。', exRo: 'Shiroi bōshi o moraimashita.', exVi: 'Tôi được tặng mũ trắng.', more: 'Chữ Hán 帽子 (MẠO TỬ). ぼう có âm dài.' },
        { w: 'コート', pos: 'danh từ', ipa: 'kōto', vi: 'áo khoác dài', ex: 'あたたかいコートがほしいです。', exRo: 'Atatakai kōto ga hoshii desu.', exVi: 'Tôi muốn có áo khoác ấm.', more: 'Tiếng Anh *coat*. Đếm: いっちゃく hoặc いちまい.' },
        { w: 'スカート', pos: 'danh từ', ipa: 'sukāto', vi: 'váy', ex: 'あかいスカートは{高|たか}かったです。', exRo: 'Akai sukāto wa takakatta desu.', exVi: 'Chiếc váy đỏ đắt.', more: 'Tiếng Anh *skirt*.' },
        { w: 'ズボン', pos: 'danh từ', ipa: 'zubon', vi: 'quần dài', ex: 'このズボンは{少|すこ}し{長|なが}いです。', exRo: 'Kono zubon wa sukoshi nagai desu.', exVi: 'Cái quần này hơi dài.', more: 'Gốc tiếng Pháp. Cũng nghe パンツ.' },
        { w: 'ゆびわ', pos: 'danh từ', ipa: 'yubiwa', vi: 'nhẫn', ex: 'あねはゆびわをもらいました。', exRo: 'Ane wa yubiwa o moraimashita.', exVi: 'Chị tôi được tặng nhẫn.', more: 'ゆび (ngón tay) + わ (vòng).' },
        { w: 'きもの', pos: 'danh từ', ipa: 'kimono', vi: 'kimono', ex: 'おまつりできものの{人|ひと}を{見|み}ました。', exRo: 'Omatsuri de kimono no hito o mimashita.', exVi: 'Tôi thấy người mặc kimono ở lễ hội.', more: 'Chữ Hán 着物.' },
        { w: 'おもちゃ', pos: 'danh từ', ipa: 'omocha', vi: 'đồ chơi', ex: '{子|こ}どもにおもちゃを{買|か}いました。', exRo: 'Kodomo ni omocha o kaimashita.', exVi: 'Tôi đã mua đồ chơi cho con.', more: 'ちゃ ở đây không phải trà.' },
      ],
    },
    { t: 'h', text: '2. Việc muốn làm' },
    {
      t: 'vocab',
      items: [
        { w: '{入|はい}ります', pos: 'động từ nhóm I', ipa: 'hairimasu', vi: 'vào', ex: 'きっさてんに{入|はい}りました。', exRo: 'Kissaten ni hairimashita.', exVi: 'Tôi đã vào quán cà phê.', more: 'Đi với **に**. ⚠️ おふろに{入|はい}ります = tắm bồn.' },
        { w: '{出|で}ます', pos: 'động từ nhóm II', ipa: 'demasu', vi: 'ra khỏi', ex: '{8時|はちじ}にうちを{出|で}ます。', exRo: 'Hachiji ni uchi o demasu.', exVi: 'Tôi ra khỏi nhà lúc 8 giờ.', more: 'Đi với **を** (nơi rời khỏi). Khác {出|だ}します (nộp, gửi).' },
        { w: 'あそびます', pos: 'động từ nhóm I', ipa: 'asobimasu', vi: 'chơi', ex: 'どようびに{友|とも}だちとあそびました。', exRo: 'Doyōbi ni tomodachi to asobimashita.', exVi: 'Thứ Bảy tôi đi chơi với bạn.', more: 'Chơi thể thao, nhạc cụ thì dùng します, ひきます.' },
        { w: 'およぎます', pos: 'động từ nhóm I', ipa: 'oyogimasu', vi: 'bơi', ex: 'うみでおよぎたいです。', exRo: 'Umi de oyogitai desu.', exVi: 'Tôi muốn bơi ở biển.', more: 'Nơi bơi: で. Chữ Hán 泳 (VỊNH).' },
        { w: 'のぼります', pos: 'động từ nhóm I', ipa: 'noborimasu', vi: 'leo, trèo', ex: '{来年|らいねん}ふじ{山|さん}にのぼりたいです。', exRo: 'Rainen Fujisan ni noboritai desu.', exVi: 'Năm sau tôi muốn leo núi Phú Sĩ.', more: '{山|やま}**に**のぼります.' },
        { w: 'すみます', pos: 'động từ nhóm I', ipa: 'sumimasu', vi: 'sống, cư trú', ex: 'ちかくにすみたいです。', exRo: 'Chikaku ni sumitai desu.', exVi: 'Tôi muốn sống ở gần đây.', more: 'Đi với **に**. "Đang sống ở…" học ở Bài 14.' },
        { w: 'つかいます', pos: 'động từ nhóm I', ipa: 'tsukaimasu', vi: 'dùng, sử dụng', ex: 'このパソコンをつかいたいです。', exRo: 'Kono pasokon o tsukaitai desu.', exVi: 'Tôi muốn dùng máy tính này.', more: 'Chữ Hán 使 (SỬ).' },
        { w: 'かえします', pos: 'động từ nhóm I', ipa: 'kaeshimasu', vi: 'trả lại', ex: 'としょかんへ{本|ほん}をかえしに{行|い}きます。', exRo: 'Toshokan e hon o kaeshi ni ikimasu.', exVi: 'Tôi đi thư viện trả sách.', more: '⚠️ Khác かえります (về). Ngược với かります.' },
        { w: 'むかえます', pos: 'động từ nhóm II', ipa: 'mukaemasu', vi: 'đón', ex: 'えきへ{友|とも}だちをむかえに{行|い}きます。', exRo: 'Eki e tomodachi o mukae ni ikimasu.', exVi: 'Tôi ra ga đón bạn.', more: 'Hầu như luôn gặp dưới dạng むかえに{行|い}きます.' },
        { w: 'けっこんします', pos: 'động từ nhóm III', ipa: 'kekkonshimasu', vi: 'kết hôn', ex: 'あねは{来年|らいねん}けっこんします。', exRo: 'Ane wa rainen kekkonshimasu.', exVi: 'Chị tôi năm sau kết hôn.', more: 'Với ai: **と**. Chữ Hán 結婚 (KẾT HÔN).' },
        { w: 'なります', pos: 'động từ nhóm I', ipa: 'narimasu', vi: 'trở thành', ex: 'いしゃになりたいです。', exRo: 'Isha ni naritai desu.', exVi: 'Tôi muốn trở thành bác sĩ.', more: 'Đi với **に**: Nになります.' },
      ],
    },
    { t: 'h', text: '3. Đi để làm gì' },
    {
      t: 'vocab',
      items: [
        { w: 'しょくじ', pos: 'danh từ', ipa: 'shokuji', vi: 'bữa ăn, việc ăn uống', ex: 'レストランへしょくじに{行|い}きます。', exRo: 'Resutoran e shokuji ni ikimasu.', exVi: 'Tôi đi nhà hàng dùng bữa.', more: 'Trang trọng hơn ごはん. Chữ Hán 食事 (THỰC SỰ).' },
        { w: 'スキー', pos: 'danh từ', ipa: 'sukī', vi: 'trượt tuyết', ex: 'ふゆはスキーに{行|い}きます。', exRo: 'Fuyu wa sukī ni ikimasu.', exVi: 'Mùa đông tôi đi trượt tuyết.', more: 'Tiếng Anh *ski*. Động từ: スキーをします.' },
        { w: 'つり', pos: 'danh từ', ipa: 'tsuri', vi: 'câu cá', ex: '{父|ちち}とつりに{行|い}きました。', exRo: 'Chichi to tsuri ni ikimashita.', exVi: 'Tôi đã đi câu với bố.', more: 'Động từ: つりをします.' },
        { w: 'プール', pos: 'danh từ', ipa: 'pūru', vi: 'bể bơi', ex: 'プールへおよぎに{行|い}きます。', exRo: 'Pūru e oyogi ni ikimasu.', exVi: 'Tôi đi bể bơi để bơi.', more: 'Tiếng Anh *pool*.' },
        { w: 'びじゅつかん', pos: 'danh từ', ipa: 'bijutsukan', vi: 'bảo tàng mỹ thuật', ex: 'びじゅつかんへえを{見|み}に{行|い}きます。', exRo: 'Bijutsukan e e o mi ni ikimasu.', exVi: 'Tôi đi bảo tàng mỹ thuật xem tranh.', more: 'Chữ Hán 美術館 (MỸ THUẬT QUÁN).' },
        { w: 'どうぶつえん', pos: 'danh từ', ipa: 'dōbutsuen', vi: 'sở thú', ex: 'どうぶつえんへ{行|い}きたいです。', exRo: 'Dōbutsuen e ikitai desu.', exVi: 'Tôi muốn đi sở thú.', more: 'どうぶつ (động vật) + えん (vườn).' },
        { w: 'ふゆ{休|やす}み', pos: 'danh từ', ipa: 'fuyuyasumi', vi: 'kỳ nghỉ đông', ex: 'ふゆ{休|やす}みは{二週間|にしゅうかん}です。', exRo: 'Fuyuyasumi wa nishūkan desu.', exVi: 'Kỳ nghỉ đông dài hai tuần.', more: 'Cùng nhóm: なつ{休|やす}み, はる{休|やす}み.' },
        { w: 'おしょうがつ', pos: 'danh từ', ipa: 'oshōgatsu', vi: 'năm mới, Tết (dương lịch)', ex: 'おしょうがつに{国|くに}へかえります。', exRo: 'Oshōgatsu ni kuni e kaerimasu.', exVi: 'Tết tôi về nước.', more: 'Người Nhật ăn Tết **dương lịch**.' },
        { w: 'もうすぐ', pos: 'phó từ', ipa: 'mōsugu', vi: 'sắp, chẳng bao lâu nữa', ex: 'もうすぐふゆ{休|やす}みです。', exRo: 'Mōsugu fuyuyasumi desu.', exVi: 'Sắp tới kỳ nghỉ đông rồi.', more: 'Khác もう (đã) + ました.' },
      ],
    },
    { t: 'h', text: '4. Đói khát và gọi món' },
    {
      t: 'vocab',
      items: [
        { w: 'のどがかわきました', pos: 'câu nói', ipa: 'nodo ga kawakimashita', vi: 'khát nước', ex: 'のどがかわきました。{水|みず}をください。', exRo: 'Nodo ga kawakimashita. Mizu o kudasai.', exVi: 'Tôi khát. Cho tôi nước.', more: 'のど = cổ họng. Dùng dạng **ました** để nói đang khát.' },
        { w: 'おなかがすきました', pos: 'câu nói', ipa: 'onaka ga sukimashita', vi: 'đói bụng', ex: 'おなかがすきました。{何|なに}か{食|た}べましょう。', exRo: 'Onaka ga sukimashita. Nanika tabemashō.', exVi: 'Đói rồi. Ăn gì đó đi.', more: 'おなか = bụng. Bạn bè nói gọn: おなかすいた.' },
        { w: 'おなかがいっぱいです', pos: 'câu nói', ipa: 'onaka ga ippai desu', vi: 'no rồi', ex: 'もうおなかがいっぱいです。', exRo: 'Mō onaka ga ippai desu.', exVi: 'Tôi no lắm rồi.', more: 'いっぱい = đầy. Viết giống {一|いっ}ぱい (một cốc) nhưng nghĩa khác.' },
        { w: 'ねむい', pos: 'tính từ い', ipa: 'nemui', vi: 'buồn ngủ', ex: 'ゆうべ{三時間|さんじかん}だけねましたから、ねむいです。', exRo: 'Yūbe sanjikan dake nemashita kara, nemui desu.', exVi: 'Đêm qua chỉ ngủ ba tiếng nên tôi buồn ngủ.', more: 'Muốn ngủ: ねたいです.' },
        { w: 'こわい', pos: 'tính từ い', ipa: 'kowai', vi: 'sợ, đáng sợ', ex: 'このえいがはこわかったです。', exRo: 'Kono eiga wa kowakatta desu.', exVi: 'Phim này đáng sợ.', more: '⚠️ Khác **かわいい**.' },
        { w: 'メニュー', pos: 'danh từ', ipa: 'menyū', vi: 'thực đơn', ex: 'すみません、メニューをください。', exRo: 'Sumimasen, menyū o kudasai.', exVi: 'Xin lỗi, cho tôi thực đơn.', more: 'Tiếng Anh *menu*. Âm dài ở cuối: menyū.' },
        { w: 'ていしょく', pos: 'danh từ', ipa: 'teishoku', vi: 'suất cơm (đủ món)', ex: '{魚|さかな}のていしょくをください。', exRo: 'Sakana no teishoku o kudasai.', exVi: 'Cho tôi suất cơm cá.', more: 'Gồm món chính, cơm, canh. Chữ Hán 定食.' },
        { w: 'ごちゅうもんは？', pos: 'câu nói (nhân viên)', ipa: 'go-chūmon wa?', vi: 'mình dùng gì ạ?', ex: 'いらっしゃいませ。ごちゅうもんは？', exRo: 'Irasshaimase. Gochūmon wa?', exVi: 'Kính chào quý khách. Mình dùng gì ạ?', more: 'ちゅうもん = gọi món, đặt hàng.' },
        { w: '～にします', pos: 'cụm từ', ipa: '～ ni shimasu', vi: 'chọn, lấy …', ex: 'わたしはカレーにします。', exRo: 'Watashi wa karē ni shimasu.', exVi: 'Tôi lấy cà ri.', more: 'Hỏi: {何|なに}にしますか (bạn lấy món gì?).' },
      ],
    },
    { t: 'h', text: '5. Đâu đó, cái gì đó, và tương lai' },
    {
      t: 'vocab',
      items: [
        { w: '{何|なに}か', pos: 'đại từ', ipa: 'nanika', vi: 'cái gì đó', ex: '{何|なに}か{食|た}べたいです。', exRo: 'Nanika tabetai desu.', exVi: 'Tôi muốn ăn gì đó.', more: 'Thường bỏ を. Phủ định: {何|なに}も～ません (không gì cả).' },
        { w: 'どこか', pos: 'đại từ', ipa: 'dokoka', vi: 'đâu đó', ex: 'どこかで{休|やす}みましょう。', exRo: 'Dokoka de yasumimashō.', exVi: 'Mình nghỉ ở đâu đó đi.', more: 'どこか**へ**{行|い}きたいです.' },
        { w: 'だれか', pos: 'đại từ', ipa: 'dareka', vi: 'ai đó', ex: 'だれか{来|き}ましたよ。', exRo: 'Dareka kimashita yo.', exVi: 'Có ai đó tới kìa.', more: 'Phủ định: だれも～ません (không ai cả).' },
        { w: 'どこへも', pos: 'cụm từ', ipa: 'doko e mo', vi: 'không đâu cả (+ phủ định)', ex: 'きのうはどこへも{行|い}きませんでした。', exRo: 'Kinō wa doko e mo ikimasen deshita.', exVi: 'Hôm qua tôi không đi đâu cả.', more: 'Trong lời nói cũng nghe どこも.' },
        { w: 'しょうらい', pos: 'danh từ (thời gian)', ipa: 'shōrai', vi: 'tương lai, sau này', ex: 'しょうらい、{日本|にほん}ではたらきたいです。', exRo: 'Shōrai, Nihon de hatarakitai desu.', exVi: 'Sau này tôi muốn làm việc ở Nhật.', more: 'Chữ Hán 将来 (TƯƠNG LAI).' },
        { w: 'ゆめ', pos: 'danh từ', ipa: 'yume', vi: 'ước mơ; giấc mơ', ex: 'わたしのゆめはいしゃです。', exRo: 'Watashi no yume wa isha desu.', exVi: 'Ước mơ của tôi là làm bác sĩ.', more: 'Chữ Hán 夢 (MỘNG).' },
        { w: 'つうやく', pos: 'danh từ', ipa: 'tsūyaku', vi: 'phiên dịch', ex: 'つうやくになりたいです。', exRo: 'Tsūyaku ni naritai desu.', exVi: 'Tôi muốn trở thành phiên dịch.', more: 'Dịch **nói**. Chữ Hán 通訳.' },
        { w: 'ほんとうに', pos: 'phó từ', ipa: 'hontō ni', vi: 'thật sự', ex: 'ほんとうにたのしかったです。', exRo: 'Hontō ni tanoshikatta desu.', exVi: 'Thật sự rất vui.', more: 'ほんとうですか = thật à?' },
        { w: 'そうしましょう', pos: 'câu nói', ipa: 'sō shimashō', vi: 'vậy đi, làm vậy đi', ex: 'いいですね。そうしましょう。', exRo: 'Ii desu ne. Sō shimashō.', exVi: 'Hay đấy. Vậy đi.', more: 'Đồng ý với đề nghị của người khác.' },
        { w: 'いかがですか', pos: 'câu nói', ipa: 'ikaga desu ka', vi: 'anh chị dùng … không ạ?', ex: 'コーヒーはいかがですか。', exRo: 'Kōhī wa ikaga desu ka.', exVi: 'Mời anh chị dùng cà phê ạ.', more: 'Lịch sự của どうですか. Dùng khi mời.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**かえします** (trả lại) ↔ **かえります** (về) ↔ **かいます** (mua).',
        '**{入|はい}ります** (vào, はいります) ↔ **{入口|いりぐち}** (lối vào, いりぐち): cùng chữ, khác cách đọc.',
        '**{出|で}ます** (で, tự mình ra) ↔ **{出|だ}します** (だ, đem cái gì ra, nộp, gửi).',
        '**こわい** (đáng sợ) ↔ **かわいい** (dễ thương): khen em bé mà nói nhầm thì gay.',
        '**のど** (cổ họng) ↔ **など** (vân vân) · **ゆめ** (mơ) ↔ **ゆき** (tuyết).',
      ],
    },
    {
      t: 'mcq',
      id: 'b13-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Đi bộ dưới nắng một tiếng, bạn nói:', options: ['おなかがいっぱいです。', 'のどがかわきました。', 'もうすぐです。', 'そうしましょう。'], correct: 1, why: 'Khát nước → のどがかわきました. おなかがいっぱいです là no rồi.' },
        { q: '**{本|ほん}をかえします** nghĩa là:', options: ['mua sách', 'mượn sách', 'trả sách', 'mang sách về nhà'], correct: 2, why: 'かえします = trả lại. Mua là {買|か}います, mượn là かります.' },
        { q: 'Nơi để bơi:', options: ['プール', 'びじゅつかん', 'メニュー', 'スカート'], correct: 0, why: 'プール = bể bơi. びじゅつかん là bảo tàng mỹ thuật.' },
        { q: '**{8時|はちじ}にうちを{出|で}ます** nghĩa là:', options: ['ra khỏi nhà lúc 8 giờ', 'vào nhà lúc 8 giờ', 'gửi đồ lúc 8 giờ', 'về nhà lúc 8 giờ'], correct: 0, why: '{出|で}ます (でます) = ra khỏi. Gửi là {出|だ}します.' },
        { q: 'Bạn bè hỏi muốn làm nghề gì, bạn nói "Tôi muốn **trở thành** bác sĩ":', options: ['いしゃがほしいです。', 'いしゃに{行|い}きたいです。', 'いしゃに{会|あ}いたいです。', 'いしゃになりたいです。'], correct: 3, why: 'Trở thành → になります → になりたいです. いしゃがほしい là "muốn có một bác sĩ".' },
        { q: '**{何|なに}か{食|た}べましょう** nghĩa là:', options: ['Ăn gì vậy?', 'Không ăn gì cả', 'Ăn gì đó đi', 'Ăn hết đi'], correct: 2, why: '{何|なに}か = cái gì đó. Không gì cả là {何|なに}も + phủ định.' },
        { q: 'Nhân viên hỏi 「ごちゅうもんは？」. Bạn đáp:', options: ['カレーになります。', 'カレーにします。', 'カレーに{行|い}きます。', 'カレーに{入|はい}ります。'], correct: 1, why: 'Chọn món → ～にします.' },
        { q: 'Mời khách uống trà cho lịch sự:', options: ['おちゃがほしいですか。', 'おちゃになりますか。', 'おちゃはだれかですか。', 'おちゃはいかがですか。'], correct: 3, why: 'いかがですか là lời mời lịch sự. Hỏi khách ほしいですか nghe thẳng quá.' },
        { q: '**もうすぐふゆ{休|やす}みです**: kỳ nghỉ đông', options: ['sắp đến', 'đã hết', 'rất ngắn', 'vừa bắt đầu tuần trước'], correct: 0, why: 'もうすぐ = sắp.' },
        { q: 'Phim ma làm bạn:', options: ['かわいいです。', 'こわいです。', 'ねむくないです。', 'ほしいです。'], correct: 1, why: 'Sợ → こわい. かわいい là dễ thương.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b13-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜がほしい, 〜たい, 〜たくない, 〜に行きます (đi để làm gì), 何か・どこか',
  goal: 'Phân biệt muốn có và muốn làm, chia たい đủ bốn dạng, chọn が hay を, và nói mục đích của việc đi, đến, về.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① N が ほしいです ② V たいです ③ chia たい ④ が hay を trước たい, và khi nào không nên hỏi たいですか ⑤ V に {行|い}きます ⑥ N に {行|い}きます ⑦ {何|なに}か・どこか ↔ {何|なに}も・どこへも.',
        '**Một kỹ thuật cho cả bài**: bỏ **ます** của động từ, lấy phần còn lại ({飲|の}み, {食|た}べ, {見|み}, し). Gắn **たい** ra "muốn", gắn **に{行|い}きます** ra "đi để".',
        '**ほしい** và **たい** đều chia như tính từ い của Bài 8 và Bài 12.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N が ほしいです — Muốn có N' },
    {
      t: 'p',
      text: '**ほしい** là tính từ い, nghĩa đen gần với "đáng muốn". Vì là tính từ nên thứ mình muốn đi với **が**, không đi với を. Dùng cho đồ vật, và cả thời gian, tiền, bạn bè.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が ほしいです',
          vi: 'Tôi muốn có N',
          examples: [
            { en: '{新|あたら}しいパソコンがほしいです。', ro: 'Atarashii pasokon ga hoshii desu.', vi: 'Tôi muốn có máy tính mới.' },
            { en: '{日本人|にほんじん}の{友|とも}だちがほしいです。', ro: 'Nihonjin no tomodachi ga hoshii desu.', vi: 'Tôi muốn có bạn người Nhật.' },
            { en: 'もっと{時間|じかん}がほしいです。', ro: 'Motto jikan ga hoshii desu.', vi: 'Tôi muốn có thêm thời gian.' },
          ],
        },
        {
          formula: 'N は ほしくないです',
          vi: 'Tôi không muốn có N',
          examples: [
            { en: 'カメラはほしくないです。スマホがありますから。', ro: 'Kamera wa hoshikunai desu. Sumaho ga arimasu kara.', vi: 'Tôi không muốn máy ảnh. Vì có điện thoại rồi.' },
          ],
        },
        {
          formula: 'N が ほしかったです',
          vi: '(Lúc đó) tôi đã muốn có N',
          examples: [
            { en: '{子|こ}どものとき、いぬがほしかったです。', ro: 'Kodomo no toki, inu ga hoshikatta desu.', vi: 'Hồi nhỏ tôi muốn có một con chó.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: '{今|いま}、{何|なに}がいちばんほしいですか。', ro: 'Ima, nani ga ichiban hoshii desu ka.', vi: 'Bây giờ bạn muốn có gì nhất?' },
        { who: 'マイク', role: 'b', text: 'じてんしゃがほしいです。えきがとおいですから。', ro: 'Jitensha ga hoshii desu. Eki ga tōi desu kara.', vi: 'Mình muốn có xe đạp. Vì ga ở xa.' },
        { who: 'たなか', role: 'b', text: '{車|くるま}はほしくないですか。', ro: 'Kuruma wa hoshikunai desu ka.', vi: 'Bạn không muốn ô tô à?' },
        { who: 'マイク', role: 'b', text: 'ええ、ほしくないです。{高|たか}いですから。', ro: 'Ē, hoshikunai desu. Takai desu kara.', vi: 'Ừ, không. Vì đắt.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**{子|こ}どものとき** = hồi còn nhỏ. とき (khi) học kỹ ở Bài 23, giờ nhớ cả cụm.',
        '**ほしい** là "muốn **có**", không phải "xin". Xin ở cửa hàng thì vẫn nói **ください**: コーヒーをください.',
        'Kim hỏi 「{車|くるま}はほしくないですか」, Mike đồng ý là không muốn nên đáp **ええ**. Tiếng Nhật đáp theo **ý của câu hỏi**: đúng như bạn nói thì はい／ええ.',
      ],
    },
    { t: 'rule', formula: 'N が ほしいです', vi: 'Phủ định ほしくないです · quá khứ ほしかったです.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~カメラをほしいです~~ → **カメラがほしいです**.',
        '~~ほしいじゃありません~~ → **ほしくないです**.',
        '~~ほします~~, ~~ほしいます~~: ほしい là tính từ, không có đuôi ます.',
        '~~{水|みず}を飲むがほしい~~ → hành động thì dùng たい: **{水|みず}が{飲|の}みたいです**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V~~ます~~ たいです — Muốn làm V' },
    {
      t: 'p',
      text: 'Lấy động từ dạng ます, bỏ **ます**, thêm **たいです**. Cách này đúng cho **mọi động từ**, không có ngoại lệ.',
    },
    {
      t: 'table',
      caption: 'Từ ます sang たい',
      head: ['Dạng ます', 'Bỏ ます', 'Muốn …', 'Nghĩa'],
      rows: [
        ['{行|い}き**ます**', '{行|い}き', '{行|い}き**たいです**', 'muốn đi'],
        ['{飲|の}み**ます**', '{飲|の}み', '{飲|の}み**たいです**', 'muốn uống'],
        ['{食|た}べ**ます**', '{食|た}べ', '{食|た}べ**たいです**', 'muốn ăn'],
        ['{見|み}**ます**', '{見|み}', '{見|み}**たいです**', 'muốn xem'],
        ['し**ます**', 'し', 'し**たいです**', 'muốn làm'],
        ['{来|き}**ます**', '{来|き}', '{来|き}**たいです**', 'muốn đến'],
        ['べんきょうし**ます**', 'べんきょうし', 'べんきょうし**たいです**', 'muốn học'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] へ {行|い}きたいです',
          vi: 'Muốn đi đến …',
          examples: [
            { en: '{京都|きょうと}へ{行|い}きたいです。', ro: 'Kyōto e ikitai desu.', vi: 'Tôi muốn đi Kyoto.' },
            { en: '{来年|らいねん}{国|くに}へかえりたいです。', ro: 'Rainen kuni e kaeritai desu.', vi: 'Năm sau tôi muốn về nước.' },
          ],
        },
        {
          formula: 'N に V たいです',
          vi: 'Muốn (gặp, sống, trở thành…)',
          examples: [
            { en: 'かぞくに{会|あ}いたいです。', ro: 'Kazoku ni aitai desu.', vi: 'Tôi muốn gặp gia đình.' },
            { en: 'しょうらい、つうやくになりたいです。', ro: 'Shōrai, tsūyaku ni naritai desu.', vi: 'Sau này tôi muốn trở thành phiên dịch.' },
            { en: 'うみのちかくにすみたいです。', ro: 'Umi no chikaku ni sumitai desu.', vi: 'Tôi muốn sống gần biển.' },
          ],
        },
        {
          formula: 'どんな N を V たいですか',
          vi: 'Muốn … N như thế nào?',
          examples: [
            { en: 'どんなところへ{行|い}きたいですか。——しずかなところへ{行|い}きたいです。', ro: 'Donna tokoro e ikitai desu ka. — Shizuka na tokoro e ikitai desu.', vi: 'Bạn muốn đi nơi như thế nào? — Tôi muốn đi nơi yên tĩnh.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: {日本|にほん}で ＿＿ たいです。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['làm việc', '{日本|にほん}ではたらきたいです。', 'Nihon de hatarakitai desu.'],
        ['học ở đại học', '{日本|にほん}の{大学|だいがく}でべんきょうしたいです。', 'Nihon no daigaku de benkyōshitai desu.'],
        ['leo núi Phú Sĩ', 'ふじ{山|さん}にのぼりたいです。', 'Fujisan ni noboritai desu.'],
        ['đi trượt tuyết', 'スキーをしたいです。', 'Sukī o shitai desu.'],
        ['ăn sushi ngon', 'おいしいすしを{食|た}べたいです。', 'Oishii sushi o tabetai desu.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Trợ từ đi với động từ thì **giữ nguyên**: {友|とも}だち**に**{会|あ}います → {友|とも}だち**に**{会|あ}いたいです; {国|くに}**へ**かえります → {国|くに}**へ**かえりたいです. Chỉ を là có thể đổi, xem điểm ④.',
        '**ところ** = nơi, chỗ.',
        '**なりたい** đi với に: いしゃ**に**なりたい. Tiếng Việt "muốn làm bác sĩ" dễ khiến bạn dùng nhầm します.',
      ],
    },
    { t: 'rule', formula: 'V~~ます~~ + たいです', vi: 'Đúng cho mọi động từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{行|い}きますたいです~~ → **{行|い}きたいです**.',
        '~~行くたいです~~ → lấy từ dạng ます: **{行|い}きたいです**.',
        '~~{友|とも}だちを{会|あ}いたいです~~ → **{友|とも}だちに{会|あ}いたいです**.',
        '~~いしゃをしたいです~~ khi nói nghề mơ ước → **いしゃになりたいです**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ 〜たくないです ・ 〜たかったです — Chia たい' },
    {
      t: 'p',
      text: 'Gắn たい xong, động từ biến thành một **tính từ い**. Từ đây chia đúng như さむい: bỏ い rồi thêm くない, かった, くなかった. Không quay lại dùng ません hay ました nữa.',
    },
    {
      t: 'table',
      caption: 'Bốn dạng của たい',
      head: ['', '{飲|の}みます', '{行|い}きます', 'します'],
      rows: [
        ['Muốn', '{飲|の}み**たい**です', '{行|い}き**たい**です', 'し**たい**です'],
        ['Không muốn', '{飲|の}み**たくない**です', '{行|い}き**たくない**です', 'し**たくない**です'],
        ['Đã muốn', '{飲|の}み**たかった**です', '{行|い}き**たかった**です', 'し**たかった**です'],
        ['Đã không muốn', '{飲|の}み**たくなかった**です', '{行|い}き**たくなかった**です', 'し**たくなかった**です'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V たくないです',
          vi: 'Không muốn V',
          examples: [
            { en: '{今日|きょう}は{何|なに}もしたくないです。', ro: 'Kyō wa nani mo shitakunai desu.', vi: 'Hôm nay tôi không muốn làm gì cả.' },
            { en: '{雨|あめ}ですから、{出|で}たくないです。', ro: 'Ame desu kara, detakunai desu.', vi: 'Vì trời mưa nên tôi không muốn ra ngoài.' },
          ],
        },
        {
          formula: 'V たかったです',
          vi: 'Đã muốn V',
          examples: [
            { en: 'きのう{行|い}きたかったですが、{時間|じかん}がありませんでした。', ro: 'Kinō ikitakatta desu ga, jikan ga arimasen deshita.', vi: 'Hôm qua tôi muốn đi nhưng không có thời gian.' },
            { en: 'もっとあそびたかったです。', ro: 'Motto asobitakatta desu.', vi: 'Tôi (đã) muốn chơi thêm nữa.' },
          ],
        },
        {
          formula: 'V たくなかったです',
          vi: 'Đã không muốn V',
          examples: [
            { en: 'けさはおきたくなかったです。', ro: 'Kesa wa okitakunakatta desu.', vi: 'Sáng nay tôi không muốn dậy.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: '～たかったですが、… nói khi tiếc',
      items: [
        '**{行|い}きたかったですが、いそがしかったです** = muốn đi nhưng bận. Đây là câu xin lỗi nhẹ nhàng sau khi không tới được.',
        '**～たかったです** một mình thường ngầm báo là "nhưng đã không làm được".',
        'Kiểu trang trọng của たくないです là **たくありません**: {食|た}べたくありません. Đi thi gặp cả hai.',
      ],
    },
    { t: 'rule', formula: 'V たい → たくない ・ たかった ・ たくなかった', vi: 'Chia như tính từ い.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{行|い}きたいじゃありません~~ → **{行|い}きたくないです**.',
        '~~{行|い}きたいでした~~ → **{行|い}きたかったです**.',
        '~~{行|い}きたいません~~, ~~{行|い}きませんたい~~ → **{行|い}きたくないです**.',
        '~~{行|い}きたくないでした~~ → **{行|い}きたくなかったです**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ が hay を? — Và khi nào không nên hỏi 〜たいですか' },
    {
      t: 'p',
      text: 'Với động từ có tân ngữ, trước たい dùng **が** hay **を** đều đúng. Cách phân biệt dưới đây là quy tắc gọn, đủ dùng ở mức này: **が** nhấn vào **món** ("chính là thứ này tôi muốn"), nghe tự nhiên khi nói đồ ăn uống. **を** nhấn vào **cả hành động**, hay dùng khi câu dài hoặc việc cần nhiều bước.',
    },
    {
      t: 'table',
      caption: 'Chọn thế nào cho yên tâm',
      head: ['Trường hợp', 'Dùng', 'Ví dụ'],
      rows: [
        ['đồ ăn, thức uống, thứ thèm ngay', '**が** (を cũng đúng)', '{水|みず}**が**{飲|の}みたいです。'],
        ['hỏi "gì"', '**{何|なに}が** ({何|なに}を cũng đúng)', '{何|なに}**が**{食|た}べたいですか。'],
        ['việc dài, có nhiều phần', '**を**', '{日本|にほん}でりょうり**を**べんきょうしたいです。'],
        ['động từ đi với に, へ, と', '**giữ nguyên**', '{友|とも}だち**に**{会|あ}いたいです。'],
        ['**ほしい**', '**chỉ が**', '{水|みず}**が**ほしいです。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が V たいです',
          vi: 'Muốn V (chính) N',
          examples: [
            { en: '{今日|きょう}は{魚|さかな}が{食|た}べたいです。', ro: 'Kyō wa sakana ga tabetai desu.', vi: 'Hôm nay tôi muốn ăn cá.' },
            { en: '{何|なに}が{飲|の}みたいですか。——つめたいおちゃが{飲|の}みたいです。', ro: 'Nani ga nomitai desu ka. — Tsumetai ocha ga nomitai desu.', vi: 'Bạn muốn uống gì? — Tôi muốn uống trà lạnh.' },
          ],
        },
        {
          formula: 'N を V たいです',
          vi: 'Muốn V N',
          examples: [
            { en: '{大学|だいがく}で{日本語|にほんご}をべんきょうしたいです。', ro: 'Daigaku de Nihongo o benkyōshitai desu.', vi: 'Tôi muốn học tiếng Nhật ở đại học.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Phép lịch sự — phần người Việt hay vấp',
      items: [
        '**たい** và **ほしい** nói về ý muốn của **chính mình**, hoặc hỏi **bạn bè**.',
        'Ở mức này, cứ tránh hỏi thầy cô, khách, cấp trên ~~{先生|せんせい}、コーヒーが{飲|の}みたいですか~~. Nghe như đang tra hỏi. Hãy nói **コーヒーはいかがですか**.',
        'Rủ rê thì dùng **～ませんか** (Bài 6), không dùng たいですか: ~~いっしょに{行|い}きたいですか~~ → **いっしょに{行|い}きませんか**.',
        'Ý muốn của **người thứ ba** (Lan muốn mua xe) tiếng Nhật có cách nói riêng, học ở cấp sau. Đừng nói ~~ランさんは{車|くるま}がほしいです~~ như một sự thật mình biết chắc.',
      ],
    },
    { t: 'rule', formula: 'N が／を V たいです ／ N が ほしいです', vi: 'Mời khách: いかがですか. Rủ bạn: ～ませんか.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{水|みず}をほしいです~~: ほしい chỉ đi với **が**.',
        '~~{日本|にほん}が{行|い}きたいです~~ → **{日本|にほん}へ{行|い}きたいです**.',
        'Đáp lời rủ bằng はい、{行|い}きたいですか. Hãy đáp **ええ、{行|い}きましょう** hoặc **ぜひ{行|い}きたいです**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ [nơi] へ V~~ます~~ に {行|い}きます ・ {来|き}ます ・ かえります — Đi để làm V' },
    {
      t: 'p',
      text: 'Nói **mục đích** của việc di chuyển: bỏ ます của động từ mục đích, thêm **に**, rồi tới {行|い}きます, {来|き}ます hoặc かえります. Trật tự: **nơi đến へ + việc làm に + đi**. Tiếng Việt nói "đi thư viện **trả sách**" không cần chữ nối; tiếng Nhật bắt buộc có **に**.',
    },
    {
      t: 'table',
      caption: 'Xếp vào từng ô',
      head: ['Nơi đến', 'Tân ngữ', 'Việc (bỏ ます) + に', 'Di chuyển', 'Nghĩa'],
      rows: [
        ['デパート**へ**', 'くつを', '{買|か}い**に**', '{行|い}きます。', 'đi trung tâm thương mại mua giày'],
        ['{日本|にほん}**へ**', '{日本語|にほんご}を', 'べんきょうし**に**', '{来|き}ました。', 'đến Nhật để học tiếng Nhật'],
        ['うち**へ**', 'ひるごはんを', '{食|た}べ**に**', 'かえります。', 'về nhà ăn trưa'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～へ V に {行|い}きます',
          vi: 'Đi … để V',
          examples: [
            { en: 'えきへ{友|とも}だちをむかえに{行|い}きます。', ro: 'Eki e tomodachi o mukae ni ikimasu.', vi: 'Tôi ra ga đón bạn.' },
            { en: 'しぶやへえいがを{見|み}に{行|い}きました。', ro: 'Shibuya e eiga o mi ni ikimashita.', vi: 'Tôi đã đi Shibuya xem phim.' },
            { en: 'ゆうびんきょくへにもつを{出|だ}しに{行|い}きます。', ro: 'Yūbinkyoku e nimotsu o dashi ni ikimasu.', vi: 'Tôi đi bưu điện gửi đồ.' },
          ],
        },
        {
          formula: '～へ V に {来|き}ます',
          vi: 'Đến … để V',
          examples: [
            { en: '{日本|にほん}へ{何|なに}をしに{来|き}ましたか。——べんきょうしに{来|き}ました。', ro: 'Nihon e nani o shi ni kimashita ka. — Benkyōshi ni kimashita.', vi: 'Bạn đến Nhật để làm gì? — Để học.' },
            { en: 'あしたうちへあそびに{来|き}ませんか。', ro: 'Ashita uchi e asobi ni kimasen ka.', vi: 'Mai tới nhà tôi chơi không?' },
          ],
        },
        {
          formula: 'V に かえります',
          vi: 'Về để V',
          examples: [
            { en: 'さいふをとりにかえります。', ro: 'Saifu o tori ni kaerimasu.', vi: 'Tôi về lấy ví.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ へ ＿＿ に {行|い}きます。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['thư viện – đọc sách', 'としょかんへ{本|ほん}を{読|よ}みに{行|い}きます。', 'Toshokan e hon o yomi ni ikimasu.'],
        ['siêu thị – mua rau', 'スーパーへやさいを{買|か}いに{行|い}きます。', 'Sūpā e yasai o kai ni ikimasu.'],
        ['biển – bơi', 'うみへおよぎに{行|い}きます。', 'Umi e oyogi ni ikimasu.'],
        ['nhà hàng – ăn tempura', 'レストランへてんぷらを{食|た}べに{行|い}きます。', 'Resutoran e tenpura o tabe ni ikimasu.'],
        ['Kyoto – ngắm chùa', '{京都|きょうと}へおてらを{見|み}に{行|い}きます。', 'Kyōto e otera o mi ni ikimasu.'],
      ],
    },
    {
      t: 'note',
      title: 'に khác nhau ở chỗ nào?',
      items: [
        'デパート**へ**くつを{買|か}い**に**{行|い}きます: に thứ nhất (hay へ) chỉ **đích đến**, に sau động từ chỉ **mục đích**. Nơi đến dùng へ thì câu dễ nghe hơn vì không lặp に.',
        'Nơi đến đi với {行|い}きます nên là へ, **không phải で**, dù việc mua xảy ra ở đó. So sánh: デパート**で**くつを{買|か}います ↔ デパート**へ**くつを{買|か}い**に**{行|い}きます.',
        '**とりに{行|い}きます／かえります** = đi/về lấy. とります ở Bài 6 là "chụp (ảnh)", ở đây là "lấy".',
        'Mẫu này chỉ dùng với động từ **di chuyển**. "Học để đi Nhật" có mẫu khác, học ở N4.',
      ],
    },
    { t: 'rule', formula: '[nơi] へ [N を] V~~ます~~ に {行|い}きます', vi: 'Không dùng ます, không dùng で.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{買|か}いますに{行|い}きます~~ → **{買|か}いに{行|い}きます**.',
        '~~デパートでくつを{買|か}いに{行|い}きます~~ → **デパートへくつを{買|か}いに{行|い}きます**.',
        '~~{行|い}きます、{買|か}いに~~ (theo trật tự Việt "đi mua") → **{買|か}いに{行|い}きます**. Mục đích đứng trước.',
        '~~えいがを{見|み}て{行|い}きます~~ khi muốn nói "đi để xem" → **{見|み}に{行|い}きます**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ N に {行|い}きます — Đi mua sắm, đi du lịch, đi ăn' },
    {
      t: 'p',
      text: 'Một số việc đã có sẵn **danh từ**: {買|か}いもの (mua sắm), りょこう (du lịch), しょくじ (dùng bữa), べんきょう, さんぽ, スキー, つり. Lúc này đặt thẳng **に** sau danh từ, không cần し.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N に {行|い}きます',
          vi: 'Đi N',
          examples: [
            { en: '{母|はは}とデパートへ{買|か}いものに{行|い}きました。', ro: 'Haha to depāto e kaimono ni ikimashita.', vi: 'Tôi đi trung tâm thương mại mua sắm với mẹ.' },
            { en: '{来月|らいげつ}{京都|きょうと}へりょこうに{行|い}きます。', ro: 'Raigetsu Kyōto e ryokō ni ikimasu.', vi: 'Tháng sau tôi đi du lịch Kyoto.' },
            { en: '{友|とも}だちとしょくじに{行|い}きたいです。', ro: 'Tomodachi to shokuji ni ikitai desu.', vi: 'Tôi muốn đi ăn với bạn.' },
          ],
        },
        {
          formula: '[sự kiện] に {行|い}きます',
          vi: 'Đi dự …',
          examples: [
            { en: 'どようびにコンサートに{行|い}きます。', ro: 'Doyōbi ni konsāto ni ikimasu.', vi: 'Thứ Bảy tôi đi nghe hoà nhạc.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Hai cách nói cùng một việc',
      head: ['Danh từ + に', 'Động từ + に'],
      rows: [
        ['{買|か}いもの**に**{行|い}きます', '{買|か}いものし**に**{行|い}きます'],
        ['べんきょう**に**{来|き}ました', 'べんきょうし**に**{来|き}ました'],
        ['しょくじ**に**{行|い}きます', 'ごはんを{食|た}べ**に**{行|い}きます'],
        ['さんぽ**に**{行|い}きます', 'さんぽし**に**{行|い}きます'],
      ],
    },
    {
      t: 'note',
      title: 'Chọn cách nào?',
      items: [
        'Cách bên trái ngắn hơn và hay nghe hơn. Có tân ngữ cụ thể thì phải dùng động từ: **くつを{買|か}いに**{行|い}きます, không nói ~~くつを{買|か}いものに~~.',
        'Sự kiện (コンサート, パーティー, おまつり) đi thẳng với に: パーティー**に**{行|い}きます. Lúc này に vừa là đích, vừa là mục đích.',
        '**アルバイトに{行|い}きます** = đi làm thêm. **しごとに{行|い}きます** = đi làm.',
      ],
    },
    { t: 'rule', formula: 'N(việc) に {行|い}きます', vi: '{買|か}いもの, りょこう, しょくじ, スキー, つり + に.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{買|か}いものを{行|い}きます~~ → **{買|か}いものに{行|い}きます**.',
        '~~りょこうへ{行|い}きます~~: có nghe thấy, nhưng khi học hãy dùng **りょこうに{行|い}きます**, vì りょこう là việc chứ không phải nơi.',
        '~~くつを{買|か}いものに{行|い}きます~~ → **くつを{買|か}いに{行|い}きます**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ {何|なに}か ・ どこか ・ だれか ↔ {何|なに}も ・ どこへも ・ だれも' },
    {
      t: 'p',
      text: 'Từ để hỏi + **か** = "… đó", chưa xác định. Từ để hỏi + **も** + **phủ định** = "không … nào cả" (đã gặp {何|なに}も ở Bài 6, だれも ở Bài 10). Ghép lại thành ba cặp.',
    },
    {
      t: 'table',
      caption: 'Ba cặp nên thuộc cùng lúc',
      head: ['Hỏi', '… đó (か)', 'Không … cả (も + phủ định)'],
      rows: [
        ['{何|なに} (gì)', '**{何|なに}か**{飲|の}みたいです。 uống gì đó', '**{何|なに}も**{飲|の}みたくないです。'],
        ['どこ (đâu)', '**どこか**へ{行|い}きたいです。 đi đâu đó', '**どこへも**{行|い}きたくないです。'],
        ['だれ (ai)', '**だれか**に{会|あ}いましたか。 gặp ai đó', '**だれにも**{会|あ}いませんでした。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '{何|なに}か ／ どこか ～か',
          vi: 'Có … gì/đâu không?',
          examples: [
            { en: 'きのうどこかへ{行|い}きましたか。——いいえ、どこへも{行|い}きませんでした。', ro: 'Kinō dokoka e ikimashita ka. — Iie, doko e mo ikimasen deshita.', vi: 'Hôm qua bạn có đi đâu không? — Không, tôi không đi đâu cả.' },
            { en: '{何|なに}か{食|た}べませんか。——ええ、{食|た}べましょう。', ro: 'Nanika tabemasen ka. — Ē, tabemashō.', vi: 'Ăn gì đó không? — Ừ, ăn đi.' },
          ],
        },
        {
          formula: '{何|なに}か + tính từ + もの',
          vi: 'cái gì đó …',
          examples: [
            { en: '{何|なに}かあまいものが{食|た}べたいです。', ro: 'Nanika amai mono ga tabetai desu.', vi: 'Tôi muốn ăn cái gì đó ngọt.' },
            { en: '{何|なに}かつめたいものを{飲|の}みませんか。', ro: 'Nanika tsumetai mono o nomimasen ka.', vi: 'Uống gì đó lạnh không?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: '{何|なに}か và {何|なに}が: một chữ, hai câu hỏi',
      items: [
        '**{何|なに}か**{食|た}べますか (có ăn gì không?) → đáp **はい／いいえ**.',
        '**{何|なに}を**{食|た}べますか (ăn cái gì?) → đáp tên món, **không** はい／いいえ.',
        'Trợ từ を, が sau {何|なに}か thường bỏ. へ, に, で thì giữ và đứng **sau** か: どこか**へ**, だれか**に**, どこか**で**.',
        'Với も thì trợ từ đứng **trước** も: どこ**へ**も, だれ**に**も.',
      ],
    },
    { t: 'rule', formula: '{何|なに}か ～ ↔ {何|なに}も ～ません', vi: 'か = nào đó. も + phủ định = không … nào cả.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{何|なに}も{飲|の}みたいです~~ khi nói "uống gì cũng được" → sai. {何|なに}も phải đi với phủ định.',
        '~~どこもへ{行|い}きません~~ → **どこへも{行|い}きません**.',
        '~~へどこか{行|い}きたい~~, ~~どこへか~~ → **どこかへ{行|い}きたい**.',
        'Đáp 「{何|なに}か{飲|の}みますか」 bằng コーヒーです cụt lủn → **はい、コーヒーを{飲|の}みます**.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b13-np-ghep',
      title: 'Ghép câu — Bài 13',
      items: [
        { vi: 'Tôi muốn có máy ảnh mới.', chips: ['{新|あたら}しい', 'カメラ', 'が', 'ほしいです。', 'を'], answer: ['{新|あたら}しい', 'カメラ', 'が', 'ほしいです。'], ro: 'Atarashii kamera ga hoshii desu.' },
        { vi: 'Tôi muốn uống nước lạnh.', chips: ['つめたい', '{水|みず}が', '{飲|の}みたい', 'です。', 'ほしい'], answer: ['つめたい', '{水|みず}が', '{飲|の}みたい', 'です。'], ro: 'Tsumetai mizu ga nomitai desu.' },
        { vi: 'Hôm nay tôi không muốn đi học.', chips: ['{今日|きょう}は', '{学校|がっこう}へ', '{行|い}きたくない', 'です。', '{行|い}きません'], answer: ['{今日|きょう}は', '{学校|がっこう}へ', '{行|い}きたくない', 'です。'], ro: 'Kyō wa gakkō e ikitakunai desu.' },
        { vi: 'Tôi đi trung tâm thương mại mua giày.', chips: ['デパートへ', 'くつを', '{買|か}いに', '{行|い}きます。', 'で'], answer: ['デパートへ', 'くつを', '{買|か}いに', '{行|い}きます。'], ro: 'Depāto e kutsu o kai ni ikimasu.' },
        { vi: 'Tôi đến Nhật để học tiếng Nhật.', chips: ['{日本|にほん}へ', '{日本語|にほんご}を', 'べんきょうしに', '{来|き}ました。', 'べんきょうします'], answer: ['{日本|にほん}へ', '{日本語|にほんご}を', 'べんきょうしに', '{来|き}ました。'], ro: 'Nihon e Nihongo o benkyōshi ni kimashita.' },
        { vi: 'Mai bạn tới nhà tôi chơi không?', chips: ['あした', 'うちへ', 'あそびに', '{来|き}ませんか。', '{行|い}きませんか。'], answer: ['あした', 'うちへ', 'あそびに', '{来|き}ませんか。'], ro: 'Ashita uchi e asobi ni kimasen ka.' },
        { vi: 'Tôi muốn ăn cái gì đó ngọt.', chips: ['{何|なに}か', 'あまい', 'ものが', '{食|た}べたいです。', '{何|なに}も'], answer: ['{何|なに}か', 'あまい', 'ものが', '{食|た}べたいです。'], ro: 'Nanika amai mono ga tabetai desu.' },
        { vi: 'Hôm qua tôi không đi đâu cả.', chips: ['きのうは', 'どこへも', '{行|い}きません', 'でした。', 'どこかへ'], answer: ['きのうは', 'どこへも', '{行|い}きません', 'でした。'], ro: 'Kinō wa doko e mo ikimasen deshita.' },
        { vi: 'Sau này tôi muốn trở thành bác sĩ.', chips: ['しょうらい、', 'いしゃ', 'に', 'なりたいです。', 'を'], answer: ['しょうらい、', 'いしゃ', 'に', 'なりたいです。'], ro: 'Shōrai, isha ni naritai desu.' },
        { vi: 'Tôi muốn đi nhưng không có thời gian.', chips: ['{行|い}きたかったです', 'が、', '{時間|じかん}が', 'ありませんでした。', 'から、'], answer: ['{行|い}きたかったです', 'が、', '{時間|じかん}が', 'ありませんでした。'], ro: 'Ikitakatta desu ga, jikan ga arimasen deshita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b13-np-dien',
      title: 'Điền trợ từ hoặc dạng đúng (trong ngoặc là động từ gốc)',
      kind: 'fill',
      items: [
        { q: 'わたしは{時間|じかん} ___ ほしいです。', answers: ['が'], why: 'ほしい đi với が.' },
        { q: 'すしを ___ たいです。（{食|た}べます）', answers: ['食べ', 'たべ'], why: 'Bỏ ます + たい → {食|た}べたい.' },
        { q: '{今日|きょう}は出 ___ です。（không muốn）', answers: ['たくない'], why: '{出|で}たい → {出|で}たくない.' },
        { q: 'きのうはねむかったです。はやくね ___ です。（đã muốn）', answers: ['たかった'], why: 'ねたい → ねたかった.' },
        { q: 'かぞく ___ {会|あ}いたいです。', answers: ['に'], why: '{会|あ}います đi với に, thêm たい vẫn giữ に.' },
        { q: 'しぶやへえいがを{見|み} ___ {行|い}きます。', answers: ['に'], why: 'Mục đích của việc đi → に.' },
        { q: 'スーパー ___ パンを{買|か}いに{行|い}きます。', answers: ['へ', 'に'], why: 'Đích đến của {行|い}きます → へ (hoặc に), không dùng で.' },
        { q: 'デパートへ{買|か}いもの ___ {行|い}きました。', answers: ['に'], why: 'Danh từ chỉ việc + に.' },
        { q: 'どこ ___ へ{行|い}きたいです。（đâu đó）', answers: ['か'], why: 'どこか = đâu đó.' },
        { q: '{何|なに} ___ したくないです。（không gì cả）', answers: ['も'], why: '{何|なに}も + phủ định.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi muốn ngủ":', options: ['ねますたいです。', 'ねたいです。', 'ねるがほしいです。', 'ねるほしいです。'], correct: 1, why: 'Hành động → bỏ ます + たい.' },
        { q: '"Tôi muốn có xe đạp":', options: ['じてんしゃをほしいです。', 'じてんしゃがしたいです。', 'じてんしゃをほしたいです。', 'じてんしゃがほしいです。'], correct: 3, why: 'Đồ vật → がほしい.' },
        { q: '"Tôi không muốn uống rượu":', options: ['おさけは{飲|の}みたくないです。', 'おさけは{飲|の}みたいじゃありません。', 'おさけは{飲|の}みませんたいです。', 'おさけは{飲|の}みたくないでした。'], correct: 0, why: 'たい chia như tính từ い → たくない.' },
        { q: '"Tôi đi thư viện trả sách":', options: ['としょかんで{本|ほん}をかえしに{行|い}きます。', 'としょかんへ{本|ほん}をかえしますに{行|い}きます。', 'としょかんへ{本|ほん}をかえしに{行|い}きます。', 'としょかんへ{本|ほん}をかえしで{行|い}きます。'], correct: 2, why: 'Nơi đến へ, bỏ ます, thêm に.' },
        { q: 'Mời thầy uống trà, câu nào lịch sự?', options: ['{先生|せんせい}、おちゃはいかがですか。', '{先生|せんせい}、おちゃが{飲|の}みたいですか。', '{先生|せんせい}、おちゃがほしいですか。', '{先生|せんせい}、おちゃを{飲|の}みたかったですか。'], correct: 0, why: 'Với người trên không hỏi ý muốn bằng たい, ほしい.' },
        { q: '「きのうどこかへ{行|い}きましたか。」 Câu đáp đúng:', options: ['いいえ、どこかへ{行|い}きませんでした。', 'いいえ、どこへも{行|い}きませんでした。', '{京都|きょうと}はどこですか。', 'はい、どこへも{行|い}きました。'], correct: 1, why: 'Hỏi có/không. Phủ định toàn bộ → どこへも + phủ định.' },
        { q: 'Rủ bạn đi xem phim, câu nào tự nhiên nhất?', options: ['えいがを{見|み}に{行|い}きたいですか。', 'えいががほしいですか。', 'えいがを{見|み}に{行|い}きませんか。', 'えいがになりませんか。'], correct: 2, why: 'Rủ → ～ませんか.' },
        { q: 'Câu nào **SAI**?', options: ['{友|とも}だちに{会|あ}いたいです。', '{友|とも}だちと{話|はな}したいです。', '{友|とも}だちがほしいです。', '{友|とも}だちを{会|あ}いたいです。'], correct: 3, why: '{会|あ}います đi với に. Ba câu kia đúng.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b13-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 校・名・店・入・出・後・物',
  goal: 'Viết được 6 chữ hay gặp ở trường và ngoài phố; phân biệt 入ります với 入口, 出ます với 出します; đọc trôi động từ + たい, + に.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '1 chữ mới của N5: **校**. Năm chữ **名, {店|みせ}, 入, 出, 後** trước đây chỉ cần nhận mặt, giờ tập **viết**.',
        '**物** nhiều danh sách xếp vào N4, nhưng có mặt trên mọi thực đơn, siêu thị, nên học **nhận mặt**.',
        '**入** và **出** có nhiều cách đọc. Nhìn chữ **phía sau** để biết đọc thế nào.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 13 (✍ nên viết được · 👁 chỉ cần đọc)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['校', 'HIỆU (GIÁO)', 'コウ', '—', 'trường học', '{学校|がっこう} · {高校|こうこう} (trường cấp ba)', '✍'],
        ['名', 'DANH', 'メイ・ミョウ', 'な', 'tên', '{名前|なまえ} · {何名|なんめい}さま', '✍'],
        ['店', 'ĐIẾM', 'テン', 'みせ', 'cửa hàng', '{店|みせ} · きっさてん (喫茶店)', '✍'],
        ['入', 'NHẬP', 'ニュウ', 'はい(る)・い(る)', 'vào', '{入|はい}ります · {入口|いりぐち}', '✍'],
        ['出', 'XUẤT', 'シュツ', 'で(る)・だ(す)', 'ra', '{出|で}ます · {出|だ}します · {出口|でぐち}', '✍'],
        ['後', 'HẬU', 'ゴ・コウ', 'うし(ろ)・あと', 'sau', '{午後|ごご} · {後|うし}ろ', '✍'],
        ['物', 'VẬT', 'ブツ・モツ', 'もの', 'đồ vật', '{食|た}べ{物|もの} · {飲|の}み{物|もの} · {買|か}い{物|もの}', '👁'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**校**: bên trái là cây 木, bên phải là 交 (giao). Sân trường có cây, nơi mọi người **giao** nhau.',
        '**名**: 夕 (chiều tối) trên 口 (miệng). Trời tối không thấy mặt nên phải xưng **tên**.',
        '**店**: mái nhà 广 che lên quầy bán hàng.',
        '**入**: một người cúi mình chui **vào**. Nét bên phải trùm lên trên.',
        '**出**: hai ngọn núi {山|やま} chồng lên nhau, mầm cây trồi **ra**.',
        '**後**: bộ 彳 (bước đi) bên trái: bước chậm nên ở phía **sau**.',
        '**物**: bên trái là con bò 牛. Ngày xưa bò là **tài vật** quý.',
      ],
    },
    {
      t: 'table',
      caption: '入 và 出 — nhìn chữ phía sau',
      head: ['Viết', 'Đọc', 'Nghĩa'],
      rows: [
        ['入**り**ます', '**はい**ります', 'đi vào'],
        ['入**口**', '**いり**ぐち', 'lối vào'],
        ['出**ま**す', '**で**ます', 'đi ra'],
        ['出**し**ます', '**だ**します', 'nộp, gửi, lấy ra'],
        ['出**口**', '**で**ぐち', 'lối ra'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**入** ↔ **{人|ひと}** ↔ **八**: 入 nét phải trùm lên; {人|ひと} nét trái cao hơn; 八 hai nét tách rời.',
        '**校** (HIỆU) người Việt hay gọi "giáo" vì thấy {学校|がっこう} dịch là "trường học". Âm Nhật là **コウ**, trong がっ**こう**.',
        '**{名前|なまえ}** đọc な**ま**え, không phải ~~めいぜん~~.',
        '**後** đứng trong {午後|ごご} đọc ご. {後|うし}ろ (phía sau) đọc うしろ.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b13-kj-doc',
      title: 'Đọc to — ra vào, trường, cửa hàng',
      note: 'Đọc cả câu không nhìn furigana. Để ý 入ります (はい) khác 入口 (いり), 出ます (で) khác 出します (だ).',
      items: [
        { text: '{学校|がっこう}の{後|うし}ろに{店|みせ}があります。', ro: 'Gakkō no ushiro ni mise ga arimasu.', vi: 'Sau trường có cửa hàng.' },
        { text: 'お{名前|なまえ}は{何|なん}ですか。', ro: 'Onamae wa nan desu ka.', vi: 'Tên bạn là gì?' },
        { text: '{店|みせ}に{入|はい}りましょう。', ro: 'Mise ni hairimashō.', vi: 'Vào cửa hàng đi.' },
        { text: '{8時|はちじ}にうちを{出|で}ます。', ro: 'Hachiji ni uchi o demasu.', vi: 'Tôi ra khỏi nhà lúc 8 giờ.' },
        { text: 'しゅくだいを{出|だ}しました。', ro: 'Shukudai o dashimashita.', vi: 'Tôi đã nộp bài tập.' },
        { text: '{入口|いりぐち}はあそこです。', ro: 'Iriguchi wa asoko desu.', vi: 'Lối vào ở đằng kia.' },
        { text: '{出口|でぐち}で{会|あ}いましょう。', ro: 'Deguchi de aimashō.', vi: 'Gặp nhau ở lối ra nhé.' },
        { text: '{午後|ごご}は{休|やす}みです。', ro: 'Gogo wa yasumi desu.', vi: 'Buổi chiều nghỉ.' },
        { text: '{水|みず}が{飲|の}みたいです。', ro: 'Mizu ga nomitai desu.', vi: 'Tôi muốn uống nước.' },
        { text: '{本|ほん}を{買|か}いに{行|い}きます。', ro: 'Hon o kai ni ikimasu.', vi: 'Tôi đi mua sách.' },
        { text: '{新聞|しんぶん}は{読|よ}みたくないです。', ro: 'Shinbun wa yomitakunai desu.', vi: 'Tôi không muốn đọc báo.' },
        { text: '{母|はは}に{会|あ}いたかったです。', ro: 'Haha ni aitakatta desu.', vi: 'Tôi đã muốn gặp mẹ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '店に**入ります**', options: ['いります', 'はいります', 'でます', 'いれます'], correct: 1, why: 'Đi vào = はいります. いり chỉ đọc trong 入口 (いりぐち).' },
        { q: 'うちを**出ます**', options: ['だします', 'はいります', 'でます', 'します'], correct: 2, why: '出ます = でます (ra). 出します mới đọc だします.' },
        { q: 'てがみを**出します**', options: ['だします', 'でします', 'かします', 'はなします'], correct: 0, why: '出 + します → だします (gửi, nộp).' },
        { q: '**学校**', options: ['がくこう', 'がっこ', 'かっこう', 'がっこう'], correct: 3, why: '学校 = がっこう: có っ và âm dài こう.' },
        { q: '**名前**', options: ['なまい', 'なまえ', 'めいまえ', 'なぜん'], correct: 1, why: '名前 = なまえ (tên).' },
        { q: '**店**', options: ['みせ', 'いえ', 'えき', 'まち'], correct: 0, why: '店 một mình = みせ. てん dùng trong từ ghép như きっさてん.' },
        { q: '**午後**', options: ['ごぜん', 'ごこう', 'うしろ', 'ごご'], correct: 3, why: '午後 = ごご (buổi chiều). ごぜん là 午前.' },
        { q: 'Trên thực đơn ghi **飲み物**, mục đó là:', options: ['đồ ăn', 'đồ mua', 'đồ uống', 'đồ ngọt'], correct: 2, why: '飲み物 = のみもの. Đồ ăn là 食べ物.' },
      ],
    },
    {
      t: 'write',
      id: 'b13-kj-viet',
      title: 'Tập viết chữ Hán Bài 13',
      note: 'Viết 6 chữ ✍: 校・名・店・入・出・後. Chú ý 入 viết nét phẩy trái ngắn trước, nét phải dài trùm lên; 出 viết nét sổ giữa trước; 後 có bộ 彳 bên trái, viết xong mới sang phần bên phải.',
      chars: ['校', '名', '店', '入', '出', '後'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b13-nghe',
  kind: 'listening',
  title: 'Nghe: muốn gì, không muốn gì, đi để làm gì?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: thứ người nói thật sự muốn, việc sẽ làm sau khi bàn, mục đích của chuyến đi.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        '**～たいですが、…**: nghe thấy が thì gần như chắc chắn việc đó **không** xảy ra. Đáp án nằm ở nửa sau.',
        '**～たい** (muốn) ↔ **～たくない** (không muốn): nghe âm **ku** ở giữa.',
        'Nghe mục đích: động từ đứng ngay trước **に{行|い}きます** chính là việc sẽ làm.',
      ],
    },
    {
      t: 'listen',
      id: 'b13-nghe-1',
      title: 'Bài nghe 1 — Hai người đi đâu? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Chủ nhật hai người đi **đâu**?". Có ba nơi được nhắc tới.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'ランさん、にちようびにどこかへ{行|い}きませんか。', ro: 'Ran-san, nichiyōbi ni dokoka e ikimasen ka.', vi: 'Lan ơi, Chủ nhật đi đâu đó không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。わたしはうみへ{行|い}きたいです。', ro: 'Ii desu ne. Watashi wa umi e ikitai desu.', vi: 'Hay đấy. Mình muốn đi biển.' },
        { who: 'マイク', voice: 'ja-nam', text: 'うみですか。{今|いま}はさむいですよ。およぎたくないです。', ro: 'Umi desu ka. Ima wa samui desu yo. Oyogitakunai desu.', vi: 'Biển à. Bây giờ lạnh lắm. Mình không muốn bơi.' },
        { who: 'ラン', voice: 'ja-nu', text: 'じゃ、どうぶつえんはどうですか。', ro: 'Ja, dōbutsuen wa dō desu ka.', vi: 'Vậy sở thú thì sao?' },
        { who: 'マイク', voice: 'ja-nam', text: 'どうぶつえんは{先月|せんげつ}{行|い}きました。えいがはどうですか。', ro: 'Dōbutsuen wa sengetsu ikimashita. Eiga wa dō desu ka.', vi: 'Sở thú thì tháng trước mình đi rồi. Xem phim thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あ、いいですね。{見|み}たいえいががあります。', ro: 'A, ii desu ne. Mitai eiga ga arimasu.', vi: 'A, hay đấy. Mình có phim đang muốn xem.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、しぶやへ{見|み}に{行|い}きましょう。', ro: 'Ja, Shibuya e mi ni ikimashō.', vi: 'Vậy mình đi Shibuya xem đi.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ええ、そうしましょう。', ro: 'Ē, sō shimashō.', vi: 'Ừ, vậy đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Chủ nhật hai người làm gì?', options: ['Đi biển Kamakura bơi', 'Đi Shibuya xem phim', 'Đi sở thú', 'Ở nhà vì lạnh'], correct: 1, why: 'しぶやへ{見|み}に{行|い}きましょう → ええ、そうしましょう.' },
        { q: 'Vì sao họ **không** đi biển?', options: ['Vì xa quá', 'Vì tháng trước đã đi', 'Vì trời lạnh', 'Vì Lan không thích biển'], correct: 2, why: '{今|いま}はさむいですよ。およぎたくないです. Tháng trước đã đi là sở thú.' },
        { q: 'Lan nói gì về phim?', options: ['Không muốn xem phim', 'Đã xem phim đó rồi', 'Phim ở Shibuya chán', 'Có phim đang muốn xem'], correct: 3, why: '{見|み}たいえいががあります = có phim muốn xem.' },
      ],
    },
    {
      t: 'listen',
      id: 'b13-nghe-2',
      title: 'Bài nghe 2 — Kim muốn món gì? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Cuối cùng Kim **mua gì** cho em trai?". Kim đổi ý vì giá.',
      lines: [
        { who: 'てんいん', voice: 'ja-nam', text: 'いらっしゃいませ。プレゼントですか。', ro: 'Irasshaimase. Purezento desu ka.', vi: 'Kính chào quý khách. Quý khách mua quà ạ?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい。おとうとのたんじょうびです。おとうとにカメラをあげたいです。', ro: 'Hai. Otōto no tanjōbi desu. Otōto ni kamera o agetai desu.', vi: 'Vâng. Sinh nhật em trai tôi. Tôi muốn tặng em ấy máy ảnh.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'このカメラは{25,000円|にまんごせんえん}です。とてもいいですよ。', ro: 'Kono kamera wa nimangosen\'en desu. Totemo ii desu yo.', vi: 'Máy ảnh này 25.000 yên. Tốt lắm ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'わあ、{高|たか}いですね。もっと{安|やす}いものがいいです。', ro: 'Wā, takai desu ne. Motto yasui mono ga ii desu.', vi: 'Chà, đắt nhỉ. Tôi muốn món rẻ hơn.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'じゃ、このぼうしはいかがですか。{3,000円|さんぜんえん}です。', ro: 'Ja, kono bōshi wa ikaga desu ka. Sanzen\'en desu.', vi: 'Vậy cái mũ này thì sao ạ? 3.000 yên.' },
        { who: 'キム', voice: 'ja-nu', text: 'かわいいですね。でも、おとうとは{白|しろ}いぼうしがあります。くろいぼうしはありますか。', ro: 'Kawaii desu ne. Demo, otōto wa shiroi bōshi ga arimasu. Kuroi bōshi wa arimasu ka.', vi: 'Dễ thương nhỉ. Nhưng em tôi có mũ trắng rồi. Có mũ đen không ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: 'はい、こちらです。', ro: 'Hai, kochira desu.', vi: 'Có ạ, đây ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、これにします。', ro: 'Ja, kore ni shimasu.', vi: 'Vậy tôi lấy cái này.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Kim mua gì?', options: ['Mũ trắng', 'Máy ảnh', 'Không mua gì', 'Mũ đen'], correct: 3, why: 'くろいぼうしはありますか → これにします. Mũ trắng thì em trai có rồi.' },
        { q: 'Vì sao Kim không mua máy ảnh?', options: ['Vì nặng', 'Vì đắt', 'Vì em trai có rồi', 'Vì cửa hàng hết'], correct: 1, why: '{高|たか}いですね。もっと{安|やす}いものがいいです. Thứ em trai có rồi là mũ trắng.' },
        { q: 'Món quà giá bao nhiêu?', options: ['25.000 yên', '2.500 yên', '3.000 yên', '13.000 yên'], correct: 2, why: 'Mũ {3,000円|さんぜんえん}. {25,000円|にまんごせんえん} là máy ảnh.' },
      ],
    },
    {
      t: 'listen',
      id: 'b13-nghe-3',
      title: 'Bài nghe 3 — Tới Nhật để làm gì? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Lan đến Nhật để làm gì, và **sau này** muốn làm gì?". Phân biệt việc đang làm và ước mơ.',
      lines: [
        { who: 'すずき', voice: 'ja-nam', text: 'ランさんは{日本|にほん}へ{何|なに}をしに{来|き}ましたか。', ro: 'Ran-san wa Nihon e nani o shi ni kimashita ka.', vi: 'Lan đến Nhật để làm gì?' },
        { who: 'ラン', voice: 'ja-nu', text: '{日本語|にほんご}をべんきょうしに{来|き}ました。', ro: 'Nihongo o benkyōshi ni kimashita.', vi: 'Cháu đến để học tiếng Nhật ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'そうですか。{日本|にほん}ではたらきたいですか。', ro: 'Sō desu ka. Nihon de hatarakitai desu ka.', vi: 'Vậy à. Cháu có muốn làm việc ở Nhật không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。はじめはかいしゃいんになりたかったです。でも、{今|いま}はつうやくになりたいです。', ro: 'Hai. Hajime wa kaishain ni naritakatta desu. Demo, ima wa tsūyaku ni naritai desu.', vi: 'Dạ có. Lúc đầu cháu muốn làm nhân viên công ty. Nhưng bây giờ cháu muốn trở thành phiên dịch.' },
        { who: 'すずき', voice: 'ja-nam', text: 'いいですね。{国|くに}へはかえりませんか。', ro: 'Ii desu ne. Kuni e wa kaerimasen ka.', vi: 'Hay đấy. Cháu không về nước à?' },
        { who: 'ラン', voice: 'ja-nu', text: '{来月|らいげつ}、かぞくに{会|あ}いにかえります。{二週間|にしゅうかん}だけです。', ro: 'Raigetsu, kazoku ni ai ni kaerimasu. Nishūkan dake desu.', vi: 'Tháng sau cháu về thăm gia đình. Chỉ hai tuần thôi ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Lan đến Nhật để làm gì?', options: ['Làm việc ở công ty', 'Du lịch', 'Thăm gia đình', 'Học tiếng Nhật'], correct: 3, why: '{日本語|にほんご}をべんきょうしに{来|き}ました. Gặp gia đình là mục đích của lần về nước tháng sau.' },
        { q: '**Bây giờ** Lan muốn trở thành gì?', options: ['Nhân viên công ty', 'Giáo viên', 'Phiên dịch', 'Bác sĩ'], correct: 2, why: '{今|いま}はつうやくになりたいです. Nhân viên công ty là chuyện lúc đầu: なりたかった.' },
        { q: 'Tháng sau Lan làm gì?', options: ['Về thăm gia đình hai tuần', 'Về nước sống hẳn', 'Đi du lịch Okinawa hai tuần', 'Bắt đầu đi làm'], correct: 0, why: 'かぞくに{会|あ}いにかえります。{二週間|にしゅうかん}だけです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b13-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: khách tới nhà, bạn muốn mời khách uống trà. **Tình huống B**: ở quán ăn, bạn chọn suất cơm cá.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'おちゃがほしいですか。', ro: 'Ocha ga hoshii desu ka.', vi: 'Bạn muốn có trà à?' },
        { who: 'A-2', voice: 'ja-nu', text: 'おちゃはいかがですか。', ro: 'Ocha wa ikaga desu ka.', vi: 'Mời anh chị dùng trà ạ.' },
        { who: 'A-3', voice: 'ja-nu', text: 'おちゃが{飲|の}みたかったです。', ro: 'Ocha ga nomitakatta desu.', vi: 'Tôi đã muốn uống trà.' },
        { who: 'B-1', voice: 'ja-nam', text: '{魚|さかな}のていしょくにします。', ro: 'Sakana no teishoku ni shimasu.', vi: 'Tôi lấy suất cơm cá.' },
        { who: 'B-2', voice: 'ja-nam', text: '{魚|さかな}のていしょくになります。', ro: 'Sakana no teishoku ni narimasu.', vi: 'Tôi trở thành suất cơm cá.' },
        { who: 'B-3', voice: 'ja-nam', text: '{魚|さかな}のていしょくはいかがですか。', ro: 'Sakana no teishoku wa ikaga desu ka.', vi: 'Mời anh chị dùng suất cơm cá ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (mời khách uống trà) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Mời lịch sự → いかがですか. ほしいですか với khách nghe thẳng quá.' },
        { q: 'Tình huống B (chọn món) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Chọn món → ～にします. なります là "trở thành"; いかがですか là lời của nhân viên.' },
      ],
    },
    {
      t: 'listen',
      id: 'b13-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: '{何|なに}か{飲|の}みませんか。', ro: 'Nanika nomimasen ka.', vi: 'Uống gì đó không?' },
        { who: 'Câu 2', voice: 'ja-nu', text: 'どこへ{行|い}きたいですか。', ro: 'Doko e ikitai desu ka.', vi: 'Bạn muốn đi đâu?' },
        { who: 'Câu 3', voice: 'ja-nam', text: 'デパートへ{何|なに}を{買|か}いに{行|い}きますか。', ro: 'Depāto e nani o kai ni ikimasu ka.', vi: 'Bạn đi trung tâm thương mại mua gì?' },
        { who: 'Câu 4', voice: 'ja-nu', text: 'きのうどこかへ{行|い}きましたか。', ro: 'Kinō dokoka e ikimashita ka.', vi: 'Hôm qua bạn có đi đâu không?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: {何|なに}か{飲|の}みませんか。', options: ['{何|なに}も{飲|の}みました。', 'ええ、{飲|の}みましょう。', '{水|みず}になります。'], correct: 1, why: 'Lời rủ → ええ、～ましょう. {何|なに}も phải đi với phủ định.' },
        { q: 'Câu 2: どこへ{行|い}きたいですか。', options: ['はい、{行|い}きたいです。', 'うみで{会|あ}いました。', 'うみへ{行|い}きたいです。'], correct: 2, why: 'Có từ để hỏi どこ → nêu nơi chốn, không đáp はい.' },
        { q: 'Câu 3: デパートへ{何|なに}を{買|か}いに{行|い}きますか。', options: ['コートです。', 'あしたです。', '{母|はは}と{行|い}きます。'], correct: 0, why: 'Hỏi mua gì → đồ vật. Hai câu kia trả lời "khi nào" và "với ai".' },
        { q: 'Câu 4: きのうどこかへ{行|い}きましたか。', options: ['どこへ{行|い}きましたか。', 'いいえ、うちにいました。', 'きのうは{雨|あめ}ですか。'], correct: 1, why: 'Hỏi có/không → いいえ、うちにいました.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b13-noi',
  kind: 'speaking',
  title: 'Nói: điều mình muốn, kế hoạch kỳ nghỉ, ước mơ sau này',
  goal: 'Đọc trôi 12 câu mẫu có ほしい, たい, に行きます, rồi tự nói mình muốn gì, muốn đi đâu làm gì, sau này muốn trở thành ai.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: **たい** đọc gọn hai nhịp ta-i, **たくない** không nuốt âm ku.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": kỳ nghỉ và ước mơ.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b13-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 13',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc động từ và たい liền một hơi: no-mi-ta-i, đừng ngắt trước たい.',
      items: [
        { text: '{水|みず}が{飲|の}みたいです。', ipa: 'mizu ga nomitai desu', vi: 'Tôi muốn uống nước.' },
        { text: 'のどがかわきました。', ipa: 'nodo ga kawakimashita', vi: 'Tôi khát.' },
        { text: 'コーヒーにします。', ipa: 'kōhī ni shimasu', vi: 'Tôi lấy cà phê.' },
        { text: '{時間|じかん}がほしいです。', ipa: 'jikan ga hoshii desu', vi: 'Tôi muốn có thời gian.' },
        { text: '{今日|きょう}は{行|い}きたくないです。', ipa: 'kyō wa ikitakunai desu', vi: 'Hôm nay tôi không muốn đi.' },
        { text: 'かぞくに{会|あ}いたいです。', ipa: 'kazoku ni aitai desu', vi: 'Tôi muốn gặp gia đình.' },
        { text: '{何|なに}か{食|た}べましょう。', ipa: 'nanika tabemashō', vi: 'Ăn gì đó đi.' },
        { text: 'うちへあそびに{来|き}ませんか。', ipa: 'uchi e asobi ni kimasen ka', vi: 'Tới nhà tôi chơi không?' },
        { text: 'どこへも{行|い}きませんでした。', ipa: 'doko e mo ikimasen deshita', vi: 'Tôi đã không đi đâu cả.' },
        { text: 'デパートへくつを{買|か}いに{行|い}きます。', ipa: 'depāto e kutsu o kai ni ikimasu', vi: 'Tôi đi trung tâm thương mại mua giày.' },
        { text: 'しょうらい、つうやくになりたいです。', ipa: 'shōrai, tsūyaku ni naritai desu', vi: 'Sau này tôi muốn trở thành phiên dịch.' },
        { text: '{日本|にほん}へ{日本語|にほんご}をべんきょうしに{来|き}ました。', ipa: 'nihon e Nihongo o benkyōshi ni kimashita', vi: 'Tôi đến Nhật để học tiếng Nhật.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**たい** (ta-i) đừng đọc thành một tiếng "tai" như tiếng Việt. Hai nhịp, đều nhau.',
        '**ほしい**: shi kéo dài, ho-shii. Đọc ngắn ~~hoshi~~ là **ngôi sao**.',
        '**かわきました** (khô, khát) ↔ **かいました** (đã mua): giữ rõ âm wa.',
        '**べんきょうしに{来|き}ました**: し và に đọc rời, shi-ni. Đừng gộp thành một âm.',
        '**りょこう, しょうらい, ほんとう**: kéo dài chữ う cho đủ.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về kế hoạch',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{休|やす}みにどこかへ{行|い}きたいですか。', ro: 'Yasumi ni dokoka e ikitai desu ka.', vi: 'Nghỉ lễ bạn có muốn đi đâu không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、ほっかいどうへ{行|い}きたいです。', ro: 'Hai, Hokkaidō e ikitai desu.', vi: 'Dạ có, em muốn đi Hokkaido.' },
        { who: 'Giám khảo', role: 'examiner', text: '{何|なに}をしに{行|い}きますか。', ro: 'Nani o shi ni ikimasu ka.', vi: 'Bạn đi để làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'ゆきを{見|み}に{行|い}きます。スキーもしたいです。', ro: 'Yuki o mi ni ikimasu. Sukī mo shitai desu.', vi: 'Em đi ngắm tuyết ạ. Em cũng muốn trượt tuyết.' },
        { who: 'Giám khảo', role: 'examiner', text: '{今|いま}、{何|なに}がいちばんほしいですか。', ro: 'Ima, nani ga ichiban hoshii desu ka.', vi: 'Bây giờ bạn muốn có gì nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: '{時間|じかん}がほしいです。{毎日|まいにち}とてもいそがしいですから。', ro: 'Jikan ga hoshii desu. Mainichi totemo isogashii desu kara.', vi: 'Em muốn có thời gian ạ. Vì ngày nào cũng rất bận.' },
        { who: 'Giám khảo', role: 'examiner', text: 'しょうらい、{何|なに}になりたいですか。', ro: 'Shōrai, nani ni naritai desu ka.', vi: 'Sau này bạn muốn trở thành gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'つうやくになりたいです。{日本|にほん}とベトナムではたらきたいです。', ro: 'Tsūyaku ni naritai desu. Nihon to Betonamu de hatarakitai desu.', vi: 'Em muốn trở thành phiên dịch. Em muốn làm việc ở Nhật và Việt Nam.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **どこか** → đáp **はい** trước rồi nêu tên nơi.',
        'Khung nói về kế hoạch, dùng được mãi: **[nơi]へ{行|い}きたいです。[việc]に{行|い}きます。[lý do]から。**',
        'Giám khảo là người trên, nên **bạn đừng hỏi lại** bằng たいですか. Nếu muốn hỏi, dùng **どこがいいですか** hoặc **どうですか**.',
        'Muốn mà không làm được: **～たいですが、{時間|じかん}がありません**. Một câu dùng cho mọi việc.',
      ],
    },
    {
      t: 'speak',
      id: 'b13-noi-ghi-am',
      part: '1',
      questions: [
        'いま、なにが いちばん ほしい ですか。',
        'やすみに どこへ いきたい ですか。なにを しに いきますか。',
        'きょうの ばん、なにが たべたい ですか。',
        'せんしゅうの しゅうまつ、どこかへ いきましたか。',
        'しょうらい、なにに なりたい ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b13-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 13 — dịch, chọn ほしい hay たい, ghép câu, đọc hiểu',
  goal: 'Tự viết câu muốn có, muốn làm, đi để làm gì; đọc hiểu bài viết về ước mơ của Mike.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được; が hay を trước たい đều được).',
        '**Trắc nghiệm** 12 câu: ほしい hay たい, chia たい, trợ từ, mục đích に, {何|なに}か hay {何|なに}も.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Ước mơ của tôi" của Mike.',
      ],
    },
    {
      t: 'quiz',
      id: 'b13-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N が ほしいです · V たいです／たくないです／たかったです · [nơi] へ V に 行きます · N に 行きます · 何か・どこか',
      items: [
        { q: 'Tôi muốn có xe đạp mới.', answers: ans('{新|あたら}しいじてんしゃがほしいです。', 'わたしは{新|あたら}しいじてんしゃがほしいです。'), hint: '新しい, じてんしゃ, ほしい', why: 'ほしい đi với が.' },
        { q: 'Tôi muốn uống nước lạnh.', answers: ans('つめたい{水|みず}が{飲|の}みたいです。', 'つめたい{水|みず}を{飲|の}みたいです。'), hint: 'つめたい, 水, 飲みます' },
        { q: 'Tôi muốn gặp gia đình.', answers: ans('かぞくに{会|あ}いたいです。', 'わたしはかぞくに{会|あ}いたいです。'), hint: 'かぞく, 会います', why: '{会|あ}います đi với に.' },
        { q: 'Hôm nay tôi không muốn đi học (đến trường).', answers: ans('{今日|きょう}は{学校|がっこう}へ{行|い}きたくないです。', '{今日|きょう}{学校|がっこう}へ{行|い}きたくないです。', 'わたしは{今日|きょう}{学校|がっこう}へ{行|い}きたくないです。'), hint: '今日, 学校, 行きます' },
        { q: 'Hôm qua tôi đã muốn đi, nhưng bận.', answers: ans('きのう{行|い}きたかったですが、いそがしかったです。', 'きのうは{行|い}きたかったですが、いそがしかったです。'), hint: 'きのう, 行きます, いそがしい', why: 'Hai vế đều ở quá khứ.' },
        { q: 'Tôi ra ga đón bạn.', answers: ans('えきへ{友|とも}だちをむかえに{行|い}きます。', '{友|とも}だちをえきへむかえに{行|い}きます。'), hint: 'えき, 友だち, むかえます' },
        { q: 'Tôi đi thư viện trả sách.', answers: ans('としょかんへ{本|ほん}をかえしに{行|い}きます。', '{本|ほん}をとしょかんへかえしに{行|い}きます。'), hint: 'としょかん, 本, かえします' },
        { q: 'Chủ nhật tôi đi mua sắm với mẹ.', answers: ans('にちようびに{母|はは}と{買|か}いものに{行|い}きます。', 'にちようび{母|はは}と{買|か}いものに{行|い}きます。', 'にちようびに{母|はは}と{買|か}いものしに{行|い}きます。'), hint: 'にちようび, 母, 買いもの' },
        { q: 'Tôi muốn ăn gì đó.', answers: ans('{何|なに}か{食|た}べたいです。', '{何|なに}かを{食|た}べたいです。'), hint: '何か, 食べます' },
        { q: 'Tôi không muốn đi đâu cả.', answers: ans('どこへも{行|い}きたくないです。', 'どこにも{行|い}きたくないです。'), hint: 'どこへも, 行きます', why: 'どこへも + phủ định.' },
        { q: 'Sau này tôi muốn trở thành phiên dịch.', answers: ans('しょうらい、つうやくになりたいです。', 'しょうらい、わたしはつうやくになりたいです。'), hint: 'しょうらい, つうやく, なります' },
        { q: 'Bạn tới nhà tôi chơi không?', answers: ans('うちへあそびに{来|き}ませんか。', 'わたしのうちへあそびに{来|き}ませんか。'), hint: 'うち, あそびます, 来ませんか', why: 'Lời rủ → ～ませんか.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'あたたかいコートが ___ です。', options: ['したい', '{買|か}い', 'なりたい', 'ほしい'], correct: 3, why: 'Muốn **có** đồ vật → ほしい, đi với が.' },
        { q: 'つかれました。はやく ___ です。', options: ['ねたい', 'ねますたい', 'ねほしい', 'ねるたい'], correct: 0, why: 'Muốn làm → bỏ ます + たい.' },
        { q: 'おなかがいっぱいです。もう{何|なに}も ___ です。', options: ['{食|た}べたい', '{食|た}べたかった', '{食|た}べたくない', '{食|た}べましょう'], correct: 2, why: '{何|なに}も + phủ định; no rồi nên không muốn ăn → {食|た}べたくない.' },
        { q: '{子|こ}どものとき、いしゃに ___ です。', options: ['なりたいでした', 'なりたかった', 'なりましたたい', 'なりたくて'], correct: 1, why: 'Chuyện hồi nhỏ → たかったです.' },
        { q: 'ゆうびんきょくへきってを ___ {行|い}きます。', options: ['{買|か}いますに', '{買|か}いで', '{買|か}いに', '{買|か}いものを'], correct: 2, why: 'Đi để mua tem → {買|か}いに{行|い}きます.' },
        { q: 'しょくどう ___ ひるごはんを{食|た}べに{行|い}きます。', options: ['へ', 'で', 'を', 'が'], correct: 0, why: 'Có {行|い}きます → đích đến, dùng へ. で chỉ dùng khi động từ chính là {食|た}べます.' },
        { q: '{来月|らいげつ}、{京都|きょうと}へりょこう ___ {行|い}きます。', options: ['を', 'に', 'で', 'が'], correct: 1, why: 'Danh từ chỉ việc + に{行|い}きます.' },
        { q: '{8時|はちじ}にうち ___ {出|で}ます。', options: ['に', 'で', 'へ', 'を'], correct: 3, why: 'Rời khỏi một nơi → を{出|で}ます.' },
        { q: 'ちょっとさむいですね。どこか ___ {入|はい}りましょう。', options: ['に', 'を', 'で', 'が'], correct: 0, why: 'Vào trong → に{入|はい}ります; trợ từ đứng sau どこか.' },
        { q: '「{何|なに}か{食|た}べますか。」「いいえ、___。」', options: ['{何|なに}か{食|た}べません', '{何|なに}も{食|た}べます', '{何|なに}も{食|た}べません', '{何|なに}を{食|た}べます'], correct: 2, why: 'Không gì cả → {何|なに}も + phủ định.' },
        { q: '「{何|なに}にしますか。」「わたしはうどん ___。」', options: ['がします', 'にします', 'になります', 'をほしいです'], correct: 1, why: 'Chọn món → ～にします.' },
        { q: 'ランさん、いっしょにコンサートに ___。', options: ['{行|い}きたいですか', 'ほしいですか', 'なりませんか', '{行|い}きませんか'], correct: 3, why: 'Rủ bạn → ～ませんか. Hỏi たいですか chỉ là hỏi ý muốn, chưa phải lời rủ.' },
      ],
    },
    {
      t: 'build',
      id: 'b13-bt-ghep',
      title: 'Ghép câu — muốn gì, đi để làm gì',
      items: [
        { vi: 'Tôi muốn sống ở thành phố yên tĩnh.', chips: ['しずかな', 'まち', 'に', 'すみたいです。', 'で'], answer: ['しずかな', 'まち', 'に', 'すみたいです。'], ro: 'Shizuka na machi ni sumitai desu.' },
        { vi: 'Sáng nay tôi không muốn dậy.', chips: ['けさは', 'おきたくなかった', 'です。', 'おきませんでした。'], answer: ['けさは', 'おきたくなかった', 'です。'], ro: 'Kesa wa okitakunakatta desu.' },
        { vi: 'Tôi muốn đi du lịch với bạn.', chips: ['{友|とも}だちと', 'りょこう', 'に', '{行|い}きたいです。', 'を'], answer: ['{友|とも}だちと', 'りょこう', 'に', '{行|い}きたいです。'], ro: 'Tomodachi to ryokō ni ikitai desu.' },
        { vi: 'Tôi về nhà ăn trưa.', chips: ['うちへ', 'ひるごはんを', '{食|た}べに', 'かえります。', '{食|た}べます'], answer: ['うちへ', 'ひるごはんを', '{食|た}べに', 'かえります。'], alt: [['ひるごはんを', '{食|た}べに', 'うちへ', 'かえります。']], ro: 'Uchi e hirugohan o tabe ni kaerimasu.' },
        { vi: 'Sắp tới kỳ nghỉ đông rồi.', chips: ['もうすぐ', 'ふゆ{休|やす}み', 'です。', 'でした。'], answer: ['もうすぐ', 'ふゆ{休|やす}み', 'です。'], ro: 'Mōsugu fuyuyasumi desu.' },
        { vi: 'Uống gì đó lạnh không?', chips: ['{何|なに}か', 'つめたい', 'ものを', '{飲|の}みませんか。', '{何|なに}も'], answer: ['{何|なに}か', 'つめたい', 'ものを', '{飲|の}みませんか。'], ro: 'Nanika tsumetai mono o nomimasen ka.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — ぼくのゆめ (Ước mơ của tôi)',
      intro: 'Mike viết bài nộp cho cô Yamada. Đọc rồi trả lời câu hỏi. Từ mới: **はじめ** = lúc đầu · **しゃしんか** = nhiếp ảnh gia.',
      paras: [
        { label: '1', text: 'ぼくはアメリカから{来|き}ました。{日本|にほん}へ{日本語|にほんご}をべんきょうしに{来|き}ました。はじめは{日本|にほん}のアニメがすきでしたから、{来|き}たかったです。' },
        { label: '2', text: '{今|いま}はしゃしんがいちばんすきです。しゅうまつはよく{山|やま}やうみへしゃしんをとりに{行|い}きます。{先週|せんしゅう}はかまくらへ{行|い}きました。{空|そら}がとてもきれいでした。' },
        { label: '3', text: '{今|いま}、{新|あたら}しいカメラがほしいです。でも、いいカメラはとても{高|たか}いです。ですから、{毎週|まいしゅう}{三|さん}かいコンビニでアルバイトをします。ときどき、{行|い}きたくないです。でも、カメラがほしいですから、{休|やす}みません。' },
        { label: '4', text: 'しょうらい、しゃしんかになりたいです。{日本|にほん}の{古|ふる}いまちのしゃしんをとりたいです。{国|くに}のかぞくにも見せたいです。それがぼくのゆめです。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Tôi đến từ Mỹ. Tôi đến Nhật để học tiếng Nhật. Lúc đầu tôi muốn đến vì thích phim hoạt hình Nhật.',
        '**2**: Bây giờ tôi thích chụp ảnh nhất. Cuối tuần tôi hay đi núi, đi biển chụp ảnh. Tuần trước tôi đi Kamakura. Bầu trời rất đẹp.',
        '**3**: Bây giờ tôi muốn có máy ảnh mới. Nhưng máy ảnh tốt rất đắt. Vì vậy mỗi tuần tôi làm thêm ở cửa hàng tiện lợi ba buổi. Thỉnh thoảng tôi không muốn đi. Nhưng vì muốn có máy ảnh nên tôi không nghỉ.',
        '**4**: Sau này tôi muốn trở thành nhiếp ảnh gia. Tôi muốn chụp ảnh những thành phố cổ của Nhật. Tôi cũng muốn cho gia đình ở quê xem. Đó là ước mơ của tôi.',
        'Từ mới: **ですから** (đầu câu) = vì vậy · **見せます** = cho xem (Bài 14).',
      ],
    },
    {
      t: 'mcq',
      id: 'b13-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Lúc đầu, vì sao Mike muốn đến Nhật?', options: ['Vì thích phim hoạt hình Nhật', 'Vì muốn chụp ảnh', 'Vì có bạn ở Nhật', 'Vì muốn làm ở cửa hàng tiện lợi'], correct: 0, why: 'はじめは{日本|にほん}のアニメがすきでしたから、{来|き}たかったです.' },
        { q: 'Cuối tuần Mike hay đi núi, đi biển để làm gì?', options: ['Bơi', 'Chụp ảnh', 'Làm thêm', 'Gặp gia đình'], correct: 1, why: 'しゃしんをとりに{行|い}きます.' },
        { q: 'Vì sao Mike đi làm thêm?', options: ['Để về nước', 'Để học đại học', 'Để mua máy ảnh mới', 'Để đi du lịch Kyoto'], correct: 2, why: '{新|あたら}しいカメラがほしいです。…{高|たか}いです。ですから、…アルバイトをします.' },
        { q: 'Mike muốn trở thành gì?', options: ['Giáo viên tiếng Nhật', 'Nhân viên cửa hàng', 'Họa sĩ hoạt hình', 'Nhiếp ảnh gia'], correct: 3, why: 'しゃしんかになりたいです.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Mike đã mua được máy ảnh mới', 'Tuần nào Mike cũng nghỉ làm ba buổi', 'Có lúc Mike ngại đi làm nhưng vẫn đi', 'Mike chưa từng tới Kamakura'], correct: 2, why: 'ときどき、{行|い}きたくないです。でも…{休|やす}みません. {三|さん}かい là số buổi **làm**, và tuần trước Mike đã đi Kamakura.' },
      ],
    },
  ],
};

export const BAI_13: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
