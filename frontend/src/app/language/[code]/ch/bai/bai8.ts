/**
 * Bài 8 — HSK 1 · 多少钱: mua sắm, hỏi và nói giá, 这/那, lượng từ 本/件/斤, 要 (khoá CH).
 *
 * Phạm vi: từ Bài 1–7 + tiền và giá (钱, 多少钱, 块, 毛, 元, 贵), mua bán (买, 要, 给, 找, 东西, 商店, 书店),
 * chỉ đồ vật (这, 那, 这些, 那些), lượng từ 本, đồ hay mua (书, 衣服, 水果), 好看, 一点儿.
 * Từ ngoài HSK 1 ghi "(từ mở rộng)": 卖, 便宜, 一共, 件, 斤, 苹果, 店员, 角.
 * 太…了 chỉ dùng như cụm có sẵn 太贵了 / 太大了 (học kỹ Bài 14); 还 xuất hiện một lần, có chú thích (Bài 9).
 * Chưa dùng 想/喝/还是/都 (Bài 9), 在/哪儿/这儿 (Bài 10), 会/喜欢 (Bài 13), 了 việc đã xong (Bài 15).
 *
 * Quy ước pinyin như Bài 0–7: 3+3 ghi theo từ điển (水果 shuǐguǒ, 哪本 nǎ běn); 不 và 一 ghi theo cách đọc
 * (不要 bú yào, 不贵 bú guì, 一块 yí kuài, 一件 yí jiàn, 一共 yígòng, 一本 yì běn, 一斤 yì jīn, 一百 yìbǎi;
 * trong số nhiều chữ giữ yī: 十一块 shíyī kuài). Thanh nhẹ: 多少 duōshao, 东西 dōngxi, 衣服 yīfu, 便宜 piányi.
 *
 * Viết tách zhè ge, nà ge, nǎ ge như jǐ ge, yí ge ở Bài 4–7.
 *
 * Nhân vật như Bài 7, thêm 店员 người bán hàng (c, nữ). Sự thật mới chốt ở Bài 8:
 * - Lan mua sách 35 tệ/quyển ở hiệu sách gần trường; Anna mua áo 99 tệ (bỏ cái 180 tệ).
 * - Bà chủ quán có thêm quầy hoa quả trước cửa: táo to 5,5 tệ/斤, táo nhỏ 3,2 tệ/斤.
 * - Em trai Đại Vĩ 9 tuổi (bài nghe 3).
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
  id: 'b8-hoi-thoai',
  kind: 'conversation',
  title: 'Hội thoại: 多少钱 — Mua sách, mua áo, mua hoa quả',
  goal: 'Chỉ vào món đồ và gọi đúng "cái này, cái kia", hỏi giá, nghe hiểu giá bằng 块 và 毛, nói mình muốn mua gì, chê đắt nhẹ nhàng, trả tiền và nhận tiền thối.',
  minutes: 35,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Bài 8 học gì',
      items: [
        'Hỏi giá: **这本书多少钱？ Zhè běn shū duōshao qián?** (Quyển sách này bao nhiêu tiền?) → **三十五块。 Sānshíwǔ kuài.** (35 tệ).',
        "Tiền khi nói dùng **块** kuài (tệ) và **毛** máo (hào): 1块 = 10毛. **十二块五 shí'èr kuài wǔ** = 12,5 tệ. Trên bảng giá thì viết **元**.",
        'Chỉ đồ vật: **这** zhè (này, gần) · **那** nà (kia, xa). Đi với danh từ thì cần lượng từ ở giữa: **这本书 zhè běn shū**, **那件衣服 nà jiàn yīfu**.',
        '**要** yào = muốn lấy, muốn mua: **我要这本。 Wǒ yào zhè běn.** Không lấy thì nói **不要。 Bú yào.**',
        "Hai tệ là **两块 liǎng kuài** (không nói ~~二块~~), nhưng 12 tệ là **十二块 shí'èr kuài** và 20 tệ là **二十块 èrshí kuài**.",
      ],
    },
    { t: 'h', text: 'Học xong Bài 8 bạn làm được gì' },
    {
      t: 'table',
      head: ['Tình huống', 'Bạn làm được', 'Câu then chốt'],
      rows: [
        ['1. Hiệu sách gần trường', 'Hỏi giá hai quyển sách, chọn một, trả tiền, nhận tiền thối', '这本书多少钱？我要两本。'],
        ['2. Cửa hàng quần áo', 'Khen đẹp, chê đắt, xin bớt một chút, chọn món rẻ hơn', '太贵了！便宜一点儿，好吗？'],
        ['3. Quầy hoa quả', 'Hỏi giá theo cân, nghe giá có số lẻ, tính tổng tiền', '苹果多少钱一斤？五块五一斤。'],
      ],
    },
    {
      t: 'p',
      text: 'Cách học phần này: đọc **bối cảnh** → nghe cả đoạn → bấm từng câu, đọc to theo 3 lần → tắt pinyin và tự đọc lại. Khi nghe giá, viết ngay con số ra giấy. Nghe số là chỗ người mới học hay lỡ nhất khi đi mua đồ.',
    },
    { t: 'h', text: 'Tình huống 1 — Mua sách ở hiệu sách gần trường' },
    {
      t: 'p',
      text: '**Bối cảnh.** Chiều thứ Bảy, Lan ra hiệu sách gần trường. Cô cần hai quyển sách bài tập tiếng Trung: một quyển cho mình, một quyển mua hộ Anna. Trên quầy có quyển mỏng, trên giá phía xa có quyển dày. (Người bán hàng gọi là **店员** diànyuán, từ mở rộng.)',
    },
    {
      t: 'dialogue',
      title: '这本书多少钱？— Quyển sách này bao nhiêu tiền?',
      lines: [
        { who: '店员 Người bán hàng', role: 'c', text: '{你好|nǐ hǎo}！{你|nǐ}{要|yào}{买|mǎi}{什么|shénme}？', ro: 'Nǐ hǎo! Nǐ yào mǎi shénme?', vi: 'Chào em! Em muốn mua gì?' },
        { who: '兰兰 Lan', role: 'a', text: '{您好|nín hǎo}！{请问|qǐngwèn}，{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Nín hǎo! Qǐngwèn, zhè běn shū duōshao qián?', vi: 'Chào chị ạ! Cho em hỏi, quyển sách này bao nhiêu tiền?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{这|zhè}{本|běn}{三十五|sānshíwǔ}{块|kuài}。', ro: 'Zhè běn sānshíwǔ kuài.', vi: 'Quyển này 35 tệ.' },
        { who: '兰兰 Lan', role: 'a', text: '{那|nà}{本|běn}{呢|ne}？{那|nà}{本|běn}{多少钱|duōshao qián}？', ro: 'Nà běn ne? Nà běn duōshao qián?', vi: 'Thế quyển kia ạ? Quyển kia bao nhiêu tiền?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{那|nà}{本|běn}{很|hěn}{大|dà}，{也|yě}{很|hěn}{贵|guì}，{八十二|bāshí\'èr}{块|kuài}。', ro: "Nà běn hěn dà, yě hěn guì, bāshí'èr kuài.", vi: 'Quyển kia to, cũng đắt nữa, 82 tệ.' },
        { who: '兰兰 Lan', role: 'a', text: '{我|wǒ}{不|bú}{要|yào}{那|nà}{本|běn}，{我|wǒ}{要|yào}{这|zhè}{本|běn}。{我|wǒ}{要|yào}{两|liǎng}{本|běn}。', ro: 'Wǒ bú yào nà běn, wǒ yào zhè běn. Wǒ yào liǎng běn.', vi: 'Em không lấy quyển kia, em lấy quyển này. Em lấy hai quyển.' },
        { who: '店员 Người bán hàng', role: 'c', text: '{好|hǎo}，{两|liǎng}{本|běn}{一共|yígòng}{七十|qīshí}{块|kuài}。', ro: 'Hǎo, liǎng běn yígòng qīshí kuài.', vi: 'Được, hai quyển tổng cộng 70 tệ.' },
        { who: '兰兰 Lan', role: 'a', text: '{给|gěi}{您|nín}{一百|yìbǎi}{块|kuài}。', ro: 'Gěi nín yìbǎi kuài.', vi: 'Gửi chị 100 tệ.' },
        { who: '店员 Người bán hàng', role: 'c', text: '{找|zhǎo}{你|nǐ}{三十|sānshí}{块|kuài}。{同学|tóngxué}，{这|zhè}{是|shì}{你|nǐ}{的|de}{手机|shǒujī}{吗|ma}？', ro: 'Zhǎo nǐ sānshí kuài. Tóngxué, zhè shì nǐ de shǒujī ma?', vi: 'Thối lại em 30 tệ. Em ơi, đây là điện thoại của em à?' },
        { who: '兰兰 Lan', role: 'a', text: '{是|shì}，{是|shì}{我|wǒ}{的|de}！{谢谢|xièxie}{您|nín}！', ro: 'Shì, shì wǒ de! Xièxie nín!', vi: 'Vâng, của em ạ! Cảm ơn chị!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 1',
      items: [
        '**这本书 zhè běn shū** = "quyển sách này". Thứ tự **ngược tiếng Việt**: 这 (này) đứng đầu, rồi lượng từ 本 (quyển), rồi 书 (sách).',
        '**这本三十五块。 Zhè běn sānshíwǔ kuài.** Khi cả hai đã biết đang nói về sách, bỏ luôn 书. Tiếng Việt cũng vậy: "quyển này 35 tệ".',
        'Câu nói giá **không cần 是**, giống câu nói tuổi, ngày và giờ ở Bài 5–7: 这本三十五块.',
        '**给您一百块 gěi nín yìbǎi kuài**: 给 gěi = đưa cho. **找你三十块 zhǎo nǐ sānshí kuài**: 找 zhǎo ở quầy thu tiền nghĩa là "thối lại"; ở chỗ khác 找 nghĩa là "tìm".',
        '**这是你的手机吗？ Zhè shì nǐ de shǒujī ma?** Ở đây 这 đứng một mình làm chủ ngữ ("đây là…"), nên không cần lượng từ.',
        '**一共 yígòng** = tổng cộng (từ mở rộng). 一 đứng trước 共 (thanh 4) nên đọc **yí**.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Zhè běn shū duōshao qián?', vi: 'Quyển sách này bao nhiêu tiền?' },
        { en: '{那|nà}{本|běn}{呢|ne}？', ro: 'Nà běn ne?', vi: 'Thế quyển kia thì sao?' },
        { en: '{我|wǒ}{要|yào}{这|zhè}{本|běn}。', ro: 'Wǒ yào zhè běn.', vi: 'Tôi lấy quyển này.' },
        { en: '{两|liǎng}{本|běn}{一共|yígòng}{七十|qīshí}{块|kuài}。', ro: 'Liǎng běn yígòng qīshí kuài.', vi: 'Hai quyển tổng cộng 70 tệ.' },
        { en: '{给|gěi}{您|nín}{一百|yìbǎi}{块|kuài}。', ro: 'Gěi nín yìbǎi kuài.', vi: 'Gửi chị 100 tệ.' },
        { en: '{这|zhè}{是|shì}{你|nǐ}{的|de}{手机|shǒujī}{吗|ma}？', ro: 'Zhè shì nǐ de shǒujī ma?', vi: 'Đây là điện thoại của bạn à?' },
      ],
    },
    { t: 'h', text: 'Tình huống 2 — Đắt quá! Mua áo ở cửa hàng' },
    {
      t: 'p',
      text: '**Bối cảnh.** Bắc Kinh bắt đầu lạnh. Anna rủ Đại Vĩ đi mua áo ở một cửa hàng nhỏ cạnh ký túc xá, nơi giá chưa dán sẵn nên có thể xin bớt. Anna nhắm một chiếc áo đẹp ngay trước mặt và một chiếc treo ở xa.',
    },
    {
      t: 'dialogue',
      title: '太贵了！便宜一点儿，好吗？— Đắt quá! Rẻ hơn một chút được không?',
      lines: [
        { who: '安娜 Anna', role: 'c', text: '{大伟|Dàwěi}，{这|zhè}{件|jiàn}{衣服|yīfu}{很|hěn}{好看|hǎokàn}！', ro: 'Dàwěi, zhè jiàn yīfu hěn hǎokàn!', vi: 'Đại Vĩ ơi, cái áo này đẹp quá!' },
        { who: '大伟 Đại Vĩ', role: 'b', text: '{那|nà}{件|jiàn}{也|yě}{很|hěn}{好看|hǎokàn}。{你|nǐ}{要|yào}{哪|nǎ}{件|jiàn}？', ro: 'Nà jiàn yě hěn hǎokàn. Nǐ yào nǎ jiàn?', vi: 'Cái kia cũng đẹp. Bạn lấy cái nào?' },
        { who: '安娜 Anna', role: 'c', text: '{请问|qǐngwèn}，{这|zhè}{件|jiàn}{衣服|yīfu}{多少钱|duōshao qián}？', ro: 'Qǐngwèn, zhè jiàn yīfu duōshao qián?', vi: 'Cho em hỏi, cái áo này bao nhiêu tiền ạ?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{这|zhè}{件|jiàn}{一百八十|yìbǎi bāshí}{块|kuài}。', ro: 'Zhè jiàn yìbǎi bāshí kuài.', vi: 'Cái này 180 tệ.' },
        { who: '安娜 Anna', role: 'c', text: '{太|tài}{贵|guì}{了|le}！{便宜|piányi}{一点儿|yìdiǎnr}，{好|hǎo}{吗|ma}？', ro: 'Tài guì le! Piányi yìdiǎnr, hǎo ma?', vi: 'Đắt quá! Bớt một chút được không ạ?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{一百六十|yìbǎi liùshí}{块|kuài}，{好|hǎo}{吗|ma}？', ro: 'Yìbǎi liùshí kuài, hǎo ma?', vi: '160 tệ nhé, được không?' },
        { who: '安娜 Anna', role: 'c', text: '{那|nà}{件|jiàn}{呢|ne}？{那|nà}{件|jiàn}{多少钱|duōshao qián}？', ro: 'Nà jiàn ne? Nà jiàn duōshao qián?', vi: 'Còn cái kia ạ? Cái kia bao nhiêu tiền?' },
        { who: '店员 Người bán hàng', role: 'c', text: '{那|nà}{件|jiàn}{很|hěn}{便宜|piányi}，{九十九|jiǔshíjiǔ}{块|kuài}。', ro: 'Nà jiàn hěn piányi, jiǔshíjiǔ kuài.', vi: 'Cái kia rẻ, 99 tệ.' },
        { who: '安娜 Anna', role: 'c', text: '{好|hǎo}，{我|wǒ}{要|yào}{那|nà}{件|jiàn}。{给|gěi}{您|nín}{一百|yìbǎi}{块|kuài}。', ro: 'Hǎo, wǒ yào nà jiàn. Gěi nín yìbǎi kuài.', vi: 'Vâng, em lấy cái kia. Gửi chị 100 tệ.' },
        { who: '店员 Người bán hàng', role: 'c', text: '{找|zhǎo}{您|nín}{一|yí}{块|kuài}。{谢谢|xièxie}！{再见|zàijiàn}！', ro: 'Zhǎo nín yí kuài. Xièxie! Zàijiàn!', vi: 'Thối lại em 1 tệ. Cảm ơn em! Chào em!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 2',
      items: [
        '**太贵了！ Tài guì le!** = đắt quá! Mẫu **太 + tính từ + 了** học kỹ ở Bài 14; bây giờ cứ thuộc cả cụm.',
        '**便宜一点儿 piányi yìdiǎnr** = rẻ hơn một chút. 便宜 (từ mở rộng) đọc **piányi**: chữ 便 ở đây đọc pián, chữ 宜 đọc nhẹ.',
        '**你要哪件？ Nǐ yào nǎ jiàn?** Câu hỏi "cái nào" dùng **哪** nǎ (thanh 3); "cái kia" dùng **那** nà (thanh 4). Hai âm chỉ khác thanh, nghe nhầm là lấy nhầm đồ.',
        '**件** jiàn là lượng từ của áo (từ mở rộng). 衣服 yīfu là quần áo nói chung; 一件衣服 yí jiàn yīfu thường hiểu là một cái áo.',
        '**…，好吗？ …, hǎo ma?** thêm vào cuối câu đề nghị cho mềm: "… được không?".',
        'Người bán gọi khách là **您** cho lịch sự, nên câu thối tiền ở đây là 找您.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{这|zhè}{件|jiàn}{衣服|yīfu}{很|hěn}{好看|hǎokàn}！', ro: 'Zhè jiàn yīfu hěn hǎokàn!', vi: 'Cái áo này đẹp quá!' },
        { en: '{你|nǐ}{要|yào}{哪|nǎ}{件|jiàn}？', ro: 'Nǐ yào nǎ jiàn?', vi: 'Bạn lấy cái nào?' },
        { en: '{太|tài}{贵|guì}{了|le}！', ro: 'Tài guì le!', vi: 'Đắt quá!' },
        { en: '{便宜|piányi}{一点儿|yìdiǎnr}，{好|hǎo}{吗|ma}？', ro: 'Piányi yìdiǎnr, hǎo ma?', vi: 'Bớt một chút được không?' },
        { en: '{我|wǒ}{要|yào}{那|nà}{件|jiàn}。', ro: 'Wǒ yào nà jiàn.', vi: 'Tôi lấy cái kia.' },
      ],
    },
    { t: 'h', text: 'Tình huống 3 — Quầy hoa quả của bà chủ' },
    {
      t: 'p',
      text: '**Bối cảnh.** Mùa thu, bà chủ quán bày thêm một quầy hoa quả trước cửa. Lan và Vương Minh muốn mua táo mang đến lớp. Có hai loại: táo to và táo nhỏ. Ở Trung Quốc, hoa quả thường tính theo **斤** jīn (từ mở rộng): một 斤 là **nửa ki-lô**.',
    },
    {
      t: 'dialogue',
      title: '苹果多少钱一斤？— Táo bao nhiêu tiền một cân?',
      lines: [
        { who: '王明 Vương Minh', role: 'b', text: '{老板|lǎobǎn}，{您好|nín hǎo}！{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', ro: 'Lǎobǎn, nín hǎo! Píngguǒ duōshao qián yì jīn?', vi: 'Chào cô ạ! Táo bao nhiêu tiền một cân Trung Quốc (nửa ki-lô) ạ?' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{这些|zhèxiē}{大|dà}{的|de}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}，{那些|nàxiē}{小|xiǎo}{的|de}{三|sān}{块|kuài}{二|èr}{一|yì}{斤|jīn}。', ro: 'Zhèxiē dà de wǔ kuài wǔ yì jīn, nàxiē xiǎo de sān kuài èr yì jīn.', vi: 'Loại to này 5 tệ 5 một cân, loại nhỏ kia 3 tệ 2 một cân.' },
        { who: '兰兰 Lan', role: 'a', text: '{大|dà}{的|de}{很|hěn}{贵|guì}，{小|xiǎo}{的|de}{很|hěn}{便宜|piányi}。', ro: 'Dà de hěn guì, xiǎo de hěn piányi.', vi: 'Loại to thì đắt, loại nhỏ thì rẻ.' },
        { who: '王明 Vương Minh', role: 'b', text: '{兰兰|Lánlan}，{你|nǐ}{要|yào}{大|dà}{的|de}{吗|ma}？', ro: 'Lánlan, nǐ yào dà de ma?', vi: 'Lan ơi, bạn lấy loại to à?' },
        { who: '兰兰 Lan', role: 'a', text: '{对|duì}，{大|dà}{的|de}{好看|hǎokàn}。{我们|wǒmen}{买|mǎi}{几|jǐ}{斤|jīn}？', ro: 'Duì, dà de hǎokàn. Wǒmen mǎi jǐ jīn?', vi: 'Ừ, loại to trông đẹp. Mình mua mấy cân?' },
        { who: '王明 Vương Minh', role: 'b', text: '{两|liǎng}{斤|jīn}，{好|hǎo}{吗|ma}？{老板|lǎobǎn}，{我们|wǒmen}{要|yào}{两|liǎng}{斤|jīn}{大|dà}{的|de}。', ro: 'Liǎng jīn, hǎo ma? Lǎobǎn, wǒmen yào liǎng jīn dà de.', vi: 'Hai cân nhé? Cô ơi, bọn cháu lấy hai cân loại to.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{好|hǎo}！{两|liǎng}{斤|jīn}{十一|shíyī}{块|kuài}。{你们|nǐmen}{还|hái}{要|yào}{什么|shénme}？', ro: 'Hǎo! Liǎng jīn shíyī kuài. Nǐmen hái yào shénme?', vi: 'Được! Hai cân 11 tệ. Các cháu lấy gì nữa không?' },
        { who: '兰兰 Lan', role: 'a', text: '{不|bú}{要|yào}{了|le}，{谢谢|xièxie}。{给|gěi}{您|nín}{二十|èrshí}{块|kuài}。', ro: 'Bú yào le, xièxie. Gěi nín èrshí kuài.', vi: 'Không ạ, cảm ơn cô. Gửi cô 20 tệ ạ.' },
        { who: '老板 Bà chủ quầy', role: 'c', text: '{找|zhǎo}{你们|nǐmen}{九|jiǔ}{块|kuài}。{明天|míngtiān}{见|jiàn}！', ro: 'Zhǎo nǐmen jiǔ kuài. Míngtiān jiàn!', vi: 'Thối lại các cháu 9 tệ. Mai gặp nhé!' },
      ],
    },
    {
      t: 'note',
      title: 'Để ý trong tình huống 3',
      items: [
        '**多少钱一斤 duōshao qián yì jīn** = bao nhiêu tiền một 斤. Trả lời theo cùng khuôn: **五块五一斤 wǔ kuài wǔ yì jīn**, giá đứng trước, đơn vị đứng sau.',
        '**五块五 wǔ kuài wǔ** = 5 tệ 5 hào (5,5 tệ). Chữ 毛 ở cuối thường được bỏ khi nói. Đây không phải 55 tệ: 55 tệ là 五十五块 wǔshíwǔ kuài.',
        '**大的 dà de** = loại to, cái to. Tính từ + **的** thay cho cả cụm "quả táo to" khi ai cũng biết đang nói về táo.',
        '**这些** zhèxiē = những cái này, **那些** nàxiē = những cái kia. Đã có 些 thì không thêm 个, 本 nữa.',
        '**不要了 bú yào le** = "thôi, không lấy nữa", từ chối nhẹ nhàng. **还** hái (còn, nữa) học ở Bài 9.',
        '**斤** là 500 gam. Nghe "một cân 5 tệ rưỡi" mà nghĩ là một ki-lô thì sẽ tính sai một nửa.',
      ],
    },
    {
      t: 'examples',
      items: [
        { en: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', ro: 'Píngguǒ duōshao qián yì jīn?', vi: 'Táo bao nhiêu tiền một cân (nửa ki-lô)?' },
        { en: '{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}。', ro: 'Wǔ kuài wǔ yì jīn.', vi: '5 tệ 5 một cân.' },
        { en: '{大|dà}{的|de}{很|hěn}{贵|guì}，{小|xiǎo}{的|de}{很|hěn}{便宜|piányi}。', ro: 'Dà de hěn guì, xiǎo de hěn piányi.', vi: 'Loại to đắt, loại nhỏ rẻ.' },
        { en: '{我们|wǒmen}{要|yào}{两|liǎng}{斤|jīn}。', ro: 'Wǒmen yào liǎng jīn.', vi: 'Chúng tôi lấy hai cân.' },
        { en: '{两|liǎng}{斤|jīn}{十一|shíyī}{块|kuài}。', ro: 'Liǎng jīn shíyī kuài.', vi: 'Hai cân 11 tệ.' },
      ],
    },
    { t: 'h', text: 'Văn hoá: tiền Trung Quốc và chuyện trả giá' },
    {
      t: 'p',
      text: 'Đồng tiền của Trung Quốc là **人民币** (rénmínbì — nhân dân tệ, từ mở rộng), ký hiệu **¥**. Trên bảng giá, hoá đơn viết **元** yuán và **角** jiǎo; khi nói chuyện mọi người dùng **块** kuài và **毛** máo. Hai cách chỉ cùng một thứ: 1元 = 1块, 1角 = 1毛. Người Việt ở Trung Quốc quen gọi 块 là "tệ" và 毛 là "hào".',
    },
    {
      t: 'table',
      caption: 'Viết một đằng, nói một nẻo — cùng một số tiền',
      head: ['Trên bảng giá', 'Khi nói', 'Pinyin', 'Nghĩa'],
      rows: [
        ['5元', '五块', 'wǔ kuài', '5 tệ'],
        ['0.5元 / 5角', '五毛', 'wǔ máo', '5 hào (nửa tệ)'],
        ['12.5元', '十二块五', "shí'èr kuài wǔ", '12 tệ 5 hào'],
        ['100元', '一百块', 'yìbǎi kuài', '100 tệ'],
      ],
    },
    {
      t: 'note',
      title: 'Đi mua đồ ở Trung Quốc nên biết',
      items: [
        'Siêu thị, hiệu sách, cửa hàng có dán giá thường **không trả giá**. Chợ, sạp vỉa hè, cửa hàng nhỏ không dán giá thì có thể xin bớt bằng câu 便宜一点儿，好吗？ Piányi yìdiǎnr, hǎo ma?',
        'Phần lớn người Trung Quốc trả tiền bằng cách **quét mã** trên điện thoại. Bạn vẫn cần nghe đúng giá để kiểm tra số tiền trước khi bấm trả.',
        'Tờ và đồng tiền nhỏ (1毛, 5毛) giờ ít thấy, nhưng giá có số lẻ như 三块二, 九块九 vẫn gặp mỗi ngày.',
      ],
    },
  ],
};

/* ══════════════════════════ 2. TỪ VỰNG ══════════════════════════ */

const TU_VUNG: Lesson = {
  id: 'b8-tu-vung',
  kind: 'vocab',
  title: 'Từ vựng Bài 8 — 29 từ mới + 8 từ ôn: tiền, mua bán, đồ vật',
  goal: 'Nghe, đọc đúng thanh điệu và dùng được 29 từ mới (cùng 8 từ ôn) để chỉ đồ vật, hỏi giá, trả tiền và gọi tên món đồ hay mua.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Ghi nhớ trước khi học',
      items: [
        '**Tiền**: 钱 (tiền) · 多少钱 (bao nhiêu tiền) · 块 (tệ) · 毛 (hào) · 元 (tệ, văn viết) · 贵 (đắt) · 便宜 (rẻ).',
        '**Mua bán**: 买 mǎi (mua, thanh 3) và 卖 mài (bán, thanh 4) chỉ khác thanh. 卖 có thêm chữ 十 trên đầu.',
        '**Chỉ đồ**: 这 (này) · 那 (kia) · 这些 (những cái này) · 那些 (những cái kia).',
        '**Lượng từ mới**: 本 (quyển) · 件 (chiếc áo) · 斤 (nửa ki-lô). Âm Hán Việt giúp nhớ nhanh: 钱 TIỀN · 水果 THUỶ QUẢ · 商店 THƯƠNG ĐIẾM · 衣服 Y PHỤC.',
      ],
    },
    { t: 'h', text: 'Nhóm 1 — Tiền và giá cả (9 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{钱|qián}', pos: 'danh từ', ipa: 'qián', vi: 'tiền', ex: '{我|wǒ}{没有|méiyǒu}{钱|qián}。', exRo: 'Wǒ méiyǒu qián.', exVi: 'Tôi không có tiền.', more: 'Hán Việt: **TIỀN**. Nghe gần như tiếng Việt. Bộ 钅 (kim loại) vì tiền xưa đúc bằng đồng.' },
        { w: '{多少钱|duōshao qián}', pos: 'cụm từ hỏi', ipa: 'duōshao qián', vi: 'bao nhiêu tiền', ex: '{这|zhè}{个|ge}{多少钱|duōshao qián}？', exRo: 'Zhè ge duōshao qián?', exVi: 'Cái này bao nhiêu tiền?', more: '多少 (bao nhiêu, Bài 5) + 钱. 少 đọc nhẹ: duō**shao**. Câu đã có 多少 thì không thêm 吗.' },
        { w: '{块|kuài}', pos: 'lượng từ', ipa: 'kuài', vi: 'tệ, đồng (khi nói)', ex: '{这|zhè}{本|běn}{书|shū}{二十|èrshí}{块|kuài}。', exRo: 'Zhè běn shū èrshí kuài.', exVi: 'Quyển sách này 20 tệ.', more: 'Hán Việt: **KHỐI** (miếng, cục). 一块 yí kuài · **两块 liǎng kuài** (không nói ~~二块~~). Nói đủ là 二十块钱, thường bỏ 钱.' },
        { w: '{毛|máo}', pos: 'lượng từ', ipa: 'máo', vi: 'hào (một phần mười tệ, khi nói)', ex: '{那|nà}{个|ge}{五|wǔ}{毛|máo}。', exRo: 'Nà ge wǔ máo.', exVi: 'Cái kia 5 hào.', more: 'Hán Việt: **MAO** (lông). 1块 = 10毛. Sau số tệ thường bỏ 毛: 三块五（毛）.' },
        { w: '{元|yuán}', pos: 'lượng từ', ipa: 'yuán', vi: 'tệ (văn viết, bảng giá)', ex: '{这|zhè}{本|běn}{书|shū}{三十五|sānshíwǔ}{元|yuán}。', exRo: 'Zhè běn shū sānshíwǔ yuán.', exVi: 'Quyển sách này 35 tệ.', more: 'Hán Việt: **NGUYÊN**. Cùng giá trị với 块; 元 dùng trên nhãn giá, hoá đơn, bản tin. Nói hằng ngày dùng 块.' },
        { w: '{贵|guì}', pos: 'tính từ', ipa: 'guì', vi: 'đắt', ex: '{那|nà}{件|jiàn}{衣服|yīfu}{很|hěn}{贵|guì}。', exRo: 'Nà jiàn yīfu hěn guì.', exVi: 'Cái áo kia đắt.', more: 'Hán Việt: **QUÝ**. Đã gặp trong 贵姓 (quý danh). Phủ định: 不贵 bú guì (不 đọc bú vì 贵 thanh 4).' },
        { w: '{便宜|piányi}', pos: 'tính từ', ipa: 'piányi', vi: 'rẻ (từ mở rộng)', ex: '{苹果|píngguǒ}{很|hěn}{便宜|piányi}。', exRo: 'Píngguǒ hěn piányi.', exVi: 'Táo rất rẻ.', more: 'Hán Việt từng chữ: TIỆN NGHI, nhưng nghĩa ở đây là "rẻ", không phải "tiện nghi". Đọc **pián**yi, không đọc ~~biànyí~~.' },
        { w: '{一共|yígòng}', pos: 'phó từ', ipa: 'yígòng', vi: 'tổng cộng (từ mở rộng)', ex: '{一共|yígòng}{十一|shíyī}{块|kuài}。', exRo: 'Yígòng shíyī kuài.', exVi: 'Tổng cộng 11 tệ.', more: 'Hán Việt: **NHẤT CỘNG**. Đứng trước số tiền. 一 đọc **yí** trước 共 (thanh 4).' },
        { w: '{一点儿|yìdiǎnr}', pos: 'số lượng từ', ipa: 'yìdiǎnr', vi: 'một chút, một ít', ex: '{便宜|piányi}{一点儿|yìdiǎnr}，{好|hǎo}{吗|ma}？', exRo: 'Piányi yìdiǎnr, hǎo ma?', exVi: 'Rẻ hơn một chút được không?', more: 'Hán Việt: NHẤT ĐIỂM + 儿. Tính từ + 一点儿 = "… hơn một chút". Đọc liền: yìdiǎnr, cuối từ cong lưỡi.' },
      ],
    },
    { t: 'h', text: 'Nhóm 2 — Mua và bán (8 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{买|mǎi}', pos: 'động từ', ipa: 'mǎi', vi: 'mua', ex: '{我|wǒ}{买|mǎi}{一|yì}{本|běn}{书|shū}。', exRo: 'Wǒ mǎi yì běn shū.', exVi: 'Tôi mua một quyển sách.', more: 'Hán Việt: **MÃI** (trong "mãi mại"). **Thanh 3**. Phủ định: 不买 bù mǎi.' },
        { w: '{卖|mài}', pos: 'động từ', ipa: 'mài', vi: 'bán (từ mở rộng)', ex: '{老板|lǎobǎn}{卖|mài}{水果|shuǐguǒ}。', exRo: 'Lǎobǎn mài shuǐguǒ.', exVi: 'Bà chủ bán hoa quả.', more: 'Hán Việt: **MẠI** (thương mại). **Thanh 4**. Mẹo: 卖 = 十 + 买, có hàng chất trên đầu mới bán được.' },
        { w: '{要|yào}', pos: 'động từ', ipa: 'yào', vi: 'muốn lấy, muốn mua; cần', ex: '{我|wǒ}{要|yào}{两|liǎng}{个|ge}。', exRo: 'Wǒ yào liǎng ge.', exVi: 'Tôi lấy hai cái.', more: 'Hán Việt: **YẾU** (cần yếu). Phủ định khi mua đồ: 不要 bú yào (không lấy).' },
        { w: '{给|gěi}', pos: 'động từ', ipa: 'gěi', vi: 'đưa, cho', ex: '{给|gěi}{您|nín}{五十|wǔshí}{块|kuài}。', exRo: 'Gěi nín wǔshí kuài.', exVi: 'Gửi anh/chị 50 tệ.', more: 'Hán Việt: **CẤP** (cung cấp). 给 + người + đồ: thứ tự giống tiếng Việt "đưa anh 50 tệ".' },
        { w: '{找|zhǎo}', pos: 'động từ', ipa: 'zhǎo', vi: 'thối lại (tiền thừa); tìm', ex: '{找|zhǎo}{你|nǐ}{五|wǔ}{块|kuài}。', exRo: 'Zhǎo nǐ wǔ kuài.', exVi: 'Thối lại bạn 5 tệ.', more: 'Hán Việt: TRẢO. Ở quầy thu tiền là "thối tiền"; ở chỗ khác là "tìm": 我找王明 (tôi tìm Vương Minh).' },
        { w: '{东西|dōngxi}', pos: 'danh từ', ipa: 'dōngxi', vi: 'đồ, đồ đạc, thứ', ex: '{我|wǒ}{去|qù}{买|mǎi}{东西|dōngxi}。', exRo: 'Wǒ qù mǎi dōngxi.', exVi: 'Tôi đi mua đồ.', more: 'Hán Việt từng chữ: ĐÔNG TÂY. 西 đọc **nhẹ** thì là "đồ vật" (dōngxi); đọc rõ thanh 1 (dōngxī) là hai hướng đông và tây.' },
        { w: '{商店|shāngdiàn}', pos: 'danh từ', ipa: 'shāngdiàn', vi: 'cửa hàng', ex: '{那|nà}{是|shì}{一|yí}{个|ge}{商店|shāngdiàn}。', exRo: 'Nà shì yí ge shāngdiàn.', exVi: 'Kia là một cửa hàng.', more: 'Hán Việt: **THƯƠNG ĐIẾM**. 店 = tiệm, gặp lại trong 书店, 饭店.' },
        { w: '{书店|shūdiàn}', pos: 'danh từ', ipa: 'shūdiàn', vi: 'hiệu sách', ex: '{书店|shūdiàn}{几|jǐ}{点|diǎn}{下班|xiàbān}？', exRo: 'Shūdiàn jǐ diǎn xiàbān?', exVi: 'Hiệu sách mấy giờ nghỉ?', more: 'Hán Việt: **THƯ ĐIẾM** = 书 (sách) + 店 (tiệm). Ghép được luôn khi biết hai chữ.' },
      ],
    },
    { t: 'h', text: 'Nhóm 3 — Chỉ đồ vật và món đồ hay mua (12 từ)' },
    {
      t: 'vocab',
      items: [
        { w: '{这|zhè}', pos: 'đại từ chỉ định', ipa: 'zhè', vi: 'này, đây (gần người nói)', ex: '{这|zhè}{是|shì}{我|wǒ}{的|de}{书|shū}。', exRo: 'Zhè shì wǒ de shū.', exVi: 'Đây là sách của tôi.', more: 'Hán Việt: GIÁ (ít gặp trong tiếng Việt). Trước lượng từ nhiều người Bắc Kinh đọc **zhèi**: 这个 zhèige. Bạn đọc zhè là đúng chuẩn.' },
        { w: '{那|nà}', pos: 'đại từ chỉ định', ipa: 'nà', vi: 'kia, đó (xa người nói)', ex: '{那|nà}{是|shì}{谁|shéi}{的|de}{手机|shǒujī}？', exRo: 'Nà shì shéi de shǒujī?', exVi: 'Kia là điện thoại của ai?', more: 'Hán Việt: NA. **Thanh 4**. Đừng lẫn với 哪 nǎ (nào, thanh 3, có bộ 口).' },
        { w: '{这些|zhèxiē}', pos: 'đại từ chỉ định', ipa: 'zhèxiē', vi: 'những cái này', ex: '{这些|zhèxiē}{是|shì}{我|wǒ}{的|de}{东西|dōngxi}。', exRo: 'Zhèxiē shì wǒ de dōngxi.', exVi: 'Những thứ này là đồ của tôi.', more: '这 + 些 (một số). Sau 些 đặt thẳng danh từ: 这些书, không nói ~~这些本书~~.' },
        { w: '{那些|nàxiē}', pos: 'đại từ chỉ định', ipa: 'nàxiē', vi: 'những cái kia', ex: '{那些|nàxiē}{衣服|yīfu}{很|hěn}{贵|guì}。', exRo: 'Nàxiē yīfu hěn guì.', exVi: 'Những cái áo kia đắt.', more: '那 + 些. Hỏi "những cái nào" là 哪些 nǎxiē (thanh 3).' },
        { w: '{本|běn}', pos: 'lượng từ', ipa: 'běn', vi: 'quyển, cuốn (sách, vở)', ex: '{我|wǒ}{有|yǒu}{三|sān}{本|běn}{书|shū}。', exRo: 'Wǒ yǒu sān běn shū.', exVi: 'Tôi có ba quyển sách.', more: 'Hán Việt: **BẢN** (một bản sách). 一本 đọc yì běn. Đừng dịch "quyển sách" thành 书本.' },
        { w: '{件|jiàn}', pos: 'lượng từ', ipa: 'jiàn', vi: 'chiếc, cái (áo); việc (từ mở rộng)', ex: '{我|wǒ}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。', exRo: 'Wǒ mǎi yí jiàn yīfu.', exVi: 'Tôi mua một cái áo.', more: 'Hán Việt: **KIỆN** (bưu kiện, sự kiện). 一件 đọc yí jiàn vì 件 thanh 4.' },
        { w: '{斤|jīn}', pos: 'lượng từ', ipa: 'jīn', vi: 'cân Trung Quốc = 500 gam (từ mở rộng)', ex: '{我|wǒ}{要|yào}{两|liǎng}{斤|jīn}{苹果|píngguǒ}。', exRo: 'Wǒ yào liǎng jīn píngguǒ.', exVi: 'Tôi lấy hai cân táo (1 ki-lô).', more: 'Hán Việt: **CÂN**. Cẩn thận: bằng **nửa** cân của ta. Một ki-lô là 两斤 hoặc 一公斤 (yì gōngjīn, từ mở rộng).' },
        { w: '{书|shū}', pos: 'danh từ', ipa: 'shū', vi: 'sách', ex: '{这|zhè}{本|běn}{书|shū}{很|hěn}{好|hǎo}。', exRo: 'Zhè běn shū hěn hǎo.', exVi: 'Quyển sách này hay.', more: 'Hán Việt: **THƯ** (thư viện). Lá thư tiếng Trung là 信, không phải 书.' },
        { w: '{衣服|yīfu}', pos: 'danh từ', ipa: 'yīfu', vi: 'quần áo, áo', ex: '{你|nǐ}{的|de}{衣服|yīfu}{很|hěn}{好看|hǎokàn}。', exRo: 'Nǐ de yīfu hěn hǎokàn.', exVi: 'Áo của bạn đẹp.', more: 'Hán Việt: **Y PHỤC**. 服 đọc **nhẹ**: yīfu.' },
        { w: '{好看|hǎokàn}', pos: 'tính từ', ipa: 'hǎokàn', vi: 'đẹp, ưa nhìn; (sách, phim) hay', ex: '{这|zhè}{件|jiàn}{很|hěn}{好看|hǎokàn}。', exRo: 'Zhè jiàn hěn hǎokàn.', exVi: 'Cái này đẹp.', more: '好 + 看 (nhìn) = nhìn thấy đẹp. Dùng cho người, đồ vật, và cả sách, phim hay.' },
        { w: '{水果|shuǐguǒ}', pos: 'danh từ', ipa: 'shuǐguǒ', vi: 'hoa quả, trái cây', ex: '{我|wǒ}{买|mǎi}{水果|shuǐguǒ}。', exRo: 'Wǒ mǎi shuǐguǒ.', exVi: 'Tôi mua hoa quả.', more: 'Hán Việt: **THUỶ QUẢ**. Hai chữ đều thanh 3, đọc thực tế là shuíguǒ.' },
        { w: '{苹果|píngguǒ}', pos: 'danh từ', ipa: 'píngguǒ', vi: 'quả táo (từ mở rộng)', ex: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', exRo: 'Píngguǒ duōshao qián yì jīn?', exVi: 'Táo bao nhiêu tiền một cân?', more: 'Hán Việt: **BÌNH QUẢ**. Đếm quả: 一个苹果 yí ge píngguǒ; tính cân: 一斤苹果.' },
      ],
    },
    { t: 'h', text: 'Nhóm 4 — Từ cũ dùng nhiều trong bài (8 từ ôn)' },
    {
      t: 'p',
      text: 'Tám từ sau đã học ở Bài 4 và Bài 5. Khi mua đồ bạn dùng lại chúng liên tục, chỉ đổi danh từ đi kèm.',
    },
    {
      t: 'vocab',
      items: [
        { w: '{多少|duōshao}', pos: 'đại từ nghi vấn', ipa: 'duōshao', vi: 'bao nhiêu', ex: '{你|nǐ}{要|yào}{多少|duōshao}？', exRo: 'Nǐ yào duōshao?', exVi: 'Bạn lấy bao nhiêu?', more: 'Ôn Bài 5. Hán Việt: ĐA THIỂU. Hỏi số lượng bất kỳ, thường là số lớn.' },
        { w: '{几|jǐ}', pos: 'đại từ nghi vấn', ipa: 'jǐ', vi: 'mấy', ex: '{你|nǐ}{要|yào}{几|jǐ}{个|ge}？', exRo: 'Nǐ yào jǐ ge?', exVi: 'Bạn lấy mấy cái?', more: 'Ôn Bài 4. Đoán là số nhỏ thì hỏi 几, và phải có lượng từ theo sau: 几个, 几本, 几斤.' },
        { w: '{两|liǎng}', pos: 'số từ', ipa: 'liǎng', vi: 'hai (trước lượng từ)', ex: '{两|liǎng}{本|běn}{书|shū}{六十|liùshí}{块|kuài}。', exRo: 'Liǎng běn shū liùshí kuài.', exVi: 'Hai quyển sách 60 tệ.', more: 'Ôn Bài 4–5. Trước 个, 本, 件, 斤, 块 đều dùng 两.' },
        { w: '{个|ge}', pos: 'lượng từ', ipa: 'ge', vi: 'cái, quả, người…', ex: '{这|zhè}{个|ge}{多少钱|duōshao qián}？', exRo: 'Zhè ge duōshao qián?', exVi: 'Cái này bao nhiêu tiền?', more: 'Ôn Bài 4. Lượng từ chung. Quên lượng từ riêng thì dùng tạm 个, người nghe vẫn hiểu.' },
        { w: '{百|bǎi}', pos: 'số từ', ipa: 'bǎi', vi: 'trăm', ex: '{这|zhè}{件|jiàn}{衣服|yīfu}{两百|liǎngbǎi}{块|kuài}。', exRo: 'Zhè jiàn yīfu liǎngbǎi kuài.', exVi: 'Cái áo này 200 tệ.', more: 'Ôn Bài 5. 100 là 一百 yìbǎi. 200 nói **两百** hoặc 二百 đều được.' },
        { w: '{大|dà}', pos: 'tính từ', ipa: 'dà', vi: 'to, lớn', ex: '{我|wǒ}{要|yào}{大|dà}{的|de}。', exRo: 'Wǒ yào dà de.', exVi: 'Tôi lấy cái to.', more: 'Ôn Bài 5. 大的 = cái to, loại to.' },
        { w: '{小|xiǎo}', pos: 'tính từ', ipa: 'xiǎo', vi: 'nhỏ, bé', ex: '{小|xiǎo}{的|de}{很|hěn}{便宜|piányi}。', exRo: 'Xiǎo de hěn piányi.', exVi: 'Loại nhỏ thì rẻ.', more: 'Ôn Bài 5. 小的 = cái nhỏ, loại nhỏ.' },
        { w: '{的|de}', pos: 'trợ từ', ipa: 'de', vi: 'của; (sau tính từ) cái …, loại …', ex: '{这|zhè}{是|shì}{谁|shéi}{的|de}？', exRo: 'Zhè shì shéi de?', exVi: 'Cái này của ai?', more: 'Ôn Bài 4. Bỏ được danh từ phía sau khi đã rõ: 我的 (của tôi), 大的 (cái to).' },
      ],
    },
    {
      t: 'note',
      title: 'Từ vựng Bài 8 người Việt hay nhầm',
      items: [
        '**买 ≠ 卖**: mua là **mǎi** (thanh 3, xuống trầm), bán là **mài** (thanh 4, rơi nhanh). Nói sai thanh là đảo ngược ý.',
        '**那 ≠ 哪**: 那 nà = kia; 哪 nǎ = nào. Muốn hỏi "cái nào" phải kéo giọng xuống trầm: 哪个？ Nǎ ge?',
        '**斤 ≠ ki-lô**: 一斤 là 500 gam. Người Việt nghe "cân" rất dễ hiểu thành ki-lô.',
        '**东西 đọc nhẹ chữ sau**: dōngxi là đồ vật. Dùng 东西 để chỉ người dễ thành lời xúc phạm, nên ở mức này chỉ dùng cho đồ vật.',
        '**二百五** èrbǎiwǔ là tiếng lóng chê người ngốc nghếch (từ mở rộng). Khi nói giá 250 tệ, dùng 两百五十块 liǎngbǎi wǔshí kuài thì không ai cười.',
      ],
    },
    {
      t: 'table',
      caption: 'Tóm tắt: hỏi gì — đáp gì khi mua đồ',
      head: ['Hỏi', 'Đáp', 'Nghĩa'],
      rows: [
        ['这本书多少钱？', '三十五块。', 'Quyển sách này bao nhiêu? — 35 tệ.'],
        ['苹果多少钱一斤？', '五块五一斤。', 'Táo bao nhiêu một cân? — 5 tệ 5 một cân.'],
        ['你要哪件？', '我要那件。', 'Bạn lấy cái nào? — Tôi lấy cái kia.'],
        ['你要几个？', '我要两个。', 'Bạn lấy mấy cái? — Tôi lấy hai cái.'],
        ['这是谁的书？', '是我的。', 'Đây là sách của ai? — Của tôi.'],
        ['便宜一点儿，好吗？', '好，三十块。', 'Bớt chút được không? — Được, 30 tệ.'],
      ],
    },
    {
      t: 'mcq',
      id: 'b8-tv-nghia',
      title: 'Kiểm tra nghĩa từ Bài 8',
      items: [
        m('{多少钱|duōshao qián} dùng để hỏi gì?', ['tuổi', 'số điện thoại', 'giá tiền', 'giờ giấc'], 2, '多少钱 = bao nhiêu tiền. Hỏi tuổi là 多大, hỏi giờ là 几点, hỏi số điện thoại là 电话是多少.'),
        m('{买|mǎi} nghĩa là gì?', ['mua', 'bán', 'đưa', 'lấy tiền thừa'], 0, '买 mǎi (thanh 3) = mua. Bán là 卖 mài, đưa là 给, thối tiền là 找.'),
        m('{便宜|piányi} trái nghĩa với từ nào?', ['大', '好看', '小', '贵'], 3, '便宜 (rẻ) ↔ 贵 (đắt). 大 ↔ 小 là to ↔ nhỏ; 好看 là đẹp.'),
        m('Trên bảng giá ghi 35元. Khi nói, người ta thường đọc 元 thành gì?', ['毛', '块', '斤', '本'], 1, '元 (viết) = 块 (nói). 毛 là hào, 斤 là nửa ki-lô, 本 là quyển.'),
        m('{毛|máo} trong {五|wǔ}{毛|máo} nghĩa là gì?', ['tệ', 'hào', 'nửa ki-lô', 'quyển'], 1, '1块 = 10毛, nên 五毛 là nửa tệ. Tệ là 块, nửa ki-lô là 斤, quyển là 本.'),
        m('Lượng từ nào đi với {书|shū}?', ['件', '斤', '口', '本'], 3, '一本书. 件 đi với áo, 斤 đo cân nặng, 口 đếm người trong nhà.'),
        m('Lượng từ nào đi với {衣服|yīfu}?', ['件', '本', '口', '岁'], 0, '一件衣服. 本 đi với sách, 口 đếm người trong nhà, 岁 là tuổi.'),
        m('{那些|nàxiē} nghĩa là gì?', ['những cái này', 'cái nào', 'những cái kia', 'một chút'], 2, '那 (kia) + 些 (những). "Những cái này" là 这些, "cái nào" là 哪个, "một chút" là 一点儿.'),
        m('Ở quầy thu tiền, {找|zhǎo}{你|nǐ}{五|wǔ}{块|kuài} nghĩa là gì?', ['Tìm bạn 5 tệ', 'Bạn đưa 5 tệ', 'Bớt cho bạn 5 tệ', 'Thối lại bạn 5 tệ'], 3, '找 lúc trả tiền là "thối lại". Nghĩa "tìm" không hợp ở quầy thu tiền; "đưa" là 给, "bớt" là 便宜.'),
        m('{一|yì}{斤|jīn} nặng bao nhiêu?', ['1 ki-lô', '100 gam', '500 gam', '2 ki-lô'], 2, '一斤 = nửa ki-lô. Một ki-lô là 两斤 hoặc 一公斤.'),
        m('{东西|dōngxi} đọc dōngxi nghĩa là gì?', ['cửa hàng', 'đồ đạc', 'quần áo', 'hướng đông'], 1, '东西 (chữ sau đọc nhẹ) = đồ đạc. Cửa hàng là 商店, quần áo là 衣服, hướng đông chỉ là 东.'),
        m('Bạn nói gì khi thấy giá quá cao?', ['太贵了！', '很便宜！', '不客气！', '一共！'], 0, '太贵了 = đắt quá. 很便宜 là rất rẻ, 不客气 đáp lời cảm ơn, 一共 là tổng cộng.'),
      ],
    },
  ],
};

/* ══════════════════════════ 3. NGỮ PHÁP ══════════════════════════ */

const NGU_PHAP: Lesson = {
  id: 'b8-ngu-phap',
  kind: 'grammar',
  title: 'Ngữ pháp Bài 8 — 这/那, lượng từ 本/件/斤, 多少钱, cách đọc giá 块/毛, 要',
  goal: 'Đặt đúng thứ tự "này/kia + lượng từ + danh từ", hỏi giá theo món và theo đơn vị, đọc đúng giá có số lẻ, và nói mình muốn lấy hay không lấy món gì.',
  minutes: 50,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Năm điểm ngữ pháp',
      items: [
        '**① 这 / 那 làm chủ ngữ**: **这是我的书。 Zhè shì wǒ de shū.** (Đây là sách của tôi.)',
        '**② 这 / 那 + (số) + lượng từ + danh từ**: **这本书**, **那两件衣服**. Thứ tự ngược tiếng Việt.',
        '**③ Hỏi giá**: **món đồ + 多少钱？** · **多少钱 + 一 + đơn vị？** (多少钱一斤？)',
        '**④ Đọc giá**: số + **块** + số + (**毛**). 2 tệ là **两块**; 2,2 tệ là **两块二**; 10,05 tệ là **十块零五分**.',
        '**⑤ 要**: **要 + danh từ** (lấy cái gì) · **要 + động từ** (muốn, cần làm gì) · **不要 + danh từ** (không lấy).',
      ],
    },
    { t: 'h', text: '① 这 và 那 làm chủ ngữ: "đây là…", "kia là…"' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '这 / 那 + 是 + N。',
          vi: 'Giới thiệu hay hỏi về vật, người ở gần (这) hoặc ở xa (那)',
          examples: [
            { en: '{这|zhè}{是|shì}{我|wǒ}{的|de}{书|shū}。', ro: 'Zhè shì wǒ de shū.', vi: 'Đây là sách của tôi.' },
            { en: '{那|nà}{是|shì}{一|yí}{个|ge}{书店|shūdiàn}。', ro: 'Nà shì yí ge shūdiàn.', vi: 'Kia là một hiệu sách.' },
            { en: '{这|zhè}{是|shì}{什么|shénme}？', ro: 'Zhè shì shénme?', vi: 'Đây là cái gì?' },
            { en: '{那|nà}{是|shì}{谁|shéi}？', ro: 'Nà shì shéi?', vi: 'Kia là ai?' },
            { en: '{这|zhè}{是|shì}{兰兰|Lánlan}，{那|nà}{是|shì}{安娜|Ānnà}。', ro: 'Zhè shì Lánlan, nà shì Ānnà.', vi: 'Đây là Lan, kia là Anna.' },
          ],
        },
        {
          formula: '这 / 那 + 不是 + N。',
          vi: 'Phủ định: thêm 不 trước 是, giống Bài 3',
          examples: [
            { en: '{这|zhè}{不|bú}{是|shì}{我|wǒ}{的|de}{手机|shǒujī}。', ro: 'Zhè bú shì wǒ de shǒujī.', vi: 'Đây không phải điện thoại của tôi.' },
            { en: '{那|nà}{不|bú}{是|shì}{商店|shāngdiàn}，{是|shì}{学校|xuéxiào}。', ro: 'Nà bú shì shāngdiàn, shì xuéxiào.', vi: 'Kia không phải cửa hàng, là trường học.' },
            { en: '{这|zhè}{不|bú}{是|shì}{水果|shuǐguǒ}。', ro: 'Zhè bú shì shuǐguǒ.', vi: 'Đây không phải hoa quả.' },
            { en: '{那|nà}{不|bú}{是|shì}{我|wǒ}{的|de}，{是|shì}{王明|Wáng Míng}{的|de}。', ro: 'Nà bú shì wǒ de, shì Wáng Míng de.', vi: 'Cái kia không phải của tôi, là của Vương Minh.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**这** zhè chỉ vật ở **gần** người nói, **那** nà chỉ vật ở **xa** người nói. Khi đứng trước 是, hai chữ này đứng một mình được: 这是…, 那是…. Tiếng Việt có ba mức "này – đó – kia", còn tiếng Trung chỉ có hai, nên "đó" và "kia" đều dùng **那**. Khi giới thiệu người, cũng dùng 这是…: **这是我朋友。 Zhè shì wǒ péngyou.** Câu hỏi có 什么 hoặc 谁 thì không thêm 吗, đúng như Bài 2.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['这是你的书吗？ Zhè shì nǐ de shū ma?', '是，这是我的书。 Shì, zhè shì wǒ de shū.', '不是，这是安娜的书。 Bú shì, zhè shì Ānnà de shū.'],
        ['那是商店吗？ Nà shì shāngdiàn ma?', '对，那是商店。 Duì, nà shì shāngdiàn.', '不是，那是书店。 Bú shì, nà shì shūdiàn.'],
        ['这是什么？ Zhè shì shénme?', '这是苹果。 Zhè shì píngguǒ.', '这不是苹果。 Zhè bú shì píngguǒ.'],
        ['那是谁？ Nà shì shéi?', '那是李老师。 Nà shì Lǐ lǎoshī.', '那不是李老师，是王明的妈妈。 Nà bú shì Lǐ lǎoshī, shì Wáng Míng de māma.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — ghép 这/那 + 是/不是 + danh từ',
      head: ['Chỉ', '是 / 不是', 'Danh từ', 'Câu hoàn chỉnh'],
      rows: [
        ['这', '是', '我的手机', '这是我的手机。 Zhè shì wǒ de shǒujī.'],
        ['这', '不是', '我的衣服', '这不是我的衣服。 Zhè bú shì wǒ de yīfu.'],
        ['那', '是', '书店', '那是书店。 Nà shì shūdiàn.'],
        ['那', '不是', '我们的老师', '那不是我们的老师。 Nà bú shì wǒmen de lǎoshī.'],
        ['这些', '是', '水果', '这些是水果。 Zhèxiē shì shuǐguǒ.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Nhầm **那** nà (kia) với **哪** nǎ (nào): ~~哪是我的书。~~ → **那是我的书。** Câu kể dùng 那 thanh 4, câu hỏi chọn dùng 哪 thanh 3.',
        'Dùng 这/那 đứng một mình **sau động từ**: ~~我要这。~~ → **我要这个。 Wǒ yào zhè ge.** Ở vị trí tân ngữ, câu tự nhiên cần thêm lượng từ.',
        'Dịch "Đây có phải…" thành câu có hai dấu hỏi: ~~这是不是你的书吗？~~ → **这是你的书吗？**',
      ],
    },
    { t: 'rule', formula: '这 / 那 + 是 + N。 · 这 / 那 + 不是 + N。', vi: '这 cho vật ở gần, 那 cho vật ở xa ("đó" và "kia" đều là 那).' },
    { t: 'h', text: '② 这 / 那 + (số) + lượng từ + danh từ' },
    {
      t: 'patterns',
      rows: [
        {
          formula: '这 / 那 / 哪 + lượng từ + N',
          vi: '"cái… này", "cái… kia", "cái… nào": lượng từ đứng GIỮA, danh từ đứng CUỐI',
          examples: [
            { en: '{这|zhè}{本|běn}{书|shū}{很|hěn}{好|hǎo}。', ro: 'Zhè běn shū hěn hǎo.', vi: 'Quyển sách này hay.' },
            { en: '{那|nà}{件|jiàn}{衣服|yīfu}{很|hěn}{贵|guì}。', ro: 'Nà jiàn yīfu hěn guì.', vi: 'Cái áo kia đắt.' },
            { en: '{这|zhè}{个|ge}{苹果|píngguǒ}{很|hěn}{大|dà}。', ro: 'Zhè ge píngguǒ hěn dà.', vi: 'Quả táo này to.' },
            { en: '{你|nǐ}{要|yào}{哪|nǎ}{本|běn}{书|shū}？', ro: 'Nǐ yào nǎ běn shū?', vi: 'Bạn lấy quyển sách nào?' },
          ],
        },
        {
          formula: '这 / 那 + số + lượng từ + N',
          vi: 'Có số thì số đứng ngay trước lượng từ',
          examples: [
            { en: '{这|zhè}{两|liǎng}{本|běn}{书|shū}{是|shì}{我|wǒ}{的|de}。', ro: 'Zhè liǎng běn shū shì wǒ de.', vi: 'Hai quyển sách này là của tôi.' },
            { en: '{那|nà}{三|sān}{件|jiàn}{衣服|yīfu}{很|hěn}{好看|hǎokàn}。', ro: 'Nà sān jiàn yīfu hěn hǎokàn.', vi: 'Ba cái áo kia đẹp.' },
            { en: '{这|zhè}{两|liǎng}{个|ge}{苹果|píngguǒ}{很|hěn}{小|xiǎo}。', ro: 'Zhè liǎng ge píngguǒ hěn xiǎo.', vi: 'Hai quả táo này nhỏ.' },
            { en: '{那|nà}{两|liǎng}{个|ge}{人|rén}{是|shì}{谁|shéi}？', ro: 'Nà liǎng ge rén shì shéi?', vi: 'Hai người kia là ai?' },
          ],
        },
        {
          formula: '这些 / 那些 + N',
          vi: '"những… này", "những… kia": không thêm lượng từ nữa',
          examples: [
            { en: '{这些|zhèxiē}{书|shū}{很|hěn}{便宜|piányi}。', ro: 'Zhèxiē shū hěn piányi.', vi: 'Những quyển sách này rẻ.' },
            { en: '{那些|nàxiē}{水果|shuǐguǒ}{是|shì}{老板|lǎobǎn}{的|de}。', ro: 'Nàxiē shuǐguǒ shì lǎobǎn de.', vi: 'Chỗ hoa quả kia là của bà chủ.' },
            { en: '{这些|zhèxiē}{东西|dōngxi}{一共|yígòng}{多少钱|duōshao qián}？', ro: 'Zhèxiē dōngxi yígòng duōshao qián?', vi: 'Những thứ này tổng cộng bao nhiêu tiền?' },
            { en: '{我|wǒ}{不|bú}{要|yào}{那些|nàxiē}{衣服|yīfu}。', ro: 'Wǒ bú yào nàxiē yīfu.', vi: 'Tôi không lấy những cái áo kia.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Tiếng Việt nói "**quyển sách này**": lượng từ, danh từ, rồi mới tới "này". Tiếng Trung đưa "này" lên **đầu**: **这 + 本 + 书**. Lượng từ cần giữ lại dù không có số đếm: nói 这本书, không nói ~~这书~~ khi mới học (người bản xứ đôi khi bỏ lượng từ trong lời nói nhanh, nhưng câu đủ luôn an toàn). Khi cả hai người đã biết đang nói về món gì, bỏ **danh từ** chứ không bỏ lượng từ: **这本**, **那件**, **这个**. Chỉ có **这些 / 那些** là đi thẳng với danh từ.',
    },
    {
      t: 'table',
      caption: 'Chọn lượng từ nào? (các lượng từ đã học đến Bài 8)',
      head: ['Lượng từ', 'Dùng cho', 'Ví dụ'],
      rows: [
        ['个', 'người, và nhiều vật không có lượng từ riêng', '一个朋友 yí ge péngyou · 两个苹果 liǎng ge píngguǒ'],
        ['口', 'người trong gia đình', '四口人 sì kǒu rén'],
        ['本', 'sách, vở', '一本书 yì běn shū'],
        ['件', 'áo; việc', '一件衣服 yí jiàn yīfu'],
        ['斤', 'cân nặng (500 gam)', '两斤水果 liǎng jīn shuǐguǒ'],
        ['块 / 毛 / 分', 'tiền', '三块钱 sān kuài qián · 五毛 wǔ máo'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['这本书是你的吗？ Zhè běn shū shì nǐ de ma?', '是，这本是我的。 Shì, zhè běn shì wǒ de.', '不是，这本是大伟的。 Bú shì, zhè běn shì Dàwěi de.'],
        ['你要哪件衣服？ Nǐ yào nǎ jiàn yīfu?', '我要这件。 Wǒ yào zhè jiàn.', '我不要这件，我要那件。 Wǒ bú yào zhè jiàn, wǒ yào nà jiàn.'],
        ['那两个人是学生吗？ Nà liǎng ge rén shì xuésheng ma?', '对，那两个人是学生。 Duì, nà liǎng ge rén shì xuésheng.', '不是，那两个人是老师。 Bú shì, nà liǎng ge rén shì lǎoshī.'],
        ['这些东西是谁的？ Zhèxiē dōngxi shì shéi de?', '这些是兰兰的。 Zhèxiē shì Lánlan de.', '这些不是我的。 Zhèxiē bú shì wǒ de.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — dựng cụm "… này / kia"',
      head: ['这 / 那', '(số)', 'Lượng từ', 'Danh từ', 'Cụm hoàn chỉnh'],
      rows: [
        ['这', '—', '本', '书', '这本书 zhè běn shū — quyển sách này'],
        ['那', '—', '件', '衣服', '那件衣服 nà jiàn yīfu — cái áo kia'],
        ['这', '两', '个', '苹果', '这两个苹果 zhè liǎng ge píngguǒ — hai quả táo này'],
        ['那', '三', '本', '书', '那三本书 nà sān běn shū — ba quyển sách kia'],
        ['这', '—', '个', '商店', '这个商店 zhè ge shāngdiàn — cửa hàng này'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Xếp theo thứ tự tiếng Việt: ~~本书这~~, ~~书这本~~ → **这本书**. Hễ có "này/kia" thì 这/那 đứng đầu cụm.',
        'Đặt số trước 这: ~~两这本书~~ → **这两本书 zhè liǎng běn shū**.',
        'Thêm lượng từ sau 些: ~~这些本书~~ → **这些书**. 些 đã là "một số" rồi.',
        'Dùng 二 trước lượng từ: ~~这二件衣服~~ → **这两件衣服 zhè liǎng jiàn yīfu**.',
      ],
    },
    { t: 'rule', formula: '这 / 那 / 哪 + (số) + lượng từ + N · 这些 / 那些 + N', vi: '"Này/kia" lên đầu, lượng từ đứng giữa, danh từ đứng cuối.' },
    { t: 'h', text: '③ Hỏi giá: 多少钱' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'Món đồ + 多少钱？',
          vi: 'Hỏi giá một món. Trả lời thẳng bằng số tiền, không cần 是',
          examples: [
            { en: '{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Zhè běn shū duōshao qián?', vi: 'Quyển sách này bao nhiêu tiền?' },
            { en: '{那|nà}{件|jiàn}{衣服|yīfu}{多少钱|duōshao qián}？', ro: 'Nà jiàn yīfu duōshao qián?', vi: 'Cái áo kia bao nhiêu tiền?' },
            { en: '{这|zhè}{个|ge}{多少钱|duōshao qián}？', ro: 'Zhè ge duōshao qián?', vi: 'Cái này bao nhiêu tiền?' },
            { en: '{一共|yígòng}{多少钱|duōshao qián}？', ro: 'Yígòng duōshao qián?', vi: 'Tổng cộng bao nhiêu tiền?' },
            { en: '{这|zhè}{本|běn}{书|shū}{三十|sānshí}{块|kuài}。', ro: 'Zhè běn shū sānshí kuài.', vi: 'Quyển sách này 30 tệ.' },
          ],
        },
        {
          formula: 'N + 多少钱 + 一 + đơn vị？',
          vi: 'Hỏi giá theo quả, theo cân, theo quyển. Trả lời: giá + 一 + đơn vị',
          examples: [
            { en: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', ro: 'Píngguǒ duōshao qián yì jīn?', vi: 'Táo bao nhiêu tiền một cân?' },
            { en: '{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}。', ro: 'Píngguǒ wǔ kuài wǔ yì jīn.', vi: 'Táo 5 tệ 5 một cân.' },
            { en: '{这些|zhèxiē}{书|shū}{多少钱|duōshao qián}{一|yì}{本|běn}？', ro: 'Zhèxiē shū duōshao qián yì běn?', vi: 'Sách này bao nhiêu tiền một quyển?' },
            { en: '{这些|zhèxiē}{书|shū}{十|shí}{块|kuài}{一|yì}{本|běn}。', ro: 'Zhèxiē shū shí kuài yì běn.', vi: 'Sách này 10 tệ một quyển.' },
          ],
        },
        {
          formula: 'Món đồ + 不是 + giá，是 + giá。',
          vi: 'Phủ định giá: phải có 不是, giống phủ định giờ và ngày',
          examples: [
            { en: '{这|zhè}{本|běn}{不|bú}{是|shì}{三十|sānshí}{块|kuài}，{是|shì}{三十五|sānshíwǔ}{块|kuài}。', ro: 'Zhè běn bú shì sānshí kuài, shì sānshíwǔ kuài.', vi: 'Quyển này không phải 30 tệ, là 35 tệ.' },
            { en: '{苹果|píngguǒ}{不|bú}{是|shì}{五|wǔ}{块|kuài}{一|yì}{斤|jīn}，{是|shì}{六|liù}{块|kuài}{一|yì}{斤|jīn}。', ro: 'Píngguǒ bú shì wǔ kuài yì jīn, shì liù kuài yì jīn.', vi: 'Táo không phải 5 tệ một cân, là 6 tệ một cân.' },
            { en: '{一共|yígòng}{不|bú}{是|shì}{二十|èrshí}{块|kuài}。', ro: 'Yígòng bú shì èrshí kuài.', vi: 'Tổng cộng không phải 20 tệ.' },
            { en: '{那|nà}{件|jiàn}{不|bú}{是|shì}{一百|yìbǎi}{块|kuài}，{是|shì}{两百|liǎngbǎi}{块|kuài}。', ro: 'Nà jiàn bú shì yìbǎi kuài, shì liǎngbǎi kuài.', vi: 'Cái kia không phải 100 tệ, là 200 tệ.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**多少钱** nghĩa đen là "bao nhiêu tiền", đặt **sau món đồ**, y như tiếng Việt: "quyển sách này | bao nhiêu tiền". Câu trả lời là câu vị ngữ danh từ, giống câu nói tuổi, ngày và giờ: 这本书三十五块. Thêm 是 (这本书是三十五块) thường chỉ khi nhấn mạnh hoặc đính chính. Hỏi giá theo đơn vị cũng cùng thứ tự với tiếng Việt: "táo | bao nhiêu tiền | một cân" = 苹果 | 多少钱 | 一斤. Người bản xứ còn nói đảo lại 一斤多少钱, nghĩa như nhau.',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['这本书多少钱？ Zhè běn shū duōshao qián?', '三十五块。 Sānshíwǔ kuài.', '不贵，十块。 Bú guì, shí kuài.'],
        ['这件衣服一百块吗？ Zhè jiàn yīfu yìbǎi kuài ma?', '对，一百块。 Duì, yìbǎi kuài.', '不是一百块，是一百二十块。 Bú shì yìbǎi kuài, shì yìbǎi èrshí kuài.'],
        ['苹果多少钱一斤？ Píngguǒ duōshao qián yì jīn?', '六块一斤。 Liù kuài yì jīn.', '今天没有苹果。 Jīntiān méiyǒu píngguǒ.'],
        ['这些一共多少钱？ Zhèxiē yígòng duōshao qián?', '一共四十块。 Yígòng sìshí kuài.', '这些不卖。 Zhèxiē bú mài.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — hỏi giá mọi thứ quanh bạn',
      head: ['Món đồ', '多少钱', '(theo đơn vị)', 'Câu hỏi'],
      rows: [
        ['这本书', '多少钱', '—', '这本书多少钱？ Zhè běn shū duōshao qián?'],
        ['那件衣服', '多少钱', '—', '那件衣服多少钱？ Nà jiàn yīfu duōshao qián?'],
        ['水果', '多少钱', '一斤', '水果多少钱一斤？ Shuǐguǒ duōshao qián yì jīn?'],
        ['苹果', '多少钱', '一个', '苹果多少钱一个？ Píngguǒ duōshao qián yí ge?'],
        ['这些东西', '多少钱', '(一共)', '这些东西一共多少钱？ Zhèxiē dōngxi yígòng duōshao qián?'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Thêm 吗 vào câu có 多少钱: ~~这本书多少钱吗？~~ → **这本书多少钱？**',
        'Dùng 几 để hỏi giá chung chung: ~~这本书几钱？~~ → **这本书多少钱？** (Chỉ khi đoán giá rất nhỏ người ta mới hỏi 几块钱.)',
        'Phủ định bỏ 是: ~~这本书不三十块。~~ → **这本书不是三十块。**',
        'Quên 一 trước đơn vị: ~~苹果五块斤。~~ → **苹果五块一斤。 Píngguǒ wǔ kuài yì jīn.**',
      ],
    },
    { t: 'rule', formula: 'Món đồ + 多少钱？ · N + 多少钱 + 一 + đơn vị？', vi: 'Trả lời bằng số tiền, không cần 是; phủ định thì phải có 不是.' },
    { t: 'h', text: '④ Đọc giá tiền: 块, 毛, 分 và chuyện 二 hay 两' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'số + 块 + (钱)',
          vi: 'Giá chẵn. Chữ 钱 ở cuối có hay không đều được',
          examples: [
            { en: '{一|yí}{块|kuài}{钱|qián}', ro: 'yí kuài qián', vi: '1 tệ (一 đọc yí trước 块)' },
            { en: '{两|liǎng}{块|kuài}{钱|qián}', ro: 'liǎng kuài qián', vi: '2 tệ (dùng 两, không dùng 二)' },
            { en: '{十二|shí\'èr}{块|kuài}{钱|qián}', ro: "shí'èr kuài qián", vi: '12 tệ (số 12 giữ 二)' },
            { en: '{二十|èrshí}{块|kuài}{钱|qián}', ro: 'èrshí kuài qián', vi: '20 tệ' },
            { en: '{一百|yìbǎi}{块|kuài}{钱|qián}', ro: 'yìbǎi kuài qián', vi: '100 tệ' },
          ],
        },
        {
          formula: 'số + 块 + số + (毛)',
          vi: 'Giá có hào. Khi 毛 đứng cuối, thường bỏ 毛',
          examples: [
            { en: '{三|sān}{块|kuài}{五|wǔ}', ro: 'sān kuài wǔ', vi: '3,5 tệ (3 tệ 5 hào)' },
            { en: '{两|liǎng}{块|kuài}{二|èr}', ro: 'liǎng kuài èr', vi: '2,2 tệ (块 đi với 两, số cuối giữ 二)' },
            { en: '{十二|shí\'èr}{块|kuài}{八|bā}', ro: "shí'èr kuài bā", vi: '12,8 tệ' },
            { en: '{九十九|jiǔshíjiǔ}{块|kuài}{九|jiǔ}', ro: 'jiǔshíjiǔ kuài jiǔ', vi: '99,9 tệ' },
          ],
        },
        {
          formula: 'số + 毛 · số + 块 + 零 + số + 分',
          vi: 'Dưới một tệ thì phải nói 毛. Không có hào mà có xu thì thêm 零',
          examples: [
            { en: '{五|wǔ}{毛|máo}', ro: 'wǔ máo', vi: '0,5 tệ (5 hào)' },
            { en: '{两|liǎng}{毛|máo}', ro: 'liǎng máo', vi: '0,2 tệ (cũng nghe 二毛)' },
            { en: '{十|shí}{块|kuài}{零|líng}{五|wǔ}{分|fēn}', ro: 'shí kuài líng wǔ fēn', vi: '10,05 tệ' },
            { en: '{三|sān}{块|kuài}{四|sì}{毛|máo}{五|wǔ}', ro: 'sān kuài sì máo wǔ', vi: '3,45 tệ (bỏ 分 ở cuối)' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: 'Cách đọc giá đi từ **lớn đến nhỏ**: 块 → 毛 → 分. Đơn vị **cuối cùng** hay được bỏ: 三块五（毛）, 三块四毛五（分）. Điều này giống tiếng Việt "ba nghìn rưỡi", "hai trăm rưỡi": người nghe tự hiểu số cuối thuộc đơn vị ngay bên dưới. Riêng giá chỉ có hào thì phải nói rõ **毛**, vì nói trơn "五" thì không ai biết là 5 gì. Với số trăm: 105 là **一百零五 yìbǎi líng wǔ** (có 零), còn 150 là 一百五十 yìbǎi wǔshí, nói nhanh thành **一百五**. Vì vậy **一百五 là 150, không phải 105**.',
    },
    {
      t: 'table',
      caption: '二 hay 两 khi nói tiền?',
      head: ['Giá', 'Nói', 'Vì sao'],
      rows: [
        ['2 tệ', '两块 liǎng kuài', 'Số 2 đứng một mình trước lượng từ → 两'],
        ['12 tệ', "十二块 shí'èr kuài", '2 là phần lẻ của số nhiều chữ → 二'],
        ['20 tệ', '二十块 èrshí kuài', 'Trước 十 → 二'],
        ['22,2 tệ', "二十二块二 èrshí'èr kuài èr", 'Trong số nhiều chữ và số cuối đứng trơn → 二'],
        ['0,2 tệ', '两毛 hoặc 二毛', 'Cả hai đều dùng; 两毛 hay gặp hơn khi đứng một mình'],
        ['200 tệ', '两百块 hoặc 二百块', 'Cả hai đều đúng; khẩu ngữ hay nói 两百'],
      ],
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: nghe giá và xác nhận lại',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['是两块五吗？ Shì liǎng kuài wǔ ma?', '对，两块五。 Duì, liǎng kuài wǔ.', '不是，是五块二。 Bú shì, shì wǔ kuài èr.'],
        ["一共十二块吗？ Yígòng shí'èr kuài ma?", "是，十二块。 Shì, shí'èr kuài.", '不是，一共二十块。 Bú shì, yígòng èrshí kuài.'],
        ['这个五毛吗？ Zhè ge wǔ máo ma?', '对，五毛一个。 Duì, wǔ máo yí ge.', '不是，五块一个。 Bú shì, wǔ kuài yí ge.'],
        ['这件一百五十块吗？ Zhè jiàn yìbǎi wǔshí kuài ma?', '对，一百五十块。 Duì, yìbǎi wǔshí kuài.', '不是，是一百零五块。 Bú shì, shì yìbǎi líng wǔ kuài.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — nhìn giá, đọc ngay',
      head: ['Giá', 'Cách nói', 'Pinyin'],
      rows: [
        ['¥1', '一块', 'yí kuài'],
        ['¥2.5', '两块五', 'liǎng kuài wǔ'],
        ['¥8.8', '八块八', 'bā kuài bā'],
        ['¥15', '十五块', 'shíwǔ kuài'],
        ['¥0.8', '八毛', 'bā máo'],
        ['¥20.05', '二十块零五分', 'èrshí kuài líng wǔ fēn'],
        ['¥120', '一百二十块', 'yìbǎi èrshí kuài'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        '"Hai tệ" nói thành ~~二块~~ → **两块**. Nhưng đừng sửa quá tay: 12 tệ là **十二块**, không phải ~~十两块~~.',
        'Quên **一** trong một trăm: ~~百二十块~~ → **一百二十块 yìbǎi èrshí kuài**. Tiếng Việt cũng nói "một trăm hai", nhưng hay nuốt chữ "một".',
        'Đọc dấu phẩy thập phân theo kiểu máy tính khi mua đồ: 3.5 tệ ít ai nói 三点五块 ở quầy; nói **三块五** tự nhiên hơn.',
        'Nghe 五块五 thành 55: có **块 ở giữa** là 5 tệ 5 hào; 55 tệ là 五十五块, 块 ở cuối.',
      ],
    },
    { t: 'rule', formula: 'số + 块 + số + (毛) + số + (分)', vi: 'Đọc từ lớn đến nhỏ; đơn vị cuối hay được bỏ; 2 tệ là 两块.' },
    { t: 'h', text: '⑤ 要: muốn lấy, muốn mua' },
    {
      t: 'patterns',
      rows: [
        {
          formula: 'S + 要 + (số + lượng từ) + N',
          vi: 'Nói mình lấy món gì, bao nhiêu',
          examples: [
            { en: '{我|wǒ}{要|yào}{这|zhè}{个|ge}。', ro: 'Wǒ yào zhè ge.', vi: 'Tôi lấy cái này.' },
            { en: '{我|wǒ}{要|yào}{两|liǎng}{斤|jīn}{苹果|píngguǒ}。', ro: 'Wǒ yào liǎng jīn píngguǒ.', vi: 'Tôi lấy hai cân táo.' },
            { en: '{你|nǐ}{要|yào}{几|jǐ}{本|běn}？', ro: 'Nǐ yào jǐ běn?', vi: 'Bạn lấy mấy quyển?' },
            { en: '{我们|wǒmen}{要|yào}{大|dà}{的|de}。', ro: 'Wǒmen yào dà de.', vi: 'Chúng tôi lấy loại to.' },
          ],
        },
        {
          formula: 'S + 要 + V + (O)',
          vi: 'Muốn, cần hoặc sắp làm gì',
          examples: [
            { en: '{我|wǒ}{要|yào}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。', ro: 'Wǒ yào mǎi yí jiàn yīfu.', vi: 'Tôi muốn mua một cái áo.' },
            { en: '{她|tā}{要|yào}{去|qù}{商店|shāngdiàn}。', ro: 'Tā yào qù shāngdiàn.', vi: 'Cô ấy muốn đi cửa hàng.' },
            { en: '{你|nǐ}{要|yào}{买|mǎi}{什么|shénme}？', ro: 'Nǐ yào mǎi shénme?', vi: 'Bạn muốn mua gì?' },
            { en: '{我|wǒ}{明天|míngtiān}{要|yào}{上课|shàngkè}。', ro: 'Wǒ míngtiān yào shàngkè.', vi: 'Ngày mai tôi phải lên lớp.' },
          ],
        },
        {
          formula: 'S + 不要 + N',
          vi: 'Không lấy món đó',
          examples: [
            { en: '{我|wǒ}{不|bú}{要|yào}{这|zhè}{件|jiàn}，{太|tài}{贵|guì}{了|le}。', ro: 'Wǒ bú yào zhè jiàn, tài guì le.', vi: 'Tôi không lấy cái này, đắt quá.' },
            { en: '{我|wǒ}{不|bú}{要|yào}{小|xiǎo}{的|de}。', ro: 'Wǒ bú yào xiǎo de.', vi: 'Tôi không lấy loại nhỏ.' },
            { en: '{她|tā}{不|bú}{要|yào}{那|nà}{本|běn}{书|shū}。', ro: 'Tā bú yào nà běn shū.', vi: 'Cô ấy không lấy quyển sách kia.' },
            { en: '{不|bú}{要|yào}，{谢谢|xièxie}。', ro: 'Bú yào, xièxie.', vi: 'Không ạ, cảm ơn.' },
          ],
        },
      ],
    },
    {
      t: 'p',
      text: '**要** yào là chữ dùng nhiều nhất khi mua đồ và gọi món. Đứng trước **danh từ**, nó là "lấy, cần": 我要两个. Đứng trước **động từ**, nó là "muốn / cần / phải" với ý chắc chắn: 我要买书. Phủ định trước danh từ là **不要**: 我不要这个. Nhưng trước động từ thì khác: "tôi **không muốn mua**" thường nói **不想买** (chữ 想 học ở Bài 9), vì **不要 + động từ** dễ bị hiểu thành lời bảo người khác "**đừng** …": 不要买！= Đừng mua! Muốn lịch sự hơn khi từ chối, thêm 谢谢: 不要，谢谢。',
    },
    {
      t: 'table',
      caption: 'Cặp hỏi ↔ đáp: khẳng định và phủ định',
      head: ['Hỏi', 'Đáp khẳng định', 'Đáp phủ định'],
      rows: [
        ['你要这个吗？ Nǐ yào zhè ge ma?', '要，我要两个。 Yào, wǒ yào liǎng ge.', '不要，谢谢。 Bú yào, xièxie.'],
        ['你要几斤？ Nǐ yào jǐ jīn?', '我要三斤。 Wǒ yào sān jīn.', '我不要苹果。 Wǒ bú yào píngguǒ.'],
        ['你要买什么？ Nǐ yào mǎi shénme?', '我要买一本书。 Wǒ yào mǎi yì běn shū.', '我不买东西。 Wǒ bù mǎi dōngxi.'],
        ['安娜要哪件衣服？ Ānnà yào nǎ jiàn yīfu?', '她要那件。 Tā yào nà jiàn.', '她不要这件。 Tā bú yào zhè jiàn.'],
      ],
    },
    {
      t: 'table',
      caption: 'Bảng thay thế — S + (不) 要 + món đồ',
      head: ['Chủ ngữ', '要 / 不要', 'Số + lượng từ', 'Danh từ', 'Câu hoàn chỉnh'],
      rows: [
        ['我', '要', '一本', '书', '我要一本书。 Wǒ yào yì běn shū.'],
        ['安娜', '要', '这件', '衣服', '安娜要这件衣服。 Ānnà yào zhè jiàn yīfu.'],
        ['我们', '要', '两斤', '水果', '我们要两斤水果。 Wǒmen yào liǎng jīn shuǐguǒ.'],
        ['大伟', '不要', '那个', '苹果', '大伟不要那个苹果。 Dàwěi bú yào nà ge píngguǒ.'],
        ['他们', '不要', '这些', '东西', '他们不要这些东西。 Tāmen bú yào zhèxiē dōngxi.'],
      ],
    },
    {
      t: 'note',
      title: 'Người Việt hay sai',
      items: [
        'Đọc 要 như âm "yêu" tiếng Việt: 要 là **yào**, môi mở rộng ở "a" rồi khép lại, giọng rơi mạnh (thanh 4).',
        '不 trước 要 biến điệu: đọc **bú yào**, không đọc ~~bù yào~~, vì 要 thanh 4.',
        'Dùng 有 thay cho 要 khi mua: ~~我有一斤苹果。~~ nghĩa là "tôi có một cân táo". Muốn mua thì nói **我要一斤苹果。**',
        'Trả lời câu 你要这个吗？ bằng ~~是~~ nghe gượng. Lặp lại động từ: **要** hoặc **不要**.',
      ],
    },
    { t: 'rule', formula: 'S + 要 + số + lượng từ + N · S + 要 + V + O · S + 不要 + N', vi: 'Mua đồ, gọi món đều dùng 要; "không muốn làm gì" để sang Bài 9 với 不想.' },
    { t: 'h', text: 'Đặt cạnh tiếng Việt — giống và khác' },
    {
      t: 'table',
      caption: 'Câu Bài 8 so với tiếng Việt',
      head: ['Tiếng Việt', 'Tiếng Trung', 'Giống / khác'],
      rows: [
        ['Đây là sách của tôi.', '这是我的书。', 'Giống khung "đây là…"; khác ở "của tôi" đứng trước 书.'],
        ['quyển sách này', '这本书', 'Khác: "này" lên đầu, giữ lượng từ ở giữa.'],
        ['hai cái áo kia', '那两件衣服', 'Khác: 那 đứng trước cả số.'],
        ['Cái này bao nhiêu tiền?', '这个多少钱？', 'Giống: câu hỏi giá đứng sau món đồ.'],
        ['Năm tệ rưỡi một cân', '五块五一斤', 'Giống thứ tự: giá trước, đơn vị sau.'],
        ['Tôi lấy cái to.', '我要大的。', 'Khác: tính từ + 的 thay cho "cái + tính từ".'],
        ['Tôi không lấy cái này.', '我不要这个。', 'Giống: từ phủ định đứng ngay trước động từ.'],
      ],
    },
    { t: 'h', text: 'Tổng kết ngữ pháp Bài 8' },
    {
      t: 'table',
      head: ['Điểm', 'Công thức', 'Ví dụ', 'Dùng khi'],
      rows: [
        ['①', '这 / 那 + (不) 是 + N', '这是我的书。那不是书店。', 'Giới thiệu, hỏi vật là gì'],
        ['②', '这 / 那 + (số) + lượng từ + N', '这本书 · 那两件衣服', 'Chỉ rõ món nào'],
        ['③', 'Món đồ + 多少钱？', '苹果多少钱一斤？', 'Hỏi giá'],
        ['④', 'số + 块 + số + (毛)', '两块五 · 十二块八', 'Nói giá'],
        ['⑤', 'S + (不) 要 + N', '我要这个，不要那个。', 'Lấy hay không lấy'],
      ],
    },
    {
      t: 'build',
      id: 'b8-np-ghep',
      title: 'Ghép câu — Bài 8',
      items: [
        { vi: 'Quyển sách này bao nhiêu tiền?', chips: ['{这|zhè}', '{本|běn}', '{书|shū}', '{多少钱|duōshao qián}', '{吗|ma}'], answer: ['{这|zhè}', '{本|běn}', '{书|shū}', '{多少钱|duōshao qián}'], ro: 'Zhè běn shū duōshao qián?' },
        { vi: 'Cái áo kia 200 tệ.', chips: ['{那|nà}', '{件|jiàn}', '{衣服|yīfu}', '{两百|liǎngbǎi}', '{块|kuài}', '{本|běn}'], answer: ['{那|nà}', '{件|jiàn}', '{衣服|yīfu}', '{两百|liǎngbǎi}', '{块|kuài}'], ro: 'Nà jiàn yīfu liǎngbǎi kuài.' },
        { vi: 'Đây là điện thoại của tôi.', chips: ['{这|zhè}', '{是|shì}', '{我|wǒ}', '{的|de}', '{手机|shǒujī}', '{那|nà}'], answer: ['{这|zhè}', '{是|shì}', '{我|wǒ}', '{的|de}', '{手机|shǒujī}'], ro: 'Zhè shì wǒ de shǒujī.' },
        { vi: 'Hai quyển sách này là của Anna.', chips: ['{这|zhè}', '{两|liǎng}', '{本|běn}', '{书|shū}', '{是|shì}', '{安娜|Ānnà}', '{的|de}', '{二|èr}'], answer: ['{这|zhè}', '{两|liǎng}', '{本|běn}', '{书|shū}', '{是|shì}', '{安娜|Ānnà}', '{的|de}'], ro: 'Zhè liǎng běn shū shì Ānnà de.' },
        { vi: 'Táo bao nhiêu tiền một cân?', chips: ['{苹果|píngguǒ}', '{多少钱|duōshao qián}', '{一|yì}', '{斤|jīn}', '{吗|ma}'], answer: ['{苹果|píngguǒ}', '{多少钱|duōshao qián}', '{一|yì}', '{斤|jīn}'], alt: [['{苹果|píngguǒ}', '{一|yì}', '{斤|jīn}', '{多少钱|duōshao qián}']], ro: 'Píngguǒ duōshao qián yì jīn?' },
        { vi: 'Tôi lấy hai cân táo.', chips: ['{我|wǒ}', '{要|yào}', '{两|liǎng}', '{斤|jīn}', '{苹果|píngguǒ}', '{二|èr}'], answer: ['{我|wǒ}', '{要|yào}', '{两|liǎng}', '{斤|jīn}', '{苹果|píngguǒ}'], ro: 'Wǒ yào liǎng jīn píngguǒ.' },
        { vi: 'Tôi không lấy cái to.', chips: ['{我|wǒ}', '{不|bú}', '{要|yào}', '{大|dà}', '{的|de}', '{没有|méiyǒu}'], answer: ['{我|wǒ}', '{不|bú}', '{要|yào}', '{大|dà}', '{的|de}'], ro: 'Wǒ bú yào dà de.' },
        { vi: 'Bạn lấy cái áo nào?', chips: ['{你|nǐ}', '{要|yào}', '{哪|nǎ}', '{件|jiàn}', '{衣服|yīfu}', '{那|nà}', '{吗|ma}'], answer: ['{你|nǐ}', '{要|yào}', '{哪|nǎ}', '{件|jiàn}', '{衣服|yīfu}'], ro: 'Nǐ yào nǎ jiàn yīfu?' },
        { vi: 'Những thứ này tổng cộng bao nhiêu tiền?', chips: ['{这些|zhèxiē}', '{东西|dōngxi}', '{一共|yígòng}', '{多少钱|duōshao qián}', '{个|ge}'], answer: ['{这些|zhèxiē}', '{东西|dōngxi}', '{一共|yígòng}', '{多少钱|duōshao qián}'], ro: 'Zhèxiē dōngxi yígòng duōshao qián?' },
        { vi: 'Kia không phải cửa hàng, là trường học.', chips: ['{那|nà}', '{不|bú}', '{是|shì}', '{商店|shāngdiàn}', '{是|shì}', '{学校|xuéxiào}', '{这|zhè}'], answer: ['{那|nà}', '{不|bú}', '{是|shì}', '{商店|shāngdiàn}', '{是|shì}', '{学校|xuéxiào}'], ro: 'Nà bú shì shāngdiàn, shì xuéxiào.' },
      ],
    },
    {
      t: 'quiz',
      id: 'b8-np-dien',
      title: 'Điền một chữ vào （　）: 这 · 那 · 哪 · 本 · 件 · 斤 · 块 · 两 · 要 · 钱',
      kind: 'fill',
      grammar: '这/那 + lượng từ + N · 多少钱 · 块/毛 · 两块 · 要',
      items: [
        { q: '{这|zhè}{本|běn}{书|shū}{多少|duōshao}（　）？', answers: ['钱'], hint: 'Hỏi giá: bao nhiêu TIỀN?' },
        { q: '{这|zhè}（　）{书|shū}{很|hěn}{好|hǎo}。', answers: ['本'], hint: 'Lượng từ của sách' },
        { q: '{那|nà}（　）{衣服|yīfu}{很|hěn}{贵|guì}。', answers: ['件'], hint: 'Lượng từ của áo' },
        { q: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}（　）？— {五|wǔ}{块|kuài}{一|yì}（　）。', answers: ['斤'], hint: '500 gam; hai ô điền cùng một chữ' },
        { q: '（　）{块|kuài}{五|wǔ} (2,5 tệ)', answers: ['两'], hint: '"Hai" trước lượng từ' },
        { q: '{三|sān}（　）{五|wǔ} (3,5 tệ)', answers: ['块'], hint: 'Đơn vị "tệ" khi nói' },
        { q: '{你|nǐ}{要|yào}（　）{件|jiàn}？ — {我|wǒ}{要|yào}{这|zhè}{件|jiàn}。', answers: ['哪'], hint: '"NÀO", thanh 3, có bộ 口' },
        { q: '（　）{是|shì}{谁|shéi}？ (Người KIA là ai?)', answers: ['那'], hint: 'Chỉ người ở xa' },
        { q: '{我|wǒ}（　）{两|liǎng}{斤|jīn}{水果|shuǐguǒ}，{谢谢|xièxie}。', answers: ['要'], hint: '"Lấy" khi mua đồ' },
        { q: '（　）{是|shì}{我|wǒ}{朋友|péngyou}{安娜|Ānnà}。 (Đây là…)', answers: ['这'], hint: 'Chỉ người ở gần' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-np-trac-nghiem',
      title: 'Trắc nghiệm ngữ pháp Bài 8',
      items: [
        m('"Quyển sách này" nói thế nào?', ['书这本', '本书这', '这本书', '这书本'], 2, '这 + lượng từ 本 + 书. Ba câu còn lại xếp theo thứ tự tiếng Việt hoặc đặt lượng từ sau danh từ.'),
        m('"2 tệ" nói thế nào?', ['两块', '二块', '两个块', '二毛'], 0, 'Trước lượng từ dùng 两. 块 đã là lượng từ nên không thêm 个; 二毛 là 2 hào.'),
        m('Giá ¥12.5 đọc là gì?', ['十二块零五', '十两块五', '五块十二', '十二块五'], 3, '12 giữ 二; số 5 cuối là 5 hào. 十二块零五 là 12,05 tệ.'),
        m('"Hai cái áo kia" nói thế nào?', ['两那件衣服', '那两件衣服', '那二件衣服', '那两本衣服'], 1, '那 đứng trước số; trước lượng từ dùng 两; áo dùng 件, không dùng 本.'),
        m('Câu nào hỏi giá **đúng**?', ['苹果多少钱一斤吗？', '苹果多少钱一斤？', '苹果几钱一斤？', '苹果钱多少一斤？'], 1, 'Đã có 多少 thì không thêm 吗; hỏi giá dùng 多少钱, không dùng ~~几钱~~; 钱 đứng sau 多少.'),
        m('Người bán hỏi 你要这个吗？ Bạn không lấy. Nói gì?', ['没有，谢谢。', '不是，谢谢。', '不好，谢谢。', '不要，谢谢。'], 3, 'Lặp lại động từ 要 rồi phủ định: 不要. 没有 là "không có", 不是 là "không phải", 不好 là "không tốt".'),
        m('"Những quyển sách này" nói thế nào?', ['这些书', '这些本书', '这个些书', '些这书'], 0, '些 đi thẳng với danh từ, không thêm lượng từ, và đứng sau 这.'),
        m('Câu nào **sai**?', ['这是我的。', '我要这个。', '我要这。', '我要这本。'], 2, 'Sau động từ 要, 这 cần lượng từ: 这个, 这本. Khi làm chủ ngữ trước 是 thì 这 đứng một mình được.'),
        m('一百五十块 nói gọn thành 一百五. Vậy 105 tệ nói thế nào?', ['一百五块', '一百五十块', '一零五块', '一百零五块'], 3, 'Thiếu hàng chục thì thêm 零: 一百零五. 一百五 và 一百五十 đều là 150.'),
        m('"Cái áo này không phải 100 tệ." Câu nào đúng?', ['这件衣服不一百块。', '这件衣服没有是一百块。', '这件衣服不是一百块。', '不这件衣服一百块。'], 2, 'Phủ định câu nói giá dùng 不是, giống phủ định giờ (Bài 7).'),
      ],
    },
  ],
};

/* ══════════════════════════ 4. CHỮ HÁN ══════════════════════════ */

const HAN_TU: Lesson = {
  id: 'b8-han-tu',
  kind: 'kanji',
  title: 'Chữ Hán Bài 8 — 12 chữ: 元 毛 书 东 买 西 这 那 块 卖 要 钱',
  goal: 'Nhận mặt, đọc đúng thanh và viết được 12 chữ Hán gặp nhiều nhất khi mua đồ; phân biệt chắc các cặp 买 – 卖, 那 – 哪, 元 – 毛.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách học chữ Hán bài này',
      items: [
        '12 chữ của Bài 8. Mỗi chữ: **xem thứ tự nét → tô theo → tự viết 3 lần** (khối tập viết cuối bài).',
        '**Nhìn thấy trên bảng giá**: 元 (tệ), 钱 (tiền), 买 (mua), 卖 (bán), 书 (sách). Nhận mặt được năm chữ này là đọc được khá nhiều biển hiệu.',
        '**Bộ thủ báo nghĩa**: **钱** có **钅** (kim loại, tiền đúc) · **块** có **土** (đất, cục đất) · **这** có **辶** (đường đi).',
        '**Cặp phải phân biệt**: **买** (mua) không có gì trên đầu; **卖** (bán) có thêm **十**.',
      ],
    },
    {
      t: 'table',
      caption: '12 chữ Hán của Bài 8',
      head: ['Chữ', 'Pinyin', 'Hán Việt', 'Bộ thủ', 'Số nét', 'Nghĩa', 'Từ ví dụ'],
      rows: [
        ['元', 'yuán', 'NGUYÊN', '儿 (nhi — chân người)', '4', 'tệ (văn viết)', '五元 · 一百元'],
        ['毛', 'máo', 'MAO', '毛 (mao — lông)', '4', 'hào; lông', '五毛 · 两毛'],
        ['书', 'shū', 'THƯ', '乛 (nét gập)', '4', 'sách', '书店 · 一本书'],
        ['东', 'dōng', 'ĐÔNG', '一 (ngang)', '5', 'phía đông', '东西'],
        ['买', 'mǎi', 'MÃI', '乛 (nét gập)', '6', 'mua', '买书 · 买东西'],
        ['西', 'xī', 'TÂY', '西 (á — che)', '6', 'phía tây', '东西'],
        ['这', 'zhè', 'GIÁ', '辶 (sước — đi)', '7', 'này, đây', '这个 · 这本 · 这些'],
        ['那', 'nà', 'NA', '阝 (ấp — vùng đất)', '6', 'kia, đó', '那个 · 那件 · 那些'],
        ['块', 'kuài', 'KHỐI', '土 (thổ — đất)', '7', 'tệ (khi nói); miếng', '一块 · 两块五'],
        ['卖', 'mài', 'MẠI', '十 (thập)', '8', 'bán', '卖水果'],
        ['要', 'yào', 'YẾU', '西 (á — che)', '9', 'muốn lấy, cần', '不要 · 我要'],
        ['钱', 'qián', 'TIỀN', '钅 (kim — kim loại)', '10', 'tiền', '多少钱 · 没有钱'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo nhớ bằng hình và bộ thủ',
      items: [
        'Phần dưới là **mẹo nhớ**, không phải lúc nào cũng là nguồn gốc thật của chữ.',
        '**元** = **二** (hai) ở trên + **儿** (hai chân) ở dưới. Tưởng tượng người đội hai tờ tiền trên đầu.',
        '**毛** giống một túm **lông** có ba nét ngang và một cái đuôi cong. Hào là đồng lẻ, nhẹ như lông.',
        '**书** viết liền như một nét bút lướt trên giấy, cuối cùng **chấm** một chấm. Cầm bút viết ra **sách**.',
        '**买** (6 nét): nét gập như cái nắp trùm lên chữ **头** (đầu). Đội mũ ra chợ **mua**.',
        '**卖** = **十** + **买**: có hàng chất thêm trên đầu thì mới có để **bán**.',
        '**东 / 西**: đông và tây. Đi khắp đông tây thì mua được đủ thứ → **东西** là "đồ đạc".',
        '**这** = **文** (chữ viết) ngồi trên **辶** (đường đi): chữ ở ngay **đây**.',
        '**那** = bên trái là phần gợi âm, bên phải là **阝** (vùng đất): vùng đất **kia**. Thêm **口** thành 哪 (nào).',
        '**块** = **土** (đất) + **夬**: một **cục** đất, một **khối**.',
        '**要** = **西** (dạng dẹt) + **女** (người nữ). Hai phần đều quen, xếp trên dưới.',
        '**钱** = **钅** (kim loại) + **戋** (gợi âm): kim loại đúc thành **tiền**.',
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận: các chữ dễ viết nhầm',
      items: [
        '**买 ↔ 卖**: nhìn trên đầu. Có **十** là **bán** (卖, mài), không có là **mua** (买, mǎi).',
        '**那 ↔ 哪**: có **口** (miệng) là câu hỏi "nào" (哪, nǎ); không có là "kia" (那, nà).',
        '**元 ↔ 无**: 元 nét phẩy bắt đầu từ **dưới** nét ngang thứ hai; chữ 无 (không, từ mở rộng) nét phẩy xuyên qua lên trên.',
        '**毛 ↔ 手**: 毛 móc đuôi sang **phải** (cong lên); 手 (tay) móc sang **trái**.',
        '**东**: có một nét **gập** ở giữa rồi mới tới nét sổ móc; đừng viết thành 车 (xe).',
      ],
    },
    {
      t: 'readkanji',
      id: 'b8-doc-chu',
      title: 'Đọc chữ trần — không pinyin',
      note: 'Như đề HSK: chữ không có pinyin. Tự đọc to cả câu (chú ý 两块, 一百, 东西 đọc nhẹ chữ sau), rồi mới bấm hiện pinyin + nghe để tự kiểm.',
      items: [
        { text: '{这|zhè}{是|shì}{我|wǒ}{的|de}{书|shū}。', ro: 'Zhè shì wǒ de shū.', vi: 'Đây là sách của tôi.' },
        { text: '{那|nà}{是|shì}{谁|shéi}{的|de}{手机|shǒujī}？', ro: 'Nà shì shéi de shǒujī?', vi: 'Kia là điện thoại của ai?' },
        { text: '{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Zhè běn shū duōshao qián?', vi: 'Quyển sách này bao nhiêu tiền?' },
        { text: '{这|zhè}{本|běn}{书|shū}{三十五|sānshíwǔ}{块|kuài}。', ro: 'Zhè běn shū sānshíwǔ kuài.', vi: 'Quyển sách này 35 tệ.' },
        { text: '{那|nà}{件|jiàn}{衣服|yīfu}{两百|liǎngbǎi}{块|kuài}。', ro: 'Nà jiàn yīfu liǎngbǎi kuài.', vi: 'Cái áo kia 200 tệ.' },
        { text: '{太|tài}{贵|guì}{了|le}！', ro: 'Tài guì le!', vi: 'Đắt quá!' },
        { text: '{我|wǒ}{不|bú}{要|yào}{这|zhè}{个|ge}，{我|wǒ}{要|yào}{那|nà}{个|ge}。', ro: 'Wǒ bú yào zhè ge, wǒ yào nà ge.', vi: 'Tôi không lấy cái này, tôi lấy cái kia.' },
        { text: '{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}。', ro: 'Píngguǒ wǔ kuài wǔ yì jīn.', vi: 'Táo 5 tệ 5 một cân.' },
        { text: '{我|wǒ}{要|yào}{买|mǎi}{东西|dōngxi}。', ro: 'Wǒ yào mǎi dōngxi.', vi: 'Tôi muốn mua đồ.' },
        { text: '{老板|lǎobǎn}{卖|mài}{水果|shuǐguǒ}。', ro: 'Lǎobǎn mài shuǐguǒ.', vi: 'Bà chủ bán hoa quả.' },
        { text: '{一共|yígòng}{二十二|èrshí\'èr}{块|kuài}。', ro: "Yígòng èrshí'èr kuài.", vi: 'Tổng cộng 22 tệ.' },
        { text: '{给|gěi}{您|nín}{一百|yìbǎi}{块|kuài}{钱|qián}。', ro: 'Gěi nín yìbǎi kuài qián.', vi: 'Gửi anh/chị 100 tệ.' },
        { text: '{这些|zhèxiē}{东西|dōngxi}{是|shì}{安娜|Ānnà}{的|de}。', ro: 'Zhèxiē dōngxi shì Ānnà de.', vi: 'Những thứ này là của Anna.' },
      ],
    },
    {
      t: 'table',
      caption: 'Chữ của bài trong từ ghép khác — đoán nghĩa nhờ âm Hán Việt (để mở rộng nhận mặt)',
      head: ['Từ', 'Pinyin', 'Hán Việt', 'Nghĩa'],
      rows: [
        ['图书馆', 'túshūguǎn', 'ĐỒ THƯ QUÁN', 'thư viện (gặp ở Bài 10)'],
        ['买卖', 'mǎimai', 'MÃI MẠI', 'việc buôn bán (từ mở rộng)'],
        ['重要', 'zhòngyào', 'TRỌNG YẾU', 'quan trọng (từ mở rộng)'],
        ['元旦', 'Yuándàn', 'NGUYÊN ĐÁN', 'Tết Dương lịch, 1/1 (từ mở rộng; lệch nghĩa với "Tết Nguyên đán" của ta)'],
        ['毛衣', 'máoyī', 'MAO Y', 'áo len (từ mở rộng)'],
        ['东边', 'dōngbian', 'ĐÔNG BIÊN', 'phía đông'],
        ['书包', 'shūbāo', 'THƯ BAO', 'cặp sách (gặp ở Bài 10)'],
        ['钱包', 'qiánbāo', 'TIỀN BAO', 'ví tiền (từ mở rộng)'],
      ],
    },
    {
      t: 'readkanji',
      id: 'b8-doc-doan',
      title: 'Đọc to cả đoạn — chữ trần',
      note: 'Ba đoạn ngắn về Lan, Anna và quầy hoa quả. Nhìn 20 giây, đọc liền mạch, rồi bấm hiện pinyin tự chấm.',
      items: [
        { text: '{兰兰|Lánlan}{今天|jīntiān}{去|qù}{书店|shūdiàn}。{这|zhè}{本|běn}{书|shū}{三十五|sānshíwǔ}{块|kuài}，{那|nà}{本|běn}{八十二|bāshí\'èr}{块|kuài}。{她|tā}{不|bú}{要|yào}{那|nà}{本|běn}，{她|tā}{买|mǎi}{这|zhè}{本|běn}。', ro: "Lánlan jīntiān qù shūdiàn. Zhè běn shū sānshíwǔ kuài, nà běn bāshí'èr kuài. Tā bú yào nà běn, tā mǎi zhè běn.", vi: 'Hôm nay Lan đi hiệu sách. Quyển này 35 tệ, quyển kia 82 tệ. Cô ấy không lấy quyển kia, cô ấy mua quyển này.' },
        { text: '{安娜|Ānnà}{要|yào}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。{这|zhè}{件|jiàn}{很|hěn}{好看|hǎokàn}，{一百八十|yìbǎi bāshí}{块|kuài}，{太|tài}{贵|guì}{了|le}！{那|nà}{件|jiàn}{九十九|jiǔshíjiǔ}{块|kuài}，{很|hěn}{便宜|piányi}。{安娜|Ānnà}{要|yào}{那|nà}{件|jiàn}。', ro: 'Ānnà yào mǎi yí jiàn yīfu. Zhè jiàn hěn hǎokàn, yìbǎi bāshí kuài, tài guì le! Nà jiàn jiǔshíjiǔ kuài, hěn piányi. Ānnà yào nà jiàn.', vi: 'Anna muốn mua một cái áo. Cái này đẹp, 180 tệ, đắt quá! Cái kia 99 tệ, rẻ. Anna lấy cái kia.' },
        { text: '{老板|lǎobǎn}{卖|mài}{水果|shuǐguǒ}。{大|dà}{的|de}{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}，{小|xiǎo}{的|de}{三|sān}{块|kuài}{二|èr}{一|yì}{斤|jīn}。{王明|Wáng Míng}{要|yào}{两|liǎng}{斤|jīn}{大|dà}{的|de}，{一共|yígòng}{十一|shíyī}{块|kuài}。', ro: 'Lǎobǎn mài shuǐguǒ. Dà de píngguǒ wǔ kuài wǔ yì jīn, xiǎo de sān kuài èr yì jīn. Wáng Míng yào liǎng jīn dà de, yígòng shíyī kuài.', vi: 'Bà chủ bán hoa quả. Táo to 5 tệ 5 một cân, táo nhỏ 3 tệ 2 một cân. Vương Minh lấy hai cân loại to, tổng cộng 11 tệ.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-han-tu-nhan',
      title: 'Nhận mặt chữ Hán Bài 8',
      items: [
        m('Chữ nào nghĩa là "mua"?', ['卖', '买', '头', '实'], 1, '买 mǎi không có 十 trên đầu. 卖 là bán, 头 là đầu, 实 là thật (hai chữ sau chưa học).'),
        m('Chữ nào nghĩa là "bán"?', ['卖', '买', '要', '西'], 0, '卖 mài = 十 + 买. 买 là mua, 要 là lấy, 西 là phía tây.'),
        m('Chữ nào có bộ 钅 (kim loại)?', ['块', '元', '钱', '毛'], 2, '钱 = 钅 + 戋. 块 có bộ 土, 元 có 儿 ở dưới, 毛 tự nó là một bộ.'),
        m('Bộ 土 (đất) nằm trong chữ nào?', ['块', '这', '那', '书'], 0, '块 = 土 + 夬. 这 có 辶, 那 có 阝, 书 không có bộ 土.'),
        m('Bỏ bộ 口 khỏi chữ 哪 (nào) thì còn chữ gì?', ['这 (này)', '邮 (bưu)', '们 (chỉ số nhiều)', '那 (kia)'], 3, '哪 = 口 + 那. 这 có bộ 辶; 邮 và 们 là chữ khác.'),
        m('Âm Hán Việt của 书 là gì?', ['BẢN', 'THƯ', 'TIỀN', 'ĐIẾM'], 1, '书 shū = THƯ. BẢN là 本, TIỀN là 钱, ĐIẾM là 店.'),
        m('Trên nhãn giá, chữ nào chỉ "tệ"?', ['毛', '元', '斤', '件'], 1, '元 yuán dùng trên nhãn giá. 毛 là hào, 斤 là nửa ki-lô, 件 là lượng từ của áo.'),
        m('Hai chữ nào ghép lại thành "đồ đạc"?', ['书 + 店', '多 + 少', '衣 + 服', '东 + 西'], 3, '东西 dōngxi = đồ đạc. 书店 là hiệu sách, 多少 là bao nhiêu, 衣服 là quần áo.'),
        m('Chữ 要 gồm hai phần nào?', ['西 + 女', '十 + 买', '口 + 那', '土 + 夬'], 0, '要 có 西 (dẹt) ở trên, 女 ở dưới. Ba cặp còn lại là 卖, 哪, 块.'),
        m('Chữ 这 có bộ nào?', ['阝 (vùng đất)', '口 (miệng)', '辶 (đường đi)', '土 (đất)'], 2, '这 = 文 + 辶. 阝 ở trong 那, 口 ở trong 哪, 土 ở trong 块.'),
      ],
    },
    {
      t: 'write',
      id: 'b8-viet-chu',
      title: 'Tập viết 12 chữ của Bài 8',
      note: 'Xếp từ ít nét đến nhiều nét. Bấm ▶ xem thứ tự nét → tô theo → tự viết 3 lần, đọc to pinyin mỗi lần viết. Chú ý: 书 chấm viết sau cùng; 这 viết 文 trước rồi mới viết 辶; 卖 viết 十 trước rồi mới tới phần giống 买.',
      chars: ['元', '毛', '书', '东', '买', '西', '那', '这', '块', '卖', '要', '钱'],
    },
  ],
};

/* ══════════════════════════ 5. NGHE ══════════════════════════ */

const NGHE: Lesson = {
  id: 'b8-nghe',
  kind: 'listening',
  title: 'Luyện nghe Bài 8 — kiểu đề HSK 1',
  goal: 'Nghe đúng giá tiền chẵn và lẻ, phân biệt 买/卖, 这/那/哪, 两块/十二块/二十块, và nắm ai mua món gì, bao nhiêu tiền.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Cách làm bài nghe',
      items: [
        'Bấm **nghe cả bài** 2 lần. Lần 1 chỉ ghi **con số** ra giấy (35, 5.5, 180…); lần 2 ghi món đồ và ai lấy. Làm câu hỏi xong mới mở **lời thoại**.',
        'Để ý chỗ đứng của chữ **块**: 五块五 là 5,5 tệ; 五十五块 là 55 tệ.',
        'Hội thoại mua đồ hay có **hai giá**: giá lúc đầu và giá sau khi bớt, hoặc giá của hai món. Nghe xem người mua **chốt** món nào.',
        '**mǎi** (mua) xuống trầm; **mài** (bán) rơi nhanh từ trên xuống.',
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
      id: 'b8-nghe-1',
      title: 'Năm món đồ và giá',
      note: 'Mỗi câu hỏi tả một "bức tranh". Nghe kỹ rồi chọn Đúng (√) hoặc Sai (×).',
      lines: [
        { who: 'Câu 1', voice: 'zh-nu', text: '{这|zhè}{本|běn}{书|shū}{二十|èrshí}{块|kuài}。', ro: 'Zhè běn shū èrshí kuài.', vi: 'Quyển sách này 20 tệ.' },
        { who: 'Câu 2', voice: 'zh-nam', text: '{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}。', ro: 'Píngguǒ wǔ kuài wǔ yì jīn.', vi: 'Táo 5 tệ 5 một cân.' },
        { who: 'Câu 3', voice: 'zh-nu', text: '{那|nà}{件|jiàn}{衣服|yīfu}{很|hěn}{好看|hǎokàn}。', ro: 'Nà jiàn yīfu hěn hǎokàn.', vi: 'Cái áo kia đẹp.' },
        { who: 'Câu 4', voice: 'zh-nam', text: '{老板|lǎobǎn}{卖|mài}{水果|shuǐguǒ}。', ro: 'Lǎobǎn mài shuǐguǒ.', vi: 'Bà chủ bán hoa quả.' },
        { who: 'Câu 5', voice: 'zh-nu', text: '{我|wǒ}{要|yào}{两|liǎng}{个|ge}。', ro: 'Wǒ yào liǎng ge.', vi: 'Tôi lấy hai cái.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-q1',
      title: 'Câu hỏi bài nghe 1 — Đúng (√) hay Sai (×)?',
      items: [
        m('Câu 1 — Tranh: quyển sách dán nhãn ¥12.', ['Đúng (√)', 'Sai (×)'], 1, '二十块 = 20 tệ. 12 tệ là 十二块: 二 đứng sau 十.'),
        m('Câu 2 — Tranh: thùng táo cắm biển 5.5元/斤.', ['Đúng (√)', 'Sai (×)'], 0, '五块五一斤 = 5,5 tệ một 斤 → khớp.'),
        m('Câu 3 — Tranh: một quyển sách bìa đẹp.', ['Đúng (√)', 'Sai (×)'], 1, 'Nghe 衣服 (quần áo) và lượng từ 件, không phải sách (书, lượng từ 本).'),
        m('Câu 4 — Tranh: bà chủ đứng sau quầy táo, đưa túi cho khách.', ['Đúng (√)', 'Sai (×)'], 0, '卖 mài (thanh 4) = bán → khớp. Nếu nghe mǎi thì là mua.'),
        m('Câu 5 — Tranh: khách giơ ba ngón tay.', ['Đúng (√)', 'Sai (×)'], 1, '两个 = hai cái, không phải ba (三个).'),
      ],
    },
    { t: 'h', text: 'Bài nghe 2 — Hội thoại ngắn: chọn phương án khớp' },
    {
      t: 'listen',
      id: 'b8-nghe-2',
      title: 'Bốn cặp hỏi — đáp ngắn',
      note: 'Ghi nhanh món đồ và con số trong câu trả lời của từng cặp.',
      lines: [
        { who: 'Cặp 1 — Nam', voice: 'zh-nam', text: '{请问|qǐngwèn}，{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ro: 'Qǐngwèn, zhè běn shū duōshao qián?', vi: 'Xin hỏi, quyển sách này bao nhiêu tiền?' },
        { who: 'Cặp 1 — Nữ', voice: 'zh-nu', text: '{这|zhè}{本|běn}{四十二|sìshí\'èr}{块|kuài}，{那|nà}{本|běn}{二十四|èrshísì}{块|kuài}。', ro: "Zhè běn sìshí'èr kuài, nà běn èrshísì kuài.", vi: 'Quyển này 42 tệ, quyển kia 24 tệ.' },
        { who: 'Cặp 2 — Nữ', voice: 'zh-nu', text: '{你|nǐ}{要|yào}{几|jǐ}{斤|jīn}{苹果|píngguǒ}？', ro: 'Nǐ yào jǐ jīn píngguǒ?', vi: 'Anh lấy mấy cân táo?' },
        { who: 'Cặp 2 — Nam', voice: 'zh-nam', text: '{我|wǒ}{要|yào}{三|sān}{斤|jīn}，{谢谢|xièxie}。', ro: 'Wǒ yào sān jīn, xièxie.', vi: 'Tôi lấy ba cân, cảm ơn.' },
        { who: 'Cặp 3 — Nam', voice: 'zh-nam', text: '{这|zhè}{是|shì}{你|nǐ}{的|de}{手机|shǒujī}{吗|ma}？', ro: 'Zhè shì nǐ de shǒujī ma?', vi: 'Đây là điện thoại của bạn à?' },
        { who: 'Cặp 3 — Nữ', voice: 'zh-nu', text: '{不|bú}{是|shì}{我|wǒ}{的|de}，{是|shì}{我|wǒ}{妹妹|mèimei}{的|de}。', ro: 'Bú shì wǒ de, shì wǒ mèimei de.', vi: 'Không phải của tôi, của em gái tôi.' },
        { who: 'Cặp 4 — Nữ', voice: 'zh-nu', text: '{这|zhè}{件|jiàn}{衣服|yīfu}{一百五十|yìbǎi wǔshí}{块|kuài}。', ro: 'Zhè jiàn yīfu yìbǎi wǔshí kuài.', vi: 'Cái áo này 150 tệ.' },
        { who: 'Cặp 4 — Nam', voice: 'zh-nam', text: '{太|tài}{贵|guì}{了|le}，{我|wǒ}{不|bú}{要|yào}。', ro: 'Tài guì le, wǒ bú yào.', vi: 'Đắt quá, tôi không lấy.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-q2',
      title: 'Câu hỏi bài nghe 2 — chọn đáp án đúng',
      items: [
        m('Cặp 1: Quyển sách người nam hỏi giá bao nhiêu?', ['24 tệ', '42 tệ', '44 tệ'], 1, 'Người nam hỏi 这本 → 四十二块. 24 tệ (二十四) là giá quyển kia (那本); 44 không được nhắc tới.'),
        m('Cặp 2: Người nam mua bao nhiêu táo?', ['1,5 ki-lô', '3 ki-lô', '2 ki-lô'], 0, '三斤 = 3 × 500 gam = 1,5 ki-lô. 3 ki-lô là 六斤.'),
        m('Cặp 3: Chiếc điện thoại là của ai?', ['Người nữ', 'Người nam', 'Em gái cô ấy'], 2, '不是我的，是我妹妹的. Người nam chỉ hỏi hộ.'),
        m('Cặp 4: Người nam làm gì?', ['Mua với giá 150 tệ', 'Không mua vì đắt', 'Xin bớt còn 105 tệ'], 1, '太贵了，我不要. Anh ấy không trả giá và không lấy; 105 là 一百零五, không có trong bài.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 3 — Hội thoại: Đại Vĩ mua quà cho em trai' },
    {
      t: 'listen',
      id: 'b8-nghe-3',
      title: 'Đại Vĩ và Lan ở cửa hàng',
      lines: [
        { who: '大伟', voice: 'zh-nam', text: '{兰兰|Lánlan}，{我|wǒ}{要|yào}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。', ro: 'Lánlan, wǒ yào mǎi yí jiàn yīfu.', vi: 'Lan ơi, mình muốn mua một cái áo.' },
        { who: '兰兰', voice: 'zh-nu', text: '{是|shì}{你|nǐ}{的|de}{吗|ma}？', ro: 'Shì nǐ de ma?', vi: 'Của bạn à?' },
        { who: '大伟', voice: 'zh-nam', text: '{不|bú}{是|shì}，{是|shì}{我|wǒ}{弟弟|dìdi}{的|de}。{这|zhè}{件|jiàn}{好看|hǎokàn}{吗|ma}？', ro: 'Bú shì, shì wǒ dìdi de. Zhè jiàn hǎokàn ma?', vi: 'Không, cho em trai mình. Cái này đẹp không?' },
        { who: '兰兰', voice: 'zh-nu', text: '{很|hěn}{好看|hǎokàn}。{你|nǐ}{弟弟|dìdi}{今年|jīnnián}{几|jǐ}{岁|suì}？', ro: 'Hěn hǎokàn. Nǐ dìdi jīnnián jǐ suì?', vi: 'Đẹp. Em trai bạn năm nay mấy tuổi?' },
        { who: '大伟', voice: 'zh-nam', text: '{他|tā}{今年|jīnnián}{九|jiǔ}{岁|suì}。', ro: 'Tā jīnnián jiǔ suì.', vi: 'Nó năm nay chín tuổi.' },
        { who: '兰兰', voice: 'zh-nu', text: '{这|zhè}{件|jiàn}{太|tài}{大|dà}{了|le}，{那|nà}{件|jiàn}{小|xiǎo}{的|de}{很|hěn}{好|hǎo}。', ro: 'Zhè jiàn tài dà le, nà jiàn xiǎo de hěn hǎo.', vi: 'Cái này to quá, cái nhỏ kia thì được.' },
        { who: '大伟', voice: 'zh-nam', text: '{请问|qǐngwèn}，{那|nà}{件|jiàn}{小|xiǎo}{的|de}{多少钱|duōshao qián}？', ro: 'Qǐngwèn, nà jiàn xiǎo de duōshao qián?', vi: 'Cho hỏi, cái nhỏ kia bao nhiêu tiền?' },
        { who: '店员', voice: 'zh-nu', text: '{八十八|bāshíbā}{块|kuài}。', ro: 'Bāshíbā kuài.', vi: '88 tệ.' },
        { who: '大伟', voice: 'zh-nam', text: '{好|hǎo}，{我|wǒ}{要|yào}{那|nà}{件|jiàn}。', ro: 'Hǎo, wǒ yào nà jiàn.', vi: 'Được, tôi lấy cái kia.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-q3',
      title: 'Câu hỏi bài nghe 3',
      items: [
        m('大伟要买什么？', ['书', '衣服', '手机'], 1, '我要买一件衣服. Sách và điện thoại không được nhắc tới.'),
        m('衣服是谁的？', ['他弟弟的', '他的', '兰兰的'], 0, '不是（我的），是我弟弟的.'),
        m('这件衣服 (cái đầu tiên) thế nào?', ['太小了', '太贵了', '太大了'], 2, 'Lan nói 这件太大了. Cái 小 (nhỏ) là cái kia, và không ai chê đắt.'),
        m('大伟要的衣服多少钱？', ['80 tệ', '98 tệ', '88 tệ'], 2, '八十八块 = 88 tệ. 80 là 八十, 98 là 九十八.'),
      ],
    },
    { t: 'h', text: 'Bài nghe 4 — Lan kể chuyện đi mua đồ' },
    {
      t: 'listen',
      id: 'b8-nghe-4',
      title: 'Đoạn độc thoại ngắn',
      note: 'Lan kể buổi chiều đi mua đồ. Ghi món đồ và giá theo thứ tự.',
      lines: [
        { who: '兰兰', voice: 'zh-nu', text: '{今天|jīntiān}{星期六|xīngqīliù}，{我|wǒ}{和|hé}{安娜|Ānnà}{去|qù}{商店|shāngdiàn}{买|mǎi}{东西|dōngxi}。', ro: 'Jīntiān xīngqīliù, wǒ hé Ānnà qù shāngdiàn mǎi dōngxi.', vi: 'Hôm nay thứ Bảy, tôi và Anna đi cửa hàng mua đồ.' },
        { who: '兰兰', voice: 'zh-nu', text: '{我|wǒ}{买|mǎi}{一|yì}{本|běn}{书|shū}，{三十五|sānshíwǔ}{块|kuài}，{不|bú}{贵|guì}。', ro: 'Wǒ mǎi yì běn shū, sānshíwǔ kuài, bú guì.', vi: 'Tôi mua một quyển sách, 35 tệ, không đắt.' },
        { who: '兰兰', voice: 'zh-nu', text: '{安娜|Ānnà}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}，{九十九|jiǔshíjiǔ}{块|kuài}。{那|nà}{件|jiàn}{衣服|yīfu}{很|hěn}{好看|hǎokàn}。', ro: 'Ānnà mǎi yí jiàn yīfu, jiǔshíjiǔ kuài. Nà jiàn yīfu hěn hǎokàn.', vi: 'Anna mua một cái áo, 99 tệ. Cái áo đó đẹp.' },
        { who: '兰兰', voice: 'zh-nu', text: '{我们|wǒmen}{也|yě}{买|mǎi}{水果|shuǐguǒ}。{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}，{我们|wǒmen}{买|mǎi}{四|sì}{斤|jīn}，{一共|yígòng}{二十二|èrshí\'èr}{块|kuài}。', ro: "Wǒmen yě mǎi shuǐguǒ. Píngguǒ wǔ kuài wǔ yì jīn, wǒmen mǎi sì jīn, yígòng èrshí'èr kuài.", vi: 'Chúng tôi cũng mua hoa quả. Táo 5 tệ 5 một cân, chúng tôi mua bốn cân, tổng cộng 22 tệ.' },
        { who: '兰兰', voice: 'zh-nu', text: '{晚上|wǎnshang}{六|liù}{点|diǎn}{我们|wǒmen}{吃饭|chīfàn}。', ro: 'Wǎnshang liù diǎn wǒmen chīfàn.', vi: 'Sáu giờ tối chúng tôi ăn cơm.' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-nghe-q4',
      title: 'Câu hỏi bài nghe 4',
      items: [
        m('今天星期几？', ['星期六', '星期五', '星期天'], 0, '今天星期六 (thứ Bảy).'),
        m('兰兰的书多少钱？', ['53 tệ', '35 tệ', '99 tệ'], 1, '三十五块. 99 tệ là giá cái áo của Anna; 53 là 五十三.'),
        m('谁买衣服？', ['安娜', '兰兰', '老板'], 0, '安娜买一件衣服. Lan mua sách.'),
        m('她们买几斤苹果？', ['五斤', '两斤', '四斤'], 2, '我们买四斤. Số 五 nghe được là giá: 五块五一斤.'),
        m('苹果一共多少钱？', ['20 tệ', '22 tệ', '12 tệ'], 1, '一共二十二块: 5,5 × 4 = 22. Không phải 二十 (20) hay 十二 (12).'),
      ],
    },
  ],
};

/* ══════════════════════════ 6. NÓI ══════════════════════════ */

const NOI: Lesson = {
  id: 'b8-noi',
  kind: 'speaking',
  title: 'Luyện nói Bài 8 — hỏi giá, mặc cả, chọn món',
  goal: 'Đọc trôi chảy, đúng thanh 12 câu then chốt khi mua đồ; trả lời tự nhiên câu hỏi của giám khảo/📞 CuongMini và đóng vai người mua trong 30 giây.',
  minutes: 30,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Luyện nói thế nào',
      items: [
        '**Phát âm từng câu**: bấm nghe mẫu → ghi âm → máy chấm từng chữ. Chữ dưới 80 điểm: nghe lại và sửa đúng **thanh điệu**.',
        'Chỗ hay vấp của bài: **买 mǎi / 卖 mài** · **这 zhè** (uốn lưỡi) · **那 nà / 哪 nǎ** · **钱 qián** (không đọc "tiền") · **便宜 piányi** · **不要 bú yào** · **东西 dōngxi** (chữ sau nhẹ).',
        'Danh sách 12 câu này cũng là bộ câu cho 📞 **CuongMini** trong Bài 8.',
        'Cuối bài: trả lời 5 câu hỏi về món đồ **thật của bạn** bằng câu đầy đủ.',
      ],
    },
    {
      t: 'phatam',
      id: 'b8-noi-phat-am',
      title: '12 câu then chốt — ngắn đến dài',
      note: 'Pinyin ghi theo từ điển; 不 và 一 ghi theo cách đọc trong câu. Đọc mỗi câu 3 lần: chậm → tự nhiên → che pinyin.',
      items: [
        { text: '{太|tài}{贵|guì}{了|le}！', ipa: 'Tài guì le!', vi: 'Đắt quá! — tài và guì đều rơi mạnh, le đọc nhẹ' },
        { text: '{多少钱|duōshao qián}？', ipa: 'Duōshao qián?', vi: 'Bao nhiêu tiền? — duōshao: chữ sau nhẹ' },
        { text: '{我|wǒ}{要|yào}{这|zhè}{个|ge}。', ipa: 'Wǒ yào zhè ge.', vi: 'Tôi lấy cái này. — zhè uốn lưỡi, thanh 4' },
        { text: '{不|bú}{要|yào}，{谢谢|xièxie}。', ipa: 'Bú yào, xièxie.', vi: 'Không ạ, cảm ơn. — bú yào' },
        { text: '{这|zhè}{是|shì}{什么|shénme}？', ipa: 'Zhè shì shénme?', vi: 'Đây là cái gì?' },
        { text: '{你|nǐ}{要|yào}{哪|nǎ}{个|ge}？', ipa: 'Nǐ yào nǎ ge?', vi: 'Bạn lấy cái nào? — nǎ thanh 3, xuống trầm' },
        { text: '{这|zhè}{本|běn}{书|shū}{多少钱|duōshao qián}？', ipa: 'Zhè běn shū duōshao qián?', vi: 'Quyển sách này bao nhiêu tiền? — shū uốn lưỡi, cao phẳng' },
        { text: '{便宜|piányi}{一点儿|yìdiǎnr}，{好|hǎo}{吗|ma}？', ipa: 'Piányi yìdiǎnr, hǎo ma?', vi: 'Bớt một chút được không? — piányi, không đọc biànyí' },
        { text: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', ipa: 'Píngguǒ duōshao qián yì jīn?', vi: 'Táo bao nhiêu tiền một cân? — yì jīn' },
        { text: '{两|liǎng}{斤|jīn}{一共|yígòng}{十一|shíyī}{块|kuài}。', ipa: 'Liǎng jīn yígòng shíyī kuài.', vi: 'Hai cân tổng cộng 11 tệ. — yígòng, shíyī kuài' },
        { text: '{我|wǒ}{要|yào}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。', ipa: 'Wǒ yào mǎi yí jiàn yīfu.', vi: 'Tôi muốn mua một cái áo. — yí jiàn, yīfu' },
        { text: '{我|wǒ}{不|bú}{要|yào}{那|nà}{件|jiàn}，{我|wǒ}{要|yào}{这|zhè}{件|jiàn}。', ipa: 'Wǒ bú yào nà jiàn, wǒ yào zhè jiàn.', vi: 'Tôi không lấy cái kia, tôi lấy cái này.' },
      ],
    },
    {
      t: 'note',
      title: 'Cẩn thận khi đọc to câu mua đồ',
      items: [
        '**买 và 卖**: đặt tay ngang ngực. Đọc **mǎi** thì tay hạ xuống thấp rồi giữ; đọc **mài** thì tay chém từ cao xuống. Tập đôi: 买书 mǎi shū — 卖书 mài shū.',
        '**一 trong bài này đọc ba kiểu**: 一块 yí kuài, 一件 yí jiàn, 一共 yígòng (yí) · 一本 yì běn, 一斤 yì jīn, 一百 yìbǎi (yì) · 十一块 shíyī kuài (yī).',
        '**q và j**: 钱 **qián** bật hơi, 斤 **jīn** không bật hơi. Đặt tờ giấy trước miệng: nói qián giấy bay, nói jīn giấy đứng yên.',
        '**Chữ đọc nhẹ**: 多少 duō**shao**, 东西 dōng**xi**, 衣服 yī**fu**, 便宜 pián**yi**. Đọc ngắn, không kéo dài.',
      ],
    },
    { t: 'h', text: 'Hỏi — đáp mẫu với giám khảo' },
    {
      t: 'p',
      text: 'Đề nói HSKK sơ cấp hay hỏi về việc mua sắm: mua gì, bao nhiêu tiền, đắt hay rẻ. Đọc mẫu đối đáp dưới đây. Câu trả lời nào cũng có đủ **món đồ + giá** hoặc **món đồ + nhận xét**.',
    },
    {
      t: 'dialogue',
      title: 'Giám khảo ↔ thí sinh',
      lines: [
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{常常|chángcháng}{去|qù}{商店|shāngdiàn}{吗|ma}？', ro: 'Nǐ chángcháng qù shāngdiàn ma?', vi: 'Em có thường đi cửa hàng không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{常常|chángcháng}{星期六|xīngqīliù}{去|qù}{商店|shāngdiàn}{买|mǎi}{东西|dōngxi}。', ro: 'Wǒ chángcháng xīngqīliù qù shāngdiàn mǎi dōngxi.', vi: 'Em thường đi cửa hàng mua đồ vào thứ Bảy ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{买|mǎi}{什么|shénme}？', ro: 'Nǐ mǎi shénme?', vi: 'Em mua gì?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{买|mǎi}{水果|shuǐguǒ}，{也|yě}{买|mǎi}{书|shū}。', ro: 'Wǒ mǎi shuǐguǒ, yě mǎi shū.', vi: 'Em mua hoa quả, cũng mua sách ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{你|nǐ}{的|de}{手机|shǒujī}{多少钱|duōshao qián}？', ro: 'Nǐ de shǒujī duōshao qián?', vi: 'Điện thoại của em bao nhiêu tiền?' },
        { who: 'Thí sinh', role: 'candidate', text: '{我|wǒ}{的|de}{手机|shǒujī}{九百|jiǔbǎi}{块|kuài}，{很|hěn}{便宜|piányi}。', ro: 'Wǒ de shǒujī jiǔbǎi kuài, hěn piányi.', vi: 'Điện thoại của em 900 tệ, rẻ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{这|zhè}{本|běn}{书|shū}{是|shì}{你|nǐ}{的|de}{吗|ma}？', ro: 'Zhè běn shū shì nǐ de ma?', vi: 'Quyển sách này là của em à?' },
        { who: 'Thí sinh', role: 'candidate', text: '{是|shì}，{这|zhè}{本|běn}{书|shū}{是|shì}{我|wǒ}{的|de}，{三十五|sānshíwǔ}{块|kuài}。', ro: 'Shì, zhè běn shū shì wǒ de, sānshíwǔ kuài.', vi: 'Vâng, quyển sách này của em, 35 tệ ạ.' },
        { who: 'Giám khảo', role: 'examiner', text: '{那|nà}{件|jiàn}{衣服|yīfu}{好看|hǎokàn}{吗|ma}？', ro: 'Nà jiàn yīfu hǎokàn ma?', vi: 'Cái áo kia đẹp không?' },
        { who: 'Thí sinh', role: 'candidate', text: '{很|hěn}{好看|hǎokàn}，{也|yě}{很|hěn}{贵|guì}，{我|wǒ}{不|bú}{要|yào}。', ro: 'Hěn hǎokàn, yě hěn guì, wǒ bú yào.', vi: 'Đẹp ạ, nhưng cũng đắt, em không lấy.' },
      ],
    },
    {
      t: 'note',
      title: 'Mẹo để không mất điểm khi nói về mua sắm',
      items: [
        'Nói giá thì nói **trọn cụm số + 块**. Nói trơn con số (三十五) nghe cụt.',
        'Muốn nhận xét, dùng **很贵**, **不贵**, **很便宜**, **很好看**. Bốn cụm này đủ cho gần như mọi câu hỏi HSK 1 về đồ vật.',
        'Quên lượng từ riêng thì dùng tạm **个** rồi nói tiếp. Dừng lại quá lâu để nhớ lượng từ mất điểm trôi chảy hơn là dùng 个.',
        'Đừng dịch "cái áo này" theo thứ tự tiếng Việt. Nhẩm **这 – 件 – 衣服** trước khi mở miệng.',
      ],
    },
    { t: 'h', text: 'Đến lượt bạn' },
    {
      t: 'p',
      text: 'Năm câu hỏi dưới đây sẽ được đọc lên. Ghi âm câu trả lời **về món đồ thật của bạn** (giá đổi ra tệ, cứ ước chừng), rồi nghe lại để kiểm tra lượng từ và thanh điệu. Sau đó thử đóng vai mua hoa quả 30 giây: **chào → hỏi giá → chê đắt → chọn số cân → trả tiền → cảm ơn**.',
    },
    {
      t: 'examples',
      items: [
        { en: '{你|nǐ}{要|yào}{买|mǎi}{什么|shénme}？', ro: 'Nǐ yào mǎi shénme?', vi: 'Bạn muốn mua gì? → 我要买…。' },
        { en: '{你|nǐ}{的|de}{手机|shǒujī}{多少钱|duōshao qián}？', ro: 'Nǐ de shǒujī duōshao qián?', vi: 'Điện thoại của bạn bao nhiêu tiền? → 我的手机…块。' },
        { en: '{苹果|píngguǒ}{多少钱|duōshao qián}{一|yì}{斤|jīn}？', ro: 'Píngguǒ duōshao qián yì jīn?', vi: 'Táo bao nhiêu tiền một cân? → …块一斤。' },
        { en: '{这|zhè}{是|shì}{谁|shéi}{的|de}{书|shū}？', ro: 'Zhè shì shéi de shū?', vi: 'Đây là sách của ai? → 这是…的书。' },
        { en: '{那|nà}{件|jiàn}{衣服|yīfu}{贵|guì}{吗|ma}？', ro: 'Nà jiàn yīfu guì ma?', vi: 'Cái áo kia đắt không? → 很贵 / 不贵，…块。' },
      ],
    },
    {
      t: 'speak',
      id: 'b8-noi-ghi-am',
      part: '1',
      questions: ['你要买什么？', '你的手机多少钱？', '苹果多少钱一斤？', '这是谁的书？', '那件衣服贵吗？'],
    },
  ],
};

/* ══════════════════════════ 7. BÀI TẬP ══════════════════════════ */

const BAI_TAP: Lesson = {
  id: 'b8-bai-tap',
  kind: 'homework',
  title: 'Bài tập Bài 8 — dịch, pinyin, trắc nghiệm, ghép câu, sửa lỗi, đọc hiểu',
  goal: 'Tự kiểm tra toàn bộ Bài 8: hỏi và nói giá bằng chữ Hán, đặt đúng thứ tự 这/那 + lượng từ + danh từ, dùng chuẩn 两/二, 块/毛, 要/不要 và đọc hiểu một đoạn về đi mua đồ.',
  minutes: 40,
  blocks: [
    {
      t: 'recap',
      title: '🎯 Trước khi làm bài',
      items: [
        'Ô dịch Việt → Trung: gõ **chữ Hán** (dấu câu có hay không đều được chấm đúng). Số tiền viết bằng chữ Hán: 三十五块.',
        'Ô pinyin: gõ **có dấu** (duōshao) hoặc **dạng số** (duo1shao). Nhớ thanh nhẹ ở duōshao, dōngxi, yīfu, piányi.',
        'Công thức cốt lõi: **这/那 + 是 + N** · **这/那 + (số) + lượng từ + N** · **món đồ + 多少钱？** · **số + 块 + số** · **要 / 不要 + N**.',
        'Đạt ≥ 80% → sang Bài 9. Dưới 70% → ôn kỹ Ngữ pháp ② (thứ tự 这本书) và ④ (đọc giá).',
      ],
    },
    { t: 'h', text: '1. Dịch sang tiếng Trung (viết chữ Hán)' },
    {
      t: 'quiz',
      id: 'b8-bt-dich',
      title: 'Dịch Việt → Trung',
      kind: 'translate',
      grammar: '这/那 + 是 · 这/那 + lượng từ + N · 多少钱 · 块/毛 · 要/不要 · 太…了',
      items: [
        { q: 'Đây là sách của tôi.', answers: ['这是我的书。'], hint: '这 · 是 · 我的 · 书' },
        { q: 'Quyển sách này bao nhiêu tiền?', answers: ['这本书多少钱？', '这本书多少钱？', '这本书是多少钱？'], hint: '这本书 · 多少钱' },
        { q: 'Cái áo kia đắt lắm.', answers: ['那件衣服很贵。', '那件衣服太贵了。'], hint: '那件衣服 · 很 · 贵' },
        { q: 'Tôi lấy hai cái.', answers: ['我要两个。', '我要两件。'], hint: '要 · 两 + lượng từ' },
        { q: 'Táo bao nhiêu tiền một cân (nửa ki-lô)?', answers: ['苹果多少钱一斤？', '苹果一斤多少钱？', '一斤苹果多少钱？'], hint: '苹果 · 多少钱 · 一斤' },
        { q: 'Tổng cộng 22 tệ.', answers: ['一共二十二块。', '一共二十二块钱。', '一共是二十二块。'], hint: '一共 · 二十二 · 块' },
        { q: 'Đắt quá! Rẻ hơn một chút được không?', answers: ['太贵了！便宜一点儿，好吗？', '太贵了！便宜一点儿，好吗？'], hint: '太…了 · 便宜一点儿 · 好吗' },
        { q: 'Tôi không lấy cái này, tôi lấy cái kia.', answers: ['我不要这个，我要那个。', '我不要这件，我要那件。', '不要这个，我要那个。'], hint: '不要 · 这个 · 要 · 那个' },
        { q: 'Kia là điện thoại của ai?', answers: ['那是谁的手机？'], hint: '那 · 是 · 谁的 · 手机' },
        { q: 'Hai quyển sách này là của Anna.', answers: ['这两本书是安娜的。'], hint: '这 + 两本书 · 是 · 安娜的' },
        { q: 'Cô ấy muốn mua một cái áo.', answers: ['她要买一件衣服。', '她要买件衣服。'], hint: '要买 · 一件 · 衣服' },
        { q: 'Gửi chị 100 tệ. (nói lịch sự)', answers: ['给您一百块。', '给您一百块钱。', '给您一百元。'], hint: '给 · 您 · 一百块' },
      ],
    },
    { t: 'h', text: '2. Viết pinyin' },
    {
      t: 'quiz',
      id: 'b8-bt-pinyin',
      title: 'Viết pinyin có dấu thanh (hoặc dạng số)',
      kind: 'fill',
      grammar: '买 mǎi / 卖 mài · thanh nhẹ (duōshao, dōngxi, yīfu, piányi) · 不要 bú yào · 一百 yìbǎi',
      items: [
        { q: '多少钱 (bao nhiêu tiền)', answers: py('duōshao qián', 'duo1shao qian2', 'duo1shao5 qian2', 'duō shao qián', 'duo1 shao qian2', 'duo1 shao5 qian2'), hint: '1 + nhẹ + 2' },
        { q: '买 (mua)', answers: py('mǎi', 'mai3'), hint: 'thanh 3' },
        { q: '卖 (bán)', answers: py('mài', 'mai4'), hint: 'thanh 4' },
        { q: '东西 (đồ đạc)', answers: py('dōngxi', 'dong1xi', 'dong1xi5', 'dōng xi', 'dong1 xi', 'dong1 xi5'), hint: '1 + nhẹ' },
        { q: '衣服 (quần áo)', answers: py('yīfu', 'yi1fu', 'yi1fu5', 'yī fu', 'yi1 fu', 'yi1 fu5'), hint: '1 + nhẹ' },
        { q: '便宜 (rẻ)', answers: py('piányi', 'pian2yi', 'pian2yi5', 'pián yi', 'pian2 yi', 'pian2 yi5'), hint: '2 + nhẹ (便 đọc pián)' },
        { q: '不要 (không lấy)', answers: py('bú yào', 'bu2 yao4', 'búyào', 'bu2yao4'), hint: '不 lên thanh 2 trước 要' },
        { q: '一百块 (100 tệ)', answers: py('yìbǎi kuài', 'yi4bai3 kuai4', 'yì bǎi kuài', 'yi4 bai3 kuai4'), hint: '一 đọc thanh 4 trước 百' },
      ],
    },
    { t: 'h', text: '3. Trắc nghiệm tổng hợp' },
    {
      t: 'mcq',
      id: 'b8-bt-trac-nghiem',
      title: 'Chọn câu đúng / phù hợp',
      items: [
        m('Nhãn ghi ¥2.2. Nói thế nào?', ['二块两', '两块两', '两块二', '二十二块'], 2, '2 đứng trước 块 → 两; số cuối đứng trơn → 二. 二十二块 là 22 tệ.'),
        m('Chọn từ đúng: 我要三（　）书。', ['件', '本', '斤', '口'], 1, 'Sách đi với 本. 件 cho áo, 斤 cho cân nặng, 口 cho người trong nhà.'),
        m('Bạn chỉ cái áo ở **xa** và nói nó đẹp:', ['那件衣服很好看。', '这件衣服很好看。', '哪件衣服很好看。', '那衣服件很好看。'], 0, 'Vật ở xa dùng 那 nà. 这 là vật ở gần, 哪 là "nào"; lượng từ 件 phải đứng trước 衣服.'),
        m('苹果六块一斤。我要两斤。一共多少钱？', ['六块', '八块', '十二块', '二十块'], 2, '6 × 2 = 12 tệ. 六块 mới là giá một 斤.'),
        m('老板（　）水果，我们（　）水果。Chọn cặp đúng:', ['卖 · 买', '买 · 卖', '买 · 买', '要 · 卖'], 0, 'Bà chủ bán (卖 mài), chúng tôi mua (买 mǎi).'),
        m('Bạn đưa 50 tệ, món hàng 38 tệ. Người bán nói gì?', ['找您二十块。', '给您三十八块。', '一共五十块。', '找您十二块。'], 3, '50 − 38 = 12 → 找您十二块. 38 là giá món hàng, 50 là tiền bạn đưa.'),
        m('Câu nào **sai**?', ['这些书很便宜。', '这些本书很便宜。', '这两本书很便宜。', '这本书很便宜。'], 1, 'Sau 些 không thêm lượng từ: 这些书.'),
        m('Hỏi "Đây là cái gì?" Câu nào đúng?', ['这是什么吗？', '这是什么？', '什么是这？', '这什么是？'], 1, '什么 đứng ở chỗ của câu trả lời (这是苹果 → 这是什么), không thêm 吗.'),
        m('Hỏi "Bạn có lấy cái này không?" Câu nào đúng?', ['你要这个多少？', '你是这个吗？', '你要哪个吗？', '你要这个吗？'], 3, 'Hỏi có/không thì thêm 吗 vào câu 你要这个. 是 nghĩa là "là"; 多少 không đứng sau 这个; đã có 哪 thì không thêm 吗.'),
        m('Trong câu 我要大的, 大的 nghĩa là gì?', ['cái to', 'rất to', 'to hơn', 'của người lớn'], 0, 'Tính từ + 的 = "cái / loại …". Rất to là 很大.'),
        m('Giá nào **rẻ nhất**?', ['五十块', '十五块', '五块五', '五十五块'], 2, '五块五 = 5,5 tệ; 十五块 = 15; 五十块 = 50; 五十五块 = 55.'),
        m('Từ chối lịch sự khi người bán mời mua:', ['对不起，再见。', '不客气。', '没关系。', '不要，谢谢。'], 3, '不要，谢谢 nói rõ là không lấy. 不客气 đáp lời cảm ơn, 没关系 đáp lời xin lỗi; 对不起，再见 không trả lời lời mời.'),
      ],
    },
    { t: 'h', text: '4. Ghép câu' },
    {
      t: 'build',
      id: 'b8-bt-ghep',
      title: 'Ghép thành câu đúng',
      items: [
        { vi: 'Đây không phải áo của tôi.', chips: ['{这|zhè}', '{不|bú}', '{是|shì}', '{我|wǒ}', '{的|de}', '{衣服|yīfu}', '{没有|méiyǒu}'], answer: ['{这|zhè}', '{不|bú}', '{是|shì}', '{我|wǒ}', '{的|de}', '{衣服|yīfu}'], ro: 'Zhè bú shì wǒ de yīfu.' },
        { vi: 'Quyển sách kia 82 tệ.', chips: ['{那|nà}', '{本|běn}', '{书|shū}', '{八十二|bāshí\'èr}', '{块|kuài}', '{件|jiàn}'], answer: ['{那|nà}', '{本|běn}', '{书|shū}', '{八十二|bāshí\'èr}', '{块|kuài}'], ro: "Nà běn shū bāshí'èr kuài." },
        { vi: 'Bạn muốn mua gì?', chips: ['{你|nǐ}', '{要|yào}', '{买|mǎi}', '{什么|shénme}', '{吗|ma}'], answer: ['{你|nǐ}', '{要|yào}', '{买|mǎi}', '{什么|shénme}'], ro: 'Nǐ yào mǎi shénme?' },
        { vi: 'Ba cái áo này tổng cộng bao nhiêu tiền?', chips: ['{这|zhè}', '{三|sān}', '{件|jiàn}', '{衣服|yīfu}', '{一共|yígòng}', '{多少钱|duōshao qián}', '{本|běn}'], answer: ['{这|zhè}', '{三|sān}', '{件|jiàn}', '{衣服|yīfu}', '{一共|yígòng}', '{多少钱|duōshao qián}'], ro: 'Zhè sān jiàn yīfu yígòng duōshao qián?' },
        { vi: 'Hoa quả 5 tệ một cân.', chips: ['{水果|shuǐguǒ}', '{五|wǔ}', '{块|kuài}', '{一|yì}', '{斤|jīn}', '{本|běn}'], answer: ['{水果|shuǐguǒ}', '{五|wǔ}', '{块|kuài}', '{一|yì}', '{斤|jīn}'], ro: 'Shuǐguǒ wǔ kuài yì jīn.' },
        { vi: 'Chúng tôi lấy hai cân loại nhỏ.', chips: ['{我们|wǒmen}', '{要|yào}', '{两|liǎng}', '{斤|jīn}', '{小|xiǎo}', '{的|de}', '{二|èr}'], answer: ['{我们|wǒmen}', '{要|yào}', '{两|liǎng}', '{斤|jīn}', '{小|xiǎo}', '{的|de}'], ro: 'Wǒmen yào liǎng jīn xiǎo de.' },
        { vi: 'Hiệu sách mấy giờ nghỉ?', chips: ['{书店|shūdiàn}', '{几|jǐ}', '{点|diǎn}', '{下班|xiàbān}', '{多少|duōshao}'], answer: ['{书店|shūdiàn}', '{几|jǐ}', '{点|diǎn}', '{下班|xiàbān}'], alt: [['{书店|shūdiàn}', '{几|jǐ}', '{点|diǎn}', '{下班|xiàbān}']], ro: 'Shūdiàn jǐ diǎn xiàbān?' },
        { vi: 'Những cái áo kia không đắt.', chips: ['{那些|nàxiē}', '{衣服|yīfu}', '{不|bú}', '{贵|guì}', '{件|jiàn}'], answer: ['{那些|nàxiē}', '{衣服|yīfu}', '{不|bú}', '{贵|guì}'], ro: 'Nàxiē yīfu bú guì.' },
      ],
    },
    { t: 'h', text: '4b. Sửa câu sai' },
    {
      t: 'quiz',
      id: 'b8-bt-sua-cau',
      title: 'Mỗi câu có một lỗi hay gặp — viết lại câu đúng (chữ Hán)',
      kind: 'translate',
      grammar: 'Thứ tự 这 + lượng từ + N · 两块 · không 吗 · 不是 + giá · 这些 + N',
      items: [
        { q: '~~书这本很好。~~ (Quyển sách này hay.)', answers: ['这本书很好。'], hint: '这 đứng đầu cụm' },
        { q: '~~苹果二块一斤。~~ (Táo 2 tệ một cân.)', answers: ['苹果两块一斤。'], hint: 'Trước 块 dùng 两' },
        { q: '~~这件衣服多少钱吗？~~ (Cái áo này bao nhiêu tiền?)', answers: ['这件衣服多少钱？'], hint: 'Đã có 多少 thì bỏ 吗' },
        { q: '~~这本书不五十块。~~ (Quyển sách này không phải 50 tệ.)', answers: ['这本书不是五十块。'], hint: 'Phủ định giá phải có 是' },
        { q: '~~我要那。~~ (Tôi lấy cái kia.)', answers: ['我要那个。', '我要那件。', '我要那本。'], hint: 'Sau động từ, 那 cần lượng từ' },
        { q: '~~这些个东西是我的。~~ (Những thứ này là của tôi.)', answers: ['这些东西是我的。'], hint: '些 đi thẳng với danh từ' },
        { q: '~~我买一个书。~~ (Tôi mua một quyển sách.)', answers: ['我买一本书。', '我要买一本书。'], hint: 'Lượng từ riêng của sách' },
        { q: '~~两那件衣服很贵。~~ (Hai cái áo kia đắt.)', answers: ['那两件衣服很贵。'], hint: '那 đứng trước số' },
      ],
    },
    { t: 'h', text: '5. Đọc hiểu' },
    {
      t: 'passage',
      title: 'Thứ Bảy của Anna',
      intro: 'Anna viết về buổi đi mua đồ cùng Lan. Đọc to cả bài rồi trả lời 5 câu hỏi bên dưới.',
      paras: [
        { label: 'A', text: '{今天|jīntiān}{星期六|xīngqīliù}，{我|wǒ}{不|bú}{上课|shàngkè}。{上午|shàngwǔ}{十|shí}{点|diǎn}{我|wǒ}{和|hé}{兰兰|Lánlan}{去|qù}{商店|shāngdiàn}{买|mǎi}{东西|dōngxi}。' },
        { label: 'B', text: '{这|zhè}{个|ge}{商店|shāngdiàn}{很|hěn}{大|dà}，{东西|dōngxi}{很|hěn}{多|duō}。{我|wǒ}{要|yào}{买|mǎi}{一|yí}{件|jiàn}{衣服|yīfu}。{这|zhè}{件|jiàn}{一百八十|yìbǎi bāshí}{块|kuài}，{很|hěn}{好看|hǎokàn}，{也|yě}{很|hěn}{贵|guì}。{那|nà}{件|jiàn}{九十九|jiǔshíjiǔ}{块|kuài}，{不|bú}{贵|guì}，{也|yě}{很|hěn}{好看|hǎokàn}。{我|wǒ}{要|yào}{那|nà}{件|jiàn}。' },
        { label: 'C', text: '{兰兰|Lánlan}{不|bù}{买|mǎi}{衣服|yīfu}，{她|tā}{买|mǎi}{两|liǎng}{本|běn}{书|shū}，{一|yì}{本|běn}{三十五|sānshíwǔ}{块|kuài}，{一共|yígòng}{七十|qīshí}{块|kuài}。{中午|zhōngwǔ}{我们|wǒmen}{买|mǎi}{水果|shuǐguǒ}。{苹果|píngguǒ}{五|wǔ}{块|kuài}{五|wǔ}{一|yì}{斤|jīn}，{我们|wǒmen}{买|mǎi}{两|liǎng}{斤|jīn}。{兰兰|Lánlan}{给|gěi}{老板|lǎobǎn}{二十|èrshí}{块|kuài}，{老板|lǎobǎn}{找|zhǎo}{她|tā}{九|jiǔ}{块|kuài}。' },
      ],
    },
    {
      t: 'mcq',
      id: 'b8-bt-doc-hieu',
      title: 'Câu hỏi đọc hiểu',
      items: [
        m('安娜几点去商店？', ['中午十二点', '下午两点', '上午十点'], 2, 'Đoạn A: 上午十点我和兰兰去商店. Buổi trưa là lúc mua hoa quả.'),
        m('安娜的衣服多少钱？', ['九十九块', '一百八十块', '七十块'], 0, 'Đoạn B: 我要那件, và 那件九十九块. 180 tệ là cái không lấy, 70 tệ là tiền sách của Lan.'),
        m('兰兰买什么？', ['一件衣服', '两本书', '一本书'], 1, 'Đoạn C: 她买两本书; 兰兰不买衣服. 35 tệ là giá một quyển, không phải cô ấy mua một quyển.'),
        m('两斤苹果多少钱？', ['十一块', '九块', '二十块'], 0, 'Đoạn C: 五块五 × 2 = 11. 20 tệ là tiền đưa, 9 tệ là tiền thối (20 − 11).'),
        m('Câu nào **đúng** với bài đọc?', ['Hôm nay Anna phải lên lớp.', 'Lan và Anna cùng mua áo.', 'Cái áo Anna mua không đắt.'], 2, 'Đoạn B: 那件九十九块，不贵. Đoạn A nói 我不上课; đoạn C nói 兰兰不买衣服.'),
      ],
    },
    {
      t: 'table',
      caption: 'Tự đánh giá Bài 8',
      head: ['Kết quả', 'Ý nghĩa', 'Làm gì tiếp'],
      rows: [
        ['≥ 80%', 'Nắm chắc Bài 8', 'Sang Bài 9 (我想喝茶 — ăn uống, 想, 还是, 杯/碗). Gọi 📞 CuongMini đóng vai người bán, bạn hỏi giá ba món.'],
        ['70–79%', 'Còn vài chỗ hổng', 'Làm lại phần sai; đọc lại bảng "nhìn giá, đọc ngay" và bảng chọn lượng từ.'],
        ['< 70%', 'Chưa vững', 'Ôn lại Ngữ pháp ①–⑤, nhất là ② (这本书) và ④ (đọc giá), rồi làm lại toàn bộ bài tập.'],
      ],
    },
  ],
};

export const BAI_8: Lesson[] = [HOI_THOAI, TU_VUNG, NGU_PHAP, HAN_TU, NGHE, NOI, BAI_TAP];
