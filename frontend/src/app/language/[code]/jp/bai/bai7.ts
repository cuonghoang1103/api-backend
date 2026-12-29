/**
 * KHOÁ JP · Bài 7 — Cho & nhận: あげます・もらいます・くれます, người + に, もう～ました／まだです
 * (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 6 (N を V ます): thêm người nhận / người cho đánh dấu bằng に, và chọn
 * động từ cho–nhận theo GÓC NHÌN của người nói.
 *
 * Chữ viết: chữ Hán N5 có furigana ({父|ちち}, {母|はは}, {花|はな}, {会|あ}います);
 * từ có chữ ngoài N5 viết kana (あに, あね, てがみ, もらいます).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng へ/に (đi tới một nơi).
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
      // "N へ 行きます" ≈ "N に 行きます" — chấp nhận cả hai.
      out.add(b.replace(/へ(行|い|来|き|かえ)/g, 'に$1'));
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b7-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: だれに もらいましたか・もう 出しましたか',
  goal: 'Nói ai cho ai cái gì, mình nhận quà từ ai; hỏi và trả lời việc đã xong hay chưa; bàn chuyện quà cho mẹ.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 7 — hôm nay học gì',
      items: [
        '**N1 に N2 を あげます** = (tôi) cho, tặng N1 món N2: {母|はは}**に**{花|はな}**を**あげます.',
        '**N1 に／から N2 を もらいます** = nhận N2 từ N1: {友|とも}だち**に**カード**を**もらいました.',
        '**N が／は N2 を くれます** = ai đó cho **tôi** (hoặc người nhà tôi): たなかさん**が**{花|はな}を**くれました**.',
        '**もう V ました** = đã … rồi. Chưa thì đáp **いいえ、まだです**.',
        'Ba động từ cho – nhận khác nhau ở **góc nhìn**: quà đi **ra khỏi** mình là あげます, quà đi **về phía** mình là もらいます hoặc くれます.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 7 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Hôm sau sinh nhật Lan', 'Khen món đồ, hỏi ai tặng, kể mình nhận gì từ ai.', 'だれにもらいましたか, ～に～をもらいました, ～が／も～をくれました'],
        ['2. Cô giáo hỏi bài tập', 'Trả lời đã nộp hay chưa, nói bao giờ làm.', 'もう～ましたか, いいえ、まだです, これから～ます'],
        ['3. Sắp tới Ngày của Mẹ', 'Bàn tặng gì, gửi gì, gọi điện cho ai.', '～に～をあげます, ～におくります, ～に{電話|でんわ}をかけます'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: khi nghe mỗi câu cho – nhận, hãy **vẽ một mũi tên** từ người cho tới người nhận rồi hỏi: "tôi đứng ở đầu nào?". Làm vài lần là chọn đúng động từ mà không phải dịch qua tiếng Việt. Tiếng Việt dùng một chữ "cho" cho cả hai chiều (tôi cho bạn, bạn cho tôi), còn tiếng Nhật tách làm hai.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Hôm sau sinh nhật Lan: だれにもらいましたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan cầm một bó hoa vào phòng khách của ký túc xá. Kim thấy hoa đẹp nên hỏi. Hoá ra hôm qua là sinh nhật Lan, Kim liền lấy ngay một hộp sô-cô-la ra tặng.',
    },
    {
      t: 'dialogue',
      title: 'Ở ký túc xá',
      lines: [
        { who: 'キム', role: 'c', text: 'ランさん、その{花|はな}、すてきですね。だれにもらいましたか。', ro: 'Ran-san, sono hana, suteki desu ne. Dare ni moraimashita ka.', vi: 'Lan ơi, hoa đó đẹp quá. Ai tặng bạn vậy?' },
        { who: 'ラン', role: 'a', text: 'たなかさんにもらいました。きのうはわたしのたんじょうびでした。', ro: 'Tanaka-san ni moraimashita. Kinō wa watashi no tanjōbi deshita.', vi: 'Anh Tanaka tặng mình. Hôm qua là sinh nhật mình.' },
        { who: 'キム', role: 'c', text: 'えっ、そうですか。おめでとうございます！', ro: 'E, sō desu ka. Omedetō gozaimasu!', vi: 'Ơ, vậy à. Chúc mừng bạn nhé!' },
        { who: 'ラン', role: 'a', text: 'ありがとうございます。{母|はは}もセーターをくれました。', ro: 'Arigatō gozaimasu. Haha mo sētā o kuremashita.', vi: 'Cảm ơn bạn. Mẹ mình cũng tặng mình áo len.' },
        { who: 'キム', role: 'c', text: 'いいですね。お{父|とう}さんは？', ro: 'Ii desu ne. Otōsan wa?', vi: 'Thích nhỉ. Còn bố bạn?' },
        { who: 'ラン', role: 'a', text: '{父|ちち}はこのとけいをくれました。', ro: 'Chichi wa kono tokei o kuremashita.', vi: 'Bố mình tặng mình cái đồng hồ này.' },
        { who: 'キム', role: 'c', text: 'じゃ、わたしも……。はい、どうぞ。チョコレートです。', ro: 'Ja, watashi mo…… Hai, dōzo. Chokorēto desu.', vi: 'Vậy mình cũng… Đây, tặng bạn. Sô-cô-la đấy.' },
        { who: 'ラン', role: 'a', text: 'わあ、ありがとうございます！', ro: 'Wā, arigatō gozaimasu!', vi: 'Ôi, cảm ơn bạn!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**だれにもらいましたか** = nhận **từ ai**? Người cho đi với **に** (hoặc から). Tiếng Việt hay hỏi "**ai tặng** vậy?", tiếng Nhật rất hay hỏi "**nhận từ ai**?".',
        '**{母|はは}も〜をくれました**: mẹ cho **tôi**. Không cần nói わたしに, vì **くれます** đã bao hàm "cho phía tôi".',
        '**{母|はは}・{父|ちち}** = mẹ tôi, bố tôi. Hỏi về bố mẹ của người khác thì đổi thành **お{母|かあ}さん・お{父|とう}さん**.',
        '**すてきですね** = đẹp quá, tuyệt quá. Lời khen an toàn cho quần áo, đồ dùng, ý tưởng.',
        'Lúc đưa quà, Kim nói **はい、どうぞ**, không nói ~~あげます~~. Nói thẳng "tôi cho bạn" nghe hơi ban ơn.',
        '**わあ** = ôi, chà. Tiếng reo khi vui hay ngạc nhiên.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'だれにもらいましたか。', ro: 'Dare ni moraimashita ka.', vi: 'Ai tặng bạn vậy? (Bạn nhận từ ai?)' },
        { en: 'たなかさんにもらいました。', ro: 'Tanaka-san ni moraimashita.', vi: 'Tôi nhận từ anh Tanaka.' },
        { en: '{母|はは}もセーターをくれました。', ro: 'Haha mo sētā o kuremashita.', vi: 'Mẹ tôi cũng tặng tôi áo len.' },
        { en: '{父|ちち}はこのとけいをくれました。', ro: 'Chichi wa kono tokei o kuremashita.', vi: 'Bố tôi tặng tôi cái đồng hồ này.' },
        { en: 'おめでとうございます。', ro: 'Omedetō gozaimasu.', vi: 'Chúc mừng bạn!' },
        { en: 'はい、どうぞ。チョコレートです。', ro: 'Hai, dōzo. Chokorēto desu.', vi: 'Đây, mời bạn. Sô-cô-la đấy.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Cô giáo hỏi bài tập: もう{出|だ}しましたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Cô Yamada kiểm tra xem ai đã nộp bài. Lan nộp từ hôm qua. Mike thì chưa viết chữ nào. Bài nộp ở văn phòng, mà văn phòng đóng cửa lúc 5 giờ.',
    },
    {
      t: 'dialogue',
      title: 'Cuối giờ học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'マイクさん、もうしゅくだいを{出|だ}しましたか。', ro: 'Maiku-san, mō shukudai o dashimashita ka.', vi: 'Mike, em nộp bài tập chưa?' },
        { who: 'マイク', role: 'b', text: 'いいえ、まだです。すみません。', ro: 'Iie, mada desu. Sumimasen.', vi: 'Dạ chưa ạ. Em xin lỗi cô.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさんは？', ro: 'Ran-san wa?', vi: 'Còn Lan?' },
        { who: 'ラン', role: 'a', text: 'はい、もう{出|だ}しました。きのう{出|だ}しました。', ro: 'Hai, mō dashimashita. Kinō dashimashita.', vi: 'Dạ em nộp rồi ạ. Em nộp hôm qua.' },
        { who: 'やまだ先生', role: 'c', text: 'マイクさん、いつ{出|だ}しますか。', ro: 'Maiku-san, itsu dashimasu ka.', vi: 'Mike, bao giờ em nộp?' },
        { who: 'マイク', role: 'b', text: 'これから{書|か}きます。{午後|ごご}、じむしょに{出|だ}します。', ro: 'Korekara kakimasu. Gogo, jimusho ni dashimasu.', vi: 'Bây giờ em viết ạ. Chiều em nộp ở văn phòng.' },
        { who: 'やまだ先生', role: 'c', text: 'じむしょは{5時|ごじ}までですよ。', ro: 'Jimusho wa goji made desu yo.', vi: 'Văn phòng chỉ mở tới 5 giờ thôi đấy.' },
        { who: 'マイク', role: 'b', text: 'はい、わかりました。', ro: 'Hai, wakarimashita.', vi: 'Vâng, em hiểu rồi ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**もう〜ましたか** = đã … chưa? **もう** đứng trước, động từ ở thể **ました**.',
        'Rồi → **はい、もう{出|だ}しました**. Chưa → **いいえ、まだです**. ~~いいえ、まだ{出|だ}しませんでした~~ là lỗi rất hay gặp.',
        '**これから** = từ giờ, ngay bây giờ sẽ. Đi với **〜ます**, vì việc chưa làm.',
        '**じむしょに{出|だ}します** = nộp **vào** văn phòng. に chỉ nơi, người mà món đồ được đưa tới.',
        '**わかりました** = em hiểu rồi, vâng ạ. Dùng khi nhận lời dặn. Đây là câu trả lời lịch sự với cô giáo, cấp trên.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'もうしゅくだいを{出|だ}しましたか。', ro: 'Mō shukudai o dashimashita ka.', vi: 'Bạn nộp bài tập chưa?' },
        { en: 'はい、もう{出|だ}しました。', ro: 'Hai, mō dashimashita.', vi: 'Rồi, tôi nộp rồi.' },
        { en: 'いいえ、まだです。', ro: 'Iie, mada desu.', vi: 'Chưa, tôi chưa.' },
        { en: 'これから{書|か}きます。', ro: 'Korekara kakimasu.', vi: 'Bây giờ tôi viết.' },
        { en: 'いつ{出|だ}しますか。', ro: 'Itsu dashimasu ka.', vi: 'Bao giờ bạn nộp?' },
        { en: 'わかりました。', ro: 'Wakarimashita.', vi: 'Tôi hiểu rồi.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Sắp tới Ngày của Mẹ: お{母|かあ}さんに{何|なに}をあげますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Ở Nhật, Ngày của Mẹ là Chủ nhật thứ hai của tháng 5. Tanaka hỏi Lan định tặng mẹ gì. Mẹ Lan ở Việt Nam nên Lan gửi thiệp và gọi điện. Cả hai đều chưa mua gì.',
    },
    {
      t: 'dialogue',
      title: 'Trước nhà ăn',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさん、{来週|らいしゅう}のにちようびは{母|はは}の{日|ひ}ですね。お{母|かあ}さんに{何|なに}をあげますか。', ro: 'Ran-san, raishū no nichiyōbi wa haha no hi desu ne. Okāsan ni nani o agemasu ka.', vi: 'Lan ơi, Chủ nhật tuần sau là Ngày của Mẹ nhỉ. Bạn tặng mẹ gì?' },
        { who: 'ラン', role: 'a', text: 'カードをおくります。それから、{電話|でんわ}をかけます。たなかさんは？', ro: 'Kādo o okurimasu. Sorekara, denwa o kakemasu. Tanaka-san wa?', vi: 'Mình gửi thiệp. Sau đó mình gọi điện. Còn anh Tanaka?' },
        { who: 'たなか', role: 'b', text: 'ぼくは{花|はな}をあげます。', ro: 'Boku wa hana o agemasu.', vi: 'Mình tặng hoa.' },
        { who: 'ラン', role: 'a', text: 'いいですね。もう{買|か}いましたか。', ro: 'Ii desu ne. Mō kaimashita ka.', vi: 'Hay đấy. Anh mua chưa?' },
        { who: 'たなか', role: 'b', text: 'いいえ、まだです。こんばんデパートで{買|か}います。', ro: 'Iie, mada desu. Konban depāto de kaimasu.', vi: 'Chưa. Tối nay mình mua ở trung tâm thương mại.' },
        { who: 'ラン', role: 'a', text: 'わたしもまだです。いっしょに{行|い}きませんか。', ro: 'Watashi mo mada desu. Isshoni ikimasen ka.', vi: 'Mình cũng chưa. Đi cùng nhau không?' },
        { who: 'たなか', role: 'b', text: 'ええ、{行|い}きましょう。', ro: 'Ē, ikimashō.', vi: 'Ừ, đi thôi.' },
        { who: 'ラン', role: 'a', text: 'じゃ、{6時|ろくじ}にえきで。', ro: 'Ja, rokuji ni eki de.', vi: 'Vậy 6 giờ ở ga nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**お{母|かあ}さんに{何|なに}をあげますか**: Tanaka hỏi về mẹ của **Lan** nên dùng お{母|かあ}さん. Lan nói về mẹ mình thì dùng {母|はは}.',
        '**おくります** (gửi) và **{電話|でんわ}をかけます** (gọi điện) cũng lấy **người + に**: {母|はは}**に**カードをおくります, {母|はは}**に**{電話|でんわ}をかけます.',
        '**あげます** ở đây là chuyện sắp làm (tương lai). Đuôi ます dùng cho cả thói quen lẫn việc sắp tới, như đã học ở Bài 5.',
        '**わたしもまだです** = tôi cũng chưa. まだです đi với も rất tự nhiên.',
        '**{6時|ろくじ}にえきで** — bỏ động từ {会|あ}いましょう, giống cuối Tình huống 1 của Bài 6.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'お{母|かあ}さんに{何|なに}をあげますか。', ro: 'Okāsan ni nani o agemasu ka.', vi: 'Bạn tặng mẹ gì?' },
        { en: '{母|はは}にカードをおくります。', ro: 'Haha ni kādo o okurimasu.', vi: 'Tôi gửi thiệp cho mẹ.' },
        { en: '{母|はは}に{電話|でんわ}をかけます。', ro: 'Haha ni denwa o kakemasu.', vi: 'Tôi gọi điện cho mẹ.' },
        { en: 'ぼくは{花|はな}をあげます。', ro: 'Boku wa hana o agemasu.', vi: 'Tôi tặng hoa.' },
        { en: 'もう{買|か}いましたか。', ro: 'Mō kaimashita ka.', vi: 'Bạn mua chưa?' },
        { en: 'わたしもまだです。', ro: 'Watashi mo mada desu.', vi: 'Tôi cũng chưa.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Dịch từng chữ "bạn cho tôi" thành ~~{友|とも}だちはわたしにあげました~~ → **{友|とも}だちはわたしにくれました** hoặc **わたしは{友|とも}だちにもらいました**.',
        'Nói về mẹ mình với người ngoài bằng ~~わたしのお{母|かあ}さん~~ → **{母|はは}**.',
        'Trả lời もう〜ましたか bằng ~~いいえ、まだ{食|た}べました~~ → **いいえ、まだです**.',
        'Đọc もらいました thiếu âm thành ~~moraimashta~~: đủ 6 nhịp **mo-ra-i-ma-shi-ta**, chỉ riêng âm i trong shi là nói nhẹ.',
        'Gọi điện mà dùng を cho người: ~~{母|はは}を{電話|でんわ}をかけます~~ → **{母|はは}に{電話|でんわ}をかけます**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b7-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: cho – nhận, gia đình, quà tặng, もう・まだ',
  goal: 'Nhớ 45 từ: ba động từ cho – nhận, các động từ đi với "người + に", hai bộ từ gia đình, quà tặng và ngày lễ, もう・まだ・これから.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '7 nhóm: **cho – nhận**, **động từ đi với người + に**, **gia đình**, **người**, **quà và đồ gửi**, **dịp lễ**, **phó từ và câu nói**.',
        'Từ gia đình có **hai bộ**: nói về nhà **mình** thì dùng bộ ngắn ({父|ちち}, {母|はは}, あに…), nói về nhà **người khác** thì dùng bộ có さん (お{父|とう}さん, お{母|かあ}さん, おにいさん…).',
        'Bốn động từ thành hai cặp ngược chiều: **かします** (cho mượn) ↔ **かります** (mượn), **おしえます** (dạy) ↔ **ならいます** (học từ ai).',
        'Học động từ kèm **mũi tên**: đồ vật, lời nói, kiến thức đi từ ai tới ai.',
      ],
    },
    { t: 'h', text: '1. Cho và nhận' },
    {
      t: 'vocab',
      items: [
        { w: 'あげます', pos: 'động từ nhóm II', ipa: 'agemasu', vi: 'cho, tặng (quà đi ra khỏi mình)', ex: '{友|とも}だちに{本|ほん}をあげます。', exRo: 'Tomodachi ni hon o agemasu.', exVi: 'Tôi tặng bạn quyển sách.', more: '⚠️ Người nhận **không thể là わたし**. "Cho tôi" phải dùng くれます.' },
        { w: 'もらいます', pos: 'động từ nhóm I', ipa: 'moraimasu', vi: 'nhận, được cho', ex: '{友|とも}だちにカードをもらいました。', exRo: 'Tomodachi ni kādo o moraimashita.', exVi: 'Tôi nhận được tấm thiệp từ bạn.', more: 'Người cho đi với **に** hoặc **から**. Chủ ngữ là người **nhận**.' },
        { w: 'くれます', pos: 'động từ nhóm II', ipa: 'kuremasu', vi: 'cho (tôi, người nhà tôi)', ex: '{友|とも}だちはカードをくれました。', exRo: 'Tomodachi wa kādo o kuremashita.', exVi: 'Bạn tôi tặng tôi tấm thiệp.', more: 'Chủ ngữ là người **cho**. Thường bỏ わたしに vì ai cũng hiểu.' },
      ],
    },
    { t: 'h', text: '2. Động từ đi với "người + に"' },
    {
      t: 'vocab',
      items: [
        { w: 'かします', pos: 'động từ nhóm I', ipa: 'kashimasu', vi: 'cho mượn', ex: '{友|とも}だちにじしょをかしました。', exRo: 'Tomodachi ni jisho o kashimashita.', exVi: 'Tôi cho bạn mượn từ điển.', more: 'Đồ đi từ **mình** sang người khác.' },
        { w: 'かります', pos: 'động từ nhóm II', ipa: 'karimasu', vi: 'mượn, vay, thuê', ex: '{友|とも}だちにじしょをかりました。', exRo: 'Tomodachi ni jisho o karimashita.', exVi: 'Tôi mượn từ điển của bạn.', more: 'Đồ đi từ người khác về **mình**. Người cho mượn đi với に hoặc から. ⚠️ Thuộc nhóm II dù trước ます là âm り.' },
        { w: 'おしえます', pos: 'động từ nhóm II', ipa: 'oshiemasu', vi: 'dạy; chỉ cho biết', ex: 'やまだ{先生|せんせい}は{日本語|にほんご}をおしえます。', exRo: 'Yamada-sensei wa Nihongo o oshiemasu.', exVi: 'Cô Yamada dạy tiếng Nhật.', more: 'Cũng dùng khi chỉ đường, cho số điện thoại.' },
        { w: 'ならいます', pos: 'động từ nhóm I', ipa: 'naraimasu', vi: 'học (từ ai đó)', ex: 'やまだ{先生|せんせい}に{日本語|にほんご}をならいます。', exRo: 'Yamada-sensei ni Nihongo o naraimasu.', exVi: 'Tôi học tiếng Nhật với cô Yamada.', more: 'Khác **べんきょうします** (học bài nói chung): ならいます có người dạy.' },
        { w: 'おくります', pos: 'động từ nhóm I', ipa: 'okurimasu', vi: 'gửi', ex: '{母|はは}ににもつをおくります。', exRo: 'Haha ni nimotsu o okurimasu.', exVi: 'Tôi gửi đồ cho mẹ.', more: 'Gửi hàng, gửi thư, gửi tin nhắn, gửi ảnh đều được.' },
        { w: 'かけます', pos: 'động từ nhóm II', ipa: 'kakemasu', vi: 'gọi (điện thoại)', ex: '{母|はは}に{電話|でんわ}をかけます。', exRo: 'Haha ni denwa o kakemasu.', exVi: 'Tôi gọi điện cho mẹ.', more: 'Học cả cụm **{電話|でんわ}を かけます**. Cũng nói ngắn {電話|でんわ}します. かけます còn nhiều nghĩa khác, gặp sau.' },
        { w: '{話|はな}します', pos: 'động từ nhóm I', ipa: 'hanashimasu', vi: 'nói, nói chuyện', ex: '{先生|せんせい}に{日本語|にほんご}で{話|はな}します。', exRo: 'Sensei ni Nihongo de hanashimasu.', exVi: 'Tôi nói với thầy cô bằng tiếng Nhật.', more: '話 Hán Việt **THOẠI** (như "đối thoại"). {友|とも}だち**と** {話|はな}します = nói chuyện qua lại **với** bạn.' },
        { w: '{出|だ}します', pos: 'động từ nhóm I', ipa: 'dashimasu', vi: 'nộp; gửi (thư); lấy ra', ex: 'じむしょにしゅくだいを{出|だ}しました。', exRo: 'Jimusho ni shukudai o dashimashita.', exVi: 'Tôi đã nộp bài tập ở văn phòng.', more: '出 Hán Việt **XUẤT**, cùng chữ với {出口|でぐち} (Bài 3).' },
      ],
    },
    { t: 'h', text: '3. Gia đình — nhà mình và nhà người khác' },
    {
      t: 'table',
      caption: 'Hai bộ từ, chọn theo "nhà ai"',
      head: ['Nghĩa', 'Nhà mình (nói với người ngoài)', 'Nhà người khác'],
      rows: [
        ['bố', '{父|ちち} (ちち)', 'お{父|とう}さん (おとうさん)'],
        ['mẹ', '{母|はは} (はは)', 'お{母|かあ}さん (おかあさん)'],
        ['anh trai', 'あに', 'おにいさん'],
        ['chị gái', 'あね', 'おねえさん'],
        ['em trai', 'おとうと', 'おとうとさん'],
        ['em gái', 'いもうと', 'いもうとさん'],
      ],
    },
    {
      t: 'vocab',
      items: [
        { w: '{父|ちち}', pos: 'danh từ', ipa: 'chichi', vi: 'bố (tôi)', ex: '{父|ちち}はかいしゃいんです。', exRo: 'Chichi wa kaishain desu.', exVi: 'Bố tôi là nhân viên công ty.', more: '{父|ちち} Hán Việt **PHỤ**. Ở nhà, khi **gọi** bố thì vẫn gọi お{父|とう}さん.' },
        { w: 'お{父|とう}さん', pos: 'danh từ', ipa: 'otōsan', vi: 'bố (của người khác); bố ơi', ex: 'ランさんのお{父|とう}さんは{先生|せんせい}です。', exRo: 'Ran-san no otōsan wa sensei desu.', exVi: 'Bố của Lan là giáo viên.', more: 'Đọc **おとうさん**: chữ {父|ちち} ở đây đọc とう, không đọc ちち.' },
        { w: 'お{母|かあ}さん', pos: 'danh từ', ipa: 'okāsan', vi: 'mẹ (của người khác); mẹ ơi', ex: 'お{母|かあ}さんに{何|なに}をあげますか。', exRo: 'Okāsan ni nani o agemasu ka.', exVi: 'Bạn tặng mẹ gì?', more: 'Đọc **おかあさん**, âm か kéo dài.' },
        { w: 'あに', pos: 'danh từ', ipa: 'ani', vi: 'anh trai (tôi)', ex: 'あににかばんをもらいました。', exRo: 'Ani ni kaban o moraimashita.', exVi: 'Tôi được anh trai cho cái cặp.', more: 'Chữ Hán 兄 (HUYNH).' },
        { w: 'あね', pos: 'danh từ', ipa: 'ane', vi: 'chị gái (tôi)', ex: 'あねはえいごの{先生|せんせい}です。', exRo: 'Ane wa eigo no sensei desu.', exVi: 'Chị tôi là giáo viên tiếng Anh.', more: 'Chữ Hán 姉 (TỶ). あに ↔ あね chỉ khác một âm, nghe cho kỹ.' },
        { w: 'おとうと', pos: 'danh từ', ipa: 'otōto', vi: 'em trai (tôi)', ex: 'おとうとにじてんしゃをかしました。', exRo: 'Otōto ni jitensha o kashimashita.', exVi: 'Tôi cho em trai mượn xe đạp.', more: 'Chữ Hán 弟 (ĐỆ). Đừng lẫn với お{父|とう}さん (おとうさん).' },
        { w: 'いもうと', pos: 'danh từ', ipa: 'imōto', vi: 'em gái (tôi)', ex: 'いもうとは{大学生|だいがくせい}です。', exRo: 'Imōto wa daigakusei desu.', exVi: 'Em gái tôi là sinh viên.', more: 'Chữ Hán 妹 (MUỘI).' },
        { w: 'おにいさん', pos: 'danh từ', ipa: 'oniisan', vi: 'anh trai (của người khác); anh ơi', ex: 'キムさんのおにいさんはいしゃです。', exRo: 'Kimu-san no oniisan wa isha desu.', exVi: 'Anh trai của Kim là bác sĩ.', more: 'Trong nhà, em gọi anh ruột mình cũng là おにいさん.' },
        { w: 'おねえさん', pos: 'danh từ', ipa: 'onēsan', vi: 'chị gái (của người khác); chị ơi', ex: 'おねえさんはなんさいですか。', exRo: 'Onēsan wa nansai desu ka.', exVi: 'Chị của bạn bao nhiêu tuổi?', more: 'Đọc kéo dài: o-**nē**-san.' },
        { w: '{子|こ}ども', pos: 'danh từ', ipa: 'kodomo', vi: 'trẻ con; con cái', ex: '{子|こ}どもにおかしをあげました。', exRo: 'Kodomo ni okashi o agemashita.', exVi: 'Tôi cho đứa bé bánh kẹo.', more: 'Con của người khác thì nói lịch sự **お子さん** (おこさん).' },
      ],
    },
    { t: 'h', text: '4. Người' },
    {
      t: 'vocab',
      items: [
        { w: '{男|おとこ}の{人|ひと}', pos: 'cụm danh từ', ipa: 'otoko no hito', vi: 'người đàn ông', ex: 'あの{男|おとこ}の{人|ひと}はだれですか。', exRo: 'Ano otoko no hito wa dare desu ka.', exVi: 'Người đàn ông kia là ai?', more: 'Nói mỗi {男|おとこ} để chỉ một người thì nghe thô. Nhớ thêm の{人|ひと}.' },
        { w: '{女|おんな}の{人|ひと}', pos: 'cụm danh từ', ipa: 'onna no hito', vi: 'người phụ nữ', ex: '{女|おんな}の{人|ひと}にかさをかしました。', exRo: 'Onna no hito ni kasa o kashimashita.', exVi: 'Tôi cho một người phụ nữ mượn ô.', more: '{男|おとこ}の{子|こ} = bé trai, {女|おんな}の{子|こ} = bé gái.' },
      ],
    },
    { t: 'h', text: '5. Quà và đồ gửi' },
    {
      t: 'vocab',
      items: [
        { w: 'プレゼント', pos: 'danh từ', ipa: 'purezento', vi: 'quà tặng', ex: 'たんじょうびのプレゼントをもらいました。', exRo: 'Tanjōbi no purezento o moraimashita.', exVi: 'Tôi nhận được quà sinh nhật.', more: 'Từ tiếng Anh *present*. Quà mang về sau chuyến đi thì gọi là おみやげ (Bài 2).' },
        { w: '{花|はな}', pos: 'danh từ', ipa: 'hana', vi: 'hoa', ex: '{母|はは}に{花|はな}をあげます。', exRo: 'Haha ni hana o agemasu.', exVi: 'Tôi tặng mẹ hoa.', more: '{花|はな} Hán Việt **HOA**. ⚠️ はな còn là "cái mũi", viết khác chữ.' },
        { w: 'カード', pos: 'danh từ', ipa: 'kādo', vi: 'thiệp; thẻ', ex: 'カードを{書|か}きました。', exRo: 'Kādo o kakimashita.', exVi: 'Tôi đã viết thiệp.', more: 'Cũng là các loại thẻ: thẻ ngân hàng, thẻ thư viện.' },
        { w: 'ケーキ', pos: 'danh từ', ipa: 'kēki', vi: 'bánh ngọt, bánh kem', ex: 'みんなでケーキを{食|た}べました。', exRo: 'Minnade kēki o tabemashita.', exVi: 'Mọi người cùng ăn bánh kem.', more: 'Từ tiếng Anh *cake*.' },
        { w: 'シャツ', pos: 'danh từ', ipa: 'shatsu', vi: 'áo sơ mi', ex: '{父|ちち}にシャツをあげました。', exRo: 'Chichi ni shatsu o agemashita.', exVi: 'Tôi tặng bố áo sơ mi.', more: 'Từ tiếng Anh *shirt*. Tシャツ = áo phông.' },
        { w: 'セーター', pos: 'danh từ', ipa: 'sētā', vi: 'áo len', ex: '{母|はは}にセーターをもらいました。', exRo: 'Haha ni sētā o moraimashita.', exVi: 'Tôi được mẹ cho áo len.', more: 'Từ tiếng Anh *sweater*.' },
        { w: 'お{金|かね}', pos: 'danh từ', ipa: 'okane', vi: 'tiền', ex: 'いもうとにお{金|かね}をおくりました。', exRo: 'Imōto ni okane o okurimashita.', exVi: 'Tôi đã gửi tiền cho em gái.', more: '金 Hán Việt **KIM**, cùng chữ với {金|きん}よう{日|び} (thứ Sáu).' },
        { w: 'きっぷ', pos: 'danh từ', ipa: 'kippu', vi: 'vé (tàu, xe)', ex: 'しんかんせんのきっぷを{買|か}いました。', exRo: 'Shinkansen no kippu o kaimashita.', exVi: 'Tôi đã mua vé tàu shinkansen.', more: 'Có nhịp lặng っ: ki-(lặng)-pu.' },
        { w: 'にもつ', pos: 'danh từ', ipa: 'nimotsu', vi: 'hành lý; đồ gửi, bưu kiện', ex: 'けさ、{母|はは}ににもつをおくりました。', exRo: 'Kesa, haha ni nimotsu o okurimashita.', exVi: 'Sáng nay tôi đã gửi đồ cho mẹ.', more: 'Chữ Hán 荷物 (HÀ VẬT).' },
        { w: 'メール', pos: 'danh từ', ipa: 'mēru', vi: 'thư điện tử, tin nhắn', ex: '{先生|せんせい}にメールをおくりました。', exRo: 'Sensei ni mēru o okurimashita.', exVi: 'Tôi đã gửi email cho thầy cô.', more: 'Từ tiếng Anh *mail*. Thư giấy thì gọi là てがみ.' },
      ],
    },
    { t: 'h', text: '6. Dịp lễ' },
    {
      t: 'vocab',
      items: [
        { w: 'クリスマス', pos: 'danh từ', ipa: 'kurisumasu', vi: 'lễ Giáng sinh', ex: 'クリスマスにケーキを{食|た}べます。', exRo: 'Kurisumasu ni kēki o tabemasu.', exVi: 'Giáng sinh tôi ăn bánh kem.', more: 'Ở Nhật, ăn bánh kem vào Giáng sinh là thói quen phổ biến.' },
        { w: '{母|はは}の{日|ひ}', pos: 'cụm danh từ', ipa: 'haha no hi', vi: 'Ngày của Mẹ', ex: '{母|はは}の{日|ひ}に{花|はな}をあげました。', exRo: 'Haha no hi ni hana o agemashita.', exVi: 'Ngày của Mẹ tôi đã tặng hoa.', more: 'Chủ nhật thứ hai của tháng 5. Ngày của Bố là {父|ちち}の日 (ちちの日), tháng 6.' },
        { w: 'パーティー', pos: 'danh từ', ipa: 'pātī', vi: 'bữa tiệc', ex: 'どようびにパーティーをします。', exRo: 'Doyōbi ni pātī o shimasu.', exVi: 'Thứ Bảy tôi tổ chức tiệc.', more: 'Từ tiếng Anh *party*. Có hai âm kéo dài: pā-tī.' },
      ],
    },
    { t: 'h', text: '7. もう, まだ và câu nói hay dùng' },
    {
      t: 'vocab',
      items: [
        { w: 'もう', pos: 'phó từ', ipa: 'mō', vi: 'đã … rồi', ex: 'もうひるごはんを{食|た}べました。', exRo: 'Mō hirugohan o tabemashita.', exVi: 'Tôi ăn trưa rồi.', more: 'もう + 〜ました = đã xong. ⚠️ もう + 〜ません lại là "không … **nữa**".' },
        { w: 'まだ', pos: 'phó từ', ipa: 'mada', vi: 'chưa; vẫn còn', ex: 'しゅくだいはまだです。', exRo: 'Shukudai wa mada desu.', exVi: 'Bài tập thì tôi chưa làm.', more: 'Trả lời ngắn: **まだです**.' },
        { w: 'これから', pos: 'phó từ', ipa: 'korekara', vi: 'từ giờ, bây giờ sẽ', ex: 'これから{会社|かいしゃ}へ{行|い}きます。', exRo: 'Korekara kaisha e ikimasu.', exVi: 'Bây giờ tôi đi tới công ty.', more: 'Đi với việc **chưa làm**, đuôi 〜ます.' },
        { w: 'また', pos: 'phó từ', ipa: 'mata', vi: 'lại, lần nữa', ex: 'またあした{会|あ}いましょう。', exRo: 'Mata ashita aimashō.', exVi: 'Mai lại gặp nhau nhé.', more: '⚠️ また (lại) khác まだ (chưa): một âm た, một âm だ.' },
        { w: 'おめでとうございます', pos: 'câu nói', ipa: 'omedetō gozaimasu', vi: 'chúc mừng', ex: 'たんじょうび、おめでとうございます。', exRo: 'Tanjōbi, omedetō gozaimasu.', exVi: 'Chúc mừng sinh nhật!', more: 'Dùng cho sinh nhật, đỗ đạt, năm mới. Với bạn thân nói おめでとう.' },
        { w: 'すてきですね', pos: 'câu nói', ipa: 'suteki desu ne', vi: 'đẹp quá, tuyệt quá', ex: 'そのシャツ、すてきですね。', exRo: 'Sono shatsu, suteki desu ne.', exVi: 'Áo sơ mi đó đẹp quá.', more: 'Khen được cả đồ vật, ý tưởng lẫn con người.' },
        { w: 'だいじょうぶです', pos: 'câu nói', ipa: 'daijōbu desu', vi: 'không sao; ổn', ex: 'わたしはだいじょうぶです。', exRo: 'Watashi wa daijōbu desu.', exVi: 'Tôi không sao.', more: '⚠️ Khi được mời, câu này thường nghĩa là "**thôi, tôi không cần**", không phải "OK, tôi lấy".' },
        { w: 'わかりました', pos: 'câu nói', ipa: 'wakarimashita', vi: 'tôi hiểu rồi, vâng ạ', ex: 'はい、わかりました。', exRo: 'Hai, wakarimashita.', exVi: 'Vâng, tôi hiểu rồi.', more: 'Nhận lời dặn của thầy cô, cấp trên. Đừng dùng はい、はい hai lần, nghe như khó chịu.' },
        { w: 'たいへんですね', pos: 'câu nói', ipa: 'taihen desu ne', vi: 'vất vả quá nhỉ', ex: 'どようびもアルバイトですか。たいへんですね。', exRo: 'Doyōbi mo arubaito desu ka. Taihen desu ne.', exVi: 'Thứ Bảy cũng đi làm thêm à? Vất vả quá nhỉ.', more: 'Lời đồng cảm khi nghe người khác kể chuyện bận, khó.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**かします** (cho mượn) ↔ **かります** (mượn): khác nhau ở **し** và **り**. Mẹo: か**り**ます là đi mượn rồi phải t**r**ả.',
        '**あに** (anh) ↔ **あね** (chị).',
        '**また** (lại) ↔ **まだ** (chưa) ↔ **もう** (rồi).',
        '**おとうと** (em trai) ↔ **おとうさん** (bố): âm đầu giống nhau, nghe kỹ đoạn cuối.',
        '**あげます** ↔ **くれます**: tiếng Việt đều là "cho". Hỏi "ai nhận?": người khác → あげます, tôi → くれます.',
      ],
    },
    {
      t: 'mcq',
      id: 'b7-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: '**かります** là gì?', options: ['cho mượn', 'mượn', 'dạy', 'gửi'], correct: 1, why: 'かります = mượn (đồ về phía mình). Cho mượn = かします, dạy = おしえます, gửi = おくります.' },
        { q: 'Nói với cô giáo về **mẹ mình**, bạn dùng từ:', options: ['お{母|かあ}さん', 'おねえさん', '{母|はは}', '{女|おんな}の{人|ひと}'], correct: 2, why: 'Người nhà mình → {母|はは}. お{母|かあ}さん dùng cho mẹ người khác hoặc khi gọi mẹ; おねえさん là chị, {女|おんな}の{人|ひと} là người phụ nữ.' },
        { q: '"**Gọi điện** cho bạn" là:', options: ['{友|とも}だちに{電話|でんわ}をかけます', '{友|とも}だちを{電話|でんわ}をかけます', '{友|とも}だちに{電話|でんわ}をおくります', '{友|とも}だちに{電話|でんわ}を{出|だ}します'], correct: 0, why: 'Người nhận cuộc gọi + に, và điện thoại đi với かけます. おくります là gửi, {出|だ}します là nộp hoặc lấy ra.' },
        { q: '**まだです** nghĩa là:', options: ['chưa', 'rồi', 'lại nữa', 'không cần'], correct: 0, why: 'まだです = chưa. Rồi = もう～ました, lại = また.' },
        { q: '"Chị gái (của tôi)" là:', options: ['あに', 'いもうと', 'おとうと', 'あね'], correct: 3, why: 'あね = chị. あに = anh, いもうと = em gái, おとうと = em trai.' },
        { q: '**ならいます** khác **べんきょうします** ở chỗ:', options: ['chỉ dùng cho tiếng Nhật', 'học một mình ở nhà', 'có người dạy mình', 'học rất chăm chỉ'], correct: 2, why: 'ならいます là học từ một người dạy ({先生|せんせい}にならいます). べんきょうします nói chung cả tự học.' },
        { q: 'Bạn nhận lời dặn của cô giáo. Bạn đáp:', options: ['はい、どうぞ。', 'はい、わかりました。', 'はい、いただきます。', 'はい、おめでとうございます。'], correct: 1, why: 'わかりました = em hiểu rồi. どうぞ dùng khi mời hay đưa, いただきます trước khi ăn, おめでとうございます khi chúc mừng.' },
        { q: '"Nộp bài tập" là:', options: ['しゅくだいをします', 'しゅくだいをかします', 'しゅくだいを{書|か}きます', 'しゅくだいを{出|だ}します'], correct: 3, why: 'Nộp = {出|だ}します. しゅくだいをします là **làm** bài tập; かします là cho mượn, {書|か}きます là viết.' },
        { q: '**これから** đi với câu nào?', options: ['これから{食|た}べます。', 'これから{食|た}べました。', 'これから{食|た}べませんでした。', 'きのうこれから{食|た}べます。'], correct: 0, why: 'これから = từ giờ sẽ, nên đi với ～ます và không đi với việc đã qua hay きのう.' },
        { q: '**おにいさん** là:', options: ['em trai của người khác', 'anh trai của người khác', 'anh trai của tôi, khi kể với người ngoài', 'bố của người khác'], correct: 1, why: 'Anh của người khác → おにいさん. Kể về anh mình với người ngoài → あに. Em trai người khác → おとうとさん, bố người khác → お{父|とう}さん.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b7-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: あげます, もらいます, くれます, 人に V ます, もう 〜ました, まだです',
  goal: 'Chọn đúng あげます／もらいます／くれます theo góc nhìn người nói; dùng に cho người nhận và người cho; hỏi đáp việc đã xong hay chưa.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**6 điểm**: ① N1 に N2 を あげます ② N1 に／から N2 を もらいます ③ N が／は N2 を くれます ④ chọn động từ theo **góc nhìn** ⑤ người + に với かします, かります, おしえます, おくります… ⑥ もう〜ましたか ↔ まだです.',
        'Cả ba động từ cho – nhận đều theo khuôn **người に — đồ を — động từ**. Khác nhau ở chỗ **ai làm chủ ngữ** và **quà đi về phía nào**.',
        'Trợ từ **に** của bài này đánh dấu **người ở đầu bên kia** của mũi tên.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N1 に N2 を あげます — Cho, tặng N1 món N2' },
    {
      t: 'p',
      text: 'Chủ ngữ là người **cho**, **に** đi với người **nhận**, **を** đi với món quà. Hướng quà: từ tôi (hoặc phe tôi) **đi ra** người khác, hoặc giữa hai người khác với nhau.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N1 に N2 を あげます',
          vi: 'Cho, tặng N1 món N2',
          examples: [
            { en: 'わたしは{母|はは}に{花|はな}をあげました。', ro: 'Watashi wa haha ni hana o agemashita.', vi: 'Tôi đã tặng mẹ hoa.' },
            { en: '{友|とも}だちにベトナムのおかしをあげます。', ro: 'Tomodachi ni Betonamu no okashi o agemasu.', vi: 'Tôi tặng bạn bánh kẹo Việt Nam.' },
            { en: 'ランさんはキムさんにカードをあげました。', ro: 'Ran-san wa Kimu-san ni kādo o agemashita.', vi: 'Lan đã tặng Kim tấm thiệp.' },
          ],
        },
        {
          formula: 'だれ に ～ あげますか ／ N1 に {何|なに}を あげますか',
          vi: 'Tặng ai? Tặng gì?',
          examples: [
            { en: 'だれにその{花|はな}をあげますか。——{母|はは}にあげます。', ro: 'Dare ni sono hana o agemasu ka. — Haha ni agemasu.', vi: 'Bạn tặng hoa đó cho ai? — Tôi tặng mẹ.' },
            { en: 'お{父|とう}さんに{何|なに}をあげますか。——シャツをあげます。', ro: 'Otōsan ni nani o agemasu ka. — Shatsu o agemasu.', vi: 'Bạn tặng bố gì? — Tôi tặng áo sơ mi.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ に ＿＿ を あげました。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['tặng bố áo sơ mi', '{父|ちち}にシャツをあげました。', 'Chichi ni shatsu o agemashita.'],
        ['tặng em gái truyện tranh', 'いもうとにまんがをあげました。', 'Imōto ni manga o agemashita.'],
        ['cho bé trai bánh kẹo', '{男|おとこ}の{子|こ}におかしをあげました。', 'Otoko no ko ni okashi o agemashita.'],
        ['tặng Mike quyển vở', 'マイクさんにノートをあげました。', 'Maiku-san ni nōto o agemashita.'],
      ],
    },
    { t: 'rule', formula: '（người cho）は（người nhận）に（đồ）を あげます', vi: 'Quà đi ra khỏi phía mình.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Đổi chỗ に và を: ~~{母|はは}を{花|はな}にあげます~~ → **{母|はは}に{花|はな}をあげます**. Người → に, đồ → を.',
        'Dùng あげます khi người nhận là mình: ~~たなかさんはわたしに{花|はな}をあげました~~ → **くれました** (điểm ③).',
        'Đưa quà tận tay mà nói ~~これ、あげます~~ với cô giáo, cấp trên: nghe ban ơn. Nói **これ、どうぞ**.',
        'Thứ tự "người に" và "đồ を" đổi chỗ được: {花|はな}**を**{母|はは}**に**あげます vẫn đúng, vì trợ từ đã chỉ rõ vai.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② N1 に／から N2 を もらいます — Nhận N2 từ N1' },
    {
      t: 'p',
      text: 'Chủ ngữ là người **nhận**. Người **cho** đi với **に** hoặc **から**. Với một người thì hai trợ từ dùng như nhau. Với **trường học, công ty, tổ chức** thì nên dùng **から**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N1 に N2 を もらいます',
          vi: 'Nhận N2 từ N1',
          examples: [
            { en: 'わたしはあねにセーターをもらいました。', ro: 'Watashi wa ane ni sētā o moraimashita.', vi: 'Tôi được chị tặng áo len.' },
            { en: 'キムさんは{友|とも}だちにプレゼントをもらいました。', ro: 'Kimu-san wa tomodachi ni purezento o moraimashita.', vi: 'Kim nhận quà từ bạn.' },
            { en: 'だれにその{本|ほん}をもらいましたか。——{先生|せんせい}にもらいました。', ro: 'Dare ni sono hon o moraimashita ka. — Sensei ni moraimashita.', vi: 'Ai cho bạn quyển sách đó? — Tôi nhận từ thầy.' },
          ],
        },
        {
          formula: 'N1 から N2 を もらいます',
          vi: 'Nhận N2 từ N1 (người hoặc tổ chức)',
          examples: [
            { en: '{父|ちち}からお{金|かね}をもらいました。', ro: 'Chichi kara okane o moraimashita.', vi: 'Tôi nhận tiền từ bố.' },
            { en: '{学校|がっこう}からメールをもらいました。', ro: 'Gakkō kara mēru o moraimashita.', vi: 'Tôi nhận được email từ trường.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'そのとけい、すてきですね。だれにもらいましたか。', ro: 'Sono tokei, suteki desu ne. Dare ni moraimashita ka.', vi: 'Đồng hồ đó đẹp quá. Ai tặng bạn vậy?' },
        { who: 'キム', role: 'c', text: '{母|はは}にもらいました。', ro: 'Haha ni moraimashita.', vi: 'Mẹ mình tặng.' },
        { who: 'たなか', role: 'b', text: 'たんじょうびのプレゼントですか。', ro: 'Tanjōbi no purezento desu ka.', vi: 'Quà sinh nhật à?' },
        { who: 'キム', role: 'c', text: 'いいえ、クリスマスのプレゼントです。', ro: 'Iie, kurisumasu no purezento desu.', vi: 'Không, quà Giáng sinh.' },
      ],
    },
    { t: 'rule', formula: '（người nhận）は（người cho）に／から（đồ）を もらいます', vi: 'に ở đây dịch là "từ". Tổ chức thì dùng から.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Thấy に là dịch "cho": {友|とも}だち**に**もらいました = nhận **từ** bạn, không phải "cho bạn". Phải nhìn động từ ở cuối câu rồi mới dịch に.',
        'Để わたし làm người cho: ~~ランさんはわたしに{本|ほん}をもらいました~~ nghe lạ. Tôi là người cho thì nói **わたしはランさんに{本|ほん}をあげました**.',
        'Với tổ chức: ~~{学校|がっこう}にメールをもらいました~~ → **{学校|がっこう}からメールをもらいました**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ N は／が N2 を くれます — Cho tôi (hoặc người nhà tôi)' },
    {
      t: 'p',
      text: 'Chủ ngữ là người **cho**, giống あげます. Nhưng quà đi **về phía tôi**. Vì **くれます** đã mang sẵn nghĩa "cho tôi" nên **わたしに** thường được bỏ. Khi hỏi "**ai** cho?" thì **だれ** là chủ ngữ và đi với **が**: **だれが**くれましたか. Câu trả lời cũng giữ **が**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は N2 を くれます',
          vi: 'N cho tôi N2',
          examples: [
            { en: 'たなかさんは{花|はな}をくれました。', ro: 'Tanaka-san wa hana o kuremashita.', vi: 'Anh Tanaka tặng tôi hoa.' },
            { en: 'マイクさんはわたしにカードをくれました。', ro: 'Maiku-san wa watashi ni kādo o kuremashita.', vi: 'Mike tặng tôi tấm thiệp.' },
          ],
        },
        {
          formula: 'だれが くれましたか ／ N が くれました',
          vi: 'Ai cho? N cho',
          examples: [
            { en: 'だれがそのシャツをくれましたか。——あにがくれました。', ro: 'Dare ga sono shatsu o kuremashita ka. — Ani ga kuremashita.', vi: 'Ai tặng bạn áo sơ mi đó? — Anh trai tôi tặng.' },
            { en: 'このまんがは{友|とも}だちがくれました。', ro: 'Kono manga wa tomodachi ga kuremashita.', vi: 'Quyển truyện này là bạn tôi cho.' },
          ],
        },
        {
          formula: 'N は（người nhà tôi）に N2 を くれます',
          vi: 'N cho người nhà tôi N2',
          examples: [
            { en: '{先生|せんせい}はいもうとに{本|ほん}をくれました。', ro: 'Sensei wa imōto ni hon o kuremashita.', vi: 'Cô giáo cho em gái tôi quyển sách.' },
            { en: 'キムさんは{母|はは}におみやげをくれました。', ro: 'Kimu-san wa haha ni omiyage o kuremashita.', vi: 'Kim tặng mẹ tôi quà lưu niệm.' },
          ],
        },
      ],
    },
    { t: 'rule', formula: '（người cho）は／が（わたしに）（đồ）を くれます', vi: 'Quà đi về phía tôi hoặc người nhà tôi.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~わたしは{友|とも}だちに{本|ほん}をくれました~~: chủ ngữ của くれます **không** phải わたし. Tôi cho thì dùng **あげました**.',
        'Hỏi ~~だれはくれましたか~~ → **だれがくれましたか**. Từ để hỏi làm chủ ngữ thì đi với が, không đi với は.',
        'Khi khen món đồ của **bạn**, hỏi だれがくれましたか cũng được: lúc đó người nói đứng về phía bạn mình đang nói chuyện.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ Chọn động từ nào? — góc nhìn của người nói' },
    {
      t: 'p',
      text: 'Cùng một sự việc "Tanaka đưa hoa cho Lan", mỗi người kể một kiểu. Hãy coi **tôi và gia đình tôi là "phe mình"**, rồi xem quà đi ra hay đi vào.',
    },
    {
      t: 'table',
      caption: 'Một món quà, ba người kể',
      head: ['Ai kể', 'Câu', 'Vì sao'],
      rows: [
        ['**Tanaka** kể', 'わたしはランさんに{花|はな}を**あげました**。', 'quà đi ra khỏi mình'],
        ['**Lan** kể, chủ ngữ là mình', 'わたしはたなかさんに{花|はな}を**もらいました**。', 'mình là người nhận'],
        ['**Lan** kể, chủ ngữ là Tanaka', 'たなかさんは{花|はな}を**くれました**。', 'người khác cho mình'],
        ['**Kim** (người ngoài) kể', 'たなかさんはランさんに{花|はな}を**あげました**。', 'giữa hai người khác với nhau → trung tính'],
      ],
    },
    {
      t: 'table',
      caption: 'Người nhận là ai?',
      head: ['Người cho → người nhận', 'Động từ', 'Ví dụ'],
      rows: [
        ['tôi → người khác', 'あげます', 'わたしはキムさんに{本|ほん}を**あげました**。'],
        ['người khác → tôi', 'くれます／もらいます', 'キムさんは{本|ほん}を**くれました**。／キムさんに{本|ほん}を**もらいました**。'],
        ['người khác → người nhà tôi', 'くれます', 'キムさんはいもうとに{本|ほん}を**くれました**。'],
        ['người khác → người khác', 'あげます／もらいます', 'キムさんはマイクさんに{本|ほん}を**あげました**。'],
        ['trong nhà tôi: bố → mẹ', 'あげます', '{父|ちち}は{母|はは}に{花|はな}を**あげました**。'],
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        '"Phe mình" co giãn theo câu chuyện. Nói với người ngoài công ty thì đồng nghiệp cũng có thể là phe mình, và くれます dùng được cho họ. Ở N5 chỉ cần chắc **tôi** và **gia đình tôi**.',
        'くれます và もらいます cùng kể một việc. **くれました** hướng sự chú ý vào người cho nên nghe ấm, có ý biết ơn; **もらいました** hướng vào mình, người nhận.',
        'Với người trên có từ kính trọng riêng: さしあげます (biếu), いただきます (được nhận), くださいます (cho tôi). Giờ chỉ cần biết là có; **いただきます** nói trước bữa ăn chính là từ này.',
      ],
    },
    {
      t: 'note',
      title: 'Lỗi hay sai của người Việt',
      items: [
        'Dịch thẳng "bạn **cho** tôi" bằng あげます. Trước khi nói, hỏi: "người nhận có phải **tôi** không?". Phải thì gạch あげます ra khỏi đầu.',
        '"Mẹ **gửi cho tôi** quà" nói ~~{母|はは}はわたしににもつをおくりました~~ nghe lạnh như chuyện người khác. Hiện giờ hãy dùng **{母|はは}にプレゼントをもらいました** hoặc **{母|はは}はプレゼントをくれました**.',
        'Vừa くれます vừa để người cho đi với に: ~~たなかさんにくれました~~. Người cho trong câu くれます đi với **は／が**; đi với **に** là câu もらいます.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ {人|ひと} に V ます — Người ở đầu bên kia' },
    {
      t: 'p',
      text: 'Nhiều động từ khác cũng chuyển một thứ **từ người này sang người kia**: đồ vật, kiến thức, lời nói, thư từ. Người ở đầu bên kia đi với **に**. Với nhóm **nhận về**, に dịch là "từ" và đổi được sang から.',
    },
    {
      t: 'table',
      caption: 'Hai chiều của に',
      head: ['Chiều', 'Động từ', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['→ **đi ra**: に = cho, tới', 'かします', '{友|とも}だち**に**かさをかします。', 'cho bạn mượn ô'],
        ['→', 'おしえます', '{子|こ}ども**に**えいごをおしえます。', 'dạy trẻ con tiếng Anh'],
        ['→', 'おくります', '{父|ちち}**に**メールをおくります。', 'gửi email cho bố'],
        ['→', '{電話|でんわ}をかけます', '{会社|かいしゃ}**に**{電話|でんわ}をかけます。', 'gọi điện tới công ty'],
        ['→', '{書|か}きます', '{母|はは}**に**てがみを{書|か}きます。', 'viết thư cho mẹ'],
        ['→', '{話|はな}します', '{先生|せんせい}**に**{話|はな}します。', 'nói với thầy cô'],
        ['← **đi về**: に = từ (から cũng được)', 'かります', '{友|とも}だち**に**かさをかります。', 'mượn ô của bạn'],
        ['←', 'ならいます', '{先生|せんせい}**に**{日本語|にほんご}をならいます。', 'học tiếng Nhật từ cô'],
        ['←', 'もらいます', '{友|とも}だち**に**カードをもらいます。', 'nhận thiệp từ bạn'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N1 に N2 を かします ／ おしえます ／ おくります',
          vi: 'Cho N1 mượn / dạy N1 / gửi cho N1',
          examples: [
            { en: 'マイクさんにじてんしゃをかしました。', ro: 'Maiku-san ni jitensha o kashimashita.', vi: 'Tôi đã cho Mike mượn xe đạp.' },
            { en: 'ランさんは{子|こ}どもにベトナム{語|ご}をおしえます。', ro: 'Ran-san wa kodomo ni Betonamugo o oshiemasu.', vi: 'Lan dạy trẻ con tiếng Việt.' },
            { en: '{友|とも}だちにしゃしんをおくりました。', ro: 'Tomodachi ni shashin o okurimashita.', vi: 'Tôi đã gửi ảnh cho bạn.' },
          ],
        },
        {
          formula: 'N1 に／から N2 を かります ／ ならいます',
          vi: 'Mượn của N1 / học từ N1',
          examples: [
            { en: 'たなかさんに{本|ほん}をかりました。', ro: 'Tanaka-san ni hon o karimashita.', vi: 'Tôi đã mượn sách của anh Tanaka.' },
            { en: 'やまだ{先生|せんせい}に{日本語|にほんご}をならいます。', ro: 'Yamada-sensei ni Nihongo o naraimasu.', vi: 'Tôi học tiếng Nhật với cô Yamada.' },
          ],
        },
        {
          formula: 'N に {電話|でんわ} を かけます',
          vi: 'Gọi điện cho N',
          examples: [
            { en: 'こんばん{母|はは}に{電話|でんわ}をかけます。', ro: 'Konban haha ni denwa o kakemasu.', vi: 'Tối nay tôi gọi điện cho mẹ.' },
            { en: 'だれに{電話|でんわ}をかけましたか。', ro: 'Dare ni denwa o kakemashita ka.', vi: 'Bạn đã gọi điện cho ai?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý: に hay と?',
      items: [
        '**{友|とも}だちに{話|はな}します** = nói **cho** bạn nghe (một chiều). **{友|とも}だちと{話|はな}します** = nói chuyện **với** bạn (qua lại).',
        '**{友|とも}だちに{会|あ}います** = gặp bạn. **{友|とも}だちと{会|あ}います** cũng có, mang ý hai bên hẹn gặp nhau.',
        '**{先生|せんせい}に{日本語|にほんご}をならいます**: từ một người thì に và から đều được. Từ một **trường** thì dùng で, vì là nơi học: {学校|がっこう}**で**ならいます.',
        'に cho giờ (Bài 5), に cho người (bài này), に cho nơi có người, vật (Bài 10). Cùng một chữ, nghĩa do **danh từ đứng trước** và **động từ** quyết định.',
      ],
    },
    { t: 'rule', formula: 'người に đồ を V ます', vi: 'かします・おしえます・おくります: に = cho. かります・ならいます・もらいます: に = từ.' },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ もう V ましたか ↔ まだです — Xong chưa?' },
    {
      t: 'p',
      text: '**もう** + 〜**ました** = đã … rồi, tính tới lúc này. Câu hỏi もう〜ましたか không hỏi "hôm qua có làm không", mà hỏi "**tới giờ đã xong chưa**". Chưa thì trả lời ngắn **いいえ、まだです**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'もう V ました',
          vi: 'Đã V rồi',
          examples: [
            { en: 'もうひるごはんを{食|た}べました。', ro: 'Mō hirugohan o tabemashita.', vi: 'Tôi ăn trưa rồi.' },
            { en: 'マイクさんはもうかえりました。', ro: 'Maiku-san wa mō kaerimashita.', vi: 'Mike về rồi.' },
          ],
        },
        {
          formula: 'もう V ましたか',
          vi: 'Đã V chưa?',
          examples: [
            { en: 'もうきっぷを{買|か}いましたか。——はい、もう{買|か}いました。', ro: 'Mō kippu o kaimashita ka. — Hai, mō kaimashita.', vi: 'Bạn mua vé chưa? — Rồi, tôi mua rồi.' },
            { en: 'もうこの{本|ほん}を{読|よ}みましたか。——いいえ、まだです。', ro: 'Mō kono hon o yomimashita ka. — Iie, mada desu.', vi: 'Bạn đọc quyển sách này chưa? — Chưa.' },
          ],
        },
        {
          formula: 'まだです。これから V ます',
          vi: 'Chưa. Bây giờ tôi V',
          examples: [
            { en: 'もうしゅくだいをしましたか。——まだです。これからします。', ro: 'Mō shukudai o shimashita ka. — Mada desu. Korekara shimasu.', vi: 'Bạn làm bài tập chưa? — Chưa. Bây giờ tôi làm.' },
            { en: 'もう{先生|せんせい}にメールをおくりましたか。——いいえ、まだです。こんばんおくります。', ro: 'Mō sensei ni mēru o okurimashita ka. — Iie, mada desu. Konban okurimasu.', vi: 'Bạn gửi email cho cô chưa? — Chưa. Tối nay tôi gửi.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Trả lời thế nào cho đúng?',
      head: ['Câu hỏi', 'Trả lời', 'Nghĩa'],
      rows: [
        ['**もう**{食|た}べましたか。', 'はい、**もう**{食|た}べました。', 'Rồi, tôi ăn rồi.'],
        ['**もう**{食|た}べましたか。', 'いいえ、**まだです**。', 'Chưa.'],
        ['**きのう**{食|た}べましたか。', 'いいえ、{食|た}べ**ませんでした**。', 'Không, (hôm qua) tôi không ăn.'],
      ],
    },
    { t: 'rule', formula: 'もう V ましたか → はい、もう V ました ／ いいえ、まだです', vi: 'Hỏi việc tới giờ đã xong chưa.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~いいえ、まだ{食|た}べませんでした~~ → **いいえ、まだです**. ませんでした nói về một thời điểm đã khép lại (hôm qua, tuần trước), còn まだ nghĩa là chuyện vẫn đang chờ.',
        'Muốn nói cả câu "tôi **chưa ăn**" thì là まだ{食|た}べ**ていません**. Đuôi này học ở Bài 14, giờ dùng まだです là đủ.',
        '**もう + 〜ません** = "không … **nữa**": もう{食|た}べません = tôi không ăn nữa. もう không phải lúc nào cũng là "rồi".',
        'まだ cũng có nghĩa "**vẫn còn**": まだ{9時|くじ}です = mới có 9 giờ thôi. Dựa vào câu để hiểu.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b7-np-ghep',
      title: 'Ghép câu — Bài 7',
      items: [
        { vi: 'Tôi tặng mẹ hoa.', chips: ['{母|はは}に', '{花|はな}', 'を', 'あげます。', 'くれます。'], answer: ['{母|はは}に', '{花|はな}', 'を', 'あげます。'], alt: [['{花|はな}', 'を', '{母|はは}に', 'あげます。']], ro: 'Haha ni hana o agemasu.' },
        { vi: 'Tôi nhận được thiệp từ bạn.', chips: ['{友|とも}だち', 'に', 'カードを', 'もらいました。', 'が'], answer: ['{友|とも}だち', 'に', 'カードを', 'もらいました。'], alt: [['カードを', '{友|とも}だち', 'に', 'もらいました。']], ro: 'Tomodachi ni kādo o moraimashita.' },
        { vi: 'Anh Tanaka tặng tôi quyển sách này.', chips: ['たなかさんが', 'この{本|ほん}を', 'くれました。', 'あげました。'], answer: ['たなかさんが', 'この{本|ほん}を', 'くれました。'], alt: [['この{本|ほん}を', 'たなかさんが', 'くれました。']], ro: 'Tanaka-san ga kono hon o kuremashita.' },
        { vi: 'Ai tặng bạn cái ô đó?', chips: ['だれが', 'そのかさを', 'くれましたか。', 'だれは'], answer: ['だれが', 'そのかさを', 'くれましたか。'], alt: [['そのかさを', 'だれが', 'くれましたか。']], ro: 'Dare ga sono kasa o kuremashita ka.' },
        { vi: 'Tôi cho em trai mượn xe đạp.', chips: ['おとうとに', 'じてんしゃ', 'を', 'かしました。', 'かりました。'], answer: ['おとうとに', 'じてんしゃ', 'を', 'かしました。'], alt: [['じてんしゃ', 'を', 'おとうとに', 'かしました。']], ro: 'Otōto ni jitensha o kashimashita.' },
        { vi: 'Tôi học tiếng Nhật với cô Yamada.', chips: ['やまだ{先生|せんせい}', 'に', '{日本語|にほんご}を', 'ならいます。', 'を'], answer: ['やまだ{先生|せんせい}', 'に', '{日本語|にほんご}を', 'ならいます。'], alt: [['{日本語|にほんご}を', 'やまだ{先生|せんせい}', 'に', 'ならいます。']], ro: 'Yamada-sensei ni Nihongo o naraimasu.' },
        { vi: 'Bạn đã nộp bài tập chưa?', chips: ['もう', 'しゅくだいを', '{出|だ}しましたか。', 'まだ'], answer: ['もう', 'しゅくだいを', '{出|だ}しましたか。'], alt: [['しゅくだいを', 'もう', '{出|だ}しましたか。']], ro: 'Mō shukudai o dashimashita ka.' },
        { vi: 'Chưa. Bây giờ tôi viết.', chips: ['いいえ、', 'まだです。', 'これから', '{書|か}きます。', '{書|か}きました。'], answer: ['いいえ、', 'まだです。', 'これから', '{書|か}きます。'], ro: 'Iie, mada desu. Korekara kakimasu.' },
        { vi: 'Tối nay tôi gọi điện cho bố.', chips: ['こんばん', '{父|ちち}に', '{電話|でんわ}を', 'かけます。', '{出|だ}します。'], answer: ['こんばん', '{父|ちち}に', '{電話|でんわ}を', 'かけます。'], alt: [['{父|ちち}に', 'こんばん', '{電話|でんわ}を', 'かけます。'], ['{父|ちち}に', '{電話|でんわ}を', 'こんばん', 'かけます。'], ['こんばん', '{電話|でんわ}を', '{父|ちち}に', 'かけます。']], ro: 'Konban chichi ni denwa o kakemasu.' },
        { vi: 'Tôi nhận được email từ trường.', chips: ['{学校|がっこう}', 'から', 'メールを', 'もらいました。', 'くれました。'], answer: ['{学校|がっこう}', 'から', 'メールを', 'もらいました。'], alt: [['メールを', '{学校|がっこう}', 'から', 'もらいました。']], ro: 'Gakkō kara mēru o moraimashita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b7-np-dien',
      title: 'Điền trợ từ / từ (に・を・が・から・もう・まだ…)',
      kind: 'fill',
      items: [
        { q: '{友|とも}だち ___ プレゼントをあげます。（tặng bạn）', answers: ['に'], why: 'Người nhận → に.' },
        { q: 'あねにシャツ ___ もらいました。', answers: ['を'], why: 'Món đồ → を.' },
        { q: 'だれ ___ このケーキをくれましたか。（ai?）', answers: ['が'], why: 'Từ để hỏi làm chủ ngữ → が, không dùng は.' },
        { q: '{学校|がっこう} ___ メールをもらいました。（từ trường）', answers: ['から'], why: 'Nguồn là trường học, tổ chức → から.' },
        { q: 'マイクさん ___ じしょをかりました。（mượn của Mike）', answers: ['に', 'から'], why: 'Mượn của một người → に hoặc から.' },
        { q: '{母|はは} ___ {電話|でんわ}をかけます。', answers: ['に'], why: 'Người nhận cuộc gọi → に.' },
        { q: '___ しゅくだいを{出|だ}しましたか。——はい、もう{出|だ}しました。', answers: ['もう'], why: 'Hỏi "đã … chưa" → もう～ましたか.' },
        { q: 'もう{食|た}べましたか。——いいえ、___ です。', answers: ['まだ'], why: 'Chưa → まだです.' },
        { q: '{会社|かいしゃ}で{友|とも}だち ___ {日本語|にほんご}で{話|はな}しました。（nói chuyện với）', answers: ['と', 'に'], why: 'Nói chuyện qua lại → と; nói cho bạn nghe → に cũng đúng ngữ pháp.' },
        { q: 'たんじょうび ___ {花|はな}をもらいました。（vào ngày sinh nhật）', answers: ['に'], why: 'Ngày cụ thể → に (Bài 5).' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Anh Tanaka cho tôi quyển sách":', options: ['たなかさんはわたしに{本|ほん}をあげました。', 'たなかさんは{本|ほん}をくれました。', 'たなかさんに{本|ほん}をくれました。', 'わたしはたなかさんに{本|ほん}をあげました。'], correct: 1, why: 'Người nhận là tôi → くれました. わたしに…あげました sai vì あげます không dùng khi người nhận là tôi. Người cho trong câu くれます không đi với に. わたしは…あげました là "tôi cho Tanaka".' },
        { q: '"Tôi được một người phụ nữ cho kẹo":', options: ['{女|おんな}の{人|ひと}におかしをくれました。', '{女|おんな}の{人|ひと}をおかしにもらいました。', '{女|おんな}の{人|ひと}はおかしをもらいました。', '{女|おんな}の{人|ひと}におかしをもらいました。'], correct: 3, why: 'Tôi nhận từ người phụ nữ → {女|おんな}の{人|ひと}に…もらいました. {女|おんな}の{人|ひと}は…もらいました là "người phụ nữ nhận được kẹo"; くれました không đi với người cho + に; を và に đổi chỗ thì vô nghĩa.' },
        { q: 'Bạn hỏi 「もうきっぷを{買|か}いましたか。」 Người kia chưa mua. Câu đáp đúng:', options: ['いいえ、まだです。', 'いいえ、もうです。', 'いいえ、まだ{買|か}いました。', 'はい、まだです。'], correct: 0, why: 'Chưa → いいえ、まだです. まだ không đi với ました trong câu này, và "chưa" thì không mở đầu bằng はい.' },
        { q: '"Kim tặng em gái tôi cái cặp":', options: ['キムさんはいもうとにかばんをもらいました。', 'いもうとはキムさんにかばんをくれました。', 'キムさんはいもうとにかばんをくれました。', 'キムさんはいもうとをかばんにくれました。'], correct: 2, why: 'Em gái tôi là phe mình → くれました. Dùng もらいました thì thành "Kim nhận cặp từ em tôi". Để いもうとは đứng đầu thì em tôi thành người cho. いもうとを…に là đảo trợ từ.' },
        { q: '"Tôi mượn ô của bạn":', options: ['{友|とも}だちにかさをかりました。', '{友|とも}だちにかさをかしました。', '{友|とも}だちをかさにかりました。', '{友|とも}だちはかさをかりました。'], correct: 0, why: 'Mượn → かります, người cho mượn + に. かしました là "cho mượn"; {友|とも}だちは…かりました là "bạn tôi mượn ô"; を và に đổi chỗ thì vô nghĩa.' },
        { q: 'Đưa quà cho cô giáo, câu nào **nên** nói?', options: ['{先生|せんせい}、これ、あげます。', '{先生|せんせい}、これ、どうぞ。', '{先生|せんせい}、これ、もらいます。', '{先生|せんせい}、これ、ください。'], correct: 1, why: 'Đưa quà nói どうぞ. あげます nói thẳng với người trên nghe ban ơn; もらいます là "em lấy cái này"; ください là xin.' },
        { q: 'Mike kể: 「きのうランさんにまんがをもらいました。」 Ai đưa cho ai?', options: ['Mike đưa cho Lan', 'Lan đưa cho bạn của Mike', 'Lan đưa cho Mike', 'Mike mua cho mình'], correct: 2, why: 'もらいました: chủ ngữ (Mike) là người nhận, người đi với に (Lan) là người cho.' },
        { q: 'Câu nào **SAI**?', options: ['{友|とも}だちはわたしにノートをくれました。', 'わたしは{友|とも}だちにノートをもらいました。', 'わたしは{友|とも}だちにノートをあげました。', 'わたしは{友|とも}だちにノートをくれました。'], correct: 3, why: 'Chủ ngữ của くれます không phải わたし. Ba câu còn lại đúng, mỗi câu một góc nhìn.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b7-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 父・母・子・男・女・会・社・花',
  goal: 'Đọc được các từ chỉ người (父, 母, お父さん, お母さん, 子ども, 男の人, 女の人), từ 会社, 会います và 花; viết tay 6 chữ ✍.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Người trong nhà**: {父|ちち} (bố) · {母|はは} (mẹ) · 子 (con). **Người nói chung**: {男|おとこ} (nam) · {女|おんな} (nữ).',
        '**会** và **社** ghép thành {会社|かいしゃ} (công ty). 会 còn đứng trong {会|あ}います (gặp).',
        '**{花|はな}** = hoa.',
        'Chữ {父|ちち} và {母|はは} **đổi cách đọc** khi có お…さん: {父|ちち} **ちち** → お{父|とう}さん お**とう**さん; {母|はは} **はは** → お{母|かあ}さん お**かあ**さん.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 7 (✍ = nên viết thuộc · 👁 = nhìn nhận ra là đủ)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['父', 'PHỤ', 'フ', 'ちち', 'bố', '{父|ちち} · お{父|とう}さん · {父母|ふぼ} (cha mẹ)', '✍'],
        ['母', 'MẪU', 'ボ', 'はは', 'mẹ', '{母|はは} · お{母|かあ}さん', '✍'],
        ['子', 'TỬ', 'シ', 'こ', 'con, đứa trẻ', '{子|こ}ども · {女|おんな}の{子|こ} (bé gái)', '✍'],
        ['男', 'NAM', 'ダン', 'おとこ', 'nam', '{男|おとこ}の{人|ひと} · {男|おとこ}の{子|こ} (bé trai)', '✍'],
        ['女', 'NỮ', 'ジョ', 'おんな', 'nữ', '{女|おんな}の{人|ひと} · {女子|じょし} (nữ sinh, phái nữ)', '✍'],
        ['会', 'HỘI', 'カイ', 'あ(う)', 'gặp; hội', '{会|あ}います · {会社|かいしゃ}', '👁'],
        ['社', 'XÃ', 'シャ', 'やしろ', 'công ty; đền', '{会社|かいしゃ}', '👁'],
        ['花', 'HOA', 'カ', 'はな', 'hoa', '{花|はな} · {花見|はなみ} (ngắm hoa)', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**{父|ちち}**: hai nét trên là hai hàng lông mày, dưới là bộ râu bắt chéo → ông **bố**.',
        '**{母|はは}**: hai chấm bên trong là bầu sữa → người **mẹ**.',
        '**子**: đứa bé quấn tã, hai tay dang ngang → **con**.',
        '**{男|おとこ}**: 田 (ruộng) + 力 (sức lực) → người ra sức ngoài đồng → **đàn ông**.',
        '**{女|おんな}**: dáng người ngồi, hai tay đặt trước → **phụ nữ**.',
        '**会**: mái nhà ở trên, mọi người tụ bên dưới → **gặp gỡ**, hội họp.',
        '**社**: 礻 (thờ cúng) + 土 (đất) → nơi mọi người họp quanh đền → **tổ chức**, công ty.',
        '**{花|はな}**: 艹 (cỏ) ở trên + 化 (biến hoá) → cây cỏ biến thành **hoa**.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**お{父|とう}さん** đọc お**とう**さん, không đọc ~~おちちさん~~. **お{母|かあ}さん** đọc お**かあ**さん, không đọc ~~おははさん~~.',
        '**{会社|かいしゃ}** (かいしゃ, công ty) ↔ 社会 (しゃかい, xã hội): đảo hai chữ là sang từ khác, giống tiếng Việt "hội xã" và "xã hội".',
        '**{会|あ}います** đọc **あいます**, còn **{会社|かいしゃ}** đọc **かい**しゃ: Kun trong động từ, On trong từ ghép.',
        '**{男|おとこ}** ↔ **{女|おんな}**: nhìn thấy ruộng 田 ở trên là nam.',
        '**{母|はは}** và 毎 (mỗi, Bài 5) có phần dưới giống nhau; 毎 có thêm nét ở trên.',
      ],
    },
    {
      t: 'table',
      caption: 'Đọc to theo hàng — nhà mình và nhà bạn',
      head: ['Nghĩa', 'Nhà mình', 'Nhà người khác', 'Gọi trực tiếp'],
      rows: [
        ['bố', '{父|ちち}', 'お{父|とう}さん', 'お{父|とう}さん'],
        ['mẹ', '{母|はは}', 'お{母|かあ}さん', 'お{母|かあ}さん'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b7-kj-doc',
      title: 'Đọc to — người, công ty, hoa',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 父 (ちち) ↔ お父さん (おとうさん), 母 (はは) ↔ お母さん (おかあさん).',
      items: [
        { text: '{父|ちち}は{会社|かいしゃ}へ{行|い}きました。', ro: 'Chichi wa kaisha e ikimashita.', vi: 'Bố tôi đã tới công ty.' },
        { text: '{母|はは}に{花|はな}をあげました。', ro: 'Haha ni hana o agemashita.', vi: 'Tôi đã tặng mẹ hoa.' },
        { text: 'お{父|とう}さんに{何|なに}をあげますか。', ro: 'Otōsan ni nani o agemasu ka.', vi: 'Bạn tặng bố gì?' },
        { text: 'お{母|かあ}さんは{先生|せんせい}ですか。', ro: 'Okāsan wa sensei desu ka.', vi: 'Mẹ bạn là giáo viên à?' },
        { text: '{子|こ}どもに{日本語|にほんご}をおしえます。', ro: 'Kodomo ni Nihongo o oshiemasu.', vi: 'Tôi dạy tiếng Nhật cho trẻ con.' },
        { text: 'あの{男|おとこ}の{人|ひと}はだれですか。', ro: 'Ano otoko no hito wa dare desu ka.', vi: 'Người đàn ông kia là ai?' },
        { text: '{女|おんな}の{人|ひと}に{本|ほん}をかしました。', ro: 'Onna no hito ni hon o kashimashita.', vi: 'Tôi cho người phụ nữ mượn sách.' },
        { text: 'えきで{父|ちち}に{会|あ}いました。', ro: 'Eki de chichi ni aimashita.', vi: 'Tôi đã gặp bố ở ga.' },
        { text: '{会社|かいしゃ}に{電話|でんわ}をかけます。', ro: 'Kaisha ni denwa o kakemasu.', vi: 'Tôi gọi điện tới công ty.' },
        { text: '{男|おとこ}の{子|こ}が{花|はな}をくれました。', ro: 'Otoko no ko ga hana o kuremashita.', vi: 'Một bé trai tặng tôi hoa.' },
        { text: '{女|おんな}の{子|こ}は{本|ほん}を{読|よ}みます。', ro: 'Onna no ko wa hon o yomimasu.', vi: 'Bé gái đọc sách.' },
        { text: '{友|とも}だちに{花|はな}をもらいました。', ro: 'Tomodachi ni hana o moraimashita.', vi: 'Tôi được bạn tặng hoa.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**お父さん**', options: ['おちちさん', 'おとうさん', 'おとおとさん', 'おかあさん'], correct: 1, why: 'お父さん = おとうさん (bố). おかあさん là お母さん; đọc おちちさん là lỗi ghép cách đọc của 父.' },
        { q: '**母** (mẹ tôi, đứng một mình)', options: ['かあ', 'ちち', 'はは', 'ぼ'], correct: 2, why: '母 đứng một mình = はは. かあ chỉ có trong お母さん; ちち là 父.' },
        { q: '**子ども**', options: ['こども', 'しども', 'ことも', 'おとこども'], correct: 0, why: '子ども = こども (trẻ con). も được đọc ngay sau ど, không phải と.' },
        { q: '**男の人**', options: ['おんなのひと', 'おとなのひと', 'おとこのじん', 'おとこのひと'], correct: 3, why: '男の人 = おとこのひと. おんなのひと là 女の人; 人 đứng sau の đọc ひと, không đọc じん.' },
        { q: '**会社**', options: ['しゃかい', 'かいしゃ', 'かいじゃ', 'あいしゃ'], correct: 1, why: '会社 = かいしゃ (công ty). しゃかい là 社会 (xã hội); あい chỉ dùng trong 会います.' },
        { q: '**会います**', options: ['あいます', 'かいます', 'いいます', 'あります'], correct: 0, why: '会います = あいます (gặp). かいます là 買います (mua).' },
        { q: '**花**', options: ['はなし', 'か', 'くさ', 'はな'], correct: 3, why: '花 = はな (hoa). はなし là 話 (câu chuyện); か là âm On, chỉ dùng trong từ ghép.' },
        { q: '**女の子**', options: ['おとこのこ', 'おんなのし', 'おんなのこ', 'じょのこ'], correct: 2, why: '女の子 = おんなのこ (bé gái). おとこのこ là 男の子 (bé trai).' },
      ],
    },
    {
      t: 'write',
      id: 'b7-kj-viet',
      title: 'Tập viết chữ Hán Bài 7',
      note: '6 chữ ✍ viết trước: 父・母・子・男・女・花. 会 và 社 là 👁, viết thử nếu còn sức. Chú ý 女 viết ba nét theo thứ tự く – ノ – một; 母 viết khung trước, hai chấm sau, nét ngang dài cuối cùng.',
      chars: ['父', '母', '子', '男', '女', '花', '会', '社'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b7-nghe',
  kind: 'listening',
  title: 'Nghe: ai cho ai cái gì, xong hay chưa?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: người cho, người nhận, món quà nào của ai, việc nào đã xong và việc nào chưa.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Nghe thấy cho – nhận thì vẽ ngay **mũi tên**. **～にもらいました**: mũi tên đi từ người có に về phía người nói. **～がくれました**: từ người có が về phía người nói.',
        'Từ khoá: **もう** (rồi), **まだ** (chưa), **これから** (bây giờ mới làm).',
        'Bẫy của bài: hai món quà và hai người tặng trong cùng một đoạn. Ghi thành cặp "món – người".',
      ],
    },
    {
      t: 'listen',
      id: 'b7-nghe-1',
      title: 'Bài nghe 1 — Mike sẽ mua gì? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Mike sẽ mua gì tặng Kim?". Mỗi món được nhắc tới đã có người lo hay chưa?',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'どようびはキムさんのたんじょうびですね。', ro: 'Doyōbi wa Kimu-san no tanjōbi desu ne.', vi: 'Thứ Bảy là sinh nhật Kim nhỉ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'そうですね。{何|なに}をあげましょうか。', ro: 'Sō desu ne. Nani o agemashō ka.', vi: 'Ừ nhỉ. Mình tặng gì đây?' },
        { who: 'マイク', voice: 'ja-nam', text: '{花|はな}はどうですか。', ro: 'Hana wa dō desu ka.', vi: 'Hoa thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: '{花|はな}はたなかさんが{買|か}います。', ro: 'Hana wa Tanaka-san ga kaimasu.', vi: 'Hoa thì anh Tanaka mua.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、ケーキは？', ro: 'Ja, kēki wa?', vi: 'Vậy bánh kem?' },
        { who: 'ラン', voice: 'ja-nu', text: 'ケーキはわたしがつくります。チョコレートはどうですか。', ro: 'Kēki wa watashi ga tsukurimasu. Chokorēto wa dō desu ka.', vi: 'Bánh thì mình làm. Sô-cô-la thì sao?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いいですね。じゃ、これから{買|か}います。', ro: 'Ii desu ne. Ja, korekara kaimasu.', vi: 'Hay đấy. Vậy bây giờ mình đi mua.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mike sẽ mua gì?', options: ['Hoa', 'Sô-cô-la', 'Bánh kem', 'Thiệp'], correct: 1, why: 'Lan gợi ý チョコレートはどうですか, Mike đáp いいですね rồi これから{買|か}います. Hoa do Tanaka mua, bánh do Lan làm, thiệp không được nhắc tới.' },
        { q: 'Ai lo phần bánh kem?', options: ['Mike', 'Tanaka', 'Lan', 'Kim'], correct: 2, why: 'ケーキはわたしがつくります — người nói câu này là Lan.' },
        { q: 'Sinh nhật của ai?', options: ['Lan', 'Tanaka', 'Mike', 'Kim'], correct: 3, why: 'どようびはキムさんのたんじょうびですね.' },
      ],
    },
    {
      t: 'listen',
      id: 'b7-nghe-2',
      title: 'Bài nghe 2 — Quà của ai? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "**Ai** tặng cái đồng hồ, **ai** tặng cái cặp?". Ghi thành hai cặp.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キムさん、そのとけい、すてきですね。', ro: 'Kimu-san, sono tokei, suteki desu ne.', vi: 'Kim ơi, đồng hồ đó đẹp quá.' },
        { who: 'キム', voice: 'ja-nu', text: 'ありがとうございます。{母|はは}にもらいました。', ro: 'Arigatō gozaimasu. Haha ni moraimashita.', vi: 'Cảm ơn anh. Mẹ mình tặng.' },
        { who: 'たなか', voice: 'ja-nam', text: 'たんじょうびのプレゼントですか。', ro: 'Tanjōbi no purezento desu ka.', vi: 'Quà sinh nhật à?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、クリスマスのプレゼントです。たんじょうびのプレゼントはこのかばんでした。', ro: 'Iie, kurisumasu no purezento desu. Tanjōbi no purezento wa kono kaban deshita.', vi: 'Không, quà Giáng sinh. Quà sinh nhật là cái cặp này.' },
        { who: 'たなか', voice: 'ja-nam', text: 'そうですか。かばんもお{母|かあ}さんに？', ro: 'Sō desu ka. Kaban mo okāsan ni?', vi: 'Vậy à. Cặp cũng là mẹ tặng?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、かばんはあねがくれました。', ro: 'Iie, kaban wa ane ga kuremashita.', vi: 'Không, cặp là chị mình tặng.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Ai tặng Kim cái đồng hồ?', options: ['Chị gái', 'Tanaka', 'Bố', 'Mẹ'], correct: 3, why: 'とけい … {母|はは}にもらいました. Chị gái tặng cái cặp.' },
        { q: 'Cái cặp là quà dịp nào?', options: ['Giáng sinh', 'Sinh nhật', 'Ngày của Mẹ', 'Năm mới'], correct: 1, why: 'たんじょうびのプレゼントはこのかばんでした. Giáng sinh là đồng hồ.' },
        { q: 'Ai tặng Kim cái cặp?', options: ['Mẹ', 'Em gái', 'Chị gái', 'Bạn'], correct: 2, why: 'Tanaka đoán là mẹ, nhưng Kim nói いいえ、かばんはあねがくれました.' },
      ],
    },
    {
      t: 'listen',
      id: 'b7-nghe-3',
      title: 'Bài nghe 3 — Chuẩn bị tiệc tới đâu rồi? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Việc nào đã xong, việc nào chưa, ai làm?". Nghe **もう** và **まだ**.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'ランさん、もうケーキをつくりましたか。', ro: 'Ran-san, mō kēki o tsukurimashita ka.', vi: 'Lan ơi, bạn làm bánh chưa?' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい、もうつくりました。', ro: 'Hai, mō tsukurimashita.', vi: 'Rồi, mình làm rồi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'コーヒーとおちゃは？', ro: 'Kōhī to ocha wa?', vi: 'Còn cà phê và trà?' },
        { who: 'ラン', voice: 'ja-nu', text: 'まだです。これからコンビニへ{行|い}きます。', ro: 'Mada desu. Korekara konbini e ikimasu.', vi: 'Chưa. Bây giờ mình đi cửa hàng tiện lợi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、コーヒーはぼくが{買|か}います。', ro: 'Ja, kōhī wa boku ga kaimasu.', vi: 'Vậy cà phê để mình mua.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ありがとうございます。マイクさん、カードはもう{書|か}きましたか。', ro: 'Arigatō gozaimasu. Maiku-san, kādo wa mō kakimashita ka.', vi: 'Cảm ơn anh. Mike ơi, thiệp anh viết chưa?' },
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、まだです。こんばん{書|か}きます。', ro: 'Sumimasen, mada desu. Konban kakimasu.', vi: 'Xin lỗi, chưa. Tối nay mình viết.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Việc nào **đã xong**?', options: ['Mua cà phê', 'Viết thiệp', 'Mua trà', 'Làm bánh'], correct: 3, why: 'もうつくりました là bánh. Cà phê, trà và thiệp đều まだです.' },
        { q: 'Ai mua cà phê?', options: ['Lan', 'Kim', 'Mike', 'Tanaka'], correct: 2, why: 'コーヒーはぼくが{買|か}います — ぼく là Mike. Lan mua phần còn lại là trà.' },
        { q: 'Mike viết thiệp khi nào?', options: ['Tối nay', 'Bây giờ', 'Ngày mai', 'Đã viết rồi'], correct: 0, why: 'まだです。こんばん{書|か}きます. これから (bây giờ) là việc Lan đi cửa hàng.' },
      ],
    },
    {
      t: 'listen',
      id: 'b7-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn đưa quà cho cô giáo. **Tình huống B**: hôm nay là sinh nhật bạn cùng lớp.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: '{先生|せんせい}、これ、もらいます。', ro: 'Sensei, kore, moraimasu.', vi: 'Cô ơi, em lấy cái này.' },
        { who: 'A-2', voice: 'ja-nu', text: '{先生|せんせい}、これ、どうぞ。', ro: 'Sensei, kore, dōzo.', vi: 'Cô ơi, em biếu cô.' },
        { who: 'A-3', voice: 'ja-nu', text: '{先生|せんせい}、これ、ください。', ro: 'Sensei, kore, kudasai.', vi: 'Cô ơi, cho em cái này.' },
        { who: 'B-1', voice: 'ja-nam', text: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', vi: 'Cảm ơn vì bữa ăn.' },
        { who: 'B-2', voice: 'ja-nam', text: 'おかえりなさい。', ro: 'Okaerinasai.', vi: 'Bạn về rồi à.' },
        { who: 'B-3', voice: 'ja-nam', text: 'おめでとうございます。', ro: 'Omedetō gozaimasu.', vi: 'Chúc mừng bạn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (đưa quà cho cô giáo) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Đưa quà thì nói これ、どうぞ. もらいます là "em lấy", ください là xin người ta đưa cho mình.' },
        { q: 'Tình huống B (sinh nhật bạn) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Chúc mừng → おめでとうございます. ごちそうさまでした nói sau bữa ăn, おかえりなさい nói khi người nhà về.' },
      ],
    },
    {
      t: 'listen',
      id: 'b7-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'そのセーター、すてきですね。', ro: 'Sono sētā, suteki desu ne.', vi: 'Áo len đó đẹp quá.' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'もうしゅくだいを{出|だ}しましたか。', ro: 'Mō shukudai o dashimashita ka.', vi: 'Bạn nộp bài tập chưa?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'だれに{日本語|にほんご}をならいましたか。', ro: 'Dare ni Nihongo o naraimashita ka.', vi: 'Bạn học tiếng Nhật từ ai?' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'お{母|かあ}さんに{何|なに}をあげますか。', ro: 'Okāsan ni nani o agemasu ka.', vi: 'Bạn tặng mẹ gì?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: そのセーター、すてきですね。', options: ['はい、わかりました。これから{買|か}います。', 'ありがとうございます。あねがくれました。', 'おめでとうございます。どうぞ。'], correct: 1, why: 'Được khen thì cảm ơn rồi kể ai tặng. わかりました nhận lời dặn; おめでとうございます là chúc mừng.' },
        { q: 'Câu 2: もうしゅくだいを{出|だ}しましたか。', options: ['いいえ、もう{出|だ}しました。', 'はい、これから{出|だ}します。', 'いいえ、まだです。'], correct: 2, why: 'Chưa → まだです. もう{出|だ}しました là "nộp rồi" nên không đi với いいえ; これから{出|だ}します là chưa nộp nên không đi với はい.' },
        { q: 'Câu 3: だれに{日本語|にほんご}をならいましたか。', options: ['やまだ{先生|せんせい}にならいました。', '{大学|だいがく}でならいました。', '{子|こ}どもにおしえました。'], correct: 0, why: 'だれに hỏi người dạy. {大学|だいがく}で trả lời "ở đâu"; おしえました là "tôi đã dạy", ngược chiều.' },
        { q: 'Câu 4: お{母|かあ}さんに{何|なに}をあげますか。', options: ['{花|はな}をもらいました。', '{花|はな}をあげます。', '{母|はは}がくれます。'], correct: 1, why: 'Hỏi mình tặng gì → …をあげます. もらいました là mình nhận; くれます là mẹ cho mình.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b7-noi',
  kind: 'speaking',
  title: 'Nói: kể chuyện quà tặng và việc đã xong, chưa xong',
  goal: 'Đọc trôi 12 câu mẫu, rồi tự kể mình nhận gì từ ai, tặng ai cái gì, hôm nay đã làm xong những việc nào.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: âm **r** trong もらいます, くれます, かります; trường âm trong お**とう**さん, お**かあ**さん, いも**う**と; âm た／だ trong また／まだ.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": quà sinh nhật.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b7-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 7',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Âm r tiếng Nhật: đầu lưỡi chạm nhẹ vào lợi trên một cái, không rung, không cong lưỡi.',
      items: [
        { text: 'まだです。', ipa: 'mada desu', vi: 'Chưa.' },
        { text: 'はい、わかりました。', ipa: 'hai, wakarimashita', vi: 'Vâng, tôi hiểu rồi.' },
        { text: 'おめでとうございます。', ipa: 'omedetō gozaimasu', vi: 'Chúc mừng bạn.' },
        { text: '{母|はは}に{花|はな}をあげます。', ipa: 'haha ni hana o agemasu', vi: 'Tôi tặng mẹ hoa.' },
        { text: '{友|とも}だちがくれました。', ipa: 'tomodachi ga kuremashita', vi: 'Bạn tôi tặng tôi.' },
        { text: 'だれにもらいましたか。', ipa: 'dare ni moraimashita ka', vi: 'Bạn nhận từ ai?' },
        { text: 'もうしゅくだいを{出|だ}しましたか。', ipa: 'mō shukudai o dashimashita ka', vi: 'Bạn nộp bài tập chưa?' },
        { text: '{友|とも}だちにじしょをかりました。', ipa: 'tomodachi ni jisho o karimashita', vi: 'Tôi đã mượn từ điển của bạn.' },
        { text: 'お{父|とう}さんに{何|なに}をあげますか。', ipa: 'otōsan ni nani o agemasu ka', vi: 'Bạn tặng bố gì?' },
        { text: 'こんばん{母|はは}に{電話|でんわ}をかけます。', ipa: 'konban haha ni denwa o kakemasu', vi: 'Tối nay tôi gọi điện cho mẹ.' },
        { text: 'やまだ{先生|せんせい}に{日本語|にほんご}をならいます。', ipa: 'yamada sensei ni Nihongo o naraimasu', vi: 'Tôi học tiếng Nhật với cô Yamada.' },
        { text: 'たんじょうびにあねにセーターをもらいました。', ipa: 'tanjōbi ni ane ni sētā o moraimashita', vi: 'Sinh nhật tôi được chị tặng áo len.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**おとうさん** (bố) và **おとうと** (em trai): cả hai đều có tō kéo dài. Đọc ngắn thành ~~otosan~~ là mất một nhịp.',
        '**おかあさん**: đọc đủ o-ka-**a**-sa-n, 5 nhịp.',
        '**くれます** không phải "cư lê": âm u của く môi không tròn, rồi r chạm nhẹ: **ku-re-ma-s**.',
        '**かします ↔ かります**: し đọc như "shi", り đọc r nhẹ. Đọc r thành l kiểu Việt thì người Nhật vẫn hiểu, nhưng đừng rung lưỡi.',
        '**プレゼント**: tiếng Nhật chèn nguyên âm, đủ 5 nhịp **pu-re-ze-n-to**, đừng đọc như từ tiếng Anh.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về quà sinh nhật',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'たんじょうびはいつですか。', ro: 'Tanjōbi wa itsu desu ka.', vi: 'Sinh nhật em khi nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{9月|くがつ}{20日|はつか}です。', ro: 'Kugatsu hatsuka desu.', vi: 'Ngày 20 tháng 9 ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'たんじょうびに{何|なに}をもらいましたか。', ro: 'Tanjōbi ni nani o moraimashita ka.', vi: 'Sinh nhật em được tặng gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{母|はは}にセーターをもらいました。{友|とも}だちは{花|はな}をくれました。', ro: 'Haha ni sētā o moraimashita. Tomodachi wa hana o kuremashita.', vi: 'Em được mẹ tặng áo len. Bạn em tặng em hoa ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{母|はは}の{日|ひ}にお{母|かあ}さんに{何|なに}をあげますか。', ro: 'Haha no hi ni okāsan ni nani o agemasu ka.', vi: 'Ngày của Mẹ em tặng mẹ gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'カードをおくります。それから、{電話|でんわ}をかけます。', ro: 'Kādo o okurimasu. Sorekara, denwa o kakemasu.', vi: 'Em gửi thiệp. Sau đó em gọi điện ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'もうカードを{買|か}いましたか。', ro: 'Mō kādo o kaimashita ka.', vi: 'Em mua thiệp chưa?' },
        { who: 'Thí sinh', role: 'candidate', text: 'いいえ、まだです。しゅうまつに{買|か}います。', ro: 'Iie, mada desu. Shūmatsu ni kaimasu.', vi: 'Dạ chưa ạ. Cuối tuần em mua.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Được hỏi **もらいましたか** thì trả lời bằng **もらいました**; hỏi **くれましたか** thì trả lời bằng **くれました**. Bám theo động từ của câu hỏi là ít sai nhất.',
        'Trả lời もう〜ましたか: **はい、もう〜ました** hoặc **いいえ、まだです** + một câu nói khi nào làm.',
        'Nói về bố mẹ mình với giám khảo: **{父|ちち}・{母|はは}**, không dùng お{父|とう}さん・お{母|かあ}さん.',
        'Chưa nhận quà gì cũng nói được: **{何|なに}ももらいませんでした**.',
      ],
    },
    {
      t: 'speak',
      id: 'b7-noi-ghi-am',
      part: '1',
      questions: [
        'たんじょうびに なにを もらいましたか。',
        'だれが くれましたか。',
        'ははのひに なにを あげますか。',
        'よく だれに でんわを かけますか。',
        'もう ひるごはんを たべましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b7-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 7 — dịch, chọn động từ cho – nhận, ghép câu, đọc hiểu',
  goal: 'Tự viết câu cho – nhận đúng góc nhìn, câu hỏi đáp もう〜ましたか; đọc hiểu một bài ngắn kể về quà sinh nhật.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ kana hay chữ Hán đều được).',
        '**Trắc nghiệm** 12 câu: あげます／もらいます／くれます, かします／かります, trợ từ に／を／が, もう／まだ.',
        '**Ghép câu** 6 câu và **đọc hiểu** nhật ký "Quà sinh nhật" của Lan.',
      ],
    },
    {
      t: 'quiz',
      id: 'b7-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N1 に N2 を あげます · N1 に／から N2 を もらいます · N が N2 を くれます · 人 に V ます · もう V ました · まだです',
      items: [
        { q: 'Tôi tặng mẹ hoa.', answers: ans('{母|はは}に{花|はな}をあげます。', 'わたしは{母|はは}に{花|はな}をあげます。', '{花|はな}を{母|はは}にあげます。'), hint: '母, 花, あげます' },
        { q: 'Tôi đã nhận được thiệp từ bạn.', answers: ans('{友|とも}だちにカードをもらいました。', '{友|とも}だちからカードをもらいました。', 'わたしは{友|とも}だちにカードをもらいました。', 'わたしは{友|とも}だちからカードをもらいました。'), hint: '友だち, カード, もらいました' },
        { q: 'Anh Tanaka tặng tôi hoa. (dùng くれました)', answers: ans('たなかさんは{花|はな}をくれました。', 'たなかさんが{花|はな}をくれました。', 'たなかさんはわたしに{花|はな}をくれました。', 'たなかさんがわたしに{花|はな}をくれました。'), hint: 'たなかさん, 花, くれました', why: 'Người nhận là tôi nên không dùng あげました. わたしに có thể bỏ.' },
        { q: 'Ai tặng bạn cái ô này? (dùng くれました)', answers: ans('だれがこのかさをくれましたか。', 'このかさはだれがくれましたか。', 'だれがかさをくれましたか。'), hint: 'だれが, このかさ, くれました', why: 'Từ để hỏi làm chủ ngữ → だれが.' },
        { q: 'Tôi cho em gái mượn từ điển.', answers: ans('いもうとにじしょをかしました。', 'いもうとにじしょをかします。', 'わたしはいもうとにじしょをかしました。'), hint: 'いもうと, じしょ, かします' },
        { q: 'Tôi đã mượn ô của bạn.', answers: ans('{友|とも}だちにかさをかりました。', '{友|とも}だちからかさをかりました。', 'わたしは{友|とも}だちにかさをかりました。', '{友|とも}だちのかさをかりました。'), hint: '友だち, かさ, かりました' },
        { q: 'Tôi học tiếng Nhật với cô Yamada. (dùng ならいます)', answers: ans('やまだ{先生|せんせい}に{日本語|にほんご}をならいます。', 'やまだ{先生|せんせい}から{日本語|にほんご}をならいます。', 'わたしはやまだ{先生|せんせい}に{日本語|にほんご}をならいます。'), hint: 'やまだ先生, 日本語, ならいます' },
        { q: 'Tối nay tôi gọi điện cho bố.', answers: ans('こんばん{父|ちち}に{電話|でんわ}をかけます。', 'こんばん{父|ちち}に{電話|でんわ}します。', 'こんばん、わたしは{父|ちち}に{電話|でんわ}をかけます。'), hint: 'こんばん, 父, 電話, かけます' },
        { q: 'Bạn đã nộp bài tập chưa?', answers: ans('もうしゅくだいを{出|だ}しましたか。', 'しゅくだいをもう{出|だ}しましたか。', 'しゅくだいはもう{出|だ}しましたか。'), hint: 'もう, しゅくだい, 出しました' },
        { q: 'Chưa. Bây giờ tôi nộp.', answers: ans('いいえ、まだです。これから{出|だ}します。', 'まだです。これから{出|だ}します。'), hint: 'まだです, これから, 出します' },
        { q: 'Bố của Lan là bác sĩ.', answers: ans('ランさんのお{父|とう}さんはいしゃです。'), hint: 'ランさん, お父さん, いしゃ', why: 'Bố của người khác → お{父|とう}さん, không dùng {父|ちち}.' },
        { q: 'Tôi đã nhận được email từ công ty.', answers: ans('{会社|かいしゃ}からメールをもらいました。', 'わたしは{会社|かいしゃ}からメールをもらいました。', '{会社|かいしゃ}からメールが{来|き}ました。'), hint: '会社, メール, もらいました', why: 'Tổ chức → から. メールが{来|き}ました (có email tới) cũng là cách nói tự nhiên.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-bt-chon',
      title: 'Chọn từ / trợ từ đúng',
      items: [
        { q: 'Bạn tôi cho tôi cái cặp: {友|とも}だちはかばんを ___。', options: ['あげました', 'もらいました', 'かりました', 'くれました'], correct: 3, why: 'Người khác cho tôi, chủ ngữ là người cho → くれました. もらいました thì tôi phải là chủ ngữ; かりました là mượn.' },
        { q: 'わたしはあに ___ シャツをもらいました。', options: ['に', 'を', 'が', 'で'], correct: 0, why: 'Người cho trong câu もらいます → に (hoặc から).' },
        { q: 'だれ ___ この{花|はな}をくれましたか。', options: ['は', 'に', 'が', 'を'], correct: 2, why: 'Từ để hỏi làm chủ ngữ → が. だれに thì đi với もらいましたか.' },
        { q: '"Tôi cho Mike mượn tiền": マイクさんにお{金|かね}を ___。', options: ['かりました', 'かしました', 'もらいました', 'ならいました'], correct: 1, why: 'Cho mượn → かしました. かりました là mượn của Mike, もらいました là nhận của Mike.' },
        { q: 'Kể với cô giáo về bố mình: ___ はかいしゃいんです。', options: ['お{父|とう}さん', 'おとうと', '{父|ちち}', 'おにいさん'], correct: 2, why: 'Bố mình, nói với người ngoài → {父|ちち}. おとうと là em trai.' },
        { q: '「もうかえりましたか。」「いいえ、___。」', options: ['まだです', 'もうです', 'またです', 'まだかえりました'], correct: 0, why: 'Chưa → まだです. また là "lại"; まだ không đi với ました ở đây.' },
        { q: 'これから{友|とも}だちにメールを ___。', options: ['おくりました', 'おくります', 'もらいました', 'おくりませんでした'], correct: 1, why: 'これから = bây giờ sẽ → ～ます. Ba câu còn lại đều nói việc đã qua.' },
        { q: 'たなかさんはいもうと（em gái tôi）に{本|ほん}を ___。', options: ['もらいますか', 'かります', 'ならいました', 'くれました'], correct: 3, why: 'Người khác cho người nhà tôi → くれました. Ba từ còn lại đổi hẳn chiều hoặc nghĩa câu.' },
        { q: '{学校|がっこう} ___ メールをもらいました。', options: ['から', 'が', 'を', 'へ'], correct: 0, why: 'Nguồn là trường học → から.' },
        { q: 'Bạn được khen áo đẹp. Bạn đáp:', options: ['おめでとうございます。{母|はは}にあげました。', 'だいじょうぶです。{母|はは}がかしました。', 'ありがとうございます。{母|はは}にもらいました。', 'どういたしまして。{母|はは}のです。'], correct: 2, why: 'Được khen thì cảm ơn. おめでとうございます là chúc mừng, だいじょうぶです là "không sao", どういたしまして đáp lại lời cảm ơn.' },
        { q: '"Lan tặng Kim sô-cô-la" (người kể là Mike): ランさんはキムさんにチョコレートを ___。', options: ['くれました', 'あげました', 'もらいました', 'かりました'], correct: 1, why: 'Giữa hai người khác với nhau → あげました. もらいました thì thành Lan là người nhận.' },
        { q: '"Tôi không ăn **nữa**":', options: ['まだ{食|た}べます。', 'もう{食|た}べました。', 'また{食|た}べます。', 'もう{食|た}べません。'], correct: 3, why: 'もう + ません = không … nữa. もう{食|た}べました = ăn rồi, まだ{食|た}べます = vẫn còn ăn, また{食|た}べます = lại ăn.' },
      ],
    },
    {
      t: 'build',
      id: 'b7-bt-ghep',
      title: 'Ghép câu — quà và việc đã xong',
      items: [
        { vi: 'Sinh nhật tôi được chị tặng áo len.', chips: ['たんじょうびに', 'あねに', 'セーターを', 'もらいました。', 'くれました。'], answer: ['たんじょうびに', 'あねに', 'セーターを', 'もらいました。'], alt: [['あねに', 'たんじょうびに', 'セーターを', 'もらいました。'], ['たんじょうびに', 'セーターを', 'あねに', 'もらいました。']], ro: 'Tanjōbi ni ane ni sētā o moraimashita.' },
        { vi: 'Bạn tặng bố gì?', chips: ['お{父|とう}さんに', '{何|なに}', 'を', 'あげますか。', 'くれますか。'], answer: ['お{父|とう}さんに', '{何|なに}', 'を', 'あげますか。'], ro: 'Otōsan ni nani o agemasu ka.' },
        { vi: 'Tôi gửi ảnh cho em gái.', chips: ['いもうと', 'に', 'しゃしんを', 'おくります。', 'が'], answer: ['いもうと', 'に', 'しゃしんを', 'おくります。'], alt: [['しゃしんを', 'いもうと', 'に', 'おくります。']], ro: 'Imōto ni shashin o okurimasu.' },
        { vi: 'Tôi mua vé rồi.', chips: ['もう', 'きっぷを', '{買|か}いました。', 'まだ'], answer: ['もう', 'きっぷを', '{買|か}いました。'], alt: [['きっぷを', 'もう', '{買|か}いました。']], ro: 'Mō kippu o kaimashita.' },
        { vi: 'Mẹ tôi tặng tôi cái đồng hồ này.', chips: ['{母|はは}が', 'この', 'とけいを', 'くれました。', 'もらいました。'], answer: ['{母|はは}が', 'この', 'とけいを', 'くれました。'], alt: [['この', 'とけいを', '{母|はは}が', 'くれました。']], ro: 'Haha ga kono tokei o kuremashita.' },
        { vi: 'Tôi dạy trẻ con tiếng Anh.', chips: ['{子|こ}どもに', 'えいごを', 'おしえます。', 'ならいます。'], answer: ['{子|こ}どもに', 'えいごを', 'おしえます。'], alt: [['えいごを', '{子|こ}どもに', 'おしえます。']], ro: 'Kodomo ni eigo o oshiemasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — たんじょうびのプレゼント (Quà sinh nhật)',
      intro: 'Lan viết nhật ký hôm sau sinh nhật. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'きのうはわたしのたんじょうびでした。{友|とも}だちにプレゼントをもらいました。キムさんはチョコレートをくれました。たなかさんは{花|はな}をくれました。マイクさんにカードをもらいました。' },
        { label: '2', text: 'ばん、りょうでパーティーをしました。キムさんがケーキをつくりました。みんなでケーキを{食|た}べました。それから、しゃしんをとりました。' },
        { label: '3', text: '{父|ちち}と{母|はは}にセーターをもらいました。いもうとはベトナム{語|ご}でてがみをくれました。わたしはけさ{母|はは}に{電話|でんわ}をかけました。{父|ちち}といもうとにも{話|はな}しました。' },
        { label: '4', text: '{来月|らいげつ}はいもうとのたんじょうびです。いもうとに{日本語|にほんご}のまんがをあげます。まんがはもう{買|か}いました。カードはまだです。これから{書|か}きます。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Hôm qua là sinh nhật tôi. Tôi nhận được quà từ bạn bè. Kim tặng tôi sô-cô-la. Anh Tanaka tặng tôi hoa. Tôi nhận được thiệp từ Mike.',
        '**2**: Buổi tối, chúng tôi tổ chức tiệc ở ký túc xá. Kim làm bánh kem. Mọi người cùng ăn bánh. Sau đó chúng tôi chụp ảnh.',
        '**3**: Tôi được bố mẹ tặng áo len. Em gái viết thư cho tôi bằng tiếng Việt. Sáng nay tôi đã gọi điện cho mẹ. Tôi cũng nói chuyện với bố và em gái.',
        '**4**: Tháng sau là sinh nhật em gái tôi. Tôi sẽ tặng em truyện tranh tiếng Nhật. Truyện thì tôi mua rồi. Thiệp thì chưa. Bây giờ tôi viết.',
        'Để ý: **〜にも** = cũng (cho, với) ~. も đứng sau に, không thay に (khác với を và は).',
      ],
    },
    {
      t: 'mcq',
      id: 'b7-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Lan nhận sô-cô-la từ ai?', options: ['Kim', 'Tanaka', 'Mike', 'Em gái'], correct: 0, why: 'キムさんはチョコレートをくれました. Tanaka tặng hoa, Mike tặng thiệp, em gái gửi thư.' },
        { q: 'Ai làm bánh kem?', options: ['Lan', 'Kim', 'Mẹ Lan', 'Mọi người cùng làm'], correct: 1, why: 'キムさんがケーキをつくりました. Mọi người cùng **ăn** bánh (みんなで{食|た}べました), không cùng làm.' },
        { q: 'Bố mẹ tặng Lan gì?', options: ['Thư', 'Hoa', 'Áo len', 'Truyện tranh'], correct: 2, why: '{父|ちち}と{母|はは}にセーターをもらいました. Thư là của em gái, truyện tranh là quà Lan định tặng em.' },
        { q: 'Sáng nay Lan làm gì?', options: ['Viết thư cho em gái', 'Mua truyện tranh', 'Chụp ảnh với bạn', 'Gọi điện cho mẹ'], correct: 3, why: 'けさ{母|はは}に{電話|でんわ}をかけました. Chụp ảnh là tối hôm qua; truyện đã mua nhưng bài không nói là sáng nay.' },
        { q: 'Việc nào Lan **chưa** làm?', options: ['Mua truyện tranh', 'Gọi điện cho mẹ', 'Viết thiệp', 'Ăn bánh kem'], correct: 2, why: 'カードはまだです。これから{書|か}きます. Truyện tranh thì もう{買|か}いました.' },
      ],
    },
  ],
};

export const BAI_7: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
