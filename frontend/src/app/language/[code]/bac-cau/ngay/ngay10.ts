/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 10: ôn Ngày 6–9 và bài nói "Kế hoạch một buổi đi chơi hoặc một buổi quay" (60–75 giây).
 * Khuôn ngày ôn: listening · conversation · speaking · review. Mọi id bắt đầu `bcd10-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_10: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd10-nghe',
    kind: 'listening',
    title: 'Nghe: bốn người, một buổi sáng',
    goal: 'Nghe bốn người bàn một chuyến đi ở tốc độ thường, ghi được giờ, chỗ gặp và việc của từng người.',
    minutes: 12,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Hôm nay **không có ngữ pháp mới**. Bạn gom Ngày 6 tới Ngày 9 thành **một bài nói 60 tới 75 giây**: rủ người khác tới một nơi và nói rõ kế hoạch.',
          'Khởi động 1 phút: một việc đã hẹn → một lời nhờ → đường từ nhà bạn tới chợ. Mỗi phần một câu.',
          'Người trình bày kế hoạch tốt trả lời trước bốn câu: **đi đâu, mấy giờ, gặp ở đâu, cần mang gì**.',
        ],
      },
      { t: 'h', text: '1. Nghe ở tốc độ thường trước' },
      {
        t: 'canh',
        anh: ['canoe', 'sunrise', 'video-camera', 'umbrella'],
        caption: 'Góc tiếng Anh vừa xong. **Nora**, **Felix**, **Vy** và **Quân** bàn chuyện đi chợ nổi.',
      },
      { t: 'p', text: 'Kẻ bốn dòng: **giờ gặp, chỗ gặp, ai làm gì, mang gì**. Nghe **1×** trước. Bí thì mới xuống **0.75×**. Mở lời thoại sau cùng.' },
      {
        t: 'listen',
        id: 'bcd10-nghe-canh',
        title: 'A trip to the floating market',
        note: 'Bài này bốn giọng. Nghe tên để biết ai đang được hỏi.',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: 'So, are we all free on Sunday morning?', vi: 'Vậy sáng Chủ nhật tất cả mình đều rảnh chứ?' },
          { who: 'Felix', voice: 'uk-nam', text: "Yes! I'm going home on Tuesday, so Sunday is perfect.", vi: 'Rảnh! Thứ Ba mình về nước rồi, nên Chủ nhật là hợp nhất.' },
          { who: 'Vy', voice: 'us-nu', text: "Great. I'm going to take you to the floating market. How about five in the morning?", vi: 'Tuyệt. Mình định đưa mọi người đi chợ nổi. Năm giờ sáng nhé?' },
          { who: 'Nora', voice: 'uk-nu', text: "Five? Oh, I can't do five. How about six?", vi: 'Năm giờ á? Ôi, năm giờ thì mình chịu. Sáu giờ nhé?' },
          { who: 'Quân', voice: 'us-nam', text: 'The market is busy early. After seven, there are not many boats.', vi: 'Chợ đông vào lúc sớm. Sau bảy giờ thì không còn nhiều thuyền.' },
          { who: 'Vy', voice: 'us-nu', text: "OK, let's say five thirty. Where should we meet?", vi: 'Vậy năm rưỡi nhé. Mình gặp ở đâu nhỉ?' },
          { who: 'Quân', voice: 'us-nam', text: 'In front of the bookshop. Then we can walk along the river to the boats.', vi: 'Trước hiệu sách. Rồi mình đi bộ dọc bờ sông tới chỗ thuyền.' },
          { who: 'Felix', voice: 'uk-nam', text: 'Is it far?', vi: 'Có xa không?' },
          { who: 'Quân', voice: 'us-nam', text: 'No, about five minutes on foot.', vi: 'Không, đi bộ khoảng năm phút.' },
          { who: 'Vy', voice: 'us-nu', text: 'Felix, can you do me a favor? Could you hold the camera on the boat?', vi: 'Felix ơi, giúp mình một việc được không? Lúc ở trên thuyền bạn cầm máy quay giúp mình nhé?' },
          { who: 'Felix', voice: 'uk-nam', text: 'Sure, no problem!', vi: 'Được, không sao!' },
          { who: 'Nora', voice: 'uk-nu', text: 'What if it rains?', vi: 'Nếu trời mưa thì sao?' },
          { who: 'Vy', voice: 'us-nu', text: 'It might rain a little, so bring a raincoat. If it rains a lot, we can have breakfast at my place.', vi: 'Có thể mưa một chút, nên mang áo mưa nhé. Nếu mưa to thì mình ăn sáng ở nhà mình.' },
          { who: 'Nora', voice: 'uk-nu', text: "So that's Sunday, five thirty, in front of the bookshop. I'm going to need a lot of coffee!", vi: 'Vậy là Chủ nhật, năm rưỡi, trước hiệu sách. Mình sẽ cần thật nhiều cà phê đây!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd10-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Họ gặp nhau lúc mấy giờ?', options: ['5 giờ đúng', '5 giờ rưỡi', '6 giờ đúng', '7 giờ đúng'], correct: 1, why: '"**Let\'s say five thirty**." Vy muốn năm giờ, Nora muốn sáu giờ.' },
          { q: 'Vì sao không nên đi muộn?', options: ['Vì Felix phải ra sân bay', 'Vì trời sẽ mưa', 'Vì hiệu sách mở cửa', 'Vì sau 7 giờ ít thuyền'], correct: 3, why: '"**After seven**, there are not many boats."' },
          { q: 'Từ chỗ gặp tới chỗ thuyền thì đi thế nào?', options: ['Đi bộ dọc sông', 'Đi xe buýt ra bến', 'Đi xe máy ra bến', 'Đi bộ qua cầu'], correct: 0, why: '"We can **walk along the river** to the boats."' },
          { q: 'Vy nhờ Felix việc gì?', options: ['Mua cà phê', 'Gọi thuyền', 'Cầm máy quay', 'Mang áo mưa'], correct: 2, why: '"Could you **hold the camera** on the boat?"' },
          { q: 'Nếu mưa to thì họ làm gì?', options: ['Ăn sáng ở nhà Vy', 'Đi vào hôm khác', 'Vẫn đi thuyền', 'Uống cà phê ở hiệu sách'], correct: 0, why: '"If it rains a lot, we can have breakfast **at my place**." my place = chỗ mình ở.' },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd10-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đổi giờ', spell: "I can't do five. How about six?", answer: "I can't do five. How about six?", alt: ['I cannot do five. How about six?', "I can't do 5. How about 6?"] },
          { label: 'Hỏi chỗ gặp', spell: 'Where should we meet?', answer: 'Where should we meet?' },
          { label: 'Nhờ', spell: 'Could you hold the camera?', answer: 'Could you hold the camera?' },
          { label: 'Dặn mang đồ', spell: 'It might rain, so bring a raincoat.', answer: 'It might rain, so bring a raincoat.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — ÔN & GHÉP ═══════════ */
  {
    id: 'bcd10-noi-theo',
    kind: 'conversation',
    title: 'Ôn & ghép: kế hoạch nghe là hiểu',
    goal: 'Nhìn tình huống nói ngay được câu, rồi thêm vài cụm nối để trình bày kế hoạch cho cả nhóm.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Che cột tiếng Anh, nhìn tình huống và nói. Câu nào phải nghĩ quá ba giây thì đánh dấu lại.', 'Sáu cụm mới đều là lời dẫn của người **cầm nhóm**: dùng được khi đi chơi, họp ngắn, hay dạy một buổi.'] },
      { t: 'h', text: '1. Mười hai tình huống' },
      {
        t: 'table',
        head: ['Bạn muốn', 'Câu nói', 'Ngày'],
        rows: [
          ['Nói việc đã hẹn', "I'm meeting … at …", '6'],
          ['Nói việc chưa chắc', "I'm not sure yet. I might …", '6'],
          ['Mở bài hướng dẫn', "Today, I'm going to show you how to …", '6'],
          ['Hỏi giờ tiện', 'What time works for you?', '7'],
          ['Đổi giờ', "Sorry, I can't do … How about …?", '7'],
          ['Báo muộn', "I'm running late. I'll be there in …", '7'],
          ['Nhờ một việc', 'Could you …, please?', '8'],
          ['Từ chối nhẹ', "Sorry, I can't right now.", '8'],
          ['Vặn to, vặn nhỏ', 'Turn it up. / Turn it down.', '8'],
          ['Tìm một chỗ', "I'm looking for … Is there one near here?", '9'],
          ['Chỉ một chặng', 'Go along … until you see …', '9'],
          ['Nói lại chỉ dẫn', 'So I turn right at …?', '9'],
        ],
      },
      { t: 'h', text: '2. Sáu cụm để dẫn cả nhóm' },
      {
        t: 'vocab',
        items: [
          { w: "Here's the plan.", pos: 'câu', ipa: '/ˌhɪrz ðə ˈplæn/', vi: 'Kế hoạch thế này nhé.', ex: "OK, everyone. Here's the plan.", exVi: 'Nào mọi người. Kế hoạch thế này nhé.' },
          { w: 'first of all', pos: 'cụm', ipa: '/ˌfɝːst əv ˈɔːl/', vi: 'trước hết', ex: "First of all, we're meeting at the bookshop.", exVi: 'Trước hết, mình gặp nhau ở hiệu sách.', more: 'Không dùng cho việc đầu tiên trong đời: việc đó là **the first time**.' },
          { w: 'before we go', pos: 'cụm', ipa: '/bɪˌfɔːr wi ˈɡoʊ/', vi: 'trước khi đi', ex: 'Before we go, please check your bag.', exVi: 'Trước khi đi, mọi người kiểm lại túi nhé.', more: 'Kể việc tiếp theo thì dùng **after that** ở đầu câu, không chỉ nói after.' },
          { w: "Don't forget to …", pos: 'mẫu', ipa: '/ˌdoʊnt fərˈɡet tə/', vi: 'Nhớ… nhé (đừng quên…)', ex: "Don't forget to bring some water.", exVi: 'Nhớ mang nước nhé.' },
          { w: 'What if it rains?', pos: 'câu', ipa: '/ˌwʌt ɪf ɪt ˈreɪnz/', vi: 'Nếu trời mưa thì sao?', ex: 'What if it rains? Then we can stay inside.', exVi: 'Nếu trời mưa thì sao? Thì mình ở trong nhà.', more: 'Đổi được: **What if I\'m late? What if it doesn\'t work?**' },
          { w: 'Any questions?', pos: 'câu', ipa: '/ˌeni ˈkwestʃənz/', vi: 'Có ai hỏi gì không?', ex: "That's the plan. Any questions?", exVi: 'Kế hoạch là vậy. Có ai hỏi gì không?', more: 'Câu kết khi trình bày hoặc dạy xong một phần.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd10-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Ôn bốn trọng tâm: đuôi -ing, won't và want, can you và could you, right và left.",
        items: [
          { text: "I'm going to take you there.", ipa: 'aɪm ɡoʊɪŋ tə teɪk jə ðer', vi: 'going to: to đọc nhẹ' },
          { text: "We won't be late.", ipa: 'wi woʊnt bi leɪt', vi: "won't khác want: tròn môi" },
          { text: 'Could you hold the camera?', ipa: 'kʊd jə hoʊld ðə kæmrə', vi: 'hold có /ld/ cuối; camera thường đọc hai âm tiết' },
          { text: 'Turn right at the bookshop.', ipa: 'tɝːn raɪt ət ðə bʊkʃɑːp', vi: 'right có /t/; bookshop có /k/ rồi /ʃ/' },
          { text: "Don't forget to bring water.", ipa: 'doʊnt fərɡet tə brɪŋ wɔːtər', vi: 'forget to: chỉ bật một âm /t/' },
          { text: "Here's the plan.", ipa: 'hɪrz ðə plæn', vi: "Here's có /z/; plan: /pl/ liền nhau" },
        ],
      },
      { t: 'h', text: '3. Ghép cho liền' },
      {
        t: 'build',
        id: 'bcd10-xep-cau',
        title: 'Xếp câu rồi nói to (4 câu)',
        items: [
          { vi: 'Trước hết, mình gặp nhau trước ga lúc tám giờ.', chips: ['First of all,', "we're meeting", 'in front of', 'the station', 'at eight.', 'on eight.'], answer: ['First of all,', "we're meeting", 'in front of', 'the station', 'at eight.'] },
          { vi: 'Sau đó, mình đi bộ dọc bờ sông.', chips: ['After that,', "we're going to", 'walk', 'along', 'the river.', 'After'], answer: ['After that,', "we're going to", 'walk', 'along', 'the river.'] },
          { vi: 'Nhớ sạc điện thoại nhé.', chips: ["Don't", 'forget', 'to', 'charge', 'your phone.', 'charging'], answer: ["Don't", 'forget', 'to', 'charge', 'your phone.'] },
          { vi: 'Nếu trời mưa thì mình có thể đi uống cà phê.', chips: ['If', 'it rains,', 'we might', 'go', 'for a coffee.', 'it will rain,'], answer: ['If', 'it rains,', 'we might', 'go', 'for a coffee.'] },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd10-noi-cau',
        title: 'Nói rồi gõ (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Kế hoạch thế này nhé.', hint: 'plan', answers: ["Here's the plan.", 'This is the plan.', "Here's my plan.", "Here's our plan."] },
          { q: 'Nhớ mang nước nhé.', hint: "don't forget", answers: ["Don't forget to bring some water.", "Don't forget to bring water.", 'Remember to bring some water.', 'Remember to bring water.', "Don't forget to bring your water.", "Don't forget to take some water."] },
          { q: 'Nếu mình tới muộn thì sao?', hint: 'what if', answers: ["What if I'm late?", 'What if I come late?', 'What if I get there late?', 'What if I arrive late?', "What if I'm running late?"] },
          { q: 'Sau đó, mình ăn trưa ở chợ.', hint: 'after that, have lunch', answers: ["After that, we're having lunch at the market.", "After that, we're going to have lunch at the market.", "After that, we'll have lunch at the market.", 'After that, we have lunch at the market.', 'After that, we can have lunch at the market.', "After that, we'll eat lunch at the market.", "After that, we're going to eat lunch at the market."] },
          { q: 'Có ai hỏi gì không?', hint: 'question', answers: ['Any questions?', 'Do you have any questions?', 'Does anyone have any questions?', 'Does anyone have a question?', 'Are there any questions?', 'Have you got any questions?'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — BÀI NÓI ═══════════ */
  {
    id: 'bcd10-tu-noi',
    kind: 'speaking',
    title: 'Bài nói: kế hoạch một buổi đi chơi',
    goal: 'Đáp 5 câu bất ngờ lẫn lộn bốn ngày, rồi trình bày một kế hoạch 60 tới 75 giây, chỉ nhìn từ khoá.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chọn **một buổi thật**: đi chơi, quay video, học nhóm, họp nhóm. Có thật thì dễ nói hơn nhiều.', 'Nói tới giờ và chỗ gặp thì **chậm lại một nhịp**. Đó là hai thứ người nghe cần nhớ.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **ít nhất hai ý**.' },
      {
        t: 'listen',
        id: 'bcd10-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Có câu hỏi, có lời nhờ, có lời rủ. Nghe xem người ta cần gì.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Are you doing anything on Sunday afternoon?', vi: 'Chiều Chủ nhật bạn có làm gì không?' },
          { who: '2', voice: 'uk-nu', text: 'Could you send me the address, please?', vi: 'Bạn gửi mình địa chỉ được không?' },
          { who: '3', voice: 'uk-nam', text: 'How do I get to your place from the station?', vi: 'Từ ga tới chỗ bạn thì đi thế nào?' },
          { who: '4', voice: 'us-nam', text: "Let's meet at six in the morning!", vi: 'Mình gặp lúc sáu giờ sáng nhé!' },
          { who: '5', voice: 'uk-nu', text: 'What are you going to do after this course?', vi: 'Học xong khoá này bạn định làm gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd10-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["Not really. Why?", 'Yes, I did it.', "It's Sunday now."], correct: 0, why: '"**Not really**" = không hẳn. Hỏi lại "Why?" vì người ta sắp rủ bạn.' },
          { q: 'Câu số 2', options: ['Sure. I live there, too.', 'Sure, what is your address?', "Sure. I'll text it to you now."], correct: 2, why: 'Nhận lời và nói làm **ngay bây giờ**. text = nhắn tin.' },
          { q: 'Câu số 3', options: ['Turn left and walk for five minutes.', 'I walk to the station every day.', 'The station is big and very old.'], correct: 0, why: 'Hỏi **đường đi** thì đáp bằng các chặng.' },
          { q: 'Câu số 4, bạn thấy sớm quá', options: ['Six is my favorite number. And you?', "That's a bit early. How about seven?", 'It was very early. I met him at six.'], correct: 1, why: 'Nói **vì sao** rồi đưa giờ khác.' },
          { q: 'Câu số 5', options: ['I finished it last month.', 'I might take the next one.', "I'm doing Day 10 today."], correct: 1, why: 'Hỏi dự định. **the next one** = khoá tiếp theo.' },
        ],
      },
      { t: 'h', text: '2. Bài nói 60 tới 75 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bảy từ khoá',
        steps: [
          { label: 'Mở', sub: "Here's the plan for …" },
          { label: 'Đi đâu, vì sao', sub: "We're going to … because …" },
          { label: 'Ngày, giờ', sub: "It's on … at …" },
          { label: 'Chỗ gặp', sub: "We're meeting in front of …" },
          { label: 'Đường đi', sub: 'Go along … until …' },
          { label: 'Mang gì, nếu mưa', sub: "Don't forget to … If it rains, …" },
          { label: 'Kết', sub: 'Any questions?' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Bài của Vy (khoảng 70 giây)',
        lines: [
          { who: 'Vy', role: 'a', text: "Hi everyone! Here's the plan for Sunday. We're going to visit the floating market, because Felix wants to see it before he goes home.", vi: 'Chào mọi người! Kế hoạch Chủ nhật thế này nhé. Mình sẽ đi chợ nổi, vì Felix muốn xem trước khi về nước.' },
          { who: 'Vy', role: 'a', text: "First of all, we're meeting at five thirty in front of the bookshop. I know it's early, but the market is best at six.", vi: 'Trước hết, mình gặp nhau lúc năm rưỡi trước hiệu sách. Mình biết là sớm, nhưng chợ đẹp nhất lúc sáu giờ.' },
          { who: 'Vy', role: 'a', text: "The bookshop is easy to find. Go along the river until you see a green door. It's after the market.", vi: 'Hiệu sách dễ tìm lắm. Đi dọc bờ sông tới khi thấy cánh cửa màu xanh lá. Nó ở sau khu chợ.' },
          { who: 'Vy', role: 'a', text: "After that, we're taking a boat. We're going to have noodles on the boat, and I'm going to make a video.", vi: 'Sau đó mình đi thuyền. Mình sẽ ăn hủ tiếu trên thuyền, và mình định quay một video.' },
          { who: 'Vy', role: 'a', text: "Don't forget to bring a raincoat and some water. If it rains a lot, we might have breakfast at my place.", vi: 'Nhớ mang áo mưa và nước nhé. Nếu mưa to thì có thể mình ăn sáng ở nhà mình.' },
          { who: 'Vy', role: 'a', text: "If you're running late, please call me. That's the plan. Any questions?", vi: 'Nếu bạn bị muộn thì gọi cho mình. Kế hoạch là vậy. Có ai hỏi gì không?' },
        ],
      },
      {
        t: 'note',
        title: 'Ba lượt nói',
        items: [
          '**Lượt 1**: nhìn bảy từ khoá, nói thử, không ghi âm.',
          '**Lượt 2**: ghi âm. Nghe lại như một người được rủ: bạn có biết **mấy giờ** và **gặp ở đâu** không? Thiếu thì thêm.',
          '**Lượt 3**: ghi âm lần nữa. Đạt khi bạn nói được **từ 60 giây trở lên** và người nghe tự tới đúng chỗ, đúng giờ.',
        ],
      },
      {
        t: 'speak',
        id: 'bcd10-noi',
        part: '2',
        muc: 'a0',
        questions: ['Tell your friends about a plan for one morning or one afternoon. Say where you are going and why. Give the day, the time and the meeting place. Tell them the way. Say what to bring, and what you are going to do if it rains.'],
      },
      { t: 'h', text: '3. Dùng ngay: báo lịch một buổi quay hoặc buổi học' },
      { t: 'p', text: 'Đổi "trip" thành "lesson", "meeting" hay "video" là bạn có ngay lời thông báo cho nhóm.' },
      {
        t: 'examples',
        items: [
          { en: "Here's the plan for today's lesson.", vi: 'Kế hoạch của buổi học hôm nay thế này nhé.' },
          { en: "First of all, I'm going to show you the finished video. After that, we're going to make one together.", vi: 'Trước hết, mình cho các bạn xem video đã làm xong. Sau đó mình cùng làm một cái.' },
          { en: "It won't take long. Any questions? OK, let's get started.", vi: 'Không lâu đâu. Có ai hỏi gì không? Rồi, mình bắt đầu nhé.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'bcd10-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 2 (Ngày 6–9)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên thì học tiếp.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần nói không có điểm ở đây. Bạn tự kiểm bằng bài nói ở Bài 3.',
        ],
      },
      {
        t: 'mcq',
        id: 'bcd10-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 6) Bạn đã hẹn nha sĩ chín giờ mai:', options: ["I'm seeing the dentist at nine tomorrow.", 'I seeing the dentist at nine tomorrow.', 'I might seeing the dentist at nine tomorrow.'], correct: 0, why: 'Đã hẹn: **I\'m seeing**. Ở đây see = tới gặp.' },
          { q: '(Ngày 6) Mai bạn có thể đi, có thể không:', options: ["I'm going tomorrow.", 'I went tomorrow.', 'I might go tomorrow.'], correct: 2, why: '**might** cho việc chưa chắc.' },
          { q: '(Ngày 6) "I know ___ use this camera."', options: ['how', 'how to', 'to how'], correct: 1, why: 'know **how to** + động từ.' },
          { q: '(Ngày 7) Bạn không rảnh lúc hai giờ:', options: ["Sorry, I can't do two. Is three OK?", "Sorry, I don't two. Is three OK?", "Sorry, I'm not two. Is three OK?"], correct: 0, why: "**can't do** + giờ." },
          { q: '(Ngày 7) "I\'ll be there ___ five." (muộn nhất là năm giờ)', options: ['in', 'by', 'for'], correct: 1, why: '**by** five = muộn nhất năm giờ. in five minutes = năm phút nữa.' },
          { q: '(Ngày 8) Nhờ đồng nghiệp mới gửi tệp:', options: ['Send me the file right now, OK?', 'You must send the file to me.', 'Could you send me the file, please?'], correct: 2, why: 'Người mới gặp: **Could you…, please?**' },
          { q: '(Ngày 8) Nhạc nhỏ quá:', options: ['Can you turn it up?', 'Can you turn up it?', 'Can you turn it down?'], correct: 0, why: 'to lên = **up**, và **it** đứng giữa.' },
          { q: '(Ngày 9) Bạn cần tìm hiệu thuốc:', options: ["I'm looking at a pharmacy.", "I'm looking for a pharmacy.", "I'm looking a pharmacy."], correct: 1, why: 'look **for** = tìm.' },
          { q: '(Ngày 9) Hỏi khoảng cách:', options: ['How long is it from here?', 'How many is it from here?', 'How far is it from here?'], correct: 2, why: '**How far** hỏi xa gần.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd10-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: "(Ngày 6) We're ___ dinner with Lan on Friday.", hint: 'have', answers: ['having', 'going to have', 'eating'], why: "Đã hẹn: We're **having**…" },
          { q: "(Ngày 6) If it ___ tomorrow, we'll stay home.", hint: 'mưa', answers: ['rains', 'is raining', 'is rainy'], why: 'Sau if dùng hiện tại: it **rains**.' },
          { q: "(Ngày 7) ___ say ten o'clock.", hint: 'chốt giờ', answers: ["Let's", 'Let us'], why: "**Let's** say…" },
          { q: "(Ngày 7) Sorry, I'm ___ late. The bus didn't come.", hint: 'đang bị muộn', answers: ['running', 'going to be', 'a bit', 'a little'], why: "I'm **running** late." },
          { q: '(Ngày 7) ___ time works for you?', hint: 'hỏi giờ', answers: ['What', 'Which'], why: '**What time**…? Khi có sẵn vài giờ để chọn thì Which cũng được.' },
          { q: "(Ngày 8) The battery is low. I need to plug ___ the laptop.", hint: 'cắm điện', answers: ['in'], why: 'plug **in** = cắm điện.' },
          { q: '(Ngày 8) Take your ___. There is no hurry.', hint: 'cứ từ từ', answers: ['time'], why: 'Take your **time**.' },
          { q: '(Ngày 9) Go ___ the bridge and turn right.', hint: 'qua cầu', answers: ['over', 'across'], why: '**over** hoặc **across** the bridge.' },
          { q: "(Ngày 9) We're standing in ___ of the museum.", hint: 'phía trước', answers: ['front'], why: 'in **front** of' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd10-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 6) Mình định nghỉ ngơi vào Chủ nhật.', hint: 'going to, rest', answers: ["I'm going to get some rest on Sunday.", "On Sunday, I'm going to get some rest.", "I'm going to rest on Sunday.", "On Sunday, I'm going to rest.", "I'm planning to rest on Sunday.", "I'm going to take a rest on Sunday.", "I'm going to relax on Sunday.", "On Sunday, I'm going to relax."] },
          { q: '(Ngày 6) Hôm nay, mình sẽ chỉ các bạn cách làm video.', hint: 'show, how to', answers: ["Today, I'm going to show you how to make a video.", "Today, I'm going to show you how to make videos.", "I'm going to show you how to make a video today.", "Today, I'll show you how to make a video.", "Today, I'll show you how to make videos.", "I'm going to show you how to make videos today."] },
          { q: '(Ngày 7) Bạn rảnh sau giờ làm không?', hint: 'free, work', answers: ['Are you free after work?', 'Are you available after work?', 'Will you be free after work?', 'Do you have time after work?', 'Do you have any time after work?'] },
          { q: '(Ngày 7) Mình gặp ở ga nhé.', hint: "let's, station", answers: ["Let's meet at the station.", "Let's meet at the train station.", "Let's meet up at the station.", "Let's meet in the station."] },
          { q: '(Ngày 8) Bạn giúp mình trang này được không?', hint: 'help, with, page', answers: ['Can you help me with this page?', 'Could you help me with this page?', 'Can you help me with this page, please?', 'Could you help me with this page, please?', 'Can you give me a hand with this page?', 'Could you give me a hand with this page?', 'Can you please help me with this page?', 'Could you please help me with this page?'] },
          { q: '(Ngày 8) Lưu cái này với tên Lesson one. (lệnh cho máy, không cần gõ ngoặc kép)', hint: 'save, as', answers: ['Save this as Lesson one.', 'Save it as Lesson one.', 'Save this file as Lesson one.', 'Save this as "Lesson one".', 'Save it as "Lesson one".', 'Save this file as Lesson 1.', 'Save this as Lesson 1.', 'Save it as Lesson 1.'] },
          { q: '(Ngày 9) Gần đây có quán cà phê không?', hint: 'near', answers: ['Is there a café near here?', 'Is there a coffee shop near here?', 'Is there a café nearby?', 'Is there a coffee shop nearby?', 'Is there a café around here?', 'Is there a coffee shop around here?', 'Is there a cafe near here?', 'Is there a cafe around here?', 'Is there a cafe nearby?', 'Are there any cafés near here?', 'Are there any coffee shops near here?', 'Are there any coffee shops around here?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd10-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 6', spell: "I'm working late on Friday.", answer: "I'm working late on Friday.", alt: ['I am working late on Friday.'] },
          { label: 'Ngày 7', spell: 'Can we have a quick call at four?', answer: 'Can we have a quick call at four?', alt: ['Can we have a quick call at 4?'] },
          { label: 'Ngày 7', spell: 'Move my meeting to Monday.', answer: 'Move my meeting to Monday.' },
          { label: 'Ngày 8', spell: 'Could you turn it down a little?', answer: 'Could you turn it down a little?' },
          { label: 'Ngày 9', spell: "It's on the other side of the bridge.", answer: "It's on the other side of the bridge.", alt: ['It is on the other side of the bridge.'] },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 2',
        items: [
          'Bạn đã nói được kế hoạch, hẹn được giờ, nhờ được người và chỉ được đường. Đủ để dẫn một nhóm nhỏ đi chơi.',
          '**Ngày 11** sang chặng 3: **mua đồ**. Hỏi hàng, hỏi giá, chê khéo và quyết định mua hay thôi. Tối nay nghĩ sẵn một món bạn đang cần mua.',
        ],
      },
    ],
  },
];
