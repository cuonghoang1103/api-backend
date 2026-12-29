/**
 * KHOÁ JP · Bài 15 — Thể て ②: ～てもいいです(か), ～てはいけません, だめです, N でもいいです, ～く／～に + V (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc, đề kiểm tra).
 * Nối tiếp Bài 14 (thể て) và Bài 11 (も): thêm も いい, は いけません sau thể て.
 * Bài cuối CHẶNG 3 ⇒ có thêm mục b15-kiem-tra (kiểm tra Bài 11–15).
 * ～ないでください để Bài 17; ～できません để Bài 18.
 *
 * Chữ viết: từ bài này không thêm chữ N5 mới, ôn chữ cũ trong từ ghép ({飲食|いんしょく}, {外出|がいしゅつ});
 * chữ N4 gặp trong từ của bài (使, 止) ghi rõ "nhận mặt là đủ".
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん (chủ nhà trọ), うけつけ, てんいん (nam, vai b).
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
  id: 'b15-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: つかっても いいですか・しゃしんを とっては いけません・今から テストです',
  goal: 'Xin phép trước khi làm, hiểu điều gì được và điều gì cấm ở nhà trọ, bảo tàng, phòng thi, và đáp lại cho lịch sự.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 15 — hôm nay học gì',
      items: [
        '**V ても いいです** = được phép V · **V ても いいですか** = tôi V có được không ạ?',
        '**V ては いけません** = không được V (quy định, lệnh cấm).',
        '**だめです** = không được, câu ngắn hay nghe trong lời nói.',
        '**N でも いいですか** = N cũng được chứ? (dùng thứ khác thay thế).',
        'Cả bài chỉ cần **thể て** của Bài 14, rồi gắn thêm も いい hoặc は いけません.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 15 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Mike dọn tới nhà trọ', 'Hỏi được dùng gì, giặt đồ tới mấy giờ, hút thuốc ở đâu.', '～てもいいですか, ～まではいいです'],
        ['2. Lan vào bảo tàng', 'Xin chụp ảnh, xin tờ giới thiệu, hiểu lời từ chối.', '～てはいけません, どうぞ'],
        ['3. Trước giờ kiểm tra', 'Hiểu quy định phòng thi, xin mượn đồ, xin ra ngoài.', 'だめです, {出|で}てもいいですか'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: **～てもいい** ghép từ ba mảnh: làm (て) + **cũng** (も) + **được** (いい), gần giống "làm **cũng được**" của tiếng Việt. Còn **～てはいけません** là "làm **thì** không ổn". Hiểu từng mảnh rồi thì không cần học thuộc lòng cả khối.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Nhà trọ mới: つかってもいいですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike vừa chuyển tới nhà trọ của ông Suzuki. Ông dẫn Mike đi xem bếp và nói các quy định trong nhà.',
    },
    {
      t: 'dialogue',
      title: 'Trong bếp nhà trọ',
      lines: [
        { who: 'すずき', role: 'b', text: 'ここがだいどころです。', ro: 'Koko ga daidokoro desu.', vi: 'Đây là bếp.' },
        { who: 'マイク', role: 'b', text: 'このれいぞうこをつかってもいいですか。', ro: 'Kono reizōko o tsukatte mo ii desu ka.', vi: 'Cháu dùng tủ lạnh này được không ạ?' },
        { who: 'すずき', role: 'b', text: 'ええ、いいですよ。どうぞ、つかってください。', ro: 'Ē, ii desu yo. Dōzo, tsukatte kudasai.', vi: 'Ừ, được chứ. Cháu cứ dùng.' },
        { who: 'マイク', role: 'b', text: 'よる、せんたくしてもいいですか。', ro: 'Yoru, sentaku shite mo ii desu ka.', vi: 'Buổi tối cháu giặt đồ được không ạ?' },
        { who: 'すずき', role: 'b', text: '{10時|じゅうじ}まではいいです。{10時|じゅうじ}からはだめです。うるさいですから。', ro: 'Jūji made wa ii desu. Jūji kara wa dame desu. Urusai desu kara.', vi: 'Tới 10 giờ thì được. Từ 10 giờ thì không. Vì ồn.' },
        { who: 'マイク', role: 'b', text: '{分|わ}かりました。へやでたばこをすってもいいですか。', ro: 'Wakarimashita. Heya de tabako o sutte mo ii desu ka.', vi: 'Vâng ạ. Hút thuốc trong phòng được không ạ?' },
        { who: 'すずき', role: 'b', text: 'いいえ、うちの{中|なか}ですってはいけません。{外|そと}でおねがいします。', ro: 'Iie, uchi no naka de sutte wa ikemasen. Soto de onegaishimasu.', vi: 'Không, không được hút trong nhà. Cháu ra ngoài giúp bác.' },
        { who: 'マイク', role: 'b', text: 'はい。ぼくはすいませんが、{友|とも}だちに{言|い}います。', ro: 'Hai. Boku wa suimasen ga, tomodachi ni iimasu.', vi: 'Vâng. Cháu không hút, nhưng cháu sẽ nói với bạn cháu.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**つかってもいいですか**: つかいます → つかって + もいいですか.',
        'Đáp cho phép: **ええ、いいですよ** hoặc **どうぞ**. Thêm つかってください thì thành lời mời, nghe thân thiện.',
        '**{10時|じゅうじ}まではいいです** ／ **{10時|じゅうじ}からはだめです**: は đặt sau まで, から để đối chiếu hai khoảng "được" và "không".',
        '**だめです** = không được. Nói với khách thì hơi thẳng, nhưng chủ nhà nói quy định thì bình thường.',
        '**すいません** ở câu cuối là phủ định của すいます (không hút). Người Nhật cũng nói **すいません** thay cho すみません (xin lỗi). Nghe câu mà đoán.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'このれいぞうこをつかってもいいですか。', ro: 'Kono reizōko o tsukatte mo ii desu ka.', vi: 'Tôi dùng tủ lạnh này được không?' },
        { en: 'ええ、いいですよ。', ro: 'Ē, ii desu yo.', vi: 'Vâng, được.' },
        { en: '{10時|じゅうじ}まではいいです。', ro: 'Jūji made wa ii desu.', vi: 'Tới 10 giờ thì được.' },
        { en: 'うちの{中|なか}でたばこをすってはいけません。', ro: 'Uchi no naka de tabako o sutte wa ikemasen.', vi: 'Không được hút thuốc trong nhà.' },
        { en: 'うるさいですから、だめです。', ro: 'Urusai desu kara, dame desu.', vi: 'Vì ồn nên không được.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Ở bảo tàng: しゃしんをとってもいいですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan tới bảo tàng mỹ thuật. Trước khi vào, Lan hỏi quầy tiếp tân những việc được làm.',
    },
    {
      t: 'dialogue',
      title: 'Quầy tiếp tân bảo tàng',
      lines: [
        { who: 'ラン', role: 'a', text: 'すみません、{中|なか}でしゃしんをとってもいいですか。', ro: 'Sumimasen, naka de shashin o totte mo ii desu ka.', vi: 'Xin lỗi, bên trong có được chụp ảnh không ạ?' },
        { who: 'うけつけ', role: 'b', text: 'すみません。{中|なか}ではとってはいけません。ロビーではいいですよ。', ro: 'Sumimasen. Naka dewa totte wa ikemasen. Robī dewa ii desu yo.', vi: 'Xin lỗi quý khách. Bên trong thì không được chụp. Ở sảnh thì được ạ.' },
        { who: 'ラン', role: 'a', text: '{分|わ}かりました。このパンフレットをもらってもいいですか。', ro: 'Wakarimashita. Kono panfuretto o moratte mo ii desu ka.', vi: 'Vâng ạ. Tôi lấy tờ giới thiệu này được không?' },
        { who: 'うけつけ', role: 'b', text: 'はい、どうぞ。ただです。', ro: 'Hai, dōzo. Tada desu.', vi: 'Vâng, mời chị. Miễn phí ạ.' },
        { who: 'ラン', role: 'a', text: 'このかばんはもって{入|はい}ってもいいですか。', ro: 'Kono kaban wa motte haitte mo ii desu ka.', vi: 'Cái túi này tôi mang vào được không?' },
        { who: 'うけつけ', role: 'b', text: '{大|おお}きいかばんは、あちらのコインロッカーに{入|い}れてください。', ro: 'Ōkii kaban wa, achira no koinrokkā ni irete kudasai.', vi: 'Túi lớn thì chị cất vào tủ gửi đồ đằng kia giúp ạ.' },
        { who: 'ラン', role: 'a', text: 'はい。ありがとうございます。', ro: 'Hai. Arigatō gozaimasu.', vi: 'Vâng. Cảm ơn anh.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{中|なか}では** = ở bên trong **thì**. で + は, giống "ở đây **thì** không được". Nói nơi nào cấm, nơi nào được đều dùng **では**.',
        'Nhân viên mở đầu bằng **すみません** trước khi nói không được. Từ chối kiểu Nhật luôn có câu đệm.',
        '**もらってもいいですか** = tôi xin … được không. Lịch sự hơn ください.',
        '**ただ** = miễn phí.',
        '**もって{入|はい}ります** = cầm theo khi vào. Cùng kiểu với もって{行|い}きます ở Bài 14.',
        '**～に{入|い}れます** (いれます) = cho **vào**, cất vào. Khác **{入|はい}ります** (はいります) = tự mình đi vào.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{中|なか}でしゃしんをとってもいいですか。', ro: 'Naka de shashin o totte mo ii desu ka.', vi: 'Bên trong có được chụp ảnh không?' },
        { en: '{中|なか}ではとってはいけません。', ro: 'Naka dewa totte wa ikemasen.', vi: 'Bên trong thì không được chụp.' },
        { en: 'このパンフレットをもらってもいいですか。', ro: 'Kono panfuretto o moratte mo ii desu ka.', vi: 'Tôi lấy tờ giới thiệu này được không?' },
        { en: 'はい、どうぞ。', ro: 'Hai, dōzo.', vi: 'Vâng, mời anh/chị.' },
        { en: 'かばんはコインロッカーに{入|い}れてください。', ro: 'Kaban wa koinrokkā ni irete kudasai.', vi: 'Hãy cất túi vào tủ gửi đồ.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Phòng kiểm tra: {今|いま}からテストです' },
    {
      t: 'p',
      text: '**Bối cảnh.** Cô Yamada chuẩn bị phát bài kiểm tra. Học viên hỏi những điều chưa rõ.',
    },
    {
      t: 'dialogue',
      title: 'Trước giờ kiểm tra',
      lines: [
        { who: 'やまだ先生', role: 'c', text: '{今|いま}からテストです。{本|ほん}とノートをかばんに{入|い}れてください。', ro: 'Ima kara tesuto desu. Hon to nōto o kaban ni irete kudasai.', vi: 'Bây giờ kiểm tra nhé. Các em cất sách vở vào cặp.' },
        { who: 'キム', role: 'c', text: '{先生|せんせい}、じしょを{見|み}てもいいですか。', ro: 'Sensei, jisho o mite mo ii desu ka.', vi: 'Cô ơi, em xem từ điển được không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'いいえ、{見|み}てはいけません。スマホもだめですよ。', ro: 'Iie, mite wa ikemasen. Sumaho mo dame desu yo.', vi: 'Không, không được xem. Điện thoại cũng không được đâu.' },
        { who: 'マイク', role: 'b', text: 'ボールペンで{書|か}いてもいいですか。', ro: 'Bōrupen de kaite mo ii desu ka.', vi: 'Em viết bằng bút bi được không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'ええ、ボールペンでもいいですよ。', ro: 'Ē, bōrupen demo ii desu yo.', vi: 'Được, bút bi cũng được.' },
        { who: 'ラン', role: 'a', text: '{先生|せんせい}、けしゴムをわすれました。キムさんにかりてもいいですか。', ro: 'Sensei, keshigomu o wasuremashita. Kimu-san ni karite mo ii desu ka.', vi: 'Cô ơi, em quên cục tẩy. Em mượn Kim được không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'ええ、{今|いま}かりてください。じゃ、はじめましょう。', ro: 'Ē, ima karite kudasai. Ja, hajimemashō.', vi: 'Được, em mượn ngay đi. Vậy bắt đầu nhé.' },
        { who: 'マイク', role: 'b', text: '{先生|せんせい}、おわりました。{外|そと}へ{出|で}てもいいですか。', ro: 'Sensei, owarimashita. Soto e dete mo ii desu ka.', vi: 'Cô ơi, em làm xong rồi. Em ra ngoài được không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'はい。しずかに{出|で}てください。', ro: 'Hai. Shizuka ni dete kudasai.', vi: 'Được. Em ra khẽ thôi nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**ボールペンでもいいですよ** = bút bi **cũng được**. Danh từ + **でもいい**: không phải thứ chính nhưng chấp nhận.',
        '**スマホもだめです**: đã nói {見|み}てはいけません rồi, câu sau chỉ cần もだめです.',
        '**かりてもいいですか**: かります nhóm II → かり**て**.',
        '**しずかに**{出|で}ます: tính từ な + **に** thành phó từ "một cách yên lặng". Đứng trước động từ thì dùng に, không dùng な.',
        '**わすれました** ở đây là "quên mang".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'じしょを{見|み}てもいいですか。', ro: 'Jisho o mite mo ii desu ka.', vi: 'Tôi xem từ điển được không?' },
        { en: 'いいえ、{見|み}てはいけません。', ro: 'Iie, mite wa ikemasen.', vi: 'Không, không được xem.' },
        { en: 'ボールペンでもいいです。', ro: 'Bōrupen demo ii desu.', vi: 'Bút bi cũng được.' },
        { en: '{外|そと}へ{出|で}てもいいですか。', ro: 'Soto e dete mo ii desu ka.', vi: 'Tôi ra ngoài được không?' },
        { en: 'しずかに{出|で}てください。', ro: 'Shizuka ni dete kudasai.', vi: 'Hãy ra khẽ thôi.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Bỏ mất も: ~~つかっていいですか~~ là lối nói thân mật; với người mới gặp hãy nói đủ **つかってもいいですか**.',
        'Gắn もいい vào dạng ます: ~~つかいますもいいですか~~ → **つかってもいいですか**.',
        'Từ chối thẳng với khách, thầy cô: ~~いいえ、だめです~~ → **すみません、ちょっと……**.',
        'Đáp はい、いいです khi được **mời** thêm trà: nghe thành từ chối. Nhận thì nói **はい、おねがいします**.',
        'Đọc は trong ては là "ha": ~~tabete ha~~ → **tabete wa**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b15-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: việc hay phải xin phép, trong nhà trọ, nơi công cộng, phòng thi, câu cho phép và cấm',
  goal: 'Nhớ 45 từ: động từ hay đi với てもいいですか, đồ đạc và chỗ trong nhà trọ, chữ trên biển báo, từ dùng khi kiểm tra, câu cho phép và từ chối.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **việc hay phải xin phép**, **trong nhà trọ**, **nơi công cộng**, **phòng kiểm tra**, **được hay không**.',
        'Với động từ mới, học luôn thể て và thử ghép: すいます → すって → すって**もいいですか**.',
        'Bài này có hai cặp **viết giống nhau nhưng khác nhóm**: おきます (thức dậy, nhóm II) và おきます (đặt, nhóm I); {来|き}ます và きます (mặc).',
      ],
    },
    { t: 'h', text: '1. Việc hay phải xin phép' },
    {
      t: 'vocab',
      items: [
        { w: 'すいます', pos: 'động từ nhóm I', ipa: 'suimasu', vi: 'hút (thuốc), hít', ex: 'ここでたばこをすってもいいですか。', exRo: 'Koko de tabako o sutte mo ii desu ka.', exVi: 'Tôi hút thuốc ở đây được không?', more: 'Thể て: **すって**. Chữ Hán 吸.' },
        { w: 'さわります', pos: 'động từ nhóm I', ipa: 'sawarimasu', vi: 'sờ, chạm vào', ex: 'えにさわってはいけません。', exRo: 'E ni sawatte wa ikemasen.', exVi: 'Không được chạm vào tranh.', more: 'Thể て: **さわって**. Chạm vào đâu: ～**に**.' },
        { w: 'おきます', pos: 'động từ nhóm I', ipa: 'okimasu', vi: 'đặt, để', ex: 'かばんをここにおいてもいいですか。', exRo: 'Kaban o koko ni oite mo ii desu ka.', exVi: 'Tôi để túi ở đây được không?', more: 'Thể て: **おいて**. ⚠️ おきます (thức dậy) là nhóm II → おきて.' },
        { w: '{入|い}れます', pos: 'động từ nhóm II', ipa: 'iremasu', vi: 'cho vào, cất vào', ex: 'にもつをはこに{入|い}れました。', exRo: 'Nimotsu o hako ni iremashita.', exVi: 'Tôi đã cho đồ vào hộp.', more: 'Đọc **いれます**. Thể て: {入|い}れて (いれて). Khác {入|はい}ります (はいります).' },
        { w: 'すてます', pos: 'động từ nhóm II', ipa: 'sutemasu', vi: 'vứt, bỏ đi', ex: 'ごみをすててください。', exRo: 'Gomi o sutete kudasai.', exVi: 'Hãy vứt rác.', more: 'Thể て: **すてて**. Vứt vào đâu: ～**に**.' },
        { w: 'あびます', pos: 'động từ nhóm II', ipa: 'abimasu', vi: 'tắm (vòi sen)', ex: 'あさ、シャワーをあびます。', exRo: 'Asa, shawā o abimasu.', exVi: 'Buổi sáng tôi tắm vòi sen.', more: 'Thể て: **あびて**. Âm i nhưng là nhóm II.' },
        { w: 'きます', pos: 'động từ nhóm II', ipa: 'kimasu', vi: 'mặc (áo)', ex: 'このシャツをきてもいいですか。', exRo: 'Kono shatsu o kite mo ii desu ka.', exVi: 'Tôi mặc thử áo này được không?', more: 'Thể て: **きて**. Chữ Hán 着. Trùng âm với {来|き}ます.' },
        { w: 'はきます', pos: 'động từ nhóm I', ipa: 'hakimasu', vi: 'mặc (quần, váy), đi (giày)', ex: '{新|あたら}しいくつをはきました。', exRo: 'Atarashii kutsu o hakimashita.', exVi: 'Tôi đã đi giày mới.', more: 'Thể て: **はいて**. Từ thắt lưng trở xuống thì dùng はきます.' },
        { w: 'ひきます', pos: 'động từ nhóm I', ipa: 'hikimasu', vi: 'chơi (đàn)', ex: 'よるピアノをひいてはいけません。', exRo: 'Yoru piano o hiite wa ikemasen.', exVi: 'Không được chơi piano ban đêm.', more: 'Thể て: **ひいて**. Đàn dây, đàn phím.' },
        { w: 'せんたくします', pos: 'động từ nhóm III', ipa: 'sentaku shimasu', vi: 'giặt đồ', ex: 'にちようびにせんたくします。', exRo: 'Nichiyōbi ni sentaku shimasu.', exVi: 'Tôi giặt đồ vào Chủ nhật.', more: 'Danh từ: せんたく. Chữ Hán 洗濯 (TẨY TRẠC).' },
      ],
    },
    { t: 'h', text: '2. Trong nhà trọ' },
    {
      t: 'vocab',
      items: [
        { w: 'だいどころ', pos: 'danh từ', ipa: 'daidokoro', vi: 'bếp, nhà bếp', ex: 'だいどころでりょうりをしています。', exRo: 'Daidokoro de ryōri o shite imasu.', exVi: 'Tôi đang nấu ăn trong bếp.', more: 'Chữ Hán 台所 (ĐÀI SỞ).' },
        { w: 'おふろ', pos: 'danh từ', ipa: 'ofuro', vi: 'bồn tắm, việc tắm bồn', ex: 'おふろに{入|はい}ってもいいですか。', exRo: 'Ofuro ni haitte mo ii desu ka.', exVi: 'Tôi đi tắm được không?', more: 'おふろ**に{入|はい}ります**. Vòi sen thì シャワー**をあびます**.' },
        { w: 'シャワー', pos: 'danh từ', ipa: 'shawā', vi: 'vòi sen', ex: 'シャワーは{12時|じゅうにじ}までです。', exRo: 'Shawā wa jūniji made desu.', exVi: 'Vòi sen dùng được tới 12 giờ.', more: 'Tiếng Anh *shower*.' },
        { w: 'せんたくき', pos: 'danh từ', ipa: 'sentakuki', vi: 'máy giặt', ex: 'せんたくきをつかってもいいですか。', exRo: 'Sentakuki o tsukatte mo ii desu ka.', exVi: 'Tôi dùng máy giặt được không?', more: 'Cũng đọc せんたっき.' },
        { w: 'ごみ', pos: 'danh từ', ipa: 'gomi', vi: 'rác', ex: 'ごみはげつようびに{出|だ}してください。', exRo: 'Gomi wa getsuyōbi ni dashite kudasai.', exVi: 'Hãy đổ rác vào thứ Hai.', more: 'Đem rác ra chỗ thu gom: ごみを**{出|だ}します**.' },
        { w: 'ごみばこ', pos: 'danh từ', ipa: 'gomibako', vi: 'thùng rác', ex: 'ごみばこはどこですか。', exRo: 'Gomibako wa doko desu ka.', exVi: 'Thùng rác ở đâu?', more: 'ごみ + はこ (hộp), は đổi thành ば.' },
        { w: 'ろうか', pos: 'danh từ', ipa: 'rōka', vi: 'hành lang', ex: 'ろうかににもつをおいてはいけません。', exRo: 'Rōka ni nimotsu o oite wa ikemasen.', exVi: 'Không được để đồ ở hành lang.', more: 'Chữ Hán 廊{下|した} (LANG HẠ).' },
        { w: 'ちゅうしゃじょう', pos: 'danh từ', ipa: 'chūshajō', vi: 'bãi đỗ xe', ex: 'ちゅうしゃじょうはうちの{後|うし}ろです。', exRo: 'Chūshajō wa uchi no ushiro desu.', exVi: 'Bãi đỗ xe ở sau nhà.', more: 'Chữ Hán 駐{車|くるま}場 (TRÚ XA TRƯỜNG).' },
        { w: 'ペット', pos: 'danh từ', ipa: 'petto', vi: 'thú cưng', ex: 'このアパートはペットがだめです。', exRo: 'Kono apāto wa petto ga dame desu.', exVi: 'Căn hộ này không cho nuôi thú cưng.', more: 'Tiếng Anh *pet*.' },
      ],
    },
    { t: 'h', text: '3. Nơi công cộng và biển báo' },
    {
      t: 'vocab',
      items: [
        { w: 'たばこ', pos: 'danh từ', ipa: 'tabako', vi: 'thuốc lá', ex: '{父|ちち}はたばこをすいません。', exRo: 'Chichi wa tabako o suimasen.', exVi: 'Bố tôi không hút thuốc.', more: 'Đếm điếu: {本|ほん}.' },
        { w: 'きんえん', pos: 'danh từ', ipa: 'kin\'en', vi: 'cấm hút thuốc', ex: 'この{店|みせ}はきんえんです。', exRo: 'Kono mise wa kin\'en desu.', exVi: 'Quán này cấm hút thuốc.', more: 'Chữ Hán 禁煙 (CẤM YÊN), thấy ở khắp nơi.' },
        { w: 'せき', pos: 'danh từ', ipa: 'seki', vi: 'chỗ ngồi', ex: 'このせきにすわってもいいですか。', exRo: 'Kono seki ni suwatte mo ii desu ka.', exVi: 'Tôi ngồi chỗ này được không?', more: 'Chữ Hán 席 (TỊCH).' },
        { w: 'パンフレット', pos: 'danh từ', ipa: 'panfuretto', vi: 'tờ giới thiệu', ex: 'えいごのパンフレットはありますか。', exRo: 'Eigo no panfuretto wa arimasu ka.', exVi: 'Có tờ giới thiệu tiếng Anh không?', more: 'Tiếng Anh *pamphlet*.' },
        { w: 'コインロッカー', pos: 'danh từ', ipa: 'koinrokkā', vi: 'tủ gửi đồ (bỏ xu)', ex: 'かばんをコインロッカーに{入|い}れました。', exRo: 'Kaban o koinrokkā ni iremashita.', exVi: 'Tôi đã cất túi vào tủ gửi đồ.', more: 'Tiếng Anh *coin locker*. Ga lớn nào cũng có.' },
        { w: 'ただ', pos: 'danh từ', ipa: 'tada', vi: 'miễn phí', ex: 'このちずはただです。', exRo: 'Kono chizu wa tada desu.', exVi: 'Bản đồ này miễn phí.', more: 'Trang trọng hơn: むりょう.' },
        { w: 'ルール', pos: 'danh từ', ipa: 'rūru', vi: 'quy định, luật', ex: 'りょうのルールをおしえてください。', exRo: 'Ryō no rūru o oshiete kudasai.', exVi: 'Hãy cho tôi biết quy định của ký túc xá.', more: 'Tiếng Anh *rule*.' },
        { w: 'あぶない', pos: 'tính từ い', ipa: 'abunai', vi: 'nguy hiểm', ex: 'あぶないですから、さわってはいけません。', exRo: 'Abunai desu kara, sawatte wa ikemasen.', exVi: 'Vì nguy hiểm nên không được chạm vào.', more: 'Kêu lên あぶない！ = coi chừng!' },
      ],
    },
    { t: 'h', text: '4. Khi kiểm tra' },
    {
      t: 'vocab',
      items: [
        { w: 'テスト', pos: 'danh từ', ipa: 'tesuto', vi: 'bài kiểm tra', ex: '{今日|きょう}はかんじのテストがあります。', exRo: 'Kyō wa kanji no tesuto ga arimasu.', exVi: 'Hôm nay có bài kiểm tra chữ Hán.', more: 'しけん trang trọng hơn, dùng cho kỳ thi.' },
        { w: 'もんだい', pos: 'danh từ', ipa: 'mondai', vi: 'câu hỏi (đề), vấn đề', ex: 'つぎのもんだいを{読|よ}んでください。', exRo: 'Tsugi no mondai o yonde kudasai.', exVi: 'Hãy đọc câu tiếp theo.', more: 'Chữ Hán 問題 (VẤN ĐỀ).' },
        { w: 'こたえ', pos: 'danh từ', ipa: 'kotae', vi: 'câu trả lời, đáp án', ex: 'こたえをここに{書|か}いてください。', exRo: 'Kotae o koko ni kaite kudasai.', exVi: 'Hãy viết câu trả lời vào đây.', more: 'Động từ: こたえます (trả lời).' },
        { w: 'けしゴム', pos: 'danh từ', ipa: 'keshigomu', vi: 'cục tẩy', ex: 'けしゴムをかりてもいいですか。', exRo: 'Keshigomu o karite mo ii desu ka.', exVi: 'Tôi mượn cục tẩy được không?', more: 'けします (xoá) + ゴム (cao su).' },
        { w: 'はじめます', pos: 'động từ nhóm II', ipa: 'hajimemasu', vi: 'bắt đầu (việc gì)', ex: '{9時|くじ}にテストをはじめます。', exRo: 'Kuji ni tesuto o hajimemasu.', exVi: '9 giờ bắt đầu làm bài kiểm tra.', more: 'Thể て: **はじめて**. はじめましょう = bắt đầu nào.' },
        { w: 'やめます', pos: 'động từ nhóm II', ipa: 'yamemasu', vi: 'dừng, thôi, bỏ', ex: 'たばこをやめました。', exRo: 'Tabako o yamemashita.', exVi: 'Tôi đã bỏ thuốc lá.', more: 'Thể て: **やめて**. やめてください = thôi đi!' },
        { w: 'しずかに', pos: 'phó từ', ipa: 'shizuka ni', vi: 'một cách yên lặng, khẽ', ex: 'しずかにしてください。', exRo: 'Shizuka ni shite kudasai.', exVi: 'Hãy giữ yên lặng.', more: 'しずか + **に**. Câu nhắc trật tự quen thuộc.' },
      ],
    },
    { t: 'h', text: '5. Được hay không được' },
    {
      t: 'vocab',
      items: [
        { w: 'いけません', pos: 'cụm từ', ipa: 'ikemasen', vi: 'không được', ex: '{話|はな}してはいけません。', exRo: 'Hanashite wa ikemasen.', exVi: 'Không được nói chuyện.', more: 'Đứng một mình cũng được: いけません！' },
        { w: 'だめ', pos: 'tính từ な', ipa: 'dame', vi: 'không được, hỏng', ex: 'ここはだめです。', exRo: 'Koko wa dame desu.', exVi: 'Chỗ này thì không được.', more: 'Lời nói. Bạn bè: だめ！ Trang trọng thì いけません.' },
        { w: 'かまいません', pos: 'cụm từ', ipa: 'kamaimasen', vi: 'không sao, không vấn đề gì', ex: 'ここで{食|た}べてもかまいません。', exRo: 'Koko de tabete mo kamaimasen.', exVi: 'Ăn ở đây cũng không sao.', more: 'Lịch sự hơn いいです. Gặp ở nhân viên, thầy cô.' },
        { w: 'うるさい', pos: 'tính từ い', ipa: 'urusai', vi: 'ồn ào', ex: 'となりのへやがうるさいです。', exRo: 'Tonari no heya ga urusai desu.', exVi: 'Phòng bên cạnh ồn.', more: 'Kêu うるさい！ = im đi! (rất gắt).' },
        { w: 'おそく', pos: 'phó từ', ipa: 'osoku', vi: '(đến) muộn, khuya', ex: 'よるおそく{電話|でんわ}してはいけません。', exRo: 'Yoru osoku denwa shite wa ikemasen.', exVi: 'Không được gọi điện lúc đêm khuya.', more: 'Từ おそい. Ngược với はやく.' },
        { w: 'もちろんいいですよ', pos: 'câu nói', ipa: 'mochiron ii desu yo', vi: 'tất nhiên là được', ex: '「{見|み}てもいいですか。」「もちろんいいですよ。」', exRo: '"Mite mo ii desu ka." "Mochiron ii desu yo."', exVi: '"Tôi xem được không?" "Tất nhiên là được."', more: 'もちろん đã học ở Bài 9.' },
        { w: 'ごめんなさい', pos: 'câu nói', ipa: 'gomen nasai', vi: 'xin lỗi', ex: 'ごめんなさい。わすれました。', exRo: 'Gomennasai. Wasuremashita.', exVi: 'Xin lỗi. Tôi quên mất.', more: 'Thân hơn すみません. Dùng khi mình có lỗi.' },
        { w: 'みじかく', pos: 'phó từ', ipa: 'mijikaku', vi: '(một cách) ngắn gọn', ex: 'みじかく{話|はな}してください。', exRo: 'Mijikaku hanashite kudasai.', exVi: 'Hãy nói ngắn gọn.', more: 'Tính từ い bỏ い + **く** + động từ: はやく, おそく, {大|おお}きく.' },
        { w: 'きれいに', pos: 'phó từ', ipa: 'kirei ni', vi: '(một cách) sạch sẽ, đẹp', ex: 'だいどころをきれいにつかってください。', exRo: 'Daidokoro o kireini tsukatte kudasai.', exVi: 'Hãy dùng bếp cho sạch sẽ.', more: 'Tính từ な + **に** + động từ.' },
        { w: '{気|き}をつけます', pos: 'cụm động từ', ipa: 'ki o tsukemasu', vi: 'chú ý, cẩn thận', ex: '{車|くるま}に{気|き}をつけてください。', exRo: 'Kuruma ni ki o tsukete kudasai.', exVi: 'Hãy cẩn thận xe cộ.', more: 'Lời chào khi tiễn: {気|き}をつけて！' },
        { w: 'もう{少|すこ}し', pos: 'cụm từ', ipa: 'mō sukoshi', vi: 'thêm một chút nữa', ex: 'もう{少|すこ}しまってください。', exRo: 'Mō sukoshi matte kudasai.', exVi: 'Hãy đợi thêm một chút nữa.', more: 'もう + số lượng (Bài 11).' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**おいて** (đặt) ↔ **おきて** (thức dậy) ↔ **きて** (mặc / đến). Ba thể て, bốn nghĩa.',
        '**{入|い}れます** (い, cho cái gì vào) ↔ **{入|はい}ります** (はい, tự vào).',
        '**はいて** (mặc quần, đi giày) ↔ **{入|はい}って** (はいって, vào): khác nhau một nhịp nghỉ.',
        '**すいません** ① không hút ② xin lỗi (nói lướt của すみません).',
        '**やめます** (dừng) ↔ **やすみます** (nghỉ).',
      ],
    },
    {
      t: 'mcq',
      id: 'b15-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Biển ghi **きんえん**. Ở đây không được:', options: ['chụp ảnh', 'hút thuốc', 'ăn uống', 'nói to'], correct: 1, why: 'きんえん = cấm hút thuốc.' },
        { q: '**ただです** nghĩa là:', options: ['đắt', 'đã hết', 'miễn phí', 'chỉ một cái'], correct: 2, why: 'ただ = không mất tiền.' },
        { q: 'Đi giày thì dùng động từ:', options: ['はきます', 'きます', 'もちます', 'つけます'], correct: 0, why: 'Từ thắt lưng trở xuống → はきます. きます cho áo.' },
        { q: '**ごみをすててください**:', options: ['Hãy vứt rác đi', 'Hãy nhặt rác lên', 'Hãy phân loại rác', 'Hãy mua túi rác'], correct: 0, why: 'すてます = vứt.' },
        { q: 'Quên cục tẩy khi kiểm tra, bạn nói:', options: ['けしゴムをやめました。', 'けしゴムをすてました。', 'けしゴムをはじめました。', 'けしゴムをわすれました。'], correct: 3, why: 'Quên → わすれます. すてました là đã vứt đi.' },
        { q: 'Phòng bên hát karaoke lúc 12 giờ đêm. Bạn thấy:', options: ['あぶないです。', 'かるいです。', 'うるさいです。', 'すずしいです。'], correct: 2, why: 'Ồn → うるさい.' },
        { q: '**かばんをここにおいてください** nghĩa là:', options: ['Hãy mở túi ở đây', 'Hãy đặt túi ở đây', 'Hãy thức dậy ở đây', 'Hãy mua túi ở đây'], correct: 1, why: 'おきます (nhóm I) → おいて = đặt.' },
        { q: 'Nơi nấu ăn trong nhà:', options: ['ろうか', 'おふろ', 'ちゅうしゃじょう', 'だいどころ'], correct: 3, why: 'だいどころ = bếp. ろうか là hành lang.' },
        { q: 'Câu nào là **cho phép**?', options: ['かまいません。', 'いけません。', 'だめです。', 'やめてください。'], correct: 0, why: 'かまいません = không sao. Ba câu kia đều là không cho.' },
        { q: 'Tiễn bạn ra về buổi tối, bạn dặn:', options: ['しずかにしてください。', '{気|き}をつけてください。', 'はじめてください。', 'すててください。'], correct: 1, why: 'Cẩn thận nhé → {気|き}をつけてください.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b15-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜てもいいです, 〜てもいいですか, 〜てはいけません, だめです, N でもいいです, 〜く／〜に + V',
  goal: 'Cho phép, xin phép, nói điều cấm kèm lý do, từ chối khéo, nói "cái này cũng được", và nói làm việc gì đó "một cách thế nào".',
  minutes: 55,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① ～てもいいです ② ～てもいいですか và cách đáp ③ ～てはいけません ④ だめです và は đối chiếu ⑤ N でもいいです ⑥ xin phép người trên ⑦ ～く／～に + động từ.',
        'Nguyên liệu chỉ có **thể て**. Chia て còn chậm thì làm lại bảng điểm ② **Bài 14** trước.',
        'Nhớ một cặp: **ても いい** (cũng được) ↔ **ては いけません** (thì không được).',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① V ても いいです — Được phép V, V cũng được' },
    {
      t: 'p',
      text: 'Tách ra ba mảnh: **thể て** (làm) + **も** (cũng) + **いいです** (tốt, được). "Làm cũng được" chính là cho phép. Không cần thêm từ "có thể" nào khác.',
    },
    {
      t: 'table',
      caption: 'Lắp từ thể て',
      head: ['Động từ', 'Thể て', '+ も いいです', 'Nghĩa'],
      rows: [
        ['{見|み}ます', '{見|み}て', '{見|み}て**もいいです**', 'xem được'],
        ['つかいます', 'つかって', 'つかって**もいいです**', 'dùng được'],
        ['{飲|の}みます', '{飲|の}んで', '{飲|の}んで**もいいです**', 'uống được'],
        ['すわります', 'すわって', 'すわって**もいいです**', 'ngồi được'],
        ['します', 'して', 'して**もいいです**', 'làm được'],
        ['{来|き}ます', '{来|き}て', '{来|き}て**もいいです**', 'đến được'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ても いいです',
          vi: 'Được phép V',
          examples: [
            { en: 'ここにすわってもいいです。', ro: 'Koko ni suwatte mo ii desu.', vi: 'Ngồi đây được.' },
            { en: 'このパソコンをつかってもいいです。', ro: 'Kono pasokon o tsukatte mo ii desu.', vi: 'Dùng máy tính này được.' },
            { en: 'テストはおわりました。かえってもいいです。', ro: 'Tesuto wa owarimashita. Kaette mo ii desu.', vi: 'Kiểm tra xong rồi. Các em về được.' },
          ],
        },
        {
          formula: 'V ても いいです よ',
          vi: '(Cứ) V đi, được mà',
          examples: [
            { en: 'そのおかし、{食|た}べてもいいですよ。', ro: 'Sono okashi, tabete mo ii desu yo.', vi: 'Bánh kẹo đó bạn cứ ăn đi.' },
            { en: 'あしたは{休|やす}んでもいいですよ。', ro: 'Ashita wa yasunde mo ii desu yo.', vi: 'Mai bạn nghỉ cũng được.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Ở mức này hãy nhớ: câu cho phép là lời của **người có quyền**: chủ nhà, thầy cô, quản lý, chủ món đồ. Bạn không phải chủ thì đừng tự nói つかってもいいですよ.',
        'Người Nhật cho phép bằng **どうぞ** nhiều hơn là nhắc lại cả câu てもいいです.',
      ],
    },
    { t: 'rule', formula: 'V て + も いいです', vi: 'Làm V cũng được = được phép.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~つかいますもいいです~~ → **つかってもいいです**.',
        '~~{飲|の}んてもいいです~~ → **{飲|の}んでもいいです**. Nhóm み, び, に ra **んで** nên cả khối là ん**でも**.',
        'Bỏ hẳn も (~~{見|み}ていいです~~) chỉ dùng khi thân, chưa nên bắt chước.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V ても いいですか — Tôi V có được không?' },
    {
      t: 'p',
      text: 'Thêm **か** là thành câu xin phép. Người làm hành động là **người hỏi**: {見|み}てもいいですか = **tôi** xem được không? Phân biệt với Bài 14: {見|み}てください là bảo **người nghe** xem.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ても いいですか',
          vi: 'Tôi V được không?',
          examples: [
            { en: 'しゃしんをとってもいいですか。', ro: 'Shashin o totte mo ii desu ka.', vi: 'Tôi chụp ảnh được không?' },
            { en: 'ここに{車|くるま}をとめてもいいですか。', ro: 'Koko ni kuruma o tomete mo ii desu ka.', vi: 'Tôi đỗ xe ở đây được không?' },
            { en: 'まどをあけてもいいですか。', ro: 'Mado o akete mo ii desu ka.', vi: 'Tôi mở cửa sổ được không?' },
          ],
        },
        {
          formula: 'すみませんが、V ても いいですか',
          vi: 'Xin lỗi, tôi V được không?',
          examples: [
            { en: 'すみませんが、ペンをかりてもいいですか。', ro: 'Sumimasenga, pen o karite mo ii desu ka.', vi: 'Xin lỗi, tôi mượn cây bút được không?' },
            { en: 'すみませんが、このちずをもらってもいいですか。', ro: 'Sumimasenga, kono chizu o moratte mo ii desu ka.', vi: 'Xin lỗi, tôi lấy bản đồ này được không?' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Đáp thế nào',
      head: ['Ý', 'Câu đáp', 'Ghi chú'],
      rows: [
        ['Đồng ý, lịch sự', 'ええ、どうぞ。 ／ はい、いいですよ。', 'Hai câu dùng nhiều nhất'],
        ['Đồng ý, thoải mái', 'もちろんいいですよ。 ／ ええ、かまいません。', 'かまいません = không sao'],
        ['Từ chối khéo', 'すみません、ちょっと……。', 'Bỏ lửng, người nghe tự hiểu'],
        ['Từ chối có lý do', 'すみません、つかいますから……。', '"Vì tôi đang cần dùng…"'],
        ['Quy định, không được', 'いいえ、いけません。 ／ だめです。', 'Chỉ nhân viên, thầy cô, bố mẹ nói'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'このいす、つかってもいいですか。', ro: 'Kono isu, tsukatte mo ii desu ka.', vi: 'Cái ghế này tôi dùng được không?' },
        { who: 'たなか', role: 'b', text: 'ええ、どうぞ。', ro: 'Ē, dōzo.', vi: 'Vâng, mời anh.' },
        { who: 'ラン', role: 'a', text: 'すみません、ここにすわってもいいですか。', ro: 'Sumimasen, koko ni suwatte mo ii desu ka.', vi: 'Xin lỗi, tôi ngồi đây được không?' },
        { who: 'キム', role: 'c', text: 'すみません、{友|とも}だちが{来|き}ますから……。', ro: 'Sumimasen, tomodachi ga kimasu kara……', vi: 'Xin lỗi, bạn tôi sắp tới nên…' },
      ],
    },
    { t: 'rule', formula: 'V て + も いいですか', vi: 'Người làm V là người đang hỏi.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Đáp ~~はい、{見|み}てもいいですか~~ (nhắc lại cả か) → **はい、{見|み}てもいいです** hoặc **どうぞ**.',
        'Muốn mượn đồ mà nói ~~ペンをかしてもいいですか~~ → **ペンをかりてもいいですか**. かします là cho mượn, **かります** mới là mượn (Bài 7).',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V ては いけません — Không được V' },
    {
      t: 'p',
      text: 'Nghĩa đen: "làm V **thì** không ổn". は ở đây là は chủ đề, đọc **wa**. Mẫu này nói **quy định, luật, lệnh cấm**: thầy cô với học sinh, bố mẹ với con, biển báo, nội quy.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ては いけません',
          vi: 'Không được V',
          examples: [
            { en: 'びょういんでたばこをすってはいけません。', ro: 'Byōin de tabako o sutte wa ikemasen.', vi: 'Không được hút thuốc trong bệnh viện.' },
            { en: 'テストです。となりの{人|ひと}と{話|はな}してはいけません。', ro: 'Tesuto desu. Tonari no hito to hanashite wa ikemasen.', vi: 'Đang kiểm tra. Không được nói chuyện với người bên cạnh.' },
            { en: 'ここにごみをすててはいけません。', ro: 'Koko ni gomi o sutete wa ikemasen.', vi: 'Không được vứt rác ở đây.' },
          ],
        },
        {
          formula: '[lý do] から、V ては いけません',
          vi: 'Vì … nên không được V',
          examples: [
            { en: 'あぶないですから、ここであそんではいけません。', ro: 'Abunai desu kara, koko de asonde wa ikemasen.', vi: 'Vì nguy hiểm nên không được chơi ở đây.' },
            { en: 'うるさいですから、よるピアノをひいてはいけません。', ro: 'Urusai desu kara, yoru piano o hiite wa ikemasen.', vi: 'Vì ồn nên không được chơi piano ban đêm.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — nội quy ký túc xá: ＿＿ は いけません。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['hút thuốc', 'へやでたばこをすってはいけません。', 'Heya de tabako o sutte wa ikemasen.'],
        ['dắt chó vào', 'いぬをつれて{入|はい}ってはいけません。', 'Inu o tsurete haitte wa ikemasen.'],
        ['giặt đồ khuya', 'よるおそくせんたくしてはいけません。', 'Yoru osoku sentaku shite wa ikemasen.'],
        ['để đồ ở hành lang', 'ろうかににもつをおいてはいけません。', 'Rōka ni nimotsu o oite wa ikemasen.'],
        ['vứt rác Chủ nhật', 'にちようびにごみを{出|だ}してはいけません。', 'Nichiyōbi ni gomi o dashite wa ikemasen.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Từ mới trong bảng: **つれて{入|はい}ります** = dắt vào (người, con vật). Mang đồ vật vào thì dùng **もって**{入|はい}ります.',
        '**いけません** nghe mạnh. Nói với bạn bè, đồng nghiệp ngang hàng dễ thành lên lớp. Hãy đổi thành lời nhờ: すみませんが、ここで**{食|た}べないでください** (mẫu của **Bài 17**).',
        'Người Nhật còn nói **～てはだめです** (điểm ④), nghe đời thường hơn.',
      ],
    },
    { t: 'rule', formula: 'V て + は いけません', vi: 'は đọc là wa.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~すってもいけません~~ → **すってはいけません**. Cấm thì dùng は, cho phép thì dùng も.',
        '~~{食|た}べてわいけません~~ (viết わ) → viết **は**, đọc wa.',
        'Dịch "không thể" bằng いけません: いけません là **không được phép**. "Không biết làm, không làm nổi" học ở Bài 18 (できません).',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ だめです, và は để đối chiếu "được" với "không"' },
    {
      t: 'p',
      text: '**だめです** là cách nói đời thường của いけません. Đứng một mình, đứng sau danh từ, hay sau ～ては đều được. Khi một câu có cả phần được và phần không được, người Nhật gắn **は** vào **cả hai vế** để tách bạch.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～は だめです',
          vi: '～ thì không được',
          examples: [
            { en: 'スマホはだめです。', ro: 'Sumaho wa dame desu.', vi: 'Điện thoại thì không được.' },
            { en: '{今日|きょう}はだめです。あしたはいいです。', ro: 'Kyō wa dame desu. Ashita wa ii desu.', vi: 'Hôm nay thì không được. Ngày mai thì được.' },
          ],
        },
        {
          formula: 'V ては だめです',
          vi: 'Không được V (đời thường)',
          examples: [
            { en: 'おさけを{飲|の}んではだめです。{車|くるま}で{来|き}ましたから。', ro: 'Osake o nonde wa dame desu. Kuruma de kimashita kara.', vi: 'Không được uống rượu. Vì mình đi ô tô tới mà.' },
          ],
        },
        {
          formula: 'A では いいです。B では だめです。',
          vi: 'Ở A thì được. Ở B thì không.',
          examples: [
            { en: 'ロビーではいいですが、へやの{中|なか}ではだめです。', ro: 'Robī de wa ii desu ga, heya no naka de wa dame desu.', vi: 'Ở sảnh thì được, nhưng trong phòng thì không.' },
            { en: '{10時|じゅうじ}まではいいですが、{10時|じゅうじ}からはだめです。', ro: 'Jūji made wa ii desu ga, jūji kara wa dame desu.', vi: 'Tới 10 giờ thì được, nhưng từ 10 giờ thì không.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Mức độ mạnh nhẹ',
      items: [
        '**ちょっと……** (từ chối khéo) → **だめです** (thẳng, đời thường) → **いけません** (quy định, nghiêm).',
        'だめ cũng nghĩa là "hỏng, không dùng được": このかさはだめです = cái ô này hỏng rồi.',
        'だめ là tính từ な: **だめな**{人|ひと} = người chẳng ra gì. Câu này nặng lời, đừng dùng đùa.',
      ],
    },
    { t: 'rule', formula: 'N は だめです · V ては だめです', vi: 'は ở cả hai vế = so "cái này" với "cái kia".' },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ N でも いいです — N cũng được' },
    {
      t: 'p',
      text: 'Khi không có đúng thứ cần, ta hỏi "**N cũng được chứ?**". Danh từ gắn với **でも いい**. Đây là でも dính liền danh từ, không phải でも "nhưng" đứng đầu câu.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N でも いいですか',
          vi: 'N có được không?',
          examples: [
            { en: 'ボールペンでもいいですか。', ro: 'Bōrupen de mo ii desu ka.', vi: 'Bút bi có được không?' },
            { en: 'コーヒーがありません。おちゃでもいいですか。', ro: 'Kōhī ga arimasen. Ocha de mo ii desu ka.', vi: 'Không có cà phê. Trà có được không?' },
            { en: 'あしたはいそがしいです。どようびでもいいですか。', ro: 'Ashita wa isogashii desu. Doyōbi de mo ii desu ka.', vi: 'Mai tôi bận. Thứ Bảy có được không?' },
          ],
        },
        {
          formula: 'N でも いいです',
          vi: 'N cũng được',
          examples: [
            { en: 'カードでもいいです。', ro: 'Kādo de mo ii desu.', vi: 'Thẻ cũng được.' },
            { en: '{小|ちい}さいへやでもいいです。', ro: 'Chiisai heya de mo ii desu.', vi: 'Phòng nhỏ cũng được.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: '{何時|なんじ}に{会|あ}いましょうか。', ro: 'Nanji ni aimashō ka.', vi: 'Mấy giờ mình gặp nhau?' },
        { who: 'ラン', role: 'a', text: '{6時|ろくじ}でもいいですか。じゅぎょうが{5時|ごじ}{半|はん}までです。', ro: 'Rokuji de mo ii desu ka. Jugyō ga gojihan made desu.', vi: '6 giờ được không? Mình học tới 5 rưỡi.' },
        { who: 'たなか', role: 'b', text: 'ええ、いいですよ。', ro: 'Ē, ii desu yo.', vi: 'Ừ, được.' },
      ],
    },
    {
      t: 'note',
      title: 'Hai chữ でも',
      items: [
        '① Đầu câu: **でも、**{高|たか}いです = **nhưng** đắt.',
        '② Sau danh từ: カード**でも**いいです = thẻ **cũng** được.',
        'Nhìn vị trí là phân biệt được: ① đứng sau dấu chấm, ② dính vào danh từ.',
      ],
    },
    { t: 'rule', formula: 'N + でも いいです(か)', vi: 'Đề nghị thứ thay thế.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~カードもいいですか~~ → **カードでもいいですか** (trả bằng thẻ cũng được chứ).',
        'Người ta hỏi コーヒー**が**いいですか、おちゃ**が**いいですか (bạn muốn cái nào), đáp コーヒー**で**いいです dễ nghe thành "thôi cà phê cũng được". Muốn thật lòng thì nói コーヒー**が**いいです.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ Xin phép người trên cho khéo' },
    {
      t: 'p',
      text: '～てもいいですか đã lịch sự. Với thầy cô, sếp, khách hàng có hai cách làm câu mềm thêm: mở đầu bằng một câu báo trước, và đổi いいですか thành từ trang trọng hơn.',
    },
    {
      t: 'table',
      caption: 'Từ thường tới trang trọng',
      head: ['Mức', 'Câu', 'Dùng với'],
      rows: [
        ['Thường', '{見|み}てもいいですか。', 'Bạn học, đồng nghiệp, người lạ ngang hàng'],
        ['Lịch sự hơn', 'すみませんが、{見|み}てもいいですか。', 'Thầy cô, nhân viên, người lớn tuổi'],
        ['Trang trọng (nghe hiểu là đủ)', '{見|み}ても**よろしいですか**。', 'Nhân viên nói với khách, trong công ty'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[lý do] です から、V ても いいですか',
          vi: 'Vì …, tôi V được không ạ?',
          examples: [
            { en: '{先生|せんせい}、あたまがいたいですから、かえってもいいですか。', ro: 'Sensei, atama ga itai desu kara, kaette mo ii desu ka.', vi: 'Thưa cô, em đau đầu nên em về được không ạ?' },
            { en: 'あしたはびょういんへ{行|い}きますから、{休|やす}んでもいいですか。', ro: 'Ashita wa byōin e ikimasu kara, yasunde mo ii desu ka.', vi: 'Mai em đi bệnh viện nên em nghỉ được không ạ?' },
          ],
        },
        {
          formula: 'すみません が、ちょっと V ても いいですか',
          vi: 'Xin lỗi, tôi V một chút được không ạ?',
          examples: [
            { en: 'すみませんが、ちょっと{電話|でんわ}してもいいですか。', ro: 'Sumimasen ga, chotto denwa shite mo ii desu ka.', vi: 'Xin lỗi, tôi gọi điện một chút được không ạ?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**よろしい** là bản trang trọng của いい. Nhân viên hỏi お{名前|なまえ}を{聞|き}いてもよろしいですか nghĩa là họ xin phép hỏi tên bạn.',
        'Xin nghỉ thì nói **lý do trước, xin phép sau**. Nói ngược lại nghe cụt.',
        'Được đồng ý thì nhớ đáp: **ありがとうございます**.',
      ],
    },
    { t: 'rule', formula: '[lý do]から、V ても いいですか', vi: 'Lý do trước, xin phép sau.' },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ～く／～に + V — Làm một cách thế nào' },
    {
      t: 'p',
      text: 'Tính từ đứng trước **động từ** phải đổi đuôi, giống tiếng Anh thêm -ly. Tính từ **い** đổi い thành **く**; tính từ **な** thêm **に**. Bạn đã gặp はやく ở Bài 9, giờ dùng được cho mọi tính từ.',
    },
    {
      t: 'table',
      caption: 'Đổi đuôi trước động từ',
      head: ['Tính từ', 'Trước danh từ (Bài 8)', 'Trước động từ', 'Nghĩa'],
      rows: [
        ['{大|おお}きい', '{大|おお}きい こえ', '{大|おお}き**く** {書|か}きます', 'viết to'],
        ['みじかい', 'みじかい {話|はなし}', 'みじか**く** {話|はな}します', 'nói ngắn gọn'],
        ['おそい', 'おそい {電車|でんしゃ}', 'おそ**く** かえります', 'về muộn'],
        ['いい', 'いい {本|ほん}', '**よく** {読|よ}みます', 'đọc kỹ, hay đọc'],
        ['しずか', 'しずか**な** へや', 'しずか**に** あるきます', 'đi khẽ'],
        ['きれい', 'きれい**な** へや', 'きれい**に** {書|か}きます', 'viết đẹp'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A(い) → く + V',
          vi: 'V một cách A',
          examples: [
            { en: '{名前|なまえ}を{大|おお}きく{書|か}いてください。', ro: 'Namae o ōkiku kaite kudasai.', vi: 'Hãy viết tên to lên.' },
            { en: 'きのうはおそくねました。', ro: 'Kinō wa osoku nemashita.', vi: 'Hôm qua tôi ngủ muộn.' },
          ],
        },
        {
          formula: 'A(な) → に + V',
          vi: 'V một cách A',
          examples: [
            { en: 'ろうかではしずかにあるいてください。', ro: 'Rōka de wa shizukani aruite kudasai.', vi: 'Ở hành lang hãy đi khẽ.' },
            { en: 'かんじをきれいに{書|か}きたいです。', ro: 'Kanji o kireini kakitai desu.', vi: 'Tôi muốn viết chữ Hán cho đẹp.' },
          ],
        },
        {
          formula: '～く／～に して ください',
          vi: 'Làm cho nó … (Hãy … hơn)',
          examples: [
            { en: 'テレビのおとを{小|ちい}さくしてください。', ro: 'Terebi no oto o chiisaku shite kudasai.', vi: 'Hãy vặn nhỏ tiếng ti vi.' },
            { en: 'しずかにしてください。', ro: 'Shizukani shite kudasai.', vi: 'Hãy giữ yên lặng.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**おと** = tiếng động, âm thanh; tiếng người là **こえ** (Bài 14).',
        '**いい → よく**, giống よくない. よく có hai nghĩa: "kỹ, tốt" và "hay, thường" (Bài 6).',
        '**きれい** kết thúc bằng い nhưng là tính từ な → **きれいに**, không phải ~~きれく~~.',
      ],
    },
    { t: 'rule', formula: 'A(い): い → く + V · A(な) + に + V', vi: 'いい → よく.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{大|おお}きい{書|か}いてください~~ → **{大|おお}きく{書|か}いてください**.',
        '~~しずかなあるいてください~~ → **しずかにあるいてください**.',
        '~~はやいに{来|き}ました~~ → **はやく{来|き}ました**. い thì chỉ く, không thêm に.',
      ],
    },
    { t: 'h', text: 'Luyện ngữ pháp Bài 15' },
    {
      t: 'build',
      id: 'b15-np-ghep',
      title: 'Ghép câu — Bài 15',
      items: [
        { vi: 'Tôi chụp ảnh được không?', chips: ['しゃしんを', 'とって', 'も', 'いいですか。', 'は'], answer: ['しゃしんを', 'とって', 'も', 'いいですか。'], ro: 'Shashin o totte mo ii desu ka.' },
        { vi: 'Không được hút thuốc ở đây.', chips: ['ここで', 'たばこを', 'すって', 'は', 'いけません。', 'も'], answer: ['ここで', 'たばこを', 'すって', 'は', 'いけません。'], ro: 'Koko de tabako o sutte wa ikemasen.' },
        { vi: 'Dùng máy tính này cũng được.', chips: ['この', 'パソコンを', 'つかって', 'もいいです。', 'つかいます'], answer: ['この', 'パソコンを', 'つかって', 'もいいです。'], ro: 'Kono pasokon o tsukatte mo ii desu.' },
        { vi: 'Vì nguy hiểm nên không được chạm vào.', chips: ['あぶないです', 'から、', 'さわって', 'はいけません。', 'もいいです。'], answer: ['あぶないです', 'から、', 'さわって', 'はいけません。'], ro: 'Abunai desu kara, sawatte wa ikemasen.' },
        { vi: 'Trà có được không?', chips: ['おちゃ', 'でも', 'いい', 'ですか。', 'が'], answer: ['おちゃ', 'でも', 'いい', 'ですか。'], ro: 'Ocha de mo ii desu ka.' },
        { vi: 'Tôi ngồi chỗ này được không?', chips: ['この', 'せきに', 'すわっても', 'いいですか。', 'すわります'], answer: ['この', 'せきに', 'すわっても', 'いいですか。'], ro: 'Kono seki ni suwatte mo ii desu ka.' },
        { vi: 'Hãy viết tên to lên.', chips: ['{名前|なまえ}を', '{大|おお}きく', '{書|か}いて', 'ください。', '{大|おお}きい'], answer: ['{名前|なまえ}を', '{大|おお}きく', '{書|か}いて', 'ください。'], ro: 'Namae o ōkiku kaite kudasai.' },
        { vi: 'Tới 10 giờ thì được.', chips: ['{10時|じゅうじ}', 'まで', 'は', 'いいです。', 'でも'], answer: ['{10時|じゅうじ}', 'まで', 'は', 'いいです。'], ro: 'Jūji made wa ii desu.' },
        { vi: 'Hãy đi khẽ ở hành lang.', chips: ['ろうかでは', 'しずかに', 'あるいて', 'ください。', 'しずかな'], answer: ['ろうかでは', 'しずかに', 'あるいて', 'ください。'], ro: 'Rōka de wa shizukani aruite kudasai.' },
        { vi: 'Tôi mượn từ điển được không ạ?', chips: ['すみませんが、', 'じしょを', 'かりても', 'いいですか。', 'かしても'], answer: ['すみませんが、', 'じしょを', 'かりても', 'いいですか。'], ro: 'Sumimasenga, jisho o karite mo ii desu ka.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b15-np-dien',
      title: 'Điền từ hoặc dạng đúng (trong ngoặc là từ gốc)',
      kind: 'fill',
      items: [
        { q: 'ここでしゃしんを ___ もいいですか。（とります）', answers: ['とって', '撮って'], why: 'とります nhóm I: り → って.' },
        { q: 'この{水|みず}を ___ もいいですか。（{飲|の}みます）', answers: ['飲んで', 'のんで'], why: 'み → んで.' },
        { q: 'テストです。じしょを{見|み}て ___ いけません。', answers: ['は'], why: 'Cấm → ては (đọc wa).' },
        { q: 'このかさをかりて ___ いいですか。', answers: ['も'], why: 'Xin phép → ても.' },
        { q: 'ここに{車|くるま}を ___ はいけません。（とめます）', answers: ['とめて', '止めて'], why: 'Nhóm II: とめて.' },
        { q: '「このいす、いいですか。」「ええ、___。」', answers: ['どうぞ'], why: 'Câu cho phép quen thuộc nhất.' },
        { q: 'ペンがありません。えんぴつ ___ いいですか。', answers: ['でも'], why: 'N + でもいいですか.' },
        { q: '___ {話|はな}してください。（しずか）', answers: ['しずかに', '静かに'], why: 'Tính từ な + に + V.' },
        { q: 'けさ ___ おきました。（はやい）', answers: ['はやく', '早く'], why: 'Tính từ い: い → く.' },
        { q: 'ロビーではいいですが、へやでは ___ です。', answers: ['だめ', 'ダメ'], why: 'だめです = không được.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi vào được không?":', options: ['{入|はい}ってはいいですか。', '{入|はい}ってもいいですか。', '{入|はい}りますもいいですか。', '{入|はい}ってくださいか。'], correct: 1, why: 'Xin phép → ても いいですか.' },
        { q: '"Không được ăn ở đây":', options: ['ここで{食|た}べてもいけません。', 'ここで{食|た}べますいけません。', 'ここで{食|た}べてをいけません。', 'ここで{食|た}べてはいけません。'], correct: 3, why: 'Cấm → ては いけません.' },
        { q: 'Muốn mượn ô, bạn nói:', options: ['かさをかりてもいいですか。', 'かさをかしてもいいですか。', 'かさをかりてはいけませんか。', 'かさをかえしてもいいですか。'], correct: 0, why: 'かります = mượn. かします là cho mượn, かえします là trả.' },
        { q: 'Khách hỏi しゃしんをとってもいいですか. Bạn từ chối khéo:', options: ['いいえ、とりません。', 'はい、とってください。', 'すみません、ちょっと……。', 'いいえ、いいです。'], correct: 2, why: 'Từ chối khéo → すみません、ちょっと…….' },
        { q: '"Hãy nói to lên":', options: ['{大|おお}きいこえで{話|はな}してください。', '{大|おお}きい{話|はな}してください。', '{大|おお}きに{話|はな}してください。', '{大|おお}きなに{話|はな}してください。'], correct: 0, why: '{大|おお}きい đứng trước danh từ こえ thì giữ nguyên.' },
        { q: '"Thứ Bảy cũng được":', options: ['どようびもでいいです。', 'どようびでもいいです。', 'でも、どようびです。', 'どようびをいいです。'], correct: 1, why: 'N + でも いいです. でも đầu câu là "nhưng".' },
        { q: 'Tên bạn viết khó đọc, cô giáo nói:', options: ['きれく{書|か}いてください。', 'きれいな{書|か}いてください。', 'きれいに{書|か}いてください。', 'きれい{書|か}いてください。'], correct: 2, why: 'きれい là tính từ な → きれいに.' },
        { q: 'Câu nào là lời của **người xin phép**?', options: ['かえってもいいですよ。', 'かえってはいけません。', 'かえってください。', 'かえってもいいですか。'], correct: 3, why: 'Có か và người làm là mình.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b15-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 飲食・外出・休日・入学・書店・大人',
  goal: 'Đọc 8 từ ghép làm từ chữ N5 đã học, đoán được nghĩa trên biển báo, viết lại chắc 6 chữ dễ lẫn.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        'Bạn đã học gần đủ các chữ Hán N5 thường gặp. Từ bài này **không thêm chữ mới**, mà tập đọc **chữ cũ trong từ ghép**.',
        'Cùng một chữ có hai cách đọc: đứng với đuôi kana thì đọc **kun** ({食|た}べます, **た**), ghép với chữ khác thì thường đọc **on** ({飲食|いんしょく}, **しょく**).',
        'Người Việt có lợi thế lớn: đọc âm Hán Việt là đoán được nghĩa. {飲食|いんしょく} = ẨM THỰC.',
        'Hai chữ N4 gặp trong từ của bài được ghi riêng ở cuối: nhận mặt là đủ.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['飲食', 'ẨM THỰC', '{飲食|いんしょく}', 'ăn uống', '{飲|の}みます · {食|た}べます'],
        ['外出', 'NGOẠI XUẤT', '{外出|がいしゅつ}', 'ra ngoài', '{外|そと} · {出|で}ます'],
        ['外食', 'NGOẠI THỰC', '{外食|がいしょく}', 'ăn ở ngoài', '{外|そと} · {食|た}べます'],
        ['休日', 'HƯU NHẬT', '{休日|きゅうじつ}', 'ngày nghỉ', '{休|やす}みます · {日|ひ}'],
        ['入学', 'NHẬP HỌC', '{入学|にゅうがく}', 'nhập học', '{入|はい}ります · {学生|がくせい}'],
        ['書店', 'THƯ ĐIẾM', '{書店|しょてん}', 'hiệu sách', '{書|か}きます · {店|みせ}'],
        ['電話中', 'ĐIỆN THOẠI TRUNG', '{電話中|でんわちゅう}', 'đang gọi điện', '{電話|でんわ} · {中|なか}'],
        ['大人', 'ĐẠI NHÂN', '{大人|おとな}', 'người lớn', '{大|おお}きい · {人|ひと}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**Bước 1**: đọc âm Hán Việt trong đầu. {外出|がいしゅつ} → NGOẠI XUẤT → ra ngoài.',
        '**Bước 2**: nhớ âm on của từng chữ: 飲 イン · 食 ショク · {外|そと} ガイ · 出 シュツ · 休 キュウ · 入 ニュウ · 書 ショ · {店|みせ} テン.',
        'Âm on và âm Hán Việt cùng gốc: **NGOẠI – gai**, **HỌC – gaku**, **ĐIẾM – ten**. Nghe quen dần là đoán được.',
        '**大人** là ngoại lệ, cả cụm đọc **おとな**. Học thuộc, giống 今日 (きょう).',
      ],
    },
    {
      t: 'note',
      title: '～{中|なか} (ちゅう) = đang',
      items: [
        '{電話|でんわ}**{中|なか}** = đang gọi điện · しょくじ**{中|なか}** (しょくじちゅう) = đang ăn · じゅぎょう**{中|なか}** = đang giờ học.',
        'Treo trước cửa phòng: **電話中です。しずかにしてください。**',
        'Cùng chữ {中|なか} nhưng **なか** là "bên trong": へやの{中|なか}.',
      ],
    },
    {
      t: 'note',
      title: 'Trên biển báo',
      items: [
        '**飲食はごえんりょください** = xin đừng ăn uống. Nghe trong bảo tàng, hiệu sách, tàu điện.',
        '**入口** (いりぐち) lối vào · **出口** (でぐち) lối ra: hai từ này đọc kun cả cụm.',
        '**きんえん** viết 禁煙, hai chữ ngoài N5: nhớ hình cả cụm để nhận ra biển, chưa cần viết.',
        '**休日** trong giờ mở cửa: "{休日|きゅうじつ} {10時|じゅうじ}〜18時" = ngày nghỉ mở từ 10 tới 18 giờ.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['使', 'SỬ', 'つかいます → {使|つか}います', 'chữ N4, nhận mặt là đủ'],
        ['止', 'CHỈ', 'とめます → {止|と}めます', 'chữ N4, nhận mặt là đủ. Biển đường: {止|と}まれ = dừng lại'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**入学** đọc にゅうがく, không đọc ~~いりがく~~. **入口** thì ngược lại: いりぐち.',
        '**外食** (ăn ngoài) ↔ **外出** (ra ngoài): khác chữ sau.',
        '**休** (người dựa gốc cây) ↔ **体** (cơ thể, N4): 体 có thêm một nét ngang ở gốc cây.',
        '**書** (viết) ↔ **昼** (trưa, N4): 書 có cây bút đi xuống phía trên.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b15-kj-doc',
      title: 'Đọc to — từ ghép và câu xin phép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 大人 (おとな), 休日 (きゅうじつ), 入って (はいって).',
      items: [
        { text: 'ここで{飲食|いんしょく}をしてはいけません。', ro: 'Koko de inshoku o shite wa ikemasen.', vi: 'Không được ăn uống ở đây.' },
        { text: '{休日|きゅうじつ}はよく{外出|がいしゅつ}します。', ro: 'Kyūjitsu wa yoku gaishutsu shimasu.', vi: 'Ngày nghỉ tôi hay ra ngoài.' },
        { text: '{毎日|まいにち}{外食|がいしょく}しています。', ro: 'Mainichi gaishoku shite imasu.', vi: 'Ngày nào tôi cũng ăn ngoài.' },
        { text: '{四月|しがつ}に{大学|だいがく}に{入学|にゅうがく}しました。', ro: 'Shigatsu ni daigaku ni nyūgaku shimashita.', vi: 'Tôi nhập học đại học vào tháng Tư.' },
        { text: '{駅|えき}の{前|まえ}に{書店|しょてん}があります。', ro: 'Eki no mae ni shoten ga arimasu.', vi: 'Trước ga có hiệu sách.' },
        { text: '{父|ちち}は{今|いま}{電話中|でんわちゅう}です。', ro: 'Chichi wa ima denwachū desu.', vi: 'Bố tôi đang gọi điện.' },
        { text: '{大人|おとな}は{500円|ごひゃくえん}です。', ro: 'Otona wa gohyakuen desu.', vi: 'Người lớn 500 yên.' },
        { text: 'この{水|みず}を{飲|の}んでもいいですか。', ro: 'Kono mizu o nonde mo ii desu ka.', vi: 'Tôi uống nước này được không?' },
        { text: '{中|なか}に{入|はい}ってもいいですか。', ro: 'Naka ni haitte mo ii desu ka.', vi: 'Tôi vào trong được không?' },
        { text: 'ここで{電話|でんわ}をしてはいけません。', ro: 'Koko de denwa o shite wa ikemasen.', vi: 'Không được gọi điện ở đây.' },
        { text: '{外|そと}で{食|た}べてもいいです。', ro: 'Soto de tabete mo ii desu.', vi: 'Ăn ở ngoài cũng được.' },
        { text: '{名前|なまえ}を{大|おお}きく{書|か}いてください。', ro: 'Namae o ōkiku kaite kudasai.', vi: 'Hãy viết tên to lên.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**飲食**', options: ['のみたべ', 'いんしょく', 'いんしゅく', 'おんしょく'], correct: 1, why: '飲 イン + 食 ショク = いんしょく (ăn uống).' },
        { q: '**休日**', options: ['やすみび', 'きゅうひ', 'きゅうじつ', 'しゅうじつ'], correct: 2, why: '休 キュウ + 日 ジツ = きゅうじつ (ngày nghỉ).' },
        { q: '**外出**', options: ['がいしゅつ', 'そとで', 'がいでつ', 'かいしゅつ'], correct: 0, why: '外 ガイ + 出 シュツ = がいしゅつ (ra ngoài).' },
        { q: '**大人**', options: ['だいじん', 'おおひと', 'たいにん', 'おとな'], correct: 3, why: 'Ngoại lệ: cả cụm đọc おとな.' },
        { q: '**書店**', options: ['かきみせ', 'しょてん', 'しょうてん', 'ほんてん'], correct: 1, why: '書 ショ + 店 テン = しょてん (hiệu sách).' },
        { q: '**入学**', options: ['にゅうがく', 'いりがく', 'にゅうこう', 'はいがく'], correct: 0, why: '入 ニュウ + 学 ガク = にゅうがく.' },
        { q: '「**そと** で食べます。」', options: ['夕', '多', '名', '外'], correct: 3, why: '外 = そと (bên ngoài): bên trái 夕, bên phải 卜.' },
        { q: '「今日は **やすみ** です。」', options: ['体み', '本み', '休み', '仏み'], correct: 2, why: '休み: người 亻 dựa vào gốc cây 木. 体 có thêm một nét ngang.' },
      ],
    },
    {
      t: 'write',
      id: 'b15-kj-viet',
      title: 'Tập viết lại 6 chữ dễ lẫn',
      note: 'Viết 6 chữ đã học: 飲・食・外・出・休・書. Chú ý 食 đứng riêng thì chân mở rộng, nằm bên trái chữ 飲 thì thu gọn; 外 nét chấm cuối nằm bên phải; 書 có nhiều nét ngang, nét dài nhất ở giữa.',
      chars: ['飲', '食', '外', '出', '休', '書'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b15-nghe',
  kind: 'listening',
  title: 'Nghe: được hay không được, ở đâu thì được, mấy giờ thì được?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: việc nào được phép, việc nào cấm, nơi và giờ nào thì được, lời từ chối khéo.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Nghe **ても** hay **ては**: chỉ khác một âm mà nghĩa ngược nhau. Nghe tiếp phần sau (いい hay いけません) để chắc.',
        'Đề rất thích câu "**chỗ này thì không, chỗ kia thì được**". Kẻ hai cột ○ và × trước khi nghe.',
        '**ちょっと……** kéo dài giọng = từ chối.',
      ],
    },
    {
      t: 'listen',
      id: 'b15-nghe-1',
      title: 'Bài nghe 1 — Nội quy ký túc xá (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike được làm gì, **ở đâu**, tới **mấy giờ**?". Kẻ hai cột ○ và ×.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すずきさん、このりょうのルールをおしえてください。', ro: 'Suzuki-san, kono ryō no rūru o oshiete kudasai.', vi: 'Bác Suzuki ơi, bác cho cháu biết quy định của ký túc xá này với ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'はい。シャワーは{12時|じゅうにじ}までつかってもいいです。せんたくきは{10時|じゅうじ}までです。', ro: 'Hai. Shawā wa jūniji made tsukatte mo ii desu. Sentakuki wa jūji made desu.', vi: 'Được. Vòi sen thì dùng tới 12 giờ. Máy giặt thì tới 10 giờ.' },
        { who: 'マイク', voice: 'ja-nam', text: 'へやでりょうりをしてもいいですか。', ro: 'Heya de ryōri o shite mo ii desu ka.', vi: 'Cháu nấu ăn trong phòng được không ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'いいえ、へやではいけません。だいどころでしてください。', ro: 'Iie, heya de wa ikemasen. Daidokoro de shite kudasai.', vi: 'Không, trong phòng thì không được. Cháu nấu ở bếp nhé.' },
        { who: 'マイク', voice: 'ja-nam', text: '{友|とも}だちをよんでもいいですか。', ro: 'Tomodachi o yonde mo ii desu ka.', vi: 'Cháu mời bạn tới được không ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'ええ、いいですよ。でも、よるおそくはだめです。', ro: 'Ē, ii desu yo. Demo, yoru osoku wa dame desu.', vi: 'Ừ, được. Nhưng khuya thì không được.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Máy giặt dùng được tới mấy giờ?', options: ['12 giờ', '10 giờ', '9 giờ', 'Lúc nào cũng được'], correct: 1, why: 'せんたくきは{10時|じゅうじ}までです. 12 giờ là giờ của vòi sen.' },
        { q: 'Mike nấu ăn ở đâu thì được?', options: ['Trong phòng', 'Ngoài hành lang', 'Ở bếp', 'Không được nấu'], correct: 2, why: 'だいどころでしてください. Trong phòng thì いけません.' },
        { q: 'Bạn bè tới chơi thì sao?', options: ['Không được', 'Được cả đêm', 'Chỉ được cuối tuần', 'Được, trừ lúc khuya'], correct: 3, why: 'いいですよ。でも、よるおそくはだめです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-nghe-2',
      title: 'Bài nghe 2 — Ở viện bảo tàng (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Chụp ảnh ở **đâu** thì được?". Từ mới: **{二|に}かい** = tầng 2.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、しゃしんをとってもいいですか。', ro: 'Sumimasen, shashin o totte mo ii desu ka.', vi: 'Xin lỗi, tôi chụp ảnh được không?' },
        { who: 'うけつけ', voice: 'ja-nam', text: '{一|いっ}かいではとってもいいです。でも、{二|に}かいではとってはいけません。', ro: 'Ikkai de wa totte mo ii desu. Demo, nikai de wa totte wa ikemasen.', vi: 'Ở tầng 1 thì được chụp. Nhưng tầng 2 thì không được.' },
        { who: 'ラン', voice: 'ja-nu', text: '{分|わ}かりました。えにさわってもいいですか。', ro: 'Wakarimashita. E ni sawatte mo ii desu ka.', vi: 'Vâng. Có được chạm vào tranh không?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'いいえ、さわってはいけません。', ro: 'Iie, sawatte wa ikemasen.', vi: 'Không, không được chạm vào.' },
        { who: 'ラン', voice: 'ja-nu', text: 'のどがかわきました。ここで{水|みず}を{飲|の}んでもいいですか。', ro: 'Nodogakawakimashita. Koko de mizu o nonde mo ii desu ka.', vi: 'Tôi khát nước. Uống nước ở đây được không?' },
        { who: 'うけつけ', voice: 'ja-nam', text: 'すみません、ロビーで{飲|の}んでください。いすもありますよ。', ro: 'Sumimasen, robī de nonde kudasai. Isu mo arimasu yo.', vi: 'Xin lỗi chị, chị uống ở sảnh giúp ạ. Có cả ghế nữa.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Chụp ảnh ở đâu thì được?', options: ['Tầng 2', 'Cả hai tầng', 'Không tầng nào', 'Tầng 1'], correct: 3, why: '{一|いっ}かいではとってもいいです. Tầng 2 thì いけません.' },
        { q: 'Lan uống nước ở đâu?', options: ['Ở tầng 2', 'Ở sảnh', 'Trước bức tranh', 'Ngoài đường'], correct: 1, why: 'ロビーで{飲|の}んでください.' },
        { q: 'Câu nào **đúng**?', options: ['Được chạm vào tranh ở tầng 1', 'Sảnh không có ghế', 'Không được chạm vào tranh', 'Bảo tàng cấm mang nước'], correct: 2, why: 'さわってはいけません. Ở sảnh có ghế.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-nghe-3',
      title: 'Bài nghe 3 — Xin nghỉ (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Kim xin gì, **vì sao**, và nộp bài khi nào?".',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: '{先生|せんせい}、すみません。あした{休|やす}んでもいいですか。', ro: 'Sensei, sumimasen. Ashita yasunde mo ii desu ka.', vi: 'Thưa cô, em xin lỗi. Mai em nghỉ được không ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'どうしましたか。', ro: 'Dō shimashita ka.', vi: 'Em làm sao vậy?' },
        { who: 'キム', voice: 'ja-nu', text: '{母|はは}が{日本|にほん}へ{来|き}ますから、くうこうへむかえに{行|い}きたいです。', ro: 'Haha ga Nihon e kimasu kara, kūkō e mukae ni ikitai desu.', vi: 'Mẹ em sang Nhật nên em muốn ra sân bay đón ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'そうですか。ええ、いいですよ。', ro: 'Sō desu ka. Ē, ii desu yo.', vi: 'Vậy à. Ừ, được chứ.' },
        { who: 'キム', voice: 'ja-nu', text: 'ありがとうございます。しゅくだいはげつようびに{出|だ}してもいいですか。', ro: 'Arigatō gozaimasu. Shukudai wa getsuyōbi ni dashite mo ii desu ka.', vi: 'Em cảm ơn cô. Bài tập em nộp vào thứ Hai được không ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'げつようびはだめです。{今日|きょう}{出|だ}してください。', ro: 'Getsuyōbi wa dame desu. Kyō dashite kudasai.', vi: 'Thứ Hai thì không được. Em nộp hôm nay nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Vì sao mai Kim xin nghỉ?', options: ['Vì bị ốm', 'Vì đi du lịch với mẹ', 'Vì chưa làm bài tập', 'Để đón mẹ ở sân bay'], correct: 3, why: '{母|はは}が{日本|にほん}へ{来|き}ますから、くうこうへむかえに{行|い}きたいです.' },
        { q: 'Kim phải nộp bài tập khi nào?', options: ['Ngày mai', 'Thứ Hai', 'Hôm nay', 'Không phải nộp'], correct: 2, why: 'げつようびはだめです。{今日|きょう}{出|だ}してください.' },
        { q: 'Cô Yamada có cho nghỉ không?', options: ['Có', 'Không', 'Chỉ cho nghỉ buổi chiều', 'Cô chưa trả lời'], correct: 0, why: 'ええ、いいですよ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: trên tàu, có một chỗ trống cạnh người lạ, bạn muốn ngồi. **Tình huống B**: bạn quên bút, muốn mượn của bạn bên cạnh.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'ここ、すわってもいいですか。', ro: 'Koko, suwatte mo ii desu ka.', vi: 'Tôi ngồi đây được không?' },
        { who: 'A-2', voice: 'ja-nu', text: 'ここにすわってください。', ro: 'Koko ni suwatte kudasai.', vi: 'Mời ngồi đây.' },
        { who: 'A-3', voice: 'ja-nu', text: 'ここにすわってはいけません。', ro: 'Koko ni suwatte wa ikemasen.', vi: 'Không được ngồi đây.' },
        { who: 'B-1', voice: 'ja-nam', text: 'すみません、ペンをかしてもいいですか。', ro: 'Sumimasen, pen o kashite mo ii desu ka.', vi: 'Xin lỗi, tôi cho mượn bút được không?' },
        { who: 'B-2', voice: 'ja-nam', text: 'すみません、ペンをかりてもいいですか。', ro: 'Sumimasen, pen o karite mo ii desu ka.', vi: 'Xin lỗi, tôi mượn bút được không?' },
        { who: 'B-3', voice: 'ja-nam', text: 'すみません、ペンをわすれてください。', ro: 'Sumimasen, pen o wasurete kudasai.', vi: 'Xin lỗi, hãy quên cây bút đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (muốn ngồi) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Mình muốn ngồi nên xin phép → すわってもいいですか. Câu 2 là mời người khác ngồi.' },
        { q: 'Tình huống B (mượn bút) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Mượn → かります → かりてもいいですか. かします là cho mượn.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'まどをあけてもいいですか。', ro: 'Mado o akete mo ii desu ka.', vi: 'Tôi mở cửa sổ được không?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'カードでもいいですか。', ro: 'Kādo de mo ii desu ka.', vi: 'Thẻ có được không?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'ここでたばこをすってはいけませんよ。', ro: 'Koko de tabako o sutte wa ikemasen yo.', vi: 'Ở đây không được hút thuốc đâu.' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'このじしょ、かりてもいいですか。', ro: 'Kono jisho, karite mo ii desu ka.', vi: 'Quyển từ điển này tôi mượn được không?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: まどをあけてもいいですか。', options: ['ええ、あけましたか。', 'ええ、どうぞ。', 'いいえ、あけてください。'], correct: 1, why: 'Cho phép → どうぞ.' },
        { q: 'Câu 2: カードでもいいですか。', options: ['はい、カードがほしいです。', 'いいえ、カードを{買|か}いました。', 'はい、だいじょうぶです。'], correct: 2, why: 'Hỏi thẻ có được không → だいじょうぶです.' },
        { q: 'Câu 3: ここでたばこをすってはいけませんよ。', options: ['あ、すみません。', 'はい、どうぞ。', 'もちろんいいですよ。'], correct: 0, why: 'Bị nhắc thì xin lỗi.' },
        { q: 'Câu 4: このじしょ、かりてもいいですか。', options: ['すみません、かりてもいいです。', 'すみません、{今|いま}つかっています。', 'はい、じしょです。'], correct: 1, why: 'Từ chối kèm lý do: tôi đang dùng.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b15-noi',
  kind: 'speaking',
  title: 'Nói: xin phép, cho phép, từ chối khéo, kể nội quy',
  goal: 'Đọc trôi 12 câu mẫu, rồi tự xin phép ở lớp, ở nhà trọ, ở cửa hàng và kể nội quy nơi mình sống.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: **ても** đọc liền, lên giọng ở か; **ては** đọc là te-wa.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": nội quy nơi ở, việc hay xin phép.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b15-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 15',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Nhịp nghỉ っ trong とって, つかって, すわって phải rõ.',
      items: [
        { text: 'いいですか。', ipa: 'ii desu ka', vi: 'Được không?' },
        { text: 'ええ、どうぞ。', ipa: 'ē, dōzo', vi: 'Vâng, xin mời.' },
        { text: 'だめです。', ipa: 'dame desu', vi: 'Không được.' },
        { text: '{入|はい}ってもいいですか。', ipa: 'haitte mo ii desu ka', vi: 'Tôi vào được không?' },
        { text: '{見|み}てもいいですか。', ipa: 'mite mo ii desu ka', vi: 'Tôi xem được không?' },
        { text: 'しゃしんをとってもいいですか。', ipa: 'shashin o totte mo ii desu ka', vi: 'Tôi chụp ảnh được không?' },
        { text: 'ここにすわってもいいですか。', ipa: 'koko ni suwatte mo ii desu ka', vi: 'Tôi ngồi đây được không?' },
        { text: 'さわってはいけません。', ipa: 'sawatte wa ikemasen', vi: 'Không được chạm vào.' },
        { text: 'カードでもいいですか。', ipa: 'kādo de mo ii desu ka', vi: 'Thẻ có được không?' },
        { text: 'しずかにしてください。', ipa: 'shizukani shite kudasai', vi: 'Hãy giữ yên lặng.' },
        { text: 'へやでたばこをすってはいけません。', ipa: 'heya de tabako o sutte wa ikemasen', vi: 'Không được hút thuốc trong phòng.' },
        { text: 'すみませんが、じしょをかりてもいいですか。', ipa: 'sumimasenga, jisho o karite mo ii desu ka', vi: 'Xin lỗi, tôi mượn từ điển được không ạ?' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**ては** đọc **te-wa**, không đọc te-ha.',
        '**いけません**: i-ke-ma-se-n, năm nhịp. Đừng nuốt chữ け.',
        '**すって** (hút) ↔ **して** (làm): す mở miệng tròn nhẹ, có nhịp nghỉ.',
        '**かりて** ↔ **かして**: ri và shi. Lẫn hai âm này thì mượn thành cho mượn.',
        '**ちょっと……** khi từ chối: kéo dài và hạ giọng ở cuối. Đọc nhanh, gọn thì nghe thành "đợi chút".',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về nơi ở',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'どこにすんでいますか。', ro: 'Doko ni sunde imasu ka.', vi: 'Bạn sống ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{学校|がっこう}のりょうにすんでいます。', ro: 'Gakkō no ryō ni sunde imasu.', vi: 'Em sống ở ký túc xá của trường ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'りょうでりょうりをしてもいいですか。', ro: 'Ryō de ryōri o shite mo ii desu ka.', vi: 'Ở ký túc xá có được nấu ăn không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、だいどころでしてもいいです。でも、へやではいけません。', ro: 'Hai, daidokoro de shite mo ii desu. Demo, heya de wa ikemasen.', vi: 'Dạ, nấu ở bếp thì được. Nhưng trong phòng thì không ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'ペットはどうですか。', ro: 'Petto wa dō desu ka.', vi: 'Thú cưng thì sao?' },
        { who: 'Thí sinh', role: 'candidate', text: 'ペットはだめです。', ro: 'Petto wa dame desu.', vi: 'Thú cưng thì không được ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'よるおそくかえってもいいですか。', ro: 'Yoru osoku kaette mo ii desu ka.', vi: 'Về khuya có được không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{11時|じゅういちじ}まではいいです。', ro: 'Jūichiji made wa ii desu.', vi: 'Tới 11 giờ thì được ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi nội quy thì đáp theo khung **[việc]てもいいです。でも、[nơi／giờ]では（は）いけません。** Có cả được và không được là đủ hai ý.',
        'Bị hỏi ngược "Tôi … được không?" thì **どうぞ** luôn an toàn.',
        'Không nhớ nội quy thì nói thật: **すみません、よく{分|わ}かりません**.',
        'Muốn điểm cao thì thêm lý do: うるさい**ですから**, あぶない**ですから**.',
      ],
    },
    {
      t: 'speak',
      id: 'b15-noi-ghi-am',
      part: '1',
      questions: [
        'あなたの うちで たばこを すっても いい ですか。',
        'がっこうで なにを しては いけませんか。',
        'テストで じしょを つかっても いい ですか。',
        'ともだちの うちで、よく なにを しますか。',
        'じゅぎょうで スマホを つかっても いい ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b15-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 15 — dịch, cho phép hay cấm, ghép câu, đọc hiểu',
  goal: 'Tự viết câu xin phép, câu cấm kèm lý do, câu "cũng được"; đọc hiểu một tờ nội quy ký túc xá.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: ても hay ては, かります hay かします, く hay に.',
        '**Ghép câu** 6 câu và **đọc hiểu** tờ nội quy ký túc xá Sakura.',
      ],
    },
    {
      t: 'quiz',
      id: 'b15-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'V て も いいです(か) · V て は いけません · N でも いいです(か) · ～く／～に V',
      items: [
        { q: 'Tôi chụp ảnh được không?', answers: ans('しゃしんをとってもいいですか。', 'しゃしん、とってもいいですか。'), hint: 'しゃしん, とります', why: 'とります → とって.' },
        { q: 'Tôi ngồi đây được không?', answers: ans('ここにすわってもいいですか。', 'ここ、すわってもいいですか。'), hint: 'ここ, すわります' },
        { q: 'Dùng máy tính này cũng được.', answers: ans('このパソコンをつかってもいいです。', 'このパソコンをつかってもいいですよ。'), hint: 'この, パソコン, つかいます' },
        { q: 'Không được hút thuốc ở đây.', answers: ans('ここでたばこをすってはいけません。', 'ここでたばこをすってはだめです。'), hint: 'ここ, たばこ, すいます', why: 'Cấm → ては (đọc wa).' },
        { q: 'Vì nguy hiểm nên không được chạm vào.', answers: ans('あぶないですから、さわってはいけません。', 'あぶないですから、さわってはだめです。'), hint: 'あぶない, から, さわります' },
        { q: 'Trà có được không?', answers: ans('おちゃでもいいですか。'), hint: 'おちゃ', why: 'N + でも いいですか.' },
        { q: 'Xin lỗi, tôi mượn cây bút được không?', answers: ans('すみませんが、ペンをかりてもいいですか。', 'すみません、ペンをかりてもいいですか。', 'すみませんがペンをかりてもいいですか。'), hint: 'すみませんが, ペン, かります', why: 'Mượn → かります, không phải かします.' },
        { q: 'Tới 10 giờ thì được.', answers: ans('{10時|じゅうじ}まではいいです。'), hint: '10時, まで' },
        { q: 'Hãy viết tên to lên.', answers: ans('{名前|なまえ}を{大|おお}きく{書|か}いてください。', '{大|おお}きく{名前|なまえ}を{書|か}いてください。'), hint: '名前, 大きい, 書きます', why: '{大|おお}きい → {大|おお}きく + V.' },
        { q: 'Hãy giữ yên lặng.', answers: ans('しずかにしてください。'), hint: 'しずか, します' },
        { q: 'Vì đau đầu nên em về được không ạ?', answers: ans('あたまがいたいですから、かえってもいいですか。'), hint: 'あたま, いたい, かえります' },
        { q: 'Không được để hành lý ở hành lang.', answers: ans('ろうかににもつをおいてはいけません。', 'にもつをろうかにおいてはいけません。', 'ろうかににもつをおいてはだめです。'), hint: 'ろうか, にもつ, おきます', why: 'Đặt: おきます nhóm I → おいて.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'このへやでたばこをすって ___ いけません。', options: ['も', 'が', 'を', 'は'], correct: 3, why: 'Cấm → ては いけません.' },
        { q: '「{入|はい}って ___ いいですか。」「ええ、どうぞ。」', options: ['も', 'は', 'を', 'に'], correct: 0, why: 'Được mời どうぞ → câu xin phép → ても.' },
        { q: 'かばんをここに ___ もいいですか。', options: ['おきて', 'おって', 'おいて', 'おいで'], correct: 2, why: 'おきます (đặt) nhóm I → おいて. おきて là thức dậy.' },
        { q: '「けしゴムを ___ もいいですか。」「ええ、どうぞつかってください。」', options: ['かして', 'かりて', 'かえして', 'かって'], correct: 1, why: 'Người hỏi muốn dùng → mượn → かりて.' },
        { q: 'びじゅつかんのえに ___ はいけません。', options: ['さわいで', 'さわんで', 'さわって', 'さわて'], correct: 2, why: 'さわります: り → って.' },
        { q: 'もうおそいですから、___ あるいてください。', options: ['しずかに', 'しずか', 'しずかな', 'しずかく'], correct: 0, why: 'Tính từ な + に + V.' },
        { q: 'このシャツを ___ もいいですか。', options: ['きって', 'きて', 'きいて', 'くて'], correct: 1, why: 'きます (mặc) nhóm II → きて. きって là con tem.' },
        { q: '「ボールペン ___ いいですか。」「いいえ、えんぴつで{書|か}いてください。」', options: ['では', 'とも', 'がも', 'でも'], correct: 3, why: 'Hỏi thứ thay thế → N でもいいですか.' },
        { q: 'あしたはテストですから、___ ねてください。', options: ['はやく', 'はやい', 'はやいに', 'はやに'], correct: 0, why: 'Tính từ い: い → く + V.' },
        { q: '「ここに{車|くるま}をとめてもいいですか。」「すみません、___。」', options: ['どうぞ', 'もちろんです', 'ここはだめです', 'とめてください'], correct: 2, why: 'すみません mở đầu lời từ chối → だめです.' },
        { q: 'りょうでペットは ___。ねこもだめです。', options: ['かまいません', 'いけません', 'いいです', 'ください'], correct: 1, why: 'Câu sau nói mèo cũng không được nên câu trước là cấm.' },
        { q: 'Thể て của **すてます** và **すいます** lần lượt là:', options: ['すって・すいて', 'すてって・すって', 'すてて・すいて', 'すてて・すって'], correct: 3, why: 'Nhóm II: すてて. Nhóm I い → って: すって.' },
      ],
    },
    {
      t: 'build',
      id: 'b15-bt-ghep',
      title: 'Ghép câu — được, không được',
      items: [
        { vi: 'Tôi mở cửa sổ được không?', chips: ['まど', 'を', 'あけても', 'いいですか。', 'あけては'], answer: ['まど', 'を', 'あけても', 'いいですか。'], ro: 'Mado o akete mo ii desu ka.' },
        { vi: 'Không được vứt rác ở đây.', chips: ['ここに', 'ごみを', 'すてては', 'いけません。', 'すてても'], answer: ['ここに', 'ごみを', 'すてては', 'いけません。'], ro: 'Koko ni gomi o sutete wa ikemasen.' },
        { vi: 'Vì ồn nên không được chơi piano ban đêm.', chips: ['うるさいですから、', 'よる', 'ピアノを', 'ひいては', 'いけません。', 'ひきます'], answer: ['うるさいですから、', 'よる', 'ピアノを', 'ひいては', 'いけません。'], ro: 'Urusai desu kara, yoru piano o hiite wa ikemasen.' },
        { vi: 'Ở sảnh thì được.', chips: ['ロビー', 'で', 'は', 'いいです。', 'も'], answer: ['ロビー', 'で', 'は', 'いいです。'], ro: 'Robī de wa ii desu.' },
        { vi: 'Hôm qua tôi ngủ muộn.', chips: ['きのう', 'は', 'おそく', 'ねました。', 'おそい'], answer: ['きのう', 'は', 'おそく', 'ねました。'], ro: 'Kinō wa osoku nemashita.' },
        { vi: 'Thứ Bảy có được không?', chips: ['どようび', 'でも', 'いい', 'ですか。', 'が'], answer: ['どようび', 'でも', 'いい', 'ですか。'], ro: 'Doyōbi de mo ii desu ka.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — さくらりょうのルール (Nội quy ký túc xá Sakura)',
      intro: 'Tờ nội quy dán ở cửa vào. Đọc rồi trả lời câu hỏi. Từ mới: **りょうのみなさん** = toàn thể mọi người trong ký túc xá.',
      paras: [
        { label: '1', text: 'りょうのみなさんへ。だいどころはあさ{6時|ろくじ}からよる{10時|じゅうじ}までつかってもいいです。りょうりのあと、きれいにしてください。' },
        { label: '2', text: 'おふろとシャワーは{12時|じゅうにじ}までです。せんたくきは{10時|じゅうじ}からつかってはいけません。となりのへやの{人|ひと}がねていますから、しずかにしてください。' },
        { label: '3', text: 'りょうの{中|なか}でたばこをすってはいけません。{外|そと}のいすのところではいいです。ペットはだめです。ろうかにじてんしゃやにもつをおいてはいけません。あぶないです。' },
        { label: '4', text: '{友|とも}だちは{午後|ごご}{9時|くじ}まで{来|き}てもいいです。でも、{友|とも}だちがへやでねてはいけません。ごみはげつようびともくようびのあさに{出|だ}してください。しつもんはすずきに{聞|き}いてください。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Gửi mọi người trong ký túc xá. Bếp dùng được từ 6 giờ sáng tới 10 giờ tối. Nấu ăn xong hãy dọn sạch.',
        '**2**: Bồn tắm và vòi sen tới 12 giờ. Từ 10 giờ không được dùng máy giặt. Người phòng bên đang ngủ nên hãy giữ yên lặng.',
        '**3**: Không được hút thuốc trong ký túc xá. Ở chỗ ghế bên ngoài thì được. Thú cưng thì không được. Không được để xe đạp hay đồ đạc ở hành lang. Nguy hiểm.',
        '**4**: Bạn bè được tới chơi tới 9 giờ tối. Nhưng bạn bè không được ngủ lại trong phòng. Rác thì đổ vào sáng thứ Hai và thứ Năm. Có câu hỏi thì hỏi Suzuki.',
        'Từ mới: **きれいにします** = làm cho sạch · **～のところ** = chỗ …',
      ],
    },
    {
      t: 'mcq',
      id: 'b15-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: '11 giờ tối thì được làm gì?', options: ['Tắm vòi sen', 'Nấu ăn ở bếp', 'Giặt đồ bằng máy', 'Rủ bạn tới chơi'], correct: 0, why: 'シャワーは{12時|じゅうにじ}までです. Bếp tới 10 giờ, máy giặt cấm từ 10 giờ, bạn bè tới 9 giờ.' },
        { q: 'Hút thuốc ở đâu thì được?', options: ['Trong phòng mình', 'Chỗ ghế bên ngoài', 'Ở hành lang', 'Trong bếp'], correct: 1, why: '{外|そと}のいすのところではいいです.' },
        { q: 'Vì sao không được để xe đạp ở hành lang?', options: ['Vì ồn', 'Vì bẩn', 'Vì nguy hiểm', 'Vì hành lang chật'], correct: 2, why: 'ろうかに…おいてはいけません。あぶないです.' },
        { q: 'Rác đổ khi nào?', options: ['Tối thứ Hai và thứ Năm', 'Sáng thứ Hai và thứ Tư', 'Ngày nào cũng được', 'Sáng thứ Hai và thứ Năm'], correct: 3, why: 'げつようびともくようびのあさに{出|だ}してください.' },
        { q: 'Câu nào **đúng** với nội quy?', options: ['Bạn bè không được tới', 'Được nuôi mèo, không được nuôi chó', 'Bạn bè không được ngủ lại trong phòng', 'Bếp dùng được cả đêm, trừ Chủ nhật'], correct: 2, why: '{来|き}てもいいです。でも、…ねてはいけません.' },
      ],
    },
  ],
};

/* ══════════════════════════ 8. KIỂM TRA CHẶNG 3 ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b15-kiem-tra',
  kind: 'review',
  title: 'Kiểm tra chặng 3 (Bài 11–15) — đề kiểu JLPT N5',
  goal: 'Tự đo mình đã nắm chặng 3 tới đâu bằng 55 câu đủ 4 phần như đề JLPT N5; dưới 70% ở phần nào thì biết ôn lại bài nào trước khi sang Bài 16.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài kiểm tra',
      items: [
        'Phủ **Bài 11 → Bài 15**: đếm số lượng và khoảng thời gian, quá khứ của tính từ, so sánh, ほしい・～たい, đi để làm gì, thể て, ～ています, xin phép và cấm.',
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
        '**≥ 50 điểm (90%)**: rất chắc — sang Bài 16 ngay.',
        '**39–49 điểm (70–89%)**: đạt — xem lại các câu sai theo bảng "ôn lại bài nào" ở cuối đề rồi học tiếp.',
        '**Dưới 39 điểm**, hoặc **một phần bất kỳ dưới mức "Đạt"**: dừng lại 1–2 buổi ôn đúng các bài được chỉ ra, làm lại phần đó (đề giữ nguyên, tiến độ lưu theo câu) rồi mới sang Bài 16.',
      ],
    },

    /* ── Phần 1: 文字・語彙 ── */
    { t: 'h', text: 'Phần 1 — もじ・ごい (chữ & từ vựng) · 24 câu' },
    {
      t: 'mcq',
      id: 'b15-kt-doc-han',
      title: 'もんだい1 — Chữ in đậm đọc thế nào? (8 câu)',
      items: [
        { q: 'りんごを **三つ** ください。', options: ['みつ', 'さんつ', 'みっつ', 'むっつ'], correct: 2, why: '(Bài 11) 三つ = みっつ (ba cái). むっつ là 六つ.' },
        { q: 'かぞくは **四人** です。', options: ['よんにん', 'よにん', 'しにん', 'よんひと'], correct: 1, why: '(Bài 11) 四人 = よにん. Người thì 4 đọc よ.' },
        { q: '**空** があおいです。', options: ['そら', 'あき', 'くう', 'うみ'], correct: 0, why: '(Bài 12) 空 đứng một mình = そら (bầu trời).' },
        { q: '**白い** シャツを買いました。', options: ['くろい', 'あかい', 'ひろい', 'しろい'], correct: 3, why: '(Bài 12) 白い = しろい (trắng).' },
        { q: 'この **店** は安いです。', options: ['えき', 'みせ', 'まち', 'へや'], correct: 1, why: '(Bài 13) 店 = みせ (cửa hàng).' },
        { q: '**道** をおしえてください。', options: ['みち', 'まち', 'えき', 'かど'], correct: 0, why: '(Bài 14) 道 = みち (con đường).' },
        { q: 'もういちど **言って** ください。', options: ['きって', 'たって', 'まって', 'いって'], correct: 3, why: '(Bài 14) 言います → 言って (いって).' },
        { q: 'ここで **飲食** をしてはいけません。', options: ['のみたべ', 'いんしょく', 'がいしょく', 'いんしゅく'], correct: 1, why: '(Bài 15) 飲食 = いんしょく (ăn uống). がいしょく là 外食.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-viet-han',
      title: 'もんだい2 — Chữ in đậm viết bằng chữ Hán thế nào? (5 câu)',
      items: [
        { q: '**えき** で会いましょう。', options: ['験', '馬', '訳', '駅'], correct: 3, why: '(Bài 14) 駅: bên trái là 馬 (ngựa), bên phải là 尺.' },
        { q: 'みんな **たって** ください。', options: ['位って', '泣って', '立って', '建って'], correct: 2, why: '(Bài 14) 立って. 位, 泣 đều có 立 nhưng nghĩa khác; 建 là xây dựng.' },
        { q: 'へやに **はいります**。', options: ['人ります', '入ります', '八ります', '出ります'], correct: 1, why: '(Bài 13) 入: nét phải dài hơn, đè lên nét trái. 人 là người.' },
        { q: 'いい **てんき** ですね。', options: ['天気', '元気', '電気', '大気'], correct: 0, why: '(Bài 12) 天気 (THIÊN KHÍ). 元気 = げんき, 電気 = でんき.' },
        { q: 'まいにち **がっこう** へ行きます。', options: ['学校', '学枚', '学林', '字校'], correct: 0, why: '(Bài 13) 学校: 校 có bộ 木 và 交. 字 là chữ viết.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-tu-ngu-canh',
      title: 'もんだい3 — Chọn từ đúng cho chỗ（　）(7 câu)',
      items: [
        { q: 'きってを五（　）ください。', options: ['{本|ほん}', 'だい', 'さつ', 'まい'], correct: 3, why: '(Bài 11) Vật mỏng, phẳng → まい.' },
        { q: 'うちから{大学|だいがく}までバスで{一時間|いちじかん}ぐらい（　）。', options: ['つかいます', 'かかります', 'あるきます', 'おわります'], correct: 1, why: '(Bài 11) Mất bao lâu → かかります.' },
        { q: 'きのうはあつかったですが、{今日|きょう}は（　）です。', options: ['おもい', 'すずしい', 'わかい', 'せまい'], correct: 1, why: '(Bài 12) Đối lại với nóng, nói thời tiết → すずしい.' },
        { q: 'のどがかわきました。{何|なに}か（　）です。', options: ['{食|た}べたい', '{見|み}たい', '{飲|の}みたい', 'あそびたい'], correct: 2, why: '(Bài 13) Khát nước → {飲|の}みたい.' },
        { q: 'つぎのかどを{右|みぎ}へ（　）ください。', options: ['まがって', 'あるって', 'とめて', 'すわって'], correct: 0, why: '(Bài 14) Rẽ → まがります → まがって.' },
        { q: 'くらいですから、{電気|でんき}を（　）ください。', options: ['けして', 'あけて', 'つけて', 'しめて'], correct: 2, why: '(Bài 14) Tối thì bật đèn → つけて. けして là tắt.' },
        { q: 'このへやは（　）です。たばこをすってはいけません。', options: ['ただ', 'ルール', 'きんえん', 'せき'], correct: 2, why: '(Bài 15) Cấm hút thuốc = きんえん.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-cung-nghia',
      title: 'もんだい4 — Chọn câu có nghĩa GẦN NHẤT với câu đã cho (4 câu)',
      items: [
        { q: '**ねこはいぬより{小|ちい}さいです。**', options: ['ねこはいぬより{大|おお}きいです。', 'いぬとねこはおなじです。', 'いぬはとても{小|ちい}さいです。', 'いぬはねこより{大|おお}きいです。'], correct: 3, why: '(Bài 12) Mèo nhỏ hơn chó ⇔ chó lớn hơn mèo. Đổi chỗ hai vế thì đổi luôn tính từ.' },
        { q: '**えいがはおもしろくなかったです。**', options: ['えいがはたのしかったです。', 'えいがはつまらなかったです。', 'えいがはみじかかったです。', 'えいがは{見|み}ませんでした。'], correct: 1, why: '(Bài 12) Không hay ⇔ chán (つまらない).' },
        { q: '**あには{東京|とうきょう}にすんでいます。**', options: ['あにのうちは{東京|とうきょう}にあります。', 'あには{東京|とうきょう}へ{行|い}きたいです。', 'あには{東京|とうきょう}ではたらきたいです。', 'あにはきのう{東京|とうきょう}へ{行|い}きました。'], correct: 0, why: '(Bài 14) Sống ở Tokyo ⇔ nhà ở Tokyo.' },
        { q: '**ここでしゃしんをとってはいけません。**', options: ['ここでしゃしんをとってください。', 'ここでしゃしんをとりたいです。', 'ここはしゃしんがだめです。', 'ここでしゃしんをとりました。'], correct: 2, why: '(Bài 15) いけません ⇔ だめです.' },
      ],
    },

    /* ── Phần 2: 文法 ── */
    { t: 'h', text: 'Phần 2 — ぶんぽう (ngữ pháp) · 17 câu' },
    {
      t: 'mcq',
      id: 'b15-kt-tro-tu',
      title: 'もんだい1 — Chọn từ cho chỗ（　）(9 câu)',
      items: [
        { q: '{一週間|いっしゅうかん}（　）{二|に}かいスーパーへ{行|い}きます。', options: ['で', 'を', 'に', 'が'], correct: 2, why: '(Bài 11) Tần suất: khoảng thời gian + に + số lần.' },
        { q: '{電車|でんしゃ}はバス（　）はやいです。', options: ['より', 'ほう', 'から', 'まで'], correct: 0, why: '(Bài 12) A は B より = A hơn B.' },
        { q: 'くだものの{中|なか}（　）、みかんがいちばんすきです。', options: ['に', 'で', 'を', 'と'], correct: 1, why: '(Bài 12) Trong phạm vi … → の{中|なか}で.' },
        { q: '{新|あたら}しいカメラ（　）ほしいです。', options: ['を', 'に', 'で', 'が'], correct: 3, why: '(Bài 13) ほしい đi với が.' },
        { q: 'デパートへくつを{買|か}い（　）{行|い}きます。', options: ['を', 'へ', 'に', 'で'], correct: 2, why: '(Bài 13) Đi để làm gì: V(bỏ ます) + に {行|い}きます.' },
        { q: 'りょうしんはハノイ（　）すんでいます。', options: ['に', 'で', 'を', 'へ'], correct: 0, why: '(Bài 14) Nơi sinh sống → に.' },
        { q: 'すみません、もういちど（　）ください。', options: ['{言|い}います', '{言|い}い', '{言|い}いて', '{言|い}って'], correct: 3, why: '(Bài 14) Nhờ → thể て: い → って.' },
        { q: '「もうばんごはんを{食|た}べましたか。」「いいえ、まだ（　）。」', options: ['{食|た}べませんでした', '{食|た}べていません', '{食|た}べました', '{食|た}べています'], correct: 1, why: '(Bài 14) Chưa → まだ + ていません.' },
        { q: '「ここにすわって（　）いいですか。」「どうぞ。」', options: ['も', 'は', 'に', 'を'], correct: 0, why: '(Bài 15) Xin phép → ても いいですか.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-sap-xep',
      title: 'もんだい2 — Sắp xếp: từ nào đứng ở vị trí ★? (4 câu)',
      items: [
        { q: 'つくえの{上|うえ}に ＿＿ ＿＿ ★ ＿＿。（ 1. が　2. {本|ほん}　3. {三|さん}さつ　4. あります ）', options: ['が', '{本|ほん}', '{三|さん}さつ', 'あります'], correct: 2, why: '(Bài 11) Câu đúng: つくえ の {上|うえ} に {本|ほん} が **{三|さん}さつ** あります。 → ★ = {三|さん}さつ.' },
        { q: '{日本|にほん}で ＿＿ ＿＿ ★ ＿＿ か。（ 1. {高|たか}い　2. いちばん　3. {山|やま}は　4. どれです ）', options: ['{高|たか}い', 'いちばん', '{山|やま}は', 'どれです'], correct: 2, why: '(Bài 12) Câu đúng: {日本|にほん} で いちばん {高|たか}い **{山|やま} は** どれ です か。 → ★ = {山|やま}は.' },
        { q: 'どようびにうみ ＿＿ ＿＿ ★ ＿＿ です。（ 1. に　2. へ　3. {行|い}きたい　4. およぎ ）', options: ['に', 'へ', '{行|い}きたい', 'およぎ'], correct: 0, why: '(Bài 13) Câu đúng: どようび に うみ へ およぎ **に** {行|い}きたい です。 → ★ = に.' },
        { q: 'ここで ＿＿ ＿＿ ★ ＿＿。（ 1. たばこを　2. は　3. すって　4. いけません ）', options: ['たばこを', 'は', 'すって', 'いけません'], correct: 1, why: '(Bài 15) Câu đúng: ここ で たばこ を すって **は** いけません。 → ★ = は.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい3 — Đoạn văn có chỗ trống (4 câu)',
      intro: 'Lan viết về kỳ nghỉ đông. Đọc cả đoạn, rồi chọn từ cho các chỗ （１）–（４）.',
      paras: [
        { text: 'ふゆ{休|やす}みに、キムさんとほっかいどうへスキーを（１）{行|い}きました。ひこうきで{行|い}きました。ひこうきは{電車|でんしゃ}（２）はやいです。' },
        { text: 'ほっかいどうはとても（３）です。ゆきがたくさんありました。スキーはむずかしかったですが、たのしかったです。' },
        { text: '{今|いま}、うちでしゃしんを（４）います。また{行|い}きたいです。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-doan-van',
      title: 'Câu hỏi もんだい3 (4 câu)',
      items: [
        { q: '（１）', options: ['してに', 'しに', 'しますに', 'するを'], correct: 1, why: '(Bài 13) Đi để trượt tuyết: スキーを し(ます) + に {行|い}きました.' },
        { q: '（２）', options: ['ほう', 'ずっと', 'いちばん', 'より'], correct: 3, why: '(Bài 12) Nhanh hơn tàu điện → {電車|でんしゃ}より.' },
        { q: '（３）', options: ['さむいでした', 'さむいかった', 'さむかった', 'さむく'], correct: 2, why: '(Bài 12) Kể chuyện đã qua, tính từ い → ～かった.' },
        { q: '（４）', options: ['{見|み}て', '見', '見って', '{見|み}た'], correct: 0, why: '(Bài 14) "Đang xem" → {見|み}ています. {見|み}ます thuộc nhóm II.' },
      ],
    },

    /* ── Phần 3: 読解 ── */
    { t: 'h', text: 'Phần 3 — どっかい (đọc hiểu) · 5 câu' },
    {
      t: 'passage',
      title: 'もんだい1 — マイクさんのメール (Thư của Mike)',
      intro: 'Mike viết cho Tanaka. Đọc rồi trả lời 3 câu hỏi. (Không bật romaji — như đề thật.)',
      paras: [
        { text: 'たなかさん、こんにちは。{先週|せんしゅう}{新|あたら}しいアパートに{入|はい}りました。{前|まえ}のへやよりずっとひろいです。{駅|えき}からあるいて{5分|ごふん}です。' },
        { text: 'アパートはきれいですが、ルールがあります。ペットはだめです。よる{10時|じゅうじ}からギターをひいてはいけません。でも、{友|とも}だちは{来|き}てもいいです。' },
        { text: 'にちようびにあそびに{来|き}ませんか。いっしょにばんごはんをつくりましょう。{飲|の}みものをもって{来|き}てください。{駅|えき}でまっています。マイク' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-doc-hieu-1',
      title: 'Câu hỏi もんだい1 (3 câu)',
      items: [
        { q: 'Phòng mới so với phòng cũ thế nào?', options: ['Rộng hơn nhiều', 'Chật hơn', 'Rẻ hơn nhiều', 'Xa ga hơn'], correct: 0, why: '(Bài 12) {前|まえ}のへやよりずっとひろいです.' },
        { q: 'Ở căn hộ này, việc gì **không** được làm?', options: ['Mời bạn tới chơi', 'Chơi ghi ta lúc 11 giờ đêm', 'Nấu ăn', 'Chơi ghi ta buổi chiều'], correct: 1, why: '(Bài 15) よる{10時|じゅうじ}からギターをひいてはいけません.' },
        { q: 'Tanaka cần mang gì tới?', options: ['Đồ ăn', 'Ghi ta', 'Không cần mang gì', 'Đồ uống'], correct: 3, why: '(Bài 14) {飲|の}みものをもって{来|き}てください.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい2 — おしらせ (Thông báo)',
      intro: 'Tờ thông báo ở bể bơi thành phố. Tìm thông tin để trả lời 2 câu hỏi.',
      paras: [
        { label: 'さくらプール', text: '{8月|はちがつ}{1日|ついたち}から{8月|はちがつ}{20日|はつか}まで、{毎日|まいにち}{午前|ごぜん}{9時|くじ}から{午後|ごご}{5時|ごじ}までです。' },
        { label: 'いくら', text: '{大人|おとな}は{400円|よんひゃくえん}、{子|こ}どもは{200円|にひゃくえん}です。{子|こ}どもは{大人|おとな}といっしょに{来|き}てください。' },
        { label: 'ルール', text: 'プールのよこで{食|た}べてはいけません。{食|た}べものはしょくどうで{食|た}べてください。{飲|の}みものはいいです。しゃしんをとってはいけません。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-doc-hieu-2',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Bố mẹ và hai con đi bơi thì hết bao nhiêu?', options: ['600 yên', '1.000 yên', '1.200 yên', '800 yên'], correct: 2, why: '(Bài 11) 400×2 + 200×2 = 1.200 yên.' },
        { q: 'Câu nào **đúng** với thông báo?', options: ['Được uống nước cạnh bể bơi', 'Được ăn cạnh bể bơi', 'Được chụp ảnh cạnh bể bơi', 'Trẻ em đi một mình được'], correct: 0, why: '(Bài 15) {飲|の}みものはいいです. Ăn và chụp ảnh thì いけません; trẻ em phải đi cùng người lớn.' },
      ],
    },

    /* ── Phần 4: 聴解 ── */
    { t: 'h', text: 'Phần 4 — ちょうかい (nghe) · 9 câu' },
    {
      t: 'listen',
      id: 'b15-kt-nghe-1',
      title: 'もんだい1 — Mua gì, mấy cái? (課題理解)',
      note: 'Dạng 課題理解. Nghe 2 lần rồi trả lời: "Kim mua **gì**, **mấy cái**, hết **bao nhiêu tiền**?".',
      lines: [
        { who: 'てんいん', voice: 'ja-nam', text: 'いらっしゃいませ。', ro: 'Irasshaimase.', vi: 'Kính chào quý khách.' },
        { who: 'キム', voice: 'ja-nu', text: 'すみません、このりんごはいくらですか。', ro: 'Sumimasen, kono ringo wa ikura desu ka.', vi: 'Xin lỗi, táo này bao nhiêu tiền?' },
        { who: 'てんいん', voice: 'ja-nam', text: '{一|ひと}つ{150円|ひゃくごじゅうえん}です。みかんは{五|いつ}つで{300円|さんびゃくえん}ですよ。', ro: 'Hitotsu hyakugojūen desu. Mikan wa itsutsu de sanbyakuen desu yo.', vi: 'Một quả 150 yên. Quýt thì năm quả 300 yên ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、りんごを{四|よっ}つください。', ro: 'Ja, ringo o yottsu kudasai.', vi: 'Vậy cho tôi bốn quả táo.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'みかんはいかがですか。', ro: 'Mikan wa ikaga desu ka.', vi: 'Quý khách lấy quýt không ạ?' },
        { who: 'キム', voice: 'ja-nu', text: 'みかんはうちにまだありますから……。', ro: 'Mikan wa uchi ni mada arimasu kara……', vi: 'Quýt thì ở nhà tôi vẫn còn nên…' },
        { who: 'てんいん', voice: 'ja-nam', text: 'はい。{600円|ろっぴゃくえん}です。', ro: 'Hai. Roppyakuen desu.', vi: 'Vâng. 600 yên ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-nghe-1-cau',
      title: 'Câu hỏi もんだい1 (2 câu)',
      items: [
        { q: 'Kim mua gì?', options: ['Năm quả quýt', 'Bốn quả táo', 'Bốn quả táo và năm quả quýt', 'Ba quả táo'], correct: 1, why: '(Bài 11) りんごを{四|よっ}つください. Quýt thì từ chối vì nhà còn.' },
        { q: 'Kim trả bao nhiêu?', options: ['300 yên', '900 yên', '600 yên', '150 yên'], correct: 2, why: '(Bài 11) 150×4 = {600円|ろっぴゃくえん}.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-kt-nghe-2',
      title: 'もんだい2 — Chuyến đi thế nào? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Tanaka thích **gì nhất**, và lần sau muốn đi **mùa nào**?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'たなかさん、{京都|きょうと}はどうでしたか。', ro: 'Tanaka-san, Kyōto wa dōdeshita ka.', vi: 'Tanaka ơi, Kyoto thế nào?' },
        { who: 'たなか', voice: 'ja-nam', text: 'とてもよかったです。おてらがきれいでした。でも、{人|ひと}が{多|おお}かったです。', ro: 'Totemo yokatta desu. Otera ga kirei deshita. Demo, hito ga ōkatta desu.', vi: 'Tuyệt lắm. Chùa đẹp. Nhưng đông người.' },
        { who: 'ラン', voice: 'ja-nu', text: '{何|なに}がいちばんよかったですか。', ro: 'Nani ga ichiban yokatta desu ka.', vi: 'Cái gì tuyệt nhất?' },
        { who: 'たなか', voice: 'ja-nam', text: 'りょうりですね。りょかんのばんごはんがいちばんよかったです。', ro: 'Ryōri desu ne. Ryokan no bangohan ga ichiban yokatta desu.', vi: 'Món ăn nhỉ. Bữa tối ở quán trọ là tuyệt nhất.' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。わたしも{行|い}きたいです。', ro: 'Ii desu ne. Watashi mo ikitai desu.', vi: 'Thích thế. Mình cũng muốn đi.' },
        { who: 'たなか', voice: 'ja-nam', text: 'ぼくもまた{行|い}きたいです。なつはあつかったですから、つぎはあきに{行|い}きます。', ro: 'Boku mo mata ikitai desu. Natsu wa atsukatta desu kara, tsugi wa aki ni ikimasu.', vi: 'Mình cũng muốn đi nữa. Mùa hè nóng quá nên lần sau mình đi mùa thu.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-nghe-2-cau',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Tanaka thấy cái gì tuyệt nhất?', options: ['Ngôi chùa cổ ở Kyoto', 'Bữa tối ở quán trọ', 'Cảnh mùa thu', 'Thời tiết'], correct: 1, why: '(Bài 12) りょかんのばんごはんがいちばんよかったです. Chùa thì đẹp nhưng không phải nhất.' },
        { q: 'Lần sau Tanaka đi mùa nào, vì sao?', options: ['Mùa thu, vì mùa hè nóng', 'Mùa hè, vì ít người', 'Mùa đông, vì có tuyết', 'Mùa thu, vì ít người'], correct: 0, why: '(Bài 12, 13) なつはあつかったですから、つぎはあきに{行|い}きます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-kt-nghe-3',
      title: 'もんだい3 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu. **Tình huống A**: ở cửa hàng quần áo, bạn muốn mặc thử áo. **Tình huống B**: bạn lên taxi, muốn tài xế dừng trước ga.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'このシャツをきてください。', ro: 'Kono shatsu o kite kudasai.', vi: 'Hãy mặc áo này.' },
        { who: 'A-2', voice: 'ja-nu', text: 'このシャツをきてはいけません。', ro: 'Kono shatsu o kite wa ikemasen.', vi: 'Không được mặc áo này.' },
        { who: 'A-3', voice: 'ja-nu', text: 'このシャツをきてもいいですか。', ro: 'Kono shatsu o kite mo ii desu ka.', vi: 'Tôi mặc thử áo này được không?' },
        { who: 'B-1', voice: 'ja-nam', text: '{駅|えき}の{前|まえ}でとめてください。', ro: 'Eki no mae de tomete kudasai.', vi: 'Hãy dừng trước ga.' },
        { who: 'B-2', voice: 'ja-nam', text: '{駅|えき}の{前|まえ}でとめました。', ro: 'Eki no mae de tomemashita.', vi: 'Tôi đã dừng trước ga.' },
        { who: 'B-3', voice: 'ja-nam', text: '{駅|えき}の{前|まえ}でまちました。', ro: 'Eki no mae de machimashita.', vi: 'Tôi đã đợi trước ga.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-nghe-3-cau',
      title: 'Câu hỏi もんだい3 (2 câu)',
      items: [
        { q: 'Tình huống A (mặc thử áo) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: '(Bài 15) Xin phép → きてもいいですか.' },
        { q: 'Tình huống B (nhờ dừng xe) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: '(Bài 14) Nhờ → とめてください.' },
      ],
    },
    {
      t: 'listen',
      id: 'b15-kt-nghe-4',
      title: 'もんだい4 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 3 câu, mỗi câu chỉ nghe 2 lần.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'ごきょうだいは{何人|なんにん}ですか。', ro: 'Gokyōdai wa nannin desu ka.', vi: 'Bạn có mấy anh chị em?' },
        { who: 'Câu 2', voice: 'ja-nu', text: 'コーヒーとこうちゃと、どちらがいいですか。', ro: 'Kōhī to kōcha to, dochira ga ii desu ka.', vi: 'Cà phê với trà đen, bạn muốn cái nào?' },
        { who: 'Câu 3', voice: 'ja-nam', text: '{今|いま}、{何|なに}をしていますか。', ro: 'Ima, nani o shite imasu ka.', vi: 'Bây giờ bạn đang làm gì?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-nghe-4-cau',
      title: 'Câu hỏi もんだい4 — chọn câu đáp (3 câu)',
      items: [
        { q: 'Câu 1: ごきょうだいは{何人|なんにん}ですか。', options: ['{三|さん}さつです。', '{三|さん}まいです。', '{三人|さんにん}です。'], correct: 2, why: '(Bài 11) Đếm người → {人|ひと}.' },
        { q: 'Câu 2: コーヒーとこうちゃと、どちらがいいですか。', options: ['こうちゃがいいです。', 'はい、いいです。', 'こうちゃはありました。'], correct: 0, why: '(Bài 12) どちら hỏi chọn một → ～がいいです. Không đáp はい.' },
        { q: 'Câu 3: {今|いま}、{何|なに}をしていますか。', options: ['てがみを{書|か}いてください。', 'てがみを{書|か}いています。', 'てがみを{書|か}いてもいいです。'], correct: 1, why: '(Bài 14) Hỏi đang làm gì → ています.' },
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Chấm điểm & ôn lại' },
    {
      t: 'table',
      caption: 'Dưới 70% ở phần / nhóm câu nào → ôn lại bài nào',
      head: ['Nhóm câu bạn sai nhiều', 'Ôn lại', 'Ôn gì trước tiên'],
      rows: [
        ['Câu về まい・{本|ほん}・さつ・{人|ひと}, かかります, tần suất, tính tiền', '**Bài 11**', 'Bảng trợ số từ; số đứng ngay trước động từ; khoảng thời gian + に + số lần.'],
        ['Câu về ～かった・でした, より, いちばん', '**Bài 12**', 'Bảng quá khứ hai nhóm い／な; よかった; khung A は B より.'],
        ['Câu về ほしい, ～たい, ～に{行|い}きます, {何|なに}か', '**Bài 13**', 'が với ほしい; bỏ ます + たい; bỏ ます + に{行|い}きます.'],
        ['Câu về thể て, ～ています, まだ～ていません', '**Bài 14**', 'Ba nhóm động từ và bảng chia て; に với すんでいます, で với はたらいています.'],
        ['Câu về ～てもいい, ～てはいけません, だめ', '**Bài 15**', 'Cặp も いい ↔ は いけません; かります ↔ かします; く／に + V.'],
        ['Đọc và viết chữ Hán (もんだい1, 2 của Phần 1)', '**Mục Chữ Hán** của Bài 11–15', 'Số đếm đồ vật; viết lại {駅|えき}・{道|みち}・気・校; từ ghép {飲食|いんしょく}・{外出|がいしゅつ}.'],
        ['Phần nghe (ちょうかい) dưới 7/9', '**Mục Nghe** của Bài 13–15', 'Ghi số ra giấy; nghe ても hay ては; chờ câu sau でも, から.'],
        ['Phần đọc (どっかい) dưới 4/5', '**Mục Bài tập** (bài đọc) của Bài 12–15', 'Đọc câu hỏi trước, rồi dò lại đúng câu chứa từ khoá trong bài.'],
      ],
    },
    {
      t: 'note',
      title: 'Trước khi sang Bài 16',
      items: [
        'Bài 16 dùng lại **thể て** để **nối nhiều việc**: あさおき**て**、パンを{食|た}べ**て**、{学校|がっこう}へ{行|い}きます. Chia て chưa nhanh thì làm lại bảng của Bài 14, đọc to 20 động từ trong một phút.',
        'Gọi 📞 **CuongMini** và tự nói 6 câu: đi du lịch hồi nào, thế nào; thích mùa nào nhất; muốn mua gì; đang sống ở đâu; nhờ một việc; xin phép một việc. Nói trôi được là bạn đã xong chặng 3. 🎉',
      ],
    },
  ],
};

export const BAI_15: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP, KIEM_TRA];
