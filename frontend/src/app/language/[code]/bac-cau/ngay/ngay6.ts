/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 6: nói dự định, chỗ nào chắc, chỗ nào chưa.
 * A0 Ngày 17 đã dạy be going to; ngày này thêm hiện tại tiếp diễn cho việc đã hẹn và might cho việc chưa chắc.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd6-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_6: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd6-nghe',
    kind: 'listening',
    title: 'Nghe: cuối tuần này bạn làm gì?',
    goal: 'Nghe hai người bàn chuyện cuối tuần, phân biệt được việc đã hẹn, việc định làm và việc chưa chắc.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói lại bài **1 phút** của Ngày 5, thay một chuyện mới của tuần này.',
          'Bạn đã biết "I\'m going to…" từ khoá Nền tảng. Hôm nay bạn nói rõ thêm: việc nào **đã hẹn**, việc nào **chưa chắc**, và **vì sao**.',
          'Cuối buổi bạn nói được câu mở bài hướng dẫn: **"Today, I\'m going to show you how to…"**',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['spiral-calendar', 'hot-beverage', 'video-camera', 'cloud-with-rain'],
        caption: 'Chiều thứ Sáu. **Quân** ghé hiệu sách trước giờ đóng cửa. **Vy** đang xếp lịch cho cuối tuần.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, nghe xem ai bận, ai rảnh. **Lượt 2**: **1×**, chia việc của Vy thành hai nhóm: chắc và chưa chắc. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd6-nghe-canh',
        title: 'Weekend plans',
        note: 'Nghe xem Vy hẹn ai, quay gì, và Quân có đi cùng được không.',
        lines: [
          { who: 'Quân', voice: 'us-nam', text: 'So, what are you doing this weekend?', vi: 'Này, cuối tuần này bạn làm gì?' },
          { who: 'Vy', voice: 'us-nu', text: "I'm meeting Nora tomorrow at ten. She wants to see the old market.", vi: 'Mai mười giờ mình gặp Nora. Cô ấy muốn xem khu chợ cũ.' },
          { who: 'Quân', voice: 'us-nam', text: 'Nice. And on Sunday?', vi: 'Hay đấy. Còn Chủ nhật?' },
          { who: 'Vy', voice: 'us-nu', text: "I'm going to make a new video. I want to show people how to make iced coffee.", vi: 'Mình định quay một video mới. Mình muốn chỉ mọi người cách pha cà phê đá.' },
          { who: 'Quân', voice: 'us-nam', text: 'Good idea! Where are you going to film it?', vi: 'Ý hay đấy! Bạn định quay ở đâu?' },
          { who: 'Vy', voice: 'us-nu', text: "I'm not sure yet. I might do it by the river, if it doesn't rain.", vi: 'Mình chưa chắc. Có thể mình quay ở bờ sông, nếu trời không mưa.' },
          { who: 'Quân', voice: 'us-nam', text: 'And if it rains?', vi: 'Còn nếu mưa?' },
          { who: 'Vy', voice: 'us-nu', text: "Then I'll film it in my kitchen. It's small, but it's dry! What about you?", vi: 'Thì mình quay trong bếp. Bếp nhỏ, nhưng khô ráo! Còn bạn?' },
          { who: 'Quân', voice: 'us-nam', text: "I'm working late tonight, so tomorrow I'm just going to get some rest.", vi: 'Tối nay mình làm muộn, nên mai mình chỉ định nghỉ ngơi thôi.' },
          { who: 'Vy', voice: 'us-nu', text: 'Do you want to help me on Sunday? You can drink the coffee.', vi: 'Chủ nhật bạn muốn phụ mình không? Bạn được uống cà phê đấy.' },
          { who: 'Quân', voice: 'us-nam', text: "Free coffee? I'll be there. I can't wait!", vi: 'Cà phê miễn phí á? Mình sẽ tới. Mong quá!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd6-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Việc nào Vy đã hẹn xong giờ?', options: ['Quay video ở bờ sông', 'Nấu ăn với Quân', 'Đi làm vào Chủ nhật', 'Gặp Nora'], correct: 3, why: '"**I\'m meeting** Nora tomorrow **at ten**." Có người, có giờ, nên Vy nói bằng am + V-ing.' },
          { q: 'Video mới chỉ cách làm gì?', options: ['Nấu mì', 'Pha cà phê đá', 'Quay phim bằng điện thoại', 'Đi chợ cũ'], correct: 1, why: '"I want to show people **how to make iced coffee**."' },
          { q: 'Nếu mưa thì Vy quay ở đâu?', options: ['Trong bếp', 'Ở hiệu sách', 'Ở chợ cũ', 'Vy không quay nữa'], correct: 0, why: '"Then I\'ll film it **in my kitchen**."' },
          { q: 'Tối nay Quân làm gì?', options: ['Đá bóng', 'Đi chợ', 'Làm muộn', 'Uống cà phê'], correct: 2, why: '"I\'m **working late** tonight."' },
          { q: 'Vì sao Quân nói "I can\'t wait!"?', options: ['Vì anh rất mong tới lúc đó', 'Vì anh không đợi được Vy', 'Vì anh phải đi ngay', 'Vì anh bị muộn giờ'], correct: 0, why: '"I can\'t wait!" nghe như "không đợi được", nhưng nghĩa là **mong quá**. Đây là lời vui.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ["I'm **going to** make", '/ˈɡoʊɪŋ tə/, nói nhanh /ˈɡʌnə/', 'Trong lời nói thân mật, going to + động từ hay rút thành "gonna". Nghe hiểu là đủ, chưa cần nói theo.'],
          ['What **are you** doing', '/ər jə/', 'Hai từ nhỏ đọc rất nhẹ, nghe lướt qua.'],
          ['I **might** do it', '/ˈmaɪt ˌduː/', 'Âm /t/ cuối thường chỉ chặn hơi, nên dễ nghe nhầm thành "my".'],
          ["I **can't** wait", '/ˌkænt ˈweɪt/', "can't giữ nguyên âm /æ/ rõ. Từ can không nhấn thì chỉ còn /kən/."],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd6-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Hỏi cuối tuần', spell: 'What are you doing this weekend?', answer: 'What are you doing this weekend?' },
          { label: 'Đã hẹn', spell: "I'm meeting Nora at ten.", answer: "I'm meeting Nora at ten.", alt: ['I am meeting Nora at ten.', "I'm meeting Nora at 10."] },
          { label: 'Chưa chắc', spell: "I'm not sure yet.", answer: "I'm not sure yet.", alt: ['I am not sure yet.'] },
          { label: 'Điều kiện', spell: "I might go if it doesn't rain.", answer: "I might go if it doesn't rain.", alt: ['I might go if it does not rain.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd6-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: chắc, định, có thể',
    goal: 'Nói trôi 12 cụm câu về dự định, chọn đúng mức chắc chắn cho kế hoạch của bạn.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mỗi cụm: nghe, nói đè theo, nói một mình. Ba lần.', 'Khi thay từ, lấy **lịch thật của bạn** trong tuần này.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'What are you doing this weekend?', pos: 'câu', ipa: '/ˌwʌt ər jə ˈduːɪŋ ðɪs ˌwiːkend/', vi: 'Cuối tuần này bạn làm gì?', ex: 'Hey, what are you doing this weekend?', exVi: 'Này, cuối tuần này bạn làm gì?', more: 'Dùng thì đang diễn ra nhưng hỏi chuyện **sắp tới**.' },
          { w: "I'm meeting Nora at ten.", pos: 'câu', ipa: '/aɪm ˌmiːtɪŋ ˈnɔːrə ət ˈten/', vi: 'Mười giờ mình gặp Nora.', ex: "I'm meeting Nora at ten tomorrow.", exVi: 'Mai mười giờ mình gặp Nora.', more: 'Đã có người, có giờ thì hay nói **am/is/are + V-ing**.' },
          { w: "I'm not sure yet.", pos: 'câu', ipa: '/aɪm ˌnɑːt ˈʃʊr ˌjet/', vi: 'Mình chưa chắc.', ex: "Are you coming on Sunday? I'm not sure yet.", exVi: 'Chủ nhật bạn có tới không? Mình chưa chắc.', more: '**sure** có người Mỹ đọc /ʃɝː/. Cả hai đều dùng.' },
          { w: 'I might …', pos: 'mẫu', ipa: '/aɪ ˈmaɪt/', vi: 'Có thể mình sẽ…', ex: 'I might stay home on Sunday.', exVi: 'Chủ nhật có thể mình ở nhà.', more: 'might + động từ nguyên mẫu, không có to. Nghĩa là khoảng năm ăn năm thua.' },
          { w: "if it doesn't rain", pos: 'cụm', ipa: '/ɪf ɪt ˌdʌznt ˈreɪn/', vi: 'nếu trời không mưa', ex: "We're going to the beach if it doesn't rain.", exVi: 'Bọn mình đi biển nếu trời không mưa.', more: 'Sau **if** nói chuyện sắp tới thường vẫn dùng hiện tại: doesn\'t, không dùng won\'t.' },
          { w: 'work late', pos: 'cụm', ipa: '/ˌwɝːk ˈleɪt/', vi: 'làm việc muộn', ex: "I'm working late tonight.", exVi: 'Tối nay mình làm muộn.', more: 'Đừng nhầm với **I\'m late for work** = mình đi làm muộn.' },
          { w: 'get some rest', pos: 'cụm', ipa: '/ˌɡet səm ˈrest/', vi: 'nghỉ ngơi một chút', ex: 'You look tired. Get some rest!', exVi: 'Trông bạn mệt đấy. Nghỉ ngơi chút đi!' },
          { w: "I can't wait!", pos: 'câu', ipa: '/aɪ ˌkænt ˈweɪt/', vi: 'Mong quá!', ex: "We're going to Da Lat on Friday. I can't wait!", exVi: 'Thứ Sáu bọn mình đi Đà Lạt. Mong quá!' },
          { w: 'how to …', pos: 'mẫu', ipa: '/ˈhaʊ tə/', vi: 'cách làm gì đó', ex: "Do you know how to make iced coffee?", exVi: 'Bạn biết cách pha cà phê đá không?', more: 'how to + động từ nguyên mẫu.' },
          { w: "Today, I'm going to show you how to …", pos: 'mẫu', ipa: '/təˈdeɪ aɪm ˌɡoʊɪŋ tə ˈʃoʊ ju ˌhaʊ tə/', vi: 'Hôm nay, mình sẽ chỉ các bạn cách…', ex: "Today, I'm going to show you how to make iced coffee.", exVi: 'Hôm nay, mình sẽ chỉ các bạn cách pha cà phê đá.', more: 'Câu mở đầu cho video hướng dẫn, bài dạy, buổi trình bày.' },
          { w: 'step by step', pos: 'cụm', ipa: '/ˌstep baɪ ˈstep/', vi: 'từng bước một', ex: "Let's do it step by step.", exVi: 'Mình cùng làm từng bước nhé.' },
          { w: 'All you need is …', pos: 'mẫu', ipa: '/ˌɔːl jə ˈniːd ɪz/', vi: 'Bạn chỉ cần…', ex: 'All you need is a phone. Let\'s get started.', exVi: 'Bạn chỉ cần một cái điện thoại. Mình bắt đầu nhé.', more: 'Nói đồ cần chuẩn bị xong thì vào việc bằng **Let\'s get started.** = Mình bắt đầu nhé.' },
        ],
      },
      { t: 'h', text: '2. Ba mức chắc chắn' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "I'm + V-ing + thời gian. (đã hẹn, đã xếp lịch)",
            vi: 'Có người, có giờ, có vé. Nhớ nói thời gian, nếu không người nghe tưởng bạn đang làm ngay lúc này.',
            examples: [
              { en: "I'm having lunch with my boss on Monday.", vi: 'Thứ Hai mình ăn trưa với sếp.' },
              { en: "We're flying to Hue on Friday.", vi: 'Thứ Sáu bọn mình bay ra Huế.' },
              { en: "She's starting a new job next week.", vi: 'Tuần sau cô ấy bắt đầu việc mới.' },
            ],
          },
          {
            formula: "I'm going to + động từ. (đã định trong đầu)",
            vi: 'Mình quyết rồi, chưa chắc đã có lịch.',
            examples: [
              { en: "I'm going to learn how to edit videos.", vi: 'Mình định học cách dựng video.' },
              { en: "I'm not going to work this Sunday.", vi: 'Chủ nhật này mình không định làm việc.' },
              { en: 'Are you going to film it today?', vi: 'Hôm nay bạn định quay nó à?' },
            ],
          },
          {
            formula: 'I might + động từ. (có thể, chưa chắc)',
            vi: 'Hay đi kèm "I\'m not sure yet".',
            examples: [
              { en: 'I might buy a new phone.', vi: 'Có thể mình mua điện thoại mới.' },
              { en: 'He might be late.', vi: 'Có thể anh ấy tới muộn.' },
              { en: 'I might not have time.', vi: 'Có thể mình không có thời gian.' },
            ],
          },
        ],
      },
      { t: 'p', text: 'Ranh giới giữa hai mức đầu không cứng. "I\'m going to meet Nora at ten" cũng đúng. Điều cần nhớ là **đừng nói chắc khi bạn chưa chắc**: người ta sẽ xếp lịch theo lời bạn.' },
      {
        t: 'phatam',
        id: 'bcd6-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: đuôi **-ing** /ɪŋ/, và phân biệt **can** nhẹ với **can\'t** rõ.',
        items: [
          { text: "I'm meeting Nora at ten.", ipa: 'aɪm miːtɪŋ nɔːrə ət ten', vi: 'meeting kết thúc bằng /ŋ/, không bật g' },
          { text: 'What are you doing this weekend?', ipa: 'wʌt ər jə duːɪŋ ðɪs wiːkend', vi: 'weekend nhấn đầu, có /nd/ cuối' },
          { text: "I can't wait!", ipa: 'aɪ kænt weɪt', vi: "can't: /æ/ mở rộng miệng" },
          { text: 'I might stay home.', ipa: 'aɪ maɪt steɪ hoʊm', vi: 'might chặn hơi ở /t/ rồi sang stay' },
          { text: "Let's get started.", ipa: 'lets ɡet stɑːrtɪd', vi: "Let's có /ts/; started hai âm tiết" },
          { text: "I'm going to show you how.", ipa: 'aɪm ɡoʊɪŋ tə ʃoʊ ju haʊ', vi: 'to đọc nhẹ /tə/; show bắt đầu bằng /ʃ/' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd6-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I'm + V-ing (đã hẹn) · I'm going to + V (đã định) · I might + V (chưa chắc)",
        items: [
          { q: 'Thứ Hai mình gặp sếp. (đã hẹn)', hint: 'meet, boss', answers: ["I'm meeting my boss on Monday.", "On Monday, I'm meeting my boss.", "I'm going to meet my boss on Monday.", "On Monday, I'm going to meet my boss.", "I'm seeing my boss on Monday.", "I'm meeting with my boss on Monday."], why: 'Đã hẹn thì **I\'m meeting** là tự nhiên nhất; going to cũng đúng.' },
          { q: 'Có thể mình ở nhà. (chưa chắc)', hint: 'might, stay', answers: ['I might stay home.', 'I might stay at home.', 'I may stay home.', 'I may stay at home.', "Maybe I'll stay home.", "Maybe I'll stay at home.", 'Maybe I will stay home.', 'I might be at home.'], why: 'might + **stay**, không có to.' },
          { q: 'Mình định học nấu ăn.', hint: 'going to, learn', answers: ["I'm going to learn to cook.", "I'm going to learn how to cook.", "I'm going to learn cooking.", "I'm planning to learn to cook.", "I'm planning to learn how to cook."], why: 'learn **to** cook hoặc learn **how to** cook.' },
          { q: 'Bọn mình đi biển nếu trời không mưa.', hint: 'beach, if', answers: ["We're going to the beach if it doesn't rain.", "If it doesn't rain, we're going to the beach.", "We're going to go to the beach if it doesn't rain.", "If it doesn't rain, we're going to go to the beach.", "We'll go to the beach if it doesn't rain.", "If it doesn't rain, we'll go to the beach."], why: "Sau if: **it doesn't rain**." },
          { q: 'Bạn biết cách dùng cái này không?', hint: 'how to, use', answers: ['Do you know how to use this?', 'Do you know how to use it?', 'Do you know how to use this one?', 'Do you know how to use this thing?', 'Can you use this?'], why: 'know **how to** + động từ.' },
          { q: 'Hôm nay, mình sẽ chỉ các bạn cách pha trà.', hint: 'show, how to, make', answers: ["Today, I'm going to show you how to make tea.", "I'm going to show you how to make tea today.", "Today, I'll show you how to make tea.", "Today I will show you how to make some tea.", "Today, I'm going to show you how I make tea.", "Today, I'm going to teach you how to make tea."], why: 'show you **how to** + động từ.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I will meeting Nora.~~ → **I\'m meeting Nora** hoặc **I\'m going to meet Nora.** Không trộn hai mẫu.',
          '~~I might to go.~~ → **I might go.**',
          '~~If it won\'t rain, we go.~~ → **If it doesn\'t rain, we\'ll go.**',
          '~~I\'ll show you how make coffee.~~ → **I\'ll show you how to make coffee.**',
          '"I will…" không sai, nhưng dùng cho mọi kế hoạch thì nghe như vừa mới quyết. Việc đã định sẵn nên nói **I\'m going to…**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd6-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & kế hoạch cuối tuần',
    goal: 'Đáp ngay 5 câu hỏi về dự định, nói kế hoạch 45 giây có lý do, và mở đầu một video hướng dẫn.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chưa có kế hoạch thì đáp: **"I\'m not sure yet. I might…"**', 'Nói xong kế hoạch, thêm **because…** hoặc **so…** để người nghe hiểu vì sao.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, bấm dừng, đáp to, rồi phát lại để nghe câu sau.' },
      {
        t: 'listen',
        id: 'bcd6-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Đáp bằng chuyện thật. Mỗi câu hai ý.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'What are you doing tonight?', vi: 'Tối nay bạn làm gì?' },
          { who: '2', voice: 'us-nam', text: 'Are you going to study tomorrow?', vi: 'Mai bạn có định học không?' },
          { who: '3', voice: 'uk-nu', text: 'Who are you seeing this weekend?', vi: 'Cuối tuần này bạn gặp ai?' },
          { who: '4', voice: 'us-nam', text: 'What do you want to learn next?', vi: 'Tiếp theo bạn muốn học gì?' },
          { who: '5', voice: 'uk-nu', text: 'What are you going to do if it rains on Sunday?', vi: 'Nếu Chủ nhật mưa thì bạn định làm gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd6-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ["I'm sitting on a chair.", 'I went out with friends.', "I'm having dinner with Lan."], correct: 2, why: 'Có **tonight** nên câu hỏi về lát nữa, không hỏi ngay lúc này.' },
          { q: 'Câu hỏi số 2', options: ['Yes, for about an hour.', 'Yes, I studied a lot.', 'Yes, I was a student.'], correct: 0, why: 'Hỏi về **mai**. Hai câu kia nói chuyện đã qua.' },
          { q: 'Câu hỏi số 3', options: ['A film at the cinema.', 'My uncle and aunt.', 'On Saturday morning.'], correct: 1, why: '"**Who** are you seeing?" hỏi gặp ai. seeing ở đây = gặp.' },
          { q: 'Câu hỏi số 4', options: ['Next week, I think.', 'How to edit videos.', 'At the library.'], correct: 1, why: '"learn **what**" thì đáp một kỹ năng: how to edit videos.' },
          { q: 'Câu hỏi số 5', options: ["I'll stay in and read.", 'It rains a lot here.', "It's sunny on Sunday."], correct: 0, why: 'Hỏi **sẽ làm gì nếu mưa**. stay in = ở trong nhà.' },
        ],
      },
      { t: 'h', text: '2. Kế hoạch cuối tuần, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn chặng',
        steps: [
          { label: 'Việc đã hẹn', sub: "On Saturday, I'm meeting …" },
          { label: 'Việc định làm', sub: "On Sunday, I'm going to …" },
          { label: 'Vì sao', sub: 'because … / I want to …' },
          { label: 'Chưa chắc', sub: "I might …, if it doesn't rain." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy nói',
        lines: [
          { who: 'Vy', role: 'a', text: "On Saturday, I'm meeting Nora at ten. I'm going to show her the old market.", vi: 'Thứ Bảy, mười giờ mình gặp Nora. Mình định dẫn cô ấy đi xem khu chợ cũ.' },
          { who: 'Vy', role: 'a', text: "On Sunday, I'm going to make a video, because I have some free time.", vi: 'Chủ nhật mình định quay một video, vì mình có chút thời gian rảnh.' },
          { who: 'Vy', role: 'a', text: "It's about how to make iced coffee. Quân is coming to help me.", vi: 'Video về cách pha cà phê đá. Quân sẽ tới phụ mình.' },
          { who: 'Vy', role: 'a', text: "I might film it by the river if it doesn't rain. I can't wait!", vi: 'Có thể mình quay ở bờ sông nếu trời không mưa. Mong quá!' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd6-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'What are you doing this weekend? Tell me what is sure and what is not sure yet.',
          'What are you going to do at work or school next week, and why?',
          'What do you want to learn this year?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: mở đầu một video hướng dẫn' },
      { t: 'p', text: 'Chọn một việc bạn làm giỏi, thay vào chỗ "make iced coffee". Nói ba câu này trước máy quay.' },
      {
        t: 'examples',
        items: [
          { en: "Today, I'm going to show you how to make iced coffee.", vi: 'Hôm nay, mình sẽ chỉ các bạn cách pha cà phê đá.' },
          { en: "It's easy, and we're going to do it step by step.", vi: 'Dễ thôi, và mình sẽ làm từng bước một.' },
          { en: "Let's get started.", vi: 'Mình bắt đầu nhé.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd6-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 6',
    goal: 'Làm 21 câu ngắn, có ôn vài câu của chặng 1.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd6-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn đã đặt vé, thứ Sáu bay:', options: ['I might flying on Friday.', "I'm flying on Friday.", 'I flying on Friday.'], correct: 1, why: 'Đã xếp lịch: **I\'m flying**.' },
          { q: 'Bạn chưa chắc có đi hay không:', options: ['I might go.', 'I might to go.', "I'm might go."], correct: 0, why: 'might + nguyên mẫu.' },
          { q: '"I can\'t wait for Friday!" nghĩa là gì?', options: ['Mình không đợi được tới thứ Sáu', 'Mình bận vào thứ Sáu', 'Mình rất mong tới thứ Sáu'], correct: 2, why: 'Lời nói vui, nghĩa là rất mong.' },
          { q: 'Mở đầu một bài hướng dẫn:', options: ["Today, I'm going to show you how to cook rice.", "Today, I'm going to show you how cook rice.", 'Today, I going to show how to you cook rice.'], correct: 0, why: 'show you **how to** + động từ.' },
          { q: '(Ôn Ngày 4) Hỏi buổi quay có ổn không:', options: ['How was it go?', 'How did it went?', 'How did it go?'], correct: 2, why: 'did + **go**.' },
          { q: '(Ôn Ngày 3) Bạn nghe hụt giờ gặp:', options: ["Sorry, we're meeting when?", "Sorry, we're meeting who?", "Sorry, we're meeting where?"], correct: 0, why: 'Mất giờ thì hỏi **when**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd6-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "I'm ___ to make a video on Sunday.", hint: 'định', answers: ['going', 'planning'], why: "I'm **going to** + động từ. planning to cũng đúng." },
          { q: "I'm not sure ___.", hint: 'giờ thì chưa', answers: ['yet', 'now', 'right now'], why: 'not … **yet** = giờ thì chưa.' },
          { q: "We're going out if it ___ rain.", hint: 'not', answers: ["doesn't", 'does not'], why: "Sau if: **doesn't**." },
          { q: 'Do you know how ___ use this app?', hint: 'một từ nhỏ', answers: ['to'], why: 'how **to** use' },
          { q: '(Ôn Ngày 2) It ___ me an hour to get home.', hint: 'mất', answers: ['takes', 'took'], why: 'It **takes** me… Kể chuyện đã qua thì took.' },
          { q: '(Ôn Ngày 4) I forgot ___ turn on the mic.', hint: 'một từ nhỏ', answers: ['to'], why: 'forgot **to**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd6-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Cuối tuần này bạn làm gì?', hint: 'doing', answers: ['What are you doing this weekend?', 'What are you going to do this weekend?', 'What are you up to this weekend?', 'What will you do this weekend?'] },
          { q: 'Tối nay mình làm muộn.', hint: 'work late', answers: ["I'm working late tonight.", "Tonight, I'm working late.", "I'm going to work late tonight.", "Tonight, I'm going to work late.", 'I have to work late tonight.', "I'll work late tonight."] },
          { q: 'Mình bắt đầu nhé.', hint: "let's", answers: ["Let's get started.", "Let's start.", "Let's begin.", "Let's start now.", "Let's get started now."] },
          { q: 'Mình chưa chắc.', hint: 'sure', answers: ["I'm not sure yet.", "I'm not sure.", "I'm still not sure.", "I'm not certain yet."] },
          { q: '(Ôn Ngày 5) Cảm ơn mọi người đã xem.', hint: 'watch', answers: ['Thanks for watching.', 'Thank you for watching.', 'Thanks for watching, everyone.', 'Thank you for watching, everyone.', 'Thank you all for watching.', 'Thanks everyone for watching.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd6-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đã định', spell: "I'm going to stay home tomorrow.", answer: "I'm going to stay home tomorrow.", alt: ['I am going to stay home tomorrow.'] },
          { label: 'Chưa chắc', spell: 'We might go to the beach.', answer: 'We might go to the beach.' },
          { label: 'Nghỉ ngơi', spell: 'You need to get some rest.', answer: 'You need to get some rest.' },
          { label: 'Từng bước', spell: "Let's do it step by step.", answer: "Let's do it step by step." },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 7: **hẹn giờ**. Rủ, đề nghị giờ khác khi bận, chốt lại, và báo khi tới muộn. Tối nay nghĩ sẵn một người bạn muốn hẹn tuần này.'] },
    ],
  },
];
