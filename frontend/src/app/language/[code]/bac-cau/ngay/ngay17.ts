/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 17: kể một chuyện ngắn. Đang làm gì thì có chuyện, mình nghĩ gì, kết ra sao.
 * Ngày 4 kể lần lượt các việc đã qua; Giao tiếp Ngày 11 dạy kể chuyện dài và phản ứng. Ngày này thêm was/were + V-ing làm nền cho chuyện.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd17-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_17: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd17-nghe',
    kind: 'listening',
    title: 'Nghe: chuyện trên chuyến tàu',
    goal: 'Nghe một chuyện vui một phút và kể lại được ba chặng: đang làm gì, chuyện gì xảy ra, kết thế nào.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: chỉ một thao tác trên điện thoại bằng **bốn bước** của Ngày 16.',
          'Ở Ngày 4 bạn kể **lần lượt** các việc. Hôm nay bạn kể một chuyện có **bất ngờ**: "Mình đang… thì…".',
          'Chuyện hay không cần dài. Cần **một cảnh, một bất ngờ, một câu kết**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['metro', 'headphone', 'musical-notes', 'video-camera'],
        caption: '**Felix** đã về Leeds. Tối nay anh gọi video cho **Nora** và **Vy**, và có một chuyện muốn kể.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, trả lời một câu thôi: vì sao mọi người nhìn Felix? **Lượt 2**: **1×**, chia chuyện thành ba chặng. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd17-nghe-canh',
        title: 'A funny thing happened on the train',
        note: 'Felix nghĩ gì lúc đầu? Sự thật là gì?',
        lines: [
          { who: 'Felix', voice: 'uk-nam', text: 'Hi, you two! A funny thing happened to me this morning.', vi: 'Chào hai người! Sáng nay em gặp chuyện buồn cười lắm.' },
          { who: 'Vy', voice: 'us-nu', text: 'Tell us!', vi: 'Kể đi!' },
          { who: 'Felix', voice: 'uk-nam', text: 'I was sitting on the train, and I was listening to music with my new headphones.', vi: 'Em đang ngồi trên tàu, nghe nhạc bằng cái tai nghe mới.' },
          { who: 'Nora', voice: 'uk-nu', text: 'The white ones from Can Tho?', vi: 'Cái màu trắng mua ở Cần Thơ ấy à?' },
          { who: 'Felix', voice: 'uk-nam', text: 'Yes. Then I saw that everyone was looking at me. They were smiling.', vi: 'Vâng. Rồi em thấy ai cũng đang nhìn em. Họ đang cười.' },
          { who: 'Vy', voice: 'us-nu', text: 'Why?', vi: 'Sao thế?' },
          { who: 'Felix', voice: 'uk-nam', text: 'At first, I thought they liked my shirt. So I smiled, too.', vi: 'Lúc đầu em tưởng họ thích cái áo của em. Nên em cũng cười lại.' },
          { who: 'Felix', voice: 'uk-nam', text: 'But then a little girl said, "You\'re singing very loudly!"', vi: 'Nhưng rồi một cô bé nói: "Chú đang hát to lắm!"' },
          { who: 'Nora', voice: 'uk-nu', text: 'Oh no, Felix! You were singing?', vi: 'Trời ơi Felix! Em hát thật à?' },
          { who: 'Felix', voice: 'uk-nam', text: "I was! It was so embarrassing. I didn't know what to do.", vi: 'Thật! Ngượng ơi là ngượng. Em không biết làm gì luôn.' },
          { who: 'Vy', voice: 'us-nu', text: 'So what happened next?', vi: 'Rồi sao nữa?' },
          { who: 'Felix', voice: 'uk-nam', text: 'I said sorry, and everyone laughed. An old man even asked for one more song!', vi: 'Em xin lỗi, và mọi người cười ồ. Một ông cụ còn xin thêm một bài nữa!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd17-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Lúc đó Felix đang làm gì?', options: ['Ngủ trên tàu', 'Mua vé tàu', 'Nói chuyện điện thoại', 'Nghe nhạc trên tàu'], correct: 3, why: '"I **was listening** to music." Việc đang diễn ra lúc đó.' },
          { q: 'Lúc đầu Felix tưởng gì?', options: ['Mọi người thích áo của anh', 'Anh ngồi nhầm chỗ', 'Tàu bị hỏng', 'Có người nổi tiếng trên tàu'], correct: 0, why: '"**At first, I thought** they liked my shirt."' },
          { q: 'Vì sao mọi người thật sự nhìn anh?', options: ['Vì anh ngã', 'Vì anh hát to', 'Vì anh cười to', 'Vì anh làm rơi tai nghe'], correct: 1, why: '"You\'re **singing very loudly**!" Đeo tai nghe nên anh không nghe thấy mình.' },
          { q: 'Felix cảm thấy thế nào?', options: ['Giận', 'Buồn ngủ', 'Ngượng', 'Sợ'], correct: 2, why: '"It was so **embarrassing**." = ngượng quá.' },
          { q: 'Chuyện kết thúc ra sao?', options: ['Mọi người cười vui', 'Felix xuống tàu sớm', 'Cô bé khóc', 'Ông cụ bực mình'], correct: 0, why: '"**Everyone laughed**", và ông cụ còn xin thêm một bài.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['I **was** sitting', '/wəz ˈsɪtɪŋ/', 'was đọc rất nhẹ. Nghe thấy -ing là biết đang tả cảnh nền.'],
          ['they **were** smiling', '/wər ˈsmaɪlɪŋ/', 'were rút còn /wər/, dễ nhầm với "we\'re".'],
          ['**At first**', '/ət ˈfɝːst/', 'Báo trước: lát nữa sẽ có "nhưng…".'],
          ['**laughed**', '/læft/', 'gh đọc /f/, -ed đọc /t/. Người Anh nhiều nơi đọc /lɑːft/.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd17-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Cảnh nền', spell: 'I was listening to music.', answer: 'I was listening to music.' },
          { label: 'Bất ngờ', spell: 'Everyone was looking at me.', answer: 'Everyone was looking at me.' },
          { label: 'Tưởng nhầm', spell: 'At first, I thought they liked my shirt.', answer: 'At first, I thought they liked my shirt.' },
          { label: 'Không biết làm sao', spell: "I didn't know what to do.", answer: "I didn't know what to do.", alt: ['I did not know what to do.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd17-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đang… thì…',
    goal: 'Nói trôi 12 cụm câu kể chuyện, dùng was/were + V-ing cho cảnh nền và quá khứ đơn cho chuyện xảy ra.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Kể chuyện thì **chậm lại trước chỗ bất ngờ**. Nghỉ một nhịp rồi mới nói.', 'Thay từ bằng chuyện thật, dù nhỏ: quên chìa khoá, gửi nhầm tin, ngủ quên.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'A funny thing happened.', pos: 'câu', ipa: '/ə ˌfʌni ˈθɪŋ ˌhæpənd/', vi: 'Có chuyện buồn cười lắm.', ex: 'A funny thing happened at work today.', exVi: 'Hôm nay ở chỗ làm có chuyện buồn cười lắm.', more: 'Câu mở chuyện. funny vừa là buồn cười, vừa là kỳ lạ.' },
          { w: 'I was … when …', pos: 'mẫu', ipa: '/aɪ wəz … wen/', vi: 'Mình đang… thì…', ex: 'I was cooking when the lights went out.', exVi: 'Mình đang nấu ăn thì mất điện.', more: 'Trước **when**: was/were + V-ing. Sau **when**: quá khứ đơn.' },
          { w: 'At first, I thought …', pos: 'mẫu', ipa: '/ət ˈfɝːst aɪ ˌθɔːt/', vi: 'Lúc đầu mình tưởng…', ex: 'At first, I thought it was a joke.', exVi: 'Lúc đầu mình tưởng là đùa.', more: '**At first** = lúc đầu (sau đó đổi khác). **First** = bước đầu tiên.' },
          { w: 'by mistake', pos: 'cụm', ipa: '/baɪ mɪˈsteɪk/', vi: 'do nhầm', ex: 'I sent it to my boss by mistake.', exVi: 'Mình gửi nhầm cho sếp.' },
          { w: 'It was so embarrassing.', pos: 'câu', ipa: '/ɪt wəz ˌsoʊ ɪmˈberəsɪŋ/', vi: 'Ngượng ơi là ngượng.', ex: 'I called my teacher "Mom". It was so embarrassing.', exVi: 'Mình gọi cô giáo là "mẹ". Ngượng ơi là ngượng.', more: 'Chuyện thì **embarrassing**. Mình thì **embarrassed**: I was so embarrassed.' },
          { w: "I didn't know what to do.", pos: 'câu', ipa: '/aɪ ˌdɪdnt ˌnoʊ ˌwʌt tə ˈduː/', vi: 'Mình không biết làm gì.', ex: "The screen went black. I didn't know what to do.", exVi: 'Màn hình tối đen. Mình không biết làm gì.' },
          { w: 'I heard a loud noise.', pos: 'câu', ipa: '/aɪ ˌhɝːd ə ˌlaʊd ˈnɔɪz/', vi: 'Mình nghe một tiếng rất to.', ex: 'I was sleeping when I heard a loud noise.', exVi: 'Mình đang ngủ thì nghe một tiếng rất to.', more: 'hear → **heard** /hɝːd/, không đọc như "hia-đờ".' },
          { w: 'What happened next?', pos: 'câu', ipa: '/ˌwʌt ˌhæpənd ˈnekst/', vi: 'Rồi sao nữa?', ex: 'You fell in the river? What happened next?', exVi: 'Bạn ngã xuống sông á? Rồi sao nữa?', more: 'Lời của người nghe. Không cần did: ~~What did happen next?~~' },
          { w: 'Everyone laughed.', pos: 'câu', ipa: '/ˌevriwʌn ˈlæft/', vi: 'Mọi người cười ồ.', ex: 'I said the wrong word, and everyone laughed.', exVi: 'Mình nói nhầm từ, và mọi người cười ồ.', more: 'laugh **at** someone = cười nhạo. laugh **with** = cùng cười.' },
          { w: 'It all worked out.', pos: 'câu', ipa: '/ɪt ˌɔːl ˌwɝːkt ˈaʊt/', vi: 'Rốt cuộc mọi chuyện ổn cả.', ex: 'We were late, but it all worked out.', exVi: 'Bọn mình tới muộn, nhưng rốt cuộc ổn cả.' },
          { w: 'Now I always …', pos: 'mẫu', ipa: '/ˌnaʊ aɪ ˈɔːlweɪz/', vi: 'Giờ lúc nào mình cũng…', ex: 'Now I always check the mic first.', exVi: 'Giờ lúc nào mình cũng kiểm micro trước.', more: 'Câu kết hay cho chuyện làm hỏng việc: rút ra một bài học.' },
          { w: 'That was the day I learned …', pos: 'mẫu', ipa: '/ˌðæt wəz ðə ˈdeɪ aɪ ˌlɝːnd/', vi: 'Hôm đó mình mới biết…', ex: 'That was the day I learned to save my work.', exVi: 'Hôm đó mình mới biết phải lưu bài.' },
        ],
      },
      { t: 'h', text: '2. Cảnh nền và chuyện xảy ra' },
      {
        t: 'table',
        head: ['Vai trò', 'Dạng', 'Ví dụ'],
        rows: [
          ['Cảnh nền, đang dở', 'was / were + V-ing', 'It was raining. We were waiting for a bus.'],
          ['Chuyện xảy ra', 'quá khứ đơn', 'A dog took my sandwich.'],
          ['Hai thứ gặp nhau', '… was V-ing when … V2', 'I was eating when a dog took my sandwich.'],
        ],
        caption: 'I, he, she, it đi với **was**. You, we, they đi với **were**. Đừng dùng was V-ing cho cả chuyện: các bước chính vẫn là quá khứ đơn. Vài động từ như know, want, like thường không để -ing.',
      },
      {
        t: 'phatam',
        id: 'bcd17-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **was** nhẹ /wəz/, và đuôi -ed trong **happened, laughed, worked**.',
        items: [
          { text: 'I was sitting on the train.', ipa: 'aɪ wəz sɪtɪŋ ɑːn ðə treɪn', vi: 'was lướt nhẹ, sức vào sitting' },
          { text: 'They were smiling at me.', ipa: 'ðeɪ wər smaɪlɪŋ ət mi', vi: 'smiling: /sm/ liền nhau' },
          { text: 'A funny thing happened.', ipa: 'ə fʌni θɪŋ hæpənd', vi: 'thing có /θ/; happened có /nd/ cuối' },
          { text: 'I heard a loud noise.', ipa: 'aɪ hɝːd ə laʊd nɔɪz', vi: 'heard: một âm tiết; noise có /z/' },
          { text: 'Everyone laughed.', ipa: 'evriwʌn læft', vi: 'laughed kết thúc bằng /ft/' },
          { text: 'It all worked out.', ipa: 'ɪt ɔːl wɝːkt aʊt', vi: 'worked‿out nối liền: /wɝːktaʊt/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'I was + V-ing + when + chuyện xảy ra.',
            vi: 'Câu xương sống của một chuyện ngắn.',
            examples: [
              { en: 'I was teaching when my cat walked across the desk.', vi: 'Mình đang dạy thì con mèo đi ngang qua bàn.' },
              { en: 'We were filming when it started to rain.', vi: 'Bọn mình đang quay thì trời đổ mưa.' },
              { en: 'She was talking when the call dropped.', vi: 'Cô ấy đang nói thì cuộc gọi bị rớt.' },
            ],
          },
          {
            formula: 'At first, I thought … But …',
            vi: 'Tưởng một đằng, hoá ra một nẻo. Đây là chỗ làm người ta cười.',
            examples: [
              { en: 'At first, I thought it was my phone. But it was his.', vi: 'Lúc đầu mình tưởng đó là điện thoại của mình. Nhưng là của anh ấy.' },
              { en: 'At first, I thought the class was empty. But I was in the wrong room.', vi: 'Lúc đầu mình tưởng lớp không có ai. Nhưng mình vào nhầm phòng.' },
              { en: 'At first, he was angry. But then he laughed.', vi: 'Lúc đầu anh ấy giận. Nhưng rồi anh ấy cười.' },
            ],
          },
          {
            formula: 'Now I always … / Now I never …',
            vi: 'Kết bằng bài học. Không cần giảng dài.',
            examples: [
              { en: 'Now I always read the name before I send a message.', vi: 'Giờ lúc nào mình cũng đọc lại tên trước khi gửi tin.' },
              { en: 'Now I never put coffee next to my laptop.', vi: 'Giờ mình không bao giờ để cà phê cạnh máy tính nữa.' },
              { en: 'Now I always bring a second battery.', vi: 'Giờ lúc nào mình cũng mang pin dự phòng.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd17-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'was / were + V-ing + when + V2 · At first, I thought …',
        items: [
          { q: 'Mình đang nấu ăn thì bạn gọi.', hint: 'cook, call', answers: ['I was cooking when you called.', 'I was cooking when you called me.', 'When you called, I was cooking.', 'When you called me, I was cooking.', 'I was cooking when you phoned.', 'I was cooking dinner when you called.'], why: 'was **cooking** when you **called**' },
          { q: 'Bọn mình đang quay thì trời đổ mưa.', hint: 'film, start to rain', answers: ['We were filming when it started to rain.', 'We were filming when it started raining.', 'When it started to rain, we were filming.', 'We were filming when the rain started.', 'We were recording when it started to rain.', 'We were shooting when it started to rain.', 'We were filming when it began to rain.'], why: 'We **were** filming' },
          { q: 'Lúc đầu mình tưởng là đùa.', hint: 'joke', answers: ['At first, I thought it was a joke.', 'I thought it was a joke at first.', 'At first, I thought that it was a joke.', 'At first I thought this was a joke.'], why: '**At first**, I thought…' },
          { q: 'Mình gửi nhầm tin nhắn cho sếp.', hint: 'send, by mistake', answers: ['I sent the message to my boss by mistake.', 'I sent a message to my boss by mistake.', 'I sent my boss a message by mistake.', 'I sent my boss the message by mistake.', 'By mistake, I sent the message to my boss.', 'I accidentally sent the message to my boss.', 'I accidentally sent a message to my boss.', 'I sent the text to my boss by mistake.'], why: 'send → **sent** … **by mistake**' },
          { q: 'Mình không biết nói gì.', hint: 'what to say', answers: ["I didn't know what to say.", "I don't know what to say.", 'I had no idea what to say.'], why: "didn't know **what to** say" },
          { q: 'Giờ lúc nào mình cũng lưu bài.', hint: 'save, work', answers: ['Now I always save my work.', 'I always save my work now.', 'Now, I always save my files.', 'Now I always save my file.', 'These days, I always save my work.', 'I now always save my work.'], why: 'Now I **always** save…' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I was cook when you called.~~ → **I was cooking when you called.**',
          '~~I listening to music.~~ → **I was listening to music.** Kể chuyện đã qua thì phải có was hoặc were.',
          '~~I was embarrassing.~~ khi muốn nói mình ngượng → **I was embarrassed.**',
          '~~In first, I thought…~~ → **At first, I thought…**',
          'Kể chuyện cười thì cười **mình** là an toàn nhất. Kể người khác thì giấu tên họ, nhất là khi quay video.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd17-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & chuyện của mình trong 1 phút',
    goal: 'Đáp ngay 5 câu gợi chuyện, rồi kể một chuyện 60 giây có cảnh, có bất ngờ, có kết.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chưa nghĩ ra chuyện thì lấy một trong ba đề: **gửi nhầm tin, ngủ quên, máy hỏng đúng lúc cần**.', 'Người khác kể thì giữ nhịp cho họ bằng: **What happened next?**'] },
      { t: 'h', text: '1. Năm câu gợi chuyện' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **hai ý** ở quá khứ.' },
      {
        t: 'listen',
        id: 'bcd17-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Câu có were you …ing thì tả việc đang dở lúc đó.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'What were you doing at eight last night?', vi: 'Tám giờ tối qua bạn đang làm gì?' },
          { who: '2', voice: 'us-nam', text: 'Did anything funny happen this week?', vi: 'Tuần này có chuyện gì buồn cười không?' },
          { who: '3', voice: 'uk-nam', text: 'I was giving a talk, and my phone rang.', vi: 'Mình đang trình bày thì điện thoại reo.' },
          { who: '4', voice: 'us-nam', text: 'What did you do when your computer stopped working?', vi: 'Lúc máy tính của bạn ngừng chạy thì bạn làm gì?' },
          { who: '5', voice: 'uk-nu', text: 'How did your story end?', vi: 'Chuyện của bạn kết thúc thế nào?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd17-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['I was watching a film.', 'I watch films at night.', 'I will watch it at eight.'], correct: 0, why: '"What **were you doing**…?" đáp: I **was** + V-ing.' },
          { q: 'Câu số 2', options: ['Yes, I am a funny person.', 'Yes, it is going to be fun.', 'Yes, I fell asleep on the bus.'], correct: 2, why: 'Hỏi một chuyện **đã xảy ra**: fell asleep = ngủ quên.' },
          { q: 'Câu số 3', options: ['Yes, my phone is new.', 'Oh no! What happened next?', 'You should buy a phone.'], correct: 1, why: 'Người ta đang kể chuyện. Giúp họ kể tiếp.' },
          { q: 'Câu số 4', options: ['I turned it off and on again.', 'I was stopping my computer.', 'I work on a computer all day.'], correct: 0, why: 'Hỏi việc **đã làm lúc đó**: quá khứ đơn, turned.' },
          { q: 'Câu số 5', options: ['It ends with the letter y.', 'The end of the street.', 'It all worked out. We laughed.'], correct: 2, why: '**It all worked out** = rốt cuộc ổn cả.' },
        ],
      },
      { t: 'h', text: '2. Chuyện của mình, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Mở', sub: 'A funny thing happened …' },
          { label: 'Cảnh nền', sub: 'I was … -ing …' },
          { label: 'Bất ngờ', sub: 'Then … / … when …' },
          { label: 'Tưởng nhầm, cảm giác', sub: 'At first, I thought … It was so …' },
          { label: 'Kết', sub: 'It all worked out. Now I always …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy kể một lần quay hỏng',
        lines: [
          { who: 'Vy', role: 'a', text: 'A funny thing happened last week. I was making a video about noodle soup in my kitchen.', vi: 'Tuần trước có chuyện buồn cười lắm. Mình đang quay video về món mì nước trong bếp.' },
          { who: 'Vy', role: 'a', text: 'I was talking to the camera when I heard a loud noise behind me.', vi: 'Mình đang nói trước máy quay thì nghe một tiếng rất to phía sau.' },
          { who: 'Vy', role: 'a', text: "At first, I thought it was my sister. But it was the neighbor's cat. It was eating my fish!", vi: 'Lúc đầu mình tưởng là em gái. Nhưng là con mèo nhà hàng xóm. Nó đang ăn cá của mình!' },
          { who: 'Vy', role: 'a', text: "I didn't know what to do, so I just kept filming. The cat looked at the camera and walked away.", vi: 'Mình không biết làm gì nên cứ quay tiếp. Con mèo nhìn vào máy quay rồi bỏ đi.' },
          { who: 'Vy', role: 'a', text: 'It all worked out. People loved the cat more than my soup! Now I always close the window.', vi: 'Rốt cuộc ổn cả. Người ta thích con mèo hơn món mì của mình! Giờ lúc nào mình cũng đóng cửa sổ.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd17-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me a funny or strange thing that happened to you. Where were you, and what were you doing?',
          'Tell me about a time you made a mistake at work or at school. What did you learn?',
          'What were you doing one hour ago? What happened after that?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: mở video bằng một chuyện nhỏ' },
      { t: 'p', text: 'Mở bằng chuyện làm hỏng việc rồi mới dạy cách làm đúng. Người xem dễ ở lại hơn là nghe ngay lý thuyết.' },
      {
        t: 'examples',
        items: [
          { en: 'Last month, I lost two hours of work in one second.', vi: 'Tháng trước, mình mất hai tiếng làm việc chỉ trong một giây.' },
          { en: "I was editing a video when my laptop turned off.", vi: 'Mình đang dựng video thì máy tính tắt ngúm.' },
          { en: "So today, I'm going to show you how to save your work.", vi: 'Nên hôm nay, mình sẽ chỉ các bạn cách lưu bài.' },
        ],
      },
      { t: 'p', text: 'Báo lỗi cho trợ lý AI cũng là kể chuyện: **"I was uploading a file when it stopped."**, **"It worked yesterday, but it doesn\'t work today."**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd17-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 17',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 4 và Ngày 12 tới Ngày 16.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd17-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Đang ngủ thì điện thoại reo:', options: ['I slept when the phone was ringing.', 'I was sleeping when the phone rang.', 'I was sleep when the phone rang.'], correct: 1, why: 'Việc dở: **was sleeping**. Chuyện cắt ngang: **rang**.' },
          { q: 'Mọi người đang chờ:', options: ['Everyone was waiting.', 'Everyone were waiting.', 'Everyone was wait.'], correct: 0, why: 'everyone đi với **was**.' },
          { q: 'Bạn thấy ngượng:', options: ['I was so embarrassing.', 'I was so embarrass.', 'I was so embarrassed.'], correct: 2, why: 'Người có cảm giác: **embarrassed**.' },
          { q: 'Muốn nghe tiếp chuyện:', options: ['What did happened next?', 'What happened next?', 'What was happen next?'], correct: 1, why: 'What là chủ ngữ nên không cần did.' },
          { q: '(Ôn Ngày 16) Bảo người ta quay lại một bước:', options: ['Go back one step.', 'Turn back in one step.', 'Back to go one step.'], correct: 0, why: '**Go back** one step.' },
          { q: '(Ôn Ngày 13) Kể hôm qua bạn bị đau đầu:', options: ['I have a headache yesterday.', 'I was headache yesterday.', 'I had a headache yesterday.'], correct: 2, why: 'have → **had**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd17-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'We ___ walking home when it started to rain.', hint: 'be, quá khứ', answers: ['were'], why: 'We **were** walking' },
          { q: 'I opened the wrong file ___ mistake.', hint: 'giới từ', answers: ['by'], why: '**by** mistake' },
          { q: '___ first, I thought it was easy.', hint: 'lúc đầu', answers: ['At'], why: '**At** first' },
          { q: 'I was cooking ___ the lights went out.', hint: 'thì', answers: ['when', 'and then', 'and', 'and suddenly'], why: 'was cooking **when** …' },
          { q: '(Ôn Ngày 4) She ___ to bring her keys.', hint: 'forget, quá khứ', answers: ['forgot'], why: 'forget → **forgot**' },
          { q: "(Ôn Ngày 12) This story is ___ than the first one.", hint: 'funny', answers: ['funnier', 'much funnier', 'a lot funnier'], why: 'funny → **funnier**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd17-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Hôm nay có chuyện buồn cười lắm.', hint: 'funny thing', answers: ['A funny thing happened today.', 'Something funny happened today.', 'Today, a funny thing happened.', 'Today, something funny happened.', 'A funny thing happened to me today.', 'Something funny happened to me today.'] },
          { q: 'Tám giờ tối qua bạn đang làm gì?', hint: 'at eight', answers: ['What were you doing at eight last night?', 'What were you doing at 8 last night?', "What were you doing at eight o'clock last night?", 'What were you doing last night at eight?', 'What were you doing last night at 8?', 'What were you doing at 8 p.m. last night?'] },
          { q: 'Ngượng ơi là ngượng.', hint: 'it, so', answers: ['It was so embarrassing.', 'It was really embarrassing.', 'It was very embarrassing.', 'I was so embarrassed.', 'I was really embarrassed.', 'I was very embarrassed.', 'That was so embarrassing.'] },
          { q: 'Mình đang làm việc thì máy tính tắt.', hint: 'turn off', answers: ['I was working when my computer turned off.', 'I was working when my laptop turned off.', 'I was working when the computer turned off.', 'When my computer turned off, I was working.', 'I was working when my computer shut down.', 'I was working when the computer shut down.', 'I was working when my laptop shut down.'] },
          { q: '(Ôn Ngày 14) Phần khó là lúc kết.', hint: 'hard part, ending', answers: ['The hard part is the ending.', 'The hard part is the end.', 'The hard part is ending it.', 'The hardest part is the ending.', 'The hardest part is the end.', 'The difficult part is the ending.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd17-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đang… thì…', spell: 'I was talking when the call dropped.', answer: 'I was talking when the call dropped.' },
          { label: 'Tiếng động', spell: 'I heard a loud noise behind me.', answer: 'I heard a loud noise behind me.' },
          { label: 'Kết', spell: 'We were late, but it all worked out.', answer: 'We were late, but it all worked out.' },
          { label: 'Bài học', spell: 'Now I always check the mic first.', answer: 'Now I always check the mic first.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 18: **nêu ý kiến**. Nói mình nghĩ gì, vì sao, và một ví dụ. Tối nay chọn phe cho một câu nhỏ: học qua video hay qua sách?'] },
    ],
  },
];
