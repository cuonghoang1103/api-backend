/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 14: công việc. Tả việc mình làm 45–60 giây: việc chính, việc phải làm, phần thích, phần khó.
 * A0 dạy nghề, phỏng vấn, stand-up; Giao tiếp Ngày 1 vào thẳng ngày đầu đi làm. Ngày này nối giữa: kể việc của mình cho người ngoài nghề hiểu.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd14-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_14: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd14-nghe',
    kind: 'listening',
    title: 'Nghe: một ngày ở tiệm sửa máy',
    goal: 'Nghe một người tả công việc cho người ngoài nghề, bắt được việc chính, phần khó và phần anh thích.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: gọi điện xin nghỉ bằng ba câu của Ngày 13: **bị gì, không làm được gì, xin gì**.',
          'Bạn đã nói được **nghề** của mình. Hôm nay bạn nói được **mình làm gì cả ngày**, để người ngoài nghề cũng hiểu.',
          'Bốn ý là đủ một phút: **việc chính, việc phải làm, phần khó, phần thích nhất**. Khung này dùng được cho video giới thiệu, buổi dạy đầu tiên và phỏng vấn.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['hammer-and-wrench', 'laptop', 'studio-microphone', 'speech-balloon'],
        caption: 'Góc tiếng Anh tuần này nói về nghề nghiệp. **Nora** phỏng vấn **Quân** trước mười hai người nghe.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm xem Quân kể **mấy việc**. **Lượt 2**: **1×**, nghe phần khó và phần thích. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd14-nghe-canh',
        title: 'So, what do you do all day?',
        note: 'Việc nào Quân phải làm? Phần nào khó? Phần nào anh thích nhất?',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: 'So, Quân, you fix computers. What do you do all day?', vi: 'Quân này, bạn sửa máy tính. Cả ngày bạn làm những gì?' },
          { who: 'Quân', voice: 'us-nam', text: 'Well, I look after the repair desk. People bring me their laptops, and I find the problem.', vi: 'À, mình phụ trách bàn sửa chữa. Mọi người mang máy tính tới và mình tìm lỗi.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Is it usually something big?', vi: 'Thường là lỗi lớn à?' },
          { who: 'Quân', voice: 'us-nam', text: "Not really. Most of the time, it's something small. Last week, the laptop was fine. It just needed a new cable.", vi: 'Không hẳn. Phần lớn là chuyện nhỏ. Tuần trước có cái máy chẳng sao cả. Nó chỉ cần dây mới.' },
          { who: 'Nora', voice: 'uk-nu', text: 'What do you have to do every day?', vi: 'Việc gì ngày nào bạn cũng phải làm?' },
          { who: 'Quân', voice: 'us-nam', text: 'I have to call customers and tell them the price. I have to say it in simple words.', vi: 'Mình phải gọi cho khách và báo giá. Mình phải nói bằng từ dễ hiểu.' },
          { who: 'Nora', voice: 'uk-nu', text: 'What about weekends?', vi: 'Còn cuối tuần?' },
          { who: 'Quân', voice: 'us-nam', text: "I don't have to work on Sundays. That's nice.", vi: 'Chủ nhật mình không phải làm. Thế là tốt rồi.' },
          { who: 'Nora', voice: 'uk-nu', text: "And what's the hard part?", vi: 'Còn phần khó là gì?' },
          { who: 'Quân', voice: 'us-nam', text: 'The hard part is lost photos. Sometimes I can\'t get them back, and people are sad.', vi: 'Phần khó là ảnh bị mất. Có lúc mình không lấy lại được, và người ta buồn.' },
          { who: 'Nora', voice: 'uk-nu', text: 'And the best part?', vi: 'Còn phần thích nhất?' },
          { who: 'Quân', voice: 'us-nam', text: 'The best part is the moment when an old laptop turns on again. People smile every time.', vi: 'Phần thích nhất là lúc một cái máy cũ bật lên lại. Lần nào người ta cũng cười.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd14-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Việc chính của Quân là gì?', options: ['Bán máy tính mới', 'Lo bàn sửa chữa', 'Dạy tin học', 'Chụp ảnh cho khách'], correct: 1, why: '"I **look after** the repair desk." look after = lo, phụ trách.' },
          { q: 'Phần lớn máy bị gì?', options: ['Lỗi rất nặng', 'Mất hết ảnh', 'Chuyện nhỏ', 'Hỏng màn hình'], correct: 2, why: '"**Most of the time**, it\'s something small."' },
          { q: 'Ngày nào Quân cũng phải làm gì?', options: ['Gọi báo giá cho khách', 'Đi mua dây và pin mới', 'Đi giao máy tận nhà', 'Viết báo cáo cho chủ'], correct: 0, why: '"I **have to** call customers and tell them the price."' },
          { q: 'Chủ nhật thì sao?', options: ['Quân phải làm nửa ngày', 'Quân làm ở nhà', 'Quân làm muộn hơn', 'Quân được nghỉ'], correct: 3, why: '"I **don\'t have to** work on Sundays." = không phải làm.' },
          { q: 'Phần khó nhất là gì?', options: ['Báo giá', 'Ảnh bị mất', 'Dây bị hỏng', 'Dậy sớm'], correct: 1, why: '"The hard part is **lost photos**."' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['I **have to** call', '/ˈhæftə ˈkɔːl/', 'Âm /v/ thành /f/ trước to. Nghe như "hafta".'],
          ['she **has to** go', '/ˈhæstə ˈɡoʊ/', 'Âm /z/ thành /s/ trước to.'],
          ['I **look after** it', '/lʊk ˈæftər ɪt/', 'Ba từ một nghĩa: lo việc đó. Không phải "nhìn phía sau".'],
          ['**Most of the** time', '/ˈmoʊst əv ðə/', 'Âm t cuối của most dính sang of.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd14-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Phụ trách', spell: 'I look after the repair desk.', answer: 'I look after the repair desk.' },
          { label: 'Phải làm', spell: 'I have to call customers.', answer: 'I have to call customers.' },
          { label: 'Không phải làm', spell: "I don't have to work on Sundays.", answer: "I don't have to work on Sundays.", alt: ['I do not have to work on Sundays.'] },
          { label: 'Phần khó', spell: "What's the hard part?", answer: "What's the hard part?", alt: ['What is the hard part?'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd14-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: lo việc gì, phải làm gì',
    goal: 'Nói trôi 12 cụm câu về công việc, phân biệt phải làm với không cần làm, thường ngày với dạo này.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Đang đi học thì đổi thành việc học: **I have to finish two projects.**', 'Nói cho người ngoài nghề: bỏ từ chuyên môn, dùng **việc** và **kết quả**.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'I look after …', pos: 'mẫu', ipa: '/aɪ ˌlʊk ˈæftər/', vi: 'Mình lo, phụ trách…', ex: 'I look after our website.', exVi: 'Mình phụ trách trang web của bọn mình.', more: 'Cũng dùng cho trông trẻ, chăm người ốm. Người Mỹ hay nói **take care of**.' },
          { w: 'I have to …', pos: 'mẫu', ipa: '/aɪ ˈhæftə/', vi: 'Mình phải…', ex: 'I have to send a report every Friday.', exVi: 'Thứ Sáu nào mình cũng phải gửi báo cáo.', more: 'She / He **has to**. Quá khứ: **had to**.' },
          { w: "I don't have to …", pos: 'mẫu', ipa: '/aɪ ˌdoʊnt ˈhæftə/', vi: 'Mình không cần (phải)…', ex: "I don't have to wear a uniform.", exVi: 'Mình không phải mặc đồng phục.', more: '= không bắt buộc. Cấm thì nói **I can\'t** hoặc **I\'m not allowed to**.' },
          { w: 'most of the time', pos: 'cụm', ipa: '/ˌmoʊst əv ðə ˈtaɪm/', vi: 'phần lớn thời gian', ex: 'Most of the time, I work alone.', exVi: 'Phần lớn thời gian mình làm một mình.' },
          { w: 'at the moment', pos: 'cụm', ipa: '/ət ðə ˈmoʊmənt/', vi: 'dạo này, hiện giờ', ex: "At the moment, I'm making a course for beginners.", exVi: 'Dạo này mình đang làm một khoá học cho người mới.', more: 'Đi với **I\'m + V-ing**. Người Mỹ cũng hay nói **right now**.' },
          { w: 'talk to customers', pos: 'cụm', ipa: '/ˌtɔːk tə ˈkʌstəmərz/', vi: 'nói chuyện với khách hàng', ex: 'I talk to customers every day.', exVi: 'Ngày nào mình cũng nói chuyện với khách hàng.', more: 'Khách trong khách sạn thì gọi là **guests**.' },
          { w: 'in simple words', pos: 'cụm', ipa: '/ɪn ˌsɪmpl ˈwɝːdz/', vi: 'bằng từ dễ hiểu', ex: 'Can you say that in simple words?', exVi: 'Bạn nói điều đó bằng từ dễ hiểu được không?', more: 'Câu nhờ rất hay khi nghe giảng, và cũng là câu để nhờ trợ lý AI.' },
          { w: 'The best part is …', pos: 'mẫu', ipa: '/ðə ˈbest ˌpɑːrt ɪz/', vi: 'Phần thích nhất là…', ex: 'The best part is the people.', exVi: 'Phần thích nhất là con người ở đó.' },
          { w: 'The hard part is …', pos: 'mẫu', ipa: '/ðə ˈhɑːrd ˌpɑːrt ɪz/', vi: 'Phần khó là…', ex: 'The hard part is the first five minutes.', exVi: 'Phần khó là năm phút đầu.', more: 'Nói **việc** khó, đừng nói xấu người khác khi kể về chỗ làm.' },
          { w: 'It takes a lot of time.', pos: 'câu', ipa: '/ɪt ˌteɪks ə ˌlɑːt əv ˈtaɪm/', vi: 'Việc đó mất nhiều thời gian.', ex: 'I edit my own videos. It takes a lot of time.', exVi: 'Mình tự dựng video. Việc đó mất nhiều thời gian.' },
          { w: 'I help people …', pos: 'mẫu', ipa: '/aɪ ˈhelp ˌpiːpl/', vi: 'Mình giúp người ta…', ex: 'I help people learn how to code.', exVi: 'Mình giúp người ta học lập trình.', more: 'help + người + động từ. Cách tả nghề dễ hiểu nhất cho người ngoài.' },
          { w: "In this course, you'll learn how to …", pos: 'mẫu', ipa: '/ɪn ˈðɪs ˌkɔːrs jul ˈlɝːn haʊ tə/', vi: 'Trong khoá này, bạn sẽ học cách…', ex: "In this course, you'll learn how to make short videos.", exVi: 'Trong khoá này, bạn sẽ học cách làm video ngắn.', more: 'Câu mở đầu buổi dạy đầu tiên. Đổi được: In this **video / lesson**.' },
        ],
      },
      { t: 'h', text: '2. Thường ngày hay dạo này?' },
      {
        t: 'table',
        head: ['Ý', 'Nói', 'Ví dụ'],
        rows: [
          ['Việc đều đặn', 'I + động từ', 'I teach two classes a week.'],
          ['Đang làm dạo này', "I'm + V-ing", "I'm teaching three classes this month."],
          ['Bắt buộc', 'I have to + động từ', 'I have to be there at eight.'],
          ['Không bắt buộc', "I don't have to + động từ", "I don't have to come in on Fridays."],
        ],
        caption: 'Đừng dịch "không phải" thành must not. "You must not come" là cấm tới. "You don\'t have to come" là tới hay không cũng được.',
      },
      {
        t: 'phatam',
        id: 'bcd14-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **have to** đọc /hæftə/, và cụm phụ âm cuối trong **helped, first, products**.',
        items: [
          { text: 'I look after our website.', ipa: 'aɪ lʊk æftər aʊər websaɪt', vi: 'look‿after nối liền; website có /t/ cuối' },
          { text: 'I have to call customers.', ipa: 'aɪ hæf tə kɔːl kʌstəmərz', vi: 'have to đọc /hæf tə/; customers có /z/ cuối' },
          { text: "I don't have to work late.", ipa: 'aɪ doʊnt hæf tə wɝːk leɪt', vi: 'work có /k/, late có /t/' },
          { text: 'The best part is the people.', ipa: 'ðə best pɑːrt ɪz ðə piːpl', vi: 'best part: /st/ rồi /p/, đừng nuốt cả hai' },
          { text: 'I help people learn.', ipa: 'aɪ help piːpl lɝːn', vi: 'help people: giữ /p/ một nhịp rồi bật' },
          { text: "You'll learn how to teach.", ipa: 'jul lɝːn haʊ tə tiːtʃ', vi: 'teach kết thúc bằng /tʃ/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'I + động từ, so + kết quả cho người khác.',
            vi: 'Tả nghề bằng ích lợi. Người ngoài nghề hiểu ngay.',
            examples: [
              { en: 'I test apps, so people have fewer problems.', vi: 'Mình thử ứng dụng để người dùng ít gặp lỗi hơn.' },
              { en: 'I answer emails, so customers get help fast.', vi: 'Mình trả lời thư để khách được giúp nhanh.' },
              { en: 'I make short lessons, so busy people can learn.', vi: 'Mình làm bài ngắn để người bận rộn học được.' },
            ],
          },
          {
            formula: 'I / You / We have to … · He / She has to …',
            vi: 'Hỏi và phủ định mượn do: Do you have to…? She doesn\'t have to…',
            examples: [
              { en: 'She has to travel a lot.', vi: 'Cô ấy phải đi lại nhiều.' },
              { en: 'Do you have to work on Saturdays?', vi: 'Thứ Bảy bạn có phải đi làm không?' },
              { en: 'We had to start again.', vi: 'Bọn mình phải làm lại từ đầu.' },
            ],
          },
          {
            formula: 'The best / hard part is + danh từ / V-ing.',
            vi: 'Hai câu này làm bài nói có hồn hơn hẳn.',
            examples: [
              { en: 'The best part is helping people.', vi: 'Phần thích nhất là được giúp người khác.' },
              { en: 'The hard part is starting.', vi: 'Phần khó là lúc bắt đầu.' },
              { en: 'The best part is the free lunch!', vi: 'Phần thích nhất là bữa trưa miễn phí!' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd14-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I look after … · have to / don't have to · The best part is …",
        items: [
          { q: 'Mình phải gọi cho khách mỗi ngày.', hint: 'have to, customers', answers: ['I have to call customers every day.', 'I have to call customers each day.', 'Every day, I have to call customers.', 'I have to call my customers every day.', 'I have to phone customers every day.', 'I have to call the customers every day.'], why: 'have **to** + động từ' },
          { q: 'Cô ấy phải làm muộn tối nay.', hint: 'has to', answers: ['She has to work late tonight.', 'Tonight, she has to work late.', "She's got to work late tonight."], why: 'She **has** to' },
          { q: 'Bạn không cần phải tới sớm.', hint: "don't have to", answers: ["You don't have to come early.", "You don't need to come early.", "You don't have to arrive early.", "You don't have to be early.", "You don't have to get there early.", "You don't have to get here early.", "You don't need to arrive early."], why: 'Không bắt buộc: **don\'t have to**, không dùng mustn\'t.' },
          { q: 'Mình phụ trách trang web.', hint: 'look after', answers: ['I look after the website.', 'I look after our website.', 'I take care of the website.', "I'm in charge of the website.", "I'm responsible for the website.", 'I manage the website.', 'I run the website.', 'I take care of our website.'], why: 'look **after** = lo, phụ trách' },
          { q: 'Phần thích nhất là được giúp người khác.', hint: 'best part', answers: ['The best part is helping people.', 'The best part is helping others.', 'The best part is helping other people.', 'My favorite part is helping people.', 'My favorite part is helping others.', 'The best part is to help people.'], why: 'is + **helping**' },
          { q: 'Trong khoá này, bạn sẽ học cách làm video.', hint: "you'll learn", answers: ["In this course, you'll learn how to make videos.", "In this course, you'll learn how to make a video.", "In this course, you're going to learn how to make videos.", "In this course, you'll learn to make videos.", "You'll learn how to make videos in this course.", "In this course, you're going to learn how to make a video."], why: 'learn **how to** + động từ' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~She have to go.~~ → **She has to go.**',
          '~~I must not work on Sunday.~~ khi muốn nói được nghỉ → **I don\'t have to work on Sunday.**',
          '~~My job is a teacher.~~ → **I\'m a teacher.** hoặc **My job is teaching.**',
          '~~I look after for the website.~~ → **I look after the website.**',
          'Đừng mở đầu bằng tên phòng ban dài. Người nghe cần biết **bạn làm gì cho ai** trước đã.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd14-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & việc của mình trong 1 phút',
    goal: 'Đáp ngay 5 câu hỏi về công việc, rồi tả việc mình làm 45 tới 60 giây cho người ngoài nghề.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Mỗi câu trả lời thêm **một ví dụ nhỏ có thật**: một khách, một lỗi, một buổi.', 'Đang tìm việc hoặc đang học đều nói được. Đổi "work" thành "study" hoặc nói việc bạn **muốn làm**.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **hai ý** về việc thật hoặc việc học của bạn.' },
      {
        t: 'listen',
        id: 'bcd14-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Có câu hỏi việc đều đặn, có câu hỏi dạo này. Nghe kỹ động từ.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'What do you do all day at work?', vi: 'Cả ngày ở chỗ làm bạn làm gì?' },
          { who: '2', voice: 'us-nam', text: 'What are you working on at the moment?', vi: 'Dạo này bạn đang làm gì?' },
          { who: '3', voice: 'uk-nam', text: 'Do you have to work on weekends?', vi: 'Cuối tuần bạn có phải làm không?' },
          { who: '4', voice: 'us-nu', text: "What's the best part of your job?", vi: 'Phần bạn thích nhất trong công việc là gì?' },
          { who: '5', voice: 'uk-nam', text: 'Can you explain your job in one sentence?', vi: 'Bạn giải thích công việc của mình bằng một câu được không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd14-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['I worked there last year.', "I'm at work until six.", 'I write and test code.'], correct: 2, why: 'Hỏi việc đều đặn, nên dùng **hiện tại đơn**.' },
          { q: 'Câu hỏi số 2', options: ["I'm making a new website.", 'I make coffee every morning.', "I'm sitting next to my boss."], correct: 0, why: '"**at the moment**" hỏi việc dạo này: I\'m making…' },
          { q: 'Câu hỏi số 3', options: ['No, I must not work.', "No, I don't have to.", "No, I'm not weekend."], correct: 1, why: 'Đáp gọn: **No, I don\'t (have to).**' },
          { q: 'Câu hỏi số 4', options: ['The office is on the best street.', 'My best friend has a good job.', 'I love it when my students get it.'], correct: 2, why: 'Kể một khoảnh khắc: **I love it when…**' },
          { q: 'Câu hỏi số 5', options: ['I help people fix their phones.', 'It is one very long sentence.', 'My job is explain in the shop.'], correct: 0, why: '**I help people** + động từ: ngắn mà ai cũng hiểu.' },
        ],
      },
      { t: 'h', text: '2. Việc của mình, 45 tới 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Sáu ý',
        steps: [
          { label: 'Một câu dễ hiểu', sub: 'I help people …' },
          { label: 'Việc chính', sub: 'I look after …' },
          { label: 'Việc phải làm', sub: 'Every week, I have to …' },
          { label: 'Dạo này', sub: "At the moment, I'm …" },
          { label: 'Phần khó', sub: 'The hard part is …' },
          { label: 'Phần thích', sub: 'The best part is …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy tả việc ở hiệu sách',
        lines: [
          { who: 'Vy', role: 'a', text: 'I work at a bookshop. I help people find a book they really want to read.', vi: 'Mình làm ở hiệu sách. Mình giúp người ta tìm cuốn sách họ thật sự muốn đọc.' },
          { who: 'Vy', role: 'a', text: 'I look after the online orders. Every morning, I have to check the orders and pack the books.', vi: 'Mình lo đơn hàng trên mạng. Sáng nào mình cũng phải kiểm đơn và gói sách.' },
          { who: 'Vy', role: 'a', text: "At the moment, I'm making short videos for the shop. It takes a lot of time, but it's fun.", vi: 'Dạo này mình đang làm video ngắn cho hiệu sách. Mất nhiều thời gian nhưng vui.' },
          { who: 'Vy', role: 'a', text: "The hard part is the phone. It rings all day! But I don't have to work on Mondays, and that's when I film.", vi: 'Phần khó là điện thoại. Nó reo cả ngày! Nhưng thứ Hai mình không phải làm, và đó là lúc mình quay.' },
          { who: 'Vy', role: 'a', text: 'The best part is when a customer comes back and says, "I loved that book. What\'s next?"', vi: 'Phần thích nhất là khi khách quay lại và nói: "Mình mê cuốn đó. Giờ đọc gì tiếp?"' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd14-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me about your job or your studies. What do you do, what do you have to do, and what is the best part?',
          'What are you working on at the moment?',
          'Explain your job to a ten-year-old child. Use simple words.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: mở đầu buổi dạy đầu tiên' },
      {
        t: 'examples',
        items: [
          { en: "Hi, I'm Vy. I help people make short videos with a phone.", vi: 'Chào bạn, mình là Vy. Mình giúp mọi người làm video ngắn bằng điện thoại.' },
          { en: "In this course, you'll learn how to film, edit and share a one-minute video.", vi: 'Trong khoá này, bạn sẽ học cách quay, dựng và chia sẻ một video một phút.' },
          { en: "You don't have to buy anything. Your phone is all you need.", vi: 'Bạn không phải mua gì cả. Chỉ cần điện thoại của bạn thôi.' },
        ],
      },
      { t: 'p', text: 'Lệnh cho trợ lý AI: **"Explain this in simple words."**, **"Write a short message to my customer."**, **"Give me three examples."**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd14-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 14',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 9 tới Ngày 13.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd14-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Chủ nhật bạn được nghỉ:', options: ["I must not work on Sundays.", "I don't have to work on Sundays.", "I haven't to work on Sundays."], correct: 1, why: 'Không bắt buộc: **don\'t have to**.' },
          { q: 'Anh ấy bắt buộc phải mặc đồng phục:', options: ['He has to wear a uniform.', 'He have to wear a uniform.', 'He has to wears a uniform.'], correct: 0, why: 'He **has to** + nguyên mẫu.' },
          { q: 'Hỏi dạo này bạn mình đang làm gì:', options: ['What do you working on at the moment?', 'What did you work on at the moment?', 'What are you working on at the moment?'], correct: 2, why: '**are you working** + at the moment' },
          { q: '"I look after the website." nghĩa là:', options: ['Mình lo phần trang web', 'Mình xem trang web sau', 'Mình đang tìm trang web'], correct: 0, why: 'look **after** = lo. look **for** = tìm.' },
          { q: '(Ôn Ngày 13) Bạn đau đầu và muốn về:', options: ['I am headache. Can I home early?', 'I have a headache. Can I go home early?', 'I have headache. Can I go to home early?'], correct: 1, why: '**have a** headache, **go home**' },
          { q: '(Ôn Ngày 12) Việc mới thú vị hơn việc cũ:', options: ['My new job is interestinger than my old one.', 'My new job is most interesting than my old one.', 'My new job is more interesting than my old one.'], correct: 2, why: '**more** interesting **than**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd14-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'I ___ to finish this by five.', hint: 'phải', answers: ['have', 'need'], why: '**have** to. need to cũng đúng.' },
          { q: 'Most ___ the time, I work with two other people.', hint: 'giới từ', answers: ['of'], why: 'most **of** the time' },
          { q: "At the moment, I'm ___ for a new job.", hint: 'look, tìm', answers: ['looking'], why: "I'm **looking** for…" },
          { q: 'The hard ___ is the first week.', hint: 'phần', answers: ['part', 'bit', 'thing'], why: 'the hard **part**' },
          { q: '(Ôn Ngày 13) You ___ get some rest.', hint: 'nên', answers: ['should', 'need to', 'have to', 'must'], why: '**should** = nên. Các từ kia mạnh hơn.' },
          { q: '(Ôn Ngày 11) It costs ___ two million dong.', hint: 'khoảng', answers: ['about', 'around'], why: '**about** two million' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd14-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Phần khó là lúc bắt đầu.', hint: 'hard part, start', answers: ['The hard part is starting.', 'The hard part is the start.', 'The hard part is getting started.', 'The hard part is the beginning.', 'The hardest part is starting.', 'The hardest part is getting started.', 'The difficult part is starting.'] },
          { q: 'Giải thích cái này bằng từ dễ hiểu. (lệnh cho máy)', hint: 'explain, simple', answers: ['Explain this in simple words.', 'Explain it in simple words.', 'Explain this in easy words.', 'Explain this in simpler words.', 'Explain this in simple terms.'] },
          { q: 'Việc đó mất nhiều thời gian.', hint: 'take', answers: ['It takes a lot of time.', 'It takes a long time.', 'That takes a lot of time.', 'That takes a long time.', 'It takes lots of time.', 'It takes much time.'] },
          { q: 'Thứ Bảy bạn có phải làm không?', hint: 'have to', answers: ['Do you have to work on Saturdays?', 'Do you have to work on Saturday?', 'Do you need to work on Saturdays?', 'Do you need to work on Saturday?', 'Do you have to work Saturdays?'] },
          { q: '(Ôn Ngày 9) Mình đang tìm bến xe buýt.', hint: 'look for, bus stop', answers: ["I'm looking for the bus stop.", "I'm looking for a bus stop.", "I'm looking for the bus station.", "I'm looking for a bus station.", "I'm trying to find the bus stop."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd14-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Phải làm', spell: 'She has to answer a lot of emails.', answer: 'She has to answer a lot of emails.' },
          { label: 'Dạo này', spell: "At the moment, I'm making a course.", answer: "At the moment, I'm making a course.", alt: ['At the moment, I am making a course.'] },
          { label: 'Giúp ai', spell: 'I help people learn how to code.', answer: 'I help people learn how to code.' },
          { label: 'Phần thích', spell: 'The best part is the people.', answer: 'The best part is the people.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 15 là ngày **ôn và nói**: giới thiệu một món đồ hoặc công việc của bạn trong 75 giây. Tối nay chọn một trong hai và ghi năm từ khoá.'] },
    ],
  },
];
