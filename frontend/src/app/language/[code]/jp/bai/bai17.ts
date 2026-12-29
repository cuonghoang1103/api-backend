/**
 * KHOÁ JP · Bài 17 — Thể ない: ～ないでください, ～なければなりません, ～なくてもいいです, ～までに, N は (đưa tân ngữ lên đầu) (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả lời hẹn ～ないでください (Bài 14). ～なくてはいけません, ～ないと chỉ nhận mặt.
 * Bổ nghĩa danh từ bằng động từ để Bài 22.
 *
 * Chữ viết: ôn chữ cũ trong từ ghép ({食前|しょくぜん}, {年上|としうえ}) và ở thể ない ({来|こ}ない);
 * chữ N4 gặp trong từ của bài (医, 病, 切) ghi rõ "nhận mặt là đủ".
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * いしゃ (bác sĩ), てんいん (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng các dạng "phải" cùng nghĩa.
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
      // なければなりません ≈ なければいけません ≈ なくてはなりません ≈ なくてはいけません
      for (const p of ['なければなりません', 'なければいけません', 'なくてはなりません', 'なくてはいけません']) out.add(b.replace(/な(ければ|くては)(なり|いけ)ません/g, p));
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b17-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: むりを しないで ください・くつを ぬがなければ なりません・来なくても いいです',
  goal: 'Hiểu lời dặn của bác sĩ, biết việc phải làm và việc không cần làm, nhờ người khác đừng làm một việc.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 17 — hôm nay học gì',
      items: [
        '**V ないで ください** = đừng V, xin đừng V.',
        '**V なければ なりません** = phải V.',
        '**V なくても いいです** = không cần V, không V cũng được.',
        '**[mốc giờ] までに** = trước, chậm nhất là lúc ….',
        'Nền của cả bài là **thể ない**: {飲|の}みます → {飲|の}ま**ない**.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 17 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Đi khám bệnh', 'Nói triệu chứng, hiểu lời dặn uống thuốc và kiêng gì.', '～ないでください, ～なければなりません'],
        ['2. Vào nhà trọ kiểu Nhật', 'Biết cởi giày ở đâu, đi dép ở đâu, việc gì đừng làm.', '～ないでください, ～なければなりません'],
        ['3. Hỏi về hạn nộp giấy tờ', 'Hỏi có phải nộp không, nộp trước ngày nào, có cần tới không.', '～までに, ～なくてもいいです'],
      ],
    },
    {
      t: 'p',
      text: 'Bài 14, 15 dạy bạn bảo người khác **làm** và **được làm**. Bài này là mặt còn lại: **đừng làm**, **phải làm**, **không cần làm**. Ba mẫu dài, nhưng cùng đi ra từ một gốc: thể ない. Chia được thể ない là xong hai phần ba bài.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Ở phòng khám: どうしましたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan bị sốt từ hôm qua, đi khám ở phòng khám gần trường.',
    },
    {
      t: 'dialogue',
      title: 'Trong phòng khám',
      lines: [
        { who: 'いしゃ', role: 'b', text: 'どうしましたか。', ro: 'Dō shimashita ka.', vi: 'Chị bị làm sao?' },
        { who: 'ラン', role: 'a', text: 'きのうからねつがあります。のどもいたいです。', ro: 'Kinō kara netsu ga arimasu. Nodo mo itai desu.', vi: 'Em sốt từ hôm qua. Họng cũng đau ạ.' },
        { who: 'いしゃ', role: 'b', text: 'ちょっと{見|み}せてください。……ああ、かぜですね。くすりを{出|だ}します。', ro: 'Chotto misete kudasai. …… Ā, kaze desu ne. Kusuri o dashimasu.', vi: 'Cho tôi xem nào. … À, cảm rồi. Tôi kê thuốc nhé.' },
        { who: 'ラン', role: 'a', text: '{毎日|まいにち}{飲|の}まなければなりませんか。', ro: 'Mainichi nomanakereba narimasen ka.', vi: 'Em phải uống hằng ngày ạ?' },
        { who: 'いしゃ', role: 'b', text: 'ええ、{三日間|みっかかん}{飲|の}んでください。{食後|しょくご}に{飲|の}まなければなりません。', ro: 'Ē, mikkakan nonde kudasai. Shokugo ni nomanakereba narimasen.', vi: 'Vâng, chị uống ba ngày. Phải uống sau bữa ăn.' },
        { who: 'ラン', role: 'a', text: 'おふろに{入|はい}ってもいいですか。', ro: 'Ofuro ni haitte mo ii desu ka.', vi: 'Em tắm bồn được không ạ?' },
        { who: 'いしゃ', role: 'b', text: '{今日|きょう}は{入|はい}らないでください。はやくねて、むりをしないでくださいね。', ro: 'Kyō wa hairanaide kudasai. Hayaku nete, muri o shinaide kudasai ne.', vi: 'Hôm nay chị đừng tắm. Ngủ sớm và đừng gắng sức nhé.' },
        { who: 'ラン', role: 'a', text: 'はい。ありがとうございました。', ro: 'Hai. Arigatō gozaimashita.', vi: 'Vâng. Em cảm ơn bác sĩ.' },
        { who: 'いしゃ', role: 'b', text: 'おだいじに。', ro: 'Odaijini.', vi: 'Chị giữ gìn sức khoẻ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{飲|の}まなければなりません**: {飲|の}みます → {飲|の}ま**ない** → bỏ い thêm **ければなりません**. "Không uống thì không xong" = phải uống.',
        '**{入|はい}らないでください**: {入|はい}ります → {入|はい}ら**ない** + でください. Đừng vào (bồn tắm).',
        '**{食後|しょくご}に** (しょくごに) = sau bữa ăn. Từ ghép của Bài 16.',
        '**くすりを{飲|の}みます**: uống thuốc cũng dùng {飲|の}みます.',
        '**おだいじに**: câu cuối cùng ở mọi phòng khám, chỉ nói với người ốm. Đáp: ありがとうございます.',
        'Lời dặn trong bài chỉ để học tiếng. Ốm thật thì theo lời bác sĩ của bạn.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'どうしましたか。——きのうからねつがあります。', ro: 'Dō shimashita ka. — Kinō kara netsu ga arimasu.', vi: 'Bạn bị làm sao? — Tôi sốt từ hôm qua.' },
        { en: '{食後|しょくご}にくすりを{飲|の}まなければなりません。', ro: 'Shokugo ni kusuri o nomanakereba narimasen.', vi: 'Phải uống thuốc sau bữa ăn.' },
        { en: '{今日|きょう}はおふろに{入|はい}らないでください。', ro: 'Kyō wa ofuro ni hairanaide kudasai.', vi: 'Hôm nay đừng tắm bồn.' },
        { en: 'むりをしないでください。', ro: 'Muri o shinaide kudasai.', vi: 'Đừng gắng sức.' },
        { en: 'おだいじに。', ro: 'Odaijini.', vi: 'Giữ gìn sức khoẻ nhé.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Nhà trọ kiểu Nhật: ここで くつを ぬいで ください' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike và Tanaka tới một ryokan. Đây là lần đầu Mike ở nhà trọ kiểu Nhật.',
    },
    {
      t: 'dialogue',
      title: 'Ở cửa ryokan',
      lines: [
        { who: 'てんいん', role: 'b', text: 'いらっしゃいませ。ここでくつをぬいでください。', ro: 'Irasshaimase. Koko de kutsu o nuide kudasai.', vi: 'Kính chào quý khách. Xin quý khách cởi giày ở đây ạ.' },
        { who: 'マイク', role: 'b', text: 'くつをぬがなければなりませんか。', ro: 'Kutsu o nuganakereba narimasen ka.', vi: 'Phải cởi giày à?' },
        { who: 'たなか', role: 'b', text: 'ええ。うちの{中|なか}ではくつをはかないでください。このスリッパをはきます。', ro: 'Ē. Uchi no naka de wa kutsu o hakanaide kudasai. Kono surippa o hakimasu.', vi: 'Ừ. Trong nhà đừng đi giày. Đi dép này.' },
        { who: 'マイク', role: 'b', text: 'はい。へやの{中|なか}もスリッパですか。', ro: 'Hai. Heya no naka mo surippa desu ka.', vi: 'Ừ. Trong phòng cũng đi dép à?' },
        { who: 'たなか', role: 'b', text: 'いいえ。たたみの{上|うえ}ではスリッパもぬがなければなりません。', ro: 'Iie. Tatami no ue de wa surippa mo nuganakereba narimasen.', vi: 'Không. Trên chiếu tatami thì phải cởi cả dép nữa.' },
        { who: 'てんいん', role: 'b', text: 'ばんごはんは{7時|しちじ}です。おくれないでくださいね。', ro: 'Bangohan wa shichiji desu. Okurenaide kudasai ne.', vi: 'Bữa tối lúc 7 giờ. Quý khách đừng tới trễ ạ.' },
        { who: 'マイク', role: 'b', text: '{分|わ}かりました。ふとんはじぶんでしかなければなりませんか。', ro: 'Wakarimashita. Futon wa jibun de shikanakereba narimasen ka.', vi: 'Vâng. Đệm thì tôi phải tự trải ạ?' },
        { who: 'てんいん', role: 'b', text: 'いいえ、しかなくてもいいですよ。', ro: 'Iie, shikanakute mo ii desu yo.', vi: 'Không ạ, quý khách không cần trải đâu.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**はかないでください**: はきます → はか**ない**. Đừng đi (giày).',
        '**ぬがなければなりません**: ぬぎます → ぬが**ない** → phải cởi.',
        '**しかなくてもいいです**: しきます (trải) → しか**ない** → bỏ い thêm **くてもいいです** = không cần trải.',
        '**たたみの{上|うえ}ではスリッパも**: は đối chiếu (trên tatami **thì**), も (**cả** dép **cũng**).',
        '**ふとん** = đệm chăn trải sàn · **じぶんで** = tự mình.',
        'Tới nhà người Nhật cũng vậy: cởi giày ở cửa, quay mũi giày ra ngoài.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ここでくつをぬいでください。', ro: 'Koko de kutsu o nuide kudasai.', vi: 'Hãy cởi giày ở đây.' },
        { en: 'うちの{中|なか}でくつをはかないでください。', ro: 'Uchi no naka de kutsu o hakanaide kudasai.', vi: 'Trong nhà đừng đi giày.' },
        { en: 'スリッパもぬがなければなりません。', ro: 'Surippa mo nuganakereba narimasen.', vi: 'Cũng phải cởi cả dép.' },
        { en: 'ばんごはんにおくれないでください。', ro: 'Bangohan ni okurenaide kudasai.', vi: 'Đừng tới trễ bữa tối.' },
        { en: 'ふとんはしかなくてもいいです。', ro: 'Futon wa shikanakute mo ii desu.', vi: 'Không cần trải đệm.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Văn phòng trường: いつまでに {出|だ}さなければ なりませんか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Kim hỏi cô Yamada về chuyến tham quan của trường.',
    },
    {
      t: 'dialogue',
      title: 'Trong văn phòng',
      lines: [
        { who: 'キム', role: 'c', text: '{先生|せんせい}、このしょるいはいつまでに{出|だ}さなければなりませんか。', ro: 'Sensei, kono shorui wa itsu made ni dasanakereba narimasen ka.', vi: 'Thưa cô, giấy tờ này em phải nộp trước khi nào ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'きんようびまでに{出|だ}してください。わすれないでくださいね。', ro: 'Kin\'yōbi made ni dashite kudasai. Wasurenaide kudasai ne.', vi: 'Em nộp trước thứ Sáu nhé. Đừng quên đấy.' },
        { who: 'キム', role: 'c', text: 'お{金|かね}も{今|いま}はらわなければなりませんか。', ro: 'Okane mo ima harawanakereba narimasen ka.', vi: 'Tiền em cũng phải trả bây giờ ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'いいえ、{今|いま}はらわなくてもいいです。{来週|らいしゅう}でいいですよ。', ro: 'Iie, ima harawanakute mo ii desu. Raishū de ii desu yo.', vi: 'Không, bây giờ chưa cần trả. Tuần sau là được.' },
        { who: 'キム', role: 'c', text: 'パスポートはいりますか。', ro: 'Pasupōto wa irimasu ka.', vi: 'Có cần hộ chiếu không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'いいえ、もって{来|こ}なくてもいいです。でも、くすりはじぶんでもって{来|こ}なければなりません。', ro: 'Iie, motte konakute mo ii desu. Demo, kusuri wa jibun de motte konakereba narimasen.', vi: 'Không, em không cần mang. Nhưng thuốc thì phải tự mang theo.' },
        { who: 'キム', role: 'c', text: '{分|わ}かりました。どようびは{学校|がっこう}へ{来|こ}なくてもいいですか。', ro: 'Wakarimashita. Doyōbi wa gakkō e konakute mo ii desu ka.', vi: 'Vâng ạ. Thứ Bảy em không cần tới trường ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'ええ、{来|こ}なくてもいいです。ゆっくり{休|やす}んでください。', ro: 'Ē, konakute mo ii desu. Yukkuri yasunde kudasai.', vi: 'Ừ, không cần tới. Em nghỉ ngơi cho khoẻ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**きんようびまでに** = chậm nhất là thứ Sáu. **までに** (hạn chót) khác **まで** (suốt cho tới).',
        '**{出|だ}さなければなりませんか**: hỏi "có phải … không". Đáp **không** thì dùng **～なくてもいいです**, không dùng なりません.',
        '**{来|こ}なければ**, **{来|こ}なくても** đọc **こ**なければ, **こ**なくても. {来|き}ます đổi âm: き → **こ**.',
        '**{来週|らいしゅう}でいいです** = tuần sau là được.',
        '**いります** = cần (có). パスポート**が／は**いります.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'いつまでに{出|だ}さなければなりませんか。', ro: 'Itsu made ni dasanakereba narimasen ka.', vi: 'Phải nộp trước khi nào?' },
        { en: 'きんようびまでに{出|だ}してください。', ro: 'Kin\'yōbi made ni dashite kudasai.', vi: 'Hãy nộp trước thứ Sáu.' },
        { en: '{今|いま}はらわなくてもいいです。', ro: 'Ima harawanakute mo ii desu.', vi: 'Bây giờ chưa cần trả.' },
        { en: 'わすれないでください。', ro: 'Wasurenaide kudasai.', vi: 'Đừng quên nhé.' },
        { en: 'どようびは{来|こ}なくてもいいです。', ro: 'Doyōbi wa konakute mo ii desu.', vi: 'Thứ Bảy không cần tới.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Bỏ mất で: ~~わすれないください~~ → **わすれないでください**.',
        'Chia nhóm い sai: ~~はらあない~~ → **はらわない** (い đổi thành **わ**, không phải あ).',
        '~~きないで~~ ({来|こ}ないで) → **こないで**.',
        'Trả lời "không cần" bằng ~~いいえ、{出|だ}さなければなりません~~ hoặc ~~いいえ、なりません~~ → **いいえ、{出|だ}さなくてもいいです**.',
        'Lẫn **まで** với **までに**: きんようび**まで**{出|だ}します nghe như "cứ nộp liên tục tới thứ Sáu".',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b17-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: đi khám, giấy tờ và việc phải làm, việc đừng làm, trong nhà kiểu Nhật, hạn chót và lời dặn',
  goal: 'Nhớ 47 từ: triệu chứng và thuốc, việc ở trường và công ty, động từ hay đi với ないでください, đồ trong nhà Nhật, từ chỉ hạn chót.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **đi khám**, **giấy tờ và việc phải làm**, **đừng làm**, **trong nhà kiểu Nhật**, **hạn chót và lời dặn**.',
        'Học động từ mới kèm luôn thể ない: なくします → なくさ**ない** → なくさ**ないでください**.',
        'Nhóm I đổi âm **i → a**; riêng い → **わ**: はらいます → はら**わ**ない.',
      ],
    },
    { t: 'h', text: '1. Đi khám' },
    {
      t: 'vocab',
      items: [
        { w: 'くすり', pos: 'danh từ', ipa: 'kusuri', vi: 'thuốc', ex: '{食後|しょくご}にくすりを{飲|の}みます。', exRo: 'Shokugo ni kusuri o nomimasu.', exVi: 'Tôi uống thuốc sau bữa ăn.', more: '**{飲|の}みます**, không dùng {食|た}べます. Chữ Hán 薬 (DƯỢC).' },
        { w: 'かぜ', pos: 'danh từ', ipa: 'kaze', vi: 'cảm; gió', ex: 'かぜですから、{休|やす}みます。', exRo: 'Kaze desu kara, yasumimasu.', exVi: 'Tôi bị cảm nên nghỉ.', more: 'Cảm và gió cùng âm. Chữ Hán 風邪 / 風.' },
        { w: 'かぜをひきます', pos: 'cụm động từ', ipa: 'kaze o hikimasu', vi: 'bị cảm', ex: 'きのうかぜをひきました。', exRo: 'Kinō kaze o hikimashita.', exVi: 'Hôm qua tôi bị cảm.', more: 'Thể ない: かぜをひか**ない**.' },
        { w: 'ねつ', pos: 'danh từ', ipa: 'netsu', vi: 'sốt', ex: 'ねつがあります。', exRo: 'Netsu ga arimasu.', exVi: 'Tôi bị sốt.', more: 'Sốt = ねつ**が あります**. Chữ Hán 熱 (NHIỆT).' },
        { w: 'せき', pos: 'danh từ', ipa: 'seki', vi: 'cơn ho', ex: 'せきが{出|で}ます。', exRo: 'Seki ga demasu.', exVi: 'Tôi bị ho.', more: 'Cùng âm với せき (chỗ ngồi, Bài 15).' },
        { w: 'のど', pos: 'danh từ', ipa: 'nodo', vi: 'cổ họng', ex: 'のどがいたいです。', exRo: 'Nodo ga itai desu.', exVi: 'Tôi đau họng.', more: 'のどがかわきました = khát nước (Bài 13).' },
        { w: 'おなか', pos: 'danh từ', ipa: 'onaka', vi: 'bụng', ex: 'おなかがいたいです。', exRo: 'Onaka ga itai desu.', exVi: 'Tôi đau bụng.', more: 'おなかがすきました = đói (Bài 13).' },
        { w: 'はいしゃ', pos: 'danh từ', ipa: 'haisha', vi: 'nha sĩ', ex: 'あしたはいしゃへ{行|い}かなければなりません。', exRo: 'Ashita haisha e ikanakereba narimasen.', exVi: 'Mai tôi phải đi nha sĩ.', more: 'は (răng) + いしゃ (bác sĩ).' },
        { w: 'よくなります', pos: 'cụm động từ', ipa: 'yoku narimasu', vi: 'khoẻ lên, tốt lên', ex: 'くすりを{飲|の}んで、よくなりました。', exRo: 'Kusuri o nonde, yoku narimashita.', exVi: 'Tôi uống thuốc rồi khoẻ lên.', more: 'よく (từ いい) + なります (Bài 13).' },
        { w: 'おだいじに', pos: 'câu nói', ipa: 'odaiji ni', vi: 'giữ gìn sức khoẻ nhé', ex: '「かぜをひきました。」「おだいじに。」', exRo: '"Kaze o hikimashita." "Odaijini."', exVi: '"Tôi bị cảm." "Giữ gìn sức khoẻ nhé."', more: 'Chỉ nói với người đang ốm.' },
      ],
    },
    { t: 'h', text: '2. Giấy tờ và việc phải làm' },
    {
      t: 'vocab',
      items: [
        { w: 'パスポート', pos: 'danh từ', ipa: 'pasupōto', vi: 'hộ chiếu', ex: 'パスポートをわすれないでください。', exRo: 'Pasupōto o wasurenaide kudasai.', exVi: 'Đừng quên hộ chiếu.', more: 'Tiếng Anh *passport*.' },
        { w: 'ビザ', pos: 'danh từ', ipa: 'biza', vi: 'thị thực', ex: 'ビザがいりますか。', exRo: 'Biza ga irimasu ka.', exVi: 'Có cần thị thực không?', more: 'Tiếng Anh *visa*.' },
        { w: 'しょるい', pos: 'danh từ', ipa: 'shorui', vi: 'giấy tờ, hồ sơ', ex: 'しょるいに{名前|なまえ}を{書|か}きました。', exRo: 'Shorui ni namae o kakimashita.', exVi: 'Tôi đã viết tên vào giấy tờ.', more: 'Chữ Hán 書類 (THƯ LOẠI).' },
        { w: 'レポート', pos: 'danh từ', ipa: 'repōto', vi: 'báo cáo, bài viết', ex: 'レポートを{書|か}かなければなりません。', exRo: 'Repōto o kakanakereba narimasen.', exVi: 'Tôi phải viết báo cáo.', more: 'Tiếng Anh *report*.' },
        { w: 'いります', pos: 'động từ nhóm I', ipa: 'irimasu', vi: 'cần', ex: 'お{金|かね}がいります。', exRo: 'Okane ga irimasu.', exVi: 'Cần tiền.', more: 'Thể ない: **いらない**. Đi với **が**. Khác います (có).' },
        { w: 'はらいます', pos: 'động từ nhóm I', ipa: 'haraimasu', vi: 'trả (tiền)', ex: 'げんきんではらってもいいですか。', exRo: 'Genkin de haratte mo ii desu ka.', exVi: 'Tôi trả tiền mặt được không?', more: 'Thể ない: **はらわない**.' },
        { w: 'よやくします', pos: 'động từ nhóm III', ipa: 'yoyaku shimasu', vi: 'đặt trước', ex: 'りょかんをよやくしました。', exRo: 'Ryokan o yoyaku shimashita.', exVi: 'Tôi đã đặt ryokan.', more: 'Chữ Hán 予約 (DƯ ƯỚC). Danh từ: よやく.' },
        { w: 'じゅんびします', pos: 'động từ nhóm III', ipa: 'junbi shimasu', vi: 'chuẩn bị', ex: 'りょこうのじゅんびをしなければなりません。', exRo: 'Ryokō no junbi o shinakereba narimasen.', exVi: 'Tôi phải chuẩn bị cho chuyến đi.', more: 'Chữ Hán 準備 (CHUẨN BỊ).' },
        { w: 'れんしゅうします', pos: 'động từ nhóm III', ipa: 'renshū shimasu', vi: 'luyện tập', ex: '{毎日|まいにち}ひらがなをれんしゅうします。', exRo: 'Mainichi hiragana o renshū shimasu.', exVi: 'Ngày nào tôi cũng luyện hiragana.', more: 'Chữ Hán 練習 (LUYỆN TẬP).' },
        { w: 'ざんぎょうします', pos: 'động từ nhóm III', ipa: 'zangyō shimasu', vi: 'làm thêm giờ', ex: '{今日|きょう}はざんぎょうしなくてもいいです。', exRo: 'Kyō wa zangyō shinakute mo ii desu.', exVi: 'Hôm nay không cần làm thêm giờ.', more: 'Chữ Hán 残業 (TÀN NGHIỆP).' },
        { w: 'しゅっちょうします', pos: 'động từ nhóm III', ipa: 'shutchō shimasu', vi: 'đi công tác', ex: '{父|ちち}は{来週|らいしゅう}しゅっちょうします。', exRo: 'Chichi wa raishū shutchō shimasu.', exVi: 'Tuần sau bố tôi đi công tác.', more: 'Chữ Hán 出張 (XUẤT TRƯƠNG).' },
      ],
    },
    { t: 'h', text: '3. Đừng làm nhé' },
    {
      t: 'vocab',
      items: [
        { w: 'なくします', pos: 'động từ nhóm I', ipa: 'nakushimasu', vi: 'làm mất', ex: 'かぎをなくさないでください。', exRo: 'Kagi o nakusanaide kudasai.', exVi: 'Đừng làm mất chìa khoá.', more: 'Thể ない: **なくさない**.' },
        { w: 'おとします', pos: 'động từ nhóm I', ipa: 'otoshimasu', vi: 'đánh rơi', ex: 'さいふをおとしました。', exRo: 'Saifu o otoshimashita.', exVi: 'Tôi đánh rơi ví.', more: 'Thể ない: **おとさない**.' },
        { w: 'おくれます', pos: 'động từ nhóm II', ipa: 'okuremasu', vi: 'trễ, muộn', ex: 'じゅぎょうにおくれないでください。', exRo: 'Jugyō ni okurenaide kudasai.', exVi: 'Đừng tới lớp muộn.', more: 'Thể ない: **おくれない**. Đi với **に**.' },
        { w: 'はしります', pos: 'động từ nhóm I', ipa: 'hashirimasu', vi: 'chạy', ex: 'ろうかをはしらないでください。', exRo: 'Rōka o hashiranaide kudasai.', exVi: 'Đừng chạy ở hành lang.', more: 'Thể ない: **はしらない** (り → ら).' },
        { w: 'さわぎます', pos: 'động từ nhóm I', ipa: 'sawagimasu', vi: 'làm ồn', ex: 'よるはさわがないでください。', exRo: 'Yoru wa sawaganaide kudasai.', exVi: 'Ban đêm đừng làm ồn.', more: 'Thể ない: **さわがない**.' },
        { w: 'しんぱいします', pos: 'động từ nhóm III', ipa: 'shinpai shimasu', vi: 'lo lắng', ex: 'しんぱいしないでください。', exRo: 'Shinpai shinaide kudasai.', exVi: 'Đừng lo.', more: 'Chữ Hán 心配 (TÂM PHỐI).' },
        { w: 'なきます', pos: 'động từ nhóm I', ipa: 'nakimasu', vi: 'khóc', ex: 'なかないでください。', exRo: 'Nakanaide kudasai.', exVi: 'Đừng khóc nữa.', more: 'Thể ない: **なかない**.' },
        { w: 'むり', pos: 'tính từ な, danh từ', ipa: 'muri', vi: 'quá sức, không thể', ex: 'むりをしないでください。', exRo: 'Muri o shinaide kudasai.', exVi: 'Đừng gắng quá sức.', more: 'Chữ Hán 無理 (VÔ LÝ). むりです = không làm nổi.' },
      ],
    },
    { t: 'h', text: '4. Trong nhà kiểu Nhật' },
    {
      t: 'vocab',
      items: [
        { w: 'ぬぎます', pos: 'động từ nhóm I', ipa: 'nugimasu', vi: 'cởi (giày, quần áo)', ex: 'ここでくつをぬぎます。', exRo: 'Koko de kutsu o nugimasu.', exVi: 'Cởi giày ở đây.', more: 'Thể ない: **ぬがない**. Ngược với はきます, きます.' },
        { w: 'スリッパ', pos: 'danh từ', ipa: 'surippa', vi: 'dép đi trong nhà', ex: 'スリッパをはいてください。', exRo: 'Surippa o haite kudasai.', exVi: 'Hãy đi dép.', more: 'Tiếng Anh *slippers*.' },
        { w: 'たたみ', pos: 'danh từ', ipa: 'tatami', vi: 'chiếu tatami', ex: 'たたみのへやがすきです。', exRo: 'Tatami no heya ga suki desu.', exVi: 'Tôi thích phòng trải tatami.', more: 'Lên tatami thì cởi dép.' },
        { w: 'ふとん', pos: 'danh từ', ipa: 'futon', vi: 'đệm chăn trải sàn', ex: 'ふとんでねます。', exRo: 'Futon de nemasu.', exVi: 'Tôi ngủ trên đệm trải sàn.', more: 'Chữ Hán 布団.' },
        { w: 'しきます', pos: 'động từ nhóm I', ipa: 'shikimasu', vi: 'trải', ex: 'ふとんをしいてください。', exRo: 'Futon o shiite kudasai.', exVi: 'Hãy trải đệm.', more: 'Thể て: **しいて**. Thể ない: **しかない**.' },
        { w: 'くつした', pos: 'danh từ', ipa: 'kutsushita', vi: 'tất, vớ', ex: 'くつしたはぬがなくてもいいです。', exRo: 'Kutsushita wa nuganakute mo ii desu.', exVi: 'Không cần cởi tất.', more: 'くつ (giày) + した (dưới).' },
        { w: 'うわぎ', pos: 'danh từ', ipa: 'uwagi', vi: 'áo khoác ngoài', ex: 'あついですから、うわぎをぬぎました。', exRo: 'Atsui desu kara, uwagi o nugimashita.', exVi: 'Nóng nên tôi cởi áo khoác.', more: 'Chữ Hán {上|うえ}着 (THƯỢNG TRƯỚC).' },
        { w: 'じぶんで', pos: 'phó từ', ipa: 'jibun de', vi: 'tự mình', ex: 'じぶんでりょうりをつくります。', exRo: 'Jibun de ryōri o tsukurimasu.', exVi: 'Tôi tự nấu ăn.', more: 'じぶん = bản thân.' },
      ],
    },
    { t: 'h', text: '5. Hạn chót và lời dặn' },
    {
      t: 'vocab',
      items: [
        { w: '～までに', pos: 'trợ từ', ipa: '～made ni', vi: 'trước, chậm nhất là', ex: '{5時|ごじ}までに{来|き}てください。', exRo: 'Goji made ni kite kudasai.', exVi: 'Hãy tới trước 5 giờ.', more: 'Khác ～まで (suốt cho tới).' },
        { w: 'いつまでに', pos: 'từ để hỏi', ipa: 'itsu made ni', vi: 'trước khi nào', ex: 'いつまでにはらわなければなりませんか。', exRo: 'Itsu made ni harawanakereba narimasen ka.', exVi: 'Phải trả trước khi nào?', more: 'Hỏi hạn chót.' },
        { w: 'しめきり', pos: 'danh từ', ipa: 'shimekiri', vi: 'hạn chót', ex: 'レポートのしめきりはあしたです。', exRo: 'Repōto no shimekiri wa ashita desu.', exVi: 'Hạn nộp báo cáo là ngày mai.', more: 'しめます (đóng) + きります (cắt).' },
        { w: 'こんや', pos: 'danh từ', ipa: 'kon\'ya', vi: 'tối nay, đêm nay', ex: 'こんやざんぎょうしなければなりません。', exRo: 'Kon\'ya zangyō shinakereba narimasen.', exVi: 'Tối nay tôi phải làm thêm giờ.', more: 'Gần giống こんばん.' },
        { w: 'たいせつ', pos: 'tính từ な', ipa: 'taisetsu', vi: 'quan trọng, quý', ex: 'パスポートはたいせつですから、なくさないでください。', exRo: 'Pasupōto wa taisetsu desu kara, nakusanaide kudasai.', exVi: 'Hộ chiếu quan trọng nên đừng làm mất.', more: 'たいせつ**な** + danh từ. Chữ Hán 大切.' },
        { w: 'かならず', pos: 'phó từ', ipa: 'kanarazu', vi: 'nhất định, chắc chắn', ex: 'かならず{電話|でんわ}してください。', exRo: 'Kanarazu denwa shite kudasai.', exVi: 'Nhất định hãy gọi điện nhé.', more: 'Ở mức này, dùng với câu khẳng định.' },
        { w: 'ぜったいに', pos: 'phó từ', ipa: 'zettaini', vi: 'tuyệt đối', ex: 'ぜったいにわすれないでください。', exRo: 'Zettaini wasurenaide kudasai.', exVi: 'Tuyệt đối đừng quên.', more: 'Mạnh hơn かならず, đi được với phủ định.' },
        { w: 'けっこうです', pos: 'câu nói', ipa: 'kekkō desu', vi: 'thôi được rồi; tốt lắm', ex: '「コーヒーはいかがですか。」「いいえ、けっこうです。」', exRo: '"Kōhī wa ikaga desu ka." "Iie, kekkōdesu."', exVi: '"Anh dùng cà phê không?" "Thôi, tôi không dùng ạ."', more: 'Từ chối lịch sự. Có lắc nhẹ tay.' },
        { w: 'さとう', pos: 'danh từ', ipa: 'satō', vi: 'đường (ăn)', ex: 'さとうを{入|い}れないでください。', exRo: 'Satō o irenaide kudasai.', exVi: 'Đừng cho đường.', more: 'Chữ Hán 砂糖. Còn しお là muối.' },
        { w: 'ですから', pos: 'liên từ', ipa: 'desukara', vi: 'vì vậy', ex: 'ねつがあります。ですから、{休|やす}みます。', exRo: 'Netsu ga arimasu. Desukara, yasumimasu.', exVi: 'Tôi bị sốt. Vì vậy tôi nghỉ.', more: 'Đứng **đầu câu**. Trong câu thì ～ですから.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**いります** (cần, nhóm I) ↔ **います** (có, nhóm II): いら**ない** ↔ い**ない**.',
        '**なくします** (làm mất) ↔ **わすれます** (quên) ↔ **おとします** (đánh rơi).',
        '**はしります, かえります, {入|はい}ります, いります** đều là nhóm I: り → **ら**ない. Còn **かります, おります** là nhóm II đặc biệt: かり**ない**, おり**ない**.',
        '**まで** ↔ **までに**: {5時|ごじ}**まで**まちます (đợi suốt tới 5 giờ) ↔ {5時|ごじ}**までに**{来|き}ます (tới trước 5 giờ).',
        '**おとします** (rơi) ↔ **おします** (bấm).',
      ],
    },
    {
      t: 'mcq',
      id: 'b17-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Uống thuốc: くすりを ___。', options: ['{食|た}べます', '{飲|の}みます', 'とめます', '{入|はい}ります'], correct: 1, why: 'Thuốc đi với {飲|の}みます, dù là viên.' },
        { q: '**ねつがあります** nghĩa là:', options: ['bị ho', 'bị cảm', 'bị sốt', 'trời nóng'], correct: 2, why: 'ねつ = sốt.' },
        { q: 'Bạn của bạn bị ốm và về nhà. Bạn nói:', options: ['おだいじに。', 'けっこうです。', 'いただきます。', 'おかえりなさい。'], correct: 0, why: 'Nói với người ốm → おだいじに.' },
        { q: '**しめきりはきんようびです** nghĩa là:', options: ['hạn chót là thứ Sáu', 'thứ Sáu nghỉ', 'bắt đầu từ thứ Sáu', 'thứ Sáu đóng cửa'], correct: 0, why: 'しめきり = hạn chót.' },
        { q: 'Vào phòng tatami thì phải:', options: ['スリッパをはきます', 'くつをはきます', 'うわぎをきます', 'スリッパをぬぎます'], correct: 3, why: 'Lên tatami phải cởi dép.' },
        { q: '**お{金|かね}がいります** nghĩa là:', options: ['có tiền', 'mất tiền', 'cần tiền', 'trả tiền'], correct: 2, why: 'いります = cần.' },
        { q: 'Từ nào nghĩa là **làm mất**?', options: ['おとします', 'なくします', 'わすれます', 'おくれます'], correct: 1, why: 'なくします = làm mất; おとします = đánh rơi; わすれます = quên.' },
        { q: 'Được mời thêm cà phê mà không muốn:', options: ['いいえ、いけません。', 'いいえ、しりません。', 'いいえ、ちがいます。', 'いいえ、けっこうです。'], correct: 3, why: 'Từ chối lịch sự → けっこうです.' },
        { q: '**{5時|ごじ}までに{来|き}てください**. Tới lúc nào là **đúng**?', options: ['4 giờ 50', '5 giờ 10', '5 giờ 30', '6 giờ'], correct: 0, why: 'までに = chậm nhất là 5 giờ.' },
        { q: 'Trễ giờ làm: {会社|かいしゃ} ___ おくれます。', options: ['を', 'に', 'で', 'が'], correct: 1, why: 'おくれます đi với に.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b17-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: thể ない, 〜ないでください, 〜なければなりません, 〜なくてもいいです, 〜までに, đưa tân ngữ lên đầu bằng は',
  goal: 'Chia thể ない cho cả ba nhóm, rồi dùng để dặn đừng làm, nói việc phải làm, việc không cần làm và hạn chót.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① chia thể ない ② ～ないでください ③ ～なければなりません ④ ～なくてもいいです ⑤ までに ↔ まで ⑥ đưa tân ngữ lên đầu bằng は ⑦ bảng "được, không được, phải, không cần".',
        '**Điểm ① là nền móng**. Nhóm I đổi âm **i → a**; riêng い → **わ**.',
        'Từ ～ない, chỉ cần đổi đuôi: ない**でください** · な**ければなりません** · な**くてもいいです**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Chia thể ない' },
    {
      t: 'p',
      text: '～ません là phủ định **lịch sự**. **～ない** là phủ định **dạng gốc**, dùng làm nền để ghép mẫu câu. Vẫn dựa vào ba nhóm động từ của Bài 14.',
    },
    {
      t: 'table',
      caption: 'Cách chia',
      head: ['Nhóm', 'Quy tắc', 'Ví dụ'],
      rows: [
        ['**I**', 'âm trước ます: **i → a**, thêm ない', 'か**き**ます → か**か**ない ／ の**み**ます → の**ま**ない'],
        ['**I**, tận cùng い', '**い → わ**, thêm ない', 'か**い**ます → か**わ**ない ／ はら**い**ます → はら**わ**ない'],
        ['**II**', 'bỏ ます, thêm ない', '{食|た}べます → {食|た}べ**ない** ／ {見|み}ます → {見|み}**ない**'],
        ['**III**', 'học thuộc', 'します → **しない** ／ {来|き}ます → {来|こ}**ない**'],
      ],
    },
    {
      t: 'table',
      caption: 'Nhóm I — đi theo hàng kana',
      head: ['Trước ます', 'Đổi thành', 'Ví dụ'],
      rows: [
        ['き ／ ぎ', 'か ／ が', '{行|い}きます → {行|い}**か**ない ／ ぬぎます → ぬ**が**ない'],
        ['し', 'さ', '{話|はな}します → {話|はな}**さ**ない ／ なくします → なく**さ**ない'],
        ['ち', 'た', 'まちます → ま**た**ない ／ {立|た}ちます → {立|た}**た**ない'],
        ['び ／ み', 'ば ／ ま', 'あそびます → あそ**ば**ない ／ {飲|の}みます → {飲|の}**ま**ない'],
        ['り', 'ら', '{入|はい}ります → {入|はい}**ら**ない ／ とります → と**ら**ない'],
        ['い', '**わ**', '{会|あ}います → {会|あ}**わ**ない ／ すいます → す**わ**ない'],
      ],
    },
    {
      t: 'note',
      title: 'Ba chỗ phải nhớ riêng',
      items: [
        '**{来|き}ます → {来|こ}ない** đọc **こない**, không phải きない.',
        '**あります → ない**. Không có dạng ~~あらない~~.',
        '**い → わ**: {買|か}います → 買**わ**ない. Viết あ là sai.',
      ],
    },
    { t: 'rule', formula: 'nhóm I: i → a + ない · nhóm II: bỏ ます + ない · しない · {来|こ}ない (こない)', vi: 'い → わ. あります → ない.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べらない~~ → **{食|た}べない** (nhóm II chỉ bỏ ます).',
        '~~かえない~~ cho かえります → **かえらない** (nhóm I). ~~はしない~~ → **はしらない**.',
        '~~見らない~~ → **{見|み}ない**. ~~おきらない~~ (thức dậy) → **おきない**.',
        '~~{話|はな}しない~~ → **{話|はな}さない**. Chỉ します mới thành しない.',
      ],
    },
    {
      t: 'quiz',
      id: 'b17-np-chia',
      title: 'Chia thể ない (gõ chữ Hán hay kana đều được)',
      kind: 'fill',
      items: [
        { q: '{飲|の}みます → ___', answers: ['飲まない', 'のまない'], why: 'み → ま.' },
        { q: '{買|か}います → ___', answers: ['買わない', 'かわない'], why: 'い → わ.' },
        { q: '{行|い}きます → ___', answers: ['行かない', 'いかない'], why: 'き → か.' },
        { q: '{食|た}べます → ___', answers: ['食べない', 'たべない'], why: 'Nhóm II: bỏ ます + ない.' },
        { q: '{来|き}ます → ___', answers: ['来ない', 'こない'], why: 'Đọc こない.' },
        { q: '{話|はな}します → ___', answers: ['話さない', 'はなさない'], why: 'し → さ (nhóm I).' },
        { q: 'まちます → ___', answers: ['またない', '待たない'], why: 'ち → た.' },
        { q: 'ぬぎます → ___', answers: ['ぬがない', '脱がない'], why: 'ぎ → が.' },
        { q: '{見|み}ます → ___', answers: ['見ない', 'みない'], why: 'Nhóm II đặc biệt.' },
        { q: '{入|はい}ります → ___', answers: ['入らない', 'はいらない'], why: 'Nhóm I: り → ら.' },
        { q: 'しんぱいします → ___', answers: ['しんぱいしない', '心配しない'], why: 'します → しない.' },
        { q: 'はらいます → ___', answers: ['はらわない', '払わない'], why: 'い → わ.' },
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V ないで ください — Đừng V, xin đừng V' },
    {
      t: 'p',
      text: 'Bài 14 hẹn bạn mẫu này. **～てください** là "hãy V", **～ないでください** là "đừng V". Dùng để dặn dò, nhắc nhở, nhờ người khác đừng làm. Nhẹ hơn ～てはいけません (Bài 15), vì đây là **lời nhờ**, không phải lệnh cấm.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ないで ください',
          vi: 'Đừng V',
          examples: [
            { en: 'ここでしゃしんをとらないでください。', ro: 'Koko de shashin o toranaide kudasai.', vi: 'Xin đừng chụp ảnh ở đây.' },
            { en: 'パスポートをなくさないでください。', ro: 'Pasupōto o nakusanaide kudasai.', vi: 'Đừng làm mất hộ chiếu.' },
            { en: 'あしたおくれないでくださいね。', ro: 'Ashita okurenaide kudasai ne.', vi: 'Mai đừng tới trễ nhé.' },
          ],
        },
        {
          formula: '[lý do] から、V ないで ください',
          vi: 'Vì … nên đừng V',
          examples: [
            { en: 'あぶないですから、おさないでください。', ro: 'Abunai desu kara, osanaide kudasai.', vi: 'Nguy hiểm nên xin đừng đẩy.' },
            { en: '{子|こ}どもがねていますから、さわがないでください。', ro: 'Kodomo ga nete imasu kara, sawaganaide kudasai.', vi: 'Trẻ con đang ngủ nên đừng làm ồn.' },
          ],
        },
        {
          formula: 'どうぞ、V ないで ください',
          vi: 'Xin đừng … (an ủi, trấn an)',
          examples: [
            { en: 'どうぞ、しんぱいしないでください。', ro: 'Dōzo, shinpai shinaide kudasai.', vi: 'Xin đừng lo.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — dặn bạn đi du lịch: ＿＿ ないで ください。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['đừng quên hộ chiếu', 'パスポートをわすれないでください。', 'Pasupōto o wasurenaide kudasai.'],
        ['đừng làm mất vé', 'きっぷをなくさないでください。', 'Kippu o nakusanaide kudasai.'],
        ['đừng gắng sức', 'むりをしないでください。', 'Muri o shinaide kudasai.'],
        ['đừng đi một mình', 'ひとりで{行|い}かないでください。', 'Hitoride ikanaide kudasai.'],
        ['đừng uống nước này', 'この{水|みず}を{飲|の}まないでください。', 'Kono mizu o nomanaide kudasai.'],
      ],
    },
    {
      t: 'note',
      title: 'So với ～てはいけません',
      items: [
        '**とってはいけません**: quy định, luật. Người nói có quyền cấm.',
        '**とらないでください**: nhờ, nhắc. Dùng được với bạn bè, khách, người lạ.',
        'Muốn nhẹ hơn nữa: すみませんが、とらないで**くださいませんか**.',
      ],
    },
    { t: 'rule', formula: 'V ない + で ください', vi: 'Đừng quên で.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~とらなくてください~~ → **とらないでください**.',
        '~~とらないください~~ → **とらないでください**.',
        '~~とりませんでください~~ → **とらないでください**: phải dùng thể ない, không dùng ません.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ V なければ なりません — Phải V' },
    {
      t: 'p',
      text: 'Nghĩa đen: "**nếu không V thì không xong**" → phải V. Hai lần phủ định thành khẳng định. Cách làm: V**ない** → bỏ **い** → thêm **ければなりません**.',
    },
    {
      t: 'table',
      caption: 'Từ ない tới なければなりません',
      head: ['ます', 'ない', 'phải …'],
      rows: [
        ['{飲|の}みます', '{飲|の}まない', '{飲|の}ま**なければなりません**'],
        ['はらいます', 'はらわない', 'はらわ**なければなりません**'],
        ['おきます (dậy)', 'おきない', 'おき**なければなりません**'],
        ['します', 'しない', 'し**なければなりません**'],
        ['{来|き}ます', '{来|こ}ない', '{来|こ}**なければなりません**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V なければ なりません',
          vi: 'Phải V',
          examples: [
            { en: '{毎日|まいにち}くすりを{飲|の}まなければなりません。', ro: 'Mainichi kusuri o nomanakereba narimasen.', vi: 'Ngày nào cũng phải uống thuốc.' },
            { en: 'あしたは{5時|ごじ}におきなければなりません。', ro: 'Ashita wa goji ni okinakereba narimasen.', vi: 'Mai tôi phải dậy lúc 5 giờ.' },
            { en: 'レポートを{書|か}かなければなりません。', ro: 'Repōto o kakanakereba narimasen.', vi: 'Tôi phải viết báo cáo.' },
          ],
        },
        {
          formula: 'V なければ なりません から、…',
          vi: 'Vì phải V nên …',
          examples: [
            { en: 'しゅくだいをしなければなりませんから、もうかえります。', ro: 'Shukudai o shinakereba narimasen kara, mō kaerimasu.', vi: 'Vì phải làm bài tập nên tôi về đây.' },
          ],
        },
        {
          formula: 'V なければ なりません か',
          vi: 'Có phải V không?',
          examples: [
            { en: 'ここでくつをぬがなければなりませんか。', ro: 'Koko de kutsu o nuganakereba narimasen ka.', vi: 'Có phải cởi giày ở đây không?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Đọc và nói cho trôi',
      items: [
        'Chia thành hai hơi: **のまなければ** (nghỉ) **なりません**.',
        'Còn gặp hai dạng cùng nghĩa, nghe hiểu là đủ: **～なくてはいけません** ({飲|の}まなくてはいけません) và lối nói gọn **～ないと** (もう{行|い}かないと = phải đi thôi).',
        'Từ chối lời rủ rất hay dùng: すみません、しごとを**しなければなりません**から…….',
      ],
    },
    { t: 'rule', formula: 'V な(い) + ければ なりません', vi: 'Bỏ い của ない rồi thêm ければなりません.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~飲むなければ~~, ~~{飲|の}みなければ~~ → **{飲|の}まなければ**.',
        '~~{飲|の}まなければいきません~~ → **なりません** (hoặc いけません).',
        'Muốn nói "**phải không** V" (không được V) thì dùng てはいけません, không ghép hai ない.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V なくても いいです — Không V cũng được, không cần V' },
    {
      t: 'p',
      text: 'Giống ～ても いいです của Bài 15 nhưng ở phủ định: "**không làm cũng được**". Cách làm: V**ない** → bỏ **い** → thêm **くてもいいです**. ない ở đây chia hệt một tính từ い ({安|やす}い → {安|やす}くて).',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V なくても いいです',
          vi: 'Không cần V',
          examples: [
            { en: 'あした{来|こ}なくてもいいです。', ro: 'Ashita konakute mo ii desu.', vi: 'Mai không cần tới.' },
            { en: 'くつしたはぬがなくてもいいです。', ro: 'Kutsushita wa nuganakute mo ii desu.', vi: 'Không cần cởi tất.' },
            { en: '{今|いま}はらわなくてもいいです。', ro: 'Ima harawanakute mo ii desu.', vi: 'Bây giờ chưa cần trả tiền.' },
          ],
        },
        {
          formula: 'V なくても いいですか',
          vi: 'Tôi không V có được không?',
          examples: [
            { en: 'このりょうり、{食|た}べなくてもいいですか。', ro: 'Kono ryōri, tabenakute mo ii desu ka.', vi: 'Món này tôi không ăn có được không?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'かんじで{書|か}かなければなりませんか。', ro: 'Kanji de kakanakereba narimasen ka.', vi: 'Có phải viết bằng chữ Hán không ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'いいえ、{書|か}かなくてもいいです。ひらがなでもいいですよ。', ro: 'Iie, kakanakute mo ii desu. Hiragana de mo ii desu yo.', vi: 'Không, không cần. Hiragana cũng được.' },
        { who: 'マイク', role: 'b', text: '{名前|なまえ}も{書|か}かなくてもいいですか。', ro: 'Namae mo kakanakute mo ii desu ka.', vi: 'Tên cũng không cần viết ạ?' },
        { who: 'やまだ先生', role: 'c', text: 'いいえ、{名前|なまえ}は{書|か}かなければなりません。', ro: 'Iie, namae wa kakanakereba narimasen.', vi: 'Không, tên thì phải viết.' },
      ],
    },
    { t: 'rule', formula: 'V な(い) + くても いいです', vi: 'Đáp "không cần" cho câu hỏi なければなりませんか.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{来|こ}ないてもいいです~~ → **{来|こ}なくてもいいです** (こなくても).',
        'Lẫn hai mẫu: **{食|た}べなくても**いいです (không cần ăn) ↔ **{食|た}べては**いけません (không được ăn). Một bên tuỳ bạn, một bên bị cấm.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ ～までに — Trước, chậm nhất là' },
    {
      t: 'p',
      text: '**までに** nêu **hạn chót**: việc xảy ra **một lần**, ở bất cứ lúc nào trước mốc đó. **まで** nêu **điểm kết thúc** của một việc **kéo dài liên tục**.',
    },
    {
      t: 'table',
      caption: 'まで ↔ までに',
      head: ['Câu', 'Hình dung', 'Nghĩa'],
      rows: [
        ['{5時|ごじ}**まで** まちます。', '━━━━┫{5時|ごじ}', 'Đợi **suốt tới** 5 giờ.'],
        ['{5時|ごじ}**までに** {来|き}ます。', '・ ← một điểm trước {5時|ごじ}', 'Tới **trước** 5 giờ.'],
        ['きんようび**まで** {休|やす}みます。', '━━━━┫', 'Nghỉ **suốt tới** thứ Sáu.'],
        ['きんようび**までに** {出|だ}します。', '・ ← trước thứ Sáu', 'Nộp **chậm nhất** thứ Sáu.'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[mốc] までに、V',
          vi: 'V trước …',
          examples: [
            { en: '{12時|じゅうにじ}までにかえらなければなりません。', ro: 'Jūniji made ni kaeranakereba narimasen.', vi: 'Phải về trước 12 giờ.' },
            { en: 'あしたまでに{本|ほん}をかえしてください。', ro: 'Ashita made ni hon o kaeshite kudasai.', vi: 'Hãy trả sách trước ngày mai.' },
          ],
        },
        {
          formula: 'いつまでに、{何時|なんじ}までに',
          vi: 'Trước khi nào, trước mấy giờ',
          examples: [
            { en: 'いつまでに{出|だ}さなければなりませんか。', ro: 'Itsu made ni dasanakereba narimasen ka.', vi: 'Phải nộp trước khi nào?' },
          ],
        },
      ],
    },
    { t: 'rule', formula: '[mốc giờ] + までに + V (một lần)', vi: 'Việc kéo dài thì dùng まで.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{5時|ごじ}までに まちます~~ → {5時|ごじ}**まで** まちます: đợi là việc kéo dài.',
        '~~きんようびまで {出|だ}してください~~ → きんようび**までに**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ Đưa tân ngữ lên đầu bằng は' },
    {
      t: 'p',
      text: 'Muốn nói riêng về một món đồ, đưa nó lên đầu câu và đổi **を → は**. Rất hay đi với lời dặn: người nghe biết ngay đang nói về **cái gì**.',
    },
    {
      t: 'table',
      caption: 'を → は',
      head: ['Câu thường', 'Đưa lên đầu'],
      rows: [
        ['ここに にもつ**を** おかないで ください。', 'にもつ**は** ここに おかないで ください。'],
        ['{5日|いつか}までに レポート**を** {出|だ}してください。', 'レポート**は** {5日|いつか}までに {出|だ}してください。'],
        ['げんかんで くつ**を** ぬいでください。', 'くつ**は** げんかんで ぬいでください。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は … V ないで ください',
          vi: 'N thì đừng …',
          examples: [
            { en: 'にもつはここにおかないでください。', ro: 'Nimotsu wa koko ni okanaide kudasai.', vi: 'Hành lý thì đừng để ở đây.' },
            { en: 'くすりは{食前|しょくぜん}に{飲|の}まないでください。', ro: 'Kusuri wa shokuzen ni nomanaide kudasai.', vi: 'Thuốc thì đừng uống trước bữa ăn.' },
          ],
        },
        {
          formula: 'N は … V なければ なりません',
          vi: 'N thì phải …',
          examples: [
            { en: 'しょるいはあしたまでに{出|だ}さなければなりません。', ro: 'Shorui wa ashita made ni dasanakereba narimasen.', vi: 'Giấy tờ thì phải nộp trước ngày mai.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'は **thay** を, không đứng cạnh: ~~にもつをは~~.',
        'Với に, で thì は đứng **sau**: {京都|きょうと}**には** {行|い}きません · へや**では** すわないでください.',
        '**げんかん** = khoảng cửa vào nhà, chỗ cởi giày. **{食前|しょくぜん}** (しょくぜん) = trước bữa ăn.',
      ],
    },
    { t: 'rule', formula: 'N を … V → N は … V', vi: 'Nêu chủ đề trước, dặn sau.' },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ Bảng tổng: được, không được, phải, không cần' },
    {
      t: 'p',
      text: 'Bốn mẫu của Bài 15 và 17 đứng thành hai cặp đối nhau. Hỏi mẫu nào thì đáp bằng mẫu đối diện.',
    },
    {
      t: 'table',
      caption: 'Hai cặp',
      head: ['', 'Làm', 'Không làm'],
      rows: [
        ['**Tuỳ bạn**', 'V**てもいいです** (V cũng được)', 'V**なくてもいいです** (không V cũng được)'],
        ['**Bắt buộc**', 'V**なければなりません** (phải V)', 'V**てはいけません** (không được V)'],
      ],
    },
    {
      t: 'table',
      caption: 'Hỏi gì đáp nấy',
      head: ['Hỏi', 'Đáp はい', 'Đáp いいえ'],
      rows: [
        ['{食|た}べてもいいですか。', 'はい、いいです。／どうぞ。', 'いいえ、{食|た}べて**はいけません**。'],
        ['{食|た}べなければなりませんか。', 'はい、{食|た}べなければなりません。', 'いいえ、{食|た}べ**なくてもいいです**。'],
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ここでしゃしんをとってもいいですか。——いいえ、とらないでください。', ro: 'Koko de shashin o totte mo ii desu ka. — Iie, toranaide kudasai.', vi: 'Chụp ảnh ở đây được không? — Không, xin đừng chụp.' },
        { en: '{今日|きょう}{出|だ}さなければなりませんか。——いいえ、あしたでもいいです。', ro: 'Kyō dasanakereba narimasen ka. — Iie, ashita de mo ii desu.', vi: 'Có phải nộp hôm nay không? — Không, mai cũng được.' },
        { en: 'よやくしなくてもいいですか。——いいえ、しなければなりません。', ro: 'Yoyaku shinakute mo ii desu ka. — Iie, shinakereba narimasen.', vi: 'Không đặt trước có được không? — Không, phải đặt.' },
      ],
    },
    { t: 'rule', formula: 'てもいい ↔ てはいけません · なければなりません ↔ なくてもいい', vi: 'Hai cặp hỏi đáp.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Hỏi {食|た}べなければなりませんか, đáp ~~いいえ、{食|た}べてはいけません~~ thì thành cấm ăn. "Không, không cần" là **{食|た}べなくてもいいです**.',
        'Đáp cụt ~~いいえ、なりません~~: người Nhật không nói vậy.',
      ],
    },
    { t: 'h', text: 'Luyện ngữ pháp Bài 17' },
    {
      t: 'build',
      id: 'b17-np-ghep',
      title: 'Ghép câu — Bài 17',
      items: [
        { vi: 'Xin đừng chụp ảnh ở đây.', chips: ['ここで', 'しゃしんを', 'とらないで', 'ください。', 'とらなくて'], answer: ['ここで', 'しゃしんを', 'とらないで', 'ください。'], ro: 'Koko de shashin o toranaide kudasai.' },
        { vi: 'Ngày nào tôi cũng phải uống thuốc.', chips: ['{毎日|まいにち}', 'くすりを', '{飲|の}まなければ', 'なりません。', '{飲|の}まなくても'], answer: ['{毎日|まいにち}', 'くすりを', '{飲|の}まなければ', 'なりません。'], ro: 'Mainichi kusuri o nomanakereba narimasen.' },
        { vi: 'Mai không cần tới.', chips: ['あしたは', '{来|こ}なくて', 'も', 'いいです。', '{来|こ}ないで'], answer: ['あしたは', '{来|こ}なくて', 'も', 'いいです。'], ro: 'Ashita wa konakute mo ii desu.' },
        { vi: 'Hãy nộp báo cáo trước thứ Sáu.', chips: ['レポートは', 'きんようび', 'までに', '{出|だ}して', 'ください。', 'まで'], answer: ['レポートは', 'きんようび', 'までに', '{出|だ}して', 'ください。'], ro: 'Repōto wa kin\'yōbi made ni dashite kudasai.' },
        { vi: 'Đừng quên hộ chiếu.', chips: ['パスポートを', 'わすれないで', 'ください。', 'わすれて'], answer: ['パスポートを', 'わすれないで', 'ください。'], ro: 'Pasupōto o wasurenaide kudasai.' },
        { vi: 'Tôi phải về trước 12 giờ.', chips: ['{12時|じゅうにじ}', 'までに', 'かえらなければ', 'なりません。', 'かえなければ'], answer: ['{12時|じゅうにじ}', 'までに', 'かえらなければ', 'なりません。'], ro: 'Jūniji made ni kaeranakereba narimasen.' },
        { vi: 'Hành lý thì đừng để ở đây.', chips: ['にもつは', 'ここに', 'おかないで', 'ください。', 'おきないで'], answer: ['にもつは', 'ここに', 'おかないで', 'ください。'], ro: 'Nimotsu wa koko ni okanaide kudasai.' },
        { vi: 'Có phải cởi giày không?', chips: ['くつを', 'ぬがなければ', 'なりませんか。', 'ぬぎなければ'], answer: ['くつを', 'ぬがなければ', 'なりませんか。'], ro: 'Kutsu o nuganakereba narimasen ka.' },
        { vi: 'Vì nguy hiểm nên xin đừng chạy.', chips: ['あぶないですから、', 'はしらないで', 'ください。', 'はしないで'], answer: ['あぶないですから、', 'はしらないで', 'ください。'], ro: 'Abunai desu kara, hashiranaide kudasai.' },
        { vi: 'Bây giờ chưa cần trả tiền.', chips: ['{今|いま}、', 'お{金|かね}を', 'はらわなくても', 'いいです。', 'はらあなくても'], answer: ['{今|いま}、', 'お{金|かね}を', 'はらわなくても', 'いいです。'], ro: 'Ima, okane o harawanakute mo ii desu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b17-np-dien',
      title: 'Điền dạng đúng (trong ngoặc là động từ gốc)',
      kind: 'fill',
      items: [
        { q: 'ここでたばこを ___ ください。（すいます · đừng）', answers: ['すわないで', '吸わないで'], why: 'い → わ + ないで.' },
        { q: 'あした{6時|ろくじ}に ___ なりません。（おきます · phải）', answers: ['おきなければ', '起きなければ'], why: 'Nhóm II: おき + なければ.' },
        { q: 'どようびは{学校|がっこう}へ ___ もいいです。（{来|き}ます · không cần）', answers: ['来なくて', 'こなくて'], why: '{来|こ}ない → {来|こ}なくて (こなくて).' },
        { q: 'レポートは{5日|いつか} ___ {出|だ}してください。（chậm nhất）', answers: ['までに'], why: 'Hạn chót → までに.' },
        { q: '{5時|ごじ} ___ まちます。（suốt tới）', answers: ['まで'], why: 'Việc kéo dài → まで.' },
        { q: 'むりを ___ でください。（します）', answers: ['しない'], why: 'します → しない.' },
        { q: 'かぎを ___ ください。（なくします · đừng）', answers: ['なくさないで', '無くさないで'], why: 'し → さ.' },
        { q: '「はらわなければなりませんか。」「いいえ、___ もいいです。」', answers: ['はらわなくて', '払わなくて'], why: 'Đáp không cần → なくてもいい.' },
        { q: 'くつ ___ ここでぬいでください。（nói riêng về giày）', answers: ['は'], why: 'Đưa lên đầu: を → は.' },
        { q: 'はやくうちへ ___ なりません。（かえります · phải）', answers: ['かえらなければ', '帰らなければ'], why: 'Nhóm I: り → ら.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Đừng lo":', options: ['しんぱいしなくてください。', 'しんぱいしないでください。', 'しんぱいしませんください。', 'しんぱいしてはください。'], correct: 1, why: 'V ない + で ください.' },
        { q: '"Phải mua sách":', options: ['{本|ほん}を買あなければなりません。', '{本|ほん}を{買|か}いなければなりません。', '{本|ほん}を買なければなりません。', '{本|ほん}を{買|か}わなければなりません。'], correct: 3, why: 'い → わ.' },
        { q: '「このくすり、{飲|の}まなければなりませんか。」 Bác sĩ bảo không cần:', options: ['いいえ、{飲|の}まなくてもいいです。', 'いいえ、{飲|の}んではいけません。', 'いいえ、{飲|の}まなければなりません。', 'いいえ、{飲|の}んでください。'], correct: 0, why: 'Không cần → なくてもいいです. Câu thứ hai là cấm uống.' },
        { q: 'Thể ない của **{来|き}ます** đọc là:', options: ['きない', 'くない', 'こない', 'けない'], correct: 2, why: '{来|こ}ない = こない.' },
        { q: '"Phải nộp trước 5 giờ":', options: ['{5時|ごじ}までに{出|だ}さなければなりません。', '{5時|ごじ}まで{出|だ}さなければなりません。', '{5時|ごじ}から{出|だ}さなければなりません。', '{5時|ごじ}ごろ{出|だ}してもいいです。'], correct: 0, why: 'Hạn chót → までに.' },
        { q: 'Câu nào **SAI**?', options: ['ごはんを{食|た}べないでください。', 'ごはんを{食|た}べらないでください。', 'テレビを{見|み}ないでください。', 'まどをあけないでください。'], correct: 1, why: '{食|た}べます nhóm II → {食|た}べない.' },
        { q: 'Nhắc bạn trong rạp phim cho lịch sự:', options: ['{話|はな}してはだめです！', '{話|はな}しません。', 'すみませんが、{話|はな}さないでください。', '{話|はな}さなくてもいいです。'], correct: 2, why: 'Lời nhờ → ないでください, thêm すみませんが.' },
        { q: '"Không cần đặt trước":', options: ['よやくしてはいけません。', 'よやくしないでください。', 'よやくしなければなりません。', 'よやくしなくてもいいです。'], correct: 3, why: 'Không cần → なくてもいいです.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b17-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 食前・手足・空気・水分・前日・年上・年下・入国',
  goal: 'Đọc 8 từ ghép làm từ chữ N5 đã học, đọc trôi thể ない viết bằng chữ Hán, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: đọc chữ cũ trong từ ghép và ở dạng ない.',
        'Chỗ khó nhất bài: **来** có ba cách đọc. {来|き}ます **き** · {来|き}て **き** · {来|こ}ない **こ**.',
        '**{年上|としうえ}** (hơn tuổi), **{年下|としした}** (kém tuổi) dùng rất nhiều khi giới thiệu người.',
        'Ba chữ N4 gặp trong từ của bài được ghi riêng ở cuối: nhận mặt là đủ.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['食前', 'THỰC TIỀN', '{食前|しょくぜん}', 'trước bữa ăn', '{食|た}べます · {前|まえ}'],
        ['手足', 'THỦ TÚC', '{手足|てあし}', 'tay chân', '{手|て} · {足|あし}'],
        ['空気', 'KHÔNG KHÍ', '{空気|くうき}', 'không khí', '{空|そら} · {天気|てんき}'],
        ['水分', 'THUỶ PHÂN', '{水分|すいぶん}', 'nước (cho cơ thể)', '{水|みず} · {分|わ}かります'],
        ['前日', 'TIỀN NHẬT', '{前日|ぜんじつ}', 'ngày hôm trước', '{前|まえ} · {日|ひ}'],
        ['年上', 'NIÊN THƯỢNG', '{年上|としうえ}', 'hơn tuổi', '{今年|ことし} · {上|うえ}'],
        ['年下', 'NIÊN HẠ', '{年下|としした}', 'kém tuổi', '{今年|ことし} · {下|した}'],
        ['入国', 'NHẬP QUỐC', '{入国|にゅうこく}', 'nhập cảnh', '{入|はい}ります · {国|くに}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**On + on**: {空気|くうき} クウキ, {水分|すいぶん} スイブン, {入国|にゅうこく} ニュウコク, {食前|しょくぜん} ショクゼン.',
        '**Kun + kun**: {手足|てあし} て·あし, {年上|としうえ} とし·うえ, {年下|としした} とし·した. Những từ nói về cơ thể, con người hay đọc kun.',
        '**入国** ↔ **出国** (しゅっこく, xuất cảnh): hai biển lớn ở sân bay.',
        '**{年上|としうえ}の{人|ひと}** = người lớn tuổi hơn: あねはわたしより{三|みっ}つ**{年上|としうえ}**です (chị hơn tôi ba tuổi).',
      ],
    },
    {
      t: 'table',
      caption: 'Thể ない viết bằng chữ Hán',
      head: ['ます', 'ない', 'Đọc'],
      rows: [
        ['行きます', '{行|い}かない', '**い**かない'],
        ['来ます', '{来|こ}ない', '**こ**ない'],
        ['飲みます', '{飲|の}まない', '**の**まない'],
        ['読みます', '{読|よ}まない', '**よ**まない'],
        ['書きます', '{書|か}かない', '**か**かない'],
        ['聞きます', '{聞|き}かない', '**き**かない'],
        ['買います', '{買|か}わない', '**か**わない'],
        ['会います', '{会|あ}わない', '**あ**わない'],
        ['話します', '{話|はな}さない', '**はな**さない'],
        ['出します', '{出|だ}さない', '**だ**さない'],
        ['出ます', '{出|で}ない', '**で**ない'],
        ['入ります', '{入|はい}らない', '**はい**らない'],
        ['休みます', '{休|やす}まない', '**やす**まない'],
        ['見ます', '{見|み}ない', '**み**ない'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['医', 'Y', 'いしゃ → {医者|いしゃ}', 'chữ N4, nhận mặt là đủ'],
        ['病', 'BỆNH', 'びょういん → {病院|びょういん} · びょうき → {病気|びょうき}', 'chữ N4, nhận mặt là đủ'],
        ['切', 'THIẾT', 'たいせつ → {大切|たいせつ} · きっぷ → {切符|きっぷ}', 'chữ N4, nhận mặt là đủ'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**来ない** đọc **こない**. Trong ～なければなりません cũng là **こ**なければ.',
        '**買わない** (かわない) ↔ **会わない** (あわない): cùng đuôi わない.',
        '**病院** (びょういん) ↔ びよういん (tiệm làm tóc): nghe kỹ よ nhỏ hay よ lớn.',
        '**空気** ↔ **天気** ↔ **元気** ↔ **人気**: cùng chữ 気, xem chữ trước.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b17-kj-doc',
      title: 'Đọc to — thể ない và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 来ない (こない), 買わない, 出さない và 出ない.',
      items: [
        { text: '{食前|しょくぜん}にくすりを{飲|の}まないでください。', ro: 'Shokuzen ni kusuri o nomanaide kudasai.', vi: 'Đừng uống thuốc trước bữa ăn.' },
        { text: '{手足|てあし}がつめたいです。', ro: 'Teashi ga tsumetai desu.', vi: 'Tay chân lạnh.' },
        { text: '{山|やま}は{空気|くうき}がいいです。', ro: 'Yama wa kūki ga ii desu.', vi: 'Trên núi không khí tốt.' },
        { text: 'あつい{日|ひ}は{水分|すいぶん}をとってください。', ro: 'Atsui hi wa suibun o totte kudasai.', vi: 'Ngày nóng hãy uống đủ nước.' },
        { text: 'りょこうの{前日|ぜんじつ}ははやくねます。', ro: 'Ryokō no zenjitsu wa hayaku nemasu.', vi: 'Hôm trước chuyến đi tôi ngủ sớm.' },
        { text: 'あにはわたしより{三|みっ}つ{年上|としうえ}です。', ro: 'Ani wa watashi yori mittsu toshiue desu.', vi: 'Anh tôi hơn tôi ba tuổi.' },
        { text: '{友|とも}だちは{二|ふた}つ{年下|としした}です。', ro: 'Tomodachi wa futatsu toshishita desu.', vi: 'Bạn tôi kém tôi hai tuổi.' },
        { text: 'あした{学校|がっこう}へ{来|こ}なくてもいいです。', ro: 'Ashita gakkō e konakute mo ii desu.', vi: 'Mai không cần tới trường.' },
        { text: '{毎日|まいにち}{日本語|にほんご}を{話|はな}さなければなりません。', ro: 'Mainichi Nihongo o hanasanakereba narimasen.', vi: 'Ngày nào cũng phải nói tiếng Nhật.' },
        { text: 'この{水|みず}を{飲|の}まないでください。', ro: 'Kono mizu o nomanaide kudasai.', vi: 'Đừng uống nước này.' },
        { text: '{新|あたら}しい{本|ほん}を{買|か}わなくてもいいです。', ro: 'Atarashii hon o kawanakute mo ii desu.', vi: 'Không cần mua sách mới.' },
        { text: 'ここに{入|はい}らないでください。', ro: 'Koko ni hairanaide kudasai.', vi: 'Xin đừng vào đây.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: 'あした **来ない** でください。', options: ['きない', 'こない', 'くない', 'らいない'], correct: 1, why: '来ます → 来ない đọc こない.' },
        { q: '**空気**', options: ['そらき', 'てんき', 'くうき', 'げんき'], correct: 2, why: '空 クウ + 気 キ = くうき (không khí).' },
        { q: '**食前**', options: ['しょくぜん', 'しょくご', 'たべまえ', 'しょくまえ'], correct: 0, why: '食 ショク + 前 ゼン = しょくぜん. しょくご là 食後.' },
        { q: '**年上**', options: ['ねんうえ', 'ねんじょう', 'としかみ', 'としうえ'], correct: 3, why: 'Đọc kun: とし + うえ.' },
        { q: '**手足**', options: ['しゅそく', 'てあし', 'てそく', 'てくび'], correct: 1, why: 'Đọc kun: て + あし.' },
        { q: '**買わない**', options: ['かわない', 'あわない', 'つかわない', 'はらわない'], correct: 0, why: '買います → 買わない (かわない). あわない là 会わない.' },
        { q: 'Nhập cảnh là:', options: ['出国', '外国', '人国', '入国'], correct: 3, why: '入 (vào) + 国 (nước). 出国 là xuất cảnh.' },
        { q: '「しゅくだいを **ださなければ** なりません。」', options: ['山さなければ', '入さなければ', '出さなければ', '話さなければ'], correct: 2, why: '出します (nộp) → 出さなければ.' },
      ],
    },
    {
      t: 'write',
      id: 'b17-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 来・前・足・国・年・水. Chú ý 来 nét sổ xuyên suốt, hai chấm nằm trên hai nét phẩy; 国 viết khung trước, 玉 bên trong, nét đáy đóng khung sau cùng; 年 có ba nét ngang, nét dưới dài nhất.',
      chars: ['来', '前', '足', '国', '年', '水'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b17-nghe',
  kind: 'listening',
  title: 'Nghe: phải làm gì, đừng làm gì, không cần làm gì?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: lời dặn uống thuốc, việc phải làm và không cần làm, hạn chót.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Ba đuôi phải tách được: **ないで**ください (đừng) · **なければ**なりません (phải) · **なくても**いいです (không cần).',
        'Kẻ ba cột: **phải · đừng · không cần**. Nghe tới đâu ghi việc vào cột đó.',
        'Có mốc giờ thì nghe chữ sau nó: **まで** (suốt tới) hay **までに** (chậm nhất).',
      ],
    },
    {
      t: 'listen',
      id: 'b17-nghe-1',
      title: 'Bài nghe 1 — Lời dặn của bác sĩ (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike uống thuốc **khi nào, mấy lần**?".',
      lines: [
        { who: 'いしゃ', voice: 'ja-nam', text: 'マイクさん、かぜですね。このしろいくすりを{飲|の}んでください。', ro: 'Maiku-san, kaze desu ne. Kono shiroi kusuri o nonde kudasai.', vi: 'Anh Mike, anh bị cảm rồi. Anh uống thuốc màu trắng này nhé.' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。{一日|いちにち}に{何|なん}かい{飲|の}まなければなりませんか。', ro: 'Hai. Ichinichi ni nankai nomanakereba narimasen ka.', vi: 'Vâng. Một ngày phải uống mấy lần ạ?' },
        { who: 'いしゃ', voice: 'ja-nam', text: '{二|に}かいです。あさごはんのあととばんごはんのあとです。ひるは{飲|の}まなくてもいいです。', ro: 'Nikai desu. Asagohan no ato to bangohan no ato desu. Hiru wa nomanakute mo ii desu.', vi: 'Hai lần. Sau bữa sáng và sau bữa tối. Buổi trưa không cần uống.' },
        { who: 'マイク', voice: 'ja-nam', text: '{会社|かいしゃ}は{休|やす}まなければなりませんか。', ro: 'Kaisha wa yasumanakereba narimasen ka.', vi: 'Tôi có phải nghỉ làm không ạ?' },
        { who: 'いしゃ', voice: 'ja-nam', text: 'あしたは{休|やす}んでください。きんようびから{行|い}ってもいいです。', ro: 'Ashita wa yasunde kudasai. Kin\'yōbi kara itte mo ii desu.', vi: 'Ngày mai anh nghỉ đi. Từ thứ Sáu thì đi làm được.' },
        { who: 'マイク', voice: 'ja-nam', text: '{分|わ}かりました。ありがとうございました。', ro: 'Wakarimashita. Arigatō gozaimashita.', vi: 'Vâng. Cảm ơn bác sĩ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mike uống thuốc khi nào?', options: ['Sau ba bữa', 'Sau bữa sáng và bữa tối', 'Trước bữa sáng và bữa tối', 'Chỉ buổi trưa'], correct: 1, why: 'あさごはんのあととばんごはんのあとです。ひるは{飲|の}まなくてもいいです.' },
        { q: 'Mike có thể đi làm lại từ khi nào?', options: ['Ngày mai', 'Hôm nay', 'Thứ Sáu', 'Tuần sau'], correct: 2, why: 'きんようびから{行|い}ってもいいです.' },
        { q: 'Bác sĩ dặn gì về ngày mai?', options: ['Uống thuốc ba lần', 'Tới khám lại', 'Đi làm bình thường', 'Nghỉ làm'], correct: 3, why: 'あしたは{休|やす}んでください.' },
      ],
    },
    {
      t: 'listen',
      id: 'b17-nghe-2',
      title: 'Bài nghe 2 — Chuẩn bị chuyến đi (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Thứ gì **phải** mang, thứ gì **không cần**?". Kẻ hai cột.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: '{先生|せんせい}、あしたのりょこうに{何|なに}をもって{行|い}かなければなりませんか。', ro: 'Sensei, ashita no ryokō ni nani o motte ikanakereba narimasen ka.', vi: 'Thưa cô, chuyến đi ngày mai em phải mang gì ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'パスポートとお{金|かね}をわすれないでください。', ro: 'Pasupōto to okane o wasurenaide kudasai.', vi: 'Em đừng quên hộ chiếu và tiền nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: '{食|た}べものももって{行|い}かなければなりませんか。', ro: 'Tabemono mo motte ikanakereba narimasen ka.', vi: 'Đồ ăn cũng phải mang ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'いいえ、もって{行|い}かなくてもいいです。りょかんで{食|た}べます。', ro: 'Iie, motte ikanakute mo ii desu. Ryokan de tabemasu.', vi: 'Không, không cần mang. Mình ăn ở nhà trọ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'かさは？', ro: 'Kasa wa?', vi: 'Còn ô ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{雨|あめ}ですから、かさはもって{行|い}かなければなりません。{8時|はちじ}までに{駅|えき}へ{来|き}てください。おくれないでくださいね。', ro: 'Ame desu kara, kasa wa motte ikanakereba narimasen. Hachiji made ni eki e kite kudasai. Okurenaide kudasai ne.', vi: 'Trời mưa nên ô thì phải mang. Em tới ga trước 8 giờ nhé. Đừng tới trễ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Thứ gì **không cần** mang?', options: ['Ô', 'Hộ chiếu', 'Tiền', 'Đồ ăn'], correct: 3, why: '{食|た}べもの: もって{行|い}かなくてもいいです.' },
        { q: 'Vì sao phải mang ô?', options: ['Vì ô ở nhà trọ bị hỏng', 'Vì trời mưa', 'Vì trời nắng', 'Vì cô không có ô'], correct: 1, why: '{雨|あめ}ですから、かさはもって{行|い}かなければなりません.' },
        { q: 'Lan tới ga lúc nào thì được?', options: ['8 giờ 15', '8 giờ 30', '7 giờ 45', '9 giờ'], correct: 2, why: '{8時|はちじ}までに = chậm nhất 8 giờ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b17-nghe-3',
      title: 'Bài nghe 3 — Vì sao không đi được? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Tanaka **phải làm gì** tối nay, và hẹn lại hôm nào?".',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'たなかさん、こんやいっしょにえいがを{見|み}ませんか。', ro: 'Tanaka-san, kon\'ya isshoni eiga o mimasen ka.', vi: 'Tanaka ơi, tối nay đi xem phim với mình không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'すみません。こんやはレポートを{書|か}かなければなりません。', ro: 'Sumimasen. Kon\'ya wa repōto o kakanakereba narimasen.', vi: 'Xin lỗi. Tối nay mình phải viết báo cáo.' },
        { who: 'キム', voice: 'ja-nu', text: 'しめきりはいつですか。', ro: 'Shimekiri wa itsu desu ka.', vi: 'Hạn chót là khi nào?' },
        { who: 'たなか', voice: 'ja-nam', text: 'あしたの{午後|ごご}{5時|ごじ}です。まだぜんぜん{書|か}いていません。', ro: 'Ashita no gogo goji desu. Mada zenzen kaite imasen.', vi: '5 giờ chiều mai. Mình vẫn chưa viết chữ nào.' },
        { who: 'キム', voice: 'ja-nu', text: 'たいへんですね。じゃ、どようびはどうですか。', ro: 'Taihen desu ne. Ja, doyōbi wa dō desu ka.', vi: 'Vất vả nhỉ. Vậy thứ Bảy thì sao?' },
        { who: 'たなか', voice: 'ja-nam', text: 'どようびはだいじょうぶです。アルバイトへ{行|い}かなくてもいいですから。', ro: 'Doyōbi wa daijōbu desu. Arubaito e ikanakute mo ii desu kara.', vi: 'Thứ Bảy thì được. Vì mình không cần đi làm thêm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Vì sao tối nay Tanaka không đi xem phim?', options: ['Phải đi làm thêm', 'Bị ốm', 'Đã xem phim đó rồi', 'Phải viết báo cáo'], correct: 3, why: 'こんやはレポートを{書|か}かなければなりません.' },
        { q: 'Hạn nộp báo cáo là khi nào?', options: ['9 giờ tối nay', '9 giờ sáng mai', '5 giờ chiều mai', 'Chiều thứ Bảy'], correct: 2, why: 'あしたの{午後|ごご}{5時|ごじ}です.' },
        { q: 'Vì sao thứ Bảy Tanaka đi được?', options: ['Vì không phải đi làm thêm', 'Vì được nghỉ học', 'Vì làm xong báo cáo từ hôm nay', 'Vì phim chiếu thứ Bảy'], correct: 0, why: 'アルバイトへ{行|い}かなくてもいいですから.' },
      ],
    },
    {
      t: 'listen',
      id: 'b17-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: em bé đang ngủ, bạn bè nói to. **Tình huống B**: khách định cởi tất khi vào nhà bạn, nhưng không cần.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'すみません、さわがないでください。', ro: 'Sumimasen, sawaganaide kudasai.', vi: 'Xin lỗi, đừng làm ồn nhé.' },
        { who: 'A-2', voice: 'ja-nu', text: 'さわがなくてもいいです。', ro: 'Sawaganakute mo ii desu.', vi: 'Không cần làm ồn đâu.' },
        { who: 'A-3', voice: 'ja-nu', text: 'さわがなければなりません。', ro: 'Sawaganakereba narimasen.', vi: 'Phải làm ồn.' },
        { who: 'B-1', voice: 'ja-nam', text: 'くつしたをぬがなければなりません。', ro: 'Kutsushita o nuganakereba narimasen.', vi: 'Phải cởi tất.' },
        { who: 'B-2', voice: 'ja-nam', text: 'くつしたをぬいでください。', ro: 'Kutsushita o nuide kudasai.', vi: 'Hãy cởi tất.' },
        { who: 'B-3', voice: 'ja-nam', text: 'くつしたはぬがなくてもいいですよ。', ro: 'Kutsushita wa nuganakute mo ii desu yo.', vi: 'Tất thì không cần cởi đâu.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (bạn bè nói to) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Nhờ đừng làm ồn → さわがないでください.' },
        { q: 'Tình huống B (khách định cởi tất) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Không cần → ぬがなくてもいいです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b17-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: '{今日|きょう}はらわなければなりませんか。', ro: 'Kyō harawanakereba narimasen ka.', vi: 'Có phải trả tiền hôm nay không?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'かぜをひきました。', ro: 'Kaze o hikimashita.', vi: 'Tôi bị cảm rồi.' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'きっぷをなくさないでくださいね。', ro: 'Kippu o nakusanaide kudasai ne.', vi: 'Đừng làm mất vé nhé.' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'いつまでに{出|だ}さなければなりませんか。', ro: 'Itsu made ni dasanakereba narimasen ka.', vi: 'Phải nộp trước khi nào?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: {今日|きょう}はらわなければなりませんか。', options: ['いいえ、はらってはいけません。', 'いいえ、あしたでもいいです。', 'はい、はらいました。'], correct: 1, why: 'Không cần hôm nay → mai cũng được.' },
        { q: 'Câu 2: かぜをひきました。', options: ['おめでとうございます。', 'いただきます。', 'おだいじに。'], correct: 2, why: 'Nói với người ốm → おだいじに.' },
        { q: 'Câu 3: きっぷをなくさないでくださいね。', options: ['はい、だいじょうぶです。', 'いいえ、なくしましたか。', 'はい、なくします。'], correct: 0, why: 'Được dặn → trấn an: không sao đâu.' },
        { q: 'Câu 4: いつまでに{出|だ}さなければなりませんか。', options: ['きんようびからはじめます。', 'きんようびまでに{出|だ}してください。', '{三|さん}かいです。'], correct: 1, why: 'Hỏi hạn chót → nêu mốc + までに.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b17-noi',
  kind: 'speaking',
  title: 'Nói: nói triệu chứng, dặn dò, kể việc phải làm trong tuần',
  goal: 'Đọc trôi 12 câu mẫu có thể ない, rồi tự kể việc phải làm, việc không cần làm, và dặn một người bạn sắp đi xa.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: chia **なければ なりません** thành hai hơi, và âm **こ** trong {来|こ}なくても.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": việc phải làm hằng ngày, quy định ở trường.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b17-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 17',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc chậm từng khối, rồi mới ghép cả câu.',
      items: [
        { text: 'おだいじに。', ipa: 'odaijini', vi: 'Giữ gìn sức khoẻ nhé.' },
        { text: 'わすれないでください。', ipa: 'wasurenaide kudasai', vi: 'Đừng quên nhé.' },
        { text: 'しんぱいしないでください。', ipa: 'shinpai shinaide kudasai', vi: 'Đừng lo.' },
        { text: 'ねつがあります。', ipa: 'netsu ga arimasu', vi: 'Tôi bị sốt.' },
        { text: 'むりをしないでください。', ipa: 'muri o shinaide kudasai', vi: 'Đừng gắng sức.' },
        { text: '{来|こ}なくてもいいです。', ipa: 'konakute mo ii desu', vi: 'Không cần tới.' },
        { text: 'くすりを{飲|の}まなければなりません。', ipa: 'kusuri o nomanakereba narimasen', vi: 'Phải uống thuốc.' },
        { text: 'もうかえらなければなりません。', ipa: 'mō kaeranakereba narimasen', vi: 'Tôi phải về rồi.' },
        { text: 'ここでくつをぬがなければなりませんか。', ipa: 'koko de kutsu o nuganakereba narimasen ka', vi: 'Có phải cởi giày ở đây không?' },
        { text: 'いつまでに{出|だ}さなければなりませんか。', ipa: 'itsu made ni dasanakereba narimasen ka', vi: 'Phải nộp trước khi nào?' },
        { text: 'にもつはここにおかないでください。', ipa: 'nimotsu wa koko ni okanaide kudasai', vi: 'Hành lý thì đừng để ở đây.' },
        { text: '{今日|きょう}はおふろに{入|はい}らないでください。', ipa: 'kyō wa ofuro ni hairanaide kudasai', vi: 'Hôm nay đừng tắm bồn.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**なければ**: na-ke-re-ba, bốn nhịp đều. Đừng nuốt re.',
        '**なりません**: r đọc nhẹ, đầu lưỡi chạm một cái, không rung và không thành l.',
        '**ないで** ↔ **なくて**: hai mẫu khác nghĩa. ないで mềm, なくて có く gần như câm.',
        '**{来|こ}なくても** đọc **ko**-na-ku-te-mo, không đọc ki.',
        '**はらわない**: wa rõ, không đọc thành "ha-ra-a-nai".',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về việc phải làm',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{毎日|まいにち}{何時|なんじ}におきなければなりませんか。', ro: 'Mainichi nanji ni okinakereba narimasen ka.', vi: 'Hằng ngày bạn phải dậy lúc mấy giờ?' },
        { who: 'Thí sinh', role: 'candidate', text: '{6時|ろくじ}におきなければなりません。{学校|がっこう}がとおいですから。', ro: 'Rokuji ni okinakereba narimasen. Gakkō ga tōi desu kara.', vi: 'Em phải dậy lúc 6 giờ. Vì trường xa ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'どようびもはやくおきますか。', ro: 'Doyōbi mo hayaku okimasu ka.', vi: 'Thứ Bảy cũng dậy sớm à?' },
        { who: 'Thí sinh', role: 'candidate', text: 'いいえ、どようびははやくおきなくてもいいです。', ro: 'Iie, doyōbi wa hayaku okinakute mo ii desu.', vi: 'Không ạ, thứ Bảy thì không cần dậy sớm.' },
        { who: 'Giám khảo', role: 'examiner', text: '{学校|がっこう}で{何|なに}をしてはいけませんか。', ro: 'Gakkō de nani o shite wa ikemasen ka.', vi: 'Ở trường không được làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'じゅぎょうでスマホをつかってはいけません。', ro: 'Jugyō de sumaho o tsukatte wa ikemasen.', vi: 'Trong giờ học không được dùng điện thoại ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'こんばん、{何|なに}をしなければなりませんか。', ro: 'Konban, nani o shinakereba narimasen ka.', vi: 'Tối nay bạn phải làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'しゅくだいをして、レポートを{書|か}かなければなりません。', ro: 'Shukudai o shite, repōto o kakanakereba narimasen.', vi: 'Em phải làm bài tập rồi viết báo cáo ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **～なければなりませんか** mà đáp "không" thì đổi hẳn đuôi: **いいえ、～なくてもいいです**.',
        'Nói hai ý đối nhau cho đủ: ngày thường **phải**, cuối tuần **không cần**. Dùng は cho cả hai vế.',
        'Từ chối lời rủ: **すみません、～なければなりませんから……**. Có lý do thì không mất lòng.',
        'Đi khám thì nói theo khung: **[từ khi nào]から [bộ phận]がいたいです／ねつがあります。**',
      ],
    },
    {
      t: 'speak',
      id: 'b17-noi-ghi-am',
      part: '1',
      questions: [
        'まいにち なにを しなければ なりませんか。',
        'にちようびは なにを しなくても いい ですか。',
        'うちで くつを ぬがなければ なりませんか。',
        'ともだちが あした りょこうに いきます。なにを いいますか。',
        'どうしましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b17-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 17 — dịch, chia thể ない, ghép câu, đọc hiểu',
  goal: 'Tự viết câu dặn đừng làm, câu phải làm, câu không cần làm và hạn chót; đọc hiểu tờ thông báo chuyến tham quan.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: chia ない, ないで hay なくて, まで hay までに.',
        '**Ghép câu** 6 câu và **đọc hiểu** thông báo chuyến tham quan của trường.',
      ],
    },
    {
      t: 'quiz',
      id: 'b17-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'V ないで ください · V なければ なりません · V なくても いいです · [mốc] までに · N は …',
      items: [
        { q: 'Đừng quên hộ chiếu.', answers: ans('パスポートをわすれないでください。', 'パスポートはわすれないでください。'), hint: 'パスポート, わすれます', why: 'Đừng → ない + でください.' },
        { q: 'Xin đừng chụp ảnh ở đây.', answers: ans('ここでしゃしんをとらないでください。', 'ここではしゃしんをとらないでください。'), hint: 'ここ, しゃしん, とります', why: 'とります → とらない.' },
        { q: 'Ngày nào tôi cũng phải uống thuốc.', answers: ans('{毎日|まいにち}くすりを{飲|の}まなければなりません。', 'わたしは{毎日|まいにち}くすりを{飲|の}まなければなりません。'), hint: '毎日, くすり, 飲みます', why: 'Phải → なければなりません.' },
        { q: 'Mai không cần tới.', answers: ans('あした{来|こ}なくてもいいです。', 'あしたは{来|こ}なくてもいいです。'), hint: 'あした, 来ます', why: '{来|こ}ない → {来|こ}なくて (こなくて).' },
        { q: 'Có phải cởi giày không?', answers: ans('くつをぬがなければなりませんか。', 'くつはぬがなければなりませんか。'), hint: 'くつ, ぬぎます' },
        { q: 'Hãy nộp báo cáo trước thứ Sáu.', answers: ans('きんようびまでにレポートを{出|だ}してください。', 'レポートはきんようびまでに{出|だ}してください。', 'レポートをきんようびまでに{出|だ}してください。'), hint: 'きんようび, レポート, 出します', why: 'Hạn chót → までに.' },
        { q: 'Tôi bị sốt từ hôm qua.', answers: ans('きのうからねつがあります。'), hint: 'きのう, から, ねつ' },
        { q: 'Vì nguy hiểm nên xin đừng chạy.', answers: ans('あぶないですから、はしらないでください。'), hint: 'あぶない, はしります', why: 'はしります nhóm I → はしらない.' },
        { q: 'Tối nay tôi phải viết báo cáo.', answers: ans('こんやレポートを{書|か}かなければなりません。', 'こんばんレポートを{書|か}かなければなりません。', 'こんやはレポートを{書|か}かなければなりません。', 'こんばんはレポートを{書|か}かなければなりません。'), hint: 'こんや, レポート, 書きます' },
        { q: 'Bây giờ chưa cần trả tiền.', answers: ans('{今|いま}お{金|かね}をはらわなくてもいいです。', 'お{金|かね}は{今|いま}はらわなくてもいいです。', '{今|いま}、お{金|かね}をはらわなくてもいいです。', '{今|いま}はお{金|かね}をはらわなくてもいいです。', '{今|いま}はらわなくてもいいです。'), hint: '今, お金, はらいます', why: 'はらいます → はらわない.' },
        { q: 'Hành lý thì đừng để ở đây.', answers: ans('にもつはここにおかないでください。'), hint: 'にもつ, ここ, おきます', why: 'を → は khi đưa lên đầu.' },
        { q: 'Tôi phải về trước 10 giờ.', answers: ans('{10時|じゅうじ}までにかえらなければなりません。', 'わたしは{10時|じゅうじ}までにかえらなければなりません。', '{10時|じゅうじ}までにうちへかえらなければなりません。'), hint: '10時, までに, かえります', why: 'かえります nhóm I → かえらない.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'かぎを ___ ください。', options: ['なくさなくて', 'なくしないで', 'なくさない', 'なくさないで'], correct: 3, why: 'なくします: し → さ, thêm ないで.' },
        { q: 'あしたしけんですから、べんきょうを ___ なりません。', options: ['しなければ', 'しないで', 'しなくて', 'して'], correct: 0, why: 'Phải → しなければなりません.' },
        { q: '「このくつした、ぬがなければなりませんか。」「いいえ、___。」', options: ['ぬいではいけません', 'ぬがなければなりません', 'ぬがなくてもいいです', 'ぬがないでください'], correct: 2, why: 'Không cần → なくてもいいです.' },
        { q: 'このお{金|かね}は{5日|いつか} ___ はらわなければなりません。', options: ['まで', 'までに', 'から', 'だけ'], correct: 1, why: 'Hạn chót → までに.' },
        { q: '{友|とも}だちが{来|き}ますから、{6時|ろくじ} ___ うちでまちます。', options: ['までに', 'には', 'まで', 'ほど'], correct: 2, why: 'Đợi là việc kéo dài → まで.' },
        { q: 'おさけを{飲|の}みましたから、{車|くるま}に ___ ください。', options: ['のらないで', 'のりないで', 'のれないで', 'のなくて'], correct: 0, why: 'のります nhóm I: り → ら.' },
        { q: 'あしたは{休|やす}みですから、はやく ___ もいいです。', options: ['おきないで', 'おきなくて', 'おかなくて', 'おきらなくて'], correct: 1, why: 'おきます nhóm II → おきなくて.' },
        { q: 'せきが{出|で}ます。___、{今日|きょう}は{休|やす}みます。', options: ['でも', 'それから', 'まず', 'ですから'], correct: 3, why: 'Nguyên nhân → kết quả: ですから.' },
        { q: 'Thể ない của **{買|か}います** và **まちます** lần lượt là:', options: ['{買|か}わない・またない', '買あない・またない', '{買|か}いない・まちない', '{買|か}わない・まちない'], correct: 0, why: 'い → わ; ち → た.' },
        { q: 'このペン ___ つかわないでください。わたしのです。', options: ['が', 'に', 'は', 'で'], correct: 2, why: 'Đưa tân ngữ lên đầu: を → は.' },
        { q: 'ビザが ___ か。——いいえ、いりません。', options: ['います', 'いります', 'あります', '{入|い}れます'], correct: 1, why: 'Câu đáp いりません → hỏi いりますか (cần).' },
        { q: 'びょうきです。{会社|かいしゃ}を ___ なりません。', options: ['{休|やす}まないで', '{休|やす}みなければ', '{休|やす}んでは', '{休|やす}まなければ'], correct: 3, why: '{休|やす}みます: み → ま + なければ.' },
      ],
    },
    {
      t: 'build',
      id: 'b17-bt-ghep',
      title: 'Ghép câu — đừng, phải, không cần',
      items: [
        { vi: 'Vì bị cảm nên đừng gắng sức.', chips: ['かぜですから、', 'むりを', 'しないで', 'ください。', 'しなくて'], answer: ['かぜですから、', 'むりを', 'しないで', 'ください。'], ro: 'Kaze desu kara, muri o shinaide kudasai.' },
        { vi: 'Tôi phải dậy lúc 5 giờ.', chips: ['{5時|ごじ}に', 'おきなければ', 'なりません。', 'おかなければ'], answer: ['{5時|ごじ}に', 'おきなければ', 'なりません。'], ro: 'Goji ni okinakereba narimasen.' },
        { vi: 'Không cần viết bằng chữ Hán.', chips: ['かんじで', '{書|か}かなくて', 'も', 'いいです。', '{書|か}かないで'], answer: ['かんじで', '{書|か}かなくて', 'も', 'いいです。'], ro: 'Kanji de kakanakute mo ii desu.' },
        { vi: 'Thuốc thì đừng uống trước bữa ăn.', chips: ['くすりは', '{食前|しょくぜん}に', '{飲|の}まないで', 'ください。', '{飲|の}まなくて'], answer: ['くすりは', '{食前|しょくぜん}に', '{飲|の}まないで', 'ください。'], alt: [['{食前|しょくぜん}に', 'くすりは', '{飲|の}まないで', 'ください。']], ro: 'Kusuri wa shokuzen ni nomanaide kudasai.' },
        { vi: 'Phải trả sách trước ngày mai.', chips: ['{本|ほん}を', 'あした', 'までに', 'かえさなければ', 'なりません。', 'まで'], answer: ['{本|ほん}を', 'あした', 'までに', 'かえさなければ', 'なりません。'], alt: [['あした', 'までに', '{本|ほん}を', 'かえさなければ', 'なりません。']], ro: 'Hon o ashita made ni kaesanakereba narimasen.' },
        { vi: 'Đừng tới lớp muộn.', chips: ['じゅぎょう', 'に', 'おくれないで', 'ください。', 'を'], answer: ['じゅぎょう', 'に', 'おくれないで', 'ください。'], ro: 'Jugyō ni okurenaide kudasai.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — バスりょこうのおしらせ (Thông báo chuyến đi xe buýt)',
      intro: 'Tờ thông báo của trường tiếng Nhật. Đọc rồi trả lời câu hỏi. Từ mới: **バスりょこう** = chuyến du lịch bằng xe buýt.',
      paras: [
        { label: '1', text: 'みなさん、{10月|じゅうがつ}{20日|はつか}にバスでふじ{山|さん}のちかくへ{行|い}きます。{行|い}きたい{人|ひと}は{10月|じゅうがつ}{10日|とおか}までにじむしょへ{来|き}て、{名前|なまえ}を{書|か}いてください。お{金|かね}は{3,000円|さんぜんえん}です。お{金|かね}は{前日|ぜんじつ}までにはらわなければなりません。' },
        { label: '2', text: 'あさ{8時|はちじ}までに{学校|がっこう}の{前|まえ}へ{来|き}てください。バスは{8時|はちじ}{10分|じゅっぷん}に{出|で}ます。おくれないでください。' },
        { label: '3', text: 'ひるごはんはりょかんで{食|た}べますから、もって{来|こ}なくてもいいです。でも、{飲|の}みものはじぶんでもって{来|こ}なければなりません。{山|やま}はさむいですから、うわぎをわすれないでください。' },
        { label: '4', text: 'バスの{中|なか}で{食|た}べないでください。{水|みず}は{飲|の}んでもいいです。かぜをひいていますか。むりをしないでください。うちで{休|やす}んでください。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Các bạn ơi, ngày 20 tháng 10 chúng ta đi xe buýt tới gần núi Phú Sĩ. Bạn nào muốn đi thì tới văn phòng ghi tên trước ngày 10 tháng 10. Phí là 3.000 yên. Tiền phải đóng chậm nhất là hôm trước ngày đi.',
        '**2**: Hãy tới trước trường trước 8 giờ sáng. Xe chạy lúc 8 giờ 10. Đừng tới trễ.',
        '**3**: Bữa trưa ăn ở nhà trọ nên không cần mang theo. Nhưng đồ uống thì phải tự mang. Trên núi lạnh nên đừng quên áo khoác.',
        '**4**: Xin đừng ăn trên xe. Nước thì uống được. Bạn đang bị cảm? Đừng gắng sức, hãy nghỉ ở nhà.',
        'Từ mới: **{行|い}きたい{人|ひと}** = người muốn đi (bổ nghĩa cho danh từ, học kỹ ở Bài 22).',
      ],
    },
    {
      t: 'mcq',
      id: 'b17-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Muốn đi thì phải ghi tên trước ngày nào?', options: ['10 tháng 10', '19 tháng 10', '20 tháng 10', '8 tháng 10'], correct: 0, why: '{10月|じゅうがつ}{10日|とおか}までにじむしょへ{来|き}て、{名前|なまえ}を{書|か}いてください.' },
        { q: 'Tiền phải đóng chậm nhất khi nào?', options: ['Ngày 10 tháng 10', 'Ngày 19 tháng 10', 'Sáng ngày đi', 'Sau chuyến đi'], correct: 1, why: '{前日|ぜんじつ}までに = chậm nhất hôm trước; ngày đi là 20 nên là 19.' },
        { q: 'Thứ gì **không cần** mang?', options: ['Đồ uống', 'Áo khoác', 'Bữa trưa', 'Cả ba thứ trên'], correct: 2, why: 'ひるごはんは…もって{来|こ}なくてもいいです.' },
        { q: 'Trên xe buýt được làm gì?', options: ['Ăn trưa', 'Ăn bánh kẹo', 'Uống rượu', 'Uống nước'], correct: 3, why: '{水|みず}は{飲|の}んでもいいです. Ăn thì {食|た}べないでください.' },
        { q: 'Bị cảm thì thông báo dặn gì?', options: ['Mang thuốc theo', 'Báo cho nhà trọ', 'Nghỉ ở nhà', 'Ngồi hàng đầu'], correct: 2, why: 'むりをしないでください。うちで{休|やす}んでください.' },
      ],
    },
  ],
};

export const BAI_17: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
