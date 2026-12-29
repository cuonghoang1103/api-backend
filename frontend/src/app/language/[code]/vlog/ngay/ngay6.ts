/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 6: mở một bài dạy. Học gì, cần gì trước, mấy phần, học thế nào cho kịp.
 * Ngày 1 mở video để giữ người xem; ngày này mở bài để người học biết mình có theo được không.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld6-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_6: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld6-nghe',
    kind: 'listening',
    title: 'Nghe: phút đầu của bài một',
    goal: 'Nghe lời mở của một bài dạy và ghi được bài có mấy phần, cần chuẩn bị gì.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói một mẹo nhỏ trong **30 giây** từ ba từ khoá, có một câu "In other words, …".',
          'Hôm nay bạn mở một **bài dạy** trong 60 giây: học gì, cần gì, đi qua mấy phần.',
          'Người học hỏi thầm: "Mình có theo nổi không?". Phút đầu là để trả lời câu đó.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['woman-teacher', 'laptop', 'clipboard', 'books'],
        caption: '**Trinh** quay bài một của khoá "Git for Beginners". **Ivy** học thử, vừa xem vừa gọi điện góp ý. Git là công cụ lưu lại từng phiên bản của bài bạn làm.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, ghi **ba phần** của bài. **Lượt 2**: **1×**, ghi những thứ cần có và **không** cần có. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld6-nghe-canh',
        title: 'Lesson one, take one',
        note: 'Ivy lo điều gì trước khi bắt đầu?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "Hi, and welcome to lesson one. In this lesson, we're going to cover three things.", vi: 'Chào bạn, chào mừng tới bài một. Trong bài này mình sẽ đi qua ba thứ.' },
          { who: 'Trinh', voice: 'us-nu', text: "First, what Git is. Second, why people use it. And third, how to save your first version.", vi: 'Thứ nhất, Git là gì. Thứ hai, vì sao người ta dùng nó. Và thứ ba, cách lưu phiên bản đầu tiên.' },
          { who: 'Ivy', voice: 'uk-nu', text: "Can I stop you there? I've never written any code. Will I be lost?", vi: 'Mình ngắt chút nhé? Mình chưa viết mã bao giờ. Mình có bị lạc không?' },
          { who: 'Trinh', voice: 'us-nu', text: "Good point. I'll add that. You don't need any experience. If you can save a file, you can do this.", vi: 'Ý hay. Mình sẽ thêm câu đó. Bạn không cần kinh nghiệm gì. Lưu được một tệp là làm được cái này.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'That helps a lot. What do I need, then?', vi: 'Nghe thế đỡ lo hẳn. Vậy mình cần gì?' },
          { who: 'Trinh', voice: 'us-nu', text: "Just a laptop and about fifteen minutes. Before we start, make sure you've installed Git. The link is below the video.", vi: 'Chỉ cần máy tính và khoảng mười lăm phút. Trước khi bắt đầu, nhớ kiểm xem đã cài Git chưa. Đường dẫn ở dưới video.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'And if you go too fast?', vi: 'Nhỡ bạn nói nhanh quá thì sao?' },
          { who: 'Trinh', voice: 'us-nu', text: "Feel free to pause the video anytime. We'll take it one step at a time.", vi: 'Cứ thoải mái dừng video bất cứ lúc nào. Mình đi từng bước một.' },
          { who: 'Ivy', voice: 'uk-nu', text: "Now I feel ready. And I don't even like computers!", vi: 'Giờ mình thấy sẵn sàng rồi. Mà mình còn chẳng thích máy tính!' },
          { who: 'Trinh', voice: 'us-nu', text: "Perfect. Let's start with the basics.", vi: 'Tuyệt. Mình bắt đầu từ những thứ cơ bản nhé.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld6-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Phần thứ ba của bài là gì?', options: ['Git là gì', 'Vì sao người ta dùng Git', 'Cách cài Git trên điện thoại', 'Cách lưu phiên bản đầu tiên'], correct: 3, why: '"And **third**, how to save your first version."' },
          { q: 'Ivy lo gì?', options: ['Cô chưa viết mã bao giờ', 'Máy tính của cô quá cũ rồi', 'Khoá học đắt', 'Bài học dài quá'], correct: 0, why: '"I\'ve **never written any code**. Will I be lost?"' },
          { q: 'Theo Trinh, ai học được bài này?', options: ['Ai học lập trình một năm', 'Ai lưu được một tệp', 'Chỉ lập trình viên', 'Ai có máy mới'], correct: 1, why: '"**If you can save a file**, you can do this."' },
          { q: 'Trước khi bắt đầu cần làm gì?', options: ['Tạo một kênh', 'Xem lại bài trước', 'Cài Git', 'Đăng ký và trả tiền'], correct: 2, why: '"Make sure you\'ve **installed Git**."' },
          { q: 'Nếu theo không kịp thì sao?', options: ['Cứ dừng video lại', 'Gọi điện cho Trinh', 'Bỏ qua phần đó', 'Học lại từ bài đầu tiên'], correct: 0, why: '"**Feel free to pause** the video anytime."' },
        ],
      },
      { t: 'h', text: '2. Đánh số cho người học' },
      {
        t: 'table',
        head: ['Vai trò', 'Nói', 'Ghi chú'],
        rows: [
          ['Nói có mấy phần', "We're going to cover three things.", 'Nói con số trước, người nghe tự đếm theo.'],
          ['Đánh số', 'First, … Second, … And third, …', 'Đọc rõ đuôi: first /fɝːst/, third /θɝːd/.'],
          ['Hỏi mở từng phần', 'So, what is Git?', 'Dùng câu hỏi làm tiêu đề nói.'],
          ['Chuyển phần', "That's part one. Now, part two.", 'Nghỉ hai giây trước khi sang phần mới.'],
        ],
        caption: 'Trong một danh sách ý, nói **what Git is**, **why people use it**, **how to save**: sau what, why là trật tự câu thường, không đảo.',
      },
      {
        t: 'dictation',
        id: 'vld6-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Mấy phần', spell: "In this lesson, we're going to cover three things.", answer: "In this lesson, we're going to cover three things.", alt: ['In this lesson, we are going to cover three things.', 'In this lesson, we are going to cover 3 things.', "In this lesson, we're going to cover 3 things."] },
          { label: 'Không cần', spell: "You don't need any experience.", answer: "You don't need any experience.", alt: ['You do not need any experience.'] },
          { label: 'Dừng thoải mái', spell: 'Feel free to pause the video anytime.', answer: 'Feel free to pause the video anytime.', alt: ['Feel free to pause the video any time.'] },
          { label: 'Cơ bản', spell: "Let's start with the basics.", answer: "Let's start with the basics.", alt: ['Let us start with the basics.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld6-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: học gì, cần gì, đi thế nào',
    goal: 'Nói trôi 12 cụm câu mở bài dạy, liệt kê được các phần bằng what, why, how.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Giơ ngón tay khi đếm **first, second, third**. Tay giúp bạn không bỏ sót phần nào.', 'Giọng mở bài nên **ấm và chậm**. Người học đang quyết định có tin bạn không.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "We're going to cover three things.", pos: 'câu', ipa: '/wɪr ˌɡoʊɪŋ tə ˌkʌvər ˌθriː ˈθɪŋz/', vi: 'Mình sẽ đi qua ba thứ.', ex: "Today, we're going to cover three things.", exVi: 'Hôm nay mình sẽ đi qua ba thứ.', more: 'cover a topic = nói tới, dạy tới. Nhiều hơn ba phần thì nên tách bài.' },
          { w: "You don't need any experience.", pos: 'câu', ipa: '/ju ˌdoʊnt ˌniːd ˌeni ɪkˈspɪriəns/', vi: 'Bạn không cần kinh nghiệm gì.', ex: "You don't need any experience to join.", exVi: 'Bạn không cần kinh nghiệm gì để tham gia.', more: 'experience nghĩa này không đếm được, không có -s.' },
          { w: 'Before we start, …', pos: 'mẫu', ipa: '/bɪˈfɔːr wi ˌstɑːrt/', vi: 'Trước khi bắt đầu,…', ex: 'Before we start, open your laptop.', exVi: 'Trước khi bắt đầu, hãy mở máy tính ra.' },
          { w: "Let's start with the basics.", pos: 'câu', ipa: '/lets ˌstɑːrt wɪð ðə ˈbeɪsɪks/', vi: 'Bắt đầu từ những thứ cơ bản nhé.', ex: "Let's start with the basics: what is a file?", exVi: 'Bắt đầu từ những thứ cơ bản nhé: tệp là gì?', more: 'the **basics**, luôn có -s.' },
          { w: 'Feel free to pause the video.', pos: 'câu', ipa: '/ˌfiːl ˌfriː tə ˈpɔːz ðə ˌvɪdioʊ/', vi: 'Cứ thoải mái dừng video.', ex: 'Feel free to pause the video and try it.', exVi: 'Cứ thoải mái dừng video và làm thử.', more: 'pause /pɔːz/. Feel free to ask = cứ hỏi tự nhiên.' },
          { w: 'one step at a time', pos: 'cụm', ipa: '/ˌwʌn ˈstep ət ə ˌtaɪm/', vi: 'từng bước một', ex: "Don't worry. We'll go one step at a time.", exVi: 'Đừng lo. Mình đi từng bước một.' },
          { w: "It's easier than it sounds.", pos: 'câu', ipa: '/ɪts ˈiːziər ðən ɪt ˌsaʊndz/', vi: 'Dễ hơn bạn tưởng khi nghe tên.', ex: 'The name is scary, but it\'s easier than it sounds.', exVi: 'Cái tên nghe sợ, nhưng dễ hơn bạn tưởng.', more: 'Tránh nói "It\'s very easy": người chưa làm được sẽ thấy mình kém.' },
          { w: "If you're new to …", pos: 'mẫu', ipa: '/ɪf jər ˈnuː tə/', vi: 'Nếu bạn mới làm quen với…', ex: "If you're new to video, start with your phone.", exVi: 'Nếu bạn mới làm quen với video thì bắt đầu bằng điện thoại.', more: 'to ở đây là giới từ: new to **coding**, V-ing.' },
          { w: 'Last time, we talked about …', pos: 'mẫu', ipa: '/ˌlæst ˈtaɪm wi ˌtɔːkt əˌbaʊt/', vi: 'Lần trước mình nói về…', ex: 'Last time, we talked about files. Today, folders.', exVi: 'Lần trước mình nói về tệp. Hôm nay là thư mục.', more: 'Nối bài cũ sang bài mới trong một câu.' },
          { w: "By now, you should have …", pos: 'mẫu', ipa: '/baɪ ˈnaʊ jə ʃəd ˌhæv/', vi: 'Tới lúc này bạn phải có…', ex: 'By now, you should have two files on your screen.', exVi: 'Tới lúc này trên màn hình bạn phải có hai tệp.', more: 'Câu kiểm tra giúp người học tự biết mình có theo kịp không.' },
          { w: 'keep it open', pos: 'cụm', ipa: '/ˌkiːp ɪt ˈoʊpən/', vi: 'cứ để nó mở', ex: "Open the first file and keep it open.", exVi: 'Mở tệp đầu tiên ra và cứ để nó mở.', more: 'Một thứ thì **it**, nhiều thứ thì **them**: keep them open.' },
          { w: 'Are you ready?', pos: 'câu', ipa: '/ər jə ˈredi/', vi: 'Bạn sẵn sàng chưa?', ex: "Are you ready? Let's build something.", exVi: 'Bạn sẵn sàng chưa? Mình làm một thứ gì đó nhé.' },
        ],
      },
      { t: 'h', text: '2. Biến câu hỏi thành tên phần' },
      {
        t: 'table',
        head: ['Câu hỏi', 'Tên phần trong lời mở', 'Lỗi hay gặp'],
        rows: [
          ['What is Git?', 'what Git **is**', '~~what is Git~~ khi đứng sau "we\'ll learn"'],
          ['Why do people use it?', 'why people **use** it', '~~why do people use it~~'],
          ['How does it work?', 'how it **works**', '~~how does it work~~'],
          ['How do I save it?', 'how **to save** it', 'how to + nguyên mẫu, gọn nhất'],
        ],
        caption: "We'll learn what Git is, why people use it and how to save your work. Câu hỏi nằm **trong** câu khác thì bỏ do, does và trả lại trật tự thường.",
      },
      {
        t: 'phatam',
        id: 'vld6-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: đuôi **-s** của danh sách (things, basics, steps) và cụm **/θr/** trong three.',
        items: [
          { text: "We'll cover three things.", ipa: 'wil kʌvər θriː θɪŋz', vi: 'three: đầu lưỡi giữa răng rồi cuốn /r/ ngay' },
          { text: "Let's start with the basics.", ipa: 'lets stɑːrt wɪð ðə beɪsɪks', vi: 'basics: /beɪ/, kết thúc bằng /ks/' },
          { text: 'One step at a time.', ipa: 'wʌn step ət ə taɪm', vi: 'step‿at‿a nối liền' },
          { text: 'Feel free to pause.', ipa: 'fiːl friː tə pɔːz', vi: 'pause có /z/, khác pose /poʊz/' },
          { text: "It's easier than it sounds.", ipa: 'ɪts iːziər ðən ɪt saʊndz', vi: 'sounds có /ndz/ cuối' },
          { text: 'How does it work?', ipa: 'haʊ dəz ɪt wɝːk', vi: 'does‿it nối liền; sức vào work' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "In this lesson, we're going to cover …: …, … and ….",
            vi: 'Con số trước, danh sách sau.',
            examples: [
              { en: "In this lesson, we're going to cover two things: what a server is and how it works.", vi: 'Trong bài này mình đi qua hai thứ: máy chủ là gì và nó chạy thế nào.' },
              { en: "First, why sleep matters. Second, how to sleep better.", vi: 'Thứ nhất, vì sao giấc ngủ quan trọng. Thứ hai, làm sao ngủ ngon hơn.' },
              { en: "We'll see what went wrong and how to fix it.", vi: 'Mình sẽ xem cái gì đã hỏng và cách sửa.' },
            ],
          },
          {
            formula: "You don't need …. Just …",
            vi: 'Gỡ nỗi lo trước, rồi nói thứ cần thật.',
            examples: [
              { en: "You don't need a new laptop. Just a browser.", vi: 'Bạn không cần máy mới. Chỉ cần trình duyệt.' },
              { en: "You don't need to be good at math.", vi: 'Bạn không cần giỏi toán.' },
              { en: "You don't need to write anything down. The notes are below.", vi: 'Bạn không cần ghi gì. Ghi chú ở bên dưới.' },
            ],
          },
          {
            formula: "Before + V-ing, make sure you've + V3 …",
            vi: 'Việc phải xong trước khi bắt đầu.',
            examples: [
              { en: "Before starting, make sure you've saved your work.", vi: 'Trước khi bắt đầu, nhớ kiểm xem đã lưu bài chưa.' },
              { en: "Before recording, make sure you've closed the window.", vi: 'Trước khi quay, nhớ kiểm xem đã đóng cửa sổ chưa.' },
              { en: "Before watching this, make sure you've finished lesson one.", vi: 'Trước khi xem bài này, nhớ học xong bài một đã.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld6-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "cover … things · what it is / how it works · before + V-ing",
        items: [
          { q: 'Trong bài này mình sẽ đi qua hai thứ.', hint: 'cover', answers: ["In this lesson, we're going to cover two things.", "In this lesson, we'll cover two things.", "We're going to cover two things in this lesson.", "In this lesson, I'm going to cover two things.", "In this lesson, I'll cover two things.", "We'll cover two things in this lesson."], why: '**cover** two things' },
          { q: 'Mình sẽ học nó chạy thế nào.', hint: "we'll learn, work", answers: ["We'll learn how it works.", "We're going to learn how it works.", "I'll learn how it works.", "I'm going to learn how it works."], why: 'how **it works**, không có does' },
          { q: 'Bạn không cần giỏi tiếng Anh.', hint: 'need, be good at', answers: ["You don't need to be good at English.", "You don't have to be good at English.", "You don't need to speak good English.", "You don't need good English."], why: "don't need **to be** good **at**" },
          { q: 'Trước khi quay, tắt điện thoại đi.', hint: 'before, record', answers: ['Before recording, turn off your phone.', 'Before you record, turn off your phone.', 'Turn off your phone before recording.', 'Turn off your phone before you record.', 'Before recording, turn your phone off.', 'Before you start recording, turn off your phone.', 'Before filming, turn off your phone.', 'Before you film, turn off your phone.', 'Turn off your phone before you start recording.', 'Before we record, turn off your phone.', 'Before you record, turn your phone off.'], why: 'before + **recording**' },
          { q: 'Mình đi từng bước một.', hint: 'at a time', answers: ["We'll go one step at a time.", "We'll take it one step at a time.", "Let's go one step at a time.", "Let's take it one step at a time.", "We're going to go one step at a time.", "I'll go one step at a time.", 'We go one step at a time.'], why: 'one step **at a time**' },
          { q: 'Nó dễ hơn bạn tưởng khi nghe tên.', hint: 'sound', answers: ["It's easier than it sounds.", "It's easier than you think.", "This is easier than it sounds.", "It's much easier than it sounds.", "It's a lot easier than it sounds."], why: 'easier than **it sounds**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~We will learn what is Git.~~ → **We\'ll learn what Git is.**',
          '~~Before start, …~~ → **Before we start, …** hoặc **Before starting, …**',
          '~~We will cover about three things.~~ → **We\'ll cover three things.** cover không cần about.',
          '~~You don\'t need experiences.~~ → **You don\'t need any experience.**',
          'Đừng xin lỗi vì tiếng Anh ở phút đầu. Hãy nói cho người học biết **họ sẽ làm được gì**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld6-tu-noi',
    kind: 'speaking',
    title: 'Trấn an người học & mở bài 60 giây',
    goal: 'Đáp ngay 5 nỗi lo của người học, rồi quay lời mở 60 giây cho bài dạy của bạn.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **lời mở 60 giây** cho một bài dạy thật của bạn.', 'Giữ đề tài này tới Ngày 12. Mỗi ngày thêm một mảnh là đủ một bài hoàn chỉnh.'] },
      { t: 'h', text: '1. Năm nỗi lo của người học' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp sao cho người ta **muốn học tiếp**.' },
      {
        t: 'listen',
        id: 'vld6-hoi-bat-ngo',
        title: 'Five worried students',
        note: 'Trả lời ngắn, cụ thể. Đừng chỉ nói "Don\'t worry".',
        lines: [
          { who: '1', voice: 'uk-nam', text: "I'm forty-two. Isn't it too late to start?", vi: 'Tôi bốn mươi hai tuổi. Bắt đầu có muộn quá không?' },
          { who: '2', voice: 'us-nu', text: 'What do I need before the first lesson?', vi: 'Trước bài đầu tiên tôi cần gì?' },
          { who: '3', voice: 'uk-nu', text: 'What if I miss a lesson?', vi: 'Nếu tôi lỡ một bài thì sao?' },
          { who: '4', voice: 'us-nam', text: 'How many lessons are there?', vi: 'Có bao nhiêu bài?' },
          { who: '5', voice: 'uk-nam', text: 'What will I be able to do at the end?', vi: 'Học xong tôi làm được gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld6-dap-nao',
        title: 'Lời đáp nào làm người học yên tâm? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, but you can try it anyway, I guess.', 'Not at all. One of my students is sixty.', 'I am twenty-six.'], correct: 1, why: 'Trả lời thẳng rồi đưa **một ví dụ thật**.' },
          { q: 'Câu số 2', options: ['Just a laptop and a free hour.', 'You need to know everything about computers first.', 'The first lesson is on Monday.'], correct: 0, why: '**Just …** nghe nhẹ nhàng, và cụ thể.' },
          { q: 'Câu số 3', options: ['Then you must start again from lesson one.', 'I miss my family, too.', 'No problem. You can watch it later.'], correct: 2, why: 'miss a lesson = **lỡ** một bài, không phải nhớ.' },
          { q: 'Câu số 4', options: ['Each lesson starts at eight in the evening.', 'Eight. Each one is about ten minutes.', 'It costs eight dollars.'], correct: 1, why: 'Con số, rồi **độ dài mỗi bài**.' },
          { q: 'Câu số 5', options: ["You'll be able to save and share your work.", 'The end of the course is in the middle of June.', 'You will finish it.'], correct: 0, why: 'Hỏi kết quả: **You\'ll be able to** + việc làm được.' },
        ],
      },
      { t: 'h', text: '2. Mở bài dạy, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Chào, nối bài', sub: 'Welcome to lesson … Last time, we …' },
          { label: 'Mấy phần', sub: "We're going to cover … First, … Second, …" },
          { label: 'Không cần gì', sub: "You don't need … Just …" },
          { label: 'Chuẩn bị', sub: "Before we start, make sure you've …" },
          { label: 'Trấn an, vào bài', sub: "Feel free to pause. Let's start with the basics." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Oscar mở bài dạy luộc trứng',
        lines: [
          { who: 'Oscar', role: 'examiner', text: "Hello, and welcome to lesson two. Last time, we talked about knives. Today, it's eggs.", vi: 'Xin chào, chào mừng tới bài hai. Lần trước mình nói về dao. Hôm nay là trứng.' },
          { who: 'Oscar', role: 'examiner', text: "We're going to cover three things: how to choose fresh eggs, how long to boil them, and why they sometimes break.", vi: 'Mình sẽ đi qua ba thứ: cách chọn trứng tươi, luộc bao lâu, và vì sao trứng đôi khi bị nứt.' },
          { who: 'Oscar', role: 'examiner', text: "You don't need to be a good cook. If you can boil water, you can do this.", vi: 'Bạn không cần nấu ăn giỏi. Đun được nước sôi là làm được.' },
          { who: 'Oscar', role: 'examiner', text: "Before we start, make sure you've got four eggs, a pan and a clock. Why four? Because we're going to eat them at the end.", vi: 'Trước khi bắt đầu, nhớ kiểm xem đã có bốn quả trứng, một cái nồi và một cái đồng hồ chưa. Sao lại bốn? Vì cuối bài mình ăn luôn.' },
          { who: 'Oscar', role: 'examiner', text: "Feel free to pause the video while your water gets hot. Are you ready? Let's start with the basics.", vi: 'Cứ thoải mái dừng video trong lúc chờ nước nóng. Sẵn sàng chưa? Bắt đầu từ những thứ cơ bản nhé.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld6-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Open your lesson in 60 seconds. Say what you will cover, what students need, and what they do not need.',
          'A student says: I am not good with computers. What do you say?',
          'Start lesson two. In one or two sentences, remind students what they learned last time.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: viết phần mô tả bài học' },
      {
        t: 'examples',
        items: [
          { en: 'Lesson 1: what Git is, why people use it, and how to save your first version.', vi: 'Bài 1: Git là gì, vì sao người ta dùng nó, và cách lưu phiên bản đầu tiên.' },
          { en: 'You need: a laptop, Git, and fifteen minutes. No coding experience needed.', vi: 'Cần có: máy tính, Git, và mười lăm phút. Không cần biết viết mã.' },
          { en: 'Is anything missing from this introduction for a complete beginner?', vi: 'Lời mở này còn thiếu gì với người hoàn toàn mới không? (câu nhờ trợ lý AI)' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld6-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 6',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1 tới Ngày 5.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld6-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Báo nội dung bài:', options: ["We'll learn what is a server.", "We'll learn what does a server is.", "We'll learn what a server is."], correct: 2, why: 'what **a server is**' },
          { q: 'Trước khi ăn, rửa tay:', options: ['Before eating, wash your hands.', 'Before eat, you wash your hands.', 'Before to eat, wash your hands.'], correct: 0, why: 'before + **V-ing**' },
          { q: 'Bảo người học cứ hỏi tự nhiên:', options: ['Feel free asking me questions.', 'Feel free to ask questions.', 'Feel freely to ask me questions.'], correct: 1, why: 'Feel free **to ask**' },
          { q: 'Bài có hai phần:', options: ["We're going to cover about two part.", "We're going cover to two things.", "We're going to cover two things."], correct: 2, why: '**cover** + danh từ, không có about' },
          { q: '(Ôn Ngày 5) Nói mục đích của việc quay chậm:', options: ['I film slowly so that you can see.', 'I film slowly so that you to see it.', 'I film slowly for you can see it.'], correct: 0, why: '**so that you can**' },
          { q: '(Ôn Ngày 2) Kênh dành cho người mới vẽ:', options: ["It's for the people who is new to drawing.", "It's for people who are new to drawing.", "It's for people who are new to draw."], correct: 1, why: 'people who **are** new to **drawing**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld6-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "Let's start with the ___.", hint: 'những thứ cơ bản', answers: ['basics', 'easy part', 'easy one'], why: 'the **basics**' },
          { q: "Slow down. We'll go one step at a ___.", hint: 'từng bước một', answers: ['time'], why: 'one step at a **time**' },
          { q: "Before we start, make ___ you've saved your work.", hint: 'kiểm cho chắc', answers: ['sure', 'certain'], why: 'make **sure**' },
          { q: "I'll show you how the app ___.", hint: 'work', answers: ['works'], why: 'how the app **works**: có -s, không có does' },
          { q: '(Ôn Ngày 5) In other ___, you can do it for free.', hint: 'nói cách khác', answers: ['words'], why: 'in other **words**' },
          { q: "(Ôn Ngày 1) By the end of this lesson, you'll be ___ to read it.", hint: 'có thể', answers: ['able'], why: 'be **able** to' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld6-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Bạn không cần kinh nghiệm gì.', hint: 'need', answers: ["You don't need any experience.", "You don't need experience.", 'You need no experience.', 'No experience needed.', "You don't have to have any experience."] },
          { q: 'Cứ thoải mái dừng video.', hint: 'feel free', answers: ['Feel free to pause the video.', 'Feel free to stop the video.', 'Feel free to pause.', 'Please feel free to pause the video.', 'Feel free to pause this video.'] },
          { q: 'Lần trước mình nói về tệp.', hint: 'last time', answers: ['Last time, we talked about files.', 'Last time, I talked about files.', 'We talked about files last time.', 'I talked about files last time.', 'Last time, we discussed files.'] },
          { q: 'Mình sẽ học Git là gì và vì sao người ta dùng nó.', hint: 'what, why', answers: ["We'll learn what Git is and why people use it.", "We're going to learn what Git is and why people use it.", "We will learn what Git is and why people are using it."] },
          { q: '(Ôn Ngày 5) Chỗ này rất quan trọng.', hint: 'part', answers: ['This part is really important.', 'This part is very important.', 'This is really important.', 'This is very important.', 'This part is so important.', 'This bit is really important.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld6-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Chuẩn bị', spell: "Make sure you've finished lesson one.", answer: "Make sure you've finished lesson one.", alt: ['Make sure you have finished lesson one.', "Make sure you've finished lesson 1."] },
          { label: 'Nội dung', spell: "We'll see what went wrong and how to fix it.", answer: "We'll see what went wrong and how to fix it.", alt: ['We will see what went wrong and how to fix it.'] },
          { label: 'Trấn an', spell: "It's easier than it sounds.", answer: "It's easier than it sounds.", alt: ['It is easier than it sounds.'] },
          { label: 'Kiểm tra', spell: 'By now, you should have two files on your screen.', answer: 'By now, you should have two files on your screen.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 7: **giảng một khái niệm** bằng định nghĩa ngắn, một phép ví von và một ví dụ. Tối nay chọn một từ khó trong đề tài của bạn.'] },
    ],
  },
];
