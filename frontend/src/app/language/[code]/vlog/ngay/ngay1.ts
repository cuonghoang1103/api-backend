/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 1: mở và kết video. Câu móc, lời hứa, vào thẳng; kết một câu.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld1-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_1: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld1-nghe',
    kind: 'listening',
    title: 'Nghe: mười giây đầu nói gì?',
    goal: 'Nghe hai bản mở đầu của cùng một video và nhận ra vì sao bản sau giữ được người xem.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: chào và nói tên, việc bạn làm, trong **15 giây**. Nói to.',
          'Hôm nay bạn mở được một video trong **15 giây**: một câu móc, một lời hứa, rồi vào bài.',
          'Bạn cũng kết được trong **10 giây**, không phải nói "ờ… vậy thôi nha".',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['video-camera', 'laptop', 'hourglass-not-done', 'woman-technologist'],
        caption: '**Trinh** là lập trình viên web ở Quy Nhơn, có một kênh nhỏ dạy những thứ cơ bản cho người mới. **Kiệt**, đồng nghiệp của cô, cầm máy và góp ý rất thẳng.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm chỗ Kiệt bảo dừng. **Lượt 2**: **1×**, so bản đầu với bản sau. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld1-nghe-canh',
        title: 'The first ten seconds',
        note: 'Bản mở đầu thứ hai khác bản thứ nhất ở câu nào?',
        lines: [
          { who: 'Kiệt', voice: 'us-nam', text: 'OK, play me the first version.', vi: 'Rồi, bật bản đầu cho mình nghe.' },
          { who: 'Trinh', voice: 'us-nu', text: 'Hello everyone. Welcome back to my channel. Today is a beautiful day, and I hope you are all doing well.', vi: 'Xin chào mọi người. Mừng bạn quay lại kênh của mình. Hôm nay trời đẹp, và mình mong tất cả đều khoẻ.' },
          { who: 'Kiệt', voice: 'us-nam', text: "Stop. That's ten seconds, and I still don't know what the video is about.", vi: 'Dừng. Mười giây rồi mà mình vẫn chưa biết video nói về gì.' },
          { who: 'Trinh', voice: 'us-nu', text: 'Ouch. OK, how about this? Have you ever lost a whole day of work because you saved over a file?', vi: 'Đau thật. Được, thế này thì sao? Có bao giờ bạn mất cả ngày làm việc vì lưu đè lên một tệp chưa?' },
          { who: 'Kiệt', voice: 'us-nam', text: 'Yes! Last week! Now I want to know more.', vi: 'Có! Tuần trước luôn! Giờ thì mình muốn nghe tiếp.' },
          { who: 'Trinh', voice: 'us-nu', text: "By the end of this video, you'll be able to go back to any version of your work.", vi: 'Hết video này, bạn sẽ quay lại được bất kỳ phiên bản nào của bài mình làm.' },
          { who: 'Kiệt', voice: 'us-nam', text: "That's a clear promise. Then what?", vi: 'Lời hứa rõ đấy. Rồi sao nữa?' },
          { who: 'Trinh', voice: 'us-nu', text: "It's free, and it only takes five minutes. Let's jump right in.", vi: 'Nó miễn phí và chỉ mất năm phút. Vào luôn nhé.' },
          { who: 'Kiệt', voice: 'us-nam', text: "Much better. I'd keep watching. And the ending?", vi: 'Hay hơn nhiều. Mình sẽ xem tiếp. Còn đoạn kết?' },
          { who: 'Trinh', voice: 'us-nu', text: "That's it for today. If you want more videos like this, subscribe, and I'll see you in the next one.", vi: 'Hôm nay vậy thôi. Nếu bạn muốn xem thêm video kiểu này thì đăng ký kênh, và hẹn gặp bạn ở video sau.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'Short and clear. And no weather report!', vi: 'Ngắn và rõ. Mà không có bản tin thời tiết!' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld1-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Bản đầu của Trinh có lỗi gì?', options: ['Nói quá nhỏ', 'Dài mà chưa vào ý', 'Sai tên kênh', 'Quên chào người xem'], correct: 1, why: '"That\'s ten seconds, and I **still don\'t know** what the video is about."' },
          { q: 'Câu móc ở bản sau nói về chuyện gì?', options: ['Mất việc đã làm vì lưu đè', 'Máy tính bị mất trộm', 'Quên mật khẩu', 'Trời đẹp mà phải ngồi làm việc'], correct: 0, why: '"Have you ever lost a whole day of work because you **saved over a file**?"' },
          { q: 'Trinh hứa người xem sẽ làm được gì?', options: ['Tạo một kênh mới', 'Gõ phím nhanh hơn nhiều', 'Mua máy rẻ hơn', 'Quay lại phiên bản cũ'], correct: 3, why: '"You\'ll be able to **go back to any version** of your work."' },
          { q: 'Video dài bao lâu?', options: ['Mười giây', 'Cả ngày', 'Năm phút', 'Mười lăm phút'], correct: 2, why: '"It only takes **five minutes**."' },
          { q: 'Kiệt đùa gì ở câu cuối?', options: ['Đoạn kết nghe hơi dài', 'Không còn chuyện thời tiết', 'Trinh nên đi làm bản tin', 'Trời ngoài kia sắp mưa'], correct: 1, why: '"**No weather report!**" nhắc câu "Today is a beautiful day" ở bản đầu.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['**Have you ever** lost', '/həv jə ˈevər/', 'Ba chữ đầu dính thành một cụm nhẹ. Sức nằm ở lost.'],
          ["you'll be **able to** go", '/ˈeɪbl tə/', 'to rút còn /tə/, nghe như một âm phụ.'],
          ['**saved over** a file', '/ˌseɪvd ˈoʊvər/', 'Âm /d/ nối sang over. save over = lưu đè lên.'],
          ['**in the next one**', '/ɪn ðə ˈnekst wʌn/', '/kst/ dày, nhiều người lướt chữ t.'],
        ],
      },
      {
        t: 'dictation',
        id: 'vld1-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Câu móc', spell: 'Have you ever lost a whole day of work?', answer: 'Have you ever lost a whole day of work?' },
          { label: 'Lời hứa', spell: "You'll be able to go back to any version.", answer: "You'll be able to go back to any version.", alt: ['You will be able to go back to any version.'] },
          { label: 'Vào bài', spell: "Let's jump right in.", answer: "Let's jump right in.", alt: ['Let us jump right in.'] },
          { label: 'Kết', spell: "That's it for today.", answer: "That's it for today.", alt: ['That is it for today.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld1-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: móc, hứa, vào, kết',
    goal: 'Nói trôi 12 cụm câu mở và kết, tự thay được đề tài của mình vào.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nghĩ sẵn **một đề tài** của bạn trước khi học bài này. Mọi câu dưới đây đều thay đề tài đó vào.', 'Câu mở nói với **một người**, không phải với "mọi người". Tưởng tượng một người bạn đang ngồi đối diện.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Have you ever wondered why …?', pos: 'mẫu', ipa: '/həv jə ˌevər ˈwʌndərd waɪ/', vi: 'Có bao giờ bạn tự hỏi vì sao…?', ex: 'Have you ever wondered why your phone gets slow?', exVi: 'Có bao giờ bạn tự hỏi vì sao điện thoại bị chậm đi?', more: 'Sau why là câu thường, không đảo: why your phone **gets** slow.' },
          { w: 'By the end of this video, …', pos: 'mẫu', ipa: '/baɪ ði ˈend əv ðɪs ˌvɪdioʊ/', vi: 'Hết video này,…', ex: "By the end of this video, you'll have your first web page.", exVi: 'Hết video này, bạn sẽ có trang web đầu tiên.', more: 'Dạy bài thì đổi thành **By the end of this lesson**.' },
          { w: "you'll be able to …", pos: 'mẫu', ipa: '/jul bi ˈeɪbl tə/', vi: 'bạn sẽ… được', ex: "You'll be able to do this in one minute.", exVi: 'Bạn sẽ làm được việc này trong một phút.', more: 'can không có dạng tương lai, nên dùng **will be able to**.' },
          { w: "Let's jump right in.", pos: 'câu', ipa: '/lets ˌdʒʌmp ˌraɪt ˈɪn/', vi: 'Vào luôn nhé.', ex: "There's a lot to cover, so let's jump right in.", exVi: 'Có nhiều thứ để nói, nên vào luôn nhé.' },
          { w: 'Stick around until the end.', pos: 'câu', ipa: '/ˌstɪk əˌraʊnd ənˌtɪl ði ˈend/', vi: 'Xem tới cuối nhé.', ex: "Stick around until the end, because I'll share my list.", exVi: 'Xem tới cuối nhé, vì mình sẽ chia sẻ danh sách của mình.', more: 'Chỉ nói khi cuối video **có thật** một thứ đáng chờ.' },
          { w: "Here's what you'll learn.", pos: 'câu', ipa: '/ˌhɪrz wʌt jul ˈlɝːn/', vi: 'Đây là những gì bạn sẽ học.', ex: "Here's what you'll learn in the next five minutes.", exVi: 'Đây là những gì bạn sẽ học trong năm phút tới.' },
          { w: 'Welcome back.', pos: 'câu', ipa: '/ˌwelkəm ˈbæk/', vi: 'Mừng bạn quay lại.', ex: "Welcome back. Today we're making a simple game.", exVi: 'Mừng bạn quay lại. Hôm nay mình làm một trò chơi đơn giản.', more: 'Người lần đầu xem cũng hiểu được. Nói một lần, đừng kéo dài.' },
          { w: 'get straight to the point', pos: 'cụm', ipa: '/ɡet ˌstreɪt tə ðə ˈpɔɪnt/', vi: 'vào thẳng ý chính', ex: "I'll get straight to the point.", exVi: 'Mình sẽ vào thẳng ý chính.' },
          { w: "That's it for today.", pos: 'câu', ipa: '/ˌðæts ˈɪt fər təˌdeɪ/', vi: 'Hôm nay vậy thôi.', ex: "OK, that's it for today. You did it!", exVi: 'Rồi, hôm nay vậy thôi. Bạn làm được rồi!' },
          { w: 'more videos like this', pos: 'cụm', ipa: '/mɔːr ˈvɪdioʊz laɪk ˌðɪs/', vi: 'thêm video kiểu này', ex: 'There are more videos like this on my channel.', exVi: 'Trên kênh của mình có thêm video kiểu này.' },
          { w: "Don't forget to subscribe.", pos: 'câu', ipa: '/ˌdoʊnt fərˌɡet tə səbˈskraɪb/', vi: 'Nhớ đăng ký kênh nhé.', ex: "If you like the channel, don't forget to subscribe.", exVi: 'Nếu thích kênh thì nhớ đăng ký nhé.', more: 'subscribe **to** a channel. Nhấn âm sau: sub**scribe**.' },
          { w: "I'll see you in the next one.", pos: 'câu', ipa: '/aɪl ˈsiː ju ɪn ðə ˌnekst ˌwʌn/', vi: 'Hẹn gặp bạn ở video sau.', ex: "Take care, and I'll see you in the next one.", exVi: 'Giữ sức khoẻ nhé, và hẹn gặp bạn ở video sau.', more: 'one = video. Tránh lặp chữ video hai lần.' },
        ],
      },
      { t: 'h', text: '2. Ba kiểu câu móc' },
      {
        t: 'table',
        head: ['Kiểu', 'Khuôn', 'Ví dụ'],
        rows: [
          ['Chạm vào chuyện đã gặp', 'Have you ever + V3 …?', 'Have you ever sent an email to the wrong person?'],
          ['Tò mò', 'Have you ever wondered why …?', 'Have you ever wondered why bread gets hard?'],
          ['Đưa kết quả trước', 'I + V2 … Here\'s how.', "I learned fifty words last week. Here's how."],
        ],
        caption: '**Have you ever** đi với V3 (lost, sent, tried), hỏi chuyện từng xảy ra, không cần nói lúc nào. Chọn chuyện người xem của bạn **hay gặp thật**.',
      },
      {
        t: 'phatam',
        id: 'vld1-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: nhấn **từ mang tin**, lướt từ nối. Câu mở mà chữ nào cũng nhấn thì nghe như đọc bài.',
        items: [
          { text: 'Have you ever lost a file?', ipa: 'həv jə evər lɔːst ə faɪl', vi: 'nhấn lost và file, ba chữ đầu lướt' },
          { text: "You'll be able to do this.", ipa: 'jul bi eɪbl tə du ðɪs', vi: 'to đọc /tə/; sức vào able' },
          { text: "Let's jump right in.", ipa: 'lets dʒʌmp raɪt ɪn', vi: 'right‿in nối liền' },
          { text: "That's it for today.", ipa: 'ðæts ɪt fər tədeɪ', vi: "that's‿it nối liền; for đọc nhẹ" },
          { text: "Don't forget to subscribe.", ipa: 'doʊnt fərɡet tə səbskraɪb', vi: 'subscribe nhấn âm sau; cụm /skr/ liền' },
          { text: 'See you in the next one.', ipa: 'siː ju ɪn ðə nekst wʌn', vi: 'next có /kst/, đừng bỏ âm s' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Have you ever + V3 …?',
            vi: 'Hỏi một chuyện người xem từng gặp.',
            examples: [
              { en: 'Have you ever forgotten a password?', vi: 'Có bao giờ bạn quên mật khẩu chưa?' },
              { en: 'Have you ever tried to learn something and stopped after a week?', vi: 'Có bao giờ bạn thử học một thứ rồi bỏ sau một tuần chưa?' },
              { en: 'Have you ever broken your own website?', vi: 'Có bao giờ bạn tự làm hỏng trang web của mình chưa?' },
            ],
          },
          {
            formula: "By the end of this video, you'll be able to + V.",
            vi: 'Hứa một việc **làm được**, đừng hứa "hiểu hết mọi thứ".',
            examples: [
              { en: "By the end of this video, you'll be able to make a simple list.", vi: 'Hết video này, bạn sẽ làm được một danh sách đơn giản.' },
              { en: "By the end of this lesson, you'll be able to read this message.", vi: 'Hết bài này, bạn sẽ đọc được thông báo này.' },
              { en: "By the end of the week, you'll be able to order food in English.", vi: 'Hết tuần, bạn sẽ gọi món được bằng tiếng Anh.' },
            ],
          },
          {
            formula: "If you …, …, and I'll see you in the next one.",
            vi: 'Kết: một lời nhờ, một lời hẹn.',
            examples: [
              { en: "If you try this, tell me how it goes, and I'll see you in the next one.", vi: 'Nếu bạn thử thì kể cho mình nghe nhé, hẹn gặp ở video sau.' },
              { en: "If you want the next part, subscribe, and I'll see you in the next one.", vi: 'Nếu muốn xem phần tiếp thì đăng ký kênh, hẹn gặp ở video sau.' },
              { en: "If something isn't clear, leave a comment.", vi: 'Nếu có chỗ chưa rõ thì để lại bình luận.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld1-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "Have you ever + V3 …? · you'll be able to + V",
        items: [
          { q: 'Có bao giờ bạn làm mất một tệp chưa?', hint: 'lose, file', answers: ['Have you ever lost a file?', 'Did you ever lose a file?', 'Have you ever lost your file?'], why: 'lose → lost → **lost**' },
          { q: 'Hết video này, bạn sẽ làm được một trang web.', hint: 'able, make', answers: ["By the end of this video, you'll be able to make a website.", "By the end of this video, you'll be able to make a web page.", "By the end of this video, you'll be able to build a website.", "By the end of this video, you'll be able to create a website.", "By the end of this video, you'll be able to build a web page.", "By the end of this video, you can make a website.", "You'll be able to make a website by the end of this video."], why: "**you'll be able to** + make" },
          { q: 'Có bao giờ bạn tự hỏi vì sao trời xanh không?', hint: 'wonder, sky', answers: ['Have you ever wondered why the sky is blue?', "Have you ever wondered why the sky's blue?", 'Did you ever wonder why the sky is blue?'], why: 'why **the sky is** blue, không đảo' },
          { q: 'Mình sẽ vào thẳng ý chính.', hint: 'point', answers: ["I'll get straight to the point.", "I'll go straight to the point.", "I'm going to get straight to the point.", "I'll get right to the point.", "I'll come straight to the point."], why: 'get straight to **the point**' },
          { q: 'Hôm nay vậy thôi.', hint: "that's", answers: ["That's it for today.", "That's all for today.", "That's everything for today.", "That's it for now."], why: "**That's it for today.** hoặc That's all for today." },
          { q: 'Hẹn gặp bạn ở video sau.', hint: 'next one', answers: ["I'll see you in the next one.", 'See you in the next one.', "I'll see you in the next video.", 'See you in the next video.'], why: 'see you **in** the next one' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Have you ever lose a file?~~ → **Have you ever lost a file?**',
          '~~You will can do this.~~ → **You\'ll be able to do this.**',
          '~~See you in next video.~~ → **See you in the next video.** Có **the**.',
          '~~Subscribe my channel.~~ → **Subscribe to my channel.**',
          'Lời hứa phải làm được trong đúng video đó. "You\'ll speak like a native" là lời hứa làm người ta bấm thoát.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld1-tu-noi',
    kind: 'speaking',
    title: 'Trả lời người xem khó tính & quay mở, kết',
    goal: 'Đáp ngay 5 câu người xem hay nghĩ trong đầu, rồi quay một đoạn mở 15 giây và một đoạn kết 10 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **hai đoạn quay ngắn**, mở và kết. Dùng lại được cho nhiều video.', 'Mở đầu là đoạn nên quay lại nhiều lần nhất. Nó ngắn, nên quay lại cũng nhanh.'] },
      { t: 'h', text: '1. Năm câu của người xem khó tính' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp như đang nói với chính người đó.' },
      {
        t: 'listen',
        id: 'vld1-hoi-bat-ngo',
        title: 'Five viewers',
        note: 'Đáp bằng một câu có thông tin, đừng chỉ nói yes hay no.',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'I just clicked on your video. Why should I keep watching?', vi: 'Tôi vừa bấm vào video của bạn. Sao tôi phải xem tiếp?' },
          { who: '2', voice: 'uk-nu', text: 'How long is this going to take?', vi: 'Việc này mất bao lâu?' },
          { who: '3', voice: 'us-nam', text: 'Do I need to know anything first?', vi: 'Tôi có cần biết trước gì không?' },
          { who: '4', voice: 'uk-nam', text: 'Is this free, or do I have to pay?', vi: 'Cái này miễn phí hay phải trả tiền?' },
          { who: '5', voice: 'us-nu', text: 'I liked this one. Are there any more?', vi: 'Tôi thích video này. Còn nữa không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld1-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["Because I've worked very hard on it.", "Because you'll save an hour a day.", 'Because it is my first video.'], correct: 1, why: 'Nói cái **người xem được**, không nói công của mình.' },
          { q: 'Câu số 2', options: ["Not long. It's only five minutes.", 'I took it from my old computer.', 'It was two weeks ago.'], correct: 0, why: '"How long is this going to **take**?" hỏi thời lượng.' },
          { q: 'Câu số 3', options: ['Yes, I know everything.', 'First, I need a cup of coffee.', "No. We'll start from zero."], correct: 2, why: 'from zero = từ con số không. Câu này làm người mới yên tâm.' },
          { q: 'Câu số 4', options: ["It's completely free.", 'You have to be free.', "I don't have free time."], correct: 0, why: '**free** ở đây là miễn phí.' },
          { q: 'Câu số 5', options: ['No more videos for me, please.', 'Yes, I liked it a lot more.', "Sure. There's one every week."], correct: 2, why: 'Mời xem tiếp và cho biết **khi nào có**.' },
        ],
      },
      { t: 'h', text: '2. Quay: mở 15 giây, kết 10 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung mở và kết',
        steps: [
          { label: 'Móc (5 giây)', sub: 'Have you ever …?' },
          { label: 'Hứa (5 giây)', sub: "By the end of this video, you'll be able to …" },
          { label: 'Vào (3 giây)', sub: "It only takes … Let's jump right in." },
          { label: 'Kết: chốt', sub: "That's it for today." },
          { label: 'Kết: nhờ và hẹn', sub: "If you …, … I'll see you in the next one." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Hai bản mẫu',
        lines: [
          { who: 'Trinh', role: 'a', text: "Have you ever opened a folder and found five files called final? By the end of this video, you'll be able to keep one clean file, and never lose an old version. It takes five minutes. Let's jump right in.", vi: 'Có bao giờ bạn mở một thư mục ra và thấy năm tệp đều tên là final không? Hết video này, bạn sẽ giữ được một tệp gọn gàng mà không mất bản cũ nào. Chỉ mất năm phút. Vào luôn nhé.' },
          { who: 'Oscar', role: 'examiner', text: "Have you ever wondered why your eggs stick to the pan? I cook two hundred eggs a day, and I'll show you one simple change. Stick around until the end for my favorite breakfast.", vi: 'Có bao giờ bạn tự hỏi vì sao trứng dính chảo không? Mình nấu hai trăm quả trứng mỗi ngày, và mình sẽ chỉ bạn một thay đổi đơn giản. Xem tới cuối để biết bữa sáng mình thích nhất nhé.' },
          { who: 'Trinh', role: 'a', text: "That's it for today. If you want the second part, subscribe, and I'll see you in the next one.", vi: 'Hôm nay vậy thôi. Nếu bạn muốn xem phần hai thì đăng ký kênh, và hẹn gặp ở video sau.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld1-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Open a video about something you know well. Ask a question, make a promise and start. Fifteen seconds is enough.',
          'Close the same video in ten seconds. Ask your viewers to do one thing.',
          'What makes you stop watching a video? What do you do differently in your own videos?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ trợ lý AI làm người xem thử' },
      {
        t: 'examples',
        items: [
          { en: 'Here is my opening. Would you keep watching? Why or why not?', vi: 'Đây là câu mở của mình. Bạn có xem tiếp không? Vì sao?' },
          { en: 'Give me three shorter versions of this sentence.', vi: 'Cho mình ba bản ngắn hơn của câu này.' },
          { en: 'Keep my words simple. I am still learning English.', vi: 'Giữ từ đơn giản nhé. Mình vẫn đang học tiếng Anh.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld1-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 1',
    goal: 'Làm 21 câu ngắn, có vài câu ôn nền từ A2.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld1-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hỏi người xem từng quên mật khẩu chưa:', options: ['Have you ever forget a password?', 'Have you ever forgotten a password?', 'Do you ever forgotten a password?'], correct: 1, why: 'forget → forgot → **forgotten**' },
          { q: 'Hứa một việc làm được:', options: ["You'll be able to fix it.", 'You will can fix it.', "You'll able to fix it."], correct: 0, why: "**you'll be able to** + fix" },
          { q: 'Mời người xem đăng ký kênh:', options: ['Subscribe my channel.', 'Subscribe for my channel.', 'Subscribe to my channel.'], correct: 2, why: 'subscribe **to**' },
          { q: 'Vào bài ngay:', options: ["Let's jump right in.", "Let's jump on right.", "Let's jumping right in."], correct: 0, why: "**Let's** + jump" },
          { q: 'Hỏi vì sao máy chậm:', options: ['Have you wondered why is it slow?', "Have you ever wondered why it's slow?", 'Have you ever wonder why it slow?'], correct: 1, why: 'why **it\'s** slow: trật tự câu thường' },
          { q: 'Câu mở nào nên dùng cho video dạy nấu cơm?', options: ['Rice is a food, and many people eat rice.', 'Hello, I hope you are well today.', 'Have you ever burned the rice?'], correct: 2, why: 'Chạm vào chuyện người xem từng gặp.' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld1-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "By the ___ of this lesson, you'll know ten words.", hint: 'cuối', answers: ['end'], why: 'by the **end** of' },
          { q: "You'll be ___ to do it alone.", hint: 'có thể', answers: ['able'], why: 'be **able** to' },
          { q: "I'll get straight to the ___.", hint: 'ý chính', answers: ['point'], why: 'straight to the **point**' },
          { q: 'Have you ever ___ to Da Lat?', hint: 'be', answers: ['been', 'gone', 'moved', 'driven'], why: 'Have you ever **been** to …?' },
          { q: 'Stick ___ until the end.', hint: 'ở lại xem', answers: ['around', 'with me'], why: 'stick **around**' },
          { q: "That's ___ for today.", hint: 'hôm nay vậy thôi', answers: ['it', 'all', 'everything'], why: "That's **it** for today." },
        ],
      },
      {
        t: 'quiz',
        id: 'vld1-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Vào luôn nhé.', hint: 'jump', answers: ["Let's jump right in.", "Let's jump in.", "Let's dive in.", "Let's dive right in.", "Let's get right into it.", "Let's jump straight in."] },
          { q: 'Xem tới cuối nhé.', hint: 'stick, end', answers: ['Stick around until the end.', 'Stick around to the end.', 'Stick around till the end.', 'Watch until the end.', 'Watch to the end.', 'Stay until the end.', 'Keep watching until the end.', 'Stick with me until the end.'] },
          { q: 'Đây là những gì bạn sẽ học.', hint: "here's what", answers: ["Here's what you'll learn.", "Here's what you're going to learn.", "This is what you'll learn.", "This is what you're going to learn."] },
          { q: 'Có bao giờ bạn gửi thư nhầm người chưa?', hint: 'send, wrong person', answers: ['Have you ever sent an email to the wrong person?', 'Have you ever sent a letter to the wrong person?', 'Have you ever emailed the wrong person?', 'Have you ever sent a message to the wrong person?', 'Have you ever sent a mail to the wrong person?'] },
          { q: 'Bạn sẽ làm được việc này trong năm phút.', hint: 'able', answers: ["You'll be able to do this in five minutes.", "You'll be able to do this in 5 minutes.", "You'll be able to do it in five minutes.", 'You can do this in five minutes.', "You'll be able to do it in 5 minutes."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld1-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Tò mò', spell: 'Have you ever wondered why your phone gets slow?', answer: 'Have you ever wondered why your phone gets slow?' },
          { label: 'Hứa', spell: "By the end of this video, you'll have your first page.", answer: "By the end of this video, you'll have your first page.", alt: ['By the end of this video, you will have your first page.'] },
          { label: 'Nhờ', spell: 'If you want more videos like this, subscribe.', answer: 'If you want more videos like this, subscribe.' },
          { label: 'Hẹn', spell: "I'll see you in the next one.", answer: "I'll see you in the next one.", alt: ['I will see you in the next one.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 2: **giới thiệu mình và kênh**: bạn làm việc này bao lâu rồi, kênh dành cho ai, bao lâu có video mới.'] },
    ],
  },
];
