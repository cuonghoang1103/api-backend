/**
 * Bài 6 — HSK 1 · 今天几号: ngày, tháng, năm, thứ, 今天/明天/昨天, sinh nhật & lịch học (khoá CH).
 *
 * Phạm vi: từ Bài 1–5 (chào hỏi, 是, 不/也/呢, 有/没有, 的, số 0–99, 二/两, năm/tuổi) +
 * ngày tháng năm (…年…月…号/日), thứ trong tuần (星期一…星期六, 星期天/星期日),
 * trục ngày (前天/昨天/今天/明天/后天) và trục năm (去年/今年/明年), sinh nhật & lịch học
 * (生日, 新年, 课, 上课, 下课, 学校, 去, 回家, 休息, 放假, 考试, 见面, 时间, 时候, 知道).
 * Câu vị ngữ danh từ với ngày/tháng/thứ (khẳng định không cần 是, phủ định bắt buộc 不是),
 * trật tự thời gian LỚN → NHỎ, vị trí trạng ngữ thời gian TRƯỚC động từ.
 * Chưa dùng giờ phút 几点/点/分/半 (Bài 7), 这/那/多少钱 (Bài 8), 想/吃/喝 (Bài 9),
 * 在哪儿/上下里前后 (Bài 10), 了 quá khứ (Bài 15). Từ ngoài HSK 1 ghi "(từ mở rộng)".
 *
 * Quy ước pinyin như Bài 0–5: 3+3 ghi theo từ điển (你好 nǐ hǎo, 有几 yǒu jǐ);
 * 不 ghi theo cách đọc (不是 bú shì, 不去 bú qù, 不上课 bú shàngkè, 不忙 bù máng, 不知道 bù zhīdào);
 * 一 trong ngày/tháng/thứ giữ nguyên yī (一月 yī yuè, 一号 yī hào, 星期一 xīngqīyī, 十一月 shíyī yuè);
 * 一 đếm số lượng biến điệu như Bài 5 (一个 yí ge, 一天 yì tiān, 一年 yì nián);
 * số nhiều chữ viết liền (十五 shíwǔ, 十二 shí'èr, 二十一 èrshíyī).
 *
 * Sự thật cố định mới chốt ở Bài 6 (lịch thực tế năm 2026):
 * - Ngày bối cảnh Bài 6: thứ Năm, 15/10/2026 (二〇二六年十月十五号，星期四).
 * - Sinh nhật cố định: Lan 17/10 (十月十七号, năm 2026 là 星期六) · Vương Minh 12/3 (三月十二号) ·
 *   Anna 20/5 (五月二十号) · Đại Vĩ 8/8 (八月八号) · cô Lý 10/9 (九月十号, trùng Ngày Nhà giáo TQ).
 * - Lịch học lớp tiếng Trung: 星期一 đến 星期五 có tiết (上课), 星期六 và 星期天 nghỉ (休息 / 没有课).
 * - Ngày thi trong tuần bối cảnh: thứ Sáu 16/10/2026 (十月十六号，星期五).
 * - Năm 2025 (去年) Lan ở Việt Nam; năm 2026 (今年) học ở Bắc Kinh; Tết Dương lịch 1/1/2027 nghỉ lễ (放假).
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
  id: 'b6-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 今天几号 — Hôm nay ngày mấy, thứ mấy?',
  goal: 'Hỏi và nói được ngày, tháng, năm, thứ trong tuần; dùng 今天/明天/昨天/前天/后天; hỏi ngày sinh nhật và trao đổi lịch học, lịch thi, lịch nghỉ.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 6 học gì',
      items: [
        'Hỏi ngày tháng: **今天几月几号？** → **今天十月十五号。** — **tháng trước, ngày sau** (ngược tiếng Việt!).',
        'Hỏi thứ: **今天星期几？** → **今天星期四。** — thứ Hai là **星期一**, nên mọi thứ đều **nhỏ hơn tiếng Việt 1 số**; Chủ nhật là **星期天 / 星期日**.',
        'Trục thời gian: **前天** (hôm kia) · **昨天** (hôm qua) · **今天** (hôm nay) · **明天** (ngày mai) · **后天** (ngày kia) — và **去年 · 今年 · 明年**.',
        'Khẳng định ngày/thứ **không cần 是** (今天星期四。), nhưng phủ định **bắt buộc 不是** (明天不是星期六。).',
        'Từ chỉ thời gian đứng **TRƯỚC động từ**: **我明天去学校。** — không đặt cuối câu như tiếng Việt.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 6 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Xem lịch ở ký túc xá', 'Hỏi hôm nay ngày mấy, thứ mấy; hỏi và nói ngày sinh nhật; hẹn gặp cuối tuần', '今天几月几号？今天星期四。你的生日是几月几号？'],
        ['2. Trong lớp của cô Lý', 'Nghe thông báo lịch học, lịch thi, lịch nghỉ lễ; hỏi lại cho chắc ngày', '明天有考试吗？星期六不上课，大家休息。'],
        ['3. Nói chuyện với bà chủ quán', 'Kể về năm ngoái, năm nay, năm sau và dự định nghỉ Tết Dương lịch', '去年我在越南，今年在北京学习。明年一月一号放假。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → bấm nghe cả đoạn → nghe lại từng câu và đọc to theo 3 lần → tắt pinyin để tự đọc. Trong bài có nhiều **ngày tháng và thứ**: hãy vừa nghe vừa đối chiếu nhẩm sang tiếng Việt (nhớ: 星期四 = thứ **Năm**, không phải thứ Tư!).',
    },

    /* ── Tình huống 1 ── */
    { t: 'h', text: 'Tình huống 1 — Xem lịch ở ký túc xá: "Hôm nay ngày mấy?"' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Năm ngày 15 tháng 10 năm 2026, Anna sang phòng Lan rủ học bài. Nhìn tờ lịch treo tường, Anna chợt nhớ ra sinh nhật Lan sắp đến. Hai bạn tiện hỏi luôn sinh nhật của cả nhóm.',
    },
    {
      t: 'dialogue',
      title: '今天几月几号？— Hôm nay ngày mấy tháng mấy?',
      lines: [
        { who: '安娜 Anna', role: 'c', text: '{兰兰|Lánlan}，{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Lánlan, jīntiān jǐ yuè jǐ hào?', vi: 'Lan ơi, hôm nay ngày mấy tháng mấy thế?' },
        { who: '兰兰 Lan', role: 'a', text: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', ro: 'Jīntiān shí yuè shíwǔ hào.', vi: 'Hôm nay là ngày 15 tháng 10.' },
        { who: '安娜 Anna', role: 'c', text: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy?' },
        { who: '兰兰 Lan', role: 'a', text: '{今天|jīntiān}{星期四|xīngqīsì}。{昨天|zuótiān}{星期三|xīngqīsān}，{明天|míngtiān}{星期五|xīngqīwǔ}。', ro: 'Jīntiān xīngqīsì. Zuótiān xīngqīsān, míngtiān xīngqīwǔ.', vi: 'Hôm nay thứ Năm. Hôm qua thứ Tư, ngày mai thứ Sáu.' },
        { who: '安娜 Anna', role: 'c', text: '{后天|hòutiān}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}，{星期六|xīngqīliù}！{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Hòutiān shì shí yuè shíqī hào, xīngqīliù! Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Ngày kia là thứ Bảy, 17 tháng 10! Sinh nhật bạn là ngày mấy tháng mấy nhỉ?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}！{就是|jiù shì}{后天|hòutiān}！', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào! Jiù shì hòutiān!', vi: 'Sinh nhật mình là ngày 17 tháng 10! Chính là ngày kia đấy!' },
        { who: '安娜 Anna', role: 'c', text: '{太|tài}{好|hǎo}{了|le}！{星期六|xīngqīliù}{我们|wǒmen}{没有|méiyǒu}{课|kè}。{我们|wǒmen}{和|hé}{王明|Wáng Míng}、{大伟|Dàwěi}{见面|jiànmiàn}！', ro: 'Tài hǎo le! Xīngqīliù wǒmen méiyǒu kè. Wǒmen hé Wáng Míng, Dàwěi jiànmiàn!', vi: 'Tuyệt quá! Thứ Bảy chúng mình không có tiết. Chúng mình gặp mặt với Vương Minh và Đại Vĩ nhé!' },
        { who: '兰兰 Lan', role: 'a', text: '{好|hǎo}！{安娜|Ānnà}，{你|nǐ}{的|de}{生日|shēngrì}{呢|ne}？', ro: 'Hǎo! Ānnà, nǐ de shēngrì ne?', vi: 'Được đấy! Anna, còn sinh nhật bạn thì sao?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{五|wǔ}{月|yuè}{二十|èrshí}{号|hào}。{你|nǐ}{知道|zhīdào}{王明|Wáng Míng}{的|de}{生日|shēngrì}{吗|ma}？', ro: 'Wǒ de shēngrì shì wǔ yuè èrshí hào. Nǐ zhīdào Wáng Míng de shēngrì ma?', vi: 'Sinh nhật mình là ngày 20 tháng 5. Bạn có biết sinh nhật Vương Minh không?' },
        { who: '兰兰 Lan', role: 'a', text: '{知道|zhīdào}，{是|shì}{三|sān}{月|yuè}{十二|shí\'èr}{号|hào}。{大伟|Dàwěi}{的|de}{生日|shēngrì}{是|shì}{八|bā}{月|yuè}{八|bā}{号|hào}！', ro: "Zhīdào, shì sān yuè shí'èr hào. Dàwěi de shēngrì shì bā yuè bā hào!", vi: 'Biết chứ, là 12 tháng 3. Còn sinh nhật Đại Vĩ là ngày 8 tháng 8!' },
        { who: '安娜 Anna', role: 'c', text: '{八|bā}{月|yuè}{八|bā}{号|hào}！{八|bā}{是|shì}{个|ge}{好|hǎo}{数字|shùzì}！{兰兰|Lánlan}，{后天|hòutiān}{生日|shēngrì}{快乐|kuàilè}！', ro: 'Bā yuè bā hào! Bā shì ge hǎo shùzì! Lánlan, hòutiān shēngrì kuàilè!', vi: 'Ngày 8 tháng 8! 8 là con số đẹp! Lan ơi, ngày kia sinh nhật vui vẻ nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**今天几月几号？** — "hôm nay tháng mấy ngày mấy?" Tiếng Trung luôn đặt **tháng trước, ngày sau**: **十月十五号** = ngày 15 tháng 10. Hỏi ngày nói chuyện hàng ngày dùng **号** hào; viết trên giấy tờ dùng **日** rì.',
        '**今天星期四** — chú ý độ lệch: **星期一** = thứ Hai, **星期二** = thứ Ba, **星期三** = thứ Tư, **星期四** = thứ **Năm**, **星期五** = thứ Sáu, **星期六** = thứ Bảy. Trong câu khẳng định không bắt buộc có 是.',
        '**昨天 · 今天 · 明天 · 后天** — bốn mốc ngày liên tiếp: hôm qua, hôm nay, ngày mai, ngày kia. Thêm **前天** (hôm kia) là đủ 5 ngày.',
        '**星期六我们没有课** — từ chỉ thời gian (**星期六**) đứng ở **đầu câu** (hoặc ngay sau chủ ngữ: 我们星期六没有课), KHÔNG đứng cuối câu.',
        '**就是后天** — 就 jiù ("chính là") là từ HSK 1 dùng để nhấn mạnh; ở đây chỉ cần hiểu nghĩa "chính là ngày kia". **太好了** tài hǎo le = "tuyệt quá!" (học kỹ ở Bài 14).',
        '**生日快乐** shēngrì kuàilè = "chúc mừng sinh nhật / sinh nhật vui vẻ" (快乐 kuàilè — vui vẻ, từ mở rộng).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Jīntiān jǐ yuè jǐ hào?', vi: 'Hôm nay ngày mấy tháng mấy?' },
        { en: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。', ro: 'Jīntiān shí yuè shíwǔ hào, xīngqīsì.', vi: 'Hôm nay là thứ Năm, ngày 15 tháng 10.' },
        { en: '{昨天|zuótiān}{星期三|xīngqīsān}，{明天|míngtiān}{星期五|xīngqīwǔ}。', ro: 'Zuótiān xīngqīsān, míngtiān xīngqīwǔ.', vi: 'Hôm qua thứ Tư, ngày mai thứ Sáu.' },
        { en: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy?' },
        { en: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào.', vi: 'Sinh nhật của tôi là ngày 17 tháng 10.' },
        { en: '{星期六|xīngqīliù}{我们|wǒmen}{没有|méiyǒu}{课|kè}。', ro: 'Xīngqīliù wǒmen méiyǒu kè.', vi: 'Thứ Bảy chúng tôi không có tiết học.' },
      ],
    },

    /* ── Tình huống 2 ── */
    { t: 'h', text: 'Tình huống 2 — Trong lớp học: lịch thi và lịch nghỉ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Cuối buổi học sáng thứ Năm (15/10), cô Lý nhắc cả lớp về bài kiểm tra ngày mai và lịch nghỉ cuối tuần. Đại Vĩ hay quên ngày nên hỏi lại cô cho thật chắc.',
    },
    {
      t: 'dialogue',
      title: '明天有考试吗？— Ngày mai có thi không ạ?',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{同学|tóngxué}{们|men}，{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', ro: 'Tóngxuémen, jīntiān shí yuè shíwǔ hào, míngtiān shí yuè shíliù hào, wǒmen yǒu kǎoshì.', vi: 'Các em ơi, hôm nay 15 tháng 10, ngày mai 16 tháng 10 lớp mình có bài thi nhé.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{老师|lǎoshī}，{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}{吗|ma}？', ro: 'Lǎoshī, míngtiān bú shì xīngqīliù ma?', vi: 'Thưa cô, ngày mai không phải thứ Bảy sao ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不|bú}{是|shì}！{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}，{明天|míngtiān}{星期五|xīngqīwǔ}！', ro: 'Bú shì! Míngtiān bú shì xīngqīliù, míngtiān xīngqīwǔ!', vi: 'Không phải! Ngày mai không phải thứ Bảy, ngày mai là thứ Sáu!' },
        { who: '王明 Vương Minh', role: 'b', text: '{大伟|Dàwěi}，{你|nǐ}{昨天|zuótiān}{没有|méiyǒu}{去|qù}{学校|xuéxiào}{吗|ma}？{今天|jīntiān}{才|cái}{星期四|xīngqīsì}！', ro: 'Dàwěi, nǐ zuótiān méiyǒu qù xuéxiào ma? Jīntiān cái xīngqīsì!', vi: 'Đại Vĩ ơi, hôm qua cậu không đi học à? Hôm nay mới thứ Năm thôi!' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{对不起|duìbuqǐ}，{老师|lǎoshī}！{我|wǒ}{这|zhè}{几|jǐ}{天|tiān}{很|hěn}{忙|máng}。{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{上课|shàngkè}{吗|ma}？', ro: 'Duìbuqǐ, lǎoshī! Wǒ zhè jǐ tiān hěn máng. Xīngqīliù hé xīngqītiān shàngkè ma?', vi: 'Em xin lỗi cô! Mấy hôm nay em bận quá. Thứ Bảy và Chủ nhật có lên lớp không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不|bú}{上课|shàngkè}。{周末|zhōumò}{没有|méiyǒu}{课|kè}，{大家|dàjiā}{休息|xiūxi}。', ro: 'Bú shàngkè. Zhōumò méiyǒu kè, dàjiā xiūxi.', vi: 'Không lên lớp. Cuối tuần không có tiết, mọi người nghỉ ngơi.' },
        { who: '兰兰 Lan', role: 'a', text: '{老师|lǎoshī}，{我们|wǒmen}{星期一|xīngqīyī}{去|qù}{学校|xuéxiào}{吗|ma}？', ro: 'Lǎoshī, wǒmen xīngqīyī qù xuéxiào ma?', vi: 'Thưa cô, thứ Hai chúng em đi học bình thường ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{去|qù}。{十|shí}{月|yuè}{十九|shíjiǔ}{号|hào}{星期一|xīngqīyī}，{我们|wǒmen}{上课|shàngkè}。{好|hǎo}，{今天|jīntiān}{下课|xiàkè}！', ro: 'Qù. Shí yuè shíjiǔ hào xīngqīyī, wǒmen shàngkè. Hǎo, jīntiān xiàkè!', vi: 'Có chứ. Thứ Hai ngày 19 tháng 10 chúng ta lên lớp. Thôi, hôm nay tan học!' },
        { who: '兰兰 Lan', role: 'a', text: '{谢谢|xièxie}{老师|lǎoshī}！{老师|lǎoshī}{明天|míngtiān}{见|jiàn}！', ro: 'Xièxie lǎoshī! Lǎoshī míngtiān jiàn!', vi: 'Em cảm ơn cô! Chào cô, hẹn ngày mai ạ!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**明天不是星期六** — phủ định câu ngày/tháng/thứ **bắt buộc dùng 不是**, tuyệt đối không nói ~~明天不星期六~~.',
        '**星期六和星期天** — Chủ nhật nói là **星期天** xīngqītiān; trên bảng lịch hoặc văn bản trang trọng hay viết **星期日** xīngqīrì. Cả hai đều có nghĩa là Chủ nhật.',
        '**不上课** bú shàngkè — 上 thanh 4 nên 不 đổi thành **bú**. Cặp động từ đối lập: **上课** (vào học / lên lớp) ↔ **下课** (tan học / hết tiết).',
        '**周末** zhōumò = cuối tuần (từ mở rộng — gồm thứ Bảy và Chủ nhật). **休息** xiūxi = nghỉ ngơi (chữ 息 đọc nhẹ).',
        '**前天** qiántiān = hôm kia (trước hôm qua). **这几天** zhè jǐ tiān = "mấy ngày gần đây" (这 học kỹ ở Bài 8); **才** cái = "mới" (từ mở rộng, nhấn thời gian còn sớm hơn người nghe tưởng).',
        '**十月十九号星期一** — ghi nhớ trật tự **tháng → ngày → thứ**: 十月 (tháng 10) → 十九号 (ngày 19) → 星期一 (thứ Hai).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{明天|míngtiān}{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', ro: 'Míngtiān wǒmen yǒu kǎoshì.', vi: 'Ngày mai chúng tôi có bài thi.' },
        { en: '{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}，{是|shì}{星期五|xīngqīwǔ}。', ro: 'Míngtiān bú shì xīngqīliù, shì xīngqīwǔ.', vi: 'Ngày mai không phải thứ Bảy, là thứ Sáu.' },
        { en: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{不|bú}{上课|shàngkè}。', ro: 'Xīngqīliù hé xīngqītiān bú shàngkè.', vi: 'Thứ Bảy và Chủ nhật không lên lớp.' },
        { en: '{周末|zhōumò}{大家|dàjiā}{休息|xiūxi}。', ro: 'Zhōumò dàjiā xiūxi.', vi: 'Cuối tuần mọi người nghỉ ngơi.' },
        { en: '{我们|wǒmen}{星期一|xīngqīyī}{去|qù}{学校|xuéxiào}。', ro: 'Wǒmen xīngqīyī qù xuéxiào.', vi: 'Thứ Hai chúng tôi đi đến trường.' },
        { en: '{今天|jīntiān}{下课|xiàkè}！{明天|míngtiān}{见|jiàn}！', ro: 'Jīntiān xiàkè! Míngtiān jiàn!', vi: 'Hôm nay tan học! Ngày mai gặp lại!' },
      ],
    },

    /* ── Tình huống 3 ── */
    { t: 'h', text: 'Tình huống 3 — Ở quán ăn: năm ngoái, năm nay và Tết Dương lịch' },
    {
      t: 'p',
      text: '**Bối cảnh.** Chiều thứ Năm sau giờ học, Lan và Vương Minh ghé quán ăn của bà chủ gần trường. Bà chủ hỏi Lan về ngày nghỉ lễ cuối năm và kế hoạch về Việt Nam thăm nhà.',
    },
    {
      t: 'dialogue',
      title: '新年放假吗？— Năm mới có được nghỉ lễ không?',
      lines: [
        { who: '老板 Bà chủ quầy', role: 'c', text: '{兰兰|Lánlan}，{王明|Wáng Míng}，{你们|nǐmen}{好|hǎo}！{今天|jīntiān}{不|bù}{忙|máng}{吗|ma}？', ro: 'Lánlan, Wáng Míng, nǐmen hǎo! Jīntiān bù máng ma?', vi: 'Chào Lan, chào Vương Minh! Hôm nay hai cháu không bận à?' },
        { who: '兰兰 Lan', role: 'a', text: '{老板|lǎobǎn}{好|hǎo}！{今天|jīntiān}{很|hěn}{忙|máng}，{明天|míngtiān}{我们|wǒmen}{考试|kǎoshì}。', ro: 'Lǎobǎn hǎo! Jīntiān hěn máng, míngtiān wǒmen kǎoshì.', vi: 'Cháu chào cô chủ! Hôm nay bận lắm ạ, ngày mai chúng cháu thi.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{加油|jiāyóu}！{兰兰|Lánlan}，{你|nǐ}{今年|jīnnián}{回家|huíjiā}{吗|ma}？', ro: 'Jiāyóu! Lánlan, nǐ jīnnián huíjiā ma?', vi: 'Cố lên nhé! Lan ơi, năm nay cháu có về nhà không?' },
        { who: '兰兰 Lan', role: 'a', text: '{今年|jīnnián}{不|bù}{回家|huíjiā}。{去年|qùnián}{我|wǒ}{没有|méiyǒu}{来|lái}{北京|Běijīng}，{今年|jīnnián}{九|jiǔ}{月|yuè}{我|wǒ}{去|qù}{学校|xuéxiào}{上课|shàngkè}。', ro: 'Jīnnián bù huíjiā. Qùnián wǒ méiyǒu lái Běijīng, jīnnián jiǔ yuè wǒ qù xuéxiào shàngkè.', vi: 'Năm nay cháu không về nhà ạ. Năm ngoái cháu chưa sang Bắc Kinh, tháng Chín năm nay cháu mới vào trường học.' },
        { who: '王明 Vương Minh', role: 'b', text: '{明年|míngnián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}，{学校|xuéxiào}{放假|fàngjià}！', ro: 'Míngnián yī yuè yī hào shì xīnnián, xuéxiào fàngjià!', vi: 'Ngày 1 tháng 1 năm sau là Tết Dương lịch, trường được nghỉ lễ đấy ạ!' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{二〇二七|èr líng èr qī}{年|nián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{星期|xīngqī}{几|jǐ}？', ro: 'Èr líng èr qī nián yī yuè yī hào shì xīngqī jǐ?', vi: 'Ngày 1 tháng 1 năm 2027 là thứ mấy nhỉ?' },
        { who: '王明 Vương Minh', role: 'b', text: '{我|wǒ}{不|bù}{知道|zhīdào}，{是|shì}{星期五|xīngqīwǔ}{吗|ma}？', ro: 'Wǒ bù zhīdào, shì xīngqīwǔ ma?', vi: 'Cháu không chắc, có phải thứ Sáu không ạ?' },
        { who: '兰兰 Lan', role: 'a', text: '{对|duì}，{是|shì}{星期五|xīngqīwǔ}！{星期五|xīngqīwǔ}、{星期六|xīngqīliù}、{星期天|xīngqītiān}，{我们|wǒmen}{放假|fàngjià}{三|sān}{天|tiān}！', ro: 'Duì, shì xīngqīwǔ! Xīngqīwǔ, xīngqīliù, xīngqītiān, wǒmen fàngjià sān tiān!', vi: 'Đúng rồi, là thứ Sáu! Thứ Sáu, thứ Bảy, Chủ nhật, chúng cháu được nghỉ ba ngày!' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{真|zhēn}{好|hǎo}！{放假|fàngjià}{的|de}{时候|shíhou}，{你们|nǐmen}{有|yǒu}{时间|shíjiān}{来|lái}{我|wǒ}{的|de}{饭馆|fànguǎn}！', ro: 'Zhēn hǎo! Fàngjià de shíhou, nǐmen yǒu shíjiān lái wǒ de fànguǎn!', vi: 'Thích thật! Lúc được nghỉ lễ, hai cháu có thời gian thì ghé quán cô chơi nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**去年 · 今年 · 明年** — năm ngoái (2025) · năm nay (2026) · năm sau (2027). Ghép với tháng/ngày luôn đi từ **lớn → nhỏ**: **今年九月** (tháng 9 năm nay), **明年一月一号** (ngày 1 tháng 1 năm sau).',
        '**一月一号** đọc **yī yuè yī hào** — trong ngày tháng (số thứ tự), **一 giữ nguyên thanh 1 (yī)**, KHÔNG đổi sang yí hay yì!',
        '**二〇二七年** èr líng èr qī nián — năm luôn đọc **từng chữ số** rồi thêm 年, không đọc "hai nghìn linh hai mươi bảy".',
        '**放假三天** — "nghỉ lễ ba ngày". Chữ **天** (ngày) tự làm lượng từ nên nói thẳng **三天** sān tiān (KHÔNG có 个: ~~三个天~~!). Tương tự: **一年** yì nián (một năm).',
        '**放假的时候** — **…的时候** (de shíhou) = "lúc …, khi …". Ở Bài 6 ta làm quen trước cụm này; sẽ luyện kỹ hơn ở các bài sau. **有时间** = có thời gian.',
        '**加油** jiāyóu = "cố lên!" (nghĩa đen: đổ thêm dầu — từ mở rộng rất hay dùng trong đời sống). **来** lái = đến (ngược với 去 qù = đi).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{去年|qùnián}、{今年|jīnnián}、{明年|míngnián}', ro: 'qùnián, jīnnián, míngnián', vi: 'năm ngoái, năm nay, năm sau' },
        { en: '{二〇二七|èr líng èr qī}{年|nián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{星期五|xīngqīwǔ}。', ro: 'Èr líng èr qī nián yī yuè yī hào shì xīngqīwǔ.', vi: 'Ngày 1 tháng 1 năm 2027 là thứ Sáu.' },
        { en: '{今年|jīnnián}{我|wǒ}{不|bù}{回家|huíjiā}。', ro: 'Jīnnián wǒ bù huíjiā.', vi: 'Năm nay tôi không về nhà.' },
        { en: '{新年|xīnnián}{我们|wǒmen}{放假|fàngjià}{三|sān}{天|tiān}。', ro: 'Xīnnián wǒmen fàngjià sān tiān.', vi: 'Tết Dương lịch chúng tôi nghỉ lễ ba ngày.' },
        { en: '{你|nǐ}{明天|míngtiān}{有|yǒu}{时间|shíjiān}{吗|ma}？', ro: 'Nǐ míngtiān yǒu shíjiān ma?', vi: 'Ngày mai bạn có thời gian không?' },
        { en: '{我|wǒ}{不|bù}{知道|zhīdào}。', ro: 'Wǒ bù zhīdào.', vi: 'Tôi không biết.' },
      ],
    },

    /* ── Văn hoá ── */
    { t: 'h', text: 'Văn hoá: lịch, ngày lễ Trung Quốc và cách gọi thứ trong đời sống' },
    {
      t: 'p',
      text: 'Giống Việt Nam, người Trung Quốc dùng **song song hai loại lịch**: **dương lịch** (公历 gōnglì — từ mở rộng) cho công việc, trường học, giấy tờ, và **âm lịch** (农历 nónglì — từ mở rộng) cho các ngày lễ truyền thống và sinh nhật của nhiều người lớn tuổi. Chú ý: **新年** xīnnián thường chỉ Tết Dương lịch (1/1 — còn gọi là 元旦 Yuándàn), còn Tết Nguyên đán gọi là **春节** Chūnjié (Xuân tiết — từ mở rộng).',
    },
    {
      t: 'p',
      text: 'Ngoài **星期** (dùng chuẩn trong HSK và toàn quốc), trong đời sống bạn sẽ nghe hai cách gọi thứ khác: **周** zhōu (rất gọn: 周一 thứ Hai, 周六 thứ Bảy, 周日/周天 Chủ nhật) và **礼拜** lǐbài (khẩu ngữ thân mật: 礼拜一, 礼拜天 — từ mở rộng). Ở HSK 1 bạn chỉ cần dùng thành thạo **星期**, hai cách kia nghe hiểu là đủ.',
    },
    {
      t: 'table',
      caption: 'Một số ngày lễ lớn dễ nhớ ở Trung Quốc (trật tự tháng → ngày)',
      head: ['Ngày', 'Tiếng Trung', 'Pinyin', 'Ý nghĩa'],
      rows: [
        ['1 tháng 1', '一月一号 · 新年', 'yī yuè yī hào · xīnnián', 'Tết Dương lịch (nghỉ 1–3 ngày)'],
        ['1 tháng 5', '五月一号 · 劳动节', 'wǔ yuè yī hào · Láodòngjié', 'Quốc tế Lao động (từ mở rộng)'],
        ['10 tháng 9', '九月十号 · 教师节', 'jiǔ yuè shí hào · Jiàoshījié', 'Ngày Nhà giáo Trung Quốc — trùng sinh nhật cô Lý! (từ mở rộng)'],
        ['1 tháng 10', '十月一号 · 国庆节', 'shí yuè yī hào · Guóqìngjié', 'Quốc khánh Trung Quốc — tuần lễ vàng nghỉ 7 ngày (từ mở rộng)'],
        ['2 tháng 9', '九月二号 · 越南国庆节', 'jiǔ yuè èr hào · Yuènán Guóqìngjié', 'Quốc khánh Việt Nam'],
      ],
    },
    {
      t: 'note',
      title: 'Ghi nhớ văn hoá khi nói ngày tháng',
      items: [
        '**Viết ngày trên đơn từ, vé tàu, lịch**: Trung Quốc dùng **2026年10月15日** (chữ **日** rì) — khác thói quen viết 15/10/2026 của Việt Nam. Khi đọc ngày 10/08 trên bảng Trung Quốc, đó là **ngày 8 tháng 10** chứ không phải 10 tháng 8!',
        '**Chúc sinh nhật**: câu phổ biến nhất là **生日快乐！** (shēngrì kuàilè) hoặc **祝你生日快乐！** (zhù nǐ shēngrì kuàilè — chúc bạn sinh nhật vui vẻ; 祝 = CHÚC, từ mở rộng).',
        '**5月20日 (520)**: đọc là wǔ èr líng, gần âm **我爱你 wǒ ài nǐ** (anh yêu em / em yêu anh) → giới trẻ Trung Quốc coi 20/5 như "ngày tỏ tình" (trùng sinh nhật Anna!).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{生日|shēngrì}{快乐|kuàilè}！', ro: 'Shēngrì kuàilè!', vi: 'Chúc mừng sinh nhật! (快乐 — từ mở rộng)' },
        { en: '{新年|xīnnián}{快乐|kuàilè}！', ro: 'Xīnnián kuàilè!', vi: 'Chúc mừng năm mới!' },
        { en: '{九|jiǔ}{月|yuè}{十|shí}{号|hào}{是|shì}{李|Lǐ}{老师|lǎoshī}{的|de}{生日|shēngrì}。', ro: 'Jiǔ yuè shí hào shì Lǐ lǎoshī de shēngrì.', vi: 'Ngày 10 tháng 9 là sinh nhật của cô Lý.' },
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b6-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 6 — 30 từ mới + 4 từ ôn: ngày, tháng, thứ, sinh nhật, lịch học',
  goal: 'Nghe, phát âm đúng thanh và dùng thành thạo 30 từ mới của Bài 6 (kèm ôn lại 4 từ thời gian đã học ở Bài 1 và Bài 5) để nói ngày tháng, thứ và lịch sinh hoạt.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Trục ngày 5 mốc**: 前天 (hôm kia) → 昨天 (hôm qua) → **今天** (hôm nay) → 明天 (ngày mai, Bài 1) → 后天 (ngày kia).',
        '**Trục năm 3 mốc**: 去年 (năm ngoái) → 今年 (năm nay, Bài 5) → 明年 (năm sau).',
        '**Tháng và ngày**: số + **月** (tháng) · số + **号** (ngày — nói) / **日** (ngày — viết).',
        '**Thứ trong tuần**: **星期** + 一/二/三/四/五/六 · Chủ nhật: **星期天 / 星期日** — chú ý xīngqī là **hai thanh 1 cao đều**.',
        'Mỗi từ: 🔊 nghe → đọc to 3 lần → đọc cả câu ví dụ → bấm **Che nghĩa** để tự kiểm tra.',
      ],
    },

    { t: 'h', text: 'Nhóm 1 — Ngày, tháng, năm, thứ (13 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{今天|jīntiān}', pos: 'danh từ (thời gian)', ipa: 'jīntiān', vi: 'hôm nay', ex: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', exRo: 'Jīntiān shí yuè shíwǔ hào.', exVi: 'Hôm nay là ngày 15 tháng 10.', more: 'Hán Việt: **KIM THIÊN** (今 = nay, 天 = ngày). Hai thanh 1 cao phẳng — giữ giọng đều cả hai âm.' },
        { w: '{昨天|zuótiān}', pos: 'danh từ (thời gian)', ipa: 'zuótiān', vi: 'hôm qua', ex: '{昨天|zuótiān}{星期三|xīngqīsān}，{很|hěn}{冷|lěng}。', exRo: 'Zuótiān xīngqīsān, hěn lěng.', exVi: 'Hôm qua là thứ Tư, trời rất lạnh.', more: 'Hán Việt: **TẠC THIÊN**. **z** thẳng lưỡi không bật hơi + thanh 2 đi lên (zuó), rồi tiān cao phẳng.' },
        { w: '{前天|qiántiān}', pos: 'danh từ (thời gian)', ipa: 'qiántiān', vi: 'hôm kia (trước hôm qua)', ex: '{前天|qiántiān}{是|shì}{十|shí}{月|yuè}{十三|shísān}{号|hào}。', exRo: 'Qiántiān shì shí yuè shísān hào.', exVi: 'Hôm kia là ngày 13 tháng 10.', more: 'Hán Việt: **TIỀN THIÊN** (前 = trước). **q** bật hơi, thanh 2. Trái nghĩa với 后天.' },
        { w: '{后天|hòutiān}', pos: 'danh từ (thời gian)', ipa: 'hòutiān', vi: 'ngày kia (sau ngày mai)', ex: '{后天|hòutiān}{是|shì}{兰兰|Lánlan}{的|de}{生日|shēngrì}。', exRo: 'Hòutiān shì Lánlan de shēngrì.', exVi: 'Ngày kia là sinh nhật của Lan.', more: 'Hán Việt: **HẬU THIÊN** (后 = sau). Thanh 4 hạ mạnh rồi thanh 1 cao.' },
        { w: '{天|tiān}', pos: 'danh từ / lượng từ', ipa: 'tiān', vi: 'ngày; trời', ex: '{我们|wǒmen}{放假|fàngjià}{三|sān}{天|tiān}。', exRo: 'Wǒmen fàngjià sān tiān.', exVi: 'Chúng tôi được nghỉ lễ ba ngày.', more: 'Hán Việt: **THIÊN** (thiên nhiên). Tự làm lượng từ: **一天 yì tiān** (một ngày), **两天 liǎng tiān** (hai ngày) — KHÔNG dùng 个 (~~三个天~~).' },
        { w: '{月|yuè}', pos: 'danh từ', ipa: 'yuè', vi: 'tháng; mặt trăng', ex: '{今年|jīnnián}{十|shí}{月|yuè}{很|hěn}{好|hǎo}。', exRo: 'Jīnnián shí yuè hěn hǎo.', exVi: 'Tháng Mười năm nay rất đẹp.', more: 'Hán Việt: **NGUYỆT**. Ghép tên tháng: 一月 → 十二月 (tháng 2 là **二月**, không dùng 两!). Đếm số tháng mới thêm 个: **一个月** yí ge yuè, **两个月**.' },
        { w: '{日|rì}', pos: 'danh từ', ipa: 'rì', vi: 'ngày (văn viết, giấy tờ); mặt trời', ex: '{二〇二六|èr líng èr liù}{年|nián}{十|shí}{月|yuè}{十五|shíwǔ}{日|rì}', exRo: 'èr líng èr liù nián shí yuè shíwǔ rì', exVi: 'ngày 15 tháng 10 năm 2026 (dạng viết)', more: 'Hán Việt: **NHẬT** (nhật ký, sinh nhật 生日). Âm **r** uốn lưỡi, thanh 4. Khẩu ngữ dùng 号, giấy tờ/lịch dùng 日.' },
        { w: '{日期|rìqī}', pos: 'danh từ', ipa: 'rìqī', vi: 'ngày tháng, ngày hẹn', ex: '{考试|kǎoshì}{的|de}{日期|rìqī}{是|shì}{十|shí}{月|yuè}{十六|shíliù}{号|hào}。', exRo: 'Kǎoshì de rìqī shì shí yuè shíliù hào.', exVi: 'Ngày thi là ngày 16 tháng 10.', more: 'Hán Việt: **NHẬT KỲ**. Hay gặp trên biểu mẫu, vé, đề thi (ghi mục 日期 = ngày tháng).' },
        { w: '{去年|qùnián}', pos: 'danh từ (thời gian)', ipa: 'qùnián', vi: 'năm ngoái', ex: '{去年|qùnián}{我|wǒ}{十九|shíjiǔ}{岁|suì}。', exRo: 'Qùnián wǒ shíjiǔ suì.', exVi: 'Năm ngoái tôi 19 tuổi.', more: 'Hán Việt: **KHỨ NIÊN** (去 = đã qua). Thanh 4 + thanh 2. Nhớ qù đọc âm **ü** (bỏ hai chấm sau q).' },
        { w: '{明年|míngnián}', pos: 'danh từ (thời gian)', ipa: 'míngnián', vi: 'năm sau, sang năm', ex: '{明年|míngnián}{我|wǒ}{二十一|èrshíyī}{岁|suì}。', exRo: 'Míngnián wǒ èrshíyī suì.', exVi: 'Sang năm tôi 21 tuổi.', more: 'Hán Việt: **MINH NIÊN** (giống 明天 = ngày mai). Hai thanh 2 đi lên.' },
        { w: '{星期|xīngqī}', pos: 'danh từ', ipa: 'xīngqī', vi: 'tuần, thứ (trong tuần)', ex: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', exRo: 'Jīntiān xīngqī jǐ?', exVi: 'Hôm nay là thứ mấy?', more: 'Hán Việt: **TINH KỲ** (星 = sao, 期 = kỳ). Ghép thứ: 星期一 … 星期六. Đếm tuần dùng 个: **一个星期** yí ge xīngqī (một tuần).' },
        { w: '{星期天|xīngqītiān}', pos: 'danh từ', ipa: 'xīngqītiān', vi: 'Chủ nhật (khẩu ngữ)', ex: '{星期天|xīngqītiān}{我|wǒ}{不|bú}{去|qù}{学校|xuéxiào}。', exRo: 'Xīngqītiān wǒ bú qù xuéxiào.', exVi: 'Chủ nhật tôi không đi đến trường.', more: 'Ba thanh 1 liền nhau — giữ cao và phẳng! Tuyệt đối KHÔNG nói ~~星期七~~.' },
        { w: '{星期日|xīngqīrì}', pos: 'danh từ', ipa: 'xīngqīrì', vi: 'Chủ nhật (trang trọng, văn viết)', ex: '{十|shí}{月|yuè}{十八|shíbā}{日|rì}{是|shì}{星期日|xīngqīrì}。', exRo: 'Shí yuè shíbā rì shì xīngqīrì.', exVi: 'Ngày 18 tháng 10 là Chủ nhật.', more: 'Hán Việt: **TINH KỲ NHẬT**. Đồng nghĩa với 星期天; hay gặp trên bảng thông báo, lịch, bài thi đọc.' },
      ],
    },

    { t: 'h', text: 'Nhóm 2 — Sinh nhật, dịp đặc biệt và thời gian (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{生日|shēngrì}', pos: 'danh từ', ipa: 'shēngrì', vi: 'sinh nhật', ex: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', exRo: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', exVi: 'Sinh nhật của bạn là ngày mấy tháng mấy?', more: 'Hán Việt: **SINH NHẬT** — giống hệt tiếng Việt! Nói ngày sinh nhật thường dùng **是**: 我的生日是十月十七号.' },
        { w: '{新年|xīnnián}', pos: 'danh từ', ipa: 'xīnnián', vi: 'năm mới, Tết Dương lịch', ex: '{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}。', exRo: 'Yī yuè yī hào shì xīnnián.', exVi: 'Ngày 1 tháng 1 là năm mới (Tết Dương lịch).', more: 'Hán Việt: **TÂN NIÊN**. Chúc năm mới: **新年快乐！** Tết Nguyên đán là 春节 Chūnjié (từ mở rộng).' },
        { w: '{时间|shíjiān}', pos: 'danh từ', ipa: 'shíjiān', vi: 'thời gian', ex: '{你|nǐ}{星期六|xīngqīliù}{有|yǒu}{时间|shíjiān}{吗|ma}？', exRo: 'Nǐ xīngqīliù yǒu shíjiān ma?', exVi: 'Thứ Bảy bạn có thời gian (có rảnh) không?', more: 'Hán Việt: **THỜI GIAN** — y hệt tiếng Việt! Cụm cực hay dùng: **有时间** (có thời gian, rảnh) ↔ **没有时间** (không có thời gian, bận).' },
        { w: '{时候|shíhou}', pos: 'danh từ', ipa: 'shíhou', vi: 'lúc, khi', ex: '{放假|fàngjià}{的|de}{时候|shíhou}，{我|wǒ}{回家|huíjiā}。', exRo: 'Fàngjià de shíhou, wǒ huíjiā.', exVi: 'Khi được nghỉ lễ, tôi về nhà.', more: 'Hán Việt: **THỜI HẬU**. 候 đọc nhẹ (**shíhou**). Hỏi "khi nào?": **什么时候** shénme shíhou — sẽ dùng rất nhiều từ Bài 7 trở đi.' },
        { w: '{见面|jiànmiàn}', pos: 'động từ', ipa: 'jiànmiàn', vi: 'gặp mặt', ex: '{我们|wǒmen}{星期六|xīngqīliù}{见面|jiànmiàn}！', exRo: 'Wǒmen xīngqīliù jiànmiàn!', exVi: 'Thứ Bảy chúng mình gặp mặt nhé!', more: '见 (**KIẾN** — gặp, Bài 1) + 面 (mặt). Hai thanh 4. **Lưu ý**: KHÔNG nói ~~见面你~~; nói **我们见面** hoặc **我跟/和你见面**.' },
        { w: '{快乐|kuàilè}', pos: 'tính từ', ipa: 'kuàilè', vi: 'vui vẻ, hạnh phúc (từ mở rộng)', ex: '{兰兰|Lánlan}，{生日|shēngrì}{快乐|kuàilè}！', exRo: 'Lánlan, shēngrì kuàilè!', exVi: 'Lan ơi, chúc mừng sinh nhật!', more: 'Hán Việt: **KHOÁI LẠC** (từ mở rộng, HSK 2). Dùng trong lời chúc: 生日快乐, 新年快乐, 周末快乐!' },
        { w: '{周末|zhōumò}', pos: 'danh từ (thời gian)', ipa: 'zhōumò', vi: 'cuối tuần (từ mở rộng)', ex: '{周末|zhōumò}{我们|wǒmen}{不|bú}{上课|shàngkè}。', exRo: 'Zhōumò wǒmen bú shàngkè.', exVi: 'Cuối tuần chúng tôi không lên lớp.', more: 'Hán Việt: **CHU MẠT** (周 = tuần, 末 = cuối — từ mở rộng, HSK 2). Gồm thứ Bảy và Chủ nhật.' },
      ],
    },

    { t: 'h', text: 'Nhóm 3 — Lịch học, hoạt động theo ngày (10 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{课|kè}', pos: 'danh từ', ipa: 'kè', vi: 'tiết học, bài học, môn học', ex: '{今天|jīntiān}{我|wǒ}{有|yǒu}{课|kè}，{明天|míngtiān}{没有|méiyǒu}{课|kè}。', exRo: 'Jīntiān wǒ yǒu kè, míngtiān méiyǒu kè.', exVi: 'Hôm nay tôi có tiết học, ngày mai không có tiết.', more: 'Hán Việt: **KHOÁ** (khoá học). **有课** = có tiết · **没有课** = không có tiết. **k** bật hơi mạnh.' },
        { w: '{上课|shàngkè}', pos: 'động từ', ipa: 'shàngkè', vi: 'lên lớp, vào học', ex: '{我们|wǒmen}{星期一|xīngqīyī}{上课|shàngkè}。', exRo: 'Wǒmen xīngqīyī shàngkè.', exVi: 'Thứ Hai chúng tôi lên lớp.', more: 'Hán Việt: **THƯỢNG KHOÁ**. Phủ định: **不上课** bú shàngkè (不 → bú vì 上 thanh 4). Dùng cho cả học sinh ("đi học") lẫn giáo viên ("dạy lớp").' },
        { w: '{下课|xiàkè}', pos: 'động từ', ipa: 'xiàkè', vi: 'tan học, hết giờ học', ex: '{好|hǎo}，{今天|jīntiān}{下课|xiàkè}！', exRo: 'Hǎo, jīntiān xiàkè!', exVi: 'Được rồi, hôm nay tan học!', more: 'Hán Việt: **HẠ KHOÁ**. Trái nghĩa với 上课. Cô giáo nói 下课! là kết thúc buổi học.' },
        { w: '{学校|xuéxiào}', pos: 'danh từ', ipa: 'xuéxiào', vi: 'trường học', ex: '{星期天|xīngqītiān}{我|wǒ}{不|bú}{去|qù}{学校|xuéxiào}。', exRo: 'Xīngqītiān wǒ bú qù xuéxiào.', exVi: 'Chủ nhật tôi không đi đến trường.', more: 'Hán Việt: **HỌC HIỆU**. **去学校** = đi đến trường · **我们学校** = trường của chúng tôi (bỏ 的 như Bài 4).' },
        { w: '{去|qù}', pos: 'động từ', ipa: 'qù', vi: 'đi (đến một nơi)', ex: '{明天|míngtiān}{我|wǒ}{去|qù}{北京|Běijīng}。', exRo: 'Míngtiān wǒ qù Běijīng.', exVi: 'Ngày mai tôi đi Bắc Kinh.', more: 'Hán Việt: **KHỨ** (quá khứ). Mẫu: **去 + nơi chốn** (去学校, 去越南, 去饭馆). Phủ định: **不去** bú qù.' },
        { w: '{回家|huíjiā}', pos: 'động từ', ipa: 'huíjiā', vi: 'về nhà', ex: '{放假|fàngjià}{我|wǒ}{回家|huíjiā}。', exRo: 'Fàngjià wǒ huíjiā.', exVi: 'Nghỉ lễ tôi về nhà.', more: 'Hán Việt: **HỒI GIA** (回 = quay về, 家 = nhà). Không cần thêm 去 giữa 回 và 家: nói thẳng **回家**.' },
        { w: '{休息|xiūxi}', pos: 'động từ', ipa: 'xiūxi', vi: 'nghỉ ngơi', ex: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{大家|dàjiā}{休息|xiūxi}。', exRo: 'Xīngqīliù hé xīngqītiān dàjiā xiūxi.', exVi: 'Thứ Bảy và Chủ nhật mọi người nghỉ ngơi.', more: 'Hán Việt: **HƯU TỨC** (về hưu!). 息 đọc nhẹ (**xiūxi**). Chú ý vần iu = iou.' },
        { w: '{放假|fàngjià}', pos: 'động từ', ipa: 'fàngjià', vi: 'nghỉ lễ, được nghỉ (học/làm)', ex: '{一|yī}{月|yuè}{一|yī}{号|hào}{学校|xuéxiào}{放假|fàngjià}。', exRo: 'Yī yuè yī hào xuéxiào fàngjià.', exVi: 'Ngày 1 tháng 1 trường được nghỉ lễ.', more: '放 (**PHÓNG**) + 假 jià (kỳ nghỉ — chú ý đọc thanh 4, khác jiǎ "giả"). Khác 休息 (nghỉ ngơi nói chung), 放假 là kỳ nghỉ chính thức.' },
        { w: '{考试|kǎoshì}', pos: 'động từ / danh từ', ipa: 'kǎoshì', vi: 'thi, bài thi, kỳ thi', ex: '{明天|míngtiān}{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', exRo: 'Míngtiān wǒmen yǒu kǎoshì.', exVi: 'Ngày mai chúng tôi có bài thi.', more: 'Hán Việt: **KHẢO THÍ** (khảo thí, thi cử). Dùng như động từ (**明天我们考试**) hoặc danh từ (**明天有考试**).' },
        { w: '{知道|zhīdào}', pos: 'động từ', ipa: 'zhīdào', vi: 'biết', ex: '{我|wǒ}{不|bù}{知道|zhīdào}{今天|jīntiān}{几|jǐ}{号|hào}。', exRo: 'Wǒ bù zhīdào jīntiān jǐ hào.', exVi: 'Tôi không biết hôm nay ngày mấy.', more: 'Hán Việt: **TRI ĐẠO**. **zh** uốn lưỡi. Phủ định: **不知道** bù zhīdào (知 thanh 1 nên 不 giữ bù). Đừng nhầm với 认识 (quen biết người).' },
      ],
    },

    { t: 'h', text: 'Nhóm 4 — Từ cũ dùng nhiều trong bài (4 từ ôn)' },
    {
      t: 'p',
      text: 'Bốn từ này đã học ở Bài 1 và Bài 5; bài này dùng chúng liên tục để ghép ngày tháng năm. Đọc lại câu ví dụ mới cho thật trơn.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{明天|míngtiān}', pos: 'danh từ (thời gian)', ipa: 'míngtiān', vi: 'ngày mai', ex: '{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}，{星期五|xīngqīwǔ}。', exRo: 'Míngtiān shí yuè shíliù hào, xīngqīwǔ.', exVi: 'Ngày mai là thứ Sáu, ngày 16 tháng 10.', more: 'Ôn Bài 1. Hán Việt: **MINH THIÊN**. Bài 1 dùng trong 明天见 (mai gặp); Bài 6 dùng làm mốc ngày và trạng ngữ thời gian.' },
        { w: '{号|hào}', pos: 'danh từ', ipa: 'hào', vi: 'ngày (trong tháng, khẩu ngữ); số', ex: '{今天|jīntiān}{几|jǐ}{号|hào}？— {今天|jīntiān}{十五|shíwǔ}{号|hào}。', exRo: 'Jīntiān jǐ hào? — Jīntiān shíwǔ hào.', exVi: 'Hôm nay ngày mấy? — Hôm nay ngày 15.', more: 'Ôn Bài 5 (手机号). Hán Việt: **HIỆU**. Trong bài này 号 dùng để nói **ngày** trong khẩu ngữ (thay cho 日).' },
        { w: '{今年|jīnnián}', pos: 'danh từ (thời gian)', ipa: 'jīnnián', vi: 'năm nay', ex: '{今年|jīnnián}{是|shì}{二〇二六|èr líng èr liù}{年|nián}。', exRo: 'Jīnnián shì èr líng èr liù nián.', exVi: 'Năm nay là năm 2026.', more: 'Ôn Bài 5. Hán Việt: **KIM NIÊN**. Đi thành bộ ba: 去年 (năm ngoái) · **今年** (năm nay) · 明年 (năm sau).' },
        { w: '{年|nián}', pos: 'danh từ', ipa: 'nián', vi: 'năm', ex: '{二〇二六|èr líng èr liù}{年|nián}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}', exRo: 'èr líng èr liù nián shí yuè shíwǔ hào', exVi: 'ngày 15 tháng 10 năm 2026', more: 'Ôn Bài 5. Hán Việt: **NIÊN**. Đọc năm = từng chữ số + 年. Đếm số năm: 一年 yì nián, 两年 liǎng nián (không dùng 个).' },
      ],
    },
    {
      t: 'note',
      title: 'Lỗi từ vựng người Việt hay nhầm ở Bài 6',
      items: [
        '**知道 (biết thông tin) ≠ 认识 (quen biết người)**: "Tôi biết sinh nhật bạn" = 我**知道**你的生日 (KHÔNG nói ~~我认识你的生日~~). "Tôi quen Vương Minh" = 我**认识**王明.',
        '**星期四 = thứ Năm (KHÔNG phải thứ Tư!)**: đây là chỗ nhầm phổ biến nhất của người Việt khi nghe và nói. Thứ Hai bắt đầu từ **一**, cứ cộng thêm 1 khi dịch sang tiếng Việt.',
        '**二月 / 二号 / 星期二** dùng **二**, KHÔNG dùng 两 (~~两月~~, ~~两号~~, ~~星期两~~ đều sai). Chỉ khi đếm **số lượng** ("hai tháng", "hai ngày", "hai tuần") mới dùng 两: **两个月 · 两天 · 两个星期**.',
        '**天 và 年 không đi với 个**: "ba ngày" = **三天** (KHÔNG nói ~~三个天~~); "hai năm" = **两年** (KHÔNG nói ~~两个年~~). Nhưng **月** và **星期** khi đếm số lượng LẠI cần 个: **三个月** (3 tháng), **两个星期** (2 tuần).',
        '**休息 xiūxi** (nghỉ ngơi nói chung) ≠ **放假 fàngjià** (được nghỉ lễ/nghỉ hè theo lịch của trường, cơ quan).',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt nhanh: 12 tháng và 7 ngày trong tuần',
      head: ['12 tháng (số + 月)', 'Pinyin', '7 thứ (星期 + số)', 'Pinyin & nghĩa Việt'],
      rows: [
        ['一月 · 二月', 'yī yuè · èr yuè', '星期一', 'xīngqīyī — **Thứ Hai**'],
        ['三月 · 四月', 'sān yuè · sì yuè', '星期二', 'xīngqī\'èr — **Thứ Ba**'],
        ['五月 · 六月', 'wǔ yuè · liù yuè', '星期三', 'xīngqīsān — **Thứ Tư**'],
        ['七月 · 八月', 'qī yuè · bā yuè', '星期四', 'xīngqīsì — **Thứ Năm**'],
        ['九月 · 十月', 'jiǔ yuè · shí yuè', '星期五', 'xīngqīwǔ — **Thứ Sáu**'],
        ['十一月 · 十二月', 'shíyī yuè · shí\'èr yuè', '星期六', 'xīngqīliù — **Thứ Bảy**'],
        ['(hỏi) 几月？', 'jǐ yuè? — tháng mấy?', '星期天 / 星期日', 'xīngqītiān / xīngqīrì — **Chủ nhật**'],
      ],
    },
    {
      t: 'mcq',
      id: 'b6-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 6',
      items: [
        m('{昨天|zuótiān} nghĩa là:', ['hôm nay', 'hôm qua', 'ngày mai', 'hôm kia'], 1, '昨天 = hôm qua (TẠC THIÊN).'),
        m('{后天|hòutiān} nghĩa là:', ['hôm kia', 'hôm qua', 'ngày mai', 'ngày kia'], 3, '后天 = ngày kia (sau ngày mai — HẬU THIÊN).'),
        m('{星期四|xīngqīsì} là thứ mấy trong tiếng Việt?', ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Ba'], 1, '星期一 = Thứ Hai → 星期四 = Thứ Năm (cộng thêm 1).'),
        m('"Chủ nhật" trong tiếng Trung là:', ['星期七', '星期零', '星期天 / 星期日', '星期八'], 2, 'Không có 星期七; Chủ nhật là 星期天 (nói) hoặc 星期日 (viết).'),
        m('{去年|qùnián} nghĩa là:', ['năm nay', 'năm ngoái', 'năm sau', 'năm mới'], 1, '去年 = năm ngoái (KHỨ NIÊN).'),
        m('{生日|shēngrì} nghĩa là:', ['ngày lễ', 'sinh nhật', 'học sinh', 'ngày mai'], 1, '生日 = SINH NHẬT.'),
        m('{上课|shàngkè} trái nghĩa với:', ['放假', '下课', '考试', '回家'], 1, '上课 (lên lớp, vào học) ↔ 下课 (tan học).'),
        m('{放假|fàngjià} nghĩa là:', ['đi thi', 'nghỉ lễ, được nghỉ học/làm', 'lên lớp', 'gặp mặt'], 1, '放假 fàngjià = nghỉ lễ, kỳ nghỉ.'),
        m('{时间|shíjiān} nghĩa là:', ['thời tiết', 'thời gian', 'lúc, khi', 'ngày tháng'], 1, '时间 = THỜI GIAN. "Lúc, khi" là 时候 shíhou.'),
        m('"Tôi không biết hôm nay ngày mấy" — dùng động từ nào?', ['认识', '知道', '见面', '休息'], 1, '知道 = biết (thông tin). 认识 dùng để quen biết người.'),
        m('{日期|rìqī} nghĩa là:', ['ngày tháng', 'cuối tuần', 'tuần lễ', 'sinh nhật'], 0, '日期 = NHẬT KỲ = ngày tháng.'),
        m('{回家|huíjiā} nghĩa là:', ['đi học', 'về nhà', 'ở nhà', 'nhà tôi'], 1, '回 (về) + 家 (nhà) = về nhà (HỒI GIA).'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b6-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 6 — ngày tháng (月/号/日), thứ (星期), trục thời gian, câu vị ngữ danh từ, vị trí trạng ngữ thời gian',
  goal: 'Nói và hỏi đúng ngày tháng năm theo trật tự LỚN → NHỎ, chuyển đổi chính xác thứ trong tuần giữa tiếng Việt và tiếng Trung, phủ định ngày/thứ bằng 不是 và đặt từ chỉ thời gian đúng vị trí trước động từ.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp Bài 6',
      items: [
        '**① Tháng & ngày**: **[số] 月 + [số] 号 / 日** — **tháng trước, ngày sau** (十月十五号 = 15/10). Hỏi: **几月几号？**',
        '**② Thứ trong tuần**: **星期一 … 星期六, 星期天 / 星期日** — nhỏ hơn thứ tiếng Việt 1 số; hỏi: **星期几？**',
        '**③ Ghép đầy đủ & trục thời gian**: **LỚN → NHỎ** (年 → 月 → 号 → 星期) · 前天/昨天/今天/明天/后天 · 去年/今年/明年.',
        '**④ Câu vị ngữ danh từ (ngày/tháng/thứ)**: khẳng định không cần 是 (**今天星期四。**), phủ định **bắt buộc 不是** (**明天不是星期六。**).',
        '**⑤ Vị trí từ thời gian**: đứng **TRƯỚC động từ/tính từ** (**我明天去学校。** / **明天我去学校。**), KHÔNG đặt cuối câu.',
      ],
    },

    /* ── ① ── */
    { t: 'h', text: '① Nói và hỏi tháng, ngày: …月…号 (日)' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[số 1–12] + 月 + [số 1–31] + 号 (khẩu ngữ) / 日 (văn viết)',
          vi: 'Tháng đứng TRƯỚC, ngày đứng SAU — ngược hoàn toàn với tiếng Việt',
          examples: [
            { en: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', ro: 'Jīntiān shí yuè shíwǔ hào.', vi: 'Hôm nay là ngày 15 tháng 10.' },
            { en: '{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}。', ro: 'Míngtiān shí yuè shíliù hào.', vi: 'Ngày mai là ngày 16 tháng 10.' },
            { en: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào.', vi: 'Sinh nhật của tôi là ngày 17 tháng 10.' },
            { en: '{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}。', ro: 'Yī yuè yī hào shì xīnnián.', vi: 'Ngày 1 tháng 1 là năm mới.' },
            { en: '{二〇二六|èr líng èr liù}{年|nián}{九|jiǔ}{月|yuè}{十|shí}{日|rì}', ro: 'èr líng èr liù nián jiǔ yuè shí rì', vi: 'ngày 10 tháng 9 năm 2026 (văn viết)' },
          ],
        },
        {
          formula: '… + 几月几号？ · … + 几号？',
          vi: 'Hỏi ngày mấy, tháng mấy — 几 đứng đúng chỗ con số, KHÔNG thêm 吗',
          examples: [
            { en: '{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Jīntiān jǐ yuè jǐ hào?', vi: 'Hôm nay ngày mấy tháng mấy?' },
            { en: '{今天|jīntiān}{几|jǐ}{号|hào}？', ro: 'Jīntiān jǐ hào?', vi: 'Hôm nay ngày mấy? (khi đã biết tháng)' },
            { en: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy?' },
            { en: '{王明|Wáng Míng}{的|de}{生日|shēngrì}{是|shì}{三|sān}{月|yuè}{十二|shí\'èr}{号|hào}。', ro: "Wáng Míng de shēngrì shì sān yuè shí'èr hào.", vi: 'Sinh nhật của Vương Minh là ngày 12 tháng 3.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Trung gọi 12 tháng cực kỳ đơn giản: lấy **số 1–12 + 月** (一月 → 十二月), giống hệt tiếng Việt "tháng Một → tháng Mười hai". Điểm khác lớn nhất là **trật tự**: tiếng Trung luôn xếp **đơn vị lớn trước, nhỏ sau**, nên phải nói **tháng trước, ngày sau** (十月十五号 = ngày 15 tháng 10). Khi nói chuyện hàng ngày dùng **号** hào; khi viết giấy tờ, lịch, báo chí dùng **日** rì. Lưu ý cách đọc số trong ngày tháng: số **1 giữ thanh gốc yī** (**一月 yī yuè, 一号 yī hào, 十一月 shíyī yuè, 二十一号 èrshíyī hào**); số **2 luôn là 二** (**二月 èr yuè, 二号 èr hào**), KHÔNG dùng 两!',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp về ngày tháng (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天几月几号？Jīntiān jǐ yuè jǐ hào?', '今天十月十五号。Jīntiān shí yuè shíwǔ hào.', '我不知道今天几号。Wǒ bù zhīdào jīntiān jǐ hào.'],
        ['今天十五号吗？Jīntiān shíwǔ hào ma?', '对，今天十五号。Duì, jīntiān shíwǔ hào.', '不是，今天不是十五号，是十六号。Bú shì, jīntiān bú shì shíwǔ hào, shì shíliù hào.'],
        ['你的生日是八月八号吗？Nǐ de shēngrì shì bā yuè bā hào ma?', '是，我的生日是八月八号。Shì, wǒ de shēngrì shì bā yuè bā hào.', '不是，我的生日不是八月八号，是十月十七号。Bú shì, wǒ de shēngrì bú shì bā yuè bā hào, shì shí yuè shíqī hào.'],
        ['明天是一月一号吗？Míngtiān shì yī yuè yī hào ma?', '是，明天是新年！Shì, míngtiān shì xīnnián!', '不是，明天不是一月一号。Bú shì, míngtiān bú shì yī yuè yī hào.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — nói ngày tháng theo mẫu [tháng] + 月 + [ngày] + 号',
      head: ['Chủ ngữ', '(是)', 'Tháng', 'Ngày', 'Câu hoàn chỉnh'],
      rows: [
        ['今天', '(bỏ 是)', '十月', '十五号', '今天十月十五号。Jīntiān shí yuè shíwǔ hào.'],
        ['昨天', '(bỏ 是)', '十月', '十四号', '昨天十月十四号。Zuótiān shí yuè shísì hào.'],
        ['安娜的生日', '是', '五月', '二十号', '安娜的生日是五月二十号。Ānnà de shēngrì shì wǔ yuè èrshí hào.'],
        ['李老师的生日', '是', '九月', '十号', '李老师的生日是九月十号。Lǐ lǎoshī de shēngrì shì jiǔ yuè shí hào.'],
        ['新年', '是', '一月', '一号', '新年是一月一号。Xīnnián shì yī yuè yī hào.'],
        ['考试的日期', '是', '十月', '十六号', '考试的日期是十月十六号。Kǎoshì de rìqī shì shí yuè shíliù hào.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai khi nói ngày tháng',
      items: [
        'Nói ngược theo tiếng Việt "ngày trước, tháng sau": ~~今天十五号十月。~~ → **今天十月十五号。**',
        'Dùng 两 cho tháng 2 hoặc ngày 2: ~~两月两号~~ → **二月二号** (èr yuè èr hào). Chỉ dùng 两 khi đếm *số lượng* tháng: 两个月 (2 tháng).',
        'Đổi thanh 一 thành yí trong 一月/一号: nhớ 一月 đọc **yī yuè**, 一号 đọc **yī hào** (số thứ tự giữ nguyên thanh 1).',
        'Thêm 吗 vào câu đã có 几: ~~今天几月几号吗？~~ → **今天几月几号？**',
        'Dùng 多少 để hỏi ngày: ~~今天多少号？~~ → hỏi ngày tháng luôn dùng **几号 / 几月几号** dù số ngày lên đến 31!',
      ],
    },
    { t: 'rule', formula: '[số] 月 + [số] 号 / 日 · 几月几号？', vi: 'Tháng trước, ngày sau; khẩu ngữ dùng 号, văn viết dùng 日; 一 giữ yī, 2 dùng 二; hỏi ngày luôn dùng 几.' },

    /* ── ② ── */
    { t: 'h', text: '② Thứ trong tuần: 星期一 … 星期六, 星期天 / 星期日' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + (是) + 星期一 / 二 / 三 / 四 / 五 / 六 / 天 (日)',
          vi: 'Nói thứ trong tuần — đếm từ Thứ Hai = 星期一',
          examples: [
            { en: '{今天|jīntiān}{星期四|xīngqīsì}。', ro: 'Jīntiān xīngqīsì.', vi: 'Hôm nay là thứ Năm.' },
            { en: '{昨天|zuótiān}{星期三|xīngqīsān}。', ro: 'Zuótiān xīngqīsān.', vi: 'Hôm qua là thứ Tư.' },
            { en: '{明天|míngtiān}{星期五|xīngqīwǔ}。', ro: 'Míngtiān xīngqīwǔ.', vi: 'Ngày mai là thứ Sáu.' },
            { en: '{后天|hòutiān}{星期六|xīngqīliù}，{我们|wǒmen}{休息|xiūxi}。', ro: 'Hòutiān xīngqīliù, wǒmen xiūxi.', vi: 'Ngày kia là thứ Bảy, chúng tôi nghỉ ngơi.' },
            { en: '{十|shí}{月|yuè}{十八|shíbā}{号|hào}{是|shì}{星期天|xīngqītiān}。', ro: 'Shí yuè shíbā hào shì xīngqītiān.', vi: 'Ngày 18 tháng 10 là Chủ nhật.' },
          ],
        },
        {
          formula: '… + (是) + 星期几？',
          vi: 'Hỏi thứ mấy — 几 thay đúng vị trí con số đứng sau 星期',
          examples: [
            { en: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy?' },
            { en: '{明天|míngtiān}{星期|xīngqī}{几|jǐ}？', ro: 'Míngtiān xīngqī jǐ?', vi: 'Ngày mai thứ mấy?' },
            { en: '{十|shí}{月|yuè}{十七|shíqī}{号|hào}{是|shì}{星期|xīngqī}{几|jǐ}？', ro: 'Shí yuè shíqī hào shì xīngqī jǐ?', vi: 'Ngày 17 tháng 10 là thứ mấy?' },
            { en: '{我们|wǒmen}{星期|xīngqī}{几|jǐ}{有|yǒu}{考试|kǎoshì}？', ro: 'Wǒmen xīngqī jǐ yǒu kǎoshì?', vi: 'Thứ mấy chúng ta có bài thi?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là điểm ngữ pháp khiến người Việt **vấp nhiều nhất** ở giai đoạn sơ cấp — vì hai ngôn ngữ đếm thứ **lệch nhau đúng 1 đơn vị**! Tiếng Việt gọi ngày đầu tuần là "thứ **Hai**", còn tiếng Trung gọi là **星期一** ("tuần-1"). Do đó: **muốn dịch từ tiếng Trung sang tiếng Việt thì CỘNG 1** (星期四 → 4+1 = thứ Năm); **muốn dịch từ tiếng Việt sang tiếng Trung thì TRỪ 1** (thứ Ba → 3−1 = 星期二). Riêng **Chủ nhật** KHÔNG gọi là 星期七 mà là **星期天** (khẩu ngữ) hoặc **星期日** (văn viết). Chú ý: **星期几？** đặt 几 **sau** 星期 (đừng đảo 几 lên trước thành ~~几星期~~; **几个星期** (jǐ ge xīngqī) mới có nghĩa là "mấy tuần"!).',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp về thứ trong tuần (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天星期几？Jīntiān xīngqī jǐ?', '今天星期四。Jīntiān xīngqīsì.', '我不知道今天星期几。Wǒ bù zhīdào jīntiān xīngqī jǐ.'],
        ['明天星期六吗？Míngtiān xīngqīliù ma?', '对，明天星期六。Duì, míngtiān xīngqīliù.', '不是，明天不是星期六，是星期五。Bú shì, míngtiān bú shì xīngqīliù, shì xīngqīwǔ.'],
        ['十月十八号是星期天吗？Shí yuè shíbā hào shì xīngqītiān ma?', '是，是星期天。Shì, shì xīngqītiān.', '不是，不是星期天。Bú shì, bú shì xīngqītiān.'],
        ['你星期一有课吗？Nǐ xīngqīyī yǒu kè ma?', '有，我星期一有课。Yǒu, wǒ xīngqīyī yǒu kè.', '没有，我星期一没有课。Méiyǒu, wǒ xīngqīyī méiyǒu kè.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế & đối chiếu thứ Việt ↔ Trung (nhớ lệch 1 số!)',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Pinyin', 'Câu mẫu'],
      rows: [
        ['Thứ Hai', '星期一', 'xīngqīyī', '我们星期一上课。Wǒmen xīngqīyī shàngkè.'],
        ['Thứ Ba', '星期二', "xīngqī'èr", '前天星期二。Qiántiān xīngqī\'èr.'],
        ['Thứ Tư', '星期三', 'xīngqīsān', '昨天星期三。Zuótiān xīngqīsān.'],
        ['Thứ Năm', '星期四', 'xīngqīsì', '今天星期四。Jīntiān xīngqīsì.'],
        ['Thứ Sáu', '星期五', 'xīngqīwǔ', '明天星期五，我们有考试。Míngtiān xīngqīwǔ, wǒmen yǒu kǎoshì.'],
        ['Thứ Bảy', '星期六', 'xīngqīliù', '后天星期六，我们见面。Hòutiān xīngqīliù, wǒmen jiànmiàn.'],
        ['Chủ nhật', '星期天 / 星期日', 'xīngqītiān / xīngqīrì', '星期天我不去学校。Xīngqītiān wǒ bú qù xuéxiào.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay nhầm về thứ trong tuần',
      items: [
        'Dịch thẳng con số: nói "thứ Tư" thành ~~星期四~~ (sai! 星期四 là thứ **Năm**; thứ Tư là **星期三**). Mẹo: hãy thuộc cứng **星期一 = Thứ Hai**, rồi đếm tiếp trên đầu ngón tay.',
        'Sáng tác ra "Chủ nhật = 星期七": ~~星期七~~ KHÔNG tồn tại! Luôn dùng **星期天** hoặc **星期日**.',
        'Nói "thứ Ba" bằng 两: ~~星期两~~ → **星期二** (xīngqī\'èr).',
        'Đảo 几 lên trước: ~~今天几星期？~~ → **今天星期几？** (**几个星期** (jǐ ge xīngqī) mới có nghĩa là "mấy tuần", khác hoàn toàn!).',
      ],
    },
    { t: 'rule', formula: '星期一…星期六 · 星期天 / 星期日 · 星期几？', vi: 'Thứ tiếng Trung nhỏ hơn tiếng Việt 1 số (Thứ Hai = 星期一); Chủ nhật = 星期天/星期日; hỏi thứ: 星期几？' },

    /* ── ③ ── */
    { t: 'h', text: '③ Ghép đầy đủ Năm – Tháng – Ngày – Thứ và trục thời gian' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '[số năm] 年 + [tháng] 月 + [ngày] 号 (日) + 星期…',
          vi: 'Quy tắc vàng của tiếng Trung: luôn xếp từ đơn vị LỚN đến đơn vị NHỎ',
          examples: [
            { en: '{今天|jīntiān}{是|shì}{二〇二六|èr líng èr liù}{年|nián}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。', ro: 'Jīntiān shì èr líng èr liù nián shí yuè shíwǔ hào, xīngqīsì.', vi: 'Hôm nay là thứ Năm, ngày 15 tháng 10 năm 2026.' },
            { en: '{二〇二七|èr líng èr qī}{年|nián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{星期五|xīngqīwǔ}。', ro: 'Èr líng èr qī nián yī yuè yī hào shì xīngqīwǔ.', vi: 'Ngày 1 tháng 1 năm 2027 là thứ Sáu.' },
            { en: '{今年|jīnnián}{十|shí}{月|yuè}{十七|shíqī}{号|hào}{是|shì}{星期六|xīngqīliù}。', ro: 'Jīnnián shí yuè shíqī hào shì xīngqīliù.', vi: 'Ngày 17 tháng 10 năm nay là thứ Bảy.' },
            { en: '{明年|míngnián}{三|sān}{月|yuè}{十二|shí\'èr}{号|hào}{是|shì}{王明|Wáng Míng}{的|de}{生日|shēngrì}。', ro: "Míngnián sān yuè shí'èr hào shì Wáng Míng de shēngrì.", vi: 'Ngày 12 tháng 3 năm sau là sinh nhật Vương Minh.' },
          ],
        },
        {
          formula: '前天 ← 昨天 ← 今天 → 明天 → 后天 · 去年 ← 今年 → 明年',
          vi: 'Trục 5 mốc ngày và trục 3 mốc năm quanh hiện tại',
          examples: [
            { en: '{前天|qiántiān}{十|shí}{月|yuè}{十三|shísān}{号|hào}，{昨天|zuótiān}{十|shí}{月|yuè}{十四|shísì}{号|hào}。', ro: 'Qiántiān shí yuè shísān hào, zuótiān shí yuè shísì hào.', vi: 'Hôm kia 13 tháng 10, hôm qua 14 tháng 10.' },
            { en: '{今天|jīntiān}{很|hěn}{忙|máng}，{明天|míngtiān}{有|yǒu}{考试|kǎoshì}，{后天|hòutiān}{休息|xiūxi}。', ro: 'Jīntiān hěn máng, míngtiān yǒu kǎoshì, hòutiān xiūxi.', vi: 'Hôm nay rất bận, ngày mai có thi, ngày kia nghỉ ngơi.' },
            { en: '{去年|qùnián}{我|wǒ}{十九|shíjiǔ}{岁|suì}，{今年|jīnnián}{二十|èrshí}{岁|suì}，{明年|míngnián}{二十一|èrshíyī}{岁|suì}。', ro: 'Qùnián wǒ shíjiǔ suì, jīnnián èrshí suì, míngnián èrshíyī suì.', vi: 'Năm ngoái tôi 19 tuổi, năm nay 20 tuổi, năm sau 21 tuổi.' },
            { en: '{今年|jīnnián}{是|shì}{二〇二六|èr líng èr liù}{年|nián}，{明年|míngnián}{是|shì}{二〇二七|èr líng èr qī}{年|nián}。', ro: 'Jīnnián shì èr líng èr liù nián, míngnián shì èr líng èr qī nián.', vi: 'Năm nay là năm 2026, năm sau là năm 2027.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Trong tiếng Việt ta hay nói từ **nhỏ đến lớn**: "thứ Năm, ngày 15 tháng 10 năm 2026". Tiếng Trung đi theo chiều **ngược hẳn — từ LỚN đến NHỎ**: **二〇二六年 (năm) → 十月 (tháng) → 十五号 (ngày) → 星期四 (thứ)**. Hãy nhớ quy tắc này vì ở Bài 7 (giờ phút) và Bài 10 (địa chỉ), tiếng Trung cũng xếp y hệt từ lớn đến nhỏ! Khi đọc **năm**, luôn đọc **từng chữ số một** rồi gắn 年: 2026年 = 二〇二六年 (èr líng èr liù nián), 2006年 = 二〇〇六年 (èr líng líng liù nián).',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp theo trục thời gian (khẳng định và phủ định)',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今年是二〇二六年吗？Jīnnián shì èr líng èr liù nián ma?', '是，今年是二〇二六年。Shì, jīnnián shì èr líng èr liù nián.', '不是，明年才是二〇二七年。Bú shì, míngnián cái shì èr líng èr qī nián.'],
        ['前天你有课吗？Qiántiān nǐ yǒu kè ma?', '有，前天我有课。Yǒu, qiántiān wǒ yǒu kè.', '没有，前天我没有课。Méiyǒu, qiántiān wǒ méiyǒu kè.'],
        ['昨天很冷吗？Zuótiān hěn lěng ma?', '对，昨天很冷。Duì, zuótiān hěn lěng.', '昨天不冷。Zuótiān bù lěng.'],
        ['后天你们上课吗？Hòutiān nǐmen shàngkè ma?', '上课，后天我们上课。Shàngkè, hòutiān wǒmen shàngkè.', '不上课，后天我们休息。Bú shàngkè, hòutiān wǒmen xiūxi.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — trục 5 ngày quanh hôm nay (15/10/2026) và trục 3 năm',
      head: ['Mốc thời gian', 'Pinyin', 'Nghĩa Việt', 'Tương ứng (lịch 2026)'],
      rows: [
        ['前天', 'qiántiān', 'hôm kia', '十月十三号，星期二'],
        ['昨天', 'zuótiān', 'hôm qua', '十月十四号，星期三'],
        ['今天', 'jīntiān', 'hôm nay', '十月十五号，星期四'],
        ['明天', 'míngtiān', 'ngày mai', '十月十六号，星期五'],
        ['后天', 'hòutiān', 'ngày kia', '十月十七号，星期六'],
        ['去年', 'qùnián', 'năm ngoái', '二〇二五年 (2025)'],
        ['今年', 'jīnnián', 'năm nay', '二〇二六年 (2026)'],
        ['明年', 'míngnián', 'năm sau', '二〇二七年 (2027)'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai khi ghép năm – tháng – ngày – thứ',
      items: [
        'Xếp từ nhỏ đến lớn như tiếng Việt: ~~星期四，十五号十月二〇二六年~~ → **二〇二六年十月十五号，星期四**.',
        'Đọc năm thành số hàng nghìn: ~~两千零二十六年~~ → **二〇二六年** (èr líng èr liù nián — đọc từng chữ số!).',
        'Ghép nhầm 去年 / 昨天: **昨天** là hôm qua (ngày), **去年** là năm ngoái (năm). Không có ~~昨年的~~ hay ~~去天~~!',
        'Nói "hôm kia = 后天": nhớ **前** (TIỀN = trước) → **前天** là hôm kia (quá khứ); **后** (HẬU = sau) → **后天** là ngày kia (tương lai).',
      ],
    },
    { t: 'rule', formula: '…年 + …月 + …号 (日) + 星期…', vi: 'Mọi cụm thời gian đều xếp LỚN → NHỎ; năm đọc từng chữ số + 年.' },

    /* ── ④ ── */
    { t: 'h', text: '④ Câu vị ngữ danh từ với ngày, tháng, thứ (bỏ 是 vs dùng 不是)' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Khẳng định: S + ngày / tháng / thứ (thường bỏ 是)',
          vi: 'Nói ngày, tháng, thứ trực tiếp sau chủ ngữ — có thể thêm 是 để nhấn mạnh',
          examples: [
            { en: '{今天|jīntiān}{星期四|xīngqīsì}。', ro: 'Jīntiān xīngqīsì.', vi: 'Hôm nay là thứ Năm.' },
            { en: '{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}。', ro: 'Míngtiān shí yuè shíliù hào.', vi: 'Ngày mai là ngày 16 tháng 10.' },
            { en: '{昨天|zuótiān}{星期三|xīngqīsān}。', ro: 'Zuótiān xīngqīsān.', vi: 'Hôm qua là thứ Tư.' },
            { en: '{今天|jīntiān}{是|shì}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', ro: 'Jīntiān shì shí yuè shíwǔ hào.', vi: 'Hôm nay là ngày 15 tháng 10. (có 是 để nhấn mạnh)' },
            { en: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào.', vi: 'Sinh nhật của tôi là ngày 17 tháng 10. (với 生日 thường giữ 是)' },
          ],
        },
        {
          formula: 'Phủ định: S + 不是 + ngày / tháng / thứ (BẮT BUỘC có 是!)',
          vi: 'Khi phủ định KHÔNG ĐƯỢC bỏ 是 — luôn dùng 不是',
          examples: [
            { en: '{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}。', ro: 'Míngtiān bú shì xīngqīliù.', vi: 'Ngày mai không phải thứ Bảy.' },
            { en: '{今天|jīntiān}{不|bú}{是|shì}{十|shí}{月|yuè}{十四|shísì}{号|hào}。', ro: 'Jīntiān bú shì shí yuè shísì hào.', vi: 'Hôm nay không phải ngày 14 tháng 10.' },
            { en: '{昨天|zuótiān}{不|bú}{是|shì}{星期二|xīngqī\'èr}，{是|shì}{星期三|xīngqīsān}。', ro: "Zuótiān bú shì xīngqī'èr, shì xīngqīsān.", vi: 'Hôm qua không phải thứ Ba, là thứ Tư.' },
            { en: '{一|yī}{月|yuè}{二|èr}{号|hào}{不|bú}{是|shì}{新年|xīnnián}。', ro: 'Yī yuè èr hào bú shì xīnnián.', vi: 'Ngày 2 tháng 1 không phải Tết Dương lịch.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Ở Bài 5 ta đã thấy câu nói tuổi không cần 是 (**我二十岁**), nhưng phủ định lại phải có 是 (**我不是二十岁**). Câu nói **ngày, tháng, thứ** dùng đúng quy tắc đó (ngữ pháp gọi là **câu vị ngữ danh từ**): câu khẳng định thường bỏ 是 (**今天星期四。** / **明天十月十六号。**), nghe ngắn gọn và tự nhiên; nhưng hễ **phủ định** thì **bắt buộc dùng 不是** (**今天不是星期三。**). Ngoài ra, khi chủ ngữ là tên sự kiện như **我的生日** (sinh nhật tôi), **新年** (năm mới), **考试的日期** (ngày thi), ta thường giữ **是**: 我的生日**是**十月十七号。',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp với câu vị ngữ danh từ',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天星期四吗？Jīntiān xīngqīsì ma?', '对，今天星期四。Duì, jīntiān xīngqīsì.', '不是，今天不是星期四。Bú shì, jīntiān bú shì xīngqīsì.'],
        ['今天是不是十月十五号？Jīntiān shì bu shì shí yuè shíwǔ hào?', '是，今天十月十五号。Shì, jīntiān shí yuè shíwǔ hào.', '不是，今天不是十五号。Bú shì, jīntiān bú shì shíwǔ hào.'],
        ['明天是不是星期六？Míngtiān shì bu shì xīngqīliù?', '是，明天星期六。Shì, míngtiān xīngqīliù.', '不是，明天不是星期六，是星期五。Bú shì, míngtiān bú shì xīngqīliù, shì xīngqīwǔ.'],
        ['昨天星期二吗？Zuótiān xīngqī\'èr ma?', '是，昨天星期二。Shì, zuótiān xīngqī\'èr.', '不是，昨天不是星期二，是星期三。Bú shì, zuótiān bú shì xīngqī\'èr, shì xīngqīsān.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — khẳng định ↔ phủ định ngày, tháng, thứ',
      head: ['Khẳng định (bỏ 是)', 'Phủ định (bắt buộc 不是)', 'Đính chính (不是…，是…)'],
      rows: [
        ['今天星期四。', '今天不是星期四。', '今天不是星期三，是星期四。'],
        ['明天十月十六号。', '明天不是十月十六号。', '明天不是十五号，是十六号。'],
        ['后天星期六。', '后天不是星期六。', '后天不是星期天，是星期六。'],
        ['今年二〇二六年。', '今年不是二〇二五年。', '今年不是二〇二五年，是二〇二六年。'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai với câu vị ngữ danh từ',
      items: [
        'Bỏ 是 luôn trong câu phủ định: ~~今天不星期四。~~ ~~明天不十六号。~~ → **今天不是星期四。 · 明天不是十六号。**',
        'Dùng 没 phủ định ngày/thứ: ~~今天没星期五。~~ → **今天不是星期五。** (没有 chỉ dùng cho "không có", vd. 今天没有课.)',
        'Ghép 吗 vào câu đã có 是不是: ~~明天是不是星期五吗？~~ → **明天是不是星期五？** hoặc **明天星期五吗？**',
      ],
    },
    { t: 'rule', formula: 'Khẳng định: S + ngày/thứ · Phủ định: S + 不是 + ngày/thứ', vi: 'Nói ngày/tháng/thứ khẳng định thường bỏ 是; phủ định LUÔN phải có 不是.' },

    /* ── ⑤ ── */
    { t: 'h', text: '⑤ Vị trí từ chỉ thời gian: ĐỨNG TRƯỚC động từ và tính từ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + [thời gian] + V (+ O)  HOẶC  [Thời gian] + S + V (+ O)',
          vi: 'Từ chỉ thời gian đứng ngay sau chủ ngữ hoặc ở đầu câu — TUYỆT ĐỐI không đứng cuối câu',
          examples: [
            { en: '{我|wǒ}{明天|míngtiān}{去|qù}{学校|xuéxiào}。', ro: 'Wǒ míngtiān qù xuéxiào.', vi: 'Ngày mai tôi đi đến trường.' },
            { en: '{明天|míngtiān}{我|wǒ}{去|qù}{学校|xuéxiào}。', ro: 'Míngtiān wǒ qù xuéxiào.', vi: 'Ngày mai tôi đi đến trường. (nhấn mạnh thời điểm)' },
            { en: '{我们|wǒmen}{星期五|xīngqīwǔ}{有|yǒu}{考试|kǎoshì}。', ro: 'Wǒmen xīngqīwǔ yǒu kǎoshì.', vi: 'Thứ Sáu chúng tôi có bài thi.' },
            { en: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{大家|dàjiā}{休息|xiūxi}。', ro: 'Xīngqīliù hé xīngqītiān dàjiā xiūxi.', vi: 'Thứ Bảy và Chủ nhật mọi người nghỉ ngơi.' },
            { en: '{我|wǒ}{明年|míngnián}{一|yī}{月|yuè}{回家|huíjiā}。', ro: 'Wǒ míngnián yī yuè huíjiā.', vi: 'Tháng 1 năm sau tôi về nhà.' },
          ],
        },
        {
          formula: '[Thời gian] + 很 + Adj · S + [thời gian] + 很 + Adj',
          vi: 'Với tính từ cũng vậy: thời gian đứng trước 很 + Adj',
          examples: [
            { en: '{今天|jīntiān}{很|hěn}{冷|lěng}，{昨天|zuótiān}{不|bù}{冷|lěng}。', ro: 'Jīntiān hěn lěng, zuótiān bù lěng.', vi: 'Hôm nay rất lạnh, hôm qua không lạnh.' },
            { en: '{我|wǒ}{今天|jīntiān}{很|hěn}{忙|máng}，{明天|míngtiān}{不|bù}{忙|máng}。', ro: 'Wǒ jīntiān hěn máng, míngtiān bù máng.', vi: 'Hôm nay tôi rất bận, ngày mai không bận.' },
            { en: '{后天|hòutiān}{兰兰|Lánlan}{很|hěn}{高兴|gāoxìng}。', ro: 'Hòutiān Lánlan hěn gāoxìng.', vi: 'Ngày kia Lan rất vui.' },
            { en: '{你|nǐ}{星期六|xīngqīliù}{忙|máng}{吗|ma}？', ro: 'Nǐ xīngqīliù máng ma?', vi: 'Thứ Bảy bạn có bận không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là **quy tắc trật tự câu quan trọng bậc nhất** của tiếng Trung — và khác hẳn thói quen tiếng Việt! Tiếng Việt rất hay đặt thời gian ở **cuối câu**: "Tôi đi học **ngày mai**", "Chúng tôi có thi **vào thứ Sáu**", "Bạn có rảnh **cuối tuần** không?". Trong tiếng Trung, từ chỉ **thời điểm** (今天, 明天, 星期五, 十月十七号…) chỉ có **hai vị trí hợp lệ**: (1) **sau chủ ngữ, trước động từ** (**我明天去学校**), hoặc (2) **đầu câu, trước chủ ngữ** (**明天我去学校**). Cả hai vị trí đều đúng ngữ pháp; đặt đầu câu nghe nhấn mạnh thời điểm hơn một chút. Ngoài ra, **KHÔNG thêm chữ "vào" / 在** trước ngày hay thứ!',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp có trạng ngữ thời gian',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你明天去学校吗？Nǐ míngtiān qù xuéxiào ma?', '去，我明天去学校。Qù, wǒ míngtiān qù xuéxiào.', '不去，我明天不去学校。Bú qù, wǒ míngtiān bú qù xuéxiào.'],
        ['你们星期五考试吗？Nǐmen xīngqīwǔ kǎoshì ma?', '对，我们星期五考试。Duì, wǒmen xīngqīwǔ kǎoshì.', '不，我们星期五不考试。Bù, wǒmen xīngqīwǔ bù kǎoshì.'],
        ['你周末有时间吗？Nǐ zhōumò yǒu shíjiān ma?', '有，我周末有时间。Yǒu, wǒ zhōumò yǒu shíjiān.', '没有，我周末没有时间。Méiyǒu, wǒ zhōumò méiyǒu shíjiān.'],
        ['昨天你有课吗？Zuótiān nǐ yǒu kè ma?', '有，昨天我有课。Yǒu, zuótiān wǒ yǒu kè.', '没有，昨天我没有课。Méiyǒu, zuótiān wǒ méiyǒu kè.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + V (+ O)',
      head: ['S', 'Thời gian', 'Động từ / Vị ngữ', 'Câu mẫu'],
      rows: [
        ['我', '明天', '去学校', '我明天去学校。Wǒ míngtiān qù xuéxiào.'],
        ['我们', '星期五', '有考试', '我们星期五有考试。Wǒmen xīngqīwǔ yǒu kǎoshì.'],
        ['大家', '星期六', '休息', '大家星期六休息。Dàjiā xīngqīliù xiūxi.'],
        ['学校', '一月一号', '放假', '学校一月一号放假。Xuéxiào yī yuè yī hào fàngjià.'],
        ['王明', '后天', '不忙', '王明后天不忙。Wáng Míng hòutiān bù máng.'],
        ['兰兰', '今年', '不回家', '兰兰今年不回家。Lánlan jīnnián bù huíjiā.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai về vị trí từ thời gian',
      items: [
        'Đặt thời gian ở cuối câu như tiếng Việt: ~~我去学校明天。~~ ~~我们有考试星期五。~~ → **我明天去学校。 · 我们星期五有考试。**',
        'Thêm 在 ("vào") trước ngày/thứ theo thói quen tiếng Anh "on Friday" hay tiếng Việt "vào thứ Sáu": ~~我们在星期五考试。~~ → **我们星期五考试。** (KHÔNG dùng 在 trước ngày/thứ trong câu thông thường!)',
        'Chú ý phân biệt **thời điểm** (đứng TRƯỚC động từ: **明天**去学校) với **khoảng thời gian kéo dài** (đứng SAU động từ: 放假**三天** = nghỉ lễ *trong 3 ngày*).',
        'Phủ định động từ tương lai/thói quen dùng **不** (明天**不去**学校, 星期六**不上课**); phủ định **有** luôn dùng **没有** (星期六**没有**课).',
      ],
    },
    { t: 'rule', formula: 'S + thời gian + V (+ O)  ·  Thời gian + S + V (+ O)', vi: 'Từ chỉ thời điểm luôn đứng TRƯỚC động từ/tính từ (sau S hoặc đầu câu), không đứng cuối câu và không thêm 在.' },

    /* ── So sánh ── */
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 6 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['ngày 15 **tháng 10**', '**十月**十五号', 'Khác: tháng TRƯỚC, ngày SAU (lớn → nhỏ).'],
        ['thứ Năm, 15/10/2026', '二〇二六年十月十五号，星期四', 'Khác: năm → tháng → ngày → thứ; thứ Năm = 星期四 (nhỏ hơn 1 số).'],
        ['Chủ nhật', '星期天 / 星期日', 'Khác: không có 星期七.'],
        ['Hôm nay thứ Năm.', '今天星期四。', 'Giống: câu khẳng định không cần "là" (是).'],
        ['Ngày mai không phải thứ Bảy.', '明天**不是**星期六。', 'Giống: phủ định bắt buộc có 不是.'],
        ['Tôi đi học **ngày mai**.', '我**明天**去学校。', 'Khác: thời gian đứng TRƯỚC động từ, không đứng cuối câu.'],
        ['Chúng tôi thi **vào** thứ Sáu.', '我们星期五考试。', 'Khác: không thêm từ "vào" (在).'],
      ],
    },

    /* ── Tổng kết ── */
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 6' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', '[số] 月 + [số] 号 / 日', '十月十五号 · 几月几号？', 'Nói & hỏi ngày tháng'],
        ['②', '星期一…六 · 星期天/日', '今天星期四 · 星期几？', 'Nói & hỏi thứ (nhớ lệch 1 số)'],
        ['③', '年 → 月 → 号 → 星期', '二〇二六年十月十五号，星期四', 'Ghép mốc thời gian đầy đủ'],
        ['④', 'S + ngày/thứ · S + 不是 + ngày/thứ', '今天星期四。明天不是星期六。', 'Khẳng định / phủ định ngày thứ'],
        ['⑤', 'S + thời gian + V (+ O)', '我明天去学校。星期六大家休息。', 'Đặt trạng ngữ thời gian đúng chỗ'],
      ],
    },
    {
      t: 'build',
      id: 'b6-np-ghep',
      title: 'Ghép câu — Bài 6',
      items: [
        { vi: 'Hôm nay là ngày 15 tháng 10.', chips: ['{今天|jīntiān}', '{十|shí}', '{月|yuè}', '{十五|shíwǔ}', '{号|hào}', '{日|rì}'], answer: ['{今天|jīntiān}', '{十|shí}', '{月|yuè}', '{十五|shíwǔ}', '{号|hào}'], alt: [['{今天|jīntiān}', '{十|shí}', '{月|yuè}', '{十五|shíwǔ}', '{日|rì}']], ro: 'Jīntiān shí yuè shíwǔ hào.' },
        { vi: 'Hôm nay ngày mấy tháng mấy?', chips: ['{今天|jīntiān}', '{几|jǐ}', '{月|yuè}', '{几|jǐ}', '{号|hào}', '{吗|ma}'], answer: ['{今天|jīntiān}', '{几|jǐ}', '{月|yuè}', '{几|jǐ}', '{号|hào}'], ro: 'Jīntiān jǐ yuè jǐ hào?' },
        { vi: 'Hôm nay thứ mấy?', chips: ['{今天|jīntiān}', '{星期|xīngqī}', '{几|jǐ}', '{多少|duōshao}'], answer: ['{今天|jīntiān}', '{星期|xīngqī}', '{几|jǐ}'], ro: 'Jīntiān xīngqī jǐ?' },
        { vi: 'Ngày mai không phải thứ Bảy.', chips: ['{明天|míngtiān}', '{不|bú}', '{是|shì}', '{星期六|xīngqīliù}', '{星期七|xīngqīqī}'], answer: ['{明天|míngtiān}', '{不|bú}', '{是|shì}', '{星期六|xīngqīliù}'], ro: 'Míngtiān bú shì xīngqīliù.' },
        { vi: 'Sinh nhật của tôi là ngày 17 tháng 10.', chips: ['{我|wǒ}', '{的|de}', '{生日|shēngrì}', '{是|shì}', '{十|shí}', '{月|yuè}', '{十七|shíqī}', '{号|hào}'], answer: ['{我|wǒ}', '{的|de}', '{生日|shēngrì}', '{是|shì}', '{十|shí}', '{月|yuè}', '{十七|shíqī}', '{号|hào}'], ro: 'Wǒ de shēngrì shì shí yuè shíqī hào.' },
        { vi: 'Ngày mai tôi đi đến trường.', chips: ['{我|wǒ}', '{明天|míngtiān}', '{去|qù}', '{学校|xuéxiào}', '{不|bù}'], answer: ['{我|wǒ}', '{明天|míngtiān}', '{去|qù}', '{学校|xuéxiào}'], alt: [['{明天|míngtiān}', '{我|wǒ}', '{去|qù}', '{学校|xuéxiào}']], ro: 'Wǒ míngtiān qù xuéxiào.' },
        { vi: 'Thứ Sáu chúng tôi có bài thi.', chips: ['{我们|wǒmen}', '{星期五|xīngqīwǔ}', '{有|yǒu}', '{考试|kǎoshì}', '{星期六|xīngqīliù}'], answer: ['{我们|wǒmen}', '{星期五|xīngqīwǔ}', '{有|yǒu}', '{考试|kǎoshì}'], alt: [['{星期五|xīngqīwǔ}', '{我们|wǒmen}', '{有|yǒu}', '{考试|kǎoshì}']], ro: 'Wǒmen xīngqīwǔ yǒu kǎoshì.' },
        { vi: 'Chủ nhật tôi không đi học (không lên lớp).', chips: ['{星期天|xīngqītiān}', '{我|wǒ}', '{不|bú}', '{上课|shàngkè}', '{没|méi}'], answer: ['{星期天|xīngqītiān}', '{我|wǒ}', '{不|bú}', '{上课|shàngkè}'], alt: [['{我|wǒ}', '{星期天|xīngqītiān}', '{不|bú}', '{上课|shàngkè}']], ro: 'Xīngqītiān wǒ bú shàngkè.' },
        { vi: 'Thứ Bảy bạn có thời gian không?', chips: ['{你|nǐ}', '{星期六|xīngqīliù}', '{有|yǒu}', '{时间|shíjiān}', '{吗|ma}'], answer: ['{你|nǐ}', '{星期六|xīngqīliù}', '{有|yǒu}', '{时间|shíjiān}', '{吗|ma}'], alt: [['{星期六|xīngqīliù}', '{你|nǐ}', '{有|yǒu}', '{时间|shíjiān}', '{吗|ma}']], ro: 'Nǐ xīngqīliù yǒu shíjiān ma?' },
        { vi: 'Tết Dương lịch chúng tôi nghỉ lễ ba ngày.', chips: ['{新年|xīnnián}', '{我们|wǒmen}', '{放假|fàngjià}', '{三|sān}', '{天|tiān}', '{个|ge}'], answer: ['{新年|xīnnián}', '{我们|wǒmen}', '{放假|fàngjià}', '{三|sān}', '{天|tiān}'], alt: [['{我们|wǒmen}', '{新年|xīnnián}', '{放假|fàngjià}', '{三|sān}', '{天|tiān}']], ro: 'Xīnnián wǒmen fàngjià sān tiān.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b6-np-viet-ngay',
      title: 'Viết ngày, tháng, thứ bằng chữ Hán',
      kind: 'fill',
      grammar: 'Tháng trước ngày sau (…月…号/日) · Thứ Hai = 星期一 · Chủ nhật = 星期天/星期日',
      items: [
        { q: 'Ngày 1 tháng 1', answers: ['一月一号', '一月一日'], hint: '一月 + 一号' },
        { q: 'Ngày 15 tháng 10', answers: ['十月十五号', '十月十五日'], hint: '十月 + 十五号' },
        { q: 'Ngày 20 tháng 5', answers: ['五月二十号', '五月二十日'], hint: '五月 + 二十号' },
        { q: 'Ngày 2 tháng 2', answers: ['二月二号', '二月二日'], hint: 'Dùng 二, không dùng 两' },
        { q: 'Thứ Hai', answers: ['星期一'], hint: 'Đầu tuần = 1' },
        { q: 'Thứ Tư', answers: ['星期三'], hint: '4 − 1 = 3' },
        { q: 'Thứ Năm', answers: ['星期四'], hint: '5 − 1 = 4' },
        { q: 'Chủ nhật', answers: ['星期天', '星期日'], hint: 'Không có 星期七!' },
      ],
    },
    {
      t: 'quiz',
      id: 'b6-np-dien',
      title: 'Điền một từ vào （　）: 月 · 号 · 几 · 是 · 星期天 · 昨天 · 明年 · 不 · 没 · 天',
      kind: 'fill',
      grammar: '几月几号 · 星期几 · 不是 (phủ định) · 去年/今年/明年 · 前天/昨天/今天/明天/后天',
      items: [
        { q: '{今天|jīntiān}{十|shí}（　）{十五|shíwǔ}{号|hào}。', answers: ['月'], hint: 'THÁNG 10' },
        { q: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{八|bā}{月|yuè}{八|bā}（　）。', answers: ['号', '日'], hint: 'NGÀY 8' },
        { q: '{今天|jīntiān}{星期|xīngqī}（　）？', answers: ['几'], hint: 'Thứ MẤY?' },
        { q: '{明天|míngtiān}{不|bú}（　）{星期六|xīngqīliù}，{是|shì}{星期五|xīngqīwǔ}。', answers: ['是'], hint: 'Phủ định thứ bắt buộc dùng 不是' },
        { q: '{星期六|xīngqīliù}{和|hé}（　）{我们|wǒmen}{不|bú}{上课|shàngkè}。', answers: ['星期天', '星期日'], hint: 'CHỦ NHẬT' },
        { q: '{今天|jīntiān}{星期四|xīngqīsì}，（　）{星期三|xīngqīsān}。', answers: ['昨天'], hint: 'HÔM QUA' },
        { q: '{今年|jīnnián}{二〇二六|èr líng èr liù}{年|nián}，（　）{二〇二七|èr líng èr qī}{年|nián}。', answers: ['明年'], hint: 'NĂM SAU' },
        { q: '{我|wǒ}（　）{知道|zhīdào}{他|tā}{的|de}{生日|shēngrì}。', answers: ['不'], hint: 'Tôi KHÔNG biết' },
        { q: '{星期六|xīngqīliù}{我|wǒ}（　）{有|yǒu}{课|kè}。', answers: ['没'], hint: 'KHÔNG có tiết' },
        { q: '{我们|wǒmen}{放假|fàngjià}{三|sān}（　）。', answers: ['天'], hint: 'Nghỉ lễ ba NGÀY' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 6',
      items: [
        m('"Ngày 12 tháng 3" nói thế nào?', ['十二号三月', '三月十二号', '十二月三号', '三号十二月'], 1, 'Tháng trước, ngày sau: 三月十二号.'),
        m('"Thứ Năm" là:', ['星期五', '星期四', '星期三', '星期六'], 1, '星期一 = Thứ Hai → Thứ Năm = 星期四.'),
        m('"Ngày 2 tháng 2" viết là:', ['两月两号', '二月两号', '二月二号', '两月二号'], 2, 'Tháng và ngày luôn dùng 二, không dùng 两.'),
        m('"Ngày mai không phải thứ Bảy" — câu nào đúng?', ['明天不星期六。', '明天没星期六。', '明天不是星期六。', '明天星期六不是。'], 2, 'Phủ định câu vị ngữ danh từ bắt buộc dùng 不是.'),
        m('"Ngày mai tôi đi đến trường" — câu nào đúng?', ['我去学校明天。', '我明天去学校。', '我在明天去学校。', '去学校明天我。'], 1, 'Trạng ngữ thời gian đứng trước động từ (sau S hoặc đầu câu), không dùng 在.'),
        m('一月一号 đọc đúng là:', ['yí yuè yí hào', 'yì yuè yì hào', 'yī yuè yī hào', 'yāo yuè yāo hào'], 2, 'Trong ngày tháng (số thứ tự), 一 giữ nguyên thanh 1: yī yuè yī hào.'),
        m('Hôm nay là thứ Năm (星期四), vậy **前天** là:', ['星期三', '星期二', '星期五', '星期六'], 1, '前天 = hôm kia (trước hôm qua): trước 星期四 hai ngày là 星期二.'),
        m('Câu nào **sai**?', ['今天几月几号？', '明天星期几？', '你的生日是几月几号吗？', '我们星期六没有课。'], 2, 'Câu đã có từ để hỏi 几 thì KHÔNG thêm 吗.'),
        m('"Nghỉ lễ ba ngày" nói là:', ['放假三个天', '放假三天', '三天放假个', '放假三日个'], 1, '天 tự làm lượng từ, không thêm 个: 三天.'),
        m('Thứ tự đúng của "Thứ Năm, ngày 15 tháng 10 năm 2026":', ['星期四，十五号十月二〇二六年', '二〇二六年十五号十月，星期四', '二〇二六年十月十五号，星期四', '十月十五号二〇二六年，星期四'], 2, 'Luôn xếp từ LỚN đến NHỎ: năm → tháng → ngày → thứ.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b6-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 6 — 12 chữ: 今 明 昨 天 月 日 星 期 生 去 回 休',
  goal: 'Nhận mặt, nhớ mẹo hình – bộ thủ và viết đúng 12 chữ Hán cốt lõi về ngày, tháng, thứ và lịch sinh hoạt; đọc chữ trần câu về ngày tháng.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        'Bài 5 đã viết xong số **一 đến 十** cùng **号** và **年**. Bài 6 học thêm **12 chữ** về ngày, tháng, thứ — xong là viết được trọn vẹn ngày tháng năm!',
        '**Bộ 日 (mặt trời)** là "chìa khoá" của bài: xuất hiện trong **日 · 明 · 昨 · 星** — cứ thấy 日 là nghĩ ngay tới mặt trời, ánh sáng, ngày tháng.',
        '**Bộ 月 (mặt trăng)** có trong **月 · 明 · 期** — ghép **日 + 月** thành **明** (sáng, ngày mai) là một trong những chữ hội ý đẹp nhất chữ Hán.',
        '**休** = **亻 (người) + 木 (cây)**: người tựa gốc cây mà **nghỉ ngơi** — nhìn một lần là nhớ cả đời.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 6',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['今', 'jīn', 'KIM', '人 (nhân)', '4', 'nay, hiện nay', '今天 · 今年'],
        ['明', 'míng', 'MINH', '日 (nhật)', '8', 'sáng; (ngày/năm) sau', '明天 · 明年'],
        ['昨', 'zuó', 'TẠC', '日 (nhật)', '9', '(ngày) qua', '昨天'],
        ['天', 'tiān', 'THIÊN', '大 (đại)', '4', 'ngày; trời', '今天 · 星期天'],
        ['月', 'yuè', 'NGUYỆT', '月 (tự là bộ)', '4', 'tháng; mặt trăng', '十月 · 几月'],
        ['日', 'rì', 'NHẬT', '日 (tự là bộ)', '4', 'ngày; mặt trời', '生日 · 星期日'],
        ['星', 'xīng', 'TINH', '日 (nhật)', '9', 'ngôi sao', '星期 · 星期一'],
        ['期', 'qī', 'KỲ', '月 (nguyệt)', '12', 'kỳ, thời hạn', '星期 · 日期'],
        ['生', 'shēng', 'SINH', '生 (tự là bộ)', '5', 'sinh ra, sống', '生日 · 学生'],
        ['去', 'qù', 'KHỨ', '厶 (tư)', '5', 'đi; (năm) qua', '去学校 · 去年'],
        ['回', 'huí', 'HỒI', '囗 (vây quanh)', '6', 'quay về', '回家'],
        ['休', 'xiū', 'HƯU', '亻 (nhân đứng)', '6', 'nghỉ ngơi', '休息'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        '**日** — hình **mặt trời** tròn có một chấm ở giữa, viết vuông lại thành khung 4 nét (nhớ đóng đáy cuối cùng). → **NHẬT**.',
        '**月** — hình **vầng trăng khuyết** có hai vạch ngang bên trong. Chu kỳ trăng tròn trăng khuyết là một **tháng**. → **NGUYỆT**.',
        '**明** = **日** (mặt trời) + **月** (mặt trăng): trời và trăng cùng chiếu → **sáng** (minh bạch), hết đêm sáng ra là **ngày mai** (明天). → **MINH**.',
        '**昨** = **日** (ngày) + **乍** (zhà — gợi âm): ngày vừa mới qua → **hôm qua** (昨天). → **TẠC**.',
        '**天** = nét **一** (bầu trời) đặt trên đầu chữ **大** (người dang tay): thứ bao trùm trên đầu con người là **trời**, mỗi vòng sáng–tối của trời là một **ngày**. → **THIÊN**.',
        '**今** — trên là mái **人**, dưới là nét chấm + nét ngang gập: giữ lấy khoảnh khắc **hiện tại, hôm nay**. → **KIM** (kim cổ).',
        '**星** = **日** (ánh sáng trên cao) + **生** (shēng, sinh ra — cũng gợi âm gần xīng): những đốm sáng sinh ra trên bầu trời đêm → **ngôi sao**. → **TINH**.',
        '**期** = **其** (qí — gợi âm) + **月** (mặt trăng): hẹn theo vòng trăng → **kỳ hạn, thời kỳ** (星期, 日期). → **KỲ**.',
        '**生** — hình **mầm cây** có lá vươn lên từ mặt đất → **sinh ra, sự sống** (生日 sinh nhật, 学生 học sinh). → **SINH**.',
        '**去** = **土** (đất) + **厶**: rời khỏi chỗ đang đứng mà **đi**; thời gian đã trôi qua → **去年** (năm ngoái). → **KHỨ** (quá khứ).',
        '**回** — ô vuông nhỏ nằm gọn trong ô vuông lớn (hình vòng xoáy quay trở lại chỗ cũ) → **quay về** (回家 về nhà). Viết khung ngoài → vẽ 口 bên trong → **đóng đáy** sau cùng!',
        '**休** = **亻** (người) + **木** (cái cây): đi đường mệt, tựa lưng vào gốc cây **nghỉ ngơi**. → **HƯU** (nghỉ hưu).',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**日 ↔ 目**: **日** (ngày) bên trong chỉ có **1** nét ngang (4 nét); **目** (mắt — mù) có **2** nét ngang (5 nét).',
        '**天 ↔ 夫 ↔ 大**: **天** nét ngang trên **ngắn**, nét ngang dưới **dài**, đầu không thò lên; **夫** (chồng — fū) nét phẩy **xuyên lên trên** nét ngang trên; **大** chỉ có một nét ngang.',
        '**今 ↔ 令**: **今** (jīn — nay) bên dưới là 1 chấm + nét ngang gập (4 nét); **令** (lìng — lệnh) có thêm 1 chấm bên dưới nữa (5 nét).',
        '**去 ↔ 云**: **去** (đi) phần trên là **土** (có nét sổ xuyên qua); **云** (yún — mây) phần trên là **二** (không có nét sổ).',
        '**休 ↔ 体**: **休** (nghỉ) bên phải là **木** (cây); **体** (tǐ — thân thể, trong 身体) bên phải là **本** (có thêm 1 nét ngang ở gốc).',
      ],
    },
    {
      t: 'readkanji',
      id: 'b6-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Nhớ: 一 trong 一月/一号/星期一 giữ yī; 不 trước thanh 4 đọc bú (不是, 不去, 不上课); 星期四 là thứ Năm. Đọc to cả câu rồi mới bấm hiện pinyin.',
      items: [
        { text: '{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Jīntiān jǐ yuè jǐ hào?', vi: 'Hôm nay ngày mấy tháng mấy?' },
        { text: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', ro: 'Jīntiān shí yuè shíwǔ hào.', vi: 'Hôm nay ngày 15 tháng 10.' },
        { text: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy?' },
        { text: '{今天|jīntiān}{星期四|xīngqīsì}，{明天|míngtiān}{星期五|xīngqīwǔ}。', ro: 'Jīntiān xīngqīsì, míngtiān xīngqīwǔ.', vi: 'Hôm nay thứ Năm, ngày mai thứ Sáu.' },
        { text: '{昨天|zuótiān}{星期三|xīngqīsān}，{很|hěn}{冷|lěng}。', ro: 'Zuótiān xīngqīsān, hěn lěng.', vi: 'Hôm qua thứ Tư, rất lạnh.' },
        { text: '{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}。', ro: 'Míngtiān bú shì xīngqīliù.', vi: 'Ngày mai không phải thứ Bảy.' },
        { text: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy?' },
        { text: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào.', vi: 'Sinh nhật tôi là ngày 17 tháng 10.' },
        { text: '{星期天|xīngqītiān}{我|wǒ}{不|bú}{去|qù}{学校|xuéxiào}。', ro: 'Xīngqītiān wǒ bú qù xuéxiào.', vi: 'Chủ nhật tôi không đi đến trường.' },
        { text: '{我们|wǒmen}{星期六|xīngqīliù}{和|hé}{星期日|xīngqīrì}{休息|xiūxi}。', ro: 'Wǒmen xīngqīliù hé xīngqīrì xiūxi.', vi: 'Thứ Bảy và Chủ nhật chúng tôi nghỉ ngơi.' },
        { text: '{明年|míngnián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}。', ro: 'Míngnián yī yuè yī hào shì xīnnián.', vi: 'Ngày 1 tháng 1 năm sau là Tết Dương lịch.' },
        { text: '{去年|qùnián}{我|wǒ}{十九|shíjiǔ}{岁|suì}，{今年|jīnnián}{二十|èrshí}{岁|suì}。', ro: 'Qùnián wǒ shíjiǔ suì, jīnnián èrshí suì.', vi: 'Năm ngoái tôi 19 tuổi, năm nay 20 tuổi.' },
        { text: '{放假|fàngjià}{我|wǒ}{回家|huíjiā}。', ro: 'Fàngjià wǒ huíjiā.', vi: 'Nghỉ lễ tôi về nhà.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (chỉ để nhận mặt, chưa cần học)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['明白', 'míngbai', 'MINH BẠCH', 'hiểu rõ'],
        ['天下', 'tiānxià', 'THIÊN HẠ', 'thiên hạ, khắp thế gian'],
        ['月球', 'yuèqiú', 'NGUYỆT CẦU', 'Mặt Trăng'],
        ['日记', 'rìjì', 'NHẬT KÝ', 'nhật ký'],
        ['明星', 'míngxīng', 'MINH TINH', 'ngôi sao (ca sĩ, diễn viên nổi tiếng)'],
        ['过去', 'guòqù', 'QUÁ KHỨ', 'quá khứ; đi qua'],
        ['回答', 'huídá', 'HỒI ĐÁP', 'trả lời'],
        ['退休', 'tuìxiū', 'THOÁI HƯU', 'nghỉ hưu'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b6-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Mỗi đoạn kể về lịch học và ngày sinh nhật của nhân vật. Đọc liền một hơi, rồi bấm hiện pinyin để tự kiểm tra.',
      items: [
        { text: '{今天|jīntiān}{是|shì}{二〇二六|èr líng èr liù}{年|nián}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。{明天|míngtiān}{星期五|xīngqīwǔ}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。{后天|hòutiān}{星期六|xīngqīliù}，{我们|wǒmen}{不|bú}{上课|shàngkè}。', ro: 'Jīntiān shì èr líng èr liù nián shí yuè shíwǔ hào, xīngqīsì. Míngtiān xīngqīwǔ, wǒmen yǒu kǎoshì. Hòutiān xīngqīliù, wǒmen bú shàngkè.', vi: 'Hôm nay là thứ Năm, ngày 15 tháng 10 năm 2026. Ngày mai thứ Sáu chúng tôi có bài thi. Ngày kia thứ Bảy chúng tôi không lên lớp.' },
        { text: '{我|wǒ}{叫|jiào}{兰兰|Lánlan}，{我|wǒ}{今年|jīnnián}{二十|èrshí}{岁|suì}。{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。{星期六|xīngqīliù}{我|wǒ}{和|hé}{王明|Wáng Míng}、{安娜|Ānnà}、{大伟|Dàwěi}{见面|jiànmiàn}。', ro: 'Wǒ jiào Lánlan, wǒ jīnnián èrshí suì. Wǒ de shēngrì shì shí yuè shíqī hào. Xīngqīliù wǒ hé Wáng Míng, Ānnà, Dàwěi jiànmiàn.', vi: 'Tôi tên là Lan, năm nay tôi 20 tuổi. Sinh nhật tôi là ngày 17 tháng 10. Thứ Bảy tôi gặp mặt Vương Minh, Anna và Đại Vĩ.' },
        { text: '{明年|míngnián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}，{学校|xuéxiào}{放假|fàngjià}{三|sān}{天|tiān}。{放假|fàngjià}{的|de}{时候|shíhou}，{王明|Wáng Míng}{回家|huíjiā}，{大伟|Dàwěi}{休息|xiūxi}。', ro: 'Míngnián yī yuè yī hào shì xīnnián, xuéxiào fàngjià sān tiān. Fàngjià de shíhou, Wáng Míng huíjiā, Dàwěi xiūxi.', vi: 'Ngày 1 tháng 1 năm sau là Tết Dương lịch, trường được nghỉ lễ ba ngày. Khi nghỉ lễ, Vương Minh về nhà, Đại Vĩ nghỉ ngơi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 6',
      items: [
        m('Chữ 明 được ghép từ hai bộ nào?', ['日 + 日', '日 + 月', '月 + 木', '日 + 生'], 1, '明 = 日 (mặt trời) + 月 (mặt trăng) → sáng, ngày mai.'),
        m('Chữ 休 (nghỉ ngơi) ghép từ:', ['亻 + 本', '亻 + 木', '人 + 禾', '口 + 木'], 1, '休 = 亻 (người) + 木 (cây): người tựa gốc cây nghỉ ngơi.'),
        m('Chữ nào KHÔNG có bộ 日?', ['明', '昨', '星', '期'], 3, '期 có bộ 月 ở bên phải; 明, 昨, 星 đều có bộ 日.'),
        m('Âm Hán Việt của 昨 là:', ['KIM', 'MINH', 'TẠC', 'HẬU'], 2, '昨 = TẠC (昨天 = TẠC THIÊN = hôm qua).'),
        m('Chữ nào nghĩa là "đi; năm qua"?', ['云', '去', '回', '生'], 1, '去 = KHỨ (去学校, 去年).'),
        m('Chữ 日 có mấy nét?', ['3', '4', '5', '6'], 1, '日 có 4 nét (khác 目 có 5 nét).'),
        m('Chữ 星 ghép từ:', ['日 + 王', '日 + 生', '月 + 生', '日 + 土'], 1, '星 = 日 + 生 → ngôi sao (TINH).'),
        m('Chữ nào có nghĩa là "quay về"?', ['口', '四', '回', '国'], 2, '回 = HỒI (回家 về nhà).'),
        m('Bộ thủ ở trên của 天 là chữ 一 đặt lên trên chữ:', ['人', '大', '木', '太'], 1, '天 = 一 + 大 (thứ lớn trên đầu con người → trời, ngày).'),
        m('Chữ nào trong cặp 今 / 令 là "nay, hôm nay"?', ['令', '今', 'Cả hai', 'Không chữ nào'], 1, '今 (4 nét) = KIM (今天, 今年).'),
      ],
    },
    {
      t: 'write',
      id: 'b6-viet-chu',
      title: 'Tập viết 12 chữ của Bài 6',
      note: 'Sắp theo số nét tăng dần. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần và đọc to pinyin. Chú ý: 日 và 回 đều đóng nét ngang đáy SAU CÙNG; 去 viết 土 trên trước, 厶 dưới sau; 明 viết 日 nhỏ gọn bên trái, 月 cao hơn bên phải.',
      chars: ['今', '天', '月', '日', '生', '去', '回', '休', '明', '昨', '星', '期'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b6-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 6 — ngày, tháng, thứ và lịch học (kiểu đề HSK 1)',
  goal: 'Nghe và ghi đúng ngày tháng, đổi nhanh thứ tiếng Trung sang tiếng Việt không nhầm 1 số, bắt được thông tin sinh nhật và lịch thi/nghỉ trong hội thoại.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe ngày tháng & thứ',
      items: [
        '**Viết ngay ra giấy** dạng số (vd. nghe 九月十号 → ghi **10/9**; nghe 星期四 → cộng 1 ghi **T5**).',
        'Cẩn thận cặp **星期四 (T5) ↔ 星期三 (T4)** và **星期六 (T7) ↔ 星期天 (CN)** — đọc đề bằng tiếng Việt nhớ cộng 1!',
        'Nghe chữ **不是** và **没有**: nếu nghe 明天**不是**星期六 thì loại ngay phương án Thứ Bảy.',
        'Đề hay hỏi mốc **khác** với câu nói: băng nói 今天星期四 (hôm nay T5), câu hỏi lại hỏi **明天** (ngày mai) hoặc **昨天** (hôm qua)!',
      ],
    },
    {
      t: 'note',
      title: 'Dạng đề HSK 1 (phần Nghe — 听力) dùng trong bài này',
      items: [
        '**Phần 1**: nghe cụm ngày tháng/thứ, so với tờ lịch mô tả, chọn **đúng (√) / sai (×)** → *Bài nghe 1*.',
        '**Phần 2–3**: nghe hội thoại hai lượt, chọn phương án khớp → *Bài nghe 2*.',
        '**Phần 4**: nghe hội thoại hoặc đoạn thông báo ngắn, trả lời nhiều câu hỏi → *Bài nghe 3, 4*.',
      ],
    },

    { t: 'h', text: 'Bài nghe 1 — Đúng (√) hay Sai (×)?' },
    {
      t: 'listen',
      id: 'b6-nghe-1',
      title: 'Năm tờ lịch ngắn',
      note: 'Mỗi câu hỏi mô tả một tờ lịch. Nghe rồi chọn Đúng nếu khớp, Sai nếu lệch ngày hoặc lệch thứ.',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}', ro: 'shí yuè shíwǔ hào', vi: 'ngày 15 tháng 10' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{星期四|xīngqīsì}', ro: 'xīngqīsì', vi: 'thứ Năm' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{一|yī}{月|yuè}{一|yī}{号|hào}，{新年|xīnnián}', ro: 'yī yuè yī hào, xīnnián', vi: 'ngày 1 tháng 1, năm mới' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{五|wǔ}{月|yuè}{十二|shí\'èr}{号|hào}', ro: "wǔ yuè shí'èr hào", vi: 'ngày 12 tháng 5' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{星期天|xīngqītiān}，{大家|dàjiā}{休息|xiūxi}', ro: 'xīngqītiān, dàjiā xiūxi', vi: 'Chủ nhật, mọi người nghỉ ngơi' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tờ lịch ghi: **15/10** (ngày 15 tháng 10).', ['Đúng (√)', 'Sai (×)'], 0, '十月十五号 = ngày 15 tháng 10 → khớp.'),
        m('Câu 2 — Tờ lịch ghi: **Thứ Tư**.', ['Đúng (√)', 'Sai (×)'], 1, '星期四 là **Thứ Năm**, không phải Thứ Tư!'),
        m('Câu 3 — Tờ lịch ghi: **01/01 — Happy New Year**.', ['Đúng (√)', 'Sai (×)'], 0, '一月一号，新年 = 1/1, Tết Dương lịch.'),
        m('Câu 4 — Tờ lịch ghi: **05/12** (ngày 5 tháng 12).', ['Đúng (√)', 'Sai (×)'], 1, '五月十二号 là ngày **12 tháng 5**, ngược với 05/12!'),
        m('Câu 5 — Tranh: lịch đề **Chủ nhật**, gia đình đang nghỉ ngơi ở nhà.', ['Đúng (√)', 'Sai (×)'], 0, '星期天 = Chủ nhật, 休息 = nghỉ ngơi.'),
      ],
    },

    { t: 'h', text: 'Bài nghe 2 — Bốn cặp hỏi đáp ngắn' },
    {
      t: 'listen',
      id: 'b6-nghe-2',
      title: 'Nghe hội thoại hai lượt',
      note: 'Chú ý kỹ câu hỏi: có câu hỏi về NGÀY MAI hoặc HÔM QUA, không phải ngày được nhắc đầu tiên!',
      lines: [
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy?' },
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{今天|jīntiān}{星期三|xīngqīsān}。', ro: 'Jīntiān xīngqīsān.', vi: 'Hôm nay thứ Tư.' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật bạn là ngày mấy tháng mấy?' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{九|jiǔ}{月|yuè}{十|shí}{号|hào}。', ro: 'Jiǔ yuè shí hào.', vi: 'Ngày 10 tháng 9.' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{明天|míngtiān}{我们|wǒmen}{去|qù}{学校|xuéxiào}{吗|ma}？', ro: 'Míngtiān wǒmen qù xuéxiào ma?', vi: 'Ngày mai chúng ta có đi đến trường không?' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{不|bú}{去|qù}，{明天|míngtiān}{星期六|xīngqīliù}，{没有|méiyǒu}{课|kè}。', ro: 'Bú qù, míngtiān xīngqīliù, méiyǒu kè.', vi: 'Không đi, ngày mai thứ Bảy, không có tiết.' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{考试|kǎoshì}{是|shì}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}{吗|ma}？', ro: 'Kǎoshì shì shí yuè shíwǔ hào ma?', vi: 'Kỳ thi là ngày 15 tháng 10 phải không?' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{不|bú}{是|shì}，{是|shì}{十|shí}{月|yuè}{十六|shíliù}{号|hào}。', ro: 'Bú shì, shì shí yuè shíliù hào.', vi: 'Không phải, là ngày 16 tháng 10.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-q2',
      title: 'Câu hỏi bài nghe 2',
      items: [
        m('Cặp 1: **Ngày mai** là thứ mấy?', ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], 1, 'Hôm nay 星期三 (Thứ Tư) → ngày mai là Thứ Năm (星期四).'),
        m('Cặp 2: Sinh nhật người nữ là ngày nào?', ['9 tháng 10', '10 tháng 9', '19 tháng 9'], 1, '九月十号 = ngày 10 tháng 9.'),
        m('Cặp 3: Vì sao ngày mai họ không đến trường?', ['Vì trời rất lạnh', 'Vì ngày mai thứ Bảy, không có tiết', 'Vì ngày mai là Tết Dương lịch'], 1, '明天星期六，没有课.'),
        m('Cặp 4: Ngày thi thật sự là ngày nào?', ['15 tháng 10', '16 tháng 10', '17 tháng 10'], 1, '不是，是十月十六号.'),
      ],
    },

    { t: 'h', text: 'Bài nghe 3 — Sinh nhật của các bạn trong lớp' },
    {
      t: 'listen',
      id: 'b6-nghe-3',
      title: 'Vương Minh và Lan ghi sổ sinh nhật cả nhóm',
      lines: [
        { who: '王明', voice: 'zh-nam', text: '{兰兰|Lánlan}，{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{后天|hòutiān}{是|shì}{你|nǐ}{的|de}{生日|shēngrì}，{对|duì}{吗|ma}？', ro: 'Lánlan, jīntiān shí yuè shíwǔ hào, hòutiān shì nǐ de shēngrì, duì ma?', vi: 'Lan ơi, hôm nay 15 tháng 10, ngày kia là sinh nhật bạn đúng không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{对|duì}！{十|shí}{月|yuè}{十七|shíqī}{号|hào}，{星期六|xīngqīliù}。', ro: 'Duì! Shí yuè shíqī hào, xīngqīliù.', vi: 'Đúng rồi! Thứ Bảy, 17 tháng 10.' },
        { who: '王明', voice: 'zh-nam', text: '{大伟|Dàwěi}{星期六|xīngqīliù}{有|yǒu}{时间|shíjiān}{吗|ma}？', ro: 'Dàwěi xīngqīliù yǒu shíjiān ma?', vi: 'Thứ Bảy Đại Vĩ có rảnh không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{有|yǒu}，{安娜|Ānnà}{也|yě}{有|yǒu}{时间|shíjiān}。{我们|wǒmen}{星期六|xīngqīliù}{去|qù}{老板|lǎobǎn}{的|de}{饭馆|fànguǎn}{见面|jiànmiàn}！', ro: 'Yǒu, Ānnà yě yǒu shíjiān. Wǒmen xīngqīliù qù lǎobǎn de fànguǎn jiànmiàn!', vi: 'Có, Anna cũng rảnh. Thứ Bảy tụi mình tới quán bà chủ gặp mặt nhé!' },
        { who: '王明', voice: 'zh-nam', text: '{太|tài}{好|hǎo}{了|le}！{对|duì}{了|le}，{李|Lǐ}{老师|lǎoshī}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Tài hǎo le! Duì le, Lǐ lǎoshī de shēngrì shì jǐ yuè jǐ hào?', vi: 'Tuyệt quá! À đúng rồi, sinh nhật cô Lý là ngày mấy tháng mấy nhỉ?' },
        { who: '兰兰', voice: 'zh-nu', text: '{是|shì}{九|jiǔ}{月|yuè}{十|shí}{号|hào}。{我|wǒ}{还|hái}{知道|zhīdào}{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{三|sān}{月|yuè}{十二|shí\'èr}{号|hào}！', ro: "Shì jiǔ yuè shí hào. Wǒ hái zhīdào nǐ de shēngrì shì sān yuè shí'èr hào!", vi: 'Là ngày 10 tháng 9. Mình còn biết sinh nhật bạn là 12 tháng 3 nữa cơ!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('Sinh nhật Lan rơi vào thứ mấy?', ['Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'], 2, '十月十七号，星期六 — thứ Bảy.'),
        m('Thứ Bảy cả nhóm hẹn gặp ở đâu?', ['Ở trường học', 'Ở quán ăn của bà chủ', 'Ở nhà Vương Minh'], 1, '去老板的饭馆见面.'),
        m('Ai rảnh vào thứ Bảy?', ['Chỉ có Đại Vĩ', 'Chỉ có Anna', 'Cả Đại Vĩ và Anna đều có thời gian'], 2, '有，安娜也有时间.'),
        m('Sinh nhật cô Lý là ngày nào?', ['10 tháng 9', '9 tháng 10', '12 tháng 3'], 0, '九月十号 = ngày 10 tháng 9.'),
        m('Ngày 12 tháng 3 là sinh nhật của ai?', ['Lan', 'Vương Minh', 'Đại Vĩ'], 1, 'Lan nói với Vương Minh: 你的生日是三月十二号.'),
      ],
    },

    { t: 'h', text: 'Bài nghe 4 — Thông báo lịch học của cô Lý' },
    {
      t: 'listen',
      id: 'b6-nghe-4',
      title: 'Cô Lý thông báo lịch tuần này và Tết Dương lịch',
      note: 'Một người nói liền một mạch — ghi nhanh từng mốc ngày + việc tương ứng.',
      lines: [
        { who: '李老师', voice: 'zh-nu', text: '{同学|tóngxué}{们|men}{好|hǎo}！{今天|jīntiān}{是|shì}{二〇二六|èr líng èr liù}{年|nián}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。', ro: 'Tóngxuémen hǎo! Jīntiān shì èr líng èr liù nián shí yuè shíwǔ hào, xīngqīsì.', vi: 'Chào các em! Hôm nay là thứ Năm, ngày 15 tháng 10 năm 2026.' },
        { who: '李老师', voice: 'zh-nu', text: '{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}{星期五|xīngqīwǔ}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', ro: 'Míngtiān shí yuè shíliù hào xīngqīwǔ, wǒmen yǒu kǎoshì.', vi: 'Ngày mai thứ Sáu 16 tháng 10 chúng ta có bài thi.' },
        { who: '李老师', voice: 'zh-nu', text: '{星期六|xīngqīliù}{和|hé}{星期日|xīngqīrì}{学校|xuéxiào}{没有|méiyǒu}{课|kè}，{大家|dàjiā}{休息|xiūxi}。', ro: 'Xīngqīliù hé xīngqīrì xuéxiào méiyǒu kè, dàjiā xiūxi.', vi: 'Thứ Bảy và Chủ nhật trường không có tiết, mọi người nghỉ ngơi.' },
        { who: '李老师', voice: 'zh-nu', text: '{十|shí}{月|yuè}{十九|shíjiǔ}{号|hào}{星期一|xīngqīyī}，{我们|wǒmen}{上课|shàngkè}。', ro: 'Shí yuè shíjiǔ hào xīngqīyī, wǒmen shàngkè.', vi: 'Thứ Hai 19 tháng 10 chúng ta lên lớp.' },
        { who: '李老师', voice: 'zh-nu', text: '{明年|míngnián}{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}，{我们|wǒmen}{放假|fàngjià}{三|sān}{天|tiān}。{谢谢|xièxie}{大家|dàjiā}！', ro: 'Míngnián yī yuè yī hào shì xīnnián, wǒmen fàngjià sān tiān. Xièxie dàjiā!', vi: 'Ngày 1 tháng 1 năm sau là Tết Dương lịch, chúng ta được nghỉ lễ ba ngày. Cảm ơn các em!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('Cô Lý thông báo vào thứ mấy?', ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], 1, '今天是……星期四 (thứ Năm).'),
        m('Lớp có bài thi vào ngày nào?', ['15 tháng 10', '16 tháng 10', '19 tháng 10'], 1, '明天十月十六号星期五，我们有考试.'),
        m('Ngày 19 tháng 10 là thứ mấy và làm gì?', ['Thứ Hai — lên lớp học', 'Chủ nhật — nghỉ ngơi', 'Thứ Sáu — thi'], 0, '十月十九号星期一，我们上课.'),
        m('Tết Dương lịch sang năm trường nghỉ mấy ngày?', ['1 ngày', '2 ngày', '3 ngày'], 2, '新年，我们放假三天.'),
        m('Câu nào **KHÔNG đúng** với thông báo?', ['Thứ Bảy không có tiết.', 'Chủ nhật mọi người nghỉ ngơi.', 'Thứ Hai trường được nghỉ lễ.'], 2, 'Thứ Hai 19/10 lớp lên lớp học (上课), không phải nghỉ lễ.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b6-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 6 — hỏi ngày tháng, thứ, sinh nhật và lịch học',
  goal: 'Đọc trôi chảy và chuẩn thanh 12 câu then chốt về ngày, tháng, thứ và lịch sinh hoạt; trả lời trôi chảy câu hỏi của giám khảo/📞 CuongMini và tự nói lịch tuần của mình.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: nghe mẫu → ghi âm → xem điểm từng chữ. Chữ dưới 80 điểm: nghe lại, kiểm tra **thanh điệu** và **âm đầu uốn lưỡi / bật hơi**.',
        'Chỗ khó của bài: **xīngqītiān** (ba thanh 1 cao đều) · **yī yuè yī hào** (一 giữ thanh 1) · **zuótiān** (z không uốn, thanh 2) · **rì / shēngrì** (r uốn lưỡi, thanh 4) · **bú shàngkè / bú qù** (不 lên thanh 2).',
        'Danh sách 12 câu dưới đây cũng là bộ câu luyện của 📞 **CuongMini** cho Bài 6.',
        'Cuối bài: trả lời 5 câu hỏi bằng **câu đầy đủ** theo ngày thật hôm nay và lịch thật của bạn.',
      ],
    },
    {
      t: 'phatam',
      id: 'b6-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Đọc từ chậm đến tốc độ tự nhiên, mỗi câu 3 lần (lần 3 tắt pinyin). Chú ý giữ giọng cao phẳng ở thanh 1 (今天 jīntiān, 星期 xīngqī) và hạ dứt khoát ở thanh 4 (号 hào, 日 rì, 课 kè).',
      items: [
        { text: '{今天|jīntiān}{几|jǐ}{号|hào}？', ipa: 'Jīntiān jǐ hào?', vi: 'Hôm nay ngày mấy? — jīntiān hai thanh 1 cao phẳng' },
        { text: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ipa: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy? — bốn thanh 1 rồi thanh 3 trầm!' },
        { text: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}。', ipa: 'Jīntiān shí yuè shíwǔ hào.', vi: 'Hôm nay ngày 15 tháng 10.' },
        { text: '{昨天|zuótiān}{星期三|xīngqīsān}，{今天|jīntiān}{星期四|xīngqīsì}。', ipa: 'Zuótiān xīngqīsān, jīntiān xīngqīsì.', vi: 'Hôm qua thứ Tư, hôm nay thứ Năm.' },
        { text: '{明天|míngtiān}{不|bú}{是|shì}{星期六|xīngqīliù}。', ipa: 'Míngtiān bú shì xīngqīliù.', vi: 'Ngày mai không phải thứ Bảy. — bú shì' },
        { text: '{一|yī}{月|yuè}{一|yī}{号|hào}{是|shì}{新年|xīnnián}。', ipa: 'Yī yuè yī hào shì xīnnián.', vi: 'Ngày 1 tháng 1 là năm mới. — 一 giữ yī' },
        { text: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ipa: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy? — shēngrì uốn lưỡi' },
        { text: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。', ipa: 'Wǒ de shēngrì shì shí yuè shíqī hào.', vi: 'Sinh nhật của tôi là ngày 17 tháng 10.' },
        { text: '{我|wǒ}{明天|míngtiān}{去|qù}{学校|xuéxiào}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', ipa: 'Wǒ míngtiān qù xuéxiào, wǒmen yǒu kǎoshì.', vi: 'Ngày mai tôi đi đến trường, chúng tôi có bài thi.' },
        { text: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{我们|wǒmen}{不|bú}{上课|shàngkè}。', ipa: 'Xīngqīliù hé xīngqītiān wǒmen bú shàngkè.', vi: 'Thứ Bảy và Chủ nhật chúng tôi không lên lớp.' },
        { text: '{你|nǐ}{周末|zhōumò}{有|yǒu}{时间|shíjiān}{吗|ma}？{我们|wǒmen}{见面|jiànmiàn}！', ipa: 'Nǐ zhōumò yǒu shíjiān ma? Wǒmen jiànmiàn!', vi: 'Cuối tuần bạn có rảnh không? Chúng mình gặp mặt nhé!' },
        { text: '{今年|jīnnián}{我|wǒ}{不|bù}{回家|huíjiā}，{明年|míngnián}{放假|fàngjià}{我|wǒ}{回家|huíjiā}。', ipa: 'Jīnnián wǒ bù huíjiā, míngnián fàngjià wǒ huíjiā.', vi: 'Năm nay tôi không về nhà, năm sau nghỉ lễ tôi về nhà.' },
      ],
    },
    {
      t: 'note',
      title: 'Bốn bẫy phát âm của Bài 6 — nghe kỹ để tránh',
      items: [
        '**Chuỗi thanh 1**: **今天星期天** jīntiān xīngqītiān có **5 thanh 1 liên tiếp**! Người Việt hay tự hạ giọng ở âm cuối thành thanh huyền — hãy giữ cao đều từ đầu tới cuối.',
        '**一 giữ nguyên yī** trong ngày tháng thứ: **一月** yī yuè · **一号** yī hào · **星期一** xīngqīyī (khác 一个 yí ge, 一天 yì tiān).',
        '**不 đổi sang bú** trước thanh 4: **不是** bú shì · **不去** bú qù · **不上课** bú shàngkè · **不放假** bú fàngjià. Trước thanh 1-2-3 giữ **bù**: **不知道** bù zhīdào · **不回家** bù huíjiā · **不休息** bù xiūxi.',
        '**日 rì và 生日 shēngrì**: **r** cuộn đầu lưỡi lên (KHÔNG đọc như "d" hay "r" rung của tiếng Việt), thanh 4 gọn và dứt khoát.',
      ],
    },

    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Trong phần nói **HSKK sơ cấp**, giám khảo rất hay hỏi **hôm nay ngày mấy / thứ mấy**, **sinh nhật bạn ngày nào**, và **cuối tuần bạn làm gì**. Đọc đoạn mẫu dưới đây để học cách mở rộng thêm một câu cho tự nhiên.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān jǐ yuè jǐ hào? Xīngqī jǐ?', vi: 'Hôm nay ngày mấy tháng mấy? Thứ mấy?' },
        { who: 'Thí sinh', role: 'candidate', text: '{今天|jīntiān}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。{明天|míngtiān}{星期五|xīngqīwǔ}。', ro: 'Jīntiān shí yuè shíwǔ hào, xīngqīsì. Míngtiān xīngqīwǔ.', vi: 'Hôm nay là thứ Năm, ngày 15 tháng 10. Ngày mai là thứ Sáu.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật em là ngày mấy tháng mấy?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{的|de}{生日|shēngrì}{是|shì}{十|shí}{月|yuè}{十七|shíqī}{号|hào}。{今年|jīnnián}{我|wǒ}{二十|èrshí}{岁|suì}。', ro: 'Wǒ de shēngrì shì shí yuè shíqī hào. Jīnnián wǒ èrshí suì.', vi: 'Sinh nhật em là ngày 17 tháng 10. Năm nay em 20 tuổi.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{明天|míngtiān}{有|yǒu}{课|kè}{吗|ma}？', ro: 'Nǐ míngtiān yǒu kè ma?', vi: 'Ngày mai em có tiết học không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{有|yǒu}。{明天|míngtiān}{我|wǒ}{去|qù}{学校|xuéxiào}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', ro: 'Yǒu. Míngtiān wǒ qù xuéxiào, wǒmen yǒu kǎoshì.', vi: 'Có ạ. Ngày mai em đến trường, lớp em có bài thi.' },
        { who: 'Giám khảo', role: 'examiner', text: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{你|nǐ}{上课|shàngkè}{吗|ma}？', ro: 'Xīngqīliù hé xīngqītiān nǐ shàngkè ma?', vi: 'Thứ Bảy và Chủ nhật em có lên lớp không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{不|bú}{上课|shàngkè}。{周末|zhōumò}{我|wǒ}{没有|méiyǒu}{课|kè}，{我|wǒ}{休息|xiūxi}，{也|yě}{和|hé}{朋友|péngyou}{见面|jiànmiàn}。', ro: 'Bú shàngkè. Zhōumò wǒ méiyǒu kè, wǒ xiūxi, yě hé péngyou jiànmiàn.', vi: 'Không ạ. Cuối tuần em không có tiết, em nghỉ ngơi và gặp mặt bạn bè.' },
        { who: 'Giám khảo', role: 'examiner', text: '{明年|míngnián}{新年|xīnnián}{学校|xuéxiào}{放假|fàngjià}{吗|ma}？', ro: 'Míngnián xīnnián xuéxiào fàngjià ma?', vi: 'Tết Dương lịch sang năm trường em có được nghỉ lễ không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{放假|fàngjià}，{我们|wǒmen}{放假|fàngjià}{三|sān}{天|tiān}。', ro: 'Fàngjià, wǒmen fàngjià sān tiān.', vi: 'Có ạ, trường em được nghỉ lễ ba ngày.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về ngày tháng',
      items: [
        'Luôn nhẩm **tháng trước, ngày sau** trước khi mở miệng — đừng dịch từng chữ từ tiếng Việt sang.',
        'Muốn câu trả lời nghe dày dặn hơn: trả lời ngày xong, thêm luôn **thứ** hoặc **việc sẽ làm** (vd. 我的生日是五月二十号，我很高兴。).',
        'Khi cần nói **không nhớ / không biết ngày nào**, câu cứu cánh cực tự nhiên là **对不起，我不知道。** (Xin lỗi, em không biết ạ.)',
        'Khi đặt từ thời gian trong câu tự nói: thói quen tốt nhất là **nói thời gian ngay đầu câu** (**星期六**我休息。 / **明天**我去学校。) — không bao giờ sợ đặt nhầm cuối câu!',
      ],
    },

    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Nghe từng câu hỏi rồi ghi âm câu trả lời **theo ngày thật hôm nay và sinh nhật thật của bạn**. Nói xong, thử ghép thành đoạn 30 giây: **今天是…月…号，星期…。我的生日是…月…号。星期一到星期五我很忙，星期六和星期天我休息。**',
    },
    {
      t: 'examples',
      items: [
        { en: '{今天|jīntiān}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Jīntiān jǐ yuè jǐ hào?', vi: 'Hôm nay ngày mấy tháng mấy? → 今天…月…号。' },
        { en: '{今天|jīntiān}{星期|xīngqī}{几|jǐ}？', ro: 'Jīntiān xīngqī jǐ?', vi: 'Hôm nay thứ mấy? → 今天星期…。' },
        { en: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật bạn ngày mấy tháng mấy? → 我的生日是…月…号。' },
        { en: '{你|nǐ}{明天|míngtiān}{忙|máng}{吗|ma}？', ro: 'Nǐ míngtiān máng ma?', vi: 'Ngày mai bạn có bận không? → 我明天很忙 / 不忙。' },
        { en: '{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{你|nǐ}{休息|xiūxi}{吗|ma}？', ro: 'Xīngqīliù hé xīngqītiān nǐ xiūxi ma?', vi: 'Thứ Bảy và Chủ nhật bạn có nghỉ không? → 休息，周末我没有课。' },
      ],
    },
    {
      t: 'speak',
      id: 'b6-noi-ghi-am',
      part: '1',
      questions: ['今天几月几号？', '今天星期几？', '你的生日是几月几号？', '你明天忙吗？', '星期六和星期天你休息吗？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b6-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 6 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Kiểm tra toàn diện Bài 6: viết đúng ngày tháng năm và thứ bằng chữ Hán, đặt trạng ngữ thời gian đúng vị trí, phân biệt thứ Việt–Trung và đọc hiểu lịch trình ngắn.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán**. Dấu câu có hay không, có hay bỏ 是 ở câu khẳng định ngày/thứ đều được chấm đúng.',
        'Ô pinyin: gõ **có dấu thanh** (jīntiān) hoặc **dạng số** (jin1tian1); thanh nhẹ bỏ số hoặc gõ 5 (xiu1xi / xiu1xi5).',
        'Công thức nhớ nhanh: **年 → 月 → 号/日 → 星期** · **Thứ Hai = 星期一** · **phủ định = 不是** · **thời gian TRƯỚC động từ**.',
        'Đạt ≥ 80% → sang Bài 7 (现在几点 — giờ giấc, lịch sinh hoạt). Dưới 70% → ôn lại Ngữ pháp ② (thứ) và ⑤ (vị trí thời gian).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b6-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '…月…号(日) · 星期… · S + 不是 + ngày/thứ · S + thời gian + V',
      items: [
        { q: 'Hôm nay ngày mấy tháng mấy?', answers: ['今天几月几号？', '今天是几月几号？', '今天几月几日？'], hint: '今天 · 几月几号' },
        { q: 'Hôm nay là ngày 15 tháng 10.', answers: ['今天十月十五号。', '今天是十月十五号。', '今天十月十五日。', '今天是十月十五日。'], hint: 'Tháng trước, ngày sau' },
        { q: 'Hôm nay là thứ Năm.', answers: ['今天星期四。', '今天是星期四。'], hint: 'Thứ Năm = 星期四 (5 − 1)' },
        { q: 'Hôm qua là thứ Tư.', answers: ['昨天星期三。', '昨天是星期三。'], hint: '昨天 · 星期三' },
        { q: 'Ngày mai không phải thứ Bảy.', answers: ['明天不是星期六。'], hint: 'Phủ định bắt buộc 不是' },
        { q: 'Sinh nhật của tôi là ngày 17 tháng 10.', answers: ['我的生日是十月十七号。', '我的生日是十月十七日。'], hint: '我的生日 · 是 · 十月十七号' },
        { q: 'Ngày mai tôi đi đến trường.', answers: ['我明天去学校。', '明天我去学校。'], hint: 'Thời gian đứng TRƯỚC 去学校' },
        { q: 'Thứ Sáu chúng tôi có bài thi.', answers: ['我们星期五有考试。', '星期五我们有考试。'], hint: '星期五 · 有 · 考试' },
        { q: 'Chủ nhật tôi không lên lớp.', answers: ['星期天我不上课。', '我星期天不上课。', '星期日我不上课。', '我星期日不上课。'], hint: '星期天 · 不上课' },
        { q: 'Ngày 1 tháng 1 là năm mới.', answers: ['一月一号是新年。', '一月一日是新年。'], hint: '一月一号 · 是 · 新年' },
        { q: 'Tôi không biết hôm nay thứ mấy.', answers: ['我不知道今天星期几。', '我不知道今天是星期几。'], hint: '不知道 · 今天星期几' },
        { q: 'Thứ Bảy bạn có thời gian không?', answers: ['你星期六有时间吗？', '星期六你有时间吗？'], hint: '星期六 · 有时间 · 吗' },
      ],
    },

    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b6-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '一 trong ngày/tháng/thứ giữ yī · 不 trước thanh 4 → bú · 休息/时候 có thanh nhẹ',
      items: [
        { q: '今天 (hôm nay)', answers: py('jīntiān', 'jin1tian1', 'jīn tiān', 'jin1 tian1'), hint: '1 + 1' },
        { q: '昨天 (hôm qua)', answers: py('zuótiān', 'zuo2tian1', 'zuó tiān', 'zuo2 tian1'), hint: '2 + 1' },
        { q: '星期四 (thứ Năm)', answers: py('xīngqīsì', 'xing1qi1si4', 'xīngqī sì', 'xing1qi1 si4', 'xīng qī sì', 'xing1 qi1 si4'), hint: '1 + 1 + 4' },
        { q: '生日 (sinh nhật)', answers: py('shēngrì', 'sheng1ri4', 'shēng rì', 'sheng1 ri4'), hint: '1 + 4' },
        { q: '一月一号 (1 tháng 1)', answers: py('yī yuè yī hào', 'yi1 yue4 yi1 hao4', 'yīyuè yīhào', 'yi1yue4 yi1hao4'), hint: '一 giữ thanh 1' },
        { q: '休息 (nghỉ ngơi)', answers: py('xiūxi', 'xiu1xi', 'xiu1xi5', 'xiū xi', 'xiu1 xi', 'xiu1 xi5'), hint: '1 + nhẹ' },
        { q: '上课 (lên lớp)', answers: py('shàngkè', 'shang4ke4', 'shàng kè', 'shang4 ke4'), hint: '4 + 4' },
        { q: '不去 (không đi)', answers: py('bú qù', 'bu2 qu4', 'búqù', 'bu2qu4'), hint: '不 trước thanh 4 → thanh 2' },
      ],
    },

    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b6-bt-trac-nghiem',
      title: 'Chọn đáp án đúng nhất',
      items: [
        m('"Ngày 20 tháng 5" là:', ['二十号五月', '五月二十号', '五号二十月', '二月五十号'], 1, 'Tháng trước, ngày sau: 五月二十号.'),
        m('星期二 là thứ mấy trong tiếng Việt?', ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm'], 1, '星期一 = Thứ Hai → 星期二 = Thứ Ba.'),
        m('Hôm nay là 星期六 (thứ Bảy). Vậy **明天** là:', ['星期七', '星期五', '星期天', '星期一'], 2, 'Sau thứ Bảy là Chủ nhật: 星期天 / 星期日 (không có 星期七).'),
        m('Hôm nay là ngày 15 tháng 10. Vậy **前天** là:', ['十月十四号', '十月十三号', '十月十六号', '十月十七号'], 1, '前天 = hôm kia (trước hôm nay 2 ngày) → 13 tháng 10.'),
        m('Chọn câu đúng để nói "Hôm qua không phải thứ Ba":', ['昨天不星期二。', '昨天没星期二。', '昨天不是星期二。', '不是昨天星期二。'], 2, 'Phủ định ngày/thứ bắt buộc có 不是.'),
        m('Chọn câu có **trật tự đúng**:', ['我去学校星期一。', '我星期一去学校。', '我在星期一去学校。', '星期一去学校我。'], 1, 'S + thời gian + V (+ O), không thêm 在.'),
        m('"Tháng 2 năm 2026" viết là:', ['二〇二六年两月', '两〇二六年二月', '二〇二六年二月', '二月二〇二六年'], 2, 'Năm → tháng; trong tên tháng và năm dùng 二, không dùng 两.'),
        m('Không có tiết học vào thứ Bảy: 星期六我们（　）课。', ['不是', '没有', '不有', '不去'], 1, 'Phủ định của 有课 là 没有课.'),
        m('"Bạn có biết sinh nhật của Lan không?" — chọn động từ:', ['认识', '知道', '叫', '问'], 1, '知道 = biết thông tin (ngày sinh nhật).'),
        m('不上课 đọc pinyin đúng là:', ['bù shàngkè', 'bú shàngkè', 'bǔ shàngkè', 'bu shàngkè'], 1, '上 thanh 4 → 不 đổi sang thanh 2 (bú).'),
        m('"Năm ngoái tôi 19 tuổi" — chọn từ điền vào: （　）我十九岁。', ['昨天', '去年', '明年', '前天'], 1, '去年 = năm ngoái.'),
        m('Câu nào **KHÔNG đúng**?', ['学校放假三天。', '学校放假三个天。', '明天没有考试。', '周末大家休息。'], 1, '天 tự làm lượng từ, KHÔNG thêm 个 (三天, không phải 三个天).'),
      ],
    },

    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b6-bt-ghep',
      title: 'Ghép thành câu hoàn chỉnh',
      items: [
        { vi: 'Hôm nay là thứ Năm, ngày 15 tháng 10.', chips: ['{今天|jīntiān}', '{十|shí}', '{月|yuè}', '{十五|shíwǔ}', '{号|hào}', '{星期四|xīngqīsì}'], answer: ['{今天|jīntiān}', '{十|shí}', '{月|yuè}', '{十五|shíwǔ}', '{号|hào}', '{星期四|xīngqīsì}'], ro: 'Jīntiān shí yuè shíwǔ hào, xīngqīsì.' },
        { vi: 'Sinh nhật của Vương Minh là ngày 12 tháng 3.', chips: ['{王明|Wáng Míng}', '{的|de}', '{生日|shēngrì}', '{是|shì}', '{三|sān}', '{月|yuè}', '{十二|shí\'èr}', '{号|hào}'], answer: ['{王明|Wáng Míng}', '{的|de}', '{生日|shēngrì}', '{是|shì}', '{三|sān}', '{月|yuè}', '{十二|shí\'èr}', '{号|hào}'], ro: "Wáng Míng de shēngrì shì sān yuè shí'èr hào." },
        { vi: 'Hôm qua không phải thứ Hai.', chips: ['{昨天|zuótiān}', '{不|bú}', '{是|shì}', '{星期一|xīngqīyī}', '{没|méi}'], answer: ['{昨天|zuótiān}', '{不|bú}', '{是|shì}', '{星期一|xīngqīyī}'], ro: 'Zuótiān bú shì xīngqīyī.' },
        { vi: 'Thứ Hai chúng tôi lên lớp.', chips: ['{我们|wǒmen}', '{星期一|xīngqīyī}', '{上课|shàngkè}', '{星期二|xīngqī\'èr}'], answer: ['{我们|wǒmen}', '{星期一|xīngqīyī}', '{上课|shàngkè}'], alt: [['{星期一|xīngqīyī}', '{我们|wǒmen}', '{上课|shàngkè}']], ro: 'Wǒmen xīngqīyī shàngkè.' },
        { vi: 'Năm nay tôi không về nhà.', chips: ['{今年|jīnnián}', '{我|wǒ}', '{不|bù}', '{回家|huíjiā}', '{没|méi}'], answer: ['{今年|jīnnián}', '{我|wǒ}', '{不|bù}', '{回家|huíjiā}'], alt: [['{我|wǒ}', '{今年|jīnnián}', '{不|bù}', '{回家|huíjiā}']], ro: 'Jīnnián wǒ bù huíjiā.' },
        { vi: 'Ngày kia là thứ mấy?', chips: ['{后天|hòutiān}', '{是|shì}', '{星期|xīngqī}', '{几|jǐ}', '{吗|ma}'], answer: ['{后天|hòutiān}', '{是|shì}', '{星期|xīngqī}', '{几|jǐ}'], alt: [['{后天|hòutiān}', '{星期|xīngqī}', '{几|jǐ}']], ro: 'Hòutiān shì xīngqī jǐ?' },
        { vi: 'Chủ nhật mọi người nghỉ ngơi.', chips: ['{星期天|xīngqītiān}', '{大家|dàjiā}', '{休息|xiūxi}', '{星期七|xīngqīqī}'], answer: ['{星期天|xīngqītiān}', '{大家|dàjiā}', '{休息|xiūxi}'], alt: [['{大家|dàjiā}', '{星期天|xīngqītiān}', '{休息|xiūxi}']], ro: 'Xīngqītiān dàjiā xiūxi.' },
        { vi: 'Tôi không biết ngày thi.', chips: ['{我|wǒ}', '{不|bù}', '{知道|zhīdào}', '{考试|kǎoshì}', '{的|de}', '{日期|rìqī}'], answer: ['{我|wǒ}', '{不|bù}', '{知道|zhīdào}', '{考试|kǎoshì}', '{的|de}', '{日期|rìqī}'], ro: 'Wǒ bù zhīdào kǎoshì de rìqī.' },
      ],
    },

    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b6-bt-sua-cau',
      title: 'Mỗi câu có một lỗi — viết lại câu đúng bằng chữ Hán',
      kind: 'translate',
      grammar: 'Tháng trước ngày sau · Thứ Việt − 1 · 不是 · Thời gian trước V · 不 có 星期七 / 两月 / 三个天',
      items: [
        { q: '~~今天十五号十月。~~ (Hôm nay ngày 15 tháng 10.)', answers: ['今天十月十五号。', '今天是十月十五号。'], hint: 'Tháng trước, ngày sau' },
        { q: '~~明天星期七。~~ (Ngày mai Chủ nhật.)', answers: ['明天星期天。', '明天星期日。', '明天是星期天。', '明天是星期日。'], hint: 'Chủ nhật không dùng 七' },
        { q: '~~今天不星期四。~~ (Hôm nay không phải thứ Năm.)', answers: ['今天不是星期四。'], hint: 'Thiếu 是 trong câu phủ định' },
        { q: '~~我去学校明天。~~ (Ngày mai tôi đi đến trường.)', answers: ['我明天去学校。', '明天我去学校。'], hint: 'Thời gian đứng TRƯỚC động từ' },
        { q: '~~我的生日是两月二号。~~ (Sinh nhật tôi là 2 tháng 2.)', answers: ['我的生日是二月二号。', '我的生日是二月二日。'], hint: 'Tháng 2 dùng 二' },
        { q: '~~今天几星期？~~ (Hôm nay thứ mấy?)', answers: ['今天星期几？', '今天是星期几？'], hint: '几 đứng SAU 星期' },
        { q: '~~我们放假三个天。~~ (Chúng tôi nghỉ lễ ba ngày.)', answers: ['我们放假三天。'], hint: '天 không đi với 个' },
        { q: '~~你的生日是几月几号吗？~~ (Sinh nhật bạn là ngày mấy tháng mấy?)', answers: ['你的生日是几月几号？'], hint: 'Câu có 几 không thêm 吗' },
      ],
    },

    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Trang nhật ký tháng Mười của Anna — "我的十月"',
      intro: 'Anna ghi lại lịch tuần này của lớp và vài ngày sinh nhật đáng nhớ trong cuốn sổ tay, chỉ dùng từ Bài 1–6. Đọc kỹ ba đoạn (thử tắt pinyin trước), rồi trả lời 6 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{我|wǒ}{叫|jiào}{安娜|Ānnà}，{我|wǒ}{今年|jīnnián}{十九|shíjiǔ}{岁|suì}。{今年|jīnnián}{是|shì}{二〇二六|èr líng èr liù}{年|nián}。{今天|jīntiān}{是|shì}{十|shí}{月|yuè}{十五|shíwǔ}{号|hào}，{星期四|xīngqīsì}。{北京|Běijīng}{今天|jīntiān}{不|bù}{冷|lěng}，{也|yě}{不|bú}{热|rè}，{很|hěn}{好|hǎo}！' },
        { label: 'B', text: '{星期一|xīngqīyī}、{星期二|xīngqī\'èr}、{星期三|xīngqīsān}、{星期四|xīngqīsì}{和|hé}{星期五|xīngqīwǔ}，{我们|wǒmen}{都|dōu}{去|qù}{学校|xuéxiào}{上课|shàngkè}。{明天|míngtiān}{十|shí}{月|yuè}{十六|shíliù}{号|hào}{星期五|xīngqīwǔ}，{我们|wǒmen}{有|yǒu}{考试|kǎoshì}，{所以|suǒyǐ}{今天|jīntiān}{大家|dàjiā}{很|hěn}{忙|máng}。{星期六|xīngqīliù}{和|hé}{星期天|xīngqītiān}{没有|méiyǒu}{课|kè}，{我们|wǒmen}{休息|xiūxi}。' },
        { label: 'C', text: '{后天|hòutiān}{十|shí}{月|yuè}{十七|shíqī}{号|hào}{是|shì}{兰兰|Lánlan}{的|de}{生日|shēngrì}！{兰兰|Lánlan}{今年|jīnnián}{二十|èrshí}{岁|suì}。{星期六|xīngqīliù}{我|wǒ}{和|hé}{王明|Wáng Míng}、{大伟|Dàwěi}{去|qù}{老板|lǎobǎn}{的|de}{饭馆|fànguǎn}{和|hé}{兰兰|Lánlan}{见面|jiànmiàn}。{我|wǒ}{的|de}{生日|shēngrì}{不|bú}{是|shì}{十|shí}{月|yuè}，{是|shì}{五|wǔ}{月|yuè}{二十|èrshí}{号|hào}。{明年|míngnián}{五|wǔ}{月|yuè}{二十|èrshí}{号|hào}，{我|wǒ}{也|yě}{二十|èrshí}{岁|suì}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b6-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('Anna viết trang nhật ký này vào thứ mấy?', ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], 1, 'Đoạn A: 今天是十月十五号，星期四 (thứ Năm).'),
        m('Thời tiết Bắc Kinh hôm đó thế nào?', ['Rất lạnh', 'Rất nóng', 'Không lạnh cũng không nóng, rất dễ chịu'], 2, 'Đoạn A: 北京今天不冷，也不热，很好！'),
        m('Vì sao hôm nay cả lớp rất bận?', ['Vì hôm nay là sinh nhật Lan', 'Vì ngày mai thứ Sáu 16/10 có bài thi', 'Vì thứ Bảy có tiết học'], 1, 'Đoạn B: 明天十月十六号星期五，我们有考试，所以今天大家很忙。(所以 suǒyǐ = cho nên, từ mở rộng.)'),
        m('Lớp của Anna lên lớp mấy ngày trong tuần?', ['4 ngày', '5 ngày (thứ Hai đến thứ Sáu)', '6 ngày'], 1, 'Đoạn B: 星期一 đến 星期五 đều đi học; 星期六 và 星期天 nghỉ.'),
        m('Thứ Bảy 17/10, nhóm bạn làm gì?', ['Đi thi ở trường', 'Gặp mặt Lan ở quán bà chủ để mừng sinh nhật Lan', 'Về nước nghỉ lễ'], 1, 'Đoạn C: 后天十月十七号是兰兰的生日！星期六我和王明、大伟去老板的饭馆和兰兰见面.'),
        m('Sang năm (2027), vào ngày 20 tháng 5, Anna tròn bao nhiêu tuổi?', ['19 tuổi', '20 tuổi', '21 tuổi'], 1, 'Đoạn A & C: năm nay 19 tuổi; 明年五月二十号，我也二十岁！(sinh nhật Anna là 20/5).'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 6',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 6', 'Sang Bài 7 (现在几点 — giờ giấc, lịch sinh hoạt). Thử gọi 📞 CuongMini kể ngày hôm nay, sinh nhật và lịch tuần của bạn!'],
        ['70–79%', 'Còn vài chỗ nhầm thứ/trật tự', 'Xem lại lỗi hay mắc ở Ngữ pháp ② (thứ) và ⑤ (vị trí thời gian), làm lại phần 4b.'],
        ['< 70%', 'Chưa vững', 'Ôn lại bảng 12 tháng & 7 thứ, đọc to lại 3 hội thoại và làm lại toàn bộ Bài tập.'],
      ],
    },
  ],
};

export const BAI_6: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
