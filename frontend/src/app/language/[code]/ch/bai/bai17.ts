/**
 * Bài 17 — HSK 1 · 打电话: gọi điện, 给 + người + V, 跟/和…一起, 吧, hỏi ý 怎么样/行吗, hẹn giờ và chỗ, 那…吧 (khoá CH).
 *
 * Phạm vi: từ Bài 1–16 + 打电话, 告诉, 打开, 吧, 一起, 一块儿, 跟, 行, 没事儿, 不用, 马上, 上次, 下次, 下个星期, 地点, 商场, 门票, 最好, 帮忙, 忘记, 进来, 出来.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 喂, 接, 位, 发, 短信, 没问题, 有空儿, 公园.
 * Chưa dùng 要是/如果, 就, 应该 (Bài 18), 有点儿 (Bài 18), 但是 (Bài 20).
 *
 * Quy ước pinyin như Bài 0–16. 喂 ghi wéi (nghe điện thoại; từ điển wèi); 一起 yìqǐ, 一块儿 yíkuàir; 告诉 gàosu.
 *
 * Nhân vật như Bài 16. Sự thật mới chốt ở Bài 17: cả nhóm đi công viên một thứ Bảy, Đại Vĩ quên giờ nên đến muộn.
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
  id: 'b17-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 喂，你好！— Gọi điện, rủ đi chơi, đổi giờ hẹn',
  goal: 'Mở đầu và kết thúc một cuộc gọi, rủ bạn đi cùng, nhận lời hoặc từ chối nhẹ nhàng, chốt giờ và chỗ gặp.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 17 học gì',
      items: [
        'Nghe máy: **喂，你好！ Wéi, nǐ hǎo!** Hỏi người cần gặp: **请问，李老师在吗？ Qǐngwèn, Lǐ lǎoshī zài ma?**',
        'Gọi cho ai: **给 + người + 打电话**: **我晚上给你打电话。 Wǒ wǎnshang gěi nǐ dǎ diànhuà.**',
        'Rủ: **一起 + động từ + 吧**: **我们一起去吧！ Wǒmen yìqǐ qù ba!**',
        'Hỏi ý và nhận lời: **怎么样？ Zěnmeyàng?** · **行吗？ Xíng ma?** → **行！ Xíng!** · **没问题！ Méi wèntí!**',
        'Chốt hẹn: giờ + chỗ + **见**: **十点在公园门口见！ Shí diǎn zài gōngyuán ménkǒu jiàn!**',
      ],
    },
    { t: 'h', text: 'Học xong Bài 17 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Rủ bạn đi công viên', 'Gọi điện, rủ đi, hẹn giờ và chỗ gặp', '我们一起去公园吧！'],
        ['2. Gọi cho cô giáo', 'Tự giới thiệu, hỏi có rảnh không, nhờ giúp', '喂，您好！请问是李老师吗？'],
        ['3. Bạn đến muộn', 'Hỏi đang ở đâu, đổi giờ, nói không sao', '我马上到！'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Gọi điện không nhìn thấy mặt nên câu phải rõ hơn: ai gọi, việc gì, mấy giờ, ở đâu.',
    },
    { t: 'h', text: 'Tình huống 1 — Cuối tuần đi công viên nhé!' },
    {
      t: 'p',
      text: '**Bối cảnh.** Tối thứ Năm, Lan gọi cho Vương Minh. Dự báo thứ Bảy trời nắng, cô muốn rủ cả nhóm ra công viên.',
    },
    {
      t: 'dialogue',
      title: '我们一起去公园吧！— Bọn mình cùng đi công viên nhé!',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{喂|wéi}，{你好|nǐ hǎo}！', ro: 'Wéi, nǐ hǎo!', vi: 'A lô, xin chào!' },
        { who: '兰兰 Lan', role: 'a', text: '{喂|wéi}，{王明|Wáng Míng}，{我|wǒ}{是|shì}{兰兰|Lánlan}。{你|nǐ}{现在|xiànzài}{忙|máng}{吗|ma}？', ro: 'Wéi, Wáng Míng, wǒ shì Lánlan. Nǐ xiànzài máng ma?', vi: 'A lô, Vương Minh à, mình Lan đây. Bây giờ bạn có bận không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{不|bù}{忙|máng}，{我|wǒ}{在|zài}{听|tīng}{音乐|yīnyuè}{呢|ne}。{有|yǒu}{事|shì}{吗|ma}？', ro: 'Bù máng, wǒ zài tīng yīnyuè ne. Yǒu shì ma?', vi: 'Không bận, mình đang nghe nhạc. Có việc gì không?' },
        { who: '兰兰 Lan', role: 'a', text: '{星期六|xīngqīliù}{是|shì}{晴天|qíngtiān}。{我们|wǒmen}{一起|yìqǐ}{去|qù}{公园|gōngyuán}{吧|ba}！', ro: 'Xīngqīliù shì qíngtiān. Wǒmen yìqǐ qù gōngyuán ba!', vi: 'Thứ Bảy trời nắng. Bọn mình cùng đi công viên đi!' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}{啊|a}！{几|jǐ}{点|diǎn}{去|qù}？', ro: 'Hǎo a! Jǐ diǎn qù?', vi: 'Hay quá! Mấy giờ đi?' },
        { who: '兰兰 Lan', role: 'a', text: '{上午|shàngwǔ}{十|shí}{点|diǎn}，{怎么样|zěnmeyàng}？', ro: 'Shàngwǔ shí diǎn, zěnmeyàng?', vi: 'Mười giờ sáng, thấy sao?' },
        { who: '王明 Vương Minh', role: 'b', text: '{行|xíng}！{在|zài}{哪儿|nǎr}{见面|jiànmiàn}？', ro: 'Xíng! Zài nǎr jiànmiàn?', vi: 'Được! Gặp nhau ở đâu?' },
        { who: '兰兰 Lan', role: 'a', text: '{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}{吧|ba}。{我|wǒ}{跟|gēn}{安娜|Ānnà}{一块儿|yíkuàir}{去|qù}。', ro: 'Zài gōngyuán ménkǒu jiàn ba. Wǒ gēn Ānnà yíkuàir qù.', vi: 'Gặp ở cổng công viên nhé. Mình đi cùng Anna.' },
        { who: '王明 Vương Minh', role: 'b', text: '{没问题|méi wèntí}！{我|wǒ}{给|gěi}{大伟|Dàwěi}{打电话|dǎ diànhuà}，{告诉|gàosu}{他|tā}{时间|shíjiān}{和|hé}{地点|dìdiǎn}。', ro: 'Méi wèntí! Wǒ gěi Dàwěi dǎ diànhuà, gàosu tā shíjiān hé dìdiǎn.', vi: 'Không vấn đề! Mình gọi cho Đại Vĩ, báo cậu ấy giờ và chỗ.' },
        { who: '兰兰 Lan', role: 'a', text: '{太|tài}{好|hǎo}{了|le}！{星期六|xīngqīliù}{见|jiàn}！', ro: 'Tài hǎo le! Xīngqīliù jiàn!', vi: 'Tốt quá! Thứ Bảy gặp nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**喂 wéi** trong bài ghi **wéi** (lên giọng). Từ điển ghi **wèi**; khi gọi điện thường đọc **wéi**. Đọc wèi khi gọi với ai đó: "này!".',
        '**我是兰兰 wǒ shì Lánlan** = mình là Lan. Gọi điện thì tự xưng tên bằng 我是….',
        '**一起去公园吧 yìqǐ qù gōngyuán ba**: 一起 đứng trước động từ, 吧 ở cuối câu làm lời rủ nhẹ nhàng.',
        '**怎么样？ Zěnmeyàng?** = thấy sao? Dùng sau một đề nghị.',
        '**跟安娜一块儿去 gēn Ānnà yíkuàir qù** = đi cùng Anna. 跟…一块儿 = 和…一起, giọng nói hằng ngày.',
        '**给大伟打电话 gěi Dàwěi dǎ diànhuà** = gọi điện cho Đại Vĩ. 给 + người đứng **trước** 打电话.',
        '**星期六见！ Xīngqīliù jiàn!** = thứ Bảy gặp nhé. Thời gian + 见 là lời chào kết thúc rất tiện.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{喂|wéi}，{你好|nǐ hǎo}！{我|wǒ}{是|shì}{兰兰|Lánlan}。', ro: 'Wéi, nǐ hǎo! Wǒ shì Lánlan.', vi: 'A lô, xin chào! Tôi là Lan.' },
        { en: '{我们|wǒmen}{一起|yìqǐ}{去|qù}{公园|gōngyuán}{吧|ba}！', ro: 'Wǒmen yìqǐ qù gōngyuán ba!', vi: 'Chúng ta cùng đi công viên nhé!' },
        { en: '{上午|shàngwǔ}{十|shí}{点|diǎn}，{怎么样|zěnmeyàng}？', ro: 'Shàngwǔ shí diǎn, zěnmeyàng?', vi: 'Mười giờ sáng, thấy sao?' },
        { en: '{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}。', ro: 'Zài gōngyuán ménkǒu jiàn.', vi: 'Gặp ở cổng công viên.' },
        { en: '{我|wǒ}{给|gěi}{大伟|Dàwěi}{打电话|dǎ diànhuà}。', ro: 'Wǒ gěi Dàwěi dǎ diànhuà.', vi: 'Tôi gọi điện cho Đại Vĩ.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Gọi cho cô Lý' },
    {
      t: 'p',
      text: '**Bối cảnh.** Chiều thứ Sáu, Đại Vĩ có một bài chữ Hán không hiểu. Cậu gọi cho cô Lý. Đây là lần đầu cậu gọi số này.',
    },
    {
      t: 'dialogue',
      title: '请问，是李老师吗？— Xin hỏi có phải cô Lý không ạ?',
      lines: [
        { who: '李老师 Cô Lý', role: 'c', text: '{喂|wéi}，{您好|nín hǎo}！{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', ro: 'Wéi, nín hǎo! Nín shì nǎ wèi?', vi: 'A lô, xin chào! Ai đấy ạ?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{喂|wéi}，{您好|nín hǎo}！{请问|qǐngwèn}，{是|shì}{李老师|Lǐ lǎoshī}{吗|ma}？{我|wǒ}{是|shì}{大伟|Dàwěi}。', ro: 'Wéi, nín hǎo! Qǐngwèn, shì Lǐ lǎoshī ma? Wǒ shì Dàwěi.', vi: 'A lô, em chào cô! Xin hỏi có phải cô Lý không ạ? Em là Đại Vĩ.' },
        { who: '李老师 Cô Lý', role: 'c', text: '{大伟|Dàwěi}，{你好|nǐ hǎo}！{有|yǒu}{什么|shénme}{事|shì}？', ro: 'Dàwěi, nǐ hǎo! Yǒu shénme shì?', vi: 'Đại Vĩ à, chào em! Có việc gì thế?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{老师|lǎoshī}，{今天|jīntiān}{的|de}{汉字|Hànzì}{太|tài}{难|nán}{了|le}。{您|nín}{能|néng}{帮忙|bāngmáng}{看|kàn}{一下儿|yíxiàr}{吗|ma}？', ro: 'Lǎoshī, jīntiān de Hànzì tài nán le. Nín néng bāngmáng kàn yíxiàr ma?', vi: 'Cô ơi, chữ Hán hôm nay khó quá. Cô xem giúp em một chút được không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{可以|kěyǐ}。{我|wǒ}{现在|xiànzài}{在|zài}{开会|kāihuì}，{晚上|wǎnshang}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}，{行|xíng}{吗|ma}？', ro: 'Kěyǐ. Wǒ xiànzài zài kāihuì, wǎnshang gěi nǐ dǎ diànhuà, xíng ma?', vi: 'Được. Bây giờ cô đang họp, tối cô gọi cho em, được không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{行|xíng}！{您|nín}{几|jǐ}{点|diǎn}{有空儿|yǒu kòngr}？', ro: 'Xíng! Nín jǐ diǎn yǒu kòngr?', vi: 'Được ạ! Mấy giờ cô rảnh ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{八|bā}{点|diǎn}{吧|ba}。{你|nǐ}{先|xiān}{给|gěi}{我|wǒ}{发|fā}{一|yì}{张|zhāng}{照片|zhàopiàn}。', ro: 'Bā diǎn ba. Nǐ xiān gěi wǒ fā yì zhāng zhàopiàn.', vi: 'Tám giờ nhé. Em gửi cho cô một tấm ảnh trước.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{好|hǎo}，{我|wǒ}{马上|mǎshàng}{发|fā}。{谢谢|xièxie}{老师|lǎoshī}！', ro: 'Hǎo, wǒ mǎshàng fā. Xièxie lǎoshī!', vi: 'Vâng, em gửi ngay ạ. Em cảm ơn cô!' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不用|búyòng}{谢|xiè}。{再见|zàijiàn}！', ro: 'Búyòng xiè. Zàijiàn!', vi: 'Không cần cảm ơn. Chào em!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**您是哪位？ Nín shì nǎ wèi?** = ai đấy ạ? Lịch sự hơn 你是谁. **位** là lượng từ trang trọng cho người.',
        '**请问，是李老师吗？ Qǐngwèn, shì Lǐ lǎoshī ma?** Hỏi xem có đúng người mình cần không. Người khác nghe máy thì hỏi 请问，李老师在吗？ Qǐngwèn, Lǐ lǎoshī zài ma?',
        '**帮忙看一下儿 bāngmáng kàn yíxiàr** = xem giúp một chút. **帮忙** đã có "việc" bên trong nên không thêm người vào sau: nói 帮**我**看, không nói ~~帮忙我~~.',
        '**八点吧 bā diǎn ba** = tám giờ nhé. 吧 đi được sau cả một mốc giờ.',
        '**给我发一张照片 gěi wǒ fā yì zhāng zhàopiàn** = gửi cho cô một tấm ảnh. 发 dùng cho ảnh, tin nhắn, email.',
        '**我马上发 wǒ mǎshàng fā** = em gửi ngay. 马上 đứng trước động từ.',
        '**不用谢 búyòng xiè** = không cần cảm ơn, gần nghĩa với 不客气.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{请问|qǐngwèn}，{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', ro: 'Qǐngwèn, nín shì nǎ wèi?', vi: 'Xin hỏi, ai đấy ạ?' },
        { en: '{请问|qǐngwèn}，{李老师|Lǐ lǎoshī}{在|zài}{吗|ma}？', ro: 'Qǐngwèn, Lǐ lǎoshī zài ma?', vi: 'Xin hỏi, cô Lý có đó không ạ?' },
        { en: '{您|nín}{几|jǐ}{点|diǎn}{有空儿|yǒu kòngr}？', ro: 'Nín jǐ diǎn yǒu kòngr?', vi: 'Mấy giờ cô rảnh ạ?' },
        { en: '{我|wǒ}{晚上|wǎnshang}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ro: 'Wǒ wǎnshang gěi nǐ dǎ diànhuà.', vi: 'Buổi tối cô gọi cho em.' },
        { en: '{我|wǒ}{马上|mǎshàng}{发|fā}。', ro: 'Wǒ mǎshàng fā.', vi: 'Tôi gửi ngay.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Mình đến ngay đây!' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mười giờ sáng thứ Bảy ở cổng công viên. Ba người đã đến, chỉ thiếu Đại Vĩ. Lan gọi cho cậu.',
    },
    {
      t: 'dialogue',
      title: '你到哪儿了？— Bạn đến đâu rồi?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{喂|wéi}，{大伟|Dàwěi}，{你|nǐ}{在|zài}{哪儿|nǎr}{呢|ne}？{我们|wǒmen}{都|dōu}{到|dào}{了|le}。', ro: 'Wéi, Dàwěi, nǐ zài nǎr ne? Wǒmen dōu dào le.', vi: 'A lô, Đại Vĩ, bạn đang ở đâu? Bọn mình đến đủ rồi.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{对不起|duìbuqǐ}，{对不起|duìbuqǐ}！{我|wǒ}{忘记|wàngjì}{时间|shíjiān}{了|le}。{我|wǒ}{在|zài}{地铁|dìtiě}{上|shang}，{马上|mǎshàng}{到|dào}！', ro: 'Duìbuqǐ, duìbuqǐ! Wǒ wàngjì shíjiān le. Wǒ zài dìtiě shang, mǎshàng dào!', vi: 'Xin lỗi, xin lỗi! Mình quên mất giờ. Mình đang trên tàu điện ngầm, đến ngay đây!' },
        { who: '兰兰 Lan', role: 'a', text: '{没事儿|méi shìr}。{你|nǐ}{还|hái}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Méi shìr. Nǐ hái yào duō cháng shíjiān?', vi: 'Không sao. Bạn còn mất bao lâu?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{十五|shíwǔ}{分钟|fēnzhōng}{吧|ba}。{你们|nǐmen}{先|xiān}{买|mǎi}{门票|ménpiào}{吧|ba}。', ro: 'Shíwǔ fēnzhōng ba. Nǐmen xiān mǎi ménpiào ba.', vi: 'Khoảng mười lăm phút. Các bạn mua vé vào cổng trước đi.' },
        { who: '兰兰 Lan', role: 'a', text: '{好|hǎo}。{你|nǐ}{吃|chī}{早饭|zǎofàn}{了|le}{吗|ma}？{安娜|Ānnà}{带|dài}{了|le}{很|hěn}{多|duō}{面包|miànbāo}。', ro: 'Hǎo. Nǐ chī zǎofàn le ma? Ānnà dài le hěn duō miànbāo.', vi: 'Được. Bạn ăn sáng chưa? Anna mang nhiều bánh mì lắm.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{太|tài}{好|hǎo}{了|le}！{我|wǒ}{还|hái}{没|méi}{吃|chī}{呢|ne}。{我|wǒ}{从|cóng}{地铁站|dìtiězhàn}{出来|chūlái}{再|zài}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ro: 'Tài hǎo le! Wǒ hái méi chī ne. Wǒ cóng dìtiězhàn chūlái zài gěi nǐ dǎ diànhuà.', vi: 'Tuyệt! Mình chưa ăn. Ra khỏi ga mình lại gọi cho bạn.' },
        { who: '兰兰 Lan', role: 'a', text: '{不用|búyòng}{打|dǎ}{了|le}，{我们|wǒmen}{在|zài}{门口|ménkǒu}{等|děng}{你|nǐ}。{下次|xià cì}{别|bié}{忘记|wàngjì}{了|le}！', ro: 'Búyòng dǎ le, wǒmen zài ménkǒu děng nǐ. Xià cì bié wàngjì le!', vi: 'Không cần gọi nữa, bọn mình đợi bạn ở cổng. Lần sau đừng quên nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**你在哪儿呢？ Nǐ zài nǎr ne?** Hỏi người đang trên đường. 呢 làm câu hỏi nhẹ đi.',
        '**我忘记时间了 wǒ wàngjì shíjiān le** = mình quên mất giờ. **忘记** = 忘, nghe đầy đủ hơn.',
        '**十五分钟吧 shíwǔ fēnzhōng ba** Ở đây 吧 tỏ ý ước chừng: chắc khoảng mười lăm phút.',
        '**先买门票吧 xiān mǎi ménpiào ba** 吧 cũng dùng khi khuyên người khác làm gì.',
        '**没事儿 méi shìr** = không sao đâu. Thân mật hơn 没关系.',
        '**不用打了 búyòng dǎ le** = không cần gọi nữa. 不用 + động từ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{在|zài}{哪儿|nǎr}{呢|ne}？', ro: 'Nǐ zài nǎr ne?', vi: 'Bạn đang ở đâu?' },
        { en: '{我|wǒ}{马上|mǎshàng}{到|dào}！', ro: 'Wǒ mǎshàng dào!', vi: 'Tôi đến ngay đây!' },
        { en: '{没事儿|méi shìr}，{我们|wǒmen}{等|děng}{你|nǐ}。', ro: 'Méi shìr, wǒmen děng nǐ.', vi: 'Không sao, chúng tôi đợi bạn.' },
        { en: '{你们|nǐmen}{先|xiān}{买|mǎi}{票|piào}{吧|ba}。', ro: 'Nǐmen xiān mǎi piào ba.', vi: 'Các bạn mua vé trước đi.' },
        { en: '{下次|xià cì}{别|bié}{忘记|wàngjì}{了|le}！', ro: 'Xià cì bié wàngjì le!', vi: 'Lần sau đừng quên nhé!' },
      ],
    },
    { t: 'h', text: 'Văn hoá: gọi điện hay gửi tin?' },
    {
      t: 'p',
      text: 'Người Trung Quốc dùng ứng dụng nhắn tin cho gần như mọi việc: hẹn gặp, gửi ảnh, trả tiền. Gọi điện thường để dành cho việc gấp hoặc cho người lớn tuổi. Trước khi gọi, nhiều người trẻ nhắn hỏi 你现在有空儿吗？ Nǐ xiànzài yǒu kòngr ma? rồi mới bấm gọi.',
    },
    {
      t: 'p',
      text: 'Lời từ chối thường đi vòng. Người ta ít nói thẳng "không đi", hay nói 我星期六有事，下次吧。 Wǒ xīngqīliù yǒu shì, xià cì ba. (Thứ Bảy mình có việc, để lần sau nhé.) Nghe thấy **下次吧** thì hiểu là lần này không đi được. Đừng hỏi dồn "lần sau là bao giờ".',
    },
    {
      t: 'table',
      caption: 'Rủ, nhận lời, từ chối',
      head: ['Bạn muốn', 'Câu nói', 'Nghĩa'],
      rows: [
        ['rủ', '我们一起去看电影吧！', 'Bọn mình đi xem phim đi!'],
        ['hỏi ý', '星期天怎么样？', 'Chủ nhật thấy sao?'],
        ['nhận lời', '行！/ 好啊！/ 没问题！', 'Được! / Hay đấy! / Không vấn đề!'],
        ['từ chối nhẹ', '对不起，我有事，下次吧。', 'Xin lỗi, tôi có việc, để lần sau nhé.'],
        ['đổi giờ', '我下午没空儿，晚上行吗？', 'Chiều tôi không rảnh, tối được không?'],
        ['kết thúc', '好，星期六见！', 'Được, thứ Bảy gặp!'],
      ],
    },
    {
      t: 'note',
      title: 'Gọi điện nên biết',
      items: [
        'Mở đầu gọn: 喂，你好！我是…。 Wéi, nǐ hǎo! Wǒ shì…. Đừng để người nghe phải đoán.',
        'Nghe không rõ: 对不起，我没听见。您能再说一下儿吗？ Duìbuqǐ, wǒ méi tīngjiàn. Nín néng zài shuō yíxiàr ma?',
        'Số điện thoại đọc từng số. Số **1** trong dãy số thường đọc **yāo** (Bài 5) để khỏi nhầm với 七 qī.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b17-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 17 — 30 từ mới + 8 từ ôn: gọi điện, rủ nhau, hẹn gặp',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để gọi điện, rủ bạn và chốt một cuộc hẹn.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**给 + người** đứng trước việc làm: 给你打电话, 给我发短信.',
        '**一起 yìqǐ** và **一块儿 yíkuàir** cùng nghĩa "cùng nhau". Chữ 一 đổi thanh theo chữ sau: **yì**qǐ, **yí**kuàir.',
        '**吧 ba** ở cuối câu: rủ, khuyên, hoặc ước chừng.',
        'Âm Hán Việt giúp nhớ: 公园 CÔNG VIÊN · 地点 ĐỊA ĐIỂM · 告诉 CÁO TỐ · 商场 THƯƠNG TRƯỜNG · 门票 MÔN PHIẾU · 短信 ĐOẢN TÍN.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Điện thoại và tin nhắn (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{打电话|dǎ diànhuà}', pos: 'động từ', ipa: 'dǎ diànhuà', vi: 'gọi điện thoại', ex: '{我|wǒ}{给|gěi}{妈妈|māma}{打电话|dǎ diànhuà}。', exRo: 'Wǒ gěi māma dǎ diànhuà.', exVi: 'Tôi gọi điện cho mẹ.', more: '打 (đánh, bấm) + 电话. Người nhận đứng sau 给.' },
        { w: '{喂|wéi}', pos: 'thán từ', ipa: 'wéi', vi: 'a lô (từ mở rộng)', ex: '{喂|wéi}，{你好|nǐ hǎo}！', exRo: 'Wéi, nǐ hǎo!', exVi: 'A lô, xin chào!', more: 'Từ điển ghi **wèi**, khi gọi điện thường đọc **wéi**.' },
        { w: '{接|jiē}', pos: 'động từ', ipa: 'jiē', vi: 'nhận (điện thoại); đón (từ mở rộng)', ex: '{他|tā}{没|méi}{接|jiē}{电话|diànhuà}。', exRo: 'Tā méi jiē diànhuà.', exVi: 'Anh ấy không nghe máy.', more: 'Hán Việt: TIẾP. 接电话 nghe máy, 接人 đón người.' },
        { w: '{位|wèi}', pos: 'lượng từ', ipa: 'wèi', vi: 'vị (lịch sự, dùng cho người) (từ mở rộng)', ex: '{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', exRo: 'Nín shì nǎ wèi?', exVi: 'Ai đấy ạ?', more: 'Hán Việt: VỊ. Trang trọng hơn 个.' },
        { w: '{告诉|gàosu}', pos: 'động từ', ipa: 'gàosu', vi: 'nói cho biết, báo', ex: '{请|qǐng}{告诉|gàosu}{我|wǒ}{时间|shíjiān}。', exRo: 'Qǐng gàosu wǒ shíjiān.', exVi: 'Xin cho tôi biết giờ.', more: 'Hán Việt: CÁO TỐ. 告诉 + người + điều gì, không thêm 给.' },
        { w: '{发|fā}', pos: 'động từ', ipa: 'fā', vi: 'gửi (tin, ảnh) (từ mở rộng)', ex: '{我|wǒ}{给|gěi}{你|nǐ}{发|fā}{照片|zhàopiàn}。', exRo: 'Wǒ gěi nǐ fā zhàopiàn.', exVi: 'Tôi gửi ảnh cho bạn.', more: 'Hán Việt: PHÁT.' },
        { w: '{短信|duǎnxìn}', pos: 'danh từ', ipa: 'duǎnxìn', vi: 'tin nhắn (từ mở rộng)', ex: '{她|tā}{发|fā}{了|le}{一|yí}{个|ge}{短信|duǎnxìn}。', exRo: 'Tā fā le yí ge duǎnxìn.', exVi: 'Cô ấy gửi một tin nhắn.', more: 'Hán Việt: ĐOẢN TÍN. Lượng từ hay dùng: 条; ở mức này nói 个 vẫn hiểu.' },
        { w: '{打开|dǎkāi}', pos: 'động từ', ipa: 'dǎkāi', vi: 'mở ra (cửa, sách, máy)', ex: '{请|qǐng}{打开|dǎkāi}{书|shū}。', exRo: 'Qǐng dǎkāi shū.', exVi: 'Xin mở sách ra.', more: '打 + 开. Dùng cho cửa, sách, máy tính.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Rủ, nhận lời, từ chối (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{吧|ba}', pos: 'trợ từ', ipa: 'ba', vi: 'nhé, đi, chắc là', ex: '{我们|wǒmen}{走|zǒu}{吧|ba}！', exRo: 'Wǒmen zǒu ba!', exVi: 'Chúng ta đi thôi!', more: 'Đứng cuối câu, đọc nhẹ.' },
        { w: '{一起|yìqǐ}', pos: 'phó từ', ipa: 'yìqǐ', vi: 'cùng nhau', ex: '{我们|wǒmen}{一起|yìqǐ}{学习|xuéxí}。', exRo: 'Wǒmen yìqǐ xuéxí.', exVi: 'Chúng tôi cùng học.', more: 'Đứng trước động từ.' },
        { w: '{一块儿|yíkuàir}', pos: 'phó từ', ipa: 'yíkuàir', vi: 'cùng nhau (khẩu ngữ)', ex: '{你|nǐ}{跟|gēn}{我|wǒ}{一块儿|yíkuàir}{去|qù}{吧|ba}。', exRo: 'Nǐ gēn wǒ yíkuàir qù ba.', exVi: 'Bạn đi cùng tôi nhé.', more: 'Hay nghe ở miền Bắc Trung Quốc.' },
        { w: '{跟|gēn}', pos: 'giới từ', ipa: 'gēn', vi: 'với, cùng', ex: '{我|wǒ}{跟|gēn}{朋友|péngyou}{去|qù}{商场|shāngchǎng}。', exRo: 'Wǒ gēn péngyou qù shāngchǎng.', exVi: 'Tôi đi trung tâm mua sắm với bạn.', more: 'Trong mẫu này dùng như 和.' },
        { w: '{行|xíng}', pos: 'động từ', ipa: 'xíng', vi: 'được, đồng ý', ex: '{明天|míngtiān}{行|xíng}{吗|ma}？', exRo: 'Míngtiān xíng ma?', exVi: 'Ngày mai được không?', more: 'Hán Việt: HÀNH. Không được: 不行.' },
        { w: '{没问题|méi wèntí}', pos: 'cụm từ', ipa: 'méi wèntí', vi: 'không vấn đề gì (từ mở rộng)', ex: '{没问题|méi wèntí}，{我|wǒ}{能|néng}{来|lái}！', exRo: 'Méi wèntí, wǒ néng lái!', exVi: 'Không vấn đề, tôi đến được!', more: '问题 VẤN ĐỀ là câu hỏi, vấn đề.' },
        { w: '{没事儿|méi shìr}', pos: 'cụm từ', ipa: 'méi shìr', vi: 'không sao; không có việc gì', ex: '{没事儿|méi shìr}，{你|nǐ}{坐|zuò}。', exRo: 'Méi shìr, nǐ zuò.', exVi: 'Không sao, bạn ngồi đi.', more: 'Đáp lời xin lỗi, thân mật.' },
        { w: '{不用|búyòng}', pos: 'phó từ', ipa: 'búyòng', vi: 'không cần', ex: '{不用|búyòng}{买|mǎi}{票|piào}。', exRo: 'Búyòng mǎi piào.', exVi: 'Không cần mua vé.', more: 'Khác 别 (đừng): 不用 là "không cần thiết".' },
        { w: '{有空儿|yǒu kòngr}', pos: 'cụm động từ', ipa: 'yǒu kòngr', vi: 'có thời gian rảnh (từ mở rộng)', ex: '{你|nǐ}{星期天|xīngqītiān}{有空儿|yǒu kòngr}{吗|ma}？', exRo: 'Nǐ xīngqītiān yǒu kòngr ma?', exVi: 'Chủ nhật bạn rảnh không?', more: '空儿 kòngr là chỗ trống, lúc rảnh. Không rảnh: 没空儿.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Hẹn giờ và chỗ (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{马上|mǎshàng}', pos: 'phó từ', ipa: 'mǎshàng', vi: 'ngay lập tức', ex: '{我|wǒ}{马上|mǎshàng}{来|lái}！', exRo: 'Wǒ mǎshàng lái!', exVi: 'Tôi đến ngay!', more: '马 (ngựa) + 上: nhanh như đã ngồi trên lưng ngựa.' },
        { w: '{上次|shàng cì}', pos: 'danh từ thời gian', ipa: 'shàng cì', vi: 'lần trước', ex: '{上次|shàng cì}{我们|wǒmen}{去|qù}{爬山|pá shān}{了|le}。', exRo: 'Shàng cì wǒmen qù pá shān le.', exVi: 'Lần trước chúng tôi đi leo núi.', more: '上 + 次 (Bài 15).' },
        { w: '{下次|xià cì}', pos: 'danh từ thời gian', ipa: 'xià cì', vi: 'lần sau', ex: '{下次|xià cì}{我|wǒ}{请|qǐng}{你|nǐ}{吃饭|chīfàn}。', exRo: 'Xià cì wǒ qǐng nǐ chīfàn.', exVi: 'Lần sau tôi mời bạn ăn cơm.', more: '下 + 次. 下次吧 là lời từ chối nhẹ.' },
        { w: '{下个星期|xià ge xīngqī}', pos: 'danh từ thời gian', ipa: 'xià ge xīngqī', vi: 'tuần sau', ex: '{下个星期|xià ge xīngqī}{我们|wǒmen}{有|yǒu}{考试|kǎoshì}。', exRo: 'Xià ge xīngqī wǒmen yǒu kǎoshì.', exVi: 'Tuần sau chúng tôi có bài thi.', more: 'Tháng sau: 下个月.' },
        { w: '{地点|dìdiǎn}', pos: 'danh từ', ipa: 'dìdiǎn', vi: 'địa điểm', ex: '{见面|jiànmiàn}{的|de}{地点|dìdiǎn}{在|zài}{哪儿|nǎr}？', exRo: 'Jiànmiàn de dìdiǎn zài nǎr?', exVi: 'Địa điểm gặp ở đâu?', more: 'Hán Việt: **ĐỊA ĐIỂM**.' },
        { w: '{公园|gōngyuán}', pos: 'danh từ', ipa: 'gōngyuán', vi: 'công viên (từ mở rộng)', ex: '{公园|gōngyuán}{里|li}{有|yǒu}{很|hěn}{多|duō}{花|huā}。', exRo: 'Gōngyuán li yǒu hěn duō huā.', exVi: 'Trong công viên có nhiều hoa.', more: 'Hán Việt: **CÔNG VIÊN**.' },
        { w: '{商场|shāngchǎng}', pos: 'danh từ', ipa: 'shāngchǎng', vi: 'trung tâm mua sắm', ex: '{商场|shāngchǎng}{里边|lǐbian}{很|hěn}{暖和|nuǎnhuo}。', exRo: 'Shāngchǎng lǐbian hěn nuǎnhuo.', exVi: 'Bên trong trung tâm mua sắm ấm.', more: 'Hán Việt: THƯƠNG TRƯỜNG. Lớn hơn 商店.' },
        { w: '{门票|ménpiào}', pos: 'danh từ', ipa: 'ménpiào', vi: 'vé vào cửa', ex: '{门票|ménpiào}{多少钱|duōshao qián}{一|yì}{张|zhāng}？', exRo: 'Ménpiào duōshao qián yì zhāng?', exVi: 'Vé vào cửa bao nhiêu tiền một tấm?', more: '门 (cửa) + 票 (vé).' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Giúp, quên, ra vào (5 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{最好|zuìhǎo}', pos: 'phó từ', ipa: 'zuìhǎo', vi: 'tốt nhất là', ex: '{你|nǐ}{最好|zuìhǎo}{早|zǎo}{一点儿|yìdiǎnr}{来|lái}。', exRo: 'Nǐ zuìhǎo zǎo yìdiǎnr lái.', exVi: 'Bạn tốt nhất nên đến sớm một chút.', more: '最 (nhất) + 好. Lời khuyên, đứng trước động từ.' },
        { w: '{帮忙|bāngmáng}', pos: 'động từ', ipa: 'bāngmáng', vi: 'giúp đỡ', ex: '{你|nǐ}{能|néng}{帮忙|bāngmáng}{吗|ma}？', exRo: 'Nǐ néng bāngmáng ma?', exVi: 'Bạn giúp được không?', more: 'Không có người đứng sau: 帮我 hoặc 给我帮忙.' },
        { w: '{忘记|wàngjì}', pos: 'động từ', ipa: 'wàngjì', vi: 'quên', ex: '{别|bié}{忘记|wàngjì}{带|dài}{雨伞|yǔsǎn}！', exRo: 'Bié wàngjì dài yǔsǎn!', exVi: 'Đừng quên mang ô!', more: '忘 (Bài 15) + 记 KÍ (nhớ, ghi).' },
        { w: '{进来|jìnlái}', pos: 'động từ', ipa: 'jìnlái', vi: 'vào đây', ex: '{外边|wàibian}{冷|lěng}，{快|kuài}{进来|jìnlái}！', exRo: 'Wàibian lěng, kuài jìnlái!', exVi: 'Bên ngoài lạnh, vào nhanh đi!', more: '进 + 来: về phía người nói.' },
        { w: '{出来|chūlái}', pos: 'động từ', ipa: 'chūlái', vi: 'ra đây', ex: '{你|nǐ}{出来|chūlái}{一下儿|yíxiàr}。', exRo: 'Nǐ chūlái yíxiàr.', exVi: 'Bạn ra đây một chút.', more: '出 + 来. Ngược lại là 出去.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Cuộc gọi hẹn nào cũng cần tới chúng.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{电话|diànhuà}', pos: 'danh từ', ipa: 'diànhuà', vi: 'điện thoại, cuộc gọi', ex: '{谁|shéi}{的|de}{电话|diànhuà}？', exRo: 'Shéi de diànhuà?', exVi: 'Điện thoại của ai thế?', more: 'Ôn Bài 5.' },
        { w: '{号码|hàomǎ}', pos: 'danh từ', ipa: 'hàomǎ', vi: 'số (điện thoại, nhà)', ex: '{你|nǐ}{的|de}{电话|diànhuà}{号码|hàomǎ}{是|shì}{多少|duōshao}？', exRo: 'Nǐ de diànhuà hàomǎ shì duōshao?', exVi: 'Số điện thoại của bạn là bao nhiêu?', more: 'Ôn Bài 5.' },
        { w: '{时间|shíjiān}', pos: 'danh từ', ipa: 'shíjiān', vi: 'thời gian', ex: '{你|nǐ}{明天|míngtiān}{有|yǒu}{时间|shíjiān}{吗|ma}？', exRo: 'Nǐ míngtiān yǒu shíjiān ma?', exVi: 'Ngày mai bạn có thời gian không?', more: 'Ôn Bài 6. Gần nghĩa với 有空儿吗.' },
        { w: '{见面|jiànmiàn}', pos: 'động từ', ipa: 'jiànmiàn', vi: 'gặp mặt', ex: '{我们|wǒmen}{几|jǐ}{点|diǎn}{见面|jiànmiàn}？', exRo: 'Wǒmen jǐ diǎn jiànmiàn?', exVi: 'Chúng ta mấy giờ gặp?', more: 'Ôn Bài 6. Gặp ai: 跟 / 和 + người + 见面.' },
        { w: '{周末|zhōumò}', pos: 'danh từ thời gian', ipa: 'zhōumò', vi: 'cuối tuần', ex: '{周末|zhōumò}{我们|wǒmen}{去|qù}{商场|shāngchǎng}{吧|ba}。', exRo: 'Zhōumò wǒmen qù shāngchǎng ba.', exVi: 'Cuối tuần chúng ta đi trung tâm mua sắm nhé.', more: 'Ôn Bài 6.' },
        { w: '{给|gěi}', pos: 'giới từ', ipa: 'gěi', vi: 'cho', ex: '{姐姐|jiějie}{给|gěi}{我|wǒ}{买|mǎi}{了|le}{一|yí}{件|jiàn}{大衣|dàyī}。', exRo: 'Jiějie gěi wǒ mǎi le yí jiàn dàyī.', exVi: 'Chị mua cho tôi một cái áo khoác.', more: 'Ôn Bài 8 (đưa cho). Ở đây 给 + người đứng trước động từ.' },
        { w: '{等|děng}', pos: 'động từ', ipa: 'děng', vi: 'đợi', ex: '{我|wǒ}{在|zài}{门口|ménkǒu}{等|děng}{你|nǐ}。', exRo: 'Wǒ zài ménkǒu děng nǐ.', exVi: 'Tôi đợi bạn ở cửa.', more: 'Ôn Bài 16.' },
        { w: '{怎么样|zěnmeyàng}', pos: 'đại từ hỏi', ipa: 'zěnmeyàng', vi: 'thế nào, thấy sao', ex: '{星期六|xīngqīliù}{去|qù}，{怎么样|zěnmeyàng}？', exRo: 'Xīngqīliù qù, zěnmeyàng?', exVi: 'Thứ Bảy đi, thấy sao?', more: 'Ôn Bài 14.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 17 người Việt hay nhầm',
      items: [
        '**给他打电话 ≠ 打电话他**: tiếng Việt nói "gọi anh ấy", tiếng Trung phải có 给 và đặt trước động từ.',
        '**告诉 + người**: 告诉我, không nói ~~告诉给我~~ ở mức này.',
        '**帮 ≠ 帮忙**: 帮我 (đúng), ~~帮忙我~~ (sai).',
        '**不用 ≠ 别 ≠ 不要**: 不用买 (không cần mua), 别买 (đừng mua).',
        '**见 ≠ 见面**: 见你, 见老师 được; 见面 không có người đứng sau: 跟你见面.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì khi hẹn',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['请问，李老师在吗？', '在，请等一下儿。', 'Xin hỏi cô Lý có đó không? — Có, xin đợi một chút.'],
        ['你星期六有空儿吗？', '有空儿。/ 对不起，没空儿。', 'Thứ Bảy bạn rảnh không? — Rảnh. / Xin lỗi, không rảnh.'],
        ['我们一起去公园吧！', '好啊！几点？', 'Cùng đi công viên nhé! — Hay đấy! Mấy giờ?'],
        ['十点，行吗？', '行！', 'Mười giờ được không? — Được!'],
        ['在哪儿见面？', '在地铁站见吧。', 'Gặp ở đâu? — Gặp ở ga tàu điện nhé.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b17-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 17',
      items: [
        m('Nghe máy, người Trung Quốc thường nói gì đầu tiên?', ['吧', '行', '喂', '位'], 2, '喂 (wéi) = a lô.'),
        m('{一起|yìqǐ} cùng nghĩa với từ nào?', ['一块儿', '一下儿', '一会儿', '一点儿'], 0, '一起 = 一块儿 = cùng nhau. 一下儿 một chút, 一会儿 một lát, 一点儿 một ít.'),
        m('{有空儿|yǒu kòngr} nghĩa là gì?', ['có phòng trống', 'có việc', 'có mặt', 'rảnh'], 3, '空儿 = lúc rảnh.'),
        m('"Lần sau nhé." nói thế nào?', ['上次吧。', '下次吧。', '下边吧。', '下课吧。'], 1, '下次 = lần sau. 上次 là lần trước.'),
        m('Chọn từ đúng: {请|qǐng}（　）{我|wǒ}{时间|shíjiān}{和|hé}{地点|dìdiǎn}。 (cho biết)', ['说话', '告诉', '忘记', '帮忙'], 1, '告诉 + người + điều gì.'),
        m('{我|wǒ}{马上|mǎshàng}{到|dào} nghĩa là gì?', ['Tôi đến bằng ngựa.', 'Tôi vừa đến.', 'Tôi sẽ đến muộn.', 'Tôi đến ngay đây.'], 3, '马上 = ngay lập tức.'),
        m('{他|tā}{没|méi}{接|jiē}{电话|diànhuà} nghĩa là gì?', ['Anh ấy không nghe máy.', 'Anh ấy không có điện thoại.', 'Anh ấy không gọi điện.', 'Anh ấy quên điện thoại.'], 0, '接电话 = nghe máy. Gọi là 打电话.'),
        m('Câu nào **sai**?', ['你能帮我吗？', '你能帮忙吗？', '你能帮忙我吗？', '你能帮我看一下儿吗？'], 2, '帮忙 không có người đứng sau.'),
        m('{不用|búyòng}{买|mǎi}{票|piào} nghĩa là gì?', ['Đừng mua vé.', 'Chưa mua vé.', 'Không mua được vé.', 'Không cần mua vé.'], 3, '不用 = không cần. Đừng là 别.'),
        m('{您|nín}{是|shì}{哪|nǎ}{位|wèi}？ hỏi điều gì?', ['Người gọi ở đâu', 'Người gọi ngồi chỗ nào', 'Người gọi là ai', 'Người gọi mấy tuổi'], 2, '位 là lượng từ lịch sự cho người: vị nào.'),
        m('{门票|ménpiào} dùng để làm gì?', ['mở cửa phòng trọ', 'vào cổng công viên', 'lên tàu điện ngầm', 'gọi điện thoại'], 1, '门票 = vé vào cửa.'),
        m('{外边|wàibian}{冷|lěng}，{快|kuài}{进来|jìnlái}！ Người nói đang ở đâu?', ['bên trong', 'bên ngoài', 'trên xe', 'không biết được'], 0, '进来: vào phía người nói → người nói ở trong.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b17-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 17 — 给 + người + V, 跟 / 和…一起, 吧, hỏi ý 怎么样 / 行吗, hẹn giờ và chỗ',
  goal: 'Đặt "cho ai", "với ai" đúng chỗ trước động từ, dùng 吧 để rủ và khuyên, hỏi ý người nghe và ghép giờ, chỗ, việc thành một lời hẹn trọn vẹn.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① 给 + người + V**: **我给你打电话。 Wǒ gěi nǐ dǎ diànhuà.** (Tôi gọi điện cho bạn.)',
        '**② 跟 / 和 + người + 一起 + V**: **我跟安娜一起去。 Wǒ gēn Ānnà yìqǐ qù.**',
        '**③ … 吧**: rủ (**走吧！ Zǒu ba!**), khuyên, ước chừng.',
        '**④ Hỏi ý**: đề nghị + **怎么样？ / 行吗？ / 好吗？**',
        '**⑤ Hẹn**: thời gian + **在** + chỗ + **见** · **跟 + người + 见面** · **那…吧** (vậy thì…).',
      ],
    },
    { t: 'h', text: '① 给 + người + động từ: làm gì cho ai' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 给 + người + 打电话 / 发短信。',
          vi: 'Gọi, gửi cho ai',
          examples: [
            { en: '{我|wǒ}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ro: 'Wǒ gěi nǐ dǎ diànhuà.', vi: 'Tôi gọi điện cho bạn.' },
            { en: '{她|tā}{每天|měi tiān}{给|gěi}{妈妈|māma}{打电话|dǎ diànhuà}。', ro: 'Tā měi tiān gěi māma dǎ diànhuà.', vi: 'Ngày nào cô ấy cũng gọi cho mẹ.' },
            { en: '{我|wǒ}{给|gěi}{老师|lǎoshī}{发|fā}{短信|duǎnxìn}。', ro: 'Wǒ gěi lǎoshī fā duǎnxìn.', vi: 'Tôi gửi tin nhắn cho cô giáo.' },
            { en: '{你|nǐ}{给|gěi}{我|wǒ}{发|fā}{照片|zhàopiàn}{吧|ba}。', ro: 'Nǐ gěi wǒ fā zhàopiàn ba.', vi: 'Bạn gửi ảnh cho tôi nhé.' },
          ],
        },
        {
          formula: 'S + 给 + người + V + O。',
          vi: 'Làm việc gì cho ai',
          examples: [
            { en: '{妈妈|māma}{给|gěi}{我们|wǒmen}{做饭|zuòfàn}。', ro: 'Māma gěi wǒmen zuòfàn.', vi: 'Mẹ nấu cơm cho chúng tôi.' },
            { en: '{哥哥|gēge}{给|gěi}{我|wǒ}{买|mǎi}{了|le}{一|yí}{个|ge}{手机|shǒujī}。', ro: 'Gēge gěi wǒ mǎi le yí ge shǒujī.', vi: 'Anh trai mua cho tôi một cái điện thoại.' },
            { en: '{我|wǒ}{给|gěi}{你|nǐ}{唱|chàng}{一|yí}{个|ge}{歌|gē}。', ro: 'Wǒ gěi nǐ chàng yí ge gē.', vi: 'Tôi hát cho bạn nghe một bài.' },
            { en: '{请|qǐng}{给|gěi}{我|wǒ}{开|kāi}{门|mén}。', ro: 'Qǐng gěi wǒ kāi mén.', vi: 'Xin mở cửa cho tôi.' },
          ],
        },
        {
          formula: 'S + 没 / 不 / 别 + 给 + người + V。',
          vi: 'Phủ định đứng trước 给',
          examples: [
            { en: '{我|wǒ}{昨天|zuótiān}{没|méi}{给|gěi}{他|tā}{打电话|dǎ diànhuà}。', ro: 'Wǒ zuótiān méi gěi tā dǎ diànhuà.', vi: 'Hôm qua tôi không gọi cho anh ấy.' },
            { en: '{她|tā}{不|bù}{给|gěi}{我|wǒ}{发|fā}{短信|duǎnxìn}。', ro: 'Tā bù gěi wǒ fā duǎnxìn.', vi: 'Cô ấy không nhắn tin cho tôi.' },
            { en: '{你|nǐ}{别|bié}{给|gěi}{他|tā}{打电话|dǎ diànhuà}{了|le}。', ro: 'Nǐ bié gěi tā dǎ diànhuà le.', vi: 'Bạn đừng gọi cho anh ấy nữa.' },
            { en: '{我|wǒ}{还|hái}{没|méi}{给|gěi}{老师|lǎoshī}{发|fā}{作业|zuòyè}{呢|ne}。', ro: 'Wǒ hái méi gěi lǎoshī fā zuòyè ne.', vi: 'Tôi chưa gửi bài tập cho cô giáo.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt để "cho ai" ở **cuối**: gọi điện **cho bạn**. Tiếng Trung đưa **给 + người** lên **trước động từ**: 我**给你**打电话. Đây là chỗ cần sửa phản xạ. Các chữ phủ định, 想, 要, 能 đều đứng trước 给. Bạn đã gặp 给 là động từ chính (给我一杯水, Bài 8), ở đó nó có nghĩa "đưa cho" và không có động từ nào khác theo sau.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你给谁打电话？ Nǐ gěi shéi dǎ diànhuà?', '我给我姐姐打电话。 Wǒ gěi wǒ jiějie dǎ diànhuà.', '我没打电话。 Wǒ méi dǎ diànhuà.'],
        ['你给他发短信了吗？ Nǐ gěi tā fā duǎnxìn le ma?', '发了。 Fā le.', '还没发呢。 Hái méi fā ne.'],
        ['你能给我买一瓶水吗？ Nǐ néng gěi wǒ mǎi yì píng shuǐ ma?', '能，没问题。 Néng, méi wèntí.', '对不起，我没带钱。 Duìbuqǐ, wǒ méi dài qián.'],
        ['妈妈给你做早饭吗？ Māma gěi nǐ zuò zǎofàn ma?', '对，她每天都做。 Duì, tā měi tiān dōu zuò.', '不，我在学校吃。 Bù, wǒ zài xuéxiào chī.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 给 + người + V + O',
      head: ['S', '给 + người', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['大伟', '给老师', '打电话', '大伟给老师打电话。 Dàwěi gěi lǎoshī dǎ diànhuà.'],
        ['兰兰', '给大家', '做越南菜', '兰兰给大家做越南菜。 Lánlan gěi dàjiā zuò Yuènán cài.'],
        ['我', '给妹妹', '买礼物', '我给妹妹买礼物。 Wǒ gěi mèimei mǎi lǐwù.'],
        ['王明', '给我们', '发照片', '王明给我们发照片。 Wáng Míng gěi wǒmen fā zhàopiàn.'],
        ['奶奶', '给孩子', '穿衣服', '奶奶给孩子穿衣服。 Nǎinai gěi háizi chuān yīfu.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt người sau 打电话: ~~我打电话你。~~ → **我给你打电话。** (我打电话给你 cũng đúng và hay nghe; ở mức này tập mẫu có 给 đứng trước đã.)',
        'Đặt phủ định sau 给: ~~我给他没打电话。~~ → **我没给他打电话。**',
        'Thêm 给 vào 告诉: ~~我告诉给你。~~ → **我告诉你。**',
      ],
    },
    { t: 'rule', formula: 'S + (没 / 不 / 想 / 能) + 给 + người + V + O', vi: '"Cho ai" đứng trước động từ.' },
    { t: 'h', text: '② 跟 / 和 + người + 一起 + V: làm cùng ai' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 跟 / 和 + người + 一起 (一块儿) + V。',
          vi: 'Cùng ai làm gì',
          examples: [
            { en: '{我|wǒ}{跟|gēn}{朋友|péngyou}{一起|yìqǐ}{吃饭|chīfàn}。', ro: 'Wǒ gēn péngyou yìqǐ chīfàn.', vi: 'Tôi ăn cơm cùng bạn.' },
            { en: '{她|tā}{和|hé}{妈妈|māma}{一起|yìqǐ}{去|qù}{商场|shāngchǎng}。', ro: 'Tā hé māma yìqǐ qù shāngchǎng.', vi: 'Cô ấy đi trung tâm mua sắm cùng mẹ.' },
            { en: '{你|nǐ}{跟|gēn}{我|wǒ}{一块儿|yíkuàir}{走|zǒu}{吧|ba}。', ro: 'Nǐ gēn wǒ yíkuàir zǒu ba.', vi: 'Bạn đi cùng tôi nhé.' },
            { en: '{我们|wǒmen}{和|hé}{老师|lǎoshī}{一起|yìqǐ}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒmen hé lǎoshī yìqǐ kàn diànyǐng le.', vi: 'Chúng tôi xem phim cùng cô giáo.' },
          ],
        },
        {
          formula: 'S (nhiều người) + 一起 + V。',
          vi: 'Cùng nhau',
          examples: [
            { en: '{我们|wǒmen}{一起|yìqǐ}{学习|xuéxí}{汉语|Hànyǔ}。', ro: 'Wǒmen yìqǐ xuéxí Hànyǔ.', vi: 'Chúng tôi cùng nhau học tiếng Trung.' },
            { en: '{他们|tāmen}{常常|chángcháng}{一起|yìqǐ}{打球|dǎqiú}。', ro: 'Tāmen chángcháng yìqǐ dǎqiú.', vi: 'Họ hay chơi bóng cùng nhau.' },
            { en: '{大家|dàjiā}{一起|yìqǐ}{唱歌|chànggē}{吧|ba}！', ro: 'Dàjiā yìqǐ chànggē ba!', vi: 'Mọi người cùng hát đi!' },
            { en: '{我们|wǒmen}{都|dōu}{一起|yìqǐ}{去|qù}。', ro: 'Wǒmen dōu yìqǐ qù.', vi: 'Tất cả chúng tôi cùng đi.' },
          ],
        },
        {
          formula: 'S + 不 / 没 + 跟 + người + 一起 + V。',
          vi: 'Không làm cùng ai',
          examples: [
            { en: '{我|wǒ}{今天|jīntiān}{不|bù}{跟|gēn}{你|nǐ}{一起|yìqǐ}{回家|huíjiā}。', ro: 'Wǒ jīntiān bù gēn nǐ yìqǐ huíjiā.', vi: 'Hôm nay tôi không về cùng bạn.' },
            { en: '{他|tā}{没|méi}{跟|gēn}{我们|wǒmen}{一起|yìqǐ}{来|lái}。', ro: 'Tā méi gēn wǒmen yìqǐ lái.', vi: 'Anh ấy không đến cùng chúng tôi.' },
            { en: '{她|tā}{不|bù}{想|xiǎng}{跟|gēn}{他|tā}{说话|shuōhuà}。', ro: 'Tā bù xiǎng gēn tā shuōhuà.', vi: 'Cô ấy không muốn nói chuyện với anh ấy.' },
            { en: '{我|wǒ}{没|méi}{和|hé}{他们|tāmen}{一起|yìqǐ}{吃饭|chīfàn}。', ro: 'Wǒ méi hé tāmen yìqǐ chīfàn.', vi: 'Tôi không ăn cơm cùng họ.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '"Với ai, cùng ai" cũng đứng **trước động từ**, giống 给. **一起** nằm giữa người và động từ. Trong mẫu này **跟** và **和** thay nhau được; 跟 nghe đời thường hơn. Khi chủ ngữ đã là 我们, 他们 thì chỉ cần 一起. Đừng để 一起 ở cuối câu như "đi cùng nhau" của tiếng Việt.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你跟谁一起去？ Nǐ gēn shéi yìqǐ qù?', '我跟同学一起去。 Wǒ gēn tóngxué yìqǐ qù.', '我一个人去。 Wǒ yí ge rén qù.'],
        ['你们一起住吗？ Nǐmen yìqǐ zhù ma?', '对，我们一起住。 Duì, wǒmen yìqǐ zhù.', '不，我住在家里。 Bù, wǒ zhù zài jiā li.'],
        ['你想跟我们一块儿吃饭吗？ Nǐ xiǎng gēn wǒmen yíkuàir chīfàn ma?', '好啊！ Hǎo a!', '对不起，我有事。 Duìbuqǐ, wǒ yǒu shì.'],
        ['王明跟你一起学习了吗？ Wáng Míng gēn nǐ yìqǐ xuéxí le ma?', '对，我们学了两个小时。 Duì, wǒmen xué le liǎng ge xiǎoshí.', '没有，他没来。 Méiyǒu, tā méi lái.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 跟 + người + 一起 + V + O',
      head: ['S', '跟 + người', '一起', 'V + O', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '跟安娜', '一起', '做饭', '我跟安娜一起做饭。 Wǒ gēn Ānnà yìqǐ zuòfàn.'],
        ['大伟', '跟王明', '一起', '学英语', '大伟跟王明一起学英语。 Dàwěi gēn Wáng Míng yìqǐ xué Yīngyǔ.'],
        ['妹妹', '跟妈妈', '一起', '买衣服', '妹妹跟妈妈一起买衣服。 Mèimei gēn māma yìqǐ mǎi yīfu.'],
        ['我', '跟你们', '一起', '去公园', '我跟你们一起去公园。 Wǒ gēn nǐmen yìqǐ qù gōngyuán.'],
        ['老师', '跟学生', '一起', '爬山', '老师跟学生一起爬山。 Lǎoshī gēn xuésheng yìqǐ pá shān.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để 一起 cuối câu: ~~我们去吃饭一起。~~ → **我们一起去吃饭。**',
        'Để "với ai" cuối câu: ~~我去公园跟朋友。~~ → **我跟朋友去公园。**',
        'Phủ định: tập đặt 不 / 没 **trước 跟**: **我不跟他一起去。** (我跟他不一起去 cũng gặp, nghiêng về nghĩa "không đi chung".)',
      ],
    },
    { t: 'rule', formula: 'S + 跟 / 和 + người + 一起 + V', vi: '"Với ai" và "cùng nhau" đều đứng trước động từ.' },
    { t: 'h', text: '③ Trợ từ 吧: rủ, khuyên, ước chừng' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '我们 + V + 吧！',
          vi: 'Rủ: … nhé, … đi',
          examples: [
            { en: '{我们|wǒmen}{走|zǒu}{吧|ba}！', ro: 'Wǒmen zǒu ba!', vi: 'Chúng ta đi thôi!' },
            { en: '{我们|wǒmen}{一起|yìqǐ}{看|kàn}{电影|diànyǐng}{吧|ba}。', ro: 'Wǒmen yìqǐ kàn diànyǐng ba.', vi: 'Chúng ta cùng xem phim nhé.' },
            { en: '{休息|xiūxi}{一会儿|yíhuìr}{吧|ba}。', ro: 'Xiūxi yíhuìr ba.', vi: 'Nghỉ một lát đi.' },
            { en: '{坐|zuò}{地铁|dìtiě}{去|qù}{吧|ba}。', ro: 'Zuò dìtiě qù ba.', vi: 'Đi tàu điện ngầm đi.' },
          ],
        },
        {
          formula: '你 + V + 吧。',
          vi: 'Khuyên, đề nghị nhẹ nhàng',
          examples: [
            { en: '{你|nǐ}{先|xiān}{回家|huíjiā}{吧|ba}。', ro: 'Nǐ xiān huíjiā ba.', vi: 'Bạn về nhà trước đi.' },
            { en: '{你|nǐ}{多|duō}{穿|chuān}{一点儿|yìdiǎnr}{吧|ba}。', ro: 'Nǐ duō chuān yìdiǎnr ba.', vi: 'Bạn mặc thêm một chút đi.' },
            { en: '{你|nǐ}{问|wèn}{老师|lǎoshī}{吧|ba}。', ro: 'Nǐ wèn lǎoshī ba.', vi: 'Bạn hỏi cô giáo đi.' },
            { en: '{你|nǐ}{早|zǎo}{一点儿|yìdiǎnr}{睡觉|shuìjiào}{吧|ba}。', ro: 'Nǐ zǎo yìdiǎnr shuìjiào ba.', vi: 'Bạn đi ngủ sớm một chút đi.' },
          ],
        },
        {
          formula: 'Câu + 吧？ / số + 吧。',
          vi: 'Đoán, ước chừng: chắc là, khoảng',
          examples: [
            { en: '{你|nǐ}{是|shì}{越南人|Yuènánrén}{吧|ba}？', ro: 'Nǐ shì Yuènánrén ba?', vi: 'Chắc bạn là người Việt Nam nhỉ?' },
            { en: '{他|tā}{在|zài}{睡觉|shuìjiào}{吧|ba}。', ro: 'Tā zài shuìjiào ba.', vi: 'Chắc anh ấy đang ngủ.' },
            { en: '{十五|shíwǔ}{分钟|fēnzhōng}{吧|ba}。', ro: 'Shíwǔ fēnzhōng ba.', vi: 'Chắc khoảng mười lăm phút.' },
            { en: '{现在|xiànzài}{八|bā}{点|diǎn}{了|le}{吧|ba}？', ro: 'Xiànzài bā diǎn le ba?', vi: 'Bây giờ chắc tám giờ rồi nhỉ?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**吧** đọc nhẹ ở cuối câu và làm câu nói **mềm** đi. So sánh 走！ Zǒu! (Đi! nghe như ra lệnh) với 走吧！ Zǒu ba! (Đi thôi!). Khi hỏi mà đã đoán được câu trả lời, người ta dùng 吧 thay 吗: 你是学生吗？ Nǐ shì xuésheng ma? là chưa biết, 你是学生吧？ Nǐ shì xuésheng ba? là đoán khá chắc. Không dùng 吧 và 吗 trong cùng một câu.',
    },
    {
      t: 'table',
      caption: 'Cùng một câu, đổi chữ cuối',
      head: ['Câu', 'Nghĩa', 'Thái độ'],
      rows: [
        ['你去。 Nǐ qù.', 'Bạn đi.', 'kể hoặc giao việc'],
        ['你去吗？ Nǐ qù ma?', 'Bạn có đi không?', 'hỏi, chưa biết'],
        ['你去吧。 Nǐ qù ba.', 'Bạn đi đi.', 'khuyên nhẹ'],
        ['你去吧？ Nǐ qù ba?', 'Bạn đi chứ nhỉ?', 'đoán, chờ xác nhận'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['我们一起去吧！ Wǒmen yìqǐ qù ba!', '好啊！ Hǎo a!', '对不起，我没空儿。 Duìbuqǐ, wǒ méi kòngr.'],
        ['你是老师吧？ Nǐ shì lǎoshī ba?', '对，我是老师。 Duì, wǒ shì lǎoshī.', '不是，我是学生。 Bú shì, wǒ shì xuésheng.'],
        ['吃面条儿吧？ Chī miàntiáor ba?', '行，我也想吃。 Xíng, wǒ yě xiǎng chī.', '我想吃米饭。 Wǒ xiǎng chī mǐfàn.'],
        ['你很累吧？ Nǐ hěn lèi ba?', '对，太累了。 Duì, tài lèi le.', '不累。 Bú lèi.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — 我们 + V + O + 吧',
      head: ['我们', 'V + O', '吧', 'Câu hoàn chỉnh'],
      rows: [
        ['我们', '喝咖啡', '吧', '我们喝咖啡吧。 Wǒmen hē kāfēi ba.'],
        ['我们', '坐出租车', '吧', '我们坐出租车吧。 Wǒmen zuò chūzūchē ba.'],
        ['我们', '下次再来', '吧', '我们下次再来吧。 Wǒmen xià cì zài lái ba.'],
        ['我们', '给安娜打电话', '吧', '我们给安娜打电话吧。 Wǒmen gěi Ānnà dǎ diànhuà ba.'],
        ['我们', '在门口等他', '吧', '我们在门口等他吧。 Wǒmen zài ménkǒu děng tā ba.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng cả 吧 và 吗: ~~我们去吧吗？~~ → **我们去吧！** hoặc **我们去，好吗？**',
        'Dùng 吧 với câu có từ hỏi để hỏi thật: ~~你去哪儿吧？~~ → **你去哪儿？**',
        'Nói trống 走！ Zǒu! 来！ Lái! với người mới quen dễ bị nghe thành ra lệnh. Thêm **吧** hoặc **请**.',
      ],
    },
    { t: 'rule', formula: 'Câu + 吧', vi: 'Rủ / khuyên nhẹ / đoán. Không đi cùng 吗.' },
    { t: 'h', text: '④ Hỏi ý: 怎么样？ 行吗？ 好吗？ 可以吗？' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Đề nghị + ，怎么样？',
          vi: 'Thấy sao? (chờ ý kiến)',
          examples: [
            { en: '{我们|wǒmen}{星期天|xīngqītiān}{去|qù}，{怎么样|zěnmeyàng}？', ro: 'Wǒmen xīngqītiān qù, zěnmeyàng?', vi: 'Chủ nhật chúng ta đi, thấy sao?' },
            { en: '{在|zài}{地铁站|dìtiězhàn}{见面|jiànmiàn}，{怎么样|zěnmeyàng}？', ro: 'Zài dìtiězhàn jiànmiàn, zěnmeyàng?', vi: 'Gặp ở ga tàu điện ngầm, thấy sao?' },
            { en: '{今天|jīntiān}{吃|chī}{包子|bāozi}，{怎么样|zěnmeyàng}？', ro: 'Jīntiān chī bāozi, zěnmeyàng?', vi: 'Hôm nay ăn bánh bao, thấy sao?' },
            { en: '{我们|wǒmen}{看|kàn}{这|zhè}{个|ge}{电影|diànyǐng}，{怎么样|zěnmeyàng}？', ro: 'Wǒmen kàn zhè ge diànyǐng, zěnmeyàng?', vi: 'Chúng ta xem phim này, thấy sao?' },
          ],
        },
        {
          formula: 'Đề nghị + ，行吗？ / 好吗？ / 可以吗？',
          vi: 'Được không? (chờ đồng ý)',
          examples: [
            { en: '{你|nǐ}{八|bā}{点|diǎn}{来|lái}，{行|xíng}{吗|ma}？', ro: 'Nǐ bā diǎn lái, xíng ma?', vi: 'Bạn tám giờ đến, được không?' },
            { en: '{我们|wǒmen}{一起|yìqǐ}{学习|xuéxí}，{好|hǎo}{吗|ma}？', ro: 'Wǒmen yìqǐ xuéxí, hǎo ma?', vi: 'Chúng ta cùng học, được không?' },
            { en: '{我|wǒ}{用|yòng}{一下儿|yíxiàr}{你|nǐ}{的|de}{手机|shǒujī}，{可以|kěyǐ}{吗|ma}？', ro: 'Wǒ yòng yíxiàr nǐ de shǒujī, kěyǐ ma?', vi: 'Tôi dùng điện thoại của bạn một chút, được không?' },
            { en: '{请|qǐng}{说|shuō}{慢|màn}{一点儿|yìdiǎnr}，{好|hǎo}{吗|ma}？', ro: 'Qǐng shuō màn yìdiǎnr, hǎo ma?', vi: 'Xin nói chậm một chút, được không?' },
          ],
        },
        {
          formula: 'Nhận lời / từ chối',
          vi: 'Đáp',
          examples: [
            { en: '{行|xíng}！{没问题|méi wèntí}！', ro: 'Xíng! Méi wèntí!', vi: 'Được! Không vấn đề!' },
            { en: '{好|hǎo}{啊|a}，{几|jǐ}{点|diǎn}？', ro: 'Hǎo a, jǐ diǎn?', vi: 'Hay đấy, mấy giờ?' },
            { en: '{对不起|duìbuqǐ}，{我|wǒ}{星期六|xīngqīliù}{有|yǒu}{事|shì}。', ro: 'Duìbuqǐ, wǒ xīngqīliù yǒu shì.', vi: 'Xin lỗi, thứ Bảy tôi có việc.' },
            { en: '{今天|jīntiān}{不行|bùxíng}，{明天|míngtiān}{吧|ba}。', ro: 'Jīntiān bùxíng, míngtiān ba.', vi: 'Hôm nay không được, mai nhé.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Nói xong đề nghị, thêm một câu hỏi ngắn để người kia quyết định. **怎么样** xin **ý kiến**, ba câu còn lại xin sự **đồng ý**. **可以吗** hợp với việc xin phép. Bốn câu này đều đứng **sau** đề nghị, ngăn bằng dấu phẩy. Từ chối thì nên có **lý do** và một **hướng khác**: hôm khác, giờ khác, hay 下次吧.',
    },
    {
      t: 'table',
      caption: 'Từ chối cho nhẹ',
      head: ['Bước', 'Câu', 'Nghĩa'],
      rows: [
        ['1. Xin lỗi', '对不起， duìbuqǐ,', 'Xin lỗi,'],
        ['2. Lý do ngắn', '我星期六要上班。 Wǒ xīngqīliù yào shàngbān.', 'thứ Bảy tôi phải đi làm.'],
        ['3. Hướng khác', '星期天行吗？ Xīngqītiān xíng ma?', 'Chủ nhật được không?'],
        ['hoặc để dịp sau', '下次吧！ Xià cì ba!', 'Để lần sau nhé!'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['七点见面，行吗？ Qī diǎn jiànmiàn, xíng ma?', '行！ Xíng!', '七点太早了，八点吧。 Qī diǎn tài zǎo le, bā diǎn ba.'],
        ['我们坐公交车，怎么样？ Wǒmen zuò gōngjiāochē, zěnmeyàng?', '好，公交车很便宜。 Hǎo, gōngjiāochē hěn piányi.', '太慢了，坐地铁吧。 Tài màn le, zuò dìtiě ba.'],
        ['你帮我拿一下儿，好吗？ Nǐ bāng wǒ ná yíxiàr, hǎo ma?', '没问题！ Méi wèntí!', '对不起，我也拿了很多东西。 Duìbuqǐ, wǒ yě ná le hěn duō dōngxi.'],
        ['我可以进来吗？ Wǒ kěyǐ jìnlái ma?', '可以，请进！ Kěyǐ, qǐng jìn!', '请等一下儿。 Qǐng děng yíxiàr.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — đề nghị + ，怎么样？',
      head: ['Đề nghị', '，怎么样？', 'Câu hoàn chỉnh'],
      rows: [
        ['下个星期去爬山', '，怎么样？', '下个星期去爬山，怎么样？ Xià ge xīngqī qù pá shān, zěnmeyàng?'],
        ['晚上我请你吃饭', '，怎么样？', '晚上我请你吃饭，怎么样？ Wǎnshang wǒ qǐng nǐ chīfàn, zěnmeyàng?'],
        ['在商场门口见', '，怎么样？', '在商场门口见，怎么样？ Zài shāngchǎng ménkǒu jiàn, zěnmeyàng?'],
        ['我们先买票', '，怎么样？', '我们先买票，怎么样？ Wǒmen xiān mǎi piào, zěnmeyàng?'],
        ['给老师买这个礼物', '，怎么样？', '给老师买这个礼物，怎么样？ Gěi lǎoshī mǎi zhè ge lǐwù, zěnmeyàng?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt 怎么样 lên đầu: ~~怎么样我们去公园？~~ → **我们去公园，怎么样？**',
        'Đáp 行 bằng 是: hỏi 行吗？ mà đáp ~~是。~~ → **行。** / **不行。**',
        'Dùng 行吗 rồi thêm 吧: ~~八点来行吗吧？~~ → **八点来，行吗？**',
      ],
    },
    { t: 'rule', formula: 'Đề nghị + ，怎么样？ / 行吗？ / 好吗？ / 可以吗？', vi: 'Câu hỏi ý đứng sau. Đáp: 行 / 好 / 没问题 · 对不起，….' },
    { t: 'h', text: '⑤ Hẹn gặp: thời gian + 在 + chỗ + 见, 跟…见面, 那…吧' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '(S) + thời gian + 在 + chỗ + 见(面)。',
          vi: 'Giờ trước, chỗ sau, động từ cuối',
          examples: [
            { en: '{我们|wǒmen}{十|shí}{点|diǎn}{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}。', ro: 'Wǒmen shí diǎn zài gōngyuán ménkǒu jiàn.', vi: 'Chúng ta mười giờ gặp ở cổng công viên.' },
            { en: '{明天|míngtiān}{下午|xiàwǔ}{三|sān}{点|diǎn}{在|zài}{图书馆|túshūguǎn}{见面|jiànmiàn}。', ro: 'Míngtiān xiàwǔ sān diǎn zài túshūguǎn jiànmiàn.', vi: 'Ba giờ chiều mai gặp ở thư viện.' },
            { en: '{星期六|xīngqīliù}{上午|shàngwǔ}{在|zài}{地铁站|dìtiězhàn}{见|jiàn}{吧|ba}。', ro: 'Xīngqīliù shàngwǔ zài dìtiězhàn jiàn ba.', vi: 'Sáng thứ Bảy gặp ở ga tàu điện nhé.' },
            { en: '{晚上|wǎnshang}{七|qī}{点|diǎn}{在|zài}{电影院|diànyǐngyuàn}{里边|lǐbian}{见|jiàn}。', ro: 'Wǎnshang qī diǎn zài diànyǐngyuàn lǐbian jiàn.', vi: 'Bảy giờ tối gặp ở trong rạp.' },
          ],
        },
        {
          formula: 'S + 跟 / 和 + người + 见面。',
          vi: 'Gặp ai',
          examples: [
            { en: '{我|wǒ}{明天|míngtiān}{跟|gēn}{朋友|péngyou}{见面|jiànmiàn}。', ro: 'Wǒ míngtiān gēn péngyou jiànmiàn.', vi: 'Ngày mai tôi gặp bạn.' },
            { en: '{她|tā}{想|xiǎng}{和|hé}{你|nǐ}{见面|jiànmiàn}。', ro: 'Tā xiǎng hé nǐ jiànmiàn.', vi: 'Cô ấy muốn gặp bạn.' },
            { en: '{我|wǒ}{没|méi}{跟|gēn}{他|tā}{见面|jiànmiàn}。', ro: 'Wǒ méi gēn tā jiànmiàn.', vi: 'Tôi không gặp anh ấy.' },
            { en: '{你|nǐ}{什么|shénme}{时候|shíhou}{跟|gēn}{老师|lǎoshī}{见面|jiànmiàn}？', ro: 'Nǐ shénme shíhou gēn lǎoshī jiànmiàn?', vi: 'Khi nào bạn gặp cô giáo?' },
          ],
        },
        {
          formula: '那 + (S) + V + 吧。',
          vi: 'Vậy thì …',
          examples: [
            { en: '{你|nǐ}{没空儿|méi kòngr}？{那|nà}{下次|xià cì}{吧|ba}。', ro: 'Nǐ méi kòngr? Nà xià cì ba.', vi: 'Bạn không rảnh à? Vậy lần sau nhé.' },
            { en: '{下雨|xià yǔ}{了|le}，{那|nà}{我们|wǒmen}{坐|zuò}{出租车|chūzūchē}{吧|ba}。', ro: 'Xià yǔ le, nà wǒmen zuò chūzūchē ba.', vi: 'Mưa rồi, vậy chúng ta đi taxi đi.' },
            { en: '{那|nà}{明天|míngtiān}{见|jiàn}！', ro: 'Nà míngtiān jiàn!', vi: 'Vậy mai gặp!' },
            { en: '{那|nà}{我|wǒ}{给|gěi}{他|tā}{打电话|dǎ diànhuà}{吧|ba}。', ro: 'Nà wǒ gěi tā dǎ diànhuà ba.', vi: 'Vậy để tôi gọi cho anh ấy.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Thứ tự lời hẹn: **lớn → nhỏ** với thời gian (星期六 → 上午 → 十点), rồi **chỗ**, cuối cùng là **见**. **见面** đã có "mặt" bên trong nên không thêm người vào sau: phải nói **跟 + người + 见面**. Còn **见** thì có người theo sau được: 我想见你。 Wǒ xiǎng jiàn nǐ. Chữ **那** đầu câu không phải "kia" nữa mà là "**vậy thì**", nối với điều người kia vừa nói.',
    },
    {
      t: 'table',
      caption: 'Một lời hẹn đủ bốn ý',
      head: ['Ý', 'Hỏi', 'Ví dụ'],
      rows: [
        ['việc', '做什么？', '去公园'],
        ['giờ', '几点？ / 什么时候？', '星期六上午十点'],
        ['chỗ', '在哪儿见面？', '公园门口'],
        ['ai', '跟谁一起去？', '跟安娜一起'],
        ['cả câu', '—', '星期六上午十点，我跟安娜在公园门口等你。 Xīngqīliù shàngwǔ shí diǎn, wǒ gēn Ānnà zài gōngyuán ménkǒu děng nǐ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['我们在哪儿见面？ Wǒmen zài nǎr jiànmiàn?', '在宿舍门口见吧。 Zài sùshè ménkǒu jiàn ba.', '别在外边见，太冷了。 Bié zài wàibian jiàn, tài lěng le.'],
        ['你跟他见面了吗？ Nǐ gēn tā jiànmiàn le ma?', '见面了。 Jiànmiàn le.', '还没见面呢。 Hái méi jiànmiàn ne.'],
        ['明天几点见？ Míngtiān jǐ diǎn jiàn?', '九点见。 Jiǔ diǎn jiàn.', '明天不行，后天吧。 Míngtiān bùxíng, hòutiān ba.'],
        ['你想见谁？ Nǐ xiǎng jiàn shéi?', '我想见李老师。 Wǒ xiǎng jiàn Lǐ lǎoshī.', '我不想见他。 Wǒ bù xiǎng jiàn tā.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — thời gian + 在 + chỗ + 见',
      head: ['Thời gian', '在 + chỗ', '见', 'Câu hoàn chỉnh'],
      rows: [
        ['明天早上八点', '在学校门口', '见', '明天早上八点在学校门口见。 Míngtiān zǎoshang bā diǎn zài xuéxiào ménkǒu jiàn.'],
        ['星期天下午', '在商场里', '见', '星期天下午在商场里见。 Xīngqītiān xiàwǔ zài shāngchǎng li jiàn.'],
        ['今天晚上六点半', '在饭馆', '见', '今天晚上六点半在饭馆见。 Jīntiān wǎnshang liù diǎn bàn zài fànguǎn jiàn.'],
        ['下个星期三', '在图书馆', '见', '下个星期三在图书馆见。 Xià ge xīngqīsān zài túshūguǎn jiàn.'],
        ['后天中午', '在火车站', '见', '后天中午在火车站见。 Hòutiān zhōngwǔ zài huǒchēzhàn jiàn.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt người sau 见面: ~~我见面他。~~ → **我跟他见面。** / **我见他。**',
        'Đặt chỗ gặp cuối câu: ~~我们见面在公园。~~ → **我们在公园见面。**',
        'Nói giờ trước buổi: ~~十点上午星期六~~ → **星期六上午十点**.',
      ],
    },
    { t: 'rule', formula: 'Thời gian (lớn → nhỏ) + 在 + chỗ + 见 · S + 跟 + người + 见面', vi: '见面 không có người đứng sau. 那…吧 = vậy thì … nhé.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 17 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Tôi gọi điện cho bạn.', '我给你打电话。', 'Khác: "cho bạn" lên trước động từ.'],
        ['Tôi đi với Anna.', '我跟安娜一起去。', 'Khác: "với Anna" lên trước động từ.'],
        ['Chúng ta đi thôi!', '我们走吧！', 'Giống: từ đệm ở cuối câu.'],
        ['Chủ nhật đi, thấy sao?', '星期天去，怎么样？', 'Giống: hỏi ý đứng sau.'],
        ['Mười giờ gặp ở cổng công viên.', '十点在公园门口见。', 'Khác: chỗ đứng trước "gặp".'],
        ['Tôi gặp bạn tôi.', '我跟朋友见面。', 'Khác: 见面 cần 跟.'],
        ['Vậy lần sau nhé.', '那下次吧。', 'Giống từng chữ.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 17' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', '给 + người + V', '我给你打电话。', 'Làm gì cho ai'],
        ['②', '跟 / 和 + người + 一起 + V', '我跟安娜一起去。', 'Làm cùng ai'],
        ['③', '… + 吧', '我们走吧！', 'Rủ, khuyên, đoán'],
        ['④', '… ，怎么样？ / 行吗？', '星期天去，怎么样？', 'Hỏi ý'],
        ['⑤', 'giờ + 在 + chỗ + 见 · 跟…见面', '十点在门口见。', 'Hẹn gặp'],
      ],
    },
    {
      t: 'build',
      id: 'b17-np-ghep',
      title: 'Ghép câu — Bài 17',
      items: [
        { vi: 'Tôi gọi điện cho bạn.', chips: ['{我|wǒ}', '{给|gěi}', '{你|nǐ}', '{打电话|dǎ diànhuà}', '{跟|gēn}'], answer: ['{我|wǒ}', '{给|gěi}', '{你|nǐ}', '{打电话|dǎ diànhuà}'], ro: 'Wǒ gěi nǐ dǎ diànhuà.' },
        { vi: 'Hôm qua tôi không gọi cho anh ấy.', chips: ['{我|wǒ}', '{昨天|zuótiān}', '{没|méi}', '{给|gěi}', '{他|tā}', '{打电话|dǎ diànhuà}', '{了|le}'], answer: ['{我|wǒ}', '{昨天|zuótiān}', '{没|méi}', '{给|gěi}', '{他|tā}', '{打电话|dǎ diànhuà}'], alt: [['{昨天|zuótiān}', '{我|wǒ}', '{没|méi}', '{给|gěi}', '{他|tā}', '{打电话|dǎ diànhuà}']], ro: 'Wǒ zuótiān méi gěi tā dǎ diànhuà.' },
        { vi: 'Tôi đi công viên cùng Anna.', chips: ['{我|wǒ}', '{跟|gēn}', '{安娜|Ānnà}', '{一起|yìqǐ}', '{去|qù}', '{公园|gōngyuán}', '{给|gěi}'], answer: ['{我|wǒ}', '{跟|gēn}', '{安娜|Ānnà}', '{一起|yìqǐ}', '{去|qù}', '{公园|gōngyuán}'], ro: 'Wǒ gēn Ānnà yìqǐ qù gōngyuán.' },
        { vi: 'Chúng ta cùng ăn cơm nhé!', chips: ['{我们|wǒmen}', '{一起|yìqǐ}', '{吃饭|chīfàn}', '{吧|ba}', '{吗|ma}'], answer: ['{我们|wǒmen}', '{一起|yìqǐ}', '{吃饭|chīfàn}', '{吧|ba}'], ro: 'Wǒmen yìqǐ chīfàn ba!' },
        { vi: 'Chủ nhật đi xem phim, thấy sao?', chips: ['{星期天|xīngqītiān}', '{去|qù}', '{看|kàn}', '{电影|diànyǐng}', '{怎么样|zěnmeyàng}', '{吗|ma}'], answer: ['{星期天|xīngqītiān}', '{去|qù}', '{看|kàn}', '{电影|diànyǐng}', '{怎么样|zěnmeyàng}'], ro: 'Xīngqītiān qù kàn diànyǐng zěnmeyàng?' },
        { vi: 'Mười giờ gặp ở cổng trường.', chips: ['{十|shí}', '{点|diǎn}', '{在|zài}', '{学校|xuéxiào}', '{门口|ménkǒu}', '{见|jiàn}', '{跟|gēn}'], answer: ['{十|shí}', '{点|diǎn}', '{在|zài}', '{学校|xuéxiào}', '{门口|ménkǒu}', '{见|jiàn}'], ro: 'Shí diǎn zài xuéxiào ménkǒu jiàn.' },
        { vi: 'Ngày mai tôi gặp bạn (bạn bè).', chips: ['{我|wǒ}', '{明天|míngtiān}', '{跟|gēn}', '{朋友|péngyou}', '{见面|jiànmiàn}', '{给|gěi}'], answer: ['{我|wǒ}', '{明天|míngtiān}', '{跟|gēn}', '{朋友|péngyou}', '{见面|jiànmiàn}'], alt: [['{明天|míngtiān}', '{我|wǒ}', '{跟|gēn}', '{朋友|péngyou}', '{见面|jiànmiàn}']], ro: 'Wǒ míngtiān gēn péngyou jiànmiàn.' },
        { vi: 'Vậy chúng ta lần sau đi nhé.', chips: ['{那|nà}', '{我们|wǒmen}', '{下次|xià cì}', '{去|qù}', '{吧|ba}', '{吗|ma}'], answer: ['{那|nà}', '{我们|wǒmen}', '{下次|xià cì}', '{去|qù}', '{吧|ba}'], alt: [['{那|nà}', '{下次|xià cì}', '{我们|wǒmen}', '{去|qù}', '{吧|ba}']], ro: 'Nà wǒmen xià cì qù ba.' },
        { vi: 'Bạn tám giờ đến, được không?', chips: ['{你|nǐ}', '{八|bā}', '{点|diǎn}', '{来|lái}', '{行|xíng}', '{吗|ma}', '{吧|ba}'], answer: ['{你|nǐ}', '{八|bā}', '{点|diǎn}', '{来|lái}', '{行|xíng}', '{吗|ma}'], ro: 'Nǐ bā diǎn lái xíng ma?' },
        { vi: 'Xin cho tôi biết địa điểm.', chips: ['{请|qǐng}', '{告诉|gàosu}', '{我|wǒ}', '{地点|dìdiǎn}', '{给|gěi}'], answer: ['{请|qǐng}', '{告诉|gàosu}', '{我|wǒ}', '{地点|dìdiǎn}'], ro: 'Qǐng gàosu wǒ dìdiǎn.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b17-np-dien',
      title: 'Điền một từ vào （　）: 给 · 跟 · 一起 · 吧 · 怎么样 · 行 · 在 · 见 · 那 · 没',
      kind: 'fill',
      grammar: '给 / 跟 + người + V · … 吧 · …，怎么样？ · 在 + chỗ + 见',
      items: [
        { q: '{我|wǒ}{晚上|wǎnshang}（　）{你|nǐ}{打电话|dǎ diànhuà}。 (CHO)', answers: ['给'], hint: 'Đứng trước người nhận' },
        { q: '{我|wǒ}（　）{姐姐|jiějie}{一起|yìqǐ}{去|qù}{商场|shāngchǎng}。 (CÙNG, VỚI)', answers: ['跟', '和'], hint: 'Đi với 一起' },
        { q: '{我们|wǒmen}（　）{学习|xuéxí}{吧|ba}！ (CÙNG NHAU)', answers: ['一起', '一块儿'], hint: 'Đứng trước động từ' },
        { q: '{外边|wàibian}{太|tài}{冷|lěng}{了|le}，{我们|wǒmen}{坐|zuò}{出租车|chūzūchē}（　）！ (lời rủ, một chữ)', answers: ['吧'], hint: 'Trợ từ cuối câu' },
        { q: '{我们|wǒmen}{星期六|xīngqīliù}{去|qù}，（　）？ (THẤY SAO, ba chữ)', answers: ['怎么样'], hint: 'Hỏi ý' },
        { q: '{九|jiǔ}{点|diǎn}{见面|jiànmiàn}，（　）{吗|ma}？ — {没问题|méi wèntí}！ (ĐƯỢC, một chữ)', answers: ['行', '好'], hint: 'Hỏi có đồng ý không' },
        { q: '{我们|wǒmen}{十|shí}{点|diǎn}（　）{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}。 (Ở)', answers: ['在'], hint: 'Đứng trước chỗ gặp' },
        { q: '{好|hǎo}，{明天|míngtiān}（　）！ (GẶP, một chữ)', answers: ['见'], hint: 'Lời chào kết thúc' },
        { q: '{你|nǐ}{没|méi}{时间|shíjiān}？（　）{下次|xià cì}{吧|ba}。 (VẬY THÌ)', answers: ['那'], hint: 'Nối với điều vừa nghe' },
        { q: '{我|wǒ}{昨天|zuótiān}（　）{给|gěi}{他|tā}{发|fā}{短信|duǎnxìn}。 (KHÔNG, việc đã qua)', answers: ['没', '没有'], hint: 'Đứng trước 给' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 17',
      items: [
        m('"Tôi gọi điện cho mẹ." Câu nào đúng?', ['我打电话妈妈。', '我打给电话妈妈。', '我给妈妈打电话。', '我妈妈给打电话。'], 2, '给 + người + 打电话.'),
        m('"Cô ấy ăn cơm cùng tôi." Câu nào đúng?', ['她跟我一起吃饭。', '她吃饭跟我一起。', '她一起吃饭跟我。', '她跟一起我吃饭。'], 0, '跟 + người + 一起 đứng trước động từ.'),
        m('Bạn muốn rủ nhẹ nhàng. Câu nào hợp nhất?', ['我们走吗吧！', '走我们！', '我们走了没有！', '我们走吧！'], 3, '吧 cuối câu để rủ. 吧 và 吗 không đi cùng nhau.'),
        m('Câu nào **sai**?', ['我明天见他。', '我明天见面他。', '我明天跟他见面。', '我明天和他见面。'], 1, '见面 không có người đứng sau.'),
        m('"Ba giờ chiều mai gặp ở thư viện." Câu nào đúng?', ['见在图书馆明天下午三点。', '明天下午三点在图书馆见。', '三点下午明天在图书馆见。', '在图书馆见三点明天下午。'], 1, 'Thời gian lớn → nhỏ, rồi chỗ, rồi 见.'),
        m('A: 我星期天没空儿。 B: （　）', ['那你有空儿吗吧。', '你怎么样星期天？', '我跟你没见面。', '那下个星期吧。'], 3, '那…吧 = vậy thì … nhé.'),
        m('"Đừng gọi cho anh ấy nữa." Câu nào đúng?', ['别给他打电话了。', '给他别打电话了。', '别打电话他了。', '给他打别电话了。'], 0, '别 đứng trước 给.'),
        m('Bạn đoán người trước mặt là học sinh. Hỏi thế nào?', ['你是学生吧吗？', '你吧是学生？', '你是学生吧？', '你学生是怎么样？'], 2, 'Đoán khá chắc → 吧.'),
        m('Hỏi 八点行吗？ Đáp nào hợp?', ['是，八点吗。', '对，我八点。', '有，八点行。', '行，八点见。'], 3, 'Hỏi 行吗 → 行 / 不行.'),
        m('"Mẹ nấu cơm cho chúng tôi." Câu nào đúng?', ['妈妈做饭给我们吗。', '妈妈我们给做饭。', '妈妈给我们做饭。', '妈妈跟我们饭做。'], 2, '给 + người + V + O.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b17-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 17 — 12 chữ: 公 用 发 问 行 吧 园 事 空 给 帮 跟',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán hay gặp khi hẹn hò; nhận ra khung 囗 và phân biệt chắc các cặp 问 – 间, 给 – 绍, 园 – 国.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 17. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Bạn đã nói nhiều chữ này từ lâu: 请**问**, **公**司, **用**汉语, **给**我, 有**事**. Hôm nay gắn mặt chữ vào âm.',
        '**Khung 囗** (vây quanh) bao trọn chữ bên trong: **园** (vườn), và 国, 四, 回 đã học. Viết nét đáy sau cùng.',
        '**Bộ 口** (miệng) đứng bên trái **吧** như 吗, 呢, 吃, 喝: chữ của tiếng nói và ăn uống.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 17',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['公', 'gōng', 'CÔNG', '八 (bát — tám)', '4', 'chung, công', '公园 · 公司'],
        ['用', 'yòng', 'DỤNG', '用 (dụng — dùng)', '5', 'dùng', '不用 · 用手机'],
        ['发', 'fā', 'PHÁT', '又 (hựu — lại)', '5', 'gửi, phát', '发短信'],
        ['问', 'wèn', 'VẤN', '门 (môn — cửa)', '6', 'hỏi', '请问 · 问老师'],
        ['行', 'xíng', 'HÀNH', '行 (hành — đi)', '6', 'được; đi', '行吗 · 自行车'],
        ['吧', 'ba', 'BA', '口 (khẩu — miệng)', '7', 'trợ từ: nhé, đi', '走吧'],
        ['园', 'yuán', 'VIÊN', '囗 (vi — vây quanh)', '7', 'vườn', '公园'],
        ['事', 'shì', 'SỰ', '亅 (quyết — nét móc)', '8', 'việc', '有事 · 没事儿'],
        ['空', 'kòng', 'KHÔNG', '穴 (huyệt — hang)', '8', 'trống, rảnh', '有空儿'],
        ['给', 'gěi', 'CẤP', '纟 (mịch — sợi tơ)', '9', 'cho', '给你'],
        ['帮', 'bāng', 'BANG', '巾 (cân — khăn)', '9', 'giúp', '帮我 · 帮忙'],
        ['跟', 'gēn', 'CÂN', '足 (túc — chân)', '13', 'với, theo', '跟我去'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**公** = **八** (chia) + **厶** (riêng): đem của riêng chia ra thành của **chung**.',
        '**用**: cái thùng có vạch chia, đồ để **dùng**.',
        '**发**: bàn tay phóng vật gì đi, **gửi** đi.',
        '**问** = **门** (cửa) + **口** (miệng): ghé miệng vào cửa mà **hỏi**.',
        '**行**: hình ngã tư đường, **đi** được, thế là **được**.',
        '**吧** = **口** (miệng) + **巴** (âm bā): tiếng đệm phát ra từ miệng.',
        '**园** = **囗** (rào quanh) + **元** (âm yuán): khu **vườn** có rào.',
        '**事**: bàn tay cầm cây bút ghi **việc**.',
        '**空** = **穴** (hang) + **工** (âm gōng): cái hang **trống**.',
        '**给** = **纟** (sợi tơ) + **合** (hợp): nối sợi tơ mà trao **cho** nhau.',
        '**帮** = **邦** (âm bāng) + **巾** (khăn): đưa khăn **giúp** bạn lau mồ hôi.',
        '**跟** = **足** (chân) + **艮** (gợi âm): chân bước **theo**, đi **với**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**问 ↔ 间**: trong cửa có 口 là 问 (hỏi), có 日 là 间 (khoảng).',
        '**园 ↔ 国**: cùng khung 囗. Bên trong 园 là 元, bên trong 国 là 玉.',
        '**行** có hai âm: **xíng** (được, đi) và **háng** (trong 银行 "ngân hàng", học sau).',
        '**空** có hai âm: **kòng** (rảnh, 有空儿) và **kōng** (trống không, 空气 "không khí", học sau).',
        '**跟 ↔ 路**: cùng có 足 bên trái. Bên phải 跟 là 艮, bên phải 路 là 各.',
        '**用 ↔ 月**: 用 có nét sổ giữa, 月 thì không.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b17-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 吧 đọc nhẹ; 空 đọc kòng), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我们|wǒmen}{走|zǒu}{吧|ba}！', ro: 'Wǒmen zǒu ba!', vi: 'Chúng ta đi thôi!' },
        { text: '{请问|qǐngwèn}，{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', ro: 'Qǐngwèn, nín shì nǎ wèi?', vi: 'Xin hỏi, ai đấy ạ?' },
        { text: '{我|wǒ}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ro: 'Wǒ gěi nǐ dǎ diànhuà.', vi: 'Tôi gọi điện cho bạn.' },
        { text: '{你|nǐ}{有空儿|yǒu kòngr}{吗|ma}？', ro: 'Nǐ yǒu kòngr ma?', vi: 'Bạn rảnh không?' },
        { text: '{我|wǒ}{跟|gēn}{你|nǐ}{一起|yìqǐ}{去|qù}。', ro: 'Wǒ gēn nǐ yìqǐ qù.', vi: 'Tôi đi cùng bạn.' },
        { text: '{十|shí}{点|diǎn}{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}。', ro: 'Shí diǎn zài gōngyuán ménkǒu jiàn.', vi: 'Mười giờ gặp ở cổng công viên.' },
        { text: '{你|nǐ}{能|néng}{帮|bāng}{我|wǒ}{吗|ma}？', ro: 'Nǐ néng bāng wǒ ma?', vi: 'Bạn giúp tôi được không?' },
        { text: '{不用|búyòng}{谢|xiè}！', ro: 'Búyòng xiè!', vi: 'Không cần cảm ơn!' },
        { text: '{我|wǒ}{星期天|xīngqītiān}{有|yǒu}{事|shì}。', ro: 'Wǒ xīngqītiān yǒu shì.', vi: 'Chủ nhật tôi có việc.' },
        { text: '{行|xíng}，{没问题|méi wèntí}！', ro: 'Xíng, méi wèntí!', vi: 'Được, không vấn đề!' },
        { text: '{你|nǐ}{给|gěi}{我|wǒ}{发|fā}{照片|zhàopiàn}{吧|ba}。', ro: 'Nǐ gěi wǒ fā zhàopiàn ba.', vi: 'Bạn gửi ảnh cho tôi nhé.' },
        { text: '{别|bié}{忘记|wàngjì}{问|wèn}{老师|lǎoshī}。', ro: 'Bié wàngjì wèn lǎoshī.', vi: 'Đừng quên hỏi cô giáo.' },
        { text: '{下次|xià cì}{我们|wǒmen}{一起|yìqǐ}{去|qù}。', ro: 'Xià cì wǒmen yìqǐ qù.', vi: 'Lần sau chúng ta cùng đi.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['公用', 'gōngyòng', 'CÔNG DỤNG', 'dùng chung (từ mở rộng)'],
        ['发明', 'fāmíng', 'PHÁT MINH', 'phát minh (từ mở rộng)'],
        ['学问', 'xuéwen', 'HỌC VẤN', 'học vấn (từ mở rộng)'],
        ['行人', 'xíngrén', 'HÀNH NHÂN', 'người đi bộ (từ mở rộng)'],
        ['动物园', 'dòngwùyuán', 'ĐỘNG VẬT VIÊN', 'vườn thú (từ mở rộng)'],
        ['事故', 'shìgù', 'SỰ CỐ', 'sự cố, tai nạn (từ mở rộng)'],
        ['空中', 'kōngzhōng', 'KHÔNG TRUNG', 'trên không (từ mở rộng)'],
        ['公事', 'gōngshì', 'CÔNG SỰ', 'việc công (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b17-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về cuộc hẹn đi công viên. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{星期四|xīngqīsì}{晚上|wǎnshang}，{兰兰|Lánlan}{给|gěi}{王明|Wáng Míng}{打电话|dǎ diànhuà}。{她|tā}{说|shuō}：“{星期六|xīngqīliù}{我们|wǒmen}{一起|yìqǐ}{去|qù}{公园|gōngyuán}{吧|ba}！”{王明|Wáng Míng}{说|shuō}：“{行|xíng}！”', ro: 'Xīngqīsì wǎnshang, Lánlan gěi Wáng Míng dǎ diànhuà. Tā shuō: "Xīngqīliù wǒmen yìqǐ qù gōngyuán ba!" Wáng Míng shuō: "Xíng!"', vi: 'Tối thứ Năm, Lan gọi điện cho Vương Minh. Cô nói: "Thứ Bảy bọn mình cùng đi công viên nhé!" Vương Minh nói: "Được!"' },
        { text: '{他们|tāmen}{上午|shàngwǔ}{十|shí}{点|diǎn}{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见面|jiànmiàn}。{安娜|Ānnà}{跟|gēn}{兰兰|Lánlan}{一起|yìqǐ}{来|lái}。{大伟|Dàwěi}{忘记|wàngjì}{时间|shíjiān}{了|le}，{他|tā}{来|lái}{晚|wǎn}{了|le}。', ro: 'Tāmen shàngwǔ shí diǎn zài gōngyuán ménkǒu jiànmiàn. Ānnà gēn Lánlan yìqǐ lái. Dàwěi wàngjì shíjiān le, tā lái wǎn le.', vi: 'Họ gặp nhau lúc mười giờ sáng ở cổng công viên. Anna đến cùng Lan. Đại Vĩ quên giờ, cậu đến muộn.' },
        { text: '{公园|gōngyuán}{很|hěn}{大|dà}，{人|rén}{也|yě}{很|hěn}{多|duō}。{他们|tāmen}{走|zǒu}{了|le}{一|yí}{个|ge}{小时|xiǎoshí}，{然后|ránhòu}{一起|yìqǐ}{吃|chī}{面包|miànbāo}。{下次|xià cì}{他们|tāmen}{想|xiǎng}{去|qù}{爬山|pá shān}。', ro: 'Gōngyuán hěn dà, rén yě hěn duō. Tāmen zǒu le yí ge xiǎoshí, ránhòu yìqǐ chī miànbāo. Xià cì tāmen xiǎng qù pá shān.', vi: 'Công viên rộng, người cũng đông. Họ đi bộ một tiếng, sau đó cùng ăn bánh mì. Lần sau họ muốn đi leo núi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 17',
      items: [
        m('Chữ nào nghĩa là "hỏi"?', ['间', '问', '门', '用'], 1, '问 = 门 + 口. 间 có 日, 门 không có gì bên trong.'),
        m('Chữ 园 có khung ngoài là gì?', ['囗 (vây quanh)', '门 (cửa ra vào)', '口 nhỏ (miệng)', '冂 (hở đáy)'], 0, '囗 bao kín bốn phía. 口 nhỏ là miệng.'),
        m('Âm Hán Việt của 事 là gì?', ['SƯ', 'THỊ', 'SỰ', 'DỤNG'], 2, '事 = SỰ (việc). DỤNG là 用.'),
        m('Chữ nào điền vào （　）我打电话 để thành "gọi điện cho tôi"?', ['给', '跟', '帮', '发'], 0, '给我打电话. 跟 là với, 帮 là giúp.'),
        m('Trong 有空儿, chữ 空 đọc là:', ['kōng', 'gōng', 'hóng', 'kòng'], 3, 'Nghĩa "rảnh" đọc thanh 4. kōng là "trống không".'),
        m('动物园 trong bảng đoán nghĩa là:', ['vườn hoa', 'vườn thú', 'cổng trường', 'sân vận động'], 1, 'ĐỘNG VẬT VIÊN = vườn thú.'),
        m('Chữ 跟 có bộ 足. Bộ này nghĩa là gì?', ['tay', 'chân', 'miệng', 'sợi tơ'], 1, '足 = chân. 跟 = bước theo.'),
        m('Biển ghi 请问 · 您找谁？ thường gặp ở đâu?', ['bể bơi', 'bến xe', 'quầy hoa quả', 'quầy tiếp khách'], 3, '"Xin hỏi, ông/bà tìm ai?"'),
        m('Chữ nào có nhiều nét nhất?', ['跟', '帮', '给', '空'], 0, '跟 có 13 nét. 帮 và 给 có 9, 空 có 8.'),
        m('Câu nào viết đúng "Chúng ta đi thôi!"?', ['我们走把！', '我们走爸！', '我们走吧！', '我们走巴！'], 2, 'Trợ từ 吧 có bộ 口. 爸 là bố.'),
      ],
    },
    {
      t: 'write',
      id: 'b17-viet-chu',
      title: 'Tập viết 12 chữ của Bài 17',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 问 viết khung 门 trước, 口 sau; 园 nét đáy khung viết sau cùng; 事 nét sổ móc viết cuối.',
      chars: ['公', '用', '发', '问', '行', '吧', '园', '事', '空', '给', '帮', '跟'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b17-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 17 — kiểu đề HSK 1',
  goal: 'Nghe cuộc gọi và bắt đúng: ai gọi cho ai, rủ làm gì, nhận lời hay từ chối, mấy giờ và gặp ở đâu.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi bốn ô: **việc – giờ – chỗ – đi với ai**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Giờ hẹn hay bị **đổi** giữa chừng. Nghe đến khi hai người chốt bằng 行 xíng, 好 hǎo hoặc …见 … jiàn rồi mới chọn.',
        'Lời từ chối ít khi có chữ "không". Nghe 有事 yǒu shì, 没空儿 méi kòngr, 下次吧 xià cì ba thì hiểu là không đi.',
        'Phân biệt **给 gěi** (cho) với **跟 gēn** (với).',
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
      id: 'b17-nghe-1',
      title: 'Năm bức tranh về cuộc hẹn',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{他|tā}{在|zài}{打电话|dǎ diànhuà}{呢|ne}。', ro: 'Tā zài dǎ diànhuà ne.', vi: 'Anh ấy đang gọi điện.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{我们|wǒmen}{一起|yìqǐ}{吃饭|chīfàn}{吧|ba}！', ro: 'Wǒmen yìqǐ chīfàn ba!', vi: 'Chúng ta cùng ăn cơm nhé!' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{请|qǐng}{打开|dǎkāi}{书|shū}。', ro: 'Qǐng dǎkāi shū.', vi: 'Xin mở sách ra.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{他们|tāmen}{在|zài}{公园|gōngyuán}{里|li}{跑步|pǎobù}。', ro: 'Tāmen zài gōngyuán li pǎobù.', vi: 'Họ đang chạy bộ trong công viên.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{我|wǒ}{买|mǎi}{了|le}{两|liǎng}{张|zhāng}{门票|ménpiào}。', ro: 'Wǒ mǎi le liǎng zhāng ménpiào.', vi: 'Tôi mua hai tấm vé vào cửa.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một chàng trai áp điện thoại vào tai, đang nói.', ['Đúng (√)', 'Sai (×)'], 0, '在打电话 = đang gọi điện → khớp.'),
        m('Câu 2 — Tranh: hai người vẫy tay chào nhau ở bến xe, mỗi người đi một hướng.', ['Đúng (√)', 'Sai (×)'], 1, '一起吃饭吧 = cùng ăn cơm nhé. Trong tranh là chia tay.'),
        m('Câu 3 — Tranh: cô giáo giơ quyển sách đang mở, học sinh lật sách.', ['Đúng (√)', 'Sai (×)'], 0, '打开书 = mở sách ra → khớp.'),
        m('Câu 4 — Tranh: ba người chạy trên máy trong phòng tập.', ['Đúng (√)', 'Sai (×)'], 1, '在公园里 = trong công viên. Tranh ở trong nhà.'),
        m('Câu 5 — Tranh: một cô gái giơ hai tấm vé trước cổng công viên.', ['Đúng (√)', 'Sai (×)'], 0, '两张门票 = hai vé vào cửa → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b17-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh: nhận lời hay từ chối, giờ nào, ở đâu.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{星期天|xīngqītiān}{我们|wǒmen}{一起|yìqǐ}{去|qù}{游泳|yóuyǒng}，{怎么样|zěnmeyàng}？', ro: 'Xīngqītiān wǒmen yìqǐ qù yóuyǒng, zěnmeyàng?', vi: 'Chủ nhật bọn mình cùng đi bơi, thấy sao?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{对不起|duìbuqǐ}，{星期天|xīngqītiān}{我|wǒ}{要|yào}{学习|xuéxí}。{下次|xià cì}{吧|ba}。', ro: 'Duìbuqǐ, xīngqītiān wǒ yào xuéxí. Xià cì ba.', vi: 'Xin lỗi, Chủ nhật mình phải học. Để lần sau nhé.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{我们|wǒmen}{七|qī}{点|diǎn}{见|jiàn}，{行|xíng}{吗|ma}？', ro: 'Wǒmen qī diǎn jiàn, xíng ma?', vi: 'Bọn mình bảy giờ gặp, được không?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{七|qī}{点|diǎn}{太|tài}{早|zǎo}{了|le}，{七|qī}{点|diǎn}{半|bàn}{吧|ba}。', ro: 'Qī diǎn tài zǎo le, qī diǎn bàn ba.', vi: 'Bảy giờ sớm quá, bảy rưỡi nhé.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{喂|wéi}，{请问|qǐngwèn}{李老师|Lǐ lǎoshī}{在|zài}{吗|ma}？', ro: 'Wéi, qǐngwèn Lǐ lǎoshī zài ma?', vi: 'A lô, xin hỏi cô Lý có đó không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{她|tā}{不|bú}{在|zài}，{她|tā}{在|zài}{上课|shàngkè}{呢|ne}。{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', ro: 'Tā bú zài, tā zài shàngkè ne. Nín shì nǎ wèi?', vi: 'Cô ấy không có đây, cô đang lên lớp. Ai đấy ạ?' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{跟|gēn}{谁|shéi}{一起|yìqǐ}{去|qù}{上海|Shànghǎi}？', ro: 'Nǐ gēn shéi yìqǐ qù Shànghǎi?', vi: 'Bạn đi Thượng Hải với ai?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{我|wǒ}{哥哥|gēge}{没空儿|méi kòngr}，{我|wǒ}{跟|gēn}{姐姐|jiějie}{一起|yìqǐ}{去|qù}。', ro: 'Wǒ gēge méi kòngr, wǒ gēn jiějie yìqǐ qù.', vi: 'Anh tôi không rảnh, tôi đi cùng chị gái.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ có đi bơi Chủ nhật không?', ['có đi', 'không đi', 'chưa quyết định'], 1, '要学习 + 下次吧 = từ chối nhẹ.'),
        m('Cặp 2: Người nam muốn gặp lúc mấy giờ?', ['7:30', '7:00', '8:30'], 0, '七点太早了，七点半吧.'),
        m('Cặp 3: Cô Lý đang làm gì?', ['họp', 'gọi điện', 'lên lớp'], 2, '她在上课呢.'),
        m('Cặp 4: Người nam đi Thượng Hải với ai?', ['anh trai', 'chị gái', 'đi một mình'], 1, '哥哥没空儿, 跟姐姐一起去.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: rủ đi xem phim' },
    {
      t: 'listen',
      id: 'b17-nghe-3',
      title: 'Đại Vĩ gọi cho Anna',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{喂|wéi}，{安娜|Ānnà}，{你|nǐ}{晚上|wǎnshang}{有空儿|yǒu kòngr}{吗|ma}？', ro: 'Wéi, Ānnà, nǐ wǎnshang yǒu kòngr ma?', vi: 'A lô, Anna, tối nay bạn rảnh không?' },
        { who: '安娜', voice: 'zh-nu', text: '{有空儿|yǒu kòngr}。{什么|shénme}{事|shì}？', ro: 'Yǒu kòngr. Shénme shì?', vi: 'Rảnh. Có việc gì thế?' },
        { who: '大伟', voice: 'zh-nam', text: '{我们|wǒmen}{一起|yìqǐ}{去|qù}{看|kàn}{电影|diànyǐng}{吧|ba}！{王明|Wáng Míng}{也|yě}{去|qù}。', ro: 'Wǒmen yìqǐ qù kàn diànyǐng ba! Wáng Míng yě qù.', vi: 'Bọn mình cùng đi xem phim nhé! Vương Minh cũng đi.' },
        { who: '安娜', voice: 'zh-nu', text: '{好|hǎo}{啊|a}！{几|jǐ}{点|diǎn}{的|de}{电影|diànyǐng}？', ro: 'Hǎo a! Jǐ diǎn de diànyǐng?', vi: 'Hay đấy! Phim mấy giờ?' },
        { who: '大伟', voice: 'zh-nam', text: '{八|bā}{点|diǎn}。{我们|wǒmen}{七|qī}{点|diǎn}{在|zài}{宿舍|sùshè}{门口|ménkǒu}{见|jiàn}，{行|xíng}{吗|ma}？', ro: 'Bā diǎn. Wǒmen qī diǎn zài sùshè ménkǒu jiàn, xíng ma?', vi: 'Tám giờ. Bọn mình bảy giờ gặp ở cửa ký túc xá, được không?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{七|qī}{点|diǎn}{要|yào}{给|gěi}{我|wǒ}{妈妈|māma}{打电话|dǎ diànhuà}。{七|qī}{点|diǎn}{半|bàn}{怎么样|zěnmeyàng}？', ro: 'Wǒ qī diǎn yào gěi wǒ māma dǎ diànhuà. Qī diǎn bàn zěnmeyàng?', vi: 'Bảy giờ mình phải gọi cho mẹ. Bảy rưỡi thấy sao?' },
        { who: '大伟', voice: 'zh-nam', text: '{没问题|méi wèntí}！{我|wǒ}{买|mǎi}{票|piào}。{外边|wàibian}{很|hěn}{冷|lěng}，{你|nǐ}{多|duō}{穿|chuān}{一点儿|yìdiǎnr}。', ro: 'Méi wèntí! Wǒ mǎi piào. Wàibian hěn lěng, nǐ duō chuān yìdiǎnr.', vi: 'Không vấn đề! Mình mua vé. Ngoài trời lạnh, bạn mặc thêm vào nhé.' },
        { who: '安娜', voice: 'zh-nu', text: '{谢谢|xièxie}！{我|wǒ}{告诉|gàosu}{兰兰|Lánlan}。{七|qī}{点|diǎn}{半|bàn}{见|jiàn}！', ro: 'Xièxie! Wǒ gàosu Lánlan. Qī diǎn bàn jiàn!', vi: 'Cảm ơn! Mình báo Lan. Bảy rưỡi gặp!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('他们一起去做什么？', ['吃饭', '看电影', '学习'], 1, '我们一起去看电影吧.'),
        m('他们几点见面？', ['七点半', '七点', '八点'], 0, 'Bảy giờ bị đổi thành 七点半; 八点 là giờ phim.'),
        m('在哪儿见面？', ['电影院门口', '地铁站', '宿舍门口'], 2, '在宿舍门口见.'),
        m('七点安娜要做什么？', ['买票', '告诉大伟', '给妈妈打电话'], 2, '我七点要给我妈妈打电话.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Lời nhắn của cô Lý' },
    {
      t: 'listen',
      id: 'b17-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Cô Lý gửi lời nhắn thoại cho cả lớp. Ghi: đi đâu, hôm nào, mấy giờ, gặp ở đâu, mang gì.',
      lines: [
        { who: '李老师', voice: 'zh-nu', text: '{同学们|tóngxuémen}{好|hǎo}！{下个星期五|xià ge xīngqīwǔ}{没有|méiyǒu}{课|kè}，{我们|wǒmen}{一起|yìqǐ}{去|qù}{公园|gōngyuán}。', ro: 'Tóngxuémen hǎo! Xià ge xīngqīwǔ méiyǒu kè, wǒmen yìqǐ qù gōngyuán.', vi: 'Chào các em! Thứ Sáu tuần sau không có giờ học, chúng ta cùng đi công viên.' },
        { who: '李老师', voice: 'zh-nu', text: '{上午|shàngwǔ}{九|jiǔ}{点|diǎn}{在|zài}{学校|xuéxiào}{门口|ménkǒu}{见面|jiànmiàn}，{别|bié}{忘记|wàngjì}{时间|shíjiān}{和|hé}{地点|dìdiǎn}！', ro: 'Shàngwǔ jiǔ diǎn zài xuéxiào ménkǒu jiànmiàn, bié wàngjì shíjiān hé dìdiǎn!', vi: 'Chín giờ sáng gặp ở cổng trường, đừng quên giờ và chỗ nhé!' },
        { who: '李老师', voice: 'zh-nu', text: '{我们|wǒmen}{坐|zuò}{公交车|gōngjiāochē}{去|qù}，{路上|lùshang}{要|yào}{四十|sìshí}{分钟|fēnzhōng}。', ro: 'Wǒmen zuò gōngjiāochē qù, lùshang yào sìshí fēnzhōng.', vi: 'Chúng ta đi xe buýt, trên đường mất bốn mươi phút.' },
        { who: '李老师', voice: 'zh-nu', text: '{你们|nǐmen}{不用|búyòng}{买|mǎi}{门票|ménpiào}，{我|wǒ}{已经|yǐjīng}{买|mǎi}{了|le}。{最好|zuìhǎo}{带|dài}{一|yì}{瓶|píng}{水|shuǐ}。', ro: 'Nǐmen búyòng mǎi ménpiào, wǒ yǐjīng mǎi le. Zuìhǎo dài yì píng shuǐ.', vi: 'Các em không cần mua vé vào cửa, cô mua rồi. Tốt nhất nên mang một chai nước.' },
        { who: '李老师', voice: 'zh-nu', text: '{你|nǐ}{有|yǒu}{事|shì}，{不|bù}{能|néng}{去|qù}？{那|nà}{请|qǐng}{给|gěi}{我|wǒ}{打电话|dǎ diànhuà}。', ro: 'Nǐ yǒu shì, bù néng qù? Nà qǐng gěi wǒ dǎ diànhuà.', vi: 'Em nào có việc không đi được? Vậy hãy gọi điện cho cô.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('他们什么时候去公园？', ['下个星期五', '这个星期五', '下个星期四'], 0, '下个星期五没有课.'),
        m('在哪儿见面？', ['公园门口', '学校门口', '车站'], 1, '在学校门口见面.'),
        m('他们怎么去？', ['坐公交车', '坐地铁', '走路'], 0, '我们坐公交车去.'),
        m('谁买门票？', ['学生', '兰兰', '老师'], 2, '你们不用买门票，我已经买了.'),
        m('最好带什么？', ['雨伞', '水', '钱'], 1, '最好带一瓶水.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b17-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 17 — gọi điện rủ bạn đi chơi',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt khi gọi điện và hẹn gặp; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tự gọi một cuộc rủ bạn dài 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **喂 wéi** · **给 gěi / 跟 gēn** · **一起 yìqǐ** · **一块儿 yíkuàir** · **告诉 gàosu** (sau nhẹ) · **有空儿 yǒu kòngr** · **没问题 méi wèntí**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 17. Bài này rất hợp để gọi thật.',
        'Cuối bài: trả lời 5 câu hỏi về **cuối tuần của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b17-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu; 喂 ghi wéi như khi nghe điện thoại. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{喂|wéi}，{你好|nǐ hǎo}！', ipa: 'Wéi, nǐ hǎo!', vi: 'A lô, xin chào! — wéi lên giọng (từ điển ghi wèi)' },
        { text: '{我们|wǒmen}{走|zǒu}{吧|ba}！', ipa: 'Wǒmen zǒu ba!', vi: 'Chúng ta đi thôi! — ba nhẹ' },
        { text: '{没问题|méi wèntí}！', ipa: 'Méi wèntí!', vi: 'Không vấn đề! — méi wèntí 2–4–2' },
        { text: '{您|nín}{是|shì}{哪|nǎ}{位|wèi}？', ipa: 'Nín shì nǎ wèi?', vi: 'Ai đấy ạ? — nǎ wèi 3–4' },
        { text: '{你|nǐ}{有空儿|yǒu kòngr}{吗|ma}？', ipa: 'Nǐ yǒu kòngr ma?', vi: 'Bạn rảnh không? — kòngr cuốn lưỡi' },
        { text: '{我|wǒ}{给|gěi}{你|nǐ}{打电话|dǎ diànhuà}。', ipa: 'Wǒ gěi nǐ dǎ diànhuà.', vi: 'Tôi gọi điện cho bạn. — gěi nǐ dǎ: ba thanh 3' },
        { text: '{我|wǒ}{马上|mǎshàng}{到|dào}。', ipa: 'Wǒ mǎshàng dào.', vi: 'Tôi đến ngay. — mǎshàng 3–4' },
        { text: '{我们|wǒmen}{一起|yìqǐ}{去|qù}{吧|ba}！', ipa: 'Wǒmen yìqǐ qù ba!', vi: 'Chúng ta cùng đi nhé! — yìqǐ 4–3' },
        { text: '{星期六|xīngqīliù}{十|shí}{点|diǎn}，{怎么样|zěnmeyàng}？', ipa: 'Xīngqīliù shí diǎn, zěnmeyàng?', vi: 'Thứ Bảy mười giờ, thấy sao?' },
        { text: '{请|qǐng}{告诉|gàosu}{我|wǒ}{地点|dìdiǎn}。', ipa: 'Qǐng gàosu wǒ dìdiǎn.', vi: 'Xin cho tôi biết địa điểm. — gàosu: su nhẹ' },
        { text: '{在|zài}{公园|gōngyuán}{门口|ménkǒu}{见|jiàn}。', ipa: 'Zài gōngyuán ménkǒu jiàn.', vi: 'Gặp ở cổng công viên.' },
        { text: '{我|wǒ}{跟|gēn}{朋友|péngyou}{一起|yìqǐ}{去|qù}{商场|shāngchǎng}。', ipa: 'Wǒ gēn péngyou yìqǐ qù shāngchǎng.', vi: 'Tôi đi trung tâm mua sắm cùng bạn. — gēn thanh 1' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi nói qua điện thoại',
      items: [
        '**我给你打电话**: 我, 给, 你, 打 đều thanh 3. Nói liền thì ngắt nhóm **我给你 | 打电话**, các thanh 3 đứng trước thanh 3 đọc gần như thanh 2.',
        '**跟 gēn** thanh 1, đọc cao và ngang. Hạ giọng là dễ nghe thành 给.',
        '**行 xíng ↔ 姓 xìng**: được (thanh 2) và họ (thanh 4).',
        'Nói số giờ và chỗ hẹn **chậm lại một nhịp**, rồi nhắc lại lần nữa cho chắc.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Giám khảo đóng vai một người bạn gọi điện rủ đi chơi. Thí sinh nhận lời, rồi chốt giờ và chỗ. Đọc mẫu đối đáp dưới đây.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{喂|wéi}，{你好|nǐ hǎo}！{你|nǐ}{星期天|xīngqītiān}{有空儿|yǒu kòngr}{吗|ma}？', ro: 'Wéi, nǐ hǎo! Nǐ xīngqītiān yǒu kòngr ma?', vi: 'A lô, chào bạn! Chủ nhật bạn rảnh không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{有空儿|yǒu kòngr}。{有|yǒu}{什么|shénme}{事|shì}{吗|ma}？', ro: 'Yǒu kòngr. Yǒu shénme shì ma?', vi: 'Mình rảnh. Có việc gì không?' },
        { who: 'Giám khảo', role: 'examiner', text: '{我们|wǒmen}{一起|yìqǐ}{去|qù}{商场|shāngchǎng}{吧|ba}！', ro: 'Wǒmen yìqǐ qù shāngchǎng ba!', vi: 'Bọn mình cùng đi trung tâm mua sắm nhé!' },
        { who: 'Thí sinh', role: 'candidate', text: '{好|hǎo}{啊|a}，{我|wǒ}{想|xiǎng}{买|mǎi}{一|yí}{件|jiàn}{大衣|dàyī}。', ro: 'Hǎo a, wǒ xiǎng mǎi yí jiàn dàyī.', vi: 'Hay đấy, mình muốn mua một cái áo khoác.' },
        { who: 'Giám khảo', role: 'examiner', text: '{上午|shàngwǔ}{九|jiǔ}{点|diǎn}，{怎么样|zěnmeyàng}？', ro: 'Shàngwǔ jiǔ diǎn, zěnmeyàng?', vi: 'Chín giờ sáng, thấy sao?' },
        { who: 'Thí sinh', role: 'candidate', text: '{九|jiǔ}{点|diǎn}{太|tài}{早|zǎo}{了|le}，{十|shí}{点|diǎn}{行|xíng}{吗|ma}？', ro: 'Jiǔ diǎn tài zǎo le, shí diǎn xíng ma?', vi: 'Chín giờ sớm quá, mười giờ được không?' },
        { who: 'Giám khảo', role: 'examiner', text: '{行|xíng}！{在|zài}{哪儿|nǎr}{见面|jiànmiàn}？', ro: 'Xíng! Zài nǎr jiànmiàn?', vi: 'Được! Gặp ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{在|zài}{地铁站|dìtiězhàn}{见|jiàn}{吧|ba}。{你|nǐ}{跟|gēn}{谁|shéi}{一起|yìqǐ}{来|lái}？', ro: 'Zài dìtiězhàn jiàn ba. Nǐ gēn shéi yìqǐ lái?', vi: 'Gặp ở ga tàu điện nhé. Bạn đến cùng ai?' },
        { who: 'Giám khảo', role: 'examiner', text: '{我|wǒ}{跟|gēn}{我|wǒ}{妹妹|mèimei}{一起|yìqǐ}{来|lái}。', ro: 'Wǒ gēn wǒ mèimei yìqǐ lái.', vi: 'Mình đến cùng em gái.' },
        { who: 'Thí sinh', role: 'candidate', text: '{没问题|méi wèntí}，{星期天|xīngqītiān}{十|shí}{点|diǎn}{见|jiàn}！', ro: 'Méi wèntí, xīngqītiān shí diǎn jiàn!', vi: 'Không vấn đề, Chủ nhật mười giờ gặp!' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi hẹn',
      items: [
        'Đủ bốn ý: **việc, ngày giờ, chỗ, đi với ai**. Thiếu ý nào thì hỏi ngay.',
        'Muốn đổi giờ: nêu lý do ngắn rồi đề nghị giờ khác: 九点太早了，十点行吗？ Jiǔ diǎn tài zǎo le, shí diǎn xíng ma?',
        'Kết thúc bằng cách nhắc lại: 好，星期天十点见！ Hǎo, xīngqītiān shí diǎn jiàn!',
        'Không nghe rõ thì hỏi lại, đừng đoán: 对不起，几点？ Duìbuqǐ, jǐ diǎn?',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình**, rồi nghe lại xem 给 và 跟 đã đứng trước động từ chưa. Sau đó tự gọi một cuộc 40 giây: **chào và xưng tên → hỏi có rảnh không → rủ làm gì → giờ và chỗ → chào kết thúc**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{周末|zhōumò}{有空儿|yǒu kòngr}{吗|ma}？', ro: 'Nǐ zhōumò yǒu kòngr ma?', vi: 'Cuối tuần bạn rảnh không? → 有空儿 / 没空儿，我要…。' },
        { en: '{你|nǐ}{常常|chángcháng}{给|gěi}{谁|shéi}{打电话|dǎ diànhuà}？', ro: 'Nǐ chángcháng gěi shéi dǎ diànhuà?', vi: 'Bạn hay gọi điện cho ai? → 我常常给…打电话。' },
        { en: '{你|nǐ}{喜欢|xǐhuan}{跟|gēn}{谁|shéi}{一起|yìqǐ}{去|qù}{玩儿|wánr}？', ro: 'Nǐ xǐhuan gēn shéi yìqǐ qù wánr?', vi: 'Bạn thích đi chơi với ai? → 我喜欢跟…一起去玩儿。' },
        { en: '{我们|wǒmen}{一起|yìqǐ}{学|xué}{汉语|Hànyǔ}{吧|ba}，{怎么样|zěnmeyàng}？', ro: 'Wǒmen yìqǐ xué Hànyǔ ba, zěnmeyàng?', vi: 'Bọn mình cùng học tiếng Trung nhé, thấy sao? → 好啊！/ 行，几点？' },
        { en: '{我们|wǒmen}{几|jǐ}{点|diǎn}{在|zài}{哪儿|nǎr}{见面|jiànmiàn}？', ro: 'Wǒmen jǐ diǎn zài nǎr jiànmiàn?', vi: 'Bọn mình mấy giờ gặp ở đâu? → …点在…见吧。' },
      ],
    },
    {
      t: 'speak',
      id: 'b17-noi-ghi-am',
      part: '1',
      questions: ['你周末有空儿吗？', '你常常给谁打电话？', '你喜欢跟谁一起去玩儿？', '我们一起学汉语吧，怎么样？', '我们几点在哪儿见面？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b17-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 17 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 17: 给 và 跟 đứng trước động từ, rủ bằng 吧, hỏi ý, hẹn giờ và chỗ, đọc hiểu một chuỗi tin nhắn hẹn gặp.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu "cùng" nhận cả 一起 lẫn 一块儿, cả 跟 lẫn 和.',
        'Ô pinyin: gõ **có dấu** (yìqǐ) hoặc **dạng số** (yi4qi3).',
        'Công thức cốt lõi: **给 + người + 打电话** · **跟 + người + 一起 + V** · **…吧** · **…，怎么样？** · **giờ + 在 + chỗ + 见**.',
        'Đạt ≥ 80% → sang **Bài 18** (sức khoẻ). Dưới 70% → ôn kỹ Ngữ pháp ① (给) và ⑤ (hẹn gặp).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b17-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '给 + người + V · 跟…一起 · 吧 · 怎么样 / 行吗 · 在…见',
      items: [
        { q: 'Tối nay tôi gọi điện cho bạn.', answers: ['我今天晚上给你打电话。', '今天晚上我给你打电话。', '我晚上给你打电话。', '晚上我给你打电话。', '我今天晚上打电话给你。', '今天晚上我打电话给你。', '我今晚给你打电话。', '今晚我给你打电话。'], hint: '晚上 · 给你 · 打电话' },
        { q: 'Chúng ta cùng đi công viên nhé!', answers: ['我们一起去公园吧！', '我们一块儿去公园吧！'], hint: '一起 · 公园 · 吧' },
        { q: 'Chủ nhật bạn rảnh không?', answers: ['你星期天有空儿吗？', '星期天你有空儿吗？', '你星期天有空吗？', '星期天你有空吗？', '你星期天有时间吗？', '星期天你有时间吗？', '你星期日有空儿吗？', '星期日你有空儿吗？'], hint: '星期天 · 有空儿 · 吗' },
        { q: 'Tôi đi trung tâm mua sắm cùng chị gái.', answers: ['我跟姐姐一起去商场。', '我和姐姐一起去商场。', '我跟我姐姐一起去商场。', '我和我姐姐一起去商场。', '我跟姐姐一块儿去商场。', '我和姐姐一块儿去商场。', '我跟姐姐去商场。', '我和姐姐去商场。'], hint: '跟姐姐 · 一起 · 商场' },
        { q: 'Mười giờ gặp ở cổng trường.', answers: ['十点在学校门口见。', '十点在学校门口见面。', '我们十点在学校门口见。', '我们十点在学校门口见面。'], hint: '十点 · 在学校门口 · 见' },
        { q: 'Xin hỏi, cô Lý có đó không?', answers: ['请问，李老师在吗？', '请问，李老师在不在？'], hint: '请问 · 在 · 吗' },
        { q: 'Tôi đến ngay!', answers: ['我马上到！', '我马上来！', '我马上就到！', '我马上就来！'], hint: '马上 · 到' },
        { q: 'Bạn giúp tôi được không?', answers: ['你能帮我吗？', '你可以帮我吗？', '你能不能帮我？', '你帮我，行吗？', '你帮我，好吗？', '你能帮帮我吗？'], hint: '能 · 帮我 · 吗' },
        { q: 'Không cần mua vé.', answers: ['不用买票。', '不用买门票。', '你不用买票。'], hint: '不用 · 买票' },
        { q: 'Đừng quên giờ!', answers: ['别忘记时间！', '别忘了时间！', '你别忘记时间！', '别忘记了时间！'], hint: '别 · 忘记 · 时间' },
        { q: 'Ngày mai tôi gặp bạn tôi.', answers: ['我明天跟朋友见面。', '明天我跟朋友见面。', '我明天和朋友见面。', '明天我和朋友见面。', '我明天跟我朋友见面。', '明天我跟我朋友见面。', '我明天见朋友。', '明天我见朋友。', '我明天和我朋友见面。', '明天我和我朋友见面。'], hint: '跟朋友 · 见面' },
        { q: 'Bạn bận à? Vậy lần sau nhé.', answers: ['你很忙？那下次吧。', '你忙吗？那下次吧。', '你很忙吗？那下次吧。', '你在忙吗？那下次吧。', '你在忙？那下次吧。'], hint: '忙 · 那 · 下次吧' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b17-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '一起 yìqǐ · 告诉 gàosu · 马上 mǎshàng · 公园 gōngyuán',
      items: [
        { q: '一起 (cùng nhau)', answers: py('yìqǐ', 'yi4qi3', 'yì qǐ', 'yi4 qi3'), hint: '一 trước thanh 3' },
        { q: '给 (cho)', answers: py('gěi', 'gei3'), hint: 'thanh 3' },
        { q: '跟 (với)', answers: py('gēn', 'gen1'), hint: 'thanh 1' },
        { q: '告诉 (báo cho)', answers: py('gàosu', 'gao4su', 'gao4su5', 'gào su', 'gao4 su'), hint: '4 + nhẹ' },
        { q: '公园 (công viên)', answers: py('gōngyuán', 'gong1yuan2', 'gōng yuán', 'gong1 yuan2'), hint: '1 + 2' },
        { q: '马上 (ngay)', answers: py('mǎshàng', 'ma3shang4', 'mǎ shàng', 'ma3 shang4'), hint: '3 + 4' },
        { q: '帮忙 (giúp đỡ)', answers: py('bāngmáng', 'bang1mang2', 'bāng máng', 'bang1 mang2'), hint: '1 + 2' },
        { q: '商场 (trung tâm mua sắm)', answers: py('shāngchǎng', 'shang1chang3', 'shāng chǎng', 'shang1 chang3'), hint: '1 + 3' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b17-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 我（　）朋友一起学习。', ['给', '吧', '跟', '见'], 2, '"Với" bạn → 跟.'),
        m('Chọn từ đúng: 请你（　）我发短信。', ['跟', '给', '一起', '见面'], 1, '"Cho" tôi → 给.'),
        m('Bạn nghe máy, người kia hỏi 请问，王明在吗？ Vương Minh vắng nhà. Bạn nói:', ['他不在，您是哪位？', '他没在哪位？', '不用谢，他是。', '他在，再见。'], 0, 'Báo không có nhà, rồi hỏi người gọi là ai.'),
        m('Bạn không đi được, muốn từ chối nhẹ:', ['我不去，你别说了。', '行，没问题，几点？', '对不起，我有事，下次吧。', '你有空儿吧？'], 2, 'Xin lỗi + lý do + 下次吧.'),
        m('Câu nào **sai**?', ['我们见面在公园。', '我们在公园见面。', '我们去公园见面。', '我们在公园门口见。'], 0, 'Chỗ gặp đứng trước 见面.'),
        m('"Anh ấy gửi ảnh cho tôi." (đã gửi) Câu nào đúng?', ['他发我给了照片。', '他跟我发照片给。', '他照片我给发了没有。', '他给我发了照片。'], 3, '给我 + 发了 + 照片.'),
        m('A: 对不起，我来晚了！ B: （　）', ['不用谢，走了。', '没事儿，我们走吧。', '没问题吗？', '有事，你走。'], 1, 'Đáp lời xin lỗi: 没事儿 / 没关系.'),
        m('你跟谁一起去？ Câu đáp nào hợp?', ['我坐地铁去。', '我一个人去。', '我三点去。', '我去商场。'], 1, 'Hỏi "với ai" → tên người hoặc 一个人 (một mình).'),
        m('Câu nào là lời **đoán**?', ['你是李老师吗？', '李老师是谁？', '李老师，走吧！', '你是李老师吧？'], 3, 'Câu + 吧？ = chắc là … nhỉ? Trong 走吧, 吧 là lời rủ.'),
        m('Thứ tự nào đúng khi hẹn?', ['星期六下午两点在商场见', '下午星期六两点见在商场', '在商场见星期六两点下午', '两点下午星期六商场在见'], 0, 'Ngày → buổi → giờ → 在 + chỗ → 见.'),
        m('Bạn tới nơi, gọi cho bạn đang ở trong nhà:', ['我在门口，你出去吧。', '我在里边，你进来吧。', '我在门口，你出来吧。', '我在门口，你进去了。'], 2, 'Người nói đứng ngoài, bảo bạn ra phía mình → 出来.'),
        m('不用等我 nghĩa là gì?', ['Đợi tôi một chút.', 'Vì sao không đợi tôi?', 'Tôi không đợi được.', 'Không cần đợi tôi.'], 3, '不用 + động từ = không cần.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b17-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Cô ấy ngày nào cũng gọi cho mẹ.', chips: ['{她|tā}', '{每天|měi tiān}', '{都|dōu}', '{给|gěi}', '{妈妈|māma}', '{打电话|dǎ diànhuà}', '{跟|gēn}'], answer: ['{她|tā}', '{每天|měi tiān}', '{都|dōu}', '{给|gěi}', '{妈妈|māma}', '{打电话|dǎ diànhuà}'], ro: 'Tā měi tiān dōu gěi māma dǎ diànhuà.' },
        { vi: 'Tôi và Đại Vĩ cùng học tiếng Anh.', chips: ['{我|wǒ}', '{跟|gēn}', '{大伟|Dàwěi}', '{一起|yìqǐ}', '{学|xué}', '{英语|Yīngyǔ}', '{给|gěi}'], answer: ['{我|wǒ}', '{跟|gēn}', '{大伟|Dàwěi}', '{一起|yìqǐ}', '{学|xué}', '{英语|Yīngyǔ}'], alt: [['{大伟|Dàwěi}', '{跟|gēn}', '{我|wǒ}', '{一起|yìqǐ}', '{学|xué}', '{英语|Yīngyǔ}']], ro: 'Wǒ gēn Dàwěi yìqǐ xué Yīngyǔ.' },
        { vi: 'Chúng ta đi taxi đi!', chips: ['{我们|wǒmen}', '{坐|zuò}', '{出租车|chūzūchē}', '{吧|ba}', '{吗|ma}'], answer: ['{我们|wǒmen}', '{坐|zuò}', '{出租车|chūzūchē}', '{吧|ba}'], ro: 'Wǒmen zuò chūzūchē ba!' },
        { vi: 'Gặp ở ga tàu điện ngầm, thấy sao?', chips: ['{在|zài}', '{地铁站|dìtiězhàn}', '{见面|jiànmiàn}', '{怎么样|zěnmeyàng}', '{吧|ba}'], answer: ['{在|zài}', '{地铁站|dìtiězhàn}', '{见面|jiànmiàn}', '{怎么样|zěnmeyàng}'], ro: 'Zài dìtiězhàn jiànmiàn zěnmeyàng?' },
        { vi: 'Xin hỏi, ai đấy ạ?', chips: ['{请问|qǐngwèn}', '{您|nín}', '{是|shì}', '{哪|nǎ}', '{位|wèi}', '{吗|ma}'], answer: ['{请问|qǐngwèn}', '{您|nín}', '{是|shì}', '{哪|nǎ}', '{位|wèi}'], ro: 'Qǐngwèn nín shì nǎ wèi?' },
        { vi: 'Bạn tốt nhất nên đi hỏi cô giáo.', chips: ['{你|nǐ}', '{最好|zuìhǎo}', '{去|qù}', '{问|wèn}', '{老师|lǎoshī}', '{吗|ma}'], answer: ['{你|nǐ}', '{最好|zuìhǎo}', '{去|qù}', '{问|wèn}', '{老师|lǎoshī}'], ro: 'Nǐ zuìhǎo qù wèn lǎoshī.' },
        { vi: 'Đừng quên mang vé vào cửa.', chips: ['{别|bié}', '{忘记|wàngjì}', '{带|dài}', '{门票|ménpiào}', '{吧|ba}'], answer: ['{别|bié}', '{忘记|wàngjì}', '{带|dài}', '{门票|ménpiào}'], ro: 'Bié wàngjì dài ménpiào.' },
        { vi: 'Tôi chưa báo cho anh ấy địa điểm.', chips: ['{我|wǒ}', '{还|hái}', '{没|méi}', '{告诉|gàosu}', '{他|tā}', '{地点|dìdiǎn}', '{给|gěi}'], answer: ['{我|wǒ}', '{还|hái}', '{没|méi}', '{告诉|gàosu}', '{他|tā}', '{地点|dìdiǎn}'], ro: 'Wǒ hái méi gàosu tā dìdiǎn.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b17-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '给 / 跟 + người trước động từ · 帮忙, 见面 không có người theo sau · 吧 không đi với 吗',
      items: [
        { q: '~~我打电话你。~~ (Tôi gọi điện cho bạn.)', answers: ['我给你打电话。', '我打电话给你。'], hint: 'Thiếu chữ "cho"' },
        { q: '~~我去公园跟安娜一起。~~ (Tôi đi công viên cùng Anna.)', answers: ['我跟安娜一起去公园。', '我和安娜一起去公园。'], hint: '"Cùng ai" đứng trước động từ' },
        { q: '~~你能帮忙我吗？~~ (Bạn giúp tôi được không?)', answers: ['你能帮我吗？', '你能给我帮忙吗？'], hint: '帮忙 không có người theo sau' },
        { q: '~~我们走吧吗？~~ (Chúng ta đi nhé!)', answers: ['我们走吧！', '我们走吧？', '我们走，好吗？', '我们走，行吗？'], hint: '吧 và 吗 không đi cùng' },
        { q: '~~我明天见面老师。~~ (Ngày mai tôi gặp cô giáo.)', answers: ['我明天跟老师见面。', '我明天和老师见面。', '我明天见老师。', '明天我跟老师见面。', '明天我和老师见面。', '明天我见老师。'], hint: '见面 không có người theo sau' },
        { q: '~~我给他没打电话。~~ (Tôi không gọi cho anh ấy, đã qua.)', answers: ['我没给他打电话。', '我没有给他打电话。'], hint: '没 đứng trước 给' },
        { q: '~~我们见在学校门口。~~ (Chúng ta gặp ở cổng trường.)', answers: ['我们在学校门口见。', '我们在学校门口见面。'], hint: 'Chỗ gặp đứng trước động từ' },
        { q: '~~请告诉给我时间。~~ (Xin cho tôi biết giờ.)', answers: ['请告诉我时间。', '请你告诉我时间。', '请您告诉我时间。'], hint: '告诉 + người, không thêm chữ "cho"' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Tin nhắn hẹn đi chơi',
      intro: 'Lan, Anna và Vương Minh nhắn tin cho nhau. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{兰兰|Lánlan}：{大家|dàjiā}{好|hǎo}！{星期天|xīngqītiān}{我们|wǒmen}{一起|yìqǐ}{去|qù}{商场|shāngchǎng}{吧|ba}。{我|wǒ}{想|xiǎng}{给|gěi}{妹妹|mèimei}{买|mǎi}{生日|shēngrì}{礼物|lǐwù}。{上午|shàngwǔ}{十|shí}{点|diǎn}，{怎么样|zěnmeyàng}？' },
        { label: 'B', text: '{安娜|Ānnà}：{好|hǎo}{啊|a}！{我|wǒ}{也|yě}{想|xiǎng}{买|mǎi}{衣服|yīfu}。{我|wǒ}{跟|gēn}{你|nǐ}{一起|yìqǐ}{去|qù}。{王明|Wáng Míng}：{对不起|duìbuqǐ}，{星期天|xīngqītiān}{上午|shàngwǔ}{我|wǒ}{要|yào}{帮|bāng}{妈妈|māma}{做|zuò}{事|shì}。{下午|xiàwǔ}{行|xíng}{吗|ma}？' },
        { label: 'C', text: '{兰兰|Lánlan}：{没问题|méi wèntí}！{那|nà}{下午|xiàwǔ}{两|liǎng}{点|diǎn}{在|zài}{商场|shāngchǎng}{门口|ménkǒu}{见|jiàn}{吧|ba}。{王明|Wáng Míng}：{行|xíng}！{大伟|Dàwěi}{没有|méiyǒu}{看|kàn}{短信|duǎnxìn}，{我|wǒ}{给|gěi}{他|tā}{打电话|dǎ diànhuà}。{兰兰|Lánlan}：{谢谢|xièxie}！{告诉|gàosu}{他|tā}{时间|shíjiān}{和|hé}{地点|dìdiǎn}，{他|tā}{常常|chángcháng}{忘记|wàngjì}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b17-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('兰兰为什么去商场？', ['给妈妈买衣服', '跟大伟见面', '给妹妹买礼物'], 2, 'Đoạn A: 我想给妹妹买生日礼物.'),
        m('他们几点见面？', ['下午两点', '上午十点', '晚上两点'], 0, 'Mười giờ sáng bị đổi vì Vương Minh bận. Đoạn C chốt 下午两点.'),
        m('王明上午要做什么？', ['跟安娜买衣服', '帮妈妈做事', '给大伟打电话'], 1, 'Đoạn B: 上午我要帮妈妈做事.'),
        m('谁给大伟打电话？', ['王明', '兰兰', '安娜'], 0, 'Đoạn C: Vương Minh nói 我给他打电话.'),
        m('Câu nào **đúng** với bài đọc?', ['Anna không đi được.', 'Họ gặp nhau ở ký túc xá.', 'Đại Vĩ chưa xem tin nhắn.'], 2, 'Đoạn C: 大伟没有看短信. Anna đi cùng Lan; chỗ gặp là 商场门口.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 17',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 17', 'Sang Bài 18 (sức khoẻ, 怎么样, 有点儿). Gọi 📞 CuongMini rủ đi chơi, chốt đủ giờ và chỗ.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "Một lời hẹn đủ bốn ý" và bảng "Cùng một câu, đổi chữ cuối".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ① (给 + người + V) và ⑤ (跟…见面), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_17: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
