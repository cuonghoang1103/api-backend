/**
 * KHOÁ JP · Bài 24 — ÔN CẢ CẤP N5: trợ từ, sáu thể động từ, bốn dạng tính từ, mẫu theo thể, số đếm, cặp dễ nhầm (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Không có ngữ pháp mới. Từ vựng: các từ hay gặp ở N5 mà Bài 1–23 chưa đưa vào bảng từ.
 * Chữ viết: bảng 105 chữ đã học (Bài 1–14) theo nhóm; chữ N4 đã nêu từ Bài 15 gom lại để nhận mặt.
 * Bài cuối cấp N5 ⇒ có thêm mục b24-kiem-tra: đề thi thử 65 câu, 90 phút (thời gian 20/40/30 theo JLPT).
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
  id: 'b24-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: しけんの せつめい・しけんは どうでしたか・これからの よてい',
  goal: 'Nghe hiểu lời dặn trong phòng thi, kể lại buổi thi và nói dự định, dùng lại mẫu câu của cả khoá N5.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 24 — hôm nay làm gì',
      items: [
        'Bài cuối của cấp N5: **không có ngữ pháp mới**. Ba hội thoại dùng lại mẫu của Bài 1–23.',
        'Mỗi hội thoại có bảng ghi mẫu câu thuộc bài nào. Chỗ nào còn chậm thì mở lại đúng bài đó.',
        'Cuối bài có **đề thi thử N5** 65 câu, đủ bốn phần. Nên để riêng một buổi.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 24 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu ôn lại'],
      rows: [
        ['1. Trong phòng thi', 'Nghe hiểu việc phải làm, việc cấm.', '～て ください, ～ては いけません, ～と'],
        ['2. Sau buổi thi', 'Kể khó hay dễ, nêu ý kiến.', '～たり, ～と おもいます, ～から'],
        ['3. Nói về tương lai', 'Nói dự định và mong muốn.', '～たい, ～よてい, ～まえに'],
      ],
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Trong phòng thi: しけんの せつめい' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trước giờ thi, giám thị dặn thí sinh. Lời dặn thật mỗi nơi mỗi khác, nhưng mẫu câu thì thường gặp như dưới đây.',
    },
    {
      t: 'dialogue',
      title: 'Trước giờ thi',
      lines: [
        { who: 'うけつけ', role: 'b', text: 'みなさん、おはようございます。しけんは{10時|じゅうじ}にはじまります。', ro: 'Minasan, ohayō gozaimasu. Shiken wa jūji ni hajimarimasu.', vi: 'Chào mọi người. Bài thi bắt đầu lúc 10 giờ.' },
        { who: 'うけつけ', role: 'b', text: 'スマホはかばんの{中|なか}に{入|い}れてください。つくえの{上|うえ}においてはいけません。', ro: 'Sumaho wa kaban no naka ni irete kudasai. Tsukue no ue ni oite wa ikemasen.', vi: 'Hãy cho điện thoại vào cặp. Không được để trên bàn.' },
        { who: 'マイク', role: 'b', text: 'すみません、とけいをおいてもいいですか。', ro: 'Sumimasen, tokei o oite mo ii desu ka.', vi: 'Xin lỗi, để đồng hồ trên bàn được không ạ?' },
        { who: 'うけつけ', role: 'b', text: 'はい、おいてもいいです。でも、おとが{出|で}るとけいはつかわないでください。', ro: 'Hai, oite mo ii desu. Demo, oto ga deru tokei wa tsukawanaide kudasai.', vi: 'Vâng, được. Nhưng đừng dùng đồng hồ phát ra tiếng.' },
        { who: 'ラン', role: 'a', text: 'しけんのとき、トイレに{行|い}くことができますか。', ro: 'Shiken no toki, toire ni iku koto ga dekimasu ka.', vi: 'Trong lúc thi có đi vệ sinh được không ạ?' },
        { who: 'うけつけ', role: 'b', text: '{行|い}きたいときは、{手|て}をあげてください。では、{名前|なまえ}を{書|か}いてください。', ro: 'Ikitai toki wa, te o agete kudasai. Dewa, namae o kaite kudasai.', vi: 'Khi muốn đi thì hãy giơ tay. Vậy mời viết tên.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẫu câu trong đoạn này thuộc bài nào',
      items: [
        '**はじまります, {手|て}をあげる** (Bài 14) · **{入|い}れてください** (Bài 14) · **おいてはいけません, おいてもいいですか** (Bài 15).',
        '**つかわないでください** (Bài 17) · **{行|い}くことができますか** (Bài 18).',
        '**おとが{出|で}るとけい** = đồng hồ phát ra tiếng (Bài 22) · **{行|い}きたいときは** (Bài 23).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'しけんは{10時|じゅうじ}にはじまります。', ro: 'Shiken wa jūji ni hajimarimasu.', vi: 'Bài thi bắt đầu lúc 10 giờ.' },
        { en: 'スマホはかばんに{入|い}れてください。', ro: 'Sumaho wa kaban ni irete kudasai.', vi: 'Hãy cho điện thoại vào cặp.' },
        { en: 'おとが{出|で}るとけいはつかわないでください。', ro: 'Oto ga deru tokei wa tsukawanaide kudasai.', vi: 'Đừng dùng đồng hồ phát ra tiếng.' },
        { en: '{行|い}きたいときは、{手|て}をあげてください。', ro: 'Ikitai toki wa, te o agete kudasai.', vi: 'Khi muốn đi thì hãy giơ tay.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Sau buổi thi: しけんは どうでしたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan và Mike gặp Tanaka ở quán gần chỗ thi.',
    },
    {
      t: 'dialogue',
      title: 'Ở quán',
      lines: [
        { who: 'たなか', role: 'b', text: 'おつかれさま。しけん、どうだった？', ro: 'Otsukaresama. Shiken, dō datta?', vi: 'Vất vả rồi. Thi thế nào?' },
        { who: 'マイク', role: 'b', text: '{読|よ}むもんだいはかんたんだったけど、{聞|き}くもんだいはむずかしかった。', ro: 'Yomu mondai wa kantan datta kedo, kiku mondai wa muzukashikatta.', vi: 'Phần đọc dễ nhưng phần nghe khó.' },
        { who: 'ラン', role: 'a', text: 'わたしは{聞|き}くもんだいのほうがかんたんだったとおもう。', ro: 'Watashi wa kiku mondai no hō ga kantan datta to omou.', vi: 'Tớ thì thấy phần nghe dễ hơn.' },
        { who: 'たなか', role: 'b', text: 'へえ。{毎日|まいにち}ドラマを{見|み}たり、アニメを{見|み}たりしたからだね。', ro: 'Hē. Mainichi dorama o mitari, anime o mitari shita kara da ne.', vi: 'Ồ. Chắc vì ngày nào cậu cũng xem phim, xem hoạt hình đấy.' },
        { who: 'マイク', role: 'b', text: 'かんじが{一|ひと}つ{分|わ}からなかった。「{左|ひだり}」だったとおもうけど、「{右|みぎ}」だったかな。', ro: 'Kanji ga hitotsu wakaranakatta. "Hidari" datta to omou kedo, "migi" datta ka na.', vi: 'Có một chữ Hán tớ không biết. Tớ nghĩ là "trái", hay là "phải" nhỉ.' },
        { who: 'ラン', role: 'a', text: 'もうおわったから、しんぱいしなくてもいいよ。', ro: 'Mō owatta kara, shinpai shinakute mo ii yo.', vi: 'Thi xong rồi, không cần lo nữa đâu.' },
        { who: 'たなか', role: 'b', text: 'そうだね。じゃ、いっしょにケーキを{食|た}べない？', ro: 'Sō da ne. Ja, isshoni kēki o tabenai?', vi: 'Đúng đấy. Vậy cùng ăn bánh không?' },
      ],
    },
    {
      t: 'note',
      title: 'Mẫu câu trong đoạn này thuộc bài nào',
      items: [
        '**どうだった, かんたんだった, {分|わ}からなかった**: thể thường quá khứ (Bài 20).',
        '**{聞|き}くもんだいのほうがかんたん** (Bài 12) · **{見|み}たり…したり** (Bài 19) · **とおもう** (Bài 21).',
        '**{読|よ}むもんだい** = câu hỏi (phần) đọc: động từ + danh từ (Bài 22).',
        '**しんぱいしなくてもいい** (Bài 17) · **{食|た}べない？** rủ bạn (Bài 20).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{読|よ}むもんだいはかんたんでした。', ro: 'Yomu mondai wa kantan deshita.', vi: 'Phần đọc dễ.' },
        { en: '{聞|き}くもんだいのほうがむずかしかったです。', ro: 'Kiku mondai no hō ga muzukashikatta desu.', vi: 'Phần nghe khó hơn.' },
        { en: 'しんぱいしなくてもいいです。', ro: 'Shinpai shinakute mo ii desu.', vi: 'Không cần lo.' },
        { en: 'もうおわりました。', ro: 'Mō owarimashita.', vi: 'Xong rồi.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Nói về tương lai: これからの よてい' },
    {
      t: 'p',
      text: '**Bối cảnh.** Buổi học cuối khoá. Cô Yamada hỏi dự định của từng bạn.',
    },
    {
      t: 'dialogue',
      title: 'Buổi học cuối',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'みなさん、よくがんばりましたね。これから{何|なに}がしたいですか。', ro: 'Minasan, yoku ganbarimashita ne. Korekara nani ga shitai desu ka.', vi: 'Các em đã rất cố gắng. Từ giờ các em muốn làm gì?' },
        { who: 'キム', role: 'c', text: 'わたしは{日本|にほん}の{会社|かいしゃ}ではたらきたいです。そのまえに、もっとかんじをおぼえなければなりません。', ro: 'Watashi wa Nihon no kaisha de hatarakitai desu. Sono mae ni, motto kanji o oboenakereba narimasen.', vi: 'Em muốn làm ở công ty Nhật ạ. Trước đó em phải nhớ thêm chữ Hán.' },
        { who: 'マイク', role: 'b', text: 'ぼくは{日本|にほん}をりょこうするよていです。{古|ふる}いまちを{見|み}ることがすきですから。', ro: 'Boku wa Nihon o ryokō suru yotei desu. Furui machi o miru koto ga suki desu kara.', vi: 'Em định du lịch khắp nước Nhật ạ. Vì em thích ngắm các khu phố cổ.' },
        { who: 'ラン', role: 'a', text: 'わたしは{日本語|にほんご}を{話|はな}しながら、{友|とも}だちをたくさんつくりたいです。', ro: 'Watashi wa Nihongo o hanashinagara, tomodachi o takusan tsukuritai desu.', vi: 'Em muốn vừa nói tiếng Nhật vừa kết bạn thật nhiều ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。{毎日|まいにち}{少|すこ}しべんきょうすると、かならず{上手|じょうず}になりますよ。', ro: 'Ii desu ne. Mainichi sukoshi benkyō suru to, kanarazu jōzu ni narimasu yo.', vi: 'Hay lắm. Mỗi ngày học một chút là chắc chắn giỏi lên.' },
        { who: 'ラン', role: 'a', text: '{先生|せんせい}、ありがとうございました！', ro: 'Sensei, arigatō gozaimashita!', vi: 'Em cảm ơn cô ạ!' },
      ],
    },
    {
      t: 'note',
      title: 'Mẫu câu trong đoạn này thuộc bài nào',
      items: [
        '**はたらきたい, {何|なに}がしたい** (Bài 13) · **おぼえなければなりません** (Bài 17).',
        '**りょこうするよていです** (Bài 22) · **{見|み}ることがすき** (Bài 18) · **{話|はな}しながら** (Bài 23).',
        '**べんきょうすると、{上手|じょうず}になります** (Bài 14, 23): hễ học là giỏi lên.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{日本|にほん}の{会社|かいしゃ}ではたらきたいです。', ro: 'Nihon no kaisha de hatarakitai desu.', vi: 'Tôi muốn làm ở công ty Nhật.' },
        { en: 'もっとかんじをおぼえなければなりません。', ro: 'Motto kanji o oboenakereba narimasen.', vi: 'Tôi phải nhớ thêm chữ Hán.' },
        { en: '{日本|にほん}をりょこうするよていです。', ro: 'Nihon o ryokō suru yotei desu.', vi: 'Tôi định đi du lịch khắp nước Nhật.' },
        { en: '{毎日|まいにち}べんきょうすると、{上手|じょうず}になります。', ro: 'Mainichi benkyō suru to, jōzu ni narimasu.', vi: 'Ngày nào cũng học là giỏi lên.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp ở cuối cấp N5',
      items: [
        '**おいてもいい** (được) ↔ **おいてはいけない** (cấm) ↔ **おかなくてもいい** (không cần): nghe đuôi câu cho kỹ.',
        '**かんたんかった** sai → **かんたんだった**; **むずかしいだった** sai → **むずかしかった**.',
        '**りょこうしますよてい** sai → **りょこうするよてい**.',
        'Kể xong việc gì thì **ました** hoặc **た**, đừng để nguyên ます.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b24-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: những từ N5 còn thiếu — nhà bếp và phòng ở, đồ mang theo, người và nơi chốn, màu và hình dáng, động từ, từ nối',
  goal: 'Nhớ nốt 44 từ hay gặp ở cấp N5 mà 23 bài trước chưa đưa vào bảng từ.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        'Đây là những từ **hay gặp ở N5 mà bảng từ của Bài 1–23 chưa có**.',
        'JLPT không công bố danh sách từ chính thức. Danh sách này chọn theo từ hay có trong sách luyện N5.',
        'Từ nào đi thành cặp thì học cả cặp: うすい ↔ あつい, ふとい ↔ ほそい.',
      ],
    },
    { t: 'h', text: '1. Nhà bếp, phòng ở' },
    {
      t: 'vocab',
      items: [
        { w: 'スプーン', pos: 'danh từ', ipa: 'supūn', vi: 'thìa', ex: 'スプーンでカレーを{食|た}べます。', exRo: 'Supūn de karē o tabemasu.', exVi: 'Tôi ăn cà ri bằng thìa.', more: 'Tiếng Anh *spoon*.' },
        { w: 'フォーク', pos: 'danh từ', ipa: 'fōku', vi: 'nĩa', ex: 'フォークを{一|ひと}つください。', exRo: 'Fōku o hitotsu kudasai.', exVi: 'Cho tôi một cái nĩa.', more: 'Tiếng Anh *fork*.' },
        { w: 'ナイフ', pos: 'danh từ', ipa: 'naifu', vi: 'dao (bàn ăn)', ex: 'ナイフでパンをきります。', exRo: 'Naifu de pan o kirimasu.', exVi: 'Tôi cắt bánh mì bằng dao.', more: 'Dao làm bếp: ほうちょう.' },
        { w: 'ちゃわん', pos: 'danh từ', ipa: 'chawan', vi: 'bát cơm, chén trà', ex: 'ちゃわんにごはんを{入|い}れます。', exRo: 'Chawan ni gohan o iremasu.', exVi: 'Tôi xới cơm vào bát.', more: 'Chữ Hán 茶わん.' },
        { w: 'バター', pos: 'danh từ', ipa: 'batā', vi: 'bơ', ex: 'パンにバターをつけます。', exRo: 'Pan ni batā o tsukemasu.', exVi: 'Tôi phết bơ lên bánh mì.', more: 'Tiếng Anh *butter*.' },
        { w: 'せっけん', pos: 'danh từ', ipa: 'sekken', vi: 'xà phòng', ex: 'せっけんで{手|て}をあらいます。', exRo: 'Sekken de te o araimasu.', exVi: 'Tôi rửa tay bằng xà phòng.', more: 'Nước rửa tay: ハンドソープ.' },
        { w: 'かびん', pos: 'danh từ', ipa: 'kabin', vi: 'lọ hoa', ex: 'かびんに{花|はな}を{入|い}れました。', exRo: 'Kabin ni hana o iremashita.', exVi: 'Tôi cắm hoa vào lọ.', more: 'Chữ Hán {花|はな}びん.' },
        { w: 'ストーブ', pos: 'danh từ', ipa: 'sutōbu', vi: 'lò sưởi', ex: 'ストーブをつけてください。', exRo: 'Sutōbu o tsukete kudasai.', exVi: 'Hãy bật lò sưởi.', more: 'Tiếng Anh *stove*, nhưng nghĩa là lò sưởi.' },
        { w: 'カレンダー', pos: 'danh từ', ipa: 'karendā', vi: 'lịch treo tường', ex: 'カレンダーによていを{書|か}きます。', exRo: 'Karendā ni yotei o kakimasu.', exVi: 'Tôi ghi kế hoạch vào lịch.', more: 'Tiếng Anh *calendar*.' },
      ],
    },
    { t: 'h', text: '2. Đồ mang theo, giấy bút' },
    {
      t: 'vocab',
      items: [
        { w: 'ハンカチ', pos: 'danh từ', ipa: 'hankachi', vi: 'khăn tay', ex: 'ハンカチをわすれました。', exRo: 'Hankachi o wasuremashita.', exVi: 'Tôi quên khăn tay.', more: 'Rút gọn từ *handkerchief*.' },
        { w: 'ポケット', pos: 'danh từ', ipa: 'poketto', vi: 'túi áo, túi quần', ex: 'ポケットにかぎがあります。', exRo: 'Poketto ni kagi ga arimasu.', exVi: 'Trong túi áo có chìa khoá.', more: 'Tiếng Anh *pocket*.' },
        { w: 'ようふく', pos: 'danh từ', ipa: 'yōfuku', vi: 'quần áo (kiểu Âu)', ex: '{新|あたら}しいようふくを{買|か}いました。', exRo: 'Atarashii yōfuku o kaimashita.', exVi: 'Tôi đã mua quần áo mới.', more: 'Chữ Hán 洋服. Đồ truyền thống: わふく.' },
        { w: 'まんねんひつ', pos: 'danh từ', ipa: 'mannenhitsu', vi: 'bút máy', ex: 'これは{父|ちち}のまんねんひつです。', exRo: 'Kore wa chichi no mannenhitsu desu.', exVi: 'Đây là bút máy của bố tôi.', more: 'Chữ Hán 万年筆.' },
        { w: 'さくぶん', pos: 'danh từ', ipa: 'sakubun', vi: 'bài văn, bài tập làm văn', ex: '{日本語|にほんご}でさくぶんを{書|か}きました。', exRo: 'Nihongo de sakubun o kakimashita.', exVi: 'Tôi viết bài văn bằng tiếng Nhật.', more: 'Chữ Hán 作文 (TÁC VĂN).' },
        { w: 'ぶんしょう', pos: 'danh từ', ipa: 'bunshō', vi: 'đoạn văn, câu văn', ex: 'このぶんしょうを{読|よ}んでください。', exRo: 'Kono bunshō o yonde kudasai.', exVi: 'Hãy đọc đoạn văn này.', more: 'Hay gặp trong lời dẫn của đề thi.' },
        { w: 'もんだいようし', pos: 'danh từ', ipa: 'mondaiyōshi', vi: 'đề thi, tờ đề', ex: 'もんだいようしに{名前|なまえ}を{書|か}いてください。', exRo: 'Mondaiyōshi ni namae o kaite kudasai.', exVi: 'Hãy viết tên vào tờ đề.', more: 'Tờ trả lời: かいとうようし.' },
      ],
    },
    { t: 'h', text: '3. Người và nơi chốn' },
    {
      t: 'vocab',
      items: [
        { w: 'おじいさん', pos: 'danh từ', ipa: 'ojiisan', vi: 'ông', ex: 'おじいさんは{80さい|はちじゅっさい}です。', exRo: 'Ojiisan wa hachijussai desu.', exVi: 'Ông tôi 80 tuổi.', more: 'Ông của mình nói với người ngoài: そふ.' },
        { w: 'おばあさん', pos: 'danh từ', ipa: 'obāsan', vi: 'bà', ex: 'おばあさんのりょうりはおいしいです。', exRo: 'Obāsan no ryōri wa oishii desu.', exVi: 'Món bà nấu ngon.', more: 'Bà của mình nói với người ngoài: そぼ.' },
        { w: '{男|おとこ}の{子|こ}', pos: 'danh từ', ipa: 'otoko no ko', vi: 'con trai, bé trai', ex: 'あの{男|おとこ}の{子|こ}はだれですか。', exRo: 'Ano otoko no ko wa dare desu ka.', exVi: 'Bé trai kia là ai?', more: 'Đọc liền: おとこのこ. Bé gái: {女|おんな}の{子|こ}.' },
        { w: 'けいかん', pos: 'danh từ', ipa: 'keikan', vi: 'cảnh sát', ex: 'けいかんに{道|みち}を{聞|き}きました。', exRo: 'Keikan ni michi o kikimashita.', exVi: 'Tôi hỏi đường cảnh sát.', more: 'Gọi hằng ngày: おまわりさん.' },
        { w: 'たいしかん', pos: 'danh từ', ipa: 'taishikan', vi: 'đại sứ quán', ex: 'たいしかんはどこにありますか。', exRo: 'Taishikan wa doko ni arimasu ka.', exVi: 'Đại sứ quán ở đâu?', more: 'Chữ Hán 大使館.' },
        { w: 'むら', pos: 'danh từ', ipa: 'mura', vi: 'làng', ex: '{小|ちい}さいむらにすんでいました。', exRo: 'Chiisai mura ni sunde imashita.', exVi: 'Tôi từng sống ở một ngôi làng nhỏ.', more: 'Chữ Hán 村 (THÔN).' },
        { w: 'おてあらい', pos: 'danh từ', ipa: 'otearai', vi: 'nhà vệ sinh (lịch sự)', ex: 'おてあらいはどちらですか。', exRo: 'Otearai wa dochira desu ka.', exVi: 'Nhà vệ sinh ở phía nào ạ?', more: 'Lịch sự hơn トイレ. Viết お{手|て}洗い.' },
        { w: 'たて', pos: 'danh từ', ipa: 'tate', vi: 'chiều dọc', ex: 'たてに{書|か}いてください。', exRo: 'Tate ni kaite kudasai.', exVi: 'Hãy viết theo chiều dọc.', more: 'Chiều ngang: よこ.' },
      ],
    },
    { t: 'h', text: '4. Màu sắc, hình dáng, tính chất' },
    {
      t: 'vocab',
      items: [
        { w: 'きいろい', pos: 'tính từ い', ipa: 'kiiroi', vi: 'màu vàng', ex: 'きいろい{花|はな}がさいています。', exRo: 'Kiiroi hana ga saite imasu.', exVi: 'Hoa vàng đang nở.', more: 'Danh từ: きいろ.' },
        { w: 'ちゃいろ', pos: 'danh từ', ipa: 'chairo', vi: 'màu nâu', ex: 'ちゃいろのくつをはいています。', exRo: 'Chairo no kutsu o haite imasu.', exVi: 'Tôi đang đi giày nâu.', more: 'Màu trà. Nối danh từ: ちゃいろ**の**.' },
        { w: 'まるい', pos: 'tính từ い', ipa: 'marui', vi: 'tròn', ex: 'まるいテーブルがあります。', exRo: 'Marui tēburu ga arimasu.', exVi: 'Có cái bàn tròn.', more: 'Vuông: しかくい.' },
        { w: 'うすい', pos: 'tính từ い', ipa: 'usui', vi: 'mỏng, nhạt', ex: 'この{本|ほん}はうすいです。', exRo: 'Kono hon wa usui desu.', exVi: 'Quyển sách này mỏng.', more: 'Trái nghĩa: あつい (dày).' },
        { w: 'ふとい', pos: 'tính từ い', ipa: 'futoi', vi: 'to, béo (chiều ngang)', ex: 'ふといペンで{書|か}きます。', exRo: 'Futoi pen de kakimasu.', exVi: 'Tôi viết bằng bút nét to.', more: 'Trái nghĩa: ほそい.' },
        { w: 'ぬるい', pos: 'tính từ い', ipa: 'nurui', vi: 'nguội, âm ấm', ex: 'おちゃがぬるくなりました。', exRo: 'Ocha ga nuruku narimashita.', exVi: 'Trà nguội mất rồi.', more: 'Chê đồ đáng lẽ phải nóng, hoặc phải lạnh.' },
        { w: 'りっぱ', pos: 'tính từ な', ipa: 'rippa', vi: 'bề thế, đáng nể', ex: 'りっぱなたてものですね。', exRo: 'Rippana tatemono desu ne.', exVi: 'Toà nhà bề thế nhỉ.', more: 'Chữ Hán 立派.' },
        { w: 'へん', pos: 'tính từ な', ipa: 'hen', vi: 'lạ, kỳ quặc', ex: 'この{水|みず}はへんなあじです。', exRo: 'Kono mizu wa henna aji desu.', exVi: 'Nước này có vị lạ.', more: 'Đã gặp ở Bài 23: へんなおと.' },
      ],
    },
    { t: 'h', text: '5. Động từ và từ nối' },
    {
      t: 'vocab',
      items: [
        { w: 'ならべます', pos: 'động từ nhóm II', ipa: 'narabemasu', vi: 'xếp, bày ra', ex: 'テーブルにおさらをならべます。', exRo: 'Tēburu ni osara o narabemasu.', exVi: 'Tôi bày đĩa lên bàn.', more: 'Tự xếp hàng: ならびます (Bài 22).' },
        { w: 'わたします', pos: 'động từ nhóm I', ipa: 'watashimasu', vi: 'trao, đưa', ex: '{先生|せんせい}にしゅくだいをわたしました。', exRo: 'Sensei ni shukudai o watashimashita.', exVi: 'Tôi đưa bài tập cho cô.', more: 'Người nhận: に.' },
        { w: 'たのみます', pos: 'động từ nhóm I', ipa: 'tanomimasu', vi: 'nhờ, gọi món', ex: '{友|とも}だちにしごとをたのみました。', exRo: 'Tomodachi ni shigoto o tanomimashita.', exVi: 'Tôi nhờ bạn làm giúp.', more: 'Gọi món: コーヒー**を** たのみます.' },
        { w: 'さします', pos: 'động từ nhóm I', ipa: 'sashimasu', vi: 'che (ô)', ex: '{雨|あめ}の{日|ひ}はかさをさします。', exRo: 'Ame no hi wa kasa o sashimasu.', exVi: 'Ngày mưa tôi che ô.', more: 'Chỉ dùng cho ô, dù.' },
        { w: 'とびます', pos: 'động từ nhóm I', ipa: 'tobimasu', vi: 'bay', ex: 'とりが{空|そら}をとんでいます。', exRo: 'Tori ga sora o tonde imasu.', exVi: 'Chim đang bay trên trời.', more: 'Thể て: とん**で**. Bay qua đâu: を.' },
        { w: 'しにます', pos: 'động từ nhóm I', ipa: 'shinimasu', vi: 'chết', ex: 'いぬがしにました。', exRo: 'Inu ga shinimashita.', exVi: 'Con chó chết rồi.', more: 'Động từ duy nhất đuôi ぬ: し**ぬ**. Với người nên nói なくなります.' },
        { w: 'ゆうがた', pos: 'danh từ', ipa: 'yūgata', vi: 'chiều tối', ex: 'ゆうがた{雨|あめ}がふりました。', exRo: 'Yūgata ame ga furimashita.', exVi: 'Chiều tối trời đã mưa.', more: 'Khoảng lúc mặt trời lặn.' },
        { w: 'さらいねん', pos: 'danh từ', ipa: 'sarainen', vi: 'năm sau nữa', ex: 'さらいねん{国|くに}へかえります。', exRo: 'Sarainen kuni e kaerimasu.', exVi: 'Năm sau nữa tôi về nước.', more: 'Sang năm: {来年|らいねん}.' },
        { w: 'たいてい', pos: 'phó từ', ipa: 'taitei', vi: 'thường, hầu như', ex: 'あさはたいていパンです。', exRo: 'Asa wa taitei pan desu.', exVi: 'Buổi sáng thường là bánh mì.', more: 'Mức: いつも > たいてい > ときどき.' },
        { w: 'ちょうど', pos: 'phó từ', ipa: 'chōdo', vi: 'đúng, vừa đúng', ex: '{今|いま}ちょうど{12時|じゅうにじ}です。', exRo: 'Ima chōdo jūniji desu.', exVi: 'Bây giờ đúng 12 giờ.', more: 'Vừa khít: ちょうどいい.' },
        { w: 'しかし', pos: 'liên từ', ipa: 'shikashi', vi: 'tuy nhiên', ex: 'このへやは{高|たか}いです。しかし、きれいです。', exRo: 'Kono heya wa takai desu. Shikashi, kirei desu.', exVi: 'Phòng này đắt. Tuy nhiên đẹp.', more: 'Trang trọng hơn でも, dùng khi viết.' },
        { w: 'それでは', pos: 'liên từ', ipa: 'soredewa', vi: 'vậy thì (lịch sự)', ex: 'それでは、はじめましょう。', exRo: 'Soredewa, hajimemashō.', exVi: 'Vậy ta bắt đầu nhé.', more: 'Thân mật: じゃ.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**うすい** ↔ **あつい** (dày): あつい này viết 厚い, khác 暑い (nóng). **ふとい** ↔ **ほそい**.',
        '**ならべます** (bày, を) ↔ **ならびます** (xếp hàng, が).',
        '**わたします** (đưa, trao) ↔ **わたります** (băng qua).',
        '**おじいさん／おばあさん** (ông bà) ↔ **おじさん／おばさん** (chú, cô): kéo dài đủ nhịp.',
        '**ストーブ** là lò sưởi, không phải bếp.',
      ],
    },
    {
      t: 'mcq',
      id: 'b24-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Trời mưa thì: かさを ___', options: ['はります', 'さします', 'とびます', 'たのみます'], correct: 1, why: 'かさをさします = che ô.' },
        { q: '**ストーブ** là:', options: ['bếp ga', 'tủ lạnh', 'lò sưởi', 'máy giặt'], correct: 2, why: 'Từ mượn nhưng nghĩa khác tiếng Anh ngày nay.' },
        { q: 'Trái nghĩa của **ふとい**:', options: ['ほそい', 'うすい', 'まるい', 'ぬるい'], correct: 0, why: 'to ↔ thon, nhỏ.' },
        { q: '"Bày đĩa lên bàn": おさらを ___', options: ['ならべます', 'ならびます', 'わたします', 'わたります'], correct: 0, why: 'Mình bày → ならべます.' },
        { q: '**たいてい** gần nghĩa nhất với:', options: ['không bao giờ', 'vừa đúng', 'tuy nhiên', 'hầu như, thường'], correct: 3, why: 'Mức giữa いつも và ときどき.' },
        { q: 'Trà để lâu thì: おちゃが ___ なります。', options: ['まるく', 'ふとく', 'ぬるく', 'うすい'], correct: 2, why: 'Nguội → ぬるくなります.' },
        { q: 'Năm sau nữa là:', options: ['{来年|らいねん}', 'さらいねん', 'きょねん', 'おととし'], correct: 1, why: '{来年|らいねん} là sang năm.' },
        { q: '**たいしかん** là:', options: ['thư viện', 'cảnh sát', 'làng', 'đại sứ quán'], correct: 3, why: 'Chữ Hán 大使館.' },
        { q: 'Nối hai câu trái ý, văn viết:', options: ['しかし', 'それでは', 'だから', 'ちょうど'], correct: 0, why: 'しかし = tuy nhiên.' },
        { q: 'Con chim **đang bay**: とりが ___ います。', options: ['とびて', 'とんで', 'とって', 'とんだ'], correct: 1, why: 'とびます → とんで.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b24-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: ôn cả cấp N5 — trợ từ, sáu thể động từ, bốn dạng của tính từ và danh từ, mẫu câu theo thể, cặp dễ nhầm',
  goal: 'Nhìn lại toàn bộ ngữ pháp N5 bằng bảy bảng, biết chỗ nào mình còn yếu và mở lại đúng bài.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 bảng ôn**: ① trợ từ ② sáu thể động từ ③ tính từ và danh từ ④ mẫu câu theo thể ⑤ nối câu ⑥ số đếm và giờ ngày ⑦ cặp dễ nhầm.',
        'Cách dùng: che cột nghĩa, tự nói; ô nào vấp thì mở lại **bài ghi ở cột cuối**.',
        'Không cần học lại từ đầu. Chỉ ôn chỗ vấp.',
      ],
    },

    /* ── Bảng 1 ── */
    { t: 'h', text: '① Trợ từ — một chữ, một việc' },
    {
      t: 'table',
      caption: 'Trợ từ N5',
      head: ['Trợ từ', 'Việc', 'Ví dụ', 'Bài'],
      rows: [
        ['は', 'chủ đề', 'わたし**は** ランです。', '1'],
        ['が', 'chủ ngữ, cái mới; すき, できます, ほしい', 'ねこ**が** います。{日本語|にほんご}**が** できます。', '10, 13, 18'],
        ['を', 'vật bị tác động; chỗ đi qua, rời khỏi', '{水|みず}**を** {飲|の}みます。{電車|でんしゃ}**を** おります。', '6, 16'],
        ['に', 'giờ; nơi có, nơi tới; người nhận', '{7時|しちじ}**に** おきます。{駅|えき}**に** つきます。', '4, 7, 10'],
        ['で', 'nơi làm việc gì; bằng gì', 'うち**で** {食|た}べます。バス**で** {行|い}きます。', '5, 6'],
        ['へ', 'hướng đi', '{国|くに}**へ** かえります。', '5'],
        ['と', 'cùng với; và', '{友|とも}だち**と** {行|い}きます。', '5'],
        ['も', 'cũng', 'わたし**も** {学生|がくせい}です。', '1'],
        ['の', 'của; danh từ + danh từ', '{日本語|にほんご}**の** {本|ほん}', '2'],
        ['から／まで', 'từ / tới', '{9時|くじ}**から** {5時|ごじ}**まで**', '4'],
        ['より', 'hơn', 'バス**より** はやいです。', '12'],
      ],
    },
    {
      t: 'note',
      title: 'Ba cặp hay sai nhất',
      items: [
        '**に ↔ で**: có, ở, tới → に (うち**に** います); làm việc gì đó → で (うち**で** べんきょうします).',
        '**は ↔ が**: hỏi だれ, {何|なん} làm chủ ngữ → が; phần tả trước danh từ → が (Bài 22).',
        '**を ↔ に** với tàu xe: lên → に のります; xuống → を おります (Bài 16).',
      ],
    },

    /* ── Bảng 2 ── */
    { t: 'h', text: '② Sáu thể của động từ' },
    {
      t: 'table',
      caption: 'Bảng chia — đọc to từng hàng',
      head: ['Nhóm', 'ます', 'て', 'ない', 'Từ điển', 'た'],
      rows: [
        ['I い', '{買|か}います', '{買|か}**って**', '{買|か}**わない**', '{買|か}**う**', '{買|か}**った**'],
        ['I ち', '{立|た}ちます', '{立|た}**って**', '{立|た}**たない**', '{立|た}**つ**', '{立|た}**った**'],
        ['I み', '{飲|の}みます', '{飲|の}**んで**', '{飲|の}**まない**', '{飲|の}**む**', '{飲|の}**んだ**'],
        ['I き', '{書|か}きます', '{書|か}**いて**', '{書|か}**かない**', '{書|か}**く**', '{書|か}**いた**'],
        ['I き *', '{行|い}きます', '{行|い}**って**', '{行|い}**かない**', '{行|い}**く**', '{行|い}**った**'],
        ['I し', '{話|はな}します', '{話|はな}**して**', '{話|はな}**さない**', '{話|はな}**す**', '{話|はな}**した**'],
        ['II', '{食|た}べます', '{食|た}べ**て**', '{食|た}べ**ない**', '{食|た}べ**る**', '{食|た}べ**た**'],
        ['III', 'します', '**して**', '**しない**', '**する**', '**した**'],
        ['III', '{来|き}ます', '{来|き}**て**', '{来|こ}**ない**', '{来|く}**る**', '{来|き}**た**'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Thể て học ở Bài 14, ない ở Bài 17, từ điển ở Bài 18, た ở Bài 19.',
        '**た** luôn giống **て**, đổi て→た, で→だ.',
        'Ngoại lệ phải thuộc: {行|い}きます → {行|い}**って**; あります → **ない**; います là nhóm II (いない).',
        '{来|き}ます đổi cách đọc: {来|き}ます (き) · {来|こ}ない (こ) · {来|く}る (く).',
      ],
    },

    /* ── Bảng 3 ── */
    { t: 'h', text: '③ Tính từ và danh từ — bốn dạng' },
    {
      t: 'table',
      caption: 'Lịch sự và thân mật',
      head: ['Loại', 'Hiện tại', 'Phủ định', 'Quá khứ', 'Quá khứ phủ định'],
      rows: [
        ['い', '{高|たか}い(です)', '{高|たか}くない(です)', '{高|たか}かった(です)', '{高|たか}くなかった(です)'],
        ['な', 'ひまです／だ', 'ひまじゃありません／じゃない', 'ひまでした／だった', 'ひまじゃありませんでした／じゃなかった'],
        ['Danh từ', '{雨|あめ}です／だ', '{雨|あめ}じゃありません／じゃない', '{雨|あめ}でした／だった', '{雨|あめ}じゃありませんでした／じゃなかった'],
        ['いい', 'いい(です)', '**よ**くない(です)', '**よ**かった(です)', '**よ**くなかった(です)'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'い: ～くて ・ な／N: ～で',
          vi: 'nối hai tính chất (Bài 16)',
          examples: [
            { en: 'このへやはひろくて、しずかです。', ro: 'Kono heya wa hirokute, shizuka desu.', vi: 'Phòng này rộng và yên tĩnh.' },
            { en: 'このまちはしずかで、きれいです。', ro: 'Kono machi wa shizuka de, kirei desu.', vi: 'Khu phố này yên tĩnh và đẹp.' },
          ],
        },
        {
          formula: 'い → く ・ な／N → に + なります',
          vi: 'trở nên (Bài 14, 19)',
          examples: [
            { en: 'さむくなりました。', ro: 'Samuku narimashita.', vi: 'Trời trở lạnh rồi.' },
            { en: '{上手|じょうず}になりました。', ro: 'Jōzu ni narimashita.', vi: 'Đã giỏi lên rồi.' },
          ],
        },
      ],
    },

    /* ── Bảng 4 ── */
    { t: 'h', text: '④ Mẫu câu xếp theo thể đứng trước' },
    {
      t: 'table',
      caption: 'Nhìn thể, nhớ mẫu',
      head: ['Trước mẫu', 'Mẫu', 'Nghĩa', 'Bài'],
      rows: [
        ['V ます bỏ ます', '～たいです · ～に {行|い}きます · ～ながら', 'muốn · đi để · vừa … vừa', '13, 23'],
        ['V て', '～ください · ～います · ～も いいです · ～は いけません · ～から', 'hãy · đang · được · cấm · rồi mới', '14–16'],
        ['V ない', '～で ください · ～なければ なりません · ～なくても いいです', 'đừng · phải · không cần', '17'],
        ['V る', '～ことが できます · ～ことです · ～まえに · ～よてい · ～と', 'biết, có thể · (sở thích) là · trước khi · dự định · hễ', '18, 22, 23'],
        ['V た', '～ことが あります · ～り ～り します · ～ほうが いいです · ～あとで', 'đã từng · lúc thì … · nên · sau khi', '19'],
        ['Thể thường', '～と おもいます · ～と {言|い}って いました · ～でしょう · N · ～とき', 'nghĩ là · nói là · có lẽ · bổ nghĩa · khi', '21–23'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo',
      items: [
        'Ở đề thi, nhìn **chỗ ngay sau ô trống**: thấy ください → て hoặc ないで; thấy ことが → る (できます) hoặc た (あります); thấy ながら → bỏ ます.',
        'なければ đi từ thể ない: {食|た}べ**なければ** なりません.',
      ],
    },

    /* ── Bảng 5 ── */
    { t: 'h', text: '⑤ Nối câu' },
    {
      t: 'table',
      caption: 'Từ nối và mẫu nối',
      head: ['Ý', 'Trong một câu', 'Đầu câu mới', 'Ví dụ'],
      rows: [
        ['vì … nên', '～から', 'だから', '{雨|あめ}だ**から**、{行|い}きません。'],
        ['nhưng', '～が ／ ～けど', 'でも ／ しかし', '{高|たか}いです**が**、おいしいです。'],
        ['rồi', '～て', 'それから ／ そして', 'おきて、かおを あらいます。'],
        ['khi', '～とき', '—', 'ひまな**とき**、{本|ほん}を {読|よ}みます。'],
        ['hễ', '～と', '—', 'おす**と**、あきます。'],
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{雨|あめ}だから、うちにいます。', ro: 'Ame da kara, uchi ni imasu.', vi: 'Vì trời mưa nên tôi ở nhà.' },
        { en: '{高|たか}いですが、おいしいです。', ro: 'Takai desu ga, oishii desu.', vi: 'Đắt nhưng ngon.' },
        { en: 'あさおきて、かおをあらいます。', ro: 'Asa okite, kao o araimasu.', vi: 'Sáng dậy tôi rửa mặt.' },
      ],
    },
    {
      t: 'note',
      title: 'Ghi lại',
      items: [
        'から: lý do đứng **trước**. Danh từ và な ở thể thường cần **だ**: {雨|あめ}**だ**から.',
        'けど thân mật hơn が. しかし chủ yếu dùng khi viết.',
      ],
    },

    /* ── Bảng 6 ── */
    { t: 'h', text: '⑥ Số đếm, giờ và ngày — chỗ đọc đặc biệt' },
    {
      t: 'table',
      caption: 'Những chỗ đọc khác thường',
      head: ['Loại', 'Phải thuộc'],
      rows: [
        ['Giờ', '{4時|よじ} よじ · {7時|しちじ} しちじ · {9時|くじ} くじ · {半|はん} はん'],
        ['Phút', '1分 いっぷん · 3分 さんぷん · 4分 よんぷん · 6分 ろっぷん · 8分 はっぷん · {10分|じゅっぷん} じゅっぷん'],
        ['Ngày', '{1日|ついたち} ついたち · {2日|ふつか} ふつか · {3日|みっか} みっか · {4日|よっか} よっか · {5日|いつか} いつか · {6日|むいか} むいか · 7日 なのか · {8日|ようか} ようか · 9日 ここのか · {10日|とおか} とおか · {20日|はつか} はつか'],
        ['Người', '1人 ひとり · 2人 ふたり · {4人|よにん} よにん'],
        ['Đồ vật', '{一|ひと}つ · {二|ふた}つ · {三|みっ}つ · {四|よっ}つ · {五|いつ}つ · {六|むっ}つ · {七|なな}つ · {八|やっ}つ · {九|ここの}つ · {十|とお}'],
        ['Tiền, số lớn', '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく · 3000 さんぜん · 8000 はっせん'],
        ['Tuổi', '20さい はたち'],
      ],
    },
    {
      t: 'note',
      title: 'Ghi lại',
      items: [
        'Ngày 1 đến 10, ngày 20 là thuần Nhật; còn lại số + にち. Ngày 14 và 24: じゅう**よっか**, にじゅう**よっか**.',
        'Ở phần nghe, giờ và ngày hay bị **đổi giữa chừng**: ghi cả hai, chờ câu chốt.',
      ],
    },

    /* ── Bảng 7 ── */
    { t: 'h', text: '⑦ Cặp dễ nhầm — chọn cho đúng' },
    {
      t: 'table',
      caption: 'Khác nhau ở đâu',
      head: ['Cặp', 'Khác nhau', 'Bài'],
      rows: [
        ['{食|た}べて います ↔ {食|た}べます', 'đang ăn ↔ (thường) ăn', '14'],
        ['{食|た}べてから ↔ {食|た}べる まえに', 'ăn xong rồi ↔ trước khi ăn', '16, 18'],
        ['までに ↔ まで', 'hạn chót ↔ kéo dài tới', '17'],
        ['{行|い}った ことが ある ↔ {行|い}きました', 'đã từng ↔ đã đi (lúc đó)', '19'],
        ['かえる とき ↔ かえった とき', 'chưa về ↔ đã về', '23'],
        ['～と (hễ) ↔ ～とき', 'kết quả luôn thế ↔ vào lúc', '23'],
        ['あげます ↔ くれます ↔ もらいます', 'cho đi ↔ cho mình ↔ nhận', '11'],
        ['あります ↔ います', 'vật ↔ người, con vật', '10'],
        ['しっています ↔ {分|わ}かります', 'có biết ↔ hiểu', '15'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp nhanh',
      lines: [
        { who: 'やまだ先生', role: 'c', text: '{日本|にほん}へ{行|い}ったことがありますか。', ro: 'Nihon e itta koto ga arimasu ka.', vi: 'Em đã từng đi Nhật chưa?' },
        { who: 'ラン', role: 'a', text: 'いいえ、ありません。{来年|らいねん}{行|い}くよていです。', ro: 'Iie, arimasen. Rainen iku yotei desu.', vi: 'Dạ chưa ạ. Sang năm em định đi.' },
        { who: 'やまだ先生', role: 'c', text: '{行|い}くまえに、{何|なに}をしなければなりませんか。', ro: 'Iku mae ni, nani o shinakereba narimasen ka.', vi: 'Trước khi đi em phải làm gì?' },
        { who: 'ラン', role: 'a', text: 'パスポートをつくらなければなりません。', ro: 'Pasupōto o tsukuranakereba narimasen.', vi: 'Em phải làm hộ chiếu ạ.' },
      ],
    },
    { t: 'rule', formula: 'Nhìn đuôi động từ trước, đoán mẫu sau', vi: 'Sai ở bảng nào, mở lại bài ghi ở cột cuối.' },
    { t: 'h', text: 'Luyện ngữ pháp tổng hợp' },
    {
      t: 'build',
      id: 'b24-np-ghep',
      title: 'Ghép câu — ôn cả khoá',
      items: [
        { vi: 'Tôi đã từng leo núi Phú Sĩ.', chips: ['ふじ{山|さん}に', 'のぼった', 'ことが', 'あります。', 'のぼる'], answer: ['ふじ{山|さん}に', 'のぼった', 'ことが', 'あります。'], ro: 'Fujisan ni nobotta koto ga arimasu.' },
        { vi: 'Không được chụp ảnh ở đây.', chips: ['ここで', 'しゃしんを', 'とっては', 'いけません。', 'とる'], answer: ['ここで', 'しゃしんを', 'とっては', 'いけません。'], ro: 'Koko de shashin o totte wa ikemasen.' },
        { vi: 'Tôi phải uống thuốc.', chips: ['くすりを', '{飲|の}まなければ', 'なりません。', '{飲|の}んでは'], answer: ['くすりを', '{飲|の}まなければ', 'なりません。'], ro: 'Kusuri o nomanakereba narimasen.' },
        { vi: 'Sở thích của tôi là nghe nhạc.', chips: ['わたしのしゅみは', 'おんがくを', '{聞|き}く', 'ことです。', '{聞|き}いた'], answer: ['わたしのしゅみは', 'おんがくを', '{聞|き}く', 'ことです。'], ro: 'Watashi no shumi wa ongaku o kiku koto desu.' },
        { vi: 'Nên ngủ sớm.', chips: ['はやく', 'ねた', 'ほうが', 'いいです。', 'ねて'], answer: ['はやく', 'ねた', 'ほうが', 'いいです。'], ro: 'Hayaku neta hō ga ii desu.' },
        { vi: 'Tôi nghĩ mai không mưa.', chips: ['あしたは', '{雨|あめ}が', 'ふらない', 'とおもいます。', 'ふりません'], answer: ['あしたは', '{雨|あめ}が', 'ふらない', 'とおもいます。'], ro: 'Ashita wa ame ga furanai to omoimasu.' },
        { vi: 'Đây là cuốn sách bạn tôi tặng.', chips: ['これは', '{友|とも}だちが', 'くれた', '{本|ほん}です。', 'くれました'], answer: ['これは', '{友|とも}だちが', 'くれた', '{本|ほん}です。'], ro: 'Kore wa tomodachi ga kureta hon desu.' },
        { vi: 'Tôi vừa xem ti vi vừa ăn cơm.', chips: ['テレビを', '{見|み}ながら', 'ごはんを', '{食|た}べます。', '{見|み}てから'], answer: ['テレビを', '{見|み}ながら', 'ごはんを', '{食|た}べます。'], ro: 'Terebi o minagara gohan o tabemasu.' },
        { vi: 'Bấm nút này là cửa mở.', chips: ['このボタンを', 'おすと、', 'ドアが', 'あきます。', 'おしたと、'], answer: ['このボタンを', 'おすと、', 'ドアが', 'あきます。'], ro: 'Kono botan o osu to, doa ga akimasu.' },
        { vi: 'Tiếng Nhật thú vị hơn tiếng Anh.', chips: ['{日本語|にほんご}は', 'えいご', 'より', 'おもしろいです。', 'から'], answer: ['{日本語|にほんご}は', 'えいご', 'より', 'おもしろいです。'], ro: 'Nihongo wa eigo yori omoshiroi desu.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b24-np-dien',
      title: 'Điền trợ từ hoặc dạng đúng',
      kind: 'fill',
      items: [
        { q: 'しんじゅく{駅|えき}で{電車|でんしゃ} ___ おります。', answers: ['を'], why: 'Xuống → を (Bài 16).' },
        { q: 'わたしはねこ ___ すきです。', answers: ['が'], why: 'すき đi với が (Bài 12).' },
        { q: 'あした{6時|ろくじ}に ___ なければなりません。（おきます）', answers: ['おき'], why: 'Bỏ ない của おきない (Bài 17).' },
        { q: '{日本|にほん}へ ___ ことがあります。（{行|い}きます）', answers: ['行った', 'いった'], why: 'Đã từng → た (Bài 19).' },
        { q: 'ここに{車|くるま}を ___ はいけません。（とめます）', answers: ['とめて'], why: 'Cấm → て (Bài 15).' },
        { q: 'このへやはひろ___、あかるいです。', answers: ['くて'], why: 'い → くて (Bài 16).' },
        { q: '{友|とも}だち ___ {会|あ}うやくそくがあります。', answers: ['と', 'に'], why: 'Gặp ai → と hoặc に (Bài 22).' },
        { q: 'ごはんを ___ まえに、{手|て}をあらいます。（{食|た}べます）', answers: ['食べる', 'たべる'], why: 'まえに + thể từ điển (Bài 18).' },
        { q: 'あの{人|ひと}は{先生|せんせい} ___ とおもいます。', answers: ['だ'], why: 'Danh từ + だと (Bài 21).' },
        { q: '{5時|ごじ} ___ レポートを{出|だ}してください。（hạn chót）', answers: ['までに'], why: 'Hạn chót → までに (Bài 17).' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-np-chon',
      title: 'Chọn câu đúng — cặp dễ nhầm',
      items: [
        { q: '"Anh Tanaka tặng tôi sách":', options: ['たなかさんが{本|ほん}をあげました。', 'たなかさんが{本|ほん}をくれました。', 'たなかさんが{本|ほん}をもらいました。', 'わたしが{本|ほん}をくれました。'], correct: 1, why: 'Cho mình → くれます (Bài 11).' },
        { q: '"Hôm nay không cần tới":', options: ['{今日|きょう}は{来|こ}ないでください。', '{今日|きょう}は{来|き}てはいけません。', '{今日|きょう}は{来|こ}なければなりません。', '{今日|きょう}は{来|こ}なくてもいいです。'], correct: 3, why: 'Không cần → なくてもいい (Bài 17).' },
        { q: '"Tôi biết chơi piano":', options: ['ピアノをひくことができます。', 'ピアノをひいたことがあります。', 'ピアノをひくことです。', 'ピアノをひいてもいいです。'], correct: 0, why: 'Khả năng → V る ことができます (Bài 18).' },
        { q: 'Trong công viên **có** nhiều trẻ con:', options: ['こうえんで{子|こ}どもがたくさんいます。', 'こうえんに{子|こ}どもがたくさんあります。', 'こうえんに{子|こ}どもがたくさんいます。', 'こうえんは{子|こ}どもにたくさんいます。'], correct: 2, why: 'Người → います, nơi có → に (Bài 10).' },
        { q: '"Hôm qua không lạnh":', options: ['きのうはさむくなかったです。', 'きのうはさむいでした。', 'きのうはさむくないでした。', 'きのうはさむかったです。'], correct: 0, why: 'い, quá khứ phủ định → くなかった (Bài 9).' },
        { q: '"Người đang đội mũ là ai?":', options: ['ぼうしをかぶっています{人|ひと}はだれですか。', 'ぼうしをかぶっている{人|ひと}はだれですか。', '{人|ひと}はぼうしをかぶってだれですか。', 'ぼうしをかぶりながら{人|ひと}はだれですか。'], correct: 1, why: 'Thể thường + danh từ (Bài 22).' },
        { q: '"Rẽ trái là có ga":', options: ['{左|ひだり}にまがるとき、{駅|えき}があります。', '{左|ひだり}にまがってから、{駅|えき}です。', '{左|ひだり}にまがると、{駅|えき}があります。', '{左|ひだり}にまがりながら、{駅|えき}です。'], correct: 2, why: 'Chỉ đường → V る と (Bài 23).' },
        { q: 'Câu nào **ĐÚNG**?', options: ['きれい{花|はな}ですね。', 'きれいの{花|はな}ですね。', 'きれく{花|はな}ですね。', 'きれいな{花|はな}ですね。'], correct: 3, why: 'Tính từ な + な + danh từ (Bài 8).' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b24-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: ôn hơn 100 chữ N5 theo nhóm — số, thời gian, người, nơi chốn, động từ, tính từ',
  goal: 'Nhìn chữ là nhớ nghĩa và một cách đọc, phân biệt các cặp gần giống nhau, viết lại 6 chữ hay sai.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        'Bảng dưới gom **105 chữ** đã học ở Bài 1–14 theo nhóm nghĩa.',
        'Che cột đọc, nhìn từ và đọc to. Vấp thì tô vàng, hôm sau đọc lại đúng những chữ đó.',
        'JLPT không công bố danh sách chữ chính thức. 105 chữ này là nhóm hay gặp ở N5.',
      ],
    },
    {
      t: 'table',
      caption: 'Số và tiền',
      head: ['Chữ', 'Từ mẫu', 'Hán Việt'],
      rows: [
        ['一 二 三 四 五', '{一|ひと}つ · {二|ふた}つ · {三人|さんにん} · {四|よっ}つ · {五|いつ}つ', 'NHẤT NHỊ TAM TỨ NGŨ'],
        ['六 七 八 九 十', '{六|むっ}つ · {七|なな}つ · {八|やっ}つ · {九|ここの}つ · {十|とお}', 'LỤC THẤT BÁT CỬU THẬP'],
        ['百 千 万 円', '{百|ひゃく} · {千|せん} · {一万円|いちまんえん}', 'BÁCH THIÊN VẠN VIÊN'],
      ],
    },
    {
      t: 'table',
      caption: 'Thời gian',
      head: ['Chữ', 'Từ mẫu', 'Hán Việt'],
      rows: [
        ['日 月 火 水 木 金 土', '{日曜日|にちようび} · {月|つき} · {火|ひ} · {水|みず} · {木|き} · {お金|おかね} · {土曜日|どようび}', 'NHẬT NGUYỆT HOẢ THUỶ MỘC KIM THỔ'],
        ['年 週 時 分 半', '{来年|らいねん} · {来週|らいしゅう} · {時間|じかん} · {10分|じゅっぷん} · {半分|はんぶん}', 'NIÊN CHU THÌ PHÂN BÁN'],
        ['今 毎 先 前 後 午 間', '{今日|きょう} · {毎日|まいにち} · {先週|せんしゅう} · {前|まえ} · {午後|ごご} · {間|あいだ}', 'KIM MỖI TIÊN TIỀN HẬU NGỌ GIAN'],
      ],
    },
    {
      t: 'table',
      caption: 'Người và cơ thể',
      head: ['Chữ', 'Từ mẫu', 'Hán Việt'],
      rows: [
        ['人 男 女 子 友', '{人|ひと} · {男|おとこ} · {女|おんな} · {子|こ}ども · {友|とも}だち', 'NHÂN NAM NỮ TỬ HỮU'],
        ['父 母 生 学 名', '{父|ちち} · {母|はは} · {学生|がくせい} · {名前|なまえ}', 'PHỤ MẪU SINH HỌC DANH'],
        ['手 目 耳 足 気 元', '{手|て} · {目|め} · {耳|みみ} · {足|あし} · {元気|げんき}', 'THỦ MỤC NHĨ TÚC KHÍ NGUYÊN'],
      ],
    },
    {
      t: 'table',
      caption: 'Nơi chốn và phương hướng',
      head: ['Chữ', 'Từ mẫu', 'Hán Việt'],
      rows: [
        ['上 下 左 右 中 外', '{上|うえ} · {下|した} · {左|ひだり} · {右|みぎ} · {中|なか} · {外|そと}', 'THƯỢNG HẠ TẢ HỮU TRUNG NGOẠI'],
        ['東 西 南 北 口', '{東京|とうきょう} · {西口|にしぐち} · {南口|みなみぐち} · {北口|きたぐち}', 'ĐÔNG TÂY NAM BẮC KHẨU'],
        ['国 店 駅 道 校 会 社', '{国|くに} · {店|みせ} · {駅|えき} · {道|みち} · {学校|がっこう} · {会社|かいしゃ}', 'QUỐC ĐIẾM DỊCH ĐẠO HIỆU HỘI XÃ'],
        ['山 川 天 空 雨 花 魚', '{山|やま} · {川|かわ} · {天気|てんき} · {空|そら} · {雨|あめ} · {花|はな} · {魚|さかな}', 'SƠN XUYÊN THIÊN KHÔNG VŨ HOA NGƯ'],
        ['本 車 電 物 語 何', '{本|ほん} · {車|くるま} · {電車|でんしゃ} · {食|た}べ{物|もの} · {日本語|にほんご} · {何|なに}', 'BẢN XA ĐIỆN VẬT NGỮ HÀ'],
      ],
    },
    {
      t: 'table',
      caption: 'Động từ và tính từ',
      head: ['Chữ', 'Từ mẫu', 'Hán Việt'],
      rows: [
        ['行 来 出 入 立 休', '{行|い}く · {来|く}る · {出|で}る · {入|はい}る · {立|た}つ · {休|やす}む', 'HÀNH LAI XUẤT NHẬP LẬP HƯU'],
        ['食 飲 見 聞 読 書', '{食|た}べる · {飲|の}む · {見|み}る · {聞|き}く · {読|よ}む · {書|か}く', 'THỰC ẨM KIẾN VĂN ĐỘC THƯ'],
        ['話 言 買', '{話|はな}す · {言|い}う · {買|か}う', 'THOẠI NGÔN MÃI'],
        ['大 小 高 安 新 古', '{大|おお}きい · {小|ちい}さい · {高|たか}い · {安|やす}い · {新|あたら}しい · {古|ふる}い', 'ĐẠI TIỂU CAO AN TÂN CỔ'],
        ['長 多 少 白', '{長|なが}い · {多|おお}い · {少|すく}ない · {白|しろ}い', 'TRƯỜNG ĐA THIỂU BẠCH'],
      ],
    },
    {
      t: 'note',
      title: 'Cặp dễ nhìn nhầm',
      items: [
        '**人** ↔ **入**: {人|ひと} nét trái dài hơn; 入 nét phải trùm lên.',
        '**日** ↔ **目** ↔ **白**: một gạch giữa, hai gạch giữa, một phẩy trên đầu.',
        '**大** ↔ **天**; **木** ↔ **本** ↔ **休**.',
        '**小** ↔ **少**; **午** ↔ **年**; **土** ↔ **上**.',
        '**聞** ↔ **間**: trong cửa có tai (nghe) hay mặt trời (khoảng giữa).',
        '**話** ↔ **語** ↔ **読**: cùng bộ 言, nhìn nửa bên phải.',
        '**母** ↔ **毎**: 毎 có thêm nét mái trên đầu.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 đã nhận mặt từ Bài 15 (chưa cần viết)',
      head: ['Nhóm', 'Chữ'],
      rows: [
        ['Động từ', '{使|つか}う · {止|と}まる · {起|お}きる · {作|つく}る · {着|き}る · {切|き}る · {待|ま}つ · {思|おも}う · {答|こた}える · {住|す}む · {売|う}る · {開|あ}く'],
        ['Danh từ, tính từ', '{病気|びょうき} · {運動|うんどう} · {楽|たの}しい · {お茶|おちゃ} · {急|きゅう}に · {旅行|りょこう} · {悪|わる}い · {意見|いけん} · {私|わたし} · {町|まち} · {風|かぜ}'],
      ],
    },
    {
      t: 'note',
      title: 'Cách ôn trước ngày thi',
      items: [
        'Mỗi ngày 20 chữ, đọc trong **từ ghép** chứ không đọc lẻ từng âm.',
        'Đề N5 không bắt viết tay, nhưng viết vài lần giúp phân biệt các cặp gần giống.',
        'Phần **もじ・ごい** hỏi hai chiều: thấy chữ chọn cách đọc, thấy kana chọn chữ.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b24-kj-doc',
      title: 'Đọc to — 12 câu trộn chữ cả khoá',
      note: 'Đọc cả câu không nhìn furigana. Vấp câu nào thì tra lại bảng ở trên.',
      items: [
        { text: '{毎日|まいにち}{電車|でんしゃ}で{学校|がっこう}へ{行|い}きます。', ro: 'Mainichi densha de gakkō e ikimasu.', vi: 'Ngày nào tôi cũng đi học bằng tàu điện.' },
        { text: '{父|ちち}は{会社|かいしゃ}を{休|やす}みました。', ro: 'Chichi wa kaisha o yasumimashita.', vi: 'Bố tôi nghỉ làm.' },
        { text: '{駅|えき}の{西口|にしぐち}で{会|あ}いましょう。', ro: 'Eki no nishiguchi de aimashō.', vi: 'Gặp nhau ở cửa tây nhà ga nhé.' },
        { text: 'この{店|みせ}は{安|やす}くて、{新|あたら}しいです。', ro: 'Kono mise wa yasukute, atarashii desu.', vi: 'Cửa hàng này rẻ và mới.' },
        { text: '{先週|せんしゅう}{友|とも}だちと{山|やま}へ{行|い}きました。', ro: 'Senshū tomodachi to yama e ikimashita.', vi: 'Tuần trước tôi đi núi với bạn.' },
        { text: '{母|はは}は{花|はな}を{買|か}って{来|き}ました。', ro: 'Haha wa hana o katte kimashita.', vi: 'Mẹ tôi mua hoa về.' },
        { text: '{水|みず}を{少|すこ}し{飲|の}んでください。', ro: 'Mizu o sukoshi nonde kudasai.', vi: 'Hãy uống một chút nước.' },
        { text: '{名前|なまえ}を{大|おお}きく{書|か}いてください。', ro: 'Namae o ōkiku kaite kudasai.', vi: 'Hãy viết tên thật to.' },
        { text: '{午後|ごご}{雨|あめ}がふると{言|い}っていました。', ro: 'Gogo ame ga furu to itte imashita.', vi: 'Người ta nói chiều sẽ mưa.' },
        { text: '{外国|がいこく}の{本|ほん}を{読|よ}んでいます。', ro: 'Gaikoku no hon o yonde imasu.', vi: 'Tôi đang đọc sách nước ngoài.' },
        { text: '{左手|ひだりて}に{高|たか}い{山|やま}が{見|み}えます。', ro: 'Hidarite ni takai yama ga miemasu.', vi: 'Phía tay trái thấy ngọn núi cao.' },
        { text: '{今年|ことし}{日本語|にほんご}を{話|はな}すことができました。', ro: 'Kotoshi Nihongo o hanasu koto ga dekimashita.', vi: 'Năm nay tôi đã nói được tiếng Nhật.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**新しい**', options: ['あたしい', 'あたらしい', 'たのしい', 'あらたしい'], correct: 1, why: '新 = あたら(しい).' },
        { q: '**今年**', options: ['こんねん', 'きょねん', 'ことし', 'いまとし'], correct: 2, why: 'Đọc đặc biệt: ことし.' },
        { q: '**入口**', options: ['いりぐち', 'でぐち', 'はいりくち', 'にゅうぐち'], correct: 0, why: '入 (いり) + 口 (ぐち).' },
        { q: '「水を **のみます**。」', options: ['食みます', '飯みます', '読みます', '飲みます'], correct: 3, why: '飲 bộ 食 + 欠.' },
        { q: '「**あいだ** に入ってください。」', options: ['聞', '間', '門', '問'], correct: 1, why: '間 trong cửa có 日.' },
        { q: '**少ない**', options: ['すくない', 'すこない', 'ちいない', 'おおない'], correct: 0, why: '少 + ない → すくない; 少し → すこし.' },
        { q: '「**まいにち** べんきょうします。」', options: ['母日', '海日', '毎目', '毎日'], correct: 3, why: '毎 + 日.' },
        { q: '**外** に出てください。', options: ['ほか', 'がい', 'そと', 'なか'], correct: 2, why: 'Đứng một mình: そと.' },
      ],
    },
    {
      t: 'write',
      id: 'b24-kj-viet',
      title: 'Tập viết lại 6 chữ hay sai',
      note: 'Viết 6 chữ: 週・飲・語・駅・聞・買. Chú ý 週 viết phần trong trước, bộ ⻌ sau cùng; 語 có 五 trên 口; 聞 viết khung 門 trước rồi tới 耳.',
      chars: ['週', '飲', '語', '駅', '聞', '買'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b24-nghe',
  kind: 'listening',
  title: 'Nghe: luyện bốn dạng nghe của đề N5',
  goal: 'Làm quen lại cả bốn dạng nghe, biết cách ghi nhanh và loại phương án trước khi vào đề thi thử.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**課題理解**: hỏi **làm gì, cái nào**. Câu hỏi đọc **trước** đoạn nghe: nhớ kỹ nó.',
        '**ポイント理解**: hỏi **một chi tiết** (vì sao, khi nào, ai).',
        '**発話表現**: nhìn tranh, chọn câu nên nói. **即時応答**: nghe một câu, chọn câu đáp.',
        'Mẹo chung: thông tin đầu tiên hay bị **đổi** sau でも, じゃ, ううん. Chờ câu chốt.',
      ],
    },
    {
      t: 'listen',
      id: 'b24-nghe-1',
      title: 'Bài nghe 1 — Mang gì đi? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mai Mike phải **mang** những gì?".',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: '{先生|せんせい}、あしたの{見学|けんがく}で、{何|なに}をもって{行|い}きますか。', ro: 'Sensei, ashita no kengaku de, nani o motte ikimasu ka.', vi: 'Thưa cô, mai đi tham quan em mang gì ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'おべんとうと{飲|の}みものをもって{来|き}てください。', ro: 'Obentō to nomimono o motte kite kudasai.', vi: 'Các em mang cơm hộp và đồ uống nhé.' },
        { who: 'マイク', voice: 'ja-nam', text: 'かさもひつようですか。', ro: 'Kasa mo hitsuyō desu ka.', vi: 'Có cần ô không ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{天気|てんき}よほうでは、はれだと{言|い}っていました。かさはいりません。', ro: 'Tenki yohō de wa, hare da to itte imashita. Kasa wa irimasen.', vi: 'Dự báo thời tiết nói trời nắng. Không cần ô.' },
        { who: 'マイク', voice: 'ja-nam', text: 'カメラは？', ro: 'Kamera wa?', vi: 'Còn máy ảnh ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'びじゅつかんの{中|なか}でしゃしんをとってはいけません。でも、にわでとることはできますよ。', ro: 'Bijutsukan no naka de shashin o totte wa ikemasen. Demo, niwa de toru koto wa dekimasu yo.', vi: 'Trong bảo tàng không được chụp ảnh. Nhưng chụp ở vườn thì được.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、カメラももって{行|い}きます。', ro: 'Ja, kamera mo motte ikimasu.', vi: 'Vậy em mang cả máy ảnh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mai Mike mang những gì?', options: ['Cơm hộp, đồ uống, cái ô', 'Cơm hộp, đồ uống, máy ảnh', 'Cơm hộp, máy ảnh, cái ô', 'Chỉ có cơm hộp thôi'], correct: 1, why: 'じゃ、カメラももって{行|い}きます. Ô thì không cần.' },
        { q: 'Vì sao không cần ô?', options: ['Vì đi xe buýt', 'Vì cô mang rồi', 'Vì trời nắng', 'Vì ở trong nhà'], correct: 2, why: 'はれだと{言|い}っていました.' },
        { q: 'Chụp ảnh ở đâu được?', options: ['Trong bảo tàng', 'Ở đâu cũng được', 'Không ở đâu cả', 'Ở vườn'], correct: 3, why: 'にわでとることはできますよ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-nghe-2',
      title: 'Bài nghe 2 — Vì sao tới muộn? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "**Vì sao** Kim tới muộn?". Có hai lý do bị phủ định trước lý do đúng.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キム、おそいよ。{電車|でんしゃ}がおくれたの？', ro: 'Kimu, osoi yo. Densha ga okureta no?', vi: 'Kim, muộn thế. Tàu trễ à?' },
        { who: 'キム', voice: 'ja-nu', text: 'ううん、{電車|でんしゃ}はだいじょうぶだった。', ro: 'Uun, densha wa daijōbu datta.', vi: 'Không, tàu thì ổn.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、おきる{時間|じかん}がおそかったの？', ro: 'Ja, okiru jikan ga osokatta no?', vi: 'Thế dậy muộn à?' },
        { who: 'キム', voice: 'ja-nu', text: 'ううん、{6時|ろくじ}におきたよ。でも、{駅|えき}でさいふがないと{分|わ}かって、うちにもどった。', ro: 'Uun, rokuji ni okita yo. Demo, eki de saifu ga nai to wakatte, uchi ni modotta.', vi: 'Không, tớ dậy lúc 6 giờ mà. Nhưng ra ga thì biết là không có ví nên quay về nhà.' },
        { who: 'たなか', voice: 'ja-nam', text: 'さいふはあった？', ro: 'Saifu wa atta?', vi: 'Có ví không?' },
        { who: 'キム', voice: 'ja-nu', text: 'うん。テーブルの{上|うえ}にあった。ごめんね。', ro: 'Un. Tēburu no ue ni atta. Gomen ne.', vi: 'Có. Ở trên bàn. Xin lỗi nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Vì sao Kim tới muộn?', options: ['Tàu bị trễ', 'Dậy quá muộn', 'Lạc đường', 'Quay về lấy ví'], correct: 3, why: 'さいふがないと{分|わ}かって、うちにもどった.' },
        { q: 'Kim dậy lúc mấy giờ?', options: ['7 giờ', '6 giờ', '8 giờ', 'Không nói'], correct: 1, why: '{6時|ろくじ}におきたよ.' },
        { q: 'Ví ở đâu?', options: ['Ở ga', 'Trên tàu', 'Trên bàn', 'Trong cặp'], correct: 2, why: 'テーブルの{上|うえ}にあった.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-nghe-3',
      title: 'Bài nghe 3 — Đặt bàn (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Đặt **thứ mấy, mấy giờ, mấy người**?". Cả ba chi tiết đều bị đổi.',
      lines: [
        { who: 'てんいん', voice: 'ja-nam', text: 'はい、レストランさくらです。', ro: 'Hai, resutoran Sakura desu.', vi: 'Vâng, nhà hàng Sakura xin nghe.' },
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、どようびの{7時|しちじ}に、{4人|よにん}でよやくしたいですが。', ro: 'Sumimasen, doyōbi no shichiji ni, yonin de yoyaku shitai desu ga.', vi: 'Xin lỗi, tôi muốn đặt bàn 4 người lúc 7 giờ thứ Bảy.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'どようびの{7時|しちじ}はもういっぱいです。{8時|はちじ}はいかがですか。', ro: 'Doyōbi no shichiji wa mō ippai desu. Hachiji wa ikaga desu ka.', vi: '7 giờ thứ Bảy kín chỗ rồi ạ. 8 giờ thì sao ạ?' },
        { who: 'ラン', voice: 'ja-nu', text: '{8時|はちじ}は{少|すこ}しおそいですね。にちようびの{7時|しちじ}はどうですか。', ro: 'Hachiji wa sukoshi osoi desu ne. Nichiyōbi no shichiji wa dō desu ka.', vi: '8 giờ thì hơi muộn. 7 giờ Chủ nhật thì sao ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: 'にちようびはだいじょうぶです。{4人|よにん}ですね。', ro: 'Nichiyōbi wa daijōbu desu. Yonin desu ne.', vi: 'Chủ nhật thì được ạ. Bốn người đúng không ạ?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あ、{一人|ひとり}{来|く}ることができないと{言|い}っていましたから、{3人|さんにん}でおねがいします。', ro: 'A, hitori kuru koto ga dekinai to itte imashita kara, sannin de onegaishimasu.', vi: 'À, có một người nói là không tới được nên cho tôi 3 người.' },
        { who: 'てんいん', voice: 'ja-nam', text: '{分|わ}かりました。お{名前|なまえ}をおねがいします。', ro: 'Wakarimashita. Onamae o onegaishimasu.', vi: 'Vâng ạ. Cho tôi xin tên.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Lan đặt bàn vào lúc nào?', options: ['7 giờ thứ Bảy', '8 giờ thứ Bảy', '8 giờ Chủ nhật', '7 giờ Chủ nhật'], correct: 3, why: 'にちようびの{7時|しちじ}はどうですか → だいじょうぶです.' },
        { q: 'Đặt cho mấy người?', options: ['4 người', '5 người', '3 người', '2 người'], correct: 2, why: '{3人|さんにん}でおねがいします.' },
        { q: 'Vì sao không đặt 8 giờ thứ Bảy?', options: ['Vì hơi muộn', 'Vì kín chỗ', 'Vì đắt', 'Vì quán nghỉ'], correct: 0, why: '{8時|はちじ}は{少|すこ}しおそいですね.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、ここにすわってもいいですか。', ro: 'Sumimasen, koko ni suwatte mo ii desu ka.', vi: '(Muốn ngồi vào chỗ trống) Xin lỗi, tôi ngồi đây được không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'もういちどゆっくり{言|い}ってください。', ro: 'Mō ichido yukkuri itte kudasai.', vi: '(Chưa nghe rõ) Xin nói lại chậm một lần nữa ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'にもつがおもいですね。もちましょうか。', ro: 'Nimotsu ga omoi desu ne. Mochimashō ka.', vi: '(Thấy người khác xách nặng) Hành lý nặng nhỉ. Tôi xách giúp nhé?' },
        { who: 'たなか', voice: 'ja-nam', text: 'おそくなって、すみません。', ro: 'Osoku natte, sumimasen.', vi: '(Tới muộn) Xin lỗi vì tới muộn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Bạn chưa nghe rõ lời người Nhật:', options: ['もう{言|い}わなくてもいいです。', 'もういちどゆっくり{言|い}ってください。', 'ゆっくり{言|い}ったことがあります。'], correct: 1, why: 'Xin nói lại chậm.' },
        { q: 'Bạn thấy bà cụ xách túi nặng:', options: ['もってください。', 'もってはいけません。', 'もちましょうか。'], correct: 2, why: 'Đề nghị giúp → ましょうか.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'しゅくだいはもう{出|だ}しましたか。', ro: 'Shukudai wa mō dashimashita ka.', vi: 'Em nộp bài tập chưa?' },
        { who: 'マイク', voice: 'ja-nam', text: 'すみません、まだです。', ro: 'Sumimasen, mada desu.', vi: 'Em xin lỗi, chưa ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'いっしょにおちゃを{飲|の}みませんか。', ro: 'Isshoni ocha o nomimasen ka.', vi: 'Cùng uống trà không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。{飲|の}みましょう。', ro: 'Ii desu ne. Nomimashō.', vi: 'Hay quá ạ. Uống thôi.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'ふくろはひつようですか。', ro: 'Fukuro wa hitsuyō desu ka.', vi: 'Quý khách cần túi không ạ?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、だいじょうぶです。', ro: 'Iie, daijōbu desu.', vi: 'Không, được rồi ạ.' },
        { who: 'たなか', voice: 'ja-nam', text: 'このえいが、{見|み}た？', ro: 'Kono eiga, mita?', vi: 'Xem phim này chưa?' },
        { who: 'キム', voice: 'ja-nu', text: 'うん、{先週|せんしゅう}{見|み}たよ。', ro: 'Un, senshū mita yo.', vi: 'Ừ, tuần trước tớ xem rồi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「もうひるごはんを{食|た}べましたか。」', options: ['いいえ、もうです。', 'いいえ、まだです。', 'はい、{食|た}べません。'], correct: 1, why: 'Chưa → まだです.' },
        { q: '「いっしょにかえりませんか。」', options: ['ええ、かえりましょう。', 'ええ、かえりました。', 'いいえ、かえりますか。'], correct: 0, why: 'Nhận lời rủ → ましょう.' },
        { q: '「たんじょうびはいつですか。」', options: ['20さいです。', '6かいです。', '{6月|ろくがつ}{20日|はつか}です。'], correct: 2, why: 'いつ → ngày tháng. {20日|はつか} = はつか.' },
        { q: '「どうして{休|やす}みましたか。」', options: ['きのう{休|やす}みました。', 'びょういんで{休|やす}みます。', 'ねつがあったからです。'], correct: 2, why: 'どうして → ～からです.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b24-noi',
  kind: 'speaking',
  title: 'Nói: tự giới thiệu hai phút — dùng hết những gì đã học',
  goal: 'Đọc trôi 12 câu của cả khoá, rồi tự nói liền hai phút về bản thân theo khung có sẵn.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      items: [
        'Đề JLPT **không có phần nói**. Mục này để bạn dùng được những gì đã học ngoài đời.',
        '**12 câu phát âm** lấy từ các mẫu chính của Bài 1–23, cũng là danh sách câu khi 📞 gọi **CuongMini**.',
        'Khung **bài nói hai phút**: tên → quê → công việc, học tập → sở thích → đã từng làm → dự định.',
        'Ghi âm, nghe lại, sửa một lỗi rồi ghi lần hai.',
      ],
    },
    {
      t: 'phatam',
      id: 'b24-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu cả khoá',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Câu nào dưới mức đạt thì mở lại bài gốc.',
      items: [
        { text: 'はじめまして。', ipa: 'hajimemashite', vi: 'Rất vui được gặp bạn.' },
        { text: 'これをください。', ipa: 'kore o kudasai', vi: 'Cho tôi cái này.' },
        { text: '{駅|えき}はどこですか。', ipa: 'eki wa doko desu ka', vi: 'Ga ở đâu ạ?' },
        { text: '{日本|にほん}へ{行|い}きたいです。', ipa: 'nihon e ikitai desu', vi: 'Tôi muốn đi Nhật.' },
        { text: 'しゃしんをとってもいいですか。', ipa: 'shashin o totte mo ii desu ka', vi: 'Tôi chụp ảnh được không?' },
        { text: 'くすりを{飲|の}まなければなりません。', ipa: 'kusuri o nomanakereba narimasen', vi: 'Tôi phải uống thuốc.' },
        { text: 'しゅみは{本|ほん}を{読|よ}むことです。', ipa: 'shumi wa hon o yomu koto desu', vi: 'Sở thích của tôi là đọc sách.' },
        { text: 'すしを{食|た}べたことがあります。', ipa: 'sushi o tabeta koto ga arimasu', vi: 'Tôi đã từng ăn sushi.' },
        { text: '{日本語|にほんご}はおもしろいとおもいます。', ipa: 'nihongo wa omoshiroi to omoimasu', vi: 'Tôi nghĩ tiếng Nhật thú vị.' },
        { text: 'わたしがすんでいるまちはしずかです。', ipa: 'watashi ga sunde iru machi wa shizuka desu', vi: 'Khu phố tôi sống yên tĩnh.' },
        { text: 'ひまなとき、おんがくを{聞|き}きます。', ipa: 'himana toki, ongaku o kikimasu', vi: 'Khi rảnh tôi nghe nhạc.' },
        { text: '{毎日|まいにち}べんきょうすると、{上手|じょうず}になります。', ipa: 'mainichi benkyō suru to, jōzu ni narimasu', vi: 'Ngày nào cũng học là giỏi lên.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm: năm lỗi cần sửa trước khi qua N4',
      items: [
        '**Trường âm**: おばさん ↔ おばあさん, ここ ↔ こうこう.',
        '**Âm ngắt っ**: きて ↔ きって, かた ↔ かった.',
        '**つ** không thành "chư" hay "xư"; **す** cuối câu gần như câm: です → des.',
        '**ら り る れ ろ**: nhẹ, giữa l và r, không rung.',
        '**ん** đủ một nhịp: こんにちは là năm nhịp.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: bài nói hai phút của Lan',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'じぶんについて{話|はな}してください。', ro: 'Jibun ni tsuite hanashite kudasai.', vi: 'Hãy nói về bản thân bạn.' },
        { who: 'Thí sinh', role: 'candidate', text: 'はじめまして。わたしはランです。ベトナムのハノイから{来|き}ました。', ro: 'Hajimemashite. Watashi wa Ran desu. Betonamu no Hanoi kara kimashita.', vi: 'Xin chào. Em là Lan. Em tới từ Hà Nội, Việt Nam.' },
        { who: 'Thí sinh', role: 'candidate', text: '{今|いま}は{東京|とうきょう}にすんでいて、{日本語|にほんご}の{学校|がっこう}でべんきょうしています。', ro: 'Ima wa Tōkyō ni sunde ite, Nihongo no gakkō de benkyō shite imasu.', vi: 'Hiện em sống ở Tokyo và đang học ở trường tiếng Nhật.' },
        { who: 'Thí sinh', role: 'candidate', text: 'しゅみはりょうりをつくることです。ひまなとき、おんがくを{聞|き}きながらつくります。', ro: 'Shumi wa ryōri o tsukuru koto desu. Himana toki, ongaku o kikinagara tsukurimasu.', vi: 'Sở thích của em là nấu ăn. Khi rảnh em vừa nghe nhạc vừa nấu.' },
        { who: 'Thí sinh', role: 'candidate', text: 'まだふじ{山|さん}にのぼったことがありません。{来年|らいねん}のなつ、{友|とも}だちとのぼりたいです。', ro: 'Mada Fujisan ni nobotta koto ga arimasen. Rainen no natsu, tomodachi to noboritai desu.', vi: 'Em chưa từng leo núi Phú Sĩ. Mùa hè sang năm em muốn leo cùng bạn.' },
        { who: 'Thí sinh', role: 'candidate', text: '{日本語|にほんご}はむずかしいですが、おもしろいとおもいます。これからもがんばります。', ro: 'Nihongo wa muzukashii desu ga, omoshiroi to omoimasu. Korekara mo ganbarimasu.', vi: 'Tiếng Nhật khó nhưng em thấy thú vị. Em sẽ tiếp tục cố gắng.' },
        { who: 'Giám khảo', role: 'examiner', text: 'とてもよく{分|わ}かりました。{上手|じょうず}ですね。', ro: 'Totemo yoku wakarimashita. Jōzu desu ne.', vi: 'Tôi nghe rất rõ. Bạn nói giỏi đấy.' },
      ],
    },
    {
      t: 'note',
      title: 'Khung bài nói — thay phần của bạn',
      items: [
        '**1. Tên, quê**: わたしは…です。…から{来|き}ました.',
        '**2. Hiện tại**: {今|いま}は…にすんでいて、…ています.',
        '**3. Sở thích**: しゅみは…ことです。ひまなとき、….',
        '**4. Đã từng / chưa từng**: …たことがあります／ありません.',
        '**5. Dự định**: {来年|らいねん}、…たいです／…よていです.',
        '**6. Câu kết**: {日本語|にほんご}は…とおもいます。これからもがんばります.',
      ],
    },
    {
      t: 'speak',
      id: 'b24-noi-ghi-am',
      part: '1',
      questions: [
        'じぶんに ついて はなして ください。',
        'どうして にほんごを べんきょうして いますか。',
        'にほんで なにを したい ですか。',
        'いま までで、いちばん たのしかった りょこうは どこ ですか。',
        'すんで いる まちは どんな まち ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b24-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 24 — dịch trộn cả khoá, ghép câu, đọc hiểu',
  goal: 'Viết được 12 câu dùng 12 mẫu khác nhau của cấp N5 và đọc hiểu một bài dài bốn đoạn.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu, mỗi câu một mẫu khác nhau. Lời giải ghi **(Bài N)**.',
        '**Trắc nghiệm** 12 câu trộn, **ghép câu** 6 câu.',
        '**Đọc hiểu** bốn đoạn: thư Lan gửi cô giáo cũ.',
      ],
    },
    {
      t: 'quiz',
      id: 'b24-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'Ôn cả khoá: mỗi câu một mẫu',
      items: [
        { q: 'Tôi muốn mua giày mới.', answers: ans('{新|あたら}しいくつが{買|か}いたいです。', '{新|あたら}しいくつを{買|か}いたいです。', 'わたしは{新|あたら}しいくつが{買|か}いたいです。', 'わたしは{新|あたら}しいくつを{買|か}いたいです。'), hint: '新しい, くつ, 買います', why: '(Bài 13) V ます + たい.' },
        { q: 'Tiếng Nhật thú vị hơn tiếng Anh.', answers: ans('{日本語|にほんご}はえいごよりおもしろいです。', '{日本語|にほんご}のほうがえいごよりおもしろいです。', 'えいごより{日本語|にほんご}のほうがおもしろいです。'), hint: 'より', why: '(Bài 12) So sánh hơn.' },
        { q: 'Tôi chụp ảnh ở đây được không?', answers: ans('ここでしゃしんをとってもいいですか。'), hint: 'しゃしん, とります', why: '(Bài 15) Xin phép.' },
        { q: 'Tôi phải về trước 9 giờ.', answers: ans('{9時|くじ}までにかえらなければなりません。', 'わたしは{9時|くじ}までにかえらなければなりません。', '{9時|くじ}までにうちへかえらなければなりません。'), hint: '9時, までに, かえります', why: '(Bài 17) Hạn chót + phải.' },
        { q: 'Sở thích của tôi là xem phim.', answers: ans('わたしのしゅみはえいがを{見|み}ることです。', 'しゅみはえいがを{見|み}ることです。'), hint: 'しゅみ, えいが', why: '(Bài 18) V る + ことです.' },
        { q: 'Tôi chưa từng ăn sushi.', answers: ans('すしを{食|た}べたことがありません。', 'わたしはすしを{食|た}べたことがありません。', 'まだすしを{食|た}べたことがありません。'), hint: 'すし', why: '(Bài 19) V た + ことがありません.' },
        { q: 'Ngày nghỉ tôi đọc sách, đi dạo (…).', answers: ans('{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだり、さんぽしたりします。', '{休|やす}みの{日|ひ}、{本|ほん}を{読|よ}んだり、さんぽしたりします。', '{休|やす}みの{日|ひ}に{本|ほん}を{読|よ}んだり、さんぽしたりします。', '{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだりさんぽしたりします。'), hint: '読みます, さんぽします', why: '(Bài 19) たり…たりします.' },
        { q: 'Tôi nghĩ cô ấy là giáo viên. (かのじょ)', answers: ans('かのじょは{先生|せんせい}だとおもいます。', 'わたしはかのじょは{先生|せんせい}だとおもいます。'), hint: 'かのじょ, 先生', why: '(Bài 21) Danh từ + だと.' },
        { q: 'Đây là món mẹ tôi nấu.', answers: ans('これは{母|はは}がつくったりょうりです。', 'これはわたしの{母|はは}がつくったりょうりです。'), hint: '母, りょうり', why: '(Bài 22) {母|はは}**が**.' },
        { q: 'Rẽ phải là có ga.', answers: ans('{右|みぎ}にまがると、{駅|えき}があります。', '{右|みぎ}へまがると、{駅|えき}があります。', '{右|みぎ}にまがると{駅|えき}があります。'), hint: '右, まがります, 駅', why: '(Bài 23) V る + と.' },
        { q: 'Trước khi ngủ tôi đánh răng.', answers: ans('ねるまえに、はみがきします。', 'ねるまえに、はをみがきます。', 'ねるまえに、はみがきをします。', 'ねるまえにはみがきします。'), hint: 'ねます, はみがきします', why: '(Bài 18) V る + まえに.' },
        { q: 'Vì mệt nên tôi muốn nghỉ.', answers: ans('つかれたから、{休|やす}みたいです。', 'つかれましたから、{休|やす}みたいです。', 'つかれていますから、{休|やす}みたいです。', 'つかれているから、{休|やす}みたいです。'), hint: 'つかれます, 休みます', why: '(Bài 9, 19) Lý do + から.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'テーブルにおさらを ___ ください。', options: ['ならんで', 'わたって', 'さして', 'ならべて'], correct: 3, why: '(Bài 24) Bày ra → ならべます.' },
        { q: 'このおちゃは ___ です。あついのをください。', options: ['ぬるい', 'ふとい', 'まるい', 'きいろい'], correct: 0, why: '(Bài 24) Nguội → ぬるい.' },
        { q: 'わたしはいもうとに{本|ほん}を ___。', options: ['くれました', 'とりました', 'あげました', 'なりました'], correct: 2, why: '(Bài 11) Cho người khác → あげます.' },
        { q: 'きのうは{何|なに}も ___。', options: ['{食|た}べました', '{食|た}べませんでした', '{食|た}べます', '{食|た}べましょう'], correct: 1, why: '(Bài 6) {何|なに}も + phủ định.' },
        { q: 'ビールを ___ {飲|の}みましたか。「{二本|にほん}です。」', options: ['{何|なん}まい', '{何|なん}さつ', '{何人|なんにん}', '{何本|なんぼん}'], correct: 3, why: '(Bài 11) Vật dài → {本|ほん}.' },
        { q: '{日|ひ}が ___ なりました。', options: ['{長|なが}いに', '{長|なが}いく', '{長|なが}く', '{長|なが}くて'], correct: 2, why: '(Bài 14) い → くなります.' },
        { q: 'このもんだいはむずかしくて、___。', options: ['{分|わ}かってください', '{分|わ}かりましょう', '{分|わ}かりたり', '{分|わ}かりません'], correct: 3, why: '(Bài 16) Vì khó nên không hiểu.' },
        { q: 'すみません、もう{少|すこ}し ___ {話|はな}してください。', options: ['ゆっくり', 'しずかな', 'はやい', 'たいてい'], correct: 0, why: 'Nói chậm lại → ゆっくり.' },
        { q: '{日本|にほん}に{来|き}て ___、{日本語|にほんご}をべんきょうしました。', options: ['まえに', 'ながら', 'から', 'までに'], correct: 2, why: '(Bài 16) Sau khi tới → てから.' },
        { q: '{先生|せんせい}はあした{休|やす}む ___ {言|い}っていました。', options: ['を', 'と', 'が', 'に'], correct: 1, why: '(Bài 21) Nội dung + と.' },
        { q: '___ {人|ひと}がマイクさんですか。', options: ['どれ', 'どの', 'どう', 'どこ'], correct: 1, why: '(Bài 22) どの + danh từ.' },
        { q: 'かさを ___ ながらあるきます。', options: ['さし', 'さす', 'さして', 'さした'], correct: 0, why: '(Bài 23) Bỏ ます + ながら.' },
      ],
    },
    {
      t: 'build',
      id: 'b24-bt-ghep',
      title: 'Ghép câu — câu dài',
      items: [
        { vi: 'Tôi muốn đi quán bạn tôi đang làm.', chips: ['{友|とも}だちが', 'はたらいている', '{店|みせ}に', '{行|い}きたい', 'です。', 'はたらきます'], answer: ['{友|とも}だちが', 'はたらいている', '{店|みせ}に', '{行|い}きたい', 'です。'], ro: 'Tomodachi ga hataraite iru mise ni ikitai desu.' },
        { vi: 'Vì sốt nên tôi không phải đi học.', chips: ['ねつが', 'あるから、', '{学校|がっこう}に', '{行|い}かなくても', 'いいです。', '{行|い}っては'], answer: ['ねつが', 'あるから、', '{学校|がっこう}に', '{行|い}かなくても', 'いいです。'], ro: 'Netsu ga aru kara, gakkō ni ikanakute mo ii desu.' },
        { vi: 'Kim nói là đã từng đi Kyoto.', chips: ['キムさんは', '{京都|きょうと}へ', '{行|い}ったことが', 'あると', '{言|い}っていました。', 'ありますを'], answer: ['キムさんは', '{京都|きょうと}へ', '{行|い}ったことが', 'あると', '{言|い}っていました。'], ro: 'Kimu-san wa Kyōto e itta koto ga aru to itte imashita.' },
        { vi: 'Trước khi đi tôi phải mua vé.', chips: ['{行|い}く', 'まえに、', 'きっぷを', '{買|か}わなければ', 'なりません。', '{行|い}った'], answer: ['{行|い}く', 'まえに、', 'きっぷを', '{買|か}わなければ', 'なりません。'], ro: 'Iku mae ni, kippu o kawanakereba narimasen.' },
        { vi: 'Cứ tới mùa đông là tuyết rơi nhiều.', chips: ['ふゆに', 'なると、', 'ゆきが', 'たくさん', 'ふります。', 'なったと、'], answer: ['ふゆに', 'なると、', 'ゆきが', 'たくさん', 'ふります。'], ro: 'Fuyu ni naru to, yuki ga takusan furimasu.' },
        { vi: 'Tôi nghĩ nên nghỉ một chút.', chips: ['{少|すこ}し', '{休|やす}んだ', 'ほうが', 'いいと', 'おもいます。', '{休|やす}む'], answer: ['{少|すこ}し', '{休|やす}んだ', 'ほうが', 'いいと', 'おもいます。'], ro: 'Sukoshi yasunda hō ga ii to omoimasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — {先生|せんせい}へのてがみ (Thư gửi cô giáo)',
      intro: 'Lan viết cho cô giáo dạy tiếng Nhật đầu tiên của mình ở Hà Nội. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: '{先生|せんせい}、{お元気|おげんき}ですか。わたしは{元気|げんき}です。{日本|にほん}に{来|き}てから、もう{一年|いちねん}になりました。はじめは{日本語|にほんご}が{分|わ}からなくて、{毎日|まいにち}たいへんでした。{店|みせ}で{何|なに}も{言|い}うことができなくて、うちでないたこともあります。' },
        { label: '2', text: 'でも、{今|いま}はだいぶ{上手|じょうず}になりました。{先生|せんせい}がくれたノートを{今|いま}もつかっています。{分|わ}からないことばがあるとき、そのノートに{書|か}いて、ねるまえに{読|よ}みます。' },
        { label: '3', text: '{先週|せんしゅう}、N5のしけんをうけました。{読|よ}むもんだいはかんたんでしたが、{聞|き}くもんだいは{少|すこ}しむずかしかったです。たぶんだいじょうぶだとおもいます。' },
        { label: '4', text: '{来月|らいげつ}、一しゅうかんベトナムへかえるよていです。{先生|せんせい}に{会|あ}って、{日本|にほん}のおかしをわたしたいです。{先生|せんせい}のつごうがいい{日|ひ}をおしえてください。ラン' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Cô ơi, cô có khoẻ không ạ? Em khoẻ. Em sang Nhật đã được một năm rồi. Lúc đầu em không hiểu tiếng Nhật nên ngày nào cũng vất vả. Có lần ở cửa hàng em không nói được gì, về nhà em đã khóc.',
        '**2**: Nhưng giờ em khá hơn nhiều rồi. Em vẫn đang dùng quyển vở cô tặng. Khi có từ không hiểu, em viết vào vở đó rồi đọc lại trước khi ngủ.',
        '**3**: Tuần trước em đã thi N5. Phần đọc dễ nhưng phần nghe hơi khó. Em nghĩ chắc là ổn ạ.',
        '**4**: Tháng sau em định về Việt Nam một tuần. Em muốn gặp cô và tặng cô bánh kẹo Nhật. Cô cho em biết ngày nào tiện cho cô ạ. Lan.',
        'Từ mới: **しけんをうけます** = dự thi · **～になりました** = đã được (chừng ấy thời gian) · **はじめは** = lúc đầu.',
      ],
    },
    {
      t: 'mcq',
      id: 'b24-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Lan đã ở Nhật bao lâu?', options: ['Một tháng', 'Một năm', 'Một tuần', 'Không nói'], correct: 1, why: 'もう{一年|いちねん}になりました.' },
        { q: 'Lan làm gì với quyển vở cô tặng?', options: ['Viết nhật ký ở Nhật', 'Vẽ tranh', 'Ghi từ không hiểu', 'Cất ở nhà'], correct: 2, why: '{分|わ}からないことばがあるとき、そのノートに{書|か}いて….' },
        { q: 'Phần nào của bài thi Lan thấy khó?', options: ['Phần đọc', 'Phần nghe', 'Phần chữ Hán', 'Phần ngữ pháp'], correct: 1, why: '{聞|き}くもんだいは{少|すこ}しむずかしかったです.' },
        { q: 'Tháng sau Lan định làm gì?', options: ['Thi N4', 'Chuyển nhà', 'Đi du lịch Nhật', 'Về Việt Nam'], correct: 3, why: '{来月|らいげつ}、一しゅうかんベトナムへかえるよていです.' },
        { q: 'Lan nhờ cô điều gì?', options: ['Cho biết ngày tiện', 'Gửi thêm vở mới', 'Mua bánh kẹo Nhật', 'Chữa bài thi'], correct: 0, why: '{先生|せんせい}のつごうがいい日をおしえてください.' },
      ],
    },
  ],
};

/* ══════════════════════════ 8. THI THỬ N5 ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b24-kiem-tra',
  kind: 'review',
  title: 'Đề thi thử N5 — 65 câu, đủ bốn phần như đề JLPT',
  goal: 'Làm trọn một đề kiểu N5 trong 90 phút, biết mình mạnh yếu phần nào và phải ôn lại bài nào trước khi thi thật hoặc sang N4.',
  minutes: 90,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm đề thi thử',
      items: [
        'Phủ **Bài 0 → Bài 24**. Tổng **65 câu, mỗi câu 1 điểm**, làm trong **90 phút**.',
        '**Ba lượt như đề thật**: もじ・ごい 20 phút · ぶんぽう và どっかい 40 phút · ちょうかい 30 phút. Đặt đồng hồ riêng cho từng lượt.',
        'Không xem lại bài, không bật romaji. Phần nghe: mỗi bài **chỉ nghe 1 lần** như thi thật, không mở lời thoại.',
        'Khối trắc nghiệm hiện **"Đúng x/y"** ở cuối. Cộng lại theo bảng điểm. Lời giải ghi **(Bài N)** để biết ôn ở đâu.',
      ],
    },
    {
      t: 'table',
      caption: 'Cấu trúc đề & thang điểm',
      head: ['Phần', 'Dạng câu', 'Số câu', 'Thời gian', 'Đạt (≥ 70%)'],
      rows: [
        ['1. もじ・ごい (chữ & từ vựng)', 'Đọc chữ Hán 10 · viết chữ Hán 6 · từ theo ngữ cảnh 6 · câu cùng nghĩa 4', '26', '20′', '≥ 19'],
        ['2. ぶんぽう (ngữ pháp)', 'Chọn trợ từ, dạng 11 · sắp xếp ★ 4 · đoạn văn 5', '20', '25′', '≥ 14'],
        ['3. どっかい (đọc hiểu)', 'Tin nhắn ngắn · bài văn · tờ thông báo', '7', '15′', '≥ 5'],
        ['4. ちょうかい (nghe)', '課題理解 3 · ポイント理解 3 · 発話表現 3 · 即時応答 3', '12', '30′', '≥ 9'],
        ['**Tổng**', '', '**65**', '**90′**', '**≥ 46 (70%)**'],
      ],
    },
    {
      t: 'note',
      title: 'Thi thật tính điểm thế nào',
      items: [
        '**Thời gian** N5: もじ・ごい 20 phút, ぶんぽう・どっかい 40 phút, ちょうかい 30 phút.',
        '**Đỗ N5** cần đủ cả hai điều kiện: tổng từ **80/180** điểm; riêng phần kiến thức ngôn ngữ và đọc từ **38/120**, phần nghe từ **19/60**.',
        'Điểm thật là **điểm quy đổi**, không phải đếm số câu đúng. Vì vậy điểm đề này **không đổi ra** điểm JLPT được, chỉ cho biết phần nào còn yếu.',
        'Đề này do khoá học soạn theo dạng câu hay gặp, không phải đề của ban tổ chức.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc kết quả',
      items: [
        '**≥ 59 điểm (90%)**: nền N5 rất chắc.',
        '**46–58 điểm (70–89%)**: đạt. Xem lại câu sai theo bảng cuối đề.',
        '**Dưới 46 điểm**, hoặc **một phần dưới mức "Đạt"**: ôn đúng các bài được chỉ ra trong một tuần rồi làm lại phần đó.',
        'Phần nghe tính riêng khi thi thật: đừng lấy phần đọc bù cho phần nghe.',
      ],
    },

    /* ── Phần 1: 文字・語彙 ── */
    { t: 'h', text: 'Phần 1 — もじ・ごい (chữ & từ vựng) · 26 câu · 20 phút' },
    {
      t: 'mcq',
      id: 'b24-kt-doc-han',
      title: 'もんだい1 — Chữ in đậm đọc thế nào? (10 câu)',
      items: [
        { q: '**毎週** テニスをします。', options: ['まいにち', 'まいしゅう', 'まいつき', 'めいしゅう'], correct: 1, why: '(Bài 5) 毎 マイ + 週 シュウ.' },
        { q: 'このみせは **安い** です。', options: ['やすい', 'たかい', 'ひくい', 'わるい'], correct: 0, why: '(Bài 8) 安い = やすい.' },
        { q: '**七日** にかえります。', options: ['なのか', 'しちにち', 'ななか', 'ようか'], correct: 0, why: '(Bài 4, 24) Ngày 7 = なのか. ようか là ngày 8.' },
        { q: '**北口** でまっています。', options: ['にしぐち', 'みなみぐち', 'きたぐち', 'ひがしぐち'], correct: 2, why: '(Bài 10) 北 = きた.' },
        { q: 'あねは **花** がすきです。', options: ['くさ', 'はね', 'あめ', 'はな'], correct: 3, why: '(Bài 7) 花 = はな.' },
        { q: 'ここに **名前** を書いてください。', options: ['めいまえ', 'なまえ', 'なまい', 'みょうぜん'], correct: 1, why: '(Bài 1, 13) 名前 = なまえ.' },
        { q: 'かいだんを **上がって** ください。', options: ['あがって', 'うえがって', 'さがって', 'のぼって'], correct: 0, why: '(Bài 23) 上がる = あがる. のぼる viết khác.' },
        { q: '**外国** へ行ったことがありません。', options: ['そとくに', 'がいごく', 'かいこく', 'がいこく'], correct: 3, why: '(Bài 10, 15) 外 ガイ + 国 コク.' },
        { q: '**今朝** はさむかったです。', options: ['いまあさ', 'こんちょう', 'けさ', 'きょう'], correct: 2, why: '(Bài 5) Đọc đặc biệt: けさ.' },
        { q: '**校長** の話を聞きました。', options: ['がくちょう', 'しゃちょう', 'こうちょう', 'てんちょう'], correct: 2, why: '(Bài 22) 校長 = こうちょう.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-viet-han',
      title: 'もんだい2 — Chữ in đậm viết bằng chữ Hán thế nào? (6 câu)',
      items: [
        { q: '**みぎ** にまがってください。', options: ['左', '石', '右', '古'], correct: 2, why: '(Bài 10) 右 dưới có 口; 左 dưới có 工.' },
        { q: '友だちにてがみを **かきます**。', options: ['話きます', '聞きます', '読きます', '書きます'], correct: 3, why: '(Bài 6) 書く = かく. 聞きます đọc ききます.' },
        { q: '**あたらしい** くつを買いました。', options: ['親しい', '新しい', '古しい', '近しい'], correct: 1, why: '(Bài 8) 新 (TÂN).' },
        { q: '**でんしゃ** で行きます。', options: ['電車', '雷車', '電東', '雪車'], correct: 0, why: '(Bài 2) 電 + 車.' },
        { q: 'ここで少し **やすみましょう**。', options: ['体みましょう', '木みましょう', '本みましょう', '休みましょう'], correct: 3, why: '(Bài 5) 休: người 亻 tựa vào cây 木.' },
        { q: '**おかあさん** はお元気ですか。', options: ['お毎さん', 'お父さん', 'お母さん', 'お女さん'], correct: 2, why: '(Bài 7) 母 (MẪU). 毎 có thêm nét mái.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-tu-ngu-canh',
      title: 'もんだい3 — Chọn từ đúng cho chỗ（　）(6 câu)',
      items: [
        { q: 'さむいですね。ストーブを（　）ください。', options: ['けして', 'しめて', 'ならべて', 'つけて'], correct: 3, why: '(Bài 24) Lạnh → bật lò sưởi: つけます.' },
        { q: 'ここにボールペンが三（　）あります。', options: ['まい', '{本|ほん}', 'だい', 'さつ'], correct: 1, why: '(Bài 11) Vật dài → {本|ほん} (さんぼん).' },
        { q: '{道|みち}が{分|わ}からなくて、（　）ました。', options: ['まよい', 'すすみ', 'あつまり', 'とまり'], correct: 0, why: '(Bài 23) Lạc đường → まよいます.' },
        { q: 'このカレーはとても（　）、{水|みず}を{飲|の}みました。', options: ['ひろくて', 'ひくくて', 'からくて', 'ぬるくて'], correct: 2, why: '(Bài 9, 16) Cay nên uống nước.' },
        { q: 'しごとがおわったあとで、うちで（　）します。', options: ['だんだん', 'なかなか', 'のんびり', 'ちょうど'], correct: 2, why: '(Bài 19) Thư giãn, thong thả → のんびりします.' },
        { q: '「きのうからねつがあります。」「（　）。」', options: ['おだいじに', 'いただきます', 'はじめまして', 'おかえりなさい'], correct: 0, why: '(Bài 17) Nói với người đang ốm → おだいじに.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-cung-nghia',
      title: 'もんだい4 — Chọn câu có nghĩa GẦN NHẤT với câu đã cho (4 câu)',
      items: [
        { q: '**このへやはくらいです。**', options: ['このへやはひろくないです。', 'このへやはあかるくないです。', 'このへやはきれいじゃないです。', 'このへやはさむいです。'], correct: 1, why: '(Bài 8) くらい (tối) ⇔ không あかるい.' },
        { q: '**ランさんはマイクさんに{本|ほん}をもらいました。**', options: ['マイクさんはランさんに{本|ほん}をあげました。', 'ランさんはマイクさんに{本|ほん}をあげました。', 'マイクさんはランさんに{本|ほん}をもらいました。', 'ランさんはマイクさんの{本|ほん}を{買|か}いました。'], correct: 0, why: '(Bài 11) Lan nhận ⇔ Mike cho.' },
        { q: '**ここでたばこをすわないでください。**', options: ['ここでたばこをすってもいいです。', 'ここでたばこをすわなくてもいいです。', 'ここでたばこをすったことがあります。', 'ここでたばこをすってはいけません。'], correct: 3, why: '(Bài 15, 17) Xin đừng ⇔ không được.' },
        { q: '**しごとをしながら、{大学|だいがく}へ{行|い}っています。**', options: ['しごとをやめて、{大学|だいがく}へ{行|い}きます。', '{大学|だいがく}を{出|で}てから、はたらきます。', 'しごとも{大学|だいがく}もあります。', '{大学|だいがく}でしごとをしています。'], correct: 2, why: '(Bài 23) Vừa làm vừa học ⇔ đi làm và cũng học đại học.' },
      ],
    },

    /* ── Phần 2: 文法 ── */
    { t: 'h', text: 'Phần 2 — ぶんぽう (ngữ pháp) · 20 câu · 25 phút' },
    {
      t: 'mcq',
      id: 'b24-kt-tro-tu',
      title: 'もんだい1 — Chọn từ cho chỗ（　）(11 câu)',
      items: [
        { q: 'きのううち（　）えいがを{見|み}ました。', options: ['に', 'を', 'へ', 'で'], correct: 3, why: '(Bài 6) Nơi làm việc gì → で.' },
        { q: 'つくえの{上|うえ}に{何|なに}（　）ありません。', options: ['も', 'が', 'を', 'は'], correct: 0, why: '(Bài 10) {何|なに}も + phủ định.' },
        { q: '{京都|きょうと}は{東京|とうきょう}（　）しずかです。', options: ['から', 'より', 'まで', 'までに'], correct: 1, why: '(Bài 12) So sánh → より.' },
        { q: 'きのうのしけんは（　）。', options: ['むずかしいじゃなかったです', 'むずかしくないでしたです', 'むずかしくなかったです', 'むずかしくでした'], correct: 2, why: '(Bài 9) い, quá khứ phủ định → くなかった.' },
        { q: 'デパートへくつを（　）{行|い}きます。', options: ['{買|か}いに', '{買|か}ってに', '{買|か}うに', '{買|か}いを'], correct: 0, why: '(Bài 13) Đi để → V ます + に {行|い}きます.' },
        { q: '{今|いま}、{父|ちち}は{電話|でんわ}で（　）います。', options: ['{話|はな}す', '{話|はな}し', '{話|はな}して', '{話|はな}した'], correct: 2, why: '(Bài 14) Đang → て います.' },
        { q: 'ここに{名前|なまえ}を{書|か}か（　）なりません。', options: ['なければ', 'なくても', 'ないで', 'ないとは'], correct: 0, why: '(Bài 17) Phải → なければなりません.' },
        { q: '{日本|にほん}のうたをうたう（　）ができます。', options: ['のを', 'もの', 'とき', 'こと'], correct: 3, why: '(Bài 18) V る ことができます.' },
        { q: 'もっとやさいを{食|た}べた（　）いいですよ。', options: ['ことが', 'ほうが', 'よりも', 'ときが'], correct: 1, why: '(Bài 19) Khuyên → たほうがいい.' },
        { q: 'あしたはいい{天気|てんき}（　）とおもいます。', options: ['です', 'な', 'の', 'だ'], correct: 3, why: '(Bài 21) Danh từ + だと.' },
        { q: 'あそこで{新聞|しんぶん}を{読|よ}んで（　）{人|ひと}はだれですか。', options: ['います', 'いる', 'いて', 'いるの'], correct: 1, why: '(Bài 22) Thể thường + danh từ, không の.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-sap-xep',
      title: 'もんだい2 — Sắp xếp: từ nào đứng ở vị trí ★? (4 câu)',
      items: [
        { q: 'これは ＿＿ ＿＿ ★ ＿＿ です。（ 1. {友|とも}だち　2. が　3. くれた　4. とけい ）', options: ['{友|とも}だち', 'が', 'くれた', 'とけい'], correct: 2, why: '(Bài 22) Câu đúng: これ は {友|とも}だち が **くれた** とけい です。 → ★ = くれた.' },
        { q: 'すみません、もう ＿＿ ＿＿ ★ ＿＿ か。（ 1. {見|み}せて　2. {少|すこ}し　3. {大|おお}きいのを　4. くださいません ）', options: ['{見|み}せて', '{少|すこ}し', '{大|おお}きいのを', 'くださいません'], correct: 0, why: '(Bài 14, 22) Câu đúng: もう {少|すこ}し {大|おお}きい の を **{見|み}せて** ください ません か。 → ★ = {見|み}せて.' },
        { q: 'ねる ＿＿ ＿＿ ★ ＿＿。（ 1. まえに　2. {飲|の}んで　3. ください　4. くすりを ）', options: ['まえに', '{飲|の}んで', 'ください', 'くすりを'], correct: 1, why: '(Bài 14, 18) Câu đúng: ねる まえに くすり を **{飲|の}んで** ください。 → ★ = {飲|の}んで.' },
        { q: '{先生|せんせい}はあした ＿＿ ＿＿ ★ ＿＿。（ 1. {休|やす}む　2. {言|い}って　3. と　4. いました ）', options: ['{休|やす}む', '{言|い}って', 'と', 'いました'], correct: 1, why: '(Bài 21) Câu đúng: {先生|せんせい} は あした {休|やす}む と **{言|い}って** いました。 → ★ = {言|い}って.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい3 — Đoạn văn có chỗ trống (5 câu)',
      intro: 'Bài văn của Kim. Đọc cả bài, rồi chọn từ cho các chỗ （１）–（５）.',
      paras: [
        { text: 'わたしのすきな{日|ひ}はにちようびです。にちようびは{学校|がっこう}が{休|やす}み（１）、あさゆっくりねることができます。' },
        { text: 'あさごはんを（２）、ちかくのこうえんへ{行|い}きます。おんがくを{聞|き}き（３）、{30分|さんじゅっぷん}ぐらいあるきます。こうえんには、いぬとあそんでいる{人|ひと}や、しゃしんをとっている{人|ひと}が（４）。' },
        { text: 'ごごは、{友|とも}だちに{会|あ}ったり、へやをそうじ（５）します。にちようびはみじかいですが、とてもたのしいです。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-doan-van',
      title: 'Câu hỏi もんだい3 (5 câu)',
      items: [
        { q: '（１）', options: ['でも', 'だけども', 'まで', 'だから'], correct: 3, why: '(Bài 20) Vì là ngày nghỉ → だから.' },
        { q: '（２）', options: ['{食|た}べるまえ', '{食|た}べてから', '{食|た}べたこと', '{食|た}べながらは'], correct: 1, why: '(Bài 16) Ăn xong rồi mới đi.' },
        { q: '（３）', options: ['たり', 'とき', 'ながら', 'から'], correct: 2, why: '(Bài 23) Vừa nghe vừa đi → ながら.' },
        { q: '（４）', options: ['います', 'あります', 'します', 'なります'], correct: 0, why: '(Bài 10) Người → います.' },
        { q: '（５）', options: ['して', 'する', 'したり', 'した'], correct: 2, why: '(Bài 19) たり đi cặp với {会|あ}ったり.' },
      ],
    },

    /* ── Phần 3: 読解 ── */
    { t: 'h', text: 'Phần 3 — どっかい (đọc hiểu) · 7 câu · 15 phút' },
    {
      t: 'passage',
      title: 'もんだい1 — ランさんへの メモ (Mẩu giấy nhắn cho Lan)',
      intro: 'Mẩu giấy Kim để lại trên bàn. Đọc rồi trả lời 2 câu hỏi. (Không bật romaji, như đề thật.)',
      paras: [
        { text: 'ランさんへ。ごご{1時|いちじ}ごろ、やまだ{先生|せんせい}から{電話|でんわ}がありました。あしたのじゅぎょうは{9時|くじ}じゃなくて、{10時|じゅうじ}からだと{言|い}っていました。' },
        { text: 'それから、{先生|せんせい}はランさんにかりた{本|ほん}をかえしたいと{言|い}っていました。あしたじゅぎょうのまえに、{先生|せんせい}のへやへ{行|い}ってください。キム' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-doc-hieu-1',
      title: 'Câu hỏi もんだい1 (2 câu)',
      items: [
        { q: 'Giờ học ngày mai bắt đầu lúc nào?', options: ['10 giờ', '9 giờ', '1 giờ chiều', 'Không có giờ học'], correct: 0, why: '(Bài 21) {9時|くじ}じゃなくて、{10時|じゅうじ}からだと{言|い}っていました.' },
        { q: 'Vì sao mai Lan phải tới phòng cô Yamada?', options: ['Để nhận lại sách', 'Để mượn sách', 'Để nộp bài tập', 'Để gọi điện'], correct: 0, why: '(Bài 21) {先生|せんせい}はランさんにかりた{本|ほん}をかえしたい: cô muốn trả sách đã mượn của Lan.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい2 — はじめてのアルバイト (Lần đầu đi làm thêm)',
      intro: 'Bài văn của Mike. Đọc rồi trả lời 3 câu hỏi.',
      paras: [
        { text: 'わたしは{先月|せんげつ}から、{駅前|えきまえ}のパンやでアルバイトをしています。一しゅうかんに{三|さん}かい、あさ{6時|ろくじ}から{9時|くじ}まではたらきます。はやくおきなければなりませんから、はじめはたいへんでした。' },
        { text: '{店|みせ}では、パンをならべたり、{買|か}いものに{来|き}た{人|ひと}にふくろをわたしたりします。お{金|かね}をもらうしごとはまだしません。{店長|てんちょう}がします。' },
        { text: '{先週|せんしゅう}、わたしはパンをおとしました。{店長|てんちょう}はおこらないで、「だいじょうぶですよ。わたしもわかいとき、よくおとしました」と{言|い}いました。わたしはうれしくなりました。' },
        { text: '{店長|てんちょう}は「{上手|じょうず}になると、パンをつくることもできますよ」と{言|い}っていました。わたしはじぶんでつくったパンを{友|とも}だちにあげたいです。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-doc-hieu-2',
      title: 'Câu hỏi もんだい2 (3 câu)',
      items: [
        { q: 'Lúc đầu vì sao Mike thấy vất vả?', options: ['Vì phải thu tiền', 'Vì phải dậy sớm', 'Vì cửa hàng trưởng hay giận', 'Vì xa nhà'], correct: 1, why: '(Bài 17) はやくおきなければなりませんから.' },
        { q: 'Bây giờ Mike **chưa** làm việc gì?', options: ['Thu tiền', 'Bày bánh', 'Đưa túi cho khách', 'Dậy sớm'], correct: 0, why: '(Bài 14) お{金|かね}をもらうしごとはまだしません. {店長|てんちょう}がします.' },
        { q: 'Vì sao Mike vui?', options: ['Được ăn bánh không mất tiền', 'Cửa hàng trưởng không giận', 'Được tự làm bánh', 'Được tăng lương'], correct: 1, why: '(Bài 17, 21) おこらないで、「だいじょうぶですよ…」と{言|い}いました.' },
      ],
    },
    {
      t: 'passage',
      title: 'もんだい3 — としょかんの おしらせ (Thông báo của thư viện)',
      intro: 'Tờ thông báo ở thư viện. Tìm thông tin để trả lời 2 câu hỏi.',
      paras: [
        { label: 'さくら としょかん', text: '{午前|ごぜん}{9時|くじ}から{午後|ごご}{7時|しちじ}まで。どようびとにちようびは{午後|ごご}{5時|ごじ}までです。げつようびは{休|やす}みです。' },
        { label: 'かりる とき', text: 'カードがひつようです。{本|ほん}は{五|ご}さつまで、二しゅうかんかりることができます。ざっしはかりることができません。ここで{読|よ}んでください。' },
        { label: 'おねがい', text: '{食|た}べものはもって{入|はい}らないでください。{飲|の}みものは、{水|みず}とおちゃだけ、{飲|の}んでもいいです。{電話|でんわ}は{外|そと}でおねがいします。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-doc-hieu-3',
      title: 'Câu hỏi もんだい3 (2 câu)',
      items: [
        { q: '6 giờ chiều có thể vào thư viện vào ngày nào?', options: ['Thứ Bảy', 'Chủ nhật', 'Thứ Hai', 'Thứ Sáu'], correct: 3, why: 'Ngày thường mở tới 7 giờ; cuối tuần tới 5 giờ; thứ Hai nghỉ.' },
        { q: 'Việc nào **được phép**?', options: ['Đọc tạp chí tại chỗ', 'Mượn tạp chí về nhà', 'Ăn bánh ở bàn đọc', 'Mượn 6 quyển sách'], correct: 0, why: '(Bài 18) ざっしはかりることができません。ここで{読|よ}んでください.' },
      ],
    },

    /* ── Phần 4: 聴解 ── */
    { t: 'h', text: 'Phần 4 — ちょうかい (nghe) · 12 câu · 30 phút' },
    {
      t: 'listen',
      id: 'b24-kt-nghe-1',
      title: 'もんだい1 — Làm gì? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi: "Lan phải **mua** những gì, và **khi nào** phải về?". Nghe 1 lần rồi trả lời.',
      lines: [
        { who: 'すずき', voice: 'ja-nam', text: 'ランさん、スーパーへ{行|い}くとき、ぎゅうにゅうを{買|か}って{来|き}てください。', ro: 'Ran-san, sūpā e iku toki, gyūnyū o katte kite kudasai.', vi: 'Lan này, khi đi siêu thị em mua sữa về nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。たまごもひつようですか。', ro: 'Hai. Tamago mo hitsuyō desu ka.', vi: 'Vâng. Có cần trứng không ạ?' },
        { who: 'すずき', voice: 'ja-nam', text: 'たまごはまだありますから、{買|か}わなくてもいいです。あ、パンを{二|ふた}つおねがいします。', ro: 'Tamago wa mada arimasu kara, kawanakute mo ii desu. A, pan o futatsu onegaishimasu.', vi: 'Trứng vẫn còn nên không cần mua. À, cho tôi hai cái bánh mì.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ぎゅうにゅうとパンですね。', ro: 'Gyūnyū to pan desu ne.', vi: 'Sữa và bánh mì ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'ええ。それから、{6時|ろくじ}に{友|とも}だちが{来|き}ますから、{5時半|ごじはん}までにかえってください。', ro: 'Ē. Sorekara, rokuji ni tomodachi ga kimasu kara, gojihan made ni kaette kudasai.', vi: 'Ừ. Với lại 6 giờ có bạn tới nên em về trước 5 giờ rưỡi nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: '{分|わ}かりました。バスじゃなくて、じてんしゃで{行|い}きます。', ro: 'Wakarimashita. Basu janakute, jitensha de ikimasu.', vi: 'Vâng ạ. Em đi xe đạp chứ không đi xe buýt.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-nghe-1-cau',
      title: 'Câu hỏi もんだい1 (3 câu)',
      items: [
        { q: 'Lan phải mua những gì?', options: ['Sữa và trứng', 'Trứng và bánh mì', 'Sữa và bánh mì', 'Chỉ mua sữa'], correct: 2, why: '(Bài 17) たまごは…{買|か}わなくてもいいです.' },
        { q: 'Lan phải về trước mấy giờ?', options: ['6 giờ', '5 giờ', '6 giờ 30', '5 giờ 30'], correct: 3, why: '(Bài 17) {5時半|ごじはん}までにかえってください. 6 giờ là lúc bạn tới.' },
        { q: 'Lan đi bằng gì?', options: ['Xe đạp', 'Xe buýt', 'Đi bộ', 'Tàu điện'], correct: 0, why: '(Bài 5) バスじゃなくて、じてんしゃで{行|い}きます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-kt-nghe-2',
      title: 'もんだい2 — Vì sao, khi nào? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "**Vì sao** Tanaka không đi biển, và hai người hẹn **khi nào**?". Nghe 1 lần.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'たなかさん、にちようび、うみへ{行|い}きませんか。', ro: 'Tanaka-san, nichiyōbi, umi e ikimasen ka.', vi: 'Tanaka, Chủ nhật đi biển không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'すみません、うみはちょっと……。およぐことができないですから。', ro: 'Sumimasen, umi wa chotto…… Oyogu koto ga dekinai desu kara.', vi: 'Xin lỗi, biển thì hơi… Vì tôi không biết bơi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'そうですか。じゃ、{山|やま}はどうですか。', ro: 'Sō desu ka. Ja, yama wa dō desu ka.', vi: 'Vậy à. Thế núi thì sao?' },
        { who: 'たなか', voice: 'ja-nam', text: '{山|やま}はいいですね。でも、にちようびは{雨|あめ}がふるとおもいますよ。', ro: 'Yama wa ii desu ne. Demo, nichiyōbi wa ame ga furu to omoimasu yo.', vi: 'Núi thì hay đấy. Nhưng tôi nghĩ Chủ nhật trời mưa.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、{来週|らいしゅう}のどようびは？', ro: 'Ja, raishū no doyōbi wa?', vi: 'Vậy thứ Bảy tuần sau?' },
        { who: 'たなか', voice: 'ja-nam', text: 'どようびは{午前中|ごぜんちゅう}アルバイトがありますが、にちようびはだいじょうぶです。', ro: 'Doyōbi wa gozenchū arubaito ga arimasu ga, nichiyōbi wa daijōbu desu.', vi: 'Thứ Bảy buổi sáng tôi làm thêm, còn Chủ nhật thì được.' },
        { who: 'マイク', voice: 'ja-nam', text: 'じゃ、{来週|らいしゅう}のにちようびにしましょう。', ro: 'Ja, raishū no nichiyōbi ni shimashō.', vi: 'Vậy chốt Chủ nhật tuần sau.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-nghe-2-cau',
      title: 'Câu hỏi もんだい2 (3 câu)',
      items: [
        { q: 'Vì sao Tanaka không muốn đi biển?', options: ['Vì trời mưa', 'Vì không biết bơi', 'Vì phải đi làm thêm', 'Vì biển xa'], correct: 1, why: '(Bài 18) およぐことができないですから.' },
        { q: 'Hai người sẽ đi đâu?', options: ['Biển', 'Núi', 'Công viên', 'Chưa quyết định'], correct: 1, why: '(Bài 18) {山|やま}はいいですね.' },
        { q: 'Hai người đi vào hôm nào?', options: ['Chủ nhật tuần sau', 'Chủ nhật tuần này', 'Thứ Bảy tuần sau', 'Thứ Bảy tuần này'], correct: 0, why: '(Bài 5, 13) じゃ、{来週|らいしゅう}のにちようびにしましょう.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-kt-nghe-3',
      title: 'もんだい3 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu. **Tình huống A**: ở cửa hàng, bạn muốn xem cái cặp màu đen. **Tình huống B**: bạn ngồi vào bàn, sắp ăn cơm. **Tình huống C**: bạn thấy bạn mình trông mệt.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'そのくろいかばんを{見|み}せてください。', ro: 'Sono kuroi kaban o misete kudasai.', vi: 'Cho tôi xem cái cặp đen đó.' },
        { who: 'A-2', voice: 'ja-nu', text: 'そのくろいかばんを{見|み}てください。', ro: 'Sono kuroi kaban o mite kudasai.', vi: 'Xin hãy xem cái cặp đen đó.' },
        { who: 'A-3', voice: 'ja-nu', text: 'そのくろいかばんを{見|み}ましたか。', ro: 'Sono kuroi kaban o mimashita ka.', vi: 'Bạn đã xem cái cặp đen đó chưa?' },
        { who: 'B-1', voice: 'ja-nam', text: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', vi: 'Cảm ơn vì bữa ăn (nói khi ăn xong).' },
        { who: 'B-2', voice: 'ja-nam', text: 'おかえりなさい。', ro: 'Okaerinasai.', vi: 'Mừng bạn về.' },
        { who: 'B-3', voice: 'ja-nam', text: 'いただきます。', ro: 'Itadakimasu.', vi: 'Mời cả nhà, tôi xin phép ăn.' },
        { who: 'C-1', voice: 'ja-nu', text: '{少|すこ}し{休|やす}んだほうがいいですよ。', ro: 'Sukoshi yasunda hō ga ii desu yo.', vi: 'Bạn nên nghỉ một chút.' },
        { who: 'C-2', voice: 'ja-nu', text: '{少|すこ}し{休|やす}んだことがありますよ。', ro: 'Sukoshi yasunda koto ga arimasu yo.', vi: 'Tôi từng nghỉ một chút rồi.' },
        { who: 'C-3', voice: 'ja-nu', text: '{少|すこ}し{休|やす}まないでください。', ro: 'Sukoshi yasumanaide kudasai.', vi: 'Xin đừng nghỉ một chút.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-nghe-3-cau',
      title: 'Câu hỏi もんだい3 (3 câu)',
      items: [
        { q: 'Tình huống A (muốn xem cái cặp) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: '(Bài 14) Cho tôi xem → {見|み}せてください. {見|み}てください là mời người khác xem.' },
        { q: 'Tình huống B (sắp ăn cơm) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: '(Bài 21) Trước khi ăn → いただきます. Ăn xong mới nói ごちそうさまでした.' },
        { q: 'Tình huống C (bạn trông mệt) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: '(Bài 19) Khuyên → たほうがいい.' },
      ],
    },
    {
      t: 'listen',
      id: 'b24-kt-nghe-4',
      title: 'もんだい4 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 3 câu, mỗi câu nghe 1 lần.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'しゅうまつはどうでしたか。', ro: 'Shūmatsu wa dō deshita ka.', vi: 'Cuối tuần của bạn thế nào?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'ペンをかりてもいいですか。', ro: 'Pen o karite mo ii desu ka.', vi: 'Tôi mượn bút được không?' },
        { who: 'Câu 3', voice: 'ja-nu', text: '{駅|えき}までどう{行|い}きますか。', ro: 'Eki made dō ikimasu ka.', vi: 'Tới ga đi thế nào?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b24-kt-nghe-4-cau',
      title: 'Câu hỏi もんだい4 — chọn câu đáp (3 câu)',
      items: [
        { q: 'Câu 1: しゅうまつはどうでしたか。', options: ['とてもたのしいでした。', 'しゅうまつにします。', 'とてもたのしかったです。'], correct: 2, why: '(Bài 9) どうでしたか → tính từ quá khứ: たのしかったです.' },
        { q: 'Câu 2: ペンをかりてもいいですか。', options: ['ええ、かりました。', 'ええ、どうぞ。', 'いいえ、かります。'], correct: 1, why: '(Bài 15) Cho phép → ええ、どうぞ.' },
        { q: 'Câu 3: {駅|えき}までどう{行|い}きますか。', options: ['この{道|みち}をまっすぐ{行|い}くと、あります。', '{駅|えき}へ{行|い}ったことがあります。', '{駅|えき}で{会|あ}いましょう。'], correct: 0, why: '(Bài 23) Chỉ đường → V ると.' },
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Chấm điểm & ôn lại' },
    {
      t: 'table',
      caption: 'Sai nhiều ở nhóm câu nào → ôn lại bài nào',
      head: ['Nhóm câu bạn sai nhiều', 'Ôn lại', 'Ôn gì trước tiên'],
      rows: [
        ['Trợ từ で, に, を, も, より', '**Bài 5, 6, 10, 12**', 'Bảng ① của mục Ngữ pháp Bài 24.'],
        ['Tính từ: くなかった, じゃなかった, くて, で', '**Bài 8, 9, 16**', 'Bảng ③: bốn dạng; いい → よ.'],
        ['あげます, くれます, もらいます; đếm đồ vật', '**Bài 11**', 'Ai cho ai; {本|ほん}, まい, さつ, {人|ひと}.'],
        ['Thể て và các mẫu: ください, います, も いい, は いけません', '**Bài 14–16**', 'Bảng ②, cột て.'],
        ['Thể ない, từ điển, た và các mẫu đi kèm', '**Bài 17–19**', 'Bảng ④: nhìn thể, nhớ mẫu.'],
        ['Thể thường, と おもいます, と {言|い}って いました', '**Bài 20, 21**', 'だ trước と với な và danh từ.'],
        ['Câu bổ nghĩa, とき, と, ながら', '**Bài 22, 23**', 'Danh từ cuối cụm; るとき ↔ たとき.'],
        ['Đọc và viết chữ Hán', '**Mục Chữ Hán Bài 24**', 'Bảng 105 chữ và danh sách cặp dễ nhầm.'],
        ['Đọc hiểu dưới 5/7', '**Bài đọc của Bài 17–24**', 'Đọc câu hỏi trước; tìm でも, から, まだ.'],
        ['Nghe dưới 9/12', '**Mục Nghe của Bài 20–24**', 'Nghe mỗi ngày 10 phút; chờ câu chốt sau じゃ, でも.'],
      ],
    },
    {
      t: 'note',
      title: 'Sau đề này',
      items: [
        '**Đạt**: chúc mừng, bạn đã đi hết cấp N5 của khoá. Nghỉ một, hai hôm rồi làm lại các câu sai.',
        '**Sắp thi thật**: xem ngày thi và thủ tục ở trang của ban tổ chức nơi bạn đăng ký, vì mỗi nước mỗi khác. Tuần cuối chỉ ôn chữ Hán, nghe và ngủ đủ.',
        '**Lên N4**: sẽ gặp thể khả năng ({話|はなし}せます), thể ý chí (行こう), ～たら, ～んです. Bảng sáu thể ở Bài 24 là nền của tất cả.',
        'Gọi 📞 **CuongMini** và nói bài giới thiệu hai phút ở mục Nói. Nói trôi là bạn đã dùng được tiếng Nhật N5 ngoài đời. 🎉',
      ],
    },
  ],
};

export const BAI_24: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP, KIEM_TRA];
