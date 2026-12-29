/**
 * KHOÁ JP · Bài 19 — Thể た: V た ことが あります, V たり V たり します, V た あとで, V た ほうが いいです, ～く/に なります (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Bổ nghĩa danh từ bằng động từ để Bài 22; V てみます, V たらどうですか để N4.
 * Chữ viết: ôn chữ cũ trong từ ghép ({火山|かざん}, {半年|はんとし}) và ở thể た ({来|き}た);
 * chữ N4 gặp trong từ của bài (茶, 急, 旅) ghi rõ "nhận mặt là đủ".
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
  id: 'b19-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: ふじ山に のぼった ことが ありますか・えいがを 見たり、本を 読んだり します・はやく ねた ほうが いいです',
  goal: 'Kể việc mình từng làm hay chưa từng làm, kể vài việc tiêu biểu trong ngày nghỉ, khuyên bạn nên làm gì, nói sự thay đổi.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 19 — hôm nay học gì',
      items: [
        '**V た ことが あります** = đã từng V · **～ことが ありません** = chưa từng V.',
        '**V たり、V たり します** = lúc thì V, lúc thì V (kể vài việc tiêu biểu).',
        '**V た あとで** = sau khi V · **V た ほうが いいです** = nên V.',
        '**A く なります, N に なります** = trở nên.',
        'Nền của cả bài là **thể た**: lấy thể て, đổi て → **た**, で → **だ**.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 19 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Rủ nhau leo núi', 'Hỏi bạn đã từng tới đâu, làm gì; kể kinh nghiệm của mình.', 'V たことがあります'],
        ['2. Chuyện ngày nghỉ', 'Kể hai ba việc tiêu biểu thay vì liệt kê hết.', 'V たり、V たりします'],
        ['3. Bạn bị mệt', 'Khuyên nên làm, không nên làm gì; nói sự thay đổi.', 'V たほうがいいです, ～くなります'],
      ],
    },
    {
      t: 'p',
      text: 'Thể た trông mới nhưng bạn đã biết sẵn: {食|た}べ**て** → {食|た}べ**た**, {飲|の}ん**で** → {飲|の}ん**だ**. Mọi quy tắc っ, ん, い của Bài 14 giữ nguyên. Cái mới là bốn đuôi gắn sau nó.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Đã từng leo núi Phú Sĩ chưa?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ trưa, Tanaka cho Lan và Mike xem ảnh núi Phú Sĩ.',
    },
    {
      t: 'dialogue',
      title: 'Giờ nghỉ trưa',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさんはふじ{山|さん}にのぼったことがありますか。', ro: 'Ran-san wa Fujisan ni nobotta koto ga arimasu ka.', vi: 'Lan đã từng leo núi Phú Sĩ chưa?' },
        { who: 'ラン', role: 'a', text: 'いいえ、いちどもありません。{電車|でんしゃ}から{見|み}たことはあります。', ro: 'Iie, ichido mo arimasen. Densha kara mita koto wa arimasu.', vi: 'Chưa, chưa một lần nào. Nhìn từ tàu điện thì mình từng rồi.' },
        { who: 'マイク', role: 'b', text: 'わたしは{二|に}かいのぼったことがあります。', ro: 'Watashi wa nikai nobotta koto ga arimasu.', vi: 'Mình leo hai lần rồi.' },
        { who: 'ラン', role: 'a', text: 'すごいですね。どうでしたか。', ro: 'Sugoidesu ne. Dōdeshitaka.', vi: 'Giỏi quá. Thế nào?' },
        { who: 'マイク', role: 'b', text: 'さむくて、たいへんでした。でも、{上|うえ}で{見|み}たそらはとてもきれいでした。', ro: 'Samukute, taihen deshita. Demo, ue de mita sora wa totemo kirei deshita.', vi: 'Lạnh và vất vả lắm. Nhưng bầu trời nhìn từ trên đỉnh rất đẹp.' },
        { who: 'たなか', role: 'b', text: 'いつのぼりましたか。', ro: 'Itsu noborimashita ka.', vi: 'Bạn leo khi nào?' },
        { who: 'マイク', role: 'b', text: 'きょねんの{八月|はちがつ}にのぼりました。', ro: 'Kyonen no hachigatsu ni noborimashita.', vi: 'Mình leo tháng Tám năm ngoái.' },
        { who: 'ラン', role: 'a', text: 'わたしもいちどのぼりたいです。', ro: 'Watashi mo ichido noboritai desu.', vi: 'Mình cũng muốn leo thử một lần.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**のぼったことがあります** nói **kinh nghiệm**: đã từng, không cần nói lúc nào.',
        'Hỏi lúc nào (いつ) thì quay về **ました**: きょねんの{八月|はちがつ}に**のぼりました**.',
        '**いちどもありません** = chưa một lần nào. Phủ định đủ là いちども のぼったことがありません.',
        '**{見|み}たことはあります**: は để đối chiếu "leo thì chưa, chứ nhìn thì rồi".',
        '**{上|うえ}で{見|み}たそら** = bầu trời nhìn thấy từ trên đó: động từ đứng trước danh từ, học kỹ ở Bài 22.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ふじ{山|さん}にのぼったことがありますか。', ro: 'Fujisan ni nobotta koto ga arimasu ka.', vi: 'Bạn đã từng leo núi Phú Sĩ chưa?' },
        { en: 'はい、{二|に}かいあります。', ro: 'Hai, nikai arimasu.', vi: 'Rồi, hai lần.' },
        { en: 'いいえ、いちどもありません。', ro: 'Iie, ichido mo arimasen.', vi: 'Chưa, chưa một lần nào.' },
        { en: 'きょねんの{八月|はちがつ}にのぼりました。', ro: 'Kyonen no hachigatsu ni noborimashita.', vi: 'Tôi leo tháng Tám năm ngoái.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Ngày nghỉ làm gì?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai, cô Yamada hỏi chuyện cuối tuần của Lan và Kim.',
    },
    {
      t: 'dialogue',
      title: 'Sáng thứ Hai',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'しゅうまつは{何|なに}をしましたか。', ro: 'Shūmatsu wa nani o shimashita ka.', vi: 'Cuối tuần các em làm gì?' },
        { who: 'ラン', role: 'a', text: 'うちで{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりしました。', ro: 'Uchi de hon o yondari, ongaku o kiitari shimashita.', vi: 'Em ở nhà, lúc thì đọc sách, lúc thì nghe nhạc ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'のんびりしましたね。キムさんは？', ro: 'Nonbiri shimashita ne. Kimu-san wa?', vi: 'Thong thả nhỉ. Còn Kim?' },
        { who: 'キム', role: 'c', text: '{友|とも}だちとドライブしました。うみでおよいだり、おいしい{魚|さかな}を{食|た}べたりしました。', ro: 'Tomodachi to doraibu shimashita. Umi de oyoidari, oishii sakana o tabetari shimashita.', vi: 'Em đi chơi ô tô với bạn. Bọn em tắm biển, ăn cá ngon.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。いつもしゅうまつはでかけますか。', ro: 'Ii desu ne. Itsumo shūmatsu wa dekakemasu ka.', vi: 'Thích nhỉ. Cuối tuần nào em cũng đi chơi à?' },
        { who: 'キム', role: 'c', text: 'いいえ、でかけたり、うちでそうじしたりします。', ro: 'Iie, dekaketari, uchi de sōji shitari shimasu.', vi: 'Không ạ, khi thì đi chơi, khi thì ở nhà dọn dẹp.' },
        { who: 'ラン', role: 'a', text: 'わたしはそうじをしたあとで、すぐねました。', ro: 'Watashi wa sōji o shita ato de, sugu nemashita.', vi: 'Em thì dọn dẹp xong là ngủ luôn ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{読|よ}んだり、{聞|き}いたりしました**: hai việc **tiêu biểu**, còn việc khác nữa. Không nói thứ tự.',
        'Thì nằm ở **します** cuối câu: quá khứ là たり～たり**しました**. Phần たり không đổi.',
        '**でかけたり、そうじしたりします** = khi thì, khi thì: thói quen thay đổi tuỳ hôm.',
        '**そうじをしたあとで** = sau khi dọn dẹp.',
        '**のんびりします** = thong thả, nghỉ ngơi · **ドライブします** = lái xe đi chơi.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりしました。', ro: 'Hon o yondari, ongaku o kiitari shimashita.', vi: 'Tôi đọc sách, nghe nhạc.' },
        { en: 'うみでおよいだり、{魚|さかな}を{食|た}べたりしました。', ro: 'Umi de oyoidari, sakana o tabetari shimashita.', vi: 'Chúng tôi tắm biển, ăn cá.' },
        { en: 'でかけたり、うちでそうじしたりします。', ro: 'Dekaketari, uchi de sōji shitari shimasu.', vi: 'Khi thì đi chơi, khi thì ở nhà dọn dẹp.' },
        { en: 'そうじをしたあとで、ねました。', ro: 'Sōji o shita ato de, nemashita.', vi: 'Dọn dẹp xong tôi đi ngủ.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — はやく ねた ほうが いいですよ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Kim đang làm thêm ở cửa hàng. Ông Suzuki thấy mặt cô đỏ.',
    },
    {
      t: 'dialogue',
      title: 'Ở cửa hàng',
      lines: [
        { who: 'すずき', role: 'b', text: 'キムさん、かおがあかくなりましたね。だいじょうぶですか。', ro: 'Kimu-san, kao ga akaku narimashita ne. Daijōbu desu ka.', vi: 'Kim này, mặt em đỏ lên rồi kìa. Có sao không?' },
        { who: 'キム', role: 'c', text: 'ちょっとあたまがいたいです。さいきん、とてもつかれています。', ro: 'Chotto atama ga itai desu. Saikin, totemo tsukarete imasu.', vi: 'Em hơi đau đầu ạ. Dạo này em mệt lắm.' },
        { who: 'すずき', role: 'b', text: '{今日|きょう}ははやくかえったほうがいいですよ。', ro: 'Kyō wa hayaku kaetta hō ga ii desu yo.', vi: 'Hôm nay em nên về sớm đi.' },
        { who: 'キム', role: 'c', text: 'でも、しごとがまだあります。', ro: 'Demo, shigoto ga mada arimasu.', vi: 'Nhưng vẫn còn việc ạ.' },
        { who: 'すずき', role: 'b', text: 'しんぱいしないでください。ばんごはんを{食|た}べたあとで、くすりを{飲|の}んでください。', ro: 'Shinpai shinaide kudasai. Bangohan o tabeta ato de, kusuri o nonde kudasai.', vi: 'Đừng lo. Ăn tối xong thì uống thuốc nhé.' },
        { who: 'キム', role: 'c', text: 'はい。おふろに{入|はい}ってもいいですか。', ro: 'Hai. Ofuro ni haitte mo ii desu ka.', vi: 'Vâng. Em tắm bồn được không ạ?' },
        { who: 'すずき', role: 'b', text: '{今日|きょう}は{入|はい}らないほうがいいです。はやくねてください。', ro: 'Kyō wa hairanai hō ga ii desu. Hayaku nete kudasai.', vi: 'Hôm nay thì không nên. Em ngủ sớm đi.' },
        { who: 'キム', role: 'c', text: 'ありがとうございます。あしたは{元気|げんき}になります。', ro: 'Arigatō gozaimasu. Ashita wa genki ni narimasu.', vi: 'Em cảm ơn ạ. Mai em sẽ khoẻ lại.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**かえったほうがいいですよ** = nên về. Khuyên **làm** thì dùng **thể た**, khuyên **đừng** thì dùng **thể ない**: {入|はい}らない**ほうがいいです**.',
        '**あかくなりました** = đỏ lên: あかい → あか**く** + なります.',
        '**{元気|げんき}になります** = khoẻ lại: tính từ な và danh từ thì **に** + なります.',
        '**つかれています** = đang mệt. Vừa làm xong việc và thấy mệt: つかれました.',
        'Lời khuyên này là chuyện thường ngày. Ốm thật thì theo lời bác sĩ của bạn.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'はやくかえったほうがいいですよ。', ro: 'Hayaku kaetta hō ga ii desu yo.', vi: 'Nên về sớm đi.' },
        { en: 'おふろに{入|はい}らないほうがいいです。', ro: 'Ofuro ni hairanai hō ga ii desu.', vi: 'Không nên tắm bồn.' },
        { en: 'かおがあかくなりました。', ro: 'Kao ga akaku narimashita.', vi: 'Mặt đỏ lên rồi.' },
        { en: '{元気|げんき}になりました。', ro: 'Genki ni narimashita.', vi: 'Tôi đã khoẻ lại.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Dùng ことがあります với mốc cụ thể: ~~きょねんの{八月|はちがつ}にのぼったことがあります~~ → **きょねんの{八月|はちがつ}にのぼりました**.',
        'Quên します cuối: ~~{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりです~~ → **～たりします**.',
        'Khuyên bằng thể từ điển hay て: ~~かえってほうがいいです~~ → **かえったほうがいいです**.',
        '~~あかいになりました~~ → **あかくなりました**. ~~{元気|げんき}くなりました~~ → **{元気|げんき}になりました**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b19-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: trải nghiệm ở Nhật, ngày nghỉ, sức khoẻ và lời khuyên, thay đổi, số lần và thời điểm',
  goal: 'Nhớ 47 từ: trải nghiệm văn hoá Nhật, việc làm ngày nghỉ, từ khuyên nhủ, từ nói thay đổi và số lần.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **trải nghiệm ở Nhật**, **ngày nghỉ**, **sức khoẻ và lời khuyên**, **thay đổi**, **số lần và thời điểm**.',
        'Mỗi động từ nhớ kèm **thể た**: とまります → とまっ**た**.',
        'Cặp hay đi với ことがあります: **いちども** (chưa lần nào), **はじめて** (lần đầu).',
      ],
    },
    { t: 'h', text: '1. Trải nghiệm ở Nhật' },
    {
      t: 'vocab',
      items: [
        { w: 'すもう', pos: 'danh từ', ipa: 'sumō', vi: 'sumo (đấu vật Nhật)', ex: 'すもうを{見|み}たことがありますか。', exRo: 'Sumō o mita koto ga arimasu ka.', exVi: 'Bạn đã từng xem sumo chưa?', more: 'Chữ Hán 相撲. Võ sĩ: おすもうさん.' },
        { w: 'かぶき', pos: 'danh từ', ipa: 'kabuki', vi: 'kịch kabuki', ex: '{東京|とうきょう}でかぶきを{見|み}ました。', exRo: 'Tōkyō de kabuki o mimashita.', exVi: 'Tôi đã xem kabuki ở Tokyo.', more: 'Chữ Hán 歌舞伎.' },
        { w: 'ゆかた', pos: 'danh từ', ipa: 'yukata', vi: 'áo yukata (kimono mùa hè)', ex: 'おまつりでゆかたをきました。', exRo: 'Omatsuri de yukata o kimashita.', exVi: 'Tôi mặc yukata ở lễ hội.', more: 'Mỏng, vải bông, mặc mùa hè hoặc ở nhà trọ.' },
        { w: 'さどう', pos: 'danh từ', ipa: 'sadō', vi: 'trà đạo', ex: 'さどうをならったことがあります。', exRo: 'Sadō o naratta koto ga arimasu.', exVi: 'Tôi từng học trà đạo.', more: 'Chữ Hán 茶{道|みち} (TRÀ ĐẠO).' },
        { w: 'いけばな', pos: 'danh từ', ipa: 'ikebana', vi: 'nghệ thuật cắm hoa', ex: 'いけばなのクラブに{入|はい}りました。', exRo: 'Ikebana no kurabu ni hairimashita.', exVi: 'Tôi đã vào câu lạc bộ cắm hoa.', more: 'Chữ Hán 生け{花|はな}.' },
        { w: 'おりがみ', pos: 'danh từ', ipa: 'origami', vi: 'gấp giấy origami', ex: '{子|こ}どもとおりがみをします。', exRo: 'Kodomo to origami o shimasu.', exVi: 'Tôi gấp giấy với con.', more: 'おり (gấp) + かみ (giấy).' },
        { w: 'なっとう', pos: 'danh từ', ipa: 'nattō', vi: 'đậu nành lên men natto', ex: 'なっとうを{食|た}べることができますか。', exRo: 'Nattō o taberu koto ga dekimasu ka.', exVi: 'Bạn ăn được natto không?', more: 'Mùi nặng, người Nhật hay hỏi khách nước ngoài câu này.' },
        { w: 'まっちゃ', pos: 'danh từ', ipa: 'matcha', vi: 'trà xanh bột matcha', ex: 'まっちゃのアイスクリームがすきです。', exRo: 'Matcha no aisukurīmu ga suki desu.', exVi: 'Tôi thích kem matcha.', more: 'Chữ Hán 抹茶.' },
        { w: 'とまります', pos: 'động từ nhóm I', ipa: 'tomarimasu', vi: 'ngủ lại, trọ', ex: 'おんせんのりょかんにとまりました。', exRo: 'Onsen no ryokan ni tomarimashita.', exVi: 'Chúng tôi trọ ở nhà trọ suối nước nóng.', more: 'Đi với **に**. Thể た: とまっ**た**.' },
        { w: 'ホームステイします', pos: 'động từ nhóm III', ipa: 'hōmusutei shimasu', vi: 'ở cùng gia đình bản xứ', ex: '{大学|だいがく}のとき、ホームステイしました。', exRo: 'Daigaku no toki, hōmusutei shimashita.', exVi: 'Hồi đại học tôi từng ở cùng nhà dân.', more: 'Tiếng Anh *homestay*.' },
        { w: 'キャンプします', pos: 'động từ nhóm III', ipa: 'kyanpu shimasu', vi: 'cắm trại', ex: 'なつやすみに{山|やま}でキャンプしました。', exRo: 'Natsuyasumi ni yama de kyanpu shimashita.', exVi: 'Nghỉ hè tôi cắm trại trên núi.', more: 'Tiếng Anh *camp*.' },
      ],
    },
    { t: 'h', text: '2. Ngày nghỉ' },
    {
      t: 'vocab',
      items: [
        { w: 'ドライブします', pos: 'động từ nhóm III', ipa: 'doraibu shimasu', vi: 'lái xe đi chơi', ex: 'にちようびにかぞくとドライブしました。', exRo: 'Nichiyōbi ni kazoku to doraibu shimashita.', exVi: 'Chủ nhật tôi lái xe đi chơi với gia đình.', more: 'Lái xe nói chung là うんてんします.' },
        { w: 'デートします', pos: 'động từ nhóm III', ipa: 'dēto shimasu', vi: 'hẹn hò', ex: 'どようびにかれとデートします。', exRo: 'Doyōbi ni kare to dēto shimasu.', exVi: 'Thứ Bảy tôi hẹn hò với bạn trai.', more: 'Đi với **と**.' },
        { w: 'おしゃべりします', pos: 'động từ nhóm III', ipa: 'oshaberi shimasu', vi: 'tán gẫu', ex: 'きっさてんで{友|とも}だちとおしゃべりしました。', exRo: 'Kissaten de tomodachi to oshaberi shimashita.', exVi: 'Tôi tán gẫu với bạn ở quán nước.', more: '{話|はな}します trung tính; おしゃべりします là nói chuyện phiếm.' },
        { w: 'のんびりします', pos: 'động từ nhóm III', ipa: 'nonbiri shimasu', vi: 'thong thả, nghỉ ngơi', ex: 'しゅうまつはうちでのんびりします。', exRo: 'Shūmatsu wa uchi de nonbiri shimasu.', exVi: 'Cuối tuần tôi nghỉ ngơi ở nhà.', more: 'Hay đi với うちで.' },
        { w: 'かたづけます', pos: 'động từ nhóm II', ipa: 'katazukemasu', vi: 'dọn, thu xếp gọn', ex: 'へやをかたづけてからでかけます。', exRo: 'Heya o katazukete kara dekakemasu.', exVi: 'Dọn phòng xong tôi mới ra ngoài.', more: 'そうじします là quét, lau; かたづけます là cất đồ vào chỗ.' },
        { w: 'しょうせつ', pos: 'danh từ', ipa: 'shōsetsu', vi: 'tiểu thuyết', ex: '{電車|でんしゃ}でしょうせつを{読|よ}んだりします。', exRo: 'Densha de shōsetsu o yondari shimasu.', exVi: 'Trên tàu tôi đọc tiểu thuyết chẳng hạn.', more: 'Chữ Hán 小説 (TIỂU THUYẾT).' },
        { w: 'バーベキュー', pos: 'danh từ', ipa: 'bābekyū', vi: 'tiệc nướng ngoài trời', ex: '{川|かわ}でバーベキューをしました。', exRo: 'Kawa de bābekyū o shimashita.', exVi: 'Chúng tôi nướng thịt ở bờ sông.', more: 'Viết tắt: BBQ.' },
        { w: 'はくぶつかん', pos: 'danh từ', ipa: 'hakubutsukan', vi: 'bảo tàng', ex: 'はくぶつかんへ{行|い}ったことがあります。', exRo: 'Hakubutsukan e itta koto ga arimasu.', exVi: 'Tôi từng tới bảo tàng.', more: 'Chữ Hán 博物館 (BÁC VẬT QUÁN). Bảo tàng mỹ thuật: びじゅつかん.' },
        { w: 'ゆうえんち', pos: 'danh từ', ipa: 'yūenchi', vi: 'công viên giải trí', ex: 'ゆうえんちで{一日中|いちにちじゅう}あそびました。', exRo: 'Yūenchi de ichinichijū asobimashita.', exVi: 'Chúng tôi chơi cả ngày ở công viên giải trí.', more: 'こうえん chỉ là công viên thường.' },
      ],
    },
    { t: 'h', text: '3. Sức khoẻ và lời khuyên' },
    {
      t: 'vocab',
      items: [
        { w: 'つかれます', pos: 'động từ nhóm II', ipa: 'tsukaremasu', vi: 'mệt', ex: 'たくさんあるいて、つかれました。', exRo: 'Takusan aruite, tsukaremashita.', exVi: 'Đi bộ nhiều nên tôi mệt.', more: 'Mệt ngay bây giờ: **つかれました**; mệt suốt dạo này: つかれています.' },
        { w: 'おつかれさまでした', pos: 'câu', ipa: 'otsukaresama deshita', vi: 'anh/chị vất vả rồi', ex: '「おつかれさまでした。」「おつかれさまでした。」', exRo: '"Otsukaresama deshita." "Otsukaresama deshita."', exVi: '"Anh vất vả rồi." "Anh cũng vậy."', more: 'Chào nhau lúc tan làm.' },
        { w: 'やせます', pos: 'động từ nhóm II', ipa: 'yasemasu', vi: 'gầy đi', ex: '{三|さん}キロやせました。', exRo: 'Sankiro yasemashita.', exVi: 'Tôi gầy đi ba cân.', more: 'Người gầy: やせて**います**.' },
        { w: 'ふとります', pos: 'động từ nhóm I', ipa: 'futorimasu', vi: 'béo lên', ex: 'おかしを{食|た}べて、ふとりました。', exRo: 'Okashi o tabete, futorimashita.', exVi: 'Tôi ăn bánh kẹo rồi béo lên.', more: 'Người béo: ふとって**います**. Đừng nói thẳng với người khác.' },
        { w: 'なおります', pos: 'động từ nhóm I', ipa: 'naorimasu', vi: 'khỏi (bệnh)', ex: 'かぜがなおりました。', exRo: 'Kaze ga naorimashita.', exVi: 'Tôi khỏi cảm rồi.', more: 'Thể た: なおっ**た**.' },
        { w: 'マスク', pos: 'danh từ', ipa: 'masuku', vi: 'khẩu trang', ex: 'せきが{出|で}ますから、マスクをしてください。', exRo: 'Seki ga demasu kara, masuku o shite kudasai.', exVi: 'Bị ho thì hãy đeo khẩu trang.', more: 'Đeo: マスクを**します**.' },
        { w: 'ダイエットします', pos: 'động từ nhóm III', ipa: 'daietto shimasu', vi: 'ăn kiêng, giảm cân', ex: '{今月|こんげつ}からダイエットします。', exRo: 'Kongetsu kara daietto shimasu.', exVi: 'Từ tháng này tôi giảm cân.', more: 'Tiếng Anh *diet*.' },
        { w: 'そうだんします', pos: 'động từ nhóm III', ipa: 'sōdan shimasu', vi: 'bàn bạc, xin ý kiến', ex: '{先生|せんせい}にそうだんしたほうがいいです。', exRo: 'Sensei ni sōdan shita hō ga ii desu.', exVi: 'Bạn nên hỏi ý kiến thầy cô.', more: 'Người mình hỏi: に hoặc と. Chữ Hán 相談.' },
        { w: 'れんらくします', pos: 'động từ nhóm III', ipa: 'renraku shimasu', vi: 'liên lạc, báo', ex: 'おくれますから、れんらくしてください。', exRo: 'Okuremasu kara, renraku shite kudasai.', exVi: 'Sẽ trễ nên hãy báo nhé.', more: 'Đi với **に**. Chữ Hán 連絡 (LIÊN LẠC).' },
        { w: 'チェックします', pos: 'động từ nhóm III', ipa: 'chekku shimasu', vi: 'kiểm tra, xem lại', ex: 'メールをチェックしたあとで、かえります。', exRo: 'Mēru o chekku shita ato de, kaerimasu.', exVi: 'Kiểm tra thư xong tôi về.', more: 'Gần nghĩa たしかめます, dùng thân hơn.' },
      ],
    },
    { t: 'h', text: '4. Thay đổi' },
    {
      t: 'vocab',
      items: [
        { w: 'だんだん', pos: 'phó từ', ipa: 'dandan', vi: 'dần dần', ex: 'だんだんさむくなりました。', exRo: 'Dandan samuku narimashita.', exVi: 'Trời lạnh dần.', more: 'Hay đi với なります.' },
        { w: 'きゅうに', pos: 'phó từ', ipa: 'kyū ni', vi: 'đột nhiên', ex: 'きゅうに{雨|あめ}がふりました。', exRo: 'Kyū ni ame ga furimashita.', exVi: 'Trời đột nhiên mưa.', more: 'Chữ Hán 急に (CẤP). Cùng chữ với 急行 (tàu nhanh).' },
        { w: 'かわります', pos: 'động từ nhóm I', ipa: 'kawarimasu', vi: 'thay đổi', ex: 'まちがだいぶかわりました。', exRo: 'Machi ga daibu kawarimashita.', exVi: 'Thị trấn đã đổi khác khá nhiều.', more: 'Thể た: かわっ**た**.' },
        { w: 'だいぶ', pos: 'phó từ', ipa: 'daibu', vi: 'khá nhiều, đáng kể', ex: 'だいぶよくなりました。', exRo: 'Daibu yoku narimashita.', exVi: 'Tôi đỡ nhiều rồi.', more: 'Câu đáp khi được hỏi thăm bệnh.' },
        { w: 'おとなになります', pos: 'cụm từ', ipa: 'otona ni narimasu', vi: 'thành người lớn', ex: '{大人|おとな}になって、やさいがすきになりました。', exRo: 'Otona ni natte, yasai ga suki ni narimashita.', exVi: 'Lớn lên rồi tôi thành ra thích rau.', more: 'Danh từ + **に** + なります.' },
        { w: 'くらくなります', pos: 'cụm từ', ipa: 'kuraku narimasu', vi: 'trời tối đi', ex: '{5時|ごじ}にくらくなりました。', exRo: 'Goji ni kuraku narimashita.', exVi: '5 giờ là trời tối.', more: 'Tính từ い → **く** + なります.' },
        { w: 'てんきがよくなります', pos: 'cụm từ', ipa: 'tenki ga yoku narimasu', vi: 'trời đẹp lên', ex: 'ごご、{天気|てんき}がよくなりました。', exRo: 'Gogo, tenki ga yoku narimashita.', exVi: 'Buổi chiều trời đẹp lên.', more: 'いい → **よく**, không phải いく.' },
        { w: 'にがい', pos: 'tính từ い', ipa: 'nigai', vi: 'đắng', ex: 'このくすりはにがいです。', exRo: 'Kono kusuri wa nigai desu.', exVi: 'Thuốc này đắng.', more: 'Chữ Hán 苦い (KHỔ).' },
      ],
    },
    { t: 'h', text: '5. Số lần và thời điểm' },
    {
      t: 'vocab',
      items: [
        { w: 'いちど', pos: 'danh từ', ipa: 'ichido', vi: 'một lần', ex: 'もういちど{行|い}きたいです。', exRo: 'Mō ichido ikitai desu.', exVi: 'Tôi muốn đi một lần nữa.', more: 'Chữ Hán 一度 (ĐỘ). もういちど (Bài 14) = もういちど.' },
        { w: 'いちども', pos: 'cụm từ', ipa: 'ichido mo', vi: 'chưa lần nào (+ phủ định)', ex: 'かぶきはいちども{見|み}たことがありません。', exRo: 'Kabuki wa ichido mo mita koto ga arimasen.', exVi: 'Kabuki thì tôi chưa xem lần nào.', more: 'Luôn đi với phủ định.' },
        { w: '{何|なん}かいも', pos: 'cụm từ', ipa: 'nankai mo', vi: 'nhiều lần', ex: '{何|なん}かいも{読|よ}みました。', exRo: 'Nankai mo yomimashita.', exVi: 'Tôi đọc nhiều lần rồi.', more: 'Từ để hỏi + も + khẳng định = nhiều.' },
        { w: 'はじめて', pos: 'phó từ', ipa: 'hajimete', vi: 'lần đầu tiên', ex: 'はじめてすしを{食|た}べました。', exRo: 'Hajimete sushi o tabemashita.', exVi: 'Lần đầu tiên tôi ăn sushi.', more: 'Khác **はじめに** (đầu tiên, trước hết).' },
        { w: 'さいきん', pos: 'phó từ', ipa: 'saikin', vi: 'dạo này, gần đây', ex: 'さいきんいそがしいです。', exRo: 'Saikin isogashii desu.', exVi: 'Dạo này tôi bận.', more: 'Chữ Hán 最近 (TỐI CẬN).' },
        { w: 'むかし', pos: 'danh từ', ipa: 'mukashi', vi: 'ngày xưa', ex: 'むかし、ここにえきがありました。', exRo: 'Mukashi, koko ni eki ga arimashita.', exVi: 'Ngày xưa ở đây có nhà ga.', more: 'むかしむかし = ngày xửa ngày xưa.' },
        { w: '～あとで', pos: 'cụm từ', ipa: '～ato de', vi: 'sau khi …', ex: 'しごとのあとで、のみに{行|い}きます。', exRo: 'Shigoto no ato de, nomi ni ikimasu.', exVi: 'Sau giờ làm tôi đi uống.', more: 'V **た** + あとで; N **の** + あとで.' },
        { w: '～とき', pos: 'danh từ', ipa: '～toki', vi: 'lúc, hồi', ex: '{子|こ}どものとき、うみであそびました。', exRo: 'Kodomo no toki, umi de asobimashita.', exVi: 'Hồi nhỏ tôi chơi ở biển.', more: 'N **の** とき. Với động từ học ở Bài 23.' },
        { w: 'このあいだ', pos: 'danh từ', ipa: 'konoaida', vi: 'hôm nọ', ex: 'この{間|あいだ}、すもうを{見|み}ました。', exRo: 'Kono aida, sumō o mimashita.', exVi: 'Hôm nọ tôi xem sumo.', more: 'Nói chuyện thường ngày; viết hay dùng {先日|せんじつ}.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**とまります** ① ngủ lại (ホテルに～) ② dừng lại ({車|くるま}が～): cùng âm, chữ Hán khác nhau. **とめます** là dừng, đỗ xe.',
        '**はじめて** (lần đầu tiên) ↔ **はじめに** (trước hết) ↔ **はじめます** (bắt đầu).',
        '**なおります** (khỏi bệnh) ↔ **よくなります** (khá lên, đỡ).',
        '**つかれました** (vừa mệt) ↔ **つかれています** (đang trong tình trạng mệt).',
        '**あとで** một mình (lát nữa) ↔ **V たあとで** (sau khi V).',
      ],
    },
    {
      t: 'mcq',
      id: 'b19-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: '**いちども** thường đi với:', options: ['câu mệnh lệnh', 'câu phủ định', 'câu mời rủ', 'số tiền'], correct: 1, why: 'いちども～ことがありません = chưa lần nào.' },
        { q: 'Ngủ lại ở nhà trọ: りょかんに ___', options: ['なおります', 'かわります', 'とまります', 'ふとります'], correct: 2, why: 'とまります + に.' },
        { q: '**だんだん** là:', options: ['dần dần', 'đột nhiên', 'nhiều lần', 'lần đầu'], correct: 0, why: 'Đột nhiên là きゅうに.' },
        { q: 'Chào đồng nghiệp lúc tan làm:', options: ['おつかれさまでした。', 'いただきます。', 'おだいじに。', 'はじめまして。'], correct: 0, why: 'おつかれさまでした = anh/chị vất vả rồi.' },
        { q: 'Khỏi cảm: かぜが ___', options: ['かわりました', 'とまりました', 'つかれました', 'なおりました'], correct: 3, why: 'なおります = khỏi bệnh.' },
        { q: '**のんびりします** là:', options: ['tán gẫu với bạn', 'lái xe đi chơi', 'nghỉ ngơi thong thả', 'dọn dẹp phòng'], correct: 2, why: 'Tán gẫu là おしゃべりします.' },
        { q: 'Hỏi ý kiến thầy cô: {先生|せんせい}に ___', options: ['ドライブします', 'そうだんします', 'ダイエットします', 'キャンプします'], correct: 1, why: 'そうだんします = xin ý kiến, bàn bạc.' },
        { q: '**さいきん** là:', options: ['ngày xưa', 'hôm nọ', 'lần sau', 'dạo này'], correct: 3, why: 'Ngày xưa là むかし.' },
        { q: 'Nghệ thuật cắm hoa:', options: ['いけばな', 'おりがみ', 'さどう', 'かぶき'], correct: 0, why: 'さどう là trà đạo, おりがみ là gấp giấy.' },
        { q: '"Lần đầu tiên tôi ăn natto": ___ なっとうを{食|た}べました。', options: ['はじめに', 'はじめて', 'はじめ', 'はじめます'], correct: 1, why: 'はじめて = lần đầu tiên.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b19-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: thể た, 〜た ことが あります, 〜たり 〜たり します, 〜た あとで, 〜た ほうが いい, 〜く・に なります',
  goal: 'Đổi mọi động từ sang thể た; nói kinh nghiệm, kể việc tiêu biểu, việc làm sau, lời khuyên và sự thay đổi.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① thể た ② V た ことが あります ③ ことがあります hay ました? ④ V たり、V たり します ⑤ V た あとで ⑥ V た ほうが いいです ⑦ ～く・～に なります.',
        'Chia thể て vững thì điểm ① chỉ mất năm phút.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Thể た — {食|た}べて → {食|た}べた' },
    {
      t: 'p',
      text: '**Thể た** là dạng quá khứ ở thể ngắn. Cách làm: lấy **thể て** (Bài 14), đổi **て → た**, **で → だ**. Không có ngoại lệ mới nào.',
    },
    {
      t: 'table',
      caption: 'Từ て sang た',
      head: ['Nhóm', 'ます', 'て', 'た'],
      rows: [
        ['I · い ち り', '{買|か}います · まちます · とります', '{買|か}って · まって · とって', '{買|か}っ**た** · まっ**た** · とっ**た**'],
        ['I · み び に', '{飲|の}みます · あそびます', '{飲|の}んで · あそんで', '{飲|の}ん**だ** · あそん**だ**'],
        ['I · き ぎ', '{書|か}きます · およぎます', '{書|か}いて · およいで', '{書|か}い**た** · およい**だ**'],
        ['I · し', '{話|はな}します', '{話|はな}して', '{話|はな}し**た**'],
        ['I · riêng', '**{行|い}きます**', '{行|い}**って**', '{行|い}っ**た**'],
        ['II', '{食|た}べます · {見|み}ます', '{食|た}べて · {見|み}て', '{食|た}べ**た** · {見|み}**た**'],
        ['III', 'します · {来|き}ます', 'して · {来|き}て', 'し**た** · {来|き}**た**'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'て → た',
          vi: '食べて → 食べた',
          examples: [
            { en: 'これはきのう{食|た}べたケーキです。', ro: 'Kore wa kinō tabeta kēki desu.', vi: 'Đây là cái bánh tôi ăn hôm qua.' },
          ],
        },
        {
          formula: 'で → だ',
          vi: '飲んで → 飲んだ',
          examples: [
            { en: 'くすりを{飲|の}んだあとで、ねました。', ro: 'Kusuri o nonda ato de, nemashita.', vi: 'Uống thuốc xong tôi ngủ.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Thể た cùng nghĩa với **ました** nhưng ngắn. Đứng một mình cuối câu thì là lối nói **thân mật** (Bài 20); bài này nó đứng **giữa câu**, trước ことがあります, あとで, ほうがいい.',
        '**{来|き}た** đọc **きた**, giống {来|き}て. **{来|く}る** くる, **{来|こ}ない** こない.',
        'Câu "これはきのう{食|た}べたケーキです": động từ đứng trước danh từ, học kỹ ở Bài 22.',
      ],
    },
    { t: 'rule', formula: 'Thể て: て → た, で → だ', vi: 'Chia sai て thì sẽ sai cả た.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{飲|の}んた~~ → **{飲|の}んだ**; ~~およいた~~ → **およいだ**. て có dấu thì た cũng có dấu.',
        '~~行いた~~ → **{行|い}った**.',
        '~~{食|た}べった~~ → **{食|た}べた**: nhóm II không có っ.',
        '~~{飲|の}みました ことが あります~~ → **{飲|の}んだ**ことがあります: trước こと không dùng ました.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② V た ことが あります — Đã từng V' },
    {
      t: 'p',
      text: 'Nghĩa đen là "có việc đã V". Mẫu này nói **kinh nghiệm** trong đời, không nói lúc nào. Dùng cho việc đáng kể: đi nước ngoài, leo núi, ăn món lạ.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V た ことが あります',
          vi: 'Đã từng V',
          examples: [
            { en: '{日本|にほん}のえいがを{見|み}たことがあります。', ro: 'Nihon no eiga o mita koto ga arimasu.', vi: 'Tôi đã từng xem phim Nhật.' },
            { en: 'すもうを{二|に}かい{見|み}たことがあります。', ro: 'Sumō o nikai mita koto ga arimasu.', vi: 'Tôi đã xem sumo hai lần.' },
          ],
        },
        {
          formula: 'V た ことが ありません',
          vi: 'Chưa từng V',
          examples: [
            { en: 'なっとうを{食|た}べたことがありません。', ro: 'Nattō o tabeta koto ga arimasen.', vi: 'Tôi chưa từng ăn natto.' },
            { en: 'ひこうきにいちどものったことがありません。', ro: 'Hikōki ni ichido mo notta koto ga arimasen.', vi: 'Tôi chưa đi máy bay lần nào.' },
          ],
        },
        {
          formula: 'V た ことが ありますか',
          vi: 'Đã từng V chưa?',
          examples: [
            { en: '{京都|きょうと}へ{行|い}ったことがありますか。', ro: 'Kyōto e itta koto ga arimasu ka.', vi: 'Bạn đã từng tới Kyoto chưa?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'かぶきを{見|み}たことがありますか。', ro: 'Kabuki o mita koto ga arimasu ka.', vi: 'Bạn đã từng xem kabuki chưa?' },
        { who: 'ラン', role: 'a', text: 'はい、いちどあります。', ro: 'Hai, ichido arimasu.', vi: 'Rồi, một lần.' },
        { who: 'マイク', role: 'b', text: 'ゆかたをきたことはありますか。', ro: 'Yukata o kita koto wa arimasu ka.', vi: 'Còn mặc yukata thì từng chưa?' },
        { who: 'ラン', role: 'a', text: 'いいえ、ありません。きてみたいです。', ro: 'Iie, arimasen. Kite mitai desu.', vi: 'Chưa. Mình muốn mặc thử.' },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — [ ] ことが あります',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['học trà đạo', 'さどうをならったことがあります。', 'Sadō o naratta koto ga arimasu.'],
        ['trọ ở nhà trọ Nhật', 'りょかんにとまったことがあります。', 'Ryokan ni tomatta koto ga arimasu.'],
        ['gặp người nổi tiếng', 'ゆうめいな{人|ひと}に{会|あ}ったことがあります。', 'Yūmeina hito ni atta koto ga arimasu.'],
        ['nấu món Nhật', '{日本|にほん}りょうりをつくったことがあります。', 'Nihonryōri o tsukutta koto ga arimasu.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Đáp ngắn: **はい、あります** ／ **いいえ、ありません**. Không đáp ~~はい、{見|み}ました~~ cho câu hỏi kinh nghiệm.',
        'Số lần đứng trước động từ: **{二|に}かい**{見|み}たことがあります; **いちども**{見|み}たことがありません.',
        '**きてみたい** = muốn mặc **thử**. V てみます (thử V) là mẫu N4, ở đây chỉ cần hiểu.',
      ],
    },
    { t: 'rule', formula: 'V た + ことが あります ／ ありません', vi: 'Đuôi あります không chia quá khứ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{見|み}ることがあります~~ nghĩa khác hẳn: "có khi tôi xem". Kinh nghiệm phải là **{見|み}た**ことがあります.',
        '~~{見|み}たことがありました~~ khi nói "tôi từng xem rồi" → **{見|み}たことがあります**.',
        '~~まだ{見|み}たことがあります~~ → まだ{見|み}たことが**ありません** (vẫn chưa từng xem).',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ ことが あります hay ました?' },
    {
      t: 'p',
      text: 'Hai câu đều nói chuyện đã qua. Khác ở chỗ **có gắn với một lúc cụ thể hay không**.',
    },
    {
      t: 'table',
      caption: 'Chọn mẫu nào?',
      head: ['', 'V たことがあります', 'V ました'],
      rows: [
        ['Nói về', 'kinh nghiệm, "đã có trong đời"', 'một việc đã xảy ra lúc đó'],
        ['Đi với', 'いちど, {二|に}かい, いちども, {子|こ}どものとき', 'きのう, {先週|せんしゅう}, きょねんの{八月|はちがつ}'],
        ['Câu hỏi', '{行|い}ったことがありますか。', '**いつ**{行|い}きましたか。'],
        ['Ví dụ', '{京都|きょうと}へ{行|い}った**ことがあります**。', '{先月|せんげつ}{京都|きょうと}へ{行|い}き**ました**。'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Đi từ kinh nghiệm tới chi tiết',
      lines: [
        { who: 'キム', role: 'c', text: 'たなかさんはベトナムへ{行|い}ったことがありますか。', ro: 'Tanaka-san wa Betonamu e itta koto ga arimasu ka.', vi: 'Tanaka từng sang Việt Nam chưa?' },
        { who: 'たなか', role: 'b', text: 'はい、いちどあります。', ro: 'Hai, ichido arimasu.', vi: 'Rồi, một lần.' },
        { who: 'キム', role: 'c', text: 'いつ{行|い}きましたか。', ro: 'Itsu ikimashita ka.', vi: 'Bạn đi khi nào?' },
        { who: 'たなか', role: 'b', text: '{二年|にねん}まえに{行|い}きました。フォーがおいしかったです。', ro: 'Ninen mae ni ikimashita. Fō ga oishikatta desu.', vi: 'Mình đi hai năm trước. Phở ngon lắm.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Hội thoại tự nhiên đi theo hai bước: hỏi **～たことがありますか** trước, có rồi thì hỏi **いつ, だれと, どうでしたか** bằng ました.',
        'Ở mức này hãy nhớ: có **ngày giờ cụ thể gần đây** thì dùng ました.',
        'Việc hằng ngày (ăn sáng, đi làm) không dùng ことがあります: ~~あさごはんを{食|た}べたことがあります~~ nghe như cả đời mới ăn sáng một lần.',
      ],
    },
    { t: 'rule', formula: 'Kinh nghiệm → たことがあります ｜ lúc cụ thể → ました', vi: 'Có いつ, きのう, {先週|せんしゅう} thì ました.' },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ V たり、V たり します — Lúc thì, lúc thì' },
    {
      t: 'p',
      text: 'Kể **vài việc tiêu biểu**, ngụ ý còn việc khác, không nói thứ tự. Mỗi động từ ở **thể た + り**, cuối cùng là **します**. Thì của câu do します quyết định.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V1 たり、V2 たり します',
          vi: 'Lúc thì V1, lúc thì V2',
          examples: [
            { en: 'にちようびはそうじしたり、りょうりをつくったりします。', ro: 'Nichiyōbi wa sōji shitari, ryōri o tsukuttari shimasu.', vi: 'Chủ nhật tôi dọn dẹp, nấu ăn.' },
            { en: 'テレビを{見|み}たり、ゲームをしたりしました。', ro: 'Terebi o mitari, gēmu o shitari shimashita.', vi: 'Tôi xem tivi, chơi điện tử.' },
          ],
        },
        {
          formula: '… たり、… たり + đuôi khác',
          vi: 'ghép với たい, てください…',
          examples: [
            { en: '{日本|にほん}でりょこうしたり、{友|とも}だちとあそんだりしたいです。', ro: 'Nihon de ryokō shitari, tomodachi to asondari shitai desu.', vi: 'Ở Nhật tôi muốn đi du lịch, đi chơi với bạn.' },
            { en: 'としょかんで{食|た}べたり、{飲|の}んだりしないでください。', ro: 'Toshokan de tabetari, nondari shinaide kudasai.', vi: 'Trong thư viện xin đừng ăn uống.' },
          ],
        },
        {
          formula: 'V1 たり、V2 たり (trái nghĩa)',
          vi: 'hết … lại …',
          examples: [
            { en: '{子|こ}どもがへやを{出|で}たり、{入|はい}ったりしています。', ro: 'Kodomo ga heya o detari, haittari shite imasu.', vi: 'Đứa trẻ cứ ra ra vào vào phòng.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'て … て ↔ たり … たり',
      head: ['', '～て、～て (Bài 16)', '～たり、～たり'],
      rows: [
        ['Thứ tự', 'có: việc trước, việc sau', 'không nói thứ tự'],
        ['Liệt kê', 'đủ các việc', 'vài việc tiêu biểu'],
        ['Ví dụ', '{6時|ろくじ}におき**て**、シャワーをあび**て**、でかけます。', '{休|やす}みの{日|ひ}はそうじし**たり**、{本|ほん}を{読|よ}ん**だり**します。'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: '{休|やす}みの{日|ひ}は{何|なに}をしますか。', ro: 'Yasumi no hi wa nani o shimasu ka.', vi: 'Ngày nghỉ bạn làm gì?' },
        { who: 'マイク', role: 'b', text: 'ギターをひいたり、{友|とも}だちとサッカーをしたりします。', ro: 'Gitā o hiitari, tomodachi to sakkā o shitari shimasu.', vi: 'Mình chơi ghi ta, đá bóng với bạn.' },
        { who: 'たなか', role: 'b', text: 'きのうは？', ro: 'Kinō wa?', vi: 'Hôm qua thì sao?' },
        { who: 'マイク', role: 'b', text: 'きのうはかたづけたり、せんたくしたりしました。', ro: 'Kinō wa katazuketari, sentaku shitari shimashita.', vi: 'Hôm qua mình dọn đồ, giặt giũ.' },
      ],
    },
    { t: 'rule', formula: 'V たり、V たり + します', vi: 'Quên します là câu cụt.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{飲|の}んたり~~ → **{飲|の}んだり**.',
        '~~{読|よ}んだり、{聞|き}いたりです~~ → **{読|よ}んだり、{聞|き}いたりします**.',
        '~~{読|よ}みましたり~~ → **{読|よ}んだり**: たり bám vào thể た, không bám ました.',
        'Kể cả ngày theo giờ giấc thì dùng て, không dùng たり.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ V た あとで ・ N の あとで — Sau khi' },
    {
      t: 'p',
      text: '**あとで** ngược với まえに của Bài 18. Trước まえに là thể từ điển (việc chưa xảy ra); trước **あとで** là **thể た** (việc đã xong).',
    },
    {
      t: 'table',
      caption: 'Hai phía của một mốc',
      head: ['', 'Động từ', 'Danh từ'],
      rows: [
        ['**まえに** (trước)', '{食|た}べ**る** まえに', 'しょくじ**の** まえに'],
        ['**あとで** (sau)', '{食|た}べ**た** あとで', 'しょくじ**の** あとで'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V た あとで、…',
          vi: 'Sau khi V',
          examples: [
            { en: 'しゅくだいをしたあとで、ゲームをします。', ro: 'Shukudai o shita ato de, gēmu o shimasu.', vi: 'Làm bài tập xong tôi chơi điện tử.' },
            { en: 'じゅぎょうがおわったあとで、{先生|せんせい}にそうだんしました。', ro: 'Jugyō ga owatta ato de, sensei ni sōdan shimashita.', vi: 'Sau khi giờ học kết thúc tôi đã hỏi ý kiến cô.' },
          ],
        },
        {
          formula: 'N の あとで、…',
          vi: 'Sau N',
          examples: [
            { en: 'しごとのあとで、{本|ほん}やへ{行|い}きます。', ro: 'Shigoto no ato de, hon\'ya e ikimasu.', vi: 'Sau giờ làm tôi tới hiệu sách.' },
            { en: 'えいがのあとで、コーヒーを{飲|の}みませんか。', ro: 'Eiga no ato de, kōhī o nomimasen ka.', vi: 'Xem phim xong mình uống cà phê nhé?' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'ラン', role: 'a', text: 'くすりはいつ{飲|の}みますか。', ro: 'Kusuri wa itsu nomimasu ka.', vi: 'Thuốc thì uống lúc nào ạ?' },
        { who: 'いしゃ', role: 'b', text: 'ごはんを{食|た}べたあとで、{飲|の}んでください。', ro: 'Gohan o tabeta ato de, nonde kudasai.', vi: 'Ăn cơm xong thì uống nhé.' },
        { who: 'ラン', role: 'a', text: 'ねるまえにも{飲|の}みますか。', ro: 'Neru mae ni mo nomimasu ka.', vi: 'Trước khi ngủ cũng uống ạ?' },
        { who: 'いしゃ', role: 'b', text: 'いいえ、ねるまえには{飲|の}まなくてもいいです。', ro: 'Iie, neru mae ni wa nomanakute mo ii desu.', vi: 'Không, trước khi ngủ thì không cần.' },
      ],
    },
    {
      t: 'note',
      title: 'たあとで ↔ てから',
      items: [
        'Cùng nghĩa "sau khi". Ở mức này: **てから** nhấn "xong việc này **rồi mới**", **たあとで** chỉ nói trình tự trước sau.',
        '**ごはんのあとで** gọn hơn ごはんを{食|た}べたあとで.',
        '**あとで** một mình = lát nữa: **あとで**{電話|でんわ}します.',
      ],
    },
    { t: 'rule', formula: 'V た ／ N の + あとで', vi: 'まえに đi với thể từ điển, あとで đi với thể た.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{食|た}べるあとで~~ → **{食|た}べたあとで**, kể cả khi nói chuyện tương lai: あした{食|た}べ**た**あとで{行|い}きます.',
        '~~{食|た}べたまえに~~ → **{食|た}べるまえに**.',
        '~~{食|た}べたのあとで~~: động từ không có の.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ V た ほうが いいです — Nên V' },
    {
      t: 'p',
      text: '**ほうが いい** nghĩa là "phía này tốt hơn", dùng để **khuyên**. Khuyên làm: **thể た**. Khuyên đừng: **thể ない**. Thêm よ cho thân thiện.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V た ほうが いいですよ',
          vi: 'Nên V',
          examples: [
            { en: 'びょういんへ{行|い}ったほうがいいですよ。', ro: 'Byōin e itta hō ga ii desu yo.', vi: 'Bạn nên đi bệnh viện.' },
            { en: 'もう{少|すこ}しねたほうがいいです。', ro: 'Mō sukoshi neta hō ga ii desu.', vi: 'Nên ngủ thêm một chút.' },
          ],
        },
        {
          formula: 'V ない ほうが いいですよ',
          vi: 'Không nên V',
          examples: [
            { en: 'おさけをたくさん{飲|の}まないほうがいいです。', ro: 'Osake o takusan nomanai hō ga ii desu.', vi: 'Không nên uống nhiều rượu.' },
            { en: 'よるおそくコーヒーを{飲|の}まないほうがいいですよ。', ro: 'Yoru osoku kōhī o nomanai hō ga ii desu yo.', vi: 'Khuya rồi không nên uống cà phê.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Từ nhẹ tới mạnh',
      head: ['Câu', 'Sắc thái'],
      rows: [
        ['はやくねて**ください**。', 'nhờ, dặn'],
        ['はやくね**たほうがいいです**よ。', '**khuyên**: làm thế tốt hơn'],
        ['はやくね**なければなりません**。', 'bắt buộc phải'],
        ['おさけを{飲|の}ん**ではいけません**。', 'cấm'],
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'キム', role: 'c', text: 'さいきん、ふとりました。ダイエットしたほうがいいですか。', ro: 'Saikin, futorimashita. Daietto shita hō ga ii desu ka.', vi: 'Dạo này mình béo lên. Có nên ăn kiêng không?' },
        { who: 'ラン', role: 'a', text: 'うーん、まずうんどうしたほうがいいですよ。', ro: 'Ūn, mazu undō shita hō ga ii desu yo.', vi: 'Ừm, trước hết nên vận động đi.' },
        { who: 'キム', role: 'c', text: 'おかしは？', ro: 'Okashi wa?', vi: 'Còn bánh kẹo?' },
        { who: 'ラン', role: 'a', text: 'よるは{食|た}べないほうがいいですね。', ro: 'Yoru wa tabenai hō ga ii desu ne.', vi: 'Buổi tối thì không nên ăn nhỉ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Câu này khá thẳng: hàm ý "không làm thì không hay đâu". Ở mức này, với thầy cô hay cấp trên thì tránh khuyên kiểu này.',
        'Khuyên **làm** luôn là thể た dù việc chưa xảy ra. Vế **đừng** thì là {飲|の}ま**ない**, không phải ~~{飲|の}まなかった~~.',
      ],
    },
    { t: 'rule', formula: 'V た ／ V ない + ほうが いいです', vi: 'Khuyên làm: た. Khuyên đừng: ない.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{行|い}ってほうがいいです~~ → **{行|い}ったほうがいいです**.',
        '~~{飲|の}んだないほうがいい~~ → **{飲|の}まないほうがいい**.',
        '~~{行|い}ったほうはいいです~~ → ほう**が**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ～く なります ・ ～に なります — Trở nên' },
    {
      t: 'p',
      text: '**なります** (trở thành) đã gặp ở Bài 13 với danh từ: {先生|せんせい}**に**なります. Với tính từ い thì đổi い → **く**; với tính từ な và danh từ thì thêm **に**.',
    },
    {
      t: 'table',
      caption: 'Ghép với なります',
      head: ['Loại từ', 'Cách ghép', 'Ví dụ'],
      rows: [
        ['Tính từ い', 'bỏ い + **く** なります', 'さむい → さむ**く**なります · {大|おお}きい → {大|おお}き**く**なります'],
        ['いい', '**よく** なります', '{天気|てんき}が**よく**なりました'],
        ['Tính từ な', '**に** なります', '{元気|げんき}**に**なります · {上手|じょうず}**に**なります'],
        ['Danh từ', '**に** なります', 'はる**に**なります · {大人|おとな}**に**なります'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'い → く なります',
          vi: 'Trở nên …',
          examples: [
            { en: 'だんだんあつくなりました。', ro: 'Dandan atsuku narimashita.', vi: 'Trời nóng dần.' },
            { en: '{日本語|にほんご}がおもしろくなりました。', ro: 'Nihongo ga omoshiroku narimashita.', vi: 'Tiếng Nhật đã trở nên thú vị.' },
          ],
        },
        {
          formula: 'な ／ N に なります',
          vi: 'Trở nên, thành …',
          examples: [
            { en: 'へやがきれいになりました。', ro: 'Heya ga kirei ni narimashita.', vi: 'Phòng đã sạch đẹp.' },
            { en: 'もう{12時|じゅうにじ}になりました。', ro: 'Mō jūniji ni narimashita.', vi: 'Đã 12 giờ rồi.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'かぜはよくなりましたか。', ro: 'Kaze wa yoku narimashita ka.', vi: 'Em đỡ cảm chưa?' },
        { who: 'マイク', role: 'b', text: 'はい、だいぶよくなりました。', ro: 'Hai, daibu yoku narimashita.', vi: 'Dạ, đỡ nhiều rồi ạ.' },
        { who: 'やまだ先生', role: 'c', text: '{日本語|にほんご}も{上手|じょうず}になりましたね。', ro: 'Nihongo mo jōzu ni narimashita ne.', vi: 'Tiếng Nhật cũng giỏi lên rồi nhỉ.' },
        { who: 'マイク', role: 'b', text: 'いいえ、まだまだです。', ro: 'Iie, madamada desu.', vi: 'Dạ chưa đâu ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Sự thay đổi đã thấy được thì nói **なりました**; sắp xảy ra thì **なります**: {5時|ごじ}にくらく**なります**.',
        '**すき** là tính từ な: なっとうが**すきになりました** (thành ra thích).',
        '**きれい** kết thúc bằng い nhưng là tính từ な → **きれいになります**, không phải ~~きれくなります~~.',
      ],
    },
    { t: 'rule', formula: 'い → く ／ な, N → に + なります', vi: 'いい → よく.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~さむいになりました~~ → **さむくなりました**.',
        '~~{元気|げんき}くなりました~~ → **{元気|げんき}になりました**.',
        '~~{先生|せんせい}がなりたい~~ → {先生|せんせい}**に**なりたいです.',
      ],
    },
    { t: 'h', text: 'Luyện ngữ pháp Bài 19' },
    {
      t: 'quiz',
      id: 'b19-np-chia',
      title: 'Đổi sang thể た',
      kind: 'fill',
      items: [
        { q: '{飲|の}みます → ___', answers: ['飲んだ', 'のんだ'], why: '{飲|の}んで → {飲|の}んだ.' },
        { q: '{食|た}べます → ___', answers: ['食べた', 'たべた'], why: 'Nhóm II.' },
        { q: '{行|い}きます → ___', answers: ['行った', 'いった'], why: 'Ngoại lệ: {行|い}って → {行|い}った.' },
        { q: '{来|き}ます → ___', answers: ['来た', 'きた'], why: 'Đọc きた.' },
        { q: 'します → ___', answers: ['した'], why: 'Nhóm III.' },
        { q: '{買|か}います → ___', answers: ['買った', 'かった'], why: 'い → った.' },
        { q: 'およぎます → ___', answers: ['およいだ', '泳いだ'], why: 'およいで → およいだ.' },
        { q: 'あそびます → ___', answers: ['あそんだ', '遊んだ'], why: 'び → んだ.' },
        { q: '{話|はな}します → ___', answers: ['話した', 'はなした'], why: 'し → した.' },
        { q: '{聞|き}きます → ___', answers: ['聞いた', 'きいた'], why: 'き → いた.' },
        { q: 'とまります → ___', answers: ['とまった', '泊まった', '止まった'], why: 'り → った.' },
        { q: 'かたづけます → ___', answers: ['かたづけた', '片付けた', '片づけた'], why: 'Nhóm II.' },
      ],
    },
    {
      t: 'build',
      id: 'b19-np-ghep',
      title: 'Ghép câu — Bài 19',
      items: [
        { vi: 'Tôi đã từng ăn sushi.', chips: ['すしを', '{食|た}べた', 'ことが', 'あります。', '{食|た}べる'], answer: ['すしを', '{食|た}べた', 'ことが', 'あります。'], ro: 'Sushi o tabeta koto ga arimasu.' },
        { vi: 'Tôi chưa xem kabuki lần nào.', chips: ['かぶきは', 'いちども', '{見|み}たことが', 'ありません。', 'あります'], answer: ['かぶきは', 'いちども', '{見|み}たことが', 'ありません。'], alt: [['いちども', 'かぶきは', '{見|み}たことが', 'ありません。']], ro: 'Kabuki wa ichido mo mita koto ga arimasen.' },
        { vi: 'Chủ nhật tôi đọc sách, nghe nhạc.', chips: ['にちようびは', '{本|ほん}を{読|よ}んだり、', 'おんがくを{聞|き}いたり', 'します。', 'です'], answer: ['にちようびは', '{本|ほん}を{読|よ}んだり、', 'おんがくを{聞|き}いたり', 'します。'], alt: [['にちようびは', 'おんがくを{聞|き}いたり', '{本|ほん}を{読|よ}んだり、', 'します。']], ro: 'Nichiyōbi wa hon o yondari, ongaku o kiitari shimasu.' },
        { vi: 'Uống thuốc xong tôi ngủ.', chips: ['くすりを', '{飲|の}んだ', 'あとで、', 'ねました。', '{飲|の}む'], answer: ['くすりを', '{飲|の}んだ', 'あとで、', 'ねました。'], ro: 'Kusuri o nonda ato de, nemashita.' },
        { vi: 'Bạn nên đi bệnh viện.', chips: ['びょういんへ', '{行|い}った', 'ほうが', 'いいですよ。', '{行|い}って'], answer: ['びょういんへ', '{行|い}った', 'ほうが', 'いいですよ。'], ro: 'Byōin e itta hō ga ii desu yo.' },
        { vi: 'Không nên uống nhiều rượu.', chips: ['おさけを', 'たくさん', '{飲|の}まない', 'ほうが', 'いいです。', '{飲|の}まなかった'], answer: ['おさけを', 'たくさん', '{飲|の}まない', 'ほうが', 'いいです。'], alt: [['たくさん', 'おさけを', '{飲|の}まない', 'ほうが', 'いいです。']], ro: 'Osake o takusan nomanai hō ga ii desu.' },
        { vi: 'Trời lạnh dần.', chips: ['だんだん', 'さむく', 'なりました。', 'さむいに'], answer: ['だんだん', 'さむく', 'なりました。'], ro: 'Dandan samuku narimashita.' },
        { vi: 'Sau giờ làm tôi gặp bạn.', chips: ['しごと', 'の', 'あとで、', '{友|とも}だちに', '{会|あ}います。', 'した'], answer: ['しごと', 'の', 'あとで、', '{友|とも}だちに', '{会|あ}います。'], ro: 'Shigoto no ato de, tomodachi ni aimasu.' },
        { vi: 'Bạn từng tới Kyoto chưa?', chips: ['{京都|きょうと}へ', '{行|い}った', 'ことが', 'ありますか。', 'いきます'], answer: ['{京都|きょうと}へ', '{行|い}った', 'ことが', 'ありますか。'], ro: 'Kyōto e itta koto ga arimasu ka.' },
        { vi: 'Phòng đã sạch đẹp.', chips: ['へやが', 'きれい', 'に', 'なりました。', 'く'], answer: ['へやが', 'きれい', 'に', 'なりました。'], ro: 'Heya ga kirei ni narimashita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b19-np-dien',
      title: 'Điền từ hoặc dạng đúng',
      kind: 'fill',
      items: [
        { q: 'ふじ{山|さん}に ___ ことがありますか。（のぼります）', answers: ['のぼった', '登った'], why: 'り → った.' },
        { q: 'へやを ___ り、せんたくしたりしました。（かたづけます）', answers: ['かたづけた', '片付けた', '片づけた'], why: 'Thể た + り.' },
        { q: 'しょくじ ___ あとで、さんぽしましょう。', answers: ['の'], why: 'Danh từ + の + あとで.' },
        { q: 'はやく ___ ほうがいいですよ。（ねます）', answers: ['ねた', '寝た'], why: 'Khuyên làm → thể た.' },
        { q: '{今日|きょう}はおふろに ___ ほうがいいです。（{入|はい}ります · đừng）', answers: ['入らない', 'はいらない'], why: 'Khuyên đừng → thể ない.' },
        { q: '{天気|てんき}が ___ なりました。（いい）', answers: ['よく', '良く'], why: 'いい → よく.' },
        { q: '{子|こ}どもは7さい ___ なりました。', answers: ['に'], why: 'Danh từ + に なります.' },
        { q: 'なっとうをいちども{食|た}べたことが ___。', answers: ['ありません', 'ないです'], why: 'いちども + phủ định.' },
        { q: 'うみでおよいだり、バーベキューをしたり ___。（quá khứ）', answers: ['しました'], why: 'たり～たり + します, thì ở cuối.' },
        { q: 'しゅくだいが ___ あとで、テレビを{見|み}ます。（おわります）', answers: ['おわった', '終わった'], why: 'Trước あとで: thể た.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi từng trọ ở nhà trọ Nhật":', options: ['りょかんにとまることができます。', 'りょかんにとまったことがあります。', 'りょかんにとまってことがあります。', 'りょかんにとまりましたことです。'], correct: 1, why: 'Kinh nghiệm → thể た + ことがあります.' },
        { q: 'Hỏi "**khi nào** bạn đi Kyoto?":', options: ['いつ{京都|きょうと}へ{行|い}ったことがありますか。', 'いつ{京都|きょうと}へ{行|い}ったりしますか。', 'いつ{京都|きょうと}へ{行|い}ったほうがいいか。', 'いつ{京都|きょうと}へ{行|い}きましたか。'], correct: 3, why: 'Hỏi thời điểm cụ thể → ました.' },
        { q: 'Thể た của **{読|よ}みます**:', options: ['{読|よ}んだ', '{読|よ}んた', '{読|よ}みた', '読った'], correct: 0, why: 'み → んだ.' },
        { q: '"Cuối tuần tôi mua sắm, xem phim":', options: ['{買|か}いものしたり、えいがを{見|み}たりです。', '{買|か}いものするたり、えいがを{見|み}るたりします。', '{買|か}いものしたり、えいがを{見|み}たりします。', '{買|か}いものしましたり、えいがを{見|み}ましたり。'], correct: 2, why: 'V たり、V たり します.' },
        { q: 'Bạn bị đau răng. Lời khuyên đúng:', options: ['はいしゃへ{行|い}ったほうがいいですよ。', 'はいしゃへ{行|い}くほうがありますよ。', 'はいしゃへ{行|い}ったことがありますよ。', 'はいしゃへ{行|い}ったりしますよ。'], correct: 0, why: 'Khuyên → たほうがいい.' },
        { q: '"Trước khi ăn" và "sau khi ăn":', options: ['{食|た}べたまえに・{食|た}べるあとで', '{食|た}べるまえに・{食|た}べたあとで', '{食|た}べるまえに・{食|た}べるあとで', '{食|た}べたまえに・{食|た}べたあとで'], correct: 1, why: 'まえに + thể từ điển, あとで + thể た.' },
        { q: 'Câu nào **SAI**?', options: ['さむくなりました。', '{元気|げんき}になりました。', 'さむいになりました。', 'はるになりました。'], correct: 2, why: 'Tính từ い → く + なります.' },
        { q: '"Không nên hút thuốc":', options: ['たばこをすわなかったほうがいいです。', 'たばこをすわないでほうがいいです。', 'たばこをすったほうがいいです。', 'たばこをすわないほうがいいです。'], correct: 3, why: 'Khuyên đừng → thể ない + ほうがいい.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b19-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 見学・新年・火山・金魚・古本・先日・半年・気分',
  goal: 'Đọc 8 từ ghép, đọc trôi thể た viết bằng chữ Hán, viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép làm từ chữ N5 đã học.',
        '**{古本|ふるほん}** đọc **ふるほん**, **{半年|はんとし}** đọc **はんとし**: nửa âm Hán, nửa âm Nhật. Học thuộc cả từ.',
        '**{火山|かざん}** đọc **かざん**: {山|やま} サン thành ザン.',
        '**{来|き}た** đọc **きた**. Đã đủ bốn dạng: きます · くる · こない · きた.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['見学', 'KIẾN HỌC', '{見学|けんがく}', 'tham quan (để học hỏi)', '{見|み}ます · {学校|がっこう}'],
        ['新年', 'TÂN NIÊN', '{新年|しんねん}', 'năm mới', '{新聞|しんぶん} · {来年|らいねん}'],
        ['火山', 'HOẢ SƠN', '{火山|かざん}', 'núi lửa', '{火曜日|かようび} · {山|やま}'],
        ['金魚', 'KIM NGƯ', '{金魚|きんぎょ}', 'cá vàng', 'お{金|かね} · {魚|さかな}'],
        ['古本', 'CỔ BẢN', '{古本|ふるほん}', 'sách cũ', '{古|ふる}い · {本|ほん}'],
        ['先日', 'TIÊN NHẬT', '{先日|せんじつ}', 'hôm nọ, bữa trước', '{先生|せんせい} · {日|ひ}'],
        ['半年', 'BÁN NIÊN', '{半年|はんとし}', 'nửa năm', '{半|はん} · {今年|ことし}'],
        ['気分', 'KHÍ PHẦN', '{気分|きぶん}', 'tâm trạng, cảm giác trong người', '{天気|てんき} · {分|わ}かります'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**On + on**: {見学|けんがく} ケンガク, {新年|しんねん} シンネン, {先日|せんじつ} センジツ, {気分|きぶん} キブン.',
        '**Biến âm**: {火山|かざん} カ·**ザン**, {金魚|きんぎょ} キン·**ギョ** ({魚|さかな} đọc ギョ).',
        '**Kun + on** hoặc **on + kun**: {古本|ふるほん} ふる·ホン, {半年|はんとし} ハン·とし.',
        '**{気分|きぶん}がいいです** = thấy dễ chịu; **{気分|きぶん}がわるいです** = thấy khó chịu trong người, buồn nôn.',
        'Phú Sĩ là {火山|かざん} đấy: ふじ{山|さん}は**{火山|かざん}**です.',
      ],
    },
    {
      t: 'table',
      caption: 'Bốn dạng của động từ viết bằng chữ Hán',
      head: ['ます', 'Từ điển', 'ない', 'た'],
      rows: [
        ['{行|い}きます', '{行|い}く', '{行|い}かない', '{行|い}った'],
        ['{来|き}ます', '{来|く}る', '{来|こ}ない', '{来|き}た'],
        ['{飲|の}みます', '{飲|の}む', '{飲|の}まない', '{飲|の}んだ'],
        ['{読|よ}みます', '{読|よ}む', '{読|よ}まない', '{読|よ}んだ'],
        ['{書|か}きます', '{書|か}く', '{書|か}かない', '{書|か}いた'],
        ['{聞|き}きます', '{聞|き}く', '{聞|き}かない', '{聞|き}いた'],
        ['{買|か}います', '{買|か}う', '{買|か}わない', '{買|か}った'],
        ['{会|あ}います', '{会|あ}う', '{会|あ}わない', '{会|あ}った'],
        ['{話|はな}します', '{話|はな}す', '{話|はな}さない', '{話|はな}した'],
        ['{食|た}べます', '{食|た}べる', '{食|た}べない', '{食|た}べた'],
        ['{見|み}ます', '{見|み}る', '{見|み}ない', '{見|み}た'],
        ['{出|で}ます', '{出|で}る', '{出|で}ない', '{出|で}た'],
        ['{休|やす}みます', '{休|やす}む', '{休|やす}まない', '{休|やす}んだ'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['茶', 'TRÀ', 'さどう → {茶道|さどう} · おちゃ → お{茶|ちゃ}', 'chữ N4, nhận mặt là đủ'],
        ['急', 'CẤP', 'きゅうに → {急|きゅう}に · きゅうこう → {急行|きゅうこう}', 'chữ N4, nhận mặt là đủ'],
        ['旅', 'LỮ', 'りょこう → {旅行|りょこう} · りょかん → {旅館|りょかん}', 'chữ N4, nhận mặt là đủ'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**買った** (かった, đã mua) ↔ **会った** (あった, đã gặp).',
        '**行った** (いった, đã đi) ↔ **言った** (いった, đã nói): cùng âm, nhìn chữ mà hiểu.',
        '**先日** (せんじつ, hôm nọ) ↔ **先月** (せんげつ, tháng trước): 日 hay 月.',
        '**半年** はんとし, không đọc はんねん.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b19-kj-doc',
      title: 'Đọc to — thể た và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 来た (きた), 会った và 買った, 半年 (はんとし).',
      items: [
        { text: '{会社|かいしゃ}を{見学|けんがく}しました。', ro: 'Kaisha o kengaku shimashita.', vi: 'Tôi đã đi tham quan công ty.' },
        { text: '{新年|しんねん}おめでとうございます。', ro: 'Shinnen omedetō gozaimasu.', vi: 'Chúc mừng năm mới.' },
        { text: 'ふじ{山|さん}は{火山|かざん}です。', ro: 'Fujisan wa kazan desu.', vi: 'Núi Phú Sĩ là núi lửa.' },
        { text: '{子|こ}どもが{金魚|きんぎょ}を{見|み}ています。', ro: 'Kodomo ga kingyo o mite imasu.', vi: 'Đứa trẻ đang ngắm cá vàng.' },
        { text: '{古本|ふるほん}を{三|さん}さつ{買|か}いました。', ro: 'Furuhon o sansatsu kaimashita.', vi: 'Tôi đã mua ba cuốn sách cũ.' },
        { text: '{先日|せんじつ}はありがとうございました。', ro: 'Senjitsu wa arigatō gozaimashita.', vi: 'Cảm ơn anh về hôm nọ.' },
        { text: '{日本|にほん}へ{来|き}たあとで、{半年|はんとし}りょうにいました。', ro: 'Nihon e kita ato de, hantoshi ryō ni imashita.', vi: 'Sau khi sang Nhật tôi ở ký túc xá nửa năm.' },
        { text: '{今日|きょう}は{気分|きぶん}がいいです。', ro: 'Kyō wa kibun ga ii desu.', vi: 'Hôm nay tôi thấy khoan khoái.' },
        { text: '{新聞|しんぶん}を{読|よ}んだあとで、{会社|かいしゃ}へ{行|い}きます。', ro: 'Shinbun o yonda ato de, kaisha e ikimasu.', vi: 'Đọc báo xong tôi đi làm.' },
        { text: '{外国|がいこく}へ{行|い}ったことがあります。', ro: 'Gaikoku e itta koto ga arimasu.', vi: 'Tôi từng đi nước ngoài.' },
        { text: '{友|とも}だちに{会|あ}ったあとで、{買|か}いものをしました。', ro: 'Tomodachi ni atta ato de, kaimono o shimashita.', vi: 'Gặp bạn xong tôi đi mua sắm.' },
        { text: '{水|みず}を{飲|の}んだり、{休|やす}んだりしました。', ro: 'Mizu o nondari, yasundari shimashita.', vi: 'Tôi uống nước, nghỉ ngơi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**見学**', options: ['みがく', 'けんがく', 'けんこう', 'みまなび'], correct: 1, why: '見 ケン + 学 ガク = けんがく.' },
        { q: '日本へ **来た**', options: ['くた', 'こた', 'きた', 'らいた'], correct: 2, why: '来て → 来た đọc きた.' },
        { q: '**火山**', options: ['かざん', 'ひやま', 'かさん', 'ひざん'], correct: 0, why: '山 サン → ザン: かざん.' },
        { q: '**古本**', options: ['こほん', 'ふるもと', 'しんほん', 'ふるほん'], correct: 3, why: '古 ふる + 本 ホン.' },
        { q: '**半年**', options: ['はんねん', 'はんとし', 'なかとし', 'ごねん'], correct: 1, why: 'Học thuộc: はんとし.' },
        { q: '**先日**', options: ['せんじつ', 'せんげつ', 'せんにち', 'さきび'], correct: 0, why: '先 セン + 日 ジツ. せんげつ là 先月.' },
        { q: '「友だちに **あった** あとで、うちへかえりました。」', options: ['買った', '合った', '行った', '会った'], correct: 3, why: '会います → 会った.' },
        { q: 'Thấy khó chịu trong người: ___ がわるいです。', options: ['天気', '人気', '気分', '空気'], correct: 2, why: '気分がわるい = khó chịu, buồn nôn.' },
      ],
    },
    {
      t: 'write',
      id: 'b19-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 新・古・金・火・見・半. Chú ý 新 bên trái có 立 và 木, bên phải là 斤; 火 viết hai chấm trước rồi mới tới 人; 半 nét ngang dưới dài hơn nét ngang trên.',
      chars: ['新', '古', '金', '火', '見', '半'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b19-nghe',
  kind: 'listening',
  title: 'Nghe: đã từng chưa, ngày nghỉ làm gì, nên làm gì?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: kinh nghiệm hay việc vừa làm, các việc tiêu biểu, lời khuyên nên hay không nên.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Ba đuôi cùng có thể た, phải tách được: **たことがあります** (từng) · **たり…します** (lúc thì) · **たほうがいい** (nên).',
        'Lời khuyên: nghe trước ほうがいい là **た** (nên) hay **ない** (không nên).',
        'Trình tự: **まえに** ↔ **あとで**.',
      ],
    },
    {
      t: 'listen',
      id: 'b19-nghe-1',
      title: 'Bài nghe 1 — Đi đâu kỳ nghỉ này? (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Hai người **sẽ đi đâu**?". Nơi nào đã đi rồi thì loại.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キムさん、なつやすみにどこか{行|い}きませんか。', ro: 'Kimu-san, natsuyasumi ni dokoka ikimasen ka.', vi: 'Kim ơi, nghỉ hè mình đi đâu đó nhé?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいですね。{京都|きょうと}はどうですか。', ro: 'Ii desu ne. Kyōto wa dō desu ka.', vi: 'Hay đấy. Kyoto thì sao?' },
        { who: 'たなか', voice: 'ja-nam', text: '{京都|きょうと}は{何|なん}かいも{行|い}ったことがあります。ほっかいどうは？', ro: 'Kyōto wa nankai mo itta koto ga arimasu. Hokkaidō wa?', vi: 'Kyoto thì mình đi nhiều lần rồi. Hokkaido thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'ほっかいどうはきょねん{行|い}きました。おきなわへ{行|い}ったことはありますか。', ro: 'Hokkaidō wa kyonen ikimashita. Okinawa e itta koto wa arimasu ka.', vi: 'Hokkaido mình đi năm ngoái. Bạn từng tới Okinawa chưa?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいえ、いちどもありません。キムさんは？', ro: 'Iie, ichido mo arimasen. Kimu-san wa?', vi: 'Chưa, chưa lần nào. Còn Kim?' },
        { who: 'キム', voice: 'ja-nu', text: 'わたしもありません。うみでおよいだり、おいしいものを{食|た}べたりしたいです。', ro: 'Watashi mo arimasen. Umi de oyoidari, oishii mono o tabetari shitai desu.', vi: 'Mình cũng chưa. Mình muốn tắm biển, ăn đồ ngon.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、そうしましょう。', ro: 'Ja, sō shimashō.', vi: 'Vậy quyết thế nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Hai người sẽ đi đâu?', options: ['Kyoto', 'Okinawa', 'Hokkaido', 'Không đi đâu'], correct: 1, why: 'Cả hai đều chưa tới Okinawa, chốt bằng そうしましょう.' },
        { q: 'Kim đã đi đâu năm ngoái?', options: ['Okinawa', 'Kyoto', 'Hokkaido', 'Tokyo'], correct: 2, why: 'ほっかいどうはきょねん{行|い}きました.' },
        { q: 'Tanaka tới Kyoto mấy lần?', options: ['Một lần', 'Hai lần', 'Chưa lần nào', 'Nhiều lần'], correct: 3, why: '{何|なん}かいも{行|い}ったことがあります.' },
      ],
    },
    {
      t: 'listen',
      id: 'b19-nghe-2',
      title: 'Bài nghe 2 — Lời khuyên của cô giáo (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Cô khuyên Mike **nên** làm gì, **không nên** làm gì?".',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: '{先生|せんせい}、かんじをなかなかおぼえることができません。', ro: 'Sensei, kanji o nakanaka oboeru koto ga dekimasen.', vi: 'Thưa cô, mãi mà em không nhớ được chữ Hán.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{毎日|まいにち}どのくらいべんきょうしますか。', ro: 'Mainichi dono kurai benkyō shimasu ka.', vi: 'Mỗi ngày em học bao lâu?' },
        { who: 'マイク', voice: 'ja-nam', text: 'にちようびに{五時間|ごじかん}します。ほかの{日|ひ}はしません。', ro: 'Nichiyōbi ni gojikan shimasu. Hoka no hi wa shimasen.', vi: 'Chủ nhật em học năm tiếng. Các ngày khác thì không ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{毎日|まいにち}{少|すこ}しべんきょうしたほうがいいですよ。{30分|さんじゅっぷん}でいいです。', ro: 'Mainichi sukoshi benkyō shita hō ga ii desu yo. Sanjuppun de ii desu.', vi: 'Nên học mỗi ngày một ít thì hơn. 30 phút là được.' },
        { who: 'マイク', voice: 'ja-nam', text: 'スマホでべんきょうしてもいいですか。', ro: 'Sumaho de benkyō shite mo ii desu ka.', vi: 'Em học bằng điện thoại được không ạ?' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'いいですよ。でも、{読|よ}んだり{書|か}いたりしたほうがいいです。ねるまえにはスマホを{見|み}ないほうがいいですね。', ro: 'Ii desu yo. Demo, yondari kaitari shita hō ga ii desu. Neru mae ni wa sumaho o minai hō ga ii desu ne.', vi: 'Được. Nhưng nên vừa đọc vừa viết. Trước khi ngủ thì không nên xem điện thoại nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Cô khuyên học thế nào?', options: ['Chủ nhật năm tiếng', 'Chỉ học bằng điện thoại', 'Học trước khi ngủ', 'Mỗi ngày một ít'], correct: 3, why: '{毎日|まいにち}{少|すこ}しべんきょうしたほうがいいですよ.' },
        { q: 'Mỗi ngày bao lâu là được?', options: ['5 phút', '30 phút', '1 tiếng', '5 tiếng'], correct: 1, why: '{30分|さんじゅっぷん}でいいです. {五時間|ごじかん} là cách học cũ của Mike.' },
        { q: 'Cô bảo **không nên** làm gì?', options: ['Viết chữ Hán nhiều lần', 'Đọc sách bằng điện thoại', 'Xem điện thoại trước khi ngủ', 'Học vào ngày Chủ nhật'], correct: 2, why: 'ねるまえにはスマホを{見|み}ないほうがいいですね.' },
      ],
    },
    {
      t: 'listen',
      id: 'b19-nghe-3',
      title: 'Bài nghe 3 — Ngày của Lan (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "**Sau khi** ăn trưa Lan làm gì?".',
      lines: [
        { who: 'すずき', voice: 'ja-nam', text: 'ランさん、きのうは{休|やす}みでしたね。{何|なに}をしましたか。', ro: 'Ran-san, kinō wa yasumi deshita ne. Nani o shimashita ka.', vi: 'Lan này, hôm qua em nghỉ nhỉ. Em làm gì?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あさはへやをかたづけたり、せんたくしたりしました。', ro: 'Asa wa heya o katazuketari, sentaku shitari shimashita.', vi: 'Buổi sáng em dọn phòng, giặt đồ ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'ひるは？', ro: 'Hiru wa?', vi: 'Buổi trưa?' },
        { who: 'ラン', voice: 'ja-nu', text: 'ひるごはんを{食|た}べたあとで、はくぶつかんへ{行|い}きました。はじめて{行|い}きました。', ro: 'Hirugohan o tabeta ato de, hakubutsukan e ikimashita. Hajimete ikimashita.', vi: 'Ăn trưa xong em đi bảo tàng. Lần đầu em đi đấy ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'おもしろかったですか。', ro: 'Omoshirokatta desu ka.', vi: 'Có hay không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'はい。でも、{四時間|よじかん}あるいて、とてもつかれました。', ro: 'Hai. Demo, yojikan aruite, totemo tsukaremashita.', vi: 'Dạ có. Nhưng đi bộ bốn tiếng nên em mệt lắm.' },
        { who: 'すずき', voice: 'ja-nam', text: 'それはおつかれさまでした。', ro: 'Sore wa otsukaresama deshita.', vi: 'Vất vả cho em rồi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Ăn trưa xong Lan làm gì?', options: ['Dọn phòng', 'Giặt đồ', 'Đi ngủ', 'Đi bảo tàng'], correct: 3, why: 'ひるごはんを{食|た}べたあとで、はくぶつかんへ{行|い}きました.' },
        { q: 'Lan từng tới đó trước đây chưa?', options: ['Rồi, nhưng chỉ một lần', 'Rồi, đã nhiều lần', 'Chưa, đây là lần đầu', 'Bài không nói tới'], correct: 2, why: 'はじめて{行|い}きました.' },
        { q: 'Vì sao Lan mệt?', options: ['Đi bộ bốn tiếng', 'Dọn phòng cả ngày', 'Ngủ ít', 'Làm thêm'], correct: 0, why: '{四時間|よじかん}あるいて、とてもつかれました.' },
      ],
    },
    {
      t: 'listen',
      id: 'b19-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu, để ý đuôi khuyên và đuôi hỏi kinh nghiệm.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'なっとうを{食|た}べたことがありますか。', ro: 'Nattō o tabeta koto ga arimasu ka.', vi: '(Muốn biết bạn từng ăn natto chưa) Bạn từng ăn natto chưa?' },
        { who: 'たなか', voice: 'ja-nam', text: 'びょういんへ{行|い}ったほうがいいですよ。', ro: 'Byōin e itta hō ga ii desu yo.', vi: '(Bạn sốt hai ngày nay) Bạn nên đi bệnh viện.' },
        { who: 'キム', voice: 'ja-nu', text: 'おつかれさまでした。', ro: 'Otsukaresama deshita.', vi: '(Tan làm, chào đồng nghiệp) Mọi người vất vả rồi.' },
        { who: 'マイク', voice: 'ja-nam', text: 'かぜはよくなりましたか。', ro: 'Kaze wa yoku narimashita ka.', vi: '(Gặp lại bạn vừa ốm) Bạn đỡ cảm chưa?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Bạn sốt hai ngày rồi, bạn khuyên:', options: ['びょういんへ{行|い}ったことがあります。', 'びょういんへ{行|い}ったほうがいいですよ。', 'びょういんへ{行|い}ったりします。'], correct: 1, why: 'Lời khuyên → たほうがいいです.' },
        { q: 'Tan làm, chào đồng nghiệp:', options: ['いただきます。', 'おめでとうございます。', 'おつかれさまでした。'], correct: 2, why: 'おつかれさまでした.' },
      ],
    },
    {
      t: 'listen',
      id: 'b19-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'すもうを{見|み}たことがありますか。', ro: 'Sumō o mita koto ga arimasu ka.', vi: 'Bạn từng xem sumo chưa?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいえ、いちどもありません。', ro: 'Iie, ichido mo arimasen.', vi: 'Chưa, chưa lần nào.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'かぜはどうですか。', ro: 'Kaze wa dō desu ka.', vi: 'Em cảm sao rồi?' },
        { who: 'ラン', voice: 'ja-nu', text: 'だいぶよくなりました。', ro: 'Daibu yoku narimashita.', vi: 'Em đỡ nhiều rồi ạ.' },
        { who: 'たなか', voice: 'ja-nam', text: '{休|やす}みの{日|ひ}は{何|なに}をしますか。', ro: 'Yasumi no hi wa nani o shimasu ka.', vi: 'Ngày nghỉ bạn làm gì?' },
        { who: 'マイク', voice: 'ja-nam', text: '{本|ほん}を{読|よ}んだり、さんぽしたりします。', ro: 'Hon o yondari, sanpo shitari shimasu.', vi: 'Mình đọc sách, đi dạo.' },
        { who: 'すずき', voice: 'ja-nam', text: 'いつ{飲|の}みに{行|い}きますか。', ro: 'Itsu nomi ni ikimasu ka.', vi: 'Khi nào mình đi uống?' },
        { who: 'たなか', voice: 'ja-nam', text: 'しごとのあとで{行|い}きましょう。', ro: 'Shigoto no ato de ikimashō.', vi: 'Tan làm rồi đi ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「かぶきを{見|み}たことがありますか。」', options: ['はい、{見|み}てください。', 'はい、いちどあります。', 'はい、{見|み}たほうがいいです。'], correct: 1, why: 'Hỏi kinh nghiệm → あります／ありません.' },
        { q: '「しゅうまつは{何|なに}をしましたか。」', options: ['{買|か}いものしたり、えいがを{見|み}たりしました。', '{買|か}いものしたほうがいいですよ。', '{買|か}いものすることができます。'], correct: 0, why: 'Kể việc tiêu biểu → たり～たりしました.' },
        { q: '「あたまがいたいです。」', options: ['はやくねたことがあります。', 'はやくねたりしました。', 'はやくねたほうがいいですよ。'], correct: 2, why: 'Khuyên → たほうがいいですよ.' },
        { q: '「{日本語|にほんご}が{上手|じょうず}になりましたね。」', options: ['はい、なりたいです。', 'いいえ、なりません。', 'いいえ、まだまだです。'], correct: 2, why: 'Được khen → khiêm tốn まだまだです.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b19-noi',
  kind: 'speaking',
  title: 'Nói: kể kinh nghiệm, ngày nghỉ, khuyên bạn',
  goal: 'Đọc trôi 12 câu mẫu có thể た, rồi tự kể một điều đã từng và chưa từng làm, ngày nghỉ của mình, và khuyên một người bạn đang mệt.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: âm ngắt **っ** trong {行|い}った, とまった và cặp **った / んだ**.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": từng đi đâu, cuối tuần làm gì.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b19-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 19',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc chậm từng khối, rồi mới ghép cả câu.',
      items: [
        { text: 'おつかれさまでした。', ipa: 'otsukaresama deshita', vi: 'Anh chị vất vả rồi.' },
        { text: 'つかれました。', ipa: 'tsukaremashita', vi: 'Tôi mệt rồi.' },
        { text: 'よくなりました。', ipa: 'yoku narimashita', vi: 'Tôi đỡ rồi.' },
        { text: 'いちどもありません。', ipa: 'ichido mo arimasen', vi: 'Chưa lần nào.' },
        { text: 'だんだんさむくなりました。', ipa: 'dandan samuku narimashita', vi: 'Trời lạnh dần.' },
        { text: 'すしを{食|た}べたことがあります。', ipa: 'sushi o tabeta koto ga arimasu', vi: 'Tôi từng ăn sushi.' },
        { text: '{京都|きょうと}へ{行|い}ったことがありますか。', ipa: 'kyōto e itta koto ga arimasu ka', vi: 'Bạn từng tới Kyoto chưa?' },
        { text: 'はやくねたほうがいいですよ。', ipa: 'hayaku neta hō ga ii desu yo', vi: 'Nên ngủ sớm đi.' },
        { text: 'おさけを{飲|の}まないほうがいいです。', ipa: 'osake o nomanai hō ga ii desu', vi: 'Không nên uống rượu.' },
        { text: 'しごとのあとで、{電話|でんわ}します。', ipa: 'shigoto no ato de, denwa shimasu', vi: 'Xong việc tôi sẽ gọi.' },
        { text: '{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりします。', ipa: 'hon o yondari, ongaku o kiitari shimasu', vi: 'Tôi đọc sách, nghe nhạc.' },
        { text: 'しゅくだいをしたあとで、{友|とも}だちに{会|あ}いました。', ipa: 'shukudai o shita ato de, tomodachi ni aimashita', vi: 'Làm bài tập xong tôi đi gặp bạn.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**{行|い}った** (it-ta) ↔ **いた** (i-ta): っ là một nhịp nín hơi. Thiếu nó thành "đã có mặt".',
        '**とまった** (đã trọ) ↔ **とまた** (vô nghĩa): giữ đủ bốn nhịp と-ま-っ-た.',
        '**のんだり, よんだり**: ん là một nhịp riêng, rồi mới tới だ.',
        '**ほうが**: hō dài, không đọc "ho-ga".',
        '**おつかれさま**: chữ つ là tsu, không phải su.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về trải nghiệm',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{日本|にほん}のえいがを{見|み}たことがありますか。', ro: 'Nihon no eiga o mita koto ga arimasu ka.', vi: 'Bạn từng xem phim Nhật chưa?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい、{何|なん}かいもあります。とくに、アニメがすきです。', ro: 'Hai, nankai mo arimasu. Tokuni, anime ga suki desu.', vi: 'Dạ, nhiều lần rồi ạ. Đặc biệt em thích phim hoạt hình.' },
        { who: 'Giám khảo', role: 'examiner', text: 'さいきん、{何|なに}を{見|み}ましたか。', ro: 'Saikin, nani o mimashita ka.', vi: 'Gần đây bạn xem gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{先週|せんしゅう}、{古|ふる}いえいがを{見|み}ました。とてもよかったです。', ro: 'Senshū, furui eiga o mimashita. Totemo yokatta desu.', vi: 'Tuần trước em xem một phim cũ. Hay lắm ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{休|やす}みの{日|ひ}は{何|なに}をしますか。', ro: 'Yasumi no hi wa nani o shimasu ka.', vi: 'Ngày nghỉ bạn làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'うちでのんびりしたり、{友|とも}だちとおしゃべりしたりします。', ro: 'Uchi de nonbiri shitari, tomodachi to oshaberi shitari shimasu.', vi: 'Em nghỉ ngơi ở nhà, tán gẫu với bạn ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{日本語|にほんご}は{上手|じょうず}になりましたか。', ro: 'Nihongo wa jōzu ni narimashita ka.', vi: 'Tiếng Nhật của bạn giỏi lên chưa?' },
        { who: 'Thí sinh', role: 'candidate', text: '{少|すこ}し{上手|じょうず}になりました。でも、まだまだです。', ro: 'Sukoshi jōzu ni narimashita. Demo, madamada desu.', vi: 'Có khá lên một chút. Nhưng vẫn còn kém ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Đáp câu hỏi kinh nghiệm bằng ba bước: **あります** → số lần → một chi tiết (いつ, どうでしたか).',
        'Chưa từng thì đừng dừng ở ありません. Thêm **でも、いちど V たいです**.',
        'Kể ngày nghỉ: **hai** việc với たり là đủ, đừng kể sáu việc.',
        'Khuyên thì thêm **よ** và lý do trước: あしたしけんですから、はやくねたほうがいいですよ.',
      ],
    },
    {
      t: 'speak',
      id: 'b19-noi-ghi-am',
      part: '1',
      questions: [
        'がいこくへ いった ことが ありますか。',
        'にほんりょうりを たべた ことが ありますか。',
        'やすみの ひは なにを しますか。',
        'ともだちが かぜを ひきました。なにを いいますか。',
        'にほんごが じょうずに なりましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b19-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 19 — dịch, thể た, ghép câu, đọc hiểu',
  goal: 'Tự viết câu kể kinh nghiệm, kể ngày nghỉ, lời khuyên và sự thay đổi; đọc hiểu một tấm bưu thiếp du lịch.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: thể た, ことがあります hay ました, まえに hay あとで.',
        '**Ghép câu** 6 câu và **đọc hiểu** tấm bưu thiếp của Kim.',
      ],
    },
    {
      t: 'quiz',
      id: 'b19-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'V た ことが あります · V たり、V たり します · V た あとで · V た ほうが いいです · ～く／に なります',
      items: [
        { q: 'Tôi đã từng xem phim Nhật.', answers: ans('{日本|にほん}のえいがを{見|み}たことがあります。', 'わたしは{日本|にほん}のえいがを{見|み}たことがあります。'), hint: 'えいが, 見ます', why: 'Kinh nghiệm → たことがあります.' },
        { q: 'Tôi chưa từng ăn natto.', answers: ans('なっとうを{食|た}べたことがありません。', 'わたしはなっとうを{食|た}べたことがありません。', 'なっとうは{食|た}べたことがありません。', 'なっとうをいちども{食|た}べたことがありません。'), hint: 'なっとう, 食べます' },
        { q: 'Bạn đã từng tới Kyoto chưa?', answers: ans('{京都|きょうと}へ{行|い}ったことがありますか。'), hint: '京都, 行きます', why: '{行|い}って → {行|い}った.' },
        { q: 'Chủ nhật tôi đọc sách, nghe nhạc.', answers: ans('にちようびは{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりします。', 'にちようびはおんがくを{聞|き}いたり、{本|ほん}を{読|よ}んだりします。', 'にちようびに{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりします。', 'わたしはにちようびに{本|ほん}を{読|よ}んだり、おんがくを{聞|き}いたりします。'), hint: '本, おんがく, ～たり', why: 'んで → んだり, いて → いたり.' },
        { q: 'Uống thuốc xong tôi ngủ. (quá khứ)', answers: ans('くすりを{飲|の}んだあとで、ねました。', 'わたしはくすりを{飲|の}んだあとで、ねました。', 'くすりを{飲|の}んだあと、ねました。'), hint: 'くすり, 飲みます, ねます', why: 'Trước あとで: thể た.' },
        { q: 'Bạn nên đi bệnh viện.', answers: ans('びょういんへ{行|い}ったほうがいいですよ。', 'びょういんへ{行|い}ったほうがいいです。'), hint: 'びょういん, 行きます', why: 'Khuyên làm → thể た.' },
        { q: 'Không nên uống nhiều rượu.', answers: ans('おさけをたくさん{飲|の}まないほうがいいです。', 'おさけをたくさん{飲|の}まないほうがいいですよ。', 'おさけはたくさん{飲|の}まないほうがいいです。', 'たくさんおさけを{飲|の}まないほうがいいです。'), hint: 'おさけ, たくさん, 飲みます', why: 'Khuyên đừng → thể ない.' },
        { q: 'Trời lạnh dần. (đã lạnh rồi)', answers: ans('だんだんさむくなりました。'), hint: 'だんだん, さむい', why: 'い → く + なりました.' },
        { q: 'Tôi đã khoẻ lại.', answers: ans('{元気|げんき}になりました。', 'わたしは{元気|げんき}になりました。'), hint: '元気, なります', why: 'Tính từ な → に.' },
        { q: 'Sau giờ làm mình đi uống cà phê nhé?', answers: ans('しごとのあとで、コーヒーを{飲|の}みに{行|い}きませんか。', 'しごとのあとで、コーヒーを{飲|の}みませんか。'), hint: 'しごと, コーヒー', why: 'Danh từ + の + あとで.' },
        { q: 'Tôi tới Nhật lần đầu tiên năm ngoái.', answers: ans('きょねん、はじめて{日本|にほん}へ{来|き}ました。', 'きょねんはじめて{日本|にほん}へ{来|き}ました。', 'わたしはきょねんはじめて{日本|にほん}へ{来|き}ました。', 'きょねんはじめて{日本|にほん}に{来|き}ました。'), hint: 'きょねん, はじめて, 来ます', why: 'Có mốc năm ngoái → ました.' },
        { q: 'Bạn nên hỏi ý kiến thầy cô.', answers: ans('{先生|せんせい}にそうだんしたほうがいいですよ。', '{先生|せんせい}にそうだんしたほうがいいです。', '{先生|せんせい}とそうだんしたほうがいいです。'), hint: '先生, そうだんします' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'うまに ___ ことがありますか。', options: ['のんだ', 'のるの', 'のって', 'のった'], correct: 3, why: 'のります → のった.' },
        { q: 'きのう、かぶきを ___。', options: ['{見|み}ました', '{見|み}たことがあります', '{見|み}ることです', '{見|み}たりです'], correct: 0, why: 'Có きのう → ました.' },
        { q: 'テニスを ___、うみでおよいだりしました。', options: ['してから', 'するまえに', 'したり', 'したこと'], correct: 2, why: 'たり đi thành cặp.' },
        { q: 'くつを ___ あとで、{入|はい}ってください。', options: ['ぬいた', 'ぬいだ', 'ぬぐ', 'ぬぎ'], correct: 1, why: 'ぎます → いだ.' },
        { q: 'ねつがありますから、{休|やす}んだ ___ がいいですよ。', options: ['こと', 'まえ', 'とき', 'ほう'], correct: 3, why: 'Lời khuyên → ほうがいい.' },
        { q: 'へやが ___ なりました。', options: ['あかるいに', 'あかるい', 'あかるく', 'あかるくて'], correct: 2, why: 'い → く + なります.' },
        { q: 'かんじがすき ___ なりました。', options: ['く', 'が', 'を', 'に'], correct: 3, why: 'すき là tính từ な → に.' },
        { q: 'すもうは ___ {見|み}たことがありません。', options: ['いちども', '{何|なん}かいも', 'はじめて', 'だんだん'], correct: 0, why: 'Phủ định → いちども.' },
        { q: 'このくすりは{食|た}べた ___ {飲|の}んでください。', options: ['まえに', 'から', 'あとで', 'まで'], correct: 2, why: 'Thể た → あとで.' },
        { q: 'さむいですから、まどを ___ ほうがいいです。', options: ['あけた', 'あけない', 'あけなかった', 'あける'], correct: 1, why: 'Lạnh → không nên mở: thể ない.' },
        { q: 'Thể た của **まちます** và **およぎます**:', options: ['まちた・およぎた', 'まった・およいだ', 'まった・およいた', 'まんだ・およいだ'], correct: 1, why: 'ち → った; ぎ → いだ.' },
        { q: '「かぜはどうですか。」「___ よくなりました。」', options: ['だいぶ', 'いちども', 'きゅうこう', 'むかし'], correct: 0, why: 'だいぶ = khá nhiều.' },
      ],
    },
    {
      t: 'build',
      id: 'b19-bt-ghep',
      title: 'Ghép câu — đã từng, lúc thì, nên',
      items: [
        { vi: 'Lan chưa từng mặc yukata.', chips: ['ランさんは', 'ゆかたを', 'きた', 'ことが', 'ありません。', 'きる'], answer: ['ランさんは', 'ゆかたを', 'きた', 'ことが', 'ありません。'], ro: 'Ran-san wa yukata o kita koto ga arimasen.' },
        { vi: 'Trong kỳ nghỉ hè tôi cắm trại, nướng thịt.', chips: ['なつやすみに', 'キャンプしたり、', 'バーベキューをしたり', 'しました。', 'でした'], answer: ['なつやすみに', 'キャンプしたり、', 'バーベキューをしたり', 'しました。'], alt: [['なつやすみに', 'バーベキューをしたり', 'キャンプしたり、', 'しました。']], ro: 'Natsuyasumi ni kyanpu shitari, bābekyū o shitari shimashita.' },
        { vi: 'Tan học xong tôi sẽ gọi cho bạn.', chips: ['じゅぎょうが', 'おわった', 'あとで、', '{電話|でんわ}します。', 'おわる'], answer: ['じゅぎょうが', 'おわった', 'あとで、', '{電話|でんわ}します。'], ro: 'Jugyō ga owatta ato de, denwa shimasu.' },
        { vi: 'Tối khuya không nên ra ngoài một mình.', chips: ['よるおそく', 'ひとりで', '{出|で}ない', 'ほうが', 'いいです。', '{出|で}た'], answer: ['よるおそく', 'ひとりで', '{出|で}ない', 'ほうが', 'いいです。'], alt: [['ひとりで', 'よるおそく', '{出|で}ない', 'ほうが', 'いいです。']], ro: 'Yoru osoku hitori de denai hō ga ii desu.' },
        { vi: 'Tiếng Nhật đã trở nên thú vị.', chips: ['{日本語|にほんご}が', 'おもしろく', 'なりました。', 'おもしろいに'], answer: ['{日本語|にほんご}が', 'おもしろく', 'なりました。'], ro: 'Nihongo ga omoshiroku narimashita.' },
        { vi: 'Tôi đã gặp người nổi tiếng một lần.', chips: ['ゆうめいな{人|ひと}に', 'いちど', '{会|あ}った', 'ことが', 'あります。', '{会|あ}う'], answer: ['ゆうめいな{人|ひと}に', 'いちど', '{会|あ}った', 'ことが', 'あります。'], alt: [['いちど', 'ゆうめいな{人|ひと}に', '{会|あ}った', 'ことが', 'あります。']], ro: 'Yūmeina hito ni ichido atta koto ga arimasu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — キムさんのはがき (Tấm bưu thiếp của Kim)',
      intro: 'Kim đi du lịch và gửi bưu thiếp về cho cô Yamada. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'やまだ{先生|せんせい}、お{元気|げんき}ですか。わたしは{今|いま}ほっかいどうにいます。{友|とも}だちと{三人|さんにん}で{来|き}ました。ほっかいどうははじめてです。ほかの{二人|ふたり}は{来|き}たことがあります。' },
        { label: '2', text: 'ここでは{毎日|まいにち}いろいろなことをしています。{山|やま}をあるいたり、うまにのったりしました。きのうはおんせんのりょかんにとまりました。おんせんに{入|はい}ったあとで、おいしい{魚|さかな}をたくさん{食|た}べました。{少|すこ}しふとりました。' },
        { label: '3', text: '{三日|みっか}まえにゆきがふって、とてもさむくなりました。わたしはセーターをもって{来|き}ませんでしたから、あたらしいコートを{買|か}いました。{先生|せんせい}も{来|く}るまえに、{天気|てんき}をしらべたほうがいいですよ。' },
        { label: '4', text: 'あさってかえります。かえったあとで、しゃしんを{見|み}せます。どうぞお{元気|げんき}で。キム' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Cô Yamada ơi, cô có khoẻ không ạ? Em đang ở Hokkaido. Em đi ba người với bạn. Em tới Hokkaido lần đầu. Hai bạn kia thì từng tới rồi ạ.',
        '**2**: Ở đây ngày nào bọn em cũng làm nhiều việc. Bọn em đi bộ trên núi, cưỡi ngựa. Hôm qua bọn em trọ ở nhà trọ suối nước nóng. Tắm suối xong bọn em ăn rất nhiều cá ngon. Em hơi béo lên.',
        '**3**: Ba hôm trước tuyết rơi, trời lạnh hẳn. Em không mang áo len theo nên đã mua áo khoác mới. Trước khi tới, cô cũng nên xem thời tiết ạ.',
        '**4**: Ngày kia em về. Về rồi em sẽ cho cô xem ảnh. Cô giữ gìn sức khoẻ nhé. Kim.',
        'Từ mới: **いろいろな** = nhiều loại, đủ thứ · **お{元気|げんき}で** = giữ gìn sức khoẻ nhé (lời chào khi xa nhau).',
      ],
    },
    {
      t: 'mcq',
      id: 'b19-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Ai từng tới Hokkaido trước đây?', options: ['Kim', 'Hai người bạn', 'Cô Yamada', 'Cả ba người'], correct: 1, why: 'ほかの{二人|ふたり}は{来|き}たことがあります.' },
        { q: 'Hôm qua Kim làm gì?', options: ['Cưỡi ngựa với hai người bạn', 'Đi mua một chiếc áo khoác', 'Trọ ở nhà trọ suối nước nóng', 'Đi bộ cả ngày trên núi'], correct: 2, why: 'きのうはおんせんのりょかんにとまりました.' },
        { q: 'Kim ăn cá khi nào?', options: ['Trước khi tắm suối', 'Sau khi tắm suối', 'Trước khi cưỡi ngựa', 'Sáng nay'], correct: 1, why: 'おんせんに{入|はい}ったあとで.' },
        { q: 'Vì sao Kim mua áo khoác?', options: ['Áo khoác cũ bị mất trên tàu', 'Áo ở đó rẻ hơn Tokyo', 'Muốn mua tặng cô giáo', 'Trời lạnh mà không có áo len'], correct: 3, why: 'さむくなりました và セーターをもって{来|き}ませんでした.' },
        { q: 'Kim khuyên cô điều gì?', options: ['Xem thời tiết trước khi tới', 'Mua áo khoác mới rồi hãy tới', 'Đi cùng bạn bè', 'Đừng đi vào mùa đông'], correct: 0, why: '{来|く}るまえに、{天気|てんき}をしらべたほうがいいですよ.' },
      ],
    },
  ],
};

export const BAI_19: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
