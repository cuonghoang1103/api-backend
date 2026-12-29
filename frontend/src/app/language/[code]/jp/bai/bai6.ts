/**
 * KHOÁ JP · Bài 6 — Ăn uống & hằng ngày: N を V ます, 何を・何も, N で (nơi), いつも・よく・ときどき,
 * ～ませんか, ～ましょう (29/12/2026).
 *
 * Soạn theo ../SOAN-BAI.md. Tự viết 100% (hội thoại, ví dụ, bài nghe, bài đọc).
 * Nối tiếp Bài 5 (thể ます 4 dạng, へ・で・と): thêm động từ có tân ngữ và で chỉ nơi
 * diễn ra hành động; lời mời và lời chốt hẹn xây trên chính đuôi ます.
 *
 * Chữ viết: chữ Hán N5 có furigana ({食|た}べます, {飲|の}みます, {魚|さかな});
 * từ có chữ ngoài N5 viết kana (やさい, えいが, おんがく, べんきょうします).
 *
 * Nhân vật & giọng: ラン (Lan, nữ, vai a) · たなかさん (Tanaka, nam, vai b) ·
 * マイクさん (Mike, nam, vai b) · やまだ先生 (nữ, vai c) · キムさん (nữ).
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
  id: 'b6-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: いっしょに 食べませんか・しゅうまつに 何を しましたか',
  goal: 'Nói mình ăn gì, làm gì, ở đâu; kể cuối tuần; rủ bạn đi ăn, đi xem phim; nhận lời hoặc từ chối khéo.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 6 — hôm nay học gì',
      items: [
        '**N を V ます** = làm V với N: ラーメン**を**{食|た}べます (ăn mì). Trợ từ **を** đọc là **o**.',
        '**N（nơi）で V ます** = làm V **ở** N: しょくどう**で**{食|た}べます. Khác **へ** (đi tới) của Bài 5.',
        '**～ませんか** = lời **mời, rủ**: いっしょに{食|た}べ**ませんか** (đi ăn cùng mình không?).',
        '**～ましょう** = "cùng làm nhé!" — dùng để **nhận lời** hoặc **chốt hẹn**: {食|た}べ**ましょう**.',
        'Từ chối khéo: **すみません、にちようびはちょっと……** — bỏ lửng câu là người Nhật hiểu.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 6 bạn nói được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Mẫu câu dùng'],
      rows: [
        ['1. Giờ nghỉ trưa', 'Nói thường ăn trưa ở đâu, ăn gì; rủ bạn đi ăn và chốt giờ.', '～で～を{食|た}べます, いつも, ～ませんか, ～ましょう'],
        ['2. Sáng thứ Hai với cô giáo', 'Kể cuối tuần đã làm gì theo thứ tự.', '{何|なに}をしましたか, それから, ～と～'],
        ['3. Mike rủ đi xem phim', 'Từ chối khéo một ngày, nhận lời ngày khác, hẹn giờ và chỗ gặp.', '～はちょっと……, ～はどうですか, ～ましょうか'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt furigana và romaji rồi đọc lại. Bài này có nhiều động từ mới, nhưng **cách chia vẫn là 4 đuôi của Bài 5**: ～ます・～ません・～ました・～ませんでした. Điều cần để ý là **trợ từ đứng trước động từ**: を (cái gì), で (ở đâu), と (với ai).',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Giờ nghỉ trưa: いっしょにラーメンを{食|た}べませんか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Gần trưa, trong lớp. Tanaka hỏi Lan thường ăn trưa ở đâu, rồi rủ Lan đi ăn mì ở quán trước trường.',
    },
    {
      t: 'dialogue',
      title: 'Trước giờ nghỉ trưa',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさん、いつもどこでひるごはんを{食|た}べますか。', ro: 'Ran-san, itsumo doko de hirugohan o tabemasu ka.', vi: 'Lan ơi, bạn thường ăn trưa ở đâu?' },
        { who: 'ラン', role: 'a', text: 'しょくどうで{食|た}べます。たなかさんは？', ro: 'Shokudō de tabemasu. Tanaka-san wa?', vi: 'Mình ăn ở nhà ăn. Còn anh Tanaka?' },
        { who: 'たなか', role: 'b', text: 'ぼくはよくラーメンを{食|た}べます。{学校|がっこう}の{前|まえ}の{店|みせ}で{食|た}べます。', ro: 'Boku wa yoku rāmen o tabemasu. Gakkō no mae no mise de tabemasu.', vi: 'Mình hay ăn mì ramen. Mình ăn ở quán trước trường.' },
        { who: 'ラン', role: 'a', text: 'ラーメンですか。いいですね。', ro: 'Rāmen desu ka. Ii desu ne.', vi: 'Mì ramen à? Thích nhỉ.' },
        { who: 'たなか', role: 'b', text: '{今日|きょう}、いっしょにラーメンを{食|た}べませんか。', ro: 'Kyō, isshoni rāmen o tabemasen ka.', vi: 'Hôm nay đi ăn ramen cùng mình không?' },
        { who: 'ラン', role: 'a', text: 'ええ、{食|た}べましょう。{何時|なんじ}に{行|い}きますか。', ro: 'Ē, tabemashō. Nanji ni ikimasu ka.', vi: 'Ừ, đi ăn đi. Mấy giờ đi?' },
        { who: 'たなか', role: 'b', text: '{12時|じゅうにじ}に{行|い}きましょう。', ro: 'Jūniji ni ikimashō.', vi: '12 giờ đi nhé.' },
        { who: 'ラン', role: 'a', text: 'はい。じゃ、{12時|じゅうにじ}にロビーで。', ro: 'Hai. Ja, jūniji ni robī de.', vi: 'Ừ. Vậy 12 giờ ở sảnh nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**どこで**{食|た}べますか = ăn **ở đâu**? Hỏi nơi **làm** việc gì thì dùng **で**. (**どこへ** là hỏi đi tới đâu — Bài 5.)',
        '**ラーメンを**{食|た}べます: **を** đứng sau món ăn, đọc là **o**. Tiếng Việt nói "ăn mì", tiếng Nhật nói theo thứ tự "mì – を – ăn".',
        '**いっしょに** = cùng nhau. Đi với **～ませんか** thành lời rủ. Câu này **không** có nghĩa "bạn không ăn à?".',
        '**ええ、{食|た}べましょう** = ừ, đi ăn đi. Nhận lời thì lặp lại động từ với **～ましょう**.',
        '**{12時|じゅうにじ}に{行|い}きましょう** = 12 giờ đi nhé. ～ましょう cũng dùng để **chốt** giờ, chốt chỗ.',
        '**{12時|じゅうにじ}にロビーで** — câu bỏ động từ. Người nghe tự hiểu là "gặp nhau".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'いつもどこでひるごはんを{食|た}べますか。', ro: 'Itsumo doko de hirugohan o tabemasu ka.', vi: 'Bạn thường ăn trưa ở đâu?' },
        { en: 'しょくどうで{食|た}べます。', ro: 'Shokudō de tabemasu.', vi: 'Tôi ăn ở nhà ăn.' },
        { en: 'よくラーメンを{食|た}べます。', ro: 'Yoku rāmen o tabemasu.', vi: 'Tôi hay ăn mì ramen.' },
        { en: 'いっしょにラーメンを{食|た}べませんか。', ro: 'Isshoni rāmen o tabemasen ka.', vi: 'Đi ăn ramen cùng tôi không?' },
        { en: 'ええ、{食|た}べましょう。', ro: 'Ē, tabemashō.', vi: 'Ừ, đi ăn đi.' },
        { en: '{12時|じゅうにじ}に{行|い}きましょう。', ro: 'Jūniji ni ikimashō.', vi: '12 giờ đi nhé.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Sáng thứ Hai: しゅうまつに{何|なに}をしましたか' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai, trước giờ học. Cô Yamada hỏi Lan cuối tuần làm gì. Lan kể lần lượt từng việc, nối bằng **それから** (sau đó). Cô còn hỏi thêm một câu làm Lan hơi ngượng.',
    },
    {
      t: 'dialogue',
      title: 'Trong lớp học',
      lines: [
        { who: 'やまだ先生', role: 'c', text: 'ランさん、しゅうまつに{何|なに}をしましたか。', ro: 'Ran-san, shūmatsu ni nani o shimashita ka.', vi: 'Lan, cuối tuần em đã làm gì?' },
        { who: 'ラン', role: 'a', text: 'どようびにへやのそうじをしました。それから、スーパーでにくとやさいを{買|か}いました。', ro: 'Doyōbi ni heya no sōji o shimashita. Sorekara, sūpā de niku to yasai o kaimashita.', vi: 'Thứ Bảy em dọn phòng ạ. Sau đó em mua thịt và rau ở siêu thị.' },
        { who: 'やまだ先生', role: 'c', text: 'ばんごはんをつくりましたか。', ro: 'Bangohan o tsukurimashita ka.', vi: 'Em nấu bữa tối à?' },
        { who: 'ラン', role: 'a', text: 'はい。キムさんといっしょにフォーをつくりました。', ro: 'Hai. Kimu-san to isshoni fō o tsukurimashita.', vi: 'Vâng. Em nấu phở cùng Kim ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'いいですね。にちようびは？', ro: 'Ii desu ne. Nichiyōbi wa?', vi: 'Hay quá nhỉ. Còn Chủ nhật?' },
        { who: 'ラン', role: 'a', text: 'うちでベトナムのえいがを{見|み}ました。', ro: 'Uchi de Betonamu no eiga o mimashita.', vi: 'Em xem phim Việt Nam ở nhà ạ.' },
        { who: 'やまだ先生', role: 'c', text: 'べんきょうはしましたか。', ro: 'Benkyō wa shimashita ka.', vi: 'Thế em có học bài không?' },
        { who: 'ラン', role: 'a', text: 'えっと……、しませんでした。すみません。', ro: 'Etto……, shimasen deshita. Sumimasen.', vi: 'Dạ… em không ạ. Em xin lỗi cô.' },
        { who: 'やまだ先生', role: 'c', text: '{今日|きょう}はしけんですよ。', ro: 'Kyō wa shiken desu yo.', vi: 'Hôm nay có bài kiểm tra đấy nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**{何|なに}をしましたか** = đã làm gì? **します** = làm. Trước **を**, chữ 何 đọc là **なに**, không đọc なん.',
        '**へやのそうじをしました** = đã dọn phòng. **そうじをします** và **そうじします** cùng nghĩa "dọn dẹp".',
        '**にくとやさいを** — hai món nối bằng **と**, chỉ cần **một** を ở cuối.',
        '**それから** = sau đó. Đứng đầu câu để kể việc tiếp theo.',
        '**べんきょうはしましたか** — ở đây **は thay を** để nhấn: "còn chuyện **học** thì sao?".',
        '**えっと……** = ờ, à… — tiếng ngập ngừng khi đang nghĩ. **よ** cuối câu: báo tin người nghe có thể chưa để ý.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'しゅうまつに{何|なに}をしましたか。', ro: 'Shūmatsu ni nani o shimashita ka.', vi: 'Cuối tuần bạn đã làm gì?' },
        { en: 'スーパーでにくとやさいを{買|か}いました。', ro: 'Sūpā de niku to yasai o kaimashita.', vi: 'Tôi đã mua thịt và rau ở siêu thị.' },
        { en: 'キムさんといっしょにフォーをつくりました。', ro: 'Kimu-san to isshoni fō o tsukurimashita.', vi: 'Tôi đã nấu phở cùng Kim.' },
        { en: 'うちでえいがを{見|み}ました。', ro: 'Uchi de eiga o mimashita.', vi: 'Tôi đã xem phim ở nhà.' },
        { en: 'べんきょうはしませんでした。', ro: 'Benkyō wa shimasen deshita.', vi: 'Còn học thì tôi không học.' },
        { en: 'それから、コーヒーを{飲|の}みました。', ro: 'Sorekara, kōhī o nomimashita.', vi: 'Sau đó tôi uống cà phê.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Mike rủ đi xem phim: にちようびはちょっと……' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mike muốn rủ Lan đi xem phim. Chủ nhật Lan đi làm thêm nên không đi được. Lan không nói thẳng "không" mà bỏ lửng câu. Mike hiểu ngay và đề nghị ngày khác.',
    },
    {
      t: 'dialogue',
      title: 'Tan học',
      lines: [
        { who: 'マイク', role: 'b', text: 'ランさん、にちようびにいっしょにえいがを{見|み}ませんか。', ro: 'Ran-san, nichiyōbi ni isshoni eiga o mimasen ka.', vi: 'Lan ơi, Chủ nhật đi xem phim cùng mình không?' },
        { who: 'ラン', role: 'a', text: 'すみません、にちようびはちょっと……。アルバイトをします。', ro: 'Sumimasen, nichiyōbi wa chotto…… Arubaito o shimasu.', vi: 'Xin lỗi, Chủ nhật thì hơi… Mình đi làm thêm.' },
        { who: 'マイク', role: 'b', text: 'そうですか。じゃ、どようびはどうですか。', ro: 'Sō desu ka. Ja, doyōbi wa dō desu ka.', vi: 'Vậy à. Thế thứ Bảy thì sao?' },
        { who: 'ラン', role: 'a', text: 'どようびはいいですよ。{何|なに}を{見|み}ましょうか。', ro: 'Doyōbi wa ii desu yo. Nani o mimashō ka.', vi: 'Thứ Bảy thì được. Mình xem gì nhỉ?' },
        { who: 'マイク', role: 'b', text: '{日本|にほん}のえいがを{見|み}ましょう。', ro: 'Nihon no eiga o mimashō.', vi: 'Xem phim Nhật đi.' },
        { who: 'ラン', role: 'a', text: 'いいですね。どこで{会|あ}いましょうか。', ro: 'Ii desu ne. Doko de aimashō ka.', vi: 'Hay đấy. Gặp nhau ở đâu nhỉ?' },
        { who: 'マイク', role: 'b', text: '{2時|にじ}にしんじゅくのえきで{会|あ}いましょう。', ro: 'Niji ni Shinjuku no eki de aimashō.', vi: '2 giờ gặp ở ga Shinjuku nhé.' },
        { who: 'ラン', role: 'a', text: 'はい。じゃ、どようびに。', ro: 'Hai. Ja, doyōbi ni.', vi: 'Ừ. Vậy hẹn thứ Bảy nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong đoạn này',
      items: [
        '**～はちょっと……** = "thì hơi…" (không tiện). Chỉ nói tới đây rồi hạ giọng. Đây là cách từ chối lịch sự nhất cho người mới học.',
        'Nói lý do sau đó là được: **アルバイトをします**. Không bắt buộc, nhưng nghe chân thành hơn.',
        '**どようびはどうですか** = thứ Bảy thì sao? — đề nghị một phương án khác.',
        '**いいですよ** = được đấy (đồng ý). Còn **いいですね** = hay quá nhỉ (thích ý kiến đó).',
        '**～ましょうか** = "…nhé? / …nhỉ?" — hỏi ý kiến người kia trước khi chốt: {何|なに}を{見|み}ましょうか.',
        '**{会|あ}いましょう** = gặp nhau nhé ({会|あ}います = gặp). Chỗ gặp dùng **で**: えき**で**{会|あ}いましょう.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'いっしょにえいがを{見|み}ませんか。', ro: 'Isshoni eiga o mimasen ka.', vi: 'Đi xem phim cùng tôi không?' },
        { en: 'すみません、にちようびはちょっと……。', ro: 'Sumimasen, nichiyōbi wa chotto……', vi: 'Xin lỗi, Chủ nhật thì hơi…' },
        { en: 'どようびはどうですか。', ro: 'Doyōbi wa dō desu ka.', vi: 'Thứ Bảy thì sao?' },
        { en: '{何|なに}を{見|み}ましょうか。', ro: 'Nani o mimashō ka.', vi: 'Mình xem gì nhỉ?' },
        { en: 'どこで{会|あ}いましょうか。', ro: 'Doko de aimashō ka.', vi: 'Gặp nhau ở đâu nhỉ?' },
        { en: '{2時|にじ}にえきで{会|あ}いましょう。', ro: 'Niji ni eki de aimashō.', vi: '2 giờ gặp ở ga nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Nhầm hay gặp khi nói theo hội thoại',
      items: [
        'Nói theo thứ tự tiếng Việt: ~~わたしは{食|た}べますラーメン~~ → **わたしはラーメンを{食|た}べます**. Động từ luôn đứng cuối.',
        'Dùng へ cho nơi ăn, nơi học: ~~しょくどうへ{食|た}べます~~ → **しょくどうで{食|た}べます**.',
        'Được rủ mà trả lời ~~はい、{食|た}べません~~ hoặc ~~はい、{食|た}べませんか~~ → **ええ、{食|た}べましょう**.',
        'Từ chối bằng một chữ ~~いいえ~~ nghe rất cộc → **すみません、～はちょっと……**.',
        'Đọc を là "wo": trong lời nói hằng ngày trợ từ này đọc **o**: ラーメン **o** たべます.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b6-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng: ăn uống, học hành, việc hằng ngày, rủ rê',
  goal: 'Nhớ 53 từ: các động từ đi với を, bữa ăn và món ăn, đồ xem – nghe – đọc, từ chỉ mức độ thường xuyên và câu chào khi ăn.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '8 nhóm: **ăn – uống – mua**, **học và giải trí**, **việc hằng ngày**, **bữa ăn – món ăn**, **đồ vật**, **nơi chốn – dụng cụ**, **phó từ**, **câu chào khi ăn**.',
        'Học động từ **kèm trợ từ**: ごはん**を**{食|た}べます, えき**で**{会|あ}います, {7時|しちじ}**に**おきます. Nhớ cả cụm thì sau này không phải nghĩ nên dùng trợ từ nào.',
        'Có một động từ rất tiện: **します** (làm). Ghép với danh từ là có động từ mới: べんきょう**します**, そうじ**します**, さんぽ**します**.',
        'Nhóm I / II / III ghi ở mỗi động từ chưa cần dùng tới ngay. Tới **Bài 14** (thể て) mới cần phân nhóm; giờ chỉ cần thuộc dạng ます.',
      ],
    },
    { t: 'h', text: '1. Ăn – uống – mua – nấu' },
    {
      t: 'vocab',
      items: [
        { w: '{食|た}べます', pos: 'động từ nhóm II', ipa: 'tabemasu', vi: 'ăn', ex: '{毎日|まいにち}やさいを{食|た}べます。', exRo: 'Mainichi yasai o tabemasu.', exVi: 'Ngày nào tôi cũng ăn rau.', more: '食 Hán Việt **THỰC** (như "thực phẩm", "ẩm thực"). Thể từ điển: {食|た}べる.' },
        { w: '{飲|の}みます', pos: 'động từ nhóm I', ipa: 'nomimasu', vi: 'uống', ex: 'コーヒーを{飲|の}みます。', exRo: 'Kōhī o nomimasu.', exVi: 'Tôi uống cà phê.', more: '飲 Hán Việt **ẨM** (như "ẩm thực"). ⚠️ **Uống thuốc** cũng là くすりを{飲|の}みます.' },
        { w: '{買|か}います', pos: 'động từ nhóm I', ipa: 'kaimasu', vi: 'mua', ex: 'スーパーで{魚|さかな}を{買|か}いました。', exRo: 'Sūpā de sakana o kaimashita.', exVi: 'Tôi đã mua cá ở siêu thị.', more: '買 Hán Việt **MÃI** (như "khuyến mãi", "mãi mại"). Nơi mua dùng **で**.' },
        { w: 'つくります', pos: 'động từ nhóm I', ipa: 'tsukurimasu', vi: 'làm ra, nấu', ex: 'うちでばんごはんをつくります。', exRo: 'Uchi de bangohan o tsukurimasu.', exVi: 'Tôi nấu bữa tối ở nhà.', more: 'Dùng cho cả nấu ăn lẫn làm đồ vật: おかしをつくります (làm bánh).' },
      ],
    },
    { t: 'h', text: '2. Học và giải trí' },
    {
      t: 'vocab',
      items: [
        { w: '{見|み}ます', pos: 'động từ nhóm II', ipa: 'mimasu', vi: 'xem, nhìn', ex: 'うちでテレビを{見|み}ます。', exRo: 'Uchi de terebi o mimasu.', exVi: 'Tôi xem ti vi ở nhà.', more: '見 Hán Việt **KIẾN** (như "ý kiến", "kiến thức"). Thể từ điển: 見る.' },
        { w: '{聞|き}きます', pos: 'động từ nhóm I', ipa: 'kikimasu', vi: 'nghe; hỏi', ex: '{電車|でんしゃ}でおんがくを{聞|き}きます。', exRo: 'Densha de ongaku o kikimasu.', exVi: 'Tôi nghe nhạc trên tàu điện.', more: '聞 Hán Việt **VĂN** (như "kiến văn", "tân văn"). Có hai nghĩa: **nghe** nhạc, và **hỏi** ai đó.' },
        { w: '{読|よ}みます', pos: 'động từ nhóm I', ipa: 'yomimasu', vi: 'đọc', ex: 'としょかんで{本|ほん}を{読|よ}みます。', exRo: 'Toshokan de hon o yomimasu.', exVi: 'Tôi đọc sách ở thư viện.', more: '読 Hán Việt **ĐỘC** (như "độc giả").' },
        { w: '{書|か}きます', pos: 'động từ nhóm I', ipa: 'kakimasu', vi: 'viết', ex: '{日本語|にほんご}でてがみを{書|か}きます。', exRo: 'Nihongo de tegami o kakimasu.', exVi: 'Tôi viết thư bằng tiếng Nhật.', more: '書 Hán Việt **THƯ** (như "thư viện", "thư pháp"). **{日本語|にほんご}で** = bằng tiếng Nhật.' },
        { w: 'べんきょうします', pos: 'động từ nhóm III', ipa: 'benkyō shimasu', vi: 'học (học bài)', ex: '{毎日|まいにち}{日本語|にほんご}をべんきょうします。', exRo: 'Mainichi Nihongo o benkyō shimasu.', exVi: 'Ngày nào tôi cũng học tiếng Nhật.', more: 'Chữ Hán 勉強 (MIỄN CƯỠNG). Cũng nói べんきょう**を**します. ⚠️ Nói môn học thì chỉ một を: {日本語|にほんご}を べんきょうします **hoặc** {日本語|にほんご}の べんきょうを します.' },
        { w: 'します', pos: 'động từ nhóm III (bất quy tắc)', ipa: 'shimasu', vi: 'làm', ex: 'あした{何|なに}をしますか。', exRo: 'Ashita nani o shimasu ka.', exVi: 'Ngày mai bạn làm gì?', more: 'Đi với rất nhiều danh từ: しゅくだいをします (làm bài tập), アルバイトをします (làm thêm).' },
        { w: 'とります', pos: 'động từ nhóm I', ipa: 'torimasu', vi: 'chụp (ảnh)', ex: 'こうえんでしゃしんをとりました。', exRo: 'Kōen de shashin o torimashita.', exVi: 'Tôi đã chụp ảnh ở công viên.', more: 'Nói đủ cụm **しゃしんをとります**. Ngoài đời cũng gặp chữ Hán 撮ります.' },
      ],
    },
    { t: 'h', text: '3. Việc hằng ngày' },
    {
      t: 'vocab',
      items: [
        { w: 'おきます', pos: 'động từ nhóm II', ipa: 'okimasu', vi: 'thức dậy', ex: '{毎日|まいにち}{6時|ろくじ}におきます。', exRo: 'Mainichi rokuji ni okimasu.', exVi: 'Hằng ngày tôi dậy lúc 6 giờ.', more: 'Giờ thức dậy đi với **に**. Không có を: "dậy" không cần tân ngữ.' },
        { w: 'ねます', pos: 'động từ nhóm II', ipa: 'nemasu', vi: 'đi ngủ, ngủ', ex: '{何時|なんじ}にねますか。', exRo: 'Nanji ni nemasu ka.', exVi: 'Mấy giờ bạn đi ngủ?', more: 'Trái nghĩa với おきます.' },
        { w: 'はたらきます', pos: 'động từ nhóm I', ipa: 'hatarakimasu', vi: 'làm việc, đi làm', ex: 'コンビニではたらきます。', exRo: 'Konbini de hatarakimasu.', exVi: 'Tôi làm việc ở cửa hàng tiện lợi.', more: 'Nơi làm việc dùng **で**. Hỏi nghề thì vẫn nói おしごとは{何|なん}ですか (Bài 1).' },
        { w: '{会|あ}います', pos: 'động từ nhóm I', ipa: 'aimasu', vi: 'gặp', ex: 'えきで{友|とも}だちに{会|あ}います。', exRo: 'Eki de tomodachi ni aimasu.', exVi: 'Tôi gặp bạn ở ga.', more: '会 Hán Việt **HỘI** (như "hội ngộ"). ⚠️ Người mình gặp đi với **に**, không dùng を: {友|とも}だち**に**{会|あ}います.' },
        { w: 'さんぽします', pos: 'động từ nhóm III', ipa: 'sanpo shimasu', vi: 'đi dạo', ex: 'あさ、こうえんをさんぽします。', exRo: 'Asa, kōen o sanpo shimasu.', exVi: 'Buổi sáng tôi đi dạo trong công viên.', more: '⚠️ Nơi mình **đi qua, đi dọc theo** dùng **を**: こうえん**を**さんぽします. Đây là một を khác, không phải tân ngữ.' },
        { w: '{買|か}いものします', pos: 'động từ nhóm III', ipa: 'kaimono shimasu', vi: 'mua sắm, đi chợ', ex: 'にちようびにデパートで{買|か}いものします。', exRo: 'Nichiyōbi ni depāto de kaimono shimasu.', exVi: 'Chủ nhật tôi mua sắm ở trung tâm thương mại.', more: 'Cũng nói {買|か}いものを します. {買|か}います là "mua (món gì)", {買|か}いものします là "đi mua sắm" nói chung.' },
        { w: '{休|やす}みます', pos: 'động từ nhóm I', ipa: 'yasumimasu', vi: 'nghỉ; nghỉ học, nghỉ làm', ex: 'ちょっと{休|やす}みましょう。', exRo: 'Chotto yasumimashō.', exVi: 'Nghỉ một chút đi.', more: 'Động từ của {休|やす}み (Bài 4). Nghỉ học là {学校|がっこう}**を**{休|やす}みます.' },
        { w: 'そうじします', pos: 'động từ nhóm III', ipa: 'sōji shimasu', vi: 'dọn dẹp, lau dọn', ex: 'にちようびにへやをそうじします。', exRo: 'Nichiyōbi ni heya o sōji shimasu.', exVi: 'Chủ nhật tôi dọn phòng.', more: 'Cũng nói へやの そうじを します.' },
      ],
    },
    { t: 'h', text: '4. Bữa ăn – món ăn – đồ uống' },
    {
      t: 'vocab',
      items: [
        { w: 'ごはん', pos: 'danh từ', ipa: 'gohan', vi: 'cơm; bữa ăn', ex: '{毎日|まいにち}ごはんを{食|た}べます。', exRo: 'Mainichi gohan o tabemasu.', exVi: 'Ngày nào tôi cũng ăn cơm.', more: 'Vừa là **cơm** vừa là **bữa ăn**, giống "ăn cơm" trong tiếng Việt.' },
        { w: 'あさごはん', pos: 'danh từ', ipa: 'asagohan', vi: 'bữa sáng', ex: '{7時|しちじ}にあさごはんを{食|た}べます。', exRo: 'Shichiji ni asagohan o tabemasu.', exVi: 'Tôi ăn sáng lúc 7 giờ.', more: 'あさ (sáng) + ごはん.' },
        { w: 'ひるごはん', pos: 'danh từ', ipa: 'hirugohan', vi: 'bữa trưa', ex: 'しょくどうでひるごはんを{食|た}べました。', exRo: 'Shokudō de hirugohan o tabemashita.', exVi: 'Tôi đã ăn trưa ở nhà ăn.', more: 'ひる (trưa) + ごはん.' },
        { w: 'ばんごはん', pos: 'danh từ', ipa: 'bangohan', vi: 'bữa tối', ex: 'かぞくとばんごはんを{食|た}べます。', exRo: 'Kazoku to bangohan o tabemasu.', exVi: 'Tôi ăn tối cùng gia đình.', more: 'ばん (tối) + ごはん.' },
        { w: 'にく', pos: 'danh từ', ipa: 'niku', vi: 'thịt', ex: 'にくを{食|た}べません。', exRo: 'Niku o tabemasen.', exVi: 'Tôi không ăn thịt.', more: 'ぎゅうにく = thịt bò, ぶたにく = thịt lợn, とりにく = thịt gà.' },
        { w: '{魚|さかな}', pos: 'danh từ', ipa: 'sakana', vi: 'cá', ex: 'よく{魚|さかな}を{食|た}べます。', exRo: 'Yoku sakana o tabemasu.', exVi: 'Tôi hay ăn cá.', more: '{魚|さかな} Hán Việt **NGƯ** (như "ngư dân").' },
        { w: 'やさい', pos: 'danh từ', ipa: 'yasai', vi: 'rau', ex: 'スーパーでやさいを{買|か}います。', exRo: 'Sūpā de yasai o kaimasu.', exVi: 'Tôi mua rau ở siêu thị.', more: 'Chữ Hán 野菜 (DÃ THÁI).' },
        { w: 'くだもの', pos: 'danh từ', ipa: 'kudamono', vi: 'hoa quả, trái cây', ex: 'あさ、くだものを{食|た}べます。', exRo: 'Asa, kudamono o tabemasu.', exVi: 'Buổi sáng tôi ăn hoa quả.', more: 'りんご = táo, バナナ = chuối, みかん = quýt.' },
        { w: 'たまご', pos: 'danh từ', ipa: 'tamago', vi: 'trứng', ex: 'あさごはんにたまごを{食|た}べます。', exRo: 'Asagohan ni tamago o tabemasu.', exVi: 'Bữa sáng tôi ăn trứng.', more: 'あさごはん**に** = cho bữa sáng, vào bữa sáng.' },
        { w: 'ぎゅうにゅう', pos: 'danh từ', ipa: 'gyūnyū', vi: 'sữa bò', ex: '{毎日|まいにち}ぎゅうにゅうを{飲|の}みます。', exRo: 'Mainichi gyūnyū o nomimasu.', exVi: 'Ngày nào tôi cũng uống sữa.', more: 'Chữ Hán 牛乳 (NGƯU NHŨ).' },
        { w: 'ラーメン', pos: 'danh từ', ipa: 'rāmen', vi: 'mì ramen', ex: '{友|とも}だちとラーメンを{食|た}べました。', exRo: 'Tomodachi to rāmen o tabemashita.', exVi: 'Tôi đã ăn mì ramen với bạn.', more: 'Người Nhật ăn mì được phép húp thành tiếng.' },
        { w: 'すし', pos: 'danh từ', ipa: 'sushi', vi: 'sushi', ex: '{友|とも}だちとすしを{食|た}べます。', exRo: 'Tomodachi to sushi o tabemasu.', exVi: 'Tôi ăn sushi với bạn.', more: 'Ăn bằng đũa hay bằng tay đều được.' },
        { w: 'フォー', pos: 'danh từ', ipa: 'fō', vi: 'phở', ex: 'ベトナムで{毎日|まいにち}フォーを{食|た}べました。', exRo: 'Betonamu de mainichi fō o tabemashita.', exVi: 'Hồi ở Việt Nam ngày nào tôi cũng ăn phở.', more: 'Món để giới thiệu nước mình: フォーは ベトナムの りょうりです.' },
        { w: 'りょうり', pos: 'danh từ', ipa: 'ryōri', vi: 'món ăn; việc nấu ăn', ex: 'これはベトナムのりょうりです。', exRo: 'Kore wa Betonamu no ryōri desu.', exVi: 'Đây là món ăn Việt Nam.', more: 'Chữ Hán 料理 (LIỆU LÝ). **りょうりを します** = nấu ăn.' },
      ],
    },
    { t: 'h', text: '5. Đồ xem – nghe – đọc – viết' },
    {
      t: 'vocab',
      items: [
        { w: 'えいが', pos: 'danh từ', ipa: 'eiga', vi: 'phim (điện ảnh)', ex: 'しゅうまつにえいがを{見|み}ます。', exRo: 'Shūmatsu ni eiga o mimasu.', exVi: 'Cuối tuần tôi xem phim.', more: 'Rạp chiếu phim: えいが**かん** (Bài 5).' },
        { w: 'おんがく', pos: 'danh từ', ipa: 'ongaku', vi: 'âm nhạc', ex: 'よく{日本|にほん}のおんがくを{聞|き}きます。', exRo: 'Yoku Nihon no ongaku o kikimasu.', exVi: 'Tôi hay nghe nhạc Nhật.', more: 'Chữ Hán 音楽 (ÂM NHẠC) — giống hệt tiếng Việt.' },
        { w: 'まんが', pos: 'danh từ', ipa: 'manga', vi: 'truyện tranh', ex: '{日本語|にほんご}のまんがを{読|よ}みます。', exRo: 'Nihongo no manga o yomimasu.', exVi: 'Tôi đọc truyện tranh tiếng Nhật.', more: 'Chữ Hán 漫画 (MẠN HOẠ).' },
        { w: 'しゃしん', pos: 'danh từ', ipa: 'shashin', vi: 'ảnh, bức ảnh', ex: 'これはかぞくのしゃしんです。', exRo: 'Kore wa kazoku no shashin desu.', exVi: 'Đây là ảnh gia đình tôi.', more: 'Đi với とります: しゃしんを とります.' },
        { w: 'てがみ', pos: 'danh từ', ipa: 'tegami', vi: 'thư (viết tay)', ex: '{母|はは}にてがみを{書|か}きます。', exRo: 'Haha ni tegami o kakimasu.', exVi: 'Tôi viết thư cho mẹ.', more: 'Chữ Hán 手紙 (THỦ CHỈ). ⚠️ Trong tiếng Trung, hai chữ này nghĩa là giấy vệ sinh.' },
        { w: 'しゅくだい', pos: 'danh từ', ipa: 'shukudai', vi: 'bài tập về nhà', ex: 'うちでしゅくだいをします。', exRo: 'Uchi de shukudai o shimasu.', exVi: 'Tôi làm bài tập ở nhà.', more: 'Chữ Hán 宿題. Đi với **します**.' },
      ],
    },
    { t: 'h', text: '6. Nơi chốn – dụng cụ ăn' },
    {
      t: 'vocab',
      items: [
        { w: 'レストラン', pos: 'danh từ', ipa: 'resutoran', vi: 'nhà hàng', ex: 'レストランでばんごはんを{食|た}べます。', exRo: 'Resutoran de bangohan o tabemasu.', exVi: 'Tôi ăn tối ở nhà hàng.', more: 'Thường chỉ nhà hàng kiểu Tây. Quán ăn bình dân: しょくどう.' },
        { w: 'きっさてん', pos: 'danh từ', ipa: 'kissaten', vi: 'quán cà phê', ex: 'きっさてんでコーヒーを{飲|の}みました。', exRo: 'Kissaten de kōhī o nomimashita.', exVi: 'Tôi đã uống cà phê ở quán.', more: 'Có âm ngắt っ: ki-**s**-sa-ten. Quán kiểu mới hay gọi là カフェ.' },
        { w: 'りょう', pos: 'danh từ', ipa: 'ryō', vi: 'ký túc xá', ex: 'りょうでべんきょうします。', exRo: 'Ryō de benkyō shimasu.', exVi: 'Tôi học ở ký túc xá.', more: 'Trường âm nằm sau りょ: **ryō**. Đã gặp ở Bài 5.' },
        { w: 'はし', pos: 'danh từ', ipa: 'hashi', vi: 'đũa', ex: 'はしでごはんを{食|た}べます。', exRo: 'Hashi de gohan o tabemasu.', exVi: 'Tôi ăn cơm bằng đũa.', more: '**で** ở đây = bằng (dụng cụ), giống {電車|でんしゃ}**で** của Bài 5. はし còn có nghĩa "cây cầu", khác cao độ.' },
      ],
    },
    { t: 'h', text: '7. Thường xuyên tới đâu, rồi sao nữa' },
    {
      t: 'vocab',
      items: [
        { w: 'いつも', pos: 'phó từ', ipa: 'itsumo', vi: 'luôn luôn, lúc nào cũng, thường', ex: 'いつもしょくどうで{食|た}べます。', exRo: 'Itsumo shokudō de tabemasu.', exVi: 'Tôi lúc nào cũng ăn ở nhà ăn.', more: 'Mức cao nhất. Đứng trước cụm "cái gì を / ở đâu で".' },
        { w: 'よく', pos: 'phó từ', ipa: 'yoku', vi: 'hay, thường', ex: 'よくえいがを{見|み}ます。', exRo: 'Yoku eiga o mimasu.', exVi: 'Tôi hay xem phim.', more: 'Mức dưới いつも. ⚠️ よく còn nghĩa "tốt, kỹ".' },
        { w: 'ときどき', pos: 'phó từ', ipa: 'tokidoki', vi: 'thỉnh thoảng', ex: 'ときどき{魚|さかな}を{食|た}べます。', exRo: 'Tokidoki sakana o tabemasu.', exVi: 'Thỉnh thoảng tôi ăn cá.', more: 'Mức dưới よく. Cả ba từ này đi với câu khẳng định.' },
        { w: 'それから', pos: 'liên từ', ipa: 'sorekara', vi: 'sau đó, rồi', ex: 'あさごはんを{食|た}べます。それから、{学校|がっこう}へ{行|い}きます。', exRo: 'Asagohan o tabemasu. Sorekara, gakkō e ikimasu.', exVi: 'Tôi ăn sáng. Sau đó tôi đi học.', more: 'Đặt **đầu câu thứ hai**.' },
        { w: 'いっしょに', pos: 'phó từ', ipa: 'isshoni', vi: 'cùng nhau', ex: 'いっしょに{行|い}きませんか。', exRo: 'Isshoni ikimasen ka.', exVi: 'Bạn đi cùng tôi không?', more: 'Người đi cùng đứng trước: {友|とも}だち**と**いっしょに.' },
        { w: 'ちょっと', pos: 'phó từ', ipa: 'chotto', vi: 'một chút; hơi… (từ chối)', ex: 'すみません、あしたはちょっと……。', exRo: 'Sumimasen, ashita wa chotto……', exVi: 'Xin lỗi, ngày mai thì hơi…', more: 'Hai cách dùng: ちょっと{飲|の}みます (uống một chút) và câu từ chối bỏ lửng.' },
        { w: 'ぜひ', pos: 'phó từ', ipa: 'zehi', vi: 'nhất định, rất muốn', ex: 'いっしょに{食|た}べませんか。——ええ、ぜひ。', exRo: 'Isshoni tabemasen ka. — Ē, zehi.', exVi: 'Ăn cùng tôi không? — Ồ, nhất định rồi.', more: 'Trả lời **ええ、ぜひ** nghe nhiệt tình.' },
      ],
    },
    { t: 'h', text: '8. Câu chào khi ăn' },
    {
      t: 'vocab',
      items: [
        { w: 'いただきます', pos: 'câu chào', ipa: 'itadakimasu', vi: 'mời cả nhà / xin phép ăn (nói trước khi ăn)', ex: 'いただきます。', exRo: 'Itadakimasu.', exVi: 'Mời mọi người, tôi xin phép ăn.', more: 'Nói khi bắt đầu ăn, kể cả khi ăn một mình. Nghĩa gốc: "tôi xin nhận".' },
        { w: 'ごちそうさまでした', pos: 'câu chào', ipa: 'gochisōsama deshita', vi: 'cảm ơn vì bữa ăn (nói khi ăn xong)', ex: 'ごちそうさまでした。', exRo: 'Gochisōsama deshita.', exVi: 'Cảm ơn vì bữa ăn.', more: 'Ra khỏi quán nói câu này với chủ quán rất đẹp. Thân mật: ごちそうさま.' },
        { w: 'かんぱい', pos: 'thán từ', ipa: 'kanpai', vi: 'cạn ly, dô', ex: 'みんなでかんぱい！', exRo: 'Minna de kanpai!', exVi: 'Mọi người cùng cạn ly nào!', more: 'Chữ Hán 乾杯 (CAN BÔI).' },
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay nhầm khi học từ Bài 6',
      items: [
        '**きます** (đến) ≠ **ききます** (nghe) ≠ **かきます** (viết) ≠ **かいます** (mua). Bốn từ chỉ khác nhau một âm, tập đọc cả nhóm cho quen tai.',
        '**{食|た}べます** (ăn) ≠ **{飲|の}みます** (uống): **súp** húp bằng miệng, không nhai thì người Nhật hay nói スープを**{飲|の}みます**, tuy tiếng Việt nói "ăn súp".',
        '**{見|み}ます** dùng cho cả "nhìn", "xem", "ngắm". **{聞|き}きます** dùng cho cả "nghe" và "hỏi".',
        '**よく** (hay, thường) ≠ **いつも** (lúc nào cũng). Đừng dùng いつも cho việc chỉ thỉnh thoảng mới làm.',
        '**おきます** (thức dậy) và **ねます** (đi ngủ) **không đi với を**: ~~{7時|しちじ}をおきます~~ → **{7時|しちじ}におきます**.',
      ],
    },
    {
      t: 'table',
      caption: 'Bảng cụm từ — học cả ba phần: danh từ + trợ từ + động từ',
      head: ['Nghĩa', 'Cụm tiếng Nhật', 'Romaji'],
      rows: [
        ['ăn cơm', 'ごはんを{食|た}べます', 'gohan o tabemasu'],
        ['uống nước', '{水|みず}を{飲|の}みます', 'mizu o nomimasu'],
        ['xem ti vi', 'テレビを{見|み}ます', 'terebi o mimasu'],
        ['nghe nhạc', 'おんがくを{聞|き}きます', 'ongaku o kikimasu'],
        ['đọc báo', '{新聞|しんぶん}を{読|よ}みます', 'shinbun o yomimasu'],
        ['viết thư', 'てがみを{書|か}きます', 'tegami o kakimasu'],
        ['chụp ảnh', 'しゃしんをとります', 'shashin o torimasu'],
        ['làm bài tập', 'しゅくだいをします', 'shukudai o shimasu'],
        ['gặp bạn', '{友|とも}だち**に**{会|あ}います', 'tomodachi ni aimasu'],
        ['dậy lúc 6 giờ', '{6時|ろくじ}**に**おきます', 'rokuji ni okimasu'],
      ],
    },
    {
      t: 'mcq',
      id: 'b6-tv-nghia',
      title: 'Kiểm tra nghĩa từ — Bài 6',
      items: [
        { q: '**{聞|き}きます** là gì?', options: ['viết; vẽ', 'nghe; hỏi', 'mua; sắm', 'đến; tới'], correct: 1, why: '{聞|き}きます (ききます) = nghe, hỏi. Viết là {書|か}きます, mua là {買|か}います, đến là {来|き}ます.' },
        { q: '"Đọc truyện tranh" là:', options: ['まんがを{書|か}きます', 'まんがを{聞|き}きます', 'まんがを{読|よ}みます', 'まんがをつくります'], correct: 2, why: 'Đọc = {読|よ}みます. {書|か}きます = viết/vẽ, {聞|き}きます = nghe, つくります = làm ra.' },
        { q: '**ときどき** nghĩa là:', options: ['thỉnh thoảng', 'lúc nào cũng', 'hằng ngày', 'sau đó'], correct: 0, why: 'ときどき = thỉnh thoảng. Lúc nào cũng = いつも, hằng ngày = {毎日|まいにち}, sau đó = それから.' },
        { q: '"Bữa trưa" là:', options: ['ひるごはん', 'あさごはん', 'ばんごはん', 'ひるやすみ'], correct: 0, why: 'ひる = trưa. あさごはん = bữa sáng, ばんごはん = bữa tối, ひる{休|やす}み = giờ nghỉ trưa.' },
        { q: '"Chụp ảnh" là:', options: ['しゃしんをつくります', 'しゃしんを{見|み}ます', 'しゃしんを{書|か}きます', 'しゃしんをとります'], correct: 3, why: 'Ảnh đi với とります. しゃしんを{見|み}ます là "xem ảnh"; しゃしんをつくります và しゃしんを{書|か}きます không có nghĩa "chụp ảnh".' },
        { q: 'Trước khi ăn, người Nhật nói:', options: ['ごちそうさまでした', 'いってきます', 'いただきます', 'かんぱい'], correct: 2, why: 'いただきます nói trước khi ăn. ごちそうさまでした nói sau khi ăn, いってきます nói khi ra khỏi nhà, かんぱい nói khi nâng ly.' },
        { q: '**きっさてん** là:', options: ['nhà ăn', 'quán cà phê', 'siêu thị', 'bưu điện'], correct: 1, why: 'きっさてん = quán cà phê. Nhà ăn = しょくどう, siêu thị = スーパー, bưu điện = ゆうびんきょく.' },
        { q: '"Dậy lúc 6 giờ" là:', options: ['{6時|ろくじ}にねます', '{6時|ろくじ}をおきます', '{6時|ろくじ}にかえります', '{6時|ろくじ}におきます'], correct: 3, why: 'おきます = thức dậy, giờ đi với に. ねます = đi ngủ, かえります = về; {6時|ろくじ}を là sai trợ từ.' },
        { q: '**魚** đọc và nghĩa là:', options: ['さかな — cá', 'にく — thịt', 'やさい — rau', 'たまご — trứng'], correct: 0, why: '魚 đọc さかな, nghĩa là cá. Ba lựa chọn kia ghép đúng từ với nghĩa, nhưng không phải cách đọc chữ 魚.' },
        { q: '**それから** dùng để:', options: ['nêu lý do của việc', 'kể việc tiếp theo', 'từ chối lời mời', 'hỏi mấy giờ'], correct: 1, why: 'それから = "sau đó", nối việc sau vào việc trước. Từ chối thì dùng ちょっと……, hỏi giờ thì dùng {何時|なんじ}ですか.' },
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b6-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp: N を V ます, 何を・何も, N で (nơi), いつも・よく・ときどき, 〜ませんか, 〜ましょう',
  goal: 'Nói làm gì với cái gì, ở đâu, thường xuyên tới mức nào; mời, nhận lời, từ chối và chốt hẹn đúng phép lịch sự.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      items: [
        '**7 điểm**: ① N を V ます ② {何|なに}を／{何|なに}も ③ N（nơi）で V ④ phân biệt で・へ・に ⑤ いつも・よく・ときどき, それから ⑥ ～ませんか (mời) ⑦ ～ましょう／～ましょうか (cùng làm, chốt).',
        'Vẫn là **4 đuôi ます** của Bài 5. Bài này chỉ thêm **động từ mới** và **trợ từ mới**.',
        'Mỗi trợ từ trả lời một câu hỏi: **を** = cái gì? · **で** = ở đâu? bằng gì? · **と** = với ai? · **に** = lúc mấy giờ?',
      ],
    },

    /* ── Điểm 1 ── */
    { t: 'h', text: '① N を V ます — Làm V với N' },
    {
      t: 'p',
      text: '**を** đứng sau thứ **chịu tác động** của hành động: thứ mình ăn, uống, xem, đọc, mua… Viết bằng chữ **を** nhưng đọc là **o**. Thứ tự ngược với tiếng Việt: Việt nói "**ăn** cơm", Nhật nói "**cơm** – を – **ăn**". Chữ を gần như chỉ dùng làm trợ từ, nên thấy を là biết từ đứng ngay trước nó là tân ngữ hoặc nơi đi qua.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N を V ます',
          vi: 'Làm V với N',
          examples: [
            { en: 'ごはんを{食|た}べます。', ro: 'Gohan o tabemasu.', vi: 'Tôi ăn cơm.' },
            { en: '{水|みず}を{飲|の}みます。', ro: 'Mizu o nomimasu.', vi: 'Tôi uống nước.' },
            { en: '{毎日|まいにち}{新聞|しんぶん}を{読|よ}みます。', ro: 'Mainichi shinbun o yomimasu.', vi: 'Hằng ngày tôi đọc báo.' },
            { en: 'きのうくつを{買|か}いました。', ro: 'Kinō kutsu o kaimashita.', vi: 'Hôm qua tôi đã mua giày.' },
            { en: 'マイクさんは{魚|さかな}を{食|た}べません。', ro: 'Maiku-san wa sakana o tabemasen.', vi: 'Mike không ăn cá.' },
          ],
        },
        {
          formula: 'N1 と N2 を V ます',
          vi: 'Làm V với N1 và N2 (chỉ một を)',
          examples: [
            { en: 'パンとたまごを{食|た}べます。', ro: 'Pan to tamago o tabemasu.', vi: 'Tôi ăn bánh mì và trứng.' },
            { en: '{本|ほん}とノートを{買|か}いました。', ro: 'Hon to nōto o kaimashita.', vi: 'Tôi đã mua sách và vở.' },
          ],
        },
        {
          formula: 'N を します ／ N します',
          vi: 'Làm việc N',
          examples: [
            { en: 'しゅくだいをします。', ro: 'Shukudai o shimasu.', vi: 'Tôi làm bài tập.' },
            { en: 'にちようびにそうじします。', ro: 'Nichiyōbi ni sōji shimasu.', vi: 'Chủ nhật tôi dọn dẹp.' },
            { en: '{日本語|にほんご}をべんきょうします。', ro: 'Nihongo o benkyō shimasu.', vi: 'Tôi học tiếng Nhật.' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp',
      lines: [
        { who: 'たなか', role: 'b', text: 'ランさんはにくを{食|た}べますか。', ro: 'Ran-san wa niku o tabemasu ka.', vi: 'Lan có ăn thịt không?' },
        { who: 'ラン', role: 'a', text: 'はい、{食|た}べます。', ro: 'Hai, tabemasu.', vi: 'Có, mình ăn.' },
        { who: 'たなか', role: 'b', text: '{魚|さかな}も{食|た}べますか。', ro: 'Sakana mo tabemasu ka.', vi: 'Bạn cũng ăn cá chứ?' },
        { who: 'ラン', role: 'a', text: 'いいえ、{魚|さかな}は{食|た}べません。', ro: 'Iie, sakana wa tabemasen.', vi: 'Không, cá thì mình không ăn.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý: も và は thay chỗ を',
      items: [
        '"**Cũng** ăn cá" = {魚|さかな}**も**{食|た}べます. も **thay** を, không đứng cùng: ~~{魚|さかな}をも{食|た}べます~~.',
        'Trong câu phủ định, **は** hay thay を để so sánh: {魚|さかな}**は**{食|た}べません (cá **thì** không ăn, còn thứ khác thì ăn). Nói {魚|さかな}を{食|た}べません vẫn đúng, chỉ là không có ý so sánh.',
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ を ＿＿ます。',
      head: ['Ý', 'Câu', 'Romaji'],
      rows: [
        ['uống trà', 'おちゃを{飲|の}みます。', 'Ocha o nomimasu.'],
        ['xem phim', 'えいがを{見|み}ます。', 'Eiga o mimasu.'],
        ['nghe nhạc', 'おんがくを{聞|き}きます。', 'Ongaku o kikimasu.'],
        ['viết thư', 'てがみを{書|か}きます。', 'Tegami o kakimasu.'],
        ['chụp ảnh', 'しゃしんをとります。', 'Shashin o torimasu.'],
      ],
    },
    { t: 'rule', formula: 'N を V ます', vi: 'を (đọc o) đứng sau thứ được ăn, uống, xem, mua…; động từ đứng cuối.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Bỏ quên を: ~~わたしはごはん{食|た}べます~~. Người Nhật có bỏ を khi nói thân mật, nhưng khi học và khi thi phải viết đủ **ごはんを{食|た}べます**.',
        'Dùng を cho nơi đến: ~~{学校|がっこう}を{行|い}きます~~ → **{学校|がっこう}へ{行|い}きます**.',
        'Hai chữ を: ~~{日本語|にほんご}をべんきょうをします~~ → **{日本語|にほんご}をべんきょうします**.',
        '**Không phải** cứ tiếng Việt có tân ngữ là dùng を. "Gặp bạn" là {友|とも}だち**に**{会|あ}います. "Thích N", "hiểu N" dùng が (Bài 9).',
        'Ngược lại, có vài を **không** phải tân ngữ: nơi đi qua (こうえん**を**さんぽします) và nơi rời khỏi, ví dụ xuống xe. Gặp thì nhận ra là đủ.',
      ],
    },

    /* ── Điểm 2 ── */
    { t: 'h', text: '② {何|なに}を V ますか ・ {何|なに}も V ません — Làm gì? Không làm gì cả' },
    {
      t: 'p',
      text: 'Hỏi "cái gì" thì thay N bằng **{何|なに}**: **{何|なに}を**{食|た}べますか. Trước を, が, も chữ 何 đọc **なに**. Trước です, の và trước âm t, d, n thì thường đọc **なん** ({何|なん}ですか, {何|なん}の{本|ほん}). "Không … gì cả" = **{何|なに}も** + động từ **phủ định** — cùng khuôn với どこへも của Bài 5.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: '{何|なに}を V ますか',
          vi: '(Làm) cái gì?',
          examples: [
            { en: 'あさ、{何|なに}を{食|た}べますか。——パンを{食|た}べます。', ro: 'Asa, nani o tabemasu ka. — Pan o tabemasu.', vi: 'Buổi sáng bạn ăn gì? — Tôi ăn bánh mì.' },
            { en: 'きのう{何|なに}をしましたか。——うちで{本|ほん}を{読|よ}みました。', ro: 'Kinō nani o shimashita ka. — Uchi de hon o yomimashita.', vi: 'Hôm qua bạn làm gì? — Tôi đọc sách ở nhà.' },
            { en: 'デパートで{何|なに}を{買|か}いましたか。——かばんを{買|か}いました。', ro: 'Depāto de nani o kaimashita ka. — Kaban o kaimashita.', vi: 'Bạn mua gì ở trung tâm thương mại? — Tôi mua cái cặp.' },
          ],
        },
        {
          formula: '{何|なに}も V ません／ませんでした',
          vi: 'Không (làm) gì cả',
          examples: [
            { en: 'けさ{何|なに}も{食|た}べませんでした。', ro: 'Kesa nani mo tabemasen deshita.', vi: 'Sáng nay tôi không ăn gì cả.' },
            { en: 'きのう{何|なに}をしましたか。——{何|なに}もしませんでした。', ro: 'Kinō nani o shimashita ka. — Nani mo shimasen deshita.', vi: 'Hôm qua bạn làm gì? — Tôi chẳng làm gì cả.' },
            { en: 'わたしは{何|なに}も{買|か}いません。', ro: 'Watashi wa nani mo kaimasen.', vi: 'Tôi không mua gì cả.' },
          ],
        },
      ],
    },
    { t: 'rule', formula: '{何|なに}を V ますか ／ {何|なに}も V ません', vi: 'Hỏi cái gì → {何|なに}を; không gì cả → {何|なに}も + phủ định.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Đọc {何|なに}を là ~~なんを~~ → **なにを**.',
        '~~{何|なに}も{食|た}べます~~ → **{何|なに}も{食|た}べません**. {何|なに}も trong mẫu này luôn đi với phủ định.',
        'Giữ cả を lẫn も: ~~{何|なに}をも{食|た}べません~~ → **{何|なに}も{食|た}べません**.',
        '**{何|なに}か{食|た}べますか** (có ăn gì không?) khác **{何|なに}を{食|た}べますか** (ăn gì?). Câu đầu trả lời はい／いいえ, giống どこか và どこ ở Bài 5.',
      ],
    },

    /* ── Điểm 3 ── */
    { t: 'h', text: '③ N（nơi chốn）で V ます — Làm V ở N' },
    {
      t: 'p',
      text: '**で** đứng sau **nơi diễn ra hành động**. Câu hỏi: **どこで** V ますか. で này trông giống で "bằng" ({電車|でんしゃ}で) của Bài 5; muốn phân biệt thì nhìn danh từ: **nơi chốn** + で = ở, **phương tiện, dụng cụ** + で = bằng.',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N（nơi）で V ます',
          vi: 'Làm V ở N',
          examples: [
            { en: 'としょかんでべんきょうします。', ro: 'Toshokan de benkyō shimasu.', vi: 'Tôi học ở thư viện.' },
            { en: 'コンビニでパンを{買|か}いました。', ro: 'Konbini de pan o kaimashita.', vi: 'Tôi đã mua bánh mì ở cửa hàng tiện lợi.' },
            { en: 'うちでおんがくを{聞|き}きます。', ro: 'Uchi de ongaku o kikimasu.', vi: 'Tôi nghe nhạc ở nhà.' },
            { en: 'えきで{友|とも}だちに{会|あ}います。', ro: 'Eki de tomodachi ni aimasu.', vi: 'Tôi gặp bạn ở ga.' },
          ],
        },
        {
          formula: 'どこで V ますか',
          vi: 'Làm V ở đâu?',
          examples: [
            { en: 'どこでひるごはんを{食|た}べますか。——しょくどうで{食|た}べます。', ro: 'Doko de hirugohan o tabemasu ka. — Shokudō de tabemasu.', vi: 'Bạn ăn trưa ở đâu? — Tôi ăn ở nhà ăn.' },
            { en: 'どこでそのとけいを{買|か}いましたか。——しんじゅくのデパートで{買|か}いました。', ro: 'Doko de sono tokei o kaimashita ka. — Shinjuku no depāto de kaimashita.', vi: 'Bạn mua cái đồng hồ đó ở đâu? — Ở trung tâm thương mại tại Shinjuku.' },
          ],
        },
        {
          formula: 'N（dụng cụ, ngôn ngữ）で V ます',
          vi: 'Làm V bằng N',
          examples: [
            { en: 'はしでごはんを{食|た}べます。', ro: 'Hashi de gohan o tabemasu.', vi: 'Tôi ăn cơm bằng đũa.' },
            { en: '{日本語|にほんご}でてがみを{書|か}きました。', ro: 'Nihongo de tegami o kakimashita.', vi: 'Tôi đã viết thư bằng tiếng Nhật.' },
            { en: 'スマホでえいがを{見|み}ます。', ro: 'Sumaho de eiga o mimasu.', vi: 'Tôi xem phim bằng điện thoại.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — mẫu: ＿＿ で {本|ほん}を {読|よ}みます。',
      head: ['Nơi', 'Câu', 'Romaji'],
      rows: [
        ['としょかん', 'としょかんで{本|ほん}を{読|よ}みます。', 'Toshokan de hon o yomimasu.'],
        ['りょう', 'りょうで{本|ほん}を{読|よ}みます。', 'Ryō de hon o yomimasu.'],
        ['こうえん', 'こうえんで{本|ほん}を{読|よ}みます。', 'Kōen de hon o yomimasu.'],
        ['{電車|でんしゃ} (trên tàu)', '{電車|でんしゃ}で{本|ほん}を{読|よ}みます。', 'Densha de hon o yomimasu.'],
      ],
    },
    { t: 'rule', formula: 'N（nơi）で N を V ます', vi: 'で = ở (nơi làm việc gì đó).' },

    /* ── Điểm 4 ── */
    { t: 'h', text: '④ で, へ hay に? — ba trợ từ đi với nơi chốn' },
    {
      t: 'p',
      text: 'Tiếng Việt dùng "ở", "đến" khá tự do, tiếng Nhật thì **động từ quyết định trợ từ**. Trước khi chọn, hãy hỏi: ở nơi đó mình **làm** gì, hay chỉ **đi tới**, hay có thứ gì đó **nằm** ở đấy?',
    },
    {
      t: 'table',
      caption: 'Chọn trợ từ theo động từ',
      head: ['Trợ từ', 'Dùng khi', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['**で**', 'nơi **diễn ra hành động** (ăn, học, mua, gặp…)', 'としょかん**で**べんきょうします。', 'Tôi học ở thư viện.'],
        ['**へ** (hoặc に)', 'nơi **đi tới** ({行|い}きます・{来|き}ます・かえります)', 'としょかん**へ**{行|い}きます。', 'Tôi đi thư viện.'],
        ['**に**', 'nơi có người, vật **tồn tại** (あります・います — học ở Bài 10)', 'としょかん**に**ランさんがいます。', 'Lan đang ở thư viện.'],
      ],
    },
    {
      t: 'examples',
      items: [
        { en: 'こうえんへ{行|い}きます。こうえんでしゃしんをとります。', ro: 'Kōen e ikimasu. Kōen de shashin o torimasu.', vi: 'Tôi đi công viên. Tôi chụp ảnh ở công viên.' },
        { en: 'スーパーへ{行|い}きました。スーパーでくだものを{買|か}いました。', ro: 'Sūpā e ikimashita. Sūpā de kudamono o kaimashita.', vi: 'Tôi đã đi siêu thị. Tôi mua hoa quả ở siêu thị.' },
        { en: 'うちへかえります。うちでばんごはんをつくります。', ro: 'Uchi e kaerimasu. Uchi de bangohan o tsukurimasu.', vi: 'Tôi về nhà. Tôi nấu bữa tối ở nhà.' },
      ],
    },
    {
      t: 'note',
      title: 'Có ngoại lệ không?',
      items: [
        'Mẹo "hành động → で, tồn tại → に" đúng với đa số câu N5. Nhưng nó là mẹo, không phải luật tuyệt đối.',
        '**すみます** (sống, cư trú) và **すわります** (ngồi) đi với **に**, dù tiếng Việt nói "sống **ở**", "ngồi **ở**". Sẽ học khi gặp.',
        '**Sự kiện** như buổi học, bữa tiệc thì dùng **で** dù động từ là あります: "có buổi học **ở** phòng 3". Sẽ gặp ở Bài 10.',
        'Bài 6 chỉ cần chắc hai trường hợp: **làm → で**, **đi tới → へ**.',
      ],
    },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        '~~しょくどうに{食|た}べます~~, ~~しょくどうへ{食|た}べます~~ → **しょくどうで{食|た}べます**.',
        '~~えいがかんで{行|い}きます~~ → **えいがかんへ{行|い}きます**.',
        'Một câu có cả nơi lẫn phương tiện: スーパー**へ** じてんしゃ**で** {行|い}きます. Hai trợ từ làm hai việc khác nhau.',
      ],
    },

    /* ── Điểm 5 ── */
    { t: 'h', text: '⑤ いつも・よく・ときどき ・ それから — Bao lâu một lần, rồi làm gì tiếp' },
    {
      t: 'p',
      text: 'Từ chỉ mức độ thường xuyên đứng **trước** phần "cái gì を". Chúng không cần trợ từ. Còn **それから** nối hai câu theo thứ tự thời gian: câu trước làm xong, **sau đó** tới câu sau.',
    },
    {
      t: 'table',
      caption: 'Thang mức độ',
      head: ['Từ', 'Mức', 'Câu', 'Nghĩa'],
      rows: [
        ['{毎日|まいにち}', 'mỗi ngày', '{毎日|まいにち}コーヒーを{飲|の}みます。', 'Ngày nào tôi cũng uống cà phê.'],
        ['いつも', 'gần như luôn luôn', 'いつもきっさてんで{飲|の}みます。', 'Tôi luôn uống ở quán cà phê.'],
        ['よく', 'hay, thường', 'よくおちゃを{飲|の}みます。', 'Tôi hay uống trà.'],
        ['ときどき', 'thỉnh thoảng', 'ときどきワインを{飲|の}みます。', 'Thỉnh thoảng tôi uống rượu vang.'],
      ],
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'いつも／よく／ときどき ＋ N を V ます',
          vi: 'Luôn / hay / thỉnh thoảng làm V',
          examples: [
            { en: 'いつも{11時|じゅういちじ}にねます。', ro: 'Itsumo jūichiji ni nemasu.', vi: 'Tôi luôn đi ngủ lúc 11 giờ.' },
            { en: 'よくとしょかんでべんきょうします。', ro: 'Yoku toshokan de benkyō shimasu.', vi: 'Tôi hay học ở thư viện.' },
            { en: 'ときどきりょうでりょうりをします。', ro: 'Tokidoki ryō de ryōri o shimasu.', vi: 'Thỉnh thoảng tôi nấu ăn ở ký túc xá.' },
          ],
        },
        {
          formula: '～。それから、～。',
          vi: '… Sau đó …',
          examples: [
            { en: '{6時|ろくじ}におきます。それから、あさごはんを{食|た}べます。', ro: 'Rokuji ni okimasu. Sorekara, asagohan o tabemasu.', vi: 'Tôi dậy lúc 6 giờ. Sau đó tôi ăn sáng.' },
            { en: 'えいがを{見|み}ました。それから、ラーメンを{食|た}べました。', ro: 'Eiga o mimashita. Sorekara, rāmen o tabemashita.', vi: 'Tôi đã xem phim. Sau đó tôi ăn ramen.' },
            { en: 'スーパーへ{行|い}きます。それから、うちへかえります。', ro: 'Sūpā e ikimasu. Sorekara, uchi e kaerimasu.', vi: 'Tôi đi siêu thị. Sau đó tôi về nhà.' },
          ],
        },
      ],
    },
    { t: 'rule', formula: '[いつも・よく・ときどき] N を V ます。それから、V ます。', vi: 'Từ chỉ mức độ đứng trước tân ngữ; それから đứng đầu câu sau.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Thêm に: ~~いつもに~~, ~~ときどきに~~ → bỏ に.',
        'Kể chuỗi việc mà nối bằng と: ~~おきますと{食|た}べます~~ → **おきます。それから、{食|た}べます**. と chỉ nối **danh từ** với danh từ khi mang nghĩa "và".',
        '"**Ít khi**, **không … lắm**" là **あまり ＋ ～ません**, học ở Bài 8.',
      ],
    },

    /* ── Điểm 6 ── */
    { t: 'h', text: '⑥（いっしょに）V ませんか — Mời, rủ' },
    {
      t: 'p',
      text: '**V ませんか** = "bạn có muốn cùng … không?". Đây là câu **mời**: người nghe được quyền nhận hoặc từ chối, nên rất lịch sự. Hay đi với **いっしょに** (cùng nhau). Hình thức là phủ định nhưng nghĩa là lời mời, giống tiếng Việt "đi ăn **không**?".',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'いっしょに V ませんか',
          vi: 'Cùng làm V với tôi không?',
          examples: [
            { en: 'いっしょにひるごはんを{食|た}べませんか。', ro: 'Isshoni hirugohan o tabemasen ka.', vi: 'Đi ăn trưa cùng tôi không?' },
            { en: 'どようびにえいがを{見|み}ませんか。', ro: 'Doyōbi ni eiga o mimasen ka.', vi: 'Thứ Bảy đi xem phim không?' },
            { en: 'うちへ{来|き}ませんか。', ro: 'Uchi e kimasen ka.', vi: 'Bạn đến nhà tôi chơi không?' },
            { en: 'あしたいっしょにべんきょうしませんか。', ro: 'Ashita isshoni benkyō shimasen ka.', vi: 'Ngày mai học cùng nhau không?' },
          ],
        },
        {
          formula: 'Nhận lời',
          vi: 'ええ、V ましょう ／ いいですね ／ ええ、ぜひ',
          examples: [
            { en: 'いっしょにコーヒーを{飲|の}みませんか。——ええ、{飲|の}みましょう。', ro: 'Isshoni kōhī o nomimasen ka. — Ē, nomimashō.', vi: 'Uống cà phê cùng tôi không? — Ừ, đi uống đi.' },
            { en: 'にちようびにこうえんへ{行|い}きませんか。——いいですね。{行|い}きましょう。', ro: 'Nichiyōbi ni kōen e ikimasen ka. — Ii desu ne. Ikimashō.', vi: 'Chủ nhật đi công viên không? — Hay đấy. Đi nhé.' },
          ],
        },
        {
          formula: 'Từ chối',
          vi: 'すみません、N は ちょっと……',
          examples: [
            { en: 'こんばんいっしょに{食|た}べませんか。——すみません、こんばんはちょっと……。', ro: 'Konban isshoni tabemasen ka. — Sumimasen, konban wa chotto……', vi: 'Tối nay ăn cùng tôi không? — Xin lỗi, tối nay thì hơi…' },
            { en: 'いっしょにえいがを{見|み}ませんか。——すみません、あしたしけんですから……。', ro: 'Isshoni eiga o mimasen ka. — Sumimasen, ashita shiken desu kara……', vi: 'Đi xem phim không? — Xin lỗi, vì mai tôi có bài kiểm tra…' },
          ],
        },
      ],
    },
    {
      t: 'dialogue',
      title: 'Hỏi ↔ đáp: nhận lời và từ chối',
      lines: [
        { who: 'キム', role: 'c', text: 'ランさん、あしたいっしょにしんじゅくへ{行|い}きませんか。', ro: 'Ran-san, ashita isshoni Shinjuku e ikimasen ka.', vi: 'Lan ơi, mai đi Shinjuku cùng mình không?' },
        { who: 'ラン', role: 'a', text: 'いいですね。{行|い}きましょう。', ro: 'Ii desu ne. Ikimashō.', vi: 'Hay đấy. Đi nhé.' },
        { who: 'キム', role: 'c', text: 'マイクさんも{行|い}きませんか。', ro: 'Maiku-san mo ikimasen ka.', vi: 'Mike cũng đi không?' },
        { who: 'マイク', role: 'b', text: 'すみません、あしたはちょっと……。', ro: 'Sumimasen, ashita wa chotto……', vi: 'Xin lỗi, mai thì hơi…' },
      ],
    },
    { t: 'rule', formula: '（いっしょに）V ませんか → ええ、V ましょう ／ すみません、～はちょっと……', vi: 'Mời bằng ませんか; nhận lời bằng ましょう; từ chối bằng ちょっと.' },
    {
      t: 'note',
      title: 'Khi nào ～ませんか KHÔNG phải lời mời?',
      items: [
        'Khi không có ý rủ, nó là câu hỏi phủ định bình thường: **マイクさんは{来|き}ませんか** = "Mike **không đến** à?". Dựa vào ngữ cảnh: có いっしょに, hoặc đang nói về việc hai người cùng làm được, thì là lời mời.',
        'Bị rủ mà đáp ~~はい、{食|た}べます~~ thì vẫn hiểu, nhưng nghe như trả lời điều tra. **ええ、{食|た}べましょう** ấm hơn.',
        'Từ chối ~~いいえ、{行|い}きません~~ là câu đúng ngữ pháp nhưng rất lạnh, dễ làm bạn buồn.',
        '**～ですから** = "vì …" — chỉ cần nghe hiểu, học kỹ ở Bài 9.',
      ],
    },

    /* ── Điểm 7 ── */
    { t: 'h', text: '⑦ V ましょう ・ V ましょうか — Cùng làm nhé!' },
    {
      t: 'p',
      text: 'Đổi **ます → ましょう**. Người nói tin là người nghe **cũng đồng ý rồi**, nên giọng chắc hơn ～ませんか. Vì vậy hay dùng để **nhận lời**, **chốt** giờ và chỗ, hoặc **hô** cả nhóm cùng làm. Thêm **か** (～ましょうか) là **hỏi ý kiến** trước khi chốt: mấy giờ nhỉ? ở đâu nhỉ?',
    },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V ましょう',
          vi: 'Cùng làm V nhé / nào',
          examples: [
            { en: 'じゃ、{行|い}きましょう。', ro: 'Ja, ikimashō.', vi: 'Nào, đi thôi.' },
            { en: '{7時|しちじ}にえきで{会|あ}いましょう。', ro: 'Shichiji ni eki de aimashō.', vi: '7 giờ gặp ở ga nhé.' },
            { en: 'みなさん、{本|ほん}を{読|よ}みましょう。', ro: 'Minasan, hon o yomimashō.', vi: 'Các em, cùng đọc sách nào.' },
            { en: 'ちょっと{休|やす}みましょう。', ro: 'Chotto yasumimashō.', vi: 'Nghỉ một chút đi.' },
          ],
        },
        {
          formula: '[từ để hỏi] ～ V ましょうか',
          vi: '… nhỉ? (cùng quyết định)',
          examples: [
            { en: '{何時|なんじ}に{会|あ}いましょうか。——{3時|さんじ}に{会|あ}いましょう。', ro: 'Nanji ni aimashō ka. — Sanji ni aimashō.', vi: 'Mấy giờ gặp nhau nhỉ? — 3 giờ nhé.' },
            { en: '{何|なに}を{食|た}べましょうか。——すしを{食|た}べましょう。', ro: 'Nani o tabemashō ka. — Sushi o tabemashō.', vi: 'Mình ăn gì nhỉ? — Ăn sushi đi.' },
            { en: 'どこで{飲|の}みましょうか。——あのきっさてんで{飲|の}みましょう。', ro: 'Doko de nomimashō ka. — Ano kissaten de nomimashō.', vi: 'Uống ở đâu nhỉ? — Uống ở quán kia đi.' },
          ],
        },
      ],
    },
    {
      t: 'table',
      caption: '～ませんか khác ～ましょう ở chỗ nào?',
      head: ['', '～ませんか', '～ましょう'],
      rows: [
        ['Ý', 'mời, để người nghe **tự quyết**', 'kêu gọi, **coi như đã đồng ý**'],
        ['Dùng khi', 'rủ lần đầu, rủ người lớn hơn, chưa biết người ta có rảnh không', 'nhận lời, chốt giờ, hô cả nhóm'],
        ['Tiếng Việt', '"Đi ăn cùng mình **không**?"', '"Đi ăn **đi**!", "…**nhé**!"'],
        ['Ví dụ', 'いっしょに{食|た}べませんか。', 'ええ、{食|た}べましょう。'],
      ],
    },
    { t: 'rule', formula: 'V ます → V ましょう ／ V ましょうか', vi: 'ましょう = cùng làm nhé; ましょうか = hỏi ý kiến để cùng quyết định.' },
    {
      t: 'note',
      title: 'Lỗi hay sai',
      items: [
        'Rủ cô giáo hay người mới quen bằng ngay ~~{食|た}べましょう~~ nghe hơi áp đặt → hỏi **{食|た}べませんか** trước.',
        'Hỏi có gì để chốt mà dùng ませんか: ~~{何時|なんじ}に{会|あ}いませんか~~ → **{何時|なんじ}に{会|あ}いましょうか**.',
        '～ましょう là "**chúng ta** cùng", nên không dùng để kể việc mình tôi sẽ làm: "Mai tôi sẽ học" là あしたべんきょう**します**.',
        '**～ましょうか** còn dùng để đề nghị làm giúp ("để tôi … cho nhé?"). Nghĩa này gặp nhiều ở trình độ sau, giờ biết là đủ.',
      ],
    },

    /* ── Luyện tổng hợp ── */
    { t: 'h', text: 'Luyện tổng hợp' },
    {
      t: 'build',
      id: 'b6-np-ghep',
      title: 'Ghép câu — Bài 6',
      items: [
        { vi: 'Tôi uống cà phê.', chips: ['コーヒー', 'を', '{飲|の}みます。', 'で'], answer: ['コーヒー', 'を', '{飲|の}みます。'], ro: 'Kōhī o nomimasu.' },
        { vi: 'Tôi học tiếng Nhật ở thư viện.', chips: ['としょかんで', '{日本語|にほんご}を', 'べんきょうします。', 'としょかんへ'], answer: ['としょかんで', '{日本語|にほんご}を', 'べんきょうします。'], alt: [['{日本語|にほんご}を', 'としょかんで', 'べんきょうします。']], ro: 'Toshokan de Nihongo o benkyō shimasu.' },
        { vi: 'Sáng nay tôi không ăn gì cả.', chips: ['けさ', '{何|なに}も', '{食|た}べませんでした。', '{食|た}べました。'], answer: ['けさ', '{何|なに}も', '{食|た}べませんでした。'], ro: 'Kesa nani mo tabemasen deshita.' },
        { vi: 'Hôm qua bạn đã làm gì?', chips: ['きのう', '{何|なに}を', 'しましたか。', '{何|なに}も'], answer: ['きのう', '{何|なに}を', 'しましたか。'], ro: 'Kinō nani o shimashita ka.' },
        { vi: 'Tôi hay xem phim ở nhà.', chips: ['よく', 'うちで', 'えいがを', '{見|み}ます。', 'うちへ'], answer: ['よく', 'うちで', 'えいがを', '{見|み}ます。'], alt: [['うちで', 'よく', 'えいがを', '{見|み}ます。']], ro: 'Yoku uchi de eiga o mimasu.' },
        { vi: 'Bạn mua cái cặp đó ở đâu?', chips: ['そのかばんを', 'どこで', '{買|か}いましたか。', 'どこへ'], answer: ['そのかばんを', 'どこで', '{買|か}いましたか。'], alt: [['どこで', 'そのかばんを', '{買|か}いましたか。']], ro: 'Sono kaban o doko de kaimashita ka.' },
        { vi: 'Chủ nhật đi công viên cùng tôi không?', chips: ['にちようびに', 'いっしょに', 'こうえんへ', '{行|い}きませんか。', '{行|い}きましょう。'], answer: ['にちようびに', 'いっしょに', 'こうえんへ', '{行|い}きませんか。'], alt: [['いっしょに', 'にちようびに', 'こうえんへ', '{行|い}きませんか。']], ro: 'Nichiyōbi ni isshoni kōen e ikimasen ka.' },
        { vi: '3 giờ gặp nhau ở ga nhé.', chips: ['{3時|さんじ}に', 'えきで', '{会|あ}いましょう。', 'えきへ'], answer: ['{3時|さんじ}に', 'えきで', '{会|あ}いましょう。'], alt: [['えきで', '{3時|さんじ}に', '{会|あ}いましょう。']], ro: 'Sanji ni eki de aimashō.' },
        { vi: 'Tôi ăn sáng. Sau đó tôi đi học.', chips: ['あさごはんを', '{食|た}べます。', 'それから、', '{学校|がっこう}へ', '{行|い}きます。', '{学校|がっこう}で'], answer: ['あさごはんを', '{食|た}べます。', 'それから、', '{学校|がっこう}へ', '{行|い}きます。'], ro: 'Asagohan o tabemasu. Sorekara, gakkō e ikimasu.' },
        { vi: 'Tôi đã mua thịt và rau.', chips: ['にく', 'と', 'やさい', 'を', '{買|か}いました。', 'に'], answer: ['にく', 'と', 'やさい', 'を', '{買|か}いました。'], alt: [['やさい', 'と', 'にく', 'を', '{買|か}いました。']], ro: 'Niku to yasai o kaimashita.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b6-np-dien',
      title: 'Điền trợ từ / đuôi động từ (を・で・へ・に・も・ませんか・ましょう…)',
      kind: 'fill',
      items: [
        { q: '{水|みず} ___ {飲|の}みます。（uống nước）', answers: ['を'], why: 'Thứ được uống → を (đọc o).' },
        { q: 'しょくどう ___ ひるごはんを{食|た}べます。（ở nhà ăn）', answers: ['で'], why: 'Nơi diễn ra việc ăn → で.' },
        { q: 'スーパー ___ {行|い}きます。（đi tới）', answers: ['へ', 'に'], why: '{行|い}きます là đi tới → へ (hoặc に), không dùng で.' },
        { q: 'はし ___ ごはんを{食|た}べます。（bằng đũa）', answers: ['で'], why: 'Dụng cụ → で.' },
        { q: 'えきで{友|とも}だち ___ {会|あ}います。（gặp bạn）', answers: ['に'], why: 'Người mình gặp → に. と{会|あ}います cũng có, nhưng mang ý "hai bên hẹn gặp nhau"; ở N5 học に trước.' },
        { q: 'けさ{何|なに} ___ {食|た}べませんでした。（không gì cả）', answers: ['も'], why: 'Từ để hỏi + も + phủ định = không … gì cả.' },
        { q: 'にくを{食|た}べます。{魚|さかな} ___ {食|た}べます。（cũng）', answers: ['も'], why: 'も thay chỗ を.' },
        { q: 'いっしょにえいがを{見|み} ___。——いいですね。（lời mời）', answers: ['ませんか'], why: 'Câu mời: ～ませんか.' },
        { q: 'いっしょに{食|た}べませんか。——ええ、{食|た}べ ___。（nhận lời）', answers: ['ましょう'], why: 'Nhận lời: ～ましょう.' },
        { q: '{毎日|まいにち}{7時|しちじ} ___ おきます。', answers: ['に'], why: 'Giờ có số → に (Bài 5).' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-np-chon',
      title: 'Chọn câu đúng',
      items: [
        { q: '"Tôi ăn trưa ở nhà ăn":', options: ['しょくどうへひるごはんを{食|た}べます。', 'しょくどうでひるごはんを{食|た}べます。', 'しょくどうをひるごはんで{食|た}べます。', 'しょくどうでひるごはんへ{食|た}べます。'], correct: 1, why: 'Nơi ăn → で, món ăn → を. へ chỉ nơi đi tới nên không đi với {食|た}べます.' },
        { q: '"Tôi đã không mua gì cả":', options: ['{何|なに}も{買|か}いました。', '{何|なに}を{買|か}いませんでしたか。', '{何|なに}か{買|か}いました。', '{何|なに}も{買|か}いませんでした。'], correct: 3, why: '{何|なに}も phải đi với phủ định, và việc đã qua nên dùng ませんでした. {何|なに}か{買|か}いました = "đã mua thứ gì đó".' },
        { q: 'Bạn muốn **mời** cô giáo uống trà. Câu lịch sự nhất:', options: ['おちゃを{飲|の}みませんか。', 'おちゃを{飲|の}みましょう。', 'おちゃを{飲|の}みましたか。', 'おちゃを{飲|の}みません。'], correct: 0, why: 'ませんか để người nghe tự quyết nên hợp với người trên. ましょう coi như cô đã đồng ý; {飲|の}みましたか hỏi việc đã qua; {飲|の}みません là "không uống".' },
        { q: 'Bạn được rủ: 「あしたえいがを{見|み}ませんか。」 Bạn muốn **nhận lời**:', options: ['はい、{見|み}ませんか。', 'すみません、あしたはちょっと……。', 'いいですね。{見|み}ましょう。', 'いいえ、{見|み}ません。'], correct: 2, why: 'Nhận lời = いいですね + ましょう. Nói lại ませんか là mời ngược; ちょっと…… và {見|み}ません là từ chối.' },
        { q: '"Tôi đi dạo trong công viên":', options: ['こうえんをさんぽします。', 'こうえんへさんぽします。', 'こうえんにさんぽします。', 'こうえんもさんぽしますか。'], correct: 0, why: 'Nơi đi qua, đi dọc theo → を. Cũng nghe こうえんでさんぽします. へ và に chỉ nơi đến nên không hợp.' },
        { q: 'Câu nào **SAI**?', options: ['{学校|がっこう}でべんきょうします。', '{学校|がっこう}を{行|い}きます。', '{学校|がっこう}へ{来|き}ます。', '{学校|がっこう}で{友|とも}だちに{会|あ}います。'], correct: 1, why: 'Nơi đi tới dùng へ/に: {学校|がっこう}へ{行|い}きます. Ba câu còn lại đúng.' },
        { q: '"Tôi thỉnh thoảng nấu ăn":', options: ['ときどきにりょうりをします。', 'いつもりょうりをします。', 'ときどきりょうりをします。', 'ときどきりょうりへします。'], correct: 2, why: 'ときどき không có に. いつも là "lúc nào cũng"; りょうり là việc được làm nên dùng を.' },
        { q: 'Chốt giờ hẹn: 「{何時|なんじ}に{会|あ}いましょうか。」——「___」', options: ['{5時|ごじ}に{会|あ}いました。', '{5時|ごじ}に{会|あ}いませんでした。', '{5時|ごじ}を{会|あ}いましょう。', '{5時|ごじ}に{会|あ}いましょう。'], correct: 3, why: 'Hỏi ý kiến bằng ましょうか thì chốt bằng ましょう. {会|あ}いました và {会|あ}いませんでした nói chuyện đã qua; giờ hẹn đi với に chứ không phải を.' },
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const KANJI: Lesson = {
  id: 'b6-kanji',
  kind: 'kanji',
  title: 'Chữ Hán: 食・飲・見・聞・読・書・買・魚',
  goal: 'Đọc được các động từ hằng ngày viết bằng chữ Hán (食べます, 飲みます, 見ます, 聞きます, 読みます, 書きます, 買います) và chữ 魚; viết tay 6 chữ ✍.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Bảy động từ, bảy chữ**: 食 (ăn) · 飲 (uống) · 見 (nhìn, xem) · 聞 (nghe) · 読 (đọc) · 書 (viết) · 買 (mua). Thêm {魚|さかな} (cá).',
        'Trong động từ, chữ Hán chỉ ghi **phần gốc**; phần đuôi viết hiragana: 食 + べます. Đuôi đổi, chữ Hán giữ nguyên: {食|た}べます, {食|た}べません, {食|た}べました.',
        'Ba chữ có **bộ phận quen**: 飲 có 食 bên trái · 読 có 言 (lời nói) bên trái, giống 話・語 của Bài 2 · 聞 có 門 (cổng) ôm 耳 (tai).',
      ],
    },
    {
      t: 'table',
      caption: 'Chữ Hán Bài 6 (✍ = nên viết thuộc · 👁 = nhìn nhận ra là đủ)',
      head: ['Chữ', 'Hán Việt', 'On', 'Kun', 'Nghĩa', 'Từ ví dụ', 'Mức'],
      rows: [
        ['食', 'THỰC', 'ショク', 'た(べる)', 'ăn', '{食|た}べます · {食|た}べもの (đồ ăn) · {食堂|しょくどう} (nhà ăn)', '✍'],
        ['飲', 'ẨM', 'イン', 'の(む)', 'uống', '{飲|の}みます · {飲|の}みもの (đồ uống)', '👁'],
        ['見', 'KIẾN', 'ケン', 'み(る)', 'nhìn, xem', '{見|み}ます · {花見|はなみ} (ngắm hoa)', '✍'],
        ['聞', 'VĂN', 'ブン', 'き(く)', 'nghe; hỏi', '{聞|き}きます · {新聞|しんぶん} (báo)', '✍'],
        ['読', 'ĐỘC', 'ドク', 'よ(む)', 'đọc', '{読|よ}みます', '👁'],
        ['書', 'THƯ', 'ショ', 'か(く)', 'viết', '{書|か}きます · {図書館|としょかん} (thư viện)', '✍'],
        ['買', 'MÃI', 'バイ', 'か(う)', 'mua', '{買|か}います · {買|か}いもの (việc mua sắm)', '✍'],
        ['魚', 'NGƯ', 'ギョ', 'さかな', 'cá', '{魚|さかな}', '✍'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ mặt chữ',
      items: [
        '**食**: mái nhà ở trên, bên dưới là bát đồ ăn đầy → **ăn**.',
        '**飲**: 食 (ăn) + 欠 (người há miệng) → há miệng đưa đồ vào → **uống**.',
        '**見**: con mắt 目 đặt trên hai chân 儿 → mắt đi khắp nơi → **nhìn**.',
        '**聞**: cái tai 耳 ghé vào cổng 門 → **nghe** ngóng.',
        '**読**: lời 言 + 売 (bán) → người bán hàng **đọc** to tên món.',
        '**書**: phần trên là bàn tay cầm bút, phần dưới 日 → **viết** mỗi ngày.',
        '**買**: cái lưới 罒 trên con sò 貝 → ngày xưa vỏ sò là tiền → vơ tiền đi **mua**.',
        '**{魚|さかな}**: đầu cá ở trên, thân có vảy ở giữa, bốn chấm là đuôi → **cá**.',
      ],
    },
    {
      t: 'note',
      title: 'Đọc nhầm hay gặp',
      items: [
        '**{書|か}きます** (かきます, viết) ≠ **{買|か}います** (かいます, mua). Cùng bắt đầu bằng か, nhìn đuôi き hay い để phân biệt.',
        '**{聞|き}きます** đọc **き・きます**, đủ hai âm き. Đọc thiếu một âm thành {来|き}ます (đến).',
        '**{新聞|しんぶん}** đọc しん**ぶん**, còn **{聞|き}きます** đọc **き**きます: On trong từ ghép, Kun trong động từ.',
        '**{見|み}ます** đọc **みます**, chữ 見 chỉ mang một âm み.',
        '**食** và **飲** rất giống nhau ở bên trái. Có thêm **欠** bên phải thì là **uống**.',
      ],
    },
    {
      t: 'table',
      caption: 'Một chữ Hán, bốn đuôi — đọc to theo hàng',
      head: ['Nghĩa', '～ます', '～ません', '～ました', '～ましょう'],
      rows: [
        ['ăn', '{食|た}べます', '{食|た}べません', '{食|た}べました', '{食|た}べましょう'],
        ['uống', '{飲|の}みます', '{飲|の}みません', '{飲|の}みました', '{飲|の}みましょう'],
        ['xem', '{見|み}ます', '{見|み}ません', '{見|み}ました', '{見|み}ましょう'],
        ['nghe', '{聞|き}きます', '{聞|き}きません', '{聞|き}きました', '{聞|き}きましょう'],
        ['đọc', '{読|よ}みます', '{読|よ}みません', '{読|よ}みました', '{読|よ}みましょう'],
        ['viết', '{書|か}きます', '{書|か}きません', '{書|か}きました', '{書|か}きましょう'],
        ['mua', '{買|か}います', '{買|か}いません', '{買|か}いました', '{買|か}いましょう'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b6-kj-doc',
      title: 'Đọc to — động từ hằng ngày',
      note: 'Đọc cả câu không nhìn furigana. Chỗ vấp nhiều nhất: 書きます (かきます) ↔ 買います (かいます) và 新聞 (しんぶん) ↔ 聞きます (ききます).',
      items: [
        { text: '{毎日|まいにち}{新聞|しんぶん}を{読|よ}みます。', ro: 'Mainichi shinbun o yomimasu.', vi: 'Hằng ngày tôi đọc báo.' },
        { text: '{魚|さかな}を{食|た}べます。', ro: 'Sakana o tabemasu.', vi: 'Tôi ăn cá.' },
        { text: '{水|みず}を{飲|の}みました。', ro: 'Mizu o nomimashita.', vi: 'Tôi đã uống nước.' },
        { text: '{友|とも}だちとえいがを{見|み}ます。', ro: 'Tomodachi to eiga o mimasu.', vi: 'Tôi xem phim với bạn.' },
        { text: '{日本語|にほんご}で{書|か}きます。', ro: 'Nihongo de kakimasu.', vi: 'Tôi viết bằng tiếng Nhật.' },
        { text: 'この{本|ほん}を{買|か}いました。', ro: 'Kono hon o kaimashita.', vi: 'Tôi đã mua quyển sách này.' },
        { text: '{電車|でんしゃ}でおんがくを{聞|き}きます。', ro: 'Densha de ongaku o kikimasu.', vi: 'Tôi nghe nhạc trên tàu điện.' },
        { text: '{今日|きょう}は{何|なに}も{食|た}べませんでした。', ro: 'Kyō wa nani mo tabemasen deshita.', vi: 'Hôm nay tôi không ăn gì cả.' },
        { text: '{学校|がっこう}で{本|ほん}を{読|よ}みましょう。', ro: 'Gakkō de hon o yomimashō.', vi: 'Cùng đọc sách ở trường nào.' },
        { text: 'いっしょに{飲|の}みませんか。', ro: 'Isshoni nomimasen ka.', vi: 'Uống cùng tôi không?' },
        { text: '{先生|せんせい}は{名前|なまえ}を{書|か}きました。', ro: 'Sensei wa namae o kakimashita.', vi: 'Cô giáo đã viết tên.' },
        { text: '{先週|せんしゅう}{魚|さかな}を{買|か}いました。', ro: 'Senshū sakana o kaimashita.', vi: 'Tuần trước tôi đã mua cá.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-kj-chon',
      title: 'Chọn cách đọc đúng',
      items: [
        { q: '**食べます**', options: ['のべます', 'たべます', 'しょくべます', 'だべます'], correct: 1, why: '食べます = たべます (ăn). しょく là âm On, chỉ dùng trong từ ghép.' },
        { q: '**飲みます**', options: ['よみます', 'いみます', 'のみます', 'たみます'], correct: 2, why: '飲みます = のみます (uống). よみます là 読みます (đọc).' },
        { q: '**買います**', options: ['かいます', 'かきます', 'かえます', 'あいます'], correct: 0, why: '買います = かいます (mua). かきます là 書きます (viết), あいます là 会います (gặp).' },
        { q: '**書きます**', options: ['かいます', 'ききます', 'しょきます', 'かきます'], correct: 3, why: '書きます = かきます (viết). かいます là 買います, ききます là 聞きます.' },
        { q: '**新聞**', options: ['しんぷん', 'しんぶん', 'しんきき', 'しぶん'], correct: 1, why: '新聞 = しんぶん (báo). Trong từ ghép 聞 đọc ぶん.' },
        { q: '**聞きます**', options: ['ききます', 'きます', 'かきます', 'ぶんきます'], correct: 0, why: '聞きます = ききます (nghe), có hai âm き. きます là 来ます (đến).' },
        { q: '**魚**', options: ['さなか', 'さかだ', 'ぎょうな', 'さかな'], correct: 3, why: '魚 = さかな (cá).' },
        { q: '**読みます**', options: ['のみます', 'みます', 'よみます', 'どくみます'], correct: 2, why: '読みます = よみます (đọc). のみます là 飲みます, みます là 見ます.' },
      ],
    },
    {
      t: 'write',
      id: 'b6-kj-viet',
      title: 'Tập viết chữ Hán Bài 6',
      note: '6 chữ ✍ viết trước: 食・見・聞・書・買・魚. 飲 và 読 là 👁, viết thử nếu còn sức. Chú ý 見: phần trên là 目 (mắt), hai chân bên dưới xoè ra; đừng viết thành 貝 (con sò).',
      chars: ['食', '見', '聞', '書', '買', '魚', '飲', '読'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b6-nghe',
  kind: 'listening',
  title: 'Nghe: ăn gì, làm gì, ở đâu, có đi cùng không?',
  goal: 'Nghe kiểu đề JLPT N5 và bắt được: món ăn, nơi làm việc gì đó, thứ tự các việc, lời mời được nhận hay bị từ chối.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '5 bài theo dạng đề **JLPT N5 聴解**: 課題理解, ポイント理解, 発話表現, 即時応答.',
        'Từ khoá phải bắt: **～を** (cái gì), **～で** (ở đâu), **それから** (việc tiếp theo), **ちょっと……** (từ chối).',
        'Bẫy của bài: người ta nhắc tới **nhiều món**, nhưng chỉ **một món** được chọn ở cuối. Nghe tới câu có **～ましょう** hoặc **～をください**.',
        '**{食|た}べます／{飲|の}みます** nghe kỹ âm đầu た／の; **ききます／かきます／かいます** nghe kỹ âm giữa.',
      ],
    },
    {
      t: 'listen',
      id: 'b6-nghe-1',
      title: 'Bài nghe 1 — Hai bạn ăn gì? (課題理解)',
      note: 'Dạng 課題理解: nghe rồi quyết định. Câu hỏi chính: "Hai người sẽ ăn gì, ở đâu?". Ghi nháp các món được nhắc tới, rồi gạch món bị từ chối.',
      lines: [
        { who: 'たなか', voice: 'ja-nam', text: 'キムさん、いっしょにひるごはんを{食|た}べませんか。', ro: 'Kimu-san, isshoni hirugohan o tabemasen ka.', vi: 'Kim ơi, đi ăn trưa cùng mình không?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいですね。{何|なに}を{食|た}べましょうか。', ro: 'Ii desu ne. Nani o tabemashō ka.', vi: 'Hay đấy. Mình ăn gì nhỉ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'ラーメンはどうですか。', ro: 'Rāmen wa dō desu ka.', vi: 'Mì ramen thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'ラーメンはちょっと……。きのう{食|た}べました。', ro: 'Rāmen wa chotto…… Kinō tabemashita.', vi: 'Ramen thì hơi… Hôm qua mình ăn rồi.' },
        { who: 'たなか', voice: 'ja-nam', text: 'じゃ、すしはどうですか。', ro: 'Ja, sushi wa dō desu ka.', vi: 'Vậy sushi thì sao?' },
        { who: 'キム', voice: 'ja-nu', text: 'すし、いいですね。どこで{食|た}べましょうか。', ro: 'Sushi, ii desu ne. Doko de tabemashō ka.', vi: 'Sushi à, hay đấy. Ăn ở đâu nhỉ?' },
        { who: 'たなか', voice: 'ja-nam', text: 'デパートのレストランで{食|た}べましょう。', ro: 'Depāto no resutoran de tabemashō.', vi: 'Ăn ở nhà hàng trong trung tâm thương mại đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-1-cau',
      title: 'Câu hỏi bài nghe 1',
      items: [
        { q: 'Hai người sẽ ăn gì?', options: ['Mì ramen', 'Sushi', 'Cơm hộp', 'Phở'], correct: 1, why: 'Kim nói すし、いいですね. Ramen bị từ chối bằng ちょっと……; cơm hộp và phở không được nhắc tới.' },
        { q: 'Họ ăn ở đâu?', options: ['Nhà ăn trong khuôn viên trường học', 'Quán nhỏ nằm ngay trước nhà ga', 'Nhà hàng trong trung tâm thương mại', 'Nhà của Tanaka'], correct: 2, why: 'デパートのレストランで{食|た}べましょう. Ba nơi còn lại không có trong bài.' },
        { q: 'Vì sao Kim không chọn ramen?', options: ['Vì không ăn được thịt', 'Vì quán ramen nghỉ', 'Vì đang bận', 'Vì hôm qua đã ăn rồi'], correct: 3, why: 'きのう{食|た}べました = hôm qua ăn rồi. Bài không nói gì về thịt, quán nghỉ hay bận.' },
      ],
    },
    {
      t: 'listen',
      id: 'b6-nghe-2',
      title: 'Bài nghe 2 — Chủ nhật của Mike (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi chính: "Mike làm việc gì **đầu tiên** vào buổi chiều?". Chú ý **それから**. Ghi nháp: sáng – chiều – tối.',
      lines: [
        { who: 'ラン', voice: 'ja-nu', text: 'マイクさん、にちようびに{何|なに}をしましたか。', ro: 'Maiku-san, nichiyōbi ni nani o shimashita ka.', vi: 'Mike ơi, Chủ nhật anh đã làm gì?' },
        { who: 'マイク', voice: 'ja-nam', text: 'あさ、へやをそうじしました。それから、ひるごはんをつくりました。', ro: 'Asa, heya o sōji shimashita. Sorekara, hirugohan o tsukurimashita.', vi: 'Buổi sáng tôi dọn phòng. Sau đó tôi nấu bữa trưa.' },
        { who: 'ラン', voice: 'ja-nu', text: 'いいですね。{午後|ごご}もうちで……？', ro: 'Ii desu ne. Gogo mo uchi de……?', vi: 'Hay nhỉ. Buổi chiều anh cũng ở nhà…?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いいえ、{午後|ごご}はとしょかんへ{行|い}きました。としょかんで{日本語|にほんご}の{本|ほん}を{読|よ}みました。', ro: 'Iie, gogo wa toshokan e ikimashita. Toshokan de Nihongo no hon o yomimashita.', vi: 'Không, buổi chiều tôi đi thư viện. Tôi đọc sách tiếng Nhật ở thư viện.' },
        { who: 'ラン', voice: 'ja-nu', text: 'ばんもべんきょうをしましたか。', ro: 'Ban mo benkyō o shimashita ka.', vi: 'Buổi tối anh cũng học à?' },
        { who: 'マイク', voice: 'ja-nam', text: 'いいえ、ばんはうちでえいがを{見|み}ました。', ro: 'Iie, ban wa uchi de eiga o mimashita.', vi: 'Không, buổi tối tôi xem phim ở nhà.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-2-cau',
      title: 'Câu hỏi bài nghe 2',
      items: [
        { q: 'Buổi sáng, Mike làm việc gì **trước**?', options: ['Nấu bữa trưa', 'Đọc sách', 'Xem phim', 'Dọn phòng'], correct: 3, why: 'へやをそうじしました, それから mới tới ひるごはんをつくりました. Đọc sách là buổi chiều, xem phim là buổi tối.' },
        { q: 'Buổi chiều Mike đọc sách ở đâu?', options: ['Ở nhà', 'Ở thư viện', 'Ở trường', 'Ở quán cà phê'], correct: 1, why: 'としょかんで{本|ほん}を{読|よ}みました. Ở nhà là việc buổi sáng và buổi tối.' },
        { q: 'Buổi tối Mike làm gì?', options: ['Học ở nhà', 'Xem phim ở rạp', 'Xem phim ở nhà', 'Đi thư viện'], correct: 2, why: 'いいえ、ばんはうちでえいがを{見|み}ました. Lan đoán là học, nhưng Mike nói いいえ. Xem ở うち chứ không phải えいがかん.' },
      ],
    },
    {
      t: 'listen',
      id: 'b6-nghe-3',
      title: 'Bài nghe 3 — Có đi cùng không? (ポイント理解)',
      note: 'Dạng ポイント理解. Câu hỏi: "Lan và Kim gặp nhau khi nào, ở đâu?". Có một ngày bị từ chối.',
      lines: [
        { who: 'キム', voice: 'ja-nu', text: 'ランさん、どようびにいっしょに{買|か}いものをしませんか。', ro: 'Ran-san, doyōbi ni isshoni kaimono o shimasen ka.', vi: 'Lan ơi, thứ Bảy đi mua sắm cùng mình không?' },
        { who: 'ラン', voice: 'ja-nu', text: 'すみません、どようびはアルバイトをします。', ro: 'Sumimasen, doyōbi wa arubaito o shimasu.', vi: 'Xin lỗi, thứ Bảy mình đi làm thêm.' },
        { who: 'キム', voice: 'ja-nu', text: 'じゃ、にちようびはどうですか。', ro: 'Ja, nichiyōbi wa dō desu ka.', vi: 'Vậy Chủ nhật thì sao?' },
        { who: 'ラン', voice: 'ja-nu', text: 'にちようびはいいですよ。{何時|なんじ}に{会|あ}いましょうか。', ro: 'Nichiyōbi wa ii desu yo. Nanji ni aimashō ka.', vi: 'Chủ nhật thì được. Mấy giờ gặp nhau nhỉ?' },
        { who: 'キム', voice: 'ja-nu', text: '{10時|じゅうじ}にえきで{会|あ}いましょう。', ro: 'Jūji ni eki de aimashō.', vi: '10 giờ gặp ở ga nhé.' },
        { who: 'ラン', voice: 'ja-nu', text: '{10時|じゅうじ}はちょっと……。{11時|じゅういちじ}はどうですか。', ro: 'Jūji wa chotto…… Jūichiji wa dō desu ka.', vi: '10 giờ thì hơi… 11 giờ được không?' },
        { who: 'キム', voice: 'ja-nu', text: 'いいですよ。じゃ、{11時|じゅういちじ}に。', ro: 'Ii desu yo. Ja, jūichiji ni.', vi: 'Được chứ. Vậy 11 giờ nhé.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-3-cau',
      title: 'Câu hỏi bài nghe 3',
      items: [
        { q: 'Hai bạn đi mua sắm hôm nào?', options: ['Thứ Bảy', 'Thứ Sáu', 'Thứ Hai', 'Chủ nhật'], correct: 3, why: 'Thứ Bảy Lan đi làm thêm; Lan nói にちようびはいいですよ.' },
        { q: 'Mấy giờ gặp nhau?', options: ['10 giờ', '10 rưỡi', '11 giờ', '12 giờ'], correct: 2, why: 'Kim đề nghị 10 giờ, Lan nói {10時|じゅうじ}はちょっと…… và đổi thành 11 giờ. Kim đồng ý: じゃ、{11時|じゅういちじ}に.' },
        { q: 'Gặp nhau ở đâu?', options: ['Ở ga', 'Ở cửa hàng', 'Ở trường', 'Ở ký túc xá'], correct: 0, why: 'えきで{会|あ}いましょう. Lan chỉ đổi giờ, không đổi chỗ.' },
      ],
    },
    {
      t: 'listen',
      id: 'b6-nghe-4',
      title: 'Bài nghe 4 — Nói gì bây giờ? (発話表現)',
      note: 'Dạng 発話表現: đề cho tình huống, máy đọc 3 câu, chọn câu nên nói. **Tình huống A**: bạn muốn rủ bạn cùng lớp đi uống cà phê. **Tình huống B**: bạn vừa ăn xong bữa cơm do bác chủ nhà nấu.',
      lines: [
        { who: 'A-1', voice: 'ja-nu', text: 'コーヒーを{飲|の}みましたか。', ro: 'Kōhī o nomimashita ka.', vi: 'Bạn đã uống cà phê à?' },
        { who: 'A-2', voice: 'ja-nu', text: 'コーヒーを{飲|の}みません。', ro: 'Kōhī o nomimasen.', vi: 'Tôi không uống cà phê.' },
        { who: 'A-3', voice: 'ja-nu', text: 'いっしょにコーヒーを{飲|の}みませんか。', ro: 'Isshoni kōhī o nomimasen ka.', vi: 'Đi uống cà phê cùng tôi không?' },
        { who: 'B-1', voice: 'ja-nu', text: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', vi: 'Cảm ơn vì bữa ăn.' },
        { who: 'B-2', voice: 'ja-nu', text: 'いただきます。', ro: 'Itadakimasu.', vi: 'Tôi xin phép ăn.' },
        { who: 'B-3', voice: 'ja-nu', text: 'いってきます。', ro: 'Itte kimasu.', vi: 'Tôi đi đây.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-4-cau',
      title: 'Câu hỏi bài nghe 4',
      items: [
        { q: 'Tình huống A (rủ bạn đi uống cà phê) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 2, why: 'Rủ thì nói いっしょに ～ませんか. Câu 1 hỏi việc đã qua, câu 2 nói mình không uống.' },
        { q: 'Tình huống B (vừa ăn xong) — bạn nói câu nào?', options: ['1', '2', '3'], correct: 0, why: 'Ăn xong nói ごちそうさまでした. いただきます nói trước khi ăn; いってきます nói khi ra khỏi nhà.' },
      ],
    },
    {
      t: 'listen',
      id: 'b6-nghe-5',
      title: 'Bài nghe 5 — Đáp ngay (即時応答)',
      note: 'Dạng 即時応答: nghe một câu, chọn câu đáp tự nhiên nhất. 4 câu nhỏ.',
      lines: [
        { who: 'Câu 1', voice: 'ja-nam', text: 'あした、いっしょにばんごはんを{食|た}べませんか。', ro: 'Ashita, isshoni bangohan o tabemasen ka.', vi: 'Mai ăn tối cùng tôi không?' },
        { who: 'Câu 2', voice: 'ja-nu', text: 'どこでその{本|ほん}を{買|か}いましたか。', ro: 'Doko de sono hon o kaimashita ka.', vi: 'Bạn mua quyển sách đó ở đâu?' },
        { who: 'Câu 3', voice: 'ja-nam', text: 'けさ、{何|なに}を{食|た}べましたか。', ro: 'Kesa, nani o tabemashita ka.', vi: 'Sáng nay bạn ăn gì?' },
        { who: 'Câu 4', voice: 'ja-nu', text: '{何時|なんじ}に{会|あ}いましょうか。', ro: 'Nanji ni aimashō ka.', vi: 'Mấy giờ gặp nhau nhỉ?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-5-cau',
      title: 'Câu hỏi bài nghe 5 — chọn câu đáp',
      items: [
        { q: 'Câu 1: あした、いっしょにばんごはんを{食|た}べませんか。', options: ['はい、きのう{食|た}べました。', 'すみません、あしたはちょっと……。', 'いつもレストランで{食|た}べます。'], correct: 1, why: 'Được mời thì nhận hoặc từ chối. {食|た}べました nói chuyện đã qua; レストランで{食|た}べます trả lời "ăn ở đâu".' },
        { q: 'Câu 2: どこでその{本|ほん}を{買|か}いましたか。', options: ['{先週|せんしゅう}のどようびに{買|か}いました。', '{日本語|にほんご}の{本|ほん}を{買|か}いました。', 'えきの{前|まえ}の{店|みせ}で{買|か}いました。'], correct: 2, why: 'どこで hỏi nơi mua. どようびに trả lời "khi nào", {本|ほん}を trả lời "cái gì".' },
        { q: 'Câu 3: けさ、{何|なに}を{食|た}べましたか。', options: ['{何|なに}も{食|た}べませんでした。', 'はい、{食|た}べました。', 'うちで{食|た}べました。'], correct: 0, why: 'Hỏi {何|なに}を thì trả lời món ăn, hoặc "không ăn gì cả". はい không dùng cho câu có từ để hỏi; うちで trả lời "ở đâu".' },
        { q: 'Câu 4: {何時|なんじ}に{会|あ}いましょうか。', options: ['えきで{会|あ}いましょう。', '{6時|ろくじ}に{会|あ}いましょう。', 'ええ、{会|あ}いましょう。'], correct: 1, why: '{何時|なんじ}に hỏi giờ. えきで trả lời "ở đâu"; ええ dùng khi nhận lời mời, không trả lời được giờ.' },
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b6-noi',
  kind: 'speaking',
  title: 'Nói: kể việc hằng ngày và rủ bạn đi chơi',
  goal: 'Đọc trôi 12 câu mẫu (từ câu chào khi ăn tới câu kể có で và を), rồi tự kể một ngày của mình và rủ một người bạn.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Luyện phát âm** 12 câu từ ngắn tới dài — cũng là danh sách câu khi 📞 gọi **CuongMini** trong bài này.',
        'Chú trọng: trợ từ **を đọc "o"**, gần như dính vào từ đứng trước; đuôi **-masen ka** lên giọng nhẹ; trường âm trong **-mashō**.',
        'Hội thoại mẫu "giám khảo ↔ thí sinh": một ngày của bạn.',
        'Ghi âm trả lời 5 câu hỏi về bản thân.',
      ],
    },
    {
      t: 'phatam',
      id: 'b6-noi-phat-am',
      title: 'Đọc to & chấm phát âm — 12 câu Bài 6',
      note: 'Bấm "Nghe mẫu" rồi "Đọc & chấm". Đuôi **-mashō** kéo dài âm ō cho đủ hai nhịp. Trợ từ **を** đọc nhẹ, không ngắt trước nó.',
      items: [
        { text: 'いただきます。', ipa: 'itadakimasu', vi: 'Tôi xin phép ăn.' },
        { text: 'ごちそうさまでした。', ipa: 'gochisōsama deshita', vi: 'Cảm ơn vì bữa ăn.' },
        { text: '{何|なに}を{食|た}べますか。', ipa: 'nani o tabemasu ka', vi: 'Bạn ăn gì?' },
        { text: 'コーヒーを{飲|の}みます。', ipa: 'kōhī o nomimasu', vi: 'Tôi uống cà phê.' },
        { text: 'ええ、{行|い}きましょう。', ipa: 'ē, ikimashō', vi: 'Ừ, đi thôi.' },
        { text: 'うちでえいがを{見|み}ます。', ipa: 'uchi de eiga o mimasu', vi: 'Tôi xem phim ở nhà.' },
        { text: 'いっしょに{食|た}べませんか。', ipa: 'isshoni tabemasen ka', vi: 'Ăn cùng tôi không?' },
        { text: 'すみません、あしたはちょっと……。', ipa: 'sumimasen, ashita wa chotto……', vi: 'Xin lỗi, mai thì hơi…' },
        { text: 'けさ{何|なに}も{食|た}べませんでした。', ipa: 'kesa nani mo tabemasen deshita', vi: 'Sáng nay tôi không ăn gì cả.' },
        { text: 'どこで{会|あ}いましょうか。', ipa: 'doko de aimashō ka', vi: 'Gặp nhau ở đâu nhỉ?' },
        { text: '{毎日|まいにち}としょかんで{日本語|にほんご}をべんきょうします。', ipa: 'mainichi toshokan de Nihongo o benkyō shimasu', vi: 'Hằng ngày tôi học tiếng Nhật ở thư viện.' },
        { text: 'にちようびにいっしょにえいがを{見|み}ませんか。', ipa: 'nichiyōbi ni isshoni eiga o mimasen ka', vi: 'Chủ nhật đi xem phim cùng tôi không?' },
      ],
    },
    {
      t: 'note',
      title: 'Phát âm người Việt hay sai',
      items: [
        'Đọc **を** thành "wô" → đọc **"o"** ngắn: ごはん**o**たべます.',
        '**{会|あ}いましょう**: đọc thiếu trường âm thành ~~aimasho~~ → **a-i-ma-sho-o**, đủ 5 nhịp.',
        '**きっさてん**: có một nhịp lặng ở っ: **ki-(lặng)-sa-te-n**.',
        '**ききます** có hai âm ki. Âm ki đầu rất nhẹ, gần như chỉ nghe hơi, nhưng vẫn phải giữ một nhịp.',
        '**りょう** (ký túc xá) là **một** âm ryo kéo dài, không tách thành "ri-ô".',
      ],
    },
    {
      t: 'dialogue',
      title: 'Mẫu: giám khảo hỏi về một ngày',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{毎日|まいにち}{何時|なんじ}におきますか。', ro: 'Mainichi nanji ni okimasu ka.', vi: 'Hằng ngày em dậy lúc mấy giờ?' },
        { who: 'Thí sinh', role: 'candidate', text: '{6時|ろくじ}{半|はん}におきます。', ro: 'Rokuji han ni okimasu.', vi: 'Em dậy lúc 6 rưỡi ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'あさ{何|なに}を{食|た}べますか。', ro: 'Asa nani o tabemasu ka.', vi: 'Buổi sáng em ăn gì?' },
        { who: 'Thí sinh', role: 'candidate', text: 'よくフォーを{食|た}べます。それから、コーヒーを{飲|の}みます。', ro: 'Yoku fō o tabemasu. Sorekara, kōhī o nomimasu.', vi: 'Em hay ăn phở. Sau đó em uống cà phê ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'どこで{日本語|にほんご}をべんきょうしますか。', ro: 'Doko de Nihongo o benkyō shimasu ka.', vi: 'Em học tiếng Nhật ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{大学|だいがく}でべんきょうします。ときどきうちでべんきょうします。', ro: 'Daigaku de benkyō shimasu. Tokidoki uchi de benkyō shimasu.', vi: 'Em học ở trường đại học. Thỉnh thoảng em học ở nhà ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: 'しゅうまつに{何|なに}をしましたか。', ro: 'Shūmatsu ni nani o shimashita ka.', vi: 'Cuối tuần em đã làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{友|とも}だちとえいがを{見|み}ました。', ro: 'Tomodachi to eiga o mimashita.', vi: 'Em xem phim với bạn ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Bí quyết trả lời',
      items: [
        'Câu hỏi có **từ để hỏi** ({何|なに}を, どこで, {何時|なんじ}に) thì **không** mở đầu bằng はい hay いいえ. Trả lời thẳng vào phần được hỏi.',
        'Giữ nguyên trợ từ của câu hỏi: hỏi **どこで** → trả lời **…で**; hỏi **{何|なに}を** → trả lời **…を**.',
        'Thêm một câu với **それから** hoặc **ときどき** là câu trả lời đã dài hơn hẳn mà không khó.',
        'Tự rủ CuongMini: いっしょに ～ませんか. Nó sẽ nhận lời hoặc từ chối, bạn đáp lại cho hết câu chuyện.',
      ],
    },
    {
      t: 'speak',
      id: 'b6-noi-ghi-am',
      part: '1',
      questions: [
        'まいにち なんじに おきますか。',
        'あさ なにを たべますか。',
        'どこで にほんごを べんきょうしますか。',
        'よく なにを のみますか。',
        'しゅうまつに なにを しましたか。',
      ],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b6-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 6 — dịch, chọn trợ từ, ghép câu, đọc hiểu',
  goal: 'Tự viết câu kể việc hằng ngày với を và で, câu mời và câu chốt hẹn; đọc hiểu một bài ngắn kể về một ngày.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      items: [
        '**Dịch Việt → Nhật** 12 câu (gõ kana hay chữ Hán đều được).',
        '**Trắc nghiệm** 12 câu: trợ từ を／で／へ／に／も, {何|なに}を・{何|なに}も, ～ませんか và ～ましょう.',
        '**Ghép câu** 6 câu và **đọc hiểu** bài viết "Một ngày của tôi" của Lan.',
      ],
    },
    {
      t: 'quiz',
      id: 'b6-bt-dich',
      title: 'Dịch sang tiếng Nhật',
      kind: 'translate',
      grammar: 'N を V ます · N（nơi）で V ます · 何を／何も · いつも・よく・ときどき · ～ませんか · ～ましょう',
      items: [
        { q: 'Tôi ăn cá.', answers: ans('{魚|さかな}を{食|た}べます。', 'わたしは{魚|さかな}を{食|た}べます。'), hint: '魚, を, 食べます' },
        { q: 'Hằng ngày tôi đọc báo.', answers: ans('{毎日|まいにち}{新聞|しんぶん}を{読|よ}みます。', 'わたしは{毎日|まいにち}{新聞|しんぶん}を{読|よ}みます。'), hint: '毎日, 新聞, 読みます' },
        { q: 'Tôi học tiếng Nhật ở thư viện.', answers: ans('としょかんで{日本語|にほんご}をべんきょうします。', '{日本語|にほんご}をとしょかんでべんきょうします。', 'としょかんで{日本語|にほんご}のべんきょうをします。'), hint: 'としょかん, で, べんきょうします' },
        { q: 'Hôm qua bạn đã làm gì?', answers: ans('きのう{何|なに}をしましたか。', 'きのうは{何|なに}をしましたか。'), hint: 'きのう, 何を, しました' },
        { q: 'Sáng nay tôi không ăn gì cả.', answers: ans('けさ{何|なに}も{食|た}べませんでした。', 'けさは{何|なに}も{食|た}べませんでした。'), hint: 'けさ, 何も, 食べませんでした' },
        { q: 'Bạn mua quyển sách này ở đâu?', answers: ans('どこでこの{本|ほん}を{買|か}いましたか。', 'この{本|ほん}をどこで{買|か}いましたか。', 'この{本|ほん}はどこで{買|か}いましたか。'), hint: 'どこで, この本, 買いました' },
        { q: 'Tôi hay uống trà.', answers: ans('よくおちゃを{飲|の}みます。', 'わたしはよくおちゃを{飲|の}みます。', 'おちゃをよく{飲|の}みます。'), hint: 'よく, おちゃ, 飲みます' },
        { q: 'Đi xem phim cùng tôi không?', answers: ans('いっしょにえいがを{見|み}ませんか。', 'えいがをいっしょに{見|み}ませんか。', 'いっしょにえいがを見に{行|い}きませんか。'), hint: 'いっしょに, えいが, 見ませんか', why: 'Lời mời dùng ～ませんか. えいがを見に{行|い}きませんか (đi để xem) cũng đúng, mẫu này học ở Bài 13.' },
        { q: 'Ừ, đi thôi.', answers: ans('ええ、{行|い}きましょう。', 'はい、{行|い}きましょう。'), hint: 'ええ, 行きましょう' },
        { q: '2 giờ gặp ở ga nhé.', answers: ans('{2時|にじ}にえきで{会|あ}いましょう。', 'えきで{2時|にじ}に{会|あ}いましょう。', '{二時|にじ}にえきで{会|あ}いましょう。'), hint: '2時に, えきで, 会いましょう' },
        { q: 'Tôi đã xem phim. Sau đó tôi ăn ramen.', answers: ans('えいがを{見|み}ました。それから、ラーメンを{食|た}べました。'), hint: 'えいが, それから, ラーメン' },
        { q: 'Xin lỗi, thứ Bảy thì hơi…', answers: ans('すみません、どようびはちょっと……。', 'すみません。どようびはちょっと。'), hint: 'すみません, どようび, ちょっと' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-bt-chon',
      title: 'Chọn trợ từ / từ đúng',
      items: [
        { q: 'おちゃ ___ {飲|の}みませんか。', options: ['で', 'へ', 'に', 'を'], correct: 3, why: 'Thứ được uống → を. で chỉ nơi hoặc dụng cụ, へ và に chỉ nơi tới hay mốc giờ.' },
        { q: 'こうえん ___ しゃしんをとりました。', options: ['で', 'へ', 'を', 'と'], correct: 0, why: 'Nơi diễn ra việc chụp → で. へ đi với động từ di chuyển, mà とります không phải di chuyển.' },
        { q: 'きのうえいがかん ___ {行|い}きました。', options: ['で', 'を', 'へ', 'も'], correct: 2, why: '{行|い}きます là di chuyển → へ (hoặc に). で chỉ dùng khi làm gì ở đó: えいがかんで{見|み}ました.' },
        { q: 'はし ___ ラーメンを{食|た}べます。', options: ['を', 'で', 'と', 'へ'], correct: 1, why: 'Dụng cụ → で (bằng đũa). と dùng cho người đi cùng.' },
        { q: 'しんじゅくで{友|とも}だち ___ {会|あ}いました。', options: ['を', 'で', 'に', 'へ'], correct: 2, why: 'Gặp ai → に. Tiếng Việt "gặp bạn" không có giới từ nên người Việt hay dùng nhầm を.' },
        { q: 'デパートで{何|なに} ___ {買|か}いませんでした。', options: ['も', 'を', 'が', 'か'], correct: 0, why: '"Không mua gì cả" = {何|なに}も + phủ định. {何|なに}を là câu hỏi "mua gì".' },
        { q: 'A「あしたいっしょにべんきょうしませんか。」B「___」', options: ['はい、しました。', 'ええ、しましょう。', 'ええ、しませんか。', 'はい、そうです。'], correct: 1, why: 'Nhận lời mời → ましょう. しました là chuyện đã qua; そうです chỉ đáp câu N です.' },
        { q: 'A「にちようびにさんぽをしませんか。」B「すみません、にちようびは ___。」', options: ['いっしょに', 'ときどき', 'それから', 'ちょっと'], correct: 3, why: 'Từ chối: ～はちょっと……. Ba từ kia không tạo thành câu từ chối.' },
        { q: '「おきます」 đi với cụm nào?', options: ['{7時|しちじ}に', '{7時|しちじ}を', '{7時|しちじ}で', '{7時|しちじ}へ'], correct: 0, why: 'Mốc giờ → に. を, で, へ không chỉ giờ.' },
        { q: '"Tôi luôn ăn tối ở nhà": ___ うちでばんごはんを{食|た}べます。', options: ['ときどき', 'いっしょに', 'いつも', 'ぜひ'], correct: 2, why: 'いつも = luôn. ときどき = thỉnh thoảng, いっしょに = cùng nhau, ぜひ = nhất định (dùng khi mời, muốn).' },
        { q: 'パン ___ たまごを{買|か}いました。', options: ['を', 'と', 'へ', 'で'], correct: 1, why: 'Nối hai danh từ → と, và chỉ cần một を ở cuối.' },
        { q: 'Chốt chỗ gặp: 「えきの{前|まえ}で ___。」', options: ['{会|あ}いました', '{会|あ}いません', '{会|あ}いませんでした', '{会|あ}いましょう'], correct: 3, why: 'Chốt hẹn → ましょう. {会|あ}いました là "đã gặp"; hai câu còn lại là "không gặp".' },
      ],
    },
    {
      t: 'build',
      id: 'b6-bt-ghep',
      title: 'Ghép câu — một ngày và một lời rủ',
      items: [
        { vi: 'Hằng ngày tôi dậy lúc 6 giờ.', chips: ['{毎日|まいにち}', '{6時|ろくじ}', 'に', 'おきます。', 'を'], answer: ['{毎日|まいにち}', '{6時|ろくじ}', 'に', 'おきます。'], ro: 'Mainichi rokuji ni okimasu.' },
        { vi: 'Tôi đã mua hoa quả ở siêu thị.', chips: ['スーパーで', 'くだもの', 'を', '{買|か}いました。', 'スーパーへ'], answer: ['スーパーで', 'くだもの', 'を', '{買|か}いました。'], ro: 'Sūpā de kudamono o kaimashita.' },
        { vi: 'Tối nay ăn tối cùng tôi không?', chips: ['こんばん', 'いっしょに', 'ばんごはんを', '{食|た}べませんか。', '{食|た}べましたか。'], answer: ['こんばん', 'いっしょに', 'ばんごはんを', '{食|た}べませんか。'], alt: [['いっしょに', 'こんばん', 'ばんごはんを', '{食|た}べませんか。']], ro: 'Konban isshoni bangohan o tabemasen ka.' },
        { vi: 'Mấy giờ gặp nhau nhỉ?', chips: ['{何時|なんじ}', 'に', '{会|あ}いましょうか。', 'を', '{何|なに}も'], answer: ['{何時|なんじ}', 'に', '{会|あ}いましょうか。'], ro: 'Nanji ni aimashō ka.' },
        { vi: 'Tôi nghe nhạc trên tàu điện.', chips: ['{電車|でんしゃ}', 'で', 'おんがくを', '{聞|き}きます。', 'へ'], answer: ['{電車|でんしゃ}', 'で', 'おんがくを', '{聞|き}きます。'], ro: 'Densha de ongaku o kikimasu.' },
        { vi: 'Tôi đã viết thư cho mẹ bằng tiếng Nhật.', chips: ['{日本語|にほんご}で', '{母|はは}に', 'てがみを', '{書|か}きました。', '{読|よ}みました。'], answer: ['{日本語|にほんご}で', '{母|はは}に', 'てがみを', '{書|か}きました。'], alt: [['{母|はは}に', '{日本語|にほんご}で', 'てがみを', '{書|か}きました。']], ro: 'Nihongo de haha ni tegami o kakimashita.' },
      ],
    },
    {
      t: 'passage',
      title: 'Đọc hiểu — わたしの一日 (Một ngày của tôi)',
      intro: 'Lan viết bài cho bảng tin của lớp. Đọc rồi trả lời câu hỏi.',
      paras: [
        { label: '1', text: 'わたしは{毎日|まいにち}{6時|ろくじ}{半|はん}におきます。あさごはんはいつもパンとたまごです。それから、ぎゅうにゅうを{飲|の}みます。{8時|はちじ}にじてんしゃで{学校|がっこう}へ{行|い}きます。' },
        { label: '2', text: 'じゅぎょうは{9時|くじ}から{12時|じゅうにじ}までです。ひるごはんはよくしょくどうで{食|た}べます。ときどき、{友|とも}だちと{学校|がっこう}の{前|まえ}の{店|みせ}でラーメンを{食|た}べます。{午後|ごご}はとしょかんでしゅくだいをします。' },
        { label: '3', text: 'げつようびともくようびはコンビニではたらきます。ほかの日はりょうでばんごはんをつくります。それから、テレビを{見|み}ます。{11時|じゅういちじ}{半|はん}ごろねます。' },
        { label: '4', text: 'みなさん、いっしょにベトナムのりょうりをつくりませんか。どようびに、りょうでフォーをつくりましょう！' },
      ],
    },
    {
      t: 'note',
      title: 'Bản dịch & từ mới (xem sau khi làm)',
      items: [
        '**1**: Hằng ngày tôi dậy lúc 6 rưỡi. Bữa sáng của tôi luôn là bánh mì và trứng. Sau đó tôi uống sữa. 8 giờ tôi đi học bằng xe đạp.',
        '**2**: Giờ học từ 9 giờ đến 12 giờ. Bữa trưa tôi hay ăn ở nhà ăn. Thỉnh thoảng tôi ăn ramen với bạn ở quán trước trường. Buổi chiều tôi làm bài tập ở thư viện.',
        '**3**: Thứ Hai và thứ Năm tôi làm ở cửa hàng tiện lợi. Những ngày khác tôi nấu bữa tối ở ký túc xá. Sau đó tôi xem ti vi. Khoảng 11 rưỡi tôi đi ngủ.',
        '**4**: Các bạn ơi, cùng nấu món Việt Nam với mình không? Thứ Bảy, cùng nấu phở ở ký túc xá nhé!',
        'Từ mới: **{一日|いちにち}** = một ngày (cùng chữ với {一日|ついたち}, mồng 1) · **ほかの{日|ひ}** = những ngày khác.',
      ],
    },
    {
      t: 'mcq',
      id: 'b6-bt-doc',
      title: 'Câu hỏi đọc hiểu',
      items: [
        { q: 'Bữa sáng Lan ăn và uống gì?', options: ['Bánh mì, trứng và sữa', 'Cơm trắng, cá và trà', 'Phở bò và cà phê', 'Bánh mì và nước'], correct: 0, why: 'パンとたまごです。それから、ぎゅうにゅうを{飲|の}みます. Các món khác không có ở đoạn 1.' },
        { q: 'Lan **thường** ăn trưa ở đâu?', options: ['Ở quán trước trường', 'Ở nhà ăn', 'Ở ký túc xá', 'Ở thư viện'], correct: 1, why: 'よくしょくどうで{食|た}べます. Quán trước trường chỉ là ときどき (thỉnh thoảng).' },
        { q: 'Buổi chiều Lan làm gì?', options: ['Nấu ăn ở ký túc xá', 'Làm thêm ở cửa hàng', 'Làm bài tập ở thư viện', 'Xem ti vi'], correct: 2, why: '{午後|ごご}はとしょかんでしゅくだいをします. Những việc còn lại là buổi tối hoặc thứ Hai, thứ Năm.' },
        { q: 'Tối thứ Năm Lan làm gì?', options: ['Nấu bữa tối ở ký túc xá', 'Học ở thư viện', 'Ăn ramen với bạn', 'Làm ở cửa hàng tiện lợi'], correct: 3, why: 'げつようびともくようびはコンビニではたらきます. Nấu ăn là vào những ngày khác.' },
        { q: 'Ở đoạn cuối, Lan muốn gì?', options: ['Mời các bạn tới quán phở thứ Bảy', 'Kể rằng thứ Bảy đã nấu phở', 'Rủ các bạn cùng nấu phở thứ Bảy', 'Hỏi cách nấu phở'], correct: 2, why: 'つくりませんか là lời mời, つくりましょう là "cùng nấu nhé". Bài không nhắc tới quán, và cũng không dùng thì quá khứ.' },
      ],
    },
  ],
};

export const BAI_6: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, KANJI, NGHE, NOI, BAI_TAP];
