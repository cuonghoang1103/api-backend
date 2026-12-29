/**
 * Bài 13 — HSK 1 · 我会说汉语: sở thích và khả năng, 喜欢, 会, 能, 可以, 怎么 + V, 用汉语怎么说 (khoá CH).
 *
 * Phạm vi: từ Bài 1–12 + 喜欢, 爱, 爱好, 最, 电影, 电影院, 电视, 歌, 会, 能, 说, 说话, 听, 读, 写, 字, 汉字, 中文, 外语, 用, 唱, 唱歌, 球, 打球, 读书.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 音乐, 可以, 跑步, 游泳, 做饭. Tên tiếng 越南语, 俄语 dùng như tên riêng, suy ra từ 外语/英语.
 * Chưa dùng 得 bổ ngữ (说得很好), 会 nghĩa "sẽ", 听不懂, 一起/吧 (Bài 17), 了 việc đã xong (Bài 15).
 *
 * Quy ước pinyin như Bài 0–12. 喜欢 xǐhuan (欢 nhẹ); 爱好 àihào; 音乐 yīnyuè / 快乐 kuàilè. 不 ở giữa A不A ghi thanh nhẹ.
 *
 * Nhân vật như Bài 12. Sự thật mới chốt ở Bài 13:
 * - Lan: thích xem phim (nhất là phim Trung Quốc), đọc sách; không thích nấu ăn lắm nhưng biết vài món Việt; chưa biết bơi, Vương Minh dạy chiều Chủ nhật.
 * - Anna: thích nghe nhạc, hát; biết nấu món Nga; không biết chơi bóng.
 * - Đại Vĩ: mê chơi bóng, biết bơi; nói được một chút tiếng Trung, không biết hát, không biết nấu ăn.
 * - Vương Minh: thích chơi bóng, biết bơi; không biết nấu ăn. Cô Lý không biết lái xe.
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
  id: 'b13-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 我会说汉语 — Thích gì, biết làm gì, có đi được không',
  goal: 'Nói mình thích gì, biết làm gì, có làm được việc gì lúc này không; hỏi một thứ hoặc một chữ nói và đọc thế nào bằng tiếng Trung.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 13 học gì',
      items: [
        'Nói sở thích: **我喜欢看电影。 Wǒ xǐhuan kàn diànyǐng.** (Tôi thích xem phim.) Thích nhất: **我最喜欢唱歌。 Wǒ zuì xǐhuan chànggē.**',
        'Biết làm nhờ học: **会**. **我会说汉语。 Wǒ huì shuō Hànyǔ.** (Tôi biết nói tiếng Trung.) Biết một chút: **我会说一点儿汉语。 Wǒ huì shuō yìdiǎnr Hànyǔ.**',
        'Làm được trong hoàn cảnh này: **能**. **我今天不能去。 Wǒ jīntiān bù néng qù.** (Hôm nay tôi không đi được.)',
        'Hỏi cách nói, cách đọc, cách viết: **这个字怎么读？ Zhè ge zì zěnme dú?** · **这个用汉语怎么说？ Zhè ge yòng Hànyǔ zěnme shuō?**',
        'Hỏi có/không: **你会不会游泳？ Nǐ huì bu huì yóuyǒng?** · **你能不能来？ Nǐ néng bu néng lái?**',
      ],
    },
    { t: 'h', text: 'Học xong Bài 13 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Làm quen kỹ hơn ở ký túc xá', 'Hỏi và kể sở thích', '你喜欢做什么？'],
        ['2. Trong giờ học', 'Hỏi cô chữ này đọc sao, vật này nói thế nào', '这个字怎么读？'],
        ['3. Bạn rủ chơi bóng', 'Nói biết hay không biết, đi được hay không', '我会打球，今天不能去。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Khi nghe hãy để ý ba chữ nhỏ **喜欢, 会, 能**. Tiếng Việt có lúc dùng chung một chữ "được" hoặc "biết", tiếng Trung thì tách ra.',
    },
    { t: 'h', text: 'Tình huống 1 — Bạn thích làm gì?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Buổi tối, học xong bài, Lan và Anna ngồi trong phòng ký túc xá. Anna đang nghe nhạc. Hai cô kể cho nhau nghe mình thích gì.',
    },
    {
      t: 'dialogue',
      title: '你喜欢做什么？— Bạn thích làm gì?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{安娜|Ānnà}，{你|nǐ}{每天|měi tiān}{晚上|wǎnshang}{都|dōu}{听|tīng}{音乐|yīnyuè}，{你|nǐ}{很|hěn}{喜欢|xǐhuan}{音乐|yīnyuè}{吗|ma}？', ro: 'Ānnà, nǐ měi tiān wǎnshang dōu tīng yīnyuè, nǐ hěn xǐhuan yīnyuè ma?', vi: 'Anna, tối nào bạn cũng nghe nhạc, bạn thích nhạc lắm à?' },
        { who: '安娜 Anna', role: 'c', text: '{对|duì}，{我|wǒ}{非常|fēicháng}{喜欢|xǐhuan}。{我|wǒ}{也|yě}{喜欢|xǐhuan}{唱歌|chànggē}。{你|nǐ}{呢|ne}？{你|nǐ}{的|de}{爱好|àihào}{是|shì}{什么|shénme}？', ro: 'Duì, wǒ fēicháng xǐhuan. Wǒ yě xǐhuan chànggē. Nǐ ne? Nǐ de àihào shì shénme?', vi: 'Ừ, mình rất thích. Mình cũng thích hát nữa. Còn bạn? Sở thích của bạn là gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}，{也|yě}{喜欢|xǐhuan}{看|kàn}{书|shū}。{我|wǒ}{最|zuì}{喜欢|xǐhuan}{看|kàn}{中国|Zhōngguó}{电影|diànyǐng}。', ro: 'Wǒ xǐhuan kàn diànyǐng, yě xǐhuan kàn shū. Wǒ zuì xǐhuan kàn Zhōngguó diànyǐng.', vi: 'Mình thích xem phim, cũng thích đọc sách. Mình thích nhất là xem phim Trung Quốc.' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{喜欢|xǐhuan}{不|bu}{喜欢|xǐhuan}{做饭|zuòfàn}？', ro: 'Nǐ xǐhuan bu xǐhuan zuòfàn?', vi: 'Bạn có thích nấu ăn không?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{不|bú}{太|tài}{喜欢|xǐhuan}{做饭|zuòfàn}，{我|wǒ}{喜欢|xǐhuan}{吃|chī}！', ro: 'Wǒ bú tài xǐhuan zuòfàn, wǒ xǐhuan chī!', vi: 'Mình không thích nấu ăn lắm, mình thích ăn!' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{会|huì}{做饭|zuòfàn}，{我|wǒ}{会|huì}{做|zuò}{俄罗斯|Éluósī}{菜|cài}。{星期天|xīngqītiān}{我|wǒ}{做饭|zuòfàn}，{你|nǐ}{来|lái}{吃|chī}。', ro: 'Wǒ huì zuòfàn, wǒ huì zuò Éluósī cài. Xīngqītiān wǒ zuòfàn, nǐ lái chī.', vi: 'Mình biết nấu ăn, mình biết nấu món Nga. Chủ nhật mình nấu, bạn đến ăn nhé.' },
        { who: '兰兰 Lan', role: 'a', text: '{太|tài}{好|hǎo}{了|le}！{谢谢|xièxie}{你|nǐ}！', ro: 'Tài hǎo le! Xièxie nǐ!', vi: 'Tuyệt quá! Cảm ơn bạn!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**喜欢音乐 xǐhuan yīnyuè** (thích + danh từ) và **喜欢唱歌 xǐhuan chànggē** (thích + động từ). Sau 喜欢 đặt thẳng, không cần thêm từ "là" hay "việc".',
        '**非常喜欢 fēicháng xǐhuan**, **很喜欢 hěn xǐhuan**, **不太喜欢 bú tài xǐhuan**: từ chỉ mức độ đứng **trước** 喜欢.',
        '**你的爱好是什么？ Nǐ de àihào shì shénme?** 爱好 là danh từ "sở thích". 好 trong từ này đọc **hào** (thanh 4), khác 好 hǎo (tốt).',
        '**最喜欢看中国电影 zuì xǐhuan kàn Zhōngguó diànyǐng** = thích nhất là xem phim Trung Quốc. 最 cũng đứng trước.',
        '**喜欢不喜欢 xǐhuan bu xǐhuan** = có thích không. Nói gọn 喜不喜欢 cũng đúng.',
        '**会做饭 huì zuòfàn** = biết nấu ăn: việc phải học mới biết.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{喜欢|xǐhuan}{做|zuò}{什么|shénme}？', ro: 'Nǐ xǐhuan zuò shénme?', vi: 'Bạn thích làm gì?' },
        { en: '{我|wǒ}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', ro: 'Wǒ xǐhuan kàn diànyǐng.', vi: 'Tôi thích xem phim.' },
        { en: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{唱歌|chànggē}。', ro: 'Wǒ zuì xǐhuan chànggē.', vi: 'Tôi thích hát nhất.' },
        { en: '{你|nǐ}{的|de}{爱好|àihào}{是|shì}{什么|shénme}？', ro: 'Nǐ de àihào shì shénme?', vi: 'Sở thích của bạn là gì?' },
        { en: '{我|wǒ}{不|bú}{太|tài}{喜欢|xǐhuan}{做饭|zuòfàn}。', ro: 'Wǒ bú tài xǐhuan zuòfàn.', vi: 'Tôi không thích nấu ăn lắm.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Chữ này đọc thế nào ạ?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trong giờ của cô Lý. Đại Vĩ gặp một chữ lạ trong sách, lại quên mất tên của một món đồ trên bàn.',
    },
    {
      t: 'dialogue',
      title: '这个字怎么读？— Chữ này đọc thế nào?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{老师|lǎoshī}，{请问|qǐngwèn}，{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ro: 'Lǎoshī, qǐngwèn, zhè ge zì zěnme dú?', vi: 'Thưa cô, cho em hỏi, chữ này đọc thế nào ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{这|zhè}{个|ge}{字|zì}{读|dú}“{能|néng}”。{你|nǐ}{会|huì}{写|xiě}{吗|ma}？', ro: 'Zhè ge zì dú "néng". Nǐ huì xiě ma?', vi: 'Chữ này đọc là "néng". Em biết viết không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{不|bú}{会|huì}。{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{写|xiě}？', ro: 'Bú huì. Zhè ge zì zěnme xiě?', vi: 'Em không ạ. Chữ này viết thế nào ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{你|nǐ}{看|kàn}，{先|xiān}{写|xiě}{这儿|zhèr}，{再|zài}{写|xiě}{这儿|zhèr}。', ro: 'Nǐ kàn, xiān xiě zhèr, zài xiě zhèr.', vi: 'Em nhìn nhé, viết chỗ này trước, rồi viết chỗ này.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{谢谢|xièxie}{老师|lǎoshī}！{这|zhè}{个|ge}{用|yòng}{汉语|Hànyǔ}{怎么|zěnme}{说|shuō}？', ro: 'Xièxie lǎoshī! Zhè ge yòng Hànyǔ zěnme shuō?', vi: 'Em cảm ơn cô! Cái này nói bằng tiếng Trung thế nào ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{这|zhè}{是|shì}“{本子|běnzi}”。{大伟|Dàwěi}，{你|nǐ}{会|huì}{说|shuō}{什么|shénme}{外语|wàiyǔ}？', ro: 'Zhè shì "běnzi". Dàwěi, nǐ huì shuō shénme wàiyǔ?', vi: 'Đây là "quyển vở". Đại Vĩ, em biết nói ngoại ngữ nào?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。{我|wǒ}{会|huì}{说|shuō}，{不|bú}{会|huì}{写|xiě}。', ro: 'Wǒ huì shuō yìdiǎnr Hànyǔ. Wǒ huì shuō, bú huì xiě.', vi: 'Em biết nói một chút tiếng Trung. Em biết nói, không biết viết ạ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{没关系|méi guānxi}，{汉字|Hànzì}{不|bú}{太|tài}{难|nán}，{我们|wǒmen}{每天|měi tiān}{写|xiě}{五|wǔ}{个|ge}。', ro: 'Méi guānxi, Hànzì bú tài nán, wǒmen měi tiān xiě wǔ ge.', vi: 'Không sao, chữ Hán không khó lắm, mỗi ngày mình viết năm chữ.' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**怎么 + động từ** hỏi **cách làm**: 怎么读 (đọc thế nào), 怎么写 (viết thế nào), 怎么说 (nói thế nào). Bạn đã gặp 怎么去 ở Bài 11.',
        '**用汉语怎么说？ Yòng Hànyǔ zěnme shuō?** 用 = dùng, bằng. "Dùng tiếng Trung thì nói thế nào". Câu này cứu bạn mỗi khi bí từ.',
        '**你会写吗？— 不会。 Nǐ huì xiě ma? — Bú huì.** Đáp ngắn chỉ cần **会** hoặc **不会**.',
        '**会说一点儿汉语 huì shuō yìdiǎnr Hànyǔ** 一点儿 đứng **trước** danh từ 汉语.',
        '**字** là chữ, **汉字** là chữ Hán. Lượng từ là 个: 这个字 zhè ge zì.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ro: 'Zhè ge zì zěnme dú?', vi: 'Chữ này đọc thế nào?' },
        { en: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{写|xiě}？', ro: 'Zhè ge zì zěnme xiě?', vi: 'Chữ này viết thế nào?' },
        { en: '{这|zhè}{个|ge}{用|yòng}{汉语|Hànyǔ}{怎么|zěnme}{说|shuō}？', ro: 'Zhè ge yòng Hànyǔ zěnme shuō?', vi: 'Cái này nói bằng tiếng Trung thế nào?' },
        { en: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。', ro: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', vi: 'Tôi biết nói một chút tiếng Trung.' },
        { en: '{我|wǒ}{会|huì}{说|shuō}，{不|bú}{会|huì}{写|xiě}。', ro: 'Wǒ huì shuō, bú huì xiě.', vi: 'Tôi biết nói, không biết viết.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Chiều mai chơi bóng không?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Giờ nghỉ trưa thứ Tư. Đại Vĩ mê bóng, đi rủ từng người chơi chiều mai. Mỗi người trả lời một kiểu.',
    },
    {
      t: 'dialogue',
      title: '你能来吗？— Bạn đến được không?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{兰兰|Lánlan}，{明天|míngtiān}{下午|xiàwǔ}{我们|wǒmen}{去|qù}{打球|dǎqiú}，{你|nǐ}{能|néng}{来|lái}{吗|ma}？', ro: 'Lánlan, míngtiān xiàwǔ wǒmen qù dǎqiú, nǐ néng lái ma?', vi: 'Lan ơi, chiều mai bọn mình đi chơi bóng, bạn đến được không?' },
        { who: '兰兰 Lan', role: 'a', text: '{对不起|duìbuqǐ}，{我|wǒ}{不|bù}{能|néng}{去|qù}。{明天|míngtiān}{下午|xiàwǔ}{我|wǒ}{有|yǒu}{事|shì}。', ro: 'Duìbuqǐ, wǒ bù néng qù. Míngtiān xiàwǔ wǒ yǒu shì.', vi: 'Xin lỗi, mình không đi được. Chiều mai mình có việc.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{王明|Wáng Míng}，{你|nǐ}{呢|ne}？{你|nǐ}{会|huì}{不|bu}{会|huì}{打球|dǎqiú}？', ro: 'Wáng Míng, nǐ ne? Nǐ huì bu huì dǎqiú?', vi: 'Vương Minh, còn bạn? Bạn biết chơi bóng không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{会|huì}！{我|wǒ}{很|hěn}{喜欢|xǐhuan}{打球|dǎqiú}。{明天|míngtiān}{几|jǐ}{点|diǎn}？', ro: 'Huì! Wǒ hěn xǐhuan dǎqiú. Míngtiān jǐ diǎn?', vi: 'Biết chứ! Mình rất thích chơi bóng. Mai mấy giờ?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{下午|xiàwǔ}{四|sì}{点|diǎn}。{安娜|Ānnà}，{你|nǐ}{也|yě}{来|lái}{吗|ma}？', ro: 'Xiàwǔ sì diǎn. Ānnà, nǐ yě lái ma?', vi: 'Bốn giờ chiều. Anna, bạn cũng đến chứ?' },
        { who: '安娜 Anna', role: 'c', text: '{我|wǒ}{不|bú}{会|huì}{打球|dǎqiú}。{我|wǒ}{可以|kěyǐ}{去|qù}{看|kàn}{吗|ma}？', ro: 'Wǒ bú huì dǎqiú. Wǒ kěyǐ qù kàn ma?', vi: 'Mình không biết chơi bóng. Mình đến xem được không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{可以|kěyǐ}！{你|nǐ}{来|lái}，{我|wǒ}{教|jiāo}{你|nǐ}。{打球|dǎqiú}{不|bù}{难|nán}。', ro: 'Kěyǐ! Nǐ lái, wǒ jiāo nǐ. Dǎqiú bù nán.', vi: 'Được chứ! Bạn đến đi, mình dạy bạn. Chơi bóng không khó đâu.' },
        { who: '安娜 Anna', role: 'c', text: '{好|hǎo}，{明天|míngtiān}{见|jiàn}！', ro: 'Hǎo, míngtiān jiàn!', vi: 'Được, mai gặp nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**你能来吗？ Nǐ néng lái ma?** hỏi hoàn cảnh có cho phép không (rảnh không, có việc không). **你会打球吗？ Nǐ huì dǎqiú ma?** hỏi có biết chơi không.',
        '**不能去 bù néng qù** = không đi được. Lý do là **有事**, không phải là không biết đi.',
        '**我可以去看吗？ Wǒ kěyǐ qù kàn ma?** 可以 dùng để **xin phép**. Đáp: 可以。 Kěyǐ.',
        '**你会不会打球？ Nǐ huì bu huì dǎqiú?** là câu hỏi A不A của Bài 12, với chữ 会.',
        '**打球** gộp động từ 打 (đánh) + 球 (bóng). Chơi bóng nói chung là 打球; riêng bóng đá dùng động từ khác, học sau.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{明天|míngtiān}{能|néng}{来|lái}{吗|ma}？', ro: 'Nǐ míngtiān néng lái ma?', vi: 'Ngày mai bạn đến được không?' },
        { en: '{我|wǒ}{有|yǒu}{事|shì}，{不|bù}{能|néng}{去|qù}。', ro: 'Wǒ yǒu shì, bù néng qù.', vi: 'Tôi có việc, không đi được.' },
        { en: '{你|nǐ}{会|huì}{不|bu}{会|huì}{打球|dǎqiú}？', ro: 'Nǐ huì bu huì dǎqiú?', vi: 'Bạn có biết chơi bóng không?' },
        { en: '{我|wǒ}{不|bú}{会|huì}{打球|dǎqiú}。', ro: 'Wǒ bú huì dǎqiú.', vi: 'Tôi không biết chơi bóng.' },
        { en: '{我|wǒ}{可以|kěyǐ}{去|qù}{看|kàn}{吗|ma}？', ro: 'Wǒ kěyǐ qù kàn ma?', vi: 'Tôi đến xem được không?' },
      ],
    },
    { t: 'h', text: 'Văn hoá: khen tiếng Trung của bạn' },
    {
      t: 'p',
      text: 'Chỉ cần bạn nói một câu tiếng Trung, người Trung Quốc rất hay khen: 你的汉语真好！ Nǐ de Hànyǔ zhēn hǎo! Đó là lời động viên. Cách đáp khiêm tốn là 哪里，哪里，我会说一点儿。 Nǎlǐ, nǎlǐ, wǒ huì shuō yìdiǎnr. Đáp 谢谢 cũng tự nhiên, nhất là với người trẻ.',
    },
    {
      t: 'p',
      text: '**汉语** và **中文** đều là "tiếng Trung" và thường thay được cho nhau. 汉语 hay gặp trong sách học và tên kỳ thi, 中文 hay dùng khi nói chuyện và gồm cả chữ viết. Hỏi "bạn biết tiếng Trung không" thì 你会说汉语吗？ Nǐ huì shuō Hànyǔ ma? hay 你会说中文吗？ Nǐ huì shuō Zhōngwén ma? đều đúng.',
    },
    {
      t: 'table',
      caption: 'Người trong bài thích gì, biết gì',
      head: ['Ai', 'Thích (喜欢)', 'Biết (会)', 'Không biết (不会)'],
      rows: [
        ['兰兰 Lan', '看电影，看书', '说越南语，英语，汉语', '游泳 (bơi)'],
        ['安娜 Anna', '听音乐，唱歌', '做饭，说俄语', '打球 (chơi bóng)'],
        ['大伟 Đại Vĩ', '打球，游泳', '说英语，一点儿汉语', '写汉字 (viết chữ Hán)'],
        ['王明 Vương Minh', '打球，看电影', '游泳，写汉字', '做饭 (nấu ăn)'],
      ],
    },
    {
      t: 'note',
      title: 'Nói chuyện sở thích nên biết',
      items: [
        'Mở chuyện dễ nhất: 你喜欢做什么？ Nǐ xǐhuan zuò shénme? hoặc 你的爱好是什么？ Nǐ de àihào shì shénme? Câu đầu nghe thân hơn.',
        'Không thích thì nói nhẹ: 我不太喜欢。 Wǒ bú tài xǐhuan. Nói thẳng 不喜欢 đúng ngữ pháp nhưng hơi cứng khi người ta vừa mời.',
        'Từ chối lời rủ: xin lỗi + không đi được + lý do. 对不起，我不能去，我有事。 Duìbuqǐ, wǒ bù néng qù, wǒ yǒu shì.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b13-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 13 — 30 từ mới + 8 từ ôn: thích, biết, nói, viết, chơi',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để nói về sở thích, ngoại ngữ và khả năng.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Ba từ khả năng**: **会** (biết nhờ học) · **能** (làm được, có điều kiện) · **可以** (được phép).',
        '**Bộ 讠** (lời nói) có trong 说, 话, 语, 读: đều dính tới ngôn ngữ.',
        '**Từ tách được**: 唱歌, 打球, 做饭, 跑步, 游泳, 说话 đều là **động từ + danh từ** (hoặc được dùng như vậy). Vì vậy sau chúng không thêm tân ngữ nữa.',
        'Âm Hán Việt giúp nhớ: 爱 ÁI · 音乐 ÂM NHẠC · 电影 ĐIỆN ẢNH · 汉字 HÁN TỰ · 外语 NGOẠI NGỮ · 中文 TRUNG VĂN · 能 NĂNG.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Thích và sở thích (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{喜欢|xǐhuan}', pos: 'động từ', ipa: 'xǐhuan', vi: 'thích', ex: '{我|wǒ}{喜欢|xǐhuan}{中国|Zhōngguó}{菜|cài}。', exRo: 'Wǒ xǐhuan Zhōngguó cài.', exVi: 'Tôi thích món Trung Quốc.', more: 'Hán Việt: HỈ HOAN. 欢 đọc nhẹ. Theo sau là danh từ hoặc động từ.' },
        { w: '{爱|ài}', pos: 'động từ', ipa: 'ài', vi: 'yêu; rất thích (làm gì)', ex: '{我|wǒ}{爱|ài}{我|wǒ}{的|de}{家|jiā}。', exRo: 'Wǒ ài wǒ de jiā.', exVi: 'Tôi yêu gia đình tôi.', more: 'Hán Việt: **ÁI**. 爱 + động từ = hay thích: 他爱喝茶。 Tā ài hē chá.' },
        { w: '{爱好|àihào}', pos: 'danh từ', ipa: 'àihào', vi: 'sở thích', ex: '{我|wǒ}{的|de}{爱好|àihào}{是|shì}{看|kàn}{书|shū}。', exRo: 'Wǒ de àihào shì kàn shū.', exVi: 'Sở thích của tôi là đọc sách.', more: 'Hán Việt: ÁI HIẾU. Đọc ài**hào**, không đọc hǎo.' },
        { w: '{最|zuì}', pos: 'phó từ', ipa: 'zuì', vi: 'nhất', ex: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{这|zhè}{本|běn}{书|shū}。', exRo: 'Wǒ zuì xǐhuan zhè běn shū.', exVi: 'Tôi thích quyển sách này nhất.', more: 'Hán Việt: TỐI. Đứng **trước** động từ hoặc tính từ: 最好, 最大.' },
        { w: '{电影|diànyǐng}', pos: 'danh từ', ipa: 'diànyǐng', vi: 'phim (điện ảnh)', ex: '{这|zhè}{个|ge}{电影|diànyǐng}{很|hěn}{有意思|yǒu yìsi}。', exRo: 'Zhè ge diànyǐng hěn yǒu yìsi.', exVi: 'Bộ phim này thú vị.', more: 'Hán Việt: **ĐIỆN ẢNH**. Xem phim: 看电影.' },
        { w: '{电影院|diànyǐngyuàn}', pos: 'danh từ', ipa: 'diànyǐngyuàn', vi: 'rạp chiếu phim', ex: '{电影院|diànyǐngyuàn}{在|zài}{书店|shūdiàn}{旁边|pángbiān}。', exRo: 'Diànyǐngyuàn zài shūdiàn pángbiān.', exVi: 'Rạp chiếu phim ở cạnh hiệu sách.', more: '电影 + 院 VIỆN (nơi). Cùng chữ 院 với 医院.' },
        { w: '{电视|diànshì}', pos: 'danh từ', ipa: 'diànshì', vi: 'ti vi, truyền hình', ex: '{爸爸|bàba}{晚上|wǎnshang}{看|kàn}{电视|diànshì}。', exRo: 'Bàba wǎnshang kàn diànshì.', exVi: 'Buổi tối bố xem ti vi.', more: 'Hán Việt: ĐIỆN THỊ. Xem ti vi: 看电视.' },
        { w: '{音乐|yīnyuè}', pos: 'danh từ', ipa: 'yīnyuè', vi: 'âm nhạc (từ mở rộng)', ex: '{她|tā}{每天|měi tiān}{都|dōu}{听|tīng}{音乐|yīnyuè}。', exRo: 'Tā měi tiān dōu tīng yīnyuè.', exVi: 'Ngày nào cô ấy cũng nghe nhạc.', more: 'Hán Việt: **ÂM NHẠC**. 乐 ở đây đọc yuè, trong 快乐 đọc lè.' },
        { w: '{歌|gē}', pos: 'danh từ', ipa: 'gē', vi: 'bài hát', ex: '{这|zhè}{是|shì}{越南|Yuènán}{歌|gē}。', exRo: 'Zhè shì Yuènán gē.', exVi: 'Đây là bài hát Việt Nam.', more: 'Hán Việt: CA. Hát: 唱歌.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Biết, làm được, được phép (3 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{会|huì}', pos: 'động từ năng nguyện', ipa: 'huì', vi: 'biết (làm gì, nhờ học)', ex: '{我|wǒ}{会|huì}{说|shuō}{英语|Yīngyǔ}。', exRo: 'Wǒ huì shuō Yīngyǔ.', exVi: 'Tôi biết nói tiếng Anh.', more: 'Hán Việt: HỘI. Phủ định: 不会. 会 còn nghĩa "sẽ", học sau.' },
        { w: '{能|néng}', pos: 'động từ năng nguyện', ipa: 'néng', vi: 'có thể, làm được', ex: '{我|wǒ}{明天|míngtiān}{能|néng}{来|lái}。', exRo: 'Wǒ míngtiān néng lái.', exVi: 'Ngày mai tôi đến được.', more: 'Hán Việt: **NĂNG** (khả năng). Phủ định: 不能.' },
        { w: '{可以|kěyǐ}', pos: 'động từ năng nguyện', ipa: 'kěyǐ', vi: 'được, có thể (cho phép) (từ mở rộng)', ex: '{我|wǒ}{可以|kěyǐ}{坐|zuò}{这儿|zhèr}{吗|ma}？', exRo: 'Wǒ kěyǐ zuò zhèr ma?', exVi: 'Tôi ngồi đây được không?', more: 'Hán Việt: KHẢ DĨ. Đáp đồng ý: 可以。' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Ngôn ngữ (10 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{说|shuō}', pos: 'động từ', ipa: 'shuō', vi: 'nói', ex: '{请|qǐng}{说|shuō}{汉语|Hànyǔ}。', exRo: 'Qǐng shuō Hànyǔ.', exVi: 'Xin hãy nói tiếng Trung.', more: 'Hán Việt: THUYẾT. 说 + ngôn ngữ, không cần từ nối.' },
        { w: '{说话|shuōhuà}', pos: 'động từ', ipa: 'shuōhuà', vi: 'nói chuyện, nói năng', ex: '{上课|shàngkè}{的|de}{时候|shíhou}，{他|tā}{不|bù}{说话|shuōhuà}。', exRo: 'Shàngkè de shíhou, tā bù shuōhuà.', exVi: 'Trong giờ học anh ấy không nói chuyện.', more: '说 + 话 (lời). Đã có 话 thì không thêm tên tiếng.' },
        { w: '{听|tīng}', pos: 'động từ', ipa: 'tīng', vi: 'nghe', ex: '{你|nǐ}{听|tīng}！', exRo: 'Nǐ tīng!', exVi: 'Bạn nghe này!', more: 'Hán Việt: THÍNH (thính giả).' },
        { w: '{读|dú}', pos: 'động từ', ipa: 'dú', vi: 'đọc', ex: '{请|qǐng}{读|dú}{这|zhè}{个|ge}{字|zì}。', exRo: 'Qǐng dú zhè ge zì.', exVi: 'Hãy đọc chữ này.', more: 'Hán Việt: ĐỘC (độc giả). Đọc thành tiếng thường dùng 读, đọc sách thầm thường dùng 看.' },
        { w: '{写|xiě}', pos: 'động từ', ipa: 'xiě', vi: 'viết', ex: '{她|tā}{晚上|wǎnshang}{写|xiě}{作业|zuòyè}。', exRo: 'Tā wǎnshang xiě zuòyè.', exVi: 'Buổi tối cô ấy viết bài tập.', more: 'Hán Việt: TẢ. Viết chữ: 写字.' },
        { w: '{字|zì}', pos: 'danh từ', ipa: 'zì', vi: 'chữ', ex: '{这|zhè}{个|ge}{字|zì}{很|hěn}{难|nán}。', exRo: 'Zhè ge zì hěn nán.', exVi: 'Chữ này khó.', more: 'Hán Việt: **TỰ**. Lượng từ: 个.' },
        { w: '{汉字|Hànzì}', pos: 'danh từ', ipa: 'Hànzì', vi: 'chữ Hán', ex: '{我|wǒ}{会|huì}{写|xiě}{二十|èrshí}{个|ge}{汉字|Hànzì}。', exRo: 'Wǒ huì xiě èrshí ge Hànzì.', exVi: 'Tôi biết viết hai mươi chữ Hán.', more: 'Hán Việt: **HÁN TỰ**.' },
        { w: '{中文|Zhōngwén}', pos: 'danh từ', ipa: 'Zhōngwén', vi: 'tiếng Trung, Trung văn', ex: '{你|nǐ}{会|huì}{说|shuō}{中文|Zhōngwén}{吗|ma}？', exRo: 'Nǐ huì shuō Zhōngwén ma?', exVi: 'Bạn biết nói tiếng Trung không?', more: 'Hán Việt: **TRUNG VĂN**. Gần như cùng nghĩa với 汉语.' },
        { w: '{外语|wàiyǔ}', pos: 'danh từ', ipa: 'wàiyǔ', vi: 'ngoại ngữ', ex: '{我|wǒ}{姐姐|jiějie}{喜欢|xǐhuan}{学|xué}{外语|wàiyǔ}。', exRo: 'Wǒ jiějie xǐhuan xué wàiyǔ.', exVi: 'Chị tôi thích học ngoại ngữ.', more: 'Hán Việt: **NGOẠI NGỮ**. 外 (ngoài) + 语 (ngôn ngữ).' },
        { w: '{用|yòng}', pos: 'động từ', ipa: 'yòng', vi: 'dùng; bằng', ex: '{我|wǒ}{用|yòng}{手机|shǒujī}{学|xué}{汉语|Hànyǔ}。', exRo: 'Wǒ yòng shǒujī xué Hànyǔ.', exVi: 'Tôi học tiếng Trung bằng điện thoại.', more: 'Hán Việt: DỤNG. 用 + công cụ + làm gì.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Hoạt động lúc rảnh (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{唱|chàng}', pos: 'động từ', ipa: 'chàng', vi: 'hát', ex: '{她|tā}{唱|chàng}{越南|Yuènán}{歌|gē}。', exRo: 'Tā chàng Yuènán gē.', exVi: 'Cô ấy hát bài hát Việt Nam.', more: 'Hán Việt: XƯỚNG. Hát bài gì: 唱 + tên/loại + 歌.' },
        { w: '{唱歌|chànggē}', pos: 'động từ', ipa: 'chànggē', vi: 'hát, ca hát', ex: '{安娜|Ānnà}{喜欢|xǐhuan}{唱歌|chànggē}。', exRo: 'Ānnà xǐhuan chànggē.', exVi: 'Anna thích hát.', more: '唱 + 歌. Muốn nói hát bài gì thì chen vào giữa: 唱中国歌.' },
        { w: '{球|qiú}', pos: 'danh từ', ipa: 'qiú', vi: 'quả bóng', ex: '{桌子|zhuōzi}{下边|xiàbian}{有|yǒu}{一|yí}{个|ge}{球|qiú}。', exRo: 'Zhuōzi xiàbian yǒu yí ge qiú.', exVi: 'Dưới gầm bàn có một quả bóng.', more: 'Hán Việt: **CẦU**.' },
        { w: '{打球|dǎqiú}', pos: 'động từ', ipa: 'dǎqiú', vi: 'chơi bóng', ex: '{大伟|Dàwěi}{每天|měi tiān}{下午|xiàwǔ}{都|dōu}{打球|dǎqiú}。', exRo: 'Dàwěi měi tiān xiàwǔ dōu dǎqiú.', exVi: 'Chiều nào Đại Vĩ cũng chơi bóng.', more: '打 (đánh) + 球 (quả bóng). Dùng cho các môn chơi bằng tay.' },
        { w: '{跑步|pǎobù}', pos: 'động từ', ipa: 'pǎobù', vi: 'chạy bộ (từ mở rộng)', ex: '{我|wǒ}{早上|zǎoshang}{去|qù}{跑步|pǎobù}。', exRo: 'Wǒ zǎoshang qù pǎobù.', exVi: 'Buổi sáng tôi đi chạy bộ.', more: '跑 (chạy) + 步 BỘ (bước). Giống "chạy bộ".' },
        { w: '{游泳|yóuyǒng}', pos: 'động từ', ipa: 'yóuyǒng', vi: 'bơi (từ mở rộng)', ex: '{我|wǒ}{弟弟|dìdi}{会|huì}{游泳|yóuyǒng}。', exRo: 'Wǒ dìdi huì yóuyǒng.', exVi: 'Em trai tôi biết bơi.', more: 'Hán Việt: DU VỊNH. Hai chữ đều có bộ 氵 (nước).' },
        { w: '{做饭|zuòfàn}', pos: 'động từ', ipa: 'zuòfàn', vi: 'nấu cơm, nấu ăn (từ mở rộng)', ex: '{我|wǒ}{妈妈|māma}{会|huì}{做饭|zuòfàn}。', exRo: 'Wǒ māma huì zuòfàn.', exVi: 'Mẹ tôi biết nấu ăn.', more: '做 (làm) + 饭 (cơm). Nấu món gì: 做…菜.' },
        { w: '{读书|dúshū}', pos: 'động từ', ipa: 'dúshū', vi: 'đọc sách; đi học', ex: '{我|wǒ}{哥哥|gēge}{喜欢|xǐhuan}{读书|dúshū}。', exRo: 'Wǒ gēge xǐhuan dúshū.', exVi: 'Anh trai tôi thích đọc sách.', more: 'Hán Việt: ĐỘC THƯ. Còn có nghĩa "đi học": 他在北京读书。 Tā zài Běijīng dúshū.' },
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
        { w: '{怎么|zěnme}', pos: 'đại từ hỏi', ipa: 'zěnme', vi: 'thế nào, bằng cách nào', ex: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{写|xiě}？', exRo: 'Zhè ge zì zěnme xiě?', exVi: 'Chữ này viết thế nào?', more: 'Ôn Bài 11. 怎么 + động từ.' },
        { w: '{一点儿|yìdiǎnr}', pos: 'số lượng từ', ipa: 'yìdiǎnr', vi: 'một chút', ex: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{英语|Yīngyǔ}。', exRo: 'Wǒ huì shuō yìdiǎnr Yīngyǔ.', exVi: 'Tôi biết nói một chút tiếng Anh.', more: 'Ôn Bài 8. Đứng trước danh từ.' },
        { w: '{汉语|Hànyǔ}', pos: 'danh từ', ipa: 'Hànyǔ', vi: 'tiếng Trung', ex: '{我|wǒ}{喜欢|xǐhuan}{汉语|Hànyǔ}。', exRo: 'Wǒ xǐhuan Hànyǔ.', exVi: 'Tôi thích tiếng Trung.', more: 'Ôn Bài 12.' },
        { w: '{看|kàn}', pos: 'động từ', ipa: 'kàn', vi: 'xem, đọc', ex: '{我们|wǒmen}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', exRo: 'Wǒmen xǐhuan kàn diànyǐng.', exVi: 'Chúng tôi thích xem phim.', more: 'Ôn Bài 12.' },
        { w: '{教|jiāo}', pos: 'động từ', ipa: 'jiāo', vi: 'dạy', ex: '{你|nǐ}{能|néng}{教|jiāo}{我|wǒ}{吗|ma}？', exRo: 'Nǐ néng jiāo wǒ ma?', exVi: 'Bạn dạy tôi được không?', more: 'Ôn Bài 12. Đọc jiāo.' },
        { w: '{非常|fēicháng}', pos: 'phó từ', ipa: 'fēicháng', vi: 'rất, vô cùng', ex: '{我|wǒ}{非常|fēicháng}{喜欢|xǐhuan}{音乐|yīnyuè}。', exRo: 'Wǒ fēicháng xǐhuan yīnyuè.', exVi: 'Tôi vô cùng thích âm nhạc.', more: 'Ôn Bài 12. Đứng trước 喜欢.' },
        { w: '{知道|zhīdào}', pos: 'động từ', ipa: 'zhīdào', vi: 'biết (một điều)', ex: '{我|wǒ}{知道|zhīdào}{他|tā}{的|de}{名字|míngzi}。', exRo: 'Wǒ zhīdào tā de míngzi.', exVi: 'Tôi biết tên anh ấy.', more: 'Ôn Bài 6. Biết **thông tin**, khác 会.' },
        { w: '{认识|rènshi}', pos: 'động từ', ipa: 'rènshi', vi: 'quen, biết (người); biết mặt (chữ)', ex: '{我|wǒ}{认识|rènshi}{王明|Wáng Míng}。', exRo: 'Wǒ rènshi Wáng Míng.', exVi: 'Tôi quen Vương Minh.', more: 'Ôn Bài 1. Biết **người**, hoặc nhận ra chữ: 我认识这个字。 Wǒ rènshi zhè ge zì.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 13 người Việt hay nhầm',
      items: [
        '**会 ≠ 知道 ≠ 认识**: tiếng Việt đều là "biết". Biết làm: 会. Biết một thông tin: 知道. Quen người, nhận mặt chữ: 认识.',
        '**说 ≠ 说话**: 说汉语 shuō Hànyǔ (nói tiếng Trung), 他不说话 tā bù shuōhuà (anh ấy không nói gì). Không nói ~~说话汉语~~.',
        '**爱好 àihào ≠ 好 hǎo**: chữ 好 đổi thanh khi nghĩa là "ham thích".',
        '**音乐 yīnyuè ≠ 快乐 kuàilè**: cùng chữ 乐, hai cách đọc.',
        '**玩儿 ≠ 打球**: chơi bóng dùng 打, chơi đùa và đi chơi dùng 玩儿.',
        '**Lượng từ của bài hát và phim**: ở mức này dùng 个 là được (两个歌 liǎng ge gē, 这个电影 zhè ge diànyǐng). Sau này bạn sẽ gặp lượng từ riêng: **首** shǒu cho bài hát, **部** bù cho phim.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về sở thích và khả năng',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你喜欢做什么？', '我喜欢唱歌。', 'Bạn thích làm gì? — Tôi thích hát.'],
        ['你的爱好是什么？', '我的爱好是看电影。', 'Sở thích của bạn là gì? — Là xem phim.'],
        ['你会说汉语吗？', '会，我会说一点儿。', 'Bạn biết nói tiếng Trung không? — Biết, tôi nói được một chút.'],
        ['你明天能来吗？', '对不起，我不能来。', 'Mai bạn đến được không? — Xin lỗi, tôi không đến được.'],
        ['我可以坐这儿吗？', '可以，请坐。', 'Tôi ngồi đây được không? — Được, mời ngồi.'],
        ['这个用汉语怎么说？', '这是“课本”。', 'Cái này tiếng Trung nói thế nào? — Đây là "sách giáo khoa".'],
      ],
    },
    {
      t: 'mcq',
      id: 'b13-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 13',
      items: [
        m('{喜欢|xǐhuan} nghĩa là gì?', ['biết', 'muốn', 'thích', 'cần'], 2, '喜欢 = thích. Biết (làm) là 会, muốn là 想, cần là 要.'),
        m('Chữ 好 trong {爱好|àihào} đọc thế nào?', ['hào', 'hǎo', 'háo', 'hāo'], 0, '爱好 đọc àihào. Đọc hǎo khi nghĩa là "tốt".'),
        m('"Biết bơi" nói thế nào?', ['知道游泳', '认识游泳', '是游泳', '会游泳'], 3, 'Kỹ năng học mà có → 会. 知道 dùng cho thông tin, 认识 dùng cho người hoặc mặt chữ.'),
        m('{外语|wàiyǔ} là gì?', ['người nước ngoài', 'ngoại ngữ', 'tiếng Trung', 'bên ngoài'], 1, '外语 = ngoại ngữ. Người nước ngoài là 外国人, bên ngoài là 外边.'),
        m('Muốn xem phim ở rạp, bạn đi đâu?', ['图书馆', '电影院', '饭馆', '医院'], 1, '电影院 = rạp chiếu phim. 图书馆 thư viện, 饭馆 quán ăn, 医院 bệnh viện.'),
        m('Chọn từ đúng: {我|wǒ}{喜欢|xǐhuan}（　）{音乐|yīnyuè}。', ['说', '写', '打', '听'], 3, '听音乐 = nghe nhạc. 打 đi với 球, 说 đi với ngôn ngữ.'),
        m('{最|zuì}{喜欢|xǐhuan} nghĩa là gì?', ['thích nhất', 'không thích', 'thích hơn một chút', 'cũng thích'], 0, '最 = nhất. Cũng thích là 也喜欢.'),
        m('Đại Vĩ {打球|dǎqiú}. Anh ấy đang làm gì trong các việc sau?', ['chạy bộ', 'gọi điện thoại', 'chơi bóng', 'nấu ăn'], 2, '打球 = chơi bóng. Chạy bộ 跑步, nấu ăn 做饭.'),
        m('{汉字|Hànzì} là gì?', ['tiếng Hán', 'người Hán', 'sách tiếng Hán', 'chữ Hán'], 3, '字 = chữ. Tiếng Hán là 汉语.'),
        m('Từ nào đọc là yīnyuè?', ['快乐', '电影', '音乐', '英语'], 2, '音乐 yīnyuè = âm nhạc. 快乐 kuàilè, 电影 diànyǐng, 英语 Yīngyǔ.'),
        m('Xin phép ngồi xuống ghế trống, bạn hỏi:', ['我会坐这儿吗？', '我可以坐这儿吗？', '我喜欢坐这儿吗？', '我知道坐这儿吗？'], 1, 'Xin phép dùng 可以. 会 hỏi kỹ năng, không hợp ở đây.'),
        m('{我|wǒ}{用|yòng}{手机|shǒujī}{学|xué}{汉语|Hànyǔ} nghĩa là gì?', ['Tôi học tiếng Trung bằng điện thoại.', 'Tôi mua điện thoại để học tiếng Trung.', 'Tôi thích học tiếng Trung trên lớp.', 'Tôi nói tiếng Trung qua điện thoại.'], 0, '用 + công cụ + làm gì = làm gì bằng công cụ đó.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b13-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 13 — 喜欢, 会, 能 và 可以, 怎么 + V, trả lời ngắn',
  goal: 'Nói thích gì, biết làm gì, làm được gì; chọn đúng giữa 会, 能, 可以 và 知道, 认识; hỏi cách nói, cách đọc, cách viết.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 喜欢 + N / V**: thích gì, thích làm gì. Mức độ đứng trước: **很 / 最 / 不太 喜欢**.',
        '**② S + 会 + V**: biết làm (nhờ học). **会说一点儿汉语** = biết nói một chút.',
        '**③ S + 能 + V**: làm được trong hoàn cảnh này. **可以**: được phép.',
        '**④ 怎么 + 说 / 读 / 写**: cách làm. **用汉语怎么说？**',
        '**⑤ 会不会 / 能不能 / 喜欢不喜欢**: hỏi có không, đáp ngắn bằng chính từ đó.',
      ],
    },
    { t: 'h', text: '① 喜欢: thích gì, thích làm gì' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 喜欢 + danh từ。',
          vi: 'Thích cái gì, ai',
          examples: [
            { en: '{我|wǒ}{喜欢|xǐhuan}{音乐|yīnyuè}。', ro: 'Wǒ xǐhuan yīnyuè.', vi: 'Tôi thích âm nhạc.' },
            { en: '{她|tā}{喜欢|xǐhuan}{中国|Zhōngguó}{菜|cài}。', ro: 'Tā xǐhuan Zhōngguó cài.', vi: 'Cô ấy thích món Trung Quốc.' },
            { en: '{孩子|háizi}{喜欢|xǐhuan}{苹果|píngguǒ}。', ro: 'Háizi xǐhuan píngguǒ.', vi: 'Trẻ con thích táo.' },
            { en: '{我们|wǒmen}{都|dōu}{喜欢|xǐhuan}{李老师|Lǐ lǎoshī}。', ro: 'Wǒmen dōu xǐhuan Lǐ lǎoshī.', vi: 'Chúng tôi đều thích cô Lý.' },
          ],
        },
        {
          formula: 'S + 喜欢 + động từ + (O)。',
          vi: 'Thích làm gì',
          examples: [
            { en: '{我|wǒ}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', ro: 'Wǒ xǐhuan kàn diànyǐng.', vi: 'Tôi thích xem phim.' },
            { en: '{安娜|Ānnà}{喜欢|xǐhuan}{唱歌|chànggē}。', ro: 'Ānnà xǐhuan chànggē.', vi: 'Anna thích hát.' },
            { en: '{大伟|Dàwěi}{喜欢|xǐhuan}{打球|dǎqiú}。', ro: 'Dàwěi xǐhuan dǎqiú.', vi: 'Đại Vĩ thích chơi bóng.' },
            { en: '{我|wǒ}{哥哥|gēge}{喜欢|xǐhuan}{在|zài}{家|jiā}{看|kàn}{书|shū}。', ro: 'Wǒ gēge xǐhuan zài jiā kàn shū.', vi: 'Anh trai tôi thích đọc sách ở nhà.' },
          ],
        },
        {
          formula: 'S + 很 / 非常 / 最 / 不太 + 喜欢 + …',
          vi: 'Mức độ đứng trước 喜欢',
          examples: [
            { en: '{我|wǒ}{很|hěn}{喜欢|xǐhuan}{游泳|yóuyǒng}。', ro: 'Wǒ hěn xǐhuan yóuyǒng.', vi: 'Tôi rất thích bơi.' },
            { en: '{她|tā}{最|zuì}{喜欢|xǐhuan}{喝|hē}{茶|chá}。', ro: 'Tā zuì xǐhuan hē chá.', vi: 'Cô ấy thích uống trà nhất.' },
            { en: '{我|wǒ}{不|bú}{太|tài}{喜欢|xǐhuan}{做饭|zuòfàn}。', ro: 'Wǒ bú tài xǐhuan zuòfàn.', vi: 'Tôi không thích nấu ăn lắm.' },
            { en: '{他|tā}{不|bù}{喜欢|xǐhuan}{看|kàn}{电视|diànshì}。', ro: 'Tā bù xǐhuan kàn diànshì.', vi: 'Anh ấy không thích xem ti vi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**喜欢** dùng gần như chữ "thích": theo sau là một vật, một người hoặc cả một việc. Tiếng Việt nói "rất thích" hay "thích lắm" đều được, tiếng Trung chỉ có một chỗ cho mức độ: **trước** 喜欢. **爱** mạnh hơn, dùng cho người thân, đất nước; đi với động từ thì nghĩa là "hay thích": 弟弟爱吃鸡蛋。 Dìdi ài chī jīdàn. Hỏi sở thích có hai câu: 你喜欢做什么？ Nǐ xǐhuan zuò shénme? và 你的爱好是什么？ Nǐ de àihào shì shénme?',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你喜欢音乐吗？ Nǐ xǐhuan yīnyuè ma?', '喜欢，我很喜欢。 Xǐhuan, wǒ hěn xǐhuan.', '不太喜欢。 Bú tài xǐhuan.'],
        ['你喜欢做什么？ Nǐ xǐhuan zuò shénme?', '我喜欢跑步。 Wǒ xǐhuan pǎobù.', '我不喜欢跑步，我喜欢看书。 Wǒ bù xǐhuan pǎobù, wǒ xǐhuan kàn shū.'],
        ['她喜欢喝咖啡吗？ Tā xǐhuan hē kāfēi ma?', '对，她喜欢喝咖啡。 Duì, tā xǐhuan hē kāfēi.', '不，她喜欢喝茶。 Bù, tā xǐhuan hē chá.'],
        ['你最喜欢什么水果？ Nǐ zuì xǐhuan shénme shuǐguǒ?', '我最喜欢苹果。 Wǒ zuì xǐhuan píngguǒ.', '我不喜欢吃水果。 Wǒ bù xǐhuan chī shuǐguǒ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + mức độ + 喜欢 + N / V',
      head: ['Chủ ngữ', 'Mức độ', '喜欢 + …', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '很', '喜欢看电影', '我很喜欢看电影。 Wǒ hěn xǐhuan kàn diànyǐng.'],
        ['安娜', '非常', '喜欢唱歌', '安娜非常喜欢唱歌。 Ānnà fēicháng xǐhuan chànggē.'],
        ['王明', '最', '喜欢打球', '王明最喜欢打球。 Wáng Míng zuì xǐhuan dǎqiú.'],
        ['兰兰', '不太', '喜欢做饭', '兰兰不太喜欢做饭。 Lánlan bú tài xǐhuan zuòfàn.'],
        ['我妈妈', '也', '喜欢中国歌', '我妈妈也喜欢中国歌。 Wǒ māma yě xǐhuan Zhōngguó gē.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để mức độ ra sau: ~~我喜欢音乐很。~~ → **我很喜欢音乐。**',
        'Thêm 是: ~~我是喜欢唱歌。~~ khi chỉ kể sở thích thì nói **我喜欢唱歌**.',
        'Để "nhất" ra sau: ~~我喜欢苹果最。~~ → **我最喜欢苹果。**',
        'Dùng 爱好 làm động từ khi nói chuyện: ~~我爱好看书。~~ Câu này có gặp trong văn viết, còn hằng ngày hãy nói **我喜欢看书** hoặc **我的爱好是看书**.',
      ],
    },
    { t: 'rule', formula: 'S + (很 / 最 / 不太 / 不) + 喜欢 + N / V', vi: 'Mức độ đứng trước, thứ mình thích đứng sau.' },
    { t: 'h', text: '② 会: biết làm nhờ học' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 会 + V + (O)。',
          vi: 'Biết làm một kỹ năng',
          examples: [
            { en: '{我|wǒ}{会|huì}{说|shuō}{英语|Yīngyǔ}。', ro: 'Wǒ huì shuō Yīngyǔ.', vi: 'Tôi biết nói tiếng Anh.' },
            { en: '{我|wǒ}{弟弟|dìdi}{会|huì}{游泳|yóuyǒng}。', ro: 'Wǒ dìdi huì yóuyǒng.', vi: 'Em trai tôi biết bơi.' },
            { en: '{她|tā}{会|huì}{做|zuò}{越南|Yuènán}{菜|cài}。', ro: 'Tā huì zuò Yuènán cài.', vi: 'Cô ấy biết nấu món Việt Nam.' },
            { en: '{王明|Wáng Míng}{会|huì}{骑|qí}{自行车|zìxíngchē}。', ro: 'Wáng Míng huì qí zìxíngchē.', vi: 'Vương Minh biết đi xe đạp.' },
          ],
        },
        {
          formula: 'S + 不会 + V + (O)。',
          vi: 'Không biết làm',
          examples: [
            { en: '{我|wǒ}{不|bú}{会|huì}{开车|kāichē}。', ro: 'Wǒ bú huì kāichē.', vi: 'Tôi không biết lái xe.' },
            { en: '{他|tā}{不|bú}{会|huì}{写|xiě}{汉字|Hànzì}。', ro: 'Tā bú huì xiě Hànzì.', vi: 'Anh ấy không biết viết chữ Hán.' },
            { en: '{安娜|Ānnà}{不|bú}{会|huì}{打球|dǎqiú}。', ro: 'Ānnà bú huì dǎqiú.', vi: 'Anna không biết chơi bóng.' },
            { en: '{我|wǒ}{爸爸|bàba}{不|bú}{会|huì}{做饭|zuòfàn}。', ro: 'Wǒ bàba bú huì zuòfàn.', vi: 'Bố tôi không biết nấu ăn.' },
          ],
        },
        {
          formula: 'S + 会 + V + 一点儿 + N。',
          vi: 'Biết một chút. 一点儿 đứng trước danh từ',
          examples: [
            { en: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。', ro: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', vi: 'Tôi biết nói một chút tiếng Trung.' },
            { en: '{她|tā}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{英语|Yīngyǔ}。', ro: 'Tā huì shuō yìdiǎnr Yīngyǔ.', vi: 'Cô ấy biết nói một chút tiếng Anh.' },
            { en: '{我|wǒ}{会|huì}{写|xiě}{一点儿|yìdiǎnr}{汉字|Hànzì}。', ro: 'Wǒ huì xiě yìdiǎnr Hànzì.', vi: 'Tôi biết viết một ít chữ Hán.' },
            { en: '{大伟|Dàwěi}{会|huì}{唱|chàng}{一点儿|yìdiǎnr}{中国|Zhōngguó}{歌|gē}。', ro: 'Dàwěi huì chàng yìdiǎnr Zhōngguó gē.', vi: 'Đại Vĩ biết hát một ít bài hát Trung Quốc.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt có một chữ **"biết"** cho ba chuyện khác nhau, tiếng Trung chia làm ba. **会**: kỹ năng phải học mới có (nói ngoại ngữ, bơi, lái xe, nấu ăn). **知道**: có thông tin (biết tên, biết giờ). **认识**: quen người, nhận ra chữ, nhận ra đường. Mẹo thử nhanh: thay được bằng "biết **cách làm**" thì dùng 会.',
    },
    {
      t: 'table',
      caption: 'Ba chữ "biết"',
      head: ['Tiếng Việt', 'Dùng', 'Câu tiếng Trung', 'Vì sao'],
      rows: [
        ['Tôi biết bơi.', '会', '我会游泳。 Wǒ huì yóuyǒng.', 'kỹ năng'],
        ['Tôi biết tên anh ấy.', '知道', '我知道他的名字。 Wǒ zhīdào tā de míngzi.', 'thông tin'],
        ['Tôi biết (quen) anh ấy.', '认识', '我认识他。 Wǒ rènshi tā.', 'người'],
        ['Tôi biết chữ này.', '认识', '我认识这个字。 Wǒ rènshi zhè ge zì.', 'nhận mặt chữ'],
        ['Bạn biết cô ấy ở đâu không?', '知道', '你知道她在哪儿吗？ Nǐ zhīdào tā zài nǎr ma?', 'thông tin'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你会说汉语吗？ Nǐ huì shuō Hànyǔ ma?', '会，我会说一点儿。 Huì, wǒ huì shuō yìdiǎnr.', '不会。 Bú huì.'],
        ['你会开车吗？ Nǐ huì kāichē ma?', '会，我每天开车上班。 Huì, wǒ měi tiān kāichē shàngbān.', '我不会开车。 Wǒ bú huì kāichē.'],
        ['谁会做饭？ Shéi huì zuòfàn?', '安娜会做饭。 Ānnà huì zuòfàn.', '我们都不会。 Wǒmen dōu bú huì.'],
        ['他会写汉字吗？ Tā huì xiě Hànzì ma?', '会，他会写很多。 Huì, tā huì xiě hěn duō.', '他会说，不会写。 Tā huì shuō, bú huì xiě.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 会 / 不会 + V + O',
      head: ['Chủ ngữ', '会 / 不会', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['兰兰', '会', '说越南语', '兰兰会说越南语。 Lánlan huì shuō Yuènányǔ.'],
        ['李老师', '不会', '开车', '李老师不会开车。 Lǐ lǎoshī bú huì kāichē.'],
        ['大伟', '会', '游泳', '大伟会游泳。 Dàwěi huì yóuyǒng.'],
        ['我', '不会', '唱中国歌', '我不会唱中国歌。 Wǒ bú huì chàng Zhōngguó gē.'],
        ['我妹妹', '会', '说一点儿英语', '我妹妹会说一点儿英语。 Wǒ mèimei huì shuō yìdiǎnr Yīngyǔ.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 知道 cho kỹ năng: ~~我知道游泳。~~ → **我会游泳。**',
        'Thêm 做 vào giữa: ~~我会做说汉语。~~ → **我会说汉语。**',
        'Để "một chút" cuối câu: ~~我会说汉语一点儿。~~ → **我会说一点儿汉语。**',
        'Nói ~~我会说话汉语~~: 说话 đã có 话 (lời), không gắn thêm tên tiếng. → **我会说汉语。**',
        'Bỏ hẳn động từ trước tên tiếng: 我会汉语 người bản ngữ vẫn nói, nhưng bài này hãy tập đủ **会说 / 会写**.',
      ],
    },
    { t: 'rule', formula: 'S + (不) 会 + V + (一点儿) + O', vi: '会 = biết cách làm. Biết thông tin: 知道. Quen người, biết chữ: 认识.' },
    { t: 'h', text: '③ 能 và 可以: làm được, được phép' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 能 + V + (O)。',
          vi: 'Hoàn cảnh, thời gian, sức lực cho phép',
          examples: [
            { en: '{我|wǒ}{明天|míngtiān}{能|néng}{来|lái}。', ro: 'Wǒ míngtiān néng lái.', vi: 'Ngày mai tôi đến được.' },
            { en: '{他|tā}{能|néng}{吃|chī}{三|sān}{碗|wǎn}{米饭|mǐfàn}。', ro: 'Tā néng chī sān wǎn mǐfàn.', vi: 'Anh ấy ăn được ba bát cơm.' },
            { en: '{你|nǐ}{八|bā}{点|diǎn}{能|néng}{到|dào}{学校|xuéxiào}{吗|ma}？', ro: 'Nǐ bā diǎn néng dào xuéxiào ma?', vi: 'Tám giờ bạn đến trường được không?' },
            { en: '{你|nǐ}{能|néng}{教|jiāo}{我|wǒ}{英语|Yīngyǔ}{吗|ma}？', ro: 'Nǐ néng jiāo wǒ Yīngyǔ ma?', vi: 'Bạn dạy tôi tiếng Anh được không?' },
          ],
        },
        {
          formula: 'S + 不能 + V + (O)。',
          vi: 'Không làm được vì có lý do, hoặc không được làm',
          examples: [
            { en: '{我|wǒ}{有|yǒu}{事|shì}，{不|bù}{能|néng}{去|qù}。', ro: 'Wǒ yǒu shì, bù néng qù.', vi: 'Tôi có việc, không đi được.' },
            { en: '{她|tā}{今天|jīntiān}{很|hěn}{累|lèi}，{不|bù}{能|néng}{跑步|pǎobù}。', ro: 'Tā jīntiān hěn lèi, bù néng pǎobù.', vi: 'Hôm nay cô ấy mệt, không chạy bộ được.' },
            { en: '{我|wǒ}{下午|xiàwǔ}{有|yǒu}{课|kè}，{不|bù}{能|néng}{打球|dǎqiú}。', ro: 'Wǒ xiàwǔ yǒu kè, bù néng dǎqiú.', vi: 'Buổi chiều tôi có tiết, không chơi bóng được.' },
            { en: '{上课|shàngkè}{的|de}{时候|shíhou}{不|bù}{能|néng}{吃|chī}{东西|dōngxi}。', ro: 'Shàngkè de shíhou bù néng chī dōngxi.', vi: 'Trong giờ học không được ăn.' },
          ],
        },
        {
          formula: 'S + 可以 + V + (O) + 吗？',
          vi: 'Xin phép: tôi làm … được không?',
          examples: [
            { en: '{我|wǒ}{可以|kěyǐ}{坐|zuò}{这儿|zhèr}{吗|ma}？', ro: 'Wǒ kěyǐ zuò zhèr ma?', vi: 'Tôi ngồi đây được không?' },
            { en: '{我|wǒ}{可以|kěyǐ}{用|yòng}{你|nǐ}{的|de}{手机|shǒujī}{吗|ma}？', ro: 'Wǒ kěyǐ yòng nǐ de shǒujī ma?', vi: 'Tôi dùng điện thoại của bạn được không?' },
            { en: '{老师|lǎoshī}，{我|wǒ}{可以|kěyǐ}{问|wèn}{您|nín}{吗|ma}？', ro: 'Lǎoshī, wǒ kěyǐ wèn nín ma?', vi: 'Thưa cô, em hỏi cô được không ạ?' },
            { en: '{我们|wǒmen}{可以|kěyǐ}{在|zài}{这儿|zhèr}{吃饭|chīfàn}{吗|ma}？', ro: 'Wǒmen kěyǐ zài zhèr chīfàn ma?', vi: 'Chúng tôi ăn ở đây được không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Hỏi mình: *vì sao làm được?* Vì **đã học** → **会**. Vì **rảnh, khoẻ, đủ điều kiện** → **能**. Vì **người ta cho phép** → **可以**. Ba từ này có chỗ giao nhau: nhờ ai việc gì hay xin phép, người Trung Quốc dùng cả 能 lẫn 可以 (我能坐这儿吗？ Wǒ néng zuò zhèr ma? cũng đúng). Còn kỹ năng mới học được thì 会 là lựa chọn an toàn. Muốn nhấn **mức** làm được, kèm con số, thì hay dùng 能: 我能写一百个汉字。 Wǒ néng xiě yìbǎi ge Hànzì. (Nói 会写一百个汉字 cũng được, ý nghiêng về "đã học được".)',
    },
    {
      t: 'table',
      caption: 'Một người, hai câu khác nhau',
      head: ['Câu', 'Nghĩa', 'Vì sao'],
      rows: [
        ['他会游泳。 Tā huì yóuyǒng.', 'Anh ấy biết bơi.', 'đã học, có kỹ năng'],
        ['他今天很累，不能游泳。 Tā jīntiān hěn lèi, bù néng yóuyǒng.', 'Hôm nay anh ấy mệt, không bơi được.', 'có kỹ năng, hoàn cảnh không cho'],
        ['我不会开车。 Wǒ bú huì kāichē.', 'Tôi không biết lái xe.', 'chưa học'],
        ['我现在很累，不能开车。 Wǒ xiànzài hěn lèi, bù néng kāichē.', 'Bây giờ tôi rất mệt, không lái xe được.', 'biết lái, lúc này không nên lái'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你明天能来吗？ Nǐ míngtiān néng lái ma?', '能，我明天没有课。 Néng, wǒ míngtiān méiyǒu kè.', '对不起，我不能来。 Duìbuqǐ, wǒ bù néng lái.'],
        ['你能教我游泳吗？ Nǐ néng jiāo wǒ yóuyǒng ma?', '能，我教你。 Néng, wǒ jiāo nǐ.', '我也不会游泳。 Wǒ yě bú huì yóuyǒng.'],
        ['我可以看你的书吗？ Wǒ kěyǐ kàn nǐ de shū ma?', '可以，你看。 Kěyǐ, nǐ kàn.', '对不起，我现在要用。 Duìbuqǐ, wǒ xiànzài yào yòng.'],
        ['这儿可以吃东西吗？ Zhèr kěyǐ chī dōngxi ma?', '可以。 Kěyǐ.', '不可以，这儿是图书馆。 Bù kěyǐ, zhèr shì túshūguǎn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + 能 / 不能 + V',
      head: ['Chủ ngữ', 'Thời gian', '能 / 不能', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '今天', '不能', '去打球', '我今天不能去打球。 Wǒ jīntiān bù néng qù dǎqiú.'],
        ['她', '晚上', '能', '来吃饭', '她晚上能来吃饭。 Tā wǎnshang néng lái chīfàn.'],
        ['我们', '星期六', '能', '去看电影', '我们星期六能去看电影。 Wǒmen xīngqīliù néng qù kàn diànyǐng.'],
        ['老师', '明天', '不能', '上课', '老师明天不能上课。 Lǎoshī míngtiān bù néng shàngkè.'],
        ['你', '下午', '能', '教我吗', '你下午能教我吗？ Nǐ xiàwǔ néng jiāo wǒ ma?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để "được" ra sau động từ như tiếng Việt: ~~我去不能。~~ → **我不能去。** 能 luôn đứng trước động từ mà nó đi kèm.',
        'Dùng 不会 khi bận: ~~我有事，不会去~~ câu này đổi nghĩa thành "sẽ không đi". Muốn nói "không đi được" → **我有事，不能去。**',
        'Dùng 会 để xin phép: ~~我会坐这儿吗？~~ → **我可以坐这儿吗？**',
        'Đáp 是 khi được hỏi 可以吗？ → hãy đáp **可以**.',
      ],
    },
    { t: 'rule', formula: 'S + (不) 能 + V · S + 可以 + V + 吗？', vi: '会: đã học. 能: hoàn cảnh cho phép. 可以: xin phép, cho phép.' },
    { t: 'h', text: '④ 怎么 + 说 / 读 / 写 · 用汉语怎么说' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N + 怎么 + 读 / 写 / 说？',
          vi: 'Hỏi cách đọc, cách viết, cách nói',
          examples: [
            { en: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ro: 'Zhè ge zì zěnme dú?', vi: 'Chữ này đọc thế nào?' },
            { en: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{写|xiě}？', ro: 'Zhè ge zì zěnme xiě?', vi: 'Chữ này viết thế nào?' },
            { en: '{你|nǐ}{的|de}{名字|míngzi}{怎么|zěnme}{写|xiě}？', ro: 'Nǐ de míngzi zěnme xiě?', vi: 'Tên bạn viết thế nào?' },
            { en: '{这|zhè}{个|ge}{菜|cài}{怎么|zěnme}{做|zuò}？', ro: 'Zhè ge cài zěnme zuò?', vi: 'Món này nấu thế nào?' },
          ],
        },
        {
          formula: 'N + 用 + ngôn ngữ + 怎么说？',
          vi: 'Nói bằng tiếng … thế nào',
          examples: [
            { en: '{这|zhè}{个|ge}{用|yòng}{汉语|Hànyǔ}{怎么|zěnme}{说|shuō}？', ro: 'Zhè ge yòng Hànyǔ zěnme shuō?', vi: 'Cái này nói bằng tiếng Trung thế nào?' },
            { en: '“{谢谢|xièxie}”{用|yòng}{越南语|Yuènányǔ}{怎么|zěnme}{说|shuō}？', ro: '"xièxie" yòng Yuènányǔ zěnme shuō?', vi: '"谢谢" nói bằng tiếng Việt thế nào?' },
            { en: '“{老师|lǎoshī}”{用|yòng}{英语|Yīngyǔ}{怎么|zěnme}{说|shuō}？', ro: '"lǎoshī" yòng Yīngyǔ zěnme shuō?', vi: '"老师" nói bằng tiếng Anh thế nào?' },
            { en: '{你|nǐ}{的|de}{名字|míngzi}{用|yòng}{中文|Zhōngwén}{怎么|zěnme}{说|shuō}？', ro: 'Nǐ de míngzi yòng Zhōngwén zěnme shuō?', vi: 'Tên bạn nói bằng tiếng Trung thế nào?' },
          ],
        },
        {
          formula: 'S + 用 + công cụ + V + O。',
          vi: 'Làm gì bằng cái gì. 用 đứng trước động từ',
          examples: [
            { en: '{我|wǒ}{用|yòng}{手机|shǒujī}{学|xué}{汉语|Hànyǔ}。', ro: 'Wǒ yòng shǒujī xué Hànyǔ.', vi: 'Tôi học tiếng Trung bằng điện thoại.' },
            { en: '{他|tā}{用|yòng}{电脑|diànnǎo}{看|kàn}{电影|diànyǐng}。', ro: 'Tā yòng diànnǎo kàn diànyǐng.', vi: 'Anh ấy xem phim bằng máy tính.' },
            { en: '{请|qǐng}{用|yòng}{汉语|Hànyǔ}{说|shuō}。', ro: 'Qǐng yòng Hànyǔ shuō.', vi: 'Hãy nói bằng tiếng Trung.' },
            { en: '{我们|wǒmen}{用|yòng}{汉字|Hànzì}{写|xiě}{名字|míngzi}。', ro: 'Wǒmen yòng Hànzì xiě míngzi.', vi: 'Chúng tôi viết tên bằng chữ Hán.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Bài 11 bạn hỏi 怎么**去** (đi bằng gì). Cùng khung đó, thay động từ là hỏi được cách làm mọi thứ. Vật hoặc chữ muốn hỏi đặt **đầu câu**. Với **用**, tiếng Việt nói "nói **bằng tiếng Trung**" (công cụ ở sau), tiếng Trung để công cụ lên trước: **用汉语** 说. Trong câu 这个用汉语怎么说, nhiều người còn lược 用: 这个汉语怎么说？ Zhè ge Hànyǔ zěnme shuō? Cả hai đều nghe tự nhiên.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp',
      head: ['Hỏi', 'Đáp', 'Nghĩa của câu đáp'],
      rows: [
        ['这个字怎么读？ Zhè ge zì zěnme dú?', '读“说”。 Dú "shuō".', 'Đọc là "shuō".'],
        ['这个用汉语怎么说？ Zhè ge yòng Hànyǔ zěnme shuō?', '这是“电脑”。 Zhè shì "diànnǎo".', 'Đây là "máy tính".'],
        ['你的名字怎么写？ Nǐ de míngzi zěnme xiě?', '你看，我写。 Nǐ kàn, wǒ xiě.', 'Bạn nhìn nhé, tôi viết.'],
        ['这个字怎么读？ Zhè ge zì zěnme dú?', '对不起，我也不知道。 Duìbuqǐ, wǒ yě bù zhīdào.', 'Xin lỗi, tôi cũng không biết. (thông tin → 知道)'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — N + (用 + ngôn ngữ) + 怎么 + V？',
      head: ['N', '用 + ngôn ngữ', '怎么 + V', 'Câu hoàn chỉnh'],
      rows: [
        ['这个', '用汉语', '怎么说', '这个用汉语怎么说？ Zhè ge yòng Hànyǔ zěnme shuō?'],
        ['那个字', '—', '怎么读', '那个字怎么读？ Nà ge zì zěnme dú?'],
        ['“喜欢”', '—', '怎么写', '“喜欢”怎么写？ "xǐhuan" zěnme xiě?'],
        ['这个', '用英语', '怎么说', '这个用英语怎么说？ Zhè ge yòng Yīngyǔ zěnme shuō?'],
        ['越南菜', '—', '怎么做', '越南菜怎么做？ Yuènán cài zěnme zuò?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 怎么 cuối câu: ~~这个字读怎么？~~ → **这个字怎么读？**',
        'Để công cụ ra sau như tiếng Việt: 我学汉语用手机 chỉ hợp khi muốn nhấn vào công cụ. Câu kể bình thường nói **我用手机学汉语。**',
        'Dùng 什么 để hỏi cách nói: ~~这个用汉语说什么？~~ → **这个用汉语怎么说？**',
      ],
    },
    { t: 'rule', formula: 'N + (用 + ngôn ngữ) + 怎么 + 说 / 读 / 写？ · S + 用 + công cụ + V', vi: '怎么 đứng ngay trước động từ, 用 + công cụ cũng đứng trước động từ.' },
    { t: 'h', text: '⑤ 会不会, 能不能, 喜欢不喜欢 — và cách đáp ngắn' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 会不会 / 能不能 + V + (O)？',
          vi: 'Lặp chữ năng nguyện, không lặp động từ sau',
          examples: [
            { en: '{你|nǐ}{会|huì}{不|bu}{会|huì}{说|shuō}{汉语|Hànyǔ}？', ro: 'Nǐ huì bu huì shuō Hànyǔ?', vi: 'Bạn có biết nói tiếng Trung không?' },
            { en: '{她|tā}{会|huì}{不|bu}{会|huì}{做饭|zuòfàn}？', ro: 'Tā huì bu huì zuòfàn?', vi: 'Cô ấy có biết nấu ăn không?' },
            { en: '{你|nǐ}{能|néng}{不|bu}{能|néng}{来|lái}？', ro: 'Nǐ néng bu néng lái?', vi: 'Bạn có đến được không?' },
            { en: '{你|nǐ}{能|néng}{不|bu}{能|néng}{教|jiāo}{我|wǒ}？', ro: 'Nǐ néng bu néng jiāo wǒ?', vi: 'Bạn dạy tôi được không?' },
          ],
        },
        {
          formula: 'S + 喜欢不喜欢 (喜不喜欢) + …？',
          vi: 'Có thích không. Hai dạng đều đúng',
          examples: [
            { en: '{你|nǐ}{喜欢|xǐhuan}{不|bu}{喜欢|xǐhuan}{唱歌|chànggē}？', ro: 'Nǐ xǐhuan bu xǐhuan chànggē?', vi: 'Bạn có thích hát không?' },
            { en: '{他|tā}{喜欢|xǐhuan}{不|bu}{喜欢|xǐhuan}{中国|Zhōngguó}{菜|cài}？', ro: 'Tā xǐhuan bu xǐhuan Zhōngguó cài?', vi: 'Anh ấy có thích món Trung Quốc không?' },
            { en: '{你|nǐ}{喜|xǐ}{不|bu}{喜欢|xǐhuan}{这|zhè}{本|běn}{书|shū}？', ro: 'Nǐ xǐ bu xǐhuan zhè běn shū?', vi: 'Bạn có thích quyển sách này không?' },
            { en: '{你们|nǐmen}{喜|xǐ}{不|bu}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}？', ro: 'Nǐmen xǐ bu xǐhuan kàn diànyǐng?', vi: 'Các bạn có thích xem phim không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Mẫu A不A của Bài 12 áp dụng thẳng cho 会, 能, 喜欢. Chỗ cần nhớ: lặp **từ đứng đầu** (会, 能, 喜欢), không lặp động từ phía sau. Khi đáp, dùng lại chính từ đó: hỏi 会 đáp **会 / 不会**, hỏi 能 đáp **能 / 不能**, hỏi 喜欢 đáp **喜欢 / 不喜欢**. Muốn nói dài hơn thì thêm một câu phía sau.',
    },
    {
      t: 'table',
      caption: 'Hỏi từ nào đáp từ đó',
      head: ['Câu hỏi', 'Có', 'Không'],
      rows: [
        ['你会不会游泳？ Nǐ huì bu huì yóuyǒng?', '会。 Huì.', '不会。 Bú huì.'],
        ['你能不能去？ Nǐ néng bu néng qù?', '能。 Néng.', '不能。 Bù néng.'],
        ['你喜欢不喜欢？ Nǐ xǐhuan bu xǐhuan?', '喜欢。 Xǐhuan.', '不喜欢。 Bù xǐhuan.'],
        ['我可以去吗？ Wǒ kěyǐ qù ma?', '可以。 Kěyǐ.', '不可以。 Bù kěyǐ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + A不A + V + O',
      head: ['Chủ ngữ', 'A不A', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '会不会', '写汉字', '你会不会写汉字？ Nǐ huì bu huì xiě Hànzì?'],
        ['大伟', '能不能', '教我', '大伟能不能教我？ Dàwěi néng bu néng jiāo wǒ?'],
        ['安娜', '喜欢不喜欢', '听音乐', '安娜喜欢不喜欢听音乐？ Ānnà xǐhuan bu xǐhuan tīng yīnyuè?'],
        ['你妈妈', '会不会', '说英语', '你妈妈会不会说英语？ Nǐ māma huì bu huì shuō Yīngyǔ?'],
        ['你们', '能不能', '八点来', '你们能不能八点来？ Nǐmen néng bu néng bā diǎn lái?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Lặp nhầm động từ sau: ~~你会说不说汉语？~~ → **你会不会说汉语？**',
        'Thêm 吗: ~~你会不会游泳吗？~~ → **你会不会游泳？**',
        'Đáp 是 cho câu hỏi 会 / 能: hỏi 你会游泳吗？ thì đáp **会**, không đáp 是.',
        'Đáp 我不 rồi dừng lại: nói đủ **不会 / 不能 / 不喜欢**.',
      ],
    },
    { t: 'rule', formula: 'S + 会不会 / 能不能 / 喜(欢)不喜欢 + V + O？', vi: 'Hỏi từ nào, đáp lại từ đó.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 13 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Tôi thích xem phim.', '我喜欢看电影。', 'Giống hoàn toàn.'],
        ['Tôi thích hát nhất.', '我最喜欢唱歌。', 'Khác: "nhất" lên trước.'],
        ['Tôi biết nói một chút tiếng Trung.', '我会说一点儿汉语。', 'Giống trật tự.'],
        ['Tôi không đi được.', '我不能去。', 'Khác: 能 đứng trước động từ.'],
        ['Chữ này đọc thế nào?', '这个字怎么读？', 'Khác: 怎么 đứng trước động từ.'],
        ['Tôi học bằng điện thoại.', '我用手机学习。', 'Khác: công cụ lên trước.'],
        ['Tôi ngồi đây được không?', '我可以坐这儿吗？', 'Khác: 可以 đứng trước động từ.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 13' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + (最) 喜欢 + N / V', '我喜欢看电影。', 'Nói sở thích'],
        ['②', 'S + 会 + V + (一点儿) O', '我会说一点儿汉语。', 'Biết làm nhờ học'],
        ['③', 'S + 能 / 可以 + V', '我不能去。我可以坐这儿吗？', 'Hoàn cảnh cho phép; xin phép'],
        ['④', 'N + 怎么 + V？· 用 + công cụ + V', '这个用汉语怎么说？', 'Hỏi cách nói, đọc, viết'],
        ['⑤', '会不会 / 能不能 / 喜欢不喜欢', '你会不会游泳？', 'Hỏi có hay không'],
      ],
    },
    {
      t: 'build',
      id: 'b13-np-ghep',
      title: 'Ghép câu — Bài 13',
      items: [
        { vi: 'Tôi thích xem phim.', chips: ['{我|wǒ}', '{喜欢|xǐhuan}', '{看|kàn}', '{电影|diànyǐng}', '{会|huì}'], answer: ['{我|wǒ}', '{喜欢|xǐhuan}', '{看|kàn}', '{电影|diànyǐng}'], ro: 'Wǒ xǐhuan kàn diànyǐng.' },
        { vi: 'Cô ấy thích uống trà nhất.', chips: ['{她|tā}', '{最|zuì}', '{喜欢|xǐhuan}', '{喝|hē}', '{茶|chá}', '{很|hěn}'], answer: ['{她|tā}', '{最|zuì}', '{喜欢|xǐhuan}', '{喝|hē}', '{茶|chá}'], ro: 'Tā zuì xǐhuan hē chá.' },
        { vi: 'Tôi biết nói một chút tiếng Trung.', chips: ['{我|wǒ}', '{会|huì}', '{说|shuō}', '{一点儿|yìdiǎnr}', '{汉语|Hànyǔ}', '{知道|zhīdào}'], answer: ['{我|wǒ}', '{会|huì}', '{说|shuō}', '{一点儿|yìdiǎnr}', '{汉语|Hànyǔ}'], ro: 'Wǒ huì shuō yìdiǎnr Hànyǔ.' },
        { vi: 'Anh ấy không biết viết chữ Hán.', chips: ['{他|tā}', '{不|bú}', '{会|huì}', '{写|xiě}', '{汉字|Hànzì}', '{没|méi}'], answer: ['{他|tā}', '{不|bú}', '{会|huì}', '{写|xiě}', '{汉字|Hànzì}'], ro: 'Tā bú huì xiě Hànzì.' },
        { vi: 'Tôi có việc, không đi được.', chips: ['{我|wǒ}', '{有|yǒu}', '{事|shì}', '{不|bù}', '{能|néng}', '{去|qù}', '{会|huì}'], answer: ['{我|wǒ}', '{有|yǒu}', '{事|shì}', '{不|bù}', '{能|néng}', '{去|qù}'], ro: 'Wǒ yǒu shì, bù néng qù.' },
        { vi: 'Tôi ngồi đây được không?', chips: ['{我|wǒ}', '{可以|kěyǐ}', '{坐|zuò}', '{这儿|zhèr}', '{吗|ma}', '{会|huì}'], answer: ['{我|wǒ}', '{可以|kěyǐ}', '{坐|zuò}', '{这儿|zhèr}', '{吗|ma}'], ro: 'Wǒ kěyǐ zuò zhèr ma?' },
        { vi: 'Chữ này đọc thế nào?', chips: ['{这|zhè}', '{个|ge}', '{字|zì}', '{怎么|zěnme}', '{读|dú}', '{什么|shénme}'], answer: ['{这|zhè}', '{个|ge}', '{字|zì}', '{怎么|zěnme}', '{读|dú}'], ro: 'Zhè ge zì zěnme dú?' },
        { vi: 'Cái này nói bằng tiếng Trung thế nào?', chips: ['{这|zhè}', '{个|ge}', '{用|yòng}', '{汉语|Hànyǔ}', '{怎么|zěnme}', '{说|shuō}', '{什么|shénme}'], answer: ['{这|zhè}', '{个|ge}', '{用|yòng}', '{汉语|Hànyǔ}', '{怎么|zěnme}', '{说|shuō}'], ro: 'Zhè ge yòng Hànyǔ zěnme shuō?' },
        { vi: 'Bạn có biết bơi không?', chips: ['{你|nǐ}', '{会|huì}', '{不|bu}', '{会|huì}', '{游泳|yóuyǒng}', '{吗|ma}'], answer: ['{你|nǐ}', '{会|huì}', '{不|bu}', '{会|huì}', '{游泳|yóuyǒng}'], ro: 'Nǐ huì bu huì yóuyǒng?' },
        { vi: 'Tôi học tiếng Trung bằng điện thoại.', chips: ['{我|wǒ}', '{用|yòng}', '{手机|shǒujī}', '{学|xué}', '{汉语|Hànyǔ}', '{在|zài}'], answer: ['{我|wǒ}', '{用|yòng}', '{手机|shǒujī}', '{学|xué}', '{汉语|Hànyǔ}'], ro: 'Wǒ yòng shǒujī xué Hànyǔ.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b13-np-dien',
      title: 'Điền một từ vào （　）: 喜欢 · 会 · 能 · 可以 · 怎么 · 用 · 最 · 一点儿 · 知道 · 不',
      kind: 'fill',
      grammar: '喜欢 + N/V · 会: đã học · 能: hoàn cảnh · 怎么 + V',
      items: [
        { q: '{我|wǒ}（　）{听|tīng}{音乐|yīnyuè}，{我|wǒ}{每天|měi tiān}{都|dōu}{听|tīng}。 (THÍCH)', answers: ['喜欢', '爱'], hint: '"Thích"' },
        { q: '{我|wǒ}{学|xué}{汉语|Hànyǔ}，{我|wǒ}（　）{说|shuō}{汉语|Hànyǔ}。 (BIẾT, nhờ học)', answers: ['会'], hint: 'Kỹ năng' },
        { q: '{我|wǒ}{明天|míngtiān}{有|yǒu}{事|shì}，{不|bù}（　）{来|lái}。 (không đến ĐƯỢC)', answers: ['能'], hint: 'Hoàn cảnh không cho phép' },
        { q: '{老师|lǎoshī}，{我|wǒ}（　）{坐|zuò}{这儿|zhèr}{吗|ma}？ (xin phép, từ HAI chữ)', answers: ['可以'], hint: '"Được phép"' },
        { q: '{这|zhè}{个|ge}{字|zì}（　）{写|xiě}？', answers: ['怎么'], hint: 'Hỏi cách làm' },
        { q: '{这|zhè}{个|ge}（　）{汉语|Hànyǔ}{怎么|zěnme}{说|shuō}？ (BẰNG)', answers: ['用'], hint: '"Dùng, bằng"' },
        { q: '{我|wǒ}（　）{喜欢|xǐhuan}{苹果|píngguǒ}。 (thích NHẤT)', answers: ['最'], hint: 'Đứng trước 喜欢' },
        { q: '{她|tā}{会|huì}{说|shuō}（　）{英语|Yīngyǔ}。 (MỘT CHÚT)', answers: ['一点儿'], hint: 'Đứng trước danh từ' },
        { q: '{你|nǐ}（　）{他|tā}{叫|jiào}{什么|shénme}{名字|míngzi}{吗|ma}？ (BIẾT thông tin)', answers: ['知道'], hint: 'Không phải kỹ năng' },
        { q: '{你|nǐ}{会|huì}（　）{会|huì}{做饭|zuòfàn}？', answers: ['不'], hint: 'Mẫu A?A' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 13',
      items: [
        m('"Tôi rất thích âm nhạc." Câu nào đúng?', ['我喜欢很音乐。', '我喜欢音乐很。', '我很喜欢音乐。', '很我喜欢音乐。'], 2, 'Từ mức độ 很 đứng ngay trước 喜欢.'),
        m('"Em trai tôi biết bơi." Câu nào đúng?', ['我弟弟会游泳。', '我弟弟知道游泳。', '我弟弟认识游泳。', '我弟弟游泳会。'], 0, 'Kỹ năng → 会, đứng trước động từ.'),
        m('"Tôi biết nói một chút tiếng Anh." Câu nào đúng?', ['我会说英语一点儿。', '我一点儿会说英语。', '我会一点儿说英语。', '我会说一点儿英语。'], 3, '一点儿 đứng ngay trước danh từ 英语.'),
        m('Bạn biết chơi bóng, hôm nay bận. Bạn nói:', ['我今天不会打球。', '我今天不能打球。', '我今天不知道打球。', '我今天打球不能。'], 1, 'Bận là chuyện hoàn cảnh → 不能. 不会打球 làm người nghe hiểu là chưa học chơi bóng.'),
        m('"Chữ này viết thế nào?" Câu nào đúng?', ['这个字写怎么？', '这个字怎么写？', '怎么这个字写？', '这个字什么写？'], 1, '怎么 đứng ngay trước động từ 写.'),
        m('Câu hỏi nào **sai**?', ['你会不会说汉语？', '你会说汉语吗？', '你说不说汉语？', '你会说不说汉语？'], 3, 'Có 会 thì lặp 会: 会不会说. 你说不说汉语 vẫn đúng ngữ pháp, nghĩa là "bạn có nói tiếng Trung không".'),
        m('Hỏi 你会开车吗？ Bạn chưa học lái. Đáp:', ['不会。', '不是。', '没有。', '不在。'], 0, 'Hỏi 会 đáp 会 hoặc 不会.'),
        m('"Tôi biết tên cô ấy." Câu nào đúng?', ['我会她的名字。', '我能她的名字。', '我知道她的名字。', '我可以她的名字。'], 2, 'Tên là thông tin → 知道. 会, 能, 可以 cần động từ theo sau trong những câu kiểu này.'),
        m('"Anh ấy xem phim bằng máy tính." Câu nào đúng?', ['他看电影电脑用。', '他看用电脑电影。', '他电脑用看电影。', '他用电脑看电影。'], 3, '用 + công cụ đứng trước động từ.'),
        m('Muốn xin dùng điện thoại của bạn, câu nào hợp?', ['我喜欢用你的手机吗？', '我会用你的手机吗？', '我可以用你的手机吗？', '我知道用你的手机吗？'], 2, 'Xin phép → 可以. 我会用…吗 là tự hỏi mình có biết dùng không.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b13-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 13 — 12 chữ: 写 汉 会 欢 听 话 看 说 语 读 能 喜',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về ngôn ngữ, sở thích và khả năng; phân biệt chắc bốn chữ có bộ 讠: 话, 说, 语, 读.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 13. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Đủ bốn kỹ năng học ngoại ngữ: **听** nghe, **说** nói, **读** đọc, **写** viết. Người Trung Quốc đọc liền bốn chữ **听说读写** (tīng shuō dú xiě).',
        '**Bộ 讠** (lời nói, 2 nét) có trong **话, 说, 语, 读**. Nhìn nửa bên phải để phân biệt.',
        'Học xong bài này, cặp **喜欢** và câu **我会说汉语** bạn tự viết được trọn vẹn.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 13',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['写', 'xiě', 'TẢ', '冖 (mịch — trùm)', '5', 'viết', '写字 · 写汉字'],
        ['汉', 'hàn', 'HÁN', '氵 (thuỷ — nước)', '5', 'Hán, Trung Quốc', '汉语 · 汉字'],
        ['会', 'huì', 'HỘI', '人 (nhân — người)', '6', 'biết làm', '会说 · 不会'],
        ['欢', 'huān', 'HOAN', '欠 (khiếm — há miệng)', '6', 'vui', '喜欢 · 欢迎'],
        ['听', 'tīng', 'THÍNH', '口 (khẩu — miệng)', '7', 'nghe', '听音乐'],
        ['话', 'huà', 'THOẠI', '讠 (ngôn — lời nói)', '8', 'lời nói', '说话 · 电话'],
        ['看', 'kàn', 'KHÁN', '目 (mục — mắt)', '9', 'xem, nhìn, đọc', '看书 · 看电影'],
        ['说', 'shuō', 'THUYẾT', '讠 (ngôn — lời nói)', '9', 'nói', '说汉语'],
        ['语', 'yǔ', 'NGỮ', '讠 (ngôn — lời nói)', '9', 'ngôn ngữ', '汉语 · 英语'],
        ['读', 'dú', 'ĐỘC', '讠 (ngôn — lời nói)', '10', 'đọc', '读书 · 读汉字'],
        ['能', 'néng', 'NĂNG', '月 (nhục — thịt, thân thể)', '10', 'có thể, làm được', '不能 · 能来'],
        ['喜', 'xǐ', 'HỈ', '口 (khẩu — miệng)', '12', 'vui, thích', '喜欢'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**写** = **冖** (mái che) + **与**: ngồi dưới mái hiên mà **viết**.',
        '**汉** = **氵** (nước) + **又**: sông Hán, từ đó thành tên triều Hán và người Hán.',
        '**会** = **人** (người) + **云** (mây): người họp lại như mây thì việc gì cũng **biết**.',
        '**欢** = **又** (tay) + **欠** (há miệng): vỗ tay, há miệng cười, **vui**.',
        '**听** = **口** (miệng) + **斤**: chữ giản thể dùng 口. Người ta nói bằng miệng, mình **nghe**.',
        '**话** = **讠** (lời) + **舌** (lưỡi): lưỡi phát ra **lời nói**.',
        '**看** = **手** (tay, viết nghiêng) + **目** (mắt): đưa tay che nắng để **nhìn**.',
        '**说** = **讠** (lời) + **兑**: đem lời ra đổi với nhau, **nói**.',
        '**语** = **讠** (lời) + **吾** (gợi âm wú): **ngôn ngữ** của tôi.',
        '**读** = **讠** (lời) + **卖** (bán): rao như người bán hàng, **đọc** thành tiếng.',
        '**能**: bên trái có 厶 và 月, bên phải là hai chữ 匕 chồng lên nhau, vẽ con gấu khoẻ, **làm được** mọi việc.',
        '**喜** = **壴** (cái trống) + **口** (miệng): đánh trống, ca hát, **vui mừng**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**说 ↔ 话 ↔ 语 ↔ 读**: cùng có 讠. Bên phải lần lượt là 兑, **舌** (lưỡi), 吾, **卖** (bán).',
        '**欢 ↔ 汉 ↔ 难**: cùng có 又. 又 bên trái là 欢, 难; 又 bên phải là 汉.',
        '**会 ↔ 今**: cùng có 人 trên đầu. 会 có 云 ở dưới.',
        '**听 ↔ 斤**: thêm 口 là 听 (nghe), bỏ 口 là 斤 (nửa cân, Bài 8).',
        '**读 ↔ 卖 ↔ 买**: 卖 (bán) thêm 讠 thành 读 (đọc).',
        '**写**: nét cuối là nét ngang dài ở dưới. Đầu là 冖, không có chấm ở trên.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b13-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 爱好 đọc àihào; 不 trong 会不会 đọc nhẹ), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{会|huì}{说|shuō}{汉语|Hànyǔ}。', ro: 'Wǒ huì shuō Hànyǔ.', vi: 'Tôi biết nói tiếng Trung.' },
        { text: '{我|wǒ}{喜欢|xǐhuan}{看|kàn}{书|shū}。', ro: 'Wǒ xǐhuan kàn shū.', vi: 'Tôi thích đọc sách.' },
        { text: '{她|tā}{喜欢|xǐhuan}{听|tīng}{音乐|yīnyuè}。', ro: 'Tā xǐhuan tīng yīnyuè.', vi: 'Cô ấy thích nghe nhạc.' },
        { text: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ro: 'Zhè ge zì zěnme dú?', vi: 'Chữ này đọc thế nào?' },
        { text: '{你|nǐ}{会|huì}{不|bu}{会|huì}{写|xiě}？', ro: 'Nǐ huì bu huì xiě?', vi: 'Bạn có biết viết không?' },
        { text: '{我|wǒ}{今天|jīntiān}{不|bù}{能|néng}{去|qù}。', ro: 'Wǒ jīntiān bù néng qù.', vi: 'Hôm nay tôi không đi được.' },
        { text: '{我们|wǒmen}{都|dōu}{学|xué}{外语|wàiyǔ}。', ro: 'Wǒmen dōu xué wàiyǔ.', vi: 'Chúng tôi đều học ngoại ngữ.' },
        { text: '{请|qǐng}{说|shuō}{英语|Yīngyǔ}。', ro: 'Qǐng shuō Yīngyǔ.', vi: 'Xin hãy nói tiếng Anh.' },
        { text: '{他|tā}{不|bù}{喜欢|xǐhuan}{说话|shuōhuà}。', ro: 'Tā bù xǐhuan shuōhuà.', vi: 'Anh ấy không thích nói chuyện.' },
        { text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', ro: 'Wǒ zuì xǐhuan kàn diànyǐng.', vi: 'Tôi thích xem phim nhất.' },
        { text: '{你|nǐ}{能|néng}{来|lái}{吗|ma}？', ro: 'Nǐ néng lái ma?', vi: 'Bạn đến được không?' },
        { text: '{我|wǒ}{的|de}{爱好|àihào}{是|shì}{唱歌|chànggē}。', ro: 'Wǒ de àihào shì chànggē.', vi: 'Sở thích của tôi là hát.' },
        { text: '{我|wǒ}{会|huì}{写|xiě}{五十|wǔshí}{个|ge}{汉字|Hànzì}。', ro: 'Wǒ huì xiě wǔshí ge Hànzì.', vi: 'Tôi biết viết năm mươi chữ Hán.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['听写', 'tīngxiě', 'THÍNH TẢ', 'nghe viết chính tả'],
        ['会话', 'huìhuà', 'HỘI THOẠI', 'hội thoại (từ mở rộng)'],
        ['读者', 'dúzhě', 'ĐỘC GIẢ', 'độc giả (từ mở rộng)'],
        ['小说', 'xiǎoshuō', 'TIỂU THUYẾT', 'tiểu thuyết (từ mở rộng)'],
        ['能力', 'nénglì', 'NĂNG LỰC', 'năng lực (từ mở rộng)'],
        ['开会', 'kāihuì', 'KHAI HỘI', 'họp (từ mở rộng); 会 ở đây là "cuộc họp"'],
        ['看见', 'kànjiàn', 'KHÁN KIẾN', 'nhìn thấy'],
        ['口语', 'kǒuyǔ', 'KHẨU NGỮ', 'khẩu ngữ, tiếng nói (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b13-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về sở thích và khả năng của ba người bạn. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{我|wǒ}{叫|jiào}{大伟|Dàwěi}，{我|wǒ}{是|shì}{美国|Měiguó}{人|rén}。{我|wǒ}{会|huì}{说|shuō}{英语|Yīngyǔ}，{也|yě}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。{我|wǒ}{觉得|juéde}{说|shuō}{汉语|Hànyǔ}{不|bù}{难|nán}，{写|xiě}{汉字|Hànzì}{很|hěn}{难|nán}。', ro: 'Wǒ jiào Dàwěi, wǒ shì Měiguó rén. Wǒ huì shuō Yīngyǔ, yě huì shuō yìdiǎnr Hànyǔ. Wǒ juéde shuō Hànyǔ bù nán, xiě Hànzì hěn nán.', vi: 'Tôi tên là Đại Vĩ, tôi là người Mỹ. Tôi biết nói tiếng Anh, cũng biết nói một chút tiếng Trung. Tôi thấy nói tiếng Trung không khó, viết chữ Hán thì khó.' },
        { text: '{安娜|Ānnà}{喜欢|xǐhuan}{听|tīng}{音乐|yīnyuè}，{也|yě}{喜欢|xǐhuan}{唱歌|chànggē}。{她|tā}{会|huì}{做饭|zuòfàn}，{会|huì}{做|zuò}{俄罗斯|Éluósī}{菜|cài}。{她|tā}{不|bú}{会|huì}{打球|dǎqiú}，{大伟|Dàwěi}{想|xiǎng}{教|jiāo}{她|tā}。', ro: 'Ānnà xǐhuan tīng yīnyuè, yě xǐhuan chànggē. Tā huì zuòfàn, huì zuò Éluósī cài. Tā bú huì dǎqiú, Dàwěi xiǎng jiāo tā.', vi: 'Anna thích nghe nhạc, cũng thích hát. Cô ấy biết nấu ăn, biết nấu món Nga. Cô ấy không biết chơi bóng, Đại Vĩ muốn dạy cô ấy.' },
        { text: '{王明|Wáng Míng}{最|zuì}{喜欢|xǐhuan}{打球|dǎqiú}。{他|tā}{每天|měi tiān}{下午|xiàwǔ}{都|dōu}{去|qù}{打球|dǎqiú}。{今天|jīntiān}{他|tā}{很|hěn}{忙|máng}，{要|yào}{准备|zhǔnbèi}{考试|kǎoshì}，{不|bù}{能|néng}{去|qù}。', ro: 'Wáng Míng zuì xǐhuan dǎqiú. Tā měi tiān xiàwǔ dōu qù dǎqiú. Jīntiān tā hěn máng, yào zhǔnbèi kǎoshì, bù néng qù.', vi: 'Vương Minh thích chơi bóng nhất. Chiều nào anh ấy cũng đi chơi bóng. Hôm nay anh ấy bận, phải chuẩn bị thi, không đi được.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 13',
      items: [
        m('Chữ nào nghĩa là "nghe"?', ['说', '听', '读', '写'], 1, '听 tīng = nghe. 说 nói, 读 đọc, 写 viết.'),
        m('Chữ 话 (lời nói) gồm hai phần nào?', ['讠 + 舌', '讠 + 卖', '讠 + 吾', '口 + 斤'], 0, '讠 (lời) + 舌 (lưỡi) = 话. 讠 + 卖 = 读, 讠 + 吾 = 语, 口 + 斤 = 听.'),
        m('Âm Hán Việt của 能 là gì?', ['HỘI', 'NGỮ', 'NĂNG', 'THÍNH'], 2, '能 = NĂNG (khả năng). HỘI là 会, NGỮ là 语, THÍNH là 听.'),
        m('Chữ nào điền vào 喜（　） để thành "thích"?', ['欢', '汉', '难', '会'], 0, '喜欢 = thích. 汉 và 难 cũng có 又 nên dễ nhầm; 汉 là Hán, 难 là khó.'),
        m('Chữ 看 có bộ 目. 目 nghĩa là gì?', ['tay', 'miệng', 'trăng', 'mắt'], 3, '目 = mắt. Tay là 手, miệng là 口, trăng là 月.'),
        m('Chữ nào có 卖 (bán) ở bên phải?', ['说', '读', '话', '语'], 1, '讠 + 卖 = 读 (đọc). 说 có 兑, 话 có 舌, 语 có 吾.'),
        m('Từ nào nghĩa là "tiếng Trung"?', ['汉字', '汉语', '英语', '外语'], 1, '汉语 = tiếng Trung. 汉字 chữ Hán, 英语 tiếng Anh, 外语 ngoại ngữ.'),
        m('{不|bú}{会|huì}{写|xiě} nghĩa là gì?', ['không muốn viết', 'không thích viết', 'không được viết', 'không biết viết'], 3, '不会 = không biết (làm). Không muốn 不想, không thích 不喜欢, không được 不能.'),
        m('Từ 会话 có âm Hán Việt là gì?', ['HỘI THOẠI', 'HỘI Ý', 'ĐỐI THOẠI', 'ĐIỆN THOẠI'], 0, '会 HỘI + 话 THOẠI. Điện thoại là 电话.'),
        m('Bốn kỹ năng "nghe, nói, đọc, viết" theo đúng thứ tự là:', ['说听写读', '读写听说', '听说读写', '听读说写'], 2, '听 nghe, 说 nói, 读 đọc, 写 viết.'),
      ],
    },
    {
      t: 'write',
      id: 'b13-viet-chu',
      title: 'Tập viết 12 chữ của Bài 13',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 讠 chỉ có 2 nét; 看 có nét phẩy dài đi qua trước chữ 目; 能 viết xong bên trái mới sang bên phải.',
      chars: ['写', '汉', '会', '欢', '听', '话', '看', '说', '语', '读', '能', '喜'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b13-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 13 — kiểu đề HSK 1',
  goal: 'Nghe đúng ai thích gì, ai biết làm gì, ai làm được hoặc không làm được và vì sao.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **ai – thích / biết / không biết – gì**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Tai phải bắt được chữ **不** nhỏ: 会 hay **不会**, 能 hay **不能**. Sai chữ này là sai cả câu.',
        'Nghe thấy **最** thì khoanh lại: đề hay hỏi "thích nhất cái gì".',
        'Phân biệt **说 shuō** (nói) và **写 xiě** (viết): 会说 chưa chắc 会写.',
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
      id: 'b13-nghe-1',
      title: 'Năm bức tranh về sở thích',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{她|tā}{喜欢|xǐhuan}{唱歌|chànggē}。', ro: 'Tā xǐhuan chànggē.', vi: 'Cô ấy thích hát.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{我|wǒ}{弟弟|dìdi}{会|huì}{游泳|yóuyǒng}。', ro: 'Wǒ dìdi huì yóuyǒng.', vi: 'Em trai tôi biết bơi.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{他们|tāmen}{在|zài}{电影院|diànyǐngyuàn}{看|kàn}{电影|diànyǐng}。', ro: 'Tāmen zài diànyǐngyuàn kàn diànyǐng.', vi: 'Họ xem phim ở rạp.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{她|tā}{会|huì}{写|xiě}{汉字|Hànzì}。', ro: 'Tā huì xiě Hànzì.', vi: 'Cô ấy biết viết chữ Hán.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{爸爸|bàba}{晚上|wǎnshang}{喜欢|xǐhuan}{看|kàn}{电视|diànshì}。', ro: 'Bàba wǎnshang xǐhuan kàn diànshì.', vi: 'Buổi tối bố thích xem ti vi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một cô gái cầm micro, nhắm mắt hát say sưa.', ['Đúng (√)', 'Sai (×)'], 0, '喜欢唱歌 = thích hát → khớp.'),
        m('Câu 2 — Tranh: một cậu bé đang đạp xe trong công viên.', ['Đúng (√)', 'Sai (×)'], 1, '会游泳 = biết bơi. Đạp xe là 骑自行车.'),
        m('Câu 3 — Tranh: hai người ngồi trong rạp tối, trước màn ảnh lớn.', ['Đúng (√)', 'Sai (×)'], 0, '在电影院看电影 = xem phim ở rạp → khớp.'),
        m('Câu 4 — Tranh: một cô gái viết chữ "你好" lên giấy.', ['Đúng (√)', 'Sai (×)'], 0, '会写汉字 = biết viết chữ Hán → khớp.'),
        m('Câu 5 — Tranh: một người đàn ông chạy bộ buổi sáng.', ['Đúng (√)', 'Sai (×)'], 1, '晚上喜欢看电视 = buổi tối thích xem ti vi. Chạy bộ là 跑步.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b13-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh từ khoá trong câu trả lời: 会 hay 不会, 能 hay 不能.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{会|huì}{说|shuō}{英语|Yīngyǔ}{吗|ma}？', ro: 'Nǐ huì shuō Yīngyǔ ma?', vi: 'Bạn biết nói tiếng Anh không?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{会|huì}{说|shuō}{一点儿|yìdiǎnr}，{不|bú}{会|huì}{写|xiě}。', ro: 'Huì shuō yìdiǎnr, bú huì xiě.', vi: 'Biết nói một chút, không biết viết.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{喜欢|xǐhuan}{喝|hē}{咖啡|kāfēi}{还是|háishi}{喝|hē}{茶|chá}？', ro: 'Nǐ xǐhuan hē kāfēi háishi hē chá?', vi: 'Bạn thích uống cà phê hay uống trà?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{都|dōu}{喜欢|xǐhuan}，{我|wǒ}{最|zuì}{喜欢|xǐhuan}{喝|hē}{茶|chá}。', ro: 'Dōu xǐhuan, wǒ zuì xǐhuan hē chá.', vi: 'Đều thích, tôi thích uống trà nhất.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{今天|jīntiān}{晚上|wǎnshang}{你|nǐ}{能|néng}{来|lái}{我|wǒ}{家|jiā}{吃饭|chīfàn}{吗|ma}？', ro: 'Jīntiān wǎnshang nǐ néng lái wǒ jiā chīfàn ma?', vi: 'Tối nay bạn đến nhà tôi ăn cơm được không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{对不起|duìbuqǐ}，{我|wǒ}{要|yào}{上班|shàngbān}，{不|bù}{能|néng}{去|qù}。', ro: 'Duìbuqǐ, wǒ yào shàngbān, bù néng qù.', vi: 'Xin lỗi, tôi phải đi làm, không đi được.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{请问|qǐngwèn}，{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ro: 'Qǐngwèn, zhè ge zì zěnme dú?', vi: 'Cho hỏi, chữ này đọc thế nào?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{对不起|duìbuqǐ}，{我|wǒ}{也|yě}{不|bú}{认识|rènshi}。', ro: 'Duìbuqǐ, wǒ yě bú rènshi.', vi: 'Xin lỗi, tôi cũng không biết chữ này.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ biết gì về tiếng Anh?', ['viết được, không nói được', 'nói được một chút', 'nói và viết đều tốt'], 1, '会说一点儿，不会写.'),
        m('Cặp 2: Người nam thích uống gì nhất?', ['trà', 'cà phê', 'sữa'], 0, '都喜欢，我最喜欢喝茶. 都喜欢 là thích cả hai; 最 cho biết thích hơn cả là trà.'),
        m('Cặp 3: Vì sao người nữ không đến được?', ['không thích', 'không biết đường', 'phải đi làm'], 2, '我要上班，不能去.'),
        m('Cặp 4: Người nam có biết chữ đó không?', ['biết đọc, không biết viết', 'không biết', 'biết viết, không biết đọc'], 1, '我也不认识 = tôi cũng không biết (chữ này).'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Lan học bơi' },
    {
      t: 'listen',
      id: 'b13-nghe-3',
      title: 'Lan gặp Vương Minh ở cổng trường',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{王明|Wáng Míng}，{你|nǐ}{去|qù}{哪儿|nǎr}？', ro: 'Wáng Míng, nǐ qù nǎr?', vi: 'Vương Minh, bạn đi đâu đấy?' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{去|qù}{游泳|yóuyǒng}。{兰兰|Lánlan}，{你|nǐ}{会|huì}{不|bu}{会|huì}{游泳|yóuyǒng}？', ro: 'Wǒ qù yóuyǒng. Lánlan, nǐ huì bu huì yóuyǒng?', vi: 'Mình đi bơi. Lan, bạn có biết bơi không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{不|bú}{会|huì}，{我|wǒ}{很|hěn}{想|xiǎng}{学|xué}。{你|nǐ}{能|néng}{教|jiāo}{我|wǒ}{吗|ma}？', ro: 'Wǒ bú huì, wǒ hěn xiǎng xué. Nǐ néng jiāo wǒ ma?', vi: 'Mình không biết, mình rất muốn học. Bạn dạy mình được không?' },
        { who: '王明', voice: 'zh-nam', text: '{能|néng}！{你|nǐ}{什么|shénme}{时候|shíhou}{有|yǒu}{时间|shíjiān}？', ro: 'Néng! Nǐ shénme shíhou yǒu shíjiān?', vi: 'Được chứ! Khi nào bạn có thời gian?' },
        { who: '兰兰', voice: 'zh-nu', text: '{星期天|xīngqītiān}{上午|shàngwǔ}{可以|kěyǐ}{吗|ma}？', ro: 'Xīngqītiān shàngwǔ kěyǐ ma?', vi: 'Sáng Chủ nhật được không?' },
        { who: '王明', voice: 'zh-nam', text: '{星期天|xīngqītiān}{上午|shàngwǔ}{我|wǒ}{有|yǒu}{事|shì}，{不|bù}{能|néng}{来|lái}。{下午|xiàwǔ}{可以|kěyǐ}。', ro: 'Xīngqītiān shàngwǔ wǒ yǒu shì, bù néng lái. Xiàwǔ kěyǐ.', vi: 'Sáng Chủ nhật mình có việc, không đến được. Buổi chiều thì được.' },
        { who: '兰兰', voice: 'zh-nu', text: '{好|hǎo}！{你|nǐ}{教|jiāo}{我|wǒ}{游泳|yóuyǒng}，{我|wǒ}{教|jiāo}{你|nǐ}{做|zuò}{越南|Yuènán}{菜|cài}。', ro: 'Hǎo! Nǐ jiāo wǒ yóuyǒng, wǒ jiāo nǐ zuò Yuènán cài.', vi: 'Được! Bạn dạy mình bơi, mình dạy bạn nấu món Việt Nam.' },
        { who: '王明', voice: 'zh-nam', text: '{太|tài}{好|hǎo}{了|le}！{我|wǒ}{不|bú}{会|huì}{做饭|zuòfàn}，{我|wǒ}{最|zuì}{喜欢|xǐhuan}{吃|chī}！', ro: 'Tài hǎo le! Wǒ bú huì zuòfàn, wǒ zuì xǐhuan chī!', vi: 'Tuyệt quá! Mình không biết nấu ăn, mình thích ăn nhất!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('王明去做什么？', ['打球', '游泳', '跑步'], 1, '我去游泳.'),
        m('兰兰会游泳吗？', ['不会', '会', '会一点儿'], 0, '我不会，我很想学. Muốn học không có nghĩa là đã biết.'),
        m('他们什么时候去游泳？', ['星期天上午', '星期六下午', '星期天下午'], 2, 'Sáng Chủ nhật Vương Minh có việc. 下午可以.'),
        m('兰兰教王明什么？', ['说越南语', '写汉字', '做越南菜'], 2, '我教你做越南菜.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Đại Vĩ kể về lớp mình' },
    {
      t: 'listen',
      id: 'b13-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Đại Vĩ kể về mình và các bạn. Kẻ bảng: ai — thích gì — biết / không biết gì.',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{大家|dàjiā}{好|hǎo}！{我|wǒ}{叫|jiào}{大伟|Dàwěi}，{我|wǒ}{的|de}{爱好|àihào}{是|shì}{打球|dǎqiú}。{我|wǒ}{每天|měi tiān}{下午|xiàwǔ}{都|dōu}{去|qù}{打球|dǎqiú}。', ro: 'Dàjiā hǎo! Wǒ jiào Dàwěi, wǒ de àihào shì dǎqiú. Wǒ měi tiān xiàwǔ dōu qù dǎqiú.', vi: 'Chào mọi người! Mình tên là Đại Vĩ, sở thích của mình là chơi bóng. Chiều nào mình cũng đi chơi bóng.' },
        { who: '大伟', voice: 'zh-nam', text: '{兰兰|Lánlan}{会|huì}{说|shuō}{越南语|Yuènányǔ}、{英语|Yīngyǔ}{和|hé}{汉语|Hànyǔ}。{她|tā}{的|de}{汉字|Hànzì}{很|hěn}{好看|hǎokàn}。', ro: 'Lánlan huì shuō Yuènányǔ, Yīngyǔ hé Hànyǔ. Tā de Hànzì hěn hǎokàn.', vi: 'Lan biết nói tiếng Việt, tiếng Anh và tiếng Trung. Cô ấy viết chữ Hán đẹp.' },
        { who: '大伟', voice: 'zh-nam', text: '{安娜|Ānnà}{最|zuì}{喜欢|xǐhuan}{唱歌|chànggē}。{她|tā}{会|huì}{唱|chàng}{两|liǎng}{个|ge}{中国|Zhōngguó}{歌|gē}。', ro: 'Ānnà zuì xǐhuan chànggē. Tā huì chàng liǎng ge Zhōngguó gē.', vi: 'Anna thích hát nhất. Cô ấy biết hát hai bài hát Trung Quốc.' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{不|bú}{会|huì}{唱歌|chànggē}，{也|yě}{不|bú}{会|huì}{做饭|zuòfàn}。{安娜|Ānnà}{会|huì}{做饭|zuòfàn}，{我|wǒ}{很|hěn}{喜欢|xǐhuan}{她|tā}{的|de}{菜|cài}。', ro: 'Wǒ bú huì chànggē, yě bú huì zuòfàn. Ānnà huì zuòfàn, wǒ hěn xǐhuan tā de cài.', vi: 'Mình không biết hát, cũng không biết nấu ăn. Anna biết nấu ăn, mình rất thích món của cô ấy.' },
        { who: '大伟', voice: 'zh-nam', text: '{我们|wǒmen}{都|dōu}{喜欢|xǐhuan}{汉语|Hànyǔ}。{你|nǐ}{也|yě}{喜欢|xǐhuan}{吗|ma}？', ro: 'Wǒmen dōu xǐhuan Hànyǔ. Nǐ yě xǐhuan ma?', vi: 'Chúng mình đều thích tiếng Trung. Bạn cũng thích chứ?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('大伟的爱好是什么？', ['打球', '唱歌', '做饭'], 0, '我的爱好是打球. Hát và nấu ăn là hai việc anh ấy không biết.'),
        m('Đoạn kể **không** nhắc Lan biết nói tiếng nào?', ['英语', '俄语', '越南语'], 1, 'Đoạn kể nhắc 越南语、英语和汉语. 俄语 (tiếng Nga) không có trong đó.'),
        m('谁的汉字很好看？', ['兰兰', '安娜', '大伟'], 0, '她的汉字很好看 nói về Lan.'),
        m('安娜会唱几个中国歌？', ['一个', '三个', '两个'], 2, '她会唱两个中国歌.'),
        m('大伟会做饭吗？', ['会', '不会', '会一点儿'], 1, '我不会唱歌，也不会做饭.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b13-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 13 — nói về sở thích và khả năng',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về sở thích, khả năng; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và nói 40 giây về điều mình thích và biết làm.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **喜欢 xǐhuan** (chữ sau nhẹ) · **说 shuō** · **写 xiě** · **会 huì** · **能 néng** · **爱好 àihào** · **音乐 yīnyuè**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 13.',
        'Cuối bài: trả lời 5 câu hỏi về **sở thích và khả năng thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b13-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu (不 ở giữa A不A đọc nhẹ). Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{我|wǒ}{不|bú}{会|huì}。', ipa: 'Wǒ bú huì.', vi: 'Tôi không biết. — bú huì (不 → bú trước thanh 4)' },
        { text: '{我|wǒ}{不|bù}{能|néng}{去|qù}。', ipa: 'Wǒ bù néng qù.', vi: 'Tôi không đi được. — bù néng: giữ thanh 4' },
        { text: '{你|nǐ}{喜欢|xǐhuan}{做|zuò}{什么|shénme}？', ipa: 'Nǐ xǐhuan zuò shénme?', vi: 'Bạn thích làm gì? — xǐhuan: 3 + nhẹ' },
        { text: '{我|wǒ}{喜欢|xǐhuan}{唱歌|chànggē}。', ipa: 'Wǒ xǐhuan chànggē.', vi: 'Tôi thích hát. — wó xǐhuan: 我 đọc lên giọng trước 喜' },
        { text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', ipa: 'Wǒ zuì xǐhuan kàn diànyǐng.', vi: 'Tôi thích xem phim nhất. — zuì thẳng lưỡi' },
        { text: '{你|nǐ}{会|huì}{说|shuō}{汉语|Hànyǔ}{吗|ma}？', ipa: 'Nǐ huì shuō Hànyǔ ma?', vi: 'Bạn biết nói tiếng Trung không? — huì shuō Hànyǔ' },
        { text: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。', ipa: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', vi: 'Tôi biết nói một chút tiếng Trung. — yìdiǎnr cuộn lưỡi' },
        { text: '{这|zhè}{个|ge}{字|zì}{怎么|zěnme}{读|dú}？', ipa: 'Zhè ge zì zěnme dú?', vi: 'Chữ này đọc thế nào? — zì thẳng lưỡi, zhè uốn lưỡi' },
        { text: '{这|zhè}{个|ge}{用|yòng}{汉语|Hànyǔ}{怎么|zěnme}{说|shuō}？', ipa: 'Zhè ge yòng Hànyǔ zěnme shuō?', vi: 'Cái này nói bằng tiếng Trung thế nào?' },
        { text: '{你|nǐ}{会|huì}{不|bu}{会|huì}{游泳|yóuyǒng}？', ipa: 'Nǐ huì bu huì yóuyǒng?', vi: 'Bạn có biết bơi không? — yóuyǒng 2–3' },
        { text: '{我|wǒ}{可以|kěyǐ}{坐|zuò}{这儿|zhèr}{吗|ma}？', ipa: 'Wǒ kěyǐ zuò zhèr ma?', vi: 'Tôi ngồi đây được không? — wó kéyǐ: ba thanh 3 liền' },
        { text: '{我|wǒ}{的|de}{爱好|àihào}{是|shì}{听|tīng}{音乐|yīnyuè}。', ipa: 'Wǒ de àihào shì tīng yīnyuè.', vi: 'Sở thích của tôi là nghe nhạc. — àihào; yīnyuè tròn môi ở üe' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu về sở thích',
      items: [
        '**x – sh**: 喜 **xǐ**, 写 **xiě** (lưỡi phẳng, môi dẹt) khác 说 **shuō** (cong lưỡi). Tập: 我会说，不会写。 Wǒ huì shuō, bú huì xiě.',
        '**huì – fèi**: âm h của 会 bật ra từ cuống họng, môi tròn. Đừng đọc thành "phuây".',
        '**我喜欢, 我可以, 我也**: 我 đứng trước thanh 3 nên đọc lên giọng **wó**. Pinyin vẫn ghi wǒ.',
        '**汉语 Hànyǔ** (4–3) khác **韩语 Hányǔ** (tiếng Hàn, 2–3). Đọc sai thanh đầu là thành ngôn ngữ khác.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Sở thích là chủ đề gần như lần thi nói nào cũng gặp. Đọc mẫu đối đáp dưới đây. Thí sinh trả lời đủ ba ý: **thích gì – khi nào, ở đâu – vì sao thấy hay**.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{喜欢|xǐhuan}{做|zuò}{什么|shénme}？', ro: 'Nǐ xǐhuan zuò shénme?', vi: 'Em thích làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{喜欢|xǐhuan}{听|tīng}{音乐|yīnyuè}，{也|yě}{喜欢|xǐhuan}{看|kàn}{电影|diànyǐng}。', ro: 'Wǒ xǐhuan tīng yīnyuè, yě xǐhuan kàn diànyǐng.', vi: 'Em thích nghe nhạc, cũng thích xem phim ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{最|zuì}{喜欢|xǐhuan}{什么|shénme}{电影|diànyǐng}？', ro: 'Nǐ zuì xǐhuan shénme diànyǐng?', vi: 'Em thích phim gì nhất?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{最|zuì}{喜欢|xǐhuan}{中国|Zhōngguó}{电影|diànyǐng}。{我|wǒ}{觉得|juéde}{中国|Zhōngguó}{电影|diànyǐng}{很|hěn}{有意思|yǒu yìsi}。', ro: 'Wǒ zuì xǐhuan Zhōngguó diànyǐng. Wǒ juéde Zhōngguó diànyǐng hěn yǒu yìsi.', vi: 'Em thích phim Trung Quốc nhất. Em thấy phim Trung Quốc thú vị ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{会|huì}{说|shuō}{什么|shénme}{外语|wàiyǔ}？', ro: 'Nǐ huì shuō shénme wàiyǔ?', vi: 'Em biết nói ngoại ngữ nào?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{会|huì}{说|shuō}{一点儿|yìdiǎnr}{英语|Yīngyǔ}{和|hé}{一点儿|yìdiǎnr}{汉语|Hànyǔ}。', ro: 'Wǒ huì shuō yìdiǎnr Yīngyǔ hé yìdiǎnr Hànyǔ.', vi: 'Em biết nói một chút tiếng Anh và một chút tiếng Trung ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{会|huì}{不|bu}{会|huì}{写|xiě}{汉字|Hànzì}？', ro: 'Nǐ huì bu huì xiě Hànzì?', vi: 'Em có biết viết chữ Hán không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{会|huì}，{我|wǒ}{会|huì}{写|xiě}{一百|yìbǎi}{个|ge}{汉字|Hànzì}。{我|wǒ}{每天|měi tiān}{都|dōu}{写|xiě}。', ro: 'Huì, wǒ huì xiě yìbǎi ge Hànzì. Wǒ měi tiān dōu xiě.', vi: 'Có ạ, em biết viết một trăm chữ Hán. Ngày nào em cũng viết.' },
        { who: 'Giám khảo', role: 'examiner', text: '{星期天|xīngqītiān}{你|nǐ}{能|néng}{来|lái}{学校|xuéxiào}{吗|ma}？', ro: 'Xīngqītiān nǐ néng lái xuéxiào ma?', vi: 'Chủ nhật em đến trường được không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{对不起|duìbuqǐ}，{老师|lǎoshī}，{星期天|xīngqītiān}{我|wǒ}{有|yǒu}{事|shì}，{不|bù}{能|néng}{来|lái}。', ro: 'Duìbuqǐ, lǎoshī, xīngqītiān wǒ yǒu shì, bù néng lái.', vi: 'Dạ em xin lỗi, Chủ nhật em có việc, không đến được ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về sở thích và khả năng',
      items: [
        'Hỏi 会不会 thì đáp **会 / 不会** trước, rồi thêm một câu. Đáp 是 là lạc.',
        'Đừng chỉ liệt kê. Sau "thích gì" thêm **lúc nào, ở đâu**: 我晚上在宿舍听音乐。 Wǒ wǎnshang zài sùshè tīng yīnyuè.',
        'Quên một từ giữa chừng? Nói 对不起，这个我不会说。 Duìbuqǐ, zhè ge wǒ bú huì shuō. rồi đi tiếp. Tốt hơn là im lặng.',
        'Không biết làm thì nói thẳng rồi thêm ý muốn học: 我不会，我很想学。 Wǒ bú huì, wǒ hěn xiǎng xué.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình**, rồi nghe lại xem 会 và 能 đã dùng đúng chưa. Sau đó thử nói liền 40 giây: **bạn thích gì → thích nhất gì → biết làm gì, không biết làm gì → biết nói ngoại ngữ nào → muốn học thêm gì**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{喜欢|xǐhuan}{做|zuò}{什么|shénme}？', ro: 'Nǐ xǐhuan zuò shénme?', vi: 'Bạn thích làm gì? → 我喜欢…，也喜欢…。' },
        { en: '{你|nǐ}{最|zuì}{喜欢|xǐhuan}{吃|chī}{什么|shénme}？', ro: 'Nǐ zuì xǐhuan chī shénme?', vi: 'Bạn thích ăn gì nhất? → 我最喜欢吃…。' },
        { en: '{你|nǐ}{会|huì}{说|shuō}{什么|shénme}{外语|wàiyǔ}？', ro: 'Nǐ huì shuō shénme wàiyǔ?', vi: 'Bạn biết nói ngoại ngữ nào? → 我会说（一点儿）…。' },
        { en: '{你|nǐ}{会|huì}{不|bu}{会|huì}{做饭|zuòfàn}？', ro: 'Nǐ huì bu huì zuòfàn?', vi: 'Bạn có biết nấu ăn không? → 会，我会做… / 不会，我想学。' },
        { en: '{你|nǐ}{明天|míngtiān}{能|néng}{不|bu}{能|néng}{去|qù}{看|kàn}{电影|diànyǐng}？', ro: 'Nǐ míngtiān néng bu néng qù kàn diànyǐng?', vi: 'Ngày mai bạn đi xem phim được không? → 能 / 不能，我有事。' },
      ],
    },
    {
      t: 'speak',
      id: 'b13-noi-ghi-am',
      part: '1',
      questions: ['你喜欢做什么？', '你最喜欢吃什么？', '你会说什么外语？', '你会不会做饭？', '你明天能不能去看电影？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b13-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 13 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 13: nói sở thích với 喜欢, chọn đúng 会, 能, 可以, 知道, hỏi bằng 怎么 + V, và đọc hiểu một đoạn kể về sở thích.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu hỏi có/không nhận cả hai kiểu: …吗 và A不A.',
        'Ô pinyin: gõ **có dấu** (xǐhuan) hoặc **dạng số** (xi3huan).',
        'Công thức cốt lõi: **(最) 喜欢 + N / V** · **会 + V** · **不能 + V** · **可以 + V + 吗** · **怎么 + V** · **用汉语怎么说**.',
        'Đạt ≥ 80% → sang Bài 14. Dưới 70% → ôn kỹ Ngữ pháp ② (ba chữ "biết") và ③ (会 hay 能).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b13-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '喜欢 + N/V · 会 + V · 能 / 可以 · 怎么 + V · 用汉语怎么说',
      items: [
        { q: 'Bạn thích làm gì?', answers: ['你喜欢做什么？', '您喜欢做什么？'], hint: '喜欢 · 做什么' },
        { q: 'Tôi thích nghe nhạc.', answers: ['我喜欢听音乐。', '我爱听音乐。'], hint: '喜欢 · 听音乐' },
        { q: 'Tôi thích xem phim Trung Quốc nhất.', answers: ['我最喜欢看中国电影。', '我最爱看中国电影。'], hint: '最 · 喜欢 · 看中国电影' },
        { q: 'Bạn biết nói tiếng Trung không?', answers: ['你会说汉语吗？', '你会不会说汉语？', '你会说中文吗？', '你会不会说中文？'], hint: '会 · 说 · 汉语' },
        { q: 'Tôi biết nói một chút tiếng Anh.', answers: ['我会说一点儿英语。', '我会说一点英语。'], hint: '会说 · 一点儿 · 英语' },
        { q: 'Anh ấy không biết lái xe.', answers: ['他不会开车。'], hint: '不会 · 开车' },
        { q: 'Ngày mai tôi có việc, không đi được.', answers: ['我明天有事，不能去。', '明天我有事，不能去。'], hint: '明天 · 有事 · 不能去' },
        { q: 'Tôi ngồi đây được không?', answers: ['我可以坐这儿吗？', '我能坐这儿吗？', '我可以坐在这儿吗？', '我可以坐这里吗？'], hint: '可以 · 坐 · 这儿' },
        { q: 'Chữ này đọc thế nào?', answers: ['这个字怎么读？'], hint: '这个字 · 怎么 · 读' },
        { q: 'Cái này nói bằng tiếng Trung thế nào?', answers: ['这个用汉语怎么说？', '这个用中文怎么说？', '这个汉语怎么说？', '这个中文怎么说？', '用汉语这个怎么说？'], hint: '用汉语 · 怎么说' },
        { q: 'Sở thích của cô ấy là hát.', answers: ['她的爱好是唱歌。'], hint: '爱好 · 是 · 唱歌' },
        { q: 'Bạn dạy tôi bơi được không?', answers: ['你能教我游泳吗？', '你能不能教我游泳？', '你可以教我游泳吗？'], hint: '能 · 教我 · 游泳' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b13-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '喜欢 xǐhuan · 爱好 àihào · 音乐 yīnyuè · 说 shuō',
      items: [
        { q: '喜欢 (thích)', answers: py('xǐhuan', 'xi3huan', 'xi3huan5', 'xǐ huan', 'xi3 huan', 'xi3 huan5'), hint: '3 + nhẹ' },
        { q: '会 (biết làm)', answers: py('huì', 'hui4'), hint: 'thanh 4' },
        { q: '能 (làm được)', answers: py('néng', 'neng2'), hint: 'thanh 2' },
        { q: '说 (nói)', answers: py('shuō', 'shuo1'), hint: 'thanh 1, uốn lưỡi' },
        { q: '写 (viết)', answers: py('xiě', 'xie3'), hint: 'thanh 3' },
        { q: '电影 (phim)', answers: py('diànyǐng', 'dian4ying3', 'diàn yǐng', 'dian4 ying3'), hint: '4 + 3' },
        { q: '爱好 (sở thích)', answers: py('àihào', 'ai4hao4', 'ài hào', 'ai4 hao4'), hint: '4 + 4: 好 đọc hào' },
        { q: '音乐 (âm nhạc)', answers: py('yīnyuè', 'yin1yue4', 'yīn yuè', 'yin1 yue4'), hint: '1 + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b13-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 我（　）他的手机号。 (BIẾT)', ['会', '能', '知道', '可以'], 2, 'Số điện thoại là thông tin → 知道. 会 cần một kỹ năng.'),
        m('Chọn từ đúng: 她会（　）越南菜。', ['说', '做', '写', '听'], 1, '做菜 = nấu món ăn. 说 đi với ngôn ngữ, 写 với chữ, 听 với nhạc.'),
        m('A: 你能来吗？ B: （　），我明天没有事。', ['能', '会', '是', '不能'], 0, 'Hỏi 能 đáp 能. Vế sau "mai tôi không có việc" cho biết là đến được.'),
        m('Bạn nghe cô giáo nói một chữ lạ, muốn biết cách viết. Bạn hỏi:', ['老师，这个字怎么读？', '老师，您喜欢写吗？', '老师，这个字怎么写？', '老师，您会写字吗？'], 2, 'Cách viết → 怎么写. 怎么读 hỏi cách đọc.'),
        m('Câu nào **sai**?', ['我知道说汉语。', '我会说汉语。', '我喜欢说汉语。', '我想说汉语。'], 0, 'Nói một thứ tiếng là kỹ năng → 会说.'),
        m('安娜会唱歌，不会打球。 Câu nào đúng với câu này?', ['Anna thích hát, không thích chơi bóng.', 'Anna được hát, không được chơi bóng.', 'Anna biết chơi bóng, không biết hát.', 'Anna biết hát, không biết chơi bóng.'], 3, '会 = biết, 不会 = không biết.'),
        m('"Tôi không thích uống cà phê lắm." Câu nào đúng?', ['我喜欢不太喝咖啡。', '我不太喜欢喝咖啡。', '我不喜欢太喝咖啡。', '我喝咖啡不太喜欢。'], 1, '不太 đứng ngay trước 喜欢.'),
        m('Hỏi 你会不会做饭？ Câu đáp nào hợp?', ['是，我做中国菜。', '会，我会做中国菜。', '能，我喜欢吃饭。', '有，我会吃中国菜。'], 1, 'Hỏi 会不会 đáp 会 hoặc 不会.'),
        m('他会开车，今天很累，（　）开车。', ['不会', '不是', '没有', '不能'], 3, 'Anh ấy biết lái; hôm nay mệt nên hoàn cảnh không cho phép → 不能.'),
        m('Từ nào **không** đi được với 看?', ['音乐', '电影', '电视', '书'], 0, 'Âm nhạc phải 听. 看电影, 看电视, 看书 đều đúng.'),
        m('"Tôi viết tên bằng chữ Hán." Câu nào đúng?', ['我写名字汉字用。', '我写用汉字名字。', '我用汉字写名字。', '我汉字用写名字。'], 2, '用 + công cụ (汉字) đứng trước động từ 写.'),
        m('Câu nào nghĩa là "Anh ấy không nói gì"?', ['他不会说汉语。', '他不听话。', '他不用电话。', '他不说话。'], 3, '说话 = nói năng. 不会说汉语 là không biết nói tiếng Trung; 不听话 là không vâng lời; 不用电话 là không dùng điện thoại.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b13-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Anh trai tôi thích đọc sách ở nhà.', chips: ['{我|wǒ}', '{哥哥|gēge}', '{喜欢|xǐhuan}', '{在|zài}', '{家|jiā}', '{看|kàn}', '{书|shū}', '{会|huì}'], answer: ['{我|wǒ}', '{哥哥|gēge}', '{喜欢|xǐhuan}', '{在|zài}', '{家|jiā}', '{看|kàn}', '{书|shū}'], ro: 'Wǒ gēge xǐhuan zài jiā kàn shū.' },
        { vi: 'Tôi không thích nấu ăn lắm.', chips: ['{我|wǒ}', '{不|bú}', '{太|tài}', '{喜欢|xǐhuan}', '{做饭|zuòfàn}', '{很|hěn}'], answer: ['{我|wǒ}', '{不|bú}', '{太|tài}', '{喜欢|xǐhuan}', '{做饭|zuòfàn}'], ro: 'Wǒ bú tài xǐhuan zuòfàn.' },
        { vi: 'Mẹ tôi biết nói tiếng Anh.', chips: ['{我|wǒ}', '{妈妈|māma}', '{会|huì}', '{说|shuō}', '{英语|Yīngyǔ}', '{知道|zhīdào}'], answer: ['{我|wǒ}', '{妈妈|māma}', '{会|huì}', '{说|shuō}', '{英语|Yīngyǔ}'], ro: 'Wǒ māma huì shuō Yīngyǔ.' },
        { vi: 'Hôm nay cô ấy mệt, không chạy bộ được.', chips: ['{她|tā}', '{今天|jīntiān}', '{很|hěn}', '{累|lèi}', '{不|bù}', '{能|néng}', '{跑步|pǎobù}', '{会|huì}'], answer: ['{她|tā}', '{今天|jīntiān}', '{很|hěn}', '{累|lèi}', '{不|bù}', '{能|néng}', '{跑步|pǎobù}'], alt: [['{今天|jīntiān}', '{她|tā}', '{很|hěn}', '{累|lèi}', '{不|bù}', '{能|néng}', '{跑步|pǎobù}']], ro: 'Tā jīntiān hěn lèi, bù néng pǎobù.' },
        { vi: 'Tôi dùng điện thoại của bạn được không?', chips: ['{我|wǒ}', '{可以|kěyǐ}', '{用|yòng}', '{你|nǐ}', '{的|de}', '{手机|shǒujī}', '{吗|ma}', '{会|huì}'], answer: ['{我|wǒ}', '{可以|kěyǐ}', '{用|yòng}', '{你|nǐ}', '{的|de}', '{手机|shǒujī}', '{吗|ma}'], ro: 'Wǒ kěyǐ yòng nǐ de shǒujī ma?' },
        { vi: 'Tên bạn viết thế nào?', chips: ['{你|nǐ}', '{的|de}', '{名字|míngzi}', '{怎么|zěnme}', '{写|xiě}', '{什么|shénme}'], answer: ['{你|nǐ}', '{的|de}', '{名字|míngzi}', '{怎么|zěnme}', '{写|xiě}'], ro: 'Nǐ de míngzi zěnme xiě?' },
        { vi: 'Bạn có thích hát không?', chips: ['{你|nǐ}', '{喜欢|xǐhuan}', '{不|bu}', '{喜欢|xǐhuan}', '{唱歌|chànggē}', '{吗|ma}'], answer: ['{你|nǐ}', '{喜欢|xǐhuan}', '{不|bu}', '{喜欢|xǐhuan}', '{唱歌|chànggē}'], ro: 'Nǐ xǐhuan bu xǐhuan chànggē?' },
        { vi: 'Tôi biết nói, không biết viết.', chips: ['{我|wǒ}', '{会|huì}', '{说|shuō}', '{不|bú}', '{会|huì}', '{写|xiě}', '{能|néng}'], answer: ['{我|wǒ}', '{会|huì}', '{说|shuō}', '{不|bú}', '{会|huì}', '{写|xiě}'], alt: [['{我|wǒ}', '{不|bú}', '{会|huì}', '{写|xiě}', '{会|huì}', '{说|shuō}']], ro: 'Wǒ huì shuō, bú huì xiě.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b13-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '会 / 知道 / 能 · mức độ trước 喜欢 · 怎么 trước động từ',
      items: [
        { q: '~~我知道游泳。~~ (Tôi biết bơi.)', answers: ['我会游泳。'], hint: 'Kỹ năng' },
        { q: '~~我喜欢音乐很。~~ (Tôi rất thích âm nhạc.)', answers: ['我很喜欢音乐。'], hint: 'Vị trí của 很' },
        { q: '~~这个字读怎么？~~ (Chữ này đọc thế nào?)', answers: ['这个字怎么读？'], hint: '怎么 đứng trước động từ' },
        { q: '~~我会说汉语一点儿。~~ (Tôi biết nói một chút tiếng Trung.)', answers: ['我会说一点儿汉语。'], hint: '一点儿 đứng trước danh từ' },
        { q: '~~我去不能。~~ (Tôi không đi được.)', answers: ['我不能去。'], hint: '不能 đứng trước động từ' },
        { q: '~~你会不会做饭吗？~~ (Bạn có biết nấu ăn không?)', answers: ['你会不会做饭？', '你会做饭吗？'], hint: 'Hai cách hỏi, chỉ chọn một' },
        { q: '~~我手机用学汉语。~~ (Tôi học tiếng Trung bằng điện thoại.)', answers: ['我用手机学汉语。', '我用手机学习汉语。'], hint: '用 + công cụ + động từ' },
        { q: '~~她会说话英语。~~ (Cô ấy biết nói tiếng Anh.)', answers: ['她会说英语。'], hint: '说话 đã có 话' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Chủ nhật ở phòng Lan và Anna',
      intro: 'Anna viết về ngày Chủ nhật của cả nhóm. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{今天|jīntiān}{是|shì}{星期天|xīngqītiān}，{我们|wǒmen}{都|dōu}{没有|méiyǒu}{课|kè}。{我|wǒ}{会|huì}{做饭|zuòfàn}，{我|wǒ}{想|xiǎng}{做|zuò}{俄罗斯|Éluósī}{菜|cài}。{兰兰|Lánlan}{不|bú}{太|tài}{喜欢|xǐhuan}{做饭|zuòfàn}，{她|tā}{去|qù}{买|mǎi}{菜|cài}。{大伟|Dàwěi}{和|hé}{王明|Wáng Míng}{十一|shíyī}{点|diǎn}{半|bàn}{来|lái}{我们|wǒmen}{宿舍|sùshè}{吃饭|chīfàn}。' },
        { label: 'B', text: '{大伟|Dàwěi}{很|hěn}{喜欢|xǐhuan}{吃|chī}{俄罗斯|Éluósī}{菜|cài}。{他|tā}{问|wèn}{我|wǒ}：“{这|zhè}{个|ge}{菜|cài}{用|yòng}{俄语|Éyǔ}{怎么|zěnme}{说|shuō}？”{我|wǒ}{教|jiāo}{他|tā}{说|shuō}，{他|tā}{说|shuō}{俄语|Éyǔ}{很|hěn}{慢|màn}，{我们|wǒmen}{都|dōu}{觉得|juéde}{很|hěn}{有意思|yǒu yìsi}。' },
        { label: 'C', text: '{下午|xiàwǔ}{王明|Wáng Míng}{教|jiāo}{兰兰|Lánlan}{游泳|yóuyǒng}。{兰兰|Lánlan}{会|huì}{骑|qí}{自行车|zìxíngchē}，{不|bú}{会|huì}{游泳|yóuyǒng}。{大伟|Dàwěi}{去|qù}{打球|dǎqiú}。{我|wǒ}{很|hěn}{累|lèi}，{不|bù}{能|néng}{去|qù}{打球|dǎqiú}，{我|wǒ}{在|zài}{宿舍|sùshè}{听|tīng}{音乐|yīnyuè}。{我|wǒ}{最|zuì}{喜欢|xǐhuan}{星期天|xīngqītiān}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b13-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('谁会做俄罗斯菜？', ['兰兰', '大伟', '安娜'], 2, 'Đoạn A: 我会做饭，我想做俄罗斯菜. "我" là Anna, người viết.'),
        m('兰兰上午做什么？', ['去买菜', '做饭', '去游泳'], 0, 'Đoạn A: 兰兰不太喜欢做饭，她去买菜. Bơi là buổi chiều.'),
        m('大伟问安娜什么？', ['这个菜怎么做，贵不贵', '这个菜用俄语怎么说', '这个字用汉语怎么读'], 1, 'Đoạn B: 这个菜用俄语怎么说？'),
        m('安娜下午去打球吗？', ['不去，她很累', '去，她很喜欢打球', '不去，她有课'], 0, 'Đoạn C: 我很累，不能去打球.'),
        m('Câu nào **đúng** với bài đọc?', ['Lan và Vương Minh đi chơi bóng.', 'Đại Vĩ nói tiếng Nga rất nhanh.', 'Lan biết đi xe đạp, chưa biết bơi.'], 2, 'Đoạn C: 兰兰会骑自行车，不会游泳. Người đi chơi bóng là Đại Vĩ; đoạn B nói anh ấy nói tiếng Nga chậm.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 13',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 13', 'Sang Bài 14 (thời tiết). Gọi 📞 CuongMini kể sở thích của bạn trong 40 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Ba chữ biết" và bảng "Một người, hai câu khác nhau".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② (会 / 知道 / 认识) và ③ (会 hay 能), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_13: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
