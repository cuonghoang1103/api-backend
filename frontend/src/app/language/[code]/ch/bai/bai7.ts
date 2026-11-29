/**
 * Bài 7 — HSK 1 · 现在几点: hỏi và nói giờ, các buổi trong ngày, lịch sinh hoạt (khoá CH).
 *
 * Phạm vi: từ Bài 1–6 (chào hỏi, 是/不/也/呢/吗/很, gia đình 有/没有/几/个/口/的/和/谁, số 0–99,
 * 二/两, tuổi, điện thoại, 今天/明天) + giờ giấc (现在, 点, 分, 半, 差, 时间, 时候, 小时),
 * các buổi trong ngày (早上 ôn B1, 上午, 中午, 下午, 晚上), sớm/muộn & khung giờ (早, 晚, 从, 到, 常常),
 * động từ lịch sinh hoạt (起床, 吃, 吃饭, 早饭, 午饭, 晚饭, 上课, 下课, 学习, 工作, 上班, 下班, 休息, 睡觉, 回家).
 * Chưa dùng 多少钱/这/那 (Bài 8), 想/喝/还是 (Bài 9), 在 + nơi + V (Bài 12), 会/喜欢 (Bài 13), 了 quá khứ (Bài 15).
 * Từ ngoài HSK 1 ghi "(từ mở rộng)".
 *
 * Quy ước pinyin như Bài 0–6: có dấu thanh, tách theo từ; biến điệu 3+3 ghi theo từ điển
 * (几点 jǐ diǎn, 两点 liǎng diǎn, 五点半 wǔ diǎn bàn, 早上好 zǎoshang hǎo — đọc thực tế jí diǎn, liáng diǎn);
 * 不 và 一 ghi theo cách đọc trong câu (不是 bú shì, 不上课 bú shàngkè, 不上班 bú shàngbān, 不睡觉 bú shuìjiào,
 * 不早 bù zǎo, 不晚 bù wǎn, 不学习 bù xuéxí, 一点 yì diǎn, 一分 yì fēn, 一个小时 yí ge xiǎoshí; trong số đếm
 * nhiều chữ 一 giữ yī: 十一点 shíyī diǎn, 二十一分 èrshíyī fēn). 睡觉 đọc shuìjiào (KHÔNG đọc shuìjué).
 *
 * Nhân vật: 兰兰 Lan (a, nữ) · 王明 Vương Minh (b, nam) · 李老师 cô Lý (c, nữ) ·
 * 大伟 Đại Vĩ (b, nam) · 安娜 Anna (c, nữ) · 老板 bà chủ quầy (c, nữ).
 * Lịch sinh hoạt cố định từ Bài 7:
 * - Lớp Lan (cô Lý dạy): sáng học 8:00–11:30 (上午八点上课，十一点半下课); chiều tự học 2:00–4:00 (下午两点到四点学习).
 * - Lan: dậy 6:30, ăn sáng 7:00, ăn trưa 12:00, nghỉ trưa 1:00–1:30, ăn tối 6:30 tối, học tối 7:30–9:30, ngủ 10:30 tối.
 * - Đại Vĩ: dậy 7:40, ăn sáng 7:50 (差十分八点), ngủ muộn 12:00 đêm.
 * - Anna: dậy 7:00, ngủ 11:00 tối.
 * - Quán ăn bà chủ quầy: làm từ 7:00 sáng đến 9:00 tối (从早上七点到晚上九点上班).
 * - Mẹ Vương Minh (bác sĩ): làm từ 8:00 sáng đến 5:00 chiều (上午八点上班，下午五点下班).
 */
import type { Lesson } from '@/components/sach-hoc/types';

type McqItem = { q: string; options: string[]; correct: number; why: string };
const m = (q: string, options: string[], correct: number, why: string): McqItem => ({ q, options, correct, why });

/** Đáp án pinyin: mỗi dạng truyền vào (có dấu hoặc dạng số) được nhận cả khi có lẫn không có dấu cách. */
const py = (...forms: string[]): string[] => {
  const out = new Set<string>();
  for (const f of forms) {
    out.add(f);
    out.add(f.replace(/\s+/g, ''));
  }
  return [...out];
};

/* ══════════════════════════ 1. HỘI THOẠI ══════════════════════════ */

const HOI_THOAI: Lesson = {
  id: 'b7-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 现在几点 — Bây giờ mấy giờ? Lịch một ngày của bạn',
  goal: 'Hỏi và báo giờ chính xác (giờ chẵn, giờ lẻ phút, giờ rưỡi, giờ kém), nói các buổi trong ngày và kể giờ thức dậy, ăn cơm, đi học, đi làm, đi ngủ.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 7 học gì',
      items: [
        'Hỏi và nói giờ: **现在几点？** → **现在八点。** · **七点半** (7:30) · **八点零五分** (8:05) · **差十分八点** (8 giờ kém 10).',
        'Hai giờ nói **两点** liǎng diǎn (không nói ~~二点~~). Câu nói giờ khẳng định **không cần 是**; phủ định dùng **不是**.',
        'Các buổi trong ngày xếp **lớn → nhỏ**: **早上** (sáng sớm) · **上午** (buổi sáng) · **中午** (trưa) · **下午** (chiều) · **晚上** (tối) + giờ.',
        '**Trật tự vàng của tiếng Trung**: thời gian đứng **TRƯỚC động từ** — **我七点吃早饭。** (không đặt cuối câu như tiếng Việt!).',
        'Khung giờ và thời lượng: **从上午八点到十一点半上课** (học từ 8:00 đến 11:30) · phân biệt **两点** (2 giờ) với **两个小时** (2 tiếng đồng hồ).',
      ],
    },
    { t: 'h', text: 'Học xong Bài 7 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Buổi sáng ở hành lang ký túc xá', 'Hỏi giờ hiện tại, báo giờ kém, nói giờ dậy và giờ ăn sáng', '现在几点？差十分八点！你几点起床？'],
        ['2. Giờ ra chơi trong lớp học', 'Hỏi và kể lịch học, giờ ăn trưa, giờ nghỉ và giờ đi ngủ', '上午八点上课，十一点半下课。我晚上十点半睡觉。'],
        ['3. Ăn tối ở quán gần trường', 'Hỏi khung giờ làm việc với 从…到…, nói số tiếng đồng hồ', '您从几点到几点上班？我们工作两个小时。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → bấm nghe cả đoạn → bấm từng câu đọc to theo 3 lần → tắt pinyin và tự đọc lại. Trong bài này có nhiều cụm **thanh 3 + thanh 3** như 几点, 两点, 五点半, 九点: pinyin ghi theo từ điển, còn khi nói miệng chữ đầu lên thanh 2 (jí diǎn, liáng diǎn, wú diǎn).',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Buổi sáng ở hành lang ký túc xá' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng nay lớp cô Lý vào học lúc 8 giờ. Lan đã ăn sáng xong và chuẩn bị ra khỏi ký túc xá thì gặp Đại Vĩ tóc tai còn rối bù chạy từ phòng ra hỏi giờ. (Lưu ý: **今天** jīntiān = hôm nay, ôn Bài 6.)',
    },
    {
      t: 'dialogue',
      title: '现在几点？— Bây giờ mấy giờ rồi?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{兰兰|Lánlan}，{早上|zǎoshang}{好|hǎo}！{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Lánlan, zǎoshang hǎo! Xiànzài jǐ diǎn?', vi: 'Lan ơi, chào buổi sáng! Bây giờ mấy giờ rồi?' },
        { who: '兰兰 Lan', role: 'a', text: '{现在|xiànzài}{七|qī}{点|diǎn}{五十|wǔshí}{分|fēn}，{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}！', ro: 'Xiànzài qī diǎn wǔshí fēn, chà shí fēn bā diǎn!', vi: 'Bây giờ là bảy giờ năm mươi phút, tám giờ kém mười rồi đấy!' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{啊|a}，{很|hěn}{晚|wǎn}！{今天|jīntiān}{上午|shàngwǔ}{几|jǐ}{点|diǎn}{上课|shàngkè}？', ro: 'A, hěn wǎn! Jīntiān shàngwǔ jǐ diǎn shàngkè?', vi: 'Á, muộn quá rồi! Sáng nay mấy giờ vào lớp thế?' },
        { who: '兰兰 Lan', role: 'a', text: '{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}！{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Shàngwǔ bā diǎn shàngkè! Nǐ zǎoshang jǐ diǎn qǐchuáng?', vi: 'Tám giờ sáng vào lớp! Sáng nay bạn mấy giờ mới dậy?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{七|qī}{点|diǎn}{四十|sìshí}{起床|qǐchuáng}。{我|wǒ}{现在|xiànzài}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ qī diǎn sìshí qǐchuáng. Wǒ xiànzài chī zǎofàn.', vi: 'Mình bảy giờ bốn mươi mới dậy. Giờ mình đang tranh thủ ăn sáng.' },
        { who: '兰兰 Lan', role: 'a', text: '{你|nǐ}{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Nǐ wǎnshang jǐ diǎn shuìjiào?', vi: 'Buổi tối bạn mấy giờ đi ngủ vậy?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{常常|chángcháng}{晚上|wǎnshang}{十二|shí\'èr}{点|diǎn}{睡觉|shuìjiào}。{你|nǐ}{呢|ne}？', ro: "Wǒ chángcháng wǎnshang shí'èr diǎn shuìjiào. Nǐ ne?", vi: 'Mình thường mười hai giờ đêm mới ngủ. Còn bạn?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}，{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ shí diǎn bàn shuìjiào, zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.', vi: 'Mình mười giờ rưỡi ngủ, sáng sáu giờ rưỡi dậy, bảy giờ ăn sáng.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{你|nǐ}{很|hěn}{早|zǎo}！{现在|xiànzài}{七|qī}{点|diǎn}{五十二|wǔshí\'èr}{分|fēn}，{没有|méiyǒu}{时间|shíjiān}{了|le}！', ro: "Nǐ hěn zǎo! Xiànzài qī diǎn wǔshí'èr fēn, méiyǒu shíjiān le!", vi: 'Bạn dậy sớm thật! Giờ là bảy giờ năm mươi hai rồi, không còn thời gian nữa!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**现在几点？** — "bây giờ mấy giờ?" Câu nói giờ khẳng định **không cần 是**: 现在七点五十分. (Nói ngắn gọn: 七点五十 — khi số phút từ 10 trở lên, khẩu ngữ thường bỏ 分.)',
        '**差十分八点** chà shí fēn bā diǎn — "tám giờ kém mười" (nghĩa đen: thiếu 10 phút tới 8 giờ). **Ngược hẳn trật tự tiếng Việt**: kém + phút đứng **trước**, giờ đứng **sau**.',
        '**今天上午八点上课** — thứ tự từ lớn đến nhỏ: **今天** (hôm nay) → **上午** (buổi sáng) → **八点** (8 giờ) → **上课** (vào lớp). Thời gian luôn đứng **trước động từ**.',
        '**早上** (sáng sớm, ~5h–8h: dậy, ăn sáng) và **上午** (buổi sáng trước trưa, ~8h–11h30: vào lớp, làm việc) — tiếng Việt gọi chung là "buổi sáng", nhưng tiếng Trung tách làm hai.',
        '**睡觉** đọc là **shuìjiào** (thanh 4 + thanh 4), KHÔNG đọc ~~shuìjué~~. Chữ 觉 có hai cách đọc, trong "ngủ" luôn đọc jiào.',
        '**没有时间了** — "hết thời gian rồi / không còn thời gian nữa". 了 le cuối câu báo tình huống mới (học kỹ ở Bài 15). **啊** a là thán từ (từ mở rộng).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Xiànzài jǐ diǎn?', vi: 'Bây giờ mấy giờ?' },
        { en: '{现在|xiànzài}{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}。', ro: 'Xiànzài chà shí fēn bā diǎn.', vi: 'Bây giờ là tám giờ kém mười.' },
        { en: '{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', ro: 'Shàngwǔ bā diǎn shàngkè.', vi: 'Tám giờ sáng vào lớp.' },
        { en: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', vi: 'Tôi dậy lúc sáu giờ rưỡi sáng.' },
        { en: '{我|wǒ}{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ qī diǎn chī zǎofàn.', vi: 'Tôi ăn sáng lúc bảy giờ.' },
        { en: '{我|wǒ}{晚上|wǎnshang}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。', ro: 'Wǒ wǎnshang shí diǎn bàn shuìjiào.', vi: 'Tôi đi ngủ lúc mười giờ rưỡi tối.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Trong lớp học: "Lịch một ngày của các em"' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tiết học hôm nay của cô Lý luyện nói về thời gian biểu. Cô hỏi lần lượt Lan, Anna và Vương Minh xem buổi trưa và buổi chiều các bạn ăn cơm, nghỉ ngơi và học bài lúc mấy giờ.',
    },
    {
      t: 'dialogue',
      title: '我们上午八点上课，十一点半下课 — Lịch học và nghỉ trong ngày',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{大家|dàjiā}{好|hǎo}！{我们|wǒmen}{上午|shàngwǔ}{几|jǐ}{点|diǎn}{下课|xiàkè}？', ro: 'Dàjiā hǎo! Wǒmen shàngwǔ jǐ diǎn xiàkè?', vi: 'Chào cả lớp! Buổi sáng chúng ta mấy giờ tan học?' },
        { who: '兰兰 Lan', role: 'a', text: '{上午|shàngwǔ}{十一|shíyī}{点|diǎn}{半|bàn}{下课|xiàkè}。{我们|wǒmen}{从|cóng}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', ro: 'Shàngwǔ shíyī diǎn bàn xiàkè. Wǒmen cóng bā diǎn dào shíyī diǎn bàn shàngkè.', vi: 'Mười một giờ rưỡi sáng tan học ạ. Chúng em học từ tám giờ đến mười một giờ rưỡi.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{很|hěn}{好|hǎo}！{安娜|Ānnà}，{你|nǐ}{什么|shénme}{时候|shíhou}{吃|chī}{午饭|wǔfàn}？', ro: 'Hěn hǎo! Ānnà, nǐ shénme shíhou chī wǔfàn?', vi: 'Rất tốt! Anna, khi nào em ăn trưa?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}，{下午|xiàwǔ}{一|yì}{点|diǎn}{休息|xiūxi}。', ro: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn, xiàwǔ yì diǎn xiūxi.", vi: 'Em ăn trưa lúc mười hai giờ trưa, một giờ chiều nghỉ ngơi ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你|nǐ}{下午|xiàwǔ}{上课|shàngkè}{吗|ma}？', ro: 'Nǐ xiàwǔ shàngkè ma?', vi: 'Buổi chiều em có lên lớp không?' },
        { who: '安娜 Anna', role: 'c', text: '{不|bú}{上课|shàngkè}。{我|wǒ}{从|cóng}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ro: 'Bú shàngkè. Wǒ cóng xiàwǔ liǎng diǎn dào sì diǎn xuéxí.', vi: 'Không lên lớp ạ. Em tự học từ hai giờ đến bốn giờ chiều.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{王明|Wáng Míng}，{你|nǐ}{下午|xiàwǔ}{也|yě}{学习|xuéxí}{两|liǎng}{个|ge}{小时|xiǎoshí}{吗|ma}？', ro: 'Wáng Míng, nǐ xiàwǔ yě xuéxí liǎng ge xiǎoshí ma?', vi: 'Vương Minh, buổi chiều em cũng học hai tiếng đồng hồ à?' },
        { who: '王明 Vương Minh', role: 'b', text: '{对|duì}，{我|wǒ}{常常|chángcháng}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}，{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Duì, wǒ chángcháng xiàwǔ liǎng diǎn dào sì diǎn xuéxí, wǔ diǎn bàn huíjiā.', vi: 'Vâng ạ, em thường học từ hai giờ đến bốn giờ chiều, năm giờ rưỡi về nhà.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{安娜|Ānnà}，{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Ānnà, nǐ zǎoshang jǐ diǎn qǐchuáng? Wǎnshang jǐ diǎn shuìjiào?', vi: 'Anna, buổi sáng em mấy giờ dậy? Buổi tối mấy giờ ngủ?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{早上|zǎoshang}{七|qī}{点|diǎn}{起床|qǐchuáng}，{晚上|wǎnshang}{十一|shíyī}{点|diǎn}{睡觉|shuìjiào}。', ro: 'Wǒ zǎoshang qī diǎn qǐchuáng, wǎnshang shíyī diǎn shuìjiào.', vi: 'Buổi sáng em bảy giờ dậy, buổi tối mười một giờ ngủ ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**什么时候** shénme shíhou = "khi nào, lúc nào". Hỏi rộng hơn **几点** ("mấy giờ"): trả lời có thể là buổi, ngày hoặc giờ cụ thể — nhưng cả hai đều đứng **trước động từ**: 你**什么时候**吃午饭？',
        '**从八点到十一点半上课** — **从 A 到 B** = "từ A đến B". Cả cụm khung giờ vẫn đứng **trước động từ** 上课, 学习.',
        '**两点** (2 giờ — mốc trên đồng hồ) ≠ **两个小时** (2 tiếng đồng hồ — độ dài thời gian). Trong khẩu ngữ và HSK 1, **小时** dùng kèm lượng từ **个** (一个小时, 两个小时; 两小时 cũng gặp ở văn viết), còn **点** không dùng 个!',
        '**下午一点** — 一 đứng trước 点 (thanh 3) đọc **yì diǎn**. Nhưng trong **十一点** (11 giờ), 一 là một phần của số 11 nên giữ **shíyī diǎn**.',
        '**不上课** đọc **bú shàngkè** vì 上 mang thanh 4 — quy tắc biến điệu 不 ở Bài 0 và Bài 3.',
        '**回家** huíjiā = về nhà. Khác với Lan, Anna và Đại Vĩ ở ký túc xá, Vương Minh là người Bắc Kinh nên chiều về nhà ăn cơm với bố mẹ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我们|wǒmen}{从|cóng}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', ro: 'Wǒmen cóng bā diǎn dào shíyī diǎn bàn shàngkè.', vi: 'Chúng tôi học từ tám giờ đến mười một giờ rưỡi.' },
        { en: '{你|nǐ}{什么|shénme}{时候|shíhou}{吃|chī}{午饭|wǔfàn}？', ro: 'Nǐ shénme shíhou chī wǔfàn?', vi: 'Khi nào bạn ăn trưa?' },
        { en: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', ro: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn.", vi: 'Tôi ăn trưa lúc mười hai giờ trưa.' },
        { en: '{下午|xiàwǔ}{一|yì}{点|diǎn}{休息|xiūxi}。', ro: 'Xiàwǔ yì diǎn xiūxi.', vi: 'Một giờ chiều nghỉ ngơi.' },
        { en: '{我|wǒ}{下午|xiàwǔ}{学习|xuéxí}{两|liǎng}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ xiàwǔ xuéxí liǎng ge xiǎoshí.', vi: 'Buổi chiều tôi học hai tiếng đồng hồ.' },
        { en: '{我|wǒ}{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Wǒ wǔ diǎn bàn huíjiā.', vi: 'Tôi về nhà lúc năm giờ rưỡi.' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Ăn tối ở quán gần trường' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáu rưỡi tối, Lan và Đại Vĩ (cùng ở ký túc xá) ghé quán ăn gần trường của bà chủ quầy (Bài 4–5) ăn tối. Thấy quán vẫn sáng đèn và bà chủ tất bật dọn bàn, hai bạn hỏi thăm giờ làm việc của bà chủ và Lan kể thêm về giờ làm của mẹ Vương Minh.',
    },
    {
      t: 'dialogue',
      title: '您从几点到几点上班？— Cô làm việc từ mấy giờ đến mấy giờ ạ?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{老板|lǎobǎn}，{晚上|wǎnshang}{好|hǎo}！{我们|wǒmen}{来|lái}{吃饭|chīfàn}。', ro: 'Lǎobǎn, wǎnshang hǎo! Wǒmen lái chīfàn.', vi: 'Chào buổi tối cô chủ ạ! Cháu với bạn đến ăn cơm.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{兰兰|Lánlan}、{大伟|Dàwěi}，{晚上|wǎnshang}{好|hǎo}！{你们|nǐmen}{今天|jīntiān}{吃|chī}{晚饭|wǎnfàn}{很|hěn}{早|zǎo}。', ro: 'Lánlan, Dàwěi, wǎnshang hǎo! Nǐmen jīntiān chī wǎnfàn hěn zǎo.', vi: 'Chào buổi tối Lan với Đại Vĩ! Hôm nay hai cháu ăn tối sớm thế.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{现在|xiànzài}{六|liù}{点|diǎn}{半|bàn}，{不|bù}{早|zǎo}{了|le}。{老板|lǎobǎn}，{您|nín}{早上|zǎoshang}{几|jǐ}{点|diǎn}{上班|shàngbān}？', ro: 'Xiànzài liù diǎn bàn, bù zǎo le. Lǎobǎn, nín zǎoshang jǐ diǎn shàngbān?', vi: 'Bây giờ sáu giờ rưỡi rồi, không sớm nữa đâu ạ. Cô chủ ơi, buổi sáng cô mấy giờ bắt đầu làm ạ?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{我|wǒ}{和|hé}{我|wǒ}{先生|xiānsheng}{从|cóng}{早上|zǎoshang}{七|qī}{点|diǎn}{到|dào}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{上班|shàngbān}。', ro: 'Wǒ hé wǒ xiānsheng cóng zǎoshang qī diǎn dào wǎnshang jiǔ diǎn shàngbān.', vi: 'Cô với chú làm từ bảy giờ sáng đến chín giờ tối.' },
        { who: '兰兰 Lan', role: 'a', text: '{您|nín}{很|hěn}{忙|máng}！{中午|zhōngwǔ}{有|yǒu}{时间|shíjiān}{休息|xiūxi}{吗|ma}？', ro: 'Nín hěn máng! Zhōngwǔ yǒu shíjiān xiūxi ma?', vi: 'Cô bận quá ạ! Buổi trưa cô có thời gian nghỉ ngơi không ạ?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{三|sān}{点|diǎn}{休息|xiūxi}{一|yí}{个|ge}{小时|xiǎoshí}。{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{下班|xiàbān}，{九|jiǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Xiàwǔ liǎng diǎn dào sān diǎn xiūxi yí ge xiǎoshí. Wǎnshang jiǔ diǎn xiàbān, jiǔ diǎn bàn huíjiā.', vi: 'Hai giờ đến ba giờ chiều nghỉ một tiếng. Chín giờ tối nghỉ việc, chín giờ rưỡi về nhà.' },
        { who: '兰兰 Lan', role: 'a', text: '{王明|Wáng Míng}{的|de}{妈妈|māma}{是|shì}{医生|yīshēng}，{她|tā}{也|yě}{很|hěn}{忙|máng}。{她|tā}{上午|shàngwǔ}{八|bā}{点|diǎn}{上班|shàngbān}，{下午|xiàwǔ}{五|wǔ}{点|diǎn}{下班|xiàbān}。', ro: 'Wáng Míng de māma shì yīshēng, tā yě hěn máng. Tā shàngwǔ bā diǎn shàngbān, xiàwǔ wǔ diǎn xiàbān.', vi: 'Mẹ của Vương Minh là bác sĩ, cô ấy cũng bận lắm. Cô ấy tám giờ sáng đi làm, năm giờ chiều tan làm.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我们|wǒmen}{晚上|wǎnshang}{也|yě}{很|hěn}{忙|máng}！{明天|míngtiān}{上午|shàngwǔ}{八|bā}{点|diǎn}{有|yǒu}{课|kè}。', ro: 'Wǒmen wǎnshang yě hěn máng! Míngtiān shàngwǔ bā diǎn yǒu kè.', vi: 'Buổi tối chúng cháu cũng bận lắm ạ! Sáng mai tám giờ có tiết.' },
        { who: '兰兰 Lan', role: 'a', text: '{对|duì}，{我|wǒ}{从|cóng}{七|qī}{点|diǎn}{半|bàn}{到|dào}{九|jiǔ}{点|diǎn}{半|bàn}{学习|xuéxí}。', ro: 'Duì, wǒ cóng qī diǎn bàn dào jiǔ diǎn bàn xuéxí.', vi: 'Đúng vậy, cháu học bài từ bảy giờ rưỡi đến chín giờ rưỡi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**晚上好！** wǎnshang hǎo — chào buổi tối (giống 早上好 ở Bài 1). Lưu ý: **không** dùng 晚上好 để chúc ngủ ngon — chúc ngủ ngon là 晚安 wǎn\'ān (từ mở rộng).',
        '**上班** shàngbān (vào làm, đi làm) ↔ **下班** xiàbān (tan làm, hết giờ làm). Cặp song song rất đẹp với **上课** (vào lớp) ↔ **下课** (tan học): 上 = bắt đầu, 下 = kết thúc!',
        '**有时间休息吗？** — "có thời gian nghỉ ngơi không?" Mẫu **有时间 + V** (có thời gian làm gì) và **没有时间 + V** (không có thời gian làm gì) cực kỳ hay dùng.',
        '**休息一个小时** — "nghỉ một tiếng đồng hồ". Khoảng thời gian (một tiếng, hai tiếng) thường đặt **sau động từ**: 休息一个小时, 学习两个小时. Một chữ 来 lái = đến (học kỹ ở Bài 11), 课 kè = tiết học/môn học (có trong 上课, 下课).',
        '**不早了** — "không còn sớm nữa rồi" (不 + tính từ + 了 = không còn … nữa).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{晚上|wǎnshang}{好|hǎo}！', ro: 'Wǎnshang hǎo!', vi: 'Chào buổi tối!' },
        { en: '{我|wǒ}{从|cóng}{早上|zǎoshang}{七|qī}{点|diǎn}{到|dào}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{上班|shàngbān}。', ro: 'Wǒ cóng zǎoshang qī diǎn dào wǎnshang jiǔ diǎn shàngbān.', vi: 'Tôi làm việc từ bảy giờ sáng đến chín giờ tối.' },
        { en: '{她|tā}{上午|shàngwǔ}{八|bā}{点|diǎn}{上班|shàngbān}，{下午|xiàwǔ}{五|wǔ}{点|diǎn}{下班|xiàbān}。', ro: 'Tā shàngwǔ bā diǎn shàngbān, xiàwǔ wǔ diǎn xiàbān.', vi: 'Bà ấy tám giờ sáng đi làm, năm giờ chiều tan làm.' },
        { en: '{你|nǐ}{中午|zhōngwǔ}{有|yǒu}{时间|shíjiān}{休息|xiūxi}{吗|ma}？', ro: 'Nǐ zhōngwǔ yǒu shíjiān xiūxi ma?', vi: 'Buổi trưa bạn có thời gian nghỉ ngơi không?' },
        { en: '{下午|xiàwǔ}{休息|xiūxi}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Xiàwǔ xiūxi yí ge xiǎoshí.', vi: 'Buổi chiều nghỉ một tiếng đồng hồ.' },
      ],
    },

    /* ── Văn hoá ── */
    { t: 'h', text: 'Văn hoá: giờ Bắc Kinh và nhịp sinh hoạt ở Trung Quốc' },
    {
      t: 'p',
      text: 'Trung Quốc rộng trải dài qua năm múi giờ tự nhiên, nhưng cả nước **chỉ dùng chung một múi giờ duy nhất**: **giờ Bắc Kinh** (北京时间 Běijīng shíjiān, UTC+8) — **nhanh hơn Việt Nam đúng 1 tiếng**. Khi Hà Nội là 7:00 sáng thì Bắc Kinh đã là 8:00 sáng. Vì thế nếu bạn gọi điện về nhà cho bố mẹ ở Việt Nam lúc 10:00 tối giờ Bắc Kinh, ở nhà mới là 9:00 tối.',
    },
    {
      t: 'p',
      text: 'Nhịp sinh hoạt ở trường đại học và công sở Trung Quốc cũng có điểm riêng rất rõ: **ăn trưa sớm** (nhiều nơi ăn ngay 11:30–12:00), **nghỉ trưa** (午休 wǔxiū — từ mở rộng) khá phổ biến giống Việt Nam, và **ăn tối sớm** (thường 5:30–6:30 tối ở căng tin trường). Sinh viên đại học ở Bắc Kinh thường vào lớp sáng lúc **8:00** và tan ca sáng lúc **11:30** hoặc **12:00**.',
    },
    {
      t: 'table',
      caption: 'Các khung giờ trong ngày theo thói quen tiếng Trung',
      head: ['Buổi', 'Chữ Hán', 'Pinyin', 'Khoảng giờ thường dùng'],
      rows: [
        ['Sáng sớm', '早上', 'zǎoshang', '~5:00 – 8:00 (ngủ dậy, ăn sáng, chào buổi sáng)'],
        ['Buổi sáng', '上午', 'shàngwǔ', '~8:00 – 11:30 (lên lớp, làm việc ca sáng)'],
        ['Buổi trưa', '中午', 'zhōngwǔ', '~11:30 – 13:00 (ăn trưa, nghỉ trưa)'],
        ['Buổi chiều', '下午', 'xiàwǔ', '~13:00 – 18:00 (học/làm chiều, tan làm)'],
        ['Buổi tối', '晚上', 'wǎnshang', '~18:00 – 24:00 (ăn tối, tự học, đi ngủ)'],
      ],
    },
    {
      t: 'note',
      title: 'Ghi nhớ khi hẹn giờ với người Trung Quốc',
      items: [
        'Trong hội thoại hằng ngày, người Trung Quốc ít nói "14 giờ" hay "20 giờ" — họ dùng mốc 1–12 kèm buổi: **下午两点** (2 giờ chiều), **晚上八点** (8 giờ tối). Hệ 24 giờ chủ yếu dùng trên vé tàu, lịch bay, bảng thông báo.',
        'Ở vùng Tây Trung Quốc (như Tân Cương), dù vẫn dùng giờ Bắc Kinh trên đồng hồ, mặt trời mọc và lặn muộn hơn khoảng 2 tiếng — 10:00 sáng ở đó mới giống 8:00 sáng ở Bắc Kinh!',
        'Nói "đúng giờ" (chẵn): có thể thêm **整** zhěng (từ mở rộng) như 八点整 (8 giờ đúng), nhưng ở HSK 1 chỉ cần nói **八点** là hoàn toàn tự nhiên.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b7-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 7 — 26 từ mới + 10 từ ôn: giờ giấc, buổi trong ngày, lịch sinh hoạt',
  goal: 'Nghe, đọc đúng thanh điệu và dùng thành thạo 26 từ HSK 1 mới (cùng 10 từ ôn) về giờ giấc, các buổi trong ngày và các hoạt động sinh hoạt hằng ngày.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Hỏi và nói giờ**: 现在 (bây giờ) · 点 (giờ) · 分 (phút) · 半 (rưỡi) · 差 (kém) · 小时 (tiếng đồng hồ) · ôn 时间 (thời gian) · 时候 (lúc).',
        '**Buổi trong ngày**: 早上 (ôn B1) → **上午** → **中午** → **下午** → **晚上** — để ý chữ **午** (NGỌ = giữa trưa) nằm giữa 上午 (trước ngọ), 中午 (chính ngọ), 下午 (sau ngọ)!',
        '**Cặp trái nghĩa cực dễ thuộc**: 早 (sớm) ↔ 晚 (muộn) · 上课 (vào lớp, ôn B6) ↔ 下课 (tan học, ôn B6) · 上班 (đi làm) ↔ 下班 (tan làm) · 起床 (thức dậy) ↔ 睡觉 (đi ngủ).',
        '**Âm Hán Việt hỗ trợ mạnh**: 现在 HIỆN TẠI · 时间 THỜI GIAN · 上午 THƯỢNG NGỌ · 中午 TRUNG NGỌ · 下午 HẠ NGỌ · 学习 HỌC TẬP · 工作 CÔNG TÁC · 休息 HƯU TỨC.',
      ],
    },

    { t: 'h', text: 'Nhóm 1 — Giờ giấc và thời gian (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{现在|xiànzài}', pos: 'danh từ (thời gian)', ipa: 'xiànzài', vi: 'bây giờ, hiện tại', ex: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', exRo: 'Xiànzài jǐ diǎn?', exVi: 'Bây giờ mấy giờ?', more: 'Hán Việt: **HIỆN TẠI** — hai thanh 4 hạ mạnh. Đứng đầu câu hoặc sau chủ ngữ: 我现在吃饭。' },
        { w: '{点|diǎn}', pos: 'lượng từ / danh từ', ipa: 'diǎn', vi: 'giờ (mốc giờ trên đồng hồ)', ex: '{现在|xiànzài}{八|bā}{点|diǎn}。', exRo: 'Xiànzài bā diǎn.', exVi: 'Bây giờ là tám giờ.', more: 'Hán Việt: **ĐIỂM** (chỉ thời điểm trên mặt đồng hồ). 1 giờ = **一点 yì diǎn**; 2 giờ = **两点 liǎng diǎn** (KHÔNG nói 二点).' },
        { w: '{分|fēn}', pos: 'lượng từ / danh từ', ipa: 'fēn', vi: 'phút', ex: '{现在|xiànzài}{八|bā}{点|diǎn}{二十|èrshí}{分|fēn}。', exRo: 'Xiànzài bā diǎn èrshí fēn.', exVi: 'Bây giờ là tám giờ hai mươi phút.', more: 'Hán Việt: **PHÂN** (chia nhỏ). Thanh 1 cao phẳng. Số phút 01–09 nên đọc thêm **零** cho rõ ràng: 八点零五分 (8:05).' },
        { w: '{半|bàn}', pos: 'số từ', ipa: 'bàn', vi: 'rưỡi, một nửa', ex: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', exRo: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', exVi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.', more: 'Hán Việt: **BÁN** (bán cầu, bán phần). Đứng **sau 点**: 七点半 (7:30). Nửa tiếng = 半个小时 bàn ge xiǎoshí.' },
        { w: '{差|chà}', pos: 'động từ', ipa: 'chà', vi: 'kém (giờ kém); thiếu', ex: '{现在|xiànzài}{差|chà}{五|wǔ}{分|fēn}{八|bā}{点|diǎn}。', exRo: 'Xiànzài chà wǔ fēn bā diǎn.', exVi: 'Bây giờ là tám giờ kém năm.', more: 'Hán Việt: **SAI** (sai lệch). Trong giờ kém luôn đọc thanh 4 **chà**: 差 + phút + giờ + 点 (ngược trật tự tiếng Việt).' },
        { w: '{小时|xiǎoshí}', pos: 'danh từ', ipa: 'xiǎoshí', vi: 'tiếng đồng hồ, giờ (khoảng thời gian)', ex: '{我|wǒ}{下午|xiàwǔ}{学习|xuéxí}{两|liǎng}{个|ge}{小时|xiǎoshí}。', exRo: 'Wǒ xiàwǔ xuéxí liǎng ge xiǎoshí.', exVi: 'Buổi chiều tôi học hai tiếng đồng hồ.', more: 'Hán Việt: **TIỂU THỜI**. Khẩu ngữ và HSK 1 dùng kèm lượng từ **个**: 一个小时 (1 tiếng), 两个小时 (2 tiếng); 两小时 cũng gặp ở văn viết. Khác **点** (mốc giờ).' },
      ],
    },

    { t: 'h', text: 'Nhóm 2 — Buổi trong ngày, sớm/muộn và khung giờ (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{上午|shàngwǔ}', pos: 'danh từ (thời gian)', ipa: 'shàngwǔ', vi: 'buổi sáng (trước trưa, ~8h–11h30)', ex: '{我们|wǒmen}{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', exRo: 'Wǒmen shàngwǔ bā diǎn shàngkè.', exVi: 'Chúng tôi vào lớp lúc tám giờ sáng.', more: 'Hán Việt: **THƯỢNG NGỌ** (trước giờ Ngọ = trước 12 giờ trưa). Khác 早上 (sáng sớm 5h–8h).' },
        { w: '{中午|zhōngwǔ}', pos: 'danh từ (thời gian)', ipa: 'zhōngwǔ', vi: 'buổi trưa', ex: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', exRo: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn.", exVi: 'Tôi ăn trưa lúc mười hai giờ trưa.', more: 'Hán Việt: **TRUNG NGỌ** (chính ngọ). 午饭 wǔfàn = cơm trưa.' },
        { w: '{下午|xiàwǔ}', pos: 'danh từ (thời gian)', ipa: 'xiàwǔ', vi: 'buổi chiều', ex: '{我|wǒ}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{学习|xuéxí}。', exRo: 'Wǒ xiàwǔ liǎng diǎn xuéxí.', exVi: 'Buổi chiều tôi học lúc hai giờ.', more: 'Hán Việt: **HẠ NGỌ** (sau giờ Ngọ = sau trưa). Nhớ bộ ba: 上午 · 中午 · 下午.' },
        { w: '{晚上|wǎnshang}', pos: 'danh từ (thời gian)', ipa: 'wǎnshang', vi: 'buổi tối', ex: '{你|nǐ}{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', exRo: 'Nǐ wǎnshang jǐ diǎn shuìjiào?', exVi: 'Buổi tối bạn mấy giờ đi ngủ?', more: 'Hán Việt: **VÃN THƯỢNG**. 上 đọc **thanh nhẹ** (wǎnshang), giống 早上 zǎoshang. 晚上好 = Chào buổi tối!' },
        { w: '{早|zǎo}', pos: 'tính từ', ipa: 'zǎo', vi: 'sớm', ex: '{你|nǐ}{起床|qǐchuáng}{很|hěn}{早|zǎo}！', exRo: 'Nǐ qǐchuáng hěn zǎo!', exVi: 'Bạn dậy sớm quá!', more: 'Hán Việt: **TẢO** (tảo tần). Gặp người quen sáng sớm nói gọn **早！** Zǎo! = Chào buổi sáng! Trái nghĩa: **晚**.' },
        { w: '{晚|wǎn}', pos: 'tính từ', ipa: 'wǎn', vi: 'muộn, trễ', ex: '{现在|xiànzài}{很|hěn}{晚|wǎn}，{不|bù}{早|zǎo}{了|le}。', exRo: 'Xiànzài hěn wǎn, bù zǎo le.', exVi: 'Bây giờ muộn rồi, không còn sớm nữa.', more: 'Hán Việt: **VÃN** (vãn cảnh = chiều muộn). 晚上 (buổi tối), 晚饭 (bữa tối). Phủ định: 不晚 bù wǎn (không muộn).' },
        { w: '{从|cóng}', pos: 'giới từ', ipa: 'cóng', vi: 'từ (mốc thời gian hoặc địa điểm)', ex: '{我们|wǒmen}{从|cóng}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', exRo: 'Wǒmen cóng bā diǎn dào shíyī diǎn bàn shàngkè.', exVi: 'Chúng tôi học từ tám giờ đến mười một giờ rưỡi.', more: 'Hán Việt: **TÙNG**. Chữ = hai chữ 人 đi nối đuôi nhau. Luôn đi cặp với 到: **从…到…** (từ … đến …).' },
        { w: '{到|dào}', pos: 'giới từ / động từ', ipa: 'dào', vi: 'đến, tới', ex: '{从|cóng}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}', exRo: 'cóng xiàwǔ liǎng diǎn dào sì diǎn', exVi: 'từ hai giờ chiều đến bốn giờ', more: 'Hán Việt: **ĐÁO** (chu đáo, đáo hạn). Thanh 4 hạ dứt khoát. Trong bài này dùng trong khung giờ **从…到…**.' },
        { w: '{常常|chángcháng}', pos: 'phó từ', ipa: 'chángcháng', vi: 'thường, thường xuyên', ex: '{他|tā}{常常|chángcháng}{晚上|wǎnshang}{十二|shí\'èr}{点|diǎn}{睡觉|shuìjiào}。', exRo: "Tā chángcháng wǎnshang shí'èr diǎn shuìjiào.", exVi: 'Cậu ấy thường đi ngủ lúc mười hai giờ đêm.', more: 'Hán Việt: **THƯỜNG THƯỜNG**. Cả hai chữ giữ thanh 2 (chángcháng). Đặt **trước thời gian hoặc trước động từ**.' },
      ],
    },

    { t: 'h', text: 'Nhóm 3 — Lịch sinh hoạt hằng ngày (11 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{起床|qǐchuáng}', pos: 'động từ', ipa: 'qǐchuáng', vi: 'thức dậy, ngủ dậy (ra khỏi giường)', ex: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', exRo: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', exVi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.', more: 'Hán Việt: **KHỞI SÀNG** (起 = dậy + 床 = giường). Phủ định: 不起床 bù qǐchuáng.' },
        { w: '{吃|chī}', pos: 'động từ', ipa: 'chī', vi: 'ăn', ex: '{你|nǐ}{几|jǐ}{点|diǎn}{吃|chī}{早饭|zǎofàn}？', exRo: 'Nǐ jǐ diǎn chī zǎofàn?', exVi: 'Bạn ăn sáng lúc mấy giờ?', more: 'Hán Việt: **CẬT / NGẬT** (ít gặp trong tiếng Việt; nhớ bộ 口 = miệng). **ch** uốn lưỡi, bật hơi, thanh 1. Phủ định: 不吃 bù chī.' },
        { w: '{吃饭|chīfàn}', pos: 'động từ', ipa: 'chīfàn', vi: 'ăn cơm, dùng bữa', ex: '{我们|wǒmen}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃饭|chīfàn}。', exRo: "Wǒmen zhōngwǔ shí'èr diǎn chīfàn.", exVi: 'Chúng tôi ăn cơm lúc mười hai giờ trưa.', more: '吃 (ăn) + 饭 **PHẠN** (cơm). Đã có tân ngữ 饭 bên trong → chỉ nói 吃饭, không thêm bữa ăn đằng sau.' },
        { w: '{早饭|zǎofàn}', pos: 'danh từ', ipa: 'zǎofàn', vi: 'bữa sáng, cơm sáng', ex: '{我|wǒ}{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', exRo: 'Wǒ qī diǎn chī zǎofàn.', exVi: 'Tôi ăn sáng lúc bảy giờ.', more: 'Hán Việt: **TẢO PHẠN**. Là **danh từ**, muốn nói "ăn sáng" phải thêm 吃: **吃早饭**.' },
        { w: '{午饭|wǔfàn}', pos: 'danh từ', ipa: 'wǔfàn', vi: 'bữa trưa, cơm trưa', ex: '{安娜|Ānnà}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', exRo: "Ānnà shí'èr diǎn chī wǔfàn.", exVi: 'Anna ăn trưa lúc mười hai giờ.', more: 'Hán Việt: **NGỌ PHẠN**. 吃午饭 = ăn trưa. Không nói ~~吃饭午饭~~.' },
        { w: '{晚饭|wǎnfàn}', pos: 'danh từ', ipa: 'wǎnfàn', vi: 'bữa tối, cơm tối', ex: '{我们|wǒmen}{晚上|wǎnshang}{六|liù}{点|diǎn}{半|bàn}{吃|chī}{晚饭|wǎnfàn}。', exRo: 'Wǒmen wǎnshang liù diǎn bàn chī wǎnfàn.', exVi: 'Chúng tôi ăn tối lúc sáu giờ rưỡi tối.', more: 'Hán Việt: **VÃN PHẠN**. Bộ ba bữa ăn: **吃早饭 · 吃午饭 · 吃晚饭**.' },
        { w: '{学习|xuéxí}', pos: 'động từ', ipa: 'xuéxí', vi: 'học, học tập', ex: '{我|wǒ}{晚上|wǎnshang}{七|qī}{点|diǎn}{半|bàn}{学习|xuéxí}。', exRo: 'Wǒ wǎnshang qī diǎn bàn xuéxí.', exVi: 'Buổi tối tôi học bài lúc bảy giờ rưỡi.', more: 'Hán Việt: **HỌC TẬP** — y hệt tiếng Việt! Hai thanh 2 đi lên. Phủ định: 不学习 bù xuéxí.' },
        { w: '{工作|gōngzuò}', pos: 'động từ / danh từ', ipa: 'gōngzuò', vi: 'làm việc; công việc', ex: '{我|wǒ}{爸爸|bàba}{工作|gōngzuò}{很|hěn}{忙|máng}。', exRo: 'Wǒ bàba gōngzuò hěn máng.', exVi: 'Bố tôi làm việc rất bận.', more: 'Hán Việt: **CÔNG TÁC**. Vừa là động từ (我工作 = tôi làm việc) vừa là danh từ (我的工作 = công việc của tôi).' },
        { w: '{上班|shàngbān}', pos: 'động từ', ipa: 'shàngbān', vi: 'đi làm, vào ca làm', ex: '{我|wǒ}{妈妈|māma}{上午|shàngwǔ}{八|bā}{点|diǎn}{上班|shàngbān}。', exRo: 'Wǒ māma shàngwǔ bā diǎn shàngbān.', exVi: 'Mẹ tôi đi làm lúc tám giờ sáng.', more: 'Hán Việt: **THƯỢNG BAN** (vào ca). Phủ định: **不上班 bú shàngbān** (不 lên thanh 2). Khác 工作: 上班 nhấn việc đi làm theo giờ.' },
        { w: '{下班|xiàbān}', pos: 'động từ', ipa: 'xiàbān', vi: 'tan làm, hết giờ làm', ex: '{她|tā}{下午|xiàwǔ}{五|wǔ}{点|diǎn}{下班|xiàbān}。', exRo: 'Tā xiàwǔ wǔ diǎn xiàbān.', exVi: 'Cô ấy tan làm lúc năm giờ chiều.', more: 'Hán Việt: **HẠ BAN**. Cặp với 上班: 上班 (đi làm) ↔ 下班 (tan làm).' },
        { w: '{睡觉|shuìjiào}', pos: 'động từ', ipa: 'shuìjiào', vi: 'ngủ, đi ngủ', ex: '{我|wǒ}{晚上|wǎnshang}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。', exRo: 'Wǒ wǎnshang shí diǎn bàn shuìjiào.', exVi: 'Buổi tối tôi đi ngủ lúc mười giờ rưỡi.', more: 'Hán Việt: **THUỴ GIÁC**. **Cẩn thận cách đọc**: 觉 ở đây đọc **jiào** (thanh 4), KHÔNG đọc jué! Phủ định: **不睡觉 bú shuìjiào**.' },
      ],
    },

    { t: 'h', text: 'Nhóm 4 — Từ cũ dùng nhiều trong bài (10 từ ôn)' },
    {
      t: 'p',
      text: 'Mười từ sau đã học ở Bài 1, Bài 4, Bài 5 và Bài 6; bài này dùng chúng liên tục để hỏi giờ và nói lịch hằng ngày. Đọc lại câu ví dụ mới cho quen phản xạ.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{早上|zǎoshang}', pos: 'danh từ (thời gian)', ipa: 'zǎoshang', vi: 'buổi sáng sớm (~5h–8h)', ex: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', exRo: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', exVi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.', more: 'Ôn Bài 1. Hán Việt: **TẢO THƯỢNG**. Phân biệt với 上午 (8h–11h30): thức dậy, ăn sáng dùng 早上.' },
        { w: '{明天|míngtiān}', pos: 'danh từ (thời gian)', ipa: 'míngtiān', vi: 'ngày mai', ex: '{明天|míngtiān}{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', exRo: 'Míngtiān shàngwǔ bā diǎn shàngkè.', exVi: 'Sáng mai tám giờ vào lớp.', more: 'Ôn Bài 1. Hán Việt: **MINH THIÊN**. Đứng trước buổi và giờ: 明天 + 上午 + 八点.' },
        { w: '{两|liǎng}', pos: 'số từ', ipa: 'liǎng', vi: 'hai (trước lượng từ, trước 点)', ex: '{现在|xiànzài}{下午|xiàwǔ}{两|liǎng}{点|diǎn}。', exRo: 'Xiànzài xiàwǔ liǎng diǎn.', exVi: 'Bây giờ là hai giờ chiều.', more: 'Ôn Bài 4–5. Hán Việt: **LƯỠNG**. "Hai giờ" bắt buộc dùng **两点**; "hai tiếng" dùng **两个小时**.' },
        { w: '{几|jǐ}', pos: 'đại từ nghi vấn', ipa: 'jǐ', vi: 'mấy', ex: '{你|nǐ}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', exRo: 'Nǐ jǐ diǎn shuìjiào?', exVi: 'Bạn đi ngủ lúc mấy giờ?', more: 'Ôn Bài 4–5. Hán Việt: **KỶ**. 几点 = mấy giờ (hai thanh 3, đọc thực tế jí diǎn). Câu có 几 không thêm 吗.' },
        { w: '{时间|shíjiān}', pos: 'danh từ', ipa: 'shíjiān', vi: 'thời gian', ex: '{你|nǐ}{中午|zhōngwǔ}{有|yǒu}{时间|shíjiān}{吗|ma}？', exRo: 'Nǐ zhōngwǔ yǒu shíjiān ma?', exVi: 'Buổi trưa bạn có thời gian không?', more: 'Ôn Bài 6. Hán Việt: **THỜI GIAN** — y hệt tiếng Việt! Hay đi với 有 / 没有: 有时间 (rảnh), 没有时间 (không có thời gian).' },
        { w: '{时候|shíhou}', pos: 'danh từ', ipa: 'shíhou', vi: 'lúc, khi', ex: '{你|nǐ}{什么|shénme}{时候|shíhou}{回家|huíjiā}？', exRo: 'Nǐ shénme shíhou huíjiā?', exVi: 'Khi nào bạn về nhà?', more: 'Ôn Bài 6. Hán Việt: **THỜI HẬU**. 候 đọc **thanh nhẹ** (shíhou). Không đứng một mình — hay gặp nhất trong **什么时候** (khi nào).' },
        { w: '{上课|shàngkè}', pos: 'động từ', ipa: 'shàngkè', vi: 'vào lớp, lên lớp, học tiết', ex: '{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', exRo: 'Shàngwǔ bā diǎn shàngkè.', exVi: 'Tám giờ sáng vào lớp.', more: 'Ôn Bài 6. Hán Việt: **THƯỢNG KHOÁ** (课 = tiết học). Phủ định: **不上课 bú shàngkè** (不 lên thanh 2). Dùng cho cả thầy (dạy) và trò (học).' },
        { w: '{下课|xiàkè}', pos: 'động từ', ipa: 'xiàkè', vi: 'tan học, hết tiết', ex: '{我们|wǒmen}{上午|shàngwǔ}{十一|shíyī}{点|diǎn}{半|bàn}{下课|xiàkè}。', exRo: 'Wǒmen shàngwǔ shíyī diǎn bàn xiàkè.', exVi: 'Chúng tôi tan học lúc mười một giờ rưỡi sáng.', more: 'Ôn Bài 6. Hán Việt: **HẠ KHOÁ**. Trái nghĩa với 上课. Cô giáo hết giờ thường nói: 下课！(Nghỉ thôi!)' },
        { w: '{休息|xiūxi}', pos: 'động từ', ipa: 'xiūxi', vi: 'nghỉ ngơi', ex: '{中午|zhōngwǔ}{我|wǒ}{休息|xiūxi}{半|bàn}{个|ge}{小时|xiǎoshí}。', exRo: 'Zhōngwǔ wǒ xiūxi bàn ge xiǎoshí.', exVi: 'Buổi trưa tôi nghỉ nửa tiếng.', more: 'Ôn Bài 6. Hán Việt: **HƯU TỨC** (nghỉ hưu!). 息 đọc **thanh nhẹ** (xiūxi). Phủ định: 不休息 bù xiūxi.' },
        { w: '{回家|huíjiā}', pos: 'động từ', ipa: 'huíjiā', vi: 'về nhà', ex: '{王明|Wáng Míng}{下午|xiàwǔ}{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', exRo: 'Wáng Míng xiàwǔ wǔ diǎn bàn huíjiā.', exVi: 'Vương Minh về nhà lúc năm giờ rưỡi chiều.', more: 'Ôn Bài 6. Hán Việt: **HỒI GIA** (回 = trở về + 家 = nhà). Trật tự giống tiếng Việt: về + nhà. Phủ định: 不回家 bù huíjiā.' },
      ],
    },

    {
      t: 'note',
      title: 'Từ vựng Bài 7 người Việt hay nhầm',
      items: [
        '**点 (giờ đồng hồ) ≠ 小时 (tiếng đồng hồ)**: "Bây giờ là **2 giờ**" = 现在**两点**; "Tôi học **2 tiếng**" = 我学习**两个小时**. Không nói ~~两个点~~; khẩu ngữ và HSK 1 dùng **个小时** (两个小时), còn 两小时 cũng gặp ở văn viết.',
        '**早上 ≠ 上午**: tiếng Việt đều dịch là "buổi sáng", nhưng 6–7 giờ dậy, ăn sáng dùng **早上**; 8–11 giờ đi học, đi làm dùng **上午**.',
        '**两点 ≠ 二点**: 2 giờ là **两点** liǎng diǎn (không nói ~~二点~~), nhưng 12 giờ vẫn là **十二点** shí\'èr diǎn (vì số nhiều chữ dùng 二 — quy tắc Bài 5!).',
        '**睡觉 đọc shuìjiào**, KHÔNG đọc ~~shuìjué~~: chữ 觉 là chữ đa âm, trong "ngủ" luôn đọc jiào.',
        '**吃饭 vs 吃早饭/午饭/晚饭**: 吃饭 đã là động từ + tân ngữ ("ăn cơm"), còn 早饭/午饭/晚饭 là danh từ nên phải có 吃 phía trước (**吃早饭**), tuyệt đối không nói ~~吃饭早饭~~.',
        '**上班/上课 có thanh 4 ở 上**, nên khi phủ định **不** biến thành thanh 2: **不上班 bú shàngbān**, **不上课 bú shàngkè**, **不睡觉 bú shuìjiào**.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về giờ giấc và lịch sinh hoạt',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['现在几点？', '现在八点半。', 'Bây giờ mấy giờ? — Tám giờ rưỡi.'],
        ['你几点起床？', '我早上六点半起床。', 'Bạn mấy giờ dậy? — Sáu giờ rưỡi sáng.'],
        ['你什么时候吃午饭？', '我中午十二点吃午饭。', 'Khi nào bạn ăn trưa? — Mười hai giờ trưa.'],
        ['你们从几点到几点上课？', '从上午八点到十一点半。', 'Các bạn học từ mấy giờ đến mấy giờ? — 8:00 đến 11:30 sáng.'],
        ['你下午工作几个小时？', '我工作两个小时。', 'Buổi chiều bạn làm mấy tiếng? — Hai tiếng.'],
        ['你晚上几点睡觉？', '我十点半睡觉。', 'Buổi tối bạn mấy giờ ngủ? — Mười giờ rưỡi.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b7-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 7',
      items: [
        m('{现在|xiànzài} nghĩa là:', ['ngày mai', 'bây giờ', 'buổi sáng', 'thời gian'], 1, '现在 = bây giờ, hiện tại (HIỆN TẠI).'),
        m('{半|bàn} trong 七点半 nghĩa là:', ['kém', 'phút', 'rưỡi (30 phút)', 'giờ đúng'], 2, '半 = rưỡi, một nửa (BÁN). 七点半 = 7:30.'),
        m('{差|chà} trong 差五分八点 nghĩa là:', ['hơn', 'kém (thiếu)', 'đúng', 'nửa'], 1, '差 = kém, thiếu. 差五分八点 = 8 giờ kém 5 (7:55).'),
        m('{小时|xiǎoshí} nghĩa là:', ['phút', 'giờ trên đồng hồ', 'tiếng đồng hồ (khoảng thời gian)', 'buổi sáng'], 2, '小时 = tiếng đồng hồ (TIỂU THỜI): 一个小时 = 1 tiếng.'),
        m('{中午|zhōngwǔ} là buổi nào?', ['sáng sớm', 'buổi sáng trước trưa', 'buổi trưa', 'buổi chiều'], 2, '中午 = buổi trưa (TRUNG NGỌ).'),
        m('Trái nghĩa với {上课|shàngkè} là:', ['上班', '下课', '下班', '起床'], 1, '上课 (vào lớp) ↔ 下课 (tan học).'),
        m('Trái nghĩa với {上班|shàngbān} là:', ['下班', '下课', '休息', '回家'], 0, '上班 (đi làm) ↔ 下班 (tan làm).'),
        m('{起床|qǐchuáng} nghĩa là:', ['đi ngủ', 'nghỉ ngơi', 'thức dậy', 'về nhà'], 2, '起床 = thức dậy (KHỞI SÀNG — rời khỏi giường).'),
        m('{睡觉|shuìjiào} đọc pinyin là:', ['shuìjué', 'shuìjiào', 'shuǐjiào', 'suìjiào'], 1, '睡觉 đọc shuìjiào (thanh 4 + thanh 4), không đọc jué.'),
        m('{常常|chángcháng} nghĩa là:', ['rất sớm', 'rất muộn', 'thường xuyên', 'ngay bây giờ'], 2, '常常 = thường, thường xuyên (THƯỜNG THƯỜNG).'),
        m('{时候|shíhou} trong 什么时候 nghĩa là:', ['khi nào, lúc nào', 'mấy giờ', 'bao nhiêu tiếng', 'thời gian dài'], 0, '什么时候 = khi nào, lúc nào.'),
        m('Cách nói "ăn bữa tối" đúng là:', ['吃饭晚饭', '晚饭吃', '吃晚饭', '晚吃饭'], 2, '晚饭 là danh từ ("bữa tối"), ghép với 吃 thành 吃晚饭.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b7-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 7 — 现在几点, giờ kém 差, buổi trong ngày, trật tự thời gian + V, 从…到… và 小时',
  goal: 'Hỏi và nói mọi khung giờ (chẵn, lẻ phút, rưỡi, kém), sắp xếp đúng trật tự thời gian từ lớn đến nhỏ, đặt thời gian TRƯỚC động từ, nói khung giờ 从…到… và phân biệt 点 với 小时.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① Hỏi & nói giờ**: **现在几点？** → **现在 + số + 点 (+ số + 分 / 半)。** Khẳng định không cần 是; phủ định dùng **不是**; 2 giờ = **两点**.',
        '**② Giờ kém**: **差 + số + 分 + giờ + 点** (差五分八点 = 7:55) — **ngược** trật tự tiếng Việt.',
        '**③ Buổi trong ngày (lớn → nhỏ)**: Ngày + **早上 / 上午 / 中午 / 下午 / 晚上** + giờ + phút.',
        '**④ Trật tự câu có thời gian**: **S + Thời gian + V** hoặc **Thời gian + S + V** — thời gian luôn đứng **TRƯỚC động từ**, không dùng 在 trước giờ.',
        '**⑤ Khung giờ & thời lượng**: **从 A 到 B + V** (từ … đến …) · **点** (mốc giờ) ≠ **个 + 小时** (khoảng tiếng đồng hồ).',
      ],
    },

    /* ── ① ── */
    { t: 'h', text: '① Hỏi và nói giờ: 现在几点？ · 点 / 分 / 半' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '现在 + 几 + 点？ → 现在 + số + 点 (+ số + 分 / 半)。',
          vi: 'Hỏi và nói giờ — câu vị ngữ danh từ, khẳng định KHÔNG cần 是',
          examples: [
            { en: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Xiànzài jǐ diǎn?', vi: 'Bây giờ mấy giờ?' },
            { en: '{现在|xiànzài}{八|bā}{点|diǎn}。', ro: 'Xiànzài bā diǎn.', vi: 'Bây giờ là tám giờ.' },
            { en: '{现在|xiànzài}{两|liǎng}{点|diǎn}{半|bàn}。', ro: 'Xiànzài liǎng diǎn bàn.', vi: 'Bây giờ là hai giờ rưỡi. (2 giờ dùng 两点)' },
            { en: '{现在|xiànzài}{七|qī}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}。', ro: 'Xiànzài qī diǎn líng wǔ fēn.', vi: 'Bây giờ là bảy giờ năm phút. (phút 1–9 thêm 零)' },
            { en: '{现在|xiànzài}{十|shí}{点|diǎn}{二十五|èrshíwǔ}{分|fēn}。', ro: 'Xiànzài shí diǎn èrshíwǔ fēn.', vi: 'Bây giờ là mười giờ hai mươi lăm phút.' },
            { en: '{现在|xiànzài}{一|yì}{点|diǎn}{四十|sìshí}{分|fēn}。', ro: 'Xiànzài yì diǎn sìshí fēn.', vi: 'Bây giờ là một giờ bốn mươi phút. (一点 đọc yì diǎn)' },
          ],
        },
        {
          formula: '现在 + 不是 + giờ，是 + giờ。',
          vi: 'Phủ định câu nói giờ — BẮT BUỘC phải có 不是',
          examples: [
            { en: '{现在|xiànzài}{不|bú}{是|shì}{八|bā}{点|diǎn}，{是|shì}{七|qī}{点|diǎn}{半|bàn}。', ro: 'Xiànzài bú shì bā diǎn, shì qī diǎn bàn.', vi: 'Bây giờ không phải tám giờ, là bảy giờ rưỡi.' },
            { en: '{现在|xiànzài}{不|bú}{是|shì}{十二|shí\'èr}{点|diǎn}，{是|shì}{十一|shíyī}{点|diǎn}{五十|wǔshí}{分|fēn}。', ro: "Xiànzài bú shì shí'èr diǎn, shì shíyī diǎn wǔshí fēn.", vi: 'Bây giờ không phải mười hai giờ, là mười một giờ năm mươi.' },
            { en: '{现在|xiànzài}{不|bú}{是|shì}{两|liǎng}{点|diǎn}。', ro: 'Xiànzài bú shì liǎng diǎn.', vi: 'Bây giờ không phải hai giờ.' },
            { en: '{现在|xiànzài}{是|shì}{九|jiǔ}{点|diǎn}{吗|ma}？— {不|bú}{是|shì}，{九|jiǔ}{点|diǎn}{零|líng}{八|bā}{分|fēn}。', ro: 'Xiànzài shì jiǔ diǎn ma? — Bú shì, jiǔ diǎn líng bā fēn.', vi: 'Bây giờ là chín giờ à? — Không phải, chín giờ tám phút.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Giống cách nói tuổi ở Bài 5 và ngày tháng ở Bài 6, câu nói giờ là **câu vị ngữ danh từ**: ở dạng khẳng định **không cần 是** (现在八点), nói thêm 是 cũng không sai khi nhấn mạnh, nhưng khi **phủ định bắt buộc dùng 不是** (现在**不是**八点 — tuyệt đối không nói ~~现在不八点~~). Bốn chi tiết đọc giờ cần thuộc ngay: (1) **2 giờ là 两点** liǎng diǎn, còn **12 giờ là 十二点** shí\'èr diǎn; (2) phút từ **01 đến 09** đọc thêm **零** (八点**零**五分 = 8:05); (3) phút từ **10 trở lên** trong khẩu ngữ có thể bỏ 分 (七点四十 = 7:40); (4) **30 phút** nói gọn là **半** (六点半 = 6:30). Trong khẩu ngữ miền Bắc còn nghe **一刻** yí kè = 15 phút (từ mở rộng HSK 2: 八点一刻 = 8:15), nhưng dùng 八点十五分 luôn rõ ràng và chuẩn HSK 1.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['现在几点？Xiànzài jǐ diǎn?', '现在八点半。Xiànzài bā diǎn bàn.', '现在不是八点，是七点五十分。Xiànzài bú shì bā diǎn, shì qī diǎn wǔshí fēn.'],
        ['现在是九点吗？Xiànzài shì jiǔ diǎn ma?', '是，现在九点。Shì, xiànzài jiǔ diǎn.', '不是，现在九点零五分。Bú shì, xiànzài jiǔ diǎn líng wǔ fēn.'],
        ['现在两点了吗？Xiànzài liǎng diǎn le ma?', '对，现在两点了。Duì, xiànzài liǎng diǎn le.', '不是，现在一点四十五分。Bú shì, xiànzài yì diǎn sìshíwǔ fēn.'],
        ["现在十二点半吗？Xiànzài shí'èr diǎn bàn ma?", "是，十二点半。Shì, shí'èr diǎn bàn.", "不是，现在十二点二十分。Bú shì, xiànzài shí'èr diǎn èrshí fēn."],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — đọc mọi kiểu giờ trên đồng hồ',
      head: ['Đồng hồ', 'Kiểu giờ', 'Tiếng Trung', 'Pinyin'],
      rows: [
        ['1:00', 'giờ chẵn (1 giờ)', '一点', 'yì diǎn'],
        ['2:00', 'giờ chẵn (2 giờ)', '两点', 'liǎng diǎn'],
        ['11:00', 'giờ chẵn (11 giờ)', '十一点', 'shíyī diǎn'],
        ['12:00', 'giờ chẵn (12 giờ)', '十二点', "shí'èr diǎn"],
        ['7:05', 'phút 01–09 (có 零)', '七点零五分', 'qī diǎn líng wǔ fēn'],
        ['8:30', 'giờ rưỡi (半)', '八点半 / 八点三十分', 'bā diǎn bàn / bā diǎn sānshí fēn'],
        ['9:20', 'phút ≥ 10', '九点二十分 / 九点二十', 'jiǔ diǎn èrshí fēn / jiǔ diǎn èrshí'],
        ['10:45', 'phút 45', '十点四十五分', 'shí diǎn sìshíwǔ fēn'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Nói "2 giờ" là ~~二点~~ → phải nói **两点** liǎng diǎn! Nhưng 12 giờ vẫn là **十二点** (không nói ~~十两点~~).',
        'Phút từ 01 đến 09: **八点零五分** bā diǎn líng wǔ fēn là cách nói chuẩn khuyên dùng (rõ ràng, tránh nghe nhầm thành 8:50); trong khẩu ngữ vẫn nghe 八点五分 — không sai, nhưng học và thi HSK nên thêm **零**.',
        'Đặt 半 trước 点 theo phản xạ "nửa giờ": ~~七半点~~ → **七点半** qī diǎn bàn.',
        'Phủ định bỏ 是: ~~现在不八点。~~ → **现在不是八点。**',
        'Thêm 吗 vào câu có 几点: ~~现在几点吗？~~ → **现在几点？**',
      ],
    },
    { t: 'rule', formula: '现在几点？ → 现在 + số + 点 (+ 零 + số / số + 分 / 半) · Phủ định: 不是', vi: '2 giờ là 两点, phút 01–09 thêm 零, rưỡi là 半 sau 点; khẳng định bỏ 是, phủ định bắt buộc 不是.' },

    /* ── ② ── */
    { t: 'h', text: '② Nói giờ kém: 差 + số + 分 + giờ + 点' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '差 + số + 分 + giờ + 点',
          vi: '"[giờ] giờ kém [phút]" — tiếng Trung đặt KÉM + PHÚT lên trước, GIỜ ra sau',
          examples: [
            { en: '{现在|xiànzài}{差|chà}{五|wǔ}{分|fēn}{八|bā}{点|diǎn}。', ro: 'Xiànzài chà wǔ fēn bā diǎn.', vi: 'Bây giờ là tám giờ kém năm (7:55).' },
            { en: '{现在|xiànzài}{差|chà}{十|shí}{分|fēn}{十二|shí\'èr}{点|diǎn}。', ro: "Xiànzài chà shí fēn shí'èr diǎn.", vi: 'Bây giờ là mười hai giờ kém mười (11:50).' },
            { en: '{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}，{我|wǒ}{吃|chī}{早饭|zǎofàn}。', ro: 'Chà shí fēn bā diǎn, wǒ chī zǎofàn.', vi: 'Tám giờ kém mười, tôi ăn sáng.' },
            { en: '{差|chà}{五|wǔ}{分|fēn}{两|liǎng}{点|diǎn}，{我们|wǒmen}{学习|xuéxí}。', ro: 'Chà wǔ fēn liǎng diǎn, wǒmen xuéxí.', vi: 'Hai giờ kém năm, chúng tôi học bài.' },
            { en: '{现在|xiànzài}{不|bú}{是|shì}{差|chà}{五|wǔ}{分|fēn}{九|jiǔ}{点|diǎn}，{是|shì}{九|jiǔ}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}。', ro: 'Xiànzài bú shì chà wǔ fēn jiǔ diǎn, shì jiǔ diǎn líng wǔ fēn.', vi: 'Bây giờ không phải chín giờ kém năm, là chín giờ năm phút.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Khi phút đã qua **45–55** (gần sang giờ mới), người Trung Quốc rất hay dùng **差** chà ("thiếu, kém"). Hãy tư duy theo đúng nghĩa đen của tiếng Trung: **差十分八点** = "thiếu 10 phút nữa (là đến) 8 giờ". Tiếng Việt nói **giờ trước, kém sau** ("tám giờ kém mười"), còn tiếng Trung nói **kém + phút trước, giờ sau** (**差十分 + 八点**). Nếu bạn quên cấu trúc 差, hoàn toàn có thể nói thẳng **七点五十分** (7:50) — đúng 100%, nhưng bạn **cần nghe hiểu** cách nói 差 vì đề nghe HSK rất hay bẫy chỗ này! (Đôi khi nghe người nói đặt giờ trước rồi mới nói kém: 八点差十分 — cũng gặp trong khẩu ngữ, nhưng dạng chuẩn HSK là **差十分八点**.)',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp với giờ kém 差 (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['现在八点了吗？Xiànzài bā diǎn le ma?', '对，八点了。Duì, bā diǎn le.', '不是，现在差五分八点。Bú shì, xiànzài chà wǔ fēn bā diǎn.'],
        ['现在是差十分十二点吗？Xiànzài shì chà shí fēn shí\'èr diǎn ma?', '是，十一点五十分。Shì, shíyī diǎn wǔshí fēn.', '不是，现在十二点十分。Bú shì, xiànzài shí\'èr diǎn shí fēn.'],
        ['现在两点了吗？Xiànzài liǎng diǎn le ma?', '对，两点了。Duì, liǎng diǎn le.', '不是，差十分两点。Bú shì, chà shí fēn liǎng diǎn.'],
        ['现在差五分六点吗？Xiànzài chà wǔ fēn liù diǎn ma?', '对，五点五十五分。Duì, wǔ diǎn wǔshíwǔ fēn.', '不是，现在五点半。Bú shì, xiànzài wǔ diǎn bàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — hai cách nói cùng một mốc giờ',
      head: ['Đồng hồ', 'Cách thuận (giờ + phút)', 'Cách kém (差 + phút + giờ)', 'Nghĩa'],
      rows: [
        ['7:55', '七点五十五分', '差五分八点', 'tám giờ kém năm'],
        ['7:50', '七点五十分', '差十分八点', 'tám giờ kém mười'],
        ['11:50', '十一点五十分', '差十分十二点', 'mười hai giờ kém mười'],
        ['1:55', '一点五十五分', '差五分两点', 'hai giờ kém năm'],
        ['8:45', '八点四十五分', '差十五分九点 (mở rộng: 差一刻九点)', 'chín giờ kém mười lăm'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay nhầm',
      items: [
        'Dịch xuôi theo tiếng Việt rồi quên chữ 分: ~~八点差五~~ → chuẩn HSK là **差五分八点** chà wǔ fēn bā diǎn.',
        'Nhầm giờ khi nghe 差: nghe **差十分八点** tưởng là **8:10**! Nhớ: có **差** là **chưa đến** 8 giờ → mới là **7:50**.',
        'Đọc nhầm thanh của **差**: trong giờ kém đọc **chà** (thanh 4, hạ mạnh), không đọc chā hay chǎ.',
        'Dùng 二 trước 点 trong giờ kém: ~~差五分二点~~ → **差五分两点** (1:55).',
      ],
    },
    { t: 'rule', formula: '差 + số + 分 + giờ + 点 = "[giờ] giờ kém [phút]"', vi: 'Đặt 差 + phút TRƯỚC giờ; nghe có 差 phải lùi lại 1 tiếng (差十分八点 = 7:50).' },

    /* ── ③ ── */
    { t: 'h', text: '③ Buổi trong ngày và thứ tự thời gian: LỚN → NHỎ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '(Ngày) + buổi trong ngày + giờ + (phút / 半)',
          vi: 'Đơn vị lớn đứng trước, đơn vị nhỏ đứng sau — NGƯỢC với tiếng Việt',
          examples: [
            { en: '{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}', ro: 'zǎoshang liù diǎn bàn', vi: 'sáu giờ rưỡi sáng (sáng sớm)' },
            { en: '{今天|jīntiān}{上午|shàngwǔ}{八|bā}{点|diǎn}', ro: 'jīntiān shàngwǔ bā diǎn', vi: 'tám giờ sáng hôm nay' },
            { en: '{明天|míngtiān}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}', ro: "míngtiān zhōngwǔ shí'èr diǎn", vi: 'mười hai giờ trưa ngày mai' },
            { en: '{下午|xiàwǔ}{三|sān}{点|diǎn}{二十|èrshí}{分|fēn}', ro: 'xiàwǔ sān diǎn èrshí fēn', vi: 'ba giờ hai mươi phút chiều' },
            { en: '{今天|jīntiān}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{半|bàn}', ro: 'jīntiān wǎnshang jiǔ diǎn bàn', vi: 'chín giờ rưỡi tối hôm nay' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là nguyên tắc xuyên suốt toàn bộ tiếng Trung: **thời gian luôn xếp từ đơn vị LỚN đến NHỎ**. Tiếng Việt nói "8 giờ sáng ngày mai" (giờ → buổi → ngày — nhỏ đến lớn); tiếng Trung lộn ngược hoàn toàn thành **明天上午八点** (ngày → buổi → giờ — lớn đến nhỏ). Ngoài ra, tiếng Việt dùng chung một từ "sáng", nhưng tiếng Trung phân rõ **早上** (~5:00–8:00: ngủ dậy, ăn sáng) và **上午** (~8:00–11:30: vào lớp, đi làm). Khi muốn phủ định một mốc thời gian, cũng dùng **不是**: **不是上午八点，是下午两点。** (Bú shì shàngwǔ bā diǎn, shì xiàwǔ liǎng diǎn.)',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp về buổi và giờ (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天上午八点上课吗？Jīntiān shàngwǔ bā diǎn shàngkè ma?', '是，上午八点上课。Shì, shàngwǔ bā diǎn shàngkè.', '不是，上午九点上课。Bú shì, shàngwǔ jiǔ diǎn shàngkè.'],
        ['你下午两点学习吗？Nǐ xiàwǔ liǎng diǎn xuéxí ma?', '对，我下午两点学习。Duì, wǒ xiàwǔ liǎng diǎn xuéxí.', '不，我下午两点休息，不学习。Bù, wǒ xiàwǔ liǎng diǎn xiūxi, bù xuéxí.'],
        ['明天晚上七点吃饭吗？Míngtiān wǎnshang qī diǎn chīfàn ma?', '好，明天晚上七点吃饭。Hǎo, míngtiān wǎnshang qī diǎn chīfàn.', '不，明天晚上七点我上课。Bù, míngtiān wǎnshang qī diǎn wǒ shàngkè.'],
        ['现在是中午十二点吗？Xiànzài shì zhōngwǔ shí\'èr diǎn ma?', '是，中午十二点。Shì, zhōngwǔ shí\'èr diǎn.', '不是，现在是上午十一点半。Bú shì, xiànzài shì shàngwǔ shíyī diǎn bàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — ghép Ngày + Buổi + Giờ (lớn → nhỏ)',
      head: ['Ngày', 'Buổi', 'Giờ', 'Cụm hoàn chỉnh', 'Tiếng Việt'],
      rows: [
        ['今天', '早上', '六点半', '今天早上六点半', '6 giờ rưỡi sáng hôm nay'],
        ['明天', '上午', '八点', '明天上午八点', '8 giờ sáng ngày mai'],
        ['今天', '中午', '十二点', '今天中午十二点', '12 giờ trưa hôm nay'],
        ['明天', '下午', '两点半', '明天下午两点半', '2 giờ rưỡi chiều ngày mai'],
        ['今天', '晚上', '十点半', '今天晚上十点半', '10 giờ rưỡi tối hôm nay'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Xếp ngược theo tiếng Việt (nhỏ → lớn): ~~八点上午明天~~ → **明天上午八点**.',
        'Đặt giờ trước buổi ("tám giờ tối"): ~~八点晚上~~ → **晚上八点** wǎnshang bā diǎn.',
        'Dùng 下午 cho 7–8 giờ tối: ~~下午八点~~ → sau 18:00 luôn dùng **晚上**: **晚上八点**.',
        'Đọc nhầm thanh của 上 trong 早上 / 晚上: ở đây 上 đọc **thanh nhẹ** (zǎoshang, wǎnshang), còn trong 上午 (shàngwǔ) giữ thanh 4!',
      ],
    },
    { t: 'rule', formula: 'Ngày + 早上 / 上午 / 中午 / 下午 / 晚上 + giờ + phút', vi: 'Luôn xếp từ đơn vị LỚN đến NHỎ (ngược tiếng Việt); sau 18:00 dùng 晚上.' },

    /* ── ④ ── */
    { t: 'h', text: '④ Vị trí trạng ngữ thời gian: TRƯỚC động từ — và hỏi 什么时候 / 几点' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + Thời gian + V (+ O)',
          vi: 'Vị trí chuẩn nhất: ngay sau chủ ngữ, TRƯỚC động từ',
          examples: [
            { en: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', vi: 'Tôi thức dậy lúc sáu giờ rưỡi sáng.' },
            { en: '{兰兰|Lánlan}{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Lánlan qī diǎn chī zǎofàn.', vi: 'Lan ăn sáng lúc bảy giờ.' },
            { en: '{我们|wǒmen}{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', ro: 'Wǒmen shàngwǔ bā diǎn shàngkè.', vi: 'Chúng tôi vào lớp lúc tám giờ sáng.' },
            { en: '{王明|Wáng Míng}{下午|xiàwǔ}{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Wáng Míng xiàwǔ wǔ diǎn bàn huíjiā.', vi: 'Vương Minh về nhà lúc năm giờ rưỡi chiều.' },
            { en: '{大伟|Dàwěi}{晚上|wǎnshang}{十|shí}{点|diǎn}{不|bú}{睡觉|shuìjiào}。', ro: 'Dàwěi wǎnshang shí diǎn bú shuìjiào.', vi: 'Mười giờ tối Đại Vĩ không đi ngủ.' },
          ],
        },
        {
          formula: 'Thời gian + S + V (+ O)',
          vi: 'Đưa thời gian lên đầu câu để nhấn mạnh mốc thời gian',
          examples: [
            { en: '{明天|míngtiān}{上午|shàngwǔ}{我|wǒ}{不|bú}{上课|shàngkè}。', ro: 'Míngtiān shàngwǔ wǒ bú shàngkè.', vi: 'Sáng mai tôi không lên lớp.' },
            { en: '{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{我们|wǒmen}{吃|chī}{午饭|wǔfàn}。', ro: "Zhōngwǔ shí'èr diǎn wǒmen chī wǔfàn.", vi: 'Mười hai giờ trưa chúng tôi ăn trưa.' },
            { en: '{晚上|wǎnshang}{七|qī}{点|diǎn}{半|bàn}{兰兰|Lánlan}{学习|xuéxí}。', ro: 'Wǎnshang qī diǎn bàn Lánlan xuéxí.', vi: 'Bảy giờ rưỡi tối Lan học bài.' },
            { en: '{下午|xiàwǔ}{五|wǔ}{点|diǎn}{我|wǒ}{妈妈|māma}{下班|xiàbān}。', ro: 'Xiàwǔ wǔ diǎn wǒ māma xiàbān.', vi: 'Năm giờ chiều mẹ tôi tan làm.' },
          ],
        },
        {
          formula: 'S + 几点 / 什么时候 + V？',
          vi: 'Hỏi giờ cụ thể (几点) hoặc thời điểm nói chung (什么时候) — đặt đúng vị trí thời gian',
          examples: [
            { en: '{你|nǐ}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ jǐ diǎn qǐchuáng?', vi: 'Bạn thức dậy lúc mấy giờ?' },
            { en: '{你|nǐ}{什么|shénme}{时候|shíhou}{吃|chī}{晚饭|wǎnfàn}？', ro: 'Nǐ shénme shíhou chī wǎnfàn?', vi: 'Khi nào bạn ăn tối?' },
            { en: '{你|nǐ}{妈妈|māma}{几|jǐ}{点|diǎn}{下班|xiàbān}？', ro: 'Nǐ māma jǐ diǎn xiàbān?', vi: 'Mẹ bạn tan làm lúc mấy giờ?' },
            { en: '{我们|wǒmen}{什么|shénme}{时候|shíhou}{下课|xiàkè}？', ro: 'Wǒmen shénme shíhou xiàkè?', vi: 'Khi nào chúng ta tan học?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là **quy tắc ngữ pháp quan trọng nhất của Bài 7** — và là chỗ người Việt hay sai nhất khi mới học. Trong tiếng Việt, ta quen nói "Tôi ăn trưa **lúc 12 giờ**" (động từ trước, thời gian cuối câu). Tiếng Trung **KHÔNG BAO GIỜ** để mốc thời gian đứng cuối câu sau động từ! Từ chỉ thời điểm chỉ có đúng **hai vị trí**: (1) **ngay sau chủ ngữ, trước động từ** (我十二点吃午饭), hoặc (2) **đầu câu, trước chủ ngữ** (十二点我吃午饭). Ngoài ra, tiếng Việt có chữ "lúc / vào lúc", nhưng tiếng Trung **không cần thêm chữ nào** trước giờ — không nói ~~在八点~~. Khi phủ định bằng **不**, chữ 不 đứng **sau thời gian, ngay trước động từ**: 我下午**不上课**.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp về lịch sinh hoạt (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你上午八点上课吗？Nǐ shàngwǔ bā diǎn shàngkè ma?', '是，我上午八点上课。Shì, wǒ shàngwǔ bā diǎn shàngkè.', '不，我上午八点不上课。Bù, wǒ shàngwǔ bā diǎn bú shàngkè.'],
        ['你早上七点起床吗？Nǐ zǎoshang qī diǎn qǐchuáng ma?', '对，我七点起床。Duì, wǒ qī diǎn qǐchuáng.', '不，我七点不起床，我六点半起床。Bù, wǒ qī diǎn bù qǐchuáng, wǒ liù diǎn bàn qǐchuáng.'],
        ['你中午休息吗？Nǐ zhōngwǔ xiūxi ma?', '我中午一点休息。Wǒ zhōngwǔ yì diǎn xiūxi.', '我中午不休息，我学习。Wǒ zhōngwǔ bù xiūxi, wǒ xuéxí.'],
        ['你晚上十点睡觉吗？Nǐ wǎnshang shí diǎn shuìjiào ma?', '对，我十点睡觉。Duì, wǒ shí diǎn shuìjiào.', '不，我十点不睡觉，我十点半睡觉。Bù, wǒ shí diǎn bú shuìjiào, wǒ shí diǎn bàn shuìjiào.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + Thời gian + (不) + V',
      head: ['Chủ ngữ', 'Thời gian', '不 (nếu phủ định)', 'Động từ', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '早上六点半', '—', '起床', '我早上六点半起床。Wǒ zǎoshang liù diǎn bàn qǐchuáng.'],
        ['安娜', '中午十二点', '—', '吃午饭', "安娜中午十二点吃午饭。Ānnà zhōngwǔ shí'èr diǎn chī wǔfàn."],
        ['我们', '下午', '不', '上课', '我们下午不上课。Wǒmen xiàwǔ bú shàngkè.'],
        ['王明', '下午五点半', '—', '回家', '王明下午五点半回家。Wáng Míng xiàwǔ wǔ diǎn bàn huíjiā.'],
        ['老板', '晚上九点', '—', '下班', '老板晚上九点下班。Lǎobǎn wǎnshang jiǔ diǎn xiàbān.'],
        ['大伟', '晚上十点', '不', '睡觉', '大伟晚上十点不睡觉。Dàwěi wǎnshang shí diǎn bú shuìjiào.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt thời gian ở cuối câu như tiếng Việt: ~~我起床六点半。~~ ~~你睡觉几点？~~ → **我六点半起床。** · **你几点睡觉？**',
        'Thêm 在 ("lúc, ở") trước giờ do dịch từ tiếng Anh "at 8:00" hay tiếng Việt "vào lúc 8 giờ": ~~我在八点上课。~~ → **我八点上课。**',
        'Đặt 不 trước thời gian khi muốn nói "buổi chiều không học": ~~我不下午上课。~~ → **我下午不上课。**',
        'Nhầm **什么时候** với **什么时间**: hỏi "khi nào làm gì" tự nhiên nhất là **你什么时候起床？** (không dùng 什么时间 trong câu bình thường).',
      ],
    },
    { t: 'rule', formula: 'S + Thời gian + (不) + V · Thời gian + S + (不) + V', vi: 'Thời gian luôn đứng TRƯỚC động từ, KHÔNG bao giờ đứng cuối câu và KHÔNG thêm 在 trước giờ.' },

    /* ── ⑤ ── */
    { t: 'h', text: '⑤ Khung giờ 从…到… và phân biệt 点 với 小时' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 从 + mốc 1 + 到 + mốc 2 + V',
          vi: '"Từ … đến … làm gì" — cả cụm 从…到… vẫn đứng TRƯỚC động từ',
          examples: [
            { en: '{我们|wǒmen}{从|cóng}{上午|shàngwǔ}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', ro: 'Wǒmen cóng shàngwǔ bā diǎn dào shíyī diǎn bàn shàngkè.', vi: 'Chúng tôi học từ tám giờ đến mười một giờ rưỡi sáng.' },
            { en: '{兰兰|Lánlan}{从|cóng}{晚上|wǎnshang}{七|qī}{点|diǎn}{半|bàn}{到|dào}{九|jiǔ}{点|diǎn}{半|bàn}{学习|xuéxí}。', ro: 'Lánlan cóng wǎnshang qī diǎn bàn dào jiǔ diǎn bàn xuéxí.', vi: 'Lan học bài từ bảy giờ rưỡi đến chín giờ rưỡi tối.' },
            { en: '{老板|lǎobǎn}{从|cóng}{早上|zǎoshang}{七|qī}{点|diǎn}{到|dào}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{上班|shàngbān}。', ro: 'Lǎobǎn cóng zǎoshang qī diǎn dào wǎnshang jiǔ diǎn shàngbān.', vi: 'Bà chủ làm việc từ bảy giờ sáng đến chín giờ tối.' },
            { en: '{我|wǒ}{从|cóng}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{三|sān}{点|diǎn}{休息|xiūxi}。', ro: 'Wǒ cóng xiàwǔ liǎng diǎn dào sān diǎn xiūxi.', vi: 'Tôi nghỉ ngơi từ hai giờ đến ba giờ chiều.' },
            { en: '{你们|nǐmen}{从|cóng}{几|jǐ}{点|diǎn}{到|dào}{几|jǐ}{点|diǎn}{工作|gōngzuò}？', ro: 'Nǐmen cóng jǐ diǎn dào jǐ diǎn gōngzuò?', vi: 'Các bạn làm việc từ mấy giờ đến mấy giờ?' },
          ],
        },
        {
          formula: 'V + số + 个 + 小时 (khoảng thời gian) · khác số + 点 (mốc giờ)',
          vi: '小时 là "tiếng đồng hồ", khẩu ngữ và HSK 1 dùng lượng từ 个 (两小时 cũng gặp ở văn viết); thường đặt SAU động từ',
          examples: [
            { en: '{我|wǒ}{下午|xiàwǔ}{学习|xuéxí}{两|liǎng}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ xiàwǔ xuéxí liǎng ge xiǎoshí.', vi: 'Buổi chiều tôi học hai tiếng đồng hồ.' },
            { en: '{老板|lǎobǎn}{下午|xiàwǔ}{休息|xiūxi}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Lǎobǎn xiàwǔ xiūxi yí ge xiǎoshí.', vi: 'Buổi chiều bà chủ nghỉ một tiếng.' },
            { en: '{我|wǒ}{中午|zhōngwǔ}{休息|xiūxi}{半|bàn}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ zhōngwǔ xiūxi bàn ge xiǎoshí.', vi: 'Buổi trưa tôi nghỉ nửa tiếng.' },
            { en: '{我们|wǒmen}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{学习|xuéxí}，{学习|xuéxí}{两|liǎng}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒmen xiàwǔ liǎng diǎn xuéxí, xuéxí liǎng ge xiǎoshí.', vi: 'Chúng tôi học lúc 2 giờ chiều, học trong 2 tiếng đồng hồ.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**从…到…** cóng…dào… nghĩa là **"từ … đến …"**. Vì nó chỉ khung thời gian nên tuân theo đúng luật ở điểm ④: **đặt TRƯỚC động từ** (我从两点到四点学习 — không đặt sau động từ!). Với **点** và **小时**, hãy nhớ sự khác biệt cực dễ hiểu: **点** chỉ **kim đồng hồ đang chỉ số mấy** (两点 = lúc 2 giờ), đặt **trước** động từ; còn **小时** chỉ **độ dài bao nhiêu tiếng** (两个小时 = kéo dài 2 tiếng), trong khẩu ngữ và HSK 1 dùng kèm lượng từ **个** (两小时 cũng gặp ở văn viết) và đặt **sau** động từ đơn giản (学习两个小时, 休息一个小时, 工作三个小时). Chú ý: **一个小时** đọc **yí ge xiǎoshí** (一 lên thanh 2 trước 个); **半个小时** = nửa tiếng; **一个半小时** = một tiếng rưỡi.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp với 从…到… và 小时 (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你们从八点到十一点半上课吗？Nǐmen cóng bā diǎn dào shíyī diǎn bàn shàngkè ma?', '对，我们从八点到十一点半上课。Duì, wǒmen cóng bā diǎn dào shíyī diǎn bàn shàngkè.', '不是，我们从八点半到十二点上课。Bú shì, wǒmen cóng bā diǎn bàn dào shí\'èr diǎn shàngkè.'],
        ['你从下午两点到四点工作吗？Nǐ cóng xiàwǔ liǎng diǎn dào sì diǎn gōngzuò ma?', '是，我工作两个小时。Shì, wǒ gōngzuò liǎng ge xiǎoshí.', '不，我从两点到四点不工作，我休息。Bù, wǒ cóng liǎng diǎn dào sì diǎn bù gōngzuò, wǒ xiūxi.'],
        ['你中午休息一个小时吗？Nǐ zhōngwǔ xiūxi yí ge xiǎoshí ma?', '对，休息一个小时。Duì, xiūxi yí ge xiǎoshí.', '不，我休息半个小时。Bù, wǒ xiūxi bàn ge xiǎoshí.'],
        ['你下午学习几个小时？Nǐ xiàwǔ xuéxí jǐ ge xiǎoshí?', '我学习两个小时。Wǒ xuéxí liǎng ge xiǎoshí.', '我下午不学习。Wǒ xiàwǔ bù xuéxí.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — so sánh 点 (mốc giờ) và 个小时 (thời lượng)',
      head: ['Nghĩa tiếng Việt', 'Dùng 点 (mốc giờ)', 'Dùng 小时 (thời lượng)', 'Ghi chú'],
      rows: [
        ['1 giờ / 1 tiếng', '一点 yì diǎn', '一个小时 yí ge xiǎoshí', '一 trước 点 đọc yì, trước 个 đọc yí'],
        ['2 giờ / 2 tiếng', '两点 liǎng diǎn', '两个小时 liǎng ge xiǎoshí', 'Cả hai đều dùng 两, không dùng 二'],
        ['nửa giờ (rưỡi / nửa tiếng)', '两点半 (2:30)', '半个小时 bàn ge xiǎoshí', '半 sau 点; trước 个小时'],
        ['vị trí trong câu', '我两点学习。(trước V)', '我学习两个小时。(sau V)', 'Mốc giờ trước V; thời lượng sau V'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay nhầm',
      items: [
        'Đặt 从…到… ra cuối câu như tiếng Việt ("tôi học từ 8 giờ đến 11 giờ rưỡi"): ~~我上课从八点到十一点半。~~ → **我从八点到十一点半上课。**',
        'Dùng 点 để đếm số tiếng đồng hồ: ~~我学习两点。~~ (câu này thành sai nghĩa!) → **我学习两个小时。**',
        'Trong khẩu ngữ và HSK 1, dùng lượng từ **个** trước 小时: **我休息一个小时。** (一小时, 两小时 cũng gặp ở văn viết, nhưng khi nói và thi HSK 1 nên dùng **个小时** cho tự nhiên).',
        'Đặt 半 sau 小时: ~~一个小时半~~ → **一个半小时** yí ge bàn xiǎoshí (một tiếng rưỡi).',
      ],
    },
    { t: 'rule', formula: 'S + 从 A 到 B + V · V + số + 个 + 小时', vi: 'Khung giờ 从…到… đứng TRƯỚC động từ; khoảng thời gian dùng 个小时 (khẩu ngữ và HSK 1) và đứng SAU động từ.' },

    /* ── So sánh ── */
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 7 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Bây giờ mấy giờ?', '现在几点？', 'Giống hệt trật tự: 现在 + 几点, không cần 是.'],
        ['Bây giờ không phải 8 giờ.', '现在不是八点。', 'Giống: phủ định phải có 不是.'],
        ['Tám giờ kém năm (7:55)', '差五分八点', 'Khác ngược: tiếng Trung nói kém + phút trước, giờ sau.'],
        ['8 giờ sáng ngày mai', '明天上午八点', 'Khác ngược: tiếng Trung xếp lớn → nhỏ (ngày → buổi → giờ).'],
        ['Tôi ăn sáng lúc 7 giờ.', '我七点吃早饭。', 'Khác lớn nhất: thời gian đứng TRƯỚC động từ, không thêm "lúc".'],
        ['Tôi học từ 2 giờ đến 4 giờ.', '我从两点到四点学习。', 'Khác: cả cụm 从…到… đứng TRƯỚC động từ 学习.'],
        ['Tôi nghỉ hai tiếng đồng hồ.', '我休息两个小时。', 'Giống: khoảng thời gian đặt sau động từ; khẩu ngữ và HSK 1 dùng lượng từ 个.'],
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 7' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', '现在几点？ → 现在 + số + 点 (+ 分 / 半)', '现在两点半。现在七点零五分。', 'Hỏi và báo giờ'],
        ['②', '差 + số + 分 + giờ + 点', '差十分八点。', 'Nói giờ kém'],
        ['③', 'Ngày + buổi + giờ + phút', '明天上午八点半', 'Nói rõ buổi và giờ (lớn → nhỏ)'],
        ['④', 'S + Thời gian + (不) + V', '我六点半起床。下午不上课。', 'Kể lịch sinh hoạt'],
        ['⑤', 'S + 从 A 到 B + V · V + số + 个小时', '从两点到四点学习 · 休息一个小时', 'Khung giờ & số tiếng'],
      ],
    },
    {
      t: 'build',
      id: 'b7-np-ghep',
      title: 'Ghép câu — Bài 7',
      items: [
        { vi: 'Bây giờ mấy giờ?', chips: ['{现在|xiànzài}', '{几|jǐ}', '{点|diǎn}', '{吗|ma}'], answer: ['{现在|xiànzài}', '{几|jǐ}', '{点|diǎn}'], ro: 'Xiànzài jǐ diǎn?' },
        { vi: 'Bây giờ là hai giờ rưỡi.', chips: ['{现在|xiànzài}', '{两|liǎng}', '{点|diǎn}', '{半|bàn}', '{二|èr}'], answer: ['{现在|xiànzài}', '{两|liǎng}', '{点|diǎn}', '{半|bàn}'], ro: 'Xiànzài liǎng diǎn bàn.' },
        { vi: 'Bây giờ là tám giờ kém mười.', chips: ['{现在|xiànzài}', '{差|chà}', '{十|shí}', '{分|fēn}', '{八|bā}', '{点|diǎn}'], answer: ['{现在|xiànzài}', '{差|chà}', '{十|shí}', '{分|fēn}', '{八|bā}', '{点|diǎn}'], ro: 'Xiànzài chà shí fēn bā diǎn.' },
        { vi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.', chips: ['{我|wǒ}', '{早上|zǎoshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{起床|qǐchuáng}'], answer: ['{我|wǒ}', '{早上|zǎoshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{起床|qǐchuáng}'], alt: [['{早上|zǎoshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{我|wǒ}', '{起床|qǐchuáng}']], ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.' },
        { vi: 'Bạn ăn trưa lúc mấy giờ?', chips: ['{你|nǐ}', '{几|jǐ}', '{点|diǎn}', '{吃|chī}', '{午饭|wǔfàn}', '{吗|ma}'], answer: ['{你|nǐ}', '{几|jǐ}', '{点|diǎn}', '{吃|chī}', '{午饭|wǔfàn}'], ro: 'Nǐ jǐ diǎn chī wǔfàn?' },
        { vi: 'Sáng mai tám giờ chúng tôi vào lớp.', chips: ['{我们|wǒmen}', '{明天|míngtiān}', '{上午|shàngwǔ}', '{八|bā}', '{点|diǎn}', '{上课|shàngkè}'], answer: ['{我们|wǒmen}', '{明天|míngtiān}', '{上午|shàngwǔ}', '{八|bā}', '{点|diǎn}', '{上课|shàngkè}'], alt: [['{明天|míngtiān}', '{上午|shàngwǔ}', '{八|bā}', '{点|diǎn}', '{我们|wǒmen}', '{上课|shàngkè}']], ro: 'Wǒmen míngtiān shàngwǔ bā diǎn shàngkè.' },
        { vi: 'Buổi chiều tôi không lên lớp.', chips: ['{我|wǒ}', '{下午|xiàwǔ}', '{不|bú}', '{上课|shàngkè}', '{没有|méiyǒu}'], answer: ['{我|wǒ}', '{下午|xiàwǔ}', '{不|bú}', '{上课|shàngkè}'], alt: [['{下午|xiàwǔ}', '{我|wǒ}', '{不|bú}', '{上课|shàngkè}']], ro: 'Wǒ xiàwǔ bú shàngkè.' },
        { vi: 'Khi nào bạn về nhà?', chips: ['{你|nǐ}', '{什么|shénme}', '{时候|shíhou}', '{回家|huíjiā}', '{吗|ma}'], answer: ['{你|nǐ}', '{什么|shénme}', '{时候|shíhou}', '{回家|huíjiā}'], ro: 'Nǐ shénme shíhou huíjiā?' },
        { vi: 'Tôi học từ hai giờ đến bốn giờ chiều.', chips: ['{我|wǒ}', '{从|cóng}', '{下午|xiàwǔ}', '{两|liǎng}', '{点|diǎn}', '{到|dào}', '{四|sì}', '{点|diǎn}', '{学习|xuéxí}'], answer: ['{我|wǒ}', '{从|cóng}', '{下午|xiàwǔ}', '{两|liǎng}', '{点|diǎn}', '{到|dào}', '{四|sì}', '{点|diǎn}', '{学习|xuéxí}'], ro: 'Wǒ cóng xiàwǔ liǎng diǎn dào sì diǎn xuéxí.' },
        { vi: 'Buổi chiều bà chủ nghỉ một tiếng.', chips: ['{老板|lǎobǎn}', '{下午|xiàwǔ}', '{休息|xiūxi}', '{一|yí}', '{个|ge}', '{小时|xiǎoshí}'], answer: ['{老板|lǎobǎn}', '{下午|xiàwǔ}', '{休息|xiūxi}', '{一|yí}', '{个|ge}', '{小时|xiǎoshí}'], alt: [['{下午|xiàwǔ}', '{老板|lǎobǎn}', '{休息|xiūxi}', '{一|yí}', '{个|ge}', '{小时|xiǎoshí}']], ro: 'Lǎobǎn xiàwǔ xiūxi yí ge xiǎoshí.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b7-np-dien',
      title: 'Điền một chữ vào （　）: 点 · 分 · 半 · 差 · 两 · 零 · 从 · 到 · 个 · 是',
      kind: 'fill',
      grammar: '现在几点 · 两点 · 零五分 · 差…分…点 · 从…到… · 个小时 · 不是',
      items: [
        { q: '{现在|xiànzài}{几|jǐ}（　）？', answers: ['点'], hint: 'Bây giờ mấy GIỜ?' },
        { q: '{现在|xiànzài}（　）{点|diǎn}{半|bàn}。', answers: ['两'], hint: '2 giờ rưỡi (trước 点 dùng 两)' },
        { q: '{现在|xiànzài}{八|bā}{点|diǎn}（　）{五|wǔ}{分|fēn}。', answers: ['零'], hint: '8:05 — phút dưới 10 thêm 0' },
        { q: '{现在|xiànzài}（　）{十|shí}{分|fēn}{八|bā}{点|diǎn}。', answers: ['差'], hint: 'Tám giờ KÉM mười' },
        { q: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}（　）{起床|qǐchuáng}。', answers: ['半'], hint: 'Sáu giờ RƯỠI' },
        { q: '{现在|xiànzài}{不|bú}（　）{九|jiǔ}{点|diǎn}，{是|shì}{八|bā}{点|diǎn}。', answers: ['是'], hint: 'Phủ định giờ dùng 不是' },
        { q: '{我们|wǒmen}（　）{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', answers: ['从'], hint: 'TỪ tám giờ đến mười một giờ rưỡi' },
        { q: '{老板|lǎobǎn}{从|cóng}{早上|zǎoshang}{七|qī}{点|diǎn}（　）{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{上班|shàngbān}。', answers: ['到'], hint: 'Từ bảy giờ ĐẾN chín giờ' },
        { q: '{我|wǒ}{下午|xiàwǔ}{学习|xuéxí}{两|liǎng}（　）{小时|xiǎoshí}。', answers: ['个'], hint: 'Lượng từ trước 小时' },
        { q: '{现在|xiànzài}{七|qī}{点|diǎn}{四十|sìshí}（　）。', answers: ['分'], hint: 'Bảy giờ bốn mươi PHÚT' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 7',
      items: [
        m('"Bây giờ là 2 giờ." — câu nào đúng?', ['现在二点。', '现在两点。', '现在两个点。', '现在两小时。'], 1, '2 giờ trên đồng hồ luôn là 两点.'),
        m('"8 giờ 5 phút" nói thế nào?', ['八点五十分', '八点零五分', '零五分八点', '八零点五分'], 1, '8 giờ 5 phút chuẩn HSK là 八点零五分 (八点五十分 là 8 giờ 50 phút).'),
        m('差十分十二点 là mấy giờ?', ['12:10', '11:50', '10:12', '12:50'], 1, '差十分十二点 = 12 giờ kém 10 = 11:50.'),
        m('"9 giờ rưỡi tối hôm nay" xếp đúng thứ tự là:', ['九点半晚上今天', '今天九点半晚上', '今天晚上九点半', '晚上今天九点半'], 2, 'Xếp lớn → nhỏ: ngày (今天) → buổi (晚上) → giờ (九点半).'),
        m('"Tôi ăn sáng lúc 7 giờ." — câu nào đúng?', ['我吃早饭七点。', '我在七点吃早饭。', '我七点吃早饭。', '吃早饭我七点。'], 2, 'Thời gian đứng TRƯỚC động từ và không thêm 在.'),
        m('"Bây giờ không phải 10 giờ." — câu nào đúng?', ['现在不十点。', '现在没有十点。', '现在不是十点。', '现在十点不是。'], 2, 'Phủ định câu vị ngữ danh từ bắt buộc dùng 不是.'),
        m('"Chúng tôi học từ 2 giờ đến 4 giờ chiều." — câu nào đúng?', ['我们学习从下午两点到四点。', '我们从下午两点到四点学习。', '从两点到四点下午我们学习。', '我们下午学习两点到四点。'], 1, 'Cụm 从…到… đứng TRƯỚC động từ 学习.'),
        m('"Tôi nghỉ ngơi một tiếng đồng hồ." — câu nào đúng?', ['我休息一点。', '我一个小时休息。', '我休息一个小时。', '我休息一小时点。'], 2, 'Khoảng thời gian dùng 小时 (khẩu ngữ và HSK 1 kèm 个) và đặt sau động từ: 休息一个小时.'),
        m('Câu nào **sai**?', ['你几点起床？', '你什么时候回家？', '现在几点吗？', '我下午不上课。'], 2, 'Câu hỏi đã có 几 thì KHÔNG thêm 吗.'),
        m('Phủ định của "下午上课" là:', ['下午不上课 (xiàwǔ bú shàngkè)', '下午没上课 (xiàwǔ méi shàngkè)', '不下午上课', '下午上课不'], 0, '不 đứng ngay trước động từ 上课; vì 上 thanh 4 nên 不 đọc bú.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b7-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 7 — 12 chữ: 上 下 午 分 半 在 早 吃 床 点 起 睡',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán cốt lõi về giờ giấc và lịch sinh hoạt; dùng bộ thủ 日, 口, 目, 走, 广, 刀 để đoán nghĩa.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ cốt lõi của Bài 7 — mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        '**Cặp đối xứng siêu dễ nhớ**: **上** (lên — nét chỉ lên trên) ↔ **下** (xuống — nét chỉ xuống dưới). Ghép với **午** ra ngay 上午, 下午!',
        '**Bộ thủ báo nghĩa**: **早** có **日** (mặt trời mọc sớm); **吃** có **口** (miệng — ăn); **睡** có **目** (mắt — nhắm mắt ngủ); **床** có **广** (mái nhà) + **木** (gỗ — giường gỗ trong nhà); **起** có **走** (bước đi — đứng dậy).',
        'Trong phần luyện đọc chữ trần, nhớ đọc thanh nhẹ ở 早上, 晚上, 休息, 时候 và biến điệu 3+3 ở 几点, 两点, 五点半.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 7',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['上', 'shàng', 'THƯỢNG', '一 (ngang)', '3', 'trên; vào (lớp, ca)', '上午 · 上课 · 上班'],
        ['下', 'xià', 'HẠ', '一 (ngang)', '3', 'dưới; tan (lớp, ca)', '下午 · 下课 · 下班'],
        ['午', 'wǔ', 'NGỌ', '十 (thập)', '4', 'buổi trưa (giờ Ngọ)', '上午 · 中午 · 下午'],
        ['分', 'fēn', 'PHÂN', '刀 (đao — dao)', '4', 'phút; chia', '十分 · 零五分'],
        ['半', 'bàn', 'BÁN', '十 (thập)', '5', 'rưỡi, một nửa', '七点半 · 半个小时'],
        ['在', 'zài', 'TẠI', '土 (thổ — đất)', '6', 'ở, tại; hiện tại', '现在'],
        ['早', 'zǎo', 'TẢO', '日 (nhật — mặt trời)', '6', 'sớm', '早上 · 早饭 · 很早'],
        ['吃', 'chī', 'CẬT', '口 (khẩu — miệng)', '6', 'ăn', '吃饭 · 吃早饭'],
        ['床', 'chuáng', 'SÀNG', '广 (nghiễm — mái nhà)', '7', 'giường', '起床'],
        ['点', 'diǎn', 'ĐIỂM', '灬 (hoả — lửa)', '9', 'giờ (đồng hồ); điểm', '几点 · 八点 · 两点'],
        ['起', 'qǐ', 'KHỞI', '走 (tẩu — đi/chạy)', '10', 'dậy, đứng lên', '起床 · 对不起'],
        ['睡', 'shuì', 'THUỴ', '目 (mục — mắt)', '13', 'ngủ', '睡觉'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        '**上 ↔ 下** (3 nét): một nét ngang dài làm mặt đất — **上** vẽ nét đứng + chấm chỉ **lên trên**; **下** vẽ nét đứng + chấm chỉ **xuống dưới**.',
        '**午** (4 nét): giống hình cái chày giã gạo (nghĩa xưa), sau mượn chỉ **giờ Ngọ** (11h–13h, giữa trưa). Nhớ: nét sổ **không thò lên trên** nét ngang đầu tiên! (Thò lên sẽ thành chữ 牛 — con bò.)',
        '**分** = **八** (chia đôi) ở trên + **刀** (con dao) ở dưới: lấy dao **chia** ra từng phần → **PHÂN**, phút (1 giờ chia 60 phần).',
        '**半** (5 nét): hình một vật bị **chẻ đôi** bởi nét sổ ở giữa → **BÁN** (một nửa, rưỡi).',
        '**在** (6 nét): có **土** (đất) ở bên trong — đứng trên mặt đất là **tồn tại**, ở tại (**TẠI**). Ghép với 现 thành 现在 (hiện tại).',
        '**早** = **日** (mặt trời) ở trên + **十** (ngọn cây/cột): mặt trời vừa nhú lên ngọn cây → **sớm** (**TẢO**).',
        '**吃** = **口** (miệng) + **乞** (xin): há miệng ăn → **ăn**. Nhớ bộ 口 luôn ở bên trái.',
        '**床** = **广** (mái nhà) + **木** (cây gỗ): cái đồ bằng gỗ đặt dưới mái nhà để nằm → **cái giường** (**SÀNG**).',
        '**点** = **占** ở trên + **灬** (4 chấm lửa) ở dưới: đốm lửa nhỏ → chấm nhỏ, **điểm** trên mặt đồng hồ (**ĐIỂM**).',
        '**起** = **走** (chạy/bước đi) ôm lấy **己** (bản thân): tự mình đứng dậy bước đi → **dậy, khởi đầu** (**KHỞI**).',
        '**睡** = **目** (mắt) bên trái + **垂** (rũ xuống) bên phải: mí mắt **rũ xuống** → buồn ngủ, **ngủ** (**THUỴ**). Rất tượng hình!',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**午 ↔ 牛**: **午** (wǔ — trưa) nét sổ **dừng ở** nét ngang trên, không nhô đầu; **牛** (niú — bò, từ mở rộng) nét sổ **đâm xuyên** lên trên (như sừng bò).',
        '**早 ↔ 草**: **早** (zǎo — sớm) chỉ có 日 + 十 (6 nét); thêm bộ thảo 艹 ở trên thành 草 (cỏ).',
        '**床 ↔ 休**: cả hai có **木** (gỗ), nhưng **床** (giường) là mái nhà **广** + 木; **休** (nghỉ ngơi trong 休息) là người **亻** tựa vào cây **木**!',
        '**起**: bên trong là **己** (mở đầu — không đóng kín), đừng viết nhầm thành 已 hay 巳.',
        '**点**: bốn chấm lửa **灬** ở dưới — chấm đầu tiên hướng sang **trái**, ba chấm sau hướng sang **phải**.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b7-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 两点, 零五分, 睡觉 shuìjiào, 不上课 bú shàngkè), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Xiànzài jǐ diǎn?', vi: 'Bây giờ mấy giờ?' },
        { text: '{现在|xiànzài}{八|bā}{点|diǎn}{半|bàn}。', ro: 'Xiànzài bā diǎn bàn.', vi: 'Bây giờ là tám giờ rưỡi.' },
        { text: '{现在|xiànzài}{两|liǎng}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}。', ro: 'Xiànzài liǎng diǎn líng wǔ fēn.', vi: 'Bây giờ là hai giờ năm phút.' },
        { text: '{现在|xiànzài}{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}。', ro: 'Xiànzài chà shí fēn bā diǎn.', vi: 'Bây giờ là tám giờ kém mười.' },
        { text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', vi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.' },
        { text: '{你|nǐ}{几|jǐ}{点|diǎn}{吃|chī}{早饭|zǎofàn}？', ro: 'Nǐ jǐ diǎn chī zǎofàn?', vi: 'Bạn ăn sáng lúc mấy giờ?' },
        { text: '{我们|wǒmen}{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', ro: 'Wǒmen shàngwǔ bā diǎn shàngkè.', vi: 'Chúng tôi vào lớp lúc tám giờ sáng.' },
        { text: '{上午|shàngwǔ}{十一|shíyī}{点|diǎn}{半|bàn}{下课|xiàkè}。', ro: 'Shàngwǔ shíyī diǎn bàn xiàkè.', vi: 'Mười một giờ rưỡi sáng tan học.' },
        { text: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', ro: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn.", vi: 'Tôi ăn trưa lúc mười hai giờ trưa.' },
        { text: '{我|wǒ}{下午|xiàwǔ}{不|bú}{上课|shàngkè}。', ro: 'Wǒ xiàwǔ bú shàngkè.', vi: 'Buổi chiều tôi không lên lớp.' },
        { text: '{王明|Wáng Míng}{下午|xiàwǔ}{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Wáng Míng xiàwǔ wǔ diǎn bàn huíjiā.', vi: 'Vương Minh về nhà lúc năm giờ rưỡi chiều.' },
        { text: '{我|wǒ}{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ro: 'Wǒ cóng liǎng diǎn dào sì diǎn xuéxí.', vi: 'Tôi học từ hai giờ đến bốn giờ.' },
        { text: '{我|wǒ}{晚上|wǎnshang}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。', ro: 'Wǒ wǎnshang shí diǎn bàn shuìjiào.', vi: 'Buổi tối tôi đi ngủ lúc mười giờ rưỡi.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['十分', 'shífēn', 'THẬP PHÂN', 'vô cùng, hết sức (từ mở rộng)'],
        ['一半', 'yíbàn', 'NHẤT BÁN', 'một nửa (一 trước 半 đọc yí)'],
        ['早安', "zǎo'ān", 'TẢO AN', 'chào buổi sáng — trang trọng (từ mở rộng)'],
        ['午休', 'wǔxiū', 'NGỌ HƯU', 'nghỉ trưa (từ mở rộng)'],
        ['时间', 'shíjiān', 'THỜI GIAN', 'thời gian'],
        ['学习', 'xuéxí', 'HỌC TẬP', 'học tập'],
        ['工作', 'gōngzuò', 'CÔNG TÁC', 'làm việc, công việc'],
        ['回家', 'huíjiā', 'HỒI GIA', 'về nhà'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b7-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn kể lịch một ngày của Lan, Đại Vĩ và bà chủ quầy. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{我|wǒ}{叫|jiào}{兰兰|Lánlan}。{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。{我们|wǒmen}{从|cóng}{上午|shàngwǔ}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', ro: 'Wǒ jiào Lánlan. Wǒ zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn. Wǒmen cóng shàngwǔ bā diǎn dào shíyī diǎn bàn shàngkè.', vi: 'Tôi tên là Lan. Buổi sáng tôi dậy lúc sáu giờ rưỡi, bảy giờ ăn sáng. Chúng tôi học từ tám giờ đến mười một giờ rưỡi sáng.' },
        { text: '{大伟|Dàwěi}{常常|chángcháng}{晚上|wǎnshang}{十二|shí\'èr}{点|diǎn}{睡觉|shuìjiào}，{早上|zǎoshang}{七|qī}{点|diǎn}{四十|sìshí}{起床|qǐchuáng}。{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}，{他|tā}{吃|chī}{早饭|zǎofàn}。', ro: "Dàwěi chángcháng wǎnshang shí'èr diǎn shuìjiào, zǎoshang qī diǎn sìshí qǐchuáng. Chà shí fēn bā diǎn, tā chī zǎofàn.", vi: 'Đại Vĩ thường ngủ lúc mười hai giờ đêm, sáng bảy giờ bốn mươi mới dậy. Tám giờ kém mười cậu ấy ăn sáng.' },
        { text: '{老板|lǎobǎn}{很|hěn}{忙|máng}，{她|tā}{从|cóng}{早上|zǎoshang}{七|qī}{点|diǎn}{到|dào}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{上班|shàngbān}。{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}{三|sān}{点|diǎn}{她|tā}{休息|xiūxi}{一|yí}{个|ge}{小时|xiǎoshí}，{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Lǎobǎn hěn máng, tā cóng zǎoshang qī diǎn dào wǎnshang jiǔ diǎn shàngbān. Xiàwǔ liǎng diǎn dào sān diǎn tā xiūxi yí ge xiǎoshí, wǎnshang jiǔ diǎn bàn huíjiā.', vi: 'Bà chủ rất bận, bà làm từ bảy giờ sáng đến chín giờ tối. Hai giờ đến ba giờ chiều bà nghỉ một tiếng, chín giờ rưỡi tối về nhà.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 7',
      items: [
        m('Chữ nào nghĩa là "buổi trưa / giờ Ngọ"?', ['午', '半', '早', '分'], 0, '午 wǔ = NGỌ (上午, 中午, 下午).'),
        m('Chữ nào có bộ 目 (mắt) bên trái?', ['起', '床', '睡', '吃'], 2, '睡 = 目 (mắt) + 垂 (rũ xuống) → ngủ.'),
        m('Chữ nào được ghép từ 八 và 刀 (lấy dao chia ra)?', ['半', '分', '点', '在'], 1, '分 fēn = 八 + 刀 (PHÂN — phút, chia).'),
        m('Chữ 吃 có bộ thủ nào ở bên trái?', ['日 (mặt trời)', '口 (miệng)', '目 (mắt)', '土 (đất)'], 1, '吃 = 口 (miệng) + 乞 → ăn.'),
        m('Chữ 床 (giường) gồm hai phần nào?', ['广 (mái nhà) + 木 (gỗ)', '亻 (người) + 木 (gỗ)', '走 (chạy) + 己', '日 (mặt trời) + 十'], 0, '床 = 广 + 木 (giường gỗ dưới mái nhà).'),
        m('Âm Hán Việt của 早 là:', ['VÃN', 'TẢO', 'NGỌ', 'BÁN'], 1, '早 zǎo = TẢO (sớm).'),
        m('Chữ nào có 4 chấm lửa 灬 ở phía dưới?', ['起', '睡', '点', '在'], 2, '点 diǎn = 占 + 灬 (9 nét).'),
        m('Điểm khác nhau giữa 午 (trưa) và 牛 (bò) là:', ['午 có 3 nét, 牛 có 5 nét', '午 nét sổ không nhô lên trên nét ngang đầu, 牛 nhô lên', '午 có bộ 日, 牛 không có', '午 và 牛 viết giống nhau'], 1, '午 dừng ở nét ngang trên; 牛 xuyên lên trên như sừng bò.'),
        m('Cặp chữ nào chỉ có 3 nét?', ['上 và 下', '午 và 分', '早 và 吃', '半 và 在'], 0, '上 (3 nét) và 下 (3 nét).'),
        m('Trong 睡觉, bộ thủ đầu tiên của chữ 睡 báo ý nghĩa liên quan tới:', ['mặt trời', 'miệng', 'mắt', 'lửa'], 2, '睡 có bộ 目 (mắt) → nhắm mắt ngủ.'),
      ],
    },
    {
      t: 'write',
      id: 'b7-viet-chu',
      title: 'Tập viết 12 chữ của Bài 7',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 午 nét sổ không nhô lên trên; 在 viết ngang rồi phẩy trước khi viết 土; 点 viết 占 trước rồi mới chấm bốn nét 灬 từ trái sang phải.',
      chars: ['上', '下', '午', '分', '半', '在', '早', '吃', '床', '点', '起', '睡'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b7-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 7 — kiểu đề HSK 1',
  goal: 'Nghe nhận diện chính xác mọi mốc giờ (giờ chẵn, phút lẻ, rưỡi, kém), buổi trong ngày, khung giờ 从…到… và các hoạt động trong lịch sinh hoạt.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần: lần 1 viết ngay **con số giờ** ra giấy (vd. 6:30, 7:50, 11:30), lần 2 đối chiếu buổi & hành động → làm câu hỏi → rồi mới mở **lời thoại**.',
        'Cẩn thận **bẫy giờ kém 差**: nghe 差五分八点 phải viết ngay **7:55**, không viết 8:05!',
        'Cẩn thận **phủ định**: nghe **不上课**, **不睡觉**, **不是八点** — thông tin ngay sau đó mới là đáp án đúng.',
        'Phân biệt **上课 ↔ 下课** (vào lớp ↔ tan học), **上班 ↔ 下班** (đi làm ↔ tan làm), **两点** (2:00) ↔ **两个小时** (2 tiếng).',
      ],
    },
    {
      t: 'note',
      title: 'Dạng đề HSK 1 (phần Nghe — 听力) dùng trong bài này',
      items: [
        '**Phần 1**: nghe một cụm từ/câu ngắn, đối chiếu tranh mô tả bằng chữ, chọn **Đúng (√) / Sai (×)** → *Bài nghe 1*.',
        '**Phần 2–3**: nghe hội thoại ngắn 2 câu, chọn mô tả khớp nhất → *Bài nghe 2*.',
        '**Phần 4**: nghe hội thoại dài hơn và đoạn kể lịch một ngày, trả lời trắc nghiệm 3 lựa chọn → *Bài nghe 3, 4*.',
      ],
    },

    { t: 'h', text: 'Bài nghe 1 — Đúng hay sai?' },
    {
      t: 'listen',
      id: 'b7-nghe-1',
      title: 'Năm mốc giờ và hoạt động',
      note: 'Mỗi câu hỏi mô tả một "bức tranh" (đồng hồ hoặc hành động). Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{现在|xiànzài}{八|bā}{点|diǎn}{半|bàn}。', ro: 'Xiànzài bā diǎn bàn.', vi: 'Bây giờ là tám giờ rưỡi.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{差|chà}{十|shí}{分|fēn}{十二|shí\'èr}{点|diǎn}。', ro: "Chà shí fēn shí'èr diǎn.", vi: 'Mười hai giờ kém mười.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{早上|zǎoshang}{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Zǎoshang qī diǎn chī zǎofàn.', vi: 'Bảy giờ sáng ăn sáng.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{下午|xiàwǔ}{五|wǔ}{点|diǎn}{下班|xiàbān}。', ro: 'Xiàwǔ wǔ diǎn xiàbān.', vi: 'Năm giờ chiều tan làm.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{晚上|wǎnshang}{十|shí}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}{睡觉|shuìjiào}。', ro: 'Wǎnshang shí diǎn líng wǔ fēn shuìjiào.', vi: 'Mười giờ năm phút tối đi ngủ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: đồng hồ chỉ 8:30.', ['Đúng (√)', 'Sai (×)'], 0, '八点半 = 8:30 → khớp tranh.'),
        m('Câu 2 — Tranh: đồng hồ chỉ 12:10.', ['Đúng (√)', 'Sai (×)'], 1, '差十分十二点 = 12 giờ kém 10 = 11:50, không phải 12:10.'),
        m('Câu 3 — Tranh: một người đang ăn sáng, đồng hồ treo tường chỉ 7:00.', ['Đúng (√)', 'Sai (×)'], 0, '早上七点吃早饭 → khớp tranh.'),
        m('Câu 4 — Tranh: nhân viên văn phòng đang đến công ty lúc 8:00 sáng.', ['Đúng (√)', 'Sai (×)'], 1, 'Nghe 下午五点下班 = 5 giờ chiều tan làm.'),
        m('Câu 5 — Tranh: đồng hồ chỉ 10:50 tối, một người chuẩn bị ngủ.', ['Đúng (√)', 'Sai (×)'], 1, '十点零五分 = 10:05, không phải 10:50.'),
      ],
    },

    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b7-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh giờ và hoạt động trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{请问|qǐngwèn}，{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Qǐngwèn, xiànzài jǐ diǎn?', vi: 'Xin hỏi, bây giờ mấy giờ?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{差|chà}{五|wǔ}{分|fēn}{两|liǎng}{点|diǎn}。', ro: 'Chà wǔ fēn liǎng diǎn.', vi: 'Hai giờ kém năm.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{上午|shàngwǔ}{几|jǐ}{点|diǎn}{下课|xiàkè}？', ro: 'Nǐ shàngwǔ jǐ diǎn xiàkè?', vi: 'Buổi sáng bạn mấy giờ tan học?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{十一|shíyī}{点|diǎn}{半|bàn}{下课|xiàkè}，{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', ro: "Shíyī diǎn bàn xiàkè, shí'èr diǎn chī wǔfàn.", vi: 'Mười một giờ rưỡi tan học, mười hai giờ ăn trưa.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{你|nǐ}{下午|xiàwǔ}{上课|shàngkè}{吗|ma}？', ro: 'Nǐ xiàwǔ shàngkè ma?', vi: 'Buổi chiều bạn có lên lớp không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{不|bú}{上课|shàngkè}。{我|wǒ}{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ro: 'Bú shàngkè. Wǒ cóng liǎng diǎn dào sì diǎn xuéxí.', vi: 'Không lên lớp. Tôi tự học từ hai giờ đến bốn giờ.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{妈妈|māma}{下午|xiàwǔ}{几|jǐ}{点|diǎn}{下班|xiàbān}？', ro: 'Nǐ māma xiàwǔ jǐ diǎn xiàbān?', vi: 'Buổi chiều mẹ bạn mấy giờ tan làm?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{她|tā}{五|wǔ}{点|diǎn}{下班|xiàbān}，{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。', ro: 'Tā wǔ diǎn xiàbān, wǔ diǎn bàn huíjiā.', vi: 'Mẹ tôi năm giờ tan làm, năm giờ rưỡi về nhà.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Bây giờ là mấy giờ?', ['2:05', '1:55', '2:50'], 1, '差五分两点 = 2 giờ kém 5 = 1:55.'),
        m('Cặp 2: Người nam mấy giờ tan học buổi sáng?', ['11:00', '11:30', '12:00'], 1, '十一点半下课 (12:00 là giờ ăn trưa).'),
        m('Cặp 3: Buổi chiều người nữ học bao lâu?', ['Một tiếng đồng hồ', 'Hai tiếng đồng hồ', 'Không học'], 1, '从两点到四点学习 = 2 tiếng đồng hồ.'),
        m('Cặp 4: Mẹ người nam mấy giờ về đến nhà?', ['5:00 chiều', '5:30 chiều', '6:00 tối'], 1, '五点下班 (tan làm), 五点半回家 (về nhà).'),
      ],
    },

    { t: 'h', text: 'Bài nghe 3 — Hội thoại: lịch buổi sáng của Đại Vĩ' },
    {
      t: 'listen',
      id: 'b7-nghe-3',
      title: 'Vương Minh hỏi chuyện Đại Vĩ trước giờ học',
      lines: [
        { who: '王明', voice: 'zh-nam', text: '{大伟|Dàwěi}，{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Dàwěi, nǐ zǎoshang jǐ diǎn qǐchuáng?', vi: 'Đại Vĩ, sáng nay cậu mấy giờ dậy?' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{七|qī}{点|diǎn}{四十|sìshí}{起床|qǐchuáng}，{很|hěn}{晚|wǎn}！', ro: 'Wǒ qī diǎn sìshí qǐchuáng, hěn wǎn!', vi: 'Mình bảy giờ bốn mươi mới dậy, muộn quá!' },
        { who: '王明', voice: 'zh-nam', text: '{你|nǐ}{几|jǐ}{点|diǎn}{吃|chī}{早饭|zǎofàn}？', ro: 'Nǐ jǐ diǎn chī zǎofàn?', vi: 'Cậu ăn sáng lúc mấy giờ?' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}{吃|chī}{早饭|zǎofàn}。{你|nǐ}{呢|ne}？', ro: 'Wǒ chà shí fēn bā diǎn chī zǎofàn. Nǐ ne?', vi: 'Mình ăn sáng lúc tám giờ kém mười. Còn cậu?' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng, qī diǎn líng wǔ fēn chī zǎofàn.', vi: 'Mình sáng sáu giờ rưỡi dậy, bảy giờ năm phút ăn sáng.' },
        { who: '大伟', voice: 'zh-nam', text: '{你|nǐ}{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Nǐ wǎnshang jǐ diǎn shuìjiào?', vi: 'Buổi tối cậu mấy giờ ngủ?' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{常常|chángcháng}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}，{不|bù}{晚|wǎn}。', ro: 'Wǒ chángcháng shí diǎn bàn shuìjiào, bù wǎn.', vi: 'Mình thường mười giờ rưỡi ngủ, không muộn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('大伟早上几点起床？', ['6:30', '7:40', '7:50'], 1, '我七点四十起床。'),
        m('大伟几点吃早饭？', ['7:50', '8:10', '7:05'], 0, '差十分八点 = 7:50.'),
        m('王明几点吃早饭？', ['6:30', '7:05', '7:50'], 1, '七点零五分吃早饭 = 7:05.'),
        m('王明晚上常常几点睡觉？', ['10:00', '10:30', '12:00'], 1, '我常常十点半睡觉。'),
      ],
    },

    { t: 'h', text: 'Bài nghe 4 — Lan kể lịch một ngày ở Bắc Kinh' },
    {
      t: 'listen',
      id: 'b7-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Lan nói liền một mạch về lịch từ sáng đến tối. Ghi lại các mốc giờ theo thứ tự thời gian.',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{大家|dàjiā}{好|hǎo}！{我|wǒ}{叫|jiào}{兰兰|Lánlan}，{我|wǒ}{是|shì}{北京|Běijīng}{的|de}{留学生|liúxuéshēng}。', ro: 'Dàjiā hǎo! Wǒ jiào Lánlan, wǒ shì Běijīng de liúxuéshēng.', vi: 'Chào mọi người! Tôi tên là Lan, tôi là du học sinh ở Bắc Kinh.' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.', vi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi, bảy giờ ăn sáng.' },
        { who: '兰兰', voice: 'zh-nu', text: '{上午|shàngwǔ}{我们|wǒmen}{从|cóng}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}，{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', ro: "Shàngwǔ wǒmen cóng bā diǎn dào shíyī diǎn bàn shàngkè, zhōngwǔ shí'èr diǎn chī wǔfàn.", vi: 'Buổi sáng chúng tôi học từ tám giờ đến mười một giờ rưỡi, mười hai giờ trưa ăn trưa.' },
        { who: '兰兰', voice: 'zh-nu', text: '{下午|xiàwǔ}{一|yì}{点|diǎn}{我|wǒ}{休息|xiūxi}{半|bàn}{个|ge}{小时|xiǎoshí}，{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ro: 'Xiàwǔ yì diǎn wǒ xiūxi bàn ge xiǎoshí, cóng liǎng diǎn dào sì diǎn xuéxí.', vi: 'Một giờ chiều tôi nghỉ nửa tiếng, từ hai giờ đến bốn giờ tự học.' },
        { who: '兰兰', voice: 'zh-nu', text: '{晚上|wǎnshang}{六|liù}{点|diǎn}{半|bàn}{吃|chī}{晚饭|wǎnfàn}，{七|qī}{点|diǎn}{半|bàn}{到|dào}{九|jiǔ}{点|diǎn}{半|bàn}{学习|xuéxí}，{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。', ro: 'Wǎnshang liù diǎn bàn chī wǎnfàn, qī diǎn bàn dào jiǔ diǎn bàn xuéxí, shí diǎn bàn shuìjiào.', vi: 'Sáu giờ rưỡi tối ăn tối, bảy giờ rưỡi đến chín giờ rưỡi học bài, mười giờ rưỡi đi ngủ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('兰兰上午几点上课？', ['7:00', '8:00', '8:30'], 1, '上午我们从八点到十一点半上课。'),
        m('兰兰中午几点吃午饭？', ['11:30', '12:00', '1:00'], 1, '中午十二点吃午饭。'),
        m('下午一点兰兰休息多长时间 (bao lâu)?', ['Nửa tiếng', 'Một tiếng', 'Hai tiếng'], 0, '下午一点我休息半个小时。'),
        m('兰兰晚上学习几个小时？', ['一个小时', '两个小时', '三个小时'], 1, '从七点半到九点半学习 = 2 tiếng đồng hồ.'),
        m('兰兰晚上几点睡觉？', ['9:30', '10:30', '11:00'], 1, '十点半睡觉。'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b7-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 7 — hỏi giờ và kể lịch một ngày',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về giờ giấc và sinh hoạt hằng ngày; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tự kể lịch một ngày của mình trong 30 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Các chỗ hay vấp của bài: **几点 jí diǎn / 两点 liáng diǎn** (3+3) · **差 chà** (uốn lưỡi, thanh 4) · **睡觉 shuìjiào** (không đọc jué) · **早上 zǎoshang / 晚上 wǎnshang / 休息 xiūxi** (chữ sau nhẹ) · **不上课 bú shàngkè** · **一个小时 yí ge xiǎoshí**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 7.',
        'Cuối bài: trả lời 5 câu hỏi về lịch sinh hoạt **thật của chính bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b7-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; khi đọc miệng nhớ biến điệu 3+3 (几点 → jí diǎn, 两点 → liáng diǎn, 五点 → wú diǎn). Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', ipa: 'Xiànzài jǐ diǎn?', vi: 'Bây giờ mấy giờ? — xiànzài hạ mạnh, jǐ diǎn đọc jí diǎn' },
        { text: '{现在|xiànzài}{两|liǎng}{点|diǎn}{半|bàn}。', ipa: 'Xiànzài liǎng diǎn bàn.', vi: 'Bây giờ là hai giờ rưỡi. — liǎng diǎn đọc liáng diǎn' },
        { text: '{现在|xiànzài}{八|bā}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}。', ipa: 'Xiànzài bā diǎn líng wǔ fēn.', vi: 'Bây giờ là tám giờ năm phút. — nhớ 零 líng' },
        { text: '{现在|xiànzài}{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}。', ipa: 'Xiànzài chà shí fēn bā diǎn.', vi: 'Bây giờ là tám giờ kém mười. — chà uốn lưỡi thanh 4' },
        { text: '{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ipa: 'Nǐ zǎoshang jǐ diǎn qǐchuáng?', vi: 'Buổi sáng bạn mấy giờ dậy? — zǎoshang chữ sau nhẹ' },
        { text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', ipa: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng.', vi: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.' },
        { text: '{我|wǒ}{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ipa: 'Wǒ qī diǎn chī zǎofàn.', vi: 'Tôi ăn sáng lúc bảy giờ. — chī uốn lưỡi, zǎo thẳng lưỡi' },
        { text: '{我们|wǒmen}{上午|shàngwǔ}{八|bā}{点|diǎn}{上课|shàngkè}。', ipa: 'Wǒmen shàngwǔ bā diǎn shàngkè.', vi: 'Chúng tôi vào lớp lúc tám giờ sáng.' },
        { text: '{我|wǒ}{下午|xiàwǔ}{不|bú}{上课|shàngkè}，{我|wǒ}{休息|xiūxi}。', ipa: 'Wǒ xiàwǔ bú shàngkè, wǒ xiūxi.', vi: 'Buổi chiều tôi không lên lớp, tôi nghỉ ngơi. — bú shàngkè, xiūxi' },
        { text: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', ipa: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn.", vi: 'Tôi ăn trưa lúc mười hai giờ trưa.' },
        { text: '{我|wǒ}{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ipa: 'Wǒ cóng liǎng diǎn dào sì diǎn xuéxí.', vi: 'Tôi học từ hai giờ đến bốn giờ. — cóng bật hơi đầu lưỡi' },
        { text: '{我|wǒ}{晚上|wǎnshang}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。', ipa: 'Wǒ wǎnshang shí diǎn bàn shuìjiào.', vi: 'Buổi tối tôi đi ngủ lúc mười giờ rưỡi. — shuìjiào thanh 4 + 4' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to các cụm thời gian',
      items: [
        '**Thanh 3 + 点 (thanh 3)**: **几点** → đọc jí diǎn · **两点** → liáng diǎn · **五点** → wú diǎn · **九点** → jiú diǎn. Chữ 点 giữ thanh 3 (hoặc nửa thanh 3 trầm khi có chữ đứng sau như 五点半 wú diǎn bàn).',
        '**Phân biệt zh/ch/sh với z/c/s trong bài**: **早** zǎo (thẳng lưỡi) ≠ **找**; **从** cóng (thẳng lưỡi, bật hơi) ≠ **差** chà / **吃** chī (uốn lưỡi, bật hơi); **睡** shuì / **十** shí (uốn lưỡi) ≠ **四** sì / **岁** suì (thẳng lưỡi).',
        '**Chữ thanh nhẹ**: 早上 zǎo**shang**, 晚上 wǎn**shang**, 时候 shí**hou**, 休息 xiū**xi** — đọc nhẹ, nhanh, không kéo dài.',
        '**Phủ định động từ thanh 4**: 不上课 **bú** shàngkè, 不上班 **bú** shàngbān, 不睡觉 **bú** shuìjiào — nhớ kéo 不 lên thanh 2.',
      ],
    },

    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói **HSKK sơ cấp** rất hay hỏi về **thời gian biểu hằng ngày** (mấy giờ dậy, mấy giờ đi học/đi làm, buổi tối làm gì, mấy giờ ngủ). Đọc kỹ mẫu đối đáp dưới đây — mọi câu đều đặt thời gian **trước** động từ.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ zǎoshang jǐ diǎn qǐchuáng?', vi: 'Buổi sáng em mấy giờ thức dậy?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.', vi: 'Buổi sáng em dậy lúc sáu giờ rưỡi, bảy giờ ăn sáng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{上午|shàngwǔ}{几|jǐ}{点|diǎn}{上课|shàngkè}？', ro: 'Nǐ shàngwǔ jǐ diǎn shàngkè?', vi: 'Buổi sáng em mấy giờ vào lớp?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我们|wǒmen}{从|cóng}{上午|shàngwǔ}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。', ro: 'Wǒmen cóng shàngwǔ bā diǎn dào shíyī diǎn bàn shàngkè.', vi: 'Chúng em học từ tám giờ đến mười một giờ rưỡi sáng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{中午|zhōngwǔ}{什么|shénme}{时候|shíhou}{吃|chī}{午饭|wǔfàn}？', ro: 'Nǐ zhōngwǔ shénme shíhou chī wǔfàn?', vi: 'Buổi trưa khi nào em ăn trưa?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}，{下午|xiàwǔ}{一|yì}{点|diǎn}{休息|xiūxi}{半|bàn}{个|ge}{小时|xiǎoshí}。', ro: "Wǒ zhōngwǔ shí'èr diǎn chī wǔfàn, xiàwǔ yì diǎn xiūxi bàn ge xiǎoshí.", vi: 'Em ăn trưa lúc mười hai giờ trưa, một giờ chiều nghỉ nửa tiếng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{下午|xiàwǔ}{上课|shàngkè}{吗|ma}？', ro: 'Nǐ xiàwǔ shàngkè ma?', vi: 'Buổi chiều em có lên lớp không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{不|bú}{上课|shàngkè}。{我|wǒ}{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}。', ro: 'Bú shàngkè. Wǒ cóng liǎng diǎn dào sì diǎn xuéxí.', vi: 'Không ạ. Em tự học từ hai giờ đến bốn giờ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Nǐ wǎnshang jǐ diǎn shuìjiào?', vi: 'Buổi tối em mấy giờ đi ngủ?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{常常|chángcháng}{晚上|wǎnshang}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}，{不|bù}{晚|wǎn}。', ro: 'Wǒ chángcháng wǎnshang shí diǎn bàn shuìjiào, bù wǎn.', vi: 'Em thường đi ngủ lúc mười giờ rưỡi tối, không muộn ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về giờ giấc',
      items: [
        'Mỗi khi mở miệng nói giờ, tự nhẩm trong đầu **CHỦ NGỮ → THỜI GIAN → ĐỘNG TỪ**: 我 / 七点 / 起床. Tuyệt đối đừng tụt giờ ra cuối câu.',
        'Nếu câu hỏi hỏi một ý (你几点起床？), trả lời thêm **việc tiếp theo** để câu dài tự nhiên: 我六点半起床，七点吃早饭.',
        'Dùng **从…到…** (từ … đến …) hoặc **…个小时** (mấy tiếng đồng hồ) sẽ ghi điểm rất tốt về ngữ pháp.',
        'Đừng quên **两点** (2 giờ) và **睡觉 shuìjiào** — hai chỗ giám khảo nghe là nhận ra ngay người mới học có vững hay không.',
      ],
    },

    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **theo lịch thật của bạn**, rồi nghe lại để kiểm tra trật tự thời gian và thanh điệu. Sau đó thử kể liền một đoạn 30 giây theo khung: **我早上…起床，…吃早饭。上午我从…到…上课/上班。中午…吃午饭。晚上…睡觉。**',
    },
    {
      t: 'examples',
      items: [
        { en: '{现在|xiànzài}{几|jǐ}{点|diǎn}？', ro: 'Xiànzài jǐ diǎn?', vi: 'Bây giờ mấy giờ? → 现在…点…分 / …点半。' },
        { en: '{你|nǐ}{早上|zǎoshang}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ zǎoshang jǐ diǎn qǐchuáng?', vi: 'Buổi sáng bạn mấy giờ dậy? → 我早上…点起床。' },
        { en: '{你|nǐ}{什么|shénme}{时候|shíhou}{吃|chī}{午饭|wǔfàn}？', ro: 'Nǐ shénme shíhou chī wǔfàn?', vi: 'Khi nào bạn ăn trưa? → 我中午…点吃午饭。' },
        { en: '{你|nǐ}{上午|shàngwǔ}{从|cóng}{几|jǐ}{点|diǎn}{到|dào}{几|jǐ}{点|diǎn}{上课|shàngkè}？', ro: 'Nǐ shàngwǔ cóng jǐ diǎn dào jǐ diǎn shàngkè?', vi: 'Buổi sáng bạn học từ mấy giờ đến mấy giờ? → 我上午从…点到…点上课 / 上班。' },
        { en: '{你|nǐ}{晚上|wǎnshang}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Nǐ wǎnshang jǐ diǎn shuìjiào?', vi: 'Buổi tối bạn mấy giờ ngủ? → 我常常晚上…点睡觉。' },
      ],
    },
    {
      t: 'speak',
      id: 'b7-noi-ghi-am',
      part: '1',
      questions: ['现在几点？', '你早上几点起床？', '你什么时候吃午饭？', '你上午从几点到几点上课？', '你晚上几点睡觉？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b7-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 7 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 7: viết được câu hỏi/báo giờ và lịch sinh hoạt bằng chữ Hán, đặt đúng vị trí trạng ngữ thời gian, dùng chuẩn 两点, 零, 差, 从…到…, 个小时 và đọc hiểu bài kể lịch một ngày.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng).',
        'Ô pinyin: gõ **có dấu** (xiànzài) hoặc **dạng số** (xian4zai4). Nhớ thanh nhẹ ở zǎoshang, wǎnshang, shíhou, xiūxi.',
        'Công thức cốt lõi: **现在几点？** · **两点** · **八点零五分** · **差十分八点** · **S + Thời gian + V** · **从 A 到 B + V** · **V + số + 个小时**.',
        'Đạt ≥ 80% → sang Bài 8. Dưới 70% → ôn kỹ Ngữ pháp ④ (thời gian trước động từ) và ⑤ (从…到… và 小时).',
      ],
    },

    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b7-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '现在几点 · 两点 · 零 · 半 · 差…分…点 · S + Thời gian + V · 从…到… · 个小时',
      items: [
        { q: 'Bây giờ mấy giờ?', answers: ['现在几点？', '现在几点'], hint: '现在 · 几点' },
        { q: 'Bây giờ là hai giờ rưỡi.', answers: ['现在两点半。', '现在两点半', '现在是两点半。', '现在是两点半'], hint: '现在 · 两点 · 半' },
        { q: 'Bây giờ là tám giờ năm phút.', answers: ['现在八点零五分。', '现在八点零五分', '现在是八点零五分。', '现在八点五分。', '现在八点五分'], hint: '八点 · 零 · 五分' },
        { q: 'Bây giờ là tám giờ kém mười.', answers: ['现在差十分八点。', '现在差十分八点', '现在七点五十分。', '现在七点五十。'], hint: '差 · 十分 · 八点' },
        { q: 'Bây giờ không phải chín giờ.', answers: ['现在不是九点。', '现在不是九点'], hint: 'Phủ định giờ: 不是' },
        { q: 'Buổi sáng tôi dậy lúc sáu giờ rưỡi.', answers: ['我早上六点半起床。', '早上六点半我起床。', '我早上六点半起床'], hint: '我 · 早上 · 六点半 · 起床' },
        { q: 'Bạn ăn sáng lúc mấy giờ?', answers: ['你几点吃早饭？', '你几点吃早饭'], hint: '你 · 几点 · 吃早饭' },
        { q: 'Sáng mai tám giờ chúng tôi vào lớp.', answers: ['明天上午八点我们上课。', '我们明天上午八点上课。', '明天上午八点我们上课'], hint: '明天 · 上午 · 八点 · 上课' },
        { q: 'Buổi chiều tôi không lên lớp.', answers: ['我下午不上课。', '下午我不上课。', '我下午不上课'], hint: '下午 · 不 · 上课' },
        { q: 'Khi nào bạn về nhà?', answers: ['你什么时候回家？', '你什么时候回家'], hint: '什么时候 · 回家' },
        { q: 'Chúng tôi học từ hai giờ đến bốn giờ chiều.', answers: ['我们从下午两点到四点学习。', '下午我们从两点到四点学习。', '从下午两点到四点我们学习。'], hint: '从 · 下午两点 · 到 · 四点 · 学习' },
        { q: 'Buổi trưa tôi nghỉ một tiếng đồng hồ.', answers: ['我中午休息一个小时。', '中午我休息一个小时。', '我中午休息一个小时'], hint: '中午 · 休息 · 一个小时' },
      ],
    },

    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b7-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: 'Thanh nhẹ (wǎnshang, xiūxi, shíhou) · 睡觉 shuìjiào · 不上课 bú shàngkè · 一个小时 yí ge xiǎoshí',
      items: [
        { q: '现在 (bây giờ)', answers: py('xiànzài', 'xian4zai4', 'xiàn zài', 'xian4 zai4'), hint: '4 + 4' },
        { q: '晚上 (buổi tối)', answers: py('wǎnshang', 'wan3shang', 'wan3shang5', 'wǎn shang', 'wan3 shang', 'wan3 shang5'), hint: '3 + nhẹ' },
        { q: '起床 (thức dậy)', answers: py('qǐchuáng', 'qi3chuang2', 'qǐ chuáng', 'qi3 chuang2'), hint: '3 + 2' },
        { q: '睡觉 (đi ngủ)', answers: py('shuìjiào', 'shui4jiao4', 'shuì jiào', 'shui4 jiao4'), hint: '4 + 4 (觉 đọc jiào!)' },
        { q: '休息 (nghỉ ngơi)', answers: py('xiūxi', 'xiu1xi', 'xiu1xi5', 'xiū xi', 'xiu1 xi', 'xiu1 xi5'), hint: '1 + nhẹ' },
        { q: '时候 (lúc, khi)', answers: py('shíhou', 'shi2hou', 'shi2hou5', 'shí hou', 'shi2 hou', 'shi2 hou5'), hint: '2 + nhẹ' },
        { q: '不上课 (không lên lớp)', answers: py('bú shàngkè', 'bu2 shang4ke4', 'búshàngkè', 'bú shàng kè', 'bu2 shang4 ke4'), hint: '不 biến điệu thanh 2 trước 上' },
        { q: '学习 (học tập)', answers: py('xuéxí', 'xue2xi2', 'xué xí', 'xue2 xi2'), hint: '2 + 2' },
      ],
    },

    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b7-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Đồng hồ chỉ 2:00 chiều. Nói thế nào?', ['下午二点', '下午两点', '两点下午', '下午两个点'], 1, 'Lớn → nhỏ (下午 + giờ) và 2 giờ dùng 两点.'),
        m('Đồng hồ chỉ 7:05. Nói thế nào?', ['七点五十分', '七点零五分', '七零点五分', '差五分七点'], 1, '7:05 chuẩn HSK là 七点零五分 (七点五十分 là 7:50, 差五分七点 là 6:55).'),
        m('差五分十点 là mấy giờ?', ['10:05', '9:55', '9:05', '10:55'], 1, '差五分十点 = 10 giờ kém 5 = 9:55.'),
        m('Chọn câu có trật tự **đúng**:', ['我吃午饭中午十二点。', '我中午吃午饭十二点。', '我中午十二点吃午饭。', '我在中午十二点吃午饭。'], 2, 'S + thời gian (lớn → nhỏ) + V, không thêm 在.'),
        m('"Bây giờ không phải 12 giờ, là 11 giờ rưỡi." — từ còn thiếu: 现在（　）十二点，是十一点半。', ['不', '没', '不是', '没有'], 2, 'Phủ định câu nói giờ dùng 不是.'),
        m('Chọn từ đúng: 我下午学习两（　）小时。', ['点', '分', '个', '口'], 2, '小时 đi với lượng từ 个: 两个小时.'),
        m('Bạn muốn hỏi "Khi nào mẹ bạn tan làm?":', ['你妈妈什么时候下班？', '你妈妈下班什么时候？', '你妈妈什么时候下班吗？', '你妈妈几点小时下班？'], 0, '什么时候 đặt trước động từ 下班, không thêm 吗.'),
        m('"Bà chủ làm từ 7 giờ sáng đến 9 giờ tối." — chọn câu đúng:', ['老板上班从早上七点到晚上九点。', '老板从早上七点到晚上九点上班。', '老板早上七点从到晚上九点上班。', '老板从九点晚上到七点早上上班。'], 1, '从 A 到 B đứng trước động từ 上班.'),
        m('Câu nào dùng **早上** và **上午** hợp lý nhất?', ['上午六点起床，早上十点上课。', '早上六点半起床，上午八点上课。', '晚上七点吃早饭，下午十点睡觉。', '中午八点上课，早上十二点吃午饭。'], 1, '早上 cho sáng sớm (5h–8h); 上午 cho buổi sáng lên lớp (8h–11h30).'),
        m('Phủ định của "大伟晚上十点睡觉" là:', ['大伟晚上十点不睡觉。', '大伟不晚上十点睡觉。', '大伟晚上十点没有睡觉吗。', '大伟晚上十点睡觉不。'], 0, '不 đứng ngay trước động từ 睡觉 (đọc bú shuìjiào).'),
        m('你中午有时间休息吗？— câu trả lời phủ định tự nhiên nhất:', ['不是。', '不有。', '没有，我中午很忙。', '不时间。'], 2, 'Câu hỏi 有 → đáp 有 / 没有.'),
        m('Câu nào **sai**?', ['我常常晚上十点半睡觉。', '明天上午八点我们上课。', '我休息两个小时。', '我学习两点。'], 3, '点 chỉ mốc giờ, không đếm thời lượng; "học 2 tiếng" phải là 学习两个小时.'),
      ],
    },

    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b7-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Bây giờ là bảy giờ năm phút.', chips: ['{现在|xiànzài}', '{七|qī}', '{点|diǎn}', '{零|líng}', '{五|wǔ}', '{分|fēn}'], answer: ['{现在|xiànzài}', '{七|qī}', '{点|diǎn}', '{零|líng}', '{五|wǔ}', '{分|fēn}'], ro: 'Xiànzài qī diǎn líng wǔ fēn.' },
        { vi: 'Bây giờ là mười hai giờ kém năm.', chips: ['{现在|xiànzài}', '{差|chà}', '{五|wǔ}', '{分|fēn}', '{十二|shí\'èr}', '{点|diǎn}'], answer: ['{现在|xiànzài}', '{差|chà}', '{五|wǔ}', '{分|fēn}', '{十二|shí\'èr}', '{点|diǎn}'], ro: "Xiànzài chà wǔ fēn shí'èr diǎn." },
        { vi: 'Bây giờ không phải tám giờ.', chips: ['{现在|xiànzài}', '{不|bú}', '{是|shì}', '{八|bā}', '{点|diǎn}', '{没有|méiyǒu}'], answer: ['{现在|xiànzài}', '{不|bú}', '{是|shì}', '{八|bā}', '{点|diǎn}'], ro: 'Xiànzài bú shì bā diǎn.' },
        { vi: 'Tôi ăn tối lúc sáu giờ rưỡi tối.', chips: ['{我|wǒ}', '{晚上|wǎnshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{吃|chī}', '{晚饭|wǎnfàn}'], answer: ['{我|wǒ}', '{晚上|wǎnshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{吃|chī}', '{晚饭|wǎnfàn}'], alt: [['{晚上|wǎnshang}', '{六|liù}', '{点|diǎn}', '{半|bàn}', '{我|wǒ}', '{吃|chī}', '{晚饭|wǎnfàn}']], ro: 'Wǒ wǎnshang liù diǎn bàn chī wǎnfàn.' },
        { vi: 'Mẹ tôi đi làm lúc tám giờ sáng.', chips: ['{我|wǒ}', '{妈妈|māma}', '{上午|shàngwǔ}', '{八|bā}', '{点|diǎn}', '{上班|shàngbān}'], answer: ['{我|wǒ}', '{妈妈|māma}', '{上午|shàngwǔ}', '{八|bā}', '{点|diǎn}', '{上班|shàngbān}'], ro: 'Wǒ māma shàngwǔ bā diǎn shàngbān.' },
        { vi: 'Buổi chiều tôi học hai tiếng đồng hồ.', chips: ['{我|wǒ}', '{下午|xiàwǔ}', '{学习|xuéxí}', '{两|liǎng}', '{个|ge}', '{小时|xiǎoshí}', '{点|diǎn}'], answer: ['{我|wǒ}', '{下午|xiàwǔ}', '{学习|xuéxí}', '{两|liǎng}', '{个|ge}', '{小时|xiǎoshí}'], alt: [['{下午|xiàwǔ}', '{我|wǒ}', '{学习|xuéxí}', '{两|liǎng}', '{个|ge}', '{小时|xiǎoshí}']], ro: 'Wǒ xiàwǔ xuéxí liǎng ge xiǎoshí.' },
        { vi: 'Đại Vĩ thường ngủ lúc mười hai giờ đêm.', chips: ['{大伟|Dàwěi}', '{常常|chángcháng}', '{晚上|wǎnshang}', '{十二|shí\'èr}', '{点|diǎn}', '{睡觉|shuìjiào}'], answer: ['{大伟|Dàwěi}', '{常常|chángcháng}', '{晚上|wǎnshang}', '{十二|shí\'èr}', '{点|diǎn}', '{睡觉|shuìjiào}'], ro: "Dàwěi chángcháng wǎnshang shí'èr diǎn shuìjiào." },
        { vi: 'Lan học từ bảy giờ rưỡi đến chín giờ rưỡi tối.', chips: ['{兰兰|Lánlan}', '{从|cóng}', '{晚上|wǎnshang}', '{七|qī}', '{点|diǎn}', '{半|bàn}', '{到|dào}', '{九|jiǔ}', '{点|diǎn}', '{半|bàn}', '{学习|xuéxí}'], answer: ['{兰兰|Lánlan}', '{从|cóng}', '{晚上|wǎnshang}', '{七|qī}', '{点|diǎn}', '{半|bàn}', '{到|dào}', '{九|jiǔ}', '{点|diǎn}', '{半|bàn}', '{学习|xuéxí}'], ro: 'Lánlan cóng wǎnshang qī diǎn bàn dào jiǔ diǎn bàn xuéxí.' },
      ],
    },

    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b7-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '两点 · 点半 · Lớn→nhỏ · Thời gian trước V · không 在 · 从…到… · 个小时 · 不是',
      items: [
        { q: '~~现在二点半。~~ (Bây giờ là 2 giờ rưỡi.)', answers: ['现在两点半。', '现在两点半'], hint: '2 giờ dùng 两' },
        { q: '~~现在不九点。~~ (Bây giờ không phải 9 giờ.)', answers: ['现在不是九点。', '现在不是九点'], hint: 'Phủ định giờ phải có 是' },
        { q: '~~我起床早上六点半。~~ (Sáng tôi dậy lúc 6 giờ rưỡi.)', answers: ['我早上六点半起床。', '早上六点半我起床。'], hint: 'Thời gian đứng TRƯỚC động từ' },
        { q: '~~我在八点上课。~~ (Tôi vào lớp lúc 8 giờ.)', answers: ['我八点上课。', '八点我上课。'], hint: 'Không thêm 在 trước giờ' },
        { q: '~~现在七半点。~~ (Bây giờ là 7 giờ rưỡi.)', answers: ['现在七点半。', '现在七点半'], hint: '半 đứng sau 点' },
        { q: '~~我们上课从八点到十一点半。~~ (Chúng tôi học từ 8 giờ đến 11 giờ rưỡi.)', answers: ['我们从八点到十一点半上课。', '从八点到十一点半我们上课。'], hint: '从…到… đứng TRƯỚC động từ' },
        { q: '~~我休息两点。~~ (Tôi nghỉ 2 tiếng đồng hồ.)', answers: ['我休息两个小时。', '我休息两个小时'], hint: 'Khoảng thời gian dùng 个小时' },
        { q: '~~今天八点上午上课。~~ (8 giờ sáng hôm nay vào lớp.)', answers: ['今天上午八点上课。', '今天上午八点上课'], hint: 'Xếp lớn → nhỏ: buổi trước giờ' },
      ],
    },

    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Một ngày bận rộn của Vương Minh và mẹ',
      intro: 'Vương Minh viết một đoạn ngắn kể lịch sinh hoạt trong ngày của hai mẹ con (mẹ là bác sĩ, Vương Minh là sinh viên). Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{我|wǒ}{叫|jiào}{王明|Wáng Míng}，{我|wǒ}{是|shì}{北京|Běijīng}{的|de}{大学生|dàxuéshēng}。{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{零|líng}{五|wǔ}{分|fēn}{和|hé}{爸爸|bàba}、{妈妈|māma}{吃|chī}{早饭|zǎofàn}。' },
        { label: 'B', text: '{上午|shàngwǔ}{我们|wǒmen}{从|cóng}{八|bā}{点|diǎn}{到|dào}{十一|shíyī}{点|diǎn}{半|bàn}{上课|shàngkè}。{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{我|wǒ}{和|hé}{兰兰|Lánlan}、{大伟|Dàwěi}{吃|chī}{午饭|wǔfàn}。{下午|xiàwǔ}{我|wǒ}{不|bú}{上课|shàngkè}，{我|wǒ}{从|cóng}{两|liǎng}{点|diǎn}{到|dào}{四|sì}{点|diǎn}{学习|xuéxí}，{五|wǔ}{点|diǎn}{半|bàn}{回家|huíjiā}。' },
        { label: 'C', text: '{我|wǒ}{妈妈|māma}{是|shì}{医生|yīshēng}，{她|tā}{很|hěn}{忙|máng}。{她|tā}{上午|shàngwǔ}{八|bā}{点|diǎn}{上班|shàngbān}，{下午|xiàwǔ}{五|wǔ}{点|diǎn}{下班|xiàbān}，{五|wǔ}{点|diǎn}{半|bàn}{也|yě}{回家|huíjiā}。{我们|wǒmen}{家|jiā}{晚上|wǎnshang}{六|liù}{点|diǎn}{半|bàn}{吃|chī}{晚饭|wǎnfàn}，{我|wǒ}{常常|chángcháng}{十|shí}{点|diǎn}{半|bàn}{睡觉|shuìjiào}。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b7-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('王明早上几点吃早饭？', ['6:30', '7:05', '7:50'], 1, 'Đoạn A: 七点零五分和爸爸、妈妈吃早饭。'),
        m('王明上午几点下课？', ['11:00', '11:30', '12:00'], 1, 'Đoạn B: 从八点到十一点半上课 → tan học lúc 11:30.'),
        m('王明下午学习几个小时？', ['一个小时', '两个小时', '三个小时'], 1, 'Đoạn B: 从两点到四点学习 = 2 tiếng đồng hồ.'),
        m('王明的妈妈下午几点下班？', ['4:00', '5:00', '5:30'], 1, 'Đoạn C: 下午五点下班 (5:30 là giờ về đến nhà).'),
        m('Câu nào **đúng** với bài đọc?', ['Buổi chiều Vương Minh vẫn lên lớp.', 'Vương Minh và mẹ cùng về nhà lúc 5:30 chiều.', 'Gia đình Vương Minh ăn tối lúc 7:00 tối.'], 1, 'Đoạn B & C: 王明五点半回家, mẹ cũng 五点半也回家. Buổi chiều Vương Minh 不上课, ăn tối lúc 六点半.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 7',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 7', 'Sang Bài 8 (多少钱 — mua sắm, 块/毛, 要, 这/那). Gọi 📞 CuongMini kể liền lịch một ngày của bạn trong 30 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng giờ kém 差 và kiểm tra lại mọi câu có thời gian đứng trước động từ.'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, đặc biệt ④ (thời gian trước V) và ⑤ (从…到… và 小时), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_7: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
