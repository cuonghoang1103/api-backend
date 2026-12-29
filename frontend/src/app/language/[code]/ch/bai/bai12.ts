/**
 * Bài 12 — HSK 1 · 学习和工作: nghề nghiệp, học và làm, 在 + nơi + V (đào sâu), 住在, 教/给 + người, câu hỏi A不A (khoá CH).
 *
 * Phạm vi: từ Bài 1–11 + 做, 学, 教, 住, 看, 上学, 上网, 准备, 觉得, 汉语, 课本, 本子, 班, 大学, 中学, 小学, 工人, 病人, 难, 累, 认真,
 * 有时候, 事, 非常. Từ ngoài HSK 1 ghi "(từ mở rộng)": 英语, 作业, 公司, 司机, 有意思, 每天.
 * Chưa dùng 会/喜欢/能/说/写 (Bài 13), 怎么样 (Bài 18), 了 việc đã xong (Bài 15), 一起 (Bài 17).
 *
 * Quy ước pinyin như Bài 0–11. 不 ở giữa mẫu A不A ghi thanh nhẹ (máng bu máng). 觉得 juéde / 睡觉 shuìjiào; 教 jiāo (dạy) / 教室 jiàoshì.
 *
 * Nhân vật như Bài 11. Sự thật mới chốt ở Bài 12:
 * - Mẹ Lan dạy tiếng Anh ở trường tiểu học; anh trai Lan làm ở công ty, sống ở nhà (Hà Nội); em gái học trung học.
 * - Bố Vương Minh làm ở trường đại học (dạy tiếng Anh). Vương Minh và Đại Vĩ dạy nhau tiếng Trung – tiếng Anh ở thư viện chiều thứ Tư, thứ Sáu.
 * - Lớp Lan có 20 học sinh nước ngoài. Chồng cô Lý làm ở công ty; con trai là sinh viên ở Thượng Hải; con gái học trung học.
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
  id: 'b12-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 学习和工作 — Nhà bạn làm nghề gì, dạy nhau ngoại ngữ, học có mệt không',
  goal: 'Hỏi và nói ai làm nghề gì, làm ở đâu, sống ở đâu, dạy ai môn gì; hỏi bằng mẫu "bận không bận" và nói cảm nhận về việc học.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 12 học gì',
      items: [
        'Hỏi nghề: **你哥哥做什么工作？ Nǐ gēge zuò shénme gōngzuò?** (Anh trai bạn làm nghề gì?) → **他在公司工作。 Tā zài gōngsī gōngzuò.** (Anh ấy làm ở công ty.)',
        '**在 + nơi + động từ** (đã gặp ở Bài 10) nay thêm 常常, 每天, 也, 都: **我常常在图书馆学习。 Wǒ chángcháng zài túshūguǎn xuéxí.**',
        'Sống ở đâu: **我住在宿舍。 Wǒ zhù zài sùshè.** Với 住, cụm 在 + nơi được đứng **sau** động từ.',
        'Dạy ai môn gì: **李老师教我们汉语。 Lǐ lǎoshī jiāo wǒmen Hànyǔ.** Người trước, môn sau, không cần từ nối.',
        'Câu hỏi kiểu mới, không cần 吗: **你忙不忙？ Nǐ máng bu máng?** (Bạn có bận không?)',
      ],
    },
    { t: 'h', text: 'Học xong Bài 12 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Trò chuyện ở quán ăn', 'Hỏi và kể người nhà làm nghề gì, làm ở đâu', '你爸爸妈妈做什么工作？'],
        ['2. Học cùng bạn trong thư viện', 'Nói ai dạy ai môn gì, rủ bạn đổi ngoại ngữ', '你教我英语，我教你汉语。'],
        ['3. Gặp cô giáo sau giờ học', 'Nói sống ở đâu, học có khó không, có mệt không', '我觉得汉语很有意思。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Vừa nghe vừa kẻ một bảng ba cột: **ai – làm gì – ở đâu**. Mỗi câu trong bài gần như điền vừa khít một hàng.',
    },
    { t: 'h', text: 'Tình huống 1 — Bà chủ quán hỏi chuyện nhà Lan' },
    {
      t: 'p',
      text: '**Bối cảnh.** Hai giờ chiều, quán vắng khách. Lan ăn xong ngồi lại uống trà. Bà chủ quán vốn quý Lan nên hỏi thăm gia đình cô ở Việt Nam.',
    },
    {
      t: 'dialogue',
      title: '你哥哥做什么工作？— Anh trai cháu làm nghề gì?',
      lines: [
        { who: '老板 Bà chủ quầy', role: 'c', text: '{兰兰|Lánlan}，{你|nǐ}{爸爸|bàba}{妈妈|māma}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Lánlan, nǐ bàba māma zuò shénme gōngzuò?', vi: 'Lan này, bố mẹ cháu làm nghề gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{爸爸|bàba}{是|shì}{医生|yīshēng}，{在|zài}{医院|yīyuàn}{工作|gōngzuò}。{我|wǒ}{妈妈|māma}{是|shì}{老师|lǎoshī}，{在|zài}{小学|xiǎoxué}{教|jiāo}{英语|Yīngyǔ}。', ro: 'Wǒ bàba shì yīshēng, zài yīyuàn gōngzuò. Wǒ māma shì lǎoshī, zài xiǎoxué jiāo Yīngyǔ.', vi: 'Bố cháu là bác sĩ, làm ở bệnh viện. Mẹ cháu là giáo viên, dạy tiếng Anh ở trường tiểu học ạ.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{真|zhēn}{好|hǎo}！{你|nǐ}{哥哥|gēge}{呢|ne}？{他|tā}{也|yě}{是|shì}{学生|xuésheng}{吗|ma}？', ro: 'Zhēn hǎo! Nǐ gēge ne? Tā yě shì xuésheng ma?', vi: 'Tốt quá! Còn anh trai cháu? Cũng là sinh viên à?' },
        { who: '兰兰 Lan', role: 'a', text: '{不|bú}{是|shì}，{他|tā}{工作|gōngzuò}{了|le}。{他|tā}{在|zài}{一|yí}{个|ge}{公司|gōngsī}{上班|shàngbān}，{非常|fēicháng}{忙|máng}。', ro: 'Bú shì, tā gōngzuò le. Tā zài yí ge gōngsī shàngbān, fēicháng máng.', vi: 'Không ạ, anh cháu đi làm rồi. Anh làm ở một công ty, bận lắm ạ.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{他|tā}{住|zhù}{在|zài}{哪儿|nǎr}？{住|zhù}{在|zài}{家|jiā}{里|li}{吗|ma}？', ro: 'Tā zhù zài nǎr? Zhù zài jiā li ma?', vi: 'Anh ấy sống ở đâu? Sống ở nhà à?' },
        { who: '兰兰 Lan', role: 'a', text: '{对|duì}，{他|tā}{住|zhù}{在|zài}{家|jiā}{里|li}。{每天|měi tiān}{开车|kāichē}{去|qù}{公司|gōngsī}。', ro: 'Duì, tā zhù zài jiā li. Měi tiān kāichē qù gōngsī.', vi: 'Vâng, anh sống ở nhà. Ngày nào cũng lái xe đến công ty ạ.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{你|nǐ}{妹妹|mèimei}{在|zài}{哪儿|nǎr}{上学|shàngxué}？', ro: 'Nǐ mèimei zài nǎr shàngxué?', vi: 'Em gái cháu học ở đâu?' },
        { who: '兰兰 Lan', role: 'a', text: '{她|tā}{在|zài}{中学|zhōngxué}{上学|shàngxué}。{她|tā}{学习|xuéxí}{很|hěn}{认真|rènzhēn}。{老板|lǎobǎn}，{您|nín}{忙|máng}{不|bu}{忙|máng}？', ro: 'Tā zài zhōngxué shàngxué. Tā xuéxí hěn rènzhēn. Lǎobǎn, nín máng bu máng?', vi: 'Em ấy học trường trung học. Em học chăm lắm. Bác ơi, bác có bận không?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{我|wǒ}{早上|zǎoshang}{很|hěn}{忙|máng}，{现在|xiànzài}{不|bù}{忙|máng}。{来|lái}，{喝|hē}{茶|chá}！', ro: 'Wǒ zǎoshang hěn máng, xiànzài bù máng. Lái, hē chá!', vi: 'Buổi sáng bác bận, giờ thì không. Nào, uống trà đi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**做什么工作？ Zuò shénme gōngzuò?** = làm nghề gì. 做 (làm) + 什么工作 (công việc gì).',
        'Trả lời nghề có hai cách: **是 + nghề** (是医生 shì yīshēng) hoặc **在 + nơi + 工作 / 上班** (在公司上班 zài gōngsī shàngbān). Nói cả hai càng rõ.',
        '**在小学教英语 zài xiǎoxué jiāo Yīngyǔ** = dạy tiếng Anh ở trường tiểu học. Nơi chốn vẫn đứng trước động từ, như Bài 10.',
        '**他工作了 tā gōngzuò le** = anh ấy đi làm rồi (không còn đi học). 了 báo tình hình đã đổi, học kỹ ở Bài 15.',
        '**住在家里 zhù zài jiā li** = sống ở nhà. Riêng 住 cho phép 在 + nơi đứng sau.',
        '**您忙不忙？ Nín máng bu máng?** = bác có bận không. Nói "bận – không – bận" là thành câu hỏi, bỏ 吗.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{哥哥|gēge}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ gēge zuò shénme gōngzuò?', vi: 'Anh trai bạn làm nghề gì?' },
        { en: '{我|wǒ}{妈妈|māma}{在|zài}{小学|xiǎoxué}{教|jiāo}{英语|Yīngyǔ}。', ro: 'Wǒ māma zài xiǎoxué jiāo Yīngyǔ.', vi: 'Mẹ tôi dạy tiếng Anh ở trường tiểu học.' },
        { en: '{他|tā}{在|zài}{公司|gōngsī}{上班|shàngbān}。', ro: 'Tā zài gōngsī shàngbān.', vi: 'Anh ấy làm ở công ty.' },
        { en: '{他|tā}{住|zhù}{在|zài}{家|jiā}{里|li}。', ro: 'Tā zhù zài jiā li.', vi: 'Anh ấy sống ở nhà.' },
        { en: '{您|nín}{忙|máng}{不|bu}{忙|máng}？', ro: 'Nín máng bu máng?', vi: 'Bác có bận không?' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Đổi tiếng Anh lấy tiếng Trung' },
    {
      t: 'p',
      text: '**Bối cảnh.** Vương Minh đang làm bài tập tiếng Anh ở thư viện thì gặp Đại Vĩ. Đại Vĩ là người Mỹ, đang vật lộn với bài tiếng Trung. Hai người nghĩ ra một cách học rất lợi.',
    },
    {
      t: 'dialogue',
      title: '你教我英语，好吗？— Bạn dạy mình tiếng Anh nhé?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{王明|Wáng Míng}，{你|nǐ}{在|zài}{这儿|zhèr}{做|zuò}{什么|shénme}？', ro: 'Wáng Míng, nǐ zài zhèr zuò shénme?', vi: 'Vương Minh, bạn làm gì ở đây thế?' },
        { who: '王明 Vương Minh', role: 'b', text: '{我|wǒ}{做|zuò}{英语|Yīngyǔ}{作业|zuòyè}。{英语|Yīngyǔ}{真|zhēn}{难|nán}！', ro: 'Wǒ zuò Yīngyǔ zuòyè. Yīngyǔ zhēn nán!', vi: 'Mình làm bài tập tiếng Anh. Tiếng Anh khó thật!' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{觉得|juéde}{英语|Yīngyǔ}{不|bù}{难|nán}，{汉语|Hànyǔ}{很|hěn}{难|nán}。', ro: 'Wǒ juéde Yīngyǔ bù nán, Hànyǔ hěn nán.', vi: 'Mình thấy tiếng Anh không khó, tiếng Trung mới khó.' },
        { who: '王明 Vương Minh', role: 'b', text: '{你|nǐ}{是|shì}{美国|Měiguó}{人|rén}！{你|nǐ}{教|jiāo}{我|wǒ}{英语|Yīngyǔ}，{我|wǒ}{教|jiāo}{你|nǐ}{汉语|Hànyǔ}，{好|hǎo}{不|bu}{好|hǎo}？', ro: 'Nǐ shì Měiguó rén! Nǐ jiāo wǒ Yīngyǔ, wǒ jiāo nǐ Hànyǔ, hǎo bu hǎo?', vi: 'Bạn là người Mỹ mà! Bạn dạy mình tiếng Anh, mình dạy bạn tiếng Trung, được không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{太|tài}{好|hǎo}{了|le}！{我们|wǒmen}{在|zài}{哪儿|nǎr}{学|xué}？', ro: 'Tài hǎo le! Wǒmen zài nǎr xué?', vi: 'Tuyệt quá! Bọn mình học ở đâu?' },
        { who: '王明 Vương Minh', role: 'b', text: '{在|zài}{图书馆|túshūguǎn}{学|xué}。{我|wǒ}{每天|měi tiān}{下午|xiàwǔ}{都|dōu}{在|zài}{这儿|zhèr}。{你|nǐ}{星期三|xīngqīsān}{有|yǒu}{没有|méiyǒu}{课|kè}？', ro: 'Zài túshūguǎn xué. Wǒ měi tiān xiàwǔ dōu zài zhèr. Nǐ xīngqīsān yǒu méiyǒu kè?', vi: 'Học ở thư viện. Chiều nào mình cũng ở đây. Thứ Tư bạn có tiết không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{上午|shàngwǔ}{有|yǒu}{课|kè}，{下午|xiàwǔ}{没有|méiyǒu}{课|kè}。', ro: 'Shàngwǔ yǒu kè, xiàwǔ méiyǒu kè.', vi: 'Buổi sáng có, buổi chiều không.' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}，{星期三|xīngqīsān}{下午|xiàwǔ}{两|liǎng}{点|diǎn}，{在|zài}{图书馆|túshūguǎn}{见|jiàn}。', ro: 'Hǎo, xīngqīsān xiàwǔ liǎng diǎn, zài túshūguǎn jiàn.', vi: 'Được, hai giờ chiều thứ Tư, gặp ở thư viện.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{好|hǎo}！{我|wǒ}{给|gěi}{你|nǐ}{一|yì}{本|běn}{英语|Yīngyǔ}{课本|kèběn}。', ro: 'Hǎo! Wǒ gěi nǐ yì běn Yīngyǔ kèběn.', vi: 'Được! Mình cho bạn một quyển sách tiếng Anh.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**你在这儿做什么？ Nǐ zài zhèr zuò shénme?** = bạn làm gì ở đây. 在这儿 đứng trước 做.',
        '**你教我英语 nǐ jiāo wǒ Yīngyǔ** = bạn dạy mình tiếng Anh. Sau 教 là **người**, rồi tới **môn**. Trật tự giống tiếng Việt.',
        '**我觉得英语不难 wǒ juéde Yīngyǔ bù nán** = mình thấy tiếng Anh không khó. 觉得 đọc **juéde**, còn chữ 觉 trong 睡觉 đọc **jiào**.',
        '**好不好？ Hǎo bu hǎo?** ở cuối câu = "được không?", dùng để đề nghị, cùng nghĩa 好吗？ Hǎo ma?',
        '**有没有课？ Yǒu méiyǒu kè?** Động từ 有 tạo câu hỏi bằng 有没有, không dùng 不.',
        '**每天下午都在这儿 měi tiān xiàwǔ dōu zài zhèr** = chiều nào cũng ở đây. Có 每天 thì sau thường có **都**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{在|zài}{这儿|zhèr}{做|zuò}{什么|shénme}？', ro: 'Nǐ zài zhèr zuò shénme?', vi: 'Bạn làm gì ở đây?' },
        { en: '{你|nǐ}{教|jiāo}{我|wǒ}{英语|Yīngyǔ}，{我|wǒ}{教|jiāo}{你|nǐ}{汉语|Hànyǔ}。', ro: 'Nǐ jiāo wǒ Yīngyǔ, wǒ jiāo nǐ Hànyǔ.', vi: 'Bạn dạy mình tiếng Anh, mình dạy bạn tiếng Trung.' },
        { en: '{我|wǒ}{觉得|juéde}{汉语|Hànyǔ}{很|hěn}{难|nán}。', ro: 'Wǒ juéde Hànyǔ hěn nán.', vi: 'Tôi thấy tiếng Trung khó.' },
        { en: '{我|wǒ}{每天|měi tiān}{都|dōu}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǒ měi tiān dōu zài túshūguǎn xuéxí.', vi: 'Ngày nào tôi cũng học ở thư viện.' },
        { en: '{你|nǐ}{星期三|xīngqīsān}{有|yǒu}{没有|méiyǒu}{课|kè}？', ro: 'Nǐ xīngqīsān yǒu méiyǒu kè?', vi: 'Thứ Tư bạn có tiết không?' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Cô Lý hỏi thăm việc học' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mười một rưỡi, hết tiết. Cô Lý gọi Lan và Anna lại hỏi hai em học có theo kịp không, vì thứ Năm này lớp có bài kiểm tra.',
    },
    {
      t: 'dialogue',
      title: '你们觉得汉语难不难？— Các em thấy tiếng Trung có khó không?',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{兰兰|Lánlan}，{安娜|Ānnà}，{你们|nǐmen}{觉得|juéde}{汉语|Hànyǔ}{难|nán}{不|bu}{难|nán}？', ro: 'Lánlan, Ānnà, nǐmen juéde Hànyǔ nán bu nán?', vi: 'Lan, Anna, các em thấy tiếng Trung có khó không?' },
        { who: '兰兰 Lan', role: 'a', text: '{老师|lǎoshī}，{我|wǒ}{觉得|juéde}{不|bú}{太|tài}{难|nán}，{非常|fēicháng}{有意思|yǒu yìsi}。', ro: 'Lǎoshī, wǒ juéde bú tài nán, fēicháng yǒu yìsi.', vi: 'Thưa cô, em thấy không khó lắm, rất thú vị ạ.' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{觉得|juéde}{很|hěn}{难|nán}。{作业|zuòyè}{很|hěn}{多|duō}，{我|wǒ}{每天|měi tiān}{都|dōu}{很|hěn}{累|lèi}。', ro: 'Wǒ juéde hěn nán. Zuòyè hěn duō, wǒ měi tiān dōu hěn lèi.', vi: 'Em thấy khó ạ. Bài tập nhiều, ngày nào em cũng mệt.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你们|nǐmen}{晚上|wǎnshang}{在|zài}{哪儿|nǎr}{做|zuò}{作业|zuòyè}？', ro: 'Nǐmen wǎnshang zài nǎr zuò zuòyè?', vi: 'Buổi tối các em làm bài tập ở đâu?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{有时候|yǒu shíhou}{在|zài}{图书馆|túshūguǎn}{做|zuò}，{有时候|yǒu shíhou}{在|zài}{宿舍|sùshè}{做|zuò}。{我|wǒ}{和|hé}{安娜|Ānnà}{都|dōu}{住|zhù}{在|zài}{宿舍|sùshè}。', ro: 'Wǒ yǒu shíhou zài túshūguǎn zuò, yǒu shíhou zài sùshè zuò. Wǒ hé Ānnà dōu zhù zài sùshè.', vi: 'Em có lúc làm ở thư viện, có lúc làm ở ký túc xá. Em và Anna đều sống ở ký túc xá ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{我们|wǒmen}{星期四|xīngqīsì}{考试|kǎoshì}，{你们|nǐmen}{知道|zhīdào}{不|bu}{知道|zhīdào}？', ro: 'Wǒmen xīngqīsì kǎoshì, nǐmen zhīdào bu zhīdào?', vi: 'Thứ Năm mình kiểm tra, các em biết chưa?' },
        { who: '安娜 Anna', role: 'c', text: '{知道|zhīdào}。{老师|lǎoshī}，{考试|kǎoshì}{难|nán}{不|bu}{难|nán}？', ro: 'Zhīdào. Lǎoshī, kǎoshì nán bu nán?', vi: 'Em biết ạ. Thưa cô, bài kiểm tra có khó không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不|bù}{难|nán}。{你们|nǐmen}{认真|rènzhēn}{准备|zhǔnbèi}，{先|xiān}{看|kàn}{课本|kèběn}，{再|zài}{做|zuò}{作业|zuòyè}。{有|yǒu}{事|shì}{来|lái}{我|wǒ}{这儿|zhèr}{问|wèn}。', ro: 'Bù nán. Nǐmen rènzhēn zhǔnbèi, xiān kàn kèběn, zài zuò zuòyè. Yǒu shì lái wǒ zhèr wèn.', vi: 'Không khó. Các em chuẩn bị cẩn thận, xem sách giáo khoa trước, rồi làm bài tập. Có việc gì thì đến chỗ cô hỏi.' },
        { who: '兰兰 Lan', role: 'a', text: '{好|hǎo}，{谢谢|xièxie}{老师|lǎoshī}！', ro: 'Hǎo, xièxie lǎoshī!', vi: 'Vâng, chúng em cảm ơn cô!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**觉得汉语难不难？ Juéde Hànyǔ nán bu nán?** Phần "tiếng Trung có khó không" đặt nguyên sau 觉得.',
        '**不太难 bú tài nán** = không khó lắm. 不太 + tính từ là cách nói giảm lịch sự, rất hay dùng.',
        '**有时候…，有时候… yǒu shíhou…, yǒu shíhou…** = có lúc…, có lúc…. Mỗi vế giữ khung 在 + nơi + động từ.',
        '**都住在宿舍 dōu zhù zài sùshè** = đều sống ở ký túc xá. 都 đứng trước 住.',
        '**先看课本，再做作业 xiān kàn kèběn, zài zuò zuòyè** ôn lại mẫu Bài 11.',
        '**有事 yǒu shì** = có việc. 你有事吗？ Nǐ yǒu shì ma? là câu hỏi "bạn có việc gì à?".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{觉得|juéde}{汉语|Hànyǔ}{难|nán}{不|bu}{难|nán}？', ro: 'Nǐ juéde Hànyǔ nán bu nán?', vi: 'Bạn thấy tiếng Trung có khó không?' },
        { en: '{我|wǒ}{觉得|juéde}{汉语|Hànyǔ}{很|hěn}{有意思|yǒu yìsi}。', ro: 'Wǒ juéde Hànyǔ hěn yǒu yìsi.', vi: 'Tôi thấy tiếng Trung thú vị.' },
        { en: '{我|wǒ}{有时候|yǒu shíhou}{在|zài}{宿舍|sùshè}{做|zuò}{作业|zuòyè}。', ro: 'Wǒ yǒu shíhou zài sùshè zuò zuòyè.', vi: 'Có lúc tôi làm bài tập ở ký túc xá.' },
        { en: '{我|wǒ}{和|hé}{安娜|Ānnà}{都|dōu}{住|zhù}{在|zài}{宿舍|sùshè}。', ro: 'Wǒ hé Ānnà dōu zhù zài sùshè.', vi: 'Tôi và Anna đều sống ở ký túc xá.' },
        { en: '{你们|nǐmen}{认真|rènzhēn}{准备|zhǔnbèi}{考试|kǎoshì}。', ro: 'Nǐmen rènzhēn zhǔnbèi kǎoshì.', vi: 'Các em chuẩn bị thi cẩn thận nhé.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: hỏi chuyện học hành, công việc' },
    {
      t: 'p',
      text: 'Người Trung Quốc lớn tuổi hỏi thăm rất thẳng: bố mẹ làm nghề gì, sống ở đâu, có khi hỏi cả lương. Với họ đó là cách tỏ ra quan tâm. Không muốn trả lời kỹ thì bạn nói chung chung: 他在公司工作。 Tā zài gōngsī gōngzuò. Vậy là đủ lịch sự.',
    },
    {
      t: 'p',
      text: 'Bậc học ở Trung Quốc: **小学** xiǎoxué (6 năm), **中学** zhōngxué (cấp hai và cấp ba, mỗi cấp 3 năm), **大学** dàxué (thường 4 năm). Chữ 大学 mang âm Hán Việt ĐẠI HỌC, 中学 là TRUNG HỌC, 小学 là TIỂU HỌC. Người Việt gần như không phải học thuộc.',
    },
    {
      t: 'table',
      caption: 'Nói ai làm nghề gì, ở đâu',
      head: ['Nghề', 'Tiếng Trung', 'Nơi làm', 'Câu mẫu'],
      rows: [
        ['bác sĩ', '医生 yīshēng', '医院', '她是医生，在医院工作。'],
        ['giáo viên', '老师 lǎoshī', '学校, 小学, 大学', '他在大学教汉语。'],
        ['công nhân', '工人 gōngrén', '(nhà máy)', '我爸爸是工人。'],
        ['tài xế', '司机 sījī', '(trên xe)', '他是出租车司机。'],
        ['người làm công ty', '在公司工作的人', '公司', '我姐姐在公司上班。'],
      ],
    },
    {
      t: 'note',
      title: 'Nói chuyện học và làm nên biết',
      items: [
        'Hỏi nghề lịch sự: 您做什么工作？ Nín zuò shénme gōngzuò? Hỏi nơi làm: 您在哪儿工作？ Nín zài nǎr gōngzuò?',
        'Khen người khác học giỏi, làm chăm: 你学习真认真！ Nǐ xuéxí zhēn rènzhēn! Người được khen thường cười và nói 谢谢 hoặc 哪里，哪里 (Bài 10).',
        'Chào người đang làm việc mệt: 你累不累？ Nǐ lèi bu lèi? Một câu hỏi thăm ngắn, rất tự nhiên giữa bạn bè.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b12-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 12 — 30 từ mới + 8 từ ôn: học, dạy, nghề nghiệp, cảm nhận',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để nói về việc học, công việc và cảm nhận của mình.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Chữ 学** (HỌC) ghép ra cả nhóm: 学, 上学, 小学, 中学, 大学 (学习, 学校, 学生 đã biết).',
        '**Hai chữ có hai cách đọc**: **觉** đọc jué trong 觉得, đọc jiào trong 睡觉. **教** đọc jiāo khi là động từ "dạy", đọc jiào trong 教室.',
        '**做 zuò ≠ 坐 zuò**: cùng âm, khác chữ. 做 là làm, 坐 là ngồi.',
        'Âm Hán Việt giúp nhớ: 公司 CÔNG TY · 工人 CÔNG NHÂN · 认真 NHẬN CHÂN · 准备 CHUẨN BỊ · 非常 PHI THƯỜNG · 汉语 HÁN NGỮ · 难 NAN.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Học, dạy, làm, sống (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{做|zuò}', pos: 'động từ', ipa: 'zuò', vi: 'làm', ex: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', exRo: 'Nǐ zuò shénme gōngzuò?', exVi: 'Bạn làm nghề gì?', more: 'Hán Việt: TỐ. Đi với 作业, 工作, 什么. Nấu cơm cũng là 做饭.' },
        { w: '{学|xué}', pos: 'động từ', ipa: 'xué', vi: 'học (môn gì)', ex: '{我|wǒ}{学|xué}{汉语|Hànyǔ}。', exRo: 'Wǒ xué Hànyǔ.', exVi: 'Tôi học tiếng Trung.', more: 'Hán Việt: **HỌC**. 学 + tên môn. 学习 trang trọng hơn và hay đứng một mình: 我去学习。 Wǒ qù xuéxí.' },
        { w: '{教|jiāo}', pos: 'động từ', ipa: 'jiāo', vi: 'dạy', ex: '{李老师|Lǐ lǎoshī}{教|jiāo}{我们|wǒmen}{汉语|Hànyǔ}。', exRo: 'Lǐ lǎoshī jiāo wǒmen Hànyǔ.', exVi: 'Cô Lý dạy chúng tôi tiếng Trung.', more: 'Hán Việt: GIÁO. Động từ đọc **jiāo** (thanh 1). Trong 教室 đọc jiào.' },
        { w: '{住|zhù}', pos: 'động từ', ipa: 'zhù', vi: 'sống, ở', ex: '{我|wǒ}{住|zhù}{在|zài}{宿舍|sùshè}。', exRo: 'Wǒ zhù zài sùshè.', exVi: 'Tôi sống ở ký túc xá.', more: 'Hán Việt: TRÚ (cư trú). Hỏi: 你住在哪儿？ Nǐ zhù zài nǎr?' },
        { w: '{看|kàn}', pos: 'động từ', ipa: 'kàn', vi: 'xem, nhìn, đọc (sách)', ex: '{她|tā}{在|zài}{房间|fángjiān}{里|li}{看|kàn}{书|shū}。', exRo: 'Tā zài fángjiān li kàn shū.', exVi: 'Cô ấy đọc sách trong phòng.', more: 'Hán Việt: KHÁN (khán giả). Gặp trong 好看.' },
        { w: '{上学|shàngxué}', pos: 'động từ', ipa: 'shàngxué', vi: 'đi học', ex: '{我|wǒ}{妹妹|mèimei}{每天|měi tiān}{骑|qí}{自行车|zìxíngchē}{去|qù}{上学|shàngxué}。', exRo: 'Wǒ mèimei měi tiān qí zìxíngchē qù shàngxué.', exVi: 'Em gái tôi ngày nào cũng đi xe đạp đi học.', more: 'Đi học nói chung. 上课 là vào **tiết học**.' },
        { w: '{上网|shàngwǎng}', pos: 'động từ', ipa: 'shàngwǎng', vi: 'lên mạng', ex: '{他|tā}{晚上|wǎnshang}{在|zài}{宿舍|sùshè}{上网|shàngwǎng}。', exRo: 'Tā wǎnshang zài sùshè shàngwǎng.', exVi: 'Buổi tối anh ấy lên mạng ở ký túc xá.', more: '上 (lên) + 网 VÕNG (lưới, mạng). Giống hệt "lên mạng".' },
        { w: '{准备|zhǔnbèi}', pos: 'động từ', ipa: 'zhǔnbèi', vi: 'chuẩn bị', ex: '{我们|wǒmen}{准备|zhǔnbèi}{考试|kǎoshì}。', exRo: 'Wǒmen zhǔnbèi kǎoshì.', exVi: 'Chúng tôi chuẩn bị thi.', more: 'Hán Việt: **CHUẨN BỊ**.' },
        { w: '{觉得|juéde}', pos: 'động từ', ipa: 'juéde', vi: 'thấy, cảm thấy (là)', ex: '{我|wǒ}{觉得|juéde}{这|zhè}{本|běn}{书|shū}{很|hěn}{好看|hǎokàn}。', exRo: 'Wǒ juéde zhè běn shū hěn hǎokàn.', exVi: 'Tôi thấy quyển sách này hay.', more: 'Đọc **juéde**, chữ 得 nhẹ. Sau 觉得 là cả một câu.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Môn học và đồ dùng học tập (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{汉语|Hànyǔ}', pos: 'danh từ', ipa: 'Hànyǔ', vi: 'tiếng Trung, tiếng Hán', ex: '{汉语|Hànyǔ}{不|bù}{难|nán}。', exRo: 'Hànyǔ bù nán.', exVi: 'Tiếng Trung không khó.', more: 'Hán Việt: **HÁN NGỮ**. Cũng gọi là 中文 Zhōngwén.' },
        { w: '{英语|Yīngyǔ}', pos: 'danh từ', ipa: 'Yīngyǔ', vi: 'tiếng Anh (từ mở rộng)', ex: '{我|wǒ}{姐姐|jiějie}{在|zài}{中学|zhōngxué}{教|jiāo}{英语|Yīngyǔ}。', exRo: 'Wǒ jiějie zài zhōngxué jiāo Yīngyǔ.', exVi: 'Chị tôi dạy tiếng Anh ở trường trung học.', more: 'Hán Việt: ANH NGỮ. Tên tiếng = tên nước + 语: tiếng Việt là 越南语.' },
        { w: '{作业|zuòyè}', pos: 'danh từ', ipa: 'zuòyè', vi: 'bài tập về nhà (từ mở rộng)', ex: '{今天|jīntiān}{的|de}{作业|zuòyè}{很|hěn}{多|duō}。', exRo: 'Jīntiān de zuòyè hěn duō.', exVi: 'Bài tập hôm nay nhiều.', more: 'Hán Việt: TÁC NGHIỆP. Làm bài tập: **做作业**.' },
        { w: '{课本|kèběn}', pos: 'danh từ', ipa: 'kèběn', vi: 'sách giáo khoa', ex: '{你|nǐ}{的|de}{汉语|Hànyǔ}{课本|kèběn}{在|zài}{哪儿|nǎr}？', exRo: 'Nǐ de Hànyǔ kèběn zài nǎr?', exVi: 'Sách tiếng Trung của bạn ở đâu?', more: '课 (bài học) + 本. Đếm bằng 本: 一本课本 yì běn kèběn.' },
        { w: '{本子|běnzi}', pos: 'danh từ', ipa: 'běnzi', vi: 'quyển vở', ex: '{我|wǒ}{买|mǎi}{两|liǎng}{个|ge}{本子|běnzi}。', exRo: 'Wǒ mǎi liǎng ge běnzi.', exVi: 'Tôi mua hai quyển vở.', more: '本 là lượng từ của sách; 本子 là danh từ "vở". Đếm vở thường dùng 个 hoặc 本.' },
        { w: '{班|bān}', pos: 'danh từ', ipa: 'bān', vi: 'lớp', ex: '{我们|wǒmen}{班|bān}{有|yǒu}{二十|èrshí}{个|ge}{学生|xuésheng}。', exRo: 'Wǒmen bān yǒu èrshí ge xuésheng.', exVi: 'Lớp chúng tôi có 20 học sinh.', more: 'Hán Việt: BAN. "Lớp chúng tôi" là 我们班, không cần 的.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Nơi học, nơi làm, nghề nghiệp (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{大学|dàxué}', pos: 'danh từ', ipa: 'dàxué', vi: 'trường đại học', ex: '{兰兰|Lánlan}{在|zài}{大学|dàxué}{学|xué}{汉语|Hànyǔ}。', exRo: 'Lánlan zài dàxué xué Hànyǔ.', exVi: 'Lan học tiếng Trung ở trường đại học.', more: 'Hán Việt: **ĐẠI HỌC**.' },
        { w: '{中学|zhōngxué}', pos: 'danh từ', ipa: 'zhōngxué', vi: 'trường trung học', ex: '{他|tā}{妹妹|mèimei}{在|zài}{中学|zhōngxué}{上学|shàngxué}。', exRo: 'Tā mèimei zài zhōngxué shàngxué.', exVi: 'Em gái anh ấy học trường trung học.', more: 'Hán Việt: **TRUNG HỌC** (cấp hai và cấp ba).' },
        { w: '{小学|xiǎoxué}', pos: 'danh từ', ipa: 'xiǎoxué', vi: 'trường tiểu học', ex: '{我|wǒ}{妈妈|māma}{在|zài}{小学|xiǎoxué}{工作|gōngzuò}。', exRo: 'Wǒ māma zài xiǎoxué gōngzuò.', exVi: 'Mẹ tôi làm việc ở trường tiểu học.', more: 'Hán Việt: **TIỂU HỌC**.' },
        { w: '{公司|gōngsī}', pos: 'danh từ', ipa: 'gōngsī', vi: 'công ty (từ mở rộng)', ex: '{我|wǒ}{哥哥|gēge}{在|zài}{公司|gōngsī}{上班|shàngbān}。', exRo: 'Wǒ gēge zài gōngsī shàngbān.', exVi: 'Anh trai tôi làm ở công ty.', more: 'Hán Việt: CÔNG TI. "Công ty" của ta chính là từ này.' },
        { w: '{工人|gōngrén}', pos: 'danh từ', ipa: 'gōngrén', vi: 'công nhân', ex: '{他|tā}{爸爸|bàba}{是|shì}{工人|gōngrén}。', exRo: 'Tā bàba shì gōngrén.', exVi: 'Bố anh ấy là công nhân.', more: 'Hán Việt: **CÔNG NHÂN**.' },
        { w: '{司机|sījī}', pos: 'danh từ', ipa: 'sījī', vi: 'tài xế, lái xe (từ mở rộng)', ex: '{司机|sījī}，{我|wǒ}{去|qù}{机场|jīchǎng}。', exRo: 'Sījī, wǒ qù jīchǎng.', exVi: 'Bác tài ơi, cho tôi ra sân bay.', more: 'Hán Việt: TƯ CƠ. Người làm nghề lái xe; hành động lái là 开车.' },
        { w: '{病人|bìngrén}', pos: 'danh từ', ipa: 'bìngrén', vi: 'bệnh nhân', ex: '{医院|yīyuàn}{里|li}{有|yǒu}{很|hěn}{多|duō}{病人|bìngrén}。', exRo: 'Yīyuàn li yǒu hěn duō bìngrén.', exVi: 'Trong bệnh viện có nhiều bệnh nhân.', more: 'Hán Việt từng chữ: BỆNH NHÂN.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Cảm nhận và mức thường xuyên (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{难|nán}', pos: 'tính từ', ipa: 'nán', vi: 'khó', ex: '{这|zhè}{个|ge}{作业|zuòyè}{很|hěn}{难|nán}。', exRo: 'Zhè ge zuòyè hěn nán.', exVi: 'Bài tập này khó.', more: 'Hán Việt: **NAN** (nan giải).' },
        { w: '{累|lèi}', pos: 'tính từ', ipa: 'lèi', vi: 'mệt', ex: '{我|wǒ}{今天|jīntiān}{很|hěn}{累|lèi}。', exRo: 'Wǒ jīntiān hěn lèi.', exVi: 'Hôm nay tôi mệt.', more: 'Trên là 田 (ruộng), dưới là 糸 (sợi tơ). Làm ruộng dệt vải thì **mệt**.' },
        { w: '{有意思|yǒu yìsi}', pos: 'cụm tính từ', ipa: 'yǒu yìsi', vi: 'thú vị, hay (từ mở rộng)', ex: '{这|zhè}{本|běn}{书|shū}{很|hěn}{有意思|yǒu yìsi}。', exRo: 'Zhè běn shū hěn yǒu yìsi.', exVi: 'Quyển sách này thú vị.', more: '意思 = Ý TỨ. Phủ định là **没有意思** hoặc 没意思 (chán).' },
        { w: '{认真|rènzhēn}', pos: 'tính từ', ipa: 'rènzhēn', vi: 'chăm chỉ, nghiêm túc, cẩn thận', ex: '{她|tā}{学习|xuéxí}{很|hěn}{认真|rènzhēn}。', exRo: 'Tā xuéxí hěn rènzhēn.', exVi: 'Cô ấy học chăm.', more: 'Hán Việt: NHẬN CHÂN. Đứng trước động từ: 认真准备 rènzhēn zhǔnbèi.' },
        { w: '{每天|měi tiān}', pos: 'danh từ thời gian', ipa: 'měi tiān', vi: 'mỗi ngày, ngày nào cũng (từ mở rộng)', ex: '{我|wǒ}{每天|měi tiān}{都|dōu}{学|xué}{汉语|Hànyǔ}。', exRo: 'Wǒ měi tiān dōu xué Hànyǔ.', exVi: 'Ngày nào tôi cũng học tiếng Trung.', more: '每 MỖI + 天. Theo sau thường có 都.' },
        { w: '{有时候|yǒu shíhou}', pos: 'phó từ', ipa: 'yǒu shíhou', vi: 'có lúc, thỉnh thoảng', ex: '{我|wǒ}{有时候|yǒu shíhou}{走路|zǒulù}{去|qù}{学校|xuéxiào}。', exRo: 'Wǒ yǒu shíhou zǒulù qù xuéxiào.', exVi: 'Có lúc tôi đi bộ đến trường.', more: '有 + 时候 (lúc). Dùng cặp: 有时候…，有时候….' },
        { w: '{事|shì}', pos: 'danh từ', ipa: 'shì', vi: 'việc, chuyện', ex: '{我|wǒ}{今天|jīntiān}{有|yǒu}{事|shì}，{不|bú}{去|qù}{图书馆|túshūguǎn}。', exRo: 'Wǒ jīntiān yǒu shì, bú qù túshūguǎn.', exVi: 'Hôm nay tôi có việc, không đến thư viện.', more: 'Hán Việt: SỰ. Lượng từ là 件: 一件事 yí jiàn shì.' },
        { w: '{非常|fēicháng}', pos: 'phó từ', ipa: 'fēicháng', vi: 'rất, vô cùng', ex: '{他|tā}{工作|gōngzuò}{非常|fēicháng}{忙|máng}。', exRo: 'Tā gōngzuò fēicháng máng.', exVi: 'Anh ấy làm việc bận vô cùng.', more: 'Hán Việt: PHI THƯỜNG. Mạnh hơn 很.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Trong bài này chúng là khung để gắn từ mới vào.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{工作|gōngzuò}', pos: 'động từ; danh từ', ipa: 'gōngzuò', vi: 'làm việc; công việc', ex: '{我|wǒ}{的|de}{工作|gōngzuò}{很|hěn}{有意思|yǒu yìsi}。', exRo: 'Wǒ de gōngzuò hěn yǒu yìsi.', exVi: 'Công việc của tôi thú vị.', more: 'Ôn Bài 7. Vừa là động từ, vừa là danh từ.' },
        { w: '{在|zài}', pos: 'giới từ', ipa: 'zài', vi: 'ở, tại', ex: '{他|tā}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', exRo: 'Tā zài yīyuàn gōngzuò.', exVi: 'Anh ấy làm việc ở bệnh viện.', more: 'Ôn Bài 10. 在 + nơi + động từ.' },
        { w: '{学习|xuéxí}', pos: 'động từ', ipa: 'xuéxí', vi: 'học, học tập', ex: '{我们|wǒmen}{在|zài}{教室|jiàoshì}{学习|xuéxí}。', exRo: 'Wǒmen zài jiàoshì xuéxí.', exVi: 'Chúng tôi học ở phòng học.', more: 'Ôn Bài 7. Thêm môn cũng được: 学习汉语.' },
        { w: '{上班|shàngbān}', pos: 'động từ', ipa: 'shàngbān', vi: 'đi làm', ex: '{我|wǒ}{哥哥|gēge}{八|bā}{点|diǎn}{上班|shàngbān}。', exRo: 'Wǒ gēge bā diǎn shàngbān.', exVi: 'Anh trai tôi tám giờ vào làm.', more: 'Ôn Bài 7. 上班 đi làm ↔ 上学 đi học.' },
        { w: '{忙|máng}', pos: 'tính từ', ipa: 'máng', vi: 'bận', ex: '{你|nǐ}{忙|máng}{不|bu}{忙|máng}？', exRo: 'Nǐ máng bu máng?', exVi: 'Bạn có bận không?', more: 'Ôn Bài 1.' },
        { w: '{常常|chángcháng}', pos: 'phó từ', ipa: 'chángcháng', vi: 'thường', ex: '{我|wǒ}{常常|chángcháng}{在|zài}{图书馆|túshūguǎn}{看|kàn}{书|shū}。', exRo: 'Wǒ chángcháng zài túshūguǎn kàn shū.', exVi: 'Tôi thường đọc sách ở thư viện.', more: 'Ôn Bài 7. Đứng trước 在 + nơi.' },
        { w: '{考试|kǎoshì}', pos: 'động từ; danh từ', ipa: 'kǎoshì', vi: 'thi; kỳ thi', ex: '{明天|míngtiān}{的|de}{考试|kǎoshì}{不|bù}{难|nán}。', exRo: 'Míngtiān de kǎoshì bù nán.', exVi: 'Bài thi ngày mai không khó.', more: 'Ôn Bài 6.' },
        { w: '{给|gěi}', pos: 'động từ', ipa: 'gěi', vi: 'cho, đưa', ex: '{老师|lǎoshī}{给|gěi}{我们|wǒmen}{很|hěn}{多|duō}{作业|zuòyè}。', exRo: 'Lǎoshī gěi wǒmen hěn duō zuòyè.', exVi: 'Cô giáo cho chúng tôi nhiều bài tập.', more: 'Ôn Bài 8. 给 + người + đồ, cùng khung với 教 + người + môn.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 12 người Việt hay nhầm',
      items: [
        '**做 ≠ 坐**: 做作业 zuò zuòyè là làm bài tập, 坐车 zuò chē là đi xe. Cùng đọc zuò, viết khác hẳn.',
        '**上课 ≠ 上学 ≠ 学习**: 上课 vào tiết, 上学 đi học (là học sinh), 学习 là việc học, tự học.',
        '**本 ≠ 本子 ≠ 课本**: 本 để đếm sách, 本子 là vở, 课本 là sách giáo khoa.',
        '**觉得 ≠ 想**: "tôi nghĩ/thấy là nó hay" dùng 觉得. 想 + động từ nghĩa là **muốn** (Bài 9).',
        '**工作 ≠ 工人**: 工作 là làm việc, công việc; 工人 là công nhân.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về học và làm',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你做什么工作？', '我是老师。', 'Bạn làm nghề gì? — Tôi là giáo viên.'],
        ['你在哪儿工作？', '我在公司工作。', 'Bạn làm ở đâu? — Tôi làm ở công ty.'],
        ['你住在哪儿？', '我住在宿舍。', 'Bạn sống ở đâu? — Tôi sống ở ký túc xá.'],
        ['谁教你们汉语？', '李老师教我们。', 'Ai dạy các bạn tiếng Trung? — Cô Lý dạy.'],
        ['你累不累？', '我不累。', 'Bạn có mệt không? — Tôi không mệt.'],
        ['你觉得汉语难不难？', '我觉得不难。', 'Bạn thấy tiếng Trung có khó không? — Tôi thấy không khó.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b12-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 12',
      items: [
        m('{教|jiāo} trong câu {她|tā}{教|jiāo}{我们|wǒmen}{汉语|Hànyǔ} nghĩa là gì?', ['học', 'gọi', 'dạy', 'hỏi'], 2, '教 jiāo = dạy. Học là 学, gọi là 叫 jiào, hỏi là 问.'),
        m('{觉得|juéde} đọc thế nào?', ['juéde', 'jiàode', 'juéděi', 'xuéde'], 0, 'Trong 觉得, chữ 觉 đọc jué, 得 đọc nhẹ. Cách đọc jiào chỉ dùng trong 睡觉.'),
        m('{作业|zuòyè} là gì?', ['công việc ở công ty', 'sách giáo khoa', 'kỳ thi cuối năm', 'bài tập về nhà'], 3, '作业 = bài tập. Công việc là 工作, sách giáo khoa là 课本, kỳ thi là 考试.'),
        m('Trái nghĩa với "chán" trong tiếng Trung là:', ['没有意思', '有意思', '不好看', '很累'], 1, '有意思 = thú vị. 没有意思 chính là "chán"; 不好看 là không đẹp, không hay; 很累 là mệt.'),
        m('Em gái 15 tuổi của Lan học ở đâu?', ['大学', '中学', '公司', '医院'], 1, '15 tuổi học 中学 (trung học). 大学 là đại học, 公司 là công ty, 医院 là bệnh viện.'),
        m('{每天|měi tiān} thường đi với từ nào phía sau?', ['吗', '个', '了', '都'], 3, '每天都… = ngày nào cũng…. 个 là lượng từ; 吗 đứng cuối câu hỏi.'),
        m('{工人|gōngrén} là ai?', ['công nhân', 'nhân viên công ty', 'tài xế', 'bệnh nhân'], 0, '工人 (công nhân). Tài xế là 司机, bệnh nhân là 病人.'),
        m('Muốn nói "lên mạng", dùng từ nào?', ['上学', '上班', '上网', '上车'], 2, '上网 = lên mạng. 上学 đi học, 上班 đi làm, 上车 lên xe.'),
        m('{累|lèi} nghĩa là gì?', ['bận', 'khó', 'đói', 'mệt'], 3, '累 lèi = mệt. Bận là 忙, khó là 难, đói là 饿.'),
        m('Điền từ: {我|wǒ}（　）{在|zài}{宿舍|sùshè}，{她|tā}{也|yě}（　）{在|zài}{宿舍|sùshè}。 (sống)', ['做', '坐', '住', '走'], 2, '住在 = sống ở. 做 là làm, 坐 là ngồi, 走 là đi.'),
        m('"Có lúc tôi học ở nhà" bắt đầu thế nào?', ['什么时候我…', '有时候我…', '每天我…', '现在我…'], 1, '有时候 = có lúc. 什么时候 là câu hỏi "khi nào", 每天 là mỗi ngày, 现在 là bây giờ.'),
        m('{准备|zhǔnbèi}{考试|kǎoshì} nghĩa là gì?', ['chuẩn bị thi', 'đang thi', 'thi xong', 'không thi'], 0, '准备 = chuẩn bị. Câu không nói việc thi đã diễn ra.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b12-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 12 — 做什么工作, 在 + nơi + V (đào sâu), 住在, 教/给 + người, câu hỏi A不A',
  goal: 'Hỏi và nói nghề nghiệp, đặt đúng chỗ các từ 常常, 每天, 也, 都, 不 trong câu có nơi chốn, nói dạy ai môn gì, và hỏi bằng mẫu "khó không khó".',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 做什么工作？**: hỏi nghề. Đáp: **是 + nghề** hoặc **在 + nơi + 工作**.',
        '**② S + 常常/每天都/也/都/不 + 在 + nơi + V + O**: các từ nhỏ đứng **trước 在**.',
        '**③ S + 住在 + nơi**: riêng 住 cho phép nơi chốn đứng sau.',
        '**④ S + 教 / 给 + người + môn / đồ**: **她教我汉语。 Tā jiāo wǒ Hànyǔ.**',
        '**⑤ A不A**: **难不难？ Nán bu nán?** · **有没有课？ Yǒu méiyǒu kè?** Câu hỏi có/không, bỏ 吗.',
      ],
    },
    { t: 'h', text: '① 做什么工作: hỏi và nói nghề' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 做什么工作？',
          vi: 'Làm nghề gì',
          examples: [
            { en: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ zuò shénme gōngzuò?', vi: 'Bạn làm nghề gì?' },
            { en: '{你|nǐ}{爸爸|bàba}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ bàba zuò shénme gōngzuò?', vi: 'Bố bạn làm nghề gì?' },
            { en: '{她|tā}{姐姐|jiějie}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Tā jiějie zuò shénme gōngzuò?', vi: 'Chị cô ấy làm nghề gì?' },
            { en: '{您|nín}{儿子|érzi}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nín érzi zuò shénme gōngzuò?', vi: 'Con trai ông (bà) làm nghề gì?' },
          ],
        },
        {
          formula: 'S + 是 + nghề。 / S + 在 + nơi + 工作。',
          vi: 'Hai cách trả lời',
          examples: [
            { en: '{我|wǒ}{妈妈|māma}{是|shì}{老师|lǎoshī}。', ro: 'Wǒ māma shì lǎoshī.', vi: 'Mẹ tôi là giáo viên.' },
            { en: '{我|wǒ}{哥哥|gēge}{在|zài}{公司|gōngsī}{工作|gōngzuò}。', ro: 'Wǒ gēge zài gōngsī gōngzuò.', vi: 'Anh trai tôi làm việc ở công ty.' },
            { en: '{他|tā}{爸爸|bàba}{是|shì}{出租车|chūzūchē}{司机|sījī}。', ro: 'Tā bàba shì chūzūchē sījī.', vi: 'Bố anh ấy là tài xế taxi.' },
            { en: '{王明|Wáng Míng}{的|de}{爸爸|bàba}{在|zài}{大学|dàxué}{教|jiāo}{英语|Yīngyǔ}。', ro: 'Wáng Míng de bàba zài dàxué jiāo Yīngyǔ.', vi: 'Bố Vương Minh dạy tiếng Anh ở trường đại học.' },
          ],
        },
        {
          formula: 'S + 在 + (nơi) + 做什么？',
          vi: 'Đang ở đó làm gì. Khác với hỏi nghề',
          examples: [
            { en: '{你|nǐ}{在|zài}{这儿|zhèr}{做|zuò}{什么|shénme}？', ro: 'Nǐ zài zhèr zuò shénme?', vi: 'Bạn làm gì ở đây?' },
            { en: '{他|tā}{在|zài}{图书馆|túshūguǎn}{做|zuò}{什么|shénme}？', ro: 'Tā zài túshūguǎn zuò shénme?', vi: 'Anh ấy làm gì ở thư viện?' },
            { en: '{你们|nǐmen}{晚上|wǎnshang}{在|zài}{宿舍|sùshè}{做|zuò}{什么|shénme}？', ro: 'Nǐmen wǎnshang zài sùshè zuò shénme?', vi: 'Buổi tối các bạn làm gì ở ký túc xá?' },
            { en: '{你|nǐ}{星期天|xīngqītiān}{做|zuò}{什么|shénme}？', ro: 'Nǐ xīngqītiān zuò shénme?', vi: 'Chủ nhật bạn làm gì?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**做什么** là "làm gì", dùng cho mọi việc. Thêm **工作** thì câu hỏi hẹp lại thành "làm nghề gì". Khi trả lời, người Trung Quốc thường nói một trong hai ý (nghề hoặc nơi làm), hoặc nối cả hai: 她是医生，在医院工作。 Tā shì yīshēng, zài yīyuàn gōngzuò. Cẩn thận với chữ **工作**: trong 做什么工作 nó là danh từ "công việc", trong 在公司工作 nó là động từ "làm việc".',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你妈妈做什么工作？ Nǐ māma zuò shénme gōngzuò?', '她是老师。 Tā shì lǎoshī.', '她不工作，她在家。 Tā bù gōngzuò, tā zài jiā.'],
        ['他是医生吗？ Tā shì yīshēng ma?', '对，他是医生。 Duì, tā shì yīshēng.', '他不是医生，他是司机。 Tā bú shì yīshēng, tā shì sījī.'],
        ['你哥哥在哪儿工作？ Nǐ gēge zài nǎr gōngzuò?', '他在公司工作。 Tā zài gōngsī gōngzuò.', '他不工作，他是大学生。 Tā bù gōngzuò, tā shì dàxuéshēng.'],
        ['你晚上做什么？ Nǐ wǎnshang zuò shénme?', '我做作业。 Wǒ zuò zuòyè.', '我晚上没有事。 Wǒ wǎnshang méiyǒu shì.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 是 + nghề，在 + nơi + V',
      head: ['Chủ ngữ', 'Nghề', '在 + nơi', 'Động từ', 'Câu hoàn chỉnh'],
      rows: [
        ['我爸爸', '医生', '在医院', '工作', '我爸爸是医生，在医院工作。 Wǒ bàba shì yīshēng, zài yīyuàn gōngzuò.'],
        ['她', '老师', '在小学', '教英语', '她是老师，在小学教英语。 Tā shì lǎoshī, zài xiǎoxué jiāo Yīngyǔ.'],
        ['大伟', '学生', '在大学', '学汉语', '大伟是学生，在大学学汉语。 Dàwěi shì xuésheng, zài dàxué xué Hànyǔ.'],
        ['他姐姐', '老师', '在中学', '工作', '他姐姐是老师，在中学工作。 Tā jiějie shì lǎoshī, zài zhōngxué gōngzuò.'],
        ['她先生', '工人', '在上海', '工作', '她先生是工人，在上海工作。 Tā xiānsheng shì gōngrén, zài Shànghǎi gōngzuò.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 什么 cuối câu: ~~你做工作什么？~~ → **你做什么工作？** 什么 đứng trước danh từ 工作.',
        'Trả lời nghề bằng 做 một mình: ~~我做医生~~ khi giới thiệu nghề hiện tại nên nói **我是医生**.',
        'Dùng 作 thay 做 khi viết: 工**作** nhưng **做**作业. Hai chữ cùng đọc zuò.',
      ],
    },
    { t: 'rule', formula: 'S + 做什么工作？ → S + 是 + nghề · S + 在 + nơi + 工作', vi: '什么 đứng trước 工作. Hỏi hoạt động thì bỏ 工作: 做什么？' },
    { t: 'h', text: '② 在 + nơi + động từ: thêm 常常, 每天, 也, 都, 不' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 常常 / 每天都 / 有时候 + 在 + nơi + V + O。',
          vi: 'Mức thường xuyên đứng trước 在',
          examples: [
            { en: '{我|wǒ}{常常|chángcháng}{在|zài}{图书馆|túshūguǎn}{看|kàn}{书|shū}。', ro: 'Wǒ chángcháng zài túshūguǎn kàn shū.', vi: 'Tôi thường đọc sách ở thư viện.' },
            { en: '{她|tā}{每天|měi tiān}{都|dōu}{在|zài}{学校|xuéxiào}{吃|chī}{午饭|wǔfàn}。', ro: 'Tā měi tiān dōu zài xuéxiào chī wǔfàn.', vi: 'Ngày nào cô ấy cũng ăn trưa ở trường.' },
            { en: '{他|tā}{有时候|yǒu shíhou}{在|zài}{宿舍|sùshè}{上网|shàngwǎng}。', ro: 'Tā yǒu shíhou zài sùshè shàngwǎng.', vi: 'Có lúc anh ấy lên mạng ở ký túc xá.' },
            { en: '{我们|wǒmen}{常常|chángcháng}{在|zài}{这儿|zhèr}{学|xué}{汉语|Hànyǔ}。', ro: 'Wǒmen chángcháng zài zhèr xué Hànyǔ.', vi: 'Chúng tôi thường học tiếng Trung ở đây.' },
          ],
        },
        {
          formula: 'S + 也 / 都 + 在 + nơi + V + O。',
          vi: 'Cũng, đều: đứng trước 在',
          examples: [
            { en: '{安娜|Ānnà}{也|yě}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Ānnà yě zài túshūguǎn xuéxí.', vi: 'Anna cũng học ở thư viện.' },
            { en: '{我们|wǒmen}{都|dōu}{在|zài}{大学|dàxué}{学习|xuéxí}。', ro: 'Wǒmen dōu zài dàxué xuéxí.', vi: 'Chúng tôi đều học ở trường đại học.' },
            { en: '{他|tā}{妈妈|māma}{也|yě}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', ro: 'Tā māma yě zài yīyuàn gōngzuò.', vi: 'Mẹ anh ấy cũng làm việc ở bệnh viện.' },
            { en: '{她们|tāmen}{都|dōu}{在|zài}{宿舍|sùshè}{做|zuò}{作业|zuòyè}。', ro: 'Tāmen dōu zài sùshè zuò zuòyè.', vi: 'Các cô ấy đều làm bài tập ở ký túc xá.' },
          ],
        },
        {
          formula: 'S + 不 + 在 + nơi + V。',
          vi: 'Phủ định nơi chốn: 不 đứng trước 在',
          examples: [
            { en: '{我|wǒ}{不|bú}{在|zài}{公司|gōngsī}{吃|chī}{午饭|wǔfàn}。', ro: 'Wǒ bú zài gōngsī chī wǔfàn.', vi: 'Tôi không ăn trưa ở công ty.' },
            { en: '{他|tā}{不|bú}{在|zài}{北京|Běijīng}{工作|gōngzuò}。', ro: 'Tā bú zài Běijīng gōngzuò.', vi: 'Anh ấy không làm việc ở Bắc Kinh.' },
            { en: '{我们|wǒmen}{星期天|xīngqītiān}{不|bú}{在|zài}{学校|xuéxiào}{学习|xuéxí}。', ro: 'Wǒmen xīngqītiān bú zài xuéxiào xuéxí.', vi: 'Chủ nhật chúng tôi không học ở trường.' },
            { en: '{她|tā}{不|bú}{在|zài}{这儿|zhèr}{上班|shàngbān}。', ro: 'Tā bú zài zhèr shàngbān.', vi: 'Cô ấy không làm ở đây.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Ở Bài 10 bạn đã quen **ai – lúc nào – ở đâu – làm gì**. Nay thêm một ngăn nhỏ ngay trước 在 cho các từ 常常, 都, 也, 不. Khung đầy đủ: **ai – lúc nào – (也/都/常常/不) – 在 + nơi – động từ – tân ngữ**. Nếu 不 đứng sau 在 + nơi thì câu vẫn có thể đúng nhưng đổi nghĩa: 我不在宿舍学习 wǒ bú zài sùshè xuéxí là "tôi không học **ở ký túc xá**" (học chỗ khác), còn 我在宿舍不学习 wǒ zài sùshè bù xuéxí là "ở ký túc xá thì tôi **không học**" (làm việc khác). Khi muốn phủ định chỗ, hãy để 不 trước 在.',
    },
    {
      t: 'table',
      caption: 'Mỗi từ một ngăn',
      head: ['Ai', 'Lúc nào', '也 / 都 / 常常 / 不', '在 + nơi', 'Làm gì'],
      rows: [
        ['我', '晚上', '常常', '在宿舍', '做作业'],
        ['兰兰', '每天', '都', '在图书馆', '学习'],
        ['大伟', '下午', '也', '在图书馆', '学汉语'],
        ['我哥哥', '星期天', '不', '在公司', '上班'],
        ['我们', '中午', '都', '在饭馆', '吃饭'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你常常在哪儿学习？ Nǐ chángcháng zài nǎr xuéxí?', '我常常在图书馆学习。 Wǒ chángcháng zài túshūguǎn xuéxí.', '我不常在图书馆学习。 Wǒ bù cháng zài túshūguǎn xuéxí.'],
        ['你每天都在学校吃饭吗？ Nǐ měi tiān dōu zài xuéxiào chīfàn ma?', '对，我每天都在学校吃饭。 Duì, wǒ měi tiān dōu zài xuéxiào chīfàn.', '不，我有时候在家吃饭。 Bù, wǒ yǒu shíhou zài jiā chīfàn.'],
        ['你爸爸也在医院工作吗？ Nǐ bàba yě zài yīyuàn gōngzuò ma?', '对，他也在医院工作。 Duì, tā yě zài yīyuàn gōngzuò.', '他不在医院工作，在公司工作。 Tā bú zài yīyuàn gōngzuò, zài gōngsī gōngzuò.'],
        ['你们都在大学学习吗？ Nǐmen dōu zài dàxué xuéxí ma?', '对，我们都在大学学习。 Duì, wǒmen dōu zài dàxué xuéxí.', '不，我弟弟在小学学习。 Bù, wǒ dìdi zài xiǎoxué xuéxí.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + từ nhỏ + 在 + nơi + V + O',
      head: ['Chủ ngữ', 'Thời gian', 'Từ nhỏ', '在 + nơi + V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '早上', '常常', '在宿舍吃早饭', '我早上常常在宿舍吃早饭。 Wǒ zǎoshang chángcháng zài sùshè chī zǎofàn.'],
        ['王明', '每天', '都', '在图书馆做作业', '王明每天都在图书馆做作业。 Wáng Míng měi tiān dōu zài túshūguǎn zuò zuòyè.'],
        ['安娜', '晚上', '也', '在房间里看书', '安娜晚上也在房间里看书。 Ānnà wǎnshang yě zài fángjiān li kàn shū.'],
        ['我妈妈', '星期六', '不', '在学校上班', '我妈妈星期六不在学校上班。 Wǒ māma xīngqīliù bú zài xuéxiào shàngbān.'],
        ['他们', '下午', '都', '在教室上课', '他们下午都在教室上课。 Tāmen xiàwǔ dōu zài jiàoshì shàngkè.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để nơi chốn cuối câu: ~~我常常学习在图书馆。~~ → **我常常在图书馆学习。**',
        'Để 常常 cuối câu theo khẩu ngữ Việt: ~~我在这儿学习常常。~~ → **我常常在这儿学习。**',
        'Đặt 都 trước người: ~~都我们在大学学习。~~ → **我们都在大学学习。**',
        'Nói "không thường xuyên" thì dùng **不常** (bỏ bớt một chữ 常): 我不常上网。 Wǒ bù cháng shàngwǎng. Nói 不常常 vẫn hiểu được, nhưng 不常 tự nhiên hơn.',
      ],
    },
    { t: 'rule', formula: 'S + (thời gian) + (也 / 都 / 常常 / 不) + 在 + nơi + V + O', vi: 'Các từ nhỏ đứng trước 在, động từ đứng sau nơi chốn.' },
    { t: 'h', text: '③ 住在 + nơi: chỗ ở' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 住在 + nơi。',
          vi: 'Sống ở đâu',
          examples: [
            { en: '{我|wǒ}{住|zhù}{在|zài}{宿舍|sùshè}。', ro: 'Wǒ zhù zài sùshè.', vi: 'Tôi sống ở ký túc xá.' },
            { en: '{我|wǒ}{爸爸|bàba}{妈妈|māma}{住|zhù}{在|zài}{河内|Hénèi}。', ro: 'Wǒ bàba māma zhù zài Hénèi.', vi: 'Bố mẹ tôi sống ở Hà Nội.' },
            { en: '{李老师|Lǐ lǎoshī}{住|zhù}{在|zài}{北京|Běijīng}。', ro: 'Lǐ lǎoshī zhù zài Běijīng.', vi: 'Cô Lý sống ở Bắc Kinh.' },
            { en: '{他们|tāmen}{都|dōu}{住|zhù}{在|zài}{学校|xuéxiào}{里|li}。', ro: 'Tāmen dōu zhù zài xuéxiào li.', vi: 'Họ đều sống trong trường.' },
          ],
        },
        {
          formula: 'S + 住在 + 哪儿？ · S + 不住在 + nơi。',
          vi: 'Hỏi và phủ định',
          examples: [
            { en: '{你|nǐ}{住|zhù}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ zhù zài nǎr?', vi: 'Bạn sống ở đâu?' },
            { en: '{你|nǐ}{哥哥|gēge}{住|zhù}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ gēge zhù zài nǎr?', vi: 'Anh trai bạn sống ở đâu?' },
            { en: '{我|wǒ}{不|bú}{住|zhù}{在|zài}{宿舍|sùshè}。', ro: 'Wǒ bú zhù zài sùshè.', vi: 'Tôi không sống ở ký túc xá.' },
            { en: '{她|tā}{不|bú}{住|zhù}{在|zài}{家|jiā}{里|li}。', ro: 'Tā bú zhù zài jiā li.', vi: 'Cô ấy không sống ở nhà.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Với hầu hết động từ đã học, 在 + nơi đứng **trước**: 在公司工作, 在家吃饭. **住** thuộc nhóm nhỏ được để 在 + nơi **đứng sau**: 住在宿舍, giống hệt "sống ở ký túc xá". Nhóm này còn có vài động từ chỉ tư thế, vị trí như "ngồi", "đặt", bạn sẽ gặp dần. Người Trung Quốc cũng nói 我**在宿舍住**, thường khi nhấn mạnh hoặc nói chuyện ở tạm; bạn cứ dùng 住在 cho chắc.',
    },
    {
      t: 'table',
      caption: 'Trước hay sau động từ?',
      head: ['Động từ', 'Vị trí của 在 + nơi', 'Ví dụ'],
      rows: [
        ['工作, 学习, 吃饭, 看书, 买, 教, 上班, 上网', 'trước động từ', '我在公司工作。 Wǒ zài gōngsī gōngzuò.'],
        ['住', 'thường đứng sau động từ', '我住在宿舍。 Wǒ zhù zài sùshè.'],
        ['在 đứng một mình', 'chính nó là động từ "ở"', '我在宿舍。 Wǒ zài sùshè.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你住在哪儿？ Nǐ zhù zài nǎr?', '我住在学校里。 Wǒ zhù zài xuéxiào li.', '我不住在学校里，我住在家里。 Wǒ bú zhù zài xuéxiào li, wǒ zhù zài jiā li.'],
        ['大伟也住在宿舍吗？ Dàwěi yě zhù zài sùshè ma?', '对，他也住在宿舍。 Duì, tā yě zhù zài sùshè.', '他不住在宿舍。 Tā bú zhù zài sùshè.'],
        ['你爸爸妈妈住在北京吗？ Nǐ bàba māma zhù zài Běijīng ma?', '对，他们住在北京。 Duì, tāmen zhù zài Běijīng.', '不，他们住在越南。 Bù, tāmen zhù zài Yuènán.'],
        ['你们都住在这儿吗？ Nǐmen dōu zhù zài zhèr ma?', '对，我们都住在这儿。 Duì, wǒmen dōu zhù zài zhèr.', '不，安娜不住在这儿。 Bù, Ānnà bú zhù zài zhèr.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + (不) 住在 + nơi',
      head: ['Chủ ngữ', '住在 / 不住在', 'Nơi', 'Câu hoàn chỉnh'],
      rows: [
        ['兰兰', '住在', '宿舍', '兰兰住在宿舍。 Lánlan zhù zài sùshè.'],
        ['王明', '住在', '北京', '王明住在北京。 Wáng Míng zhù zài Běijīng.'],
        ['我哥哥', '不住在', '上海', '我哥哥不住在上海。 Wǒ gēge bú zhù zài Shànghǎi.'],
        ['老师', '住在', '学校旁边', '老师住在学校旁边。 Lǎoshī zhù zài xuéxiào pángbiān.'],
        ['他们', '不住在', '这儿', '他们不住在这儿。 Tāmen bú zhù zài zhèr.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Áp dụng 住在 cho động từ khác: ~~我工作在公司。~~ → **我在公司工作。** Chỉ 住 (và vài động từ sẽ học) mới để nơi chốn ra sau.',
        'Bỏ 在: 我住宿舍 nghe vẫn hiểu, nhưng ở mức này hãy nói đủ **我住在宿舍**.',
        'Thêm 里 vào tên thành phố: ~~我住在河内里。~~ → **我住在河内。** (Bài 10)',
      ],
    },
    { t: 'rule', formula: 'S + (不) 住在 + nơi', vi: '"Sống ở đâu" giữ trật tự như tiếng Việt.' },
    { t: 'h', text: '④ 教 và 给: động từ có hai tân ngữ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 教 + người + môn。',
          vi: 'Dạy ai môn gì',
          examples: [
            { en: '{李老师|Lǐ lǎoshī}{教|jiāo}{我们|wǒmen}{汉语|Hànyǔ}。', ro: 'Lǐ lǎoshī jiāo wǒmen Hànyǔ.', vi: 'Cô Lý dạy chúng tôi tiếng Trung.' },
            { en: '{大伟|Dàwěi}{教|jiāo}{王明|Wáng Míng}{英语|Yīngyǔ}。', ro: 'Dàwěi jiāo Wáng Míng Yīngyǔ.', vi: 'Đại Vĩ dạy Vương Minh tiếng Anh.' },
            { en: '{谁|shéi}{教|jiāo}{你们|nǐmen}{英语|Yīngyǔ}？', ro: 'Shéi jiāo nǐmen Yīngyǔ?', vi: 'Ai dạy các bạn tiếng Anh?' },
            { en: '{她|tā}{在|zài}{小学|xiǎoxué}{教|jiāo}{学生|xuésheng}{英语|Yīngyǔ}。', ro: 'Tā zài xiǎoxué jiāo xuésheng Yīngyǔ.', vi: 'Cô ấy dạy học sinh tiếng Anh ở trường tiểu học.' },
          ],
        },
        {
          formula: 'S + 给 + người + (số + lượng từ) + đồ。',
          vi: 'Cho, đưa ai cái gì',
          examples: [
            { en: '{老师|lǎoshī}{给|gěi}{我|wǒ}{一|yì}{本|běn}{课本|kèběn}。', ro: 'Lǎoshī gěi wǒ yì běn kèběn.', vi: 'Cô giáo đưa tôi một quyển sách giáo khoa.' },
            { en: '{我|wǒ}{给|gěi}{你|nǐ}{我|wǒ}{的|de}{手机号|shǒujīhào}。', ro: 'Wǒ gěi nǐ wǒ de shǒujīhào.', vi: 'Tôi cho bạn số điện thoại của tôi.' },
            { en: '{妈妈|māma}{给|gěi}{弟弟|dìdi}{二十|èrshí}{块|kuài}{钱|qián}。', ro: 'Māma gěi dìdi èrshí kuài qián.', vi: 'Mẹ cho em trai 20 tệ.' },
            { en: '{请|qǐng}{给|gěi}{我|wǒ}{一|yì}{杯|bēi}{水|shuǐ}。', ro: 'Qǐng gěi wǒ yì bēi shuǐ.', vi: 'Làm ơn cho tôi một cốc nước.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Trật tự **động từ + người + môn/đồ** giống tiếng Việt: "dạy **tôi** **tiếng Trung**", "cho **tôi** **một quyển sách**". Người đứng trước, thứ được dạy hoặc được cho đứng sau, ở giữa không cần thêm từ nào. Bỏ một trong hai cũng được khi đã rõ: 她教汉语 (cô ấy dạy tiếng Trung), 她教我们 (cô ấy dạy chúng tôi). Có nơi chốn thì 在 + nơi vẫn đứng trước động từ: 她在大学教我们汉语。 Tā zài dàxué jiāo wǒmen Hànyǔ.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['谁教你们汉语？ Shéi jiāo nǐmen Hànyǔ?', '李老师教我们汉语。 Lǐ lǎoshī jiāo wǒmen Hànyǔ.', '李老师不教我们英语。 Lǐ lǎoshī bù jiāo wǒmen Yīngyǔ.'],
        ['你妈妈教什么？ Nǐ māma jiāo shénme?', '她教英语。 Tā jiāo Yīngyǔ.', '她不教汉语，她教英语。 Tā bù jiāo Hànyǔ, tā jiāo Yīngyǔ.'],
        ['你教我汉语，好吗？ Nǐ jiāo wǒ Hànyǔ, hǎo ma?', '好，我教你。 Hǎo, wǒ jiāo nǐ.', '对不起，我很忙。 Duìbuqǐ, wǒ hěn máng.'],
        ['老师给你们作业吗？ Lǎoshī gěi nǐmen zuòyè ma?', '对，老师每天都给我们作业。 Duì, lǎoshī měi tiān dōu gěi wǒmen zuòyè.', '今天不给我们作业。 Jīntiān bù gěi wǒmen zuòyè.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 教 / 给 + người + môn / đồ',
      head: ['Chủ ngữ', 'Động từ', 'Người', 'Môn / đồ', 'Câu hoàn chỉnh'],
      rows: [
        ['李老师', '教', '我们', '汉语', '李老师教我们汉语。 Lǐ lǎoshī jiāo wǒmen Hànyǔ.'],
        ['王明', '教', '大伟', '汉语', '王明教大伟汉语。 Wáng Míng jiāo Dàwěi Hànyǔ.'],
        ['我', '给', '安娜', '一本书', '我给安娜一本书。 Wǒ gěi Ānnà yì běn shū.'],
        ['老师', '给', '我们', '很多作业', '老师给我们很多作业。 Lǎoshī gěi wǒmen hěn duō zuòyè.'],
        ['我姐姐', '教', '我', '英语', '我姐姐教我英语。 Wǒ jiějie jiāo wǒ Yīngyǔ.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đảo môn lên trước người: ~~她教汉语我们。~~ → **她教我们汉语。**',
        'Thêm 给 vào giữa: ~~她教给我们汉语~~ ở mức này chỉ cần **她教我们汉语**.',
        'Đọc sai thanh: động từ dạy là **jiāo** (thanh 1). 教室 đọc **jiào**shì (thanh 4).',
        'Nhầm 教 với 叫 khi nghe: 她教我汉语 tā jiāo wǒ Hànyǔ (dạy) và 她叫安娜 tā jiào Ānnà (tên là).',
      ],
    },
    { t: 'rule', formula: 'S + 教 / 给 + người + môn / đồ', vi: 'Người trước, thứ được dạy hoặc được cho sau.' },
    { t: 'h', text: '⑤ Câu hỏi A不A: 忙不忙, 是不是, 有没有' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + tính từ + 不 + tính từ？',
          vi: 'Có … không? Chữ 不 ở giữa đọc nhẹ: bu',
          examples: [
            { en: '{你|nǐ}{忙|máng}{不|bu}{忙|máng}？', ro: 'Nǐ máng bu máng?', vi: 'Bạn có bận không?' },
            { en: '{汉语|Hànyǔ}{难|nán}{不|bu}{难|nán}？', ro: 'Hànyǔ nán bu nán?', vi: 'Tiếng Trung có khó không?' },
            { en: '{你|nǐ}{累|lèi}{不|bu}{累|lèi}？', ro: 'Nǐ lèi bu lèi?', vi: 'Bạn có mệt không?' },
            { en: '{学校|xuéxiào}{远|yuǎn}{不|bu}{远|yuǎn}？', ro: 'Xuéxiào yuǎn bu yuǎn?', vi: 'Trường có xa không?' },
          ],
        },
        {
          formula: 'S + động từ + 不 + động từ + (O)？',
          vi: 'Với động từ: tân ngữ nói một lần, ở cuối',
          examples: [
            { en: '{你|nǐ}{去|qù}{不|bu}{去|qù}{图书馆|túshūguǎn}？', ro: 'Nǐ qù bu qù túshūguǎn?', vi: 'Bạn có đến thư viện không?' },
            { en: '{他|tā}{是|shì}{不|bu}{是|shì}{你|nǐ}{哥哥|gēge}？', ro: 'Tā shì bu shì nǐ gēge?', vi: 'Anh ấy có phải anh trai bạn không?' },
            { en: '{你|nǐ}{吃|chī}{不|bu}{吃|chī}{早饭|zǎofàn}？', ro: 'Nǐ chī bu chī zǎofàn?', vi: 'Bạn có ăn sáng không?' },
            { en: '{你们|nǐmen}{在|zài}{不|bu}{在|zài}{学校|xuéxiào}？', ro: 'Nǐmen zài bu zài xuéxiào?', vi: 'Các bạn có ở trường không?' },
          ],
        },
        {
          formula: 'S + 有没有 + N？',
          vi: '有 đi với 没, không dùng 不',
          examples: [
            { en: '{你|nǐ}{有|yǒu}{没有|méiyǒu}{时间|shíjiān}？', ro: 'Nǐ yǒu méiyǒu shíjiān?', vi: 'Bạn có thời gian không?' },
            { en: '{你|nǐ}{下午|xiàwǔ}{有|yǒu}{没有|méiyǒu}{课|kè}？', ro: 'Nǐ xiàwǔ yǒu méiyǒu kè?', vi: 'Buổi chiều bạn có tiết không?' },
            { en: '{你们|nǐmen}{班|bān}{有|yǒu}{没有|méiyǒu}{越南|Yuènán}{人|rén}？', ro: 'Nǐmen bān yǒu méiyǒu Yuènán rén?', vi: 'Lớp bạn có người Việt không?' },
            { en: '{桌子|zhuōzi}{上|shang}{有|yǒu}{没有|méiyǒu}{本子|běnzi}？', ro: 'Zhuōzi shang yǒu méiyǒu běnzi?', vi: 'Trên bàn có quyển vở nào không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt hỏi "bận **không**?", tiếng Trung có hai cách ngang nghĩa: 你忙吗？ Nǐ máng ma? và 你忙不忙？ Nǐ máng bu máng? Cách sau đưa thẳng hai khả năng ra cho người nghe chọn, nên đáp bằng **忙** hoặc **不忙**, không cần 是. Đã dùng A不A thì **bỏ 吗**. Trong mẫu này cũng không để 很 hay 非常 trước tính từ. Từ hai âm tiết có thể nói đủ (认真不认真) hoặc gọn chữ đầu (认不认真); cả hai đều đúng.',
    },
    {
      t: 'table',
      caption: 'Hai cách hỏi, một nghĩa',
      head: ['Câu hỏi 吗', 'Câu hỏi A不A', 'Đáp có', 'Đáp không'],
      rows: [
        ['你忙吗？ Nǐ máng ma?', '你忙不忙？ Nǐ máng bu máng?', '很忙。 Hěn máng.', '不忙。 Bù máng.'],
        ['他是老师吗？ Tā shì lǎoshī ma?', '他是不是老师？ Tā shì bu shì lǎoshī?', '是。 Shì.', '不是。 Bú shì.'],
        ['你去上海吗？ Nǐ qù Shànghǎi ma?', '你去不去上海？ Nǐ qù bu qù Shànghǎi?', '去。 Qù.', '不去。 Bú qù.'],
        ['你有课吗？ Nǐ yǒu kè ma?', '你有没有课？ Nǐ yǒu méiyǒu kè?', '有。 Yǒu.', '没有。 Méiyǒu.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp với 觉得',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你觉得汉语难不难？ Nǐ juéde Hànyǔ nán bu nán?', '我觉得很难。 Wǒ juéde hěn nán.', '我觉得不难。 Wǒ juéde bù nán.'],
        ['你觉得这本书好看吗？ Nǐ juéde zhè běn shū hǎokàn ma?', '我觉得很好看。 Wǒ juéde hěn hǎokàn.', '我觉得不好看。 Wǒ juéde bù hǎokàn.'],
        ['你觉得他忙不忙？ Nǐ juéde tā máng bu máng?', '我觉得他非常忙。 Wǒ juéde tā fēicháng máng.', '我觉得他不忙。 Wǒ juéde tā bù máng.'],
        ['你觉得贵不贵？ Nǐ juéde guì bu guì?', '我觉得太贵了。 Wǒ juéde tài guì le.', '我觉得不贵。 Wǒ juéde bú guì.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + A不A + (O)',
      head: ['Chủ ngữ', 'A不A', 'Tân ngữ', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '想不想', '喝茶', '你想不想喝茶？ Nǐ xiǎng bu xiǎng hē chá?'],
        ['她', '是不是', '老师', '她是不是老师？ Tā shì bu shì lǎoshī?'],
        ['你', '买不买', '这本书', '你买不买这本书？ Nǐ mǎi bu mǎi zhè běn shū?'],
        ['今天', '冷不冷', '—', '今天冷不冷？ Jīntiān lěng bu lěng?'],
        ['你', '有没有', '本子', '你有没有本子？ Nǐ yǒu méiyǒu běnzi?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Vừa A不A vừa 吗: ~~你忙不忙吗？~~ → **你忙不忙？**',
        'Thêm 很: ~~你很累不累？~~ → **你累不累？**',
        'Dùng 不 với 有: ~~你有不有课？~~ → **你有没有课？**',
        'Đáp "是" cho mọi câu: hỏi 难不难 thì đáp **难 / 很难** hoặc **不难**.',
        'Chỉ để 不 cuối câu như "không" tiếng Việt: ~~你忙不？~~ Bài này hãy nói đủ **你忙不忙？** (Ở miền Bắc có người nói tắt như vậy, nhưng người mới học dễ bị nghe nhầm.)',
      ],
    },
    { t: 'rule', formula: 'S + A + 不 + A + (O)？ · S + 有没有 + N？', vi: 'Không thêm 吗, không thêm 很. Đáp: A hoặc 不 A.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 12 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Bạn làm nghề gì?', '你做什么工作？', 'Khác: 什么 đứng trước 工作.'],
        ['Tôi thường học ở thư viện.', '我常常在图书馆学习。', 'Khác: nơi chốn lên trước động từ.'],
        ['Tôi sống ở ký túc xá.', '我住在宿舍。', 'Giống hoàn toàn.'],
        ['Cô Lý dạy chúng tôi tiếng Trung.', '李老师教我们汉语。', 'Giống hoàn toàn.'],
        ['Bạn có mệt không?', '你累不累？', 'Khác: lặp tính từ, giữa là 不.'],
        ['Tôi thấy tiếng Trung không khó.', '我觉得汉语不难。', 'Giống trật tự.'],
        ['Ngày nào tôi cũng học.', '我每天都学习。', 'Khác: 都 làm việc của "cũng".'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 12' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + 做什么工作？', '你哥哥做什么工作？', 'Hỏi nghề'],
        ['②', 'S + 常常/都/也/不 + 在 + nơi + V', '我常常在图书馆学习。', 'Thường, đều, cũng, không làm ở đâu'],
        ['③', 'S + 住在 + nơi', '我住在宿舍。', 'Nói chỗ ở'],
        ['④', 'S + 教 / 给 + người + môn / đồ', '她教我们汉语。', 'Dạy ai, cho ai'],
        ['⑤', 'A不A / 有没有', '难不难？有没有课？', 'Hỏi có hay không'],
      ],
    },
    {
      t: 'build',
      id: 'b12-np-ghep',
      title: 'Ghép câu — Bài 12',
      items: [
        { vi: 'Bố bạn làm nghề gì?', chips: ['{你|nǐ}', '{爸爸|bàba}', '{做|zuò}', '{什么|shénme}', '{工作|gōngzuò}', '{吗|ma}'], answer: ['{你|nǐ}', '{爸爸|bàba}', '{做|zuò}', '{什么|shénme}', '{工作|gōngzuò}'], ro: 'Nǐ bàba zuò shénme gōngzuò?' },
        { vi: 'Anh trai tôi làm việc ở công ty.', chips: ['{我|wǒ}', '{哥哥|gēge}', '{在|zài}', '{公司|gōngsī}', '{工作|gōngzuò}', '{住|zhù}'], answer: ['{我|wǒ}', '{哥哥|gēge}', '{在|zài}', '{公司|gōngsī}', '{工作|gōngzuò}'], ro: 'Wǒ gēge zài gōngsī gōngzuò.' },
        { vi: 'Tôi thường làm bài tập ở thư viện.', chips: ['{我|wǒ}', '{常常|chángcháng}', '{在|zài}', '{图书馆|túshūguǎn}', '{做|zuò}', '{作业|zuòyè}', '{坐|zuò}'], answer: ['{我|wǒ}', '{常常|chángcháng}', '{在|zài}', '{图书馆|túshūguǎn}', '{做|zuò}', '{作业|zuòyè}'], ro: 'Wǒ chángcháng zài túshūguǎn zuò zuòyè.' },
        { vi: 'Họ đều sống ở ký túc xá.', chips: ['{他们|tāmen}', '{都|dōu}', '{住|zhù}', '{在|zài}', '{宿舍|sùshè}', '{也|yě}'], answer: ['{他们|tāmen}', '{都|dōu}', '{住|zhù}', '{在|zài}', '{宿舍|sùshè}'], ro: 'Tāmen dōu zhù zài sùshè.' },
        { vi: 'Cô Lý dạy chúng tôi tiếng Trung.', chips: ['{李老师|Lǐ lǎoshī}', '{教|jiāo}', '{我们|wǒmen}', '{汉语|Hànyǔ}', '{给|gěi}'], answer: ['{李老师|Lǐ lǎoshī}', '{教|jiāo}', '{我们|wǒmen}', '{汉语|Hànyǔ}'], ro: 'Lǐ lǎoshī jiāo wǒmen Hànyǔ.' },
        { vi: 'Tiếng Trung có khó không?', chips: ['{汉语|Hànyǔ}', '{难|nán}', '{不|bu}', '{难|nán}', '{吗|ma}', '{很|hěn}'], answer: ['{汉语|Hànyǔ}', '{难|nán}', '{不|bu}', '{难|nán}'], ro: 'Hànyǔ nán bu nán?' },
        { vi: 'Buổi chiều bạn có tiết không?', chips: ['{你|nǐ}', '{下午|xiàwǔ}', '{有|yǒu}', '{没有|méiyǒu}', '{课|kè}', '{不|bù}'], answer: ['{你|nǐ}', '{下午|xiàwǔ}', '{有|yǒu}', '{没有|méiyǒu}', '{课|kè}'], alt: [['{下午|xiàwǔ}', '{你|nǐ}', '{有|yǒu}', '{没有|méiyǒu}', '{课|kè}']], ro: 'Nǐ xiàwǔ yǒu méiyǒu kè?' },
        { vi: 'Tôi thấy quyển sách này thú vị.', chips: ['{我|wǒ}', '{觉得|juéde}', '{这|zhè}', '{本|běn}', '{书|shū}', '{很|hěn}', '{有意思|yǒu yìsi}', '{想|xiǎng}'], answer: ['{我|wǒ}', '{觉得|juéde}', '{这|zhè}', '{本|běn}', '{书|shū}', '{很|hěn}', '{有意思|yǒu yìsi}'], ro: 'Wǒ juéde zhè běn shū hěn yǒu yìsi.' },
        { vi: 'Cô ấy không làm việc ở Bắc Kinh.', chips: ['{她|tā}', '{不|bú}', '{在|zài}', '{北京|Běijīng}', '{工作|gōngzuò}', '{没有|méiyǒu}'], answer: ['{她|tā}', '{不|bú}', '{在|zài}', '{北京|Běijīng}', '{工作|gōngzuò}'], ro: 'Tā bú zài Běijīng gōngzuò.' },
        { vi: 'Ngày nào tôi cũng học tiếng Trung.', chips: ['{我|wǒ}', '{每天|měi tiān}', '{都|dōu}', '{学|xué}', '{汉语|Hànyǔ}', '{也|yě}'], answer: ['{我|wǒ}', '{每天|měi tiān}', '{都|dōu}', '{学|xué}', '{汉语|Hànyǔ}'], alt: [['{每天|měi tiān}', '{我|wǒ}', '{都|dōu}', '{学|xué}', '{汉语|Hànyǔ}']], ro: 'Wǒ měi tiān dōu xué Hànyǔ.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b12-np-dien',
      title: 'Điền một từ vào （　）: 做 · 在 · 住 · 教 · 给 · 都 · 不 · 没 · 常常 · 觉得',
      kind: 'fill',
      grammar: '做什么工作 · 在 + nơi + V · 住在 · 教 + người · A不A',
      items: [
        { q: '{你|nǐ}{哥哥|gēge}（　）{什么|shénme}{工作|gōngzuò}？', answers: ['做'], hint: '"Làm"' },
        { q: '{我|wǒ}{妈妈|māma}（　）{小学|xiǎoxué}{教|jiāo}{英语|Yīngyǔ}。', answers: ['在'], hint: '"Ở, tại" trước nơi chốn' },
        { q: '{我|wǒ}{和|hé}{安娜|Ānnà}{都|dōu}（　）{在|zài}{宿舍|sùshè}。 (SỐNG)', answers: ['住'], hint: '"Sống"' },
        { q: '{李老师|Lǐ lǎoshī}（　）{我们|wǒmen}{汉语|Hànyǔ}。', answers: ['教'], hint: '"Dạy"' },
        { q: '{老师|lǎoshī}（　）{我|wǒ}{一|yì}{本|běn}{课本|kèběn}。 (ĐƯA)', answers: ['给'], hint: '"Cho, đưa"' },
        { q: '{我|wǒ}{每天|měi tiān}（　）{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。 (ngày nào CŨNG)', answers: ['都'], hint: 'Đi với 每天' },
        { q: '{你|nǐ}{忙|máng}（　）{忙|máng}？', answers: ['不'], hint: 'Mẫu A?A với tính từ' },
        { q: '{你|nǐ}{有|yǒu}（　）{有|yǒu}{课|kè}？', answers: ['没'], hint: 'Mẫu A?A với 有' },
        { q: '{他|tā}（　）{在|zài}{公司|gōngsī}{吃|chī}{午饭|wǔfàn}。 (THƯỜNG)', answers: ['常常', '常'], hint: '"Thường"' },
        { q: '{我|wǒ}（　）{汉语|Hànyǔ}{不|bù}{难|nán}。 (tôi THẤY)', answers: ['觉得'], hint: '"Thấy, cho là"' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 12',
      items: [
        m('"Chị bạn làm nghề gì?" Câu nào đúng?', ['你姐姐做工作什么？', '你姐姐什么做工作？', '你姐姐做什么工作？', '你姐姐是什么做工作？'], 2, '做 + 什么工作. 什么 đứng ngay trước danh từ 工作.'),
        m('"Tôi thường đọc sách ở nhà." Câu nào đúng?', ['我常常在家看书。', '我看书常常在家。', '我在家看书常常。', '常常我看书在家。'], 0, '常常 → 在 + nơi → động từ. Ba câu kia để nơi chốn hoặc 常常 sai chỗ.'),
        m('"Tôi sống ở Hà Nội." Câu nào đúng?', ['我住河内在。', '我在住河内。', '我河内住在。', '我住在河内。'], 3, '住 + 在 + nơi: giữ nguyên trật tự như tiếng Việt.'),
        m('"Anh ấy dạy tôi tiếng Anh." Câu nào đúng?', ['他教英语我。', '他教我英语。', '他我教英语。', '他教英语给我学。'], 1, '教 + người + môn. Không đảo môn lên trước người.'),
        m('Câu hỏi nào **sai**?', ['你累不累？', '你累不累吗？', '你累吗？', '你今天累不累？'], 1, 'A不A đã là câu hỏi, thêm 吗 là thừa.'),
        m('Hỏi 你有没有时间？ Bạn bận. Đáp:', ['不有。', '不是。', '不在。', '没有。'], 3, '有 phủ định bằng 没有. 不是 trả lời câu 是不是, 不在 trả lời câu 在不在.'),
        m('Câu nào nghĩa là "Tôi không học ở ký túc xá (tôi học chỗ khác)"?', ['我不在宿舍学习。', '我在宿舍不学习。', '我在宿舍学习不。', '我没有宿舍学习。'], 0, '不 trước 在 phủ định chỗ học. 我在宿舍不学习 nghĩa là "ở ký túc xá thì tôi không học".'),
        m('"Tôi thấy tiếng Trung thú vị." Câu nào đúng?', ['我想汉语很有意思。', '我看汉语有意思很。', '我觉得汉语很有意思。', '我觉得很汉语有意思。'], 2, '觉得 + cả câu. 想 + động từ là "muốn"; 很 đứng ngay trước 有意思.'),
        m('Câu nào đặt 都 đúng chỗ?', ['都我们在大学学习。', '我们在大学学习都。', '我们在都大学学习。', '我们都在大学学习。'], 3, '都 đứng sau người và trước 在.'),
        m('Hỏi 他是不是老师？ Đáp "không phải" thế nào?', ['没有。', '没是。', '不是。', '不老师。'], 2, '是 phủ định bằng 不是. 没有 là phủ định của 有.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b12-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 12 — 12 chữ: 习 工 忙 作 住 觉 校 课 班 难 做 教',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về học và làm; phân biệt chắc các cặp 作 – 做 – 昨, 住 – 往, 觉 – 学.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 12. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Bạn đã **nói** được gần hết các chữ này từ Bài 6–10 (学**习**, 学**校**, 上**课**, **工作**). Hôm nay gắn mặt chữ vào âm đã quen.',
        '**Bộ 亻** (người) có trong **作, 住, 做**: toàn việc do người làm.',
        '**Một chữ, hai âm**: **觉** jué / jiào · **教** jiāo / jiào. Nhìn từ đi kèm để chọn cách đọc.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 12',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['习', 'xí', 'TẬP', '乙 (ất — nét gập)', '3', 'tập, luyện', '学习'],
        ['工', 'gōng', 'CÔNG', '工 (công — việc)', '3', 'công việc', '工作 · 工人'],
        ['忙', 'máng', 'MANG', '忄 (tâm đứng — lòng)', '6', 'bận', '很忙'],
        ['作', 'zuò', 'TÁC', '亻 (nhân đứng — người)', '7', 'làm', '工作 · 作业'],
        ['住', 'zhù', 'TRÚ', '亻 (nhân đứng — người)', '7', 'sống, ở', '住在'],
        ['觉', 'jué', 'GIÁC', '见 (kiến — thấy)', '9', 'thấy, cảm thấy (trong 睡觉 đọc jiào)', '觉得 · 睡觉'],
        ['校', 'xiào', 'HIỆU', '木 (mộc — gỗ)', '10', 'trường', '学校'],
        ['课', 'kè', 'KHOÁ', '讠 (ngôn — lời nói)', '10', 'bài học, tiết học', '上课 · 课本'],
        ['班', 'bān', 'BAN', '王 (ngọc — viên ngọc)', '10', 'lớp; ca làm', '上班 · 我们班'],
        ['难', 'nán', 'NAN', '又 (hựu — bàn tay)', '10', 'khó', '很难'],
        ['做', 'zuò', 'TỐ', '亻 (nhân đứng — người)', '11', 'làm', '做作业'],
        ['教', 'jiāo', 'GIÁO', '攵 (phộc — tay cầm roi)', '11', 'dạy (trong 教室 đọc jiào)', '教汉语 · 教室'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**习**: một bên cánh chim non đang **tập** vỗ.',
        '**工**: cây thước thợ có hai đầu ngang: **công việc** của người thợ.',
        '**忙** = **忄** (lòng) + **亡** (mất): bận tới mức để mất cả tâm trí.',
        '**作** = **亻** (người) + **乍** (gợi âm zhà): người đang **làm**.',
        '**住** = **亻** (người) + **主** (gợi âm zhǔ): người chủ thì **ở** trong nhà.',
        '**觉** có **见** (thấy) ở dưới: mở mắt ra thì **cảm thấy**. Phần trên giống phần trên của 学.',
        '**校** = **木** (gỗ) + **交** (gợi âm jiāo): dãy nhà gỗ làm **trường**.',
        '**课** = **讠** (lời) + **果** (gợi âm guǒ): **bài học** là lời giảng cho ra kết quả.',
        '**班**: hai viên ngọc 王 bị tách đôi ở giữa: chia người ra từng **lớp**.',
        '**难** = **又** (bàn tay) + **隹** (chim): tay không mà bắt chim, thật **khó**.',
        '**做** = **亻** (người) + **故** (gợi âm gù): người bắt tay vào **làm**.',
        '**教** = **孝** (hiếu) + **攵** (tay cầm roi): **dạy** trẻ biết điều hiếu.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**作 ↔ 做**: cùng đọc zuò, cùng nghĩa "làm". Quy ước ở mức này: **工作, 作业** viết 作; **做** đứng một mình làm động từ (做什么, 做作业).',
        '**作 ↔ 昨 ↔ 怎**: cùng có 乍. 亻 là 作 (làm), 日 là 昨 (hôm qua), 心 ở dưới là 怎 (thế nào).',
        '**觉 ↔ 学**: cùng phần trên. Dưới có **见** là 觉, có **子** là 学.',
        '**校 ↔ 机 ↔ 林**: cùng có 木 bên trái. 校 có **交** bên phải.',
        '**住 ↔ 你 ↔ 他**: cùng có 亻. 住 có **主** (chấm trên đầu 王).',
        '**难 ↔ 欢**: cùng có 又 bên trái. 难 (khó) có **隹**; 欢 (vui) gặp ở Bài 13.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b12-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 觉得 đọc juéde, 睡觉 đọc shuìjiào; 不 trong 忙不忙 đọc nhẹ), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{学习|xuéxí}{汉语|Hànyǔ}。', ro: 'Wǒ xuéxí Hànyǔ.', vi: 'Tôi học tiếng Trung.' },
        { text: '{你|nǐ}{忙|máng}{不|bu}{忙|máng}？', ro: 'Nǐ máng bu máng?', vi: 'Bạn có bận không?' },
        { text: '{她|tā}{在|zài}{学校|xuéxiào}{工作|gōngzuò}。', ro: 'Tā zài xuéxiào gōngzuò.', vi: 'Cô ấy làm việc ở trường.' },
        { text: '{我|wǒ}{住|zhù}{在|zài}{宿舍|sùshè}。', ro: 'Wǒ zhù zài sùshè.', vi: 'Tôi sống ở ký túc xá.' },
        { text: '{作业|zuòyè}{很|hěn}{难|nán}。', ro: 'Zuòyè hěn nán.', vi: 'Bài tập khó.' },
        { text: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ zuò shénme gōngzuò?', vi: 'Bạn làm nghề gì?' },
        { text: '{李老师|Lǐ lǎoshī}{教|jiāo}{我们|wǒmen}。', ro: 'Lǐ lǎoshī jiāo wǒmen.', vi: 'Cô Lý dạy chúng tôi.' },
        { text: '{我|wǒ}{觉得|juéde}{不|bù}{难|nán}。', ro: 'Wǒ juéde bù nán.', vi: 'Tôi thấy không khó.' },
        { text: '{我们|wǒmen}{班|bān}{有|yǒu}{两|liǎng}{个|ge}{美国|Měiguó}{人|rén}。', ro: 'Wǒmen bān yǒu liǎng ge Měiguó rén.', vi: 'Lớp chúng tôi có hai người Mỹ.' },
        { text: '{我|wǒ}{十一|shíyī}{点|diǎn}{睡觉|shuìjiào}。', ro: 'Wǒ shíyī diǎn shuìjiào.', vi: 'Mười một giờ tôi đi ngủ.' },
        { text: '{你|nǐ}{下午|xiàwǔ}{有|yǒu}{没有|méiyǒu}{课|kè}？', ro: 'Nǐ xiàwǔ yǒu méiyǒu kè?', vi: 'Buổi chiều bạn có tiết không?' },
        { text: '{他|tā}{每天|měi tiān}{都|dōu}{去|qù}{上班|shàngbān}。', ro: 'Tā měi tiān dōu qù shàngbān.', vi: 'Ngày nào anh ấy cũng đi làm.' },
        { text: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{做|zuò}{作业|zuòyè}。', ro: 'Wǒ zài túshūguǎn zuò zuòyè.', vi: 'Tôi làm bài tập ở thư viện.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['练习', 'liànxí', 'LUYỆN TẬP', 'luyện tập, bài luyện (từ mở rộng)'],
        ['工厂', 'gōngchǎng', 'CÔNG XƯỞNG', 'nhà máy (từ mở rộng)'],
        ['作家', 'zuòjiā', 'TÁC GIA', 'nhà văn (từ mở rộng)'],
        ['校长', 'xiàozhǎng', 'HIỆU TRƯỞNG', 'hiệu trưởng (từ mở rộng)'],
        ['课文', 'kèwén', 'KHOÁ VĂN', 'bài đọc trong sách'],
        ['下班', 'xiàbān', 'HẠ BAN', 'tan làm (Bài 7)'],
        ['难题', 'nántí', 'NAN ĐỀ', 'câu hỏi khó (từ mở rộng)'],
        ['教学', 'jiàoxué', 'GIÁO HỌC', 'việc dạy và học (từ mở rộng); 教 ở đây đọc jiào'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b12-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về nhà Lan, hai người bạn học và cô Lý. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{兰兰|Lánlan}{的|de}{爸爸|bàba}{在|zài}{医院|yīyuàn}{工作|gōngzuò}，{妈妈|māma}{在|zài}{小学|xiǎoxué}{教|jiāo}{英语|Yīngyǔ}。{她|tā}{哥哥|gēge}{在|zài}{公司|gōngsī}{上班|shàngbān}，{每天|měi tiān}{都|dōu}{很|hěn}{忙|máng}。{他们|tāmen}{都|dōu}{住|zhù}{在|zài}{河内|Hénèi}。', ro: 'Lánlan de bàba zài yīyuàn gōngzuò, māma zài xiǎoxué jiāo Yīngyǔ. Tā gēge zài gōngsī shàngbān, měi tiān dōu hěn máng. Tāmen dōu zhù zài Hénèi.', vi: 'Bố Lan làm ở bệnh viện, mẹ dạy tiếng Anh ở trường tiểu học. Anh trai cô ấy làm ở công ty, ngày nào cũng bận. Họ đều sống ở Hà Nội.' },
        { text: '{王明|Wáng Míng}{觉得|juéde}{英语|Yīngyǔ}{很|hěn}{难|nán}，{大伟|Dàwěi}{觉得|juéde}{汉语|Hànyǔ}{很|hěn}{难|nán}。{星期三|xīngqīsān}{下午|xiàwǔ}{他们|tāmen}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。{大伟|Dàwěi}{教|jiāo}{王明|Wáng Míng}{英语|Yīngyǔ}，{王明|Wáng Míng}{教|jiāo}{大伟|Dàwěi}{汉语|Hànyǔ}。', ro: 'Wáng Míng juéde Yīngyǔ hěn nán, Dàwěi juéde Hànyǔ hěn nán. Xīngqīsān xiàwǔ tāmen zài túshūguǎn xuéxí. Dàwěi jiāo Wáng Míng Yīngyǔ, Wáng Míng jiāo Dàwěi Hànyǔ.', vi: 'Vương Minh thấy tiếng Anh khó, Đại Vĩ thấy tiếng Trung khó. Chiều thứ Tư họ học ở thư viện. Đại Vĩ dạy Vương Minh tiếng Anh, Vương Minh dạy Đại Vĩ tiếng Trung.' },
        { text: '{李老师|Lǐ lǎoshī}{在|zài}{大学|dàxué}{教|jiāo}{汉语|Hànyǔ}。{她|tā}{的|de}{班|bān}{有|yǒu}{二十|èrshí}{个|ge}{学生|xuésheng}。{她|tā}{每天|měi tiān}{上午|shàngwǔ}{上课|shàngkè}，{下午|xiàwǔ}{有时候|yǒu shíhou}{在|zài}{学校|xuéxiào}{工作|gōngzuò}，{有时候|yǒu shíhou}{回家|huíjiā}。', ro: 'Lǐ lǎoshī zài dàxué jiāo Hànyǔ. Tā de bān yǒu èrshí ge xuésheng. Tā měi tiān shàngwǔ shàngkè, xiàwǔ yǒu shíhou zài xuéxiào gōngzuò, yǒu shíhou huíjiā.', vi: 'Cô Lý dạy tiếng Trung ở trường đại học. Lớp cô có 20 sinh viên. Sáng nào cô cũng lên lớp, buổi chiều có lúc làm việc ở trường, có lúc về nhà.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 12',
      items: [
        m('Chữ nào nghĩa là "khó"?', ['忙', '难', '课', '班'], 1, '难 nán = khó. 忙 là bận, 课 là tiết học, 班 là lớp.'),
        m('Chữ 住 (sống) gồm hai phần nào?', ['亻 + 主', '亻 + 乍', '木 + 交', '讠 + 果'], 0, '亻 + 主 = 住. 亻 + 乍 = 作, 木 + 交 = 校, 讠 + 果 = 课.'),
        m('Trong 睡觉, chữ 觉 đọc thế nào?', ['jué', 'jiāo', 'jiào', 'xué'], 2, '睡觉 đọc shuìjiào. Trong 觉得 mới đọc jué. jiāo là âm của 教 (dạy), xué là 学.'),
        m('Chữ nào điền vào 工（　） để thành "công việc"?', ['作', '做', '昨', '坐'], 0, '工作 viết với 作. 做 cùng âm, cùng nghĩa nhưng không dùng trong từ này; 昨 là hôm qua, 坐 là ngồi.'),
        m('Âm Hán Việt của 课 là gì?', ['QUẢ', 'HIỆU', 'NGỮ', 'KHOÁ'], 3, '课 kè = KHOÁ (khoá học). HIỆU là 校, QUẢ là 果, NGỮ là 语.'),
        m('Bộ 忄 (lòng) nằm ở chữ nào?', ['作', '忙', '校', '难'], 1, '忙 = 忄 + 亡. 作 có 亻, 校 có 木, 难 có 又.'),
        m('Chữ nào có 见 (thấy) ở dưới?', ['学', '觉', '教', '习'], 1, '觉 (cảm thấy) có 见. 学 có 子 ở dưới; 教 có 攵 bên phải.'),
        m('Biển ghi 小学. Đây là đâu?', ['trường đại học', 'lớp học nhỏ', 'học sinh nhỏ', 'trường tiểu học'], 3, '小学 = trường tiểu học. Đại học là 大学; "học sinh tiểu học" là 小学生.'),
        m('Chữ 教 trong 她教我汉语 đọc thế nào?', ['jiāo', 'jiào', 'jué', 'xiào'], 0, 'Động từ "dạy" đọc thanh 1: jiāo. Đọc jiào khi ở trong 教室.'),
        m('Từ nào nghĩa là "học tập"?', ['学校', '学生', '学习', '上学'], 2, '学 + 习 = học tập. 学校 là trường, 学生 là học sinh, 上学 là đi học.'),
      ],
    },
    {
      t: 'write',
      id: 'b12-viet-chu',
      title: 'Tập viết 12 chữ của Bài 12',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 忄 viết hai chấm trước, nét sổ sau; 班 viết từ trái sang phải, phần giữa có hai nét; 攵 bên phải chữ 教 có bốn nét.',
      chars: ['习', '工', '忙', '作', '住', '觉', '校', '课', '班', '难', '做', '教'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b12-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 12 — kiểu đề HSK 1',
  goal: 'Nghe đúng nghề nghiệp, nơi làm việc, nơi ở, ai dạy ai và cảm nhận của người nói.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 điền bảng **ai – làm gì – ở đâu**. Lần 2 kiểm lại từng ô. Làm câu hỏi xong mới mở **lời thoại**.',
        'Trong một đoạn thường có nhiều người. Nghe thấy **我爸爸, 他哥哥…** thì xuống dòng mới ngay.',
        'Câu hỏi A不A (难不难) chỉ là câu hỏi. Đáp án nằm ở câu **trả lời**: 难 hay 不难.',
        'Phân biệt **教 jiāo** (dạy) và **叫 jiào** (tên là): thanh 1 ngang, thanh 4 rơi.',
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
      id: 'b12-nghe-1',
      title: 'Năm bức tranh về học và làm',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{她|tā}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', ro: 'Tā zài yīyuàn gōngzuò.', vi: 'Cô ấy làm việc ở bệnh viện.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{我|wǒ}{在|zài}{宿舍|sùshè}{看|kàn}{书|shū}。', ro: 'Wǒ zài sùshè kàn shū.', vi: 'Tôi đọc sách ở ký túc xá.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{她|tā}{今天|jīntiān}{很|hěn}{累|lèi}。', ro: 'Tā jīntiān hěn lèi.', vi: 'Hôm nay cô ấy mệt.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{他|tā}{是|shì}{司机|sījī}。', ro: 'Tā shì sījī.', vi: 'Anh ấy là tài xế.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{老师|lǎoshī}{教|jiāo}{学生|xuésheng}{汉语|Hànyǔ}。', ro: 'Lǎoshī jiāo xuésheng Hànyǔ.', vi: 'Cô giáo dạy học sinh tiếng Trung.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một nữ bác sĩ mặc áo blouse trắng khám cho bệnh nhân.', ['Đúng (√)', 'Sai (×)'], 0, '在医院工作 = làm việc ở bệnh viện → khớp.'),
        m('Câu 2 — Tranh: một nam sinh nằm trên giường ngủ say.', ['Đúng (√)', 'Sai (×)'], 1, '看书 = đọc sách. Ngủ là 睡觉.'),
        m('Câu 3 — Tranh: một cô gái tươi cười nhảy lên.', ['Đúng (√)', 'Sai (×)'], 1, '很累 = mệt. Cô gái trong tranh thì vui: 高兴.'),
        m('Câu 4 — Tranh: một người đàn ông cầm vô lăng xe buýt.', ['Đúng (√)', 'Sai (×)'], 0, '司机 = tài xế → khớp.'),
        m('Câu 5 — Tranh: cô giáo đứng cạnh bảng viết "你好", học sinh ngồi nghe.', ['Đúng (√)', 'Sai (×)'], 0, '教学生汉语 = dạy học sinh tiếng Trung → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b12-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh nghề, nơi chốn hoặc cảm nhận trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{姐姐|jiějie}{做|zuò}{什么|shénme}{工作|gōngzuò}？{她|tā}{是|shì}{老师|lǎoshī}{吗|ma}？', ro: 'Nǐ jiějie zuò shénme gōngzuò? Tā shì lǎoshī ma?', vi: 'Chị bạn làm nghề gì? Là giáo viên à?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{不|bú}{是|shì}，{她|tā}{在|zài}{公司|gōngsī}{上班|shàngbān}。', ro: 'Bú shì, tā zài gōngsī shàngbān.', vi: 'Không, chị ấy làm ở công ty.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{住|zhù}{在|zài}{学校|xuéxiào}{里|li}{吗|ma}？', ro: 'Nǐ zhù zài xuéxiào li ma?', vi: 'Bạn sống trong trường à?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{不|bù}，{我|wǒ}{住|zhù}{在|zài}{家|jiā}{里|li}，{我|wǒ}{家|jiā}{很|hěn}{近|jìn}。', ro: 'Bù, wǒ zhù zài jiā li, wǒ jiā hěn jìn.', vi: 'Không, tôi sống ở nhà, nhà tôi gần.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{今天|jīntiān}{的|de}{作业|zuòyè}{难|nán}{不|bu}{难|nán}？', ro: 'Jīntiān de zuòyè nán bu nán?', vi: 'Bài tập hôm nay có khó không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{不|bù}{难|nán}，{作业|zuòyè}{很|hěn}{多|duō}，{我|wǒ}{很|hěn}{累|lèi}。', ro: 'Bù nán, zuòyè hěn duō, wǒ hěn lèi.', vi: 'Không khó, bài tập nhiều, tôi mệt.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{谁|shéi}{教|jiāo}{你|nǐ}{英语|Yīngyǔ}？', ro: 'Shéi jiāo nǐ Yīngyǔ?', vi: 'Ai dạy bạn tiếng Anh?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{我|wǒ}{哥哥|gēge}{教|jiāo}{我|wǒ}，{他|tā}{是|shì}{英语|Yīngyǔ}{老师|lǎoshī}。', ro: 'Wǒ gēge jiāo wǒ, tā shì Yīngyǔ lǎoshī.', vi: 'Anh trai tôi dạy tôi, anh ấy là giáo viên tiếng Anh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Chị của người nữ làm việc ở đâu?', ['ở trường học', 'ở công ty', 'ở bệnh viện'], 1, '不是（老师），她在公司上班. Trường học là phỏng đoán của người hỏi.'),
        m('Cặp 2: Người nam sống ở đâu?', ['ở nhà', 'ở trường', 'ở ký túc xá'], 0, '不，我住在家里: 不 loại 学校里.'),
        m('Cặp 3: Người nữ thấy bài tập hôm nay thế nào?', ['khó', 'thú vị', 'nhiều'], 2, '不难，作业很多. Bài không khó, chỉ nhiều.'),
        m('Cặp 4: Ai dạy người nam tiếng Anh?', ['chị gái', 'anh trai', 'bạn học'], 1, '我哥哥教我.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Anna và Đại Vĩ nói chuyện học' },
    {
      t: 'listen',
      id: 'b12-nghe-3',
      title: 'Anna gặp Đại Vĩ ở quán ăn',
      lines: [
        { who: '安娜', voice: 'zh-nu', text: '{大伟|Dàwěi}，{你|nǐ}{今天|jīntiān}{忙|máng}{不|bu}{忙|máng}？', ro: 'Dàwěi, nǐ jīntiān máng bu máng?', vi: 'Đại Vĩ, hôm nay bạn có bận không?' },
        { who: '大伟', voice: 'zh-nam', text: '{很|hěn}{忙|máng}。{我|wǒ}{上午|shàngwǔ}{上课|shàngkè}，{下午|xiàwǔ}{在|zài}{图书馆|túshūguǎn}{教|jiāo}{王明|Wáng Míng}{英语|Yīngyǔ}。', ro: 'Hěn máng. Wǒ shàngwǔ shàngkè, xiàwǔ zài túshūguǎn jiāo Wáng Míng Yīngyǔ.', vi: 'Bận lắm. Sáng mình lên lớp, chiều dạy Vương Minh tiếng Anh ở thư viện.' },
        { who: '安娜', voice: 'zh-nu', text: '{你|nǐ}{教|jiāo}{他|tā}{英语|Yīngyǔ}，{他|tā}{教|jiāo}{不|bu}{教|jiāo}{你|nǐ}{汉语|Hànyǔ}？', ro: 'Nǐ jiāo tā Yīngyǔ, tā jiāo bu jiāo nǐ Hànyǔ?', vi: 'Bạn dạy cậu ấy tiếng Anh, thế cậu ấy có dạy bạn tiếng Trung không?' },
        { who: '大伟', voice: 'zh-nam', text: '{教|jiāo}。{他|tā}{星期三|xīngqīsān}{和|hé}{星期五|xīngqīwǔ}{教|jiāo}{我|wǒ}。', ro: 'Jiāo. Tā xīngqīsān hé xīngqīwǔ jiāo wǒ.', vi: 'Có. Thứ Tư và thứ Sáu cậu ấy dạy mình.' },
        { who: '安娜', voice: 'zh-nu', text: '{你|nǐ}{觉得|juéde}{他|tā}{教|jiāo}{汉语|Hànyǔ}{有|yǒu}{没有|méiyǒu}{意思|yìsi}？', ro: 'Nǐ juéde tā jiāo Hànyǔ yǒu méiyǒu yìsi?', vi: 'Bạn thấy cậu ấy dạy tiếng Trung có thú vị không?' },
        { who: '大伟', voice: 'zh-nam', text: '{非常|fēicháng}{有意思|yǒu yìsi}。{你|nǐ}{也|yě}{来|lái}{吗|ma}？', ro: 'Fēicháng yǒu yìsi. Nǐ yě lái ma?', vi: 'Rất thú vị. Bạn cũng đến chứ?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{想|xiǎng}{去|qù}。{你们|nǐmen}{几|jǐ}{点|diǎn}{学|xué}？', ro: 'Wǒ xiǎng qù. Nǐmen jǐ diǎn xué?', vi: 'Mình muốn đi. Các bạn học lúc mấy giờ?' },
        { who: '大伟', voice: 'zh-nam', text: '{下午|xiàwǔ}{两|liǎng}{点|diǎn}，{在|zài}{图书馆|túshūguǎn}{见|jiàn}！', ro: 'Xiàwǔ liǎng diǎn, zài túshūguǎn jiàn!', vi: 'Hai giờ chiều, gặp ở thư viện nhé!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('大伟下午做什么？', ['上课', '教王明英语', '睡觉'], 1, '下午在图书馆教王明英语. 上课 là buổi sáng.'),
        m('王明教大伟什么？', ['汉语', '英语', '不教他'], 0, 'Anna hỏi 他教不教你汉语？, Đại Vĩ đáp 教.'),
        m('王明星期几教大伟？', ['星期一和星期三', '星期五和星期六', '星期三和星期五'], 2, '他星期三和星期五教我.'),
        m('他们在哪儿学习？', ['教室', '饭馆', '图书馆'], 2, '在图书馆见. 饭馆 là chỗ hai người đang nói chuyện.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Cô Lý kể về gia đình và công việc' },
    {
      t: 'listen',
      id: 'b12-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Cô Lý tự giới thiệu với lớp mới. Kẻ bảng: ai — làm gì — ở đâu.',
      lines: [
        { who: '李老师', voice: 'zh-nu', text: '{你们|nǐmen}{好|hǎo}！{我|wǒ}{姓|xìng}{李|Lǐ}，{我|wǒ}{在|zài}{大学|dàxué}{教|jiāo}{汉语|Hànyǔ}。', ro: 'Nǐmen hǎo! Wǒ xìng Lǐ, wǒ zài dàxué jiāo Hànyǔ.', vi: 'Chào các em! Cô họ Lý, cô dạy tiếng Trung ở trường đại học.' },
        { who: '李老师', voice: 'zh-nu', text: '{我|wǒ}{家|jiā}{有|yǒu}{四|sì}{口|kǒu}{人|rén}。{我|wǒ}{先生|xiānsheng}{在|zài}{公司|gōngsī}{工作|gōngzuò}，{他|tā}{每天|měi tiān}{都|dōu}{很|hěn}{忙|máng}。', ro: 'Wǒ jiā yǒu sì kǒu rén. Wǒ xiānsheng zài gōngsī gōngzuò, tā měi tiān dōu hěn máng.', vi: 'Nhà cô có bốn người. Chồng cô làm ở công ty, ngày nào cũng bận.' },
        { who: '李老师', voice: 'zh-nu', text: '{我|wǒ}{儿子|érzi}{是|shì}{大学生|dàxuéshēng}，{他|tā}{住|zhù}{在|zài}{上海|Shànghǎi}。{我|wǒ}{女儿|nǚ\'ér}{在|zài}{中学|zhōngxué}{上学|shàngxué}，{她|tā}{住|zhù}{在|zài}{家|jiā}{里|li}。', ro: "Wǒ érzi shì dàxuéshēng, tā zhù zài Shànghǎi. Wǒ nǚ'ér zài zhōngxué shàngxué, tā zhù zài jiā li.", vi: 'Con trai cô là sinh viên, sống ở Thượng Hải. Con gái cô học trung học, sống ở nhà.' },
        { who: '李老师', voice: 'zh-nu', text: '{我|wǒ}{上午|shàngwǔ}{上课|shàngkè}，{下午|xiàwǔ}{常常|chángcháng}{在|zài}{学校|xuéxiào}{工作|gōngzuò}。{晚上|wǎnshang}{我|wǒ}{在|zài}{家|jiā}{看|kàn}{书|shū}。', ro: 'Wǒ shàngwǔ shàngkè, xiàwǔ chángcháng zài xuéxiào gōngzuò. Wǎnshang wǒ zài jiā kàn shū.', vi: 'Buổi sáng cô lên lớp, buổi chiều thường làm việc ở trường. Buổi tối cô đọc sách ở nhà.' },
        { who: '李老师', voice: 'zh-nu', text: '{我|wǒ}{觉得|juéde}{我|wǒ}{的|de}{工作|gōngzuò}{非常|fēicháng}{有意思|yǒu yìsi}，{有时候|yǒu shíhou}{也|yě}{很|hěn}{累|lèi}。', ro: 'Wǒ juéde wǒ de gōngzuò fēicháng yǒu yìsi, yǒu shíhou yě hěn lèi.', vi: 'Cô thấy công việc của mình rất thú vị, có lúc cũng mệt.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('李老师在哪儿工作？', ['大学', '中学', '公司'], 0, '我在大学教汉语. 公司 là chỗ chồng cô, 中学 là chỗ con gái học.'),
        m('李老师的先生忙不忙？', ['不忙', '很忙', '有时候忙'], 1, '他每天都很忙.'),
        m('李老师的儿子住在哪儿？', ['上海', '家里', '北京'], 0, '他住在上海. 住在家里 là con gái.'),
        m('李老师晚上做什么？', ['上课', '上网', '看书'], 2, '晚上我在家看书. 上课 là buổi sáng.'),
        m('她觉得她的工作有意思吗？', ['没有意思', '非常有意思', '不太有意思'], 1, '我觉得我的工作非常有意思.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b12-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 12 — nói về việc học, nghề nghiệp, chỗ ở',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về học và làm; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tự giới thiệu việc học hoặc công việc của mình trong 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **做 zuò** · **住 zhù** (uốn lưỡi) · **教 jiāo** (thanh 1) · **觉得 juéde** · **认真 rènzhēn** · **作业 zuòyè**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 12.',
        'Cuối bài: trả lời 5 câu hỏi về **việc học, công việc thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b12-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu (不 ở giữa A不A đọc nhẹ). Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{你|nǐ}{忙|máng}{不|bu}{忙|máng}？', ipa: 'Nǐ máng bu máng?', vi: 'Bạn có bận không? — bu nhẹ, lướt nhanh' },
        { text: '{我|wǒ}{很|hěn}{累|lèi}。', ipa: 'Wǒ hěn lèi.', vi: 'Tôi mệt. — lèi rơi mạnh' },
        { text: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ipa: 'Nǐ zuò shénme gōngzuò?', vi: 'Bạn làm nghề gì? — zuò thẳng lưỡi' },
        { text: '{我|wǒ}{在|zài}{公司|gōngsī}{上班|shàngbān}。', ipa: 'Wǒ zài gōngsī shàngbān.', vi: 'Tôi làm ở công ty. — gōngsī 1–1' },
        { text: '{你|nǐ}{住|zhù}{在|zài}{哪儿|nǎr}？', ipa: 'Nǐ zhù zài nǎr?', vi: 'Bạn sống ở đâu? — zhù uốn lưỡi, zài thẳng lưỡi' },
        { text: '{我|wǒ}{住|zhù}{在|zài}{宿舍|sùshè}。', ipa: 'Wǒ zhù zài sùshè.', vi: 'Tôi sống ở ký túc xá. — sùshè: s rồi sh' },
        { text: '{李老师|Lǐ lǎoshī}{教|jiāo}{我们|wǒmen}{汉语|Hànyǔ}。', ipa: 'Lǐ lǎoshī jiāo wǒmen Hànyǔ.', vi: 'Cô Lý dạy chúng tôi tiếng Trung. — jiāo thanh 1' },
        { text: '{你|nǐ}{有|yǒu}{没有|méiyǒu}{时间|shíjiān}？', ipa: 'Nǐ yǒu méiyǒu shíjiān?', vi: 'Bạn có thời gian không?' },
        { text: '{我|wǒ}{觉得|juéde}{汉语|Hànyǔ}{不|bù}{难|nán}。', ipa: 'Wǒ juéde Hànyǔ bù nán.', vi: 'Tôi thấy tiếng Trung không khó. — juéde; bù nán' },
        { text: '{我|wǒ}{每天|měi tiān}{都|dōu}{做|zuò}{作业|zuòyè}。', ipa: 'Wǒ měi tiān dōu zuò zuòyè.', vi: 'Ngày nào tôi cũng làm bài tập. — zuò zuòyè: ba âm z, y' },
        { text: '{她|tā}{学习|xuéxí}{非常|fēicháng}{认真|rènzhēn}。', ipa: 'Tā xuéxí fēicháng rènzhēn.', vi: 'Cô ấy học rất chăm. — rènzhēn 4–1' },
        { text: '{我|wǒ}{常常|chángcháng}{在|zài}{图书馆|túshūguǎn}{看|kàn}{书|shū}。', ipa: 'Wǒ chángcháng zài túshūguǎn kàn shū.', vi: 'Tôi thường đọc sách ở thư viện. — chángcháng 2–2' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu về học và làm',
      items: [
        '**zh – z**: 住 **zhù** cong lưỡi, 做 **zuò** thẳng lưỡi. Tập: 我住在这儿，我做作业。 Wǒ zhù zài zhèr, wǒ zuò zuòyè.',
        '**r** trong 认真 **rèn**zhēn: cong lưỡi và rung nhẹ, không đọc thành "z" hay "d" của tiếng Việt.',
        '**觉得 juéde**: tròn môi ở **ü** (j + üe), chữ 得 đọc nhẹ. Đừng đọc thành "chuê đứa".',
        '**A不A** đọc liền một hơi, nhấn chữ đầu, lướt qua 不: **máng** bu máng.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói HSKK sơ cấp gần như luôn có câu về học hành hoặc công việc. Đọc mẫu đối đáp dưới đây. Thí sinh trả lời đủ ba ý: **làm gì – ở đâu – cảm thấy thế nào**.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ zuò shénme gōngzuò?', vi: 'Em làm nghề gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{是|shì}{大学生|dàxuéshēng}，{我|wǒ}{在|zài}{河内|Hénèi}{学习|xuéxí}。', ro: 'Wǒ shì dàxuéshēng, wǒ zài Hénèi xuéxí.', vi: 'Em là sinh viên, em học ở Hà Nội ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{住|zhù}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ zhù zài nǎr?', vi: 'Em sống ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{住|zhù}{在|zài}{学校|xuéxiào}{的|de}{宿舍|sùshè}，{房间|fángjiān}{很|hěn}{小|xiǎo}。', ro: 'Wǒ zhù zài xuéxiào de sùshè, fángjiān hěn xiǎo.', vi: 'Em sống ở ký túc xá của trường, phòng nhỏ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{谁|shéi}{教|jiāo}{你|nǐ}{汉语|Hànyǔ}？', ro: 'Shéi jiāo nǐ Hànyǔ?', vi: 'Ai dạy em tiếng Trung?' },
        { who: 'Thí sinh', role: 'candidate', text: '{阮|Ruǎn}{老师|lǎoshī}{教|jiāo}{我|wǒ}。{她|tā}{教|jiāo}{汉语|Hànyǔ}{很|hěn}{有意思|yǒu yìsi}。', ro: 'Ruǎn lǎoshī jiāo wǒ. Tā jiāo Hànyǔ hěn yǒu yìsi.', vi: 'Cô Nguyễn dạy em. Cô dạy tiếng Trung rất thú vị ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{觉得|juéde}{汉语|Hànyǔ}{难|nán}{不|bu}{难|nán}？', ro: 'Nǐ juéde Hànyǔ nán bu nán?', vi: 'Em thấy tiếng Trung có khó không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{觉得|juéde}{不|bú}{太|tài}{难|nán}，{也|yě}{非常|fēicháng}{有意思|yǒu yìsi}。{我|wǒ}{每天|měi tiān}{都|dōu}{学|xué}{一|yí}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ juéde bú tài nán, yě fēicháng yǒu yìsi. Wǒ měi tiān dōu xué yí ge xiǎoshí.', vi: 'Em thấy không khó lắm, cũng rất thú vị. Ngày nào em cũng học một tiếng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{常常|chángcháng}{在|zài}{哪儿|nǎr}{学习|xuéxí}？', ro: 'Nǐ chángcháng zài nǎr xuéxí?', vi: 'Em thường học ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{有时候|yǒu shíhou}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}，{有时候|yǒu shíhou}{在|zài}{宿舍|sùshè}{学习|xuéxí}。', ro: 'Wǒ yǒu shíhou zài túshūguǎn xuéxí, yǒu shíhou zài sùshè xuéxí.', vi: 'Có lúc em học ở thư viện, có lúc học ở ký túc xá ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về học và làm',
      items: [
        'Hỏi A不A thì **lặp lại tính từ** khi đáp: 难不难？ → **很难** hoặc **不难**. Đáp 是 là lạc.',
        'Chưa đi làm thì nói 我是学生。 Wǒ shì xuésheng. Đi làm rồi thì nói nơi làm: 我在公司工作。 Wǒ zài gōngsī gōngzuò.',
        'Không nhớ tên nghề bằng tiếng Trung thì nói nơi chốn. Đúng ngữ pháp vẫn hơn đúng tên nghề.',
        'Thêm một câu bắt đầu bằng **我觉得…** ở cuối. Giám khảo nghe được ý kiến riêng của bạn.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình**, rồi nghe lại để kiểm tra nơi chốn đã đứng trước động từ chưa. Sau đó thử nói liền 40 giây: **bạn làm gì → ở đâu → sống ở đâu → mỗi ngày học tiếng Trung lúc nào → bạn thấy thế nào**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{做|zuò}{什么|shénme}{工作|gōngzuò}？', ro: 'Nǐ zuò shénme gōngzuò?', vi: 'Bạn làm nghề gì? → 我是…，在…工作 / 学习。' },
        { en: '{你|nǐ}{住|zhù}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ zhù zài nǎr?', vi: 'Bạn sống ở đâu? → 我住在…。' },
        { en: '{谁|shéi}{教|jiāo}{你|nǐ}{汉语|Hànyǔ}？', ro: 'Shéi jiāo nǐ Hànyǔ?', vi: 'Ai dạy bạn tiếng Trung? → …教我汉语。' },
        { en: '{你|nǐ}{每天|měi tiān}{忙|máng}{不|bu}{忙|máng}？', ro: 'Nǐ měi tiān máng bu máng?', vi: 'Ngày nào bạn cũng bận chứ? → 我很忙 / 不忙，我…。' },
        { en: '{你|nǐ}{觉得|juéde}{汉语|Hànyǔ}{难|nán}{不|bu}{难|nán}？', ro: 'Nǐ juéde Hànyǔ nán bu nán?', vi: 'Bạn thấy tiếng Trung có khó không? → 我觉得…。' },
      ],
    },
    {
      t: 'speak',
      id: 'b12-noi-ghi-am',
      part: '1',
      questions: ['你做什么工作？', '你住在哪儿？', '谁教你汉语？', '你每天忙不忙？', '你觉得汉语难不难？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b12-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 12 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 12: hỏi nghề, đặt nơi chốn và các từ nhỏ đúng chỗ, dùng 住在, 教 + người + môn, câu hỏi A不A và đọc hiểu một đoạn kể về việc học, việc làm.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu hỏi có/không nhận cả hai kiểu: …吗 và A不A.',
        'Ô pinyin: gõ **có dấu** (zuòyè) hoặc **dạng số** (zuo4ye4).',
        'Công thức cốt lõi: **做什么工作** · **(常常/都/也/不) + 在 + nơi + V** · **住在 + nơi** · **教 + người + môn** · **A不A**.',
        'Đạt ≥ 80% → sang Bài 13. Dưới 70% → ôn kỹ Ngữ pháp ② (từ nhỏ trước 在) và ⑤ (A不A không có 吗).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b12-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '做什么工作 · 在 + nơi + V · 住在 · 教 + người + môn · A不A · 觉得',
      items: [
        { q: 'Bạn làm nghề gì?', answers: ['你做什么工作？', '您做什么工作？', '你的工作是什么？'], hint: '做 · 什么 · 工作' },
        { q: 'Mẹ tôi dạy tiếng Anh ở trường tiểu học.', answers: ['我妈妈在小学教英语。', '我的妈妈在小学教英语。'], hint: '在小学 · 教 · 英语' },
        { q: 'Tôi thường làm bài tập ở thư viện.', answers: ['我常常在图书馆做作业。', '我常在图书馆做作业。'], hint: '常常 · 在图书馆 · 做作业' },
        { q: 'Bạn sống ở đâu?', answers: ['你住在哪儿？', '你住在哪里？', '你住哪儿？', '您住在哪儿？'], hint: '住在 · 哪儿' },
        { q: 'Cô Lý dạy chúng tôi tiếng Trung.', answers: ['李老师教我们汉语。', '李老师教我们中文。'], hint: '教 · 我们 · 汉语' },
        { q: 'Bạn có mệt không?', answers: ['你累不累？', '你累吗？'], hint: '累' },
        { q: 'Chiều nay bạn có tiết không?', answers: ['你今天下午有没有课？', '今天下午你有没有课？', '你今天下午有课吗？', '今天下午你有课吗？'], hint: '今天下午 · 有没有 · 课' },
        { q: 'Tôi thấy tiếng Trung không khó.', answers: ['我觉得汉语不难。', '我觉得中文不难。', '我不觉得汉语难。'], hint: '觉得 · 汉语 · 不难' },
        { q: 'Anh trai tôi làm việc ở công ty.', answers: ['我哥哥在公司工作。', '我哥哥在公司上班。', '我哥哥在一个公司工作。', '我哥哥在一个公司上班。'], hint: '在公司 · 工作 / 上班' },
        { q: 'Ngày nào tôi cũng đọc sách.', answers: ['我每天都看书。', '每天我都看书。'], hint: '每天 · 都 · 看书' },
        { q: 'Chúng tôi đều sống ở ký túc xá.', answers: ['我们都住在宿舍。', '我们都住在宿舍里。', '我们都住宿舍。'], hint: '都 · 住在 · 宿舍' },
        { q: 'Cô ấy học rất chăm chỉ.', answers: ['她学习很认真。', '她学习非常认真。', '她很认真学习。'], hint: '学习 · 很 · 认真' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b12-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '做 zuò · 住 zhù · 觉得 juéde · 教 jiāo',
      items: [
        { q: '做 (làm)', answers: py('zuò', 'zuo4'), hint: 'thanh 4, z thẳng lưỡi' },
        { q: '住 (sống)', answers: py('zhù', 'zhu4'), hint: 'thanh 4, zh uốn lưỡi' },
        { q: '教 (dạy — động từ)', answers: py('jiāo', 'jiao1'), hint: 'thanh 1' },
        { q: '觉得 (thấy, cho là)', answers: py('juéde', 'jue2de', 'jue2de5', 'jué de', 'jue2 de', 'jue2 de5'), hint: '2 + nhẹ' },
        { q: '工作 (làm việc)', answers: py('gōngzuò', 'gong1zuo4', 'gōng zuò', 'gong1 zuo4'), hint: '1 + 4' },
        { q: '作业 (bài tập)', answers: py('zuòyè', 'zuo4ye4', 'zuò yè', 'zuo4 ye4'), hint: '4 + 4' },
        { q: '认真 (chăm chỉ)', answers: py('rènzhēn', 'ren4zhen1', 'rèn zhēn', 'ren4 zhen1'), hint: '4 + 1' },
        { q: '每天 (mỗi ngày)', answers: py('měi tiān', 'mei3 tian1', 'měitiān', 'mei3tian1'), hint: '3 + 1' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b12-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 她在小学（　）学生英语。', ['学', '做', '教', '叫'], 2, '教 + người (学生) + môn (英语). 学 là học; 叫 jiào nghe gần giống nhưng nghĩa là "tên là, gọi".'),
        m('Chọn từ đúng: 我（　）在宿舍，不住在家里。', ['做', '住', '坐', '在'], 1, 'Vế sau có 不住在 → vế trước là 住在. 做 là làm, 坐 là ngồi; 在在 không có nghĩa.'),
        m('A: 你忙不忙？ B: （　）。', ['不忙', '不是', '没有', '不在'], 0, 'Hỏi 忙不忙 thì đáp 忙 hoặc 不忙.'),
        m('Bạn muốn biết nghề của người đối diện, hỏi lịch sự:', ['您想做什么？', '您住在哪儿？', '您做什么工作？', '您是谁？'], 2, '做什么工作 hỏi nghề. 您住在哪儿 hỏi chỗ ở, 您是谁 hỏi là ai (nghe hơi cụt), 您想做什么 hỏi muốn làm gì.'),
        m('Câu nào **sai**?', ['我每天学习在图书馆。', '我每天在图书馆学习。', '我每天都在图书馆学习。', '我有时候在图书馆学习。'], 0, 'Nơi chốn phải đứng trước 学习.'),
        m('我觉得这本书没有意思。 Người nói thấy quyển sách thế nào?', ['thú vị', 'khó', 'đắt', 'chán'], 3, '没有意思 = không thú vị, chán. Khó là 难, đắt là 贵.'),
        m('"Lớp chúng tôi có 20 học sinh." Câu nào đúng?', ['我们班在二十个学生。', '我们班有二十个学生。', '我们班是二十学生。', '二十个学生有我们班。'], 1, 'Nơi chốn/tập thể + 有 + số + 个 + người.'),
        m('Vương Minh dạy Đại Vĩ tiếng Trung. Câu nào đúng?', ['大伟教王明汉语。', '王明教大伟汉语。', '王明教汉语大伟。', '王明给大伟教。'], 1, 'Người dạy + 教 + người học + môn.'),
        m('Hỏi 他是不是医生？ Anh ấy là tài xế. Đáp:', ['没有，他是司机。', '是，他是司机。', '不在，他是司机。', '不是，他是司机。'], 3, '是不是 đáp 是 hoặc 不是. Anh ấy không phải bác sĩ nên là 不是.'),
        m('"Có lúc tôi đi bộ, có lúc tôi đi xe buýt." Bắt đầu mỗi vế bằng:', ['有时候', '什么时候', '每天都', '现在'], 0, '有时候…，有时候… = có lúc…, có lúc…. 什么时候 là câu hỏi.'),
        m('Điền: 我和安娜（　）住在宿舍。 (đều)', ['也', '和', '都', '每天'], 2, '都 = đều, tóm lại nhiều người ở trước. 也 là cũng.'),
        m('Câu nào hỏi **đúng**?', ['你有不有英语课本？', '你有没有英语课本吗？', '你没有有英语课本？', '你有没有英语课本？'], 3, '有 đi với 没有, và không thêm 吗.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b12-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Con trai cô ấy làm nghề gì?', chips: ['{她|tā}', '{儿子|érzi}', '{做|zuò}', '{什么|shénme}', '{工作|gōngzuò}', '{吗|ma}'], answer: ['{她|tā}', '{儿子|érzi}', '{做|zuò}', '{什么|shénme}', '{工作|gōngzuò}'], ro: 'Tā érzi zuò shénme gōngzuò?' },
        { vi: 'Bố mẹ tôi đều sống ở Việt Nam.', chips: ['{我|wǒ}', '{爸爸|bàba}', '{妈妈|māma}', '{都|dōu}', '{住|zhù}', '{在|zài}', '{越南|Yuènán}', '{工作|gōngzuò}'], answer: ['{我|wǒ}', '{爸爸|bàba}', '{妈妈|māma}', '{都|dōu}', '{住|zhù}', '{在|zài}', '{越南|Yuènán}'], ro: 'Wǒ bàba māma dōu zhù zài Yuènán.' },
        { vi: 'Ai dạy các bạn tiếng Trung?', chips: ['{谁|shéi}', '{教|jiāo}', '{你们|nǐmen}', '{汉语|Hànyǔ}', '{吗|ma}'], answer: ['{谁|shéi}', '{教|jiāo}', '{你们|nǐmen}', '{汉语|Hànyǔ}'], ro: 'Shéi jiāo nǐmen Hànyǔ?' },
        { vi: 'Bạn có đến thư viện không?', chips: ['{你|nǐ}', '{去|qù}', '{不|bu}', '{去|qù}', '{图书馆|túshūguǎn}', '{吗|ma}'], answer: ['{你|nǐ}', '{去|qù}', '{不|bu}', '{去|qù}', '{图书馆|túshūguǎn}'], ro: 'Nǐ qù bu qù túshūguǎn?' },
        { vi: 'Có lúc cô ấy lên mạng ở ký túc xá.', chips: ['{她|tā}', '{有时候|yǒu shíhou}', '{在|zài}', '{宿舍|sùshè}', '{上网|shàngwǎng}', '{住|zhù}'], answer: ['{她|tā}', '{有时候|yǒu shíhou}', '{在|zài}', '{宿舍|sùshè}', '{上网|shàngwǎng}'], alt: [['{有时候|yǒu shíhou}', '{她|tā}', '{在|zài}', '{宿舍|sùshè}', '{上网|shàngwǎng}']], ro: 'Tā yǒu shíhou zài sùshè shàngwǎng.' },
        { vi: 'Tôi thấy công việc của tôi thú vị.', chips: ['{我|wǒ}', '{觉得|juéde}', '{我|wǒ}', '{的|de}', '{工作|gōngzuò}', '{很|hěn}', '{有意思|yǒu yìsi}', '{想|xiǎng}'], answer: ['{我|wǒ}', '{觉得|juéde}', '{我|wǒ}', '{的|de}', '{工作|gōngzuò}', '{很|hěn}', '{有意思|yǒu yìsi}'], ro: 'Wǒ juéde wǒ de gōngzuò hěn yǒu yìsi.' },
        { vi: 'Cô giáo cho chúng tôi nhiều bài tập.', chips: ['{老师|lǎoshī}', '{给|gěi}', '{我们|wǒmen}', '{很|hěn}', '{多|duō}', '{作业|zuòyè}', '{教|jiāo}'], answer: ['{老师|lǎoshī}', '{给|gěi}', '{我们|wǒmen}', '{很|hěn}', '{多|duō}', '{作业|zuòyè}'], ro: 'Lǎoshī gěi wǒmen hěn duō zuòyè.' },
        { vi: 'Chủ nhật bố tôi không làm việc ở bệnh viện.', chips: ['{我|wǒ}', '{爸爸|bàba}', '{星期天|xīngqītiān}', '{不|bú}', '{在|zài}', '{医院|yīyuàn}', '{工作|gōngzuò}', '{没有|méiyǒu}'], answer: ['{我|wǒ}', '{爸爸|bàba}', '{星期天|xīngqītiān}', '{不|bú}', '{在|zài}', '{医院|yīyuàn}', '{工作|gōngzuò}'], alt: [['{星期天|xīngqītiān}', '{我|wǒ}', '{爸爸|bàba}', '{不|bú}', '{在|zài}', '{医院|yīyuàn}', '{工作|gōngzuò}']], ro: 'Wǒ bàba xīngqītiān bú zài yīyuàn gōngzuò.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b12-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '什么 + 工作 · 在 + nơi trước V · 教 + người + môn · A不A không 吗',
      items: [
        { q: '~~你做工作什么？~~ (Bạn làm nghề gì?)', answers: ['你做什么工作？'], hint: '什么 đứng trước danh từ' },
        { q: '~~我哥哥工作在公司。~~ (Anh trai tôi làm ở công ty.)', answers: ['我哥哥在公司工作。'], hint: 'Chỉ 住 mới để nơi chốn ra sau' },
        { q: '~~你忙不忙吗？~~ (Bạn có bận không?)', answers: ['你忙不忙？', '你忙吗？'], hint: 'Hai cách hỏi, chỉ chọn một' },
        { q: '~~李老师教汉语我们。~~ (Cô Lý dạy chúng tôi tiếng Trung.)', answers: ['李老师教我们汉语。'], hint: 'Người trước, môn sau' },
        { q: '~~你有不有时间？~~ (Bạn có thời gian không?)', answers: ['你有没有时间？', '你有时间吗？'], hint: '有 đi với 没' },
        { q: '~~都我们住在宿舍。~~ (Chúng tôi đều sống ở ký túc xá.)', answers: ['我们都住在宿舍。'], hint: 'Vị trí của 都' },
        { q: '~~我在图书馆常常看书。~~ (Tôi thường đọc sách ở thư viện.)', answers: ['我常常在图书馆看书。'], hint: 'Từ nhỏ đứng trước 在' },
        { q: '~~我坐作业。~~ (Tôi làm bài tập.)', answers: ['我做作业。'], hint: 'Hai chữ zuò' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Việc học của Lan ở Bắc Kinh',
      intro: 'Lan tập viết một lá thư bằng tiếng Trung cho anh trai. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{哥哥|gēge}，{你|nǐ}{好|hǎo}！{你|nǐ}{工作|gōngzuò}{忙|máng}{不|bu}{忙|máng}？{我|wǒ}{现在|xiànzài}{在|zài}{北京|Běijīng}{学|xué}{汉语|Hànyǔ}，{住|zhù}{在|zài}{学校|xuéxiào}{的|de}{宿舍|sùshè}。{我们|wǒmen}{班|bān}{有|yǒu}{二十|èrshí}{个|ge}{学生|xuésheng}，{他们|tāmen}{都|dōu}{是|shì}{外国人|wàiguórén}。' },
        { label: 'B', text: '{李老师|Lǐ lǎoshī}{教|jiāo}{我们|wǒmen}{汉语|Hànyǔ}。{她|tā}{非常|fēicháng}{认真|rènzhēn}，{每天|měi tiān}{都|dōu}{给|gěi}{我们|wǒmen}{很|hěn}{多|duō}{作业|zuòyè}。{我|wǒ}{有时候|yǒu shíhou}{在|zài}{图书馆|túshūguǎn}{做|zuò}{作业|zuòyè}，{有时候|yǒu shíhou}{在|zài}{宿舍|sùshè}{做|zuò}。{安娜|Ānnà}{觉得|juéde}{汉语|Hànyǔ}{很|hěn}{难|nán}，{我|wǒ}{觉得|juéde}{不|bú}{太|tài}{难|nán}，{也|yě}{很|hěn}{有意思|yǒu yìsi}。' },
        { label: 'C', text: '{我|wǒ}{的|de}{朋友|péngyou}{王明|Wáng Míng}{是|shì}{北京|Běijīng}{人|rén}。{他|tā}{爸爸|bàba}{在|zài}{大学|dàxué}{工作|gōngzuò}，{妈妈|māma}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。{王明|Wáng Míng}{学|xué}{英语|Yīngyǔ}，{大伟|Dàwěi}{教|jiāo}{他|tā}。{哥哥|gēge}，{我们|wǒmen}{这儿|zhèr}{星期四|xīngqīsì}{考试|kǎoshì}，{我|wǒ}{去|qù}{准备|zhǔnbèi}{了|le}，{再见|zàijiàn}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b12-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('兰兰住在哪儿？', ['老师家', '饭馆旁边', '学校宿舍'], 2, 'Đoạn A: 住在学校的宿舍.'),
        m('兰兰在哪儿做作业？', ['有时候在图书馆，有时候在宿舍', '每天都在教室，不在图书馆', '每天都在宿舍，不去图书馆'], 0, 'Đoạn B: 有时候在图书馆做作业，有时候在宿舍做.'),
        m('谁觉得汉语很难？', ['兰兰', '安娜', '大伟'], 1, 'Đoạn B: 安娜觉得汉语很难，我觉得不太难.'),
        m('王明的妈妈在哪儿工作？', ['医院', '大学', '公司'], 0, 'Đoạn C: 他爸爸在大学工作，妈妈在医院工作.'),
        m('Câu nào **đúng** với bài đọc?', ['Lớp Lan có hai mươi người Việt.', 'Thứ Tư lớp Lan có bài kiểm tra.', 'Đại Vĩ dạy Vương Minh tiếng Anh.'], 2, 'Đoạn C: 王明学英语，大伟教他. Đoạn A nói cả lớp là người nước ngoài; kiểm tra là 星期四.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 12',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 12', 'Sang Bài 13 (sở thích và khả năng). Gọi 📞 CuongMini kể việc học của bạn trong 40 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Mỗi từ một ngăn" và bảng "Trước hay sau động từ?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② (từ nhỏ trước 在) và ⑤ (A不A), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_12: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
