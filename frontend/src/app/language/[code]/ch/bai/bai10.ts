/**
 * Bài 10 — HSK 1 · 在哪儿: vị trí, 在, 这儿/那儿, danh từ + 上/里/旁边, 有 và 在, 在 + nơi chốn + động từ (khoá CH).
 * Bài cuối chặng 2 ⇒ có thêm mục Kiểm tra chặng 2 (40 câu, Bài 6–10).
 *
 * Phạm vi: từ Bài 1–9 + hỏi/chỉ chỗ (在, 哪儿/哪里, 这儿/这里, 那儿/那里), nơi chốn (图书馆, 医院, 洗手间, 房间, 车站),
 * đồ trong phòng (桌子, 床, 书包, 电脑, 门), phương hướng (上/下/里/外/前/后/左/右 + 边, 旁边, 中间).
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 教室, 宿舍, 椅子, 张 (bàn, giường), 把 (ghế).
 * Chưa dùng 怎么/坐 (Bài 11), 会/喜欢 (Bài 13), 在…呢 đang làm (Bài 16), 吧 (Bài 17), 在 đứng sau động từ (住在, 坐在…).
 *
 * Quy ước pinyin như Bài 0–9: 3+3 ghi theo từ điển (哪里 nǎlǐ, 洗手间 xǐshǒujiān); 不 và 一 ghi theo cách đọc (不在 bú zài).
 * 上, 里 sau danh từ ghi thanh nhẹ (桌子上 zhuōzi shang, 书包里 shūbāo li); 上边, 里边… ghi -bian, riêng 旁边 pángbiān.
 *
 * Nhân vật như Bài 9. Sự thật mới chốt ở Bài 10:
 * - Trong trường: phòng học, thư viện (sau khu phòng học, cạnh cửa hàng), ký túc xá sau thư viện; không có bệnh viện.
 * - Trước cổng trường là bến xe; bệnh viện cạnh bến xe, hiệu sách sau bến xe, quán của bà chủ bên phải bến xe.
 * - Lan và Anna ở chung phòng ký túc xá: giường Lan bên trái, giường Anna bên phải, bàn ở giữa.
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
  id: 'b10-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 在哪儿 — Tìm điện thoại, hỏi đường, gọi cho bạn',
  goal: 'Hỏi và nói đồ vật, toà nhà, con người đang ở đâu; hiểu các từ trên, dưới, trong, ngoài, trước, sau, cạnh; nói mình đang làm gì ở đâu.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 10 học gì',
      items: [
        'Hỏi ở đâu: **图书馆在哪儿？ Túshūguǎn zài nǎr?** (Thư viện ở đâu?) → **图书馆在教室后边。 Túshūguǎn zài jiàoshì hòubian.** (Thư viện ở phía sau phòng học.)',
        'Chữ **在** zài: vừa là "ở" (**我在家 wǒ zài jiā**), vừa là "ở / tại" đứng trước động từ (**我在家吃饭 wǒ zài jiā chīfàn**).',
        'Chỉ vị trí: **đồ vật + 上 / 里 / 旁边…**: **桌子上 zhuōzi shang** (trên bàn), **书包里 shūbāo li** (trong cặp). Ngược thứ tự tiếng Việt.',
        '**这儿** zhèr (chỗ này) · **那儿** nàr (chỗ kia) · **哪儿** nǎr (chỗ nào). Chỗ của một người: **我这儿 wǒ zhèr**, **老师那儿 lǎoshī nàr**.',
        'Nơi chốn đứng **trước** động từ: **我在图书馆学习。 Wǒ zài túshūguǎn xuéxí.** Không nói ~~我学习在图书馆~~.',
      ],
    },
    { t: 'h', text: 'Học xong Bài 10 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Trong phòng ký túc xá', 'Hỏi đồ của mình ở đâu, tả đồ nằm trên, dưới, trong', '我的手机在哪儿？在床下边！'],
        ['2. Trong sân trường', 'Hỏi đường tới thư viện, nhà vệ sinh, bệnh viện', '请问，图书馆在哪儿？'],
        ['3. Gọi điện cho bạn', 'Nói mình đang ở đâu, làm gì ở đó, hẹn chỗ gặp', '我在图书馆学习。你来我们这儿吗？'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Lần này hãy **vẽ một sơ đồ nhỏ** trong lúc nghe: cái bàn, cái giường, toà nhà nào cạnh toà nhà nào. Vẽ đúng tức là đã hiểu đúng.',
    },
    { t: 'h', text: 'Tình huống 1 — Điện thoại của Lan đâu rồi?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Bảy giờ rưỡi sáng, Lan và Anna sắp đi học. Lan tìm mãi không thấy điện thoại. Trong phòng ký túc xá có hai giường, một bàn, hai cái ghế, và đồ đạc bày khá lộn xộn.',
    },
    {
      t: 'dialogue',
      title: '我的手机在哪儿？— Điện thoại của mình ở đâu?',
      lines: [
        { who: '兰兰 Lan', role: 'a', text: '{安娜|Ānnà}，{我|wǒ}{的|de}{手机|shǒujī}{在|zài}{哪儿|nǎr}？{你|nǐ}{知道|zhīdào}{吗|ma}？', ro: 'Ānnà, wǒ de shǒujī zài nǎr? Nǐ zhīdào ma?', vi: 'Anna ơi, điện thoại của mình ở đâu? Bạn biết không?' },
        { who: '安娜 Anna', role: 'c', text: '{在|zài}{桌子|zhuōzi}{上|shang}{吗|ma}？', ro: 'Zài zhuōzi shang ma?', vi: 'Trên bàn à?' },
        { who: '兰兰 Lan', role: 'a', text: '{不|bú}{在|zài}。{桌子|zhuōzi}{上|shang}{有|yǒu}{书|shū}、{杯子|bēizi}{和|hé}{电脑|diànnǎo}，{没有|méiyǒu}{手机|shǒujī}。', ro: 'Bú zài. Zhuōzi shang yǒu shū, bēizi hé diànnǎo, méiyǒu shǒujī.', vi: 'Không có. Trên bàn có sách, cốc và máy tính, không có điện thoại.' },
        { who: '安娜 Anna', role: 'c', text: '{在|zài}{你|nǐ}{的|de}{书包|shūbāo}{里|li}{吗|ma}？', ro: 'Zài nǐ de shūbāo li ma?', vi: 'Trong cặp sách của bạn à?' },
        { who: '兰兰 Lan', role: 'a', text: '{也|yě}{不|bú}{在|zài}。{书包|shūbāo}{里|li}{有|yǒu}{三|sān}{本|běn}{书|shū}{和|hé}{一|yì}{瓶|píng}{水|shuǐ}。', ro: 'Yě bú zài. Shūbāo li yǒu sān běn shū hé yì píng shuǐ.', vi: 'Cũng không. Trong cặp có ba quyển sách và một chai nước.' },
        { who: '安娜 Anna', role: 'c', text: '{椅子|yǐzi}{上|shang}{呢|ne}？{椅子|yǐzi}{上|shang}{有|yǒu}{很|hěn}{多|duō}{衣服|yīfu}。', ro: 'Yǐzi shang ne? Yǐzi shang yǒu hěn duō yīfu.', vi: 'Còn trên ghế? Trên ghế có nhiều quần áo lắm.' },
        { who: '兰兰 Lan', role: 'a', text: '{椅子|yǐzi}{上|shang}{也|yě}{没有|méiyǒu}。', ro: 'Yǐzi shang yě méiyǒu.', vi: 'Trên ghế cũng không có.' },
        { who: '安娜 Anna', role: 'c', text: '{床|chuáng}{下边|xiàbian}{呢|ne}？', ro: 'Chuáng xiàbian ne?', vi: 'Còn dưới giường?' },
        { who: '兰兰 Lan', role: 'a', text: '{在|zài}！{手机|shǒujī}{在|zài}{床|chuáng}{下边|xiàbian}！{谢谢|xièxie}{你|nǐ}，{安娜|Ānnà}！', ro: 'Zài! Shǒujī zài chuáng xiàbian! Xièxie nǐ, Ānnà!', vi: 'Đây rồi! Điện thoại ở dưới giường! Cảm ơn Anna!' },
        { who: '安娜 Anna', role: 'c', text: '{不客气|bú kèqi}。{现在|xiànzài}{七|qī}{点|diǎn}{半|bàn}，{我们|wǒmen}{去|qù}{上课|shàngkè}！', ro: 'Bú kèqi. Xiànzài qī diǎn bàn, wǒmen qù shàngkè!', vi: 'Không có gì. Bây giờ bảy rưỡi rồi, mình đi học thôi!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**手机在哪儿？ Shǒujī zài nǎr?** Món đồ đứng trước, 在哪儿 đứng sau, giống tiếng Việt "điện thoại ở đâu". Có 哪儿 rồi thì không thêm 吗.',
        '**桌子上 zhuōzi shang** = trên bàn. Tiếng Trung nói "bàn – trên". 上 ở đây đọc **nhẹ**: zhuōzi shang.',
        '**不在 bú zài** (bú zài) = không ở đó. Nói gọn được vì cả hai đều biết đang tìm điện thoại.',
        'Hai mẫu khác nhau: **手机在床下边 shǒujī zài chuáng xiàbian** (cái điện thoại **đã biết** ở đâu) và **桌子上有书 zhuōzi shang yǒu shū** (trên bàn **có gì**).',
        '**椅子上呢？ Yǐzi shang ne?** 呢 (Bài 3) hỏi lại cùng một câu cho chỗ khác: "Còn trên ghế?".',
        '**很多衣服 hěn duō yīfu** = nhiều quần áo. 很多 đi thẳng với danh từ, không cần lượng từ.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{我|wǒ}{的|de}{手机|shǒujī}{在|zài}{哪儿|nǎr}？', ro: 'Wǒ de shǒujī zài nǎr?', vi: 'Điện thoại của tôi ở đâu?' },
        { en: '{在|zài}{桌子|zhuōzi}{上|shang}{吗|ma}？', ro: 'Zài zhuōzi shang ma?', vi: 'Ở trên bàn à?' },
        { en: '{桌子|zhuōzi}{上|shang}{有|yǒu}{书|shū}{和|hé}{电脑|diànnǎo}。', ro: 'Zhuōzi shang yǒu shū hé diànnǎo.', vi: 'Trên bàn có sách và máy tính.' },
        { en: '{书包|shūbāo}{里|li}{没有|méiyǒu}{手机|shǒujī}。', ro: 'Shūbāo li méiyǒu shǒujī.', vi: 'Trong cặp không có điện thoại.' },
        { en: '{手机|shǒujī}{在|zài}{床|chuáng}{下边|xiàbian}。', ro: 'Shǒujī zài chuáng xiàbian.', vi: 'Điện thoại ở dưới giường.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Đại Vĩ hỏi đường' },
    {
      t: 'p',
      text: '**Bối cảnh.** Đại Vĩ muốn mượn sách nhưng chưa vào thư viện của trường lần nào. Trong sân trường, cậu gặp cô Lý. Cô chỉ cho cậu những nơi trong trường và mấy nơi ngay bên ngoài.',
    },
    {
      t: 'dialogue',
      title: '请问，图书馆在哪儿？— Cho em hỏi, thư viện ở đâu ạ?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{李老师|Lǐ lǎoshī}，{您好|nín hǎo}！{请问|qǐngwèn}，{图书馆|túshūguǎn}{在|zài}{哪儿|nǎr}？', ro: 'Lǐ lǎoshī, nín hǎo! Qǐngwèn, túshūguǎn zài nǎr?', vi: 'Em chào cô Lý! Cho em hỏi, thư viện ở đâu ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{图书馆|túshūguǎn}{在|zài}{教室|jiàoshì}{后边|hòubian}，{在|zài}{商店|shāngdiàn}{旁边|pángbiān}。', ro: 'Túshūguǎn zài jiàoshì hòubian, zài shāngdiàn pángbiān.', vi: 'Thư viện ở phía sau khu phòng học, bên cạnh cửa hàng.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{图书馆|túshūguǎn}{里|li}{有|yǒu}{洗手间|xǐshǒujiān}{吗|ma}？', ro: 'Túshūguǎn li yǒu xǐshǒujiān ma?', vi: 'Trong thư viện có nhà vệ sinh không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{有|yǒu}，{洗手间|xǐshǒujiān}{在|zài}{门|mén}{的|de}{左边|zuǒbian}。', ro: 'Yǒu, xǐshǒujiān zài mén de zuǒbian.', vi: 'Có, nhà vệ sinh ở bên trái cửa.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{学校|xuéxiào}{里|li}{有|yǒu}{医院|yīyuàn}{吗|ma}？', ro: 'Xuéxiào li yǒu yīyuàn ma?', vi: 'Trong trường có bệnh viện không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{没有|méiyǒu}。{医院|yīyuàn}{在|zài}{学校|xuéxiào}{外边|wàibian}，{在|zài}{车站|chēzhàn}{旁边|pángbiān}。', ro: 'Méiyǒu. Yīyuàn zài xuéxiào wàibian, zài chēzhàn pángbiān.', vi: 'Không có. Bệnh viện ở ngoài trường, bên cạnh bến xe.' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{车站|chēzhàn}{那儿|nàr}{有|yǒu}{书店|shūdiàn}{吗|ma}？', ro: 'Chēzhàn nàr yǒu shūdiàn ma?', vi: 'Chỗ bến xe có hiệu sách không ạ?' },
        { who: '李老师 Cô Lý', role: 'c', text: '{有|yǒu}，{书店|shūdiàn}{在|zài}{车站|chēzhàn}{后边|hòubian}。{你|nǐ}{想|xiǎng}{去|qù}{那儿|nàr}{买|mǎi}{书|shū}{吗|ma}？', ro: 'Yǒu, shūdiàn zài chēzhàn hòubian. Nǐ xiǎng qù nàr mǎi shū ma?', vi: 'Có, hiệu sách ở phía sau bến xe. Em muốn đến đó mua sách à?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{对|duì}，{我|wǒ}{想|xiǎng}{去|qù}{那儿|nàr}{买|mǎi}{一|yì}{本|běn}{书|shū}。{谢谢|xièxie}{老师|lǎoshī}！', ro: 'Duì, wǒ xiǎng qù nàr mǎi yì běn shū. Xièxie lǎoshī!', vi: 'Vâng, em muốn đến đó mua một quyển sách. Em cảm ơn cô!' },
        { who: '李老师 Cô Lý', role: 'c', text: '{不客气|bú kèqi}，{再见|zàijiàn}！', ro: 'Bú kèqi, zàijiàn!', vi: 'Không có gì, chào em!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        'Hỏi đường lịch sự: **请问，…在哪儿？ Qǐngwèn,… zài nǎr?** 请问 (Bài 2) đứng đầu câu.',
        '**教室后边 jiàoshì hòubian** = phía sau phòng học. Vật làm mốc đứng **trước**, hướng đứng **sau**.',
        '**门的左边 mén de zuǒbian** hay **门左边 mén zuǒbian** đều được. Thêm 的 nghe rõ hơn một chút.',
        '**学校里有医院吗？ Xuéxiào li yǒu yīyuàn ma?** hỏi "trong trường có bệnh viện không". Nơi chốn đứng đầu câu, rồi tới 有.',
        '**车站那儿 chēzhàn nàr** = chỗ bến xe. 那儿 thêm vào sau một nơi để chỉ khu vực quanh đó.',
        '**去那儿买书 qù nàr mǎi shū** = đến đó mua sách. Hai động từ nối theo thứ tự việc làm, giống tiếng Việt.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{请问|qǐngwèn}，{图书馆|túshūguǎn}{在|zài}{哪儿|nǎr}？', ro: 'Qǐngwèn, túshūguǎn zài nǎr?', vi: 'Cho hỏi, thư viện ở đâu?' },
        { en: '{图书馆|túshūguǎn}{在|zài}{商店|shāngdiàn}{旁边|pángbiān}。', ro: 'Túshūguǎn zài shāngdiàn pángbiān.', vi: 'Thư viện ở bên cạnh cửa hàng.' },
        { en: '{洗手间|xǐshǒujiān}{在|zài}{门|mén}{的|de}{左边|zuǒbian}。', ro: 'Xǐshǒujiān zài mén de zuǒbian.', vi: 'Nhà vệ sinh ở bên trái cửa.' },
        { en: '{学校|xuéxiào}{里|li}{有|yǒu}{医院|yīyuàn}{吗|ma}？', ro: 'Xuéxiào li yǒu yīyuàn ma?', vi: 'Trong trường có bệnh viện không?' },
        { en: '{医院|yīyuàn}{在|zài}{学校|xuéxiào}{外边|wàibian}。', ro: 'Yīyuàn zài xuéxiào wàibian.', vi: 'Bệnh viện ở ngoài trường.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Gọi điện: Bạn đang ở đâu đấy?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Năm giờ chiều thứ Sáu, Vương Minh, Đại Vĩ và Anna đã ngồi ở quán của bà chủ. Vương Minh gọi điện rủ Lan ra ăn cùng. Lan thì vẫn đang học, lại vừa phát hiện thiếu một quyển sách.',
    },
    {
      t: 'dialogue',
      title: '你在哪儿？— Bạn đang ở đâu?',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{兰兰|Lánlan}，{你|nǐ}{现在|xiànzài}{在|zài}{哪儿|nǎr}？', ro: 'Lánlan, nǐ xiànzài zài nǎr?', vi: 'Lan ơi, bây giờ bạn đang ở đâu?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。{你|nǐ}{呢|ne}？{你|nǐ}{在|zài}{家|jiā}{吗|ma}？', ro: 'Wǒ zài túshūguǎn xuéxí. Nǐ ne? Nǐ zài jiā ma?', vi: 'Mình đang học ở thư viện. Còn bạn? Bạn ở nhà à?' },
        { who: '王明 Vương Minh', role: 'b', text: '{我|wǒ}{不|bú}{在|zài}{家|jiā}，{我|wǒ}{在|zài}{饭馆|fànguǎn}{吃饭|chīfàn}。{安娜|Ānnà}{和|hé}{大伟|Dàwěi}{也|yě}{在|zài}{这儿|zhèr}。', ro: 'Wǒ bú zài jiā, wǒ zài fànguǎn chīfàn. Ānnà hé Dàwěi yě zài zhèr.', vi: 'Mình không ở nhà, mình đang ăn ở quán. Anna và Đại Vĩ cũng ở đây.' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{的|de}{书|shū}{在|zài}{你|nǐ}{那儿|nàr}{吗|ma}？', ro: 'Wǒ de shū zài nǐ nàr ma?', vi: 'Sách của mình có ở chỗ bạn không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{在|zài}{我|wǒ}{这儿|zhèr}，{在|zài}{我|wǒ}{的|de}{书包|shūbāo}{里|li}。{你|nǐ}{想|xiǎng}{来|lái}{我们|wǒmen}{这儿|zhèr}{吃饭|chīfàn}{吗|ma}？', ro: 'Zài wǒ zhèr, zài wǒ de shūbāo li. Nǐ xiǎng lái wǒmen zhèr chīfàn ma?', vi: 'Ở chỗ mình, trong cặp của mình. Bạn muốn đến chỗ bọn mình ăn không?' },
        { who: '兰兰 Lan', role: 'a', text: '{好|hǎo}！{我|wǒ}{很|hěn}{饿|è}。{饭馆|fànguǎn}{在|zài}{哪儿|nǎr}？', ro: 'Hǎo! Wǒ hěn è. Fànguǎn zài nǎr?', vi: 'Được! Mình đói lắm. Quán ở đâu?' },
        { who: '王明 Vương Minh', role: 'b', text: '{在|zài}{学校|xuéxiào}{前边|qiánbian}，{在|zài}{车站|chēzhàn}{的|de}{右边|yòubian}。', ro: 'Zài xuéxiào qiánbian, zài chēzhàn de yòubian.', vi: 'Ở phía trước trường, bên phải bến xe.' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{知道|zhīdào}{了|le}。{我|wǒ}{五|wǔ}{点|diǎn}{半|bàn}{去|qù}{你们|nǐmen}{那儿|nàr}。', ro: 'Wǒ zhīdào le. Wǒ wǔ diǎn bàn qù nǐmen nàr.', vi: 'Mình biết rồi. Năm rưỡi mình đến chỗ các bạn.' },
        { who: '王明 Vương Minh', role: 'b', text: '{好|hǎo}，{五|wǔ}{点|diǎn}{半|bàn}{见|jiàn}！', ro: 'Hǎo, wǔ diǎn bàn jiàn!', vi: 'Được, năm rưỡi gặp nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**我在图书馆学习。 Wǒ zài túshūguǎn xuéxí.** Nơi chốn (在图书馆) đứng **trước** động từ (学习). Tiếng Việt nói "học ở thư viện", thứ tự ngược lại.',
        '**你那儿 nǐ nàr** = chỗ bạn, **我这儿 wǒ zhèr** = chỗ mình. Người không phải nơi chốn, nên phải thêm **这儿 / 那儿**.',
        'Chọn 这儿 hay 那儿 theo **người nói**: gần mình là 这儿, xa mình là 那儿. Cùng một cái quán, Vương Minh nói 我们这儿 wǒmen zhèr, Lan nói 你们那儿 nǐmen nàr.',
        '**不在家 bú zài jiā** = không ở nhà. 家 đi thẳng sau 在, không cần 里.',
        '**我知道了 wǒ zhīdào le** = "mình biết rồi" (了 đã gặp ở Bài 6, học kỹ ở Bài 15).',
        'Câu của Lan "我在图书馆学习" vừa nói nơi, vừa ngầm hiểu là đang làm lúc này. Mẫu "đang làm gì" (在…呢) học ở Bài 16.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{现在|xiànzài}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ xiànzài zài nǎr?', vi: 'Bây giờ bạn đang ở đâu?' },
        { en: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǒ zài túshūguǎn xuéxí.', vi: 'Tôi học ở thư viện.' },
        { en: '{我|wǒ}{不|bú}{在|zài}{家|jiā}。', ro: 'Wǒ bú zài jiā.', vi: 'Tôi không ở nhà.' },
        { en: '{我|wǒ}{的|de}{书|shū}{在|zài}{你|nǐ}{那儿|nàr}{吗|ma}？', ro: 'Wǒ de shū zài nǐ nàr ma?', vi: 'Sách của tôi có ở chỗ bạn không?' },
        { en: '{你|nǐ}{想|xiǎng}{来|lái}{我们|wǒmen}{这儿|zhèr}{吃饭|chīfàn}{吗|ma}？', ro: 'Nǐ xiǎng lái wǒmen zhèr chīfàn ma?', vi: 'Bạn muốn đến chỗ chúng tôi ăn không?' },
      ],
    },
    { t: 'h', text: 'Văn hoá: hỏi đường và chuyện chữ 儿' },
    {
      t: 'p',
      text: 'Ở miền Bắc Trung Quốc, nhất là Bắc Kinh, người ta hay nói **这儿, 那儿, 哪儿** với âm cuộn lưỡi **-r** ở cuối. Ở miền Nam và Đài Loan, **这里, 那里, 哪里** phổ biến hơn. Hai cách cùng nghĩa, bạn chọn cách nào cũng được, nhưng phải nghe hiểu cả hai. Đề HSK dùng cả hai.',
    },
    {
      t: 'p',
      text: 'Khi được khen, người Trung Quốc lớn tuổi hay đáp **哪里，哪里** (nǎlǐ nǎlǐ — "đâu có, đâu có") để tỏ ra khiêm tốn. Y hệt "đâu có" của tiếng Việt. Người trẻ bây giờ thường chỉ nói 谢谢.',
    },
    {
      t: 'table',
      caption: 'Hai cách nói cùng nghĩa',
      head: ['Nghĩa', 'Hay gặp ở miền Bắc', 'Hay gặp ở miền Nam', 'Ví dụ'],
      rows: [
        ['chỗ này, ở đây', '这儿 zhèr', '这里 zhèlǐ', '我在这儿。/ 我在这里。'],
        ['chỗ kia, ở đó', '那儿 nàr', '那里 nàlǐ', '他在那儿。/ 他在那里。'],
        ['chỗ nào, ở đâu', '哪儿 nǎr', '哪里 nǎlǐ', '你在哪儿？/ 你在哪里？'],
      ],
    },
    {
      t: 'note',
      title: 'Hỏi đường ở Trung Quốc nên biết',
      items: [
        'Nhà vệ sinh có nhiều tên trên biển: **洗手间** (lịch sự, hay hỏi nhất), **卫生间** wèishēngjiān, **厕所** cèsuǒ (hai từ sau là từ mở rộng).',
        'Ở Bắc Kinh, người chỉ đường hay nói theo **đông, tây, nam, bắc** thay cho trái, phải. Không theo kịp thì hỏi lại: 在左边还是在右边？ Zài zuǒbian háishi zài yòubian?',
        'Nghe không kịp thì giơ điện thoại có bản đồ và hỏi: 在这儿吗？ Zài zhèr ma? Người ta sẽ chỉ thẳng vào chỗ đúng.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b10-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 10 — 32 từ mới + 8 từ ôn: nơi chốn, đồ trong phòng, phương hướng',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 32 từ mới (cùng 8 từ ôn) để gọi tên nơi chốn, đồ đạc và nói thứ gì nằm ở phía nào.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Hỏi và chỉ chỗ**: 在 (ở) · 哪儿 / 哪里 (ở đâu) · 这儿 / 这里 (chỗ này) · 那儿 / 那里 (chỗ kia).',
        '**Phương hướng** = một chữ + **边** (phía, bên): 上边, 下边, 里边, 外边, 前边, 后边, 左边, 右边. Học một chữ được một từ.',
        '**Đuôi 子** đọc nhẹ: 桌子 zhuōzi, 椅子 yǐzi (giống 包子, 杯子 ở Bài 9).',
        'Âm Hán Việt giúp nhớ: 图书馆 ĐỒ THƯ QUÁN · 医院 Y VIỆN · 前 TIỀN · 后 HẬU · 左 TẢ · 右 HỮU · 中间 TRUNG GIAN.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Hỏi và chỉ chỗ (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{在|zài}', pos: 'động từ; giới từ', ipa: 'zài', vi: 'ở; ở tại (làm gì)', ex: '{他|tā}{在|zài}{学校|xuéxiào}。', exRo: 'Tā zài xuéxiào.', exVi: 'Anh ấy ở trường.', more: 'Hán Việt: **TẠI**. Đã gặp trong 现在 (Bài 7). Phủ định: 不在 bú zài, đọc bú zài.' },
        { w: '{哪儿|nǎr}', pos: 'đại từ nghi vấn', ipa: 'nǎr', vi: 'đâu, chỗ nào', ex: '{你|nǐ}{去|qù}{哪儿|nǎr}？', exRo: 'Nǐ qù nǎr?', exVi: 'Bạn đi đâu?', more: '哪 (nào) + 儿. Đọc liền một âm: nǎr. Câu có 哪儿 thì không thêm 吗.' },
        { w: '{哪里|nǎlǐ}', pos: 'đại từ nghi vấn', ipa: 'nǎlǐ', vi: 'đâu, chỗ nào', ex: '{洗手间|xǐshǒujiān}{在|zài}{哪里|nǎlǐ}？', exRo: 'Xǐshǒujiān zài nǎlǐ?', exVi: 'Nhà vệ sinh ở đâu?', more: 'Cùng nghĩa 哪儿. Hai chữ thanh 3, đọc thực tế là nálǐ.' },
        { w: '{这儿|zhèr}', pos: 'đại từ', ipa: 'zhèr', vi: 'đây, chỗ này', ex: '{我|wǒ}{在|zài}{这儿|zhèr}。', exRo: 'Wǒ zài zhèr.', exVi: 'Tôi ở đây.', more: '这 (này) + 儿. Người + 这儿 = chỗ của người đó: 我这儿 wǒ zhèr.' },
        { w: '{这里|zhèlǐ}', pos: 'đại từ', ipa: 'zhèlǐ', vi: 'đây, chỗ này', ex: '{这里|zhèlǐ}{有|yǒu}{水|shuǐ}。', exRo: 'Zhèlǐ yǒu shuǐ.', exVi: 'Ở đây có nước.', more: 'Cùng nghĩa 这儿.' },
        { w: '{那儿|nàr}', pos: 'đại từ', ipa: 'nàr', vi: 'đó, chỗ kia', ex: '{书店|shūdiàn}{在|zài}{那儿|nàr}。', exRo: 'Shūdiàn zài nàr.', exVi: 'Hiệu sách ở đằng kia.', more: '**Thanh 4**. Đừng lẫn với 哪儿 nǎr (thanh 3, câu hỏi).' },
        { w: '{那里|nàlǐ}', pos: 'đại từ', ipa: 'nàlǐ', vi: 'đó, chỗ kia', ex: '{他们|tāmen}{在|zài}{那里|nàlǐ}{吃饭|chīfàn}。', exRo: 'Tāmen zài nàlǐ chīfàn.', exVi: 'Họ ăn cơm ở đó.', more: 'Cùng nghĩa 那儿.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Nơi chốn (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{图书馆|túshūguǎn}', pos: 'danh từ', ipa: 'túshūguǎn', vi: 'thư viện', ex: '{我|wǒ}{去|qù}{图书馆|túshūguǎn}{学习|xuéxí}。', exRo: 'Wǒ qù túshūguǎn xuéxí.', exVi: 'Tôi đến thư viện học.', more: 'Hán Việt: **ĐỒ THƯ QUÁN**. 馆 gặp trong 饭馆.' },
        { w: '{医院|yīyuàn}', pos: 'danh từ', ipa: 'yīyuàn', vi: 'bệnh viện', ex: '{我|wǒ}{爸爸|bàba}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', exRo: 'Wǒ bàba zài yīyuàn gōngzuò.', exVi: 'Bố tôi làm việc ở bệnh viện.', more: 'Hán Việt: **Y VIỆN**. 医 gặp trong 医生 (bác sĩ).' },
        { w: '{洗手间|xǐshǒujiān}', pos: 'danh từ', ipa: 'xǐshǒujiān', vi: 'nhà vệ sinh', ex: '{请问|qǐngwèn}，{洗手间|xǐshǒujiān}{在|zài}{哪儿|nǎr}？', exRo: 'Qǐngwèn, xǐshǒujiān zài nǎr?', exVi: 'Cho hỏi, nhà vệ sinh ở đâu?', more: 'Hán Việt từng chữ: TẨY THỦ GIAN = phòng rửa tay. Cách nói lịch sự.' },
        { w: '{房间|fángjiān}', pos: 'danh từ', ipa: 'fángjiān', vi: 'phòng, căn phòng', ex: '{我|wǒ}{的|de}{房间|fángjiān}{很|hěn}{小|xiǎo}。', exRo: 'Wǒ de fángjiān hěn xiǎo.', exVi: 'Phòng của tôi nhỏ.', more: 'Hán Việt: **PHÒNG GIAN**. Đếm bằng 个: 一个房间 yí ge fángjiān.' },
        { w: '{车站|chēzhàn}', pos: 'danh từ', ipa: 'chēzhàn', vi: 'bến xe, nhà ga', ex: '{车站|chēzhàn}{在|zài}{学校|xuéxiào}{前边|qiánbian}。', exRo: 'Chēzhàn zài xuéxiào qiánbian.', exVi: 'Bến xe ở phía trước trường.', more: 'Hán Việt: XA TRẠM. Dùng chung cho bến xe buýt và nhà ga.' },
        { w: '{教室|jiàoshì}', pos: 'danh từ', ipa: 'jiàoshì', vi: 'phòng học (từ mở rộng)', ex: '{学生|xuésheng}{都|dōu}{在|zài}{教室|jiàoshì}{里|li}。', exRo: 'Xuésheng dōu zài jiàoshì li.', exVi: 'Học sinh đều ở trong phòng học.', more: 'Hán Việt: **GIÁO THẤT** (phòng dạy học).' },
        { w: '{宿舍|sùshè}', pos: 'danh từ', ipa: 'sùshè', vi: 'ký túc xá (từ mở rộng)', ex: '{兰兰|Lánlan}{在|zài}{宿舍|sùshè}{休息|xiūxi}。', exRo: 'Lánlan zài sùshè xiūxi.', exVi: 'Lan nghỉ ở ký túc xá.', more: 'Hán Việt: TÚC XÁ. Quen tai vì ta nói "ký **túc xá**".' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Đồ trong phòng và lượng từ (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{桌子|zhuōzi}', pos: 'danh từ', ipa: 'zhuōzi', vi: 'cái bàn', ex: '{桌子|zhuōzi}{上|shang}{有|yǒu}{一|yí}{个|ge}{杯子|bēizi}。', exRo: 'Zhuōzi shang yǒu yí ge bēizi.', exVi: 'Trên bàn có một cái cốc.', more: 'Hán Việt: TRÁC TỬ. Bộ 木 (gỗ) ở dưới. Lượng từ riêng là 张: 一张桌子 yì zhāng zhuōzi.' },
        { w: '{椅子|yǐzi}', pos: 'danh từ', ipa: 'yǐzi', vi: 'cái ghế (từ mở rộng)', ex: '{房间|fángjiān}{里|li}{有|yǒu}{两|liǎng}{把|bǎ}{椅子|yǐzi}。', exRo: 'Fángjiān li yǒu liǎng bǎ yǐzi.', exVi: 'Trong phòng có hai cái ghế.', more: 'Hán Việt: Ỷ TỬ. Lượng từ riêng là 把: 一把椅子 yì bǎ yǐzi.' },
        { w: '{床|chuáng}', pos: 'danh từ', ipa: 'chuáng', vi: 'cái giường', ex: '{我|wǒ}{的|de}{衣服|yīfu}{在|zài}{床|chuáng}{上|shang}。', exRo: 'Wǒ de yīfu zài chuáng shang.', exVi: 'Quần áo của tôi ở trên giường.', more: 'Hán Việt: **SÀNG** (lâm sàng). Đã gặp trong 起床 (Bài 7). Lượng từ là 张.' },
        { w: '{书包|shūbāo}', pos: 'danh từ', ipa: 'shūbāo', vi: 'cặp sách, ba lô', ex: '{书包|shūbāo}{里|li}{有|yǒu}{什么|shénme}？', exRo: 'Shūbāo li yǒu shénme?', exVi: 'Trong cặp có gì?', more: 'Hán Việt: **THƯ BAO** = 书 (sách) + 包 (túi).' },
        { w: '{电脑|diànnǎo}', pos: 'danh từ', ipa: 'diànnǎo', vi: 'máy tính', ex: '{这|zhè}{个|ge}{电脑|diànnǎo}{是|shì}{谁|shéi}{的|de}？', exRo: 'Zhè ge diànnǎo shì shéi de?', exVi: 'Máy tính này là của ai?', more: 'Hán Việt: **ĐIỆN NÃO** (bộ não điện). 电 gặp trong 电话. Khi nói thường đếm bằng 个; lượng từ riêng là 台 (từ mở rộng).' },
        { w: '{张|zhāng}', pos: 'lượng từ', ipa: 'zhāng', vi: 'cái (bàn, giường), tờ (giấy) (từ mở rộng)', ex: '{宿舍|sùshè}{里|li}{有|yǒu}{两|liǎng}{张|zhāng}{床|chuáng}。', exRo: 'Sùshè li yǒu liǎng zhāng chuáng.', exVi: 'Trong phòng ký túc xá có hai cái giường.', more: 'Hán Việt: **TRƯƠNG**. Dùng cho vật có **mặt phẳng**: bàn, giường, tờ giấy, tấm vé. Quên 张 mà nói 个 thì người nghe vẫn hiểu.' },
        { w: '{把|bǎ}', pos: 'lượng từ', ipa: 'bǎ', vi: 'cái (ghế) (từ mở rộng)', ex: '{房间|fángjiān}{里|li}{有|yǒu}{一|yì}{把|bǎ}{椅子|yǐzi}。', exRo: 'Fángjiān li yǒu yì bǎ yǐzi.', exVi: 'Trong phòng có một cái ghế.', more: 'Dùng cho vật có chỗ **cầm nắm**: ghế có lưng, ô, dao. 两把 viết pinyin là liǎng bǎ, đọc thực tế liáng bǎ.' },
        { w: '{门|mén}', pos: 'danh từ', ipa: 'mén', vi: 'cửa, cổng', ex: '{我|wǒ}{在|zài}{门|mén}{外边|wàibian}。', exRo: 'Wǒ zài mén wàibian.', exVi: 'Tôi ở ngoài cửa.', more: 'Hán Việt: **MÔN**. Chữ vẽ đúng hình khung cửa.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Phương hướng (10 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{上边|shàngbian}', pos: 'danh từ phương vị', ipa: 'shàngbian', vi: 'phía trên, bên trên', ex: '{书|shū}{在|zài}{电脑|diànnǎo}{上边|shàngbian}。', exRo: 'Shū zài diànnǎo shàngbian.', exVi: 'Sách ở trên máy tính.', more: 'Hán Việt: THƯỢNG. Sau danh từ thường nói gọn **上** (đọc nhẹ): 桌子上.' },
        { w: '{下边|xiàbian}', pos: 'danh từ phương vị', ipa: 'xiàbian', vi: 'phía dưới, bên dưới', ex: '{椅子|yǐzi}{下边|xiàbian}{有|yǒu}{一|yí}{个|ge}{书包|shūbāo}。', exRo: 'Yǐzi xiàbian yǒu yí ge shūbāo.', exVi: 'Dưới ghế có một cái cặp.', more: 'Hán Việt: HẠ. Cùng chữ với 下午, 下课.' },
        { w: '{里边|lǐbian}', pos: 'danh từ phương vị', ipa: 'lǐbian', vi: 'bên trong', ex: '{洗手间|xǐshǒujiān}{在|zài}{里边|lǐbian}。', exRo: 'Xǐshǒujiān zài lǐbian.', exVi: 'Nhà vệ sinh ở bên trong.', more: 'Hán Việt: LÝ. Sau danh từ thường nói gọn **里** (đọc nhẹ): 书包里.' },
        { w: '{外边|wàibian}', pos: 'danh từ phương vị', ipa: 'wàibian', vi: 'bên ngoài', ex: '{外边|wàibian}{很|hěn}{冷|lěng}。', exRo: 'Wàibian hěn lěng.', exVi: 'Bên ngoài lạnh.', more: 'Hán Việt: **NGOẠI**. Cùng chữ với 外国人.' },
        { w: '{前边|qiánbian}', pos: 'danh từ phương vị', ipa: 'qiánbian', vi: 'phía trước', ex: '{前边|qiánbian}{是|shì}{商店|shāngdiàn}。', exRo: 'Qiánbian shì shāngdiàn.', exVi: 'Phía trước là cửa hàng.', more: 'Hán Việt: **TIỀN** (tiền tuyến). Cùng chữ với 前天 (hôm kia).' },
        { w: '{后边|hòubian}', pos: 'danh từ phương vị', ipa: 'hòubian', vi: 'phía sau', ex: '{图书馆|túshūguǎn}{在|zài}{后边|hòubian}。', exRo: 'Túshūguǎn zài hòubian.', exVi: 'Thư viện ở phía sau.', more: 'Hán Việt: **HẬU**. Cùng chữ với 后天 (ngày kia).' },
        { w: '{左边|zuǒbian}', pos: 'danh từ phương vị', ipa: 'zuǒbian', vi: 'bên trái', ex: '{我|wǒ}{的|de}{房间|fángjiān}{在|zài}{左边|zuǒbian}。', exRo: 'Wǒ de fángjiān zài zuǒbian.', exVi: 'Phòng của tôi ở bên trái.', more: 'Hán Việt: **TẢ**. Trong chữ có 工.' },
        { w: '{右边|yòubian}', pos: 'danh từ phương vị', ipa: 'yòubian', vi: 'bên phải', ex: '{右边|yòubian}{的|de}{人|rén}{是|shì}{谁|shéi}？', exRo: 'Yòubian de rén shì shéi?', exVi: 'Người bên phải là ai?', more: 'Hán Việt: **HỮU**. Trong chữ có 口: tay **phải** đưa cơm vào **miệng**.' },
        { w: '{旁边|pángbiān}', pos: 'danh từ phương vị', ipa: 'pángbiān', vi: 'bên cạnh', ex: '{医院|yīyuàn}{在|zài}{车站|chēzhàn}{旁边|pángbiān}。', exRo: 'Yīyuàn zài chēzhàn pángbiān.', exVi: 'Bệnh viện ở cạnh bến xe.', more: 'Hán Việt: BÀNG BIÊN (bàng quan). 边 ở từ này đọc rõ thanh 1: páng**biān**.' },
        { w: '{中间|zhōngjiān}', pos: 'danh từ phương vị', ipa: 'zhōngjiān', vi: 'ở giữa', ex: '{桌子|zhuōzi}{在|zài}{房间|fángjiān}{中间|zhōngjiān}。', exRo: 'Zhuōzi zài fángjiān zhōngjiān.', exVi: 'Cái bàn ở giữa phòng.', more: 'Hán Việt: **TRUNG GIAN**. "Giữa A và B" là **A 和 B（的）中间**.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Khi nói vị trí bạn sẽ ghép chúng với từ mới.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{有|yǒu}', pos: 'động từ', ipa: 'yǒu', vi: 'có', ex: '{房间|fángjiān}{里|li}{有|yǒu}{电脑|diànnǎo}。', exRo: 'Fángjiān li yǒu diànnǎo.', exVi: 'Trong phòng có máy tính.', more: 'Ôn Bài 4. Nơi chốn + 有 + đồ vật. Phủ định: 没有.' },
        { w: '{去|qù}', pos: 'động từ', ipa: 'qù', vi: 'đi, đến', ex: '{我|wǒ}{去|qù}{老师|lǎoshī}{那儿|nàr}。', exRo: 'Wǒ qù lǎoshī nàr.', exVi: 'Tôi đến chỗ cô giáo.', more: 'Ôn Bài 6. 去 + nơi chốn; đến chỗ một người thì thêm 那儿.' },
        { w: '{来|lái}', pos: 'động từ', ipa: 'lái', vi: 'đến (chỗ người nói)', ex: '{你|nǐ}{来|lái}{我|wǒ}{这儿|zhèr}{吗|ma}？', exRo: 'Nǐ lái wǒ zhèr ma?', exVi: 'Bạn đến chỗ tôi không?', more: 'Ôn Bài 9. 来 hướng về người nói, 去 rời xa người nói.' },
        { w: '{家|jiā}', pos: 'danh từ', ipa: 'jiā', vi: 'nhà', ex: '{妈妈|māma}{在|zài}{家|jiā}。', exRo: 'Māma zài jiā.', exVi: 'Mẹ ở nhà.', more: 'Ôn Bài 4. 在家 không cần 里.' },
        { w: '{学校|xuéxiào}', pos: 'danh từ', ipa: 'xuéxiào', vi: 'trường học', ex: '{学校|xuéxiào}{里|li}{有|yǒu}{商店|shāngdiàn}。', exRo: 'Xuéxiào li yǒu shāngdiàn.', exVi: 'Trong trường có cửa hàng.', more: 'Ôn Bài 6.' },
        { w: '{饭馆|fànguǎn}', pos: 'danh từ', ipa: 'fànguǎn', vi: 'quán ăn', ex: '{饭馆|fànguǎn}{在|zài}{学校|xuéxiào}{前边|qiánbian}。', exRo: 'Fànguǎn zài xuéxiào qiánbian.', exVi: 'Quán ăn ở trước trường.', more: 'Ôn Bài 4.' },
        { w: '{工作|gōngzuò}', pos: 'động từ', ipa: 'gōngzuò', vi: 'làm việc', ex: '{她|tā}{在|zài}{书店|shūdiàn}{工作|gōngzuò}。', exRo: 'Tā zài shūdiàn gōngzuò.', exVi: 'Cô ấy làm việc ở hiệu sách.', more: 'Ôn Bài 7. Làm ở đâu: 在 + nơi + 工作.' },
        { w: '{知道|zhīdào}', pos: 'động từ', ipa: 'zhīdào', vi: 'biết', ex: '{我|wǒ}{不|bù}{知道|zhīdào}{他|tā}{在|zài}{哪儿|nǎr}。', exRo: 'Wǒ bù zhīdào tā zài nǎr.', exVi: 'Tôi không biết anh ấy ở đâu.', more: 'Ôn Bài 6. "Biết ở đâu" giữ nguyên trật tự câu hỏi.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 10 người Việt hay nhầm',
      items: [
        '**哪儿 ≠ 那儿**: nǎr (thanh 3) là **câu hỏi** "đâu"; nàr (thanh 4) là **chỉ** "đằng kia".',
        '**里 và 里边**: sau danh từ dùng cả hai (书包里 = 书包里边); đứng một mình thì dùng **里边**: 他在里边 tā zài lǐbian. 上 và 上边 cũng vậy.',
        '**左 ≠ 右**: 左 có 工, 右 có 口. Nhớ một chữ là suy ra chữ kia.',
        '**旁边** là "bên cạnh" nói chung, chưa rõ trái hay phải. Cần rõ thì nói 左边, 右边.',
        '**前边 / 后边** là phía trước, phía sau trong **không gian**. 前天, 后天 là chuyện **ngày tháng** (Bài 6).',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về vị trí',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你在哪儿？', '我在家。', 'Bạn ở đâu? — Tôi ở nhà.'],
        ['洗手间在哪儿？', '在左边。', 'Nhà vệ sinh ở đâu? — Ở bên trái.'],
        ['桌子上有什么？', '有两本书。', 'Trên bàn có gì? — Có hai quyển sách.'],
        ['学校里有商店吗？', '有，在图书馆旁边。', 'Trong trường có cửa hàng không? — Có, cạnh thư viện.'],
        ['你在哪儿工作？', '我在医院工作。', 'Bạn làm việc ở đâu? — Tôi làm ở bệnh viện.'],
        ['我的书在你那儿吗？', '在我这儿。', 'Sách của tôi ở chỗ bạn à? — Ở chỗ tôi.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b10-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 10',
      items: [
        m('{图书馆|túshūguǎn} là nơi nào?', ['hiệu sách', 'bệnh viện', 'thư viện', 'quán ăn'], 2, '图书馆 = thư viện (Đồ thư quán). Hiệu sách là 书店, bệnh viện là 医院, quán ăn là 饭馆.'),
        m('{左边|zuǒbian} nghĩa là gì?', ['bên trái', 'bên phải', 'phía trước', 'bên cạnh'], 0, '左 zuǒ (có 工) = trái. Phải là 右 (có 口), phía trước là 前边, bên cạnh là 旁边.'),
        m('Từ nào dùng để **hỏi** chỗ?', ['那儿', '这儿', '旁边', '哪儿'], 3, '哪儿 nǎr (thanh 3) = đâu. 那儿 là chỗ kia, 这儿 là chỗ này.'),
        m('{桌子|zhuōzi} là đồ vật nào?', ['cái ghế', 'cái bàn', 'cái giường', 'cái cửa'], 1, '桌子 zhuōzi = bàn. Ghế là 椅子, giường là 床, cửa là 门.'),
        m('Bạn đang cần rửa tay, đi vệ sinh. Bạn hỏi chỗ nào?', ['房间', '洗手间', '车站', '教室'], 1, '洗手间 = nhà vệ sinh. 房间 là căn phòng, 车站 là bến xe, 教室 là phòng học.'),
        m('Trái nghĩa với {里边|lǐbian} là gì?', ['旁边', '后边', '下边', '外边'], 3, '里边 (trong) ↔ 外边 (ngoài). 前边 mới đối với 后边, 上边 đối với 下边.'),
        m('{床|chuáng}{下边|xiàbian} là chỗ nào?', ['dưới giường', 'trên giường', 'cạnh giường', 'trước giường'], 0, '下边 = phía dưới. Trên giường là 床上, cạnh là 床旁边.'),
        m('{电脑|diànnǎo} nghĩa là gì?', ['điện thoại', 'ti vi', 'máy tính', 'đèn điện'], 2, '电脑 (điện não) = máy tính. Điện thoại là 手机 hoặc 电话; hai món còn lại chưa học.'),
        m('Từ nào cùng nghĩa với {这儿|zhèr}?', ['那里', '哪里', '这些', '这里'], 3, '这儿 = 这里 (chỗ này). 那里 là chỗ kia, 哪里 là đâu, 这些 là những cái này.'),
        m('{中间|zhōngjiān} nghĩa là gì?', ['ở trong', 'ở cạnh', 'ở giữa', 'ở trên'], 2, '中间 = ở giữa. Ở trong là 里边, ở cạnh là 旁边, ở trên là 上边.'),
        m('Người ốm thì đến đâu?', ['图书馆', '医院', '书店', '宿舍'], 1, '医院 = bệnh viện. 图书馆 là thư viện, 书店 là hiệu sách, 宿舍 là ký túc xá.'),
        m('{在|zài} trong câu {他|tā}{在|zài}{家|jiā} nghĩa là gì?', ['ở', 'có', 'đi', 'là'], 0, '在 = ở. Có là 有, đi là 去, là là 是.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b10-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 10 — 在, 这儿/那儿, danh từ + 上/里/旁边, 有 và 在, 在 + nơi + động từ',
  goal: 'Nói đúng ai hoặc cái gì ở đâu, ghép đúng thứ tự "vật làm mốc + hướng", chọn đúng giữa 有 và 在, và đặt nơi chốn trước động từ.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① S + 在 + nơi chốn**: **我在家。 Wǒ zài jiā.** Hỏi: **在哪儿？** Phủ định: **不在**.',
        '**② 这儿 / 那儿 / 哪儿** và **người + 这儿 / 那儿**: **我去老师那儿。 Wǒ qù lǎoshī nàr.**',
        '**③ Danh từ + 上 / 里 / 前边…**: **桌子上 zhuōzi shang**, **学校前边 xuéxiào qiánbian**. Vật làm mốc đứng trước.',
        '**④ Nơi chốn + 有 + đồ vật** (chỗ đó có gì) khác **đồ vật + 在 + nơi chốn** (món đó ở đâu).',
        '**⑤ S + 在 + nơi chốn + động từ**: **我在图书馆学习。 Wǒ zài túshūguǎn xuéxí.** Nơi chốn đứng trước động từ.',
      ],
    },
    { t: 'h', text: '① 在: ai / cái gì ở đâu' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 在 + nơi chốn。',
          vi: '在 là động từ chính, nghĩa "ở"',
          examples: [
            { en: '{我|wǒ}{在|zài}{家|jiā}。', ro: 'Wǒ zài jiā.', vi: 'Tôi ở nhà.' },
            { en: '{图书馆|túshūguǎn}{在|zài}{学校|xuéxiào}{里|li}。', ro: 'Túshūguǎn zài xuéxiào li.', vi: 'Thư viện ở trong trường.' },
            { en: '{王明|Wáng Míng}{在|zài}{北京|Běijīng}。', ro: 'Wáng Míng zài Běijīng.', vi: 'Vương Minh ở Bắc Kinh.' },
            { en: '{手机|shǒujī}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Shǒujī zài zhuōzi shang.', vi: 'Điện thoại ở trên bàn.' },
          ],
        },
        {
          formula: 'S + 在 + 哪儿 / 哪里？',
          vi: 'Hỏi ở đâu. Không thêm 吗',
          examples: [
            { en: '{你|nǐ}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ zài nǎr?', vi: 'Bạn ở đâu?' },
            { en: '{车站|chēzhàn}{在|zài}{哪里|nǎlǐ}？', ro: 'Chēzhàn zài nǎlǐ?', vi: 'Bến xe ở đâu?' },
            { en: '{我|wǒ}{的|de}{书包|shūbāo}{在|zài}{哪儿|nǎr}？', ro: 'Wǒ de shūbāo zài nǎr?', vi: 'Cặp của tôi ở đâu?' },
            { en: '{你|nǐ}{爸爸|bàba}{妈妈|māma}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ bàba māma zài nǎr?', vi: 'Bố mẹ bạn ở đâu?' },
          ],
        },
        {
          formula: 'S + 不在 + (nơi chốn)。',
          vi: 'Không ở. Bỏ nơi chốn khi đã rõ',
          examples: [
            { en: '{她|tā}{不|bú}{在|zài}{家|jiā}。', ro: 'Tā bú zài jiā.', vi: 'Cô ấy không ở nhà.' },
            { en: '{老师|lǎoshī}{不|bú}{在|zài}{教室|jiàoshì}{里|li}。', ro: 'Lǎoshī bú zài jiàoshì li.', vi: 'Cô giáo không ở trong phòng học.' },
            { en: '{书|shū}{不|bú}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Shū bú zài zhuōzi shang.', vi: 'Sách không ở trên bàn.' },
            { en: '{对不起|duìbuqǐ}，{他|tā}{不|bú}{在|zài}。', ro: 'Duìbuqǐ, tā bú zài.', vi: 'Xin lỗi, anh ấy không có ở đây.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**在** đứng giữa người/vật và nơi chốn, giống chữ "ở" của tiếng Việt: "tôi | ở | nhà". Câu này **không cần 是**: nói 我在家, không nói ~~我是在家~~ khi chỉ báo chỗ. 在 thanh 4 nên phủ định đọc **bú zài**. Chỗ cần nhớ thêm: người Việt hay bỏ chữ "ở" ("mẹ đâu?"), còn tiếng Trung phải giữ 在: 妈妈**在**哪儿？',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你在家吗？ Nǐ zài jiā ma?', '在，我在家。 Zài, wǒ zài jiā.', '不在，我在学校。 Bú zài, wǒ zài xuéxiào.'],
        ['安娜在哪儿？ Ānnà zài nǎr?', '她在宿舍。 Tā zài sùshè.', '她不在这儿。 Tā bú zài zhèr.'],
        ['洗手间在右边吗？ Xǐshǒujiān zài yòubian ma?', '对，在右边。 Duì, zài yòubian.', '不在右边，在左边。 Bú zài yòubian, zài zuǒbian.'],
        ['我的手机在你的书包里吗？ Wǒ de shǒujī zài nǐ de shūbāo li ma?', '在，在我的书包里。 Zài, zài wǒ de shūbāo li.', '不在，在桌子上。 Bú zài, zài zhuōzi shang.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + (不) 在 + nơi chốn',
      head: ['Chủ ngữ', '在 / 不在', 'Nơi chốn', 'Câu hoàn chỉnh'],
      rows: [
        ['大伟', '在', '图书馆', '大伟在图书馆。 Dàwěi zài túshūguǎn.'],
        ['医院', '在', '车站旁边', '医院在车站旁边。 Yīyuàn zài chēzhàn pángbiān.'],
        ['老师', '不在', '教室', '老师不在教室。 Lǎoshī bú zài jiàoshì.'],
        ['我的电脑', '在', '床上', '我的电脑在床上。 Wǒ de diànnǎo zài chuáng shang.'],
        ['他们', '不在', '中国', '他们不在中国。 Tāmen bú zài Zhōngguó.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Bỏ 在: ~~你哪儿？~~ → **你在哪儿？**',
        'Dùng 是 thay 在: ~~洗手间是哪儿？~~ → **洗手间在哪儿？**',
        'Phủ định bằng 没有: ~~他没有在家。~~ → **他不在家。** (Ở mức này, nói "không ở" dùng 不在.)',
        'Thêm 吗 sau 哪儿: ~~你在哪儿吗？~~ → **你在哪儿？**',
      ],
    },
    { t: 'rule', formula: 'S + (不) 在 + nơi chốn。', vi: '"Ở đâu" luôn đi qua chữ 在; hỏi bằng 哪儿, không thêm 吗.' },
    { t: 'h', text: '② 这儿, 那儿, 哪儿 — và "chỗ của ai đó"' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '在 / 来 / 去 + 这儿 / 那儿 / 哪儿',
          vi: 'Chỗ này (gần người nói), chỗ kia (xa), chỗ nào',
          examples: [
            { en: '{我们|wǒmen}{在|zài}{这儿|zhèr}{吃饭|chīfàn}。', ro: 'Wǒmen zài zhèr chīfàn.', vi: 'Chúng tôi ăn ở đây.' },
            { en: '{我|wǒ}{去|qù}{那儿|nàr}{买|mǎi}{水果|shuǐguǒ}。', ro: 'Wǒ qù nàr mǎi shuǐguǒ.', vi: 'Tôi đến đó mua hoa quả.' },
            { en: '{你|nǐ}{去|qù}{哪儿|nǎr}？', ro: 'Nǐ qù nǎr?', vi: 'Bạn đi đâu?' },
            { en: '{这儿|zhèr}{有|yǒu}{洗手间|xǐshǒujiān}{吗|ma}？', ro: 'Zhèr yǒu xǐshǒujiān ma?', vi: 'Ở đây có nhà vệ sinh không?' },
          ],
        },
        {
          formula: 'người + 这儿 / 那儿',
          vi: 'Biến một người thành một "chỗ": chỗ tôi, chỗ bạn, chỗ cô giáo',
          examples: [
            { en: '{你|nǐ}{来|lái}{我|wǒ}{这儿|zhèr}{吗|ma}？', ro: 'Nǐ lái wǒ zhèr ma?', vi: 'Bạn đến chỗ tôi không?' },
            { en: '{我|wǒ}{去|qù}{老师|lǎoshī}{那儿|nàr}。', ro: 'Wǒ qù lǎoshī nàr.', vi: 'Tôi đến chỗ cô giáo.' },
            { en: '{我|wǒ}{的|de}{书|shū}{在|zài}{安娜|Ānnà}{那儿|nàr}。', ro: 'Wǒ de shū zài Ānnà nàr.', vi: 'Sách của tôi ở chỗ Anna.' },
            { en: '{我|wǒ}{这儿|zhèr}{有|yǒu}{两|liǎng}{瓶|píng}{水|shuǐ}。', ro: 'Wǒ zhèr yǒu liǎng píng shuǐ.', vi: 'Chỗ tôi có hai chai nước.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Sau **在, 来, 去** phải là một **nơi chốn**. Tên người và 我, 你, 老师 không phải nơi chốn, nên tiếng Trung thêm **这儿** hoặc **那儿**. Tiếng Việt làm giống hệt: "đến **chỗ** cô giáo", "ở **chỗ** tôi". Quên chữ "chỗ" thì cả hai thứ tiếng đều cụt. Chọn 这儿 hay 那儿 theo vị trí **người nói**: với "tôi" thường là 我这儿; với "bạn, anh ấy" ở xa thì là 你那儿, 他那儿. Nơi chốn sẵn như 学校, 家, 北京 thì không cần thêm.',
    },
    {
      t: 'table',
      caption: 'Có cần thêm 这儿 / 那儿 không?',
      head: ['Sau 在 / 来 / 去 là…', 'Thêm 这儿 / 那儿?', 'Ví dụ'],
      rows: [
        ['nơi chốn: 学校, 家, 医院, 中国', 'không cần', '我去学校。 Wǒ qù xuéxiào.'],
        ['người: 我, 你, 老师, 王明', 'cần', '我去王明那儿。 Wǒ qù Wáng Míng nàr.'],
        ['người + 家', 'không cần', '我去王明家。 Wǒ qù Wáng Míng jiā.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你去哪儿？ Nǐ qù nǎr?', '我去图书馆。 Wǒ qù túshūguǎn.', '我不去那儿，我回家。 Wǒ bú qù nàr, wǒ huíjiā.'],
        ['我的衣服在你那儿吗？ Wǒ de yīfu zài nǐ nàr ma?', '在我这儿。 Zài wǒ zhèr.', '不在我这儿，在安娜那儿。 Bú zài wǒ zhèr, zài Ānnà nàr.'],
        ['你来我们这儿吃饭吗？ Nǐ lái wǒmen zhèr chīfàn ma?', '好，我六点去你们那儿。 Hǎo, wǒ liù diǎn qù nǐmen nàr.', '我不去，谢谢。 Wǒ bú qù, xièxie.'],
        ['这儿有书店吗？ Zhèr yǒu shūdiàn ma?', '有，在那儿。 Yǒu, zài nàr.', '这儿没有书店。 Zhèr méiyǒu shūdiàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 去/来/在 + chỗ',
      head: ['Chủ ngữ', 'Động từ', 'Người', '这儿 / 那儿', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '去', '老师', '那儿', '我去老师那儿。 Wǒ qù lǎoshī nàr.'],
        ['你', '来', '我', '这儿', '你来我这儿。 Nǐ lái wǒ zhèr.'],
        ['书', '在', '大伟', '那儿', '书在大伟那儿。 Shū zài Dàwěi nàr.'],
        ['他们', '在', '我们', '这儿', '他们在我们这儿。 Tāmen zài wǒmen zhèr.'],
        ['我', '去', '妈妈', '那儿', '我去妈妈那儿。 Wǒ qù māma nàr.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đặt người ngay sau 去/来/在: ~~我去老师。~~ → **我去老师那儿。 Wǒ qù lǎoshī nàr.**',
        'Lẫn hướng: đang nói chuyện điện thoại mà nói ~~我去你这儿~~ → **我去你那儿。 Wǒ qù nǐ nàr.** (chỗ bạn xa tôi).',
        'Đọc nhầm thanh: 在哪儿 zài nǎr (câu hỏi, xuống trầm) và 在那儿 zài nàr (câu trả lời, rơi xuống).',
      ],
    },
    { t: 'rule', formula: 'người + 这儿 / 那儿 = chỗ của người đó', vi: 'Sau 在, 来, 去 phải là nơi chốn; người thì thêm 这儿 hoặc 那儿.' },
    { t: 'h', text: '③ Danh từ + 上, 里, 前边, 旁边…' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'N + 上 / 里',
          vi: 'Trên, trong. Hai chữ này sau danh từ hay dùng dạng ngắn, đọc nhẹ',
          examples: [
            { en: '{桌子|zhuōzi}{上|shang}', ro: 'zhuōzi shang', vi: 'trên bàn' },
            { en: '{床|chuáng}{上|shang}', ro: 'chuáng shang', vi: 'trên giường' },
            { en: '{书包|shūbāo}{里|li}', ro: 'shūbāo li', vi: 'trong cặp' },
            { en: '{杯子|bēizi}{里|li}{有|yǒu}{茶|chá}。', ro: 'Bēizi li yǒu chá.', vi: 'Trong cốc có trà.' },
          ],
        },
        {
          formula: 'N + (的) + 前边 / 后边 / 左边 / 右边 / 外边 / 下边 / 旁边 / 中间',
          vi: 'Các hướng còn lại. 的 có hay không đều được',
          examples: [
            { en: '{学校|xuéxiào}{前边|qiánbian}', ro: 'xuéxiào qiánbian', vi: 'phía trước trường' },
            { en: '{门|mén}{的|de}{右边|yòubian}', ro: 'mén de yòubian', vi: 'bên phải cửa' },
            { en: '{椅子|yǐzi}{下边|xiàbian}', ro: 'yǐzi xiàbian', vi: 'dưới ghế' },
            { en: '{我|wǒ}{在|zài}{安娜|Ānnà}{旁边|pángbiān}。', ro: 'Wǒ zài Ānnà pángbiān.', vi: 'Tôi ở cạnh Anna.' },
            { en: '{商店|shāngdiàn}{在|zài}{图书馆|túshūguǎn}{和|hé}{教室|jiàoshì}{中间|zhōngjiān}。', ro: 'Shāngdiàn zài túshūguǎn hé jiàoshì zhōngjiān.', vi: 'Cửa hàng ở giữa thư viện và phòng học.' },
          ],
        },
        {
          formula: 'nơi chốn + 的 + N',
          vi: 'Dùng vị trí để chỉ rõ món nào, người nào',
          examples: [
            { en: '{桌子|zhuōzi}{上|shang}{的|de}{书|shū}{是|shì}{我|wǒ}{的|de}。', ro: 'Zhuōzi shang de shū shì wǒ de.', vi: 'Sách trên bàn là của tôi.' },
            { en: '{左边|zuǒbian}{的|de}{人|rén}{是|shì}{我|wǒ}{哥哥|gēge}。', ro: 'Zuǒbian de rén shì wǒ gēge.', vi: 'Người bên trái là anh trai tôi.' },
            { en: '{后边|hòubian}{的|de}{房间|fángjiān}{很|hěn}{大|dà}。', ro: 'Hòubian de fángjiān hěn dà.', vi: 'Phòng phía sau rất to.' },
            { en: '{书包|shūbāo}{里|li}{的|de}{水|shuǐ}{是|shì}{谁|shéi}{的|de}？', ro: 'Shūbāo li de shuǐ shì shéi de?', vi: 'Nước trong cặp là của ai?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói hướng trước, vật sau: "**trên** bàn", "**trong** cặp", "**trước** trường". Tiếng Trung **lật ngược**: 桌子**上**, 书包**里**, 学校**前边**. Mẹo: đọc theo kiểu "cái bàn – phía trên". Khi nào cần 里? Với đồ vật (书包, 杯子) thì cần, vì không có 里 thì cái cặp chỉ là cái cặp. Với nơi chốn như 学校, 图书馆, 教室, 房间 thì 里 thường **bỏ được**. Với tên nước, tên thành phố thì **không thêm** 里: nói 在中国, 在河内.',
    },
    {
      t: 'table',
      caption: 'Thêm 里 hay không?',
      head: ['Loại danh từ', '里', 'Ví dụ'],
      rows: [
        ['Đồ vật: 书包, 杯子, 手机', 'cần', '书在书包里。 Shū zài shūbāo li.'],
        ['Nơi chốn: 学校, 图书馆, 房间', 'có hay không đều được', '他在图书馆。 Tā zài túshūguǎn. · 他在图书馆里。 Tā zài túshūguǎn li.'],
        ['家', 'không cần', '他在家。 Tā zài jiā.'],
        ['Tên nước, tên thành phố', 'không thêm', '他在中国。 Tā zài Zhōngguó.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['书在桌子上吗？ Shū zài zhuōzi shang ma?', '对，在桌子上。 Duì, zài zhuōzi shang.', '不在桌子上，在床上。 Bú zài zhuōzi shang, zài chuáng shang.'],
        ['商店在学校前边吗？ Shāngdiàn zài xuéxiào qiánbian ma?', '对，在学校前边。 Duì, zài xuéxiào qiánbian.', '不在前边，在学校后边。 Bú zài qiánbian, zài xuéxiào hòubian.'],
        ['左边的人是谁？ Zuǒbian de rén shì shéi?', '是我姐姐。 Shì wǒ jiějie.', '不是我姐姐，是我妹妹。 Bú shì wǒ jiějie, shì wǒ mèimei.'],
        ['杯子里有水吗？ Bēizi li yǒu shuǐ ma?', '有，有水。 Yǒu, yǒu shuǐ.', '杯子里没有水。 Bēizi li méiyǒu shuǐ.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — dựng cụm vị trí',
      head: ['Vật làm mốc', 'Hướng', 'Cụm hoàn chỉnh'],
      rows: [
        ['桌子', '上', '桌子上 zhuōzi shang — trên bàn'],
        ['书包', '里', '书包里 shūbāo li — trong cặp'],
        ['门', '外边', '门外边 mén wàibian — ngoài cửa'],
        ['图书馆', '后边', '图书馆后边 túshūguǎn hòubian — sau thư viện'],
        ['车站', '旁边', '车站旁边 chēzhàn pángbiān — cạnh bến xe'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Xếp theo thứ tự tiếng Việt: ~~书在上桌子。~~ → **书在桌子上。**',
        'Đồ vật mà quên 里: ~~手机在书包。~~ → **手机在书包里。**',
        'Thêm 里 vào tên nước, tên thành phố: ~~我在越南里。~~ → **我在越南。**',
        'Đảo thứ tự khi nói "sách trên bàn": ~~书桌子上~~ → **桌子上的书**. Vị trí + 的 đứng trước danh từ.',
      ],
    },
    { t: 'rule', formula: 'N + (的) + 上 / 下边 / 里 / 外边 / 前边 / 后边 / 左边 / 右边 / 旁边', vi: 'Vật làm mốc trước, hướng sau.' },
    { t: 'h', text: '④ 有 hay 在? "Trên bàn có sách" và "Sách ở trên bàn"' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Nơi chốn + 有 + (số + lượng từ) + N',
          vi: 'Cho biết chỗ đó CÓ GÌ. Món đồ là thông tin mới, người nghe chưa biết',
          examples: [
            { en: '{桌子|zhuōzi}{上|shang}{有|yǒu}{一|yì}{本|běn}{书|shū}。', ro: 'Zhuōzi shang yǒu yì běn shū.', vi: 'Trên bàn có một quyển sách.' },
            { en: '{学校|xuéxiào}{里|li}{有|yǒu}{两|liǎng}{个|ge}{商店|shāngdiàn}。', ro: 'Xuéxiào li yǒu liǎng ge shāngdiàn.', vi: 'Trong trường có hai cửa hàng.' },
            { en: '{房间|fángjiān}{里|li}{有|yǒu}{什么|shénme}？', ro: 'Fángjiān li yǒu shénme?', vi: 'Trong phòng có gì?' },
            { en: '{外边|wàibian}{有|yǒu}{很|hěn}{多|duō}{人|rén}。', ro: 'Wàibian yǒu hěn duō rén.', vi: 'Bên ngoài có nhiều người.' },
          ],
        },
        {
          formula: 'Nơi chốn + 没有 + N',
          vi: 'Chỗ đó không có thứ ấy',
          examples: [
            { en: '{书包|shūbāo}{里|li}{没有|méiyǒu}{手机|shǒujī}。', ro: 'Shūbāo li méiyǒu shǒujī.', vi: 'Trong cặp không có điện thoại.' },
            { en: '{这儿|zhèr}{没有|méiyǒu}{洗手间|xǐshǒujiān}。', ro: 'Zhèr méiyǒu xǐshǒujiān.', vi: 'Ở đây không có nhà vệ sinh.' },
            { en: '{杯子|bēizi}{里|li}{没有|méiyǒu}{茶|chá}。', ro: 'Bēizi li méiyǒu chá.', vi: 'Trong cốc không có trà.' },
            { en: '{车站|chēzhàn}{旁边|pángbiān}{没有|méiyǒu}{饭馆|fànguǎn}。', ro: 'Chēzhàn pángbiān méiyǒu fànguǎn.', vi: 'Cạnh bến xe không có quán ăn.' },
          ],
        },
        {
          formula: 'N (đã biết) + 在 + nơi chốn',
          vi: 'Cho biết món đã nói tới Ở ĐÂU',
          examples: [
            { en: '{我|wǒ}{的|de}{书|shū}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Wǒ de shū zài zhuōzi shang.', vi: 'Sách của tôi ở trên bàn.' },
            { en: '{那|nà}{个|ge}{商店|shāngdiàn}{在|zài}{学校|xuéxiào}{里|li}。', ro: 'Nà ge shāngdiàn zài xuéxiào li.', vi: 'Cửa hàng đó ở trong trường.' },
            { en: '{你|nǐ}{的|de}{手机|shǒujī}{在|zài}{床|chuáng}{上|shang}。', ro: 'Nǐ de shǒujī zài chuáng shang.', vi: 'Điện thoại của bạn ở trên giường.' },
            { en: '{李老师|Lǐ lǎoshī}{在|zài}{外边|wàibian}。', ro: 'Lǐ lǎoshī zài wàibian.', vi: 'Cô Lý ở bên ngoài.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Hai câu này tiếng Việt cũng tách ra: "Trên bàn **có** một quyển sách" (giới thiệu món đồ) và "Quyển sách **ở** trên bàn" (báo chỗ của món đã biết). Cách chọn: người nghe **chưa biết** có món đó → 有; người nghe **đang hỏi món cụ thể** (của tôi, cái đó, tên người) → 在. Phủ định cũng khác: **有 → 没有**, **在 → 不在**. Đầu câu 有, thường **không thêm 在**: nói 桌子上有书 gọn hơn 在桌子上有书.',
    },
    {
      t: 'table',
      caption: 'So từng cặp',
      head: ['Hỏi', 'Mẫu', 'Trả lời'],
      rows: [
        ['桌子上有什么？ Zhuōzi shang yǒu shénme? (Trên bàn có gì?)', '有', '桌子上有电脑。 Zhuōzi shang yǒu diànnǎo.'],
        ['电脑在哪儿？ Diànnǎo zài nǎr? (Máy tính ở đâu?)', '在', '电脑在桌子上。 Diànnǎo zài zhuōzi shang.'],
        ['这儿有医院吗？ Zhèr yǒu yīyuàn ma? (Ở đây có bệnh viện không?)', '有', '这儿没有医院。 Zhèr méiyǒu yīyuàn.'],
        ['医院在这儿吗？ Yīyuàn zài zhèr ma? (Bệnh viện đó ở đây à?)', '在', '不在这儿，在那儿。 Bú zài zhèr, zài nàr.'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['房间里有椅子吗？ Fángjiān li yǒu yǐzi ma?', '有，有两把椅子。 Yǒu, yǒu liǎng bǎ yǐzi.', '没有椅子。 Méiyǒu yǐzi.'],
        ['安娜在房间里吗？ Ānnà zài fángjiān li ma?', '在，她在房间里。 Zài, tā zài fángjiān li.', '不在，她在图书馆。 Bú zài, tā zài túshūguǎn.'],
        ['学校旁边有饭馆吗？ Xuéxiào pángbiān yǒu fànguǎn ma?', '有一个饭馆。 Yǒu yí ge fànguǎn.', '学校旁边没有饭馆。 Xuéxiào pángbiān méiyǒu fànguǎn.'],
        ['你的书在桌子上吗？ Nǐ de shū zài zhuōzi shang ma?', '对，在桌子上。 Duì, zài zhuōzi shang.', '不在桌子上。 Bú zài zhuōzi shang.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — nơi chốn + 有 + N',
      head: ['Nơi chốn', '有 / 没有', 'Số + lượng từ', 'Danh từ', 'Câu hoàn chỉnh'],
      rows: [
        ['桌子上', '有', '三个', '杯子', '桌子上有三个杯子。 Zhuōzi shang yǒu sān ge bēizi.'],
        ['书包里', '有', '两本', '书', '书包里有两本书。 Shūbāo li yǒu liǎng běn shū.'],
        ['学校前边', '有', '一个', '车站', '学校前边有一个车站。 Xuéxiào qiánbian yǒu yí ge chēzhàn.'],
        ['房间里', '没有', '—', '电脑', '房间里没有电脑。 Fángjiān li méiyǒu diànnǎo.'],
        ['我这儿', '有', '四瓶', '水', '我这儿有四瓶水。 Wǒ zhèr yǒu sì píng shuǐ.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng 有 cho món đã biết: ~~我的手机有桌子上。~~ → **我的手机在桌子上。**',
        'Phủ định lẫn nhau: ~~桌子上不有书。~~ → **桌子上没有书。** 有 đi với 没, 在 đi với 不.',
        'Dùng 在 để giới thiệu đồ lạ: ~~一本书在桌子上。~~ → **桌子上有一本书。** Món đồ kèm "một" thường đi với 有.',
        'Trả lời 在 cho câu hỏi 有: 这儿有书店吗？ Zhèr yǒu shūdiàn ma? đáp **有** hoặc **没有**, rồi mới chỉ chỗ.',
      ],
    },
    { t: 'rule', formula: 'Nơi chốn + 有 + N (mới) · N (đã biết) + 在 + nơi chốn', vi: 'Hỏi "có gì" → 有; hỏi "ở đâu" → 在.' },
    { t: 'h', text: '⑤ 在 + nơi chốn + động từ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 在 + nơi chốn + V + (O)。',
          vi: 'Làm gì ở đâu. Nơi chốn đứng TRƯỚC động từ',
          examples: [
            { en: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǒ zài túshūguǎn xuéxí.', vi: 'Tôi học ở thư viện.' },
            { en: '{我|wǒ}{妈妈|māma}{在|zài}{学校|xuéxiào}{工作|gōngzuò}。', ro: 'Wǒ māma zài xuéxiào gōngzuò.', vi: 'Mẹ tôi làm việc ở trường.' },
            { en: '{他们|tāmen}{在|zài}{饭馆|fànguǎn}{吃饭|chīfàn}。', ro: 'Tāmen zài fànguǎn chīfàn.', vi: 'Họ ăn cơm ở quán.' },
            { en: '{你|nǐ}{在|zài}{哪儿|nǎr}{买|mǎi}{水果|shuǐguǒ}？', ro: 'Nǐ zài nǎr mǎi shuǐguǒ?', vi: 'Bạn mua hoa quả ở đâu?' },
          ],
        },
        {
          formula: 'S + thời gian + 在 + nơi chốn + V',
          vi: 'Có cả thời gian lẫn nơi chốn: thời gian trước, nơi chốn sau, động từ cuối',
          examples: [
            { en: '{我|wǒ}{中午|zhōngwǔ}{在|zài}{学校|xuéxiào}{吃饭|chīfàn}。', ro: 'Wǒ zhōngwǔ zài xuéxiào chīfàn.', vi: 'Buổi trưa tôi ăn ở trường.' },
            { en: '{她|tā}{星期天|xīngqītiān}{在|zài}{家|jiā}{休息|xiūxi}。', ro: 'Tā xīngqītiān zài jiā xiūxi.', vi: 'Chủ nhật cô ấy nghỉ ở nhà.' },
            { en: '{我们|wǒmen}{八|bā}{点|diǎn}{在|zài}{教室|jiàoshì}{上课|shàngkè}。', ro: 'Wǒmen bā diǎn zài jiàoshì shàngkè.', vi: 'Tám giờ chúng tôi học trong phòng học.' },
            { en: '{你|nǐ}{晚上|wǎnshang}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ wǎnshang zài nǎr chīfàn?', vi: 'Buổi tối bạn ăn ở đâu?' },
          ],
        },
        {
          formula: 'S + 不在 + nơi chốn + V',
          vi: 'Phủ định: 不 đứng trước 在, vì cái bị phủ định là chỗ làm',
          examples: [
            { en: '{我|wǒ}{不|bú}{在|zài}{学校|xuéxiào}{吃饭|chīfàn}。', ro: 'Wǒ bú zài xuéxiào chīfàn.', vi: 'Tôi không ăn ở trường.' },
            { en: '{她|tā}{不|bú}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', ro: 'Tā bú zài yīyuàn gōngzuò.', vi: 'Cô ấy không làm việc ở bệnh viện.' },
            { en: '{我|wǒ}{不|bú}{在|zài}{这儿|zhèr}{买|mǎi}{东西|dōngxi}。', ro: 'Wǒ bú zài zhèr mǎi dōngxi.', vi: 'Tôi không mua đồ ở đây.' },
            { en: '{我们|wǒmen}{星期六|xīngqīliù}{不|bú}{在|zài}{教室|jiàoshì}{学习|xuéxí}。', ro: 'Wǒmen xīngqīliù bú zài jiàoshì xuéxí.', vi: 'Thứ Bảy chúng tôi không học ở phòng học.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là chỗ người Việt sai nhiều nhất trong bài. Tiếng Việt nói "học **ở thư viện**", nơi chốn đứng cuối. Tiếng Trung đưa nơi chốn lên **trước** động từ: 我 **在图书馆** 学习. Ở Bài 6 và 7 bạn đã quen đặt **thời gian** trước động từ; giờ thêm nơi chốn, thứ tự đầy đủ là **ai – lúc nào – ở đâu – làm gì**. Khi học lên, bạn sẽ gặp một nhóm nhỏ động từ cho phép 在 + nơi chốn đứng **sau** (như "sống ở", "ngồi ở"). Với các động từ đã học đến bài này (学习, 工作, 吃饭, 买, 喝, 休息, 上课), cứ đặt nơi chốn trước.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你在哪儿工作？ Nǐ zài nǎr gōngzuò?', '我在商店工作。 Wǒ zài shāngdiàn gōngzuò.', '我不工作，我是学生。 Wǒ bù gōngzuò, wǒ shì xuésheng.'],
        ['你们在家吃饭吗？ Nǐmen zài jiā chīfàn ma?', '对，我们在家吃饭。 Duì, wǒmen zài jiā chīfàn.', '我们不在家吃饭，在饭馆吃饭。 Wǒmen bú zài jiā chīfàn, zài fànguǎn chīfàn.'],
        ['兰兰在图书馆学习吗？ Lánlan zài túshūguǎn xuéxí ma?', '对，她在图书馆学习。 Duì, tā zài túshūguǎn xuéxí.', '她不在图书馆学习，她在宿舍学习。 Tā bú zài túshūguǎn xuéxí, tā zài sùshè xuéxí.'],
        ['你晚上在哪儿学习？ Nǐ wǎnshang zài nǎr xuéxí?', '我晚上在房间里学习。 Wǒ wǎnshang zài fángjiān li xuéxí.', '我晚上不学习。 Wǒ wǎnshang bù xuéxí.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + thời gian + 在 + nơi chốn + V',
      head: ['Chủ ngữ', 'Thời gian', '在 + nơi chốn', 'Động từ', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '早上', '在家', '吃早饭', '我早上在家吃早饭。 Wǒ zǎoshang zài jiā chī zǎofàn.'],
        ['大伟', '下午', '在图书馆', '学习', '大伟下午在图书馆学习。 Dàwěi xiàwǔ zài túshūguǎn xuéxí.'],
        ['我们', '八点', '在教室', '上课', '我们八点在教室上课。 Wǒmen bā diǎn zài jiàoshì shàngkè.'],
        ['爸爸', '今天', '在医院', '工作', '爸爸今天在医院工作。 Bàba jīntiān zài yīyuàn gōngzuò.'],
        ['他们', '星期天', '在商店', '买东西', '他们星期天在商店买东西。 Tāmen xīngqītiān zài shāngdiàn mǎi dōngxi.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Để nơi chốn ở cuối câu: ~~我学习在图书馆。~~ → **我在图书馆学习。**',
        'Quên 在: ~~我图书馆学习。~~ → **我在图书馆学习。**',
        'Đặt 不 sai chỗ: muốn nói "tôi không ăn **ở trường**" (ăn ở chỗ khác) thì 不 đứng trước 在: 我不在学校吃饭。 Wǒ bú zài xuéxiào chīfàn. Còn 我在学校不吃饭 vẫn là câu đúng, nhưng mang nghĩa khác: "lúc ở trường thì tôi không ăn".',
        'Đặt nơi chốn trước thời gian: ~~我在学校中午吃饭。~~ → **我中午在学校吃饭。**',
      ],
    },
    { t: 'rule', formula: 'S + (thời gian) + (不) 在 + nơi chốn + V + (O)', vi: 'Ai – lúc nào – ở đâu – làm gì.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 10 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Bạn ở đâu?', '你在哪儿？', 'Giống hoàn toàn về trật tự.'],
        ['trên bàn', '桌子上', 'Khác: vật trước, hướng sau.'],
        ['Trên bàn có một quyển sách.', '桌子上有一本书。', 'Giống khung "chỗ + có + đồ"; khác bên trong cụm "trên bàn".'],
        ['Tôi học ở thư viện.', '我在图书馆学习。', 'Khác: nơi chốn lên trước động từ.'],
        ['Tôi đến chỗ cô giáo.', '我去老师那儿。', 'Khác: chữ "chỗ" (那儿) đứng sau người.'],
        ['sách trên bàn', '桌子上的书', 'Khác: vị trí + 的 đứng trước 书.'],
        ['Buổi trưa tôi ăn ở trường.', '我中午在学校吃饭。', 'Khác: 在学校 đứng trước 吃饭.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 10' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'S + (不) 在 + nơi chốn', '我在家。他不在家。', 'Báo ai, cái gì ở đâu'],
        ['②', 'người + 这儿 / 那儿', '我去老师那儿。', 'Đến, ở chỗ một người'],
        ['③', 'N + 上 / 里 / 前边…', '桌子上 · 学校前边', 'Nói phía nào của vật'],
        ['④', 'nơi chốn + 有 / 没有 + N', '桌子上有一本书。', 'Chỗ đó có gì'],
        ['⑤', 'S + 在 + nơi chốn + V', '我在图书馆学习。', 'Làm gì ở đâu'],
      ],
    },
    {
      t: 'build',
      id: 'b10-np-ghep',
      title: 'Ghép câu — Bài 10',
      items: [
        { vi: 'Thư viện ở đâu?', chips: ['{图书馆|túshūguǎn}', '{在|zài}', '{哪儿|nǎr}', '{吗|ma}', '{是|shì}'], answer: ['{图书馆|túshūguǎn}', '{在|zài}', '{哪儿|nǎr}'], ro: 'Túshūguǎn zài nǎr?' },
        { vi: 'Điện thoại của tôi ở trên bàn.', chips: ['{我|wǒ}', '{的|de}', '{手机|shǒujī}', '{在|zài}', '{桌子|zhuōzi}', '{上|shang}', '{有|yǒu}'], answer: ['{我|wǒ}', '{的|de}', '{手机|shǒujī}', '{在|zài}', '{桌子|zhuōzi}', '{上|shang}'], ro: 'Wǒ de shǒujī zài zhuōzi shang.' },
        { vi: 'Trên bàn có hai quyển sách.', chips: ['{桌子|zhuōzi}', '{上|shang}', '{有|yǒu}', '{两|liǎng}', '{本|běn}', '{书|shū}', '{在|zài}'], answer: ['{桌子|zhuōzi}', '{上|shang}', '{有|yǒu}', '{两|liǎng}', '{本|běn}', '{书|shū}'], ro: 'Zhuōzi shang yǒu liǎng běn shū.' },
        { vi: 'Tôi học ở thư viện.', chips: ['{我|wǒ}', '{在|zài}', '{图书馆|túshūguǎn}', '{学习|xuéxí}', '{有|yǒu}'], answer: ['{我|wǒ}', '{在|zài}', '{图书馆|túshūguǎn}', '{学习|xuéxí}'], ro: 'Wǒ zài túshūguǎn xuéxí.' },
        { vi: 'Bố tôi không ở nhà.', chips: ['{我|wǒ}', '{爸爸|bàba}', '{不|bú}', '{在|zài}', '{家|jiā}', '{没有|méiyǒu}'], answer: ['{我|wǒ}', '{爸爸|bàba}', '{不|bú}', '{在|zài}', '{家|jiā}'], ro: 'Wǒ bàba bú zài jiā.' },
        { vi: 'Trong phòng không có máy tính.', chips: ['{房间|fángjiān}', '{里|li}', '{没有|méiyǒu}', '{电脑|diànnǎo}', '{不|bù}'], answer: ['{房间|fángjiān}', '{里|li}', '{没有|méiyǒu}', '{电脑|diànnǎo}'], ro: 'Fángjiān li méiyǒu diànnǎo.' },
        { vi: 'Tôi đến chỗ cô giáo.', chips: ['{我|wǒ}', '{去|qù}', '{老师|lǎoshī}', '{那儿|nàr}', '{在|zài}'], answer: ['{我|wǒ}', '{去|qù}', '{老师|lǎoshī}', '{那儿|nàr}'], ro: 'Wǒ qù lǎoshī nàr.' },
        { vi: 'Bệnh viện ở cạnh bến xe.', chips: ['{医院|yīyuàn}', '{在|zài}', '{车站|chēzhàn}', '{旁边|pángbiān}', '{有|yǒu}'], answer: ['{医院|yīyuàn}', '{在|zài}', '{车站|chēzhàn}', '{旁边|pángbiān}'], ro: 'Yīyuàn zài chēzhàn pángbiān.' },
        { vi: 'Buổi trưa chúng tôi ăn ở trường.', chips: ['{我们|wǒmen}', '{中午|zhōngwǔ}', '{在|zài}', '{学校|xuéxiào}', '{吃饭|chīfàn}', '{那儿|nàr}'], answer: ['{我们|wǒmen}', '{中午|zhōngwǔ}', '{在|zài}', '{学校|xuéxiào}', '{吃饭|chīfàn}'], alt: [['{中午|zhōngwǔ}', '{我们|wǒmen}', '{在|zài}', '{学校|xuéxiào}', '{吃饭|chīfàn}']], ro: 'Wǒmen zhōngwǔ zài xuéxiào chīfàn.' },
        { vi: 'Bạn mua hoa quả ở đâu?', chips: ['{你|nǐ}', '{在|zài}', '{哪儿|nǎr}', '{买|mǎi}', '{水果|shuǐguǒ}', '{吗|ma}'], answer: ['{你|nǐ}', '{在|zài}', '{哪儿|nǎr}', '{买|mǎi}', '{水果|shuǐguǒ}'], ro: 'Nǐ zài nǎr mǎi shuǐguǒ?' },
      ],
    },
    {
      t: 'quiz',
      id: 'b10-np-dien',
      title: 'Điền một từ vào （　）: 在 · 有 · 没有 · 不 · 哪儿 · 那儿 · 上 · 里 · 旁边 · 的',
      kind: 'fill',
      grammar: '在 + nơi chốn · nơi chốn + 有 · N + 上/里/旁边 · người + 那儿',
      items: [
        { q: '{请问|qǐngwèn}，{洗手间|xǐshǒujiān}{在|zài}（　）？', answers: ['哪儿', '哪里'], hint: 'Hỏi "ở đâu"' },
        { q: '{我|wǒ}{妈妈|māma}（　）{学校|xuéxiào}{工作|gōngzuò}。', answers: ['在'], hint: '"Ở" + nơi chốn, trước động từ' },
        { q: '{桌子|zhuōzi}{上|shang}（　）{一|yí}{个|ge}{杯子|bēizi}。', answers: ['有'], hint: 'Chỗ đó CÓ gì' },
        { q: '{他|tā}（　）{在|zài}{家|jiā}，{他|tā}{在|zài}{学校|xuéxiào}。', answers: ['不'], hint: 'Phủ định của 在' },
        { q: '{房间|fángjiān}{里|li}（　）{电脑|diànnǎo}。 (Trong phòng KHÔNG CÓ máy tính.)', answers: ['没有'], hint: 'Phủ định của 有' },
        { q: '{书包|shūbāo}（　）{有|yǒu}{三|sān}{本|běn}{书|shū}。 (TRONG cặp)', answers: ['里', '里边'], hint: '"Trong"' },
        { q: '{我|wǒ}{的|de}{书|shū}{在|zài}{桌子|zhuōzi}（　）。(TRÊN bàn)', answers: ['上', '上边'], hint: '"Trên"' },
        { q: '{我|wǒ}{想|xiǎng}{去|qù}{李老师|Lǐ lǎoshī}（　）。(đến CHỖ cô Lý, ở xa)', answers: ['那儿', '那里'], hint: 'Người + "chỗ kia"' },
        { q: '{医院|yīyuàn}{在|zài}{车站|chēzhàn}（　）。(BÊN CẠNH bến xe)', answers: ['旁边'], hint: '"Bên cạnh"' },
        { q: '{桌子|zhuōzi}{上|shang}（　）{书|shū}{是|shì}{安娜|Ānnà}{的|de}。 (Sách trên bàn là của Anna.)', answers: ['的'], hint: 'Nối vị trí với danh từ' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 10',
      items: [
        m('"Tôi học ở thư viện." Câu nào đúng?', ['我学习在图书馆。', '我图书馆在学习。', '我在图书馆学习。', '我学习图书馆。'], 2, 'Nơi chốn (在图书馆) đứng trước động từ. Câu đầu trong ba câu sai theo trật tự tiếng Việt; hai câu sau đặt 在 sai chỗ hoặc bỏ 在.'),
        m('"Trên bàn" nói thế nào?', ['桌子上', '上桌子', '上的桌子', '在桌子'], 0, 'Vật trước, hướng sau. 在桌子 thiếu 上 nên không rõ phía nào.'),
        m('"Trên bàn có một cái cốc." Câu nào đúng?', ['桌子上在一个杯子。', '一个杯子有桌子上。', '桌子有上一个杯子。', '桌子上有一个杯子。'], 3, 'Chỗ + 有 + món đồ mới. 在 phải đứng sau món đã biết, không đứng sau chỗ.'),
        m('Phủ định của 他在家 là gì?', ['他没在有家。', '他不在家。', '他在不家。', '他不是家。'], 1, '不 đứng ngay trước 在. 不是 là "không phải là".'),
        m('"Tôi đến chỗ Vương Minh." Câu nào đúng?', ['我去那儿王明。', '我去王明那儿。', '我去王明。', '我去王明这些。'], 1, 'Người + 那儿 mới thành nơi chốn. 这些 là "những cái này".'),
        m('"Trong cặp không có điện thoại." Câu nào đúng?', ['书包里不有手机。', '书包里不在手机。', '书包没有里手机。', '书包里没有手机。'], 3, '有 phủ định bằng 没: 没有. 里 đứng ngay sau 书包.'),
        m('Câu nào đúng thứ tự "ai – lúc nào – ở đâu – làm gì"?', ['我晚上在家吃饭。', '我在家晚上吃饭。', '我吃饭晚上在家。', '我吃饭在家晚上。'], 0, 'Thời gian (晚上) → nơi chốn (在家) → động từ (吃饭).'),
        m('Câu nào **không** cần thêm 里?', ['手机在书包（　）。', '水在杯子（　）。', '我在越南（　）。', '钱在衣服（　）。'], 2, 'Tên nước không thêm 里. Cặp, cốc, áo là đồ vật nên "ở trong" phải có 里.'),
        m('"Sách trên bàn là của ai?" Câu nào đúng?', ['书桌子上是谁的？', '书的桌子上是谁的？', '桌子的书上是谁的？', '桌子上的书是谁的？'], 3, 'Vị trí + 的 + danh từ: 桌子上的书.'),
        m('Bạn hỏi 这儿有洗手间吗？ Người ta đáp thế nào là hợp?', ['是，我在这儿。', '在，有那儿。', '有，在那儿。', '不在，谢谢。'], 2, 'Hỏi 有…吗 thì đáp 有 hoặc 没有, rồi chỉ chỗ bằng 在.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b10-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 10 — 12 chữ: 儿 门 左 右 外 边 后 里 店 房 前 桌',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán chỉ phương hướng và nơi chốn; phân biệt chắc các cặp 左 – 右, 边 – 这, 店 – 床.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 10. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Học theo **cặp trái nghĩa**: **左 – 右** (trái – phải) · **前 – 后** (trước – sau) · **里 – 外** (trong – ngoài) · **上 – 下** (đã học ở Bài 7).',
        '**Chữ 边** ghép được với cả tám chữ trên. Biết 边 là đọc được luôn tám từ chỉ hướng.',
        '**Bộ thủ báo nghĩa**: **店** có **广** (mái nhà) · **房** có **户** (cánh cửa) · **桌** có **木** (gỗ).',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 10',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['儿', 'ér', 'NHI', '儿 (nhi — trẻ nhỏ)', '2', 'trẻ nhỏ; đuôi cuộn lưỡi -r', '哪儿 · 这儿 · 儿子'],
        ['门', 'mén', 'MÔN', '门 (môn — cửa)', '3', 'cửa, cổng', '门外边'],
        ['左', 'zuǒ', 'TẢ', '工 (công — việc)', '5', 'trái', '左边'],
        ['右', 'yòu', 'HỮU', '口 (khẩu — miệng)', '5', 'phải', '右边'],
        ['外', 'wài', 'NGOẠI', '夕 (tịch — buổi tối)', '5', 'ngoài', '外边 · 外国人'],
        ['边', 'biān', 'BIÊN', '辶 (sước — đi)', '5', 'bên, phía', '旁边 · 上边'],
        ['后', 'hòu', 'HẬU', '口 (khẩu — miệng)', '6', 'sau', '后边 · 后天'],
        ['里', 'lǐ', 'LÝ', '里 (lý — làng, dặm)', '7', 'trong', '里边 · 书包里'],
        ['店', 'diàn', 'ĐIẾM', '广 (nghiễm — mái nhà)', '8', 'tiệm, cửa hàng', '商店 · 书店'],
        ['房', 'fáng', 'PHÒNG', '户 (hộ — cửa)', '8', 'nhà, phòng', '房间'],
        ['前', 'qián', 'TIỀN', '刂 (đao — dao)', '9', 'trước', '前边 · 前天'],
        ['桌', 'zhuō', 'TRÁC', '木 (mộc — gỗ)', '10', 'bàn', '桌子'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**儿**: hai cái **chân nhỏ** đang bước. Đứng cuối từ thì nó chỉ còn là âm cuộn lưỡi -r.',
        '**门**: khung **cửa** nhìn từ trước mặt.',
        '**左** và **右** có phần trên giống nhau (bàn tay). Tay **trái** cầm thước thợ **工**; tay **phải** đưa cơm vào **口** (miệng).',
        '**外** = **夕** (buổi tối) + **卜** (bói): đêm hôm đi xem bói ở **ngoài**.',
        '**边** = **力** (sức) + **辶** (đường): cố sức đi tới tận **bên** rìa.',
        '**后** có **口** ở dưới, bị che bởi nét phẩy dài như tấm rèm: đứng **sau** rèm.',
        '**里** = **田** (ruộng) chồng lên **土** (đất): ruộng đất ở **trong** làng.',
        '**店** = **广** (mái nhà) + **占** (chiếm chỗ): chiếm một gian nhà mở **tiệm**.',
        '**房** = **户** (cánh cửa) + **方** (gợi âm fāng): có cửa là có **phòng**.',
        '**前** có **刂** (con dao) ở góc dưới bên phải, **月** ở góc dưới bên trái. Cẩn thận: chỉ có **hai chấm** trên cùng.',
        '**桌** = **卜** + **日** + **木** (gỗ) xếp chồng từ trên xuống. Phần đáy là 木, nên đây là đồ **gỗ**: cái **bàn**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**左 ↔ 右**: nhìn góc dưới. **工** là trái, **口** là phải.',
        '**边 ↔ 这 ↔ 还**: cùng có 辶. Bên trong: **力** là 边 (bên), **文** là 这 (này), **不** là 还 (còn).',
        '**店 ↔ 床**: cùng có 广. 店 (tiệm) có **占**, 床 (giường) có **木**.',
        '**外 ↔ 名 ↔ 多**: cùng có 夕. 外 thêm 卜, 名 thêm 口, 多 là hai chữ 夕.',
        '**后 ↔ 右**: cùng có 口 ở dưới. 后 có nét ngang nằm sát ngay trên 口; 右 thì nét ngang ở trên cùng, có nét phẩy cắt qua.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b10-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 上, 里 sau danh từ đọc nhẹ; 不在 đọc bú zài), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{你|nǐ}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ zài nǎr?', vi: 'Bạn ở đâu?' },
        { text: '{我|wǒ}{在|zài}{家|jiā}。', ro: 'Wǒ zài jiā.', vi: 'Tôi ở nhà.' },
        { text: '{他|tā}{不|bú}{在|zài}{这儿|zhèr}。', ro: 'Tā bú zài zhèr.', vi: 'Anh ấy không ở đây.' },
        { text: '{书|shū}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Shū zài zhuōzi shang.', vi: 'Sách ở trên bàn.' },
        { text: '{洗手间|xǐshǒujiān}{在|zài}{左边|zuǒbian}。', ro: 'Xǐshǒujiān zài zuǒbian.', vi: 'Nhà vệ sinh ở bên trái.' },
        { text: '{商店|shāngdiàn}{在|zài}{学校|xuéxiào}{前边|qiánbian}。', ro: 'Shāngdiàn zài xuéxiào qiánbian.', vi: 'Cửa hàng ở phía trước trường.' },
        { text: '{房间|fángjiān}{里|li}{有|yǒu}{一|yí}{个|ge}{电脑|diànnǎo}。', ro: 'Fángjiān li yǒu yí ge diànnǎo.', vi: 'Trong phòng có một máy tính.' },
        { text: '{门|mén}{外边|wàibian}{有|yǒu}{两|liǎng}{个|ge}{人|rén}。', ro: 'Mén wàibian yǒu liǎng ge rén.', vi: 'Ngoài cửa có hai người.' },
        { text: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǒ zài túshūguǎn xuéxí.', vi: 'Tôi học ở thư viện.' },
        { text: '{我|wǒ}{去|qù}{老师|lǎoshī}{那儿|nàr}。', ro: 'Wǒ qù lǎoshī nàr.', vi: 'Tôi đến chỗ cô giáo.' },
        { text: '{右边|yòubian}{的|de}{人|rén}{是|shì}{我|wǒ}{哥哥|gēge}。', ro: 'Yòubian de rén shì wǒ gēge.', vi: 'Người bên phải là anh trai tôi.' },
        { text: '{书店|shūdiàn}{在|zài}{车站|chēzhàn}{后边|hòubian}。', ro: 'Shūdiàn zài chēzhàn hòubian.', vi: 'Hiệu sách ở phía sau bến xe.' },
        { text: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn?', vi: 'Buổi trưa bạn ăn ở đâu?' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['门口', 'ménkǒu', 'MÔN KHẨU', 'cửa ra vào, trước cửa'],
        ['饭店', 'fàndiàn', 'PHẠN ĐIẾM', 'nhà hàng; khách sạn'],
        ['外国', 'wàiguó', 'NGOẠI QUỐC', 'nước ngoài'],
        ['前门', 'qiánmén', 'TIỀN MÔN', 'cửa trước (từ mở rộng)'],
        ['后年', 'hòunián', 'HẬU NIÊN', 'năm sau nữa (từ mở rộng)'],
        ['房子', 'fángzi', 'PHÒNG TỬ', 'ngôi nhà'],
        ['左右', 'zuǒyòu', 'TẢ HỮU', 'khoảng chừng, trên dưới (từ mở rộng)'],
        ['里面', 'lǐmiàn', 'LÝ DIỆN', 'bên trong (= 里边; từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b10-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về phòng của Lan, khu quanh trường và cuộc gọi của Vương Minh. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{兰兰|Lánlan}{的|de}{房间|fángjiān}{里|li}{有|yǒu}{两|liǎng}{张|zhāng}{床|chuáng}{和|hé}{一|yì}{张|zhāng}{桌子|zhuōzi}。{桌子|zhuōzi}{上|shang}{有|yǒu}{书|shū}、{杯子|bēizi}{和|hé}{电脑|diànnǎo}。{她|tā}{的|de}{手机|shǒujī}{在|zài}{床|chuáng}{下边|xiàbian}。', ro: 'Lánlan de fángjiān li yǒu liǎng zhāng chuáng hé yì zhāng zhuōzi. Zhuōzi shang yǒu shū, bēizi hé diànnǎo. Tā de shǒujī zài chuáng xiàbian.', vi: 'Trong phòng Lan có hai cái giường và một cái bàn. Trên bàn có sách, cốc và máy tính. Điện thoại của cô ấy ở dưới giường.' },
        { text: '{学校|xuéxiào}{前边|qiánbian}{有|yǒu}{一|yí}{个|ge}{车站|chēzhàn}。{医院|yīyuàn}{在|zài}{车站|chēzhàn}{旁边|pángbiān}，{书店|shūdiàn}{在|zài}{车站|chēzhàn}{后边|hòubian}。{饭馆|fànguǎn}{在|zài}{车站|chēzhàn}{的|de}{右边|yòubian}。', ro: 'Xuéxiào qiánbian yǒu yí ge chēzhàn. Yīyuàn zài chēzhàn pángbiān, shūdiàn zài chēzhàn hòubian. Fànguǎn zài chēzhàn de yòubian.', vi: 'Phía trước trường có một bến xe. Bệnh viện ở cạnh bến xe, hiệu sách ở phía sau bến xe. Quán ăn ở bên phải bến xe.' },
        { text: '{王明|Wáng Míng}{和|hé}{安娜|Ānnà}{在|zài}{饭馆|fànguǎn}{吃饭|chīfàn}。{兰兰|Lánlan}{不|bú}{在|zài}{那儿|nàr}，{她|tā}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。{兰兰|Lánlan}{的|de}{书|shū}{在|zài}{王明|Wáng Míng}{那儿|nàr}。', ro: 'Wáng Míng hé Ānnà zài fànguǎn chīfàn. Lánlan bú zài nàr, tā zài túshūguǎn xuéxí. Lánlan de shū zài Wáng Míng nàr.', vi: 'Vương Minh và Anna đang ăn ở quán. Lan không ở đó, cô ấy đang học ở thư viện. Sách của Lan ở chỗ Vương Minh.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 10',
      items: [
        m('Chữ nào nghĩa là "phải"?', ['左', '右', '后', '石'], 1, '右 yòu có 口 ở dưới, nét phẩy cắt qua nét ngang. 左 (có 工) là trái, 后 là sau, 石 là đá.'),
        m('Chữ nào nghĩa là "trước"?', ['前', '后', '边', '里'], 0, '前 qián = trước. 后 là sau, 边 là bên, 里 là trong.'),
        m('Chữ 边 gồm hai phần nào?', ['文 + 辶', '不 + 辶', '力 + 辶', '力 + 口'], 2, '力 + 辶 = 边. 文 + 辶 = 这, 不 + 辶 = 还.'),
        m('Chữ nào có bộ 广 (mái nhà)?', ['店', '房', '桌', '外'], 0, '店 = 广 + 占. 房 có 户, 桌 có 木, 外 có 夕.'),
        m('Âm Hán Việt của 外 là gì?', ['HẬU', 'TIỀN', 'TRUNG', 'NGOẠI'], 3, '外 wài = NGOẠI. HẬU là 后, TIỀN là 前, TRUNG là 中.'),
        m('Bộ 木 (gỗ) nằm ở chữ nào?', ['店', '桌', '里', '门'], 1, '桌 (bàn) có 木 ở dưới. 店 có 占, 里 có 土 ở dưới, 门 là khung cửa.'),
        m('Biển trước tiệm ghi 书店. Tiệm bán gì?', ['cơm', 'sách', 'quần áo', 'hoa quả'], 1, '书 = sách, 店 = tiệm. Cơm là 饭, quần áo là 衣服, hoa quả là 水果.'),
        m('Chữ nào đứng sau 哪, 这, 那 để chỉ chỗ?', ['门', '个', '些', '儿'], 3, '哪儿, 这儿, 那儿. Thêm 个 là 哪个 (cái nào), thêm 些 là 这些 (những cái này); 哪门 không phải chữ chỉ chỗ.'),
        m('Cặp nào trái nghĩa nhau?', ['里 – 外', '左 – 后', '前 – 右', '店 – 房'], 0, '里 (trong) ↔ 外 (ngoài). 左 đi với 右, 前 đi với 后; 店 và 房 không trái nghĩa.'),
        m('Chữ 房 (phòng) mượn âm của phần nào?', ['户 hù', '占 zhàn', '方 fāng', '木 mù'], 2, '方 fāng gợi âm fáng. 户 là phần báo nghĩa (cánh cửa); 占 và 木 không có trong chữ này.'),
      ],
    },
    {
      t: 'write',
      id: 'b10-viet-chu',
      title: 'Tập viết 12 chữ của Bài 10',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 左 và 右 đều viết nét ngang trước, nét phẩy sau; 边 viết 力 trước, 辶 sau; 里 viết nét sổ xuyên từ 田 xuống.',
      chars: ['儿', '门', '左', '右', '外', '边', '后', '里', '店', '房', '前', '桌'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b10-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 10 — kiểu đề HSK 1',
  goal: 'Nghe đúng vị trí đồ vật và nơi chốn, phân biệt 哪儿 với 那儿, 左 với 右, và bắt được ai đang ở đâu, làm gì.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 **vẽ sơ đồ**: đặt vật làm mốc vào giữa giấy, nghe tới đâu đặt thêm vào đó. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Vật làm mốc đứng **trước**, hướng đứng **sau**: 车站后边 là "phía sau **bến xe**".',
        'Người nói hay đáp "不在…，在…". Đáp án nằm ở nửa **sau**.',
        '**nǎr** (đâu) xuống trầm; **nàr** (đằng kia) rơi nhanh. **zuǒ** (trái) xuống trầm; **yòu** (phải) rơi nhanh.',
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
      id: 'b10-nghe-1',
      title: 'Năm bức tranh về vị trí',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{手机|shǒujī}{在|zài}{书包|shūbāo}{里|li}。', ro: 'Shǒujī zài shūbāo li.', vi: 'Điện thoại ở trong cặp.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{杯子|bēizi}{在|zài}{桌子|zhuōzi}{上|shang}。', ro: 'Bēizi zài zhuōzi shang.', vi: 'Cái cốc ở trên bàn.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{洗手间|xǐshǒujiān}{在|zài}{右边|yòubian}。', ro: 'Xǐshǒujiān zài yòubian.', vi: 'Nhà vệ sinh ở bên phải.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{他|tā}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Tā zài túshūguǎn xuéxí.', vi: 'Anh ấy học ở thư viện.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{房间|fángjiān}{里|li}{没有|méiyǒu}{人|rén}。', ro: 'Fángjiān li méiyǒu rén.', vi: 'Trong phòng không có ai.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: điện thoại nằm trong ngăn cặp sách đang mở.', ['Đúng (√)', 'Sai (×)'], 0, '书包里 = trong cặp → khớp.'),
        m('Câu 2 — Tranh: cái cốc nằm dưới gầm bàn.', ['Đúng (√)', 'Sai (×)'], 1, '桌子上 = trên bàn. Dưới bàn phải là 桌子下边.'),
        m('Câu 3 — Tranh: mũi tên nhà vệ sinh chỉ sang trái.', ['Đúng (√)', 'Sai (×)'], 1, '右边 yòubian = bên phải. Bên trái là 左边 zuǒbian.'),
        m('Câu 4 — Tranh: một nam sinh ngồi đọc giữa các giá sách.', ['Đúng (√)', 'Sai (×)'], 0, '在图书馆学习 = học ở thư viện → khớp.'),
        m('Câu 5 — Tranh: căn phòng trống không.', ['Đúng (√)', 'Sai (×)'], 0, '没有人 = không có ai → khớp.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b10-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh nơi chốn trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{请问|qǐngwèn}，{车站|chēzhàn}{在|zài}{哪儿|nǎr}？', ro: 'Qǐngwèn, chēzhàn zài nǎr?', vi: 'Xin hỏi, bến xe ở đâu?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{车站|chēzhàn}{在|zài}{医院|yīyuàn}{后边|hòubian}。', ro: 'Chēzhàn zài yīyuàn hòubian.', vi: 'Bến xe ở phía sau bệnh viện.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{爸爸|bàba}{在|zài}{家|jiā}{吗|ma}？', ro: 'Nǐ bàba zài jiā ma?', vi: 'Bố bạn có nhà không?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{不|bú}{在|zài}，{他|tā}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', ro: 'Bú zài, tā zài yīyuàn gōngzuò.', vi: 'Không, bố tôi làm việc ở bệnh viện.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{我|wǒ}{的|de}{杯子|bēizi}{在|zài}{哪儿|nǎr}？{在|zài}{桌子|zhuōzi}{上|shang}{吗|ma}？', ro: 'Wǒ de bēizi zài nǎr? Zài zhuōzi shang ma?', vi: 'Cốc của tôi đâu? Trên bàn à?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{不|bú}{在|zài}{桌子|zhuōzi}{上|shang}，{在|zài}{椅子|yǐzi}{上|shang}。', ro: 'Bú zài zhuōzi shang, zài yǐzi shang.', vi: 'Không ở trên bàn, ở trên ghế.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn?', vi: 'Buổi trưa bạn ăn ở đâu?' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{我|wǒ}{中午|zhōngwǔ}{在|zài}{朋友|péngyou}{那儿|nàr}{吃饭|chīfàn}。', ro: 'Wǒ zhōngwǔ zài péngyou nàr chīfàn.', vi: 'Buổi trưa tôi ăn ở chỗ bạn tôi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Bến xe ở đâu?', ['trước bệnh viện', 'sau bệnh viện', 'cạnh bệnh viện'], 1, '医院后边: 后 = sau. Trước là 前边, cạnh là 旁边.'),
        m('Cặp 2: Bố người nam đang ở đâu?', ['ở bệnh viện', 'ở nhà', 'ở trường'], 0, '不在（家），他在医院工作. Trường học không được nhắc tới.'),
        m('Cặp 3: Cái cốc ở đâu?', ['trên bàn', 'dưới ghế', 'trên ghế'], 2, '不在桌子上，在椅子上: nửa sau mới là đáp án; 上 là trên, không phải 下边.'),
        m('Cặp 4: Buổi trưa người nam ăn ở đâu?', ['ở quán ăn', 'ở chỗ bạn', 'ở trường'], 1, '在朋友那儿: người + 那儿 = chỗ của người đó.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Anna tìm quyển sách' },
    {
      t: 'listen',
      id: 'b10-nghe-3',
      title: 'Anna gọi điện cho Vương Minh',
      lines: [
        { who: '安娜', voice: 'zh-nu', text: '{王明|Wáng Míng}，{你|nǐ}{在|zài}{哪儿|nǎr}？', ro: 'Wáng Míng, nǐ zài nǎr?', vi: 'Vương Minh, bạn ở đâu đấy?' },
        { who: '王明', voice: 'zh-nam', text: '{我|wǒ}{在|zài}{教室|jiàoshì}，{我|wǒ}{和|hé}{大伟|Dàwěi}{学习|xuéxí}。', ro: 'Wǒ zài jiàoshì, wǒ hé Dàwěi xuéxí.', vi: 'Mình ở phòng học, mình với Đại Vĩ đang học.' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{的|de}{书|shū}{在|zài}{你们|nǐmen}{那儿|nàr}{吗|ma}？', ro: 'Wǒ de shū zài nǐmen nàr ma?', vi: 'Sách của mình có ở chỗ các bạn không?' },
        { who: '王明', voice: 'zh-nam', text: '{桌子|zhuōzi}{上|shang}{有|yǒu}{三|sān}{本|běn}{书|shū}，{都|dōu}{是|shì}{我们|wǒmen}{的|de}。', ro: 'Zhuōzi shang yǒu sān běn shū, dōu shì wǒmen de.', vi: 'Trên bàn có ba quyển, đều là của bọn mình.' },
        { who: '安娜', voice: 'zh-nu', text: '{椅子|yǐzi}{上|shang}{呢|ne}？', ro: 'Yǐzi shang ne?', vi: 'Còn trên ghế?' },
        { who: '王明', voice: 'zh-nam', text: '{在|zài}{这儿|zhèr}！{你|nǐ}{的|de}{书|shū}{在|zài}{椅子|yǐzi}{下边|xiàbian}。', ro: 'Zài zhèr! Nǐ de shū zài yǐzi xiàbian.', vi: 'Đây rồi! Sách của bạn ở dưới ghế.' },
        { who: '安娜', voice: 'zh-nu', text: '{谢谢|xièxie}！{我|wǒ}{两|liǎng}{点|diǎn}{半|bàn}{去|qù}{你们|nǐmen}{那儿|nàr}。', ro: 'Xièxie! Wǒ liǎng diǎn bàn qù nǐmen nàr.', vi: 'Cảm ơn! Hai rưỡi mình đến chỗ các bạn.' },
        { who: '王明', voice: 'zh-nam', text: '{好|hǎo}，{我们|wǒmen}{在|zài}{教室|jiàoshì}，{不|bú}{去|qù}{图书馆|túshūguǎn}。', ro: 'Hǎo, wǒmen zài jiàoshì, bú qù túshūguǎn.', vi: 'Được, bọn mình ở phòng học, không đi thư viện.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('王明在哪儿？', ['在图书馆', '在教室', '在宿舍'], 1, '我在教室. 图书馆 chỉ xuất hiện trong câu "không đi thư viện"; 宿舍 không được nhắc tới.'),
        m('桌子上的书是谁的？', ['王明和大伟的', '安娜的', '老师的'], 0, '三本书都是我们的: 我们 là Vương Minh và Đại Vĩ.'),
        m('安娜的书在哪儿？', ['椅子上', '桌子上', '椅子下边'], 2, '你的书在椅子下边. Anna hỏi 椅子上, nhưng câu trả lời là 下边.'),
        m('安娜几点去教室？', ['两点', '十点半', '两点半'], 2, '我两点半去你们那儿: 半 = rưỡi.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Đại Vĩ tả khu quanh trường' },
    {
      t: 'listen',
      id: 'b10-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Đại Vĩ tả đường cho em trai sắp sang chơi. Vẽ sơ đồ: trường ở giữa giấy.',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{的|de}{学校|xuéxiào}{很|hěn}{大|dà}。{学校|xuéxiào}{里|li}{有|yǒu}{教室|jiàoshì}、{图书馆|túshūguǎn}{和|hé}{商店|shāngdiàn}，{没有|méiyǒu}{医院|yīyuàn}。', ro: 'Wǒ de xuéxiào hěn dà. Xuéxiào li yǒu jiàoshì, túshūguǎn hé shāngdiàn, méiyǒu yīyuàn.', vi: 'Trường của tôi rất to. Trong trường có phòng học, thư viện và cửa hàng, không có bệnh viện.' },
        { who: '大伟', voice: 'zh-nam', text: '{学校|xuéxiào}{前边|qiánbian}{有|yǒu}{一|yí}{个|ge}{车站|chēzhàn}，{医院|yīyuàn}{在|zài}{车站|chēzhàn}{旁边|pángbiān}。', ro: 'Xuéxiào qiánbian yǒu yí ge chēzhàn, yīyuàn zài chēzhàn pángbiān.', vi: 'Phía trước trường có một bến xe, bệnh viện ở cạnh bến xe.' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{常常|chángcháng}{在|zài}{学校|xuéxiào}{前边|qiánbian}{的|de}{饭馆|fànguǎn}{吃饭|chīfàn}，{那儿|nàr}{的|de}{包子|bāozi}{很|hěn}{好吃|hǎochī}。', ro: 'Wǒ chángcháng zài xuéxiào qiánbian de fànguǎn chīfàn, nàr de bāozi hěn hǎochī.', vi: 'Tôi thường ăn ở quán trước trường, bánh bao ở đó ngon.' },
        { who: '大伟', voice: 'zh-nam', text: '{我|wǒ}{的|de}{宿舍|sùshè}{在|zài}{图书馆|túshūguǎn}{后边|hòubian}。{我|wǒ}{的|de}{房间|fángjiān}{在|zài}{左边|zuǒbian}，{王明|Wáng Míng}{的|de}{朋友|péngyou}{在|zài}{右边|yòubian}。', ro: 'Wǒ de sùshè zài túshūguǎn hòubian. Wǒ de fángjiān zài zuǒbian, Wáng Míng de péngyou zài yòubian.', vi: 'Ký túc xá của tôi ở sau thư viện. Phòng tôi ở bên trái, bạn của Vương Minh ở bên phải.' },
        { who: '大伟', voice: 'zh-nam', text: '{晚上|wǎnshang}{我|wǒ}{不|bú}{在|zài}{房间|fángjiān}{学习|xuéxí}，{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Wǎnshang wǒ bú zài fángjiān xuéxí, wǒ zài túshūguǎn xuéxí.', vi: 'Buổi tối tôi không học trong phòng, tôi học ở thư viện.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('学校里没有什么？', ['医院', '商店', '图书馆'], 0, '学校里有教室、图书馆和商店，没有医院.'),
        m('车站在哪儿？', ['学校后边', '学校前边', '学校里边'], 1, '学校前边有一个车站.'),
        m('大伟常常在哪儿吃饭？', ['饭馆', '宿舍', '教室'], 0, '我常常在学校前边的饭馆吃饭.'),
        m('大伟的宿舍在哪儿？', ['图书馆前边', '车站旁边', '图书馆后边'], 2, '我的宿舍在图书馆后边. 车站旁边 là chỗ của bệnh viện.'),
        m('晚上大伟在哪儿学习？', ['房间', '图书馆', '饭馆'], 1, '晚上我不在房间学习，我在图书馆学习: chữ 不 loại 房间.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b10-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 10 — hỏi đường, tả phòng, nói mình ở đâu',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về vị trí; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và tả căn phòng của mình trong 30 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **哪儿 nǎr / 那儿 nàr** · **这儿 zhèr** (cuộn lưỡi) · **桌子 zhuōzi** · **左边 zuǒbian** · **图书馆 túshūguǎn** · **洗手间 xǐshǒujiān**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 10.',
        'Cuối bài: trả lời 5 câu hỏi về **chỗ ở và đồ đạc thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b10-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{你|nǐ}{在|zài}{哪儿|nǎr}？', ipa: 'Nǐ zài nǎr?', vi: 'Bạn ở đâu? — nǎr xuống trầm, cuộn lưỡi' },
        { text: '{我|wǒ}{在|zài}{这儿|zhèr}。', ipa: 'Wǒ zài zhèr.', vi: 'Tôi ở đây. — zhèr rơi mạnh, cuộn lưỡi' },
        { text: '{他|tā}{不|bú}{在|zài}{家|jiā}。', ipa: 'Tā bú zài jiā.', vi: 'Anh ấy không ở nhà. — bú zài: 不 lên thanh 2' },
        { text: '{在|zài}{桌子|zhuōzi}{上|shang}。', ipa: 'Zài zhuōzi shang.', vi: 'Ở trên bàn. — zhuōzi shang: hai chữ sau đều nhẹ' },
        { text: '{洗手间|xǐshǒujiān}{在|zài}{哪儿|nǎr}？', ipa: 'Xǐshǒujiān zài nǎr?', vi: 'Nhà vệ sinh ở đâu? — xǐ shǒu đọc thành xí shǒu' },
        { text: '{图书馆|túshūguǎn}{在|zài}{左边|zuǒbian}。', ipa: 'Túshūguǎn zài zuǒbian.', vi: 'Thư viện ở bên trái. — túshūguǎn: 2–1–3' },
        { text: '{书包|shūbāo}{里|li}{有|yǒu}{什么|shénme}？', ipa: 'Shūbāo li yǒu shénme?', vi: 'Trong cặp có gì? — shūbāo li: li nhẹ' },
        { text: '{医院|yīyuàn}{在|zài}{车站|chēzhàn}{旁边|pángbiān}。', ipa: 'Yīyuàn zài chēzhàn pángbiān.', vi: 'Bệnh viện ở cạnh bến xe. — pángbiān' },
        { text: '{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ipa: 'Wǒ zài túshūguǎn xuéxí.', vi: 'Tôi học ở thư viện. — nơi chốn trước, động từ sau' },
        { text: '{你|nǐ}{来|lái}{我|wǒ}{这儿|zhèr}{吗|ma}？', ipa: 'Nǐ lái wǒ zhèr ma?', vi: 'Bạn đến chỗ tôi không?' },
        { text: '{桌子|zhuōzi}{上|shang}{有|yǒu}{一|yì}{本|běn}{书|shū}。', ipa: 'Zhuōzi shang yǒu yì běn shū.', vi: 'Trên bàn có một quyển sách. — yì běn' },
        { text: '{我|wǒ}{中午|zhōngwǔ}{在|zài}{学校|xuéxiào}{吃饭|chīfàn}，{不|bú}{在|zài}{家|jiā}{吃饭|chīfàn}。', ipa: 'Wǒ zhōngwǔ zài xuéxiào chīfàn, bú zài jiā chīfàn.', vi: 'Buổi trưa tôi ăn ở trường, không ăn ở nhà.' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu chỉ chỗ',
      items: [
        '**Âm -r**: đọc 哪儿 là **một** âm tiết, cong đầu lưỡi lên ở cuối. Đừng đọc rời thành "nả-ơ".',
        'Cong lưỡi khó quá thì đổi sang **哪里, 这里, 那里**. Hoàn toàn đúng, không bị trừ điểm.',
        '**zh – z**: 桌 **zhuō** uốn lưỡi, 左 **zuǒ** thẳng lưỡi, 在 **zài** thẳng lưỡi. Tập: 在桌子左边 zài zhuōzi zuǒbian.',
        '**上 và 里 sau danh từ đọc nhẹ, ngắn**: 床上 chuáng shang, 房间里 fángjiān li. Đọc rõ thanh khi chúng đi với 边: shàngbian, lǐbian.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói HSKK sơ cấp hay hỏi chỗ ở, nơi học, nơi làm việc của bạn và người nhà. Đọc mẫu đối đáp dưới đây. Câu trả lời nào cũng có **在 + nơi chốn**, nhiều câu có thêm động từ phía sau.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{家|jiā}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ jiā zài nǎr?', vi: 'Nhà em ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{家|jiā}{在|zài}{越南|Yuènán}{河内|Hénèi}。', ro: 'Wǒ jiā zài Yuènán Hénèi.', vi: 'Nhà em ở Hà Nội, Việt Nam ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{爸爸|bàba}{在|zài}{哪儿|nǎr}{工作|gōngzuò}？', ro: 'Nǐ bàba zài nǎr gōngzuò?', vi: 'Bố em làm việc ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{爸爸|bàba}{在|zài}{医院|yīyuàn}{工作|gōngzuò}，{他|tā}{是|shì}{医生|yīshēng}。', ro: 'Wǒ bàba zài yīyuàn gōngzuò, tā shì yīshēng.', vi: 'Bố em làm việc ở bệnh viện, bố em là bác sĩ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{的|de}{学校|xuéxiào}{里|li}{有|yǒu}{图书馆|túshūguǎn}{吗|ma}？', ro: 'Nǐ de xuéxiào li yǒu túshūguǎn ma?', vi: 'Trong trường em có thư viện không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{有|yǒu}，{图书馆|túshūguǎn}{在|zài}{教室|jiàoshì}{后边|hòubian}，{我|wǒ}{常常|chángcháng}{去|qù}{那儿|nàr}{学习|xuéxí}。', ro: 'Yǒu, túshūguǎn zài jiàoshì hòubian, wǒ chángcháng qù nàr xuéxí.', vi: 'Có ạ, thư viện ở sau khu phòng học, em thường đến đó học.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{的|de}{房间|fángjiān}{里|li}{有|yǒu}{什么|shénme}？', ro: 'Nǐ de fángjiān li yǒu shénme?', vi: 'Trong phòng em có gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{的|de}{房间|fángjiān}{里|li}{有|yǒu}{一|yì}{张|zhāng}{床|chuáng}、{一|yì}{张|zhāng}{桌子|zhuōzi}{和|hé}{很|hěn}{多|duō}{书|shū}。', ro: 'Wǒ de fángjiān li yǒu yì zhāng chuáng, yì zhāng zhuōzi hé hěn duō shū.', vi: 'Trong phòng em có một cái giường, một cái bàn và nhiều sách ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn?', vi: 'Buổi trưa em ăn ở đâu?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{中午|zhōngwǔ}{不|bú}{在|zài}{家|jiā}{吃饭|chīfàn}，{我|wǒ}{在|zài}{学校|xuéxiào}{旁边|pángbiān}{的|de}{饭馆|fànguǎn}{吃饭|chīfàn}。', ro: 'Wǒ zhōngwǔ bú zài jiā chīfàn, wǒ zài xuéxiào pángbiān de fànguǎn chīfàn.', vi: 'Buổi trưa em không ăn ở nhà, em ăn ở quán cạnh trường ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về vị trí',
      items: [
        'Trước khi nói, nhẩm khung **ai – lúc nào – ở đâu – làm gì**. Khung này chặn được lỗi để nơi chốn ở cuối câu.',
        'Tả phòng: đi **từ to đến nhỏ**. Trong phòng có gì trước, rồi trên bàn có gì, trong cặp có gì.',
        'Bí tên hướng thì dùng **旁边** (cạnh). Nó đúng trong nhiều trường hợp mà không cần nhớ trái phải.',
        'Kể nhiều món thì dùng dấu **、** và chỉ đặt **和** trước món cuối cùng.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **về nhà, phòng và trường thật của bạn**, rồi nghe lại để kiểm tra thứ tự từ. Sau đó thử tả phòng mình 30 giây: **trong phòng có gì → trên bàn có gì → cặp sách ở đâu → bạn thường học ở đâu**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{家|jiā}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ jiā zài nǎr?', vi: 'Nhà bạn ở đâu? → 我家在…。' },
        { en: '{你|nǐ}{的|de}{房间|fángjiān}{里|li}{有|yǒu}{什么|shénme}？', ro: 'Nǐ de fángjiān li yǒu shénme?', vi: 'Trong phòng bạn có gì? → 我的房间里有…。' },
        { en: '{你|nǐ}{的|de}{手机|shǒujī}{在|zài}{哪儿|nǎr}？', ro: 'Nǐ de shǒujī zài nǎr?', vi: 'Điện thoại của bạn ở đâu? → 我的手机在…。' },
        { en: '{你|nǐ}{在|zài}{哪儿|nǎr}{学习|xuéxí}？', ro: 'Nǐ zài nǎr xuéxí?', vi: 'Bạn học ở đâu? → 我在…学习。' },
        { en: '{你|nǐ}{中午|zhōngwǔ}{在|zài}{哪儿|nǎr}{吃饭|chīfàn}？', ro: 'Nǐ zhōngwǔ zài nǎr chīfàn?', vi: 'Buổi trưa bạn ăn ở đâu? → 我中午在…吃饭。' },
      ],
    },
    {
      t: 'speak',
      id: 'b10-noi-ghi-am',
      part: '1',
      questions: ['你家在哪儿？', '你的房间里有什么？', '你的手机在哪儿？', '你在哪儿学习？', '你中午在哪儿吃饭？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b10-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 10 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 10: hỏi và báo chỗ bằng 在, ghép đúng "vật làm mốc + hướng", chọn 有 hay 在, đặt nơi chốn trước động từ và đọc hiểu một đoạn tả khu nhà.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). 哪儿/哪里, 这儿/这里, 那儿/那里 đều được chấm đúng.',
        'Ô pinyin: gõ **có dấu** (nǎr) hoặc **dạng số** (nar3).',
        'Công thức cốt lõi: **S + (不) 在 + nơi chốn** · **N + 上/里/旁边** · **nơi chốn + 有/没有 + N** · **người + 这儿/那儿** · **S + 在 + nơi chốn + V**.',
        'Đạt ≥ 80% → làm bài **Kiểm tra chặng 2** ngay sau đây. Dưới 70% → ôn kỹ Ngữ pháp ④ (有 và 在) và ⑤ (nơi chốn trước động từ).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b10-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '在 + nơi chốn · N + 上/里/旁边 · 有/没有 · người + 那儿 · 在 + nơi + V',
      items: [
        { q: 'Nhà vệ sinh ở đâu?', answers: ['洗手间在哪儿？', '洗手间在哪里？', '请问，洗手间在哪儿？', '请问，洗手间在哪里？'], hint: '洗手间 · 在 · 哪儿' },
        { q: 'Tôi không ở nhà.', answers: ['我不在家。', '我不在家里。'], hint: '不在 · 家' },
        { q: 'Sách ở trên bàn.', answers: ['书在桌子上。', '书在桌子上边。', '书在桌子的上边。'], hint: '书 · 在 · 桌子上' },
        { q: 'Trên bàn có một quyển sách.', answers: ['桌子上有一本书。', '桌子上边有一本书。'], hint: '桌子上 · 有 · 一本书' },
        { q: 'Trong cặp không có điện thoại.', answers: ['书包里没有手机。', '书包里边没有手机。'], hint: '书包里 · 没有' },
        { q: 'Tôi học ở thư viện.', answers: ['我在图书馆学习。', '我在图书馆里学习。'], hint: '在图书馆 · 学习' },
        { q: 'Mẹ tôi làm việc ở trường.', answers: ['我妈妈在学校工作。', '我的妈妈在学校工作。', '妈妈在学校工作。'], hint: '在学校 · 工作' },
        { q: 'Bệnh viện ở cạnh bến xe.', answers: ['医院在车站旁边。', '医院在车站的旁边。'], hint: '医院 · 在 · 车站旁边' },
        { q: 'Tôi đến chỗ cô giáo.', answers: ['我去老师那儿。', '我去老师那里。', '我去李老师那儿。'], hint: '去 · 老师那儿' },
        { q: 'Ở đây có hiệu sách không?', answers: ['这儿有书店吗？', '这里有书店吗？'], hint: '这儿 · 有 · 书店 · 吗' },
        { q: 'Người bên trái là ai?', answers: ['左边的人是谁？', '左边的是谁？'], hint: '左边的 · 人 · 是谁' },
        { q: 'Buổi trưa chúng tôi ăn ở quán ăn.', answers: ['我们中午在饭馆吃饭。', '中午我们在饭馆吃饭。', '我们中午在饭馆吃午饭。', '中午我们在饭馆吃午饭。'], hint: '中午 · 在饭馆 · 吃饭' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b10-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '哪儿 nǎr / 那儿 nàr · 左 zuǒ / 右 yòu · 不在 bú zài',
      items: [
        { q: '哪儿 (ở đâu)', answers: py('nǎr', 'nar3', 'na3r'), hint: 'thanh 3 + r' },
        { q: '那儿 (đằng kia)', answers: py('nàr', 'nar4', 'na4r'), hint: 'thanh 4 + r' },
        { q: '左边 (bên trái)', answers: py('zuǒbian', 'zuo3bian', 'zuo3bian5', 'zuǒ bian', 'zuo3 bian', 'zuo3 bian5', 'zuǒbiān', 'zuo3bian1'), hint: '3 + nhẹ' },
        { q: '右边 (bên phải)', answers: py('yòubian', 'you4bian', 'you4bian5', 'yòu bian', 'you4 bian', 'you4 bian5', 'yòubiān', 'you4bian1'), hint: '4 + nhẹ' },
        { q: '桌子 (cái bàn)', answers: py('zhuōzi', 'zhuo1zi', 'zhuo1zi5', 'zhuō zi', 'zhuo1 zi', 'zhuo1 zi5'), hint: '1 + nhẹ, có uốn lưỡi' },
        { q: '房间 (căn phòng)', answers: py('fángjiān', 'fang2jian1', 'fáng jiān', 'fang2 jian1'), hint: '2 + 1' },
        { q: '医院 (bệnh viện)', answers: py('yīyuàn', 'yi1yuan4', 'yī yuàn', 'yi1 yuan4'), hint: '1 + 4' },
        { q: '不在 (không ở)', answers: py('bú zài', 'bu2 zai4', 'búzài', 'bu2zai4'), hint: '不 lên thanh 2 trước 在' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b10-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 桌子上（　）三个杯子。', ['在', '是', '有', '去'], 2, 'Chỗ + 有 + món đồ mới. 在 đứng sau món đã biết: 杯子在桌子上.'),
        m('Chọn từ đúng: 我的书包（　）椅子上。', ['有', '在', '没有', '的'], 1, '我的书包 là món đã biết, hỏi ở đâu → 在. 没有 phủ định 有, không dùng để báo chỗ.'),
        m('A: 他在哪儿？ B: 他在（　）儿。 Điền gì để thành "ở đằng kia"?', ['那', '哪', '什么', '谁'], 0, '那儿 nàr = đằng kia. 哪儿 là câu hỏi, không dùng để trả lời.'),
        m('"Phía sau thư viện" nói thế nào?', ['后边图书馆', '后图书馆边', '图书馆后边', '图书馆的后天'], 2, 'Vật làm mốc trước, hướng sau. 后天 là "ngày kia".'),
        m('Đang gọi điện, bạn muốn nói "Mình đến chỗ bạn".', ['我去你那儿。', '我去你这儿。', '我来你。', '我去你哪儿。'], 0, 'Người nghe ở xa người nói → 那儿. 你 không phải nơi chốn nên không đứng một mình sau 来; 哪儿 là "đâu".'),
        m('Câu nào **sai**?', ['我在宿舍学习。', '我晚上在宿舍学习。', '我不在宿舍学习。', '我学习在宿舍。'], 3, '学习 phải đứng sau 在 + nơi chốn.'),
        m('书在电脑和杯子中间。 Quyển sách ở đâu?', ['phía trên cái máy tính', 'giữa máy tính và cốc', 'bên trong cái cốc', 'phía sau máy tính'], 1, 'A 和 B 中间 = giữa A và B.'),
        m('Câu nào nghĩa là "Cửa hàng bên phải rất to"?', ['商店的右边很大。', '右边的商店很大。', '商店右边很大。', '右边很大的商店。'], 1, 'Vị trí + 的 + danh từ. 商店的右边 là "phía bên phải của cửa hàng"; câu cuối chỉ là một cụm, thiếu vị ngữ.'),
        m('Hỏi 图书馆里有洗手间吗？ Trong thư viện không có. Đáp:', ['不在。', '不是。', '不有。', '没有。'], 3, 'Câu hỏi 有…吗 phủ định bằng 没有. 不在 trả lời cho câu 在…吗; ~~不有~~ không có trong tiếng Trung.'),
        m('妈妈在家，爸爸在医院工作，我在学校。 Ai ở nhà?', ['mẹ', 'bố', 'tôi', 'không ai'], 0, '妈妈在家. Bố ở bệnh viện, tôi ở trường.'),
        m('Câu nào **không** cần sửa?', ['安娜在河内里。', '安娜河内在。', '安娜在河内。', '安娜是在河内里。'], 2, 'Tên thành phố không thêm 里; 在 đứng trước nơi chốn.'),
        m('Bạn muốn hỏi giá quyển sách nằm **trên bàn**:', ['书桌子上多少钱？', '桌子的书上多少钱？', '上桌子的书多少钱？', '桌子上的书多少钱？'], 3, 'Vị trí + 的 + 书, và trong vị trí thì 桌子 đứng trước 上.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b10-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Cặp của tôi ở dưới ghế.', chips: ['{我|wǒ}', '{的|de}', '{书包|shūbāo}', '{在|zài}', '{椅子|yǐzi}', '{下边|xiàbian}', '{有|yǒu}'], answer: ['{我|wǒ}', '{的|de}', '{书包|shūbāo}', '{在|zài}', '{椅子|yǐzi}', '{下边|xiàbian}'], ro: 'Wǒ de shūbāo zài yǐzi xiàbian.' },
        { vi: 'Trong phòng có một cái giường.', chips: ['{房间|fángjiān}', '{里|li}', '{有|yǒu}', '{一|yì}', '{张|zhāng}', '{床|chuáng}', '{在|zài}'], answer: ['{房间|fángjiān}', '{里|li}', '{有|yǒu}', '{一|yì}', '{张|zhāng}', '{床|chuáng}'], ro: 'Fángjiān li yǒu yì zhāng chuáng.' },
        { vi: 'Bạn làm việc ở đâu?', chips: ['{你|nǐ}', '{在|zài}', '{哪儿|nǎr}', '{工作|gōngzuò}', '{吗|ma}'], answer: ['{你|nǐ}', '{在|zài}', '{哪儿|nǎr}', '{工作|gōngzuò}'], ro: 'Nǐ zài nǎr gōngzuò?' },
        { vi: 'Phía trước trường có một bến xe.', chips: ['{学校|xuéxiào}', '{前边|qiánbian}', '{有|yǒu}', '{一|yí}', '{个|ge}', '{车站|chēzhàn}', '{在|zài}'], answer: ['{学校|xuéxiào}', '{前边|qiánbian}', '{有|yǒu}', '{一|yí}', '{个|ge}', '{车站|chēzhàn}'], ro: 'Xuéxiào qiánbian yǒu yí ge chēzhàn.' },
        { vi: 'Cô ấy không học ở phòng học.', chips: ['{她|tā}', '{不|bú}', '{在|zài}', '{教室|jiàoshì}', '{学习|xuéxí}', '{没有|méiyǒu}'], answer: ['{她|tā}', '{不|bú}', '{在|zài}', '{教室|jiàoshì}', '{学习|xuéxí}'], ro: 'Tā bú zài jiàoshì xuéxí.' },
        { vi: 'Áo trên giường là của ai?', chips: ['{床|chuáng}', '{上|shang}', '{的|de}', '{衣服|yīfu}', '{是|shì}', '{谁|shéi}', '{的|de}', '{吗|ma}'], answer: ['{床|chuáng}', '{上|shang}', '{的|de}', '{衣服|yīfu}', '{是|shì}', '{谁|shéi}', '{的|de}'], ro: 'Chuáng shang de yīfu shì shéi de?' },
        { vi: 'Bạn đến chỗ tôi ăn cơm không?', chips: ['{你|nǐ}', '{来|lái}', '{我|wǒ}', '{这儿|zhèr}', '{吃饭|chīfàn}', '{吗|ma}', '{在|zài}'], answer: ['{你|nǐ}', '{来|lái}', '{我|wǒ}', '{这儿|zhèr}', '{吃饭|chīfàn}', '{吗|ma}'], ro: 'Nǐ lái wǒ zhèr chīfàn ma?' },
        { vi: 'Chủ nhật bố tôi nghỉ ở nhà.', chips: ['{我|wǒ}', '{爸爸|bàba}', '{星期天|xīngqītiān}', '{在|zài}', '{家|jiā}', '{休息|xiūxi}', '{有|yǒu}'], answer: ['{我|wǒ}', '{爸爸|bàba}', '{星期天|xīngqītiān}', '{在|zài}', '{家|jiā}', '{休息|xiūxi}'], alt: [['{星期天|xīngqītiān}', '{我|wǒ}', '{爸爸|bàba}', '{在|zài}', '{家|jiā}', '{休息|xiūxi}']], ro: 'Wǒ bàba xīngqītiān zài jiā xiūxi.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b10-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'Nơi chốn trước động từ · N + 上/里 · 有 / 在 · người + 那儿 · 没有',
      items: [
        { q: '~~我吃饭在学校。~~ (Tôi ăn ở trường.)', answers: ['我在学校吃饭。'], hint: 'Nơi chốn trước động từ' },
        { q: '~~手机在上桌子。~~ (Điện thoại ở trên bàn.)', answers: ['手机在桌子上。', '手机在桌子上边。'], hint: 'Vật trước, hướng sau' },
        { q: '~~我的书有桌子上。~~ (Sách của tôi ở trên bàn.)', answers: ['我的书在桌子上。', '我的书在桌子上边。'], hint: 'Món đã biết thì dùng gì?' },
        { q: '~~书包里不有水。~~ (Trong cặp không có nước.)', answers: ['书包里没有水。', '书包里边没有水。'], hint: 'Phủ định của 有' },
        { q: '~~我去安娜。~~ (Tôi đến chỗ Anna.)', answers: ['我去安娜那儿。', '我去安娜那里。'], hint: 'Người cần thêm gì để thành nơi chốn?' },
        { q: '~~你在哪儿吗？~~ (Bạn ở đâu?)', answers: ['你在哪儿？', '你在哪里？'], hint: 'Đã có 哪儿 thì bỏ 吗' },
        { q: '~~他在学校晚上学习。~~ (Buổi tối anh ấy học ở trường.)', answers: ['他晚上在学校学习。', '晚上他在学校学习。'], hint: 'Thời gian trước, nơi chốn sau' },
        { q: '~~钱在书包。~~ (Tiền ở trong cặp.)', answers: ['钱在书包里。', '钱在书包里边。'], hint: 'Đồ vật cần thêm một chữ' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Phòng của Lan và Anna',
      intro: 'Lan viết thư tả phòng ký túc xá cho mẹ. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{妈妈|māma}，{您|nín}{好|hǎo}！{我|wǒ}{的|de}{宿舍|sùshè}{在|zài}{学校|xuéxiào}{里|li}，{在|zài}{图书馆|túshūguǎn}{后边|hòubian}。{我|wǒ}{和|hé}{安娜|Ānnà}{在|zài}{一|yí}{个|ge}{房间|fángjiān}。{我们|wǒmen}{的|de}{房间|fángjiān}{不|bú}{大|dà}，{很|hěn}{好看|hǎokàn}。' },
        { label: 'B', text: '{房间|fángjiān}{里|li}{有|yǒu}{两|liǎng}{张|zhāng}{床|chuáng}、{一|yì}{张|zhāng}{桌子|zhuōzi}{和|hé}{两|liǎng}{把|bǎ}{椅子|yǐzi}。{左边|zuǒbian}{的|de}{床|chuáng}{是|shì}{我|wǒ}{的|de}，{右边|yòubian}{的|de}{床|chuáng}{是|shì}{安娜|Ānnà}{的|de}。{桌子|zhuōzi}{在|zài}{中间|zhōngjiān}，{桌子|zhuōzi}{上|shang}{有|yǒu}{我|wǒ}{的|de}{电脑|diànnǎo}{和|hé}{安娜|Ānnà}{的|de}{书|shū}。{房间|fángjiān}{里|li}{没有|méiyǒu}{洗手间|xǐshǒujiān}，{洗手间|xǐshǒujiān}{在|zài}{外边|wàibian}。' },
        { label: 'C', text: '{我|wǒ}{早上|zǎoshang}{在|zài}{宿舍|sùshè}{吃|chī}{早饭|zǎofàn}，{中午|zhōngwǔ}{在|zài}{学校|xuéxiào}{前边|qiánbian}{的|de}{饭馆|fànguǎn}{吃饭|chīfàn}。{晚上|wǎnshang}{我|wǒ}{不|bú}{在|zài}{房间|fángjiān}{学习|xuéxí}，{我|wǒ}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。{妈妈|māma}，{您|nín}{想|xiǎng}{来|lái}{我|wǒ}{这儿|zhèr}{吗|ma}？{我|wǒ}{很|hěn}{想|xiǎng}{您|nín}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('兰兰的宿舍在哪儿？', ['学校外边', '图书馆前边', '图书馆后边'], 2, 'Đoạn A: 我的宿舍在学校里，在图书馆后边.'),
        m('左边的床是谁的？', ['兰兰的', '安娜的', '老师的'], 0, 'Đoạn B: 左边的床是我的 (我 là Lan); giường bên phải là của Anna.'),
        m('房间里没有什么？', ['椅子', '洗手间', '电脑'], 1, 'Đoạn B: 房间里没有洗手间，洗手间在外边. Ghế có hai cái, máy tính ở trên bàn.'),
        m('兰兰晚上在哪儿学习？', ['图书馆', '房间', '饭馆'], 0, 'Đoạn C: 晚上我不在房间学习，我在图书馆学习.'),
        m('Câu nào **đúng** với bài đọc?', ['Phòng của Lan rất to.', 'Buổi trưa Lan ăn ở ký túc xá.', 'Cái bàn ở giữa phòng.'], 2, 'Đoạn B: 桌子在中间. Đoạn A nói 房间不大; đoạn C nói buổi trưa ăn ở quán trước trường.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 10',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 10', 'Làm bài **Kiểm tra chặng 2** (40 câu, Bài 6–10) ngay sau đây. Gọi 📞 CuongMini tả phòng của bạn trong 30 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "So từng cặp" (有 và 在) và bảng "Thêm 里 hay không?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ④ (有 / 在) và ⑤ (nơi chốn trước động từ), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

/* ══════════════════════════ 8. KIỂM TRA ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b10-kiem-tra',
  kind: 'review',
  title: 'Kiểm tra chặng 2 — 40 câu kiểu đề HSK 1 (Bài 6–10)',
  goal: 'Tự đo mức nắm vững Bài 6–10 bằng một đề 40 câu theo khuôn HSK 1 (听力 + 阅读), biết mình đạt bao nhiêu điểm và phải ôn lại bài nào trước khi sang chặng 3.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Đề có **40 câu**: **听力 Nghe 20 câu** (phần 1–4) + **阅读 Đọc 20 câu** (phần 5–8). Mỗi câu **5 điểm**, tổng **200 điểm**.',
        'Phủ toàn bộ chặng 2: **Bài 6** ngày tháng, thứ · **Bài 7** giờ giấc, một ngày · **Bài 8** mua sắm, giá tiền · **Bài 9** ăn uống, 想, 还是, 都 · **Bài 10** vị trí, 在, 有.',
        'Làm như thi thật: **tắt pinyin** (nút trên trang), mỗi bài nghe **chỉ nghe 2 lần**, không mở lời thoại cho tới khi chọn xong. Thời gian gợi ý: Nghe ~20 phút, Đọc ~20 phút.',
        'Làm xong: cộng điểm, rồi xem bảng **"Sai câu nào — ôn bài nào"** ở cuối để biết chỗ hổng.',
      ],
    },
    {
      t: 'table',
      caption: 'Cấu trúc đề (mô phỏng HSK 1 — tranh trong đề thật được thay bằng mô tả chữ)',
      head: ['Phần', 'Kỹ năng', 'Dạng câu hỏi', 'Câu'],
      rows: [
        ['1', '听力 Nghe', 'Nghe từ/cụm từ — đúng (√) hay sai (×) so với tranh', '1–5'],
        ['2', '听力 Nghe', 'Nghe một câu — chọn tranh A / B / C', '6–10'],
        ['3', '听力 Nghe', 'Nghe hội thoại hai câu — chọn đáp án đúng', '11–15'],
        ['4', '听力 Nghe', 'Nghe một đoạn + câu hỏi — chọn 1 trong 3', '16–20'],
        ['5', '阅读 Đọc', 'Từ + tranh — đúng (√) hay sai (×)', '21–25'],
        ['6', '阅读 Đọc', 'Pinyin & thanh điệu (phần riêng của khoá)', '26–30'],
        ['7', '阅读 Đọc', 'Ghép câu hỏi với câu trả lời phù hợp', '31–35'],
        ['8', '阅读 Đọc', 'Chọn từ điền vào chỗ trống', '36–40'],
      ],
    },
    { t: 'h', text: '一、听力 — Phần 1 (câu 1–5): Đúng hay sai?' },
    {
      t: 'listen',
      id: 'b10-kt-nghe-1',
      title: 'Phần 1 — năm từ/cụm từ',
      note: 'Mỗi câu đọc HAI lần. Xem mô tả "tranh" trong câu hỏi, nghe, rồi chọn √ (khớp) hoặc × (không khớp).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{喝|hē}{水|shuǐ}', ro: 'hē shuǐ', vi: 'uống nước' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{两|liǎng}{块|kuài}{五|wǔ}', ro: 'liǎng kuài wǔ', vi: '2,5 tệ' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{睡觉|shuìjiào}', ro: 'shuìjiào', vi: 'ngủ' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{桌子|zhuōzi}{上|shang}', ro: 'zhuōzi shang', vi: 'trên bàn' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{星期天|xīngqītiān}', ro: 'xīngqītiān', vi: 'Chủ nhật' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-q1',
      title: 'Phần 1 — chọn √ hoặc ×',
      items: [
        m('Câu 1 — Tranh: một cậu bé cầm cốc nước uống.', ['√ Đúng', '× Sai'], 0, '喝水 = uống nước → khớp. (Bài 9)'),
        m('Câu 2 — Tranh: nhãn giá ¥25.', ['√ Đúng', '× Sai'], 1, '两块五 = 2,5 tệ. 25 tệ là 二十五块: chữ 块 đứng ở cuối. (Bài 8)'),
        m('Câu 3 — Tranh: một người đang ngủ trên giường.', ['√ Đúng', '× Sai'], 0, '睡觉 = ngủ → khớp. (Bài 7)'),
        m('Câu 4 — Tranh: quả bóng lăn dưới gầm bàn.', ['√ Đúng', '× Sai'], 1, '桌子上 = trên bàn; dưới bàn là 桌子下边. (Bài 10)'),
        m('Câu 5 — Tranh: tờ lịch khoanh Chủ nhật.', ['√ Đúng', '× Sai'], 0, '星期天 = Chủ nhật → khớp. (Bài 6)'),
      ],
    },
    { t: 'h', text: 'Phần 2 (câu 6–10): Nghe câu — chọn tranh' },
    {
      t: 'listen',
      id: 'b10-kt-nghe-2',
      title: 'Phần 2 — năm câu',
      note: 'Mỗi câu đọc HAI lần. Chọn "tranh" (A, B, C) khớp với câu nghe được.',
      lines: [
        { who: 'Câu 6', voice: 'zh-nu', text: '{现在|xiànzài}{差|chà}{十|shí}{分|fēn}{八|bā}{点|diǎn}。', ro: 'Xiànzài chà shí fēn bā diǎn.', vi: 'Bây giờ là tám giờ kém mười.' },
        { who: 'Câu 7', voice: 'zh-nam', text: '{我|wǒ}{要|yào}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Wǒ yào yì wǎn miàntiáor.', vi: 'Tôi lấy một bát mì.' },
        { who: 'Câu 8', voice: 'zh-nu', text: '{安娜|Ānnà}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。', ro: 'Ānnà mǎi yí jiàn yīfu.', vi: 'Anna mua một cái áo.' },
        { who: 'Câu 9', voice: 'zh-nam', text: '{我|wǒ}{的|de}{书包|shūbāo}{在|zài}{椅子|yǐzi}{上|shang}。', ro: 'Wǒ de shūbāo zài yǐzi shang.', vi: 'Cặp của tôi ở trên ghế.' },
        { who: 'Câu 10', voice: 'zh-nu', text: '{今天|jīntiān}{是|shì}{十月|shíyuè}{五|wǔ}{号|hào}。', ro: 'Jīntiān shì shíyuè wǔ hào.', vi: 'Hôm nay là ngày 5 tháng 10.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-q2',
      title: 'Phần 2 — chọn tranh A / B / C',
      items: [
        m('Câu 6:', ['A. Đồng hồ chỉ 8:10', 'B. Đồng hồ chỉ 10:08', 'C. Đồng hồ chỉ 7:50'], 2, '差十分八点 = thiếu 10 phút nữa là 8 giờ → 7:50. 8:10 là 八点十分. (Bài 7)'),
        m('Câu 7:', ['A. Một bát mì', 'B. Một cốc trà', 'C. Một đĩa bánh bao'], 0, '一碗面条儿 = một bát mì. Trà là 一杯茶, bánh bao là 包子. (Bài 9)'),
        m('Câu 8:', ['A. Cô gái trả tiền mua sách', 'B. Cô gái trả tiền mua áo', 'C. Cô gái chọn hoa quả'], 1, '一件衣服: lượng từ 件 và 衣服 (áo). Sách là 本/书, hoa quả là 水果. (Bài 8)'),
        m('Câu 9:', ['A. Cái cặp nằm dưới ghế', 'B. Cái cặp nằm trên bàn', 'C. Cái cặp nằm trên ghế'], 2, '椅子上 = trên ghế. Dưới ghế là 椅子下边, trên bàn là 桌子上. (Bài 10)'),
        m('Câu 10:', ['A. Tờ lịch ngày 10 tháng 5', 'B. Tờ lịch ngày 5 tháng 10', 'C. Tờ lịch ngày 15 tháng 10'], 1, '十月五号: tháng nói trước, ngày nói sau → 5/10. (Bài 6)'),
      ],
    },
    { t: 'h', text: 'Phần 3 (câu 11–15): Nghe hội thoại' },
    {
      t: 'listen',
      id: 'b10-kt-nghe-3',
      title: 'Phần 3 — năm đoạn hội thoại ngắn',
      note: 'Mỗi đoạn đọc HAI lần: một người hỏi, một người đáp.',
      lines: [
        { who: 'Câu 11 — Nam', voice: 'zh-nam', text: '{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Zhè běn shū duōshao qián?', vi: 'Quyển sách này bao nhiêu tiền?' },
        { who: 'Câu 11 — Nữ', voice: 'zh-nu', text: '{这|zhè}{本|běn}{二十八|èrshíbā}{块|kuài}，{那|nà}{本|běn}{十八|shíbā}{块|kuài}。', ro: 'Zhè běn èrshíbā kuài, nà běn shíbā kuài.', vi: 'Quyển này 28 tệ, quyển kia 18 tệ.' },
        { who: 'Câu 12 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{想|xiǎng}{喝|hē}{茶|chá}{还是|háishi}{喝|hē}{牛奶|niúnǎi}？', ro: 'Nǐ xiǎng hē chá háishi hē niúnǎi?', vi: 'Bạn muốn uống trà hay uống sữa?' },
        { who: 'Câu 12 — Nam', voice: 'zh-nam', text: '{我|wǒ}{想|xiǎng}{喝|hē}{牛奶|niúnǎi}。', ro: 'Wǒ xiǎng hē niúnǎi.', vi: 'Tôi muốn uống sữa.' },
        { who: 'Câu 13 — Nam', voice: 'zh-nam', text: '{你|nǐ}{几|jǐ}{点|diǎn}{下课|xiàkè}？', ro: 'Nǐ jǐ diǎn xiàkè?', vi: 'Mấy giờ bạn tan học?' },
        { who: 'Câu 13 — Nữ', voice: 'zh-nu', text: '{我|wǒ}{十一|shíyī}{点|diǎn}{半|bàn}{下课|xiàkè}，{十二|shí\'èr}{点|diǎn}{吃饭|chīfàn}。', ro: "Wǒ shíyī diǎn bàn xiàkè, shí'èr diǎn chīfàn.", vi: 'Mười một rưỡi tôi tan học, mười hai giờ ăn cơm.' },
        { who: 'Câu 14 — Nữ', voice: 'zh-nu', text: '{大伟|Dàwěi}{在|zài}{教室|jiàoshì}{里|li}{吗|ma}？', ro: 'Dàwěi zài jiàoshì li ma?', vi: 'Đại Vĩ có trong phòng học không?' },
        { who: 'Câu 14 — Nam', voice: 'zh-nam', text: '{不|bú}{在|zài}，{他|tā}{在|zài}{图书馆|túshūguǎn}{学习|xuéxí}。', ro: 'Bú zài, tā zài túshūguǎn xuéxí.', vi: 'Không, cậu ấy học ở thư viện.' },
        { who: 'Câu 15 — Nam', voice: 'zh-nam', text: '{你|nǐ}{的|de}{生日|shēngrì}{是|shì}{几|jǐ}{月|yuè}{几|jǐ}{号|hào}？', ro: 'Nǐ de shēngrì shì jǐ yuè jǐ hào?', vi: 'Sinh nhật bạn là ngày mấy tháng mấy?' },
        { who: 'Câu 15 — Nữ', voice: 'zh-nu', text: '{九月|jiǔyuè}{十二|shí\'èr}{号|hào}，{是|shì}{明天|míngtiān}。', ro: "Jiǔyuè shí'èr hào, shì míngtiān.", vi: 'Ngày 12 tháng 9, là ngày mai.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-q3',
      title: 'Phần 3 — chọn đáp án',
      items: [
        m('Câu 11: Quyển sách người nam hỏi giá bao nhiêu?', ['18 tệ', '28 tệ', '38 tệ'], 1, '这本二十八块; 18 tệ là giá 那本 (quyển kia). (Bài 8)'),
        m('Câu 12: Người nam muốn uống gì?', ['茶', '牛奶', '水'], 1, 'Đáp án nằm ở câu trả lời: 我想喝牛奶. 茶 chỉ có trong câu hỏi. (Bài 9)'),
        m('Câu 13: Người nữ tan học lúc mấy giờ?', ['11:30', '12:00', '10:30'], 0, '十一点半下课; 十二点 là giờ ăn cơm. (Bài 7)'),
        m('Câu 14: Đại Vĩ đang ở đâu?', ['教室', '宿舍', '图书馆'], 2, '不在（教室），他在图书馆学习. (Bài 10)'),
        m('Câu 15: Hôm nay là ngày mấy?', ['12/9', '13/9', '11/9'], 2, 'Sinh nhật 12/9 là 明天 (ngày mai) → hôm nay là 11/9. (Bài 6)'),
      ],
    },
    { t: 'h', text: 'Phần 4 (câu 16–20): Nghe đoạn — trả lời câu hỏi' },
    {
      t: 'listen',
      id: 'b10-kt-nghe-4',
      title: 'Phần 4 — năm đoạn ngắn',
      note: 'Mỗi đoạn đọc HAI lần, sau đó là câu hỏi bắt đầu bằng 问 wèn (= hỏi). Chọn 1 trong 3 đáp án.',
      lines: [
        { who: 'Câu 16', voice: 'zh-nam', text: '{今天|jīntiān}{星期五|xīngqīwǔ}，{我|wǒ}{上课|shàngkè}。{明天|míngtiān}{我|wǒ}{不|bú}{上课|shàngkè}，{我|wǒ}{在|zài}{家|jiā}{休息|xiūxi}。{问|wèn}：{他|tā}{星期几|xīngqījǐ}{在|zài}{家|jiā}{休息|xiūxi}？', ro: 'Jīntiān xīngqīwǔ, wǒ shàngkè. Míngtiān wǒ bú shàngkè, wǒ zài jiā xiūxi. Wèn: Tā xīngqījǐ zài jiā xiūxi?', vi: 'Hôm nay thứ Sáu, tôi lên lớp. Ngày mai tôi không lên lớp, tôi nghỉ ở nhà. Hỏi: Anh ấy nghỉ ở nhà vào thứ mấy?' },
        { who: 'Câu 17', voice: 'zh-nu', text: '{我|wǒ}{早上|zǎoshang}{六|liù}{点|diǎn}{半|bàn}{起床|qǐchuáng}，{七|qī}{点|diǎn}{吃|chī}{早饭|zǎofàn}，{八|bā}{点|diǎn}{上课|shàngkè}。{问|wèn}：{她|tā}{几|jǐ}{点|diǎn}{吃|chī}{早饭|zǎofàn}？', ro: 'Wǒ zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn, bā diǎn shàngkè. Wèn: Tā jǐ diǎn chī zǎofàn?', vi: 'Sáng tôi sáu rưỡi dậy, bảy giờ ăn sáng, tám giờ vào học. Hỏi: Cô ấy ăn sáng lúc mấy giờ?' },
        { who: 'Câu 18', voice: 'zh-nam', text: '{苹果|píngguǒ}{六|liù}{块|kuài}{一|yì}{斤|jīn}，{我|wǒ}{买|mǎi}{两|liǎng}{斤|jīn}，{给|gěi}{老板|lǎobǎn}{二十|èrshí}{块|kuài}。{问|wèn}：{老板|lǎobǎn}{找|zhǎo}{他|tā}{多少钱|duōshao qián}？', ro: 'Píngguǒ liù kuài yì jīn, wǒ mǎi liǎng jīn, gěi lǎobǎn èrshí kuài. Wèn: Lǎobǎn zhǎo tā duōshao qián?', vi: 'Táo 6 tệ một cân, tôi mua hai cân, đưa bà chủ 20 tệ. Hỏi: Bà chủ thối lại anh ấy bao nhiêu?' },
        { who: 'Câu 19', voice: 'zh-nu', text: '{我|wǒ}{和|hé}{我|wǒ}{妹妹|mèimei}{都|dōu}{不|bù}{吃|chī}{肉|ròu}。{我|wǒ}{想|xiǎng}{吃|chī}{鸡蛋|jīdàn}，{她|tā}{想|xiǎng}{吃|chī}{菜|cài}{包子|bāozi}。{问|wèn}：{她|tā}{妹妹|mèimei}{想|xiǎng}{吃|chī}{什么|shénme}？', ro: 'Wǒ hé wǒ mèimei dōu bù chī ròu. Wǒ xiǎng chī jīdàn, tā xiǎng chī cài bāozi. Wèn: Tā mèimei xiǎng chī shénme?', vi: 'Tôi và em gái tôi đều không ăn thịt. Tôi muốn ăn trứng, em ấy muốn ăn bánh bao rau. Hỏi: Em gái cô ấy muốn ăn gì?' },
        { who: 'Câu 20', voice: 'zh-nam', text: '{学校|xuéxiào}{前边|qiánbian}{有|yǒu}{一|yí}{个|ge}{书店|shūdiàn}，{书店|shūdiàn}{的|de}{左边|zuǒbian}{是|shì}{医院|yīyuàn}，{右边|yòubian}{是|shì}{饭馆|fànguǎn}。{问|wèn}：{医院|yīyuàn}{在|zài}{哪儿|nǎr}？', ro: 'Xuéxiào qiánbian yǒu yí ge shūdiàn, shūdiàn de zuǒbian shì yīyuàn, yòubian shì fànguǎn. Wèn: Yīyuàn zài nǎr?', vi: 'Phía trước trường có một hiệu sách, bên trái hiệu sách là bệnh viện, bên phải là quán ăn. Hỏi: Bệnh viện ở đâu?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b10-kt-q4',
      title: 'Phần 4 — chọn đáp án',
      items: [
        m('Câu 16: 他星期几在家休息？', ['星期六', '星期五', '星期天'], 0, '今天星期五, 明天 (thứ Bảy) 不上课，在家休息. (Bài 6)'),
        m('Câu 17: 她几点吃早饭？', ['六点半', '七点', '八点'], 1, '七点吃早饭; 六点半 là giờ dậy, 八点 là giờ vào học. (Bài 7)'),
        m('Câu 18: 老板找他多少钱？', ['八块', '十二块', '六块'], 0, 'Hai cân hết 12 tệ (6 × 2), đưa 20 → thối 8. 十二块 là tiền táo, 六块 là giá một 斤. (Bài 8)'),
        m('Câu 19: 她妹妹想吃什么？', ['鸡蛋', '肉包子', '菜包子'], 2, '她想吃菜包子; 鸡蛋 là món người nói muốn ăn; cả hai đều không ăn 肉. (Bài 9)'),
        m('Câu 20: 医院在哪儿？', ['书店右边', '书店左边', '学校里边'], 1, '书店的左边是医院; bên phải là quán ăn. (Bài 10)'),
      ],
    },
    { t: 'h', text: '二、阅读 — Phần 5 (câu 21–25): Từ và tranh — đúng hay sai?' },
    {
      t: 'mcq',
      id: 'b10-kt-q5',
      title: 'Phần 5 — chọn √ hoặc ×',
      items: [
        m('Câu 21 — Từ: **医院** · Tranh: toà nhà có chữ thập đỏ, xe cứu thương đỗ trước cửa.', ['√ Đúng', '× Sai'], 0, '医院 = bệnh viện. (Bài 10)'),
        m('Câu 22 — Từ: **米饭** · Tranh: một ổ bánh mì.', ['√ Đúng', '× Sai'], 1, '米饭 = cơm; bánh mì là 面包. (Bài 9)'),
        m('Câu 23 — Từ: **买** · Tranh: bà chủ đứng sau quầy, bán hoa quả cho khách.', ['√ Đúng', '× Sai'], 1, '买 = mua. Bà chủ bán hàng là 卖 (có 十 trên đầu). (Bài 8)'),
        m('Câu 24 — Từ: **起床** · Tranh: một cô gái vươn vai, ngồi dậy khỏi giường, đồng hồ 6:30.', ['√ Đúng', '× Sai'], 0, '起床 = ngủ dậy. (Bài 7)'),
        m('Câu 25 — Từ: **昨天** · Tranh: lịch khoanh ngày 15, dưới ghi "hôm nay: 14".', ['√ Đúng', '× Sai'], 1, '昨天 = hôm qua (13). Ngày 15 so với hôm nay 14 là 明天. (Bài 6)'),
      ],
    },
    { t: 'h', text: 'Phần 6 (câu 26–30): Pinyin và thanh điệu' },
    {
      t: 'mcq',
      id: 'b10-kt-q6',
      title: 'Phần 6 — chọn đáp án đúng',
      items: [
        m('Câu 26 — 不要 đọc là:', ['bù yào', 'bǔ yào', 'bú yào', 'bù yāo'], 2, '不 trước thanh 4 → bú; 要 thanh 4. (Bài 8)'),
        m('Câu 27 — 一杯 đọc là:', ['yì bēi', 'yí bēi', 'yī bēi', 'yì bèi'], 0, '一 trước thanh 1 → yì; 杯 thanh 1. (Bài 9)'),
        m('Câu 28 — Chữ nào đọc là **kě**?', ['喝', '茶', '菜', '渴'], 3, '渴 kě = khát (bộ 氵). 喝 hē, 茶 chá, 菜 cài. (Bài 9)'),
        m('Câu 29 — 现在 viết pinyin đúng là:', ['xiànzhài', 'xiànzài', 'shiànzài', 'xiǎnzài'], 1, 'xiàn (thanh 4) + zài (z thẳng lưỡi, không phải zh). (Bài 7)'),
        m('Câu 30 — 哪儿 (ở đâu) đọc là:', ['nàr', 'nǎr', 'nár', 'lǎr'], 1, '哪儿 thanh 3 là câu hỏi; nàr là 那儿 (đằng kia). (Bài 10)'),
      ],
    },
    { t: 'h', text: 'Phần 7 (câu 31–35): Câu hỏi — câu trả lời' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây, mỗi câu chọn **câu trả lời phù hợp nhất** (trong đề thật: nối cột trái với cột phải A–F).',
    },
    {
      t: 'mcq',
      id: 'b10-kt-q7',
      title: 'Phần 7 — chọn câu trả lời',
      items: [
        m('Câu 31 — 今天星期几？', ['三号。', '三点。', '三个星期。', '星期三。'], 3, '星期几 hỏi thứ → 星期三 (thứ Tư). 三号 là ngày mồng 3, 三点 là 3 giờ, 三个星期 là ba tuần. (Bài 6)'),
        m('Câu 32 — 苹果多少钱一斤？', ['五块五。', '五点半。', '两斤。', '很好吃。'], 0, 'Hỏi giá → số + 块. 五点半 là giờ, 两斤 là cân nặng, 很好吃 là khen ngon. (Bài 8)'),
        m('Câu 33 — 你想吃米饭还是面条儿？', ['是，谢谢。', '我不是面条儿。', '我想吃面条儿。', '米饭很便宜。'], 2, 'Câu hỏi chọn thì nói lại món đã chọn. 是 không cho biết chọn gì; hai câu sau không trả lời câu hỏi. (Bài 9)'),
        m('Câu 34 — 你在哪儿工作？', ['我工作八个小时。', '我明天工作。', '我不想工作。', '我在医院工作。'], 3, 'Hỏi nơi làm việc → 在 + nơi chốn + 工作. Ba câu kia nói về thời lượng, thời điểm, mong muốn. (Bài 10)'),
        m('Câu 35 — 你什么时候去北京？', ['在车站。', '两个人。', '下午两点。', '三十块。'], 2, '什么时候 hỏi lúc nào → thời gian. 在车站 là nơi chốn, 两个人 là số người, 三十块 là giá. (Bài 7)'),
      ],
    },
    { t: 'h', text: 'Phần 8 (câu 36–40): Chọn từ điền vào chỗ trống' },
    {
      t: 'mcq',
      id: 'b10-kt-q8',
      title: 'Phần 8 — chọn từ đúng cho （　）',
      items: [
        m('Câu 36 — 我要两（　）书。', ['件', '本', '杯', '碗'], 1, 'Sách đi với 本. 件 cho áo, 杯 cho đồ uống, 碗 cho cơm, mì. (Bài 8)'),
        m('Câu 37 — 桌子上（　）一个杯子。', ['有', '在', '是', '都'], 0, 'Chỗ + 有 + món đồ mới. 在 đứng sau món đã biết: 杯子在桌子上. (Bài 10)'),
        m('Câu 38 — 我们（　）是学生。(đều)', ['也', '还', '都', '很'], 2, '都 = đều. 也 = cũng, 还 = còn, 很 không đứng trước 是. (Bài 9)'),
        m('Câu 39 — 我晚上十一点（　）。', ['睡觉', '起床', '上午', '小时'], 0, '11 giờ đêm → 睡觉 (đi ngủ). 起床 là dậy; 上午 và 小时 không phải động từ. (Bài 7)'),
        m('Câu 40 — （　）是星期一，今天是星期二。', ['明天', '后天', '现在', '昨天'], 3, 'Hôm nay thứ Ba (星期二) nên hôm qua là thứ Hai (星期一). 明天, 后天 là các ngày sau. (Bài 6)'),
      ],
    },
    { t: 'h', text: 'Chấm điểm và kết luận' },
    {
      t: 'table',
      caption: 'Thang điểm — mỗi câu 5 điểm (Nghe 100 + Đọc 100 = 200)',
      head: ['Số câu đúng', 'Điểm', 'Mức', 'Làm gì tiếp'],
      rows: [
        ['36–40', '180–200', '⭐ Xuất sắc', 'Sang chặng 3 (Bài 11). Thử nói lại toàn bộ phần Nói Bài 6–10 với 📞 CuongMini cho nhuyễn.'],
        ['28–35', '140–175', '✅ Đạt (≥ 70%)', 'Sang chặng 3. Trước đó xem bảng dưới: bài nào sai ≥ 2 câu thì làm lại phần Bài tập của bài đó.'],
        ['24–27', '120–135', '⚠️ Qua mốc 120 nhưng dưới chuẩn khoá', 'Ôn lại các bài sai ≥ 2 câu (bảng dưới), rồi làm lại đề này.'],
        ['0–23', '0–115', '❌ Chưa đạt (< 60%)', 'Học lại theo bảng dưới, bắt đầu từ bài có nhiều câu sai nhất. Sai nhiều ở phần Nghe thì nghe lại Bài nghe 1–2 của từng bài trước.'],
      ],
    },
    {
      t: 'table',
      caption: 'Sai câu nào — ôn bài nào (dưới 70% ôn lại theo bảng này)',
      head: ['Bài', 'Nội dung', 'Các câu kiểm tra bài đó', 'Sai ≥ 2 câu → ôn lại'],
      rows: [
        ['Bài 6', 'Ngày, tháng, thứ; hôm qua – hôm nay – ngày mai', '5, 10, 15, 16, 25, 31, 40', 'Ngữ pháp ngày tháng (tháng trước, ngày sau) + bảng thứ trong tuần'],
        ['Bài 7', 'Giờ, 半, 差; việc trong ngày', '3, 6, 13, 17, 24, 29, 35, 39', 'Ngữ pháp nói giờ và 差 + từ vựng nhóm việc trong ngày'],
        ['Bài 8', '这 / 那, lượng từ, giá 块 / 毛, 要', '2, 8, 11, 18, 23, 26, 32, 36', 'Ngữ pháp ② (这本书) và ④ (đọc giá)'],
        ['Bài 9', '想, 还是 / 或者, 杯 / 碗, 都', '1, 7, 12, 19, 22, 27, 28, 33, 38', 'Ngữ pháp ① (想 / 要), ② (还是) + cặp 喝 / 渴'],
        ['Bài 10', '在, N + 上 / 里, 有 / 在, 在 + nơi + động từ', '4, 9, 14, 20, 21, 30, 34, 37', 'Ngữ pháp ③ (thứ tự mốc – hướng), ④ (有 / 在), ⑤'],
      ],
    },
    {
      t: 'note',
      title: 'Lời khuyên sau bài kiểm tra',
      items: [
        '**Sai phần Nghe nhiều hơn phần Đọc?** Thường là do **số**: nghe lại các bài nghe có giờ và giá tiền, mỗi lần chỉ viết con số ra giấy.',
        '**Sai phần Đọc nhiều?** Học lại chữ Hán theo bảng ở mục Chữ Hán của từng bài, làm lại các khối "Đọc chữ trần".',
        '**Sai câu 34, 37?** Đây là hai điểm người Việt hay sai lâu nhất: nơi chốn đứng trước động từ, và 有 khác 在. Viết mỗi mẫu 5 câu về phòng của bạn.',
        'Làm lại đề này sau **3–4 ngày** (không xem đáp án trước). Đạt ≥ 140 điểm hai lần liền là đủ vững để sang chặng 3.',
      ],
    },
  ],
};

export const BAI_10: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP, KIEM_TRA];
