/**
 * Bài 16 — HSK 1 · 他在做什么呢: 在/正在 + V + 呢, 没在/不是在, ba việc của 在, V + 一下儿/一会儿, 为什么/因为 (khoá CH).
 *
 * Phạm vi: từ Bài 1–15 + 在 (đang), 正在, 干, 等, 站, 笑, 开, 关, 跑, 手, 男, 女, 男孩儿, 女孩儿, 这边, 那边, 门口, 一下儿, 一会儿.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 哭, 画, 画儿, 洗澡, 跳舞, 聊天儿, 开会, 游戏, 客人, 为什么, 因为.
 * Chưa dùng 着, 打电话, 一起, 吧 (Bài 17), 所以, 可是 / 但是 (Bài 20).
 *
 * Quy ước pinyin như Bài 0–15. 一下儿 yíxiàr, 一会儿 yíhuìr theo từ điển (khẩu ngữ hay nghe yìhuǐr); 为什么 wèi shénme.
 *
 * Nhân vật như Bài 15. Sự thật mới chốt ở Bài 16: ông bà nội của Lan sống ở nhà riêng; em gái Lan thích vẽ; Lan biết vẽ.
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
  id: 'b16-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 他在做什么呢 — Đang làm gì, đợi ai, vì sao chưa đến',
  goal: 'Hỏi và nói ai đang làm gì ngay lúc này, tả người trong ảnh, bảo người khác đợi một chút và hỏi vì sao.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 16 học gì',
      items: [
        'Đang làm gì: **他在做什么呢？ Tā zài zuò shénme ne?** → **他在睡觉呢。 Tā zài shuìjiào ne.** Chữ **在** đứng ngay trước động từ.',
        'Nhấn "đúng lúc này đang": **我正在吃饭。 Wǒ zhèngzài chīfàn.**',
        'Không phải đang làm: **我没在睡觉。 Wǒ méi zài shuìjiào.** · **他不是在学习，他在玩儿游戏。 Tā bú shì zài xuéxí, tā zài wánr yóuxì.**',
        'Làm một chút, đợi một lát: **等一下儿！ Děng yíxiàr!** · **你坐一会儿。 Nǐ zuò yíhuìr.**',
        'Vì sao: **你为什么笑？ Nǐ wèi shénme xiào?** → **因为很有意思。 Yīnwèi hěn yǒu yìsi.**',
      ],
    },
    { t: 'h', text: 'Học xong Bài 16 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Đi tìm bạn trong ký túc xá', 'Hỏi bạn đang làm gì, nói đang bận việc gì', '大伟在做什么呢？'],
        ['2. Xem ảnh gia đình', 'Tả từng người trong ảnh đang làm gì', '我奶奶在做饭呢。'],
        ['3. Đợi bạn ở quán ăn', 'Nói đang đợi ai, bảo đợi một lát, hỏi vì sao', '请等一下儿。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Gặp chữ **在**, nhìn ngay chữ đứng sau nó. Sau 在 là **nơi chốn** thì nghĩa là "ở". Sau 在 là **động từ** thì nghĩa là "đang".',
    },
    { t: 'h', text: 'Tình huống 1 — Đại Vĩ đang làm gì thế?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tám giờ tối ở ký túc xá. Vương Minh sang tìm Đại Vĩ để học tiếng Anh. Cậu gặp Lan ở cửa.',
    },
    {
      t: 'dialogue',
      title: '大伟在做什么呢？— Đại Vĩ đang làm gì?',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{兰兰|Lánlan}，{你|nǐ}{看见|kànjiàn}{大伟|Dàwěi}{了|le}{吗|ma}？{他|tā}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Lánlan, nǐ kànjiàn Dàwěi le ma? Tā zài zuò shénme ne?', vi: 'Lan ơi, bạn có thấy Đại Vĩ không? Cậu ấy đang làm gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{他|tā}{在|zài}{房间|fángjiān}{里|li}。{他|tā}{在|zài}{睡觉|shuìjiào}{呢|ne}。', ro: 'Tā zài fángjiān li. Tā zài shuìjiào ne.', vi: 'Cậu ấy ở trong phòng. Đang ngủ.' },
        { who: '王明 Vương Minh', role: 'b', text: '{睡觉|shuìjiào}？{现在|xiànzài}{八|bā}{点|diǎn}！{你|nǐ}{听|tīng}，{他|tā}{在|zài}{唱歌|chànggē}{呢|ne}！', ro: 'Shuìjiào? Xiànzài bā diǎn! Nǐ tīng, tā zài chànggē ne!', vi: 'Ngủ á? Bây giờ mới tám giờ! Bạn nghe kìa, cậu ấy đang hát đấy!' },
        { who: '兰兰 Lan', role: 'a', text: '{真的|zhēn de}！{他|tā}{没|méi}{在|zài}{睡觉|shuìjiào}。', ro: 'Zhēn de! Tā méi zài shuìjiào.', vi: 'Thật này! Cậu ấy không ngủ.' },
        { who: '王明 Vương Minh', role: 'b', text: '{大伟|Dàwěi}，{你|nǐ}{在|zài}{干|gàn}{什么|shénme}{呢|ne}？', ro: 'Dàwěi, nǐ zài gàn shénme ne?', vi: 'Đại Vĩ, bạn đang làm gì đấy?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{正在|zhèngzài}{洗澡|xǐzǎo}！{你|nǐ}{等|děng}{一下儿|yíxiàr}！', ro: 'Wǒ zhèngzài xǐzǎo! Nǐ děng yíxiàr!', vi: 'Mình đang tắm! Bạn đợi một chút!' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}，{我|wǒ}{在|zài}{门口|ménkǒu}{等|děng}{你|nǐ}。{兰兰|Lánlan}，{你|nǐ}{现在|xiànzài}{忙|máng}{不|bu}{忙|máng}？', ro: 'Hǎo, wǒ zài ménkǒu děng nǐ. Lánlan, nǐ xiànzài máng bu máng?', vi: 'Được, mình đợi bạn ở cửa. Lan, bây giờ bạn có bận không?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{正在|zhèngzài}{写|xiě}{作业|zuòyè}{呢|ne}。{你们|nǐmen}{学|xué}{英语|Yīngyǔ}，{我|wǒ}{学|xué}{汉语|Hànyǔ}！', ro: 'Wǒ zhèngzài xiě zuòyè ne. Nǐmen xué Yīngyǔ, wǒ xué Hànyǔ!', vi: 'Mình đang làm bài tập. Các bạn học tiếng Anh, mình học tiếng Trung!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**他在房间里 tā zài fángjiān li**: 在 + nơi chốn = ở. **他在睡觉呢 tā zài shuìjiào ne**: 在 + động từ = đang.',
        '**呢** ở cuối câu đi với việc đang diễn ra, làm giọng nói mềm và sống động. Bỏ đi câu vẫn đúng.',
        '**没在睡觉 méi zài shuìjiào** = không (phải đang) ngủ. Phủ định việc đang diễn ra dùng **没在**.',
        '**干什么 gàn shénme** = 做 什么, thân mật hơn. Với người lớn tuổi nên dùng 做什么.',
        '**正在洗澡 zhèngzài xǐzǎo** = đúng lúc này đang tắm. 正在 nhấn mạnh hơn 在.',
        '**在门口等你 zài ménkǒu děng nǐ**: 在 + nơi + động từ (Bài 10), nghĩa là "đợi ở cửa".',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{他|tā}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Tā zài zuò shénme ne?', vi: 'Anh ấy đang làm gì?' },
        { en: '{他|tā}{在|zài}{睡觉|shuìjiào}{呢|ne}。', ro: 'Tā zài shuìjiào ne.', vi: 'Anh ấy đang ngủ.' },
        { en: '{我|wǒ}{正在|zhèngzài}{写|xiě}{作业|zuòyè}。', ro: 'Wǒ zhèngzài xiě zuòyè.', vi: 'Tôi đang làm bài tập.' },
        { en: '{他|tā}{没|méi}{在|zài}{睡觉|shuìjiào}。', ro: 'Tā méi zài shuìjiào.', vi: 'Anh ấy không ngủ.' },
        { en: '{你|nǐ}{等|děng}{一下儿|yíxiàr}！', ro: 'Nǐ děng yíxiàr!', vi: 'Bạn đợi một chút!' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Tấm ảnh nhà ông bà' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mẹ Lan vừa gửi ảnh chụp cả nhà ở nhà ông bà. Lan khoe với Anna. Ảnh có nhiều người, mỗi người một việc.',
    },
    {
      t: 'dialogue',
      title: '这个女孩儿是谁？— Cô bé này là ai?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{安娜|Ānnà}，{你|nǐ}{看|kàn}，{这|zhè}{是|shì}{我|wǒ}{爷爷|yéye}{奶奶|nǎinai}{家|jiā}{的|de}{照片|zhàopiàn}。', ro: 'Ānnà, nǐ kàn, zhè shì wǒ yéye nǎinai jiā de zhàopiàn.', vi: 'Anna, bạn xem này, ảnh ở nhà ông bà mình.' },
        { who: '安娜 Anna', role: 'c', text: '{真|zhēn}{好看|hǎokàn}！{这|zhè}{个|ge}{女孩儿|nǚháir}{是|shì}{谁|shéi}？{她|tā}{在|zài}{画|huà}{画儿|huàr}{呢|ne}。', ro: 'Zhēn hǎokàn! Zhè ge nǚháir shì shéi? Tā zài huà huàr ne.', vi: 'Đẹp quá! Cô bé này là ai? Cô bé đang vẽ tranh.' },
        { who: '兰兰 Lan', role: 'a', text: '{她|tā}{是|shì}{我|wǒ}{妹妹|mèimei}，{她|tā}{很|hěn}{喜欢|xǐhuan}{画|huà}{画儿|huàr}。', ro: 'Tā shì wǒ mèimei, tā hěn xǐhuan huà huàr.', vi: 'Em gái mình đấy, nó rất thích vẽ.' },
        { who: '安娜 Anna', role: 'c', text: '{那边|nàbiān}{的|de}{男|nán}{的|de}{是|shì}{谁|shéi}？{他|tā}{在|zài}{笑|xiào}{呢|ne}。', ro: 'Nàbiān de nán de shì shéi? Tā zài xiào ne.', vi: 'Người đàn ông đằng kia là ai? Anh ấy đang cười.' },
        { who: '兰兰 Lan', role: 'a', text: '{是|shì}{我|wǒ}{哥哥|gēge}。{他|tā}{在|zài}{和|hé}{爷爷|yéye}{聊天儿|liáotiānr}{呢|ne}。', ro: 'Shì wǒ gēge. Tā zài hé yéye liáotiānr ne.', vi: 'Anh trai mình. Anh đang nói chuyện với ông.' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{奶奶|nǎinai}{呢|ne}？{她|tā}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ nǎinai ne? Tā zài nǎr?', vi: 'Còn bà bạn? Bà ở đâu?' },
        { who: '兰兰 Lan', role: 'a', text: '{奶奶|nǎinai}{在|zài}{这边|zhèbiān}，{她|tā}{在|zài}{做饭|zuòfàn}{呢|ne}。{妈妈|māma}{在|zài}{帮|bāng}{她|tā}。', ro: 'Nǎinai zài zhèbiān, tā zài zuòfàn ne. Māma zài bāng tā.', vi: 'Bà ở bên này, bà đang nấu cơm. Mẹ đang giúp bà.' },
        { who: '安娜 Anna', role: 'c', text: '{你|nǐ}{爸爸|bàba}{为什么|wèi shénme}{不|bú}{在|zài}{照片|zhàopiàn}{里|li}？', ro: 'Nǐ bàba wèi shénme bú zài zhàopiàn li?', vi: 'Sao bố bạn không có trong ảnh?' },
        { who: '兰兰 Lan', role: 'a', text: '{因为|yīnwèi}{他|tā}{在|zài}{医院|yīyuàn}{上班|shàngbān}{呢|ne}！', ro: 'Yīnwèi tā zài yīyuàn shàngbān ne!', vi: 'Vì bố đang đi làm ở bệnh viện!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**画画儿 huà huàr** = vẽ tranh. Chữ 画 đầu là động từ (vẽ), 画儿 sau là danh từ (bức tranh).',
        '**男的 nán de** = người đàn ông, người nam. **女的 nǚ de** = người phụ nữ. Nói gọn, hay dùng khi chưa biết tên.',
        '**在和爷爷聊天儿 zài hé yéye liáotiānr**: 和 + người đứng trước động từ. 在 đứng trước cả cụm.',
        '**妈妈在帮她 māma zài bāng tā** = mẹ đang giúp bà.',
        '**为什么…？ — 因为… Wèi shénme…? — Yīnwèi…** = vì sao…? — vì…. 为什么 đứng trước động từ.',
        '**在医院上班呢 zài yīyuàn shàngbān ne** = đang làm việc ở bệnh viện. Có 在 + nơi chốn rồi thì không thêm chữ 在 thứ hai.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{她|tā}{在|zài}{画|huà}{画儿|huàr}{呢|ne}。', ro: 'Tā zài huà huàr ne.', vi: 'Cô ấy đang vẽ tranh.' },
        { en: '{那边|nàbiān}{的|de}{男|nán}{的|de}{是|shì}{谁|shéi}？', ro: 'Nàbiān de nán de shì shéi?', vi: 'Người đàn ông đằng kia là ai?' },
        { en: '{他|tā}{在|zài}{和|hé}{爷爷|yéye}{聊天儿|liáotiānr}。', ro: 'Tā zài hé yéye liáotiānr.', vi: 'Anh ấy đang nói chuyện với ông.' },
        { en: '{你|nǐ}{为什么|wèi shénme}{笑|xiào}？', ro: 'Nǐ wèi shénme xiào?', vi: 'Sao bạn cười?' },
        { en: '{因为|yīnwèi}{他|tā}{在|zài}{上班|shàngbān}{呢|ne}。', ro: 'Yīnwèi tā zài shàngbān ne.', vi: 'Vì anh ấy đang đi làm.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Đợi bạn ở quán ăn' },
    {
      t: 'p',
      text: '**Bối cảnh.** Trưa thứ Bảy, quán đông khách. Lan hẹn Anna ăn trưa nhưng đợi mãi chưa thấy. Bà chủ bước tới hỏi.',
    },
    {
      t: 'dialogue',
      title: '请等一下儿 — Xin đợi một chút',
      lines: [
        { who: '老板 Bà chủ quầy', role: 'c', text: '{兰兰|Lánlan}，{你|nǐ}{在|zài}{等|děng}{谁|shéi}{呢|ne}？', ro: 'Lánlan, nǐ zài děng shéi ne?', vi: 'Lan, cháu đang đợi ai thế?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{在|zài}{等|děng}{安娜|Ānnà}。{她|tā}{还|hái}{没|méi}{来|lái}{呢|ne}。', ro: 'Wǒ zài děng Ānnà. Tā hái méi lái ne.', vi: 'Cháu đang đợi Anna. Bạn ấy vẫn chưa đến ạ.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{外边|wàibian}{正在|zhèngzài}{下雪|xià xuě}，{路上|lùshang}{车|chē}{很|hěn}{慢|màn}。{你|nǐ}{先|xiān}{坐|zuò}{一会儿|yíhuìr}，{喝|hē}{一|yì}{杯|bēi}{热|rè}{茶|chá}。', ro: 'Wàibian zhèngzài xià xuě, lùshang chē hěn màn. Nǐ xiān zuò yíhuìr, hē yì bēi rè chá.', vi: 'Ngoài trời đang có tuyết, xe trên đường đi chậm. Cháu ngồi một lát đã, uống cốc trà nóng.' },
        { who: '兰兰 Lan', role: 'a', text: '{谢谢|xièxie}{老板|lǎobǎn}。{今天|jīntiān}{客人|kèrén}{真|zhēn}{多|duō}！', ro: 'Xièxie lǎobǎn. Jīntiān kèrén zhēn duō!', vi: 'Cháu cảm ơn bác. Hôm nay đông khách thật!' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{对|duì}，{我|wǒ}{先生|xiānsheng}{在|zài}{里边|lǐbian}{做|zuò}{菜|cài}{呢|ne}。{你|nǐ}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Duì, wǒ xiānsheng zài lǐbian zuò cài ne. Nǐ xiǎng chī shénme?', vi: 'Ừ, chồng bác đang nấu ở trong kia. Cháu muốn ăn gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{请|qǐng}{等|děng}{一下儿|yíxiàr}，{安娜|Ānnà}{来|lái}{了|le}！{安娜|Ānnà}，{这边|zhèbiān}！', ro: 'Qǐng děng yíxiàr, Ānnà lái le! Ānnà, zhèbiān!', vi: 'Bác đợi một chút ạ, Anna đến rồi! Anna, bên này!' },
        { who: '安娜 Anna', role: 'c', text: '{对不起|duìbuqǐ}，{我|wǒ}{来|lái}{晚|wǎn}{了|le}！{因为|yīnwèi}{下雪|xià xuě}，{我|wǒ}{走路|zǒulù}{很|hěn}{慢|màn}！', ro: 'Duìbuqǐ, wǒ lái wǎn le! Yīnwèi xià xuě, wǒ zǒulù hěn màn!', vi: 'Xin lỗi, mình đến muộn! Vì có tuyết nên mình đi bộ chậm!' },
        { who: '兰兰 Lan', role: 'a', text: '{没关系|méi guānxi}，{你|nǐ}{看|kàn}，{你|nǐ}{的|de}{手|shǒu}{很|hěn}{冷|lěng}！{来|lái}，{喝|hē}{茶|chá}！', ro: 'Méi guānxi, nǐ kàn, nǐ de shǒu hěn lěng! Lái, hē chá!', vi: 'Không sao, xem này, tay bạn lạnh ngắt! Nào, uống trà đi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**你在等谁呢？ Nǐ zài děng shéi ne?** = bạn đang đợi ai. Từ để hỏi 谁 đứng đúng chỗ của câu trả lời.',
        '**外边正在下雪 wàibian zhèngzài xià xuě** = ngoài trời đang có tuyết. Thời tiết cũng dùng 在 / 正在.',
        '**坐一会儿 zuò yíhuìr** = ngồi một lát (một quãng thời gian ngắn). **等一下儿 děng yíxiàr** = đợi một chút (lời nhờ nhẹ nhàng).',
        '**安娜来了！ Ānnà lái le!** = Anna đến rồi! 了 báo việc vừa xảy ra (Bài 15).',
        '**我来晚了 wǒ lái wǎn le** = mình đến muộn. Học thuộc cả câu, dùng ngay khi trễ hẹn.',
        '**这边！ Zhèbiān!** gọi bạn: bên này!',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{在|zài}{等|děng}{谁|shéi}？', ro: 'Nǐ zài děng shéi?', vi: 'Bạn đang đợi ai?' },
        { en: '{外边|wàibian}{正在|zhèngzài}{下雪|xià xuě}。', ro: 'Wàibian zhèngzài xià xuě.', vi: 'Ngoài trời đang có tuyết.' },
        { en: '{你|nǐ}{先|xiān}{坐|zuò}{一会儿|yíhuìr}。', ro: 'Nǐ xiān zuò yíhuìr.', vi: 'Bạn ngồi một lát đã.' },
        { en: '{请|qǐng}{等|děng}{一下儿|yíxiàr}。', ro: 'Qǐng děng yíxiàr.', vi: 'Xin đợi một chút.' },
        { en: '{对不起|duìbuqǐ}，{我|wǒ}{来|lái}{晚|wǎn}{了|le}。', ro: 'Duìbuqǐ, wǒ lái wǎn le.', vi: 'Xin lỗi, tôi đến muộn.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: 你在干什么呢？ và chuyện đợi nhau' },
    {
      t: 'p',
      text: 'Bạn bè Trung Quốc nhắn tin cho nhau thường mở đầu bằng 你在干什么呢？ Nǐ zài gàn shénme ne? (Đang làm gì đấy?). Câu này có khi chỉ để bắt chuyện, chưa chắc đã muốn biết bạn làm gì. Đáp ngắn là được: 我在看电影呢，你呢？ Wǒ zài kàn diànyǐng ne, nǐ ne?',
    },
    {
      t: 'p',
      text: 'Hẹn gặp mà đến muộn, câu lịch sự là 对不起，我来晚了。 Duìbuqǐ, wǒ lái wǎn le. Người đợi thường đáp 没关系，我也刚到。 Méi guānxi, wǒ yě gāng dào. (Không sao, mình cũng vừa đến), dù có khi đã ngồi đợi cả buổi. Câu đáp ấy là để bạn đỡ ngại.',
    },
    {
      t: 'table',
      caption: 'Lúc này mọi người đang làm gì',
      head: ['Ai', 'Đang làm gì', 'Câu tiếng Trung'],
      rows: [
        ['Đại Vĩ', 'đang tắm', '大伟在洗澡呢。 Dàwěi zài xǐzǎo ne.'],
        ['Lan', 'đang làm bài tập', '兰兰在写作业呢。 Lánlan zài xiě zuòyè ne.'],
        ['Em gái Lan', 'đang vẽ tranh', '兰兰的妹妹在画画儿呢。 Lánlan de mèimei zài huà huàr ne.'],
        ['Anh trai Lan', 'đang nói chuyện với ông', '她哥哥在和爷爷聊天儿呢。 Tā gēge zài hé yéye liáotiānr ne.'],
        ['Chồng bà chủ', 'đang nấu món ăn', '老板的先生在做菜呢。 Lǎobǎn de xiānsheng zài zuò cài ne.'],
      ],
    },
    {
      t: 'note',
      title: 'Nói chuyện "đang" nên biết',
      items: [
        'Gõ cửa phòng ai, thấy họ đang bận: 对不起，你在忙吗？ Duìbuqǐ, nǐ zài máng ma? Người kia đáp 没在忙，请进！ Méi zài máng, qǐng jìn!',
        'Muốn người khác chờ: **请等一下儿**. Nói nhanh với bạn: 等一下儿！ Děng yíxiàr!',
        'Đừng dùng 在 cho việc bạn thường làm. "Tôi học đại học" là 我上大学 wǒ shang dàxué, còn 我在上课呢 wǒ zài shàngkè ne là "tôi đang ngồi trong lớp".',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b16-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 16 — 30 từ mới + 8 từ ôn: đang làm gì, ai, ở đâu, vì sao',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để tả việc đang diễn ra và người trong tranh ảnh.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**在** có mặt từ Bài 10, hôm nay nhận thêm việc mới: đứng trước động từ, nghĩa là "**đang**".',
        '**Cặp trái nghĩa**: 笑 cười – 哭 khóc · 开 mở – 关 đóng · 男 nam – 女 nữ · 这边 – 那边.',
        '**一下儿 yíxiàr** và **一会儿 yíhuìr**: chữ 一 đọc **yí** vì chữ sau là thanh 4. Khẩu ngữ hay nghe 一会儿 thành **yìhuǐr**.',
        'Âm Hán Việt giúp nhớ: 男 NAM · 女 NỮ · 手 THỦ · 画 HOẠ · 开会 KHAI HỘI · 客人 KHÁCH NHÂN · 因为 NHÂN VỊ · 笑 TIẾU.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Đang, và các việc hay "đang làm" (11 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{在|zài}', pos: 'phó từ', ipa: 'zài', vi: 'đang (trước động từ)', ex: '{妹妹|mèimei}{在|zài}{看|kàn}{电视|diànshì}。', exRo: 'Mèimei zài kàn diànshì.', exVi: 'Em gái đang xem ti vi.', more: 'Hán Việt: TẠI. Khác 在 "ở" (Bài 10) ở chữ đứng sau.' },
        { w: '{正在|zhèngzài}', pos: 'phó từ', ipa: 'zhèngzài', vi: 'đang, đúng lúc đang', ex: '{老师|lǎoshī}{正在|zhèngzài}{上课|shàngkè}。', exRo: 'Lǎoshī zhèngzài shàngkè.', exVi: 'Cô giáo đang lên lớp.', more: '正 CHÍNH (đúng lúc) + 在. Nhấn hơn 在.' },
        { w: '{干|gàn}', pos: 'động từ', ipa: 'gàn', vi: 'làm (thân mật)', ex: '{你|nǐ}{在|zài}{干|gàn}{什么|shénme}{呢|ne}？', exRo: 'Nǐ zài gàn shénme ne?', exVi: 'Bạn đang làm gì đấy?', more: 'Đọc gàn, thanh 4. Đọc gān (thanh 1) là nghĩa khác: khô.' },
        { w: '{等|děng}', pos: 'động từ', ipa: 'děng', vi: 'đợi', ex: '{我|wǒ}{在|zài}{车站|chēzhàn}{等|děng}{你|nǐ}。', exRo: 'Wǒ zài chēzhàn děng nǐ.', exVi: 'Tôi đợi bạn ở bến xe.', more: 'Hán Việt: ĐẲNG. 等 + người, không cần từ nối.' },
        { w: '{站|zhàn}', pos: 'động từ', ipa: 'zhàn', vi: 'đứng', ex: '{他|tā}{站|zhàn}{在|zài}{门口|ménkǒu}。', exRo: 'Tā zhàn zài ménkǒu.', exVi: 'Anh ấy đứng ở cửa.', more: 'Hán Việt: TRẠM. Cũng là chữ "bến, ga" trong 车站. 站 cho phép 在 + nơi đứng sau, như 住.' },
        { w: '{跑|pǎo}', pos: 'động từ', ipa: 'pǎo', vi: 'chạy', ex: '{孩子|háizi}{在|zài}{外边|wàibian}{跑|pǎo}。', exRo: 'Háizi zài wàibian pǎo.', exVi: 'Bọn trẻ đang chạy ngoài kia.', more: 'Có trong 跑步 (Bài 13).' },
        { w: '{洗澡|xǐzǎo}', pos: 'động từ', ipa: 'xǐzǎo', vi: 'tắm (từ mở rộng)', ex: '{我|wǒ}{晚上|wǎnshang}{九|jiǔ}{点|diǎn}{洗澡|xǐzǎo}。', exRo: 'Wǒ wǎnshang jiǔ diǎn xǐzǎo.', exVi: 'Tối chín giờ tôi tắm.', more: '洗 (rửa) + 澡. Tách được như 睡觉.' },
        { w: '{跳舞|tiàowǔ}', pos: 'động từ', ipa: 'tiàowǔ', vi: 'nhảy, múa (từ mở rộng)', ex: '{她|tā}{会|huì}{唱歌|chànggē}，{也|yě}{会|huì}{跳舞|tiàowǔ}。', exRo: 'Tā huì chànggē, yě huì tiàowǔ.', exVi: 'Cô ấy biết hát, cũng biết nhảy.', more: '跳 (nhảy) + 舞 VŨ (múa).' },
        { w: '{聊天儿|liáotiānr}', pos: 'động từ', ipa: 'liáotiānr', vi: 'nói chuyện, tán gẫu (từ mở rộng)', ex: '{他们|tāmen}{在|zài}{聊天儿|liáotiānr}。', exRo: 'Tāmen zài liáotiānr.', exVi: 'Họ đang nói chuyện.', more: 'Nói chuyện với ai: **和** + người + 聊天儿.' },
        { w: '{开会|kāihuì}', pos: 'động từ', ipa: 'kāihuì', vi: 'họp (từ mở rộng)', ex: '{爸爸|bàba}{正在|zhèngzài}{开会|kāihuì}。', exRo: 'Bàba zhèngzài kāihuì.', exVi: 'Bố đang họp.', more: 'Hán Việt: KHAI HỘI.' },
        { w: '{游戏|yóuxì}', pos: 'danh từ', ipa: 'yóuxì', vi: 'trò chơi (từ mở rộng)', ex: '{弟弟|dìdi}{在|zài}{玩儿|wánr}{游戏|yóuxì}{呢|ne}。', exRo: 'Dìdi zài wánr yóuxì ne.', exVi: 'Em trai đang chơi trò chơi.', more: 'Hán Việt: DU HÍ. Chơi game: 玩儿游戏.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Cười, khóc, mở, đóng, vẽ (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{笑|xiào}', pos: 'động từ', ipa: 'xiào', vi: 'cười', ex: '{你|nǐ}{在|zài}{笑|xiào}{什么|shénme}？', exRo: 'Nǐ zài xiào shénme?', exVi: 'Bạn cười gì thế?', more: 'Hán Việt: **TIẾU**. Trên là 竹 (tre).' },
        { w: '{哭|kū}', pos: 'động từ', ipa: 'kū', vi: 'khóc (từ mở rộng)', ex: '{别|bié}{哭|kū}{了|le}！', exRo: 'Bié kū le!', exVi: 'Đừng khóc nữa!', more: 'Hán Việt: KHỐC. Có hai chữ 口 và một giọt nước mắt.' },
        { w: '{开|kāi}', pos: 'động từ', ipa: 'kāi', vi: 'mở; lái (xe)', ex: '{请|qǐng}{开|kāi}{门|mén}！', exRo: 'Qǐng kāi mén!', exVi: 'Xin mở cửa!', more: 'Hán Việt: **KHAI**. Có trong 开车.' },
        { w: '{关|guān}', pos: 'động từ', ipa: 'guān', vi: 'đóng, tắt', ex: '{外边|wàibian}{很|hěn}{冷|lěng}，{关|guān}{门|mén}！', exRo: 'Wàibian hěn lěng, guān mén!', exVi: 'Bên ngoài lạnh, đóng cửa vào!', more: 'Hán Việt: QUAN. Đóng cửa, tắt máy đều dùng 关.' },
        { w: '{画|huà}', pos: 'động từ', ipa: 'huà', vi: 'vẽ (từ mở rộng)', ex: '{她|tā}{画|huà}{了|le}{一|yí}{个|ge}{苹果|píngguǒ}。', exRo: 'Tā huà le yí ge píngguǒ.', exVi: 'Cô ấy vẽ một quả táo.', more: 'Hán Việt: HOẠ.' },
        { w: '{画儿|huàr}', pos: 'danh từ', ipa: 'huàr', vi: 'bức tranh (từ mở rộng)', ex: '{这|zhè}{张|zhāng}{画儿|huàr}{真|zhēn}{好看|hǎokàn}！', exRo: 'Zhè zhāng huàr zhēn hǎokàn!', exVi: 'Bức tranh này đẹp thật!', more: 'Lượng từ: 张. Vẽ tranh: 画画儿.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Người và chỗ (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{男|nán}', pos: 'tính từ', ipa: 'nán', vi: 'nam', ex: '{他|tā}{是|shì}{男|nán}{老师|lǎoshī}。', exRo: 'Tā shì nán lǎoshī.', exVi: 'Anh ấy là thầy giáo.', more: 'Hán Việt: **NAM**. Đứng trước danh từ chỉ người.' },
        { w: '{女|nǚ}', pos: 'tính từ', ipa: 'nǚ', vi: 'nữ', ex: '{我们|wǒmen}{班|bān}{有|yǒu}{八|bā}{个|ge}{女|nǚ}{学生|xuésheng}。', exRo: 'Wǒmen bān yǒu bā ge nǚ xuésheng.', exVi: 'Lớp chúng tôi có tám sinh viên nữ.', more: 'Hán Việt: **NỮ**.' },
        { w: '{男孩儿|nánháir}', pos: 'danh từ', ipa: 'nánháir', vi: 'cậu bé, con trai', ex: '{那|nà}{个|ge}{男孩儿|nánháir}{在|zài}{跑|pǎo}。', exRo: 'Nà ge nánháir zài pǎo.', exVi: 'Cậu bé kia đang chạy.', more: '男 + 孩儿 (đứa trẻ).' },
        { w: '{女孩儿|nǚháir}', pos: 'danh từ', ipa: 'nǚháir', vi: 'cô bé, con gái', ex: '{女孩儿|nǚháir}{在|zài}{唱歌|chànggē}。', exRo: 'Nǚháir zài chànggē.', exVi: 'Cô bé đang hát.', more: '女 + 孩儿.' },
        { w: '{客人|kèrén}', pos: 'danh từ', ipa: 'kèrén', vi: 'khách (từ mở rộng)', ex: '{饭馆|fànguǎn}{里|li}{有|yǒu}{很|hěn}{多|duō}{客人|kèrén}。', exRo: 'Fànguǎn li yǒu hěn duō kèrén.', exVi: 'Trong quán có nhiều khách.', more: 'Hán Việt: KHÁCH NHÂN.' },
        { w: '{手|shǒu}', pos: 'danh từ', ipa: 'shǒu', vi: 'tay, bàn tay', ex: '{吃饭|chīfàn}{的|de}{时候|shíhou}{先|xiān}{洗|xǐ}{手|shǒu}。', exRo: 'Chīfàn de shíhou xiān xǐ shǒu.', exVi: 'Lúc ăn cơm thì rửa tay trước.', more: 'Hán Việt: **THỦ**. Có trong 手机.' },
        { w: '{门口|ménkǒu}', pos: 'danh từ', ipa: 'ménkǒu', vi: 'cửa ra vào, chỗ trước cửa', ex: '{我|wǒ}{在|zài}{学校|xuéxiào}{门口|ménkǒu}。', exRo: 'Wǒ zài xuéxiào ménkǒu.', exVi: 'Tôi ở cổng trường.', more: '门 (cửa) + 口 (miệng). Cổng trường: 学校门口.' },
        { w: '{这边|zhèbiān}', pos: 'đại từ', ipa: 'zhèbiān', vi: 'bên này', ex: '{请|qǐng}{坐|zuò}{这边|zhèbiān}。', exRo: 'Qǐng zuò zhèbiān.', exVi: 'Mời ngồi bên này.', more: '这 + 边. Cùng khuôn 里边, 外边.' },
        { w: '{那边|nàbiān}', pos: 'đại từ', ipa: 'nàbiān', vi: 'bên kia, đằng kia', ex: '{她|tā}{在|zài}{那边|nàbiān}{等|děng}{你|nǐ}。', exRo: 'Tā zài nàbiān děng nǐ.', exVi: 'Cô ấy đợi bạn ở đằng kia.', more: 'Trái với 这边.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Một chút và vì sao (4 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{一下儿|yíxiàr}', pos: 'số lượng từ', ipa: 'yíxiàr', vi: 'một chút, một cái (làm thử, làm nhanh)', ex: '{我|wǒ}{看|kàn}{一下儿|yíxiàr}。', exRo: 'Wǒ kàn yíxiàr.', exVi: 'Tôi xem một chút.', more: 'Đặt sau động từ, làm lời nói nhẹ đi.' },
        { w: '{一会儿|yíhuìr}', pos: 'số lượng từ', ipa: 'yíhuìr', vi: 'một lát', ex: '{我|wǒ}{想|xiǎng}{休息|xiūxi}{一会儿|yíhuìr}。', exRo: 'Wǒ xiǎng xiūxi yíhuìr.', exVi: 'Tôi muốn nghỉ một lát.', more: 'Chỉ khoảng thời gian ngắn. Đặt sau động từ.' },
        { w: '{为什么|wèi shénme}', pos: 'đại từ hỏi', ipa: 'wèi shénme', vi: 'vì sao, tại sao (từ mở rộng)', ex: '{你|nǐ}{为什么|wèi shénme}{学|xué}{汉语|Hànyǔ}？', exRo: 'Nǐ wèi shénme xué Hànyǔ?', exVi: 'Vì sao bạn học tiếng Trung?', more: '为 VỊ (vì) + 什么. Đứng trước động từ.' },
        { w: '{因为|yīnwèi}', pos: 'liên từ', ipa: 'yīnwèi', vi: 'vì, bởi vì (từ mở rộng)', ex: '{因为|yīnwèi}{我|wǒ}{喜欢|xǐhuan}{中国|Zhōngguó}{电影|diànyǐng}。', exRo: 'Yīnwèi wǒ xǐhuan Zhōngguó diànyǐng.', exVi: 'Vì tôi thích phim Trung Quốc.', more: 'Hán Việt: NHÂN VỊ. Mở đầu câu trả lời cho 为什么.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Trong bài này chúng đứng sau 在 hoặc chỉ người trong ảnh.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{呢|ne}', pos: 'trợ từ', ipa: 'ne', vi: '(cuối câu) đang… đấy', ex: '{他们|tāmen}{吃饭|chīfàn}{呢|ne}。', exRo: 'Tāmen chīfàn ne.', exVi: 'Họ đang ăn cơm.', more: 'Ôn Bài 3 (你呢？). Ở đây 呢 đi với việc đang diễn ra.' },
        { w: '{爷爷|yéye}', pos: 'danh từ', ipa: 'yéye', vi: 'ông nội', ex: '{爷爷|yéye}{在|zài}{喝|hē}{茶|chá}。', exRo: 'Yéye zài hē chá.', exVi: 'Ông đang uống trà.', more: 'Ôn Bài 4.' },
        { w: '{奶奶|nǎinai}', pos: 'danh từ', ipa: 'nǎinai', vi: 'bà nội', ex: '{奶奶|nǎinai}{在|zài}{做饭|zuòfàn}。', exRo: 'Nǎinai zài zuòfàn.', exVi: 'Bà đang nấu cơm.', more: 'Ôn Bài 4. Chữ 奶 có trong 牛奶.' },
        { w: '{睡觉|shuìjiào}', pos: 'động từ', ipa: 'shuìjiào', vi: 'ngủ', ex: '{他|tā}{还|hái}{在|zài}{睡觉|shuìjiào}{呢|ne}。', exRo: 'Tā hái zài shuìjiào ne.', exVi: 'Anh ấy vẫn đang ngủ.', more: 'Ôn Bài 7. 还在 = vẫn đang.' },
        { w: '{现在|xiànzài}', pos: 'danh từ thời gian', ipa: 'xiànzài', vi: 'bây giờ', ex: '{现在|xiànzài}{你|nǐ}{在|zài}{做|zuò}{什么|shénme}？', exRo: 'Xiànzài nǐ zài zuò shénme?', exVi: 'Bây giờ bạn đang làm gì?', more: 'Ôn Bài 7. Hay đi với 在.' },
        { w: '{上网|shàngwǎng}', pos: 'động từ', ipa: 'shàngwǎng', vi: 'lên mạng', ex: '{我|wǒ}{在|zài}{上网|shàngwǎng}{呢|ne}。', exRo: 'Wǒ zài shàngwǎng ne.', exVi: 'Tôi đang lên mạng.', more: 'Ôn Bài 12.' },
        { w: '{照片|zhàopiàn}', pos: 'danh từ', ipa: 'zhàopiàn', vi: 'ảnh', ex: '{照片|zhàopiàn}{里|li}{有|yǒu}{五|wǔ}{个|ge}{人|rén}。', exRo: 'Zhàopiàn li yǒu wǔ ge rén.', exVi: 'Trong ảnh có năm người.', more: 'Ôn Bài 15. 在照片里 = trong ảnh.' },
        { w: '{谁|shéi}', pos: 'đại từ hỏi', ipa: 'shéi', vi: 'ai', ex: '{谁|shéi}{在|zài}{唱歌|chànggē}？', exRo: 'Shéi zài chànggē?', exVi: 'Ai đang hát?', more: 'Ôn Bài 2.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 16 người Việt hay nhầm',
      items: [
        '**在 + nơi ≠ 在 + động từ**: 他在家 tā zài jiā (ở nhà), 他在吃饭 tā zài chīfàn (đang ăn).',
        '**一下儿 ≠ 一会儿 ≠ 一点儿**: 一下儿 làm một chút (đợi chút, xem thử), 一会儿 một lát (thời gian), 一点儿 một ít (đồ vật, mức độ).',
        '**开 门 ≠ 开 车**: cùng chữ 开, một bên là mở cửa, một bên là lái xe.',
        '**聊天儿 ≠ 说话**: 聊天儿 là chuyện trò vui, cần có người cùng nói. 说话 là cất tiếng nói.',
        '**男的 / 女的** dùng để chỉ người chưa quen. Nói trước mặt họ thì nên dùng 先生, 老师, 同学 cho lịch sự.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về việc đang diễn ra',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你在做什么呢？', '我在看书呢。', 'Bạn đang làm gì? — Tôi đang đọc sách.'],
        ['他在睡觉吗？', '没有，他在上网呢。', 'Anh ấy đang ngủ à? — Không, đang lên mạng.'],
        ['你在等谁？', '我在等朋友。', 'Bạn đang đợi ai? — Tôi đang đợi bạn.'],
        ['那个女孩儿是谁？', '她是我妹妹。', 'Cô bé kia là ai? — Em gái tôi.'],
        ['你为什么没来？', '因为我很忙。', 'Sao bạn không đến? — Vì tôi bận.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b16-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 16',
      items: [
        m('{他|tā}{在|zài}{睡觉|shuìjiào} nghĩa là gì?', ['Anh ấy ngủ rồi.', 'Anh ấy muốn ngủ.', 'Anh ấy đang ngủ.', 'Anh ấy ở chỗ ngủ.'], 2, '在 + động từ = đang. Muốn ngủ là 想睡觉.'),
        m('Trái nghĩa với {笑|xiào} là:', ['哭', '开', '跑', '站'], 0, '笑 cười ↔ 哭 khóc.'),
        m('"Đóng cửa" nói thế nào?', ['开门', '门口', '洗门', '关门'], 3, '关 = đóng. 开门 là mở cửa, 门口 là chỗ trước cửa.'),
        m('{等|děng}{一下儿|yíxiàr} nghĩa là gì?', ['Đợi một tiếng.', 'Đợi một chút.', 'Đứng xuống.', 'Đừng đợi nữa.'], 1, '一下儿 làm lời nhờ nhẹ đi: một chút.'),
        m('Từ nào chỉ "cô bé"?', ['男孩儿', '女孩儿', '奶奶', '女儿'], 1, '女孩儿 = cô bé. 女儿 là con gái (của ai đó), 奶奶 là bà.'),
        m('Chọn từ đúng: {他们|tāmen}{在|zài}（　）{天儿|tiānr}{呢|ne}。 (nói chuyện)', ['说', '画', '开', '聊'], 3, '聊天儿 là một từ: nói chuyện, tán gẫu.'),
        m('{为什么|wèi shénme} hỏi về điều gì?', ['lý do', 'thời gian', 'nơi chốn', 'cách làm'], 0, '为什么 = vì sao. Cách làm là 怎么, thời gian là 什么时候.'),
        m('Câu trả lời cho 为什么 thường mở đầu bằng:', ['然后', '已经', '因为', '刚才'], 2, '因为 = vì. 然后 sau đó, 已经 đã, 刚才 vừa nãy.'),
        m('{客人|kèrén} là ai?', ['chủ quán', 'người bán hàng', 'người nhà', 'khách'], 3, '客人 (KHÁCH NHÂN) = khách. Chủ quán là 老板.'),
        m('{正在|zhèngzài} khác {在|zài} ở chỗ nào?', ['chỉ dùng cho quá khứ', 'chỉ dùng với nơi chốn', 'nhấn mạnh đúng lúc này', 'có nghĩa phủ định'], 2, '正 = đúng lúc. Cả hai đều là "đang".'),
        m('Chọn từ đúng: {吃饭|chīfàn}{的|de}{时候|shíhou}{先|xiān}{洗|xǐ}（　）。', ['门', '手', '车', '山'], 1, '洗手 = rửa tay.'),
        m('{我|wǒ}{想|xiǎng}{坐|zuò}{一会儿|yíhuìr} nghĩa là gì?', ['Tôi muốn ngồi một lát.', 'Tôi muốn ngồi chỗ này.', 'Tôi ngồi lâu rồi.', 'Tôi muốn ngồi xe.'], 0, '一会儿 = một lát.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b16-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 16 — 在 / 正在 + V + 呢, 没在 / 不是在, hỏi 在做什么呢, ba việc của chữ 在, 一下儿 / 一会儿, 为什么 / 因为',
  goal: 'Nói việc đang diễn ra, phủ định và hỏi về nó, không lẫn "đang" với "ở", nhờ người khác một cách nhẹ nhàng và hỏi đáp lý do.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 在 / 正在 + V + (O) + (呢)**: **他在看书呢。 Tā zài kàn shū ne.** (Anh ấy đang đọc sách.)',
        '**② S + 没在 + V** · **S + 不是在 V，是在 V**: không phải đang.',
        '**③ S + 在 + 做什么 + 呢？** · **S + 在 + V + 吗？**: hỏi đang làm gì.',
        '**④ Ba việc của 在**: ở (在家) · làm ở đâu (在家吃饭) · đang (在吃饭).',
        '**⑤ V + 一下儿 / 一会儿** · **为什么…？ 因为…**',
      ],
    },
    { t: 'h', text: '① 在 / 正在 + động từ + 呢: đang' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 在 + V + (O) + (呢)。',
          vi: 'Việc đang diễn ra',
          examples: [
            { en: '{我|wǒ}{在|zài}{看|kàn}{书|shū}{呢|ne}。', ro: 'Wǒ zài kàn shū ne.', vi: 'Tôi đang đọc sách.' },
            { en: '{妈妈|māma}{在|zài}{做饭|zuòfàn}。', ro: 'Māma zài zuòfàn.', vi: 'Mẹ đang nấu cơm.' },
            { en: '{孩子|háizi}{在|zài}{睡觉|shuìjiào}{呢|ne}。', ro: 'Háizi zài shuìjiào ne.', vi: 'Đứa bé đang ngủ.' },
            { en: '{他们|tāmen}{在|zài}{聊天儿|liáotiānr}。', ro: 'Tāmen zài liáotiānr.', vi: 'Họ đang nói chuyện.' },
          ],
        },
        {
          formula: 'S + 正在 + V + (O) + (呢)。',
          vi: 'Nhấn: đúng lúc này',
          examples: [
            { en: '{老师|lǎoshī}{正在|zhèngzài}{上课|shàngkè}。', ro: 'Lǎoshī zhèngzài shàngkè.', vi: 'Cô giáo đang lên lớp.' },
            { en: '{外边|wàibian}{正在|zhèngzài}{下雨|xià yǔ}。', ro: 'Wàibian zhèngzài xià yǔ.', vi: 'Ngoài trời đang mưa.' },
            { en: '{我|wǒ}{正在|zhèngzài}{吃饭|chīfàn}{呢|ne}。', ro: 'Wǒ zhèngzài chīfàn ne.', vi: 'Tôi đang ăn cơm.' },
            { en: '{他|tā}{正在|zhèngzài}{开车|kāichē}{呢|ne}。', ro: 'Tā zhèngzài kāichē ne.', vi: 'Anh ấy đang lái xe.' },
          ],
        },
        {
          formula: 'S + V + (O) + 呢。',
          vi: 'Nói nhanh, chỉ cần 呢',
          examples: [
            { en: '{我|wǒ}{吃饭|chīfàn}{呢|ne}。', ro: 'Wǒ chīfàn ne.', vi: 'Tôi đang ăn cơm.' },
            { en: '{他|tā}{睡觉|shuìjiào}{呢|ne}。', ro: 'Tā shuìjiào ne.', vi: 'Anh ấy đang ngủ.' },
            { en: '{我们|wǒmen}{看|kàn}{电影|diànyǐng}{呢|ne}。', ro: 'Wǒmen kàn diànyǐng ne.', vi: 'Chúng tôi đang xem phim.' },
            { en: '{她|tā}{洗澡|xǐzǎo}{呢|ne}。', ro: 'Tā xǐzǎo ne.', vi: 'Cô ấy đang tắm.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Chữ **在** đứng **ngay trước động từ** hoặc trước cả cụm "với ai", giống hệt chữ "đang" trong tiếng Việt. **呢** ở cuối câu là phần thêm: có thì giọng nói mềm, bỏ đi vẫn đúng. **正在** nhấn vào đúng thời điểm, hay dùng khi giải thích vì sao mình chưa làm việc khác được. Muốn nói "**vẫn** đang" thì thêm 还: 他还在睡觉呢。 Tā hái zài shuìjiào ne.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['他在睡觉吗？ Tā zài shuìjiào ma?', '对，他在睡觉。 Duì, tā zài shuìjiào.', '没有，他在上网呢。 Méiyǒu, tā zài shàngwǎng ne.'],
        ['外边在下雨吗？ Wàibian zài xià yǔ ma?', '对，正在下雨。 Duì, zhèngzài xià yǔ.', '没在下雨。 Méi zài xià yǔ.'],
        ['你妹妹在做什么？ Nǐ mèimei zài zuò shénme?', '她在画画儿。 Tā zài huà huàr.', '她没在做什么。 Tā méi zài zuò shénme.'],
        ['你们在上课吗？ Nǐmen zài shàngkè ma?', '对，我们正在上课。 Duì, wǒmen zhèngzài shàngkè.', '没有，我们在休息。 Méiyǒu, wǒmen zài xiūxi.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 在 / 正在 + V + O + 呢',
      head: ['S', '在 / 正在', 'V + O', '呢', 'Câu hoàn chỉnh'],
      rows: [
        ['爷爷', '在', '喝茶', '呢', '爷爷在喝茶呢。 Yéye zài hē chá ne.'],
        ['大伟', '正在', '洗澡', '呢', '大伟正在洗澡呢。 Dàwěi zhèngzài xǐzǎo ne.'],
        ['安娜', '在', '和朋友聊天儿', '呢', '安娜在和朋友聊天儿呢。 Ānnà zài hé péngyou liáotiānr ne.'],
        ['我爸爸', '正在', '开会', '呢', '我爸爸正在开会呢。 Wǒ bàba zhèngzài kāihuì ne.'],
        ['女孩儿', '在', '跳舞', '呢', '女孩儿在跳舞呢。 Nǚháir zài tiàowǔ ne.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 在 sau động từ: ~~我看在书。~~ → **我在看书。**',
        'Đặt 在 sát động từ mà bỏ quên cụm "với ai": ~~我和朋友在聊天儿~~ thật ra **vẫn đúng**; cả 我和朋友在聊天儿 wǒ hé péngyou zài liáotiānr và 我在和朋友聊天儿 wǒ zài hé péngyou liáotiānr đều dùng được.',
        'Dùng 在 với 是, 有, 喜欢, 知道, 会: ~~我在喜欢他。~~ → **我喜欢他。** Đây là trạng thái, không phải việc đang làm.',
        'Đọc 在 thành zhài: âm này **thẳng lưỡi**, **zài**.',
      ],
    },
    { t: 'rule', formula: 'S + 在 / 正在 + V + (O) + (呢)', vi: '在 trước động từ = đang. 呢 làm giọng mềm, có thể bỏ.' },
    { t: 'h', text: '② Không phải đang: 没在 và 不是在' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 没(有)在 + V + (O)。',
          vi: 'Lúc này không làm việc đó',
          examples: [
            { en: '{我|wǒ}{没|méi}{在|zài}{睡觉|shuìjiào}。', ro: 'Wǒ méi zài shuìjiào.', vi: 'Tôi có ngủ đâu.' },
            { en: '{他们|tāmen}{没|méi}{在|zài}{上课|shàngkè}。', ro: 'Tāmen méi zài shàngkè.', vi: 'Họ không đang trong giờ học.' },
            { en: '{她|tā}{没|méi}{在|zài}{哭|kū}。', ro: 'Tā méi zài kū.', vi: 'Cô ấy không khóc.' },
            { en: '{外边|wàibian}{没|méi}{在|zài}{下雪|xià xuě}。', ro: 'Wàibian méi zài xià xuě.', vi: 'Ngoài trời không có tuyết rơi.' },
          ],
        },
        {
          formula: 'S + 不是在 + V 1，(是) 在 + V 2。',
          vi: 'Sửa lại cho đúng: không phải A, mà là B',
          examples: [
            { en: '{他|tā}{不|bú}{是|shì}{在|zài}{学习|xuéxí}，{他|tā}{在|zài}{玩儿|wánr}{游戏|yóuxì}。', ro: 'Tā bú shì zài xuéxí, tā zài wánr yóuxì.', vi: 'Anh ấy không phải đang học, anh ấy đang chơi game.' },
            { en: '{她|tā}{不|bú}{是|shì}{在|zài}{哭|kū}，{是|shì}{在|zài}{笑|xiào}。', ro: 'Tā bú shì zài kū, shì zài xiào.', vi: 'Cô ấy không khóc, cô ấy đang cười.' },
            { en: '{我|wǒ}{不|bú}{是|shì}{在|zài}{等|děng}{车|chē}，{我|wǒ}{在|zài}{等|děng}{人|rén}。', ro: 'Wǒ bú shì zài děng chē, wǒ zài děng rén.', vi: 'Tôi không đợi xe, tôi đợi người.' },
            { en: '{他们|tāmen}{不|bú}{是|shì}{在|zài}{开会|kāihuì}，{是|shì}{在|zài}{聊天儿|liáotiānr}。', ro: 'Tāmen bú shì zài kāihuì, shì zài liáotiānr.', vi: 'Họ không họp, họ đang tán gẫu.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Phủ định thường gặp nhất là **没在 + động từ**. Khi muốn **đính chính** điều người khác vừa nói sai, dùng **不是在…，是在…**. Bạn có thể gặp 不在 + động từ trong vài trường hợp; ở mức này cứ dùng **没在**, vừa thường gặp vừa không lẫn với 不在 "không có mặt ở…". Trả lời ngắn cho 在…吗 là **没有**.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你在玩儿手机吗？ Nǐ zài wánr shǒujī ma?', '对，我在玩儿手机。 Duì, wǒ zài wánr shǒujī.', '没有，我在看课本。 Méiyǒu, wǒ zài kàn kèběn.'],
        ['她在哭吗？ Tā zài kū ma?', '对，她在哭。 Duì, tā zài kū.', '她不是在哭，是在笑。 Tā bú shì zài kū, shì zài xiào.'],
        ['老师在开会吗？ Lǎoshī zài kāihuì ma?', '对，正在开会。 Duì, zhèngzài kāihuì.', '没在开会，她在休息。 Méi zài kāihuì, tā zài xiūxi.'],
        ['你们在等我吗？ Nǐmen zài děng wǒ ma?', '对，我们在等你。 Duì, wǒmen zài děng nǐ.', '没有，我们在等安娜。 Méiyǒu, wǒmen zài děng Ānnà.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 不是在 + V 1，是在 + V 2',
      head: ['S', '不是在 + V 1', '是在 + V 2', 'Câu hoàn chỉnh'],
      rows: [
        ['他', '不是在写作业', '是在画画儿', '他不是在写作业，是在画画儿。 Tā bú shì zài xiě zuòyè, shì zài huà huàr.'],
        ['那个男孩儿', '不是在跑', '是在跳舞', '那个男孩儿不是在跑，是在跳舞。 Nà ge nánháir bú shì zài pǎo, shì zài tiàowǔ.'],
        ['妈妈', '不是在看电视', '是在睡觉', '妈妈不是在看电视，是在睡觉。 Māma bú shì zài kàn diànshì, shì zài shuìjiào.'],
        ['大伟', '不是在唱歌', '是在说英语', '大伟不是在唱歌，是在说英语。 Dàwěi bú shì zài chànggē, shì zài shuō Yīngyǔ.'],
        ['我们', '不是在玩儿', '是在工作', '我们不是在玩儿，是在工作。 Wǒmen bú shì zài wánr, shì zài gōngzuò.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 没 sau 在: ~~我在没睡觉。~~ → **我没在睡觉。**',
        'Lẫn 没在睡觉 với 没睡觉: 我没在睡觉 wǒ méi zài shuìjiào là lúc này không ngủ. 我没睡觉 wǒ méi shuìjiào là đã không ngủ (cả đêm chẳng hạn).',
        'Dùng 了 cùng 在: ~~我在吃饭了。~~ khi muốn nói "tôi đang ăn" → **我在吃饭(呢)。**',
      ],
    },
    { t: 'rule', formula: 'S + 没在 + V · S + 不是在 V 1，是在 V 2', vi: '没在: lúc này không làm. 不是在…是在…: đính chính.' },
    { t: 'h', text: '③ Hỏi: 在做什么呢？ và 在…吗？' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 在 + 做 / 干 + 什么 + (呢)？',
          vi: 'Đang làm gì?',
          examples: [
            { en: '{你|nǐ}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Nǐ zài zuò shénme ne?', vi: 'Bạn đang làm gì?' },
            { en: '{孩子|háizi}{在|zài}{干|gàn}{什么|shénme}？', ro: 'Háizi zài gàn shénme?', vi: 'Bọn trẻ đang làm gì?' },
            { en: '{你|nǐ}{爸爸|bàba}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Nǐ bàba zài zuò shénme ne?', vi: 'Bố bạn đang làm gì?' },
            { en: '{那|nà}{个|ge}{男|nán}{的|de}{在|zài}{做|zuò}{什么|shénme}？', ro: 'Nà ge nán de zài zuò shénme?', vi: 'Người đàn ông kia đang làm gì?' },
          ],
        },
        {
          formula: '谁 + 在 + V？ / S + 在 + V + 谁 / 什么？',
          vi: 'Ai đang…? Đang… ai / gì?',
          examples: [
            { en: '{谁|shéi}{在|zài}{唱歌|chànggē}？', ro: 'Shéi zài chànggē?', vi: 'Ai đang hát?' },
            { en: '{你|nǐ}{在|zài}{等|děng}{谁|shéi}？', ro: 'Nǐ zài děng shéi?', vi: 'Bạn đang đợi ai?' },
            { en: '{你们|nǐmen}{在|zài}{看|kàn}{什么|shénme}？', ro: 'Nǐmen zài kàn shénme?', vi: 'Các bạn đang xem gì?' },
            { en: '{她|tā}{在|zài}{笑|xiào}{什么|shénme}？', ro: 'Tā zài xiào shénme?', vi: 'Cô ấy cười gì thế?' },
          ],
        },
        {
          formula: 'S + 在 + V + (O) + 吗？ / S + 是不是在 + V？',
          vi: 'Có phải đang … không?',
          examples: [
            { en: '{你|nǐ}{在|zài}{忙|máng}{吗|ma}？', ro: 'Nǐ zài máng ma?', vi: 'Bạn đang bận à?' },
            { en: '{他|tā}{在|zài}{开会|kāihuì}{吗|ma}？', ro: 'Tā zài kāihuì ma?', vi: 'Anh ấy đang họp à?' },
            { en: '{你|nǐ}{是|shì}{不|bu}{是|shì}{在|zài}{睡觉|shuìjiào}？', ro: 'Nǐ shì bu shì zài shuìjiào?', vi: 'Có phải bạn đang ngủ không?' },
            { en: '{她|tā}{是|shì}{不|bu}{是|shì}{在|zài}{等|děng}{我|wǒ}？', ro: 'Tā shì bu shì zài děng wǒ?', vi: 'Có phải cô ấy đang đợi tôi không?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Thứ tự câu hỏi giống tiếng Việt: từ để hỏi (谁, 什么) đứng ở chỗ của câu trả lời. Câu "đang …" không làm kiểu 在不在 + động từ, vì 他在不在？ Tā zài bu zài? nghĩa là "anh ấy có ở đó không?". Muốn hỏi có/không, dùng **吗** hoặc **是不是在…**. Khi hỏi người lớn tuổi, chọn 做什么 thay cho 干什么.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你在做什么呢？ Nǐ zài zuò shénme ne?', '我在写汉字呢。 Wǒ zài xiě Hànzì ne.', '我没做什么。 Wǒ méi zuò shénme.'],
        ['谁在房间里唱歌？ Shéi zài fángjiān li chànggē?', '大伟在唱歌。 Dàwěi zài chànggē.', '没有人在唱歌。 Méiyǒu rén zài chànggē.'],
        ['你是不是在等车？ Nǐ shì bu shì zài děng chē?', '对，我在等车。 Duì, wǒ zài děng chē.', '不是，我在等朋友。 Bú shì, wǒ zài děng péngyou.'],
        ['他在忙吗？ Tā zài máng ma?', '对，他正在忙。 Duì, tā zhèngzài máng.', '他没在忙。 Tā méi zài máng.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 在 + V + từ hỏi + 呢',
      head: ['S', '在', 'V', 'Từ hỏi', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '在', '听', '什么', '你在听什么呢？ Nǐ zài tīng shénme ne?'],
        ['他', '在', '找', '什么', '他在找什么呢？ Tā zài zhǎo shénme ne?'],
        ['你们', '在', '聊', '什么', '你们在聊什么呢？ Nǐmen zài liáo shénme ne?'],
        ['奶奶', '在', '等', '谁', '奶奶在等谁呢？ Nǎinai zài děng shéi ne?'],
        ['她', '在', '画', '谁', '她在画谁呢？ Tā zài huà shéi ne?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Vừa có từ hỏi vừa thêm 吗: ~~你在做什么吗？~~ → **你在做什么呢？**',
        'Hỏi 在不在 + động từ: ~~你在不在睡觉？~~ → **你在睡觉吗？** / **你是不是在睡觉？**',
        'Đáp thiếu 在: hỏi 你在做什么？ mà đáp ~~我看书。~~ nghe như nói thói quen. Đáp **我在看书。** hoặc **我看书呢。**',
      ],
    },
    { t: 'rule', formula: 'S + 在 + 做什么 + 呢？ · S + 在 + V + 吗？', vi: 'Có từ hỏi thì dùng 呢 hoặc bỏ trống, không dùng 吗.' },
    { t: 'h', text: '④ Ba việc của chữ 在, và "đang" cạnh 了, 每天' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 在 + nơi chốn。',
          vi: '在 = ở (Bài 10)',
          examples: [
            { en: '{他|tā}{在|zài}{家|jiā}。', ro: 'Tā zài jiā.', vi: 'Anh ấy ở nhà.' },
            { en: '{我|wǒ}{的|de}{手机|shǒujī}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Wǒ de shǒujī zài zhuōzi shang.', vi: 'Điện thoại của tôi ở trên bàn.' },
            { en: '{老师|lǎoshī}{在|zài}{学校|xuéxiào}{里|li}。', ro: 'Lǎoshī zài xuéxiào li.', vi: 'Cô giáo ở trong trường.' },
            { en: '{奶奶|nǎinai}{在|zài}{这边|zhèbiān}。', ro: 'Nǎinai zài zhèbiān.', vi: 'Bà ở bên này.' },
          ],
        },
        {
          formula: 'S + 在 + nơi chốn + V + (O)。',
          vi: '在 = ở, tại: làm việc gì ở đâu (Bài 10)',
          examples: [
            { en: '{他|tā}{在|zài}{家|jiā}{吃饭|chīfàn}。', ro: 'Tā zài jiā chīfàn.', vi: 'Anh ấy ăn cơm ở nhà.' },
            { en: '{我|wǒ}{在|zài}{门口|ménkǒu}{等|děng}{你|nǐ}。', ro: 'Wǒ zài ménkǒu děng nǐ.', vi: 'Tôi đợi bạn ở cửa.' },
            { en: '{妈妈|māma}{在|zài}{学校|xuéxiào}{工作|gōngzuò}。', ro: 'Māma zài xuéxiào gōngzuò.', vi: 'Mẹ làm việc ở trường.' },
            { en: '{我们|wǒmen}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǒmen zài túshūguǎn xuéxí.', vi: 'Chúng tôi học ở thư viện.' },
          ],
        },
        {
          formula: 'S + 在 + V + (O)。',
          vi: '在 = đang (Bài 16)',
          examples: [
            { en: '{他|tā}{在|zài}{吃饭|chīfàn}。', ro: 'Tā zài chīfàn.', vi: 'Anh ấy đang ăn cơm.' },
            { en: '{我|wǒ}{在|zài}{等|děng}{你|nǐ}。', ro: 'Wǒ zài děng nǐ.', vi: 'Tôi đang đợi bạn.' },
            { en: '{妈妈|māma}{在|zài}{工作|gōngzuò}。', ro: 'Māma zài gōngzuò.', vi: 'Mẹ đang làm việc.' },
            { en: '{我们|wǒmen}{在|zài}{学习|xuéxí}。', ro: 'Wǒmen zài xuéxí.', vi: 'Chúng tôi đang học.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Nhìn chữ ngay sau 在. Là **nơi chốn** thì 在 nghĩa là "ở". Là **động từ** thì 在 nghĩa là "đang". Muốn nói đủ cả hai (đang ăn cơm **ở nhà**), chỉ dùng **một** chữ 在 và thêm 呢: 他在家吃饭呢。 Tā zài jiā chīfàn ne. Hoặc dùng 正 trước 在: 他正在家吃饭呢。 Tā zhèng zài jiā chīfàn ne. Không nói 在在.',
    },
    {
      t: 'table',
      caption: 'Cùng một việc, ba thời điểm',
      head: ['Khi nào', 'Mẫu', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['thường ngày', '每天 / 常常 + V', '我每天跑步。 Wǒ měi tiān pǎobù.', 'Ngày nào tôi cũng chạy bộ.'],
        ['ngay lúc này', '在 + V + 呢', '我在跑步呢。 Wǒ zài pǎobù ne.', 'Tôi đang chạy bộ.'],
        ['đã xong', 'V + 了', '我跑步了。 Wǒ pǎobù le.', 'Tôi chạy bộ rồi.'],
        ['chưa làm', '还没 + V + 呢', '我还没跑步呢。 Wǒ hái méi pǎobù ne.', 'Tôi chưa chạy bộ.'],
        ['định làm', '想 / 要 + V', '我想去跑步。 Wǒ xiǎng qù pǎobù.', 'Tôi muốn đi chạy bộ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['他在哪儿？ Tā zài nǎr?', '他在图书馆。 Tā zài túshūguǎn.', '他不在图书馆。 Tā bú zài túshūguǎn.'],
        ['他在哪儿吃饭？ Tā zài nǎr chīfàn?', '他在饭馆吃饭。 Tā zài fànguǎn chīfàn.', '他不在饭馆吃饭。 Tā bú zài fànguǎn chīfàn.'],
        ['他在吃饭吗？ Tā zài chīfàn ma?', '对，他在吃饭。 Duì, tā zài chīfàn.', '他没在吃饭。 Tā méi zài chīfàn.'],
        ['你每天都跑步吗？ Nǐ měi tiān dōu pǎobù ma?', '对，每天都跑。 Duì, měi tiān dōu pǎo.', '不，我不常常跑步。 Bù, wǒ bù chángcháng pǎobù.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 在 + nơi + V + O + 呢',
      head: ['S', '在 + nơi', 'V + O', '呢', 'Câu hoàn chỉnh'],
      rows: [
        ['兰兰', '在宿舍', '写作业', '呢', '兰兰在宿舍写作业呢。 Lánlan zài sùshè xiě zuòyè ne.'],
        ['客人', '在里边', '喝茶', '呢', '客人在里边喝茶呢。 Kèrén zài lǐbian hē chá ne.'],
        ['男孩儿', '在外边', '跑步', '呢', '男孩儿在外边跑步呢。 Nánháir zài wàibian pǎobù ne.'],
        ['我姐姐', '在商店', '买衣服', '呢', '我姐姐在商店买衣服呢。 Wǒ jiějie zài shāngdiàn mǎi yīfu ne.'],
        ['他', '在车站', '等车', '呢', '他在车站等车呢。 Tā zài chēzhàn děng chē ne.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Hai chữ 在 liền nhau: ~~他在在家吃饭。~~ → **他在家吃饭呢。**',
        'Phủ định lẫn lộn: "không ở nhà" là **不在家**, "không phải đang ăn" là **没在吃饭**.',
        'Dùng 在 cho thói quen: ~~我每天在跑步。~~ khi nói "ngày nào tôi cũng chạy" → **我每天都跑步。**',
      ],
    },
    { t: 'rule', formula: '在 + nơi = ở · 在 + nơi + V = làm ở đâu · 在 + V = đang', vi: 'Chỉ một chữ 在 cho cả "đang" lẫn "ở": 在家吃饭呢.' },
    { t: 'h', text: '⑤ V + 一下儿 / 一会儿, và 为什么 … 因为 …' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'V + 一下儿。',
          vi: 'Một chút: làm nhanh, làm thử, nhờ nhẹ nhàng',
          examples: [
            { en: '{请|qǐng}{等|děng}{一下儿|yíxiàr}。', ro: 'Qǐng děng yíxiàr.', vi: 'Xin đợi một chút.' },
            { en: '{我|wǒ}{看|kàn}{一下儿|yíxiàr}，{可以|kěyǐ}{吗|ma}？', ro: 'Wǒ kàn yíxiàr, kěyǐ ma?', vi: 'Tôi xem một chút được không?' },
            { en: '{你|nǐ}{来|lái}{一下儿|yíxiàr}。', ro: 'Nǐ lái yíxiàr.', vi: 'Bạn lại đây một chút.' },
            { en: '{我|wǒ}{想|xiǎng}{一下儿|yíxiàr}。', ro: 'Wǒ xiǎng yíxiàr.', vi: 'Để tôi nghĩ một chút.' },
          ],
        },
        {
          formula: 'V + 一会儿。',
          vi: 'Một lát: khoảng thời gian ngắn',
          examples: [
            { en: '{我们|wǒmen}{休息|xiūxi}{一会儿|yíhuìr}。', ro: 'Wǒmen xiūxi yíhuìr.', vi: 'Chúng ta nghỉ một lát.' },
            { en: '{你|nǐ}{坐|zuò}{一会儿|yíhuìr}。', ro: 'Nǐ zuò yíhuìr.', vi: 'Bạn ngồi một lát.' },
            { en: '{我|wǒ}{想|xiǎng}{休息|xiūxi}{一会儿|yíhuìr}。', ro: 'Wǒ xiǎng xiūxi yíhuìr.', vi: 'Tôi muốn nghỉ một lát.' },
            { en: '{他|tā}{看|kàn}{了|le}{一会儿|yíhuìr}{书|shū}。', ro: 'Tā kàn le yíhuìr shū.', vi: 'Anh ấy đọc sách một lát.' },
          ],
        },
        {
          formula: 'S + 为什么 + V？ — 因为 + lý do。',
          vi: 'Vì sao? — Vì …',
          examples: [
            { en: '{你|nǐ}{为什么|wèi shénme}{学|xué}{汉语|Hànyǔ}？ — {因为|yīnwèi}{我|wǒ}{喜欢|xǐhuan}{中国|Zhōngguó}{电影|diànyǐng}。', ro: 'Nǐ wèi shénme xué Hànyǔ? — Yīnwèi wǒ xǐhuan Zhōngguó diànyǐng.', vi: 'Vì sao bạn học tiếng Trung? — Vì tôi thích phim Trung Quốc.' },
            { en: '{他|tā}{为什么|wèi shénme}{没|méi}{来|lái}？ — {因为|yīnwèi}{他|tā}{在|zài}{开会|kāihuì}。', ro: 'Tā wèi shénme méi lái? — Yīnwèi tā zài kāihuì.', vi: 'Sao anh ấy không đến? — Vì anh ấy đang họp.' },
            { en: '{你|nǐ}{为什么|wèi shénme}{哭|kū}？ — {因为|yīnwèi}{我|wǒ}{想|xiǎng}{家|jiā}{了|le}。', ro: 'Nǐ wèi shénme kū? — Yīnwèi wǒ xiǎng jiā le.', vi: 'Sao bạn khóc? — Vì tôi nhớ nhà.' },
            { en: '{她|tā}{为什么|wèi shénme}{不|bù}{吃|chī}？ — {因为|yīnwèi}{她|tā}{不|bù}{喜欢|xǐhuan}{吃|chī}{肉|ròu}。', ro: 'Tā wèi shénme bù chī? — Yīnwèi tā bù xǐhuan chī ròu.', vi: 'Sao cô ấy không ăn? — Vì cô ấy không thích ăn thịt.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**一下儿** đặt sau động từ làm câu nhờ bớt cộc. So sánh 等！ Děng! (Đợi!) với 等一下儿！ Děng yíxiàr! (Đợi chút!). **一会儿** nói về **thời gian**: một lát. Với 等, hai cách đều dùng được: 等一下儿, 等一会儿. **一点儿** (Bài 13) lại là "một ít", đi với đồ vật hoặc mức độ: 喝一点儿水. **为什么** đứng trước động từ, câu đáp mở đầu bằng **因为**; trong lời nói thường ngày có thể bỏ 因为.',
    },
    {
      t: 'table',
      caption: '一下儿, 一会儿, 一点儿',
      head: ['Từ', 'Nói về', 'Ví dụ', 'Nghĩa'],
      rows: [
        ['一下儿', 'hành động nhanh, nhẹ', '你看一下儿。 Nǐ kàn yíxiàr.', 'Bạn xem thử một cái.'],
        ['一会儿', 'thời gian ngắn', '你等一会儿。 Nǐ děng yíhuìr.', 'Bạn đợi một lát.'],
        ['一点儿', 'số lượng ít', '你喝一点儿水。 Nǐ hē yìdiǎnr shuǐ.', 'Bạn uống chút nước.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['我可以坐一会儿吗？ Wǒ kěyǐ zuò yíhuìr ma?', '可以，请坐。 Kěyǐ, qǐng zuò.', '对不起，不可以。 Duìbuqǐ, bù kěyǐ.'],
        ['你能来一下儿吗？ Nǐ néng lái yíxiàr ma?', '能，等一下儿。 Néng, děng yíxiàr.', '不能，我正在忙。 Bù néng, wǒ zhèngzài máng.'],
        ['你为什么不去？ Nǐ wèi shénme bú qù?', '因为我很累。 Yīnwèi wǒ hěn lèi.', '我去！谁说我不去？ Wǒ qù! Shéi shuō wǒ bú qù?'],
        ['你为什么笑？ Nǐ wèi shénme xiào?', '因为他说话很有意思。 Yīnwèi tā shuōhuà hěn yǒu yìsi.', '我没笑。 Wǒ méi xiào.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 为什么 + V？ 因为 + lý do',
      head: ['S', '为什么 + V', '因为 + lý do', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '为什么没上课', '因为我很累', '你为什么没上课？因为我很累。 Nǐ wèi shénme méi shàngkè? Yīnwèi wǒ hěn lèi.'],
        ['他', '为什么走路', '因为没有车', '他为什么走路？因为没有车。 Tā wèi shénme zǒulù? Yīnwèi méiyǒu chē.'],
        ['她', '为什么开门', '因为客人来了', '她为什么开门？因为客人来了。 Tā wèi shénme kāi mén? Yīnwèi kèrén lái le.'],
        ['你们', '为什么不去爬山', '因为在下雨', '你们为什么不去爬山？因为在下雨。 Nǐmen wèi shénme bú qù pá shān? Yīnwèi zài xià yǔ.'],
        ['大伟', '为什么跑', '因为他来晚了', '大伟为什么跑？因为他来晚了。 Dàwěi wèi shénme pǎo? Yīnwèi tā lái wǎn le.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 一点儿 để nhờ: ~~请等一点儿。~~ → **请等一下儿。**',
        'Đặt 一下儿 trước động từ: ~~请一下儿等。~~ → **请等一下儿。**',
        'Đặt 为什么 cuối câu như "vì sao thế": ~~你没来为什么？~~ → **你为什么没来？**',
        'Câu 为什么 thêm 吗: ~~你为什么哭吗？~~ → **你为什么哭？**',
      ],
    },
    { t: 'rule', formula: 'V + 一下儿 (một chút) · V + 一会儿 (một lát) · 为什么 + V？ 因为…', vi: 'Cả hai từ đều đứng sau động từ. 为什么 đứng trước động từ.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 16 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Anh ấy đang ngủ.', '他在睡觉(呢)。', 'Giống: đang ↔ 在 trước động từ.'],
        ['Anh ấy đang ăn cơm ở nhà.', '他在家吃饭呢。', 'Khác: nơi chốn đứng trước động từ, chỉ một chữ 在.'],
        ['Tôi có ngủ đâu.', '我没在睡觉。', 'Khác: 没 đứng trước 在.'],
        ['Bạn đang đợi ai?', '你在等谁？', 'Giống: từ hỏi ở cuối.'],
        ['Đợi một chút!', '等一下儿！', 'Giống: "một chút" sau động từ.'],
        ['Sao bạn cười?', '你为什么笑？', 'Khác: 为什么 đứng sau chủ ngữ là tự nhiên nhất.'],
        ['Anh ấy vẫn đang ngủ.', '他还在睡觉呢。', 'Giống: vẫn đang ↔ 还在.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 16' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', '在 / 正在 + V + 呢', '他在看书呢。', 'Việc đang diễn ra'],
        ['②', '没在 + V · 不是在…是在…', '我没在睡觉。', 'Không phải đang; đính chính'],
        ['③', '在做什么呢？ · 在…吗？', '你在等谁呢？', 'Hỏi việc đang làm'],
        ['④', '在 + nơi (+ V) ↔ 在 + V', '他在家吃饭呢。', 'Phân biệt "ở" và "đang"'],
        ['⑤', 'V + 一下儿 / 一会儿 · 为什么…因为…', '请等一下儿。', 'Nhờ nhẹ nhàng, hỏi lý do'],
      ],
    },
    {
      t: 'build',
      id: 'b16-np-ghep',
      title: 'Ghép câu — Bài 16',
      items: [
        { vi: 'Anh ấy đang làm gì?', chips: ['{他|tā}', '{在|zài}', '{做|zuò}', '{什么|shénme}', '{呢|ne}', '{吗|ma}'], answer: ['{他|tā}', '{在|zài}', '{做|zuò}', '{什么|shénme}', '{呢|ne}'], ro: 'Tā zài zuò shénme ne?' },
        { vi: 'Tôi đang làm bài tập.', chips: ['{我|wǒ}', '{正在|zhèngzài}', '{写|xiě}', '{作业|zuòyè}', '{了|le}'], answer: ['{我|wǒ}', '{正在|zhèngzài}', '{写|xiě}', '{作业|zuòyè}'], ro: 'Wǒ zhèngzài xiě zuòyè.' },
        { vi: 'Cô ấy không khóc, cô ấy đang cười.', chips: ['{她|tā}', '{不|bú}', '{是|shì}', '{在|zài}', '{哭|kū}', '{是|shì}', '{在|zài}', '{笑|xiào}', '{吗|ma}'], answer: ['{她|tā}', '{不|bú}', '{是|shì}', '{在|zài}', '{哭|kū}', '{是|shì}', '{在|zài}', '{笑|xiào}'], ro: 'Tā bú shì zài kū shì zài xiào.' },
        { vi: 'Tôi không ngủ. (lúc này)', chips: ['{我|wǒ}', '{没|méi}', '{在|zài}', '{睡觉|shuìjiào}', '{了|le}'], answer: ['{我|wǒ}', '{没|méi}', '{在|zài}', '{睡觉|shuìjiào}'], ro: 'Wǒ méi zài shuìjiào.' },
        { vi: 'Bạn đang đợi ai?', chips: ['{你|nǐ}', '{在|zài}', '{等|děng}', '{谁|shéi}', '{吗|ma}'], answer: ['{你|nǐ}', '{在|zài}', '{等|děng}', '{谁|shéi}'], ro: 'Nǐ zài děng shéi?' },
        { vi: 'Lan đang làm bài tập ở ký túc xá.', chips: ['{兰兰|Lánlan}', '{在|zài}', '{宿舍|sùshè}', '{写|xiě}', '{作业|zuòyè}', '{呢|ne}', '{吗|ma}'], answer: ['{兰兰|Lánlan}', '{在|zài}', '{宿舍|sùshè}', '{写|xiě}', '{作业|zuòyè}', '{呢|ne}'], ro: 'Lánlan zài sùshè xiě zuòyè ne.' },
        { vi: 'Xin đợi một chút.', chips: ['{请|qǐng}', '{等|děng}', '{一下儿|yíxiàr}', '{一点儿|yìdiǎnr}'], answer: ['{请|qǐng}', '{等|děng}', '{一下儿|yíxiàr}'], ro: 'Qǐng děng yíxiàr.' },
        { vi: 'Vì sao bạn học tiếng Trung?', chips: ['{你|nǐ}', '{为什么|wèi shénme}', '{学|xué}', '{汉语|Hànyǔ}', '{吗|ma}'], answer: ['{你|nǐ}', '{为什么|wèi shénme}', '{学|xué}', '{汉语|Hànyǔ}'], ro: 'Nǐ wèi shénme xué Hànyǔ?' },
        { vi: 'Bố tôi đang họp ở công ty.', chips: ['{我|wǒ}', '{爸爸|bàba}', '{在|zài}', '{公司|gōngsī}', '{开会|kāihuì}', '{呢|ne}', '{了|le}'], answer: ['{我|wǒ}', '{爸爸|bàba}', '{在|zài}', '{公司|gōngsī}', '{开会|kāihuì}', '{呢|ne}'], ro: 'Wǒ bàba zài gōngsī kāihuì ne.' },
        { vi: 'Chúng ta nghỉ một lát.', chips: ['{我们|wǒmen}', '{休息|xiūxi}', '{一会儿|yíhuìr}', '{一点儿|yìdiǎnr}'], answer: ['{我们|wǒmen}', '{休息|xiūxi}', '{一会儿|yíhuìr}'], ro: 'Wǒmen xiūxi yíhuìr.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b16-np-dien',
      title: 'Điền một từ vào （　）: 在 · 正在 · 呢 · 没 · 是 · 谁 · 一下儿 · 一会儿 · 为什么 · 因为',
      kind: 'fill',
      grammar: '在 + V + 呢 · 没在 + V · V + 一下儿 · 为什么 / 因为',
      items: [
        { q: '{妈妈|māma}（　）{做饭|zuòfàn}{呢|ne}。 (ĐANG, một chữ)', answers: ['在'], hint: 'Đứng trước động từ' },
        { q: '{你|nǐ}{在|zài}{做|zuò}{什么|shénme}（　）？ (không phải 吗)', answers: ['呢'], hint: 'Trợ từ cuối câu cho việc đang diễn ra' },
        { q: '{我|wǒ}（　）{在|zài}{睡觉|shuìjiào}，{我|wǒ}{在|zài}{看|kàn}{书|shū}。 (KHÔNG … đang, một chữ)', answers: ['没'], hint: 'Phủ định đứng trước 在' },
        { q: '{他|tā}{不|bú}{是|shì}{在|zài}{学习|xuéxí}，（　）{在|zài}{玩儿|wánr}{游戏|yóuxì}。 (mà LÀ)', answers: ['是'], hint: '不是…，是…' },
        { q: '{你|nǐ}{在|zài}{等|děng}（　）？ — {我|wǒ}{在|zài}{等|děng}{安娜|Ānnà}。', answers: ['谁'], hint: 'Hỏi về người' },
        { q: '{请|qǐng}{等|děng}（　）！ (MỘT CHÚT, lời nhờ nhẹ)', answers: ['一下儿', '一下', '一会儿'], hint: 'Đứng sau động từ' },
        { q: '{你|nǐ}（　）{没|méi}{来|lái}？ — {因为|yīnwèi}{我|wǒ}{很|hěn}{忙|máng}。', answers: ['为什么'], hint: 'Hỏi lý do' },
        { q: '{你|nǐ}{为什么|wèi shénme}{笑|xiào}？ — （　）{他|tā}{很|hěn}{有意思|yǒu yìsi}。', answers: ['因为'], hint: 'Mở đầu câu nêu lý do' },
        { q: '{老师|lǎoshī}（　）{上课|shàngkè}，{你|nǐ}{别|bié}{说话|shuōhuà}。 (ĐÚNG LÚC ĐANG, hai chữ)', answers: ['正在'], hint: 'Nhấn hơn 在' },
        { q: '{我|wǒ}{很|hěn}{累|lèi}，{想|xiǎng}{休息|xiūxi}（　）。 (MỘT LÁT)', answers: ['一会儿'], hint: 'Khoảng thời gian ngắn' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 16',
      items: [
        m('"Anh ấy đang đọc sách." Câu nào đúng?', ['他看在书呢。', '他看书在呢。', '他在看书呢。', '他呢在看书。'], 2, '在 đứng trước động từ, 呢 ở cuối câu.'),
        m('"Tôi có ngủ đâu!" (lúc này) Câu nào đúng?', ['我没在睡觉。', '我在没睡觉。', '我睡觉没在。', '我没睡觉在。'], 0, '没 đứng trước 在.'),
        m('Trong câu nào 在 nghĩa là "đang"?', ['她在宿舍。', '她在家吃饭。', '书在桌子上。', '她在跳舞。'], 3, '跳舞 là động từ. 宿舍, 家, 桌子上 là nơi chốn nên 在 là "ở".'),
        m('"Anh ấy đang ăn cơm ở nhà." Câu nào đúng?', ['他在在家吃饭。', '他在家吃饭呢。', '他吃饭在家呢。', '他在吃饭家呢。'], 1, 'Chỉ một chữ 在, nơi chốn trước động từ.'),
        m('Câu nào **sai**?', ['我在等她。', '我在喜欢她。', '我在画她。', '我在帮她。'], 1, '喜欢 là trạng thái, không đi với 在 "đang".'),
        m('Hỏi "Bạn đang bận à?" Câu nào đúng?', ['你在不在忙呢？', '你忙在吗？', '你在忙什么吗？', '你在忙吗？'], 3, 'Hỏi có/không: 在 + V + 吗.'),
        m('"Xin đợi một chút." Câu nào đúng?', ['请等一下儿。', '请等一点儿。', '请一下儿等。', '请等一块儿。'], 0, 'V + 一下儿. 一点儿 nói về lượng.'),
        m('他是不是在睡觉？ Anh ấy đang tắm. Đáp thế nào?', ['是，他在洗澡呢。', '不在，他洗澡了呢。', '不是，他在洗澡呢。', '没，他洗澡吗。'], 2, 'Đính chính: 不是，他在….'),
        m('"Sao bạn không đi?" Câu nào đúng?', ['你不去为什么吗？', '为什么你去不？', '你因为不去？', '你为什么不去？'], 3, '为什么 đứng trước 不 + động từ.'),
        m('Câu nào nói về **thói quen**?', ['我在跑步呢。', '我跑步了。', '我每天都跑步。', '我还没跑步呢。'], 2, '每天 = mỗi ngày. Ba câu kia: đang, đã, chưa.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b16-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 16 — 12 chữ: 女 手 开 正 打 奶 关 男 画 孩 站 笑',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán về người và việc đang làm; nhận ra bộ 扌 (tay) và phân biệt chắc các cặp 开 – 关, 手 – 毛, 奶 – 好.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 16. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Chữ mới gắn với từ bạn đã nói: **手**机, **打**球, **奶奶**, 车**站**, **开**车 và cả câu 他**正**在….',
        '**Bộ 扌** (tay) là chữ 手 thu gọn, đứng bên trái các chữ chỉ việc làm bằng tay: **打**, cả chữ 找 bạn đã gặp cũng có 扌.',
        '**Bộ 女** (phụ nữ) đứng trong **奶** và trong 好, 她, 妈, 姐, 妹 đã học.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 16',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['女', 'nǚ', 'NỮ', '女 (nữ — phụ nữ)', '3', 'nữ', '女的 · 女孩儿'],
        ['手', 'shǒu', 'THỦ', '手 (thủ — tay)', '4', 'tay', '手机 · 洗手'],
        ['开', 'kāi', 'KHAI', '廾 (củng — chắp tay)', '4', 'mở; lái', '开门 · 开车'],
        ['正', 'zhèng', 'CHÍNH', '止 (chỉ — dừng)', '5', 'đúng, ngay', '正在'],
        ['打', 'dǎ', 'ĐẢ', '扌 (thủ — tay)', '5', 'đánh, chơi (bóng)', '打球'],
        ['奶', 'nǎi', 'NÃI', '女 (nữ — phụ nữ)', '5', 'sữa; bà', '牛奶 · 奶奶'],
        ['关', 'guān', 'QUAN', '丷 (hai nét phẩy)', '6', 'đóng, tắt', '关门'],
        ['男', 'nán', 'NAM', '田 (điền — ruộng)', '7', 'nam', '男的 · 男孩儿'],
        ['画', 'huà', 'HOẠ', '田 (điền — ruộng)', '8', 'vẽ; tranh', '画画儿'],
        ['孩', 'hái', 'HÀI', '子 (tử — con)', '9', 'trẻ em', '孩子 · 女孩儿'],
        ['站', 'zhàn', 'TRẠM', '立 (lập — đứng)', '10', 'đứng; bến, ga', '车站 · 站在门口'],
        ['笑', 'xiào', 'TIẾU', '竹 (trúc — tre)', '10', 'cười', '笑了'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**女**: người phụ nữ ngồi, hai tay đan trước mặt.',
        '**手**: bàn tay với các ngón xoè ra và cổ tay cong ở dưới.',
        '**开**: hai tay kéo then cửa ra, cửa **mở**.',
        '**正** = **一** (đích) + **止** (dừng): dừng **đúng** ở vạch.',
        '**打** = **扌** (tay) + **丁** (cái đinh): tay cầm búa **đánh** vào đinh.',
        '**奶** = **女** (phụ nữ) + **乃** (gợi âm nǎi): người phụ nữ cho **sữa**, người **bà**.',
        '**关**: hai cánh cửa phía trên đóng lại, then **天** chặn ngang.',
        '**男** = **田** (ruộng) + **力** (sức): người dùng sức ngoài ruộng, **nam**.',
        '**画**: khung tranh, bên trong là thửa ruộng đang **vẽ**.',
        '**孩** = **子** (con) + **亥** (gợi âm hài): **đứa trẻ**.',
        '**站** = **立** (đứng) + **占** (chiếm chỗ): **đứng** giữ một chỗ.',
        '**笑** = **竹** (tre) + **夭**: tre nghiêng trong gió như người **cười** nghiêng ngả.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**手 ↔ 毛**: nét cuối của 手 móc sang trái, của 毛 (hào, Bài 8) móc sang phải.',
        '**开 ↔ 关**: hai chữ trái nghĩa. 开 có 4 nét, 关 có hai nét phẩy ở trên và 6 nét.',
        '**奶 ↔ 她 ↔ 好**: cùng có 女 bên trái. Bên phải lần lượt là 乃, 也, 子.',
        '**站 ↔ 占**: 占 chỉ là phần bên phải. Thêm 立 mới thành "đứng".',
        '**男 ↔ 累**: cùng có 田 ở trên. 男 dưới là 力, 累 (mệt) dưới là 糸.',
        '**孩 ↔ 该**: khi học tiếp sẽ gặp 该; cứ thấy 子 bên trái là "trẻ em".',
      ],
    },
    {
      t: 'readkanji',
      id: 'b16-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 呢 đọc nhẹ; 在 đọc zài), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{他|tā}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Tā zài zuò shénme ne?', vi: 'Anh ấy đang làm gì?' },
        { text: '{妈妈|māma}{在|zài}{做饭|zuòfàn}。', ro: 'Māma zài zuòfàn.', vi: 'Mẹ đang nấu cơm.' },
        { text: '{我|wǒ}{正在|zhèngzài}{开车|kāichē}。', ro: 'Wǒ zhèngzài kāichē.', vi: 'Tôi đang lái xe.' },
        { text: '{请|qǐng}{开|kāi}{门|mén}！', ro: 'Qǐng kāi mén!', vi: 'Xin mở cửa!' },
        { text: '{那|nà}{个|ge}{男|nán}{的|de}{是|shì}{谁|shéi}？', ro: 'Nà ge nán de shì shéi?', vi: 'Người đàn ông kia là ai?' },
        { text: '{女孩儿|nǚháir}{在|zài}{画|huà}{画儿|huàr}。', ro: 'Nǚháir zài huà huàr.', vi: 'Cô bé đang vẽ tranh.' },
        { text: '{他|tā}{没|méi}{在|zài}{睡觉|shuìjiào}。', ro: 'Tā méi zài shuìjiào.', vi: 'Anh ấy không ngủ.' },
        { text: '{她|tā}{在|zài}{笑|xiào}{什么|shénme}？', ro: 'Tā zài xiào shénme?', vi: 'Cô ấy cười gì thế?' },
        { text: '{我|wǒ}{在|zài}{车站|chēzhàn}{等|děng}{你|nǐ}。', ro: 'Wǒ zài chēzhàn děng nǐ.', vi: 'Tôi đợi bạn ở bến xe.' },
        { text: '{奶奶|nǎinai}{在|zài}{看|kàn}{电视|diànshì}{呢|ne}。', ro: 'Nǎinai zài kàn diànshì ne.', vi: 'Bà đang xem ti vi.' },
        { text: '{他们|tāmen}{在|zài}{打球|dǎqiú}。', ro: 'Tāmen zài dǎqiú.', vi: 'Họ đang chơi bóng.' },
        { text: '{先|xiān}{洗|xǐ}{手|shǒu}，{再|zài}{吃饭|chīfàn}。', ro: 'Xiān xǐ shǒu, zài chīfàn.', vi: 'Rửa tay trước rồi ăn cơm.' },
        { text: '{天气|tiānqì}{冷|lěng}，{关|guān}{门|mén}！', ro: 'Tiānqì lěng, guān mén!', vi: 'Trời lạnh, đóng cửa vào!' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['女生', 'nǚshēng', 'NỮ SINH', 'nữ sinh (từ mở rộng)'],
        ['男生', 'nánshēng', 'NAM SINH', 'nam sinh (từ mở rộng)'],
        ['开学', 'kāixué', 'KHAI HỌC', 'khai giảng (từ mở rộng)'],
        ['开关', 'kāiguān', 'KHAI QUAN', 'công tắc (từ mở rộng)'],
        ['画家', 'huàjiā', 'HOẠ GIA', 'hoạ sĩ (từ mở rộng)'],
        ['水手', 'shuǐshǒu', 'THUỶ THỦ', 'thuỷ thủ (từ mở rộng)'],
        ['正门', 'zhèngmén', 'CHÍNH MÔN', 'cổng chính (từ mở rộng)'],
        ['好笑', 'hǎoxiào', 'HẢO TIẾU', 'buồn cười (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b16-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn tả người đang làm gì. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{现在|xiànzài}{是|shì}{晚上|wǎnshang}{八|bā}{点|diǎn}。{大伟|Dàwěi}{在|zài}{洗澡|xǐzǎo}，{王明|Wáng Míng}{在|zài}{门口|ménkǒu}{等|děng}{他|tā}。{兰兰|Lánlan}{在|zài}{写|xiě}{作业|zuòyè}，{安娜|Ānnà}{在|zài}{看|kàn}{书|shū}。', ro: 'Xiànzài shì wǎnshang bā diǎn. Dàwěi zài xǐzǎo, Wáng Míng zài ménkǒu děng tā. Lánlan zài xiě zuòyè, Ānnà zài kàn shū.', vi: 'Bây giờ là tám giờ tối. Đại Vĩ đang tắm, Vương Minh đợi cậu ấy ở cửa. Lan đang làm bài tập, Anna đang đọc sách.' },
        { text: '{这|zhè}{是|shì}{我|wǒ}{家|jiā}{的|de}{照片|zhàopiàn}。{奶奶|nǎinai}{在|zài}{做饭|zuòfàn}，{妈妈|māma}{在|zài}{帮|bāng}{她|tā}。{爷爷|yéye}{在|zài}{和|hé}{我|wǒ}{哥哥|gēge}{说话|shuōhuà}。{那|nà}{个|ge}{女孩儿|nǚháir}{是|shì}{我|wǒ}{妹妹|mèimei}，{她|tā}{在|zài}{画|huà}{画儿|huàr}{呢|ne}。', ro: 'Zhè shì wǒ jiā de zhàopiàn. Nǎinai zài zuòfàn, māma zài bāng tā. Yéye zài hé wǒ gēge shuōhuà. Nà ge nǚháir shì wǒ mèimei, tā zài huà huàr ne.', vi: 'Đây là ảnh nhà tôi. Bà đang nấu cơm, mẹ đang giúp bà. Ông đang nói chuyện với anh trai tôi. Cô bé kia là em gái tôi, nó đang vẽ tranh.' },
        { text: '{外边|wàibian}{在|zài}{下雪|xià xuě}。{一|yí}{个|ge}{男孩儿|nánháir}{站|zhàn}{在|zài}{车站|chēzhàn}，{他|tā}{在|zài}{等|děng}{车|chē}。{他|tā}{的|de}{手|shǒu}{很|hěn}{冷|lěng}。{你|nǐ}{看|kàn}，{他|tā}{在|zài}{笑|xiào}{呢|ne}！', ro: 'Wàibian zài xià xuě. Yí ge nánháir zhàn zài chēzhàn, tā zài děng chē. Tā de shǒu hěn lěng. Nǐ kàn, tā zài xiào ne!', vi: 'Ngoài trời đang có tuyết. Một cậu bé đứng ở bến xe, cậu đang đợi xe. Tay cậu lạnh. Bạn xem, cậu đang cười kìa!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 16',
      items: [
        m('Chữ nào nghĩa là "nam"?', ['女', '男', '孩', '画'], 1, '男 nán = nam. 女 là nữ, 孩 là trẻ em, 画 là vẽ.'),
        m('Chữ 笑 (cười) có phần trên là gì?', ['竹 (tre)', '艹 (cỏ)', '田 (ruộng)', '立 (đứng)'], 0, '笑 = 竹 + 夭.'),
        m('Trên cửa quán ghi 开门 8:00, nghĩa là:', ['8 giờ đóng cửa', 'cửa số 8', '8 giờ mở cửa', 'xe chạy lúc 8 giờ'], 2, '开门 = mở cửa. Đóng cửa là 关门.'),
        m('Âm Hán Việt của 手 là gì?', ['THỦ', 'ĐẢ', 'MAO', 'TIẾU'], 0, '手 = THỦ. ĐẢ là 打, MAO là 毛, TIẾU là 笑.'),
        m('Chữ 打 có bộ 扌. Bộ này cho biết việc làm bằng gì?', ['chân', 'miệng', 'nước', 'tay'], 3, '扌 là chữ 手 (tay) thu gọn.'),
        m('Chữ nào điền vào 车（　） để thành "bến xe"?', ['正', '站', '关', '开'], 1, '车站 = bến xe. 开车 là lái xe, nhưng 开 đứng trước.'),
        m('Chữ 男 gồm hai phần nào?', ['女 + 子', '田 + 力', '田 + 心', '立 + 占'], 1, '田 (ruộng) + 力 (sức). 女 + 子 = 好, 立 + 占 = 站.'),
        m('奶 trong 奶奶 và 牛奶: bên trái là bộ gì?', ['子', '牛', '扌', '女'], 3, '奶 = 女 + 乃.'),
        m('画家 trong bảng đoán nghĩa là:', ['hoạ sĩ', 'nhà báo', 'ngôi nhà đẹp', 'thuỷ thủ'], 0, 'HOẠ GIA = người vẽ tranh.'),
        m('Chữ nào có nhiều nét nhất?', ['正', '画', '站', '关'], 2, '站 có 10 nét. 正 5, 关 6, 画 8.'),
      ],
    },
    {
      t: 'write',
      id: 'b16-viet-chu',
      title: 'Tập viết 12 chữ của Bài 16',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 女 viết nét gập trước, nét ngang sau cùng; 手 nét cuối móc trái; 画 viết phần giữa trước, khung ngoài sau.',
      chars: ['女', '手', '开', '正', '打', '奶', '关', '男', '画', '孩', '站', '笑'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b16-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 16 — kiểu đề HSK 1',
  goal: 'Nghe ra ai đang làm gì, ở đâu, đang đợi ai và vì sao; không lẫn việc đang làm với việc đã làm hoặc sắp làm.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **ai – đang làm gì – ở đâu**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Bắt dấu hiệu: **在 / 正在 … 呢** (đang), **了** (đã), **想 / 要** (định làm). Đề hay để cả ba trong một đoạn.',
        'Nghe thấy **不是在…** thì gạch việc vừa nghe, đợi việc thật nằm ở vế sau.',
        'Phân biệt **nán** (男, nam) với **nǚ** (女, nữ), môi tròn khi đọc ü.',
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
      id: 'b16-nghe-1',
      title: 'Năm bức tranh người đang làm việc',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{他|tā}{在|zài}{睡觉|shuìjiào}{呢|ne}。', ro: 'Tā zài shuìjiào ne.', vi: 'Anh ấy đang ngủ.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{女孩儿|nǚháir}{在|zài}{跳舞|tiàowǔ}。', ro: 'Nǚháir zài tiàowǔ.', vi: 'Cô bé đang nhảy múa.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{他们|tāmen}{在|zài}{等|děng}{车|chē}。', ro: 'Tāmen zài děng chē.', vi: 'Họ đang đợi xe.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{她|tā}{在|zài}{开|kāi}{门|mén}。', ro: 'Tā zài kāi mén.', vi: 'Cô ấy đang mở cửa.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{孩子|háizi}{在|zài}{哭|kū}。', ro: 'Háizi zài kū.', vi: 'Đứa bé đang khóc.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một chàng trai nằm trên giường, mắt nhắm.', ['Đúng (√)', 'Sai (×)'], 0, '在睡觉 = đang ngủ → khớp.'),
        m('Câu 2 — Tranh: một cô bé cầm bút màu, tô bức tranh.', ['Đúng (√)', 'Sai (×)'], 1, '跳舞 = nhảy múa. Vẽ tranh là 画画儿.'),
        m('Câu 3 — Tranh: ba người đứng ở bến, nhìn về phía đường.', ['Đúng (√)', 'Sai (×)'], 0, '在等车 = đang đợi xe → khớp.'),
        m('Câu 4 — Tranh: một cô gái đang rửa tay ở bồn.', ['Đúng (√)', 'Sai (×)'], 1, '开门 = mở cửa. Rửa tay là 洗手.'),
        m('Câu 5 — Tranh: một em bé cười toe, tay cầm bóng.', ['Đúng (√)', 'Sai (×)'], 1, '哭 = khóc. Cười là 笑.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b16-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh: đang làm gì, ở đâu.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{弟弟|dìdi}{在|zài}{写|xiě}{作业|zuòyè}{吗|ma}？', ro: 'Nǐ dìdi zài xiě zuòyè ma?', vi: 'Em trai bạn đang làm bài tập à?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{不|bú}{是|shì}，{他|tā}{在|zài}{玩儿|wánr}{游戏|yóuxì}{呢|ne}。', ro: 'Bú shì, tā zài wánr yóuxì ne.', vi: 'Không, nó đang chơi game.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{在|zài}{哪儿|nǎr}{等|děng}{我|wǒ}？', ro: 'Nǐ zài nǎr děng wǒ?', vi: 'Bạn đợi tôi ở đâu?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{我|wǒ}{在|zài}{电影院|diànyǐngyuàn}{门口|ménkǒu}。', ro: 'Wǒ zài diànyǐngyuàn ménkǒu.', vi: 'Tôi ở cửa rạp chiếu phim.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{那边|nàbiān}{的|de}{女|nǚ}{的|de}{是|shì}{你|nǐ}{姐姐|jiějie}{吗|ma}？', ro: 'Nàbiān de nǚ de shì nǐ jiějie ma?', vi: 'Người phụ nữ đằng kia là chị bạn à?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{对|duì}，{她|tā}{在|zài}{和|hé}{我|wǒ}{妈妈|māma}{聊天儿|liáotiānr}。', ro: 'Duì, tā zài hé wǒ māma liáotiānr.', vi: 'Đúng, chị đang nói chuyện với mẹ tôi.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{为什么|wèi shénme}{不|bú}{去|qù}{打球|dǎqiú}？', ro: 'Nǐ wèi shénme bú qù dǎqiú?', vi: 'Sao bạn không đi chơi bóng?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{因为|yīnwèi}{外边|wàibian}{正在|zhèngzài}{下雨|xià yǔ}。', ro: 'Yīnwèi wàibian zhèngzài xià yǔ.', vi: 'Vì ngoài trời đang mưa.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Em trai đang làm gì?', ['làm bài tập', 'chơi game', 'xem ti vi'], 1, '不是，他在玩儿游戏呢.'),
        m('Cặp 2: Người nam đang ở đâu?', ['cửa rạp chiếu phim', 'trong rạp chiếu phim', 'cổng trường'], 0, '在电影院门口: 门口 là chỗ trước cửa.'),
        m('Cặp 3: Người chị đang làm gì?', ['đợi bạn', 'nấu cơm với mẹ', 'nói chuyện với mẹ'], 2, '她在和我妈妈聊天儿.'),
        m('Cặp 4: Vì sao người nam không đi chơi bóng?', ['anh ấy mệt', 'trời đang mưa', 'anh ấy không biết chơi'], 1, '因为外边正在下雨.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Đại Vĩ tìm Vương Minh' },
    {
      t: 'listen',
      id: 'b16-nghe-3',
      title: 'Đại Vĩ gặp Lan ở cổng thư viện',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{兰兰|Lánlan}，{你|nǐ}{站|zhàn}{在|zài}{这儿|zhèr}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Lánlan, nǐ zhàn zài zhèr zuò shénme ne?', vi: 'Lan, bạn đứng đây làm gì thế?' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{在|zài}{等|děng}{安娜|Ānnà}。{她|tā}{在|zài}{里边|lǐbian}{找|zhǎo}{书|shū}{呢|ne}。', ro: 'Wǒ zài děng Ānnà. Tā zài lǐbian zhǎo shū ne.', vi: 'Mình đang đợi Anna. Bạn ấy đang tìm sách ở trong.' },
        { who: '大伟', voice: 'zh-nam', text: '{你|nǐ}{看见|kànjiàn}{王明|Wáng Míng}{了|le}{吗|ma}？{我|wǒ}{在|zài}{找|zhǎo}{他|tā}。', ro: 'Nǐ kànjiàn Wáng Míng le ma? Wǒ zài zhǎo tā.', vi: 'Bạn có thấy Vương Minh không? Mình đang tìm cậu ấy.' },
        { who: '兰兰', voice: 'zh-nu', text: '{看见|kànjiàn}{了|le}。{他|tā}{刚才|gāngcái}{在|zài}{这儿|zhèr}，{现在|xiànzài}{他|tā}{去|qù}{打球|dǎqiú}{了|le}。', ro: 'Kànjiàn le. Tā gāngcái zài zhèr, xiànzài tā qù dǎqiú le.', vi: 'Có thấy. Vừa nãy cậu ấy ở đây, bây giờ cậu ấy đi chơi bóng rồi.' },
        { who: '大伟', voice: 'zh-nam', text: '{打球|dǎqiú}？{我们|wǒmen}{四|sì}{点|diǎn}{要|yào}{学|xué}{英语|Yīngyǔ}！', ro: 'Dǎqiú? Wǒmen sì diǎn yào xué Yīngyǔ!', vi: 'Chơi bóng á? Bốn giờ bọn mình phải học tiếng Anh mà!' },
        { who: '兰兰', voice: 'zh-nu', text: '{现在|xiànzài}{三|sān}{点|diǎn}{半|bàn}，{你|nǐ}{等|děng}{一会儿|yíhuìr}。{你|nǐ}{在|zài}{笑|xiào}{什么|shénme}？', ro: 'Xiànzài sān diǎn bàn, nǐ děng yíhuìr. Nǐ zài xiào shénme?', vi: 'Bây giờ ba rưỡi, bạn đợi một lát. Bạn cười gì thế?' },
        { who: '大伟', voice: 'zh-nam', text: '{因为|yīnwèi}{我|wǒ}{也|yě}{想|xiǎng}{去|qù}{打球|dǎqiú}！', ro: 'Yīnwèi wǒ yě xiǎng qù dǎqiú!', vi: 'Vì mình cũng muốn đi chơi bóng!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('兰兰在做什么呢？', ['找书', '等安娜', '找王明'], 1, '我在等安娜. 找书 là việc của Anna, 找王明 là việc của Đại Vĩ.'),
        m('安娜在哪儿？', ['图书馆里边', '学校门口', '宿舍'], 0, 'Lan đứng ở cổng thư viện, Anna 在里边找书.'),
        m('王明现在在做什么？', ['学英语', '等大伟', '打球'], 2, '他去打球了. Học tiếng Anh là việc lúc bốn giờ.'),
        m('现在几点？', ['四点', '两点半', '三点半'], 2, '现在三点半; 四点 là giờ học.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Anna tả lớp học lúc ra chơi' },
    {
      t: 'listen',
      id: 'b16-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Anna tập kể bằng tiếng Trung, như đang nói chuyện với mẹ. Ghi tên từng người và việc đang làm.',
      lines: [
        { who: '安娜', voice: 'zh-nu', text: '{妈妈|māma}，{我|wǒ}{在|zài}{学校|xuéxiào}{呢|ne}。{我们|wǒmen}{现在|xiànzài}{休息|xiūxi}{二十|èrshí}{分钟|fēnzhōng}。', ro: 'Māma, wǒ zài xuéxiào ne. Wǒmen xiànzài xiūxi èrshí fēnzhōng.', vi: 'Mẹ ơi, con đang ở trường. Bây giờ chúng con nghỉ hai mươi phút.' },
        { who: '安娜', voice: 'zh-nu', text: '{兰兰|Lánlan}{在|zài}{我|wǒ}{后边|hòubian}，{她|tā}{在|zài}{写|xiě}{汉字|Hànzì}。', ro: 'Lánlan zài wǒ hòubian, tā zài xiě Hànzì.', vi: 'Lan ở phía sau con, bạn ấy đang viết chữ Hán.' },
        { who: '安娜', voice: 'zh-nu', text: '{大伟|Dàwěi}{没|méi}{在|zài}{学习|xuéxí}，{他|tā}{在|zài}{睡觉|shuìjiào}！{因为|yīnwèi}{他|tā}{昨天|zuótiān}{晚上|wǎnshang}{十二|shí\'èr}{点|diǎn}{睡觉|shuìjiào}。', ro: "Dàwěi méi zài xuéxí, tā zài shuìjiào! Yīnwèi tā zuótiān wǎnshang shí'èr diǎn shuìjiào.", vi: 'Đại Vĩ không học, cậu ấy đang ngủ! Vì tối qua mười hai giờ cậu ấy mới ngủ.' },
        { who: '安娜', voice: 'zh-nu', text: '{王明|Wáng Míng}{在|zài}{门口|ménkǒu}{和|hé}{老师|lǎoshī}{说话|shuōhuà}。{李老师|Lǐ lǎoshī}{在|zài}{笑|xiào}。', ro: 'Wáng Míng zài ménkǒu hé lǎoshī shuōhuà. Lǐ lǎoshī zài xiào.', vi: 'Vương Minh đang nói chuyện với cô giáo ở cửa. Cô Lý đang cười.' },
        { who: '安娜', voice: 'zh-nu', text: '{外边|wàibian}{有|yǒu}{很|hěn}{多|duō}{人|rén}{在|zài}{跑步|pǎobù}。{今天|jīntiān}{是|shì}{晴天|qíngtiān}，{不|bù}{冷|lěng}。{妈妈|māma}，{你|nǐ}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Wàibian yǒu hěn duō rén zài pǎobù. Jīntiān shì qíngtiān, bù lěng. Māma, nǐ zài zuò shénme ne?', vi: 'Ngoài kia có nhiều người đang chạy bộ. Hôm nay trời nắng, không lạnh. Mẹ đang làm gì thế?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('安娜现在在哪儿？', ['学校', '宿舍', '家'], 0, '我在学校呢.'),
        m('谁在写汉字？', ['大伟', '兰兰', '安娜'], 1, '兰兰…在写汉字.'),
        m('大伟为什么睡觉？', ['因为昨天睡觉很晚', '因为他没有课', '因为天气不好'], 0, '昨天晚上十二点睡觉 = đi ngủ muộn.'),
        m('王明在和谁说话？', ['大伟', '安娜的妈妈', '李老师'], 2, '王明在门口和老师说话. Mẹ là người Anna đang nói chuyện.'),
        m('外边的人在做什么？', ['打球', '跑步', '等车'], 1, '外边有很多人在跑步.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b16-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 16 — bây giờ mọi người đang làm gì',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về việc đang làm; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tả một bức ảnh nhà mình trong 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **在 zài** (thẳng lưỡi) · **正在 zhèngzài** (cong rồi thẳng) · **女 nǚ** (môi tròn) · **等 děng** · **一下儿 yíxiàr** · **为什么 wèi shénme**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 16.',
        'Cuối bài: trả lời 5 câu hỏi về **việc quanh bạn lúc này** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b16-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{等|děng}{一下儿|yíxiàr}！', ipa: 'Děng yíxiàr!', vi: 'Đợi một chút! — yíxiàr: 2–4' },
        { text: '{你|nǐ}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ipa: 'Nǐ zài zuò shénme ne?', vi: 'Bạn đang làm gì? — zài zuò 4–4' },
        { text: '{我|wǒ}{在|zài}{看|kàn}{书|shū}{呢|ne}。', ipa: 'Wǒ zài kàn shū ne.', vi: 'Tôi đang đọc sách. — ne nhẹ' },
        { text: '{他|tā}{正在|zhèngzài}{洗澡|xǐzǎo}。', ipa: 'Tā zhèngzài xǐzǎo.', vi: 'Anh ấy đang tắm. — zhèngzài 4–4' },
        { text: '{我|wǒ}{没|méi}{在|zài}{睡觉|shuìjiào}。', ipa: 'Wǒ méi zài shuìjiào.', vi: 'Tôi có ngủ đâu. — méi zài 2–4' },
        { text: '{你|nǐ}{在|zài}{等|děng}{谁|shéi}？', ipa: 'Nǐ zài děng shéi?', vi: 'Bạn đang đợi ai? — děng shéi 3–2' },
        { text: '{你|nǐ}{为什么|wèi shénme}{笑|xiào}？', ipa: 'Nǐ wèi shénme xiào?', vi: 'Sao bạn cười? — wèi shénme' },
        { text: '{她|tā}{在|zài}{和|hé}{朋友|péngyou}{聊天儿|liáotiānr}。', ipa: 'Tā zài hé péngyou liáotiānr.', vi: 'Cô ấy đang nói chuyện với bạn. — liáotiānr 2–1' },
        { text: '{那|nà}{个|ge}{女孩儿|nǚháir}{是|shì}{谁|shéi}？', ipa: 'Nà ge nǚháir shì shéi?', vi: 'Cô bé kia là ai? — nǚháir: môi tròn' },
        { text: '{请|qǐng}{坐|zuò}{一会儿|yíhuìr}。', ipa: 'Qǐng zuò yíhuìr.', vi: 'Mời ngồi một lát. — yíhuìr' },
        { text: '{因为|yīnwèi}{外边|wàibian}{在|zài}{下雨|xià yǔ}。', ipa: 'Yīnwèi wàibian zài xià yǔ.', vi: 'Vì ngoài trời đang mưa. — yīnwèi 1–4' },
        { text: '{他|tā}{不|bú}{是|shì}{在|zài}{学习|xuéxí}，{是|shì}{在|zài}{玩儿|wánr}{游戏|yóuxì}。', ipa: 'Tā bú shì zài xuéxí, shì zài wánr yóuxì.', vi: 'Anh ấy không học, đang chơi game. — bú shì' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu tả việc đang làm',
      items: [
        '**在 zài** đọc rõ thanh 4 nhưng ngắn, trọng âm nằm ở động từ phía sau.',
        '**正 zhèng – 在 zài**: chữ trước cong lưỡi, chữ sau thẳng lưỡi. Tập chậm cho lưỡi quen.',
        '**女 nǚ ↔ 怒 nù**: 女 môi tròn mà lưỡi ở vị trí chữ "i". Đừng đọc thành "nụ".',
        '**一下儿, 一会儿**: 一 đọc **yí**, đuôi 儿 cuốn lưỡi nhẹ.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Tả tranh là dạng nói hay gặp: "trong tranh có ai, đang làm gì, ở đâu". Đọc mẫu đối đáp dưới đây, giám khảo đưa thí sinh xem một tấm ảnh.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{看|kàn}{这|zhè}{张|zhāng}{照片|zhàopiàn}。{照片|zhàopiàn}{里|li}{有|yǒu}{几|jǐ}{个|ge}{人|rén}？', ro: 'Nǐ kàn zhè zhāng zhàopiàn. Zhàopiàn li yǒu jǐ ge rén?', vi: 'Em xem tấm ảnh này. Trong ảnh có mấy người?' },
        { who: 'Thí sinh', role: 'candidate', text: '{有|yǒu}{三|sān}{个|ge}{人|rén}。', ro: 'Yǒu sān ge rén.', vi: 'Có ba người ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{那|nà}{个|ge}{男|nán}{的|de}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Nà ge nán de zài zuò shénme ne?', vi: 'Người đàn ông kia đang làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{他|tā}{站|zhàn}{在|zài}{门口|ménkǒu}，{他|tā}{在|zài}{等|děng}{人|rén}{呢|ne}。', ro: 'Tā zhàn zài ménkǒu, tā zài děng rén ne.', vi: 'Anh ấy đứng ở cửa, đang đợi người ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{两|liǎng}{个|ge}{孩子|háizi}{在|zài}{学习|xuéxí}{吗|ma}？', ro: 'Liǎng ge háizi zài xuéxí ma?', vi: 'Hai đứa trẻ đang học à?' },
        { who: 'Thí sinh', role: 'candidate', text: '{没有|méiyǒu}，{男孩儿|nánháir}{在|zài}{跑|pǎo}，{女孩儿|nǚháir}{在|zài}{画|huà}{画儿|huàr}。', ro: 'Méiyǒu, nánháir zài pǎo, nǚháir zài huà huàr.', vi: 'Không ạ, cậu bé đang chạy, cô bé đang vẽ tranh.' },
        { who: 'Giám khảo', role: 'examiner', text: '{女孩儿|nǚháir}{为什么|wèi shénme}{笑|xiào}？', ro: 'Nǚháir wèi shénme xiào?', vi: 'Vì sao cô bé cười?' },
        { who: 'Thí sinh', role: 'candidate', text: '{因为|yīnwèi}{她|tā}{很|hěn}{喜欢|xǐhuan}{画|huà}{画儿|huàr}。', ro: 'Yīnwèi tā hěn xǐhuan huà huàr.', vi: 'Vì cô bé rất thích vẽ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{妈妈|māma}{现在|xiànzài}{在|zài}{做|zuò}{什么|shénme}？', ro: 'Nǐ māma xiànzài zài zuò shénme?', vi: 'Mẹ em bây giờ đang làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{妈妈|māma}{正在|zhèngzài}{上班|shàngbān}。', ro: 'Wǒ māma zhèngzài shàngbān.', vi: 'Mẹ em đang đi làm ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi tả tranh',
      items: [
        'Nói theo thứ tự **ai → ở đâu → đang làm gì**: 女孩儿在外边跑步呢。 Nǚháir zài wàibian pǎobù ne.',
        'Không biết tên thì nói 一个男的 yí ge nán de, 一个女孩儿 yí ge nǚháir.',
        'Chưa chắc việc gì đang diễn ra, dùng 我觉得他在等人。 Wǒ juéde tā zài děng rén. (Em nghĩ anh ấy đang đợi người.)',
        'Bí ý thì xin thêm chút thời gian: 请等一下儿，我想一下儿。 Qǐng děng yíxiàr, wǒ xiǎng yíxiàr.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình lúc này**, rồi nghe lại xem 在 đã đứng trước động từ chưa. Sau đó mở một tấm ảnh gia đình và nói liền 40 giây: **trong ảnh có mấy người → từng người là ai → đang làm gì → ở đâu → vì sao bạn thích tấm ảnh này**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{现在|xiànzài}{在|zài}{做|zuò}{什么|shénme}{呢|ne}？', ro: 'Nǐ xiànzài zài zuò shénme ne?', vi: 'Bây giờ bạn đang làm gì? → 我在学习汉语呢。' },
        { en: '{你|nǐ}{旁边|pángbiān}{有|yǒu}{人|rén}{吗|ma}？{他|tā}{在|zài}{做|zuò}{什么|shénme}？', ro: 'Nǐ pángbiān yǒu rén ma? Tā zài zuò shénme?', vi: 'Bên cạnh bạn có ai không? Người đó đang làm gì? → 有，他在… / 没有人。' },
        { en: '{外边|wàibian}{在|zài}{下雨|xià yǔ}{吗|ma}？', ro: 'Wàibian zài xià yǔ ma?', vi: 'Ngoài trời có đang mưa không? → 对，在下雨 / 没在下雨。' },
        { en: '{你|nǐ}{妈妈|māma}{现在|xiànzài}{在|zài}{做|zuò}{什么|shénme}？', ro: 'Nǐ māma xiànzài zài zuò shénme?', vi: 'Mẹ bạn bây giờ đang làm gì? → 我妈妈在…呢。' },
        { en: '{你|nǐ}{为什么|wèi shénme}{学|xué}{汉语|Hànyǔ}？', ro: 'Nǐ wèi shénme xué Hànyǔ?', vi: 'Vì sao bạn học tiếng Trung? → 因为我….' },
      ],
    },
    {
      t: 'speak',
      id: 'b16-noi-ghi-am',
      part: '1',
      questions: ['你现在在做什么呢？', '你旁边有人吗？他在做什么？', '外边在下雨吗？', '你妈妈现在在做什么？', '你为什么学汉语？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b16-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 16 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 16: nói và hỏi việc đang diễn ra, phủ định bằng 没在, phân biệt ba việc của 在, dùng 一下儿 / 一会儿 và hỏi đáp lý do.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu "đang" nhận cả 在 lẫn 正在, có hoặc không có 呢.',
        'Ô pinyin: gõ **có dấu** (zhèngzài) hoặc **dạng số** (zheng4zai4).',
        'Công thức cốt lõi: **在 / 正在 + V + 呢** · **没在 + V** · **在做什么呢？** · **在 + nơi + V + 呢** · **V + 一下儿** · **为什么…因为…**.',
        'Đạt ≥ 80% → sang **Bài 17** (gọi điện thoại, rủ đi chơi). Dưới 70% → ôn kỹ Ngữ pháp ② (没在) và ④ (ba việc của 在).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b16-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '在 / 正在 + V + 呢 · 没在 · 在 + nơi + V · 一下儿 · 为什么 / 因为',
      items: [
        { q: 'Bạn đang làm gì?', answers: ['你在做什么呢？', '你在做什么？', '你在干什么呢？', '你在干什么？', '你正在做什么？', '你正在做什么呢？', '你做什么呢？'], hint: '在 · 做什么 · 呢' },
        { q: 'Anh ấy đang ngủ.', answers: ['他在睡觉呢。', '他在睡觉。', '他正在睡觉。', '他正在睡觉呢。', '他睡觉呢。'], hint: '在 · 睡觉' },
        { q: 'Bà đang nấu cơm.', answers: ['奶奶在做饭呢。', '奶奶在做饭。', '奶奶正在做饭。', '奶奶正在做饭呢。', '奶奶做饭呢。'], hint: '奶奶 · 在 · 做饭' },
        { q: 'Tôi có ngủ đâu. (lúc này không ngủ)', answers: ['我没在睡觉。', '我没有在睡觉。', '我不是在睡觉。'], hint: '没在 · 睡觉' },
        { q: 'Bạn đang đợi ai?', answers: ['你在等谁？', '你在等谁呢？', '你正在等谁？', '你等谁呢？'], hint: '在 · 等 · 谁' },
        { q: 'Tôi đợi bạn ở cửa.', answers: ['我在门口等你。'], hint: '在门口 · 等你' },
        { q: 'Cô bé đang vẽ tranh.', answers: ['女孩儿在画画儿呢。', '女孩儿在画画儿。', '女孩儿正在画画儿。', '女孩儿正在画画儿呢。', '女孩儿画画儿呢。', '那个女孩儿在画画儿。', '那个女孩儿在画画儿呢。'], hint: '女孩儿 · 在 · 画画儿' },
        { q: 'Xin đợi một chút.', answers: ['请等一下儿。', '请等一会儿。', '请您等一下儿。', '请你等一下儿。'], hint: '请 · 等 · một chút' },
        { q: 'Ngoài trời đang mưa.', answers: ['外边在下雨。', '外边正在下雨。', '外边在下雨呢。', '外边正在下雨呢。', '外边下雨呢。'], hint: '外边 · 在 · 下雨' },
        { q: 'Vì sao bạn cười?', answers: ['你为什么笑？', '为什么你笑？', '你为什么在笑？'], hint: '为什么 · 笑' },
        { q: 'Vì tôi thích phim Trung Quốc.', answers: ['因为我喜欢中国电影。', '因为我喜欢看中国电影。'], hint: '因为 · 喜欢 · 中国电影' },
        { q: 'Bố tôi đang họp ở công ty.', answers: ['我爸爸在公司开会呢。', '我爸爸在公司开会。', '爸爸在公司开会呢。', '爸爸在公司开会。'], hint: '在公司 · 开会 · chỉ một chữ 在' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b16-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '正在 zhèngzài · 等 děng · 一下儿 yíxiàr · 女 nǚ (gõ được cả nv3)',
      items: [
        { q: '正在 (đang)', answers: py('zhèngzài', 'zheng4zai4', 'zhèng zài', 'zheng4 zai4'), hint: '4 + 4' },
        { q: '等 (đợi)', answers: py('děng', 'deng3'), hint: 'thanh 3' },
        { q: '笑 (cười)', answers: py('xiào', 'xiao4'), hint: 'thanh 4' },
        { q: '男 (nam)', answers: py('nán', 'nan2'), hint: 'thanh 2' },
        { q: '女 (nữ)', answers: py('nǚ', 'nv3', 'nü3', 'nu:3'), hint: 'thanh 3, vần ü' },
        { q: '因为 (vì)', answers: py('yīnwèi', 'yin1wei4', 'yīn wèi', 'yin1 wei4'), hint: '1 + 4' },
        { q: '一下儿 (một chút)', answers: py('yíxiàr', 'yi2xiar4', 'yíxià', 'yi2xia4', 'yí xiàr', 'yi2 xiar4'), hint: '一 trước thanh 4' },
        { q: '门口 (cửa ra vào)', answers: py('ménkǒu', 'men2kou3', 'mén kǒu', 'men2 kou3'), hint: '2 + 3' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b16-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn chỗ đúng cho 在 (đang): ① 她 ② 听 ③ 歌 ④ 呢', ['①', '③', '②', '④'], 2, '在 đứng sau chủ ngữ, trước động từ: 她在听歌呢.'),
        m('A: 你在忙吗？ B: （　），请进！', ['不在忙了', '没在忙', '忙没在', '没忙在'], 1, 'Phủ định việc đang diễn ra: 没在 + ….'),
        m('Câu nào 在 nghĩa là "ở"?', ['客人在里边。', '客人在喝茶。', '客人在笑。', '客人在说话。'], 0, '里边 là nơi chốn. Ba câu kia sau 在 là động từ.'),
        m('Đang ăn cơm thì bạn gõ cửa rủ đi chơi. Bạn nói:', ['我吃饭了，你等了。', '我每天吃饭，你等吗？', '我正在吃饭，你等一下儿。', '我没在吃饭，你等一点儿。'], 2, '正在 nhấn đúng lúc này, 等一下儿 nhờ nhẹ nhàng.'),
        m('Câu nào **sai**?', ['他在是学生。', '他在上课。', '他是学生。', '他在学校。'], 0, '是 không đi sau 在 "đang".'),
        m('你为什么没吃早饭？ Câu đáp nào hợp?', ['在宿舍吃。', '吃了两个包子。', '七点吃。', '因为我起床很晚。'], 3, 'Hỏi lý do → 因为….'),
        m('"Một người đàn ông đứng ở cửa." Câu nào đúng?', ['一个男的在站门口。', '一个男的站在门口。', '一个男的门口在站。', '站一个男的门口在。'], 1, '站 cho phép 在 + nơi đứng sau, như 住在.'),
        m('Bạn thấy Lan nằm nhắm mắt nhưng đeo tai nghe. Vương Minh nói đúng nhất:', ['她在睡觉，没在听歌。', '她不是在睡觉，是在听歌。', '她睡觉了，听歌吗？', '她在不睡觉，听在歌。'], 1, 'Đính chính: 不是在…，是在….'),
        m('Điền: 你喝（　）水，休息一会儿。', ['一会儿', '一下', '一次', '一点儿'], 3, '水 là đồ vật nên dùng 一点儿 (một ít).'),
        m('Câu nào nghĩa là "Anh ấy vẫn đang ngủ"?', ['他还在睡觉呢。', '他还没睡觉呢。', '他已经睡觉了。', '他还想睡觉呢。'], 0, '还在 = vẫn đang. 还没 là vẫn chưa, 还想 là vẫn muốn.'),
        m('Quán ghi 正在休息. Nghĩa là:', ['Quán đang mở cửa.', 'Quán sắp mở.', 'Quán đang nghỉ.', 'Mời vào nghỉ.'], 2, '正在 + 休息 = đang nghỉ.'),
        m('A: 谁在唱歌？ B: （　）', ['唱歌在大伟。', '大伟会唱歌吗？', '在唱中国歌。', '大伟在唱歌。'], 3, 'Hỏi ai → đáp tên người ở đúng chỗ của 谁.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b16-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Họ đang nói chuyện ở cửa.', chips: ['{他们|tāmen}', '{在|zài}', '{门口|ménkǒu}', '{聊天儿|liáotiānr}', '{呢|ne}', '{吗|ma}'], answer: ['{他们|tāmen}', '{在|zài}', '{门口|ménkǒu}', '{聊天儿|liáotiānr}', '{呢|ne}'], ro: 'Tāmen zài ménkǒu liáotiānr ne.' },
        { vi: 'Người phụ nữ kia đang làm gì?', chips: ['{那|nà}', '{个|ge}', '{女|nǚ}', '{的|de}', '{在|zài}', '{做|zuò}', '{什么|shénme}', '{吗|ma}'], answer: ['{那|nà}', '{个|ge}', '{女|nǚ}', '{的|de}', '{在|zài}', '{做|zuò}', '{什么|shénme}'], ro: 'Nà ge nǚ de zài zuò shénme?' },
        { vi: 'Em trai tôi không học, nó đang chơi game.', chips: ['{我|wǒ}', '{弟弟|dìdi}', '{没|méi}', '{在|zài}', '{学习|xuéxí}', '{他|tā}', '{在|zài}', '{玩儿|wánr}', '{游戏|yóuxì}', '{了|le}'], answer: ['{我|wǒ}', '{弟弟|dìdi}', '{没|méi}', '{在|zài}', '{学习|xuéxí}', '{他|tā}', '{在|zài}', '{玩儿|wánr}', '{游戏|yóuxì}'], ro: 'Wǒ dìdi méi zài xuéxí tā zài wánr yóuxì.' },
        { vi: 'Tôi xem một chút được không?', chips: ['{我|wǒ}', '{看|kàn}', '{一下儿|yíxiàr}', '{可以|kěyǐ}', '{吗|ma}', '{呢|ne}'], answer: ['{我|wǒ}', '{看|kàn}', '{一下儿|yíxiàr}', '{可以|kěyǐ}', '{吗|ma}'], alt: [['{我|wǒ}', '{可以|kěyǐ}', '{看|kàn}', '{一下儿|yíxiàr}', '{吗|ma}']], ro: 'Wǒ kàn yíxiàr kěyǐ ma?' },
        { vi: 'Vì sao cô ấy khóc?', chips: ['{她|tā}', '{为什么|wèi shénme}', '{哭|kū}', '{吗|ma}'], answer: ['{她|tā}', '{为什么|wèi shénme}', '{哭|kū}'], ro: 'Tā wèi shénme kū?' },
        { vi: 'Vì ngoài trời đang có tuyết.', chips: ['{因为|yīnwèi}', '{外边|wàibian}', '{正在|zhèngzài}', '{下雪|xià xuě}', '{了|le}'], answer: ['{因为|yīnwèi}', '{外边|wàibian}', '{正在|zhèngzài}', '{下雪|xià xuě}'], ro: 'Yīnwèi wàibian zhèngzài xià xuě.' },
        { vi: 'Khách đang uống trà ở bên trong.', chips: ['{客人|kèrén}', '{在|zài}', '{里边|lǐbian}', '{喝|hē}', '{茶|chá}', '{呢|ne}', '{吗|ma}'], answer: ['{客人|kèrén}', '{在|zài}', '{里边|lǐbian}', '{喝|hē}', '{茶|chá}', '{呢|ne}'], ro: 'Kèrén zài lǐbian hē chá ne.' },
        { vi: 'Bạn ngồi một lát, tôi đi mở cửa.', chips: ['{你|nǐ}', '{坐|zuò}', '{一会儿|yíhuìr}', '{我|wǒ}', '{去|qù}', '{开|kāi}', '{门|mén}', '{一点儿|yìdiǎnr}'], answer: ['{你|nǐ}', '{坐|zuò}', '{一会儿|yíhuìr}', '{我|wǒ}', '{去|qù}', '{开|kāi}', '{门|mén}'], ro: 'Nǐ zuò yíhuìr wǒ qù kāi mén.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b16-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '在 trước động từ · 没在 · một chữ 在 · V + 一下儿 · 为什么 trước động từ',
      items: [
        { q: '~~我看在电视。~~ (Tôi đang xem ti vi.)', answers: ['我在看电视。', '我在看电视呢。', '我正在看电视。'], hint: '在 trước động từ' },
        { q: '~~他在没睡觉。~~ (Anh ấy không ngủ, lúc này.)', answers: ['他没在睡觉。', '他没有在睡觉。'], hint: '没 trước 在' },
        { q: '~~妈妈在在家做饭。~~ (Mẹ đang nấu cơm ở nhà.)', answers: ['妈妈在家做饭呢。', '妈妈在家做饭。'], hint: 'Một chữ 在 là đủ' },
        { q: '~~你在做什么吗？~~ (Bạn đang làm gì?)', answers: ['你在做什么呢？', '你在做什么？'], hint: 'Có 什么 rồi' },
        { q: '~~请等一点儿。~~ (Xin đợi một chút.)', answers: ['请等一下儿。', '请等一会儿。'], hint: 'Không phải số lượng đồ vật' },
        { q: '~~我在喜欢她。~~ (Tôi thích cô ấy.)', answers: ['我喜欢她。', '我很喜欢她。'], hint: '喜欢 là trạng thái' },
        { q: '~~你没来为什么？~~ (Vì sao bạn không đến?)', answers: ['你为什么没来？', '为什么你没来？', '你为什么不来？'], hint: 'Từ hỏi đứng trước động từ' },
        { q: '~~他唱歌在宿舍。~~ (Anh ấy hát ở ký túc xá.)', answers: ['他在宿舍唱歌。', '他在宿舍唱歌呢。'], hint: 'Nơi chốn đứng trước động từ' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Tối thứ Sáu ở ký túc xá',
      intro: 'Vương Minh kể lại lúc cậu sang ký túc xá tìm bạn. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{现在|xiànzài}{是|shì}{星期五|xīngqīwǔ}{晚上|wǎnshang}{七|qī}{点|diǎn}。{我|wǒ}{在|zài}{宿舍|sùshè}{门口|ménkǒu}{等|děng}{大伟|Dàwěi}，{我们|wǒmen}{要|yào}{去|qù}{看|kàn}{电影|diànyǐng}。{大伟|Dàwěi}{还|hái}{没|méi}{来|lái}，{他|tā}{在|zài}{洗澡|xǐzǎo}{呢|ne}。' },
        { label: 'B', text: '{兰兰|Lánlan}{和|hé}{安娜|Ānnà}{也|yě}{在|zài}。{兰兰|Lánlan}{在|zài}{画|huà}{画儿|huàr}，{她|tā}{画|huà}{了|le}{一|yí}{个|ge}{男孩儿|nánháir}，{那|nà}{个|ge}{男孩儿|nánháir}{在|zài}{打球|dǎqiú}。{安娜|Ānnà}{说|shuō}：“{这|zhè}{是|shì}{大伟|Dàwěi}！”{我们|wǒmen}{都|dōu}{笑|xiào}{了|le}。' },
        { label: 'C', text: '{七|qī}{点|diǎn}{十|shí}{分|fēn}，{大伟|Dàwěi}{来|lái}{了|le}。{他|tā}{问|wèn}：“{你们|nǐmen}{为什么|wèi shénme}{笑|xiào}？”{兰兰|Lánlan}{说|shuō}：“{因为|yīnwèi}{你|nǐ}{在|zài}{画儿|huàr}{里|li}{呢|ne}！”{大伟|Dàwěi}{看|kàn}{了|le}{一会儿|yíhuìr}，{说|shuō}：“{真|zhēn}{好看|hǎokàn}！{可以|kěyǐ}{送|sòng}{我|wǒ}{吗|ma}？”' },
      ],
    },
    {
      t: 'mcq',
      id: 'b16-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('王明在等谁？', ['兰兰', '安娜', '大伟'], 2, 'Đoạn A: 我在宿舍门口等大伟.'),
        m('七点的时候大伟在做什么？', ['洗澡', '打球', '看电影'], 0, 'Đoạn A: 他在洗澡呢. 打球 là cậu bé trong tranh, 看电影 là việc sắp làm.'),
        m('兰兰画了什么？', ['一个女孩儿', '一个男孩儿', '宿舍的门口'], 1, 'Đoạn B: 她画了一个男孩儿.'),
        m('他们为什么笑？', ['因为画儿里的男孩儿是大伟', '因为大伟来晚了，他很累', '因为他们看的电影很有意思'], 0, 'Đoạn B–C: Anna nói 这是大伟, Lan nói 你在画儿里呢.'),
        m('Câu nào **đúng** với bài đọc?', ['Đại Vĩ không thích bức tranh.', 'Mọi người đang xem phim.', 'Đại Vĩ muốn có bức tranh.'], 2, 'Đoạn C: 真好看！可以送我吗？ (Tặng mình được không?)'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 16',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 16', 'Sang Bài 17 (gọi điện thoại, rủ đi chơi). Gọi 📞 CuongMini kể xem mọi người trong nhà đang làm gì.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Cùng một việc, ba thời điểm" và bảng "一下儿, 一会儿, 一点儿".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② (没在 + V) và ④ (在 "ở" hay "đang"), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_16: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
