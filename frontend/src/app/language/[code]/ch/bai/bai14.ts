/**
 * Bài 14 — HSK 1 · 天气: thời tiết, bốn mùa, nhiệt độ, 太…了, 真, 不太, 很 + tính từ, 下雨, …的时候, 多/别 + V (khoá CH).
 *
 * Phạm vi: từ Bài 1–13 + 天气, 怎么样, 雨, 下雨, 风, 高, 白天, 穿, 出去, 多 (trước động từ), 别, 真的.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 雪, 下雪, 刮风, 晴天, 阴天, 太阳, 度, 零下, 低, 暖和, 凉快, 春天, 夏天, 秋天, 冬天, 大衣, 雨伞, 带.
 * 怎么样 chỉ dùng để hỏi tình trạng (天气怎么样); các cách dùng khác học ở Bài 17 và 18. 少 shǎo (ít, hiếm khi) có chú trong câu.
 * Chưa dùng 比 (so sánh), 了 việc đã xong (Bài 15), 在…呢 (Bài 16), 一起/吧 (Bài 17), 有点儿 (Bài 18).
 *
 * Quy ước pinyin như Bài 0–13. 下雨 xià yǔ, 下雪 xià xuě, 刮风 guā fēng viết rời; 暖和 nuǎnhuo, 凉快 liángkuai nhẹ thanh cuối.
 *
 * Nhân vật như Bài 13. Sự thật mới chốt ở Bài 14:
 * - Bối cảnh tháng 11/2026 ở Bắc Kinh: ngày 6–8 độ, đêm quanh 0 độ; Hà Nội 25 độ. Lan chưa thấy tuyết bao giờ, rất muốn xem.
 * - Vương Minh thích mùa thu nhất. Anna thấy 2 độ không lạnh (mùa đông Nga −20 độ), sáng nào cũng chạy bộ.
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
  id: 'b14-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 天气 — Hôm nay lạnh không, có mưa không, mặc gì',
  goal: 'Hỏi và nói thời tiết hôm nay, nhiệt độ, bốn mùa; nói "quá…, thật…, không … lắm" và nhắc bạn mặc ấm, mang ô.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 14 học gì',
      items: [
        'Hỏi thời tiết: **今天天气怎么样？ Jīntiān tiānqì zěnmeyàng?** (Thời tiết hôm nay thế nào?) → **今天很冷。 Jīntiān hěn lěng.** Không có 是 ở giữa.',
        'Cảm thán: **太冷了！ Tài lěng le!** (Lạnh quá!) · **真热！ Zhēn rè!** (Nóng thật!) · **不太冷。 Bú tài lěng.** (Không lạnh lắm.)',
        'Mưa, tuyết, gió: **今天下雨。 Jīntiān xià yǔ.** · **明天不下雪。 Míngtiān bú xià xuě.** Không cần chủ ngữ "trời".',
        'Nhiệt độ: **今天多少度？ Jīntiān duōshao dù?** → **二十五度。 Èrshíwǔ dù.** · âm độ: **零下五度。 Língxià wǔ dù.**',
        'Nhắc nhau: **你多穿衣服！ Nǐ duō chuān yīfu!** (Bạn mặc nhiều vào!) · **别出去！ Bié chūqù!** (Đừng ra ngoài!)',
      ],
    },
    { t: 'h', text: 'Học xong Bài 14 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Buổi sáng trước khi ra khỏi phòng', 'Hỏi thời tiết, nhiệt độ, nhắc bạn mặc ấm', '今天天气怎么样？'],
        ['2. Kẹt mưa ở quán ăn', 'Nói trời mưa, mượn ô, hỏi ngày mai', '明天也下雨吗？'],
        ['3. Kể về bốn mùa', 'Nói thích mùa nào, vì sao', '北京的秋天不冷也不热。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Mỗi lần nghe một tính từ (冷, 热…), để ý chữ đứng **ngay trước** nó: 很, 太, 真 hay 不太. Chữ nhỏ ấy cho biết người nói cảm thấy tới mức nào.',
    },
    { t: 'h', text: 'Tình huống 1 — Hôm nay lạnh quá!' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tháng Mười một ở Bắc Kinh. Bảy giờ sáng, Lan vừa dậy. Anna đứng cạnh cửa, nhìn ra ngoài. Đây là mùa lạnh đầu tiên của Lan ở miền Bắc Trung Quốc.',
    },
    {
      t: 'dialogue',
      title: '今天天气怎么样？— Hôm nay thời tiết thế nào?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{安娜|Ānnà}，{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Ānnà, jīntiān tiānqì zěnmeyàng?', vi: 'Anna, hôm nay thời tiết thế nào?' },
        { who: '安娜 Anna', role: 'c', text: '{今天|jīntiān}{很|hěn}{冷|lěng}，{外边|wàibian}{刮风|guā fēng}。', ro: 'Jīntiān hěn lěng, wàibian guā fēng.', vi: 'Hôm nay lạnh, bên ngoài có gió.' },
        { who: '兰兰 Lan', role: 'a', text: '{今天|jīntiān}{多少|duōshao}{度|dù}？', ro: 'Jīntiān duōshao dù?', vi: 'Hôm nay bao nhiêu độ?' },
        { who: '安娜 Anna', role: 'c', text: '{现在|xiànzài}{两|liǎng}{度|dù}，{下午|xiàwǔ}{八|bā}{度|dù}。', ro: 'Xiànzài liǎng dù, xiàwǔ bā dù.', vi: 'Bây giờ hai độ, chiều tám độ.' },
        { who: '兰兰 Lan', role: 'a', text: '{两|liǎng}{度|dù}？{太|tài}{冷|lěng}{了|le}！{河内|Hénèi}{今天|jīntiān}{二十五|èrshíwǔ}{度|dù}。', ro: 'Liǎng dù? Tài lěng le! Hénèi jīntiān èrshíwǔ dù.', vi: 'Hai độ? Lạnh quá! Hà Nội hôm nay hai mươi lăm độ.' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{觉得|juéde}{两|liǎng}{度|dù}{不|bú}{太|tài}{冷|lěng}。{俄罗斯|Éluósī}{的|de}{冬天|dōngtiān}{零下|língxià}{二十|èrshí}{度|dù}！', ro: 'Wǒ juéde liǎng dù bú tài lěng. Éluósī de dōngtiān língxià èrshí dù!', vi: 'Mình thấy hai độ không lạnh lắm. Mùa đông ở Nga âm hai mươi độ!' },
        { who: '兰兰 Lan', role: 'a', text: '{真的|zhēn de}{吗|ma}？{零下|língxià}{二十|èrshí}{度|dù}，{我|wǒ}{不|bù}{能|néng}{出去|chūqù}！', ro: 'Zhēn de ma? Língxià èrshí dù, wǒ bù néng chūqù!', vi: 'Thật à? Âm hai mươi độ thì mình không ra ngoài được!' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{今天|jīntiān}{多|duō}{穿|chuān}{衣服|yīfu}，{穿|chuān}{大衣|dàyī}！', ro: 'Nǐ jīntiān duō chuān yīfu, chuān dàyī!', vi: 'Hôm nay bạn mặc nhiều vào, mặc áo khoác dày nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**今天很冷 jīntiān hěn lěng**: tính từ làm vị ngữ, phía trước có **很**, không có 是. Chữ 很 ở đây gần như chỉ để câu nghe tròn, không hẳn là "rất".',
        '**天气怎么样？ Tiānqì zěnmeyàng?** 怎么样 = thế nào, ra sao. Bài này học trong câu hỏi thời tiết, các cách dùng khác học ở Bài 17 và 18.',
        '**两度 liǎng dù**: hai độ dùng **两**. Số lớn hơn đọc như thường: 十二度, 二十二度.',
        '**太冷了！ Tài lěng le!** 太 … 了 ôm lấy tính từ. **不太冷 bú tài lěng** thì bỏ 了.',
        '**零下二十度 língxià èrshí dù** = âm hai mươi độ (dưới số không).',
        '**多穿衣服 duō chuān yīfu** = mặc nhiều áo vào. 多 đứng **trước** động từ, ngược với tiếng Việt.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Hôm nay thời tiết thế nào?' },
        { en: '{今天|jīntiān}{多少|duōshao}{度|dù}？', ro: 'Jīntiān duōshao dù?', vi: 'Hôm nay bao nhiêu độ?' },
        { en: '{太|tài}{冷|lěng}{了|le}！', ro: 'Tài lěng le!', vi: 'Lạnh quá!' },
        { en: '{我|wǒ}{觉得|juéde}{不|bú}{太|tài}{冷|lěng}。', ro: 'Wǒ juéde bú tài lěng.', vi: 'Tôi thấy không lạnh lắm.' },
        { en: '{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}！', ro: 'Nǐ duō chuān yīfu!', vi: 'Bạn mặc nhiều áo vào!' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Mưa rồi, có ô không?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Lan ăn trưa ở quán bà chủ. Buổi sáng trời còn nắng, vậy mà ăn xong thì bên ngoài đổ mưa. Lan không mang ô.',
    },
    {
      t: 'dialogue',
      title: '你有雨伞吗？— Cháu có ô không?',
      lines: [
        { who: '老板 Bà chủ quầy', role: 'c', text: '{兰兰|Lánlan}，{外边|wàibian}{下雨|xià yǔ}，{你|nǐ}{有|yǒu}{雨伞|yǔsǎn}{吗|ma}？', ro: 'Lánlan, wàibian xià yǔ, nǐ yǒu yǔsǎn ma?', vi: 'Lan ơi, ngoài trời mưa, cháu có ô không?' },
        { who: '兰兰 Lan', role: 'a', text: '{没有|méiyǒu}。{早上|zǎoshang}{是|shì}{晴天|qíngtiān}，{真|zhēn}{好|hǎo}！{现在|xiànzài}{下雨|xià yǔ}，{我|wǒ}{怎么|zěnme}{回|huí}{学校|xuéxiào}？', ro: 'Méiyǒu. Zǎoshang shì qíngtiān, zhēn hǎo! Xiànzài xià yǔ, wǒ zěnme huí xuéxiào?', vi: 'Không ạ. Buổi sáng trời nắng, đẹp thật! Giờ mưa thế này, cháu về trường thế nào đây?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{没关系|méi guānxi}，{我|wǒ}{这儿|zhèr}{有|yǒu}{雨伞|yǔsǎn}，{你|nǐ}{用|yòng}{我|wǒ}{的|de}。', ro: 'Méi guānxi, wǒ zhèr yǒu yǔsǎn, nǐ yòng wǒ de.', vi: 'Không sao, chỗ bác có ô, cháu dùng của bác đi.' },
        { who: '兰兰 Lan', role: 'a', text: '{太|tài}{谢谢|xièxie}{您|nín}{了|le}！{明天|míngtiān}{也|yě}{下雨|xià yǔ}{吗|ma}？', ro: 'Tài xièxie nín le! Míngtiān yě xià yǔ ma?', vi: 'Cháu cảm ơn bác nhiều quá! Ngày mai cũng mưa ạ?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{明天|míngtiān}{不|bú}{下雨|xià yǔ}，{明天|míngtiān}{是|shì}{晴天|qíngtiān}。{晚上|wǎnshang}{刮风|guā fēng}，{很|hěn}{冷|lěng}。', ro: 'Míngtiān bú xià yǔ, míngtiān shì qíngtiān. Wǎnshang guā fēng, hěn lěng.', vi: 'Mai không mưa, mai trời nắng. Buổi tối có gió, lạnh đấy.' },
        { who: '兰兰 Lan', role: 'a', text: '{老板|lǎobǎn}，{下雨|xià yǔ}{的|de}{时候|shíhou}{您|nín}{忙|máng}{不|bu}{忙|máng}？', ro: 'Lǎobǎn, xià yǔ de shíhou nín máng bu máng?', vi: 'Bác ơi, lúc trời mưa bác có bận không?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{不|bú}{太|tài}{忙|máng}，{下雨|xià yǔ}{的|de}{时候|shíhou}{人|rén}{很|hěn}{少|shǎo}。{别|bié}{走|zǒu}，{先|xiān}{喝|hē}{一|yì}{杯|bēi}{热|rè}{茶|chá}！', ro: 'Bú tài máng, xià yǔ de shíhou rén hěn shǎo. Bié zǒu, xiān hē yì bēi rè chá!', vi: 'Không bận lắm, lúc mưa ít khách. Đừng đi vội, uống cốc trà nóng đã!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**外边下雨 wàibian xià yǔ** = ngoài trời mưa. Tiếng Trung không nói "trời" khi mưa. 外边 chỉ là nơi chốn.',
        '**早上是晴天 zǎoshang shì qíngtiān**: 晴天 là **danh từ** (ngày nắng) nên dùng được với 是.',
        '**太谢谢您了 tài xièxie nín le** = cảm ơn bác nhiều quá. 太 … 了 dùng được với một số động từ chỉ cảm xúc.',
        '**下雨的时候 xià yǔ de shíhou** = lúc trời mưa. Cụm chỉ thời điểm đứng **trước**, 的时候 ở cuối cụm.',
        '**人很少 rén hěn shǎo** = người ít. 少 shǎo (ít) là trái nghĩa của 多 (nhiều); chữ này có trong 多少.',
        '**别走 bié zǒu** = đừng đi. 别 + động từ để can ngăn.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{外边|wàibian}{下雨|xià yǔ}。', ro: 'Wàibian xià yǔ.', vi: 'Ngoài trời mưa.' },
        { en: '{你|nǐ}{有|yǒu}{雨伞|yǔsǎn}{吗|ma}？', ro: 'Nǐ yǒu yǔsǎn ma?', vi: 'Bạn có ô không?' },
        { en: '{明天|míngtiān}{也|yě}{下雨|xià yǔ}{吗|ma}？', ro: 'Míngtiān yě xià yǔ ma?', vi: 'Ngày mai cũng mưa à?' },
        { en: '{明天|míngtiān}{是|shì}{晴天|qíngtiān}。', ro: 'Míngtiān shì qíngtiān.', vi: 'Ngày mai trời nắng.' },
        { en: '{下雨|xià yǔ}{的|de}{时候|shíhou}{我|wǒ}{不|bù}{出去|chūqù}。', ro: 'Xià yǔ de shíhou wǒ bù chūqù.', vi: 'Lúc trời mưa tôi không ra ngoài.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Bạn thích mùa nào?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ giữa hai tiết. Lan hỏi Vương Minh về bốn mùa ở Bắc Kinh, vì cô chưa từng thấy tuyết.',
    },
    {
      t: 'dialogue',
      title: '北京的冬天下雪吗？— Mùa đông Bắc Kinh có tuyết không?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{王明|Wáng Míng}，{北京|Běijīng}{的|de}{冬天|dōngtiān}{下雪|xià xuě}{吗|ma}？', ro: 'Wáng Míng, Běijīng de dōngtiān xià xuě ma?', vi: 'Vương Minh, mùa đông ở Bắc Kinh có tuyết không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{有时候|yǒu shíhou}{下雪|xià xuě}。{你们|nǐmen}{河内|Hénèi}{下|xià}{不|bu}{下雪|xià xuě}？', ro: 'Yǒu shíhou xià xuě. Nǐmen Hénèi xià bu xià xuě?', vi: 'Có lúc có. Còn Hà Nội các bạn có tuyết không?' },
        { who: '兰兰 Lan', role: 'a', text: '{河内|Hénèi}{不|bú}{下雪|xià xuě}。{我|wǒ}{很|hěn}{想|xiǎng}{看|kàn}{雪|xuě}！', ro: 'Hénèi bú xià xuě. Wǒ hěn xiǎng kàn xuě!', vi: 'Hà Nội không có tuyết. Mình rất muốn ngắm tuyết!' },
        { who: '王明 Vương Minh', role: 'b', text: '{十二月|shí\'èryuè}{和|hé}{一月|yīyuè}{最|zuì}{冷|lěng}。{下雪|xià xuě}{的|de}{时候|shíhou}，{我们|wǒmen}{出去|chūqù}{看|kàn}{雪|xuě}！', ro: "Shí'èryuè hé yīyuè zuì lěng. Xià xuě de shíhou, wǒmen chūqù kàn xuě!", vi: 'Tháng Mười hai và tháng Một lạnh nhất. Lúc nào có tuyết, bọn mình ra ngoài ngắm!' },
        { who: '兰兰 Lan', role: 'a', text: '{太|tài}{好|hǎo}{了|le}！{你|nǐ}{最|zuì}{喜欢|xǐhuan}{什么|shénme}{天气|tiānqì}？', ro: 'Tài hǎo le! Nǐ zuì xǐhuan shénme tiānqì?', vi: 'Tuyệt quá! Bạn thích thời tiết nào nhất?' },
        { who: '王明 Vương Minh', role: 'b', text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{秋天|qiūtiān}。{北京|Běijīng}{的|de}{秋天|qiūtiān}{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}，{很|hěn}{凉快|liángkuai}。', ro: 'Wǒ zuì xǐhuan qiūtiān. Běijīng de qiūtiān bù lěng yě bú rè, hěn liángkuai.', vi: 'Mình thích mùa thu nhất. Mùa thu Bắc Kinh không lạnh cũng không nóng, mát mẻ.' },
        { who: '兰兰 Lan', role: 'a', text: '{夏天|xiàtiān}{呢|ne}？{夏天|xiàtiān}{热|rè}{不|bu}{热|rè}？', ro: 'Xiàtiān ne? Xiàtiān rè bu rè?', vi: 'Còn mùa hè? Mùa hè có nóng không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{非常|fēicháng}{热|rè}！{夏天|xiàtiān}{常常|chángcháng}{三十五|sānshíwǔ}{度|dù}，{我|wǒ}{每天|měi tiān}{都|dōu}{去|qù}{游泳|yóuyǒng}。', ro: 'Fēicháng rè! Xiàtiān chángcháng sānshíwǔ dù, wǒ měi tiān dōu qù yóuyǒng.', vi: 'Nóng vô cùng! Mùa hè thường ba mươi lăm độ, ngày nào mình cũng đi bơi.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**北京的冬天 Běijīng de dōngtiān** = mùa đông **ở** Bắc Kinh. Nơi chốn + 的 + mùa. Trật tự ngược tiếng Việt.',
        '**下不下雪？ Xià bu xià xuě?** câu hỏi A不A: lặp chữ đầu 下. Nói 下雪吗 cũng được.',
        '**最冷 zuì lěng** = lạnh nhất. 最 đứng trước tính từ như trước 喜欢 (Bài 13).',
        '**不冷也不热 bù lěng yě bú rè** = không lạnh cũng không nóng. Khuôn 不 A 也不 B hay dùng để khen thời tiết dễ chịu.',
        '**夏天呢？ Xiàtiān ne?** 呢 hỏi lại cùng chuyện cho mùa khác, như 你呢？ Nǐ ne?',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{北京|Běijīng}{的|de}{冬天|dōngtiān}{很|hěn}{冷|lěng}。', ro: 'Běijīng de dōngtiān hěn lěng.', vi: 'Mùa đông Bắc Kinh lạnh.' },
        { en: '{河内|Hénèi}{不|bú}{下雪|xià xuě}。', ro: 'Hénèi bú xià xuě.', vi: 'Hà Nội không có tuyết.' },
        { en: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{秋天|qiūtiān}。', ro: 'Wǒ zuì xǐhuan qiūtiān.', vi: 'Tôi thích mùa thu nhất.' },
        { en: '{秋天|qiūtiān}{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}。', ro: 'Qiūtiān bù lěng yě bú rè.', vi: 'Mùa thu không lạnh cũng không nóng.' },
        { en: '{夏天|xiàtiān}{热|rè}{不|bu}{热|rè}？', ro: 'Xiàtiān rè bu rè?', vi: 'Mùa hè có nóng không?' },
      ],
    },
    { t: 'h', text: 'Văn hoá: nói chuyện thời tiết ở Trung Quốc' },
    {
      t: 'p',
      text: 'Trung Quốc rất rộng nên cùng một ngày, nơi có tuyết, nơi mặc áo cộc. Miền Bắc như Bắc Kinh có đủ bốn mùa, mùa đông khô và lạnh dưới không độ, trong nhà thường có hệ thống sưởi chung. Người miền Nam ra Bắc hay ngạc nhiên vì ngoài trời lạnh mà trong phòng ấm.',
    },
    {
      t: 'p',
      text: 'Câu 多穿衣服！ Duō chuān yīfu! và 多喝热水！ Duō hē rè shuǐ! (uống nhiều nước nóng vào) là cách người Trung Quốc tỏ ra quan tâm. Trời lạnh, người mệt, bụng đau, gần như chuyện gì cũng được khuyên uống nước nóng. Bạn nghe thấy thì cứ cười và đáp 谢谢！ Xièxie!',
    },
    {
      t: 'table',
      caption: 'Bốn mùa ở Bắc Kinh và Hà Nội',
      head: ['Mùa', 'Bắc Kinh', 'Hà Nội', 'Câu mẫu'],
      rows: [
        ['春天 xuân', 'hay có gió, ấm dần', 'ẩm, mưa nhỏ', '北京的春天常常刮风。'],
        ['夏天 hè', 'nóng, có mưa', 'rất nóng, mưa to', '夏天非常热。'],
        ['秋天 thu', 'mát, trời trong', 'mát, ít mưa', '秋天很凉快。'],
        ['冬天 đông', 'lạnh khô, có lúc có tuyết', 'lạnh ẩm, không có tuyết', '冬天有时候下雪。'],
      ],
    },
    {
      t: 'note',
      title: 'Nói về thời tiết nên biết',
      items: [
        'Mở chuyện với người mới quen: 今天天气真好！ Jīntiān tiānqì zhēn hǎo! Người kia thường đáp 对，天气很好！ Duì, tiānqì hěn hǎo!',
        'Nhiệt độ ở Trung Quốc tính bằng độ C như Việt Nam. Nói **度** là đủ.',
        'Tháng 11 ở Bắc Kinh ban đêm thường gần không độ. Du học sinh từ Việt Nam sang nên có **大衣** (áo khoác dày) từ cuối tháng 10.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b14-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 14 — 30 từ mới + 7 từ ôn: thời tiết, bốn mùa, mặc gì',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 7 từ ôn) để nói về thời tiết và nhắc nhau giữ ấm.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**下 + mưa / tuyết**: 下雨, 下雪. 下 là "rơi xuống". Gió thì **刮**: 刮风.',
        '**Bốn mùa + 天**: 春天, 夏天, 秋天, 冬天. Chữ 天 cũng có trong 晴天, 阴天, 白天.',
        '**Ba mức cảm thán**: 很冷 (lạnh) → 真冷 (lạnh thật) → 太冷了 (lạnh quá).',
        'Âm Hán Việt giúp nhớ: 天气 THIÊN KHÍ · 春 XUÂN · 夏 HẠ · 秋 THU · 冬 ĐÔNG · 太阳 THÁI DƯƠNG · 风 PHONG · 高 CAO · 度 ĐỘ.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Thời tiết (11 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{天气|tiānqì}', pos: 'danh từ', ipa: 'tiānqì', vi: 'thời tiết', ex: '{今天|jīntiān}{天气|tiānqì}{很|hěn}{好|hǎo}。', exRo: 'Jīntiān tiānqì hěn hǎo.', exVi: 'Hôm nay thời tiết đẹp.', more: 'Hán Việt: THIÊN KHÍ. Nói thời tiết đẹp dùng 好.' },
        { w: '{怎么样|zěnmeyàng}', pos: 'đại từ hỏi', ipa: 'zěnmeyàng', vi: 'thế nào, ra sao', ex: '{明天|míngtiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', exRo: 'Míngtiān tiānqì zěnmeyàng?', exVi: 'Ngày mai thời tiết thế nào?', more: 'Đứng cuối câu, hỏi tình trạng. Khác 怎么 + động từ (cách làm).' },
        { w: '{雨|yǔ}', pos: 'danh từ', ipa: 'yǔ', vi: 'mưa', ex: '{今天|jīntiān}{的|de}{雨|yǔ}{很|hěn}{大|dà}。', exRo: 'Jīntiān de yǔ hěn dà.', exVi: 'Mưa hôm nay to.', more: 'Hán Việt: VŨ. Mưa to: 雨很大.' },
        { w: '{下雨|xià yǔ}', pos: 'động từ', ipa: 'xià yǔ', vi: 'mưa (trời mưa)', ex: '{明天|míngtiān}{下雨|xià yǔ}{吗|ma}？', exRo: 'Míngtiān xià yǔ ma?', exVi: 'Ngày mai có mưa không?', more: '下 (rơi xuống) + 雨. Câu không cần chủ ngữ "trời".' },
        { w: '{雪|xuě}', pos: 'danh từ', ipa: 'xuě', vi: 'tuyết (từ mở rộng)', ex: '{孩子|háizi}{都|dōu}{喜欢|xǐhuan}{雪|xuě}。', exRo: 'Háizi dōu xǐhuan xuě.', exVi: 'Trẻ con đều thích tuyết.', more: 'Hán Việt: TUYẾT. Trên là 雨.' },
        { w: '{下雪|xià xuě}', pos: 'động từ', ipa: 'xià xuě', vi: 'có tuyết, tuyết rơi (từ mở rộng)', ex: '{越南|Yuènán}{很|hěn}{少|shǎo}{下雪|xià xuě}。', exRo: 'Yuènán hěn shǎo xià xuě.', exVi: 'Việt Nam hiếm khi có tuyết.', more: 'Cùng khuôn với 下雨.' },
        { w: '{风|fēng}', pos: 'danh từ', ipa: 'fēng', vi: 'gió', ex: '{外边|wàibian}{风|fēng}{很|hěn}{大|dà}。', exRo: 'Wàibian fēng hěn dà.', exVi: 'Bên ngoài gió to.', more: 'Hán Việt: **PHONG**. Gió to: 风很大.' },
        { w: '{刮风|guā fēng}', pos: 'động từ', ipa: 'guā fēng', vi: 'có gió, nổi gió (từ mở rộng)', ex: '{春天|chūntiān}{常常|chángcháng}{刮风|guā fēng}。', exRo: 'Chūntiān chángcháng guā fēng.', exVi: 'Mùa xuân thường có gió.', more: '刮 (thổi mạnh) + 风. Gió không đi với 下.' },
        { w: '{晴天|qíngtiān}', pos: 'danh từ', ipa: 'qíngtiān', vi: 'ngày nắng, trời quang (từ mở rộng)', ex: '{今天|jīntiān}{是|shì}{晴天|qíngtiān}。', exRo: 'Jīntiān shì qíngtiān.', exVi: 'Hôm nay trời nắng.', more: '晴 TÌNH có 日 (mặt trời) bên trái.' },
        { w: '{阴天|yīntiān}', pos: 'danh từ', ipa: 'yīntiān', vi: 'ngày râm, trời nhiều mây (từ mở rộng)', ex: '{阴天|yīntiān}{的|de}{时候|shíhou}{我|wǒ}{不|bú}{去|qù}{游泳|yóuyǒng}。', exRo: 'Yīntiān de shíhou wǒ bú qù yóuyǒng.', exVi: 'Lúc trời râm tôi không đi bơi.', more: 'Hán Việt: ÂM THIÊN. Trái với 晴天.' },
        { w: '{太阳|tàiyáng}', pos: 'danh từ', ipa: 'tàiyáng', vi: 'mặt trời (từ mở rộng)', ex: '{今天|jīntiān}{没有|méiyǒu}{太阳|tàiyáng}。', exRo: 'Jīntiān méiyǒu tàiyáng.', exVi: 'Hôm nay không có nắng.', more: 'Hán Việt: **THÁI DƯƠNG**. 没有太阳: không thấy mặt trời, không có nắng.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Nhiệt độ và cảm giác (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{度|dù}', pos: 'lượng từ', ipa: 'dù', vi: 'độ (từ mở rộng)', ex: '{今天|jīntiān}{三十|sānshí}{度|dù}。', exRo: 'Jīntiān sānshí dù.', exVi: 'Hôm nay ba mươi độ.', more: 'Hán Việt: **ĐỘ**. Số + 度, không cần 是.' },
        { w: '{零下|língxià}', pos: 'danh từ', ipa: 'língxià', vi: 'âm (dưới không độ) (từ mở rộng)', ex: '{今天|jīntiān}{零下|língxià}{三|sān}{度|dù}。', exRo: 'Jīntiān língxià sān dù.', exVi: 'Hôm nay âm ba độ.', more: '零 LINH (số không) + 下 (dưới). Đứng trước con số.' },
        { w: '{高|gāo}', pos: 'tính từ', ipa: 'gāo', vi: 'cao', ex: '{我|wǒ}{哥哥|gēge}{很|hěn}{高|gāo}。', exRo: 'Wǒ gēge hěn gāo.', exVi: 'Anh trai tôi cao.', more: 'Hán Việt: **CAO**. Người cao, nhà cao, nhiệt độ cao đều dùng được.' },
        { w: '{低|dī}', pos: 'tính từ', ipa: 'dī', vi: 'thấp (từ mở rộng)', ex: '{今天|jīntiān}{最|zuì}{低|dī}{五|wǔ}{度|dù}。', exRo: 'Jīntiān zuì dī wǔ dù.', exVi: 'Hôm nay thấp nhất năm độ.', more: 'Hán Việt: ĐÊ. Trái nghĩa 高. Người thấp không dùng 低.' },
        { w: '{暖和|nuǎnhuo}', pos: 'tính từ', ipa: 'nuǎnhuo', vi: 'ấm áp (từ mở rộng)', ex: '{房间|fángjiān}{里|li}{很|hěn}{暖和|nuǎnhuo}。', exRo: 'Fángjiān li hěn nuǎnhuo.', exVi: 'Trong phòng ấm.', more: 'Đọc nuǎn**huo**: 和 ở đây đọc nhẹ, không đọc hé.' },
        { w: '{凉快|liángkuai}', pos: 'tính từ', ipa: 'liángkuai', vi: 'mát mẻ (từ mở rộng)', ex: '{晚上|wǎnshang}{很|hěn}{凉快|liángkuai}。', exRo: 'Wǎnshang hěn liángkuai.', exVi: 'Buổi tối mát.', more: '凉 LƯƠNG (mát) + 快 (đọc nhẹ).' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Bốn mùa và thời điểm (5 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{春天|chūntiān}', pos: 'danh từ', ipa: 'chūntiān', vi: 'mùa xuân (từ mở rộng)', ex: '{春天|chūntiān}{很|hěn}{暖和|nuǎnhuo}。', exRo: 'Chūntiān hěn nuǎnhuo.', exVi: 'Mùa xuân ấm.', more: 'Hán Việt: **XUÂN**.' },
        { w: '{夏天|xiàtiān}', pos: 'danh từ', ipa: 'xiàtiān', vi: 'mùa hè (từ mở rộng)', ex: '{河内|Hénèi}{的|de}{夏天|xiàtiān}{非常|fēicháng}{热|rè}。', exRo: 'Hénèi de xiàtiān fēicháng rè.', exVi: 'Mùa hè Hà Nội nóng vô cùng.', more: 'Hán Việt: **HẠ**.' },
        { w: '{秋天|qiūtiān}', pos: 'danh từ', ipa: 'qiūtiān', vi: 'mùa thu (từ mở rộng)', ex: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{秋天|qiūtiān}。', exRo: 'Wǒ zuì xǐhuan qiūtiān.', exVi: 'Tôi thích mùa thu nhất.', more: 'Hán Việt: **THU**.' },
        { w: '{冬天|dōngtiān}', pos: 'danh từ', ipa: 'dōngtiān', vi: 'mùa đông (từ mở rộng)', ex: '{冬天|dōngtiān}{我|wǒ}{不|bù}{想|xiǎng}{起床|qǐchuáng}。', exRo: 'Dōngtiān wǒ bù xiǎng qǐchuáng.', exVi: 'Mùa đông tôi không muốn dậy.', more: 'Hán Việt: **ĐÔNG**.' },
        { w: '{白天|báitiān}', pos: 'danh từ', ipa: 'báitiān', vi: 'ban ngày', ex: '{白天|báitiān}{很|hěn}{热|rè}，{晚上|wǎnshang}{很|hěn}{凉快|liángkuai}。', exRo: 'Báitiān hěn rè, wǎnshang hěn liángkuai.', exVi: 'Ban ngày nóng, buổi tối mát.', more: '白 BẠCH (trắng, sáng) + 天. Đối với 晚上.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Mặc, mang, ra ngoài (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{穿|chuān}', pos: 'động từ', ipa: 'chuān', vi: 'mặc (áo quần), đi (giày)', ex: '{今天|jīntiān}{你|nǐ}{穿|chuān}{什么|shénme}？', exRo: 'Jīntiān nǐ chuān shénme?', exVi: 'Hôm nay bạn mặc gì?', more: 'Hán Việt: XUYÊN. Đội mũ, đeo kính dùng động từ khác.' },
        { w: '{大衣|dàyī}', pos: 'danh từ', ipa: 'dàyī', vi: 'áo khoác dày, áo măng tô (từ mở rộng)', ex: '{这|zhè}{件|jiàn}{大衣|dàyī}{很|hěn}{暖和|nuǎnhuo}。', exRo: 'Zhè jiàn dàyī hěn nuǎnhuo.', exVi: 'Cái áo khoác này ấm.', more: 'Hán Việt từng chữ: ĐẠI Y. Lượng từ: 件.' },
        { w: '{雨伞|yǔsǎn}', pos: 'danh từ', ipa: 'yǔsǎn', vi: 'ô, dù (từ mở rộng)', ex: '{我|wǒ}{的|de}{雨伞|yǔsǎn}{在|zài}{门|mén}{后边|hòubian}。', exRo: 'Wǒ de yǔsǎn zài mén hòubian.', exVi: 'Ô của tôi ở sau cửa.', more: '雨 + 伞 TÁN (cái ô). Chữ 伞 vẽ đúng hình cái ô.' },
        { w: '{带|dài}', pos: 'động từ', ipa: 'dài', vi: 'mang theo (từ mở rộng)', ex: '{明天|míngtiān}{下雨|xià yǔ}，{你|nǐ}{带|dài}{雨伞|yǔsǎn}。', exRo: 'Míngtiān xià yǔ, nǐ dài yǔsǎn.', exVi: 'Mai mưa, bạn mang ô nhé.', more: 'Hán Việt: ĐỚI. Mang theo người khi đi đâu đó.' },
        { w: '{出去|chūqù}', pos: 'động từ', ipa: 'chūqù', vi: 'đi ra ngoài', ex: '{外边|wàibian}{很|hěn}{冷|lěng}，{我|wǒ}{不|bù}{出去|chūqù}。', exRo: 'Wàibian hěn lěng, wǒ bù chūqù.', exVi: 'Bên ngoài lạnh, tôi không ra ngoài.', more: '出 XUẤT (ra) + 去. Ra khỏi chỗ người nói.' },
        { w: '{多|duō}', pos: 'phó từ', ipa: 'duō', vi: 'nhiều (làm nhiều vào)', ex: '{你|nǐ}{多|duō}{喝|hē}{水|shuǐ}！', exRo: 'Nǐ duō hē shuǐ!', exVi: 'Bạn uống nhiều nước vào!', more: 'Bài 5 đã học 多 là "nhiều". Ở đây 多 đứng **trước động từ**.' },
        { w: '{别|bié}', pos: 'phó từ', ipa: 'bié', vi: 'đừng', ex: '{别|bié}{说话|shuōhuà}！', exRo: 'Bié shuōhuà!', exVi: 'Đừng nói chuyện!', more: 'Hán Việt: BIỆT. Gần nghĩa 不要 + động từ.' },
        { w: '{真的|zhēn de}', pos: 'phó từ; tính từ', ipa: 'zhēn de', vi: 'thật, thật sự', ex: '{真的|zhēn de}{吗|ma}？', exRo: 'Zhēn de ma?', exVi: 'Thật à?', more: 'Đứng một mình để tỏ ý ngạc nhiên. Đáp: 真的！' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (7 từ ôn)' },
    {
      t: 'p',
      text: 'Bảy từ sau đã học ở các bài trước. Trong bài này chúng đi cùng thời tiết.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{冷|lěng}', pos: 'tính từ', ipa: 'lěng', vi: 'lạnh', ex: '{你|nǐ}{冷|lěng}{不|bu}{冷|lěng}？', exRo: 'Nǐ lěng bu lěng?', exVi: 'Bạn có lạnh không?', more: 'Ôn Bài 1. Hán Việt: LÃNH.' },
        { w: '{热|rè}', pos: 'tính từ', ipa: 'rè', vi: 'nóng', ex: '{今天|jīntiān}{真|zhēn}{热|rè}！', exRo: 'Jīntiān zhēn rè!', exVi: 'Hôm nay nóng thật!', more: 'Ôn Bài 1. Hán Việt: NHIỆT. Trà nóng: 热茶.' },
        { w: '{真|zhēn}', pos: 'phó từ', ipa: 'zhēn', vi: 'thật là', ex: '{天气|tiānqì}{真|zhēn}{好|hǎo}！', exRo: 'Tiānqì zhēn hǎo!', exVi: 'Thời tiết đẹp thật!', more: 'Ôn Bài 7. Dùng để khen, than, ngay lúc nói.' },
        { w: '{太|tài}', pos: 'phó từ', ipa: 'tài', vi: 'quá', ex: '{太|tài}{热|rè}{了|le}！', exRo: 'Tài rè le!', exVi: 'Nóng quá!', more: 'Ôn Bài 8. Thường đi với 了 ở cuối.' },
        { w: '{最|zuì}', pos: 'phó từ', ipa: 'zuì', vi: 'nhất', ex: '{一月|yīyuè}{最|zuì}{冷|lěng}。', exRo: 'Yīyuè zuì lěng.', exVi: 'Tháng Một lạnh nhất.', more: 'Ôn Bài 13.' },
        { w: '{衣服|yīfu}', pos: 'danh từ', ipa: 'yīfu', vi: 'quần áo', ex: '{你|nǐ}{穿|chuān}{几|jǐ}{件|jiàn}{衣服|yīfu}？', exRo: 'Nǐ chuān jǐ jiàn yīfu?', exVi: 'Bạn mặc mấy cái áo?', more: 'Ôn Bài 8. Lượng từ: 件.' },
        { w: '{时候|shíhou}', pos: 'danh từ', ipa: 'shíhou', vi: 'lúc, khi', ex: '{下雪|xià xuě}{的|de}{时候|shíhou}{很|hěn}{冷|lěng}。', exRo: 'Xià xuě de shíhou hěn lěng.', exVi: 'Lúc có tuyết thì lạnh.', more: 'Ôn Bài 6. Cụm + 的时候.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 14 người Việt hay nhầm',
      items: [
        '**下雨 / 下雪 / 刮风**: mưa và tuyết "rơi" dùng 下, gió dùng 刮. Không nói ~~下风~~.',
        '**怎么 ≠ 怎么样**: 怎么 + động từ hỏi cách làm; 怎么样 ở cuối câu hỏi tình trạng.',
        '**天 trong 今天 ≠ 天 trong 春天**: một bên là "ngày", một bên chỉ quãng mùa. "Một ngày mùa xuân" không phải là 春天 một mình.',
        '**高 ≠ 大**: gió to, mưa to dùng **大** (风很大, 雨很大), không dùng 高.',
        '**热 ≠ 暖和**: 热 là nóng, 暖和 là ấm dễ chịu. Phòng ấm vào mùa đông thì khen 很暖和.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về thời tiết',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['今天天气怎么样？', '今天天气很好。', 'Thời tiết hôm nay thế nào? — Hôm nay đẹp.'],
        ['今天多少度？', '今天二十度。', 'Hôm nay bao nhiêu độ? — Hai mươi độ.'],
        ['明天下雨吗？', '明天不下雨。', 'Mai có mưa không? — Mai không mưa.'],
        ['外边冷不冷？', '不太冷。', 'Bên ngoài có lạnh không? — Không lạnh lắm.'],
        ['你最喜欢什么天气？', '我最喜欢晴天。', 'Bạn thích thời tiết nào nhất? — Tôi thích trời nắng.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b14-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 14',
      items: [
        m('{天气|tiānqì} nghĩa là gì?', ['ngày mai', 'bầu trời ban đêm', 'thời tiết', 'mùa'], 2, '天气 (THIÊN KHÍ) = thời tiết. Ngày mai là 明天.'),
        m('"Có gió" nói thế nào?', ['刮风', '下风', '下雪', '穿风'], 0, 'Gió dùng 刮. 下 chỉ đi với những thứ rơi xuống như 雨, 雪.'),
        m('{零下|língxià}{五|wǔ}{度|dù} là bao nhiêu?', ['5 độ', '0,5 độ', '15 độ', '−5 độ'], 3, '零下 = dưới số không, tức là âm.'),
        m('Trời mưa, bạn cần mang gì?', ['手机', '雨伞', '课本', '电脑'], 1, '雨伞 = cái ô. Mấy món kia không che mưa được.'),
        m('Mùa nào lạnh nhất?', ['春天', '冬天', '夏天', '秋天'], 1, '冬天 = mùa đông. 春 xuân, 夏 hè, 秋 thu.'),
        m('{穿|chuān} dùng với từ nào?', ['水果', '电影', '雨', '衣服'], 3, '穿衣服 = mặc quần áo.'),
        m('Trái nghĩa với {晴天|qíngtiān} trong các từ sau là:', ['阴天', '白天', '今天', '春天'], 0, '晴天 trời quang ↔ 阴天 trời râm. 白天 là ban ngày.'),
        m('{别|bié}{出去|chūqù} nghĩa là gì?', ['Ra ngoài đi.', 'Tôi không ra ngoài.', 'Đừng ra ngoài.', 'Ra ngoài rồi.'], 2, '别 + động từ = đừng làm gì.'),
        m('Chọn từ đúng: 今天二十五（　）。', ['个', '块', '岁', '度'], 3, 'Nhiệt độ dùng 度. 块 cho tiền, 岁 cho tuổi.'),
        m('{凉快|liángkuai} tả thời tiết thế nào?', ['lạnh cóng', 'nóng bức', 'mát mẻ', 'ẩm ướt'], 2, '凉快 là mát dễ chịu. Lạnh là 冷, nóng là 热.'),
        m('Nghe tin bất ngờ, bạn hỏi lại:', ['真好吗？', '真的吗？', '怎么去？', '多少度？'], 1, '真的吗？ = Thật à? 真好 là lời khen "tốt thật".'),
        m('{多|duō}{喝|hē}{水|shuǐ} nghĩa là gì?', ['Uống nhiều nước vào.', 'Uống bao nhiêu nước?', 'Nước nhiều quá.', 'Đừng uống nước.'], 0, '多 + động từ = làm việc đó nhiều vào. "Bao nhiêu" là 多少.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b14-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 14 — 天气很好, 太…了, 下雨, 度, 多/别 + V',
  goal: 'Tả thời tiết đúng khuôn (không thêm 是), nói các mức "lạnh, lạnh thật, lạnh quá, không lạnh lắm", nói mưa, tuyết, nhiệt độ và nhắc người khác nên hay đừng làm gì.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 很 + tính từ**: **今天很冷。 Jīntiān hěn lěng.** Không có 是. Hỏi: **天气怎么样？ Tiānqì zěnmeyàng?**',
        '**② 太 + tính từ + 了 / 真 + tính từ / 不太 + tính từ**: ba cách nói mức độ.',
        '**③ (Nơi / lúc) + 下雨 / 下雪 / 刮风**: không cần chủ ngữ "trời". **下雨的时候** = lúc mưa.',
        '**④ (零下) + số + 度**: nhiệt độ. Hỏi: **多少度？ Duōshao dù?**',
        '**⑤ 多 + V / 别 + V**: nên làm nhiều, đừng làm.',
      ],
    },
    { t: 'h', text: '① 今天很冷: tính từ làm vị ngữ, và 怎么样' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 很 + tính từ。',
          vi: 'Tả tính chất. Không thêm 是',
          examples: [
            { en: '{今天|jīntiān}{很|hěn}{冷|lěng}。', ro: 'Jīntiān hěn lěng.', vi: 'Hôm nay lạnh.' },
            { en: '{北京|Běijīng}{的|de}{秋天|qiūtiān}{很|hěn}{凉快|liángkuai}。', ro: 'Běijīng de qiūtiān hěn liángkuai.', vi: 'Mùa thu Bắc Kinh mát.' },
            { en: '{外边|wàibian}{的|de}{风|fēng}{很|hěn}{大|dà}。', ro: 'Wàibian de fēng hěn dà.', vi: 'Gió bên ngoài to.' },
            { en: '{房间|fángjiān}{里|li}{很|hěn}{暖和|nuǎnhuo}。', ro: 'Fángjiān li hěn nuǎnhuo.', vi: 'Trong phòng ấm.' },
          ],
        },
        {
          formula: 'S + 不 + tính từ。',
          vi: 'Phủ định: bỏ 很, thay bằng 不',
          examples: [
            { en: '{今天|jīntiān}{不|bù}{冷|lěng}。', ro: 'Jīntiān bù lěng.', vi: 'Hôm nay không lạnh.' },
            { en: '{春天|chūntiān}{不|bú}{热|rè}。', ro: 'Chūntiān bú rè.', vi: 'Mùa xuân không nóng.' },
            { en: '{明天|míngtiān}{天气|tiānqì}{不|bù}{好|hǎo}。', ro: 'Míngtiān tiānqì bù hǎo.', vi: 'Thời tiết ngày mai không đẹp.' },
            { en: '{秋天|qiūtiān}{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}。', ro: 'Qiūtiān bù lěng yě bú rè.', vi: 'Mùa thu không lạnh cũng không nóng.' },
          ],
        },
        {
          formula: 'S + 怎么样？',
          vi: 'Hỏi tình trạng, đứng cuối câu',
          examples: [
            { en: '{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Hôm nay thời tiết thế nào?' },
            { en: '{河内|Hénèi}{的|de}{冬天|dōngtiān}{怎么样|zěnmeyàng}？', ro: 'Hénèi de dōngtiān zěnmeyàng?', vi: 'Mùa đông ở Hà Nội thế nào?' },
            { en: '{这|zhè}{件|jiàn}{大衣|dàyī}{怎么样|zěnmeyàng}？', ro: 'Zhè jiàn dàyī zěnmeyàng?', vi: 'Cái áo khoác này thế nào?' },
            { en: '{那|nà}{个|ge}{饭馆|fànguǎn}{怎么样|zěnmeyàng}？', ro: 'Nà ge fànguǎn zěnmeyàng?', vi: 'Quán ăn kia thế nào?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói "hôm nay **lạnh**", tiếng Trung cũng để tính từ làm vị ngữ, chỉ thêm **很** cho câu đứng vững. Nói trống 今天冷 jīntiān lěng nghe như đang so sánh với hôm khác. Vì 很 ở đây rất nhẹ, muốn nói "rất lạnh" thật sự thì người ta nhấn giọng vào 很 hoặc dùng **非常**. Để ý câu có hai tầng: 今天天气很好 jīntiān tiānqì hěn hǎo nghĩa là "hôm nay, thời tiết đẹp". Từ chỉ thời gian đứng đầu, rồi mới tới 天气.',
    },
    {
      t: 'table',
      caption: 'Khi nào dùng 是, khi nào dùng 很',
      head: ['Vị ngữ là', 'Dùng', 'Ví dụ'],
      rows: [
        ['tính từ (冷, 热, 好, 大)', '很 / 不 / 太 / 真', '今天很热。 Jīntiān hěn rè.'],
        ['danh từ (晴天, 秋天, 学生)', '是 / 不是', '今天是晴天。 Jīntiān shì qíngtiān.'],
        ['số + 度', 'không cần gì', '今天二十度。 Jīntiān èrshí dù.'],
        ['động từ (下雨, 刮风)', 'không cần gì', '今天下雨。 Jīntiān xià yǔ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天天气怎么样？ Jīntiān tiānqì zěnmeyàng?', '今天天气很好。 Jīntiān tiānqì hěn hǎo.', '今天天气不好，刮风。 Jīntiān tiānqì bù hǎo, guā fēng.'],
        ['外边冷吗？ Wàibian lěng ma?', '很冷。 Hěn lěng.', '不冷。 Bù lěng.'],
        ['今天是晴天吗？ Jīntiān shì qíngtiān ma?', '对，今天是晴天。 Duì, jīntiān shì qíngtiān.', '不是，今天是阴天。 Bú shì, jīntiān shì yīntiān.'],
        ['河内的冬天冷不冷？ Hénèi de dōngtiān lěng bu lěng?', '有时候很冷。 Yǒu shíhou hěn lěng.', '不太冷。 Bú tài lěng.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — thời gian / nơi chốn + S + 很 + tính từ',
      head: ['Thời gian / nơi chốn', 'S', '很 + tính từ', 'Câu hoàn chỉnh'],
      rows: [
        ['今天', '天气', '很好', '今天天气很好。 Jīntiān tiānqì hěn hǎo.'],
        ['外边', '风', '很大', '外边风很大。 Wàibian fēng hěn dà.'],
        ['昨天', '雨', '很大', '昨天雨很大。 Zuótiān yǔ hěn dà.'],
        ['北京', '夏天', '很热', '北京夏天很热。 Běijīng xiàtiān hěn rè.'],
        ['白天', '房间里', '很暖和', '白天房间里很暖和。 Báitiān fángjiān li hěn nuǎnhuo.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Thêm 是 trước tính từ: ~~今天是冷。~~ → **今天很冷。**',
        'Nói "trời lạnh" thành ~~天很冷~~? Câu này người bản ngữ có dùng (天 = trời), nhưng khi hỏi thời tiết hãy nói đủ **天气很冷**.',
        'Đặt 怎么样 giữa câu: ~~天气怎么样今天？~~ → **今天天气怎么样？**',
      ],
    },
    { t: 'rule', formula: '(Thời gian) + S + 很 / 不 + tính từ · … 怎么样？', vi: 'Tính từ tự làm vị ngữ. 是 chỉ dùng trước danh từ như 晴天.' },
    { t: 'h', text: '② 太…了, 真, 不太: nói mức độ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '太 + tính từ + 了！',
          vi: 'Quá! Hơn mức mình chịu được, hoặc khen hết lời',
          examples: [
            { en: '{太|tài}{冷|lěng}{了|le}！', ro: 'Tài lěng le!', vi: 'Lạnh quá!' },
            { en: '{今天|jīntiān}{太|tài}{热|rè}{了|le}，{我|wǒ}{不|bù}{想|xiǎng}{出去|chūqù}。', ro: 'Jīntiān tài rè le, wǒ bù xiǎng chūqù.', vi: 'Hôm nay nóng quá, tôi không muốn ra ngoài.' },
            { en: '{这|zhè}{件|jiàn}{大衣|dàyī}{太|tài}{贵|guì}{了|le}。', ro: 'Zhè jiàn dàyī tài guì le.', vi: 'Cái áo khoác này đắt quá.' },
            { en: '{太|tài}{好|hǎo}{了|le}！{明天|míngtiān}{是|shì}{晴天|qíngtiān}。', ro: 'Tài hǎo le! Míngtiān shì qíngtiān.', vi: 'Tuyệt quá! Mai trời nắng.' },
          ],
        },
        {
          formula: '真 + tính từ！',
          vi: '… thật! Khen hoặc than ngay lúc đó, không cần 了',
          examples: [
            { en: '{今天|jīntiān}{真|zhēn}{冷|lěng}！', ro: 'Jīntiān zhēn lěng!', vi: 'Hôm nay lạnh thật!' },
            { en: '{天气|tiānqì}{真|zhēn}{好|hǎo}！', ro: 'Tiānqì zhēn hǎo!', vi: 'Thời tiết đẹp thật!' },
            { en: '{雪|xuě}{真|zhēn}{好看|hǎokàn}！', ro: 'Xuě zhēn hǎokàn!', vi: 'Tuyết đẹp thật!' },
            { en: '{外边|wàibian}{真|zhēn}{凉快|liángkuai}！', ro: 'Wàibian zhēn liángkuai!', vi: 'Bên ngoài mát thật!' },
          ],
        },
        {
          formula: '不太 + tính từ。',
          vi: 'Không … lắm. Không có 了',
          examples: [
            { en: '{今天|jīntiān}{不|bú}{太|tài}{热|rè}。', ro: 'Jīntiān bú tài rè.', vi: 'Hôm nay không nóng lắm.' },
            { en: '{河内|Hénèi}{的|de}{冬天|dōngtiān}{不|bú}{太|tài}{冷|lěng}。', ro: 'Hénèi de dōngtiān bú tài lěng.', vi: 'Mùa đông Hà Nội không lạnh lắm.' },
            { en: '{我|wǒ}{的|de}{房间|fángjiān}{不|bú}{太|tài}{暖和|nuǎnhuo}。', ro: 'Wǒ de fángjiān bú tài nuǎnhuo.', vi: 'Phòng tôi không ấm lắm.' },
            { en: '{明天|míngtiān}{天气|tiānqì}{不|bú}{太|tài}{好|hǎo}。', ro: 'Míngtiān tiānqì bú tài hǎo.', vi: 'Thời tiết ngày mai không đẹp lắm.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**太…了** là câu cảm thán: tính từ nằm giữa, **了** ở cuối. Câu có thể là chê (太贵了, 太冷了) hay khen (太好了), nhìn tính từ là biết. **真** dùng khi nhìn thấy, cảm thấy ngay lúc nói. **不太** thì nhẹ: người Trung Quốc thích nói 不太好 thay cho 不好 vì nghe dễ chịu hơn. Trong ba khuôn này đều **không** thêm 很 nữa. Vế phủ định 不太 không đi với 了 ở mức này.',
    },
    {
      t: 'table',
      caption: 'Thang nhiệt từ nhẹ tới mạnh',
      head: ['Mức', 'Câu', 'Nghĩa'],
      rows: [
        ['1', '不冷。 Bù lěng.', 'Không lạnh.'],
        ['2', '不太冷。 Bú tài lěng.', 'Không lạnh lắm.'],
        ['3', '很冷。 Hěn lěng.', 'Lạnh.'],
        ['4', '真冷！ Zhēn lěng!', 'Lạnh thật!'],
        ['5', '非常冷。 Fēicháng lěng.', 'Vô cùng lạnh.'],
        ['6', '太冷了！ Tài lěng le!', 'Lạnh quá!'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp',
      head: ['Hỏi', 'Đáp mạnh', 'Đáp nhẹ'],
      rows: [
        ['今天热吗？ Jīntiān rè ma?', '太热了！ Tài rè le!', '不太热。 Bú tài rè.'],
        ['这件衣服贵不贵？ Zhè jiàn yīfu guì bu guì?', '太贵了！ Tài guì le!', '不太贵。 Bú tài guì.'],
        ['你觉得北京的秋天怎么样？ Nǐ juéde Běijīng de qiūtiān zěnmeyàng?', '真好！非常凉快。 Zhēn hǎo! Fēicháng liángkuai.', '不太冷，我很喜欢。 Bú tài lěng, wǒ hěn xǐhuan.'],
        ['外边风大吗？ Wàibian fēng dà ma?', '风太大了，别出去。 Fēng tài dà le, bié chūqù.', '风不太大。 Fēng bú tài dà.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 太 + tính từ + 了',
      head: ['S', '太', 'Tính từ', '了', 'Câu hoàn chỉnh'],
      rows: [
        ['今天', '太', '热', '了', '今天太热了！ Jīntiān tài rè le!'],
        ['风', '太', '大', '了', '风太大了！ Fēng tài dà le!'],
        ['作业', '太', '多', '了', '作业太多了！ Zuòyè tài duō le!'],
        ['这个字', '太', '难', '了', '这个字太难了！ Zhè ge zì tài nán le!'],
        ['我的房间', '太', '小', '了', '我的房间太小了！ Wǒ de fángjiān tài xiǎo le!'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Bỏ 了: ~~太冷！~~ người bản ngữ có nói khi rất gọn, nhưng bạn hãy giữ đủ **太冷了！**',
        'Xếp chồng: ~~太很冷了~~, ~~真很好~~ → chọn một: **太冷了 / 很冷 / 真好**.',
        'Đặt "quá" ra sau như tiếng Việt: ~~冷太了~~ → **太冷了**.',
        'Thêm 了 vào 不太: ~~不太冷了~~ khi chỉ muốn nói "không lạnh lắm" → **不太冷**. (Có 了 thì nghĩa đổi thành "đỡ lạnh rồi".)',
      ],
    },
    { t: 'rule', formula: '太 + tính từ + 了！ · 真 + tính từ！ · 不太 + tính từ', vi: 'Mỗi câu một từ mức độ, đứng trước tính từ.' },
    { t: 'h', text: '③ 下雨, 下雪, 刮风 và …的时候' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '(Nơi / lúc) + 下雨 / 下雪 / 刮风。',
          vi: 'Không cần chữ "trời"',
          examples: [
            { en: '{今天|jīntiān}{下雨|xià yǔ}。', ro: 'Jīntiān xià yǔ.', vi: 'Hôm nay mưa.' },
            { en: '{外边|wàibian}{刮风|guā fēng}。', ro: 'Wàibian guā fēng.', vi: 'Ngoài trời có gió.' },
            { en: '{北京|Běijīng}{十二月|shí\'èryuè}{下雪|xià xuě}。', ro: "Běijīng shí'èryuè xià xuě.", vi: 'Bắc Kinh tháng Mười hai có tuyết.' },
            { en: '{河内|Hénèi}{夏天|xiàtiān}{常常|chángcháng}{下雨|xià yǔ}。', ro: 'Hénèi xiàtiān chángcháng xià yǔ.', vi: 'Hà Nội mùa hè thường mưa.' },
          ],
        },
        {
          formula: '… + 不下雨。 / … + 下雨吗？ / 下不下雨？',
          vi: 'Phủ định và hỏi',
          examples: [
            { en: '{明天|míngtiān}{不|bú}{下雨|xià yǔ}。', ro: 'Míngtiān bú xià yǔ.', vi: 'Ngày mai không mưa.' },
            { en: '{晚上|wǎnshang}{下雨|xià yǔ}{吗|ma}？', ro: 'Wǎnshang xià yǔ ma?', vi: 'Buổi tối có mưa không?' },
            { en: '{明天|míngtiān}{下|xià}{不|bu}{下雨|xià yǔ}？', ro: 'Míngtiān xià bu xià yǔ?', vi: 'Ngày mai có mưa không?' },
            { en: '{越南|Yuènán}{下雪|xià xuě}{吗|ma}？', ro: 'Yuènán xià xuě ma?', vi: 'Việt Nam có tuyết không?' },
          ],
        },
        {
          formula: 'Cụm + 的时候，S + V…',
          vi: 'Lúc …, khi …',
          examples: [
            { en: '{下雨|xià yǔ}{的|de}{时候|shíhou}，{我|wǒ}{坐|zuò}{公交车|gōngjiāochē}。', ro: 'Xià yǔ de shíhou, wǒ zuò gōngjiāochē.', vi: 'Lúc mưa tôi đi xe buýt.' },
            { en: '{冷|lěng}{的|de}{时候|shíhou}，{我|wǒ}{喝|hē}{热|rè}{茶|chá}。', ro: 'Lěng de shíhou, wǒ hē rè chá.', vi: 'Lúc lạnh tôi uống trà nóng.' },
            { en: '{下雪|xià xuě}{的|de}{时候|shíhou}，{孩子|háizi}{在|zài}{外边|wàibian}{玩儿|wánr}。', ro: 'Xià xuě de shíhou, háizi zài wàibian wánr.', vi: 'Lúc có tuyết, bọn trẻ chơi bên ngoài.' },
            { en: '{天气|tiānqì}{好|hǎo}{的|de}{时候|shíhou}，{我们|wǒmen}{去|qù}{打球|dǎqiú}。', ro: 'Tiānqì hǎo de shíhou, wǒmen qù dǎqiú.', vi: 'Lúc thời tiết đẹp chúng tôi đi chơi bóng.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói "**trời** mưa", tiếng Trung chỉ nói **下雨**. Đầu câu là **nơi** hoặc **lúc** mưa: 外边下雨, 明天下雨. **下雨** vốn là động từ 下 + danh từ 雨 nên mưa to có hai cách nói: 今天雨很大 jīntiān yǔ hěn dà hoặc 今天下大雨 jīntiān xià dà yǔ. Với **的时候**, trật tự ngược tiếng Việt: "lúc **trời mưa**" thành "**下雨** 的时候". Cả cụm thường đứng đầu câu, rồi mới tới việc chính.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['现在下雨吗？ Xiànzài xià yǔ ma?', '对，外边下雨。 Duì, wàibian xià yǔ.', '现在不下雨。 Xiànzài bú xià yǔ.'],
        ['明天刮不刮风？ Míngtiān guā bu guā fēng?', '明天刮风，风很大。 Míngtiān guā fēng, fēng hěn dà.', '明天不刮风。 Míngtiān bù guā fēng.'],
        ['北京的冬天下雪吗？ Běijīng de dōngtiān xià xuě ma?', '有时候下雪。 Yǒu shíhou xià xuě.', '河内的冬天不下雪。 Hénèi de dōngtiān bú xià xuě.'],
        ['下雨的时候你怎么去学校？ Xià yǔ de shíhou nǐ zěnme qù xuéxiào?', '我坐公交车去。 Wǒ zuò gōngjiāochē qù.', '我不骑自行车。 Wǒ bù qí zìxíngchē.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — cụm + 的时候，S + V',
      head: ['Cụm', '的时候', 'Việc chính', 'Câu hoàn chỉnh'],
      rows: [
        ['下雨', '的时候', '我不出去', '下雨的时候，我不出去。 Xià yǔ de shíhou, wǒ bù chūqù.'],
        ['刮风', '的时候', '她穿大衣', '刮风的时候，她穿大衣。 Guā fēng de shíhou, tā chuān dàyī.'],
        ['热', '的时候', '他去游泳', '热的时候，他去游泳。 Rè de shíhou, tā qù yóuyǒng.'],
        ['我累', '的时候', '我听音乐', '我累的时候，我听音乐。 Wǒ lèi de shíhou, wǒ tīng yīnyuè.'],
        ['上课', '的时候', '别说话', '上课的时候，别说话。 Shàngkè de shíhou, bié shuōhuà.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dịch cả chữ "trời": ~~天气下雨。~~ → **今天下雨。** Thời tiết không "mưa", chỉ có nơi hoặc lúc mưa.',
        '"Có mưa" theo tiếng phổ thông chuẩn là **下雨** (đang mưa, sẽ mưa) hoặc **下雨了** (mưa rồi): **明天下雨。** Vùng phía Nam Trung Quốc và Đài Loan có người nói 有下雨; bạn nghe thì hiểu, còn khi nói và đi thi hãy theo cách chuẩn. 有雨 (với danh từ 雨) hay gặp trong bản tin.',
        'Đảo cụm: ~~的时候下雨~~, ~~时候下雨~~ → **下雨的时候**.',
        'Gió dùng 下: ~~下风~~ → **刮风**.',
      ],
    },
    { t: 'rule', formula: '(Nơi / lúc) + (不) 下雨 / 下雪 / 刮风 · cụm + 的时候，S + V', vi: 'Không dịch chữ "trời". 的时候 nằm cuối cụm chỉ thời điểm.' },
    { t: 'h', text: '④ 多少度, 零下: nhiệt độ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Thời gian / nơi + (零下) + số + 度。',
          vi: 'Không cần 是',
          examples: [
            { en: '{今天|jīntiān}{二十|èrshí}{度|dù}。', ro: 'Jīntiān èrshí dù.', vi: 'Hôm nay hai mươi độ.' },
            { en: '{河内|Hénèi}{现在|xiànzài}{三十|sānshí}{度|dù}。', ro: 'Hénèi xiànzài sānshí dù.', vi: 'Hà Nội bây giờ ba mươi độ.' },
            { en: '{北京|Běijīng}{晚上|wǎnshang}{零下|língxià}{两|liǎng}{度|dù}。', ro: 'Běijīng wǎnshang língxià liǎng dù.', vi: 'Bắc Kinh buổi tối âm hai độ.' },
            { en: '{房间|fángjiān}{里|li}{十八|shíbā}{度|dù}。', ro: 'Fángjiān li shíbā dù.', vi: 'Trong phòng mười tám độ.' },
          ],
        },
        {
          formula: 'Thời gian / nơi + 多少度？',
          vi: 'Hỏi nhiệt độ',
          examples: [
            { en: '{今天|jīntiān}{多少|duōshao}{度|dù}？', ro: 'Jīntiān duōshao dù?', vi: 'Hôm nay bao nhiêu độ?' },
            { en: '{外边|wàibian}{多少|duōshao}{度|dù}？', ro: 'Wàibian duōshao dù?', vi: 'Bên ngoài bao nhiêu độ?' },
            { en: '{俄罗斯|Éluósī}{现在|xiànzài}{多少|duōshao}{度|dù}？', ro: 'Éluósī xiànzài duōshao dù?', vi: 'Nga bây giờ bao nhiêu độ?' },
            { en: '{明天|míngtiān}{早上|zǎoshang}{多少|duōshao}{度|dù}？', ro: 'Míngtiān zǎoshang duōshao dù?', vi: 'Sáng mai bao nhiêu độ?' },
          ],
        },
        {
          formula: '最高 / 最低 + số + 度',
          vi: 'Cao nhất, thấp nhất',
          examples: [
            { en: '{今天|jīntiān}{最|zuì}{高|gāo}{八|bā}{度|dù}。', ro: 'Jīntiān zuì gāo bā dù.', vi: 'Hôm nay cao nhất tám độ.' },
            { en: '{明天|míngtiān}{最|zuì}{低|dī}{零下|língxià}{三|sān}{度|dù}。', ro: 'Míngtiān zuì dī língxià sān dù.', vi: 'Ngày mai thấp nhất âm ba độ.' },
            { en: '{夏天|xiàtiān}{最|zuì}{高|gāo}{三十八|sānshíbā}{度|dù}。', ro: 'Xiàtiān zuì gāo sānshíbā dù.', vi: 'Mùa hè cao nhất ba mươi tám độ.' },
            { en: '{冬天|dōngtiān}{最|zuì}{低|dī}{多少|duōshao}{度|dù}？', ro: 'Dōngtiān zuì dī duōshao dù?', vi: 'Mùa đông thấp nhất bao nhiêu độ?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Giống nói tuổi và giờ, câu nhiệt độ khẳng định bỏ **是**: 今天二十度. Phủ định thì phải có 不是: 今天不是二十度，是十八度。 Jīntiān bú shì èrshí dù, shì shíbā dù. Số **2** trước 度 đọc **两** khi đứng một mình (两度); trong số lớn vẫn là 二 (十二度, 二十二度). Riêng bản tin thời tiết đôi khi đọc 二度, bạn nghe hiểu là được.',
    },
    {
      t: 'table',
      caption: 'Đọc nhiệt độ',
      head: ['Viết', 'Đọc', 'Ghi chú'],
      rows: [
        ['25°C', '二十五度 èrshíwǔ dù', 'số + 度'],
        ['2°C', '两度 liǎng dù', '2 một mình → 两'],
        ['0°C', '零度 líng dù', 'không độ'],
        ['−8°C', '零下八度 língxià bā dù', '零下 trước số'],
        ['12°C', "十二度 shí'èr dù", '2 trong số lớn → 二'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['今天多少度？ Jīntiān duōshao dù?', '今天十五度。 Jīntiān shíwǔ dù.', '我不知道。 Wǒ bù zhīdào.'],
        ['现在是十度吗？ Xiànzài shì shí dù ma?', '对，十度。 Duì, shí dù.', '不是十度，是八度。 Bú shì shí dù, shì bā dù.'],
        ['北京冬天最低多少度？ Běijīng dōngtiān zuì dī duōshao dù?', '零下十度。 Língxià shí dù.', '不太低，零度。 Bú tài dī, líng dù.'],
        ['两度冷不冷？ Liǎng dù lěng bu lěng?', '非常冷！ Fēicháng lěng!', '安娜觉得不太冷。 Ānnà juéde bú tài lěng.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — nơi / lúc + (最高 / 最低 / 零下) + số + 度',
      head: ['Nơi / lúc', '最高 / 最低 / 零下', 'Số + 度', 'Câu hoàn chỉnh'],
      rows: [
        ['河内今天', '最高', '三十度', '河内今天最高三十度。 Hénèi jīntiān zuì gāo sānshí dù.'],
        ['上海', '—', '十六度', '上海十六度。 Shànghǎi shíliù dù.'],
        ['北京晚上', '零下', '四度', '北京晚上零下四度。 Běijīng wǎnshang língxià sì dù.'],
        ['明天', '最低', '五度', '明天最低五度。 Míngtiān zuì dī wǔ dù.'],
        ['房间里', '—', '二十二度', "房间里二十二度。 Fángjiān li èrshí'èr dù."],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 零下 sau số: ~~五度零下~~ → **零下五度**.',
        'Đọc 2 độ thành ~~二度~~ khi nói chuyện hằng ngày → **两度** tự nhiên hơn.',
        'Thêm 个: ~~二十个度~~ → **二十度**. 度 đã là đơn vị đo.',
      ],
    },
    { t: 'rule', formula: '(Nơi / lúc) + (最高 / 最低) + (零下) + số + 度', vi: 'Câu khẳng định không cần 是. Phủ định dùng 不是.' },
    { t: 'h', text: '⑤ 多 + V, 别 + V: nên và đừng' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '(你) + 多 + V + (O)！',
          vi: 'Làm nhiều vào. 多 đứng trước động từ',
          examples: [
            { en: '{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}！', ro: 'Nǐ duō chuān yīfu!', vi: 'Bạn mặc nhiều áo vào!' },
            { en: '{多|duō}{喝|hē}{热|rè}{水|shuǐ}！', ro: 'Duō hē rè shuǐ!', vi: 'Uống nhiều nước nóng vào!' },
            { en: '{你们|nǐmen}{多|duō}{听|tīng}、{多|duō}{说|shuō}！', ro: 'Nǐmen duō tīng, duō shuō!', vi: 'Các em nghe nhiều, nói nhiều vào!' },
            { en: '{你|nǐ}{很|hěn}{累|lèi}，{多|duō}{休息|xiūxi}！', ro: 'Nǐ hěn lèi, duō xiūxi!', vi: 'Bạn mệt rồi, nghỉ ngơi nhiều vào!' },
          ],
        },
        {
          formula: '(你) + 别 + V + (O)！',
          vi: 'Đừng làm. Gần nghĩa 不要 + V',
          examples: [
            { en: '{外边|wàibian}{很|hěn}{冷|lěng}，{别|bié}{出去|chūqù}！', ro: 'Wàibian hěn lěng, bié chūqù!', vi: 'Bên ngoài lạnh, đừng ra ngoài!' },
            { en: '{下雨|xià yǔ}{的|de}{时候|shíhou}{别|bié}{骑|qí}{自行车|zìxíngchē}！', ro: 'Xià yǔ de shíhou bié qí zìxíngchē!', vi: 'Lúc mưa đừng đi xe đạp!' },
            { en: '{别|bié}{说话|shuōhuà}，{老师|lǎoshī}{来|lái}{了|le}！', ro: 'Bié shuōhuà, lǎoshī lái le!', vi: 'Đừng nói chuyện, cô giáo đến rồi!' },
            { en: '{别|bié}{在|zài}{外边|wàibian}{玩儿|wánr}，{很|hěn}{冷|lěng}！', ro: 'Bié zài wàibian wánr, hěn lěng!', vi: 'Đừng chơi ở ngoài, lạnh lắm!' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt để "nhiều" cuối câu: "mặc **nhiều** vào". Tiếng Trung đưa **多** lên **trước động từ**: **多**穿. Ngược lại của nó là **少** shǎo + V (làm ít thôi): 少喝咖啡！ Shǎo hē kāfēi! **别** dùng để can: ngắn, thân, nói được với bạn bè và trẻ con. Với người lớn tuổi, thêm **请** hoặc nói lý do trước cho nhẹ: 外边很冷，您别出去。 Wàibian hěn lěng, nín bié chūqù. Cả hai khuôn đều là lời nói với người nghe nên không dùng để kể chuyện mình.',
    },
    {
      t: 'table',
      caption: 'Nhắc nhau theo thời tiết',
      head: ['Thời tiết', '多 + V', '别 + V'],
      rows: [
        ['冷 lạnh', '多穿衣服！ Duō chuān yīfu!', '别喝冷水！ Bié hē lěng shuǐ!'],
        ['热 nóng', '多喝水！ Duō hē shuǐ!', '别在外边跑步！ Bié zài wàibian pǎobù!'],
        ['下雨 mưa', '带雨伞！ Dài yǔsǎn!', '别骑自行车！ Bié qí zìxíngchē!'],
        ['刮风 gió', '穿大衣！ Chuān dàyī!', '别出去！ Bié chūqù!'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — lý do，你 + 多 / 别 + V + O',
      head: ['Lý do', '多 / 别', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['今天很冷', '多', '穿衣服', '今天很冷，你多穿衣服！ Jīntiān hěn lěng, nǐ duō chuān yīfu!'],
        ['今天太热了', '多', '喝水', '今天太热了，你多喝水！ Jīntiān tài rè le, nǐ duō hē shuǐ!'],
        ['外边刮风', '别', '出去', '外边刮风，你别出去！ Wàibian guā fēng, nǐ bié chūqù!'],
        ['明天考试', '别', '上网', '明天考试，你别上网！ Míngtiān kǎoshì, nǐ bié shàngwǎng!'],
        ['汉字很难', '多', '写', '汉字很难，你多写！ Hànzì hěn nán, nǐ duō xiě!'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 多 cuối câu: ~~你穿衣服多！~~ → **你多穿衣服！**',
        'Dùng 不 để can người khác: ~~你不出去！~~ nghe như câu kể "bạn không ra ngoài". Muốn can → **你别出去！**',
        'Nhầm 多 với 多少: 多喝水 là "uống nhiều vào", 喝多少水 là "uống bao nhiêu nước".',
      ],
    },
    { t: 'rule', formula: '你 + 多 + V + O！ · 你 + 别 + V + O！', vi: '多 và 别 đều đứng ngay trước động từ.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 14 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Hôm nay lạnh.', '今天很冷。', 'Gần giống, thêm 很.'],
        ['Lạnh quá!', '太冷了！', 'Khác: 太 ở trước, 了 ở cuối.'],
        ['Ngoài trời mưa.', '外边下雨。', 'Khác: không có chữ "trời".'],
        ['Lúc trời mưa tôi không ra ngoài.', '下雨的时候，我不出去。', 'Khác: 的时候 ở cuối cụm.'],
        ['Hôm nay âm năm độ.', '今天零下五度。', 'Giống trật tự.'],
        ['Bạn mặc nhiều áo vào!', '你多穿衣服！', 'Khác: 多 đứng trước động từ.'],
        ['Đừng ra ngoài!', '别出去！', 'Giống hoàn toàn.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 14' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + 很 + tính từ · 怎么样？', '今天天气很好。', 'Tả và hỏi tình trạng'],
        ['②', '太…了 / 真… / 不太…', '太冷了！', 'Nói mức độ'],
        ['③', '(Nơi / lúc) + 下雨 · …的时候', '下雨的时候，我不出去。', 'Mưa, tuyết, gió; lúc …'],
        ['④', '(零下) + số + 度', '今天零下五度。', 'Nhiệt độ'],
        ['⑤', '多 / 别 + V', '多穿衣服！别出去！', 'Nhắc nên làm, can đừng làm'],
      ],
    },
    {
      t: 'build',
      id: 'b14-np-ghep',
      title: 'Ghép câu — Bài 14',
      items: [
        { vi: 'Hôm nay thời tiết thế nào?', chips: ['{今天|jīntiān}', '{天气|tiānqì}', '{怎么样|zěnmeyàng}', '{怎么|zěnme}'], answer: ['{今天|jīntiān}', '{天气|tiānqì}', '{怎么样|zěnmeyàng}'], ro: 'Jīntiān tiānqì zěnmeyàng?' },
        { vi: 'Lạnh quá!', chips: ['{太|tài}', '{冷|lěng}', '{了|le}', '{很|hěn}'], answer: ['{太|tài}', '{冷|lěng}', '{了|le}'], ro: 'Tài lěng le!' },
        { vi: 'Mùa thu Bắc Kinh mát.', chips: ['{北京|Běijīng}', '{的|de}', '{秋天|qiūtiān}', '{很|hěn}', '{凉快|liángkuai}', '{是|shì}'], answer: ['{北京|Běijīng}', '{的|de}', '{秋天|qiūtiān}', '{很|hěn}', '{凉快|liángkuai}'], ro: 'Běijīng de qiūtiān hěn liángkuai.' },
        { vi: 'Ngày mai không mưa.', chips: ['{明天|míngtiān}', '{不|bú}', '{下雨|xià yǔ}', '{没有|méiyǒu}'], answer: ['{明天|míngtiān}', '{不|bú}', '{下雨|xià yǔ}'], ro: 'Míngtiān bú xià yǔ.' },
        { vi: 'Hôm nay âm năm độ.', chips: ['{今天|jīntiān}', '{零下|língxià}', '{五|wǔ}', '{度|dù}', '{个|ge}'], answer: ['{今天|jīntiān}', '{零下|língxià}', '{五|wǔ}', '{度|dù}'], ro: 'Jīntiān língxià wǔ dù.' },
        { vi: 'Lúc mưa tôi không ra ngoài.', chips: ['{下雨|xià yǔ}', '{的|de}', '{时候|shíhou}', '{我|wǒ}', '{不|bù}', '{出去|chūqù}', '{别|bié}'], answer: ['{下雨|xià yǔ}', '{的|de}', '{时候|shíhou}', '{我|wǒ}', '{不|bù}', '{出去|chūqù}'], alt: [['{我|wǒ}', '{下雨|xià yǔ}', '{的|de}', '{时候|shíhou}', '{不|bù}', '{出去|chūqù}']], ro: 'Xià yǔ de shíhou wǒ bù chūqù.' },
        { vi: 'Bạn mặc nhiều áo vào!', chips: ['{你|nǐ}', '{多|duō}', '{穿|chuān}', '{衣服|yīfu}', '{很|hěn}'], answer: ['{你|nǐ}', '{多|duō}', '{穿|chuān}', '{衣服|yīfu}'], ro: 'Nǐ duō chuān yīfu!' },
        { vi: 'Đừng uống nước lạnh!', chips: ['{别|bié}', '{喝|hē}', '{冷|lěng}', '{水|shuǐ}', '{不|bù}'], answer: ['{别|bié}', '{喝|hē}', '{冷|lěng}', '{水|shuǐ}'], ro: 'Bié hē lěng shuǐ!' },
        { vi: 'Tôi thấy hai độ không lạnh lắm.', chips: ['{我|wǒ}', '{觉得|juéde}', '{两|liǎng}', '{度|dù}', '{不|bú}', '{太|tài}', '{冷|lěng}', '{二|èr}'], answer: ['{我|wǒ}', '{觉得|juéde}', '{两|liǎng}', '{度|dù}', '{不|bú}', '{太|tài}', '{冷|lěng}'], ro: 'Wǒ juéde liǎng dù bú tài lěng.' },
        { vi: 'Hà Nội mùa hè thường mưa.', chips: ['{河内|Hénèi}', '{夏天|xiàtiān}', '{常常|chángcháng}', '{下雨|xià yǔ}', '{有|yǒu}'], answer: ['{河内|Hénèi}', '{夏天|xiàtiān}', '{常常|chángcháng}', '{下雨|xià yǔ}'], alt: [['{夏天|xiàtiān}', '{河内|Hénèi}', '{常常|chángcháng}', '{下雨|xià yǔ}']], ro: 'Hénèi xiàtiān chángcháng xià yǔ.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b14-np-dien',
      title: 'Điền một từ vào （　）: 很 · 太 · 了 · 真 · 下 · 刮 · 度 · 零下 · 多 · 别',
      kind: 'fill',
      grammar: '太…了 · 下雨 / 刮风 · 零下 + số + 度 · 多 / 别 + V',
      items: [
        { q: '{今天|jīntiān}（　）{冷|lěng}{了|le}！', answers: ['太'], hint: 'Đi với 了 ở cuối' },
        { q: '{今天|jīntiān}{太|tài}{热|rè}（　）！', answers: ['了'], hint: 'Khép câu 太…' },
        { q: '{外边|wàibian}（　）{雨|yǔ}，{你|nǐ}{有|yǒu}{雨伞|yǔsǎn}{吗|ma}？', answers: ['下'], hint: 'Mưa "rơi"' },
        { q: '{春天|chūntiān}{常常|chángcháng}（　）{风|fēng}。', answers: ['刮'], hint: 'Gió "thổi"' },
        { q: '{今天|jīntiān}{二十五|èrshíwǔ}（　）。', answers: ['度'], hint: 'Đơn vị nhiệt độ' },
        { q: '{北京|Běijīng}{的|de}{冬天|dōngtiān}{很|hěn}{冷|lěng}，{晚上|wǎnshang}（　）{五|wǔ}{度|dù}。 (ÂM)', answers: ['零下'], hint: 'Dưới số không, hai chữ' },
        { q: '{今天|jīntiān}{很|hěn}{冷|lěng}，{你|nǐ}（　）{穿|chuān}{衣服|yīfu}！ (NHIỀU vào)', answers: ['多'], hint: 'Đứng trước động từ' },
        { q: '{外边|wàibian}{刮风|guā fēng}，（　）{出去|chūqù}！ (ĐỪNG)', answers: ['别'], hint: 'Can ngăn, một chữ' },
        { q: '{天气|tiānqì}（　）{好|hǎo}！ (đẹp THẬT, không có 了)', answers: ['真'], hint: 'Khen ngay lúc nói' },
        { q: '{秋天|qiūtiān}（　）{凉快|liángkuai}。 (câu tả bình thường)', answers: ['很'], hint: 'Tính từ làm vị ngữ' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 14',
      items: [
        m('"Hôm nay lạnh." Câu nào đúng?', ['今天是冷。', '今天有冷。', '今天很冷。', '冷是今天。'], 2, 'Tính từ làm vị ngữ, trước nó là 很, không có 是.'),
        m('"Nóng quá!" Câu nào đúng?', ['太热了！', '热太了！', '太很热了！', '很太热！'], 0, '太 + tính từ + 了. Không chồng thêm 很.'),
        m('"Ngoài trời mưa." Câu nào đúng?', ['天气下雨外边。', '外边雨下天。', '外边刮雨。', '外边下雨。'], 3, 'Nơi chốn + 下雨. 刮 chỉ dùng cho gió.'),
        m('"Hôm nay âm mười độ." Câu nào đúng?', ['今天十度零下。', '今天零下十度。', '今天下零十度。', '今天十零下度。'], 1, '零下 đứng trước con số.'),
        m('Muốn hỏi nhiệt độ, câu nào đúng?', ['今天几点度？', '今天多少度？', '今天多大度？', '今天怎么度？'], 1, '多少 + 度. 几点 hỏi giờ, 多大 hỏi tuổi.'),
        m('"Lúc có tuyết, chúng tôi chơi bên ngoài." Câu nào đúng?', ['的时候下雪，我们在外边玩儿。', '我们在外边玩儿的下雪时候。', '时候下雪，我们玩儿在外边。', '下雪的时候，我们在外边玩儿。'], 3, '下雪 + 的时候, rồi tới việc chính; nơi chốn đứng trước 玩儿.'),
        m('Trời lạnh, bạn nhắc bạn mình mặc ấm:', ['你多穿衣服！', '你穿衣服多少？', '你很穿衣服！', '你别穿衣服！'], 0, '多 + động từ = làm nhiều vào. 别穿衣服 là "đừng mặc quần áo", trái ý.'),
        m('Câu nào nghĩa là "Hôm nay không lạnh lắm"?', ['今天太不冷。', '今天不冷太。', '今天不太冷。', '今天太冷了。'], 2, '不太 + tính từ = không … lắm. 太冷了 là "lạnh quá".'),
        m('Câu nào dùng 是 đúng?', ['夏天是热。', '今天是很冷。', '天气是好。', '今天是晴天。'], 3, '晴天 là danh từ nên đi với 是. Tính từ (热, 好) thì bỏ 是.'),
        m('Bạn thấy tuyết lần đầu, reo lên:', ['雪是好看吗？', '雪别好看！', '雪真好看！', '雪多好看度！'], 2, '真 + tính từ để khen ngay lúc nhìn thấy.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b14-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 14 — 12 chữ: 气 风 太 冬 冷 雨 秋 春 穿 夏 热 雪',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về thời tiết và bốn mùa; phân biệt chắc các cặp 太 – 大 – 天, 冷 – 今, 雨 – 雪.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 14. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Đủ bốn mùa: **春 夏 秋 冬** (xuân hạ thu đông). Người Trung Quốc đọc liền bốn chữ này như một câu.',
        '**Bộ 雨** (mưa) ở trên đầu chữ **雪**: thứ gì từ trời rơi xuống thường mang bộ này.',
        '**冷** có hai chấm nước đá **冫**, **热** có bốn chấm lửa **灬**. Nhìn chấm là biết lạnh hay nóng.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 14',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['气', 'qì', 'KHÍ', '气 (khí — hơi)', '4', 'hơi, không khí', '天气'],
        ['风', 'fēng', 'PHONG', '风 (phong — gió)', '4', 'gió', '刮风 · 风很大'],
        ['太', 'tài', 'THÁI', '大 (đại — to)', '4', 'quá', '太冷了 · 太阳'],
        ['冬', 'dōng', 'ĐÔNG', '夂 (truy — bước đi chậm)', '5', 'mùa đông', '冬天'],
        ['冷', 'lěng', 'LÃNH', '冫 (băng — nước đá)', '7', 'lạnh', '很冷'],
        ['雨', 'yǔ', 'VŨ', '雨 (vũ — mưa)', '8', 'mưa', '下雨 · 雨伞'],
        ['秋', 'qiū', 'THU', '禾 (hoà — cây lúa)', '9', 'mùa thu', '秋天'],
        ['春', 'chūn', 'XUÂN', '日 (nhật — mặt trời)', '9', 'mùa xuân', '春天'],
        ['穿', 'chuān', 'XUYÊN', '穴 (huyệt — cái hang)', '9', 'mặc', '穿衣服'],
        ['夏', 'xià', 'HẠ', '夂 (truy — bước đi chậm)', '10', 'mùa hè', '夏天'],
        ['热', 'rè', 'NHIỆT', '灬 (hoả — lửa)', '10', 'nóng', '很热 · 热茶'],
        ['雪', 'xuě', 'TUYẾT', '雨 (vũ — mưa)', '11', 'tuyết', '下雪'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**气**: ba lớp hơi bốc lên, nét cuối móc xuống như làn khói.',
        '**风**: khung ngoài là cánh buồm, trong là dấu chéo, **gió** thổi căng buồm.',
        '**太** = **大** (to) + một chấm: to rồi còn thêm chấm nữa thì **quá**.',
        '**冬**: hai chấm dưới là giọt nước đá đọng lại, **mùa đông**.',
        '**冷** = **冫** (nước đá) + **令** (gợi âm lìng): chạm vào đá thì **lạnh**.',
        '**雨**: khung trời với bốn giọt nước rơi, **mưa**.',
        '**秋** = **禾** (lúa) + **火** (lửa): lúa chín vàng như lửa, **mùa thu**.',
        '**春**: ba người ra ngồi phơi **日** (mặt trời), **mùa xuân**.',
        '**穿** = **穴** (hang) + **牙** (răng): thò đầu qua lỗ áo để **mặc**.',
        '**夏**: trên là cái đầu, dưới là bàn chân bước chậm vì trời **nóng mùa hè**.',
        '**热** = **执** + **灬** (lửa): đặt trên lửa thì **nóng**.',
        '**雪** = **雨** (mưa) + **彐** (bàn tay): thứ mưa hứng được bằng tay, **tuyết**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**太 ↔ 大 ↔ 天**: 大 (to) thêm chấm dưới là 太 (quá), thêm nét ngang trên là 天 (trời, ngày).',
        '**冷 ↔ 今**: 冷 có 冫 và 令 (có một chấm giữa). 今 (nay) không có.',
        '**冬 ↔ 夏**: cùng có 夂. 冬 để 夂 ở trên, 夏 để 夂 ở dưới.',
        '**雨 ↔ 两**: 雨 có bốn chấm nước; 两 có hai chữ 人.',
        '**气 ↔ 吃**: 吃 có 口 và 乞. 气 đứng một mình có ba nét ngang ở trên.',
        '**热 ↔ 点**: cùng có 灬 dưới chân. 点 (giờ, chấm) có 占 ở trên.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b14-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 不冷 đọc bù lěng, 不热 đọc bú rè), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{今天|jīntiān}{天气|tiānqì}{很|hěn}{好|hǎo}。', ro: 'Jīntiān tiānqì hěn hǎo.', vi: 'Hôm nay thời tiết đẹp.' },
        { text: '{太|tài}{冷|lěng}{了|le}！', ro: 'Tài lěng le!', vi: 'Lạnh quá!' },
        { text: '{外边|wàibian}{下雨|xià yǔ}。', ro: 'Wàibian xià yǔ.', vi: 'Ngoài trời mưa.' },
        { text: '{明天|míngtiān}{不|bú}{热|rè}。', ro: 'Míngtiān bú rè.', vi: 'Ngày mai không nóng.' },
        { text: '{北京|Běijīng}{的|de}{冬天|dōngtiān}{下雪|xià xuě}。', ro: 'Běijīng de dōngtiān xià xuě.', vi: 'Mùa đông Bắc Kinh có tuyết.' },
        { text: '{今天|jīntiān}{风|fēng}{很|hěn}{大|dà}。', ro: 'Jīntiān fēng hěn dà.', vi: 'Hôm nay gió to.' },
        { text: '{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}！', ro: 'Nǐ duō chuān yīfu!', vi: 'Bạn mặc nhiều áo vào!' },
        { text: '{我|wǒ}{喜欢|xǐhuan}{秋天|qiūtiān}。', ro: 'Wǒ xǐhuan qiūtiān.', vi: 'Tôi thích mùa thu.' },
        { text: '{春天|chūntiān}{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}。', ro: 'Chūntiān bù lěng yě bú rè.', vi: 'Mùa xuân không lạnh cũng không nóng.' },
        { text: '{夏天|xiàtiān}{我|wǒ}{去|qù}{游泳|yóuyǒng}。', ro: 'Xiàtiān wǒ qù yóuyǒng.', vi: 'Mùa hè tôi đi bơi.' },
        { text: '{别|bié}{喝|hē}{冷|lěng}{水|shuǐ}！', ro: 'Bié hē lěng shuǐ!', vi: 'Đừng uống nước lạnh!' },
        { text: '{我|wǒ}{想|xiǎng}{喝|hē}{热|rè}{茶|chá}。', ro: 'Wǒ xiǎng hē rè chá.', vi: 'Tôi muốn uống trà nóng.' },
        { text: '{下雨|xià yǔ}{的|de}{时候|shíhou}{我|wǒ}{坐|zuò}{车|chē}。', ro: 'Xià yǔ de shíhou wǒ zuò chē.', vi: 'Lúc mưa tôi đi xe.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['气温', 'qìwēn', 'KHÍ ÔN', 'nhiệt độ không khí (từ mở rộng)'],
        ['大风', 'dàfēng', 'ĐẠI PHONG', 'gió to'],
        ['太太', 'tàitai', 'THÁI THÁI', 'bà, vợ (từ mở rộng)'],
        ['雨衣', 'yǔyī', 'VŨ Y', 'áo mưa (từ mở rộng)'],
        ['热水', 'rè shuǐ', 'NHIỆT THUỶ', 'nước nóng'],
        ['雪人', 'xuěrén', 'TUYẾT NHÂN', 'người tuyết (từ mở rộng)'],
        ['春节', 'Chūnjié', 'XUÂN TIẾT', 'Tết Nguyên đán (từ mở rộng)'],
        ['中秋节', 'Zhōngqiūjié', 'TRUNG THU TIẾT', 'Tết Trung thu (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b14-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn: thời tiết hôm nay, bốn mùa ở Bắc Kinh, thời tiết Hà Nội. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{今天|jīntiān}{是|shì}{阴天|yīntiān}，{外边|wàibian}{刮风|guā fēng}，{很|hěn}{冷|lěng}。{早上|zǎoshang}{零下|língxià}{一|yí}{度|dù}，{下午|xiàwǔ}{六|liù}{度|dù}。{我|wǒ}{穿|chuān}{大衣|dàyī}{去|qù}{上课|shàngkè}。', ro: 'Jīntiān shì yīntiān, wàibian guā fēng, hěn lěng. Zǎoshang língxià yí dù, xiàwǔ liù dù. Wǒ chuān dàyī qù shàngkè.', vi: 'Hôm nay trời râm, bên ngoài có gió, lạnh. Buổi sáng âm một độ, buổi chiều sáu độ. Tôi mặc áo khoác dày đi học.' },
        { text: '{北京|Běijīng}{的|de}{春天|chūntiān}{常常|chángcháng}{刮风|guā fēng}，{夏天|xiàtiān}{很|hěn}{热|rè}，{秋天|qiūtiān}{很|hěn}{凉快|liángkuai}，{冬天|dōngtiān}{非常|fēicháng}{冷|lěng}，{有时候|yǒu shíhou}{下雪|xià xuě}。{我|wǒ}{最|zuì}{喜欢|xǐhuan}{北京|Běijīng}{的|de}{秋天|qiūtiān}。', ro: 'Běijīng de chūntiān chángcháng guā fēng, xiàtiān hěn rè, qiūtiān hěn liángkuai, dōngtiān fēicháng lěng, yǒu shíhou xià xuě. Wǒ zuì xǐhuan Běijīng de qiūtiān.', vi: 'Mùa xuân Bắc Kinh thường có gió, mùa hè nóng, mùa thu mát, mùa đông vô cùng lạnh, có lúc có tuyết. Tôi thích mùa thu Bắc Kinh nhất.' },
        { text: '{河内|Hénèi}{不|bú}{下雪|xià xuě}。{冬天|dōngtiān}{不|bú}{太|tài}{冷|lěng}，{十五|shíwǔ}{度|dù}，{有时候|yǒu shíhou}{下雨|xià yǔ}。{夏天|xiàtiān}{太|tài}{热|rè}{了|le}，{我们|wǒmen}{都|dōu}{不|bù}{想|xiǎng}{出去|chūqù}。', ro: 'Hénèi bú xià xuě. Dōngtiān bú tài lěng, shíwǔ dù, yǒu shíhou xià yǔ. Xiàtiān tài rè le, wǒmen dōu bù xiǎng chūqù.', vi: 'Hà Nội không có tuyết. Mùa đông không lạnh lắm, mười lăm độ, có lúc mưa. Mùa hè nóng quá, chúng tôi đều không muốn ra ngoài.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 14',
      items: [
        m('Chữ nào nghĩa là "mưa"?', ['雪', '雨', '风', '两'], 1, '雨 yǔ = mưa. 雪 là tuyết, 风 là gió, 两 là số hai trước lượng từ.'),
        m('Chữ 秋 (mùa thu) gồm hai phần nào?', ['禾 + 火', '日 + 月', '雨 + 彐', '冫 + 令'], 0, '禾 (lúa) + 火 (lửa) = 秋. 雨 + 彐 = 雪, 冫 + 令 = 冷, 日 + 月 = 明.'),
        m('Bốn chấm 灬 dưới chữ 热 nghĩa là gì?', ['nước đá', 'mưa', 'lửa', 'gió'], 2, '灬 là lửa, nên 热 = nóng. Nước đá là hai chấm 冫 trong 冷.'),
        m('Âm Hán Việt của 雪 là gì?', ['TUYẾT', 'VŨ', 'PHONG', 'ĐÔNG'], 0, '雪 = TUYẾT. VŨ là 雨, PHONG là 风, ĐÔNG là 冬.'),
        m('Chữ nào nghĩa là "quá" trong 太冷了?', ['大', '天', '今', '太'], 3, '太 = 大 thêm một chấm ở dưới. 天 thêm nét ngang ở trên.'),
        m('Thứ tự nào là xuân – hạ – thu – đông?', ['春秋夏冬', '春夏秋冬', '夏春冬秋', '冬春夏秋'], 1, '春 xuân, 夏 hạ, 秋 thu, 冬 đông.'),
        m('Chữ điền vào 天（　） để thành "thời tiết" là:', ['风', '气', '雨', '吃'], 1, '天气 = thời tiết. 吃 có 乞 ở bên phải, nhìn hơi giống 气 nhưng là "ăn".'),
        m('{穿|chuān} có phần trên là 穴. 穴 nghĩa là gì?', ['mái nhà lá', 'đám mây', 'bàn tay', 'cái hang'], 3, '穴 = hang, lỗ. Mặc áo là chui qua lỗ áo.'),
        m('Biển ghi 热水. Vòi này chảy ra gì?', ['nước nóng', 'nước lạnh', 'nước mưa', 'nước đá'], 0, '热 = nóng, 水 = nước. Nước lạnh là 冷水.'),
        m('雪人 trong các từ đoán nghĩa là:', ['người lạnh lùng', 'người miền Bắc', 'người tuyết', 'áo đi tuyết'], 2, '雪 (tuyết) + 人 (người) = người tuyết.'),
      ],
    },
    {
      t: 'write',
      id: 'b14-viet-chu',
      title: 'Tập viết 12 chữ của Bài 14',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 雨 viết nét sổ giữa trước bốn chấm; 冷 viết hai chấm 冫 trước; 热 viết bốn chấm sau cùng.',
      chars: ['气', '风', '太', '冬', '冷', '雨', '秋', '春', '穿', '夏', '热', '雪'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b14-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 14 — kiểu đề HSK 1',
  goal: 'Nghe đúng thời tiết, nhiệt độ, ngày nào mưa, ngày nào nắng và lời nhắc của người nói.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **ngày nào – thời tiết gì – bao nhiêu độ**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Trong một đoạn thường có cả **今天** và **明天**. Đề hay hỏi đúng ngày mà bạn quên ghi.',
        'Nghe số độ: có **零下** ở trước hay không. Bỏ sót hai chữ này là sai cả con số.',
        '**太冷了** và **不太冷** đều có 太. Nghe xem trước nó có **不** không.',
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
      id: 'b14-nghe-1',
      title: 'Năm bức tranh về thời tiết',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{外边|wàibian}{下雪|xià xuě}。', ro: 'Wàibian xià xuě.', vi: 'Ngoài trời có tuyết.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{今天|jīntiān}{太|tài}{热|rè}{了|le}！', ro: 'Jīntiān tài rè le!', vi: 'Hôm nay nóng quá!' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{她|tā}{穿|chuān}{大衣|dàyī}。', ro: 'Tā chuān dàyī.', vi: 'Cô ấy mặc áo khoác dày.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{今天|jīntiān}{是|shì}{晴天|qíngtiān}。', ro: 'Jīntiān shì qíngtiān.', vi: 'Hôm nay trời nắng.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{今天|jīntiān}{零下|língxià}{八|bā}{度|dù}。', ro: 'Jīntiān língxià bā dù.', vi: 'Hôm nay âm tám độ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: mái nhà phủ trắng, bông tuyết bay ngoài cửa sổ.', ['Đúng (√)', 'Sai (×)'], 0, '下雪 = có tuyết → khớp.'),
        m('Câu 2 — Tranh: một người run cầm cập, quấn khăn kín cổ.', ['Đúng (√)', 'Sai (×)'], 1, '太热了 = nóng quá. Người trong tranh thì 很冷.'),
        m('Câu 3 — Tranh: một cô gái mặc áo khoác dài, dày.', ['Đúng (√)', 'Sai (×)'], 0, '穿大衣 = mặc áo khoác dày → khớp.'),
        m('Câu 4 — Tranh: người đi đường che ô, mặt đường đầy nước.', ['Đúng (√)', 'Sai (×)'], 1, '晴天 = trời nắng. Trong tranh là 下雨.'),
        m('Câu 5 — Tranh: nhiệt kế chỉ −8°C.', ['Đúng (√)', 'Sai (×)'], 0, '零下八度 = âm tám độ → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b14-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh thời tiết hoặc con số trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{明天|míngtiān}{天气|tiānqì}{怎么样|zěnmeyàng}？{下雨|xià yǔ}{吗|ma}？', ro: 'Míngtiān tiānqì zěnmeyàng? Xià yǔ ma?', vi: 'Ngày mai thời tiết thế nào? Có mưa không?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{不|bú}{下雨|xià yǔ}，{明天|míngtiān}{刮风|guā fēng}。', ro: 'Bú xià yǔ, míngtiān guā fēng.', vi: 'Không mưa, mai có gió.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{上海|Shànghǎi}{今天|jīntiān}{多少|duōshao}{度|dù}？', ro: 'Shànghǎi jīntiān duōshao dù?', vi: 'Thượng Hải hôm nay bao nhiêu độ?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{白天|báitiān}{十六|shíliù}{度|dù}，{晚上|wǎnshang}{九|jiǔ}{度|dù}。', ro: 'Báitiān shíliù dù, wǎnshang jiǔ dù.', vi: 'Ban ngày mười sáu độ, buổi tối chín độ.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{你|nǐ}{喜欢|xǐhuan}{夏天|xiàtiān}{还是|háishi}{冬天|dōngtiān}？', ro: 'Nǐ xǐhuan xiàtiān háishi dōngtiān?', vi: 'Bạn thích mùa hè hay mùa đông?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{喜欢|xǐhuan}{冬天|dōngtiān}，{夏天|xiàtiān}{太|tài}{热|rè}{了|le}。', ro: 'Wǒ xǐhuan dōngtiān, xiàtiān tài rè le.', vi: 'Tôi thích mùa đông, mùa hè nóng quá.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{外边|wàibian}{冷|lěng}，{你|nǐ}{别|bié}{骑|qí}{自行车|zìxíngchē}！', ro: 'Wàibian lěng, nǐ bié qí zìxíngchē!', vi: 'Bên ngoài lạnh, anh đừng đi xe đạp!' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{好|hǎo}，{我|wǒ}{坐|zuò}{地铁|dìtiě}{去|qù}。', ro: 'Hǎo, wǒ zuò dìtiě qù.', vi: 'Được, anh đi tàu điện ngầm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Ngày mai thời tiết thế nào?', ['có mưa', 'có gió', 'có tuyết'], 1, '不下雨，明天刮风. Mưa chỉ có trong câu hỏi.'),
        m('Cặp 2: Buổi tối Thượng Hải bao nhiêu độ?', ['9 độ', '16 độ', '19 độ'], 0, '晚上九度. 十六度 là ban ngày.'),
        m('Cặp 3: Vì sao người nữ không thích mùa hè?', ['mưa nhiều', 'không được đi học', 'nóng quá'], 2, '夏天太热了.'),
        m('Cặp 4: Người nam đi bằng gì?', ['xe đạp', 'tàu điện ngầm', 'xe buýt'], 1, '好，我坐地铁去. Xe đạp là thứ người nữ khuyên đừng đi.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Đại Vĩ rủ Lan đi chơi bóng' },
    {
      t: 'listen',
      id: 'b14-nghe-3',
      title: 'Đại Vĩ gặp Lan trước cửa hàng trong trường',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{兰兰|Lánlan}，{明天|míngtiān}{下午|xiàwǔ}{我们|wǒmen}{去|qù}{打球|dǎqiú}，{你|nǐ}{来|lái}{看|kàn}{吗|ma}？', ro: 'Lánlan, míngtiān xiàwǔ wǒmen qù dǎqiú, nǐ lái kàn ma?', vi: 'Lan ơi, chiều mai bọn mình đi chơi bóng, bạn đến xem không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{明天|míngtiān}{天气|tiānqì}{怎么样|zěnmeyàng}？{冷|lěng}{不|bu}{冷|lěng}？', ro: 'Míngtiān tiānqì zěnmeyàng? Lěng bu lěng?', vi: 'Mai thời tiết thế nào? Có lạnh không?' },
        { who: '大伟', voice: 'zh-nam', text: '{明天|míngtiān}{是|shì}{晴天|qíngtiān}，{下午|xiàwǔ}{十|shí}{度|dù}，{不|bú}{太|tài}{冷|lěng}。', ro: 'Míngtiān shì qíngtiān, xiàwǔ shí dù, bú tài lěng.', vi: 'Mai trời nắng, buổi chiều mười độ, không lạnh lắm.' },
        { who: '兰兰', voice: 'zh-nu', text: '{十|shí}{度|dù}？{我|wǒ}{觉得|juéde}{很|hěn}{冷|lěng}！{风|fēng}{大|dà}{不|bu}{大|dà}？', ro: 'Shí dù? Wǒ juéde hěn lěng! Fēng dà bu dà?', vi: 'Mười độ á? Mình thấy lạnh đấy! Gió có to không?' },
        { who: '大伟', voice: 'zh-nam', text: '{明天|míngtiān}{没有|méiyǒu}{风|fēng}。{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}，{带|dài}{一|yì}{杯|bēi}{热|rè}{茶|chá}。', ro: 'Míngtiān méiyǒu fēng. Nǐ duō chuān yīfu, dài yì bēi rè chá.', vi: 'Mai không có gió. Bạn mặc nhiều áo vào, mang theo một cốc trà nóng.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}，{我|wǒ}{去|qù}{看|kàn}。{你们|nǐmen}{几|jǐ}{点|diǎn}{打球|dǎqiú}？', ro: 'Hǎo, wǒ qù kàn. Nǐmen jǐ diǎn dǎqiú?', vi: 'Được, mình đến xem. Các bạn chơi lúc mấy giờ?' },
        { who: '大伟', voice: 'zh-nam', text: '{三|sān}{点|diǎn}。{晚上|wǎnshang}{很|hěn}{冷|lěng}，{我们|wǒmen}{四|sì}{点|diǎn}{回|huí}{宿舍|sùshè}。', ro: 'Sān diǎn. Wǎnshang hěn lěng, wǒmen sì diǎn huí sùshè.', vi: 'Ba giờ. Buổi tối lạnh, nên bốn giờ bọn mình về ký túc xá.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}，{明天|míngtiān}{见|jiàn}！', ro: 'Hǎo, míngtiān jiàn!', vi: 'Được, mai gặp nhé!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('明天天气怎么样？', ['下雨', '晴天', '刮风'], 1, '明天是晴天. Đại Vĩ còn nói 明天没有风.'),
        m('明天下午多少度？', ['十度', '四度', '三度'], 0, '下午十度. 三 và 四 là giờ: 三点, 四点.'),
        m('兰兰觉得十度怎么样？', ['不太冷', '很热', '很冷'], 2, '我觉得很冷. 不太冷 là lời của Đại Vĩ.'),
        m('兰兰明天去做什么？', ['打球', '喝咖啡', '看打球'], 2, 'Đại Vĩ rủ 来看, Lan đáp 我去看: đi xem, không chơi.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Cô Lý dặn cả lớp' },
    {
      t: 'listen',
      id: 'b14-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Cô Lý dặn trước chuyến đi Thiên An Môn sáng thứ Bảy. Ghi: ngày nào, thời tiết, bao nhiêu độ, dặn gì.',
      lines: [
        { who: '李老师', voice: 'zh-nu', text: '{大家|dàjiā}{好|hǎo}！{星期六|xīngqīliù}{我们|wǒmen}{去|qù}{天安门|Tiān\'ānmén}。', ro: "Dàjiā hǎo! Xīngqīliù wǒmen qù Tiān'ānmén.", vi: 'Chào cả lớp! Thứ Bảy chúng ta đi Thiên An Môn.' },
        { who: '李老师', voice: 'zh-nu', text: '{星期五|xīngqīwǔ}{下雪|xià xuě}，{星期六|xīngqīliù}{不|bú}{下雪|xià xuě}，{是|shì}{晴天|qíngtiān}。', ro: 'Xīngqīwǔ xià xuě, xīngqīliù bú xià xuě, shì qíngtiān.', vi: 'Thứ Sáu có tuyết, thứ Bảy không có tuyết, trời nắng.' },
        { who: '李老师', voice: 'zh-nu', text: '{星期六|xīngqīliù}{早上|zǎoshang}{零下|língxià}{三|sān}{度|dù}，{中午|zhōngwǔ}{五|wǔ}{度|dù}。', ro: 'Xīngqīliù zǎoshang língxià sān dù, zhōngwǔ wǔ dù.', vi: 'Sáng thứ Bảy âm ba độ, buổi trưa năm độ.' },
        { who: '李老师', voice: 'zh-nu', text: '{你们|nǐmen}{多|duō}{穿|chuān}{衣服|yīfu}，{带|dài}{热|rè}{水|shuǐ}，{别|bié}{喝|hē}{冷|lěng}{水|shuǐ}。', ro: 'Nǐmen duō chuān yīfu, dài rè shuǐ, bié hē lěng shuǐ.', vi: 'Các em mặc nhiều áo vào, mang nước nóng, đừng uống nước lạnh.' },
        { who: '李老师', voice: 'zh-nu', text: '{我们|wǒmen}{八|bā}{点|diǎn}{在|zài}{学校|xuéxiào}{前边|qiánbian}{见|jiàn}，{坐|zuò}{地铁|dìtiě}{去|qù}。', ro: 'Wǒmen bā diǎn zài xuéxiào qiánbian jiàn, zuò dìtiě qù.', vi: 'Tám giờ chúng ta gặp nhau trước trường, đi tàu điện ngầm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('星期六天气怎么样？', ['晴天', '下雪', '下雨'], 0, '星期五下雪，星期六不下雪，是晴天. Tuyết là chuyện thứ Sáu.'),
        m('星期六早上多少度？', ['三度', '零下三度', '五度'], 1, '早上零下三度，中午五度.'),
        m('李老师说带什么？', ['热水', '雨伞', '冷水'], 0, '带热水，别喝冷水. Cô không nhắc tới ô.'),
        m('他们怎么去天安门？', ['走路', '坐公交车', '坐地铁'], 2, '坐地铁去.'),
        m('他们几点见？', ['五点', '八点', '十点'], 1, '我们八点在学校前边见. 五 là số độ buổi trưa.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b14-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 14 — nói về thời tiết và mùa mình thích',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về thời tiết; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tả thời tiết quê mình trong 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **热 rè** (cong lưỡi) · **冷 lěng** · **雪 xuě** (tròn môi) · **秋天 qiūtiān** · **春天 chūntiān** · **穿 chuān** · **零下 língxià**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 14.',
        'Cuối bài: trả lời 5 câu hỏi về **thời tiết nơi bạn ở** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b14-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{太|tài}{冷|lěng}{了|le}！', ipa: 'Tài lěng le!', vi: 'Lạnh quá! — tài rơi, lěng trầm, le nhẹ' },
        { text: '{今天|jīntiān}{真|zhēn}{热|rè}！', ipa: 'Jīntiān zhēn rè!', vi: 'Hôm nay nóng thật! — rè cong lưỡi' },
        { text: '{外边|wàibian}{下雨|xià yǔ}。', ipa: 'Wàibian xià yǔ.', vi: 'Ngoài trời mưa. — yǔ tròn môi' },
        { text: '{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ipa: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Hôm nay thời tiết thế nào? — tiānqì 1–4' },
        { text: '{今天|jīntiān}{多少|duōshao}{度|dù}？', ipa: 'Jīntiān duōshao dù?', vi: 'Hôm nay bao nhiêu độ? — dù thanh 4' },
        { text: '{今天|jīntiān}{零下|língxià}{五|wǔ}{度|dù}。', ipa: 'Jīntiān língxià wǔ dù.', vi: 'Hôm nay âm năm độ. — língxià 2–4' },
        { text: '{明天|míngtiān}{不|bú}{下雨|xià yǔ}。', ipa: 'Míngtiān bú xià yǔ.', vi: 'Ngày mai không mưa. — bú xià (不 → bú)' },
        { text: '{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}！', ipa: 'Nǐ duō chuān yīfu!', vi: 'Bạn mặc nhiều áo vào! — chuān uốn lưỡi' },
        { text: '{外边|wàibian}{很|hěn}{冷|lěng}，{别|bié}{出去|chūqù}！', ipa: 'Wàibian hěn lěng, bié chūqù!', vi: 'Bên ngoài lạnh, đừng ra ngoài! — hén lěng: 很 đọc lên giọng' },
        { text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{秋天|qiūtiān}。', ipa: 'Wǒ zuì xǐhuan qiūtiān.', vi: 'Tôi thích mùa thu nhất. — qiū phẳng lưỡi' },
        { text: '{北京|Běijīng}{的|de}{冬天|dōngtiān}{有时候|yǒu shíhou}{下雪|xià xuě}。', ipa: 'Běijīng de dōngtiān yǒu shíhou xià xuě.', vi: 'Mùa đông Bắc Kinh có lúc có tuyết. — xuě: x + üe' },
        { text: '{下雨|xià yǔ}{的|de}{时候|shíhou}{我|wǒ}{不|bù}{出去|chūqù}。', ipa: 'Xià yǔ de shíhou wǒ bù chūqù.', vi: 'Lúc mưa tôi không ra ngoài. — shíhou: hou nhẹ' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu về thời tiết',
      items: [
        '**r** trong 热 **rè**: lưỡi cong lên, rung nhẹ, miệng mở vừa. Đừng đọc thành "giơ" hay "zưa".',
        '**x – sh**: 下 **xià**, 雪 **xuě** (lưỡi phẳng) khác 少 **shǎo**, 时 **shí** (cong lưỡi).',
        '**ch – q**: 春 **chūn**, 穿 **chuān** cong lưỡi; 秋 **qiū** lưỡi phẳng, môi dẹt.',
        '**很冷 hěn lěng**: hai thanh 3 liền nhau, chữ đầu đọc lên giọng (hén lěng). Pinyin vẫn ghi hěn.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Câu hỏi về thời tiết rất hợp để khởi động buổi thi nói. Đọc mẫu đối đáp dưới đây. Thí sinh trả lời đủ ba ý: **thế nào – bao nhiêu độ – vì vậy mình làm gì**.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Hôm nay thời tiết thế nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{今天|jīntiān}{是|shì}{晴天|qíngtiān}，{二十二|èrshí\'èr}{度|dù}，{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}。', ro: "Jīntiān shì qíngtiān, èrshí'èr dù, bù lěng yě bú rè.", vi: 'Hôm nay trời nắng, hai mươi hai độ, không lạnh cũng không nóng ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{家|jiā}{在|zài}{哪儿|nǎr}？{那儿|nàr}{的|de}{夏天|xiàtiān}{热|rè}{不|bu}{热|rè}？', ro: 'Nǐ jiā zài nǎr? Nàr de xiàtiān rè bu rè?', vi: 'Nhà em ở đâu? Mùa hè ở đó có nóng không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{家|jiā}{在|zài}{河内|Hénèi}。{夏天|xiàtiān}{非常|fēicháng}{热|rè}，{常常|chángcháng}{三十八|sānshíbā}{度|dù}。', ro: 'Wǒ jiā zài Hénèi. Xiàtiān fēicháng rè, chángcháng sānshíbā dù.', vi: 'Nhà em ở Hà Nội. Mùa hè nóng vô cùng, thường ba mươi tám độ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{最|zuì}{喜欢|xǐhuan}{什么|shénme}{天气|tiānqì}？', ro: 'Nǐ zuì xǐhuan shénme tiānqì?', vi: 'Em thích thời tiết nào nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{秋天|qiūtiān}，{秋天|qiūtiān}{很|hěn}{凉快|liángkuai}。', ro: 'Wǒ zuì xǐhuan qiūtiān, qiūtiān hěn liángkuai.', vi: 'Em thích mùa thu nhất, mùa thu mát ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{下雨|xià yǔ}{的|de}{时候|shíhou}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Xià yǔ de shíhou nǐ zuò shénme?', vi: 'Lúc mưa em làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{下雨|xià yǔ}{的|de}{时候|shíhou}{我|wǒ}{不|bù}{出去|chūqù}，{我|wǒ}{在|zài}{家|jiā}{看|kàn}{电影|diànyǐng}。', ro: 'Xià yǔ de shíhou wǒ bù chūqù, wǒ zài jiā kàn diànyǐng.', vi: 'Lúc mưa em không ra ngoài, em xem phim ở nhà ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{想|xiǎng}{不|bu}{想|xiǎng}{看|kàn}{雪|xuě}？', ro: 'Nǐ xiǎng bu xiǎng kàn xuě?', vi: 'Em có muốn ngắm tuyết không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{很|hěn}{想|xiǎng}！{越南|Yuènán}{很|hěn}{少|shǎo}{下雪|xià xuě}，{我|wǒ}{想|xiǎng}{去|qù}{北京|Běijīng}{看|kàn}{雪|xuě}。', ro: 'Hěn xiǎng! Yuènán hěn shǎo xià xuě, wǒ xiǎng qù Běijīng kàn xuě.', vi: 'Rất muốn ạ! Việt Nam hiếm khi có tuyết, em muốn đến Bắc Kinh ngắm tuyết.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về thời tiết',
      items: [
        'Hỏi 怎么样 thì đáp bằng **tính từ hoặc hiện tượng**: 很冷, 下雨, 是晴天. Đáp 是 là lạc.',
        'Thêm con số: có **多少度** thì câu trả lời chắc hơn hẳn.',
        'Khen chê cho đúng khuôn: **太…了**, **真…**. Đừng nói 很太冷.',
        'Kết bằng một việc mình làm: 我多穿衣服。 Wǒ duō chuān yīfu. hoặc 我不想出去。 Wǒ bù xiǎng chūqù.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với nơi bạn ở**, rồi nghe lại xem có lỡ thêm 是 trước tính từ không. Sau đó thử nói liền 40 giây: **hôm nay thế nào → bao nhiêu độ → mùa hè, mùa đông ở quê bạn → bạn thích mùa nào → lúc mưa bạn làm gì**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{今天|jīntiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Jīntiān tiānqì zěnmeyàng?', vi: 'Hôm nay thời tiết thế nào? → 今天很… / 今天是晴天。' },
        { en: '{今天|jīntiān}{多少|duōshao}{度|dù}？', ro: 'Jīntiān duōshao dù?', vi: 'Hôm nay bao nhiêu độ? → 今天…度。' },
        { en: '{你|nǐ}{最|zuì}{喜欢|xǐhuan}{什么|shénme}{天气|tiānqì}？', ro: 'Nǐ zuì xǐhuan shénme tiānqì?', vi: 'Bạn thích thời tiết nào nhất? → 我最喜欢…。' },
        { en: '{你|nǐ}{家|jiā}{那儿|nàr}{的|de}{冬天|dōngtiān}{冷|lěng}{不|bu}{冷|lěng}？', ro: 'Nǐ jiā nàr de dōngtiān lěng bu lěng?', vi: 'Mùa đông chỗ nhà bạn có lạnh không? → 很冷 / 不太冷，…度。' },
        { en: '{下雨|xià yǔ}{的|de}{时候|shíhou}{你|nǐ}{做|zuò}{什么|shénme}？', ro: 'Xià yǔ de shíhou nǐ zuò shénme?', vi: 'Lúc mưa bạn làm gì? → 下雨的时候，我…。' },
      ],
    },
    {
      t: 'speak',
      id: 'b14-noi-ghi-am',
      part: '1',
      questions: ['今天天气怎么样？', '今天多少度？', '你最喜欢什么天气？', '你家那儿的冬天冷不冷？', '下雨的时候你做什么？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b14-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 14 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 14: tả thời tiết không thêm 是, dùng 太…了, 真, 不太, nói nhiệt độ, 的时候, 多 / 别 + động từ và đọc hiểu một đoạn kể về thời tiết.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu hỏi có/không nhận cả hai kiểu: …吗 và A不A.',
        'Ô pinyin: gõ **có dấu** (tiānqì) hoặc **dạng số** (tian1qi4).',
        'Công thức cốt lõi: **S + 很 + tính từ** · **太…了** · **下雨 / 刮风** · **零下 + số + 度** · **…的时候** · **多 / 别 + V**.',
        'Đạt ≥ 80% → sang Bài 15. Dưới 70% → ôn kỹ Ngữ pháp ① (không có 是) và ② (太…了, 不太).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b14-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: 'S + 很 + tính từ · 太…了 · 下雨 · 度 · 的时候 · 多 / 别 + V',
      items: [
        { q: 'Hôm nay thời tiết thế nào?', answers: ['今天天气怎么样？', '今天的天气怎么样？'], hint: '天气 · 怎么样' },
        { q: 'Hôm nay lạnh quá!', answers: ['今天太冷了！', '今天真冷！'], hint: '太 · 冷 · 了' },
        { q: 'Ngoài trời mưa, bạn có ô không?', answers: ['外边下雨，你有雨伞吗？', '外边下雨，你有没有雨伞？'], hint: '外边 · 下雨 · 雨伞' },
        { q: 'Ngày mai không mưa.', answers: ['明天不下雨。'], hint: '不 · 下雨' },
        { q: 'Hôm nay bao nhiêu độ?', answers: ['今天多少度？'], hint: '多少 · 度' },
        { q: 'Buổi tối âm ba độ.', answers: ['晚上零下三度。'], hint: '零下 · 度' },
        { q: 'Mùa hè Hà Nội nóng vô cùng.', answers: ['河内的夏天非常热。', '河内夏天非常热。'], hint: '夏天 · 非常 · 热' },
        { q: 'Tôi thích mùa thu nhất.', answers: ['我最喜欢秋天。'], hint: '最 · 喜欢 · 秋天' },
        { q: 'Bạn mặc nhiều áo vào!', answers: ['你多穿衣服！', '多穿衣服！', '你多穿一点儿衣服！', '你多穿一点儿！'], hint: '多 · 穿 · 衣服' },
        { q: 'Đừng ra ngoài, bên ngoài gió to.', answers: ['别出去，外边风很大。', '别出去，外边的风很大。', '你别出去，外边风很大。'], hint: '别 · 出去 · 风很大' },
        { q: 'Lúc mưa tôi đi xe buýt.', answers: ['下雨的时候，我坐公交车。', '下雨的时候我坐公交车去。', '我下雨的时候坐公交车。'], hint: '下雨的时候 · 坐' },
        { q: 'Hôm nay không nóng lắm.', answers: ['今天不太热。'], hint: '不太 · 热' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b14-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '天气 tiānqì · 下雨 xià yǔ · 冷 lěng · 热 rè',
      items: [
        { q: '天气 (thời tiết)', answers: py('tiānqì', 'tian1qi4', 'tiān qì', 'tian1 qi4'), hint: '1 + 4' },
        { q: '冷 (lạnh)', answers: py('lěng', 'leng3'), hint: 'thanh 3' },
        { q: '热 (nóng)', answers: py('rè', 're4'), hint: 'thanh 4, cong lưỡi' },
        { q: '下雨 (mưa)', answers: py('xià yǔ', 'xia4 yu3', 'xiàyǔ', 'xia4yu3'), hint: '4 + 3' },
        { q: '下雪 (có tuyết)', answers: py('xià xuě', 'xia4 xue3', 'xiàxuě', 'xia4xue3'), hint: '4 + 3' },
        { q: '穿 (mặc)', answers: py('chuān', 'chuan1'), hint: 'thanh 1, uốn lưỡi' },
        { q: '秋天 (mùa thu)', answers: py('qiūtiān', 'qiu1tian1', 'qiū tiān', 'qiu1 tian1'), hint: '1 + 1' },
        { q: '怎么样 (thế nào)', answers: py('zěnmeyàng', 'zen3meyang4', 'zen3me5yang4', 'zěnme yàng', 'zen3me yang4', 'zen3 me yang4'), hint: '3 + nhẹ + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b14-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 今天很冷，你（　）穿衣服！', ['别', '太', '多', '不'], 2, 'Lạnh thì khuyên mặc nhiều: 多穿. 别 và 不 trái ý, 太 không đứng trước động từ như vậy.'),
        m('Chọn từ đúng: 春天常常（　）风。', ['下', '刮', '穿', '带'], 1, 'Gió dùng 刮. 下 dùng cho mưa, tuyết.'),
        m('A: 今天天气怎么样？ B: （　）。', ['不太好，下雨', '是，我很好', '我坐公交车', '今天星期三'], 0, 'Hỏi thời tiết thì đáp về thời tiết.'),
        m('Câu nào **sai**?', ['明天天气很好。', '明天是晴天。', '明天天气是好。', '明天天气不好。'], 2, '好 là tính từ, câu tả bình thường không dùng 是.'),
        m('Bạn mở cửa sổ, thấy trời xanh, gió mát. Bạn nói:', ['天气真好！', '天气真的吗？', '太冷了！', '别下雨！'], 0, '真 + tính từ để khen ngay lúc cảm nhận.'),
        m('北京零下五度，上海八度。 Nơi nào lạnh hơn?', ['Thượng Hải', 'Hai nơi như nhau', 'Không biết được', 'Bắc Kinh'], 3, '零下五度 = −5 độ, thấp hơn 8 độ.'),
        m('"Lúc nóng tôi đi bơi." Câu nào đúng?', ['时候热，我去游泳。', '热的时候，我去游泳。', '我去游泳，的时候热。', '热时候的，我去游泳。'], 1, 'Tính từ + 的时候, đứng trước việc chính.'),
        m('Câu nào nghĩa là "Đừng uống cà phê!"?', ['多喝咖啡！', '别喝咖啡！', '不喝咖啡吗？', '没有咖啡！'], 1, '别 + động từ = đừng.'),
        m('Từ nào **không** phải là mùa?', ['春天', '秋天', '冬天', '晴天'], 3, '晴天 = ngày nắng. Ba từ kia là xuân, thu, đông.'),
        m('Chọn câu đúng về mức độ:', ['今天不太冷。', '今天很太冷。', '今天太不冷了很。', '今天真很冷了。'], 0, 'Mỗi câu chỉ một từ mức độ. 不太冷 = không lạnh lắm.'),
        m('老板说：“外边下雨，你带雨伞。” Bà chủ khuyên gì?', ['Mua áo mưa.', 'Ở lại ăn cơm.', 'Mang ô theo.', 'Về nhà ngay.'], 2, '带雨伞 = mang ô.'),
        m('你觉得河内的夏天怎么样？ Câu đáp nào hợp?', ['我觉得夏天是六月。', '对，我是河内人。', '我去河内的夏天。', '太热了，我不喜欢。'], 3, 'Hỏi 觉得…怎么样 thì nói cảm nhận.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b14-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Gió bên ngoài to.', chips: ['{外边|wàibian}', '{的|de}', '{风|fēng}', '{很|hěn}', '{大|dà}', '{高|gāo}'], answer: ['{外边|wàibian}', '{的|de}', '{风|fēng}', '{很|hěn}', '{大|dà}'], ro: 'Wàibian de fēng hěn dà.' },
        { vi: 'Hôm nay thời tiết đẹp thật!', chips: ['{今天|jīntiān}', '{天气|tiānqì}', '{真|zhēn}', '{好|hǎo}', '{是|shì}'], answer: ['{今天|jīntiān}', '{天气|tiānqì}', '{真|zhēn}', '{好|hǎo}'], alt: [['{天气|tiānqì}', '{今天|jīntiān}', '{真|zhēn}', '{好|hǎo}']], ro: 'Jīntiān tiānqì zhēn hǎo!' },
        { vi: 'Mùa đông ở Việt Nam không lạnh lắm.', chips: ['{越南|Yuènán}', '{的|de}', '{冬天|dōngtiān}', '{不|bú}', '{太|tài}', '{冷|lěng}', '{了|le}'], answer: ['{越南|Yuènán}', '{的|de}', '{冬天|dōngtiān}', '{不|bú}', '{太|tài}', '{冷|lěng}'], ro: 'Yuènán de dōngtiān bú tài lěng.' },
        { vi: 'Hôm nay cao nhất tám độ.', chips: ['{今天|jīntiān}', '{最|zuì}', '{高|gāo}', '{八|bā}', '{度|dù}', '{个|ge}'], answer: ['{今天|jīntiān}', '{最|zuì}', '{高|gāo}', '{八|bā}', '{度|dù}'], ro: 'Jīntiān zuì gāo bā dù.' },
        { vi: 'Lúc lạnh tôi uống trà nóng.', chips: ['{冷|lěng}', '{的|de}', '{时候|shíhou}', '{我|wǒ}', '{喝|hē}', '{热|rè}', '{茶|chá}', '{多|duō}'], answer: ['{冷|lěng}', '{的|de}', '{时候|shíhou}', '{我|wǒ}', '{喝|hē}', '{热|rè}', '{茶|chá}'], alt: [['{我|wǒ}', '{冷|lěng}', '{的|de}', '{时候|shíhou}', '{喝|hē}', '{热|rè}', '{茶|chá}']], ro: 'Lěng de shíhou wǒ hē rè chá.' },
        { vi: 'Bên ngoài mưa, đừng đi xe đạp!', chips: ['{外边|wàibian}', '{下雨|xià yǔ}', '{别|bié}', '{骑|qí}', '{自行车|zìxíngchē}', '{不|bù}'], answer: ['{外边|wàibian}', '{下雨|xià yǔ}', '{别|bié}', '{骑|qí}', '{自行车|zìxíngchē}'], ro: 'Wàibian xià yǔ bié qí zìxíngchē!' },
        { vi: 'Bạn uống nhiều nước vào!', chips: ['{你|nǐ}', '{多|duō}', '{喝|hē}', '{水|shuǐ}', '{很|hěn}'], answer: ['{你|nǐ}', '{多|duō}', '{喝|hē}', '{水|shuǐ}'], ro: 'Nǐ duō hē shuǐ!' },
        { vi: 'Bạn thích thời tiết nào nhất?', chips: ['{你|nǐ}', '{最|zuì}', '{喜欢|xǐhuan}', '{什么|shénme}', '{天气|tiānqì}', '{怎么样|zěnmeyàng}'], answer: ['{你|nǐ}', '{最|zuì}', '{喜欢|xǐhuan}', '{什么|shénme}', '{天气|tiānqì}'], ro: 'Nǐ zuì xǐhuan shénme tiānqì?' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b14-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'không 是 trước tính từ · 太…了 · 刮风 · 零下 + số · 多 + V',
      items: [
        { q: '~~今天是冷。~~ (Hôm nay lạnh.)', answers: ['今天很冷。'], hint: 'Tính từ không đi với 是' },
        { q: '~~太很热了！~~ (Nóng quá!)', answers: ['太热了！'], hint: 'Một từ mức độ là đủ' },
        { q: '~~外边下风。~~ (Ngoài trời có gió.)', answers: ['外边刮风。', '外边有风。'], hint: 'Gió không "rơi"' },
        { q: '~~今天五度零下。~~ (Hôm nay âm năm độ.)', answers: ['今天零下五度。'], hint: 'Vị trí của 零下' },
        { q: '~~你穿衣服多！~~ (Bạn mặc nhiều áo vào!)', answers: ['你多穿衣服！', '多穿衣服！'], hint: '多 đứng trước động từ' },
        { q: '~~时候下雨，我不出去。~~ (Lúc mưa tôi không ra ngoài.)', answers: ['下雨的时候，我不出去。', '我下雨的时候不出去。'], hint: '的时候 ở cuối cụm' },
        { q: '~~天气怎么样今天？~~ (Hôm nay thời tiết thế nào?)', answers: ['今天天气怎么样？'], hint: 'Thời gian đứng đầu' },
        { q: '~~你不出去，外边很冷！~~ (Đừng ra ngoài, bên ngoài lạnh lắm!)', answers: ['你别出去，外边很冷！', '别出去，外边很冷！', '你不要出去，外边很冷！'], hint: 'Can người khác thì không dùng 不 một mình' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Mùa đông đầu tiên của Lan',
      intro: 'Lan viết về thời tiết Bắc Kinh tháng Mười một. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{现在|xiànzài}{是|shì}{十一月|shíyīyuè}，{北京|Běijīng}{的|de}{天气|tiānqì}{很|hěn}{冷|lěng}。{白天|báitiān}{七|qī}{度|dù}，{晚上|wǎnshang}{零下|língxià}{两|liǎng}{度|dù}，{常常|chángcháng}{刮风|guā fēng}。{河内|Hénèi}{现在|xiànzài}{二十五|èrshíwǔ}{度|dù}，{不|bù}{冷|lěng}{也|yě}{不|bú}{热|rè}。' },
        { label: 'B', text: '{我|wǒ}{早上|zǎoshang}{不|bù}{想|xiǎng}{起床|qǐchuáng}，{宿舍|sùshè}{里|li}{很|hěn}{暖和|nuǎnhuo}，{外边|wàibian}{太|tài}{冷|lěng}{了|le}！{安娜|Ānnà}{觉得|juéde}{不|bú}{太|tài}{冷|lěng}。{她|tā}{说|shuō}：“{俄罗斯|Éluósī}{的|de}{冬天|dōngtiān}{零下|língxià}{二十|èrshí}{度|dù}，{北京|Běijīng}{很|hěn}{暖和|nuǎnhuo}！”{她|tā}{每天|měi tiān}{早上|zǎoshang}{都|dōu}{去|qù}{跑步|pǎobù}。' },
        { label: 'C', text: '{王明|Wáng Míng}{说|shuō}，{十二月|shí\'èryuè}{北京|Běijīng}{有时候|yǒu shíhou}{下雪|xià xuě}。{河内|Hénèi}{不|bú}{下雪|xià xuě}，{我|wǒ}{很|hěn}{想|xiǎng}{看|kàn}{雪|xuě}。{妈妈|māma}{说|shuō}：“{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}，{多|duō}{喝|hē}{热|rè}{水|shuǐ}，{别|bié}{去|qù}{外边|wàibian}{玩儿|wánr}{雪|xuě}！”{我|wǒ}{想|xiǎng}{去|qù}{玩儿|wánr}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b14-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('北京晚上多少度？', ['七度', '二十五度', '零下两度'], 2, 'Đoạn A: 白天七度，晚上零下两度. 二十五度 là Hà Nội.'),
        m('Vì sao buổi sáng Lan không muốn dậy?', ['Ngoài trời lạnh quá.', 'Cô học muộn.', 'Cô không thích trường.'], 0, 'Đoạn B: 宿舍里很暖和，外边太冷了！'),
        m('谁觉得北京不太冷？', ['王明', '安娜', '兰兰的妈妈'], 1, 'Đoạn B: 安娜觉得不太冷, vì mùa đông Nga âm hai mươi độ.'),
        m('兰兰想做什么？', ['看雪', '去俄罗斯', '每天跑步'], 0, 'Đoạn C: 我很想看雪. Chạy bộ là việc của Anna.'),
        m('Câu nào **đúng** với bài đọc?', ['Hà Nội tháng Mười một có tuyết.', 'Bắc Kinh tháng Mười một ít gió.', 'Mẹ Lan dặn con uống nhiều nước nóng.'], 2, 'Đoạn C: 多喝热水. Hà Nội không có tuyết; đoạn A nói Bắc Kinh 常常刮风.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 14',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 14', 'Sang Bài 15 (việc đã làm). Gọi 📞 CuongMini tả thời tiết hôm nay trong 40 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Khi nào dùng 是, khi nào dùng 很" và "Thang nhiệt từ nhẹ tới mạnh".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ① (không có 是) và ② (太…了 / 不太), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_14: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
