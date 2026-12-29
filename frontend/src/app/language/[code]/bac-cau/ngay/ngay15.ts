/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 15: ôn Ngày 11–14 và bài nói "Giới thiệu một món đồ hoặc công việc của mình" (75 giây).
 * Khuôn ngày ôn: listening · conversation · speaking · review. Mọi id bắt đầu `bcd15-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_15: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd15-nghe',
    kind: 'listening',
    title: 'Nghe: Vy nói trước mười hai người',
    goal: 'Nghe một bài giới thiệu ngắn và phần hỏi đáp ở tốc độ thường, trong đó có đủ các mẫu câu của Ngày 11–14.',
    minutes: 12,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Hôm nay **không có ngữ pháp mới**. Bạn gom Ngày 11 tới Ngày 14 thành **một bài giới thiệu 75 giây**: một món đồ bạn hay dùng, hoặc công việc của bạn.',
          'Khởi động 1 phút: một món đồ và giá → nó hơn cái cũ ở điểm gì → bạn dùng nó cho việc gì. Mỗi phần một câu.',
          'Bài giới thiệu hay có đủ ba thứ: **dùng để làm gì, một điểm tốt, một điểm chưa tốt**. Chỉ khen thì người nghe khó tin.',
        ],
      },
      { t: 'h', text: '1. Nghe ở tốc độ thường trước' },
      {
        t: 'canh',
        anh: ['studio-microphone', 'video-camera', 'books', 'raising-hands'],
        caption: 'Thứ Bảy, góc tiếng Anh ở thư viện. **Vy** đã khỏi ốm. Cô giới thiệu cái micro mới, rồi **Nora** và **Quân** đặt câu hỏi.',
      },
      { t: 'p', text: 'Nghe **1×** trước, ghi **một điểm tốt** và **một điểm chưa tốt** của cái micro. Bí thì mới xuống **0.75×**. Mở lời thoại sau cùng.' },
      {
        t: 'listen',
        id: 'bcd15-nghe-canh',
        title: 'The small mic: a two-minute talk',
        note: 'Phần đầu Vy nói một mình. Phần sau là hỏi đáp.',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: "Hi everyone. I'm feeling better, so today I can talk again! Let me tell you about this small mic.", vi: 'Chào mọi người. Mình khoẻ rồi nên hôm nay lại nói được! Để mình kể về cái micro nhỏ này.' },
          { who: 'Vy', voice: 'us-nu', text: 'I bought it two weeks ago. I film outside most of the time, and my old mic was too big.', vi: 'Mình mua nó hai tuần trước. Phần lớn thời gian mình quay ngoài trời, mà micro cũ thì to quá.' },
          { who: 'Vy', voice: 'us-nu', text: "This one is lighter, and it's easier to use. What I like most is this: it goes on my shirt, so my hands are free.", vi: 'Cái này nhẹ hơn và dễ dùng hơn. Mình thích nhất điều này: nó kẹp lên áo, nên hai tay mình rảnh.' },
          { who: 'Vy', voice: 'us-nu', text: 'One problem is the battery. I have to charge it every night.', vi: 'Có một điểm bất tiện là pin. Tối nào mình cũng phải sạc.' },
          { who: 'Vy', voice: 'us-nu', text: "So, in short, it's not the best mic, but it's good for the price. Any questions?", vi: 'Tóm lại, nó không phải micro tốt nhất, nhưng với giá đó thì tốt. Có ai hỏi gì không?' },
          { who: 'Nora', voice: 'uk-nu', text: 'How much was it?', vi: 'Nó giá bao nhiêu?' },
          { who: 'Vy', voice: 'us-nu', text: 'About six hundred thousand dong.', vi: 'Khoảng sáu trăm nghìn đồng.' },
          { who: 'Nora', voice: 'uk-nu', text: 'And does it work in the rain?', vi: 'Mưa có dùng được không?' },
          { who: 'Vy', voice: 'us-nu', text: "Good question. You shouldn't use it in the rain. And you shouldn't stand in the rain, either!", vi: 'Câu hỏi hay. Không nên dùng nó dưới mưa. Và cũng không nên đứng dưới mưa!' },
          { who: 'Quân', voice: 'us-nam', text: 'I agree with that. Is it any good for phone calls?', vi: 'Mình đồng ý chỗ đó. Dùng để gọi điện có tốt không?' },
          { who: 'Vy', voice: 'us-nu', text: "Yes, but it's not as clear as my headphones. For calls, I'd use those.", vi: 'Có, nhưng không rõ bằng tai nghe của mình. Gọi điện thì mình dùng tai nghe.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd15-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao Vy đổi micro?', options: ['Vì cái cũ to quá', 'Vì cái cũ bị ướt', 'Vì cái cũ đắt quá', 'Vì cái cũ hết pin'], correct: 0, why: '"My old mic was **too big**." Cô hay quay ngoài trời.' },
          { q: 'Vy thích nhất điều gì?', options: ['Màu của nó', 'Nó rất rẻ', 'Hai tay được rảnh', 'Nó dùng được dưới mưa'], correct: 2, why: '"It goes on my shirt, so **my hands are free**."' },
          { q: 'Điểm bất tiện là gì?', options: ['Nặng, khó mang theo', 'Tối nào cũng phải sạc', 'Phải có bàn để đặt', 'Tiếng nghe nhỏ quá'], correct: 1, why: '"**One problem is** the battery. I **have to** charge it every night."' },
          { q: 'Micro giá khoảng bao nhiêu?', options: ['60.000 đồng', '160.000 đồng', '16.000.000 đồng', '600.000 đồng'], correct: 3, why: '"About **six hundred thousand** dong."' },
          { q: 'Để gọi điện thì Vy dùng gì?', options: ['Tai nghe', 'Micro nhỏ', 'Micro to', 'Loa điện thoại'], correct: 0, why: 'Micro **not as clear as** my headphones, nên cô dùng tai nghe.' },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd15-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Mở bài', spell: 'Let me tell you about this small mic.', answer: 'Let me tell you about this small mic.' },
          { label: 'Hơn cái cũ', spell: "This one is lighter, and it's easier to use.", answer: "This one is lighter, and it's easier to use.", alt: ['This one is lighter, and it is easier to use.'] },
          { label: 'Phải sạc', spell: 'I have to charge it every night.', answer: 'I have to charge it every night.' },
          { label: 'Khuyên', spell: "You shouldn't use it in the rain.", answer: "You shouldn't use it in the rain.", alt: ['You should not use it in the rain.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — ÔN & GHÉP ═══════════ */
  {
    id: 'bcd15-noi-theo',
    kind: 'conversation',
    title: 'Ôn & ghép: giới thiệu cho người ta tin',
    goal: 'Nhìn tình huống nói ngay được câu, rồi thêm sáu cụm để bài giới thiệu có mở, có ví dụ, có kết.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Che cột tiếng Anh, nhìn tình huống và nói. Câu nào phải nghĩ quá ba giây thì đánh dấu lại.', 'Sáu cụm mới dùng được cho món đồ, công việc, và cả buổi trình bày ở chỗ làm.'] },
      { t: 'h', text: '1. Mười hai tình huống' },
      {
        t: 'table',
        head: ['Bạn muốn', 'Câu nói', 'Ngày'],
        rows: [
          ['Hỏi kiểu rẻ hơn', 'Do you have any cheaper ones?', '11'],
          ['Chê khéo', "It's a bit too … for me.", '11'],
          ['Nói giá', 'It costs about …', '11'],
          ['Nói điểm khác', 'The main difference is …', '12'],
          ['Nói không bằng', "It's not as … as …", '12'],
          ['Chọn và nói lý do', "I'll go with …, because it's …", '12'],
          ['Nói mình bị gì', 'I have a …, so I can\'t …', '13'],
          ['Xin nghỉ', 'Can I take the day off?', '13'],
          ['Khuyên nhẹ', 'You should … / You shouldn\'t …', '13'],
          ['Nói việc mình lo', 'I look after …', '14'],
          ['Việc bắt buộc, không bắt buộc', "I have to … / I don't have to …", '14'],
          ['Phần thích, phần khó', 'The best part is … The hard part is …', '14'],
        ],
      },
      { t: 'h', text: '2. Sáu cụm cho bài giới thiệu' },
      {
        t: 'vocab',
        items: [
          { w: 'Let me tell you about …', pos: 'mẫu', ipa: '/ˌlet mi ˈtel ju əˌbaʊt/', vi: 'Để mình kể về…', ex: 'Let me tell you about my new app.', exVi: 'Để mình kể về ứng dụng mới của mình.' },
          { w: 'What I like most is …', pos: 'mẫu', ipa: '/ˌwʌt aɪ laɪk ˈmoʊst ɪz/', vi: 'Điều mình thích nhất là…', ex: 'What I like most is the size.', exVi: 'Điều mình thích nhất là kích cỡ.', more: 'Sau is có thể là danh từ. Nhấn vào **most**.' },
          { w: 'One problem is …', pos: 'mẫu', ipa: '/ˌwʌn ˈprɑːbləm ɪz/', vi: 'Có một điểm bất tiện là…', ex: 'One problem is the price.', exVi: 'Có một điểm bất tiện là giá.', more: 'Nói thật một điểm chưa tốt thì người nghe tin bạn hơn.' },
          { w: 'You can use it for …', pos: 'mẫu', ipa: '/ju kən ˈjuːz ɪt fər/', vi: 'Bạn dùng nó để…', ex: 'You can use it for calls or videos.', exVi: 'Bạn dùng nó để gọi điện hoặc quay video.', more: 'for + danh từ hoặc V-ing: **for recording**.' },
          { w: 'So, in short, …', pos: 'mẫu', ipa: '/ˌsoʊ ɪn ˈʃɔːrt/', vi: 'Tóm lại,…', ex: "So, in short, it's small, cheap and useful.", exVi: 'Tóm lại, nó nhỏ, rẻ và hữu ích.', more: 'Báo cho người nghe biết sắp hết bài.' },
          { w: 'Good question.', pos: 'câu', ipa: '/ˌɡʊd ˈkwestʃən/', vi: 'Câu hỏi hay đấy.', ex: 'Good question. Let me check.', exVi: 'Câu hỏi hay đấy. Để mình xem lại.', more: 'Mua được hai giây để nghĩ. Đừng dùng cho mọi câu hỏi, nghe sẽ sáo.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd15-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Ôn bốn trọng tâm: số tiền, than nhẹ, âm /θ/, have to.',
        items: [
          { text: "It's sixty thousand dong.", ipa: 'ɪts sɪksti θaʊznd dɔːŋ', vi: 'sixty nhấn âm đầu, khác sixteen' },
          { text: "It's lighter than my old one.", ipa: 'ɪts laɪtər ðən maɪ oʊld wʌn', vi: 'than lướt nhẹ' },
          { text: 'I have to charge it.', ipa: 'aɪ hæf tə tʃɑːrdʒ ɪt', vi: 'charge: /tʃ/ đầu, /dʒ/ cuối, nối sang it' },
          { text: "There's nothing wrong with it.", ipa: 'ðerz nʌθɪŋ rɔːŋ wɪð ɪt', vi: 'nothing có /θ/, with nối sang it' },
          { text: 'What I like most is this.', ipa: 'wʌt aɪ laɪk moʊst ɪz ðɪs', vi: 'most‿is nối liền' },
          { text: 'You can use it for calls.', ipa: 'ju kən juːz ɪt fər kɔːlz', vi: 'calls có /lz/ cuối' },
        ],
      },
      { t: 'h', text: '3. Ghép cho liền' },
      {
        t: 'build',
        id: 'bcd15-xep-cau',
        title: 'Xếp câu rồi nói to (4 câu)',
        items: [
          { vi: 'Điều mình thích nhất là nó không nặng bằng cái cũ.', chips: ['What I like most', 'is that', "it's not", 'as heavy', 'as the old one.', 'than the old one.'], answer: ['What I like most', 'is that', "it's not", 'as heavy', 'as the old one.'] },
          { vi: 'Có một điểm bất tiện là mình phải sạc mỗi tối.', chips: ['One problem', 'is that', 'I have to', 'charge it', 'every night.', 'I must to'], answer: ['One problem', 'is that', 'I have to', 'charge it', 'every night.'] },
          { vi: 'Mình lo đơn hàng trên mạng, nên ngày nào cũng nói chuyện với khách.', chips: ['I look after', 'the online orders,', 'so', 'I talk to', 'customers', 'every day.', 'I look for'], answer: ['I look after', 'the online orders,', 'so', 'I talk to', 'customers', 'every day.'] },
          { vi: 'Tóm lại, với giá đó thì nó tốt.', chips: ['So, in short,', "it's", 'good', 'for', 'the price.', 'too'], answer: ['So, in short,', "it's", 'good', 'for', 'the price.'] },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd15-noi-cau',
        title: 'Nói rồi gõ (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Để mình kể về công việc của mình.', hint: 'let me', answers: ['Let me tell you about my job.', 'Let me tell you about my work.', "I'll tell you about my job.", "Let me talk about my job.", "I'm going to tell you about my job."] },
          { q: 'Có một điểm bất tiện là giá.', hint: 'problem', answers: ['One problem is the price.', 'The one problem is the price.', 'The problem is the price.', 'One problem is price.', 'The only problem is the price.'] },
          { q: 'Bạn dùng nó để quay video được.', hint: 'use, for', answers: ['You can use it for videos.', 'You can use it to make videos.', 'You can use it for making videos.', 'You can use it to film videos.', 'You can use it for filming videos.', 'You can use it to record videos.', 'You can use it for recording videos.', 'You can use it to film.', 'You can use it for filming.'] },
          { q: 'Điều mình thích nhất là âm thanh.', hint: 'what I like', answers: ['What I like most is the sound.', 'What I like best is the sound.', 'What I like the most is the sound.', 'The thing I like most is the sound.', 'I like the sound the most.', 'I like the sound most.', 'What I love most is the sound.'] },
          { q: 'Câu hỏi hay đấy. Để mình xem lại.', hint: 'check', answers: ['Good question. Let me check.', 'Good question, let me check.', "That's a good question. Let me check.", "That's a good question, let me check.", 'Good question. Let me see.', 'Great question. Let me check.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — BÀI NÓI ═══════════ */
  {
    id: 'bcd15-tu-noi',
    kind: 'speaking',
    title: 'Bài nói 75 giây: một món đồ hoặc công việc của mình',
    goal: 'Đáp 5 câu bất ngờ lẫn lộn bốn ngày, rồi giới thiệu 75 giây, chỉ nhìn từ khoá.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chọn **món đồ** nếu bạn muốn tập làm video. Chọn **công việc** nếu bạn sắp phỏng vấn hoặc sắp dạy buổi đầu.', 'Cầm món đồ trong tay khi nói. Tay có việc thì miệng đỡ run.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **ít nhất hai ý**.' },
      {
        t: 'listen',
        id: 'bcd15-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Đây là kiểu câu người nghe hay hỏi sau một bài giới thiệu.',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'What do you use it for?', vi: 'Bạn dùng nó để làm gì?' },
          { who: '2', voice: 'us-nam', text: 'Is it better than your old one?', vi: 'Nó có tốt hơn cái cũ của bạn không?' },
          { who: '3', voice: 'uk-nu', text: "What don't you like about it?", vi: 'Bạn không thích nó ở điểm nào?' },
          { who: '4', voice: 'us-nam', text: 'I have a small phone. Should I buy one, too?', vi: 'Điện thoại mình nhỏ. Mình có nên mua một cái không?' },
          { who: '5', voice: 'uk-nam', text: 'Do you have to pay every month?', vi: 'Tháng nào cũng phải trả tiền à?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd15-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['It costs four dollars.', 'I used it on Friday.', 'Mostly for online classes.'], correct: 2, why: '"What … **for**?" hỏi mục đích. mostly = chủ yếu.' },
          { q: 'Câu hỏi số 2', options: ['Yes, it is very old.', "Yes, a lot. It's much faster.", 'Yes, my old one was good.'], correct: 1, why: 'Hỏi so sánh: đáp mức hơn và **một điểm hơn**.' },
          { q: 'Câu hỏi số 3', options: ["It's a bit too loud.", 'I like everything else.', "I don't have it with me."], correct: 0, why: 'Nêu một điểm chưa tốt, nói nhẹ bằng **a bit too**.' },
          { q: 'Câu hỏi số 4', options: ['Yes, my phone is small.', 'It depends. Do you film a lot?', 'No, you should have a cold.'], correct: 1, why: '**It depends** + hỏi thêm một điều.' },
          { q: 'Câu hỏi số 5', options: ["No, you don't. You pay once.", 'No, you must not pay money.', 'No, I paid it last month.'], correct: 0, why: 'Không bắt buộc: **you don\'t (have to)**. once = một lần.' },
        ],
      },
      { t: 'h', text: '2. Bài nói 75 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bảy từ khoá',
        steps: [
          { label: 'Mở', sub: 'Let me tell you about …' },
          { label: 'Có từ khi nào', sub: 'I bought it … / I started …' },
          { label: 'Để làm gì', sub: 'I use it for … / I help people …' },
          { label: 'Hơn cái khác', sub: "It's … than …" },
          { label: 'Thích nhất', sub: 'What I like most is …' },
          { label: 'Chưa tốt', sub: 'One problem is …' },
          { label: 'Kết', sub: 'So, in short, … Any questions?' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Bài của Quân (khoảng 75 giây)',
        lines: [
          { who: 'Quân', role: 'b', text: "Hi everyone, I'm Quân. Let me tell you about my job. I fix computers at a small shop.", vi: 'Chào mọi người, mình là Quân. Để mình kể về công việc của mình. Mình sửa máy tính ở một tiệm nhỏ.' },
          { who: 'Quân', role: 'b', text: 'I started three years ago. I look after the repair desk, and I help people get their files back.', vi: 'Mình bắt đầu ba năm trước. Mình lo bàn sửa chữa, và giúp người ta lấy lại tệp.' },
          { who: 'Quân', role: 'b', text: 'Every day, I have to call customers and explain the problem in simple words. That is more difficult than fixing the computer!', vi: 'Ngày nào mình cũng phải gọi cho khách và giải thích lỗi bằng từ dễ hiểu. Việc đó khó hơn cả sửa máy!' },
          { who: 'Quân', role: 'b', text: 'What I like most is the moment when an old laptop turns on again. One problem is my back. I sit all day, so it hurts sometimes.', vi: 'Điều mình thích nhất là lúc một cái máy cũ bật lên lại. Có một điểm bất tiện là cái lưng. Mình ngồi cả ngày nên có lúc bị đau.' },
          { who: 'Quân', role: 'b', text: 'One small tip: you should save your files in two places. It takes five minutes, and it might save your photos.', vi: 'Một mẹo nhỏ: bạn nên lưu tệp ở hai nơi. Chỉ mất năm phút mà có thể cứu được ảnh của bạn.' },
          { who: 'Quân', role: 'b', text: "So, in short, it's not an easy job, but it's a good one. Any questions?", vi: 'Tóm lại, việc này không dễ, nhưng là việc tốt. Có ai hỏi gì không?' },
        ],
      },
      {
        t: 'note',
        title: 'Ba lượt nói',
        items: [
          '**Lượt 1**: nhìn bảy từ khoá, nói thử, không ghi âm.',
          '**Lượt 2**: ghi âm. Nghe lại và đếm: có đủ **một điểm tốt** và **một điểm chưa tốt** chưa?',
          '**Lượt 3**: ghi âm lần nữa. Đạt khi bạn nói được **từ 60 giây trở lên** và người nghe nói lại được bạn dùng món đó, hay làm việc đó, để làm gì.',
        ],
      },
      {
        t: 'speak',
        id: 'bcd15-noi',
        part: '2',
        muc: 'a0',
        questions: ['Tell us about one thing you use every day, or about your job. Say what it is and what it is for. Compare it with something else. Say what you like most and give one problem. Then finish your talk in one sentence.'],
      },
      { t: 'h', text: '3. Dùng ngay: trả lời câu hỏi dưới video' },
      { t: 'p', text: 'Người xem hay hỏi giá, chỗ mua và có đáng mua không. Ba câu đáp gọn:' },
      {
        t: 'examples',
        items: [
          { en: 'Good question! It costs about six hundred thousand dong.', vi: 'Câu hỏi hay đấy! Nó giá khoảng sáu trăm nghìn đồng.' },
          { en: "I bought it online. You don't have to buy the same one.", vi: 'Mình mua trên mạng. Bạn không cần mua đúng cái này đâu.' },
          { en: "It depends. If you only film at home, your phone is good enough.", vi: 'Còn tuỳ. Nếu bạn chỉ quay ở nhà thì điện thoại là đủ tốt rồi.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'bcd15-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 3 (Ngày 11–14)',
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
        id: 'bcd15-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 11) 370.000đ đọc là:', options: ['three hundreds and seventy thousands', 'three hundred and seventy thousand', 'three hundred and seventeen thousand'], correct: 1, why: 'hundred, thousand không có -s; 70 = seven**ty**.' },
          { q: '(Ngày 11) Hỏi cái túi khác, to hơn:', options: ['Do you have a bigger one?', 'Do you have a big more one?', 'Do you have bigger a bag?'], correct: 0, why: 'a bigger **one**' },
          { q: '(Ngày 11) Bạn chưa muốn mua:', options: ["I'll think it about.", "I'm thinking of buy.", "I'll think about it."], correct: 2, why: "**I'll think about it.**" },
          { q: '(Ngày 12) "The bus isn\'t as fast as the train." Cái nào nhanh hơn?', options: ['Xe buýt', 'Tàu', 'Nhanh như nhau'], correct: 1, why: 'Xe buýt **không nhanh bằng** tàu.' },
          { q: '(Ngày 12) Máy mới tốt hơn nhiều:', options: ['The new one is more better.', 'The new one is a lot good.', 'The new one is a lot better.'], correct: 2, why: 'good → **better**; hơn nhiều: **a lot better**.' },
          { q: '(Ngày 13) Hỏi bạn mình bị từ lúc nào:', options: ['When did it start?', 'When it started?', 'When does it started?'], correct: 0, why: 'When **did** it **start**?' },
          { q: '(Ngày 13) Khuyên bạn đừng làm muộn:', options: ["You should don't work so late.", "You shouldn't work so late.", "You shouldn't to work so late."], correct: 1, why: "**shouldn't** + nguyên mẫu" },
          { q: '(Ngày 14) Vé miễn phí, không cần trả tiền:', options: ["You mustn't pay.", "You haven't to pay.", "You don't have to pay."], correct: 2, why: "Không cần: **don't have to**. mustn't là cấm." },
          { q: '(Ngày 14) Dạo này bạn đang viết một cuốn sách:', options: ["At the moment, I'm writing a book.", 'At the moment, I write a book.', 'At the moment, I wrote a book.'], correct: 0, why: "at the moment + **I'm writing**" },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd15-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: '(Ngày 11) I like these shoes. Do they ___ in white?', hint: 'có màu', answers: ['come'], why: '**come** in + màu' },
          { q: "(Ngày 11) It's good ___ the price.", hint: 'giới từ', answers: ['for'], why: 'good **for** the price' },
          { q: '(Ngày 12) This chair is more comfortable ___ that one.', hint: 'hơn … so với', answers: ['than'], why: 'more … **than**' },
          { q: '(Ngày 12) They\'re both good. Which one ___ you pick?', hint: 'nếu là bạn', answers: ['would', 'will', 'do', 'did'], why: 'Which one **would** you pick? Các từ kia đúng ngữ pháp nhưng nghĩa hơi khác.' },
          { q: '(Ngày 13) I have a sore ___. It hurts when I talk.', hint: 'họng', answers: ['throat'], why: 'a sore **throat**' },
          { q: '(Ngày 13) My feet ___.', hint: 'hurt, hai bàn chân', answers: ['hurt', 'are hurting', 'really hurt'], why: 'feet là số nhiều, nên **hurt** không có -s.' },
          { q: '(Ngày 14) She ___ to leave at five.', hint: 'phải', answers: ['has', 'needs', 'had'], why: 'She **has** to. Kể chuyện đã qua thì had to.' },
          { q: '(Ngày 14) I look ___ two small children.', hint: 'trông, chăm', answers: ['after'], why: 'look **after**' },
          { q: "(Ngày 14) In this lesson, you'll learn ___ to write an email.", hint: 'cách', answers: ['how'], why: 'learn **how** to' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd15-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 11) Có cái nào rẻ hơn không?', hint: 'cheap, one', answers: ['Do you have a cheaper one?', 'Do you have any cheaper ones?', 'Do you have anything cheaper?', 'Have you got a cheaper one?', 'Is there a cheaper one?', 'Have you got any cheaper ones?', 'Are there any cheaper ones?'] },
          { q: '(Ngày 11) Mình mua trên mạng.', hint: 'buy', answers: ['I bought it online.', 'I bought it on the internet.', 'I got it online.', 'I bought this online.'] },
          { q: '(Ngày 12) Điện thoại này không đắt bằng cái cũ của mình.', hint: 'as … as, old one', answers: ["This phone is not as expensive as my old one.", "This phone isn't as expensive as my old one.", "This phone's not as expensive as my old one.", 'This phone is not as expensive as my old phone.', "This phone isn't as expensive as my old phone."] },
          { q: '(Ngày 12) Còn tuỳ.', hint: 'depend', answers: ['It depends.', 'That depends.', 'It all depends.'] },
          { q: '(Ngày 13) Hôm nay mình không khoẻ lắm.', hint: 'feel', answers: ["I don't feel great today.", "I don't feel well today.", "I'm not feeling great today.", "I'm not feeling well today.", "I don't feel very well today.", "I'm not feeling very well today.", "I don't feel good today.", "I'm not well today.", "Today, I don't feel great.", "Today, I don't feel well."] },
          { q: '(Ngày 14) Mình giúp người ta học tiếng Anh.', hint: 'help, learn', answers: ['I help people learn English.', 'I help people to learn English.', 'I help others learn English.', 'I help other people learn English.'] },
          { q: '(Ngày 14) Thứ Sáu nào mình cũng phải gửi báo cáo.', hint: 'have to, report', answers: ['I have to send a report every Friday.', 'Every Friday, I have to send a report.', 'I have to send reports every Friday.', 'I have to send a report on Fridays.', 'I have to send the report every Friday.', 'Every Friday, I have to send the report.', 'I have to send in a report every Friday.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd15-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 11', spell: 'Can I see the black ones, please?', answer: 'Can I see the black ones, please?' },
          { label: 'Ngày 12', spell: 'This app is easier to use than that one.', answer: 'This app is easier to use than that one.' },
          { label: 'Ngày 13', spell: 'Can I go home early today?', answer: 'Can I go home early today?' },
          { label: 'Ngày 14', spell: "You don't have to buy anything.", answer: "You don't have to buy anything.", alt: ['You do not have to buy anything.'] },
          { label: 'Ngày 14', spell: 'The hard part is the first five minutes.', answer: 'The hard part is the first five minutes.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 3',
        items: [
          'Bạn đã mua được đồ, so được hai thứ, xin nghỉ được một buổi và kể được việc mình làm. Đủ để nói một video nhận xét đồ hoặc mở đầu một buổi dạy.',
          'Bạn vừa đi hết 15 ngày đã soạn. **Ngày 16 trở đi đang soạn.** Trong lúc chờ: mỗi ngày nói lại bài 75 giây một lần, đổi món đồ khác. Muốn nghe câu dài hơn thì thử **Giao tiếp Ngày 1**.',
        ],
      },
    ],
  },
];
