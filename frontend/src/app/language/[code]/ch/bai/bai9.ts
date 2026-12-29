/**
 * Bài 9 — HSK 1 · 我想喝茶: ăn uống, gọi món, 想, 还是 / 或者, 杯/碗/瓶, 都 (khoá CH).
 *
 * Phạm vi: từ Bài 1–8 + đồ ăn (米饭, 面条儿, 包子, 鸡蛋, 肉, 菜, 面包), đồ uống (茶, 水, 牛奶, 杯子),
 * 想, 喝, 请 (mời), 饿, 渴, 好吃, 来 (gọi món), 杯, 还是, 都, 还 hái.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 咖啡, 好喝, 碗, 瓶, 或者. 碗 vẫn dạy kỹ vì có trong tên bài.
 * Chưa dùng 在/哪儿/这儿 (Bài 10), 会/喜欢/可以 (Bài 13), 了 việc đã xong (Bài 15). 可以 xuất hiện một lần, có chú nghĩa.
 *
 * Quy ước pinyin như Bài 0–8: 3+3 ghi theo từ điển (我想 wǒ xiǎng, 给我 gěi wǒ); 不 và 一 ghi theo cách đọc
 * (不想 bù xiǎng, 不要 bú yào, 不饿 bú è, 一杯 yì bēi, 一碗 yì wǎn, 一瓶 yì píng, 一个 yí ge).
 * 还是 ghi háishi (chữ sau nhẹ); ô pinyin nhận cả háishì.
 *
 * Nhân vật như Bài 8. Sự thật mới chốt ở Bài 9:
 * - Quán bà chủ: mì 15 tệ/bát, cơm 2 tệ/bát, món rau 18 tệ, bánh bao 2 tệ/cái, trà 3 tệ/cốc.
 * - Anna không ăn sáng, không ăn thịt; Lan uống trà, không uống cà phê; Đại Vĩ hay uống cà phê hoặc sữa buổi sáng.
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
  id: 'b9-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 我想喝茶 — Gọi món, mời nước, chuyện ăn sáng',
  goal: 'Nói mình muốn ăn gì, uống gì, hỏi bạn chọn món này hay món kia, gọi món theo bát, cốc, cái, và khen ngon một cách tự nhiên.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 9 học gì',
      items: [
        'Nói mong muốn: **想** xiǎng + động từ: **我想喝茶。 Wǒ xiǎng hē chá.** (Tôi muốn uống trà.) Không muốn: **我不想喝咖啡。 Wǒ bù xiǎng hē kāfēi.**',
        'Hỏi chọn một trong hai: **还是** háishi: **你想喝茶还是喝水？ Nǐ xiǎng hē chá háishi hē shuǐ?** (Bạn muốn uống trà **hay** uống nước?) Câu này **không thêm 吗**.',
        'Nói "hoặc" trong câu kể thì dùng **或者** huòzhě: **我早上喝牛奶或者咖啡。 Wǒ zǎoshang hē niúnǎi huòzhě kāfēi.**',
        'Gọi món theo **杯** bēi (cốc), **碗** wǎn (bát): **一杯茶 yì bēi chá**, **两碗米饭 liǎng wǎn mǐfàn**. Khen: **真好吃！ Zhēn hǎochī!** (ăn), **真好喝！ Zhēn hǎohē!** (uống).',
        '**都** dōu = đều: **我们都喝茶。 Wǒmen dōu hē chá.** 都 đứng **sau** chủ ngữ, **trước** động từ.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 9 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Ở quán của bà chủ', 'Gọi đồ ăn, đồ uống cho cả nhóm, nghe tổng tiền', '我想吃面条儿。来三杯茶。'],
        ['2. Ở nhà Vương Minh', 'Mời khách uống nước, hỏi khách chọn món nào', '你想喝茶还是喝咖啡？'],
        ['3. Giờ ra chơi', 'Nói mình đói, hỏi nhân bánh, từ chối món không muốn ăn', '我很饿。我不想吃肉。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Khi nghe, thử ghi ra giấy **ai gọi món gì**. Đó đúng là việc bạn phải làm khi đi ăn với bạn bè.',
    },
    { t: 'h', text: 'Tình huống 1 — Ba người gọi món ở quán của bà chủ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mười hai giờ trưa, Lan, Anna và Đại Vĩ vừa tan học, vào quán gần trường. Quán đông, bà chủ cầm sổ ra tận bàn hỏi từng người. Một bát mì 15 tệ, một bát cơm 2 tệ, một đĩa rau xào 18 tệ, bánh bao 2 tệ một cái, trà 3 tệ một cốc.',
    },
    {
      t: 'dialogue',
      title: '你们想吃什么？— Các cháu muốn ăn gì?',
      lines: [
        { who: '老板 Bà chủ quầy', role: 'c', text: '{你们|nǐmen}{好|hǎo}！{你们|nǐmen}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Nǐmen hǎo! Nǐmen xiǎng chī shénme?', vi: 'Chào các cháu! Các cháu muốn ăn gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{老板|lǎobǎn}，{我|wǒ}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。{安娜|Ānnà}，{你|nǐ}{呢|ne}？', ro: 'Lǎobǎn, wǒ xiǎng chī miàntiáor. Ānnà, nǐ ne?', vi: 'Cô ơi, cháu muốn ăn mì. Anna, còn bạn?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}，{我|wǒ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{和|hé}{菜|cài}。', ro: 'Wǒ bù xiǎng chī miàntiáor, wǒ xiǎng chī mǐfàn hé cài.', vi: 'Mình không muốn ăn mì, mình muốn ăn cơm với rau xào.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{很|hěn}{饿|è}！{我|wǒ}{要|yào}{五|wǔ}{个|ge}{包子|bāozi}。', ro: 'Wǒ hěn è! Wǒ yào wǔ ge bāozi.', vi: 'Mình đói lắm! Cho cháu năm cái bánh bao.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{好|hǎo}。{你们|nǐmen}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{水|shuǐ}？', ro: 'Hǎo. Nǐmen xiǎng hē chá háishi hē shuǐ?', vi: 'Được. Các cháu muốn uống trà hay uống nước?' },
        { who: '兰兰 Lan', role: 'a', text: '{我们|wǒmen}{都|dōu}{喝|hē}{茶|chá}。{来|lái}{三|sān}{杯|bēi}{茶|chá}，{谢谢|xièxie}。', ro: 'Wǒmen dōu hē chá. Lái sān bēi chá, xièxie.', vi: 'Bọn cháu đều uống trà. Cho ba cốc trà ạ, cảm ơn cô.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{一|yì}{碗|wǎn}{面条儿|miàntiáor}，{一|yì}{碗|wǎn}{米饭|mǐfàn}，{一|yí}{个|ge}{菜|cài}，{五|wǔ}{个|ge}{包子|bāozi}，{三|sān}{杯|bēi}{茶|chá}。{还|hái}{要|yào}{什么|shénme}？', ro: 'Yì wǎn miàntiáor, yì wǎn mǐfàn, yí ge cài, wǔ ge bāozi, sān bēi chá. Hái yào shénme?', vi: 'Một bát mì, một bát cơm, một đĩa rau, năm bánh bao, ba cốc trà. Còn lấy gì nữa không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{不|bú}{要|yào}{了|le}。{一共|yígòng}{多少钱|duōshao qián}？', ro: 'Bú yào le. Yígòng duōshao qián?', vi: 'Không ạ. Tổng cộng bao nhiêu tiền ạ?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{一共|yígòng}{五十四|wǔshísì}{块|kuài}。', ro: 'Yígòng wǔshísì kuài.', vi: 'Tổng cộng 54 tệ.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{给|gěi}{您|nín}{六十|liùshí}{块|kuài}。{老板|lǎobǎn}，{您|nín}{的|de}{包子|bāozi}{真|zhēn}{好吃|hǎochī}！', ro: 'Gěi nín liùshí kuài. Lǎobǎn, nín de bāozi zhēn hǎochī!', vi: 'Gửi cô 60 tệ. Cô ơi, bánh bao của cô ngon thật!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**你们想吃什么？ Nǐmen xiǎng chī shénme?** Trật tự giống hệt tiếng Việt: "các cháu | muốn | ăn | gì". Đã có 什么 thì không thêm 吗.',
        '**茶还是水 chá háishi shuǐ** là câu hỏi chọn một trong hai. Bà chủ lặp lại động từ: 喝茶还是喝水; nói gọn 喝茶还是水 cũng được.',
        '**来三杯茶 lái sān bēi chá**: 来 bình thường là "đến", nhưng khi gọi món nghĩa là "cho tôi…". Rất hay nghe ở quán ăn.',
        '**都** đứng sau 我们, trước 喝: 我们都喝茶 wǒmen dōu hē chá. Không nói ~~都我们喝茶~~.',
        'Bà chủ hỏi **还要什么？ Hái yào shénme?** 还 đọc **hái** = "còn, nữa". Trong 还是 cũng là chữ này.',
        '**菜** cài vừa là "rau", vừa là "món ăn". 一个菜 yí ge cài là "một món", dùng 个.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你们|nǐmen}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Nǐmen xiǎng chī shénme?', vi: 'Các bạn muốn ăn gì?' },
        { en: '{我|wǒ}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。', ro: 'Wǒ xiǎng chī miàntiáor.', vi: 'Tôi muốn ăn mì.' },
        { en: '{你们|nǐmen}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{水|shuǐ}？', ro: 'Nǐmen xiǎng hē chá háishi hē shuǐ?', vi: 'Các bạn muốn uống trà hay uống nước?' },
        { en: '{我们|wǒmen}{都|dōu}{喝|hē}{茶|chá}。', ro: 'Wǒmen dōu hē chá.', vi: 'Chúng tôi đều uống trà.' },
        { en: '{来|lái}{三|sān}{杯|bēi}{茶|chá}。', ro: 'Lái sān bēi chá.', vi: 'Cho ba cốc trà.' },
        { en: '{真|zhēn}{好吃|hǎochī}！', ro: 'Zhēn hǎochī!', vi: 'Ngon thật!' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Làm khách ở nhà Vương Minh' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng Chủ nhật, Lan và Đại Vĩ đến nhà Vương Minh chơi. Người Trung Quốc có khách thì việc đầu tiên là mời nước. Mẹ Vương Minh có loại trà ngon để dành đãi khách.',
    },
    {
      t: 'dialogue',
      title: '你想喝茶还是喝咖啡？— Bạn muốn uống trà hay cà phê?',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{欢迎|huānyíng}{你们|nǐmen}{来|lái}{我|wǒ}{家|jiā}！{你们|nǐmen}{渴|kě}{吗|ma}？{想|xiǎng}{喝|hē}{什么|shénme}？', ro: 'Huānyíng nǐmen lái wǒ jiā! Nǐmen kě ma? Xiǎng hē shénme?', vi: 'Chào mừng các bạn đến nhà mình! Các bạn khát không? Muốn uống gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{很|hěn}{渴|kě}。{你|nǐ}{家|jiā}{有|yǒu}{什么|shénme}？', ro: 'Wǒ hěn kě. Nǐ jiā yǒu shénme?', vi: 'Mình khát lắm. Nhà bạn có gì?' },
        { who: '王明 Vương Minh', role: 'b', text: '{有|yǒu}{茶|chá}、{牛奶|niúnǎi}{和|hé}{咖啡|kāfēi}。{你|nǐ}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Yǒu chá, niúnǎi hé kāfēi. Nǐ xiǎng hē chá háishi hē kāfēi?', vi: 'Có trà, sữa và cà phê. Bạn muốn uống trà hay cà phê?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{想|xiǎng}{喝|hē}{茶|chá}，{不|bù}{想|xiǎng}{喝|hē}{咖啡|kāfēi}。', ro: 'Wǒ xiǎng hē chá, bù xiǎng hē kāfēi.', vi: 'Mình muốn uống trà, không muốn uống cà phê.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{要|yào}{一|yì}{杯|bēi}{咖啡|kāfēi}。{我|wǒ}{早上|zǎoshang}{常常|chángcháng}{喝|hē}{咖啡|kāfēi}{或者|huòzhě}{牛奶|niúnǎi}。', ro: 'Wǒ yào yì bēi kāfēi. Wǒ zǎoshang chángcháng hē kāfēi huòzhě niúnǎi.', vi: 'Cho mình một cốc cà phê. Buổi sáng mình hay uống cà phê hoặc sữa.' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}。{兰兰|Lánlan}，{请|qǐng}{喝|hē}{茶|chá}！{这|zhè}{是|shì}{我|wǒ}{妈妈|māma}{的|de}{茶|chá}。', ro: 'Hǎo. Lánlan, qǐng hē chá! Zhè shì wǒ māma de chá.', vi: 'Được. Lan ơi, mời bạn uống trà! Đây là trà của mẹ mình.' },
        { who: '兰兰 Lan', role: 'a', text: '{谢谢|xièxie}！{这|zhè}{杯|bēi}{茶|chá}{真|zhēn}{好喝|hǎohē}！', ro: 'Xièxie! Zhè bēi chá zhēn hǎohē!', vi: 'Cảm ơn bạn! Cốc trà này ngon thật!' },
        { who: '王明 Vương Minh', role: 'b', text: '{你们|nǐmen}{想|xiǎng}{吃|chī}{水果|shuǐguǒ}{还是|háishi}{面包|miànbāo}？', ro: 'Nǐmen xiǎng chī shuǐguǒ háishi miànbāo?', vi: 'Các bạn muốn ăn hoa quả hay bánh mì?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我们|wǒmen}{都|dōu}{想|xiǎng}{吃|chī}{水果|shuǐguǒ}。{谢谢|xièxie}{你|nǐ}！', ro: 'Wǒmen dōu xiǎng chī shuǐguǒ. Xièxie nǐ!', vi: 'Bọn mình đều muốn ăn hoa quả. Cảm ơn bạn!' },
        { who: '王明 Vương Minh', role: 'b', text: '{不客气|bú kèqi}。{这些|zhèxiē}{苹果|píngguǒ}{很|hěn}{好吃|hǎochī}，{请|qǐng}{吃|chī}！', ro: 'Bú kèqi. Zhèxiē píngguǒ hěn hǎochī, qǐng chī!', vi: 'Đừng khách sáo. Mấy quả táo này ngon lắm, mời các bạn!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**还是 và 或者 đều dịch là "hoặc/hay"**. Trong câu **hỏi chọn** dùng 还是 (茶还是咖啡？ Chá háishi kāfēi?); trong câu **kể** dùng 或者 (咖啡或者牛奶 kāfēi huòzhě niúnǎi).',
        '**请喝茶！ Qǐng hē chá!** = mời bạn uống trà. **请** + động từ là lời mời lịch sự.',
        '**好喝 ≠ 好吃**: đồ uống khen 好喝, đồ ăn khen 好吃. Tiếng Việt dùng chung một chữ "ngon" nên dễ lẫn.',
        '**这杯茶 zhè bēi chá** = "cốc trà này": 这 + lượng từ + danh từ, đúng mẫu Bài 8.',
        'Kể ba thứ: dùng dấu **、** (dấu ngắt liệt kê) giữa hai thứ đầu, **和** trước thứ cuối: 茶、牛奶和咖啡 chá, niúnǎi hé kāfēi.',
        '**你家有什么？ Nǐ jiā yǒu shénme?** 家 đi thẳng sau 你, không cần 的 (Bài 4).',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Nǐ xiǎng hē chá háishi hē kāfēi?', vi: 'Bạn muốn uống trà hay cà phê?' },
        { en: '{我|wǒ}{不|bù}{想|xiǎng}{喝|hē}{咖啡|kāfēi}。', ro: 'Wǒ bù xiǎng hē kāfēi.', vi: 'Tôi không muốn uống cà phê.' },
        { en: '{请|qǐng}{喝|hē}{茶|chá}！', ro: 'Qǐng hē chá!', vi: 'Mời bạn uống trà!' },
        { en: '{这|zhè}{杯|bēi}{茶|chá}{真|zhēn}{好喝|hǎohē}！', ro: 'Zhè bēi chá zhēn hǎohē!', vi: 'Cốc trà này ngon thật!' },
        { en: '{我|wǒ}{早上|zǎoshang}{喝|hē}{咖啡|kāfēi}{或者|huòzhě}{牛奶|niúnǎi}。', ro: 'Wǒ zǎoshang hē kāfēi huòzhě niúnǎi.', vi: 'Buổi sáng tôi uống cà phê hoặc sữa.' },
        { en: '{我们|wǒmen}{都|dōu}{想|xiǎng}{吃|chī}{水果|shuǐguǒ}。', ro: 'Wǒmen dōu xiǎng chī shuǐguǒ.', vi: 'Chúng tôi đều muốn ăn hoa quả.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Giờ ra chơi: Anna chưa ăn sáng' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mười giờ sáng thứ Ba, giờ ra chơi. Cô Lý thấy Anna ngồi mệt mỏi, hỏi ra mới biết Anna không ăn sáng. Trên bàn cô có hai cái bánh bao: một cái nhân thịt, một cái nhân rau.',
    },
    {
      t: 'dialogue',
      title: '你想吃包子吗？— Em có muốn ăn bánh bao không?',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{安娜|Ānnà}，{你|nǐ}{早饭|zǎofàn}{吃|chī}{什么|shénme}？', ro: 'Ānnà, nǐ zǎofàn chī shénme?', vi: 'Anna, bữa sáng em ăn gì?' },
        { who: '安娜 Anna', role: 'c', text: '{老师|lǎoshī}，{我|wǒ}{不|bù}{吃|chī}{早饭|zǎofàn}。{我|wǒ}{现在|xiànzài}{很|hěn}{饿|è}。', ro: 'Lǎoshī, wǒ bù chī zǎofàn. Wǒ xiànzài hěn è.', vi: 'Thưa cô, em không ăn sáng ạ. Bây giờ em đói lắm.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不|bù}{吃|chī}{早饭|zǎofàn}{不|bù}{好|hǎo}。{我|wǒ}{有|yǒu}{两|liǎng}{个|ge}{包子|bāozi}，{你|nǐ}{想|xiǎng}{吃|chī}{吗|ma}？', ro: 'Bù chī zǎofàn bù hǎo. Wǒ yǒu liǎng ge bāozi, nǐ xiǎng chī ma?', vi: 'Không ăn sáng là không tốt. Cô có hai cái bánh bao, em có muốn ăn không?' },
        { who: '安娜 Anna', role: 'c', text: '{谢谢|xièxie}{老师|lǎoshī}！{这|zhè}{是|shì}{肉|ròu}{包子|bāozi}{还是|háishi}{菜|cài}{包子|bāozi}？', ro: 'Xièxie lǎoshī! Zhè shì ròu bāozi háishi cài bāozi?', vi: 'Em cảm ơn cô! Đây là bánh bao thịt hay bánh bao rau ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{这|zhè}{个|ge}{是|shì}{肉|ròu}{包子|bāozi}，{那|nà}{个|ge}{是|shì}{菜|cài}{包子|bāozi}。', ro: 'Zhè ge shì ròu bāozi, nà ge shì cài bāozi.', vi: 'Cái này là bánh bao thịt, cái kia là bánh bao rau.' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}，{我|wǒ}{想|xiǎng}{吃|chī}{菜|cài}{包子|bāozi}。', ro: 'Wǒ bù xiǎng chī ròu, wǒ xiǎng chī cài bāozi.', vi: 'Em không muốn ăn thịt, em muốn ăn bánh bao rau ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{给|gěi}{你|nǐ}。{中午|zhōngwǔ}{你们|nǐmen}{都|dōu}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}{吗|ma}？', ro: 'Gěi nǐ. Zhōngwǔ nǐmen dōu qù fànguǎn chīfàn ma?', vi: 'Của em đây. Buổi trưa các em đều đi quán ăn cơm à?' },
        { who: '安娜 Anna', role: 'c', text: '{兰兰|Lánlan}{和|hé}{大伟|Dàwěi}{都|dōu}{去|qù}，{王明|Wáng Míng}{不|bú}{去|qù}，{他|tā}{回家|huíjiā}{吃饭|chīfàn}。', ro: 'Lánlan hé Dàwěi dōu qù, Wáng Míng bú qù, tā huíjiā chīfàn.', vi: 'Lan và Đại Vĩ đều đi ạ, Vương Minh không đi, bạn ấy về nhà ăn.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你|nǐ}{也|yě}{去|qù}{吗|ma}？{想|xiǎng}{吃|chī}{米饭|mǐfàn}{还是|háishi}{面条儿|miàntiáor}？', ro: 'Nǐ yě qù ma? Xiǎng chī mǐfàn háishi miàntiáor?', vi: 'Em cũng đi à? Muốn ăn cơm hay ăn mì?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{也|yě}{去|qù}，{我|wǒ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{和|hé}{鸡蛋|jīdàn}。', ro: 'Wǒ yě qù, wǒ xiǎng chī mǐfàn hé jīdàn.', vi: 'Em cũng đi ạ, em muốn ăn cơm với trứng.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**你想吃吗？ Nǐ xiǎng chī ma?** Câu hỏi có/không thì dùng 吗. Câu có **还是** thì bỏ 吗. Hai kiểu hỏi không trộn vào nhau.',
        '**肉包子 ròu bāozi**, **菜包子 cài bāozi**: tên nhân đứng trước 包子, không cần 的. Tiếng Việt ngược lại: "bánh bao **thịt**".',
        '**不吃早饭不好 bù chī zǎofàn bù hǎo**: cả cụm "không ăn sáng" làm chủ ngữ. 不 thứ hai phủ định 好.',
        '**我不想吃肉 wǒ bù xiǎng chī ròu** là "không muốn ăn thịt (lúc này)". 我不吃肉 wǒ bù chī ròu là "tôi không ăn thịt" (thói quen).',
        '**也** (cũng) và **都** (đều) đều đứng trước động từ. Dùng cả hai thì 也 trước 都: 他们也都去 tāmen yě dōu qù.',
        'Đưa đồ cho người khác, nói **给你 gěi nǐ** (của bạn đây); với người lớn: 给您 gěi nín.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我|wǒ}{现在|xiànzài}{很|hěn}{饿|è}。', ro: 'Wǒ xiànzài hěn è.', vi: 'Bây giờ tôi rất đói.' },
        { en: '{这|zhè}{是|shì}{肉|ròu}{包子|bāozi}{还是|háishi}{菜|cài}{包子|bāozi}？', ro: 'Zhè shì ròu bāozi háishi cài bāozi?', vi: 'Đây là bánh bao thịt hay bánh bao rau?' },
        { en: '{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}。', ro: 'Wǒ bù xiǎng chī ròu.', vi: 'Tôi không muốn ăn thịt.' },
        { en: '{兰兰|Lánlan}{和|hé}{大伟|Dàwěi}{都|dōu}{去|qù}。', ro: 'Lánlan hé Dàwěi dōu qù.', vi: 'Lan và Đại Vĩ đều đi.' },
        { en: '{我|wǒ}{也|yě}{去|qù}。', ro: 'Wǒ yě qù.', vi: 'Tôi cũng đi.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: hỏi thăm bằng chuyện ăn, mời nước và chuyện trả tiền' },
    {
      t: 'p',
      text: 'Người Trung Quốc hay hỏi thăm nhau bằng câu **吃了吗？** (chī le ma — ăn cơm chưa?, 了 học kỹ ở Bài 15). Với người Việt thì quá quen: ta cũng chào nhau "ăn cơm chưa?". Đây là lời hỏi thăm, không nhất thiết là lời mời.',
    },
    {
      t: 'p',
      text: 'Ở nhiều nơi, khách ngồi xuống là được rót **nước nóng** hoặc **trà nóng**, kể cả mùa hè. Nếu muốn nước lạnh, bạn phải nói rõ. Đi ăn cùng nhau, mọi người thường gọi nhiều món đặt giữa bàn rồi ăn chung, giống mâm cơm nhà mình.',
    },
    {
      t: 'table',
      caption: 'Gọi món ở quán nhỏ: bốn câu là đủ dùng',
      head: ['Việc bạn cần', 'Câu nói', 'Nghĩa'],
      rows: [
        ['Gọi người bán', '老板，你好！', 'Cô/chú chủ quán ơi!'],
        ['Gọi món', '来一碗面条儿。', 'Cho một bát mì.'],
        ['Hỏi món đó có không', '有包子吗？', 'Có bánh bao không ạ?'],
        ['Trả tiền', '一共多少钱？', 'Tổng cộng bao nhiêu tiền?'],
      ],
    },
    {
      t: 'note',
      title: 'Ăn uống ở Trung Quốc nên biết',
      items: [
        'Bữa sáng quen thuộc có **包子** (bánh bao), **鸡蛋** (trứng), mì và sữa đậu nành. Quán sáng thường mở rất sớm và bán hết trước 9–10 giờ.',
        'Miền Bắc ăn nhiều **mì, bánh bao**; miền Nam ăn nhiều **cơm**. Đây là xu hướng chung, không phải ai cũng vậy.',
        'Nhiều quán để mã trên bàn cho khách tự quét và chọn món. Nhận được mặt chữ 饭, 面, 肉, 菜, 茶 là bạn đã đọc được một phần thực đơn.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b9-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 9 — 27 từ mới + 9 từ ôn: đồ ăn, đồ uống, muốn và chọn',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 27 từ mới (cùng 9 từ ôn) để gọi món, mời nước, nói đói khát và khen ngon.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Đồ ăn**: 米饭 (cơm) · 面条儿 (mì) · 包子 (bánh bao) · 肉 (thịt) · 菜 (rau, món) · 鸡蛋 (trứng) · 面包 (bánh mì).',
        '**Đồ uống**: 茶 (trà) · 水 (nước) · 牛奶 (sữa) · 咖啡 (cà phê).',
        '**Muốn và chọn**: 想 (muốn) · 还是 (hay, trong câu hỏi) · 或者 (hoặc, trong câu kể) · 都 (đều).',
        'Âm Hán Việt giúp nhớ: 茶 TRÀ · 水 THUỶ · 肉 NHỤC · 菜 THÁI · 杯 BÔI · 想 TƯỞNG · 请 THỈNH.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Đồ ăn (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{米饭|mǐfàn}', pos: 'danh từ', ipa: 'mǐfàn', vi: 'cơm (gạo nấu chín)', ex: '{我|wǒ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}。', exRo: 'Wǒ xiǎng chī mǐfàn.', exVi: 'Tôi muốn ăn cơm.', more: 'Hán Việt: **MỄ PHẠN**. 米 = gạo, 饭 = cơm, bữa ăn. 吃饭 là "ăn cơm, dùng bữa" nói chung; 吃米饭 là ăn đúng món cơm.' },
        { w: '{面条儿|miàntiáor}', pos: 'danh từ', ipa: 'miàntiáor', vi: 'mì sợi', ex: '{来|lái}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', exRo: 'Lái yì wǎn miàntiáor.', exVi: 'Cho một bát mì.', more: 'Hán Việt: DIỆN ĐIỀU + 儿. Đọc liền: miàntiáor. Chữ 面 ở đây là bột mì; trong 见面 (Bài 6) nó là "mặt".' },
        { w: '{包子|bāozi}', pos: 'danh từ', ipa: 'bāozi', vi: 'bánh bao', ex: '{我|wǒ}{要|yào}{两|liǎng}{个|ge}{包子|bāozi}。', exRo: 'Wǒ yào liǎng ge bāozi.', exVi: 'Tôi lấy hai cái bánh bao.', more: 'Hán Việt: **BAO TỬ**. Đếm bằng 个. Bánh bao có nhân; bánh không nhân là 馒头 (từ mở rộng).' },
        { w: '{鸡蛋|jīdàn}', pos: 'danh từ', ipa: 'jīdàn', vi: 'trứng gà', ex: '{我|wǒ}{早饭|zǎofàn}{吃|chī}{鸡蛋|jīdàn}。', exRo: 'Wǒ zǎofàn chī jīdàn.', exVi: 'Bữa sáng tôi ăn trứng.', more: 'Hán Việt: KÊ ĐẢN = 鸡 (gà) + 蛋 (trứng). Đếm bằng 个.' },
        { w: '{肉|ròu}', pos: 'danh từ', ipa: 'ròu', vi: 'thịt', ex: '{她|tā}{不|bù}{吃|chī}{肉|ròu}。', exRo: 'Tā bù chī ròu.', exVi: 'Cô ấy không ăn thịt.', more: 'Hán Việt: **NHỤC**. Nói riêng 肉 trên thực đơn, nhiều nơi hiểu là thịt lợn.' },
        { w: '{菜|cài}', pos: 'danh từ', ipa: 'cài', vi: 'rau; món ăn', ex: '{这|zhè}{个|ge}{菜|cài}{很|hěn}{好吃|hǎochī}。', exRo: 'Zhè ge cài hěn hǎochī.', exVi: 'Món này ngon.', more: 'Hán Việt: **THÁI**. "Món Việt" là 越南菜 Yuènán cài, "món Trung" là 中国菜 Zhōngguó cài.' },
        { w: '{面包|miànbāo}', pos: 'danh từ', ipa: 'miànbāo', vi: 'bánh mì', ex: '{我|wǒ}{买|mǎi}{一|yí}{个|ge}{面包|miànbāo}。', exRo: 'Wǒ mǎi yí ge miànbāo.', exVi: 'Tôi mua một cái bánh mì.', more: 'Hán Việt: DIỆN BAO. 面包 là bánh mì nướng; đừng lẫn với 包子 (bánh bao hấp).' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Đồ uống (5 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{茶|chá}', pos: 'danh từ', ipa: 'chá', vi: 'trà, chè', ex: '{请|qǐng}{喝|hē}{茶|chá}！', exRo: 'Qǐng hē chá!', exVi: 'Mời uống trà!', more: 'Hán Việt: **TRÀ**. Đi với 杯: 一杯茶 yì bēi chá.' },
        { w: '{水|shuǐ}', pos: 'danh từ', ipa: 'shuǐ', vi: 'nước', ex: '{我|wǒ}{想|xiǎng}{喝|hē}{水|shuǐ}。', exRo: 'Wǒ xiǎng hē shuǐ.', exVi: 'Tôi muốn uống nước.', more: 'Hán Việt: **THUỶ**. "Nước nóng" là 热水 rè shuǐ. 水果 (hoa quả) cũng có chữ này.' },
        { w: '{牛奶|niúnǎi}', pos: 'danh từ', ipa: 'niúnǎi', vi: 'sữa bò', ex: '{他|tā}{早上|zǎoshang}{喝|hē}{牛奶|niúnǎi}。', exRo: 'Tā zǎoshang hē niúnǎi.', exVi: 'Buổi sáng anh ấy uống sữa.', more: 'Hán Việt: **NGƯU NÃI** = 牛 (bò) + 奶 (sữa).' },
        { w: '{咖啡|kāfēi}', pos: 'danh từ', ipa: 'kāfēi', vi: 'cà phê (từ mở rộng)', ex: '{我|wǒ}{不|bù}{想|xiǎng}{喝|hē}{咖啡|kāfēi}。', exRo: 'Wǒ bù xiǎng hē kāfēi.', exVi: 'Tôi không muốn uống cà phê.', more: 'Từ phiên âm, nghe là đoán được. Hai chữ đều có bộ 口 (miệng) và đều đọc thanh 1.' },
        { w: '{杯子|bēizi}', pos: 'danh từ', ipa: 'bēizi', vi: 'cái cốc, cái chén', ex: '{这|zhè}{个|ge}{杯子|bēizi}{多少钱|duōshao qián}？', exRo: 'Zhè ge bēizi duōshao qián?', exVi: 'Cái cốc này bao nhiêu tiền?', more: '杯子 là **đồ vật** (cái cốc), đếm bằng 个. Còn 杯 là **lượng từ** (một cốc gì đó).' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Động từ và tính từ (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{想|xiǎng}', pos: 'động từ', ipa: 'xiǎng', vi: 'muốn (làm gì); nhớ (ai); nghĩ', ex: '{我|wǒ}{想|xiǎng}{吃|chī}{包子|bāozi}。', exRo: 'Wǒ xiǎng chī bāozi.', exVi: 'Tôi muốn ăn bánh bao.', more: 'Hán Việt: **TƯỞNG** (tưởng nhớ). 想 + động từ = muốn; 想 + người = nhớ: 我想妈妈 wǒ xiǎng māma (tôi nhớ mẹ).' },
        { w: '{喝|hē}', pos: 'động từ', ipa: 'hē', vi: 'uống', ex: '{你|nǐ}{喝|hē}{什么|shénme}？', exRo: 'Nǐ hē shénme?', exVi: 'Bạn uống gì?', more: 'Hán Việt: HÁT (ít gặp trong tiếng Việt). Bộ **口** (miệng). Trà, sữa, canh đều dùng 喝.' },
        { w: '{请|qǐng}', pos: 'động từ', ipa: 'qǐng', vi: 'mời, xin mời', ex: '{请|qǐng}{吃|chī}{水果|shuǐguǒ}！', exRo: 'Qǐng chī shuǐguǒ!', exVi: 'Mời ăn hoa quả!', more: 'Hán Việt: **THỈNH**. Đã gặp trong 请问 (xin hỏi). 请 + người + động từ còn nghĩa là "mời, đãi ai".' },
        { w: '{饿|è}', pos: 'tính từ', ipa: 'è', vi: 'đói', ex: '{我|wǒ}{很|hěn}{饿|è}。', exRo: 'Wǒ hěn è.', exVi: 'Tôi đói lắm.', more: 'Hán Việt: NGẠ. Bộ 饣 (đồ ăn). Trong câu kể thường cần 很. Phủ định: 不饿 bú è (bú è).' },
        { w: '{渴|kě}', pos: 'tính từ', ipa: 'kě', vi: 'khát', ex: '{你|nǐ}{渴|kě}{吗|ma}？', exRo: 'Nǐ kě ma?', exVi: 'Bạn khát không?', more: 'Hán Việt: KHÁT. Bộ **氵** (nước), khác 喝 có bộ **口**. Khát (渴) thì cần nước, uống (喝) thì dùng miệng.' },
        { w: '{好吃|hǎochī}', pos: 'tính từ', ipa: 'hǎochī', vi: 'ngon (đồ ăn)', ex: '{这|zhè}{个|ge}{面包|miànbāo}{很|hěn}{好吃|hǎochī}。', exRo: 'Zhè ge miànbāo hěn hǎochī.', exVi: 'Cái bánh mì này ngon.', more: '好 + 吃 = dễ ăn, ngon. Phủ định: 不好吃 bù hǎochī.' },
        { w: '{好喝|hǎohē}', pos: 'tính từ', ipa: 'hǎohē', vi: 'ngon (đồ uống) (từ mở rộng)', ex: '{牛奶|niúnǎi}{很|hěn}{好喝|hǎohē}。', exRo: 'Niúnǎi hěn hǎohē.', exVi: 'Sữa ngon.', more: '好 + 喝. Cùng khuôn với 好看 (đẹp) ở Bài 8.' },
        { w: '{来|lái}', pos: 'động từ', ipa: 'lái', vi: 'đến; (khi gọi món) cho tôi…', ex: '{来|lái}{两|liǎng}{碗|wǎn}{米饭|mǐfàn}。', exRo: 'Lái liǎng wǎn mǐfàn.', exVi: 'Cho hai bát cơm.', more: 'Hán Việt: LAI. Đã gặp nghĩa "đến" ở Bài 3 và 6; nghĩa gọi món dùng ở quán ăn, nói với người bán.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Lượng từ và từ nối (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{杯|bēi}', pos: 'lượng từ', ipa: 'bēi', vi: 'cốc, tách, ly', ex: '{我|wǒ}{要|yào}{一|yì}{杯|bēi}{水|shuǐ}。', exRo: 'Wǒ yào yì bēi shuǐ.', exVi: 'Cho tôi một cốc nước.', more: 'Hán Việt: **BÔI**. 一杯 đọc yì bēi, hai cốc là 两杯.' },
        { w: '{碗|wǎn}', pos: 'lượng từ; danh từ', ipa: 'wǎn', vi: 'bát, tô (từ mở rộng)', ex: '{我|wǒ}{吃|chī}{两|liǎng}{碗|wǎn}{米饭|mǐfàn}。', exRo: 'Wǒ chī liǎng wǎn mǐfàn.', exVi: 'Tôi ăn hai bát cơm.', more: 'Hán Việt: OẢN. Vừa là lượng từ (一碗饭) vừa là cái bát (一个碗).' },
        { w: '{瓶|píng}', pos: 'lượng từ', ipa: 'píng', vi: 'chai, bình (từ mở rộng)', ex: '{我|wǒ}{买|mǎi}{一|yì}{瓶|píng}{水|shuǐ}。', exRo: 'Wǒ mǎi yì píng shuǐ.', exVi: 'Tôi mua một chai nước.', more: 'Hán Việt: **BÌNH**. Nước đóng chai, sữa chai đếm bằng 瓶.' },
        { w: '{还是|háishi}', pos: 'liên từ', ipa: 'háishi', vi: 'hay, hay là (trong câu hỏi chọn)', ex: '{你|nǐ}{去|qù}{还是|háishi}{他|tā}{去|qù}？', exRo: 'Nǐ qù háishi tā qù?', exVi: 'Bạn đi hay anh ấy đi?', more: 'Hán Việt: HOÀN THỊ. Chữ 是 đọc nhẹ. Câu có 还是 thì không thêm 吗.' },
        { w: '{或者|huòzhě}', pos: 'liên từ', ipa: 'huòzhě', vi: 'hoặc, hoặc là (từ mở rộng)', ex: '{我|wǒ}{吃|chī}{米饭|mǐfàn}{或者|huòzhě}{面条儿|miàntiáor}。', exRo: 'Wǒ chī mǐfàn huòzhě miàntiáor.', exVi: 'Tôi ăn cơm hoặc mì.', more: 'Hán Việt: HOẶC GIẢ. Dùng trong câu kể. Trong câu hỏi chọn thì dùng 还是.' },
        { w: '{都|dōu}', pos: 'phó từ', ipa: 'dōu', vi: 'đều, tất cả', ex: '{我们|wǒmen}{都|dōu}{是|shì}{学生|xuésheng}。', exRo: 'Wǒmen dōu shì xuésheng.', exVi: 'Chúng tôi đều là học sinh.', more: 'Hán Việt: ĐÔ. Đứng sau chủ ngữ, trước động từ/tính từ. 都 không đứng đầu câu trước 我们.' },
        { w: '{还|hái}', pos: 'phó từ', ipa: 'hái', vi: 'còn, nữa', ex: '{你|nǐ}{还|hái}{要|yào}{什么|shénme}？', exRo: 'Nǐ hái yào shénme?', exVi: 'Bạn còn lấy gì nữa?', more: 'Hán Việt: HOÀN. Đọc **hái**. Chữ này còn âm huán (trả lại), học sau.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (9 từ ôn)' },
    {
      t: 'p',
      text: 'Chín từ sau đã học ở Bài 4, Bài 7 và Bài 8. Ở bàn ăn bạn dùng lại chúng liên tục.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{吃|chī}', pos: 'động từ', ipa: 'chī', vi: 'ăn', ex: '{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', exRo: 'Nǐ xiǎng chī shénme?', exVi: 'Bạn muốn ăn gì?', more: 'Ôn Bài 7. Bộ 口 (miệng), giống 喝.' },
        { w: '{要|yào}', pos: 'động từ', ipa: 'yào', vi: 'lấy, muốn', ex: '{我|wǒ}{要|yào}{一|yì}{碗|wǎn}{米饭|mǐfàn}。', exRo: 'Wǒ yào yì wǎn mǐfàn.', exVi: 'Cho tôi một bát cơm.', more: 'Ôn Bài 8. Trước danh từ: 要; muốn làm gì: 想 (nhẹ) hoặc 要 (chắc chắn hơn).' },
        { w: '{给|gěi}', pos: 'động từ', ipa: 'gěi', vi: 'đưa, cho', ex: '{请|qǐng}{给|gěi}{我|wǒ}{一|yì}{杯|bēi}{茶|chá}。', exRo: 'Qǐng gěi wǒ yì bēi chá.', exVi: 'Làm ơn cho tôi một cốc trà.', more: 'Ôn Bài 8. 请给我… là cách gọi món lịch sự.' },
        { w: '{早饭|zǎofàn}', pos: 'danh từ', ipa: 'zǎofàn', vi: 'bữa sáng', ex: '{你|nǐ}{早饭|zǎofàn}{吃|chī}{什么|shénme}？', exRo: 'Nǐ zǎofàn chī shénme?', exVi: 'Bữa sáng bạn ăn gì?', more: 'Ôn Bài 7. 早 + 饭.' },
        { w: '{午饭|wǔfàn}', pos: 'danh từ', ipa: 'wǔfàn', vi: 'bữa trưa', ex: '{我们|wǒmen}{十二|shí\'èr}{点|diǎn}{吃|chī}{午饭|wǔfàn}。', exRo: "Wǒmen shí'èr diǎn chī wǔfàn.", exVi: 'Chúng tôi ăn trưa lúc 12 giờ.', more: 'Ôn Bài 7.' },
        { w: '{晚饭|wǎnfàn}', pos: 'danh từ', ipa: 'wǎnfàn', vi: 'bữa tối', ex: '{晚饭|wǎnfàn}{我|wǒ}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。', exRo: 'Wǎnfàn wǒ xiǎng chī miàntiáor.', exVi: 'Bữa tối tôi muốn ăn mì.', more: 'Ôn Bài 7.' },
        { w: '{水果|shuǐguǒ}', pos: 'danh từ', ipa: 'shuǐguǒ', vi: 'hoa quả', ex: '{水果|shuǐguǒ}{很|hěn}{好吃|hǎochī}。', exRo: 'Shuǐguǒ hěn hǎochī.', exVi: 'Hoa quả ngon.', more: 'Ôn Bài 8.' },
        { w: '{饭馆|fànguǎn}', pos: 'danh từ', ipa: 'fànguǎn', vi: 'quán ăn', ex: '{我们|wǒmen}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}。', exRo: 'Wǒmen qù fànguǎn chīfàn.', exVi: 'Chúng tôi đi quán ăn cơm.', more: 'Ôn Bài 4.' },
        { w: '{两|liǎng}', pos: 'số từ', ipa: 'liǎng', vi: 'hai (trước lượng từ)', ex: '{两|liǎng}{杯|bēi}{咖啡|kāfēi}。', exRo: 'Liǎng bēi kāfēi.', exVi: 'Hai cốc cà phê.', more: 'Ôn Bài 4, 5, 8: 两杯, 两碗, 两瓶, 两个.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 9 người Việt hay nhầm',
      items: [
        '**喝 ≠ 渴**: 喝 hē = uống (bộ 口); 渴 kě = khát (bộ 氵). Phần bên phải giống hệt nhau.',
        '**杯 ≠ 杯子**: gọi nước nói **一杯水 yì bēi shuǐ**; mua cái cốc nói **一个杯子 yí ge bēizi**. Không nói ~~一杯子水~~ khi mới học.',
        '**还是 ≠ 或者**: "bạn uống trà **hay** cà phê?" → 还是; "tôi uống trà **hoặc** cà phê" → 或者.',
        '**好吃 ≠ 好喝**: canh, trà, sữa thì 好喝; cơm, mì, bánh thì 好吃.',
        '**米饭 ≠ 吃饭**: 吃饭 là "ăn cơm, dùng bữa" (kể cả ăn mì). Gọi đúng món cơm thì nói 米饭.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì khi ăn uống',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你想吃什么？', '我想吃面条儿。', 'Bạn muốn ăn gì? — Tôi muốn ăn mì.'],
        ['你想喝茶还是喝水？', '我想喝水。', 'Bạn muốn uống trà hay nước? — Tôi muốn uống nước.'],
        ['你要几碗米饭？', '要两碗。', 'Bạn lấy mấy bát cơm? — Hai bát.'],
        ['你饿吗？', '我不饿，我很渴。', 'Bạn đói không? — Tôi không đói, tôi khát.'],
        ['这个菜好吃吗？', '很好吃！', 'Món này ngon không? — Ngon lắm!'],
        ['你们都去吗？', '我们都去。', 'Các bạn đều đi à? — Chúng tôi đều đi.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b9-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 9',
      items: [
        m('{喝|hē} nghĩa là gì?', ['ăn', 'khát', 'uống', 'gọi'], 2, '喝 hē (bộ 口) = uống. 吃 là ăn, 渴 kě (bộ 氵) là khát, 叫 là gọi.'),
        m('{渴|kě} nghĩa là gì?', ['khát', 'uống', 'đói', 'mệt'], 0, '渴 kě = khát. Uống là 喝, đói là 饿; "mệt" chưa học.'),
        m('{米饭|mǐfàn} là món gì?', ['mì', 'bánh bao', 'cháo', 'cơm'], 3, '米 (gạo) + 饭 (cơm). Mì là 面条儿, bánh bao là 包子; "cháo" chưa học.'),
        m('{面包|miànbāo} là món gì?', ['bánh bao', 'bánh mì', 'mì sợi', 'cơm'], 1, '面包 = bánh mì. Bánh bao là 包子 (thứ tự chữ và nghĩa đều khác), mì sợi là 面条儿.'),
        m('Lượng từ nào hợp với {茶|chá}?', ['碗', '杯', '件', '本'], 1, '一杯茶. 碗 (bát) dùng cho cơm, mì; 件 cho áo; 本 cho sách.'),
        m('Lượng từ nào hợp với {面条儿|miàntiáor}?', ['杯', '本', '口', '碗'], 3, '一碗面条儿 = một bát mì. 杯 cho đồ uống, 本 cho sách, 口 cho người trong nhà.'),
        m('Khen cốc trà ngon, nói gì?', ['真好喝！', '真好吃！', '真好看！', '真贵！'], 0, 'Đồ uống khen 好喝. 好吃 cho đồ ăn, 好看 là đẹp, 贵 là đắt.'),
        m('{都|dōu} nghĩa là gì?', ['cũng', 'còn', 'đều', 'rất'], 2, '都 dōu = đều. Cũng là 也, còn là 还, rất là 很.'),
        m('Ở quán ăn, {来|lái}{两|liǎng}{碗|wǎn}{米饭|mǐfàn} nghĩa là gì?', ['Hai bát cơm đến rồi', 'Đến ăn cơm hai lần', 'Có hai bát cơm', 'Cho hai bát cơm'], 3, '来 khi gọi món = "cho tôi…". Nghĩa "đến" không hợp vì chủ thể là người gọi món; "có" là 有.'),
        m('Từ nào chỉ **đồ vật** "cái cốc"?', ['杯', '碗', '杯子', '瓶'], 2, '杯子 là danh từ. 杯 là lượng từ (một cốc…), 碗 là bát, 瓶 là chai.'),
        m('"Hoặc" trong câu **kể** thường nói là gì?', ['还是', '或者', '和', '都'], 1, 'Câu kể dùng 或者; 还是 dùng trong câu hỏi chọn; 和 là "và", 都 là "đều".'),
        m('{我|wǒ}{想|xiǎng}{妈妈|māma} nghĩa là gì?', ['Tôi nhớ mẹ', 'Tôi muốn mẹ', 'Tôi mời mẹ', 'Tôi giống mẹ'], 0, '想 + người = nhớ. 想 chỉ là "muốn" khi đi với động từ: 我想吃. Mời là 请.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b9-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 9 — 想, 还是 và 或者, 杯/碗/瓶, gọi món với 来/请给我, 都',
  goal: 'Nói đúng "muốn / không muốn làm gì", phân biệt 想 với 要 và 还是 với 或者, đếm đồ ăn thức uống bằng lượng từ phù hợp, đặt 都 đúng chỗ.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 想 + động từ**: **我想喝茶。 Wǒ xiǎng hē chá.** Phủ định: **我不想喝茶。 Wǒ bù xiǎng hē chá.**',
        '**② A 还是 B？** (hỏi chọn, không thêm 吗) và **A 或者 B** (câu kể).',
        '**③ Số + 杯 / 碗 / 瓶 + món**: **两杯茶 liǎng bēi chá**, **一碗面条儿 yì wǎn miàntiáor**.',
        '**④ Gọi món**: **来 / 我要 / 请给我** + số + lượng từ + món. Mời: **请 + động từ**.',
        '**⑤ S + 都 + động từ / tính từ**: **我们都去。 Wǒmen dōu qù.** Có cả 也 thì nói **也都**.',
      ],
    },
    { t: 'h', text: '① 想 + động từ: muốn làm gì' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 想 + V + (O)',
          vi: 'Nói mong muốn. Trật tự giống tiếng Việt: chủ ngữ | muốn | động từ | món',
          examples: [
            { en: '{我|wǒ}{想|xiǎng}{喝|hē}{茶|chá}。', ro: 'Wǒ xiǎng hē chá.', vi: 'Tôi muốn uống trà.' },
            { en: '{她|tā}{想|xiǎng}{吃|chī}{米饭|mǐfàn}。', ro: 'Tā xiǎng chī mǐfàn.', vi: 'Cô ấy muốn ăn cơm.' },
            { en: '{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Nǐ xiǎng chī shénme?', vi: 'Bạn muốn ăn gì?' },
            { en: '{我|wǒ}{很|hěn}{想|xiǎng}{去|qù}{中国|Zhōngguó}。', ro: 'Wǒ hěn xiǎng qù Zhōngguó.', vi: 'Tôi rất muốn đi Trung Quốc.' },
            { en: '{大伟|Dàwěi}{想|xiǎng}{买|mǎi}{一|yí}{个|ge}{杯子|bēizi}。', ro: 'Dàwěi xiǎng mǎi yí ge bēizi.', vi: 'Đại Vĩ muốn mua một cái cốc.' },
          ],
        },
        {
          formula: 'S + 不想 + V + (O)',
          vi: 'Không muốn làm gì',
          examples: [
            { en: '{我|wǒ}{不|bù}{想|xiǎng}{喝|hē}{咖啡|kāfēi}。', ro: 'Wǒ bù xiǎng hē kāfēi.', vi: 'Tôi không muốn uống cà phê.' },
            { en: '{他|tā}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}。', ro: 'Tā bù xiǎng chī ròu.', vi: 'Anh ấy không muốn ăn thịt.' },
            { en: '{我|wǒ}{今天|jīntiān}{不|bù}{想|xiǎng}{工作|gōngzuò}。', ro: 'Wǒ jīntiān bù xiǎng gōngzuò.', vi: 'Hôm nay tôi không muốn làm việc.' },
            { en: '{安娜|Ānnà}{不|bù}{想|xiǎng}{买|mǎi}{这|zhè}{件|jiàn}{衣服|yīfu}。', ro: 'Ānnà bù xiǎng mǎi zhè jiàn yīfu.', vi: 'Anna không muốn mua cái áo này.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**想** đứng ngay trước động từ, giống "muốn" trong tiếng Việt. Đi với danh từ chỉ **món đồ** thì không dùng 想 mà dùng **要**: "tôi muốn một cốc trà" là 我要一杯茶, không phải ~~我想一杯茶~~. 想 đi thẳng với **người** thì đổi nghĩa thành "nhớ": **我想妈妈。 Wǒ xiǎng māma.** (Tôi nhớ mẹ.)',
    },
    {
      t: 'table',
      caption: '想 hay 要? — hai chữ đều dịch là "muốn"',
      head: ['', '想', '要'],
      rows: [
        ['Sắc thái', 'mong muốn, dự định, nói nhẹ', 'quyết rồi, cần, chắc chắn hơn'],
        ['Trước động từ', '我想去北京。 Wǒ xiǎng qù Běijīng. (muốn đi, chưa chắc đi)', '我要去北京。 Wǒ yào qù Běijīng. (định đi, sẽ đi)'],
        ['Trước danh từ (món đồ)', 'không dùng với nghĩa "muốn"', '我要一杯茶。 Wǒ yào yì bēi chá. (cho tôi một cốc trà)'],
        ['Phủ định "không muốn làm"', '我不想去。 Wǒ bù xiǎng qù.', 'thường cũng nói 不想; 不要 + động từ hay được hiểu là "đừng…"'],
        ['Phủ định "không lấy món đó"', '—', '我不要这个。 Wǒ bú yào zhè ge.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你想喝茶吗？ Nǐ xiǎng hē chá ma?', '想，我很渴。 Xiǎng, wǒ hěn kě.', '不想，谢谢。 Bù xiǎng, xièxie.'],
        ['你想吃什么？ Nǐ xiǎng chī shénme?', '我想吃包子。 Wǒ xiǎng chī bāozi.', '我现在不想吃东西。 Wǒ xiànzài bù xiǎng chī dōngxi.'],
        ['兰兰想去商店吗？ Lánlan xiǎng qù shāngdiàn ma?', '对，她想买水果。 Duì, tā xiǎng mǎi shuǐguǒ.', '她不想去，她想休息。 Tā bù xiǎng qù, tā xiǎng xiūxi.'],
        ['你们想几点吃饭？ Nǐmen xiǎng jǐ diǎn chīfàn?', "我们想十二点吃饭。 Wǒmen xiǎng shí'èr diǎn chīfàn.", '我们不想吃饭，我们不饿。 Wǒmen bù xiǎng chīfàn, wǒmen bú è.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + (不) 想 + V + O',
      head: ['Chủ ngữ', '想 / 不想', 'Động từ', 'Món / nơi', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '想', '喝', '水', '我想喝水。 Wǒ xiǎng hē shuǐ.'],
        ['安娜', '不想', '吃', '肉', '安娜不想吃肉。 Ānnà bù xiǎng chī ròu.'],
        ['他们', '想', '去', '饭馆', '他们想去饭馆。 Tāmen xiǎng qù fànguǎn.'],
        ['我', '不想', '买', '咖啡', '我不想买咖啡。 Wǒ bù xiǎng mǎi kāfēi.'],
        ['老师', '想', '喝', '牛奶', '老师想喝牛奶。 Lǎoshī xiǎng hē niúnǎi.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 想 trước món đồ: ~~我想一杯茶。~~ → **我要一杯茶。 Wǒ yào yì bēi chá.** hoặc **我想喝一杯茶。 Wǒ xiǎng hē yì bēi chá.**',
        'Dùng 不要 cho "không muốn": ~~我不要去。~~ nghe cứng, như trẻ con dỗi → **我不想去。 Wǒ bù xiǎng qù.**',
        'Đặt 不 sau 想: ~~我想不吃。~~ → **我不想吃。 Wǒ bù xiǎng chī.** Ở mức này, cứ đặt 不 trước 想.',
        'Đặt 很 sau 想: ~~我想很去。~~ → **我很想去。 Wǒ hěn xiǎng qù.** 很 đứng trước 想, như "rất muốn".',
      ],
    },
    { t: 'rule', formula: 'S + (不) 想 + V + O', vi: '想 đi với động từ; muốn lấy món đồ thì dùng 要.' },
    { t: 'h', text: '② 还是 trong câu hỏi, 或者 trong câu kể' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + V + A + 还是 + (V) + B？',
          vi: 'Hỏi chọn một trong hai. Không thêm 吗; động từ thứ hai có thể lặp hoặc bỏ',
          examples: [
            { en: '{你|nǐ}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Nǐ hē chá háishi hē kāfēi?', vi: 'Bạn uống trà hay uống cà phê?' },
            { en: '{你|nǐ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{还是|háishi}{面条儿|miàntiáor}？', ro: 'Nǐ xiǎng chī mǐfàn háishi miàntiáor?', vi: 'Bạn muốn ăn cơm hay mì?' },
            { en: '{这|zhè}{是|shì}{肉|ròu}{包子|bāozi}{还是|háishi}{菜|cài}{包子|bāozi}？', ro: 'Zhè shì ròu bāozi háishi cài bāozi?', vi: 'Đây là bánh bao thịt hay bánh bao rau?' },
            { en: '{你|nǐ}{上午|shàngwǔ}{去|qù}{还是|háishi}{下午|xiàwǔ}{去|qù}？', ro: 'Nǐ shàngwǔ qù háishi xiàwǔ qù?', vi: 'Bạn đi buổi sáng hay buổi chiều?' },
            { en: '{你|nǐ}{去|qù}{还是|háishi}{她|tā}{去|qù}？', ro: 'Nǐ qù háishi tā qù?', vi: 'Bạn đi hay cô ấy đi?' },
          ],
        },
        {
          formula: 'S + V + A + 或者 + (V) + B。',
          vi: 'Kể ra hai khả năng, cái nào cũng được',
          examples: [
            { en: '{我|wǒ}{早上|zǎoshang}{喝|hē}{牛奶|niúnǎi}{或者|huòzhě}{咖啡|kāfēi}。', ro: 'Wǒ zǎoshang hē niúnǎi huòzhě kāfēi.', vi: 'Buổi sáng tôi uống sữa hoặc cà phê.' },
            { en: '{我|wǒ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{或者|huòzhě}{面条儿|miàntiáor}。', ro: 'Wǒ xiǎng chī mǐfàn huòzhě miàntiáor.', vi: 'Tôi muốn ăn cơm hoặc mì.' },
            { en: '{我们|wǒmen}{星期六|xīngqīliù}{或者|huòzhě}{星期天|xīngqītiān}{去|qù}。', ro: 'Wǒmen xīngqīliù huòzhě xīngqītiān qù.', vi: 'Chúng tôi đi thứ Bảy hoặc Chủ nhật.' },
            { en: '{请|qǐng}{给|gěi}{我|wǒ}{水|shuǐ}{或者|huòzhě}{茶|chá}。', ro: 'Qǐng gěi wǒ shuǐ huòzhě chá.', vi: 'Làm ơn cho tôi nước hoặc trà.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt dùng "hay / hoặc" cho cả hai trường hợp, tiếng Trung tách ra. Mẹo: câu của bạn **chờ người ta chọn** thì dùng **还是**; câu của bạn chỉ **kể** các khả năng thì dùng **或者**. Trả lời câu 还是 bằng cách **nói lại món đã chọn**: 你喝茶还是喝咖啡？— 我喝茶。 Trả lời 是 hoặc 不是 thì người hỏi không biết bạn chọn gì.',
    },
    {
      t: 'p',
      text: 'Khi học lên, bạn sẽ gặp 还是 trong câu không có dấu hỏi, ví dụ **我不知道他喝茶还是喝咖啡。 Wǒ bù zhīdào tā hē chá háishi hē kāfēi.** (Tôi không biết anh ấy uống trà hay cà phê.) Bên trong câu đó vẫn là một ý hỏi chọn, nên vẫn dùng 还是.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: chọn, và không chọn cái nào',
      head: ['Hỏi', 'Chọn một', 'Không chọn / cái nào cũng được'],
      rows: [
        ['你喝茶还是喝水？ Nǐ hē chá háishi hē shuǐ?', '我喝水。 Wǒ hē shuǐ.', '我不渴，谢谢。 Wǒ bù kě, xièxie.'],
        ['你吃米饭还是吃面条儿？ Nǐ chī mǐfàn háishi chī miàntiáor?', '我吃面条儿。 Wǒ chī miàntiáor.', '米饭或者面条儿，都很好。 Mǐfàn huòzhě miàntiáor, dōu hěn hǎo.'],
        ['他是老师还是学生？ Tā shì lǎoshī háishi xuésheng?', '他是学生。 Tā shì xuésheng.', '他不是老师，也不是学生。 Tā bú shì lǎoshī, yě bú shì xuésheng.'],
        ['你们今天去还是明天去？ Nǐmen jīntiān qù háishi míngtiān qù?', '我们明天去。 Wǒmen míngtiān qù.', '我们不去。 Wǒmen bú qù.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — A 还是 B?',
      head: ['Chủ ngữ + động từ', 'A', '还是', 'B', 'Câu hỏi'],
      rows: [
        ['你喝', '茶', '还是', '牛奶', '你喝茶还是牛奶？ Nǐ hē chá háishi niúnǎi?'],
        ['你要', '大的', '还是', '小的', '你要大的还是小的？ Nǐ yào dà de háishi xiǎo de?'],
        ['你买', '这个', '还是', '那个', '你买这个还是那个？ Nǐ mǎi zhè ge háishi nà ge?'],
        ['我们', '中午去', '还是', '晚上去', '我们中午去还是晚上去？ Wǒmen zhōngwǔ qù háishi wǎnshang qù?'],
        ['她是', '中国人', '还是', '越南人', '她是中国人还是越南人？ Tā shì Zhōngguó rén háishi Yuènán rén?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Thêm 吗: ~~你喝茶还是喝咖啡吗？~~ → **你喝茶还是喝咖啡？**',
        'Dùng 或者 để hỏi chọn: ~~你喝茶或者喝咖啡？~~ → **你喝茶还是喝咖啡？**',
        'Dùng 还是 để kể: ~~我早上喝牛奶还是咖啡。~~ → **我早上喝牛奶或者咖啡。**',
        'Trả lời 是 cho câu hỏi chọn: ~~你要大的还是小的？— 是。~~ → **我要大的。 Wǒ yào dà de.**',
      ],
    },
    { t: 'rule', formula: 'A 还是 B？ · A 或者 B。', vi: 'Chờ người ta chọn: 还是, bỏ 吗. Kể các khả năng: 或者.' },
    { t: 'h', text: '③ 杯, 碗, 瓶: đếm đồ ăn thức uống' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'số + 杯 / 碗 / 瓶 + món',
          vi: 'Lượng từ là chính cái đồ đựng, giống tiếng Việt "một cốc trà, một bát cơm"',
          examples: [
            { en: '{一|yì}{杯|bēi}{茶|chá}', ro: 'yì bēi chá', vi: 'một cốc trà' },
            { en: '{两|liǎng}{碗|wǎn}{米饭|mǐfàn}', ro: 'liǎng wǎn mǐfàn', vi: 'hai bát cơm' },
            { en: '{三|sān}{瓶|píng}{水|shuǐ}', ro: 'sān píng shuǐ', vi: 'ba chai nước' },
            { en: '{我|wǒ}{要|yào}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Wǒ yào yì wǎn miàntiáor.', vi: 'Tôi lấy một bát mì.' },
            { en: '{他|tā}{喝|hē}{两|liǎng}{杯|bēi}{牛奶|niúnǎi}。', ro: 'Tā hē liǎng bēi niúnǎi.', vi: 'Anh ấy uống hai cốc sữa.' },
          ],
        },
        {
          formula: '这 / 那 + (số) + 杯 / 碗 / 瓶 + món',
          vi: 'Ghép với 这/那 đã học ở Bài 8',
          examples: [
            { en: '{这|zhè}{杯|bēi}{茶|chá}{很|hěn}{好喝|hǎohē}。', ro: 'Zhè bēi chá hěn hǎohē.', vi: 'Cốc trà này ngon.' },
            { en: '{那|nà}{碗|wǎn}{面条儿|miàntiáor}{是|shì}{我|wǒ}{的|de}。', ro: 'Nà wǎn miàntiáor shì wǒ de.', vi: 'Bát mì kia là của tôi.' },
            { en: '{这|zhè}{两|liǎng}{瓶|píng}{水|shuǐ}{多少钱|duōshao qián}？', ro: 'Zhè liǎng píng shuǐ duōshao qián?', vi: 'Hai chai nước này bao nhiêu tiền?' },
            { en: '{你|nǐ}{要|yào}{哪|nǎ}{瓶|píng}？', ro: 'Nǐ yào nǎ píng?', vi: 'Bạn lấy chai nào?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Cơm, nước, trà, sữa là những thứ **không đếm từng cái được**, nên phải mượn đồ đựng để đếm. Tiếng Việt cũng vậy, vì thế phần này dễ. Chỉ cần nhớ hai điều: số hai là **两** (两杯, không phải ~~二杯~~), và **không thêm 的** giữa lượng từ và món (一杯茶, không phải ~~一杯的茶~~). Bánh bao, trứng, bánh mì, quả táo thì đếm từng cái được, nên dùng **个**.',
    },
    {
      t: 'table',
      caption: 'Món nào — lượng từ nào?',
      head: ['Món', 'Lượng từ hay dùng', 'Ví dụ'],
      rows: [
        ['茶, 水, 牛奶, 咖啡', '杯 (cốc) · 瓶 (chai, với đồ đóng chai)', '一杯咖啡 yì bēi kāfēi · 一瓶牛奶 yì píng niúnǎi'],
        ['米饭, 面条儿', '碗 (bát)', '一碗米饭 yì wǎn mǐfàn'],
        ['包子, 鸡蛋, 面包, 苹果', '个 (cái, quả)', '两个鸡蛋 liǎng ge jīdàn'],
        ['菜 (món ăn)', '个 (món)', '三个菜 sān ge cài'],
        ['肉, 水果', '斤 (nửa ki-lô)', '一斤肉 yì jīn ròu'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你要几碗米饭？ Nǐ yào jǐ wǎn mǐfàn?', '我要两碗。 Wǒ yào liǎng wǎn.', '我不要米饭，我要面条儿。 Wǒ bú yào mǐfàn, wǒ yào miàntiáor.'],
        ['你喝几杯咖啡？ Nǐ hē jǐ bēi kāfēi?', '我喝一杯。 Wǒ hē yì bēi.', '我不喝咖啡。 Wǒ bù hē kāfēi.'],
        ['这杯茶是谁的？ Zhè bēi chá shì shéi de?', '是兰兰的。 Shì Lánlan de.', '不是我的。 Bú shì wǒ de.'],
        ['你有几瓶水？ Nǐ yǒu jǐ píng shuǐ?', '我有两瓶。 Wǒ yǒu liǎng píng.', '我没有水。 Wǒ méiyǒu shuǐ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — số + lượng từ + món',
      head: ['Số', 'Lượng từ', 'Món', 'Cụm hoàn chỉnh'],
      rows: [
        ['一', '杯', '牛奶', '一杯牛奶 yì bēi niúnǎi — một cốc sữa'],
        ['两', '杯', '咖啡', '两杯咖啡 liǎng bēi kāfēi — hai cốc cà phê'],
        ['三', '碗', '面条儿', '三碗面条儿 sān wǎn miàntiáor — ba bát mì'],
        ['四', '个', '包子', '四个包子 sì ge bāozi — bốn cái bánh bao'],
        ['五', '瓶', '水', '五瓶水 wǔ píng shuǐ — năm chai nước'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Bỏ lượng từ: ~~我要两茶。~~ → **我要两杯茶。 Wǒ yào liǎng bēi chá.**',
        'Dùng 杯子 làm lượng từ: ~~一杯子茶~~ → **一杯茶**. 杯子 là cái cốc: 一个杯子 yí ge bēizi.',
        'Thêm 的 vào giữa: ~~两碗的米饭~~ → **两碗米饭**.',
        "Dùng 二: ~~二瓶水~~ → **两瓶水**. Nhưng 12 chai là 十二瓶水 shí'èr píng shuǐ.",
      ],
    },
    { t: 'rule', formula: 'số + 杯 / 碗 / 瓶 + món', vi: 'Đồ đựng làm lượng từ, không có 的; số hai dùng 两.' },
    { t: 'h', text: '④ Gọi món và mời: 来, 我要, 请给我, 请 + động từ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '来 / 我要 / 请给我 + số + lượng từ + món',
          vi: 'Ba cách gọi món. 来 suồng sã, hay dùng ở quán; 请给我 lịch sự nhất',
          examples: [
            { en: '{来|lái}{两|liǎng}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Lái liǎng wǎn miàntiáor.', vi: 'Cho hai bát mì.' },
            { en: '{我|wǒ}{要|yào}{一|yí}{个|ge}{菜|cài}{和|hé}{一|yì}{碗|wǎn}{米饭|mǐfàn}。', ro: 'Wǒ yào yí ge cài hé yì wǎn mǐfàn.', vi: 'Tôi lấy một món và một bát cơm.' },
            { en: '{请|qǐng}{给|gěi}{我|wǒ}{一|yì}{杯|bēi}{水|shuǐ}。', ro: 'Qǐng gěi wǒ yì bēi shuǐ.', vi: 'Làm ơn cho tôi một cốc nước.' },
            { en: '{老板|lǎobǎn}，{来|lái}{三|sān}{个|ge}{包子|bāozi}！', ro: 'Lǎobǎn, lái sān ge bāozi!', vi: 'Cô chủ ơi, cho ba cái bánh bao!' },
          ],
        },
        {
          formula: '请 + V + (O)！',
          vi: 'Lời mời lịch sự',
          examples: [
            { en: '{请|qǐng}{喝|hē}{茶|chá}！', ro: 'Qǐng hē chá!', vi: 'Mời uống trà!' },
            { en: '{请|qǐng}{吃|chī}{水果|shuǐguǒ}！', ro: 'Qǐng chī shuǐguǒ!', vi: 'Mời ăn hoa quả!' },
            { en: '{请|qǐng}{吃|chī}{早饭|zǎofàn}！', ro: 'Qǐng chī zǎofàn!', vi: 'Mời ăn sáng!' },
            { en: '{请|qǐng}{来|lái}{我|wǒ}{家|jiā}{吃饭|chīfàn}！', ro: 'Qǐng lái wǒ jiā chīfàn!', vi: 'Mời bạn đến nhà mình ăn cơm!' },
          ],
        },
        {
          formula: 'món + (很 / 真 / 不) + 好吃 / 好喝',
          vi: 'Khen, chê. 真 mạnh hơn 很, hay dùng khi buột miệng khen',
          examples: [
            { en: '{包子|bāozi}{真|zhēn}{好吃|hǎochī}！', ro: 'Bāozi zhēn hǎochī!', vi: 'Bánh bao ngon thật!' },
            { en: '{这|zhè}{杯|bēi}{咖啡|kāfēi}{不|bù}{好喝|hǎohē}。', ro: 'Zhè bēi kāfēi bù hǎohē.', vi: 'Cốc cà phê này không ngon.' },
            { en: '{越南|Yuènán}{菜|cài}{很|hěn}{好吃|hǎochī}。', ro: 'Yuènán cài hěn hǎochī.', vi: 'Món Việt Nam ngon.' },
            { en: '{这|zhè}{碗|wǎn}{面条儿|miàntiáor}{好吃|hǎochī}{吗|ma}？', ro: 'Zhè wǎn miàntiáor hǎochī ma?', vi: 'Bát mì này ngon không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Ở quán nhỏ, **来 + số + lượng từ + món** là câu nghe nhiều nhất. Với người phục vụ lạ hoặc ở nơi trang trọng, dùng **请给我…**. Khi mời khách, **请 + động từ** đủ lịch sự, không cần thêm 您. Lưu ý **来** ở đây không phải "đến": 来两碗面条儿 không nói ai đến cả, chỉ là cách gọi món.',
    },
    {
      t: 'table',
      caption: 'Cặp mời/hỏi ↔ đáp: nhận và từ chối',
      head: ['Mời / hỏi', 'Nhận', 'Từ chối lịch sự'],
      rows: [
        ['请喝茶！ Qǐng hē chá!', '谢谢！ Xièxie!', '谢谢，我不渴。 Xièxie, wǒ bù kě.'],
        ['你还要米饭吗？ Nǐ hái yào mǐfàn ma?', '要，请给我一碗。 Yào, qǐng gěi wǒ yì wǎn.', '不要了，谢谢。 Bú yào le, xièxie.'],
        ['这个菜好吃吗？ Zhè ge cài hǎochī ma?', '真好吃！ Zhēn hǎochī!', '不好吃。 Bù hǎochī.'],
        ['有肉包子吗？ Yǒu ròu bāozi ma?', '有，你要几个？ Yǒu, nǐ yào jǐ ge?', '没有，有菜包子。 Méiyǒu, yǒu cài bāozi.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — gọi món',
      head: ['Mở đầu', 'Số', 'Lượng từ', 'Món', 'Câu hoàn chỉnh'],
      rows: [
        ['来', '一', '碗', '米饭', '来一碗米饭。 Lái yì wǎn mǐfàn.'],
        ['我要', '两', '个', '鸡蛋', '我要两个鸡蛋。 Wǒ yào liǎng ge jīdàn.'],
        ['请给我', '一', '瓶', '水', '请给我一瓶水。 Qǐng gěi wǒ yì píng shuǐ.'],
        ['来', '三', '杯', '牛奶', '来三杯牛奶。 Lái sān bēi niúnǎi.'],
        ['我要', '这', '个', '菜', '我要这个菜。 Wǒ yào zhè ge cài.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Khen trà bằng 好吃: ~~这杯茶真好吃！~~ → **这杯茶真好喝！**',
        'Dịch "cho tôi" thành 给我 rồi quên lượng từ: ~~给我茶一。~~ → **请给我一杯茶。 Qǐng gěi wǒ yì bēi chá.**',
        'Thêm 是 trước tính từ: ~~这个菜是好吃。~~ → **这个菜很好吃。 Zhè ge cài hěn hǎochī.** (đã học ở Bài 1)',
        'Dùng 来 khi kể thói quen: ~~我早上来一碗面条儿。~~ → **我早上吃一碗面条儿。** 来 nghĩa "cho tôi" chỉ dùng lúc **đang gọi món**.',
      ],
    },
    { t: 'rule', formula: '来 / 我要 / 请给我 + số + lượng từ + món · 请 + V！', vi: 'Gọi món và mời khách bằng khuôn có sẵn.' },
    { t: 'h', text: '⑤ 都: đều, tất cả' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S (nhiều người/vật) + 都 + V / tính từ',
          vi: '都 gom những gì đứng TRƯỚC nó',
          examples: [
            { en: '{我们|wǒmen}{都|dōu}{喝|hē}{茶|chá}。', ro: 'Wǒmen dōu hē chá.', vi: 'Chúng tôi đều uống trà.' },
            { en: '{兰兰|Lánlan}{和|hé}{大伟|Dàwěi}{都|dōu}{去|qù}。', ro: 'Lánlan hé Dàwěi dōu qù.', vi: 'Lan và Đại Vĩ đều đi.' },
            { en: '{这些|zhèxiē}{菜|cài}{都|dōu}{很|hěn}{好吃|hǎochī}。', ro: 'Zhèxiē cài dōu hěn hǎochī.', vi: 'Mấy món này đều ngon.' },
            { en: '{茶|chá}{和|hé}{咖啡|kāfēi}{我|wǒ}{都|dōu}{喝|hē}。', ro: 'Chá hé kāfēi wǒ dōu hē.', vi: 'Trà và cà phê tôi đều uống.' },
          ],
        },
        {
          formula: 'S + 也都 + V',
          vi: '"cũng đều": 也 đứng trước 都',
          examples: [
            { en: '{他们|tāmen}{也|yě}{都|dōu}{是|shì}{学生|xuésheng}。', ro: 'Tāmen yě dōu shì xuésheng.', vi: 'Họ cũng đều là học sinh.' },
            { en: '{我|wǒ}{哥哥|gēge}{和|hé}{妹妹|mèimei}{也|yě}{都|dōu}{想|xiǎng}{去|qù}。', ro: 'Wǒ gēge hé mèimei yě dōu xiǎng qù.', vi: 'Anh trai và em gái tôi cũng đều muốn đi.' },
            { en: '{这些|zhèxiē}{包子|bāozi}{也|yě}{都|dōu}{很|hěn}{好吃|hǎochī}。', ro: 'Zhèxiē bāozi yě dōu hěn hǎochī.', vi: 'Mấy cái bánh bao này cũng đều ngon.' },
            { en: '{我们|wǒmen}{也|yě}{都|dōu}{不|bú}{饿|è}。', ro: 'Wǒmen yě dōu bú è.', vi: 'Chúng tôi cũng đều không đói.' },
          ],
        },
        {
          formula: 'S + 都不 + V / S + 不都 + V',
          vi: '都不 = không ai/không cái nào; 不都 = không phải tất cả',
          examples: [
            { en: '{我们|wǒmen}{都|dōu}{不|bù}{喝|hē}{咖啡|kāfēi}。', ro: 'Wǒmen dōu bù hē kāfēi.', vi: 'Chúng tôi đều không uống cà phê. (không ai uống)' },
            { en: '{她们|tāmen}{都|dōu}{不|bú}{是|shì}{老师|lǎoshī}。', ro: 'Tāmen dōu bú shì lǎoshī.', vi: 'Họ đều không phải giáo viên.' },
            { en: '{他们|tāmen}{不|bù}{都|dōu}{是|shì}{中国|Zhōngguó}{人|rén}。', ro: 'Tāmen bù dōu shì Zhōngguó rén.', vi: 'Không phải tất cả họ đều là người Trung Quốc.' },
            { en: '{这些|zhèxiē}{书|shū}{不|bù}{都|dōu}{是|shì}{我|wǒ}{的|de}。', ro: 'Zhèxiē shū bù dōu shì wǒ de.', vi: 'Không phải tất cả sách này đều của tôi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**都** đứng **sau chủ ngữ, trước động từ hoặc tính từ**, giống "đều" trong tiếng Việt: "chúng tôi | đều | uống trà". Tiếng Việt còn nói "**tất cả** chúng tôi…", đặt lên đầu câu; tiếng Trung thì 都 không lên đầu trước 我们. Điểm cần cẩn thận là vị trí của **不**: **都不** là phủ định hết, **不都** là "không phải tất cả". Đổi chỗ một chữ là đổi nghĩa.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你们都去吗？ Nǐmen dōu qù ma?', '我们都去。 Wǒmen dōu qù.', '我们都不去。 Wǒmen dōu bú qù.'],
        ['他们都是留学生吗？ Tāmen dōu shì liúxuéshēng ma?', '对，他们都是留学生。 Duì, tāmen dōu shì liúxuéshēng.', '他们不都是留学生。 Tāmen bù dōu shì liúxuéshēng.'],
        ['这些都是你的吗？ Zhèxiē dōu shì nǐ de ma?', '这些都是我的。 Zhèxiē dōu shì wǒ de.', '这些都不是我的。 Zhèxiē dōu bú shì wǒ de.'],
        ['你们都饿吗？ Nǐmen dōu è ma?', '我们都很饿。 Wǒmen dōu hěn è.', '我们都不饿。 Wǒmen dōu bú è.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 都 + (不) + vị ngữ',
      head: ['Chủ ngữ (nhiều)', '都 / 都不', 'Vị ngữ', 'Câu hoàn chỉnh'],
      rows: [
        ['我们', '都', '想吃米饭', '我们都想吃米饭。 Wǒmen dōu xiǎng chī mǐfàn.'],
        ['他们', '都不', '喝咖啡', '他们都不喝咖啡。 Tāmen dōu bù hē kāfēi.'],
        ['爸爸和妈妈', '都', '工作', '爸爸和妈妈都工作。 Bàba hé māma dōu gōngzuò.'],
        ['这些水果', '都', '很便宜', '这些水果都很便宜。 Zhèxiē shuǐguǒ dōu hěn piányi.'],
        ['安娜和大伟', '都不', '是中国人', '安娜和大伟都不是中国人。 Ānnà hé Dàwěi dōu bú shì Zhōngguó rén.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 都 trước chủ ngữ: ~~都我们去。~~ → **我们都去。**',
        'Đảo 也 và 都: ~~他们都也去。~~ → **他们也都去。 Tāmen yě dōu qù.**',
        'Dùng 都 cho một người, một vật: ~~我都是学生。~~ → **我是学生。** 都 cần từ hai trở lên đứng trước nó.',
        'Lẫn 都不 với 不都: "Chúng tôi đều không đi" là **我们都不去**; 我们不都去 là "không phải ai cũng đi".',
      ],
    },
    { t: 'rule', formula: 'S + (也) 都 + (不) + V / tính từ', vi: '都 gom những gì đứng trước nó; 也 đứng trước 都.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 9 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Tôi muốn uống trà.', '我想喝茶。', 'Giống hoàn toàn về trật tự.'],
        ['Tôi muốn một cốc trà.', '我要一杯茶。', 'Khác: trước món đồ dùng 要, không dùng 想.'],
        ['Bạn uống trà hay cà phê?', '你喝茶还是喝咖啡？', 'Giống trật tự; động từ hay được lặp lại.'],
        ['Tôi uống trà hoặc cà phê.', '我喝茶或者咖啡。', 'Khác: "hoặc" trong câu kể là 或者.'],
        ['hai bát cơm', '两碗米饭', 'Giống: số + đồ đựng + món.'],
        ['Chúng tôi đều đi.', '我们都去。', 'Giống: "đều" đứng trước động từ.'],
        ['bánh bao thịt', '肉包子', 'Khác: tên nhân đứng trước.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 9' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + (不) 想 + V', '我想喝茶。我不想吃肉。', 'Muốn / không muốn làm gì'],
        ['②', 'A 还是 B？ / A 或者 B。', '喝茶还是喝水？· 茶或者水', 'Hỏi chọn / kể khả năng'],
        ['③', 'số + 杯 / 碗 / 瓶 + món', '两杯茶 · 一碗米饭', 'Đếm đồ ăn, đồ uống'],
        ['④', '来 / 请给我 + … · 请 + V', '来一碗面条儿。请喝茶！', 'Gọi món, mời'],
        ['⑤', 'S + (也) 都 + V', '我们都去。他们也都去。', 'Đều, tất cả'],
      ],
    },
    {
      t: 'build',
      id: 'b9-np-ghep',
      title: 'Ghép câu — Bài 9',
      items: [
        { vi: 'Tôi muốn uống một cốc trà.', chips: ['{我|wǒ}', '{想|xiǎng}', '{喝|hē}', '{一|yì}', '{杯|bēi}', '{茶|chá}', '{杯子|bēizi}'], answer: ['{我|wǒ}', '{想|xiǎng}', '{喝|hē}', '{一|yì}', '{杯|bēi}', '{茶|chá}'], ro: 'Wǒ xiǎng hē yì bēi chá.' },
        { vi: 'Bạn uống trà hay uống cà phê?', chips: ['{你|nǐ}', '{喝|hē}', '{茶|chá}', '{还是|háishi}', '{喝|hē}', '{咖啡|kāfēi}', '{吗|ma}', '{或者|huòzhě}'], answer: ['{你|nǐ}', '{喝|hē}', '{茶|chá}', '{还是|háishi}', '{喝|hē}', '{咖啡|kāfēi}'], alt: [['{你|nǐ}', '{喝|hē}', '{咖啡|kāfēi}', '{还是|háishi}', '{喝|hē}', '{茶|chá}']], ro: 'Nǐ hē chá háishi hē kāfēi?' },
        { vi: 'Tôi không muốn ăn thịt.', chips: ['{我|wǒ}', '{不|bù}', '{想|xiǎng}', '{吃|chī}', '{肉|ròu}', '{没有|méiyǒu}'], answer: ['{我|wǒ}', '{不|bù}', '{想|xiǎng}', '{吃|chī}', '{肉|ròu}'], ro: 'Wǒ bù xiǎng chī ròu.' },
        { vi: 'Cho hai bát mì.', chips: ['{来|lái}', '{两|liǎng}', '{碗|wǎn}', '{面条儿|miàntiáor}', '{二|èr}'], answer: ['{来|lái}', '{两|liǎng}', '{碗|wǎn}', '{面条儿|miàntiáor}'], ro: 'Lái liǎng wǎn miàntiáor.' },
        { vi: 'Chúng tôi đều muốn đi quán ăn.', chips: ['{我们|wǒmen}', '{都|dōu}', '{想|xiǎng}', '{去|qù}', '{饭馆|fànguǎn}', '{也|yě}'], answer: ['{我们|wǒmen}', '{都|dōu}', '{想|xiǎng}', '{去|qù}', '{饭馆|fànguǎn}'], ro: 'Wǒmen dōu xiǎng qù fànguǎn.' },
        { vi: 'Cốc sữa này ngon.', chips: ['{这|zhè}', '{杯|bēi}', '{牛奶|niúnǎi}', '{很|hěn}', '{好喝|hǎohē}', '{好吃|hǎochī}'], answer: ['{这|zhè}', '{杯|bēi}', '{牛奶|niúnǎi}', '{很|hěn}', '{好喝|hǎohē}'], ro: 'Zhè bēi niúnǎi hěn hǎohē.' },
        { vi: 'Buổi sáng tôi ăn trứng hoặc bánh mì.', chips: ['{我|wǒ}', '{早上|zǎoshang}', '{吃|chī}', '{鸡蛋|jīdàn}', '{或者|huòzhě}', '{面包|miànbāo}', '{还是|háishi}'], answer: ['{我|wǒ}', '{早上|zǎoshang}', '{吃|chī}', '{鸡蛋|jīdàn}', '{或者|huòzhě}', '{面包|miànbāo}'], alt: [['{早上|zǎoshang}', '{我|wǒ}', '{吃|chī}', '{鸡蛋|jīdàn}', '{或者|huòzhě}', '{面包|miànbāo}'], ['{我|wǒ}', '{早上|zǎoshang}', '{吃|chī}', '{面包|miànbāo}', '{或者|huòzhě}', '{鸡蛋|jīdàn}'], ['{早上|zǎoshang}', '{我|wǒ}', '{吃|chī}', '{面包|miànbāo}', '{或者|huòzhě}', '{鸡蛋|jīdàn}']], ro: 'Wǒ zǎoshang chī jīdàn huòzhě miànbāo.' },
        { vi: 'Làm ơn cho tôi một chai nước.', chips: ['{请|qǐng}', '{给|gěi}', '{我|wǒ}', '{一|yì}', '{瓶|píng}', '{水|shuǐ}', '{本|běn}'], answer: ['{请|qǐng}', '{给|gěi}', '{我|wǒ}', '{一|yì}', '{瓶|píng}', '{水|shuǐ}'], ro: 'Qǐng gěi wǒ yì píng shuǐ.' },
        { vi: 'Họ cũng đều là du học sinh.', chips: ['{他们|tāmen}', '{也|yě}', '{都|dōu}', '{是|shì}', '{留学生|liúxuéshēng}', '{很|hěn}'], answer: ['{他们|tāmen}', '{也|yě}', '{都|dōu}', '{是|shì}', '{留学生|liúxuéshēng}'], ro: 'Tāmen yě dōu shì liúxuéshēng.' },
        { vi: 'Đây là bánh bao thịt hay bánh bao rau?', chips: ['{这|zhè}', '{是|shì}', '{肉|ròu}', '{包子|bāozi}', '{还是|háishi}', '{菜|cài}', '{包子|bāozi}', '{吗|ma}'], answer: ['{这|zhè}', '{是|shì}', '{肉|ròu}', '{包子|bāozi}', '{还是|háishi}', '{菜|cài}', '{包子|bāozi}'], alt: [['{这|zhè}', '{是|shì}', '{菜|cài}', '{包子|bāozi}', '{还是|háishi}', '{肉|ròu}', '{包子|bāozi}']], ro: 'Zhè shì ròu bāozi háishi cài bāozi?' },
      ],
    },
    {
      t: 'quiz',
      id: 'b9-np-dien',
      title: 'Điền một từ vào （　）: 想 · 要 · 还是 · 或者 · 杯 · 碗 · 个 · 都 · 请 · 来',
      kind: 'fill',
      grammar: '想 + V · 还是 / 或者 · 杯/碗/个 · 都 · 请',
      items: [
        { q: '{我|wǒ}（　）{喝|hē}{水|shuǐ}，{我|wǒ}{很|hěn}{渴|kě}。 (muốn, nói nhẹ)', answers: ['想'], hint: '"Muốn" + động từ, nói nhẹ' },
        { q: '{你|nǐ}{喝|hē}{茶|chá}（　）{喝|hē}{咖啡|kāfēi}？', answers: ['还是'], hint: '"Hay" trong câu hỏi chọn' },
        { q: '{我|wǒ}{早上|zǎoshang}{喝|hē}{牛奶|niúnǎi}（　）{咖啡|kāfēi}。', answers: ['或者'], hint: '"Hoặc" trong câu kể' },
        { q: '{请|qǐng}{给|gěi}{我|wǒ}{一|yì}（　）{茶|chá}。', answers: ['杯'], hint: 'Lượng từ của trà' },
        { q: '{我|wǒ}{吃|chī}{两|liǎng}（　）{米饭|mǐfàn}。', answers: ['碗'], hint: 'Lượng từ của cơm' },
        { q: '{大伟|Dàwěi}{要|yào}{五|wǔ}（　）{包子|bāozi}。', answers: ['个'], hint: 'Bánh bao đếm từng cái' },
        { q: '{我们|wǒmen}（　）{是|shì}{学生|xuésheng}。 (Chúng tôi ĐỀU là học sinh.)', answers: ['都'], hint: '"Đều", đứng trước 是' },
        { q: '（　）{喝|hē}{茶|chá}！ (MỜI uống trà!)', answers: ['请'], hint: 'Lời mời lịch sự' },
        { q: '{老板|lǎobǎn}，（　）{两|liǎng}{碗|wǎn}{面条儿|miàntiáor}！ (gọi món, một chữ vốn nghĩa là "đến")', answers: ['来'], hint: 'Chữ gọi món suồng sã' },
        { q: '{我|wǒ}{不|bù}（　）{这|zhè}{个|ge}，{我|wǒ}{要|yào}{那|nà}{个|ge}。', answers: ['要'], hint: 'Không LẤY món đồ' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 9',
      items: [
        m('"Tôi muốn một cốc nước." Câu nào đúng?', ['我想一杯水。', '我要一水。', '我要一杯水。', '我想一个水。'], 2, 'Trước món đồ dùng 要 và cần lượng từ 杯. 想 phải đi với động từ (我想喝一杯水).'),
        m('"Bạn ăn cơm hay ăn mì?" Câu nào đúng?', ['你吃米饭还是吃面条儿？', '你吃米饭或者吃面条儿？', '你吃米饭还是吃面条儿吗？', '你吃米饭和吃面条儿？'], 0, 'Hỏi chọn dùng 还是 và không thêm 吗. 或者 dùng trong câu kể; 和 là "và".'),
        m('Trả lời câu 你要大的还是小的？', ['是，谢谢。', '不是大的吗？', '我都要不。', '我要大的。'], 3, 'Câu hỏi chọn thì nói lại món đã chọn. 是 không cho biết chọn gì; hai câu sau không trả lời hoặc sai trật tự.'),
        m('"Tôi không muốn đi." Câu nào tự nhiên nhất?', ['我想不去。', '我不想去。', '我不要去。', '我没想去。'], 1, 'Không muốn làm gì → 不想 + V. 我不要去 nghe cứng, như dỗi; 想不去 sai chỗ của 不; 没想 là "chưa từng nghĩ tới", nghĩa khác.'),
        m('"Hai cốc cà phê" nói thế nào?', ['二杯咖啡', '两杯咖啡', '两杯子咖啡', '两咖啡杯'], 1, 'Trước lượng từ dùng 两; lượng từ là 杯, không phải 杯子; lượng từ đứng trước món.'),
        m('Câu nào đặt 都 **đúng chỗ**?', ['都他们喝茶。', '他们喝都茶。', '他们喝茶都。', '他们都喝茶。'], 3, '都 đứng sau chủ ngữ, trước động từ.'),
        m('"Họ cũng đều đi." Câu nào đúng?', ['他们也都去。', '他们都也去。', '也他们都去。', '他们去也都。'], 0, '也 đứng trước 都, cả hai đứng trước động từ.'),
        m('我们都不喝咖啡 nghĩa là gì?', ['Không phải ai trong chúng tôi cũng uống cà phê', 'Chúng tôi đều uống cà phê', 'Không ai trong chúng tôi uống cà phê', 'Chúng tôi không uống được cà phê'], 2, '都不 = phủ định hết. "Không phải ai cũng" là 不都: 我们不都喝咖啡.'),
        m('Câu nào **sai**?', ['这个菜真好吃！', '这杯咖啡很好喝。', '面包很好吃。', '这杯茶真好吃！'], 3, 'Trà là đồ uống → 好喝. Ba câu còn lại dùng đúng 好吃 cho đồ ăn, 好喝 cho đồ uống.'),
        m('Bạn ngồi trong quán, gọi một bát cơm. Câu nào **không** dùng được?', ['来一碗米饭。', '我要一碗米饭。', '请我一碗米饭。', '请给我一碗米饭。'], 2, '请我一碗米饭 thiếu 给 (đưa cho). Ba câu còn lại là ba cách gọi món đã học.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b9-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 9 — 12 chữ: 水 包 肉 米 还 饭 杯 茶 菜 喝 碗 想',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán hay gặp trên thực đơn; phân biệt chắc các cặp 喝 – 渴, 菜 – 茶, 还 – 这.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 9. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        '**Nhìn thấy trên thực đơn**: 饭 (cơm), 菜 (món, rau), 肉 (thịt), 茶 (trà), 水 (nước). Nhận được năm chữ này là gọi món đỡ phải đoán.',
        '**Bộ thủ báo nghĩa**: **茶, 菜** có **艹** (cỏ cây) · **饭** có **饣** (đồ ăn) · **喝** có **口** (miệng) · **想** có **心** (tim).',
        '**Cặp phải phân biệt**: **喝** (uống) có **口**; **渴** (khát) có **氵**. Phần bên phải giống nhau.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 9',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['水', 'shuǐ', 'THUỶ', '水 (thuỷ — nước)', '4', 'nước', '喝水 · 水果'],
        ['包', 'bāo', 'BAO', '勹 (bao — bọc)', '5', 'gói, bọc', '包子 · 面包'],
        ['肉', 'ròu', 'NHỤC', '肉 (nhục — thịt)', '6', 'thịt', '吃肉 · 肉包子'],
        ['米', 'mǐ', 'MỄ', '米 (mễ — gạo)', '6', 'gạo', '米饭'],
        ['还', 'hái', 'HOÀN', '辶 (sước — đi)', '7', 'còn, nữa; hay (trong 还是)', '还是 · 还要'],
        ['饭', 'fàn', 'PHẠN', '饣 (thực — đồ ăn)', '7', 'cơm, bữa ăn', '米饭 · 吃饭 · 早饭'],
        ['杯', 'bēi', 'BÔI', '木 (mộc — gỗ)', '8', 'cốc, tách', '一杯茶 · 杯子'],
        ['茶', 'chá', 'TRÀ', '艹 (thảo — cỏ)', '9', 'trà', '喝茶'],
        ['菜', 'cài', 'THÁI', '艹 (thảo — cỏ)', '11', 'rau, món ăn', '中国菜 · 菜包子'],
        ['喝', 'hē', 'HÁT', '口 (khẩu — miệng)', '12', 'uống', '喝水 · 好喝'],
        ['碗', 'wǎn', 'OẢN', '石 (thạch — đá)', '13', 'bát', '一碗米饭'],
        ['想', 'xiǎng', 'TƯỞNG', '心 (tâm — tim)', '13', 'muốn; nhớ; nghĩ', '我想吃 · 想妈妈'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**水**: nét sổ móc ở giữa là dòng nước, hai bên là nước bắn ra. Đứng bên trái chữ khác thì nó thành **氵** (渴).',
        '**包**: **勹** ôm lấy **巳** ở trong, như lớp vỏ bánh **bọc** lấy nhân.',
        '**肉**: khung **冂** với hai chữ **人** bên trong, giống miếng thịt có vân.',
        '**米**: chữ **木** (cây) thêm hai chấm ở trên, như hạt **gạo** văng ra.',
        '**还** = **不** (không) + **辶** (đường đi): đi mãi không tới, vẫn **còn** đi.',
        '**饭** = **饣** (đồ ăn) + **反** (gợi âm): nói tới 饣 là nói chuyện ăn, nên là **cơm**.',
        '**杯** = **木** (gỗ) + **不**: cái **cốc** thời xưa đẽo bằng gỗ.',
        '**茶** = **艹** (cỏ) + **人** (người) + phần dưới giống **木** (cây): người đứng giữa cỏ cây hái **trà**.',
        '**菜** = **艹** (cỏ) + **采** (hái): cỏ hái về ăn được là **rau**.',
        '**喝** = **口** (miệng) + **曷** (gợi âm): há miệng ra **uống**.',
        '**碗** = **石** (đá) + **宛** (gợi âm): **bát** nung từ đất đá.',
        '**想** = **相** (gợi âm) + **心** (tim): để trong tim là **nhớ**, là **muốn**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**喝 ↔ 渴**: 喝 (uống) có **口**; 渴 (khát) có **氵**. Uống bằng miệng, khát thì cần nước.',
        '**茶 ↔ 菜**: cùng có 艹 ở trên. Dưới 茶 là **人** rồi phần giống 木; dưới 菜 là **采** (có ba nét như ngón tay trên 木).',
        '**还 ↔ 这**: cùng có 辶. Bên trong 还 là **不**, bên trong 这 là **文**.',
        '**水 ↔ 木**: 水 có nét giữa **móc**, hai bên rời khỏi nét giữa ở phía trên; 木 có nét **ngang** cắt qua.',
        '**饭 ↔ 饿**: cùng có 饣. Bên phải 饭 là **反**, bên phải 饿 là **我** (tôi đói!).',
      ],
    },
    {
      t: 'readkanji',
      id: 'b9-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 不想, 一杯, 还是 đọc nhẹ chữ sau), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{想|xiǎng}{喝|hē}{茶|chá}。', ro: 'Wǒ xiǎng hē chá.', vi: 'Tôi muốn uống trà.' },
        { text: '{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Nǐ xiǎng chī shénme?', vi: 'Bạn muốn ăn gì?' },
        { text: '{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}。', ro: 'Wǒ bù xiǎng chī ròu.', vi: 'Tôi không muốn ăn thịt.' },
        { text: '{来|lái}{一|yì}{碗|wǎn}{米饭|mǐfàn}。', ro: 'Lái yì wǎn mǐfàn.', vi: 'Cho một bát cơm.' },
        { text: '{请|qǐng}{喝|hē}{水|shuǐ}！', ro: 'Qǐng hē shuǐ!', vi: 'Mời uống nước!' },
        { text: '{你|nǐ}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Nǐ hē chá háishi hē kāfēi?', vi: 'Bạn uống trà hay cà phê?' },
        { text: '{这|zhè}{杯|bēi}{茶|chá}{很|hěn}{好喝|hǎohē}。', ro: 'Zhè bēi chá hěn hǎohē.', vi: 'Cốc trà này ngon.' },
        { text: '{这|zhè}{是|shì}{菜|cài}{包子|bāozi}，{那|nà}{是|shì}{肉|ròu}{包子|bāozi}。', ro: 'Zhè shì cài bāozi, nà shì ròu bāozi.', vi: 'Đây là bánh bao rau, kia là bánh bao thịt.' },
        { text: '{我们|wǒmen}{都|dōu}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。', ro: 'Wǒmen dōu xiǎng chī miàntiáor.', vi: 'Chúng tôi đều muốn ăn mì.' },
        { text: '{你|nǐ}{还|hái}{要|yào}{什么|shénme}？', ro: 'Nǐ hái yào shénme?', vi: 'Bạn còn lấy gì nữa?' },
        { text: '{中国|Zhōngguó}{菜|cài}{真|zhēn}{好吃|hǎochī}！', ro: 'Zhōngguó cài zhēn hǎochī!', vi: 'Món Trung Quốc ngon thật!' },
        { text: '{我|wǒ}{早上|zǎoshang}{喝|hē}{牛奶|niúnǎi}{或者|huòzhě}{咖啡|kāfēi}。', ro: 'Wǒ zǎoshang hē niúnǎi huòzhě kāfēi.', vi: 'Buổi sáng tôi uống sữa hoặc cà phê.' },
        { text: '{两|liǎng}{杯|bēi}{茶|chá}{一共|yígòng}{六|liù}{块|kuài}。', ro: 'Liǎng bēi chá yígòng liù kuài.', vi: 'Hai cốc trà tổng cộng 6 tệ.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['热水', 'rèshuǐ', 'NHIỆT THUỶ', 'nước nóng'],
        ['牛肉', 'niúròu', 'NGƯU NHỤC', 'thịt bò (từ mở rộng)'],
        ['鸡肉', 'jīròu', 'KÊ NHỤC', 'thịt gà (từ mở rộng)'],
        ['书包', 'shūbāo', 'THƯ BAO', 'cặp sách (gặp ở Bài 10)'],
        ['菜单', 'càidān', 'THÁI ĐƠN', 'thực đơn (từ mở rộng)'],
        ['茶杯', 'chábēi', 'TRÀ BÔI', 'cốc uống trà (từ mở rộng)'],
        ['饭碗', 'fànwǎn', 'PHẠN OẢN', 'bát cơm; (nghĩa bóng) miếng cơm, việc làm (từ mở rộng)'],
        ['水饺', 'shuǐjiǎo', 'THUỶ GIẢO', 'sủi cảo luộc (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b9-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về bữa trưa, buổi làm khách và bữa sáng của Anna. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{中午|zhōngwǔ}{我们|wǒmen}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}。{兰兰|Lánlan}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}，{安娜|Ānnà}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{和|hé}{菜|cài}，{大伟|Dàwěi}{要|yào}{五|wǔ}{个|ge}{包子|bāozi}。{我们|wǒmen}{都|dōu}{喝|hē}{茶|chá}。', ro: 'Zhōngwǔ wǒmen qù fànguǎn chīfàn. Lánlan xiǎng chī miàntiáor, Ānnà xiǎng chī mǐfàn hé cài, Dàwěi yào wǔ ge bāozi. Wǒmen dōu hē chá.', vi: 'Buổi trưa chúng tôi đi quán ăn cơm. Lan muốn ăn mì, Anna muốn ăn cơm với rau xào, Đại Vĩ lấy năm cái bánh bao. Chúng tôi đều uống trà.' },
        { text: '{星期天|xīngqītiān}{兰兰|Lánlan}{和|hé}{大伟|Dàwěi}{去|qù}{王明|Wáng Míng}{家|jiā}。{兰兰|Lánlan}{想|xiǎng}{喝|hē}{茶|chá}，{大伟|Dàwěi}{要|yào}{一|yì}{杯|bēi}{咖啡|kāfēi}。{他们|tāmen}{都|dōu}{想|xiǎng}{吃|chī}{水果|shuǐguǒ}。{王明|Wáng Míng}{家|jiā}{的|de}{苹果|píngguǒ}{很|hěn}{好吃|hǎochī}。', ro: 'Xīngqītiān Lánlan hé Dàwěi qù Wáng Míng jiā. Lánlan xiǎng hē chá, Dàwěi yào yì bēi kāfēi. Tāmen dōu xiǎng chī shuǐguǒ. Wáng Míng jiā de píngguǒ hěn hǎochī.', vi: 'Chủ nhật Lan và Đại Vĩ đến nhà Vương Minh. Lan muốn uống trà, Đại Vĩ lấy một cốc cà phê. Họ đều muốn ăn hoa quả. Táo nhà Vương Minh ngon.' },
        { text: '{安娜|Ānnà}{不|bù}{吃|chī}{早饭|zǎofàn}，{十|shí}{点|diǎn}{她|tā}{很|hěn}{饿|è}。{李老师|Lǐ lǎoshī}{有|yǒu}{两|liǎng}{个|ge}{包子|bāozi}，{一|yí}{个|ge}{是|shì}{肉|ròu}{包子|bāozi}，{一|yí}{个|ge}{是|shì}{菜|cài}{包子|bāozi}。{安娜|Ānnà}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}，{她|tā}{要|yào}{菜|cài}{包子|bāozi}。', ro: 'Ānnà bù chī zǎofàn, shí diǎn tā hěn è. Lǐ lǎoshī yǒu liǎng ge bāozi, yí ge shì ròu bāozi, yí ge shì cài bāozi. Ānnà bù xiǎng chī ròu, tā yào cài bāozi.', vi: 'Anna không ăn sáng, mười giờ cô ấy rất đói. Cô Lý có hai cái bánh bao, một cái nhân thịt, một cái nhân rau. Anna không muốn ăn thịt, cô ấy lấy bánh bao rau.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 9',
      items: [
        m('Chữ nào nghĩa là "uống"?', ['渴', '喝', '吃', '叫'], 1, '喝 hē có bộ 口. 渴 (bộ 氵) là khát, 吃 là ăn, 叫 là gọi.'),
        m('Chữ nào nghĩa là "trà"?', ['茶', '菜', '草', '花'], 0, '茶 chá: dưới 艹 là 人. 菜 là rau, 草 là cỏ, 花 là hoa (hai chữ sau chưa học).'),
        m('Chữ nào có bộ 饣 (đồ ăn)?', ['米', '肉', '饭', '菜'], 2, '饭 = 饣 + 反. 米 và 肉 tự nó là bộ, 菜 có bộ 艹.'),
        m('Bộ 心 (tim) nằm ở chữ nào?', ['想', '杯', '碗', '喝'], 0, '想 = 相 + 心. 杯 có 木, 碗 có 石, 喝 có 口.'),
        m('Chữ 还 gồm hai phần nào?', ['文 + 辶', '木 + 不', '口 + 不', '不 + 辶'], 3, '不 + 辶 = 还. 文 + 辶 = 这 (này); 木 + 不 = 杯 (cốc).'),
        m('Âm Hán Việt của 肉 là gì?', ['PHẠN', 'NHỤC', 'THÁI', 'BAO'], 1, '肉 ròu = NHỤC (cốt nhục). PHẠN là 饭, THÁI là 菜, BAO là 包.'),
        m('Chữ nào có nghĩa là "gạo"?', ['木', '米', '水', '来'], 1, '米 mǐ = 木 thêm hai chấm trên. 木 là cây, 水 là nước, 来 là đến.'),
        m('Hai chữ nào ghép thành "bánh bao"?', ['面 + 包', '杯 + 子', '米 + 饭', '包 + 子'], 3, '包子 = bánh bao. 面包 là bánh mì, 杯子 là cái cốc, 米饭 là cơm.'),
        m('Chữ 碗 (bát) có bộ nào?', ['石 (đá)', '木 (cây)', '土 (đất)', '口 (miệng)'], 0, '碗 = 石 + 宛. 杯 (cốc) mới có bộ 木.'),
        m('Biển quán ghi 中国菜. Quán bán gì?', ['trà Trung Quốc', 'sách Trung Quốc', 'món Trung Quốc', 'rượu Trung Quốc'], 2, '菜 = món ăn. Trà là 茶, sách là 书, rượu là 酒 (từ mở rộng).'),
      ],
    },
    {
      t: 'write',
      id: 'b9-viet-chu',
      title: 'Tập viết 12 chữ của Bài 9',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 水 viết nét sổ móc trước; 还 viết 不 trước, 辶 sau; 想 viết 相 trước, 心 sau cùng.',
      chars: ['水', '包', '肉', '米', '还', '饭', '杯', '茶', '菜', '喝', '碗', '想'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b9-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 9 — kiểu đề HSK 1',
  goal: 'Nghe đúng món ăn, đồ uống và số lượng; bắt được chữ 不 và 都 trong câu; biết người nói chọn món nào sau câu hỏi 还是.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **món**; lần 2 ghi **ai** và **số lượng**. Làm câu hỏi xong mới mở **lời thoại**.',
        'Câu có **还是** nêu hai món nhưng chỉ một món được chọn. Đáp án nằm ở **câu trả lời**, không nằm trong câu hỏi.',
        'Nghe thật kỹ chữ **不** trước 想. Bỏ lỡ một âm bù là hiểu ngược cả câu.',
        '**hē** (uống) cao phẳng; **kě** (khát) xuống trầm rồi lên. **chá** (trà) đi lên; **cài** (rau) rơi xuống.',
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
      id: 'b9-nghe-1',
      title: 'Năm bức tranh ở quán ăn',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{两|liǎng}{杯|bēi}{茶|chá}。', ro: 'Liǎng bēi chá.', vi: 'Hai cốc trà.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{我|wǒ}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。', ro: 'Wǒ xiǎng chī miàntiáor.', vi: 'Tôi muốn ăn mì.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{他|tā}{很|hěn}{渴|kě}。', ro: 'Tā hěn kě.', vi: 'Anh ấy rất khát.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{她们|tāmen}{都|dōu}{喝|hē}{牛奶|niúnǎi}。', ro: 'Tāmen dōu hē niúnǎi.', vi: 'Các cô ấy đều uống sữa.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{这|zhè}{是|shì}{三|sān}{个|ge}{包子|bāozi}。', ro: 'Zhè shì sān ge bāozi.', vi: 'Đây là ba cái bánh bao.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: hai cốc trà trên bàn.', ['Đúng (√)', 'Sai (×)'], 0, '两杯茶 = hai cốc trà → khớp.'),
        m('Câu 2 — Tranh: một người đàn ông chỉ vào bát cơm trong thực đơn.', ['Đúng (√)', 'Sai (×)'], 1, 'Nghe 面条儿 (mì), không phải 米饭 (cơm).'),
        m('Câu 3 — Tranh: một người mồ hôi nhễ nhại, tay với chai nước.', ['Đúng (√)', 'Sai (×)'], 0, '渴 kě = khát → khớp.'),
        m('Câu 4 — Tranh: hai cô gái, một người uống sữa, một người uống cà phê.', ['Đúng (√)', 'Sai (×)'], 1, '都 = đều. Có một người uống cà phê nên câu 她们都喝牛奶 không đúng.'),
        m('Câu 5 — Tranh: đĩa có ba cái bánh bao.', ['Đúng (√)', 'Sai (×)'], 0, '三个包子 = ba cái bánh bao → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b9-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh món được chọn trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{水|shuǐ}？', ro: 'Nǐ xiǎng hē chá háishi hē shuǐ?', vi: 'Bạn muốn uống trà hay uống nước?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{想|xiǎng}{喝|hē}{水|shuǐ}，{谢谢|xièxie}。', ro: 'Wǒ xiǎng hē shuǐ, xièxie.', vi: 'Tôi muốn uống nước, cảm ơn.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{要|yào}{几|jǐ}{碗|wǎn}{米饭|mǐfàn}？', ro: 'Nǐ yào jǐ wǎn mǐfàn?', vi: 'Anh lấy mấy bát cơm?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{我|wǒ}{要|yào}{一|yì}{碗|wǎn}，{她|tā}{要|yào}{两|liǎng}{碗|wǎn}。', ro: 'Wǒ yào yì wǎn, tā yào liǎng wǎn.', vi: 'Tôi lấy một bát, cô ấy lấy hai bát.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{这|zhè}{个|ge}{菜|cài}{好吃|hǎochī}{吗|ma}？', ro: 'Zhè ge cài hǎochī ma?', vi: 'Món này ngon không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{很|hěn}{好吃|hǎochī}，{也|yě}{很|hěn}{便宜|piányi}。', ro: 'Hěn hǎochī, yě hěn piányi.', vi: 'Ngon lắm, cũng rẻ nữa.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{不|bú}{饿|è}{吗|ma}？{你|nǐ}{不|bù}{吃饭|chīfàn}？', ro: 'Nǐ bú è ma? Nǐ bù chīfàn?', vi: 'Bạn không đói à? Bạn không ăn cơm à?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{我|wǒ}{不|bú}{饿|è}，{我|wǒ}{想|xiǎng}{喝|hē}{一|yì}{杯|bēi}{咖啡|kāfēi}。', ro: 'Wǒ bú è, wǒ xiǎng hē yì bēi kāfēi.', vi: 'Tôi không đói, tôi muốn uống một cốc cà phê.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ muốn uống gì?', ['trà', 'nước', 'sữa'], 1, 'Người nữ đáp 我想喝水. 茶 chỉ có trong câu hỏi; sữa không được nhắc tới.'),
        m('Cặp 2: Hai người lấy tất cả mấy bát cơm?', ['3 bát', '1 bát', '2 bát'], 0, 'Anh ấy một bát, cô ấy hai bát: 1 + 2 = 3.'),
        m('Cặp 3: Người nữ thấy món này thế nào?', ['ngon nhưng đắt', 'không ngon', 'ngon và rẻ'], 2, '很好吃，也很便宜. Không có 贵 (đắt) hay 不好吃.'),
        m('Cặp 4: Người nam muốn làm gì?', ['ăn cơm', 'uống cà phê', 'uống nước'], 1, '我不饿 (không đói) nên không ăn; 我想喝一杯咖啡.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: bữa tối của Lan và Anna' },
    {
      t: 'listen',
      id: 'b9-nghe-3',
      title: 'Lan và Anna bàn chuyện bữa tối',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{安娜|Ānnà}，{现在|xiànzài}{六|liù}{点|diǎn}{半|bàn}，{你|nǐ}{饿|è}{吗|ma}？', ro: 'Ānnà, xiànzài liù diǎn bàn, nǐ è ma?', vi: 'Anna, bây giờ sáu rưỡi rồi, bạn đói không?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{很|hěn}{饿|è}。{我们|wǒmen}{去|qù}{饭馆|fànguǎn}{吃|chī}{晚饭|wǎnfàn}，{好|hǎo}{吗|ma}？', ro: 'Wǒ hěn è. Wǒmen qù fànguǎn chī wǎnfàn, hǎo ma?', vi: 'Mình đói lắm. Mình đi quán ăn tối nhé?' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}！{你|nǐ}{想|xiǎng}{吃|chī}{中国|Zhōngguó}{菜|cài}{还是|háishi}{越南|Yuènán}{菜|cài}？', ro: 'Hǎo! Nǐ xiǎng chī Zhōngguó cài háishi Yuènán cài?', vi: 'Được! Bạn muốn ăn món Trung hay món Việt?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{想|xiǎng}{吃|chī}{越南|Yuènán}{菜|cài}。{贵|guì}{吗|ma}？', ro: 'Wǒ xiǎng chī Yuènán cài. Guì ma?', vi: 'Mình muốn ăn món Việt. Có đắt không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{不|bú}{贵|guì}，{一|yì}{碗|wǎn}{面条儿|miàntiáor}{二十|èrshí}{块|kuài}。{大伟|Dàwěi}{也|yě}{去|qù}{吗|ma}？', ro: 'Bú guì, yì wǎn miàntiáor èrshí kuài. Dàwěi yě qù ma?', vi: 'Không đắt, một bát mì 20 tệ. Đại Vĩ cũng đi à?' },
        { who: '安娜', voice: 'zh-nu', text: '{大伟|Dàwěi}{不|bú}{去|qù}，{他|tā}{今天|jīntiān}{晚上|wǎnshang}{工作|gōngzuò}。', ro: 'Dàwěi bú qù, tā jīntiān wǎnshang gōngzuò.', vi: 'Đại Vĩ không đi, tối nay cậu ấy làm việc.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}。{我们|wǒmen}{七|qī}{点|diǎn}{去|qù}。', ro: 'Hǎo. Wǒmen qī diǎn qù.', vi: 'Được. Bảy giờ mình đi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('安娜想吃什么？', ['中国菜', '越南菜', '包子'], 1, 'Anna đáp 我想吃越南菜. 中国菜 chỉ có trong câu hỏi của Lan.'),
        m('一碗面条儿多少钱？', ['二十块', '十二块', '七块'], 0, '一碗面条儿二十块. 十二 (12) đảo chữ với 二十 (20); 七 là giờ đi.'),
        m('大伟为什么 (tại sao) 不去？', ['他不饿。', '他不想吃越南菜。', '他晚上工作。'], 2, '他今天晚上工作. Bài không nói cậu ấy no hay không thích món Việt.'),
        m('她们几点去？', ['六点半', '两点', '七点'], 2, '我们七点去. 六点半 là giờ lúc nói chuyện.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Đại Vĩ kể chuyện ăn uống' },
    {
      t: 'listen',
      id: 'b9-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Đại Vĩ kể ba bữa ăn của mình. Ghi món theo từng bữa: sáng, trưa, tối.',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{是|shì}{美国|Měiguó}{人|rén}。{我|wǒ}{早饭|zǎofàn}{常常|chángcháng}{吃|chī}{面包|miànbāo}{和|hé}{鸡蛋|jīdàn}，{喝|hē}{一|yì}{杯|bēi}{咖啡|kāfēi}{或者|huòzhě}{牛奶|niúnǎi}。', ro: 'Wǒ shì Měiguó rén. Wǒ zǎofàn chángcháng chī miànbāo hé jīdàn, hē yì bēi kāfēi huòzhě niúnǎi.', vi: 'Tôi là người Mỹ. Bữa sáng tôi thường ăn bánh mì và trứng, uống một cốc cà phê hoặc sữa.' },
        { who: '大伟', voice: 'zh-nam', text: '{中午|zhōngwǔ}{我|wǒ}{和|hé}{朋友|péngyou}{去|qù}{饭馆|fànguǎn}。{我|wǒ}{常常|chángcháng}{吃|chī}{包子|bāozi}，{兰兰|Lánlan}{常常|chángcháng}{吃|chī}{面条儿|miàntiáor}。', ro: 'Zhōngwǔ wǒ hé péngyou qù fànguǎn. Wǒ chángcháng chī bāozi, Lánlan chángcháng chī miàntiáor.', vi: 'Buổi trưa tôi và bạn đi quán ăn. Tôi thường ăn bánh bao, Lan thường ăn mì.' },
        { who: '大伟', voice: 'zh-nam', text: '{我们|wǒmen}{都|dōu}{喝|hē}{茶|chá}，{一|yì}{杯|bēi}{茶|chá}{三|sān}{块|kuài}{钱|qián}。', ro: 'Wǒmen dōu hē chá, yì bēi chá sān kuài qián.', vi: 'Chúng tôi đều uống trà, một cốc trà 3 tệ.' },
        { who: '大伟', voice: 'zh-nam', text: '{晚饭|wǎnfàn}{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}，{我|wǒ}{吃|chī}{菜|cài}{和|hé}{米饭|mǐfàn}。', ro: 'Wǎnfàn wǒ bù xiǎng chī ròu, wǒ chī cài hé mǐfàn.', vi: 'Bữa tối tôi không muốn ăn thịt, tôi ăn rau và cơm.' },
        { who: '大伟', voice: 'zh-nam', text: '{中国|Zhōngguó}{菜|cài}{真|zhēn}{好吃|hǎochī}！{我|wǒ}{很|hěn}{想|xiǎng}{请|qǐng}{妈妈|māma}{来|lái}{中国|Zhōngguó}{吃饭|chīfàn}。', ro: 'Zhōngguó cài zhēn hǎochī! Wǒ hěn xiǎng qǐng māma lái Zhōngguó chīfàn.', vi: 'Món Trung Quốc ngon thật! Tôi rất muốn mời mẹ sang Trung Quốc ăn cơm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('大伟早饭吃什么？', ['面包和鸡蛋', '包子和鸡蛋', '面条儿和菜'], 0, '早饭常常吃面包和鸡蛋. 包子 là bữa trưa của cậu ấy, 面条儿 là món của Lan.'),
        m('谁常常吃面条儿？', ['大伟', '兰兰', '安娜'], 1, '兰兰常常吃面条儿. Anna không được nhắc tới.'),
        m('一杯茶多少钱？', ['三块', '两块', '四块'], 0, '一杯茶三块钱.'),
        m('大伟晚饭吃什么？', ['肉和米饭', '面包和菜', '菜和米饭'], 2, '晚饭我不想吃肉，我吃菜和米饭: chữ 不 loại 肉.'),
        m('Đại Vĩ muốn mời ai sang Trung Quốc?', ['姐姐', '妈妈', '老师'], 1, '我很想请妈妈来中国吃饭: 请 + người + động từ = mời ai làm gì.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b9-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 9 — gọi món, mời nước, nói mình muốn gì',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về ăn uống; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tự gọi một bữa trong 30 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **喝 hē / 渴 kě** · **茶 chá** (cuộn lưỡi, đi lên) · **肉 ròu** (r cuộn lưỡi, không đọc "dâu") · **水 shuǐ** · **想 xiǎng** · **面条儿 miàntiáor**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 9.',
        'Cuối bài: trả lời 5 câu hỏi về bữa ăn **thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b9-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{真|zhēn}{好吃|hǎochī}！', ipa: 'Zhēn hǎochī!', vi: 'Ngon thật! — hǎo xuống trầm, chī cao phẳng' },
        { text: '{请|qǐng}{喝|hē}{茶|chá}！', ipa: 'Qǐng hē chá!', vi: 'Mời uống trà! — qǐng hē chá: 3–1–2' },
        { text: '{我|wǒ}{很|hěn}{渴|kě}。', ipa: 'Wǒ hěn kě.', vi: 'Tôi khát lắm. — ba thanh 3 liền nhau, đọc wó hén kě hoặc wǒ hén kě' },
        { text: '{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ipa: 'Nǐ xiǎng chī shénme?', vi: 'Bạn muốn ăn gì? — nǐ xiǎng đọc thành ní xiǎng' },
        { text: '{我|wǒ}{想|xiǎng}{喝|hē}{水|shuǐ}。', ipa: 'Wǒ xiǎng hē shuǐ.', vi: 'Tôi muốn uống nước. — shuǐ xuống trầm' },
        { text: '{我|wǒ}{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}。', ipa: 'Wǒ bù xiǎng chī ròu.', vi: 'Tôi không muốn ăn thịt. — bù xiǎng: 不 giữ thanh 4' },
        { text: '{来|lái}{一|yì}{碗|wǎn}{米饭|mǐfàn}。', ipa: 'Lái yì wǎn mǐfàn.', vi: 'Cho một bát cơm. — yì wǎn mǐfàn' },
        { text: '{请|qǐng}{给|gěi}{我|wǒ}{一|yì}{杯|bēi}{茶|chá}。', ipa: 'Qǐng gěi wǒ yì bēi chá.', vi: 'Làm ơn cho tôi một cốc trà. — yì bēi' },
        { text: '{你|nǐ}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ipa: 'Nǐ hē chá háishi hē kāfēi?', vi: 'Bạn uống trà hay uống cà phê? — háishi: chữ sau nhẹ' },
        { text: '{我|wǒ}{喝|hē}{牛奶|niúnǎi}{或者|huòzhě}{咖啡|kāfēi}。', ipa: 'Wǒ hē niúnǎi huòzhě kāfēi.', vi: 'Tôi uống sữa hoặc cà phê. — huòzhě: 4–3' },
        { text: '{我们|wǒmen}{都|dōu}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。', ipa: 'Wǒmen dōu xiǎng chī miàntiáor.', vi: 'Chúng tôi đều muốn ăn mì. — dōu cao phẳng' },
        { text: '{这|zhè}{杯|bēi}{茶|chá}{真|zhēn}{好喝|hǎohē}，{谢谢|xièxie}{你|nǐ}！', ipa: 'Zhè bēi chá zhēn hǎohē, xièxie nǐ!', vi: 'Cốc trà này ngon thật, cảm ơn bạn!' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu ăn uống',
      items: [
        '**3 + 3 → 2 + 3**: 我想 wǒ xiǎng đọc wó xiǎng, 你想 nǐ xiǎng đọc ní xiǎng, 给我 gěi wǒ đọc géi wǒ. Pinyin trong bài vẫn ghi theo từ điển.',
        '**不想** đọc **bù xiǎng** (想 thanh 3, 不 giữ nguyên); **不要, 不饿** đọc **bú yào, bú è** (chữ sau thanh 4).',
        '**一杯, 一碗, 一瓶** đều đọc **yì** (chữ sau thanh 1, 3, 2); 一个 yí ge đọc **yí ge**.',
        '**h** trong 喝, 好 bật từ cổ họng, xát nhẹ như chữ "kh" tiếng Việt nhưng êm hơn; **k** trong 渴 thì bật hơi mạnh.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói HSKK sơ cấp hay hỏi về ăn uống: ăn sáng món gì, thích món nào hơn, thường ăn ở đâu. Đọc mẫu đối đáp dưới đây. Câu trả lời nào cũng nói rõ **món gì** và thêm **một chi tiết** (mấy giờ, với ai, ngon không).',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{早饭|zǎofàn}{常常|chángcháng}{吃|chī}{什么|shénme}？', ro: 'Nǐ zǎofàn chángcháng chī shénme?', vi: 'Bữa sáng em thường ăn gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{常常|chángcháng}{吃|chī}{一|yí}{个|ge}{面包|miànbāo}，{喝|hē}{一|yì}{杯|bēi}{牛奶|niúnǎi}。', ro: 'Wǒ chángcháng chī yí ge miànbāo, hē yì bēi niúnǎi.', vi: 'Em thường ăn một cái bánh mì, uống một cốc sữa ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Nǐ hē chá háishi hē kāfēi?', vi: 'Em uống trà hay cà phê?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{喝|hē}{茶|chá}，{我|wǒ}{不|bù}{喝|hē}{咖啡|kāfēi}。', ro: 'Wǒ hē chá, wǒ bù hē kāfēi.', vi: 'Em uống trà, em không uống cà phê ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{中国|Zhōngguó}{菜|cài}{好吃|hǎochī}{吗|ma}？', ro: 'Zhōngguó cài hǎochī ma?', vi: 'Món Trung Quốc ngon không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{很|hěn}{好吃|hǎochī}，{我|wǒ}{常常|chángcháng}{吃|chī}{包子|bāozi}{和|hé}{面条儿|miàntiáor}。', ro: 'Hěn hǎochī, wǒ chángcháng chī bāozi hé miàntiáor.', vi: 'Ngon ạ, em hay ăn bánh bao và mì.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{的|de}{朋友|péngyou}{也|yě}{吃|chī}{中国|Zhōngguó}{菜|cài}{吗|ma}？', ro: 'Nǐ de péngyou yě chī Zhōngguó cài ma?', vi: 'Bạn của em cũng ăn món Trung Quốc à?' },
        { who: 'Thí sinh', role: 'candidate', text: '{对|duì}，{我们|wǒmen}{都|dōu}{吃|chī}{中国|Zhōngguó}{菜|cài}。', ro: 'Duì, wǒmen dōu chī Zhōngguó cài.', vi: 'Vâng, bọn em đều ăn món Trung Quốc ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{今天|jīntiān}{晚上|wǎnshang}{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Jīntiān wǎnshang nǐ xiǎng chī shénme?', vi: 'Tối nay em muốn ăn gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{今天|jīntiān}{晚上|wǎnshang}{我|wǒ}{想|xiǎng}{吃|chī}{米饭|mǐfàn}{和|hé}{鸡蛋|jīdàn}，{不|bù}{想|xiǎng}{吃|chī}{肉|ròu}。', ro: 'Jīntiān wǎnshang wǒ xiǎng chī mǐfàn hé jīdàn, bù xiǎng chī ròu.', vi: 'Tối nay em muốn ăn cơm với trứng, không muốn ăn thịt ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về ăn uống',
      items: [
        'Gặp câu hỏi 还是, trả lời bằng **câu chọn đủ động từ**: 我喝茶. Đừng chỉ nói 茶 hay 是.',
        'Muốn câu dài thêm: nối món thứ hai bằng **和**, nêu khả năng khác bằng **或者**, thêm ý bằng **也**.',
        'Không biết tên món bằng tiếng Trung thì nói loại món: 越南菜 Yuènán cài, 肉 ròu, 菜 cài, 面条儿 miàntiáor. Người nghe vẫn hiểu.',
        'Khen ngon: ăn thì 好吃, uống thì 好喝. Lẫn hai chữ này là lỗi người chấm nghe ra ngay.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **về bữa ăn thật của bạn**, rồi nghe lại để kiểm tra lượng từ và thanh điệu. Sau đó thử tự gọi một bữa 30 giây: **chào chủ quán → gọi món → gọi đồ uống → hỏi tổng tiền → cảm ơn**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{早饭|zǎofàn}{吃|chī}{什么|shénme}？', ro: 'Nǐ zǎofàn chī shénme?', vi: 'Bữa sáng bạn ăn gì? → 我早饭吃…。' },
        { en: '{你|nǐ}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？', ro: 'Nǐ hē chá háishi hē kāfēi?', vi: 'Bạn uống trà hay cà phê? → 我喝…。' },
        { en: '{你|nǐ}{现在|xiànzài}{饿|è}{吗|ma}？', ro: 'Nǐ xiànzài è ma?', vi: 'Bây giờ bạn đói không? → 我很饿 / 我不饿。' },
        { en: '{越南|Yuènán}{菜|cài}{好吃|hǎochī}{吗|ma}？', ro: 'Yuènán cài hǎochī ma?', vi: 'Món Việt Nam ngon không? → …很好吃。' },
        { en: '{今天|jīntiān}{晚上|wǎnshang}{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Jīntiān wǎnshang nǐ xiǎng chī shénme?', vi: 'Tối nay bạn muốn ăn gì? → 我想吃…。' },
      ],
    },
    {
      t: 'speak',
      id: 'b9-noi-ghi-am',
      part: '1',
      questions: ['你早饭吃什么？', '你喝茶还是喝咖啡？', '你现在饿吗？', '越南菜好吃吗？', '今天晚上你想吃什么？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b9-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 9 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 9: nói muốn và không muốn, hỏi chọn bằng 还是, kể khả năng bằng 或者, dùng đúng 杯/碗/瓶/个, đặt 都 đúng chỗ và đọc hiểu một đoạn về ăn uống.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng).',
        'Ô pinyin: gõ **có dấu** (hǎochī) hoặc **dạng số** (hao3chi1). Pinyin viết theo từ điển, riêng 不 và 一 viết theo cách đọc.',
        'Công thức cốt lõi: **S + (不) 想 + V** · **A 还是 B？ / A 或者 B** · **số + 杯/碗/瓶 + món** · **来 / 请给我 + …** · **S + (也) 都 + V**.',
        'Đạt ≥ 80% → sang Bài 10. Dưới 70% → ôn kỹ Ngữ pháp ① (想 và 要) và ② (还是 và 或者).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b9-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '想 · 还是 / 或者 · 杯 / 碗 / 瓶 · 来 / 请给我 · 都 · 好吃 / 好喝',
      items: [
        { q: 'Tôi muốn uống trà.', answers: ['我想喝茶。'], hint: '想 · 喝 · 茶' },
        { q: 'Bạn muốn ăn gì?', answers: ['你想吃什么？'], hint: '想 · 吃 · 什么' },
        { q: 'Tôi không muốn ăn thịt.', answers: ['我不想吃肉。'], hint: '不想 · 吃 · 肉' },
        { q: 'Bạn uống trà hay uống cà phê?', answers: ['你喝茶还是喝咖啡？', '你喝茶还是咖啡？', '你喝咖啡还是喝茶？', '你喝咖啡还是茶？'], hint: '喝 · 还是' },
        { q: 'Cho hai bát mì. (gọi món, bắt đầu bằng 来)', answers: ['来两碗面条儿。', '来两碗面条。'], hint: '来 · 两碗 · 面条儿' },
        { q: 'Làm ơn cho tôi một cốc nước.', answers: ['请给我一杯水。'], hint: '请给我 · 一杯 · 水' },
        { q: 'Chúng tôi đều là học sinh.', answers: ['我们都是学生。'], hint: '都 · 是' },
        { q: 'Cốc trà này ngon thật!', answers: ['这杯茶真好喝！'], hint: '这杯茶 · 真 · 好喝' },
        { q: 'Buổi sáng tôi uống sữa hoặc cà phê.', answers: ['我早上喝牛奶或者咖啡。', '早上我喝牛奶或者咖啡。', '我早上喝咖啡或者牛奶。', '早上我喝咖啡或者牛奶。', '我早上喝牛奶或者喝咖啡。'], hint: '早上 · 喝 · 或者' },
        { q: 'Bây giờ tôi rất đói.', answers: ['我现在很饿。', '现在我很饿。'], hint: '现在 · 很 · 饿' },
        { q: 'Mời ăn hoa quả!', answers: ['请吃水果！'], hint: '请 · 吃 · 水果' },
        { q: 'Lan và Anna đều không uống cà phê.', answers: ['兰兰和安娜都不喝咖啡。'], hint: 'A 和 B · 都不 · 喝' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b9-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '喝 hē / 渴 kě · 茶 chá / 菜 cài · 不想 bù xiǎng · 一杯 yì bēi',
      items: [
        { q: '喝 (uống)', answers: py('hē', 'he1'), hint: 'thanh 1' },
        { q: '渴 (khát)', answers: py('kě', 'ke3'), hint: 'thanh 3' },
        { q: '茶 (trà)', answers: py('chá', 'cha2'), hint: 'thanh 2' },
        { q: '好吃 (ngon)', answers: py('hǎochī', 'hao3chi1', 'hǎo chī', 'hao3 chi1'), hint: '3 + 1' },
        { q: '米饭 (cơm)', answers: py('mǐfàn', 'mi3fan4', 'mǐ fàn', 'mi3 fan4'), hint: '3 + 4' },
        { q: '还是 (hay, trong câu hỏi)', answers: py('háishi', 'hai2shi', 'hai2shi5', 'hái shi', 'hai2 shi', 'hai2 shi5', 'háishì', 'hai2shi4', 'hái shì', 'hai2 shi4'), hint: '2 + nhẹ' },
        { q: '不想 (không muốn)', answers: py('bù xiǎng', 'bu4 xiang3', 'bùxiǎng', 'bu4xiang3'), hint: '不 giữ thanh 4 trước thanh 3' },
        { q: '一杯 (một cốc)', answers: py('yì bēi', 'yi4 bei1', 'yìbēi', 'yi4bei1'), hint: '一 đọc thanh 4 trước thanh 1' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b9-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 你要大的（　）小的？', ['或者', '都', '还是', '也'], 2, 'Câu hỏi chọn → 还是. 或者 dùng trong câu kể; 都 và 也 không nối hai lựa chọn.'),
        m('Chọn từ đúng: 我想喝水（　）茶，都可以。(kể hai khả năng; 都可以 = cái nào cũng được)', ['还是', '或者', '很', '吗'], 1, 'Câu kể nêu hai khả năng → 或者. 还是 dành cho câu hỏi chọn.'),
        m('Bạn khát, nói gì với bạn mình?', ['我很渴，我想喝水。', '我很饿，我想喝水。', '我很喝，我想渴水。', '我很渴，我想吃水。'], 0, '渴 = khát, 喝 = uống. 饿 là đói; 喝 không đứng sau 很 như tính từ; nước thì "uống", không 吃.'),
        m('Lượng từ nào đúng: 三（　）鸡蛋？', ['杯', '碗', '个', '瓶'], 2, 'Trứng đếm từng quả → 个. 杯, 碗, 瓶 là đồ đựng nước, cơm, chai.'),
        m('Chủ nhà mời 请喝茶！ Bạn không khát. Trả lời lịch sự:', ['谢谢，我不渴。', '我不要去。', '不是，我渴。', '不客气。'], 0, 'Cảm ơn rồi nói lý do. 我不要去 là "không chịu đi"; 我渴 là "tôi khát", ngược ý; 不客气 là đáp lời cảm ơn.'),
        m('Câu nào nghĩa là "Không phải tất cả họ đều là người Trung Quốc"?', ['他们都不是中国人。', '他们都是中国人。', '他们也都是中国人。', '他们不都是中国人。'], 3, '不都 = không phải tất cả. 都不是 là không ai là người Trung Quốc.'),
        m('Trong câu 我想妈妈, chữ 想 nghĩa là gì?', ['muốn', 'nhớ', 'nghĩ ra', 'mời'], 1, '想 + người = nhớ. "Muốn" cần động từ theo sau.'),
        m('一碗面条儿十五块，两杯茶六块。一共多少钱？', ['十五块', '二十一块', '二十块', '三十块'], 1, '15 + 6 = 21 tệ. Giá 6 tệ là của cả hai cốc trà.'),
        m('Câu nào **sai**?', ['我要一碗米饭。', '我想吃一碗米饭。', '请给我一碗米饭。', '我想一碗米饭。'], 3, '想 (muốn) phải có động từ theo sau: 想吃. Muốn lấy món thì dùng 要.'),
        m('"Bánh bao thịt" nói thế nào?', ['肉包子', '包子肉', '肉的包', '面包肉'], 0, 'Tên nhân đứng trước 包子. 面包 là bánh mì.'),
        m('Bà chủ hỏi 还要什么？ Bà muốn biết gì?', ['Bạn trả lại cái gì', 'Bạn muốn uống hay ăn', 'Bạn còn lấy gì nữa không', 'Bạn có bao nhiêu tiền'], 2, '还 hái = còn, nữa. Nghĩa "trả lại" là âm huán, không dùng ở đây; hỏi chọn thì phải có 还是.'),
        m('Câu nào đặt 不 đúng chỗ để nói "Tôi không muốn uống sữa"?', ['我想不喝牛奶。', '我想喝不牛奶。', '不我想喝牛奶。', '我不想喝牛奶。'], 3, '不 đứng trước 想. Ba câu còn lại đặt 不 sai chỗ.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b9-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Bạn muốn uống gì?', chips: ['{你|nǐ}', '{想|xiǎng}', '{喝|hē}', '{什么|shénme}', '{吗|ma}'], answer: ['{你|nǐ}', '{想|xiǎng}', '{喝|hē}', '{什么|shénme}'], ro: 'Nǐ xiǎng hē shénme?' },
        { vi: 'Tôi lấy ba bánh bao rau.', chips: ['{我|wǒ}', '{要|yào}', '{三|sān}', '{个|ge}', '{菜|cài}', '{包子|bāozi}', '{杯|bēi}'], answer: ['{我|wǒ}', '{要|yào}', '{三|sān}', '{个|ge}', '{菜|cài}', '{包子|bāozi}'], ro: 'Wǒ yào sān ge cài bāozi.' },
        { vi: 'Bạn đi buổi sáng hay buổi chiều?', chips: ['{你|nǐ}', '{上午|shàngwǔ}', '{去|qù}', '{还是|háishi}', '{下午|xiàwǔ}', '{去|qù}', '{或者|huòzhě}'], answer: ['{你|nǐ}', '{上午|shàngwǔ}', '{去|qù}', '{还是|háishi}', '{下午|xiàwǔ}', '{去|qù}'], alt: [['{你|nǐ}', '{下午|xiàwǔ}', '{去|qù}', '{还是|háishi}', '{上午|shàngwǔ}', '{去|qù}']], ro: 'Nǐ shàngwǔ qù háishi xiàwǔ qù?' },
        { vi: 'Vương Minh không muốn ăn mì.', chips: ['{王明|Wáng Míng}', '{不|bù}', '{想|xiǎng}', '{吃|chī}', '{面条儿|miàntiáor}', '{没有|méiyǒu}'], answer: ['{王明|Wáng Míng}', '{不|bù}', '{想|xiǎng}', '{吃|chī}', '{面条儿|miàntiáor}'], ro: 'Wáng Míng bù xiǎng chī miàntiáor.' },
        { vi: 'Mấy món này đều ngon.', chips: ['{这些|zhèxiē}', '{菜|cài}', '{都|dōu}', '{很|hěn}', '{好吃|hǎochī}', '{好喝|hǎohē}'], answer: ['{这些|zhèxiē}', '{菜|cài}', '{都|dōu}', '{很|hěn}', '{好吃|hǎochī}'], ro: 'Zhèxiē cài dōu hěn hǎochī.' },
        { vi: 'Hai cốc cà phê này là của ai?', chips: ['{这|zhè}', '{两|liǎng}', '{杯|bēi}', '{咖啡|kāfēi}', '{是|shì}', '{谁|shéi}', '{的|de}', '{二|èr}'], answer: ['{这|zhè}', '{两|liǎng}', '{杯|bēi}', '{咖啡|kāfēi}', '{是|shì}', '{谁|shéi}', '{的|de}'], ro: 'Zhè liǎng bēi kāfēi shì shéi de?' },
        { vi: 'Chúng tôi đều không đói.', chips: ['{我们|wǒmen}', '{都|dōu}', '{不|bú}', '{饿|è}', '{渴|kě}'], answer: ['{我们|wǒmen}', '{都|dōu}', '{不|bú}', '{饿|è}'], ro: 'Wǒmen dōu bú è.' },
        { vi: 'Mời bạn đến nhà tôi ăn cơm!', chips: ['{请|qǐng}', '{来|lái}', '{我|wǒ}', '{家|jiā}', '{吃饭|chīfàn}', '{还是|háishi}'], answer: ['{请|qǐng}', '{来|lái}', '{我|wǒ}', '{家|jiā}', '{吃饭|chīfàn}'], ro: 'Qǐng lái wǒ jiā chīfàn!' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b9-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '想 + V · 还是 không 吗 · 或者 trong câu kể · lượng từ · vị trí của 都',
      items: [
        { q: '~~我想一杯咖啡。~~ (Cho tôi một cốc cà phê.)', answers: ['我要一杯咖啡。', '我想要一杯咖啡。', '我想喝一杯咖啡。'], hint: 'Trước món đồ không dùng 想' },
        { q: '~~你喝茶还是喝水吗？~~ (Bạn uống trà hay uống nước?)', answers: ['你喝茶还是喝水？'], hint: 'Đã có 还是 thì bỏ 吗' },
        { q: '~~都我们去饭馆。~~ (Chúng tôi đều đi quán ăn.)', answers: ['我们都去饭馆。'], hint: '都 đứng sau chủ ngữ' },
        { q: '~~我吃二碗米饭。~~ (Tôi ăn hai bát cơm.)', answers: ['我吃两碗米饭。'], hint: 'Trước lượng từ dùng 两' },
        { q: '~~这杯茶很好吃。~~ (Cốc trà này ngon.)', answers: ['这杯茶很好喝。'], hint: 'Đồ uống khen gì?' },
        { q: '~~我早上喝牛奶还是咖啡。~~ (Buổi sáng tôi uống sữa hoặc cà phê.)', answers: ['我早上喝牛奶或者咖啡。', '早上我喝牛奶或者咖啡。'], hint: 'Câu kể, không phải câu hỏi' },
        { q: '~~他们都也想吃水果。~~ (Họ cũng đều muốn ăn hoa quả.)', answers: ['他们也都想吃水果。'], hint: 'Thứ tự của 也 và 都' },
        { q: '~~我很喝，请给我水。~~ (Tôi khát lắm, làm ơn cho tôi nước.)', answers: ['我很渴，请给我水。', '我很渴，请给我一杯水。'], hint: '"Khát" có bộ 氵' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Lan mời bạn ăn món Việt',
      intro: 'Lan viết về bữa trưa Chủ nhật. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{今天|jīntiān}{是|shì}{星期天|xīngqītiān}。{中午|zhōngwǔ}{我|wǒ}{请|qǐng}{朋友|péngyou}{吃|chī}{越南|Yuènán}{菜|cài}。{安娜|Ānnà}、{大伟|Dàwěi}{和|hé}{王明|Wáng Míng}{都|dōu}{来|lái}。' },
        { label: 'B', text: '{王明|Wáng Míng}{很|hěn}{想|xiǎng}{吃|chī}{面条儿|miàntiáor}。{安娜|Ānnà}{不|bù}{吃|chī}{肉|ròu}，{她|tā}{想|xiǎng}{吃|chī}{菜|cài}{和|hé}{鸡蛋|jīdàn}。{面条儿|miàntiáor}{和|hé}{菜|cài}，{大伟|Dàwěi}{都|dōu}{想|xiǎng}{吃|chī}。{我们|wǒmen}{要|yào}{三|sān}{碗|wǎn}{面条儿|miàntiáor}、{两|liǎng}{个|ge}{菜|cài}{和|hé}{一|yì}{碗|wǎn}{米饭|mǐfàn}。' },
        { label: 'C', text: '“{你们|nǐmen}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{咖啡|kāfēi}？{越南|Yuènán}{咖啡|kāfēi}{很|hěn}{好喝|hǎohē}！”{大伟|Dàwěi}{和|hé}{王明|Wáng Míng}{都|dōu}{喝|hē}{咖啡|kāfēi}，{我|wǒ}{和|hé}{安娜|Ānnà}{喝|hē}{茶|chá}。{一共|yígòng}{一百零八|yìbǎi líng bā}{块|kuài}，{不|bú}{贵|guì}。{他们|tāmen}{都|dōu}{很|hěn}{高兴|gāoxìng}。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b9-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('兰兰请朋友吃什么？', ['中国菜', '美国菜', '越南菜'], 2, 'Đoạn A: 我请朋友吃越南菜.'),
        m('谁不吃肉？', ['安娜', '王明', '大伟'], 0, 'Đoạn B: 安娜不吃肉. Vương Minh muốn ăn mì; Đại Vĩ món nào cũng muốn ăn.'),
        m('他们要几碗面条儿？', ['两碗', '三碗', '一碗'], 1, 'Đoạn B: 三碗面条儿. Hai là số món (两个菜), một là số bát cơm.'),
        m('谁喝咖啡？', ['大伟和王明', '兰兰和安娜', '安娜和大伟'], 0, 'Đoạn C: 大伟和王明都喝咖啡，我和安娜喝茶 (我 là Lan).'),
        m('Câu nào **đúng** với bài đọc?', ['Đại Vĩ không muốn ăn gì.', 'Hôm nay là thứ Bảy.', 'Bữa ăn hết 108 tệ.'], 2, 'Đoạn C: 一共一百零八块. 大伟都想吃 (món nào cậu ấy cũng muốn ăn); hôm nay là 星期天, Chủ nhật.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 9',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 9', 'Sang Bài 10 (你在哪儿 — vị trí, 在, 这儿/那儿, 上下里). Gọi 📞 CuongMini đóng vai chủ quán, bạn gọi một bữa cho hai người.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "想 hay 要?" và bảng "Món nào — lượng từ nào?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ① (想 + động từ) và ② (还是 / 或者), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_9: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
