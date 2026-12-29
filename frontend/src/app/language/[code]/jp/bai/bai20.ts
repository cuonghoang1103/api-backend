/**
 * KHOÁ JP · Bài 20 — Thể thường: bốn dạng của động từ, tính từ, danh từ; うん・ううん, ～ない？, ～から, ～けど, chọn kiểu nói + Kiểm tra chặng 4 (Bài 16–20) (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Trả lời hẹn ちょっとまって (Bài 14), さむいから (Bài 9). ～よう, ～んです, てみます để N4; なきゃ, ちゃ chỉ nhận mặt.
 * Chữ viết: ôn chữ cũ trong từ ghép ({人間|にんげん}, {今後|こんご}) và ở bốn dạng thể thường ({来|こ}なかった);
 * chữ N4 gặp trong từ của bài (知, 待, 悪) ghi rõ "nhận mặt là đủ".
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
  id: 'b20-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: もう 食べた？・えいが、見に 行かない？・先生には「です・ます」で',
  goal: 'Nghe và nói chuyện thân mật với bạn bè: hỏi, đáp, rủ, từ chối; biết lúc nào phải quay về です・ます.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 20 — hôm nay học gì',
      items: [
        '**Thể thường** ({普通形|ふつうけい}) thay cho です・ます khi nói với người thân: {食|た}べます → **{食|た}べる**, {食|た}べました → **{食|た}べた**.',
        'Câu hỏi thân mật **bỏ か**, lên giọng cuối câu: もう{食|た}べた**？**',
        '**うん** = ừ · **ううん** = không. Hai tiếng gần giống nhau, nghe kỹ giọng.',
        'Với thầy cô, khách, người mới quen vẫn dùng **です・ます**.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 20 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Trưa ở trường', 'Hỏi đáp ngắn với bạn cùng lớp.', '{食|た}べた？ うん, ううん'],
        ['2. Gọi điện cho bạn', 'Rủ đi chơi, từ chối, hẹn lại.', '{行|い}かない？ いいよ, ごめん'],
        ['3. Có cô giáo ở đó', 'Đổi giọng giữa bạn bè và cô giáo.', '～る ↔ ～ます, だ ↔ です'],
      ],
    },
    {
      t: 'p',
      text: 'Bốn dạng của thể thường bạn đã học đủ, chỉ là chưa đứng cuối câu: **thể từ điển** (Bài 18), **thể ない** (Bài 17), **thể た** (Bài 19), và **なかった**. Bài này đưa chúng ra cuối câu.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Buổi trưa: もう {食|た}べた？' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ trưa. Tanaka và Mike là bạn cùng lớp, nói chuyện thân mật.',
    },
    {
      t: 'dialogue',
      title: 'Ở sân trường',
      lines: [
        { who: 'たなか', role: 'b', text: 'マイク、ひるごはん、もう{食|た}べた？', ro: 'Maiku, hirugohan, mō tabeta?', vi: 'Mike, ăn trưa chưa?' },
        { who: 'マイク', role: 'b', text: 'ううん、まだ{食|た}べてない。たなかは？', ro: 'Uun, mada tabete nai. Tanaka wa?', vi: 'Chưa, tớ chưa ăn. Còn cậu?' },
        { who: 'たなか', role: 'b', text: 'ぼくもまだ。いっしょに{食|た}べない？', ro: 'Boku mo mada. Isshoni tabenai?', vi: 'Tớ cũng chưa. Ăn cùng không?' },
        { who: 'マイク', role: 'b', text: 'いいよ。{何|なに}{食|た}べる？', ro: 'Ii yo. Nani taberu?', vi: 'Được đấy. Ăn gì?' },
        { who: 'たなか', role: 'b', text: 'ハンバーガーは？', ro: 'Hanbāgā wa?', vi: 'Hamburger thì sao?' },
        { who: 'マイク', role: 'b', text: 'きのう{食|た}べたから、{今日|きょう}はちょっと……。ラーメンがいい。', ro: 'Kinō tabeta kara, kyō wa chotto…… Rāmen ga ii.', vi: 'Hôm qua ăn rồi nên hôm nay thì hơi... Ramen đi.' },
        { who: 'たなか', role: 'b', text: 'うん、そうしよう。あの{店|みせ}、{安|やす}いけど、おいしいよ。', ro: 'Un, sō shiyō. Ano mise, yasui kedo, oishii yo.', vi: 'Ừ, chốt vậy. Quán kia rẻ mà ngon đấy.' },
        { who: 'マイク', role: 'b', text: 'やった！もうおなかがすいた。', ro: 'Yatta! Mō onaka ga suita.', vi: 'Tuyệt! Đói lắm rồi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**もう{食|た}べた？** = もう{食|た}べましたか。Bỏ か, lên giọng.',
        '**まだ{食|た}べてない** = まだ{食|た}べていません. Nói nhanh, **い** trong ている hay rụng: {食|た}べ**て**る, {食|た}べ**て**ない.',
        '**{何|なに}{食|た}べる？**: **を** bị bỏ. Trợ từ は, が, を hay rụng khi nói thân.',
        '**{安|やす}いけど** = {安|やす}いですが. けど là "nhưng" của văn nói.',
        '**そうしよう** = そうしましょう. Đuôi ～よう học ở N4, giờ nhớ cả cụm.',
        'Bạn thân gọi thẳng tên: マイク, たなか, không さん.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'もう{食|た}べた？', ro: 'Mō tabeta?', vi: 'Ăn chưa?' },
        { en: 'うん、{食|た}べた。', ro: 'Un, tabeta.', vi: 'Ừ, ăn rồi.' },
        { en: 'ううん、まだ{食|た}べてない。', ro: 'Uun, mada tabete nai.', vi: 'Chưa, chưa ăn.' },
        { en: 'いっしょに{食|た}べない？', ro: 'Isshoni tabenai?', vi: 'Ăn cùng không?' },
        { en: '{安|やす}いけど、おいしいよ。', ro: 'Yasui kedo, oishii yo.', vi: 'Rẻ mà ngon đấy.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Gọi điện rủ đi xem phim' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tối thứ Sáu, Kim gọi cho Lan. Hai người là bạn thân.',
    },
    {
      t: 'dialogue',
      title: 'Qua điện thoại',
      lines: [
        { who: 'キム', role: 'c', text: 'もしもし、ラン？{今|いま}、ひま？', ro: 'Moshimoshi, Ran? Ima, hima?', vi: 'A lô, Lan à? Giờ rảnh không?' },
        { who: 'ラン', role: 'a', text: 'うん、ひまだよ。どうしたの？', ro: 'Un, hima da yo. Dōshita no?', vi: 'Ừ, rảnh. Sao thế?' },
        { who: 'キム', role: 'c', text: 'あした、えいが、{見|み}に{行|い}かない？', ro: 'Ashita, eiga, mi ni ikanai?', vi: 'Mai đi xem phim không?' },
        { who: 'ラン', role: 'a', text: 'ごめん、あしたはアルバイトがある。', ro: 'Gomen, ashita wa arubaito ga aru.', vi: 'Xin lỗi, mai tớ đi làm thêm.' },
        { who: 'キム', role: 'c', text: 'そっか。じゃあ、にちようびは？', ro: 'Sokka. Jā, nichiyōbi wa?', vi: 'Vậy à. Thế Chủ nhật?' },
        { who: 'ラン', role: 'a', text: 'にちようびはだいじょうぶ。{何時|なんじ}に{会|あ}う？', ro: 'Nichiyōbi wa daijōbu. Nanji ni au?', vi: 'Chủ nhật được. Mấy giờ gặp?' },
        { who: 'キム', role: 'c', text: '{2時|にじ}に{駅|えき}の{前|まえ}でいい？', ro: 'Niji ni eki no mae de ii?', vi: '2 giờ trước ga được không?' },
        { who: 'ラン', role: 'a', text: 'いいよ。じゃ、またね。', ro: 'Ii yo. Ja, mata ne.', vi: 'Được. Thế nhé, gặp sau.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{見|み}に{行|い}かない？** = {見|み}に{行|い}きませんか. Phủ định + lên giọng = lời **rủ**.',
        '**ひま？** ↔ **ひまだよ**: câu hỏi **bỏ だ**, câu đáp có よ thì **giữ だ**.',
        '**どうしたの？** = どうしましたか. の cuối câu hỏi làm giọng mềm, thân mật.',
        '**そっか** = そうですか. **ごめん** = ごめんなさい. **またね** = hẹn gặp lại.',
        '**アルバイトがある** = あります. Phủ định của ある là **ない**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'あした、えいが、{見|み}に{行|い}かない？', ro: 'Ashita, eiga, mi ni ikanai?', vi: 'Mai đi xem phim không?' },
        { en: 'ごめん、あしたはアルバイトがある。', ro: 'Gomen, ashita wa arubaito ga aru.', vi: 'Xin lỗi, mai tớ đi làm thêm.' },
        { en: '{今|いま}、ひま？', ro: 'Ima, hima?', vi: 'Giờ rảnh không?' },
        { en: 'うん、ひまだよ。', ro: 'Un, hima da yo.', vi: 'Ừ, rảnh.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Có cô giáo ở đó' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan và Mike đang tán gẫu thì cô Yamada tới. Cùng một chuyện, Lan nói theo hai cách.',
    },
    {
      t: 'dialogue',
      title: 'Trước cửa lớp',
      lines: [
        { who: 'マイク', role: 'b', text: 'ラン、レポート、もう{書|か}いた？', ro: 'Ran, repōto, mō kaita?', vi: 'Lan, viết báo cáo xong chưa?' },
        { who: 'ラン', role: 'a', text: 'ううん、まだ。むずかしいから、{時間|じかん}がかかる。', ro: 'Uun, mada. Muzukashii kara, jikan ga kakaru.', vi: 'Chưa. Khó nên mất thời gian.' },
        { who: 'マイク', role: 'b', text: 'ぼくも。あ、{先生|せんせい}だ。', ro: 'Boku mo. A, sensei da.', vi: 'Tớ cũng thế. A, cô kìa.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさん、レポートはもう{書|か}きましたか。', ro: 'Ran-san, repōto wa mō kakimashita ka.', vi: 'Lan này, em viết báo cáo xong chưa?' },
        { who: 'ラン', role: 'a', text: 'いいえ、まだです。むずかしいですから、{時間|じかん}がかかります。', ro: 'Iie, mada desu. Muzukashii desu kara, jikan ga kakarimasu.', vi: 'Dạ chưa ạ. Vì khó nên mất thời gian ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'そうですか。きんようびまででいいですよ。', ro: 'Sō desu ka. Kin\'yōbi made de ii desu yo.', vi: 'Vậy à. Tới thứ Sáu cũng được nhé.' },
        { who: 'ラン', role: 'a', text: 'ありがとうございます。がんばります。', ro: 'Arigatō gozaimasu. Ganbarimasu.', vi: 'Em cảm ơn cô. Em sẽ cố gắng ạ.' },
        { who: 'マイク', role: 'b', text: 'よかったね。いっしょにがんばろう。', ro: 'Yokatta ne. Isshoni ganbarō.', vi: 'May nhỉ. Cùng cố nào.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        'So từng cặp: **{書|か}いた？** ↔ {書|か}きましたか · **ううん、まだ** ↔ いいえ、まだです · **むずかしいから** ↔ むずかしいですから · **かかる** ↔ かかります.',
        'Nghĩa không đổi. Thứ đổi là **khoảng cách** giữa người nói và người nghe.',
        '**{先生|せんせい}だ！**: nói một mình khi vừa nhận ra, だ nghe tự nhiên.',
        '**きんようびまででいい** = tới thứ Sáu là được.',
        '**がんばろう** = がんばりましょう (nhớ cả cụm, giống そうしよう).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'もう{書|か}いた？', ro: 'Mō kaita?', vi: 'Viết xong chưa? (với bạn)' },
        { en: 'もう{書|か}きましたか。', ro: 'Mō kakimashita ka.', vi: 'Bạn viết xong chưa ạ? (lịch sự)' },
        { en: 'むずかしいから、{時間|じかん}がかかる。', ro: 'Muzukashii kara, jikan ga kakaru.', vi: 'Khó nên mất thời gian. (với bạn)' },
        { en: 'がんばります。', ro: 'Ganbarimasu.', vi: 'Em sẽ cố gắng ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Trộn hai kiểu trong một câu: ~~{食|た}べるです~~, ~~{行|い}くます~~. Đã {食|た}べる thì thôi です.',
        'Giữ か trong câu thân mật: ~~{食|た}べたか？~~ nghe như cảnh sát hỏi cung. Bỏ か.',
        '~~ひまだ？~~ → **ひま？** Hỏi thì bỏ だ.',
        'Dùng うん với thầy cô. Phải là **はい**.',
        '~~{高|たか}いだよ~~ → **{高|たか}いよ**: tính từ い không có だ.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b20-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: xưng hô thân mật, hẹn hò và ăn uống, câu cảm thán, động từ cảm xúc, từ nối câu nói',
  goal: 'Nhớ 47 từ hay nghe khi bạn bè nói chuyện: xưng hô, tiếng đáp, rủ rê, vui buồn.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **xưng hô**, **đáp và cảm thán**, **hẹn và ăn uống**, **cảm xúc, thắng thua**, **từ nối, mức độ**.',
        'Nhóm 1 và 2 chỉ dùng với **bạn bè, người nhà**.',
        'Động từ từ bài này nhớ theo cặp: **がんばる** (がんばります).',
      ],
    },
    { t: 'h', text: '1. Xưng hô thân mật' },
    {
      t: 'vocab',
      items: [
        { w: 'おれ', pos: 'đại từ', ipa: 'ore', vi: 'tớ, tao (nam, suồng sã)', ex: 'おれも{行|い}く。', exRo: 'Ore mo iku.', exVi: 'Tao cũng đi.', more: 'Nam nói với bạn thân. Người mới học dùng ぼく hoặc わたし cho an toàn.' },
        { w: 'きみ', pos: 'đại từ', ipa: 'kimi', vi: 'cậu, em', ex: 'きみも{来|く}る？', exRo: 'Kimi mo kuru?', exVi: 'Cậu cũng tới chứ?', more: 'Nói với người ngang hàng, nhỏ hơn. Gọi tên thì tự nhiên hơn.' },
        { w: '～くん', pos: 'hậu tố', ipa: '～kun', vi: 'cậu … (sau tên nam)', ex: 'たなかくん、おはよう。', exRo: 'Tanaka kun, ohayō.', exVi: 'Tanaka, chào buổi sáng.', more: 'Bạn học, đàn em nam.' },
        { w: '～ちゃん', pos: 'hậu tố', ipa: '～chan', vi: 'bé …, … ơi (thân)', ex: 'ミンちゃんはかわいいね。', exRo: 'Min chan wa kawaii ne.', exVi: 'Bé Minh dễ thương nhỉ.', more: 'Trẻ con, bạn gái thân.' },
        { w: 'かのじょ', pos: 'danh từ', ipa: 'kanojo', vi: 'cô ấy; bạn gái', ex: 'かのじょは{日本人|にほんじん}だ。', exRo: 'Kanojo wa Nihonjin da.', exVi: 'Cô ấy là người Nhật.', more: 'Chữ Hán 彼{女|おんな}. Bạn trai: かれ, かれし.' },
        { w: 'せんぱい', pos: 'danh từ', ipa: 'senpai', vi: 'đàn anh, đàn chị', ex: 'せんぱいには「です・ます」で{話|はな}す。', exRo: 'Senpai ni wa "desu, masu" de hanasu.', exVi: 'Với đàn anh thì nói です・ます.', more: 'Chữ Hán 先輩 (TIÊN BỐI).' },
        { w: 'こうはい', pos: 'danh từ', ipa: 'kōhai', vi: 'đàn em', ex: 'こうはいにおしえる。', exRo: 'Kōhai ni oshieru.', exVi: 'Tôi chỉ cho đàn em.', more: 'Chữ Hán 後輩 (HẬU BỐI).' },
        { w: 'しりあい', pos: 'danh từ', ipa: 'shiriai', vi: 'người quen', ex: '{駅|えき}でしりあいに{会|あ}った。', exRo: 'Eki de shiriai ni atta.', exVi: 'Tôi gặp người quen ở ga.', more: 'Quen biết chứ chưa phải bạn: {友|とも}だち.' },
        { w: 'なかがいい', pos: 'cụm từ', ipa: 'naka ga ii', vi: 'thân nhau', ex: 'ランとキムはなかがいい。', exRo: 'Ran to Kimu wa naka ga ii.', exVi: 'Lan và Kim thân nhau.', more: 'Không thân: なかがわるい.' },
      ],
    },
    { t: 'h', text: '2. Đáp lời và cảm thán' },
    {
      t: 'vocab',
      items: [
        { w: 'うん', pos: 'thán từ', ipa: 'un', vi: 'ừ', ex: '「{行|い}く？」「うん、{行|い}く。」', exRo: '"Iku?" "Un, iku."', exVi: '"Đi không?" "Ừ, đi."', more: 'Lịch sự: はい.' },
        { w: 'ううん', pos: 'thán từ', ipa: 'uun', vi: 'không (thân mật)', ex: '「さむい？」「ううん、さむくない。」', exRo: '"Samui?" "Uun, samukunai."', exVi: '"Lạnh không?" "Không, không lạnh."', more: 'Kéo dài, giọng xuống rồi lên. Lịch sự: いいえ.' },
        { w: 'ほんと', pos: 'thán từ', ipa: 'honto', vi: 'thật á?', ex: 'ほんと？すごいね。', exRo: 'Honto? Sugoi ne.', exVi: 'Thật á? Giỏi thế.', more: 'Dạng đủ: ほんとう.' },
        { w: 'うそ', pos: 'danh từ', ipa: 'uso', vi: 'nói dối; "Xạo!"', ex: 'うそ！しらなかった。', exRo: 'Uso! Shiranakatta.', exVi: 'Xạo! Tớ không biết đấy.', more: 'Nói với bạn thì là ngạc nhiên. Nói với người lạ thì mất lịch sự.' },
        { w: 'なるほど', pos: 'thán từ', ipa: 'naruhodo', vi: 'ra là vậy', ex: 'なるほど、{分|わ}かった。', exRo: 'Naruhodo, wakatta.', exVi: 'Ra là vậy, hiểu rồi.', more: 'Với thầy cô, cấp trên thì dùng {分|わ}かりました.' },
        { w: 'やった', pos: 'thán từ', ipa: 'yatta', vi: 'hay quá, tuyệt!', ex: 'やった！あしたは{休|やす}みだ。', exRo: 'Yatta! Ashita wa yasumi da.', exVi: 'Tuyệt! Mai được nghỉ.', more: 'Thể た của やる.' },
        { w: 'ごめん', pos: 'câu', ipa: 'gomen', vi: 'xin lỗi (thân mật)', ex: 'ごめん、おくれた。', exRo: 'Gomen, okureta.', exVi: 'Xin lỗi, tớ tới trễ.', more: 'Lịch sự: すみません, ごめんなさい.' },
        { w: 'またね', pos: 'câu', ipa: 'mata ne', vi: 'gặp sau nhé', ex: 'じゃ、またね。', exRo: 'Ja, mata ne.', exVi: 'Thôi, gặp sau nhé.', more: 'Lịch sự: では、また.' },
        { w: 'おはよう', pos: 'câu', ipa: 'ohayō', vi: 'chào buổi sáng (thân)', ex: 'おはよう。よくねた？', exRo: 'Ohayō. Yoku neta?', exVi: 'Chào. Ngủ ngon không?', more: 'Lịch sự: おはようございます.' },
        { w: 'おやすみ', pos: 'câu', ipa: 'oyasumi', vi: 'ngủ ngon (thân)', ex: 'もうねる。おやすみ。', exRo: 'Mō neru. Oyasumi.', exVi: 'Tớ đi ngủ đây. Ngủ ngon.', more: 'Lịch sự: おやすみなさい.' },
      ],
    },
    { t: 'h', text: '3. Hẹn hò, ăn uống' },
    {
      t: 'vocab',
      items: [
        { w: 'やくそくします', pos: 'động từ nhóm III', ipa: 'yakusoku shimasu', vi: 'hứa, hẹn', ex: '{友|とも}だちとやくそくした。', exRo: 'Tomodachi to yakusoku shita.', exVi: 'Tôi đã hẹn với bạn.', more: 'Có hẹn rồi: やくそくがある.' },
        { w: 'さそいます', pos: 'động từ nhóm I', ipa: 'sasoimasu', vi: 'rủ', ex: 'キムをえいがにさそった。', exRo: 'Kimu o eiga ni sasotta.', exVi: 'Tôi rủ Kim đi xem phim.', more: 'Thể từ điển: **さそう**.' },
        { w: 'おなかがすきます', pos: 'cụm từ', ipa: 'onaka ga sukimasu', vi: 'đói', ex: 'おなかがすいた。', exRo: 'Onaka ga suita.', exVi: 'Đói rồi.', more: 'Nói ngay lúc đói: thể た. Lịch sự: すきました.' },
        { w: 'のどがかわきます', pos: 'cụm từ', ipa: 'nodo ga kawakimasu', vi: 'khát', ex: 'のどがかわいた。{水|みず}ある？', exRo: 'Nodo ga kawaita. Mizu aru?', exVi: 'Khát quá. Có nước không?', more: 'Cùng kiểu với おなかがすいた.' },
        { w: 'のみかい', pos: 'danh từ', ipa: 'nomikai', vi: 'buổi nhậu', ex: 'こんばんののみかい、{行|い}く？', exRo: 'Konban no nomikai, iku?', exVi: 'Buổi nhậu tối nay đi không?', more: '飲み会: {飲|の}み + 会.' },
        { w: 'ピザ', pos: 'danh từ', ipa: 'piza', vi: 'pizza', ex: 'ピザを{二|に}まいちゅうもんした。', exRo: 'Piza o nimai chūmon shita.', exVi: 'Tôi gọi hai cái pizza.', more: 'Đếm bằng ～まい.' },
        { w: 'ハンバーガー', pos: 'danh từ', ipa: 'hanbāgā', vi: 'hamburger', ex: 'ハンバーガーとコーラを{買|か}った。', exRo: 'Hanbāgā to kōra o katta.', exVi: 'Tôi mua hamburger và coca.', more: 'Cửa hàng: ハンバーガーや.' },
        { w: 'コーラ', pos: 'danh từ', ipa: 'kōra', vi: 'coca', ex: 'コーラはあまい。', exRo: 'Kōra wa amai.', exVi: 'Coca ngọt.', more: 'Tiếng Anh *cola*.' },
        { w: 'ひさしぶり', pos: 'danh từ', ipa: 'hisashiburi', vi: 'lâu rồi mới gặp', ex: 'ひさしぶり！{元気|げんき}？', exRo: 'Hisashiburi! Genki?', exVi: 'Lâu quá! Khoẻ không?', more: 'Lịch sự: おひさしぶりです.' },
      ],
    },
    { t: 'h', text: '4. Cảm xúc, thắng thua' },
    {
      t: 'vocab',
      items: [
        { w: 'がんばります', pos: 'động từ nhóm I', ipa: 'ganbarimasu', vi: 'cố gắng', ex: 'しけん、がんばって！', exRo: 'Shiken, ganbatte!', exVi: 'Thi cử cố lên nhé!', more: 'Thể từ điển: **がんばる**.' },
        { w: 'わらいます', pos: 'động từ nhóm I', ipa: 'waraimasu', vi: 'cười', ex: 'みんながわらった。', exRo: 'Minna ga waratta.', exVi: 'Mọi người đều cười.', more: 'Trái nghĩa: なきます (Bài 17).' },
        { w: 'おこります', pos: 'động từ nhóm I', ipa: 'okorimasu', vi: 'nổi giận', ex: '{母|はは}がおこっている。', exRo: 'Haha ga okotte iru.', exVi: 'Mẹ đang giận.', more: 'Thể từ điển: **おこる**.' },
        { w: 'こまります', pos: 'động từ nhóm I', ipa: 'komarimasu', vi: 'gặp khó, bối rối', ex: 'お{金|かね}がなくて、こまっている。', exRo: 'Okane ga nakute, komatte iru.', exVi: 'Không có tiền nên tôi đang khổ.', more: 'Thể từ điển: **こまる**.' },
        { w: 'かちます', pos: 'động từ nhóm I', ipa: 'kachimasu', vi: 'thắng', ex: 'サッカーのしあい、かった？', exRo: 'Sakkā no shiai, katta?', exVi: 'Trận bóng đá thắng không?', more: 'Thể た: **かった**, cùng âm với {買|か}った.' },
        { w: 'まけます', pos: 'động từ nhóm II', ipa: 'makemasu', vi: 'thua', ex: 'きのうのしあいはまけた。', exRo: 'Kinō no shiai wa maketa.', exVi: 'Trận hôm qua thua rồi.', more: 'Trái nghĩa của かちます.' },
        { w: 'うれしい', pos: 'tính từ い', ipa: 'ureshii', vi: 'vui mừng', ex: 'プレゼント、うれしい！ありがとう。', exRo: 'Purezento, ureshii! Arigatō.', exVi: 'Được quà, vui quá! Cảm ơn.', more: 'Vui **trong lòng**. Vui vì hoạt động thú vị: たのしい.' },
        { w: 'かなしい', pos: 'tính từ い', ipa: 'kanashii', vi: 'buồn', ex: 'かなしいえいがだった。', exRo: 'Kanashii eiga datta.', exVi: 'Đó là phim buồn.', more: 'Chữ Hán 悲しい (BI).' },
        { w: 'さびしい', pos: 'tính từ い', ipa: 'sabishii', vi: 'cô đơn, vắng vẻ', ex: 'ひとりでさびしい。', exRo: 'Hitori de sabishii.', exVi: 'Một mình buồn lắm.', more: 'Hay nói khi nhớ nhà, chia tay.' },
      ],
    },
    { t: 'h', text: '5. Từ nối, mức độ, làm' },
    {
      t: 'vocab',
      items: [
        { w: 'けど', pos: 'trợ từ nối', ipa: 'kedo', vi: 'nhưng, mà', ex: '{高|たか}いけど、{買|か}った。', exRo: 'Takai kedo, katta.', exVi: 'Đắt nhưng tôi vẫn mua.', more: 'Văn nói của が. Tính từ な, danh từ: **だけど**.' },
        { w: 'やります', pos: 'động từ nhóm I', ipa: 'yarimasu', vi: 'làm (thân mật)', ex: 'しゅくだい、もうやった？', exRo: 'Shukudai, mō yatta?', exVi: 'Làm bài tập chưa?', more: '= します, suồng sã hơn. Thể từ điển: **やる**.' },
        { w: 'さっき', pos: 'phó từ', ipa: 'sakki', vi: 'vừa nãy', ex: 'さっき{食|た}べた。', exRo: 'Sakki tabeta.', exVi: 'Tớ vừa ăn lúc nãy.', more: 'Lịch sự hơn: さきほど (cấp sau).' },
        { w: 'ぜんぶ', pos: 'danh từ, phó từ', ipa: 'zenbu', vi: 'tất cả', ex: 'ぜんぶ{食|た}べた。', exRo: 'Zenbu tabeta.', exVi: 'Tớ ăn hết rồi.', more: 'ぜんぶ**で** = tổng cộng (Bài 11).' },
        { w: 'まあまあ', pos: 'phó từ', ipa: 'māmā', vi: 'tàm tạm', ex: '「しけん、どうだった？」「まあまあ。」', exRo: '"Shiken, dō datta?" "Māmā."', exVi: '"Thi sao rồi?" "Tàm tạm."', more: 'Không khen không chê.' },
        { w: 'べつに', pos: 'phó từ', ipa: 'betsuni', vi: 'không có gì đặc biệt', ex: '「どうした？」「べつに。」', exRo: '"Dōshita?" "Betsuni."', exVi: '"Sao thế?" "Không có gì."', more: 'Nói cụt べつに dễ nghe lạnh lùng.' },
        { w: 'ぜったい', pos: 'phó từ', ipa: 'zettai', vi: 'nhất định', ex: 'あした、ぜったい{来|き}てね。', exRo: 'Ashita, zettai kite ne.', exVi: 'Mai nhất định phải tới nhé.', more: 'Khẳng định, bỏ に: khác ぜったいに + phủ định ở Bài 17.' },
        { w: 'きめます', pos: 'động từ nhóm II', ipa: 'kimemasu', vi: 'quyết định', ex: 'もうきめた。これを{買|か}う。', exRo: 'Mō kimeta. Kore o kau.', exVi: 'Quyết rồi. Tớ mua cái này.', more: 'Thể từ điển: **きめる**.' },
        { w: 'えらびます', pos: 'động từ nhóm I', ipa: 'erabimasu', vi: 'chọn', ex: 'すきなのをえらんで。', exRo: 'Suki na no o erande.', exVi: 'Chọn cái nào thích đi.', more: 'Thể từ điển: **えらぶ**.' },
        { w: 'やめる', pos: 'động từ nhóm II', ipa: 'yameru', vi: 'thôi, bỏ', ex: 'もうおそいから、やめる。', exRo: 'Mō osoi kara, yameru.', exVi: 'Muộn rồi nên thôi.', more: 'Thể từ điển của やめます (Bài 15).' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**うん** (ừ, giọng xuống) ↔ **ううん** (không, kéo dài) ↔ **うーん** (ừm..., đang nghĩ).',
        '**うれしい** (mừng, trong lòng) ↔ **たのしい** (vui, hoạt động thú vị): りょこうは**たのしい**, プレゼントは**うれしい**.',
        '**かった** ① {買|か}った ② かった (thắng): nghe câu mà hiểu.',
        '**きみ** không phải lúc nào cũng thân: nói với người lạ nghe như bề trên.',
        '**けど** đứng cuối câu (…ですけど) là bỏ lửng cho mềm, không phải "nhưng".',
      ],
    },
    {
      t: 'mcq',
      id: 'b20-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Bạn hỏi 「さむい？」, bạn thấy **không** lạnh:', options: ['うん、さむくない。', 'ううん、さむくない。', 'ううん、さむい。', 'うん、さむいです。'], correct: 1, why: 'ううん = không.' },
        { q: '**こうはい** là:', options: ['đàn anh', 'người quen', 'đàn em', 'bạn thân'], correct: 2, why: 'Đàn anh là せんぱい.' },
        { q: 'Bụng đói, bạn nói:', options: ['おなかがすいた。', 'のどがかわいた。', 'おなかがいたい。', 'のどがいたい。'], correct: 0, why: 'のどがかわいた là khát.' },
        { q: '**まけた** nghĩa là:', options: ['đã thua', 'đã thắng', 'đã cười', 'đã giận'], correct: 0, why: 'Thắng là かった.' },
        { q: '"Ra là vậy":', options: ['べつに', 'まあまあ', 'さっき', 'なるほど'], correct: 3, why: 'なるほど = ra là vậy.' },
        { q: 'Chia tay bạn thân:', options: ['ひさしぶり！', 'ごめん。', 'じゃ、またね。', 'やった！'], correct: 2, why: 'またね = gặp sau nhé.' },
        { q: 'Nhận quà, trong lòng thấy:', options: ['さびしい', 'うれしい', 'かなしい', 'こまる'], correct: 1, why: 'うれしい = vui mừng.' },
        { q: '**さっき** là:', options: ['lát nữa', 'ngày xưa', 'hôm nọ', 'vừa nãy'], correct: 3, why: 'Lát nữa là あとで.' },
        { q: 'Rủ bạn đi xem phim: {友|とも}だちをえいがに ___', options: ['さそう', 'えらぶ', 'きめる', 'おこる'], correct: 0, why: 'さそう = rủ.' },
        { q: 'Thi được tàm tạm, bạn đáp:', options: ['やった！', 'まあまあ。', 'うそ！', 'おやすみ。'], correct: 1, why: 'まあまあ = tàm tạm.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b20-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: thể thường của động từ, tính từ, danh từ; hỏi đáp thân mật, 〜て・〜ない？, 〜から・〜けど, lúc nào dùng kiểu nào',
  goal: 'Đổi qua lại giữa です・ます và thể thường ở cả bốn dạng; hỏi, đáp, nhờ, rủ, nêu lý do kiểu thân mật; chọn đúng kiểu theo người nghe.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① động từ ② tính từ và danh từ ③ hỏi và đáp (うん, ううん) ④ nhờ, rủ, xin phép ⑤ bỏ trợ từ, thêm よ・ね ⑥ ～から, ～けど ⑦ nói kiểu nào với ai.',
        'Mỗi loại từ có **bốn dạng**: hiện tại, phủ định, quá khứ, quá khứ phủ định.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Thể thường của động từ' },
    {
      t: 'p',
      text: 'Bốn dạng của động từ bạn đều đã có, chỉ cần xếp vào một bảng. Dạng cuối (**なかった**) làm từ thể ない: bỏ い, thêm **かった**, giống tính từ い.',
    },
    {
      t: 'table',
      caption: 'Lịch sự ↔ thể thường',
      head: ['', 'Lịch sự', 'Thể thường', 'Học ở'],
      rows: [
        ['Hiện tại', '{飲|の}みます · {食|た}べます', '{飲|の}**む** · {食|た}べ**る**', 'Bài 18'],
        ['Phủ định', '{飲|の}みません · {食|た}べません', '{飲|の}ま**ない** · {食|た}べ**ない**', 'Bài 17'],
        ['Quá khứ', '{飲|の}みました · {食|た}べました', '{飲|の}ん**だ** · {食|た}べ**た**', 'Bài 19'],
        ['Quá khứ phủ định', '{飲|の}みませんでした · {食|た}べませんでした', '{飲|の}ま**なかった** · {食|た}べ**なかった**', 'bài này'],
      ],
    },
    {
      t: 'table',
      caption: 'Hai động từ nhóm III và あります',
      head: ['ます', 'Hiện tại', 'Phủ định', 'Quá khứ', 'Quá khứ phủ định'],
      rows: [
        ['します', 'する', 'しない', 'した', 'しなかった'],
        ['{来|き}ます', '{来|く}る', '{来|こ}ない', '{来|き}た', '{来|こ}なかった'],
        ['あります', 'ある', '**ない**', 'あった', '**なかった**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V る ／ V ない',
          vi: '(sẽ, thường) V ／ không V',
          examples: [
            { en: '{毎日|まいにち}コーヒーを{飲|の}む。', ro: 'Mainichi kōhī o nomu.', vi: 'Ngày nào tớ cũng uống cà phê.' },
            { en: '{今日|きょう}はどこへも{行|い}かない。', ro: 'Kyō wa doko e mo ikanai.', vi: 'Hôm nay tớ không đi đâu cả.' },
          ],
        },
        {
          formula: 'V た ／ V なかった',
          vi: 'đã V ／ đã không V',
          examples: [
            { en: 'きのうキムに{会|あ}った。', ro: 'Kinō Kimu ni atta.', vi: 'Hôm qua tớ gặp Kim.' },
            { en: 'けさは{何|なに}も{食|た}べなかった。', ro: 'Kesa wa nanimo tabenakatta.', vi: 'Sáng nay tớ không ăn gì.' },
          ],
        },
        {
          formula: 'V て いる ／ V て いない',
          vi: 'đang V ／ chưa V',
          examples: [
            { en: '{今|いま}、しゅくだいをしている。', ro: 'Ima, shukudai o shite iru.', vi: 'Tớ đang làm bài tập.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Phủ định của **ある** là **ない**, không phải ~~あらない~~.',
        'Các đuôi đã học cũng đổi ở phần cuối: {食|た}べ**たいです** → {食|た}べ**たい** · {食|た}べ**なければなりません** → {食|た}べ**なければならない** · {行|い}った**ことがあります** → {行|い}った**ことがある** · {読|よ}む**ことができます** → {読|よ}む**ことができる**.',
        'Văn viết nhật ký, ghi chú, bài báo cũng dùng thể thường.',
      ],
    },
    { t: 'rule', formula: 'ます → る／う · ません → ない · ました → た · ませんでした → なかった', vi: 'Nghĩa không đổi, chỉ đổi mức lịch sự.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べるです~~, ~~{行|い}ったです~~: thể thường đã là hết câu, không thêm です.',
        '~~{食|た}べないだった~~, ~~{食|た}べませんかった~~ → **{食|た}べなかった**.',
        '~~{来|こ}なかった đọc きなかった~~ → **こなかった**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② Thể thường của tính từ và danh từ' },
    {
      t: 'p',
      text: 'Tính từ い chỉ cần **bỏ です**. Tính từ な và danh từ thì です → **だ**, ở ba dạng còn lại theo **じゃない**.',
    },
    {
      t: 'table',
      caption: 'Bốn dạng',
      head: ['', 'Tính từ い', 'Tính từ な', 'Danh từ'],
      rows: [
        ['Hiện tại', 'さむい**です** → さむい', 'ひま**です** → ひま**だ**', '{休|やす}み**です** → {休|やす}み**だ**'],
        ['Phủ định', 'さむくない**です** → さむくない', 'ひまじゃない', '{休|やす}みじゃない'],
        ['Quá khứ', 'さむかった**です** → さむかった', 'ひま**でした** → ひま**だった**', '{休|やす}み**でした** → {休|やす}み**だった**'],
        ['Quá khứ phủ định', 'さむくなかった**です** → さむくなかった', 'ひまじゃなかった', '{休|やす}みじゃなかった'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'い (bỏ です)',
          vi: '…',
          examples: [
            { en: 'このケーキ、おいしい。', ro: 'Kono kēki, oishii.', vi: 'Bánh này ngon.' },
            { en: 'きのうはあまりさむくなかった。', ro: 'Kinō wa amari samukunakatta.', vi: 'Hôm qua không lạnh lắm.' },
          ],
        },
        {
          formula: 'な ／ N + だ',
          vi: '…',
          examples: [
            { en: 'あしたは{休|やす}みだ。', ro: 'Ashita wa yasumi da.', vi: 'Mai được nghỉ.' },
            { en: 'このまちはしずかだ。', ro: 'Kono machi wa shizuka da.', vi: 'Khu này yên tĩnh.' },
          ],
        },
        {
          formula: 'な ／ N + だった',
          vi: 'đã …',
          examples: [
            { en: 'えいがはかなしかったけど、いいえいがだった。', ro: 'Eiga wa kanashikatta kedo, ii eiga datta.', vi: 'Phim buồn nhưng là phim hay.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**いい** vẫn chia theo よ: いい · **よくない** · **よかった** · **よくなかった**.',
        '**すき**, **きらい**, **きれい**, **ゆうめい** là tính từ な: すき**だ**, きれい**だった**.',
        'Phụ nữ nói thân mật hay thay だ bằng だよ, だね hoặc bỏ hẳn: すきだよ, すき.',
      ],
    },
    { t: 'rule', formula: 'い: bỏ です ／ な, N: です → だ, でした → だった', vi: 'Phủ định của な và N: じゃない, じゃなかった.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~さむいだ~~, ~~さむいだった~~ → **さむい**, **さむかった**. Tính từ い không bao giờ có だ ngay sau.',
        '~~ひまかった~~ → **ひまだった**.',
        '~~{休|やす}みない~~ khi nói "không phải ngày nghỉ" → **{休|やす}みじゃない**. {休|やす}みがない là "không có ngày nghỉ".',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ Hỏi và đáp thân mật — {行|い}く？ うん, {行|い}く。' },
    {
      t: 'p',
      text: 'Câu hỏi thân mật **bỏ か** và lên giọng ở cuối. Riêng tính từ な và danh từ thì **bỏ luôn だ**: ひま**？**, {学生|がくせい}**？**. Khi đáp thì thường nhắc lại động từ.',
    },
    {
      t: 'table',
      caption: 'Hỏi ↔ đáp',
      head: ['Lịch sự', 'Thân mật', 'Đáp có', 'Đáp không'],
      rows: [
        ['{行|い}きますか。', '{行|い}く**？**', 'うん、{行|い}く。', 'ううん、{行|い}かない。'],
        ['{食|た}べましたか。', '{食|た}べた**？**', 'うん、{食|た}べた。', 'ううん、{食|た}べてない。'],
        ['さむいですか。', 'さむい**？**', 'うん、さむい。', 'ううん、さむくない。'],
        ['ひまですか。', 'ひま**？**', 'うん、ひまだよ。', 'ううん、ひまじゃない。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～？ (lên giọng)',
          vi: '… không? / … chưa?',
          examples: [
            { en: 'あした、{来|く}る？', ro: 'Ashita, kuru?', vi: 'Mai cậu tới không?' },
            { en: 'きのうのえいが、どうだった？', ro: 'Kinō no eiga, dō datta?', vi: 'Phim hôm qua thế nào?' },
          ],
        },
        {
          formula: '～の？',
          vi: '… à? … thế?',
          examples: [
            { en: 'どこ{行|い}くの？', ro: 'Doko iku no?', vi: 'Đi đâu thế?' },
            { en: 'どうして{食|た}べないの？', ro: 'Dōshite tabenai no?', vi: 'Sao không ăn thế?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'ラン、ギター、できる？', ro: 'Ran, gitā, dekiru?', vi: 'Lan, chơi được ghi ta không?' },
        { who: 'ラン', role: 'a', text: 'ううん、できない。マイクは？', ro: 'Uun, dekinai. Maiku wa?', vi: 'Không. Mike thì sao?' },
        { who: 'マイク', role: 'b', text: '{少|すこ}しできるよ。', ro: 'Sukoshi dekiru yo.', vi: 'Biết chút chút.' },
        { who: 'ラン', role: 'a', text: 'いいな。いつはじめたの？', ro: 'Ii na. Itsu hajimeta no?', vi: 'Thích nhỉ. Cậu bắt đầu hồi nào thế?' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Chưa làm thì đáp **まだ{食|た}べてない** (= まだ{食|た}べていません, Bài 14), không đáp {食|た}べなかった.',
        '**の？** ở cuối câu hỏi để hỏi thêm lý do, tỏ ý quan tâm. Trước の, tính từ な và danh từ thêm **な**: ひま**な**の？',
        '**{何|なに}** trước です, の đọc **なん**: なんの？ ; trước động từ đọc なに: なに{食|た}べる？',
      ],
    },
    { t: 'rule', formula: '～か → ～？ (lên giọng) · はい → うん · いいえ → ううん', vi: 'な, N: bỏ だ khi hỏi.' },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ Nhờ, dặn, rủ, xin phép kiểu thân mật' },
    {
      t: 'p',
      text: 'Phần đầu giữ nguyên, chỉ bỏ phần lịch sự ở cuối: ください, です, ませんか.',
    },
    {
      t: 'table',
      caption: 'Bỏ đuôi lịch sự',
      head: ['Ý', 'Lịch sự', 'Thân mật'],
      rows: [
        ['Nhờ', 'ちょっとまって**ください**。', 'ちょっとまって。'],
        ['Dặn đừng', 'わすれないで**ください**。', 'わすれないで。'],
        ['Rủ', 'いっしょに{行|い}き**ませんか**。', 'いっしょに{行|い}か**ない？**'],
        ['Xin phép', 'ここにすわっても**いいですか**。', 'ここ、すわって**(も)いい？**'],
        ['Khuyên', 'はやくねたほうが**いいですよ**。', 'はやくねたほうが**いいよ**。'],
        ['Bắt buộc', 'もうかえらなければ**なりません**。', 'もうかえらなければ**ならない**。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V て',
          vi: 'V đi, V giúp',
          examples: [
            { en: 'ペン、かして。', ro: 'Pen, kashite.', vi: 'Cho tớ mượn bút.' },
            { en: 'ちょっとまって。', ro: 'Chotto matte.', vi: 'Đợi chút.' },
          ],
        },
        {
          formula: 'V ない？',
          vi: 'V không? (rủ)',
          examples: [
            { en: 'コーヒー、{飲|の}まない？', ro: 'Kōhī, nomanai?', vi: 'Uống cà phê không?' },
          ],
        },
        {
          formula: 'V て いい？',
          vi: 'V được không?',
          examples: [
            { en: 'これ、{食|た}べていい？——うん、いいよ。', ro: 'Kore, tabete ii? — Un, ii yo.', vi: 'Cái này ăn được không? — Ừ, được.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**{行|い}かない？** có hai nghĩa: rủ ("đi không?") và hỏi ("không đi à?"). Nghe giọng và hoàn cảnh.',
        'Từ chối bạn: **ごめん、ちょっと……** hoặc nói lý do ～から.',
        '**{食|た}べなきゃ** = {食|た}べなければならない, **{食|た}べちゃだめ** = {食|た}べてはだめ: lối nói tắt rất hay nghe. Ở mức này chỉ cần nhận ra.',
      ],
    },
    { t: 'rule', formula: 'Bỏ ください, です, ませんか → ない？', vi: 'Phần thể て, thể ない giữ nguyên.' },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ Bỏ trợ từ, thêm よ・ね' },
    {
      t: 'p',
      text: 'Khi nói thân, **は, が, を, へ** hay bị bỏ, thay bằng một quãng ngắt nhẹ. **で, から, まで, と** thì **giữ**, vì bỏ đi là mất nghĩa. **に** chỉ nơi đến có thể bỏ.',
    },
    {
      t: 'table',
      caption: 'Bỏ được và không bỏ được',
      head: ['Đầy đủ', 'Nói thân', 'Ghi chú'],
      rows: [
        ['{水|みず}**を**{飲|の}む？', '{水|みず}、{飲|の}む？', 'bỏ を'],
        ['この{本|ほん}**は**おもしろい。', 'この{本|ほん}、おもしろい。', 'bỏ は'],
        ['どこ**へ**{行|い}く？', 'どこ{行|い}く？', 'bỏ へ'],
        ['バス**で**{行|い}く。', 'バス**で**{行|い}く。', '**giữ** で'],
        ['{友|とも}だち**と**{会|あ}う。', '{友|とも}だち**と**{会|あ}う。', '**giữ** と'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～よ',
          vi: 'báo tin người nghe chưa biết',
          examples: [
            { en: 'あの{店|みせ}、おいしいよ。', ro: 'Ano mise, oishii yo.', vi: 'Quán đó ngon đấy.' },
            { en: 'あしたは{休|やす}みだよ。', ro: 'Ashita wa yasumi da yo.', vi: 'Mai được nghỉ đấy.' },
          ],
        },
        {
          formula: '～ね',
          vi: 'tìm sự đồng tình',
          examples: [
            { en: '{今日|きょう}はあついね。', ro: 'Kyō wa atsui ne.', vi: 'Hôm nay nóng nhỉ.' },
            { en: 'あの{人|ひと}、きれいだね。', ro: 'Ano hito, kirei da ne.', vi: 'Người kia đẹp nhỉ.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Thể thường đứng trơ trọi ({行|い}く。おいしい。) nghe hơi cụt. Thêm **よ, ね** thì có hơi ấm.',
        'な, N trước よ, ね giữ **だ**: ひま**だ**よ, {学生|がくせい}**だ**ね. Tính từ い, động từ thì gắn thẳng.',
        'Viết bài thi, viết thư vẫn phải đủ trợ từ.',
      ],
    },
    { t: 'rule', formula: 'は・が・を・へ bỏ được ／ で・と・から・まで giữ', vi: 'な, N + だよ, だね; い, V + よ, ね.' },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ ～から, ～けど với thể thường' },
    {
      t: 'p',
      text: '**から** (vì) đã học ở Bài 9 với です・ます. Nói thân thì đứng sau thể thường: さむい**です**から → さむい**から**. **けど** (nhưng) là bản văn nói của が.',
    },
    {
      t: 'table',
      caption: 'Đứng trước から, けど',
      head: ['Loại từ', 'から', 'けど'],
      rows: [
        ['Động từ', '{雨|あめ}がふる**から**', '{雨|あめ}がふっている**けど**'],
        ['Tính từ い', 'さむい**から**', 'さむい**けど**'],
        ['Tính từ な', 'ひま**だから**', 'ひま**だけど**'],
        ['Danh từ', '{休|やす}み**だから**', '{休|やす}み**だけど**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '… から、…',
          vi: 'vì … nên …',
          examples: [
            { en: 'あしたしけんだから、{今日|きょう}はあそばない。', ro: 'Ashita shiken da kara, kyō wa asobanai.', vi: 'Mai thi nên hôm nay tớ không đi chơi.' },
            { en: 'おなかがすいたから、{何|なに}か{食|た}べない？', ro: 'Onaka ga suita kara, nanika tabenai?', vi: 'Đói rồi, ăn gì đi?' },
          ],
        },
        {
          formula: '… けど、…',
          vi: '… nhưng …',
          examples: [
            { en: '{日本語|にほんご}はむずかしいけど、おもしろい。', ro: 'Nihongo wa muzukashii kedo, omoshiroi.', vi: 'Tiếng Nhật khó nhưng thú vị.' },
            { en: '{行|い}きたいけど、{時間|じかん}がない。', ro: 'Ikitai kedo, jikan ga nai.', vi: 'Muốn đi mà không có thời gian.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'キム', role: 'c', text: 'どうして{来|こ}なかったの？', ro: 'Dōshite konakatta no?', vi: 'Sao hôm qua không tới?' },
        { who: 'たなか', role: 'b', text: 'ごめん、ねつがあったから、うちでねていた。', ro: 'Gomen, netsu ga atta kara, uchi de nete ita.', vi: 'Xin lỗi, bị sốt nên tớ nằm ở nhà.' },
        { who: 'キム', role: 'c', text: 'もうだいじょうぶ？', ro: 'Mō daijōbu?', vi: 'Giờ ổn chưa?' },
        { who: 'たなか', role: 'b', text: 'うん。まだせきが{出|で}るけど、{元気|げんき}だよ。', ro: 'Un. Mada seki ga deru kedo, genki da yo.', vi: 'Ừ. Vẫn còn ho nhưng khoẻ rồi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Câu lịch sự cũng dùng được thể thường trước から, けど: さむい**から**、まどをしめて**ください**. Hoàn toàn đúng, hay gặp.',
        'Trả lời どうして: chỉ cần **～から。**: ねつがあったから。',
        'Bỏ lửng cho mềm: 「すみません、ちょっと{聞|き}きたいんですけど……」 nghe hiểu là được.',
      ],
    },
    { t: 'rule', formula: 'Thể thường + から ／ けど', vi: 'な, N: だから, だけど.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~ひまから~~ → **ひまだから**. Thiếu だ thì から thành "từ".',
        '~~さむいだから~~ → **さむいから**.',
        'Đảo hai vế: lý do đứng **trước** から. ~~{休|やす}んだから、ねつがあった~~ (vì nghỉ nên sốt).',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ Nói kiểu nào với ai?' },
    {
      t: 'p',
      text: 'Chọn sai kiểu không làm người nghe hiểu nhầm nội dung, nhưng làm họ thấy **quá xa** hoặc **thiếu lễ phép**. Mới học thì lấy です・ます làm mặc định.',
    },
    {
      t: 'table',
      caption: 'Chọn theo người nghe (ở mức này)',
      head: ['Người nghe', 'Dùng', 'Ví dụ'],
      rows: [
        ['Thầy cô, khách, cấp trên', 'です・ます', 'もう{食|た}べましたか。'],
        ['Người lạ, mới quen', 'です・ます', 'すみません、{駅|えき}はどこですか。'],
        ['Bạn thân, bạn cùng lớp', 'thể thường', 'もう{食|た}べた？'],
        ['Gia đình mình', 'thể thường', 'お{母|かあ}さん、{水|みず}ある？'],
        ['Nhật ký, ghi chú cho mình', 'thể thường', '{今日|きょう}は{雨|あめ}だった。'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Xin phép đổi sang nói thân',
      lines: [
        { who: 'マイク', role: 'b', text: 'たなかさん、いっしょに{食|た}べませんか。', ro: 'Tanaka-san, isshoni tabemasen ka.', vi: 'Tanaka, mình ăn cùng nhé?' },
        { who: 'たなか', role: 'b', text: 'いいですね。マイクさん、「です・ます」じゃなくてもいいですよ。', ro: 'Ii desu ne. Maiku-san, "desu, masu" ja nakute mo ii desu yo.', vi: 'Hay đấy. Mike này, không cần です・ます đâu.' },
        { who: 'マイク', role: 'b', text: 'え、いいの？じゃ、いっしょに{食|た}べない？', ro: 'E, ii no? Ja, isshoni tabenai?', vi: 'Ơ, được à? Thế ăn cùng không?' },
        { who: 'たなか', role: 'b', text: 'うん、そうしよう。', ro: 'Un, sō shiyō.', vi: 'Ừ, vậy đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Người Nhật thường chuyển sang nói thân khi đã quen, và người **lớn tuổi hơn** hay mở lời trước.',
        'Trong một câu chuyện, đừng nhảy qua nhảy lại giữa hai kiểu với **cùng một người**.',
        'Đàn anh (**せんぱい**) có thể nói thể thường với bạn, còn bạn vẫn đáp です・ます.',
        'Tiếng Việt đổi xưng hô (em, tớ, mình), tiếng Nhật đổi **đuôi câu**.',
      ],
    },
    { t: 'rule', formula: 'Chưa chắc thì dùng です・ます', vi: 'Bạn thân, người nhà, nhật ký → thể thường.' },
    { t: 'h', text: 'Luyện ngữ pháp Bài 20' },
    {
      t: 'quiz',
      id: 'b20-np-chia',
      title: 'Đổi sang thể thường',
      kind: 'fill',
      items: [
        { q: '{行|い}きます → ___', answers: ['行く', 'いく'], why: 'Thể từ điển.' },
        { q: '{行|い}きません → ___', answers: ['行かない', 'いかない'], why: 'Thể ない.' },
        { q: '{行|い}きました → ___', answers: ['行った', 'いった'], why: 'Thể た.' },
        { q: '{行|い}きませんでした → ___', answers: ['行かなかった', 'いかなかった'], why: 'ない → なかった.' },
        { q: '{来|き}ませんでした → ___', answers: ['来なかった', 'こなかった'], why: 'Đọc こなかった.' },
        { q: 'ありません → ___', answers: ['ない', '無い'], why: 'ある → ない.' },
        { q: 'おいしいです → ___', answers: ['おいしい', '美味しい'], why: 'Bỏ です.' },
        { q: 'さむかったです → ___', answers: ['さむかった', '寒かった'], why: 'Bỏ です.' },
        { q: 'ひまです → ___', answers: ['ひまだ', '暇だ'], why: 'な → だ.' },
        { q: '{休|やす}みでした → ___', answers: ['休みだった', 'やすみだった'], why: 'N + だった.' },
        { q: 'きれいじゃありません → ___', answers: ['きれいじゃない', 'きれいではない', '綺麗じゃない'], why: 'きれい là tính từ な.' },
        { q: '{会|あ}いたいです → ___', answers: ['会いたい', 'あいたい'], why: 'たい chia như tính từ い.' },
      ],
    },
    {
      t: 'build',
      id: 'b20-np-ghep',
      title: 'Ghép câu — Bài 20 (nói với bạn)',
      items: [
        { vi: 'Mai đi xem phim không?', chips: ['あした、', 'えいが、', '{見|み}に', '{行|い}かない？', '{行|い}きません'], answer: ['あした、', 'えいが、', '{見|み}に', '{行|い}かない？'], ro: 'Ashita, eiga, mi ni ikanai?' },
        { vi: 'Chưa, tớ chưa ăn.', chips: ['ううん、', 'まだ', '{食|た}べてない。', 'うん、'], answer: ['ううん、', 'まだ', '{食|た}べてない。'], ro: 'Uun, mada tabete nai.' },
        { vi: 'Rẻ mà ngon đấy.', chips: ['{安|やす}い', 'けど、', 'おいしい', 'よ。', 'だけど'], answer: ['{安|やす}い', 'けど、', 'おいしい', 'よ。'], ro: 'Yasui kedo, oishii yo.' },
        { vi: 'Mai thi nên hôm nay không đi chơi.', chips: ['あしたしけん', 'だから、', '{今日|きょう}は', 'あそばない。', 'から、'], answer: ['あしたしけん', 'だから、', '{今日|きょう}は', 'あそばない。'], ro: 'Ashita shiken dakara, kyō wa asobanai.' },
        { vi: 'Cho tớ mượn bút.', chips: ['ペン、', 'かして。', 'かす'], answer: ['ペン、', 'かして。'], ro: 'Pen, kashite.' },
        { vi: 'Hôm qua tớ gặp Kim ở ga.', chips: ['きのう', '{駅|えき}で', 'キムに', '{会|あ}った。', '{会|あ}う'], answer: ['きのう', '{駅|えき}で', 'キムに', '{会|あ}った。'], alt: [['きのう', 'キムに', '{駅|えき}で', '{会|あ}った。']], ro: 'Kinō eki de Kimu ni atta.' },
        { vi: 'Phim thế nào?', chips: ['えいが、', 'どう', 'だった？', 'でした'], answer: ['えいが、', 'どう', 'だった？'], ro: 'Eiga, dō datta?' },
        { vi: 'Ăn cái này được không?', chips: ['これ、', '{食|た}べて', 'いい？', '{食|た}べる'], answer: ['これ、', '{食|た}べて', 'いい？'], ro: 'Kore, tabete ii?' },
        { vi: 'Tớ muốn đi mà không có thời gian.', chips: ['{行|い}きたい', 'けど、', '{時間|じかん}が', 'ない。', 'あらない'], answer: ['{行|い}きたい', 'けど、', '{時間|じかん}が', 'ない。'], ro: 'Ikitai kedo, jikan ga nai.' },
        { vi: 'Đừng quên nhé.', chips: ['わすれないで', 'ね。', 'わすれなくて'], answer: ['わすれないで', 'ね。'], ro: 'Wasurenaide ne.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b20-np-dien',
      title: 'Điền từ thân mật',
      kind: 'fill',
      items: [
        { q: '「もう{見|み}た？」「___、まだ{見|み}てない。」', answers: ['ううん'], why: 'Đáp "chưa".' },
        { q: 'あしたはひま ___ よ。', answers: ['だ'], why: 'Tính từ な + だよ.' },
        { q: '{日本語|にほんご}はむずかしい ___、おもしろい。', answers: ['けど', 'けれど', 'が'], why: 'Hai vế trái nhau.' },
        { q: '{今日|きょう}は{休|やす}み ___ から、うちにいる。', answers: ['だ'], why: 'Danh từ + だから.' },
        { q: 'お{金|かね}が ___ から、{買|か}わない。（ありません）', answers: ['ない', '無い'], why: 'ある → ない.' },
        { q: 'ちょっと ___。（まってください）', answers: ['まって', '待って'], why: 'Bỏ ください.' },
        { q: 'いっしょにピザを ___？（{食|た}べませんか）', answers: ['食べない', 'たべない'], why: 'Rủ: ～ない？' },
        { q: '「さむい？」「___、さむい。まどしめて。」', answers: ['うん'], why: 'Đáp "ừ".' },
        { q: 'きのうはだれも ___。（{来|き}ませんでした）', answers: ['来なかった', 'こなかった'], why: '{来|こ}ない → {来|こ}なかった.' },
        { q: 'しけんはかんたん ___。（でした）', answers: ['だった'], why: 'Tính từ な + だった.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: 'Hỏi bạn thân "Mai rảnh không?":', options: ['あした、ひまだ？', 'あした、ひま？', 'あした、ひまです？', 'あした、ひまい？'], correct: 1, why: 'Câu hỏi bỏ だ.' },
        { q: 'Thể thường của **{高|たか}くなかったです**:', options: ['{高|たか}いじゃなかった', '{高|たか}くないだった', '{高|たか}くなかっただ', '{高|たか}くなかった'], correct: 3, why: 'Tính từ い chỉ bỏ です.' },
        { q: 'Nói với cô giáo, câu nào phù hợp?', options: ['{先生|せんせい}、もうかえってもいいですか。', '{先生|せんせい}、もううちへかえっていい？', '{先生|せんせい}、もううちへかえるね。', '{先生|せんせい}、もううちへかえらない？'], correct: 0, why: 'Thầy cô → です・ます.' },
        { q: '"Vì trời mưa nên tớ không đi":', options: ['{雨|あめ}から、{行|い}かない。', '{雨|あめ}いから、{行|い}かない。', '{雨|あめ}だから、{行|い}かない。', '{行|い}かないから、{雨|あめ}だ。'], correct: 2, why: 'Danh từ + だから; lý do đứng trước.' },
        { q: 'Câu nào **SAI**?', options: ['あの{店|みせ}、{高|たか}いだよ。', 'あの{店|みせ}、{高|たか}いよ。', 'あの{店|みせ}、しずかだよ。', 'あの{店|みせ}、いいよ。'], correct: 0, why: 'Tính từ い không có だ.' },
        { q: '「どこ{行|い}く？」 trợ từ nào bị bỏ?', options: ['で', 'へ', 'と', 'から'], correct: 1, why: 'どこ**へ**{行|い}く？' },
        { q: 'Từ chối bạn thân:', options: ['ううん、あしたは{行|い}くよ。', 'うん、あしたもいいよ。', 'ごめん、あしたはちょっと……。', 'はい、{行|い}きませんですよ。'], correct: 2, why: 'ごめん + ちょっと…….' },
        { q: 'Trợ từ nào **không** bỏ được? 「バス___ {行|い}く。」', options: ['を', 'は', 'が', 'で'], correct: 3, why: 'Bỏ で thì mất nghĩa "bằng xe buýt".' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b20-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 長男・長女・男女・人間・半分・今後・外車・水中',
  goal: 'Đọc 8 từ ghép, đọc trôi thể thường viết bằng chữ Hán, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép làm từ chữ N5 đã học.',
        '**{人間|にんげん}** đọc **にんげん**: {人|ひと} ニン, {間|あいだ} ゲン (lạ, học thuộc).',
        '**{外車|がいしゃ}** đọc **がいしゃ** (xe nhập ngoại), nghe giống {会社|かいしゃ} (かいしゃ, công ty).',
        'Bảng thể thường bốn dạng viết bằng chữ Hán: chú ý **{来|こ}なかった** (こなかった).',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['長男', 'TRƯỞNG NAM', '{長男|ちょうなん}', 'con trai cả', '{長|なが}い · {男|おとこ}の{人|ひと}'],
        ['長女', 'TRƯỞNG NỮ', '{長女|ちょうじょ}', 'con gái cả', '{長|なが}い · {女|おんな}の{人|ひと}'],
        ['男女', 'NAM NỮ', '{男女|だんじょ}', 'nam nữ', '{男|おとこ} · {女|おんな}'],
        ['人間', 'NHÂN GIAN', '{人間|にんげん}', 'con người', '{三人|さんにん} · {時間|じかん}'],
        ['半分', 'BÁN PHẦN', '{半分|はんぶん}', 'một nửa', '{半|はん} · {分|わ}かります'],
        ['今後', 'KIM HẬU', '{今後|こんご}', 'từ nay về sau', '{今月|こんげつ} · {午後|ごご}'],
        ['外車', 'NGOẠI XA', '{外車|がいしゃ}', 'xe hơi nước ngoài', '{外国|がいこく} · {電車|でんしゃ}'],
        ['水中', 'THUỶ TRUNG', '{水中|すいちゅう}', 'dưới nước', '{水|みず} · {中|なか}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        'Cả tám từ đều **on + on**. 長 đọc チョウ khi mang nghĩa "đứng đầu, lớn nhất".',
        '{男|おとこ} có hai âm on: **ナン** ({長男|ちょうなん}) và **ダン** ({男女|だんじょ}). {女|おんな} đọc **ジョ** ở cả hai từ.',
        '**{人間|にんげん}** Hán Việt là "nhân gian" nhưng tiếng Nhật nghĩa là **con người**, không phải "cõi đời".',
        '**{半分|はんぶん}**{食|た}べる？ = ăn một nửa không? Câu rủ chia đồ ăn rất hay dùng.',
      ],
    },
    {
      t: 'table',
      caption: 'Thể thường bốn dạng',
      head: ['ます', 'Hiện tại', 'Phủ định', 'Quá khứ', 'Quá khứ phủ định'],
      rows: [
        ['{行|い}きます', '{行|い}く', '{行|い}かない', '{行|い}った', '{行|い}かなかった'],
        ['{来|き}ます', '{来|く}る', '{来|こ}ない', '{来|き}た', '{来|こ}なかった'],
        ['{飲|の}みます', '{飲|の}む', '{飲|の}まない', '{飲|の}んだ', '{飲|の}まなかった'],
        ['{買|か}います', '{買|か}う', '{買|か}わない', '{買|か}った', '{買|か}わなかった'],
        ['{会|あ}います', '{会|あ}う', '{会|あ}わない', '{会|あ}った', '{会|あ}わなかった'],
        ['{聞|き}きます', '{聞|き}く', '{聞|き}かない', '{聞|き}いた', '{聞|き}かなかった'],
        ['{話|はな}します', '{話|はな}す', '{話|はな}さない', '{話|はな}した', '{話|はな}さなかった'],
        ['{見|み}ます', '{見|み}る', '{見|み}ない', '{見|み}た', '{見|み}なかった'],
        ['{出|で}ます', '{出|で}る', '{出|で}ない', '{出|で}た', '{出|で}なかった'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['知', 'TRI', 'しりあい → {知|し}り{合|あ}い · しります → {知|し}ります', 'chữ N4, nhận mặt là đủ'],
        ['待', 'ĐÃI', 'まちます → {待|ま}ちます', 'chữ N4, nhận mặt là đủ'],
        ['悪', 'ÁC', 'わるい → {悪|わる}い', 'chữ N4, nhận mặt là đủ'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**外車** (がいしゃ) ↔ **会社** (かいしゃ): が hay か.',
        '**人間** (にんげん) ↔ **時間** (じかん): {間|あいだ} đọc ゲン hay カン.',
        '**半分** (はんぶん, một nửa) ↔ **十分** (じゅっぷん, mười phút).',
        '**今後** (こんご, từ nay về sau) ↔ **午後** (ごご, buổi chiều).',
      ],
    },
    {
      t: 'readkanji',
      id: 'b20-kj-doc',
      title: 'Đọc to — thể thường và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 来なかった (こなかった), 人間 (にんげん), 今後 (こんご).',
      items: [
        { text: 'わたしは{長女|ちょうじょ}です。', ro: 'Watashi wa chōjo desu.', vi: 'Tôi là con gái cả.' },
        { text: 'あには{長男|ちょうなん}です。', ro: 'Ani wa chōnan desu.', vi: 'Anh tôi là con trai cả.' },
        { text: '{男女|だんじょ}{五人|ごにん}でりょこうした。', ro: 'Danjo gonin de ryokō shita.', vi: 'Năm người cả nam lẫn nữ đi du lịch.' },
        { text: '{人間|にんげん}は{水中|すいちゅう}にすむことができない。', ro: 'Ningen wa suichū ni sumu koto ga dekinai.', vi: 'Con người không thể sống dưới nước.' },
        { text: 'ケーキ、{半分|はんぶん}{食|た}べる？', ro: 'Kēki, hanbun taberu?', vi: 'Ăn nửa cái bánh không?' },
        { text: '{今後|こんご}もよろしくおねがいします。', ro: 'Kongo mo yoroshiku onegaishimasu.', vi: 'Từ nay về sau cũng mong được giúp đỡ.' },
        { text: '{父|ちち}は{外車|がいしゃ}を{買|か}った。', ro: 'Chichi wa gaisha o katta.', vi: 'Bố tôi mua xe nhập.' },
        { text: 'きのうキムは{来|こ}なかった。', ro: 'Kinō Kimu wa konakatta.', vi: 'Hôm qua Kim không tới.' },
        { text: '{新聞|しんぶん}を{読|よ}まなかった。', ro: 'Shinbun o yomanakatta.', vi: 'Tôi không đọc báo.' },
        { text: 'どこで{会|あ}う？', ro: 'Doko de au?', vi: 'Gặp ở đâu?' },
        { text: '{何|なに}を{買|か}った？', ro: 'Nani o katta?', vi: 'Mua gì thế?' },
        { text: '{今日|きょう}は{学校|がっこう}へ{行|い}かない。', ro: 'Kyō wa gakkō e ikanai.', vi: 'Hôm nay tớ không tới trường.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**人間**', options: ['にんかん', 'にんげん', 'じんかん', 'ひとま'], correct: 1, why: '人 ニン + 間 ゲン.' },
        { q: '**長男**', options: ['ちょうだん', 'ながおとこ', 'ちょうなん', 'ちゅうなん'], correct: 2, why: '長 チョウ + 男 ナン.' },
        { q: '**男女**', options: ['だんじょ', 'なんじょ', 'おとこおんな', 'だんにょう'], correct: 0, why: '男 ダン + 女 ジョ.' },
        { q: '**今後**', options: ['いまあと', 'ごご', 'こんげつ', 'こんご'], correct: 3, why: '今 コン + 後 ゴ. ごご là 午後.' },
        { q: 'だれも **来なかった**。', options: ['きなかった', 'こなかった', 'くなかった', 'いなかった'], correct: 1, why: '来ない → 来なかった đọc こなかった.' },
        { q: '**外車**', options: ['がいしゃ', 'かいしゃ', 'そとぐるま', 'がいこく'], correct: 0, why: 'かいしゃ là 会社.' },
        { q: 'Một nửa là:', options: ['十分', '半年', '五分', '半分'], correct: 3, why: '半分 = はんぶん.' },
        { q: '「しゅくだい、もう **かいた**？」', options: ['買いた', '聞いた', '書いた', '読いた'], correct: 2, why: '書きます → 書いた. 聞いた là きいた.' },
      ],
    },
    {
      t: 'write',
      id: 'b20-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 男・女・間・長・後・外. Chú ý 男 trên 田 dưới 力; 間 viết khung 門 trước rồi tới 日; 後 có bộ 彳 bên trái, phần dưới bên phải là 夂.',
      chars: ['男', '女', '間', '長', '後', '外'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b20-nghe',
  kind: 'listening',
  title: 'Nghe: bạn bè nói chuyện — đi hay không, ai với ai?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: うん hay ううん, đuôi ない rủ hay phủ định, hai người nói là bạn bè hay người lạ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        '**うん** (ngắn, giọng xuống) ↔ **ううん** (kéo dài). Nghe không chắc thì nghe tiếp câu sau: động từ khẳng định hay phủ định.',
        '**{行|い}かない？** (lên giọng = rủ) ↔ **{行|い}かない。** (xuống giọng = không đi).',
        'Trợ từ hay rụng: nghe danh từ và động từ là đủ hiểu.',
      ],
    },
    {
      t: 'listen',
      id: 'b20-nghe-1',
      title: 'Bài nghe 1 — Ăn gì bây giờ? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Hai người **sẽ ăn gì**?".',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'おなかすいたね。{何|なに}か{食|た}べない？', ro: 'Onaka suita ne. Nanika tabenai?', vi: 'Đói nhỉ. Ăn gì đi?' },
        { who: 'マイク', voice: 'ja-nam', text: 'うん。ピザは？', ro: 'Un. Piza wa?', vi: 'Ừ. Pizza nhé?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ピザ、さっき{食|た}べた。', ro: 'Piza, sakki tabeta.', vi: 'Pizza tớ vừa ăn lúc nãy.' },
        { who: 'マイク', voice: 'ja-nam', text: 'え、もう{食|た}べたの？', ro: 'E, mō tabeta no?', vi: 'Ơ, ăn rồi cơ à?' },
        { who: 'たなか', voice: 'ja-nam', text: 'うん、でも{少|すこ}しだけ。カレーはどう？', ro: 'Un, demo sukoshi dake. Karē wa dō?', vi: 'Ừ, nhưng có tí thôi. Cà ri thì sao?' },
        { who: 'マイク', voice: 'ja-nam', text: 'カレーはからいから……。うどんは？', ro: 'Karē wa karai kara…… Udon wa?', vi: 'Cà ri cay nên... Udon nhé?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいね。{駅|えき}の{前|まえ}の{店|みせ}、{安|やす}くておいしいよ。', ro: 'Ii ne. Eki no mae no mise, yasukute oishii yo.', vi: 'Được đấy. Quán trước ga vừa rẻ vừa ngon.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、そこにしよう。', ro: 'Ja, soko ni shiyō.', vi: 'Vậy chọn chỗ đó.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Hai người sẽ ăn gì?', options: ['Pizza', 'Udon', 'Cà ri', 'Ramen'], correct: 1, why: 'Pizza Tanaka vừa ăn, cà ri cay; いいね sau うどんは？.' },
        { q: 'Vì sao không ăn cà ri?', options: ['Vì đắt', 'Vì vừa ăn xong', 'Vì cay', 'Vì quán xa'], correct: 2, why: 'カレーはからいから…….' },
        { q: 'Quán ở đâu?', options: ['Trong ga', 'Trong trường', 'Gần nhà Mike', 'Trước ga'], correct: 3, why: '{駅|えき}の{前|まえ}の{店|みせ}.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-nghe-2',
      title: 'Bài nghe 2 — Điện thoại tối thứ Năm (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Khi nào hai người **gặp nhau**?".',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'もしもし、キム？あした、{買|か}いもの、{行|い}かない？', ro: 'Moshimoshi, Kimu? Ashita, kaimono, ikanai?', vi: 'A lô, Kim à? Mai đi mua sắm không?' },
        { who: 'キム', voice: 'ja-nu', text: 'あした？ごめん、せんぱいとやくそくがある。', ro: 'Ashita? Gomen, senpai to yakusoku ga aru.', vi: 'Mai á? Xin lỗi, tớ có hẹn với đàn chị rồi.' },
        { who: 'ラン', voice: 'ja-nu', text: 'そっか。どようびは？', ro: 'Sokka. Doyōbi wa?', vi: 'Vậy à. Thứ Bảy thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'どようびは{一日中|いちにちじゅう}アルバイト。あ、にちようびはひまだよ。', ro: 'Doyōbi wa ichinichijū arubaito. A, nichiyōbi wa hima da yo.', vi: 'Thứ Bảy làm thêm cả ngày. À, Chủ nhật tớ rảnh.' },
        { who: 'ラン', voice: 'ja-nu', text: 'じゃ、にちようびの{11時|じゅういちじ}に{駅|えき}で。', ro: 'Ja, nichiyōbi no jūichiji ni eki de.', vi: 'Vậy 11 giờ Chủ nhật ở ga nhé.' },
        { who: 'キム', voice: 'ja-nu', text: 'うん。ひるごはんもいっしょに{食|た}べない？', ro: 'Un. Hirugohan mo isshoni tabenai?', vi: 'Ừ. Ăn trưa cùng luôn không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいよ。じゃ、またね。', ro: 'Ii yo. Ja, mata ne.', vi: 'Được. Gặp sau nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Hai người gặp nhau hôm nào?', options: ['Ngày mai', 'Thứ Bảy', 'Thứ Sáu tuần sau', 'Chủ nhật'], correct: 3, why: 'にちようびの{11時|じゅういちじ}に{駅|えき}で.' },
        { q: 'Thứ Bảy Kim làm gì?', options: ['Gặp đàn chị ở trường', 'Làm thêm cả ngày', 'Đi mua sắm với Lan', 'Nghỉ ngơi ở nhà'], correct: 1, why: 'どようびは{一日中|いちにちじゅう}アルバイト. Gặp đàn chị là ngày mai.' },
        { q: 'Ngoài mua sắm, hai người còn làm gì?', options: ['Xem phim', 'Ăn tối', 'Ăn trưa', 'Uống cà phê'], correct: 2, why: 'ひるごはんもいっしょに{食|た}べない？——いいよ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-nghe-3',
      title: 'Bài nghe 3 — Hai cuộc nói chuyện (課題理解)',
      note: 'Dạng 課題理解. Tanaka nói chuyện hai lần. Câu hỏi chính: "Lần nào nói với **bạn**, lần nào nói với **người trên**?".',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'しごと、もうおわった？', ro: 'Shigoto, mō owatta?', vi: 'Xong việc chưa?' },
        { who: 'マイク', voice: 'ja-nam', text: 'ううん、まだ。たなかはさきにかえっていいよ。', ro: 'Uun, mada. Tanaka wa sakini kaette ii yo.', vi: 'Chưa. Cậu cứ về trước đi.' },
        { who: 'たなか', voice: 'ja-nam', text: '{分|わ}かった。がんばってね。', ro: 'Wakatta. Ganbatte ne.', vi: 'Hiểu rồi. Cố lên nhé.' },
        { who: 'すずき', voice: 'ja-nam', text: 'たなかくん、もうかえる？', ro: 'Tanaka-kun, mō kaeru?', vi: 'Tanaka này, về à?' },
        { who: 'たなか', voice: 'ja-nam', text: 'はい。しごとはぜんぶおわりました。', ro: 'Hai. Shigoto wa zenbu owarimashita.', vi: 'Vâng. Việc em xong hết rồi ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'そう。おつかれさま。あした{9時|くじ}に{来|き}てね。', ro: 'Sō. Otsukaresama. Ashita kuji ni kite ne.', vi: 'Thế à. Vất vả rồi. Mai 9 giờ tới nhé.' },
        { who: 'たなか', voice: 'ja-nam', text: 'はい、{分|わ}かりました。しつれいします。', ro: 'Hai, wakarimashita. Shitsureishimasu.', vi: 'Vâng, em hiểu rồi ạ. Em xin phép về trước.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Vì sao Tanaka đáp ông Suzuki bằng です・ます?', options: ['Hai người là bạn thân', 'Ông Suzuki là khách lạ', 'Tanaka đang giận', 'Ông Suzuki là người trên'], correct: 3, why: 'Người trên nói thể thường với mình, mình vẫn đáp です・ます.' },
        { q: 'Ai chưa xong việc?', options: ['Tanaka', 'Ông Suzuki', 'Mike', 'Cả ba người'], correct: 2, why: 'マイク: ううん、まだ.' },
        { q: 'Mai Tanaka phải tới lúc mấy giờ?', options: ['9 giờ', '8 giờ', '10 giờ', '11 giờ'], correct: 0, why: 'あした{9時|くじ}に{来|き}てね.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu. Để ý người nghe là ai.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'ペン、かして。', ro: 'Pen, kashite.', vi: '(Quên bút, nói với bạn thân) Cho tớ mượn bút.' },
        { who: 'マイク', voice: 'ja-nam', text: '{先生|せんせい}、ペンをかしてください。', ro: 'Sensei, pen o kashite kudasai.', vi: '(Quên bút, nói với cô giáo) Thưa cô, cô cho em mượn bút ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'ひさしぶり！{元気|げんき}だった？', ro: 'Hisashiburi! Genki datta?', vi: '(Gặp lại bạn cũ) Lâu quá! Khoẻ không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ごめん、おくれた。', ro: 'Gomen, okureta.', vi: '(Tới trễ, nói với bạn) Xin lỗi, tớ tới trễ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Mượn bút của cô giáo, bạn nói:', options: ['{先生|せんせい}、ペンかしてね。', 'ペンをかしてください。', '{先生|せんせい}、ペンかさない？'], correct: 1, why: 'Với cô giáo → ください.' },
        { q: 'Tới trễ, nói với bạn thân:', options: ['ひさしぶり！', 'やった、おくれた。', 'ごめん、おくれた。'], correct: 2, why: 'ごめん = xin lỗi.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'もうしゅくだいやった？', ro: 'Mō shukudai yatta?', vi: 'Làm bài tập chưa?' },
        { who: 'ラン', voice: 'ja-nu', text: 'ううん、これから。', ro: 'Uun, korekara.', vi: 'Chưa, giờ mới làm.' },
        { who: 'マイク', voice: 'ja-nam', text: 'コーヒー、{飲|の}む？', ro: 'Kōhī, nomu?', vi: 'Uống cà phê không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'うん、{飲|の}む。ありがとう。', ro: 'Un, nomu. Arigatō.', vi: 'Ừ, uống. Cảm ơn.' },
        { who: 'ラン', voice: 'ja-nu', text: 'しけん、どうだった？', ro: 'Shiken, dō datta?', vi: 'Thi sao rồi?' },
        { who: 'キム', voice: 'ja-nu', text: 'まあまあ。', ro: 'Māmā.', vi: 'Tàm tạm.' },
        { who: 'たなか', voice: 'ja-nam', text: 'これ、だれの？', ro: 'Kore, dare no?', vi: 'Cái này của ai?' },
        { who: 'マイク', voice: 'ja-nam', text: 'あ、ぼくの。', ro: 'A, boku no.', vi: 'A, của tớ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「いっしょに{行|い}かない？」', options: ['うん、{行|い}かない。', 'うん、{行|い}く。', 'はい、{行|い}った。'], correct: 1, why: 'Nhận lời rủ → うん + khẳng định.' },
        { q: '「ばんごはん、もう{食|た}べた？」', options: ['ううん、まだ{食|た}べてない。', 'ううん、もう{食|た}べたよ。', 'うん、まだ{食|た}べない。'], correct: 0, why: 'Chưa → まだ～てない.' },
        { q: '「これ、{食|た}べていい？」', options: ['うん、{食|た}べたよ。', 'ううん、おいしいよ。', 'うん、いいよ。'], correct: 2, why: 'Cho phép → いいよ.' },
        { q: '「どうして{来|こ}なかったの？」', options: ['ねつがあるけど。', 'ねつだったの？', 'ねつがあったから。'], correct: 2, why: 'Đáp lý do → ～から.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b20-noi',
  kind: 'speaking',
  title: 'Nói: nói chuyện với bạn, rồi nói lại cho lịch sự',
  goal: 'Đọc trôi 12 câu thân mật, đổi được mỗi câu sang です・ます, rồi tự rủ bạn đi chơi và từ chối khéo.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: **ngữ điệu**. Câu hỏi thân mật không có か, nên thiếu lên giọng là người nghe tưởng câu kể.',
        'Mẫu hội thoại: hai người bạn, sau đó là giám khảo ↔ thí sinh cùng nội dung.',
        'Ghi âm trả lời 5 câu hỏi. **Phòng thi luôn dùng です・ます**.',
      ],
    },
    {
      t: 'phatam',
      id: 'b20-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 20',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Câu có ？ thì lên giọng ở âm cuối.',
      items: [
        { text: 'うん、いいよ。', ipa: 'un, ii yo', vi: 'Ừ, được.' },
        { text: 'ごめん、おくれた。', ipa: 'gomen, okureta', vi: 'Xin lỗi, tớ tới trễ.' },
        { text: '{今|いま}、ひま？', ipa: 'ima, hima', vi: 'Giờ rảnh không?' },
        { text: 'もう{食|た}べた？', ipa: 'mō tabeta', vi: 'Ăn chưa?' },
        { text: 'ううん、まだ。', ipa: 'uun, mada', vi: 'Chưa, vẫn chưa.' },
        { text: 'ちょっとまって。', ipa: 'chotto matte', vi: 'Đợi chút.' },
        { text: 'おなかがすいた。', ipa: 'onaka ga suita', vi: 'Đói rồi.' },
        { text: 'いっしょに{行|い}かない？', ipa: 'isshoni ikanai', vi: 'Đi cùng không?' },
        { text: 'あの{店|みせ}、{安|やす}いけどおいしいよ。', ipa: 'ano mise, yasui kedo oishii yo', vi: 'Quán đó rẻ mà ngon đấy.' },
        { text: 'あしたしけんだから、もうねる。', ipa: 'ashita shiken da kara, mō neru', vi: 'Mai thi nên tớ ngủ đây.' },
        { text: 'きのうはどこへも{行|い}かなかった。', ipa: 'kinō wa doko e mo ikanakatta', vi: 'Hôm qua tớ không đi đâu cả.' },
        { text: 'えいが、どうだった？おもしろかった？', ipa: 'eiga, dō datta Omoshirokatta', vi: 'Phim thế nào? Hay không?' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**うん** ngắn, giọng đi xuống. **ううん** kéo dài, giọng xuống giữa chừng rồi lên. Đọc うん lên giọng thành "Hả?".',
        '**{食|た}べた？**: giọng lên ở **た**, đừng kéo dài thành "tabetaa".',
        '**ひま？** lên ở ま, không thêm "a" phía sau.',
        '**{行|い}かなかった**: i-ka-na-kat-ta, đủ sáu nhịp.',
        '**けど**: do ngắn, đừng đọc thành "đô".',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu 1: hai người bạn',
      lines: [
        { who: 'たなか', role: 'b', text: 'ラン、しゅうまつ、{何|なに}する？', ro: 'Ran, shūmatsu, nani suru?', vi: 'Lan, cuối tuần làm gì?' },
        { who: 'ラン', role: 'a', text: 'まだきめてない。たなかは？', ro: 'Mada kimete nai. Tanaka wa?', vi: 'Tớ chưa quyết. Còn cậu?' },
        { who: 'たなか', role: 'b', text: 'うみへ{行|い}く。いっしょに{来|こ}ない？', ro: 'Umi e iku. Isshoni konai?', vi: 'Tớ đi biển. Đi cùng không?' },
        { who: 'ラン', role: 'a', text: '{行|い}きたいけど、アルバイトがある。ごめんね。', ro: 'Ikitai kedo, arubaito ga aru. Gomen ne.', vi: 'Muốn đi mà tớ có ca làm thêm. Xin lỗi nhé.' },
        { who: 'たなか', role: 'b', text: 'いいよ。またこんど。', ro: 'Ii yo. Mata kondo.', vi: 'Không sao. Để lần sau.' },
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu 2: giám khảo ↔ thí sinh, cùng nội dung',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'しゅうまつは{何|なに}をしますか。', ro: 'Shūmatsu wa nani o shimasu ka.', vi: 'Cuối tuần bạn làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'まだきめていません。', ro: 'Mada kimete imasen.', vi: 'Em chưa quyết định ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{友|とも}だちとよくでかけますか。', ro: 'Tomodachi to yoku dekakemasu ka.', vi: 'Bạn có hay đi chơi với bạn bè không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、よくでかけます。でも、{今週|こんしゅう}はアルバイトがあります。', ro: 'Hai, yoku dekakemasu. Demo, konshū wa arubaito ga arimasu.', vi: 'Dạ có, hay đi lắm ạ. Nhưng tuần này em có ca làm thêm.' },
        { who: 'Giám khảo', role: 'examiner', text: 'そうですか。たいへんですね。', ro: 'Sō desu ka. Taihen desu ne.', vi: 'Vậy à. Vất vả nhỉ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Trong phòng thi, với giáo viên, khi gọi điện cho cửa hàng: **です・ます** từ đầu tới cuối.',
        'Từ chối bạn theo ba bước: **ごめん** → lý do (～から, ～けど) → **またこんど** (để lần sau).',
        'Muốn đổi sang nói thân với bạn mới: **「です・ます」じゃなくてもいいですか。**',
        'Đừng nhảy qua nhảy lại hai kiểu với cùng một người.',
      ],
    },
    {
      t: 'speak',
      id: 'b20-noi-ghi-am',
      part: '1',
      questions: [
        'しゅうまつは なにを しますか。',
        'きのうは なにを しましたか。',
        'ともだちと どこへ よく いきますか。',
        'ともだちを えいがに さそいます。なにを いいますか。',
        'さいきん、うれしかった ことは なん ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b20-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 20 — dịch, đổi kiểu nói, ghép câu, đọc hiểu',
  goal: 'Viết được câu nói với bạn ở cả bốn dạng, đổi qua lại với です・ます, đọc hiểu tin nhắn và một trang nhật ký.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu, đều là lời **nói với bạn thân** (gõ chữ Hán hay kana đều được, câu hỏi có hay không có ？ cũng được).',
        '**Trắc nghiệm** 12 câu: bốn dạng thể thường, だ hay không だ, chọn kiểu nói.',
        '**Ghép câu** 6 câu và **đọc hiểu** tin nhắn cùng nhật ký của Mike.',
      ],
    },
    {
      t: 'quiz',
      id: 'b20-bt-dich',
      title: 'Dịch sang tiếng Nhật (nói với bạn thân)',
      kind: 'translate',
      grammar: 'thể thường · ～？ · ～て · ～ない？ · ～から · ～けど',
      items: [
        { q: 'Ăn cơm tối chưa?', answers: ans('ばんごはん、もう{食|た}べた？', 'もうばんごはん{食|た}べた？', 'ばんごはんもう{食|た}べた？', 'もうばんごはんを{食|た}べた？', 'ばんごはんはもう{食|た}べた？', 'ばんごはん{食|た}べた？'), hint: 'ばんごはん, もう, 食べます', why: 'Hỏi thân: thể た + lên giọng.' },
        { q: 'Chưa, tớ chưa ăn.', answers: ans('ううん、まだ{食|た}べてない。', 'ううん、まだ{食|た}べていない。'), hint: 'ううん, まだ', why: 'Chưa → まだ～ていない (nói nhanh: てない).' },
        { q: 'Mai rảnh không?', answers: ans('あした、ひま？', 'あしたひま？', 'あしたはひま？'), hint: 'あした, ひま', why: 'Câu hỏi bỏ だ.' },
        { q: 'Đi xem phim cùng không?', answers: ans('いっしょにえいがを{見|み}に{行|い}かない？', 'いっしょにえいが、{見|み}に{行|い}かない？', 'いっしょにえいが{見|み}に{行|い}かない？', 'えいがを{見|み}に{行|い}かない？', 'いっしょにえいがに{行|い}かない？'), hint: 'いっしょに, えいが, 見ます', why: 'Rủ → ～ない？' },
        { q: 'Xin lỗi, mai tớ có ca làm thêm.', answers: ans('ごめん、あしたはアルバイトがある。', 'ごめん、あしたアルバイトがある。', 'ごめん、あした、アルバイトがある。', 'ごめん、あしたはアルバイトだ。'), hint: 'ごめん, アルバイト, あります', why: 'あります → ある.' },
        { q: 'Đợi chút nhé.', answers: ans('ちょっとまって。', 'ちょっとまってね。'), hint: 'ちょっと, まちます' },
        { q: 'Quán đó đắt nhưng ngon.', answers: ans('あの{店|みせ}は{高|たか}いけど、おいしい。', 'あの{店|みせ}、{高|たか}いけど、おいしい。', 'あの{店|みせ}は{高|たか}いけど、おいしいよ。', 'あの{店|みせ}、{高|たか}いけどおいしいよ。', 'その{店|みせ}は{高|たか}いけど、おいしい。'), hint: '店, 高い, おいしい', why: 'Tính từ い + けど, không có だ.' },
        { q: 'Hôm qua tớ không đi học.', answers: ans('きのう{学校|がっこう}へ{行|い}かなかった。', 'きのうは{学校|がっこう}へ{行|い}かなかった。', 'きのう{学校|がっこう}{行|い}かなかった。', 'きのうは{学校|がっこう}{行|い}かなかった。'), hint: '学校, 行きます', why: '{行|い}かない → {行|い}かなかった.' },
        { q: 'Vì mệt nên tớ đi ngủ đây.', answers: ans('つかれたから、もうねる。', 'つかれたから、ねる。', 'つかれているから、ねる。', 'つかれているから、もうねる。'), hint: 'つかれます, ねます', why: 'Thể thường + から.' },
        { q: 'Hôm qua là ngày nghỉ.', answers: ans('きのうは{休|やす}みだった。'), hint: 'きのう, 休み', why: 'Danh từ + だった.' },
        { q: 'Tớ không có tiền.', answers: ans('お{金|かね}がない。', 'お{金|かね}ない。', 'わたしはお{金|かね}がない。'), hint: 'お金, あります', why: 'Phủ định của ある là ない.' },
        { q: 'Đừng quên nhé!', answers: ans('わすれないでね。', 'わすれないで。', 'わすれないでよ。'), hint: 'わすれます', why: 'ないでください → ないで.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'Thể thường của **{飲|の}みませんでした**:', options: ['{飲|の}まないだった', '{飲|の}みなかった', '{飲|の}んだない', '{飲|の}まなかった'], correct: 3, why: 'ない → なかった.' },
        { q: 'Thể thường của **しずかでした**:', options: ['しずかだった', 'しずかった', 'しずかかった', 'しずかいだった'], correct: 0, why: 'な + だった.' },
        { q: '「あのえいが、おもしろい？」「うん、おもしろい ___。」', options: ['だよ', 'か', 'よ', 'だ'], correct: 2, why: 'Tính từ い không có だ.' },
        { q: '{今日|きょう}はにちようび ___、{学校|がっこう}は{休|やす}みだ。', options: ['から', 'だから', 'いから', 'なから'], correct: 1, why: 'Danh từ + だから.' },
        { q: 'Đáp 「ひま？」 khi bạn đang bận:', options: ['うん、いそがしい。', 'ううん、ひまだ。', 'うん、ひまじゃない。', 'ううん、いそがしい。'], correct: 3, why: 'Không rảnh → ううん.' },
        { q: 'Nói với khách ở quầy, câu nào đúng kiểu?', options: ['こっち{来|き}て。{名前|なまえ}は？', 'ここ、すわって。', 'こちらへどうぞ。お{名前|なまえ}は？', '{何|なに}{買|か}う？'], correct: 2, why: 'Khách → lời lịch sự.' },
        { q: 'Nhật ký: {今日|きょう}は{友|とも}だちとうみへ ___。', options: ['{行|い}って', '{行|い}くの？', '{行|い}きない', '{行|い}った'], correct: 3, why: 'Nhật ký dùng thể thường, việc đã qua → た.' },
        { q: '「これ、いくら ___？」「{千円|せんえん}だったよ。」', options: ['だった', 'だ', 'ですだ', 'かった'], correct: 0, why: 'Hỏi giá đã mua → いくらだった？' },
        { q: 'ごめん、パーティーはむりだ。その{日|ひ}はしけんが ___ から。', options: ['あったけど', 'ない', 'ある', 'いる'], correct: 2, why: 'Có kỳ thi → ある.' },
        { q: 'かのじょは{学生|がくせい} ___ よ。{会社員|かいしゃいん}だよ。', options: ['くない', 'じゃない', 'ない', 'ではないだ'], correct: 1, why: 'Danh từ → じゃない.' },
        { q: '「{水|みず}、{飲|の}む？」「うん、___。」', options: ['{飲|の}んで', '{飲|の}む', '{飲|の}まない', '{飲|の}んだ'], correct: 1, why: 'うん + khẳng định.' },
        { q: 'Câu nào tương ứng với 「まどをしめてもいいですか」?', options: ['まど、しめていい？', 'まど、しめない？', 'まど、しめて。', 'まど、しめた？'], correct: 0, why: 'てもいいですか → て(も)いい？' },
      ],
    },
    {
      t: 'build',
      id: 'b20-bt-ghep',
      title: 'Ghép câu — nói với bạn',
      items: [
        { vi: 'Đói rồi, ăn gì đi?', chips: ['おなかがすいた', 'から、', '{何|なに}か', '{食|た}べない？', 'だから、'], answer: ['おなかがすいた', 'から、', '{何|なに}か', '{食|た}べない？'], ro: 'Onaka ga suita kara, nanika tabenai?' },
        { vi: 'Tớ chưa từng ăn natto.', chips: ['なっとう、', '{食|た}べた', 'ことが', 'ない。', 'ありない'], answer: ['なっとう、', '{食|た}べた', 'ことが', 'ない。'], ro: 'Nattō, tabeta koto ga nai.' },
        { vi: 'Mai không cần tới sớm đâu.', chips: ['あしたは', 'はやく', '{来|こ}なくても', 'いいよ。', '{来|こ}ない'], answer: ['あしたは', 'はやく', '{来|こ}なくても', 'いいよ。'], ro: 'Ashita wa hayaku konakute mo ii yo.' },
        { vi: 'Phim buồn nhưng hay.', chips: ['かなしい', 'えいがだった', 'けど、', 'よかった。', 'だけど、'], answer: ['かなしい', 'えいがだった', 'けど、', 'よかった。'], ro: 'Kanashii eiga datta kedo, yokatta.' },
        { vi: 'Mai nhất định phải tới nhé!', chips: ['あした、', 'ぜったい', '{来|き}て', 'ね。', '{来|く}る'], answer: ['あした、', 'ぜったい', '{来|き}て', 'ね。'], alt: [['ぜったい', 'あした、', '{来|き}て', 'ね。']], ro: 'Ashita, zettai kite ne.' },
        { vi: 'Nên ngủ sớm đi.', chips: ['はやく', 'ねた', 'ほうが', 'いいよ。', 'ねて'], answer: ['はやく', 'ねた', 'ほうが', 'いいよ。'], ro: 'Hayaku neta hō ga ii yo.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — メッセージとにっき (Tin nhắn và nhật ký)',
      intro: 'Phần 1, 2 là tin nhắn giữa Mike và Tanaka. Phần 3, 4 là nhật ký của Mike. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1 — Mike', text: 'たなか、きのうはどうして{来|こ}なかったの？みんなまっていたよ。しあい、3たい2でかったよ！' },
        { label: '2 — Tanaka', text: 'ごめん！けさまでねつがあった。{電話|でんわ}もできなかった。でも、もうだいじょうぶ。かったの？やった！しゃしん、ある？' },
        { label: '3 — Nhật ký', text: '{今日|きょう}はサッカーのしあいだった。たなかは{来|こ}なかった。ちょっとしんぱいだった。さいしょはまけていたけど、さいごにかった。みんなとてもうれしかった。' },
        { label: '4 — Nhật ký', text: 'しあいのあとで、みんなでピザを{食|た}べた。お{金|かね}があまりなかったから、{三人|さんにん}で{二|に}まいだけちゅうもんした。{来週|らいしゅう}はたなかも{来|く}る。たのしみだ。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Tanaka, sao hôm qua không tới? Mọi người đợi đấy. Trận đấu bọn mình thắng 3–2!',
        '**2**: Xin lỗi! Tớ sốt tới tận sáng nay. Gọi điện cũng không được. Nhưng giờ ổn rồi. Thắng à? Tuyệt! Có ảnh không?',
        '**3**: Hôm nay có trận bóng đá. Tanaka không tới. Mình hơi lo. Lúc đầu thì thua nhưng cuối cùng lại thắng. Mọi người vui lắm.',
        '**4**: Đá xong cả nhóm ăn pizza. Không có nhiều tiền nên ba người gọi có hai cái thôi. Tuần sau Tanaka cũng tới. Mong quá.',
        'Từ mới: **さいしょ** = lúc đầu · **3たい2** = tỉ số 3–2 · **たのしみだ** = háo hức mong chờ.',
      ],
    },
    {
      t: 'mcq',
      id: 'b20-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Vì sao Tanaka không tới?', options: ['Quên hẹn', 'Bị sốt', 'Đi làm thêm', 'Đi xa'], correct: 1, why: 'けさまでねつがあった.' },
        { q: 'Kết quả trận đấu thế nào?', options: ['Đội Mike thua', 'Hoà', 'Đội Mike thắng', 'Không đá được'], correct: 2, why: '3たい2でかったよ.' },
        { q: 'Lúc đầu trận, đội Mike ra sao?', options: ['Đang thắng', 'Đang thua', 'Đang hoà', 'Chưa đủ người'], correct: 1, why: 'さいしょはまけていたけど.' },
        { q: 'Vì sao chỉ gọi hai cái pizza?', options: ['Không ai đói', 'Quán hết bánh', 'Có nhiều món khác', 'Không có nhiều tiền'], correct: 3, why: 'お{金|かね}があまりなかったから.' },
        { q: 'Khi Tanaka không tới, Mike thấy thế nào?', options: ['Hơi lo', 'Rất giận', 'Rất vui', 'Không để ý'], correct: 0, why: 'ちょっとしんぱいだった.' },
      ],
    },
  ],
};

/* ══════════════════════════ 8. KIỂM TRA CHẶNG 4 ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b20-kiem-tra',
  kind: 'review',
  title: 'Kiểm tra chặng 4 (Bài 16–20) — đề kiểu JLPT N5',
  goal: 'Tự đo mình đã nắm chặng 4 tới đâu bằng 55 câu đủ 4 phần như đề JLPT N5; dưới 70% ở phần nào thì biết ôn lại bài nào trước khi sang Bài 21.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài kiểm tra',
      items: [
        'Phủ **Bài 16 → Bài 20**: nối việc bằng て, てから, nối tính từ; thể ない; thể từ điển; thể た; thể thường và lối nói thân mật.',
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
        ['3. どっかい (đọc hiểu)', 'Một tin nhắn dài + một tờ thông báo', '5', '10′', '≥ 4'],
        ['4. ちょうかい (nghe)', '課題理解 · ポイント理解 · 発話表現 · 即時応答', '9', '15′', '≥ 7'],
        ['**Tổng**', '', '**55**', '**~60′**', '**≥ 39 (70%)**'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc kết quả',
      items: [
        '**≥ 50 điểm (90%)**: rất chắc — sang Bài 21 ngay.',
        '**39–49 điểm (70–89%)**: đạt — xem lại các câu sai theo bảng "ôn lại bài nào" ở cuối đề rồi học tiếp.',
        '**Dưới 39 điểm**, hoặc **một phần bất kỳ dưới mức "Đạt"**: dừng lại 1–2 buổi ôn đúng các bài được chỉ ra, làm lại phần đó (đề giữ nguyên, tiến độ lưu theo câu) rồi mới sang Bài 21.',
      ],
    },

    /* ── Phần 1: 文字・語彙 ── */
    { t: 'h', text: 'Phần 1 — もじ・ごい (chữ & từ vựng) · 24 câu' },
    {
      t: 'mcq',
      id: 'b20-kt-doc-han',
      title: 'もんだい1 — Chữ in đậm đọc thế nào? (8 câu)',
      items: [
        { q: '**食後** にくすりを飲みます。', options: ['しょくぜん', 'しょくご', 'たべあと', 'しょくごう'], correct: 1, why: '(Bài 16) 食後 = しょくご (sau bữa ăn). しょくぜん là 食前.' },
        { q: 'あの人は **人気** があります。', options: ['にんき', 'じんき', 'ひとけ', 'げんき'], correct: 0, why: '(Bài 16) 人気 = にんき (được ưa thích).' },
        { q: 'あしたは **来ない** でください。', options: ['こない', 'きない', 'くない', 'らいない'], correct: 0, why: '(Bài 17) 来ない = こない.' },
        { q: 'あねはわたしより三つ **年上** です。', options: ['ねんじょう', 'としした', 'としうえ', 'としじょう'], correct: 2, why: '(Bài 17) 年上 = としうえ. としした là 年下.' },
        { q: 'しゅみは **読書** です。', options: ['よみかき', 'とくしょ', 'どくしゃ', 'どくしょ'], correct: 3, why: '(Bài 18) 読書 = どくしょ.' },
        { q: '日本へ **来る** まえにべんきょうしました。', options: ['きる', 'くる', 'こる', 'いる'], correct: 1, why: '(Bài 18) 来る = くる.' },
        { q: '**先日** はありがとうございました。', options: ['せんじつ', 'せんげつ', 'せんにち', 'さきひ'], correct: 0, why: '(Bài 19) 先日 = せんじつ (hôm nọ).' },
        { q: 'ケーキを **半分** 食べた。', options: ['はんふん', 'なかぶん', 'じゅっぷん', 'はんぶん'], correct: 3, why: '(Bài 20) 半分 = はんぶん.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-viet-han',
      title: 'もんだい2 — Chữ in đậm viết bằng chữ Hán thế nào? (5 câu)',
      items: [
        { q: 'きのう友だちに **あった**。', options: ['合った', '買った', '会った', '会いた'], correct: 2, why: '(Bài 19) 会います → 会った. 買った là かった.' },
        { q: 'ここから **でて** ください。', options: ['出て', '山て', '入て', '外て'], correct: 0, why: '(Bài 16) 出ます → 出て. 出 trông như hai chữ 山 chồng nhau.' },
        { q: 'かぞくで **はなみ** をしました。', options: ['花火', '化見', '花貝', '花見'], correct: 3, why: '(Bài 18) 花見 (HOA KIẾN). はなび là 花火.' },
        { q: 'あには **ちょうなん** です。', options: ['長女', '長男', '張男', '長田'], correct: 1, why: '(Bài 20) 長男 = con trai cả. 長女 đọc ちょうじょ.' },
        { q: '**みず** をのまなければなりません。', options: ['氷', '木', '水', '永'], correct: 2, why: '(Bài 17) 水. 氷 (đá) thêm một chấm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-tu-ngu-canh',
      title: 'もんだい3 — Chọn từ đúng cho chỗ（　）(7 câu)',
      items: [
        { q: 'しんじゅく{駅|えき}で{電車|でんしゃ}を（　）ください。', options: ['のって', 'きがえて', 'のりかえて', 'わたって'], correct: 2, why: '(Bài 16) Đổi tàu → のりかえます.' },
        { q: 'ねつがあって、（　）もいたいです。', options: ['おと', 'はし', 'かど', 'のど'], correct: 3, why: '(Bài 17) Bộ phận hay đau khi cảm: のど (họng).' },
        { q: 'レポートの（　）はきんようびです。', options: ['しめきり', 'むり', '{半分|はんぶん}', 'きせつ'], correct: 0, why: '(Bài 17) Hạn chót = しめきり.' },
        { q: 'でかけるまえに、かぎを（　）ください。', options: ['あつめて', 'たしかめて', 'うまれて', 'おくれて'], correct: 1, why: '(Bài 18) Kiểm tra lại → たしかめます.' },
        { q: 'りょかんに{二日|ふつか}（　）。', options: ['かわりました', 'なおりました', 'ふとりました', 'とまりました'], correct: 3, why: '(Bài 19) Ngủ lại → とまります, đi với に.' },
        { q: 'だいぶあるいたから、（　）。', options: ['わらった', 'つかれた', 'きめた', 'えらんだ'], correct: 1, why: '(Bài 19) Đi bộ nhiều → mệt: つかれた.' },
        { q: '「しけん、どうだった？」「（　）。」', options: ['まあまあ', 'おやすみ', 'やくそく', 'ごめん'], correct: 0, why: '(Bài 20) まあまあ = tàm tạm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-cung-nghia',
      title: 'もんだい4 — Chọn câu có nghĩa GẦN NHẤT với câu đã cho (4 câu)',
      items: [
        { q: '**{手|て}をあらってから、{食|た}べます。**', options: ['{食|た}べるまえに、{手|て}をあらいます。', '{食|た}べたあとで、{手|て}をあらいます。', '{手|て}をあらうまえに、{食|た}べます。', '{食|た}べてから、{手|て}をあらいます。'], correct: 0, why: '(Bài 16, 18) Rửa tay rồi mới ăn ⇔ trước khi ăn thì rửa tay.' },
        { q: '**あしたは{来|こ}なくてもいいです。**', options: ['あしたは{来|き}てはいけません。', 'あしたは{来|こ}なければなりません。', 'あしたは{休|やす}んでもいいです。', 'あしたも{来|き}てください。'], correct: 2, why: '(Bài 17) Không cần tới ⇔ nghỉ cũng được. いけません là cấm, nghĩa khác.' },
        { q: '**りょうりができません。**', options: ['りょうりを{食|た}べることができません。', 'りょうりをつくることができません。', 'りょうりをつくってはいけません。', 'りょうりがすきじゃありません。'], correct: 1, why: '(Bài 18) Không biết nấu ăn.' },
        { q: '**このりょうりははじめて{食|た}べます。**', options: ['このりょうりを{何|なん}かいも{食|た}べました。', 'このりょうりを{食|た}べないほうがいいです。', 'このりょうりを{食|た}べなくてもいいです。', 'このりょうりを{食|た}べたことがありません。'], correct: 3, why: '(Bài 19) Lần đầu ăn ⇔ chưa từng ăn.' },
      ],
    },

    /* ── Phần 2: 文法 ── */
    { t: 'h', text: 'Phần 2 — ぶんぽう (ngữ pháp) · 17 câu' },
    {
      t: 'mcq',
      id: 'b20-kt-tro-tu',
      title: 'もんだい1 — Chọn từ cho chỗ（　）(9 câu)',
      items: [
        { q: 'このへやはひろ（　）、あかるいです。', options: ['いで', 'くて', 'いて', 'で'], correct: 1, why: '(Bài 16) Nối tính từ い: い → くて.' },
        { q: 'しんじゅくでバス（　）おります。', options: ['を', 'に', 'で', 'へ'], correct: 0, why: '(Bài 16) Xuống xe → を. Lên xe → に.' },
        { q: '{5時|ごじ}（　）レポートを{出|だ}してください。', options: ['まで', 'から', 'ごろにも', 'までに'], correct: 3, why: '(Bài 17) Hạn chót → までに.' },
        { q: 'むりを（　）ください。', options: ['しなくて', 'しない', 'しないで', 'しなければ'], correct: 2, why: '(Bài 17) Đừng → ないでください.' },
        { q: 'えいご（　）できますか。', options: ['を', 'に', 'で', 'が'], correct: 3, why: '(Bài 18) できます đi với が.' },
        { q: 'しょくじ（　）まえに、くすりを{飲|の}みます。', options: ['の', 'に', 'を', 'が'], correct: 0, why: '(Bài 18) Danh từ + の + まえに.' },
        { q: 'すもうを（　）ことがありますか。', options: ['{見|み}る', '{見|み}た', '{見|み}て', '{見|み}ない'], correct: 1, why: '(Bài 19) Kinh nghiệm → thể た.' },
        { q: '{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだり、さんぽ（　）します。', options: ['してから', 'すること', 'したり', 'したあと'], correct: 2, why: '(Bài 19) たり đi cặp với たり.' },
        { q: 'あしたは{休|やす}み（　）、どこか{行|い}かない？', options: ['だから', 'から', 'くて', 'なから'], correct: 0, why: '(Bài 20) Danh từ + だから.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-sap-xep',
      title: 'もんだい2 — Sắp xếp: từ nào đứng ở vị trí ★? (4 câu)',
      items: [
        { q: 'わたしのしゅみは ＿＿ ＿＿ ★ ＿＿ です。（ 1. きってを　2. あつめる　3. {古|ふる}い　4. こと ）', options: ['きってを', 'あつめる', '{古|ふる}い', 'こと'], correct: 1, why: '(Bài 18) Câu đúng: わたし の しゅみ は {古|ふる}い きって を **あつめる** こと です。 → ★ = あつめる.' },
        { q: 'ここでくつ ＿＿ ＿＿ ★ ＿＿。（ 1. ぬがなければ　2. を　3. か　4. なりません ）', options: ['ぬがなければ', 'を', 'か', 'なりません'], correct: 3, why: '(Bài 17) Câu đúng: ここ で くつ を ぬがなければ **なりません** か。 → ★ = なりません.' },
        { q: 'はやくびょういん ＿＿ ＿＿ ★ ＿＿ ですよ。（ 1. ほうが　2. {行|い}った　3. へ　4. いい ）', options: ['ほうが', '{行|い}った', 'へ', 'いい'], correct: 0, why: '(Bài 19) Câu đúng: はやく びょういん へ {行|い}った **ほう が** いい です よ。 → ★ = ほう が.' },
        { q: '{日本|にほん}へ ＿＿ ＿＿ ★ ＿＿ べんきょうしました。（ 1. まえに　2. {来|く}る　3. {一年|いちねん}　4. ぐらい ）', options: ['まえに', '{来|く}る', '{一年|いちねん}', 'ぐらい'], correct: 2, why: '(Bài 18) Câu đúng: {日本|にほん} へ {来|く}る まえに **{一年|いちねん}** ぐらい べんきょうしました。 → ★ = {一年|いちねん}.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい3 — Đoạn văn có chỗ trống (4 câu)',
      intro: 'Nhật ký của Mike, viết bằng thể thường. Đọc cả đoạn, rồi chọn từ cho các chỗ （１）–（４）.',
      paras: [
        { text: '{今日|きょう}は{休|やす}み（１）。あさおそくおきて、シャワーをあびて（２）、{友|とも}だちに{電話|でんわ}した。' },
        { text: 'ごご、{友|とも}だちとうみへ{行|い}った。{日本|にほん}のうみははじめてだった。およいだり、しゃしんを（３）した。とてもたのしかった。' },
        { text: 'でも、うちへかえって、あたまがいたくなった。{今日|きょう}ははやくねた（４）いい。おやすみ。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-doan-van',
      title: 'Câu hỏi もんだい3 (4 câu)',
      items: [
        { q: '（１）', options: ['かった', 'でしただ', 'だった', 'した'], correct: 2, why: '(Bài 20) Danh từ, quá khứ, thể thường → だった.' },
        { q: '（２）', options: ['から', 'まえに', 'までに', 'けど'], correct: 0, why: '(Bài 16) Tắm **rồi mới** gọi → あびてから.' },
        { q: '（３）', options: ['とって', 'とる', 'とったこと', 'とったり'], correct: 3, why: '(Bài 19) たり đi thành cặp.' },
        { q: '（４）', options: ['ことが', 'ほうが', 'より', 'まえが'], correct: 1, why: '(Bài 19) Nên → たほうがいい.' },
      ],
    },

    /* ── Phần 3: 読解 ── */
    { t: 'h', text: 'Phần 3 — どっかい (đọc hiểu) · 5 câu' },
    {
      t: 'passage',
      title: 'もんだい1 — たなかさんのメッセージ (Tin nhắn của Tanaka)',
      intro: 'Tanaka viết cho Mike. Đọc rồi trả lời 3 câu hỏi. (Không bật romaji — như đề thật.)',
      paras: [
        { text: 'マイク、おはよう。どようびのとざんのことだけど、あさ{6時|ろくじ}に{駅|えき}の{前|まえ}に{来|き}て。バスは{6時20分|ろくじにじゅっぷん}に{出|で}るから、ぜったいおくれないでね。' },
        { text: '{山|やま}の{上|うえ}はさむいから、うわぎをもって{来|き}たほうがいいよ。ひるごはんは{上|うえ}の{店|みせ}で{食|た}べるから、もって{来|こ}なくてもいい。{水|みず}はじぶんでもって{来|き}て。' },
        { text: 'マイクは{山|やま}にのぼったことがある？ぼくは{三|さん}かいある。ランははじめてだから、ゆっくりのぼるよ。じゃ、またね。たなか' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-doc-hieu-1',
      title: 'Câu hỏi もんだい1 (3 câu)',
      items: [
        { q: 'Mike phải có mặt lúc mấy giờ?', options: ['6 giờ 20', '5 giờ 40', '7 giờ', '6 giờ'], correct: 3, why: '(Bài 20) あさ{6時|ろくじ}に{駅|えき}の{前|まえ}に{来|き}て. 6 giờ 20 là giờ xe chạy.' },
        { q: 'Mike **không cần** mang gì?', options: ['Áo khoác', 'Bữa trưa', 'Nước', 'Cả ba thứ'], correct: 1, why: '(Bài 17) ひるごはんは…もって{来|こ}なくてもいい.' },
        { q: 'Ai leo núi lần đầu?', options: ['Lan', 'Tanaka', 'Mike', 'Cả Lan và Mike'], correct: 0, why: '(Bài 19) ランははじめてだから. Mike thì Tanaka còn đang hỏi.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい2 — おしらせ (Thông báo)',
      intro: 'Tờ thông báo ở phòng tập thể thao. Tìm thông tin để trả lời 2 câu hỏi.',
      paras: [
        { label: 'さくらスポーツクラブ', text: '{午前|ごぜん}{9時|くじ}から{午後|ごご}{10時|じゅうじ}まで。げつようびは{休|やす}みです。' },
        { label: 'はじめて', text: 'カードをつくらなければなりません。{名前|なまえ}とじゅうしょを{書|か}いてください。お{金|かね}はげんきんでもカードでもはらうことができます。' },
        { label: 'プール', text: '{入|はい}るまえに、シャワーをあびてください。{食|た}べたあとですぐおよがないほうがいいです。{子|こ}どもは{大人|おとな}といっしょに{来|き}てください。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-doc-hieu-2',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Người mới tới lần đầu phải làm gì?', options: ['Tới vào thứ Hai', 'Đi cùng một người lớn', 'Trả tiền bằng thẻ', 'Làm thẻ'], correct: 3, why: '(Bài 17) カードをつくらなければなりません. Tiền thì trả tiền mặt cũng được.' },
        { q: 'Trước khi xuống bể bơi phải làm gì?', options: ['Ăn nhẹ', 'Tắm vòi sen', 'Viết tên', 'Trả tiền'], correct: 1, why: '(Bài 18) {入|はい}るまえに、シャワーをあびてください.' },
      ],
    },

    /* ── Phần 4: 聴解 ── */
    { t: 'h', text: 'Phần 4 — ちょうかい (nghe) · 9 câu' },
    {
      t: 'listen',
      id: 'b20-kt-nghe-1',
      title: 'もんだい1 — Làm gì trước? (課題理解)',
      note: 'Dạng 課題理解. Nghe 2 lần rồi trả lời: "Lan phải làm gì **đầu tiên**?".',
      lines: [
        { who: 'すずき', voice: 'ja-nam', text: 'ランさん、へやをそうじしてください。', ro: 'Ran-san, heya o sōji shite kudasai.', vi: 'Lan này, em dọn phòng nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。すぐしなければなりませんか。', ro: 'Hai. Sugu shinakereba narimasen ka.', vi: 'Vâng. Phải làm ngay ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'いいえ、そうじはごごでいいです。まず、にもつを{二|に}かいへもって{行|い}ってください。', ro: 'Iie, sōji wa gogo de ii desu. Mazu, nimotsu o nikai e motte itte kudasai.', vi: 'Không, dọn thì buổi chiều cũng được. Trước hết mang hành lý lên tầng hai đã.' },
        { who: 'ラン', voice: 'ja-nu', text: '{分|わ}かりました。にもつをもって{行|い}ってから、{買|か}いものに{行|い}きますか。', ro: 'Wakarimashita. Nimotsu o motte itte kara, kaimono ni ikimasu ka.', vi: 'Vâng. Mang hành lý xong thì em đi mua đồ ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: '{買|か}いものはわたしがしますから、しなくてもいいですよ。', ro: 'Kaimono wa watashi ga shimasu kara, shinakute mo ii desu yo.', vi: 'Đồ thì tôi mua nên em không cần đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-nghe-1-cau',
      title: 'Câu hỏi もんだい1 (2 câu)',
      items: [
        { q: 'Lan làm gì đầu tiên?', options: ['Dọn phòng ở tầng hai', 'Đi mua đồ cùng ông Suzuki', 'Mang hành lý lên tầng hai', 'Nghỉ tới buổi chiều'], correct: 2, why: '(Bài 16) まず、にもつを…. Dọn phòng để buổi chiều.' },
        { q: 'Lan **không cần** làm gì?', options: ['Đi mua đồ', 'Dọn phòng', 'Mang hành lý', 'Cả ba việc'], correct: 0, why: '(Bài 17) {買|か}いものは…しなくてもいいです.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-kt-nghe-2',
      title: 'もんだい2 — Đã từng chưa? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Ai **từng** xem kabuki, và hai người hẹn xem khi nào?".',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'たなか、かぶき、{見|み}たことある？', ro: 'Tanaka, kabuki, mita koto aru?', vi: 'Tanaka, từng xem kabuki chưa?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ううん、ない。キムは？', ro: 'Uun, nai. Kimu wa?', vi: 'Chưa. Còn Kim?' },
        { who: 'キム', voice: 'ja-nu', text: '{二|に}かいあるよ。きれいで、おもしろかった。', ro: 'Nikai aru yo. Kirei de, omoshirokatta.', vi: 'Tớ xem hai lần rồi. Đẹp mà hay.' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいな。ぼくも{見|み}たい。', ro: 'Ii na. Boku mo mitai.', vi: 'Thích nhỉ. Tớ cũng muốn xem.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、{来週|らいしゅう}のどようび、いっしょに{行|い}かない？', ro: 'Ja, raishū no doyōbi, isshoni ikanai?', vi: 'Vậy thứ Bảy tuần sau đi cùng không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'どようびはアルバイトがあるけど、にちようびはひまだよ。', ro: 'Doyōbi wa arubaito ga aru kedo, nichiyōbi wa hima da yo.', vi: 'Thứ Bảy tớ làm thêm, nhưng Chủ nhật thì rảnh.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、にちようびにしよう。', ro: 'Ja, nichiyōbi ni shiyō.', vi: 'Vậy chốt Chủ nhật.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-nghe-2-cau',
      title: 'Câu hỏi もんだい2 (2 câu)',
      items: [
        { q: 'Ai từng xem kabuki?', options: ['Chỉ Kim', 'Chỉ Tanaka', 'Cả hai', 'Không ai'], correct: 0, why: '(Bài 19, 20) キム: {二|に}かいあるよ. Tanaka đáp ううん、ない.' },
        { q: 'Hai người đi xem hôm nào?', options: ['Chủ nhật tuần sau', 'Thứ Bảy tuần sau', 'Chủ nhật tuần này', 'Thứ Bảy tuần này'], correct: 0, why: '(Bài 20) {来週|らいしゅう}… じゃ、にちようびにしよう.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-kt-nghe-3',
      title: 'もんだい3 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu. **Tình huống A**: ở quầy, bạn muốn biết có trả bằng thẻ được không. **Tình huống B**: bạn thân của bạn ho và sốt, bạn khuyên nghỉ.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'カードではらわなければなりません。', ro: 'Kādo de harawanakereba narimasen.', vi: 'Phải trả bằng thẻ.' },
        { who: 'A-2', voice: 'ja-nu', text: 'カードではらうことができますか。', ro: 'Kādo de harau koto ga dekimasu ka.', vi: 'Trả bằng thẻ được không?' },
        { who: 'A-3', voice: 'ja-nu', text: 'カードではらわないでください。', ro: 'Kādo de harawanaide kudasai.', vi: 'Xin đừng trả bằng thẻ.' },
        { who: 'B-1', voice: 'ja-nam', text: '{今日|きょう}は{休|やす}んだことがあるよ。', ro: 'Kyō wa yasunda koto ga aru yo.', vi: 'Hôm nay tớ từng nghỉ rồi đấy.' },
        { who: 'B-2', voice: 'ja-nam', text: '{今日|きょう}は{休|やす}まないほうがいいよ。', ro: 'Kyō wa yasumanai hō ga ii yo.', vi: 'Hôm nay không nên nghỉ.' },
        { who: 'B-3', voice: 'ja-nam', text: '{今日|きょう}は{休|やす}んだほうがいいよ。', ro: 'Kyō wa yasunda hō ga ii yo.', vi: 'Hôm nay nên nghỉ đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-nghe-3-cau',
      title: 'Câu hỏi もんだい3 (2 câu)',
      items: [
        { q: 'Tình huống A (trả bằng thẻ) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: '(Bài 18) Hỏi dịch vụ → ことができますか.' },
        { q: 'Tình huống B (khuyên bạn nghỉ) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: '(Bài 19) Khuyên làm → たほうがいい.' },
      ],
    },
    {
      t: 'listen',
      id: 'b20-kt-nghe-4',
      title: 'もんだい4 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 3 câu, mỗi câu chỉ nghe 2 lần.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'くすりを{飲|の}まなければなりませんか。', ro: 'Kusuri o nomanakereba narimasen ka.', vi: 'Tôi có phải uống thuốc không?' },
        { who: 'Câu 2', voice: 'ja-nu', text: 'もうひるごはん{食|た}べた？', ro: 'Mō hirugohan tabeta?', vi: 'Ăn trưa chưa?' },
        { who: 'Câu 3', voice: 'ja-nam', text: 'しゅみは{何|なん}ですか。', ro: 'Shumi wa nan desu ka.', vi: 'Sở thích của bạn là gì?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b20-kt-nghe-4-cau',
      title: 'Câu hỏi もんだい4 — chọn câu đáp (3 câu)',
      items: [
        { q: 'Câu 1: くすりを{飲|の}まなければなりませんか。', options: ['いいえ、{飲|の}んだことがあります。', 'いいえ、{飲|の}まなくてもいいです。', 'いいえ、{飲|の}まなければなりません。'], correct: 1, why: '(Bài 17) Không cần → なくてもいいです.' },
        { q: 'Câu 2: もうひるごはん{食|た}べた？', options: ['ううん、おいしかった。', 'うん、{食|た}べない。', 'ううん、これから。'], correct: 2, why: '(Bài 20) Chưa → ううん、これから.' },
        { q: 'Câu 3: しゅみは{何|なん}ですか。', options: ['えいがを{見|み}ることです。', 'えいがを{見|み}ました。', 'えいがを{見|み}たりです。'], correct: 0, why: '(Bài 18) Sở thích → V ることです.' },
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Chấm điểm & ôn lại' },
    {
      t: 'table',
      caption: 'Dưới 70% ở phần / nhóm câu nào → ôn lại bài nào',
      head: ['Nhóm câu bạn sai nhiều', 'Ôn lại', 'Ôn gì trước tiên'],
      rows: [
        ['Câu về て nối việc, てから, くて／で, のりかえます', '**Bài 16**', 'Nối việc theo thứ tự; い → くて; おります を, のります に.'],
        ['Câu về ないで, なければ, なくても, までに', '**Bài 17**', 'Bảng thể ない ba nhóm; cặp phải ↔ không cần; まで ↔ までに.'],
        ['Câu về ことができます, しゅみ, まえに', '**Bài 18**', 'Bảng thể từ điển; こと sau động từ; V る／N の まえに.'],
        ['Câu về ことがあります, たり, ほうがいい, なります', '**Bài 19**', 'Thể た từ thể て; kinh nghiệm ↔ ました; い → く なります.'],
        ['Câu về うん, だ, だから, けど, なかった', '**Bài 20**', 'Bảng bốn dạng; だ với な và danh từ, không だ với い.'],
        ['Đọc và viết chữ Hán (もんだい1, 2 của Phần 1)', '**Mục Chữ Hán** của Bài 16–20', 'Bốn cách đọc của 来; từ ghép {食後|しょくご}・{年上|としうえ}・{読書|どくしょ}・{先日|せんじつ}・{半分|はんぶん}.'],
        ['Phần nghe (ちょうかい) dưới 7/9', '**Mục Nghe** của Bài 17–20', 'Tách ないで, なければ, なくても; うん hay ううん.'],
        ['Phần đọc (どっかい) dưới 4/5', '**Mục Bài tập** (bài đọc) của Bài 17–20', 'Đọc câu hỏi trước; gạch chân câu có なければ và なくてもいい.'],
      ],
    },
    {
      t: 'note',
      title: 'Trước khi sang Bài 21',
      items: [
        'Bài 21 đặt cả câu ở **thể thường** trước **と思います** (tôi nghĩ là) và **と{言|い}いました** (đã nói là). Bảng bốn dạng của Bài 20 chưa nhanh thì làm lại trước.',
        'Tự kiểm: nhìn 10 động từ ở dạng ます, đọc to đủ bốn dạng thể thường của mỗi từ trong hai phút.',
        'Gọi 📞 **CuongMini** và nói 6 câu: sở thích; một việc làm được; một việc chưa từng làm; việc phải làm tuần này; ngày nghỉ làm gì; rủ một người bạn. Nói trôi được là bạn đã xong chặng 4. 🎉',
      ],
    },
  ],
};

export const BAI_20: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP, KIEM_TRA];
