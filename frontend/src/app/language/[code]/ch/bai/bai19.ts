/**
 * Bài 19 — HSK 1 · 我的一天: kể một ngày, trật tự giờ + nơi + người, …以前/…以后, 就, 一边…一边…, A 跟 B 一样 (khoá CH).
 *
 * Phạm vi: từ Bài 1–18 + 干净, 楼, 楼上, 楼下, 教学楼, 进去, 课文, 听写, 回答, 明白, 放学, 回到, 家里, 家人, 网上, 一半, 就, 一边, 最后, 一样.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 洗脸, 刷牙, 换, 出门, 食堂, 打扫, 日记, 以前, 以后, 开始.
 * Chưa dùng 比, 但是/可是 (Bài 20), 才 (chỉ nhắc tên), 过, 是…的. Bổ ngữ 得 chưa dùng.
 *
 * Quy ước pinyin như Bài 0–18. 干净 gānjìng, 明白 míngbai (chữ sau nhẹ); 一样 yíyàng, 一边 yìbiān, 一半 yíbàn; 洗脸 xǐ liǎn, 刷牙 shuā yá viết rời.
 *
 * Nhân vật như Bài 18. Sự thật mới chốt ở Bài 19: sau trận cảm Đại Vĩ đổi nếp, sáu giờ dậy chạy bộ cùng Anna, tối viết nhật ký;
 * Lan viết nhật ký một nửa tiếng Trung, một nửa tiếng Việt; Vương Minh dậy bảy giờ, ngủ mười một giờ.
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
  id: 'b19-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 我的一天 — Kể một ngày: sáng, chiều, tối làm gì',
  goal: 'Kể một ngày của mình theo thứ tự, nói việc nào trước việc nào sau, việc nào làm cùng lúc và so với một ngày của bạn mình.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 19 học gì',
      items: [
        'Kể theo giờ: **我六点半起床，七点在食堂吃早饭。 Wǒ liù diǎn bàn qǐchuáng, qī diǎn zài shítáng chī zǎofàn.** Giờ đứng trước, nơi đứng trước động từ.',
        'Trước và sau: **…以前 / …以后**: **睡觉以前我写日记。 Shuìjiào yǐqián wǒ xiě rìjì.** (Trước khi ngủ tôi viết nhật ký.)',
        'Sớm, liền ngay: **就**: **我下了课就回宿舍。 Wǒ xià le kè jiù huí sùshè.** (Tan học là tôi về ký túc xá luôn.)',
        'Hai việc cùng lúc: **一边…一边…**: **我一边吃饭一边听音乐。 Wǒ yìbiān chīfàn yìbiān tīng yīnyuè.**',
        'So sánh giống nhau: **A 跟 B 一样**: **我跟你一样。 Wǒ gēn nǐ yíyàng.** (Tôi giống bạn.)',
      ],
    },
    { t: 'h', text: 'Học xong Bài 19 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Giờ nói với cô Lý', 'Kể một ngày từ sáng đến tối', '我六点半起床。'],
        ['2. Gặp bạn ở nhà ăn', 'Nói trước kia và bây giờ khác nhau thế nào', '以前我七点四十起床。'],
        ['3. Buổi tối ở ký túc xá', 'Nói hai việc làm cùng lúc, việc liền sau', '我一边听音乐一边打扫房间。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Bài này ít mẫu lạ, chủ yếu **nối** những gì đã học thành một đoạn dài. Vừa học vừa thay giờ giấc trong bài bằng giờ của chính bạn.',
    },
    { t: 'h', text: 'Tình huống 1 — Mỗi ngày em làm gì?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nói tiếng Trung. Cô Lý bảo cả lớp chuẩn bị bài nói "我的一天". Cô hỏi Lan trước.',
    },
    {
      t: 'dialogue',
      title: '你每天早上做什么？— Mỗi sáng em làm gì?',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{兰兰|Lánlan}，{你|nǐ}{每天|měi tiān}{早上|zǎoshang}{做|zuò}{什么|shénme}？', ro: 'Lánlan, nǐ měi tiān zǎoshang zuò shénme?', vi: 'Lan, mỗi sáng em làm gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{洗脸|xǐ liǎn}、{刷牙|shuā yá}。{七|qī}{点|diǎn}{在|zài}{食堂|shítáng}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ liù diǎn bàn qǐchuáng, xǐ liǎn, shuā yá. Qī diǎn zài shítáng chī zǎofàn.', vi: 'Em dậy lúc sáu rưỡi, rửa mặt, đánh răng. Bảy giờ em ăn sáng ở nhà ăn.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你们|nǐmen}{八|bā}{点|diǎn}{上课|shàngkè}。{上课|shàngkè}{以前|yǐqián}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Nǐmen bā diǎn shàngkè. Shàngkè yǐqián nǐ zuò shénme?', vi: 'Các em tám giờ vào học. Trước khi vào học em làm gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{上课|shàngkè}{以前|yǐqián}，{我|wǒ}{在|zài}{教学楼|jiàoxuélóu}{里|li}{读|dú}{课文|kèwén}。', ro: 'Shàngkè yǐqián, wǒ zài jiàoxuélóu li dú kèwén.', vi: 'Trước khi vào học, em đọc bài khoá trong toà nhà học.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{很|hěn}{好|hǎo}！{下午|xiàwǔ}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Hěn hǎo! Xiàwǔ nǐ zuò shénme?', vi: 'Tốt lắm! Buổi chiều em làm gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{下午|xiàwǔ}{我|wǒ}{常常|chángcháng}{去|qù}{图书馆|túshūguǎn}{学习|xuéxí}，{有时候|yǒu shíhou}{跟|gēn}{朋友|péngyou}{一起|yìqǐ}{打球|dǎqiú}。', ro: 'Xiàwǔ wǒ chángcháng qù túshūguǎn xuéxí, yǒu shíhou gēn péngyou yìqǐ dǎqiú.', vi: 'Buổi chiều em hay đến thư viện học, có khi chơi bóng cùng bạn.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{晚上|wǎnshang}{呢|ne}？', ro: 'Wǎnshang ne?', vi: 'Còn buổi tối?' },
        { who: '兰兰 Lan', role: 'a', text: '{吃|chī}{晚饭|wǎnfàn}{以后|yǐhòu}，{我|wǒ}{先|xiān}{做|zuò}{作业|zuòyè}，{然后|ránhòu}{洗澡|xǐzǎo}，{最后|zuìhòu}{写|xiě}{日记|rìjì}。', ro: 'Chī wǎnfàn yǐhòu, wǒ xiān zuò zuòyè, ránhòu xǐzǎo, zuìhòu xiě rìjì.', vi: 'Ăn tối xong, em làm bài tập trước, sau đó tắm, cuối cùng viết nhật ký.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你|nǐ}{用|yòng}{汉语|Hànyǔ}{写|xiě}{日记|rìjì}{吗|ma}？', ro: 'Nǐ yòng Hànyǔ xiě rìjì ma?', vi: 'Em viết nhật ký bằng tiếng Trung à?' },
        { who: '兰兰 Lan', role: 'a', text: '{一半|yíbàn}{用|yòng}{汉语|Hànyǔ}，{一半|yíbàn}{用|yòng}{越南语|Yuènányǔ}。', ro: 'Yíbàn yòng Hànyǔ, yíbàn yòng Yuènányǔ.', vi: 'Một nửa bằng tiếng Trung, một nửa bằng tiếng Việt ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**六点半起床 liù diǎn bàn qǐchuáng** Giờ đứng trước động từ, không cần chữ "lúc".',
        '**洗脸、刷牙 xǐ liǎn, shuā yá** Hai việc liền nhau ngăn bằng dấu 、 (dấu liệt kê), đọc hơi ngắt.',
        '**上课以前 shàngkè yǐqián** = trước khi vào học. 以前 đứng **sau** cụm chỉ việc.',
        '**吃晚饭以后 chī wǎnfàn yǐhòu** = sau khi ăn tối. 以后 cũng đứng sau.',
        '**先…然后…最后… xiān… ránhòu… zuìhòu…** Bộ ba giúp người nghe theo kịp thứ tự.',
        '**一半用汉语，一半用越南语 yíbàn yòng Hànyǔ, yíbàn yòng Yuènányǔ** 一半…一半… = nửa này nửa kia.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我|wǒ}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}。', ro: 'Wǒ liù diǎn bàn qǐchuáng.', vi: 'Tôi dậy lúc sáu rưỡi.' },
        { en: '{我|wǒ}{七|qī}{点|diǎn}{在|zài}{食堂|shítáng}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ qī diǎn zài shítáng chī zǎofàn.', vi: 'Tôi ăn sáng ở nhà ăn lúc bảy giờ.' },
        { en: '{上课|shàngkè}{以前|yǐqián}{我|wǒ}{读|dú}{课文|kèwén}。', ro: 'Shàngkè yǐqián wǒ dú kèwén.', vi: 'Trước khi vào học tôi đọc bài khoá.' },
        { en: '{吃|chī}{晚饭|wǎnfàn}{以后|yǐhòu}{我|wǒ}{做|zuò}{作业|zuòyè}。', ro: 'Chī wǎnfàn yǐhòu wǒ zuò zuòyè.', vi: 'Sau khi ăn tối tôi làm bài tập.' },
        { en: '{最后|zuìhòu}{我|wǒ}{写|xiě}{日记|rìjì}。', ro: 'Zuìhòu wǒ xiě rìjì.', vi: 'Cuối cùng tôi viết nhật ký.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Hôm nay bạn dậy sớm thế!' },
    {
      t: 'p',
      text: '**Bối cảnh.** Bảy giờ sáng, Vương Minh vào nhà ăn thì thấy Đại Vĩ đã ngồi đó. Trước đây Đại Vĩ dậy sát giờ học. Sau trận cảm ở Bài 18, cậu đổi nếp sống.',
    },
    {
      t: 'dialogue',
      title: '你七点就来了！— Bảy giờ bạn đã đến rồi!',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{大伟|Dàwěi}，{早|zǎo}！{你|nǐ}{今天|jīntiān}{七|qī}{点|diǎn}{就|jiù}{来|lái}{食堂|shítáng}{了|le}！', ro: 'Dàwěi, zǎo! Nǐ jīntiān qī diǎn jiù lái shítáng le!', vi: 'Đại Vĩ, chào buổi sáng! Hôm nay mới bảy giờ bạn đã đến nhà ăn rồi!' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{对|duì}，{我|wǒ}{现在|xiànzài}{早|zǎo}{睡|shuì}{早|zǎo}{起|qǐ}。', ro: 'Duì, wǒ xiànzài zǎo shuì zǎo qǐ.', vi: 'Ừ, giờ mình ngủ sớm dậy sớm.' },
        { who: '王明 Vương Minh', role: 'b', text: '{你|nǐ}{以前|yǐqián}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ yǐqián jǐ diǎn qǐchuáng?', vi: 'Trước đây bạn dậy lúc mấy giờ?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{以前|yǐqián}{我|wǒ}{七|qī}{点|diǎn}{四十|sìshí}{起床|qǐchuáng}，{一边|yìbiān}{走路|zǒulù}{一边|yìbiān}{吃|chī}{早饭|zǎofàn}！', ro: 'Yǐqián wǒ qī diǎn sìshí qǐchuáng, yìbiān zǒulù yìbiān chī zǎofàn!', vi: 'Trước đây mình dậy lúc bảy giờ bốn mươi, vừa đi vừa ăn sáng!' },
        { who: '王明 Vương Minh', role: 'b', text: '{现在|xiànzài}{呢|ne}？', ro: 'Xiànzài ne?', vi: 'Còn bây giờ?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{现在|xiànzài}{我|wǒ}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。{我|wǒ}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{出门|chūmén}{跑步|pǎobù}。', ro: 'Xiànzài wǒ liù diǎn jiù qǐchuáng le. Wǒ huàn le yīfu jiù chūmén pǎobù.', vi: 'Bây giờ sáu giờ mình đã dậy rồi. Thay quần áo xong là mình ra ngoài chạy bộ luôn.' },
        { who: '王明 Vương Minh', role: 'b', text: '{那|nà}{你|nǐ}{跟|gēn}{安娜|Ānnà}{一样|yíyàng}{了|le}！{她|tā}{也|yě}{每天|měi tiān}{早上|zǎoshang}{跑步|pǎobù}。', ro: 'Nà nǐ gēn Ānnà yíyàng le! Tā yě měi tiān zǎoshang pǎobù.', vi: 'Thế thì bạn giống Anna rồi! Cô ấy cũng chạy bộ mỗi sáng.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{不|bù}{一样|yíyàng}！{她|tā}{能|néng}{跑|pǎo}{一|yí}{个|ge}{小时|xiǎoshí}，{我|wǒ}{跑|pǎo}{十|shí}{分钟|fēnzhōng}{就|jiù}{累|lèi}{了|le}。', ro: 'Bù yíyàng! Tā néng pǎo yí ge xiǎoshí, wǒ pǎo shí fēnzhōng jiù lèi le.', vi: 'Không giống! Cô ấy chạy được một tiếng, mình chạy mười phút là đã mệt rồi.' },
        { who: '王明 Vương Minh', role: 'b', text: '{没关系|méi guānxi}，{开始|kāishǐ}{的|de}{时候|shíhou}{都|dōu}{很|hěn}{累|lèi}。{你|nǐ}{吃|chī}{什么|shénme}？', ro: 'Méi guānxi, kāishǐ de shíhou dōu hěn lèi. Nǐ chī shénme?', vi: 'Không sao, lúc đầu ai cũng mệt. Bạn ăn gì?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{两|liǎng}{个|ge}{鸡蛋|jīdàn}，{一|yì}{碗|wǎn}{面条儿|miàntiáor}。{我们|wǒmen}{一起|yìqǐ}{吃|chī}{吧|ba}！', ro: 'Liǎng ge jīdàn, yì wǎn miàntiáor. Wǒmen yìqǐ chī ba!', vi: 'Hai quả trứng, một bát mì. Bọn mình ăn cùng nhau nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**七点就来了 qī diǎn jiù lái le** = mới bảy giờ đã đến. **就** cho thấy người nói thấy việc xảy ra **sớm**.',
        '**早睡早起 zǎo shuì zǎo qǐ** = ngủ sớm dậy sớm. Cụm bốn chữ rất hay dùng, học cả cụm.',
        '**你以前几点起床？ Nǐ yǐqián jǐ diǎn qǐchuáng?** Ở đây 以前 đứng một mình = trước đây.',
        '**一边走路一边吃早饭 yìbiān zǒulù yìbiān chī zǎofàn** = vừa đi vừa ăn sáng. Mỗi 一边 đứng trước một động từ.',
        '**换了衣服就出门 huàn le yīfu jiù chūmén** = thay quần áo xong là ra ngoài luôn. V + 了 + O + **就** + V.',
        '**跟安娜一样 gēn Ānnà yíyàng** = giống Anna. 一样 đọc **yíyàng**.',
        '**跑十分钟就累了 pǎo shí fēnzhōng jiù lèi le** = mới chạy mười phút đã mệt. 就 ở đây ngầm ý "ít thế mà đã".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{七|qī}{点|diǎn}{就|jiù}{来|lái}{了|le}！', ro: 'Nǐ qī diǎn jiù lái le!', vi: 'Bảy giờ bạn đã đến rồi!' },
        { en: '{我|wǒ}{现在|xiànzài}{早|zǎo}{睡|shuì}{早|zǎo}{起|qǐ}。', ro: 'Wǒ xiànzài zǎo shuì zǎo qǐ.', vi: 'Bây giờ tôi ngủ sớm dậy sớm.' },
        { en: '{以前|yǐqián}{我|wǒ}{七|qī}{点|diǎn}{四十|sìshí}{起床|qǐchuáng}。', ro: 'Yǐqián wǒ qī diǎn sìshí qǐchuáng.', vi: 'Trước đây tôi dậy lúc bảy giờ bốn mươi.' },
        { en: '{我|wǒ}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{出门|chūmén}。', ro: 'Wǒ huàn le yīfu jiù chūmén.', vi: 'Tôi thay quần áo xong là ra ngoài luôn.' },
        { en: '{我|wǒ}{跟|gēn}{你|nǐ}{不|bù}{一样|yíyàng}。', ro: 'Wǒ gēn nǐ bù yíyàng.', vi: 'Tôi không giống bạn.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Buổi tối ở ký túc xá' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tám giờ tối, Anna sang phòng Lan. Lan đang dọn phòng. Hai người kể cho nhau nghe hôm nay đã làm gì.',
    },
    {
      t: 'dialogue',
      title: '你今天做什么了？— Hôm nay bạn làm gì?',
      lines: [
        { who: '安娜 Anna', role: 'c', text: '{兰兰|Lánlan}，{你|nǐ}{在|zài}{忙|máng}{吗|ma}？', ro: 'Lánlan, nǐ zài máng ma?', vi: 'Lan ơi, bạn đang bận à?' },
        { who: '兰兰 Lan', role: 'a', text: '{进来|jìnlái}{吧|ba}！{我|wǒ}{一边|yìbiān}{听|tīng}{音乐|yīnyuè}{一边|yìbiān}{打扫|dǎsǎo}{房间|fángjiān}{呢|ne}。', ro: 'Jìnlái ba! Wǒ yìbiān tīng yīnyuè yìbiān dǎsǎo fángjiān ne.', vi: 'Vào đi! Mình đang vừa nghe nhạc vừa dọn phòng.' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{的|de}{房间|fángjiān}{真|zhēn}{干净|gānjìng}！{你|nǐ}{每天|měi tiān}{都|dōu}{打扫|dǎsǎo}{吗|ma}？', ro: 'Nǐ de fángjiān zhēn gānjìng! Nǐ měi tiān dōu dǎsǎo ma?', vi: 'Phòng bạn sạch thật! Ngày nào bạn cũng dọn à?' },
        { who: '兰兰 Lan', role: 'a', text: '{不|bù}，{一|yí}{个|ge}{星期|xīngqī}{打扫|dǎsǎo}{两|liǎng}{次|cì}。{你|nǐ}{今天|jīntiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Bù, yí ge xīngqī dǎsǎo liǎng cì. Nǐ jīntiān zuò shénme le?', vi: 'Không, một tuần mình dọn hai lần. Hôm nay bạn làm gì?' },
        { who: '安娜 Anna', role: 'c', text: '{上午|shàngwǔ}{上课|shàngkè}，{中午|zhōngwǔ}{在|zài}{食堂|shítáng}{吃饭|chīfàn}，{下午|xiàwǔ}{我|wǒ}{去|qù}{楼下|lóuxià}{打球|dǎqiú}{了|le}。', ro: 'Shàngwǔ shàngkè, zhōngwǔ zài shítáng chīfàn, xiàwǔ wǒ qù lóuxià dǎqiú le.', vi: 'Buổi sáng đi học, trưa ăn ở nhà ăn, chiều mình xuống dưới nhà chơi bóng.' },
        { who: '兰兰 Lan', role: 'a', text: '{你|nǐ}{给|gěi}{家人|jiārén}{打电话|dǎ diànhuà}{了|le}{没有|méiyǒu}？', ro: 'Nǐ gěi jiārén dǎ diànhuà le méiyǒu?', vi: 'Bạn gọi điện cho người nhà chưa?' },
        { who: '安娜 Anna', role: 'c', text: '{打|dǎ}{了|le}。{我|wǒ}{回到|huídào}{宿舍|sùshè}{就|jiù}{给|gěi}{他们|tāmen}{打|dǎ}{了|le}。{我|wǒ}{妈妈|māma}{每天|měi tiān}{都|dōu}{问|wèn}{我|wǒ}{吃|chī}{了|le}{什么|shénme}。', ro: 'Dǎ le. Wǒ huídào sùshè jiù gěi tāmen dǎ le. Wǒ māma měi tiān dōu wèn wǒ chī le shénme.', vi: 'Gọi rồi. Về đến ký túc xá là mình gọi luôn. Ngày nào mẹ cũng hỏi mình đã ăn gì.' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{妈妈|māma}{跟|gēn}{你|nǐ}{妈妈|māma}{一样|yíyàng}！', ro: 'Wǒ māma gēn nǐ māma yíyàng!', vi: 'Mẹ mình giống mẹ bạn!' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？', ro: 'Nǐ jǐ diǎn shuìjiào?', vi: 'Mấy giờ bạn ngủ?' },
        { who: '兰兰 Lan', role: 'a', text: '{十|shí}{点|diǎn}{半|bàn}。{我|wǒ}{写|xiě}{了|le}{日记|rìjì}{就|jiù}{睡|shuì}。', ro: 'Shí diǎn bàn. Wǒ xiě le rìjì jiù shuì.', vi: 'Mười rưỡi. Mình viết nhật ký xong là ngủ luôn.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**一边听音乐一边打扫房间 yìbiān tīng yīnyuè yìbiān dǎsǎo fángjiān** Câu có 一边…一边… vẫn thêm được 呢 ở cuối để nhấn "đang".',
        '**一个星期打扫两次 yí ge xīngqī dǎsǎo liǎng cì** Khoảng thời gian trước, số lần sau động từ (ôn Bài 18).',
        '**去楼下 qù lóuxià** = xuống dưới nhà. 楼下 là chỗ "dưới nhà", 楼上 là "trên gác".',
        '**回到宿舍就… huídào sùshè jiù…** = về đến ký túc xá là … luôn. 回到 đã có ý "tới nơi" nên không cần 了.',
        '**给他们打了 gěi tāmen dǎ le** Đã nói 打电话 ở trên nên câu sau bỏ 电话.',
        '**写了日记就睡 xiě le rìjì jiù shuì** = viết nhật ký xong là ngủ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我|wǒ}{一边|yìbiān}{听|tīng}{音乐|yīnyuè}{一边|yìbiān}{打扫|dǎsǎo}{房间|fángjiān}。', ro: 'Wǒ yìbiān tīng yīnyuè yìbiān dǎsǎo fángjiān.', vi: 'Tôi vừa nghe nhạc vừa dọn phòng.' },
        { en: '{你|nǐ}{的|de}{房间|fángjiān}{真|zhēn}{干净|gānjìng}！', ro: 'Nǐ de fángjiān zhēn gānjìng!', vi: 'Phòng bạn sạch thật!' },
        { en: '{我|wǒ}{去|qù}{楼下|lóuxià}{打球|dǎqiú}{了|le}。', ro: 'Wǒ qù lóuxià dǎqiú le.', vi: 'Tôi xuống dưới nhà chơi bóng rồi.' },
        { en: '{我|wǒ}{回到|huídào}{宿舍|sùshè}{就|jiù}{给|gěi}{家人|jiārén}{打电话|dǎ diànhuà}。', ro: 'Wǒ huídào sùshè jiù gěi jiārén dǎ diànhuà.', vi: 'Tôi về đến ký túc xá là gọi cho người nhà.' },
        { en: '{我|wǒ}{妈妈|māma}{跟|gēn}{你|nǐ}{妈妈|māma}{一样|yíyàng}。', ro: 'Wǒ māma gēn nǐ māma yíyàng.', vi: 'Mẹ tôi giống mẹ bạn.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: một ngày ở trường đại học Trung Quốc' },
    {
      t: 'p',
      text: 'Phần lớn sinh viên Trung Quốc ở ký túc xá ngay trong trường. Bữa ăn chủ yếu ở **食堂** shítáng (nhà ăn), trả tiền bằng thẻ hoặc điện thoại. Nhà ăn mở theo bữa, tới muộn quá thì chỉ còn ít món.',
    },
    {
      t: 'p',
      text: 'Buổi trưa nhiều người chợp mắt một lát, gọi là **午睡** wǔshuì (từ mở rộng). Vì vậy tránh gọi điện hoặc gõ cửa phòng bạn trong khoảng từ mười hai rưỡi đến hai giờ, trừ khi có việc gấp. Thói quen này không giống nhau ở mọi nơi, nhưng ở trường học thì khá thường gặp.',
    },
    {
      t: 'table',
      caption: 'Lời hay dùng khi kể một ngày',
      head: ['Bạn muốn nói', 'Câu tiếng Trung', 'Nghĩa'],
      rows: [
        ['mở đầu bài kể', '我来说一下儿我的一天。', 'Tôi xin kể một ngày của tôi.'],
        ['chuyển sang buổi khác', '下午呢，我去图书馆。', 'Còn buổi chiều thì tôi đến thư viện.'],
        ['nói thói quen', '我每天早睡早起。', 'Ngày nào tôi cũng ngủ sớm dậy sớm.'],
        ['nói hôm nay khác', '今天跟昨天不一样。', 'Hôm nay khác hôm qua.'],
        ['kết thúc', '这就是我的一天。', 'Đây chính là một ngày của tôi.'],
      ],
    },
    {
      t: 'note',
      title: 'Kể chuyện cho dễ nghe',
      items: [
        'Đi theo thứ tự thời gian, đừng nhảy từ tối về sáng.',
        'Mỗi câu một mốc giờ hoặc một từ nối là đủ. Không cần câu nào cũng nói giờ.',
        'Câu kết 这就是我的一天 zhè jiù shì wǒ de yì tiān nghe rất trọn: 就 ở đây nghĩa là "chính là".',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b19-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 19 — 30 từ mới + 8 từ ôn: việc trong ngày, trường học, từ nối',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để kể trọn một ngày từ lúc dậy đến lúc đi ngủ.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**以前 ↔ 以后**: trước ↔ sau. Cả hai đứng **sau** cụm từ: 吃饭以前, 吃饭以后.',
        '**一样 yíyàng** nhưng **一边 yìbiān**: 一 đổi giọng theo chữ đứng sau.',
        '**明白 míngbai** đọc nhẹ chữ sau; **干净 gānjìng** thì chữ sau vẫn đủ thanh 4.',
        'Âm Hán Việt giúp nhớ: 以前 DĨ TIỀN · 以后 DĨ HẬU · 开始 KHAI THỦY · 最后 TỐI HẬU · 日记 NHẬT KÝ · 课文 KHOÁ VĂN · 家人 GIA NHÂN.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Buổi sáng, ra khỏi phòng (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{洗脸|xǐ liǎn}', pos: 'cụm động từ', ipa: 'xǐ liǎn', vi: 'rửa mặt (từ mở rộng)', ex: '{起床|qǐchuáng}{以后|yǐhòu}{我|wǒ}{先|xiān}{洗脸|xǐ liǎn}。', exRo: 'Qǐchuáng yǐhòu wǒ xiān xǐ liǎn.', exVi: 'Dậy xong tôi rửa mặt trước.', more: '洗 (Bài 15) + 脸 (Bài 18).' },
        { w: '{刷牙|shuā yá}', pos: 'cụm động từ', ipa: 'shuā yá', vi: 'đánh răng (từ mở rộng)', ex: '{我|wǒ}{每天|měi tiān}{刷|shuā}{两|liǎng}{次|cì}{牙|yá}。', exRo: 'Wǒ měi tiān shuā liǎng cì yá.', exVi: 'Mỗi ngày tôi đánh răng hai lần.', more: '刷 (chải) + 牙 (răng). Tách được như 请假: 刷两次牙.' },
        { w: '{换|huàn}', pos: 'động từ', ipa: 'huàn', vi: 'đổi, thay (từ mở rộng)', ex: '{他|tā}{在|zài}{房间|fángjiān}{里|li}{换|huàn}{衣服|yīfu}。', exRo: 'Tā zài fángjiān li huàn yīfu.', exVi: 'Anh ấy đang thay quần áo trong phòng.', more: 'Hán Việt: HOÁN. Đổi tiền: 换钱.' },
        { w: '{干净|gānjìng}', pos: 'tính từ', ipa: 'gānjìng', vi: 'sạch', ex: '{这|zhè}{件|jiàn}{衣服|yīfu}{很|hěn}{干净|gānjìng}。', exRo: 'Zhè jiàn yīfu hěn gānjìng.', exVi: 'Cái áo này sạch.', more: 'Chữ 干 ở đây đọc **gān** (thanh 1). Ở 干什么 đọc gàn (thanh 4).' },
        { w: '{出门|chūmén}', pos: 'động từ', ipa: 'chūmén', vi: 'ra khỏi nhà (từ mở rộng)', ex: '{爸爸|bàba}{七|qī}{点|diǎn}{出门|chūmén}{上班|shàngbān}。', exRo: 'Bàba qī diǎn chūmén shàngbān.', exVi: 'Bố bảy giờ ra khỏi nhà đi làm.', more: 'Hán Việt: XUẤT MÔN.' },
        { w: '{楼|lóu}', pos: 'danh từ, lượng từ', ipa: 'lóu', vi: 'toà nhà; tầng', ex: '{我|wǒ}{住|zhù}{三|sān}{楼|lóu}。', exRo: 'Wǒ zhù sān lóu.', exVi: 'Tôi ở tầng ba.', more: 'Hán Việt: **LÂU**. Số + 楼 = tầng mấy, tính từ mặt đất là 一楼.' },
        { w: '{楼上|lóushàng}', pos: 'danh từ', ipa: 'lóushàng', vi: 'trên gác, tầng trên', ex: '{安娜|Ānnà}{住|zhù}{在|zài}{楼上|lóushàng}。', exRo: 'Ānnà zhù zài lóushàng.', exVi: 'Anna ở tầng trên.', more: 'Chỉ chỗ, không phải động từ "lên".' },
        { w: '{楼下|lóuxià}', pos: 'danh từ', ipa: 'lóuxià', vi: 'dưới nhà, tầng dưới', ex: '{我|wǒ}{在|zài}{楼下|lóuxià}{等|děng}{你|nǐ}。', exRo: 'Wǒ zài lóuxià děng nǐ.', exVi: 'Tôi đợi bạn ở dưới nhà.', more: 'Trái với 楼上.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Ở trường (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{教学楼|jiàoxuélóu}', pos: 'danh từ', ipa: 'jiàoxuélóu', vi: 'toà nhà học, giảng đường', ex: '{我们|wǒmen}{的|de}{教室|jiàoshì}{在|zài}{教学楼|jiàoxuélóu}{里|li}。', exRo: 'Wǒmen de jiàoshì zài jiàoxuélóu li.', exVi: 'Phòng học của chúng tôi ở trong toà nhà học.', more: 'Hán Việt: GIÁO HỌC LÂU.' },
        { w: '{进去|jìnqù}', pos: 'động từ', ipa: 'jìnqù', vi: 'đi vào (xa người nói)', ex: '{老师|lǎoshī}{来|lái}{了|le}，{我们|wǒmen}{进去|jìnqù}{吧|ba}。', exRo: 'Lǎoshī lái le, wǒmen jìnqù ba.', exVi: 'Cô giáo đến rồi, chúng ta vào đi.', more: 'Người nói đang ở ngoài. Ngược hướng: 进来 (Bài 17).' },
        { w: '{课文|kèwén}', pos: 'danh từ', ipa: 'kèwén', vi: 'bài khoá', ex: '{请|qǐng}{大家|dàjiā}{读|dú}{课文|kèwén}。', exRo: 'Qǐng dàjiā dú kèwén.', exVi: 'Mời cả lớp đọc bài khoá.', more: 'Hán Việt: **KHOÁ VĂN**.' },
        { w: '{听写|tīngxiě}', pos: 'động từ', ipa: 'tīngxiě', vi: 'nghe rồi viết, viết chính tả', ex: '{今天|jīntiān}{上午|shàngwǔ}{我们|wǒmen}{听写|tīngxiě}{汉字|Hànzì}。', exRo: 'Jīntiān shàngwǔ wǒmen tīngxiě Hànzì.', exVi: 'Sáng nay chúng tôi viết chính tả chữ Hán.', more: '听 (nghe) + 写 (viết).' },
        { w: '{回答|huídá}', pos: 'động từ, danh từ', ipa: 'huídá', vi: 'trả lời; câu trả lời', ex: '{谁|shéi}{能|néng}{回答|huídá}？', exRo: 'Shéi néng huídá?', exVi: 'Ai trả lời được?', more: 'Hán Việt: HỒI ĐÁP. Trả lời ai: 回答老师.' },
        { w: '{明白|míngbai}', pos: 'tính từ, động từ', ipa: 'míngbai', vi: 'rõ, hiểu', ex: '{我|wǒ}{明白|míngbai}{了|le}，{谢谢|xièxie}{老师|lǎoshī}！', exRo: 'Wǒ míngbai le, xièxie lǎoshī!', exVi: 'Em hiểu rồi, em cảm ơn cô!', more: 'Hán Việt: MINH BẠCH. 白 đọc nhẹ.' },
        { w: '{放学|fàngxué}', pos: 'động từ', ipa: 'fàngxué', vi: 'tan học, tan trường', ex: '{弟弟|dìdi}{下午|xiàwǔ}{四|sì}{点|diǎn}{放学|fàngxué}。', exRo: 'Dìdi xiàwǔ sì diǎn fàngxué.', exVi: 'Em trai bốn giờ chiều tan học.', more: '放学: hết buổi, ra về. 下课: hết một tiết.' },
        { w: '{食堂|shítáng}', pos: 'danh từ', ipa: 'shítáng', vi: 'nhà ăn (từ mở rộng)', ex: '{食堂|shítáng}{的|de}{包子|bāozi}{很|hěn}{好吃|hǎochī}。', exRo: 'Shítáng de bāozi hěn hǎochī.', exVi: 'Bánh bao ở nhà ăn ngon.', more: 'Hán Việt: THỰC ĐƯỜNG.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Về nhà, buổi tối (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{回到|huídào}', pos: 'động từ', ipa: 'huídào', vi: 'về đến', ex: '{我|wǒ}{五|wǔ}{点|diǎn}{回到|huídào}{宿舍|sùshè}。', exRo: 'Wǒ wǔ diǎn huídào sùshè.', exVi: 'Năm giờ tôi về đến ký túc xá.', more: '回 + 到 (tới). Sau 回到 là một nơi.' },
        { w: '{家里|jiā li}', pos: 'danh từ', ipa: 'jiā li', vi: 'ở nhà, trong nhà', ex: '{我|wǒ}{家里|jiā li}{有|yǒu}{五|wǔ}{口|kǒu}{人|rén}。', exRo: 'Wǒ jiā li yǒu wǔ kǒu rén.', exVi: 'Nhà tôi có năm người.', more: 'Người nhà cũng có thể gọi gọn là 家里.' },
        { w: '{家人|jiārén}', pos: 'danh từ', ipa: 'jiārén', vi: 'người nhà', ex: '{我|wǒ}{很|hěn}{想|xiǎng}{我|wǒ}{的|de}{家人|jiārén}。', exRo: 'Wǒ hěn xiǎng wǒ de jiārén.', exVi: 'Tôi rất nhớ người nhà.', more: 'Hán Việt: **GIA NHÂN**.' },
        { w: '{网上|wǎngshang}', pos: 'danh từ', ipa: 'wǎngshang', vi: 'trên mạng', ex: '{她|tā}{在|zài}{网上|wǎngshang}{买|mǎi}{书|shū}。', exRo: 'Tā zài wǎngshang mǎi shū.', exVi: 'Cô ấy mua sách trên mạng.', more: '上网 lên mạng (động từ) ↔ 网上 trên mạng (chỗ).' },
        { w: '{打扫|dǎsǎo}', pos: 'động từ', ipa: 'dǎsǎo', vi: 'quét dọn (từ mở rộng)', ex: '{我们|wǒmen}{星期天|xīngqītiān}{打扫|dǎsǎo}{房间|fángjiān}。', exRo: 'Wǒmen xīngqītiān dǎsǎo fángjiān.', exVi: 'Chủ nhật chúng tôi dọn phòng.', more: 'Đọc dǎsǎo; cả hai chữ thanh 3 nên chữ đầu nghe như thanh 2.' },
        { w: '{日记|rìjì}', pos: 'danh từ', ipa: 'rìjì', vi: 'nhật ký (từ mở rộng)', ex: '{她|tā}{每天|měi tiān}{晚上|wǎnshang}{写|xiě}{日记|rìjì}。', exRo: 'Tā měi tiān wǎnshang xiě rìjì.', exVi: 'Tối nào cô ấy cũng viết nhật ký.', more: 'Hán Việt: **NHẬT KÝ**. Viết nhật ký: 写日记.' },
        { w: '{一半|yíbàn}', pos: 'số từ', ipa: 'yíbàn', vi: 'một nửa', ex: '{我们|wǒmen}{班|bān}{一半|yíbàn}{是|shì}{女|nǚ}{学生|xuésheng}。', exRo: 'Wǒmen bān yíbàn shì nǚ xuésheng.', exVi: 'Một nửa lớp tôi là học sinh nữ.', more: 'Hán Việt: BÁN. Đọc **yíbàn**.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Nối các việc (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{以前|yǐqián}', pos: 'danh từ chỉ thời gian', ipa: 'yǐqián', vi: 'trước khi; trước đây (từ mở rộng)', ex: '{睡觉|shuìjiào}{以前|yǐqián}{我|wǒ}{喝|hē}{牛奶|niúnǎi}。', exRo: 'Shuìjiào yǐqián wǒ hē niúnǎi.', exVi: 'Trước khi ngủ tôi uống sữa.', more: 'Hán Việt: **DĨ TIỀN**. Đứng sau cụm chỉ việc.' },
        { w: '{以后|yǐhòu}', pos: 'danh từ chỉ thời gian', ipa: 'yǐhòu', vi: 'sau khi; sau này (từ mở rộng)', ex: '{下课|xiàkè}{以后|yǐhòu}{我们|wǒmen}{去|qù}{打球|dǎqiú}。', exRo: 'Xiàkè yǐhòu wǒmen qù dǎqiú.', exVi: 'Tan học xong chúng tôi đi chơi bóng.', more: 'Hán Việt: **DĨ HẬU**.' },
        { w: '{就|jiù}', pos: 'phó từ', ipa: 'jiù', vi: 'liền, đã (sớm, ngay)', ex: '{她|tā}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。', exRo: 'Tā liù diǎn jiù qǐchuáng le.', exVi: 'Sáu giờ cô ấy đã dậy rồi.', more: 'Hán Việt: TỰU. Đứng trước động từ. Xem Ngữ pháp ③.' },
        { w: '{一边|yìbiān}', pos: 'phó từ', ipa: 'yìbiān', vi: 'vừa …', ex: '{他|tā}{一边|yìbiān}{走|zǒu}{一边|yìbiān}{说话|shuōhuà}。', exRo: 'Tā yìbiān zǒu yìbiān shuōhuà.', exVi: 'Anh ấy vừa đi vừa nói chuyện.', more: 'Dùng cả cặp: 一边 + V1 + 一边 + V2. Đọc **yìbiān**.' },
        { w: '{最后|zuìhòu}', pos: 'danh từ chỉ thời gian', ipa: 'zuìhòu', vi: 'cuối cùng', ex: '{最后|zuìhòu}，{我们|wǒmen}{一起|yìqǐ}{唱歌|chànggē}。', exRo: 'Zuìhòu, wǒmen yìqǐ chànggē.', exVi: 'Cuối cùng chúng tôi hát cùng nhau.', more: 'Hán Việt: **TỐI HẬU**. Dùng cho việc cuối trong một chuỗi.' },
        { w: '{开始|kāishǐ}', pos: 'động từ', ipa: 'kāishǐ', vi: 'bắt đầu (từ mở rộng)', ex: '{电影|diànyǐng}{八|bā}{点|diǎn}{开始|kāishǐ}。', exRo: 'Diànyǐng bā diǎn kāishǐ.', exVi: 'Phim bắt đầu lúc tám giờ.', more: 'Hán Việt: KHAI THỦY.' },
        { w: '{一样|yíyàng}', pos: 'tính từ', ipa: 'yíyàng', vi: 'giống nhau, như nhau', ex: '{这|zhè}{两|liǎng}{本|běn}{书|shū}{一样|yíyàng}。', exRo: 'Zhè liǎng běn shū yíyàng.', exVi: 'Hai quyển sách này giống nhau.', more: 'A 跟 B 一样. Đọc **yíyàng**.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Bài kể một ngày nào cũng cần tới chúng.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{起床|qǐchuáng}', pos: 'động từ', ipa: 'qǐchuáng', vi: 'thức dậy', ex: '{我|wǒ}{今天|jīntiān}{七|qī}{点|diǎn}{起床|qǐchuáng}。', exRo: 'Wǒ jīntiān qī diǎn qǐchuáng.', exVi: 'Hôm nay tôi dậy lúc bảy giờ.', more: 'Ôn Bài 7.' },
        { w: '{早饭|zǎofàn}', pos: 'danh từ', ipa: 'zǎofàn', vi: 'bữa sáng', ex: '{我|wǒ}{没|méi}{吃|chī}{早饭|zǎofàn}。', exRo: 'Wǒ méi chī zǎofàn.', exVi: 'Tôi chưa ăn sáng.', more: 'Ôn Bài 7.' },
        { w: '{上课|shàngkè}', pos: 'động từ', ipa: 'shàngkè', vi: 'vào học, lên lớp', ex: '{我们|wǒmen}{八|bā}{点|diǎn}{开始|kāishǐ}{上课|shàngkè}。', exRo: 'Wǒmen bā diǎn kāishǐ shàngkè.', exVi: 'Chúng tôi bắt đầu học lúc tám giờ.', more: 'Ôn Bài 6.' },
        { w: '{先|xiān}', pos: 'phó từ', ipa: 'xiān', vi: 'trước', ex: '{你|nǐ}{先|xiān}{吃|chī}，{我|wǒ}{等|děng}{她|tā}。', exRo: 'Nǐ xiān chī, wǒ děng tā.', exVi: 'Bạn ăn trước đi, tôi đợi cô ấy.', more: 'Ôn Bài 11.' },
        { w: '{然后|ránhòu}', pos: 'liên từ', ipa: 'ránhòu', vi: 'sau đó', ex: '{我|wǒ}{先|xiān}{洗澡|xǐzǎo}，{然后|ránhòu}{看|kàn}{书|shū}。', exRo: 'Wǒ xiān xǐzǎo, ránhòu kàn shū.', exVi: 'Tôi tắm trước, sau đó đọc sách.', more: 'Ôn Bài 15.' },
        { w: '{有时候|yǒu shíhou}', pos: 'phó từ', ipa: 'yǒu shíhou', vi: 'có lúc', ex: '{有时候|yǒu shíhou}{我|wǒ}{在|zài}{家里|jiā li}{做饭|zuòfàn}。', exRo: 'Yǒu shíhou wǒ zài jiā li zuòfàn.', exVi: 'Có lúc tôi nấu cơm ở nhà.', more: 'Ôn Bài 12.' },
        { w: '{常常|chángcháng}', pos: 'phó từ', ipa: 'chángcháng', vi: 'thường, hay', ex: '{她|tā}{常常|chángcháng}{在|zài}{网上|wǎngshang}{看|kàn}{电影|diànyǐng}。', exRo: 'Tā chángcháng zài wǎngshang kàn diànyǐng.', exVi: 'Cô ấy hay xem phim trên mạng.', more: 'Ôn Bài 7.' },
        { w: '{睡觉|shuìjiào}', pos: 'động từ', ipa: 'shuìjiào', vi: 'ngủ', ex: '{孩子|háizi}{九|jiǔ}{点|diǎn}{就|jiù}{睡觉|shuìjiào}{了|le}。', exRo: 'Háizi jiǔ diǎn jiù shuìjiào le.', exVi: 'Đứa bé chín giờ đã ngủ rồi.', more: 'Ôn Bài 7.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 19 người Việt hay nhầm',
      items: [
        '**以前 / 以后** đứng sau: "trước khi ăn" = 吃饭**以前**, không nói ~~以前吃饭~~ với nghĩa này.',
        '**上网 ↔ 网上**: 我上网 (tôi lên mạng), 在网上买 (mua trên mạng).',
        '**放学 ↔ 下课**: tan trường ↔ hết tiết. Giữa hai tiết học thì nói 下课.',
        '**进去 ↔ 进来**: người nói ở ngoài dùng 进去, người nói ở trong dùng 进来.',
        '**最后** nói về việc cuối trong chuỗi. "Lần cuối" là 最后一次.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về một ngày',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你每天几点起床？', '我六点半就起床了。', 'Mỗi ngày bạn dậy lúc mấy giờ? — Sáu rưỡi tôi đã dậy rồi.'],
        ['上课以前你做什么？', '我读课文。', 'Trước khi vào học bạn làm gì? — Tôi đọc bài khoá.'],
        ['下课以后你去哪儿？', '我去食堂吃饭。', 'Tan học xong bạn đi đâu? — Tôi đến nhà ăn ăn cơm.'],
        ['你晚上常常做什么？', '我一边喝茶一边看书。', 'Buổi tối bạn hay làm gì? — Tôi vừa uống trà vừa đọc sách.'],
        ['你跟你妹妹一样吗？', '不一样，她起床很晚。', 'Bạn giống em gái bạn không? — Không, em ấy dậy muộn.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b19-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 19',
      items: [
        m('"Đánh răng" nói thế nào?', ['洗脸', '洗手', '刷牙', '换衣服'], 2, '刷 = chải. 洗脸 là rửa mặt.'),
        m('{睡觉|shuìjiào}{以前|yǐqián} nghĩa là gì?', ['trước khi ngủ', 'sau khi ngủ', 'lúc đang ngủ', 'ngủ ngày hôm trước'], 0, '以前 đứng sau cụm chỉ việc = trước khi.'),
        m('Nơi sinh viên ăn cơm trong trường là:', ['教学楼', '图书馆', '洗手间', '食堂'], 3, '食堂 = nhà ăn.'),
        m('{干净|gānjìng} đọc thế nào?', ['gànjìng', 'gānjìng', 'gānjīng', 'gǎnjìng'], 1, '干 trong 干净 đọc thanh 1; 净 thanh 4.'),
        m('Bạn đứng ngoài cửa lớp, rủ bạn mình vào. Nói thế nào?', ['我们进来吧。', '我们进去吧。', '我们出来吧。', '我们回来吧。'], 1, 'Người nói đang ở ngoài → 进去.'),
        m('{明白|míngbai} gần nghĩa nhất với:', ['trắng tinh', 'ngày mai', 'đẹp sáng', 'hiểu rõ'], 3, '我明白了 = tôi hiểu rồi.'),
        m('Chọn từ đúng: {她|tā}{在|zài}（　）{买|mǎi}{衣服|yīfu}。 (trên mạng)', ['网上', '上网', '楼上', '网里上'], 0, '在 + 网上 (chỗ). 上网 là động từ.'),
        m('Từ nào dùng cho việc **cuối cùng** trong một chuỗi?', ['以前', '开始', '最后', '最好'], 2, '最后 = cuối cùng. 最好 là "tốt nhất".'),
        m('{一样|yíyàng} đọc thế nào?', ['yìyàng', 'yīyáng', 'yíyáng', 'yíyàng'], 3, 'Trước thanh 4, 一 đọc thanh 2.'),
        m('{请|qǐng}{读|dú}{课文|kèwén} nghĩa là gì?', ['Mời viết bài tập.', 'Mời vào lớp học.', 'Mời đọc bài khoá.', 'Mời nghe câu hỏi.'], 2, '读 = đọc, 课文 = bài khoá.'),
        m('Em trai bạn hết giờ học ở trường, ra về. Đó là:', ['上学', '放学', '听写', '开始'], 1, '放学 = tan trường.'),
        m('{一半|yíbàn} nghĩa là gì?', ['một nửa', 'một lần', 'một ít', 'một bên'], 0, '一半 yíbàn = một nửa.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b19-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 19 — trật tự kể việc, …以前 / …以后, 就, 一边…一边…, A 跟 B 一样',
  goal: 'Xếp đúng giờ, nơi, người đi cùng trong một câu; nối các việc bằng 以前, 以后, 就; nói hai việc cùng lúc và so hai người giống hay khác.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① Trật tự**: Ai + **lúc nào** + **ở đâu** + **với ai** + làm gì. Nối chuỗi: **先… 然后… 最后…**',
        '**② Cụm + 以前 / 以后**, S + V: trước khi / sau khi.',
        '**③ 就**: giờ + **就** + V + 了 (sớm thế đã) · V1 + 了 + (O) + **就** + V2 (xong là … luôn).',
        '**④ 一边 + V1 + 一边 + V2**: vừa … vừa ….',
        '**⑤ A 跟 B (不) 一样 (+ tính từ)**: giống, không giống.',
      ],
    },
    { t: 'h', text: '① Ai – lúc nào – ở đâu – với ai – làm gì' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + thời gian + 在 + nơi + V + O。',
          vi: 'Giờ trước, nơi sau, động từ cuối',
          examples: [
            { en: '{我|wǒ}{七|qī}{点|diǎn}{在|zài}{食堂|shítáng}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ qī diǎn zài shítáng chī zǎofàn.', vi: 'Tôi ăn sáng ở nhà ăn lúc bảy giờ.' },
            { en: '{她|tā}{下午|xiàwǔ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Tā xiàwǔ zài túshūguǎn xuéxí.', vi: 'Buổi chiều cô ấy học ở thư viện.' },
            { en: '{爸爸|bàba}{晚上|wǎnshang}{在|zài}{家|jiā}{看|kàn}{电视|diànshì}。', ro: 'Bàba wǎnshang zài jiā kàn diànshì.', vi: 'Buổi tối bố xem ti vi ở nhà.' },
            { en: '{我们|wǒmen}{星期天|xīngqītiān}{在|zài}{楼下|lóuxià}{打球|dǎqiú}。', ro: 'Wǒmen xīngqītiān zài lóuxià dǎqiú.', vi: 'Chủ nhật chúng tôi chơi bóng ở dưới nhà.' },
          ],
        },
        {
          formula: 'S + thời gian + 跟 + người + 一起 + V + O。',
          vi: 'Thêm người đi cùng',
          examples: [
            { en: '{我|wǒ}{中午|zhōngwǔ}{跟|gēn}{王明|Wáng Míng}{一起|yìqǐ}{吃饭|chīfàn}。', ro: 'Wǒ zhōngwǔ gēn Wáng Míng yìqǐ chīfàn.', vi: 'Buổi trưa tôi ăn cơm cùng Vương Minh.' },
            { en: '{安娜|Ānnà}{早上|zǎoshang}{跟|gēn}{大伟|Dàwěi}{一起|yìqǐ}{跑步|pǎobù}。', ro: 'Ānnà zǎoshang gēn Dàwěi yìqǐ pǎobù.', vi: 'Buổi sáng Anna chạy bộ cùng Đại Vĩ.' },
            { en: '{我们|wǒmen}{晚上|wǎnshang}{跟|gēn}{老师|lǎoshī}{一起|yìqǐ}{看|kàn}{电影|diànyǐng}。', ro: 'Wǒmen wǎnshang gēn lǎoshī yìqǐ kàn diànyǐng.', vi: 'Buổi tối chúng tôi xem phim cùng cô giáo.' },
            { en: '{她|tā}{周末|zhōumò}{跟|gēn}{家人|jiārén}{一起|yìqǐ}{做饭|zuòfàn}。', ro: 'Tā zhōumò gēn jiārén yìqǐ zuòfàn.', vi: 'Cuối tuần cô ấy nấu ăn cùng người nhà.' },
          ],
        },
        {
          formula: '先 + V1，然后 + V2，最后 + V3。',
          vi: 'Chuỗi ba việc',
          examples: [
            { en: '{我|wǒ}{先|xiān}{洗脸|xǐ liǎn}，{然后|ránhòu}{换|huàn}{衣服|yīfu}，{最后|zuìhòu}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ xiān xǐ liǎn, ránhòu huàn yīfu, zuìhòu chī zǎofàn.', vi: 'Tôi rửa mặt trước, sau đó thay quần áo, cuối cùng ăn sáng.' },
            { en: '{她|tā}{先|xiān}{做|zuò}{作业|zuòyè}，{然后|ránhòu}{洗澡|xǐzǎo}，{最后|zuìhòu}{写|xiě}{日记|rìjì}。', ro: 'Tā xiān zuò zuòyè, ránhòu xǐzǎo, zuìhòu xiě rìjì.', vi: 'Cô ấy làm bài tập trước, sau đó tắm, cuối cùng viết nhật ký.' },
            { en: '{我们|wǒmen}{先|xiān}{听写|tīngxiě}，{然后|ránhòu}{读|dú}{课文|kèwén}，{最后|zuìhòu}{回答|huídá}{问题|wèntí}。', ro: 'Wǒmen xiān tīngxiě, ránhòu dú kèwén, zuìhòu huídá wèntí.', vi: 'Chúng tôi viết chính tả trước, sau đó đọc bài khoá, cuối cùng trả lời câu hỏi.' },
            { en: '{你|nǐ}{先|xiān}{打扫|dǎsǎo}{房间|fángjiān}，{然后|ránhòu}{休息|xiūxi}{吧|ba}。', ro: 'Nǐ xiān dǎsǎo fángjiān, ránhòu xiūxi ba.', vi: 'Bạn dọn phòng trước, rồi nghỉ nhé.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói "Tôi ăn sáng **ở nhà ăn lúc bảy giờ**": nơi và giờ nằm cuối. Tiếng Trung đưa cả hai **lên trước động từ**, giờ trước, nơi sau. Riêng thời gian có thể đứng đầu câu khi muốn nhấn: 早上我在食堂吃饭。 Zǎoshang wǒ zài shítáng chīfàn. Còn **khoảng thời gian** (bao lâu) thì đứng sau động từ như đã học: 我学习两个小时。 Wǒ xuéxí liǎng ge xiǎoshí.',
    },
    {
      t: 'table',
      caption: 'Từng chỗ một',
      head: ['Ai', 'Lúc nào', 'Ở đâu', 'Với ai', 'Làm gì'],
      rows: [
        ['我', '七点', '在食堂', '—', '吃早饭'],
        ['我', '下午', '在图书馆', '跟安娜一起', '学习'],
        ['大伟', '早上', '—', '—', '跑步'],
        ['她们', '周末', '在家里', '—', '打扫房间'],
        ['王明', '晚上八点', '在宿舍', '跟朋友一起', '看电影'],
      ],
    },
    {
      t: 'table',
      caption: 'Mức thường xuyên',
      head: ['Mức', 'Từ', 'Ví dụ'],
      rows: [
        ['ngày nào cũng', '每天 (都)', '我每天都刷牙。 Wǒ měi tiān dōu shuā yá.'],
        ['thường, hay', '常常', '我常常去图书馆。 Wǒ chángcháng qù túshūguǎn.'],
        ['có lúc', '有时候', '我有时候在家里做饭。 Wǒ yǒu shíhou zài jiā li zuòfàn.'],
        ['không thường', '不常', '我不常看电视。 Wǒ bù cháng kàn diànshì.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你每天在食堂吃饭吗？ Nǐ měi tiān zài shítáng chīfàn ma?', '对，每天都在食堂吃。 Duì, měi tiān dōu zài shítáng chī.', '不，我有时候在外边吃。 Bù, wǒ yǒu shíhou zài wàibian chī.'],
        ['你早上跟谁一起跑步？ Nǐ zǎoshang gēn shéi yìqǐ pǎobù?', '跟安娜一起跑。 Gēn Ānnà yìqǐ pǎo.', '我早上不跑步。 Wǒ zǎoshang bù pǎobù.'],
        ['你晚上常常做什么？ Nǐ wǎnshang chángcháng zuò shénme?', '我常常看书。 Wǒ chángcháng kàn shū.', '我不常出门。 Wǒ bù cháng chūmén.'],
        ['你先吃饭还是先洗澡？ Nǐ xiān chīfàn háishi xiān xǐzǎo?', '先吃饭，然后洗澡。 Xiān chīfàn, ránhòu xǐzǎo.', '我今天不吃晚饭。 Wǒ jīntiān bù chī wǎnfàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + 在 + nơi + V + O',
      head: ['S', 'Thời gian', '在 + nơi', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '上午', '在教学楼', '上课', '我上午在教学楼上课。 Wǒ shàngwǔ zài jiàoxuélóu shàngkè.'],
        ['李老师', '下午两点', '在学校', '开会', '李老师下午两点在学校开会。 Lǐ lǎoshī xiàwǔ liǎng diǎn zài xuéxiào kāihuì.'],
        ['妹妹', '晚上', '在房间里', '画画儿', '妹妹晚上在房间里画画儿。 Mèimei wǎnshang zài fángjiān li huà huàr.'],
        ['我们', '十二点', '在食堂', '吃午饭', "我们十二点在食堂吃午饭。 Wǒmen shí'èr diǎn zài shítáng chī wǔfàn."],
        ['他', '周末', '在网上', '买东西', '他周末在网上买东西。 Tā zhōumò zài wǎngshang mǎi dōngxi.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để giờ ở cuối câu: ~~我起床六点。~~ → **我六点起床。**',
        'Để nơi ở cuối câu: ~~我吃饭在食堂。~~ → **我在食堂吃饭。**',
        'Quên 都 khi nói "ngày nào cũng": 我每天跑步 dùng được, nhưng muốn nhấn chữ "cũng" thì nói **我每天都跑步。**',
      ],
    },
    { t: 'rule', formula: 'S + thời gian + 在 + nơi + 跟 + người + 一起 + V + O', vi: 'Lúc nào, ở đâu, với ai đứng trước động từ (trừ vài động từ như 住在, 站在). Bao lâu thì đứng sau.' },
    { t: 'h', text: '② …以前 / …以后: trước khi, sau khi' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V (+ O) + 以前，S + V。',
          vi: 'Trước khi …',
          examples: [
            { en: '{睡觉|shuìjiào}{以前|yǐqián}，{我|wǒ}{写|xiě}{日记|rìjì}。', ro: 'Shuìjiào yǐqián, wǒ xiě rìjì.', vi: 'Trước khi ngủ, tôi viết nhật ký.' },
            { en: '{吃饭|chīfàn}{以前|yǐqián}{要|yào}{洗|xǐ}{手|shǒu}。', ro: 'Chīfàn yǐqián yào xǐ shǒu.', vi: 'Trước khi ăn cơm phải rửa tay.' },
            { en: '{上课|shàngkè}{以前|yǐqián}，{她|tā}{读|dú}{课文|kèwén}。', ro: 'Shàngkè yǐqián, tā dú kèwén.', vi: 'Trước khi vào học, cô ấy đọc bài khoá.' },
            { en: '{出门|chūmén}{以前|yǐqián}，{你|nǐ}{看|kàn}{一下儿|yíxiàr}{天气|tiānqì}。', ro: 'Chūmén yǐqián, nǐ kàn yíxiàr tiānqì.', vi: 'Trước khi ra khỏi nhà, bạn xem thời tiết một chút.' },
          ],
        },
        {
          formula: 'V (+ O) + 以后，S + V。',
          vi: 'Sau khi …',
          examples: [
            { en: '{下课|xiàkè}{以后|yǐhòu}，{我们|wǒmen}{去|qù}{打球|dǎqiú}。', ro: 'Xiàkè yǐhòu, wǒmen qù dǎqiú.', vi: 'Tan học xong, chúng tôi đi chơi bóng.' },
            { en: '{吃|chī}{晚饭|wǎnfàn}{以后|yǐhòu}，{我|wǒ}{跟|gēn}{家人|jiārén}{聊天儿|liáotiānr}。', ro: 'Chī wǎnfàn yǐhòu, wǒ gēn jiārén liáotiānr.', vi: 'Ăn tối xong, tôi nói chuyện với người nhà.' },
            { en: '{到|dào}{家|jiā}{以后|yǐhòu}，{给|gěi}{我|wǒ}{打电话|dǎ diànhuà}。', ro: 'Dào jiā yǐhòu, gěi wǒ dǎ diànhuà.', vi: 'Về đến nhà thì gọi cho tôi nhé.' },
            { en: '{起床|qǐchuáng}{以后|yǐhòu}，{他|tā}{先|xiān}{喝|hē}{一|yì}{杯|bēi}{水|shuǐ}。', ro: 'Qǐchuáng yǐhòu, tā xiān hē yì bēi shuǐ.', vi: 'Dậy xong, anh ấy uống một cốc nước trước.' },
          ],
        },
        {
          formula: 'Mốc / khoảng thời gian + 以前 / 以后',
          vi: 'Trước, sau một lúc nào đó',
          examples: [
            { en: '{八|bā}{点|diǎn}{以前|yǐqián}{到|dào}{学校|xuéxiào}。', ro: 'Bā diǎn yǐqián dào xuéxiào.', vi: 'Đến trường trước tám giờ.' },
            { en: '{十|shí}{分钟|fēnzhōng}{以后|yǐhòu}{开始|kāishǐ}{考试|kǎoshì}。', ro: 'Shí fēnzhōng yǐhòu kāishǐ kǎoshì.', vi: 'Mười phút nữa bắt đầu thi.' },
            { en: '{九|jiǔ}{点|diǎn}{以后|yǐhòu}{别|bié}{打电话|dǎ diànhuà}。', ro: 'Jiǔ diǎn yǐhòu bié dǎ diànhuà.', vi: 'Sau chín giờ đừng gọi điện.' },
            { en: '{三|sān}{天|tiān}{以后|yǐhòu}{他|tā}{回来|huílái}。', ro: 'Sān tiān yǐhòu tā huílái.', vi: 'Ba ngày nữa anh ấy về.' },
          ],
        },
        {
          formula: '以前 / 以后，S + V。',
          vi: 'Đứng một mình: trước đây / sau này',
          examples: [
            { en: '{以前|yǐqián}{我|wǒ}{住|zhù}{在|zài}{河内|Hénèi}。', ro: 'Yǐqián wǒ zhù zài Hénèi.', vi: 'Trước đây tôi sống ở Hà Nội.' },
            { en: '{我|wǒ}{以前|yǐqián}{不|bú}{会|huì}{说|shuō}{汉语|Hànyǔ}。', ro: 'Wǒ yǐqián bú huì shuō Hànyǔ.', vi: 'Trước đây tôi không biết nói tiếng Trung.' },
            { en: '{以后|yǐhòu}{我|wǒ}{想|xiǎng}{教|jiāo}{汉语|Hànyǔ}。', ro: 'Yǐhòu wǒ xiǎng jiāo Hànyǔ.', vi: 'Sau này tôi muốn dạy tiếng Trung.' },
            { en: '{以后|yǐhòu}{早|zǎo}{一点儿|yìdiǎnr}{来|lái}！', ro: 'Yǐhòu zǎo yìdiǎnr lái!', vi: 'Sau này đến sớm hơn một chút nhé!' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Trật tự ngược với tiếng Việt: tiếng Việt nói "**trước khi** ngủ", tiếng Trung nói "ngủ **以前**". Cách nhớ: 以前, 以后, 的时候 là ba anh em, đều đứng **sau** cụm. **以后** nối với khoảng thời gian nghĩa là "… nữa": 十分钟以后 = mười phút nữa. Hiện tượng nên biết: trong lời nói, người Trung Quốc hay bớt chữ 以: 睡觉前, 下课后. Gặp thì hiểu, còn khi viết ở mức này cứ dùng đủ.',
    },
    {
      t: 'table',
      caption: 'Ba anh em đứng sau',
      head: ['Cụm', 'Nghĩa', 'Ví dụ'],
      rows: [
        ['吃饭以前', 'trước khi ăn', '吃饭以前我洗手。 Chīfàn yǐqián wǒ xǐ shǒu.'],
        ['吃饭的时候', 'lúc ăn', '吃饭的时候我不看手机。 Chīfàn de shíhou wǒ bú kàn shǒujī.'],
        ['吃饭以后', 'sau khi ăn', '吃饭以后我洗碗。 Chīfàn yǐhòu wǒ xǐ wǎn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['睡觉以前你做什么？ Shuìjiào yǐqián nǐ zuò shénme?', '我听一会儿音乐。 Wǒ tīng yíhuìr yīnyuè.', '睡觉以前我不看手机。 Shuìjiào yǐqián wǒ bú kàn shǒujī.'],
        ['下课以后你回宿舍吗？ Xiàkè yǐhòu nǐ huí sùshè ma?', '对，我回宿舍。 Duì, wǒ huí sùshè.', '不，我去图书馆。 Bù, wǒ qù túshūguǎn.'],
        ['你以前会游泳吗？ Nǐ yǐqián huì yóuyǒng ma?', '会，我八岁就会了。 Huì, wǒ bā suì jiù huì le.', '以前不会，现在会了。 Yǐqián bú huì, xiànzài huì le.'],
        ['你能五点以前来吗？ Nǐ néng wǔ diǎn yǐqián lái ma?', '能，没问题。 Néng, méi wèntí.', '不能，我五点下班。 Bù néng, wǒ wǔ diǎn xiàbān.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — cụm + 以前 / 以后，S + V',
      head: ['Cụm', '以前 / 以后', 'Việc chính', 'Câu hoàn chỉnh'],
      rows: [
        ['考试', '以前', '我准备了三天', '考试以前，我准备了三天。 Kǎoshì yǐqián, wǒ zhǔnbèi le sān tiān.'],
        ['放学', '以后', '弟弟玩儿游戏', '放学以后，弟弟玩儿游戏。 Fàngxué yǐhòu, dìdi wánr yóuxì.'],
        ['运动', '以后', '你应该喝水', '运动以后，你应该喝水。 Yùndòng yǐhòu, nǐ yīnggāi hē shuǐ.'],
        ['来中国', '以前', '我不会说汉语', '来中国以前，我不会说汉语。 Lái Zhōngguó yǐqián, wǒ bú huì shuō Hànyǔ.'],
        ['听写', '以后', '老师问我们问题', '听写以后，老师问我们问题。 Tīngxiě yǐhòu, lǎoshī wèn wǒmen wèntí.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 以前 lên đầu cụm theo tiếng Việt: ~~以前睡觉我写日记。~~ → **睡觉以前我写日记。**',
        'Đặt 以后 lên đầu cụm: ~~以后下课我们打球。~~ → **下课以后我们打球。**',
        'Dùng 然后 thay 以后: ~~吃饭然后，我睡觉。~~ → **吃饭以后，我睡觉。** hoặc **我先吃饭，然后睡觉。**',
      ],
    },
    { t: 'rule', formula: 'Cụm + 以前 / 以后，S + V', vi: '以前, 以后 đứng sau cụm. Đứng một mình thì là "trước đây", "sau này".' },
    { t: 'h', text: '③ 就: sớm thế đã, và xong là … luôn' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + thời gian + 就 + V + 了。',
          vi: 'Người nói thấy sớm, nhanh',
          examples: [
            { en: '{我|wǒ}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。', ro: 'Wǒ liù diǎn jiù qǐchuáng le.', vi: 'Sáu giờ tôi đã dậy rồi.' },
            { en: '{他|tā}{八|bā}{岁|suì}{就|jiù}{会|huì}{游泳|yóuyǒng}{了|le}。', ro: 'Tā bā suì jiù huì yóuyǒng le.', vi: 'Tám tuổi cậu ấy đã biết bơi rồi.' },
            { en: '{她|tā}{昨天|zuótiān}{九|jiǔ}{点|diǎn}{就|jiù}{睡|shuì}{了|le}。', ro: 'Tā zuótiān jiǔ diǎn jiù shuì le.', vi: 'Hôm qua chín giờ cô ấy đã ngủ rồi.' },
            { en: '{我|wǒ}{十|shí}{分钟|fēnzhōng}{就|jiù}{到|dào}{了|le}。', ro: 'Wǒ shí fēnzhōng jiù dào le.', vi: 'Tôi đi mười phút là đến rồi.' },
          ],
        },
        {
          formula: 'V1 + 了 + (O) + 就 + V2。',
          vi: 'Xong việc này là làm việc kia luôn',
          examples: [
            { en: '{我|wǒ}{下|xià}{了|le}{课|kè}{就|jiù}{回家|huíjiā}。', ro: 'Wǒ xià le kè jiù huíjiā.', vi: 'Tôi tan học là về nhà luôn.' },
            { en: '{她|tā}{吃|chī}{了|le}{饭|fàn}{就|jiù}{去|qù}{上班|shàngbān}。', ro: 'Tā chī le fàn jiù qù shàngbān.', vi: 'Cô ấy ăn cơm xong là đi làm luôn.' },
            { en: '{我们|wǒmen}{到|dào}{了|le}{就|jiù}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ro: 'Wǒmen dào le jiù gěi nǐ dǎ diànhuà.', vi: 'Chúng tôi đến nơi là gọi cho bạn ngay.' },
            { en: '{他|tā}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{出门|chūmén}{了|le}。', ro: 'Tā huàn le yīfu jiù chūmén le.', vi: 'Anh ấy thay quần áo xong là ra ngoài luôn.' },
          ],
        },
        {
          formula: 'S + (马上) 就 + V。',
          vi: 'Ngay, sắp',
          examples: [
            { en: '{我|wǒ}{马上|mǎshàng}{就|jiù}{来|lái}！', ro: 'Wǒ mǎshàng jiù lái!', vi: 'Tôi đến ngay đây!' },
            { en: '{电影|diànyǐng}{马上|mǎshàng}{就|jiù}{开始|kāishǐ}。', ro: 'Diànyǐng mǎshàng jiù kāishǐ.', vi: 'Phim sắp bắt đầu ngay.' },
            { en: '{他|tā}{一会儿|yíhuìr}{就|jiù}{回来|huílái}。', ro: 'Tā yíhuìr jiù huílái.', vi: 'Lát nữa anh ấy về ngay.' },
            { en: '{我|wǒ}{现在|xiànzài}{就|jiù}{去|qù}。', ro: 'Wǒ xiànzài jiù qù.', vi: 'Tôi đi ngay bây giờ.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Trong các mẫu này, **就** đứng **sau chủ ngữ và thời gian, trước động từ** (hoặc trước tính từ: 十分钟就累了; trước cụm 给…: 就给你打电话). Hãy so hai câu: 我六点起床。 Wǒ liù diǎn qǐchuáng. chỉ báo giờ. 我六点就起床了。 Wǒ liù diǎn jiù qǐchuáng le. thêm ý "sớm thế đấy". Nếu muốn nói ngược lại, "mãi mới…", tiếng Trung dùng chữ **才** cái (từ mở rộng), sẽ gặp ở HSK 2. Ngoài ra **就** còn dùng để khẳng định "chính là": 这就是我的一天。 Zhè jiù shì wǒ de yì tiān.',
    },
    {
      t: 'p',
      text: 'Ở mẫu V1 + 了 + 就 + V2, từ tách được phải tách ra: 下**了**课就…, 起**了**床就…, 吃**了**饭就…. Chữ 了 báo việc thứ nhất xong, kể cả khi nói về thói quen hoặc việc sắp tới: 明天我下了课就去找你。 Míngtiān wǒ xià le kè jiù qù zhǎo nǐ.',
    },
    {
      t: 'table',
      caption: 'Có 就 và không có 就',
      head: ['Không có 就', 'Có 就', 'Thêm ý gì'],
      rows: [
        ['他七点来了。 Tā qī diǎn lái le.', '他七点就来了。 Tā qī diǎn jiù lái le.', 'sớm hơn người ta nghĩ'],
        ['我走十分钟。 Wǒ zǒu shí fēnzhōng.', '我走十分钟就到了。 Wǒ zǒu shí fēnzhōng jiù dào le.', 'nhanh, gần'],
        ['我下课以后回家。 Wǒ xiàkè yǐhòu huíjiā.', '我下了课就回家。 Wǒ xià le kè jiù huíjiā.', 'về ngay, không đi đâu nữa'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你今天来学校了吗？ Nǐ jīntiān lái xuéxiào le ma?', '来了，我七点就到了。 Lái le, wǒ qī diǎn jiù dào le.', '我没来。 Wǒ méi lái.'],
        ['你下了课就回家吗？ Nǐ xià le kè jiù huíjiā ma?', '对，下了课就回。 Duì, xià le kè jiù huí.', '不，我先去图书馆。 Bù, wǒ xiān qù túshūguǎn.'],
        ['你什么时候来？ Nǐ shénme shíhou lái?', '我马上就来。 Wǒ mǎshàng jiù lái.', '我今天不来了。 Wǒ jīntiān bù lái le.'],
        ['孩子睡了吗？ Háizi shuì le ma?', '八点就睡了。 Bā diǎn jiù shuì le.', '还没睡呢。 Hái méi shuì ne.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — V1 + 了 + O + 就 + V2',
      head: ['S', 'V1 + 了 + O', '就', 'V2', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '起了床', '就', '洗脸', '我起了床就洗脸。 Wǒ qǐ le chuáng jiù xǐ liǎn.'],
        ['大伟', '到了教室', '就', '睡觉', '大伟到了教室就睡觉。 Dàwěi dào le jiàoshì jiù shuìjiào.'],
        ['妈妈', '下了班', '就', '做饭', '妈妈下了班就做饭。 Māma xià le bān jiù zuòfàn.'],
        ['我们', '买了票', '就', '进去', '我们买了票就进去。 Wǒmen mǎi le piào jiù jìnqù.'],
        ['她', '写了日记', '就', '睡', '她写了日记就睡。 Tā xiě le rìjì jiù shuì.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 就 trước chủ ngữ: ~~下了课就我回家。~~ → **下了课我就回家。**',
        'Kể việc đã qua mà quên 了: 他昨天九点就睡 nghe cụt → **他昨天九点就睡了。**',
        'Để 了 sau cả khối: ~~我下课了就回家~~ nghe được trong khẩu ngữ, nhưng khuôn nên tập là **我下了课就回家。**',
      ],
    },
    { t: 'rule', formula: 'Thời gian + 就 + V + 了 · V1 + 了 + (O) + 就 + V2', vi: '就 đứng sau chủ ngữ, trước động từ: sớm, nhanh, hoặc liền sau.' },
    { t: 'h', text: '④ 一边…一边…: vừa … vừa …' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 一边 + V1 + 一边 + V2。',
          vi: 'Một người làm hai việc cùng lúc',
          examples: [
            { en: '{我|wǒ}{一边|yìbiān}{吃饭|chīfàn}{一边|yìbiān}{听|tīng}{音乐|yīnyuè}。', ro: 'Wǒ yìbiān chīfàn yìbiān tīng yīnyuè.', vi: 'Tôi vừa ăn cơm vừa nghe nhạc.' },
            { en: '{他们|tāmen}{一边|yìbiān}{走|zǒu}{一边|yìbiān}{聊天儿|liáotiānr}。', ro: 'Tāmen yìbiān zǒu yìbiān liáotiānr.', vi: 'Họ vừa đi vừa nói chuyện.' },
            { en: '{她|tā}{一边|yìbiān}{做饭|zuòfàn}{一边|yìbiān}{唱歌|chànggē}。', ro: 'Tā yìbiān zuòfàn yìbiān chànggē.', vi: 'Cô ấy vừa nấu cơm vừa hát.' },
            { en: '{爷爷|yéye}{一边|yìbiān}{喝|hē}{茶|chá}{一边|yìbiān}{看|kàn}{电视|diànshì}。', ro: 'Yéye yìbiān hē chá yìbiān kàn diànshì.', vi: 'Ông vừa uống trà vừa xem ti vi.' },
          ],
        },
        {
          formula: '别 / 不能 + 一边 + V1 + 一边 + V2。',
          vi: 'Đừng vừa … vừa …',
          examples: [
            { en: '{别|bié}{一边|yìbiān}{走路|zǒulù}{一边|yìbiān}{看|kàn}{手机|shǒujī}！', ro: 'Bié yìbiān zǒulù yìbiān kàn shǒujī!', vi: 'Đừng vừa đi vừa xem điện thoại!' },
            { en: '{不|bù}{能|néng}{一边|yìbiān}{开车|kāichē}{一边|yìbiān}{打电话|dǎ diànhuà}。', ro: 'Bù néng yìbiān kāichē yìbiān dǎ diànhuà.', vi: 'Không được vừa lái xe vừa gọi điện.' },
            { en: '{你|nǐ}{别|bié}{一边|yìbiān}{吃|chī}{一边|yìbiān}{说话|shuōhuà}。', ro: 'Nǐ bié yìbiān chī yìbiān shuōhuà.', vi: 'Con đừng vừa ăn vừa nói.' },
            { en: '{我|wǒ}{不|bù}{喜欢|xǐhuan}{一边|yìbiān}{学习|xuéxí}{一边|yìbiān}{听|tīng}{歌|gē}。', ro: 'Wǒ bù xǐhuan yìbiān xuéxí yìbiān tīng gē.', vi: 'Tôi không thích vừa học vừa nghe hát.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Hai việc phải là **hành động kéo dài**, do **cùng một người** làm. Vì thế không ghép với những động từ xảy ra trong chớp mắt như 到, 知道, và không ghép hai tính từ: "vừa rẻ vừa đẹp" là mẫu khác, học ở cấp sau. Trật tự hai việc khá tự do; việc người nói coi là chính thường đứng sau.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你一边学习一边听音乐吗？ Nǐ yìbiān xuéxí yìbiān tīng yīnyuè ma?', '对，我常常一边听一边学。 Duì, wǒ chángcháng yìbiān tīng yìbiān xué.', '不，我学习的时候不听音乐。 Bù, wǒ xuéxí de shíhou bù tīng yīnyuè.'],
        ['他在做什么呢？ Tā zài zuò shénme ne?', '他一边吃面包一边上网呢。 Tā yìbiān chī miànbāo yìbiān shàngwǎng ne.', '他没在学习，他在玩儿。 Tā méi zài xuéxí, tā zài wánr.'],
        ['可以一边走一边吃吗？ Kěyǐ yìbiān zǒu yìbiān chī ma?', '可以，小心一点儿。 Kěyǐ, xiǎoxīn yìdiǎnr.', '不可以，先吃，再走。 Bù kěyǐ, xiān chī, zài zǒu.'],
        ['你们昨天做什么了？ Nǐmen zuótiān zuò shénme le?', '我们一边吃水果一边聊天儿。 Wǒmen yìbiān chī shuǐguǒ yìbiān liáotiānr.', '我们没见面。 Wǒmen méi jiànmiàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 一边 + V1 + 一边 + V2',
      head: ['S', '一边 + V1', '一边 + V2', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '一边打扫房间', '一边听音乐', '我一边打扫房间一边听音乐。 Wǒ yìbiān dǎsǎo fángjiān yìbiān tīng yīnyuè.'],
        ['妹妹', '一边画画儿', '一边唱歌', '妹妹一边画画儿一边唱歌。 Mèimei yìbiān huà huàr yìbiān chànggē.'],
        ['他们', '一边喝咖啡', '一边说汉语', '他们一边喝咖啡一边说汉语。 Tāmen yìbiān hē kāfēi yìbiān shuō Hànyǔ.'],
        ['老师', '一边说', '一边写', '老师一边说一边写。 Lǎoshī yìbiān shuō yìbiān xiě.'],
        ['安娜', '一边等车', '一边看书', '安娜一边等车一边看书。 Ānnà yìbiān děng chē yìbiān kàn shū.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 和 nối hai động từ: ~~我吃饭和听音乐。~~ → **我一边吃饭一边听音乐。**',
        'Chỉ nói một 一边: ~~我一边吃饭听音乐。~~ → **我一边吃饭一边听音乐。**',
        'Hai người hai việc: ~~我一边做饭，他一边看电视。~~ → **我做饭的时候，他看电视。**',
      ],
    },
    { t: 'rule', formula: 'S + 一边 + V1 + 一边 + V2', vi: 'Cùng một người, hai hành động cùng lúc. Dùng đủ hai chữ 一边.' },
    { t: 'h', text: '⑤ A 跟 B 一样: giống nhau, khác nhau' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'A + 跟 / 和 + B + 一样。',
          vi: 'A giống B',
          examples: [
            { en: '{我|wǒ}{的|de}{手机|shǒujī}{跟|gēn}{你|nǐ}{的|de}{一样|yíyàng}。', ro: 'Wǒ de shǒujī gēn nǐ de yíyàng.', vi: 'Điện thoại của tôi giống của bạn.' },
            { en: '{今天|jīntiān}{的|de}{天气|tiānqì}{跟|gēn}{昨天|zuótiān}{一样|yíyàng}。', ro: 'Jīntiān de tiānqì gēn zuótiān yíyàng.', vi: 'Thời tiết hôm nay giống hôm qua.' },
            { en: '{我们|wǒmen}{的|de}{课本|kèběn}{一样|yíyàng}。', ro: 'Wǒmen de kèběn yíyàng.', vi: 'Sách giáo khoa của chúng tôi giống nhau.' },
            { en: '{她|tā}{跟|gēn}{她|tā}{姐姐|jiějie}{一样|yíyàng}，{很|hěn}{喜欢|xǐhuan}{看|kàn}{书|shū}。', ro: 'Tā gēn tā jiějie yíyàng, hěn xǐhuan kàn shū.', vi: 'Cô ấy giống chị gái, rất thích đọc sách.' },
          ],
        },
        {
          formula: 'A + 跟 + B + 不一样。',
          vi: 'A khác B',
          examples: [
            { en: '{我|wǒ}{的|de}{一|yì}{天|tiān}{跟|gēn}{你|nǐ}{的|de}{不|bù}{一样|yíyàng}。', ro: 'Wǒ de yì tiān gēn nǐ de bù yíyàng.', vi: 'Một ngày của tôi khác của bạn.' },
            { en: '{北京|Běijīng}{的|de}{冬天|dōngtiān}{跟|gēn}{河内|Hénèi}{不|bù}{一样|yíyàng}。', ro: 'Běijīng de dōngtiān gēn Hénèi bù yíyàng.', vi: 'Mùa đông Bắc Kinh khác Hà Nội.' },
            { en: '{这|zhè}{两|liǎng}{个|ge}{字|zì}{不|bù}{一样|yíyàng}。', ro: 'Zhè liǎng ge zì bù yíyàng.', vi: 'Hai chữ này không giống nhau.' },
            { en: '{妈妈|māma}{做|zuò}{的|de}{菜|cài}{跟|gēn}{饭馆|fànguǎn}{的|de}{不|bù}{一样|yíyàng}。', ro: 'Māma zuò de cài gēn fànguǎn de bù yíyàng.', vi: 'Món mẹ nấu khác món ở quán.' },
          ],
        },
        {
          formula: 'A + 跟 + B + 一样 + tính từ。',
          vi: 'A … bằng B',
          examples: [
            { en: '{我|wǒ}{跟|gēn}{哥哥|gēge}{一样|yíyàng}{高|gāo}。', ro: 'Wǒ gēn gēge yíyàng gāo.', vi: 'Tôi cao bằng anh trai.' },
            { en: '{今天|jīntiān}{跟|gēn}{昨天|zuótiān}{一样|yíyàng}{冷|lěng}。', ro: 'Jīntiān gēn zuótiān yíyàng lěng.', vi: 'Hôm nay lạnh như hôm qua.' },
            { en: '{这|zhè}{件|jiàn}{衣服|yīfu}{跟|gēn}{那|nà}{件|jiàn}{一样|yíyàng}{贵|guì}。', ro: 'Zhè jiàn yīfu gēn nà jiàn yíyàng guì.', vi: 'Cái áo này đắt bằng cái kia.' },
            { en: '{你|nǐ}{跟|gēn}{我|wǒ}{一样|yíyàng}{忙|máng}。', ro: 'Nǐ gēn wǒ yíyàng máng.', vi: 'Bạn cũng bận như tôi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Thứ tự giống tiếng Việt: A 跟 B rồi mới tới "giống". Phần lặp lại ở vế B có thể bỏ: 我的手机跟你的(手机)一样. Muốn nói giống nhau **về mặt gì**, thêm tính từ sau 一样. Phủ định đặt 不 ngay trước 一样. Lưu ý: khi hai bên đã gộp thành một chủ ngữ số nhiều (我们, 这两个) thì không cần 跟 nữa.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你的课本跟我的一样吗？ Nǐ de kèběn gēn wǒ de yíyàng ma?', '一样。 Yíyàng.', '不一样，我的是新的。 Bù yíyàng, wǒ de shì xīn de.'],
        ['你跟你弟弟一样高吗？ Nǐ gēn nǐ dìdi yíyàng gāo ma?', '对，我们一样高。 Duì, wǒmen yíyàng gāo.', '不一样高，他很高。 Bù yíyàng gāo, tā hěn gāo.'],
        ['这两个菜一样吗？ Zhè liǎng ge cài yíyàng ma?', '一样，都是鸡蛋。 Yíyàng, dōu shì jīdàn.', '不一样，这个有肉。 Bù yíyàng, zhè ge yǒu ròu.'],
        ['上海跟北京一样冷吗？ Shànghǎi gēn Běijīng yíyàng lěng ma?', '今天一样冷。 Jīntiān yíyàng lěng.', '不一样，北京很冷。 Bù yíyàng, Běijīng hěn lěng.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — A + 跟 + B + 一样 + tính từ',
      head: ['A', '跟 B', '一样', 'Tính từ', 'Câu hoàn chỉnh'],
      rows: [
        ['安娜', '跟大伟', '一样', '累', '安娜跟大伟一样累。 Ānnà gēn Dàwěi yíyàng lèi.'],
        ['我的房间', '跟你的', '一样', '大', '我的房间跟你的一样大。 Wǒ de fángjiān gēn nǐ de yíyàng dà.'],
        ['苹果', '跟面包', '一样', '贵', '苹果跟面包一样贵。 Píngguǒ gēn miànbāo yíyàng guì.'],
        ['今天', '跟昨天', '一样', '热', '今天跟昨天一样热。 Jīntiān gēn zuótiān yíyàng rè.'],
        ['我妈妈', '跟你妈妈', '一样', '忙', '我妈妈跟你妈妈一样忙。 Wǒ māma gēn nǐ māma yíyàng máng.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 一样 ở giữa: ~~我一样你。~~ → **我跟你一样。**',
        'Thêm 很 trước tính từ: ~~我跟哥哥一样很高。~~ → **我跟哥哥一样高。**',
        'Phủ định: khuôn nên tập là **我跟你不一样。** Câu 我不跟你一样 ít gặp hơn và nghe như đang cãi lại.',
      ],
    },
    { t: 'rule', formula: 'A + 跟 + B + (不) 一样 (+ tính từ)', vi: '不 đứng ngay trước 一样. Sau 一样 không thêm 很.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 19 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Tôi ăn sáng ở nhà ăn lúc bảy giờ.', '我七点在食堂吃早饭。', 'Khác: giờ và nơi đứng trước động từ.'],
        ['Trước khi ngủ tôi viết nhật ký.', '睡觉以前我写日记。', 'Khác: 以前 đứng sau 睡觉.'],
        ['Sáu giờ tôi đã dậy rồi.', '我六点就起床了。', 'Giống: "đã" ↔ 就, "rồi" ↔ 了.'],
        ['Tan học xong tôi về luôn.', '我下了课就回家。', 'Khác: "luôn" ở cuối, 就 trước động từ.'],
        ['Vừa ăn vừa xem.', '一边吃一边看。', 'Giống: hai vế, hai từ lặp lại.'],
        ['Tôi giống bạn.', '我跟你一样。', 'Khác: "giống" nằm cuối, có thêm 跟.'],
        ['Tôi cao bằng anh trai.', '我跟哥哥一样高。', 'Khác: tính từ đứng cuối.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 19' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + giờ + 在 nơi + V', '我七点在食堂吃早饭。', 'Kể việc'],
        ['②', 'cụm + 以前 / 以后', '睡觉以前我写日记。', 'Trước khi, sau khi'],
        ['③', 'giờ + 就 + V + 了 · V1了就V2', '我下了课就回家。', 'Sớm, liền ngay'],
        ['④', '一边 V1 一边 V2', '一边吃饭一边听音乐', 'Hai việc cùng lúc'],
        ['⑤', 'A 跟 B (不) 一样 (+ tính từ)', '我跟你一样忙。', 'So giống, khác'],
      ],
    },
    {
      t: 'build',
      id: 'b19-np-ghep',
      title: 'Ghép câu — Bài 19',
      items: [
        { vi: 'Tôi ăn sáng ở nhà ăn lúc bảy giờ.', chips: ['{我|wǒ}', '{七|qī}', '{点|diǎn}', '{在|zài}', '{食堂|shítáng}', '{吃|chī}', '{早饭|zǎofàn}', '{跟|gēn}'], answer: ['{我|wǒ}', '{七|qī}', '{点|diǎn}', '{在|zài}', '{食堂|shítáng}', '{吃|chī}', '{早饭|zǎofàn}'], alt: [['{七|qī}', '{点|diǎn}', '{我|wǒ}', '{在|zài}', '{食堂|shítáng}', '{吃|chī}', '{早饭|zǎofàn}']], ro: 'Wǒ qī diǎn zài shítáng chī zǎofàn.' },
        { vi: 'Trước khi ngủ tôi viết nhật ký.', chips: ['{睡觉|shuìjiào}', '{以前|yǐqián}', '{我|wǒ}', '{写|xiě}', '{日记|rìjì}', '{然后|ránhòu}'], answer: ['{睡觉|shuìjiào}', '{以前|yǐqián}', '{我|wǒ}', '{写|xiě}', '{日记|rìjì}'], alt: [['{我|wǒ}', '{睡觉|shuìjiào}', '{以前|yǐqián}', '{写|xiě}', '{日记|rìjì}']], ro: 'Shuìjiào yǐqián wǒ xiě rìjì.' },
        { vi: 'Sáu giờ cô ấy đã dậy rồi.', chips: ['{她|tā}', '{六|liù}', '{点|diǎn}', '{就|jiù}', '{起床|qǐchuáng}', '{了|le}', '{吗|ma}'], answer: ['{她|tā}', '{六|liù}', '{点|diǎn}', '{就|jiù}', '{起床|qǐchuáng}', '{了|le}'], alt: [['{六|liù}', '{点|diǎn}', '{她|tā}', '{就|jiù}', '{起床|qǐchuáng}', '{了|le}']], ro: 'Tā liù diǎn jiù qǐchuáng le.' },
        { vi: 'Tôi tan học là về nhà luôn.', chips: ['{我|wǒ}', '{下|xià}', '{了|le}', '{课|kè}', '{就|jiù}', '{回家|huíjiā}', '{一边|yìbiān}'], answer: ['{我|wǒ}', '{下|xià}', '{了|le}', '{课|kè}', '{就|jiù}', '{回家|huíjiā}'], alt: [['{下|xià}', '{了|le}', '{课|kè}', '{我|wǒ}', '{就|jiù}', '{回家|huíjiā}']], ro: 'Wǒ xià le kè jiù huíjiā.' },
        { vi: 'Họ vừa đi vừa nói chuyện.', chips: ['{他们|tāmen}', '{一边|yìbiān}', '{走|zǒu}', '{一边|yìbiān}', '{聊天儿|liáotiānr}', '{和|hé}'], answer: ['{他们|tāmen}', '{一边|yìbiān}', '{走|zǒu}', '{一边|yìbiān}', '{聊天儿|liáotiānr}'], alt: [['{他们|tāmen}', '{一边|yìbiān}', '{聊天儿|liáotiānr}', '{一边|yìbiān}', '{走|zǒu}']], ro: 'Tāmen yìbiān zǒu yìbiān liáotiānr.' },
        { vi: 'Điện thoại của tôi giống của bạn.', chips: ['{我|wǒ}', '{的|de}', '{手机|shǒujī}', '{跟|gēn}', '{你|nǐ}', '{的|de}', '{一样|yíyàng}', '{很|hěn}'], answer: ['{我|wǒ}', '{的|de}', '{手机|shǒujī}', '{跟|gēn}', '{你|nǐ}', '{的|de}', '{一样|yíyàng}'], ro: 'Wǒ de shǒujī gēn nǐ de yíyàng.' },
        { vi: 'Hôm nay lạnh như hôm qua.', chips: ['{今天|jīntiān}', '{跟|gēn}', '{昨天|zuótiān}', '{一样|yíyàng}', '{冷|lěng}', '{很|hěn}'], answer: ['{今天|jīntiān}', '{跟|gēn}', '{昨天|zuótiān}', '{一样|yíyàng}', '{冷|lěng}'], ro: 'Jīntiān gēn zuótiān yíyàng lěng.' },
        { vi: 'Tan học xong chúng ta đi chơi bóng nhé.', chips: ['{下课|xiàkè}', '{以后|yǐhòu}', '{我们|wǒmen}', '{去|qù}', '{打球|dǎqiú}', '{吧|ba}', '{以前|yǐqián}'], answer: ['{下课|xiàkè}', '{以后|yǐhòu}', '{我们|wǒmen}', '{去|qù}', '{打球|dǎqiú}', '{吧|ba}'], alt: [['{我们|wǒmen}', '{下课|xiàkè}', '{以后|yǐhòu}', '{去|qù}', '{打球|dǎqiú}', '{吧|ba}']], ro: 'Xiàkè yǐhòu wǒmen qù dǎqiú ba.' },
        { vi: 'Trước đây tôi sống ở Hà Nội.', chips: ['{以前|yǐqián}', '{我|wǒ}', '{住|zhù}', '{在|zài}', '{河内|Hénèi}', '{就|jiù}'], answer: ['{以前|yǐqián}', '{我|wǒ}', '{住|zhù}', '{在|zài}', '{河内|Hénèi}'], alt: [['{我|wǒ}', '{以前|yǐqián}', '{住|zhù}', '{在|zài}', '{河内|Hénèi}']], ro: 'Yǐqián wǒ zhù zài Hénèi.' },
        { vi: 'Đừng vừa đi vừa xem điện thoại!', chips: ['{别|bié}', '{一边|yìbiān}', '{走路|zǒulù}', '{一边|yìbiān}', '{看|kàn}', '{手机|shǒujī}', '{没|méi}'], answer: ['{别|bié}', '{一边|yìbiān}', '{走路|zǒulù}', '{一边|yìbiān}', '{看|kàn}', '{手机|shǒujī}'], alt: [['{别|bié}', '{一边|yìbiān}', '{看|kàn}', '{手机|shǒujī}', '{一边|yìbiān}', '{走路|zǒulù}']], ro: 'Bié yìbiān zǒulù yìbiān kàn shǒujī!' },
      ],
    },
    {
      t: 'quiz',
      id: 'b19-np-dien',
      title: 'Điền một từ vào （　）: 以前 · 以后 · 就 · 一边 · 跟 · 一样 · 先 · 最后 · 在 · 了',
      kind: 'fill',
      grammar: 'Cụm + 以前 / 以后 · giờ + 就 + V + 了 · 一边…一边… · A 跟 B 一样',
      items: [
        { q: '{吃饭|chīfàn}（　），{你|nǐ}{要|yào}{洗|xǐ}{手|shǒu}。 (TRƯỚC KHI)', answers: ['以前', '前', '之前'], hint: 'Đứng sau cụm chỉ việc' },
        { q: '{下课|xiàkè}（　），{我|wǒ}{去|qù}{食堂|shítáng}{吃饭|chīfàn}。 (SAU KHI)', answers: ['以后', '后', '之后'], hint: 'Trái với 以前' },
        { q: '{他|tā}{今天|jīntiān}{五|wǔ}{点|diǎn}（　）{起床|qǐchuáng}{了|le}，{真|zhēn}{早|zǎo}！ (ĐÃ, sớm thế)', answers: ['就'], hint: 'Đứng ngay trước động từ' },
        { q: '{我|wǒ}{一边|yìbiān}{做饭|zuòfàn}（　）{听|tīng}{音乐|yīnyuè}。 (VỪA)', answers: ['一边'], hint: 'Dùng cả cặp' },
        { q: '{我|wǒ}{的|de}{书包|shūbāo}（　）{你|nǐ}{的|de}{一样|yíyàng}。', answers: ['跟', '和'], hint: 'A … B 一样' },
        { q: '{北京|Běijīng}{的|de}{天气|tiānqì}{跟|gēn}{上海|Shànghǎi}{不|bù}（　）。 (GIỐNG, hai chữ)', answers: ['一样'], hint: 'A 跟 B 不…' },
        { q: '{我|wǒ}（　）{刷牙|shuā yá}，{然后|ránhòu}{洗脸|xǐ liǎn}。 (TRƯỚC, một chữ)', answers: ['先'], hint: 'Cặp với 然后' },
        { q: '{我们|wǒmen}{先|xiān}{唱歌|chànggē}，{然后|ránhòu}{跳舞|tiàowǔ}，（　）{一起|yìqǐ}{吃饭|chīfàn}。 (CUỐI CÙNG)', answers: ['最后'], hint: 'Việc cuối trong chuỗi' },
        { q: '{她|tā}{晚上|wǎnshang}（　）{网上|wǎngshang}{看|kàn}{电影|diànyǐng}。 (Ở)', answers: ['在'], hint: 'Nơi đứng trước động từ' },
        { q: '{我|wǒ}{换|huàn}（　）{衣服|yīfu}{就|jiù}{出门|chūmén}。 (xong)', answers: ['了', '好了'], hint: 'V1 + … + O + 就 + V2' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 19',
      items: [
        m('"Tôi học ở thư viện lúc hai giờ." Câu nào đúng?', ['我学习在图书馆两点。', '我在图书馆学习两点。', '我两点在图书馆学习。', '我学习两点在图书馆。'], 2, 'Giờ → nơi → động từ.'),
        m('"Trước khi ra khỏi nhà" nói thế nào?', ['出门以前', '以前出门', '出门的以前时候', '前出门以'], 0, '以前 đứng sau cụm.'),
        m('Bảy giờ em trai đã đi học, bạn thấy sớm quá. Nói thế nào?', ['弟弟就七点去上学。', '就弟弟七点去上学了。', '弟弟七点去就上学吗。', '弟弟七点就去上学了。'], 3, 'Thời gian + 就 + V + 了.'),
        m('Câu nào nghĩa là "Cô ấy ăn xong là đi làm luôn"?', ['她就吃饭了去上班。', '她吃了饭就去上班。', '她吃饭去上班就了。', '她一边吃饭一边上班。'], 1, 'V1 + 了 + O + 就 + V2.'),
        m('"Anh ấy vừa uống cà phê vừa đọc sách." Câu nào đúng?', ['他喝咖啡和看书一边。', '他一边喝咖啡一边看书。', '他一边喝咖啡和看书。', '他喝一边咖啡看一边书。'], 1, '一边 đứng trước mỗi động từ.'),
        m('Câu nào **sai**?', ['我跟你一样忙。', '我跟你不一样。', '我们一样忙。', '我一样你忙。'], 3, 'Phải có 跟: A 跟 B 一样.'),
        m('"Tôi cao bằng chị gái." Câu nào đúng?', ['我跟姐姐一样高。', '我跟姐姐一样很高。', '我一样高跟姐姐。', '我高跟姐姐一样很。'], 0, 'Sau 一样 không thêm 很.'),
        m('{三|sān}{天|tiān}{以后|yǐhòu} nghĩa là gì?', ['ba ngày trước', 'ngày mùng ba', 'ba ngày nữa', 'trong ba ngày qua'], 2, 'Khoảng thời gian + 以后 = … nữa.'),
        m('Chọn từ đúng: 我先洗澡，（　）写作业，最后睡觉。', ['以前', '一样', '一边', '然后'], 3, '先… 然后… 最后….'),
        m('{以前|yǐqián}{我|wǒ}{不|bù}{喜欢|xǐhuan}{喝|hē}{茶|chá}。 Câu này nói gì?', ['Trước khi uống trà tôi không vui.', 'Tôi không thích trà để lâu.', 'Trước đây tôi không thích uống trà.', 'Tôi vẫn chưa uống trà bao giờ.'], 2, '以前 đứng một mình = trước đây.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b19-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 19 — 12 chữ: 以 文 白 净 始 换 样 脸 就 最 答 楼',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán hay gặp khi kể một ngày; phân biệt chắc các cặp 白 – 百, 净 – 冷, 始 – 她, 答 – 笑.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 19. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        '**就, 最, 以** là ba chữ gặp gần như ở mọi đoạn văn. Học thật chắc ba chữ này trước.',
        '**Bộ 木** (cây) đứng bên trái **楼, 样** giống 校, 机: nhà ngày xưa dựng bằng gỗ.',
        '**Bộ 竹** (tre) trên đầu **答** giống 笑, 第: ngày xưa viết thư, viết câu trả lời lên thẻ tre.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 19',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['以', 'yǐ', 'DĨ', '人 (nhân — người)', '4', 'lấy, mốc', '以前 · 以后 · 可以'],
        ['文', 'wén', 'VĂN', '文 (văn — chữ viết)', '4', 'văn, chữ', '课文 · 中文'],
        ['白', 'bái', 'BẠCH', '白 (bạch — trắng)', '5', 'trắng; rõ', '明白 · 白天'],
        ['净', 'jìng', 'TỊNH', '冫 (băng — băng)', '8', 'sạch', '干净'],
        ['始', 'shǐ', 'THỦY', '女 (nữ — phụ nữ)', '8', 'bắt đầu', '开始'],
        ['换', 'huàn', 'HOÁN', '扌 (thủ — tay)', '10', 'đổi, thay', '换衣服'],
        ['样', 'yàng', 'DẠNG', '木 (mộc — cây)', '10', 'dáng, kiểu', '一样 · 怎么样'],
        ['脸', 'liǎn', 'KIỂM', '月 (nhục — thịt)', '11', 'mặt', '洗脸'],
        ['就', 'jiù', 'TỰU', '尢 (uông — què)', '12', 'liền, đã', '就来'],
        ['最', 'zuì', 'TỐI', '曰 (viết — nói)', '12', 'nhất', '最后 · 最好'],
        ['答', 'dá', 'ĐÁP', '竹 (trúc — tre)', '12', 'trả lời', '回答'],
        ['楼', 'lóu', 'LÂU', '木 (mộc — cây)', '13', 'nhà tầng', '楼上 · 教学楼'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**以**: một nét gập, một chấm và một người (人) bên phải: **lấy** người làm mốc.',
        '**文**: hai nét bắt chéo dưới một mái: hoa văn, **chữ viết**.',
        '**白**: mặt trời 日 thêm một phẩy bên trên, tia sáng đầu ngày: **trắng, sáng rõ**.',
        '**净** = **冫** (băng) + **争** (gợi âm zhēng): trong như băng là **sạch**.',
        '**始** = **女** (phụ nữ) + **台**: mọi việc **bắt đầu** từ người mẹ.',
        '**换** = **扌** (tay) + **奂** (âm huàn): tay này đưa, tay kia nhận, **đổi**.',
        '**样** = **木** (cây) + **羊** (dê, âm yáng): khuôn gỗ cho ra **kiểu dáng**.',
        '**脸** = **月** (thịt) + **佥** (âm qiān): phần thịt ai cũng nhìn, **khuôn mặt**.',
        '**就** = **京** (kinh đô) + **尤**: nghe có việc là tới kinh đô **ngay**.',
        '**最**: 日 ở trên, bên dưới có 耳 (tai) và 又 (tay): **nhất**.',
        '**答** = **竹** (tre) + **合** (hợp): thẻ tre khớp nhau là **câu trả lời**.',
        '**楼** = **木** (gỗ) + **娄** (âm lóu): nhà gỗ nhiều **tầng**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**白 ↔ 百**: 白 (trắng) 5 nét, 百 (trăm, Bài 5) có thêm nét ngang trên cùng, 6 nét.',
        '**净 ↔ 冷**: cùng bộ 冫. 净 có 争, 冷 có 令.',
        '**始 ↔ 她**: cùng bộ 女. 始 có 台, 她 có 也.',
        '**答 ↔ 笑**: cùng đầu tre. 答 có 合, 笑 có 夭.',
        '**样 ↔ 校**: cùng bộ 木. 样 có 羊, 校 có 交.',
        '**以 ↔ 从**: 以 bên trái là nét gập có chấm, 从 là hai chữ 人 đứng cạnh nhau.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b19-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 一样, 一边, 一半 đọc khác nhau ở chữ 一), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。', ro: 'Wǒ liù diǎn jiù qǐchuáng le.', vi: 'Sáu giờ tôi đã dậy rồi.' },
        { text: '{吃饭|chīfàn}{以前|yǐqián}{要|yào}{洗|xǐ}{手|shǒu}。', ro: 'Chīfàn yǐqián yào xǐ shǒu.', vi: 'Trước khi ăn phải rửa tay.' },
        { text: '{下课|xiàkè}{以后|yǐhòu}{我|wǒ}{去|qù}{食堂|shítáng}。', ro: 'Xiàkè yǐhòu wǒ qù shítáng.', vi: 'Tan học xong tôi đến nhà ăn.' },
        { text: '{她|tā}{的|de}{房间|fángjiān}{很|hěn}{干净|gānjìng}。', ro: 'Tā de fángjiān hěn gānjìng.', vi: 'Phòng cô ấy sạch.' },
        { text: '{电影|diànyǐng}{八|bā}{点|diǎn}{开始|kāishǐ}。', ro: 'Diànyǐng bā diǎn kāishǐ.', vi: 'Phim bắt đầu lúc tám giờ.' },
        { text: '{我|wǒ}{跟|gēn}{你|nǐ}{一样|yíyàng}。', ro: 'Wǒ gēn nǐ yíyàng.', vi: 'Tôi giống bạn.' },
        { text: '{请|qǐng}{回答|huídá}{我|wǒ}。', ro: 'Qǐng huídá wǒ.', vi: 'Hãy trả lời tôi.' },
        { text: '{我|wǒ}{明白|míngbai}{了|le}。', ro: 'Wǒ míngbai le.', vi: 'Tôi hiểu rồi.' },
        { text: '{他|tā}{在|zài}{楼下|lóuxià}{等|děng}{你|nǐ}。', ro: 'Tā zài lóuxià děng nǐ.', vi: 'Anh ấy đợi bạn ở dưới nhà.' },
        { text: '{我|wǒ}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{出门|chūmén}。', ro: 'Wǒ huàn le yīfu jiù chūmén.', vi: 'Tôi thay quần áo xong là ra ngoài luôn.' },
        { text: '{先|xiān}{洗脸|xǐ liǎn}，{然后|ránhòu}{刷牙|shuā yá}。', ro: 'Xiān xǐ liǎn, ránhòu shuā yá.', vi: 'Rửa mặt trước, sau đó đánh răng.' },
        { text: '{最后|zuìhòu}{我们|wǒmen}{读|dú}{课文|kèwén}。', ro: 'Zuìhòu wǒmen dú kèwén.', vi: 'Cuối cùng chúng tôi đọc bài khoá.' },
        { text: '{她|tā}{一边|yìbiān}{走|zǒu}{一边|yìbiān}{唱歌|chànggē}。', ro: 'Tā yìbiān zǒu yìbiān chànggē.', vi: 'Cô ấy vừa đi vừa hát.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['语文', 'yǔwén', 'NGỮ VĂN', 'môn ngữ văn (từ mở rộng)'],
        ['文化', 'wénhuà', 'VĂN HOÁ', 'văn hoá (từ mở rộng)'],
        ['白菜', 'báicài', 'BẠCH THÁI', 'cải thảo (từ mở rộng)'],
        ['样子', 'yàngzi', 'DẠNG TỬ', 'dáng vẻ (từ mở rộng)'],
        ['换车', 'huàn chē', 'HOÁN XA', 'đổi xe, chuyển tuyến (từ mở rộng)'],
        ['最近', 'zuìjìn', 'TỐI CẬN', 'gần đây, dạo này (từ mở rộng)'],
        ['答案', 'dá’àn', 'ĐÁP ÁN', 'đáp án (từ mở rộng)'],
        ['大楼', 'dàlóu', 'ĐẠI LÂU', 'toà nhà lớn (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b19-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn: một ngày của Anna. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{安娜|Ānnà}{每天|měi tiān}{早上|zǎoshang}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。{她|tā}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{去|qù}{楼下|lóuxià}{跑步|pǎobù}。{吃|chī}{早饭|zǎofàn}{以前|yǐqián}，{她|tā}{洗澡|xǐzǎo}、{刷牙|shuā yá}。', ro: 'Ānnà měi tiān zǎoshang liù diǎn jiù qǐchuáng le. Tā huàn le yīfu jiù qù lóuxià pǎobù. Chī zǎofàn yǐqián, tā xǐzǎo, shuā yá.', vi: 'Mỗi sáng sáu giờ Anna đã dậy rồi. Cô thay quần áo xong là xuống dưới nhà chạy bộ. Trước khi ăn sáng, cô tắm, đánh răng.' },
        { text: '{八|bā}{点|diǎn}{开始|kāishǐ}{上课|shàngkè}。{大家|dàjiā}{先|xiān}{听写|tīngxiě}，{然后|ránhòu}{读|dú}{课文|kèwén}。{老师|lǎoshī}{问|wèn}{的|de}{问题|wèntí}，{安娜|Ānnà}{都|dōu}{能|néng}{回答|huídá}。', ro: 'Bā diǎn kāishǐ shàngkè. Dàjiā xiān tīngxiě, ránhòu dú kèwén. Lǎoshī wèn de wèntí, Ānnà dōu néng huídá.', vi: 'Tám giờ bắt đầu học. Cả lớp viết chính tả trước, sau đó đọc bài khoá. Câu nào cô hỏi Anna cũng trả lời được.' },
        { text: '{放学|fàngxué}{以后|yǐhòu}，{安娜|Ānnà}{回到|huídào}{宿舍|sùshè}{就|jiù}{给|gěi}{家人|jiārén}{打电话|dǎ diànhuà}。{晚上|wǎnshang}{她|tā}{一边|yìbiān}{喝|hē}{茶|chá}{一边|yìbiān}{写|xiě}{日记|rìjì}，{十|shí}{点|diǎn}{睡觉|shuìjiào}。', ro: 'Fàngxué yǐhòu, Ānnà huídào sùshè jiù gěi jiārén dǎ diànhuà. Wǎnshang tā yìbiān hē chá yìbiān xiě rìjì, shí diǎn shuìjiào.', vi: 'Tan học xong, về đến ký túc xá là Anna gọi cho người nhà. Buổi tối cô vừa uống trà vừa viết nhật ký, mười giờ đi ngủ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 19',
      items: [
        m('Chữ nào nghĩa là "nhất"?', ['就', '最', '以', '答'], 1, '最 zuì = nhất. 就 liền, 以 lấy làm mốc, 答 trả lời.'),
        m('Chữ 净 (sạch) có bộ nào bên trái?', ['冫 (băng)', '氵 (nước)', '扌 (tay)', '讠 (lời nói)'], 0, '冫 có hai nét. Bộ nước 氵 có ba nét.'),
        m('Chữ nào điền vào 开（　） để thành "bắt đầu"?', ['她', '好', '始', '妈'], 2, '开始 = bắt đầu. Các chữ kia cũng có bộ 女 nhưng nghĩa khác.'),
        m('Âm Hán Việt của 楼 là gì?', ['LÂU', 'MỘC', 'LÝ', 'HIỆU'], 0, '楼 = LÂU, như trong "cao lâu".'),
        m('Chữ 答 gồm hai phần nào?', ['竹 + 夭', '艹 + 合', '木 + 合', '竹 + 合'], 3, '竹 + 合 = 答. 竹 + 夭 = 笑 (cười).'),
        m('白 và 百 khác nhau ở đâu?', ['白 có thêm một nét ngang trên cùng', '百 có thêm một nét ngang trên cùng', '百 có thêm bộ 日 ở bên trái', '白 có thêm một chấm ở bên phải'], 1, '白 5 nét (trắng), 百 6 nét (trăm).'),
        m('语文 trong bảng đoán nghĩa là:', ['ngôn ngữ mẹ đẻ', 'ngữ văn', 'bài khoá', 'tiếng nước ngoài'], 1, 'NGỮ VĂN.'),
        m('Trong từ nào, chữ 干 đọc gān (thanh 1)?', ['干什么', '你在干什么', '没干什么', '干净'], 3, '干净 gānjìng. Nghĩa "làm" thì đọc gàn.'),
        m('Chữ 就 nghĩa gần nhất với:', ['liền, ngay', 'lại, nữa', 'cũng', 'rất'], 0, '我马上就来 = tôi đến ngay.'),
        m('Chữ nào có nhiều nét nhất?', ['始', '换', '楼', '答'], 2, '楼 có 13 nét. 答 12, 换 10, 始 8.'),
      ],
    },
    {
      t: 'write',
      id: 'b19-viet-chu',
      title: 'Tập viết 12 chữ của Bài 19',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 净 chỉ có hai nét ở bên trái; 就 viết 京 trước rồi mới tới 尤; 最 viết phần 日 trên cùng cho rộng để che phần dưới.',
      chars: ['以', '文', '白', '净', '始', '换', '样', '脸', '就', '最', '答', '楼'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b19-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 19 — kiểu đề HSK 1',
  goal: 'Nghe một ngày của người khác và ghi đúng việc gì trước, việc gì sau, lúc mấy giờ, ở đâu, với ai.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 kẻ một trục giờ và ghi **giờ – việc – nơi**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Nghe thấy **以前** hoặc **以后** thì ghi mũi tên ngay: việc nào đứng trước việc nào.',
        'Nghe thấy **一边…一边…** thì ghi hai việc vào cùng một ô giờ.',
        'Phân biệt **就 jiù** (thanh 4) với **九 jiǔ** (thanh 3): 九点就来了 có cả hai.',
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
      id: 'b19-nghe-1',
      title: 'Năm bức tranh trong một ngày',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{她|tā}{在|zài}{刷牙|shuā yá}。', ro: 'Tā zài shuā yá.', vi: 'Cô ấy đang đánh răng.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{他|tā}{一边|yìbiān}{吃饭|chīfàn}{一边|yìbiān}{看|kàn}{手机|shǒujī}。', ro: 'Tā yìbiān chīfàn yìbiān kàn shǒujī.', vi: 'Anh ấy vừa ăn cơm vừa xem điện thoại.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{他们|tāmen}{在|zài}{楼下|lóuxià}{打球|dǎqiú}。', ro: 'Tāmen zài lóuxià dǎqiú.', vi: 'Họ chơi bóng ở dưới nhà.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{她|tā}{在|zài}{打扫|dǎsǎo}{房间|fángjiān}。', ro: 'Tā zài dǎsǎo fángjiān.', vi: 'Cô ấy đang dọn phòng.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{这|zhè}{两|liǎng}{个|ge}{书包|shūbāo}{一样|yíyàng}。', ro: 'Zhè liǎng ge shūbāo yíyàng.', vi: 'Hai cái cặp này giống nhau.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một cô gái đứng trước gương, tay cầm bàn chải đánh răng.', ['Đúng (√)', 'Sai (×)'], 0, '刷牙 = đánh răng → khớp.'),
        m('Câu 2 — Tranh: một chàng trai ăn mì, tay kia cầm quyển sách, điện thoại để trong túi.', ['Đúng (√)', 'Sai (×)'], 1, '一边吃饭一边看手机 = vừa ăn vừa xem điện thoại. Trong tranh anh ấy đọc sách.'),
        m('Câu 3 — Tranh: mấy người chơi bóng trên khoảng sân trước toà nhà ký túc xá.', ['Đúng (√)', 'Sai (×)'], 0, '在楼下打球 = chơi bóng ở dưới nhà → khớp.'),
        m('Câu 4 — Tranh: một cô gái cầm chổi quét sàn, đồ đạc xếp gọn.', ['Đúng (√)', 'Sai (×)'], 0, '打扫房间 = dọn phòng → khớp.'),
        m('Câu 5 — Tranh: một cái cặp nhỏ màu đỏ và một cái cặp lớn màu đen.', ['Đúng (√)', 'Sai (×)'], 1, '一样 = giống nhau. Hai cái trong tranh khác nhau.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b19-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh: mấy giờ, việc nào trước, giống hay khác.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{几|jǐ}{点|diǎn}{睡觉|shuìjiào}？{十|shí}{点|diǎn}{吗|ma}？', ro: 'Nǐ jǐ diǎn shuìjiào? Shí diǎn ma?', vi: 'Mấy giờ bạn ngủ? Mười giờ à?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{九|jiǔ}{点|diǎn}{半|bàn}{就|jiù}{睡|shuì}{了|le}。', ro: 'Wǒ jiǔ diǎn bàn jiù shuì le.', vi: 'Chín rưỡi tôi đã ngủ rồi.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{吃饭|chīfàn}{以后|yǐhòu}{我们|wǒmen}{去|qù}{看|kàn}{电影|diànyǐng}{吧|ba}。', ro: 'Chīfàn yǐhòu wǒmen qù kàn diànyǐng ba.', vi: 'Ăn cơm xong bọn mình đi xem phim nhé.' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{电影|diànyǐng}{六|liù}{点|diǎn}{就|jiù}{开始|kāishǐ}{了|le}，{我们|wǒmen}{先|xiān}{看|kàn}{电影|diànyǐng}，{再|zài}{吃饭|chīfàn}。', ro: 'Diànyǐng liù diǎn jiù kāishǐ le, wǒmen xiān kàn diànyǐng, zài chīfàn.', vi: 'Sáu giờ phim đã bắt đầu rồi, bọn mình xem phim trước rồi ăn.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{你|nǐ}{的|de}{课本|kèběn}{跟|gēn}{我|wǒ}{的|de}{一样|yíyàng}{吗|ma}？', ro: 'Nǐ de kèběn gēn wǒ de yíyàng ma?', vi: 'Sách của bạn giống sách của tôi không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{不|bù}{一样|yíyàng}。{你|nǐ}{的|de}{是|shì}{汉语|Hànyǔ}{课本|kèběn}，{我|wǒ}{的|de}{是|shì}{英语|Yīngyǔ}{课本|kèběn}。', ro: 'Bù yíyàng. Nǐ de shì Hànyǔ kèběn, wǒ de shì Yīngyǔ kèběn.', vi: 'Không giống. Của bạn là sách tiếng Trung, của tôi là sách tiếng Anh.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{弟弟|dìdi}{放学|fàngxué}{以后|yǐhòu}{做|zuò}{什么|shénme}？', ro: 'Nǐ dìdi fàngxué yǐhòu zuò shénme?', vi: 'Em trai bạn tan học xong làm gì?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{他|tā}{回到|huídào}{家|jiā}{就|jiù}{做|zuò}{作业|zuòyè}，{然后|ránhòu}{玩儿|wánr}{游戏|yóuxì}。', ro: 'Tā huídào jiā jiù zuò zuòyè, ránhòu wánr yóuxì.', vi: 'Nó về đến nhà là làm bài tập, sau đó chơi game.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ ngủ lúc mấy giờ?', ['10 giờ', '9 giờ rưỡi', '10 giờ rưỡi'], 1, '我九点半就睡了. 十点 là người nam đoán.'),
        m('Cặp 2: Hai người làm gì trước?', ['xem phim', 'ăn cơm', 'mua vé'], 0, '先看电影，再吃饭.'),
        m('Cặp 3: Sách của người nữ là sách gì?', ['tiếng Trung', 'tiếng Việt', 'tiếng Anh'], 2, '我的是英语课本.'),
        m('Cặp 4: Em trai về nhà làm gì đầu tiên?', ['chơi game', 'làm bài tập', 'ăn tối'], 1, '回到家就做作业，然后玩儿游戏.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Đại Vĩ hỏi Lan' },
    {
      t: 'listen',
      id: 'b19-nghe-3',
      title: 'Giờ nghỉ trưa trong nhà ăn',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{兰兰|Lánlan}，{你|nǐ}{下午|xiàwǔ}{做|zuò}{什么|shénme}？', ro: 'Lánlan, nǐ xiàwǔ zuò shénme?', vi: 'Lan ơi, chiều nay bạn làm gì?' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{先|xiān}{去|qù}{图书馆|túshūguǎn}{学习|xuéxí}，{四|sì}{点|diǎn}{以后|yǐhòu}{回|huí}{宿舍|sùshè}{打扫|dǎsǎo}{房间|fángjiān}。', ro: 'Wǒ xiān qù túshūguǎn xuéxí, sì diǎn yǐhòu huí sùshè dǎsǎo fángjiān.', vi: 'Mình đến thư viện học trước, sau bốn giờ về ký túc xá dọn phòng.' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{四|sì}{点|diǎn}{半|bàn}{跟|gēn}{王明|Wáng Míng}{去|qù}{打球|dǎqiú}，{你|nǐ}{去|qù}{不|bu}{去|qù}？', ro: 'Wǒ sì diǎn bàn gēn Wáng Míng qù dǎqiú, nǐ qù bu qù?', vi: 'Bốn rưỡi mình đi chơi bóng với Vương Minh, bạn có đi không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{今天|jīntiān}{不|bú}{去|qù}{了|le}。{晚饭|wǎnfàn}{以前|yǐqián}{我|wǒ}{要|yào}{给|gěi}{妈妈|māma}{打电话|dǎ diànhuà}。', ro: 'Jīntiān bú qù le. Wǎnfàn yǐqián wǒ yào gěi māma dǎ diànhuà.', vi: 'Hôm nay mình không đi. Trước bữa tối mình phải gọi cho mẹ.' },
        { who: '大伟', voice: 'zh-nam', text: '{那|nà}{我们|wǒmen}{一起|yìqǐ}{吃|chī}{晚饭|wǎnfàn}{吧|ba}。{六|liù}{点|diǎn}{半|bàn}{在|zài}{食堂|shítáng}{见|jiàn}。', ro: 'Nà wǒmen yìqǐ chī wǎnfàn ba. Liù diǎn bàn zài shítáng jiàn.', vi: 'Vậy bọn mình ăn tối cùng nhau nhé. Sáu rưỡi gặp ở nhà ăn.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}！{我|wǒ}{打|dǎ}{了|le}{电话|diànhuà}{就|jiù}{去|qù}。', ro: 'Hǎo! Wǒ dǎ le diànhuà jiù qù.', vi: 'Được! Mình gọi điện xong là đến luôn.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('兰兰下午先做什么？', ['回宿舍打扫房间', '去图书馆学习', '跟大伟去打球'], 1, '我先去图书馆学习.'),
        m('大伟几点去打球？', ['四点半', '四点', '六点半'], 0, '四点半 đi chơi bóng; 六点半 là giờ ăn tối.'),
        m('兰兰为什么不去打球？', ['她觉得打球太累', '她要跟王明学习', '她要给妈妈打电话'], 2, '晚饭以前我要给妈妈打电话.'),
        m('他们六点半在哪儿见面？', ['图书馆', '宿舍楼下', '食堂'], 2, '六点半在食堂见.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Vương Minh kể một ngày' },
    {
      t: 'listen',
      id: 'b19-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Vương Minh kể một ngày của mình. Ghi: dậy lúc nào, đi học thế nào, chiều làm gì, tối làm gì.',
      lines: [
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{叫|jiào}{王明|Wáng Míng}，{我|wǒ}{来|lái}{说|shuō}{一下儿|yíxiàr}{我|wǒ}{的|de}{一|yì}{天|tiān}。', ro: 'Wǒ jiào Wáng Míng, wǒ lái shuō yíxiàr wǒ de yì tiān.', vi: 'Tôi là Vương Minh, tôi xin kể một ngày của tôi.' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{早上|zǎoshang}{七|qī}{点|diǎn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{半|bàn}{在|zài}{食堂|shítáng}{吃|chī}{早饭|zǎofàn}。{我|wǒ}{一边|yìbiān}{吃|chī}{一边|yìbiān}{听|tīng}{英语|Yīngyǔ}。', ro: 'Wǒ zǎoshang qī diǎn qǐchuáng, qī diǎn bàn zài shítáng chī zǎofàn. Wǒ yìbiān chī yìbiān tīng Yīngyǔ.', vi: 'Buổi sáng tôi dậy lúc bảy giờ, bảy rưỡi ăn sáng ở nhà ăn. Tôi vừa ăn vừa nghe tiếng Anh.' },
        { who: '王明', voice: 'zh-nam', text: '{上午|shàngwǔ}{我|wǒ}{有|yǒu}{课|kè}。{下午|xiàwǔ}{放学|fàngxué}{以后|yǐhòu}，{兰兰|Lánlan}{教|jiāo}{我|wǒ}{英语|Yīngyǔ}，{教|jiāo}{一|yí}{个|ge}{半|bàn}{小时|xiǎoshí}。', ro: 'Shàngwǔ wǒ yǒu kè. Xiàwǔ fàngxué yǐhòu, Lánlan jiāo wǒ Yīngyǔ, jiāo yí ge bàn xiǎoshí.', vi: 'Buổi sáng tôi có giờ học. Buổi chiều tan học xong, Lan dạy tôi tiếng Anh, một tiếng rưỡi.' },
        { who: '王明', voice: 'zh-nam', text: '{晚上|wǎnshang}{我|wǒ}{先|xiān}{做|zuò}{作业|zuòyè}，{然后|ránhòu}{在|zài}{网上|wǎngshang}{看|kàn}{电影|diànyǐng}。{我|wǒ}{十一|shíyī}{点|diǎn}{睡觉|shuìjiào}。', ro: 'Wǎnshang wǒ xiān zuò zuòyè, ránhòu zài wǎngshang kàn diànyǐng. Wǒ shíyī diǎn shuìjiào.', vi: 'Buổi tối tôi làm bài tập trước, sau đó xem phim trên mạng. Mười một giờ tôi ngủ.' },
        { who: '王明', voice: 'zh-nam', text: '{周末|zhōumò}{不|bù}{一样|yíyàng}：{我|wǒ}{九|jiǔ}{点|diǎn}{起床|qǐchuáng}，{有时候|yǒu shíhou}{十|shí}{点|diǎn}！', ro: 'Zhōumò bù yíyàng: Wǒ jiǔ diǎn qǐchuáng, yǒu shíhou shí diǎn!', vi: 'Cuối tuần thì khác: tôi dậy lúc chín giờ, có khi mười giờ!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('王明几点吃早饭？', ['七点半', '七点', '八点'], 0, '七点起床，七点半吃早饭.'),
        m('他一边吃早饭一边做什么？', ['看电影', '听英语', '写作业'], 1, '一边吃一边听英语.'),
        m('谁教他英语？', ['兰兰', '李老师', '安娜'], 0, '兰兰教我英语.'),
        m('晚上他先做什么？', ['看电影', '洗澡', '做作业'], 2, '先做作业，然后在网上看电影.'),
        m('周末他几点起床？', ['七点或者八点', '九点或者十点', '十一点以后'], 1, '周末九点起床，有时候十点.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b19-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 19 — kể một ngày của mình',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và kể trọn một ngày của mình trong một phút.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **就 jiù** · **以后 yǐhòu** · **一样 yíyàng** · **一边 yìbiān** · **刷牙 shuā yá** · **干净 gānjìng** · **日记 rìjì** · **最后 zuìhòu**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 19.',
        'Cuối bài: nói liền **một phút** về một ngày của bạn. Đây là bài nói dài nhất của HSK 1 trong khoá này.',
      ],
    },
    {
      t: 'phatam',
      id: 'b19-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{我|wǒ}{明白|míngbai}{了|le}。', ipa: 'Wǒ míngbai le.', vi: 'Tôi hiểu rồi. — míngbai 2 + nhẹ' },
        { text: '{我|wǒ}{马上|mǎshàng}{就|jiù}{来|lái}！', ipa: 'Wǒ mǎshàng jiù lái!', vi: 'Tôi đến ngay! — jiù thanh 4' },
        { text: '{我|wǒ}{跟|gēn}{你|nǐ}{一样|yíyàng}。', ipa: 'Wǒ gēn nǐ yíyàng.', vi: 'Tôi giống bạn. — yíyàng 2–4' },
        { text: '{房间|fángjiān}{很|hěn}{干净|gānjìng}。', ipa: 'Fángjiān hěn gānjìng.', vi: 'Phòng sạch. — gānjìng 1–4' },
        { text: '{我|wǒ}{每天|měi tiān}{早|zǎo}{睡|shuì}{早|zǎo}{起|qǐ}。', ipa: 'Wǒ měi tiān zǎo shuì zǎo qǐ.', vi: 'Ngày nào tôi cũng ngủ sớm dậy sớm. — zǎo shuì zǎo qǐ' },
        { text: '{我|wǒ}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。', ipa: 'Wǒ liù diǎn jiù qǐchuáng le.', vi: 'Sáu giờ tôi đã dậy rồi. — liù … jiù' },
        { text: '{睡觉|shuìjiào}{以前|yǐqián}{我|wǒ}{写|xiě}{日记|rìjì}。', ipa: 'Shuìjiào yǐqián wǒ xiě rìjì.', vi: 'Trước khi ngủ tôi viết nhật ký. — rìjì 4–4' },
        { text: '{下课|xiàkè}{以后|yǐhòu}{我|wǒ}{去|qù}{食堂|shítáng}。', ipa: 'Xiàkè yǐhòu wǒ qù shítáng.', vi: 'Tan học xong tôi đến nhà ăn. — shítáng 2–2' },
        { text: '{我|wǒ}{下|xià}{了|le}{课|kè}{就|jiù}{回家|huíjiā}。', ipa: 'Wǒ xià le kè jiù huíjiā.', vi: 'Tôi tan học là về nhà luôn.' },
        { text: '{她|tā}{一边|yìbiān}{走|zǒu}{一边|yìbiān}{唱歌|chànggē}。', ipa: 'Tā yìbiān zǒu yìbiān chànggē.', vi: 'Cô ấy vừa đi vừa hát. — yìbiān 4–1' },
        { text: '{我|wǒ}{七|qī}{点|diǎn}{在|zài}{食堂|shítáng}{吃|chī}{早饭|zǎofàn}。', ipa: 'Wǒ qī diǎn zài shítáng chī zǎofàn.', vi: 'Tôi ăn sáng ở nhà ăn lúc bảy giờ.' },
        { text: '{我|wǒ}{先|xiān}{洗脸|xǐ liǎn}，{然后|ránhòu}{刷牙|shuā yá}，{最后|zuìhòu}{换|huàn}{衣服|yīfu}。', ipa: 'Wǒ xiān xǐ liǎn, ránhòu shuā yá, zuìhòu huàn yīfu.', vi: 'Tôi rửa mặt trước, rồi đánh răng, cuối cùng thay quần áo.' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận với các âm dễ lẫn',
      items: [
        '**就 jiù ↔ 九 jiǔ**: khác nhau ở thanh. 九点就来: thanh 3 rồi thanh 4.',
        '**一样 yíyàng ↔ 一边 yìbiān**: 一 lên giọng trước thanh 4, xuống giọng trước thanh 1.',
        '**日记 rìjì**: r đầu lưỡi cong, môi không tròn như "r" tiếng Anh. Đừng đọc thành "di-chi".',
        '**刷 shuā**: sh cong lưỡi + uā. Đừng đọc thành "soa" thẳng lưỡi.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Giám khảo hỏi về một ngày của bạn. Thí sinh trả lời bằng câu đủ, có **giờ** và **nơi**. Đọc mẫu đối đáp dưới đây.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{每天|měi tiān}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ měi tiān jǐ diǎn qǐchuáng?', vi: 'Mỗi ngày em dậy lúc mấy giờ?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{六|liù}{点|diǎn}{半|bàn}{就|jiù}{起床|qǐchuáng}{了|le}。', ro: 'Wǒ liù diǎn bàn jiù qǐchuáng le.', vi: 'Sáu rưỡi là em đã dậy rồi ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{起床|qǐchuáng}{以后|yǐhòu}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Qǐchuáng yǐhòu nǐ zuò shénme?', vi: 'Dậy xong em làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{先|xiān}{洗脸|xǐ liǎn}、{刷牙|shuā yá}，{然后|ránhòu}{吃|chī}{早饭|zǎofàn}。', ro: 'Wǒ xiān xǐ liǎn, shuā yá, ránhòu chī zǎofàn.', vi: 'Em rửa mặt, đánh răng trước, sau đó ăn sáng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn?', vi: 'Buổi trưa em ăn ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{在|zài}{食堂|shítáng}{跟|gēn}{朋友|péngyou}{一起|yìqǐ}{吃|chī}。', ro: 'Wǒ zài shítáng gēn péngyou yìqǐ chī.', vi: 'Em ăn ở nhà ăn cùng bạn ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{晚上|wǎnshang}{常常|chángcháng}{做|zuò}{什么|shénme}？', ro: 'Nǐ wǎnshang chángcháng zuò shénme?', vi: 'Buổi tối em hay làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{常常|chángcháng}{一边|yìbiān}{听|tīng}{音乐|yīnyuè}{一边|yìbiān}{做|zuò}{作业|zuòyè}。', ro: 'Wǒ chángcháng yìbiān tīng yīnyuè yìbiān zuò zuòyè.', vi: 'Em hay vừa nghe nhạc vừa làm bài tập ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{周末|zhōumò}{也|yě}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}{吗|ma}？', ro: 'Nǐ zhōumò yě liù diǎn bàn qǐchuáng ma?', vi: 'Cuối tuần em cũng dậy lúc sáu rưỡi à?' },
        { who: 'Thí sinh', role: 'candidate', text: '{不|bù}，{周末|zhōumò}{不|bù}{一样|yíyàng}，{我|wǒ}{起床|qǐchuáng}{很|hěn}{晚|wǎn}，{下午|xiàwǔ}{跟|gēn}{家人|jiārén}{出门|chūmén}。', ro: 'Bù, zhōumò bù yíyàng, wǒ qǐchuáng hěn wǎn, xiàwǔ gēn jiārén chūmén.', vi: 'Không ạ, cuối tuần thì khác, em dậy muộn, buổi chiều ra ngoài cùng người nhà.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để kể một ngày mà không bị rối',
      items: [
        'Dựng khung trước: **早上 – 上午 – 中午 – 下午 – 晚上**. Mỗi buổi chỉ cần một hoặc hai câu.',
        'Rải từ nối: buổi sáng dùng 先…然后… xiān… ránhòu…, buổi chiều dùng 下课以后… xiàkè yǐhòu…, buổi tối dùng 一边…一边… yìbiān… yìbiān….',
        'Mở bằng 我来说一下儿我的一天。 Wǒ lái shuō yíxiàr wǒ de yì tiān. Kết bằng 这就是我的一天。 Zhè jiù shì wǒ de yì tiān.',
        'Quên từ thì bỏ qua việc đó và nói việc sau. Dừng quá lâu mất điểm hơn là kể thiếu một việc.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình**, rồi nghe lại. Sau đó nói liền một phút theo khung: **dậy lúc nào → buổi sáng làm gì, ở đâu → trưa ăn ở đâu, với ai → tan học xong làm gì → tối làm gì → mấy giờ ngủ → câu kết**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{每天|měi tiān}{几|jǐ}{点|diǎn}{起床|qǐchuáng}？', ro: 'Nǐ měi tiān jǐ diǎn qǐchuáng?', vi: 'Mỗi ngày bạn dậy lúc mấy giờ? → 我…点(就)起床(了)。' },
        { en: '{出门|chūmén}{以前|yǐqián}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Chūmén yǐqián nǐ zuò shénme?', vi: 'Trước khi ra khỏi nhà bạn làm gì? → 出门以前我…。' },
        { en: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？{跟|gēn}{谁|shéi}{一起|yìqǐ}{吃|chī}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn? Gēn shéi yìqǐ chī?', vi: 'Buổi trưa bạn ăn ở đâu? Ăn với ai? → 我在…跟…一起吃。' },
        { en: '{放学|fàngxué}{以后|yǐhòu}{你|nǐ}{常常|chángcháng}{做|zuò}{什么|shénme}？', ro: 'Fàngxué yǐhòu nǐ chángcháng zuò shénme?', vi: 'Tan học xong bạn hay làm gì? → 放学以后我常常…。' },
        { en: '{你|nǐ}{的|de}{周末|zhōumò}{跟|gēn}{星期一|xīngqīyī}{一样|yíyàng}{吗|ma}？', ro: 'Nǐ de zhōumò gēn xīngqīyī yíyàng ma?', vi: 'Cuối tuần của bạn có giống thứ Hai không? → 一样 / 不一样，周末我…。' },
      ],
    },
    {
      t: 'speak',
      id: 'b19-noi-ghi-am',
      part: '1',
      questions: ['你每天几点起床？', '出门以前你做什么？', '你中午在哪儿吃饭？跟谁一起吃？', '放学以后你常常做什么？', '你的周末跟星期一一样吗？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b19-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 19 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 19: xếp giờ và nơi, dùng 以前 / 以后, 就, 一边…一边…, so sánh bằng 一样 và đọc hiểu một trang nhật ký.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng).',
        'Ô pinyin: gõ **có dấu** (yǐhòu) hoặc **dạng số** (yi3hou4).',
        'Công thức cốt lõi: **giờ + 在 nơi + V** · **cụm + 以前 / 以后** · **giờ + 就 + V + 了** · **V1了就V2** · **一边…一边…** · **A 跟 B 一样**.',
        'Đạt ≥ 80% → sang **Bài 20** (ôn tập và thi thử HSK 1). Dưới 70% → ôn kỹ Ngữ pháp ② (以前 / 以后) và ③ (就).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b19-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: 'giờ + nơi + V · 以前 / 以后 · 就 · 一边…一边… · 一样',
      items: [
        { q: 'Tôi ăn sáng ở nhà ăn lúc bảy giờ.', answers: ['我七点在食堂吃早饭。', '七点我在食堂吃早饭。', '我早上七点在食堂吃早饭。', '早上七点我在食堂吃早饭。'], hint: '七点 · 在食堂 · 早饭' },
        { q: 'Trước khi ngủ tôi viết nhật ký.', answers: ['睡觉以前我写日记。', '我睡觉以前写日记。', '睡觉前我写日记。', '我睡觉前写日记。', '睡前我写日记。', '我睡前写日记。'], hint: '睡觉 · 以前 · 日记' },
        { q: 'Tan học xong (hết tiết) bạn đi đâu?', answers: ['下课以后你去哪儿？', '你下课以后去哪儿？', '下课以后你去哪里？', '你下课以后去哪里？', '下课后你去哪儿？', '你下课后去哪儿？', '放学以后你去哪儿？', '你放学以后去哪儿？'], hint: '下课 · 以后 · 哪儿' },
        { q: 'Sáu giờ tôi đã dậy rồi. (thấy sớm)', answers: ['我六点就起床了。', '六点我就起床了。', '我六点就起了。', '我六点就起来了。'], hint: '六点 · 就 · 起床' },
        { q: 'Tôi tan học là về nhà luôn.', answers: ['我下了课就回家。', '下了课我就回家。', '我一下课就回家。', '我放了学就回家。', '放了学我就回家。', '我下了课就回家了。', '我下课就回家。'], hint: '下了课 · 就' },
        { q: 'Cô ấy vừa ăn cơm vừa xem ti vi.', answers: ['她一边吃饭一边看电视。', '她一边看电视一边吃饭。', '她边吃饭边看电视。'], hint: '一边…一边…' },
        { q: 'Tôi giống bạn.', answers: ['我跟你一样。', '我和你一样。'], hint: '跟 · 一样' },
        { q: 'Hôm nay lạnh như hôm qua.', answers: ['今天跟昨天一样冷。', '今天和昨天一样冷。'], hint: '跟 · 一样 · 冷' },
        { q: 'Trước đây tôi sống ở Hà Nội.', answers: ['以前我住在河内。', '我以前住在河内。', '以前我在河内住。', '我以前在河内住。'], hint: '以前 · 住在' },
        { q: 'Phòng của bạn sạch thật!', answers: ['你的房间真干净！', '你房间真干净！', '你的房间真干净啊！'], hint: '真 · 干净' },
        { q: 'Phim mấy giờ bắt đầu?', answers: ['电影几点开始？', '电影什么时候开始？'], hint: '几点 · 开始' },
        { q: 'Tôi rửa mặt trước, sau đó đánh răng.', answers: ['我先洗脸，然后刷牙。', '我先洗脸，再刷牙。'], hint: '先…然后…' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b19-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '以后 yǐhòu · 一样 yíyàng · 开始 kāishǐ · 就 jiù',
      items: [
        { q: '以前 (trước khi)', answers: py('yǐqián', 'yi3qian2', 'yǐ qián', 'yi3 qian2'), hint: '3 + 2' },
        { q: '以后 (sau khi)', answers: py('yǐhòu', 'yi3hou4', 'yǐ hòu', 'yi3 hou4'), hint: '3 + 4' },
        { q: '就 (liền, đã)', answers: py('jiù', 'jiu4'), hint: 'thanh 4' },
        { q: '一样 (giống)', answers: py('yíyàng', 'yi2yang4', 'yí yàng', 'yi2 yang4', 'yīyàng', 'yi1yang4'), hint: 'viết theo cách đọc trong câu' },
        { q: '开始 (bắt đầu)', answers: py('kāishǐ', 'kai1shi3', 'kāi shǐ', 'kai1 shi3'), hint: '1 + 3' },
        { q: '最后 (cuối cùng)', answers: py('zuìhòu', 'zui4hou4', 'zuì hòu', 'zui4 hou4'), hint: '4 + 4' },
        { q: '回答 (trả lời)', answers: py('huídá', 'hui2da2', 'huí dá', 'hui2 da2'), hint: '2 + 2' },
        { q: '干净 (sạch)', answers: py('gānjìng', 'gan1jing4', 'gān jìng', 'gan1 jing4'), hint: '1 + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b19-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 考试（　），我每天都学习三个小时。(trước kỳ thi)', ['以后', '然后', '以前', '就'], 2, 'Cụm + 以前 = trước khi, trước kỳ.'),
        m('Chọn từ đúng: 你等一下儿，我马上（　）来。', ['才吗', '就', '一边', '最后'], 1, '马上就来 = đến ngay.'),
        m('A: 你下课以后去哪儿？ B: （　）', ['我去食堂吃午饭。', '我八点开始上课。', '我以前很忙吗。', '我跟他一样高。'], 0, 'Hỏi đi đâu → trả lời nơi và việc.'),
        m('Câu nào **sai**?', ['我六点半起床。', '我六点半就起床了。', '我起床六点半。', '六点半我起床。'], 2, 'Giờ đứng trước động từ.'),
        m('Hai chị em cao bằng nhau. Câu nào đúng?', ['妹妹跟姐姐一样高。', '妹妹一样姐姐高。', '妹妹跟姐姐很一样高。', '妹妹高一样跟姐姐。'], 0, 'A 跟 B 一样 + tính từ.'),
        m('Thấy bạn vừa đi vừa xem điện thoại, bạn nhắc:', ['别走看一边手机！', '走以后看手机以前！', '你跟手机一样！', '别一边走一边看手机！'], 3, '别 + 一边…一边….'),
        m('"Mười phút nữa bắt đầu thi." Câu nào đúng?', ['以后十分钟考试开始了吗。', '十分钟以后开始考试。', '十分钟以前开始考试。', '考试十分钟的时候。'], 1, 'Khoảng thời gian + 以后 = … nữa.'),
        m('Điền: 我先打扫房间，然后做饭，（　）洗碗。', ['以前', '最后', '开始', '一样'], 1, '先…然后…最后….'),
        m('教学楼 là nơi để làm gì?', ['睡觉', '看病', '买菜', '上课'], 3, '教学楼 = toà nhà học.'),
        m('Bạn bè hỏi 你明白了吗？ Bạn đã hiểu, đáp:', ['明白了，谢谢！', '我是白天。', '明天见，谢谢！', '我不客气。'], 0, '明白了 = hiểu rồi.'),
        m('Câu nào nói việc làm **ngay sau** khi ăn xong?', ['我吃饭以前睡。', '我睡了就吃饭。', '我吃了饭就睡。', '我不吃饭就睡。'], 2, 'V1 了 O 就 V2: ăn xong là ngủ luôn.'),
        m('Đọc: 我以前很少运动，现在每天都运动。 Người nói bây giờ thế nào?', ['Rất ít vận động.', 'Chưa bao giờ vận động.', 'Muốn vận động mà bận.', 'Ngày nào cũng vận động.'], 3, '以前 trước đây ↔ 现在 bây giờ.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b19-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Buổi tối bố xem ti vi ở nhà.', chips: ['{爸爸|bàba}', '{晚上|wǎnshang}', '{在|zài}', '{家|jiā}', '{看|kàn}', '{电视|diànshì}', '{就|jiù}'], answer: ['{爸爸|bàba}', '{晚上|wǎnshang}', '{在|zài}', '{家|jiā}', '{看|kàn}', '{电视|diànshì}'], alt: [['{晚上|wǎnshang}', '{爸爸|bàba}', '{在|zài}', '{家|jiā}', '{看|kàn}', '{电视|diànshì}']], ro: 'Bàba wǎnshang zài jiā kàn diànshì.' },
        { vi: 'Trước khi ăn cơm phải rửa tay.', chips: ['{吃饭|chīfàn}', '{以前|yǐqián}', '{要|yào}', '{洗|xǐ}', '{手|shǒu}', '{然后|ránhòu}'], answer: ['{吃饭|chīfàn}', '{以前|yǐqián}', '{要|yào}', '{洗|xǐ}', '{手|shǒu}'], ro: 'Chīfàn yǐqián yào xǐ shǒu.' },
        { vi: 'Đại Vĩ mới chạy mười phút đã mệt rồi.', chips: ['{大伟|Dàwěi}', '{跑|pǎo}', '{十|shí}', '{分钟|fēnzhōng}', '{就|jiù}', '{累|lèi}', '{了|le}', '{很|hěn}'], answer: ['{大伟|Dàwěi}', '{跑|pǎo}', '{十|shí}', '{分钟|fēnzhōng}', '{就|jiù}', '{累|lèi}', '{了|le}'], ro: 'Dàwěi pǎo shí fēnzhōng jiù lèi le.' },
        { vi: 'Lan vừa nghe nhạc vừa dọn phòng.', chips: ['{兰兰|Lánlan}', '{一边|yìbiān}', '{听|tīng}', '{音乐|yīnyuè}', '{一边|yìbiān}', '{打扫|dǎsǎo}', '{房间|fángjiān}', '{和|hé}'], answer: ['{兰兰|Lánlan}', '{一边|yìbiān}', '{听|tīng}', '{音乐|yīnyuè}', '{一边|yìbiān}', '{打扫|dǎsǎo}', '{房间|fángjiān}'], alt: [['{兰兰|Lánlan}', '{一边|yìbiān}', '{打扫|dǎsǎo}', '{房间|fángjiān}', '{一边|yìbiān}', '{听|tīng}', '{音乐|yīnyuè}']], ro: 'Lánlan yìbiān tīng yīnyuè yìbiān dǎsǎo fángjiān.' },
        { vi: 'Một ngày của tôi khác của bạn.', chips: ['{我|wǒ}', '{的|de}', '{一|yì}', '{天|tiān}', '{跟|gēn}', '{你|nǐ}', '{的|de}', '{不|bù}', '{一样|yíyàng}', '{没|méi}'], answer: ['{我|wǒ}', '{的|de}', '{一|yì}', '{天|tiān}', '{跟|gēn}', '{你|nǐ}', '{的|de}', '{不|bù}', '{一样|yíyàng}'], ro: 'Wǒ de yì tiān gēn nǐ de bù yíyàng.' },
        { vi: 'Tôi đến ký túc xá là gọi cho người nhà.', chips: ['{我|wǒ}', '{到|dào}', '{了|le}', '{宿舍|sùshè}', '{就|jiù}', '{给|gěi}', '{家人|jiārén}', '{打电话|dǎ diànhuà}', '{一边|yìbiān}'], answer: ['{我|wǒ}', '{到|dào}', '{了|le}', '{宿舍|sùshè}', '{就|jiù}', '{给|gěi}', '{家人|jiārén}', '{打电话|dǎ diànhuà}'], alt: [['{到|dào}', '{了|le}', '{宿舍|sùshè}', '{我|wǒ}', '{就|jiù}', '{给|gěi}', '{家人|jiārén}', '{打电话|dǎ diànhuà}']], ro: 'Wǒ dào le sùshè jiù gěi jiārén dǎ diànhuà.' },
        { vi: 'Sách của cô ấy mới như sách của tôi.', chips: ['{她|tā}', '{的|de}', '{书|shū}', '{跟|gēn}', '{我|wǒ}', '{的|de}', '{一样|yíyàng}', '{新|xīn}', '{很|hěn}'], answer: ['{她|tā}', '{的|de}', '{书|shū}', '{跟|gēn}', '{我|wǒ}', '{的|de}', '{一样|yíyàng}', '{新|xīn}'], ro: 'Tā de shū gēn wǒ de yíyàng xīn.' },
        { vi: 'Sau chín giờ đừng gọi điện cho tôi.', chips: ['{九|jiǔ}', '{点|diǎn}', '{以后|yǐhòu}', '{别|bié}', '{给|gěi}', '{我|wǒ}', '{打电话|dǎ diànhuà}', '{以前|yǐqián}'], answer: ['{九|jiǔ}', '{点|diǎn}', '{以后|yǐhòu}', '{别|bié}', '{给|gěi}', '{我|wǒ}', '{打电话|dǎ diànhuà}'], ro: 'Jiǔ diǎn yǐhòu bié gěi wǒ dǎ diànhuà.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b19-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'giờ và nơi trước động từ · 以前 / 以后 sau cụm · 就 sau chủ ngữ · đủ hai 一边 · A 跟 B 一样',
      items: [
        { q: '~~我吃午饭在食堂。~~ (Tôi ăn trưa ở nhà ăn.)', answers: ['我在食堂吃午饭。'], hint: 'Nơi đứng trước động từ' },
        { q: '~~以前睡觉我喝牛奶。~~ (Trước khi ngủ tôi uống sữa.)', answers: ['睡觉以前我喝牛奶。', '我睡觉以前喝牛奶。', '睡觉前我喝牛奶。', '我睡觉前喝牛奶。'], hint: '以前 đứng sau cụm' },
        { q: '~~下了课就我去打球。~~ (Tan học là tôi đi chơi bóng luôn.)', answers: ['下了课我就去打球。', '我下了课就去打球。'], hint: '就 đứng sau chủ ngữ' },
        { q: '~~她一边走唱歌。~~ (Cô ấy vừa đi vừa hát.)', answers: ['她一边走一边唱歌。', '她一边唱歌一边走。', '她一边走路一边唱歌。'], hint: 'Thiếu một vế' },
        { q: '~~我一样你。~~ (Tôi giống bạn.)', answers: ['我跟你一样。', '我和你一样。'], hint: 'Thiếu 跟, sai chỗ 一样' },
        { q: '~~我跟哥哥一样很忙。~~ (Tôi bận như anh trai.)', answers: ['我跟哥哥一样忙。', '我和哥哥一样忙。'], hint: 'Bỏ một chữ thừa' },
        { q: '~~我们见面明天八点。~~ (Tám giờ ngày mai chúng ta gặp nhau.)', answers: ['我们明天八点见面。', '明天八点我们见面。', '明天我们八点见面。'], hint: 'Giờ đứng trước động từ' },
        { q: '~~吃饭然后，我去图书馆。~~ (Sau khi ăn cơm, tôi đến thư viện.)', answers: ['吃饭以后，我去图书馆。', '我吃饭以后去图书馆。', '我先吃饭，然后去图书馆。', '吃饭后，我去图书馆。', '吃了饭以后，我去图书馆。'], hint: '"Sau khi" đứng sau cụm' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Nhật ký của Đại Vĩ',
      intro: 'Đại Vĩ tập viết nhật ký bằng tiếng Trung. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{十二|shí\'èr}{月|yuè}{十八|shíbā}{日|rì}，{星期五|xīngqīwǔ}，{晴天|qíngtiān}。{今天|jīntiān}{我|wǒ}{六|liù}{点|diǎn}{就|jiù}{起床|qǐchuáng}{了|le}。{我|wǒ}{换|huàn}{了|le}{衣服|yīfu}{就|jiù}{去|qù}{楼下|lóuxià}{跑步|pǎobù}。{安娜|Ānnà}{跟|gēn}{我|wǒ}{一起|yìqǐ}{跑|pǎo}。{她|tā}{能|néng}{跑|pǎo}{一|yí}{个|ge}{小时|xiǎoshí}，{我|wǒ}{跑|pǎo}{了|le}{二十|èrshí}{分钟|fēnzhōng}{就|jiù}{累|lèi}{了|le}。' },
        { label: 'B', text: '{上午|shàngwǔ}{我们|wǒmen}{有|yǒu}{汉语|Hànyǔ}{课|kè}。{李老师|Lǐ lǎoshī}{先|xiān}{听写|tīngxiě}{汉字|Hànzì}，{然后|ránhòu}{问|wèn}{我们|wǒmen}{课文|kèwén}。{我|wǒ}{回答|huídá}{了|le}{两|liǎng}{个|ge}{问题|wèntí}，{老师|lǎoshī}{说|shuō}：“{很|hěn}{好|hǎo}！”{我|wǒ}{真|zhēn}{高兴|gāoxìng}！' },
        { label: 'C', text: '{放学|fàngxué}{以后|yǐhòu}，{我|wǒ}{跟|gēn}{王明|Wáng Míng}{在|zài}{食堂|shítáng}{吃饭|chīfàn}。{我们|wǒmen}{一边|yìbiān}{吃|chī}{一边|yìbiān}{说|shuō}，{他|tā}{说|shuō}{英语|Yīngyǔ}，{我|wǒ}{说|shuō}{汉语|Hànyǔ}。{以前|yǐqián}{我|wǒ}{每天|měi tiān}{晚上|wǎnshang}{玩儿|wánr}{游戏|yóuxì}，{现在|xiànzài}{我|wǒ}{睡觉|shuìjiào}{以前|yǐqián}{写|xiě}{日记|rìjì}。{我|wǒ}{觉得|juéde}{现在|xiànzài}{很|hěn}{好|hǎo}。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b19-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('大伟跟谁一起跑步？', ['王明', '李老师', '安娜'], 2, 'Đoạn A: 安娜跟我一起跑.'),
        m('大伟跑了多长时间就累了？', ['二十分钟', '六分钟', '两个小时'], 0, 'Đoạn A: 跑了二十分钟就累了.'),
        m('上课的时候，李老师先做什么？', ['问课文', '听写汉字', '读日记'], 1, 'Đoạn B: 先听写汉字，然后问我们课文.'),
        m('吃饭的时候，大伟说什么语？', ['汉语', '英语', '越南语'], 0, 'Đoạn C: 他说英语，我说汉语.'),
        m('Câu nào **đúng** với bài đọc?', ['Tối nào Đại Vĩ cũng chơi game đến khuya.', 'Đại Vĩ chạy được lâu hơn Anna.', 'Bây giờ Đại Vĩ viết nhật ký trước khi ngủ.'], 2, 'Đoạn C: 现在我睡觉以前写日记. Chơi game là việc 以前.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 19',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 19', 'Sang Bài 20 (ôn tập và thi thử HSK 1). Gọi 📞 CuongMini kể một ngày của bạn trong một phút.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Ba anh em đứng sau" và bảng "Có 就 và không có 就".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② và ③, rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_19: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
