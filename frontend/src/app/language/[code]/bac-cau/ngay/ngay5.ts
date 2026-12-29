/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 5: ôn Ngày 1–4 và bài nói 1 phút "Mình và tuần của mình".
 * Khuôn ngày ôn: listening · conversation · speaking · review. Mọi id bắt đầu `bcd5-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_5: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd5-nghe',
    kind: 'listening',
    title: 'Nghe: tấm ảnh ở quán cà phê',
    goal: 'Nghe một cuộc nói chuyện ba người ở tốc độ thường, trong đó có đủ các mẫu câu của Ngày 1–4.',
    minutes: 12,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Hôm nay **không có ngữ pháp mới**. Bạn gom bốn ngày lại thành **một bài nói 1 phút** về mình.',
          'Khởi động 1 phút: chào và nói tên → một ngày bình thường → cuối tuần vừa rồi. Mỗi phần một câu.',
          'Nhớ hai việc của người nghe tốt: hỏi lại **đúng chỗ bị mất**, và **hỏi tiếp** một câu.',
        ],
      },
      { t: 'h', text: '1. Nghe ở tốc độ thường trước' },
      {
        t: 'canh',
        anh: ['hot-beverage', 'framed-picture', 'bus', 'soccer-ball'],
        caption: 'Hai giờ rưỡi thứ Bảy, quán cà phê cạnh bưu điện. **Nora**, **Vy** và **Quân** cùng xem ảnh.',
      },
      { t: 'p', text: 'Hôm nay đổi thứ tự: nghe **1×** trước. Bí chỗ nào thì mới xuống **0.75×**. Mở lời thoại sau cùng.' },
      {
        t: 'listen',
        id: 'bcd5-nghe-canh',
        title: 'A photo of a place I like',
        note: 'Nghe xem ai có ảnh, ai quên, và mỗi người kể về nơi nào.',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: 'Hi, you two! Did you find the café OK?', vi: 'Chào hai bạn! Tìm quán có dễ không?' },
          { who: 'Vy', voice: 'us-nu', text: "Yes, it was easy. It's next to the post office, like you said.", vi: 'Có, dễ mà. Quán ở cạnh bưu điện, đúng như bạn nói.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Great. So, who has a photo?', vi: 'Tuyệt. Vậy ai có ảnh nào?' },
          { who: 'Vy', voice: 'us-nu', text: 'Me! This is my home in Ca Mau.', vi: 'Mình! Đây là nhà mình ở Cà Mau.' },
          { who: 'Nora', voice: 'uk-nu', text: "Oh, it's lovely. Do you go back often?", vi: 'Ôi, đẹp quá. Bạn có hay về không?' },
          { who: 'Vy', voice: 'us-nu', text: 'About once a month. It takes me three hours by bus.', vi: 'Khoảng mỗi tháng một lần. Mình đi xe buýt mất ba tiếng.' },
          { who: 'Quân', voice: 'us-nam', text: 'Sorry, three hours or thirty hours?', vi: 'Xin lỗi, ba tiếng hay ba mươi tiếng?' },
          { who: 'Vy', voice: 'us-nu', text: 'Three! I went home last month for my mother\'s birthday.', vi: 'Ba thôi! Tháng trước mình về nhà mừng sinh nhật mẹ.' },
          { who: 'Nora', voice: 'uk-nu', text: 'How nice. And you, Quân? Where is your photo?', vi: 'Hay quá. Còn Quân? Ảnh của bạn đâu?' },
          { who: 'Quân', voice: 'us-nam', text: 'Um, I forgot to bring one. Sorry!', vi: 'Ờ, mình quên mang rồi. Xin lỗi nhé!' },
          { who: 'Nora', voice: 'uk-nu', text: 'No problem. Just tell us about a place.', vi: 'Không sao. Bạn cứ kể về một nơi đi.' },
          { who: 'Quân', voice: 'us-nam', text: "OK. There's a small football field near my shop. I play there after work.", vi: 'Ừ. Có một sân bóng nhỏ gần tiệm của mình. Sau giờ làm mình đá bóng ở đó.' },
          { who: 'Quân', voice: 'us-nam', text: "It's not very pretty, but I'm always happy there.", vi: 'Chỗ đó không đẹp lắm, nhưng ở đó lúc nào mình cũng vui.' },
          { who: 'Nora', voice: 'uk-nu', text: 'I love that. Good answer!', vi: 'Thích thế. Trả lời hay lắm!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd5-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Ảnh của Vy chụp gì?', options: ['Quán mì', 'Chợ nổi', 'Hiệu sách', 'Nhà ở quê'], correct: 3, why: '"This is **my home in Ca Mau**."' },
          { q: 'Vy về quê mất bao lâu?', options: ['Ba tiếng', 'Mười ba tiếng', 'Ba mươi phút', 'Ba mươi tiếng'], correct: 0, why: '"It takes me **three hours** by bus." Quân hỏi lại cho chắc, và cũng để đùa.' },
          { q: 'Tháng trước Vy về nhà vì việc gì?', options: ['Quay video', 'Đi chữa máy', 'Sinh nhật mẹ', 'Đi chợ nổi'], correct: 2, why: '"for my **mother\'s birthday**".' },
          { q: 'Quân bị sao?', options: ['Đến muộn', 'Quên mang ảnh', 'Đi nhầm quán', 'Làm mất điện thoại'], correct: 1, why: '"I **forgot to bring one**." one = một tấm ảnh.' },
          { q: 'Quân thích nơi nào?', options: ['Một sân bóng nhỏ', 'Một quán cà phê đẹp', 'Tiệm của anh', 'Nhà bạn anh'], correct: 0, why: '"There\'s **a small football field** near my shop." field = sân. Người Anh gọi là **pitch**.' },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd5-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Bao lâu, bằng gì', spell: 'It takes me three hours by bus.', answer: 'It takes me three hours by bus.', alt: ['It takes me 3 hours by bus.'] },
          { label: 'Tháng trước', spell: 'I went home last month.', answer: 'I went home last month.' },
          { label: 'Quên', spell: 'I forgot to bring one.', answer: 'I forgot to bring one.' },
          { label: 'Sau giờ làm', spell: 'I play there after work.', answer: 'I play there after work.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — ÔN & GHÉP ═══════════ */
  {
    id: 'bcd5-noi-theo',
    kind: 'conversation',
    title: 'Ôn & ghép: bốn ngày thành một bài nói',
    goal: 'Nhìn tình huống nói ngay được câu, rồi thêm vài cụm nối để bài nói liền mạch.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Che cột tiếng Anh, nhìn tình huống và nói. Câu nào phải nghĩ quá ba giây thì đánh dấu lại.', 'Chỉ học thêm **sáu cụm nối**. Chúng giúp bài nói có mở, có kết.'] },
      { t: 'h', text: '1. Mười hai tình huống' },
      {
        t: 'table',
        head: ['Bạn muốn', 'Câu nói', 'Ngày'],
        rows: [
          ['Nói quê và nơi đang sống', "I'm from …, but I live in … now.", '1'],
          ['Nói chuyển tới từ khi nào', 'I moved here two years ago.', '1'],
          ['Nói lý do', "That's why I'm here.", '1'],
          ['Nói đi làm mất bao lâu', 'It takes me about twenty minutes.', '2'],
          ['Nói đi bằng gì', 'I go to work by motorbike.', '2'],
          ['Nói việc sau giờ làm', 'After work, I …', '2'],
          ['Hỏi lại nơi gặp', "Sorry, we're meeting where?", '3'],
          ['Phân vân hai từ', 'Did you say … or …?', '3'],
          ['Gom lại thông tin', "So that's … Is that right?", '3'],
          ['Mở một câu chuyện', 'On Sunday, I went to … with …', '4'],
          ['Kể chuyện xui', 'I forgot to …', '4'],
          ['Đáp lời người kể', 'That sounds nice.', '4'],
        ],
      },
      { t: 'h', text: '2. Sáu cụm nối cho bài nói' },
      {
        t: 'vocab',
        items: [
          { w: 'on a normal day', pos: 'cụm', ipa: '/ɑːn ə ˌnɔːrml ˈdeɪ/', vi: 'ngày thường', ex: 'On a normal day, I get up at six.', exVi: 'Ngày thường mình dậy lúc sáu giờ.' },
          { w: 'about once a month', pos: 'cụm', ipa: '/əˌbaʊt ˌwʌns ə ˈmʌnθ/', vi: 'khoảng mỗi tháng một lần', ex: 'I go home about once a month.', exVi: 'Mình về quê khoảng mỗi tháng một lần.', more: 'Hai lần: **twice a month**. Ba lần: **three times a month**.' },
          { w: 'Just tell us about …', pos: 'mẫu', ipa: '/ˌdʒʌst ˈtel əs əˌbaʊt/', vi: 'Cứ kể cho bọn mình nghe về…', ex: 'Just tell us about your week.', exVi: 'Cứ kể cho bọn mình nghe về tuần của bạn.' },
          { w: "That's about it.", pos: 'câu', ipa: '/ˌðæts əˌbaʊt ˈɪt/', vi: 'Đại khái là vậy.', ex: "I work, I cook, I sleep. That's about it.", exVi: 'Mình đi làm, nấu ăn, đi ngủ. Đại khái là vậy.', more: 'Câu báo "mình nói xong rồi", đỡ phải im lặng ngượng.' },
          { w: 'Thanks for watching.', pos: 'câu', ipa: '/ˌθæŋks fər ˈwɑːtʃɪŋ/', vi: 'Cảm ơn mọi người đã xem.', ex: 'Thanks for watching. See you next time!', exVi: 'Cảm ơn mọi người đã xem. Hẹn gặp lần sau!', more: 'Thanks for + V-ing. Nói với người nghe thì đổi thành **Thanks for listening.**' },
          { w: 'See you next time!', pos: 'câu', ipa: '/ˌsiː jə ˌnekst ˈtaɪm/', vi: 'Hẹn gặp lại lần sau!', ex: "That's all for today. See you next time!", exVi: 'Hôm nay tới đây thôi. Hẹn gặp lại lần sau!' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd5-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Ôn bốn trọng tâm: âm cuối, từ nhỏ đọc nhẹ, từ để hỏi, đuôi -ed.',
        items: [
          { text: 'I live in a small town.', ipa: 'aɪ lɪv ɪn ə smɔːl taʊn', vi: 'live có /v/ cuối, nối sang in; town có /n/ cuối' },
          { text: 'It takes me three hours by bus.', ipa: 'ɪt teɪks mi θriː aʊərz baɪ bʌs', vi: 'hours: chữ h câm, có /z/ cuối' },
          { text: 'I moved here last year.', ipa: 'aɪ muːvd hɪr læst jɪr', vi: 'moved có /vd/ cuối' },
          { text: 'I forgot to bring one.', ipa: 'aɪ fərɡɑːt tə brɪŋ wʌn', vi: 'forgot to: chỉ bật một âm /t/' },
          { text: "That's about it.", ipa: 'ðæts əbaʊt ɪt', vi: 'about‿it nối liền' },
          { text: 'Thanks for watching.', ipa: 'θæŋks fər wɑːtʃɪŋ', vi: 'thanks bắt đầu bằng /θ/, kết thúc bằng /ks/' },
        ],
      },
      { t: 'h', text: '3. Ghép cho liền' },
      {
        t: 'build',
        id: 'bcd5-xep-cau',
        title: 'Xếp câu rồi nói to (4 câu)',
        items: [
          { vi: 'Ngày thường, mình đi bộ đi làm.', chips: ['On a', 'normal day,', 'I walk', 'to work.', 'by work.'], answer: ['On a', 'normal day,', 'I walk', 'to work.'] },
          { vi: 'Mình mất khoảng mười lăm phút.', chips: ['It', 'takes', 'me', 'about', 'fifteen', 'minutes.', 'I'], answer: ['It', 'takes', 'me', 'about', 'fifteen', 'minutes.'] },
          { vi: 'Tháng trước, mình về quê với em gái.', chips: ['Last month,', 'I went', 'home', 'with', 'my sister.', 'to'], answer: ['Last month,', 'I went', 'home', 'with', 'my sister.'] },
          { vi: 'Mình quên sạc điện thoại nên không có ảnh.', chips: ['I forgot', 'to charge', 'my phone,', 'so', 'I had', 'no photos.', 'because'], answer: ['I forgot', 'to charge', 'my phone,', 'so', 'I had', 'no photos.'] },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd5-noi-cau',
        title: 'Nói rồi gõ (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Mình về quê khoảng mỗi tháng một lần.', hint: 'once', answers: ['I go home about once a month.', 'I go back home about once a month.', 'I go home once a month.', 'I visit my hometown about once a month.', 'I go back to my hometown about once a month.', 'I go to my hometown about once a month.', 'About once a month, I go home.', 'I go home around once a month.'] },
          { q: 'Sau giờ làm, mình nấu ăn hoặc gặp bạn bè.', hint: 'or', answers: ['After work, I cook or meet my friends.', 'After work, I cook or meet friends.', 'After work, I cook or see my friends.', 'After work, I cook or see friends.', 'I cook or meet my friends after work.', 'I cook or meet friends after work.', 'After work, I cook or I meet my friends.', 'After work, I cook dinner or meet my friends.'] },
          { q: 'Mình chuyển tới đây năm ngoái.', hint: 'last year', answers: ['I moved here last year.', 'Last year, I moved here.', 'I came here last year.'] },
          { q: 'Đại khái là vậy.', hint: 'about', answers: ["That's about it.", "That's it.", "That's all.", "That's pretty much it."] },
          { q: 'Cảm ơn mọi người đã xem.', hint: 'watch', answers: ['Thanks for watching.', 'Thank you for watching.', 'Thanks for watching, everyone.', 'Thank you for watching, everyone.', 'Thanks everyone for watching.', 'Thank you all for watching.', 'Thank you, everyone, for watching.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — BÀI NÓI 1 PHÚT ═══════════ */
  {
    id: 'bcd5-tu-noi',
    kind: 'speaking',
    title: 'Bài nói 1 phút: mình và tuần của mình',
    goal: 'Đáp 5 câu bất ngờ lẫn lộn bốn ngày, rồi nói liền 1 phút về mình, chỉ nhìn từ khoá.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Không học thuộc cả bài. Nhớ **bảy từ khoá** và nói theo chúng.', 'Vấp thì dừng một nhịp rồi nói tiếp từ chỗ đó. Đừng quay lại từ đầu.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Lần này đáp mỗi câu **ba ý**: đáp, thêm một câu, hỏi lại.' },
      {
        t: 'listen',
        id: 'bcd5-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Câu có did thì đáp bằng quá khứ. Câu có do thì đáp thói quen.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'Where did you grow up?', vi: 'Bạn lớn lên ở đâu?' },
          { who: '2', voice: 'us-nam', text: 'What do you usually do after dinner?', vi: 'Sau bữa tối bạn thường làm gì?' },
          { who: '3', voice: 'uk-nu', text: 'How often do you see your family?', vi: 'Bao lâu bạn gặp gia đình một lần?' },
          { who: '4', voice: 'us-nam', text: 'Did you do anything fun last week?', vi: 'Tuần trước bạn có làm gì vui không?' },
          { who: '5', voice: 'uk-nu', text: 'Do you ever make videos?', vi: 'Bạn có bao giờ quay video không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd5-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['In a small town near Hue.', 'About twenty years ago.', 'I get up at half past five.'], correct: 0, why: '"grow up" = lớn lên. Hỏi **where** nên đáp một nơi. Đừng nhầm với "get up".' },
          { q: 'Câu hỏi số 2', options: ['I watched a movie.', 'I read or play games.', 'I had rice and soup.'], correct: 1, why: '"usually" hỏi thói quen, nên động từ ở **hiện tại**. "watched" là chuyện đã qua.' },
          { q: 'Câu hỏi số 3', options: ['Three hours by bus.', 'Four people.', 'Twice a month.'], correct: 2, why: '"**How often**" hỏi mấy lần. "Three hours" đáp cho How long.' },
          { q: 'Câu hỏi số 4', options: ['Yes, I play football.', 'Yes, I went to a party.', 'Yes, it is very fun.'], correct: 1, why: '"Did you… last week?" cần một việc **đã làm**: went.' },
          { q: 'Câu hỏi số 5', options: ['Sometimes, with my phone.', 'Yes, I have a new TV.', 'No, I watched it already.'], correct: 0, why: '"Do you **ever** make videos?" = có bao giờ quay không. Đáp bằng mức thường xuyên.' },
        ],
      },
      { t: 'h', text: '2. Bài nói 1 phút' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bảy từ khoá',
        steps: [
          { label: 'Tên, quê', sub: "I'm … I'm from …" },
          { label: 'Nơi ở', sub: 'I moved here …' },
          { label: 'Việc', sub: 'I work / study at …' },
          { label: 'Ngày thường', sub: 'On a normal day, …' },
          { label: 'Sau giờ làm', sub: 'After work, …' },
          { label: 'Chuyện vừa rồi', sub: 'Last Sunday, I …' },
          { label: 'Kết', sub: "That's about it. How about you?" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Bài của Vy (khoảng 1 phút)',
        lines: [
          { who: 'Vy', role: 'a', text: "Hi, I'm Vy. I'm from Ca Mau, but I live in Can Tho now. I moved here two years ago.", vi: 'Chào bạn, mình là Vy. Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ. Mình chuyển tới đây hai năm trước.' },
          { who: 'Vy', role: 'a', text: 'I work at a bookshop near the river. On a normal day, I get up at six and walk to work. It takes me about fifteen minutes.', vi: 'Mình làm ở một hiệu sách gần sông. Ngày thường, mình dậy lúc sáu giờ và đi bộ đi làm. Mình mất khoảng mười lăm phút.' },
          { who: 'Vy', role: 'a', text: 'After work, I cook or meet my friends. On weekends, I make short videos about food.', vi: 'Sau giờ làm, mình nấu ăn hoặc gặp bạn bè. Cuối tuần, mình làm video ngắn về đồ ăn.' },
          { who: 'Vy', role: 'a', text: 'Last Sunday, I went to the floating market with my sister. I forgot to turn on the mic, but it was a great day!', vi: 'Chủ nhật vừa rồi, mình đi chợ nổi với em gái. Mình quên bật micro, nhưng hôm đó rất vui!' },
          { who: 'Vy', role: 'a', text: "I want to speak English in my videos. That's why I'm learning. That's about it. How about you?", vi: 'Mình muốn nói tiếng Anh trong video. Vì thế mình đang học. Đại khái là vậy. Còn bạn thì sao?' },
        ],
      },
      {
        t: 'note',
        title: 'Ba lượt nói',
        items: [
          '**Lượt 1**: nhìn bảy từ khoá, nói thử, không ghi âm. Được bao nhiêu hay bấy nhiêu.',
          '**Lượt 2**: ghi âm. Nghe lại và chọn **một** chỗ muốn sửa, chỉ một thôi.',
          '**Lượt 3**: ghi âm lần nữa. Đạt khi bạn nói được **từ 45 giây trở lên** và người khác hiểu được ý chính.',
        ],
      },
      {
        t: 'speak',
        id: 'bcd5-noi',
        part: '2',
        muc: 'a0',
        questions: ['Talk about yourself and your week for one minute. Say who you are, where you live and what you do. Describe a normal day. Then tell me one thing you did last weekend.'],
      },
      { t: 'h', text: '3. Dùng ngay: một video 20 giây' },
      { t: 'p', text: 'Cùng nội dung đó, đổi câu đầu và câu cuối là thành video.' },
      {
        t: 'examples',
        items: [
          { en: "Hi everyone, I'm Vy. Welcome to my channel.", vi: 'Chào mọi người, mình là Vy. Chào mừng tới kênh của mình.' },
          { en: "Last time, I showed you the floating market. In this video, I'm at my favorite café.", vi: 'Lần trước, mình đã cho các bạn xem chợ nổi. Trong video này, mình đang ở quán cà phê mình thích nhất.' },
          { en: 'Thanks for watching. See you next time!', vi: 'Cảm ơn mọi người đã xem. Hẹn gặp lại lần sau!' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'bcd5-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 1 (Ngày 1–4)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên thì học tiếp.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần nói không có điểm ở đây. Bạn tự kiểm bằng bài nói 1 phút ở Bài 3.',
        ],
      },
      {
        t: 'mcq',
        id: 'bcd5-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 1) Có người hỏi "What do you do?":', options: ["I'm reading a book.", 'I work for a bank.', 'I do it every day.'], correct: 1, why: 'Câu này hỏi nghề.' },
          { q: '(Ngày 1) Bạn sinh ra và vẫn sống ở Huế:', options: ['I was born in Hue, and I still live here.', 'I was born in Hue, but I live here ago.', 'I born in Hue, and I am still live here.'], correct: 0, why: '**was born** = được sinh ra. **still live** = vẫn sống.' },
          { q: '(Ngày 1) "Welcome ___ my channel."', options: ['in', 'at', 'to'], correct: 2, why: 'Welcome **to**.' },
          { q: '(Ngày 2) Hỏi mất bao lâu để tới chỗ làm:', options: ['How long does it take to get to work?', 'How long do you take go to work?', 'How far time is it to go to work?'], correct: 0, why: 'How long **does it take** to…?' },
          { q: '(Ngày 2) Lệnh cho máy để không quên gọi điện:', options: ['Remember me to call Nora.', 'Remind me to call Nora.', 'Remind me calling Nora.'], correct: 1, why: '**Remind me to** + động từ. remember = tự nhớ.' },
          { q: '(Ngày 3) "The meeting is in room ###." Bạn mất số phòng:', options: ['Sorry, what meeting?', 'Sorry, whose room?', 'Sorry, which room?'], correct: 2, why: 'Mất số phòng thì hỏi **which room**.' },
          { q: '(Ngày 3) Máy ghi nhầm "Tuesday". Bạn sửa:', options: ['No, I said Thursday.', 'No, I say Thursday.', 'No, I did said Thursday.'], correct: 0, why: 'say → **said**.' },
          { q: '(Ngày 4) Bạn quay video hôm qua. Bạn mình hỏi có ổn không:', options: ['How did you get there?', 'How does it go there?', 'How did it go?'], correct: 2, why: '**How did it go?** hỏi kết quả.' },
          { q: '(Ngày 4) Cuối tuần chẳng có gì:', options: ["I don't did much.", "I didn't do much.", "I didn't much."], correct: 1, why: "didn't + **do** + much." },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd5-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: '(Ngày 1) We moved here five months ___.', hint: 'cách đây', answers: ['ago'], why: 'five months **ago**' },
          { q: '(Ngày 1) What ___ of videos do you make?', hint: 'loại', answers: ['kind', 'kinds', 'type', 'types', 'sort', 'sorts'], why: 'What **kind** of…?' },
          { q: '(Ngày 2) I go to school ___ bus.', hint: 'giới từ', answers: ['by'], why: '**by** bus' },
          { q: '(Ngày 2) It takes ___ an hour to get to work.', hint: 'anh ấy', answers: ['him'], why: 'Sau takes là **him**, không phải he.' },
          { q: "(Ngày 3) So ___ Friday at nine. Is that right?", hint: 'gom lại', answers: ["that's", 'that is', "it's", 'it is'], why: "So **that's**…" },
          { q: '(Ngày 3) I got the day, but ___ the time.', hint: 'phủ định', answers: ['not'], why: 'but **not** the time' },
          { q: '(Ngày 4) I ___ home and read a book.', hint: 'stay, quá khứ', answers: ['stayed', 'stayed at'], why: 'stay → **stayed**. read ở quá khứ viết vẫn là read, đọc /red/.' },
          { q: '(Ngày 4) How did you ___ there?', hint: 'tới', answers: ['get', 'go', 'travel'], why: 'did + nguyên mẫu: **get**.' },
          { q: '(Ngày 4) She forgot ___ set an alarm.', hint: 'một từ nhỏ', answers: ['to'], why: 'forgot **to**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd5-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 1) Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ. (gõ không dấu)', hint: 'Ca Mau, Can Tho', answers: ["I'm from Ca Mau, but I live in Can Tho now.", "I'm from Ca Mau, but now I live in Can Tho.", "I'm from Ca Mau, but I now live in Can Tho.", 'I come from Ca Mau, but I live in Can Tho now.', 'I come from Ca Mau, but now I live in Can Tho.', "I'm from Ca Mau, but I'm living in Can Tho now.", "I'm from Ca Mau, but now I'm living in Can Tho."] },
          { q: '(Ngày 1) Mình làm ở một khách sạn gần sông.', hint: 'hotel, river', answers: ['I work at a hotel near the river.', 'I work in a hotel near the river.', 'I work for a hotel near the river.', 'I work at a hotel near a river.', 'I work at a hotel by the river.', 'I work in a hotel near a river.', 'I work in a hotel by the river.'] },
          { q: '(Ngày 2) Mình mất khoảng ba mươi phút.', hint: 'it takes', answers: ['It takes me about thirty minutes.', 'It takes me about 30 minutes.', 'It takes me around thirty minutes.', 'It takes me around 30 minutes.', 'It takes me about half an hour.', 'It takes me around half an hour.', 'It takes about thirty minutes.', 'It takes about 30 minutes.', 'It takes about half an hour.'] },
          { q: '(Ngày 2) Mở lịch.', hint: 'lệnh cho máy', answers: ['Open the calendar.', 'Open my calendar.', 'Open calendar.', 'Open up the calendar.'] },
          { q: '(Ngày 3) Bạn nói mười ba hay ba mươi?', hint: 'say', answers: ['Did you say thirteen or thirty?', 'Did you say 13 or 30?', 'Was that thirteen or thirty?', 'Was that 13 or 30?', 'Is that thirteen or thirty?'] },
          { q: '(Ngày 4) Chủ nhật, mình đi chợ với mẹ.', hint: 'quá khứ', answers: ['On Sunday, I went to the market with my mom.', 'On Sunday, I went to the market with my mother.', 'On Sunday, I went to the market with my mum.', 'I went to the market with my mom on Sunday.', 'I went to the market with my mother on Sunday.', 'I went to the market with my mum on Sunday.', 'Last Sunday, I went to the market with my mom.', 'Last Sunday, I went to the market with my mother.', 'Last Sunday, I went to the market with my mum.', 'On Sunday, I went to the market with mom.', 'On Sunday, I went to the market with mum.'] },
          { q: '(Ngày 4) Trời mưa cả ngày.', hint: 'quá khứ, all day', answers: ['It rained all day.', 'It was raining all day.', 'It was rainy all day.', 'It rained the whole day.', 'It rained all day long.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd5-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 1', spell: 'I work at a small hotel.', answer: 'I work at a small hotel.' },
          { label: 'Ngày 2', spell: 'How long does it take by bus?', answer: 'How long does it take by bus?' },
          { label: 'Ngày 3', spell: 'Did you say Tuesday or Thursday?', answer: 'Did you say Tuesday or Thursday?' },
          { label: 'Ngày 4', spell: 'We stayed home and watched a movie.', answer: 'We stayed home and watched a movie.' },
          { label: 'Ngày 4', spell: 'I forgot to charge my phone.', answer: 'I forgot to charge my phone.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 1',
        items: [
          'Bạn đã nói được một phút về mình. Mỗi ngày nói lại một lần và thay chuyện mới của hôm đó thì bài sẽ trôi dần.',
          '**Ngày 6** sang chặng 2: nói **dự định**, việc nào đã chắc, việc nào chưa. Muốn thêm câu ngắn để luyện miệng thì mở **1000 câu nền**.',
        ],
      },
    ],
  },
];
