/**
 * KHOÁ JP · Bài 21 — Nghĩ và nói: ～と おもいます, ～ないと おもいます, 「…」と 言いました, ～と 言って いました, ～でしょう (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Dựa trên thể thường của Bài 20. とおもっています, だろう, でしょ chỉ nhận mặt; ～かもしれません để N4.
 * Chữ viết: おもいます viết kana (思 là chữ N4, nêu riêng để nhận mặt); ôn chữ cũ trong từ ghép
 * ({本名|ほんみょう}, {一言|ひとこと}); chữ N4 gặp trong từ của bài (意, 答, 風) ghi rõ "nhận mặt là đủ".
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
  id: 'b21-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: どう おもいますか・今日は 来ないと 言って いました・あした、雨が ふると おもいますか',
  goal: 'Nêu ý kiến và hỏi ý kiến, nhắn lại lời người khác, đoán chuyện sắp xảy ra.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 21 — hôm nay học gì',
      items: [
        '**[câu ở thể thường] と おもいます** = tôi nghĩ là … · **どう おもいますか** = bạn nghĩ sao?',
        '**「…」と {言|い}いました** = đã nói "…" · **[thể thường] と {言|い}って いました** = (người ấy) nói là …',
        '**たぶん ／ きっと … と おもいます** = chắc là … · **～でしょう** = có lẽ sẽ …',
        'Chữ **と** ở đây như dấu ngoặc: khép lại phần nội dung được nghĩ, được nói.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 21 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Thảo luận trong lớp', 'Nói mình nghĩ gì, đồng ý hay không, vì sao.', '～と おもいます'],
        ['2. Nhắn lời cho cô giáo', 'Truyền lại đúng điều bạn mình nhờ.', '～と {言|い}っていました'],
        ['3. Xem dự báo thời tiết', 'Đoán ngày mai thế nào, chắc tới đâu.', 'たぶん～と おもいます, ～でしょう'],
      ],
    },
    {
      t: 'p',
      text: 'Bài 20 đã cho bạn bảng thể thường. Hôm nay dùng cả câu thể thường làm **một khối**, đặt trước と. Câu vẫn lịch sự vì đuôi cuối là おもい**ます**, {言|い}い**ました**.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Trong lớp: {日本|にほん}の {電車|でんしゃ}に ついて どう おもいますか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ hội thoại. Cô Yamada hỏi ý kiến cả lớp về tàu điện ở Nhật.',
    },
    {
      t: 'dialogue',
      title: 'Giờ hội thoại',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'みなさん、{日本|にほん}の{電車|でんしゃ}についてどうおもいますか。', ro: 'Minasan, Nihon no densha ni tsuite dō omoimasu ka.', vi: 'Các em nghĩ sao về tàu điện ở Nhật?' },
        { who: 'マイク', role: 'b', text: 'とてもべんりだとおもいます。{時間|じかん}もただしいです。', ro: 'Totemo benri da to omoimasu. Jikan mo tadashii desu.', vi: 'Em nghĩ là rất tiện ạ. Giờ giấc cũng chính xác.' },
        { who: 'やまだ先生', role: 'c', text: 'ランさんもそうおもいますか。', ro: 'Ran-san mo sō omoimasu ka.', vi: 'Lan cũng nghĩ vậy chứ?' },
        { who: 'ラン', role: 'a', text: 'はい、わたしもそうおもいます。でも、あさの{電車|でんしゃ}は{人|ひと}がとても{多|おお}いとおもいます。', ro: 'Hai, watashi mo sō omoimasu. Demo, asa no densha wa hito ga totemo ōi to omoimasu.', vi: 'Dạ, em cũng nghĩ thế. Nhưng em thấy tàu buổi sáng đông người quá ạ.' },
        { who: 'キム', role: 'c', text: 'きっぷは{少|すこ}し{高|たか}いとおもいます。', ro: 'Kippu wa sukoshi takai to omoimasu.', vi: 'Em nghĩ vé hơi đắt ạ.' },
        { who: 'マイク', role: 'b', text: 'そうですか。わたしは{高|たか}くないとおもいます。', ro: 'Sō desu ka. Watashi wa takakunai to omoimasu.', vi: 'Vậy à? Mình thì nghĩ không đắt.' },
        { who: 'やまだ先生', role: 'c', text: 'いろいろないけんがあって、おもしろいですね。', ro: 'Iroirona iken ga atte, omoshiroi desu ne.', vi: 'Nhiều ý kiến khác nhau, thú vị nhỉ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**べんりだと**おもいます: tính từ な và danh từ phải có **だ** trước と.',
        '**{多|おお}いと**, **{高|たか}いと**: tính từ い gắn thẳng, không có だ.',
        'Nói "không nghĩ là đắt" thì phủ định nằm ở **trong**: {高|たか}く**ない**とおもいます.',
        '**～について** = về (chủ đề). **そうおもいます** = tôi nghĩ vậy: có そう rồi thì bỏ と.',
        '**いろいろな** = nhiều loại, đủ kiểu.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{日本|にほん}の{電車|でんしゃ}についてどうおもいますか。', ro: 'Nihon no densha ni tsuite dō omoimasu ka.', vi: 'Bạn nghĩ sao về tàu điện ở Nhật?' },
        { en: 'とてもべんりだとおもいます。', ro: 'Totemo benri da to omoimasu.', vi: 'Tôi nghĩ là rất tiện.' },
        { en: 'きっぷは{少|すこ}し{高|たか}いとおもいます。', ro: 'Kippu wa sukoshi takai to omoimasu.', vi: 'Tôi nghĩ vé hơi đắt.' },
        { en: 'わたしもそうおもいます。', ro: 'Watashi mo sō omoimasu.', vi: 'Tôi cũng nghĩ vậy.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Nhắn lời: {今日|きょう}は {来|こ}ないと {言|い}って いました' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng nay Tanaka gọi cho Kim báo ốm. Kim tới lớp báo lại cho cô.',
    },
    {
      t: 'dialogue',
      title: 'Trước giờ học',
      lines: [
        { who: 'キム', role: 'c', text: '{先生|せんせい}、たなかさんから{電話|でんわ}がありました。', ro: 'Sensei, Tanaka-san kara denwa ga arimashita.', vi: 'Thưa cô, Tanaka vừa gọi điện ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'そうですか。{何|なん}と{言|い}っていましたか。', ro: 'Sō desu ka. Nan to itte imashita ka.', vi: 'Vậy à. Bạn ấy nói gì?' },
        { who: 'キム', role: 'c', text: 'ねつがあるから、{今日|きょう}は{来|こ}ないと{言|い}っていました。', ro: 'Netsu ga aru kara, kyō wa konai to itte imashita.', vi: 'Bạn ấy nói bị sốt nên hôm nay không tới ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'びょういんへ{行|い}ったでしょうか。', ro: 'Byōin e itta deshō ka.', vi: 'Không biết bạn ấy đi bệnh viện chưa nhỉ.' },
        { who: 'キム', role: 'c', text: 'はい、けさ{行|い}ったと{言|い}っていました。たぶん、あしたは{来|く}るとおもいます。', ro: 'Hai, kesa itta to itte imashita. Tabun, ashita wa kuru to omoimasu.', vi: 'Dạ, bạn ấy nói sáng nay đi rồi. Em nghĩ chắc mai bạn ấy tới ạ.' },
        { who: 'やまだ先生', role: 'c', text: '{分|わ}かりました。「おだいじに」とつたえてください。', ro: 'Wakarimashita. "Odaijini" to tsutaete kudasai.', vi: 'Cô hiểu rồi. Em nhắn giúp cô là "giữ gìn sức khoẻ" nhé.' },
        { who: 'キム', role: 'c', text: 'はい、つたえます。', ro: 'Hai, tsutaemasu.', vi: 'Vâng, em sẽ nhắn ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{何|なん}と{言|い}っていましたか**: {何|なん} trước と đọc **なん**.',
        'Tanaka nói với Kim 「{今日|きょう}は**{行|い}かない**」. Kim đứng ở trường nên đổi thành **{来|こ}ない**: tiếng Nhật nhìn từ chỗ người đang nói.',
        '**{言|い}っていました** hay dùng khi **chuyển lời**, hơn là {言|い}いました.',
        '**～でしょうか** = không biết … nhỉ: hỏi mềm, không ép người nghe phải trả lời chắc.',
        '**「…」とつたえてください** = nhờ nhắn lại là "…".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{何|なん}と{言|い}っていましたか。', ro: 'Nan to itte imashita ka.', vi: 'Người ấy nói gì?' },
        { en: '{今日|きょう}は{来|こ}ないと{言|い}っていました。', ro: 'Kyō wa konai to itte imashita.', vi: 'Người ấy nói hôm nay không tới.' },
        { en: 'あしたは{来|く}るとおもいます。', ro: 'Ashita wa kuru to omoimasu.', vi: 'Tôi nghĩ mai người ấy tới.' },
        { en: '「おだいじに」とつたえてください。', ro: '"Odaijini" to tsutaete kudasai.', vi: 'Nhắn giúp tôi là "giữ gìn sức khoẻ" nhé.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Đoán thời tiết ngày mai' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan định mai đi dã ngoại với bạn. Cô hỏi ông Suzuki về thời tiết.',
    },
    {
      t: 'dialogue',
      title: 'Ở nhà trọ',
      lines: [
        { who: 'ラン', role: 'a', text: 'すずきさん、あした{雨|あめ}がふるとおもいますか。', ro: 'Suzuki-san, ashita ame ga furu to omoimasu ka.', vi: 'Bác Suzuki ơi, bác nghĩ mai có mưa không ạ?' },
        { who: 'すずき', role: 'b', text: 'うーん、{天気|てんき}よほうは「はれでしょう」と{言|い}っていましたよ。', ro: 'Ūn, tenkiyohō wa "hare deshō" to itte imashita yo.', vi: 'Ừm, dự báo thời tiết nói là "trời sẽ nắng" đấy.' },
        { who: 'ラン', role: 'a', text: 'よかったです。でも、{今|いま}そらがくらいですね。', ro: 'Yokatta desu. Demo, ima sora ga kurai desu ne.', vi: 'May quá. Nhưng giờ trời đang tối nhỉ.' },
        { who: 'すずき', role: 'b', text: 'だいじょうぶ、よる{少|すこ}しふるでしょう。でも、あさにはきっとはれるとおもいます。', ro: 'Daijōbu, yoru sukoshi furu deshō. Demo, asa ni wa kitto hareru to omoimasu.', vi: 'Không sao, đêm nay chắc mưa chút. Nhưng sáng ra tôi nghĩ nhất định sẽ nắng.' },
        { who: 'ラン', role: 'a', text: 'すずきさんの{天気|てんき}よほうはよくあたりますね。', ro: 'Suzuki-san no tenkiyohō wa yoku atarimasu ne.', vi: 'Dự báo của bác hay đúng lắm ạ.' },
        { who: 'すずき', role: 'b', text: 'ははは。かさはもって{行|い}ったほうがいいとおもいますけどね。', ro: 'Hahaha. Kasa wa motte itta hō ga ii to omoimasu kedo ne.', vi: 'Ha ha. Dù vậy tôi nghĩ vẫn nên mang ô đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**はれでしょう**: danh từ + でしょう, **không có だ**. Đây là câu cửa miệng của bản tin thời tiết.',
        '**たぶん** (có lẽ) < **きっと** (chắc chắn sẽ): cùng đi với とおもいます, でしょう.',
        '**よくあたります** = hay trúng, đoán hay đúng.',
        '**～とおもいますけどね**: bỏ lửng cho nhẹ.',
        '**はれます** = trời nắng ráo; danh từ là はれ (Bài 12).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'あした{雨|あめ}がふるとおもいますか。', ro: 'Ashita ame ga furu to omoimasu ka.', vi: 'Bạn nghĩ mai có mưa không?' },
        { en: 'あしたははれでしょう。', ro: 'Ashita wa hare deshō.', vi: 'Mai trời sẽ nắng.' },
        { en: 'きっとはれるとおもいます。', ro: 'Kitto hareru to omoimasu.', vi: 'Tôi nghĩ nhất định trời sẽ nắng.' },
        { en: 'かさをもって{行|い}ったほうがいいとおもいます。', ro: 'Kasa o motte itta hō ga ii to omoimasu.', vi: 'Tôi nghĩ nên mang ô đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Để です・ます trước と おもいます: ~~べんりですとおもいます~~ → **べんりだとおもいます**.',
        'Quên だ: ~~べんりとおもいます~~ → **べんりだと**. Thừa だ: ~~{高|たか}いだと~~ → **{高|たか}いと**.',
        '~~{高|たか}いとおもいません~~ nghe gắt → **{高|たか}くないとおもいます**.',
        'Quên と: ~~{来|こ}ない{言|い}っていました~~ → **{来|こ}ないと{言|い}っていました**.',
        '~~はれだでしょう~~ → **はれでしょう**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b21-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: ý kiến, nhắn và nói lại, tin tức và thời tiết, công nghệ và đời sống, mức độ chắc chắn',
  goal: 'Nhớ 46 từ để nêu ý kiến, chuyển lời, nói chuyện tin tức và đoán sự việc.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **ý kiến**, **nhắn và nói lại**, **tin tức, thời tiết**, **công nghệ, đời sống**, **mức độ chắc chắn**.',
        'Hai động từ khung: **おもいます** (thể từ điển おもう) và **{言|い}います** ({言|い}う).',
        'Từ chỉ mức chắc: **きっと** > **たぶん**.',
      ],
    },
    { t: 'h', text: '1. Ý kiến' },
    {
      t: 'vocab',
      items: [
        { w: 'おもいます', pos: 'động từ nhóm I', ipa: 'omoimasu', vi: 'nghĩ, cho là', ex: 'いいとおもいます。', exRo: 'Ii to omoimasu.', exVi: 'Tôi nghĩ là tốt.', more: 'Thể từ điển: **おもう**. Chữ Hán 思います (TƯ).' },
        { w: 'かんがえます', pos: 'động từ nhóm II', ipa: 'kangaemasu', vi: 'suy nghĩ, cân nhắc', ex: 'よくかんがえてください。', exRo: 'Yoku kangaete kudasai.', exVi: 'Hãy suy nghĩ kỹ.', more: 'おもいます là cảm thấy, cho là; かんがえます là vận dụng đầu óc.' },
        { w: 'いけん', pos: 'danh từ', ipa: 'iken', vi: 'ý kiến', ex: 'みんなのいけんを{聞|き}きます。', exRo: 'Minna no iken o kikimasu.', exVi: 'Tôi nghe ý kiến mọi người.', more: 'Chữ Hán 意見 (Ý KIẾN).' },
        { w: 'さんせいします', pos: 'động từ nhóm III', ipa: 'sansei shimasu', vi: 'tán thành', ex: 'そのいけんにさんせいします。', exRo: 'Sono iken ni sansei shimasu.', exVi: 'Tôi tán thành ý kiến đó.', more: 'Đi với **に**. Chữ Hán 賛成.' },
        { w: 'はんたいします', pos: 'động từ nhóm III', ipa: 'hantai shimasu', vi: 'phản đối', ex: '{父|ちち}はりゅうがくにはんたいしました。', exRo: 'Chichi wa ryūgaku ni hantai shimashita.', exVi: 'Bố tôi phản đối chuyện du học.', more: 'Đi với **に**. Chữ Hán 反対.' },
        { w: 'りゆう', pos: 'danh từ', ipa: 'riyū', vi: 'lý do', ex: 'りゆうをおしえてください。', exRo: 'Riyū o oshiete kudasai.', exVi: 'Hãy cho tôi biết lý do.', more: 'Chữ Hán 理由 (LÝ DO).' },
        { w: 'ただしい', pos: 'tính từ い', ipa: 'tadashii', vi: 'đúng, chính xác', ex: 'このこたえはただしいです。', exRo: 'Kono kotae wa tadashii desu.', exVi: 'Đáp án này đúng.', more: 'Trái nghĩa: まちがって いる.' },
        { w: 'まちがえます', pos: 'động từ nhóm II', ipa: 'machigaemasu', vi: 'nhầm, làm sai', ex: '{名前|なまえ}をまちがえました。', exRo: 'Namae o machigaemashita.', exVi: 'Tôi viết nhầm tên.', more: 'Thể từ điển: **まちがえる**.' },
        { w: '～について', pos: 'cụm từ', ipa: 'ni tsuite', vi: 'về (chủ đề)', ex: '{日本|にほん}のおまつりについて{話|はな}します。', exRo: 'Nihon no omatsuri ni tsuite hanashimasu.', exVi: 'Tôi nói về lễ hội Nhật.', more: 'N + について + động từ nói, nghĩ, tra.' },
        { w: 'ひつよう', pos: 'tính từ な', ipa: 'hitsuyō', vi: 'cần thiết', ex: 'パスポートがひつようです。', exRo: 'Pasupōto ga hitsuyō desu.', exVi: 'Cần có hộ chiếu.', more: 'N **が** ひつよう. Chữ Hán 必要 (TẤT YẾU).' },
      ],
    },
    { t: 'h', text: '2. Nhắn và nói lại' },
    {
      t: 'vocab',
      items: [
        { w: 'つたえます', pos: 'động từ nhóm II', ipa: 'tsutaemasu', vi: 'nhắn, truyền lại', ex: 'たなかさんにつたえてください。', exRo: 'Tanaka-san ni tsutaete kudasai.', exVi: 'Nhắn giúp cho Tanaka nhé.', more: 'Người nhận: **に**. Thể từ điển: **つたえる**.' },
        { w: 'へんじします', pos: 'động từ nhóm III', ipa: 'henji shimasu', vi: 'trả lời (thư, tin nhắn)', ex: 'メールにへんじしました。', exRo: 'Mēru ni henji shimashita.', exVi: 'Tôi đã trả lời thư.', more: 'Đi với **に**. Chữ Hán 返事.' },
        { w: 'こたえます', pos: 'động từ nhóm II', ipa: 'kotaemasu', vi: 'trả lời (câu hỏi)', ex: 'しつもんにこたえてください。', exRo: 'Shitsumon ni kotaete kudasai.', exVi: 'Hãy trả lời câu hỏi.', more: 'Danh từ: こたえ (Bài 15). Đi với **に**.' },
        { w: 'せつめいします', pos: 'động từ nhóm III', ipa: 'setsumei shimasu', vi: 'giải thích', ex: 'つかいかたをせつめいします。', exRo: 'Tsukaikata o setsumei shimasu.', exVi: 'Tôi giải thích cách dùng.', more: 'つかいかた = cách dùng. Chữ Hán 説明 (THUYẾT MINH).' },
        { w: 'しょうかいします', pos: 'động từ nhóm III', ipa: 'shōkai shimasu', vi: 'giới thiệu', ex: '{友|とも}だちをしょうかいします。', exRo: 'Tomodachi o shōkai shimasu.', exVi: 'Tôi giới thiệu bạn tôi.', more: 'Tự giới thiệu: じこしょうかい (Bài 1).' },
        { w: 'あいさつします', pos: 'động từ nhóm III', ipa: 'aisatsu shimasu', vi: 'chào hỏi', ex: 'となりの{人|ひと}にあいさつしました。', exRo: 'Tonari no hito ni aisatsu shimashita.', exVi: 'Tôi chào người hàng xóm.', more: 'Đi với **に**.' },
        { w: 'うわさ', pos: 'danh từ', ipa: 'uwasa', vi: 'lời đồn', ex: 'それはただのうわさです。', exRo: 'Sore wa tada no uwasa desu.', exVi: 'Đó chỉ là lời đồn.', more: 'ただの = chỉ là.' },
        { w: '{一言|ひとこと}', pos: 'danh từ', ipa: 'hitokoto', vi: 'một lời, một câu', ex: '{一言|ひとこと}おねがいします。', exRo: 'Hitokoto onegaishimasu.', exVi: 'Xin nói đôi lời ạ.', more: '一 (một) + 言 (lời).' },
        { w: '{日本語|にほんご}で{何|なん}と{言|い}いますか', pos: 'câu', ipa: 'nihongo de nan to iimasu ka', vi: 'tiếng Nhật gọi là gì?', ex: 'これは{日本語|にほんご}で{何|なん}と{言|い}いますか。', exRo: 'Kore wa Nihongo de nan to iimasu ka.', exVi: 'Cái này tiếng Nhật gọi là gì?', more: 'Câu cứu cánh khi thiếu từ.' },
      ],
    },
    { t: 'h', text: '3. Tin tức, thời tiết' },
    {
      t: 'vocab',
      items: [
        { w: 'ニュース', pos: 'danh từ', ipa: 'nyūsu', vi: 'tin tức', ex: 'ニュースを{見|み}ましたか。', exRo: 'Nyūsu o mimashita ka.', exVi: 'Bạn xem tin chưa?', more: 'Tiếng Anh *news*.' },
        { w: '{天気|てんき}よほう', pos: 'danh từ', ipa: 'tenki yohō', vi: 'dự báo thời tiết', ex: '{天気|てんき}よほうを{見|み}てからでかけます。', exRo: 'Tenkiyohō o mite kara dekakemasu.', exVi: 'Xem dự báo thời tiết rồi tôi mới ra ngoài.', more: 'Chữ Hán {天気|てんき}予報.' },
        { w: 'はれます', pos: 'động từ nhóm II', ipa: 'haremasu', vi: 'trời nắng ráo', ex: 'あしたははれるでしょう。', exRo: 'Ashita wa hareru deshō.', exVi: 'Mai trời sẽ nắng.', more: 'Danh từ: はれ (Bài 12).' },
        { w: 'くもります', pos: 'động từ nhóm I', ipa: 'kumorimasu', vi: 'trời âm u', ex: 'ごごはくもるとおもいます。', exRo: 'Gogo wa kumoru to omoimasu.', exVi: 'Tôi nghĩ buổi chiều sẽ âm u.', more: 'Danh từ: くもり (Bài 12).' },
        { w: 'たいふう', pos: 'danh từ', ipa: 'taifū', vi: 'bão', ex: 'たいふうが{来|き}ます。', exRo: 'Taifū ga kimasu.', exVi: 'Bão sắp tới.', more: 'Chữ Hán 台風. Hay tới vào cuối hè, đầu thu.' },
        { w: 'じしん', pos: 'danh từ', ipa: 'jishin', vi: 'động đất', ex: 'きのうじしんがありました。', exRo: 'Kinō jishin ga arimashita.', exVi: 'Hôm qua có động đất.', more: 'Đi với あります. Chữ Hán 地震.' },
        { w: 'かぜがつよい', pos: 'cụm từ', ipa: 'kaze ga tsuyoi', vi: 'gió mạnh', ex: '{今日|きょう}はかぜがつよいですね。', exRo: 'Kyō wa kaze ga tsuyoi desu ne.', exVi: 'Hôm nay gió mạnh nhỉ.', more: 'かぜ (gió) cùng âm với かぜ (cảm). Gió nhẹ: よわい.' },
        { w: 'じこ', pos: 'danh từ', ipa: 'jiko', vi: 'tai nạn, sự cố', ex: 'じこで{電車|でんしゃ}がとまっています。', exRo: 'Jiko de densha ga tomatte imasu.', exVi: 'Vì sự cố nên tàu đang dừng.', more: 'Chữ Hán 事故 (SỰ CỐ).' },
        { w: 'やみます', pos: 'động từ nhóm I', ipa: 'yamimasu', vi: 'tạnh', ex: '{雨|あめ}がやみました。', exRo: 'Ame ga yamimashita.', exVi: 'Tạnh mưa rồi.', more: 'Thể từ điển: **やむ**. Khác やめます (thôi, bỏ).' },
      ],
    },
    { t: 'h', text: '4. Công nghệ, đời sống' },
    {
      t: 'vocab',
      items: [
        { w: 'アプリ', pos: 'danh từ', ipa: 'apuri', vi: 'ứng dụng', ex: 'このアプリはべんりだとおもいます。', exRo: 'Kono apuri wa benri da to omoimasu.', exVi: 'Tôi nghĩ ứng dụng này tiện.', more: 'Viết tắt của *application*.' },
        { w: 'ロボット', pos: 'danh từ', ipa: 'robotto', vi: 'robot', ex: 'レストランでロボットがはたらいています。', exRo: 'Resutoran de robotto ga hataraite imasu.', exVi: 'Có robot làm việc trong nhà hàng.', more: 'Tiếng Anh *robot*.' },
        { w: 'ドラマ', pos: 'danh từ', ipa: 'dorama', vi: 'phim truyền hình', ex: '{日本|にほん}のドラマをよく{見|み}ます。', exRo: 'Nihon no dorama o yoku mimasu.', exVi: 'Tôi hay xem phim truyền hình Nhật.', more: 'Phim lẻ, phim rạp: えいが.' },
        { w: 'デザイン', pos: 'danh từ', ipa: 'dezain', vi: 'thiết kế, kiểu dáng', ex: 'このかばんはデザインがいいです。', exRo: 'Kono kaban wa dezain ga ii desu.', exVi: 'Cái cặp này kiểu dáng đẹp.', more: 'Tiếng Anh *design*.' },
        { w: 'ぶっか', pos: 'danh từ', ipa: 'bukka', vi: 'vật giá', ex: '{東京|とうきょう}はぶっかが{高|たか}いとおもいます。', exRo: 'Tōkyō wa bukka ga takai to omoimasu.', exVi: 'Tôi nghĩ vật giá ở Tokyo cao.', more: 'Chữ Hán 物価 (VẬT GIÁ).' },
        { w: 'こうつう', pos: 'danh từ', ipa: 'kōtsū', vi: 'giao thông', ex: 'ここはこうつうがべんりです。', exRo: 'Koko wa kōtsū ga benri desu.', exVi: 'Ở đây giao thông tiện.', more: 'Chữ Hán 交通.' },
        { w: 'りゅうがくします', pos: 'động từ nhóm III', ipa: 'ryūgaku shimasu', vi: 'du học', ex: '{日本|にほん}にりゅうがくしたいです。', exRo: 'Nihon ni ryūgaku shitai desu.', exVi: 'Tôi muốn du học Nhật.', more: 'Đi với **に**. Người du học: りゅうがくせい.' },
        { w: 'やくにたちます', pos: 'cụm từ', ipa: 'yaku ni tachimasu', vi: 'có ích', ex: 'この{本|ほん}はやくにたちます。', exRo: 'Kono hon wa yaku ni tachimasu.', exVi: 'Cuốn sách này có ích.', more: 'Thể thường: やくに**たつ**.' },
        { w: 'チーム', pos: 'danh từ', ipa: 'chīmu', vi: 'đội', ex: 'このチームがかつとおもいます。', exRo: 'Kono chīmu ga katsu to omoimasu.', exVi: 'Tôi nghĩ đội này thắng.', more: 'Tiếng Anh *team*.' },
        { w: 'すばらしい', pos: 'tính từ い', ipa: 'subarashii', vi: 'tuyệt vời', ex: 'けしきがすばらしかったです。', exRo: 'Keshiki ga subarashikatta desu.', exVi: 'Cảnh tuyệt vời.', more: 'Mạnh hơn いい, とてもいい.' },
        { w: 'むだ', pos: 'tính từ な', ipa: 'muda', vi: 'lãng phí, vô ích', ex: 'お{金|かね}をむだにつかわないでください。', exRo: 'Okane o muda ni tsukawanaide kudasai.', exVi: 'Đừng dùng tiền lãng phí.', more: 'Chữ Hán 無駄.' },
      ],
    },
    { t: 'h', text: '5. Mức độ chắc chắn' },
    {
      t: 'vocab',
      items: [
        { w: 'たぶん', pos: 'phó từ', ipa: 'tabun', vi: 'có lẽ, chắc là', ex: 'たぶん{来|く}るとおもいます。', exRo: 'Tabun kuru to omoimasu.', exVi: 'Tôi nghĩ chắc người ấy tới.', more: 'Khá chắc nhưng chưa dám khẳng định. Hay đi với とおもいます, でしょう.' },
        { w: 'きっと', pos: 'phó từ', ipa: 'kitto', vi: 'nhất định, chắc chắn', ex: 'きっとだいじょうぶですよ。', exRo: 'Kitto daijōbu desu yo.', exVi: 'Chắc chắn ổn mà.', more: 'Chắc hơn たぶん. Hay dùng để động viên.' },
        { w: '～でしょう', pos: 'đuôi câu', ipa: '～deshō', vi: 'có lẽ sẽ …', ex: 'あしたはさむいでしょう。', exRo: 'Ashita wa samui deshō.', exVi: 'Mai có lẽ lạnh.', more: 'Bản tin thời tiết. Thân mật: だろう.' },
        { w: 'あたります', pos: 'động từ nhóm I', ipa: 'atarimasu', vi: 'trúng, đúng', ex: '{天気|てんき}よほうがあたりました。', exRo: 'Tenkiyohō ga atarimashita.', exVi: 'Dự báo thời tiết đã đúng.', more: 'Trái nghĩa: はずれます.' },
        { w: 'はずれます', pos: 'động từ nhóm II', ipa: 'hazuremasu', vi: 'trật, sai', ex: '{今日|きょう}のよほうははずれました。', exRo: 'Kyō no yohō wa hazuremashita.', exVi: 'Dự báo hôm nay sai rồi.', more: 'Cặp với あたります.' },
        { w: 'もうすこしで', pos: 'cụm từ', ipa: 'mō sukoshi de', vi: 'sắp, còn chút nữa', ex: 'もう{少|すこ}しでしゅうまつです。', exRo: 'Mō sukoshi de shūmatsu desu.', exVi: 'Chút nữa là cuối tuần rồi.', more: 'Khác もう{少|すこ}し (thêm chút, Bài 15).' },
        { w: 'やはり', pos: 'phó từ', ipa: 'yahari', vi: 'quả nhiên, vẫn là', ex: 'やはり{日本|にほん}の{電車|でんしゃ}はべんりです。', exRo: 'Yahari Nihon no densha wa benri desu.', exVi: 'Quả nhiên tàu Nhật tiện.', more: 'Nói thân: やっぱり (Bài 12).' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**おもいます** (cho là, cảm thấy) ↔ **かんがえます** (suy nghĩ kỹ): 「いいと**おもいます**」 nhưng 「よく**かんがえて**ください」.',
        '**おもいます** (nghĩ) ↔ **おもい** (nặng): cùng âm đầu, nghe phần đuôi.',
        '**こたえます** (đáp câu hỏi) ↔ **へんじします** (trả lời thư, tin nhắn).',
        '**かぜ** ① gió ② cảm: かぜが**つよい** / かぜを**ひきます**.',
        '**やみます** (mưa tạnh) ↔ **やめます** (mình thôi làm).',
      ],
    },
    {
      t: 'mcq',
      id: 'b21-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Từ nào thể hiện mức chắc chắn **cao nhất**?', options: ['たぶん', 'きっと', 'あまり', 'ときどき'], correct: 1, why: 'きっと chắc hơn たぶん.' },
        { q: 'Nhắn lại lời cho ai đó:', options: ['はれます', 'あたります', 'つたえます', 'まちがえます'], correct: 2, why: 'つたえます = nhắn, truyền lại.' },
        { q: '**はんたいします** nghĩa là:', options: ['phản đối', 'tán thành', 'giải thích', 'giới thiệu'], correct: 0, why: 'Tán thành là さんせいします.' },
        { q: 'Muốn hỏi tên gọi một món đồ bằng tiếng Nhật:', options: ['{日本語|にほんご}で{何|なん}と{言|い}いますか。', '{日本語|にほんご}について{話|はな}しますか。', '{日本語|にほんご}でへんじしますか。', '{日本語|にほんご}がひつようですか。'], correct: 0, why: 'Mẫu ～で{何|なん}と{言|い}いますか.' },
        { q: '**りゆう** là:', options: ['ý kiến', 'lời đồn', 'tin tức', 'lý do'], correct: 3, why: 'Ý kiến là いけん.' },
        { q: 'Mưa tạnh: {雨|あめ}が ___', options: ['やめました', 'くもりました', 'やみました', 'はずれました'], correct: 2, why: 'やみます = tạnh. やめます là thôi làm.' },
        { q: '**ひつよう** nghĩa là:', options: ['có ích', 'cần thiết', 'lãng phí', 'tuyệt vời'], correct: 1, why: 'Có ích là やくにたちます.' },
        { q: 'Dự báo thời tiết đúng: よほうが ___', options: ['はずれました', 'まちがえました', 'とまりました', 'あたりました'], correct: 3, why: 'あたります = trúng.' },
        { q: 'Trả lời thư điện tử: メールに ___', options: ['へんじします', 'あいさつします', 'しょうかいします', 'せつめいします'], correct: 0, why: 'へんじします = hồi âm.' },
        { q: '**じしん** là:', options: ['bão', 'động đất', 'tai nạn', 'gió mạnh'], correct: 1, why: 'Bão là たいふう.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b21-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜と おもいます, 〜ないと おもいます, たぶん・きっと, 「〜」と 言いました, 〜と 言って いました, 〜でしょう',
  goal: 'Nêu ý kiến và phỏng đoán, hỏi ý kiến người khác, trích lời và chuyển lời, nói "có lẽ" bằng でしょう.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① thể thường + と おもいます ② ～ないと おもいます ③ hỏi ý kiến: どう おもいますか, ～に ついて ④ đoán: たぶん, きっと ⑤ 「…」と {言|い}いました ⑥ thể thường + と {言|い}って いました ⑦ ～でしょう.',
        'Trước と luôn là **thể thường**. Ngoại lệ duy nhất: lời trích nguyên văn trong 「　」.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① [thể thường] と おもいます — Tôi nghĩ là …' },
    {
      t: 'p',
      text: '**と** đánh dấu nội dung được nghĩ, giống "rằng, là" trong tiếng Việt nhưng đứng **sau** nội dung. Nội dung ở thể thường; phép lịch sự dồn hết về おもい**ます**.',
    },
    {
      t: 'table',
      caption: 'Gắn と おもいます',
      head: ['Loại từ', 'Câu gốc', 'Thêm と おもいます'],
      rows: [
        ['Động từ', '{来|き}ます', '**{来|く}る**と おもいます'],
        ['Động từ quá khứ', 'かえりました', '**かえった**と おもいます'],
        ['Tính từ い', '{高|たか}いです', '**{高|たか}い**と おもいます (không だ)'],
        ['Tính từ な', 'べんりです', 'べんり**だ**と おもいます'],
        ['Danh từ', 'いい{人|ひと}です', 'いい{人|ひと}**だ**と おもいます'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ／ い + と おもいます',
          vi: '…',
          examples: [
            { en: 'このえいがはおもしろいとおもいます。', ro: 'Kono eiga wa omoshiroi to omoimasu.', vi: 'Tôi nghĩ phim này hay.' },
            { en: 'キムさんはもうかえったとおもいます。', ro: 'Kimu-san wa mō kaetta to omoimasu.', vi: 'Tôi nghĩ Kim về rồi.' },
          ],
        },
        {
          formula: 'な ／ N + だと おもいます',
          vi: '…',
          examples: [
            { en: 'ここはしずかだとおもいます。', ro: 'Koko wa shizuka da to omoimasu.', vi: 'Tôi thấy ở đây yên tĩnh.' },
            { en: 'あの{人|ひと}は{先生|せんせい}だとおもいます。', ro: 'Ano hito wa sensei da to omoimasu.', vi: 'Tôi nghĩ người kia là giáo viên.' },
          ],
        },
        {
          formula: '～たいと おもいます',
          vi: '(tôi) định, muốn …',
          examples: [
            { en: '{来年|らいねん}{日本|にほん}へ{行|い}きたいとおもいます。', ro: 'Rainen Nihon e ikitai to omoimasu.', vi: 'Tôi muốn sang năm đi Nhật.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'このデザイン、どうおもいますか。', ro: 'Kono dezain, dō omoimasu ka.', vi: 'Bạn thấy kiểu này thế nào?' },
        { who: 'ラン', role: 'a', text: 'いいとおもいます。いろがきれいだとおもいます。', ro: 'Ii to omoimasu. Iro ga kirei da to omoimasu.', vi: 'Mình thấy đẹp. Mình thấy màu đẹp.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        '**～とおもいます** không có chủ ngữ thì là "**tôi** nghĩ". Không nói câu này thay cho người khác. "Anh ấy nghĩ là…" dùng と**おもっています**, giờ chỉ cần nhận ra.',
        'Người Nhật hay thêm とおもいます để câu ý kiến bớt gắt: おいしい**とおもいます**.',
        'Việc mình biết chắc thì đừng thêm: ~~わたしはベトナム{人|じん}だとおもいます~~.',
      ],
    },
    { t: 'rule', formula: '[thể thường] + と おもいます', vi: 'な, N cần だ. V, い gắn thẳng.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~おもしろいですとおもいます~~ → **おもしろいとおもいます**.',
        '~~しずかとおもいます~~ → **しずかだとおもいます**.',
        '~~おもしろいだとおもいます~~ → **おもしろいとおもいます**.',
        '~~とおもうです~~ → **とおもいます**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② ～ない と おもいます — Tôi không nghĩ là …' },
    {
      t: 'p',
      text: 'Tiếng Việt nói "tôi **không nghĩ** là đắt", tiếng Nhật thường nói "tôi nghĩ là **không đắt**". Phủ định đặt **trong** nội dung, trước と.',
    },
    {
      t: 'table',
      caption: 'Đặt phủ định ở đâu?',
      head: ['Tiếng Việt', 'Tiếng Nhật'],
      rows: [
        ['Tôi không nghĩ là đắt.', '{高|たか}く**ない**と おもいます。'],
        ['Tôi không nghĩ anh ấy tới.', 'かれは {来|こ}**ない**と おもいます。'],
        ['Tôi không nghĩ là khó.', 'かんたん**だ**と おもいます。／むずかしく**ない**と おもいます。'],
        ['Tôi không nghĩ là nói dối.', 'うそ**じゃない**と おもいます。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～ない と おもいます',
          vi: 'Tôi nghĩ là không …',
          examples: [
            { en: 'このえいがはおもしろくないとおもいます。', ro: 'Kono eiga wa omoshirokunai to omoimasu.', vi: 'Tôi không nghĩ phim này hay.' },
            { en: '{今日|きょう}はだれも{来|こ}ないとおもいます。', ro: 'Kyō wa daremo konai to omoimasu.', vi: 'Tôi nghĩ hôm nay không ai tới.' },
          ],
        },
        {
          formula: '～なかった と おもいます',
          vi: 'Tôi nghĩ là đã không …',
          examples: [
            { en: 'きのうは{雨|あめ}がふらなかったとおもいます。', ro: 'Kinō wa ame ga furanakatta to omoimasu.', vi: 'Tôi nghĩ hôm qua không mưa.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'このもんだい、むずかしいとおもいますか。', ro: 'Kono mondai, muzukashii to omoimasu ka.', vi: 'Bạn thấy bài này khó không?' },
        { who: 'キム', role: 'c', text: 'いいえ、むずかしくないとおもいます。', ro: 'Iie, muzukashikunai to omoimasu.', vi: 'Không, mình không thấy khó.' },
      ],
    },
    { t: 'rule', formula: '～ない／～なかった + と おもいます', vi: 'Phủ định đặt trước と.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{高|たか}いとおもいません~~: ngữ pháp có, nhưng nghe như cãi lại "tôi đâu có nghĩ thế". Ở mức này dùng ～ないとおもいます.',
        '~~{来|き}ませんとおもいます~~ → **{来|こ}ないとおもいます**.',
        '~~べんりないとおもいます~~ → **べんりじゃないとおもいます**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ どう おもいますか ・ ～に ついて — Hỏi ý kiến' },
    {
      t: 'p',
      text: '**どう おもいますか** hỏi chung "bạn nghĩ sao". Muốn nêu chủ đề thì đặt **N に ついて** ở đầu. Hỏi đúng sai thì dùng câu có nội dung sẵn + とおもいますか.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N に ついて どう おもいますか',
          vi: 'Bạn nghĩ sao về N?',
          examples: [
            { en: '{日本|にほん}の{食|た}べものについてどうおもいますか。', ro: 'Nihon no tabemono ni tsuite dō omoimasu ka.', vi: 'Bạn nghĩ sao về đồ ăn Nhật?' },
          ],
        },
        {
          formula: '[thể thường] と おもいますか',
          vi: 'Bạn có nghĩ là … không?',
          examples: [
            { en: 'あした{天気|てんき}がよくなるとおもいますか。', ro: 'Ashita tenki ga yoku naru to omoimasu ka.', vi: 'Bạn có nghĩ mai trời đẹp lên không?' },
          ],
        },
        {
          formula: 'わたしも そう おもいます',
          vi: 'Tôi cũng nghĩ vậy',
          examples: [
            { en: 'はい、わたしもそうおもいます。', ro: 'Hai, watashi mo sō omoimasu.', vi: 'Vâng, tôi cũng nghĩ thế.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Đồng ý và không đồng ý',
      lines: [
        { who: 'やまだ先生', role: 'c', text: '{東京|とうきょう}のせいかつはたいへんだとおもいますか。', ro: 'Tōkyō no seikatsu wa taihen da to omoimasu ka.', vi: 'Các em có thấy sống ở Tokyo vất vả không?' },
        { who: 'ラン', role: 'a', text: 'はい、そうおもいます。ぶっかが{高|たか}いからです。', ro: 'Hai, sō omoimasu. Bukka ga takai kara desu.', vi: 'Dạ có ạ. Vì vật giá cao ạ.' },
        { who: 'マイク', role: 'b', text: 'わたしはそうおもいません。べんりで、たのしいとおもいます。', ro: 'Watashi wa sō omoimasen. Benri de, tanoshii to omoimasu.', vi: 'Em thì không nghĩ vậy. Em thấy tiện và vui.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Hỏi **どう** thì đáp bằng nội dung: いいとおもいます. Hỏi **～とおもいますか** thì mới đáp はい, いいえ.',
        'Có **そう** thì **không có と**: ~~そうとおもいます~~ → **そうおもいます**.',
        'Không đồng ý mà vẫn mềm: **そうですね、でも、わたしは～とおもいます**.',
        'Nêu lý do: câu + から, hoặc câu riêng **～からです**.',
      ],
    },
    { t: 'rule', formula: 'N に ついて どう おもいますか', vi: 'Đáp: ～と おもいます ／ そう おもいます.' },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ たぶん ／ きっと … と おもいます — Đoán' },
    {
      t: 'p',
      text: 'Cùng mẫu とおもいます nhưng nói về chuyện **chưa biết chắc**. Thêm phó từ ở đầu để cho biết bạn chắc tới đâu.',
    },
    {
      t: 'table',
      caption: 'Mức chắc chắn',
      head: ['Phó từ', 'Mức', 'Ví dụ'],
      rows: [
        ['**きっと**', 'rất chắc', 'きっと {来|く}る と おもいます。'],
        ['**たぶん**', 'khá chắc', 'たぶん {来|く}る と おもいます。'],
        ['(không có)', 'theo mình thì vậy', '{来|く}る と おもいます。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'たぶん … と おもいます',
          vi: 'Tôi nghĩ chắc là …',
          examples: [
            { en: 'たぶん{電車|でんしゃ}がおくれているとおもいます。', ro: 'Tabun densha ga okurete iru to omoimasu.', vi: 'Tôi nghĩ chắc tàu đang trễ.' },
          ],
        },
        {
          formula: 'きっと … と おもいます',
          vi: 'Tôi tin chắc là …',
          examples: [
            { en: 'きっとこのチームがかつとおもいます。', ro: 'Kitto kono chīmu ga katsu to omoimasu.', vi: 'Tôi tin chắc đội này thắng.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'すずき', role: 'b', text: 'マイクさんはまだ{来|き}ませんね。', ro: 'Maiku-san wa mada kimasen ne.', vi: 'Mike vẫn chưa tới nhỉ.' },
        { who: 'ラン', role: 'a', text: 'たぶん{道|みち}をまちがえたとおもいます。', ro: 'Tabun michi o machigaeta to omoimasu.', vi: 'Cháu nghĩ chắc bạn ấy nhầm đường.' },
        { who: 'すずき', role: 'b', text: '{電話|でんわ}したほうがいいですね。', ro: 'Denwa shita hō ga ii desu ne.', vi: 'Nên gọi điện nhỉ.' },
      ],
    },
    { t: 'rule', formula: 'たぶん／きっと + [thể thường] と おもいます', vi: 'たぶん đứng đầu câu hoặc ngay sau chủ đề.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~たぶん{来|き}ますとおもいます~~ → **たぶん{来|く}るとおもいます**.',
        'Dùng きっと cho việc của chính mình quyết định: ~~きっと{行|い}きます~~ khi đã chốt → **かならず{行|い}きます**, **{行|い}きます**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ 「…」と {言|い}いました — Trích nguyên văn' },
    {
      t: 'p',
      text: 'Lời nói nguyên văn đặt trong **「　」**, giữ y nguyên cả です・ます, rồi thêm **と {言|い}いました**. Hỏi "nói gì" là **{何|なん}と {言|い}いましたか**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '「…」と {言|い}いました',
          vi: 'đã nói: "…"',
          examples: [
            { en: 'キムさんは「つかれました」と{言|い}いました。', ro: 'Kimu-san wa "tsukaremashita" to iimashita.', vi: 'Kim nói: "Mình mệt rồi."' },
            { en: '{先生|せんせい}は「あしたしけんです」と{言|い}いました。', ro: 'Sensei wa "ashita shiken desu" to iimashita.', vi: 'Cô nói: "Mai thi."' },
          ],
        },
        {
          formula: '[người] に 「…」と {言|い}いました',
          vi: 'đã nói với …',
          examples: [
            { en: '{母|はは}に「ありがとう」と{言|い}いました。', ro: 'Haha ni "arigatō" to iimashita.', vi: 'Tôi đã nói "cảm ơn" với mẹ.' },
          ],
        },
        {
          formula: '[lúc] 「…」と {言|い}います',
          vi: '(lúc …) người ta nói …',
          examples: [
            { en: '{食|た}べるまえに「いただきます」と{言|い}います。', ro: 'Taberu mae ni "itadakimasu" to iimasu.', vi: 'Trước khi ăn người ta nói "itadakimasu".' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'ねるまえに{何|なん}と{言|い}いますか。', ro: 'Neru mae ni nan to iimasu ka.', vi: 'Trước khi ngủ thì nói gì?' },
        { who: 'やまだ先生', role: 'c', text: '「おやすみなさい」と{言|い}います。', ro: '"Oyasuminasai" to iimasu.', vi: 'Nói "oyasuminasai".' },
        { who: 'マイク', role: 'b', text: '「Thankyou」は{日本語|にほんご}で{何|なん}と{言|い}いますか。', ro: '"Thank yō" wa Nihongo de nan to iimasu ka.', vi: '"Thank you" tiếng Nhật nói thế nào ạ?' },
        { who: 'やまだ先生', role: 'c', text: '「ありがとう」と{言|い}います。', ro: '"Arigatō" to iimasu.', vi: 'Nói "arigatō".' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Người nghe đi với **に**: {先生|せんせい}**に**{言|い}いました. Không dùng ~~{先生|せんせい}を~~.',
        '**{言|い}います** (nói ra một câu) ↔ **{話|はな}します** (nói chuyện): {友|とも}だちと**{話|はな}します**; 「はい」と**{言|い}います**.',
        'Hỏi tên gọi: **これは{日本語|にほんご}で{何|なん}と{言|い}いますか** dùng ngay khi thiếu từ.',
      ],
    },
    { t: 'rule', formula: '「lời nói」 + と {言|い}いました', vi: 'Nghe thấy gì ghi đúng thế, để trong 「　」.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~「つかれました」を{言|い}いました~~ → **「つかれました」と{言|い}いました**.',
        '~~{何|なに}を{言|い}いましたか~~ vẫn đúng ("đã nói điều gì"), nhưng hỏi **nguyên lời** thì {何|なん}**と**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ [thể thường] と {言|い}って いました — Người ấy nói là …' },
    {
      t: 'p',
      text: 'Kể lại **ý**, không cần đúng từng chữ: đổi lời nói sang **thể thường**, bỏ 「　」. Chuyển lời giúp ai thì dùng **と {言|い}って いました**.',
    },
    {
      t: 'table',
      caption: 'Nguyên văn → kể lại',
      head: ['Lời gốc', 'Kể lại'],
      rows: [
        ['「あした {休|やす}みます。」', 'あした **{休|やす}む**と {言|い}っていました。'],
        ['「ピザが {食|た}べたいです。」', 'ピザが **{食|た}べたい**と {言|い}っていました。'],
        ['「ひまです。」', 'ひま**だ**と {言|い}っていました。'],
        ['「まだ {書|か}いていません。」', 'まだ **{書|か}いていない**と {言|い}っていました。'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '～と {言|い}って いました',
          vi: '(người ấy) nói là …',
          examples: [
            { en: 'たなかさんは{5時|ごじ}に{来|く}ると{言|い}っていました。', ro: 'Tanaka-san wa goji ni kuru to itte imashita.', vi: 'Tanaka nói 5 giờ sẽ tới.' },
            { en: 'キムさんは{京都|きょうと}がすばらしかったと{言|い}っていました。', ro: 'Kimu-san wa Kyōto ga subarashikatta to itte imashita.', vi: 'Kim nói Kyoto tuyệt vời lắm.' },
          ],
        },
        {
          formula: 'ニュースで ～と {言|い}って いました',
          vi: 'Trên bản tin nói là …',
          examples: [
            { en: 'ニュースで{今年|ことし}のふゆはさむいと{言|い}っていました。', ro: 'Nyūsu de kotoshi no fuyu wa samui to itte imashita.', vi: 'Bản tin nói mùa đông năm nay lạnh.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'すずき', role: 'b', text: 'ランさんはどこですか。', ro: 'Ran-san wa doko desu ka.', vi: 'Lan đâu rồi?' },
        { who: 'マイク', role: 'b', text: 'としょかんへ{行|い}くと{言|い}っていました。', ro: 'Toshokan e iku to itte imashita.', vi: 'Bạn ấy nói đi thư viện ạ.' },
        { who: 'すずき', role: 'b', text: '{何時|なんじ}にかえると{言|い}っていましたか。', ro: 'Nanji ni kaeru to itte imashita ka.', vi: 'Bạn ấy có nói mấy giờ về không?' },
        { who: 'マイク', role: 'b', text: '{7時|しちじ}ごろかえると{言|い}っていました。', ro: 'Shichiji goro kaeru to itte imashita.', vi: 'Bạn ấy nói khoảng 7 giờ về ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Thì **trong** nội dung giữ theo lúc người ấy nói, không lùi thì như tiếng Anh: "sẽ tới" → **{来|く}る**と{言|い}っていました.',
        '**と{言|い}いました** kể sự việc "đã nói câu đó"; **と{言|い}っていました** chuyển nội dung cho người chưa nghe. Ở mức này, chuyển lời thì dùng ていました.',
        '**{来|く}る ↔ {行|い}く** đổi theo chỗ người đang kể: 「{行|い}かない」 → {来|こ}ないと{言|い}っていました (khi mình đang ở chỗ đó).',
      ],
    },
    { t: 'rule', formula: '[thể thường] + と {言|い}って いました', vi: 'な, N cần だ, giống と おもいます.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{休|やす}みますと{言|い}っていました~~ (không có 「　」) → **{休|やす}むと{言|い}っていました**.',
        '~~{来|き}た と{言|い}っていました~~ khi ý là "sẽ tới" → **{来|く}ると{言|い}っていました**.',
        'Quên と: ~~{5時|ごじ}に{来|く}る{言|い}っていました~~.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ～でしょう — Có lẽ sẽ …' },
    {
      t: 'p',
      text: '**でしょう** nói phỏng đoán khách quan, hay gặp ở **dự báo thời tiết**. Trước でしょう là thể thường, nhưng tính từ な và danh từ **không có だ**.',
    },
    {
      t: 'table',
      caption: 'Gắn でしょう',
      head: ['Loại từ', 'Ví dụ', 'So với と おもいます'],
      rows: [
        ['Động từ', '{雨|あめ}が **ふる**でしょう。', 'ふると おもいます'],
        ['Tính từ い', 'あした は **さむい**でしょう。', 'さむいと おもいます'],
        ['Tính từ な', 'しけん は **かんたん**でしょう。', 'かんたん**だ**と おもいます'],
        ['Danh từ', 'ごご は **はれ**でしょう。', 'はれ**だ**と おもいます'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '… でしょう (xuống giọng)',
          vi: 'có lẽ …',
          examples: [
            { en: 'あしたはくもりでしょう。', ro: 'Ashita wa kumori deshō.', vi: 'Mai có lẽ trời âm u.' },
            { en: 'ごごから{雨|あめ}がふるでしょう。', ro: 'Gogo kara ame ga furu deshō.', vi: 'Từ chiều có lẽ sẽ mưa.' },
          ],
        },
        {
          formula: '… でしょう？ (lên giọng)',
          vi: '… đúng không?',
          examples: [
            { en: 'これ、おいしいでしょう？', ro: 'Kore, oishii deshō?', vi: 'Cái này ngon đúng không?' },
          ],
        },
        {
          formula: '… でしょうか',
          vi: 'không biết … nhỉ (hỏi mềm)',
          examples: [
            { en: 'たなかさんは{来|く}るでしょうか。', ro: 'Tanaka-san wa kuru deshō ka.', vi: 'Không biết Tanaka có tới không nhỉ?' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý',
      items: [
        'Ba nghĩa phân biệt bằng **giọng**: xuống = đoán; lên = tìm sự đồng tình; có **か** = hỏi mềm.',
        'Đừng dùng でしょう cho việc của chính mình: ~~わたしはあした{行|い}くでしょう~~ → {行|い}くと**おもいます**.',
        'Nói thân với bạn: **だろう**, **でしょ？**. Nhận mặt là đủ.',
      ],
    },
    { t: 'rule', formula: '[thể thường] + でしょう', vi: 'な, N bỏ だ: はれでしょう, かんたんでしょう.' },
    { t: 'h', text: 'Luyện ngữ pháp Bài 21' },
    {
      t: 'build',
      id: 'b21-np-ghep',
      title: 'Ghép câu — Bài 21',
      items: [
        { vi: 'Tôi nghĩ ứng dụng này tiện.', chips: ['このアプリは', 'べんりだ', 'と', 'おもいます。', 'べんりです'], answer: ['このアプリは', 'べんりだ', 'と', 'おもいます。'], ro: 'Kono apuri wa benri da to omoimasu.' },
        { vi: 'Tôi không nghĩ là đắt.', chips: ['{高|たか}くない', 'と', 'おもいます。', '{高|たか}い'], answer: ['{高|たか}くない', 'と', 'おもいます。'], ro: 'Takakunai to omoimasu.' },
        { vi: 'Bạn nghĩ sao về đồ ăn Nhật?', chips: ['{日本|にほん}の{食|た}べもの', 'について', 'どう', 'おもいますか。', 'を'], answer: ['{日本|にほん}の{食|た}べもの', 'について', 'どう', 'おもいますか。'], ro: 'Nihon no tabemono ni tsuite dō omoimasu ka.' },
        { vi: 'Chắc mai Tanaka tới.', chips: ['たぶん', 'たなかさんは', 'あした', '{来|く}ると', 'おもいます。', '{来|き}ますと'], answer: ['たぶん', 'たなかさんは', 'あした', '{来|く}ると', 'おもいます。'], alt: [['たなかさんは', 'あした', 'たぶん', '{来|く}ると', 'おもいます。'], ['たなかさんは', 'たぶん', 'あした', '{来|く}ると', 'おもいます。'], ['あした', 'たなかさんは', 'たぶん', '{来|く}ると', 'おもいます。'], ['たぶん', 'あした', 'たなかさんは', '{来|く}ると', 'おもいます。']], ro: 'Tabun Tanaka-san wa ashita kuru to omoimasu.' },
        { vi: 'Kim nói là mệt.', chips: ['キムさんは', 'つかれた', 'と', '{言|い}っていました。', 'つかれましたを'], answer: ['キムさんは', 'つかれた', 'と', '{言|い}っていました。'], ro: 'Kimu-san wa tsukareta to itte imashita.' },
        { vi: 'Trước khi ăn người ta nói "itadakimasu".', chips: ['{食|た}べるまえに', '「いただきます」', 'と', '{言|い}います。', 'を'], answer: ['{食|た}べるまえに', '「いただきます」', 'と', '{言|い}います。'], ro: 'Taberu mae ni "itadakimasu" to iimasu.' },
        { vi: 'Mai có lẽ mưa.', chips: ['あしたは', '{雨|あめ}が', 'ふる', 'でしょう。', 'だ'], answer: ['あしたは', '{雨|あめ}が', 'ふる', 'でしょう。'], ro: 'Ashita wa ame ga furu deshō.' },
        { vi: 'Tôi cũng nghĩ vậy.', chips: ['わたしも', 'そう', 'おもいます。', 'と'], answer: ['わたしも', 'そう', 'おもいます。'], ro: 'Watashi mo sō omoimasu.' },
        { vi: 'Tôi nghĩ người kia là giáo viên.', chips: ['あの{人|ひと}は', '{先生|せんせい}', 'だと', 'おもいます。', 'ですと'], answer: ['あの{人|ひと}は', '{先生|せんせい}', 'だと', 'おもいます。'], ro: 'Ano hito wa sensei da to omoimasu.' },
        { vi: 'Bản tin nói bão sắp tới.', chips: ['ニュースで', 'たいふうが', '{来|く}ると', '{言|い}っていました。', '{来|き}て'], answer: ['ニュースで', 'たいふうが', '{来|く}ると', '{言|い}っていました。'], ro: 'Nyūsu de taifū ga kuru to itte imashita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b21-np-dien',
      title: 'Điền từ hoặc dạng đúng',
      kind: 'fill',
      items: [
        { q: 'このまちはしずか ___ とおもいます。', answers: ['だ'], why: 'Tính từ な + だと.' },
        { q: 'あしたは{雨|あめ}が ___ とおもいます。（ふります）', answers: ['ふる', '降る'], why: 'Trước と: thể thường.' },
        { q: 'かれは{今日|きょう} ___ とおもいます。（{来|き}ません）', answers: ['来ない', 'こない'], why: 'ません → ない.' },
        { q: 'キムさんはあたまがいたい ___ {言|い}っていました。', answers: ['と'], why: 'Nội dung được nói + と.' },
        { q: '{日本|にほん}のせいかつに ___ どうおもいますか。', answers: ['ついて'], why: 'Về chủ đề → について.' },
        { q: '「わたしも ___ おもいます。」（vậy）', answers: ['そう'], why: 'そう đi thẳng với おもいます, không と.' },
        { q: 'ごごははれ ___。（dự báo）', answers: ['でしょう'], why: 'Danh từ + でしょう, không だ.' },
        { q: '{先生|せんせい}は「しずかにしてください」___ {言|い}いました。', answers: ['と'], why: 'Trích lời + と.' },
        { q: 'ランさんは{7時|しちじ}に ___ と{言|い}っていました。（かえります）', answers: ['かえる', '帰る'], why: 'Kể lại → thể thường.' },
        { q: 'このしけんはむずかしく___ とおもいます。（không）', answers: ['ない'], why: 'Phủ định đặt trước と.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi nghĩ phim này hay":', options: ['このえいがはおもしろいだとおもいます。', 'このえいがはおもしろいとおもいます。', 'このえいがはおもしろいですとおもいます。', 'このえいがはおもしろいをおもいます。'], correct: 1, why: 'い + と, không だ, không です.' },
        { q: '"Tôi không nghĩ là anh ấy tới":', options: ['かれは{来|き}ませんとおもいます。', 'かれは{来|く}るではおもいます。', 'かれは{来|き}てないおもいます。', 'かれは{来|こ}ないとおもいます。'], correct: 3, why: 'Phủ định thể thường + と.' },
        { q: 'Bạn Lan nhắn: 「あした{休|やす}みます。」 Kể lại cho cô:', options: ['ランさんはあした{休|やす}むと{言|い}っていました。', 'ランさんはあした{休|やす}みますを{言|い}いました。', 'ランさんはあした{休|やす}んでと{言|い}っています。', 'ランさんはあした{休|やす}みでしょうか。'], correct: 0, why: 'Kể lại → thể thường + と{言|い}っていました.' },
        { q: 'Bản tin thời tiết nói:', options: ['あしたははれだでしょう。', 'あしたははれですでしょう。', 'あしたははれでしょう。', 'あしたははれるだでしょう。'], correct: 2, why: 'Danh từ + でしょう.' },
        { q: 'Hỏi tên món đồ bằng tiếng Nhật:', options: ['これは{日本語|にほんご}で{何|なん}と{言|い}いますか。', 'これは{日本語|にほんご}で{何|なに}を{話|はな}しますか。', 'これは{日本語|にほんご}についてですか。', 'これは{日本語|にほんご}とおもいますか。'], correct: 0, why: '～で{何|なん}と{言|い}いますか.' },
        { q: '「このデザイン、どうおもいますか。」', options: ['はい、おもいます。', 'いいとおもいます。', 'いいえ、どうですか。', 'そうとおもいます。'], correct: 1, why: 'Hỏi どう → đáp nội dung.' },
        { q: 'Câu nào **SAI**?', options: ['べんりだとおもいます。', 'べんりじゃないとおもいます。', 'べんりとおもいます。', 'べんりだったとおもいます。'], correct: 2, why: 'な + **だ**と.' },
        { q: '「きっとかつとおもいます。」 nghĩa là:', options: ['Tôi nghĩ có lẽ sẽ thua.', 'Tôi rất muốn thắng.', 'Tôi nghĩ là đã thắng.', 'Tôi tin chắc sẽ thắng.'], correct: 3, why: 'きっと = chắc chắn.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b21-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: chữ cũ trong từ ghép mới — 本人・本名・本気・本日・一言・新人・大会・国外',
  goal: 'Đọc 8 từ ghép, trong đó một chữ 本 có bốn nghĩa ghép; đọc trôi câu có と 言います; viết lại 6 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Không thêm chữ mới**: tám từ ghép làm từ chữ N5 đã học.',
        'Chữ **{本|ほん}** ở đây không phải "sách" mà là **"chính, thật, này"**: {本人|ほんにん} (chính người đó), {本名|ほんみょう} (tên thật), {本気|ほんき} (thật lòng), {本日|ほんじつ} (hôm nay, trang trọng).',
        '**{一言|ひとこと}** đọc **ひとこと**: hai chữ đều đọc âm Nhật.',
      ],
    },
    {
      t: 'table',
      caption: 'Từ ghép từ chữ đã học (✍ nên viết được từng chữ)',
      head: ['Từ', 'Hán Việt', 'Đọc', 'Nghĩa', 'Chữ này bạn đã gặp ở'],
      rows: [
        ['本人', 'BẢN NHÂN', '{本人|ほんにん}', 'chính người đó', '{日本|にほん} · {三人|さんにん}'],
        ['本名', 'BẢN DANH', '{本名|ほんみょう}', 'tên thật', '{本|ほん} · {名前|なまえ}'],
        ['本気', 'BẢN KHÍ', '{本気|ほんき}', 'thật lòng, nghiêm túc', '{本|ほん} · {天気|てんき}'],
        ['本日', 'BẢN NHẬT', '{本日|ほんじつ}', 'hôm nay (trang trọng)', '{本|ほん} · {先日|せんじつ}'],
        ['一言', 'NHẤT NGÔN', '{一言|ひとこと}', 'một lời', '{一人|ひとり} · {言|い}います'],
        ['新人', 'TÂN NHÂN', '{新人|しんじん}', 'người mới', '{新年|しんねん} · {日本人|にほんじん}'],
        ['大会', 'ĐẠI HỘI', '{大会|たいかい}', 'giải đấu, đại hội', '{大学|だいがく} · {会話|かいわ}'],
        ['国外', 'QUỐC NGOẠI', '{国外|こくがい}', 'ngoài nước', '{入国|にゅうこく} · {外国|がいこく}'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo đọc từ ghép',
      items: [
        '**{人|ひと}** đọc ニン trong {本|ほん}**{人|ひと}**, ジン trong 新**{人|ひと}**. Từ chỉ nghề, loại người mới hay đọc ジン; học theo từng từ.',
        '**名** đọc ミョウ trong {本|ほん}**名**, メイ trong **名**{人|ひと} (Bài 18).',
        '**大** đọc タイ trong **大**会, ダイ trong **大**学.',
        '**{本日|ほんじつ}** dùng trong thông báo, biển cửa hàng: {本日|ほんじつ}{休|やす}み = hôm nay nghỉ. Nói thường ngày vẫn là {今日|きょう}.',
      ],
    },
    {
      t: 'table',
      caption: '言う trong câu của bài',
      head: ['Dạng', 'Viết', 'Đọc'],
      rows: [
        ['lịch sự', '{言|い}います', '**い**います'],
        ['từ điển', '{言|い}う', '**い**う'],
        ['て いました', '{言|い}っていました', '**い**っていました'],
        ['ない', '{言|い}わない', '**い**わない'],
        ['た', '{言|い}った', '**い**った'],
      ],
    },
    {
      t: 'table',
      caption: 'Chữ N4 gặp trong từ của bài (nhận mặt là đủ)',
      head: ['Chữ', 'Hán Việt', 'Từ trong bài', 'Ghi chú'],
      rows: [
        ['思', 'TƯ', 'おもいます → {思|おも}います', 'chữ N4. Nên nhớ mặt vì gặp rất nhiều'],
        ['意', 'Ý', 'いけん → {意見|いけん}', 'chữ N4, nhận mặt là đủ'],
        ['答', 'ĐÁP', 'こたえます → {答|こた}えます', 'chữ N4, nhận mặt là đủ'],
        ['風', 'PHONG', 'かぜ (gió) → {風|かぜ} · たいふう → {台風|たいふう}', 'chữ N4, nhận mặt là đủ'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**本日** (ほんじつ, hôm nay) ↔ **日本** (にほん, nước Nhật): đảo thứ tự hai chữ.',
        '**大会** (たいかい) ↔ **会社** (かいしゃ): cùng chữ 会.',
        '**国外** (こくがい, ngoài nước) ↔ **外国** (がいこく, nước ngoài).',
        '**言った** và **行った** cùng đọc いった.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b21-kj-doc',
      title: 'Đọc to — と言います và từ ghép',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 本名 (ほんみょう), 一言 (ひとこと), 国外 (こくがい).',
      items: [
        { text: '{本人|ほんにん}に{聞|き}いてください。', ro: 'Honnin ni kiite kudasai.', vi: 'Hãy hỏi chính người đó.' },
        { text: 'これは{本名|ほんみょう}ですか。', ro: 'Kore wa honmyō desu ka.', vi: 'Đây có phải tên thật không?' },
        { text: 'わたしは{本気|ほんき}です。', ro: 'Watashi wa honki desu.', vi: 'Tôi nói thật lòng đấy.' },
        { text: '{本日|ほんじつ}は{休|やす}みです。', ro: 'Honjitsu wa yasumi desu.', vi: 'Hôm nay (cửa hàng) nghỉ.' },
        { text: '{一言|ひとこと}おねがいします。', ro: 'Hitokoto onegaishimasu.', vi: 'Xin nói đôi lời ạ.' },
        { text: '{新人|しんじん}の{名前|なまえ}をおぼえました。', ro: 'Shinjin no namae o oboemashita.', vi: 'Tôi đã nhớ tên người mới.' },
        { text: 'テニスの{大会|たいかい}に{出|で}ます。', ro: 'Tenisu no taikai ni demasu.', vi: 'Tôi tham gia giải quần vợt.' },
        { text: '{国外|こくがい}ではたらきたいとおもいます。', ro: 'Kokugai de hatarakitai to omoimasu.', vi: 'Tôi muốn làm việc ở nước ngoài.' },
        { text: '{何|なん}と{言|い}いましたか。', ro: 'Nan to iimashita ka.', vi: 'Bạn đã nói gì?' },
        { text: '{母|はは}は{来|こ}ないと{言|い}っていました。', ro: 'Haha wa konai to itte imashita.', vi: 'Mẹ nói là không tới.' },
        { text: 'この{店|みせ}は{高|たか}いとおもいます。', ro: 'Kono mise wa takai to omoimasu.', vi: 'Tôi nghĩ quán này đắt.' },
        { text: '{友|とも}だちは{本|ほん}を{買|か}ったと{言|い}っていました。', ro: 'Tomodachi wa hon o katta to itte imashita.', vi: 'Bạn tôi nói đã mua sách.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-kj-chon',
      title: 'Chọn cách đọc hoặc chữ đúng',
      items: [
        { q: '**本名**', options: ['ほんめい', 'ほんみょう', 'ほんな', 'もとな'], correct: 1, why: '名 ở đây đọc ミョウ.' },
        { q: '**本日**', options: ['にほん', 'ほんにち', 'ほんじつ', 'ほんび'], correct: 2, why: '本 ホン + 日 ジツ. にほん là 日本.' },
        { q: '**一言**', options: ['ひとこと', 'いちごん', 'いちげん', 'ひとり'], correct: 0, why: 'Đọc kun: ひと + こと.' },
        { q: '**大会**', options: ['だいかい', 'おおあい', 'だいがく', 'たいかい'], correct: 3, why: '大 ở đây đọc タイ.' },
        { q: '**新人**', options: ['しんにん', 'しんじん', 'あらひと', 'しんぶん'], correct: 1, why: '新 シン + 人 ジン.' },
        { q: 'キムさんは来ると **言って** いました。', options: ['いって', 'きって', 'はなって', 'ゆいて'], correct: 0, why: '言います → 言って.' },
        { q: 'Ngoài nước là:', options: ['外国', '国内', '入国', '国外'], correct: 3, why: '国 (nước) + 外 (ngoài).' },
        { q: '「それは **ほんにん** に聞いてください。」', options: ['木人', '日本人', '本人', '本入'], correct: 2, why: '本 có nét ngang ở gốc; 木 thì không.' },
      ],
    },
    {
      t: 'write',
      id: 'b21-kj-viet',
      title: 'Tập viết lại 6 chữ',
      note: 'Viết 6 chữ đã học: 本・気・言・大・国・外. Chú ý 本 là 木 thêm một nét ngang ngắn ở gốc; 言 nét ngang thứ hai dài nhất, dưới cùng là 口.',
      chars: ['本', '気', '言', '大', '国', '外'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b21-nghe',
  kind: 'listening',
  title: 'Nghe: ai nghĩ gì, ai nhắn gì, mai trời thế nào?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: ý kiến của từng người, nội dung lời nhắn, dự báo thời tiết.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Nghe thấy **と**, câu vừa trước nó là **nội dung**: ai nghĩ, ai nói thì nằm ở đầu câu.',
        'Phủ định nằm **trước** と: {高|たか}く**ない**とおもいます.',
        'Người nói với **chủ nhân lời nói** có thể là hai người khác nhau. Ghi tên ra giấy.',
      ],
    },
    {
      t: 'listen',
      id: 'b21-nghe-1',
      title: 'Bài nghe 1 — Lời nhắn (課題理解)',
      note: 'Dạng 課題理解. Câu hỏi chính: "Mike phải làm gì **theo lời nhắn**?".',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'マイクさん、すずきさんから{電話|でんわ}がありましたよ。', ro: 'Maiku-san, Suzuki-san kara denwa ga arimashita yo.', vi: 'Mike ơi, ông Suzuki vừa gọi đấy.' },
        { who: 'マイク', voice: 'ja-nam', text: 'え、{何|なん}と{言|い}っていましたか。', ro: 'E, nan to itte imashita ka.', vi: 'Ơ, ông ấy nói gì thế?' },
        { who: 'キム', voice: 'ja-nu', text: 'あしたのアルバイトは{9時|くじ}じゃなくて、{10時|じゅうじ}からだと{言|い}っていました。', ro: 'Ashita no arubaito wa kuji janakute, jūji kara da to itte imashita.', vi: 'Ông ấy nói ca làm ngày mai không phải 9 giờ mà từ 10 giờ.' },
        { who: 'マイク', voice: 'ja-nam', text: '{10時|じゅうじ}ですね。ほかに{何|なに}か{言|い}っていましたか。', ro: 'Jūji desu ne. Hoka ni nani ka itte imashita ka.', vi: '10 giờ nhỉ. Ông ấy còn nói gì nữa không?' },
        { who: 'キム', voice: 'ja-nu', text: 'くろいくつがひつようだと{言|い}っていました。それから、こんばん{電話|でんわ}してくださいと{言|い}っていましたよ。', ro: 'Kuroi kutsu ga hitsuyō da to itte imashita. Sorekara, konban denwa shite kudasai to itte imashita yo.', vi: 'Ông ấy nói cần giày đen. Còn nữa, ông ấy bảo tối nay gọi lại nhé.' },
        { who: 'マイク', voice: 'ja-nam', text: '{分|わ}かりました。ありがとうございます。', ro: 'Wakarimashita. Arigatō gozaimasu.', vi: 'Mình hiểu rồi. Cảm ơn bạn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Mai Mike bắt đầu làm lúc mấy giờ?', options: ['9 giờ', '10 giờ', '8 giờ', '11 giờ'], correct: 1, why: '{9時|くじ}じゃなくて、{10時|じゅうじ}からだと{言|い}っていました.' },
        { q: 'Mike cần thứ gì?', options: ['Áo đen', 'Hộ chiếu', 'Giày đen', 'Cái ô'], correct: 2, why: 'くろいくつがひつようだと{言|い}っていました.' },
        { q: 'Tối nay Mike phải làm gì?', options: ['Đi làm thêm', 'Đi mua giày', 'Gặp Kim', 'Gọi điện'], correct: 3, why: 'こんばん{電話|でんわ}してくださいと{言|い}っていました.' },
      ],
    },
    {
      t: 'listen',
      id: 'b21-nghe-2',
      title: 'Bài nghe 2 — Ý kiến của ba người (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Ai **tán thành** đi biển, ai **không**?". Kẻ ba dòng tên.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'みなさん、{来月|らいげつ}のりょこうはうみがいいとおもいますか、{山|やま}がいいとおもいますか。', ro: 'Minasan, raigetsu no ryokō wa umi ga ii to omoimasu ka, yama ga ii to omoimasu ka.', vi: 'Các em ơi, chuyến đi tháng sau các em thấy biển hay hơn hay núi hay hơn?' },
        { who: 'ラン', voice: 'ja-nu', text: 'うみがいいとおもいます。およぐことができますから。', ro: 'Umi ga ii to omoimasu. Oyogu koto ga dekimasu kara.', vi: 'Em nghĩ biển ạ. Vì bơi được.' },
        { who: 'マイク', voice: 'ja-nam', text: 'わたしは{山|やま}がいいとおもいます。うみは{人|ひと}が{多|おお}いとおもいます。', ro: 'Watashi wa yama ga ii to omoimasu. Umi wa hito ga ōi to omoimasu.', vi: 'Em thấy núi hơn ạ. Em nghĩ ở biển đông người.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'キムさんはどうおもいますか。', ro: 'Kimu-san wa dō omoimasu ka.', vi: 'Kim thấy sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'そうですね。{来月|らいげつ}はまださむいとおもいます。うみはつめたいでしょう。', ro: 'Sō desu ne. Raigetsu wa mada samui to omoimasu. Umi wa tsumetai deshō.', vi: 'Để em nghĩ. Em thấy tháng sau vẫn còn lạnh. Nước biển chắc lạnh ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'じゃ、{山|やま}にしましょうか。', ro: 'Ja, yama ni shimashō ka.', vi: 'Vậy ta chọn núi nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Ai muốn đi biển?', options: ['Mike', 'Kim', 'Cả ba người', 'Lan'], correct: 3, why: 'ラン: うみがいいとおもいます.' },
        { q: 'Vì sao Kim không chọn biển?', options: ['Vì không biết bơi', 'Vì nước chắc còn lạnh', 'Vì đông người', 'Vì vé đắt'], correct: 1, why: 'うみはつめたいでしょう. Đông người là ý của Mike.' },
        { q: 'Cuối cùng cả lớp đi đâu?', options: ['Ra biển', 'Chưa quyết định', 'Lên núi', 'Ở lại trường'], correct: 2, why: 'じゃ、{山|やま}にしましょうか.' },
      ],
    },
    {
      t: 'listen',
      id: 'b21-nghe-3',
      title: 'Bài nghe 3 — Dự báo thời tiết (課題理解)',
      note: 'Dạng 課題理解. Đây là bản tin một người đọc. Câu hỏi chính: "**Chiều mai** ở Tokyo trời thế nào?".',
      lines: [
        { who: 'Bản tin', voice: 'ja-nu', text: 'あしたの{天気|てんき}です。{東京|とうきょう}は、あさははれでしょう。', ro: 'Ashita no tenki desu. Tōkyō wa, asa wa hare deshō.', vi: 'Thời tiết ngày mai. Tokyo buổi sáng trời nắng.' },
        { who: 'Bản tin', voice: 'ja-nu', text: 'でも、ごごからくもって、よるは{雨|あめ}がふるでしょう。', ro: 'Demo, gogo kara kumotte, yoru wa ame ga furu deshō.', vi: 'Nhưng từ chiều trời âm u, buổi tối có mưa.' },
        { who: 'Bản tin', voice: 'ja-nu', text: '{京都|きょうと}は、{一日中|いちにちじゅう}いい{天気|てんき}でしょう。', ro: 'Kyōto wa, ichinichijū ii tenki deshō.', vi: 'Kyoto trời đẹp suốt cả ngày.' },
        { who: 'Bản tin', voice: 'ja-nu', text: 'ほっかいどうは、ゆきがふるでしょう。とてもさむくなります。', ro: 'Hokkaidō wa, yuki ga furu deshō. Totemo samuku narimasu.', vi: 'Hokkaido có tuyết. Trời sẽ rất lạnh.' },
        { who: 'Bản tin', voice: 'ja-nu', text: 'あさってはたいふうが{来|く}るでしょう。{気|き}をつけてください。', ro: 'Asatte wa taifū ga kuru deshō. Ki o tsukete kudasai.', vi: 'Ngày kia có lẽ bão sẽ tới. Quý vị hãy chú ý.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Chiều mai ở Tokyo trời thế nào?', options: ['Nắng', 'Có tuyết', 'Có bão', 'Âm u'], correct: 3, why: 'ごごからくもって. Mưa là buổi tối.' },
        { q: 'Nơi nào đẹp trời cả ngày?', options: ['Tokyo', 'Hokkaido', 'Kyoto', 'Osaka'], correct: 2, why: '{京都|きょうと}は、{一日中|いちにちじゅう}いい{天気|てんき}でしょう.' },
        { q: 'Bão tới khi nào?', options: ['Ngày kia', 'Tối mai', 'Chiều nay', 'Tuần sau'], correct: 0, why: 'あさってはたいふうが{来|く}るでしょう.' },
      ],
    },
    {
      t: 'listen',
      id: 'b21-nghe-4',
      title: 'Bài nghe 4 — Nói gì trong tình huống này? (発話表現)',
      note: 'Dạng 発話表現. Nghe tình huống và câu mẫu.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'これは{日本語|にほんご}で{何|なん}と{言|い}いますか。', ro: 'Kore wa Nihongo de nan to iimasu ka.', vi: '(Không biết tên món đồ) Cái này tiếng Nhật gọi là gì?' },
        { who: 'ラン', voice: 'ja-nu', text: 'この{店|みせ}についてどうおもいますか。', ro: 'Kono mise ni tsuite dō omoimasu ka.', vi: '(Muốn hỏi ý kiến) Bạn thấy quán này thế nào?' },
        { who: 'キム', voice: 'ja-nu', text: 'たなかさんに、ありがとうとつたえてください。', ro: 'Tanaka-san ni, arigatō to tsutaete kudasai.', vi: '(Nhờ nhắn lời cảm ơn) Nhắn Tanaka là cảm ơn giúp mình nhé.' },
        { who: 'たなか', voice: 'ja-nam', text: 'わたしもそうおもいます。', ro: 'Watashi mo sō omoimasu.', vi: '(Đồng ý với bạn) Mình cũng nghĩ thế.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Bạn không biết cái này tiếng Nhật gọi là gì:', options: ['これは{日本語|にほんご}でどうおもいますか。', 'これは{日本語|にほんご}で{何|なん}と{言|い}いますか。', 'これは{何|なん}と{言|い}っていましたか。'], correct: 1, why: '～で{何|なん}と{言|い}いますか.' },
        { q: 'Bạn đồng ý với ý kiến vừa nghe:', options: ['わたしもどうおもいますか。', 'わたしも{言|い}いました。', 'わたしもそうおもいます。'], correct: 2, why: 'そうおもいます.' },
      ],
    },
    {
      t: 'listen',
      id: 'b21-nghe-5',
      title: 'Bài nghe 5 — Đáp nhanh (即時応答)',
      note: 'Dạng 即時応答. Mỗi lượt gồm một câu hỏi và câu đáp đúng.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'あした{雨|あめ}がふるとおもいますか。', ro: 'Ashita ame ga furu to omoimasu ka.', vi: 'Bạn nghĩ mai có mưa không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'たぶんふらないとおもいます。', ro: 'Tabun furanai to omoimasu.', vi: 'Mình nghĩ chắc không mưa.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'たなかさんは{何|なん}と{言|い}っていましたか。', ro: 'Tanaka-san wa nan to itte imashita ka.', vi: 'Tanaka nói gì vậy?' },
        { who: 'キム', voice: 'ja-nu', text: '{少|すこ}しおくれると{言|い}っていました。', ro: 'Sukoshi okureru to itte imashita.', vi: 'Bạn ấy nói sẽ trễ một chút ạ.' },
        { who: 'すずき', voice: 'ja-nam', text: 'このりょうり、どうおもいますか。', ro: 'Kono ryōri, dō omoimasu ka.', vi: 'Bạn thấy món này thế nào?' },
        { who: 'ラン', voice: 'ja-nu', text: 'とてもおいしいとおもいます。', ro: 'Totemo oishii to omoimasu.', vi: 'Cháu thấy ngon lắm ạ.' },
        { who: 'たなか', voice: 'ja-nam', text: '{今日|きょう}はあついでしょう？', ro: 'Kyō wa atsui deshō?', vi: 'Hôm nay nóng đúng không?' },
        { who: 'キム', voice: 'ja-nu', text: 'ええ、ほんとうにあついですね。', ro: 'Ē, hontō ni atsui desu ne.', vi: 'Ừ, nóng thật đấy.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-nghe-5-cau',
      title: 'Chọn câu đáp hợp lý nhất',
      items: [
        { q: '「このまちについてどうおもいますか。」', options: ['はい、そうです。', 'しずかでいいとおもいます。', 'このまちはどこですか。'], correct: 1, why: 'Hỏi どう → đáp ý kiến.' },
        { q: '「ランさんは{何|なん}と{言|い}っていましたか。」', options: ['あした{来|く}ると{言|い}っていました。', 'あした{来|き}てくださいとおもいます。', 'わたしもそう{言|い}いましたよ。'], correct: 0, why: 'Chuyển lời → と{言|い}っていました.' },
        { q: '「かれはかつとおもいますか。」', options: ['はい、かならずかってください。', 'はい、かったことがあります。', 'はい、きっとかつとおもいます。'], correct: 2, why: 'Đáp lại cùng khung とおもいます.' },
        { q: '「このもんだい、かんたんでしょう？」', options: ['いいえ、かんたんですよ。', 'はい、むずかしいです。', 'いいえ、むずかしいとおもいます。'], correct: 2, why: 'Không đồng ý → いいえ + ý ngược.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b21-noi',
  kind: 'speaking',
  title: 'Nói: nêu ý kiến, chuyển lời, đoán thời tiết',
  goal: 'Đọc trôi 12 câu có と, rồi tự nói ý kiến kèm lý do về ba chủ đề quen thuộc và chuyển lại lời của một người.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: **と** dính vào nội dung phía trước, nghỉ hơi **sau** と chứ không nghỉ trước.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": ý kiến và lý do.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b21-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 21',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đọc chậm từng khối, rồi mới ghép cả câu.',
      items: [
        { text: 'そうおもいます。', ipa: 'sō omoimasu', vi: 'Tôi nghĩ vậy.' },
        { text: 'いいとおもいます。', ipa: 'ii to omoimasu', vi: 'Tôi nghĩ là tốt.' },
        { text: 'どうおもいますか。', ipa: 'dō omoimasu ka', vi: 'Bạn nghĩ sao?' },
        { text: 'べんりだとおもいます。', ipa: 'benri da to omoimasu', vi: 'Tôi nghĩ là tiện.' },
        { text: '{高|たか}くないとおもいます。', ipa: 'takakunai to omoimasu', vi: 'Tôi không nghĩ là đắt.' },
        { text: 'きっとだいじょうぶですよ。', ipa: 'kitto daijōbu desu yo', vi: 'Chắc chắn ổn mà.' },
        { text: 'あしたははれでしょう。', ipa: 'ashita wa hare deshō', vi: 'Mai trời sẽ nắng.' },
        { text: 'たぶん{雨|あめ}がふるとおもいます。', ipa: 'tabun ame ga furu to omoimasu', vi: 'Tôi nghĩ chắc sẽ mưa.' },
        { text: '{何|なん}と{言|い}いましたか。', ipa: 'nan to iimashita ka', vi: 'Bạn đã nói gì?' },
        { text: 'これは{日本語|にほんご}で{何|なん}と{言|い}いますか。', ipa: 'kore wa Nihongo de nan to iimasu ka', vi: 'Cái này tiếng Nhật gọi là gì?' },
        { text: 'あしたは{来|こ}ないと{言|い}っていました。', ipa: 'ashita wa konai to itte imashita', vi: 'Người ấy nói mai không tới.' },
        { text: '{日本|にほん}のせいかつについてどうおもいますか。', ipa: 'nihon no seikatsu ni tsuite dō omoimasu ka', vi: 'Bạn nghĩ sao về cuộc sống ở Nhật?' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**いいと / おもいます**: ngắt sau と. Ngắt trước と thì nghe như "tốt... và nghĩ".',
        '**おもいます**: o-mo-i-mas, đủ i. Đừng đọc thành "ô-moi".',
        '**{言|い}って** (it-te) có っ. いて nghe thành "có, ở".',
        '**でしょう**: shō dài. Lên giọng là hỏi, xuống giọng là đoán.',
        '**きっと** có っ, khác **きと**.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi ý kiến',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{日本語|にほんご}のべんきょうについてどうおもいますか。', ro: 'Nihongo no benkyō ni tsuite dō omoimasu ka.', vi: 'Bạn nghĩ sao về việc học tiếng Nhật?' },
        { who: 'Thí sinh', role: 'candidate', text: 'むずかしいですが、とてもおもしろいとおもいます。', ro: 'Muzukashii desu ga, totemo omoshiroi to omoimasu.', vi: 'Em thấy khó nhưng rất thú vị ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{何|なに}がいちばんむずかしいとおもいますか。', ro: 'Nani ga ichiban muzukashii to omoimasu ka.', vi: 'Bạn nghĩ cái gì khó nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: 'かんじだとおもいます。おぼえることが{多|おお}いですから。', ro: 'Kanji da to omoimasu. Oboeru koto ga ōi desu kara.', vi: 'Em nghĩ là chữ Hán ạ. Vì phải nhớ nhiều.' },
        { who: 'Giám khảo', role: 'examiner', text: '{友|とも}だちは{何|なん}と{言|い}っていますか。', ro: 'Tomodachi wa nan to itte imasu ka.', vi: 'Bạn bè bạn nói gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'みんな、{日本語|にほんご}は{話|はな}すことがいちばんたいせつだと{言|い}っています。', ro: 'Minna, Nihongo wa hanasu koto ga ichiban taisetsu da to itte imasu.', vi: 'Mọi người bảo tiếng Nhật thì nói là quan trọng nhất ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'わたしもそうおもいます。', ro: 'Watashi mo sō omoimasu.', vi: 'Tôi cũng nghĩ thế.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Nêu ý kiến theo ba bước: **～とおもいます** → **～からです** (lý do) → ví dụ ngắn.',
        'Chưa nghĩ ra thì mua giờ: **そうですね……** rồi mới nói. Im lặng lâu nghe ngượng hơn.',
        'Không đồng ý: **そうですか。でも、わたしは～とおもいます**.',
        'Câu nào cũng thêm とおもいます thì nhạt. Dùng cho ý kiến, không dùng cho sự thật.',
      ],
    },
    {
      t: 'speak',
      id: 'b21-noi-ghi-am',
      part: '1',
      questions: [
        'にほんの たべものに ついて どう おもいますか。',
        'にほんごは むずかしいと おもいますか。',
        'あしたの てんきは どう でしょうか。',
        'せんせいは きのう なんと いいましたか。',
        '「さようなら」は ベトナムごで なんと いいますか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b21-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 21 — dịch, chuyển lời, ghép câu, đọc hiểu',
  goal: 'Tự viết câu nêu ý kiến, câu chuyển lời và câu đoán; đọc hiểu một bài khảo sát ý kiến ngắn.',
  minutes: 45,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được).',
        '**Trắc nghiệm** 12 câu: だと hay と, đổi lời nói sang thể thường, でしょう.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài báo tường về điện thoại trong lớp.',
      ],
    },
    {
      t: 'quiz',
      id: 'b21-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: '[thể thường] と おもいます · ～と 言いました · ～と 言って いました · ～でしょう',
      items: [
        { q: 'Tôi nghĩ phim này hay.', answers: ans('このえいがはおもしろいとおもいます。', 'わたしはこのえいがはおもしろいとおもいます。'), hint: 'えいが, おもしろい', why: 'Tính từ い + と, không だ.' },
        { q: 'Tôi nghĩ ở đây yên tĩnh.', answers: ans('ここはしずかだとおもいます。', 'わたしはここはしずかだとおもいます。'), hint: 'しずか', why: 'Tính từ な + だと.' },
        { q: 'Tôi không nghĩ là đắt.', answers: ans('{高|たか}くないとおもいます。', 'わたしは{高|たか}くないとおもいます。'), hint: '高い', why: 'Phủ định đặt trước と.' },
        { q: 'Tôi cũng nghĩ vậy.', answers: ans('わたしもそうおもいます。'), hint: 'そう', why: 'そう không có と.' },
        { q: 'Bạn nghĩ sao về đồ ăn Nhật?', answers: ans('{日本|にほん}の{食|た}べものについてどうおもいますか。', '{日本|にほん}のりょうりについてどうおもいますか。', '{日本|にほん}りょうりについてどうおもいますか。'), hint: '食べもの, ～について' },
        { q: 'Chắc ngày mai trời mưa. (dùng おもいます)', answers: ans('たぶんあしたは{雨|あめ}がふるとおもいます。', 'あしたはたぶん{雨|あめ}がふるとおもいます。', 'たぶんあした{雨|あめ}がふるとおもいます。', 'あしたたぶん{雨|あめ}がふるとおもいます。', 'たぶんあしたは{雨|あめ}だとおもいます。', 'あしたはたぶん{雨|あめ}だとおもいます。'), hint: 'たぶん, 雨, ふります', why: 'ふります → ふる.' },
        { q: 'Kim nói là mệt. (chuyển lời)', answers: ans('キムさんはつかれたと{言|い}っていました。', 'キムさんはつかれていると{言|い}っていました。'), hint: 'つかれます', why: 'Kể lại → thể thường.' },
        { q: 'Tanaka nói 5 giờ sẽ tới. (chuyển lời)', answers: ans('たなかさんは{5時|ごじ}に{来|く}ると{言|い}っていました。'), hint: '5時, 来ます', why: '{来|き}ます → {来|く}る.' },
        { q: 'Cái này tiếng Nhật gọi là gì?', answers: ans('これは{日本語|にほんご}で{何|なん}と{言|い}いますか。'), hint: '日本語, 言います' },
        { q: 'Trước khi ăn người ta nói "itadakimasu".', answers: ans('{食|た}べるまえに「いただきます」と{言|い}います。', 'ごはんを{食|た}べるまえに「いただきます」と{言|い}います。', '{食|た}べるまえに、「いただきます」と{言|い}います。'), hint: '食べます, まえに', why: 'Trích lời trong 「　」 + と.' },
        { q: 'Ngày mai trời sẽ nắng. (dự báo)', answers: ans('あしたははれでしょう。', 'あしたははれるでしょう。'), hint: 'はれ', why: 'Danh từ + でしょう.' },
        { q: 'Tôi muốn sang năm đi Nhật. (dùng おもいます)', answers: ans('{来年|らいねん}{日本|にほん}へ{行|い}きたいとおもいます。', 'わたしは{来年|らいねん}{日本|にほん}へ{行|い}きたいとおもいます。', '{来年|らいねん}、{日本|にほん}へ{行|い}きたいとおもいます。'), hint: '来年, 日本, 行きます', why: 'たい + とおもいます.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b21-bt-chon',
      title: 'Chọn từ hoặc dạng đúng',
      items: [
        { q: 'このアプリはべんり ___ おもいます。', options: ['と', 'ですと', 'なと', 'だと'], correct: 3, why: 'Tính từ な + だと.' },
        { q: 'ランさんはもう ___ とおもいます。', options: ['かえった', 'かえりました', 'かえって', 'かえり'], correct: 0, why: 'Trước と: thể thường.' },
        { q: 'あしたはさむい ___。', options: ['だでしょう', 'ですでしょう', 'でしょう', 'とでしょう'], correct: 2, why: 'い + でしょう.' },
        { q: '「{何|なん} ___ {言|い}いましたか。」', options: ['をと', 'と', 'が', 'で'], correct: 1, why: 'Hỏi nguyên lời → {何|なん}と.' },
        { q: 'わたしはそのいけん ___ はんたいします。', options: ['を', 'と', 'で', 'に'], correct: 3, why: 'はんたいします đi với に.' },
        { q: '「すきです」 → かれはわたしが ___ と{言|い}いました。', options: ['すきですだ', 'すき', 'すきだ', 'すきな'], correct: 2, why: 'Kể lại: tính từ な + だ.' },
        { q: '{先生|せんせい}は「しゅくだいを{出|だ}してください」___ {言|い}いました。', options: ['を', 'に', 'が', 'と'], correct: 3, why: 'Trích lời + と.' },
        { q: '___ このチームがかつとおもいます。', options: ['きっと', 'ぜんぜん', 'あまり', 'いちども'], correct: 0, why: 'Tin chắc → きっと.' },
        { q: '「{今日|きょう}は{来|こ}ない」と{言|い}っていました。 Ai không tới?', options: ['người đang nói câu này', 'người đang nghe', 'người được nhắc tới', 'cô giáo'], correct: 2, why: 'Đây là lời kể lại chuyện của người khác.' },
        { q: 'しゅうまつのりょこうに ___ {話|はな}しましょう。', options: ['つたえて', 'ついて', 'とって', 'より'], correct: 1, why: 'Về chủ đề → について.' },
        { q: '{雨|あめ}が ___ から、でかけましょう。', options: ['やめた', 'やんだ', 'くもった', 'はずれた'], correct: 1, why: 'Mưa tạnh → やむ → やんだ.' },
        { q: 'かれは{学生|がくせい} ___ とおもいます。{会社員|かいしゃいん}です。', options: ['じゃない', 'くない', 'ない', 'だない'], correct: 0, why: 'Danh từ → じゃない.' },
      ],
    },
    {
      t: 'build',
      id: 'b21-bt-ghep',
      title: 'Ghép câu — nghĩ, nói, đoán',
      items: [
        { vi: 'Tôi nghĩ vật giá ở Tokyo cao.', chips: ['{東京|とうきょう}は', 'ぶっかが', '{高|たか}いと', 'おもいます。', '{高|たか}いだと'], answer: ['{東京|とうきょう}は', 'ぶっかが', '{高|たか}いと', 'おもいます。'], ro: 'Tōkyō wa bukka ga takai to omoimasu.' },
        { vi: 'Mike nói chưa viết báo cáo.', chips: ['マイクさんは', 'レポートを', 'まだ', '{書|か}いていないと', '{言|い}っていました。', '{書|か}きませんを'], answer: ['マイクさんは', 'レポートを', 'まだ', '{書|か}いていないと', '{言|い}っていました。'], alt: [['マイクさんは', 'まだ', 'レポートを', '{書|か}いていないと', '{言|い}っていました。']], ro: 'Maiku-san wa repōto o mada kaite inai to itte imashita.' },
        { vi: 'Tôi đã nói "cảm ơn" với mẹ.', chips: ['{母|はは}', 'に', '「ありがとう」', 'と', '{言|い}いました。', 'を'], answer: ['{母|はは}', 'に', '「ありがとう」', 'と', '{言|い}いました。'], ro: 'Haha ni "arigatō" to iimashita.' },
        { vi: 'Tôi nghĩ nên mang ô đi.', chips: ['かさを', 'もって{行|い}った', 'ほうが', 'いいと', 'おもいます。', 'もって{行|い}く'], answer: ['かさを', 'もって{行|い}った', 'ほうが', 'いいと', 'おもいます。'], ro: 'Kasa o motte itta hō ga ii to omoimasu.' },
        { vi: 'Có lẽ từ chiều trời mưa.', chips: ['ごごから', '{雨|あめ}が', 'ふる', 'でしょう。', 'だ'], answer: ['ごごから', '{雨|あめ}が', 'ふる', 'でしょう。'], ro: 'Gogo kara ame ga furu deshō.' },
        { vi: 'Bạn có nghĩ phim này hay không?', chips: ['このえいがは', 'おもしろい', 'と', 'おもいますか。', 'おもしろいです'], answer: ['このえいがは', 'おもしろい', 'と', 'おもいますか。'], ro: 'Kono eiga wa omoshiroi to omoimasu ka.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — じゅぎょうとスマホ (Giờ học và điện thoại)',
      intro: 'Bài báo tường của lớp Lan. Lan hỏi ý kiến ba người. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: '「じゅぎょうでスマホをつかってもいいとおもいますか。」クラスの{友|とも}だちと{先生|せんせい}に{聞|き}きました。' },
        { label: '2', text: 'マイクさんは「いいとおもいます。{分|わ}からないことばをすぐしらべることができますから」と{言|い}いました。キムさんはよくないと{言|い}っていました。じゅぎょうでゲームをする{人|ひと}がいるからです。' },
        { label: '3', text: 'やまだ{先生|せんせい}は「つかうまえに、よくかんがえてください。しらべるときはいいです。でも、{先生|せんせい}の{話|はなし}を{聞|き}くことがいちばんたいせつだとおもいます」と{言|い}いました。' },
        { label: '4', text: 'わたしも{先生|せんせい}とおなじいけんです。スマホはとてもやくにたちますが、いつもひつようじゃないとおもいます。みなさんはどうおもいますか。ラン' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: "Bạn có nghĩ là được dùng điện thoại trong giờ học không?" Mình đã hỏi bạn cùng lớp và cô giáo.',
        '**2**: Mike nói: "Mình nghĩ là được. Vì có thể tra ngay từ không hiểu." Kim nói là không hay. Vì có người chơi điện tử trong giờ.',
        '**3**: Cô Yamada nói: "Trước khi dùng, các em hãy nghĩ kỹ. Lúc tra từ thì được. Nhưng cô nghĩ nghe cô giảng là quan trọng nhất."',
        '**4**: Mình cũng cùng ý kiến với cô. Điện thoại rất có ích nhưng mình nghĩ không phải lúc nào cũng cần. Các bạn nghĩ sao? Lan.',
        'Từ mới: **{分|わ}からないことば** = từ không hiểu · **しらべるとき** = khi tra (Bài 22, 23 học kỹ).',
      ],
    },
    {
      t: 'mcq',
      id: 'b21-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Mike nghĩ gì về việc dùng điện thoại trong giờ?', options: ['Được, vì chơi điện tử được', 'Được, vì tra từ được ngay', 'Không được, vì ồn', 'Không được, vì cô cấm'], correct: 1, why: 'いいとおもいます。…すぐしらべることができますから.' },
        { q: 'Vì sao Kim thấy không hay?', options: ['Điện thoại đắt quá', 'Vì cô giáo sẽ giận', 'Có người chơi điện tử', 'Khó tra từ mới'], correct: 2, why: 'ゲームをする{人|ひと}がいるからです.' },
        { q: 'Cô Yamada cho rằng việc gì quan trọng nhất?', options: ['Tra từ thật nhanh', 'Nghe cô giảng', 'Mua điện thoại tốt', 'Làm bài tập'], correct: 1, why: '{先生|せんせい}の{話|はなし}を{聞|き}くことがいちばんたいせつ.' },
        { q: 'Lan cùng ý kiến với ai?', options: ['Mike', 'Kim', 'Không ai cả', 'Cô Yamada'], correct: 3, why: 'わたしも{先生|せんせい}とおなじいけんです.' },
        { q: 'Lan nghĩ thế nào về điện thoại?', options: ['Có ích nhưng không phải lúc nào cũng cần', 'Lúc nào cũng cần trong giờ học ở lớp', 'Hoàn toàn không có ích cho việc học', 'Chỉ cần khi đi du lịch hoặc đi làm'], correct: 0, why: 'やくにたちますが、いつもひつようじゃない.' },
      ],
    },
  ],
};

export const BAI_21: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
