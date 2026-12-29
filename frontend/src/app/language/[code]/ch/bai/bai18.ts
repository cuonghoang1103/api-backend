/**
 * Bài 18 — HSK 1 · 身体: sức khoẻ, 我头疼, 怎么了/怎么样, 有点儿 ↔ 一点儿, 应该/最好, 请一天假, 一天三次, 每…都, 别…了 (khoá CH).
 *
 * Phạm vi: từ Bài 1–17 + 身体, 身上, 病, 生病, 看病, 请假, 睡, 每, 起来, 记得, 没什么.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 头, 脸, 眼睛, 牙, 肚子, 脚, 疼, 感冒, 发烧, 咳嗽, 舒服, 有点儿, 大夫, 药, 药店, 应该, 小心, 健康, 运动.
 * Chưa dùng bổ ngữ 得 (chỉ nhận trong đáp án dịch), 以后/以前, 如果…就, 但是 (Bài 20).
 *
 * Quy ước pinyin như Bài 0–17. 舒服 shūfu, 眼睛 yǎnjing, 肚子 dùzi, 咳嗽 késou, 大夫 dàifu (âm cuối đọc nhẹ).
 *
 * Nhân vật như Bài 17. Sự thật mới chốt ở Bài 18: sau hôm đi công viên Đại Vĩ bị cảm, xin nghỉ một ngày; Anna bị cảm sau đó, cũng nghỉ một ngày;
 * cô Lý bơi một tuần ba lần.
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
  id: 'b18-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 你怎么了？— Không khoẻ, mua thuốc, xin nghỉ học',
  goal: 'Hỏi thăm sức khoẻ, nói chỗ nào đau, mệt tới đâu, khuyên người khác nên làm gì và xin nghỉ một ngày.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 18 học gì',
      items: [
        'Hỏi thăm: **你怎么了？ Nǐ zěnme le?** (Bạn sao thế?) · **你身体怎么样？ Nǐ shēntǐ zěnmeyàng?** (Sức khoẻ bạn thế nào?)',
        'Đau ở đâu: người + chỗ đau + **疼**: **我头疼。 Wǒ tóu téng.** (Tôi đau đầu.)',
        'Hơi, hơi bị: **有点儿 + tính từ**: **我有点儿累。 Wǒ yǒudiǎnr lèi.** (Tôi hơi mệt.)',
        'Khuyên: **应该 + động từ**: **你应该休息。 Nǐ yīnggāi xiūxi.** (Bạn nên nghỉ ngơi.)',
        'Xin nghỉ: **我想请一天假。 Wǒ xiǎng qǐng yì tiān jià.** (Em muốn xin nghỉ một ngày.)',
      ],
    },
    { t: 'h', text: 'Học xong Bài 18 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Bạn cùng lớp trông mệt', 'Hỏi thăm, nói chỗ đau, khuyên nghỉ', '你怎么了？我头疼。'],
        ['2. Ở hiệu thuốc', 'Tả bệnh, hỏi uống thuốc mấy lần', '这个药一天吃几次？'],
        ['3. Gọi cho cô giáo', 'Xin nghỉ học, nhận lời dặn', '老师，我想请一天假。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Bài này dạy cách **nói về sức khoẻ**, không phải lời khuyên y tế. Khi ốm thật, hãy đi khám.',
    },
    { t: 'h', text: 'Tình huống 1 — Đại Vĩ bị làm sao thế?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai trong lớp. Hôm thứ Bảy đi công viên trời lạnh, Đại Vĩ lại mặc ít. Lan thấy cậu gục đầu xuống bàn.',
    },
    {
      t: 'dialogue',
      title: '你怎么了？— Bạn sao thế?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{大伟|Dàwěi}，{你|nǐ}{怎么|zěnme}{了|le}？', ro: 'Dàwěi, nǐ zěnme le?', vi: 'Đại Vĩ, bạn sao thế?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{有点儿|yǒudiǎnr}{不|bù}{舒服|shūfu}。{我|wǒ}{头|tóu}{疼|téng}，{也|yě}{有点儿|yǒudiǎnr}{冷|lěng}。', ro: 'Wǒ yǒudiǎnr bù shūfu. Wǒ tóu téng, yě yǒudiǎnr lěng.', vi: 'Mình hơi khó chịu. Mình đau đầu, cũng hơi lạnh.' },
        { who: '兰兰 Lan', role: 'a', text: '{你|nǐ}{是|shì}{不|bu}{是|shì}{感冒|gǎnmào}{了|le}？{你|nǐ}{咳嗽|késou}{吗|ma}？', ro: 'Nǐ shì bu shì gǎnmào le? Nǐ késou ma?', vi: 'Có phải bạn bị cảm rồi không? Bạn có ho không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{有点儿|yǒudiǎnr}{咳嗽|késou}。{我|wǒ}{昨天|zuótiān}{晚上|wǎnshang}{睡|shuì}{了|le}{四|sì}{个|ge}{小时|xiǎoshí}。', ro: 'Yǒudiǎnr késou. Wǒ zuótiān wǎnshang shuì le sì ge xiǎoshí.', vi: 'Hơi ho. Tối qua mình ngủ được bốn tiếng.' },
        { who: '兰兰 Lan', role: 'a', text: '{你|nǐ}{应该|yīnggāi}{回|huí}{宿舍|sùshè}{休息|xiūxi}。{你|nǐ}{吃|chī}{药|yào}{了|le}{吗|ma}？', ro: 'Nǐ yīnggāi huí sùshè xiūxi. Nǐ chī yào le ma?', vi: 'Bạn nên về ký túc xá nghỉ. Bạn uống thuốc chưa?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{还|hái}{没|méi}{吃|chī}{呢|ne}。{我|wǒ}{没有|méiyǒu}{药|yào}。', ro: 'Hái méi chī ne. Wǒ méiyǒu yào.', vi: 'Chưa uống. Mình không có thuốc.' },
        { who: '兰兰 Lan', role: 'a', text: '{那|nà}{我|wǒ}{跟|gēn}{你|nǐ}{一起|yìqǐ}{去|qù}{药店|yàodiàn}{吧|ba}。{你|nǐ}{别|bié}{上课|shàngkè}{了|le}。', ro: 'Nà wǒ gēn nǐ yìqǐ qù yàodiàn ba. Nǐ bié shàngkè le.', vi: 'Vậy mình đi hiệu thuốc cùng bạn nhé. Bạn đừng lên lớp nữa.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{谢谢|xièxie}{你|nǐ}，{兰兰|Lánlan}。{我们|wǒmen}{走|zǒu}{慢|màn}{一点儿|yìdiǎnr}{吧|ba}。', ro: 'Xièxie nǐ, Lánlan. Wǒmen zǒu màn yìdiǎnr ba.', vi: 'Cảm ơn bạn, Lan. Bọn mình đi chậm một chút nhé.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**你怎么了？ Nǐ zěnme le?** = bạn sao thế? Hỏi khi thấy có gì không ổn. Khác **怎么样**, câu hỏi thăm chung.',
        '**我头疼 wǒ tóu téng** = tôi đau đầu. Trật tự: người + bộ phận + 疼, ngược với tiếng Việt "đau đầu".',
        '**有点儿不舒服 yǒudiǎnr bù shūfu** = hơi khó chịu trong người. 有点儿 đứng **trước** tính từ và thường mang ý không vui.',
        '**睡了四个小时 shuì le sì ge xiǎoshí** 睡 đứng một mình được, giống 吃, 喝.',
        '**你应该回宿舍休息 nǐ yīnggāi huí sùshè xiūxi** 应该 đứng trước động từ.',
        '**走慢一点儿 zǒu màn yìdiǎnr** = đi chậm một chút. 一点儿 đứng **sau** tính từ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{怎么|zěnme}{了|le}？', ro: 'Nǐ zěnme le?', vi: 'Bạn sao thế?' },
        { en: '{我|wǒ}{有点儿|yǒudiǎnr}{不|bù}{舒服|shūfu}。', ro: 'Wǒ yǒudiǎnr bù shūfu.', vi: 'Tôi hơi khó chịu.' },
        { en: '{我|wǒ}{头|tóu}{疼|téng}。', ro: 'Wǒ tóu téng.', vi: 'Tôi đau đầu.' },
        { en: '{你|nǐ}{感冒|gǎnmào}{了|le}{吗|ma}？', ro: 'Nǐ gǎnmào le ma?', vi: 'Bạn bị cảm rồi à?' },
        { en: '{你|nǐ}{应该|yīnggāi}{休息|xiūxi}。', ro: 'Nǐ yīnggāi xiūxi.', vi: 'Bạn nên nghỉ ngơi.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Ở hiệu thuốc' },
    {
      t: 'p',
      text: '**Bối cảnh.** Hiệu thuốc ngay cạnh trường. Đại Vĩ tả tình trạng của mình, người bán hàng hỏi thêm vài câu.',
    },
    {
      t: 'dialogue',
      title: '这个药一天吃几次？— Thuốc này một ngày uống mấy lần?',
      lines: [
        { who: '店员 Người bán hàng', role: 'c', text: '{您好|nín hǎo}！{您|nín}{哪儿|nǎr}{不|bù}{舒服|shūfu}？', ro: 'Nín hǎo! Nín nǎr bù shūfu?', vi: 'Xin chào! Anh khó chịu ở đâu?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{头|tóu}{疼|téng}，{也|yě}{咳嗽|késou}。', ro: 'Wǒ tóu téng, yě késou.', vi: 'Tôi đau đầu, cũng ho.' },
        { who: '店员 Người bán hàng', role: 'c', text: '{发烧|fāshāo}{吗|ma}？', ro: 'Fāshāo ma?', vi: 'Có sốt không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{不|bù}{发烧|fāshāo}，{有点儿|yǒudiǎnr}{累|lèi}。', ro: 'Bù fāshāo, yǒudiǎnr lèi.', vi: 'Không sốt, hơi mệt.' },
        { who: '店员 Người bán hàng', role: 'c', text: '{您|nín}{感冒|gǎnmào}{了|le}。{这|zhè}{个|ge}{药|yào}{很|hěn}{好|hǎo}，{二十五|èrshíwǔ}{块|kuài}{钱|qián}。', ro: 'Nín gǎnmào le. Zhè ge yào hěn hǎo, èrshíwǔ kuài qián.', vi: 'Anh bị cảm rồi. Thuốc này tốt lắm, hai mươi lăm tệ.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{这|zhè}{个|ge}{药|yào}{怎么|zěnme}{吃|chī}？{一|yì}{天|tiān}{吃|chī}{几|jǐ}{次|cì}？', ro: 'Zhè ge yào zěnme chī? Yì tiān chī jǐ cì?', vi: 'Thuốc này uống thế nào? Một ngày uống mấy lần?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}，{先|xiān}{吃饭|chīfàn}，{再|zài}{吃|chī}{药|yào}。{记得|jìde}{多|duō}{喝|hē}{热|rè}{水|shuǐ}。', ro: 'Yì tiān chī sān cì, xiān chīfàn, zài chī yào. Jìde duō hē rè shuǐ.', vi: 'Một ngày uống ba lần, ăn cơm trước rồi uống thuốc. Nhớ uống nhiều nước ấm.' },
        { who: '兰兰 Lan', role: 'a', text: '{他|tā}{要|yào}{去|qù}{医院|yīyuàn}{吗|ma}？', ro: 'Tā yào qù yīyuàn ma?', vi: 'Bạn ấy có cần đến bệnh viện không ạ?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{先|xiān}{吃|chī}{两|liǎng}{天|tiān}{药|yào}。{还|hái}{不|bù}{舒服|shūfu}，{应该|yīnggāi}{去|qù}{医院|yīyuàn}{看病|kànbìng}。', ro: 'Xiān chī liǎng tiān yào. Hái bù shūfu, yīnggāi qù yīyuàn kànbìng.', vi: 'Uống thuốc hai ngày đã. Vẫn khó chịu thì nên đến bệnh viện khám.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**您哪儿不舒服？ Nín nǎr bù shūfu?** = anh khó chịu ở đâu? Câu này bác sĩ, người bán thuốc hay hỏi.',
        '**发烧吗？ Fāshāo ma?** = có sốt không? Hỏi gọn, bỏ 您.',
        '**吃药 chī yào** = uống thuốc. Tiếng Trung **"ăn" thuốc**, không nói 喝药 với thuốc viên.',
        '**一天吃三次 yì tiān chī sān cì** = một ngày uống ba lần. Khoảng thời gian đứng trước, số lần đứng sau động từ.',
        '**记得多喝热水 jìde duō hē rè shuǐ** = nhớ uống nhiều nước ấm. 记得 + việc cần làm.',
        '**去医院看病 qù yīyuàn kànbìng** = đến bệnh viện khám. Người bệnh cũng dùng 看病.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{您|nín}{哪儿|nǎr}{不|bù}{舒服|shūfu}？', ro: 'Nín nǎr bù shūfu?', vi: 'Anh khó chịu ở đâu?' },
        { en: '{我|wǒ}{不|bù}{发烧|fāshāo}。', ro: 'Wǒ bù fāshāo.', vi: 'Tôi không sốt.' },
        { en: '{这|zhè}{个|ge}{药|yào}{怎么|zěnme}{吃|chī}？', ro: 'Zhè ge yào zěnme chī?', vi: 'Thuốc này uống thế nào?' },
        { en: '{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}。', ro: 'Yì tiān chī sān cì.', vi: 'Một ngày uống ba lần.' },
        { en: '{记得|jìde}{多|duō}{喝|hē}{水|shuǐ}。', ro: 'Jìde duō hē shuǐ.', vi: 'Nhớ uống nhiều nước.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Em muốn xin nghỉ một ngày' },
    {
      t: 'p',
      text: '**Bối cảnh.** Về tới ký túc xá, Đại Vĩ gọi cho cô Lý. Chiều nay lớp có giờ, cậu chưa bao giờ xin nghỉ.',
    },
    {
      t: 'dialogue',
      title: '我想请一天假 — Em muốn xin nghỉ một ngày',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{喂|wéi}，{李老师|Lǐ lǎoshī}{好|hǎo}，{我|wǒ}{是|shì}{大伟|Dàwěi}。{我|wǒ}{生病|shēngbìng}{了|le}，{想|xiǎng}{请|qǐng}{一|yì}{天|tiān}{假|jià}。', ro: 'Wéi, Lǐ lǎoshī hǎo, wǒ shì Dàwěi. Wǒ shēngbìng le, xiǎng qǐng yì tiān jià.', vi: 'A lô, em chào cô Lý, em là Đại Vĩ. Em bị ốm, muốn xin nghỉ một ngày ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你|nǐ}{怎么|zěnme}{了|le}？{去|qù}{医院|yīyuàn}{了|le}{没有|méiyǒu}？', ro: 'Nǐ zěnme le? Qù yīyuàn le méiyǒu?', vi: 'Em sao thế? Đã đến bệnh viện chưa?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{没|méi}{去|qù}。{没什么|méi shénme}，{我|wǒ}{感冒|gǎnmào}{了|le}。{我|wǒ}{已经|yǐjīng}{吃|chī}{药|yào}{了|le}。', ro: 'Méi qù. Méi shénme, wǒ gǎnmào le. Wǒ yǐjīng chī yào le.', vi: 'Em chưa đi. Không sao đâu ạ, em bị cảm. Em uống thuốc rồi.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{好|hǎo}，{你|nǐ}{在|zài}{宿舍|sùshè}{好好儿|hǎohāor}{休息|xiūxi}，{别|bié}{看|kàn}{手机|shǒujī}{了|le}。', ro: 'Hǎo, nǐ zài sùshè hǎohāor xiūxi, bié kàn shǒujī le.', vi: 'Được, em ở ký túc xá nghỉ cho khoẻ, đừng xem điện thoại nữa.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{老师|lǎoshī}，{今天|jīntiān}{的|de}{作业|zuòyè}{是|shì}{什么|shénme}？', ro: 'Lǎoshī, jīntiān de zuòyè shì shénme?', vi: 'Cô ơi, bài tập hôm nay là gì ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{身体|shēntǐ}{最|zuì}{重要|zhòngyào}！{作业|zuòyè}{明天|míngtiān}{再|zài}{做|zuò}。{你|nǐ}{每天|měi tiān}{睡|shuì}{几|jǐ}{个|ge}{小时|xiǎoshí}？', ro: 'Shēntǐ zuì zhòngyào! Zuòyè míngtiān zài zuò. Nǐ měi tiān shuì jǐ ge xiǎoshí?', vi: 'Sức khoẻ là quan trọng nhất! Bài tập mai hãy làm. Mỗi ngày em ngủ mấy tiếng?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{五|wǔ}{六|liù}{个|ge}{小时|xiǎoshí}。', ro: 'Wǔ liù ge xiǎoshí.', vi: 'Năm sáu tiếng ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{太|tài}{少|shǎo}{了|le}！{你|nǐ}{应该|yīnggāi}{早|zǎo}{一点儿|yìdiǎnr}{睡|shuì}，{多|duō}{运动|yùndòng}。', ro: 'Tài shǎo le! Nǐ yīnggāi zǎo yìdiǎnr shuì, duō yùndòng.', vi: 'Ít quá! Em nên ngủ sớm hơn, vận động nhiều vào.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{知道|zhīdào}{了|le}，{谢谢|xièxie}{老师|lǎoshī}！', ro: 'Wǒ zhīdào le, xièxie lǎoshī!', vi: 'Em biết rồi ạ, em cảm ơn cô!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**我生病了 wǒ shēngbìng le** = tôi bị ốm rồi. 了 báo tình trạng đã đổi.',
        '**请一天假 qǐng yì tiān jià** = xin nghỉ một ngày. 请假 tách ra, số ngày đứng **giữa** 请 và 假.',
        '**没什么 méi shénme** = không có gì nghiêm trọng, không sao.',
        '**好好儿休息 hǎohāor xiūxi** (từ mở rộng) = nghỉ ngơi cho tử tế. Đọc hǎohāor, chữ thứ hai lên thanh 1.',
        '**最重要 zuì zhòngyào** = quan trọng nhất. 重要 (TRỌNG YẾU).',
        '**五六个小时 wǔ liù ge xiǎoshí** = năm sáu tiếng. Hai số liền nhau để nói ước chừng, giống tiếng Việt.',
        '**早一点儿睡 zǎo yìdiǎnr shuì** = ngủ sớm hơn một chút.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我|wǒ}{生病|shēngbìng}{了|le}。', ro: 'Wǒ shēngbìng le.', vi: 'Tôi bị ốm rồi.' },
        { en: '{我|wǒ}{想|xiǎng}{请|qǐng}{一|yì}{天|tiān}{假|jià}。', ro: 'Wǒ xiǎng qǐng yì tiān jià.', vi: 'Tôi muốn xin nghỉ một ngày.' },
        { en: '{没什么|méi shénme}，{我|wǒ}{感冒|gǎnmào}{了|le}。', ro: 'Méi shénme, wǒ gǎnmào le.', vi: 'Không sao, tôi bị cảm.' },
        { en: '{你|nǐ}{应该|yīnggāi}{早|zǎo}{一点儿|yìdiǎnr}{睡|shuì}。', ro: 'Nǐ yīnggāi zǎo yìdiǎnr shuì.', vi: 'Bạn nên ngủ sớm hơn.' },
        { en: '{身体|shēntǐ}{最|zuì}{重要|zhòngyào}。', ro: 'Shēntǐ zuì zhòngyào.', vi: 'Sức khoẻ là quan trọng nhất.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: 多喝热水 — uống nhiều nước ấm vào' },
    {
      t: 'p',
      text: 'Người Trung Quốc rất tin vào nước ấm. Cảm, đau bụng, mệt, trời lạnh, câu dặn đầu tiên thường là 多喝热水！ Duō hē rè shuǐ! Trong quán ăn, nước mang ra thường là nước ấm hoặc trà nóng, muốn nước lạnh phải gọi riêng. Người trẻ hay đùa rằng ai chỉ biết nói 多喝热水 là chưa quan tâm đủ.',
    },
    {
      t: 'p',
      text: 'Ở bệnh viện, người ta gọi bác sĩ là **医生** hoặc **大夫** dàifu. 大夫 nghe nhiều hơn ở miền Bắc. Chữ 大 ở đây đọc **dài**, không phải dà. Gọi trực tiếp thì ghép họ: 李大夫，您好！ Lǐ dàifu, nín hǎo!',
    },
    {
      t: 'table',
      caption: 'Hỏi thăm và đáp lời',
      head: ['Tình huống', 'Câu nói', 'Nghĩa'],
      rows: [
        ['thấy bạn không ổn', '你怎么了？', 'Bạn sao thế?'],
        ['lâu ngày gặp người lớn tuổi', '您身体怎么样？', 'Sức khoẻ ông/bà thế nào ạ?'],
        ['hỏi chỗ đau', '你哪儿疼？', 'Bạn đau ở đâu?'],
        ['dặn người ốm', '多喝水，早点儿休息。', 'Uống nhiều nước, nghỉ sớm nhé.'],
        ['đáp cho người ta yên tâm', '没什么，谢谢你！', 'Không sao đâu, cảm ơn bạn!'],
        ['đã khoẻ lại', '我好了！', 'Tôi khoẻ rồi!'],
      ],
    },
    {
      t: 'note',
      title: 'Nói về sức khoẻ nên biết',
      items: [
        'Hỏi thăm người lớn tuổi thường mở đầu bằng 您身体好吗？ Nín shēntǐ hǎo ma? Đáp 很好，谢谢！ Hěn hǎo, xièxie!',
        'Đừng hỏi người mới quen quá kỹ về bệnh. 你怎么了？ Nǐ zěnme le? là đủ; họ muốn kể sẽ kể.',
        'Câu cần nhớ khi khẩn cấp: 我要去医院！ Wǒ yào qù yīyuàn! Số gọi cấp cứu ở Trung Quốc là **120**.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b18-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 18 — 30 từ mới + 8 từ ôn: cơ thể, ốm đau, thuốc và lời khuyên',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để nói chỗ đau, tình trạng sức khoẻ và lời khuyên.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Người + bộ phận + 疼**: 我头疼, 我肚子疼, 他牙疼. Thuộc khuôn này là nói được mọi chỗ đau.',
        '**病** vừa là danh từ (bệnh) vừa là động từ (ốm): 他病了 = 他生病了.',
        '**子 đọc nhẹ** trong 肚子 dùzi, giống 桌子, 杯子.',
        'Âm Hán Việt giúp nhớ: 身体 THÂN THỂ · 头 ĐẦU · 感冒 CẢM MẠO · 药 DƯỢC · 健康 KIỆN KHANG · 运动 VẬN ĐỘNG · 小心 TIỂU TÂM.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Cơ thể (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{身体|shēntǐ}', pos: 'danh từ', ipa: 'shēntǐ', vi: 'cơ thể; sức khoẻ', ex: '{你|nǐ}{身体|shēntǐ}{怎么样|zěnmeyàng}？', exRo: 'Nǐ shēntǐ zěnmeyàng?', exVi: 'Sức khoẻ bạn thế nào?', more: 'Hán Việt: **THÂN THỂ**.' },
        { w: '{头|tóu}', pos: 'danh từ', ipa: 'tóu', vi: 'đầu (từ mở rộng)', ex: '{我|wǒ}{头|tóu}{疼|téng}。', exRo: 'Wǒ tóu téng.', exVi: 'Tôi đau đầu.', more: 'Hán Việt: **ĐẦU**.' },
        { w: '{脸|liǎn}', pos: 'danh từ', ipa: 'liǎn', vi: 'mặt (từ mở rộng)', ex: '{她|tā}{早上|zǎoshang}{洗|xǐ}{脸|liǎn}。', exRo: 'Tā zǎoshang xǐ liǎn.', exVi: 'Buổi sáng cô ấy rửa mặt.', more: 'Bộ 月 bên trái, hay gặp ở các chữ chỉ cơ thể.' },
        { w: '{眼睛|yǎnjing}', pos: 'danh từ', ipa: 'yǎnjing', vi: 'mắt (từ mở rộng)', ex: '{她|tā}{的|de}{眼睛|yǎnjing}{很|hěn}{大|dà}。', exRo: 'Tā de yǎnjing hěn dà.', exVi: 'Mắt cô ấy to.', more: 'Hán Việt: NHÃN TÌNH. Cả hai chữ có bộ 目 (mắt). 睛 đọc nhẹ.' },
        { w: '{牙|yá}', pos: 'danh từ', ipa: 'yá', vi: 'răng (từ mở rộng)', ex: '{弟弟|dìdi}{牙|yá}{疼|téng}。', exRo: 'Dìdi yá téng.', exVi: 'Em trai đau răng.', more: 'Hán Việt: NHA.' },
        { w: '{肚子|dùzi}', pos: 'danh từ', ipa: 'dùzi', vi: 'bụng (từ mở rộng)', ex: '{我|wǒ}{肚子|dùzi}{有点儿|yǒudiǎnr}{疼|téng}。', exRo: 'Wǒ dùzi yǒudiǎnr téng.', exVi: 'Bụng tôi hơi đau.', more: 'Đọc dùzi, 子 nhẹ.' },
        { w: '{脚|jiǎo}', pos: 'danh từ', ipa: 'jiǎo', vi: 'bàn chân (từ mở rộng)', ex: '{走|zǒu}{了|le}{一|yì}{天|tiān}，{我|wǒ}{脚|jiǎo}{很|hěn}{疼|téng}。', exRo: 'Zǒu le yì tiān, wǒ jiǎo hěn téng.', exVi: 'Đi bộ cả ngày, chân tôi đau.', more: 'Hán Việt: CƯỚC. Bộ 月 bên trái.' },
        { w: '{身上|shēnshang}', pos: 'danh từ', ipa: 'shēnshang', vi: 'trên người', ex: '{我|wǒ}{身上|shēnshang}{没有|méiyǒu}{钱|qián}。', exRo: 'Wǒ shēnshang méiyǒu qián.', exVi: 'Trên người tôi không có tiền.', more: '身 (thân) + 上 đọc nhẹ.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Ốm đau (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{病|bìng}', pos: 'danh từ, động từ', ipa: 'bìng', vi: 'bệnh; ốm', ex: '{他|tā}{病|bìng}{了|le}{三|sān}{天|tiān}。', exRo: 'Tā bìng le sān tiān.', exVi: 'Anh ấy ốm ba ngày.', more: 'Hán Việt: BỆNH. Bộ 疒 ở các chữ về bệnh.' },
        { w: '{生病|shēngbìng}', pos: 'động từ', ipa: 'shēngbìng', vi: 'bị ốm', ex: '{她|tā}{生病|shēngbìng}{了|le}，{没|méi}{来|lái}{上课|shàngkè}。', exRo: 'Tā shēngbìng le, méi lái shàngkè.', exVi: 'Cô ấy bị ốm, không đến lớp.', more: '生 (sinh ra) + 病.' },
        { w: '{疼|téng}', pos: 'tính từ', ipa: 'téng', vi: 'đau (từ mở rộng)', ex: '{你|nǐ}{哪儿|nǎr}{疼|téng}？', exRo: 'Nǐ nǎr téng?', exVi: 'Bạn đau ở đâu?', more: 'Hán Việt: ĐÔNG. Cũng có bộ 疒.' },
        { w: '{感冒|gǎnmào}', pos: 'động từ, danh từ', ipa: 'gǎnmào', vi: 'bị cảm, cảm (từ mở rộng)', ex: '{天气|tiānqì}{冷|lěng}，{小心|xiǎoxīn}{感冒|gǎnmào}！', exRo: 'Tiānqì lěng, xiǎoxīn gǎnmào!', exVi: 'Trời lạnh, cẩn thận kẻo cảm!', more: 'Hán Việt: **CẢM MẠO**.' },
        { w: '{发烧|fāshāo}', pos: 'động từ', ipa: 'fāshāo', vi: 'sốt (từ mở rộng)', ex: '{孩子|háizi}{发烧|fāshāo}{了|le}，{三十九|sānshíjiǔ}{度|dù}。', exRo: 'Háizi fāshāo le, sānshíjiǔ dù.', exVi: 'Đứa bé sốt rồi, ba mươi chín độ.', more: '发 (phát) + 烧 (đốt).' },
        { w: '{咳嗽|késou}', pos: 'động từ', ipa: 'késou', vi: 'ho (từ mở rộng)', ex: '{爷爷|yéye}{晚上|wǎnshang}{常常|chángcháng}{咳嗽|késou}。', exRo: 'Yéye wǎnshang chángcháng késou.', exVi: 'Ông hay ho vào buổi tối.', more: 'Cả hai chữ có bộ 口. 嗽 đọc nhẹ.' },
        { w: '{舒服|shūfu}', pos: 'tính từ', ipa: 'shūfu', vi: 'dễ chịu, thoải mái (từ mở rộng)', ex: '{这|zhè}{张|zhāng}{床|chuáng}{很|hěn}{舒服|shūfu}。', exRo: 'Zhè zhāng chuáng hěn shūfu.', exVi: 'Cái giường này thoải mái.', more: 'Không khoẻ: 不舒服. 服 đọc nhẹ.' },
        { w: '{有点儿|yǒudiǎnr}', pos: 'phó từ', ipa: 'yǒudiǎnr', vi: 'hơi (thường không như ý) (từ mở rộng)', ex: '{今天|jīntiān}{有点儿|yǒudiǎnr}{冷|lěng}。', exRo: 'Jīntiān yǒudiǎnr lěng.', exVi: 'Hôm nay hơi lạnh.', more: 'Đứng trước tính từ. Xem Ngữ pháp ②.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Khám, thuốc, nghỉ (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{看病|kànbìng}', pos: 'động từ', ipa: 'kànbìng', vi: 'khám bệnh', ex: '{我|wǒ}{下午|xiàwǔ}{去|qù}{医院|yīyuàn}{看病|kànbìng}。', exRo: 'Wǒ xiàwǔ qù yīyuàn kànbìng.', exVi: 'Buổi chiều tôi đến bệnh viện khám.', more: 'Người bệnh và bác sĩ đều dùng được.' },
        { w: '{大夫|dàifu}', pos: 'danh từ', ipa: 'dàifu', vi: 'bác sĩ (từ mở rộng)', ex: '{大夫|dàifu}{说|shuō}{我|wǒ}{感冒|gǎnmào}{了|le}。', exRo: 'Dàifu shuō wǒ gǎnmào le.', exVi: 'Bác sĩ nói tôi bị cảm.', more: 'Đọc **dàifu**. Cùng nghĩa với 医生.' },
        { w: '{药|yào}', pos: 'danh từ', ipa: 'yào', vi: 'thuốc (từ mở rộng)', ex: '{你|nǐ}{吃|chī}{药|yào}{了|le}{吗|ma}？', exRo: 'Nǐ chī yào le ma?', exVi: 'Bạn uống thuốc chưa?', more: 'Hán Việt: **DƯỢC**. Uống thuốc: 吃药.' },
        { w: '{药店|yàodiàn}', pos: 'danh từ', ipa: 'yàodiàn', vi: 'hiệu thuốc (từ mở rộng)', ex: '{药店|yàodiàn}{在|zài}{学校|xuéxiào}{旁边|pángbiān}。', exRo: 'Yàodiàn zài xuéxiào pángbiān.', exVi: 'Hiệu thuốc ở cạnh trường.', more: '药 + 店, cùng khuôn 书店, 商店.' },
        { w: '{请假|qǐngjià}', pos: 'động từ', ipa: 'qǐngjià', vi: 'xin nghỉ', ex: '{他|tā}{今天|jīntiān}{请假|qǐngjià}{了|le}。', exRo: 'Tā jīntiān qǐngjià le.', exVi: 'Hôm nay anh ấy xin nghỉ.', more: '请 + 假 GIẢ (kỳ nghỉ). Tách được: 请两天假.' },
        { w: '{应该|yīnggāi}', pos: 'động từ năng nguyện', ipa: 'yīnggāi', vi: 'nên (từ mở rộng)', ex: '{你|nǐ}{应该|yīnggāi}{去|qù}{看病|kànbìng}。', exRo: 'Nǐ yīnggāi qù kànbìng.', exVi: 'Bạn nên đi khám.', more: 'Hán Việt: ỨNG CAI. Đứng trước động từ.' },
        { w: '{小心|xiǎoxīn}', pos: 'động từ, tính từ', ipa: 'xiǎoxīn', vi: 'cẩn thận (từ mở rộng)', ex: '{路上|lùshang}{小心|xiǎoxīn}！', exRo: 'Lùshang xiǎoxīn!', exVi: 'Đi đường cẩn thận!', more: 'Hán Việt: **TIỂU TÂM**.' },
        { w: '{睡|shuì}', pos: 'động từ', ipa: 'shuì', vi: 'ngủ', ex: '{我|wǒ}{睡|shuì}{了|le}{八|bā}{个|ge}{小时|xiǎoshí}。', exRo: 'Wǒ shuì le bā ge xiǎoshí.', exVi: 'Tôi ngủ tám tiếng.', more: '睡觉 gọn lại, tiện khi có thời gian theo sau.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Giữ sức khoẻ và lời dặn (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{健康|jiànkāng}', pos: 'tính từ, danh từ', ipa: 'jiànkāng', vi: 'khoẻ mạnh; sức khoẻ (từ mở rộng)', ex: '{爷爷|yéye}{奶奶|nǎinai}{都|dōu}{很|hěn}{健康|jiànkāng}。', exRo: 'Yéye nǎinai dōu hěn jiànkāng.', exVi: 'Ông bà đều khoẻ mạnh.', more: 'Hán Việt: KIỆN KHANG.' },
        { w: '{运动|yùndòng}', pos: 'động từ, danh từ', ipa: 'yùndòng', vi: 'vận động, tập thể thao (từ mở rộng)', ex: '{我|wǒ}{每天|měi tiān}{运动|yùndòng}{半|bàn}{个|ge}{小时|xiǎoshí}。', exRo: 'Wǒ měi tiān yùndòng bàn ge xiǎoshí.', exVi: 'Mỗi ngày tôi vận động nửa tiếng.', more: 'Hán Việt: **VẬN ĐỘNG**.' },
        { w: '{每|měi}', pos: 'đại từ', ipa: 'měi', vi: 'mỗi', ex: '{每|měi}{个|ge}{人|rén}{都|dōu}{应该|yīnggāi}{运动|yùndòng}。', exRo: 'Měi ge rén dōu yīnggāi yùndòng.', exVi: 'Mỗi người đều nên vận động.', more: 'Hán Việt: MỖI. 每 + lượng từ + danh từ. 天, 年 không cần lượng từ.' },
        { w: '{起来|qǐlái}', pos: 'động từ', ipa: 'qǐlái', vi: 'dậy, đứng dậy', ex: '{八|bā}{点|diǎn}{了|le}，{快|kuài}{起来|qǐlái}！', exRo: 'Bā diǎn le, kuài qǐlái!', exVi: 'Tám giờ rồi, dậy mau!', more: '起 + 来.' },
        { w: '{记得|jìde}', pos: 'động từ', ipa: 'jìde', vi: 'nhớ, nhớ là phải', ex: '{记得|jìde}{吃|chī}{药|yào}！', exRo: 'Jìde chī yào!', exVi: 'Nhớ uống thuốc!', more: 'Trái nghĩa với 忘记.' },
        { w: '{没什么|méi shénme}', pos: 'cụm từ', ipa: 'méi shénme', vi: 'không có gì, không sao', ex: '{没什么|méi shénme}，{我|wǒ}{有点儿|yǒudiǎnr}{累|lèi}。', exRo: 'Méi shénme, wǒ yǒudiǎnr lèi.', exVi: 'Không sao, tôi hơi mệt.', more: 'Đáp khi người khác lo cho mình hoặc cảm ơn mình.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Nói chuyện sức khoẻ luôn cần tới chúng.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{怎么样|zěnmeyàng}', pos: 'đại từ hỏi', ipa: 'zěnmeyàng', vi: 'thế nào', ex: '{你|nǐ}{奶奶|nǎinai}{身体|shēntǐ}{怎么样|zěnmeyàng}？', exRo: 'Nǐ nǎinai shēntǐ zěnmeyàng?', exVi: 'Sức khoẻ bà bạn thế nào?', more: 'Ôn Bài 14.' },
        { w: '{休息|xiūxi}', pos: 'động từ', ipa: 'xiūxi', vi: 'nghỉ ngơi', ex: '{你|nǐ}{先|xiān}{休息|xiūxi}{一会儿|yíhuìr}{吧|ba}。', exRo: 'Nǐ xiān xiūxi yíhuìr ba.', exVi: 'Bạn nghỉ một lát đã.', more: 'Ôn Bài 6.' },
        { w: '{医院|yīyuàn}', pos: 'danh từ', ipa: 'yīyuàn', vi: 'bệnh viện', ex: '{医院|yīyuàn}{在|zài}{车站|chēzhàn}{旁边|pángbiān}。', exRo: 'Yīyuàn zài chēzhàn pángbiān.', exVi: 'Bệnh viện ở cạnh bến xe.', more: 'Ôn Bài 10.' },
        { w: '{医生|yīshēng}', pos: 'danh từ', ipa: 'yīshēng', vi: 'bác sĩ', ex: '{我|wǒ}{爸爸|bàba}{是|shì}{医生|yīshēng}。', exRo: 'Wǒ bàba shì yīshēng.', exVi: 'Bố tôi là bác sĩ.', more: 'Ôn Bài 4.' },
        { w: '{累|lèi}', pos: 'tính từ', ipa: 'lèi', vi: 'mệt', ex: '{今天|jīntiān}{我|wǒ}{太|tài}{累|lèi}{了|le}。', exRo: 'Jīntiān wǒ tài lèi le.', exVi: 'Hôm nay tôi mệt quá.', more: 'Ôn Bài 12.' },
        { w: '{别|bié}', pos: 'phó từ', ipa: 'bié', vi: 'đừng', ex: '{别|bié}{喝|hē}{咖啡|kāfēi}{了|le}，{喝|hē}{水|shuǐ}{吧|ba}。', exRo: 'Bié hē kāfēi le, hē shuǐ ba.', exVi: 'Đừng uống cà phê nữa, uống nước đi.', more: 'Ôn Bài 14.' },
        { w: '{手|shǒu}', pos: 'danh từ', ipa: 'shǒu', vi: 'tay', ex: '{你|nǐ}{的|de}{手|shǒu}{很|hěn}{冷|lěng}！', exRo: 'Nǐ de shǒu hěn lěng!', exVi: 'Tay bạn lạnh quá!', more: 'Ôn Bài 16.' },
        { w: '{次|cì}', pos: 'lượng từ', ipa: 'cì', vi: 'lần', ex: '{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}。', exRo: 'Yì tiān chī sān cì.', exVi: 'Một ngày uống ba lần.', more: 'Ôn Bài 15.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 18 người Việt hay nhầm',
      items: [
        '**头疼**: chỗ đau đứng trước 疼. Không nói ~~疼头~~.',
        '**吃药**: "ăn" thuốc. 喝药 chỉ dùng với thuốc dạng nước, thuốc sắc.',
        '**有点儿 ≠ 一点儿**: 有点儿冷 (hơi lạnh), 冷一点儿 (lạnh hơn một chút), 一点儿水 (một ít nước).',
        '**舒服 ≠ 高兴**: 舒服 dễ chịu trong người, 高兴 vui trong lòng.',
        '**小心** nghĩa là cẩn thận, không phải "tiểu tâm, bụng dạ hẹp hòi" như nghĩa Hán Việt ngày nay.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về sức khoẻ',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你怎么了？', '我有点儿不舒服。', 'Bạn sao thế? — Tôi hơi khó chịu.'],
        ['你哪儿疼？', '我肚子疼。', 'Bạn đau ở đâu? — Tôi đau bụng.'],
        ['你发烧吗？', '不发烧，有点儿咳嗽。', 'Bạn có sốt không? — Không sốt, hơi ho.'],
        ['这个药一天吃几次？', '一天吃两次。', 'Thuốc này một ngày uống mấy lần? — Hai lần.'],
        ['你爷爷身体怎么样？', '他很健康，谢谢！', 'Ông bạn sức khoẻ thế nào? — Ông rất khoẻ, cảm ơn!'],
      ],
    },
    {
      t: 'mcq',
      id: 'b18-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 18',
      items: [
        m('"Tôi đau đầu." nói thế nào?', ['我疼头。', '我头有疼了吗。', '我头疼。', '我的疼头。'], 2, 'Người + bộ phận + 疼.'),
        m('{有点儿|yǒudiǎnr}{累|lèi} nghĩa là gì?', ['hơi mệt', 'rất mệt', 'không mệt', 'mệt một lần'], 0, '有点儿 + tính từ = hơi ….'),
        m('"Uống thuốc" nói thế nào?', ['拿药', '做药', '看药', '吃药'], 3, 'Tiếng Trung "ăn" thuốc.'),
        m('Bộ phận nào ở trên mặt?', ['脚', '眼睛', '肚子', '手'], 1, '眼睛 = mắt. 脚 là chân, 肚子 là bụng, 手 là tay.'),
        m('{请假|qǐngjià} nghĩa là gì?', ['mời khách', 'xin nghỉ', 'nghỉ hè', 'đi khám'], 1, '请 + 假 = xin nghỉ học, nghỉ làm.'),
        m('Chọn từ đúng: {你|nǐ}{生病|shēngbìng}{了|le}，（　）{去|qù}{看病|kànbìng}。 (nên)', ['记得了', '有点儿', '没什么', '应该'], 3, '应该 + động từ = nên.'),
        m('{大夫|dàifu} đọc thế nào?', ['dàifu', 'dàfū', 'tàifu', 'dàifú le'], 0, 'Trong 大夫 "bác sĩ", 大 đọc dài, 夫 đọc nhẹ.'),
        m('Bạn ho và nhiệt độ 38,5°C. Từ nào tả đúng việc có nhiệt độ cao?', ['咳嗽', '健康', '发烧', '舒服'], 2, '发烧 = sốt. 咳嗽 là ho.'),
        m('{路上|lùshang}{小心|xiǎoxīn}！ dùng khi nào?', ['chào người mới đến', 'hỏi đường', 'xin lỗi', 'chúc người sắp đi'], 3, '小心 = cẩn thận: đi đường cẩn thận nhé.'),
        m('Trái nghĩa với {忘记|wàngjì} là:', ['觉得', '认识', '记得', '告诉'], 2, '记得 nhớ ↔ 忘记 quên.'),
        m('{没什么|méi shénme} trong câu "没什么，谢谢你！" nghĩa là:', ['không có gì để ăn', 'không sao đâu', 'không biết gì', 'cái gì thế'], 1, 'Đáp cho người hỏi thăm yên tâm.'),
        m('{每|měi}{个|ge}{学生|xuésheng} nghĩa là gì?', ['mỗi học sinh', 'một học sinh', 'mấy học sinh', 'học sinh nào'], 0, '每 + lượng từ + danh từ = mỗi ….'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b18-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 18 — 我头疼, 怎么了 / 怎么样, 有点儿 ↔ 一点儿, 应该 / 最好, 请一天假, 一天三次',
  goal: 'Nói mình khó chịu ở đâu và tới mức nào, khuyên người khác, tách đúng các từ như 请假, 睡觉 để chen thời gian và nói số lần trong ngày.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① Người + bộ phận / 身体 + tả**: **我头疼。 Wǒ tóu téng.** Hỏi: **怎么了？ · 怎么样？ · 哪儿不舒服？**',
        '**② 有点儿 + tính từ** (hơi, không như ý) ↔ **tính từ + 一点儿** (… hơn một chút).',
        '**③ 应该 / 不应该 / 最好 + V**: nên, không nên, tốt nhất là.',
        '**④ Từ tách được**: 请**一天**假, 睡**八个小时**觉, 看**一次**病.',
        '**⑤ 一天 + V + 三次** · **每 + lượng từ + danh từ + 都** · **别…了**',
      ],
    },
    { t: 'h', text: '① 我头疼: người trước, chỗ đau sau' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Người + bộ phận + 疼 / (很) 不舒服。',
          vi: 'Đau ở đâu',
          examples: [
            { en: '{我|wǒ}{头|tóu}{疼|téng}。', ro: 'Wǒ tóu téng.', vi: 'Tôi đau đầu.' },
            { en: '{她|tā}{肚子|dùzi}{疼|téng}。', ro: 'Tā dùzi téng.', vi: 'Cô ấy đau bụng.' },
            { en: '{弟弟|dìdi}{牙|yá}{很|hěn}{疼|téng}。', ro: 'Dìdi yá hěn téng.', vi: 'Em trai đau răng lắm.' },
            { en: '{我|wǒ}{眼睛|yǎnjing}{不|bù}{舒服|shūfu}。', ro: 'Wǒ yǎnjing bù shūfu.', vi: 'Mắt tôi khó chịu.' },
          ],
        },
        {
          formula: '你怎么了？ / 你哪儿疼？ / 你哪儿不舒服？',
          vi: 'Hỏi khi thấy có gì không ổn',
          examples: [
            { en: '{你|nǐ}{怎么|zěnme}{了|le}？{你|nǐ}{在|zài}{哭|kū}{吗|ma}？', ro: 'Nǐ zěnme le? Nǐ zài kū ma?', vi: 'Bạn sao thế? Bạn khóc à?' },
            { en: '{孩子|háizi}{怎么|zěnme}{了|le}？', ro: 'Háizi zěnme le?', vi: 'Đứa bé làm sao thế?' },
            { en: '{你|nǐ}{哪儿|nǎr}{疼|téng}？', ro: 'Nǐ nǎr téng?', vi: 'Bạn đau ở đâu?' },
            { en: '{您|nín}{哪儿|nǎr}{不|bù}{舒服|shūfu}？', ro: 'Nín nǎr bù shūfu?', vi: 'Ông/bà khó chịu ở đâu?' },
          ],
        },
        {
          formula: 'Người + 身体 + 怎么样？',
          vi: 'Hỏi thăm chung',
          examples: [
            { en: '{你|nǐ}{奶奶|nǎinai}{身体|shēntǐ}{怎么样|zěnmeyàng}？', ro: 'Nǐ nǎinai shēntǐ zěnmeyàng?', vi: 'Sức khoẻ bà bạn thế nào?' },
            { en: '{她|tā}{身体|shēntǐ}{很|hěn}{好|hǎo}。', ro: 'Tā shēntǐ hěn hǎo.', vi: 'Bà ấy khoẻ.' },
            { en: '{我|wǒ}{爸爸|bàba}{身体|shēntǐ}{不太|bú tài}{好|hǎo}。', ro: 'Wǒ bàba shēntǐ bú tài hǎo.', vi: 'Bố tôi không được khoẻ lắm.' },
            { en: '{你|nǐ}{今天|jīntiān}{怎么样|zěnmeyàng}？{好|hǎo}{一点儿|yìdiǎnr}{了|le}{吗|ma}？', ro: 'Nǐ jīntiān zěnmeyàng? Hǎo yìdiǎnr le ma?', vi: 'Hôm nay bạn thế nào? Đỡ hơn chưa?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói "đau **đầu**", tiếng Trung nói "**đầu** đau": 头**疼**. Người đứng trước làm chủ đề, phần sau nói về người đó: 我 | 头疼. Có thể thêm 的 (我的头很疼 wǒ de tóu hěn téng) nhưng bỏ 的 nghe tự nhiên hơn. **怎么了** hỏi khi có dấu hiệu bất thường, **怎么样** hỏi thăm chung hoặc hỏi ý kiến. Dùng nhầm 怎么了 với người đang bình thường sẽ khiến họ giật mình "trông mình có gì sao?".',
    },
    {
      t: 'table',
      caption: '怎么了 hay 怎么样?',
      head: ['Bạn thấy', 'Câu hỏi', 'Nghĩa'],
      rows: [
        ['bạn ngồi ôm bụng', '你怎么了？ Nǐ zěnme le?', 'Bạn sao thế?'],
        ['lâu không gặp ông bà của bạn', '你爷爷身体怎么样？ Nǐ yéye shēntǐ zěnmeyàng?', 'Ông bạn sức khoẻ thế nào?'],
        ['bạn hôm qua ốm, hôm nay đi học', '你今天怎么样？ Nǐ jīntiān zěnmeyàng?', 'Hôm nay bạn thấy thế nào?'],
        ['muốn rủ đi chơi', '星期天去爬山，怎么样？ Xīngqītiān qù pá shān, zěnmeyàng?', 'Chủ nhật đi leo núi, thấy sao?'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你头疼吗？ Nǐ tóu téng ma?', '对，很疼。 Duì, hěn téng.', '头不疼，我有点儿累。 Tóu bù téng, wǒ yǒudiǎnr lèi.'],
        ['你怎么了？ Nǐ zěnme le?', '我感冒了。 Wǒ gǎnmào le.', '没什么。 Méi shénme.'],
        ['你妈妈身体好吗？ Nǐ māma shēntǐ hǎo ma?', '很好，谢谢！ Hěn hǎo, xièxie!', '不太好，她病了。 Bú tài hǎo, tā bìng le.'],
        ['你哪儿疼？ Nǐ nǎr téng?', '我脚疼。 Wǒ jiǎo téng.', '我哪儿都不疼。 Wǒ nǎr dōu bù téng.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — người + bộ phận + 疼',
      head: ['Người', 'Bộ phận', '疼', 'Câu hoàn chỉnh'],
      rows: [
        ['大伟', '头', '疼', '大伟头疼。 Dàwěi tóu téng.'],
        ['我', '牙', '很疼', '我牙很疼。 Wǒ yá hěn téng.'],
        ['爷爷', '脚', '有点儿疼', '爷爷脚有点儿疼。 Yéye jiǎo yǒudiǎnr téng.'],
        ['孩子', '肚子', '疼', '孩子肚子疼。 Háizi dùzi téng.'],
        ['她', '手', '不疼了', '她手不疼了。 Tā shǒu bù téng le.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dịch từng chữ "đau đầu": ~~我疼头。~~ → **我头疼。**',
        'Thêm 有: ~~我有头疼。~~ → **我头疼。**',
        'Thêm 是 trước 疼: ~~我头是疼。~~ → **我头很疼。**',
      ],
    },
    { t: 'rule', formula: 'Người + bộ phận + (很 / 有点儿) + 疼', vi: 'Chỗ đau đứng trước 疼. 怎么了 hỏi khi bất thường, 怎么样 hỏi thăm.' },
    { t: 'h', text: '② 有点儿 + tính từ, và tính từ + 一点儿' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 有点儿 + tính từ / động từ。',
          vi: 'Hơi …, thường là điều không như ý',
          examples: [
            { en: '{我|wǒ}{有点儿|yǒudiǎnr}{累|lèi}。', ro: 'Wǒ yǒudiǎnr lèi.', vi: 'Tôi hơi mệt.' },
            { en: '{今天|jīntiān}{有点儿|yǒudiǎnr}{冷|lěng}。', ro: 'Jīntiān yǒudiǎnr lěng.', vi: 'Hôm nay hơi lạnh.' },
            { en: '{这|zhè}{件|jiàn}{衣服|yīfu}{有点儿|yǒudiǎnr}{贵|guì}。', ro: 'Zhè jiàn yīfu yǒudiǎnr guì.', vi: 'Cái áo này hơi đắt.' },
            { en: '{他|tā}{有点儿|yǒudiǎnr}{不|bù}{高兴|gāoxìng}。', ro: 'Tā yǒudiǎnr bù gāoxìng.', vi: 'Anh ấy hơi không vui.' },
          ],
        },
        {
          formula: 'Tính từ + 一点儿。',
          vi: '… hơn một chút (so sánh, yêu cầu)',
          examples: [
            { en: '{请|qǐng}{说|shuō}{慢|màn}{一点儿|yìdiǎnr}。', ro: 'Qǐng shuō màn yìdiǎnr.', vi: 'Xin nói chậm một chút.' },
            { en: '{便宜|piányi}{一点儿|yìdiǎnr}{吧|ba}。', ro: 'Piányi yìdiǎnr ba.', vi: 'Rẻ hơn một chút đi.' },
            { en: '{今天|jīntiān}{暖和|nuǎnhuo}{一点儿|yìdiǎnr}{了|le}。', ro: 'Jīntiān nuǎnhuo yìdiǎnr le.', vi: 'Hôm nay ấm hơn một chút rồi.' },
            { en: '{我|wǒ}{好|hǎo}{一点儿|yìdiǎnr}{了|le}。', ro: 'Wǒ hǎo yìdiǎnr le.', vi: 'Tôi đỡ hơn rồi.' },
          ],
        },
        {
          formula: 'V + (一)点儿 + danh từ。',
          vi: 'Một ít …',
          examples: [
            { en: '{你|nǐ}{喝|hē}{一点儿|yìdiǎnr}{水|shuǐ}{吧|ba}。', ro: 'Nǐ hē yìdiǎnr shuǐ ba.', vi: 'Bạn uống chút nước đi.' },
            { en: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。', ro: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', vi: 'Tôi biết nói một chút tiếng Trung.' },
            { en: '{我|wǒ}{想|xiǎng}{吃|chī}{一点儿|yìdiǎnr}{米饭|mǐfàn}。', ro: 'Wǒ xiǎng chī yìdiǎnr mǐfàn.', vi: 'Tôi muốn ăn chút cơm.' },
            { en: '{她|tā}{买|mǎi}{了|le}{一点儿|yìdiǎnr}{水果|shuǐguǒ}。', ro: 'Tā mǎi le yìdiǎnr shuǐguǒ.', vi: 'Cô ấy mua một ít hoa quả.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Nhìn **vị trí** là phân biệt được. **有点儿** đứng **trước** tính từ và thường kèm ý chê, tiếc, khó chịu: 有点儿贵, 有点儿难. Nói điều tốt thì ít khi dùng: thay cho 有点儿好, hãy nói 很好 hoặc 还可以. **一点儿** đứng **sau** tính từ và nói "hơn một chút" so với mức trước hoặc mức mong muốn. Trong lời nói nhanh, 一 hay bị bỏ: 快点儿！',
    },
    {
      t: 'table',
      caption: 'Đặt cạnh nhau',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Vì sao'],
      rows: [
        ['Hơi lạnh.', '有点儿冷。 Yǒudiǎnr lěng.', 'không như ý → 有点儿 trước'],
        ['Lạnh hơn một chút.', '冷一点儿了。 Lěng yìdiǎnr le.', 'so với trước → 一点儿 sau'],
        ['Hơi nhanh, tôi nghe không rõ.', '有点儿快。 Yǒudiǎnr kuài.', 'chê → 有点儿 trước'],
        ['Chậm một chút nhé!', '慢一点儿！ Màn yìdiǎnr!', 'yêu cầu → 一点儿 sau'],
        ['Uống chút trà đi.', '喝一点儿茶吧。 Hē yìdiǎnr chá ba.', 'lượng ít → trước danh từ'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你累吗？ Nǐ lèi ma?', '有点儿累。 Yǒudiǎnr lèi.', '一点儿也不累。 Yìdiǎnr yě bú lèi.'],
        ['这本书难吗？ Zhè běn shū nán ma?', '有点儿难。 Yǒudiǎnr nán.', '不难。 Bù nán.'],
        ['你好一点儿了吗？ Nǐ hǎo yìdiǎnr le ma?', '好一点儿了，谢谢！ Hǎo yìdiǎnr le, xièxie!', '还没有，头还疼。 Hái méiyǒu, tóu hái téng.'],
        ['衣服大吗？ Yīfu dà ma?', '有点儿大。 Yǒudiǎnr dà.', '不大，很好。 Bú dà, hěn hǎo.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 有点儿 + tính từ',
      head: ['S', '有点儿', 'Tính từ', 'Câu hoàn chỉnh'],
      rows: [
        ['今天的菜', '有点儿', '贵', '今天的菜有点儿贵。 Jīntiān de cài yǒudiǎnr guì.'],
        ['房间里', '有点儿', '热', '房间里有点儿热。 Fángjiān li yǒudiǎnr rè.'],
        ['我', '有点儿', '饿', '我有点儿饿。 Wǒ yǒudiǎnr è.'],
        ['她', '有点儿', '不舒服', '她有点儿不舒服。 Tā yǒudiǎnr bù shūfu.'],
        ['这个汉字', '有点儿', '难写', '这个汉字有点儿难写。 Zhè ge Hànzì yǒudiǎnr nán xiě.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 一点儿 trước tính từ: ~~我一点儿累。~~ → **我有点儿累。**',
        'Dùng 有点儿 trước danh từ khi muốn nói "một ít": ~~我喝有点儿水。~~ → **我喝一点儿水。**',
        'Khen bằng 有点儿: ~~你的衣服有点儿好看。~~ nghe gượng → **你的衣服很好看。**',
      ],
    },
    { t: 'rule', formula: '有点儿 + tính từ (hơi, chê) · tính từ + 一点儿 (… hơn chút)', vi: '有点儿 đứng trước, 一点儿 đứng sau.' },
    { t: 'h', text: '③ Khuyên nhủ: 应该, 不应该, 最好' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 应该 + V + (O)。',
          vi: 'Nên',
          examples: [
            { en: '{你|nǐ}{应该|yīnggāi}{休息|xiūxi}。', ro: 'Nǐ yīnggāi xiūxi.', vi: 'Bạn nên nghỉ ngơi.' },
            { en: '{我们|wǒmen}{应该|yīnggāi}{每天|měi tiān}{运动|yùndòng}。', ro: 'Wǒmen yīnggāi měi tiān yùndòng.', vi: 'Chúng ta nên vận động mỗi ngày.' },
            { en: '{他|tā}{应该|yīnggāi}{去|qù}{看病|kànbìng}。', ro: 'Tā yīnggāi qù kànbìng.', vi: 'Anh ấy nên đi khám.' },
            { en: '{我|wǒ}{应该|yīnggāi}{早|zǎo}{一点儿|yìdiǎnr}{睡|shuì}。', ro: 'Wǒ yīnggāi zǎo yìdiǎnr shuì.', vi: 'Tôi nên ngủ sớm hơn.' },
          ],
        },
        {
          formula: 'S + 不应该 + V。',
          vi: 'Không nên',
          examples: [
            { en: '{你|nǐ}{不|bù}{应该|yīnggāi}{喝|hē}{咖啡|kāfēi}。', ro: 'Nǐ bù yīnggāi hē kāfēi.', vi: 'Bạn không nên uống cà phê.' },
            { en: '{孩子|háizi}{不|bù}{应该|yīnggāi}{睡|shuì}{太|tài}{晚|wǎn}。', ro: 'Háizi bù yīnggāi shuì tài wǎn.', vi: 'Trẻ con không nên ngủ quá muộn.' },
            { en: '{我们|wǒmen}{不|bù}{应该|yīnggāi}{忘记|wàngjì}。', ro: 'Wǒmen bù yīnggāi wàngjì.', vi: 'Chúng ta không nên quên.' },
            { en: '{你|nǐ}{不|bù}{应该|yīnggāi}{说|shuō}{他|tā}。', ro: 'Nǐ bù yīnggāi shuō tā.', vi: 'Bạn không nên trách anh ấy.' },
          ],
        },
        {
          formula: 'S + 最好 + V。',
          vi: 'Tốt nhất là',
          examples: [
            { en: '{你|nǐ}{最好|zuìhǎo}{多|duō}{喝|hē}{水|shuǐ}。', ro: 'Nǐ zuìhǎo duō hē shuǐ.', vi: 'Bạn tốt nhất nên uống nhiều nước.' },
            { en: '{你|nǐ}{最好|zuìhǎo}{别|bié}{去|qù}{上课|shàngkè}。', ro: 'Nǐ zuìhǎo bié qù shàngkè.', vi: 'Bạn tốt nhất đừng đi học.' },
            { en: '{我们|wǒmen}{最好|zuìhǎo}{坐|zuò}{出租车|chūzūchē}。', ro: 'Wǒmen zuìhǎo zuò chūzūchē.', vi: 'Chúng ta tốt nhất nên đi taxi.' },
            { en: '{最好|zuìhǎo}{先|xiān}{问|wèn}{大夫|dàifu}。', ro: 'Zuìhǎo xiān wèn dàifu.', vi: 'Tốt nhất là hỏi bác sĩ trước.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**应该** cùng nhóm với 会, 能, 可以: đứng trước động từ, phủ định bằng **不**, hỏi bằng 吗 hoặc 应该不应该 (nói gọn 应不应该). Sắc thái: **应该** là "nên, phải lẽ", **最好** là lời khuyên cụ thể trong tình huống này, còn **…吧** là gợi ý nhẹ nhất. Với người lớn tuổi, 您最好… hoặc …吧 nghe dễ chịu hơn 您应该….',
    },
    {
      t: 'table',
      caption: 'Lời khuyên từ nhẹ đến mạnh',
      head: ['Mức', 'Câu', 'Nghĩa'],
      rows: [
        ['gợi ý', '你休息一会儿吧。 Nǐ xiūxi yíhuìr ba.', 'Bạn nghỉ một lát đi.'],
        ['khuyên cụ thể', '你最好休息一天。 Nǐ zuìhǎo xiūxi yì tiān.', 'Bạn tốt nhất nên nghỉ một ngày.'],
        ['nên', '你应该休息。 Nǐ yīnggāi xiūxi.', 'Bạn nên nghỉ ngơi.'],
        ['ngăn lại', '别工作了！ Bié gōngzuò le!', 'Đừng làm việc nữa!'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['我应该吃药吗？ Wǒ yīnggāi chī yào ma?', '对，应该吃。 Duì, yīnggāi chī.', '不用吃药，多休息。 Búyòng chī yào, duō xiūxi.'],
        ['他应该去医院吗？ Tā yīnggāi qù yīyuàn ma?', '应该去，他发烧了。 Yīnggāi qù, tā fāshāo le.', '不用去，他好了。 Búyòng qù, tā hǎo le.'],
        ['我可以去跑步吗？ Wǒ kěyǐ qù pǎobù ma?', '可以，别太累了。 Kěyǐ, bié tài lèi le.', '最好别去。 Zuìhǎo bié qù.'],
        ['我们应该几点到？ Wǒmen yīnggāi jǐ diǎn dào?', '最好八点到。 Zuìhǎo bā diǎn dào.', '不应该太晚。 Bù yīnggāi tài wǎn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 应该 / 不应该 + V',
      head: ['S', '应该 / 不应该', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '应该', '多穿衣服', '你应该多穿衣服。 Nǐ yīnggāi duō chuān yīfu.'],
        ['学生', '应该', '认真学习', '学生应该认真学习。 Xuésheng yīnggāi rènzhēn xuéxí.'],
        ['大伟', '不应该', '睡太晚', '大伟不应该睡太晚。 Dàwěi bù yīnggāi shuì tài wǎn.'],
        ['我们', '应该', '给他打电话', '我们应该给他打电话。 Wǒmen yīnggāi gěi tā dǎ diànhuà.'],
        ['你', '不应该', '上网', '你发烧了，不应该上网。 Nǐ fāshāo le, bù yīnggāi shàngwǎng.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Phủ định bằng 没 khi khuyên: ~~你没应该去。~~ → **你不应该去。**',
        'Đặt 应该 sau động từ: ~~你休息应该。~~ → **你应该休息。**',
        'Trả lời "không cần" cho câu 应该…吗 bằng 不应该: "không cần uống thuốc" là **不用吃药**; 不应该吃药 là "không nên uống thuốc".',
      ],
    },
    { t: 'rule', formula: 'S + (不) 应该 + V · S + 最好 + (别) + V', vi: '应该 = nên. Không cần = 不用, khác với không nên = 不应该.' },
    { t: 'h', text: '④ Từ tách được: 请一天假, 睡八个小时觉' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '请 + thời gian + 假。',
          vi: 'Xin nghỉ bao lâu',
          examples: [
            { en: '{我|wǒ}{想|xiǎng}{请|qǐng}{一|yì}{天|tiān}{假|jià}。', ro: 'Wǒ xiǎng qǐng yì tiān jià.', vi: 'Tôi muốn xin nghỉ một ngày.' },
            { en: '{他|tā}{请|qǐng}{了|le}{三|sān}{天|tiān}{假|jià}。', ro: 'Tā qǐng le sān tiān jià.', vi: 'Anh ấy xin nghỉ ba ngày.' },
            { en: '{你|nǐ}{要|yào}{请|qǐng}{几|jǐ}{天|tiān}{假|jià}？', ro: 'Nǐ yào qǐng jǐ tiān jià?', vi: 'Bạn muốn xin nghỉ mấy ngày?' },
            { en: '{她|tā}{跟|gēn}{老师|lǎoshī}{请|qǐng}{了|le}{半|bàn}{天|tiān}{假|jià}。', ro: 'Tā gēn lǎoshī qǐng le bàn tiān jià.', vi: 'Cô ấy xin cô giáo nghỉ nửa ngày.' },
          ],
        },
        {
          formula: '睡 / 上 / 看 … + 了 + thời gian / số lần + 觉 / 课 / 病。',
          vi: 'Chen thời gian, số lần vào giữa',
          examples: [
            { en: '{我|wǒ}{睡|shuì}{了|le}{八|bā}{个|ge}{小时|xiǎoshí}{觉|jiào}。', ro: 'Wǒ shuì le bā ge xiǎoshí jiào.', vi: 'Tôi ngủ tám tiếng.' },
            { en: '{我们|wǒmen}{上|shàng}{了|le}{两|liǎng}{个|ge}{小时|xiǎoshí}{课|kè}。', ro: 'Wǒmen shàng le liǎng ge xiǎoshí kè.', vi: 'Chúng tôi học hai tiếng.' },
            { en: '{他|tā}{看|kàn}{了|le}{一|yí}{次|cì}{病|bìng}。', ro: 'Tā kàn le yí cì bìng.', vi: 'Anh ấy đi khám một lần.' },
            { en: '{我|wǒ}{跟|gēn}{她|tā}{见|jiàn}{了|le}{一|yí}{次|cì}{面|miàn}。', ro: 'Wǒ gēn tā jiàn le yí cì miàn.', vi: 'Tôi gặp cô ấy một lần.' },
          ],
        },
        {
          formula: '病 / 睡 / 休息 + 了 + thời gian。',
          vi: 'Từ một khối: thời gian đứng sau',
          examples: [
            { en: '{他|tā}{病|bìng}{了|le}{三|sān}{天|tiān}。', ro: 'Tā bìng le sān tiān.', vi: 'Anh ấy ốm ba ngày.' },
            { en: '{我|wǒ}{睡|shuì}{了|le}{四|sì}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ shuì le sì ge xiǎoshí.', vi: 'Tôi ngủ bốn tiếng.' },
            { en: '{她|tā}{休息|xiūxi}{了|le}{一|yì}{天|tiān}。', ro: 'Tā xiūxi le yì tiān.', vi: 'Cô ấy nghỉ một ngày.' },
            { en: '{我们|wǒmen}{运动|yùndòng}{了|le}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒmen yùndòng le yí ge xiǎoshí.', vi: 'Chúng tôi vận động một tiếng.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Nhiều động từ hai chữ thật ra là **động từ + danh từ**: 请 + 假, 睡 + 觉, 上 + 课, 看 + 病, 见 + 面, 吃 + 饭, 洗 + 澡. Khi có thời gian hoặc số lần, phần đó **chen vào giữa**. Còn 休息, 运动, 学习, 工作 là một khối, không tách. Không nhớ chắc thì chọn cách an toàn: nói gọn 睡了八个小时, 上了两个小时课.',
    },
    {
      t: 'table',
      caption: 'Tách được hay không?',
      head: ['Từ', 'Tách?', 'Ví dụ có thời gian'],
      rows: [
        ['请假', 'được', '请两天假 qǐng liǎng tiān jià'],
        ['睡觉', 'được', '睡八个小时觉 shuì bā ge xiǎoshí jiào'],
        ['上课', 'được', '上两个小时课 shang liǎng ge xiǎoshí kè'],
        ['游泳', 'được', '游一个小时泳 yóu yí ge xiǎoshí yǒng'],
        ['休息', 'không', '休息两天 xiūxi liǎng tiān'],
        ['运动', 'không', '运动一个小时 yùndòng yí ge xiǎoshí'],
        ['学习', 'không', '学习三个小时 xuéxí sān ge xiǎoshí'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你要请几天假？ Nǐ yào qǐng jǐ tiān jià?', '我想请两天假。 Wǒ xiǎng qǐng liǎng tiān jià.', '我不请假。 Wǒ bù qǐngjià.'],
        ['你昨天睡了几个小时？ Nǐ zuótiān shuì le jǐ ge xiǎoshí?', '睡了六个小时。 Shuì le liù ge xiǎoshí.', '我没睡觉。 Wǒ méi shuìjiào.'],
        ['她病了几天？ Tā bìng le jǐ tiān?', '病了一个星期。 Bìng le yí ge xīngqī.', '她没生病。 Tā méi shēngbìng.'],
        ['你今天请假了吗？ Nǐ jīntiān qǐngjià le ma?', '请了半天假。 Qǐng le bàn tiān jià.', '没请假。 Méi qǐngjià.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + V + 了 + thời gian + N',
      head: ['S', 'V + 了', 'Thời gian', 'N', 'Câu hoàn chỉnh'],
      rows: [
        ['大伟', '请了', '一天', '假', '大伟请了一天假。 Dàwěi qǐng le yì tiān jià.'],
        ['妹妹', '睡了', '九个小时', '觉', '妹妹睡了九个小时觉。 Mèimei shuì le jiǔ ge xiǎoshí jiào.'],
        ['我们', '上了', '三个小时', '课', '我们上了三个小时课。 Wǒmen shàng le sān ge xiǎoshí kè.'],
        ['我', '洗了', '十分钟', '澡', '我洗了十分钟澡。 Wǒ xǐ le shí fēnzhōng zǎo.'],
        ['他们', '吃了', '一个小时', '饭', '他们吃了一个小时饭。 Tāmen chī le yí ge xiǎoshí fàn.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để thời gian sau cả khối: 我请假一天 có gặp trong đơn từ; khi nói hằng ngày hãy tập **我请一天假。**',
        'Để thời gian sau 睡觉: ~~我睡觉了八个小时。~~ → **我睡了八个小时(觉)。**',
        'Thêm người vào sau 请假 như "xin cô": ~~我请假老师。~~ → **我跟老师请假。**',
      ],
    },
    { t: 'rule', formula: 'V + (了) + thời gian / số lần + N: 请一天假', vi: 'Từ tách được thì chen vào giữa. 休息, 运动 thì để thời gian ở sau.' },
    { t: 'h', text: '⑤ Số lần trong ngày, 每…都, và 别…了' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Khoảng thời gian + V + số + 次。',
          vi: 'Mấy lần một ngày, một tuần',
          examples: [
            { en: '{这|zhè}{个|ge}{药|yào}{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}。', ro: 'Zhè ge yào yì tiān chī sān cì.', vi: 'Thuốc này một ngày uống ba lần.' },
            { en: '{我|wǒ}{一|yí}{个|ge}{星期|xīngqī}{运动|yùndòng}{两|liǎng}{次|cì}。', ro: 'Wǒ yí ge xīngqī yùndòng liǎng cì.', vi: 'Một tuần tôi vận động hai lần.' },
            { en: '{她|tā}{一|yì}{天|tiān}{给|gěi}{妈妈|māma}{打|dǎ}{一|yí}{次|cì}{电话|diànhuà}。', ro: 'Tā yì tiān gěi māma dǎ yí cì diànhuà.', vi: 'Một ngày cô ấy gọi cho mẹ một lần.' },
            { en: '{你|nǐ}{一|yí}{个|ge}{月|yuè}{看|kàn}{几|jǐ}{次|cì}{电影|diànyǐng}？', ro: 'Nǐ yí ge yuè kàn jǐ cì diànyǐng?', vi: 'Một tháng bạn xem phim mấy lần?' },
          ],
        },
        {
          formula: '每 + (lượng từ) + danh từ + 都 + …',
          vi: 'Mỗi … đều …',
          examples: [
            { en: '{每|měi}{个|ge}{人|rén}{都|dōu}{应该|yīnggāi}{运动|yùndòng}。', ro: 'Měi ge rén dōu yīnggāi yùndòng.', vi: 'Mỗi người đều nên vận động.' },
            { en: '{每|měi}{个|ge}{学生|xuésheng}{都|dōu}{有|yǒu}{课本|kèběn}。', ro: 'Měi ge xuésheng dōu yǒu kèběn.', vi: 'Học sinh nào cũng có sách giáo khoa.' },
            { en: '{我|wǒ}{每|měi}{个|ge}{星期天|xīngqītiān}{都|dōu}{休息|xiūxi}。', ro: 'Wǒ měi ge xīngqītiān dōu xiūxi.', vi: 'Chủ nhật nào tôi cũng nghỉ.' },
            { en: '{她|tā}{每|měi}{件|jiàn}{衣服|yīfu}{都|dōu}{很|hěn}{好看|hǎokàn}。', ro: 'Tā měi jiàn yīfu dōu hěn hǎokàn.', vi: 'Cái áo nào của cô ấy cũng đẹp.' },
          ],
        },
        {
          formula: '别 + V + 了！',
          vi: 'Đừng … nữa',
          examples: [
            { en: '{别|bié}{哭|kū}{了|le}！', ro: 'Bié kū le!', vi: 'Đừng khóc nữa!' },
            { en: '{别|bié}{看|kàn}{手机|shǒujī}{了|le}，{睡觉|shuìjiào}{吧|ba}。', ro: 'Bié kàn shǒujī le, shuìjiào ba.', vi: 'Đừng xem điện thoại nữa, đi ngủ đi.' },
            { en: '{你|nǐ}{病|bìng}{了|le}，{别|bié}{工作|gōngzuò}{了|le}。', ro: 'Nǐ bìng le, bié gōngzuò le.', vi: 'Bạn ốm rồi, đừng làm việc nữa.' },
            { en: '{别|bié}{说|shuō}{了|le}，{我|wǒ}{知道|zhīdào}{了|le}。', ro: 'Bié shuō le, wǒ zhīdào le.', vi: 'Đừng nói nữa, tôi biết rồi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Trật tự "một ngày uống ba lần" giống hệt tiếng Việt: **khoảng thời gian + động từ + số lần**. **每** cần lượng từ (每**个**人, 每**件**衣服), trừ những từ như 天, 年 (每天, 每年). Câu có 每 thường đi với **都**. **别…了** khác 别…: thêm 了 là "**nữa**", tức người kia đang làm việc đó.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['这个药一天吃几次？ Zhè ge yào yì tiān chī jǐ cì?', '一天吃两次。 Yì tiān chī liǎng cì.', '不用每天吃。 Búyòng měi tiān chī.'],
        ['你一个星期上几次课？ Nǐ yí ge xīngqī shang jǐ cì kè?', '上五次。 Shang wǔ cì.', '这个星期没有课。 Zhè ge xīngqī méiyǒu kè.'],
        ['每个学生都来了吗？ Měi ge xuésheng dōu lái le ma?', '都来了。 Dōu lái le.', '没有，大伟请假了。 Méiyǒu, Dàwěi qǐngjià le.'],
        ['你每天都运动吗？ Nǐ měi tiān dōu yùndòng ma?', '对，每天都运动。 Duì, měi tiān dōu yùndòng.', '不，一个星期运动一次。 Bù, yí ge xīngqī yùndòng yí cì.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — khoảng thời gian + V + số lần',
      head: ['S', 'Khoảng thời gian', 'V + số lần', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '一天', '洗两次手', '我一天洗五次手。 Wǒ yì tiān xǐ wǔ cì shǒu.'],
        ['他们', '一个星期', '打三次球', '他们一个星期打三次球。 Tāmen yí ge xīngqī dǎ sān cì qiú.'],
        ['爷爷', '一个月', '去一次医院', '爷爷一个月去一次医院。 Yéye yí ge yuè qù yí cì yīyuàn.'],
        ['安娜', '一个星期', '给家里打两次电话', '安娜一个星期给家里打两次电话。 Ānnà yí ge xīngqī gěi jiā li dǎ liǎng cì diànhuà.'],
        ['我们', '一年', '旅游一次', '我们一年旅游一次。 Wǒmen yì nián lǚyóu yí cì.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt số lần trước động từ: ~~一天三次吃药~~ khi nói trọn câu → **一天吃三次药。** (Trên nhãn thuốc ghi gọn 一天三次 thì được.)',
        'Quên lượng từ sau 每: 每人 có gặp trong cách nói gọn; ở mức này hãy nói đủ **每个人**.',
        'Dùng 二 trước 次: ~~一天二次~~ khi nói → **一天两次**.',
      ],
    },
    { t: 'rule', formula: '一天 + V + 三次 · 每 + lượng từ + N + 都 · 别 + V + 了', vi: 'Khoảng thời gian trước, số lần sau động từ. 别…了 = đừng … nữa.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 18 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Tôi đau đầu.', '我头疼。', 'Khác: đầu trước, đau sau.'],
        ['Tôi hơi mệt.', '我有点儿累。', 'Giống: "hơi" trước tính từ.'],
        ['Nói chậm một chút.', '说慢一点儿。', 'Giống: "một chút" sau tính từ.'],
        ['Bạn nên nghỉ ngơi.', '你应该休息。', 'Giống.'],
        ['Tôi xin nghỉ một ngày.', '我请一天假。', 'Khác: "một ngày" chen giữa 请 và 假.'],
        ['Một ngày uống ba lần.', '一天吃三次。', 'Giống; nhưng thuốc thì "ăn".'],
        ['Đừng khóc nữa!', '别哭了！', 'Giống: 了 ở chỗ "nữa".'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 18' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'người + bộ phận + 疼', '我头疼。', 'Nói chỗ đau'],
        ['②', '有点儿 + tính từ ↔ tính từ + 一点儿', '有点儿累 ↔ 慢一点儿', 'Hơi … ↔ … hơn chút'],
        ['③', '(不) 应该 / 最好 + V', '你应该休息。', 'Khuyên'],
        ['④', 'V + thời gian + N', '我请一天假。', 'Từ tách được'],
        ['⑤', '一天 + V + 三次 · 别 + V + 了', '一天吃三次。', 'Số lần; đừng … nữa'],
      ],
    },
    {
      t: 'build',
      id: 'b18-np-ghep',
      title: 'Ghép câu — Bài 18',
      items: [
        { vi: 'Tôi đau đầu, cũng hơi lạnh.', chips: ['{我|wǒ}', '{头|tóu}', '{疼|téng}', '{也|yě}', '{有点儿|yǒudiǎnr}', '{冷|lěng}', '{一点儿|yìdiǎnr}'], answer: ['{我|wǒ}', '{头|tóu}', '{疼|téng}', '{也|yě}', '{有点儿|yǒudiǎnr}', '{冷|lěng}'], ro: 'Wǒ tóu téng yě yǒudiǎnr lěng.' },
        { vi: 'Bạn khó chịu ở đâu?', chips: ['{你|nǐ}', '{哪儿|nǎr}', '{不|bù}', '{舒服|shūfu}', '{吗|ma}'], answer: ['{你|nǐ}', '{哪儿|nǎr}', '{不|bù}', '{舒服|shūfu}'], ro: 'Nǐ nǎr bù shūfu?' },
        { vi: 'Bạn nên đến bệnh viện khám.', chips: ['{你|nǐ}', '{应该|yīnggāi}', '{去|qù}', '{医院|yīyuàn}', '{看病|kànbìng}', '{没|méi}'], answer: ['{你|nǐ}', '{应该|yīnggāi}', '{去|qù}', '{医院|yīyuàn}', '{看病|kànbìng}'], ro: 'Nǐ yīnggāi qù yīyuàn kànbìng.' },
        { vi: 'Tôi muốn xin nghỉ một ngày.', chips: ['{我|wǒ}', '{想|xiǎng}', '{请|qǐng}', '{一|yì}', '{天|tiān}', '{假|jià}', '{次|cì}'], answer: ['{我|wǒ}', '{想|xiǎng}', '{请|qǐng}', '{一|yì}', '{天|tiān}', '{假|jià}'], ro: 'Wǒ xiǎng qǐng yì tiān jià.' },
        { vi: 'Thuốc này một ngày uống ba lần.', chips: ['{这|zhè}', '{个|ge}', '{药|yào}', '{一|yì}', '{天|tiān}', '{吃|chī}', '{三|sān}', '{次|cì}', '{喝|hē}'], answer: ['{这|zhè}', '{个|ge}', '{药|yào}', '{一|yì}', '{天|tiān}', '{吃|chī}', '{三|sān}', '{次|cì}'], ro: 'Zhè ge yào yì tiān chī sān cì.' },
        { vi: 'Xin nói chậm một chút.', chips: ['{请|qǐng}', '{说|shuō}', '{慢|màn}', '{一点儿|yìdiǎnr}', '{有点儿|yǒudiǎnr}'], answer: ['{请|qǐng}', '{说|shuō}', '{慢|màn}', '{一点儿|yìdiǎnr}'], ro: 'Qǐng shuō màn yìdiǎnr.' },
        { vi: 'Đừng xem điện thoại nữa.', chips: ['{别|bié}', '{看|kàn}', '{手机|shǒujī}', '{了|le}', '{没|méi}'], answer: ['{别|bié}', '{看|kàn}', '{手机|shǒujī}', '{了|le}'], ro: 'Bié kàn shǒujī le.' },
        { vi: 'Mỗi người đều nên vận động.', chips: ['{每|měi}', '{个|ge}', '{人|rén}', '{都|dōu}', '{应该|yīnggāi}', '{运动|yùndòng}', '{是|shì}'], answer: ['{每|měi}', '{个|ge}', '{人|rén}', '{都|dōu}', '{应该|yīnggāi}', '{运动|yùndòng}'], ro: 'Měi ge rén dōu yīnggāi yùndòng.' },
        { vi: 'Hôm qua tôi ngủ sáu tiếng.', chips: ['{我|wǒ}', '{昨天|zuótiān}', '{睡|shuì}', '{了|le}', '{六|liù}', '{个|ge}', '{小时|xiǎoshí}', '{没|méi}'], answer: ['{我|wǒ}', '{昨天|zuótiān}', '{睡|shuì}', '{了|le}', '{六|liù}', '{个|ge}', '{小时|xiǎoshí}'], alt: [['{昨天|zuótiān}', '{我|wǒ}', '{睡|shuì}', '{了|le}', '{六|liù}', '{个|ge}', '{小时|xiǎoshí}']], ro: 'Wǒ zuótiān shuì le liù ge xiǎoshí.' },
        { vi: 'Sức khoẻ bà bạn thế nào?', chips: ['{你|nǐ}', '{奶奶|nǎinai}', '{身体|shēntǐ}', '{怎么样|zěnmeyàng}', '{吗|ma}'], answer: ['{你|nǐ}', '{奶奶|nǎinai}', '{身体|shēntǐ}', '{怎么样|zěnmeyàng}'], ro: 'Nǐ nǎinai shēntǐ zěnmeyàng?' },
      ],
    },
    {
      t: 'quiz',
      id: 'b18-np-dien',
      title: 'Điền một từ vào （　）: 疼 · 有点儿 · 一点儿 · 应该 · 不用 · 怎么了 · 怎么样 · 假 · 次 · 别',
      kind: 'fill',
      grammar: '有点儿 + tính từ · tính từ + 一点儿 · 应该 + V · 请…假 · 别…了',
      items: [
        { q: '{我|wǒ}{肚子|dùzi}（　），{不|bù}{想|xiǎng}{吃饭|chīfàn}。 (ĐAU)', answers: ['疼'], hint: 'Đứng sau bộ phận' },
        { q: '{这|zhè}{件|jiàn}{大衣|dàyī}（　）{贵|guì}，{我|wǒ}{不|bù}{买|mǎi}。 (HƠI)', answers: ['有点儿'], hint: 'Đứng trước tính từ' },
        { q: '{老师|lǎoshī}，{请|qǐng}{说|shuō}{慢|màn}（　）。 (MỘT CHÚT)', answers: ['一点儿'], hint: 'Đứng sau tính từ' },
        { q: '{你|nǐ}{发烧|fāshāo}{了|le}，（　）{去|qù}{看病|kànbìng}。 (NÊN)', answers: ['应该', '最好'], hint: 'Đứng trước động từ' },
        { q: '{我|wǒ}{好|hǎo}{了|le}，（　）{吃|chī}{药|yào}{了|le}。 (KHÔNG CẦN)', answers: ['不用'], hint: 'Khác "không nên"' },
        { q: '{你|nǐ}（　）？{你|nǐ}{在|zài}{哭|kū}{吗|ma}？ (SAO THẾ, ba chữ)', answers: ['怎么了'], hint: 'Hỏi khi thấy bất thường' },
        { q: '{你|nǐ}{爷爷|yéye}{身体|shēntǐ}（　）？ (THẾ NÀO, ba chữ)', answers: ['怎么样'], hint: 'Hỏi thăm' },
        { q: '{我|wǒ}{想|xiǎng}{请|qǐng}{两|liǎng}{天|tiān}（　）。 (xin nghỉ)', answers: ['假'], hint: 'Phần sau của 请…' },
        { q: '{一|yì}{天|tiān}{吃|chī}{三|sān}（　）{药|yào}。 (LẦN)', answers: ['次'], hint: 'Lượng từ chỉ số lần' },
        { q: '{很|hěn}{晚|wǎn}{了|le}，（　）{工作|gōngzuò}{了|le}！ (ĐỪNG)', answers: ['别', '不要'], hint: 'Đi với 了 ở cuối' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 18',
      items: [
        m('"Anh ấy đau răng." Câu nào đúng?', ['他疼牙。', '他有疼牙。', '他牙疼。', '他是牙疼吗了。'], 2, 'Người + bộ phận + 疼.'),
        m('"Hôm nay hơi lạnh." Câu nào đúng?', ['今天有点儿冷。', '今天一点儿冷。', '今天冷有点儿。', '今天有冷一点儿。'], 0, '有点儿 đứng trước tính từ.'),
        m('"Rẻ hơn một chút được không?" Câu nào đúng?', ['有点儿便宜，行吗？', '一点儿便宜，行吗？', '便宜有点儿，行吗？', '便宜一点儿，行吗？'], 3, 'Yêu cầu "… hơn chút" → tính từ + 一点儿.'),
        m('"Tôi xin nghỉ ba ngày." (đã xin) Câu nào đúng?', ['我请假了三天吗。', '我请了三天假。', '我三天了请假。', '我请了假三天次。'], 1, 'Thời gian chen giữa 请 và 假.'),
        m('Bạn mình không cần đi viện nữa. Nói thế nào?', ['你不应该去医院吗。', '你不用去医院了。', '你没应该去医院。', '你别医院去了。'], 1, 'Không cần = 不用.'),
        m('Bạn thấy Anna ôm mặt khóc. Hỏi thế nào?', ['你怎么样去？', '你多大了？', '你怎么走？', '你怎么了？'], 3, 'Thấy bất thường → 怎么了.'),
        m('Câu nào **sai**?', ['你没应该喝咖啡。', '你不应该喝咖啡。', '你最好别喝咖啡。', '你别喝咖啡了。'], 0, '应该 phủ định bằng 不.'),
        m('"Một tuần tôi vận động hai lần." Câu nào đúng?', ['我两次运动一个星期。', '我运动一个星期二次。', '我一个星期运动两次。', '我一个星期两次了运动。'], 2, 'Khoảng thời gian + V + số lần; dùng 两次.'),
        m('Đứa bé đang khóc. Bạn dỗ:', ['没哭了！', '不哭吗！', '别哭过！', '别哭了！'], 3, '别 + V + 了 = đừng … nữa.'),
        m('Chọn câu đúng nghĩa "Mỗi học sinh đều có sách":', ['每学生个都有书。', '都每个学生有书。', '每个学生都有书。', '每个学生有都书。'], 2, '每 + lượng từ + danh từ + 都 + ….'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b18-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 18 — 12 chữ: 头 身 体 每 应 该 药 疼 病 眼 脚 睛',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về cơ thể và sức khoẻ; nhận ra bộ 疒 (bệnh), 目 (mắt), 月 (thịt) và phân biệt chắc các cặp 体 – 休, 每 – 海, 眼 – 跟.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 18. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        '**Bộ 疒** (bệnh) là hình người nằm trên giường. Thấy nó là nghĩ tới ốm đau: **病, 疼**.',
        '**Bộ 目** (mắt) đứng bên trái **眼, 睛**. **Bộ 月** trong **脚** không phải mặt trăng mà là **thịt**, chỉ bộ phận cơ thể: 脚, 脸, 肚.',
        '**Bộ 艹** (cỏ) trên đầu **药**: ngày xưa thuốc là cây cỏ.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 18',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['头', 'tóu', 'ĐẦU', '大 (đại — to)', '5', 'đầu', '头疼'],
        ['身', 'shēn', 'THÂN', '身 (thân — mình)', '7', 'thân mình', '身体 · 身上'],
        ['体', 'tǐ', 'THỂ', '亻 (nhân — người)', '7', 'cơ thể', '身体'],
        ['每', 'měi', 'MỖI', '母 (mẫu — mẹ)', '7', 'mỗi', '每天 · 每个人'],
        ['应', 'yīng', 'ỨNG', '广 (nghiễm — mái nhà)', '7', 'nên', '应该'],
        ['该', 'gāi', 'CAI', '讠 (ngôn — lời nói)', '8', 'nên', '应该'],
        ['药', 'yào', 'DƯỢC', '艹 (thảo — cỏ)', '9', 'thuốc', '吃药 · 药店'],
        ['疼', 'téng', 'ĐÔNG', '疒 (nạch — bệnh)', '10', 'đau', '头疼'],
        ['病', 'bìng', 'BỆNH', '疒 (nạch — bệnh)', '10', 'bệnh, ốm', '生病 · 看病'],
        ['眼', 'yǎn', 'NHÃN', '目 (mục — mắt)', '11', 'mắt', '眼睛'],
        ['脚', 'jiǎo', 'CƯỚC', '月 (nhục — thịt)', '11', 'bàn chân', '脚疼'],
        ['睛', 'jīng', 'TÌNH', '目 (mục — mắt)', '13', 'con ngươi', '眼睛'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**头**: chữ 大 (người dang tay) thêm hai chấm bên trên, chỉ vào cái **đầu**.',
        '**身**: người đứng nghiêng, bụng to phía trước: **thân mình**.',
        '**体** = **亻** (người) + **本** (gốc): gốc của con người là **cơ thể**.',
        '**每**: người mẹ (母) cài trâm trên đầu, ngày **nào** cũng vậy.',
        '**应**: dưới mái nhà 广 mọi người **đáp lời**, việc nên làm.',
        '**该** = **讠** (lời nói) + **亥** (gợi âm): lời nhắc việc **nên** làm.',
        '**药** = **艹** (cỏ) + **约** (gợi âm yuē): cây cỏ làm **thuốc**.',
        '**疼** = **疒** (bệnh) + **冬** (mùa đông): bệnh gặp trời lạnh càng **đau**.',
        '**病** = **疒** (bệnh) + **丙** (âm bǐng): **ốm**.',
        '**眼** = **目** (mắt) + **艮**: con **mắt**.',
        '**脚** = **月** (thịt) + **却** (gợi âm): bàn **chân**.',
        '**睛** = **目** (mắt) + **青** (âm qīng): **con ngươi** xanh trong.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**体 ↔ 休**: 体 (cơ thể) có 本, 休 (nghỉ, Bài 6) có 木. Hơn nhau một nét ngang dưới.',
        '**睛 ↔ 晴**: mắt có 目, trời nắng (晴天) có 日. Bên phải đều là 青.',
        '**眼 ↔ 跟**: cùng có 艮 bên phải. 眼 có 目, 跟 có 足.',
        '**头 ↔ 买**: 买 (mua) có thêm nét gập trên đầu.',
        '**该 ↔ 孩**: 该 có 讠, 孩 (trẻ em, Bài 16) có 子.',
        '**疼 ↔ 冬**: thêm mái bệnh 疒 thì mùa đông thành "đau".',
      ],
    },
    {
      t: 'readkanji',
      id: 'b18-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 睛, 服 đọc nhẹ), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{头|tóu}{疼|téng}。', ro: 'Wǒ tóu téng.', vi: 'Tôi đau đầu.' },
        { text: '{你|nǐ}{怎么|zěnme}{了|le}？', ro: 'Nǐ zěnme le?', vi: 'Bạn sao thế?' },
        { text: '{他|tā}{生病|shēngbìng}{了|le}。', ro: 'Tā shēngbìng le.', vi: 'Anh ấy bị ốm rồi.' },
        { text: '{你|nǐ}{应该|yīnggāi}{休息|xiūxi}。', ro: 'Nǐ yīnggāi xiūxi.', vi: 'Bạn nên nghỉ ngơi.' },
        { text: '{你|nǐ}{吃|chī}{药|yào}{了|le}{吗|ma}？', ro: 'Nǐ chī yào le ma?', vi: 'Bạn uống thuốc chưa?' },
        { text: '{我|wǒ}{去|qù}{医院|yīyuàn}{看病|kànbìng}。', ro: 'Wǒ qù yīyuàn kànbìng.', vi: 'Tôi đến bệnh viện khám.' },
        { text: '{她|tā}{的|de}{眼睛|yǎnjing}{很|hěn}{大|dà}。', ro: 'Tā de yǎnjing hěn dà.', vi: 'Mắt cô ấy to.' },
        { text: '{我|wǒ}{每天|měi tiān}{都|dōu}{跑步|pǎobù}。', ro: 'Wǒ měi tiān dōu pǎobù.', vi: 'Ngày nào tôi cũng chạy bộ.' },
        { text: '{你|nǐ}{身体|shēntǐ}{怎么样|zěnmeyàng}？', ro: 'Nǐ shēntǐ zěnmeyàng?', vi: 'Sức khoẻ bạn thế nào?' },
        { text: '{走|zǒu}{了|le}{一|yì}{天|tiān}，{脚|jiǎo}{很|hěn}{疼|téng}。', ro: 'Zǒu le yì tiān, jiǎo hěn téng.', vi: 'Đi bộ cả ngày, chân đau.' },
        { text: '{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}{药|yào}。', ro: 'Yì tiān chī sān cì yào.', vi: 'Một ngày uống thuốc ba lần.' },
        { text: '{药店|yàodiàn}{在|zài}{医院|yīyuàn}{旁边|pángbiān}。', ro: 'Yàodiàn zài yīyuàn pángbiān.', vi: 'Hiệu thuốc ở cạnh bệnh viện.' },
        { text: '{每|měi}{个|ge}{人|rén}{都|dōu}{有|yǒu}{事|shì}。', ro: 'Měi ge rén dōu yǒu shì.', vi: 'Ai cũng có việc.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['病人', 'bìngrén', 'BỆNH NHÂN', 'người bệnh (Bài 12)'],
        ['病房', 'bìngfáng', 'BỆNH PHÒNG', 'phòng bệnh (từ mở rộng)'],
        ['药房', 'yàofáng', 'DƯỢC PHÒNG', 'phòng thuốc (từ mở rộng)'],
        ['中药', 'zhōngyào', 'TRUNG DƯỢC', 'thuốc Bắc (từ mở rộng)'],
        ['体重', 'tǐzhòng', 'THỂ TRỌNG', 'cân nặng (từ mở rộng)'],
        ['头发', 'tóufa', 'ĐẦU PHÁT', 'tóc (từ mở rộng)'],
        ['眼药', 'yǎnyào', 'NHÃN DƯỢC', 'thuốc mắt (từ mở rộng)'],
        ['体育', 'tǐyù', 'THỂ DỤC', 'thể dục, thể thao (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b18-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về Đại Vĩ bị cảm. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{大伟|Dàwěi}{今天|jīntiān}{不|bù}{舒服|shūfu}。{他|tā}{头|tóu}{疼|téng}，{也|yě}{有点儿|yǒudiǎnr}{咳嗽|késou}。{他|tā}{昨天|zuótiān}{晚上|wǎnshang}{睡|shuì}{了|le}{四|sì}{个|ge}{小时|xiǎoshí}。{兰兰|Lánlan}{说|shuō}：“{你|nǐ}{应该|yīnggāi}{休息|xiūxi}。”', ro: 'Dàwěi jīntiān bù shūfu. Tā tóu téng, yě yǒudiǎnr késou. Tā zuótiān wǎnshang shuì le sì ge xiǎoshí. Lánlan shuō: "Nǐ yīnggāi xiūxi."', vi: 'Hôm nay Đại Vĩ khó chịu. Cậu đau đầu, cũng hơi ho. Tối qua cậu ngủ bốn tiếng. Lan nói: "Bạn nên nghỉ ngơi."' },
        { text: '{兰兰|Lánlan}{跟|gēn}{大伟|Dàwěi}{一起|yìqǐ}{去|qù}{药店|yàodiàn}。{这|zhè}{个|ge}{药|yào}{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}。{大伟|Dàwěi}{给|gěi}{老师|lǎoshī}{打电话|dǎ diànhuà}，{请|qǐng}{了|le}{一|yì}{天|tiān}{假|jià}。', ro: 'Lánlan gēn Dàwěi yìqǐ qù yàodiàn. Zhè ge yào yì tiān chī sān cì. Dàwěi gěi lǎoshī dǎ diànhuà, qǐng le yì tiān jià.', vi: 'Lan đi hiệu thuốc cùng Đại Vĩ. Thuốc này một ngày uống ba lần. Đại Vĩ gọi cho cô giáo, xin nghỉ một ngày.' },
        { text: '{两|liǎng}{天|tiān}{了|le}，{大伟|Dàwěi}{好|hǎo}{了|le}。{他|tā}{说|shuō}：“{身体|shēntǐ}{最|zuì}{重要|zhòngyào}，{我|wǒ}{每天|měi tiān}{都|dōu}{要|yào}{早|zǎo}{一点儿|yìdiǎnr}{睡|shuì}！”', ro: 'Liǎng tiān le, Dàwěi hǎo le. Tā shuō: "Shēntǐ zuì zhòngyào, wǒ měi tiān dōu yào zǎo yìdiǎnr shuì!"', vi: 'Hai ngày rồi, Đại Vĩ đã khoẻ. Cậu nói: "Sức khoẻ là quan trọng nhất, ngày nào mình cũng phải ngủ sớm hơn!"' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 18',
      items: [
        m('Chữ nào nghĩa là "đau"?', ['病', '疼', '药', '体'], 1, '疼 téng = đau. 病 là ốm, 药 là thuốc, 体 là cơ thể.'),
        m('Bộ 疒 trong 病 và 疼 cho biết điều gì?', ['liên quan tới ốm đau', 'liên quan tới ăn uống', 'liên quan tới đi lại', 'liên quan tới thời tiết'], 0, '疒 là hình người nằm giường bệnh.'),
        m('Chữ 体 gồm hai phần nào?', ['亻 + 木', '日 + 本', '亻 + 本', '目 + 艮'], 2, '亻 + 本 = 体 (cơ thể). 亻 + 木 = 休 (nghỉ).'),
        m('Chữ nào điền vào 眼（　） để thành "mắt"?', ['睛', '晴', '请', '情'], 0, 'Mắt có bộ 目. 晴 có 日 (trời nắng), 请 có 讠 (mời), 情 có 忄 (tình cảm).'),
        m('Âm Hán Việt của 药 là gì?', ['ĐƯỜNG', 'YẾU', 'DỤNG', 'DƯỢC'], 3, '药 = DƯỢC (thuốc).'),
        m('Bộ 月 trong 脚, 脸, 肚 chỉ gì?', ['ánh trăng ban đêm', 'bộ phận cơ thể', 'tháng trong năm', 'sự sáng sủa'], 1, 'Ở các chữ này 月 là dạng của 肉 (thịt).'),
        m('中药 trong bảng đoán nghĩa là:', ['thuốc uống giữa ngày', 'thuốc Bắc', 'hiệu thuốc', 'thuốc mắt'], 1, 'TRUNG DƯỢC = thuốc cổ truyền Trung Quốc.'),
        m('Biển 药店 treo ở đâu?', ['hiệu sách', 'quán ăn', 'bệnh viện', 'hiệu thuốc'], 3, '药 + 店 = hiệu thuốc. Bệnh viện là 医院.'),
        m('Chữ 每 nghĩa là gì?', ['mỗi', 'mẹ', 'biển', 'mua'], 0, '每天 = mỗi ngày.'),
        m('Chữ nào có nhiều nét nhất?', ['脚', '病', '睛', '药'], 2, '睛 có 13 nét. 脚 11, 病 10, 药 9.'),
      ],
    },
    {
      t: 'write',
      id: 'b18-viet-chu',
      title: 'Tập viết 12 chữ của Bài 18',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 头 viết hai chấm trước; 病 và 疼 viết khung 疒 trước rồi mới tới phần trong; 身 nét phẩy dài viết sau cùng.',
      chars: ['头', '身', '体', '每', '应', '该', '药', '疼', '病', '眼', '脚', '睛'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b18-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 18 — kiểu đề HSK 1',
  goal: 'Nghe ra ai không khoẻ, đau ở đâu, đã uống thuốc chưa, uống mấy lần và được khuyên làm gì.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **ai – đau đâu – làm gì – mấy lần / mấy ngày**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Đề hay hỏi điều **không** có: 不发烧 bù fāshāo, 不用去医院 búyòng qù yīyuàn. Nghe thấy 不 thì gạch ngay việc đó.',
        'Đừng lẫn **số lần** (三次) với **số ngày** (三天) và **số giờ** (三个小时).',
        'Phân biệt **头 tóu** (đầu, thanh 2) với **都 dōu** (đều, thanh 1).',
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
      id: 'b18-nghe-1',
      title: 'Năm bức tranh về sức khoẻ',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{他|tā}{头|tóu}{疼|téng}。', ro: 'Tā tóu téng.', vi: 'Anh ấy đau đầu.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{她|tā}{在|zài}{吃|chī}{药|yào}。', ro: 'Tā zài chī yào.', vi: 'Cô ấy đang uống thuốc.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{孩子|háizi}{牙|yá}{疼|téng}。', ro: 'Háizi yá téng.', vi: 'Đứa bé đau răng.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{他|tā}{每天|měi tiān}{都|dōu}{运动|yùndòng}。', ro: 'Tā měi tiān dōu yùndòng.', vi: 'Ngày nào anh ấy cũng vận động.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{她|tā}{在|zài}{医院|yīyuàn}{看病|kànbìng}。', ro: 'Tā zài yīyuàn kànbìng.', vi: 'Cô ấy đang khám ở bệnh viện.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một chàng trai ôm đầu, nhăn mặt.', ['Đúng (√)', 'Sai (×)'], 0, '头疼 = đau đầu → khớp.'),
        m('Câu 2 — Tranh: một cô gái uống cốc cà phê, trên bàn có bánh.', ['Đúng (√)', 'Sai (×)'], 1, '吃药 = uống thuốc. Trong tranh cô gái uống cà phê.'),
        m('Câu 3 — Tranh: một em bé ôm bụng.', ['Đúng (√)', 'Sai (×)'], 1, '牙疼 = đau răng. Đau bụng là 肚子疼.'),
        m('Câu 4 — Tranh: bảy ô lịch trong tuần, ô nào cũng vẽ một người đang chạy.', ['Đúng (√)', 'Sai (×)'], 0, '每天都运动 = ngày nào cũng vận động → khớp.'),
        m('Câu 5 — Tranh: một cô gái ngồi trước mặt bác sĩ.', ['Đúng (√)', 'Sai (×)'], 0, '在医院看病 = khám ở bệnh viện → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b18-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh: đau ở đâu, mấy lần, nên làm gì.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{怎么|zěnme}{了|le}？{头|tóu}{疼|téng}{吗|ma}？', ro: 'Nǐ zěnme le? Tóu téng ma?', vi: 'Bạn sao thế? Đau đầu à?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{头|tóu}{不|bù}{疼|téng}，{我|wǒ}{肚子|dùzi}{疼|téng}。', ro: 'Tóu bù téng, wǒ dùzi téng.', vi: 'Đầu không đau, tôi đau bụng.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{这|zhè}{个|ge}{药|yào}{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}{吗|ma}？', ro: 'Zhè ge yào yì tiān chī sān cì ma?', vi: 'Thuốc này một ngày uống ba lần à?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{不|bú}{是|shì}，{早上|zǎoshang}{一|yí}{次|cì}，{晚上|wǎnshang}{一|yí}{次|cì}。', ro: 'Bú shì, zǎoshang yí cì, wǎnshang yí cì.', vi: 'Không, sáng một lần, tối một lần.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{王明|Wáng Míng}{今天|jīntiān}{为什么|wèi shénme}{没|méi}{来|lái}？', ro: 'Wáng Míng jīntiān wèi shénme méi lái?', vi: 'Hôm nay sao Vương Minh không đến?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{他|tā}{妈妈|māma}{病|bìng}{了|le}，{他|tā}{请|qǐng}{了|le}{两|liǎng}{天|tiān}{假|jià}。', ro: 'Tā māma bìng le, tā qǐng le liǎng tiān jià.', vi: 'Mẹ cậu ấy ốm, cậu ấy xin nghỉ hai ngày.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{感冒|gǎnmào}{了|le}，{要|yào}{去|qù}{医院|yīyuàn}{吗|ma}？', ro: 'Wǒ gǎnmào le, yào qù yīyuàn ma?', vi: 'Tôi bị cảm, có cần đến bệnh viện không?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{你|nǐ}{不|bù}{发烧|fāshāo}，{不用|búyòng}{去|qù}。{多|duō}{休息|xiūxi}{吧|ba}。', ro: 'Nǐ bù fāshāo, búyòng qù. Duō xiūxi ba.', vi: 'Bạn không sốt, không cần đi. Nghỉ nhiều vào.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ đau ở đâu?', ['đầu', 'bụng', 'răng'], 1, '头不疼，我肚子疼.'),
        m('Cặp 2: Thuốc uống một ngày mấy lần?', ['hai lần', 'ba lần', 'một lần'], 0, '早上一次 + 晚上一次 = hai lần.'),
        m('Cặp 3: Ai bị ốm?', ['Vương Minh', 'cô giáo', 'mẹ Vương Minh'], 2, '他妈妈病了. Vương Minh xin nghỉ.'),
        m('Cặp 4: Người nam khuyên làm gì?', ['đến bệnh viện', 'nghỉ ngơi nhiều', 'uống thuốc'], 1, '不用去…多休息吧.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Vương Minh thăm Đại Vĩ' },
    {
      t: 'listen',
      id: 'b18-nghe-3',
      title: 'Buổi tối ở ký túc xá',
      lines: [
        { who: '王明', voice: 'zh-nam', text: '{大伟|Dàwěi}，{你|nǐ}{好|hǎo}{一点儿|yìdiǎnr}{了|le}{吗|ma}？', ro: 'Dàwěi, nǐ hǎo yìdiǎnr le ma?', vi: 'Đại Vĩ, bạn đỡ hơn chưa?' },
        { who: '大伟', voice: 'zh-nam', text: '{好|hǎo}{一点儿|yìdiǎnr}{了|le}。{头|tóu}{不|bù}{疼|téng}{了|le}，{还|hái}{有点儿|yǒudiǎnr}{咳嗽|késou}。', ro: 'Hǎo yìdiǎnr le. Tóu bù téng le, hái yǒudiǎnr késou.', vi: 'Đỡ hơn rồi. Đầu không đau nữa, vẫn hơi ho.' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{给|gěi}{你|nǐ}{买|mǎi}{了|le}{水果|shuǐguǒ}{和|hé}{面条儿|miàntiáor}。{你|nǐ}{吃|chī}{晚饭|wǎnfàn}{了|le}{没有|méiyǒu}？', ro: 'Wǒ gěi nǐ mǎi le shuǐguǒ hé miàntiáor. Nǐ chī wǎnfàn le méiyǒu?', vi: 'Mình mua cho bạn hoa quả và mì. Bạn ăn tối chưa?' },
        { who: '大伟', voice: 'zh-nam', text: '{还|hái}{没|méi}{呢|ne}，{我|wǒ}{正在|zhèngzài}{看|kàn}{作业|zuòyè}。', ro: 'Hái méi ne, wǒ zhèngzài kàn zuòyè.', vi: 'Chưa, mình đang xem bài tập.' },
        { who: '王明', voice: 'zh-nam', text: '{别|bié}{看|kàn}{了|le}！{你|nǐ}{应该|yīnggāi}{先|xiān}{吃饭|chīfàn}，{再|zài}{吃|chī}{药|yào}，{然后|ránhòu}{睡觉|shuìjiào}。', ro: 'Bié kàn le! Nǐ yīnggāi xiān chīfàn, zài chī yào, ránhòu shuìjiào.', vi: 'Đừng xem nữa! Bạn nên ăn cơm trước, rồi uống thuốc, sau đó đi ngủ.' },
        { who: '大伟', voice: 'zh-nam', text: '{好|hǎo}，{听|tīng}{你|nǐ}{的|de}。{明天|míngtiān}{我|wǒ}{能|néng}{去|qù}{上课|shàngkè}{吗|ma}？', ro: 'Hǎo, tīng nǐ de. Míngtiān wǒ néng qù shàngkè ma?', vi: 'Được, nghe lời bạn. Mai mình đi học được không?' },
        { who: '王明', voice: 'zh-nam', text: '{你|nǐ}{最好|zuìhǎo}{再|zài}{休息|xiūxi}{一|yì}{天|tiān}。{我|wǒ}{帮|bāng}{你|nǐ}{告诉|gàosu}{老师|lǎoshī}。', ro: 'Nǐ zuìhǎo zài xiūxi yì tiān. Wǒ bāng nǐ gàosu lǎoshī.', vi: 'Bạn tốt nhất nên nghỉ thêm một ngày. Mình báo cô giúp bạn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('大伟现在哪儿不舒服？', ['头疼', '咳嗽', '牙疼'], 1, '头不疼了，还有点儿咳嗽.'),
        m('王明买了什么？', ['水果和面条儿', '水果和药', '面条儿和书'], 0, '我给你买了水果和面条儿.'),
        m('大伟应该先做什么？', ['吃药', '睡觉', '吃饭'], 2, '先吃饭，再吃药，然后睡觉.'),
        m('明天大伟最好做什么？', ['上课', '去医院', '休息'], 2, '你最好再休息一天.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Cô Lý nói về sức khoẻ' },
    {
      t: 'listen',
      id: 'b18-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Cô Lý dặn cả lớp trong tuần nhiều người bị cảm. Ghi: mấy người nghỉ, nên làm gì, mấy tiếng, mấy lần.',
      lines: [
        { who: '李老师', voice: 'zh-nu', text: '{大家|dàjiā}{好|hǎo}！{天气|tiānqì}{很|hěn}{冷|lěng}，{我们|wǒmen}{班|bān}{有|yǒu}{四|sì}{个|ge}{学生|xuésheng}{感冒|gǎnmào}{了|le}。', ro: 'Dàjiā hǎo! Tiānqì hěn lěng, wǒmen bān yǒu sì ge xuésheng gǎnmào le.', vi: 'Chào cả lớp! Trời lạnh, lớp ta có bốn bạn bị cảm.' },
        { who: '李老师', voice: 'zh-nu', text: '{你们|nǐmen}{应该|yīnggāi}{多|duō}{穿|chuān}{衣服|yīfu}，{多|duō}{喝|hē}{热|rè}{水|shuǐ}。', ro: 'Nǐmen yīnggāi duō chuān yīfu, duō hē rè shuǐ.', vi: 'Các em nên mặc nhiều áo, uống nhiều nước ấm.' },
        { who: '李老师', voice: 'zh-nu', text: '{每天|měi tiān}{最好|zuìhǎo}{睡|shuì}{八|bā}{个|ge}{小时|xiǎoshí}，{别|bié}{睡|shuì}{太|tài}{晚|wǎn}。', ro: 'Měi tiān zuìhǎo shuì bā ge xiǎoshí, bié shuì tài wǎn.', vi: 'Mỗi ngày tốt nhất nên ngủ tám tiếng, đừng ngủ quá muộn.' },
        { who: '李老师', voice: 'zh-nu', text: '{我|wǒ}{一|yí}{个|ge}{星期|xīngqī}{游泳|yóuyǒng}{三|sān}{次|cì}，{身体|shēntǐ}{很|hěn}{好|hǎo}！{你们|nǐmen}{也|yě}{应该|yīnggāi}{运动|yùndòng}。', ro: 'Wǒ yí ge xīngqī yóuyǒng sān cì, shēntǐ hěn hǎo! Nǐmen yě yīnggāi yùndòng.', vi: 'Một tuần cô bơi ba lần, sức khoẻ tốt! Các em cũng nên vận động.' },
        { who: '李老师', voice: 'zh-nu', text: '{生病|shēngbìng}{了|le}，{记得|jìde}{给|gěi}{我|wǒ}{打电话|dǎ diànhuà}{请假|qǐngjià}。', ro: 'Shēngbìng le, jìde gěi wǒ dǎ diànhuà qǐngjià.', vi: 'Bị ốm thì nhớ gọi điện cho cô xin nghỉ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('几个学生感冒了？', ['四个', '三个', '八个'], 0, '有四个学生感冒了. 三 là số lần bơi, 八 là số giờ ngủ.'),
        m('学生应该多喝什么？', ['咖啡', '热水', '牛奶'], 1, '多喝热水.'),
        m('每天最好睡几个小时？', ['八个小时', '四个小时', '三个小时'], 0, '每天最好睡八个小时.'),
        m('李老师做什么运动？', ['跑步', '爬山', '游泳'], 2, '我一个星期游泳三次.'),
        m('学生生病了，应该做什么？', ['来学校上课', '给老师打电话', '去老师家'], 1, '记得给我打电话请假.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b18-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 18 — hỏi thăm và nói về sức khoẻ',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về sức khoẻ; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và kể một lần mình bị ốm trong 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **疼 téng** · **舒服 shūfu** (sau nhẹ) · **眼睛 yǎnjing** · **应该 yīnggāi** · **有点儿 yǒudiǎnr** · **感冒 gǎnmào** · **睡 shuì**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 18.',
        'Cuối bài: trả lời 5 câu hỏi về **sức khoẻ và thói quen của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b18-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{你|nǐ}{怎么|zěnme}{了|le}？', ipa: 'Nǐ zěnme le?', vi: 'Bạn sao thế? — zěnme: 3 + nhẹ' },
        { text: '{我|wǒ}{头|tóu}{疼|téng}。', ipa: 'Wǒ tóu téng.', vi: 'Tôi đau đầu. — tóu téng 2–2' },
        { text: '{我|wǒ}{感冒|gǎnmào}{了|le}。', ipa: 'Wǒ gǎnmào le.', vi: 'Tôi bị cảm rồi. — gǎnmào 3–4' },
        { text: '{你|nǐ}{哪儿|nǎr}{不|bù}{舒服|shūfu}？', ipa: 'Nǐ nǎr bù shūfu?', vi: 'Bạn khó chịu ở đâu? — bù shūfu' },
        { text: '{我|wǒ}{有点儿|yǒudiǎnr}{累|lèi}。', ipa: 'Wǒ yǒudiǎnr lèi.', vi: 'Tôi hơi mệt. — yǒudiǎnr' },
        { text: '{你|nǐ}{应该|yīnggāi}{休息|xiūxi}。', ipa: 'Nǐ yīnggāi xiūxi.', vi: 'Bạn nên nghỉ ngơi. — yīnggāi 1–1' },
        { text: '{记得|jìde}{吃|chī}{药|yào}。', ipa: 'Jìde chī yào.', vi: 'Nhớ uống thuốc. — jìde' },
        { text: '{一|yì}{天|tiān}{吃|chī}{三|sān}{次|cì}。', ipa: 'Yì tiān chī sān cì.', vi: 'Một ngày uống ba lần. — yì tiān' },
        { text: '{我|wǒ}{想|xiǎng}{请|qǐng}{一|yì}{天|tiān}{假|jià}。', ipa: 'Wǒ xiǎng qǐng yì tiān jià.', vi: 'Tôi muốn xin nghỉ một ngày. — jià thanh 4' },
        { text: '{你|nǐ}{奶奶|nǎinai}{身体|shēntǐ}{怎么样|zěnmeyàng}？', ipa: 'Nǐ nǎinai shēntǐ zěnmeyàng?', vi: 'Sức khoẻ bà bạn thế nào? — shēntǐ 1–3' },
        { text: '{我|wǒ}{每天|měi tiān}{睡|shuì}{八|bā}{个|ge}{小时|xiǎoshí}。', ipa: 'Wǒ měi tiān shuì bā ge xiǎoshí.', vi: 'Mỗi ngày tôi ngủ tám tiếng. — shuì' },
        { text: '{别|bié}{看|kàn}{手机|shǒujī}{了|le}，{早|zǎo}{一点儿|yìdiǎnr}{睡|shuì}{吧|ba}。', ipa: 'Bié kàn shǒujī le, zǎo yìdiǎnr shuì ba.', vi: 'Đừng xem điện thoại nữa, ngủ sớm đi.' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi nói chỗ đau',
      items: [
        '**头疼 tóuténg**: hai thanh 2 liền nhau, cả hai đều đi lên. Đừng hạ giọng ở chữ sau.',
        '**药 yào ↔ 要 yào**: đồng âm. Người nghe phân biệt nhờ 吃: 吃药 uống thuốc.',
        '**舒服 shūfu ↔ 书 shū**: 舒 và 书 cùng đọc shū, 服 trong 舒服 đọc nhẹ.',
        '**睡 shuì ↔ 水 shuǐ**: ngủ (thanh 4) và nước (thanh 3). 我想睡 (muốn ngủ) khác 我想喝水.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Giám khảo hỏi về sức khoẻ và thói quen. Thí sinh trả lời ngắn, có **số giờ** hoặc **số lần** cho cụ thể. Đọc mẫu đối đáp dưới đây.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{今天|jīntiān}{身体|shēntǐ}{怎么样|zěnmeyàng}？', ro: 'Nǐ jīntiān shēntǐ zěnmeyàng?', vi: 'Hôm nay em thấy trong người thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{很|hěn}{好|hǎo}，{谢谢|xièxie}{老师|lǎoshī}！', ro: 'Hěn hǎo, xièxie lǎoshī!', vi: 'Em khoẻ ạ, em cảm ơn thầy cô!' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{每天|měi tiān}{睡|shuì}{几|jǐ}{个|ge}{小时|xiǎoshí}？', ro: 'Nǐ měi tiān shuì jǐ ge xiǎoshí?', vi: 'Mỗi ngày em ngủ mấy tiếng?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{每天|měi tiān}{睡|shuì}{七|qī}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ měi tiān shuì qī ge xiǎoshí.', vi: 'Mỗi ngày em ngủ bảy tiếng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{常常|chángcháng}{运动|yùndòng}{吗|ma}？', ro: 'Nǐ chángcháng yùndòng ma?', vi: 'Em có hay vận động không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{一|yí}{个|ge}{星期|xīngqī}{跑步|pǎobù}{三|sān}{次|cì}。', ro: 'Wǒ yí ge xīngqī pǎobù sān cì.', vi: 'Một tuần em chạy bộ ba lần ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{上次|shàng cì}{生病|shēngbìng}{是|shì}{什么|shénme}{时候|shíhou}？', ro: 'Nǐ shàng cì shēngbìng shì shénme shíhou?', vi: 'Lần trước em ốm là khi nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{是|shì}{上个月|shàng ge yuè}。{我|wǒ}{感冒|gǎnmào}{了|le}，{请|qǐng}{了|le}{一|yì}{天|tiān}{假|jià}。', ro: 'Shì shàng ge yuè. Wǒ gǎnmào le, qǐng le yì tiān jià.', vi: 'Là tháng trước ạ. Em bị cảm, xin nghỉ một ngày.' },
        { who: 'Giám khảo', role: 'examiner', text: '{朋友|péngyou}{感冒|gǎnmào}{了|le}，{他|tā}{应该|yīnggāi}{做|zuò}{什么|shénme}？', ro: 'Péngyou gǎnmào le, tā yīnggāi zuò shénme?', vi: 'Bạn em bị cảm, bạn ấy nên làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{他|tā}{应该|yīnggāi}{多|duō}{喝|hē}{水|shuǐ}，{多|duō}{休息|xiūxi}。', ro: 'Tā yīnggāi duō hē shuǐ, duō xiūxi.', vi: 'Bạn ấy nên uống nhiều nước, nghỉ ngơi nhiều ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về sức khoẻ',
      items: [
        'Nói chỗ đau thì để bộ phận lên trước: 我肚子疼。 Wǒ dùzi téng. Đừng dịch từng chữ từ tiếng Việt.',
        'Khuyên người khác: 你应该… nǐ yīnggāi… hoặc 你最好… nǐ zuìhǎo…. Thêm một lời ngăn: 别…了。 Bié… le.',
        'Không khoẻ mà chưa biết tả sao, dùng 我有点儿不舒服。 Wǒ yǒudiǎnr bù shūfu.',
        'Nói số lần: 一个星期三次 yí ge xīngqī sān cì. Nhớ dùng **两次**, không phải 二次.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình** (không muốn kể chuyện ốm thật thì cứ đặt ra một nhân vật), rồi nghe lại. Sau đó nói liền 40 giây: **lần ốm khi nào → đau ở đâu → đi khám hay uống thuốc → nghỉ mấy ngày → từ đó rút ra nên làm gì**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{今天|jīntiān}{身体|shēntǐ}{怎么样|zěnmeyàng}？', ro: 'Nǐ jīntiān shēntǐ zěnmeyàng?', vi: 'Hôm nay bạn thấy trong người thế nào? → 很好 / 有点儿累。' },
        { en: '{你|nǐ}{每天|měi tiān}{睡|shuì}{几|jǐ}{个|ge}{小时|xiǎoshí}？', ro: 'Nǐ měi tiān shuì jǐ ge xiǎoshí?', vi: 'Mỗi ngày bạn ngủ mấy tiếng? → 我每天睡…个小时。' },
        { en: '{你|nǐ}{一|yí}{个|ge}{星期|xīngqī}{运动|yùndòng}{几|jǐ}{次|cì}？', ro: 'Nǐ yí ge xīngqī yùndòng jǐ cì?', vi: 'Một tuần bạn vận động mấy lần? → 我一个星期运动…次。' },
        { en: '{你|nǐ}{感冒|gǎnmào}{的|de}{时候|shíhou}{做|zuò}{什么|shénme}？', ro: 'Nǐ gǎnmào de shíhou zuò shénme?', vi: 'Lúc bị cảm bạn làm gì? → 我多喝水，吃药，然后…。' },
        { en: '{朋友|péngyou}{头|tóu}{疼|téng}，{你|nǐ}{说|shuō}{什么|shénme}？', ro: 'Péngyou tóu téng, nǐ shuō shénme?', vi: 'Bạn đau đầu, bạn nói gì? → 你应该… / 你最好….' },
      ],
    },
    {
      t: 'speak',
      id: 'b18-noi-ghi-am',
      part: '1',
      questions: ['你今天身体怎么样？', '你每天睡几个小时？', '你一个星期运动几次？', '你感冒的时候做什么？', '朋友头疼，你说什么？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b18-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 18 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 18: nói chỗ đau, phân biệt 有点儿 và 一点儿, khuyên bằng 应该 / 最好, tách 请假, nói số lần và đọc hiểu một mẩu chuyện về sức khoẻ.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng).',
        'Ô pinyin: gõ **có dấu** (shēntǐ) hoặc **dạng số** (shen1ti3).',
        'Công thức cốt lõi: **người + bộ phận + 疼** · **有点儿 + tính từ** · **tính từ + 一点儿** · **应该 + V** · **请…天假** · **一天吃三次**.',
        'Đạt ≥ 80% → sang **Bài 19** (kể một ngày của mình). Dưới 70% → ôn kỹ Ngữ pháp ② (有点儿 và 一点儿) và ④ (từ tách được).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b18-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: 'bộ phận + 疼 · 有点儿 · 应该 · 请…假 · 一天…次 · 别…了',
      items: [
        { q: 'Bạn sao thế?', answers: ['你怎么了？'], hint: '怎么了' },
        { q: 'Tôi đau đầu.', answers: ['我头疼。', '我头很疼。', '我的头疼。', '我的头很疼。', '我头痛。', '我头很痛。'], hint: '头 · 疼' },
        { q: 'Tôi hơi mệt.', answers: ['我有点儿累。', '我有点累。', '我有一点儿累。'], hint: '有点儿 · 累' },
        { q: 'Bạn nên nghỉ ngơi.', answers: ['你应该休息。', '你应该休息休息。', '你应该休息一下儿。'], hint: '应该 · 休息' },
        { q: 'Cô ấy bị ốm rồi.', answers: ['她生病了。', '她病了。'], hint: '生病 · 了' },
        { q: 'Bạn uống thuốc chưa?', answers: ['你吃药了吗？', '你吃药了没有？'], hint: '吃药 · 了吗' },
        { q: 'Tôi muốn xin nghỉ một ngày.', answers: ['我想请一天假。', '我要请一天假。', '我想请假一天。'], hint: '想 · 请…假' },
        { q: 'Thuốc này một ngày uống ba lần.', answers: ['这个药一天吃三次。', '这药一天吃三次。', '这个药每天吃三次。', '这种药一天吃三次。'], hint: '一天 · 吃 · 三次' },
        { q: 'Xin nói chậm một chút.', answers: ['请说慢一点儿。', '请慢一点儿说。', '请你说慢一点儿。', '请您说慢一点儿。', '请说慢点儿。', '请说得慢一点儿。'], hint: '说 · 慢 · 一点儿' },
        { q: 'Đừng xem điện thoại nữa!', answers: ['别看手机了！', '不要看手机了！', '你别看手机了！', '别玩儿手机了！'], hint: '别 · 了' },
        { q: 'Sức khoẻ ông bạn thế nào?', answers: ['你爷爷身体怎么样？', '你爷爷的身体怎么样？', '你爷爷身体好吗？', '你爷爷的身体好吗？'], hint: '爷爷 · 身体 · 怎么样' },
        { q: 'Mỗi ngày tôi ngủ tám tiếng.', answers: ['我每天睡八个小时。', '我每天都睡八个小时。', '每天我睡八个小时。', '我每天睡八个小时觉。', '我一天睡八个小时。', '我每天睡八小时。'], hint: '每天 · 睡 · 八个小时' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b18-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '身体 shēntǐ · 舒服 shūfu · 应该 yīnggāi · 药 yào',
      items: [
        { q: '身体 (cơ thể, sức khoẻ)', answers: py('shēntǐ', 'shen1ti3', 'shēn tǐ', 'shen1 ti3'), hint: '1 + 3' },
        { q: '头 (đầu)', answers: py('tóu', 'tou2'), hint: 'thanh 2' },
        { q: '疼 (đau)', answers: py('téng', 'teng2'), hint: 'thanh 2' },
        { q: '药 (thuốc)', answers: py('yào', 'yao4'), hint: 'thanh 4' },
        { q: '感冒 (bị cảm)', answers: py('gǎnmào', 'gan3mao4', 'gǎn mào', 'gan3 mao4'), hint: '3 + 4' },
        { q: '舒服 (dễ chịu)', answers: py('shūfu', 'shu1fu', 'shu1fu5', 'shū fu', 'shu1 fu'), hint: '1 + nhẹ' },
        { q: '应该 (nên)', answers: py('yīnggāi', 'ying1gai1', 'yīng gāi', 'ying1 gai1'), hint: '1 + 1' },
        { q: '请假 (xin nghỉ)', answers: py('qǐngjià', 'qing3jia4', 'qǐng jià', 'qing3 jia4'), hint: '3 + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b18-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 这个菜（　）贵，我们吃面条儿吧。', ['一点儿', '一下儿', '有点儿', '一会儿'], 2, 'Hơi đắt, không như ý → 有点儿 trước tính từ.'),
        m('Chọn từ đúng: 你走快（　），要下雨了！', ['有点儿', '一点儿', '一次', '应该'], 1, 'Tính từ + 一点儿: nhanh lên một chút.'),
        m('A: 你怎么了？ B: （　）', ['我肚子疼。', '我很高兴认识你。', '我坐地铁来。', '我是学生。'], 0, 'Hỏi "sao thế" → nói tình trạng.'),
        m('Câu nào **sai**?', ['我脚疼。', '我的脚很疼。', '我疼脚。', '我脚有点儿疼。'], 2, 'Bộ phận đứng trước 疼.'),
        m('Bạn thân vừa uống thuốc xong, định thức xem phim. Bạn khuyên:', ['别看了，早一点儿睡吧。', '快看，电影很有意思。', '你看了几次药？', '你没应该睡觉。'], 0, '别…了 ngăn lại, 吧 khuyên nhẹ.'),
        m('Trên hộp thuốc ghi 一天三次. Nghĩa là:', ['ba ngày một lần', 'uống trong ba ngày', 'ba giờ uống một lần', 'một ngày ba lần'], 3, '一天 (một ngày) + 三次 (ba lần).'),
        m('"Anh ấy xin nghỉ hai ngày." (đã xin) Câu nào đúng?', ['他请了假二天次。', '他请了两天假。', '他两天请了没有假。', '他假请了两天。'], 1, '请 + 了 + thời gian + 假; dùng 两.'),
        m('Hỏi thăm bà của bạn mình, câu nào lịch sự và đúng?', ['你奶奶怎么走？', '你奶奶身体好吗？', '你奶奶多少身体？', '你奶奶是健康吗了？'], 1, '身体好吗 / 身体怎么样 là câu hỏi thăm chuẩn.'),
        m('不用吃药 khác 不应该吃药 ở chỗ nào?', ['Hai câu cùng nghĩa', '"Không nên" và "không cần"', '"Chưa" và "đừng"', '"Không cần" và "không nên"'], 3, '不用 = không cần thiết; 不应该 = không nên.'),
        m('Điền: 大夫说我（　）多运动。', ['应该', '记得了', '有点儿', '没什么'], 0, '应该 + động từ: nên vận động nhiều.'),
        m('A: 你好一点儿了吗？ B: （　）', ['有点儿好了吗？', '我很好认识。', '好一点儿了，谢谢！', '是，一点儿病。'], 2, 'Đáp lại đúng mẫu: 好一点儿了.'),
        m('Câu nào nói về **số giờ**?', ['我一天吃六次。', '我请了六天假。', '我六点起床。', '我睡了六个小时。'], 3, '六个小时 = sáu tiếng. 六次 sáu lần, 六天 sáu ngày, 六点 sáu giờ.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b18-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Em gái tôi đau răng.', chips: ['{我|wǒ}', '{妹妹|mèimei}', '{牙|yá}', '{疼|téng}', '{有|yǒu}'], answer: ['{我|wǒ}', '{妹妹|mèimei}', '{牙|yá}', '{疼|téng}'], ro: 'Wǒ mèimei yá téng.' },
        { vi: 'Hôm nay hơi lạnh, bạn mặc nhiều vào.', chips: ['{今天|jīntiān}', '{有点儿|yǒudiǎnr}', '{冷|lěng}', '{你|nǐ}', '{多|duō}', '{穿|chuān}', '{衣服|yīfu}', '{一点儿|yìdiǎnr}'], answer: ['{今天|jīntiān}', '{有点儿|yǒudiǎnr}', '{冷|lěng}', '{你|nǐ}', '{多|duō}', '{穿|chuān}', '{衣服|yīfu}'], ro: 'Jīntiān yǒudiǎnr lěng nǐ duō chuān yīfu.' },
        { vi: 'Bạn tốt nhất nên ngủ sớm hơn một chút.', chips: ['{你|nǐ}', '{最好|zuìhǎo}', '{早|zǎo}', '{一点儿|yìdiǎnr}', '{睡|shuì}', '{有点儿|yǒudiǎnr}'], answer: ['{你|nǐ}', '{最好|zuìhǎo}', '{早|zǎo}', '{一点儿|yìdiǎnr}', '{睡|shuì}'], ro: 'Nǐ zuìhǎo zǎo yìdiǎnr shuì.' },
        { vi: 'Vương Minh xin nghỉ hai ngày. (đã xin)', chips: ['{王明|Wáng Míng}', '{请|qǐng}', '{了|le}', '{两|liǎng}', '{天|tiān}', '{假|jià}', '{次|cì}'], answer: ['{王明|Wáng Míng}', '{请|qǐng}', '{了|le}', '{两|liǎng}', '{天|tiān}', '{假|jià}'], ro: 'Wáng Míng qǐng le liǎng tiān jià.' },
        { vi: 'Bác sĩ nói tôi không cần uống thuốc.', chips: ['{大夫|dàifu}', '{说|shuō}', '{我|wǒ}', '{不用|búyòng}', '{吃|chī}', '{药|yào}', '{没|méi}'], answer: ['{大夫|dàifu}', '{说|shuō}', '{我|wǒ}', '{不用|búyòng}', '{吃|chī}', '{药|yào}'], ro: 'Dàifu shuō wǒ búyòng chī yào.' },
        { vi: 'Một tuần tôi vận động ba lần.', chips: ['{我|wǒ}', '{一|yí}', '{个|ge}', '{星期|xīngqī}', '{运动|yùndòng}', '{三|sān}', '{次|cì}', '{都|dōu}'], answer: ['{我|wǒ}', '{一|yí}', '{个|ge}', '{星期|xīngqī}', '{运动|yùndòng}', '{三|sān}', '{次|cì}'], ro: 'Wǒ yí ge xīngqī yùndòng sān cì.' },
        { vi: 'Đừng khóc nữa, uống chút nước đi.', chips: ['{别|bié}', '{哭|kū}', '{了|le}', '{喝|hē}', '{一点儿|yìdiǎnr}', '{水|shuǐ}', '{吧|ba}', '{有点儿|yǒudiǎnr}'], answer: ['{别|bié}', '{哭|kū}', '{了|le}', '{喝|hē}', '{一点儿|yìdiǎnr}', '{水|shuǐ}', '{吧|ba}'], ro: 'Bié kū le hē yìdiǎnr shuǐ ba.' },
        { vi: 'Nhớ gọi điện cho cô giáo.', chips: ['{记得|jìde}', '{给|gěi}', '{老师|lǎoshī}', '{打电话|dǎ diànhuà}', '{跟|gēn}'], answer: ['{记得|jìde}', '{给|gěi}', '{老师|lǎoshī}', '{打电话|dǎ diànhuà}'], ro: 'Jìde gěi lǎoshī dǎ diànhuà.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b18-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'bộ phận trước 疼 · 有点儿 trước tính từ · 不应该 · thời gian chen giữa · số lần sau động từ',
      items: [
        { q: '~~我疼肚子。~~ (Tôi đau bụng.)', answers: ['我肚子疼。', '我肚子很疼。', '我的肚子疼。', '我的肚子很疼。'], hint: 'Bộ phận đứng trước' },
        { q: '~~今天一点儿冷。~~ (Hôm nay hơi lạnh.)', answers: ['今天有点儿冷。', '今天有一点儿冷。'], hint: '"Hơi" đứng trước tính từ' },
        { q: '~~你没应该喝咖啡。~~ (Bạn không nên uống cà phê.)', answers: ['你不应该喝咖啡。'], hint: 'Phủ định của 应该' },
        { q: '~~我睡觉了八个小时。~~ (Tôi ngủ tám tiếng.)', answers: ['我睡了八个小时。', '我睡了八个小时觉。', '我睡觉睡了八个小时。'], hint: 'Thời gian chen vào giữa' },
        { q: '~~我喝药了。~~ (Tôi uống thuốc viên rồi.)', answers: ['我吃药了。'], hint: 'Động từ đi với thuốc viên' },
        { q: '~~这个药一天三次吃。~~ (Thuốc này một ngày uống ba lần.)', answers: ['这个药一天吃三次。'], hint: 'Số lần đứng sau động từ' },
        { q: '~~请说有点儿慢。~~ (Xin nói chậm một chút.)', answers: ['请说慢一点儿。', '请慢一点儿说。', '请说慢点儿。'], hint: 'Yêu cầu "… hơn chút"' },
        { q: '~~每学生都来了。~~ (Mỗi học sinh đều đến rồi.)', answers: ['每个学生都来了。'], hint: 'Thiếu lượng từ' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Anna cũng bị cảm',
      intro: 'Anna viết cho Lan khi Lan đang ở trên lớp. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{兰兰|Lánlan}，{我|wǒ}{今天|jīntiān}{早上|zǎoshang}{起来|qǐlái}，{有点儿|yǒudiǎnr}{不|bù}{舒服|shūfu}。{我|wǒ}{眼睛|yǎnjing}{疼|téng}，{也|yě}{咳嗽|késou}。{我|wǒ}{觉得|juéde}{我|wǒ}{感冒|gǎnmào}{了|le}。{我|wǒ}{给|gěi}{李老师|Lǐ lǎoshī}{打电话|dǎ diànhuà}，{请|qǐng}{了|le}{一|yì}{天|tiān}{假|jià}。' },
        { label: 'B', text: '{上午|shàngwǔ}{我|wǒ}{去|qù}{医院|yīyuàn}{看病|kànbìng}{了|le}。{大夫|dàifu}{说|shuō}：“{你|nǐ}{不|bù}{发烧|fāshāo}，{没什么|méi shénme}。{这|zhè}{个|ge}{药|yào}{一|yì}{天|tiān}{吃|chī}{两|liǎng}{次|cì}，{吃|chī}{三|sān}{天|tiān}。{你|nǐ}{应该|yīnggāi}{多|duō}{睡觉|shuìjiào}，{别|bié}{去|qù}{跑步|pǎobù}{了|le}。”{医院|yīyuàn}{里|li}{病人|bìngrén}{很|hěn}{多|duō}，{我|wǒ}{等|děng}{了|le}{一|yí}{个|ge}{半|bàn}{小时|xiǎoshí}。' },
        { label: 'C', text: '{现在|xiànzài}{我|wǒ}{在|zài}{宿舍|sùshè}，{已经|yǐjīng}{吃|chī}{药|yào}{了|le}，{好|hǎo}{一点儿|yìdiǎnr}{了|le}。{你|nǐ}{回来|huílái}{的|de}{时候|shíhou}，{能|néng}{给|gěi}{我|wǒ}{买|mǎi}{一点儿|yìdiǎnr}{水果|shuǐguǒ}{吗|ma}？{谢谢|xièxie}{你|nǐ}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b18-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('安娜哪儿疼？', ['头', '肚子', '眼睛'], 2, 'Đoạn A: 我眼睛疼，也咳嗽.'),
        m('安娜请了几天假？', ['一天', '两天', '三天'], 0, 'Đoạn A: 请了一天假. 两 là số lần uống thuốc, 三 là số ngày uống.'),
        m('这个药一天吃几次？', ['三次', '两次', '一次'], 1, 'Đoạn B: 一天吃两次，吃三天.'),
        m('大夫说安娜别做什么？', ['跑步', '睡觉', '吃水果'], 0, 'Đoạn B: 别去跑步了.'),
        m('Câu nào **đúng** với bài đọc?', ['Anna bị sốt cao.', 'Anna vẫn chưa uống thuốc.', 'Anna nhờ Lan mua hoa quả.'], 2, 'Đoạn C: 能给我买一点儿水果吗？ Bác sĩ nói 不发烧; Anna 已经吃药了.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 18',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 18', 'Sang Bài 19 (kể một ngày của mình). Gọi 📞 CuongMini giả làm người ốm, xin nghỉ một ngày.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Đặt cạnh nhau" (有点儿 và 一点儿) và bảng "Tách được hay không?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② và ④, rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_18: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
