/**
 * KHOÁ JP · Bài 8 — Tính từ い・な: khẳng định, phủ định, đứng trước danh từ, とても／あまり,
 * どうですか・どんな, そして・～が (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Chỉ thì HIỆN TẠI; quá khứ của tính từ (～かったです) để Bài 12. すき・きらい・じょうず
 * đi với が để Bài 9. Bài này chỉ nhắc tên chúng khi nói về nhóm な.
 *
 * Chữ viết: chữ Hán N5 có furigana ({大|おお}きい, {高|たか}い, {新|あたら}しい);
 * từ có chữ ngoài N5 viết kana (しずか, きれい, いそがしい).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * てんいん (nhân viên cửa hàng, nam, vai b).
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
  id: 'b8-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 日本の せいかつは どうですか・どんな まちですか',
  goal: 'Nói cảm nhận về cuộc sống ở Nhật; tả quê mình; so món này với món kia khi mua đồ, chê khéo và khen tự nhiên.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 8 — hôm nay học gì',
      items: [
        '**Tính từ い**: {大|おお}き**い**, 高**い**, おいし**い**. Phủ định: bỏ い, thêm **くないです**: 高**くないです**.',
        '**Tính từ な**: しずか, きれい, べんり. Phủ định giống danh từ: しずか**じゃありません**.',
        '**Đứng trước danh từ**: tính từ い giữ nguyên ({大|おお}き**い**まち), tính từ な thêm **な** (きれい**な**まち).',
        '**とても** + khẳng định = rất · **あまり** + **phủ định** = không … lắm.',
        '**どうですか** = thế nào? · **どんな N** = N như thế nào?',
      ],
    },
    { t: 'h', text: 'Học xong Bài 8 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Cô giáo hỏi thăm', 'Nói cuộc sống và việc học thế nào, có khen có chê.', '～はどうですか, ～ですが、～です, あまり～くないです'],
        ['2. Mike hỏi về quê Lan', 'Tả thành phố, thời tiết, món ăn.', 'どんなまちですか, ～なまちです, とても, そして'],
        ['3. Mua cặp', 'Chỉ đúng món theo màu, chê khéo giá và kích cỡ, chọn món vừa ý.', 'そのくろいかばん, ちょっと{高|たか}いですね, ～をください'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: mỗi khi gặp một tính từ mới, hãy hỏi ngay "**nhóm い hay nhóm な?**". Biết nhóm là biết cách phủ định và cách ghép với danh từ. Tính từ tiếng Việt đứng **sau** danh từ (phố **đẹp**), tính từ tiếng Nhật đứng **trước** (**きれいな**まち).',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Cô giáo hỏi thăm: {日本|にほん}のせいかつはどうですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sau giờ học, cô Yamada hỏi Lan sống ở Nhật có quen không. Lan nói cả mặt tốt lẫn mặt chưa tốt, nối hai ý bằng **でも** và **が**.',
    },
    {
      t: 'dialogue',
      title: 'Sau giờ học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ランさん、{日本|にほん}のせいかつはどうですか。', ro: 'Ran-san, Nihon no seikatsu wa dō desu ka.', vi: 'Lan, cuộc sống ở Nhật thế nào?' },
        { who: 'ラン', role: 'a', text: 'たのしいです。でも、すこしいそがしいです。', ro: 'Tanoshii desu. Demo, sukoshi isogashii desu.', vi: 'Vui ạ. Nhưng hơi bận ạ.' },
        { who: 'やまだ先生', role: 'c', text: '{日本語|にほんご}のべんきょうはどうですか。', ro: 'Nihongo no benkyō wa dō desu ka.', vi: 'Việc học tiếng Nhật thì sao?' },
        { who: 'ラン', role: 'a', text: 'むずかしいですが、おもしろいです。', ro: 'Muzukashii desu ga, omoshiroi desu.', vi: 'Khó nhưng thú vị ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'りょうのへやは{大|おお}きいですか。', ro: 'Ryō no heya wa ōkii desu ka.', vi: 'Phòng ký túc xá có rộng không?' },
        { who: 'ラン', role: 'a', text: 'いいえ、あまり{大|おお}きくないです。でも、{新|あたら}しいです。そして、とてもきれいです。', ro: 'Iie, amari ōkikunai desu. Demo, atarashii desu. Soshite, totemo kirei desu.', vi: 'Dạ không rộng lắm ạ. Nhưng mới. Và rất sạch đẹp ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。{日本|にほん}の{食|た}べものは？', ro: 'Ii desu ne. Nihon no tabemono wa?', vi: 'Tốt quá. Còn đồ ăn Nhật?' },
        { who: 'ラン', role: 'a', text: 'おいしいです。でも、すこし{高|たか}いです。', ro: 'Oishii desu. Demo, sukoshi takai desu.', vi: 'Ngon ạ. Nhưng hơi đắt ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**～はどうですか** ở Bài 6 là lời đề nghị ("thứ Bảy thì sao?"). Ở đây là hỏi **cảm nhận**: "… thế nào?".',
        '**むずかしいですが、おもしろいです**: **が** ở cuối vế đầu nghĩa là "**nhưng**". Đây không phải が chủ ngữ của だれが.',
        '**あまり{大|おお}きくないです** = không lớn lắm. あまり luôn kéo theo **phủ định** ở cuối câu.',
        '**そして** = và, hơn nữa. Nối thêm một ý **cùng chiều**: mới, **và** sạch.',
        '**きれい** vừa là "đẹp" vừa là "sạch". Với phòng ốc thường hiểu là sạch sẽ.',
        'Nói cả cái hay lẫn cái chưa hay bằng でも, が nghe chân thật hơn là chỉ khen.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{日本|にほん}のせいかつはどうですか。', ro: 'Nihon no seikatsu wa dō desu ka.', vi: 'Cuộc sống ở Nhật thế nào?' },
        { en: 'たのしいです。でも、すこしいそがしいです。', ro: 'Tanoshii desu. Demo, sukoshi isogashii desu.', vi: 'Vui. Nhưng hơi bận.' },
        { en: 'むずかしいですが、おもしろいです。', ro: 'Muzukashii desu ga, omoshiroi desu.', vi: 'Khó nhưng thú vị.' },
        { en: 'へやはあまり{大|おお}きくないです。', ro: 'Heya wa amari ōkikunai desu.', vi: 'Phòng không rộng lắm.' },
        { en: 'とてもきれいです。', ro: 'Totemo kirei desu.', vi: 'Rất sạch đẹp.' },
        { en: '{食|た}べものはおいしいです。', ro: 'Tabemono wa oishii desu.', vi: 'Đồ ăn ngon.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Quê của Lan: ダナンはどんなまちですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike xem ảnh trên điện thoại của Lan và hỏi về Đà Nẵng. Lan tả biển, núi, thời tiết và đồ ăn. Nghe tới đồ ăn thì Mike quyết định luôn.',
    },
    {
      t: 'dialogue',
      title: 'Giờ nghỉ',
      lines: [
        { who: 'マイク', role: 'b', text: 'ランさんのまちはどこですか。', ro: 'Ran-san no machi wa doko desu ka.', vi: 'Quê Lan ở đâu?' },
        { who: 'ラン', role: 'a', text: 'ダナンです。', ro: 'Danan desu.', vi: 'Đà Nẵng.' },
        { who: 'マイク', role: 'b', text: 'ダナンはどんなまちですか。', ro: 'Danan wa donna machi desu ka.', vi: 'Đà Nẵng là thành phố như thế nào?' },
        { who: 'ラン', role: 'a', text: 'とてもきれいなまちです。うみも{山|やま}もちかいです。', ro: 'Totemo kirei na machi desu. Umi mo yama mo chikai desu.', vi: 'Là thành phố rất đẹp. Biển cũng gần, núi cũng gần.' },
        { who: 'マイク', role: 'b', text: '{天気|てんき}はどうですか。', ro: 'Tenki wa dō desu ka.', vi: 'Thời tiết thế nào?' },
        { who: 'ラン', role: 'a', text: '{7月|しちがつ}はとてもあついです。でも、{2月|にがつ}はあまりあつくないです。', ro: 'Shichigatsu wa totemo atsui desu. Demo, nigatsu wa amari atsukunai desu.', vi: 'Tháng 7 rất nóng. Nhưng tháng 2 không nóng lắm.' },
        { who: 'マイク', role: 'b', text: '{食|た}べものはどうですか。', ro: 'Tabemono wa dō desu ka.', vi: 'Đồ ăn thì sao?' },
        { who: 'ラン', role: 'a', text: '{安|やす}いです。そして、とてもおいしいですよ。', ro: 'Yasui desu. Soshite, totemo oishii desu yo.', vi: 'Rẻ. Và rất ngon đấy.' },
        { who: 'マイク', role: 'b', text: 'いいですね。{来年|らいねん}{行|い}きます！', ro: 'Ii desu ne. Rainen ikimasu!', vi: 'Thích quá. Sang năm mình đi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どんなまちですか** hỏi **loại nào, như thế nào**, nên câu trả lời hay có dạng **[tính từ] + まちです**.',
        '**きれいなまち**: きれい kết thúc bằng い nhưng là **tính từ な**, nên phải có **な**.',
        '**うみも{山|やま}もちかいです** = biển cũng gần, núi cũng gần. **～も～も** = cả … lẫn ….',
        '**あつくないです**: あつい → bỏ い → あつ + くないです.',
        '**とてもおいしいですよ**: よ báo cho Mike một điều anh chưa biết.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ダナンはどんなまちですか。', ro: 'Danan wa donna machi desu ka.', vi: 'Đà Nẵng là thành phố như thế nào?' },
        { en: 'とてもきれいなまちです。', ro: 'Totemo kirei na machi desu.', vi: 'Là thành phố rất đẹp.' },
        { en: 'うみも{山|やま}もちかいです。', ro: 'Umi mo yama mo chikai desu.', vi: 'Biển cũng gần, núi cũng gần.' },
        { en: '{天気|てんき}はどうですか。', ro: 'Tenki wa dō desu ka.', vi: 'Thời tiết thế nào?' },
        { en: '{2月|にがつ}はあまりあつくないです。', ro: 'Nigatsu wa amari atsukunai desu.', vi: 'Tháng 2 không nóng lắm.' },
        { en: '{安|やす}いです。そして、おいしいです。', ro: 'Yasui desu. Soshite, oishii desu.', vi: 'Rẻ. Và ngon.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Mua cặp: ちょっと{高|たか}いですね' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan vào cửa hàng tìm cặp đi học. Cái đầu tiên đắt, cái thứ hai nhỏ. Lan không nói thẳng "đắt quá" mà nói **ちょっと{高|たか}いですね**.',
    },
    {
      t: 'dialogue',
      title: 'Ở cửa hàng túi xách',
      lines: [
        { who: 'てんいん', role: 'b', text: 'いらっしゃいませ。', ro: 'Irasshaimase.', vi: 'Xin mời quý khách.' },
        { who: 'ラン', role: 'a', text: 'すみません、そのくろいかばんはいくらですか。', ro: 'Sumimasen, sono kuroi kaban wa ikura desu ka.', vi: 'Cho hỏi, cái cặp đen đó bao nhiêu tiền ạ?' },
        { who: 'てんいん', role: 'b', text: '{9,000円|きゅうせんえん}です。', ro: 'Kyūsen\'en desu.', vi: '9.000 yên ạ.' },
        { who: 'ラン', role: 'a', text: 'ちょっと{高|たか}いですね。そのあおいかばんは？', ro: 'Chotto takai desu ne. Sono aoi kaban wa?', vi: 'Hơi đắt nhỉ. Còn cái cặp xanh đó?' },
        { who: 'てんいん', role: 'b', text: 'これは{4,000円|よんせんえん}です。{小|ちい}さいですが、べんりですよ。', ro: 'Kore wa yonsen\'en desu. Chiisai desu ga, benri desu yo.', vi: 'Cái này 4.000 yên. Nhỏ nhưng tiện lắm ạ.' },
        { who: 'ラン', role: 'a', text: 'すこし{小|ちい}さいですね。あのしろいかばんはどうですか。', ro: 'Sukoshi chiisai desu ne. Ano shiroi kaban wa dō desu ka.', vi: 'Hơi nhỏ nhỉ. Cái cặp trắng kia thì sao ạ?' },
        { who: 'てんいん', role: 'b', text: 'あれは{5,000円|ごせんえん}です。{大|おお}きいです。そして、とてもいいかばんです。', ro: 'Are wa gosen\'en desu. Ōkii desu. Soshite, totemo ii kaban desu.', vi: 'Cái kia 5.000 yên. Lớn. Và là cặp rất tốt ạ.' },
        { who: 'ラン', role: 'a', text: 'いいですね。じゃ、あのしろいかばんをください。', ro: 'Ii desu ne. Ja, ano shiroi kaban o kudasai.', vi: 'Hay quá. Vậy cho tôi cái cặp trắng kia.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**そのくろいかばん**: thứ tự là その + màu + đồ vật. Tiếng Việt ngược hẳn: "cái **cặp đen đó**".',
        '**ちょっと{高|たか}いですね**: chê khéo. Ở cửa hàng Nhật nói vậy là người bán hiểu, không ai mặc cả ở quầy.',
        '**{小|ちい}さいですが、べんりですよ**: ý sau mới là điều người bán muốn nhấn. Đổi thứ tự (べんりですが、{小|ちい}さいです) thì thành chê.',
        '**あおい** gồm cả xanh dương và một số thứ xanh lá (đèn giao thông xanh cũng gọi là あお).',
        '**いいかばん** = cặp tốt. いい đứng trước danh từ không đổi.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'そのくろいかばんはいくらですか。', ro: 'Sono kuroi kaban wa ikura desu ka.', vi: 'Cái cặp đen đó bao nhiêu tiền?' },
        { en: 'ちょっと{高|たか}いですね。', ro: 'Chotto takai desu ne.', vi: 'Hơi đắt nhỉ.' },
        { en: '{小|ちい}さいですが、べんりです。', ro: 'Chiisai desu ga, benri desu.', vi: 'Nhỏ nhưng tiện.' },
        { en: 'あのしろいかばんはどうですか。', ro: 'Ano shiroi kaban wa dō desu ka.', vi: 'Cái cặp trắng kia thì sao?' },
        { en: 'とてもいいかばんです。', ro: 'Totemo ii kaban desu.', vi: 'Là cái cặp rất tốt.' },
        { en: 'あのしろいかばんをください。', ro: 'Ano shiroi kaban o kudasai.', vi: 'Cho tôi cái cặp trắng kia.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Đặt tính từ sau danh từ như tiếng Việt: ~~まちきれい~~ → **きれいなまち**.',
        'Quên な: ~~きれいまち~~, hoặc thêm の: ~~きれいのまち~~ → **きれいなまち**.',
        'Thêm な cho tính từ い: ~~{高|たか}いなかばん~~ → **{高|たか}いかばん**.',
        'Phủ định tính từ い bằng じゃありません: ~~{高|たか}いじゃありません~~ → **{高|たか}くないです**.',
        'Nói ~~とても{大|おお}きくないです~~ khi muốn nói "không lớn lắm" → **あまり{大|おお}きくないです**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b8-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: tính từ い, tính từ な, cảnh vật và mức độ',
  goal: 'Nhớ 55 từ: 27 tính từ い học theo cặp trái nghĩa, 10 tính từ な, từ tả nơi chốn và các từ とても・あまり・どんな・そして.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '6 nhóm: **tính từ い về kích cỡ, giá, tuổi**, **tính từ い về cảm giác, tính chất**, **màu sắc**, **tính từ な**, **cảnh vật – đời sống**, **mức độ – câu hỏi – từ nối**.',
        'Học tính từ theo **cặp trái nghĩa**: {大|おお}きい ↔ {小|ちい}さい, {新|あたら}しい ↔ {古|ふる}い, {高|たか}い ↔ {安|やす}い.',
        'Trong từ điển, tính từ な không viết chữ な. Bài này ghi rõ nhóm ở cột loại từ. Hãy học thuộc theo cụm: **きれいな{花|はな}**, **しずかなへや**.',
        '**い hay な?** Tận cùng không phải âm い thì chắc là nhóm な. Tận cùng là い thì phần lớn là nhóm い, trừ vài từ phải nhớ riêng: **きれい**, **ゆうめい**.',
      ],
    },
    { t: 'h', text: '1. Tính từ い — kích cỡ, tuổi, giá, tốt xấu' },
    {
      t: 'vocab',
      items: [
        { w: '{大|おお}きい', pos: 'tính từ い', ipa: 'ōkii', vi: 'to, lớn, rộng', ex: '{大|おお}きいへやです。', exRo: 'Ōkii heya desu.', exVi: 'Phòng rộng.', more: '大 Hán Việt **ĐẠI** (như "đại học"). Âm đầu kéo dài: **o-o-ki-i**.' },
        { w: '{小|ちい}さい', pos: 'tính từ い', ipa: 'chiisai', vi: 'nhỏ, bé', ex: 'このくつは{小|ちい}さいです。', exRo: 'Kono kutsu wa chiisai desu.', exVi: 'Đôi giày này nhỏ.', more: '小 Hán Việt **TIỂU** (như "tiểu học"). Trái nghĩa {大|おお}きい.' },
        { w: '{新|あたら}しい', pos: 'tính từ い', ipa: 'atarashii', vi: 'mới', ex: '{新|あたら}しいかばんを{買|か}いました。', exRo: 'Atarashii kaban o kaimashita.', exVi: 'Tôi đã mua cặp mới.', more: '新 Hán Việt **TÂN**, cùng chữ với {新聞|しんぶん}. ⚠️ Đọc あ**たら**しい, không phải ~~あらたしい~~.' },
        { w: '{古|ふる}い', pos: 'tính từ い', ipa: 'furui', vi: 'cũ, cổ', ex: 'このとけいは{古|ふる}いです。', exRo: 'Kono tokei wa furui desu.', exVi: 'Đồng hồ này cũ.', more: '古 Hán Việt **CỔ**. ⚠️ Dùng cho **đồ vật**, không dùng nói tuổi của người.' },
        { w: '{高|たか}い', pos: 'tính từ い', ipa: 'takai', vi: 'đắt; cao', ex: 'このセーターは{高|たか}いです。', exRo: 'Kono sētā wa takai desu.', exVi: 'Áo len này đắt.', more: '高 Hán Việt **CAO**. Hai nghĩa: **đắt** ({高|たか}い かばん) và **cao** ({高|たか}い {山|やま}).' },
        { w: '{安|やす}い', pos: 'tính từ い', ipa: 'yasui', vi: 'rẻ', ex: '{安|やす}い{店|みせ}です。', exRo: 'Yasui mise desu.', exVi: 'Cửa hàng rẻ.', more: '安 Hán Việt **AN** (như "an toàn"). Chỉ trái với {高|たか}い nghĩa "đắt".' },
        { w: 'いい', pos: 'tính từ い (bất quy tắc)', ipa: 'ii', vi: 'tốt, được', ex: 'いい{天気|てんき}ですね。', exRo: 'Ii tenki desu ne.', exVi: 'Thời tiết đẹp nhỉ.', more: '⚠️ Phủ định là **よくないです**, vì gốc của từ là よい.' },
        { w: 'わるい', pos: 'tính từ い', ipa: 'warui', vi: 'xấu, tồi', ex: '{今日|きょう}の{天気|てんき}はわるいです。', exRo: 'Kyō no tenki wa warui desu.', exVi: 'Hôm nay thời tiết xấu.', more: '⚠️ Mùi vị dở thì nói おいしくない, không nói わるい.' },
        { w: '{長|なが}い', pos: 'tính từ い', ipa: 'nagai', vi: 'dài', ex: '{長|なが}いてがみを{書|か}きました。', exRo: 'Nagai tegami o kakimashita.', exVi: 'Tôi đã viết một bức thư dài.', more: '長 Hán Việt **TRƯỜNG** (như "trường kỳ").' },
        { w: 'みじかい', pos: 'tính từ い', ipa: 'mijikai', vi: 'ngắn', ex: 'このえんぴつはみじかいです。', exRo: 'Kono enpitsu wa mijikai desu.', exVi: 'Cây bút chì này ngắn.', more: 'Trái nghĩa {長|なが}い. Người thấp không dùng từ này.' },
      ],
    },
    { t: 'h', text: '2. Tính từ い — cảm giác, tính chất' },
    {
      t: 'vocab',
      items: [
        { w: 'あつい', pos: 'tính từ い', ipa: 'atsui', vi: 'nóng', ex: '{今日|きょう}はあついですね。', exRo: 'Kyō wa atsui desu ne.', exVi: 'Hôm nay nóng nhỉ.', more: 'Dùng cho cả thời tiết (暑い) lẫn đồ vật, đồ uống (熱い).' },
        { w: 'さむい', pos: 'tính từ い', ipa: 'samui', vi: 'lạnh (thời tiết)', ex: '{1月|いちがつ}はとてもさむいです。', exRo: 'Ichigatsu wa totemo samui desu.', exVi: 'Tháng 1 rất lạnh.', more: 'Chỉ dùng cho **không khí, thời tiết**.' },
        { w: 'つめたい', pos: 'tính từ い', ipa: 'tsumetai', vi: 'lạnh (khi chạm, khi uống)', ex: 'つめたい{水|みず}をください。', exRo: 'Tsumetai mizu o kudasai.', exVi: 'Cho tôi nước lạnh.', more: '⚠️ Tiếng Việt đều là "lạnh": thời tiết → **さむい**, đồ vật, đồ uống → **つめたい**.' },
        { w: 'むずかしい', pos: 'tính từ い', ipa: 'muzukashii', vi: 'khó', ex: 'しけんはむずかしいです。', exRo: 'Shiken wa muzukashii desu.', exVi: 'Bài kiểm tra khó.', more: 'Trái nghĩa: やさしい hoặc かんたん.' },
        { w: 'やさしい', pos: 'tính từ い', ipa: 'yasashii', vi: 'dễ; hiền, tốt bụng', ex: 'やまだ{先生|せんせい}はやさしいです。', exRo: 'Yamada-sensei wa yasashii desu.', exVi: 'Cô Yamada hiền.', more: 'Hai nghĩa: **bài** やさしい là dễ, **người** やさしい là hiền.' },
        { w: 'おもしろい', pos: 'tính từ い', ipa: 'omoshiroi', vi: 'thú vị, hay, buồn cười', ex: 'このまんがはおもしろいです。', exRo: 'Kono manga wa omoshiroi desu.', exVi: 'Truyện tranh này hay.', more: 'Trái nghĩa: つまらない (chán).' },
        { w: 'たのしい', pos: 'tính từ い', ipa: 'tanoshii', vi: 'vui', ex: 'りょうのせいかつはたのしいです。', exRo: 'Ryō no seikatsu wa tanoshii desu.', exVi: 'Cuộc sống ở ký túc xá vui.', more: '**たのしい** là mình thấy vui; **おもしろい** là thứ đó có cái hay.' },
        { w: 'いそがしい', pos: 'tính từ い', ipa: 'isogashii', vi: 'bận', ex: '{毎日|まいにち}いそがしいです。', exRo: 'Mainichi isogashii desu.', exVi: 'Ngày nào tôi cũng bận.', more: 'Trái nghĩa là **ひま**, một tính từ な.' },
        { w: 'おいしい', pos: 'tính từ い', ipa: 'oishii', vi: 'ngon', ex: 'このラーメンはおいしいです。', exRo: 'Kono rāmen wa oishii desu.', exVi: 'Mì này ngon.', more: 'Dùng được cả cho đồ uống.' },
        { w: 'あまい', pos: 'tính từ い', ipa: 'amai', vi: 'ngọt', ex: 'あまいケーキを{食|た}べました。', exRo: 'Amai kēki o tabemashita.', exVi: 'Tôi đã ăn bánh kem ngọt.', more: 'Quả ngọt, bánh ngọt đều dùng từ này.' },
        { w: 'からい', pos: 'tính từ い', ipa: 'karai', vi: 'cay', ex: 'このりょうりはからいですか。', exRo: 'Kono ryōri wa karai desu ka.', exVi: 'Món này có cay không?', more: 'Một số vùng dùng cả với nghĩa "mặn". Mặn thường nói しおからい, しょっぱい.' },
        { w: 'とおい', pos: 'tính từ い', ipa: 'tōi', vi: 'xa', ex: '{会社|かいしゃ}はとおいです。', exRo: 'Kaisha wa tōi desu.', exVi: 'Công ty xa.', more: 'Nơi làm mốc đi với から: えき**から** とおい です.' },
        { w: 'ちかい', pos: 'tính từ い', ipa: 'chikai', vi: 'gần', ex: 'コンビニはちかいです。', exRo: 'Konbini wa chikai desu.', exVi: 'Cửa hàng tiện lợi gần.', more: 'Trái nghĩa とおい.' },
      ],
    },
    { t: 'h', text: '3. Màu sắc' },
    {
      t: 'vocab',
      items: [
        { w: 'あかい', pos: 'tính từ い', ipa: 'akai', vi: 'đỏ', ex: 'あかい{花|はな}をもらいました。', exRo: 'Akai hana o moraimashita.', exVi: 'Tôi được tặng hoa đỏ.', more: 'Danh từ "màu đỏ" là あか.' },
        { w: 'あおい', pos: 'tính từ い', ipa: 'aoi', vi: 'xanh (dương)', ex: 'あおいシャツを{買|か}いました。', exRo: 'Aoi shatsu o kaimashita.', exVi: 'Tôi đã mua áo sơ mi xanh.', more: 'Xanh lá là みどり, một **danh từ**: みどり**の** シャツ.' },
        { w: 'しろい', pos: 'tính từ い', ipa: 'shiroi', vi: 'trắng', ex: 'しろいかばんをください。', exRo: 'Shiroi kaban o kudasai.', exVi: 'Cho tôi cái cặp trắng.', more: 'Danh từ: しろ.' },
        { w: 'くろい', pos: 'tính từ い', ipa: 'kuroi', vi: 'đen', ex: 'くろいかさはだれのですか。', exRo: 'Kuroi kasa wa dare no desu ka.', exVi: 'Cái ô đen là của ai?', more: 'Danh từ: くろ. Chỉ khác しろい một âm.' },
      ],
    },
    { t: 'h', text: '4. Tính từ な' },
    {
      t: 'vocab',
      items: [
        { w: 'きれい', pos: 'tính từ な', ipa: 'kirei', vi: 'đẹp; sạch', ex: 'きれいな{花|はな}ですね。', exRo: 'Kirei na hana desu ne.', exVi: 'Hoa đẹp nhỉ.', more: '⚠️ Tận cùng là い nhưng thuộc **nhóm な**: きれい**な**, きれい**じゃありません**.' },
        { w: 'しずか', pos: 'tính từ な', ipa: 'shizuka', vi: 'yên tĩnh', ex: 'しずかなへやです。', exRo: 'Shizuka na heya desu.', exVi: 'Phòng yên tĩnh.', more: 'Người ít nói cũng là しずか な {人|ひと}.' },
        { w: 'にぎやか', pos: 'tính từ な', ipa: 'nigiyaka', vi: 'nhộn nhịp, náo nhiệt', ex: 'しんじゅくはにぎやかです。', exRo: 'Shinjuku wa nigiyaka desu.', exVi: 'Shinjuku nhộn nhịp.', more: 'Mang ý **khen** đông vui. Ồn khó chịu thì là うるさい.' },
        { w: 'ゆうめい', pos: 'tính từ な', ipa: 'yūmei', vi: 'nổi tiếng', ex: 'ゆうめいなえいがです。', exRo: 'Yūmei na eiga desu.', exVi: 'Bộ phim nổi tiếng.', more: '⚠️ Cũng tận cùng い mà thuộc nhóm な. Chữ Hán 有名 (HỮU DANH).' },
        { w: 'しんせつ', pos: 'tính từ な', ipa: 'shinsetsu', vi: 'tốt bụng, chu đáo', ex: 'キムさんはしんせつです。', exRo: 'Kimu-san wa shinsetsu desu.', exVi: 'Kim tốt bụng.', more: 'Chữ Hán 親切 (THÂN THIẾT). Nghiêng về **hành động giúp đỡ** người khác.' },
        { w: '{元気|げんき}', pos: 'tính từ な', ipa: 'genki', vi: 'khoẻ, năng động', ex: '{父|ちち}は{元気|げんき}です。', exRo: 'Chichi wa genki desu.', exVi: 'Bố tôi khoẻ.', more: '{元気|げんき} Hán Việt **NGUYÊN KHÍ**.' },
        { w: 'べんり', pos: 'tính từ な', ipa: 'benri', vi: 'tiện lợi', ex: '{電車|でんしゃ}はべんりです。', exRo: 'Densha wa benri desu.', exVi: 'Tàu điện tiện.', more: 'Chữ Hán 便利 (TIỆN LỢI) — trùng luôn với tiếng Việt.' },
        { w: 'ひま', pos: 'tính từ な', ipa: 'hima', vi: 'rảnh', ex: 'どようびはひまですか。', exRo: 'Doyōbi wa hima desu ka.', exVi: 'Thứ Bảy bạn rảnh không?', more: 'Trái nghĩa いそがしい. Câu hỏi dạo đầu trước khi rủ ～ませんか.' },
        { w: 'かんたん', pos: 'tính từ な', ipa: 'kantan', vi: 'đơn giản, dễ', ex: 'かんたんなしゅくだいです。', exRo: 'Kantan na shukudai desu.', exVi: 'Bài tập đơn giản.', more: 'Chữ Hán 簡単 (GIẢN ĐƠN).' },
        { w: 'たいへん', pos: 'tính từ な', ipa: 'taihen', vi: 'vất vả, khó khăn', ex: 'アルバイトはたいへんです。', exRo: 'Arubaito wa taihen desu.', exVi: 'Việc làm thêm vất vả.', more: 'Gặp ở Bài 7 trong たいへんですね. ⚠️ **たいへん** nói về sức lực, **むずかしい** nói về độ khó.' },
      ],
    },
    { t: 'h', text: '5. Cảnh vật và đời sống' },
    {
      t: 'vocab',
      items: [
        { w: '{山|やま}', pos: 'danh từ', ipa: 'yama', vi: 'núi', ex: 'あの{山|やま}は{高|たか}いです。', exRo: 'Ano yama wa takai desu.', exVi: 'Ngọn núi kia cao.', more: '{山|やま} Hán Việt **SƠN**. Đứng một mình đọc やま.' },
        { w: '{川|かわ}', pos: 'danh từ', ipa: 'kawa', vi: 'sông', ex: 'この{川|かわ}は{長|なが}いです。', exRo: 'Kono kawa wa nagai desu.', exVi: 'Con sông này dài.', more: '{川|かわ} Hán Việt **XUYÊN**.' },
        { w: 'うみ', pos: 'danh từ', ipa: 'umi', vi: 'biển', ex: 'うみはとてもきれいです。', exRo: 'Umi wa totemo kirei desu.', exVi: 'Biển rất đẹp.', more: 'Chữ Hán 海 (HẢI).' },
        { w: 'まち', pos: 'danh từ', ipa: 'machi', vi: 'thành phố, thị trấn, phố xá', ex: 'わたしのまちはしずかです。', exRo: 'Watashi no machi wa shizuka desu.', exVi: 'Quê tôi (thành phố tôi) yên tĩnh.', more: 'Dùng được cho cả nơi mình lớn lên.' },
        { w: '{天気|てんき}', pos: 'danh từ', ipa: 'tenki', vi: 'thời tiết', ex: '{今日|きょう}はいい{天気|てんき}です。', exRo: 'Kyō wa ii tenki desu.', exVi: 'Hôm nay thời tiết đẹp.', more: '{天気|てんき} Hán Việt **THIÊN KHÍ**. "Thời tiết đẹp" là **いい**{天気|てんき}, không nói ~~きれいな{天気|てんき}~~.' },
        { w: '{食|た}べもの', pos: 'danh từ', ipa: 'tabemono', vi: 'đồ ăn', ex: 'ベトナムの{食|た}べものはおいしいです。', exRo: 'Betonamu no tabemono wa oishii desu.', exVi: 'Đồ ăn Việt Nam ngon.', more: '{食|た}べます + もの (thứ, đồ). Đồ uống là {飲|の}みもの.' },
        { w: 'せいかつ', pos: 'danh từ', ipa: 'seikatsu', vi: 'cuộc sống, sinh hoạt', ex: '{日本|にほん}のせいかつはどうですか。', exRo: 'Nihon no seikatsu wa dō desu ka.', exVi: 'Cuộc sống ở Nhật thế nào?', more: 'Chữ Hán 生活 (SINH HOẠT).' },
        { w: 'ふじ{山|さん}', pos: 'danh từ', ipa: 'Fujisan', vi: 'núi Phú Sĩ', ex: 'ふじ{山|さん}はゆうめいな{山|やま}です。', exRo: 'Fujisan wa yūmei na yama desu.', exVi: 'Núi Phú Sĩ là ngọn núi nổi tiếng.', more: '⚠️ Đọc ふじ**さん**. さん ở đây là âm On của {山|やま}, không phải "anh, chị".' },
        { w: 'さくら', pos: 'danh từ', ipa: 'sakura', vi: 'hoa anh đào', ex: '{日本|にほん}のさくらはきれいです。', exRo: 'Nihon no sakura wa kirei desu.', exVi: 'Hoa anh đào Nhật đẹp.', more: 'Nở vào khoảng cuối tháng 3, đầu tháng 4 ở Tokyo.' },
      ],
    },
    { t: 'h', text: '6. Mức độ, câu hỏi, từ nối' },
    {
      t: 'vocab',
      items: [
        { w: 'とても', pos: 'phó từ', ipa: 'totemo', vi: 'rất', ex: 'とてもおいしいです。', exRo: 'Totemo oishii desu.', exVi: 'Rất ngon.', more: 'Đi với **khẳng định**.' },
        { w: 'あまり', pos: 'phó từ', ipa: 'amari', vi: '(không) … lắm', ex: 'あまりおいしくないです。', exRo: 'Amari oishikunai desu.', exVi: 'Không ngon lắm.', more: '⚠️ Trong mẫu này luôn đi với **phủ định**. Dùng cả với động từ: あまり {食|た}べません.' },
        { w: 'すこし', pos: 'phó từ', ipa: 'sukoshi', vi: 'một chút, hơi', ex: 'すこしさむいです。', exRo: 'Sukoshi samui desu.', exVi: 'Hơi lạnh.', more: 'Gần nghĩa với ちょっと (Bài 6), nhưng lịch sự hơn một chút.' },
        { w: 'どう', pos: 'từ để hỏi', ipa: 'dō', vi: 'thế nào', ex: 'しけんはどうですか。', exRo: 'Shiken wa dō desu ka.', exVi: 'Bài kiểm tra thế nào?', more: 'Hỏi cảm nhận, ý kiến, tình hình.' },
        { w: 'どんな', pos: 'từ để hỏi', ipa: 'donna', vi: '… như thế nào, loại nào', ex: 'どんな{店|みせ}ですか。', exRo: 'Donna mise desu ka.', exVi: 'Là cửa hàng như thế nào?', more: 'Luôn đứng ngay trước **danh từ**.' },
        { w: 'そして', pos: 'từ nối', ipa: 'soshite', vi: 'và, hơn nữa', ex: '{安|やす}いです。そして、おいしいです。', exRo: 'Yasui desu. Soshite, oishii desu.', exVi: 'Rẻ. Và ngon.', more: 'Đứng đầu câu sau, thêm ý cùng chiều. Khác **それから** (sau đó) nghiêng về thứ tự.' },
        { w: 'が', pos: 'trợ từ nối câu', ipa: 'ga', vi: 'nhưng', ex: '{高|たか}いですが、おいしいです。', exRo: 'Takai desu ga, oishii desu.', exVi: 'Đắt nhưng ngon.', more: 'Đứng **cuối vế đầu**, ngay sau です／ます.' },
        { w: 'でも', pos: 'từ nối', ipa: 'demo', vi: 'nhưng, tuy vậy', ex: '{高|たか}いです。でも、おいしいです。', exRo: 'Takai desu. Demo, oishii desu.', exVi: 'Đắt. Nhưng ngon.', more: 'Đứng **đầu câu sau**. Hợp với văn nói.' },
        { w: 'お{元気|げんき}ですか', pos: 'câu nói', ipa: 'ogenki desu ka', vi: 'bạn có khoẻ không?', ex: 'お{母|かあ}さんはお{元気|げんき}ですか。', exRo: 'Okāsan wa ogenki desu ka.', exVi: 'Mẹ bạn có khoẻ không?', more: 'Dùng với người **lâu không gặp**, không dùng mỗi ngày như "khoẻ không" tiếng Việt.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**さむい** (thời tiết lạnh) ↔ **つめたい** (nước lạnh, tay lạnh).',
        '**やさしい** (hiền; dễ) ↔ **しんせつ** (tốt bụng, hay giúp): やさしい là tính nết, しんせつ là cách đối xử.',
        '**しろい** (trắng) ↔ **くろい** (đen) ↔ **ひろい** (rộng, học sau).',
        '**たのしい** (vui) ↔ **おもしろい** (hay, thú vị).',
        '**いい** ↔ **わるい**, nhưng phủ định của いい là **よくない**, không phải わるい: "không tốt lắm" nhẹ hơn "tệ".',
      ],
    },
    {
      t: 'mcq',
      id: 'b8-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa của từ',
      items: [
        { q: 'Trái nghĩa của **{新|あたら}しい** là:', options: ['{小|ちい}さい', '{古|ふる}い', '{安|やす}い', '{長|なが}い'], correct: 1, why: '{新|あたら}しい (mới) ↔ {古|ふる}い (cũ). {小|ちい}さい trái với {大|おお}きい, {安|やす}い trái với {高|たか}い, {長|なが}い trái với みじかい.' },
        { q: '"Cho tôi **nước lạnh**":', options: ['さむい{水|みず}', 'つめたいな{水|みず}', 'つめたい{水|みず}', 'さむいな{水|みず}'], correct: 2, why: 'Đồ uống lạnh → つめたい. さむい chỉ dùng cho thời tiết; tính từ い không thêm な trước danh từ.' },
        { q: 'Từ nào là **tính từ な**?', options: ['きれい', 'おいしい', 'あかい', 'ちかい'], correct: 0, why: 'きれい tận cùng い nhưng thuộc nhóm な (きれいな{花|はな}). Ba từ còn lại là tính từ い.' },
        { q: '**{高|たか}い** có thể nghĩa là:', options: ['đắt hoặc cao', 'rẻ hoặc thấp', 'dài hoặc xa', 'mới hoặc đẹp'], correct: 0, why: '{高|たか}いかばん = cặp đắt, {高|たか}い{山|やま} = núi cao.' },
        { q: '**ひま** nghĩa là:', options: ['bận', 'vất vả', 'khoẻ', 'rảnh'], correct: 3, why: 'ひま = rảnh. Bận = いそがしい, vất vả = たいへん, khoẻ = {元気|げんき}.' },
        { q: '"Shinjuku **nhộn nhịp**":', options: ['しんじゅくはしずかです。', 'しんじゅくはしんせつです。', 'しんじゅくはにぎやかです。', 'しんじゅくはひまです。'], correct: 2, why: 'にぎやか = nhộn nhịp. しずか = yên tĩnh; しんせつ tả người, ひま tả người đang rảnh.' },
        { q: 'Bài kiểm tra **やさしい** nghĩa là bài kiểm tra:', options: ['hiền', 'dễ', 'khó', 'dài'], correct: 1, why: 'やさしい với bài vở = dễ. Nghĩa "hiền" chỉ dùng cho người; khó = むずかしい, dài = {長|なが}い.' },
        { q: '**あまり** đi với câu nào?', options: ['あまりあまいです。', 'あまりとてもあまいです。', 'あまりあまいですか。', 'あまりあまくないです。'], correct: 3, why: 'あまり + phủ định = không … lắm. Các câu còn lại đều ở dạng khẳng định.' },
        { q: '**ふじ{山|さん}** đọc là:', options: ['ふじさん', 'ふじやま', 'ふじざん', 'ふじせん'], correct: 0, why: 'Tên núi này đọc ふじさん. やま là cách đọc khi {山|やま} đứng một mình.' },
        { q: '"Đắt. **Nhưng** ngon": {高|たか}いです。___、おいしいです。', options: ['そして', 'でも', 'それから', 'あまり'], correct: 1, why: 'Hai ý ngược chiều → でも. そして thêm ý cùng chiều, それから là "sau đó", あまり không phải từ nối.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b8-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: tính từ い・な, 〜くないです・〜じゃありません, trước danh từ, とても・あまり, どう・どんな, そして・〜が',
  goal: 'Phân biệt hai nhóm tính từ, nói khẳng định – phủ định, đặt trước danh từ, nói mức độ, hỏi cảm nhận và nối hai nhận xét.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① hai nhóm tính từ, N は A です ② phủ định ③ tính từ + danh từ ④ とても・すこし・あまり ⑤ どうですか・どんな N ⑥ そして・でも・～が ⑦ những từ hay làm sai.',
        '**Quy tắc gốc**: tính từ **い** tự biến đuôi như động từ; tính từ **な** cư xử như **danh từ**.',
        'Bài này chỉ nói **hiện tại**. "Hôm qua vui", "đã nóng" (～かったです) học ở **Bài 12**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① Hai nhóm tính từ — N は A です' },
    {
      t: 'p',
      text: 'Tiếng Nhật chia tính từ làm hai nhóm. **Nhóm い** luôn có chữ い ở cuối, và chữ い đó thay đổi khi chia. **Nhóm な** không có đuôi riêng; chữ な chỉ xuất hiện khi đứng trước danh từ. Ở câu "N thì …", cả hai nhóm nói giống nhau: **N は [tính từ] です**. Tiếng Việt không cần "là" (hoa đẹp), tiếng Nhật lịch sự luôn có **です**.',
    },
    {
      t: 'table',
      caption: 'Hai nhóm cạnh nhau',
      head: ['', 'Nhóm い', 'Nhóm な'],
      rows: [
        ['Ví dụ', '{大|おお}きい, {高|たか}い, おいしい, たのしい', 'しずか, きれい, べんり, {元気|げんき}'],
        ['N は A です', 'へやは{大|おお}き**いです**。', 'へやはしずか**です**。'],
        ['Phủ định', '{大|おお}き**くないです**。', 'しずか**じゃありません**。'],
        ['Trước danh từ', '{大|おお}き**い**へや', 'しずか**な**へや'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は [tính từ い] です',
          vi: 'N thì … (nhóm い)',
          examples: [
            { en: 'このりょうりはおいしいです。', ro: 'Kono ryōri wa oishii desu.', vi: 'Món này ngon.' },
            { en: '{日本語|にほんご}はおもしろいです。', ro: 'Nihongo wa omoshiroi desu.', vi: 'Tiếng Nhật thú vị.' },
            { en: '{今日|きょう}はさむいですね。', ro: 'Kyō wa samui desu ne.', vi: 'Hôm nay lạnh nhỉ.' },
          ],
        },
        {
          formula: 'N は [tính từ な] です',
          vi: 'N thì … (nhóm な)',
          examples: [
            { en: 'としょかんはしずかです。', ro: 'Toshokan wa shizuka desu.', vi: 'Thư viện yên tĩnh.' },
            { en: 'やまだ{先生|せんせい}は{元気|げんき}です。', ro: 'Yamada-sensei wa genki desu.', vi: 'Cô Yamada khoẻ.' },
            { en: 'このまちはゆうめいです。', ro: 'Kono machi wa yūmei desu.', vi: 'Thành phố này nổi tiếng.' },
          ],
        },
      ],
    },
    { t: 'rule', formula: 'N は A です', vi: 'Hai nhóm giống nhau ở câu khẳng định. ⚠️ Không để な trước です.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Để な trước です: ~~へやはしずかなです~~ → **へやはしずかです**.',
        'Quên です vì tiếng Việt không có "là": với người trên, nói cụt ~~{先生|せんせい}、おいしい~~ là suồng sã → **おいしいです**.',
        'Tưởng cứ tận cùng い là nhóm い. **きれい**, **ゆうめい** là nhóm な. Mẹo: viết bằng chữ Hán, chữ い của きれい (綺麗) và ゆうめい (有名) nằm **trong** chữ Hán, không thò ra ngoài như 高**い**, {大|おお}き**い**.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② Phủ định — 〜くないです ／ 〜じゃありません' },
    {
      t: 'p',
      text: '**Nhóm い**: bỏ **い**, thêm **くないです**. Có thể nói **くありません**, cùng nghĩa, trang trọng hơn. **Nhóm な**: làm y như danh từ ở Bài 1, thêm **じゃありません** (viết trang trọng là ではありません; nói nhẹ hơn là じゃないです).',
    },
    {
      t: 'table',
      caption: 'Đổi sang phủ định',
      head: ['Khẳng định', 'Phủ định', 'Nghĩa'],
      rows: [
        ['{大|おお}き**い**です', '{大|おお}き**くない**です', 'không to'],
        ['高**い**です', '高**くない**です', 'không đắt'],
        ['むずかし**い**です', 'むずかし**くない**です', 'không khó'],
        ['**いい**です', '**よくない**です ⚠️', 'không tốt'],
        ['しずかです', 'しずか**じゃありません**', 'không yên tĩnh'],
        ['きれいです', 'きれい**じゃありません**', 'không đẹp, không sạch'],
        ['ひまです', 'ひま**じゃありません**', 'không rảnh'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[tính từ い bỏ い] くないです',
          vi: 'Không … (nhóm い)',
          examples: [
            { en: 'このかばんは{高|たか}くないです。', ro: 'Kono kaban wa takakunai desu.', vi: 'Cái cặp này không đắt.' },
            { en: 'えきはとおくないです。', ro: 'Eki wa tōkunai desu.', vi: 'Ga không xa.' },
            { en: '{今日|きょう}の{天気|てんき}はよくないです。', ro: 'Kyō no tenki wa yokunai desu.', vi: 'Thời tiết hôm nay không đẹp.' },
          ],
        },
        {
          formula: '[tính từ な] じゃありません',
          vi: 'Không … (nhóm な)',
          examples: [
            { en: 'わたしのへやはきれいじゃありません。', ro: 'Watashi no heya wa kirei ja arimasen.', vi: 'Phòng tôi không sạch.' },
            { en: 'あしたはひまじゃありません。', ro: 'Ashita wa hima ja arimasen.', vi: 'Ngày mai tôi không rảnh.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'マイク', role: 'b', text: 'その{本|ほん}はむずかしいですか。', ro: 'Sono hon wa muzukashii desu ka.', vi: 'Quyển đó khó không?' },
        { who: 'キム', role: 'c', text: 'いいえ、むずかしくないです。', ro: 'Iie, muzukashikunai desu.', vi: 'Không, không khó.' },
        { who: 'マイク', role: 'b', text: 'しけんはかんたんですか。', ro: 'Shiken wa kantan desu ka.', vi: 'Bài kiểm tra có dễ không?' },
        { who: 'キム', role: 'c', text: 'いいえ、かんたんじゃありません。', ro: 'Iie, kantan ja arimasen.', vi: 'Không, không dễ đâu.' },
      ],
    },
    { t: 'rule', formula: 'A(い) → A くないです ／ A(な) → A じゃありません', vi: 'いい → よくないです. きれい → きれいじゃありません.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{大|おお}きいじゃありません~~, ~~{大|おお}きいないです~~ → **{大|おお}きくないです**. Đây là lỗi phổ biến nhất của bài.',
        '~~きれくないです~~ → **きれいじゃありません**.',
        '~~いくないです~~ → **よくないです**.',
        'Trả lời câu hỏi có tính từ thì nhắc lại **tính từ**, không dùng そうです một mình: {高|たか}いですか → はい、**{高|たか}いです** ／ いいえ、**{高|たか}くないです**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ Tính từ + danh từ — {大|おお}きいまち ／ きれいなまち' },
    {
      t: 'p',
      text: 'Tính từ đứng **trước** danh từ, ngược với tiếng Việt. Nhóm い **giữ nguyên**. Nhóm な **thêm な**. Đây là chỗ hai nhóm khác nhau rõ nhất, và cũng là chỗ tên "tính từ な" ra đời.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[tính từ い] + N',
          vi: 'N … (nhóm い, giữ い)',
          examples: [
            { en: '{新|あたら}しいくつを{買|か}いました。', ro: 'Atarashii kutsu o kaimashita.', vi: 'Tôi đã mua giày mới.' },
            { en: 'ふじ{山|さん}は{高|たか}い{山|やま}です。', ro: 'Fujisan wa takai yama desu.', vi: 'Núi Phú Sĩ là ngọn núi cao.' },
            { en: 'いい{天気|てんき}ですね。', ro: 'Ii tenki desu ne.', vi: 'Thời tiết đẹp nhỉ.' },
          ],
        },
        {
          formula: '[tính từ な] + な + N',
          vi: 'N … (nhóm な, thêm な)',
          examples: [
            { en: 'ダナンはきれいなまちです。', ro: 'Danan wa kirei na machi desu.', vi: 'Đà Nẵng là thành phố đẹp.' },
            { en: 'しずかなきっさてんでべんきょうします。', ro: 'Shizuka na kissaten de benkyō shimasu.', vi: 'Tôi học ở quán cà phê yên tĩnh.' },
            { en: 'キムさんはしんせつな{人|ひと}です。', ro: 'Kimu-san wa shinsetsu na hito desu.', vi: 'Kim là người tốt bụng.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ まち です。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['thành phố lớn', '{大|おお}きいまちです。', 'Ōkii machi desu.'],
        ['thành phố cổ', '{古|ふる}いまちです。', 'Furui machi desu.'],
        ['thành phố yên tĩnh', 'しずかなまちです。', 'Shizuka na machi desu.'],
        ['thành phố nhộn nhịp', 'にぎやかなまちです。', 'Nigiyaka na machi desu.'],
        ['thành phố nổi tiếng', 'ゆうめいなまちです。', 'Yūmei na machi desu.'],
      ],
    },
    {
      t: 'note',
      title: 'Để ý: thứ tự khi có nhiều từ',
      items: [
        'Từ chỉ định đứng ngoài cùng: **あの {大|おお}きい {山|やま}**, **この しずかな へや**. Tiếng Việt: "ngọn núi **lớn kia**".',
        '"Của ai" cũng đứng trước tính từ: **わたしの {新|あたら}しい かばん** = cái cặp mới của tôi.',
        'Tính từ い **không** cần の hay な. の chỉ nối **danh từ** với danh từ: {日本|にほん}**の**{本|ほん}.',
      ],
    },
    { t: 'rule', formula: 'A(い) + N ／ A(な) + な + N', vi: '{大|おお}きいまち ／ きれいなまち.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~まち{大|おお}きい~~ (thứ tự tiếng Việt) → **{大|おお}きいまち**.',
        '~~{新|あたら}しいのかばん~~, ~~{新|あたら}しいなかばん~~ → **{新|あたら}しいかばん**.',
        '~~きれいまち~~, ~~きれいのまち~~ → **きれいなまち**.',
        'Phủ định cũng đứng trước danh từ được: 高**くない**かばん (cặp không đắt). Biết để nhận ra, chưa cần dùng nhiều.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ とても・すこし ＋ khẳng định ／ あまり ＋ phủ định' },
    {
      t: 'p',
      text: 'Nói mức độ thì đặt phó từ **trước tính từ**. **とても** (rất) và **すこし／ちょっと** (hơi) đi với khẳng định. **あまり** (… lắm) phải đi với **phủ định**. Tiếng Việt nói "**không** to **lắm**", chữ "không" và "lắm" tách hai đầu; tiếng Nhật cũng tách: **あまり** ở đầu, **ない** ở cuối.',
    },
    {
      t: 'table',
      caption: 'Thang mức độ',
      head: ['Mức', 'Câu', 'Nghĩa'],
      rows: [
        ['rất', '**とても**{大|おお}きいです。', 'rất to'],
        ['(bình thường)', '{大|おお}きいです。', 'to'],
        ['hơi', '**すこし**{大|おお}きいです。', 'hơi to'],
        ['không … lắm', '**あまり**{大|おお}きくないです。', 'không to lắm'],
        ['không', '{大|おお}きくないです。', 'không to'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'とても A です',
          vi: 'Rất …',
          examples: [
            { en: 'このケーキはとてもおいしいです。', ro: 'Kono kēki wa totemo oishii desu.', vi: 'Bánh này rất ngon.' },
            { en: '{電車|でんしゃ}はとてもべんりです。', ro: 'Densha wa totemo benri desu.', vi: 'Tàu điện rất tiện.' },
          ],
        },
        {
          formula: 'すこし／ちょっと A です',
          vi: 'Hơi …',
          examples: [
            { en: 'このシャツはすこし{小|ちい}さいです。', ro: 'Kono shatsu wa sukoshi chiisai desu.', vi: 'Áo này hơi nhỏ.' },
            { en: 'ちょっと{高|たか}いですね。', ro: 'Chotto takai desu ne.', vi: 'Hơi đắt nhỉ.' },
          ],
        },
        {
          formula: 'あまり A くないです ／ あまり A じゃありません',
          vi: 'Không … lắm',
          examples: [
            { en: '{今日|きょう}はあまりさむくないです。', ro: 'Kyō wa amari samukunai desu.', vi: 'Hôm nay không lạnh lắm.' },
            { en: 'このまちはあまりにぎやかじゃありません。', ro: 'Kono machi wa amari nigiyaka ja arimasen.', vi: 'Thành phố này không nhộn nhịp lắm.' },
          ],
        },
        {
          formula: 'あまり V ません',
          vi: 'Không hay … lắm',
          examples: [
            { en: 'わたしはあまりにくを{食|た}べません。', ro: 'Watashi wa amari niku o tabemasen.', vi: 'Tôi không ăn thịt nhiều lắm.' },
            { en: 'マイクさんはあまりべんきょうしません。', ro: 'Maiku-san wa amari benkyō shimasen.', vi: 'Mike không chịu học lắm.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        'Ở mức N5, cứ nhớ **あまり → phủ định**. Sau này bạn sẽ gặp あまりに～ (quá …) đi với khẳng định, đó là mẫu khác.',
        '**すこし／ちょっと** hay đi với điều **chưa ưng ý**: すこし{高|たか}い, ちょっと{小|ちい}さい. Khen mà nói ~~すこしおいしい~~ dễ bị hiểu là "ngon chút xíu thôi".',
        'Thang mức độ của Bài 6 giờ đủ bộ: いつも → よく → ときどき → **あまり～ません**.',
      ],
    },
    { t: 'rule', formula: 'とても ＋ khẳng định ／ あまり ＋ phủ định', vi: 'とてもおいしいです ／ あまりおいしくないです.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~あまりおいしいです~~ → **あまりおいしくないです**.',
        '~~とてもおいしくないです~~ để nói "không ngon lắm" → **あまりおいしくないです**.',
        'Đặt phó từ sau tính từ: ~~おいしいとてもです~~ → **とてもおいしいです**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ N は どうですか ／ どんな N ですか — Thế nào?' },
    {
      t: 'p',
      text: 'Hai câu hỏi đều dịch là "thế nào", nhưng chỗ đứng khác nhau. **どう** đứng **một mình** trước ですか và hỏi **cảm nhận, tình hình**. **どんな** phải có **danh từ** ngay sau, hỏi đó là N **loại nào, ra sao**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N は どうですか',
          vi: 'N thế nào?',
          examples: [
            { en: '{日本語|にほんご}のべんきょうはどうですか。——むずかしいです。でも、たのしいです。', ro: 'Nihongo no benkyō wa dō desu ka. — Muzukashii desu. Demo, tanoshii desu.', vi: 'Việc học tiếng Nhật thế nào? — Khó. Nhưng vui.' },
            { en: '{新|あたら}しいへやはどうですか。——しずかです。', ro: 'Atarashii heya wa dō desu ka. — Shizuka desu.', vi: 'Phòng mới thế nào? — Yên tĩnh.' },
          ],
        },
        {
          formula: 'N1 は どんな N2 ですか',
          vi: 'N1 là N2 như thế nào?',
          examples: [
            { en: 'たなかさんはどんな{人|ひと}ですか。——おもしろい{人|ひと}です。', ro: 'Tanaka-san wa donna hito desu ka. — Omoshiroi hito desu.', vi: 'Anh Tanaka là người thế nào? — Là người thú vị.' },
            { en: 'それはどんなえいがですか。——とても{長|なが}いえいがです。', ro: 'Sore wa donna eiga desu ka. — Totemo nagai eiga desu.', vi: 'Đó là phim như thế nào? — Là phim rất dài.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'どう hay どんな?',
      head: ['Câu hỏi', 'Hỏi gì', 'Trả lời tự nhiên'],
      rows: [
        ['ハノイは**どう**ですか。', 'cảm nhận của bạn về Hà Nội', 'にぎやかです。{食|た}べものはおいしいです。'],
        ['ハノイは**どんな**まちですか。', 'Hà Nội thuộc kiểu thành phố nào', 'にぎやかなまちです。'],
        ['このかばんは**どう**ですか。', 'lời gợi ý: cái này được không?', 'いいですね。／ちょっと{高|たか}いですね。'],
      ],
    },
    { t: 'rule', formula: 'N は どうですか ／ N1 は どんな N2 ですか', vi: 'どう + ですか; どんな + danh từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~どんなですか~~ khi hỏi cảm nhận → **どうですか**. どんな cần danh từ.',
        '~~どうまちですか~~ → **どんなまちですか**.',
        'Trả lời どうですか bằng はい／いいえ. Đây là câu có từ để hỏi, trả lời thẳng bằng nhận xét.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ そして ・ でも ・ 〜が — Nối hai nhận xét' },
    {
      t: 'p',
      text: 'Hai ý **cùng chiều** (cùng khen hoặc cùng chê) nối bằng **そして**. Hai ý **ngược chiều** nối bằng **でも** (đầu câu sau) hoặc **が** (cuối vế trước, gộp làm một câu).',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A です。そして、B です。',
          vi: 'A. Và B.',
          examples: [
            { en: 'このへやは{新|あたら}しいです。そして、きれいです。', ro: 'Kono heya wa atarashii desu. Soshite, kirei desu.', vi: 'Phòng này mới. Và sạch.' },
            { en: 'やまだ{先生|せんせい}はやさしいです。そして、おもしろいです。', ro: 'Yamada-sensei wa yasashii desu. Soshite, omoshiroi desu.', vi: 'Cô Yamada hiền. Và hài hước.' },
          ],
        },
        {
          formula: 'A です。でも、B です。',
          vi: 'A. Nhưng B.',
          examples: [
            { en: 'この{店|みせ}は{安|やす}いです。でも、とおいです。', ro: 'Kono mise wa yasui desu. Demo, tōi desu.', vi: 'Cửa hàng này rẻ. Nhưng xa.' },
          ],
        },
        {
          formula: 'A です が、B です。',
          vi: 'A nhưng B.',
          examples: [
            { en: 'アルバイトはたいへんですが、たのしいです。', ro: 'Arubaito wa taihen desu ga, tanoshii desu.', vi: 'Việc làm thêm vất vả nhưng vui.' },
            { en: 'このとけいは{古|ふる}いですが、とてもいいです。', ro: 'Kono tokei wa furui desu ga, totemo ii desu.', vi: 'Đồng hồ này cũ nhưng rất tốt.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý: ý đứng sau là ý chính',
      items: [
        '**{高|たか}いですが、おいしいです** → nghiêng về khen. **おいしいですが、{高|たか}いです** → nghiêng về chê. Đổi thứ tự là đổi thái độ, giống tiếng Việt.',
        '**が** ở đây không phải が trong だれが. Phân biệt bằng chỗ đứng: sau **です／ます** là "nhưng", sau **danh từ** là trợ từ chủ ngữ.',
        'Trong lời nói có khi が chỉ để **mở lời**, không ngược ý: すみませんが、… (xin lỗi, cho hỏi…).',
      ],
    },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Nối tính từ bằng と: ~~{安|やす}いとおいしいです~~ → **{安|やす}いです。そして、おいしいです**. と chỉ nối **danh từ** với danh từ.',
        'Để が đầu câu trong lời nói lịch sự: ~~が、とおいです~~ → **でも、とおいです**.',
        'Muốn gộp "rẻ và ngon" vào một câu ({安|やす}くておいしい) thì chờ cách nối tính từ ở Bài 16.',
      ],
    },
    { t: 'rule', formula: 'A です。そして、B です ／ A ですが、B です', vi: 'そして = và (cùng chiều); が, でも = nhưng (ngược chiều).' },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ Những tính từ hay làm sai' },
    {
      t: 'table',
      caption: 'Kiểm tra lại trước khi nói',
      head: ['Từ', 'Điều cần nhớ', 'Đúng', 'Sai'],
      rows: [
        ['いい', 'phủ định đổi gốc', '**よくない**です', '~~いくない~~です'],
        ['きれい', 'nhóm な', 'きれい**な**{花|はな} ・ きれい**じゃありません**', '~~きれい{花|はな}~~ ・ ~~きれくない~~'],
        ['ゆうめい', 'nhóm な', 'ゆうめい**な**{人|ひと}', '~~ゆうめい{人|ひと}~~'],
        ['{元気|げんき}', 'nhóm な, chỉ sức khoẻ, tinh thần', '{元気|げんき}**な**{子|こ}ども', '~~{元気|げんき}の{子|こ}ども~~'],
        ['{大|おお}きい・{小|ちい}さい', 'trước danh từ còn có dạng {大|おお}き**な**, {小|ちい}さ**な**', '{大|おお}きいまち ／ {大|おお}きなまち', '~~まちは{大|おお}きなです~~'],
        ['おなじ (giống nhau)', 'trước danh từ không thêm gì', 'おなじ{学校|がっこう}', '~~おなじな{学校|がっこう}~~'],
        ['ちかく・とおく (chỗ gần, chỗ xa)', 'là danh từ, đi với の', 'ちかく**の**{店|みせ}', '~~ちかくな{店|みせ}~~'],
      ],
    },
    {
      t: 'note',
      title: 'Sẽ gặp lại sau',
      items: [
        '**すき** (thích), **きらい** (ghét), **じょうず** (giỏi) cũng là tính từ な và đi với trợ từ **が**. Học ở **Bài 9**. Riêng きらい cũng tận cùng い mà thuộc nhóm な.',
        '**Quá khứ** (たのしかったです, しずかでした) học ở **Bài 12**. Lúc này muốn kể hôm qua thì dùng động từ: きのう うみへ{行|い}きました.',
        '**So sánh** (cái này rẻ **hơn**) học ở **Bài 12**.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b8-np-ghep',
      title: 'Ghép câu — Bài 8',
      items: [
        { vi: 'Đà Nẵng là thành phố đẹp.', chips: ['ダナンは', 'きれい', 'な', 'まちです。', 'の'], answer: ['ダナンは', 'きれい', 'な', 'まちです。'], ro: 'Danan wa kirei na machi desu.' },
        { vi: 'Phòng tôi không rộng lắm.', chips: ['わたしのへやは', 'あまり', '{大|おお}きくないです。', 'とても'], answer: ['わたしのへやは', 'あまり', '{大|おお}きくないです。'], ro: 'Watashi no heya wa amari ōkikunai desu.' },
        { vi: 'Cái cặp này nhỏ nhưng tiện.', chips: ['このかばんは', '{小|ちい}さいです', 'が、', 'べんりです。', 'そして、'], answer: ['このかばんは', '{小|ちい}さいです', 'が、', 'べんりです。'], ro: 'Kono kaban wa chiisai desu ga, benri desu.' },
        { vi: 'Cô Yamada là người thế nào?', chips: ['やまだ{先生|せんせい}は', 'どんな', '{人|ひと}', 'ですか。', 'どう'], answer: ['やまだ{先生|せんせい}は', 'どんな', '{人|ひと}', 'ですか。'], ro: 'Yamada-sensei wa donna hito desu ka.' },
        { vi: 'Thời tiết hôm nay không đẹp.', chips: ['{今日|きょう}の', '{天気|てんき}は', 'よくないです。', 'いくないです。'], answer: ['{今日|きょう}の', '{天気|てんき}は', 'よくないです。'], ro: 'Kyō no tenki wa yokunai desu.' },
        { vi: 'Tiếng Nhật khó. Nhưng thú vị.', chips: ['{日本語|にほんご}は', 'むずかしいです。', 'でも、', 'おもしろいです。', 'と'], answer: ['{日本語|にほんご}は', 'むずかしいです。', 'でも、', 'おもしろいです。'], ro: 'Nihongo wa muzukashii desu. Demo, omoshiroi desu.' },
        { vi: 'Tôi đã mua giày mới.', chips: ['{新|あたら}しい', 'くつを', '{買|か}いました。', 'な'], answer: ['{新|あたら}しい', 'くつを', '{買|か}いました。'], ro: 'Atarashii kutsu o kaimashita.' },
        { vi: 'Thư viện này rất yên tĩnh.', chips: ['このとしょかんは', 'とても', 'しずかです。', 'あまり'], answer: ['このとしょかんは', 'とても', 'しずかです。'], ro: 'Kono toshokan wa totemo shizuka desu.' },
        { vi: 'Ngày mai tôi không rảnh.', chips: ['あしたは', 'ひま', 'じゃありません。', 'くないです。'], answer: ['あしたは', 'ひま', 'じゃありません。'], ro: 'Ashita wa hima ja arimasen.' },
        { vi: 'Cuộc sống ở Nhật thế nào?', chips: ['{日本|にほん}の', 'せいかつは', 'どう', 'ですか。', 'どんな'], answer: ['{日本|にほん}の', 'せいかつは', 'どう', 'ですか。'], ro: 'Nihon no seikatsu wa dō desu ka.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b8-np-dien',
      title: 'Điền な hoặc từ còn thiếu (な・くない・じゃ・が・とても・あまり・どんな…)',
      kind: 'fill',
      items: [
        { q: 'しずか ___ へやです。', answers: ['な'], why: 'しずか là tính từ な, đứng trước danh từ → な.' },
        { q: 'このかばんは高 ___ です。（không đắt）', answers: ['くない'], why: '{高|たか}い → bỏ い + くない.' },
        { q: 'わたしのへやはきれい ___ ありません。（không sạch）', answers: ['じゃ', 'では'], why: 'きれい là tính từ な → じゃ／では ありません.' },
        { q: '{今日|きょう}は ___ さむくないです。（không … lắm）', answers: ['あまり'], why: 'Phủ định + "lắm" → あまり.' },
        { q: '{今日|きょう}の{天気|てんき}は ___ くないです。（いい → phủ định）', answers: ['よ'], why: 'いい → よくない.' },
        { q: '{高|たか}いです ___、おいしいです。（nhưng）', answers: ['が'], why: 'Nối hai vế ngược chiều trong một câu → が.' },
        { q: 'ハノイは ___ まちですか。——にぎやかなまちです。', answers: ['どんな'], why: 'Ngay sau là danh từ まち → どんな.' },
        { q: 'しけんは ___ ですか。——むずかしいです。', answers: ['どう'], why: 'Hỏi cảm nhận, ngay sau là ですか → どう.' },
        { q: 'この{店|みせ}は{安|やす}いです。___、おいしいです。（và）', answers: ['そして'], why: 'Hai ý cùng chiều → そして.' },
        { q: 'ゆうめい ___ {人|ひと}です。', answers: ['な'], why: 'ゆうめい là tính từ な dù tận cùng là い.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Phòng này không yên tĩnh":', options: ['このへやはしずかくないです。', 'このへやはしずかじゃありません。', 'このへやはしずかないです。', 'このへやはしずかなじゃありません。'], correct: 1, why: 'しずか là tính từ な → じゃありません. くない chỉ dùng cho tính từ い; な chỉ đứng trước danh từ.' },
        { q: '"Tôi đã mua cái ô đỏ":', options: ['あかいなかさを{買|か}いました。', 'あかいのかさを{買|か}いました。', 'かさあかいを{買|か}いました。', 'あかいかさを{買|か}いました。'], correct: 3, why: 'Tính từ い đứng thẳng trước danh từ, không thêm な hay の, và đứng **trước** danh từ.' },
        { q: '"Món này không cay lắm":', options: ['このりょうりはあまりからくないです。', 'このりょうりはあまりからいです。', 'このりょうりはとてもからくないです。', 'このりょうりはあまりからいじゃありません。'], correct: 0, why: 'あまり + くない. あまりからい thiếu phủ định; とても không dùng để nói "không … lắm"; からい là tính từ い nên không đi với じゃありません.' },
        { q: 'Bạn hỏi về **tính cách** của anh trai Lan:', options: ['おにいさんはだれですか。', 'おにいさんはどう{人|ひと}ですか。', 'おにいさんはどんな{人|ひと}ですか。', 'おにいさんはどこの{人|ひと}ですか。'], correct: 2, why: 'どんな{人|ひと} = người thế nào. だれ hỏi là ai, どこの{人|ひと} hỏi quê ở đâu, どう không đứng trước danh từ.' },
        { q: '"Hoa anh đào đẹp":', options: ['さくらはきれいです。', 'さくらはきれいなです。', 'さくらはきれくてです。', 'さくらはきれいがです。'], correct: 0, why: 'Trước です không có な. Hai dạng còn lại không tồn tại.' },
        { q: 'Câu nào nghe như **khen** cửa hàng?', options: ['おいしいですが、とおいです。', 'とおいですが、おいしいです。', 'おいしいですが、{高|たか}いです。', '{安|やす}いですが、おいしくないです。'], correct: 1, why: 'Ý đứng sau が là ý chính. "Xa nhưng ngon" là khen; ba câu còn lại kết bằng điều chưa hay.' },
        { q: 'Câu nào **SAI**?', options: ['これは{新|あたら}しい{本|ほん}です。', 'これはゆうめいな{本|ほん}です。', 'これは{新|あたら}しいな{本|ほん}です。', 'これはいい{本|ほん}です。'], correct: 2, why: '{新|あたら}しい là tính từ い nên không thêm な. ゆうめい là tính từ な nên có な.' },
        { q: '「{日本|にほん}の{食|た}べものはどうですか。」 Câu đáp tự nhiên nhất:', options: ['はい、{日本|にほん}の{食|た}べものです。', 'いいえ、どうです。', 'はい、{食|た}べます。', 'おいしいですが、{高|たか}いです。'], correct: 3, why: 'どうですか hỏi cảm nhận → trả lời bằng nhận xét. Câu có từ để hỏi không mở đầu bằng はい／いいえ.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b8-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 大・小・高・安・新・古・長・山・川・天',
  goal: 'Đọc được các tính từ viết bằng chữ Hán (大きい, 小さい, 高い, 安い, 新しい, 古い, 長い) và 山, 川, 天気; viết tay 8 chữ ✍.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Ba cặp trái nghĩa**: 大 (to) ↔ 小 (nhỏ) · 高 (đắt, cao) ↔ 安 (rẻ) · 新 (mới) ↔ 古 (cũ). Thêm 長 (dài).',
        '**Thiên nhiên**: {山|やま} (núi) · {川|かわ} (sông) · 天 (trời).',
        'Phần đuôi viết hiragana khác nhau: 大**きい**, 小**さい**, 新**しい**, còn 高**い**, 安**い**, 古**い**, 長**い** chỉ có い. Khi phủ định, chữ Hán đứng yên, chỉ đuôi đổi: 高**くない**.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 8 (✍ = nên viết thuộc · 👁 = nhìn nhận ra là đủ)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['大', 'ĐẠI', 'ダイ', 'おお(きい)', 'to, lớn', '{大|おお}きい · {大学|だいがく} (đại học)', '✍'],
        ['小', 'TIỂU', 'ショウ', 'ちい(さい)', 'nhỏ', '{小|ちい}さい · {小学校|しょうがっこう} (trường tiểu học)', '✍'],
        ['高', 'CAO', 'コウ', 'たか(い)', 'cao; đắt', '{高|たか}い · {高校|こうこう} (trường cấp 3)', '✍'],
        ['安', 'AN', 'アン', 'やす(い)', 'rẻ; yên', '{安|やす}い · {安全|あんぜん} (an toàn)', '✍'],
        ['新', 'TÂN', 'シン', 'あたら(しい)', 'mới', '{新|あたら}しい · {新聞|しんぶん} (báo)', '👁'],
        ['古', 'CỔ', 'コ', 'ふる(い)', 'cũ, cổ', '{古|ふる}い · {中古|ちゅうこ} (đồ cũ)', '✍'],
        ['長', 'TRƯỜNG · TRƯỞNG', 'チョウ', 'なが(い)', 'dài; người đứng đầu', '{長|なが}い · {店長|てんちょう} (quản lý cửa hàng)', '👁'],
        ['山', 'SƠN', 'サン', 'やま', 'núi', '{山|やま} · ふじ{山|さん}', '✍'],
        ['川', 'XUYÊN', 'セン', 'かわ', 'sông', '{川|かわ}', '✍'],
        ['天', 'THIÊN', 'テン', 'あめ・あま', 'trời', '{天気|てんき} (thời tiết)', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**大**: người dang rộng tay chân → **to**.',
        '**小**: một vạch ở giữa, hai chấm nhỏ hai bên → **nhỏ**.',
        '**高**: toà lầu nhiều tầng có mái → **cao**.',
        '**安**: người phụ nữ {女|おんな} dưới mái nhà 宀 → **yên** ổn; giá dễ chịu → **rẻ**.',
        '**新**: 立 (đứng) + 木 (cây) + 斤 (rìu) → vừa đốn cây xong, gỗ còn **mới**.',
        '**古**: 十 (mười) + 口 (miệng) → chuyện truyền qua mười đời → **cổ**.',
        '**長**: hình ông lão tóc **dài** → dài, cũng là người đứng đầu.',
        '**{山|やま}**: ba đỉnh **núi**. **{川|かわ}**: ba dòng nước chảy thành **sông**.',
        '**天**: một nét ngang phía trên người 大 → **trời** ở trên đầu.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{新|あたら}しい** đọc あ**たら**しい. Nhưng {新聞|しんぶん} đọc **しん**ぶん.',
        '**{大|おお}きい** đọc **おお**きい (hai nhịp o), còn {大学|だいがく} đọc **だい**がく.',
        '**{小|ちい}さい** đọc **ちい**さい, có hai nhịp i. Đọc thiếu thành ~~chisai~~ là sai trường âm.',
        '**ふじ{山|さん}** đọc ふじ**さん**, còn あの{山|やま} đọc あの**やま**.',
        '**天** ↔ **大**: 天 có thêm nét ngang trên cùng, và nét ngang trên dài hơn nét dưới.',
      ],
    },
    {
      t: 'table',
      caption: 'Đọc to theo hàng — khẳng định, phủ định, trước danh từ',
      head: ['Nghĩa', '～い', '～くない', '+ danh từ'],
      rows: [
        ['to', '{大|おお}きいです', '{大|おお}きくないです', '{大|おお}きいへや'],
        ['nhỏ', '{小|ちい}さいです', '{小|ちい}さくないです', '{小|ちい}さいかばん'],
        ['đắt, cao', '{高|たか}いです', '{高|たか}くないです', '{高|たか}い{山|やま}'],
        ['rẻ', '{安|やす}いです', '{安|やす}くないです', '{安|やす}い{店|みせ}'],
        ['mới', '{新|あたら}しいです', '{新|あたら}しくないです', '{新|あたら}しい{本|ほん}'],
        ['cũ', '{古|ふる}いです', '{古|ふる}くないです', '{古|ふる}いまち'],
        ['dài', '{長|なが}いです', '{長|なが}くないです', '{長|なが}い{川|かわ}'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b8-kj-doc',
      title: 'Đọc to — tính từ và thiên nhiên',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 新しい (あたらしい), 大きい (おおきい) ↔ 大学 (だいがく), 山 (やま) ↔ ふじ山 (ふじさん).',
      items: [
        { text: '{大|おお}きいまちです。', ro: 'Ōkii machi desu.', vi: 'Là thành phố lớn.' },
        { text: 'このくつは{小|ちい}さいです。', ro: 'Kono kutsu wa chiisai desu.', vi: 'Đôi giày này nhỏ.' },
        { text: '{高|たか}い{山|やま}ですね。', ro: 'Takai yama desu ne.', vi: 'Ngọn núi cao nhỉ.' },
        { text: '{安|やす}い{店|みせ}で{買|か}いました。', ro: 'Yasui mise de kaimashita.', vi: 'Tôi đã mua ở cửa hàng rẻ.' },
        { text: '{新|あたら}しい{本|ほん}を{読|よ}みます。', ro: 'Atarashii hon o yomimasu.', vi: 'Tôi đọc quyển sách mới.' },
        { text: 'この{車|くるま}は{古|ふる}いです。', ro: 'Kono kuruma wa furui desu.', vi: 'Chiếc xe này cũ.' },
        { text: '{長|なが}い{川|かわ}です。', ro: 'Nagai kawa desu.', vi: 'Là con sông dài.' },
        { text: '{今日|きょう}はいい{天気|てんき}です。', ro: 'Kyō wa ii tenki desu.', vi: 'Hôm nay thời tiết đẹp.' },
        { text: 'ふじ{山|さん}は{日本|にほん}の{山|やま}です。', ro: 'Fujisan wa Nihon no yama desu.', vi: 'Núi Phú Sĩ là núi của Nhật Bản.' },
        { text: 'この{店|みせ}は{高|たか}くないです。', ro: 'Kono mise wa takakunai desu.', vi: 'Cửa hàng này không đắt.' },
        { text: '{大学|だいがく}は{大|おお}きいです。', ro: 'Daigaku wa ōkii desu.', vi: 'Trường đại học lớn.' },
        { text: '{川|かわ}の{水|みず}はつめたいです。', ro: 'Kawa no mizu wa tsumetai desu.', vi: 'Nước sông lạnh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**新しい**', options: ['あらたしい', 'あたらしい', 'しんしい', 'あたしい'], correct: 1, why: '新しい = あたらしい (mới). Đảo ら và た là lỗi hay gặp; しん là âm On, dùng trong 新聞.' },
        { q: '**大きい**', options: ['おきい', 'だいきい', 'おおきい', 'ちいさい'], correct: 2, why: '大きい = おおきい, hai nhịp お. だい dùng trong 大学; ちいさい là 小さい.' },
        { q: '**安い**', options: ['やすい', 'たかい', 'あんい', 'やさしい'], correct: 0, why: '安い = やすい (rẻ). たかい là 高い; やさしい là hiền, dễ.' },
        { q: '**古い**', options: ['くるい', 'ふろい', 'こい', 'ふるい'], correct: 3, why: '古い = ふるい (cũ). こ là âm On, chỉ dùng trong từ ghép.' },
        { q: '**長い**', options: ['なかい', 'ながい', 'ちょうい', 'みじかい'], correct: 1, why: '長い = ながい (dài), chú ý が có dấu. みじかい là ngắn, nghĩa ngược lại.' },
        { q: '**天気**', options: ['てんき', 'でんき', 'げんき', 'てんぎ'], correct: 0, why: '天気 = てんき (thời tiết). でんき là 電気 (điện), げんき là 元気 (khoẻ).' },
        { q: '**ふじ山**', options: ['ふじやま', 'ふじざん', 'ふじかわ', 'ふじさん'], correct: 3, why: 'Tên riêng này đọc ふじさん, 山 đọc âm On.' },
        { q: '**川**', options: ['やま', 'かは', 'かわ', 'せん'], correct: 2, why: '川 = かわ (sông). やま là 山; せん là âm On, hầu như không gặp ở N5.' },
      ],
    },
    {
      t: 'write',
      id: 'b8-kj-viet',
      title: 'Tập viết chữ Hán Bài 8',
      note: '8 chữ ✍ viết trước: 大・小・高・安・古・山・川・天. 新 và 長 là 👁, viết thử nếu còn sức. Chú ý 小 viết nét móc ở giữa trước; 山 viết nét sổ giữa trước; 天 nét ngang trên dài hơn nét dưới.',
      chars: ['大', '小', '高', '安', '古', '山', '川', '天', '新', '長'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b8-nghe',
  kind: 'listening',
  title: 'Nghe: cái nào, nơi nào, người thế nào?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: món được chọn nhờ màu, giá, kích cỡ; nơi ở và con người được tả ra sao; phủ định ở cuối câu.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Tiếng Nhật để **phủ định ở cuối câu**. Nghe thấy **あまり** là biết trước cuối câu sẽ có **ない**.',
        'Sau **でも** và **が** thường là ý quyết định câu trả lời.',
        'Bẫy của bài: mỗi món có hai điểm (màu, giá, cỡ). Kẻ một bảng nhỏ rồi gạch dần.',
      ],
    },
    {
      t: 'listen',
      id: 'b8-nghe-1',
      title: 'Bài nghe 1 — Lan mua áo nào? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Lan mua áo len **màu gì**?". Kẻ bảng: đỏ – trắng – đen, giá, cỡ.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'ランさん、このあかいセーターはどうですか。', ro: 'Ran-san, kono akai sētā wa dō desu ka.', vi: 'Lan ơi, áo len đỏ này thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: 'きれいですね。でも、すこし{高|たか}いです。', ro: 'Kirei desu ne. Demo, sukoshi takai desu.', vi: 'Đẹp nhỉ. Nhưng hơi đắt.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、そのしろいセーターは？{安|やす}いですよ。', ro: 'Ja, sono shiroi sētā wa? Yasui desu yo.', vi: 'Vậy áo len trắng đó? Rẻ đấy.' },
        { who: 'ラン', voice: 'ja-nu', text: 'しろいセーターはちょっと{大|おお}きいですね。', ro: 'Shiroi sētā wa chotto ōkii desu ne.', vi: 'Áo trắng thì hơi rộng nhỉ.' },
        { who: 'キム', voice: 'ja-nu', text: 'くろいセーターも{安|やす}いです。そして、あまり{大|おお}きくないですよ。', ro: 'Kuroi sētā mo yasui desu. Soshite, amari ōkikunai desu yo.', vi: 'Áo đen cũng rẻ. Và không rộng lắm đâu.' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。じゃ、くろいセーターを{買|か}います。', ro: 'Ii desu ne. Ja, kuroi sētā o kaimasu.', vi: 'Hay đấy. Vậy mình mua áo đen.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Lan mua áo len màu gì?', options: ['Màu đỏ', 'Màu đen', 'Màu trắng', 'Màu xanh'], correct: 1, why: 'くろいセーターを{買|か}います. Đỏ thì đắt, trắng thì rộng, xanh không được nhắc tới.' },
        { q: 'Vì sao Lan không mua áo **đỏ**?', options: ['Vì hơi rộng', 'Vì không đẹp', 'Vì hơi đắt', 'Vì hơi cũ'], correct: 2, why: 'きれいですね。でも、すこし{高|たか}いです. Lan khen đẹp; rộng là áo trắng; cũ không được nhắc tới.' },
        { q: 'Áo **trắng** thế nào?', options: ['Đắt và hơi rộng', 'Rẻ nhưng hơi nhỏ', 'Đẹp nhưng hơi đắt', 'Rẻ nhưng hơi rộng'], correct: 3, why: 'Kim nói {安|やす}いですよ, Lan nói ちょっと{大|おお}きいですね. "Đẹp nhưng đắt" là áo đỏ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b8-nghe-2',
      title: 'Bài nghe 2 — Phòng mới của Tanaka (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Phòng mới của Tanaka **như thế nào**?". Nghe kỹ câu nào có **ない**.',
      lines: [
        { who: 'マイク', voice: 'ja-nam', text: 'たなかさん、{新|あたら}しいへやはどうですか。', ro: 'Tanaka-san, atarashii heya wa dō desu ka.', vi: 'Anh Tanaka, phòng mới thế nào?' },
        { who: 'たなか', voice: 'ja-nam', text: 'とてもしずかです。', ro: 'Totemo shizuka desu.', vi: 'Rất yên tĩnh.' },
        { who: 'マイク', voice: 'ja-nam', text: 'えきはちかいですか。', ro: 'Eki wa chikai desu ka.', vi: 'Ga có gần không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'えきはあまりちかくないです。でも、スーパーはとてもちかいです。', ro: 'Eki wa amari chikakunai desu. Demo, sūpā wa totemo chikai desu.', vi: 'Ga không gần lắm. Nhưng siêu thị rất gần.' },
        { who: 'マイク', voice: 'ja-nam', text: 'へやは{大|おお}きいですか。', ro: 'Heya wa ōkii desu ka.', vi: 'Phòng có rộng không?' },
        { who: 'たなか', voice: 'ja-nam', text: 'いいえ、{小|ちい}さいです。でも、{安|やす}いですよ。', ro: 'Iie, chiisai desu. Demo, yasui desu yo.', vi: 'Không, nhỏ. Nhưng rẻ lắm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Nơi nào **rất gần** phòng của Tanaka?', options: ['Nhà ga', 'Trường học', 'Bưu điện', 'Siêu thị'], correct: 3, why: 'スーパーはとてもちかいです. Ga thì あまりちかくないです; trường và bưu điện không được nhắc tới.' },
        { q: 'Phòng của Tanaka thế nào?', options: ['Rộng, rẻ, yên tĩnh', 'Nhỏ, rẻ, yên tĩnh', 'Nhỏ, đắt, yên tĩnh', 'Nhỏ, rẻ, ồn ào'], correct: 1, why: 'しずかです, {小|ちい}さいです, {安|やす}いですよ. Mike hỏi {大|おお}きいですか và Tanaka nói いいえ.' },
        { q: 'Điều gì Tanaka **chưa** ưng ý lắm?', options: ['Siêu thị hơi xa', 'Tiền phòng hơi đắt', 'Nhà ga hơi xa', 'Phòng hơi ồn'], correct: 2, why: 'えきはあまりちかくないです. Siêu thị rất gần, phòng rẻ và yên tĩnh.' },
      ],
    },
    {
      t: 'listen',
      id: 'b8-nghe-3',
      title: 'Bài nghe 3 — Anh chị của Lan (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Anh trai và chị gái của Lan là người thế nào?". Ghi riêng hai cột **あに** và **あね**.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'ランさんのおにいさんはどんな{人|ひと}ですか。', ro: 'Ran-san no oniisan wa donna hito desu ka.', vi: 'Anh trai Lan là người thế nào?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あにはとてもおもしろい{人|ひと}です。', ro: 'Ani wa totemo omoshiroi hito desu.', vi: 'Anh mình là người rất hài hước.' },
        { who: 'キム', voice: 'ja-nu', text: 'おしごとは？', ro: 'Oshigoto wa?', vi: 'Anh ấy làm gì?' },
        { who: 'ラン', voice: 'ja-nu', text: 'いしゃです。{毎日|まいにち}いそがしいです。', ro: 'Isha desu. Mainichi isogashii desu.', vi: 'Là bác sĩ. Ngày nào cũng bận.' },
        { who: 'キム', voice: 'ja-nu', text: 'そうですか。おねえさんは？', ro: 'Sō desu ka. Onēsan wa?', vi: 'Vậy à. Còn chị bạn?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あねはしずかな{人|ひと}です。でも、とてもしんせつです。えいごの{先生|せんせい}です。', ro: 'Ane wa shizuka na hito desu. Demo, totemo shinsetsu desu. Eigo no sensei desu.', vi: 'Chị mình là người ít nói. Nhưng rất tốt bụng. Chị là giáo viên tiếng Anh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Anh trai của Lan là người thế nào?', options: ['Ít nói', 'Nghiêm khắc', 'Rảnh rỗi', 'Hài hước'], correct: 3, why: 'あにはとてもおもしろい{人|ひと}です. Ít nói là chị gái; anh bận mỗi ngày nên không rảnh.' },
        { q: 'Chị gái của Lan làm nghề gì?', options: ['Bác sĩ', 'Nhân viên cửa hàng', 'Giáo viên', 'Sinh viên'], correct: 2, why: 'えいごの{先生|せんせい}です. Bác sĩ là anh trai.' },
        { q: 'Câu nào **đúng** về chị gái của Lan?', options: ['Ít nói nhưng tốt bụng', 'Hài hước nhưng rất bận', 'Ít nói và không tốt bụng', 'Tốt bụng và nói nhiều'], correct: 0, why: 'しずかな{人|ひと}です。でも、とてもしんせつです. "Hài hước, bận" là anh trai.' },
      ],
    },
    {
      t: 'listen',
      id: 'b8-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn muốn biết bạn mình thấy món phở thế nào. **Tình huống B**: áo đẹp nhưng giá cao hơn bạn nghĩ, bạn nói khéo với người bán.',
      lines: [
        { who: 'A-1', voice: 'ja-nam', text: 'フォーはどうですか。', ro: 'Fō wa dō desu ka.', vi: 'Phở thế nào?' },
        { who: 'A-2', voice: 'ja-nam', text: 'フォーはどこですか。', ro: 'Fō wa doko desu ka.', vi: 'Phở ở đâu?' },
        { who: 'A-3', voice: 'ja-nam', text: 'フォーはいくらですか。', ro: 'Fō wa ikura desu ka.', vi: 'Phở bao nhiêu tiền?' },
        { who: 'B-1', voice: 'ja-nu', text: 'とても{安|やす}いですね。', ro: 'Totemo yasui desu ne.', vi: 'Rẻ quá nhỉ.' },
        { who: 'B-2', voice: 'ja-nu', text: 'ちょっと{高|たか}いですね。', ro: 'Chotto takai desu ne.', vi: 'Hơi đắt nhỉ.' },
        { who: 'B-3', voice: 'ja-nu', text: 'あまり{高|たか}くないですね。', ro: 'Amari takakunai desu ne.', vi: 'Không đắt lắm nhỉ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (hỏi cảm nhận về món phở) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Hỏi cảm nhận → どうですか. どこ hỏi chỗ, いくら hỏi giá.' },
        { q: 'Tình huống B (giá hơi cao) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 1, why: 'Chê khéo → ちょっと{高|たか}いですね. Hai câu kia đều nói là rẻ, không đắt.' },
      ],
    },
    {
      t: 'listen',
      id: 'b8-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: '{日本|にほん}のせいかつはどうですか。', ro: 'Nihon no seikatsu wa dō desu ka.', vi: 'Cuộc sống ở Nhật thế nào?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'このラーメンはからいですか。', ro: 'Kono rāmen wa karai desu ka.', vi: 'Mì này có cay không?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'やまだ{先生|せんせい}はどんな{人|ひと}ですか。', ro: 'Yamada-sensei wa donna hito desu ka.', vi: 'Cô Yamada là người thế nào?' },
        { who: 'Câu 4', voice: 'ja-nam', text: 'どようびはひまですか。', ro: 'Doyōbi wa hima desu ka.', vi: 'Thứ Bảy bạn rảnh không?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: {日本|にほん}のせいかつはどうですか。', options: ['はい、{日本|にほん}のせいかつです。', 'いそがしいですが、たのしいです。', '{日本|にほん}へ{行|い}きました。'], correct: 1, why: 'どうですか hỏi cảm nhận → trả lời bằng tính từ. Câu có từ để hỏi không đáp はい.' },
        { q: 'Câu 2: このラーメンはからいですか。', options: ['いいえ、とてもからいです。', 'はい、あまりからいです。', 'いいえ、あまりからくないです。'], correct: 2, why: 'いいえ phải đi với phủ định; あまり cũng phải đi với phủ định. Hai câu kia tự mâu thuẫn.' },
        { q: 'Câu 3: やまだ{先生|せんせい}はどんな{人|ひと}ですか。', options: ['やさしい{人|ひと}です。', 'あの{人|ひと}です。', 'じむしょです。'], correct: 0, why: 'どんな{人|ひと} hỏi tính cách. あの{人|ひと} trả lời "ai, người nào"; じむしょ trả lời "ở đâu".' },
        { q: 'Câu 4: どようびはひまですか。', options: ['はい、ひまじゃありません。', 'すみません、いそがしいです。', 'どようびはにぎやかです。'], correct: 1, why: 'Không rảnh → nói bận. はい không đi với じゃありません trong câu này; にぎやか tả nơi chốn nhộn nhịp.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b8-noi',
  kind: 'speaking',
  title: 'Nói: tả quê mình, căn phòng và bạn bè',
  goal: 'Đọc trôi 12 câu mẫu có tính từ, rồi tự tả thành phố, phòng ở, người thân và cảm nhận về việc học.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: trường âm trong **おお**きい, **ちい**さい, おい**しい**, きれ**い**; đuôi **-kunai desu** nói liền một hơi.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": quê của bạn.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b8-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 8',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Hai chữ い liền nhau (おいしい, 新しい) phải đủ hai nhịp i.',
      items: [
        { text: 'とてもおいしいです。', ipa: 'totemo oishii desu', vi: 'Rất ngon.' },
        { text: 'ちょっと{高|たか}いですね。', ipa: 'chotto takai desu ne', vi: 'Hơi đắt nhỉ.' },
        { text: 'あまり{大|おお}きくないです。', ipa: 'amari ōkikunai desu', vi: 'Không to lắm.' },
        { text: 'どんなまちですか。', ipa: 'donna machi desu ka', vi: 'Là thành phố như thế nào?' },
        { text: '{日本語|にほんご}はどうですか。', ipa: 'nihongo wa dō desu ka', vi: 'Tiếng Nhật thế nào?' },
        { text: '{今日|きょう}はいい{天気|てんき}ですね。', ipa: 'kyō wa ii tenki desu ne', vi: 'Hôm nay thời tiết đẹp nhỉ.' },
        { text: 'とてもきれいなまちです。', ipa: 'totemo kirei na machi desu', vi: 'Là thành phố rất đẹp.' },
        { text: 'わたしのへやはしずかじゃありません。', ipa: 'watashi no heya wa shizuka ja arimasen', vi: 'Phòng tôi không yên tĩnh.' },
        { text: 'むずかしいですが、おもしろいです。', ipa: 'muzukashii desu ga, omoshiroi desu', vi: 'Khó nhưng thú vị.' },
        { text: 'あのしろいかばんをください。', ipa: 'ano shiroi kaban o kudasai', vi: 'Cho tôi cái cặp trắng kia.' },
        { text: 'りょうは{新|あたら}しいです。そして、とてもべんりです。', ipa: 'ryō wa atarashii desu Soshite, totemo benri desu', vi: 'Ký túc xá mới. Và rất tiện.' },
        { text: 'キムさんはしんせつな{人|ひと}です。', ipa: 'kimu san wa shinsetsu na hito desu', vi: 'Kim là người tốt bụng.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**おおきい** đọc đủ **o-o-ki-i** (4 nhịp). Đọc ~~oki~~ là người nghe không nhận ra.',
        '**おいしい**: o-i-**shi-i**. Nuốt i cuối thành ~~oishi~~ là lỗi rất phổ biến.',
        '**きれい** thường nghe thành ki-re-**e** (kéo dài e). Dù đọc kiểu nào cũng phải đủ ba nhịp, đừng nói gọn thành ~~kire~~.',
        '**つめたい**, **あつい**: つ là **tsu**, đầu lưỡi chạm rồi bật ra, không đọc thành "chu" hay "xu".',
        '**ゆうめい** đọc **yū-mē**, cả hai âm đều dài.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về quê của bạn',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'ハノイはどんなまちですか。', ro: 'Hanoi wa donna machi desu ka.', vi: 'Hà Nội là thành phố thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{大|おお}きいまちです。そして、とてもにぎやかです。', ro: 'Ōkii machi desu. Soshite, totemo nigiyaka desu.', vi: 'Là thành phố lớn. Và rất nhộn nhịp ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{天気|てんき}はどうですか。', ro: 'Tenki wa dō desu ka.', vi: 'Thời tiết thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{7月|しちがつ}はとてもあついです。{1月|いちがつ}はすこしさむいです。', ro: 'Shichigatsu wa totemo atsui desu. Ichigatsu wa sukoshi samui desu.', vi: 'Tháng 7 rất nóng. Tháng 1 hơi lạnh ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{食|た}べものはどうですか。', ro: 'Tabemono wa dō desu ka.', vi: 'Đồ ăn thì sao?' },
        { who: 'Thí sinh', role: 'candidate', text: '{安|やす}いです。そして、おいしいです。', ro: 'Yasui desu. Soshite, oishii desu.', vi: 'Rẻ và ngon ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{日本語|にほんご}のべんきょうはたのしいですか。', ro: 'Nihongo no benkyō wa tanoshii desu ka.', vi: 'Học tiếng Nhật có vui không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい。むずかしいですが、とてもたのしいです。', ro: 'Hai. Muzukashii desu ga, totemo tanoshii desu.', vi: 'Có ạ. Khó nhưng rất vui ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **どんな N** → trả lời **[tính từ] N です** rồi thêm **そして、…**. Hai câu là vừa đủ.',
        'Hỏi **どうですか** → một điểm hay + một điểm chưa hay, nối bằng **が** hoặc **でも**. Để điều mình muốn nhấn ở **sau**.',
        'Chưa chắc tính từ thuộc nhóm nào thì nói câu **N は A です**: hai nhóm giống nhau, khỏi sợ sai な.',
        'Khen người: やさしい, しんせつ, おもしろい, {元気|げんき}. Tránh わるい khi nói về người.',
      ],
    },
    {
      t: 'speak',
      id: 'b8-noi-ghi-am',
      part: '1',
      questions: [
        'あなたの まちは どんな まち ですか。',
        'きょうの てんきは どうですか。',
        'にほんごの べんきょうは どうですか。',
        'おかあさんは どんな ひと ですか。',
        'あなたの へやは おおきい ですか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b8-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 8 — dịch, chia tính từ, ghép câu, đọc hiểu',
  goal: 'Tự viết câu tả người, vật, nơi chốn với đúng dạng khẳng định, phủ định và trước danh từ; đọc hiểu bài giới thiệu quê hương.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ kana hay chữ Hán đều được; くないです và くありません đều đúng).',
        '**Trắc nghiệm** 12 câu: nhóm い／な, phủ định, とても／あまり, どう／どんな, そして／が.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Thành phố của tôi" của Lan.',
      ],
    },
    {
      t: 'quiz',
      id: 'b8-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N は A です · A くないです ／ A じゃありません · A + N · とても ／ あまり · どうですか ／ どんな N · そして ／ ～が',
      items: [
        { q: 'Phòng này rộng. (dùng 大きい)', answers: ans('このへやは{大|おお}きいです。'), hint: 'へや, 大きい' },
        { q: 'Cái cặp này không đắt.', answers: ans('このかばんは{高|たか}くないです。'), hint: 'かばん, 高い → 高くない' },
        { q: 'Phòng tôi không yên tĩnh.', answers: ans('わたしのへやはしずかじゃありません。'), hint: 'へや, しずか' },
        { q: 'Đà Nẵng là thành phố đẹp.', answers: ans('ダナンはきれいなまちです。'), hint: 'ダナン, きれい, まち', why: 'きれい là tính từ な → きれい**な**まち.' },
        { q: 'Hôm nay rất nóng.', answers: ans('{今日|きょう}はとてもあついです。'), hint: '今日, とても, あつい' },
        { q: 'Món này không cay lắm.', answers: ans('このりょうりはあまりからくないです。', 'この{食|た}べものはあまりからくないです。'), hint: 'りょうり, あまり, からい', why: 'あまり phải đi với phủ định.' },
        { q: 'Tiếng Nhật khó nhưng thú vị.', answers: ans('{日本語|にほんご}はむずかしいですが、おもしろいです。', '{日本語|にほんご}はむずかしいです。でも、おもしろいです。'), hint: '日本語, むずかしい, おもしろい' },
        { q: 'Cô Yamada là người thế nào?', answers: ans('やまだ{先生|せんせい}はどんな{人|ひと}ですか。'), hint: 'やまだ先生, どんな, 人' },
        { q: 'Cuộc sống ở Nhật thế nào?', answers: ans('{日本|にほん}のせいかつはどうですか。'), hint: '日本, せいかつ, どう' },
        { q: 'Tôi đã mua giày mới.', answers: ans('{新|あたら}しいくつを{買|か}いました。', 'わたしは{新|あたら}しいくつを{買|か}いました。'), hint: '新しい, くつ, 買いました' },
        { q: 'Cho tôi cái áo sơ mi trắng đó.', answers: ans('そのしろいシャツをください。', 'しろいそのシャツをください。'), hint: 'その, しろい, シャツ' },
        { q: 'Cửa hàng này rẻ. Và ngon.', answers: ans('この{店|みせ}は{安|やす}いです。そして、おいしいです。'), hint: '店, 安い, そして, おいしい' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-bt-chon',
      title: 'Chọn dạng đúng',
      items: [
        { q: 'にぎやか ___ まちです。', options: ['thêm い', 'thêm の', 'không thêm gì', 'thêm な'], correct: 3, why: 'にぎやか là tính từ な → にぎやかなまち. の chỉ nối danh từ với danh từ.' },
        { q: '{新|あたら}しい ___ じてんしゃを{買|か}いました。', options: ['không thêm gì', 'thêm な', 'thêm の', 'thêm が'], correct: 0, why: 'Tính từ い đứng thẳng trước danh từ.' },
        { q: '"Không vui":', options: ['たのしいじゃありません', 'たのしいないです', 'たのしくないです', 'たのしじゃありません'], correct: 2, why: 'たのしい là tính từ い: bỏ い + くないです.' },
        { q: '"Phòng không sạch": へやは ___。', options: ['きれいくないです', 'きれいじゃありません', 'きれくないです', 'きれいなじゃありません'], correct: 1, why: 'きれい là tính từ な → じゃありません. Hai dạng có くない là lỗi do tưởng きれい thuộc nhóm い.' },
        { q: 'Phủ định của **いいです**:', options: ['いくないです', 'いいじゃありません', 'よくないです', 'わるくないです'], correct: 2, why: 'いい → よくないです. わるくないです là phủ định của わるい, nghĩa là "không tệ".' },
        { q: 'このえいがは ___ おもしろくないです。', options: ['あまり', 'とても', 'すこし', 'そして'], correct: 0, why: 'Có phủ định và mang ý "không … lắm" → あまり. とても, すこし đi với khẳng định; そして là từ nối.' },
        { q: '「___ {店|みせ}ですか。」「{安|やす}い{店|みせ}です。」', options: ['どう', 'どんな', 'どこ', 'いくら'], correct: 1, why: 'Ngay sau là danh từ {店|みせ} và câu trả lời tả cửa hàng → どんな. どこ, いくら đứng trước ですか.' },
        { q: 'このへやはしずかです。___、きれいです。', options: ['でも', 'あまり', 'どんな', 'そして'], correct: 3, why: 'Hai ý khen cùng chiều → そして. でも dùng khi ngược ý.' },
        { q: 'アルバイトはたいへんです ___、たのしいです。', options: ['が', 'と', 'の', 'を'], correct: 0, why: '"Nhưng" nối hai vế → が. と chỉ nối danh từ.' },
        { q: '"Nước này lạnh": この{水|みず}は ___ です。', options: ['さむい', 'すずしい', 'つめたい', 'しずか'], correct: 2, why: 'Đồ uống lạnh → つめたい. さむい và すずしい (mát) dùng cho thời tiết; しずか là yên tĩnh.' },
        { q: '「この{本|ほん}はむずかしいですか。」「いいえ、___。」', options: ['むずかしいです', 'むずかしくないです', 'そうです', 'むずかしいじゃありません'], correct: 1, why: 'いいえ đi với phủ định. むずかしい là tính từ い nên dùng くないです.' },
        { q: '"Ngọn núi cao kia":', options: ['{山|やま}{高|たか}いあの', 'あの{山|やま}{高|たか}い', '{高|たか}いなあの{山|やま}', 'あの{高|たか}い{山|やま}'], correct: 3, why: 'Thứ tự: あの + tính từ + danh từ. Để {高|たか}い sau {山|やま} là theo thứ tự tiếng Việt. Tính từ い không có な, và あの đứng ngoài cùng.' },
      ],
    },
    {
      t: 'build',
      id: 'b8-bt-ghep',
      title: 'Ghép câu — tả người, vật, nơi chốn',
      items: [
        { vi: 'Kim là người rất tốt bụng.', chips: ['キムさんは', 'とても', 'しんせつ', 'な', '{人|ひと}です。', 'の'], answer: ['キムさんは', 'とても', 'しんせつ', 'な', '{人|ひと}です。'], ro: 'Kimu-san wa totemo shinsetsu na hito desu.' },
        { vi: 'Biển không lạnh lắm.', chips: ['うみは', 'あまり', 'つめたくないです。', 'さむくないです。'], answer: ['うみは', 'あまり', 'つめたくないです。'], ro: 'Umi wa amari tsumetakunai desu.' },
        { vi: 'Đây là quyển từ điển cũ của tôi.', chips: ['これは', 'わたしの', '{古|ふる}い', 'じしょです。', 'な'], answer: ['これは', 'わたしの', '{古|ふる}い', 'じしょです。'], ro: 'Kore wa watashi no furui jisho desu.' },
        { vi: 'Công ty xa nhưng tiện.', chips: ['{会社|かいしゃ}は', 'とおいです', 'が、', 'べんりです。', 'と'], answer: ['{会社|かいしゃ}は', 'とおいです', 'が、', 'べんりです。'], ro: 'Kaisha wa tōi desu ga, benri desu.' },
        { vi: 'Thời tiết ở Việt Nam thế nào?', chips: ['ベトナムの', '{天気|てんき}は', 'どう', 'ですか。', 'どんな'], answer: ['ベトナムの', '{天気|てんき}は', 'どう', 'ですか。'], ro: 'Betonamu no tenki wa dō desu ka.' },
        { vi: 'Hoa đỏ đó rất đẹp.', chips: ['その', 'あかい', '{花|はな}は', 'とても', 'きれいです。', 'な'], answer: ['その', 'あかい', '{花|はな}は', 'とても', 'きれいです。'], ro: 'Sono akai hana wa totemo kirei desu.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — わたしのまち (Thành phố của tôi)',
      intro: 'Lan viết bài giới thiệu quê mình cho bảng tin của lớp. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'わたしのまちはダナンです。ダナンはベトナムの{大|おお}きいまちです。とてもきれいなまちです。うみも{山|やま}もちかいです。' },
        { label: '2', text: '{7月|しちがつ}はとてもあついです。うみはひるにぎやかですが、あさはしずかです。わたしはよく{父|ちち}とうみへ{行|い}きました。ダナンの{食|た}べものは{安|やす}いです。そして、おいしいです。' },
        { label: '3', text: '{今|いま}のまちはとうきょうです。とうきょうはとても{大|おお}きいまちです。{電車|でんしゃ}はべんりですが、{高|たか}いです。わたしのへやはあまり{大|おお}きくないです。でも、{新|あたら}しいです。' },
        { label: '4', text: '{毎日|まいにち}すこしいそがしいですが、{日本|にほん}のせいかつはたのしいです。{先生|せんせい}はやさしいです。{友|とも}だちはみんなしんせつです。みなさんのまちはどんなまちですか。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Quê tôi là Đà Nẵng. Đà Nẵng là thành phố lớn của Việt Nam. Là thành phố rất đẹp. Biển cũng gần, núi cũng gần.',
        '**2**: Tháng 7 rất nóng. Biển buổi trưa thì nhộn nhịp nhưng buổi sáng thì yên tĩnh. Tôi hay đi biển với bố. Đồ ăn ở Đà Nẵng rẻ. Và ngon.',
        '**3**: Thành phố tôi ở bây giờ là Tokyo. Tokyo là thành phố rất lớn. Tàu điện tiện nhưng đắt. Phòng tôi không rộng lắm. Nhưng mới.',
        '**4**: Ngày nào tôi cũng hơi bận nhưng cuộc sống ở Nhật vui. Thầy cô hiền. Bạn bè ai cũng tốt bụng. Thành phố của các bạn là thành phố như thế nào?',
        'Để ý: **{今|いま}のまち** = thành phố hiện giờ (nơi đang sống).',
      ],
    },
    {
      t: 'mcq',
      id: 'b8-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Đà Nẵng được tả thế nào?', options: ['Lớn và rất đẹp', 'Nhỏ và yên tĩnh', 'Cổ và nổi tiếng', 'Lớn nhưng xa biển'], correct: 0, why: '{大|おお}きいまちです, とてもきれいなまちです. Biển thì gần (ちかい); bài không nói cổ hay nổi tiếng.' },
        { q: 'Biển Đà Nẵng lúc nào **yên tĩnh**?', options: ['Buổi trưa', 'Buổi sáng', 'Buổi tối', 'Cả ngày'], correct: 1, why: 'ひるにぎやかですが、あさはしずかです. Buổi tối không được nhắc tới.' },
        { q: 'Lan nói gì về tàu điện ở Tokyo?', options: ['Rẻ và tiện', 'Đắt và bất tiện', 'Tiện nhưng đắt', 'Rẻ nhưng cũ'], correct: 2, why: '{電車|でんしゃ}はべんりですが、{高|たか}いです. "Rẻ" là đồ ăn ở Đà Nẵng.' },
        { q: 'Phòng của Lan ở Tokyo thế nào?', options: ['Rộng rãi và mới', 'Hơi nhỏ và đã cũ', 'Rộng nhưng khá đắt', 'Hơi nhỏ nhưng mới'], correct: 3, why: 'あまり{大|おお}きくないです。でも、{新|あたら}しいです. Giá phòng không được nhắc tới.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Lan thấy cuộc sống ở Nhật chán vì quá bận rộn', 'Lan rảnh nên hay đi biển ở Tokyo với bạn', 'Lan thấy cuộc sống ở Nhật vui dù hơi bận', 'Bạn bè của Lan ở Nhật không tốt bụng lắm'], correct: 2, why: 'すこしいそがしいですが、{日本|にほん}のせいかつはたのしいです. Bạn bè thì みんなしんせつです; đi biển là chuyện ở Đà Nẵng, đi với bố.' },
      ],
    },
  ],
};

export const BAI_8: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
