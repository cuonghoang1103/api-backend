/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 2: giới thiệu mình và kênh. Làm bao lâu rồi, cho ai xem, bao lâu một video, sắp có gì.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld2-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_2: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld2-nghe',
    kind: 'listening',
    title: 'Nghe: kênh này dành cho ai?',
    goal: 'Nghe một cuộc phỏng vấn ngắn và bắt được người ta làm việc đó bao lâu, cho ai và sắp làm gì.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: mở lại video của Ngày 1 trong **15 giây**: móc, hứa, vào.',
          'Hôm nay bạn giới thiệu **mình và kênh** trong 45 giây, để người lạ biết ngay kênh có hợp với họ không.',
          'Bạn nói được việc **bắt đầu từ trước và giờ vẫn làm**: "I\'ve been coding for five years."',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['headphone', 'studio-microphone', 'woman-technologist', 'artist'],
        caption: '**Ivy**, nhà thiết kế ở Bristol, có một podcast nhỏ. Hôm nay cô mời **Trinh** nói về kênh của mình.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, ghi lại các **con số**. **Lượt 2**: **1×**, tìm câu nói kênh dành cho ai. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld2-nghe-canh',
        title: 'Who is it for?',
        note: 'Vì sao Trinh lập kênh?',
        lines: [
          { who: 'Ivy', voice: 'uk-nu', text: 'Hi Trinh, thanks for joining me. Who are you, and what do you do?', vi: 'Chào Trinh, cảm ơn đã tham gia. Bạn là ai và bạn làm gì?' },
          { who: 'Trinh', voice: 'us-nu', text: "Hi! I'm a web developer in Quy Nhon, a small city by the sea in Vietnam. I've been coding for five years.", vi: 'Chào bạn! Mình là lập trình viên web ở Quy Nhơn, một thành phố nhỏ bên biển ở Việt Nam. Mình viết mã được năm năm rồi.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'And how long have you had your channel?', vi: 'Thế bạn có kênh được bao lâu rồi?' },
          { who: 'Trinh', voice: 'us-nu', text: 'Only about six months. I started it because my cousin kept asking me the same questions.', vi: 'Mới khoảng sáu tháng. Mình lập kênh vì đứa em họ cứ hỏi mình mấy câu giống nhau hoài.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Ha! So who is it for? Only your cousin?', vi: 'Ha! Vậy kênh dành cho ai? Chỉ cho em họ thôi à?' },
          { who: 'Trinh', voice: 'us-nu', text: "No, it's for people who are just starting out. I used to think coding was only for very smart people. It isn't.", vi: 'Không, kênh dành cho người mới bắt đầu. Trước đây mình từng nghĩ viết mã chỉ dành cho người rất giỏi. Không phải vậy.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'What kind of videos do you make?', vi: 'Bạn làm loại video nào?' },
          { who: 'Trinh', voice: 'us-nu', text: 'Short ones. I post a new video every Friday, and each one is under five minutes.', vi: 'Video ngắn. Thứ Sáu nào mình cũng đăng một video mới, mỗi cái chưa tới năm phút.' },
          { who: 'Ivy', voice: 'uk-nu', text: "I know! I've been watching them on the train. I'm a designer, and I finally understand my team.", vi: 'Mình biết! Mình vẫn xem trên tàu đấy. Mình là nhà thiết kế, và cuối cùng mình cũng hiểu đội của mình nói gì.' },
          { who: 'Trinh', voice: 'us-nu', text: "Then you're exactly the person I make them for! Right now, I'm working on a free course. It should be ready next month.", vi: 'Vậy bạn đúng là người mình muốn làm video cho! Hiện mình đang làm một khoá miễn phí. Chắc tháng sau là xong.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Can I be your first student?', vi: 'Mình làm học viên đầu tiên được không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld2-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Trinh viết mã được bao lâu rồi?', options: ['Sáu tháng', 'Năm tháng', 'Năm năm', 'Một tháng'], correct: 2, why: '"I\'ve been coding for **five years**." Sáu tháng là tuổi của kênh.' },
          { q: 'Vì sao cô lập kênh?', options: ['Em họ hỏi hoài một thứ', 'Sếp bảo làm', 'Cô muốn đổi việc', 'Cô thích quay phim từ nhỏ'], correct: 0, why: '"My cousin **kept asking** me the same questions."' },
          { q: 'Trước đây Trinh nghĩ gì về viết mã?', options: ['Nó là việc rất chán', 'Nó là nghề rất dễ kiếm tiền', 'Nó cần máy thật đắt', 'Nó chỉ cho người rất giỏi'], correct: 3, why: '"I **used to think** coding was only for very smart people." Giờ cô không nghĩ thế nữa.' },
          { q: 'Bao lâu Trinh có video mới?', options: ['Mỗi ngày', 'Thứ Sáu hằng tuần', 'Năm phút một lần', 'Mỗi tháng một lần'], correct: 1, why: '"I post a new video **every Friday**."' },
          { q: 'Khoá học của Trinh thế nào rồi?', options: ['Đang làm, chưa xong', 'Đã mở bán', 'Đã dừng lại', 'Xong từ tháng trước'], correct: 0, why: '"I\'m **working on** a free course. It **should be ready** next month."' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ["I**'ve been** coding", '/aɪv bɪn ˈkoʊdɪŋ/', "been đọc ngắn /bɪn/ kiểu Mỹ. Người Anh thường đọc /biːn/."],
          ['**used to** think', '/ˈjuːstə ˈθɪŋk/', 'Hai chữ thành một, chỉ còn một âm /t/.'],
          ['people **who are** just', '/huː ər/', 'are gần như mất, nghe như "who just".'],
          ['**kept asking**', '/kept ˈæskɪŋ/', '/t/ nối sang asking. keep V-ing = cứ làm hoài.'],
        ],
      },
      {
        t: 'dictation',
        id: 'vld2-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Bao lâu rồi', spell: "I've been coding for five years.", answer: "I've been coding for five years.", alt: ['I have been coding for five years.'] },
          { label: 'Cho ai', spell: "It's for people who are just starting out.", answer: "It's for people who are just starting out.", alt: ['It is for people who are just starting out.'] },
          { label: 'Lịch đăng', spell: 'I post a new video every Friday.', answer: 'I post a new video every Friday.' },
          { label: 'Sắp có', spell: 'It should be ready next month.', answer: 'It should be ready next month.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld2-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: bao lâu rồi, cho ai, sắp có gì',
    goal: 'Nói trôi 12 cụm câu về mình và kênh, dùng đúng for, since, who và used to.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Chưa có kênh thì cứ nói về kênh **bạn định làm**. Người nghe chỉ cần biết nó cho ai.', 'Con số và chữ **who** là hai chỗ cần nói rõ nhất.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "I've been coding for five years.", pos: 'câu', ipa: '/aɪv bɪn ˌkoʊdɪŋ fər ˌfaɪv ˈjɪrz/', vi: 'Mình viết mã được năm năm rồi.', ex: "I've been coding for five years, and I still search for simple things.", exVi: 'Mình viết mã năm năm rồi mà vẫn phải tra mấy thứ đơn giản.', more: '**for** + khoảng thời gian. **since** + mốc bắt đầu: since 2021.' },
          { w: 'How long have you had your channel?', pos: 'câu', ipa: '/haʊ ˌlɔːŋ həv jə ˈhæd jər ˌtʃænl/', vi: 'Bạn có kênh được bao lâu rồi?', ex: 'How long have you had your channel? About a year?', exVi: 'Bạn có kênh được bao lâu rồi? Khoảng một năm à?', more: 'have là động từ chỉ sở hữu, nên dùng have had, không nói ~~have been having~~.' },
          { w: "It's for people who …", pos: 'mẫu', ipa: '/ɪts fər ˈpiːpl hu/', vi: 'Nó dành cho người…', ex: "It's for people who hate cooking.", exVi: 'Nó dành cho người ghét nấu ăn.', more: 'people số nhiều nên sau who là **are, have, want**, không thêm -s.' },
          { w: 'just starting out', pos: 'cụm', ipa: '/ˌdʒʌst ˌstɑːrtɪŋ ˈaʊt/', vi: 'mới bắt đầu', ex: "I'm just starting out, so please be kind.", exVi: 'Mình mới bắt đầu, nên mong bạn nhẹ tay.' },
          { w: 'I used to think …', pos: 'mẫu', ipa: '/aɪ ˌjuːstə ˈθɪŋk/', vi: 'Trước đây mình từng nghĩ…', ex: 'I used to think I was too old to learn.', exVi: 'Trước đây mình từng nghĩ mình quá già để học.', more: 'Ngụ ý giờ không nghĩ thế nữa. Người xem thấy mình trong câu này.' },
          { w: 'I post a new video every Friday.', pos: 'câu', ipa: '/aɪ ˌpoʊst ə ˌnuː ˈvɪdioʊ ˌevri ˈfraɪdeɪ/', vi: 'Thứ Sáu nào mình cũng đăng video mới.', ex: 'I post a new video every Friday, sometimes on Saturday.', exVi: 'Thứ Sáu nào mình cũng đăng video mới, có khi là thứ Bảy.', more: 'Chỉ nói lịch mà bạn giữ được.' },
          { w: 'under five minutes', pos: 'cụm', ipa: '/ˌʌndər ˌfaɪv ˈmɪnɪts/', vi: 'chưa tới năm phút', ex: 'Every video is under five minutes.', exVi: 'Video nào cũng chưa tới năm phút.', more: 'Hơn năm phút: **over five minutes**.' },
          { w: 'I started it because …', pos: 'mẫu', ipa: '/aɪ ˈstɑːrtɪd ɪt bɪˌkɔːz/', vi: 'Mình bắt đầu nó vì…', ex: "I started it because I couldn't find a simple guide.", exVi: 'Mình bắt đầu nó vì không tìm được hướng dẫn nào đơn giản.' },
          { w: "I'm working on a free course.", pos: 'câu', ipa: '/aɪm ˌwɝːkɪŋ ɑːn ə ˌfriː ˈkɔːrs/', vi: 'Mình đang làm một khoá miễn phí.', ex: "Right now, I'm working on a free course.", exVi: 'Hiện mình đang làm một khoá miễn phí.', more: 'work **on** something = đang làm dở cái gì.' },
          { w: 'It should be ready next month.', pos: 'câu', ipa: '/ɪt ʃəd bi ˈredi ˌnekst ˈmʌnθ/', vi: 'Chắc tháng sau là xong.', ex: "I'm almost done. It should be ready next month.", exVi: 'Mình gần xong rồi. Chắc tháng sau là xong.', more: 'should ở đây là **dự đoán khá chắc**, không phải lời khuyên.' },
          { w: 'keep asking', pos: 'cụm', ipa: '/ˌkiːp ˈæskɪŋ/', vi: 'cứ hỏi hoài', ex: 'People keep asking about my keyboard.', exVi: 'Mọi người cứ hỏi hoài về bàn phím của mình.', more: 'keep + V-ing = cứ làm mãi. Quá khứ: **kept asking**.' },
          { w: "Here's a little about me.", pos: 'câu', ipa: '/ˌhɪrz ə ˈlɪtl əˌbaʊt ˌmiː/', vi: 'Đôi nét về mình nhé.', ex: "If you're new here, here's a little about me.", exVi: 'Nếu bạn mới tới, đôi nét về mình nhé.' },
        ],
      },
      { t: 'h', text: '2. Đang làm từ trước tới giờ' },
      {
        t: 'table',
        head: ['Muốn nói', 'Dạng', 'Ví dụ'],
        rows: [
          ['Việc bắt đầu trước, giờ vẫn làm', 'have been + V-ing', "I've been teaching for two years."],
          ['Có, biết, quen từ trước tới giờ', 'have + V3', "I've had this laptop since 2022."],
          ['Đã xong hẳn trong quá khứ', 'V2 + ago / last …', 'I started two years ago.'],
        ],
        caption: 'Tiếng Việt nói "mình dạy được hai năm" cho cả hai trường hợp. Tiếng Anh thì phải chọn: **vẫn đang dạy** thì I\'ve been teaching; **đã nghỉ dạy** thì I taught for two years.',
      },
      {
        t: 'phatam',
        id: 'vld2-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Trọng tâm: **'ve been** thật nhẹ, sức dồn vào động từ và con số.",
        items: [
          { text: "I've been coding for five years.", ipa: 'aɪv bɪn koʊdɪŋ fər faɪv jɪrz', vi: "đừng bỏ âm /v/ của I've" },
          { text: "It's for people who love food.", ipa: 'ɪts fər piːpl hu lʌv fuːd', vi: 'who đọc nhẹ, nối vào people' },
          { text: 'I used to think it was hard.', ipa: 'aɪ juːst tə θɪŋk ɪt wəz hɑːrd', vi: 'used to dính liền, một âm /t/' },
          { text: 'I post a new video every week.', ipa: 'aɪ poʊst ə nuː vɪdioʊ evri wiːk', vi: 'post có /st/ cuối, nối sang a' },
          { text: "I'm working on a course.", ipa: 'aɪm wɝːkɪŋ ɑːn ə kɔːrs', vi: 'course: một âm tiết, có /s/ cuối' },
          { text: 'It should be ready next month.', ipa: 'ɪt ʃəd bi redi nekst mʌnθ', vi: 'should đọc nhẹ /ʃəd/; month có /θ/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "I've been + V-ing + for / since …",
            vi: 'Nói kinh nghiệm bằng một con số, không cần khoe.',
            examples: [
              { en: "I've been learning English since January.", vi: 'Mình học tiếng Anh từ tháng Một tới giờ.' },
              { en: "I've been making videos for three months.", vi: 'Mình làm video được ba tháng rồi.' },
              { en: "We've been working together for two years.", vi: 'Bọn mình làm việc cùng nhau hai năm rồi.' },
            ],
          },
          {
            formula: 'This channel is for people who + động từ.',
            vi: 'Nói rõ cho ai thì đúng người mới ở lại.',
            examples: [
              { en: 'This channel is for people who work with computers all day.', vi: 'Kênh này dành cho người làm việc với máy tính cả ngày.' },
              { en: "This course is for students who don't have much time.", vi: 'Khoá này dành cho học viên không có nhiều thời gian.' },
              { en: "It's not for people who want fast money.", vi: 'Nó không dành cho người muốn kiếm tiền nhanh.' },
            ],
          },
          {
            formula: 'I used to …, but now I …',
            vi: 'Trước thế này, giờ thế khác. Sau used to là nguyên mẫu.',
            examples: [
              { en: 'I used to work in a bank, but now I build websites.', vi: 'Trước mình làm ngân hàng, giờ mình làm web.' },
              { en: 'I used to be afraid of the camera, but now I talk to it every day.', vi: 'Trước mình sợ máy quay, giờ ngày nào mình cũng nói với nó.' },
              { en: "I didn't use to like mornings.", vi: 'Trước đây mình không thích buổi sáng.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld2-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I've been V-ing for / since … · people who … · used to + V",
        items: [
          { q: 'Mình dạy được hai năm rồi. (vẫn đang dạy)', hint: 'teach', answers: ["I've been teaching for two years.", "I've been teaching for 2 years.", "I've taught for two years.", "I've been a teacher for two years."], why: "**I've been teaching** for two years." },
          { q: 'Kênh này dành cho người mới bắt đầu.', hint: 'people who, start out', answers: ['This channel is for people who are just starting out.', "This channel's for people who are just starting out.", 'This channel is for people who are starting out.', 'This channel is for beginners.', 'This channel is for people who are just starting.', 'This channel is for people who just started.', 'This channel is for people just starting out.'], why: 'people **who are** just starting out' },
          { q: 'Trước đây mình từng nghĩ nó rất khó.', hint: 'used to', answers: ['I used to think it was very hard.', 'I used to think it was very difficult.', 'I used to think it was really hard.', 'I used to think it was really difficult.', 'I used to think that it was very hard.', 'I used to think it was so hard.', 'I used to think it was too hard.'], why: 'used to **think** it **was**' },
          { q: 'Mình học tiếng Anh từ tháng Ba tới giờ.', hint: 'since', answers: ["I've been learning English since March.", "I've been studying English since March.", "I've learned English since March.", "I've studied English since March."], why: '**since** + mốc bắt đầu' },
          { q: 'Chắc tuần sau là xong.', hint: 'should, ready', answers: ['It should be ready next week.', 'It should be done next week.', 'It should be finished next week.', 'It should be ready by next week.', 'It should be done by next week.'], why: 'should be **ready**' },
          { q: 'Bạn có kênh được bao lâu rồi?', hint: 'how long, have', answers: ['How long have you had your channel?', 'How long have you had the channel?', 'How long have you had a channel?', 'How long have you been running your channel?', "How long have you had this channel?"], why: 'How long **have you had** …?' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I code for five years.~~ → **I\'ve been coding for five years.**',
          '~~I\'ve been coding since five years.~~ → **for five years** hoặc **since 2021**',
          '~~People who is new…~~ → **People who are new…**',
          '~~I used to thinking…~~ → **I used to think…** Còn **be used to + V-ing** là "quen với", nghĩa khác.',
          'Đừng mở bằng "I\'m not an expert, sorry". Nói việc bạn **đang làm** là đủ: "I\'m learning this, too."',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld2-tu-noi',
    kind: 'speaking',
    title: 'Trả lời phỏng vấn & giới thiệu kênh 45 giây',
    goal: 'Đáp ngay 5 câu phỏng vấn, rồi quay đoạn giới thiệu mình và kênh trong 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **đoạn giới thiệu kênh 45 giây**. Ghim lên đầu kênh được.', 'Người xem hỏi ngầm ba điều: bạn là ai, cho ai, tôi được gì. Trả lời đúng ba điều đó.'] },
      { t: 'h', text: '1. Năm câu phỏng vấn' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **hai ý**.' },
      {
        t: 'listen',
        id: 'vld2-hoi-bat-ngo',
        title: 'Five interview questions',
        note: 'Câu có How long have you … thì đáp bằng for hoặc since.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'How long have you been learning English?', vi: 'Bạn học tiếng Anh được bao lâu rồi?' },
          { who: '2', voice: 'us-nam', text: 'What kind of people watch your videos?', vi: 'Những ai xem video của bạn?' },
          { who: '3', voice: 'uk-nam', text: 'Why did you decide to start?', vi: 'Sao bạn quyết định bắt đầu?' },
          { who: '4', voice: 'us-nu', text: 'What did you do before this job?', vi: 'Trước việc này bạn làm gì?' },
          { who: '5', voice: 'uk-nu', text: 'So, what are you working on these days?', vi: 'Dạo này bạn đang làm gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld2-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['For about two years now.', 'It was two years ago.', 'I start in two years.'], correct: 0, why: '"How long **have you been**…?" đáp **For …** hoặc **Since …**' },
          { q: 'Câu số 2', options: ['They watch my videos in the evening.', 'I watch cooking videos.', 'Mostly students and new developers.'], correct: 2, why: 'Hỏi **ai** xem. mostly = phần lớn.' },
          { q: 'Câu số 3', options: ['I decided to start in the spring.', "I couldn't find a simple guide.", 'I will start next year.'], correct: 1, why: '"**Why** did you decide…?" cần một lý do.' },
          { q: 'Câu số 4', options: ['I used to work in a restaurant.', "I've been working here since May.", 'I go to work before eight.'], correct: 0, why: 'Việc cũ, giờ không làm nữa: **used to**.' },
          { q: 'Câu số 5', options: ['I work on Mondays and Fridays.', 'These days are short.', 'A short course about email.'], correct: 2, why: '**working on** hỏi đang làm **cái gì**.' },
        ],
      },
      { t: 'h', text: '2. Giới thiệu kênh, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Mình là ai', sub: "I'm … I've been … for …" },
          { label: 'Vì sao có kênh', sub: 'I started it because …' },
          { label: 'Cho ai', sub: "It's for people who …" },
          { label: 'Có gì, khi nào', sub: 'I post … every …' },
          { label: 'Sắp có', sub: "Right now, I'm working on …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Oscar giới thiệu kênh của mình',
        lines: [
          { who: 'Oscar', role: 'examiner', text: "Hi, I'm Oscar. I've been a cook for twelve years, and I've been learning to build websites since last summer.", vi: 'Chào bạn, mình là Oscar. Mình làm đầu bếp mười hai năm, và học làm web từ hè năm ngoái tới giờ.' },
          { who: 'Oscar', role: 'examiner', text: "I started this channel because I couldn't find anyone like me: a beginner who works nights and studies in the morning.", vi: 'Mình lập kênh này vì không tìm được ai giống mình: người mới học, làm ca đêm và học buổi sáng.' },
          { who: 'Oscar', role: 'examiner', text: "So it's for people who are changing jobs, or who just feel a bit late. You're not late.", vi: 'Nên kênh dành cho người đang đổi nghề, hoặc chỉ thấy mình hơi muộn. Bạn không muộn đâu.' },
          { who: 'Oscar', role: 'examiner', text: 'I post one short video every Sunday. I show you what I learned that week, and what I got wrong.', vi: 'Chủ Nhật nào mình cũng đăng một video ngắn. Mình cho bạn xem tuần đó mình học được gì và sai chỗ nào.' },
          { who: 'Oscar', role: 'examiner', text: "Right now, I'm working on a website for my friend's café. If that sounds fun, stick around.", vi: 'Hiện mình đang làm trang web cho quán cà phê của bạn mình. Nếu thấy vui thì ở lại nhé.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld2-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Introduce yourself and your channel, or the channel you want to make. Say who it is for and how often you post.',
          'What have you been learning recently? How long have you been doing it?',
          'What did you use to think about learning English? What do you think now?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: viết dòng giới thiệu kênh' },
      {
        t: 'examples',
        items: [
          { en: 'Simple web lessons for people who are just starting out. New video every Friday.', vi: 'Bài học web đơn giản cho người mới bắt đầu. Thứ Sáu nào cũng có video mới.' },
          { en: 'I used to be afraid of code. Now I explain it in five minutes.', vi: 'Trước mình sợ mã lệnh. Giờ mình giảng nó trong năm phút.' },
          { en: 'Make this shorter, but keep the part about who it is for.', vi: 'Rút ngắn đoạn này, nhưng giữ phần nói nó dành cho ai. (câu nhờ trợ lý AI)' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld2-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 2',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld2-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn bắt đầu làm video ba tháng trước và vẫn đang làm:', options: ['I make videos for three months.', 'I made videos three months.', "I've been making videos for three months."], correct: 2, why: 'Vẫn đang làm: **have been + V-ing**.' },
          { q: 'Mốc bắt đầu là năm 2023:', options: ["I've lived here since 2023.", "I've lived here for 2023.", 'I live here from 2023 ago.'], correct: 0, why: '**since** + mốc' },
          { q: 'Kênh cho người không có nhiều thời gian:', options: ["It's for people who doesn't have much time.", "It's for people who don't have much time.", "It's for people don't have much time."], correct: 1, why: 'people **who don\'t**' },
          { q: 'Trước bạn làm ở nhà hàng, giờ không còn:', options: ['I used to work in a restaurant.', "I'm used to work in a restaurant.", 'I use to working in a restaurant.'], correct: 0, why: '**used to** + nguyên mẫu' },
          { q: '(Ôn Ngày 1) Hứa với người xem:', options: ["You'll be able to build it.", "You'll can build it.", "You'll be able build it."], correct: 0, why: 'be able **to** build' },
          { q: '(Ôn Ngày 1) Hỏi người xem từng làm mất điện thoại chưa:', options: ['Have you ever lose your phone?', 'Are you ever lost your phone?', 'Have you ever lost your phone?'], correct: 2, why: 'Have you ever + **V3**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld2-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "She's been teaching ___ ten years.", hint: 'được mười năm', answers: ['for', 'for about', 'for over', 'for almost', 'for nearly'], why: '**for** + khoảng thời gian' },
          { q: "I've ___ this phone since 2022.", hint: 'have', answers: ['had', 'used', 'owned'], why: "I've **had** this phone" },
          { q: "I'm working ___ a new video.", hint: 'giới từ', answers: ['on'], why: 'work **on**' },
          { q: 'My students keep ___ about homework.', hint: 'ask', answers: ['asking', 'asking me'], why: 'keep + **asking**' },
          { q: 'Every lesson is ___ ten minutes, so it fits in a coffee break.', hint: 'chưa tới', answers: ['under', 'less than', 'about', 'only', 'just'], why: '**under** ten minutes. about, only, just cũng nói được, nghĩa hơi khác.' },
          { q: "(Ôn Ngày 1) Let's jump right ___.", hint: 'vào', answers: ['in', 'into it'], why: 'jump right **in**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld2-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Thứ Sáu nào mình cũng đăng video mới.', hint: 'post', answers: ['I post a new video every Friday.', 'Every Friday, I post a new video.', 'I post a new video on Fridays.', 'I upload a new video every Friday.', 'I post new videos every Friday.', 'Every Friday, I upload a new video.'] },
          { q: 'Hiện mình đang làm một khoá miễn phí.', hint: 'work on', answers: ["Right now, I'm working on a free course.", "I'm working on a free course right now.", "I'm working on a free course at the moment.", "At the moment, I'm working on a free course.", "I'm currently working on a free course.", "I'm working on a free course now.", "I'm working on a free course."] },
          { q: 'Mình bắt đầu nó vì các bạn mình cần giúp.', hint: 'start, need help', answers: ['I started it because my friends needed help.', 'I started because my friends needed help.', 'I started this because my friends needed help.', 'I started it because my friends needed some help.'] },
          { q: 'Mình quen cô ấy từ năm 2020.', hint: 'know, since', answers: ["I've known her since 2020.", 'I have known her since the year 2020.'] },
          { q: '(Ôn Ngày 1) Hôm nay vậy thôi. Hẹn gặp bạn ở video sau.', hint: "that's it", answers: ["That's it for today. I'll see you in the next one.", "That's it for today. See you in the next one.", "That's it for today, see you in the next one.", "That's it for today, and I'll see you in the next one.", "That's all for today. See you in the next one.", "That's all for today. I'll see you in the next one.", "That's it for today. See you in the next video.", "That's all for today. See you in the next video.", "That's it for today. I'll see you in the next video."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld2-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Bao lâu', spell: "I've been learning English since January.", answer: "I've been learning English since January.", alt: ['I have been learning English since January.'] },
          { label: 'Trước kia', spell: 'I used to be afraid of the camera.', answer: 'I used to be afraid of the camera.' },
          { label: 'Cho ai', spell: "This course is for students who don't have much time.", answer: "This course is for students who don't have much time.", alt: ['This course is for students who do not have much time.'] },
          { label: 'Cứ hỏi', spell: 'My cousin kept asking me the same questions.', answer: 'My cousin kept asking me the same questions.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 3: **một ngày kiểu vlog**. Mai mang điện thoại theo, quay bốn đoạn năm giây ở bốn lúc khác nhau.'] },
    ],
  },
];
