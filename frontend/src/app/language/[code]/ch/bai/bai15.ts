/**
 * Bài 15 — HSK 1 · 你昨天做什么了: việc đã làm, V + 了 + số lượng, 了 cuối câu, 没 + V, …了吗/了没有, khi nào không dùng 了 (khoá CH).
 * Bài cuối chặng 3 ⇒ có thêm mục Kiểm tra chặng 3 (40 câu, Bài 11–15).
 *
 * Phạm vi: từ Bài 1–14 + 了, 没, 上个星期, 上个月, 第, 次, 看见, 听见, 找到, 忘, 帮, 拿, 考, 回来, 回去, 进, 路上, 山, 好玩儿, 有名, 洗, 送, 别人.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 刚才, 已经, 然后, 爬山, 旅游, 礼物, 照片.
 * Chưa dùng 过 (đã từng), 是…的, hai 了 trong một câu (chỉ nhắc), 在…呢 đang làm (Bài 16), 吧/一起 (Bài 17).
 *
 * Quy ước pinyin như Bài 0–14. 第一 dì yī, 第一次 dì yī cì (一 trong số thứ tự giữ yī); 看见 kànjiàn; 好玩儿 hǎowánr.
 *
 * Nhân vật như Bài 14. Sự thật mới chốt ở Bài 15:
 * - Vương Minh và Đại Vĩ đi Thượng Hải tháng trước (hai ngày, chuyến ở Bài 11); Đại Vĩ mua ba món quà, tặng Anna một món.
 * - Lan leo núi với Đại Vĩ và Anna vào một thứ Bảy, trên núi có tuyết.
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
  id: 'b15-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 你昨天做什么了 — Hôm qua làm gì, tìm đồ, kể chuyến đi',
  goal: 'Hỏi và kể việc đã làm, nói chưa làm, hỏi "… chưa?" và kể một chuyến đi ngắn theo thứ tự.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 15 học gì',
      items: [
        'Hỏi việc đã làm: **你昨天做什么了？ Nǐ zuótiān zuò shénme le?** (Hôm qua bạn làm gì?) → **我去看电影了。 Wǒ qù kàn diànyǐng le.**',
        'Việc đã xong, có số lượng: động từ + **了** + số lượng: **我买了两本书。 Wǒ mǎi le liǎng běn shū.** (Tôi mua hai quyển sách.)',
        'Không làm, chưa làm: **没 + động từ**, và **bỏ 了**: **我没去。 Wǒ méi qù.** Chưa: **我还没吃呢。 Wǒ hái méi chī ne.**',
        'Hỏi "… chưa?": **你吃饭了吗？ Nǐ chīfàn le ma?** · **你吃饭了没有？ Nǐ chīfàn le méiyǒu?**',
        'Kể theo thứ tự: **我先去书店，然后回宿舍了。 Wǒ xiān qù shūdiàn, ránhòu huí sùshè le.**',
      ],
    },
    { t: 'h', text: 'Học xong Bài 15 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Sáng thứ Hai gặp bạn', 'Hỏi và kể ngày hôm qua', '你昨天做什么了？'],
        ['2. Tìm điện thoại', 'Hỏi có thấy không, nói đã tìm, chưa tìm', '你看见我的手机了吗？'],
        ['3. Xem ảnh chuyến đi', 'Kể đi đâu, mấy ngày, mua gì', '我们去了两天，买了很多礼物。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Mỗi khi nghe **了**, tự hỏi: nó đứng ngay sau động từ hay ở cuối câu? Còn khi nghe **没**, bạn sẽ thấy 了 biến mất.',
    },
    { t: 'h', text: 'Tình huống 1 — Hôm qua bạn làm gì?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Sáng thứ Hai, Vương Minh gặp Lan trước thư viện. Hôm qua Chủ nhật, mỗi người một việc.',
    },
    {
      t: 'dialogue',
      title: '你昨天做什么了？— Hôm qua bạn làm gì?',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{兰兰|Lánlan}，{早上|zǎoshang}{好|hǎo}！{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Lánlan, zǎoshang hǎo! Nǐ zuótiān zuò shénme le?', vi: 'Lan, chào buổi sáng! Hôm qua bạn làm gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{和|hé}{安娜|Ānnà}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒ hé Ānnà qù kàn diànyǐng le.', vi: 'Mình đi xem phim với Anna.' },
        { who: '王明 Vương Minh', role: 'b', text: '{你们|nǐmen}{看|kàn}{了|le}{什么|shénme}{电影|diànyǐng}？{好看|hǎokàn}{吗|ma}？', ro: 'Nǐmen kàn le shénme diànyǐng? Hǎokàn ma?', vi: 'Các bạn xem phim gì? Có hay không?' },
        { who: '兰兰 Lan', role: 'a', text: '{看|kàn}{了|le}{一|yí}{个|ge}{中国|Zhōngguó}{电影|diànyǐng}，{很|hěn}{有意思|yǒu yìsi}。{然后|ránhòu}{我们|wǒmen}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}{了|le}。', ro: 'Kàn le yí ge Zhōngguó diànyǐng, hěn yǒu yìsi. Ránhòu wǒmen qù fànguǎn chīfàn le.', vi: 'Xem một phim Trung Quốc, thú vị lắm. Sau đó bọn mình đi quán ăn cơm.' },
        { who: '王明 Vương Minh', role: 'b', text: '{你们|nǐmen}{吃|chī}{什么|shénme}{了|le}？', ro: 'Nǐmen chī shénme le?', vi: 'Các bạn ăn gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{吃|chī}{了|le}{一|yì}{碗|wǎn}{面条儿|miàntiáor}，{安娜|Ānnà}{吃|chī}{了|le}{两|liǎng}{个|ge}{菜|cài}{包子|bāozi}。{你|nǐ}{呢|ne}？{你|nǐ}{昨天|zuótiān}{出去|chūqù}{了|le}{吗|ma}？', ro: 'Wǒ chī le yì wǎn miàntiáor, Ānnà chī le liǎng ge cài bāozi. Nǐ ne? Nǐ zuótiān chūqù le ma?', vi: 'Mình ăn một bát mì, Anna ăn hai cái bánh bao rau. Còn bạn? Hôm qua bạn có ra ngoài không?' },
        { who: '王明 Vương Minh', role: 'b', text: '{没有|méiyǒu}，{我|wǒ}{没|méi}{出去|chūqù}。{我|wǒ}{在|zài}{家|jiā}{洗|xǐ}{衣服|yīfu}{了|le}，{也|yě}{做|zuò}{作业|zuòyè}{了|le}。', ro: 'Méiyǒu, wǒ méi chūqù. Wǒ zài jiā xǐ yīfu le, yě zuò zuòyè le.', vi: 'Không, mình không ra ngoài. Mình ở nhà giặt quần áo, cũng làm bài tập nữa.' },
        { who: '兰兰 Lan', role: 'a', text: '{英语|Yīngyǔ}{作业|zuòyè}{你|nǐ}{做|zuò}{了|le}{没有|méiyǒu}？', ro: 'Yīngyǔ zuòyè nǐ zuò le méiyǒu?', vi: 'Bài tập tiếng Anh bạn làm chưa?' },
        { who: '王明 Vương Minh', role: 'b', text: '{还|hái}{没|méi}{做|zuò}{呢|ne}，{太|tài}{难|nán}{了|le}！', ro: 'Hái méi zuò ne, tài nán le!', vi: 'Vẫn chưa làm, khó quá!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**做什么了？ Zuò shénme le?** 了 ở **cuối câu**: hỏi về việc đã diễn ra.',
        '**看了一个中国电影 kàn le yí ge Zhōngguó diànyǐng** 了 đứng **ngay sau động từ** khi phía sau có số lượng (một phim, hai cái, ba quyển).',
        '**然后 ránhòu** = sau đó. Dùng để nối việc thứ hai.',
        '**你出去了吗？ — 没有。 Nǐ chūqù le ma? — Méiyǒu.** Đáp "không" cho câu hỏi việc đã qua là **没有**, không phải 不.',
        '**没出去 méi chūqù** Có 没 thì **bỏ 了**: không nói 没出去了.',
        '**还没做呢 hái méi zuò ne** = vẫn chưa làm. 还没…呢 cho biết sau này có thể sẽ làm.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua bạn làm gì?' },
        { en: '{我|wǒ}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒ qù kàn diànyǐng le.', vi: 'Tôi đi xem phim.' },
        { en: '{我|wǒ}{吃|chī}{了|le}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Wǒ chī le yì wǎn miàntiáor.', vi: 'Tôi ăn một bát mì.' },
        { en: '{我|wǒ}{没|méi}{出去|chūqù}。', ro: 'Wǒ méi chūqù.', vi: 'Tôi không ra ngoài.' },
        { en: '{我|wǒ}{还|hái}{没|méi}{做|zuò}{作业|zuòyè}{呢|ne}。', ro: 'Wǒ hái méi zuò zuòyè ne.', vi: 'Tôi vẫn chưa làm bài tập.' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Điện thoại của mình đâu rồi?' },
    {
      t: 'p',
      text: '**Bối cảnh.** Buổi chiều trong phòng học. Đại Vĩ lục tung cặp sách, mặt lo lắng. Lan ngồi bàn bên cạnh.',
    },
    {
      t: 'dialogue',
      title: '你看见我的手机了吗？— Bạn có thấy điện thoại của mình không?',
      lines: [
        { who: '大伟 Đại Vĩ', role: 'b', text: '{兰兰|Lánlan}，{你|nǐ}{看见|kànjiàn}{我|wǒ}{的|de}{手机|shǒujī}{了|le}{吗|ma}？', ro: 'Lánlan, nǐ kànjiàn wǒ de shǒujī le ma?', vi: 'Lan ơi, bạn có thấy điện thoại của mình không?' },
        { who: '兰兰 Lan', role: 'a', text: '{没|méi}{看见|kànjiàn}。{你|nǐ}{刚才|gāngcái}{去|qù}{哪儿|nǎr}{了|le}？', ro: 'Méi kànjiàn. Nǐ gāngcái qù nǎr le?', vi: 'Mình không thấy. Vừa nãy bạn đi đâu?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{刚才|gāngcái}{去|qù}{图书馆|túshūguǎn}{了|le}，{然后|ránhòu}{去|qù}{商店|shāngdiàn}{买|mǎi}{了|le}{一|yì}{瓶|píng}{水|shuǐ}。', ro: 'Wǒ gāngcái qù túshūguǎn le, ránhòu qù shāngdiàn mǎi le yì píng shuǐ.', vi: 'Mình vừa đến thư viện, sau đó ra cửa hàng mua một chai nước.' },
        { who: '兰兰 Lan', role: 'a', text: '{你|nǐ}{去|qù}{图书馆|túshūguǎn}{找|zhǎo}{了|le}{没有|méiyǒu}？', ro: 'Nǐ qù túshūguǎn zhǎo le méiyǒu?', vi: 'Bạn đã đến thư viện tìm chưa?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{已经|yǐjīng}{找|zhǎo}{了|le}，{没|méi}{找到|zhǎodào}。', ro: 'Yǐjīng zhǎo le, méi zhǎodào.', vi: 'Tìm rồi, không thấy.' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{帮|bāng}{你|nǐ}{找|zhǎo}。{你|nǐ}{的|de}{大衣|dàyī}{里|li}{有|yǒu}{没有|méiyǒu}？', ro: 'Wǒ bāng nǐ zhǎo. Nǐ de dàyī li yǒu méiyǒu?', vi: 'Để mình tìm giúp bạn. Trong áo khoác có không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我|wǒ}{看|kàn}……{找到|zhǎodào}{了|le}！{在|zài}{大衣|dàyī}{里|li}！', ro: 'Wǒ kàn…… zhǎodào le! Zài dàyī li!', vi: 'Để mình xem… Thấy rồi! Ở trong áo khoác!' },
        { who: '兰兰 Lan', role: 'a', text: '{太|tài}{好|hǎo}{了|le}！{你|nǐ}{常常|chángcháng}{忘|wàng}{东西|dōngxi}！', ro: 'Tài hǎo le! Nǐ chángcháng wàng dōngxi!', vi: 'Tốt quá! Bạn hay quên đồ thật!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**看见 kànjiàn** = nhìn thấy (看 nhìn + 见 thấy). Chưa thấy: **没看见**.',
        '**刚才 gāngcái** = vừa nãy, đứng trước động từ hoặc đầu câu như các từ chỉ thời gian khác.',
        '**找了没有？ Zhǎo le méiyǒu?** = tìm chưa? Thay 吗 bằng 没有 ở cuối câu.',
        '**已经…了 yǐjīng… le** = đã … rồi. 已经 thường có 了 đi cùng.',
        '**找到了 zhǎodào le** = tìm thấy rồi. **找** là đi tìm, **找到** là đã thấy. Tìm mà không thấy: 没找到.',
        '**我帮你找 wǒ bāng nǐ zhǎo** = mình tìm giúp bạn. 帮 + người + làm gì.',
        '**常常忘东西 chángcháng wàng dōngxi**: thói quen, có 常常 nên không có 了.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{看见|kànjiàn}{我|wǒ}{的|de}{手机|shǒujī}{了|le}{吗|ma}？', ro: 'Nǐ kànjiàn wǒ de shǒujī le ma?', vi: 'Bạn có thấy điện thoại của tôi không?' },
        { en: '{我|wǒ}{没|méi}{看见|kànjiàn}。', ro: 'Wǒ méi kànjiàn.', vi: 'Tôi không thấy.' },
        { en: '{你|nǐ}{刚才|gāngcái}{去|qù}{哪儿|nǎr}{了|le}？', ro: 'Nǐ gāngcái qù nǎr le?', vi: 'Vừa nãy bạn đi đâu?' },
        { en: '{我|wǒ}{已经|yǐjīng}{找|zhǎo}{了|le}。', ro: 'Wǒ yǐjīng zhǎo le.', vi: 'Tôi tìm rồi.' },
        { en: '{找到|zhǎodào}{了|le}！', ro: 'Zhǎodào le!', vi: 'Tìm thấy rồi!' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Chuyến đi Thượng Hải' },
    {
      t: 'p',
      text: '**Bối cảnh.** Đại Vĩ đưa Anna xem ảnh. Tháng trước, vào một thứ Bảy và Chủ nhật, cậu đi Thượng Hải với Vương Minh bằng tàu. Quà mua về, hôm nay cậu mới nhớ ra để đưa.',
    },
    {
      t: 'dialogue',
      title: '你们去了几天？— Các bạn đi mấy ngày?',
      lines: [
        { who: '安娜 Anna', role: 'c', text: '{大伟|Dàwěi}，{上个月|shàng ge yuè}{你|nǐ}{去|qù}{上海|Shànghǎi}{了|le}？{你们|nǐmen}{去|qù}{了|le}{几|jǐ}{天|tiān}？', ro: 'Dàwěi, shàng ge yuè nǐ qù Shànghǎi le? Nǐmen qù le jǐ tiān?', vi: 'Đại Vĩ, tháng trước bạn đi Thượng Hải à? Các bạn đi mấy ngày?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{去|qù}{了|le}{两|liǎng}{天|tiān}。{你|nǐ}{看|kàn}，{这|zhè}{是|shì}{我们|wǒmen}{的|de}{照片|zhàopiàn}！', ro: 'Qù le liǎng tiān. Nǐ kàn, zhè shì wǒmen de zhàopiàn!', vi: 'Đi hai ngày. Bạn xem này, ảnh của bọn mình đây!' },
        { who: '安娜 Anna', role: 'c', text: '{真|zhēn}{好看|hǎokàn}！{你们|nǐmen}{去|qù}{了|le}{什么|shénme}{地方|dìfang}？', ro: 'Zhēn hǎokàn! Nǐmen qù le shénme dìfang?', vi: 'Đẹp thật! Các bạn đi những chỗ nào?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{我们|wǒmen}{去|qù}{了|le}{很|hěn}{多|duō}{有名|yǒumíng}{的|de}{地方|dìfang}。{星期六|xīngqīliù}{晚上|wǎnshang}{吃|chī}{了|le}{上海|Shànghǎi}{菜|cài}。', ro: 'Wǒmen qù le hěn duō yǒumíng de dìfang. Xīngqīliù wǎnshang chī le Shànghǎi cài.', vi: 'Bọn mình đi nhiều chỗ nổi tiếng. Tối thứ Bảy ăn món Thượng Hải.' },
        { who: '安娜 Anna', role: 'c', text: '{好吃|hǎochī}{吗|ma}？{你|nǐ}{买|mǎi}{东西|dōngxi}{了|le}{没有|méiyǒu}？', ro: 'Hǎochī ma? Nǐ mǎi dōngxi le méiyǒu?', vi: 'Ngon không? Bạn có mua gì không?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{非常|fēicháng}{好吃|hǎochī}！{我|wǒ}{买|mǎi}{了|le}{三|sān}{个|ge}{礼物|lǐwù}。{这|zhè}{个|ge}{是|shì}{送|sòng}{你|nǐ}{的|de}！', ro: 'Fēicháng hǎochī! Wǒ mǎi le sān ge lǐwù. Zhè ge shì sòng nǐ de!', vi: 'Ngon lắm! Mình mua ba món quà. Cái này là tặng bạn!' },
        { who: '安娜 Anna', role: 'c', text: '{谢谢|xièxie}{你|nǐ}！{你|nǐ}{是|shì}{第一|dì yī}{次|cì}{去|qù}{上海|Shànghǎi}{吗|ma}？', ro: 'Xièxie nǐ! Nǐ shì dì yī cì qù Shànghǎi ma?', vi: 'Cảm ơn bạn! Đây là lần đầu bạn đi Thượng Hải à?' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{对|duì}，{第一|dì yī}{次|cì}。{上海|Shànghǎi}{真|zhēn}{好玩儿|hǎowánr}！', ro: 'Duì, dì yī cì. Shànghǎi zhēn hǎowánr!', vi: 'Ừ, lần đầu. Thượng Hải vui thật!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**你去上海了？ Nǐ qù Shànghǎi le?** Chỉ cần lên giọng cuối câu cũng thành câu hỏi, tỏ ý "ra là thế à".',
        '**去了两天 qù le liǎng tiān** = đi hai ngày. Thời gian kéo dài cũng là số lượng nên 了 đứng ngay sau động từ.',
        '**有名的地方 yǒumíng de dìfang** = chỗ nổi tiếng. Tính từ + 的 + danh từ.',
        '**送你的 sòng nǐ de** = (đồ) tặng bạn. 送 + người + đồ, cùng khung với 给.',
        '**第一次 dì yī cì** = lần đầu tiên. 第 + số + 次. "Lần thứ hai" là 第二次, dùng 二.',
        '**上海真好玩儿 Shànghǎi zhēn hǎowánr** = Thượng Hải vui thật, đáng đi chơi.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{你们|nǐmen}{去|qù}{了|le}{几|jǐ}{天|tiān}？', ro: 'Nǐmen qù le jǐ tiān?', vi: 'Các bạn đi mấy ngày?' },
        { en: '{我们|wǒmen}{去|qù}{了|le}{两|liǎng}{天|tiān}。', ro: 'Wǒmen qù le liǎng tiān.', vi: 'Chúng tôi đi hai ngày.' },
        { en: '{我|wǒ}{买|mǎi}{了|le}{三|sān}{个|ge}{礼物|lǐwù}。', ro: 'Wǒ mǎi le sān ge lǐwù.', vi: 'Tôi mua ba món quà.' },
        { en: '{你|nǐ}{买|mǎi}{东西|dōngxi}{了|le}{没有|méiyǒu}？', ro: 'Nǐ mǎi dōngxi le méiyǒu?', vi: 'Bạn có mua gì không?' },
        { en: '{这|zhè}{是|shì}{我|wǒ}{第一|dì yī}{次|cì}{去|qù}{上海|Shànghǎi}。', ro: 'Zhè shì wǒ dì yī cì qù Shànghǎi.', vi: 'Đây là lần đầu tôi đi Thượng Hải.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: 你吃了吗？ và chuyện tặng quà' },
    {
      t: 'p',
      text: '你吃了吗？ Nǐ chī le ma? (Bạn ăn chưa?) vừa là câu hỏi thật, vừa là lời chào quen thuộc, nhất là với người lớn tuổi và vào gần giờ cơm. Người ta không chờ bạn kể thực đơn. Đáp 吃了，你呢？ Chī le, nǐ ne? hoặc 还没呢。 Hái méi ne. là đủ. Người Việt nghe thấy quen ngay, vì ta cũng chào nhau bằng "ăn cơm chưa?".',
    },
    {
      t: 'p',
      text: 'Đi xa về, người Trung Quốc hay mang chút quà cho bạn bè, thường là đồ ăn đặc sản. Khi được tặng, nhiều người sẽ từ chối một hai câu rồi mới nhận, và thường không mở quà ngay trước mặt người tặng. Người trẻ thì thoải mái hơn. Bạn cứ đưa bằng hai tay và nói 这是送您的。 Zhè shì sòng nín de.',
    },
    {
      t: 'table',
      caption: 'Từ chỉ thời gian hay đi với việc đã qua',
      head: ['Từ', 'Nghĩa', 'Câu mẫu'],
      rows: [
        ['刚才 gāngcái', 'vừa nãy', '我刚才去商店了。'],
        ['昨天 zuótiān', 'hôm qua', '我昨天没上课。'],
        ['前天 qiántiān', 'hôm kia', '他前天回来了。'],
        ['上个星期 shàng ge xīngqī', 'tuần trước', '上个星期我们考试了。'],
        ['上个月 shàng ge yuè', 'tháng trước', '我上个月买了一件大衣。'],
        ['去年 qùnián', 'năm ngoái', '他去年去了越南。'],
      ],
    },
    {
      t: 'note',
      title: 'Kể chuyện đã qua nên biết',
      items: [
        'Mở đầu bằng **từ chỉ thời gian**, rồi mới kể việc. Người nghe biết ngay là chuyện cũ.',
        'Kể nhiều việc thì nối bằng **先…，然后…**. Không cần gắn 了 vào mọi động từ, thường việc cuối hoặc việc có số lượng mới mang 了.',
        'Người ta kể xong, bạn đáp 真的吗？ Zhēn de ma? hoặc 真好玩儿！ Zhēn hǎowánr! để câu chuyện tiếp tục.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b15-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 15 — 30 từ mới + 8 từ ôn: việc đã làm, tìm đồ, đi chơi',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 30 từ mới (cùng 8 từ ôn) để kể việc đã làm và chuyến đi của mình.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**了 le** và **没 méi** là một đôi: đã làm thì có 了, không làm thì có 没. Hai chữ này gần như không đi cùng nhau trong một vế.',
        '**Động từ + 见 / 到** = làm mà có kết quả: 看见 (nhìn thấy), 听见 (nghe thấy), 找到 (tìm thấy).',
        '**上 (trước) + 个**: 上个星期 tuần trước, 上个月 tháng trước. 上 ở đây là "vừa qua".',
        'Âm Hán Việt giúp nhớ: 礼物 LỄ VẬT · 照片 CHIẾU PHIẾN · 旅游 LỮ DU · 有名 HỮU DANH · 山 SƠN · 第一 ĐỆ NHẤT · 送 TỐNG.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Đã, chưa và thời gian (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{了|le}', pos: 'trợ từ', ipa: 'le', vi: '(đặt sau động từ hoặc cuối câu) đã … rồi', ex: '{他|tā}{买|mǎi}{了|le}{一|yí}{件|jiàn}{衣服|yīfu}。', exRo: 'Tā mǎi le yí jiàn yīfu.', exVi: 'Anh ấy mua một cái áo.', more: 'Hán Việt: LIỄU. Đọc nhẹ: **le**. Cách dùng ở phần Ngữ pháp.' },
        { w: '{没|méi}', pos: 'phó từ', ipa: 'méi', vi: 'không, chưa (với việc đã qua)', ex: '{我|wǒ}{昨天|zuótiān}{没|méi}{上课|shàngkè}。', exRo: 'Wǒ zuótiān méi shàngkè.', exVi: 'Hôm qua tôi không đi học.', more: 'Nói đủ là 没有. Bài 4 bạn đã dùng 没 với 有.' },
        { w: '{刚才|gāngcái}', pos: 'danh từ thời gian', ipa: 'gāngcái', vi: 'vừa nãy, lúc nãy (từ mở rộng)', ex: '{刚才|gāngcái}{谁|shéi}{来|lái}{了|le}？', exRo: 'Gāngcái shéi lái le?', exVi: 'Vừa nãy ai đến thế?', more: 'Chỉ cách đây ít phút.' },
        { w: '{已经|yǐjīng}', pos: 'phó từ', ipa: 'yǐjīng', vi: 'đã (… rồi) (từ mở rộng)', ex: '{他|tā}{已经|yǐjīng}{回家|huíjiā}{了|le}。', exRo: 'Tā yǐjīng huíjiā le.', exVi: 'Anh ấy đã về nhà rồi.', more: 'Hán Việt: DĨ KINH. Thường có 了 ở cuối.' },
        { w: '{然后|ránhòu}', pos: 'liên từ', ipa: 'ránhòu', vi: 'sau đó, rồi (từ mở rộng)', ex: '{我|wǒ}{吃|chī}{早饭|zǎofàn}，{然后|ránhòu}{去|qù}{上课|shàngkè}。', exRo: 'Wǒ chī zǎofàn, ránhòu qù shàngkè.', exVi: 'Tôi ăn sáng, sau đó đi học.', more: 'Hán Việt: NHIÊN HẬU. Nối hai việc.' },
        { w: '{上个星期|shàng ge xīngqī}', pos: 'danh từ thời gian', ipa: 'shàng ge xīngqī', vi: 'tuần trước', ex: '{上个星期|shàng ge xīngqī}{我|wǒ}{很|hěn}{忙|máng}。', exRo: 'Shàng ge xīngqī wǒ hěn máng.', exVi: 'Tuần trước tôi bận.', more: '上 + 个 + 星期. Tuần sau là 下个星期.' },
        { w: '{上个月|shàng ge yuè}', pos: 'danh từ thời gian', ipa: 'shàng ge yuè', vi: 'tháng trước', ex: '{上个月|shàng ge yuè}{我|wǒ}{去|qù}{了|le}{河内|Hénèi}。', exRo: 'Shàng ge yuè wǒ qù le Hénèi.', exVi: 'Tháng trước tôi đi Hà Nội.', more: 'Tháng sau: 下个月.' },
        { w: '{第|dì}', pos: 'tiền tố', ipa: 'dì', vi: 'thứ (đứng trước số thứ tự)', ex: '{今天|jīntiān}{是|shì}{第一|dì yī}{天|tiān}{上课|shàngkè}。', exRo: 'Jīntiān shì dì yī tiān shàngkè.', exVi: 'Hôm nay là ngày đầu tiên đi học.', more: 'Hán Việt: **ĐỆ**. 第一, 第二, 第三… Không dùng 两 sau 第.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Thấy, tìm, quên, giúp (7 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{看见|kànjiàn}', pos: 'động từ', ipa: 'kànjiàn', vi: 'nhìn thấy', ex: '{我|wǒ}{看见|kànjiàn}{李老师|Lǐ lǎoshī}{了|le}。', exRo: 'Wǒ kànjiàn Lǐ lǎoshī le.', exVi: 'Tôi nhìn thấy cô Lý.', more: '看 (nhìn) + 见 KIẾN (thấy). Không thấy: 没看见.' },
        { w: '{听见|tīngjiàn}', pos: 'động từ', ipa: 'tīngjiàn', vi: 'nghe thấy', ex: '{你|nǐ}{听见|tīngjiàn}{了|le}{吗|ma}？', exRo: 'Nǐ tīngjiàn le ma?', exVi: 'Bạn nghe thấy không?', more: '听 (nghe) + 见. Cùng khuôn với 看见.' },
        { w: '{找到|zhǎodào}', pos: 'động từ', ipa: 'zhǎodào', vi: 'tìm thấy', ex: '{我|wǒ}{找到|zhǎodào}{我|wǒ}{的|de}{课本|kèběn}{了|le}。', exRo: 'Wǒ zhǎodào wǒ de kèběn le.', exVi: 'Tôi tìm thấy sách giáo khoa rồi.', more: '找 (tìm) + 到 (tới, được).' },
        { w: '{忘|wàng}', pos: 'động từ', ipa: 'wàng', vi: 'quên', ex: '{对不起|duìbuqǐ}，{我|wǒ}{忘|wàng}{了|le}。', exRo: 'Duìbuqǐ, wǒ wàng le.', exVi: 'Xin lỗi, tôi quên mất.', more: 'Hán Việt: VONG. Trên là 亡 (mất), dưới là 心 (lòng).' },
        { w: '{帮|bāng}', pos: 'động từ', ipa: 'bāng', vi: 'giúp', ex: '{你|nǐ}{能|néng}{帮|bāng}{我|wǒ}{吗|ma}？', exRo: 'Nǐ néng bāng wǒ ma?', exVi: 'Bạn giúp tôi được không?', more: 'Hán Việt: BANG. 帮 + người + việc.' },
        { w: '{拿|ná}', pos: 'động từ', ipa: 'ná', vi: 'cầm, lấy', ex: '{我|wǒ}{回|huí}{宿舍|sùshè}{拿|ná}{书|shū}。', exRo: 'Wǒ huí sùshè ná shū.', exVi: 'Tôi về ký túc xá lấy sách.', more: 'Trên là 合 (hợp lại), dưới là 手 (tay).' },
        { w: '{考|kǎo}', pos: 'động từ', ipa: 'kǎo', vi: 'thi', ex: '{我们|wǒmen}{昨天|zuótiān}{考|kǎo}{了|le}{汉语|Hànyǔ}。', exRo: 'Wǒmen zuótiān kǎo le Hànyǔ.', exVi: 'Hôm qua chúng tôi thi tiếng Trung.', more: 'Hán Việt: KHẢO. 考 + môn; 考试 là việc thi nói chung.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Đi, về, đi chơi (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{回来|huílái}', pos: 'động từ', ipa: 'huílái', vi: 'trở về (về phía người nói)', ex: '{你|nǐ}{几|jǐ}{点|diǎn}{回来|huílái}？', exRo: 'Nǐ jǐ diǎn huílái?', exVi: 'Mấy giờ bạn về?', more: '回 (về) + 来 (lại đây).' },
        { w: '{回去|huíqù}', pos: 'động từ', ipa: 'huíqù', vi: 'trở về (rời xa người nói)', ex: '{八|bā}{点|diǎn}{了|le}，{我|wǒ}{回去|huíqù}{了|le}。', exRo: 'Bā diǎn le, wǒ huíqù le.', exVi: 'Tám giờ rồi, tôi về đây.', more: '回 (về) + 去 (đi).' },
        { w: '{进|jìn}', pos: 'động từ', ipa: 'jìn', vi: 'vào', ex: '{请|qǐng}{进|jìn}！', exRo: 'Qǐng jìn!', exVi: 'Mời vào!', more: 'Hán Việt: TIẾN. Câu 请进 rất hay dùng khi có người gõ cửa.' },
        { w: '{路上|lùshang}', pos: 'danh từ', ipa: 'lùshang', vi: 'trên đường', ex: '{我|wǒ}{在|zài}{路上|lùshang}{看见|kànjiàn}{他|tā}{了|le}。', exRo: 'Wǒ zài lùshang kànjiàn tā le.', exVi: 'Tôi gặp anh ấy trên đường.', more: '路 LỘ (đường) + 上 đọc nhẹ.' },
        { w: '{山|shān}', pos: 'danh từ', ipa: 'shān', vi: 'núi', ex: '{北京|Běijīng}{有|yǒu}{很|hěn}{多|duō}{山|shān}。', exRo: 'Běijīng yǒu hěn duō shān.', exVi: 'Bắc Kinh có nhiều núi.', more: 'Hán Việt: **SƠN**.' },
        { w: '{爬山|pá shān}', pos: 'động từ', ipa: 'pá shān', vi: 'leo núi (từ mở rộng)', ex: '{上个星期|shàng ge xīngqī}{我们|wǒmen}{去|qù}{爬山|pá shān}{了|le}。', exRo: 'Shàng ge xīngqī wǒmen qù pá shān le.', exVi: 'Tuần trước chúng tôi đi leo núi.', more: '爬 (leo) + 山.' },
        { w: '{旅游|lǚyóu}', pos: 'động từ', ipa: 'lǚyóu', vi: 'đi du lịch (từ mở rộng)', ex: '{我|wǒ}{喜欢|xǐhuan}{旅游|lǚyóu}。', exRo: 'Wǒ xǐhuan lǚyóu.', exVi: 'Tôi thích đi du lịch.', more: 'Hán Việt: LỮ DU. Đi du lịch ở đâu: 去 + nơi + 旅游.' },
        { w: '{好玩儿|hǎowánr}', pos: 'tính từ', ipa: 'hǎowánr', vi: 'vui, thú vị (chỗ chơi, trò chơi)', ex: '{那|nà}{个|ge}{地方|dìfang}{很|hěn}{好玩儿|hǎowánr}。', exRo: 'Nà ge dìfang hěn hǎowánr.', exVi: 'Chỗ đó chơi vui.', more: '好 + 玩儿, cùng khuôn với 好吃, 好看.' },
        { w: '{有名|yǒumíng}', pos: 'tính từ', ipa: 'yǒumíng', vi: 'nổi tiếng', ex: '{天安门|Tiān\'ānmén}{很|hěn}{有名|yǒumíng}。', exRo: "Tiān'ānmén hěn yǒumíng.", exVi: 'Thiên An Môn nổi tiếng.', more: 'Hán Việt: **HỮU DANH**.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Quà, ảnh và việc nhỏ (6 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{次|cì}', pos: 'lượng từ', ipa: 'cì', vi: 'lần', ex: '{我|wǒ}{去|qù}{了|le}{两|liǎng}{次|cì}。', exRo: 'Wǒ qù le liǎng cì.', exVi: 'Tôi đi hai lần.', more: 'Hán Việt: THỨ. Số lần đứng sau động từ + 了.' },
        { w: '{洗|xǐ}', pos: 'động từ', ipa: 'xǐ', vi: 'rửa, giặt', ex: '{我|wǒ}{洗|xǐ}{了|le}{三|sān}{件|jiàn}{衣服|yīfu}。', exRo: 'Wǒ xǐ le sān jiàn yīfu.', exVi: 'Tôi giặt ba cái áo.', more: 'Hán Việt: TẨY. Có trong 洗手间 (Bài 10).' },
        { w: '{送|sòng}', pos: 'động từ', ipa: 'sòng', vi: 'tặng; tiễn, đưa đi', ex: '{朋友|péngyou}{送|sòng}{了|le}{我|wǒ}{一|yì}{本|běn}{书|shū}。', exRo: 'Péngyou sòng le wǒ yì běn shū.', exVi: 'Bạn tặng tôi một quyển sách.', more: 'Hán Việt: TỐNG. 送 + người + đồ.' },
        { w: '{礼物|lǐwù}', pos: 'danh từ', ipa: 'lǐwù', vi: 'quà (từ mở rộng)', ex: '{这|zhè}{是|shì}{我|wǒ}{的|de}{生日|shēngrì}{礼物|lǐwù}。', exRo: 'Zhè shì wǒ de shēngrì lǐwù.', exVi: 'Đây là quà sinh nhật của tôi.', more: 'Hán Việt: **LỄ VẬT**.' },
        { w: '{照片|zhàopiàn}', pos: 'danh từ', ipa: 'zhàopiàn', vi: 'ảnh chụp (từ mở rộng)', ex: '{你|nǐ}{看|kàn}，{这|zhè}{是|shì}{我|wǒ}{家|jiā}{的|de}{照片|zhàopiàn}。', exRo: 'Nǐ kàn, zhè shì wǒ jiā de zhàopiàn.', exVi: 'Bạn xem, đây là ảnh nhà tôi.', more: 'Hán Việt: CHIẾU PHIẾN. Lượng từ: 张.' },
        { w: '{别人|biérén}', pos: 'đại từ', ipa: 'biérén', vi: 'người khác', ex: '{这|zhè}{是|shì}{别人|biérén}{的|de}{书包|shūbāo}。', exRo: 'Zhè shì biérén de shūbāo.', exVi: 'Đây là cặp của người khác.', more: '别 (khác) + 人. Cùng chữ 别 "đừng" nhưng khác nghĩa.' },
      ],
    },
    { t: 'h', text: 'Nhóm 5 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở các bài trước. Trong bài này chúng là khung để kể chuyện đã qua.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{昨天|zuótiān}', pos: 'danh từ thời gian', ipa: 'zuótiān', vi: 'hôm qua', ex: '{昨天|zuótiān}{很|hěn}{冷|lěng}。', exRo: 'Zuótiān hěn lěng.', exVi: 'Hôm qua lạnh.', more: 'Ôn Bài 6. Câu tả tính chất trong quá khứ không cần 了.' },
        { w: '{前天|qiántiān}', pos: 'danh từ thời gian', ipa: 'qiántiān', vi: 'hôm kia', ex: '{前天|qiántiān}{是|shì}{星期六|xīngqīliù}。', exRo: 'Qiántiān shì xīngqīliù.', exVi: 'Hôm kia là thứ Bảy.', more: 'Ôn Bài 6.' },
        { w: '{去年|qùnián}', pos: 'danh từ thời gian', ipa: 'qùnián', vi: 'năm ngoái', ex: '{去年|qùnián}{我|wǒ}{在|zài}{河内|Hénèi}。', exRo: 'Qùnián wǒ zài Hénèi.', exVi: 'Năm ngoái tôi ở Hà Nội.', more: 'Ôn Bài 6.' },
        { w: '{做|zuò}', pos: 'động từ', ipa: 'zuò', vi: 'làm', ex: '{你|nǐ}{做|zuò}{了|le}{什么|shénme}{菜|cài}？', exRo: 'Nǐ zuò le shénme cài?', exVi: 'Bạn nấu món gì?', more: 'Ôn Bài 12.' },
        { w: '{买|mǎi}', pos: 'động từ', ipa: 'mǎi', vi: 'mua', ex: '{我|wǒ}{没|méi}{买|mǎi}{水果|shuǐguǒ}。', exRo: 'Wǒ méi mǎi shuǐguǒ.', exVi: 'Tôi không mua hoa quả.', more: 'Ôn Bài 8.' },
        { w: '{玩儿|wánr}', pos: 'động từ', ipa: 'wánr', vi: 'chơi', ex: '{我们|wǒmen}{玩儿|wánr}{了|le}{一|yì}{天|tiān}。', exRo: 'Wǒmen wánr le yì tiān.', exVi: 'Chúng tôi chơi một ngày.', more: 'Ôn Bài 11.' },
        { w: '{还|hái}', pos: 'phó từ', ipa: 'hái', vi: 'vẫn, còn', ex: '{他|tā}{还|hái}{没|méi}{来|lái}。', exRo: 'Tā hái méi lái.', exVi: 'Anh ấy vẫn chưa đến.', more: 'Ôn Bài 8. Trong 还没…呢.' },
        { w: '{地方|dìfang}', pos: 'danh từ', ipa: 'dìfang', vi: 'chỗ, nơi', ex: '{你|nǐ}{去|qù}{了|le}{几|jǐ}{个|ge}{地方|dìfang}？', exRo: 'Nǐ qù le jǐ ge dìfang?', exVi: 'Bạn đi mấy chỗ?', more: 'Ôn Bài 11.' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 15 người Việt hay nhầm',
      items: [
        '**不 ≠ 没**: 不去 (không đi: ý muốn, thói quen, tương lai), 没去 (đã không đi, chưa đi).',
        '**看 ≠ 看见 · 找 ≠ 找到**: 看, 找 là hành động; 看见, 找到 là có kết quả.',
        '**回来 ≠ 回去**: chọn theo chỗ người nói đang đứng. Mẹ ở nhà gọi con: 你几点回来？',
        '**第二 ≠ 两**: thứ hai (thứ tự) là 第**二**; hai lần là **两**次.',
        '**别人 ≠ 别 + động từ**: 别人 là "người khác", 别走 là "đừng đi".',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì về việc đã qua',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['你昨天做什么了？', '我去爬山了。', 'Hôm qua bạn làm gì? — Tôi đi leo núi.'],
        ['你买了几本书？', '我买了两本。', 'Bạn mua mấy quyển sách? — Tôi mua hai quyển.'],
        ['你吃饭了吗？', '吃了。/ 还没呢。', 'Bạn ăn cơm chưa? — Ăn rồi. / Chưa.'],
        ['他来了没有？', '没来。', 'Anh ấy đến chưa? — Không đến / chưa đến.'],
        ['你们去了几天？', '去了三天。', 'Các bạn đi mấy ngày? — Đi ba ngày.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b15-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 15',
      items: [
        m('{刚才|gāngcái} nghĩa là gì?', ['hôm qua', 'bây giờ', 'vừa nãy', 'lát nữa'], 2, '刚才 chỉ cách đây ít phút. Bây giờ là 现在, hôm qua là 昨天.'),
        m('"Tìm thấy rồi!" nói thế nào?', ['找到了！', '找了！', '看了！', '忘了！'], 0, '找到 mới là "tìm thấy". 找了 chỉ nói là đã đi tìm.'),
        m('{上个月|shàng ge yuè} là khi nào?', ['tháng sau', 'tháng này', 'tuần trước', 'tháng trước'], 3, '上 = vừa qua. Tháng sau là 下个月, tuần trước là 上个星期.'),
        m('Chọn từ đúng: {我|wǒ}（　）{你|nǐ}{找|zhǎo}。 (giúp)', ['忘', '帮', '送', '拿'], 1, '帮 + người + việc = giúp ai làm gì.'),
        m('{礼物|lǐwù} là gì?', ['ảnh', 'quà', 'lễ hội', 'đồ cũ'], 1, '礼物 (LỄ VẬT) = quà. Ảnh là 照片.'),
        m('Có người gõ cửa, bạn nói:', ['请回去！', '请坐车！', '请拿！', '请进！'], 3, '请进 = mời vào.'),
        m('{第二|dì èr}{次|cì} nghĩa là gì?', ['lần thứ hai', 'hai lần', 'ngày thứ hai trong tuần', 'tháng Hai'], 0, '第 + số = thứ tự. Hai lần là 两次.'),
        m('{有名|yǒumíng} tả người hoặc chỗ thế nào?', ['có tên', 'đắt tiền', 'nổi tiếng', 'mới mở'], 2, '有名 (HỮU DANH) = nổi tiếng.'),
        m('Chọn từ đúng: {我|wǒ}{昨天|zuótiān}（　）{上课|shàngkè}。 (không đi học)', ['不', '别', '了', '没'], 3, 'Việc đã qua phủ định bằng 没. 别 là "đừng".'),
        m('Mẹ ở nhà gọi cho bạn: "Mấy giờ con về?"', ['你几点回去？', '你几点进来吗？', '你几点回来？', '你几点出去？'], 2, 'Mẹ đang ở nhà, bạn về phía mẹ → 回来.'),
        m('{别人|biérén}{的|de}{手机|shǒujī} nghĩa là gì?', ['đừng dùng điện thoại', 'điện thoại của người khác', 'điện thoại của tôi', 'điện thoại khác hãng'], 1, '别人 = người khác.'),
        m('{洗|xǐ} dùng với từ nào?', ['衣服', '照片', '电影', '天气'], 0, '洗衣服 = giặt quần áo.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b15-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 15 — 了 sau động từ, 了 cuối câu, 没 + V, …了吗 / 了没有, khi nào không dùng 了',
  goal: 'Kể việc đã làm và chưa làm, đặt 了 đúng chỗ, đổi sang phủ định với 没 mà không quên bỏ 了, và biết lúc nào không cần 了.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① V + 了 + số lượng + N**: **我买了三本书。 Wǒ mǎi le sān běn shū.**',
        '**② … + 了 (cuối câu)**: báo một việc đã xảy ra: **我去图书馆了。 Wǒ qù túshūguǎn le.**',
        '**③ 没(有) + V**: không làm, chưa làm. **Bỏ 了.** Chưa: **还没…呢**.',
        '**④ …了吗？ / …了没有？**: … chưa? Đáp: **V 了** hoặc **没有**.',
        '**⑤ Khi không cần 了**: thói quen, 是, 在, 喜欢, 想, 觉得, tính từ. Kể thứ tự: **先…，然后…**',
      ],
    },
    { t: 'h', text: '① V + 了 + số lượng + danh từ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + V + 了 + số + lượng từ + N。',
          vi: 'Việc đã xong, nói rõ bao nhiêu',
          examples: [
            { en: '{我|wǒ}{买|mǎi}{了|le}{三|sān}{本|běn}{书|shū}。', ro: 'Wǒ mǎi le sān běn shū.', vi: 'Tôi mua ba quyển sách.' },
            { en: '{她|tā}{吃|chī}{了|le}{两|liǎng}{个|ge}{包子|bāozi}。', ro: 'Tā chī le liǎng ge bāozi.', vi: 'Cô ấy ăn hai cái bánh bao.' },
            { en: '{我们|wǒmen}{看|kàn}{了|le}{一|yí}{个|ge}{电影|diànyǐng}。', ro: 'Wǒmen kàn le yí ge diànyǐng.', vi: 'Chúng tôi xem một bộ phim.' },
            { en: '{大伟|Dàwěi}{喝|hē}{了|le}{三|sān}{杯|bēi}{咖啡|kāfēi}。', ro: 'Dàwěi hē le sān bēi kāfēi.', vi: 'Đại Vĩ uống ba cốc cà phê.' },
          ],
        },
        {
          formula: 'S + V + 了 + thời gian kéo dài / số lần。',
          vi: 'Bao lâu, mấy lần cũng là số lượng',
          examples: [
            { en: '{我|wǒ}{学|xué}{了|le}{两|liǎng}{个|ge}{小时|xiǎoshí}。', ro: 'Wǒ xué le liǎng ge xiǎoshí.', vi: 'Tôi học hai tiếng.' },
            { en: '{他们|tāmen}{去|qù}{了|le}{三|sān}{天|tiān}。', ro: 'Tāmen qù le sān tiān.', vi: 'Họ đi ba ngày.' },
            { en: '{我|wǒ}{看|kàn}{了|le}{两|liǎng}{次|cì}。', ro: 'Wǒ kàn le liǎng cì.', vi: 'Tôi xem hai lần.' },
            { en: '{我们|wǒmen}{走|zǒu}{了|le}{十|shí}{分钟|fēnzhōng}。', ro: 'Wǒmen zǒu le shí fēnzhōng.', vi: 'Chúng tôi đi bộ mười phút.' },
          ],
        },
        {
          formula: 'S + V + 了 + 几 / 多少 + N？',
          vi: 'Hỏi số lượng của việc đã làm',
          examples: [
            { en: '{你|nǐ}{买|mǎi}{了|le}{几|jǐ}{件|jiàn}{衣服|yīfu}？', ro: 'Nǐ mǎi le jǐ jiàn yīfu?', vi: 'Bạn mua mấy cái áo?' },
            { en: '{你们|nǐmen}{去|qù}{了|le}{几|jǐ}{天|tiān}？', ro: 'Nǐmen qù le jǐ tiān?', vi: 'Các bạn đi mấy ngày?' },
            { en: '{她|tā}{写|xiě}{了|le}{多少|duōshao}{个|ge}{汉字|Hànzì}？', ro: 'Tā xiě le duōshao ge Hànzì?', vi: 'Cô ấy viết bao nhiêu chữ Hán?' },
            { en: '{你|nǐ}{喝|hē}{了|le}{几|jǐ}{杯|bēi}？', ro: 'Nǐ hē le jǐ bēi?', vi: 'Bạn uống mấy cốc?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**了** đứng **ngay sau động từ** cho biết hành động đã hoàn thành. Tiếng Việt thường không cần chữ "đã": "tôi mua ba quyển sách" là đủ. Tiếng Trung thì cần 了, thiếu nó câu nghe như đang nói thói quen hoặc chưa trọn. Phía sau 了 nên có **số lượng** hoặc từ làm rõ (nhiều, của ai…). Câu 我买了书 **không sai**, nhưng đứng một mình nghe chưa trọn: cần thêm số lượng (我买了**两本**书) hoặc một câu nói tiếp. Muốn nói gọn, dùng điểm ②: 我买书**了**.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你买了几本书？ Nǐ mǎi le jǐ běn shū?', '我买了两本。 Wǒ mǎi le liǎng běn.', '我没买书。 Wǒ méi mǎi shū.'],
        ['你昨天学了几个小时？ Nǐ zuótiān xué le jǐ ge xiǎoshí?', '学了三个小时。 Xué le sān ge xiǎoshí.', '我昨天没学习。 Wǒ zuótiān méi xuéxí.'],
        ['你们去了几个地方？ Nǐmen qù le jǐ ge dìfang?', '去了四个地方。 Qù le sì ge dìfang.', '我们没出去。 Wǒmen méi chūqù.'],
        ['她吃了什么？ Tā chī le shénme?', '她吃了一碗面条儿。 Tā chī le yì wǎn miàntiáor.', '她没吃饭。 Tā méi chīfàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + V + 了 + số lượng + N',
      head: ['S', 'V', '了', 'Số lượng + N', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '买', '了', '一件大衣', '我买了一件大衣。 Wǒ mǎi le yí jiàn dàyī.'],
        ['王明', '写', '了', '五十个汉字', '王明写了五十个汉字。 Wáng Míng xiě le wǔshí ge Hànzì.'],
        ['安娜', '唱', '了', '两个歌', '安娜唱了两个歌。 Ānnà chàng le liǎng ge gē.'],
        ['我们', '玩儿', '了', '一天', '我们玩儿了一天。 Wǒmen wánr le yì tiān.'],
        ['老师', '给', '了', '我一本书', '老师给了我一本书。 Lǎoshī gěi le wǒ yì běn shū.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Quên 了 khi kể việc đã xong có số lượng: ~~我昨天买三本书。~~ → **我昨天买了三本书。**',
        'Đặt 了 trước động từ theo thói quen "đã": ~~我了买三本书。~~ → **我买了三本书。**',
        'Với 去 + V, 了 thường theo động từ sau: ~~我去了买一本书。~~ → **我去买了一本书。**',
      ],
    },
    { t: 'rule', formula: 'S + V + 了 + số lượng + N', vi: '了 ngay sau động từ. Phía sau có số lượng thì câu mới trọn.' },
    { t: 'h', text: '② 了 ở cuối câu: báo một việc đã xảy ra' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + V + (O) + 了。',
          vi: 'Kể việc, không nhấn số lượng',
          examples: [
            { en: '{我|wǒ}{去|qù}{图书馆|túshūguǎn}{了|le}。', ro: 'Wǒ qù túshūguǎn le.', vi: 'Tôi đến thư viện rồi. (Tôi đã đến thư viện.)' },
            { en: '{他们|tāmen}{去|qù}{旅游|lǚyóu}{了|le}。', ro: 'Tāmen qù lǚyóu le.', vi: 'Họ đi du lịch rồi.' },
            { en: '{我|wǒ}{妈妈|māma}{上班|shàngbān}{了|le}。', ro: 'Wǒ māma shàngbān le.', vi: 'Mẹ tôi đi làm rồi.' },
            { en: '{老师|lǎoshī}{来|lái}{了|le}。', ro: 'Lǎoshī lái le.', vi: 'Cô giáo đến rồi.' },
          ],
        },
        {
          formula: 'Thời gian + S + V + 什么 + 了？',
          vi: 'Hỏi đã làm gì',
          examples: [
            { en: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua bạn làm gì?' },
            { en: '{你|nǐ}{买|mǎi}{什么|shénme}{了|le}？', ro: 'Nǐ mǎi shénme le?', vi: 'Bạn mua gì rồi?' },
            { en: '{你|nǐ}{刚才|gāngcái}{说|shuō}{什么|shénme}{了|le}？', ro: 'Nǐ gāngcái shuō shénme le?', vi: 'Vừa nãy bạn nói gì?' },
            { en: '{他|tā}{去|qù}{哪儿|nǎr}{了|le}？', ro: 'Tā qù nǎr le?', vi: 'Anh ấy đi đâu rồi?' },
          ],
        },
        {
          formula: 'S + 已经 + V + (O) + 了。',
          vi: 'Đã … rồi. Nhấn việc xong từ trước',
          examples: [
            { en: '{我|wǒ}{已经|yǐjīng}{吃饭|chīfàn}{了|le}。', ro: 'Wǒ yǐjīng chīfàn le.', vi: 'Tôi ăn cơm rồi.' },
            { en: '{他|tā}{已经|yǐjīng}{回家|huíjiā}{了|le}。', ro: 'Tā yǐjīng huíjiā le.', vi: 'Anh ấy về nhà rồi.' },
            { en: '{我们|wǒmen}{已经|yǐjīng}{买|mǎi}{票|piào}{了|le}。', ro: 'Wǒmen yǐjīng mǎi piào le.', vi: 'Chúng tôi mua vé rồi.' },
            { en: '{她|tā}{已经|yǐjīng}{起床|qǐchuáng}{了|le}。', ro: 'Tā yǐjīng qǐchuáng le.', vi: 'Cô ấy dậy rồi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**了** cuối câu gần với chữ "rồi" của tiếng Việt: nó báo cho người nghe biết có một việc đã xảy ra, hoặc tình hình đã khác trước. Bạn từng gặp nó trong 他工作了 tā gōngzuò le (Bài 12) và 我先走了 wǒ xiān zǒu le (Bài 11). Câu hỏi 做什么**了** bao giờ cũng để 了 ở cuối. Nói cho đủ, một câu có thể có cả hai chữ 了 (我学了两个小时了 wǒ xué le liǎng ge xiǎoshí le = học được hai tiếng rồi và còn học), khoá này để dành cho cấp sau.',
    },
    {
      t: 'table',
      caption: '了 sau động từ hay 了 cuối câu?',
      head: ['Muốn nói', 'Vị trí của 了', 'Ví dụ'],
      rows: [
        ['có số lượng, bao lâu, mấy lần', 'ngay sau động từ', '我买了两斤苹果。 Wǒ mǎi le liǎng jīn píngguǒ.'],
        ['chỉ báo là việc đã xảy ra', 'cuối câu', '我买苹果了。 Wǒ mǎi píngguǒ le.'],
        ['hỏi "đã làm gì"', 'cuối câu', '你买什么了？ Nǐ mǎi shénme le?'],
        ['tình hình đã đổi', 'cuối câu', '下雨了！ Xià yǔ le!'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你刚才去哪儿了？ Nǐ gāngcái qù nǎr le?', '我去商店了。 Wǒ qù shāngdiàn le.', '我没出去。 Wǒ méi chūqù.'],
        ['你昨天做什么了？ Nǐ zuótiān zuò shénme le?', '我去爬山了。 Wǒ qù pá shān le.', '我没做什么。 Wǒ méi zuò shénme.'],
        ['大伟呢？ Dàwěi ne?', '他已经回去了。 Tā yǐjīng huíqù le.', '他还没来呢。 Tā hái méi lái ne.'],
        ['你们吃什么了？ Nǐmen chī shénme le?', '我们吃面条儿了。 Wǒmen chī miàntiáor le.', '我们还没吃呢。 Wǒmen hái méi chī ne.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — thời gian + S + V + O + 了',
      head: ['Thời gian', 'S', 'V + O', '了', 'Câu hoàn chỉnh'],
      rows: [
        ['昨天', '我', '洗衣服', '了', '昨天我洗衣服了。 Zuótiān wǒ xǐ yīfu le.'],
        ['刚才', '安娜', '去商店', '了', '刚才安娜去商店了。 Gāngcái Ānnà qù shāngdiàn le.'],
        ['上个星期', '我们', '考试', '了', '上个星期我们考试了。 Shàng ge xīngqī wǒmen kǎoshì le.'],
        ['前天', '他', '回上海', '了', '前天他回上海了。 Qiántiān tā huí Shànghǎi le.'],
        ['今天早上', '我', '跑步', '了', '今天早上我跑步了。 Jīntiān zǎoshang wǒ pǎobù le.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Hỏi thiếu 了: ~~你昨天做什么？~~ người nghe vẫn hiểu, nhưng câu hỏi việc đã qua nên có **了**: **你昨天做什么了？**',
        'Dịch "đã" bằng một chữ đứng trước động từ rồi thôi: ~~我已经吃饭。~~ → **我已经吃饭了。**',
        'Nghĩ 了 chỉ là "quá khứ": 下雨了！ Xià yǔ le! nói lúc trời **vừa bắt đầu** mưa, tình hình vừa đổi.',
      ],
    },
    { t: 'rule', formula: 'S + V + (O) + 了 · 已经 + V + (O) + 了', vi: '了 cuối câu ≈ "rồi": báo việc đã xảy ra hoặc tình hình đã đổi.' },
    { t: 'h', text: '③ 没(有) + V: không làm, chưa làm' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 没 (没有) + V + (O)。',
          vi: 'Đã không làm. Bỏ 了',
          examples: [
            { en: '{我|wǒ}{昨天|zuótiān}{没|méi}{上课|shàngkè}。', ro: 'Wǒ zuótiān méi shàngkè.', vi: 'Hôm qua tôi không đi học.' },
            { en: '{她|tā}{没|méi}{买|mǎi}{衣服|yīfu}。', ro: 'Tā méi mǎi yīfu.', vi: 'Cô ấy không mua quần áo.' },
            { en: '{我们|wǒmen}{没有|méiyǒu}{去|qù}{上海|Shànghǎi}。', ro: 'Wǒmen méiyǒu qù Shànghǎi.', vi: 'Chúng tôi không đi Thượng Hải.' },
            { en: '{我|wǒ}{没|méi}{看见|kànjiàn}{你|nǐ}{的|de}{书包|shūbāo}。', ro: 'Wǒ méi kànjiàn nǐ de shūbāo.', vi: 'Tôi không thấy cặp của bạn.' },
          ],
        },
        {
          formula: 'S + 还没 + V + (O) + (呢)。',
          vi: 'Vẫn chưa làm, có thể sẽ làm',
          examples: [
            { en: '{我|wǒ}{还|hái}{没|méi}{吃|chī}{早饭|zǎofàn}{呢|ne}。', ro: 'Wǒ hái méi chī zǎofàn ne.', vi: 'Tôi vẫn chưa ăn sáng.' },
            { en: '{他|tā}{还|hái}{没|méi}{起床|qǐchuáng}。', ro: 'Tā hái méi qǐchuáng.', vi: 'Anh ấy vẫn chưa dậy.' },
            { en: '{老师|lǎoshī}{还|hái}{没|méi}{来|lái}{呢|ne}。', ro: 'Lǎoshī hái méi lái ne.', vi: 'Cô giáo vẫn chưa đến.' },
            { en: '{我|wǒ}{还|hái}{没|méi}{找到|zhǎodào}{工作|gōngzuò}。', ro: 'Wǒ hái méi zhǎodào gōngzuò.', vi: 'Tôi vẫn chưa tìm được việc.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Đây là chỗ người Việt sai nhiều nhất trong bài. Phủ định việc đã qua dùng **没**, và khi đã có 没 thì **không còn 了** của điểm ① và ②: 我去了 → 我**没去**. Chữ **不** thì nói về ý muốn, thói quen hoặc việc sắp tới. So sánh: 我不去 wǒ bú qù (tôi không đi, không muốn đi), 我没去 wǒ méi qù (tôi đã không đi). Thêm **还** thành "vẫn chưa". Chữ 呢 cuối câu làm giọng mềm, bỏ đi cũng đúng.',
    },
    {
      t: 'table',
      caption: '不 hay 没?',
      head: ['Câu', 'Nghĩa', 'Vì sao'],
      rows: [
        ['我明天不去。 Wǒ míngtiān bú qù.', 'Mai tôi không đi.', 'việc sắp tới, ý định'],
        ['我昨天没去。 Wǒ zuótiān méi qù.', 'Hôm qua tôi không đi.', 'việc đã qua'],
        ['他不喝茶。 Tā bù hē chá.', 'Anh ấy không uống trà.', 'thói quen'],
        ['他今天没喝茶。 Tā jīntiān méi hē chá.', 'Hôm nay anh ấy không uống trà.', 'chuyện của hôm nay, đã qua'],
        ['昨天不冷。 Zuótiān bù lěng.', 'Hôm qua không lạnh.', 'tính từ vẫn dùng 不'],
        ['我还没吃呢。 Wǒ hái méi chī ne.', 'Tôi chưa ăn.', 'chưa xảy ra'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你做作业了吗？ Nǐ zuò zuòyè le ma?', '做了。 Zuò le.', '还没做呢。 Hái méi zuò ne.'],
        ['昨天你去爬山了吗？ Zuótiān nǐ qù pá shān le ma?', '去了，很好玩儿。 Qù le, hěn hǎowánr.', '没去，昨天下雨。 Méi qù, zuótiān xià yǔ.'],
        ['你看见安娜了吗？ Nǐ kànjiàn Ānnà le ma?', '看见了，她在图书馆。 Kànjiàn le, tā zài túshūguǎn.', '没看见。 Méi kànjiàn.'],
        ['他回来了没有？ Tā huílái le méiyǒu?', '回来了。 Huílái le.', '还没回来。 Hái méi huílái.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — từ câu có 了 sang câu có 没',
      head: ['Câu khẳng định', 'Bỏ 了, thêm 没', 'Nghĩa của câu phủ định'],
      rows: [
        ['我买了两本书。 Wǒ mǎi le liǎng běn shū.', '我没买书。 Wǒ méi mǎi shū.', 'Tôi không mua sách.'],
        ['她去上课了。 Tā qù shàngkè le.', '她没去上课。 Tā méi qù shàngkè.', 'Cô ấy không đi học.'],
        ['我找到手机了。 Wǒ zhǎodào shǒujī le.', '我没找到手机。 Wǒ méi zhǎodào shǒujī.', 'Tôi không tìm thấy điện thoại.'],
        ['他吃早饭了。 Tā chī zǎofàn le.', '他还没吃早饭呢。 Tā hái méi chī zǎofàn ne.', 'Anh ấy chưa ăn sáng.'],
        ['我们看电影了。 Wǒmen kàn diànyǐng le.', '我们没看电影。 Wǒmen méi kàn diànyǐng.', 'Chúng tôi không xem phim.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Giữ 了 khi có 没: ~~我没去了。~~ → **我没去。**',
        'Dùng 不 cho việc đã qua: ~~我昨天不上课。~~ khi muốn nói "hôm qua tôi không đi học" → **我昨天没上课。**',
        'Phủ định 有 bằng 不: ~~我不有时间。~~ → **我没有时间。** (Bài 4)',
        'Nói "chưa" thiếu 没: ~~我还吃饭呢。~~ → **我还没吃饭呢。** (Câu trước có nghĩa "tôi còn đang ăn".)',
      ],
    },
    { t: 'rule', formula: 'S + 没 + V + (O) · S + 还没 + V + (O) + 呢', vi: 'Có 没 thì bỏ 了. 不 cho ý muốn, thói quen, tương lai; 没 cho việc đã qua hoặc chưa xảy ra.' },
    { t: 'h', text: '④ …了吗？ và …了没有？: … chưa?' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + V + (O) + 了吗？',
          vi: 'Đã … chưa? Có … không?',
          examples: [
            { en: '{你|nǐ}{吃饭|chīfàn}{了|le}{吗|ma}？', ro: 'Nǐ chīfàn le ma?', vi: 'Bạn ăn cơm chưa?' },
            { en: '{他|tā}{来|lái}{了|le}{吗|ma}？', ro: 'Tā lái le ma?', vi: 'Anh ấy đến chưa?' },
            { en: '{你们|nǐmen}{考试|kǎoshì}{了|le}{吗|ma}？', ro: 'Nǐmen kǎoshì le ma?', vi: 'Các bạn thi chưa?' },
            { en: '{你|nǐ}{看见|kànjiàn}{我|wǒ}{的|de}{雨伞|yǔsǎn}{了|le}{吗|ma}？', ro: 'Nǐ kànjiàn wǒ de yǔsǎn le ma?', vi: 'Bạn có thấy ô của tôi không?' },
          ],
        },
        {
          formula: 'S + V + (O) + 了没有？',
          vi: 'Cùng nghĩa, thân mật, hay dùng khi nói',
          examples: [
            { en: '{你|nǐ}{做|zuò}{作业|zuòyè}{了|le}{没有|méiyǒu}？', ro: 'Nǐ zuò zuòyè le méiyǒu?', vi: 'Bạn làm bài tập chưa?' },
            { en: '{你|nǐ}{买|mǎi}{票|piào}{了|le}{没有|méiyǒu}？', ro: 'Nǐ mǎi piào le méiyǒu?', vi: 'Bạn mua vé chưa?' },
            { en: '{她|tā}{起床|qǐchuáng}{了|le}{没有|méiyǒu}？', ro: 'Tā qǐchuáng le méiyǒu?', vi: 'Cô ấy dậy chưa?' },
            { en: '{你|nǐ}{找到|zhǎodào}{了|le}{没有|méiyǒu}？', ro: 'Nǐ zhǎodào le méiyǒu?', vi: 'Bạn tìm thấy chưa?' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt hỏi "ăn cơm **chưa**?", tiếng Trung hỏi "ăn cơm **了 吗**?" hoặc "ăn cơm **了 没有**?". Hai câu cùng nghĩa, không dùng cả 吗 lẫn 没有 một lúc. Đáp có: lặp động từ + **了** (吃了。 Chī le.). Đáp không: **没有**, hoặc **没 + động từ** (没吃。 Méi chī.). Đáp chưa: **还没呢**. Đừng đáp 是 hay 不.',
    },
    {
      t: 'table',
      caption: 'Hỏi và đáp ngắn',
      head: ['Câu hỏi', 'Rồi', 'Không', 'Chưa'],
      rows: [
        ['你吃饭了吗？ Nǐ chīfàn le ma?', '吃了。 Chī le.', '没吃。 Méi chī.', '还没呢。 Hái méi ne.'],
        ['他来了没有？ Tā lái le méiyǒu?', '来了。 Lái le.', '没来。 Méi lái.', '还没来呢。 Hái méi lái ne.'],
        ['你买票了吗？ Nǐ mǎi piào le ma?', '买了。 Mǎi le.', '没买。 Méi mǎi.', '还没买呢。 Hái méi mǎi ne.'],
        ['她回去了没有？ Tā huíqù le méiyǒu?', '回去了。 Huíqù le.', '没有。 Méiyǒu.', '还没回去。 Hái méi huíqù.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + V + O + 了 + 吗 / 没有',
      head: ['S', 'V + O', '了', '吗 / 没有', 'Câu hoàn chỉnh'],
      rows: [
        ['你', '洗衣服', '了', '吗', '你洗衣服了吗？ Nǐ xǐ yīfu le ma?'],
        ['王明', '拿书', '了', '没有', '王明拿书了没有？ Wáng Míng ná shū le méiyǒu?'],
        ['你们', '买礼物', '了', '没有', '你们买礼物了没有？ Nǐmen mǎi lǐwù le méiyǒu?'],
        ['李老师', '上课', '了', '吗', '李老师上课了吗？ Lǐ lǎoshī shàngkè le ma?'],
        ['你', '带雨伞', '了', '吗', '你带雨伞了吗？ Nǐ dài yǔsǎn le ma?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Dùng cả hai: ~~你吃饭了没有吗？~~ → **你吃饭了没有？** hoặc **你吃饭了吗？**',
        'Đáp 不 cho câu hỏi việc đã qua: ~~不，我不吃。~~ → **没有，我没吃。**',
        'Dùng mẫu 做不做 cho việc đã qua: ~~你昨天去不去？~~ → **你昨天去了吗？** / **你昨天去了没有？**',
      ],
    },
    { t: 'rule', formula: 'S + V + (O) + 了吗？ = S + V + (O) + 了没有？', vi: 'Đáp: V + 了 · 没有 / 没 + V · 还没呢.' },
    { t: 'h', text: '⑤ Khi nào không cần 了, và kể việc theo thứ tự' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Thói quen, dù ở quá khứ: 每天 / 常常 + V',
          vi: 'Không có 了',
          examples: [
            { en: '{去年|qùnián}{我|wǒ}{每天|měi tiān}{都|dōu}{跑步|pǎobù}。', ro: 'Qùnián wǒ měi tiān dōu pǎobù.', vi: 'Năm ngoái ngày nào tôi cũng chạy bộ.' },
            { en: '{他|tā}{常常|chángcháng}{忘|wàng}{东西|dōngxi}。', ro: 'Tā chángcháng wàng dōngxi.', vi: 'Anh ấy hay quên đồ.' },
            { en: '{我|wǒ}{在|zài}{河内|Hénèi}{的|de}{时候|shíhou}{常常|chángcháng}{去|qù}{游泳|yóuyǒng}。', ro: 'Wǒ zài Hénèi de shíhou chángcháng qù yóuyǒng.', vi: 'Lúc ở Hà Nội tôi thường đi bơi.' },
            { en: '{她|tā}{每天|měi tiān}{七|qī}{点|diǎn}{起床|qǐchuáng}。', ro: 'Tā měi tiān qī diǎn qǐchuáng.', vi: 'Ngày nào cô ấy cũng bảy giờ dậy.' },
          ],
        },
        {
          formula: '是, 在, 喜欢, 想, 觉得, tính từ',
          vi: 'Trạng thái, không phải việc làm xong',
          examples: [
            { en: '{昨天|zuótiān}{是|shì}{星期天|xīngqītiān}。', ro: 'Zuótiān shì xīngqītiān.', vi: 'Hôm qua là Chủ nhật.' },
            { en: '{去年|qùnián}{我|wǒ}{在|zài}{河内|Hénèi}。', ro: 'Qùnián wǒ zài Hénèi.', vi: 'Năm ngoái tôi ở Hà Nội.' },
            { en: '{昨天|zuótiān}{很|hěn}{冷|lěng}。', ro: 'Zuótiān hěn lěng.', vi: 'Hôm qua lạnh.' },
            { en: '{我|wǒ}{觉得|juéde}{那|nà}{个|ge}{电影|diànyǐng}{很|hěn}{好看|hǎokàn}。', ro: 'Wǒ juéde nà ge diànyǐng hěn hǎokàn.', vi: 'Tôi thấy bộ phim đó hay.' },
          ],
        },
        {
          formula: '先 + V…，然后 + V… (了)。',
          vi: 'Kể hai việc nối nhau',
          examples: [
            { en: '{我|wǒ}{先|xiān}{吃|chī}{早饭|zǎofàn}，{然后|ránhòu}{去|qù}{上课|shàngkè}。', ro: 'Wǒ xiān chī zǎofàn, ránhòu qù shàngkè.', vi: 'Tôi ăn sáng trước, sau đó đi học.' },
            { en: '{我们|wǒmen}{先|xiān}{去|qù}{书店|shūdiàn}，{然后|ránhòu}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒmen xiān qù shūdiàn, ránhòu qù kàn diànyǐng le.', vi: 'Chúng tôi đến hiệu sách trước, sau đó đi xem phim.' },
            { en: '{她|tā}{先|xiān}{洗|xǐ}{衣服|yīfu}，{然后|ránhòu}{做饭|zuòfàn}{了|le}。', ro: 'Tā xiān xǐ yīfu, ránhòu zuòfàn le.', vi: 'Cô ấy giặt quần áo trước, sau đó nấu ăn.' },
            { en: '{你|nǐ}{先|xiān}{做|zuò}{作业|zuòyè}，{然后|ránhòu}{玩儿|wánr}。', ro: 'Nǐ xiān zuò zuòyè, ránhòu wánr.', vi: 'Bạn làm bài tập trước, rồi chơi.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**了 không phải là dấu "quá khứ"**. Nó báo một việc **làm xong** hoặc một thay đổi. Vì vậy chuyện năm ngoái mà là thói quen (每天, 常常) hay trạng thái (是, 在, 冷, 喜欢) thì không cần 了; từ chỉ thời gian đã đủ rõ. Khi kể chuỗi việc, đừng rải 了 vào từng động từ. Câu nghe tự nhiên khi 了 nằm ở việc có số lượng hoặc ở cuối cả chuỗi. **然后** nối việc sau; ở Bài 11 bạn dùng 再 cho việc sẽ làm, còn 然后 dùng được cho cả việc đã làm.',
    },
    {
      t: 'table',
      caption: 'Có 了 hay không?',
      head: ['Câu tiếng Việt', 'Câu tiếng Trung', '了?'],
      rows: [
        ['Năm ngoái tôi là học sinh.', '去年我是学生。 Qùnián wǒ shì xuésheng.', 'không: 是'],
        ['Hôm qua rất nóng.', '昨天很热。 Zuótiān hěn rè.', 'không: tính từ'],
        ['Hôm qua tôi mua một cái ô.', '昨天我买了一把雨伞。 Zuótiān wǒ mǎi le yì bǎ yǔsǎn.', 'có: việc xong, có số lượng'],
        ['Năm ngoái tôi thường leo núi.', '去年我常常爬山。 Qùnián wǒ chángcháng pá shān.', 'không: thói quen'],
        ['Tuần trước tôi leo núi một lần.', '上个星期我爬了一次山。 Shàng ge xīngqī wǒ pá le yí cì shān.', 'có: có số lần'],
        ['Hôm qua tôi ở nhà.', '昨天我在家。 Zuótiān wǒ zài jiā.', 'không: 在'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + 先 + việc 1，然后 + việc 2',
      head: ['S', '先 + việc 1', '然后 + việc 2', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '先买票', '然后上车了', '我先买票，然后上车了。 Wǒ xiān mǎi piào, ránhòu shàngchē le.'],
        ['兰兰', '先去图书馆', '然后回宿舍了', '兰兰先去图书馆，然后回宿舍了。 Lánlan xiān qù túshūguǎn, ránhòu huí sùshè le.'],
        ['我们', '先吃饭', '然后去玩儿了', '我们先吃饭，然后去玩儿了。 Wǒmen xiān chīfàn, ránhòu qù wánr le.'],
        ['他', '先洗衣服', '然后看电视了', '他先洗衣服，然后看电视了。 Tā xiān xǐ yīfu, ránhòu kàn diànshì le.'],
        ['你', '先写汉字', '然后读', '你先写汉字，然后读。 Nǐ xiān xiě Hànzì, ránhòu dú.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Gắn 了 vào thói quen: ~~去年我每天跑步了。~~ → **去年我每天都跑步。**',
        'Gắn 了 vào 是, 在: ~~昨天是了星期天。~~ → **昨天是星期天。**',
        'Gắn 了 sau 喜欢, 觉得 khi chỉ nói cảm nhận: ~~我觉得了很好看。~~ → **我觉得很好看。**',
        'Viết tính từ quá khứ với 了: ~~昨天很冷了。~~ → **昨天很冷。**',
      ],
    },
    { t: 'rule', formula: 'Thói quen, trạng thái, tính từ: không 了 · 先 + V1，然后 + V2', vi: '了 đánh dấu việc đã xong, không đánh dấu thời quá khứ.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 15 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Hôm qua bạn làm gì?', '你昨天做什么了？', 'Khác: cuối câu có 了.'],
        ['Tôi mua hai quyển sách.', '我买了两本书。', 'Khác: 了 sau động từ.'],
        ['Tôi ăn cơm rồi.', '我吃饭了。', 'Giống: 了 ≈ rồi.'],
        ['Hôm qua tôi không đi học.', '我昨天没上课。', 'Khác: 没, không phải 不.'],
        ['Tôi chưa ăn.', '我还没吃呢。', 'Khác: 还没…呢 gộp thành "chưa".'],
        ['Bạn ăn cơm chưa?', '你吃饭了吗？', 'Khác: hỏi bằng 了吗.'],
        ['Năm ngoái ngày nào tôi cũng chạy bộ.', '去年我每天都跑步。', 'Giống: không có dấu quá khứ.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 15' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', 'V + 了 + số lượng + N', '我买了三本书。', 'Việc xong, có số lượng'],
        ['②', 'V + (O) + 了', '我去图书馆了。', 'Báo việc đã xảy ra'],
        ['③', '没 + V · 还没 + V + 呢', '我没去。我还没吃呢。', 'Không làm, chưa làm'],
        ['④', '…了吗？ / …了没有？', '你吃饭了没有？', 'Hỏi … chưa'],
        ['⑤', 'không 了 · 先…，然后…', '去年我每天都跑步。', 'Thói quen, trạng thái; kể thứ tự'],
      ],
    },
    {
      t: 'build',
      id: 'b15-np-ghep',
      title: 'Ghép câu — Bài 15',
      items: [
        { vi: 'Hôm qua bạn làm gì?', chips: ['{你|nǐ}', '{昨天|zuótiān}', '{做|zuò}', '{什么|shénme}', '{了|le}', '{吗|ma}'], answer: ['{你|nǐ}', '{昨天|zuótiān}', '{做|zuò}', '{什么|shénme}', '{了|le}'], alt: [['{昨天|zuótiān}', '{你|nǐ}', '{做|zuò}', '{什么|shénme}', '{了|le}']], ro: 'Nǐ zuótiān zuò shénme le?' },
        { vi: 'Tôi mua ba quyển sách.', chips: ['{我|wǒ}', '{买|mǎi}', '{了|le}', '{三|sān}', '{本|běn}', '{书|shū}', '{没|méi}'], answer: ['{我|wǒ}', '{买|mǎi}', '{了|le}', '{三|sān}', '{本|běn}', '{书|shū}'], ro: 'Wǒ mǎi le sān běn shū.' },
        { vi: 'Hôm qua tôi không đi học.', chips: ['{我|wǒ}', '{昨天|zuótiān}', '{没|méi}', '{上课|shàngkè}', '{了|le}'], answer: ['{我|wǒ}', '{昨天|zuótiān}', '{没|méi}', '{上课|shàngkè}'], alt: [['{昨天|zuótiān}', '{我|wǒ}', '{没|méi}', '{上课|shàngkè}']], ro: 'Wǒ zuótiān méi shàngkè.' },
        { vi: 'Tôi vẫn chưa ăn sáng.', chips: ['{我|wǒ}', '{还|hái}', '{没|méi}', '{吃|chī}', '{早饭|zǎofàn}', '{呢|ne}', '{了|le}'], answer: ['{我|wǒ}', '{还|hái}', '{没|méi}', '{吃|chī}', '{早饭|zǎofàn}', '{呢|ne}'], ro: 'Wǒ hái méi chī zǎofàn ne.' },
        { vi: 'Bạn mua vé chưa?', chips: ['{你|nǐ}', '{买|mǎi}', '{票|piào}', '{了|le}', '{没有|méiyǒu}', '{吗|ma}'], answer: ['{你|nǐ}', '{买|mǎi}', '{票|piào}', '{了|le}', '{没有|méiyǒu}'], ro: 'Nǐ mǎi piào le méiyǒu?' },
        { vi: 'Anh ấy đã về nhà rồi.', chips: ['{他|tā}', '{已经|yǐjīng}', '{回家|huíjiā}', '{了|le}', '{没|méi}'], answer: ['{他|tā}', '{已经|yǐjīng}', '{回家|huíjiā}', '{了|le}'], ro: 'Tā yǐjīng huíjiā le.' },
        { vi: 'Các bạn đi mấy ngày?', chips: ['{你们|nǐmen}', '{去|qù}', '{了|le}', '{几|jǐ}', '{天|tiān}', '{吗|ma}'], answer: ['{你们|nǐmen}', '{去|qù}', '{了|le}', '{几|jǐ}', '{天|tiān}'], ro: 'Nǐmen qù le jǐ tiān?' },
        { vi: 'Tôi không thấy cặp của bạn.', chips: ['{我|wǒ}', '{没|méi}', '{看见|kànjiàn}', '{你|nǐ}', '{的|de}', '{书包|shūbāo}', '{了|le}'], answer: ['{我|wǒ}', '{没|méi}', '{看见|kànjiàn}', '{你|nǐ}', '{的|de}', '{书包|shūbāo}'], ro: 'Wǒ méi kànjiàn nǐ de shūbāo.' },
        { vi: 'Chúng tôi ăn cơm trước, sau đó đi xem phim.', chips: ['{我们|wǒmen}', '{先|xiān}', '{吃饭|chīfàn}', '{然后|ránhòu}', '{去|qù}', '{看|kàn}', '{电影|diànyǐng}', '{了|le}', '{没|méi}'], answer: ['{我们|wǒmen}', '{先|xiān}', '{吃饭|chīfàn}', '{然后|ránhòu}', '{去|qù}', '{看|kàn}', '{电影|diànyǐng}', '{了|le}'], ro: 'Wǒmen xiān chīfàn ránhòu qù kàn diànyǐng le.' },
        { vi: 'Năm ngoái ngày nào tôi cũng chạy bộ.', chips: ['{去年|qùnián}', '{我|wǒ}', '{每天|měi tiān}', '{都|dōu}', '{跑步|pǎobù}', '{了|le}'], answer: ['{去年|qùnián}', '{我|wǒ}', '{每天|měi tiān}', '{都|dōu}', '{跑步|pǎobù}'], alt: [['{我|wǒ}', '{去年|qùnián}', '{每天|měi tiān}', '{都|dōu}', '{跑步|pǎobù}']], ro: 'Qùnián wǒ měi tiān dōu pǎobù.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b15-np-dien',
      title: 'Điền một từ vào （　）: 了 · 没 · 不 · 吗 · 没有 · 还 · 已经 · 然后 · 次 · 刚才',
      kind: 'fill',
      grammar: 'V + 了 · 没 + V (bỏ 了) · …了吗 / 了没有',
      items: [
        { q: '{我|wǒ}{昨天|zuótiān}{买|mǎi}（　）{一|yí}{件|jiàn}{衣服|yīfu}。', answers: ['了'], hint: 'Việc đã xong' },
        { q: '{他|tā}{很|hěn}{忙|máng}，{昨天|zuótiān}（　）{上课|shàngkè}。 (KHÔNG đi học)', answers: ['没', '没有'], hint: 'Phủ định việc đã qua' },
        { q: '{我|wǒ}{明天|míngtiān}（　）{去|qù}，{我|wǒ}{有|yǒu}{事|shì}。 (KHÔNG đi)', answers: ['不'], hint: 'Việc sắp tới' },
        { q: '{你|nǐ}{吃饭|chīfàn}{了|le}（　）？ (một chữ)', answers: ['吗', '没'], hint: 'Từ để hỏi cuối câu, một chữ' },
        { q: '{你|nǐ}{做|zuò}{作业|zuòyè}{了|le}（　）？ (hai chữ, không dùng 吗)', answers: ['没有'], hint: 'Thay cho 吗' },
        { q: '{老师|lǎoshī}（　）{没|méi}{来|lái}{呢|ne}。 (VẪN chưa đến)', answers: ['还'], hint: 'Đi với 没…呢' },
        { q: '{我|wǒ}（　）{吃饭|chīfàn}{了|le}。 (ĐÃ … rồi, hai chữ)', answers: ['已经'], hint: 'Đi với 了 ở cuối' },
        { q: '{我|wǒ}{先|xiān}{去|qù}{书店|shūdiàn}，（　）{回|huí}{宿舍|sùshè}{了|le}。 (SAU ĐÓ)', answers: ['然后'], hint: 'Nối việc thứ hai' },
        { q: '{这|zhè}{是|shì}{我|wǒ}{第一|dì yī}（　）{来|lái}{北京|Běijīng}。 (LẦN)', answers: ['次'], hint: 'Lượng từ chỉ số lần' },
        { q: '{你|nǐ}（　）{去|qù}{哪儿|nǎr}{了|le}？ (VỪA NÃY)', answers: ['刚才'], hint: 'Cách đây ít phút' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 15',
      items: [
        m('"Tôi mua hai quyển sách." (đã mua) Câu nào đúng?', ['我了买两本书。', '我买两了本书。', '我买了两本书。', '我没买了两本书。'], 2, '了 đứng ngay sau động từ, trước số lượng.'),
        m('"Hôm qua tôi không đi thư viện." Câu nào đúng?', ['我昨天没去图书馆。', '我昨天没去图书馆了。', '我昨天去不图书馆。', '我昨天别去图书馆。'], 0, '没 + động từ, bỏ 了. 别 là "đừng".'),
        m('"Bạn ăn cơm chưa?" Câu nào đúng?', ['你吃饭了没有吗？', '你没有吃饭了？', '你吃饭没了有？', '你吃饭了没有？'], 3, '了没有 đã là câu hỏi, không thêm 吗.'),
        m('Hỏi 他来了吗？ Anh ấy chưa đến. Đáp:', ['不来了呢。', '还没呢。', '还不呢。', '没了呢。'], 1, 'Chưa = 还没(来)呢.'),
        m('Câu nào **sai**?', ['我没看见他。', '我没看见了他。', '我看见他了。', '我看见他了吗？'], 1, 'Có 没 thì bỏ 了.'),
        m('"Năm ngoái tôi thường đi bơi." Câu nào đúng?', ['去年我常常去游泳了一次。', '去年我去了常常游泳。', '去年我没常常游泳了。', '去年我常常去游泳。'], 3, 'Thói quen thì không dùng 了.'),
        m('"Họ đi ba ngày." (đã đi) Câu nào đúng?', ['他们去了三天。', '他们三天了去。', '他们去三了天。', '他们没去了三天。'], 0, 'V + 了 + thời gian kéo dài.'),
        m('Trời vừa đổ mưa, bạn nói:', ['没下雨了！', '下了雨吗！', '下雨了！', '雨下没有！'], 2, '了 cuối câu báo tình hình vừa đổi.'),
        m('"Hôm qua rất lạnh." Câu nào đúng?', ['昨天很冷过了。', '昨天没冷了。', '昨天冷了很。', '昨天很冷。'], 3, 'Tính từ tả trạng thái đã qua, không cần 了.'),
        m('"Tôi về ký túc xá trước, sau đó đi ăn." Câu nào đúng?', ['我然后回宿舍，先去吃饭了。', '先然后我回宿舍，去吃饭了。', '我先回宿舍，然后去吃饭了。', '我回先宿舍，去然后吃饭了。'], 2, '先 + việc trước, 然后 + việc sau.'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b15-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 15 — 12 chữ: 了 山 电 衣 次 时 进 间 玩 服 洗 送',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán trong chuyện hằng ngày; phân biệt chắc các cặp 了 – 子, 时 – 明, 间 – 问, 进 – 送.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 15. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        'Bạn đã **nói** nhiều chữ này từ lâu: 衣**服**, **时间**, **电**话, 好**玩**儿, **洗**手间. Hôm nay gắn mặt chữ vào âm.',
        '**Bộ 辶** (đường đi) có trong **进, 送** (và 还, 这, 远, 近 đã học): viết phần trên trước, 辶 viết sau cùng.',
        '**了** chỉ có 2 nét mà câu nào kể chuyện cũ cũng gặp.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 15',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['了', 'le', 'LIỄU', '乙 (ất — nét gập)', '2', 'trợ từ: đã … rồi', '买了 · 太好了'],
        ['山', 'shān', 'SƠN', '山 (sơn — núi)', '3', 'núi', '爬山'],
        ['电', 'diàn', 'ĐIỆN', '田 (điền — ruộng)', '5', 'điện', '电影 · 电话 · 电脑'],
        ['衣', 'yī', 'Y', '衣 (y — áo)', '6', 'áo', '衣服 · 大衣'],
        ['次', 'cì', 'THỨ', '欠 (khiếm — há miệng)', '6', 'lần', '第一次'],
        ['时', 'shí', 'THỜI', '日 (nhật — mặt trời)', '7', 'giờ, thời gian', '时间 · 小时'],
        ['进', 'jìn', 'TIẾN', '辶 (sước — đường đi)', '7', 'vào', '请进'],
        ['间', 'jiān', 'GIAN', '门 (môn — cửa)', '7', 'khoảng, gian (phòng)', '时间 · 房间'],
        ['玩', 'wán', 'NGOẠN', '王 (ngọc — viên ngọc)', '8', 'chơi', '玩儿 · 好玩儿'],
        ['服', 'fú', 'PHỤC', '月 (nguyệt — trăng)', '8', 'quần áo', '衣服'],
        ['洗', 'xǐ', 'TẨY', '氵 (thuỷ — nước)', '9', 'rửa, giặt', '洗衣服 · 洗手间'],
        ['送', 'sòng', 'TỐNG', '辶 (sước — đường đi)', '9', 'tặng, tiễn', '送礼物'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**了**: giống chữ 子 mất hai tay, việc đã **xong**, buông tay.',
        '**山**: ba đỉnh **núi**, đỉnh giữa cao nhất.',
        '**电**: con diều có đuôi cong gặp tia sét, có **điện**.',
        '**衣**: cổ áo ở trên, hai vạt áo ở dưới.',
        '**次** = **冫** + **欠** (há miệng): há miệng ngáp hết **lần** này tới lần khác.',
        '**时** = **日** (mặt trời) + **寸** (tấc): đo bóng mặt trời từng tấc để biết **giờ**.',
        '**进** = **井** (cái giếng) + **辶** (đi): đi **vào** sân có giếng.',
        '**间** = **门** (cửa) + **日** (mặt trời): nắng lọt qua **khoảng** giữa hai cánh cửa.',
        '**玩** = **王** (viên ngọc) + **元** (gợi âm yuán): cầm viên ngọc mà **chơi**.',
        '**服**: bên trái là 月, bên phải là bàn tay đang chỉnh **quần áo**.',
        '**洗** = **氵** (nước) + **先** (gợi âm xiān): dùng nước trước đã, để **rửa**.',
        '**送** = **关** + **辶** (đi): đi ra tới cửa để **tiễn**, đưa **tặng**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**了 ↔ 子**: 子 (con) có nét ngang cắt qua. 了 không có.',
        '**时 ↔ 明**: cùng có 日 bên trái. 时 có 寸, 明 có 月.',
        '**间 ↔ 问 ↔ 门**: trong cửa có 日 là 间 (khoảng), có 口 là 问 (hỏi), không có gì là 门 (cửa).',
        '**进 ↔ 送 ↔ 近**: cùng có 辶. Bên trên lần lượt là 井, 关, 斤.',
        '**服 ↔ 朋**: cùng có 月 bên trái. 朋 (bạn) có hai chữ 月.',
        '**洗 ↔ 先**: thêm 氵 thành 洗 (rửa). 先 (trước) học ở Bài 11.',
      ],
    },
    {
      t: 'readkanji',
      id: 'b15-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 了 đọc nhẹ le; 没 đọc méi), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{我|wǒ}{买|mǎi}{了|le}{两|liǎng}{本|běn}{书|shū}。', ro: 'Wǒ mǎi le liǎng běn shū.', vi: 'Tôi mua hai quyển sách.' },
        { text: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua bạn làm gì?' },
        { text: '{我|wǒ}{没|méi}{去|qù}{学校|xuéxiào}。', ro: 'Wǒ méi qù xuéxiào.', vi: 'Tôi không đến trường.' },
        { text: '{请|qǐng}{进|jìn}！', ro: 'Qǐng jìn!', vi: 'Mời vào!' },
        { text: '{她|tā}{洗|xǐ}{了|le}{三|sān}{件|jiàn}{衣服|yīfu}。', ro: 'Tā xǐ le sān jiàn yīfu.', vi: 'Cô ấy giặt ba cái áo.' },
        { text: '{我们|wǒmen}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒmen qù kàn diànyǐng le.', vi: 'Chúng tôi đi xem phim.' },
        { text: '{你|nǐ}{吃饭|chīfàn}{了|le}{吗|ma}？', ro: 'Nǐ chīfàn le ma?', vi: 'Bạn ăn cơm chưa?' },
        { text: '{我|wǒ}{没有|méiyǒu}{时间|shíjiān}。', ro: 'Wǒ méiyǒu shíjiān.', vi: 'Tôi không có thời gian.' },
        { text: '{他|tā}{送|sòng}{了|le}{我|wǒ}{一|yì}{本|běn}{书|shū}。', ro: 'Tā sòng le wǒ yì běn shū.', vi: 'Anh ấy tặng tôi một quyển sách.' },
        { text: '{这|zhè}{是|shì}{我|wǒ}{第一|dì yī}{次|cì}{来|lái}{北京|Běijīng}。', ro: 'Zhè shì wǒ dì yī cì lái Běijīng.', vi: 'Đây là lần đầu tôi đến Bắc Kinh.' },
        { text: '{那儿|nàr}{很|hěn}{好玩儿|hǎowánr}。', ro: 'Nàr hěn hǎowánr.', vi: 'Chỗ đó chơi vui.' },
        { text: '{我|wǒ}{在|zài}{房间|fángjiān}{里|li}。', ro: 'Wǒ zài fángjiān li.', vi: 'Tôi ở trong phòng.' },
        { text: '{昨天|zuótiān}{我|wǒ}{学|xué}{了|le}{两|liǎng}{个|ge}{小时|xiǎoshí}。', ro: 'Zuótiān wǒ xué le liǎng ge xiǎoshí.', vi: 'Hôm qua tôi học hai tiếng.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['山水', 'shānshuǐ', 'SƠN THUỶ', 'núi non sông nước (từ mở rộng)'],
        ['电车', 'diànchē', 'ĐIỆN XA', 'tàu điện, xe điện (từ mở rộng)'],
        ['毛衣', 'máoyī', 'MAO Y', 'áo len (từ mở rộng)'],
        ['名次', 'míngcì', 'DANH THỨ', 'thứ hạng (từ mở rộng)'],
        ['小时', 'xiǎoshí', 'TIỂU THỜI', 'tiếng đồng hồ (Bài 7)'],
        ['进来', 'jìnlái', 'TIẾN LAI', 'đi vào đây'],
        ['中间', 'zhōngjiān', 'TRUNG GIAN', 'ở giữa (Bài 10)'],
        ['送行', 'sòngxíng', 'TỐNG HÀNH', 'tiễn lên đường (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b15-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn kể chuyện đã qua của Lan, Vương Minh và Đại Vĩ. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{昨天|zuótiān}{是|shì}{星期天|xīngqītiān}，{天气|tiānqì}{很|hěn}{好|hǎo}。{我|wǒ}{和|hé}{安娜|Ānnà}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}，{然后|ránhòu}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}{了|le}。{我|wǒ}{吃|chī}{了|le}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Zuótiān shì xīngqītiān, tiānqì hěn hǎo. Wǒ hé Ānnà qù kàn diànyǐng le, ránhòu qù fànguǎn chīfàn le. Wǒ chī le yì wǎn miàntiáor.', vi: 'Hôm qua là Chủ nhật, thời tiết đẹp. Tôi và Anna đi xem phim, sau đó đi quán ăn cơm. Tôi ăn một bát mì.' },
        { text: '{王明|Wáng Míng}{昨天|zuótiān}{没|méi}{出去|chūqù}。{他|tā}{在|zài}{家|jiā}{洗|xǐ}{了|le}{四|sì}{件|jiàn}{衣服|yīfu}，{看|kàn}{了|le}{两|liǎng}{个|ge}{小时|xiǎoshí}{书|shū}。{英语|Yīngyǔ}{作业|zuòyè}{还|hái}{没|méi}{做|zuò}{呢|ne}。', ro: 'Wáng Míng zuótiān méi chūqù. Tā zài jiā xǐ le sì jiàn yīfu, kàn le liǎng ge xiǎoshí shū. Yīngyǔ zuòyè hái méi zuò ne.', vi: 'Hôm qua Vương Minh không ra ngoài. Anh ấy ở nhà giặt bốn cái áo, đọc sách hai tiếng. Bài tập tiếng Anh vẫn chưa làm.' },
        { text: '{大伟|Dàwěi}{上个月|shàng ge yuè}{去|qù}{上海|Shànghǎi}{了|le}，{这|zhè}{是|shì}{他|tā}{第一|dì yī}{次|cì}{去|qù}。{他|tā}{买|mǎi}{了|le}{三|sān}{个|ge}{礼物|lǐwù}，{送|sòng}{了|le}{安娜|Ānnà}{一|yí}{个|ge}。', ro: 'Dàwěi shàng ge yuè qù Shànghǎi le, zhè shì tā dì yī cì qù. Tā mǎi le sān ge lǐwù, sòng le Ānnà yí ge.', vi: 'Tháng trước Đại Vĩ đi Thượng Hải, đây là lần đầu anh ấy đi. Anh ấy mua ba món quà, tặng Anna một món.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 15',
      items: [
        m('Chữ nào nghĩa là "núi"?', ['电', '山', '衣', '次'], 1, '山 shān = núi. 电 là điện, 衣 là áo, 次 là lần.'),
        m('Chữ 时 (giờ) gồm hai phần nào?', ['日 + 寸', '日 + 月', '门 + 日', '冫 + 欠'], 0, '日 + 寸 = 时. 日 + 月 = 明, 门 + 日 = 间, 冫 + 欠 = 次.'),
        m('Chữ nào điền vào 房（　） để thành "phòng"?', ['问', '门', '间', '时'], 2, '房间 = phòng. 问 (hỏi) có 口, 门 là cửa.'),
        m('Âm Hán Việt của 送 là gì?', ['TỐNG', 'TIẾN', 'TẨY', 'THỨ'], 0, '送 = TỐNG. TIẾN là 进, TẨY là 洗, THỨ là 次.'),
        m('Chữ 洗 có bộ 氵. Bộ này cho biết việc rửa cần gì?', ['tay', 'lửa', 'áo', 'nước'], 3, '氵 = nước.'),
        m('Chữ nào chỉ có 2 nét?', ['山', '了', '子', '大'], 1, '了 có 2 nét. 山, 子, 大 đều có 3 nét.'),
        m('{请|qǐng}{进|jìn} treo trước cửa phòng, nghĩa là:', ['Xin đừng vào', 'Mời vào', 'Mời ngồi', 'Đã đóng cửa'], 1, '进 = vào. Mời ngồi là 请坐.'),
        m('Ba từ 电影, 电话, 电脑 có chung chữ nghĩa là gì?', ['bóng', 'lời nói', 'máy', 'điện'], 3, '电 = điện: phim (điện ảnh), điện thoại, máy tính (điện não).'),
        m('毛衣 trong bảng đoán nghĩa là:', ['áo len', 'áo mưa', 'bút lông', 'khăn mặt'], 0, '毛 (lông) + 衣 (áo) = áo len. Áo mưa là 雨衣.'),
        m('Chữ nào có bộ 辶 (đường đi)?', ['洗', '服', '进', '玩'], 2, '进 = 井 + 辶. 洗 có 氵, 服 có 月, 玩 có 王.'),
      ],
    },
    {
      t: 'write',
      id: 'b15-viet-chu',
      title: 'Tập viết 12 chữ của Bài 15',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 山 viết nét sổ giữa trước; 间 viết khung 门 trước, 日 sau; 进 và 送 viết 辶 sau cùng.',
      chars: ['了', '山', '电', '衣', '次', '时', '进', '间', '玩', '服', '洗', '送'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b15-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 15 — kiểu đề HSK 1',
  goal: 'Nghe đúng việc nào đã làm, việc nào chưa, bao nhiêu, mấy lần và theo thứ tự nào.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 ghi **ai – đã làm gì / chưa làm gì – bao nhiêu**. Lần 2 kiểm lại. Làm câu hỏi xong mới mở **lời thoại**.',
        'Bắt hai chữ nhỏ: **了** (đã làm) và **没** (không, chưa làm). Đề hay cài một việc **没** làm vào đáp án sai.',
        'Nghe thấy **先…然后…** thì đánh số 1, 2 ngay bên cạnh.',
        'Phân biệt **买 mǎi** (mua, thanh 3) với **卖 mài** (bán, thanh 4) như ở Bài 8.',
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
      id: 'b15-nghe-1',
      title: 'Năm bức tranh về ngày hôm qua',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{她|tā}{买|mǎi}{了|le}{两|liǎng}{件|jiàn}{衣服|yīfu}。', ro: 'Tā mǎi le liǎng jiàn yīfu.', vi: 'Cô ấy mua hai cái áo.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{他们|tāmen}{昨天|zuótiān}{去|qù}{爬山|pá shān}{了|le}。', ro: 'Tāmen zuótiān qù pá shān le.', vi: 'Hôm qua họ đi leo núi.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{我|wǒ}{找到|zhǎodào}{手机|shǒujī}{了|le}！', ro: 'Wǒ zhǎodào shǒujī le!', vi: 'Tôi tìm thấy điện thoại rồi!' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{他|tā}{还|hái}{没|méi}{起床|qǐchuáng}{呢|ne}。', ro: 'Tā hái méi qǐchuáng ne.', vi: 'Anh ấy vẫn chưa dậy.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{我|wǒ}{吃|chī}{了|le}{三|sān}{个|ge}{苹果|píngguǒ}。', ro: 'Wǒ chī le sān ge píngguǒ.', vi: 'Tôi ăn ba quả táo.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: một cô gái xách túi, trong túi có hai cái áo mới.', ['Đúng (√)', 'Sai (×)'], 0, '买了两件衣服 = mua hai cái áo → khớp.'),
        m('Câu 2 — Tranh: ba người bơi trong bể.', ['Đúng (√)', 'Sai (×)'], 1, '去爬山了 = đi leo núi. Bơi là 游泳.'),
        m('Câu 3 — Tranh: một cô gái cầm điện thoại, mặt mừng rỡ, cặp sách mở tung.', ['Đúng (√)', 'Sai (×)'], 0, '找到手机了 = tìm thấy điện thoại rồi → khớp.'),
        m('Câu 4 — Tranh: một chàng trai ngồi ăn sáng, quần áo chỉnh tề.', ['Đúng (√)', 'Sai (×)'], 1, '还没起床 = vẫn chưa dậy. Người trong tranh đã dậy rồi.'),
        m('Câu 5 — Tranh: trên bàn có ba quả táo còn nguyên, chưa ai ăn.', ['Đúng (√)', 'Sai (×)'], 1, '吃了三个苹果 = đã ăn ba quả táo. Táo trong tranh còn nguyên.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b15-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh: việc đã làm hay chưa, bao nhiêu.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{你|nǐ}{吃|chī}{早饭|zǎofàn}{了|le}{吗|ma}？', ro: 'Nǐ chī zǎofàn le ma?', vi: 'Bạn ăn sáng chưa?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{还|hái}{没|méi}{呢|ne}，{我|wǒ}{先|xiān}{喝|hē}{了|le}{一|yì}{杯|bēi}{水|shuǐ}。', ro: 'Hái méi ne, wǒ xiān hē le yì bēi shuǐ.', vi: 'Chưa, tôi mới uống một cốc nước.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你们|nǐmen}{在|zài}{上海|Shànghǎi}{玩儿|wánr}{了|le}{几|jǐ}{天|tiān}？', ro: 'Nǐmen zài Shànghǎi wánr le jǐ tiān?', vi: 'Các bạn chơi ở Thượng Hải mấy ngày?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{玩儿|wánr}{了|le}{四|sì}{天|tiān}，{去|qù}{了|le}{六|liù}{个|ge}{地方|dìfang}。', ro: 'Wánr le sì tiān, qù le liù ge dìfang.', vi: 'Chơi bốn ngày, đi sáu chỗ.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{你|nǐ}{昨天|zuótiān}{去|qù}{打球|dǎqiú}{了|le}{没有|méiyǒu}？', ro: 'Nǐ zuótiān qù dǎqiú le méiyǒu?', vi: 'Hôm qua bạn có đi chơi bóng không?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{没|méi}{去|qù}，{昨天|zuótiān}{下雨|xià yǔ}，{我|wǒ}{在|zài}{家|jiā}{看|kàn}{电视|diànshì}{了|le}。', ro: 'Méi qù, zuótiān xià yǔ, wǒ zài jiā kàn diànshì le.', vi: 'Không, hôm qua mưa, tôi xem ti vi ở nhà.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{这|zhè}{是|shì}{谁|shéi}{送|sòng}{你|nǐ}{的|de}？{真|zhēn}{好看|hǎokàn}！', ro: 'Zhè shì shéi sòng nǐ de? Zhēn hǎokàn!', vi: 'Cái này ai tặng bạn thế? Đẹp thật!' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{我|wǒ}{姐姐|jiějie}{送|sòng}{的|de}，{昨天|zuótiān}{是|shì}{我|wǒ}{的|de}{生日|shēngrì}。', ro: 'Wǒ jiějie sòng de, zuótiān shì wǒ de shēngrì.', vi: 'Chị tôi tặng, hôm qua là sinh nhật tôi.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Người nữ đã làm gì?', ['ăn sáng', 'uống nước', 'uống trà'], 1, '还没呢 (chưa ăn), 喝了一杯水.'),
        m('Cặp 2: Họ chơi ở Thượng Hải mấy ngày?', ['4 ngày', '6 ngày', '10 ngày'], 0, '玩儿了四天. 六 là số chỗ đã đi.'),
        m('Cặp 3: Hôm qua người nữ làm gì?', ['chơi bóng', 'xem phim ở rạp', 'xem ti vi'], 2, '没去（打球），在家看电视了.'),
        m('Cặp 4: Món quà do ai tặng?', ['em gái', 'chị gái', 'bạn gái'], 1, '我姐姐送的.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Anna đi hiệu sách' },
    {
      t: 'listen',
      id: 'b15-nghe-3',
      title: 'Lan hỏi chuyện Anna buổi tối',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{安娜|Ānnà}，{你|nǐ}{回来|huílái}{了|le}！{你|nǐ}{下午|xiàwǔ}{去|qù}{哪儿|nǎr}{了|le}？', ro: 'Ānnà, nǐ huílái le! Nǐ xiàwǔ qù nǎr le?', vi: 'Anna, bạn về rồi à! Buổi chiều bạn đi đâu thế?' },
        { who: '安娜', voice: 'zh-nu', text: '{我|wǒ}{先|xiān}{去|qù}{书店|shūdiàn}，{然后|ránhòu}{去|qù}{商店|shāngdiàn}{了|le}。', ro: 'Wǒ xiān qù shūdiàn, ránhòu qù shāngdiàn le.', vi: 'Mình đến hiệu sách trước, sau đó ra cửa hàng.' },
        { who: '兰兰', voice: 'zh-nu', text: '{你|nǐ}{买|mǎi}{了|le}{什么|shénme}？', ro: 'Nǐ mǎi le shénme?', vi: 'Bạn mua gì?' },
        { who: '安娜', voice: 'zh-nu', text: '{在|zài}{书店|shūdiàn}{买|mǎi}{了|le}{一|yì}{本|běn}{汉语|Hànyǔ}{书|shū}，{在|zài}{商店|shāngdiàn}{没|méi}{买|mǎi}{东西|dōngxi}，{太|tài}{贵|guì}{了|le}。', ro: 'Zài shūdiàn mǎi le yì běn Hànyǔ shū, zài shāngdiàn méi mǎi dōngxi, tài guì le.', vi: 'Ở hiệu sách mua một quyển sách tiếng Trung, ở cửa hàng không mua gì, đắt quá.' },
        { who: '兰兰', voice: 'zh-nu', text: '{你|nǐ}{吃|chī}{晚饭|wǎnfàn}{了|le}{没有|méiyǒu}？', ro: 'Nǐ chī wǎnfàn le méiyǒu?', vi: 'Bạn ăn tối chưa?' },
        { who: '安娜', voice: 'zh-nu', text: '{还|hái}{没|méi}{呢|ne}。{你|nǐ}{呢|ne}？', ro: 'Hái méi ne. Nǐ ne?', vi: 'Chưa. Còn bạn?' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{也|yě}{没|méi}{吃|chī}。{我|wǒ}{刚才|gāngcái}{做|zuò}{作业|zuòyè}{了|le}。{我们|wǒmen}{去|qù}{饭馆|fànguǎn}{吃|chī}{包子|bāozi}！', ro: 'Wǒ yě méi chī. Wǒ gāngcái zuò zuòyè le. Wǒmen qù fànguǎn chī bāozi!', vi: 'Mình cũng chưa ăn. Vừa nãy mình làm bài tập. Bọn mình ra quán ăn bánh bao đi!' },
        { who: '安娜', voice: 'zh-nu', text: '{好|hǎo}！{我|wǒ}{先|xiān}{去|qù}{房间|fángjiān}{拿|ná}{大衣|dàyī}。', ro: 'Hǎo! Wǒ xiān qù fángjiān ná dàyī.', vi: 'Được! Mình vào phòng lấy áo khoác trước đã.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('安娜先去哪儿了？', ['商店', '书店', '饭馆'], 1, '我先去书店，然后去商店了.'),
        m('安娜买了什么？', ['一本书', '一件大衣', '包子'], 0, '在书店买了一本汉语书. 大衣 là thứ cô về phòng lấy.'),
        m('安娜吃晚饭了吗？', ['在饭馆吃了', '在宿舍吃了', '还没吃'], 2, '还没呢.'),
        m('兰兰刚才做什么了？', ['买东西', '吃饭', '做作业'], 2, '我刚才做作业了.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Lan kể chuyến leo núi' },
    {
      t: 'listen',
      id: 'b15-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Lan kể với cô Lý về ngày thứ Bảy. Ghi: đi đâu, với ai, bằng gì, mấy tiếng, mua gì.',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{上个星期六|shàng ge xīngqīliù}{我|wǒ}{和|hé}{大伟|Dàwěi}、{安娜|Ānnà}{去|qù}{爬山|pá shān}{了|le}。', ro: 'Shàng ge xīngqīliù wǒ hé Dàwěi, Ānnà qù pá shān le.', vi: 'Thứ Bảy tuần trước em đi leo núi với Đại Vĩ và Anna.' },
        { who: '兰兰', voice: 'zh-nu', text: '{我们|wǒmen}{早上|zǎoshang}{七|qī}{点|diǎn}{坐|zuò}{公交车|gōngjiāochē}{去|qù}，{路上|lùshang}{坐|zuò}{了|le}{一|yí}{个|ge}{半|bàn}{小时|xiǎoshí}。', ro: 'Wǒmen zǎoshang qī diǎn zuò gōngjiāochē qù, lùshang zuò le yí ge bàn xiǎoshí.', vi: 'Bảy giờ sáng chúng em đi xe buýt, trên đường ngồi xe một tiếng rưỡi.' },
        { who: '兰兰', voice: 'zh-nu', text: '{那|nà}{天|tiān}{很|hěn}{冷|lěng}，{山|shān}{上|shang}{有|yǒu}{雪|xuě}。{山|shān}{上|shang}{的|de}{雪|xuě}{真|zhēn}{好看|hǎokàn}！', ro: 'Nà tiān hěn lěng, shān shang yǒu xuě. Shān shang de xuě zhēn hǎokàn!', vi: 'Hôm đó lạnh, trên núi có tuyết. Tuyết trên núi đẹp thật!' },
        { who: '兰兰', voice: 'zh-nu', text: '{我们|wǒmen}{爬|pá}{了|le}{三|sān}{个|ge}{小时|xiǎoshí}，{都|dōu}{很|hěn}{累|lèi}。{大伟|Dàwěi}{忘|wàng}{了|le}{带|dài}{水|shuǐ}，{安娜|Ānnà}{给|gěi}{了|le}{他|tā}{一|yì}{瓶|píng}。', ro: 'Wǒmen pá le sān ge xiǎoshí, dōu hěn lèi. Dàwěi wàng le dài shuǐ, Ānnà gěi le tā yì píng.', vi: 'Chúng em leo ba tiếng, ai cũng mệt. Đại Vĩ quên mang nước, Anna cho cậu ấy một chai.' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{没|méi}{买|mǎi}{礼物|lǐwù}，{我|wǒ}{有|yǒu}{很|hěn}{多|duō}{照片|zhàopiàn}。{老师|lǎoshī}，{您|nín}{看|kàn}！', ro: 'Wǒ méi mǎi lǐwù, wǒ yǒu hěn duō zhàopiàn. Lǎoshī, nín kàn!', vi: 'Em không mua quà, em có nhiều ảnh. Cô xem này!' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('他们坐什么车去？', ['坐公交车', '坐地铁', '骑自行车'], 0, '早上七点坐公交车去.'),
        m('他们爬了几个小时？', ['一个半小时', '三个小时', '七个小时'], 1, '我们爬了三个小时. 一个半小时 là thời gian ngồi xe, 七点 là giờ khởi hành.'),
        m('山上有什么？', ['雪', '饭馆', '很多礼物'], 0, '山上有雪.'),
        m('谁忘了带水？', ['安娜', '兰兰', '大伟'], 2, '大伟忘了带水，安娜给了他一瓶.'),
        m('兰兰买礼物了吗？', ['买了一个', '没买', '买了很多'], 1, '我没买礼物. 很多 là số ảnh.'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b15-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 15 — kể hôm qua mình làm gì',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt về việc đã làm; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và kể ngày hôm qua của mình trong 40 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **了 le** (nhẹ, ngắn) · **没 méi** (thanh 2) · **昨天 zuótiān** · **刚才 gāngcái** · **已经 yǐjīng** · **然后 ránhòu** · **洗 xǐ**.',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 15.',
        'Cuối bài: trả lời 5 câu hỏi về **ngày hôm qua thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b15-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{我|wǒ}{没|méi}{去|qù}。', ipa: 'Wǒ méi qù.', vi: 'Tôi không đi. — méi vút lên, qù rơi' },
        { text: '{找到|zhǎodào}{了|le}！', ipa: 'Zhǎodào le!', vi: 'Tìm thấy rồi! — zhǎodào 3–4, le nhẹ' },
        { text: '{你|nǐ}{吃饭|chīfàn}{了|le}{吗|ma}？', ipa: 'Nǐ chīfàn le ma?', vi: 'Bạn ăn cơm chưa? — le ma đều nhẹ' },
        { text: '{我|wǒ}{还|hái}{没|méi}{吃|chī}{呢|ne}。', ipa: 'Wǒ hái méi chī ne.', vi: 'Tôi vẫn chưa ăn. — hái méi: 2–2' },
        { text: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ipa: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua bạn làm gì? — zuótiān 2–1' },
        { text: '{我|wǒ}{买|mǎi}{了|le}{两|liǎng}{本|běn}{书|shū}。', ipa: 'Wǒ mǎi le liǎng běn shū.', vi: 'Tôi mua hai quyển sách. — mǎi le: le ngắn' },
        { text: '{我|wǒ}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ipa: 'Wǒ qù kàn diànyǐng le.', vi: 'Tôi đi xem phim. — diànyǐng 4–3' },
        { text: '{他|tā}{已经|yǐjīng}{回家|huíjiā}{了|le}。', ipa: 'Tā yǐjīng huíjiā le.', vi: 'Anh ấy đã về nhà rồi. — yǐjīng 3–1' },
        { text: '{你|nǐ}{刚才|gāngcái}{去|qù}{哪儿|nǎr}{了|le}？', ipa: 'Nǐ gāngcái qù nǎr le?', vi: 'Vừa nãy bạn đi đâu? — gāngcái 1–2' },
        { text: '{我|wǒ}{昨天|zuótiān}{没|méi}{上课|shàngkè}。', ipa: 'Wǒ zuótiān méi shàngkè.', vi: 'Hôm qua tôi không đi học.' },
        { text: '{我们|wǒmen}{去|qù}{了|le}{三|sān}{天|tiān}。', ipa: 'Wǒmen qù le sān tiān.', vi: 'Chúng tôi đi ba ngày.' },
        { text: '{我|wǒ}{先|xiān}{洗|xǐ}{衣服|yīfu}，{然后|ránhòu}{看|kàn}{书|shū}{了|le}。', ipa: 'Wǒ xiān xǐ yīfu, ránhòu kàn shū le.', vi: 'Tôi giặt quần áo trước, sau đó đọc sách. — ránhòu cong lưỡi' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu kể chuyện',
      items: [
        '**了 le**: đọc nhẹ, ngắn, không đọc thành "lơ" kéo dài hay "liễu".',
        '**没 méi** thanh 2 (đi lên). Đọc thành thanh 4 là người nghe khó nhận ra.',
        '**买 mǎi ↔ 卖 mài**: kể "tôi mua" mà đọc xuống giọng là thành "tôi bán".',
        '**z – zh**: 昨 **zuó** thẳng lưỡi, 找 **zhǎo** cong lưỡi.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Kể ngày hôm qua là dạng nói rất hay gặp. Đọc mẫu đối đáp dưới đây. Thí sinh trả lời đủ ba ý: **làm gì – với ai, ở đâu – bao nhiêu, bao lâu**.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua em làm gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{上午|shàngwǔ}{学|xué}{了|le}{两|liǎng}{个|ge}{小时|xiǎoshí}{汉语|Hànyǔ}，{然后|ránhòu}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}。', ro: 'Wǒ shàngwǔ xué le liǎng ge xiǎoshí Hànyǔ, ránhòu qù kàn diànyǐng le.', vi: 'Buổi sáng em học tiếng Trung hai tiếng, sau đó đi xem phim ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{和|hé}{谁|shéi}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}？', ro: 'Nǐ hé shéi qù kàn diànyǐng le?', vi: 'Em đi xem phim với ai?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{和|hé}{我|wǒ}{妹妹|mèimei}。{电影|diànyǐng}{很|hěn}{有意思|yǒu yìsi}。', ro: 'Wǒ hé wǒ mèimei. Diànyǐng hěn yǒu yìsi.', vi: 'Em với em gái em. Phim thú vị ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{今天|jīntiān}{吃|chī}{早饭|zǎofàn}{了|le}{没有|méiyǒu}？', ro: 'Nǐ jīntiān chī zǎofàn le méiyǒu?', vi: 'Hôm nay em ăn sáng chưa?' },
        { who: 'Thí sinh', role: 'candidate', text: '{吃|chī}{了|le}，{我|wǒ}{吃|chī}{了|le}{一|yì}{碗|wǎn}{面条儿|miàntiáor}。', ro: 'Chī le, wǒ chī le yì wǎn miàntiáor.', vi: 'Em ăn rồi, em ăn một bát mì ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{去年|qùnián}{去|qù}{旅游|lǚyóu}{了|le}{吗|ma}？', ro: 'Nǐ qùnián qù lǚyóu le ma?', vi: 'Năm ngoái em có đi du lịch không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{去|qù}{了|le}。{我|wǒ}{去|qù}{了|le}{上海|Shànghǎi}，{玩儿|wánr}{了|le}{四|sì}{天|tiān}。', ro: 'Qù le. Wǒ qù le Shànghǎi, wánr le sì tiān.', vi: 'Có ạ. Em đi Thượng Hải, chơi bốn ngày.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{准备|zhǔnbèi}{考试|kǎoshì}{了|le}{吗|ma}？', ro: 'Nǐ zhǔnbèi kǎoshì le ma?', vi: 'Em đã chuẩn bị thi chưa?' },
        { who: 'Thí sinh', role: 'candidate', text: '{准备|zhǔnbèi}{了|le}，{我|wǒ}{每天|měi tiān}{都|dōu}{学习|xuéxí}。', ro: 'Zhǔnbèi le, wǒ měi tiān dōu xuéxí.', vi: 'Em chuẩn bị rồi, ngày nào em cũng học ạ.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi kể chuyện đã qua',
      items: [
        'Mở đầu bằng từ chỉ thời gian: 昨天… zuótiān…, 上个星期… shàng ge xīngqī… Người nghe hiểu ngay là chuyện cũ.',
        'Có số lượng thì để 了 sau động từ: 看了两个小时 kàn le liǎng ge xiǎoshí. Không có số lượng thì để 了 cuối câu.',
        'Không làm gì đặc biệt cũng kể được: 我昨天没出去，我在家休息了。 Wǒ zuótiān méi chūqù, wǒ zài jiā xiūxi le.',
        'Nghe hỏi …了没有 thì đáp **V 了** hoặc **没 V**. Đáp 是 hay 不 là lạc.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **đúng với mình**, rồi nghe lại xem có lỡ để 没 và 了 đi cùng nhau không. Sau đó thử nói liền 40 giây: **hôm qua buổi sáng làm gì → buổi chiều làm gì → ăn gì → có việc nào chưa làm → cảm thấy thế nào**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{昨天|zuótiān}{做|zuò}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān zuò shénme le?', vi: 'Hôm qua bạn làm gì? → 我…了，然后…了。' },
        { en: '{你|nǐ}{昨天|zuótiān}{晚上|wǎnshang}{吃|chī}{什么|shénme}{了|le}？', ro: 'Nǐ zuótiān wǎnshang chī shénme le?', vi: 'Tối qua bạn ăn gì? → 我吃了一碗… / 两个…。' },
        { en: '{你|nǐ}{今天|jīntiān}{学习|xuéxí}{汉语|Hànyǔ}{了|le}{没有|méiyǒu}？', ro: 'Nǐ jīntiān xuéxí Hànyǔ le méiyǒu?', vi: 'Hôm nay bạn học tiếng Trung chưa? → 学了…个小时 / 还没呢。' },
        { en: '{你|nǐ}{上个星期|shàng ge xīngqī}{去|qù}{哪儿|nǎr}{了|le}？', ro: 'Nǐ shàng ge xīngqī qù nǎr le?', vi: 'Tuần trước bạn đi đâu? → 我去…了 / 我没出去。' },
        { en: '{你|nǐ}{昨天|zuótiān}{买|mǎi}{东西|dōngxi}{了|le}{吗|ma}？', ro: 'Nǐ zuótiān mǎi dōngxi le ma?', vi: 'Hôm qua bạn có mua gì không? → 买了，我买了… / 没买。' },
      ],
    },
    {
      t: 'speak',
      id: 'b15-noi-ghi-am',
      part: '1',
      questions: ['你昨天做什么了？', '你昨天晚上吃什么了？', '你今天学习汉语了没有？', '你上个星期去哪儿了？', '你昨天买东西了吗？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b15-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 15 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 15: đặt 了 đúng chỗ, phủ định bằng 没 và bỏ 了, hỏi …了吗 / 了没有, biết lúc nào không cần 了 và đọc hiểu một đoạn kể chuyện đã qua.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Câu hỏi "… chưa?" nhận cả hai kiểu: …了吗 và …了没有.',
        'Ô pinyin: gõ **có dấu** (zuótiān) hoặc **dạng số** (zuo2tian1).',
        'Công thức cốt lõi: **V + 了 + số lượng** · **… 了** (cuối câu) · **没 + V** (bỏ 了) · **还没…呢** · **先…，然后…**.',
        'Đạt ≥ 80% → làm bài **Kiểm tra chặng 3** ngay sau đây. Dưới 70% → ôn kỹ Ngữ pháp ③ (没 và 不) và ⑤ (khi nào không cần 了).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b15-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: 'V + 了 + số lượng · …了 · 没 + V · 还没…呢 · 了没有 · 先…然后…',
      items: [
        { q: 'Hôm qua bạn làm gì?', answers: ['你昨天做什么了？', '昨天你做什么了？', '你昨天做了什么？', '昨天你做了什么？'], hint: '昨天 · 做什么 · 了' },
        { q: 'Tôi mua ba quyển sách. (đã mua)', answers: ['我买了三本书。'], hint: '买了 · 三本' },
        { q: 'Hôm qua tôi không đi học.', answers: ['我昨天没上课。', '昨天我没上课。', '我昨天没有上课。', '昨天我没有上课。', '我昨天没去上课。', '昨天我没去上课。', '我昨天没上学。', '昨天我没上学。'], hint: '没 · 上课' },
        { q: 'Bạn ăn cơm chưa?', answers: ['你吃饭了吗？', '你吃饭了没有？', '你吃了吗？'], hint: '吃饭 · 了吗' },
        { q: 'Tôi vẫn chưa làm bài tập.', answers: ['我还没做作业呢。', '我还没做作业。', '我还没有做作业。', '我还没写作业呢。', '我还没写作业。'], hint: '还没 · 做作业' },
        { q: 'Anh ấy đã về nhà rồi.', answers: ['他已经回家了。'], hint: '已经 · 回家 · 了' },
        { q: 'Chúng tôi đi hai ngày. (đã đi)', answers: ['我们去了两天。'], hint: '去了 · 两天' },
        { q: 'Bạn có thấy điện thoại của tôi không?', answers: ['你看见我的手机了吗？', '你看见我的手机了没有？'], hint: '看见 · 手机 · 了吗' },
        { q: 'Tôi tìm thấy rồi!', answers: ['我找到了！', '找到了！'], hint: '找到 · 了' },
        { q: 'Vừa nãy bạn đi đâu?', answers: ['你刚才去哪儿了？', '刚才你去哪儿了？', '你刚才去哪里了？', '刚才你去哪里了？'], hint: '刚才 · 去哪儿 · 了' },
        { q: 'Đây là lần đầu tôi đến Bắc Kinh.', answers: ['这是我第一次来北京。', '这是我第一次到北京。', '这是我第一次去北京。'], hint: '第一次 · 来北京' },
        { q: 'Năm ngoái ngày nào tôi cũng chạy bộ.', answers: ['去年我每天都跑步。', '我去年每天都跑步。', '去年我每天都去跑步。', '我去年每天都去跑步。'], hint: '去年 · 每天都 · không có 了' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b15-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '没 méi · 刚才 gāngcái · 已经 yǐjīng · 然后 ránhòu',
      items: [
        { q: '没 (không, chưa)', answers: py('méi', 'mei2'), hint: 'thanh 2' },
        { q: '刚才 (vừa nãy)', answers: py('gāngcái', 'gang1cai2', 'gāng cái', 'gang1 cai2'), hint: '1 + 2' },
        { q: '已经 (đã)', answers: py('yǐjīng', 'yi3jing1', 'yǐ jīng', 'yi3 jing1'), hint: '3 + 1' },
        { q: '然后 (sau đó)', answers: py('ránhòu', 'ran2hou4', 'rán hòu', 'ran2 hou4'), hint: '2 + 4' },
        { q: '看见 (nhìn thấy)', answers: py('kànjiàn', 'kan4jian4', 'kàn jiàn', 'kan4 jian4'), hint: '4 + 4' },
        { q: '洗 (rửa, giặt)', answers: py('xǐ', 'xi3'), hint: 'thanh 3' },
        { q: '送 (tặng)', answers: py('sòng', 'song4'), hint: 'thanh 4' },
        { q: '礼物 (quà)', answers: py('lǐwù', 'li3wu4', 'lǐ wù', 'li3 wu4'), hint: '3 + 4' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b15-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Chọn từ đúng: 我昨天（　）看见他。 (không thấy)', ['不', '别', '没', '了'], 2, 'Việc đã qua phủ định bằng 没.'),
        m('Chọn chỗ đúng cho 了: 我喝 ① 两 ② 杯 ③ 茶。 (đã uống hai cốc)', ['②', '①', '③', 'trước 喝'], 1, '了 đứng ngay sau động từ 喝: 我喝了两杯茶.'),
        m('A: 你买票了没有？ B: （　）。', ['买了，两张', '是，买票', '不，我不买了票', '对，没有吗'], 0, 'Đáp 了没有 bằng V + 了 hoặc 没 + V.'),
        m('Câu nào **sai**?', ['我没买书。', '我买书了。', '我没买了书。', '我买了一本书。'], 2, '没 và 了 không đi cùng nhau ở đây.'),
        m('Mẹ gọi điện hỏi "Con ăn cơm chưa?". Bạn chưa ăn:', ['还没呢。', '不吃了。', '没有饭。', '吃了呢。'], 0, 'Chưa = 还没呢. 不吃了 là "không ăn nữa".'),
        m('我去商店了，没买东西。 Câu nào đúng với câu này?', ['Tôi không đến cửa hàng.', 'Tôi mua đồ rồi đến cửa hàng.', 'Tôi sẽ đến cửa hàng mua đồ.', 'Tôi có đến cửa hàng, không mua gì.'], 3, '去…了 = đã đến; 没买 = không mua.'),
        m('"Hôm qua là thứ Hai." Câu nào đúng?', ['昨天是了星期一。', '昨天是星期一。', '昨天没是星期一。', '昨天星期一是了。'], 1, '是 không đi với 了 dù nói chuyện đã qua.'),
        m('Điền: 我先洗衣服，（　）去买菜了。', ['刚才', '然后', '已经', '上个月'], 1, '先…，然后… = trước…, sau đó….'),
        m('"Cô ấy tìm rồi, không thấy." Câu nào đúng?', ['她找到了，没找。', '她没找了，找到。', '她不找到，找了。', '她找了，没找到。'], 3, '找 = đi tìm, 找到 = tìm thấy.'),
        m('Bạn đang ở trường, nói với bạn cùng lớp "mình về ký túc xá đây":', ['我回宿舍了。', '我没回宿舍了。', '我回来宿舍吗？', '我宿舍回去没有。'], 0, '了 cuối câu báo việc sắp chuyển sang tình hình mới, như 我先走了.'),
        m('你学了几个小时？ Câu đáp nào hợp?', ['学了三次小时。', '三点学了。', '学了三个小时。', '我没几个小时。'], 2, 'Hỏi bao lâu → V + 了 + thời gian. 三点 là giờ đồng hồ.'),
        m('Câu nào nghĩa là "Tôi không uống cà phê" (thói quen)?', ['我没喝咖啡。', '我还没喝咖啡呢。', '我喝了咖啡没有？', '我不喝咖啡。'], 3, 'Thói quen phủ định bằng 不. 没喝 là "đã không uống", 还没喝 là "chưa uống".'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b15-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Đại Vĩ uống ba cốc cà phê. (đã uống)', chips: ['{大伟|Dàwěi}', '{喝|hē}', '{了|le}', '{三|sān}', '{杯|bēi}', '{咖啡|kāfēi}', '{没|méi}'], answer: ['{大伟|Dàwěi}', '{喝|hē}', '{了|le}', '{三|sān}', '{杯|bēi}', '{咖啡|kāfēi}'], ro: 'Dàwěi hē le sān bēi kāfēi.' },
        { vi: 'Hôm qua chúng tôi đi leo núi.', chips: ['{昨天|zuótiān}', '{我们|wǒmen}', '{去|qù}', '{爬山|pá shān}', '{了|le}', '{没|méi}'], answer: ['{昨天|zuótiān}', '{我们|wǒmen}', '{去|qù}', '{爬山|pá shān}', '{了|le}'], alt: [['{我们|wǒmen}', '{昨天|zuótiān}', '{去|qù}', '{爬山|pá shān}', '{了|le}']], ro: 'Zuótiān wǒmen qù pá shān le.' },
        { vi: 'Cô giáo vẫn chưa đến.', chips: ['{老师|lǎoshī}', '{还|hái}', '{没|méi}', '{来|lái}', '{呢|ne}', '{了|le}'], answer: ['{老师|lǎoshī}', '{还|hái}', '{没|méi}', '{来|lái}', '{呢|ne}'], ro: 'Lǎoshī hái méi lái ne.' },
        { vi: 'Bạn thấy ô của tôi chưa?', chips: ['{你|nǐ}', '{看见|kànjiàn}', '{我|wǒ}', '{的|de}', '{雨伞|yǔsǎn}', '{了|le}', '{没有|méiyǒu}', '{吗|ma}'], answer: ['{你|nǐ}', '{看见|kànjiàn}', '{我|wǒ}', '{的|de}', '{雨伞|yǔsǎn}', '{了|le}', '{没有|méiyǒu}'], ro: 'Nǐ kànjiàn wǒ de yǔsǎn le méiyǒu?' },
        { vi: 'Tôi mua hai món quà. (đã mua)', chips: ['{我|wǒ}', '{买|mǎi}', '{了|le}', '{两|liǎng}', '{个|ge}', '{礼物|lǐwù}', '{次|cì}'], answer: ['{我|wǒ}', '{买|mǎi}', '{了|le}', '{两|liǎng}', '{个|ge}', '{礼物|lǐwù}'], ro: 'Wǒ mǎi le liǎng ge lǐwù.' },
        { vi: 'Tháng trước anh ấy không đi làm.', chips: ['{他|tā}', '{上个月|shàng ge yuè}', '{没|méi}', '{上班|shàngbān}', '{了|le}'], answer: ['{他|tā}', '{上个月|shàng ge yuè}', '{没|méi}', '{上班|shàngbān}'], alt: [['{上个月|shàng ge yuè}', '{他|tā}', '{没|méi}', '{上班|shàngbān}']], ro: 'Tā shàng ge yuè méi shàngbān.' },
        { vi: 'Bạn làm bài tập trước, sau đó chơi.', chips: ['{你|nǐ}', '{先|xiān}', '{做|zuò}', '{作业|zuòyè}', '{然后|ránhòu}', '{玩儿|wánr}', '{了|le}'], answer: ['{你|nǐ}', '{先|xiān}', '{做|zuò}', '{作业|zuòyè}', '{然后|ránhòu}', '{玩儿|wánr}'], ro: 'Nǐ xiān zuò zuòyè ránhòu wánr.' },
        { vi: 'Tôi giúp bạn tìm điện thoại.', chips: ['{我|wǒ}', '{帮|bāng}', '{你|nǐ}', '{找|zhǎo}', '{手机|shǒujī}', '{给|gěi}'], answer: ['{我|wǒ}', '{帮|bāng}', '{你|nǐ}', '{找|zhǎo}', '{手机|shǒujī}'], ro: 'Wǒ bāng nǐ zhǎo shǒujī.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b15-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: '没 + V bỏ 了 · 了 sau động từ · không 了 với thói quen, 是, tính từ',
      items: [
        { q: '~~我昨天没去了。~~ (Hôm qua tôi không đi.)', answers: ['我昨天没去。', '昨天我没去。'], hint: 'Có 没 thì bỏ 了' },
        { q: '~~我了买两本书。~~ (Tôi mua hai quyển sách, đã mua.)', answers: ['我买了两本书。'], hint: '了 đứng sau động từ' },
        { q: '~~你吃饭了没有吗？~~ (Bạn ăn cơm chưa?)', answers: ['你吃饭了没有？', '你吃饭了吗？'], hint: 'Chỉ một từ để hỏi' },
        { q: '~~昨天是了星期天。~~ (Hôm qua là Chủ nhật.)', answers: ['昨天是星期天。'], hint: '是 không mang 了' },
        { q: '~~我昨天不看见他。~~ (Hôm qua tôi không thấy anh ấy.)', answers: ['我昨天没看见他。', '昨天我没看见他。'], hint: 'Việc đã qua' },
        { q: '~~去年我每天跑步了。~~ (Năm ngoái ngày nào tôi cũng chạy bộ.)', answers: ['去年我每天都跑步。', '我去年每天都跑步。', '去年我每天跑步。'], hint: 'Thói quen không mang 了' },
        { q: '~~这是我第两次来北京。~~ (Đây là lần thứ hai tôi đến Bắc Kinh.)', answers: ['这是我第二次来北京。'], hint: 'Số thứ tự dùng 二' },
        { q: '~~我还没吃饭了。~~ (Tôi vẫn chưa ăn cơm.)', answers: ['我还没吃饭呢。', '我还没吃饭。'], hint: '还没 … 呢' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Ngày Chủ nhật của Lan',
      intro: 'Lan viết nhật ký tối Chủ nhật. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{今天|jīntiān}{是|shì}{星期天|xīngqītiān}，{我|wǒ}{没有|méiyǒu}{课|kè}。{早上|zǎoshang}{我|wǒ}{九|jiǔ}{点|diǎn}{起床|qǐchuáng}，{没|méi}{吃|chī}{早饭|zǎofàn}。{我|wǒ}{先|xiān}{洗|xǐ}{了|le}{五|wǔ}{件|jiàn}{衣服|yīfu}，{然后|ránhòu}{做|zuò}{作业|zuòyè}{了|le}。{汉字|Hànzì}{我|wǒ}{写|xiě}{了|le}{一|yí}{个|ge}{小时|xiǎoshí}，{很|hěn}{累|lèi}。' },
        { label: 'B', text: '{中午|zhōngwǔ}{我|wǒ}{和|hé}{安娜|Ānnà}{去|qù}{饭馆|fànguǎn}{吃饭|chīfàn}。{吃饭|chīfàn}{的|de}{时候|shíhou}，{安娜|Ānnà}{问|wèn}{我|wǒ}：“{你|nǐ}{看见|kànjiàn}{我|wǒ}{的|de}{手机|shǒujī}{了|le}{吗|ma}？”{我|wǒ}{没|méi}{看见|kànjiàn}。{我们|wǒmen}{回|huí}{宿舍|sùshè}{找|zhǎo}{了|le}，{没|méi}{找到|zhǎodào}。{我们|wǒmen}{去|qù}{问|wèn}{老板|lǎobǎn}，{老板|lǎobǎn}{说|shuō}：“{这|zhè}{是|shì}{你|nǐ}{的|de}{手机|shǒujī}{吗|ma}？”{太|tài}{好|hǎo}{了|le}！' },
        { label: 'C', text: '{晚上|wǎnshang}{妈妈|māma}{问|wèn}{我|wǒ}：“{你|nǐ}{今天|jīntiān}{出去|chūqù}{玩儿|wánr}{了|le}{没有|méiyǒu}？”{我|wǒ}{说|shuō}：“{没|méi}{去|qù}{玩儿|wánr}，{外边|wàibian}{太|tài}{冷|lěng}{了|le}。”{我|wǒ}{还|hái}{没|méi}{准备|zhǔnbèi}{考试|kǎoshì}{呢|ne}，{明天|míngtiān}{我|wǒ}{要|yào}{认真|rènzhēn}{学习|xuéxí}！' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('兰兰早上吃什么了？', ['一碗面条儿', '两个包子', '没吃早饭'], 2, 'Đoạn A: 没吃早饭.'),
        m('兰兰先做什么了？', ['洗衣服', '做作业', '写汉字'], 0, 'Đoạn A: 先洗了五件衣服，然后做作业了.'),
        m('安娜的手机在哪儿？', ['宿舍', '饭馆', '学校'], 1, 'Đoạn B: tìm ở ký túc xá không thấy, hỏi bà chủ quán thì có. Vậy điện thoại ở quán ăn.'),
        m('兰兰写了多长时间汉字？', ['一个小时', '五个小时', '九个小时'], 0, 'Đoạn A: 汉字我写了一个小时. 五 là số áo, 九 là giờ dậy.'),
        m('Câu nào **đúng** với bài đọc?', ['Lan đi chơi buổi tối.', 'Bà chủ quán không thấy điện thoại.', 'Lan chưa chuẩn bị bài thi.'], 2, 'Đoạn C: 我还没准备考试呢. Lan nói 没去玩儿; bà chủ là người đưa điện thoại ra.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 15',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 15', 'Làm bài **Kiểm tra chặng 3** (40 câu, Bài 11–15) ngay sau đây. Gọi 📞 CuongMini kể ngày hôm qua của bạn trong 40 giây.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "不 hay 没?" và bảng "Có 了 hay không?".'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ③ (没 + V, bỏ 了) và ⑤ (khi nào không cần 了), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

/* ══════════════════════════ 8. KIỂM TRA ══════════════════════════ */

const KIEM_TRA: Lesson = {
  id: 'b15-kiem-tra',
  kind: 'review',
  title: 'Kiểm tra chặng 3 — 40 câu kiểu đề HSK 1 (Bài 11–15)',
  goal: 'Tự đo mức nắm vững Bài 11–15 bằng một đề 40 câu theo khuôn HSK 1 (听力 + 阅读), biết mình đạt bao nhiêu điểm và phải ôn lại bài nào trước khi sang chặng 4.',
  minutes: 60,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Đề có **40 câu**: **听力 Nghe 20 câu** (phần 1–4) + **阅读 Đọc 20 câu** (phần 5–8). Mỗi câu **5 điểm**, tổng **200 điểm**.',
        'Phủ toàn bộ chặng 3: **Bài 11** đi lại, 怎么, 坐 · **Bài 12** học và làm, 住在, 教, A不A · **Bài 13** 喜欢, 会, 能 · **Bài 14** thời tiết, 太…了 · **Bài 15** việc đã làm, 了, 没.',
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
      id: 'b15-kt-nghe-1',
      title: 'Phần 1 — năm từ/cụm từ',
      note: 'Mỗi câu đọc HAI lần. Xem mô tả "tranh" trong câu hỏi, nghe, rồi chọn √ (khớp) hoặc × (không khớp).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{坐|zuò}{飞机|fēijī}', ro: 'zuò fēijī', vi: 'đi máy bay' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{下雪|xià xuě}', ro: 'xià xuě', vi: 'có tuyết' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{写|xiě}{汉字|Hànzì}', ro: 'xiě Hànzì', vi: 'viết chữ Hán' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{洗|xǐ}{衣服|yīfu}', ro: 'xǐ yīfu', vi: 'giặt quần áo' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{老师|lǎoshī}{和|hé}{学生|xuésheng}', ro: 'lǎoshī hé xuésheng', vi: 'cô giáo và học sinh' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-q1',
      title: 'Phần 1 — chọn √ hoặc ×',
      items: [
        m('Câu 1 — Tranh: hành khách ngồi trong toa tàu, ngoài cửa sổ là đường ray.', ['√ Đúng', '× Sai'], 1, '坐飞机 = đi máy bay. Trong tranh là 坐火车. (Bài 11)'),
        m('Câu 2 — Tranh: người đi đường đội mũ, tuyết trắng rơi đầy vai.', ['√ Đúng', '× Sai'], 0, '下雪 = có tuyết → khớp. (Bài 14)'),
        m('Câu 3 — Tranh: một bàn tay cầm bút viết chữ "你".', ['√ Đúng', '× Sai'], 0, '写汉字 = viết chữ Hán → khớp. (Bài 13)'),
        m('Câu 4 — Tranh: một cô gái đang nấu ăn trong bếp.', ['√ Đúng', '× Sai'], 1, '洗衣服 = giặt quần áo. Nấu ăn là 做饭. (Bài 15)'),
        m('Câu 5 — Tranh: cô giáo đứng trước bảng, học sinh ngồi nghe.', ['√ Đúng', '× Sai'], 0, '老师和学生 → khớp. (Bài 12)'),
      ],
    },
    { t: 'h', text: 'Phần 2 (câu 6–10): Nghe câu — chọn tranh' },
    {
      t: 'listen',
      id: 'b15-kt-nghe-2',
      title: 'Phần 2 — năm câu',
      note: 'Mỗi câu đọc HAI lần. Chọn "tranh" (A, B, C) khớp với câu nghe được.',
      lines: [
        { who: 'Câu 6', voice: 'zh-nu', text: '{他|tā}{每天|měi tiān}{骑|qí}{自行车|zìxíngchē}{去|qù}{学校|xuéxiào}。', ro: 'Tā měi tiān qí zìxíngchē qù xuéxiào.', vi: 'Ngày nào anh ấy cũng đi xe đạp đến trường.' },
        { who: 'Câu 7', voice: 'zh-nam', text: '{今天|jīntiān}{太|tài}{热|rè}{了|le}！', ro: 'Jīntiān tài rè le!', vi: 'Hôm nay nóng quá!' },
        { who: 'Câu 8', voice: 'zh-nu', text: '{她|tā}{喜欢|xǐhuan}{唱歌|chànggē}。', ro: 'Tā xǐhuan chànggē.', vi: 'Cô ấy thích hát.' },
        { who: 'Câu 9', voice: 'zh-nam', text: '{我|wǒ}{爸爸|bàba}{是|shì}{司机|sījī}。', ro: 'Wǒ bàba shì sījī.', vi: 'Bố tôi là tài xế.' },
        { who: 'Câu 10', voice: 'zh-nu', text: '{我|wǒ}{买|mǎi}{了|le}{两|liǎng}{本|běn}{书|shū}。', ro: 'Wǒ mǎi le liǎng běn shū.', vi: 'Tôi mua hai quyển sách.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-q2',
      title: 'Phần 2 — chọn tranh A / B / C',
      items: [
        m('Câu 6:', ['A. Chàng trai lái ô tô', 'B. Chàng trai đi bộ', 'C. Chàng trai đạp xe'], 2, '骑自行车 = đi xe đạp. Lái xe là 开车, đi bộ là 走路. (Bài 11)'),
        m('Câu 7:', ['A. Người đàn ông lau mồ hôi dưới nắng', 'B. Người đàn ông mặc áo khoác dày', 'C. Người đàn ông che ô'], 0, '太热了 = nóng quá. (Bài 14)'),
        m('Câu 8:', ['A. Cô gái chơi bóng', 'B. Cô gái cầm micro', 'C. Cô gái đọc sách'], 1, '唱歌 = hát. (Bài 13)'),
        m('Câu 9:', ['A. Người đàn ông khám bệnh', 'B. Người đàn ông đứng lớp', 'C. Người đàn ông lái taxi'], 2, '司机 = tài xế. Bác sĩ là 医生, giáo viên là 老师. (Bài 12)'),
        m('Câu 10:', ['A. Cô gái cầm hai quyển sách mới', 'B. Cô gái cầm một quyển sách', 'C. Cô gái cầm hai cái áo'], 0, '买了两本书: 两 + 本 + 书 = hai quyển sách. Áo dùng 件. (Bài 15)'),
      ],
    },
    { t: 'h', text: 'Phần 3 (câu 11–15): Nghe hội thoại' },
    {
      t: 'listen',
      id: 'b15-kt-nghe-3',
      title: 'Phần 3 — năm đoạn hội thoại ngắn',
      note: 'Mỗi đoạn đọc HAI lần: một người hỏi, một người đáp.',
      lines: [
        { who: 'Câu 11 — Nam', voice: 'zh-nam', text: '{从|cóng}{你|nǐ}{家|jiā}{到|dào}{学校|xuéxiào}{要|yào}{多长时间|duō cháng shíjiān}？', ro: 'Cóng nǐ jiā dào xuéxiào yào duō cháng shíjiān?', vi: 'Từ nhà bạn đến trường mất bao lâu?' },
        { who: 'Câu 11 — Nữ', voice: 'zh-nu', text: '{坐|zuò}{地铁|dìtiě}{二十|èrshí}{分钟|fēnzhōng}，{坐|zuò}{公交车|gōngjiāochē}{四十|sìshí}{分钟|fēnzhōng}。', ro: 'Zuò dìtiě èrshí fēnzhōng, zuò gōngjiāochē sìshí fēnzhōng.', vi: 'Đi tàu điện ngầm hai mươi phút, đi xe buýt bốn mươi phút.' },
        { who: 'Câu 12 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{姐姐|jiějie}{也|yě}{是|shì}{老师|lǎoshī}{吗|ma}？', ro: 'Nǐ jiějie yě shì lǎoshī ma?', vi: 'Chị bạn cũng là giáo viên à?' },
        { who: 'Câu 12 — Nam', voice: 'zh-nam', text: '{不|bú}{是|shì}，{我|wǒ}{妈妈|māma}{是|shì}{老师|lǎoshī}，{我|wǒ}{姐姐|jiějie}{在|zài}{医院|yīyuàn}{工作|gōngzuò}。', ro: 'Bú shì, wǒ māma shì lǎoshī, wǒ jiějie zài yīyuàn gōngzuò.', vi: 'Không, mẹ tôi là giáo viên, chị tôi làm ở bệnh viện.' },
        { who: 'Câu 13 — Nam', voice: 'zh-nam', text: '{你|nǐ}{会|huì}{不|bu}{会|huì}{说|shuō}{英语|Yīngyǔ}？', ro: 'Nǐ huì bu huì shuō Yīngyǔ?', vi: 'Bạn có biết nói tiếng Anh không?' },
        { who: 'Câu 13 — Nữ', voice: 'zh-nu', text: '{会|huì}{说|shuō}{一点儿|yìdiǎnr}，{我|wǒ}{会|huì}{说|shuō}{汉语|Hànyǔ}。', ro: 'Huì shuō yìdiǎnr, wǒ huì shuō Hànyǔ.', vi: 'Biết nói một chút, tôi biết nói tiếng Trung.' },
        { who: 'Câu 14 — Nữ', voice: 'zh-nu', text: '{明天|míngtiān}{天气|tiānqì}{怎么样|zěnmeyàng}？', ro: 'Míngtiān tiānqì zěnmeyàng?', vi: 'Ngày mai thời tiết thế nào?' },
        { who: 'Câu 14 — Nam', voice: 'zh-nam', text: '{上午|shàngwǔ}{下雨|xià yǔ}，{下午|xiàwǔ}{是|shì}{晴天|qíngtiān}。', ro: 'Shàngwǔ xià yǔ, xiàwǔ shì qíngtiān.', vi: 'Buổi sáng mưa, buổi chiều trời nắng.' },
        { who: 'Câu 15 — Nam', voice: 'zh-nam', text: '{你|nǐ}{昨天|zuótiān}{去|qù}{看|kàn}{电影|diànyǐng}{了|le}{吗|ma}？', ro: 'Nǐ zuótiān qù kàn diànyǐng le ma?', vi: 'Hôm qua bạn có đi xem phim không?' },
        { who: 'Câu 15 — Nữ', voice: 'zh-nu', text: '{没|méi}{去|qù}，{我|wǒ}{在|zài}{家|jiā}{做|zuò}{作业|zuòyè}{了|le}。', ro: 'Méi qù, wǒ zài jiā zuò zuòyè le.', vi: 'Không, tôi ở nhà làm bài tập.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-q3',
      title: 'Phần 3 — chọn đáp án',
      items: [
        m('Câu 11: Đi tàu điện ngầm mất bao lâu?', ['40 phút', '20 phút', '14 phút'], 1, '坐地铁二十分钟; 四十分钟 là đi xe buýt. (Bài 11)'),
        m('Câu 12: Chị của người nam làm ở đâu?', ['trường học', 'bệnh viện', 'công ty'], 1, '我姐姐在医院工作. Giáo viên là mẹ. (Bài 12)'),
        m('Câu 13: Người nữ nói tiếng Anh thế nào?', ['một chút', 'không biết gì', 'rất giỏi'], 0, '会说一点儿. (Bài 13)'),
        m('Câu 14: Chiều mai thời tiết thế nào?', ['trời mưa', 'có tuyết', 'trời nắng'], 2, '下午是晴天; 上午下雨. (Bài 14)'),
        m('Câu 15: Hôm qua người nữ làm gì?', ['xem phim', 'xem ti vi', 'làm bài tập'], 2, '没去（看电影），在家做作业了. (Bài 15)'),
      ],
    },
    { t: 'h', text: 'Phần 4 (câu 16–20): Nghe đoạn — trả lời câu hỏi' },
    {
      t: 'listen',
      id: 'b15-kt-nghe-4',
      title: 'Phần 4 — năm đoạn ngắn',
      note: 'Mỗi đoạn đọc HAI lần, sau đó là câu hỏi bắt đầu bằng 问 wèn (= hỏi). Chọn 1 trong 3 đáp án.',
      lines: [
        { who: 'Câu 16', voice: 'zh-nam', text: '{我|wǒ}{明天|míngtiān}{去|qù}{上海|Shànghǎi}。{我|wǒ}{先|xiān}{坐|zuò}{出租车|chūzūchē}{去|qù}{机场|jīchǎng}，{再|zài}{坐|zuò}{飞机|fēijī}。{问|wèn}：{他|tā}{怎么|zěnme}{去|qù}{机场|jīchǎng}？', ro: 'Wǒ míngtiān qù Shànghǎi. Wǒ xiān zuò chūzūchē qù jīchǎng, zài zuò fēijī. Wèn: Tā zěnme qù jīchǎng?', vi: 'Ngày mai tôi đi Thượng Hải. Tôi đi taxi ra sân bay trước, rồi đi máy bay. Hỏi: Anh ấy ra sân bay bằng gì?' },
        { who: 'Câu 17', voice: 'zh-nu', text: '{我|wǒ}{住|zhù}{在|zài}{学校|xuéxiào}{宿舍|sùshè}。{我|wǒ}{爸爸|bàba}{妈妈|māma}{住|zhù}{在|zài}{河内|Hénèi}，{我|wǒ}{哥哥|gēge}{住|zhù}{在|zài}{上海|Shànghǎi}。{问|wèn}：{她|tā}{哥哥|gēge}{住|zhù}{在|zài}{哪儿|nǎr}？', ro: 'Wǒ zhù zài xuéxiào sùshè. Wǒ bàba māma zhù zài Hénèi, wǒ gēge zhù zài Shànghǎi. Wèn: Tā gēge zhù zài nǎr?', vi: 'Tôi sống ở ký túc xá trường. Bố mẹ tôi sống ở Hà Nội, anh trai tôi sống ở Thượng Hải. Hỏi: Anh trai cô ấy sống ở đâu?' },
        { who: 'Câu 18', voice: 'zh-nam', text: '{我|wǒ}{喜欢|xǐhuan}{跑步|pǎobù}，{也|yě}{喜欢|xǐhuan}{打球|dǎqiú}，{我|wǒ}{最|zuì}{喜欢|xǐhuan}{游泳|yóuyǒng}。{问|wèn}：{他|tā}{最|zuì}{喜欢|xǐhuan}{什么|shénme}？', ro: 'Wǒ xǐhuan pǎobù, yě xǐhuan dǎqiú, wǒ zuì xǐhuan yóuyǒng. Wèn: Tā zuì xǐhuan shénme?', vi: 'Tôi thích chạy bộ, cũng thích chơi bóng, tôi thích bơi nhất. Hỏi: Anh ấy thích gì nhất?' },
        { who: 'Câu 19', voice: 'zh-nu', text: '{今天|jīntiān}{白天|báitiān}{三|sān}{度|dù}，{晚上|wǎnshang}{零下|língxià}{四|sì}{度|dù}。{你|nǐ}{多|duō}{穿|chuān}{衣服|yīfu}！{问|wèn}：{今天|jīntiān}{晚上|wǎnshang}{多少|duōshao}{度|dù}？', ro: 'Jīntiān báitiān sān dù, wǎnshang língxià sì dù. Nǐ duō chuān yīfu! Wèn: Jīntiān wǎnshang duōshao dù?', vi: 'Hôm nay ban ngày ba độ, buổi tối âm bốn độ. Bạn mặc nhiều áo vào! Hỏi: Tối nay bao nhiêu độ?' },
        { who: 'Câu 20', voice: 'zh-nam', text: '{我|wǒ}{昨天|zuótiān}{先|xiān}{去|qù}{书店|shūdiàn}，{然后|ránhòu}{去|qù}{饭馆|fànguǎn}{了|le}。{我|wǒ}{没|méi}{去|qù}{商店|shāngdiàn}。{问|wèn}：{他|tā}{昨天|zuótiān}{没|méi}{去|qù}{哪儿|nǎr}？', ro: 'Wǒ zuótiān xiān qù shūdiàn, ránhòu qù fànguǎn le. Wǒ méi qù shāngdiàn. Wèn: Tā zuótiān méi qù nǎr?', vi: 'Hôm qua tôi đến hiệu sách trước, sau đó đến quán ăn. Tôi không đến cửa hàng. Hỏi: Hôm qua anh ấy không đến đâu?' },
      ],
    },
    {
      t: 'mcq',
      id: 'b15-kt-q4',
      title: 'Phần 4 — chọn đáp án',
      items: [
        m('Câu 16: 他怎么去机场？', ['坐出租车', '坐飞机', '坐地铁'], 0, '先坐出租车去机场，再坐飞机. Máy bay là chặng sau. (Bài 11)'),
        m('Câu 17: 她哥哥住在哪儿？', ['河内', '上海', '学校宿舍'], 1, '我哥哥住在上海; 河内 là chỗ bố mẹ, 宿舍 là chỗ cô ấy. (Bài 12)'),
        m('Câu 18: 他最喜欢什么？', ['游泳', '跑步', '打球'], 0, '我最喜欢游泳. (Bài 13)'),
        m('Câu 19: 今天晚上多少度？', ['三度', '四度', '零下四度'], 2, '晚上零下四度: đừng bỏ sót 零下. (Bài 14)'),
        m('Câu 20: 他昨天没去哪儿？', ['书店', '商店', '饭馆'], 1, '我没去商店. (Bài 15)'),
      ],
    },
    { t: 'h', text: '二、阅读 — Phần 5 (câu 21–25): Từ và tranh — đúng hay sai?' },
    {
      t: 'mcq',
      id: 'b15-kt-q5',
      title: 'Phần 5 — chọn √ hoặc ×',
      items: [
        m('Câu 21 — Từ: **火车站** · Tranh: máy bay đỗ trước nhà ga, hành khách kéo va li.', ['√ Đúng', '× Sai'], 1, '火车站 = ga tàu. Sân bay là 机场. (Bài 11)'),
        m('Câu 22 — Từ: **电影院** · Tranh: phòng tối, hàng ghế, màn ảnh lớn.', ['√ Đúng', '× Sai'], 0, '电影院 = rạp chiếu phim. (Bài 13)'),
        m('Câu 23 — Từ: **雨伞** · Tranh: một cái áo khoác treo trên móc.', ['√ Đúng', '× Sai'], 1, '雨伞 = cái ô. Áo khoác dày là 大衣. (Bài 14)'),
        m('Câu 24 — Từ: **礼物** · Tranh: hộp quà thắt nơ đỏ.', ['√ Đúng', '× Sai'], 0, '礼物 = quà. (Bài 15)'),
        m('Câu 25 — Từ: **累** · Tranh: chàng trai gục xuống bàn, mắt lờ đờ sau giờ học.', ['√ Đúng', '× Sai'], 0, '累 = mệt. (Bài 12)'),
      ],
    },
    { t: 'h', text: 'Phần 6 (câu 26–30): Pinyin và thanh điệu' },
    {
      t: 'mcq',
      id: 'b15-kt-q6',
      title: 'Phần 6 — chọn đáp án đúng',
      items: [
        m('Câu 26 — 觉得 đọc là:', ['jiàode', 'juédé', 'juéde', 'xuéde'], 2, 'Trong 觉得, 觉 đọc jué, 得 đọc nhẹ. Đọc jiào khi ở trong 睡觉. (Bài 12)'),
        m('Câu 27 — 爱好 đọc là:', ['àihào', 'àihǎo', 'áihào', 'àiháo'], 0, '好 trong 爱好 đọc hào (thanh 4). (Bài 13)'),
        m('Câu 28 — Chữ nào đọc là **rè**?', ['冷', '雪', '穿', '热'], 3, '热 rè = nóng. 冷 lěng, 雪 xuě, 穿 chuān. (Bài 14)'),
        m('Câu 29 — 怎么 viết pinyin đúng là:', ['zhěnme', 'zěnme', 'zěnmé', 'zénme'], 1, 'z thẳng lưỡi, thanh 3 + nhẹ. (Bài 11)'),
        m('Câu 30 — 没去 đọc là:', ['mèi qù', 'méi qù', 'měi qù', 'méi qū'], 1, '没 thanh 2, 去 thanh 4. (Bài 15)'),
      ],
    },
    { t: 'h', text: 'Phần 7 (câu 31–35): Câu hỏi — câu trả lời' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây, mỗi câu chọn **câu trả lời phù hợp nhất** (trong đề thật: nối cột trái với cột phải A–F).',
    },
    {
      t: 'mcq',
      id: 'b15-kt-q7',
      title: 'Phần 7 — chọn câu trả lời',
      items: [
        m('Câu 31 — 你怎么去北京？', ['去三天。', '明天去。', '和朋友去。', '坐火车去。'], 3, '怎么去 hỏi phương tiện. Ba câu kia trả lời bao lâu, khi nào, với ai. (Bài 11)'),
        m('Câu 32 — 你妈妈做什么工作？', ['她是医生。', '她在家。', '她很忙。', '她五十岁。'], 0, 'Hỏi nghề → 是 + nghề. (Bài 12)'),
        m('Câu 33 — 我可以坐这儿吗？', ['会，我会坐。', '是，我坐。', '可以，请坐。', '没有，坐了。'], 2, 'Xin phép 可以…吗 → 可以. (Bài 13)'),
        m('Câu 34 — 今天天气怎么样？', ['今天星期五。', '我很好。', '坐公交车去。', '不太好，刮风。'], 3, 'Hỏi thời tiết → tả thời tiết. 我很好 là trả lời về mình. (Bài 14)'),
        m('Câu 35 — 你吃饭了没有？', ['是，吃饭。', '不，我不饭。', '还没呢。', '吃面条儿吗？'], 2, '…了没有 → 吃了 / 没吃 / 还没呢. (Bài 15)'),
      ],
    },
    { t: 'h', text: 'Phần 8 (câu 36–40): Chọn từ điền vào chỗ trống' },
    {
      t: 'mcq',
      id: 'b15-kt-q8',
      title: 'Phần 8 — chọn từ đúng cho （　）',
      items: [
        m('Câu 36 — （　）我家到学校不远。', ['在', '从', '坐', '去'], 1, '从…到… = từ… đến…. (Bài 11)'),
        m('Câu 37 — 李老师（　）我们汉语。', ['教', '学', '做', '住'], 0, '教 + người + môn. (Bài 12)'),
        m('Câu 38 — 我有事，今天不（　）去。', ['是', '没', '能', '很'], 2, 'Có việc nên không đi được → 不能. (Bài 13)'),
        m('Câu 39 — 今天太冷（　）！', ['了', '吗', '很', '呢'], 0, '太 + tính từ + 了. (Bài 14)'),
        m('Câu 40 — 我昨天（　）上课，我在家休息了。', ['不', '别', '还', '没'], 3, 'Việc đã qua phủ định bằng 没. (Bài 15)'),
      ],
    },
    { t: 'h', text: 'Chấm điểm và kết luận' },
    {
      t: 'table',
      caption: 'Thang điểm — mỗi câu 5 điểm (Nghe 100 + Đọc 100 = 200)',
      head: ['Số câu đúng', 'Điểm', 'Mức', 'Làm gì tiếp'],
      rows: [
        ['36–40', '180–200', '⭐ Xuất sắc', 'Sang chặng 4 (Bài 16). Thử nói lại toàn bộ phần Nói Bài 11–15 với 📞 CuongMini cho nhuyễn.'],
        ['28–35', '140–175', '✅ Đạt (≥ 70%)', 'Sang chặng 4. Trước đó xem bảng dưới: bài nào sai ≥ 2 câu thì làm lại phần Bài tập của bài đó.'],
        ['24–27', '120–135', '⚠️ Qua mốc 120 nhưng dưới chuẩn khoá', 'Ôn lại các bài sai ≥ 2 câu (bảng dưới), rồi làm lại đề này.'],
        ['0–23', '0–115', '❌ Chưa đạt (< 60%)', 'Học lại theo bảng dưới, bắt đầu từ bài có nhiều câu sai nhất. Sai nhiều ở phần Nghe thì nghe lại Bài nghe 1–2 của từng bài trước.'],
      ],
    },
    {
      t: 'table',
      caption: 'Sai câu nào — ôn bài nào (dưới 70% ôn lại theo bảng này)',
      head: ['Bài', 'Nội dung', 'Các câu kiểm tra bài đó', 'Sai ≥ 2 câu → ôn lại'],
      rows: [
        ['Bài 11', '怎么, 坐 / 骑 / 开, 从…到…, 先…再…', '1, 6, 11, 16, 21, 29, 31, 36', 'Ngữ pháp ② (phương tiện + 去) và ③ (从…到…, 要 + thời gian)'],
        ['Bài 12', 'Nghề nghiệp, 住在, 教, 觉得, A不A', '5, 9, 12, 17, 25, 26, 32, 37', 'Ngữ pháp ① (做什么工作), ③ (住在), ④ (教 + người + môn)'],
        ['Bài 13', '喜欢, 最, 会, 能, 可以', '3, 8, 13, 18, 22, 27, 33, 38', 'Ngữ pháp ② (会) và ③ (能, 可以)'],
        ['Bài 14', 'Thời tiết, 太…了, 度, 零下', '2, 7, 14, 19, 23, 28, 34, 39', 'Ngữ pháp ① (không có 是), ② (太…了), ④ (nhiệt độ)'],
        ['Bài 15', '了, 没, …了没有, 先…然后…', '4, 10, 15, 20, 24, 30, 35, 40', 'Ngữ pháp ① (V + 了 + số lượng) và ③ (没 + V)'],
      ],
    },
    {
      t: 'note',
      title: 'Lời khuyên sau bài kiểm tra',
      items: [
        '**Sai phần Nghe nhiều hơn phần Đọc?** Nghe lại Bài nghe 2 của từng bài, mỗi cặp chỉ ghi một từ khoá: phương tiện, nghề, số độ, đã làm hay chưa.',
        '**Sai phần Đọc nhiều?** Học lại chữ Hán theo bảng ở mục Chữ Hán của từng bài, làm lại các khối "Đọc chữ trần".',
        '**Sai câu 38, 40?** Đây là hai điểm người Việt hay sai lâu nhất: 能 (điều kiện cho phép) khác 会 (học mà biết), và 不 khác 没. Viết mỗi chữ 5 câu về chính bạn.',
        'Làm lại đề này sau **3–4 ngày** (không xem đáp án trước). Đạt ≥ 140 điểm hai lần liền là đủ vững để sang chặng 4.',
      ],
    },
  ],
};

export const BAI_15: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP, KIEM_TRA];
