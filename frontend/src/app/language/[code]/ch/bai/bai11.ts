/**
 * Bài 11 — HSK 1 · 怎么去: đi lại, 怎么, 坐/骑/开 + 去, 从…到… (quãng đường), 先…再…, 去/来/回 + nơi + V (khoá CH).
 *
 * Phạm vi: từ Bài 1–10 + 怎么, 坐, 走, 走路, 开车, 打车, 上车, 下车, 车, 火车, 汽车, 飞机, 路, 票, 机场, 火车站, 地方, 回,
 * 远, 快, 慢, 先, 再, 玩儿. Từ ngoài HSK 1 ghi "(từ mở rộng)": 骑, 公交车, 地铁, 出租车, 自行车, 天安门, 近, 分钟, 多长时间.
 * 千, 高铁, 辆, 条, 不用 chỉ nhắc trong ghi chú, có chú nghĩa. Chưa dùng 一起/吧 (Bài 17), A不A (Bài 12), 可以/会/能 (Bài 13), 了 việc đã xong (Bài 15).
 *
 * Quy ước pinyin như Bài 0–10. 天安门 Tiān'ānmén; 玩儿 wánr; 怎么 zěnme.
 *
 * Nhân vật như Bài 10. Sự thật mới chốt ở Bài 11:
 * - Ga tàu điện ngầm cạnh bệnh viện, cách trường năm phút đi bộ. Trường → Thiên An Môn: 40 phút tàu điện ngầm.
 * - Cô Lý nhà xa, đi xe buýt một tiếng rồi đi bộ, không lái xe. Đại Vĩ có xe đạp.
 * - Vương Minh và Đại Vĩ đi Thượng Hải bằng tàu chín giờ sáng thứ Bảy (550 tệ/vé, năm tiếng), tối Chủ nhật về.
 * - Bố Lan lái xe đi làm (bệnh viện).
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
  id: 'b11-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 怎么去 — Đi Thiên An Môn, mua vé tàu, đi làm bằng gì',
  goal: 'Hỏi và nói đi tới một nơi bằng cách nào, bằng xe gì, mất bao lâu, xa hay gần; mua được vé tàu; kể việc nào làm trước, việc nào làm sau.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 11 học gì',
      items: [
        'Hỏi cách đi: **你怎么去？ Nǐ zěnme qù?** (Bạn đi bằng gì, đi thế nào?) → **我坐地铁去。 Wǒ zuò dìtiě qù.** (Tôi đi bằng tàu điện ngầm.)',
        'Phương tiện đứng **trước** 去: **坐车去学校 zuò chē qù xuéxiào** (đi xe đến trường). Tiếng Việt thường để "bằng xe" ở cuối câu.',
        "**从 A 到 B**: **从学校到天安门 cóng xuéxiào dào Tiān'ānmén** (từ trường đến Thiên An Môn). Khung này Bài 7 đã dùng cho giờ, nay dùng cho **đường đi**.",
        'Mất bao lâu: **要四十分钟。 Yào sìshí fēnzhōng.** (Mất 40 phút.) Chữ **要** ở đây nghĩa là "cần, mất".',
        'Trước rồi sau: **先…，再…**: **先坐地铁，再走路。 Xiān zuò dìtiě, zài zǒulù.** (Đi tàu điện ngầm trước, rồi đi bộ.)',
      ],
    },
    { t: 'h', text: 'Học xong Bài 11 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Hỏi bạn cách đi chơi', 'Hỏi đi bằng gì, xa không, mất bao lâu', '怎么去天安门？坐地铁去。'],
        ['2. Ở quầy vé ga tàu', 'Nói đi đâu, ngày nào, mấy vé, hỏi giá', '我买两张去上海的票。'],
        ['3. Nói chuyện với cô giáo', 'Kể đi học, đi làm bằng gì, việc trước việc sau', '我先坐公交车，再走路。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Trong lúc nghe hãy vẽ một **đường kẻ có mũi tên**: điểm đi ở bên trái, điểm đến ở bên phải, ghi tên xe lên trên và số phút ở dưới.',
    },
    { t: 'h', text: 'Tình huống 1 — Lan muốn đi Thiên An Môn' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tối thứ Sáu, Lan định sáng mai đi chơi Thiên An Môn. Cô mới đến Bắc Kinh, chưa biết đường, nên hỏi Vương Minh. Vương Minh là người Bắc Kinh, đi đâu trong thành phố cậu cũng rõ.',
    },
    {
      t: 'dialogue',
      title: '怎么去天安门？— Đi Thiên An Môn thế nào?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{王明|Wáng Míng}，{我|wǒ}{明天|míngtiān}{想|xiǎng}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。{怎么|zěnme}{去|qù}？', ro: "Wáng Míng, wǒ míngtiān xiǎng qù Tiān'ānmén wánr. Zěnme qù?", vi: 'Vương Minh ơi, mai mình muốn đi chơi Thiên An Môn. Đi thế nào?' },
        { who: '王明 Vương Minh', role: 'b', text: '{坐|zuò}{地铁|dìtiě}{去|qù}。{地铁|dìtiě}{很|hěn}{快|kuài}，{票|piào}{也|yě}{很|hěn}{便宜|piányi}。', ro: 'Zuò dìtiě qù. Dìtiě hěn kuài, piào yě hěn piányi.', vi: 'Đi tàu điện ngầm. Tàu điện ngầm nhanh, vé cũng rẻ.' },
        { who: '兰兰 Lan', role: 'a', text: '{从|cóng}{学校|xuéxiào}{到|dào}{天安门|Tiān\'ānmén}{远|yuǎn}{吗|ma}？', ro: "Cóng xuéxiào dào Tiān'ānmén yuǎn ma?", vi: 'Từ trường đến Thiên An Môn có xa không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{不|bù}{远|yuǎn}，{坐|zuò}{地铁|dìtiě}{要|yào}{四十|sìshí}{分钟|fēnzhōng}。', ro: 'Bù yuǎn, zuò dìtiě yào sìshí fēnzhōng.', vi: 'Không xa, đi tàu điện ngầm mất 40 phút.' },
        { who: '兰兰 Lan', role: 'a', text: '{地铁站|dìtiězhàn}{在|zài}{哪儿|nǎr}？{我|wǒ}{怎么|zěnme}{走|zǒu}？', ro: 'Dìtiězhàn zài nǎr? Wǒ zěnme zǒu?', vi: 'Ga tàu điện ngầm ở đâu? Mình đi đường nào?' },
        { who: '王明 Vương Minh', role: 'b', text: '{地铁站|dìtiězhàn}{在|zài}{医院|yīyuàn}{旁边|pángbiān}，{很|hěn}{近|jìn}。{走路|zǒulù}{去|qù}{要|yào}{五|wǔ}{分钟|fēnzhōng}。', ro: 'Dìtiězhàn zài yīyuàn pángbiān, hěn jìn. Zǒulù qù yào wǔ fēnzhōng.', vi: 'Ga ở cạnh bệnh viện, gần lắm. Đi bộ mất 5 phút.' },
        { who: '兰兰 Lan', role: 'a', text: '{好|hǎo}。{我|wǒ}{先|xiān}{走路|zǒulù}{去|qù}{地铁站|dìtiězhàn}，{再|zài}{坐|zuò}{地铁|dìtiě}{去|qù}{天安门|Tiān\'ānmén}。', ro: "Hǎo. Wǒ xiān zǒulù qù dìtiězhàn, zài zuò dìtiě qù Tiān'ānmén.", vi: 'Được. Mình đi bộ ra ga trước, rồi đi tàu điện ngầm đến Thiên An Môn.' },
        { who: '王明 Vương Minh', role: 'b', text: '{对|duì}！{你|nǐ}{几|jǐ}{点|diǎn}{去|qù}？', ro: 'Duì! Nǐ jǐ diǎn qù?', vi: 'Đúng rồi! Mấy giờ bạn đi?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{八|bā}{点|diǎn}{去|qù}，{中午|zhōngwǔ}{回|huí}{学校|xuéxiào}。{谢谢|xièxie}{你|nǐ}！', ro: 'Wǒ bā diǎn qù, zhōngwǔ huí xuéxiào. Xièxie nǐ!', vi: 'Tám giờ mình đi, trưa về trường. Cảm ơn bạn!' },
        { who: '王明 Vương Minh', role: 'b', text: '{不客气|bú kèqi}！', ro: 'Bú kèqi!', vi: 'Không có gì!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**怎么去？ Zěnme qù?** hỏi **phương tiện**: đi bằng gì. **怎么走？ Zěnme zǒu?** thường hỏi **đường**: đi lối nào, rẽ đâu. Tiếng Việt đều nói "đi thế nào".',
        '**坐地铁去 zuò dìtiě qù** = đi bằng tàu điện ngầm. 坐 (ngồi) + xe đứng trước, 去 đứng sau.',
        "**去天安门玩儿 qù Tiān'ānmén wánr** = đi Thiên An Môn chơi. Nơi đến trước, việc làm ở đó sau, giống tiếng Việt.",
        '**要四十分钟 yào sìshí fēnzhōng** = mất 40 phút. Bài 8 bạn học 要 là "muốn lấy"; ở đây 要 là "cần, mất".',
        '**回学校 huí xuéxiào** = về trường. Lan ở ký túc xá trong trường nên dùng 回 (về), không dùng 去.',
        'Vương Minh trả lời gọn "坐地铁去": chủ ngữ bỏ được khi hai bên đều hiểu.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{怎么|zěnme}{去|qù}{天安门|Tiān\'ānmén}？', ro: "Nǐ zěnme qù Tiān'ānmén?", vi: 'Bạn đi Thiên An Môn bằng gì?' },
        { en: '{我|wǒ}{坐|zuò}{地铁|dìtiě}{去|qù}。', ro: 'Wǒ zuò dìtiě qù.', vi: 'Tôi đi bằng tàu điện ngầm.' },
        { en: '{从|cóng}{学校|xuéxiào}{到|dào}{天安门|Tiān\'ānmén}{远|yuǎn}{吗|ma}？', ro: "Cóng xuéxiào dào Tiān'ānmén yuǎn ma?", vi: 'Từ trường đến Thiên An Môn có xa không?' },
        { en: '{坐|zuò}{地铁|dìtiě}{要|yào}{四十|sìshí}{分钟|fēnzhōng}。', ro: 'Zuò dìtiě yào sìshí fēnzhōng.', vi: 'Đi tàu điện ngầm mất 40 phút.' },
        { en: '{我|wǒ}{先|xiān}{走路|zǒulù}，{再|zài}{坐|zuò}{地铁|dìtiě}。', ro: 'Wǒ xiān zǒulù, zài zuò dìtiě.', vi: 'Tôi đi bộ trước, rồi đi tàu điện ngầm.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Vương Minh mua vé tàu' },
    {
      t: 'p',
      text: '**Bối cảnh.** Vương Minh và Đại Vĩ định đi Thượng Hải chơi. Chiều thứ Tư, Vương Minh ra ga tàu mua vé. Người bán vé hỏi cậu đi đâu, đi ngày nào, mua mấy vé.',
    },
    {
      t: 'dialogue',
      title: '我买两张票 — Cháu mua hai vé',
      lines: [
        { who: '售票员 Người bán vé', role: 'c', text: '{您好|nín hǎo}！{您|nín}{去|qù}{哪儿|nǎr}？', ro: 'Nín hǎo! Nín qù nǎr?', vi: 'Xin chào! Anh đi đâu?' },
        { who: '王明 Vương Minh', role: 'b', text: '{您好|nín hǎo}！{我|wǒ}{买|mǎi}{两|liǎng}{张|zhāng}{去|qù}{上海|Shànghǎi}{的|de}{票|piào}。', ro: 'Nín hǎo! Wǒ mǎi liǎng zhāng qù Shànghǎi de piào.', vi: 'Chào chị! Tôi mua hai vé đi Thượng Hải.' },
        { who: '售票员 Người bán vé', role: 'c', text: '{您|nín}{哪|nǎ}{天|tiān}{去|qù}？', ro: 'Nín nǎ tiān qù?', vi: 'Anh đi ngày nào?' },
        { who: '王明 Vương Minh', role: 'b', text: '{星期六|xīngqīliù}{上午|shàngwǔ}{去|qù}。{有|yǒu}{票|piào}{吗|ma}？', ro: 'Xīngqīliù shàngwǔ qù. Yǒu piào ma?', vi: 'Sáng thứ Bảy. Còn vé không ạ?' },
        { who: '售票员 Người bán vé', role: 'c', text: '{有|yǒu}。{上午|shàngwǔ}{九|jiǔ}{点|diǎn}{有|yǒu}{票|piào}，{十|shí}{点|diǎn}{半|bàn}{也|yě}{有|yǒu}。', ro: 'Yǒu. Shàngwǔ jiǔ diǎn yǒu piào, shí diǎn bàn yě yǒu.', vi: 'Còn. Buổi sáng chuyến chín giờ còn vé, chuyến mười rưỡi cũng còn.' },
        { who: '王明 Vương Minh', role: 'b', text: '{坐|zuò}{火车|huǒchē}{去|qù}{上海|Shànghǎi}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Zuò huǒchē qù Shànghǎi yào duō cháng shíjiān?', vi: 'Đi tàu đến Thượng Hải mất bao lâu?' },
        { who: '售票员 Người bán vé', role: 'c', text: '{要|yào}{五|wǔ}{个|ge}{小时|xiǎoshí}。', ro: 'Yào wǔ ge xiǎoshí.', vi: 'Mất năm tiếng.' },
        { who: '王明 Vương Minh', role: 'b', text: '{我|wǒ}{要|yào}{九|jiǔ}{点|diǎn}{的|de}。{一|yì}{张|zhāng}{多少钱|duōshao qián}？', ro: 'Wǒ yào jiǔ diǎn de. Yì zhāng duōshao qián?', vi: 'Tôi lấy chuyến chín giờ. Một vé bao nhiêu tiền?' },
        { who: '售票员 Người bán vé', role: 'c', text: '{一|yì}{张|zhāng}{五百|wǔbǎi}{五十|wǔshí}{块|kuài}，{两|liǎng}{张|zhāng}{一共|yígòng}{一千|yìqiān}{一百|yìbǎi}{块|kuài}。', ro: 'Yì zhāng wǔbǎi wǔshí kuài, liǎng zhāng yígòng yìqiān yìbǎi kuài.', vi: 'Một vé 550 tệ, hai vé tổng cộng 1.100 tệ.' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}，{给|gěi}{您|nín}{钱|qián}。{谢谢|xièxie}！', ro: 'Hǎo, gěi nín qián. Xièxie!', vi: 'Được, gửi chị tiền. Cảm ơn!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**两张票 liǎng zhāng piào** = hai vé. Vé là tờ giấy phẳng nên dùng lượng từ **张** (Bài 10).',
        '**去上海的票 qù Shànghǎi de piào** = vé đi Thượng Hải. Cụm "đi Thượng Hải" + 的 đứng **trước** 票.',
        '**哪天 nǎ tiān** = ngày nào. 天 đếm trực tiếp, không cần 个.',
        '**多长时间 duō cháng shíjiān** = bao lâu. Học cả cụm (từ mở rộng). Trả lời bằng **小时** hoặc **分钟**.',
        '**九点的 jiǔ diǎn de** = chuyến chín giờ. 的 thay cho danh từ đã rõ, như 大的 dà de ở Bài 8.',
        'Số tiền lớn: **千** qiān là "nghìn" (từ mở rộng). 1.100 tệ đọc là yìqiān yìbǎi kuài.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{您|nín}{去|qù}{哪儿|nǎr}？', ro: 'Nín qù nǎr?', vi: 'Anh (chị) đi đâu?' },
        { en: '{我|wǒ}{买|mǎi}{两|liǎng}{张|zhāng}{去|qù}{上海|Shànghǎi}{的|de}{票|piào}。', ro: 'Wǒ mǎi liǎng zhāng qù Shànghǎi de piào.', vi: 'Tôi mua hai vé đi Thượng Hải.' },
        { en: '{坐|zuò}{火车|huǒchē}{去|qù}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Zuò huǒchē qù yào duō cháng shíjiān?', vi: 'Đi bằng tàu hoả mất bao lâu?' },
        { en: '{要|yào}{五|wǔ}{个|ge}{小时|xiǎoshí}。', ro: 'Yào wǔ ge xiǎoshí.', vi: 'Mất năm tiếng.' },
        { en: '{我|wǒ}{要|yào}{九|jiǔ}{点|diǎn}{的|de}。', ro: 'Wǒ yào jiǔ diǎn de.', vi: 'Tôi lấy chuyến chín giờ.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Cô Lý đi làm bằng gì?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai, Đại Vĩ gặp cô Lý ở cổng trường. Cô vừa xuống xe buýt. Hai cô trò vừa đi vào lớp vừa nói chuyện đi lại.',
    },
    {
      t: 'dialogue',
      title: '您怎么来学校？— Cô đến trường bằng gì ạ?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{李老师|Lǐ lǎoshī}，{早上|zǎoshang}{好|hǎo}！{您|nín}{怎么|zěnme}{来|lái}{学校|xuéxiào}？', ro: 'Lǐ lǎoshī, zǎoshang hǎo! Nín zěnme lái xuéxiào?', vi: 'Em chào cô Lý! Cô đến trường bằng gì ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{我|wǒ}{先|xiān}{坐|zuò}{公交车|gōngjiāochē}，{再|zài}{走|zǒu}{十|shí}{分钟|fēnzhōng}{路|lù}。', ro: 'Wǒ xiān zuò gōngjiāochē, zài zǒu shí fēnzhōng lù.', vi: 'Cô đi xe buýt trước, rồi đi bộ mười phút.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{您|nín}{家|jiā}{很|hěn}{远|yuǎn}{吗|ma}？', ro: 'Nín jiā hěn yuǎn ma?', vi: 'Nhà cô xa lắm ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{很|hěn}{远|yuǎn}。{从|cóng}{我|wǒ}{家|jiā}{到|dào}{学校|xuéxiào}{要|yào}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Hěn yuǎn. Cóng wǒ jiā dào xuéxiào yào yí ge xiǎoshí.', vi: 'Xa. Từ nhà cô đến trường mất một tiếng.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{您|nín}{不|bù}{开车|kāichē}{来|lái}{吗|ma}？', ro: 'Nín bù kāichē lái ma?', vi: 'Cô không lái xe đến ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不|bù}{开车|kāichē}。{早上|zǎoshang}{车|chē}{很|hěn}{多|duō}，{开车|kāichē}{很|hěn}{慢|màn}。{你|nǐ}{呢|ne}？{你|nǐ}{怎么|zěnme}{来|lái}？', ro: 'Bù kāichē. Zǎoshang chē hěn duō, kāichē hěn màn. Nǐ ne? Nǐ zěnme lái?', vi: 'Cô không lái. Buổi sáng nhiều xe, lái xe chậm lắm. Còn em? Em đến bằng gì?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{骑|qí}{自行车|zìxíngchē}{来|lái}。{从|cóng}{宿舍|sùshè}{到|dào}{教室|jiàoshì}{很|hěn}{近|jìn}，{骑车|qíchē}{要|yào}{三|sān}{分钟|fēnzhōng}。', ro: 'Wǒ qí zìxíngchē lái. Cóng sùshè dào jiàoshì hěn jìn, qíchē yào sān fēnzhōng.', vi: 'Em đi xe đạp ạ. Từ ký túc xá đến phòng học gần lắm, đạp xe mất ba phút.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{真|zhēn}{快|kuài}！{现在|xiànzài}{七|qī}{点|diǎn}{五十|wǔshí}，{我们|wǒmen}{去|qù}{上课|shàngkè}！', ro: 'Zhēn kuài! Xiànzài qī diǎn wǔshí, wǒmen qù shàngkè!', vi: 'Nhanh thật! Bây giờ bảy giờ năm mươi rồi, mình vào lớp thôi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**怎么来学校？ Zěnme lái xuéxiào?** Cô Lý và Đại Vĩ đang **ở trường**, nên dùng **来** (đến đây), không dùng 去.',
        '**坐** dùng khi mình là khách (xe buýt, tàu, máy bay, taxi). **骑** qí dùng cho xe mình ngồi hai chân hai bên (xe đạp, xe máy). **开** kāi là tự lái. 骑车 qíchē là cách nói gọn của 骑自行车.',
        '**走十分钟路 zǒu shí fēnzhōng lù** = đi bộ mười phút. 走路 tách ra được, thời gian chen vào giữa. Nói 走路走十分钟 zǒulù zǒu shí fēnzhōng cũng đúng.',
        '**不开车来 bù kāichē lái** = không lái xe đến. 不 đứng trước **phương tiện**, vì cái bị phủ định là cách đi.',
        '**一个小时 yí ge xiǎoshí** có 个, còn **三分钟 sān fēnzhōng** không có 个.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{您|nín}{怎么|zěnme}{来|lái}{学校|xuéxiào}？', ro: 'Nín zěnme lái xuéxiào?', vi: 'Cô đến trường bằng gì?' },
        { en: '{我|wǒ}{坐|zuò}{公交车|gōngjiāochē}{来|lái}。', ro: 'Wǒ zuò gōngjiāochē lái.', vi: 'Tôi đến bằng xe buýt.' },
        { en: '{从|cóng}{我|wǒ}{家|jiā}{到|dào}{学校|xuéxiào}{要|yào}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Cóng wǒ jiā dào xuéxiào yào yí ge xiǎoshí.', vi: 'Từ nhà tôi đến trường mất một tiếng.' },
        { en: '{我|wǒ}{不|bù}{开车|kāichē}。', ro: 'Wǒ bù kāichē.', vi: 'Tôi không lái xe.' },
        { en: '{我|wǒ}{骑|qí}{自行车|zìxíngchē}{去|qù}{教室|jiàoshì}。', ro: 'Wǒ qí zìxíngchē qù jiàoshì.', vi: 'Tôi đi xe đạp đến phòng học.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: đi lại ở thành phố Trung Quốc' },
    {
      t: 'p',
      text: 'Các thành phố lớn như Bắc Kinh, Thượng Hải có mạng tàu điện ngầm rất dày. Trên biển chỉ dẫn, tên ga thường ghi bằng chữ Hán và chữ Latin, nên bạn đọc được pinyin là tìm được ga. Vào ga thường phải cho túi xách qua máy soi, nhớ để dư vài phút.',
    },
    {
      t: 'p',
      text: 'Xe đạp công cộng quét mã rất phổ biến: mở khoá bằng điện thoại, đi xong để vào chỗ cho phép. Đi giữa các thành phố thì người ta hay chọn **tàu cao tốc**, tiếng Trung là **高铁** gāotiě (từ mở rộng). Mua vé tàu cần giấy tờ tuỳ thân; người nước ngoài dùng hộ chiếu.',
    },
    {
      t: 'table',
      caption: 'Chọn động từ nào cho phương tiện nào?',
      head: ['Động từ', 'Nghĩa gốc', 'Đi với', 'Ví dụ'],
      rows: [
        ['坐 zuò', 'ngồi', '公交车, 地铁, 火车, 飞机, 出租车', '坐地铁去'],
        ['骑 qí', 'cưỡi', '自行车, xe máy, ngựa', '骑自行车去'],
        ['开 kāi', 'mở, lái', '车, 汽车 (mình cầm lái)', '开车去'],
        ['走路 zǒulù', 'đi bộ', 'không có xe', '走路去'],
        ['打车 dǎchē', 'gọi xe', 'taxi, xe công nghệ', '打车去'],
      ],
    },
    {
      t: 'note',
      title: 'Hỏi đường, đi xe nên biết',
      items: [
        'Lên taxi, nói thẳng nơi đến: 我去火车站。 Wǒ qù huǒchēzhàn. hoặc đưa màn hình có địa chỉ chữ Hán.',
        "Câu lịch sự hỏi đường: 请问，去天安门怎么走？ Qǐngwèn, qù Tiān'ānmén zěnme zǒu? Nơi đến đứng trước, 怎么走 đứng sau.",
        'Trên biển hiệu và bản đồ, chữ **站** là trạm, ga: 地铁站, 火车站, 车站.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b11-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 11 — 33 từ mới + 7 từ ôn: phương tiện, đường đi, nhanh chậm, xa gần',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 33 từ mới (cùng 7 từ ôn) để nói đi đâu, bằng gì, bao lâu, theo thứ tự nào.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Chữ 车** (xe) là chìa khoá: 汽车, 火车, 公交车, 出租车, 自行车, 开车, 打车, 上车, 下车. Biết 车 là đoán được nửa bài.',
        '**Ba động từ đi xe**: **坐** (ngồi, làm khách) · **骑** (xe đạp, xe máy) · **开** (tự lái).',
        '**走 ≠ 去**: 走 là bước đi, đi bộ, rời đi; 去 là đi **đến một nơi**.',
        'Âm Hán Việt giúp nhớ: 火车 HOẢ XA · 飞机 PHI CƠ · 机场 CƠ TRƯỜNG · 票 PHIẾU · 远 VIỄN · 近 CẬN · 先 TIÊN.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Đi bằng cách nào (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{怎么|zěnme}', pos: 'đại từ nghi vấn', ipa: 'zěnme', vi: 'thế nào, bằng cách nào', ex: '{你|nǐ}{怎么|zěnme}{去|qù}{学校|xuéxiào}？', exRo: 'Nǐ zěnme qù xuéxiào?', exVi: 'Bạn đi học bằng gì?', more: '怎么 đứng **trước** động từ. Chữ 么 đọc nhẹ, giống 什么. Có 怎么 rồi thì không thêm 吗.' },
        { w: '{坐|zuò}', pos: 'động từ', ipa: 'zuò', vi: 'ngồi; đi (xe, tàu, máy bay)', ex: '{我|wǒ}{坐|zuò}{公交车|gōngjiāochē}{去|qù}。', exRo: 'Wǒ zuò gōngjiāochē qù.', exVi: 'Tôi đi bằng xe buýt.', more: 'Hán Việt: **TOẠ** (toạ đàm). Chữ vẽ hai người 人 ngồi trên đất 土.' },
        { w: '{骑|qí}', pos: 'động từ', ipa: 'qí', vi: 'cưỡi, đi (xe đạp, xe máy) (từ mở rộng)', ex: '{她|tā}{骑|qí}{自行车|zìxíngchē}{去|qù}{商店|shāngdiàn}。', exRo: 'Tā qí zìxíngchē qù shāngdiàn.', exVi: 'Cô ấy đi xe đạp đến cửa hàng.', more: 'Hán Việt: KỴ (kỵ binh). Bên trái là 马 (ngựa).' },
        { w: '{开车|kāichē}', pos: 'động từ', ipa: 'kāichē', vi: 'lái xe', ex: '{我|wǒ}{爸爸|bàba}{开车|kāichē}{去|qù}{医院|yīyuàn}。', exRo: 'Wǒ bàba kāichē qù yīyuàn.', exVi: 'Bố tôi lái xe đến bệnh viện.', more: '开 KHAI (mở, lái) + 车 (xe).' },
        { w: '{打车|dǎchē}', pos: 'động từ', ipa: 'dǎchē', vi: 'bắt taxi, gọi xe', ex: '{我们|wǒmen}{打车|dǎchē}{去|qù}{机场|jīchǎng}。', exRo: 'Wǒmen dǎchē qù jīchǎng.', exVi: 'Chúng tôi bắt taxi ra sân bay.', more: 'Dùng cho taxi và xe gọi qua ứng dụng. Gần nghĩa: 坐出租车.' },
        { w: '{走|zǒu}', pos: 'động từ', ipa: 'zǒu', vi: 'đi (bước đi); rời đi', ex: '{从|cóng}{这儿|zhèr}{怎么|zěnme}{走|zǒu}？', exRo: 'Cóng zhèr zěnme zǒu?', exVi: 'Từ đây đi lối nào?', more: 'Hán Việt: TẨU, nghĩa xưa là "chạy", nay là "đi". Người Việt hay lẫn 走 với 去.' },
        { w: '{走路|zǒulù}', pos: 'động từ', ipa: 'zǒulù', vi: 'đi bộ', ex: '{我|wǒ}{走路|zǒulù}{去|qù}{学校|xuéxiào}。', exRo: 'Wǒ zǒulù qù xuéxiào.', exVi: 'Tôi đi bộ đến trường.', more: '走 (đi) + 路 (đường).' },
        { w: '{上车|shàngchē}', pos: 'động từ', ipa: 'shàngchē', vi: 'lên xe', ex: '{我们|wǒmen}{在|zài}{这儿|zhèr}{上车|shàngchē}。', exRo: 'Wǒmen zài zhèr shàngchē.', exVi: 'Chúng ta lên xe ở đây.', more: '上 ở đây là động từ "lên", đọc rõ thanh 4: shàng.' },
        { w: '{下车|xiàchē}', pos: 'động từ', ipa: 'xiàchē', vi: 'xuống xe', ex: '{我|wǒ}{在|zài}{天安门|Tiān\'ānmén}{下车|xiàchē}。', exRo: "Wǒ zài Tiān'ānmén xiàchē.", exVi: 'Tôi xuống xe ở Thiên An Môn.', more: '下 = xuống. Nơi xuống đứng trước: 在 + nơi + 下车 (Bài 10).' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Phương tiện (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{车|chē}', pos: 'danh từ', ipa: 'chē', vi: 'xe (nói chung)', ex: '{路|lù}{上|shang}{车|chē}{很|hěn}{多|duō}。', exRo: 'Lù shang chē hěn duō.', exVi: 'Trên đường nhiều xe.', more: 'Hán Việt: **XA**. Chữ giản thể chỉ có 4 nét.' },
        { w: '{公交车|gōngjiāochē}', pos: 'danh từ', ipa: 'gōngjiāochē', vi: 'xe buýt (từ mở rộng)', ex: '{这|zhè}{个|ge}{公交车|gōngjiāochē}{去|qù}{火车站|huǒchēzhàn}{吗|ma}？', exRo: 'Zhè ge gōngjiāochē qù huǒchēzhàn ma?', exVi: 'Xe buýt này có đi ga tàu không?', more: 'Hán Việt: CÔNG GIAO XA. Cũng nói 公共汽车.' },
        { w: '{地铁|dìtiě}', pos: 'danh từ', ipa: 'dìtiě', vi: 'tàu điện ngầm (từ mở rộng)', ex: '{坐|zuò}{地铁|dìtiě}{很|hěn}{快|kuài}。', exRo: 'Zuò dìtiě hěn kuài.', exVi: 'Đi tàu điện ngầm nhanh.', more: 'Hán Việt: ĐỊA THIẾT (đất + sắt: đường sắt dưới đất).' },
        { w: '{火车|huǒchē}', pos: 'danh từ', ipa: 'huǒchē', vi: 'tàu hoả', ex: '{我们|wǒmen}{坐|zuò}{火车|huǒchē}{去|qù}{上海|Shànghǎi}。', exRo: 'Wǒmen zuò huǒchē qù Shànghǎi.', exVi: 'Chúng tôi đi tàu đến Thượng Hải.', more: 'Hán Việt: **HOẢ XA** (xe lửa). Y hệt "xe lửa" của tiếng Việt.' },
        { w: '{汽车|qìchē}', pos: 'danh từ', ipa: 'qìchē', vi: 'ô tô', ex: '{这|zhè}{是|shì}{我|wǒ}{哥哥|gēge}{的|de}{汽车|qìchē}。', exRo: 'Zhè shì wǒ gēge de qìchē.', exVi: 'Đây là ô tô của anh trai tôi.', more: 'Hán Việt: KHÍ XA. Khi nói thường chỉ cần 车. Lượng từ của xe là 辆 liàng (từ mở rộng).' },
        { w: '{飞机|fēijī}', pos: 'danh từ', ipa: 'fēijī', vi: 'máy bay', ex: '{我|wǒ}{坐|zuò}{飞机|fēijī}{回|huí}{越南|Yuènán}。', exRo: 'Wǒ zuò fēijī huí Yuènán.', exVi: 'Tôi đi máy bay về Việt Nam.', more: 'Hán Việt: **PHI CƠ**. 机 gặp trong 手机.' },
        { w: '{出租车|chūzūchē}', pos: 'danh từ', ipa: 'chūzūchē', vi: 'taxi (từ mở rộng)', ex: '{坐|zuò}{出租车|chūzūchē}{很|hěn}{贵|guì}。', exRo: 'Zuò chūzūchē hěn guì.', exVi: 'Đi taxi đắt.', more: '出租 = cho thuê. Khi nói về việc đi taxi, 打车 gọn hơn.' },
        { w: '{自行车|zìxíngchē}', pos: 'danh từ', ipa: 'zìxíngchē', vi: 'xe đạp (từ mở rộng)', ex: '{这|zhè}{是|shì}{谁|shéi}{的|de}{自行车|zìxíngchē}？', exRo: 'Zhè shì shéi de zìxíngchē?', exVi: 'Đây là xe đạp của ai?', more: 'Hán Việt: TỰ HÀNH XA (xe tự mình làm cho chạy). Đi với động từ **骑**.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Đường đi và nơi đến (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{路|lù}', pos: 'danh từ', ipa: 'lù', vi: 'đường', ex: '{去|qù}{学校|xuéxiào}{的|de}{路|lù}{很|hěn}{近|jìn}。', exRo: 'Qù xuéxiào de lù hěn jìn.', exVi: 'Đường đến trường gần.', more: 'Hán Việt: **LỘ** (quốc lộ). Trên đường: 路上 lù shang. Lượng từ riêng là 条 (từ mở rộng).' },
        { w: '{票|piào}', pos: 'danh từ', ipa: 'piào', vi: 'vé', ex: '{一|yì}{张|zhāng}{票|piào}{多少钱|duōshao qián}？', exRo: 'Yì zhāng piào duōshao qián?', exVi: 'Một vé bao nhiêu tiền?', more: 'Hán Việt: **PHIẾU**. Lượng từ là 张. 火车票 là vé tàu, 机票 là vé máy bay.' },
        { w: '{机场|jīchǎng}', pos: 'danh từ', ipa: 'jīchǎng', vi: 'sân bay', ex: '{从|cóng}{学校|xuéxiào}{到|dào}{机场|jīchǎng}{很|hěn}{远|yuǎn}。', exRo: 'Cóng xuéxiào dào jīchǎng hěn yuǎn.', exVi: 'Từ trường đến sân bay xa.', more: 'Hán Việt: CƠ TRƯỜNG (bãi máy bay).' },
        { w: '{火车站|huǒchēzhàn}', pos: 'danh từ', ipa: 'huǒchēzhàn', vi: 'ga tàu hoả', ex: '{我|wǒ}{在|zài}{火车站|huǒchēzhàn}{买|mǎi}{票|piào}。', exRo: 'Wǒ zài huǒchēzhàn mǎi piào.', exVi: 'Tôi mua vé ở ga tàu.', more: '火车 + 站 (trạm). Cùng kiểu: 地铁站 là ga tàu điện ngầm.' },
        { w: '{天安门|Tiān\'ānmén}', pos: 'danh từ riêng', ipa: "Tiān'ānmén", vi: 'Thiên An Môn (từ mở rộng)', ex: '{我们|wǒmen}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。', exRo: "Wǒmen qù Tiān'ānmén wánr.", exVi: 'Chúng tôi đi chơi Thiên An Môn.', more: "Hán Việt: **THIÊN AN MÔN**. Có dấu cách âm trong pinyin: Tiān'ānmén." },
        { w: '{地方|dìfang}', pos: 'danh từ', ipa: 'dìfang', vi: 'nơi, chỗ, địa điểm', ex: '{你|nǐ}{想|xiǎng}{去|qù}{什么|shénme}{地方|dìfang}？', exRo: 'Nǐ xiǎng qù shénme dìfang?', exVi: 'Bạn muốn đi nơi nào?', more: '地 (đất) + 方. 方 đọc nhẹ. 什么地方 cùng nghĩa với 哪儿.' },
        { w: '{回|huí}', pos: 'động từ', ipa: 'huí', vi: 'về, trở về', ex: '{我|wǒ}{五|wǔ}{点|diǎn}{回|huí}{宿舍|sùshè}。', exRo: 'Wǒ wǔ diǎn huí sùshè.', exVi: 'Năm giờ tôi về ký túc xá.', more: 'Hán Việt: HỒI. Đã gặp trong 回家. Dùng cho nơi mình thuộc về: nhà, trường, nước mình.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Xa gần, nhanh chậm, trước sau (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{远|yuǎn}', pos: 'tính từ', ipa: 'yuǎn', vi: 'xa', ex: '{机场|jīchǎng}{很|hěn}{远|yuǎn}。', exRo: 'Jīchǎng hěn yuǎn.', exVi: 'Sân bay xa.', more: 'Hán Việt: **VIỄN** (viễn thông). Trái nghĩa: 近.' },
        { w: '{近|jìn}', pos: 'tính từ', ipa: 'jìn', vi: 'gần (từ mở rộng)', ex: '{地铁站|dìtiězhàn}{很|hěn}{近|jìn}。', exRo: 'Dìtiězhàn hěn jìn.', exVi: 'Ga tàu điện ngầm gần.', more: 'Hán Việt: **CẬN** (lân cận).' },
        { w: '{快|kuài}', pos: 'tính từ', ipa: 'kuài', vi: 'nhanh', ex: '{飞机|fēijī}{很|hěn}{快|kuài}。', exRo: 'Fēijī hěn kuài.', exVi: 'Máy bay nhanh.', more: 'Đừng nhầm mặt chữ với 块 (tệ). Cùng âm kuài: 快 có bộ 忄, 块 có bộ 土.' },
        { w: '{慢|màn}', pos: 'tính từ', ipa: 'màn', vi: 'chậm', ex: '{开车|kāichē}{很|hěn}{慢|màn}，{我们|wǒmen}{坐|zuò}{地铁|dìtiě}。', exRo: 'Kāichē hěn màn, wǒmen zuò dìtiě.', exVi: 'Lái xe chậm, chúng ta đi tàu điện ngầm.', more: 'Hán Việt: MẠN. Cùng bộ 忄 với 快.' },
        { w: '{分钟|fēnzhōng}', pos: 'danh từ', ipa: 'fēnzhōng', vi: 'phút (khoảng thời gian) (từ mở rộng)', ex: '{走路|zǒulù}{去|qù}{要|yào}{十|shí}{分钟|fēnzhōng}。', exRo: 'Zǒulù qù yào shí fēnzhōng.', exVi: 'Đi bộ mất mười phút.', more: 'Đếm thẳng: 十分钟 shí fēnzhōng, không thêm 个. 分 (Bài 7) là phút trên **mốc giờ**.' },
        { w: '{多长时间|duō cháng shíjiān}', pos: 'cụm từ hỏi', ipa: 'duō cháng shíjiān', vi: 'bao lâu (từ mở rộng)', ex: '{坐|zuò}{飞机|fēijī}{要|yào}{多长时间|duō cháng shíjiān}？', exRo: 'Zuò fēijī yào duō cháng shíjiān?', exVi: 'Đi máy bay mất bao lâu?', more: '多 + 长 (dài) + 时间. Học nguyên cụm.' },
        { w: '{先|xiān}', pos: 'phó từ', ipa: 'xiān', vi: 'trước, trước tiên', ex: '{我|wǒ}{先|xiān}{吃饭|chīfàn}。', exRo: 'Wǒ xiān chīfàn.', exVi: 'Tôi ăn cơm trước đã.', more: 'Hán Việt: **TIÊN**. Gặp trong 先生. Đứng sau chủ ngữ, trước động từ.' },
        { w: '{再|zài}', pos: 'phó từ', ipa: 'zài', vi: 'rồi, sau đó; lại (lần nữa)', ex: '{我们|wǒmen}{先|xiān}{吃饭|chīfàn}，{再|zài}{去|qù}{玩儿|wánr}。', exRo: 'Wǒmen xiān chīfàn, zài qù wánr.', exVi: 'Chúng ta ăn trước, rồi đi chơi.', more: 'Hán Việt: TÁI. Gặp trong 再见 ("gặp lại"). Cùng âm với 在 nhưng nghĩa khác hẳn.' },
        { w: '{玩儿|wánr}', pos: 'động từ', ipa: 'wánr', vi: 'chơi, đi chơi', ex: '{星期天|xīngqītiān}{你|nǐ}{去|qù}{哪儿|nǎr}{玩儿|wánr}？', exRo: 'Xīngqītiān nǐ qù nǎr wánr?', exVi: 'Chủ nhật bạn đi đâu chơi?', more: 'Đọc liền một âm: wánr. Miền Nam hay nói 玩 wán.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (7 từ ôn)' },
    {
      t: 'p',
      text: 'Bảy từ sau đã học ở các bài trước. Vài từ có thêm cách dùng mới trong bài này.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{去|qù}', pos: 'động từ', ipa: 'qù', vi: 'đi, đến (xa người nói)', ex: '{你|nǐ}{怎么|zěnme}{去|qù}？', exRo: 'Nǐ zěnme qù?', exVi: 'Bạn đi bằng gì?', more: 'Ôn Bài 6.' },
        { w: '{来|lái}', pos: 'động từ', ipa: 'lái', vi: 'đến (về phía người nói)', ex: '{你|nǐ}{怎么|zěnme}{来|lái}{学校|xuéxiào}？', exRo: 'Nǐ zěnme lái xuéxiào?', exVi: 'Bạn đến trường bằng gì?', more: 'Ôn Bài 9 và 10. Người hỏi đang ở trường.' },
        { w: '{从|cóng}', pos: 'giới từ', ipa: 'cóng', vi: 'từ', ex: '{从|cóng}{这儿|zhèr}{走|zǒu}。', exRo: 'Cóng zhèr zǒu.', exVi: 'Đi từ đây.', more: 'Ôn Bài 7. Nay thêm điểm xuất phát là **nơi chốn**.' },
        { w: '{到|dào}', pos: 'động từ; giới từ', ipa: 'dào', vi: 'đến, tới', ex: '{从|cóng}{河内|Hénèi}{到|dào}{北京|Běijīng}{很|hěn}{远|yuǎn}。', exRo: 'Cóng Hénèi dào Běijīng hěn yuǎn.', exVi: 'Từ Hà Nội đến Bắc Kinh xa.', more: 'Ôn Bài 7. 从 A 到 B = từ A đến B.' },
        { w: '{小时|xiǎoshí}', pos: 'danh từ', ipa: 'xiǎoshí', vi: 'tiếng đồng hồ', ex: '{坐|zuò}{飞机|fēijī}{要|yào}{四|sì}{个|ge}{小时|xiǎoshí}。', exRo: 'Zuò fēijī yào sì ge xiǎoshí.', exVi: 'Đi máy bay mất bốn tiếng.', more: 'Ôn Bài 7. Có 个: 四个小时.' },
        { w: '{要|yào}', pos: 'động từ', ipa: 'yào', vi: 'mất, cần (thời gian)', ex: '{要|yào}{半|bàn}{个|ge}{小时|xiǎoshí}。', exRo: 'Yào bàn ge xiǎoshí.', exVi: 'Mất nửa tiếng.', more: 'Ôn Bài 8 (muốn lấy). Nghĩa mới: cần từng ấy thời gian.' },
        { w: '{张|zhāng}', pos: 'lượng từ', ipa: 'zhāng', vi: 'tờ (vé)', ex: '{我|wǒ}{买|mǎi}{三|sān}{张|zhāng}{票|piào}。', exRo: 'Wǒ mǎi sān zhāng piào.', exVi: 'Tôi mua ba vé.', more: 'Ôn Bài 10. Bàn, giường, giấy, vé đều dùng 张.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 11 người Việt hay nhầm',
      items: [
        '**走 ≠ 去**: "đi Bắc Kinh" là 去北京 qù Běijīng, không nói ~~走北京~~. 走 dùng khi nói bước đi, đi lối nào, hoặc rời đi.',
        '**坐 ≠ 骑**: xe đạp, xe máy tự chạy thì dùng **骑**. Nói 坐自行车 người nghe hiểu là bạn ngồi phía sau.',
        '**分 ≠ 分钟**: 八点十分 bā diǎn shí fēn là 8 giờ 10; 十分钟 shí fēnzhōng là một khoảng dài mười phút.',
        '**再 ≠ 在**: cùng đọc zài. 再 là "rồi, lại"; 在 là "ở".',
        '**快 ≠ 块**: cùng đọc kuài. 快 là nhanh, 块 là tệ.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về đi lại',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你怎么去？', '我坐地铁去。', 'Bạn đi bằng gì? — Tôi đi tàu điện ngầm.'],
        ['远吗？', '不远，很近。', 'Xa không? — Không xa, gần.'],
        ['要多长时间？', '要二十分钟。', 'Mất bao lâu? — Mất 20 phút.'],
        ['去机场怎么走？', '先坐地铁，再坐公交车。', 'Ra sân bay đi thế nào? — Đi tàu điện ngầm trước, rồi đi xe buýt.'],
        ['你去哪儿玩儿？', '我去上海玩儿。', 'Bạn đi đâu chơi? — Tôi đi Thượng Hải chơi.'],
        ['一张票多少钱？', '五块。', 'Một vé bao nhiêu? — Năm tệ.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b11-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 11',
      items: [
        m('{飞机|fēijī} là phương tiện nào?', ['tàu hoả', 'xe buýt', 'máy bay', 'xe đạp'], 2, '飞机 (phi cơ) = máy bay. Tàu hoả là 火车, xe buýt là 公交车, xe đạp là 自行车.'),
        m('Đi với {自行车|zìxíngchē} phải dùng động từ nào?', ['骑', '坐', '开', '走'], 0, 'Xe đạp tự chạy: 骑自行车. 坐 cho xe mình làm khách, 开 cho ô tô, 走 không đi với tên xe.'),
        m('{怎么|zěnme}{去|qù} hỏi về điều gì?', ['nơi đến', 'giờ đi', 'người đi', 'cách đi'], 3, '怎么 = thế nào, bằng cách nào. Hỏi nơi là 去哪儿, hỏi giờ là 几点去, hỏi người là 谁去.'),
        m('Trái nghĩa với {远|yuǎn} là gì?', ['快', '近', '慢', '大'], 1, '远 (xa) ↔ 近 (gần). 快 ↔ 慢, 大 ↔ 小.'),
        m('{机场|jīchǎng} là nơi nào?', ['ga tàu', 'sân bay', 'bến xe', 'cửa hàng'], 1, '机场 (cơ trường) = sân bay. Ga tàu là 火车站, bến xe là 车站, cửa hàng là 商店.'),
        m('"Hai vé" nói thế nào?', ['两个票子', '二张票', '两本票', '两张票'], 3, 'Vé đi với 张, và 2 đứng trước lượng từ là 两. 本 dùng cho sách; 票子 không phải từ chỉ vé.'),
        m('{十|shí}{分钟|fēnzhōng} nghĩa là gì?', ['mười phút (khoảng thời gian)', 'mười giờ đúng trên đồng hồ', 'mười tiếng đồng hồ dài', 'mười điểm bài kiểm tra'], 0, '分钟 đếm độ dài. Mười giờ là 十点, mười tiếng là 十个小时.'),
        m('{先|xiān}{吃饭|chīfàn}，{再|zài}{学习|xuéxí} — việc nào làm trước?', ['học bài', 'làm cùng lúc', 'ăn cơm', 'không rõ'], 2, '先 = trước, 再 = rồi. Ăn trước, học sau.'),
        m('{回|huí}{越南|Yuènán} nghĩa là gì?', ['rời Việt Nam', 'qua Việt Nam', 'từ Việt Nam', 'về Việt Nam'], 3, '回 = về nơi mình thuộc về. "Từ" là 从.'),
        m('Tự mình cầm lái ô tô là:', ['坐车', '上车', '开车', '打车'], 2, '开车 = lái xe. 坐车 là đi xe (làm khách), 上车 là lên xe, 打车 là gọi taxi.'),
        m('{玩儿|wánr} nghĩa là gì?', ['học', 'chơi', 'ngủ', 'đợi'], 1, '玩儿 wánr = chơi. Học là 学习, ngủ là 睡觉; "đợi" chưa học.'),
        m('Đường đông xe, đi mãi chưa tới. Bạn nói xe đi thế nào?', ['很慢', '很快', '很近', '很贵'], 0, '慢 = chậm. 快 nhanh, 近 gần, 贵 đắt.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b11-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 11 — 怎么, 坐/骑/开 + 去, 从…到…, 先…再…, 去 + nơi + động từ',
  goal: 'Hỏi và nói cách đi, đặt phương tiện trước 去, nói quãng đường và thời gian cần, kể đúng thứ tự việc trước việc sau.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 怎么 + V？**: **你怎么去？ Nǐ zěnme qù?** Hỏi cách làm. Không thêm 吗.',
        '**② S + 坐/骑/开 + xe + 去 + nơi**: **我坐地铁去学校。 Wǒ zuò dìtiě qù xuéxiào.** Phương tiện trước, 去 sau.',
        '**③ 从 A 到 B + 远/近 · 要 + thời gian**: **从学校到机场要一个小时。 Cóng xuéxiào dào jīchǎng yào yí ge xiǎoshí.**',
        '**④ 先 + V1， 再 + V2**: **先坐地铁，再走路。 Xiān zuò dìtiě, zài zǒulù.**',
        '**⑤ 去/来/回 + nơi (+ V)**: **我去商店买水果。 Wǒ qù shāngdiàn mǎi shuǐguǒ.** Nơi đến trước, việc làm sau.',
      ],
    },
    { t: 'h', text: '① 怎么: hỏi cách làm' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 怎么 + V？',
          vi: 'Làm thế nào, bằng cách nào. 怎么 đứng ngay trước động từ',
          examples: [
            { en: '{你|nǐ}{怎么|zěnme}{去|qù}{学校|xuéxiào}？', ro: 'Nǐ zěnme qù xuéxiào?', vi: 'Bạn đi học bằng gì?' },
            { en: '{我们|wǒmen}{怎么|zěnme}{回家|huíjiā}？', ro: 'Wǒmen zěnme huíjiā?', vi: 'Chúng ta về nhà bằng gì?' },
            { en: '{您|nín}{怎么|zěnme}{来|lái}{这儿|zhèr}？', ro: 'Nín zěnme lái zhèr?', vi: 'Ông (bà) đến đây bằng gì?' },
            { en: '{你|nǐ}{明天|míngtiān}{怎么|zěnme}{去|qù}{机场|jīchǎng}？', ro: 'Nǐ míngtiān zěnme qù jīchǎng?', vi: 'Mai bạn ra sân bay bằng gì?' },
          ],
        },
        {
          formula: '(去 / 到 + nơi) + 怎么 + 走？',
          vi: 'Hỏi đường: đi lối nào. Nơi đến đứng đầu',
          examples: [
            { en: '{请问|qǐngwèn}，{去|qù}{火车站|huǒchēzhàn}{怎么|zěnme}{走|zǒu}？', ro: 'Qǐngwèn, qù huǒchēzhàn zěnme zǒu?', vi: 'Cho hỏi, ra ga tàu đi lối nào?' },
            { en: '{从|cóng}{这儿|zhèr}{怎么|zěnme}{走|zǒu}？', ro: 'Cóng zhèr zěnme zǒu?', vi: 'Từ đây đi lối nào?' },
            { en: '{去|qù}{图书馆|túshūguǎn}{怎么|zěnme}{走|zǒu}？', ro: 'Qù túshūguǎn zěnme zǒu?', vi: 'Đến thư viện đi lối nào?' },
            { en: '{到|dào}{医院|yīyuàn}{怎么|zěnme}{走|zǒu}？', ro: 'Dào yīyuàn zěnme zǒu?', vi: 'Đến bệnh viện đi lối nào?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt để "thế nào", "bằng gì" ở **cuối** câu: "Bạn đi học **bằng gì**?". Tiếng Trung đưa 怎么 lên **trước động từ**: 你**怎么**去学校？ Hai câu hỏi 怎么去 và 怎么走 khác nhau ở điểm nhấn: 怎么去 thường hỏi phương tiện, 怎么走 thường hỏi đường. Trong đời thường ranh giới này không cứng, có lúc người ta dùng 怎么去 để hỏi cả đường. Bài này chỉ dùng 怎么 với nghĩa "cách nào"; 怎么 còn có nghĩa "sao lại" (hỏi lý do), bạn sẽ gặp sau.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你怎么去学校？ Nǐ zěnme qù xuéxiào?', '我走路去。 Wǒ zǒulù qù.', '我不坐车，我走路去。 Wǒ bú zuò chē, wǒ zǒulù qù.'],
        ['你们怎么去上海？ Nǐmen zěnme qù Shànghǎi?', '我们坐火车去。 Wǒmen zuò huǒchē qù.', '我们不坐飞机去，坐火车去。 Wǒmen bú zuò fēijī qù, zuò huǒchē qù.'],
        ['请问，去地铁站怎么走？ Qǐngwèn, qù dìtiězhàn zěnme zǒu?', '地铁站在前边，很近。 Dìtiězhàn zài qiánbian, hěn jìn.', '对不起，我不知道。 Duìbuqǐ, wǒ bù zhīdào.'],
        ['他怎么回家？ Tā zěnme huíjiā?', '他开车回家。 Tā kāichē huíjiā.', '他不开车，他坐地铁回家。 Tā bù kāichē, tā zuò dìtiě huíjiā.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 怎么 + V',
      head: ['Chủ ngữ', '怎么', 'Động từ + nơi', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '怎么', '去天安门', "你怎么去天安门？ Nǐ zěnme qù Tiān'ānmén?"],
        ['你爸爸', '怎么', '去上班', '你爸爸怎么去上班？ Nǐ bàba zěnme qù shàngbān?'],
        ['我们', '怎么', '回学校', '我们怎么回学校？ Wǒmen zěnme huí xuéxiào?'],
        ['李老师', '怎么', '来这儿', '李老师怎么来这儿？ Lǐ lǎoshī zěnme lái zhèr?'],
        ['安娜', '怎么', '去机场', '安娜怎么去机场？ Ānnà zěnme qù jīchǎng?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 怎么 ở cuối câu: ~~你去学校怎么？~~ → **你怎么去学校？**',
        'Thêm 吗: ~~你怎么去吗？~~ → **你怎么去？** Đã có 怎么 thì không cần 吗.',
        'Dùng 什么 để hỏi cách đi: ~~你什么去？~~ → **你怎么去？** Muốn hỏi thẳng tên xe thì nói 你坐什么车去？ Nǐ zuò shénme chē qù?',
        'Hỏi đường mà bỏ nơi đến: chỉ nói 怎么走？ thì người nghe không biết bạn muốn đi đâu.',
      ],
    },
    { t: 'rule', formula: 'S + 怎么 + V (+ O)？', vi: '怎么 đứng trước động từ, không thêm 吗.' },
    { t: 'h', text: '② Phương tiện + 去 / 来 / 回 + nơi' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 坐 + xe + 去 / 来 / 回 + nơi。',
          vi: 'Đi bằng xe mình là khách: buýt, tàu, máy bay, taxi',
          examples: [
            { en: '{我|wǒ}{坐|zuò}{地铁|dìtiě}{去|qù}{学校|xuéxiào}。', ro: 'Wǒ zuò dìtiě qù xuéxiào.', vi: 'Tôi đi tàu điện ngầm đến trường.' },
            { en: '{她|tā}{坐|zuò}{飞机|fēijī}{回|huí}{越南|Yuènán}。', ro: 'Tā zuò fēijī huí Yuènán.', vi: 'Cô ấy đi máy bay về Việt Nam.' },
            { en: '{我们|wǒmen}{坐|zuò}{火车|huǒchē}{去|qù}{上海|Shànghǎi}。', ro: 'Wǒmen zuò huǒchē qù Shànghǎi.', vi: 'Chúng tôi đi tàu đến Thượng Hải.' },
            { en: '{老师|lǎoshī}{坐|zuò}{公交车|gōngjiāochē}{来|lái}。', ro: 'Lǎoshī zuò gōngjiāochē lái.', vi: 'Cô giáo đến bằng xe buýt.' },
          ],
        },
        {
          formula: 'S + 骑自行车 / 开车 / 打车 / 走路 + 去 + nơi。',
          vi: 'Các cách đi khác',
          examples: [
            { en: '{大伟|Dàwěi}{骑|qí}{自行车|zìxíngchē}{去|qù}{教室|jiàoshì}。', ro: 'Dàwěi qí zìxíngchē qù jiàoshì.', vi: 'Đại Vĩ đi xe đạp đến phòng học.' },
            { en: '{我|wǒ}{爸爸|bàba}{开车|kāichē}{去|qù}{上班|shàngbān}。', ro: 'Wǒ bàba kāichē qù shàngbān.', vi: 'Bố tôi lái xe đi làm.' },
            { en: '{我们|wǒmen}{打车|dǎchē}{去|qù}{机场|jīchǎng}。', ro: 'Wǒmen dǎchē qù jīchǎng.', vi: 'Chúng tôi bắt taxi ra sân bay.' },
            { en: '{我|wǒ}{走路|zǒulù}{去|qù}{商店|shāngdiàn}。', ro: 'Wǒ zǒulù qù shāngdiàn.', vi: 'Tôi đi bộ đến cửa hàng.' },
          ],
        },
        {
          formula: 'S + 不 + phương tiện + 去 + nơi。',
          vi: 'Phủ định cách đi: 不 đứng trước phương tiện',
          examples: [
            { en: '{我|wǒ}{不|bú}{坐|zuò}{公交车|gōngjiāochē}{去|qù}。', ro: 'Wǒ bú zuò gōngjiāochē qù.', vi: 'Tôi không đi bằng xe buýt.' },
            { en: '{她|tā}{不|bù}{开车|kāichē}{来|lái}。', ro: 'Tā bù kāichē lái.', vi: 'Cô ấy không lái xe đến.' },
            { en: '{我们|wǒmen}{不|bù}{走路|zǒulù}{去|qù}，{太|tài}{远|yuǎn}{了|le}。', ro: 'Wǒmen bù zǒulù qù, tài yuǎn le.', vi: 'Chúng tôi không đi bộ, xa quá.' },
            { en: '{他|tā}{不|bú}{坐|zuò}{飞机|fēijī}{去|qù}，{坐|zuò}{火车|huǒchē}{去|qù}。', ro: 'Tā bú zuò fēijī qù, zuò huǒchē qù.', vi: 'Anh ấy không đi máy bay, đi tàu hoả.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Hãy nghĩ câu tiếng Trung theo **thứ tự việc xảy ra**: phải lên xe trước rồi mới tới nơi. Vì thế 坐地铁 đứng trước 去学校. Nếu đảo thành 我去学校坐地铁, câu vẫn đúng ngữ pháp nhưng đổi nghĩa: "tôi đến trường **để** đi tàu điện ngầm". Khi có cả thời gian, khung đầy đủ là **ai – lúc nào – bằng gì – đi đâu**: 我八点坐地铁去学校。 Wǒ bā diǎn zuò dìtiě qù xuéxiào. Còn 也, 都 đứng trước phương tiện: 我们都坐地铁去。 Wǒmen dōu zuò dìtiě qù.',
    },
    {
      t: 'table',
      caption: '坐, 骑, 开, 走 — chọn chữ nào?',
      head: ['Bạn đang…', 'Dùng', 'Ví dụ'],
      rows: [
        ['ngồi trên xe do người khác lái', '坐', '坐公交车 zuò gōngjiāochē · 坐出租车 zuò chūzūchē'],
        ['tự đạp xe đạp', '骑', '骑自行车 qí zìxíngchē'],
        ['tự cầm lái ô tô', '开', '开车 kāichē'],
        ['đi bằng chân', '走路', '走路去 zǒulù qù'],
        ['chỉ nói "đi đến đâu", không nói bằng gì', '去', '去学校 qù xuéxiào'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你坐地铁去吗？ Nǐ zuò dìtiě qù ma?', '对，我坐地铁去。 Duì, wǒ zuò dìtiě qù.', '我不坐地铁去，我打车去。 Wǒ bú zuò dìtiě qù, wǒ dǎchē qù.'],
        ['你妈妈开车去上班吗？ Nǐ māma kāichē qù shàngbān ma?', '对，她开车去。 Duì, tā kāichē qù.', '她不开车，她坐公交车去。 Tā bù kāichē, tā zuò gōngjiāochē qù.'],
        ['你坐飞机还是坐火车去上海？ Nǐ zuò fēijī háishi zuò huǒchē qù Shànghǎi?', '我坐飞机去。 Wǒ zuò fēijī qù.', '我不坐飞机去，我坐火车去。 Wǒ bú zuò fēijī qù, wǒ zuò huǒchē qù.'],
        ['你们都走路去吗？ Nǐmen dōu zǒulù qù ma?', '对，我们都走路去。 Duì, wǒmen dōu zǒulù qù.', '不，安娜骑自行车去。 Bù, Ānnà qí zìxíngchē qù.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + phương tiện + 去 + nơi',
      head: ['Chủ ngữ', 'Thời gian', 'Phương tiện', '去 + nơi', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '早上', '坐公交车', '去学校', '我早上坐公交车去学校。 Wǒ zǎoshang zuò gōngjiāochē qù xuéxiào.'],
        ['王明', '星期六', '坐火车', '去上海', '王明星期六坐火车去上海。 Wáng Míng xīngqīliù zuò huǒchē qù Shànghǎi.'],
        ['我们', '八点', '打车', '去机场', '我们八点打车去机场。 Wǒmen bā diǎn dǎchē qù jīchǎng.'],
        ['安娜', '今天', '骑自行车', '去图书馆', '安娜今天骑自行车去图书馆。 Ānnà jīntiān qí zìxíngchē qù túshūguǎn.'],
        ['她', '晚上', '走路', '回宿舍', '她晚上走路回宿舍。 Tā wǎnshang zǒulù huí sùshè.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để phương tiện ở cuối câu theo tiếng Việt: ~~我去学校坐车~~ (định nói "tôi đi học bằng xe") → **我坐车去学校。**',
        'Dùng 走 cho mọi chữ "đi": ~~我走北京。~~ → **我去北京。**',
        'Nói ~~坐自行车~~ khi tự đạp → **骑自行车**.',
        'Đặt 不 sát 去: 我坐地铁不去 nghe rời rạc. Muốn nói "không đi bằng tàu điện ngầm" → **我不坐地铁去。**',
      ],
    },
    { t: 'rule', formula: 'S + (thời gian) + (不) + phương tiện + 去 / 来 / 回 + nơi', vi: 'Lên xe trước, tới nơi sau.' },
    { t: 'h', text: '③ 从 A 到 B: xa gần và mất bao lâu' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '从 + A + 到 + B + 很远 / 很近 / 不远。',
          vi: 'Quãng đường xa hay gần',
          examples: [
            { en: '{从|cóng}{学校|xuéxiào}{到|dào}{机场|jīchǎng}{很|hěn}{远|yuǎn}。', ro: 'Cóng xuéxiào dào jīchǎng hěn yuǎn.', vi: 'Từ trường đến sân bay xa.' },
            { en: '{从|cóng}{宿舍|sùshè}{到|dào}{图书馆|túshūguǎn}{很|hěn}{近|jìn}。', ro: 'Cóng sùshè dào túshūguǎn hěn jìn.', vi: 'Từ ký túc xá đến thư viện gần.' },
            { en: '{从|cóng}{这儿|zhèr}{到|dào}{医院|yīyuàn}{不|bù}{远|yuǎn}。', ro: 'Cóng zhèr dào yīyuàn bù yuǎn.', vi: 'Từ đây đến bệnh viện không xa.' },
            { en: '{从|cóng}{你|nǐ}{家|jiā}{到|dào}{学校|xuéxiào}{远|yuǎn}{吗|ma}？', ro: 'Cóng nǐ jiā dào xuéxiào yuǎn ma?', vi: 'Từ nhà bạn đến trường xa không?' },
          ],
        },
        {
          formula: '从 A 到 B + (phương tiện) + 要 + khoảng thời gian。',
          vi: 'Đi mất bao lâu',
          examples: [
            { en: '{从|cóng}{学校|xuéxiào}{到|dào}{天安门|Tiān\'ānmén}{要|yào}{四十|sìshí}{分钟|fēnzhōng}。', ro: "Cóng xuéxiào dào Tiān'ānmén yào sìshí fēnzhōng.", vi: 'Từ trường đến Thiên An Môn mất 40 phút.' },
            { en: '{从|cóng}{我|wǒ}{家|jiā}{到|dào}{车站|chēzhàn}{走路|zǒulù}{要|yào}{十|shí}{分钟|fēnzhōng}。', ro: 'Cóng wǒ jiā dào chēzhàn zǒulù yào shí fēnzhōng.', vi: 'Từ nhà tôi ra bến xe đi bộ mất mười phút.' },
            { en: '{从|cóng}{河内|Hénèi}{到|dào}{北京|Běijīng}{坐|zuò}{飞机|fēijī}{要|yào}{四|sì}{个|ge}{小时|xiǎoshí}。', ro: 'Cóng Hénèi dào Běijīng zuò fēijī yào sì ge xiǎoshí.', vi: 'Từ Hà Nội đến Bắc Kinh đi máy bay mất bốn tiếng.' },
            { en: '{坐|zuò}{地铁|dìtiě}{要|yào}{半|bàn}{个|ge}{小时|xiǎoshí}。', ro: 'Zuò dìtiě yào bàn ge xiǎoshí.', vi: 'Đi tàu điện ngầm mất nửa tiếng.' },
          ],
        },
        {
          formula: '… + 要 + 多长时间 / 几个小时 / 多少分钟？',
          vi: 'Hỏi mất bao lâu',
          examples: [
            { en: '{从|cóng}{这儿|zhèr}{到|dào}{机场|jīchǎng}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Cóng zhèr dào jīchǎng yào duō cháng shíjiān?', vi: 'Từ đây ra sân bay mất bao lâu?' },
            { en: '{坐|zuò}{火车|huǒchē}{要|yào}{几|jǐ}{个|ge}{小时|xiǎoshí}？', ro: 'Zuò huǒchē yào jǐ ge xiǎoshí?', vi: 'Đi tàu mất mấy tiếng?' },
            { en: '{走路|zǒulù}{去|qù}{要|yào}{多少|duōshao}{分钟|fēnzhōng}？', ro: 'Zǒulù qù yào duōshao fēnzhōng?', vi: 'Đi bộ mất bao nhiêu phút?' },
            { en: '{你|nǐ}{去|qù}{学校|xuéxiào}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Nǐ qù xuéxiào yào duō cháng shíjiān?', vi: 'Bạn đi đến trường mất bao lâu?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Khung **从…到…** ở Bài 7 đo thời gian (从八点到十点 cóng bā diǎn dào shí diǎn), nay đo quãng đường. Thứ tự giống tiếng Việt: từ A đến B, rồi mới tới nhận xét. Hai cách đếm thời gian cần tách rõ: **小时** đi với 个 (两个小时 liǎng ge xiǎoshí), **分钟** đếm thẳng (二十分钟 èrshí fēnzhōng). "Nửa tiếng" là **半个小时**, "một tiếng rưỡi" là **一个半小时** (个 đứng trước 半). Trả lời ngắn chỉ cần nói con số: 二十分钟。 Èrshí fēnzhōng.',
    },
    {
      t: 'table',
      caption: 'Mốc giờ hay khoảng thời gian?',
      head: ['Bạn muốn nói', 'Tiếng Trung', 'Ghi chú'],
      rows: [
        ['lúc 8 giờ 20 (mốc giờ)', '八点二十分 bā diǎn èrshí fēn', '点, 分 — trả lời 几点'],
        ['20 phút (dài bao lâu)', '二十分钟 èrshí fēnzhōng', '分钟 — trả lời 多长时间'],
        ['8 tiếng', '八个小时 bā ge xiǎoshí', 'có 个'],
        ['nửa tiếng', '半个小时 bàn ge xiǎoshí', '半 đứng trước 个'],
        ['một tiếng rưỡi', '一个半小时 yí ge bàn xiǎoshí', '半 đứng sau 个'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['从这儿到火车站远吗？ Cóng zhèr dào huǒchēzhàn yuǎn ma?', '很远，坐车要一个小时。 Hěn yuǎn, zuò chē yào yí ge xiǎoshí.', '不远，走路要十分钟。 Bù yuǎn, zǒulù yào shí fēnzhōng.'],
        ['从你家到学校要多长时间？ Cóng nǐ jiā dào xuéxiào yào duō cháng shíjiān?', '要二十分钟。 Yào èrshí fēnzhōng.', '很近，走路要三分钟。 Hěn jìn, zǒulù yào sān fēnzhōng.'],
        ['地铁站近吗？ Dìtiězhàn jìn ma?', '很近，在医院旁边。 Hěn jìn, zài yīyuàn pángbiān.', '不近，我们打车去。 Bú jìn, wǒmen dǎchē qù.'],
        ['坐公交车要半个小时吗？ Zuò gōngjiāochē yào bàn ge xiǎoshí ma?', '对，要半个小时。 Duì, yào bàn ge xiǎoshí.', '不，要一个小时。 Bù, yào yí ge xiǎoshí.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — 从 A 到 B + phương tiện + 要 + thời gian',
      head: ['从 A', '到 B', 'Phương tiện', '要 + thời gian', 'Câu hoàn chỉnh'],
      rows: [
        ['从学校', '到书店', '走路', '要八分钟', '从学校到书店走路要八分钟。 Cóng xuéxiào dào shūdiàn zǒulù yào bā fēnzhōng.'],
        ['从北京', '到上海', '坐火车', '要五个小时', '从北京到上海坐火车要五个小时。 Cóng Běijīng dào Shànghǎi zuò huǒchē yào wǔ ge xiǎoshí.'],
        ['从这儿', '到机场', '打车', '要一个半小时', '从这儿到机场打车要一个半小时。 Cóng zhèr dào jīchǎng dǎchē yào yí ge bàn xiǎoshí.'],
        ['从我家', '到医院', '坐地铁', '要二十分钟', '从我家到医院坐地铁要二十分钟。 Cóng wǒ jiā dào yīyuàn zuò dìtiě yào èrshí fēnzhōng.'],
        ['从宿舍', '到教室', '骑自行车', '要三分钟', '从宿舍到教室骑自行车要三分钟。 Cóng sùshè dào jiàoshì qí zìxíngchē yào sān fēnzhōng.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Lẫn mốc giờ với khoảng thời gian: ~~坐地铁要四十分。~~ → **坐地铁要四十分钟。**',
        'Thêm 个 trước 分钟: ~~十个分钟~~ → **十分钟**. Bỏ 个 trước 小时 khi nói số chẵn vẫn gặp (两小时), nhưng ở mức này cứ giữ **两个小时**.',
        'Dùng 二 trước 个: ~~二个小时~~ → **两个小时**.',
        'Dùng 不要 để nói "không mất từng ấy": ~~不要二十分钟~~ → **不用二十分钟** (bú yòng, từ mở rộng). 要 nghĩa "mất, cần" thì phủ định là 不用, còn 不要 là "không lấy, đừng".',
        'Đảo thành "xa từ A đến B": ~~很远从学校到机场~~ → **从学校到机场很远**.',
      ],
    },
    { t: 'rule', formula: '从 + A + 到 + B + 远 / 近 · 从 A 到 B + 要 + thời gian', vi: 'Nêu quãng đường trước, nhận xét sau.' },
    { t: 'h', text: '④ 先…，再…: việc trước, việc sau' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 先 + V1， 再 + V2。',
          vi: 'Làm V1 trước, rồi làm V2',
          examples: [
            { en: '{我|wǒ}{先|xiān}{吃饭|chīfàn}，{再|zài}{学习|xuéxí}。', ro: 'Wǒ xiān chīfàn, zài xuéxí.', vi: 'Tôi ăn trước, rồi học.' },
            { en: '{我们|wǒmen}{先|xiān}{坐|zuò}{地铁|dìtiě}，{再|zài}{走路|zǒulù}。', ro: 'Wǒmen xiān zuò dìtiě, zài zǒulù.', vi: 'Chúng ta đi tàu điện ngầm trước, rồi đi bộ.' },
            { en: '{你|nǐ}{先|xiān}{去|qù}{买|mǎi}{票|piào}，{我|wǒ}{再|zài}{去|qù}。', ro: 'Nǐ xiān qù mǎi piào, wǒ zài qù.', vi: 'Bạn đi mua vé trước, tôi đi sau.' },
            { en: '{她|tā}{先|xiān}{回|huí}{宿舍|sùshè}，{再|zài}{去|qù}{图书馆|túshūguǎn}。', ro: 'Tā xiān huí sùshè, zài qù túshūguǎn.', vi: 'Cô ấy về ký túc xá trước, rồi đến thư viện.' },
          ],
        },
        {
          formula: 'S + 先 + V。',
          vi: 'Chỉ nói việc làm trước mắt',
          examples: [
            { en: '{我|wǒ}{先|xiān}{走|zǒu}{了|le}，{再见|zàijiàn}！', ro: 'Wǒ xiān zǒu le, zàijiàn!', vi: 'Tôi đi trước nhé, tạm biệt!' },
            { en: '{你们|nǐmen}{先|xiān}{吃|chī}。', ro: 'Nǐmen xiān chī.', vi: 'Các bạn ăn trước đi.' },
            { en: '{我|wǒ}{先|xiān}{去|qù}{洗手间|xǐshǒujiān}。', ro: 'Wǒ xiān qù xǐshǒujiān.', vi: 'Tôi vào nhà vệ sinh trước đã.' },
            { en: '{您|nín}{先|xiān}{请|qǐng}。', ro: 'Nín xiān qǐng.', vi: 'Mời ông (bà) đi trước.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**先** và **再** đều là phó từ, đứng **sau chủ ngữ** và **trước động từ**. Tiếng Việt nói "ăn **trước**, học **sau**", chữ trước/sau đứng sau động từ. Tiếng Trung đưa lên trước: **先**吃饭，**再**学习. Hai vế cùng một người thì chỉ cần nói chủ ngữ một lần. Hai người khác nhau thì mỗi vế có chủ ngữ riêng: 你先去，**我再**去. Một câu lịch sự rất hay dùng khi chào về trước là 我先走了 (了 ở đây báo việc sắp chuyển sang trạng thái mới; bạn cứ thuộc cả câu).',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['去机场怎么走？ Qù jīchǎng zěnme zǒu?', '先坐地铁，再坐公交车。 Xiān zuò dìtiě, zài zuò gōngjiāochē.', '不坐地铁，打车去很快。 Bú zuò dìtiě, dǎchē qù hěn kuài.'],
        ['你先吃饭还是先学习？ Nǐ xiān chīfàn háishi xiān xuéxí?', '我先吃饭，再学习。 Wǒ xiān chīfàn, zài xuéxí.', '我不吃饭，我先学习。 Wǒ bù chīfàn, wǒ xiān xuéxí.'],
        ['我们先去哪儿？ Wǒmen xiān qù nǎr?', '先去书店，再去饭馆。 Xiān qù shūdiàn, zài qù fànguǎn.', '先不去书店，我很饿。 Xiān bú qù shūdiàn, wǒ hěn è.'],
        ['你先回家吗？ Nǐ xiān huíjiā ma?', '对，我先回家。 Duì, wǒ xiān huíjiā.', '不，我先去商店，再回家。 Bù, wǒ xiān qù shāngdiàn, zài huíjiā.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 先 + V1， 再 + V2',
      head: ['Chủ ngữ', '先 + V1', '再 + V2', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '先起床', '再吃早饭', '我先起床，再吃早饭。 Wǒ xiān qǐchuáng, zài chī zǎofàn.'],
        ['我们', '先买票', '再上车', '我们先买票，再上车。 Wǒmen xiān mǎi piào, zài shàngchē.'],
        ['兰兰', '先走路', '再坐地铁', '兰兰先走路，再坐地铁。 Lánlan xiān zǒulù, zài zuò dìtiě.'],
        ['大伟', '先去上海', '再回北京', '大伟先去上海，再回北京。 Dàwěi xiān qù Shànghǎi, zài huí Běijīng.'],
        ['你们', '先休息', '再学习', '你们先休息，再学习。 Nǐmen xiān xiūxi, zài xuéxí.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 先 sau động từ theo tiếng Việt: ~~我吃饭先，学习再。~~ → **我先吃饭，再学习。**',
        'Đặt 再 trước chủ ngữ: ~~你先去，再我去。~~ → **你先去，我再去。**',
        'Viết lẫn 再 với 在: ~~先吃饭，在学习~~ → **先吃饭，再学习**. Hai chữ cùng đọc zài.',
        'Dùng 先…再… cho việc hôm qua đã xong thì cần thêm 了 (Bài 15). Bài này chỉ nói kế hoạch và thói quen.',
      ],
    },
    { t: 'rule', formula: 'S + 先 + V1， (S2) + 再 + V2', vi: '先, 再 đứng sau chủ ngữ, trước động từ.' },
    { t: 'h', text: '⑤ 去 / 来 / 回 + nơi + việc làm' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 去 + nơi + V (+ O)。',
          vi: 'Đi đến đâu để làm gì',
          examples: [
            { en: '{我|wǒ}{去|qù}{商店|shāngdiàn}{买|mǎi}{水果|shuǐguǒ}。', ro: 'Wǒ qù shāngdiàn mǎi shuǐguǒ.', vi: 'Tôi đi cửa hàng mua hoa quả.' },
            { en: '{我们|wǒmen}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。', ro: "Wǒmen qù Tiān'ānmén wánr.", vi: 'Chúng tôi đi chơi Thiên An Môn.' },
            { en: '{她|tā}{去|qù}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Tā qù túshūguǎn xuéxí.', vi: 'Cô ấy đến thư viện học.' },
            { en: '{你|nǐ}{去|qù}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ qù nǎr chīfàn?', vi: 'Bạn đi đâu ăn?' },
          ],
        },
        {
          formula: 'S + 来 / 回 + nơi + V。',
          vi: '来: đến chỗ người nói; 回: về nơi của mình',
          examples: [
            { en: '{你|nǐ}{来|lái}{我|wǒ}{家|jiā}{玩儿|wánr}{吗|ma}？', ro: 'Nǐ lái wǒ jiā wánr ma?', vi: 'Bạn đến nhà tôi chơi không?' },
            { en: '{我|wǒ}{回|huí}{宿舍|sùshè}{休息|xiūxi}。', ro: 'Wǒ huí sùshè xiūxi.', vi: 'Tôi về ký túc xá nghỉ.' },
            { en: '{他|tā}{回家|huíjiā}{吃饭|chīfàn}。', ro: 'Tā huíjiā chīfàn.', vi: 'Anh ấy về nhà ăn cơm.' },
            { en: '{李老师|Lǐ lǎoshī}{来|lái}{学校|xuéxiào}{上课|shàngkè}。', ro: 'Lǐ lǎoshī lái xuéxiào shàngkè.', vi: 'Cô Lý đến trường dạy học.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Thứ tự này giống tiếng Việt: đi **đâu** trước, làm **gì** sau, vì việc xảy ra theo thứ tự ấy. Cẩn thận với Bài 10: 我在图书馆学习 wǒ zài túshūguǎn xuéxí nói việc học diễn ra ở thư viện (có thể đang ở đó); 我去图书馆学习 wǒ qù túshūguǎn xuéxí nói mình **đi đến** thư viện để học. Chọn 去, 来, 回 theo hướng: rời chỗ người nói là **去**, tiến về phía người nói là **来**, về nơi mình thuộc về (nhà, ký túc xá, trường mình, nước mình) là **回**.',
    },
    {
      t: 'table',
      caption: '去, 来 hay 回?',
      head: ['Hoàn cảnh', 'Dùng', 'Ví dụ'],
      rows: [
        ['Đang ở nhà, nói chuyện đi học', '去', '我去学校。 Wǒ qù xuéxiào.'],
        ['Đang ở trường, hỏi bạn cách đến đây', '来', '你怎么来学校？ Nǐ zěnme lái xuéxiào?'],
        ['Đi chơi xong, về lại ký túc xá', '回', '我回宿舍。 Wǒ huí sùshè.'],
        ['Người Việt đang ở Trung Quốc, về nước', '回', '我回越南。 Wǒ huí Yuènán.'],
        ['Người Mỹ đi du lịch Việt Nam', '去', '大伟去越南玩儿。 Dàwěi qù Yuènán wánr.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你去商店买什么？ Nǐ qù shāngdiàn mǎi shénme?', '我去买牛奶。 Wǒ qù mǎi niúnǎi.', '我不去商店，我去书店。 Wǒ bú qù shāngdiàn, wǒ qù shūdiàn.'],
        ['你今天回家吃饭吗？ Nǐ jīntiān huíjiā chīfàn ma?', '对，我回家吃饭。 Duì, wǒ huíjiā chīfàn.', '不，我在学校吃饭。 Bù, wǒ zài xuéxiào chīfàn.'],
        ['你星期天去哪儿玩儿？ Nǐ xīngqītiān qù nǎr wánr?', "我去天安门玩儿。 Wǒ qù Tiān'ānmén wánr.", '我不去玩儿，我在家休息。 Wǒ bú qù wánr, wǒ zài jiā xiūxi.'],
        ['你几点回宿舍？ Nǐ jǐ diǎn huí sùshè?', '我九点回宿舍。 Wǒ jiǔ diǎn huí sùshè.', '我今天不回宿舍。 Wǒ jīntiān bù huí sùshè.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 去/来/回 + nơi + V',
      head: ['Chủ ngữ', '去 / 来 / 回', 'Nơi', 'Việc làm', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '去', '书店', '买书', '我去书店买书。 Wǒ qù shūdiàn mǎi shū.'],
        ['你', '来', '我这儿', '吃饭', '你来我这儿吃饭。 Nǐ lái wǒ zhèr chīfàn.'],
        ['安娜', '回', '宿舍', '睡觉', '安娜回宿舍睡觉。 Ānnà huí sùshè shuìjiào.'],
        ['我们', '去', '火车站', '买票', '我们去火车站买票。 Wǒmen qù huǒchēzhàn mǎi piào.'],
        ['他们', '去', '上海', '工作', '他们去上海工作。 Tāmen qù Shànghǎi gōngzuò.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Thêm chữ "để" theo tiếng Việt: tiếng Trung nối thẳng 去商店买水果 qù shāngdiàn mǎi shuǐguǒ, không cần từ nào ở giữa.',
        'Đảo việc lên trước nơi: ~~我去买水果商店。~~ → **我去商店买水果。**',
        'Dùng 去 khi mời người khác đến chỗ mình: ~~你去我家玩儿吗？~~ (đang ở nhà mình) → **你来我家玩儿吗？**',
        'Thêm 去 trước 回: ~~我去回家。~~ → **我回家。** Chữ 回 đã mang nghĩa đi về.',
      ],
    },
    { t: 'rule', formula: 'S + 去 / 来 / 回 + nơi + V (+ O)', vi: 'Tới nơi trước, làm việc sau. Phủ định: 不 đứng trước 去 / 来 / 回.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 11 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Bạn đi học bằng gì?', '你怎么去学校？', 'Khác: 怎么 đứng trước động từ.'],
        ['Tôi đến trường bằng tàu điện ngầm.', '我坐地铁去学校。', 'Khác: phương tiện lên trước.'],
        ['Từ trường đến sân bay xa.', '从学校到机场很远。', 'Giống trật tự; thêm 很.'],
        ['Mất 40 phút.', '要四十分钟。', 'Giống trật tự; 要 = mất.'],
        ['Ăn trước, học sau.', '先吃饭，再学习。', 'Khác: 先, 再 đứng trước động từ.'],
        ['Tôi đi cửa hàng mua hoa quả.', '我去商店买水果。', 'Giống hoàn toàn.'],
        ['vé đi Thượng Hải', '去上海的票', 'Khác: phần bổ nghĩa + 的 đứng trước 票.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 11' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + 怎么 + V？', '你怎么去？', 'Hỏi cách làm, cách đi'],
        ['②', 'S + phương tiện + 去 + nơi', '我坐地铁去学校。', 'Nói đi bằng gì'],
        ['③', '从 A 到 B + 远/近 · 要 + thời gian', '从学校到机场要一个小时。', 'Quãng đường, thời gian cần'],
        ['④', '先 + V1，再 + V2', '先坐地铁，再走路。', 'Việc trước, việc sau'],
        ['⑤', '去/来/回 + nơi + V', '我去商店买水果。', 'Đi đâu làm gì'],
      ],
    },
    {
      t: 'build',
      id: 'b11-np-ghep',
      title: 'Ghép câu — Bài 11',
      items: [
        { vi: 'Bạn đi học bằng gì?', chips: ['{你|nǐ}', '{怎么|zěnme}', '{去|qù}', '{学校|xuéxiào}', '{吗|ma}', '{什么|shénme}'], answer: ['{你|nǐ}', '{怎么|zěnme}', '{去|qù}', '{学校|xuéxiào}'], ro: 'Nǐ zěnme qù xuéxiào?' },
        { vi: 'Tôi đi tàu điện ngầm đến Thiên An Môn.', chips: ['{我|wǒ}', '{坐|zuò}', '{地铁|dìtiě}', '{去|qù}', '{天安门|Tiān\'ānmén}', '{走|zǒu}'], answer: ['{我|wǒ}', '{坐|zuò}', '{地铁|dìtiě}', '{去|qù}', '{天安门|Tiān\'ānmén}'], ro: "Wǒ zuò dìtiě qù Tiān'ānmén." },
        { vi: 'Từ đây đến bệnh viện không xa.', chips: ['{从|cóng}', '{这儿|zhèr}', '{到|dào}', '{医院|yīyuàn}', '{不|bù}', '{远|yuǎn}', '{没有|méiyǒu}'], answer: ['{从|cóng}', '{这儿|zhèr}', '{到|dào}', '{医院|yīyuàn}', '{不|bù}', '{远|yuǎn}'], ro: 'Cóng zhèr dào yīyuàn bù yuǎn.' },
        { vi: 'Đi máy bay mất bốn tiếng.', chips: ['{坐|zuò}', '{飞机|fēijī}', '{要|yào}', '{四|sì}', '{个|ge}', '{小时|xiǎoshí}', '{分钟|fēnzhōng}'], answer: ['{坐|zuò}', '{飞机|fēijī}', '{要|yào}', '{四|sì}', '{个|ge}', '{小时|xiǎoshí}'], ro: 'Zuò fēijī yào sì ge xiǎoshí.' },
        { vi: 'Chúng ta ăn trước, rồi đi chơi.', chips: ['{我们|wǒmen}', '{先|xiān}', '{吃饭|chīfàn}', '{再|zài}', '{去|qù}', '{玩儿|wánr}', '{在|zài}'], answer: ['{我们|wǒmen}', '{先|xiān}', '{吃饭|chīfàn}', '{再|zài}', '{去|qù}', '{玩儿|wánr}'], ro: 'Wǒmen xiān chīfàn, zài qù wánr.' },
        { vi: 'Đại Vĩ đi xe đạp đến phòng học.', chips: ['{大伟|Dàwěi}', '{骑|qí}', '{自行车|zìxíngchē}', '{去|qù}', '{教室|jiàoshì}', '{坐|zuò}'], answer: ['{大伟|Dàwěi}', '{骑|qí}', '{自行车|zìxíngchē}', '{去|qù}', '{教室|jiàoshì}'], ro: 'Dàwěi qí zìxíngchē qù jiàoshì.' },
        { vi: 'Tôi đi hiệu sách mua sách.', chips: ['{我|wǒ}', '{去|qù}', '{书店|shūdiàn}', '{买|mǎi}', '{书|shū}', '{在|zài}'], answer: ['{我|wǒ}', '{去|qù}', '{书店|shūdiàn}', '{买|mǎi}', '{书|shū}'], ro: 'Wǒ qù shūdiàn mǎi shū.' },
        { vi: 'Cô ấy không lái xe đi làm.', chips: ['{她|tā}', '{不|bù}', '{开车|kāichē}', '{去|qù}', '{上班|shàngbān}', '{没有|méiyǒu}'], answer: ['{她|tā}', '{不|bù}', '{开车|kāichē}', '{去|qù}', '{上班|shàngbān}'], ro: 'Tā bù kāichē qù shàngbān.' },
        { vi: 'Đi bộ mất bao lâu?', chips: ['{走路|zǒulù}', '{要|yào}', '{多长时间|duō cháng shíjiān}', '{吗|ma}'], answer: ['{走路|zǒulù}', '{要|yào}', '{多长时间|duō cháng shíjiān}'], ro: 'Zǒulù yào duō cháng shíjiān?' },
        { vi: 'Mười giờ tôi về ký túc xá.', chips: ['{我|wǒ}', '{十|shí}', '{点|diǎn}', '{回|huí}', '{宿舍|sùshè}', '{走|zǒu}'], answer: ['{我|wǒ}', '{十|shí}', '{点|diǎn}', '{回|huí}', '{宿舍|sùshè}'], alt: [['{十|shí}', '{点|diǎn}', '{我|wǒ}', '{回|huí}', '{宿舍|sùshè}']], ro: 'Wǒ shí diǎn huí sùshè.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b11-np-dien',
      title: 'Điền một từ vào （　）: 怎么 · 坐 · 骑 · 从 · 到 · 要 · 先 · 再 · 回 · 分钟',
      kind: 'fill',
      grammar: '怎么 + V · phương tiện + 去 · 从…到… · 先…再…',
      items: [
        { q: '{请问|qǐngwèn}，{去|qù}{火车站|huǒchēzhàn}（　）{走|zǒu}？', answers: ['怎么'], hint: '"Thế nào, lối nào"' },
        { q: '{我|wǒ}（　）{公交车|gōngjiāochē}{去|qù}{学校|xuéxiào}。', answers: ['坐'], hint: 'Mình là khách trên xe' },
        { q: '{大伟|Dàwěi}（　）{自行车|zìxíngchē}{去|qù}{教室|jiàoshì}。', answers: ['骑'], hint: 'Xe đạp' },
        { q: '（　）{学校|xuéxiào}{到|dào}{机场|jīchǎng}{很|hěn}{远|yuǎn}。', answers: ['从'], hint: '"Từ"' },
        { q: '{从|cóng}{北京|Běijīng}（　）{上海|Shànghǎi}{坐|zuò}{火车|huǒchē}{很|hěn}{快|kuài}。', answers: ['到'], hint: '"Đến"' },
        { q: '{从|cóng}{我|wǒ}{家|jiā}{到|dào}{车站|chēzhàn}（　）{十|shí}{分钟|fēnzhōng}。 (MẤT mười phút)', answers: ['要'], hint: '"Cần, mất"' },
        { q: '{我|wǒ}（　）{吃饭|chīfàn}，{再|zài}{学习|xuéxí}。', answers: ['先'], hint: '"Trước"' },
        { q: '{先|xiān}{坐|zuò}{地铁|dìtiě}，（　）{走路|zǒulù}。', answers: ['再'], hint: '"Rồi, sau đó"' },
        { q: '{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{我|wǒ}（　）{宿舍|sùshè}{睡觉|shuìjiào}。 (VỀ ký túc xá)', answers: ['回'], hint: '"Về" nơi của mình' },
        { q: '{走路|zǒulù}{去|qù}{要|yào}{五|wǔ}（　）。 (năm PHÚT đi bộ)', answers: ['分钟'], hint: 'Khoảng thời gian, không phải mốc giờ' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 11',
      items: [
        m('"Tôi đi học bằng xe buýt." Câu nào đúng?', ['我去学校公交车坐。', '我公交车去学校坐。', '我坐公交车去学校。', '我走公交车去学校。'], 2, 'Phương tiện (坐公交车) đứng trước 去学校. 走 không đi với tên xe.'),
        m('"Bạn về nhà bằng gì?" Câu nào đúng?', ['你怎么回家？', '你回家怎么？', '你怎么回家吗？', '怎么你家回？'], 0, '怎么 đứng ngay trước động từ 回, và không thêm 吗.'),
        m('"Mất 20 phút" nói thế nào?', ['要二十分', '要二十个分钟', '要二十点钟', '要二十分钟'], 3, 'Khoảng thời gian dùng 分钟, đếm thẳng, không có 个. 二十分 là phút trên mốc giờ.'),
        m('"Ăn trước, học sau." Câu nào đúng?', ['吃饭先，学习再。', '先吃饭，再学习。', '再吃饭，先学习。', '先吃饭，在学习。'], 1, '先, 再 đứng trước động từ. 在 (ở) khác chữ với 再 (rồi).'),
        m('"Nửa tiếng" nói thế nào?', ['个半小时', '半个小时', '半小时个', '半个分钟'], 1, '半 + 个 + 小时. 半个分钟 thừa 个 (phải là 半分钟) và chỉ là nửa phút.'),
        m('Bạn đang ở nhà mình, gọi điện mời bạn đến chơi:', ['你去我家玩儿吗？', '你回我家玩儿吗？', '你走我家玩儿吗？', '你来我家玩儿吗？'], 3, 'Tiến về phía người nói → 来. 去 là rời xa người nói, 回 là về nơi của chính người đi.'),
        m('"Tôi không đi bằng máy bay." Câu nào đúng?', ['我不坐飞机去。', '我坐不飞机去。', '我没有坐飞机。', '我坐飞机去不。'], 0, 'Phủ định cách đi: 不 đứng trước 坐. 没有 không dùng cho kế hoạch hay thói quen.'),
        m('Người nước ngoài hỏi: 请问，去图书馆怎么走？ Người đó muốn biết gì?', ['giờ mở cửa thư viện', 'giá vé vào thư viện', 'đường đến thư viện', 'ai đang ở thư viện'], 2, '怎么走 hỏi đường đi. Hỏi giờ là 几点, hỏi giá là 多少钱, hỏi người là 谁.'),
        m('"Tôi đi cửa hàng mua sữa." Câu nào đúng?', ['我买牛奶去商店里。', '我去买商店牛奶。', '我商店去买牛奶。', '我去商店买牛奶。'], 3, '去 + nơi + việc làm. Nơi đến đứng ngay sau 去.'),
        m('"Từ trường đến sân bay xa không?" Câu nào đúng?', ['远吗从学校到机场？', '从机场学校到远吗？', '从学校到机场远吗？', '学校从机场到远吗？'], 2, '从 A 到 B đứng trước, 远吗 đứng sau.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b11-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 11 — 12 chữ: 飞 从 车 先 机 走 坐 远 近 到 怎 路',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về đi lại; phân biệt chắc các cặp 远 – 近, 从 – 坐, 走 – 起.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 11. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Chữ **车** mở ra cả nhóm từ: 火车, 汽车, 车站, 开车, 上车. Nhận ra 车 là biết ngay đang nói chuyện xe cộ.',
        '**Bộ 辶** (đường đi) có trong **远, 近** của bài này và **边, 这, 还** đã học. Bộ này viết **sau cùng**.',
        '**Phần 人** (người) xuất hiện hai lần trong cả **从** lẫn **坐**. Phần **土** (đất) phân biệt hai chữ.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 11',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['飞', 'fēi', 'PHI', '飞 (phi — bay)', '3', 'bay', '飞机'],
        ['从', 'cóng', 'TÒNG', '人 (nhân — người)', '4', 'từ', '从…到…'],
        ['车', 'chē', 'XA', '车 (xa — xe)', '4', 'xe', '火车 · 车站'],
        ['先', 'xiān', 'TIÊN', '儿 (nhi — đôi chân)', '6', 'trước', '先…再… · 先生'],
        ['机', 'jī', 'CƠ', '木 (mộc — gỗ)', '6', 'máy', '飞机 · 手机'],
        ['走', 'zǒu', 'TẨU', '走 (tẩu — đi)', '7', 'đi, đi bộ', '走路'],
        ['坐', 'zuò', 'TOẠ', '土 (thổ — đất)', '7', 'ngồi; đi (xe)', '坐车'],
        ['远', 'yuǎn', 'VIỄN', '辶 (sước — đi)', '7', 'xa', '很远'],
        ['近', 'jìn', 'CẬN', '辶 (sước — đi)', '7', 'gần', '很近'],
        ['到', 'dào', 'ĐÁO', '刂 (đao — dao)', '8', 'đến', '从…到…'],
        ['怎', 'zěn', 'CHẨM', '心 (tâm — tim)', '9', 'thế nào', '怎么'],
        ['路', 'lù', 'LỘ', '足 (túc — chân)', '13', 'đường', '走路 · 路上'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**飞**: một cánh chim xoè lông đang **bay**.',
        '**从**: hai chữ 人, người sau đi theo người trước: xuất phát **từ** đó.',
        '**车**: nhìn từ trên xuống, có trục và thân **xe**.',
        '**先**: phần dưới 儿 là đôi chân. Đôi chân bước lên **trước**.',
        '**机** = **木** (gỗ) + **几** (gợi âm jī): cái **máy** xưa đóng bằng gỗ.',
        '**走**: trên là 土, dưới giống bàn chân đang sải bước: **đi**.',
        '**坐**: hai chữ 人 **ngồi** hai bên trên nền **土** (đất).',
        '**远** = **元** (gợi âm yuán) + **辶** (đường): đường **xa**.',
        '**近** = **斤** (gợi âm jīn, "cân" ở Bài 8) + **辶**: đi một quãng ngắn là tới, **gần**.',
        '**到** = **至** (tới) + **刂** (gợi âm dāo): **đến** nơi.',
        '**怎** = **乍** + **心** (tim): trong lòng tự hỏi **thế nào**.',
        '**路** = **足** (chân) + **各** (mỗi): mỗi bàn chân đi một con **đường**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**远 ↔ 近 ↔ 还**: cùng có 辶. Bên trong: **元** là 远 (xa), **斤** là 近 (gần), **不** là 还 (còn).',
        '**从 ↔ 坐**: cùng có hai chữ 人. Có thêm **土** ở giữa là 坐 (ngồi).',
        '**走 ↔ 起**: 起 (起床) là 走 kéo dài chân, cõng thêm **己**.',
        '**机 ↔ 几**: thêm **木** bên trái là 机 (máy); không có là 几 (mấy).',
        '**怎 ↔ 昨**: cùng có 乍. 怎 có **心** ở dưới, 昨 (昨天) có **日** bên trái.',
        '**先 ↔ 元**: 先 có thêm nét phẩy và nét sổ phía trên; 元 thì phẳng đầu.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b11-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 么 trong 怎么 đọc nhẹ, 不远 đọc bù yuǎn), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{你|nǐ}{怎么|zěnme}{去|qù}？', ro: 'Nǐ zěnme qù?', vi: 'Bạn đi bằng gì?' },
        { text: '{我|wǒ}{坐|zuò}{车|chē}{去|qù}。', ro: 'Wǒ zuò chē qù.', vi: 'Tôi đi bằng xe.' },
        { text: '{机场|jīchǎng}{很|hěn}{远|yuǎn}。', ro: 'Jīchǎng hěn yuǎn.', vi: 'Sân bay xa.' },
        { text: '{车站|chēzhàn}{很|hěn}{近|jìn}。', ro: 'Chēzhàn hěn jìn.', vi: 'Bến xe gần.' },
        { text: '{她|tā}{坐|zuò}{飞机|fēijī}{回家|huíjiā}。', ro: 'Tā zuò fēijī huíjiā.', vi: 'Cô ấy đi máy bay về nhà.' },
        { text: '{我|wǒ}{走路|zǒulù}{去|qù}{学校|xuéxiào}。', ro: 'Wǒ zǒulù qù xuéxiào.', vi: 'Tôi đi bộ đến trường.' },
        { text: '{从|cóng}{这儿|zhèr}{到|dào}{医院|yīyuàn}{不|bù}{远|yuǎn}。', ro: 'Cóng zhèr dào yīyuàn bù yuǎn.', vi: 'Từ đây đến bệnh viện không xa.' },
        { text: '{我们|wǒmen}{先|xiān}{买|mǎi}{票|piào}，{再|zài}{上车|shàngchē}。', ro: 'Wǒmen xiān mǎi piào, zài shàngchē.', vi: 'Chúng ta mua vé trước, rồi lên xe.' },
        { text: '{请问|qǐngwèn}，{去|qù}{火车站|huǒchēzhàn}{怎么|zěnme}{走|zǒu}？', ro: 'Qǐngwèn, qù huǒchēzhàn zěnme zǒu?', vi: 'Cho hỏi, ra ga tàu đi lối nào?' },
        { text: '{坐|zuò}{地铁|dìtiě}{要|yào}{二十|èrshí}{分钟|fēnzhōng}。', ro: 'Zuò dìtiě yào èrshí fēnzhōng.', vi: 'Đi tàu điện ngầm mất 20 phút.' },
        { text: '{路|lù}{上|shang}{车|chē}{很|hěn}{多|duō}。', ro: 'Lù shang chē hěn duō.', vi: 'Trên đường nhiều xe.' },
        { text: '{我|wǒ}{先|xiān}{去|qù}{书店|shūdiàn}，{再|zài}{回家|huíjiā}。', ro: 'Wǒ xiān qù shūdiàn, zài huíjiā.', vi: 'Tôi đến hiệu sách trước, rồi về nhà.' },
        { text: '{从|cóng}{北京|Běijīng}{到|dào}{上海|Shànghǎi}{要|yào}{五|wǔ}{个|ge}{小时|xiǎoshí}。', ro: 'Cóng Běijīng dào Shànghǎi yào wǔ ge xiǎoshí.', vi: 'Từ Bắc Kinh đến Thượng Hải mất năm tiếng.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['马路', 'mǎlù', 'MÃ LỘ', 'đường cái, đường phố'],
        ['路口', 'lùkǒu', 'LỘ KHẨU', 'ngã ba, ngã tư'],
        ['机票', 'jīpiào', 'CƠ PHIẾU', 'vé máy bay'],
        ['车票', 'chēpiào', 'XA PHIẾU', 'vé xe, vé tàu'],
        ['飞行', 'fēixíng', 'PHI HÀNH', 'bay (từ mở rộng)'],
        ['远近', 'yuǎnjìn', 'VIỄN CẬN', 'xa gần (từ mở rộng)'],
        ['先后', 'xiānhòu', 'TIÊN HẬU', 'trước sau (từ mở rộng)'],
        ['到家', 'dào jiā', 'ĐÁO GIA', 'về đến nhà'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b11-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về việc đi lại của Lan, cô Lý và Vương Minh. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{兰兰|Lánlan}{明天|míngtiān}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。{她|tā}{先|xiān}{走路|zǒulù}{去|qù}{地铁站|dìtiězhàn}，{再|zài}{坐|zuò}{地铁|dìtiě}{去|qù}。{从|cóng}{学校|xuéxiào}{到|dào}{天安门|Tiān\'ānmén}{要|yào}{四十|sìshí}{分钟|fēnzhōng}。', ro: "Lánlan míngtiān qù Tiān'ānmén wánr. Tā xiān zǒulù qù dìtiězhàn, zài zuò dìtiě qù. Cóng xuéxiào dào Tiān'ānmén yào sìshí fēnzhōng.", vi: 'Mai Lan đi chơi Thiên An Môn. Cô ấy đi bộ ra ga trước, rồi đi tàu điện ngầm. Từ trường đến Thiên An Môn mất 40 phút.' },
        { text: '{李老师|Lǐ lǎoshī}{的|de}{家|jiā}{很|hěn}{远|yuǎn}。{她|tā}{早上|zǎoshang}{坐|zuò}{公交车|gōngjiāochē}{来|lái}{学校|xuéxiào}，{不|bù}{开车|kāichē}。{从|cóng}{她|tā}{家|jiā}{到|dào}{学校|xuéxiào}{要|yào}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Lǐ lǎoshī de jiā hěn yuǎn. Tā zǎoshang zuò gōngjiāochē lái xuéxiào, bù kāichē. Cóng tā jiā dào xuéxiào yào yí ge xiǎoshí.', vi: 'Nhà cô Lý xa. Buổi sáng cô đi xe buýt đến trường, không lái xe. Từ nhà cô đến trường mất một tiếng.' },
        { text: '{王明|Wáng Míng}{和|hé}{大伟|Dàwěi}{去|qù}{上海|Shànghǎi}。{他们|tāmen}{不|bú}{坐|zuò}{飞机|fēijī}，{飞机|fēijī}{票|piào}{很|hěn}{贵|guì}。{他们|tāmen}{坐|zuò}{火车|huǒchē}{去|qù}，{要|yào}{五|wǔ}{个|ge}{小时|xiǎoshí}。', ro: 'Wáng Míng hé Dàwěi qù Shànghǎi. Tāmen bú zuò fēijī, fēijī piào hěn guì. Tāmen zuò huǒchē qù, yào wǔ ge xiǎoshí.', vi: 'Vương Minh và Đại Vĩ đi Thượng Hải. Họ không đi máy bay, vé máy bay đắt. Họ đi tàu hoả, mất năm tiếng.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 11',
      items: [
        m('Chữ nào nghĩa là "xa"?', ['近', '远', '还', '边'], 1, '远 yuǎn có 元. 近 (có 斤) là gần, 还 là còn, 边 là bên.'),
        m('Chữ nào nghĩa là "ngồi; đi (xe)"?', ['坐', '从', '走', '土'], 0, '坐 zuò có hai 人 trên 土. 从 là từ, 走 là đi bộ, 土 là đất.'),
        m('Chữ 近 gồm hai phần nào?', ['元 + 辶', '文 + 辶', '斤 + 辶', '力 + 辶'], 2, '斤 + 辶 = 近. 元 + 辶 = 远, 文 + 辶 = 这, 力 + 辶 = 边.'),
        m('Thêm bộ nào vào 几 thì thành 机 (máy)?', ['木', '口', '亻', '氵'], 0, '木 + 几 = 机, gặp trong 手机, 飞机.'),
        m('Âm Hán Việt của 路 là gì?', ['XA', 'TẨU', 'TÚC', 'LỘ'], 3, '路 lù = LỘ (quốc lộ). XA là 车, TẨU là 走, TÚC là 足.'),
        m('Chữ nào có bộ 心 (tim) ở dưới?', ['到', '怎', '先', '飞'], 1, '怎 = 乍 + 心, gặp trong 怎么. 到 có 刂, 先 có 儿, 飞 là một khối.'),
        m('Biển ghi 火车站. Đây là đâu?', ['sân bay', 'ga tàu', 'hiệu sách', 'bệnh viện'], 1, '火车 (tàu hoả) + 站 (trạm). Sân bay là 机场, hiệu sách là 书店, bệnh viện là 医院.'),
        m('Chữ nào điền vào {他|tā}（　）{学校|xuéxiào}{到|dào}{车站|chēzhàn}{走路|zǒulù}{去|qù} cho đúng nghĩa "từ"?', ['坐', '先', '近', '从'], 3, '从…到… = từ… đến…. 坐 là ngồi, 先 là trước, 近 là gần.'),
        m('Chữ 先 (trước) có phần dưới là gì?', ['儿', '口', '心', '木'], 0, '先 có 儿 (đôi chân) ở dưới.'),
        m('Từ nào nghĩa là "máy bay"?', ['手机', '机场', '飞机', '火车'], 2, '飞 (bay) + 机 (máy). 手机 là điện thoại, 机场 là sân bay, 火车 là tàu hoả.'),
      ],
    },
    {
      t: 'write',
      id: 'b11-viet-chu',
      title: 'Tập viết 12 chữ của Bài 11',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 车 viết nét sổ dọc cuối cùng; 坐 viết hai 人 trước, 土 sau; 远 và 近 viết phần trong trước, 辶 sau cùng.',
      chars: ['飞', '从', '车', '先', '机', '走', '坐', '远', '近', '到', '怎', '路'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b11-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 11 — kiểu đề HSK 1',
  goal: 'Nghe đúng phương tiện, điểm đi và điểm đến, thời gian cần, và thứ tự việc trước việc sau.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **tên xe + con số**. Lần 2 ghi **từ đâu → đến đâu**. Làm câu hỏi xong mới mở **lời thoại**.',
        'Nghe thấy **先** thì viết số 1, nghe thấy **再** thì viết số 2. Câu hỏi thứ tự tự khắc trả lời được.',
        'Người nói hay đáp "不坐…，坐…". Phương tiện thật nằm ở nửa **sau**.',
        'Tách **分钟** (bao lâu) và **点** (mấy giờ). Trong một đoạn thường có cả hai.',
      ],
    },
    {
      t: 'note',
      title: 'Dạng đề HSK 1 (phần Nghe — 听力) dùng trong bài này',
      items: [
        '**Phần 1**: nghe một cụm hoặc câu ngắn, so với tranh (mô tả bằng chữ), chọn **Đúng (√) / Sai (×)** → *Bài nghe 1*.',
        '**Phần 2–3**: nghe hội thoại hai câu, chọn đáp án khớp → *Bài nghe 2*.',
        '**Phần 4**: nghe hội thoại dài hơn hoặc một đoạn kể, trả lời câu hỏi 3 lựa chọn → *Bài nghe 3, 4*.',
      ],
    },
    { t: 'h', text: 'Bài nghe 1 — Đúng hay sai?' },
    {
      t: 'listen',
      id: 'b11-nghe-1',
      title: 'Năm bức tranh về đi lại',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{她|tā}{骑|qí}{自行车|zìxíngchē}{去|qù}{学校|xuéxiào}。', ro: 'Tā qí zìxíngchē qù xuéxiào.', vi: 'Cô ấy đi xe đạp đến trường.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{我|wǒ}{坐|zuò}{飞机|fēijī}{去|qù}{北京|Běijīng}。', ro: 'Wǒ zuò fēijī qù Běijīng.', vi: 'Tôi đi máy bay đến Bắc Kinh.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{两|liǎng}{张|zhāng}{火车|huǒchē}{票|piào}', ro: 'liǎng zhāng huǒchē piào', vi: 'hai vé tàu hoả' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{走路|zǒulù}{要|yào}{十|shí}{分钟|fēnzhōng}。', ro: 'Zǒulù yào shí fēnzhōng.', vi: 'Đi bộ mất mười phút.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{她|tā}{在|zài}{火车站|huǒchēzhàn}{下车|xiàchē}。', ro: 'Tā zài huǒchēzhàn xiàchē.', vi: 'Cô ấy xuống xe ở ga tàu.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một cô gái đeo cặp, đạp xe trước cổng trường.', ['Đúng (√)', 'Sai (×)'], 0, '骑自行车 = đi xe đạp → khớp.'),
        m('Câu 2 — Tranh: một người đàn ông ngồi bên cửa sổ tàu hoả.', ['Đúng (√)', 'Sai (×)'], 1, '坐飞机 = đi máy bay. Tàu hoả là 坐火车.'),
        m('Câu 3 — Tranh: hai tấm vé tàu đặt trên bàn.', ['Đúng (√)', 'Sai (×)'], 0, '两张火车票 = hai vé tàu → khớp.'),
        m('Câu 4 — Tranh: người đi bộ, bên cạnh ghi "40 phút".', ['Đúng (√)', 'Sai (×)'], 1, '十分钟 shí fēnzhōng = 10 phút. 40 phút là 四十分钟 sìshí fēnzhōng.'),
        m('Câu 5 — Tranh: cô gái bước xuống xe, sau lưng là biển 火车站.', ['Đúng (√)', 'Sai (×)'], 0, '在火车站下车 = xuống xe ở ga tàu → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b11-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh tên phương tiện hoặc con số trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{怎么|zěnme}{去|qù}{机场|jīchǎng}？{坐|zuò}{地铁|dìtiě}{吗|ma}？', ro: 'Nǐ zěnme qù jīchǎng? Zuò dìtiě ma?', vi: 'Bạn ra sân bay bằng gì? Đi tàu điện ngầm à?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{不|bú}{坐|zuò}{地铁|dìtiě}，{我|wǒ}{打车|dǎchē}{去|qù}。', ro: 'Bú zuò dìtiě, wǒ dǎchē qù.', vi: 'Không đi tàu điện ngầm, tôi bắt taxi.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{从|cóng}{你|nǐ}{家|jiā}{到|dào}{学校|xuéxiào}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Cóng nǐ jiā dào xuéxiào yào duō cháng shíjiān?', vi: 'Từ nhà bạn đến trường mất bao lâu?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{坐|zuò}{公交车|gōngjiāochē}{要|yào}{半|bàn}{个|ge}{小时|xiǎoshí}。', ro: 'Zuò gōngjiāochē yào bàn ge xiǎoshí.', vi: 'Đi xe buýt mất nửa tiếng.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{我们|wǒmen}{先|xiān}{去|qù}{书店|shūdiàn}{还是|háishi}{先|xiān}{去|qù}{吃饭|chīfàn}？', ro: 'Wǒmen xiān qù shūdiàn háishi xiān qù chīfàn?', vi: 'Chúng ta đến hiệu sách trước hay đi ăn trước?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{很|hěn}{饿|è}，{先|xiān}{去|qù}{吃饭|chīfàn}，{再|zài}{去|qù}{书店|shūdiàn}。', ro: 'Wǒ hěn è, xiān qù chīfàn, zài qù shūdiàn.', vi: 'Tôi đói lắm, đi ăn trước, rồi đến hiệu sách.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{请问|qǐngwèn}，{去|qù}{医院|yīyuàn}{怎么|zěnme}{走|zǒu}？{远|yuǎn}{吗|ma}？', ro: 'Qǐngwèn, qù yīyuàn zěnme zǒu? Yuǎn ma?', vi: 'Cho hỏi, đến bệnh viện đi lối nào? Có xa không?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{不|bù}{远|yuǎn}，{医院|yīyuàn}{在|zài}{地铁站|dìtiězhàn}{后边|hòubian}。', ro: 'Bù yuǎn, yīyuàn zài dìtiězhàn hòubian.', vi: 'Không xa, bệnh viện ở sau ga tàu điện ngầm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ ra sân bay bằng gì?', ['tàu điện ngầm', 'taxi', 'xe buýt'], 1, '不坐地铁，我打车去: nửa sau mới là đáp án. Xe buýt không được nhắc tới.'),
        m('Cặp 2: Từ nhà người nam đến trường mất bao lâu?', ['30 phút', 'một tiếng', 'một tiếng rưỡi'], 0, '半个小时 = nửa tiếng. 一个半小时 mới là một tiếng rưỡi.'),
        m('Cặp 3: Hai người làm gì trước?', ['đến hiệu sách', 'về nhà', 'đi ăn'], 2, '先去吃饭，再去书店: 先 là việc trước.'),
        m('Cặp 4: Bệnh viện ở đâu?', ['trước ga tàu điện ngầm', 'sau ga tàu điện ngầm', 'trong ga tàu điện ngầm'], 1, '地铁站后边: 后 = sau (Bài 10).'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Anna về nước' },
    {
      t: 'listen',
      id: 'b11-nghe-3',
      title: 'Anna nói chuyện với Lan',
      lines: [
        { who: '安娜', voice: 'zh-nu', text: '{兰兰|Lánlan}，{我|wǒ}{星期天|xīngqītiān}{回|huí}{俄罗斯|Éluósī}。', ro: 'Lánlan, wǒ xīngqītiān huí Éluósī.', vi: 'Lan ơi, Chủ nhật mình về Nga.' },
        { who: '兰兰', voice: 'zh-nu', text: '{你|nǐ}{怎么|zěnme}{去|qù}{机场|jīchǎng}？', ro: 'Nǐ zěnme qù jīchǎng?', vi: 'Bạn ra sân bay bằng gì?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{先|xiān}{坐|zuò}{地铁|dìtiě}，{再|zài}{坐|zuò}{公交车|gōngjiāochē}。', ro: 'Wǒ xiān zuò dìtiě, zài zuò gōngjiāochē.', vi: 'Mình đi tàu điện ngầm trước, rồi đi xe buýt.' },
        { who: '兰兰', voice: 'zh-nu', text: '{从|cóng}{学校|xuéxiào}{到|dào}{机场|jīchǎng}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Cóng xuéxiào dào jīchǎng yào duō cháng shíjiān?', vi: 'Từ trường ra sân bay mất bao lâu?' },
        { who: '安娜', voice: 'zh-nu', text: '{要|yào}{一|yí}{个|ge}{半|bàn}{小时|xiǎoshí}。', ro: 'Yào yí ge bàn xiǎoshí.', vi: 'Mất một tiếng rưỡi.' },
        { who: '兰兰', voice: 'zh-nu', text: '{你|nǐ}{的|de}{飞机|fēijī}{是|shì}{几|jǐ}{点|diǎn}{的|de}？', ro: 'Nǐ de fēijī shì jǐ diǎn de?', vi: 'Chuyến bay của bạn lúc mấy giờ?' },
        { who: '安娜', voice: 'zh-nu', text: '{下午|xiàwǔ}{四|sì}{点|diǎn}{的|de}。{我|wǒ}{中午|zhōngwǔ}{十二|shí\'èr}{点|diǎn}{走|zǒu}。', ro: "Xiàwǔ sì diǎn de. Wǒ zhōngwǔ shí'èr diǎn zǒu.", vi: 'Bốn giờ chiều. Mười hai giờ trưa mình đi.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}，{我们|wǒmen}{先|xiān}{去|qù}{吃|chī}{午饭|wǔfàn}，{你|nǐ}{再|zài}{走|zǒu}。', ro: 'Hǎo, wǒmen xiān qù chī wǔfàn, nǐ zài zǒu.', vi: 'Được, bọn mình đi ăn trưa trước, rồi bạn hẵng đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('安娜星期天去哪儿？', ['上海', '俄罗斯', '越南'], 1, '我星期天回俄罗斯: Anna là người Nga nên dùng 回 (về).'),
        m('安娜先坐什么？', ['地铁', '公交车', '出租车'], 0, '先坐地铁，再坐公交车: 先 là 地铁.'),
        m('从学校到机场要多长时间？', ['半个小时', '两个小时', '一个半小时'], 2, '一个半小时 = 90 phút. 半个小时 chỉ là 30 phút.'),
        m('安娜的飞机是几点的？', ['十二点', '一点半', '四点'], 2, '下午四点的. 十二点 là giờ Anna rời trường.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Vương Minh kể chuyến đi Thượng Hải' },
    {
      t: 'listen',
      id: 'b11-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Vương Minh nói với bạn về kế hoạch cuối tuần. Kẻ sẵn hàng: đi lúc nào — đi bằng gì — bao lâu — đến lúc nào.',
      lines: [
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{和|hé}{大伟|Dàwěi}{星期六|xīngqīliù}{去|qù}{上海|Shànghǎi}{玩儿|wánr}。', ro: 'Wǒ hé Dàwěi xīngqīliù qù Shànghǎi wánr.', vi: 'Thứ Bảy mình với Đại Vĩ đi chơi Thượng Hải.' },
        { who: '王明', voice: 'zh-nam', text: '{我们|wǒmen}{早上|zǎoshang}{七|qī}{点|diǎn}{半|bàn}{走|zǒu}，{先|xiān}{坐|zuò}{地铁|dìtiě}{去|qù}{火车站|huǒchēzhàn}，{再|zài}{坐|zuò}{火车|huǒchē}。', ro: 'Wǒmen zǎoshang qī diǎn bàn zǒu, xiān zuò dìtiě qù huǒchēzhàn, zài zuò huǒchē.', vi: 'Bảy rưỡi sáng bọn mình đi, đi tàu điện ngầm ra ga trước, rồi đi tàu hoả.' },
        { who: '王明', voice: 'zh-nam', text: '{火车|huǒchē}{是|shì}{九|jiǔ}{点|diǎn}{的|de}，{从|cóng}{北京|Běijīng}{到|dào}{上海|Shànghǎi}{要|yào}{五|wǔ}{个|ge}{小时|xiǎoshí}，{我们|wǒmen}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{到|dào}。', ro: 'Huǒchē shì jiǔ diǎn de, cóng Běijīng dào Shànghǎi yào wǔ ge xiǎoshí, wǒmen xiàwǔ liǎng diǎn dào.', vi: 'Chuyến tàu lúc chín giờ, từ Bắc Kinh đến Thượng Hải mất năm tiếng, hai giờ chiều bọn mình đến.' },
        { who: '王明', voice: 'zh-nam', text: '{坐|zuò}{飞机|fēijī}{很|hěn}{快|kuài}，{票|piào}{很|hěn}{贵|guì}，{我们|wǒmen}{不|bú}{坐|zuò}{飞机|fēijī}。', ro: 'Zuò fēijī hěn kuài, piào hěn guì, wǒmen bú zuò fēijī.', vi: 'Đi máy bay nhanh nhưng vé đắt, bọn mình không đi máy bay.' },
        { who: '王明', voice: 'zh-nam', text: '{星期天|xīngqītiān}{晚上|wǎnshang}{我们|wǒmen}{回|huí}{北京|Běijīng}。', ro: 'Xīngqītiān wǎnshang wǒmen huí Běijīng.', vi: 'Tối Chủ nhật bọn mình về Bắc Kinh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('王明和谁去上海？', ['大伟', '兰兰', '安娜'], 0, '我和大伟星期六去上海玩儿.'),
        m('他们怎么去火车站？', ['坐公交车', '坐地铁', '走路'], 1, '先坐地铁去火车站，再坐火车.'),
        m('从北京到上海要多长时间？', ['五个小时', '九个小时', '两个小时'], 0, '要五个小时. 九点 là giờ tàu chạy, 两点 là giờ đến.'),
        m('他们几点到上海？', ['上午九点', '下午五点', '下午两点'], 2, '我们下午两点到.'),
        m('Vì sao họ không đi máy bay?', ['hết vé', 'vé đắt', 'bay chậm'], 1, '坐飞机很快，票很贵，我们不坐飞机.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b11-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 11 — hỏi cách đi, chỉ đường, kể lịch đi chơi',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về đi lại; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và kể đường đi học của mình trong 30 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **怎么 zěnme** (么 nhẹ) · **坐 zuò** (z thẳng lưỡi) · **车 chē** (ch uốn lưỡi) · **自行车 zìxíngchē** · **远 yuǎn** (tròn môi ü) · **去 qù**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 11.',
        'Cuối bài: trả lời 5 câu hỏi về **đường đi học, đi làm thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b11-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{怎么|zěnme}{去|qù}？', ipa: 'Zěnme qù?', vi: 'Đi bằng gì? — zěnme: chữ sau nhẹ; qù tròn môi' },
        { text: '{我|wǒ}{坐|zuò}{车|chē}{去|qù}。', ipa: 'Wǒ zuò chē qù.', vi: 'Tôi đi bằng xe. — zuò chē qù' },
        { text: '{远|yuǎn}{吗|ma}？', ipa: 'Yuǎn ma?', vi: 'Xa không? — yuǎn xuống trầm' },
        { text: '{不|bù}{远|yuǎn}，{很|hěn}{近|jìn}。', ipa: 'Bù yuǎn, hěn jìn.', vi: 'Không xa, gần. — bù yuǎn; hěn jìn' },
        { text: '{要|yào}{二十|èrshí}{分钟|fēnzhōng}。', ipa: 'Yào èrshí fēnzhōng.', vi: 'Mất 20 phút. — èrshí fēnzhōng' },
        { text: '{我|wǒ}{骑|qí}{自行车|zìxíngchē}。', ipa: 'Wǒ qí zìxíngchē.', vi: 'Tôi đi xe đạp. — qí 2, zìxíngchē 4–2–1' },
        { text: '{去|qù}{机场|jīchǎng}{怎么|zěnme}{走|zǒu}？', ipa: 'Qù jīchǎng zěnme zǒu?', vi: 'Ra sân bay đi lối nào? — zěnme zǒu' },
        { text: '{我|wǒ}{买|mǎi}{两|liǎng}{张|zhāng}{票|piào}。', ipa: 'Wǒ mǎi liǎng zhāng piào.', vi: 'Tôi mua hai vé. — wǒ mǎi đọc thành wó mǎi' },
        { text: '{从|cóng}{学校|xuéxiào}{到|dào}{车站|chēzhàn}{很|hěn}{近|jìn}。', ipa: 'Cóng xuéxiào dào chēzhàn hěn jìn.', vi: 'Từ trường ra bến xe gần. — cóng: c bật hơi' },
        { text: '{先|xiān}{坐|zuò}{地铁|dìtiě}，{再|zài}{走路|zǒulù}。', ipa: 'Xiān zuò dìtiě, zài zǒulù.', vi: 'Đi tàu điện ngầm trước, rồi đi bộ. — zài zǒulù' },
        { text: '{我|wǒ}{坐|zuò}{飞机|fēijī}{回|huí}{越南|Yuènán}。', ipa: 'Wǒ zuò fēijī huí Yuènán.', vi: 'Tôi đi máy bay về Việt Nam. — fēijī 1–1' },
        { text: '{星期天|xīngqītiān}{我|wǒ}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。', ipa: "Xīngqītiān wǒ qù Tiān'ānmén wánr.", vi: 'Chủ nhật tôi đi chơi Thiên An Môn. — wánr cuộn lưỡi' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu về đi lại',
      items: [
        '**z – zh – ch**: 坐 **zuò** thẳng lưỡi, 站 **zhàn** uốn lưỡi, 车 **chē** uốn lưỡi và bật hơi. Tập: 坐车去车站 zuò chē qù chēzhàn.',
        '**q** trong 去 **qù**, 骑 **qí**: đầu lưỡi chạm răng dưới, bật hơi mạnh. Đừng đọc thành "k" hay "ch" uốn lưỡi.',
        '**ü ẩn**: 去 qù và 远 yuǎn viết u nhưng đọc tròn môi như "uy" ngắn.',
        '**四十 – 十**: 四十分钟 sìshí fēnzhōng và 十分钟 shí fēnzhōng. Nghe thiếu một chữ là lệch nửa tiếng, nên nói rõ chữ 四.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói HSKK sơ cấp hay hỏi bạn đi học, đi làm bằng gì, mất bao lâu, cuối tuần đi đâu chơi. Đọc mẫu đối đáp dưới đây. Để ý thí sinh luôn nói **phương tiện trước, 去 sau**, và thêm một chi tiết nhỏ sau mỗi câu trả lời.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{怎么|zěnme}{去|qù}{学校|xuéxiào}？', ro: 'Nǐ zěnme qù xuéxiào?', vi: 'Em đi học bằng gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{坐|zuò}{公交车|gōngjiāochē}{去|qù}{学校|xuéxiào}。', ro: 'Wǒ zuò gōngjiāochē qù xuéxiào.', vi: 'Em đi xe buýt đến trường ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{从|cóng}{你|nǐ}{家|jiā}{到|dào}{学校|xuéxiào}{远|yuǎn}{吗|ma}？', ro: 'Cóng nǐ jiā dào xuéxiào yuǎn ma?', vi: 'Từ nhà em đến trường có xa không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{不|bù}{远|yuǎn}，{坐|zuò}{车|chē}{要|yào}{二十|èrshí}{分钟|fēnzhōng}。', ro: 'Bù yuǎn, zuò chē yào èrshí fēnzhōng.', vi: 'Không xa ạ, đi xe mất 20 phút.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{爸爸|bàba}{怎么|zěnme}{去|qù}{上班|shàngbān}？', ro: 'Nǐ bàba zěnme qù shàngbān?', vi: 'Bố em đi làm bằng gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{爸爸|bàba}{开车|kāichē}{去|qù}{医院|yīyuàn}{上班|shàngbān}。', ro: 'Wǒ bàba kāichē qù yīyuàn shàngbān.', vi: 'Bố em lái xe đến bệnh viện làm việc ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{星期天|xīngqītiān}{你|nǐ}{去|qù}{哪儿|nǎr}{玩儿|wánr}？', ro: 'Xīngqītiān nǐ qù nǎr wánr?', vi: 'Chủ nhật em đi đâu chơi?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{先|xiān}{去|qù}{书店|shūdiàn}{买|mǎi}{书|shū}，{再|zài}{去|qù}{朋友|péngyou}{家|jiā}{玩儿|wánr}。', ro: 'Wǒ xiān qù shūdiàn mǎi shū, zài qù péngyou jiā wánr.', vi: 'Em đến hiệu sách mua sách trước, rồi đến nhà bạn chơi ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{从|cóng}{越南|Yuènán}{到|dào}{北京|Běijīng}{坐|zuò}{飞机|fēijī}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Cóng Yuènán dào Běijīng zuò fēijī yào duō cháng shíjiān?', vi: 'Từ Việt Nam đến Bắc Kinh đi máy bay mất bao lâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{从|cóng}{河内|Hénèi}{到|dào}{北京|Běijīng}{要|yào}{四|sì}{个|ge}{小时|xiǎoshí}。', ro: 'Cóng Hénèi dào Běijīng yào sì ge xiǎoshí.', vi: 'Từ Hà Nội đến Bắc Kinh mất bốn tiếng ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về đi lại',
      items: [
        'Nhẩm khung **ai – lúc nào – bằng gì – đi đâu – làm gì** trước khi mở miệng: 我八点坐地铁去学校上课。 Wǒ bā diǎn zuò dìtiě qù xuéxiào shàngkè.',
        'Không nhớ tên xe thì nói **坐车** (đi xe). Ngắn mà đúng.',
        'Quên từ "bao lâu" thì hỏi **要几个小时？** Vẫn đủ ý.',
        'Kể hai việc thì dùng ngay **先…，再…**. Một mẫu này đã làm câu dài gấp đôi mà vẫn dễ kiểm soát.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **về đường đi thật của bạn**, rồi nghe lại để kiểm tra phương tiện đã đứng trước 去 chưa. Sau đó thử kể 30 giây: **mấy giờ bạn đi → đi bằng gì → mất bao lâu → tan học về nhà lúc nào**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{怎么|zěnme}{去|qù}{学校|xuéxiào}？', ro: 'Nǐ zěnme qù xuéxiào?', vi: 'Bạn đi học bằng gì? → 我…去学校。' },
        { en: '{从|cóng}{你|nǐ}{家|jiā}{到|dào}{学校|xuéxiào}{远|yuǎn}{吗|ma}？', ro: 'Cóng nǐ jiā dào xuéxiào yuǎn ma?', vi: 'Từ nhà bạn đến trường xa không? → 很远/不远，要…分钟。' },
        { en: '{你|nǐ}{几|jǐ}{点|diǎn}{回家|huíjiā}？', ro: 'Nǐ jǐ diǎn huíjiā?', vi: 'Mấy giờ bạn về nhà? → 我…点回家。' },
        { en: '{星期天|xīngqītiān}{你|nǐ}{去|qù}{哪儿|nǎr}{玩儿|wánr}？', ro: 'Xīngqītiān nǐ qù nǎr wánr?', vi: 'Chủ nhật bạn đi đâu chơi? → 我先去…，再去…。' },
        { en: '{你|nǐ}{想|xiǎng}{坐|zuò}{飞机|fēijī}{去|qù}{哪儿|nǎr}？', ro: 'Nǐ xiǎng zuò fēijī qù nǎr?', vi: 'Bạn muốn đi máy bay đến đâu? → 我想坐飞机去…。' },
      ],
    },
    {
      t: 'speak',
      id: 'b11-noi-ghi-am',
      part: '1',
      questions: ['你怎么去学校？', '从你家到学校远吗？', '你几点回家？', '星期天你去哪儿玩儿？', '你想坐飞机去哪儿？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b11-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 11 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 11: hỏi cách đi bằng 怎么, đặt phương tiện trước 去, nói quãng đường và thời gian, kể việc trước việc sau và đọc hiểu một đoạn kể chuyến đi.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). 这儿/这里, 那儿/那里 đều được chấm đúng.',
        'Ô pinyin: gõ **có dấu** (zěnme) hoặc **dạng số** (zen3me).',
        'Công thức cốt lõi: **S + 怎么 + V** · **S + phương tiện + 去 + nơi** · **从 A 到 B 要 + thời gian** · **先…，再…** · **去 + nơi + V**.',
        'Đạt ≥ 80% → sang Bài 12. Dưới 70% → ôn kỹ Ngữ pháp ② (phương tiện trước 去) và ③ (分 khác 分钟).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b11-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '怎么 + V · phương tiện + 去 · 从…到… · 先…再… · 去 + nơi + V',
      items: [
        { q: 'Bạn đi học bằng gì?', answers: ['你怎么去学校？', '你怎么去上课？', '你坐什么车去学校？'], hint: '怎么 · 去 · 学校' },
        { q: 'Tôi đi xe buýt đến trường.', answers: ['我坐公交车去学校。', '我坐公交车来学校。'], hint: '坐公交车 · 去' },
        { q: 'Sân bay xa lắm.', answers: ['机场很远。', '机场太远了。'], hint: '机场 · 很 · 远' },
        { q: 'Từ nhà tôi đến bệnh viện mất mười phút.', answers: ['从我家到医院要十分钟。', '从我的家到医院要十分钟。'], hint: '从…到… · 要 · 分钟' },
        { q: 'Chúng tôi đi máy bay về Việt Nam.', answers: ['我们坐飞机回越南。'], hint: '坐飞机 · 回' },
        { q: 'Tôi mua hai vé.', answers: ['我买两张票。', '我要买两张票。', '我要两张票。'], hint: '买 · 两张 · 票' },
        { q: 'Cô ấy đi xe đạp đến hiệu sách.', answers: ['她骑自行车去书店。', '她骑车去书店。'], hint: '骑 · 自行车' },
        { q: 'Cho hỏi, ra ga tàu hoả đi lối nào?', answers: ['请问，去火车站怎么走？', '请问，到火车站怎么走？', '请问，火车站怎么走？', '请问，怎么去火车站？'], hint: '请问 · 去 · 怎么走' },
        { q: 'Tôi ăn sáng trước, rồi đi học.', answers: ['我先吃早饭，再去学校。', '我先吃早饭，再去上课。', '我先吃早饭，再去学习。'], hint: '先 · 吃早饭 · 再' },
        { q: 'Đi tàu điện ngầm mất nửa tiếng.', answers: ['坐地铁要半个小时。', '坐地铁要半小时。', '坐地铁去要半个小时。', '坐地铁要三十分钟。'], hint: '坐地铁 · 要 · 半个小时' },
        { q: 'Tôi đi cửa hàng mua hoa quả.', answers: ['我去商店买水果。'], hint: '去商店 · 买' },
        { q: 'Bố tôi không lái xe đi làm.', answers: ['我爸爸不开车去上班。', '我爸爸不开车上班。', '爸爸不开车去上班。', '我爸爸不开车去工作。'], hint: '不开车 · 去上班' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b11-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '怎么 zěnme · 坐 zuò / 车 chē · 去 qù · 远 yuǎn',
      items: [
        { q: '怎么 (thế nào)', answers: py('zěnme', 'zen3me', 'zen3me5', 'zěn me', 'zen3 me', 'zen3 me5'), hint: '3 + nhẹ' },
        { q: '坐 (ngồi, đi xe)', answers: py('zuò', 'zuo4'), hint: 'thanh 4, z thẳng lưỡi' },
        { q: '车 (xe)', answers: py('chē', 'che1'), hint: 'thanh 1, ch uốn lưỡi' },
        { q: '远 (xa)', answers: py('yuǎn', 'yuan3'), hint: 'thanh 3' },
        { q: '飞机 (máy bay)', answers: py('fēijī', 'fei1ji1', 'fēi jī', 'fei1 ji1'), hint: '1 + 1' },
        { q: '地铁 (tàu điện ngầm)', answers: py('dìtiě', 'di4tie3', 'dì tiě', 'di4 tie3'), hint: '4 + 3' },
        { q: '分钟 (phút)', answers: py('fēnzhōng', 'fen1zhong1', 'fēn zhōng', 'fen1 zhong1'), hint: '1 + 1' },
        { q: '走路 (đi bộ)', answers: py('zǒulù', 'zou3lu4', 'zǒu lù', 'zou3 lu4'), hint: '3 + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b11-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 你（　）去机场？ — 我打车去。', ['什么', '几点', '怎么', '哪儿'], 2, 'Câu trả lời nói phương tiện → hỏi bằng 怎么. 几点 hỏi giờ; 什么, 哪儿 không đứng ở chỗ này.'),
        m('Chọn từ đúng: 他（　）自行车去学校。', ['坐', '骑', '开', '走'], 1, 'Xe đạp tự chạy → 骑. 坐 là làm khách, 开 là lái ô tô, 走 là đi bộ.'),
        m('A: 要多长时间？ B: （　）。', ['二十分钟', '八点二十分', '二十块', '二十号'], 0, '多长时间 hỏi khoảng thời gian. 八点二十分 là mốc giờ, 二十块 là tiền, 二十号 là ngày.'),
        m('Lan đang ở ký túc xá, nói mình sẽ đến thư viện.', ['我来图书馆。', '我回图书馆。', '我去图书馆。', '我走图书馆。'], 2, 'Rời chỗ mình đang đứng → 去. 来 là đến chỗ người nói, 回 là về nơi của mình; 走 không đi thẳng với nơi đến.'),
        m('Câu nào **sai**?', ['我去上海坐火车去。', '我坐火车去上海。', '我们都坐火车去上海。', '我星期六坐火车去上海。'], 0, 'Thừa một chữ 去 và phương tiện đứng sai chỗ. Ba câu kia đúng khung "phương tiện + 去 + nơi".'),
        m('先买票，再上车。 Việc nào làm sau?', ['mua vé', 'xuống xe', 'đổi vé', 'lên xe'], 3, '再上车: 再 là việc sau. Mua vé là việc trước; hai việc còn lại không có trong câu.'),
        m('Đếm vé dùng lượng từ nào?', ['本', '张', '件', '杯'], 1, '一张票. 本 cho sách, 件 cho áo, 杯 cho đồ uống.'),
        m('"Một tiếng rưỡi" nói thế nào?', ['半个一小时', '一个半小时', '一个小时半个', '一半个小时'], 1, '一个 + 半 + 小时. 半个小时 chỉ là nửa tiếng.'),
        m('A: 从你家到学校远吗？ B: （　），走路要五分钟。', ['很远', '很慢', '很贵', '不远'], 3, 'Đi bộ có năm phút thì gần: 不远. 慢 và 贵 không trả lời câu hỏi xa gần.'),
        m('去上海的票 nghĩa là gì?', ['vé đi Thượng Hải', 'đi Thượng Hải mua vé', 'vé từ Thượng Hải về', 'giá vé ở Thượng Hải'], 0, '去上海 + 的 bổ nghĩa cho 票. "Đi Thượng Hải mua vé" là 去上海买票.'),
        m('Người Việt đang học ở Bắc Kinh, hè này về nước. Nói thế nào?', ['我来越南。', '我走越南。', '我回越南。', '我到越南的。'], 2, 'Về nước mình → 回. 来 dùng khi người nói đang ở Việt Nam; hai câu còn lại không đúng ngữ pháp.'),
        m('Trong câu 从学校到天安门要四十分钟, chữ 要 nghĩa là gì?', ['muốn mua', 'sắp sửa', 'phải trả', 'mất, cần'], 3, '要 + khoảng thời gian = mất, cần từng ấy. Nghĩa "muốn mua, muốn lấy" là ở Bài 8.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b11-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Các bạn đi Thượng Hải bằng gì?', chips: ['{你们|nǐmen}', '{怎么|zěnme}', '{去|qù}', '{上海|Shànghǎi}', '{吗|ma}'], answer: ['{你们|nǐmen}', '{怎么|zěnme}', '{去|qù}', '{上海|Shànghǎi}'], ro: 'Nǐmen zěnme qù Shànghǎi?' },
        { vi: 'Từ ký túc xá đến phòng học gần lắm.', chips: ['{从|cóng}', '{宿舍|sùshè}', '{到|dào}', '{教室|jiàoshì}', '{很|hěn}', '{近|jìn}', '{远|yuǎn}'], answer: ['{从|cóng}', '{宿舍|sùshè}', '{到|dào}', '{教室|jiàoshì}', '{很|hěn}', '{近|jìn}'], ro: 'Cóng sùshè dào jiàoshì hěn jìn.' },
        { vi: 'Chúng tôi bắt taxi ra sân bay.', chips: ['{我们|wǒmen}', '{打车|dǎchē}', '{去|qù}', '{机场|jīchǎng}', '{走|zǒu}'], answer: ['{我们|wǒmen}', '{打车|dǎchē}', '{去|qù}', '{机场|jīchǎng}'], ro: 'Wǒmen dǎchē qù jīchǎng.' },
        { vi: 'Tôi mua vé trước, rồi lên xe.', chips: ['{我|wǒ}', '{先|xiān}', '{买|mǎi}', '{票|piào}', '{再|zài}', '{上车|shàngchē}', '{在|zài}'], answer: ['{我|wǒ}', '{先|xiān}', '{买|mǎi}', '{票|piào}', '{再|zài}', '{上车|shàngchē}'], ro: 'Wǒ xiān mǎi piào, zài shàngchē.' },
        { vi: 'Đi tàu mất năm tiếng.', chips: ['{坐|zuò}', '{火车|huǒchē}', '{要|yào}', '{五|wǔ}', '{个|ge}', '{小时|xiǎoshí}', '{分钟|fēnzhōng}'], answer: ['{坐|zuò}', '{火车|huǒchē}', '{要|yào}', '{五|wǔ}', '{个|ge}', '{小时|xiǎoshí}'], ro: 'Zuò huǒchē yào wǔ ge xiǎoshí.' },
        { vi: 'Cô Lý không lái xe đến trường.', chips: ['{李老师|Lǐ lǎoshī}', '{不|bù}', '{开车|kāichē}', '{来|lái}', '{学校|xuéxiào}', '{没有|méiyǒu}'], answer: ['{李老师|Lǐ lǎoshī}', '{不|bù}', '{开车|kāichē}', '{来|lái}', '{学校|xuéxiào}'], ro: 'Lǐ lǎoshī bù kāichē lái xuéxiào.' },
        { vi: 'Chủ nhật bạn đi đâu chơi?', chips: ['{你|nǐ}', '{星期天|xīngqītiān}', '{去|qù}', '{哪儿|nǎr}', '{玩儿|wánr}', '{吗|ma}'], answer: ['{你|nǐ}', '{星期天|xīngqītiān}', '{去|qù}', '{哪儿|nǎr}', '{玩儿|wánr}'], alt: [['{星期天|xīngqītiān}', '{你|nǐ}', '{去|qù}', '{哪儿|nǎr}', '{玩儿|wánr}']], ro: 'Nǐ xīngqītiān qù nǎr wánr?' },
        { vi: 'Một vé đi Bắc Kinh bao nhiêu tiền?', chips: ['{一|yì}', '{张|zhāng}', '{去|qù}', '{北京|Běijīng}', '{的|de}', '{票|piào}', '{多少钱|duōshao qián}', '{本|běn}'], answer: ['{一|yì}', '{张|zhāng}', '{去|qù}', '{北京|Běijīng}', '{的|de}', '{票|piào}', '{多少钱|duōshao qián}'], alt: [['{去|qù}', '{北京|Běijīng}', '{的|de}', '{票|piào}', '{一|yì}', '{张|zhāng}', '{多少钱|duōshao qián}'], ['{去|qù}', '{北京|Běijīng}', '{的|de}', '{票|piào}', '{多少钱|duōshao qián}', '{一|yì}', '{张|zhāng}']], ro: 'Yì zhāng qù Běijīng de piào duōshao qián?' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b11-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'Phương tiện trước 去 · 怎么 trước động từ · 分钟 · 先/再 trước động từ',
      items: [
        { q: '~~你去学校怎么？~~ (Bạn đi học bằng gì?)', answers: ['你怎么去学校？'], hint: '怎么 đứng trước động từ' },
        { q: '~~我走北京。~~ (Tôi đi Bắc Kinh.)', answers: ['我去北京。'], hint: '"Đi đến" một nơi' },
        { q: '~~我坐自行车去教室。~~ (Tôi tự đạp xe đến phòng học.)', answers: ['我骑自行车去教室。', '我骑车去教室。'], hint: 'Động từ của xe đạp' },
        { q: '~~坐地铁要四十分。~~ (Đi tàu điện ngầm mất 40 phút.)', answers: ['坐地铁要四十分钟。'], hint: 'Khoảng thời gian' },
        { q: '~~我吃饭先，再学习。~~ (Tôi ăn trước, rồi học.)', answers: ['我先吃饭，再学习。'], hint: 'Vị trí của 先' },
        { q: '~~坐飞机要二个小时。~~ (Đi máy bay mất hai tiếng.)', answers: ['坐飞机要两个小时。', '坐飞机要两小时。'], hint: 'Số 2 trước 个' },
        { q: '~~我去回家。~~ (Tôi về nhà.)', answers: ['我回家。'], hint: '回 đã có nghĩa "đi về"' },
        { q: '~~我去买书书店。~~ (Tôi đi hiệu sách mua sách.)', answers: ['我去书店买书。'], hint: 'Nơi đến trước, việc làm sau' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Thứ Bảy của Lan',
      intro: 'Lan viết cho em gái kể kế hoạch thứ Bảy. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{妹妹|mèimei}，{你|nǐ}{好|hǎo}！{明天|míngtiān}{是|shì}{星期六|xīngqīliù}，{我|wǒ}{不|bú}{上课|shàngkè}，{我|wǒ}{想|xiǎng}{去|qù}{天安门|Tiān\'ānmén}{玩儿|wánr}。{从|cóng}{我|wǒ}{的|de}{学校|xuéxiào}{到|dào}{天安门|Tiān\'ānmén}{不|bù}{远|yuǎn}，{坐|zuò}{地铁|dìtiě}{要|yào}{四十|sìshí}{分钟|fēnzhōng}，{票|piào}{是|shì}{四|sì}{块|kuài}。' },
        { label: 'B', text: '{我|wǒ}{八|bā}{点|diǎn}{走|zǒu}。{我|wǒ}{先|xiān}{走路|zǒulù}{去|qù}{地铁站|dìtiězhàn}，{再|zài}{坐|zuò}{地铁|dìtiě}。{中午|zhōngwǔ}{我|wǒ}{在|zài}{天安门|Tiān\'ānmén}{旁边|pángbiān}{的|de}{饭馆|fànguǎn}{吃饭|chīfàn}。{下午|xiàwǔ}{我|wǒ}{去|qù}{书店|shūdiàn}{买|mǎi}{书|shū}，{我|wǒ}{想|xiǎng}{买|mǎi}{一|yì}{本|běn}{很|hěn}{新|xīn}{的|de}{书|shū}。' },
        { label: 'C', text: '{晚上|wǎnshang}{六|liù}{点|diǎn}{我|wǒ}{坐|zuò}{公交车|gōngjiāochē}{回|huí}{宿舍|sùshè}。{公交车|gōngjiāochē}{很|hěn}{慢|màn}，{要|yào}{一|yí}{个|ge}{小时|xiǎoshí}，{我|wǒ}{七|qī}{点|diǎn}{到|dào}。{妹妹|mèimei}，{你|nǐ}{想|xiǎng}{来|lái}{北京|Běijīng}{吗|ma}？{从|cóng}{河内|Hénèi}{到|dào}{北京|Běijīng}{坐|zuò}{飞机|fēijī}{要|yào}{四|sì}{个|ge}{小时|xiǎoshí}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b11-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('从学校到天安门坐地铁要多长时间？', ['四个小时', '一个小时', '四十分钟'], 2, 'Đoạn A: 坐地铁要四十分钟. 四个小时 là đi máy bay từ Hà Nội; 一个小时 là xe buýt lúc về.'),
        m('兰兰怎么去地铁站？', ['走路去', '坐公交车去', '打车去'], 0, 'Đoạn B: 我先走路去地铁站，再坐地铁.'),
        m('下午兰兰去哪儿？', ['饭馆', '书店', '宿舍'], 1, 'Đoạn B: 下午我去书店买书. 饭馆 là buổi trưa, 宿舍 là buổi tối.'),
        m('兰兰几点到宿舍？', ['七点', '六点', '八点'], 0, 'Đoạn C: sáu giờ lên xe, mất một tiếng, bảy giờ đến. 八点 là giờ đi buổi sáng.'),
        m('Câu nào **đúng** với bài đọc?', ['Thiên An Môn rất xa trường.', 'Lan ăn trưa ở ký túc xá.', 'Lan về bằng xe buýt.'], 2, 'Đoạn C: 坐公交车回宿舍. Đoạn A nói 不远; đoạn B nói ăn trưa ở quán cạnh Thiên An Môn.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 11',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 11', 'Sang Bài 12 (học và làm). Gọi 📞 CuongMini kể đường đi học của bạn trong 30 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "坐, 骑, 开, 走 — chọn chữ nào?" và bảng "Mốc giờ hay khoảng thời gian?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② (phương tiện trước 去) và ④ (先, 再 trước động từ), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_11: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
