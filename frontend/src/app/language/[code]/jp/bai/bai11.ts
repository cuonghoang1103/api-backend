/**
 * KHOÁ JP · Bài 11 — Đếm số lượng: ～つ, ～人, ～まい, ～だい, ～本, ～さつ…, N を [số] V,
 * いくつ・何人…, khoảng thời gian, ～に～回, ～だけ (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 3 (số đếm, ～かい) và Bài 10 (あります／います): thêm trợ số từ và chỗ đứng của số.
 *
 * Chữ viết: số đếm viết chữ Hán có furigana ({一|ひと}つ, {二人|ふたり}, {三本|さんぼん});
 * trợ số từ có chữ ngoài N5 viết kana (まい, だい, さつ, かい).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ, vai c) ·
 * すずきさん, てんいん (nam, vai b).
 */
import type { Lesson } from '@/components/sach-hoc/types';

/* ── Đáp án gõ tay ─────────────────────────────────────────────────────────
 * Bộ chấm bỏ dấu câu/khoảng trắng và đổi chữ/số toàn khổ về nửa khổ, nhưng
 * KHÔNG tự đổi chữ Hán ↔ kana. ans() nhận mẫu có furigana {漢字|かな} và sinh
 * mọi tổ hợp gõ Hán hoặc gõ kana cho từng cặp, cộng cách gõ số đếm bằng chữ số (三つ / 3つ).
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
      out.add(b.replace(/[一二三四五六七八九]/g, (c) => String('一二三四五六七八九'.indexOf(c) + 1)));
    }
  }
  return [...out];
}

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b11-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: きってを 五まい ください・ごかぞくは 何人ですか',
  goal: 'Mua đúng số lượng ở quầy, gọi món cho cả nhóm, nói nhà có mấy người và học bao lâu rồi.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 11 — hôm nay học gì',
      items: [
        'Đếm tiếng Nhật = **số + từ chỉ loại**, giống "hai **quyển** sách", "ba **con** mèo" của tiếng Việt.',
        '**～つ** đồ vật nói chung · **～{人|にん}** người · **～まい** vật mỏng · **～だい** máy, xe · **～{本|ほん}** vật dài.',
        '**N を [số] ください** = cho tôi [số] N. Số đứng **sau** を, ngay trước động từ.',
        '**{一週間|いっしゅうかん}に{二|に}かい** = một tuần hai lần · **{三か月|さんかげつ}** = ba tháng.',
        '**～だけ** = chỉ … thôi, đứng **sau** từ nó giới hạn.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 11 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Ở bưu điện', 'Mua tem, bưu thiếp đúng số lượng; hỏi gửi đồ mất bao lâu.', 'きってを{五|ご}まいください, どのくらいかかりますか'],
        ['2. Ở quán ăn', 'Báo số người, gọi món cho cả nhóm.', '{三人|さんにん}です, カレーを{二|ふた}つとラーメンを{一|ひと}つ'],
        ['3. Tanaka hỏi chuyện', 'Kể nhà có mấy người; nói học bao lâu, mấy tiếng một ngày.', '{五人|ごにん}です, {一日|いちにち}に{二時間|にじかん}, ～だけです'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: người Việt đã quen nói "ba **tờ** giấy", "hai **chiếc** xe", nên ý tưởng này không lạ. Cái mới là **chỗ đứng**: tiếng Việt nói "cho tôi **năm con** tem", tiếng Nhật nói "tem を **năm tờ** cho". Mỗi lần đếm, hãy nói liền **số + loại + động từ**: {五|ご}まいください.',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Ở bưu điện: きってを{五|ご}まいください' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan ra bưu điện mua tem và bưu thiếp, rồi hỏi gửi một gói đồ về Việt Nam mất bao lâu.',
    },
    {
      t: 'dialogue',
      title: 'Quầy bưu điện',
      lines: [
        { who: 'ラン', role: 'a', text: 'すみません。{110円|ひゃくじゅうえん}のきってを{五|ご}まいください。', ro: 'Sumimasen. Hyakujūen no kitte o gomai kudasai.', vi: 'Cho tôi năm con tem 110 yên ạ.' },
        { who: 'てんいん', role: 'b', text: 'はい、{五|ご}まいですね。', ro: 'Hai, gomai desu ne.', vi: 'Vâng, năm con ạ.' },
        { who: 'ラン', role: 'a', text: 'それから、はがきを{三|さん}まいおねがいします。', ro: 'Sorekara, hagaki o sanmai onegaishimasu.', vi: 'Với lại cho tôi ba tấm bưu thiếp.' },
        { who: 'てんいん', role: 'b', text: 'はがきは{一|いち}まい{85円|はちじゅうごえん}です。ぜんぶで{805円|はっぴゃくごえん}です。', ro: 'Hagaki wa ichimai hachijūgoen desu. Zenbu de happyakugoen desu.', vi: 'Bưu thiếp 85 yên một tấm. Tất cả là 805 yên ạ.' },
        { who: 'ラン', role: 'a', text: 'それから、このにもつをベトナムへおくります。どのくらいかかりますか。', ro: 'Sorekara, kono nimotsu o Betonamu e okurimasu. Dono kurai kakarimasu ka.', vi: 'Tôi gửi thêm gói đồ này về Việt Nam. Mất khoảng bao lâu ạ?' },
        { who: 'てんいん', role: 'b', text: 'ふねは{二か月|にかげつ}ぐらいです。ひこうきは{一週間|いっしゅうかん}ぐらいです。', ro: 'Fune wa nikagetsu gurai desu. Hikōki wa isshūkan gurai desu.', vi: 'Đường biển khoảng hai tháng. Máy bay khoảng một tuần.' },
        { who: 'ラン', role: 'a', text: 'じゃ、ひこうきでおねがいします。', ro: 'Ja, hikōki de onegaishimasu.', vi: 'Vậy cho tôi gửi máy bay.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**きってを{五|ご}まいください**: を đứng ngay sau **きって**, số đứng sau を. Không có trợ từ nào sau số.',
        'Tem, bưu thiếp, giấy đều **mỏng và phẳng** nên đếm bằng **まい**.',
        '**{一|いち}まい{85円|はちじゅうごえん}です** = 85 yên **một tấm**. Nói giá từng cái thì đặt số lượng trước giá.',
        '**どのくらいかかりますか** hỏi mất bao lâu. かかります còn dùng cho tiền: {2,000円|にせんえん}かかります.',
        '**ひこうきで**: で chỉ phương tiện như Bài 5.',
        '**{110円|ひゃくじゅうえん}のきって**: giá đứng trước danh từ thì nối bằng **の**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'きってを{五|ご}まいください。', ro: 'Kitte o gomai kudasai.', vi: 'Cho tôi năm con tem.' },
        { en: 'はがきを{三|さん}まいおねがいします。', ro: 'Hagaki o sanmai onegaishimasu.', vi: 'Cho tôi ba tấm bưu thiếp.' },
        { en: '{一|いち}まい{85円|はちじゅうごえん}です。', ro: 'Ichimai hachijūgoen desu.', vi: '85 yên một tấm.' },
        { en: 'どのくらいかかりますか。', ro: 'Dono kurai kakarimasu ka.', vi: 'Mất khoảng bao lâu?' },
        { en: '{一週間|いっしゅうかん}ぐらいです。', ro: 'Isshūkan gurai desu.', vi: 'Khoảng một tuần.' },
        { en: 'ひこうきでおねがいします。', ro: 'Hikōki de onegaishimasu.', vi: 'Cho tôi gửi máy bay.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Ở quán ăn: カレーを{二|ふた}つとラーメンを{一|ひと}つ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike, Lan và Kim đi ăn trưa. Nhân viên hỏi số người bằng một cách nói lịch sự, rồi Mike gọi món cho cả ba.',
    },
    {
      t: 'dialogue',
      title: 'Quán ăn trưa',
      lines: [
        { who: 'てんいん', role: 'b', text: 'いらっしゃいませ。{何名|なんめい}さまですか。', ro: 'Irasshaimase. Nanmeisama desu ka.', vi: 'Kính chào quý khách. Mình đi mấy người ạ?' },
        { who: 'マイク', role: 'b', text: '{三人|さんにん}です。', ro: 'Sannin desu.', vi: 'Ba người.' },
        { who: 'てんいん', role: 'b', text: 'こちらへどうぞ。', ro: 'Kochira e dōzo.', vi: 'Mời quý khách lối này.' },
        { who: 'マイク', role: 'b', text: 'えっと、カレーを{二|ふた}つと、ラーメンを{一|ひと}つください。', ro: 'Etto, karē o futatsu to, rāmen o hitotsu kudasai.', vi: 'Ờ, cho tôi hai cà ri và một mì ramen.' },
        { who: 'ラン', role: 'a', text: 'それから、ビールを{一本|いっぽん}と、おちゃを{二|ふた}つおねがいします。', ro: 'Sorekara, bīru o ippon to, ocha o futatsu onegaishimasu.', vi: 'Thêm một chai bia và hai trà ạ.' },
        { who: 'てんいん', role: 'b', text: 'カレーが{二|ふた}つ、ラーメンが{一|ひと}つ、ビールが{一本|いっぽん}、おちゃが{二|ふた}つですね。', ro: 'Karē ga futatsu, rāmen ga hitotsu, bīru ga ippon, ocha ga futatsu desu ne.', vi: 'Hai cà ri, một ramen, một chai bia, hai trà ạ.' },
        { who: 'マイク', role: 'b', text: 'はい。あ、アイスクリームも{三|みっ}つおねがいします。', ro: 'Hai. A, aisukurīmu mo mittsu onegaishimasu.', vi: 'Vâng. À, thêm ba kem nữa.' },
        { who: 'てんいん', role: 'b', text: 'かしこまりました。', ro: 'Kashikomarimashita.', vi: 'Vâng, tôi hiểu rồi ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{何名|なんめい}さまですか** là cách nói lịch sự của {何人|なんにん}ですか, nghe ở mọi quán ăn. Trả lời thì vẫn dùng **{三人|さんにん}です**, không nói ~~{三名|さんめい}さまです~~ về nhóm mình.',
        'Gọi món cứ dùng **～つ**: món ăn, ly nước, kem đều được. Không nhớ từ đếm riêng thì ～つ là phao cứu sinh.',
        '**カレーを{二|ふた}つと、ラーメンを{一|ひと}つ**: nối hai món bằng **と** sau số.',
        '**ビールを{一本|いっぽん}**: chai, lon dài đếm bằng **{本|ほん}**, đọc いっ**ぽん**.',
        '**かしこまりました** = "vâng ạ" của nhân viên với khách. Bạn là khách thì đáp はい.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{三人|さんにん}です。', ro: 'Sannin desu.', vi: 'Ba người.' },
        { en: 'カレーを{二|ふた}つと、ラーメンを{一|ひと}つください。', ro: 'Karē o futatsu to, rāmen o hitotsu kudasai.', vi: 'Cho tôi hai cà ri và một ramen.' },
        { en: 'ビールを{一本|いっぽん}おねがいします。', ro: 'Bīru o ippon onegaishimasu.', vi: 'Cho tôi một chai bia.' },
        { en: 'おちゃを{二|ふた}つおねがいします。', ro: 'Ocha o futatsu onegaishimasu.', vi: 'Cho tôi hai trà.' },
        { en: 'アイスクリームも{三|みっ}つおねがいします。', ro: 'Aisukurīmu mo mittsu onegaishimasu.', vi: 'Thêm ba kem nữa.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Gia đình và việc học: ごかぞくは{何人|なんにん}ですか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trên đường về, Tanaka hỏi chuyện gia đình Lan rồi hỏi Lan học tiếng Nhật bao lâu mà nói tốt vậy.',
    },
    {
      t: 'dialogue',
      title: 'Trên đường về',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさんのごかぞくは{何人|なんにん}ですか。', ro: 'Ran-san no gokazoku wa nannin desu ka.', vi: 'Gia đình Lan có mấy người?' },
        { who: 'ラン', role: 'a', text: '{五人|ごにん}です。{父|ちち}と{母|はは}と、あにが{一人|ひとり}と、あねが{一人|ひとり}います。', ro: 'Gonin desu. Chichi to haha to, ani ga hitori to, ane ga hitori imasu.', vi: 'Năm người. Có bố, mẹ, một anh trai và một chị gái.' },
        { who: 'たなか', role: 'b', text: 'いいですね。ぼくのうちは{三人|さんにん}だけです。', ro: 'Ii desu ne. Boku no uchi wa sannin dake desu.', vi: 'Thích nhỉ. Nhà mình chỉ có ba người thôi.' },
        { who: 'ラン', role: 'a', text: 'そうですか。', ro: 'Sō desu ka.', vi: 'Vậy à.' },
        { who: 'たなか', role: 'b', text: '{日本語|にほんご}はどのくらいべんきょうしましたか。', ro: 'Nihongo wa dono kurai benkyō shimashita ka.', vi: 'Bạn học tiếng Nhật bao lâu rồi?' },
        { who: 'ラン', role: 'a', text: 'ベトナムで{六か月|ろっかげつ}べんきょうしました。{日本|にほん}で{三か月|さんかげつ}べんきょうしました。', ro: 'Betonamu de rokkagetsu benkyō shimashita. Nihon de sankagetsu benkyō shimashita.', vi: 'Mình học ở Việt Nam sáu tháng. Ở Nhật ba tháng.' },
        { who: 'たなか', role: 'b', text: '{一日|いちにち}に{何時間|なんじかん}べんきょうしますか。', ro: 'Ichinichi ni nanjikan benkyō shimasu ka.', vi: 'Một ngày bạn học mấy tiếng?' },
        { who: 'ラン', role: 'a', text: '{二時間|にじかん}ぐらいです。でも、どようびは{一時間|いちじかん}だけです。', ro: 'Nijikan gurai desu. Demo, doyōbi wa ichijikan dake desu.', vi: 'Khoảng hai tiếng. Nhưng thứ Bảy thì chỉ một tiếng thôi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{五人|ごにん}です** tính cả mình: bố, mẹ, anh, chị và Lan.',
        '**あにが{一人|ひとり}とあねが{一人|ひとり}います**: người đi với います, số đứng sau が.',
        '**{三人|さんにん}だけです**: だけ đứng **sau** số, còn "chỉ" tiếng Việt đứng trước.',
        '**{六か月|ろっかげつ}べんきょうしました**: khoảng thời gian đứng thẳng trước động từ, **không có に**.',
        '**{一日|いちにち}に{何時間|なんじかん}**: に ở đây nghĩa là "**trong mỗi**": trong một ngày, mấy tiếng.',
        '**{一日|いちにち}** ở đây đọc **いちにち** (một ngày). Đọc ついたち là "mùng 1".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'ごかぞくは{何人|なんにん}ですか。', ro: 'Gokazoku wa nannin desu ka.', vi: 'Gia đình bạn có mấy người?' },
        { en: '{五人|ごにん}です。', ro: 'Gonin desu.', vi: 'Năm người.' },
        { en: 'あにが{一人|ひとり}います。', ro: 'Ani ga hitori imasu.', vi: 'Tôi có một anh trai.' },
        { en: '{三人|さんにん}だけです。', ro: 'Sannin dake desu.', vi: 'Chỉ ba người thôi.' },
        { en: '{六か月|ろっかげつ}べんきょうしました。', ro: 'Rokkagetsu benkyō shimashita.', vi: 'Tôi đã học sáu tháng.' },
        { en: '{一日|いちにち}に{二時間|にじかん}べんきょうします。', ro: 'Ichinichi ni nijikan benkyō shimasu.', vi: 'Một ngày tôi học hai tiếng.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Để số trước danh từ như tiếng Việt: ~~{五|ご}まいきってをください~~ → **きってを{五|ご}まいください**.',
        'Thêm を sau số: ~~きって{五|ご}まいをください~~, khi mua thì nói **きってを{五|ご}まいください**.',
        'Đếm người bằng つ: ~~{三|みっ}つです~~ → **{三人|さんにん}です**.',
        'Đọc {一人|ひとり}, {二人|ふたり} thành ~~いちにん~~, ~~ににん~~ → **ひとり**, **ふたり**.',
        'Thêm に vào khoảng thời gian: ~~{六か月|ろっかげつ}にべんきょうしました~~ → **{六か月|ろっかげつ}べんきょうしました**.',
        'Để だけ lên trước: ~~だけ{三人|さんにん}です~~ → **{三人|さんにん}だけです**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b11-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: từ đếm, đồ ăn và đồ dùng hay đếm, khoảng thời gian',
  goal: 'Nhớ 41 từ: 12 cách đếm hay gặp, đồ ăn – đồ dùng để tập đếm, đơn vị thời gian, và các từ だけ, ぐらい, ぜんぶで.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 nhóm: **từ đếm**, **đồ ăn**, **đồ dùng**, **khoảng thời gian**, **số lượng và câu nói ở quầy**.',
        'Học trước **năm từ đếm chính**: つ, {人|ひと}, まい, だい, {本|ほん}. Mấy từ còn lại nhận ra khi nghe là đủ.',
        'Từ bài này, số đếm viết bằng **chữ Hán**: 一, 二, 三…, có furigana. Giá tiền và giờ vẫn viết {110円|ひゃくじゅうえん}, {9時|くじ}.',
      ],
    },
    {
      t: 'table',
      caption: '～つ — đếm đồ vật nói chung, từ 1 đến 10',
      head: ['Số', 'Chữ', 'Đọc', 'Mẹo'],
      rows: [
        ['1', '{一|ひと}つ', 'ひとつ', 'như ひとり'],
        ['2', '{二|ふた}つ', 'ふたつ', 'như ふたり'],
        ['3', '{三|みっ}つ', 'みっつ', 'có っ'],
        ['4', '{四|よっ}つ', 'よっつ', 'có っ'],
        ['5', '{五|いつ}つ', 'いつつ', 'không có っ'],
        ['6', '{六|むっ}つ', 'むっつ', 'có っ'],
        ['7', '{七|なな}つ', 'ななつ', 'なな + つ'],
        ['8', '{八|やっ}つ', 'やっつ', 'có っ'],
        ['9', '{九|ここの}つ', 'ここのつ', 'bốn nhịp'],
        ['10', '{十|とお}', '**とお**', 'không có つ'],
      ],
    },
    {
      t: 'note',
      title: 'Từ 11 trở lên thì sao?',
      items: [
        'Hàng ～つ chỉ có tới 10. Từ 11 trở lên dùng số thường, không thêm つ: りんごを**じゅういち**ください, hoặc thêm こ: じゅういっ**こ**.',
        '**とお** (10 cái) kéo dài **to-o**. Trong {10日|とおか} cũng là とおか.',
      ],
    },
    { t: 'h', text: '1. Từ đếm' },
    {
      t: 'vocab',
      items: [
        { w: '{一|ひと}つ', pos: 'từ đếm', ipa: 'hitotsu', vi: 'một cái', ex: 'りんごを{一|ひと}つ{食|た}べました。', exRo: 'Ringo o hitotsu tabemashita.', exVi: 'Tôi đã ăn một quả táo.', more: 'Hàng ～つ đếm đồ vật chung chung, cả món ăn.' },
        { w: 'いくつ', pos: 'từ để hỏi', ipa: 'ikutsu', vi: 'mấy cái', ex: 'りんごはいくつありますか。', exRo: 'Ringo wa ikutsu arimasu ka.', exVi: 'Có mấy quả táo?', more: 'Có お thành おいくつ thì hỏi **tuổi** (Bài 1).' },
        { w: '～{人|にん}', pos: 'từ đếm', ipa: '-nin', vi: '… người', ex: 'きょうしつに{学生|がくせい}が{五人|ごにん}います。', exRo: 'Kyōshitsu ni gakusei ga gonin imasu.', exVi: 'Trong lớp có năm học sinh.', more: '⚠️ {一人|ひとり} = ひとり, {二人|ふたり} = ふたり, {四人|よにん} = **よ**にん.' },
        { w: '{何人|なんにん}', pos: 'từ để hỏi', ipa: 'nannin', vi: 'mấy người', ex: 'ごかぞくは{何人|なんにん}ですか。', exRo: 'Gokazoku wa nannin desu ka.', exVi: 'Gia đình bạn có mấy người?', more: 'Đọc な**んに**ん. ⚠️ なにじん (cũng viết 何人) là "người nước nào".' },
        { w: '～まい', pos: 'từ đếm', ipa: '-mai', vi: '… tờ, tấm, chiếc (vật mỏng)', ex: 'シャツを{二|に}まい{買|か}いました。', exRo: 'Shatsu o nimai kaimashita.', exVi: 'Tôi đã mua hai cái áo sơ mi.', more: 'Giấy, tem, vé, đĩa, áo. Chữ Hán 枚. Không biến âm.' },
        { w: '～だい', pos: 'từ đếm', ipa: '-dai', vi: '… chiếc, cái (máy, xe)', ex: 'うちに{車|くるま}が{一|いち}だいあります。', exRo: 'Uchi ni kuruma ga ichidai arimasu.', exVi: 'Nhà tôi có một chiếc ô tô.', more: 'Xe, xe đạp, ti vi, máy tính. Chữ Hán 台. Không biến âm.' },
        { w: '～{本|ほん}', pos: 'từ đếm', ipa: '-hon / -pon / -bon', vi: '… cây, chai (vật dài)', ex: 'かさが{三本|さんぼん}あります。', exRo: 'Kasa ga sanbon arimasu.', exVi: 'Có ba cái ô.', more: '⚠️ いっ**ぽん**, に**ほん**, さん**ぼん**, ろっ**ぽん**, はっ**ぽん**. Không phải "quyển sách".' },
        { w: '～さつ', pos: 'từ đếm', ipa: '-satsu', vi: '… quyển', ex: '{本|ほん}を{二|に}さつ{読|よ}みました。', exRo: 'Hon o nisatsu yomimashita.', exVi: 'Tôi đã đọc hai quyển sách.', more: 'Sách, vở, tạp chí. Chữ Hán 冊. ⚠️ Sách đếm bằng **さつ**, không bằng {本|ほん}.' },
        { w: '～かい', pos: 'từ đếm', ipa: '-kai', vi: '… lần', ex: '{一日|いちにち}に{三|さん}かい{食|た}べます。', exRo: 'Ichinichi ni sankai tabemasu.', exVi: 'Một ngày tôi ăn ba lần.', more: 'Chữ Hán 回. ⚠️ "Ba lần" = さん**か**い, "tầng 3" = さん**が**い.' },
        { w: '～ひき', pos: 'từ đếm', ipa: '-hiki / -piki / -biki', vi: '… con (vật nhỏ)', ex: 'ねこが{二|に}ひきいます。', exRo: 'Neko ga nihiki imasu.', exVi: 'Có hai con mèo.', more: 'いっ**ぴき**, に**ひき**, さん**びき**. Con to như bò, voi thì đếm bằng とう.' },
        { w: '～はい', pos: 'từ đếm', ipa: '-hai / -pai / -bai', vi: '… cốc, ly, bát', ex: 'コーヒーを{一|いっ}ぱい{飲|の}みました。', exRo: 'Kōhī o ippai nomimashita.', exVi: 'Tôi đã uống một cốc cà phê.', more: 'いっ**ぱい**, に**はい**, さん**ばい**. Chữ Hán 杯.' },
        { w: '～こ', pos: 'từ đếm', ipa: '-ko', vi: '… cái, cục, quả (vật nhỏ)', ex: 'たまごを{六|ろっ}こください。', exRo: 'Tamago o rokko kudasai.', exVi: 'Cho tôi sáu quả trứng.', more: 'Gần nghĩa ～つ, dùng được cả trên 10. Chữ Hán 個.' },
      ],
    },
    { t: 'h', text: '2. Đồ ăn hay đếm' },
    {
      t: 'vocab',
      items: [
        { w: 'りんご', pos: 'danh từ', ipa: 'ringo', vi: 'táo', ex: 'あかいりんごを{三|みっ}つください。', exRo: 'Akai ringo o mittsu kudasai.', exVi: 'Cho tôi ba quả táo đỏ.', more: 'Đếm bằng つ hoặc こ.' },
        { w: 'みかん', pos: 'danh từ', ipa: 'mikan', vi: 'quýt', ex: 'みかんをたくさんもらいました。', exRo: 'Mikan o takusan moraimashita.', exVi: 'Tôi được cho nhiều quýt.', more: 'Quả của mùa đông ở Nhật.' },
        { w: 'バナナ', pos: 'danh từ', ipa: 'banana', vi: 'chuối', ex: 'バナナが{四本|よんほん}あります。', exRo: 'Banana ga yonhon arimasu.', exVi: 'Có bốn quả chuối.', more: '⚠️ Chuối **dài** nên đếm bằng {本|ほん}.' },
        { w: 'カレー', pos: 'danh từ', ipa: 'karē', vi: 'cà ri, cơm cà ri', ex: 'このカレーはとてもからいです。', exRo: 'Kono karē wa totemo karai desu.', exVi: 'Cà ri này rất cay.', more: 'Gọi món: カレーを{一|ひと}つ.' },
        { w: 'サンドイッチ', pos: 'danh từ', ipa: 'sandoitchi', vi: 'bánh mì kẹp', ex: 'サンドイッチを{二|ふた}つつくりました。', exRo: 'Sandoitchi o futatsu tsukurimashita.', exVi: 'Tôi đã làm hai cái bánh mì kẹp.', more: 'Tiếng Anh *sandwich*.' },
        { w: 'アイスクリーム', pos: 'danh từ', ipa: 'aisukurīmu', vi: 'kem', ex: 'アイスクリームがすきです。', exRo: 'Aisukurīmu ga suki desu.', exVi: 'Tôi thích kem.', more: 'Hay nói gọn アイス.' },
      ],
    },
    { t: 'h', text: '3. Đồ dùng hay đếm' },
    {
      t: 'vocab',
      items: [
        { w: 'きって', pos: 'danh từ', ipa: 'kitte', vi: 'tem', ex: 'きってを{五|ご}まいください。', exRo: 'Kitte o gomai kudasai.', exVi: 'Cho tôi năm con tem.', more: '⚠️ Có っ. きて là "đến đây". Đếm bằng まい.' },
        { w: 'はがき', pos: 'danh từ', ipa: 'hagaki', vi: 'bưu thiếp', ex: 'はがきを{二|に}まい{書|か}きました。', exRo: 'Hagaki o nimai kakimashita.', exVi: 'Tôi đã viết hai tấm bưu thiếp.', more: 'Viết cho bạn bè dịp năm mới.' },
        { w: 'ふうとう', pos: 'danh từ', ipa: 'fūtō', vi: 'phong bì', ex: 'ふうとうは{一|いち}まいいくらですか。', exRo: 'Fūtō wa ichimai ikura desu ka.', exVi: 'Phong bì bao nhiêu một cái?', more: 'Chữ Hán 封筒 (PHONG ĐỒNG).' },
        { w: 'かみ', pos: 'danh từ', ipa: 'kami', vi: 'giấy', ex: 'かみを{一|いち}まいください。', exRo: 'Kami o ichimai kudasai.', exVi: 'Cho tôi một tờ giấy.', more: 'Chữ Hán 紙 (CHỈ). かみ còn nghĩa là "tóc".' },
        { w: 'チケット', pos: 'danh từ', ipa: 'chiketto', vi: 'vé (xem phim, hoà nhạc)', ex: 'コンサートのチケットを{二|に}まい{買|か}いました。', exRo: 'Konsāto no chiketto o nimai kaimashita.', exVi: 'Tôi đã mua hai vé hoà nhạc.', more: 'Vé tàu là きっぷ (Bài 7). Đều đếm bằng まい.' },
        { w: 'おさら', pos: 'danh từ', ipa: 'osara', vi: 'cái đĩa', ex: 'おさらが{四|よん}まいあります。', exRo: 'Osara ga yonmai arimasu.', exVi: 'Có bốn cái đĩa.', more: 'Đĩa phẳng → まい.' },
        { w: 'コップ', pos: 'danh từ', ipa: 'koppu', vi: 'cái cốc', ex: 'コップを{三|みっ}つ{買|か}いました。', exRo: 'Koppu o mittsu kaimashita.', exVi: 'Tôi đã mua ba cái cốc.', more: 'Cái cốc → つ／こ. Nước **trong** cốc → はい.' },
      ],
    },
    { t: 'h', text: '4. Khoảng thời gian' },
    {
      t: 'vocab',
      items: [
        { w: '～{時間|じかん}', pos: 'đơn vị', ipa: '-jikan', vi: '… tiếng', ex: 'きのう{七時間|しちじかん}ねました。', exRo: 'Kinō shichijikan nemashita.', exVi: 'Hôm qua tôi ngủ bảy tiếng.', more: '⚠️ 4 tiếng = **よ**じかん, 9 tiếng = **く**じかん. Khác {4時|よじ} (4 giờ).' },
        { w: '～日', pos: 'đơn vị', ipa: '-nichi / -ka', vi: '… ngày', ex: '{三日|みっか}{休|やす}みました。', exRo: 'Mikka yasumimashita.', exVi: 'Tôi đã nghỉ ba ngày.', more: 'Đọc như ngày trong tháng, trừ **{一日|いちにち} = いちにち** (một ngày).' },
        { w: '～{週間|しゅうかん}', pos: 'đơn vị', ipa: '-shūkan', vi: '… tuần', ex: '{二週間|にしゅうかん}{国|くに}へかえりました。', exRo: 'Nishūkan kuni e kaerimashita.', exVi: 'Tôi đã về nước hai tuần.', more: '{一週間|いっしゅうかん} đọc い**っ**しゅうかん.' },
        { w: '～か{月|げつ}', pos: 'đơn vị', ipa: '-kagetsu', vi: '… tháng', ex: '{日本|にほん}に{三か月|さんかげつ}います。', exRo: 'Nihon ni sankagetsu imasu.', exVi: 'Tôi ở Nhật ba tháng.', more: '⚠️ {一か月|いっかげつ} (một tháng) ≠ {1月|いちがつ} (tháng Một).' },
        { w: '～{年|ねん}', pos: 'đơn vị', ipa: '-nen', vi: '… năm', ex: '{大学|だいがく}は{四年|よねん}です。', exRo: 'Daigaku wa yonen desu.', exVi: 'Đại học là bốn năm.', more: '4 năm = **よ**ねん.' },
        { w: 'どのくらい', pos: 'từ để hỏi', ipa: 'dono kurai', vi: 'bao lâu, chừng nào', ex: 'うちから{学校|がっこう}までどのくらいですか。', exRo: 'Uchi kara gakkō made dono kurai desu ka.', exVi: 'Từ nhà đến trường mất bao lâu?', more: 'Cũng nói どの**ぐ**らい. Hỏi được cả thời gian, khoảng cách, tiền.' },
        { w: 'かかります', pos: 'động từ nhóm I', ipa: 'kakarimasu', vi: 'mất, tốn (thời gian, tiền)', ex: 'えきまで{15分|じゅうごふん}かかります。', exRo: 'Eki made jūgofun kakarimasu.', exVi: 'Tới ga mất 15 phút.', more: 'Số đứng ngay trước かかります, không có を.' },
      ],
    },
    { t: 'h', text: '5. Số lượng và câu nói ở quầy' },
    {
      t: 'vocab',
      items: [
        { w: 'だけ', pos: 'trợ từ', ipa: 'dake', vi: 'chỉ … thôi', ex: '{一|ひと}つだけください。', exRo: 'Hitotsu dake kudasai.', exVi: 'Cho tôi một cái thôi.', more: 'Đứng **sau** từ được giới hạn.' },
        { w: 'ぐらい', pos: 'trợ từ', ipa: 'gurai', vi: 'khoảng (số lượng)', ex: '{二時間|にじかん}ぐらいかかります。', exRo: 'Nijikan gurai kakarimasu.', exVi: 'Mất khoảng hai tiếng.', more: 'Cũng nói くらい. ⚠️ Mốc giờ thì dùng **ごろ**: {9時|くじ}ごろ (Bài 4).' },
        { w: 'ぜんぶで', pos: 'cụm từ', ipa: 'zenbu de', vi: 'tất cả là, tổng cộng', ex: 'ぜんぶで{1,500円|せんごひゃくえん}です。', exRo: 'Zenbu de sengohyakuen desu.', exVi: 'Tất cả là 1.500 yên.', more: 'ぜんぶ (tất cả) + で.' },
        { w: 'もう', pos: 'phó từ', ipa: 'mō', vi: '(một cái) nữa', ex: 'もう{一|ひと}つください。', exRo: 'Mō hitotsu kudasai.', exVi: 'Cho tôi một cái nữa.', more: 'もう + **số**: thêm nữa. もう + ました (Bài 7): đã rồi.' },
        { w: 'りょうしん', pos: 'danh từ', ipa: 'ryōshin', vi: 'bố mẹ', ex: 'りょうしんはハノイにいます。', exRo: 'Ryōshin wa Hanoi ni imasu.', exVi: 'Bố mẹ tôi ở Hà Nội.', more: 'Chữ Hán 両親 (LƯỠNG THÂN). Của người khác: ごりょうしん.' },
        { w: 'おとな', pos: 'danh từ', ipa: 'otona', vi: 'người lớn', ex: 'おとな{二|に}まい、{子|こ}ども{一|いち}まいください。', exRo: 'Otona nimai, kodomo ichimai kudasai.', exVi: 'Cho tôi hai vé người lớn, một vé trẻ em.', more: 'Câu mua vé: loại vé + số まい.' },
        { w: '{外国|がいこく}', pos: 'danh từ', ipa: 'gaikoku', vi: 'nước ngoài', ex: '{外国|がいこく}へ{二|に}かい{行|い}きました。', exRo: 'Gaikoku e nikai ikimashita.', exVi: 'Tôi đã đi nước ngoài hai lần.', more: '{外国|がいこく} Hán Việt **NGOẠI QUỐC**. Người nước ngoài: {外国人|がいこくじん}.' },
        { w: 'なんめいさま', pos: 'câu nói (nhân viên)', ipa: 'nan-mei-sama', vi: 'mấy vị ạ?', ex: 'いらっしゃいませ。{何名|なんめい}さまですか。', exRo: 'Irasshaimase. Nanmeisama desu ka.', exVi: 'Kính chào quý khách. Mình đi mấy người ạ?', more: 'Trả lời: {二人|ふたり}です, {三人|さんにん}です.' },
        { w: 'かしこまりました', pos: 'câu nói (nhân viên)', ipa: 'kashikomarimashita', vi: 'vâng ạ, tôi hiểu rồi ạ', ex: 'かしこまりました。カレーを{二|ふた}つですね。', exRo: 'Kashikomarimashita. Karē o futatsu desu ne.', exVi: 'Vâng ạ. Hai cà ri ạ.', more: 'Khiêm nhường của {分|わ}かりました. Dùng với khách.' },
      ],
    },
    {
      t: 'note',
      title: 'Dễ lẫn trong bài này',
      items: [
        '**さんかい** (ba lần) ↔ **さんがい** (tầng 3). Tầng thì が, lần thì か.',
        '**{一日|いちにち}**: いちにち (một ngày) ↔ ついたち (mùng 1).',
        '**よっつ** (4 cái) ↔ **やっつ** (8 cái) ↔ **みっつ** (3 cái): nghe kỹ âm đầu yo – ya – mi.',
        '**いつつ** (5 cái) ↔ **いくつ** (mấy cái) ↔ **いつ** (khi nào).',
        '**四**: よっつ, よにん, よじかん, よねん nhưng **よん**まい, **よん**だい, **よん**ほん.',
        '**ぐらい** (khoảng, số lượng) ↔ **ごろ** (khoảng, mốc giờ).',
      ],
    },
    {
      t: 'mcq',
      id: 'b11-tv-nghia',
      title: 'Kiểm tra nhanh — nghĩa và cách đếm',
      items: [
        { q: 'Đếm **tem** thì dùng:', options: ['{本|ほん}', 'まい', 'さつ', 'だい'], correct: 1, why: 'Tem mỏng, phẳng → まい. {本|ほん} cho vật dài, さつ cho sách vở, だい cho máy, xe.' },
        { q: 'Đếm **sách** thì dùng:', options: ['{本|ほん}', 'まい', 'さつ', 'はい'], correct: 2, why: 'Sách, vở → さつ. Chữ {本|ほん} nghĩa là sách nhưng từ đếm {本|ほん} lại dành cho vật dài.' },
        { q: '**{二人|ふたり}** đọc là:', options: ['ふたり', 'ににん', 'ふたにん', 'ふたつ'], correct: 0, why: '{二人|ふたり} = ふたり, cách đọc đặc biệt. ふたつ là hai **cái**.' },
        { q: '**やっつ** là mấy cái?', options: ['8', '4', '3', '6'], correct: 0, why: 'やっつ = 8. よっつ = 4, みっつ = 3, むっつ = 6.' },
        { q: '"**Khoảng** hai tiếng":', options: ['{二時間|にじかん}ごろ', '{二時間|にじかん}から', '{二時間|にじかん}だけ', '{二時間|にじかん}ぐらい'], correct: 3, why: 'Khoảng (số lượng) → ぐらい. ごろ chỉ đi với mốc giờ; だけ là "chỉ".' },
        { q: 'もう{一|ひと}つください。 Người nói muốn:', options: ['một cái thôi', 'trả lại một cái', 'một cái nữa', 'đổi cái khác'], correct: 2, why: 'もう + số = thêm nữa. "Một cái thôi" là {一|ひと}つだけ.' },
        { q: '"Ba **chai** bia": ビールを ___。', options: ['{三|さん}まい', '{三本|さんぼん}', '{三人|さんにん}', '{三|さん}だい'], correct: 1, why: 'Chai dài → {本|ほん}, đọc さんぼん. {三人|さんにん} là ba người.' },
        { q: 'Nhân viên hỏi 「{何名|なんめい}さまですか」. Bạn đi cùng một người bạn, bạn đáp:', options: ['{二|ふた}つです。', '{二名|にめい}さまです。', '{二|に}まいです。', '{二人|ふたり}です。'], correct: 3, why: 'Đếm người → {二人|ふたり}. さま là kính ngữ cho khách, không tự dùng cho nhóm mình.' },
        { q: '**{三|さん}かい** nghĩa là:', options: ['ba lần', 'tầng ba', 'ba tháng', 'ba quyển'], correct: 0, why: 'さんかい = ba lần. Tầng ba đọc さんがい; ba tháng = {三か月|さんかげつ}, ba quyển = {三|さん}さつ.' },
        { q: 'Hỏi "mất **bao lâu**":', options: ['いくつかかりますか。', 'どのくらいかかりますか。', '{何人|なんにん}かかりますか。', 'いつかかりますか。'], correct: 1, why: 'どのくらい hỏi độ dài thời gian. いつ hỏi thời điểm, いくつ hỏi mấy cái.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b11-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: 〜つ, 〜人, 〜まい・〜だい・〜本, N を [số] V, khoảng thời gian, 一日に 〜かい, 〜だけ',
  goal: 'Chọn đúng từ đếm, đọc đúng biến âm, đặt số đúng chỗ trong câu, nói khoảng thời gian, tần suất và "chỉ … thôi".',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① ～つ và いくつ ② ～{人|にん} ③ ～まい, ～だい, ～{本|ほん}, ～さつ ④ chỗ đứng của số ⑤ khoảng thời gian ⑥ {一日|いちにち}に～かい ⑦ ～だけ.',
        '**Quy tắc gốc**: số đếm hoạt động như **phó từ**. Nó đứng ngay trước động từ và **không có trợ từ** theo sau.',
        'Quên từ đếm riêng của một đồ vật thì dùng **～つ**. Người nghe luôn hiểu. Riêng **người** thì phải dùng **～{人|にん}**.',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① ～つ ／ いくつ — Đếm đồ vật nói chung' },
    {
      t: 'p',
      text: '～つ dùng cho đồ vật không có hình dạng đặc biệt: quả táo, cái ghế, cái túi, món ăn. Đây là hàng số gốc Nhật, đọc khác hẳn いち, に, さん. Học thuộc như một bài vè: **ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお**.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が [số]つ あります',
          vi: 'Có [số] cái N',
          examples: [
            { en: 'へやにいすが{四|よっ}つあります。', ro: 'Heya ni isu ga yottsu arimasu.', vi: 'Trong phòng có bốn cái ghế.' },
            { en: 'かばんが{二|ふた}つあります。', ro: 'Kaban ga futatsu arimasu.', vi: 'Có hai cái cặp.' },
          ],
        },
        {
          formula: 'いくつ ～か',
          vi: 'Mấy cái?',
          examples: [
            { en: 'みかんをいくつ{買|か}いましたか。——{八|やっ}つ{買|か}いました。', ro: 'Mikan o ikutsu kaimashita ka. — Yattsu kaimashita.', vi: 'Bạn đã mua mấy quả quýt? — Tôi mua tám quả.' },
            { en: 'たまごはいくつありますか。——{十|とお}あります。', ro: 'Tamago wa ikutsu arimasu ka. — Tō arimasu.', vi: 'Có mấy quả trứng? — Có mười quả.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'てんいん', role: 'b', text: 'いらっしゃいませ。', ro: 'Irasshaimase.', vi: 'Kính chào quý khách.' },
        { who: 'キム', role: 'c', text: 'このりんごをください。', ro: 'Kono ringo o kudasai.', vi: 'Cho tôi táo này.' },
        { who: 'てんいん', role: 'b', text: 'いくつですか。', ro: 'Ikutsu desu ka.', vi: 'Mấy quả ạ?' },
        { who: 'キム', role: 'c', text: '{五|いつ}つください。', ro: 'Itsutsu kudasai.', vi: 'Cho tôi năm quả.' },
      ],
    },
    { t: 'rule', formula: 'ひとつ … ここのつ, とお ／ いくつ', vi: 'Chỉ tới 10. Từ 11 trở lên: số thường, hoặc số + こ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~いちつ~~, ~~につ~~, ~~さんつ~~ → **ひとつ**, **ふたつ**, **みっつ**.',
        '~~とおつ~~ → **とお**.',
        'Dùng ～つ cho người hoặc con vật: ~~ともだちが{三|みっ}つ~~ → **{三人|さんにん}**; ~~ねこが{二|ふた}つ~~ → **{二|に}ひき**.',
        '**おいくつですか** hỏi tuổi, không phải hỏi mấy cái.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② ～{人|にん} ／ {何人|なんにん} — Đếm người' },
    {
      t: 'p',
      text: 'Đếm người dùng **số + {人|ひと} (にん)**. Riêng **một người** và **hai người** có cách đọc đặc biệt: **ひとり**, **ふたり**. Số bốn đọc **よ**にん, không phải よんにん.',
    },
    {
      t: 'table',
      caption: 'Đếm người',
      head: ['Số', 'Viết', 'Đọc'],
      rows: [
        ['1', '{一人|ひとり}', '**ひとり**'],
        ['2', '{二人|ふたり}', '**ふたり**'],
        ['3', '{三人|さんにん}', 'さんにん'],
        ['4', '{四人|よにん}', '**よ**にん'],
        ['5', '{五人|ごにん}', 'ごにん'],
        ['6', '{六人|ろくにん}', 'ろくにん'],
        ['7', '{七人|しちにん}', 'しちにん ／ ななにん'],
        ['8', '{八人|はちにん}', 'はちにん'],
        ['9', '{九人|きゅうにん}', 'きゅうにん ／ くにん'],
        ['10', '{十人|じゅうにん}', 'じゅうにん'],
        ['?', '{何人|なんにん}', 'なんにん'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N が [số]{人|ひと} います',
          vi: 'Có [số] người N',
          examples: [
            { en: 'クラスに{外国人|がいこくじん}が{七人|しちにん}います。', ro: 'Kurasu ni gaikokujin ga shichinin imasu.', vi: 'Trong lớp có bảy người nước ngoài.' },
            { en: 'わたしはいもうとが{二人|ふたり}います。', ro: 'Watashi wa imōto ga futari imasu.', vi: 'Tôi có hai em gái.' },
            { en: '{男|おとこ}の{子|こ}が{一人|ひとり}、{女|おんな}の{子|こ}が{三人|さんにん}います。', ro: 'Otoko no ko ga hitori, onna no ko ga sannin imasu.', vi: 'Có một bé trai, ba bé gái.' },
          ],
        },
        {
          formula: '{何人|なんにん} ～か',
          vi: 'Mấy người?',
          examples: [
            { en: 'パーティーに{何人|なんにん}{来|き}ましたか。——{十人|じゅうにん}{来|き}ました。', ro: 'Pātī ni nannin kimashita ka. — Jūnin kimashita.', vi: 'Mấy người đã tới bữa tiệc? — Mười người.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: '{一人|ひとり} và {一人|ひとり}で',
      items: [
        '**{一人|ひとり}** = một người. **{一人|ひとり}で** (Bài 5) = **một mình**: {一人|ひとり}で{行|い}きました (tôi đi một mình).',
        'Tương tự, **{二人|ふたり}で** = hai người cùng nhau: {二人|ふたり}で{食|た}べましょう (hai đứa mình cùng ăn).',
        'Ở quán, nhân viên hỏi **{何名|なんめい}さまですか**. Trả lời **{二人|ふたり}です**.',
      ],
    },
    { t: 'rule', formula: 'ひとり, ふたり, さんにん, よにん …', vi: 'Người luôn dùng ～{人|にん}. Hỏi: {何人|なんにん}.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~いちにん~~, ~~ににん~~ → **ひとり**, **ふたり**.',
        '~~よんにん~~, ~~しにん~~ → **よにん**. しにん nghe thành "người chết".',
        'Đọc {何人|なんにん} (mấy người) thành なにじん. Có **います** hoặc câu hỏi số lượng thì đọc **なんにん**.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ ～まい, ～だい, ～{本|ほん}, ～さつ — Đếm theo hình dạng' },
    {
      t: 'p',
      text: 'Mỗi từ đếm gắn với một **kiểu vật**. Phần khó không phải ý nghĩa mà là **biến âm**: âm đầu của từ đếm đổi theo số đứng trước. まい và だい không đổi gì cả. {本|ほん}, ひき, はい đổi ở 1, 3, 6, 8, 10. さつ chỉ đổi ở 1, 8, 10.',
    },
    {
      t: 'table',
      caption: 'Bảng đọc — chữ đậm là chỗ biến âm',
      head: ['Số', '～まい (mỏng)', '～だい (máy, xe)', '～{本|ほん} (dài)', '～さつ (sách)'],
      rows: [
        ['1', 'いちまい', 'いちだい', '**いっぽん**', '**いっさつ**'],
        ['2', 'にまい', 'にだい', 'にほん', 'にさつ'],
        ['3', 'さんまい', 'さんだい', '**さんぼん**', 'さんさつ'],
        ['4', 'よんまい', 'よんだい', 'よんほん', 'よんさつ'],
        ['5', 'ごまい', 'ごだい', 'ごほん', 'ごさつ'],
        ['6', 'ろくまい', 'ろくだい', '**ろっぽん**', 'ろくさつ'],
        ['7', 'ななまい', 'ななだい', 'ななほん', 'ななさつ'],
        ['8', 'はちまい', 'はちだい', '**はっぽん**', '**はっさつ**'],
        ['9', 'きゅうまい', 'きゅうだい', 'きゅうほん', 'きゅうさつ'],
        ['10', 'じゅうまい', 'じゅうだい', '**じゅっぽん**', '**じゅっさつ**'],
        ['?', 'なんまい', 'なんだい', '**なんぼん**', 'なんさつ'],
      ],
    },
    {
      t: 'table',
      caption: 'Đồ nào đi với từ đếm nào',
      head: ['Từ đếm', 'Đồ vật', 'Ví dụ'],
      rows: [
        ['まい', 'giấy, tem, vé, đĩa, áo', 'きっぷを{二|に}まい'],
        ['だい', 'xe, xe đạp, ti vi, máy tính', '{車|くるま}が{三|さん}だい'],
        ['{本|ほん}', 'bút, ô, chai, cây, chuối, cà vạt', 'かさを{一本|いっぽん}'],
        ['さつ', 'sách, vở, từ điển, tạp chí', 'ノートを{五|ご}さつ'],
        ['ひき', 'chó, mèo, cá', 'ねこが{三|さん}びき'],
        ['はい', 'cà phê, nước, cơm (theo cốc, bát)', 'コーヒーを{二|に}はい'],
        ['こ', 'trứng, táo, vật nhỏ', 'たまごを{十|じゅっ}こ'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[vật mỏng] ～まい',
          vi: '… tờ, tấm, cái',
          examples: [
            { en: 'かみを{三|さん}まいください。', ro: 'Kami o sanmai kudasai.', vi: 'Cho tôi ba tờ giấy.' },
            { en: 'シャツが{五|ご}まいあります。', ro: 'Shatsu ga gomai arimasu.', vi: 'Có năm cái áo sơ mi.' },
          ],
        },
        {
          formula: '[máy, xe] ～だい',
          vi: '… chiếc, cái',
          examples: [
            { en: 'りょうの{前|まえ}にじてんしゃが{八|はち}だいあります。', ro: 'Ryō no mae ni jitensha ga hachidai arimasu.', vi: 'Trước ký túc xá có tám chiếc xe đạp.' },
            { en: 'パソコンを{一|いち}だい{買|か}いました。', ro: 'Pasokon o ichidai kaimashita.', vi: 'Tôi đã mua một cái máy tính.' },
          ],
        },
        {
          formula: '[vật dài] ～{本|ほん}',
          vi: '… cây, chai, cái',
          examples: [
            { en: 'ボールペンを{二本|にほん}かりました。', ro: 'Bōrupen o nihon karimashita.', vi: 'Tôi đã mượn hai cây bút bi.' },
            { en: 'こうえんにさくらの{木|き}が{六本|ろっぽん}あります。', ro: 'Kōen ni sakura no ki ga roppon arimasu.', vi: 'Trong công viên có sáu cây anh đào.' },
          ],
        },
        {
          formula: '[sách vở] ～さつ',
          vi: '… quyển',
          examples: [
            { en: 'じしょを{一|いっ}さつもらいました。', ro: 'Jisho o issatsu moraimashita.', vi: 'Tôi được tặng một quyển từ điển.' },
            { en: '{今月|こんげつ}{本|ほん}を{三|さん}さつ{読|よ}みました。', ro: 'Kongetsu hon o sansatsu yomimashita.', vi: 'Tháng này tôi đọc ba quyển sách.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        'Một vật có khi đếm được **hai cách**: táo {三|みっ}つ hay {三|さん}こ đều đúng; ly trà ở quán gọi {二|ふた}つ, uống xong kể lại thì {二|に}はい.',
        '**Chó to** có người vẫn đếm bằng ひき. Bò, ngựa, voi thì とう.',
        '10 cái của {本|ほん}, さつ, こ: ngoài **じゅっ**～ còn có cách đọc **じっ**～ trong sách trang trọng. Nghe thấy thì biết là một.',
        '**なんぼん**, **なんびき**, **なんばい** biến âm giống số 3.',
      ],
    },
    { t: 'rule', formula: 'mỏng → まい · máy, xe → だい · dài → {本|ほん} · sách → さつ', vi: '{本|ほん} biến âm ở 1, 3, 6, 8, 10: いっぽん, さんぼん, ろっぽん, はっぽん, じゅっぽん.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{本|ほん}を{三本|さんぼん}{読|よ}みました~~ → **{本|ほん}を{三|さん}さつ{読|よ}みました**. Chữ thì giống, từ đếm thì khác.',
        '~~いちほん~~, ~~さんほん~~ → **いっぽん**, **さんぼん**.',
        'Đếm xe đạp bằng {本|ほん} vì "xe dài" → xe là máy móc: **だい**.',
      ],
    },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ Số đứng ở đâu? — N を [số] V ／ [số] の N' },
    {
      t: 'p',
      text: 'Trật tự cơ bản: **danh từ + trợ từ + số + động từ**. Số nằm ngay trước động từ và **không kèm trợ từ**. Tiếng Việt đặt số trước danh từ ("hai cái áo"), nên đây là lỗi thứ tự phổ biến nhất của bài.',
    },
    {
      t: 'table',
      caption: 'Cùng một ý, xếp vào từng ô',
      head: ['Danh từ', 'Trợ từ', 'Số', 'Động từ', 'Nghĩa'],
      rows: [
        ['シャツ', 'を', '{二|に}まい', '{買|か}いました。', 'Tôi đã mua hai cái áo.'],
        ['{子|こ}ども', 'が', '{三人|さんにん}', 'います。', 'Có ba đứa trẻ.'],
        ['ビール', 'を', '{一本|いっぽん}', 'ください。', 'Cho tôi một chai bia.'],
        ['{車|くるま}', 'が', '{四|よん}だい', 'あります。', 'Có bốn chiếc ô tô.'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N を [số] V',
          vi: 'V [số] N',
          examples: [
            { en: 'きのうサンドイッチを{三|みっ}つつくりました。', ro: 'Kinō sandoitchi o mittsu tsukurimashita.', vi: 'Hôm qua tôi làm ba cái bánh mì kẹp.' },
            { en: '{友|とも}だちにはがきを{四|よん}まい{書|か}きました。', ro: 'Tomodachi ni hagaki o yonmai kakimashita.', vi: 'Tôi đã viết bốn tấm bưu thiếp cho bạn.' },
          ],
        },
        {
          formula: 'N1 を [số] と N2 を [số] ください',
          vi: 'Cho tôi [số] N1 và [số] N2',
          examples: [
            { en: 'りんごを{二|ふた}つと、バナナを{五本|ごほん}ください。', ro: 'Ringo o futatsu to, banana o gohon kudasai.', vi: 'Cho tôi hai quả táo và năm quả chuối.' },
            { en: 'きってを{十|じゅう}まいと、ふうとうを{三|さん}まいおねがいします。', ro: 'Kitte o jūmai to, fūtō o sanmai onegaishimasu.', vi: 'Cho tôi mười con tem và ba phong bì.' },
          ],
        },
        {
          formula: 'もう [số] ／ ぜんぶで [số]',
          vi: '[số] nữa ／ tất cả [số]',
          examples: [
            { en: 'コーヒーをもう{一|いっ}ぱい{飲|の}みませんか。', ro: 'Kōhī o mō ippai nomimasen ka.', vi: 'Uống thêm một cốc cà phê nữa không?' },
            { en: 'ぜんぶでいくらですか。——{1,200円|せんにひゃくえん}です。', ro: 'Zenbu de ikura desu ka. — Sennihyakuen desu.', vi: 'Tất cả bao nhiêu? — 1.200 yên.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ を ＿＿ ください。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['ba quả táo', 'りんごを{三|みっ}つください。', 'Ringo o mittsu kudasai.'],
        ['hai chai nước', '{水|みず}を{二本|にほん}ください。', 'Mizu o nihon kudasai.'],
        ['bốn vé', 'チケットを{四|よん}まいください。', 'Chiketto o yonmai kudasai.'],
        ['một quyển vở', 'ノートを{一|いっ}さつください。', 'Nōto o issatsu kudasai.'],
        ['sáu quả trứng', 'たまごを{六|ろっ}こください。', 'Tamago o rokko kudasai.'],
      ],
    },
    {
      t: 'note',
      title: 'Khi nào số đứng trước danh từ?',
      items: [
        'Có cách nói **[số] の N**: {三人|さんにん}**の**{学生|がくせい} (ba học sinh ấy), {二|ふた}つ**の**かばん. Cách này gom cả nhóm lại thành một khối, hay gặp trong bài viết.',
        'Khi **mua đồ, gọi món, kể có mấy cái** thì dùng N を [số]. Nói {三|みっ}つのりんごをください nghe như đã chỉ sẵn ba quả đó.',
        'Hỏi giá theo đơn vị thì số đứng trước いくら: **{一|ひと}ついくらですか** (một cái bao nhiêu?).',
      ],
    },
    { t: 'rule', formula: 'N を／が [số] V', vi: 'Số sau trợ từ, trước động từ, không kèm trợ từ.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{二|に}まいシャツを{買|か}いました~~ → **シャツを{二|に}まい{買|か}いました**.',
        '~~シャツを{二|に}まいを{買|か}いました~~ → bỏ を thứ hai.',
        '~~{子|こ}ども{三人|さんにん}がいます~~: lúc này hãy nói **{子|こ}どもが{三人|さんにん}います**.',
        '~~りんごと{二|ふた}つ、バナナと{五本|ごほん}~~ → **りんごを{二|ふた}つと、バナナを{五本|ごほん}**.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ Khoảng thời gian — ～{時間|じかん}, ～日, ～{週間|しゅうかん}, ～か{月|げつ}, ～{年|ねん} ／ どのくらい' },
    {
      t: 'p',
      text: 'Hỏi **làm bao lâu** thì dùng どのくらい. Khoảng thời gian cũng là một loại **số đếm**, nên đứng thẳng trước động từ, **không có に**. Đối chiếu với Bài 4: 3**時** là mốc giờ (có に), 3**{時間|じかん}** là độ dài (không に).',
    },
    {
      t: 'table',
      caption: 'Mốc ↔ khoảng',
      head: ['Mốc (khi nào) + に', 'Khoảng (bao lâu), không に'],
      rows: [
        ['{3時|さんじ}**に** おきます (dậy lúc 3 giờ)', '三**{時間|じかん}** ねました (ngủ ba tiếng)'],
        ['{1月|いちがつ}**に** {来|き}ました (đến vào tháng Một)', '一**か月** います (ở một tháng)'],
        ['ついたち**に** (mùng 1)', 'いちにち (một ngày)'],
        ['{2026年|にせんにじゅうろくねん}**に** (năm 2026)', '二**年** (hai năm)'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng đọc khoảng thời gian',
      head: ['Số', '～{時間|じかん}', '～日', '～{週間|しゅうかん}', '～か{月|げつ}', '～{年|ねん}'],
      rows: [
        ['1', 'いちじかん', '**いちにち**', '**いっしゅうかん**', '**いっかげつ**', 'いちねん'],
        ['2', 'にじかん', 'ふつか', 'にしゅうかん', 'にかげつ', 'にねん'],
        ['3', 'さんじかん', 'みっか', 'さんしゅうかん', 'さんかげつ', 'さんねん'],
        ['4', '**よ**じかん', 'よっか', 'よんしゅうかん', 'よんかげつ', '**よ**ねん'],
        ['6', 'ろくじかん', 'むいか', 'ろくしゅうかん', '**ろっかげつ**', 'ろくねん'],
        ['8', 'はちじかん', 'ようか', 'はっしゅうかん', 'はっかげつ', 'はちねん'],
        ['10', 'じゅうじかん', 'とおか', 'じゅっしゅうかん', 'じゅっかげつ', 'じゅうねん'],
        ['?', 'なんじかん', 'なんにち', 'なんしゅうかん', 'なんかげつ', 'なんねん'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[khoảng] V',
          vi: 'V trong [khoảng]',
          examples: [
            { en: 'きのう{四時間|よじかん}べんきょうしました。', ro: 'Kinō yojikan benkyō shimashita.', vi: 'Hôm qua tôi học bốn tiếng.' },
            { en: '{友|とも}だちはベトナムに{一週間|いっしゅうかん}いました。', ro: 'Tomodachi wa Betonamu ni isshūkan imashita.', vi: 'Bạn tôi đã ở Việt Nam một tuần.' },
          ],
        },
        {
          formula: 'どのくらい ～か',
          vi: '… bao lâu?',
          examples: [
            { en: 'どのくらい{日本語|にほんご}をべんきょうしましたか。——{一年|いちねん}べんきょうしました。', ro: 'Dono kurai Nihongo o benkyō shimashita ka. — Ichinen benkyō shimashita.', vi: 'Bạn đã học tiếng Nhật bao lâu? — Một năm.' },
            { en: '{東京|とうきょう}からおおさかまでどのくらいかかりますか。——しんかんせんで{二時間|にじかん}{半|はん}かかります。', ro: 'Tōkyō kara Ōsaka made dono kurai kakarimasu ka. — Shinkansen de nijikan han kakarimasu.', vi: 'Từ Tokyo tới Osaka mất bao lâu? — Đi Shinkansen mất hai tiếng rưỡi.' },
          ],
        },
        {
          formula: '[số] ぐらい',
          vi: 'khoảng …',
          examples: [
            { en: 'えきまで{10分|じゅっぷん}ぐらいかかります。', ro: 'Eki made juppun gurai kakarimasu.', vi: 'Tới ga mất khoảng 10 phút.' },
            { en: 'あねは{三年|さんねん}ぐらいフランスにいました。', ro: 'Ane wa sannen gurai Furansu ni imashita.', vi: 'Chị tôi ở Pháp khoảng ba năm.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'Để ý vài chỗ',
      items: [
        '"Rưỡi": đặt **{半|はん}** sau {時間|じかん}: {一時間|いちじかん}**{半|はん}** = một tiếng rưỡi. Mốc giờ thì {1時|いちじ}**{半|はん}** = một rưỡi.',
        '**ぐらい** đi với khoảng, **ごろ** đi với mốc: {三時間|さんじかん}**ぐらい** ↔ {3時|さんじ}**ごろ**. Lời nói hằng ngày có khi nghe {3時|さんじ}ぐらい; lúc học và đi thi thì giữ ごろ cho mốc giờ.',
        'Muốn nói rõ là khoảng chứ không phải ngày trong tháng, người Nhật thêm **{間|かん}**: {三日|みっか}**{間|かん}** (ba ngày liền). {三日|みっか} một mình có thể là "mùng 3".',
        'Hỏi cụ thể hơn: **{何時間|なんじかん}**, **{何日|なんにち}**, **{何週間|なんしゅうかん}**, **{何か月|なんかげつ}**, **{何年|なんねん}**.',
      ],
    },
    { t: 'rule', formula: '[khoảng thời gian] + V', vi: 'Không có に. Hỏi: どのくらい, {何時間|なんじかん}, {何か月|なんかげつ}…' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{二時間|にじかん}にべんきょうしました~~ → **{二時間|にじかん}べんきょうしました**.',
        '~~三時べんきょうしました~~ khi muốn nói ba tiếng → **{三時間|さんじかん}**.',
        '~~{一月|いちがつ}{日本|にほん}にいました~~ → **{一か月|いっかげつ}{日本|にほん}にいました**.',
        '~~{二時間|にじかん}ごろ~~ → **{二時間|にじかん}ぐらい**.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥ [khoảng] に [số]かい — Một ngày ba lần, một tuần hai lần' },
    {
      t: 'p',
      text: 'Nói tần suất: khoảng thời gian + **に** + số lần. Chữ に ở đây nghĩa là "**trong mỗi**". Đây là chỗ khoảng thời gian **có** に, nên hãy phân biệt với điểm ⑤.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[khoảng] に [số]かい V',
          vi: 'V [số] lần mỗi [khoảng]',
          examples: [
            { en: '{一週間|いっしゅうかん}に{二|に}かいテニスをします。', ro: 'Isshūkan ni nikai tenisu o shimasu.', vi: 'Một tuần tôi chơi quần vợt hai lần.' },
            { en: '{一か月|いっかげつ}に{一|いっ}かいうみへ{行|い}きます。', ro: 'Ikkagetsu ni ikkai umi e ikimasu.', vi: 'Một tháng tôi đi biển một lần.' },
          ],
        },
        {
          formula: '[khoảng] に [số] V',
          vi: 'Mỗi [khoảng] V [số]',
          examples: [
            { en: '{一日|いちにち}にコーヒーを{二|に}はい{飲|の}みます。', ro: 'Ichinichi ni kōhī o nihai nomimasu.', vi: 'Một ngày tôi uống hai cốc cà phê.' },
          ],
        },
        {
          formula: '{何|なん}かい ～か',
          vi: 'Mấy lần?',
          examples: [
            { en: '{一か月|いっかげつ}に{何|なん}かいえいがを{見|み}ますか。——{一|いっ}かいぐらい{見|み}ます。', ro: 'Ikkagetsu ni nankai eiga o mimasu ka. — Ikkai gurai mimasu.', vi: 'Một tháng bạn xem phim mấy lần? — Khoảng một lần.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'に hay không に?',
      head: ['Câu', 'Có に không?', 'Vì sao'],
      rows: [
        ['{二時間|にじかん}べんきょうします。', 'không', 'kéo dài hai tiếng'],
        ['{一日|いちにち}**に**{二時間|にじかん}べんきょうします。', 'có, sau {一日|いちにち}', '**mỗi** ngày hai tiếng'],
        ['{3時|さんじ}**に**おきます。', 'có', 'mốc giờ (Bài 4)'],
        ['{一週間|いっしゅうかん}{休|やす}みます。', 'không', 'nghỉ suốt một tuần'],
      ],
    },
    {
      t: 'note',
      title: 'Đọc ～かい',
      items: [
        'い**っ**かい (1), にかい, **さんかい** (3), よんかい, ごかい, ろ**っ**かい (6), ななかい, は**っ**かい (8), きゅうかい, じゅ**っ**かい (10), **なんかい**.',
        'Khác tầng nhà ở hai chỗ: tầng 3 là さん**が**い, "tầng mấy" là なん**が**い (cũng nghe なんかい).',
        'Nhắc lại Bài 6: **いつも, よく, ときどき** là tần suất nói chung. ～に～かい là tần suất **có con số**.',
      ],
    },
    { t: 'rule', formula: '[khoảng] に [số]かい V', vi: 'に = "trong mỗi". {一週間|いっしゅうかん}に{二|に}かい = mỗi tuần hai lần.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~{二|に}かい{一週間|いっしゅうかん}に~~ theo trật tự Việt "hai lần một tuần" → **{一週間|いっしゅうかん}に{二|に}かい**.',
        '~~{一週間|いっしゅうかん}で{二|に}かい~~ khi nói thói quen → dùng **に**.',
        '~~{一日|いちにち}にいつもべんきょうします~~ → **{毎日|まいにち}べんきょうします**.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ ～だけ — Chỉ … thôi' },
    {
      t: 'p',
      text: '**だけ** đứng ngay **sau** từ được giới hạn: danh từ hoặc số. "**Chỉ** một cái" → {一|ひと}つ**だけ**. Động từ vẫn ở dạng **khẳng định** nếu việc đó có xảy ra.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[số] だけ',
          vi: 'chỉ [số]',
          examples: [
            { en: 'きのう{三時間|さんじかん}だけねました。', ro: 'Kinō sanjikan dake nemashita.', vi: 'Hôm qua tôi chỉ ngủ ba tiếng.' },
            { en: 'チケットは{二|に}まいだけあります。', ro: 'Chiketto wa nimai dake arimasu.', vi: 'Chỉ có hai vé.' },
          ],
        },
        {
          formula: 'N だけ',
          vi: 'chỉ N',
          examples: [
            { en: '{日本人|にほんじん}はたなかさんだけです。', ro: 'Nihonjin wa Tanaka-san dake desu.', vi: 'Người Nhật thì chỉ có anh Tanaka.' },
            { en: 'おとうとはにくだけ{食|た}べます。', ro: 'Otōto wa niku dake tabemasu.', vi: 'Em trai tôi chỉ ăn thịt.' },
            { en: 'どようびだけアルバイトをします。', ro: 'Doyōbi dake arubaito o shimasu.', vi: 'Tôi chỉ làm thêm thứ Bảy.' },
          ],
        },
      ],
    },
    {
      t: 'note',
      title: 'だけ và trợ từ',
      items: [
        'Với **を, が**: thường bỏ được, hoặc đặt sau だけ: にくだけ(を){食|た}べます, ランさんだけ(が){来|き}ました.',
        'Với **に, で, と**: để だけ sau danh từ rồi mới tới trợ từ, hoặc ngược lại, đều gặp: {母|はは}**だけに**{話|はな}しました ／ {母|はは}**にだけ**{話|はな}しました. Lúc này dùng cách nào cũng được hiểu đúng.',
        '**ちょっとだけ** = một chút thôi, câu cửa miệng khi được mời ăn, uống.',
        '"Chỉ" kèm ý **ít quá, tiếc quá** có mẫu khác là しか～ません, học sau.',
      ],
    },
    { t: 'rule', formula: '[N ／ số] だけ + V (khẳng định)', vi: 'だけ đứng sau từ được giới hạn.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~だけ{一|ひと}つください~~ → **{一|ひと}つだけください**.',
        '~~{一|ひと}つだけありません~~ khi muốn nói "chỉ có một cái" → **{一|ひと}つだけあります**.',
        'Đặt だけ sai chỗ làm đổi nghĩa: **ランさんだけ**コーヒーを{飲|の}みました (chỉ Lan uống) ↔ ランさんは**コーヒーだけ**{飲|の}みました (Lan chỉ uống cà phê).',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b11-np-ghep',
      title: 'Ghép câu — Bài 11',
      items: [
        { vi: 'Cho tôi năm con tem.', chips: ['きって', 'を', '{五|ご}まい', 'ください。', '{五本|ごほん}'], answer: ['きって', 'を', '{五|ご}まい', 'ください。'], ro: 'Kitte o gomai kudasai.' },
        { vi: 'Trong lớp có bốn học sinh.', chips: ['きょうしつに', '{学生|がくせい}が', '{四人|よにん}', 'います。', '{四|よっ}つ'], answer: ['きょうしつに', '{学生|がくせい}が', '{四人|よにん}', 'います。'], ro: 'Kyōshitsu ni gakusei ga yonin imasu.' },
        { vi: 'Tôi đã mua hai cái áo sơ mi.', chips: ['シャツ', 'を', '{二|に}まい', '{買|か}いました。', '{二|に}だい'], answer: ['シャツ', 'を', '{二|に}まい', '{買|か}いました。'], ro: 'Shatsu o nimai kaimashita.' },
        { vi: 'Cho tôi ba quả táo và hai quả chuối.', chips: ['りんごを', '{三|みっ}つと、', 'バナナを', '{二本|にほん}', 'ください。', '{二人|ふたり}'], answer: ['りんごを', '{三|みっ}つと、', 'バナナを', '{二本|にほん}', 'ください。'], ro: 'Ringo o mittsu to, banana o nihon kudasai.' },
        { vi: 'Hôm qua tôi học bốn tiếng.', chips: ['きのう', '{四時間|よじかん}', 'べんきょうしました。', 'に'], answer: ['きのう', '{四時間|よじかん}', 'べんきょうしました。'], ro: 'Kinō yojikan benkyō shimashita.' },
        { vi: 'Một tuần tôi chơi bóng đá hai lần.', chips: ['{一週間|いっしゅうかん}', 'に', '{二|に}かい', 'サッカーを', 'します。', 'で'], answer: ['{一週間|いっしゅうかん}', 'に', '{二|に}かい', 'サッカーを', 'します。'], alt: [['サッカーを', '{一週間|いっしゅうかん}', 'に', '{二|に}かい', 'します。']], ro: 'Isshūkan ni nikai sakkā o shimasu.' },
        { vi: 'Mất khoảng một tiếng.', chips: ['{一時間|いちじかん}', 'ぐらい', 'かかります。', 'ごろ'], answer: ['{一時間|いちじかん}', 'ぐらい', 'かかります。'], ro: 'Ichijikan gurai kakarimasu.' },
        { vi: 'Cho tôi một cái thôi.', chips: ['{一|ひと}つ', 'だけ', 'ください。', 'もう'], answer: ['{一|ひと}つ', 'だけ', 'ください。'], ro: 'Hitotsu dake kudasai.' },
        { vi: 'Nhà bạn có mấy người?', chips: ['ごかぞくは', '{何人|なんにん}', 'ですか。', 'いくつ'], answer: ['ごかぞくは', '{何人|なんにん}', 'ですか。'], ro: 'Gokazoku wa nannin desu ka.' },
        { vi: 'Uống thêm một cốc nữa không?', chips: ['もう', '{一|いっ}ぱい', '{飲|の}みませんか。', 'だけ'], answer: ['もう', '{一|いっ}ぱい', '{飲|の}みませんか。'], ro: 'Mō ippai nomimasen ka.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b11-np-dien',
      title: 'Điền từ đếm hoặc trợ từ (つ・{人|ひと}・まい・だい・{本|ほん}・さつ・に・だけ・ぐらい…)',
      kind: 'fill',
      items: [
        { q: 'りんごを三 ___ ください。', answers: ['つ', 'こ'], why: 'Quả táo → つ, cũng dùng được こ.' },
        { q: 'きょうしつに{先生|せんせい}が一 ___ います。', answers: ['人'], why: 'Đếm người → {人|ひと} ({一人|ひとり} = ひとり).' },
        { q: '{車|くるま}が二 ___ あります。', answers: ['だい', '台'], why: 'Xe, máy → だい.' },
        { q: 'はがきを五 ___ {買|か}いました。', answers: ['まい', '枚'], why: 'Vật mỏng → まい.' },
        { q: 'じしょを一 ___ もらいました。', answers: ['さつ', '冊'], why: 'Sách, từ điển → さつ.' },
        { q: 'かさが三 ___ あります。', answers: ['本', 'ぼん'], why: 'Vật dài → {本|ほん} (さんぼん).' },
        { q: '{一日|いちにち} ___ {二|に}かい{電話|でんわ}します。', answers: ['に'], why: '"Mỗi ngày hai lần" → {一日|いちにち}に{二|に}かい.' },
        { q: '{二時間|にじかん} ___ かかります。（khoảng）', answers: ['ぐらい', 'くらい'], why: 'Khoảng (độ dài) → ぐらい.' },
        { q: 'たまごは{一|ひと}つ ___ あります。（chỉ）', answers: ['だけ'], why: 'Chỉ có một → {一|ひと}つだけ + khẳng định.' },
        { q: 'みかんは ___ ありますか。——{八|やっ}つあります。', answers: ['いくつ', '何こ', 'なんこ'], why: 'Câu đáp là ～つ → hỏi bằng いくつ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Cho tôi ba chai nước":', options: ['{三本|さんぼん}{水|みず}をください。', '{水|みず}を{三本|さんぼん}ください。', '{水|みず}を{三本|さんぼん}をください。', '{水|みず}{三本|さんぼん}がください。'], correct: 1, why: 'Danh từ + を + số + động từ. Sau số không có trợ từ nữa, và số không đứng đầu câu.' },
        { q: '"Tôi đã đọc hai quyển sách":', options: ['{本|ほん}を{二本|にほん}{読|よ}みました。', '{本|ほん}を{二|に}まい{読|よ}みました。', '{二|に}さつを{本|ほん}{読|よ}みました。', '{本|ほん}を{二|に}さつ{読|よ}みました。'], correct: 3, why: 'Sách đếm bằng さつ. {本|ほん} (từ đếm) dành cho vật dài, まい cho vật mỏng.' },
        { q: '"Hôm qua tôi ngủ sáu tiếng":', options: ['きのう{六時間|ろくじかん}ねました。', 'きのう{6時|ろくじ}にねました。', 'きのう{六時間|ろくじかん}にねました。', 'きのう{6時|ろくじ}ごろねました。'], correct: 0, why: 'Khoảng thời gian không có に. {6時|ろくじ}にねました là "ngủ lúc 6 giờ", {6時|ろくじ}ごろ là "khoảng 6 giờ".' },
        { q: '"Một tháng hai lần":', options: ['{二|に}かいに{一か月|いっかげつ}', '{1月|いちがつ}に{二|に}かい', '{一か月|いっかげつ}に{二|に}かい', '{一か月|いっかげつ}で{二|ふた}つ'], correct: 2, why: '[khoảng] + に + số lần. {1月|いちがつ}に là "vào tháng Một"; {二|ふた}つ đếm đồ vật.' },
        { q: '"Chỉ Kim đã tới":', options: ['キムさんだけ{来|き}ました。', 'だけキムさん{来|き}ました。', 'キムさんだけ{来|き}ませんでした。', 'キムさんは{一人|ひとり}で{来|き}ました。'], correct: 0, why: 'だけ đứng sau từ được giới hạn, động từ khẳng định. {来|き}ませんでした là "chỉ Kim không tới"; {一人|ひとり}で là "một mình".' },
        { q: 'Mẹ và một đứa con mua vé. Câu nào đúng?', options: ['おとな{一人|ひとり}と、{子|こ}ども{一人|ひとり}ください。', 'おとな{一|いち}まいと、{子|こ}ども{一|いち}まいください。', 'おとな{一|ひと}つと、{子|こ}ども{一|ひと}ついます。', 'おとな{一|いち}だいと、{子|こ}ども{一|いち}だいください。'], correct: 1, why: 'Đang mua **vé** nên đếm bằng まい. Nói {子|こ}ども{一人|ひとり}ください thành ra xin một đứa trẻ.' },
        { q: 'Câu nào **SAI**?', options: ['いぬが{二|に}ひきいます。', '{子|こ}どもが{二人|ふたり}います。', 'いぬが{二|ふた}ついます。', 'パソコンが{二|に}だいあります。'], correct: 2, why: 'Con vật không đếm bằng つ → {二|に}ひき. Ba câu kia đúng từ đếm.' },
        { q: '「どのくらいかかりますか。」 Câu đáp đúng:', options: ['{3時|さんじ}ごろです。', '{三人|さんにん}ぐらいです。', '{三|さん}かいです。', '{30分|さんじゅっぷん}ぐらいです。'], correct: 3, why: 'Hỏi mất bao lâu → độ dài thời gian. {3時|さんじ}ごろ là mốc giờ, {三人|さんにん} là số người, {三|さん}かい là số lần.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b11-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 一・二・三・四・五・六・七・八・九・十',
  goal: 'Đọc được 10 chữ số trong ba kiểu ghép: ～つ, ～人, ～本, cùng ngày và tháng; viết tay cả 10 chữ.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '10 chữ số viết rất ít nét, nên học **viết hết** trong một buổi.',
        'Khó ở chỗ mỗi chữ có **ít nhất hai cách đọc**: âm On (いち, に, さん) và âm Kun (ひと, ふた, み).',
        'Đi với **つ** thì đọc Kun: {三|みっ}つ = **みっ**つ. Đi với まい, だい, {人|ひと} thì phần lớn đọc On: {三|さん}まい = **さん**まい.',
        'Ghép số lớn y như Hán Việt: 二十 = 20, 三十五 = 35, 四百 = 400.',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 11 (cả 10 chữ đều ✍ — nên viết thuộc)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['一', 'NHẤT', 'イチ・イツ', 'ひと(つ)', 'một', '{一|ひと}つ · {一人|ひとり} · {一月|いちがつ}', '✍'],
        ['二', 'NHỊ', 'ニ', 'ふた(つ)', 'hai', '{二|ふた}つ · {二人|ふたり} · {二日|ふつか}', '✍'],
        ['三', 'TAM', 'サン', 'みっ(つ)', 'ba', '{三|みっ}つ · {三人|さんにん} · {三本|さんぼん}', '✍'],
        ['四', 'TỨ', 'シ', 'よっ(つ)・よん', 'bốn', '{四|よっ}つ · {四人|よにん} · {四月|しがつ}', '✍'],
        ['五', 'NGŨ', 'ゴ', 'いつ(つ)', 'năm', '{五|いつ}つ · {五人|ごにん}', '✍'],
        ['六', 'LỤC', 'ロク', 'むっ(つ)', 'sáu', '{六|むっ}つ · {六本|ろっぽん}', '✍'],
        ['七', 'THẤT', 'シチ', 'なな(つ)', 'bảy', '{七|なな}つ · {七月|しちがつ}', '✍'],
        ['八', 'BÁT', 'ハチ', 'やっ(つ)', 'tám', '{八|やっ}つ · {八本|はっぽん}', '✍'],
        ['九', 'CỬU', 'キュウ・ク', 'ここの(つ)', 'chín', '{九|ここの}つ · {九月|くがつ}', '✍'],
        ['十', 'THẬP', 'ジュウ・ジッ', 'とお', 'mười', '{十|とお} · {十人|じゅうにん} · {二十|にじゅう}', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**一**, **二**, **三**: đúng số vạch ngang.',
        '**四**: cái cửa sổ có hai cánh rèm bên trong. Bốn góc → **bốn**.',
        '**五**: gần giống số 5 viết vuông vức.',
        '**六**: cái mũ trên đầu, hai chân dạng ra.',
        '**七**: số 7 lộn ngược và có gạch ngang.',
        '**八**: hai nét tách ra hai bên, như chữ V lộn ngược.',
        '**九**: một nét phẩy và một nét gập có móc.',
        '**十**: dấu cộng → **mười**.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**四**: し, よ, よん đều có. {四月|しがつ} = **し**がつ, {四人|よにん} = **よ**にん, {四|よん}まい = **よん**まい.',
        '**七**: {七月|しちがつ} = **しち**がつ, {七本|ななほん} = **なな**ほん.',
        '**九**: {九月|くがつ} = **く**がつ, {九人|きゅうにん} = **きゅう**にん, {九|ここの}つ = **ここの**つ.',
        '**八** ↔ **{人|ひと}** ↔ **入**: 八 hai nét tách rời; {人|ひと} chụm ở đầu; 入 có nét bên phải trùm lên.',
        '**七** ↔ **{十|とお}**: 七 có đuôi cong ở dưới.',
        '**四** ↔ **{西|にし}** (tây, Bài 10): {西|にし} có thêm nét ngang trên cùng.',
      ],
    },
    {
      t: 'table',
      caption: 'Đọc to theo hàng',
      head: ['Số', '～つ', '～{人|にん}', '～{本|ほん}', 'tháng'],
      rows: [
        ['一', 'ひとつ', 'ひとり', 'いっぽん', 'いちがつ'],
        ['二', 'ふたつ', 'ふたり', 'にほん', 'にがつ'],
        ['三', 'みっつ', 'さんにん', 'さんぼん', 'さんがつ'],
        ['四', 'よっつ', 'よにん', 'よんほん', 'しがつ'],
        ['五', 'いつつ', 'ごにん', 'ごほん', 'ごがつ'],
        ['六', 'むっつ', 'ろくにん', 'ろっぽん', 'ろくがつ'],
        ['七', 'ななつ', 'しちにん', 'ななほん', 'しちがつ'],
        ['八', 'やっつ', 'はちにん', 'はっぽん', 'はちがつ'],
        ['九', 'ここのつ', 'きゅうにん', 'きゅうほん', 'くがつ'],
        ['{十|とお}', 'とお', 'じゅうにん', 'じゅっぽん', 'じゅうがつ'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b11-kj-doc',
      title: 'Đọc to — số và từ đếm',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 一人 (ひとり), 二人 (ふたり), 四人 (よにん), 八つ (やっつ) ↔ 四つ (よっつ), 三本 (さんぼん).',
      items: [
        { text: 'りんごを{一|ひと}つ{食|た}べました。', ro: 'Ringo o hitotsu tabemashita.', vi: 'Tôi đã ăn một quả táo.' },
        { text: '{二人|ふたり}で{行|い}きました。', ro: 'Futari de ikimashita.', vi: 'Hai người chúng tôi cùng đi.' },
        { text: '{学生|がくせい}が{三人|さんにん}います。', ro: 'Gakusei ga sannin imasu.', vi: 'Có ba học sinh.' },
        { text: '{四人|よにん}のかぞくです。', ro: 'Yonin no kazoku desu.', vi: 'Gia đình bốn người.' },
        { text: 'いすが{五|いつ}つあります。', ro: 'Isu ga itsutsu arimasu.', vi: 'Có năm cái ghế.' },
        { text: '{水|みず}を{六本|ろっぽん}{買|か}いました。', ro: 'Mizu o roppon kaimashita.', vi: 'Tôi đã mua sáu chai nước.' },
        { text: '{七日|なのか}に{国|くに}へかえります。', ro: 'Nanoka ni kuni e kaerimasu.', vi: 'Mùng 7 tôi về nước.' },
        { text: 'みかんが{八|やっ}つあります。', ro: 'Mikan ga yattsu arimasu.', vi: 'Có tám quả quýt.' },
        { text: '{九|ここの}つください。', ro: 'Kokonotsu kudasai.', vi: 'Cho tôi chín cái.' },
        { text: '{大学生|だいがくせい}が{十人|じゅうにん}{来|き}ました。', ro: 'Daigakusei ga jūnin kimashita.', vi: 'Mười sinh viên đã tới.' },
        { text: 'かさが{三本|さんぼん}あります。', ro: 'Kasa ga sanbon arimasu.', vi: 'Có ba cái ô.' },
        { text: '{四|よっ}つと{八|やっ}つです。', ro: 'Yottsu to yattsu desu.', vi: 'Bốn cái và tám cái.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**二人**', options: ['ににん', 'ふたり', 'ふたつ', 'ひとり'], correct: 1, why: '二人 = ふたり, cách đọc đặc biệt. ひとり là 一人, ふたつ là 二つ.' },
        { q: '**四人**', options: ['よんにん', 'しにん', 'よにん', 'よっつ'], correct: 2, why: '四人 = よにん. しにん dễ nghe thành "người chết" nên không dùng.' },
        { q: '**三本**', options: ['さんぼん', 'さんほん', 'さんぽん', 'みっぽん'], correct: 0, why: '三本 = さんぼん, 3 làm ほ thành ぼ.' },
        { q: '**八つ**', options: ['よっつ', 'はちつ', 'むっつ', 'やっつ'], correct: 3, why: '八つ = やっつ (8). よっつ là 四つ, むっつ là 六つ.' },
        { q: '**一本**', options: ['いちほん', 'いっぽん', 'ひとほん', 'いっぼん'], correct: 1, why: '一本 = いっぽん, có っ và ぽ.' },
        { q: '**九つ**', options: ['ここのつ', 'きゅうつ', 'くつ', 'ななつ'], correct: 0, why: '九つ = ここのつ. くつ là đôi giày; ななつ là 七つ.' },
        { q: '**十** (mười cái)', options: ['とう', 'じゅうつ', 'とおつ', 'とお'], correct: 3, why: 'Đếm mười cái = とお, không thêm つ. とう là cách viết sai của âm dài này.' },
        { q: '**六本**', options: ['ろくほん', 'ろくぽん', 'ろっぽん', 'むっぽん'], correct: 2, why: '六本 = ろっぽん, ろく đổi thành ろっ và ほ thành ぽ.' },
      ],
    },
    {
      t: 'write',
      id: 'b11-kj-viet',
      title: 'Tập viết chữ Hán Bài 11',
      note: 'Viết cả 10 chữ: 一・二・三・四・五・六・七・八・九・十. Chú ý 三 vạch giữa ngắn nhất, vạch dưới dài nhất; 五 viết nét ngang trên trước; 九 viết nét phẩy trước rồi mới tới nét gập; 四 đóng nét đáy cuối cùng.',
      chars: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b11-nghe',
  kind: 'listening',
  title: 'Nghe: mấy cái, mấy người, bao lâu?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: số lượng cuối cùng sau khi đổi ý, số người thật sự tham gia, độ dài thời gian.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Số lượng hay bị **đổi giữa chừng**: gọi hai cái, rồi もう{一|ひと}つ. Viết số ra giấy, gạch và sửa ngay.',
        'Nghe từ đếm để đoán đồ vật: **～まい** là vé, tem, áo; **～{本|ほん}** là chai, ô; **～{人|にん}** là người.',
        'Tai phân biệt **よっつ／やっつ**, **いっぽん／はっぽん**, **さんかい／さんがい**.',
      ],
    },
    {
      t: 'listen',
      id: 'b11-nghe-1',
      title: 'Bài nghe 1 — Kim mua gì, mấy cái? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Kim mua **mấy** quả táo, **mấy** quả chuối?". Số ban đầu có thể đổi.',
      lines: [
        { who: 'てんいん', voice: 'ja-nam', text: 'いらっしゃいませ。', ro: 'Irasshaimase.', vi: 'Kính chào quý khách.' },
        { who: 'キム', voice: 'ja-nu', text: 'このりんごはいくらですか。', ro: 'Kono ringo wa ikura desu ka.', vi: 'Táo này bao nhiêu ạ?' },
        { who: 'てんいん', voice: 'ja-nam', text: '{一|ひと}つ{150円|ひゃくごじゅうえん}です。{四|よっ}つで{500円|ごひゃくえん}ですよ。', ro: 'Hitotsu hyakugojūen desu. Yottsu de gohyakuen desu yo.', vi: '150 yên một quả. Bốn quả thì 500 yên.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、{四|よっ}つください。それから、バナナを{三本|さんぼん}ください。', ro: 'Ja, yottsu kudasai. Sorekara, banana o sanbon kudasai.', vi: 'Vậy cho tôi bốn quả. Thêm ba quả chuối.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'バナナは{五本|ごほん}で{200円|にひゃくえん}です。', ro: 'Banana wa gohon de nihyakuen desu.', vi: 'Chuối năm quả 200 yên ạ.' },
        { who: 'キム', voice: 'ja-nu', text: 'そうですか。じゃ、バナナは{五本|ごほん}おねがいします。', ro: 'Sō desu ka. Ja, banana wa gohon onegaishimasu.', vi: 'Vậy à. Vậy cho tôi năm quả chuối.' },
        { who: 'てんいん', voice: 'ja-nam', text: 'はい。りんごを{四|よっ}つと、バナナを{五本|ごほん}ですね。', ro: 'Hai. Ringo o yottsu to, banana o gohon desu ne.', vi: 'Vâng. Bốn quả táo và năm quả chuối ạ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Kim mua mấy quả chuối?', options: ['3 quả', '5 quả', '4 quả', '2 quả'], correct: 1, why: 'Lúc đầu {三本|さんぼん}, sau đổi thành {五本|ごほん}. 4 là số quả táo.' },
        { q: 'Kim trả tất cả bao nhiêu?', options: ['500 yên', '650 yên', '700 yên', '200 yên'], correct: 2, why: '4 quả táo 500 yên + 5 quả chuối 200 yên = 700 yên.' },
        { q: 'Một quả táo mua lẻ giá bao nhiêu?', options: ['125 yên', '200 yên', '500 yên', '150 yên'], correct: 3, why: '{一|ひと}つ{150円|ひゃくごじゅうえん}です. 500 yên là giá bốn quả.' },
      ],
    },
    {
      t: 'listen',
      id: 'b11-nghe-2',
      title: 'Bài nghe 2 — Mấy người đi xem hoà nhạc? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Cuối cùng mua **mấy vé**?". Đếm từng người, đừng quên người nói.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'たなかさん、どようびのコンサートは{何人|なんにん}で{行|い}きますか。', ro: 'Tanaka-san, doyōbi no konsāto wa nannin de ikimasu ka.', vi: 'Tanaka ơi, buổi hoà nhạc thứ Bảy mấy người đi vậy?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ぼくとランさんとマイクさんとキムさんです。{四人|よにん}ですね。', ro: 'Boku to Ran-san to Maiku-san to Kimu-san desu. Yonin desu ne.', vi: 'Mình, Lan, Mike và Kim. Bốn người nhỉ.' },
        { who: 'ラン', voice: 'ja-nu', text: 'キムさんはアルバイトがありますから、{行|い}きませんよ。', ro: 'Kimu-san wa arubaito ga arimasu kara, ikimasen yo.', vi: 'Kim có ca làm thêm nên không đi đâu.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、{三人|さんにん}ですか。', ro: 'Ja, sannin desu ka.', vi: 'Vậy là ba người à?' },
        { who: 'ラン', voice: 'ja-nu', text: 'あ、やまだ{先生|せんせい}も{行|い}きます。{先生|せんせい}はこのおんがくがだいすきです。', ro: 'A, Yamada-sensei mo ikimasu. Sensei wa kono ongaku ga daisuki desu.', vi: 'À, cô Yamada cũng đi. Cô rất thích loại nhạc này.' },
        { who: 'たなか', voice: 'ja-nam', text: 'そうですか。じゃ、チケットを{四|よん}まい{買|か}いますね。', ro: 'Sō desu ka. Ja, chiketto o yonmai kaimasu ne.', vi: 'Vậy à. Vậy mình mua bốn vé nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Tanaka mua mấy vé?', options: ['3 vé', '5 vé', '2 vé', '4 vé'], correct: 3, why: 'Bốn người, bớt Kim còn ba, thêm cô Yamada thành bốn: チケットを{四|よん}まい{買|か}います.' },
        { q: 'Ai **không** đi?', options: ['Mike', 'Kim', 'Cô Yamada', 'Lan'], correct: 1, why: 'キムさんはアルバイトがありますから、{行|い}きません. Cô Yamada lúc sau mới được thêm vào.' },
        { q: 'Vì sao cô Yamada đi?', options: ['Vì có ca làm thêm ở đó', 'Vì còn thừa một vé', 'Vì rất thích loại nhạc này', 'Vì Kim đã nhờ cô đi thay'], correct: 2, why: '{先生|せんせい}はこのおんがくがだいすきです. Làm thêm là lý do Kim không đi.' },
      ],
    },
    {
      t: 'listen',
      id: 'b11-nghe-3',
      title: 'Bài nghe 3 — Mike học tiếng Nhật thế nào? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Mike học bao lâu rồi, một tuần học mấy lần?". Ghi số kèm đơn vị: {時間|じかん}, かい, 年, か月.',
      lines: [
        { who: 'やまだ先生', voice: 'ja-nu', text: 'マイクさんは{日本語|にほんご}をどのくらいべんきょうしましたか。', ro: 'Maiku-san wa Nihongo o dono kurai benkyō shimashita ka.', vi: 'Mike học tiếng Nhật bao lâu rồi?' },
        { who: 'マイク', voice: 'ja-nam', text: 'アメリカで{一年|いちねん}べんきょうしました。{日本|にほん}で{五か月|ごかげつ}べんきょうしました。', ro: 'Amerika de ichinen benkyō shimashita. Nihon de gokagetsu benkyō shimashita.', vi: 'Em học ở Mỹ một năm. Ở Nhật năm tháng ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: 'うちでは{一日|いちにち}に{何時間|なんじかん}べんきょうしますか。', ro: 'Uchi de wa ichinichi ni nanjikan benkyō shimasu ka.', vi: 'Ở nhà một ngày em học mấy tiếng?' },
        { who: 'マイク', voice: 'ja-nam', text: '{一時間|いちじかん}{半|はん}ぐらいです。', ro: 'Ichijikan han gurai desu.', vi: 'Khoảng một tiếng rưỡi ạ.' },
        { who: 'やまだ先生', voice: 'ja-nu', text: '{日本人|にほんじん}の{友|とも}だちと{日本語|にほんご}で{話|はな}しますか。', ro: 'Nihonjin no tomodachi to Nihongo de hanashimasu ka.', vi: 'Em có nói tiếng Nhật với bạn người Nhật không?' },
        { who: 'マイク', voice: 'ja-nam', text: 'はい。{一週間|いっしゅうかん}に{三|さん}かいたなかさんと{話|はな}します。でも、かんじは{少|すこ}しだけ{分|わ}かります。', ro: 'Hai. Isshūkan ni sankai Tanaka-san to hanashimasu. Demo, kanji wa sukoshi dake wakarimasu.', vi: 'Dạ có. Một tuần em nói chuyện với Tanaka ba lần. Nhưng chữ Hán thì em chỉ hiểu một chút.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Mike học tiếng Nhật ở Nhật bao lâu?', options: ['1 năm', '1 năm rưỡi', '3 tuần', '5 tháng'], correct: 3, why: '{日本|にほん}で{五か月|ごかげつ}. Một năm là thời gian học ở Mỹ.' },
        { q: 'Ở nhà một ngày Mike học mấy tiếng?', options: ['Khoảng 1 tiếng', 'Khoảng 2 tiếng rưỡi', 'Khoảng 1 tiếng rưỡi', 'Khoảng 3 tiếng'], correct: 2, why: '{一時間|いちじかん}{半|はん}ぐらいです: {半|はん} là rưỡi. Số 3 là số lần nói chuyện mỗi tuần.' },
        { q: 'Mike nói chuyện với Tanaka mấy lần?', options: ['Một tuần ba lần', 'Một ngày ba lần', 'Một tháng ba lần', 'Ba tuần một lần'], correct: 0, why: '{一週間|いっしゅうかん}に{三|さん}かい = mỗi tuần ba lần.' },
      ],
    },
    {
      t: 'listen',
      id: 'b11-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn vào quán cùng hai người bạn, nhân viên hỏi số người. **Tình huống B**: bạn muốn mua thêm một con tem nữa.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: '{二人|ふたり}です。', ro: 'Futari desu.', vi: 'Hai người.' },
        { who: 'A-2', voice: 'ja-nu', text: '{三|みっ}つです。', ro: 'Mittsu desu.', vi: 'Ba cái.' },
        { who: 'A-3', voice: 'ja-nu', text: '{三人|さんにん}です。', ro: 'Sannin desu.', vi: 'Ba người.' },
        { who: 'B-1', voice: 'ja-nam', text: 'もう{一|いち}まいください。', ro: 'Mō ichimai kudasai.', vi: 'Cho tôi một con nữa.' },
        { who: 'B-2', voice: 'ja-nam', text: '{一|いち}まいだけですか。', ro: 'Ichimai dake desu ka.', vi: 'Chỉ một con thôi à?' },
        { who: 'B-3', voice: 'ja-nam', text: 'もう{買|か}いました。', ro: 'Mō kaimashita.', vi: 'Tôi mua rồi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (bạn và hai người nữa) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Tính cả mình là ba người → {三人|さんにん}です. {三|みっ}つ đếm đồ vật.' },
        { q: 'Tình huống B (mua thêm một con tem) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Thêm nữa → もう + số + ください. もう{買|か}いました là "đã mua rồi".' },
      ],
    },
    {
      t: 'listen',
      id: 'b11-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nu', text: 'きょうだいは{何人|なんにん}ですか。', ro: 'Kyōdai wa nannin desu ka.', vi: 'Bạn có mấy anh chị em?' },
        { who: 'Câu 2', voice: 'ja-nam', text: 'うちから{学校|がっこう}までどのくらいかかりますか。', ro: 'Uchi kara gakkō made dono kurai kakarimasu ka.', vi: 'Từ nhà đến trường mất bao lâu?' },
        { who: 'Câu 3', voice: 'ja-nu', text: 'みかんはいくつ{食|た}べましたか。', ro: 'Mikan wa ikutsu tabemashita ka.', vi: 'Bạn ăn mấy quả quýt rồi?' },
        { who: 'Câu 4', voice: 'ja-nam', text: '{一か月|いっかげつ}に{何|なん}かいえいがを{見|み}ますか。', ro: 'Ikkagetsu ni nankai eiga o mimasu ka.', vi: 'Một tháng bạn xem phim mấy lần?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: きょうだいは{何人|なんにん}ですか。', options: ['{二|ふた}つです。', '{二人|ふたり}です。', '{二|に}かいです。'], correct: 1, why: 'Hỏi số người → ～{人|にん}. {二|ふた}つ là hai cái, {二|に}かい là hai lần.' },
        { q: 'Câu 2: うちから{学校|がっこう}までどのくらいかかりますか。', options: ['{8時|はちじ}ごろです。', '{電車|でんしゃ}で{行|い}きます。', '{30分|さんじゅっぷん}ぐらいです。'], correct: 2, why: 'Hỏi mất bao lâu → độ dài. {8時|はちじ}ごろ là mốc giờ; {電車|でんしゃ}で trả lời "bằng gì".' },
        { q: 'Câu 3: みかんはいくつ{食|た}べましたか。', options: ['{四|よっ}つ{食|た}べました。', '{四人|よにん}{食|た}べました。', '{四時間|よじかん}{食|た}べました。'], correct: 0, why: 'いくつ → ～つ. {四人|よにん} đếm người, {四時間|よじかん} là bốn tiếng.' },
        { q: 'Câu 4: {一か月|いっかげつ}に{何|なん}かいえいがを{見|み}ますか。', options: ['{二か月|にかげつ}です。', '{二|に}かいぐらいです。', 'さんがいです。'], correct: 1, why: '{何|なん}かい hỏi số lần → {二|に}かい. さんがい là tầng 3, {二か月|にかげつ} là hai tháng.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b11-noi',
  kind: 'speaking',
  title: 'Nói: mua đồ đúng số lượng, kể về gia đình và thời gian',
  goal: 'Đọc trôi 12 câu mẫu có số đếm, rồi tự nói nhà mấy người, học bao lâu, một tuần làm gì mấy lần.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: âm ngắt trong み**っ**つ, よ**っ**つ, い**っ**ぽん; phân biệt ほん – ぽん – ぼん.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": gia đình và thời gian học.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b11-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 11',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Chữ っ là một nhịp im lặng: mi-(nghỉ)-tsu. Đừng bỏ qua nhịp đó.',
      items: [
        { text: '{三|みっ}つください。', ipa: 'mittsu kudasai', vi: 'Cho tôi ba cái.' },
        { text: '{二人|ふたり}です。', ipa: 'futari desu', vi: 'Hai người.' },
        { text: 'もう{一|ひと}つください。', ipa: 'mō hitotsu kudasai', vi: 'Cho tôi một cái nữa.' },
        { text: 'ぜんぶでいくらですか。', ipa: 'zenbu de ikura desu ka', vi: 'Tất cả bao nhiêu?' },
        { text: 'きってを{五|ご}まいください。', ipa: 'kitte o gomai kudasai', vi: 'Cho tôi năm con tem.' },
        { text: '{水|みず}を{一本|いっぽん}おねがいします。', ipa: 'mizu o ippon onegaishimasu', vi: 'Cho tôi một chai nước.' },
        { text: 'ごかぞくは{何人|なんにん}ですか。', ipa: 'gokazoku wa nannin desu ka', vi: 'Gia đình bạn có mấy người?' },
        { text: 'どのくらいかかりますか。', ipa: 'dono kurai kakarimasu ka', vi: 'Mất bao lâu?' },
        { text: '{一時間|いちじかん}ぐらいかかります。', ipa: 'ichijikan gurai kakarimasu', vi: 'Mất khoảng một tiếng.' },
        { text: 'うちにねこが{三|さん}びきいます。', ipa: 'uchi ni neko ga sanbiki imasu', vi: 'Nhà tôi có ba con mèo.' },
        { text: '{一週間|いっしゅうかん}に{二|に}かいアルバイトをします。', ipa: 'isshūkan ni nikai arubaito o shimasu', vi: 'Một tuần tôi đi làm thêm hai lần.' },
        { text: 'カレーを{二|ふた}つと、ラーメンを{一|ひと}つください。', ipa: 'karē o futatsu to, rāmen o hitotsu kudasai', vi: 'Cho tôi hai cà ri và một ramen.' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        '**みっつ, よっつ, むっつ, やっつ**: thiếu nhịp ngắt thì thành ~~mitsu~~, nghe ra từ khác.',
        '**よっつ** (4) ↔ **やっつ** (8): mở miệng khác hẳn nhau, yo – ya. Khi mua đồ nên giơ ngón tay kèm theo.',
        '**ひとつ**: ひ thở nhẹ, gần như "hi-to-tsu", đừng thành "xi-tô-chu".',
        '**いっぽん** (p bật môi) ↔ **さんぼん** (b): tiếng Việt không có p đầu âm tiết trong nhiều từ, nên hay thành b cả hai.',
        '**{一週間|いっしゅうかん}**: i-(nghỉ)-shū-kan, ū dài.',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về gia đình và việc học',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: 'ごかぞくは{何人|なんにん}ですか。', ro: 'Gokazoku wa nannin desu ka.', vi: 'Gia đình bạn có mấy người?' },
        { who: 'Thí sinh', role: 'candidate', text: '{四人|よにん}です。りょうしんとおとうとが{一人|ひとり}います。', ro: 'Yonin desu. Ryōshin to otōto ga hitori imasu.', vi: 'Bốn người ạ. Có bố mẹ và một em trai.' },
        { who: 'Giám khảo', role: 'examiner', text: '{日本語|にほんご}をどのくらいべんきょうしましたか。', ro: 'Nihongo o dono kurai benkyō shimashita ka.', vi: 'Bạn học tiếng Nhật bao lâu rồi?' },
        { who: 'Thí sinh', role: 'candidate', text: '{八か月|はっかげつ}ぐらいべんきょうしました。', ro: 'Hakkagetsu gurai benkyō shimashita.', vi: 'Em học khoảng tám tháng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{一日|いちにち}に{何時間|なんじかん}べんきょうしますか。', ro: 'Ichinichi ni nanjikan benkyō shimasu ka.', vi: 'Một ngày bạn học mấy tiếng?' },
        { who: 'Thí sinh', role: 'candidate', text: '{二時間|にじかん}ぐらいです。にちようびは{一時間|いちじかん}だけです。', ro: 'Nijikan gurai desu. Nichiyōbi wa ichijikan dake desu.', vi: 'Khoảng hai tiếng ạ. Chủ nhật thì chỉ một tiếng.' },
        { who: 'Giám khảo', role: 'examiner', text: '{本|ほん}をよく{読|よ}みますか。', ro: 'Hon o yoku yomimasu ka.', vi: 'Bạn có hay đọc sách không?' },
        { who: 'Thí sinh', role: 'candidate', text: 'はい。{一か月|いっかげつ}に{二|に}さつぐらい{読|よ}みます。', ro: 'Hai. Ikkagetsu ni nisatsu gurai yomimasu.', vi: 'Có ạ. Một tháng em đọc khoảng hai quyển.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Hỏi **{何人|なんにん}ですか** → nói **tổng số trước**, rồi kể từng người: {四人|よにん}です。りょうしんと…',
        'Hỏi **どのくらい** → số + đơn vị + **ぐらい**. Thêm ぐらい thì không cần nhớ chính xác.',
        'Quên từ đếm → dùng **～つ** cho đồ vật. Với người tuyệt đối dùng **～{人|にん}**.',
        'Nói xong số lượng, thêm một chi tiết có **だけ** hoặc **でも** để câu trả lời dài hơn.',
      ],
    },
    {
      t: 'speak',
      id: 'b11-noi-ghi-am',
      part: '1',
      questions: [
        'ごかぞくは なんにん ですか。',
        'にほんごを どのくらい べんきょうしましたか。',
        'いちにちに なんじかん ねますか。',
        'いっしゅうかんに なんかい かいものを しますか。',
        'あなたの へやに ほんが なんさつ ありますか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b11-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 11 — dịch, chọn từ đếm, ghép câu, đọc hiểu',
  goal: 'Tự viết câu mua đồ, kể số người, nói khoảng thời gian và tần suất; đọc hiểu nhật ký một ngày đi sở thú.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ chữ Hán hay kana đều được: {三|みっ}つ, 3つ, みっつ).',
        '**Trắc nghiệm** 12 câu: chọn từ đếm, biến âm, chỗ đứng của số, に hay không に, だけ.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài "Một ngày ở sở thú" của Lan.',
      ],
    },
    {
      t: 'quiz',
      id: 'b11-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N を [số] ください · N が [số] あります／います · [khoảng thời gian] V · [khoảng] に [số]かい · ～ぐらい · ～だけ',
      items: [
        { q: 'Cho tôi ba quả táo.', answers: ans('りんごを{三|みっ}つください。', 'りんごを{三|さん}こください。'), hint: 'りんご, 三つ' },
        { q: 'Cho tôi năm con tem.', answers: ans('きってを{五|ご}まいください。'), hint: 'きって, 五まい' },
        { q: 'Trong lớp có bốn học sinh.', answers: ans('きょうしつに{学生|がくせい}が{四人|よにん}います。'), hint: 'きょうしつ, 学生, 四人', why: '{四人|よにん} đọc **よ**にん.' },
        { q: 'Gia đình bạn có mấy người?', answers: ans('ごかぞくは{何人|なんにん}ですか。'), hint: 'ごかぞく, 何人' },
        { q: 'Trước ga có hai chiếc xe đạp.', answers: ans('えきの{前|まえ}にじてんしゃが{二|に}だいあります。'), hint: 'えき, じてんしゃ, 二だい' },
        { q: 'Tôi đã đọc hai quyển sách.', answers: ans('{本|ほん}を{二|に}さつ{読|よ}みました。', 'わたしは{本|ほん}を{二|に}さつ{読|よ}みました。'), hint: '本, 二さつ, 読みました', why: 'Sách đếm bằng さつ, không bằng {本|ほん}.' },
        { q: 'Cho tôi một chai bia.', answers: ans('ビールを{一本|いっぽん}ください。', 'ビールを{一本|いっぽん}おねがいします。'), hint: 'ビール, 一本' },
        { q: 'Hôm qua tôi ngủ bảy tiếng.', answers: ans('きのう{七時間|しちじかん}ねました。', 'わたしはきのう{七時間|しちじかん}ねました。', 'きのう{七時間|ななじかん}ねました。'), hint: 'きのう, 七時間, ねました', why: 'Khoảng thời gian không có に.' },
        { q: 'Một tuần tôi chơi quần vợt hai lần.', answers: ans('{一週間|いっしゅうかん}に{二|に}かいテニスをします。', 'わたしは{一週間|いっしゅうかん}に{二|に}かいテニスをします。', 'テニスを{一週間|いっしゅうかん}に{二|に}かいします。'), hint: '一週間, 二かい, テニス' },
        { q: 'Từ nhà đến trường mất bao lâu?', answers: ans('うちから{学校|がっこう}までどのくらいかかりますか。', 'うちから{学校|がっこう}までどのくらいですか。'), hint: 'うち, 学校, どのくらい' },
        { q: 'Mất khoảng một tiếng.', answers: ans('{一時間|いちじかん}ぐらいかかります。', '{一時間|いちじかん}くらいかかります。', '{一時間|いちじかん}ぐらいです。'), hint: '一時間, ぐらい' },
        { q: 'Tôi chỉ có một em trai.', answers: ans('おとうとが{一人|ひとり}だけいます。', 'わたしはおとうとが{一人|ひとり}だけいます。'), hint: 'おとうと, 一人, だけ' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-bt-chon',
      title: 'Chọn từ đúng',
      items: [
        { q: 'おさらを四 ___ {買|か}いました。', options: ['だい', '{本|ほん}', 'さつ', 'まい'], correct: 3, why: 'Đĩa phẳng → まい.' },
        { q: 'あそこに{外国人|がいこくじん}が三 ___ います。', options: ['{人|ひと}', 'つ', 'まい', 'ひき'], correct: 0, why: 'Người → {人|ひと}, đọc さんにん.' },
        { q: 'いぬが一 ___ います。', options: ['ひき', 'びき', 'ぴき', 'つ'], correct: 2, why: '1 + ひき biến âm thành いっぴき. びき chỉ đi với 3 và {何|なん}.' },
        { q: '"Sáu cái ô" đọc là: かさが ___ あります。', options: ['ろくほん', 'ろっぽん', 'ろくぼん', 'むっつほん'], correct: 1, why: '6 + {本|ほん} → ろっぽん. Biến âm ở 1, 3, 6, 8, 10.' },
        { q: 'Câu nào **đúng thứ tự**?', options: ['{二|に}さつをノート{買|か}いました。', 'ノート{二|に}さつが{買|か}いました。', 'ノートを{二|に}さつ{買|か}いました。', '{買|か}いましたノートを{二|に}さつ。'], correct: 2, why: 'Danh từ + を + số + động từ. Động từ luôn ở cuối.' },
        { q: 'なつやすみに{二週間|にしゅうかん} ___ {国|くに}へかえりました。', options: ['không thêm gì', 'thêm に', 'thêm で', 'thêm を'], correct: 0, why: 'Khoảng thời gian đứng thẳng, không có trợ từ.' },
        { q: '{一年|いちねん} ___ {一|いっ}かい{外国|がいこく}へ{行|い}きます。', options: ['で', 'に', 'から', 'を'], correct: 1, why: '"Mỗi năm một lần" → {一年|いちねん}に{一|いっ}かい.' },
        { q: '{9時|くじ} ___ うちへかえりました。', options: ['か月', 'を', 'も', 'ごろ'], correct: 3, why: '"Khoảng 9 giờ" là **mốc** → ごろ. か月 là đơn vị tháng; を, も không mang nghĩa "khoảng".' },
        { q: '「りんごはありますか。」「{二|ふた}つ ___ あります。」（chỉ）', options: ['だけ', 'もう', 'ぜんぶで', 'ごろ'], correct: 0, why: 'Chỉ có hai → {二|ふた}つだけあります.' },
        { q: '「ケーキ、おいしいですね。」「じゃ、___ {一|ひと}つどうぞ。」', options: ['まだ', 'だけ', 'もう', 'とても'], correct: 2, why: 'Mời thêm một cái nữa → もう{一|ひと}つ.' },
        { q: '"Tôi ở Nhật **một tháng**": {日本|にほん}に ___ いました。', options: ['{一月|いちがつ}', '{一か月|いっかげつ}', '{一月|いちがつ}に', '{一日|いちにち}'], correct: 1, why: '{一か月|いっかげつ} = một tháng. {一月|いちがつ} là tháng Một; {一日|いちにち} là một ngày hoặc mùng 1.' },
        { q: '"Tất cả 1.200 yên": ___ {1,200円|せんにひゃくえん}です。', options: ['だけで', 'もうで', 'ぐらいで', 'ぜんぶで'], correct: 3, why: 'ぜんぶで = tổng cộng.' },
      ],
    },
    {
      t: 'build',
      id: 'b11-bt-ghep',
      title: 'Ghép câu — mua đồ, thời gian, tần suất',
      items: [
        { vi: 'Cho tôi hai vé người lớn và một vé trẻ em.', chips: ['おとな', '{二|に}まいと、', '{子|こ}ども', '{一|いち}まい', 'ください。', '{一人|ひとり}'], answer: ['おとな', '{二|に}まいと、', '{子|こ}ども', '{一|いち}まい', 'ください。'], ro: 'Otona nimai to, kodomo ichimai kudasai.' },
        { vi: 'Nhà tôi có hai chiếc ô tô.', chips: ['うちに', '{車|くるま}が', '{二|に}だい', 'あります。', '{二本|にほん}'], answer: ['うちに', '{車|くるま}が', '{二|に}だい', 'あります。'], ro: 'Uchi ni kuruma ga nidai arimasu.' },
        { vi: 'Một ngày tôi uống ba cốc cà phê.', chips: ['{一日|いちにち}に', 'コーヒーを', '{三|さん}ばい', '{飲|の}みます。', '{三本|さんぼん}'], answer: ['{一日|いちにち}に', 'コーヒーを', '{三|さん}ばい', '{飲|の}みます。'], ro: 'Ichinichi ni kōhī o sanbai nomimasu.' },
        { vi: 'Từ ga tới đây mất khoảng 20 phút.', chips: ['えきから', 'ここまで', '{20分|にじゅっぷん}', 'ぐらい', 'かかります。', 'ごろ'], answer: ['えきから', 'ここまで', '{20分|にじゅっぷん}', 'ぐらい', 'かかります。'], ro: 'Eki kara koko made nijuppun gurai kakarimasu.' },
        { vi: 'Người Nhật thì chỉ có anh Tanaka.', chips: ['{日本人|にほんじん}は', 'たなかさん', 'だけ', 'です。', 'もう'], answer: ['{日本人|にほんじん}は', 'たなかさん', 'だけ', 'です。'], ro: 'Nihonjin wa Tanaka-san dake desu.' },
        { vi: 'Mẹ tôi đã ở Nhật một tuần.', chips: ['{母|はは}は', '{日本|にほん}に', '{一週間|いっしゅうかん}', 'いました。', '{一週間|いっしゅうかん}に'], answer: ['{母|はは}は', '{日本|にほん}に', '{一週間|いっしゅうかん}', 'いました。'], ro: 'Haha wa Nihon ni isshūkan imashita.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — どうぶつえんへ{行|い}きました (Một ngày ở sở thú)',
      intro: 'Lan viết nhật ký. Đọc rồi trả lời câu hỏi. Từ mới: **どうぶつえん** = sở thú.',
      paras: [
        { label: '1', text: 'にちようびに、{友|とも}だちと{三人|さんにん}でどうぶつえんへ{行|い}きました。えきからバスで{20分|にじゅっぷん}ぐらいかかりました。チケットは{一|いち}まい{600円|ろっぴゃくえん}です。わたしは{三|さん}まい{買|か}いました。' },
        { label: '2', text: 'どうぶつえんにいろいろなどうぶつがいます。{小|ちい}さいさるが{十|じゅっ}ぴきぐらいいました。{大|おお}きいぞうも{二|に}とういました。キムさんはねこがすきですから、{大|おお}きいねこ、トラの{前|まえ}に{一時間|いちじかん}いました。' },
        { label: '3', text: '{12時|じゅうにじ}にひるごはんを{食|た}べました。わたしはサンドイッチを{二|ふた}つ、キムさんはカレーを{一|ひと}つ{食|た}べました。マイクさんはカレーを{二|ふた}つと、アイスクリームを{三|みっ}つ{食|た}べました。' },
        { label: '4', text: '{午後|ごご}はおみやげの{店|みせ}へ{行|い}きました。わたしははがきを{五|ご}まい{買|か}いました。{二|に}まいは{国|くに}のかぞくに、{三|さん}まいは{友|とも}だちにおくります。わたしは{一か月|いっかげつ}に{一|いっ}かい、かぞくにはがきを{書|か}きます。' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Chủ nhật tôi đi sở thú với bạn, ba người. Từ ga đi xe buýt mất khoảng 20 phút. Vé 600 yên một tấm. Tôi đã mua ba vé.',
        '**2**: Ở sở thú có đủ loại động vật. Có khoảng mười con khỉ nhỏ. Có cả hai con voi to. Kim thích mèo nên đã ở trước chuồng hổ, "con mèo to", một tiếng đồng hồ.',
        '**3**: 12 giờ chúng tôi ăn trưa. Tôi ăn hai cái bánh mì kẹp, Kim ăn một suất cà ri. Mike ăn hai suất cà ri và ba cái kem.',
        '**4**: Buổi chiều chúng tôi ra cửa hàng quà lưu niệm. Tôi mua năm tấm bưu thiếp. Hai tấm gửi cho gia đình ở quê, ba tấm gửi cho bạn. Mỗi tháng tôi viết bưu thiếp cho gia đình một lần.',
        'Từ mới: **さる** = khỉ · **ぞう** = voi (đếm bằng **とう**) · **トラ** = hổ.',
      ],
    },
    {
      t: 'mcq',
      id: 'b11-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Lan trả bao nhiêu tiền vé?', options: ['1.800 yên', '600 yên', '1.200 yên', '2.400 yên'], correct: 0, why: '{一|いち}まい{600円|ろっぴゃくえん}, mua {三|さん}まい → 600 × 3 = 1.800 yên.' },
        { q: 'Ở sở thú có mấy con voi?', options: ['Mười con', 'Hai con', 'Một con', 'Ba con'], correct: 1, why: 'ぞうも{二|に}とういました. Mười con là khỉ.' },
        { q: 'Ai ăn trưa nhiều nhất?', options: ['Lan', 'Kim', 'Mike', 'Ba người ăn bằng nhau'], correct: 2, why: 'Mike ăn hai suất cà ri và ba cái kem. Lan ăn hai bánh mì kẹp, Kim một suất cà ri.' },
        { q: 'Lan gửi mấy tấm bưu thiếp cho gia đình?', options: ['Ba tấm', 'Năm tấm', 'Một tấm', 'Hai tấm'], correct: 3, why: '{二|に}まいは{国|くに}のかぞくに. Ba tấm cho bạn, năm tấm là tổng số.' },
        { q: 'Câu nào **đúng** với bài?', options: ['Họ đi sở thú bằng tàu điện mất 20 phút', 'Kim đứng trước chuồng voi một tiếng', 'Mỗi tháng Lan viết cho gia đình một lần', 'Bốn người cùng đi sở thú'], correct: 2, why: '{一か月|いっかげつ}に{一|いっ}かい、かぞくにはがきを{書|か}きます. Họ đi xe buýt; Kim đứng trước chuồng hổ; nhóm có ba người.' },
      ],
    },
  ],
};

export const BAI_11: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
