/**
 * KHOÁ JP · Bài 10 — Có ở đâu: N が あります／います, N は [nơi] に あります, từ chỉ vị trí
 * (上・下・中・外・まえ・うしろ・みぎ・ひだり・となり・あいだ・ちかく), N1 や N2, sự kiện で (29/12/2026).
 * Bài cuối CHẶNG 2 ⇒ có thêm mục b10-kiem-tra (kiểm tra Bài 6–10).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc, đề kiểm tra).
 * Nối tiếp Bài 3 (N は ここです) và Bài 6 (で nơi hành động): thêm に nơi tồn tại.
 *
 * Chữ viết: chữ Hán N5 có furigana ({上|うえ}, {中|なか}, {間|あいだ}, {東京|とうきょう});
 * từ có chữ ngoài N5 viết kana (となり, ちかく, はこ, えき).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん (chủ nhà trọ, nam, vai b).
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
  id: 'b10-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: どこに ありますか・時間が ありますか',
  goal: 'Nói đồ vật, con người đang ở đâu; hỏi và chỉ chỗ quanh nhà ga; nói mình có thời gian, có hẹn hay không.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 10 — hôm nay học gì',
      items: [
        '**あります**: có, ở (đồ vật, cây cối, việc) · **います**: có, ở (người, con vật).',
        '**[nơi] に N が あります／います** = ở [nơi] có N.',
        '**N は [nơi] に あります／います** = N (thì) ở [nơi].',
        '**N の {上|うえ}／{下|した}／{中|なか}／となり** = trên / dưới / trong / cạnh N. Danh từ mốc đứng **trước**, từ chỉ vị trí đứng **sau**.',
        '**{時間|じかん}があります** = có thời gian · **やくそくがあります** = có hẹn.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 10 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Lan mất chìa khoá', 'Hỏi và nói đồ vật nằm ở đâu trong phòng.', 'N は どこに ありますか, つくえの {上|うえ}に あります'],
        ['2. Hỏi chủ nhà trọ', 'Hỏi gần đây có gì; hiểu lời chỉ chỗ có mốc.', 'この ちかくに ～が ありますか, A と B の {間|あいだ}'],
        ['3. Mike rủ đi lễ hội', 'Nói có thời gian hay bận; hẹn chỗ gặp.', '{時間|じかん}が ありますか, こうえんで おまつりが あります'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: tiếng Việt nói "**trên** bàn", từ vị trí đứng trước. Tiếng Nhật nói "bàn **の** trên": **つくえの{上|うえ}**. Trong bài này, hãy luôn dựng câu theo ba bước: **mốc** (つくえ) → **の + vị trí** (の{上|うえ}) → **に**.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Chìa khoá đâu rồi: かぎはどこにありますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai ở ký túc xá, Lan sắp đi học thì không thấy chìa khoá. Kim ở phòng bên sang giúp.',
    },
    {
      t: 'dialogue',
      title: 'Ở phòng Lan',
      lines: [
        { who: 'キム', role: 'c', text: 'ランさん、どうしましたか。', ro: 'Ran-san, dō shimashita ka.', vi: 'Lan ơi, sao vậy?' },
        { who: 'ラン', role: 'a', text: 'かぎがありません。', ro: 'Kagi ga arimasen.', vi: 'Mình không thấy chìa khoá.' },
        { who: 'キム', role: 'c', text: 'つくえの{上|うえ}にありませんか。', ro: 'Tsukue no ue ni arimasen ka.', vi: 'Không có trên bàn à?' },
        { who: 'ラン', role: 'a', text: 'つくえの{上|うえ}に{本|ほん}やノートがあります。でも、かぎはありません。', ro: 'Tsukue no ue ni hon ya nōto ga arimasu. Demo, kagi wa arimasen.', vi: 'Trên bàn có sách, vở các thứ. Nhưng chìa khoá thì không.' },
        { who: 'キム', role: 'c', text: 'かばんの{中|なか}は？', ro: 'Kaban no naka wa?', vi: 'Trong cặp thì sao?' },
        { who: 'ラン', role: 'a', text: 'かばんの{中|なか}にもありません。', ro: 'Kaban no naka ni mo arimasen.', vi: 'Trong cặp cũng không có.' },
        { who: 'キム', role: 'c', text: 'あ、ベッドの{下|した}にありますよ。', ro: 'A, beddo no shita ni arimasu yo.', vi: 'A, ở dưới giường kìa.' },
        { who: 'ラン', role: 'a', text: 'あ、ありました！ありがとうございます。', ro: 'A, arimashita! Arigatō gozaimasu.', vi: 'A, đây rồi! Cảm ơn bạn.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どうしましたか** = có chuyện gì vậy. Câu hỏi thăm khi thấy ai đó có vẻ gặp rắc rối.',
        '**かぎがありません**: lần đầu nhắc tới thì dùng **が**. Về sau chìa khoá thành đề tài chung nên thành **かぎは**ありません.',
        '**{本|ほん}やノート** = sách, vở **và vài thứ nữa**. Nếu là {本|ほん}**と**ノート thì chỉ có đúng hai thứ đó.',
        '**{中|なか}にも** = "ở trong … **cũng**". も đứng sau に.',
        '**ありました！** Dạng quá khứ của あります, dùng lúc **vừa tìm ra**: "đây rồi!".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'どうしましたか。', ro: 'Dō shimashita ka.', vi: 'Có chuyện gì vậy?' },
        { en: 'かぎがありません。', ro: 'Kagi ga arimasen.', vi: 'Tôi không thấy chìa khoá.' },
        { en: 'つくえの{上|うえ}に{本|ほん}やノートがあります。', ro: 'Tsukue no ue ni hon ya nōto ga arimasu.', vi: 'Trên bàn có sách, vở các thứ.' },
        { en: 'かばんの{中|なか}にもありません。', ro: 'Kaban no naka ni mo arimasen.', vi: 'Trong cặp cũng không có.' },
        { en: 'ベッドの{下|した}にあります。', ro: 'Beddo no shita ni arimasu.', vi: 'Ở dưới giường.' },
        { en: 'あ、ありました！', ro: 'A, arimashita!', vi: 'A, đây rồi!' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Quanh nhà ga: このちかくにありますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan cần gửi thư về nhà nên hỏi ông Suzuki, chủ nhà trọ, chỗ có bưu điện. Ông Suzuki lấy những toà nhà Lan đã biết làm mốc.',
    },
    {
      t: 'dialogue',
      title: 'Trước nhà trọ',
      lines: [
        { who: 'ラン', role: 'a', text: 'すずきさん、このちかくにゆうびんきょくがありますか。', ro: 'Suzuki-san, kono chikaku ni yūbinkyoku ga arimasu ka.', vi: 'Bác Suzuki ơi, gần đây có bưu điện không ạ?' },
        { who: 'すずき', role: 'b', text: 'ええ、ありますよ。えきの{前|まえ}に{大|おお}きいスーパーがありますね。', ro: 'Ē, arimasu yo. Eki no mae ni ōkii sūpā ga arimasu ne.', vi: 'Có chứ. Trước ga có cái siêu thị lớn nhỉ.' },
        { who: 'ラン', role: 'a', text: 'はい。', ro: 'Hai.', vi: 'Vâng ạ.' },
        { who: 'すずき', role: 'b', text: 'ゆうびんきょくはスーパーとぎんこうの{間|あいだ}にあります。', ro: 'Yūbinkyoku wa sūpā to ginkō no aida ni arimasu.', vi: 'Bưu điện nằm giữa siêu thị và ngân hàng.' },
        { who: 'ラン', role: 'a', text: 'スーパーとぎんこうの{間|あいだ}ですね。パンやもえきのちかくにありますか。', ro: 'Sūpā to ginkō no aida desu ne. Pan\'ya mo eki no chikaku ni arimasu ka.', vi: 'Giữa siêu thị và ngân hàng ạ. Tiệm bánh mì cũng ở gần ga ạ?' },
        { who: 'すずき', role: 'b', text: 'パンやはえきの{北口|きたぐち}にあります。コンビニのとなりです。', ro: 'Pan\'ya wa eki no kitaguchi ni arimasu. Konbini no tonari desu.', vi: 'Tiệm bánh mì ở cửa bắc nhà ga. Cạnh cửa hàng tiện lợi.' },
        { who: 'ラン', role: 'a', text: '{分|わ}かりました。ありがとうございます。', ro: 'Wakarimashita. Arigatō gozaimasu.', vi: 'Cháu rõ rồi ạ. Cháu cảm ơn bác.' },
        { who: 'すずき', role: 'b', text: 'いいえ。いってらっしゃい。', ro: 'Iie. Itterasshai.', vi: 'Không có gì. Cháu đi nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**このちかくに～がありますか** là câu hỏi đường hữu ích nhất: "gần đây có … không?". Hỏi **có hay không** thì dùng **が**.',
        '**えきの{前|まえ}に{大|おお}きいスーパーがありますね**: ね ở cuối để xác nhận cả hai cùng biết chỗ đó. Người Nhật hay chỉ đường bằng mốc quen.',
        '**AとBの{間|あいだ}** = giữa A và B. Hai mốc nối bằng **と**, rồi mới tới の{間|あいだ}.',
        '**{北口|きたぐち}** (きたぐち) = cửa bắc. Ga lớn ở Nhật chia cửa ra theo hướng.',
        '**コンビニのとなりです**: có thể thay にあります bằng **です** khi hai bên đã biết đang nói vị trí.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'このちかくにゆうびんきょくがありますか。', ro: 'Kono chikaku ni yūbinkyoku ga arimasu ka.', vi: 'Gần đây có bưu điện không?' },
        { en: 'えきの{前|まえ}にスーパーがあります。', ro: 'Eki no mae ni sūpā ga arimasu.', vi: 'Trước ga có siêu thị.' },
        { en: 'ゆうびんきょくはスーパーとぎんこうの{間|あいだ}にあります。', ro: 'Yūbinkyoku wa sūpā to ginkō no aida ni arimasu.', vi: 'Bưu điện nằm giữa siêu thị và ngân hàng.' },
        { en: 'パンやはえきの{北口|きたぐち}にあります。', ro: 'Pan\'ya wa eki no kitaguchi ni arimasu.', vi: 'Tiệm bánh mì ở cửa bắc nhà ga.' },
        { en: 'コンビニのとなりです。', ro: 'Konbini no tonari desu.', vi: 'Cạnh cửa hàng tiện lợi.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Rủ đi lễ hội: どようび、{時間|じかん}がありますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike rủ Lan đi lễ hội. Trước khi rủ, Mike hỏi Lan **có thời gian** không. Để ý hai chữ で và に trong cùng một câu chuyện.',
    },
    {
      t: 'dialogue',
      title: 'Sau giờ học',
      lines: [
        { who: 'マイク', role: 'b', text: 'ランさん、どようびは{時間|じかん}がありますか。', ro: 'Ran-san, doyōbi wa jikan ga arimasu ka.', vi: 'Lan ơi, thứ Bảy bạn có thời gian không?' },
        { who: 'ラン', role: 'a', text: 'どようびはアルバイトがあります。どうしてですか。', ro: 'Doyōbi wa arubaito ga arimasu. Dōshite desu ka.', vi: 'Thứ Bảy mình có ca làm thêm. Sao vậy?' },
        { who: 'マイク', role: 'b', text: '{大|おお}きいこうえんでおまつりがあります。', ro: 'Ōkii kōen de omatsuri ga arimasu.', vi: 'Có lễ hội ở công viên lớn.' },
        { who: 'ラン', role: 'a', text: 'いいですね。にちようびにもありますか。', ro: 'Ii desu ne. Nichiyōbi ni mo arimasu ka.', vi: 'Hay quá. Chủ nhật cũng có à?' },
        { who: 'マイク', role: 'b', text: 'ええ、ありますよ。{食|た}べものの{店|みせ}やゲームの{店|みせ}がたくさんあります。', ro: 'Ē, arimasu yo. Tabemono no mise ya gēmu no mise ga takusan arimasu.', vi: 'Ừ, có chứ. Có nhiều hàng ăn, hàng trò chơi lắm.' },
        { who: 'ラン', role: 'a', text: 'にちようびはやくそくがありません。いっしょに{行|い}きましょう。', ro: 'Nichiyōbi wa yakusoku ga arimasen. Isshoni ikimashō.', vi: 'Chủ nhật mình không có hẹn. Cùng đi đi.' },
        { who: 'マイク', role: 'b', text: 'じゃ、{10時|じゅうじ}に{東京|とうきょう}えきの{南口|みなみぐち}で{会|あ}いましょう。', ro: 'Ja, jūji ni Tōkyō-eki no minamiguchi de aimashō.', vi: 'Vậy 10 giờ gặp ở cửa nam ga Tokyo nhé.' },
        { who: 'ラン', role: 'a', text: 'はい。キムさんも{日本|にほん}のおまつりがすきですから、キムさんにも{話|はな}しますね。', ro: 'Hai. Kimu-san mo Nihon no omatsuri ga suki desu kara, Kimu-san ni mo hanashimasu ne.', vi: 'Ừ. Kim cũng thích lễ hội Nhật nên mình sẽ nói cả với Kim nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{時間|じかん}がありますか** là câu dạo đầu nhẹ nhàng trước khi rủ. Người được hỏi còn đường từ chối.',
        '**アルバイトがあります**: việc, lịch, cuộc hẹn đều dùng **あります**.',
        '**こうえんでおまつりがあります**: lễ hội là **sự kiện diễn ra**, nên nơi đi với **で**. Nếu là "ở công viên có cây to" thì mới là こうえん**に**.',
        '**{南口|みなみぐち}で{会|あ}いましょう**: {会|あ}います là hành động nên nơi đi với **で** như Bài 6.',
        '**{東京|とうきょう}えき**: từ bài này, とうきょう viết là **{東京|とうきょう}**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'どようびは{時間|じかん}がありますか。', ro: 'Doyōbi wa jikan ga arimasu ka.', vi: 'Thứ Bảy bạn có thời gian không?' },
        { en: 'アルバイトがあります。', ro: 'Arubaito ga arimasu.', vi: 'Tôi có ca làm thêm.' },
        { en: 'こうえんでおまつりがあります。', ro: 'Kōen de omatsuri ga arimasu.', vi: 'Có lễ hội ở công viên.' },
        { en: 'にちようびはやくそくがありません。', ro: 'Nichiyōbi wa yakusoku ga arimasen.', vi: 'Chủ nhật tôi không có hẹn.' },
        { en: '{東京|とうきょう}えきの{南口|みなみぐち}で{会|あ}いましょう。', ro: 'Tōkyō-eki no minamiguchi de aimashō.', vi: 'Gặp nhau ở cửa nam ga Tokyo nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Dùng あります cho người: ~~{友|とも}だちがあります~~ → **{友|とも}だちがいます**.',
        'Đặt từ vị trí trước như tiếng Việt: ~~{上|うえ}のつくえに~~ (cái bàn phía trên) → **つくえの{上|うえ}に**.',
        'Quên の: ~~つくえ{上|うえ}に~~ → **つくえの{上|うえ}に**.',
        'Dùng で cho chỗ để đồ: ~~つくえの{上|うえ}でかぎがあります~~ → **つくえの{上|うえ}に**.',
        'Dịch "ở đâu" thành どこで với あります: ~~かぎはどこでありますか~~ → **どこにありますか**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b10-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: có và ở, vị trí, đồ trong phòng, quanh nhà ga',
  goal: 'Nhớ 48 từ: あります／います, 12 từ chỉ vị trí, 4 hướng, đồ đạc trong phòng, nơi quanh ga và những thứ mình "có".',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '6 nhóm: **có, ở**, **vị trí**, **trong phòng**, **ngoài phố và hướng**, **những thứ mình "có"**, **từ nối và câu nói**.',
        'Mọi từ chỉ vị trí ở nhóm 2 đều là **danh từ**, nên nối với mốc bằng **の**: えき**の**{前|まえ}, はこ**の**{中|なか}.',
        'Học vị trí theo **cặp**: {上|うえ} ↔ {下|した}, {中|なか} ↔ {外|そと}, {前|まえ} ↔ {後|うし}ろ, {右|みぎ} ↔ {左|ひだり}.',
      ],
    },
    { t: 'h', text: '1. Có, ở' },
    {
      t: 'vocab',
      items: [
        { w: 'あります', pos: 'động từ nhóm I', ipa: 'arimasu', vi: 'có, ở (đồ vật, cây, việc)', ex: 'つくえの{上|うえ}にとけいがあります。', exRo: 'Tsukue no ue ni tokei ga arimasu.', exVi: 'Trên bàn có đồng hồ.', more: '⚠️ Phủ định là **ありません**. Cây cối cũng dùng あります.' },
        { w: 'います', pos: 'động từ nhóm II', ipa: 'imasu', vi: 'có, ở (người, con vật)', ex: 'へやにねこがいます。', exRo: 'Heya ni neko ga imasu.', exVi: 'Trong phòng có con mèo.', more: 'Dùng cho thứ **tự cử động được**. Phủ định: いません.' },
      ],
    },
    { t: 'h', text: '2. Vị trí' },
    {
      t: 'vocab',
      items: [
        { w: '{上|うえ}', pos: 'danh từ', ipa: 'ue', vi: 'trên, phía trên', ex: 'テーブルの{上|うえ}に{花|はな}があります。', exRo: 'Tēburu no ue ni hana ga arimasu.', exVi: 'Trên bàn có hoa.', more: '{上|うえ} Hán Việt **THƯỢNG**. Gặp trong {上手|じょうず} ở Bài 9.' },
        { w: '{下|した}', pos: 'danh từ', ipa: 'shita', vi: 'dưới, phía dưới', ex: 'いすの{下|した}にねこがいます。', exRo: 'Isu no shita ni neko ga imasu.', exVi: 'Dưới ghế có con mèo.', more: '{下|した} Hán Việt **HẠ**.' },
        { w: '{中|なか}', pos: 'danh từ', ipa: 'naka', vi: 'trong, bên trong', ex: 'れいぞうこの{中|なか}に{水|みず}があります。', exRo: 'Reizōko no naka ni mizu ga arimasu.', exVi: 'Trong tủ lạnh có nước.', more: '{中|なか} Hán Việt **TRUNG**. Cùng chữ với {中国|ちゅうごく}.' },
        { w: '{外|そと}', pos: 'danh từ', ipa: 'soto', vi: 'ngoài, bên ngoài', ex: '{店|みせ}の{外|そと}にいぬがいます。', exRo: 'Mise no soto ni inu ga imasu.', exVi: 'Bên ngoài cửa hàng có con chó.', more: '{外|そと} Hán Việt **NGOẠI** (như "ngoại quốc").' },
        { w: '{前|まえ}', pos: 'danh từ', ipa: 'mae', vi: 'trước, phía trước', ex: 'えきの{前|まえ}で{会|あ}いましょう。', exRo: 'Eki no mae de aimashō.', exVi: 'Gặp nhau trước ga nhé.', more: '{前|まえ} Hán Việt **TIỀN**. Gặp ở {午前|ごぜん}, {名前|なまえ}.' },
        { w: '{後|うし}ろ', pos: 'danh từ', ipa: 'ushiro', vi: 'sau, phía sau', ex: '{先生|せんせい}の{後|うし}ろにまどがあります。', exRo: 'Sensei no ushiro ni mado ga arimasu.', exVi: 'Phía sau cô giáo có cửa sổ.', more: '後 Hán Việt **HẬU**. Gặp ở {午後|ごご}, đọc ご.' },
        { w: '{右|みぎ}', pos: 'danh từ', ipa: 'migi', vi: 'phải, bên phải', ex: 'ぎんこうはえきの{右|みぎ}にあります。', exRo: 'Ginkō wa eki no migi ni arimasu.', exVi: 'Ngân hàng ở bên phải nhà ga.', more: '{右|みぎ} Hán Việt **HỮU**.' },
        { w: '{左|ひだり}', pos: 'danh từ', ipa: 'hidari', vi: 'trái, bên trái', ex: 'ドアの{左|ひだり}に{電話|でんわ}があります。', exRo: 'Doa no hidari ni denwa ga arimasu.', exVi: 'Bên trái cửa có điện thoại.', more: '{左|ひだり} Hán Việt **TẢ**.' },
        { w: 'となり', pos: 'danh từ', ipa: 'tonari', vi: 'bên cạnh (kế sát, cùng loại)', ex: 'キムさんのへやはわたしのへやのとなりです。', exRo: 'Kimu-san no heya wa watashi no heya no tonari desu.', exVi: 'Phòng Kim cạnh phòng tôi.', more: 'Hai nhà, hai người, hai cửa hàng kề nhau. Gặp ở Bài 3.' },
        { w: 'よこ', pos: 'danh từ', ipa: 'yoko', vi: 'bên hông, bên cạnh', ex: 'ベッドのよこにつくえがあります。', exRo: 'Beddo no yoko ni tsukue ga arimasu.', exVi: 'Cạnh giường có cái bàn.', more: 'Dùng được cả khi hai thứ **khác loại** (giường và bàn).' },
        { w: '{間|あいだ}', pos: 'danh từ', ipa: 'aida', vi: 'ở giữa (hai mốc)', ex: 'スーパーとぎんこうの{間|あいだ}にあります。', exRo: 'Sūpā to ginkō no aida ni arimasu.', exVi: 'Nằm giữa siêu thị và ngân hàng.', more: '{間|あいだ} Hán Việt **GIAN**. Cùng chữ với {時間|じかん}.' },
        { w: 'ちかく', pos: 'danh từ', ipa: 'chikaku', vi: 'gần, chỗ gần', ex: '{学校|がっこう}のちかくにこうえんがあります。', exRo: 'Gakkō no chikaku ni kōen ga arimasu.', exVi: 'Gần trường có công viên.', more: 'Từ tính từ ちかい. ⚠️ ちかく**の**{店|みせ}, không nói ~~ちかくな{店|みせ}~~.' },
      ],
    },
    { t: 'h', text: '3. Trong phòng' },
    {
      t: 'vocab',
      items: [
        { w: 'テーブル', pos: 'danh từ', ipa: 'tēburu', vi: 'bàn (ăn, tiếp khách)', ex: 'テーブルの{上|うえ}にケーキがあります。', exRo: 'Tēburu no ue ni kēki ga arimasu.', exVi: 'Trên bàn có bánh kem.', more: 'Bàn học, bàn làm việc là つくえ (Bài 2).' },
        { w: 'ベッド', pos: 'danh từ', ipa: 'beddo', vi: 'giường', ex: 'ベッドの{上|うえ}にねこがいます。', exRo: 'Beddo no ue ni neko ga imasu.', exVi: 'Trên giường có con mèo.', more: '⚠️ ベッ**ド**, đuôi là do, không phải to.' },
        { w: 'れいぞうこ', pos: 'danh từ', ipa: 'reizōko', vi: 'tủ lạnh', ex: 'れいぞうこの{中|なか}に{何|なに}もありません。', exRo: 'Reizōko no naka ni nani mo arimasen.', exVi: 'Trong tủ lạnh không có gì.', more: 'Chữ Hán 冷蔵庫 (LÃNH TÀNG KHỐ).' },
        { w: 'ほんだな', pos: 'danh từ', ipa: 'hondana', vi: 'giá sách', ex: 'ほんだなにじしょがあります。', exRo: 'Hondana ni jisho ga arimasu.', exVi: 'Trên giá sách có từ điển.', more: 'ほん + たな (kệ), た → だ.' },
        { w: 'はこ', pos: 'danh từ', ipa: 'hako', vi: 'hộp, thùng', ex: 'このはこの{中|なか}に{何|なに}がありますか。', exRo: 'Kono hako no naka ni nani ga arimasu ka.', exVi: 'Trong cái hộp này có gì?', more: 'Chữ Hán 箱.' },
        { w: 'まど', pos: 'danh từ', ipa: 'mado', vi: 'cửa sổ', ex: 'まどの{外|そと}にさくらがあります。', exRo: 'Mado no soto ni sakura ga arimasu.', exVi: 'Ngoài cửa sổ có cây anh đào.', more: 'Chữ Hán 窓 (SONG).' },
        { w: 'ドア', pos: 'danh từ', ipa: 'doa', vi: 'cửa ra vào', ex: 'ドアの{前|まえ}にだれがいますか。', exRo: 'Doa no mae ni dare ga imasu ka.', exVi: 'Ai ở trước cửa vậy?', more: 'Tiếng Anh *door*.' },
        { w: 'かべ', pos: 'danh từ', ipa: 'kabe', vi: 'tường', ex: 'かべにえがあります。', exRo: 'Kabe ni e ga arimasu.', exVi: 'Trên tường có bức tranh.', more: 'Chữ Hán 壁 (BÍCH). Vật treo trên tường: かべ**に**, không cần {上|うえ}.' },
      ],
    },
    { t: 'h', text: '4. Ngoài phố và bốn hướng' },
    {
      t: 'vocab',
      items: [
        { w: '{木|き}', pos: 'danh từ', ipa: 'ki', vi: 'cây', ex: 'こうえんに{大|おお}きい{木|き}があります。', exRo: 'Kōen ni ōkii ki ga arimasu.', exVi: 'Trong công viên có cây to.', more: '木 Hán Việt **MỘC**, gặp trong もくようび. ⚠️ Cây dùng **あります**.' },
        { w: 'たてもの', pos: 'danh từ', ipa: 'tatemono', vi: 'toà nhà', ex: 'あの{高|たか}いたてものは{何|なん}ですか。', exRo: 'Ano takai tatemono wa nan desu ka.', exVi: 'Toà nhà cao kia là gì?', more: 'Chữ Hán 建物.' },
        { w: 'アパート', pos: 'danh từ', ipa: 'apāto', vi: 'chung cư nhỏ, căn hộ thuê', ex: 'アパートはえきのちかくです。', exRo: 'Apāto wa eki no chikaku desu.', exVi: 'Căn hộ ở gần ga.', more: 'Nhà thuê 2–3 tầng. Chung cư cao gọi là マンション.' },
        { w: 'パンや', pos: 'danh từ', ipa: 'pan\'ya', vi: 'tiệm bánh mì', ex: 'パンやは{9時|くじ}からです。', exRo: 'Pan\'ya wa kuji kara desu.', exVi: 'Tiệm bánh mì mở từ 9 giờ.', more: '[món] + **や** = cửa hàng bán món đó: {本|ほん}や (hiệu sách), {花|はな}や (tiệm hoa).' },
        { w: 'こうばん', pos: 'danh từ', ipa: 'kōban', vi: 'đồn cảnh sát nhỏ', ex: 'こうばんはどこにありますか。', exRo: 'Kōban wa doko ni arimasu ka.', exVi: 'Đồn cảnh sát ở đâu?', more: 'Có gần hầu hết các ga. Lạc đường thì vào đây hỏi.' },
        { w: 'ポスト', pos: 'danh từ', ipa: 'posuto', vi: 'hòm thư', ex: 'ポストはコンビニの{前|まえ}にあります。', exRo: 'Posuto wa konbini no mae ni arimasu.', exVi: 'Hòm thư ở trước cửa hàng tiện lợi.', more: 'Hòm thư ở Nhật màu đỏ. Gửi thư: てがみを{出|だ}します.' },
        { w: '{東|ひがし}', pos: 'danh từ', ipa: 'higashi', vi: 'phía đông', ex: 'うみはまちの{東|ひがし}にあります。', exRo: 'Umi wa machi no higashi ni arimasu.', exVi: 'Biển ở phía đông thành phố.', more: '{東|ひがし} Hán Việt **ĐÔNG**. Trong {東京|とうきょう} đọc とう.' },
        { w: '{西|にし}', pos: 'danh từ', ipa: 'nishi', vi: 'phía tây', ex: '{山|やま}は{西|にし}にあります。', exRo: 'Yama wa nishi ni arimasu.', exVi: 'Núi ở phía tây.', more: '{西|にし} Hán Việt **TÂY**.' },
        { w: '{南|みなみ}', pos: 'danh từ', ipa: 'minami', vi: 'phía nam', ex: '{南口|みなみぐち}の{前|まえ}にバスがいます。', exRo: 'Minamiguchi no mae ni basu ga imasu.', exVi: 'Trước cửa nam có xe buýt.', more: '{南|みなみ} Hán Việt **NAM**. Cửa nam: {南口|みなみぐち}.' },
        { w: '{北|きた}', pos: 'danh từ', ipa: 'kita', vi: 'phía bắc', ex: 'ハノイはベトナムの{北|きた}にあります。', exRo: 'Hanoi wa Betonamu no kita ni arimasu.', exVi: 'Hà Nội ở phía bắc Việt Nam.', more: '{北|きた} Hán Việt **BẮC**. Cửa bắc: {北口|きたぐち}, đọc きた**ぐ**ち.' },
      ],
    },
    { t: 'h', text: '5. Những thứ mình "có"' },
    {
      t: 'vocab',
      items: [
        { w: '{時間|じかん}', pos: 'danh từ', ipa: 'jikan', vi: 'thời gian', ex: '{今日|きょう}は{時間|じかん}がありません。', exRo: 'Kyō wa jikan ga arimasen.', exVi: 'Hôm nay tôi không có thời gian.', more: 'Đếm "mấy tiếng" cũng dùng từ này: {2時間|にじかん}.' },
        { w: 'やくそく', pos: 'danh từ', ipa: 'yakusoku', vi: 'cuộc hẹn, lời hứa', ex: '{友|とも}だちとやくそくがあります。', exRo: 'Tomodachi to yakusoku ga arimasu.', exVi: 'Tôi có hẹn với bạn.', more: 'Chữ Hán 約束 (ƯỚC THÚC).' },
        { w: 'ようじ', pos: 'danh từ', ipa: 'yōji', vi: 'việc bận, việc riêng', ex: 'すみません、ちょっとようじがあります。', exRo: 'Sumimasen, chotto yōji ga arimasu.', exVi: 'Xin lỗi, tôi có chút việc.', more: 'Lý do từ chối lịch sự, người ta sẽ không hỏi tiếp.' },
        { w: 'おまつり', pos: 'danh từ', ipa: 'omatsuri', vi: 'lễ hội', ex: 'どようびにおまつりがあります。', exRo: 'Doyōbi ni omatsuri ga arimasu.', exVi: 'Thứ Bảy có lễ hội.', more: 'Chữ Hán お祭り (TẾ).' },
        { w: 'コンサート', pos: 'danh từ', ipa: 'konsāto', vi: 'buổi hoà nhạc', ex: '{大学|だいがく}でコンサートがあります。', exRo: 'Daigaku de konsāto ga arimasu.', exVi: 'Có buổi hoà nhạc ở trường đại học.', more: 'Sự kiện → nơi đi với **で**.' },
        { w: 'きょうだい', pos: 'danh từ', ipa: 'kyōdai', vi: 'anh chị em', ex: 'きょうだいがいますか。', exRo: 'Kyōdai ga imasu ka.', exVi: 'Bạn có anh chị em không?', more: 'Chữ Hán 兄弟 (HUYNH ĐỆ) nhưng tính cả chị, em gái.' },
        { w: 'かれ', pos: 'danh từ', ipa: 'kare', vi: 'anh ấy; bạn trai', ex: 'かれは{今|いま}どこにいますか。', exRo: 'Kare wa ima doko ni imasu ka.', exVi: 'Bây giờ anh ấy ở đâu?', more: '"Cô ấy; bạn gái" là かのじょ.' },
        { w: 'おおぜい', pos: 'phó từ', ipa: 'ōzei', vi: 'đông (người)', ex: 'えきに{人|ひと}がおおぜいいます。', exRo: 'Eki ni hito ga ōzei imasu.', exVi: 'Ở ga có đông người.', more: 'Chỉ dùng cho **người**. Đồ vật nhiều thì dùng たくさん.' },
      ],
    },
    { t: 'h', text: '6. Từ nối và câu nói' },
    {
      t: 'vocab',
      items: [
        { w: 'や', pos: 'trợ từ', ipa: 'ya', vi: 'và … (vài thứ tiêu biểu)', ex: 'かばんの{中|なか}に{本|ほん}やペンがあります。', exRo: 'Kaban no naka ni hon ya pen ga arimasu.', exVi: 'Trong cặp có sách, bút các thứ.', more: 'Khác と: と kể **đủ hết**, や kể **vài ví dụ**.' },
        { w: 'など', pos: 'trợ từ', ipa: 'nado', vi: 'vân vân', ex: 'パンやおかしなどを{買|か}いました。', exRo: 'Pan ya okashi nado o kaimashita.', exVi: 'Tôi đã mua bánh mì, bánh kẹo các thứ.', more: 'Hay đi cùng や. Đứng sau thứ cuối cùng.' },
        { w: '{何|なに}も', pos: 'từ phủ định', ipa: 'nani mo', vi: '(không) gì cả', ex: 'はこの{中|なか}に{何|なに}もありません。', exRo: 'Hako no naka ni nani mo arimasen.', exVi: 'Trong hộp không có gì cả.', more: 'Ôn Bài 6: luôn đi với phủ định.' },
        { w: 'だれも', pos: 'từ phủ định', ipa: 'daremo', vi: '(không) ai cả', ex: 'きょうしつにだれもいません。', exRo: 'Kyōshitsu ni daremo imasen.', exVi: 'Trong lớp không có ai.', more: 'Cùng kiểu với {何|なに}も.' },
        { w: 'どうしましたか', pos: 'câu nói', ipa: 'dō shimashita ka', vi: 'có chuyện gì vậy?', ex: 'マイクさん、どうしましたか。', exRo: 'Maiku-san, dō shimashita ka.', exVi: 'Mike, có chuyện gì vậy?', more: 'Bác sĩ cũng mở đầu bằng câu này.' },
        { w: 'ありました！', pos: 'câu nói', ipa: 'arimashita', vi: 'thấy rồi, đây rồi!', ex: 'かぎがありました！', exRo: 'Kagi ga arimashita!', exVi: 'Thấy chìa khoá rồi!', more: 'Tìm thấy người hoặc con vật thì nói **いました！**' },
        { w: 'よかったですね', pos: 'câu nói', ipa: 'yokatta desu ne', vi: 'may quá nhỉ, tốt quá nhỉ', ex: 'さいふがありましたか。よかったですね。', exRo: 'Saifu ga arimashita ka. Yokatta desu ne.', exVi: 'Thấy ví rồi à? May quá nhỉ.', more: 'Quá khứ của いい. Học kỹ ở Bài 12.' },
        { w: 'いろいろ', pos: 'tính từ な', ipa: 'iroiro', vi: 'đủ loại, nhiều thứ', ex: 'いろいろな{店|みせ}があります。', exRo: 'Iroiro na mise ga arimasu.', exVi: 'Có đủ loại cửa hàng.', more: 'Khác **いろ** (màu) ở Bài 9.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**います** (có, ở) ↔ **いいます** (nói, học sau): một nhịp i khác nghĩa.',
        '**となり** ↔ **よこ**: となり cho hai thứ **cùng loại** kề nhau (nhà – nhà, người – người). よこ cho bên hông của bất cứ thứ gì.',
        '**たくさん** ↔ **おおぜい**: người thì dùng được cả hai, đồ vật chỉ dùng たくさん.',
        '**{右|みぎ}** ↔ **{左|ひだり}**: みぎ ↔ ひだり. Mẹo mặt chữ ở mục Chữ Hán.',
        '**ちかく** (danh từ) ↔ **ちかい** (tính từ): えきの**ちかく**に ↔ えきは**ちかい**です.',
        '**ようじ** (việc bận) ↔ **ようび** (thứ trong tuần).',
      ],
    },
    {
      t: 'mcq',
      id: 'b10-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: '"Có **con mèo**" nói thế nào?', options: ['ねこがあります。', 'ねこがいます。', 'ねこをいます。', 'ねこにあります。'], correct: 1, why: 'Con vật tự cử động được → います, và đi với が.' },
        { q: 'Trái nghĩa của **{中|なか}** là:', options: ['{上|うえ}', '{前|まえ}', '{外|そと}', '{間|あいだ}'], correct: 2, why: '{中|なか} (trong) ↔ {外|そと} (ngoài). {上|うえ} trái với {下|した}, {前|まえ} trái với {後|うし}ろ, {間|あいだ} là "ở giữa".' },
        { q: '**{右|みぎ}** nghĩa là:', options: ['bên phải', 'bên trái', 'phía trên', 'phía sau'], correct: 0, why: '{右|みぎ} = みぎ, bên phải. Bên trái = {左|ひだり}, phía trên = {上|うえ}, phía sau = {後|うし}ろ.' },
        { q: 'Muốn gửi **thư**, bạn bỏ vào đâu?', options: ['ポスト', 'はこ', 'こうばん', 'ほんだな'], correct: 0, why: 'ポスト = hòm thư. はこ là hộp nói chung, こうばん là đồn cảnh sát, ほんだな là giá sách.' },
        { q: '"Có **cây** to": {大|おお}きい{木|き}が ___。', options: ['います', 'します', '{行|い}きます', 'あります'], correct: 3, why: 'Cây sống nhưng không tự đi lại → あります.' },
        { q: '**{本|ほん}やノート** khác **{本|ほん}とノート** ở chỗ:', options: ['chỉ có đúng hai thứ', 'không có quyển sách', 'còn vài thứ khác nữa', 'nhiều sách hơn vở'], correct: 2, why: 'や kể vài thứ tiêu biểu, ngầm hiểu còn nữa. と mới là đúng hai thứ.' },
        { q: 'Bị lạc đường gần ga, bạn vào đâu hỏi?', options: ['れいぞうこ', 'こうばん', 'アパート', 'コンサート'], correct: 1, why: 'こうばん = đồn cảnh sát nhỏ. れいぞうこ là tủ lạnh, アパート là nhà thuê, コンサート là hoà nhạc.' },
        { q: 'Từ chối khéo bằng "tôi có chút việc":', options: ['ちょっとようびがあります。', 'ちょっとおまつりがあります。', 'ちょっときょうだいがいます。', 'ちょっとようじがあります。'], correct: 3, why: 'ようじ = việc bận. ようび là thứ trong tuần, おまつり là lễ hội, きょうだい là anh chị em.' },
        { q: '"Trong lớp **không có ai**": きょうしつに ___ いません。', options: ['だれも', 'だれが', '{何|なに}も', 'だれと'], correct: 0, why: 'だれも + phủ định = không ai cả. {何|なに}も dùng cho đồ vật, đi với ありません.' },
        { q: 'Vừa tìm thấy cái ví, bạn reo lên:', options: ['いました！', 'ありました！', 'ありますか。', 'ありません！'], correct: 1, why: 'Đồ vật vừa tìm ra → ありました！ いました dùng cho người, con vật.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b10-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: [nơi] に N が あります・います, N は [nơi] に, の 上・下・中・となり, 何も・だれも, や, に và で',
  goal: 'Chọn đúng あります hay います, nói vị trí bằng の + 上／下／中…, hỏi có gì – có ai, nói mình có gì, phân biệt に với で.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① あります hay います ② [nơi] に N が あります ③ N は [nơi] に あります ④ N の [vị trí] ⑤ {何|なに}が・だれが, {何|なに}も・だれも ⑥ "tôi có …" và や ⑦ に hay で.',
        '**Quy tắc gốc**: nơi mà người, vật **đang có mặt** đi với **に**. Nơi **làm việc gì đó** đi với **で** (Bài 6).',
        'Hai trật tự câu ② và ③ khác nhau ở chỗ **đang nói về nơi chốn hay về đồ vật**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① あります hay います — Vật hay người, con vật' },
    {
      t: 'p',
      text: 'Tiếng Việt chỉ có một chữ "có" (hoặc "ở"). Tiếng Nhật tách hai: thứ **tự cử động được** dùng **います**, thứ không tự cử động dùng **あります**. Cây sống nhưng đứng yên một chỗ nên vẫn là あります.',
    },
    {
      t: 'table',
      caption: 'Chọn động từ nào?',
      head: ['', 'あります', 'います'],
      rows: [
        ['Dùng cho', 'đồ vật, toà nhà, cây, hoa, việc, thời gian', 'người, con vật'],
        ['Phủ định', 'あり**ません**', 'い**ません**'],
        ['Quá khứ', 'あり**ました**', 'い**ました**'],
        ['Quá khứ phủ định', 'あり**ませんでした**', 'い**ませんでした**'],
        ['Ví dụ', '{本|ほん}があります', 'いぬがいます'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が あります',
          vi: 'Có N (vật)',
          examples: [
            { en: 'お{金|かね}があります。', ro: 'Okane ga arimasu.', vi: 'Tôi có tiền.' },
            { en: 'このまちに{大学|だいがく}があります。', ro: 'Kono machi ni daigaku ga arimasu.', vi: 'Ở thành phố này có trường đại học.' },
            { en: 'じしょがありますか。——いいえ、ありません。', ro: 'Jisho ga arimasu ka. — Iie, arimasen.', vi: 'Bạn có từ điển không? — Không có.' },
          ],
        },
        {
          formula: 'N が います',
          vi: 'Có N (người, con vật)',
          examples: [
            { en: 'りょうにかんこく{人|じん}がいます。', ro: 'Ryō ni Kankokujin ga imasu.', vi: 'Ở ký túc xá có người Hàn Quốc.' },
            { en: 'うちにいぬがいます。', ro: 'Uchi ni inu ga imasu.', vi: 'Nhà tôi có con chó.' },
            { en: 'マイクさんはいますか。——いいえ、いません。', ro: 'Maiku-san wa imasu ka. — Iie, imasen.', vi: 'Mike có ở đây không? — Không có.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        '**Xe đang có người lái** hay dùng います: {南口|みなみぐち}の{前|まえ}にタクシーが**います** (có taxi đang chờ). Xe đỗ trong bãi thì あります. Cả hai đều có thể gặp.',
        '**Cá**: cá bơi trong sông → います. Cá trong tủ lạnh → あります, vì lúc đó là thức ăn.',
        '**Búp bê, tượng người** → あります. Không tự cử động thì vẫn là đồ vật.',
      ],
    },
    { t: 'rule', formula: 'vật → あります ／ người, con vật → います', vi: 'Câu hỏi để chọn: "thứ này có tự đi được không?"' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{先生|せんせい}があります~~ → **{先生|せんせい}がいます**.',
        '~~さくらがいます~~ (cây) → **さくらがあります**. Nếu さくら là tên một cô gái thì lại đúng là います.',
        '~~いますじゃありません~~, ~~あるません~~ → **いません**, **ありません**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② [nơi] に N が あります／います — Ở đó có gì, có ai' },
    {
      t: 'p',
      text: 'Dùng khi **tả một nơi**, hoặc báo cho người nghe điều họ chưa biết. Nơi chốn đứng đầu với **に**, thứ có ở đó đi với **が**. Trật tự giống tiếng Việt: "**Trên bàn** có **quyển sách**".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] に N が あります',
          vi: 'Ở [nơi] có N',
          examples: [
            { en: 'へやにベッドがあります。', ro: 'Heya ni beddo ga arimasu.', vi: 'Trong phòng có giường.' },
            { en: 'えきの{前|まえ}にコンビニがあります。', ro: 'Eki no mae ni konbini ga arimasu.', vi: 'Trước ga có cửa hàng tiện lợi.' },
            { en: 'このちかくにびょういんがありますか。', ro: 'Kono chikaku ni byōin ga arimasu ka.', vi: 'Gần đây có bệnh viện không?' },
          ],
        },
        {
          formula: '[nơi] に N が います',
          vi: 'Ở [nơi] có N (người, vật)',
          examples: [
            { en: 'こうえんに{子|こ}どもがいます。', ro: 'Kōen ni kodomo ga imasu.', vi: 'Trong công viên có trẻ con.' },
            { en: 'あそこに{男|おとこ}の{人|ひと}がいます。', ro: 'Asoko ni otoko no hito ga imasu.', vi: 'Ở đằng kia có một người đàn ông.' },
          ],
        },
        {
          formula: '[nơi] に N が たくさん ／ おおぜい あります・います',
          vi: 'Ở [nơi] có nhiều N',
          examples: [
            { en: 'しぶやに{店|みせ}がたくさんあります。', ro: 'Shibuya ni mise ga takusan arimasu.', vi: 'Ở Shibuya có nhiều cửa hàng.' },
            { en: 'えきに{人|ひと}がおおぜいいます。', ro: 'Eki ni hito ga ōzei imasu.', vi: 'Ở ga có đông người.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: この ちかく に ＿＿ が あります か。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['ngân hàng', 'このちかくにぎんこうがありますか。', 'Kono chikaku ni ginkō ga arimasu ka.'],
        ['nhà vệ sinh', 'このちかくにトイレがありますか。', 'Kono chikaku ni toire ga arimasu ka.'],
        ['đồn cảnh sát', 'このちかくにこうばんがありますか。', 'Kono chikaku ni kōban ga arimasu ka.'],
        ['tiệm bánh mì', 'このちかくにパンやがありますか。', 'Kono chikaku ni pan\'ya ga arimasu ka.'],
        ['nhà ga', 'このちかくにえきがありますか。', 'Kono chikaku ni eki ga arimasu ka.'],
      ],
    },
    { t: 'rule', formula: '[nơi] に N が あります／います', vi: 'Tả nơi chốn: nơi trước, thứ có ở đó đi với が.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Bỏ に vì tiếng Việt chỉ nói "trên bàn có…": ~~つくえの{上|うえ}{本|ほん}があります~~ → **つくえの{上|うえ}に{本|ほん}があります**.',
        '~~へやにベッドをあります~~ → **ベッドがあります**. あります không phải hành động nên không có を.',
        'Số lượng, mức độ (たくさん) đứng **sau が**, ngay trước động từ: {店|みせ}が**たくさん**あります.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ N は [nơi] に あります／います — Cái đó ở đâu' },
    {
      t: 'p',
      text: 'Dùng khi **đã biết** đang nói về thứ gì, chỉ hỏi hoặc nói nó **ở đâu**. Thứ đó lên đầu với **は**. Tiếng Việt: "**Chìa khoá** ở **trên bàn**".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は どこ に ありますか ／ いますか',
          vi: 'N ở đâu?',
          examples: [
            { en: 'かぎはどこにありますか。——かばんの{中|なか}にあります。', ro: 'Kagi wa doko ni arimasu ka. — Kaban no naka ni arimasu.', vi: 'Chìa khoá ở đâu? — Ở trong cặp.' },
            { en: '{先生|せんせい}はどこにいますか。——じむしょにいます。', ro: 'Sensei wa doko ni imasu ka. — Jimusho ni imasu.', vi: 'Cô giáo ở đâu? — Ở văn phòng.' },
          ],
        },
        {
          formula: 'N は [nơi] に あります／います',
          vi: 'N ở [nơi]',
          examples: [
            { en: 'わたしのアパートはえきのちかくにあります。', ro: 'Watashi no apāto wa eki no chikaku ni arimasu.', vi: 'Căn hộ của tôi ở gần ga.' },
            { en: 'たなかさんは{今|いま}としょかんにいます。', ro: 'Tanaka-san wa ima toshokan ni imasu.', vi: 'Anh Tanaka đang ở thư viện.' },
            { en: '{父|ちち}と{母|はは}はベトナムにいます。', ro: 'Chichi to haha wa Betonamu ni imasu.', vi: 'Bố mẹ tôi ở Việt Nam.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Câu ② hay câu ③?',
      head: ['Tình huống', 'Câu nói', 'Vì sao'],
      rows: [
        ['Người ta hỏi "trên bàn có gì?"', 'つくえの{上|うえ}**に**{本|ほん}**が**あります。', 'đang nói về **cái bàn**; sách là tin mới → が'],
        ['Người ta hỏi "sách đâu?"', '{本|ほん}**は**つくえの{上|うえ}**に**あります。', 'đang nói về **quyển sách**; chỗ là tin mới'],
        ['Lần đầu báo có con mèo', 'あ、あそこ**に**ねこ**が**います。', 'mèo là tin mới → が'],
        ['Con mèo nhà mình đâu rồi?', 'ねこ**は**ベッドの{下|した}**に**います。', 'cả hai đều biết con mèo → は'],
      ],
    },
    {
      t: 'note',
      title: '～にあります và ～です',
      items: [
        'Bài 3 đã học トイレは**あそこです**. Nói トイレは**あそこにあります** cũng cùng ý.',
        'Trong hội thoại, trả lời ngắn bằng **です** rất tự nhiên: かぎはどこにありますか。——**つくえの{上|うえ}です。**',
        '⚠️ Hoặc に あります, hoặc です. Không ghép cả hai: ~~つくえの{上|うえ}にです~~.',
      ],
    },
    { t: 'rule', formula: 'N は [nơi] に あります／います', vi: 'Hỏi chỗ: N は どこに ありますか ／ いますか.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~かぎがどこにありますか~~ → **かぎはどこにありますか**. Đang tìm một chìa khoá đã biết thì dùng は.',
        '~~{先生|せんせい}はどこにありますか~~ → **{先生|せんせい}はどこにいますか**.',
        '~~{母|はは}はベトナムでいます~~ → **{母|はは}はベトナムにいます**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ N の {上|うえ}／{下|した}／{中|なか}／{外|そと}／{前|まえ}／{後|うし}ろ／{右|みぎ}／{左|ひだり}／となり／{間|あいだ}／ちかく' },
    {
      t: 'p',
      text: 'Từ chỉ vị trí là **danh từ**. Mốc đứng trước, nối bằng **の**: "cái bàn **の** phía trên". Ngược hẳn trật tự tiếng Việt. Cả cụm này rồi mới gắn に, で, は hay です.',
    },
    {
      t: 'table',
      caption: 'Bảng vị trí',
      head: ['Vị trí', 'Đọc', 'Cụm mẫu', 'Nghĩa'],
      rows: [
        ['{上|うえ} ↔ {下|した}', 'うえ ↔ した', 'つくえの{上|うえ} ↔ つくえの{下|した}', 'trên bàn ↔ dưới bàn'],
        ['{中|なか} ↔ {外|そと}', 'なか ↔ そと', '{店|みせ}の{中|なか} ↔ {店|みせ}の{外|そと}', 'trong ↔ ngoài cửa hàng'],
        ['{前|まえ} ↔ {後|うし}ろ', 'まえ ↔ うしろ', 'えきの{前|まえ} ↔ えきの{後|うし}ろ', 'trước ↔ sau ga'],
        ['{右|みぎ} ↔ {左|ひだり}', 'みぎ ↔ ひだり', 'ドアの{右|みぎ} ↔ ドアの{左|ひだり}', 'bên phải ↔ bên trái cửa'],
        ['となり', 'となり', 'ぎんこうのとなり', 'sát cạnh ngân hàng'],
        ['よこ', 'よこ', 'ベッドのよこ', 'bên cạnh giường'],
        ['{間|あいだ}', 'あいだ', 'スーパー**と**ぎんこうの{間|あいだ}', 'giữa siêu thị và ngân hàng'],
        ['ちかく', 'ちかく', '{学校|がっこう}のちかく', 'gần trường'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N の [vị trí] に',
          vi: 'Ở [vị trí] của N',
          examples: [
            { en: 'れいぞうこの{中|なか}にぎゅうにゅうがあります。', ro: 'Reizōko no naka ni gyūnyū ga arimasu.', vi: 'Trong tủ lạnh có sữa.' },
            { en: 'マイクさんはキムさんの{後|うし}ろにいます。', ro: 'Maiku-san wa Kimu-san no ushiro ni imasu.', vi: 'Mike ở phía sau Kim.' },
            { en: '{本|ほん}やはパンやの{左|ひだり}にあります。', ro: 'Hon\'ya wa pan\'ya no hidari ni arimasu.', vi: 'Hiệu sách ở bên trái tiệm bánh mì.' },
          ],
        },
        {
          formula: 'N1 と N2 の {間|あいだ} に',
          vi: 'Ở giữa N1 và N2',
          examples: [
            { en: 'えきと{学校|がっこう}の{間|あいだ}にこうえんがあります。', ro: 'Eki to gakkō no aida ni kōen ga arimasu.', vi: 'Giữa ga và trường có công viên.' },
            { en: 'ランさんはたなかさんとキムさんの{間|あいだ}にいます。', ro: 'Ran-san wa Tanaka-san to Kimu-san no aida ni imasu.', vi: 'Lan ở giữa Tanaka và Kim.' },
          ],
        },
        {
          formula: 'N の [vị trí] の N',
          vi: 'N ở [vị trí] …',
          examples: [
            { en: 'えきの{前|まえ}の{店|みせ}でラーメンを{食|た}べました。', ro: 'Eki no mae no mise de rāmen o tabemashita.', vi: 'Tôi đã ăn mì ở quán trước ga.' },
            { en: 'となりのへやにだれがいますか。', ro: 'Tonari no heya ni dare ga imasu ka.', vi: 'Ai ở phòng bên cạnh vậy?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý vài chỗ tiếng Việt khác tiếng Nhật',
      items: [
        '"**Trong** công viên", "**ở trong** lớp" → chỉ cần **こうえんに**, **きょうしつに**. Dùng の{中|なか} khi nhấn là **bên trong** một thứ có vỏ bao: はこの{中|なか}, かばんの{中|なか}.',
        '"**Trên** tường có tranh" → **かべに**えがあります, không có {上|うえ}. ~~かべの{上|うえ}~~ là chỗ trên đỉnh bức tường.',
        '"**Bên phải, bên trái**" tính theo người đang nhìn, trừ khi nói rõ. Hỏi lại nếu chưa chắc: {右|みぎ}ですね。',
        '**{上|うえ}** cũng dùng cho "tầng trên": へやの{上|うえ} là phía trên căn phòng.',
      ],
    },
    { t: 'rule', formula: 'N の [vị trí] に あります／います', vi: 'Mốc trước, vị trí sau, nối bằng の. "Giữa": N1 と N2 の {間|あいだ}.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{上|うえ}のつくえに~~ → **つくえの{上|うえ}に**.',
        '~~つくえ{上|うえ}に~~ → **つくえの{上|うえ}に**.',
        '~~スーパーの{間|あいだ}とぎんこうに~~ → **スーパーとぎんこうの{間|あいだ}に**.',
        '~~えきのちかいに~~ → **えきのちかくに**. ちかい là tính từ, không nhận の và に.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ {何|なに}が ありますか ／ だれが いますか — {何|なに}も ／ だれも ＋ phủ định' },
    {
      t: 'p',
      text: 'Hỏi có **gì** thì dùng **{何|なに}が**, hỏi có **ai** thì dùng **だれが**. Từ để hỏi đi với **が**, như Bài 9. Muốn nói "không có gì cả", "không có ai cả" thì đổi が thành **も** và dùng phủ định.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] に {何|なに}が ありますか',
          vi: 'Ở [nơi] có gì?',
          examples: [
            { en: 'このはこの{中|なか}に{何|なに}がありますか。——おかしがあります。', ro: 'Kono hako no naka ni nani ga arimasu ka. — Okashi ga arimasu.', vi: 'Trong hộp này có gì? — Có bánh kẹo.' },
          ],
        },
        {
          formula: '[nơi] に だれが いますか',
          vi: 'Ở [nơi] có ai?',
          examples: [
            { en: 'きょうしつにだれがいますか。——{先生|せんせい}とキムさんがいます。', ro: 'Kyōshitsu ni dare ga imasu ka. — Sensei to Kimu-san ga imasu.', vi: 'Trong lớp có ai? — Có cô giáo và Kim.' },
          ],
        },
        {
          formula: '{何|なに}も ありません ／ だれも いません',
          vi: 'Không có gì cả ／ không có ai cả',
          examples: [
            { en: 'れいぞうこの{中|なか}に{何|なに}もありません。', ro: 'Reizōko no naka ni nani mo arimasen.', vi: 'Trong tủ lạnh không có gì cả.' },
            { en: '{外|そと}にだれもいません。', ro: 'Soto ni daremo imasen.', vi: 'Bên ngoài không có ai cả.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'となりのきょうしつにだれがいますか。', ro: 'Tonari no kyōshitsu ni dare ga imasu ka.', vi: 'Ai ở lớp bên cạnh vậy?' },
        { who: 'ラン', role: 'a', text: 'だれもいませんよ。', ro: 'Daremo imasen yo.', vi: 'Không có ai cả.' },
        { who: 'たなか', role: 'b', text: 'じゃ、あの{大|おお}きいはこの{中|なか}に{何|なに}がありますか。', ro: 'Ja, ano ōkii hako no naka ni nani ga arimasu ka.', vi: 'Thế trong cái thùng to kia có gì?' },
        { who: 'ラン', role: 'a', text: '{古|ふる}いじしょがたくさんあります。', ro: 'Furui jisho ga takusan arimasu.', vi: 'Có nhiều từ điển cũ.' },
      ],
    },
    { t: 'rule', formula: '{何|なに}が／だれが ～か → {何|なに}も ありません ／ だれも いません', vi: 'も + phủ định = không … nào cả.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{何|なん}はありますか~~, ~~だれはいますか~~ → **{何|なに}が**, **だれが**.',
        '~~{何|なに}もあります~~ → {何|なに}も cần phủ định: **{何|なに}もありません**.',
        'Hỏi con vật là con gì thì vẫn dùng **{何|なに}がいますか**: あそこに{何|なに}がいますか。——ねこがいます。 だれ chỉ dùng cho người.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ "Tôi có …" — {時間|じかん}が あります, きょうだいが います ／ N1 や N2' },
    {
      t: 'p',
      text: '"Có" theo nghĩa **sở hữu** hay **có việc** cũng dùng hai động từ này. Có thời gian, tiền, hẹn, bài kiểm tra → **あります**. Có anh em, bạn, con → **います**. Chủ sở hữu đi với **は** và thường được bỏ.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '(N は) N が あります',
          vi: 'Có (thời gian, tiền, việc)',
          examples: [
            { en: 'あしたはしけんがあります。', ro: 'Ashita wa shiken ga arimasu.', vi: 'Ngày mai tôi có bài kiểm tra.' },
            { en: 'すみません、{今日|きょう}は{時間|じかん}がありません。', ro: 'Sumimasen, kyō wa jikan ga arimasen.', vi: 'Xin lỗi, hôm nay tôi không có thời gian.' },
            { en: 'やくそくがありますから、かえります。', ro: 'Yakusoku ga arimasu kara, kaerimasu.', vi: 'Vì có hẹn nên tôi về.' },
          ],
        },
        {
          formula: '(N は) N が います',
          vi: 'Có (người thân, bạn)',
          examples: [
            { en: 'キムさんはおとうとがいます。', ro: 'Kimu-san wa otōto ga imasu.', vi: 'Kim có em trai.' },
            { en: '{日本人|にほんじん}の{友|とも}だちがいますか。——はい、います。', ro: 'Nihonjin no tomodachi ga imasu ka. — Hai, imasu.', vi: 'Bạn có bạn người Nhật không? — Có.' },
          ],
        },
        {
          formula: 'N1 や N2 (など)',
          vi: 'N1, N2, vân vân',
          examples: [
            { en: 'つくえの{上|うえ}にパソコンや{本|ほん}があります。', ro: 'Tsukue no ue ni pasokon ya hon ga arimasu.', vi: 'Trên bàn có máy tính, sách các thứ.' },
            { en: 'スーパーでにくややさいなどを{買|か}いました。', ro: 'Sūpā de niku ya yasai nado o kaimashita.', vi: 'Tôi đã mua thịt, rau vân vân ở siêu thị.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'や khác と thế nào?',
      items: [
        'かばんの{中|なか}に{本|ほん}**と**かぎがあります: có **đúng** sách và chìa khoá.',
        'かばんの{中|なか}に{本|ほん}**や**かぎがあります: có sách, chìa khoá và **vài thứ khác**.',
        'や chỉ nối **danh từ**. Nối câu, nối tính từ thì dùng そして (Bài 8).',
        'や nối các **đồ vật cùng kiểu để làm ví dụ**. Kể tên đủ những người đi cùng thì dùng と.',
      ],
    },
    { t: 'rule', formula: 'N が あります (vật, việc) ／ N が います (người thân)', vi: 'や = và … vân vân; と = và (đủ hết).' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~わたしはあにがあります~~ → **わたしはあにがいます**.',
        '~~{時間|じかん}をあります~~ → **{時間|じかん}があります**.',
        '~~{時間|じかん}があまりあります~~ → **あまり{時間|じかん}がありません** hoặc {時間|じかん}があまりありません.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ に hay で — có mặt ở đó, hay làm gì ở đó' },
    {
      t: 'p',
      text: 'Cả hai đều dịch là "ở". Hãy nhìn **động từ cuối câu**. あります／います nói vật, người **có mặt** → **に**. Động từ hành động ({食|た}べます, {会|あ}います, べんきょうします) → **で**.',
    },
    {
      t: 'table',
      caption: 'Cùng một nơi, hai trợ từ',
      head: ['Nơi', 'に (có mặt)', 'で (hành động, sự kiện)'],
      rows: [
        ['としょかん', 'としょかん**に**{本|ほん}があります。', 'としょかん**で**{本|ほん}を{読|よ}みます。'],
        ['こうえん', 'こうえん**に**{木|き}があります。', 'こうえん**で**さんぽします。'],
        ['うち', '{母|はは}はうち**に**います。', '{母|はは}はうち**で**はたらきます。'],
        ['{大学|だいがく}', '{大学|だいがく}**に**しょくどうがあります。', '{大学|だいがく}**で**コンサートが**あります**。 ⚠️'],
      ],
    },
    {
      t: 'note',
      title: 'Ngoại lệ quan trọng: sự kiện dùng で',
      items: [
        'Buổi học, bữa tiệc, lễ hội, bài kiểm tra **diễn ra** chứ không nằm ở đó, nên dù động từ là あります vẫn dùng **で**: {大|おお}きいきょうしつ**で**しけんがあります.',
        'Cách thử: thay "có" bằng "diễn ra". Nghe xuôi thì là **で**.',
        'Còn に khác đã học: {6時|ろくじ}**に** (giờ), {友|とも}だち**に** (người nhận, người gặp), {学校|がっこう}**に**{行|い}きます (nơi đến, như へ).',
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] で [sự kiện] が あります',
          vi: 'Có [sự kiện] ở [nơi]',
          examples: [
            { en: 'あした{学校|がっこう}でパーティーがあります。', ro: 'Ashita gakkō de pātī ga arimasu.', vi: 'Ngày mai có tiệc ở trường.' },
            { en: 'どこでしけんがありますか。——{大|おお}きいきょうしつであります。', ro: 'Doko de shiken ga arimasu ka. — Ōkii kyōshitsu de arimasu.', vi: 'Thi ở đâu? — Ở phòng học lớn.' },
          ],
        },
      ],
    },
    { t: 'rule', formula: 'có mặt → に ／ hành động, sự kiện → で', vi: 'Nhìn động từ cuối câu, riêng sự kiện + あります thì dùng で.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~としょかんにべんきょうします~~ → **としょかんでべんきょうします**.',
        '~~うちでいます~~ → **うちにいます**.',
        '~~こうえんにおまつりがあります~~ → **こうえんでおまつりがあります**.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b10-np-ghep',
      title: 'Ghép câu — Bài 10',
      items: [
        { vi: 'Trên bàn có sách.', chips: ['つくえの', '{上|うえ}に', '{本|ほん}が', 'あります。', 'います。'], answer: ['つくえの', '{上|うえ}に', '{本|ほん}が', 'あります。'], ro: 'Tsukue no ue ni hon ga arimasu.' },
        { vi: 'Chìa khoá ở trong cặp.', chips: ['かぎは', 'かばんの', '{中|なか}に', 'あります。', '{中|なか}で'], answer: ['かぎは', 'かばんの', '{中|なか}に', 'あります。'], ro: 'Kagi wa kaban no naka ni arimasu.' },
        { vi: 'Ở công viên có trẻ con.', chips: ['こうえんに', '{子|こ}どもが', 'います。', 'あります。'], answer: ['こうえんに', '{子|こ}どもが', 'います。'], ro: 'Kōen ni kodomo ga imasu.' },
        { vi: 'Gần đây có ngân hàng không?', chips: ['この', 'ちかくに', 'ぎんこうが', 'ありますか。', 'ちかいに'], answer: ['この', 'ちかくに', 'ぎんこうが', 'ありますか。'], ro: 'Kono chikaku ni ginkō ga arimasu ka.' },
        { vi: 'Bưu điện nằm giữa ga và trường.', chips: ['ゆうびんきょくは', 'えきと', '{学校|がっこう}の', '{間|あいだ}に', 'あります。', 'や'], answer: ['ゆうびんきょくは', 'えきと', '{学校|がっこう}の', '{間|あいだ}に', 'あります。'], ro: 'Yūbinkyoku wa eki to gakkō no aida ni arimasu.' },
        { vi: 'Trong lớp không có ai cả.', chips: ['きょうしつに', 'だれも', 'いません。', 'います。'], answer: ['きょうしつに', 'だれも', 'いません。'], ro: 'Kyōshitsu ni daremo imasen.' },
        { vi: 'Kim có em trai.', chips: ['キムさんは', 'おとうと', 'が', 'います。', 'を'], answer: ['キムさんは', 'おとうと', 'が', 'います。'], ro: 'Kimu-san wa otōto ga imasu.' },
        { vi: 'Có lễ hội ở công viên.', chips: ['こうえんで', 'おまつりが', 'あります。', 'こうえんに'], answer: ['こうえんで', 'おまつりが', 'あります。'], ro: 'Kōen de omatsuri ga arimasu.' },
        { vi: 'Mẹ tôi ở Việt Nam.', chips: ['{母|はは}は', 'ベトナム', 'に', 'います。', 'で'], answer: ['{母|はは}は', 'ベトナム', 'に', 'います。'], ro: 'Haha wa Betonamu ni imasu.' },
        { vi: 'Hôm nay tôi không có thời gian.', chips: ['{今日|きょう}は', '{時間|じかん}', 'が', 'ありません。', 'いません。'], answer: ['{今日|きょう}は', '{時間|じかん}', 'が', 'ありません。'], ro: 'Kyō wa jikan ga arimasen.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b10-np-dien',
      title: 'Điền に・で・が・の・や hoặc あります／います',
      kind: 'fill',
      items: [
        { q: 'へや ___ ベッドがあります。', answers: ['に'], why: 'Nơi vật có mặt → に.' },
        { q: 'としょかん ___ べんきょうします。', answers: ['で'], why: 'Nơi làm hành động → で.' },
        { q: 'あそこに{先生|せんせい}が ___。', answers: ['います'], why: 'Người → います.' },
        { q: 'えきの{前|まえ}に{木|き}が ___。', answers: ['あります'], why: 'Cây không tự đi lại → あります.' },
        { q: 'つくえ ___ {下|した}にかばんがあります。', answers: ['の'], why: 'Mốc + の + vị trí.' },
        { q: 'かばんの{中|なか}に{本|ほん} ___ ノートなどがあります。', answers: ['や'], why: 'Kể vài thứ tiêu biểu, có など ở sau → や.' },
        { q: '{大学|だいがく} ___ コンサートがあります。', answers: ['で'], why: 'Sự kiện diễn ra → で dù động từ là あります.' },
        { q: 'はこの{中|なか}に{何|なに} ___ ありません。', answers: ['も'], why: '"Không có gì cả" → {何|なに}も + phủ định.' },
        { q: 'スーパー ___ ぎんこうの{間|あいだ}にあります。', answers: ['と'], why: 'Hai mốc của {間|あいだ} nối bằng と.' },
        { q: 'あしたはやくそく ___ あります。', answers: ['が'], why: '"Có hẹn" → やくそくがあります.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Trong phòng có con chó":', options: ['へやにいぬがあります。', 'へやにいぬがいます。', 'へやでいぬがいます。', 'へやにいぬをいます。'], correct: 1, why: 'Con vật → います; nơi có mặt → に; thứ có ở đó → が.' },
        { q: '"Con mèo ở dưới ghế":', options: ['ねこは{下|した}のいすにいます。', 'ねこはいす{下|した}にいます。', 'ねこはいすの{下|した}でいます。', 'ねこはいすの{下|した}にいます。'], correct: 3, why: 'Mốc + の + vị trí + に. {下|した}のいす nghĩa là "cái ghế ở dưới".' },
        { q: 'Bạn tìm **nhà vệ sinh** ở chỗ lạ, bạn hỏi:', options: ['このちかくにトイレがありますか。', 'このちかくにトイレがいますか。', 'このちかくでトイレがありますか。', 'このちかいにトイレがありますか。'], correct: 0, why: 'Nhà vệ sinh là vật → あります. "Gần đây" là danh từ ちかく + に.' },
        { q: '「つくえの{上|うえ}に{何|なに}がありますか。」 Câu đáp đúng:', options: ['つくえの{上|うえ}にいます。', 'はい、つくえです。', '{本|ほん}やノートがあります。', '{本|ほん}はつくえです。'], correct: 2, why: 'Hỏi có gì → kể đồ vật + があります. Câu có từ để hỏi không đáp はい.' },
        { q: '"Có bài kiểm tra ở phòng 302":', options: ['302 きょうしつでしけんがあります。', '302 きょうしつにしけんがいます。', '302 きょうしつをしけんがあります。', '302 きょうしつへしけんがいます。'], correct: 0, why: 'Bài kiểm tra là sự kiện diễn ra → で + あります.' },
        { q: '"Tôi có chị gái":', options: ['わたしはあねがあります。', 'わたしはあねがいます。', 'わたしはあねをいます。', 'わたしにあねでいます。'], correct: 1, why: 'Người thân → います, đi với が.' },
        { q: 'Câu nào **SAI**?', options: ['えきで{友|とも}だちに{会|あ}いました。', 'えきに{友|とも}だちがいます。', 'えきに{友|とも}だちに{会|あ}いました。', 'えきの{前|まえ}に{友|とも}だちがいます。'], correct: 2, why: '{会|あ}います là hành động nên nơi gặp phải là えきで. Ba câu còn lại đều đúng.' },
        { q: 'Trong hộp **chỉ có đúng** bút và vở. Câu nào hợp?', options: ['はこの{中|なか}にペンやノートがあります。', 'はこの{中|なか}にペンやノートなどがあります。', 'はこの{中|なか}に{何|なに}もありません。', 'はこの{中|なか}にペンとノートがあります。'], correct: 3, why: 'と kể đủ hết. や và など ngầm hiểu còn thứ khác; {何|なに}もありません là không có gì.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b10-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 中・外・右・左・後・間・東・西・南・北',
  goal: 'Đọc được các chữ chỉ vị trí và bốn hướng, cộng với 時間, 東京, 北口, 南口; ôn 上, 下, 前; viết tay 8 chữ ✍.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Vị trí**: {中|なか} (trong) · {外|そと} (ngoài) · {右|みぎ} (phải) · {左|ひだり} (trái) · {後|うし}ろ (sau) · {間|あいだ} (giữa). Ôn {上|うえ}, {下|した}, {前|まえ}.',
        '**Bốn hướng**: {東|ひがし} · {西|にし} · {南|みなみ} · {北|きた}. Người Nhật đọc theo thứ tự とうざいなんぼく (đông tây nam bắc).',
        'Đi với 口 thành tên cửa ga: {北|きた}**口** (きたぐち), {南|みなみ}**口** (みなみぐち).',
        'Chữ 後 và {間|あいだ} đã gặp trong {午後|ごご}, {時間|じかん}. Bài này thêm cách đọc khi đứng một mình.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 10 (✍ = nên viết thuộc · 👁 = nhìn nhận ra là đủ)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['中', 'TRUNG', 'チュウ', 'なか', 'trong, giữa', '{中|なか} · {中国|ちゅうごく} (Trung Quốc)', '✍'],
        ['外', 'NGOẠI', 'ガイ', 'そと', 'ngoài', '{外|そと} · {外国|がいこく} (nước ngoài)', '✍'],
        ['右', 'HỮU', 'ウ・ユウ', 'みぎ', 'bên phải', '{右|みぎ}', '✍'],
        ['左', 'TẢ', 'サ', 'ひだり', 'bên trái', '{左|ひだり}', '✍'],
        ['後', 'HẬU', 'ゴ・コウ', 'うし(ろ)・あと', 'sau', '{後|うし}ろ · {午後|ごご} (ôn Bài 4)', '👁'],
        ['間', 'GIAN', 'カン', 'あいだ', 'khoảng giữa', '{間|あいだ} · {時間|じかん}', '👁'],
        ['東', 'ĐÔNG', 'トウ', 'ひがし', 'phía đông', '{東|ひがし} · {東京|とうきょう}', '✍'],
        ['西', 'TÂY', 'セイ・サイ', 'にし', 'phía tây', '{西|にし} · {西口|にしぐち} (cửa tây)', '✍'],
        ['南', 'NAM', 'ナン', 'みなみ', 'phía nam', '{南|みなみ} · {南口|みなみぐち} (cửa nam)', '✍'],
        ['北', 'BẮC', 'ホク', 'きた', 'phía bắc', '{北|きた} · {北口|きたぐち} (cửa bắc)', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**{中|なか}**: một nét xuyên qua **giữa** cái khung → trong, giữa.',
        '**{外|そと}**: 夕 (tối) + 卜 → tối rồi còn đứng **ngoài** đường.',
        '**{右|みぎ}**: dưới là 口 (miệng). Tay cầm đũa đưa lên **miệng** là tay **phải**.',
        '**{左|ひだり}**: dưới là 工 (thước thợ). Tay **trái** giữ thước để tay phải kẻ.',
        '**{間|あいだ}**: mặt trời 日 lọt qua khe **giữa** hai cánh cổng 門.',
        '**{東|ひがし}**: mặt trời 日 mọc sau thân cây 木 → phía **đông**.',
        '**{西|にし}**: con chim về tổ lúc mặt trời lặn → phía **tây**.',
        '**{北|きた}**: hai người quay lưng lại với nhau tránh gió → phía **bắc** lạnh.',
        '**{南|みなみ}**: có 十 ở trên và khung nhà ấm ở dưới → phía **nam** ấm.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{右|みぎ}** ↔ **{左|ひだり}**: nhìn phần dưới. 口 là phải, 工 là trái.',
        '**{中|なか}** đứng một mình đọc **なか**, trong {中国|ちゅうごく} đọc **ちゅう**.',
        '**{東|ひがし}** đứng một mình đọc **ひがし**, trong {東京|とうきょう} đọc **とう**.',
        '**{後|うし}ろ** đọc うし**ろ**, còn {午後|ごご} đọc ご**ご**.',
        '**{間|あいだ}** đọc **あいだ**, còn {時間|じかん} đọc じ**かん**.',
        '**{北口|きたぐち}**, **{南口|みなみぐち}**: 口 đọc **ぐち** (có dấu), không phải ~~くち~~.',
        '**{西|にし}** ↔ **四** (số 4, Bài 11): {西|にし} có nét ngang phía trên nhô ra.',
      ],
    },
    {
      t: 'table',
      caption: 'Đọc to theo cặp',
      head: ['Cặp', 'Đọc', 'Nghĩa'],
      rows: [
        ['{上|うえ} ↔ {下|した}', 'うえ ↔ した', 'trên ↔ dưới'],
        ['{中|なか} ↔ {外|そと}', 'なか ↔ そと', 'trong ↔ ngoài'],
        ['{前|まえ} ↔ {後|うし}ろ', 'まえ ↔ うしろ', 'trước ↔ sau'],
        ['{右|みぎ} ↔ {左|ひだり}', 'みぎ ↔ ひだり', 'phải ↔ trái'],
        ['{東|ひがし} ↔ {西|にし}', 'ひがし ↔ にし', 'đông ↔ tây'],
        ['{南|みなみ} ↔ {北|きた}', 'みなみ ↔ きた', 'nam ↔ bắc'],
        ['{北口|きたぐち} ↔ {南口|みなみぐち}', 'きたぐち ↔ みなみぐち', 'cửa bắc ↔ cửa nam'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b10-kj-doc',
      title: 'Đọc to — vị trí và hướng',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 左 (ひだり) ↔ 右 (みぎ), 東 (ひがし) ↔ 東京 (とうきょう), 間 (あいだ) ↔ 時間 (じかん).',
      items: [
        { text: 'かばんの{中|なか}にあります。', ro: 'Kaban no naka ni arimasu.', vi: 'Ở trong cặp.' },
        { text: '{外|そと}はさむいです。', ro: 'Soto wa samui desu.', vi: 'Bên ngoài lạnh.' },
        { text: '{店|みせ}の{右|みぎ}にあります。', ro: 'Mise no migi ni arimasu.', vi: 'Ở bên phải cửa hàng.' },
        { text: 'ドアの{左|ひだり}にいます。', ro: 'Doa no hidari ni imasu.', vi: 'Đứng ở bên trái cửa.' },
        { text: '{車|くるま}の{後|うし}ろにいぬがいます。', ro: 'Kuruma no ushiro ni inu ga imasu.', vi: 'Phía sau xe có con chó.' },
        { text: 'えきと{学校|がっこう}の{間|あいだ}です。', ro: 'Eki to gakkō no aida desu.', vi: 'Giữa ga và trường.' },
        { text: '{今日|きょう}は{時間|じかん}がありません。', ro: 'Kyō wa jikan ga arimasen.', vi: 'Hôm nay tôi không có thời gian.' },
        { text: '{東京|とうきょう}は{人|ひと}が{多|おお}いです。', ro: 'Tōkyō wa hito ga ōi desu.', vi: 'Tokyo đông người.' },
        { text: '{東|ひがし}にうみがあります。', ro: 'Higashi ni umi ga arimasu.', vi: 'Phía đông có biển.' },
        { text: '{西|にし}の{山|やま}は{高|たか}いです。', ro: 'Nishi no yama wa takai desu.', vi: 'Ngọn núi phía tây cao.' },
        { text: '{南口|みなみぐち}で{会|あ}いましょう。', ro: 'Minamiguchi de aimashō.', vi: 'Gặp nhau ở cửa nam nhé.' },
        { text: '{北口|きたぐち}の{前|まえ}に{店|みせ}があります。', ro: 'Kitaguchi no mae ni mise ga arimasu.', vi: 'Trước cửa bắc có cửa hàng.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**右**', options: ['ひだり', 'みぎ', 'にし', 'みみ'], correct: 1, why: '右 = みぎ (phải). ひだり là 左, にし là 西, みみ là 耳.' },
        { q: '**外**', options: ['なか', 'した', 'そと', 'ほか'], correct: 2, why: '外 = そと (ngoài). なか là 中, した là 下.' },
        { q: '**北口**', options: ['きたぐち', 'きたくち', 'ほくぐち', 'みなみぐち'], correct: 0, why: '北口 = きたぐち (cửa bắc), 口 đọc ぐち. みなみぐち là 南口.' },
        { q: '**時間**', options: ['じあいだ', 'しかん', 'じけん', 'じかん'], correct: 3, why: '時間 = じかん (thời gian). あいだ là cách đọc khi 間 đứng một mình.' },
        { q: '**後ろ**', options: ['あとろ', 'うしろ', 'ごろ', 'まえ'], correct: 1, why: '後ろ = うしろ (phía sau). まえ là 前.' },
        { q: '**東**', options: ['ひがし', 'とう', 'きた', 'にし'], correct: 0, why: '東 đứng một mình = ひがし. とう là âm On, dùng trong 東京.' },
        { q: '**間**', options: ['かん', 'となり', 'なか', 'あいだ'], correct: 3, why: '間 đứng một mình = あいだ (ở giữa). かん dùng trong 時間.' },
        { q: '**南**', options: ['みみ', 'きた', 'みなみ', 'ひがし'], correct: 2, why: '南 = みなみ (phía nam), ba nhịp mi-na-mi. みみ là 耳 (tai).' },
      ],
    },
    {
      t: 'write',
      id: 'b10-kj-viet',
      title: 'Tập viết chữ Hán Bài 10',
      note: '8 chữ ✍ viết trước: 中・外・右・左・東・西・南・北. 後 và 間 là 👁, viết thử nếu còn sức. Chú ý 右 viết nét phẩy trước rồi nét ngang, còn 左 viết nét ngang trước rồi nét phẩy.',
      chars: ['中', '外', '右', '左', '東', '西', '南', '北', '後', '間'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b10-nghe',
  kind: 'listening',
  title: 'Nghe: ở đâu, có gì, có ai?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: vị trí của đồ vật, người, cửa hàng; phân biệt chỗ đã bị bác bỏ với chỗ đúng.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Nghe chỗ thì **vẽ nháp**: một ô vuông làm mốc (ga, bàn), rồi đánh dấu trên, dưới, trái, phải.',
        'Người nói thường đoán sai một chỗ trước rồi mới ra chỗ đúng. Chờ **ありました** hoặc câu cuối.',
        'Tai phân biệt **みぎ** và **ひだり**: hai từ khác hẳn nhau, nhưng nghe nhanh rất dễ lẫn nghĩa.',
      ],
    },
    {
      t: 'listen',
      id: 'b10-nghe-1',
      title: 'Bài nghe 1 — Quyển từ điển ở đâu? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Lan phải tìm quyển từ điển **ở đâu**?". Vẽ cái bàn, giá sách và cái thùng.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: '{先生|せんせい}、{日本語|にほんご}のじしょはどこにありますか。', ro: 'Sensei, Nihongo no jisho wa doko ni arimasu ka.', vi: 'Cô ơi, từ điển tiếng Nhật ở đâu ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'ほんだなにありますよ。', ro: 'Hondana ni arimasu yo.', vi: 'Ở trên giá sách đấy.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ほんだなにはえいごのじしょがありますが、{日本語|にほんご}のじしょはありません。', ro: 'Hondana ni wa eigo no jisho ga arimasu ga, Nihongo no jisho wa arimasen.', vi: 'Trên giá sách có từ điển tiếng Anh, nhưng không có từ điển tiếng Nhật ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'そうですか。じゃ、つくえの{上|うえ}はどうですか。', ro: 'Sō desu ka. Ja, tsukue no ue wa dō desu ka.', vi: 'Vậy à. Thế trên bàn thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: 'つくえの{上|うえ}にもありません。', ro: 'Tsukue no ue ni mo arimasen.', vi: 'Trên bàn cũng không có ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'あ、まどのよこにはこがありますね。その{中|なか}にあります。', ro: 'A, mado no yoko ni hako ga arimasu ne. Sono naka ni arimasu.', vi: 'À, cạnh cửa sổ có cái thùng nhỉ. Nó ở trong đó.' },
        { who: 'ラン', voice: 'ja-nu', text: 'あ、ありました。ありがとうございます。', ro: 'A, arimashita. Arigatō gozaimasu.', vi: 'A, có rồi ạ. Em cảm ơn cô.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Từ điển tiếng Nhật ở đâu?', options: ['Trên giá sách cạnh cửa', 'Trong thùng cạnh cửa sổ', 'Trên bàn của cô giáo', 'Dưới cái bàn cạnh cửa sổ'], correct: 1, why: 'まどのよこにはこがありますね。その{中|なか}にあります. Giá sách và bàn đều đã tìm mà không có.' },
        { q: 'Trên giá sách có gì?', options: ['Từ điển tiếng Nhật', 'Vở của Lan', 'Từ điển tiếng Anh', 'Không có gì'], correct: 2, why: 'ほんだなにはえいごのじしょがあります.' },
        { q: 'Vì sao Lan nói **ありました**?', options: ['Vì hôm qua đã thấy', 'Vì đã mua từ trước', 'Vì không tìm thấy', 'Vì vừa tìm thấy'], correct: 3, why: 'ありました ở đây là "đây rồi!", dùng lúc vừa tìm ra.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-nghe-2',
      title: 'Bài nghe 2 — Tiệm bánh mì chỗ nào? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Tiệm bánh mì nằm **ở đâu**?". Vẽ nhà ga ở giữa, rồi đánh dấu.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、このちかくにパンやがありますか。', ro: 'Sumimasen, kono chikaku ni pan\'ya ga arimasu ka.', vi: 'Xin lỗi, gần đây có tiệm bánh mì không ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'ええ、ありますよ。えきの{南口|みなみぐち}に{大|おお}きいぎんこうがあります。', ro: 'Ē, arimasu yo. Eki no minamiguchi ni ōkii ginkō ga arimasu.', vi: 'Có chứ. Ở cửa nam nhà ga có một ngân hàng lớn.' },
        { who: 'マイク', voice: 'ja-nam', text: '{南口|みなみぐち}のぎんこうですね。', ro: 'Minamiguchi no ginkō desu ne.', vi: 'Ngân hàng ở cửa nam ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'はい。そのぎんこうと{花|はな}やの{間|あいだ}にあります。', ro: 'Hai. Sono ginkō to hanaya no aida ni arimasu.', vi: 'Vâng. Nó nằm giữa ngân hàng đó và tiệm hoa.' },
        { who: 'マイク', voice: 'ja-nam', text: '{北口|きたぐち}にもパンやがありますか。', ro: 'Kitaguchi ni mo pan\'ya ga arimasu ka.', vi: 'Ở cửa bắc cũng có tiệm bánh mì ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'いいえ、{北口|きたぐち}にはありません。{北口|きたぐち}にはスーパーがあります。', ro: 'Iie, kitaguchi ni wa arimasen. Kitaguchi ni wa sūpā ga arimasu.', vi: 'Không, cửa bắc thì không có. Cửa bắc có siêu thị.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Tiệm bánh mì nằm ở đâu?', options: ['Giữa siêu thị và ngân hàng', 'Trong siêu thị ở cửa bắc', 'Phía sau tiệm hoa', 'Giữa ngân hàng và tiệm hoa'], correct: 3, why: 'ぎんこうと{花|はな}やの{間|あいだ}にあります, ở phía cửa nam.' },
        { q: 'Ở **cửa bắc** có gì?', options: ['Tiệm bánh mì', 'Siêu thị', 'Tiệm hoa', 'Ngân hàng'], correct: 1, why: '{北口|きたぐち}にはスーパーがあります. Ba nơi còn lại đều ở cửa nam.' },
        { q: 'Mike hỏi gì ở câu cuối của mình?', options: ['Siêu thị mở cửa lúc mấy giờ', 'Ngân hàng nào lớn hơn', 'Cửa bắc có tiệm bánh mì không', 'Cửa bắc ở phía nào'], correct: 2, why: '{北口|きたぐち}にもパンやがありますか: も là "cũng".' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-nghe-3',
      title: 'Bài nghe 3 — Thứ Bảy của Kim (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Vì sao Kim không đi hoà nhạc, và cuối cùng hẹn khi nào?". Ghi lại từng ngày với việc của ngày đó.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キムさん、どようびに{大学|だいがく}でコンサートがあります。いっしょに{行|い}きませんか。', ro: 'Kimu-san, doyōbi ni daigaku de konsāto ga arimasu. Isshoni ikimasen ka.', vi: 'Kim ơi, thứ Bảy có hoà nhạc ở trường đại học. Cùng đi không?' },
        { who: 'キム', voice: 'ja-nu', text: 'どようびですか。すみません、どようびはアルバイトがあります。', ro: 'Doyōbi desu ka. Sumimasen, doyōbi wa arubaito ga arimasu.', vi: 'Thứ Bảy à. Xin lỗi, thứ Bảy mình có ca làm thêm.' },
        { who: 'たなか', voice: 'ja-nam', text: 'ざんねんですね。にちようびは{時間|じかん}がありますか。', ro: 'Zannen desu ne. Nichiyōbi wa jikan ga arimasu ka.', vi: 'Tiếc nhỉ. Chủ nhật bạn có thời gian không?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい、にちようびは{何|なに}もありません。', ro: 'Hai, nichiyōbi wa nani mo arimasen.', vi: 'Có, Chủ nhật mình không có việc gì.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、えいがを{見|み}ましょう。えきの{前|まえ}に{新|あたら}しいえいがかんがあります。', ro: 'Ja, eiga o mimashō. Eki no mae ni atarashii eigakan ga arimasu.', vi: 'Vậy đi xem phim đi. Trước ga có rạp phim mới.' },
        { who: 'キム', voice: 'ja-nu', text: 'いいですね。じゃ、{2時|にじ}にえいがかんの{前|まえ}で{会|あ}いましょう。', ro: 'Ii desu ne. Ja, niji ni eigakan no mae de aimashō.', vi: 'Hay đấy. Vậy 2 giờ gặp trước rạp nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Vì sao Kim không đi hoà nhạc?', options: ['Vì không thích nhạc', 'Vì không có tiền', 'Vì có bài kiểm tra', 'Vì có ca làm thêm'], correct: 3, why: 'どようびはアルバイトがあります. Các ý còn lại không được nhắc tới.' },
        { q: 'Chủ nhật hai người làm gì?', options: ['Nghe hoà nhạc', 'Đi làm thêm', 'Xem phim', 'Uống cà phê'], correct: 2, why: 'えいがを{見|み}ましょう. Hoà nhạc và làm thêm là chuyện của thứ Bảy.' },
        { q: 'Hai người gặp nhau ở đâu?', options: ['Trước rạp phim', 'Trước nhà ga', 'Trong trường đại học', 'Trong rạp phim'], correct: 0, why: 'えいがかんの{前|まえ}で{会|あ}いましょう. Rạp phim ở trước ga, nhưng chỗ hẹn là trước **rạp**.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn đang ở chỗ lạ và cần rút tiền, bạn hỏi người đi đường. **Tình huống B**: bạn cùng lớp đang loay hoay tìm gì đó, mặt lo lắng.',
      lines: [
        { who: 'A-1', voice: 'ja-nam', text: 'ぎんこうは{何時|なんじ}からですか。', ro: 'Ginkō wa nanji kara desu ka.', vi: 'Ngân hàng mở từ mấy giờ?' },
        { who: 'A-2', voice: 'ja-nam', text: 'このちかくにぎんこうがありますか。', ro: 'Kono chikaku ni ginkō ga arimasu ka.', vi: 'Gần đây có ngân hàng không?' },
        { who: 'A-3', voice: 'ja-nam', text: 'ぎんこうにだれがいますか。', ro: 'Ginkō ni dare ga imasu ka.', vi: 'Ở ngân hàng có ai?' },
        { who: 'B-1', voice: 'ja-nu', text: 'どうしましたか。', ro: 'Dō shimashita ka.', vi: 'Có chuyện gì vậy?' },
        { who: 'B-2', voice: 'ja-nu', text: 'どうしてですか。', ro: 'Dōshite desu ka.', vi: 'Sao vậy, vì sao?' },
        { who: 'B-3', voice: 'ja-nu', text: 'どうですか。', ro: 'Dō desu ka.', vi: 'Thấy thế nào?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (tìm ngân hàng gần đó) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Hỏi gần đây có hay không → このちかくに～がありますか. Hai câu kia hỏi giờ và hỏi người.' },
        { q: 'Tình huống B (hỏi thăm người đang gặp rắc rối) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Hỏi thăm → どうしましたか. どうしてですか hỏi lý do, どうですか hỏi cảm nhận.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'ランさんはどこにいますか。', ro: 'Ran-san wa doko ni imasu ka.', vi: 'Lan đang ở đâu?' },
        { who: 'Câu 2', voice: 'ja-nu', text: 'れいぞうこの{中|なか}に{何|なに}がありますか。', ro: 'Reizōko no naka ni nani ga arimasu ka.', vi: 'Trong tủ lạnh có gì?' },
        { who: 'Câu 3', voice: 'ja-nam', text: 'あした{時間|じかん}がありますか。', ro: 'Ashita jikan ga arimasu ka.', vi: 'Ngày mai bạn có thời gian không?' },
        { who: 'Câu 4', voice: 'ja-nu', text: 'さいふがありました！', ro: 'Saifu ga arimashita!', vi: 'Thấy ví rồi!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: ランさんはどこにいますか。', options: ['きょうしつがあります。', 'きょうしつにいます。', 'きょうしつでべんきょうします。'], correct: 1, why: 'Hỏi người ở đâu → [nơi] に います.' },
        { q: 'Câu 2: れいぞうこの{中|なか}に{何|なに}がありますか。', options: ['だれもいません。', 'はい、あります。', '{何|なに}もありません。'], correct: 2, why: '{何|なに}が hỏi đồ vật → {何|なに}もありません. だれも dành cho người; câu có từ để hỏi không đáp はい.' },
        { q: 'Câu 3: あした{時間|じかん}がありますか。', options: ['すみません、ちょっとようじがあります。', 'いいえ、{時間|じかん}は{2時間|にじかん}です。', 'はい、あしたはどようびです。'], correct: 0, why: 'Hỏi có rảnh không → nói có việc bận. {2時間|にじかん} trả lời "bao lâu".' },
        { q: 'Câu 4: さいふがありました！', options: ['どういたしまして。', 'よかったですね。', 'ざんねんですね。'], correct: 1, why: 'Tìm thấy đồ là chuyện vui → よかったですね.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b10-noi',
  kind: 'speaking',
  title: 'Nói: phòng của mình, quanh nhà mình có gì',
  goal: 'Đọc trôi 12 câu mẫu, rồi tự tả căn phòng, khu nhà ở, gia đình và lịch bận của mình.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: **ひ**だり (hi rõ), うし**ろ**, あ**い**だ, きた**ぐ**ち; cụm の＋vị trí nói liền một hơi.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": phòng ở và khu nhà.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b10-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 10',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc liền つくえの上に như một từ dài, chỉ nghỉ sau に.',
      items: [
        { text: 'どこにありますか。', ipa: 'doko ni arimasu ka', vi: 'Nó ở đâu?' },
        { text: 'だれもいません。', ipa: 'daremo imasen', vi: 'Không có ai cả.' },
        { text: 'あ、ありました！', ipa: 'a, arimashita', vi: 'A, đây rồi!' },
        { text: '{今日|きょう}は{時間|じかん}がありません。', ipa: 'kyō wa jikan ga arimasen', vi: 'Hôm nay tôi không có thời gian.' },
        { text: 'つくえの{上|うえ}にあります。', ipa: 'tsukue no ue ni arimasu', vi: 'Ở trên bàn.' },
        { text: 'えきの{左|ひだり}にぎんこうがあります。', ipa: 'eki no hidari ni ginkō ga arimasu', vi: 'Bên trái ga có ngân hàng.' },
        { text: 'このちかくにコンビニがありますか。', ipa: 'kono chikaku ni konbini ga arimasu ka', vi: 'Gần đây có cửa hàng tiện lợi không?' },
        { text: 'ねこはベッドの{下|した}にいます。', ipa: 'neko wa beddo no shita ni imasu', vi: 'Con mèo ở dưới giường.' },
        { text: 'すみません、ちょっとようじがあります。', ipa: 'sumimasen, chotto yōji ga arimasu', vi: 'Xin lỗi, tôi có chút việc.' },
        { text: 'スーパーとぎんこうの{間|あいだ}にあります。', ipa: 'sūpā to ginkō no aida ni arimasu', vi: 'Nằm giữa siêu thị và ngân hàng.' },
        { text: 'こうえんでおまつりがあります。', ipa: 'kōen de omatsuri ga arimasu', vi: 'Có lễ hội ở công viên.' },
        { text: '{東京|とうきょう}えきの{南口|みなみぐち}で{会|あ}いましょう。', ipa: 'tōkyō eki no minamiguchi de aimashō', vi: 'Gặp nhau ở cửa nam ga Tokyo nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**あります** ↔ **います**: đừng nuốt đầu từ. Nuốt あ và い thì hai từ nghe như nhau.',
        '**ありません** lên giọng nhẹ rồi hạ ở **se**: arima**se**n.',
        '**ひだり**: ひ là **hi** thở nhẹ, không thành "xi".',
        '**うしろ**: ロ của người Việt hay thành "l" hoặc "r" rung. Chạm đầu lưỡi một cái thật nhẹ.',
        '**{時間|じかん}** (ji-ka-n) ba nhịp. Đọc thành "ji-kan" hai nhịp là thiếu ん.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về nơi ở của bạn',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'うちはどこにありますか。', ro: 'Uchi wa doko ni arimasu ka.', vi: 'Nhà bạn ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: 'ハノイにあります。{大学|だいがく}のちかくです。', ro: 'Hanoi ni arimasu. Daigaku no chikaku desu.', vi: 'Ở Hà Nội ạ. Gần trường đại học.' },
        { who: 'Giám khảo', role: 'examiner', text: 'うちのちかくに{何|なに}がありますか。', ro: 'Uchi no chikaku ni nani ga arimasu ka.', vi: 'Gần nhà bạn có gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'スーパーや{大|おお}きいこうえんがあります。', ro: 'Sūpā ya ōkii kōen ga arimasu.', vi: 'Có siêu thị, công viên lớn các thứ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'きょうだいがいますか。', ro: 'Kyōdai ga imasu ka.', vi: 'Bạn có anh chị em không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、あねがいます。あねは{今|いま}ダナンにいます。', ro: 'Hai, ane ga imasu. Ane wa ima Danan ni imasu.', vi: 'Có ạ, em có chị gái. Chị em đang ở Đà Nẵng.' },
        { who: 'Giám khảo', role: 'examiner', text: 'あなたのへやに{何|なに}がありますか。', ro: 'Anata no heya ni nani ga arimasu ka.', vi: 'Trong phòng bạn có gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'つくえやベッドがあります。つくえの{上|うえ}に{日本語|にほんご}の{本|ほん}がたくさんあります。', ro: 'Tsukue ya beddo ga arimasu. Tsukue no ue ni Nihongo no hon ga takusan arimasu.', vi: 'Có bàn, giường các thứ ạ. Trên bàn có nhiều sách tiếng Nhật.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **ở đâu** → nói nơi lớn trước, rồi thêm một mốc: ハノイにあります。{大学|だいがく}のちかくです。',
        'Hỏi **có gì** → kể hai thứ bằng **や** là đủ, khỏi lo kể thiếu.',
        'Hỏi **きょうだいがいますか** mà không có: **いいえ、いません。ひとりです。** (tôi là con một)',
        'Không nhớ từ chỉ vị trí thì dùng **ちかく** hoặc **となり**, vẫn trả lời được câu hỏi.',
      ],
    },
    {
      t: 'speak',
      id: 'b10-noi-ghi-am',
      part: '1',
      questions: [
        'あなたの うちは どこに ありますか。',
        'うちの ちかくに なにが ありますか。',
        'あなたの へやに なにが ありますか。',
        'きょうだいが いますか。',
        'こんばん じかんが ありますか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b10-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 10 — dịch, chọn động từ và trợ từ, ghép câu, đọc hiểu',
  goal: 'Tự viết câu chỉ vị trí, câu "có gì, có ai", câu hẹn hò có lý do; đọc hiểu bài tả khu nhà ở của Lan.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ kana hay chữ Hán đều được).',
        '**Trắc nghiệm** 12 câu: あります hay います, に hay で, は hay が, vị trí.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Quanh nhà tôi" của Lan.',
        'Xong mục này thì làm **Kiểm tra chặng 2** ở mục tiếp theo.',
      ],
    },
    {
      t: 'quiz',
      id: 'b10-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: '[nơi] に N が あります／います · N は [nơi] に あります／います · N の 上／下／中／前／となり · N1 と N2 の 間 · 何も／だれも ～ません · 時間が あります',
      items: [
        { q: 'Trên bàn có quyển từ điển.', answers: ans('つくえの{上|うえ}にじしょがあります。'), hint: 'つくえ, 上, じしょ' },
        { q: 'Dưới ghế có con mèo.', answers: ans('いすの{下|した}にねこがいます。'), hint: 'いす, 下, ねこ', why: 'Con vật → います.' },
        { q: 'Chìa khoá ở đâu?', answers: ans('かぎはどこにありますか。', 'かぎはどこですか。'), hint: 'かぎ, どこ' },
        { q: 'Cô Yamada đang ở văn phòng.', answers: ans('やまだ{先生|せんせい}はじむしょにいます。', 'やまだ{先生|せんせい}は{今|いま}じむしょにいます。'), hint: 'やまだ先生, じむしょ' },
        { q: 'Gần đây có bưu điện không?', answers: ans('このちかくにゆうびんきょくがありますか。'), hint: 'この ちかく, ゆうびんきょく' },
        { q: 'Ngân hàng ở cạnh cửa hàng tiện lợi.', answers: ans('ぎんこうはコンビニのとなりにあります。', 'ぎんこうはコンビニのとなりです。', 'ぎんこうはコンビニのよこにあります。'), hint: 'ぎんこう, コンビニ, となり' },
        { q: 'Bưu điện nằm giữa ga và trường.', answers: ans('ゆうびんきょくはえきと{学校|がっこう}の{間|あいだ}にあります。', 'ゆうびんきょくはえきと{学校|がっこう}の{間|あいだ}です。'), hint: 'えき, 学校, 間', why: 'Hai mốc nối bằng と.' },
        { q: 'Trong hộp không có gì cả.', answers: ans('はこの{中|なか}に{何|なに}もありません。', 'はこの{中|なか}には{何|なに}もありません。'), hint: 'はこ, 中, 何も' },
        { q: 'Trong lớp không có ai cả.', answers: ans('きょうしつにだれもいません。', 'きょうしつにはだれもいません。'), hint: 'きょうしつ, だれも' },
        { q: 'Tôi có chị gái.', answers: ans('わたしはあねがいます。', 'あねがいます。'), hint: 'あね', why: 'Người thân → います.' },
        { q: 'Vì có hẹn nên tôi về.', answers: ans('やくそくがありますから、かえります。', 'やくそくがありますから、わたしはかえります。'), hint: 'やくそく, から, かえります' },
        { q: 'Có lễ hội ở công viên.', answers: ans('こうえんでおまつりがあります。'), hint: 'こうえん, おまつり', why: 'Sự kiện diễn ra → で.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-bt-chon',
      title: 'Chọn từ đúng',
      items: [
        { q: 'こうえんに{子|こ}どもがおおぜい ___。', options: ['あります', 'します', '{行|い}きます', 'います'], correct: 3, why: 'Người → います.' },
        { q: 'かいだんの{前|まえ} ___ エレベーターがあります。', options: ['に', 'で', 'を', 'へ'], correct: 0, why: 'Vật có mặt ở đó → に. で chỉ dùng cho hành động hoặc sự kiện.' },
        { q: 'えきの{前|まえ}のきっさてん ___ コーヒーを{飲|の}みましょう。', options: ['に', 'が', 'で', 'の'], correct: 2, why: '{飲|の}みます là hành động → nơi đi với で.' },
        { q: '「マイクさんはどこにいますか。」「うち ___ います。」', options: ['で', 'に', 'を', 'が'], correct: 1, why: 'います đi với に, kể cả khi trả lời ngắn.' },
        { q: '"Bên trong cặp":', options: ['{中|なか}のかばん', 'かばん{中|なか}', 'かばんの{中|なか}', 'かばんに{中|なか}'], correct: 2, why: 'Mốc + の + vị trí. {中|なか}のかばん nghĩa là "cái cặp ở trong".' },
        { q: 'れいぞうこにぎゅうにゅう ___ たまごなどがあります。', options: ['や', 'とか', 'が', 'は'], correct: 0, why: 'Có など nên dùng や: kể vài thứ tiêu biểu.' },
        { q: 'あそこに ___ がいますか。——たなかさんです。', options: ['{何|なに}', 'だれ', 'どこ', 'いつ'], correct: 1, why: 'Trả lời là người → だれが.' },
        { q: 'あしたはしけんがあります ___、こんばんべんきょうします。', options: ['でも', 'や', 'まで', 'から'], correct: 3, why: 'Lý do đứng trước → から (Bài 9).' },
        { q: 'へやにだれも ___。', options: ['いません', 'います', 'ありません', 'あります'], correct: 0, why: 'だれも đi với phủ định, và người thì dùng います → いません.' },
        { q: 'えき ___ ちかくにアパートがたくさんあります。', options: ['に', 'が', 'の', 'と'], correct: 2, why: 'ちかく là danh từ → nối bằng の.' },
        { q: '"Trên **tường** có tranh":', options: ['かべの{中|なか}にえがあります。', 'かべにえがあります。', 'かべでえがあります。', 'かべの{下|した}にえがいます。'], correct: 1, why: 'Tranh treo trên mặt tường chỉ cần かべに. かべの{中|なか} là bên trong bức tường.' },
        { q: 'かぎはつくえの{上|うえ}にありません。___ の{下|した}にありますよ。', options: ['まえ', 'ちかく', '{右|みぎ}', 'ベッド'], correct: 3, why: 'Cần một **mốc** trước の{下|した}. Ba từ còn lại là từ chỉ vị trí, không phải đồ vật.' },
      ],
    },
    {
      t: 'build',
      id: 'b10-bt-ghep',
      title: 'Ghép câu — vị trí và lịch bận',
      items: [
        { vi: 'Trong tủ lạnh có nước và sữa.', chips: ['れいぞうこの', '{中|なか}に', '{水|みず}と', 'ぎゅうにゅうが', 'あります。', 'います。'], answer: ['れいぞうこの', '{中|なか}に', '{水|みず}と', 'ぎゅうにゅうが', 'あります。'], ro: 'Reizōko no naka ni mizu to gyūnyū ga arimasu.' },
        { vi: 'Con chó ở phía sau xe.', chips: ['いぬは', '{車|くるま}の', '{後|うし}ろに', 'います。', '{後|うし}ろで'], answer: ['いぬは', '{車|くるま}の', '{後|うし}ろに', 'います。'], ro: 'Inu wa kuruma no ushiro ni imasu.' },
        { vi: 'Ai ở phòng bên cạnh?', chips: ['となりの', 'へやに', 'だれが', 'いますか。', 'だれは'], answer: ['となりの', 'へやに', 'だれが', 'いますか。'], ro: 'Tonari no heya ni dare ga imasu ka.' },
        { vi: 'Tiệm hoa ở bên trái ngân hàng.', chips: ['{花|はな}やは', 'ぎんこうの', '{左|ひだり}に', 'あります。', '{左|ひだり}の'], answer: ['{花|はな}やは', 'ぎんこうの', '{左|ひだり}に', 'あります。'], ro: 'Hanaya wa ginkō no hidari ni arimasu.' },
        { vi: 'Vì không có thời gian nên tôi không đi.', chips: ['{時間|じかん}が', 'ありません', 'から、', '{行|い}きません。', 'いません'], answer: ['{時間|じかん}が', 'ありません', 'から、', '{行|い}きません。'], ro: 'Jikan ga arimasen kara, ikimasen.' },
        { vi: 'Thứ Bảy có tiệc ở ký túc xá.', chips: ['どようびに', 'りょうで', 'パーティーが', 'あります。', 'りょうに'], answer: ['どようびに', 'りょうで', 'パーティーが', 'あります。'], alt: [['りょうで', 'どようびに', 'パーティーが', 'あります。']], ro: 'Doyōbi ni ryō de pātī ga arimasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — わたしのうちのちかく (Quanh nhà tôi)',
      intro: 'Lan viết thư kể cho bạn ở Việt Nam về nơi mình ở. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'わたしのりょうは{東京|とうきょう}の{西|にし}にあります。えきから{10分|じゅっぷん}です。りょうの{前|まえ}に{小|ちい}さいこうえんがあります。こうえんに{大|おお}きいさくらの{木|き}があります。' },
        { label: '2', text: 'えきのちかくにいろいろな{店|みせ}があります。{北口|きたぐち}にスーパーと{本|ほん}やがあります。わたしは{毎日|まいにち}スーパーで{買|か}いものします。{南口|みなみぐち}にはきっさてんやパンやなどがあります。パンやはきっさてんと{花|はな}やの{間|あいだ}にあります。とてもおいしいです。' },
        { label: '3', text: 'わたしのへやはあまり{大|おお}きくないです。へやにつくえやベッドやほんだながあります。まどの{外|そと}にこうえんがありますから、とてもしずかです。となりのへやにキムさんがいます。' },
        { label: '4', text: 'こうえんによくねこがいます。くろいねこです。わたしはそのねこがだいすきです。{来月|らいげつ}こうえんでおまつりがあります。キムさんといっしょに{行|い}きます。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Ký túc xá của tôi ở phía tây Tokyo. Cách ga 10 phút. Trước ký túc xá có công viên nhỏ. Trong công viên có cây anh đào to.',
        '**2**: Gần ga có đủ loại cửa hàng. Cửa bắc có siêu thị và hiệu sách. Ngày nào tôi cũng mua sắm ở siêu thị. Cửa nam có quán cà phê, tiệm bánh mì vân vân. Tiệm bánh mì nằm giữa quán cà phê và tiệm hoa. Rất ngon.',
        '**3**: Phòng tôi không rộng lắm. Trong phòng có bàn, giường, giá sách các thứ. Vì ngoài cửa sổ là công viên nên rất yên tĩnh. Kim ở phòng bên cạnh.',
        '**4**: Trong công viên hay có con mèo. Là mèo đen. Tôi rất thích con mèo đó. Tháng sau có lễ hội ở công viên. Tôi sẽ đi cùng Kim.',
        'Để ý: こうえん**に**ねこがいます (có mặt) nhưng こうえん**で**おまつりがあります (diễn ra).',
      ],
    },
    {
      t: 'mcq',
      id: 'b10-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Trước ký túc xá có gì?', options: ['Công viên nhỏ', 'Nhà ga', 'Siêu thị lớn', 'Trường học'], correct: 0, why: 'りょうの{前|まえ}に{小|ちい}さいこうえんがあります. Nhà ga cách 10 phút.' },
        { q: 'Hiệu sách ở đâu?', options: ['Cửa nam nhà ga', 'Cửa bắc nhà ga', 'Cạnh tiệm hoa', 'Trước ký túc xá'], correct: 1, why: '{北口|きたぐち}にスーパーと{本|ほん}やがあります.' },
        { q: 'Tiệm bánh mì nằm ở đâu?', options: ['Giữa siêu thị và hiệu sách', 'Bên cạnh ký túc xá', 'Giữa quán cà phê và tiệm hoa', 'Trong siêu thị cửa bắc'], correct: 2, why: 'パンやはきっさてんと{花|はな}やの{間|あいだ}にあります, ở phía cửa nam.' },
        { q: 'Vì sao phòng Lan yên tĩnh?', options: ['Vì phòng rất nhỏ', 'Vì không có ai ở phòng bên', 'Vì ký túc xá xa nhà ga', 'Vì ngoài cửa sổ là công viên'], correct: 3, why: 'まどの{外|そと}にこうえんがありますから. Phòng bên có Kim; ga chỉ cách 10 phút.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Con mèo ở phòng của Kim', 'Lan không thích con mèo đen', 'Tháng sau Lan và Kim đi lễ hội', 'Lễ hội diễn ra ở nhà ga'], correct: 2, why: '{来月|らいげつ}こうえんでおまつりがあります。キムさんといっしょに{行|い}きます. Mèo ở công viên và Lan rất thích nó.' },
      ],
    },
  ],
};

/* ══════════════════════════ 8. KIỂM TRA CHẶNG 2 ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b10-kiem-tra',
  kind: 'review',
  title: 'Kiểm tra chặng 2 (Bài 6–10) — đề kiểu JLPT N5',
  goal: 'Tự đo mình đã nắm chặng 2 tới đâu bằng 55 câu đủ 4 phần như đề JLPT N5; dưới 70% ở phần nào thì biết ôn lại bài nào trước khi sang Bài 11.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài kiểm tra',
      items: [
        'Phủ **Bài 6 → Bài 10**: を・で (nơi)・～ませんか・～ましょう, cho và nhận, もう・まだ, tính từ い・な, すき・{上手|じょうず}・{分|わ}かります, から lý do, あります・います và vị trí.',
        '**4 phần như đề thật**: もじ・ごい (chữ & từ) · ぶんぽう (ngữ pháp) · どっかい (đọc hiểu) · ちょうかい (nghe). Tổng **55 câu, mỗi câu 1 điểm**.',
        'Làm **một mạch 60 phút**, không xem lại bài, không bật romaji ở phần đọc. Phần nghe: mỗi bài **chỉ nghe 2 lần**, không mở lời thoại.',
        'Mỗi khối trắc nghiệm hiện **"Đúng x/y"** ở cuối — cộng lại theo bảng điểm bên dưới. Câu sai nào cũng ghi **(Bài N)** trong lời giải để biết ôn ở đâu.',
      ],
    },
    {
      t: 'table',
      caption: 'Cấu trúc đề & thang điểm',
      head: ['Phần', 'Dạng câu', 'Số câu', 'Thời gian gợi ý', 'Đạt (≥ 70%)'],
      rows: [
        ['1. もじ・ごい (chữ & từ vựng)', 'Đọc chữ Hán · viết chữ Hán · chọn từ theo ngữ cảnh · câu cùng nghĩa', '24', '15′', '≥ 17'],
        ['2. ぶんぽう (ngữ pháp)', 'Chọn trợ từ, chọn dạng · sắp xếp câu (★) · điền vào đoạn văn', '17', '17′', '≥ 12'],
        ['3. どっかい (đọc hiểu)', 'Một bức thư ngắn + một tờ thông báo', '5', '10′', '≥ 4'],
        ['4. ちょうかい (nghe)', '課題理解 · ポイント理解 · 発話表現 · 即時応答', '9', '15′', '≥ 7'],
        ['**Tổng**', '', '**55**', '**~60′**', '**≥ 39 (70%)**'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc kết quả',
      items: [
        '**≥ 50 điểm (90%)**: rất chắc — sang Bài 11 ngay.',
        '**39–49 điểm (70–89%)**: đạt — xem lại các câu sai theo bảng "ôn lại bài nào" ở cuối đề rồi học tiếp.',
        '**Dưới 39 điểm**, hoặc **một phần bất kỳ dưới mức "Đạt"**: dừng lại 1–2 buổi ôn đúng các bài được chỉ ra, làm lại phần đó (đề giữ nguyên, tiến độ lưu theo câu) rồi mới sang Bài 11.',
      ],
    },

    /* ── Phần 1: 文字・語彙 ── */
    { t: 'h', text: 'Phần 1 — もじ・ごい (chữ & từ vựng) · 24 câu' },
    {
      t: 'mcq',
      id: 'b10-kt-doc-han',
      title: 'もんだい1 — Chữ in đậm đọc thế nào? (8 câu)',
      items: [
        { q: 'あさ、**新聞** を読みます。', options: ['しんもん', 'あたらしい', 'しんぶん', 'じんぶん'], correct: 2, why: '(Bài 6, 8) 新聞 = しんぶん (báo). Đứng trong 新しい thì 新 đọc あたら.' },
        { q: '**魚** がすきです。', options: ['にく', 'さかな', 'たまご', 'とり'], correct: 1, why: '(Bài 6) 魚 = さかな (cá).' },
        { q: '**お母さん** はおげんきですか。', options: ['おかあさん', 'おばあさん', 'おとうさん', 'おははさん'], correct: 0, why: '(Bài 7) お母さん = おかあさん. Mẹ mình thì gọi 母 = はは.' },
        { q: '**会社** はえきのちかくです。', options: ['がいしゃ', 'かいじゃ', 'しゃかい', 'かいしゃ'], correct: 3, why: '(Bài 7) 会社 = かいしゃ (công ty).' },
        { q: 'このくつは **安い** です。', options: ['たかい', 'やすい', 'ふるい', 'あつい'], correct: 1, why: '(Bài 8) 安い = やすい (rẻ). たかい là 高い, ふるい là 古い.' },
        { q: 'うたが **下手** です。', options: ['へた', 'したて', 'じょうず', 'げて'], correct: 0, why: '(Bài 9) 下手 = へた (kém), cách đọc riêng của cả cụm.' },
        { q: '**左** にぎんこうがあります。', options: ['みぎ', 'にし', 'うしろ', 'ひだり'], correct: 3, why: '(Bài 10) 左 = ひだり (trái). みぎ là 右.' },
        { q: 'かばんの **中** にあります。', options: ['そと', 'なか', 'ちゅう', 'うえ'], correct: 1, why: '(Bài 10) 中 đứng một mình = なか. ちゅう chỉ dùng trong từ ghép như 中国.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-viet-han',
      title: 'もんだい2 — Chữ in đậm viết bằng chữ Hán thế nào? (5 câu)',
      items: [
        { q: 'コーヒーを **のみます**。', options: ['食みます', '飯みます', '欲みます', '飲みます'], correct: 3, why: '(Bài 6) 飲みます: bên trái là 食 (ăn), bên phải là 欠. 食 đứng một mình dùng cho 食べます.' },
        { q: 'このへやは **おおきい** です。', options: ['犬きい', '太きい', '大きい', '天きい'], correct: 2, why: '(Bài 8) 大きい. 犬 (chó) và 太 có thêm một chấm, 天 có thêm nét ngang.' },
        { q: 'このとけいは **ふるい** です。', options: ['右い', '古い', '石い', '占い'], correct: 1, why: '(Bài 8) 古い: 十 trên 口. 右 là bên phải, 石 là đá.' },
        { q: 'きょうは **あめ** です。', options: ['雨', '両', '南', '用'], correct: 0, why: '(Bài 9) 雨 có bốn giọt nước bên trong. 南 là phía nam.' },
        { q: '**ひがし** にうみがあります。', options: ['東', '車', '束', '果'], correct: 0, why: '(Bài 10) 東 = mặt trời 日 sau cây 木. 車 là xe.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-tu-ngu-canh',
      title: 'もんだい3 — Chọn từ đúng cho chỗ（　）(7 câu)',
      items: [
        { q: 'きのうとしょかんで{本|ほん}を{2時間|にじかん}（　）。', options: ['{聞|き}きました', '{書|か}きます', '{飲|の}みました', '{読|よ}みました'], correct: 3, why: '(Bài 6) {本|ほん}を → {読|よ}みます, và きのう là quá khứ. {聞|き}きます đi với おんがく.' },
        { q: 'わたしのたんじょうびに、{父|ちち}にとけいを（　）。', options: ['くれました', 'もらいました', 'ならいました', '{出|だ}しました'], correct: 1, why: '(Bài 7) {父|ちち}に…もらいました = nhận từ bố. くれました thì người cho phải đi với は hoặc が; ならいました là học, {出|だ}しました là gửi, nộp.' },
        { q: '「しゅくだいをしましたか。」「いいえ、（　）です。」', options: ['もう', 'まだ', 'よく', 'ぜひ'], correct: 1, why: '(Bài 7) Chưa làm → まだです.' },
        { q: 'このコーヒーは（　）です。{水|みず}をください。', options: ['さむい', 'ひま', 'あつい', 'きれい'], correct: 2, why: '(Bài 8) Đồ uống nóng → あつい. さむい chỉ nói thời tiết.' },
        { q: 'しけんは（　）むずかしくないです。', options: ['あまり', 'とても', '{少|すこ}し', 'だいたい'], correct: 0, why: '(Bài 8) Có phủ định, ý "không … lắm" → あまり.' },
        { q: 'フランス{語|ご}は（　）{分|わ}かりません。', options: ['だいたい', 'たくさん', 'ぜんぜん', 'はやく'], correct: 2, why: '(Bài 9) ぜんぜん + phủ định = hoàn toàn không. だいたい đi với khẳng định.' },
        { q: 'スーパーとぎんこうの（　）にゆうびんきょくがあります。', options: ['{中|なか}', '{上|うえ}', '{間|あいだ}', '{外|そと}'], correct: 2, why: '(Bài 10) A と B の {間|あいだ} = ở giữa A và B.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-cung-nghia',
      title: 'もんだい4 — Chọn câu có nghĩa GẦN NHẤT với câu đã cho (4 câu)',
      items: [
        { q: '**ランさんはマイクさんに{本|ほん}をあげました。**', options: ['ランさんはマイクさんに{本|ほん}をもらいました。', 'マイクさんはランさんに{本|ほん}をあげました。', 'ランさんはマイクさんに{本|ほん}をかりました。', 'マイクさんはランさんに{本|ほん}をもらいました。'], correct: 3, why: '(Bài 7) Lan cho ⇔ Mike nhận. Người nhận của câu gốc thành chủ đề của câu もらいました.' },
        { q: '**このまちはしずかじゃありません。**', options: ['このまちはきれいです。', 'このまちはにぎやかです。', 'このまちは{小|ちい}さいです。', 'このまちはべんりです。'], correct: 1, why: '(Bài 8) Không yên tĩnh ⇔ náo nhiệt (にぎやか).' },
        { q: '**わたしはうたが{上手|じょうず}じゃありません。**', options: ['わたしはうたが{下手|へた}です。', 'わたしはうたがきらいです。', 'わたしはうたがすきです。', 'わたしはうたが{分|わ}かりません。'], correct: 0, why: '(Bài 9) Không giỏi ⇔ kém ({下手|へた}). Không giỏi không có nghĩa là ghét.' },
        { q: '**ねこはいすの{下|した}にいます。**', options: ['いすはねこの{下|した}にあります。', 'ねこはいすの{上|うえ}にいます。', 'いすはねこの{上|うえ}にあります。', 'ねこはいすのとなりにいます。'], correct: 2, why: '(Bài 10) Mèo ở dưới ghế ⇔ ghế ở trên con mèo.' },
      ],
    },

    /* ── Phần 2: 文法 ── */
    { t: 'h', text: 'Phần 2 — ぶんぽう (ngữ pháp) · 17 câu' },
    {
      t: 'mcq',
      id: 'b10-kt-tro-tu',
      title: 'もんだい1 — Chọn từ cho chỗ（　）(9 câu)',
      items: [
        { q: '{毎日|まいにち}パン（　）{食|た}べます。', options: ['が', 'に', 'を', 'で'], correct: 2, why: '(Bài 6) Tân ngữ của động từ hành động → を.' },
        { q: 'きっさてん（　）{友|とも}だちと{話|はな}しました。', options: ['で', 'に', 'を', 'へ'], correct: 0, why: '(Bài 6) Nơi làm hành động → で.' },
        { q: 'いっしょにえいがを（　）。——ええ、{見|み}ましょう。', options: ['{見|み}ましたか', '{見|み}ませんか', '{見|み}ませんでしたか', '{見|み}ますから'], correct: 1, why: '(Bài 6) Câu đáp nhận lời nên câu trước là lời rủ → {見|み}ませんか.' },
        { q: 'わたしは{母|はは}（　）{花|はな}をあげました。', options: ['を', 'が', 'で', 'に'], correct: 3, why: '(Bài 7) Người nhận → に.' },
        { q: 'あにはわたしにセーターを（　）。', options: ['もらいました', 'あげました', 'くれました', 'かりました'], correct: 2, why: '(Bài 7) Người khác cho tôi, người cho là chủ đề → くれました.' },
        { q: 'しずか（　）へやがすきです。', options: ['な', 'の', 'い', 'に'], correct: 0, why: '(Bài 8) Tính từ な đứng trước danh từ → な.' },
        { q: 'このりょうりはおいしいです（　）、{高|たか}いです。', options: ['と', 'や', 'の', 'が'], correct: 3, why: '(Bài 8) Hai ý ngược nhau trong một câu → が.' },
        { q: 'わたしは{日本|にほん}のアニメ（　）だいすきです。', options: ['を', 'が', 'に', 'で'], correct: 1, why: '(Bài 9) すき, だいすき đi với が.' },
        { q: 'こうえんに{男|おとこ}の{子|こ}が（　）。', options: ['います', 'あります', 'します', '{見|み}ます'], correct: 0, why: '(Bài 10) Người → います.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-sap-xep',
      title: 'もんだい2 — Sắp xếp: từ nào đứng ở vị trí ★? (4 câu)',
      items: [
        { q: 'やまだ{先生|せんせい}は ＿＿ ＿＿ ★ ＿＿ です。（ 1. しんせつ　2. {人|ひと}　3. とても　4. な ）', options: ['しんせつ', '{人|ひと}', 'とても', 'な'], correct: 3, why: '(Bài 8) Câu đúng: やまだ{先生|せんせい} は とても しんせつ **な** {人|ひと} です。 → ★ = な.' },
        { q: 'ゆうびんきょくは ＿＿ ＿＿ ★ ＿＿ あります。（ 1. の　2. となり　3. に　4. えき ）', options: ['の', 'となり', 'に', 'えき'], correct: 1, why: '(Bài 10) Câu đúng: ゆうびんきょく は えき の **となり** に あります。 → ★ = となり.' },
        { q: 'あしたは ＿＿ ＿＿ ★ ＿＿ ねます。（ 1. から　2. です　3. しけん　4. はやく ）', options: ['から', 'です', 'しけん', 'はやく'], correct: 0, why: '(Bài 9) Câu đúng: あした は しけん です **から** はやく ねます。 → ★ = から.' },
        { q: 'わたしは ＿＿ ＿＿ ★ ＿＿ もらいました。（ 1. に　2. を　3. ケーキ　4. キムさん ）', options: ['に', 'を', 'ケーキ', 'キムさん'], correct: 2, why: '(Bài 7) Câu đúng: わたし は キムさん に **ケーキ** を もらいました。 → ★ = ケーキ.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい3 — Đoạn văn có chỗ trống (4 câu)',
      intro: 'Mike viết về một ngày Chủ nhật. Đọc cả đoạn, rồi chọn từ cho các chỗ （１）–（４）.',
      paras: [
        { text: 'にちようび、ぼくはキムさんとしぶやへ{行|い}きました。しぶやは{人|ひと}がとても（１）です。' },
        { text: 'えきの{前|まえ}の{店|みせ}（２）ラーメンを{食|た}べました。その{店|みせ}は{小|ちい}さいです（３）、とてもおいしいです。' },
        { text: 'それから、キムさんのたんじょうびのプレゼントを{買|か}いました。キムさんはねこがすきです（４）、ねこのカードをあげました。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-doan-van',
      title: 'Câu hỏi もんだい3 (4 câu)',
      items: [
        { q: '（１）', options: ['{高|たか}い', '{多|おお}い', '{長|なが}い', '{新|あたら}しい'], correct: 1, why: '(Bài 9) {人|ひと}が{多|おお}い = đông người. {高|たか}い, {長|なが}い không đi với {人|ひと} theo nghĩa này.' },
        { q: '（２）', options: ['に', 'を', 'や', 'で'], correct: 3, why: '(Bài 6) Ăn ở quán → hành động → で.' },
        { q: '（３）', options: ['から', 'と', 'が', 'も'], correct: 2, why: '(Bài 8) "Nhỏ **nhưng** rất ngon" → が. から cho nghĩa "vì nhỏ nên ngon", không hợp.' },
        { q: '（４）', options: ['から', 'が', 'まで', 'や'], correct: 0, why: '(Bài 9) "**Vì** Kim thích mèo nên tặng thiệp hình mèo" → から.' },
      ],
    },

    /* ── Phần 3: 読解 ── */
    { t: 'h', text: 'Phần 3 — どっかい (đọc hiểu) · 5 câu' },
    {
      t: 'passage',
      title: 'もんだい1 — ランさんのメール (Thư của Lan)',
      intro: 'Lan viết cho Kim. Đọc rồi trả lời 3 câu hỏi. (Không bật romaji — như đề thật.)',
      paras: [
        { text: 'キムさん、こんにちは。きのうはたんじょうびのプレゼントをありがとうございました。とてもきれいなかばんですね。{毎日|まいにち}{学校|がっこう}へこのかばんで{行|い}きます。' },
        { text: 'わたしはりょうりがあまり{上手|じょうず}じゃありませんが、どようびにベトナムのりょうりをつくります。いっしょに{食|た}べませんか。マイクさんも{来|き}ます。たなかさんはアルバイトがありますから、{来|き}ません。' },
        { text: 'わたしのへやはりょうのさんがいです。エレベーターの{右|みぎ}にあります。{12時|じゅうにじ}に{来|き}ませんか。ラン' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-doc-hieu-1',
      title: 'Câu hỏi もんだい1 (3 câu)',
      items: [
        { q: 'Kim đã tặng Lan gì?', options: ['Cặp', 'Hoa', 'Món ăn Việt Nam', 'Thiệp'], correct: 0, why: '(Bài 7, 8) プレゼントをありがとうございました。とてもきれいなかばんですね.' },
        { q: 'Thứ Bảy ai tới phòng Lan?', options: ['Kim được mời, và Tanaka', 'Kim được mời, và Mike', 'Chỉ có Tanaka', 'Mike và Tanaka'], correct: 1, why: '(Bài 6, 9) マイクさんも{来|き}ます. Tanaka có ca làm thêm nên không tới.' },
        { q: 'Phòng Lan ở đâu?', options: ['Tầng 3, bên trái thang máy', 'Tầng 2, bên phải thang máy', 'Tầng 3, trước thang máy', 'Tầng 3, bên phải thang máy'], correct: 3, why: '(Bài 10) さんがい, エレベーターの{右|みぎ}にあります. {右|みぎ} là bên phải.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい2 — おしらせ (Thông báo)',
      intro: 'Tờ thông báo dán ở thư viện. Tìm thông tin để trả lời 2 câu hỏi.',
      paras: [
        { label: 'さくらとしょかんのおしらせ', text: '{8月|はちがつ}{10日|とおか}（どようび）にとしょかんの{前|まえ}のこうえんでおまつりがあります。{食|た}べものの{店|みせ}やゲームの{店|みせ}があります。' },
        { label: 'いつ', text: '{午後|ごご}{3時|さんじ}から{8時|はちじ}までです。{雨|あめ}の{日|ひ}はありません。' },
        { label: 'としょかん', text: '{8月|はちがつ}{10日|とおか}は{12時|じゅうにじ}までです。{午後|ごご}は{休|やす}みです。{車|くるま}はとしょかんの{後|うし}ろにおねがいします。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-doc-hieu-2',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Lễ hội diễn ra ở đâu?', options: ['Trong thư viện', 'Phía sau thư viện', 'Công viên trước thư viện', 'Trước công viên có xe'], correct: 2, why: '(Bài 10) としょかんの{前|まえ}のこうえんでおまつりがあります. Phía sau thư viện là chỗ để xe.' },
        { q: 'Câu nào **đúng** với thông báo?', options: ['Trời mưa thì không có lễ hội', 'Lễ hội bắt đầu từ buổi sáng', 'Chiều mùng 10 thư viện mở cửa', 'Lễ hội có tới 10 giờ tối'], correct: 0, why: '(Bài 9, 10) {雨|あめ}の{日|ひ}はありません. Lễ hội từ 3 giờ chiều tới 8 giờ; buổi chiều thư viện nghỉ.' },
      ],
    },

    /* ── Phần 4: 聴解 ── */
    { t: 'h', text: 'Phần 4 — ちょうかい (nghe) · 9 câu' },
    {
      t: 'listen',
      id: 'b10-kt-nghe-1',
      title: 'もんだい1 — Tanaka mua gì? (課題理解)',
      note: 'Dạng 課題理解. Nghe 2 lần rồi trả lời: "Tanaka phải mua **những gì**?". Lan kiểm tủ lạnh rồi mới nói.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'ランさん、スーパーへ{行|い}きます。{何|なに}を{買|か}いましょうか。', ro: 'Ran-san, sūpā e ikimasu. Nani o kaimashō ka.', vi: 'Lan ơi, mình đi siêu thị đây. Mua gì nhỉ?' },
        { who: 'ラン', voice: 'ja-nu', text: 'えっと、れいぞうこににくがあります。でも、やさいがぜんぜんありません。', ro: 'Etto, reizōko ni niku ga arimasu. Demo, yasai ga zenzen arimasen.', vi: 'Ờ, trong tủ lạnh có thịt. Nhưng rau thì hoàn toàn không có.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、やさいを{買|か}います。たまごはありますか。', ro: 'Ja, yasai o kaimasu. Tamago wa arimasu ka.', vi: 'Vậy mình mua rau. Trứng có không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'たまごもあります。あ、{飲|の}みものがありません。おちゃもおねがいします。', ro: 'Tamago mo arimasu. A, nomimono ga arimasen. Ocha mo onegaishimasu.', vi: 'Trứng cũng có. A, không có đồ uống. Bạn mua cả trà nữa nhé.' },
        { who: 'たなか', voice: 'ja-nam', text: '{分|わ}かりました。', ro: 'Wakarimashita.', vi: 'Mình rõ rồi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-nghe-1-cau',
      title: 'Câu hỏi もんだい1 (2 câu)',
      items: [
        { q: 'Tanaka phải mua gì?', options: ['Thịt và trứng', 'Rau và trà', 'Rau và trứng', 'Thịt và trà'], correct: 1, why: '(Bài 6, 10) やさいがぜんぜんありません, {飲|の}みものがありません. Thịt và trứng đã có.' },
        { q: 'Trong tủ lạnh đang có gì?', options: ['Rau và trà', 'Thịt và rau', 'Thịt và trứng', 'Không có gì'], correct: 2, why: '(Bài 10) にくがあります, たまごもあります.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-kt-nghe-2',
      title: 'もんだい2 — Vì sao Mike thích quán đó? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Mike thích quán đó **vì sao**, và quán **ở đâu**?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'マイクさん、このまちにいいきっさてんがありますか。', ro: 'Maiku-san, kono machi ni ii kissaten ga arimasu ka.', vi: 'Mike ơi, ở khu này có quán cà phê nào hay không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'ええ。ぼくは{西口|にしぐち}の{古|ふる}いきっさてんがすきです。', ro: 'Ē. Boku wa nishiguchi no furui kissaten ga suki desu.', vi: 'Có. Mình thích quán cà phê cổ ở cửa tây.' },
        { who: 'ラン', voice: 'ja-nu', text: 'コーヒーがおいしいですか。', ro: 'Kōhī ga oishii desu ka.', vi: 'Cà phê ngon à?' },
        { who: 'マイク', voice: 'ja-nam', text: 'コーヒーはあまりおいしくないです。でも、とてもしずかですから、よくそこでべんきょうします。', ro: 'Kōhī wa amari oishikunai desu. Demo, totemo shizuka desu kara, yoku soko de benkyō shimasu.', vi: 'Cà phê thì không ngon lắm. Nhưng vì rất yên tĩnh nên mình hay học ở đó.' },
        { who: 'ラン', voice: 'ja-nu', text: 'そうですか。えきからちかいですか。', ro: 'Sō desu ka. Eki kara chikai desu ka.', vi: 'Vậy à. Có gần ga không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。{本|ほん}やのとなりです。', ro: 'Hai. Hon\'ya no tonari desu.', vi: 'Gần. Cạnh hiệu sách.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-nghe-2-cau',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Vì sao Mike thích quán cà phê đó?', options: ['Vì cà phê ngon', 'Vì yên tĩnh', 'Vì quán mới', 'Vì giá rẻ'], correct: 1, why: '(Bài 8, 9) とてもしずかですから. Cà phê thì あまりおいしくないです; quán thì {古|ふる}い (cổ).' },
        { q: 'Quán ở đâu?', options: ['Cửa tây, cạnh hiệu sách', 'Cửa đông, cạnh hiệu sách', 'Cửa tây, trong nhà ga', 'Cửa đông, trước ngân hàng'], correct: 0, why: '(Bài 10) {西口|にしぐち}のきっさてん, {本|ほん}やのとなりです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-kt-nghe-3',
      title: 'もんだい3 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu. **Tình huống A**: bạn đưa quà sinh nhật cho bạn mình. **Tình huống B**: có người rủ đi ăn tối nay nhưng bạn bận.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'たんじょうび、おめでとうございます。どうぞ。', ro: 'Tanjōbi, omedetō gozaimasu. Dōzo.', vi: 'Chúc mừng sinh nhật. Tặng bạn.' },
        { who: 'A-2', voice: 'ja-nu', text: 'たんじょうびはいつですか。', ro: 'Tanjōbi wa itsu desu ka.', vi: 'Sinh nhật bạn là khi nào?' },
        { who: 'A-3', voice: 'ja-nu', text: 'プレゼントをください。', ro: 'Purezento o kudasai.', vi: 'Cho tôi quà.' },
        { who: 'B-1', voice: 'ja-nam', text: 'こんばんは{何|なに}もありません。', ro: 'Konban wa nani mo arimasen.', vi: 'Tối nay tôi không có việc gì.' },
        { who: 'B-2', voice: 'ja-nam', text: 'ええ、{食|た}べましょう。', ro: 'Ē, tabemashō.', vi: 'Ừ, ăn đi.' },
        { who: 'B-3', voice: 'ja-nam', text: 'すみません。こんばんはちょっと……。', ro: 'Sumimasen. Konban wa chotto……', vi: 'Xin lỗi. Tối nay thì hơi…' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-nghe-3-cau',
      title: 'Câu hỏi もんだい3 (2 câu)',
      items: [
        { q: 'Tình huống A (đưa quà sinh nhật) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: '(Bài 7) おめでとうございます + どうぞ khi đưa quà. プレゼントをください là xin quà.' },
        { q: 'Tình huống B (bận, từ chối) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: '(Bài 9) ～はちょっと…… là từ chối khéo. Hai câu kia nghĩa là đang rảnh hoặc nhận lời.' },
      ],
    },
    {
      t: 'listen',
      id: 'b10-kt-nghe-4',
      title: 'もんだい4 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 3 câu, mỗi câu chỉ nghe 2 lần.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'そのセーターはだれにもらいましたか。', ro: 'Sono sētā wa dare ni moraimashita ka.', vi: 'Áo len đó bạn được ai tặng?' },
        { who: 'Câu 2', voice: 'ja-nu', text: '{新|あたら}しいへやはどうですか。', ro: 'Atarashii heya wa dō desu ka.', vi: 'Phòng mới thế nào?' },
        { who: 'Câu 3', voice: 'ja-nam', text: '{日本語|にほんご}が{上手|じょうず}ですね。', ro: 'Nihongo ga jōzu desu ne.', vi: 'Bạn giỏi tiếng Nhật nhỉ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-nghe-4-cau',
      title: 'Câu hỏi もんだい4 — chọn câu đáp (3 câu)',
      items: [
        { q: 'Câu 1: そのセーターはだれにもらいましたか。', options: ['あねにあげました。', 'はい、もらいました。', 'あねにもらいました。'], correct: 2, why: '(Bài 7) だれに → nêu người tặng: あねにもらいました. Có từ để hỏi nên không đáp はい.' },
        { q: 'Câu 2: {新|あたら}しいへやはどうですか。', options: ['{小|ちい}さいですが、きれいです。', '{大|おお}きいえきの{前|まえ}にあります。', 'はい、{新|あたら}しいへやです。'], correct: 0, why: '(Bài 8) どうですか hỏi cảm nhận → nhận xét bằng tính từ. えきの{前|まえ}にあります trả lời "ở đâu".' },
        { q: 'Câu 3: {日本語|にほんご}が{上手|じょうず}ですね。', options: ['はい、{日本語|にほんご}がすきですか。', 'いいえ、まだまだです。', 'ありました。'], correct: 1, why: '(Bài 9) Được khen → まだまだです.' },
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Chấm điểm & ôn lại' },
    {
      t: 'table',
      caption: 'Dưới 70% ở phần / nhóm câu nào → ôn lại bài nào',
      head: ['Nhóm câu bạn sai nhiều', 'Ôn lại', 'Ôn gì trước tiên'],
      rows: [
        ['Câu về を・で (nơi), lời rủ ～ませんか／～ましょう', '**Bài 6**', 'Bảng động từ có を; điểm "で nơi hành động"; cách rủ và nhận lời.'],
        ['Câu về あげます・もらいます・くれます, もう・まだ', '**Bài 7**', 'Vẽ mũi tên người cho → người nhận; nhớ くれます là "cho tôi".'],
        ['Câu về phủ định tính từ, な trước danh từ, とても・あまり, ～が', '**Bài 8**', 'Bảng hai nhóm い／な; いい → よくない; きれい thuộc nhóm な.'],
        ['Câu về すき・{上手|じょうず}・{分|わ}かります, から, どうして', '**Bài 9**', 'Năm từ đi với が; です + から khi lý do là danh từ.'],
        ['Câu về あります・います, vị trí, に ↔ で', '**Bài 10**', 'Điểm ② ③ (は hay が), điểm ④ (mốc + の + vị trí), điểm ⑦ (sự kiện dùng で).'],
        ['Đọc và viết chữ Hán (もんだい1, 2 của Phần 1)', '**Mục Chữ Hán** của Bài 6–10', 'Đọc to bảng cặp; viết lại các chữ ✍ dễ nhầm: 大・天, {右|みぎ}・{左|ひだり}, 飲・食.'],
        ['Phần nghe (ちょうかい) dưới 7/9', '**Mục Nghe** của Bài 8–10', 'Nghe lại không mở lời thoại; vẽ nháp vị trí; chờ câu sau でも, から.'],
        ['Phần đọc (どっかい) dưới 4/5', '**Mục Bài tập** (bài đọc) của Bài 7–10', 'Đọc câu hỏi trước, rồi dò lại đúng câu chứa từ khoá trong bài.'],
      ],
    },
    {
      t: 'note',
      title: 'Trước khi sang Bài 11',
      items: [
        'Bài 11 học **đếm**: ～つ, ～{人|ひと}, ～まい, ～だい, ～{本|ほん}. Tất cả lắp vào đúng khung câu của bài này: つくえの{上|うえ}に{本|ほん}が**5さつ**あります. Chưa chắc あります／います thì ôn lại điểm ① Bài 10 trước.',
        'Gọi 📞 **CuongMini** và tự nói 6 câu: phòng mình có gì, gần nhà có gì, mình thích gì, giỏi gì, hay làm gì, vì sao học tiếng Nhật. Nói trôi được là bạn đã xong chặng 2. 🎉',
      ],
    },
  ],
};

export const BAI_10: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP, KIEM_TRA];
