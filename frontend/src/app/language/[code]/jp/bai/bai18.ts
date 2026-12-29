/**
 * KHOÁ JP · Bài 18 — Thể từ điển: N が できます, V る ことが できます, しゅみは V る ことです, ～まえに (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả lời hẹn "không làm nổi" (Bài 15) và ～まえに (Bài 16). Thể khả năng (食べられます) để N4.
 * Chữ viết: ôn chữ cũ trong từ ghép ({読書|どくしょ}, {母国語|ぼこくご}) và ở thể từ điển ({来|く}る);
 * chữ N4 gặp trong từ của bài (運, 動, 楽) ghi rõ "nhận mặt là đủ".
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
  id: 'b18-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: しゅみは えを かく ことです・カードで はらう ことが できますか・ねる まえに',
  goal: 'Nói sở thích bằng một việc, nói mình làm được và không làm được gì, hỏi ở đây có làm được không, kể việc làm trước một việc khác.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 18 — hôm nay học gì',
      items: [
        '**しゅみは V る ことです** = sở thích của tôi là (việc) V.',
        '**V る ことが できます** = V được, có thể V · **～ことが できません** = không V được.',
        '**N が できます** = làm được N: {日本語|にほんご}**が**できます.',
        '**V る まえに、…** = trước khi V thì ….',
        'Nền của cả bài là **thể từ điển**: {飲|の}みます → {飲|の}**む**. Đây là dạng bạn tra trong từ điển.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 18 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Ngày làm quen của câu lạc bộ', 'Nói sở thích, nói mình biết làm gì, tới mức nào.', 'しゅみは～ことです, ～ことができます'],
        ['2. Quầy lễ tân khách sạn', 'Hỏi có trả bằng thẻ được không, có dùng mạng được không.', '～ことができますか'],
        ['3. Nói về thói quen buổi tối', 'Kể việc làm trước khi ngủ, trước khi sang Nhật.', 'V るまえに, N のまえに'],
      ],
    },
    {
      t: 'p',
      text: 'Tới giờ bạn học động từ ở dạng ます vì đó là dạng **lịch sự**. Trong từ điển lại không có {飲|の}みます, chỉ có **{飲|の}む**. Dạng gốc này gọi là **thể từ điển**. Nó đứng trước こと, まえに, và sẽ là nền cho nói chuyện thân mật ở Bài 20.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Câu lạc bộ: しゅみは {何|なん}ですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trường tổ chức buổi giới thiệu câu lạc bộ. Tanaka hỏi chuyện Lan và Mike.',
    },
    {
      t: 'dialogue',
      title: 'Ở bàn đăng ký',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさん、しゅみは{何|なん}ですか。', ro: 'Ran-san, shumi wa nan desu ka.', vi: 'Lan ơi, sở thích của bạn là gì?' },
        { who: 'ラン', role: 'a', text: 'えをかくことです。しゃしんをとることもすきです。', ro: 'E o kaku koto desu. Shashin o toru koto mo suki desu.', vi: 'Là vẽ tranh. Mình cũng thích chụp ảnh nữa.' },
        { who: 'たなか', role: 'b', text: 'いいですね。マイクさんはどんなスポーツができますか。', ro: 'Ii desu ne. Maiku-san wa donna supōtsu ga dekimasu ka.', vi: 'Hay nhỉ. Mike chơi được môn thể thao nào?' },
        { who: 'マイク', role: 'b', text: 'サッカーができます。およぐこともできます。{500|ごひゃく}メートルぐらいです。', ro: 'Sakkā ga dekimasu. Oyogu koto mo dekimasu. Gohyakumētoru gurai desu.', vi: 'Mình đá bóng được. Bơi cũng được. Khoảng 500 mét.' },
        { who: 'たなか', role: 'b', text: 'すごいですね。わたしはぜんぜんおよぐことができません。', ro: 'Sugoidesu ne. Watashi wa zenzen oyogu koto ga dekimasen.', vi: 'Giỏi thật. Mình thì hoàn toàn không biết bơi.' },
        { who: 'ラン', role: 'a', text: 'たなかさんは{何|なに}かがっきができますか。', ro: 'Tanaka-san wa nanika gakki ga dekimasu ka.', vi: 'Tanaka có chơi được nhạc cụ nào không?' },
        { who: 'たなか', role: 'b', text: 'ええ、ギターをひくことができます。でも、まだ{下手|へた}です。', ro: 'Ē, gitā o hiku koto ga dekimasu. Demo, mada heta desu.', vi: 'Có, mình chơi được ghi ta. Nhưng còn kém lắm.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**えをかくこと**: かきます → か**く** + こと = "việc vẽ tranh". こと biến cả hành động thành **danh từ**.',
        'Hỏi {趣味|しゅみ} thì đáp bằng danh từ, nên không nói ~~しゅみはえをかきます~~.',
        '**サッカーができます**: できます đi thẳng với danh từ bằng **が**.',
        '**およぐことができます**: với động từ thì phải thêm **こと**.',
        '**{何|なに}か がっき** = nhạc cụ nào đó. **すごい** = giỏi quá, ghê thật. **{500|ごひゃく}メートル** đọc ごひゃくメートル.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'しゅみはえをかくことです。', ro: 'Shumi wa e o kaku koto desu.', vi: 'Sở thích của tôi là vẽ tranh.' },
        { en: 'サッカーができます。', ro: 'Sakkā ga dekimasu.', vi: 'Tôi chơi được bóng đá.' },
        { en: 'およぐことができます。', ro: 'Oyogu koto ga dekimasu.', vi: 'Tôi biết bơi.' },
        { en: 'わたしはおよぐことができません。', ro: 'Watashi wa oyogu koto ga dekimasen.', vi: 'Tôi không biết bơi.' },
        { en: '{何|なに}かがっきができますか。', ro: 'Nanika gakki ga dekimasu ka.', vi: 'Bạn chơi được nhạc cụ nào không?' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Khách sạn: カードで はらう ことが できますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike nhận phòng ở một khách sạn nhỏ và hỏi nhân viên lễ tân.',
    },
    {
      t: 'dialogue',
      title: 'Ở quầy lễ tân',
      lines: [
        { who: 'マイク', role: 'b', text: 'すみません、カードではらうことができますか。', ro: 'Sumimasen, kādo de harau koto ga dekimasu ka.', vi: 'Xin lỗi, trả bằng thẻ được không ạ?' },
        { who: 'うけつけ', role: 'b', text: 'はい、できます。げんきんでもだいじょうぶです。', ro: 'Hai, dekimasu. Genkin demo daijōbu desu.', vi: 'Dạ được. Tiền mặt cũng không sao ạ.' },
        { who: 'マイク', role: 'b', text: 'へやでインターネットをつかうことができますか。', ro: 'Heya de intānetto o tsukau koto ga dekimasu ka.', vi: 'Trong phòng có dùng Internet được không?' },
        { who: 'うけつけ', role: 'b', text: 'はい。ワイファイがあります。', ro: 'Hai. Waifai ga arimasu.', vi: 'Dạ có. Khách sạn có Wi-Fi ạ.' },
        { who: 'マイク', role: 'b', text: 'よかったです。あさごはんは{何時|なんじ}から{食|た}べることができますか。', ro: 'Yokattadesu. Asagohan wa nanji kara taberu koto ga dekimasu ka.', vi: 'May quá. Bữa sáng ăn được từ mấy giờ?' },
        { who: 'うけつけ', role: 'b', text: '{7時|しちじ}から{9時|くじ}{半|はん}までです。{10時|じゅうじ}からは{食|た}べることができません。', ro: 'Shichiji kara kujihan made desu. Jūji kara wa taberu koto ga dekimasen.', vi: 'Từ 7 giờ tới 9 rưỡi ạ. Từ 10 giờ thì không ăn được nữa.' },
        { who: 'マイク', role: 'b', text: '{分|わ}かりました。あしたチェックアウトのまえに、にもつをおくることができますか。', ro: 'Wakarimashita. Ashita chekkuauto no mae ni, nimotsu o okuru koto ga dekimasu ka.', vi: 'Tôi hiểu rồi. Mai trước khi trả phòng, tôi gửi hành lý đi được không?' },
        { who: 'うけつけ', role: 'b', text: 'はい、こちらでできます。', ro: 'Hai, kochira de dekimasu.', vi: 'Dạ, gửi ở đây được ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        'Ở đây **できます** không nói về tài năng mà nói **điều kiện, quy định cho phép**: ở chỗ này có làm được việc đó không.',
        'Trả lời ngắn: **はい、できます** ／ **いいえ、できません**. Không cần nhắc lại cả câu.',
        '**げんきんでもだいじょうぶです** = tiền mặt cũng được (N でも いい, Bài 15).',
        '**チェックアウトのまえに** = trước khi trả phòng. Danh từ + **の** + まえに.',
        '**{10時|じゅうじ}からは**{食|た}べることができません: thêm は để đối chiếu với khoảng giờ trước đó.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'カードではらうことができますか。', ro: 'Kādo de harau koto ga dekimasu ka.', vi: 'Trả bằng thẻ được không?' },
        { en: 'はい、できます。', ro: 'Hai, dekimasu.', vi: 'Dạ được.' },
        { en: 'へやでインターネットをつかうことができます。', ro: 'Heya de intānetto o tsukau koto ga dekimasu.', vi: 'Trong phòng dùng được Internet.' },
        { en: '{10時|じゅうじ}からは{食|た}べることができません。', ro: 'Jūji kara wa taberu koto ga dekimasen.', vi: 'Từ 10 giờ thì không ăn được.' },
        { en: 'チェックアウトのまえに、にもつをおくります。', ro: 'Chekkuauto no mae ni, nimotsu o okurimasu.', vi: 'Trước khi trả phòng tôi gửi hành lý.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Trước khi ngủ: ねる まえに {何|なに}を しますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Cô Yamada hỏi Kim cách học tiếng Nhật ở nhà.',
    },
    {
      t: 'dialogue',
      title: 'Sau giờ học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'キムさん、かんじが{上手|じょうず}になりましたね。', ro: 'Kimu-san, kanji ga jōzu ni narimashita ne.', vi: 'Kim này, chữ Hán của em tiến bộ rồi đấy.' },
        { who: 'キム', role: 'c', text: 'ありがとうございます。{毎日|まいにち}ねるまえに、{十|とお}ぐらい{書|か}いています。', ro: 'Arigatō gozaimasu. Mainichi neru mae ni, tō gurai kaite imasu.', vi: 'Em cảm ơn cô. Tối nào trước khi ngủ em cũng viết khoảng mười chữ.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。{日本|にほん}へ{来|く}るまえにもべんきょうしましたか。', ro: 'Ii desu ne. Nihon e kuru mae ni mo benkyō shimashita ka.', vi: 'Tốt lắm. Trước khi sang Nhật em có học không?' },
        { who: 'キム', role: 'c', text: 'はい、{二年|にねん}まえにはじめました。でも、{話|はな}すことはなかなかできませんでした。', ro: 'Hai, ninen mae ni hajimemashita. Demo, hanasu koto wa nakanaka dekimasen deshita.', vi: 'Có ạ, em bắt đầu hai năm trước. Nhưng mãi mà không nói được.' },
        { who: 'やまだ先生', role: 'c', text: '{今|いま}はよく{話|はな}すことができますね。', ro: 'Ima wa yoku hanasu koto ga dekimasu ne.', vi: 'Bây giờ thì em nói tốt rồi nhỉ.' },
        { who: 'キム', role: 'c', text: 'じゅぎょうのまえに、ランさんと{日本語|にほんご}で{話|はな}します。たのしいですよ。', ro: 'Jugyō no mae ni, Ran-san to Nihongo de hanashimasu. Tanoshii desu yo.', vi: 'Trước giờ học em nói chuyện với Lan bằng tiếng Nhật. Vui lắm ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'それはとてもいいことです。', ro: 'Sore wa totemo ii koto desu.', vi: 'Đó là điều rất tốt.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**ねるまえに** = trước khi ngủ. Trước まえに động từ **luôn ở thể từ điển**, kể cả khi cả câu ở quá khứ: {日本|にほん}へ{来|く}る**まえに**…べんきょうしました.',
        '**{二年|にねん}まえに** = hai năm trước. Khoảng thời gian + まえに, **không có の**.',
        '**じゅぎょうのまえに** = trước giờ học. Danh từ thì **có の**.',
        '**{来|く}る** đọc **くる**.',
        '**なかなかできませんでした** = mãi mà không làm được.',
        '**{上手|じょうず}になりました** = đã giỏi lên. ～になります học kỹ ở Bài 19.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ねるまえに、かんじを{書|か}きます。', ro: 'Neru mae ni, kanji o kakimasu.', vi: 'Trước khi ngủ tôi viết chữ Hán.' },
        { en: '{日本|にほん}へ{来|く}るまえに、{日本語|にほんご}をべんきょうしました。', ro: 'Nihon e kuru mae ni, Nihongo o benkyō shimashita.', vi: 'Trước khi sang Nhật tôi đã học tiếng Nhật.' },
        { en: '{二年|にねん}まえにはじめました。', ro: 'Ninen mae ni hajimemashita.', vi: 'Tôi bắt đầu hai năm trước.' },
        { en: 'じゅぎょうのまえに、{友|とも}だちと{話|はな}します。', ro: 'Jugyō no mae ni, tomodachi to hanashimasu.', vi: 'Trước giờ học tôi nói chuyện với bạn.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Quên こと: ~~およぐができます~~ → **およぐことができます**.',
        'Dùng を với できます: ~~{日本語|にほんご}をできます~~ → **{日本語|にほんご}ができます**.',
        'Chia quá khứ trước まえに: ~~{来|き}たまえに~~ → **{来|く}るまえに**.',
        'Thêm の thừa: ~~ねるのまえに~~ → **ねるまえに**; hoặc thiếu の: ~~じゅぎょうまえに~~ → **じゅぎょうのまえに**.',
        'Kể sở thích bằng câu động từ: ~~しゅみは{本|ほん}を{読|よ}みます~~ → **しゅみは{本|ほん}を{読|よ}むことです**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b18-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: sở thích và tài lẻ, dịch vụ, chuẩn bị và cột mốc, thiên nhiên, từ chỉ mức độ',
  goal: 'Nhớ 47 từ: động từ nói về sở thích, việc hỏi ở quầy dịch vụ, cột mốc trong đời, từ về thiên nhiên và mức độ.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **sở thích và tài lẻ**, **ở quầy dịch vụ**, **chuẩn bị và cột mốc**, **thiên nhiên**, **mức độ, đo lường**.',
        'Từ bài này, mỗi động từ học luôn **thể từ điển**: あつめます → あつめ**る**.',
        'Ba từ khung của bài: **できます**, **こと**, **まえに**.',
      ],
    },
    { t: 'h', text: '1. Sở thích và tài lẻ' },
    {
      t: 'vocab',
      items: [
        { w: 'できます', pos: 'động từ nhóm II', ipa: 'dekimasu', vi: 'làm được, có thể', ex: 'えいごができます。', exRo: 'Eigo ga dekimasu.', exVi: 'Tôi biết tiếng Anh.', more: 'Thể từ điển: **できる**. Đi với **が**. Âm i mà là nhóm II.' },
        { w: 'こと', pos: 'danh từ', ipa: 'koto', vi: 'việc, điều', ex: 'しゅみは{本|ほん}を{読|よ}むことです。', exRo: 'Shumi wa hon o yomu koto desu.', exVi: 'Sở thích của tôi là đọc sách.', more: 'Đứng sau động từ để biến nó thành danh từ. Đồ vật thì dùng もの.' },
        { w: 'かきます', pos: 'động từ nhóm I', ipa: 'kakimasu', vi: 'vẽ (tranh)', ex: '{子|こ}どもがえをかいています。', exRo: 'Kodomo ga e o kaite imasu.', exVi: 'Đứa trẻ đang vẽ tranh.', more: 'Thể từ điển: **かく**. Cùng âm với {書|か}きます (viết).' },
        { w: 'あつめます', pos: 'động từ nhóm II', ipa: 'atsumemasu', vi: 'sưu tầm, thu gom', ex: '{古|ふる}いきってをあつめています。', exRo: 'Furui kitte o atsumete imasu.', exVi: 'Tôi sưu tầm tem cổ.', more: 'Thể từ điển: **あつめる**.' },
        { w: 'うんてんします', pos: 'động từ nhóm III', ipa: 'unten shimasu', vi: 'lái xe', ex: '{車|くるま}のうんてんができますか。', exRo: 'Kuruma no unten ga dekimasu ka.', exVi: 'Bạn biết lái ô tô không?', more: 'Chữ Hán 運転 (VẬN CHUYỂN). Người lái: うんてんしゅ.' },
        { w: 'うんどうします', pos: 'động từ nhóm III', ipa: 'undō shimasu', vi: 'vận động, tập thể dục', ex: '{毎日|まいにち}うんどうします。', exRo: 'Mainichi undō shimasu.', exVi: 'Ngày nào tôi cũng tập thể dục.', more: 'Chữ Hán 運動 (VẬN ĐỘNG).' },
        { w: 'がっき', pos: 'danh từ', ipa: 'gakki', vi: 'nhạc cụ', ex: 'がっきをならいたいです。', exRo: 'Gakki o naraitai desu.', exVi: 'Tôi muốn học nhạc cụ.', more: 'Chữ Hán 楽器 (NHẠC KHÍ).' },
        { w: 'バイオリン', pos: 'danh từ', ipa: 'baiorin', vi: 'đàn vi-ô-lông', ex: 'あねはバイオリンをひきます。', exRo: 'Ane wa baiorin o hikimasu.', exVi: 'Chị tôi chơi vi-ô-lông.', more: 'Đàn thì ひきます; kèn sáo thì ふきます.' },
        { w: 'スケート', pos: 'danh từ', ipa: 'sukēto', vi: 'trượt băng', ex: 'ふゆにスケートをします。', exRo: 'Fuyu ni sukēto o shimasu.', exVi: 'Mùa đông tôi trượt băng.', more: 'Trượt tuyết là スキー.' },
        { w: 'とざん', pos: 'danh từ', ipa: 'tozan', vi: 'leo núi', ex: '{父|ちち}のしゅみはとざんです。', exRo: 'Chichi no shumi wa tozan desu.', exVi: 'Sở thích của bố tôi là leo núi.', more: 'Chữ Hán 登{山|やま} (ĐĂNG SƠN). Động từ: {山|やま}にのぼります.' },
        { w: 'クラブ', pos: 'danh từ', ipa: 'kurabu', vi: 'câu lạc bộ', ex: 'テニスクラブに{入|はい}りたいです。', exRo: 'Tenisu kurabu ni hairitai desu.', exVi: 'Tôi muốn vào câu lạc bộ quần vợt.', more: 'Trường học hay nói ぶかつ (câu lạc bộ ở trường).' },
        { w: 'しょうぎ', pos: 'danh từ', ipa: 'shōgi', vi: 'cờ shogi (cờ tướng Nhật)', ex: 'しょうぎができますか。', exRo: 'Shōgi ga dekimasu ka.', exVi: 'Bạn biết chơi cờ shogi không?', more: 'Chữ Hán 将棋.' },
      ],
    },
    { t: 'h', text: '2. Ở quầy dịch vụ' },
    {
      t: 'vocab',
      items: [
        { w: 'クレジットカード', pos: 'danh từ', ipa: 'kurejittokādo', vi: 'thẻ tín dụng', ex: 'クレジットカードではらいました。', exRo: 'Kurejittokādo de haraimashita.', exVi: 'Tôi trả bằng thẻ tín dụng.', more: 'Nói gọn: カード.' },
        { w: 'インターネット', pos: 'danh từ', ipa: 'intānetto', vi: 'Internet', ex: 'インターネットできっぷを{買|か}いました。', exRo: 'Intānetto de kippu o kaimashita.', exVi: 'Tôi mua vé trên Internet.', more: 'Nói gọn: ネット.' },
        { w: 'ワイファイ', pos: 'danh từ', ipa: 'waifai', vi: 'Wi-Fi', ex: 'この{店|みせ}にはワイファイがあります。', exRo: 'Kono mise ni wa waifai ga arimasu.', exVi: 'Quán này có Wi-Fi.', more: 'Biển ghi *Wi-Fi*.' },
        { w: 'コピーします', pos: 'động từ nhóm III', ipa: 'kopī shimasu', vi: 'sao chụp, phô tô', ex: 'ここでコピーすることができますか。', exRo: 'Koko de kopī suru koto ga dekimasu ka.', exVi: 'Ở đây phô tô được không?', more: 'Cửa hàng tiện lợi nào cũng có máy.' },
        { w: 'りょうがえします', pos: 'động từ nhóm III', ipa: 'ryōgae shimasu', vi: 'đổi tiền', ex: 'くうこうでりょうがえしました。', exRo: 'Kūkō de ryōgae shimashita.', exVi: 'Tôi đã đổi tiền ở sân bay.', more: 'Chữ Hán 両替 (LƯỠNG THẾ).' },
        { w: 'ちゅうもんします', pos: 'động từ nhóm III', ipa: 'chūmon shimasu', vi: 'gọi món, đặt hàng', ex: 'ラーメンを{二|ふた}つちゅうもんしました。', exRo: 'Rāmen o futatsu chūmon shimashita.', exVi: 'Tôi đã gọi hai bát ramen.', more: 'Nhân viên hỏi: ごちゅうもんは？ (Bài 13).' },
        { w: 'キャンセルします', pos: 'động từ nhóm III', ipa: 'kyanseru shimasu', vi: 'huỷ (đặt chỗ)', ex: 'よやくをキャンセルしたいです。', exRo: 'Yoyaku o kyanseru shitai desu.', exVi: 'Tôi muốn huỷ đặt chỗ.', more: 'Tiếng Anh *cancel*.' },
        { w: 'もちかえり', pos: 'danh từ', ipa: 'mochikaeri', vi: 'mua mang về', ex: 'もちかえりでおねがいします。', exRo: 'Mochikaeri de onegaishimasu.', exVi: 'Cho tôi mang về.', more: 'Ăn tại quán: {店|みせ}で{食|た}べます.' },
        { w: 'チェックイン', pos: 'danh từ', ipa: 'chekkuin', vi: 'nhận phòng', ex: 'チェックインは{3時|さんじ}からです。', exRo: 'Chekkuin wa sanji kara desu.', exVi: 'Nhận phòng từ 3 giờ.', more: 'チェックイン**します**.' },
        { w: 'チェックアウト', pos: 'danh từ', ipa: 'chekkuauto', vi: 'trả phòng', ex: 'チェックアウトは{10時|じゅうじ}までです。', exRo: 'Chekkuauto wa jūji made desu.', exVi: 'Trả phòng tới 10 giờ.', more: 'チェックアウト**します**.' },
      ],
    },
    { t: 'h', text: '3. Chuẩn bị và cột mốc' },
    {
      t: 'vocab',
      items: [
        { w: '～まえに', pos: 'cụm từ', ipa: '～mae ni', vi: 'trước khi …', ex: '{食|た}べるまえに、{手|て}をあらいます。', exRo: 'Taberu mae ni, te o araimasu.', exVi: 'Trước khi ăn tôi rửa tay.', more: 'V る + まえに; N **の** まえに; hai năm trước: {二年|にねん}まえに.' },
        { w: 'たしかめます', pos: 'động từ nhóm II', ipa: 'tashikamemasu', vi: 'kiểm tra lại, xác nhận', ex: '{出|で}るまえに、かぎをたしかめます。', exRo: 'Deru mae ni, kagi o tashikamemasu.', exVi: 'Trước khi ra khỏi nhà tôi kiểm tra chìa khoá.', more: 'Thể từ điển: **たしかめる**.' },
        { w: 'にゅうがくします', pos: 'động từ nhóm III', ipa: 'nyūgaku shimasu', vi: 'nhập học', ex: '{四月|しがつ}に{大学|だいがく}ににゅうがくします。', exRo: 'Shigatsu ni daigaku ni nyūgaku shimasu.', exVi: 'Tháng Tư tôi nhập học đại học.', more: 'Đi với **に**. Chữ Hán {入学|にゅうがく} (Bài 15).' },
        { w: 'そつぎょうします', pos: 'động từ nhóm III', ipa: 'sotsugyō shimasu', vi: 'tốt nghiệp', ex: '{来年|らいねん}{大学|だいがく}をそつぎょうします。', exRo: 'Rainen daigaku o sotsugyō shimasu.', exVi: 'Năm sau tôi tốt nghiệp đại học.', more: 'Đi với **を** (rời khỏi). Chữ Hán 卒業 (TỐT NGHIỆP).' },
        { w: 'しゅうしょくします', pos: 'động từ nhóm III', ipa: 'shūshoku shimasu', vi: 'xin được việc, đi làm', ex: '{日本|にほん}の{会社|かいしゃ}にしゅうしょくしたいです。', exRo: 'Nihon no kaisha ni shūshoku shitai desu.', exVi: 'Tôi muốn vào làm ở công ty Nhật.', more: 'Đi với **に**. Chữ Hán 就職.' },
        { w: 'ひっこします', pos: 'động từ nhóm I', ipa: 'hikkoshimasu', vi: 'chuyển nhà', ex: '{先月|せんげつ}ひっこしました。', exRo: 'Sengetsu hikkoshimashita.', exVi: 'Tháng trước tôi chuyển nhà.', more: 'Thể từ điển: **ひっこす**. Danh từ: ひっこし.' },
        { w: 'うまれます', pos: 'động từ nhóm II', ipa: 'umaremasu', vi: 'sinh ra', ex: 'わたしはハノイでうまれました。', exRo: 'Watashi wa Hanoi de umaremashita.', exVi: 'Tôi sinh ra ở Hà Nội.', more: 'Thể từ điển: **うまれる**.' },
        { w: 'あかちゃん', pos: 'danh từ', ipa: 'akachan', vi: 'em bé', ex: '{先週|せんしゅう}あかちゃんがうまれました。', exRo: 'Senshū akachan ga umaremashita.', exVi: 'Tuần trước em bé chào đời.', more: 'Vừa đỏ hỏn: あか + ちゃん.' },
        { w: 'スピーチ', pos: 'danh từ', ipa: 'supīchi', vi: 'bài phát biểu', ex: 'あしたみんなの{前|まえ}でスピーチをします。', exRo: 'Ashita minna no mae de supīchi o shimasu.', exVi: 'Mai tôi phát biểu trước mọi người.', more: 'Tiếng Anh *speech*.' },
      ],
    },
    { t: 'h', text: '4. Thiên nhiên' },
    {
      t: 'vocab',
      items: [
        { w: 'うま', pos: 'danh từ', ipa: 'uma', vi: 'con ngựa', ex: 'うまにのることができますか。', exRo: 'Uma ni noru koto ga dekimasu ka.', exVi: 'Bạn biết cưỡi ngựa không?', more: 'Chữ Hán 馬. Cưỡi: に のります.' },
        { w: 'とり', pos: 'danh từ', ipa: 'tori', vi: 'con chim', ex: 'あさ、とりのこえを{聞|き}きます。', exRo: 'Asa, tori no koe o kikimasu.', exVi: 'Buổi sáng tôi nghe tiếng chim.', more: 'Thịt gà: とりにく (Bài 12).' },
        { w: 'ほし', pos: 'danh từ', ipa: 'hoshi', vi: 'ngôi sao', ex: 'ここではほしを{見|み}ることができます。', exRo: 'Koko de wa hoshi o miru koto ga dekimasu.', exVi: 'Ở đây ngắm được sao.', more: 'Chữ Hán 星 (TINH).' },
        { w: '{月|つき}', pos: 'danh từ', ipa: 'tsuki', vi: 'mặt trăng', ex: 'こんばんの{月|つき}はきれいです。', exRo: 'Konban no tsuki wa kirei desu.', exVi: 'Trăng tối nay đẹp.', more: 'Một mình đọc **つき**; tháng 5 đọc 5**がつ**.' },
        { w: 'しま', pos: 'danh từ', ipa: 'shima', vi: 'hòn đảo', ex: '{小|ちい}さいしまへ{行|い}きました。', exRo: 'Chiisai shima e ikimashita.', exVi: 'Tôi đã tới một hòn đảo nhỏ.', more: 'Chữ Hán 島 (ĐẢO).' },
        { w: 'もり', pos: 'danh từ', ipa: 'mori', vi: 'rừng', ex: 'もりの{中|なか}をあるきました。', exRo: 'Mori no naka o arukimashita.', exVi: 'Tôi đi bộ trong rừng.', more: 'Chữ Hán 森 (SÂM): ba cây 木.' },
        { w: 'いけ', pos: 'danh từ', ipa: 'ike', vi: 'cái ao', ex: 'いけに{魚|さかな}がいます。', exRo: 'Ike ni sakana ga imasu.', exVi: 'Trong ao có cá.', more: 'Chữ Hán 池 (TRÌ).' },
      ],
    },
    { t: 'h', text: '5. Mức độ, đo lường' },
    {
      t: 'vocab',
      items: [
        { w: 'なかなか', pos: 'phó từ', ipa: 'nakanaka', vi: 'mãi mà không (+ phủ định)', ex: 'かんじをなかなかおぼえることができません。', exRo: 'Kanji o nakanaka oboeru koto ga dekimasen.', exVi: 'Mãi mà tôi không nhớ được chữ Hán.', more: 'Với phủ định = mãi không. Với khẳng định = khá là: なかなかいいです.' },
        { w: 'とくに', pos: 'phó từ', ipa: 'tokuni', vi: 'đặc biệt là, nhất là', ex: 'くだものがすきです。とくに、りんごがすきです。', exRo: 'Kudamono ga suki desu. Tokuni, ringo ga suki desu.', exVi: 'Tôi thích trái cây. Nhất là táo.', more: 'Chữ Hán 特に (ĐẶC).' },
        { w: 'じつは', pos: 'cụm từ', ipa: 'jitsu wa', vi: 'thật ra là', ex: 'じつは、わたしもできません。', exRo: 'Jitsu wa, watashi mo dekimasen.', exVi: 'Thật ra tôi cũng không làm được.', more: 'は đọc wa. Mở đầu khi nói thật.' },
        { w: 'メートル', pos: 'đơn vị', ipa: 'mētoru', vi: 'mét', ex: 'プールは{25|にじゅうご}メートルです。', exRo: 'Pūru wa nijūgomētoru desu.', exVi: 'Bể bơi dài 25 mét.', more: '{100|ひゃく}メートル = ひゃくメートル.' },
        { w: 'キロ', pos: 'đơn vị', ipa: 'kiro', vi: 'ki-lô (mét, gam)', ex: '{毎日|まいにち}{三|さん}キロはしります。', exRo: 'Mainichi sankiro hashirimasu.', exVi: 'Ngày nào tôi cũng chạy ba cây số.', more: 'Vừa là km vừa là kg, nghe câu mà đoán.' },
        { w: '{少|すこ}しだけ', pos: 'cụm từ', ipa: 'sukoshi dake', vi: 'chỉ một chút thôi', ex: '{日本語|にほんご}は{少|すこ}しだけできます。', exRo: 'Nihongo wa sukoshi dake dekimasu.', exVi: 'Tôi chỉ biết tiếng Nhật chút ít.', more: '{少|すこ}し + だけ (Bài 11).' },
        { w: 'まだ～できません', pos: 'mẫu', ipa: 'mada ~ dekimasen', vi: 'vẫn chưa làm được', ex: 'まだうんてんができません。', exRo: 'Mada unten ga dekimasen.', exVi: 'Tôi vẫn chưa biết lái xe.', more: 'Lời khiêm tốn hay dùng.' },
        { w: 'ほかに', pos: 'phó từ', ipa: 'hokani', vi: 'ngoài ra', ex: 'ほかに{何|なに}ができますか。', exRo: 'Hokani nani ga dekimasu ka.', exVi: 'Ngoài ra bạn còn làm được gì?', more: 'ほかの + danh từ: ほかの{店|みせ}.' },
        { w: 'かんたんに', pos: 'phó từ', ipa: 'kantan ni', vi: 'một cách dễ dàng', ex: 'このりょうりはかんたんにつくることができます。', exRo: 'Kono ryōri wa kantan ni tsukuru koto ga dekimasu.', exVi: 'Món này làm rất dễ.', more: 'かんたん + に (Bài 15).' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**こと** (việc) ↔ **もの** (đồ vật): {食|た}べる**こと** = việc ăn · {食|た}べ**もの** = đồ ăn.',
        '**できます** (làm được) ↔ **{分|わ}かります** (hiểu): {日本語|にほんご}ができます = biết tiếng Nhật; {日本語|にほんご}が{分|わ}かります = hiểu tiếng Nhật.',
        '**かきます** ① vẽ ② viết ({書|か}きます): え**を**かく, {字|じ}を{書|か}く.',
        '**まえ**: {駅|えき}の**{前|まえ}** (phía trước ga) ↔ ねる**まえ** (trước khi ngủ). Cùng một chữ {前|まえ}.',
        '**～にゅうがくします** đi với **に**, **～そつぎょうします** đi với **を**.',
      ],
    },
    {
      t: 'mcq',
      id: 'b18-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: '**とざん** là:', options: ['trượt băng', 'leo núi', 'bơi lội', 'cưỡi ngựa'], correct: 1, why: 'とざん = {登山|とざん}, leo núi.' },
        { q: 'Trả bằng thẻ: カードで ___', options: ['あつめます', 'たしかめます', 'はらいます', 'うまれます'], correct: 2, why: 'Trả tiền → はらいます.' },
        { q: 'Muốn mua mang về, bạn nói:', options: ['もちかえりでおねがいします。', 'チェックインをおねがいします。', 'りょうがえをおねがいします。', 'キャンセルをおねがいします。'], correct: 0, why: 'もちかえり = mang về.' },
        { q: '**そつぎょうします** nghĩa là:', options: ['tốt nghiệp', 'nhập học', 'chuyển nhà', 'đi làm'], correct: 0, why: '{卒業|そつぎょう} = tốt nghiệp. Nhập học là にゅうがくします.' },
        { q: 'Nhìn lên trời ban đêm thấy:', options: ['もり', 'いけ', 'しま', 'ほし'], correct: 3, why: 'ほし = ngôi sao.' },
        { q: 'Đổi tiền yên sang tiền đồng:', options: ['ちゅうもんします', 'コピーします', 'りょうがえします', 'ひっこします'], correct: 2, why: 'りょうがえ = đổi tiền.' },
        { q: '「かんじを ___ おぼえることができません。」 (mãi mà không)', options: ['とくに', 'なかなか', 'じつは', 'ほかに'], correct: 1, why: 'なかなか + phủ định = mãi mà không.' },
        { q: '**じつは** dùng khi:', options: ['chào tạm biệt', 'cảm ơn ai đó', 'hỏi giá tiền', 'nói ra sự thật'], correct: 3, why: 'じつは = thật ra là.' },
        { q: 'Trước khi ra khỏi nhà, xem lại đã cầm chìa khoá chưa:', options: ['たしかめます', 'あつめます', 'かよいます', 'おくれます'], correct: 0, why: 'たしかめます = kiểm tra lại.' },
        { q: 'Vi-ô-lông là:', options: ['どうぶつ', 'がっき', 'スポーツ', 'りょうり'], correct: 1, why: 'Vi-ô-lông là một nhạc cụ → がっき.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b18-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: thể từ điển, N が できます, 〜ことが できます, しゅみは 〜こと です, 〜まえに',
  goal: 'Đổi mọi động từ đã học sang thể từ điển; nói làm được, không làm được; nói sở thích; nói việc làm trước một mốc.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① thể từ điển ② N が できます ③ V る ことが できます (tài năng) ④ V る ことが できます (ở đây có được không) ⑤ しゅみは V る こと です ⑥ V る まえに ⑦ N の まえに, {二年|にねん}まえに.',
        'Học chắc điểm ① trước. Các điểm sau chỉ là gắn thêm đuôi vào thể từ điển.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Thể từ điển — {飲|の}みます → {飲|の}む' },
    {
      t: 'p',
      text: '**Thể từ điển** ({辞書形|じしょけい}) là dạng gốc của động từ, đúng như trong từ điển, luôn kết thúc bằng âm **u**: {飲|の}**む**, {食|た}べ**る**, **する**. Vẫn ba nhóm như thể て và thể ない.',
    },
    {
      t: 'table',
      caption: 'Cách đổi từ ます',
      head: ['Nhóm', 'Cách đổi', 'Ví dụ'],
      rows: [
        ['**I**', 'âm **i** trước ます → âm **u** cùng hàng', '{飲|の}**み**ます → {飲|の}**む** · {書|か}**き**ます → {書|か}**く** · {買|か}**い**ます → {買|か}**う**'],
        ['**II**', 'bỏ ます, thêm **る**', '{食|た}べます → {食|た}べ**る** · {見|み}ます → {見|み}**る** · おきます → おき**る**'],
        ['**III**', 'học thuộc hai từ', 'します → **する** · {来|き}ます → **{来|く}る** (く**る**)'],
      ],
    },
    {
      t: 'table',
      caption: 'Nhóm I đủ các hàng (i → u)',
      head: ['ます', 'Thể từ điển', 'Từ khác cùng hàng'],
      rows: [
        ['{買|か}**い**ます', '{買|か}**う**', '{会|あ}う, はらう, つかう, すう, あらう'],
        ['{書|か}**き**ます', '{書|か}**く**', '{聞|き}く, {行|い}く, あるく, かく, おく, はく'],
        ['およ**ぎ**ます', 'およ**ぐ**', 'いそぐ, ぬぐ, さわぐ'],
        ['{話|はな}**し**ます', '{話|はな}**す**', '{出|だ}す, かす, かえす, おす, なくす'],
        ['ま**ち**ます', 'ま**つ**', '{立|た}つ, もつ'],
        ['あそ**び**ます', 'あそ**ぶ**', 'よぶ, はこぶ, とぶ'],
        ['{飲|の}**み**ます', '{飲|の}**む**', '{読|よ}む, {休|やす}む, すむ, やむ'],
        ['と**り**ます', 'と**る**', 'つくる, のる, {入|はい}る, かえる, おくる'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Nhóm I: i → u',
          vi: '飲みます → 飲む',
          examples: [
            { en: 'これは{飲|の}むくすりです。', ro: 'Kore wa nomu kusuri desu.', vi: 'Đây là thuốc uống.' },
          ],
        },
        {
          formula: 'Nhóm II: bỏ ます + る',
          vi: '食べます → 食べる',
          examples: [
            { en: '{食|た}べるものがありますか。', ro: 'Taberu mono ga arimasu ka.', vi: 'Có gì để ăn không?' },
          ],
        },
        {
          formula: 'Nhóm III',
          vi: 'します → する, 来ます → 来る',
          examples: [
            { en: '{日本|にほん}へ{来|く}るまえに、べんきょうすることがたくさんあります。', ro: 'Nihon e kuru mae ni, benkyō suru koto ga takusan arimasu.', vi: 'Trước khi sang Nhật có rất nhiều thứ phải học.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Bạn học từ ます trước nên việc đổi khá dễ: biết nhóm là đổi được ngay.',
        'Đi ngược lại thì khó hơn. Thấy đuôi **る** chưa chắc là nhóm II: かえる, {入|はい}る, はしる, しる, きる (cắt), いる (cần) là **nhóm I** (かえ**り**ます, {入|はい}**り**ます).',
        'Hai từ cùng âm **きる**: かみを{切|き}ります (cắt) nhóm I; ふくをきます (mặc) nhóm II. Hai từ cùng âm **かく**: え**を**かく (vẽ), {字|じ}を{書|か}く (viết).',
        '**います** (có người) → **いる** · **あります** → **ある** · **できます** → **できる** (nhóm II).',
      ],
    },
    { t: 'rule', formula: 'I: i → u ｜ II: + る ｜ する, {来|く}る(くる)', vi: 'Tra từ điển bằng dạng này.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べむ~~, ~~見く~~: {食|た}べます, {見|み}ます là nhóm II → **{食|た}べる**, **{見|み}る**.',
        '~~{飲|の}みる~~ → **{飲|の}む**. Nhóm I không thêm る, chỉ đổi âm.',
        '~~{来|く}る đọc きる~~ → **くる**.',
        '~~まちる~~ → **まつ**; ~~{話|はな}しる~~ → **{話|はな}す**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② N が できます — Làm được, biết N' },
    {
      t: 'p',
      text: '**できます** là "làm được". Với danh từ chỉ **kỹ năng**, môn thể thao, nhạc cụ, ngôn ngữ, nói thẳng **N が できます**. Thứ làm được đi với **が**, không phải を, giống {分|わ}かります, すきです ở Bài 9.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が できます',
          vi: 'Biết N, làm được N',
          examples: [
            { en: 'マイクさんは{日本語|にほんご}ができます。', ro: 'Maiku-san wa Nihongo ga dekimasu.', vi: 'Mike biết tiếng Nhật.' },
            { en: 'わたしはスキーができません。', ro: 'Watashi wa sukī ga dekimasen.', vi: 'Tôi không biết trượt tuyết.' },
          ],
        },
        {
          formula: '～が {少|すこ}し ／ よく ／ ぜんぜん',
          vi: 'Mức độ',
          examples: [
            { en: 'えいごが{少|すこ}しできます。', ro: 'Eigo ga sukoshi dekimasu.', vi: 'Tôi biết chút tiếng Anh.' },
            { en: 'りょうりがぜんぜんできません。', ro: 'Ryōri ga zenzen dekimasen.', vi: 'Tôi hoàn toàn không biết nấu ăn.' },
          ],
        },
        {
          formula: '{何|なに}が できますか',
          vi: 'Làm được gì?',
          examples: [
            { en: 'どんなスポーツができますか。——テニスができます。', ro: 'Donna supōtsu ga dekimasu ka. — Tenisu ga dekimasu.', vi: 'Bạn chơi được môn gì? — Tôi chơi được quần vợt.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'キムさん、うんてんができますか。', ro: 'Kimu-san, unten ga dekimasu ka.', vi: 'Kim ơi, bạn biết lái xe không?' },
        { who: 'キム', role: 'c', text: 'はい、できます。でも、{日本|にほん}ではまだできません。', ro: 'Hai, dekimasu. Demo, Nihon de wa mada dekimasen.', vi: 'Có. Nhưng ở Nhật thì mình chưa lái được.' },
        { who: 'たなか', role: 'b', text: 'ピアノはできますか。', ro: 'Piano wa dekimasu ka.', vi: 'Piano thì sao?' },
        { who: 'キム', role: 'c', text: 'ピアノはできません。', ro: 'Piano wa dekimasen.', vi: 'Piano thì mình không biết.' },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — [ ] が できます',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['tiếng Trung', '{中国語|ちゅうごくご}ができます。', 'Chūgokugo ga dekimasu.'],
        ['vi-ô-lông', 'バイオリンができます。', 'Baiorin ga dekimasu.'],
        ['cờ shogi', 'しょうぎができます。', 'Shōgi ga dekimasu.'],
        ['ghi ta', 'ギターができます。', 'Gitā ga dekimasu.'],
      ],
    },
    { t: 'rule', formula: 'N が できます ／ できません', vi: 'N = kỹ năng, môn, ngôn ngữ, việc có thể làm.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{日本語|にほんご}をできます~~ → **{日本語|にほんご}ができます**.',
        '~~{日本語|にほんご}ができ**り**ます~~: できます là nhóm II, phủ định できません, quá khứ できました.',
        '~~{本|ほん}ができます~~ (đọc được sách) nghe lạ vì sách không phải kỹ năng → **{本|ほん}を{読|よ}むことができます**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V る ことが できます ① — Biết làm, làm nổi' },
    {
      t: 'p',
      text: 'Muốn dùng **động từ** với できます thì phải biến nó thành danh từ bằng **こと** (việc). かんじを{読|よ}む → かんじを{読|よ}む**こと** → かんじを{読|よ}む**ことが できます**. Đây cũng là câu bạn cần khi muốn nói "không làm nổi, không biết làm" (hẹn ở Bài 15).',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る ことが できます',
          vi: 'V được, biết V',
          examples: [
            { en: 'わたしはかんじを{読|よ}むことができます。', ro: 'Watashi wa kanji o yomu koto ga dekimasu.', vi: 'Tôi đọc được chữ Hán.' },
            { en: 'キムさんは{日本|にほん}のうたをうたうことができます。', ro: 'Kimu-san wa Nihon no uta o utau koto ga dekimasu.', vi: 'Kim hát được bài hát Nhật.' },
          ],
        },
        {
          formula: 'V る ことが できません',
          vi: 'Không V được',
          examples: [
            { en: '{100|ひゃく}メートルおよぐことができません。', ro: 'Hyakumētoru oyogu koto ga dekimasen.', vi: 'Tôi không bơi nổi 100 mét.' },
            { en: 'からいものを{食|た}べることができません。', ro: 'Karai mono o taberu koto ga dekimasen.', vi: 'Tôi không ăn được đồ cay.' },
          ],
        },
        {
          formula: 'V る ことが できました',
          vi: 'Đã V được',
          examples: [
            { en: '{今日|きょう}はひとりで{来|く}ることができました。', ro: 'Kyō wa hitori de kuru koto ga dekimashita.', vi: 'Hôm nay tôi đã tự tới được một mình.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'このかんじを{読|よ}むことができますか。', ro: 'Kono kanji o yomu koto ga dekimasu ka.', vi: 'Em đọc được chữ này không?' },
        { who: 'ラン', role: 'a', text: 'はい、できます。でも、{書|か}くことはできません。', ro: 'Hai, dekimasu. Demo, kaku koto wa dekimasen.', vi: 'Dạ được. Nhưng viết thì em không viết được.' },
        { who: 'やまだ先生', role: 'c', text: 'じゃ、いっしょに{書|か}きましょう。', ro: 'Ja, isshoni kakimashō.', vi: 'Vậy ta cùng viết nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Hai cách nói cùng ý',
      items: [
        '**サッカーができます** = サッカーをすることができます. Câu đầu gọn hơn, dùng câu gọn khi được.',
        '**りょうりができます** ↔ **ベトナムりょうりを つくることができます**: câu sau nói rõ hơn làm món gì.',
        'Trong câu đối chiếu, が đổi thành **は**: {読|よ}むことはできます。{書|か}くこと**は**できません。',
        'Người Nhật còn có thể khả năng ngắn hơn ({食|た}べられます), học ở **N4**. Ở mức này, ことができます là đủ để nói.',
      ],
    },
    { t: 'rule', formula: 'V thể từ điển + ことが できます', vi: 'Quên こと là sai câu.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~およぐができます~~ → **およぐことができます**.',
        '~~およぎますことができます~~ → **およぐ**こと: trước こと là thể từ điển.',
        '~~かんじをことができます~~: thiếu động từ → かんじを**{読|よ}む**ことができます.',
        '~~{食|た}べるものができません~~ → {食|た}べる**こと**: việc thì こと, đồ vật thì もの.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V る ことが できます ② — Ở đây, lúc này có được không?' },
    {
      t: 'p',
      text: 'Cùng một mẫu, nhưng câu có **nơi chốn, thời gian, điều kiện** thì nghĩa là "ở đây có làm được việc đó không". Dùng nhiều nhất ở quầy dịch vụ.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[nơi] で V る ことが できます',
          vi: 'Ở … V được',
          examples: [
            { en: 'としょかんではコピーすることができます。', ro: 'Toshokan de wa kopī suru koto ga dekimasu.', vi: 'Ở thư viện có thể phô tô.' },
            { en: 'コンビニでお{金|かね}をおろすことができます。', ro: 'Konbini de okane o orosu koto ga dekimasu.', vi: 'Ở cửa hàng tiện lợi rút được tiền.' },
          ],
        },
        {
          formula: '[phương tiện] で V る ことが できますか',
          vi: 'Dùng … để V được không?',
          examples: [
            { en: 'カードではらうことができますか。——はい、できます。', ro: 'Kādo de harau koto ga dekimasu ka. — Hai, dekimasu.', vi: 'Trả bằng thẻ được không? — Dạ được.' },
          ],
        },
        {
          formula: '[lúc] から ／ まで V る ことが できます',
          vi: 'Từ/tới … thì V được',
          examples: [
            { en: 'チェックインは{3時|さんじ}からすることができます。', ro: 'Chekkuin wa sanji kara suru koto ga dekimasu.', vi: 'Từ 3 giờ thì nhận phòng được.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'ことができます ↔ てもいいです',
      head: ['', 'Hỏi điều gì', 'Ví dụ'],
      rows: [
        ['V**てもいいですか**', 'xin phép **người trước mặt**', 'ここで しゃしんを とってもいいですか。'],
        ['V**ることができますか**', 'có **điều kiện, dịch vụ** đó không', 'ここで お{金|かね}を おろすことができますか。'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Hai mẫu có chỗ giao nhau. Ở mức này hãy nhớ: hỏi **người cho phép** thì てもいいですか; hỏi **dịch vụ, máy móc, quy định** thì ことができますか.',
        'Ngồi ghế trống cạnh người lạ: hỏi すわってもいいですか. ~~すわることができますか~~ nghe như hỏi ghế có hỏng không.',
        'Biển thông báo hay viết **～ことができます** ／ **～ことはできません**.',
      ],
    },
    { t: 'rule', formula: '[nơi, cách, lúc] + V る ことが できますか', vi: 'Đáp: はい、できます ／ いいえ、できません.' },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ しゅみは V る こと です — Sở thích của tôi là …' },
    {
      t: 'p',
      text: 'Sau は phải là **danh từ**, vì câu này là N1 は N2 です của Bài 1. Sở thích là danh từ sẵn (りょこう, おんがく) thì nói thẳng. Là một **hành động** thì thêm **こと**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'しゅみは N です',
          vi: 'Sở thích là N',
          examples: [
            { en: 'しゅみはりょこうです。', ro: 'Shumi wa ryokō desu.', vi: 'Sở thích của tôi là du lịch.' },
          ],
        },
        {
          formula: 'しゅみは V る ことです',
          vi: 'Sở thích là (việc) V',
          examples: [
            { en: 'しゅみはおんがくを{聞|き}くことです。', ro: 'Shumi wa ongaku o kiku koto desu.', vi: 'Sở thích của tôi là nghe nhạc.' },
            { en: '{父|ちち}のしゅみは{古|ふる}い{車|くるま}のしゃしんをあつめることです。', ro: 'Chichi no shumi wa furui kuruma no shashin o atsumeru koto desu.', vi: 'Sở thích của bố tôi là sưu tầm ảnh xe cổ.' },
          ],
        },
        {
          formula: 'V る ことが すきです',
          vi: 'Thích (việc) V',
          examples: [
            { en: 'ひとりで{本|ほん}を{読|よ}むことがすきです。', ro: 'Hitori de hon o yomu koto ga suki desu.', vi: 'Tôi thích đọc sách một mình.' },
          ],
        },
        {
          formula: 'V る ことは A です',
          vi: 'Việc V thì A',
          examples: [
            { en: '{外国語|がいこくご}を{話|はな}すことはたのしいです。', ro: 'Gaikokugo o hanasu koto wa tanoshii desu.', vi: 'Nói tiếng nước ngoài thì vui.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'ラン', role: 'a', text: 'すずきさんのしゅみは{何|なん}ですか。', ro: 'Suzuki-san no shumi wa nan desu ka.', vi: 'Sở thích của anh Suzuki là gì ạ?' },
        { who: 'すずき', role: 'b', text: '{花|はな}のしゃしんをとることです。ランさんは？', ro: 'Hana no shashin o toru koto desu. Ran-san wa?', vi: 'Là chụp ảnh hoa. Còn Lan?' },
        { who: 'ラン', role: 'a', text: 'わたしはりょうりをつくることがすきです。', ro: 'Watashi wa ryōri o tsukuru koto ga suki desu.', vi: 'Em thì thích nấu ăn.' },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — しゅみは [ ] ことです',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['vẽ tranh', 'しゅみはえをかくことです。', 'Shumi wa e o kaku koto desu.'],
        ['leo núi', 'しゅみは{山|やま}にのぼることです。', 'Shumi wa yama ni noboru koto desu.'],
        ['xem phim', 'しゅみはえいがを{見|み}ることです。', 'Shumi wa eiga o miru koto desu.'],
        ['chơi vi-ô-lông', 'しゅみはバイオリンをひくことです。', 'Shumi wa baiorin o hiku koto desu.'],
      ],
    },
    { t: 'rule', formula: 'しゅみは V る ことです', vi: 'Sau は là danh từ: động từ thì thêm こと.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~しゅみは{本|ほん}を{読|よ}みます~~, ~~しゅみは{本|ほん}を{読|よ}むです~~ → **しゅみは{本|ほん}を{読|よ}むことです**.',
        '~~しゅみは{本|ほん}を{読|よ}むことがすきです~~: thừa một nửa. Chọn một: しゅみは～**ことです** hoặc わたしは～**ことがすきです**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ V る まえに、… — Trước khi V' },
    {
      t: 'p',
      text: '**まえに** nghĩa là "trước khi". Động từ đứng trước nó **luôn ở thể từ điển**, vì lúc đó việc ấy **chưa xảy ra**. Thì của cả câu do động từ **cuối câu** quyết định.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 る まえに、V2',
          vi: 'Trước khi V1 thì V2',
          examples: [
            { en: '{食|た}べるまえに、{手|て}をあらいます。', ro: 'Taberu mae ni, te o araimasu.', vi: 'Trước khi ăn tôi rửa tay.' },
            { en: 'ねるまえに、くすりを{飲|の}んでください。', ro: 'Neru mae ni, kusuri o nonde kudasai.', vi: 'Trước khi ngủ hãy uống thuốc.' },
          ],
        },
        {
          formula: 'V1 る まえに、V2 ました',
          vi: 'Trước khi V1 đã V2',
          examples: [
            { en: '{日本|にほん}へ{来|く}るまえに、{一年|いちねん}べんきょうしました。', ro: 'Nihon e kuru mae ni, ichinen benkyō shimashita.', vi: 'Trước khi sang Nhật tôi đã học một năm.' },
            { en: 'けっこんするまえに、ぎんこうではたらいていました。', ro: 'Kekkon suru mae ni, ginkō de hataraite imashita.', vi: 'Trước khi cưới tôi làm ở ngân hàng.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'まえに ↔ てから: cùng một trình tự, nói từ hai phía',
      head: ['Trình tự', 'まえに', 'てから (Bài 16)'],
      rows: [
        ['rửa tay → ăn', '{食|た}べる**まえに**、{手|て}をあらいます。', '{手|て}をあらっ**てから**、{食|た}べます。'],
        ['kiểm tra chìa khoá → ra ngoài', '{出|で}る**まえに**、かぎをたしかめます。', 'かぎをたしかめ**てから**、{出|で}ます。'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ねるまえに{何|なに}をしますか。', ro: 'Neru mae ni nani o shimasu ka.', vi: 'Trước khi ngủ em làm gì?' },
        { who: 'マイク', role: 'b', text: 'はをみがいて、にっきを{書|か}きます。', ro: 'Hao migaite, nikki o kakimasu.', vi: 'Em đánh răng rồi viết nhật ký.' },
        { who: 'やまだ先生', role: 'c', text: 'スマホは{見|み}ませんか。', ro: 'Sumaho wa mimasen ka.', vi: 'Không xem điện thoại à?' },
        { who: 'マイク', role: 'b', text: 'ねるまえには{見|み}ません。', ro: 'Neru mae ni wa mimasen.', vi: 'Trước khi ngủ thì em không xem ạ.' },
      ],
    },
    { t: 'rule', formula: 'V thể từ điển + まえに、…', vi: 'Dù câu ở quá khứ vẫn là V る まえに.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{来|き}たまえに~~, ~~{来|き}ましたまえに~~ → **{来|く}るまえに**.',
        '~~ねるのまえに~~ → **ねるまえに**: động từ không có の.',
        '~~ねないまえに~~ (theo "trước khi chưa ngủ") → **ねるまえに**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ N の まえに ・ {二年|にねん} まえに' },
    {
      t: 'p',
      text: 'Trước まえに còn có thể là **danh từ** hoặc **khoảng thời gian**. Danh từ thì cần **の**, khoảng thời gian thì **không**.',
    },
    {
      t: 'table',
      caption: 'Ba thứ đứng trước まえに',
      head: ['Đứng trước', 'Nối bằng', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['**Động từ**', 'thể từ điển, không の', 'ねる**まえに**', 'trước khi ngủ'],
        ['**Danh từ**', '**の**', 'しごと**の まえに**', 'trước giờ làm'],
        ['**Khoảng thời gian**', 'không gì cả', '{三年|さんねん}**まえに**', '(cách đây) ba năm trước'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N の まえに',
          vi: 'Trước N',
          examples: [
            { en: 'しけんのまえに、もういちど{読|よ}みます。', ro: 'Shiken no mae ni, mō ichido yomimasu.', vi: 'Trước kỳ thi tôi đọc lại một lần nữa.' },
            { en: 'しょくじのまえに、くすりを{飲|の}みます。', ro: 'Shokuji no mae ni, kusuri o nomimasu.', vi: 'Tôi uống thuốc trước bữa ăn.' },
          ],
        },
        {
          formula: '[khoảng thời gian] まえに',
          vi: '… trước, cách đây …',
          examples: [
            { en: '{三年|さんねん}まえにベトナムから{来|き}ました。', ro: 'Sannen mae ni Betonamu kara kimashita.', vi: 'Tôi từ Việt Nam sang ba năm trước.' },
            { en: '{30分|さんじゅっぷん}まえに{電話|でんわ}がありました。', ro: 'Sanjuppun mae ni denwa ga arimashita.', vi: 'Có điện thoại cách đây 30 phút.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**{駅|えき}の{前|まえ}** (phía trước ga) là vị trí, **しけんのまえ** (trước kỳ thi) là thời gian. Cùng khuôn N の まえ, nghe danh từ mà hiểu.',
        'Không nói ~~{三年|さんねん}のまえに~~.',
        '**{5分|ごふん}まえ** = năm phút trước, cũng dùng khi báo giờ: {8時|はちじ}{5分|ごふん}まえ = 8 giờ kém 5.',
        '"Trước 5 giờ" (hạn chót) là {5時|ごじ}**までに** (Bài 17); {5時|ごじ}**まえに** = lúc trước 5 giờ một chút.',
      ],
    },
    { t: 'rule', formula: 'V る ／ N の ／ [khoảng thời gian] + まえに', vi: 'Chỉ danh từ mới cần の.' },
    { t: 'h', text: 'Luyện ngữ pháp Bài 18' },
    {
      t: 'quiz',
      id: 'b18-np-chia',
      title: 'Đổi sang thể từ điển',
      kind: 'fill',
      items: [
        { q: '{飲|の}みます → ___', answers: ['飲む', 'のむ'], why: 'Nhóm I: み → む.' },
        { q: '{食|た}べます → ___', answers: ['食べる', 'たべる'], why: 'Nhóm II: bỏ ます + る.' },
        { q: '{行|い}きます → ___', answers: ['行く', 'いく'], why: 'き → く.' },
        { q: '{来|き}ます → ___', answers: ['来る', 'くる'], why: 'Đọc くる.' },
        { q: 'します → ___', answers: ['する'], why: 'Nhóm III.' },
        { q: '{買|か}います → ___', answers: ['買う', 'かう'], why: 'い → う.' },
        { q: 'まちます → ___', answers: ['まつ', '待つ'], why: 'ち → つ.' },
        { q: '{話|はな}します → ___', answers: ['話す', 'はなす'], why: 'し → す.' },
        { q: 'およぎます → ___', answers: ['およぐ', '泳ぐ'], why: 'ぎ → ぐ.' },
        { q: 'あそびます → ___', answers: ['あそぶ', '遊ぶ'], why: 'び → ぶ.' },
        { q: 'かえります → ___', answers: ['かえる', '帰る'], why: 'Nhóm I: り → る.' },
        { q: 'あつめます → ___', answers: ['あつめる', '集める'], why: 'Nhóm II: + る.' },
      ],
    },
    {
      t: 'build',
      id: 'b18-np-ghep',
      title: 'Ghép câu — Bài 18',
      items: [
        { vi: 'Sở thích của tôi là vẽ tranh.', chips: ['しゅみは', 'えを', 'かく', 'ことです。', 'かきます'], answer: ['しゅみは', 'えを', 'かく', 'ことです。'], ro: 'Shumi wa e o kaku koto desu.' },
        { vi: 'Tôi đọc được chữ Hán.', chips: ['かんじを', '{読|よ}む', 'ことが', 'できます。', '{読|よ}みます'], answer: ['かんじを', '{読|よ}む', 'ことが', 'できます。'], ro: 'Kanji o yomu koto ga dekimasu.' },
        { vi: 'Trước khi ngủ tôi viết nhật ký.', chips: ['ねる', 'まえに、', 'にっきを', '{書|か}きます。', 'ねた'], answer: ['ねる', 'まえに、', 'にっきを', '{書|か}きます。'], ro: 'Neru mae ni, nikki o kakimasu.' },
        { vi: 'Trả bằng thẻ được không?', chips: ['カードで', 'はらう', 'ことが', 'できますか。', 'はらって'], answer: ['カードで', 'はらう', 'ことが', 'できますか。'], ro: 'Kādo de harau koto ga dekimasu ka.' },
        { vi: 'Tôi hoàn toàn không biết nấu ăn.', chips: ['りょうりが', 'ぜんぜん', 'できません。', 'とても'], answer: ['りょうりが', 'ぜんぜん', 'できません。'], ro: 'Ryōri ga zenzen dekimasen.' },
        { vi: 'Hãy rửa tay trước bữa ăn.', chips: ['しょくじの', 'まえに、', '{手|て}を', 'あらって', 'ください。', 'まで'], answer: ['しょくじの', 'まえに、', '{手|て}を', 'あらって', 'ください。'], ro: 'Shokuji no mae ni, te o aratte kudasai.' },
        { vi: 'Tôi từ Việt Nam sang ba năm trước.', chips: ['{三年|さんねん}', 'まえに', 'ベトナムから', '{来|き}ました。', 'の'], answer: ['{三年|さんねん}', 'まえに', 'ベトナムから', '{来|き}ました。'], alt: [['ベトナムから', '{三年|さんねん}', 'まえに', '{来|き}ました。']], ro: 'Sannen mae ni Betonamu kara kimashita.' },
        { vi: 'Ở thư viện có thể phô tô.', chips: ['としょかんで', 'コピーする', 'ことが', 'できます。', 'コピーして'], answer: ['としょかんで', 'コピーする', 'ことが', 'できます。'], ro: 'Toshokan de kopī suru koto ga dekimasu.' },
        { vi: 'Nói tiếng Nhật thì vui.', chips: ['{日本語|にほんご}を', '{話|はな}すことは', 'たのしいです。', '{話|はな}します'], answer: ['{日本語|にほんご}を', '{話|はな}すことは', 'たのしいです。'], ro: 'Nihongo o hanasu koto wa tanoshii desu.' },
        { vi: 'Trước khi sang Nhật tôi đã học một năm.', chips: ['{日本|にほん}へ', '{来|く}るまえに、', '{一年|いちねん}', 'べんきょうしました。', '{来|き}たまえに'], answer: ['{日本|にほん}へ', '{来|く}るまえに、', '{一年|いちねん}', 'べんきょうしました。'], ro: 'Nihon e kuru mae ni, ichinen benkyō shimashita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b18-np-dien',
      title: 'Điền từ hoặc dạng đúng',
      kind: 'fill',
      items: [
        { q: 'わたしはえいご ___ できます。', answers: ['が'], why: 'Thứ làm được đi với が.' },
        { q: 'しゅみは{山|やま}にのぼる ___ です。', answers: ['こと', '事'], why: 'Động từ → thêm こと.' },
        { q: 'このへやでインターネットを ___ ことができます。（つかいます）', answers: ['つかう', '使う'], why: 'Trước こと: thể từ điển, い → う.' },
        { q: '___ まえに、{電気|でんき}をけしてください。（{出|で}ます）', answers: ['出る', 'でる'], why: 'Nhóm II: + る.' },
        { q: 'じゅぎょう ___ まえに、トイレへ{行|い}きます。', answers: ['の'], why: 'Danh từ + の + まえに.' },
        { q: '{日本|にほん}へ ___ まえに、ひらがなをおぼえました。（{来|き}ます）', answers: ['来る', 'くる'], why: 'Câu quá khứ vẫn dùng thể từ điển.' },
        { q: 'からいものを ___ ことができません。（{食|た}べます）', answers: ['食べる', 'たべる'], why: 'Nhóm II.' },
        { q: '「ここでお{金|かね}をおろすことができますか。」「はい、___。」', answers: ['できます'], why: 'Trả lời ngắn.' },
        { q: 'すずきさんは{五年|ごねん} ___ けっこんしました。（trước）', answers: ['まえに', '前に'], why: 'Khoảng thời gian + まえに, không の.' },
        { q: 'ひとりでりょこう ___ ことがすきです。（します）', answers: ['する'], why: 'します → する.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi biết bơi":', options: ['およぐができます。', 'およぐことができます。', 'およぎますことができます。', 'およいでことができます。'], correct: 1, why: 'Thể từ điển + ことができます.' },
        { q: '"Sở thích của tôi là nghe nhạc":', options: ['しゅみはおんがくを{聞|き}きます。', 'しゅみはおんがくを{聞|き}くです。', 'しゅみはおんがくを{聞|き}くものです。', 'しゅみはおんがくを{聞|き}くことです。'], correct: 3, why: 'Việc → こと.' },
        { q: 'Thể từ điển của **{来|き}ます** đọc là:', options: ['くる', 'きる', 'こる', 'くるる'], correct: 0, why: '{来|く}る = くる.' },
        { q: 'Từ nào thuộc nhóm I?', options: ['{食|た}べる', 'おきる', 'かえる', '{見|み}る'], correct: 2, why: 'かえります → かえる: nhóm I dù đuôi là る.' },
        { q: '"Trước khi sang Nhật tôi đã học":', options: ['{日本|にほん}へ{来|く}るまえにべんきょうしました。', '{日本|にほん}へ{来|き}たまえにべんきょうしました。', '{日本|にほん}へ{来|き}てまえにべんきょうしました。', '{日本|にほん}へ{来|く}るのまえにべんきょうしました。'], correct: 0, why: 'Trước まえに luôn là thể từ điển.' },
        { q: 'Hỏi khách sạn có đổi tiền không:', options: ['ここでりょうがえしてはいけませんか。', 'ここでりょうがえすることができますか。', 'ここでりょうがえしなければなりませんか。', 'ここでりょうがえしたことができますか。'], correct: 1, why: 'Hỏi dịch vụ → ることができますか.' },
        { q: 'Câu nào **SAI**?', options: ['{日本語|にほんご}ができます。', '{日本語|にほんご}を{話|はな}すことができます。', '{日本語|にほんご}をできます。', '{日本語|にほんご}が{少|すこ}しできます。'], correct: 2, why: 'できます đi với が.' },
        { q: '"Trước bữa ăn":', options: ['しょくじまえにの', 'しょくじするのまえに', 'しょくじをまえに', 'しょくじのまえに'], correct: 3, why: 'Danh từ + の + まえに.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b18-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 読書・書道・花見・会話・名人・入会・来日・母国語',
  goal: 'Đọc 8 từ ghép về sở thích và học tiếng, đọc trôi thể từ điển viết bằng chữ Hán, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép hôm nay đều làm từ chữ N5 bạn đã học.',
        '**{読書|どくしょ}** (đọc sách), **{書道|しょどう}** (thư pháp), **{花見|はなみ}** (ngắm hoa) dùng được ngay khi nói sở thích.',
        '**{来|く}る** đọc **くる**: cách đọc thứ ba của 来 ({来|き}ます き · {来|こ}ない こ · {来|く}る く).',
        'Chữ N4 gặp trong từ của bài ghi riêng ở cuối: nhận mặt là đủ.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['読書', 'ĐỘC THƯ', '{読書|どくしょ}', 'việc đọc sách', '{読|よ}みます · {書|か}きます'],
        ['書道', 'THƯ ĐẠO', '{書道|しょどう}', 'thư pháp', '{書店|しょてん} · {道|みち}'],
        ['花見', 'HOA KIẾN', '{花見|はなみ}', 'ngắm hoa anh đào', '{花|はな} · {見|み}ます'],
        ['会話', 'HỘI THOẠI', '{会話|かいわ}', 'hội thoại', '{会社|かいしゃ} · {電話|でんわ}'],
        ['名人', 'DANH NHÂN', '{名人|めいじん}', 'bậc thầy, người rất giỏi', '{名前|なまえ} · {人|ひと}'],
        ['入会', 'NHẬP HỘI', '{入会|にゅうかい}', 'vào hội, vào câu lạc bộ', '{入学|にゅうがく} · {会社|かいしゃ}'],
        ['来日', 'LAI NHẬT', '{来日|らいにち}', '(người nước ngoài) tới Nhật', '{来年|らいねん} · {日本|にほん}'],
        ['母国語', 'MẪU QUỐC NGỮ', '{母国語|ぼこくご}', 'tiếng mẹ đẻ', '{母|はは} · {国|くに} · {日本語|にほんご}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**On + on**: {読書|どくしょ} ドクショ, {会話|かいわ} カイワ, {入会|にゅうかい} ニュウカイ, {来日|らいにち} ライニチ, {名人|めいじん} メイジン.',
        '**Kun + kun**: {花見|はなみ} はな·み. Chữ {書道|しょどう} thì 書 ショ + {道|みち} ドウ (on), khác {道|みち} đọc riêng là みち.',
        '**入会** ↔ **会話**: 会 đứng sau hay trước đều đọc カイ.',
        'Nói sở thích gọn: しゅみは**{読書|どくしょ}**です = しゅみは{本|ほん}を{読|よ}むことです.',
      ],
    },
    {
      t: 'table',
      caption: 'Thể từ điển viết bằng chữ Hán',
      head: ['ます', 'Từ điển', 'Đọc'],
      rows: [
        ['行きます', '{行|い}く', '**い**く'],
        ['来ます', '{来|く}る', '**く**る'],
        ['飲みます', '{飲|の}む', '**の**む'],
        ['読みます', '{読|よ}む', '**よ**む'],
        ['書きます', '{書|か}く', '**か**く'],
        ['聞きます', '{聞|き}く', '**き**く'],
        ['買います', '{買|か}う', '**か**う'],
        ['会います', '{会|あ}う', '**あ**う'],
        ['話します', '{話|はな}す', '**はな**す'],
        ['食べます', '{食|た}べる', '**た**べる'],
        ['見ます', '{見|み}る', '**み**る'],
        ['出ます', '{出|で}る', '**で**る'],
        ['出します', '{出|だ}す', '**だ**す'],
        ['入ります', '{入|はい}る', '**はい**る'],
        ['休みます', '{休|やす}む', '**やす**む'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['運', 'VẬN', 'うんてん → {運転|うんてん} · うんどう → {運動|うんどう}', 'chữ N4, nhận mặt là đủ'],
        ['動', 'ĐỘNG', 'うんどう → {運動|うんどう}', 'chữ N4, nhận mặt là đủ'],
        ['楽', 'NHẠC/LẠC', 'がっき → {楽器|がっき} · たのしい → {楽|たの}しい', 'chữ N4 (器 khó hơn, chưa cần)'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**来る** đọc **くる**, không đọc きる.',
        '**会話** (かいわ) ↔ **電話** (でんわ): cùng chữ {話|はなし} ワ.',
        '**読書** đọc **どくしょ**, không đọc よみかき.',
        '**出る** (でる, đi ra) ↔ **出す** (だす, đưa ra, nộp): nhìn chữ kana theo sau.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b18-kj-doc',
      title: 'Đọc to — thể từ điển và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 来る (くる), 出る và 出す, 読書.',
      items: [
        { text: 'しゅみは{読書|どくしょ}です。', ro: 'Shumi wa dokusho desu.', vi: 'Sở thích của tôi là đọc sách.' },
        { text: '{母|はは}は{書道|しょどう}ができます。', ro: 'Haha wa shodō ga dekimasu.', vi: 'Mẹ tôi biết thư pháp.' },
        { text: '{四月|しがつ}に{花見|はなみ}をします。', ro: 'Shigatsu ni hanami o shimasu.', vi: 'Tháng Tư chúng tôi ngắm hoa anh đào.' },
        { text: '{日本語|にほんご}の{会話|かいわ}はたのしいです。', ro: 'Nihongo no kaiwa wa tanoshii desu.', vi: 'Hội thoại tiếng Nhật thì vui.' },
        { text: '{父|ちち}はしょうぎの{名人|めいじん}です。', ro: 'Chichi wa shōgi no meijin desu.', vi: 'Bố tôi là bậc thầy cờ shogi.' },
        { text: 'テニスクラブに{入会|にゅうかい}しました。', ro: 'Tenisu kurabu ni nyūkai shimashita.', vi: 'Tôi đã vào câu lạc bộ quần vợt.' },
        { text: '{来日|らいにち}のまえに、{会社|かいしゃ}を{休|やす}みました。', ro: 'Rainichi no mae ni, kaisha o yasumimashita.', vi: 'Trước khi sang Nhật tôi đã nghỉ làm.' },
        { text: '{母国語|ぼこくご}はベトナム{語|ご}です。', ro: 'Bokokugo wa Betonamugo desu.', vi: 'Tiếng mẹ đẻ của tôi là tiếng Việt.' },
        { text: '{日本|にほん}へ{来|く}るまえに、{本|ほん}を{買|か}いました。', ro: 'Nihon e kuru mae ni, hon o kaimashita.', vi: 'Trước khi sang Nhật tôi đã mua sách.' },
        { text: '{新聞|しんぶん}を{読|よ}むことができます。', ro: 'Shinbun o yomu koto ga dekimasu.', vi: 'Tôi đọc được báo.' },
        { text: '{学校|がっこう}を{出|で}るまえに、{電話|でんわ}します。', ro: 'Gakkō o deru mae ni, denwa shimasu.', vi: 'Trước khi rời trường tôi gọi điện.' },
        { text: '{友|とも}だちと{話|はな}すことがすきです。', ro: 'Tomodachi to hanasu koto ga suki desu.', vi: 'Tôi thích nói chuyện với bạn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**読書**', options: ['よみかき', 'どくしょ', 'どくしゃ', 'ほんよみ'], correct: 1, why: '読 ドク + 書 ショ = どくしょ.' },
        { q: '日本へ **来る**', options: ['きる', 'こる', 'くる', 'いる'], correct: 2, why: '来る = くる.' },
        { q: '**会話**', options: ['かいわ', 'でんわ', 'あいばなし', 'かいご'], correct: 0, why: '会 カイ + 話 ワ = かいわ.' },
        { q: '**花見**', options: ['かけん', 'はなび', 'かみ', 'はなみ'], correct: 3, why: '花 はな + 見 み = はなみ. はなび là 花火.' },
        { q: '**入会**', options: ['にゅうがく', 'にゅうかい', 'いりあい', 'にゅうこく'], correct: 1, why: '入 ニュウ + 会 カイ. にゅうがく là 入学.' },
        { q: '**名人**', options: ['めいじん', 'なまえ', 'めいにん', 'なひと'], correct: 0, why: '名 メイ + 人 ジン = めいじん.' },
        { q: 'Tiếng mẹ đẻ là:', options: ['外国語', '中国語', '日本語', '母国語'], correct: 3, why: '母 (mẹ) + 国 + 語.' },
        { q: '「みちで友だちに **あう** まえに、花を買いました。」', options: ['買う', '合う', '会う', '入う'], correct: 2, why: '会います → 会う. 買う là かう.' },
      ],
    },
    {
      t: 'write',
      id: 'b18-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 読・書・花・話・会・名. Chú ý 読 và 話 cùng bộ 言 bên trái; 書 có nhiều nét ngang, nét thứ hai dài nhất; 会 mái nhà ở trên phải cân hai bên.',
      chars: ['読', '書', '花', '話', '会', '名'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b18-nghe',
  kind: 'listening',
  title: 'Nghe: làm được gì, sở thích là gì, làm việc nào trước?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: việc làm được và không làm được, dịch vụ có ở đây không, thứ tự trước sau với まえに.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Nghe **đuôi câu**: ことが**できます** hay ことが**できません**. Phần giữa giống hệt nhau.',
        'Nghe **まえに**: việc nói **sau** まえに mới là việc làm **trước**.',
        'Kẻ hai cột: **được · không được**.',
      ],
    },
    {
      t: 'listen',
      id: 'b18-nghe-1',
      title: 'Bài nghe 1 — Tìm người làm thêm (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Kim **làm được** việc gì ở quán?".',
      lines: [
        { who: 'すずき', voice: 'ja-nam', text: 'キムさん、この{店|みせ}では{日本語|にほんご}をつかいます。{日本語|にほんご}ができますか。', ro: 'Kimu-san, kono mise de wa Nihongo o tsukaimasu. Nihongo ga dekimasu ka.', vi: 'Kim này, quán mình dùng tiếng Nhật. Em biết tiếng Nhật không?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい、{話|はな}すことはできます。でも、かんじは{少|すこ}しだけです。', ro: 'Hai, hanasu koto wa dekimasu. Demo, kanji wa sukoshi dake desu.', vi: 'Dạ, nói thì được ạ. Nhưng chữ Hán thì chỉ chút ít thôi.' },
        { who: 'すずき', voice: 'ja-nam', text: '{分|わ}かりました。りょうりはできますか。', ro: 'Wakarimashita. Ryōri wa dekimasu ka.', vi: 'Tôi hiểu rồi. Nấu ăn thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'すみません、りょうりはぜんぜんできません。', ro: 'Sumimasen, ryōri wa zenzen dekimasen.', vi: 'Xin lỗi, nấu ăn thì em hoàn toàn không biết.' },
        { who: 'すずき', voice: 'ja-nam', text: 'だいじょうぶです。どようびにはたらくことができますか。', ro: 'Daijōbu desu. Doyōbi ni hataraku koto ga dekimasu ka.', vi: 'Không sao. Thứ Bảy em đi làm được không?' },
        { who: 'キム', voice: 'ja-nu', text: 'はい、どようびはできます。にちようびはできません。', ro: 'Hai, doyōbi wa dekimasu. Nichiyōbi wa dekimasen.', vi: 'Dạ, thứ Bảy thì được. Chủ nhật thì không ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Kim làm được việc gì?', options: ['Nấu ăn', 'Nói tiếng Nhật', 'Đọc nhiều chữ Hán', 'Lái xe'], correct: 1, why: '{話|はな}すことはできます. Chữ Hán chỉ {少|すこ}しだけ, nấu ăn thì ぜんぜんできません.' },
        { q: 'Kim đi làm được ngày nào?', options: ['Chủ nhật', 'Cả thứ Bảy và Chủ nhật', 'Thứ Bảy', 'Không ngày nào'], correct: 2, why: 'どようびはできます。にちようびはできません.' },
        { q: 'Ông Suzuki nói gì về chuyện nấu ăn?', options: ['Phải học ngay', 'Không nhận Kim', 'Sẽ dạy Kim', 'Không sao'], correct: 3, why: 'だいじょうぶです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b18-nghe-2',
      title: 'Bài nghe 2 — Ở thư viện (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Ở thư viện **không** làm được việc gì?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、ここでコピーすることができますか。', ro: 'Sumimasen, koko de kopī suru koto ga dekimasu ka.', vi: 'Xin lỗi, ở đây phô tô được không ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'はい、{二|に}かいでできます。', ro: 'Hai, nikai de dekimasu.', vi: 'Dạ được, ở tầng hai.' },
        { who: 'ラン', voice: 'ja-nu', text: '{本|ほん}は{何|なん}さつかりることができますか。', ro: 'Hon wa nansatsu kariru koto ga dekimasu ka.', vi: 'Sách thì mượn được mấy cuốn ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: '{五|ご}さつです。{二週間|にしゅうかん}かりることができます。', ro: 'Gosatsu desu. Nishūkan kariru koto ga dekimasu.', vi: 'Năm cuốn. Mượn được trong hai tuần.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ここでコーヒーを{飲|の}むことができますか。', ro: 'Koko de kōhī o nomu koto ga dekimasu ka.', vi: 'Ở đây uống cà phê được không ạ?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'すみません、{中|なか}では{飲|の}むことができません。{外|そと}にいすがあります。', ro: 'Sumimasen, naka de wa nomu koto ga dekimasen. Soto ni isu ga arimasu.', vi: 'Xin lỗi, bên trong thì không uống được. Bên ngoài có ghế ngồi ạ.' },
        { who: 'ラン', voice: 'ja-nu', text: '{分|わ}かりました。ありがとうございます。', ro: 'Wakarimashita. Arigatō gozaimasu.', vi: 'Em hiểu rồi. Em cảm ơn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Bên trong thư viện **không** làm được việc gì?', options: ['Phô tô', 'Mượn sách', 'Ngồi đọc sách', 'Uống cà phê'], correct: 3, why: '{中|なか}では{飲|の}むことができません.' },
        { q: 'Mượn được mấy cuốn?', options: ['Hai cuốn', 'Năm cuốn', 'Bốn cuốn', 'Mười cuốn'], correct: 1, why: '{五|ご}さつです. {二週間|にしゅうかん} là hai tuần.' },
        { q: 'Máy phô tô ở đâu?', options: ['Tầng một', 'Bên ngoài', 'Tầng hai', 'Cạnh quầy'], correct: 2, why: '{二|に}かいでできます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b18-nghe-3',
      title: 'Bài nghe 3 — Buổi sáng của Tanaka (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Tanaka làm gì **đầu tiên** buổi sáng?". Nghe kỹ まえに.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'たなかさん、{毎日|まいにち}はやいですね。{何時|なんじ}におきますか。', ro: 'Tanaka-san, mainichi hayai desu ne. Nanji ni okimasu ka.', vi: 'Tanaka này, ngày nào bạn cũng sớm nhỉ. Bạn dậy mấy giờ?' },
        { who: 'たなか', voice: 'ja-nam', text: '{5時|ごじ}{半|はん}です。あさごはんを{食|た}べるまえに、{三|さん}キロはしります。', ro: 'Gojihan desu. Asagohan o taberu mae ni, sankiro hashirimasu.', vi: '5 rưỡi. Trước khi ăn sáng mình chạy ba cây số.' },
        { who: 'キム', voice: 'ja-nu', text: 'すごい！はしるまえに、{何|なに}か{飲|の}みますか。', ro: 'Sugoi! Hashiru mae ni, nanika nomimasu ka.', vi: 'Ghê thật! Trước khi chạy bạn có uống gì không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'はしるまえに、{水|みず}を{一|いっ}ぱい{飲|の}みます。コーヒーははしってから{飲|の}みます。', ro: 'Hashiru mae ni, mizu o ippai nomimasu. Kōhī wa hashitte kara nomimasu.', vi: 'Trước khi chạy mình uống một cốc nước. Cà phê thì chạy xong mới uống.' },
        { who: 'キム', voice: 'ja-nu', text: 'シャワーは？', ro: 'Shawā wa?', vi: 'Còn tắm vòi sen?' },
        { who: 'たなか', voice: 'ja-nam', text: 'あさごはんのまえにあびます。', ro: 'Asagohan no mae ni abimasu.', vi: 'Mình tắm trước bữa sáng.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Dậy xong, Tanaka làm gì đầu tiên?', options: ['Chạy bộ', 'Uống cà phê', 'Ăn sáng', 'Uống nước'], correct: 3, why: 'はしるまえに、{水|みず}をいっぱい{飲|の}みます. Nước → chạy → tắm → ăn sáng.' },
        { q: 'Tanaka uống cà phê khi nào?', options: ['Trước khi chạy', 'Trước khi dậy', 'Sau khi chạy', 'Buổi tối'], correct: 2, why: 'コーヒーははしってから{飲|の}みます.' },
        { q: 'Tanaka tắm khi nào?', options: ['Trước bữa sáng', 'Sau bữa sáng', 'Trước khi chạy', 'Trước khi ngủ'], correct: 0, why: 'あさごはんのまえにあびます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b18-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu, để ý đuôi hỏi dịch vụ.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、カードではらうことができますか。', ro: 'Sumimasen, kādo de harau koto ga dekimasu ka.', vi: '(Muốn trả bằng thẻ) Xin lỗi, trả bằng thẻ được không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'ここでベトナムのお{金|かね}をりょうがえすることができますか。', ro: 'Koko de Betonamu no okane o ryōgae suru koto ga dekimasu ka.', vi: '(Ở quầy đổi tiền) Ở đây đổi tiền Việt được không?' },
        { who: 'たなか', voice: 'ja-nam', text: '{食|た}べるまえに、しゃしんをとってもいいですか。', ro: 'Taberu mae ni, shashin o tottemo ii desu ka.', vi: '(Món ăn đẹp quá) Trước khi ăn, tôi chụp ảnh được không?' },
        { who: 'キム', voice: 'ja-nu', text: 'しゅみは{何|なん}ですか。', ro: 'Shumi wa nan desu ka.', vi: '(Mới quen, muốn hỏi sở thích) Sở thích của bạn là gì?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Muốn biết có trả bằng thẻ được không, bạn nói:', options: ['カードをはらってもいいです。', 'カードではらうことができますか。', 'カードではらわないでください。'], correct: 1, why: 'Hỏi dịch vụ → ることができますか.' },
        { q: 'Hỏi sở thích người mới quen:', options: ['{何|なに}をしなければなりませんか。', '{何|なに}がほしいですか。', 'しゅみは{何|なん}ですか。'], correct: 2, why: 'しゅみは{何|なん}ですか.' },
      ],
    },
    {
      t: 'listen',
      id: 'b18-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'ギターができますか。', ro: 'Gitā ga dekimasu ka.', vi: 'Bạn chơi được ghi ta không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい、{少|すこ}しだけ。', ro: 'Hai, sukoshi dake.', vi: 'Được, chút ít thôi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'このかんじ、{読|よ}むことができますか。', ro: 'Kono kanji, yomu koto ga dekimasu ka.', vi: 'Chữ này bạn đọc được không?' },
        { who: 'キム', voice: 'ja-nu', text: 'すみません、{分|わ}かりません。', ro: 'Sumimasen, wakarimasen.', vi: 'Xin lỗi, mình không biết.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'いつ{日本|にほん}へ{来|き}ましたか。', ro: 'Itsu Nihon e kimashita ka.', vi: 'Em sang Nhật khi nào?' },
        { who: 'マイク', voice: 'ja-nam', text: '{二年|にねん}まえに{来|き}ました。', ro: 'Ninen mae ni kimashita.', vi: 'Em sang hai năm trước ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'ねるまえに{何|なに}をしますか。', ro: 'Neru mae ni nani o shimasu ka.', vi: 'Trước khi ngủ em làm gì?' },
        { who: 'ラン', voice: 'ja-nu', text: '{本|ほん}を{読|よ}みます。', ro: 'Hon o yomimasu.', vi: 'Em đọc sách ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「およぐことができますか。」', options: ['はい、およぎました。', 'いいえ、ぜんぜん。', 'いいえ、およいでください。'], correct: 1, why: 'ぜんぜん (できません) = hoàn toàn không.' },
        { q: '「しゅみは{何|なん}ですか。」', options: ['りょうりをつくることです。', 'りょうりをつくりますか。', 'りょうりができました。'], correct: 0, why: 'Hỏi {何|なん} → đáp N／～ことです.' },
        { q: '「いつけっこんしましたか。」', options: ['{三年|さんねん}のまえに。', '{三年間|さんねんかん}ですから。', '{三年|さんねん}まえに。'], correct: 2, why: 'Khoảng thời gian + まえに, không の.' },
        { q: '「ここでお{金|かね}をおろすことができますか。」', options: ['はい、おろしました。', 'はい、おろしてはいけません。', 'はい、できます。'], correct: 2, why: 'Đáp bằng できます.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b18-noi',
  kind: 'speaking',
  title: 'Nói: sở thích, việc làm được, việc làm trước khi ngủ',
  goal: 'Đọc trôi 12 câu mẫu của bài, rồi tự nói sở thích, ba việc mình làm được, một việc không làm được, và thói quen trước khi ngủ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: nối **V-u + こと が** không ngắt giữa chừng, và chữ **ま-え-に** ba nhịp.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": sở thích, kỹ năng, học tiếng Nhật từ khi nào.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b18-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 18',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc chậm từng khối, rồi mới ghép cả câu.',
      items: [
        { text: 'できます。', ipa: 'dekimasu', vi: 'Tôi làm được.' },
        { text: '{少|すこ}しだけです。', ipa: 'sukoshi dake desu', vi: 'Chỉ một chút thôi.' },
        { text: '{日本語|にほんご}ができます。', ipa: 'nihongo ga dekimasu', vi: 'Tôi biết tiếng Nhật.' },
        { text: 'うんてんができません。', ipa: 'unten ga dekimasen', vi: 'Tôi không biết lái xe.' },
        { text: 'しゅみは{何|なん}ですか。', ipa: 'shumi wa nan desu ka', vi: 'Sở thích của bạn là gì?' },
        { text: 'しゅみは{本|ほん}を{読|よ}むことです。', ipa: 'shumi wa hon o yomu koto desu', vi: 'Sở thích của tôi là đọc sách.' },
        { text: 'およぐことができます。', ipa: 'oyogu koto ga dekimasu', vi: 'Tôi biết bơi.' },
        { text: 'カードではらうことができますか。', ipa: 'kādo de harau koto ga dekimasu ka', vi: 'Trả bằng thẻ được không?' },
        { text: '{三年|さんねん}まえに{日本|にほん}へ{来|き}ました。', ipa: 'sannen mae ni Nihon e kimashita', vi: 'Tôi sang Nhật ba năm trước.' },
        { text: 'ねるまえに、にっきを{書|か}きます。', ipa: 'neru mae ni, nikki o kakimasu', vi: 'Trước khi ngủ tôi viết nhật ký.' },
        { text: 'しけんのまえに、もういちど{読|よ}みます。', ipa: 'shiken no mae ni, mō ichido yomimasu', vi: 'Trước kỳ thi tôi đọc lại một lần nữa.' },
        { text: '{日本|にほん}へ{来|く}るまえに、{一年|いちねん}べんきょうしました。', ipa: 'nihon e kuru mae ni, ichinen benkyō shimashita', vi: 'Trước khi sang Nhật tôi đã học một năm.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**できます**: de-ki-mas, âm u cuối gần như câm.',
        '**つかう, はらう**: hai nguyên âm a-u đọc rời, không gộp thành "ao".',
        '**およぐ**: gu nhẹ, nhiều người Tokyo đọc hơi mũi. Đọc g thường vẫn đúng.',
        '**しゅみ** (sở thích) một nhịp shu ngắn, khác **しゅうまつ** có shū dài.',
        '**まえに**: đừng đọc dính thành "me-ni"; đủ ba nhịp ma-e-ni.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về sở thích và kỹ năng',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'ごしゅみは{何|なん}ですか。', ro: 'Goshumi wa nan desu ka.', vi: 'Sở thích của bạn là gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'しゃしんをとることです。とくに、{花|はな}やとりのしゃしんがすきです。', ro: 'Shashin o toru koto desu. Tokuni, hana ya tori no shashin ga suki desu.', vi: 'Là chụp ảnh ạ. Đặc biệt em thích ảnh hoa và chim.' },
        { who: 'Giám khảo', role: 'examiner', text: 'いいですね。スポーツはできますか。', ro: 'Ii desu ne. Supōtsu wa dekimasu ka.', vi: 'Hay nhỉ. Bạn chơi thể thao được không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'テニスができます。でも、およぐことはできません。', ro: 'Tenisu ga dekimasu. Demo, oyogu koto wa dekimasen.', vi: 'Em chơi được quần vợt. Nhưng bơi thì em không biết ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{日本語|にほんご}はいつはじめましたか。', ro: 'Nihongo wa itsu hajimemashita ka.', vi: 'Bạn bắt đầu học tiếng Nhật khi nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{一年|いちねん}まえにはじめました。', ro: 'Ichinen mae ni hajimemashita.', vi: 'Em bắt đầu một năm trước ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{毎日|まいにち}ねるまえに{何|なに}をしますか。', ro: 'Mainichi neru mae ni nani o shimasu ka.', vi: 'Hằng ngày trước khi ngủ bạn làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'あたらしいことばを{十|とお}ぐらい{書|か}きます。', ro: 'Atarashii kotoba o tō gurai kakimasu.', vi: 'Em viết khoảng mười từ mới ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Nói sở thích rồi **thêm một chi tiết**: とくに～がすきです. Giám khảo có cớ hỏi tiếp.',
        'Khiêm tốn kiểu Nhật: **{少|すこ}しだけできます**, **まだ{下手|へた}ですが、できます**.',
        'Kể việc làm được **trước**, việc không làm được **sau**, nối bằng でも.',
        'Quên từ thì nói vòng: không nhớ "thư pháp" thì nói きれいな{字|じ}を{書|か}くこと.',
      ],
    },
    {
      t: 'speak',
      id: 'b18-noi-ghi-am',
      part: '1',
      questions: [
        'しゅみは なん ですか。',
        'どんな スポーツが できますか。',
        'にほんごで でんわする ことが できますか。',
        'ねる まえに なにを しますか。',
        'いつ にほんごの べんきょうを はじめましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b18-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 18 — dịch, thể từ điển, ghép câu, đọc hiểu',
  goal: 'Tự viết câu nói sở thích, câu làm được và không làm được, câu có まえに; đọc hiểu bài tự giới thiệu của một thành viên câu lạc bộ.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: thể từ điển, こと hay もの, まえに hay のまえに.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài tự giới thiệu ở câu lạc bộ ảnh.',
      ],
    },
    {
      t: 'quiz',
      id: 'b18-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N が できます · V る ことが できます · しゅみは V る こと です · V る ／ N の まえに',
      items: [
        { q: 'Tôi biết tiếng Nhật chút ít.', answers: ans('{日本語|にほんご}が{少|すこ}しできます。', 'わたしは{日本語|にほんご}が{少|すこ}しできます。', '{日本語|にほんご}は{少|すこ}しできます。', '{日本語|にほんご}は{少|すこ}しだけできます。', '{日本語|にほんご}が{少|すこ}しだけできます。'), hint: '日本語, 少し, できます', why: 'Thứ làm được đi với が.' },
        { q: 'Tôi không biết bơi.', answers: ans('およぐことができません。', 'わたしはおよぐことができません。', 'すいえいができません。', 'わたしはすいえいができません。'), hint: 'およぎます, できます', why: 'およぎます → およぐ + ことができません.' },
        { q: 'Sở thích của tôi là đọc sách.', answers: ans('しゅみは{本|ほん}を{読|よ}むことです。', 'わたしのしゅみは{本|ほん}を{読|よ}むことです。', 'しゅみは{読書|どくしょ}です。', 'わたしのしゅみは{読書|どくしょ}です。'), hint: 'しゅみ, 本, 読みます', why: 'Việc → こと.' },
        { q: 'Trả bằng thẻ được không?', answers: ans('カードではらうことができますか。', 'クレジットカードではらうことができますか。'), hint: 'カード, はらいます', why: 'い → う.' },
        { q: 'Trước khi ngủ tôi đánh răng.', answers: ans('ねるまえに、{歯|は}をみがきます。', 'わたしはねるまえに、{歯|は}をみがきます。', 'ねるまえに{歯|は}をみがきます。'), hint: 'ねます, は, みがきます', why: 'Trước まえに là thể từ điển.' },
        { q: 'Tôi sang Nhật hai năm trước.', answers: ans('{二年|にねん}まえに{日本|にほん}へ{来|き}ました。', 'わたしは{二年|にねん}まえに{日本|にほん}へ{来|き}ました。', '{二年|にねん}まえに{日本|にほん}に{来|き}ました。', 'わたしは{二年|にねん}まえに{日本|にほん}に{来|き}ました。'), hint: '二年, 来ます', why: 'Khoảng thời gian không có の.' },
        { q: 'Hãy rửa tay trước bữa ăn.', answers: ans('しょくじのまえに、{手|て}をあらってください。', '{食|た}べるまえに、{手|て}をあらってください。', 'ごはんのまえに、{手|て}をあらってください。'), hint: 'しょくじ, 手, あらいます', why: 'Danh từ + の + まえに.' },
        { q: 'Ở đây rút tiền được không?', answers: ans('ここでお{金|かね}をおろすことができますか。'), hint: 'ここ, お金, おろします', why: 'し → す.' },
        { q: 'Tôi thích nói chuyện với bạn bè.', answers: ans('{友|とも}だちと{話|はな}すことがすきです。', 'わたしは{友|とも}だちと{話|はな}すことがすきです。'), hint: '友だち, 話します', why: 'Thích việc gì → V ることがすきです.' },
        { q: 'Trước khi sang Nhật tôi đã học một năm.', answers: ans('{日本|にほん}へ{来|く}るまえに、{一年|いちねん}べんきょうしました。', '{日本|にほん}へ{来|く}るまえに、{一年間|いちねんかん}べんきょうしました。', '{日本|にほん}に{来|く}るまえに、{一年|いちねん}べんきょうしました。', '{日本|にほん}へ{来|く}るまえに{一年|いちねん}べんきょうしました。'), hint: '来ます, 一年, べんきょうします', why: 'Câu quá khứ vẫn dùng {来|く}る.' },
        { q: 'Tôi không ăn được đồ cay.', answers: ans('からいものを{食|た}べることができません。', 'わたしはからいものを{食|た}べることができません。', 'からいものは{食|た}べることができません。'), hint: 'からい, もの, 食べます' },
        { q: 'Trước khi ra khỏi nhà hãy kiểm tra chìa khoá.', answers: ans('うちを{出|で}るまえに、かぎをたしかめてください。', '{出|で}るまえに、かぎをたしかめてください。', 'でかけるまえに、かぎをたしかめてください。'), hint: '出ます, かぎ, たしかめます' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'わたしはフランス{語|ご} ___ できます。', options: ['を', 'に', 'で', 'が'], correct: 3, why: 'できます đi với が.' },
        { q: 'しゅみは{古|ふる}いきってをあつめる ___ です。', options: ['こと', 'もの', 'のまえ', 'とき'], correct: 0, why: 'Việc → こと.' },
        { q: 'この{川|かわ}で ___ ことができますか。', options: ['およぎ', 'およいで', 'およぐ', 'およぎます'], correct: 2, why: 'Trước こと: thể từ điển.' },
        { q: '___ まえに、まどをしめてください。', options: ['{出|で}た', '{出|で}る', '{出|で}て', '{出|で}ます'], correct: 1, why: 'Trước まえに: thể từ điển.' },
        { q: 'しごと ___ コーヒーを{飲|の}みます。', options: ['まえに', 'をまえに', 'がまえに', 'のまえに'], correct: 3, why: 'Danh từ + の + まえに.' },
        { q: '{30分|さんじゅっぷん} ___ {友|とも}だちが{来|き}ました。', options: ['のまえに', 'まで', 'まえに', 'をまえに'], correct: 2, why: 'Khoảng thời gian + まえに.' },
        { q: '「すみません、ここでコピーすることができますか。」「はい、___。」', options: ['コピーです', 'しますか', 'ほしいです', 'できます'], correct: 3, why: 'Đáp できます.' },
        { q: 'かんじが ___ おぼえることができません。', options: ['なかなか', 'とくに', 'はじめて', 'もう'], correct: 0, why: 'なかなか + phủ định = mãi mà không.' },
        { q: 'Thể từ điển của **まちます** và **あそびます** lần lượt là:', options: ['まちる・あそびる', 'まつ・あそむ', 'まつ・あそぶ', 'まる・あそぶ'], correct: 2, why: 'ち → つ; び → ぶ.' },
        { q: 'Thể từ điển của **{見|み}ます** và **します** lần lượt là:', options: ['見む・する', '{見|み}る・する', '{見|み}る・しる', '見く・す'], correct: 1, why: '{見|み}ます nhóm II; します → する.' },
        { q: 'りょうりをつくることは ___ です。', options: ['たのしく', 'たのしい', 'たのしみます', 'たのしいの'], correct: 1, why: 'Vることは + tính từ + です.' },
        { q: 'わたしは{日本|にほん}の{会社|かいしゃ}に ___ です。', options: ['しゅうしょくしたい', 'そつぎょうしたい', 'うまれたい', 'ひっこす'], correct: 0, why: 'に + しゅうしょくします (vào làm). そつぎょうします đi với を.' },
      ],
    },
    {
      t: 'build',
      id: 'b18-bt-ghep',
      title: 'Ghép câu — sở thích, làm được, trước khi',
      items: [
        { vi: 'Sở thích của mẹ tôi là sưu tầm tem cổ.', chips: ['{母|はは}のしゅみは', '{古|ふる}いきってを', 'あつめる', 'ことです。', 'あつめます'], answer: ['{母|はは}のしゅみは', '{古|ふる}いきってを', 'あつめる', 'ことです。'], ro: 'Haha no shumi wa furui kitte o atsumeru koto desu.' },
        { vi: 'Mike bơi được 500 mét.', chips: ['マイクさんは', '{500|ごひゃく}メートル', 'およぐ', 'ことが', 'できます。', 'およいで'], answer: ['マイクさんは', '{500|ごひゃく}メートル', 'およぐ', 'ことが', 'できます。'], ro: 'Maiku-san wa gohyakumētoru oyogu koto ga dekimasu.' },
        { vi: 'Trong phòng không dùng được Internet.', chips: ['へやで', 'インターネットを', 'つかうことが', 'できません。', 'つかって'], answer: ['へやで', 'インターネットを', 'つかうことが', 'できません。'], alt: [['インターネットを', 'へやで', 'つかうことが', 'できません。']], ro: 'Heya de intānetto o tsukau koto ga dekimasen.' },
        { vi: 'Trước khi cưới tôi sống ở Osaka.', chips: ['けっこんする', 'まえに、', 'おおさかに', 'すんでいました。', 'けっこんした'], answer: ['けっこんする', 'まえに、', 'おおさかに', 'すんでいました。'], ro: 'Kekkon suru mae ni, Ōsaka ni sunde imashita.' },
        { vi: 'Trước giờ học tôi nói chuyện với bạn.', chips: ['じゅぎょうの', 'まえに、', '{友|とも}だちと', '{話|はな}します。', '{話|はな}す'], answer: ['じゅぎょうの', 'まえに、', '{友|とも}だちと', '{話|はな}します。'], ro: 'Jugyō no mae ni, tomodachi to hanashimasu.' },
        { vi: 'Tôi thích đi bộ trong rừng.', chips: ['もりの{中|なか}を', 'あるく', 'ことが', 'すきです。', 'あるきます'], answer: ['もりの{中|なか}を', 'あるく', 'ことが', 'すきです。'], ro: 'Mori no naka o aruku koto ga suki desu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — しゃしんクラブのみなさんへ (Gửi các bạn câu lạc bộ ảnh)',
      intro: 'Bài tự giới thiệu của Lan trên bảng tin câu lạc bộ. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'はじめまして。ランです。{二年|にねん}まえにベトナムから{来|き}ました。{今|いま}、{日本語学校|にほんごがっこう}でべんきょうしています。{母国語|ぼこくご}はベトナム{語|ご}です。えいごも{少|すこ}しできます。' },
        { label: '2', text: 'わたしのしゅみはしゃしんをとることです。とくに、とりのしゃしんをとることがすきです。どようびは、あさごはんを{食|た}べるまえに、カメラをもってちかくのいけへ{行|い}きます。' },
        { label: '3', text: '{日本|にほん}へ{来|く}るまえには、カメラがありませんでした。スマホでとっていました。{先月|せんげつ}、アルバイトのお{金|かね}でやっとカメラを{買|か}いました。' },
        { label: '4', text: 'まだよるのしゃしんをとることができません。ほしや{月|つき}のしゃしんがとてもむずかしいです。みなさん、おしえてください。どうぞよろしくおねがいします。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Xin chào, mình là Lan. Mình từ Việt Nam sang hai năm trước. Bây giờ mình đang học ở trường tiếng Nhật. Tiếng mẹ đẻ của mình là tiếng Việt. Mình cũng biết chút tiếng Anh.',
        '**2**: Sở thích của mình là chụp ảnh. Đặc biệt mình thích chụp ảnh chim. Thứ Bảy, trước khi ăn sáng, mình cầm máy ảnh ra cái ao gần nhà.',
        '**3**: Trước khi sang Nhật mình không có máy ảnh, toàn chụp bằng điện thoại. Tháng trước cuối cùng mình đã mua được máy ảnh bằng tiền làm thêm.',
        '**4**: Mình vẫn chưa chụp được ảnh ban đêm. Ảnh sao và trăng rất khó. Mọi người chỉ cho mình với nhé. Mong được giúp đỡ.',
        'Từ mới: **やっと** = cuối cùng thì cũng (sau khi chờ lâu).',
      ],
    },
    {
      t: 'mcq',
      id: 'b18-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Lan sang Nhật khi nào?', options: ['Tháng trước', 'Hai năm trước', 'Năm ngoái', 'Hai tháng trước'], correct: 1, why: '{二年|にねん}まえにベトナムから{来|き}ました.' },
        { q: 'Lan thích chụp ảnh gì nhất?', options: ['Trăng sao', 'Đồ ăn', 'Chim', 'Con người'], correct: 2, why: 'とくに、とりのしゃしんをとることがすきです.' },
        { q: 'Sáng thứ Bảy Lan làm gì **trước**?', options: ['Ăn sáng', 'Ra ao chụp ảnh', 'Đi làm thêm', 'Học tiếng Nhật'], correct: 1, why: 'あさごはんを{食|た}べるまえに…いけへ{行|い}きます: ra ao trước, ăn sáng sau.' },
        { q: 'Trước khi sang Nhật Lan chụp ảnh bằng gì?', options: ['Máy ảnh của bố', 'Máy ảnh mượn', 'Không chụp ảnh', 'Điện thoại'], correct: 3, why: 'スマホでとっていました.' },
        { q: 'Lan chưa làm được gì?', options: ['Chụp ảnh ban đêm', 'Chụp ảnh chim', 'Dùng máy ảnh', 'Nói tiếng Anh'], correct: 0, why: 'まだよるのしゃしんをとることができません.' },
      ],
    },
  ],
};

export const BAI_18: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
