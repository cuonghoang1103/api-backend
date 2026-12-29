/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 18: nêu ý kiến đơn giản. Ý kiến, một lý do, một ví dụ; đáp lại người nghĩ khác cho nhẹ.
 * Giao tiếp Ngày 18 dạy đồng ý và phản đối trong nhóm; ngày này chỉ cần nói được ý mình cho gọn và hỏi lại người xem.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd18-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_18: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd18-nghe',
    kind: 'listening',
    title: 'Nghe: học bằng video hay bằng sách?',
    goal: 'Nghe ba người nêu ý kiến khác nhau, bắt được ý của từng người và lý do đi kèm.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: kể lại chuyện của Ngày 17 trong **40 giây**, nhớ có một câu "I was … when …".',
          'Hôm nay bạn nói được **mình nghĩ gì, vì sao, và một ví dụ**. Ba câu là đủ một ý.',
          'Bạn cũng đáp được khi người khác nghĩ khác, và **hỏi lại người xem** ở cuối video.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['thinking-face', 'mobile-phone', 'books', 'speech-balloon'],
        caption: '**Nora** đang chọn đề cho buổi góc tiếng Anh tới: học tiếng Anh bằng video hay bằng sách thì tốt hơn? Cô thử hỏi **Quân** và **Vy** trước.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, chỉ ghi ai chọn gì. **Lượt 2**: **1×**, bắt lý do của mỗi người. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd18-nghe-canh',
        title: 'Videos or books?',
        note: 'Ai chọn sách? Vì sao điều đó làm Quân bất ngờ?',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: 'OK, you two. Videos or books? Which is better for learning English?', vi: 'Nào hai bạn. Video hay sách? Cái nào tốt hơn để học tiếng Anh?' },
          { who: 'Quân', voice: 'us-nam', text: 'For me, videos. The main reason is the sound. You can hear real people.', vi: 'Với mình thì video. Lý do chính là âm thanh. Bạn nghe được người thật nói.' },
          { who: 'Vy', voice: 'us-nu', text: "You're right about that. But I think books are better for beginners.", vi: 'Chỗ đó bạn đúng. Nhưng mình nghĩ sách tốt hơn cho người mới.' },
          { who: 'Quân', voice: 'us-nam', text: 'Wait. You make videos, and you like books more?', vi: 'Khoan. Bạn làm video mà lại thích sách hơn à?' },
          { who: 'Vy', voice: 'us-nu', text: 'I work at a bookshop, remember? With a book, you can go slowly.', vi: 'Mình làm ở hiệu sách mà, nhớ không? Đọc sách thì mình đi chậm được.' },
          { who: 'Vy', voice: 'us-nu', text: 'For example, I often read one page three times. With a video, I just watch and forget.', vi: 'Ví dụ, mình hay đọc một trang ba lần. Còn video thì mình chỉ xem rồi quên.' },
          { who: 'Quân', voice: 'us-nam', text: "Hmm, I don't think so. You can stop a video, too.", vi: 'Hừm, mình không nghĩ vậy. Video cũng dừng lại được mà.' },
          { who: 'Vy', voice: 'us-nu', text: 'But do you stop it?', vi: 'Nhưng bạn có dừng không?' },
          { who: 'Quân', voice: 'us-nam', text: 'Well, not really.', vi: 'Ờ thì, cũng không hẳn.' },
          { who: 'Nora', voice: 'uk-nu', text: "Both are fine, but you have to speak, too. Three hours of watching with no speaking is a waste of time. That's just my opinion.", vi: 'Cái nào cũng được, nhưng bạn còn phải nói nữa. Xem ba tiếng mà không nói câu nào thì phí thời gian. Đó chỉ là ý kiến của mình.' },
          { who: 'Vy', voice: 'us-nu', text: 'I feel the same way. Ten minutes of reading, and ten minutes of speaking.', vi: 'Mình cũng nghĩ thế. Đọc mười phút, rồi nói mười phút.' },
          { who: 'Quân', voice: 'us-nam', text: "OK, it's worth a try.", vi: 'Được, cũng đáng thử.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd18-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Quân chọn gì, vì sao?', options: ['Sách, vì giá rẻ hơn nhiều', 'Video, vì nghe được người thật', 'Video, vì xem đỡ buồn ngủ', 'Sách, vì dễ mang đi khắp nơi'], correct: 1, why: '"**The main reason is** the sound. You can hear real people."' },
          { q: 'Vy nghĩ sách hợp với ai?', options: ['Trẻ con', 'Người làm video', 'Giáo viên', 'Người mới học'], correct: 3, why: '"Books are better **for beginners**."' },
          { q: 'Vy đưa ví dụ gì?', options: ['Đọc một trang ba lần', 'Mua ba quyển sách', 'Xem một video ba lần', 'Học ba tiếng mỗi ngày'], correct: 0, why: '"**For example**, I often read one page **three times**."' },
          { q: '"Well, not really." của Quân nghĩa là gì?', options: ['Thật sự có', 'Không thích video', 'Thật ra hiếm khi dừng', 'Chưa nghe rõ câu hỏi'], correct: 2, why: '**not really** = không hẳn, nói nhẹ thay cho "no".' },
          { q: 'Theo Nora, điều gì làm phí thời gian?', options: ['Đọc sách quá chậm', 'Chỉ xem mà không nói', 'Dừng video nhiều lần', 'Học vào buổi tối'], correct: 1, why: '"Three hours of watching **with no speaking** is a waste of time."' },
        ],
      },
      { t: 'h', text: '2. Nghe ra ý kiến' },
      {
        t: 'table',
        head: ['Nghe thấy', 'Đoán được', 'Chú ý'],
        rows: [
          ['**For me**, …', 'Sắp nói ý riêng', 'me nhấn rõ, nghỉ một nhịp ngắn'],
          ['You\'re right, **but** …', 'Đồng ý một phần, sắp nói khác', 'Phần sau **but** mới là ý chính'],
          ['I don\'t think **so**.', 'Không đồng ý', '**think** nhấn mạnh, giọng xuống'],
          ['**Both** are fine', 'Không chọn hẳn bên nào', '/boʊθ/, âm cuối /θ/'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd18-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Lý do', spell: 'The main reason is the sound.', answer: 'The main reason is the sound.' },
          { label: 'Ý kiến', spell: 'I think books are better for beginners.', answer: 'I think books are better for beginners.' },
          { label: 'Không nghĩ vậy', spell: "I don't think so.", answer: "I don't think so.", alt: ['I do not think so.'] },
          { label: 'Đáng thử', spell: "It's worth a try.", answer: "It's worth a try.", alt: ['It is worth a try.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd18-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: ý, lý do, ví dụ',
    goal: 'Nói trôi 12 cụm câu nêu ý kiến, dùng đúng because và không chê người nghĩ khác.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Chọn phe **nhanh**, kể cả khi bạn thấy cả hai đều được. Tập nói lý do quan trọng hơn chọn đúng.', 'Thay từ bằng ý thật của bạn: cà phê hay trà, sáng hay tối, điện thoại hay máy tính.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'For me, …', pos: 'mẫu', ipa: '/fər ˈmiː/', vi: 'Với mình thì…', ex: 'For me, mornings are better.', exVi: 'Với mình thì buổi sáng tốt hơn.', more: 'Cách mở ý kiến nhẹ nhất. Không ai cãi được "với mình".' },
          { w: "I don't think so.", pos: 'câu', ipa: '/aɪ ˌdoʊnt ˈθɪŋk ˌsoʊ/', vi: 'Mình không nghĩ vậy.', ex: "Is it too late? I don't think so.", exVi: 'Muộn quá rồi à? Mình không nghĩ vậy.', more: 'Đồng ý thì: **I think so.** Không nói ~~I don\'t think that.~~' },
          { w: 'The main reason is …', pos: 'mẫu', ipa: '/ðə ˌmeɪn ˈriːzn ɪz/', vi: 'Lý do chính là…', ex: 'The main reason is the price.', exVi: 'Lý do chính là giá.', more: 'Muốn nói cả câu thì thêm that: The main reason is **that** I have no time.' },
          { w: 'For example, …', pos: 'mẫu', ipa: '/fər ɪɡˈzæmpl/', vi: 'Ví dụ,…', ex: 'For example, I study on the bus.', exVi: 'Ví dụ, mình học trên xe buýt.', more: 'Ví dụ thật của bạn hay hơn ví dụ chung chung.' },
          { w: "You're right about that.", pos: 'câu', ipa: '/jər ˈraɪt əˌbaʊt ˌðæt/', vi: 'Chỗ đó bạn đúng.', ex: "You're right about that, but it's not cheap.", exVi: 'Chỗ đó bạn đúng, nhưng nó không rẻ.' },
          { w: 'I feel the same way.', pos: 'câu', ipa: '/aɪ ˌfiːl ðə ˌseɪm ˈweɪ/', vi: 'Mình cũng nghĩ thế.', ex: 'You love quiet places? I feel the same way.', exVi: 'Bạn thích chỗ yên tĩnh à? Mình cũng thế.' },
          { w: 'a waste of time', pos: 'cụm', ipa: '/ə ˌweɪst əv ˈtaɪm/', vi: 'phí thời gian', ex: 'Long meetings are a waste of time for me.', exVi: 'Với mình, họp dài là phí thời gian.', more: 'Câu này khá mạnh. Chê **việc**, đừng chê người.' },
          { w: "It's worth a try.", pos: 'câu', ipa: '/ɪts ˌwɝːθ ə ˈtraɪ/', vi: 'Đáng thử đấy.', ex: "It's free, so it's worth a try.", exVi: 'Nó miễn phí nên đáng thử đấy.' },
          { w: 'Both are fine, but …', pos: 'mẫu', ipa: '/ˌboʊθ ər ˈfaɪn bət/', vi: 'Cái nào cũng được, nhưng…', ex: 'Both are fine, but I like this one more.', exVi: 'Cái nào cũng được, nhưng mình thích cái này hơn.', more: 'Nói thêm phần sau **but**, nếu không người nghe vẫn chưa biết bạn chọn gì.' },
          { w: "That's just my opinion.", pos: 'câu', ipa: '/ˌðæts ˌdʒʌst ˈmaɪ əˌpɪnjən/', vi: 'Đó chỉ là ý kiến của mình.', ex: "I don't like the color. That's just my opinion.", exVi: 'Mình không thích màu này. Đó chỉ là ý kiến của mình.', more: 'Thêm sau câu chê cho nhẹ. Đừng thêm sau mọi câu.' },
          { w: "It's up to you.", pos: 'câu', ipa: '/ɪts ˌʌp tə ˈjuː/', vi: 'Tuỳ bạn quyết định.', ex: "We can film today or tomorrow. It's up to you.", exVi: 'Mình quay hôm nay hay mai cũng được. Tuỳ bạn.', more: 'Bạn quyết: **up to you**. Tuỳ tình huống: **it depends**.' },
          { w: 'Tell me in the comments.', pos: 'câu', ipa: '/ˌtel mi ɪn ðə ˈkɑːments/', vi: 'Bình luận cho mình biết nhé.', ex: 'Which one do you like? Tell me in the comments.', exVi: 'Bạn thích cái nào? Bình luận cho mình biết nhé.' },
        ],
      },
      { t: 'h', text: '2. Dựng một ý ba câu' },
      {
        t: 'examples',
        items: [
          { en: 'For me, short videos are better.', vi: 'Với mình thì video ngắn tốt hơn.' },
          { en: 'For me, short videos are better because I can watch them at lunch.', vi: 'Với mình thì video ngắn tốt hơn vì mình xem được lúc ăn trưa.' },
          { en: 'For example, yesterday I learned three new words in one minute.', vi: 'Ví dụ, hôm qua mình học được ba từ mới trong một phút.' },
          { en: "But that's just my opinion. What do you like?", vi: 'Nhưng đó chỉ là ý kiến của mình. Còn bạn thích gì?' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd18-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: âm /θ/ trong **think, both, worth**. Đầu lưỡi chạm nhẹ răng trên, thổi hơi, không đọc thành "t" hay "s".',
        items: [
          { text: "I don't think so.", ipa: 'aɪ doʊnt θɪŋk soʊ', vi: 'think: /θ/ đầu, /ŋk/ cuối; khác sink' },
          { text: 'Both are fine.', ipa: 'boʊθ ər faɪn', vi: 'both kết thúc bằng /θ/, nối nhẹ sang are' },
          { text: "It's worth a try.", ipa: 'ɪts wɝːθ ə traɪ', vi: 'worth‿a nối liền' },
          { text: 'The main reason is the price.', ipa: 'ðə meɪn riːzn ɪz ðə praɪs', vi: 'reason có /z/ ở giữa; price có /s/ cuối' },
          { text: 'I feel the same way.', ipa: 'aɪ fiːl ðə seɪm weɪ', vi: 'same: giữ môi khép ở /m/' },
          { text: "It's up to you.", ipa: 'ɪts ʌp tə ju', vi: 'its‿up nối liền; sức vào you' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'I think … because + câu.',
            vi: 'Sau because là chủ ngữ + động từ. Nếu chỉ có danh từ thì dùng **because of**.',
            examples: [
              { en: 'I think this app is better because it works offline.', vi: 'Mình nghĩ ứng dụng này tốt hơn vì nó chạy được khi không có mạng.' },
              { en: 'I stayed home because it was raining.', vi: 'Mình ở nhà vì trời mưa.' },
              { en: 'I stayed home because of the rain.', vi: 'Mình ở nhà vì mưa.' },
            ],
          },
          {
            formula: "I don't think + câu khẳng định.",
            vi: 'Người Việt hay nói "Mình nghĩ nó không…". Tiếng Anh thường đẩy chữ "không" lên trước think.',
            examples: [
              { en: "I don't think it's a good idea.", vi: 'Mình nghĩ đó không phải ý hay.' },
              { en: "I don't think you need a big camera.", vi: 'Mình nghĩ bạn không cần máy quay to.' },
              { en: "I don't think he's coming.", vi: 'Mình nghĩ anh ấy không tới.' },
            ],
          },
          {
            formula: "You're right about that, but …",
            vi: 'Công nhận một phần trước, rồi mới nói ý khác.',
            examples: [
              { en: "You're right about that, but it takes a lot of time.", vi: 'Chỗ đó bạn đúng, nhưng nó mất nhiều thời gian.' },
              { en: "You're right about the price, but I like the sound.", vi: 'Bạn đúng về giá, nhưng mình thích âm thanh của nó.' },
              { en: 'Both are fine, but the first one is clearer.', vi: 'Cái nào cũng được, nhưng cái đầu rõ hơn.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd18-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I think … because … · I don't think … · You're right about that, but …",
        items: [
          { q: 'Với mình thì buổi tối tốt hơn.', hint: 'evenings', answers: ['For me, evenings are better.', 'Evenings are better for me.', 'For me, the evening is better.', 'The evening is better for me.', 'For me, nights are better.', 'For me, evening is better.'], why: '**For me**, …' },
          { q: 'Lý do chính là giá.', hint: 'reason', answers: ['The main reason is the price.', "The main reason's the price.", 'The main reason is price.', 'The biggest reason is the price.'], why: 'The main **reason** is…' },
          { q: 'Mình nghĩ đó không phải ý hay.', hint: "don't think", answers: ["I don't think it's a good idea.", "I don't think that's a good idea.", "I don't think this is a good idea.", "I think it's not a good idea.", "I think that's not a good idea.", "I think it isn't a good idea."], why: "Tự nhiên nhất: **I don't think** it's… I think it's not… vẫn hiểu được." },
          { q: 'Mình thích nó vì nó dễ dùng.', hint: 'because, easy', answers: ["I like it because it's easy to use.", "I like it because it's easy.", "I love it because it's easy to use.", "I like this because it's easy to use.", "I like that it's easy to use."], why: 'because + **it\'s easy to use**' },
          { q: 'Chỗ đó bạn đúng, nhưng nó không rẻ.', hint: 'right, cheap', answers: ["You're right about that, but it's not cheap.", "You're right about that, but it isn't cheap.", "You're right, but it's not cheap.", "You're right, but it isn't cheap."], why: 'right **about** that' },
          { q: 'Tuỳ bạn quyết định.', hint: 'up', answers: ["It's up to you.", "That's up to you.", "It's your choice.", "It's your decision.", 'You decide.', 'Up to you.', "It's all up to you."], why: "It's **up to you**." },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I\'m agree with you.~~ → **I agree with you.** agree là động từ, không cần am.',
          '~~Because it\'s raining, so I stay home.~~ → **Because it\'s raining, I\'m staying home.** Có because thì bỏ so.',
          '~~I stayed home because of it was raining.~~ → **because it was raining** hoặc **because of the rain**',
          '"The reason is because…": nhiều người bản ngữ vẫn nói vậy, nhưng khi viết nên chọn **The reason is that…**',
          'Muốn nói "tuỳ bạn" thì dùng **It\'s up to you**. **It depends** nghĩa là "còn tuỳ tình huống".',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd18-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & một ý trong 45 giây',
    goal: 'Đáp ngay 5 câu hỏi ý kiến, rồi nói một ý 45 giây có lý do, ví dụ và câu hỏi lại.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Bị hỏi bất ngờ thì mua hai giây bằng **"Hmm, for me…"** rồi chọn đại một bên.', 'Mỗi ý chỉ cần **một** lý do. Ba lý do nói vội thì người nghe không nhớ cái nào.'] },
      { t: 'h', text: '1. Năm câu hỏi ý kiến' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **ý kiến + because**.' },
      {
        t: 'listen',
        id: 'bcd18-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Câu số 3 là một ý kiến, không phải câu hỏi. Đáp lại cho lịch sự.',
        lines: [
          { who: '1', voice: 'us-nu', text: 'Coffee or tea in the morning?', vi: 'Buổi sáng uống cà phê hay trà?' },
          { who: '2', voice: 'uk-nam', text: 'Why do you want to learn English?', vi: 'Vì sao bạn muốn học tiếng Anh?' },
          { who: '3', voice: 'us-nam', text: 'I think online classes are a waste of time.', vi: 'Mình nghĩ lớp học trên mạng chỉ phí thời gian.' },
          { who: '4', voice: 'uk-nu', text: 'Should children have their own phones?', vi: 'Trẻ con có nên có điện thoại riêng không?' },
          { who: '5', voice: 'us-nam', text: 'Do you want to film today or tomorrow?', vi: 'Bạn muốn quay hôm nay hay mai?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd18-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Coffee, because it wakes me up.', 'Yes, I drink in the morning.', 'It is seven in the morning.'], correct: 0, why: 'Câu hỏi "A or B?" thì **chọn một**, không đáp yes hay no.' },
          { q: 'Câu số 2', options: ['I learned English at school.', 'English is a language I like it.', 'The main reason is my job.'], correct: 2, why: '"Why…?" hỏi lý do: **The main reason is…**' },
          { q: 'Câu số 3', options: ['You are wrong. They are good.', "Some are, but I don't think all of them are.", 'Yes, I have a class online today.'], correct: 1, why: 'Công nhận một phần rồi nói khác. "You are wrong." nghe rất gắt.' },
          { q: 'Câu số 4', options: ['For me, twelve is old enough.', 'My child has a small phone.', 'No, the phone is not mine.'], correct: 0, why: 'Hỏi ý kiến chung: mở bằng **For me**. old enough = đủ lớn.' },
          { q: 'Câu số 5', options: ['Yes, I want to film with you.', 'I filmed it yesterday morning.', "Both are fine. It's up to you."], correct: 2, why: 'Ngày nào cũng được: **Both are fine. It\'s up to you.**' },
        ],
      },
      { t: 'h', text: '2. Một ý, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Đề', sub: '… or …? Which is better?' },
          { label: 'Ý', sub: 'For me, …' },
          { label: 'Lý do', sub: 'The main reason is …' },
          { label: 'Ví dụ', sub: 'For example, …' },
          { label: 'Hỏi lại', sub: 'That\'s just my opinion. What about you?' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Nora nói về giờ học',
        lines: [
          { who: 'Nora', role: 'c', text: 'Morning or evening? When is the best time to study a language?', vi: 'Sáng hay tối? Lúc nào học ngoại ngữ là tốt nhất?' },
          { who: 'Nora', role: 'c', text: 'For me, mornings are better. The main reason is that my head is clear.', vi: 'Với mình thì buổi sáng tốt hơn. Lý do chính là đầu óc mình tỉnh táo.' },
          { who: 'Nora', role: 'c', text: 'For example, I can learn ten words before breakfast. After dinner, I can only learn two!', vi: 'Ví dụ, trước bữa sáng mình học được mười từ. Sau bữa tối thì chỉ được hai!' },
          { who: 'Nora', role: 'c', text: "My brother is different. He studies at midnight, and it works for him.", vi: 'Em trai mình thì khác. Nó học lúc nửa đêm, và nó thấy hợp.' },
          { who: 'Nora', role: 'c', text: "So that's just my opinion. When do you study? Tell me in the comments.", vi: 'Nên đó chỉ là ý kiến của mình. Bạn học lúc nào? Bình luận cho mình biết nhé.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd18-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Videos or books: which is better for learning a language? Give one reason and one example.',
          'Is it better to work at home or at an office? Why?',
          'Your friend says speaking to a computer is strange. What do you think?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: câu hỏi để người xem trả lời' },
      { t: 'p', text: 'Câu hỏi có **hai lựa chọn** thì dễ trả lời hơn câu "What do you think?" chung chung.' },
      {
        t: 'examples',
        items: [
          { en: 'Morning or evening? Tell me in the comments.', vi: 'Sáng hay tối? Bình luận cho mình biết nhé.' },
          { en: "I like the first one more. What about you?", vi: 'Mình thích cái đầu hơn. Còn bạn?' },
          { en: "Maybe you don't feel the same way, and that's OK.", vi: 'Có thể bạn không nghĩ giống mình, và vậy cũng được.' },
        ],
      },
      { t: 'p', text: 'Hỏi ý trợ lý AI thì hỏi cả lý do: **"Which title is better? Give me one reason."**, **"I like the second one, but make it shorter."**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd18-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 18',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 12 tới Ngày 17.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd18-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn ở nhà vì trời mưa:', options: ['I stayed home because of it rained.', 'I stayed home because the rain.', 'I stayed home because it rained.'], correct: 2, why: 'because + câu: **it rained**.' },
          { q: 'Nói rằng bạn đồng ý:', options: ['I agree with you.', "I'm agree with you.", 'I am agreeing you.'], correct: 0, why: 'agree là động từ thường.' },
          { q: 'Để người kia chọn:', options: ["It's depend you.", "It's up to you.", "It's on to you."], correct: 1, why: "**It's up to you.**" },
          { q: 'Nói nhẹ rằng bạn nghĩ khác:', options: ["You're wrong about everything.", 'That is a stupid idea.', "You're right about that, but it's slow."], correct: 2, why: 'Công nhận một phần, rồi **but**.' },
          { q: '(Ôn Ngày 17) Bạn đang nấu ăn thì mất điện:', options: ['I was cooking when the lights went out.', 'I cooked when the lights were going out.', 'I was cook when the lights went out.'], correct: 0, why: '**was cooking** when … **went** out' },
          { q: '(Ôn Ngày 16) Bảo người ta nhìn góc trên bên trái:', options: ['Look at the left top corner.', 'Look at the top left corner.', 'Look at the up left corner.'], correct: 1, why: '**top left**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd18-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'For ___, I walk to work every day.', hint: 'ví dụ', answers: ['example', 'instance'], why: 'For **example**, …' },
          { q: "It's only two dollars. It's ___ a try.", hint: 'đáng', answers: ['worth'], why: "It's **worth** a try." },
          { q: "I was late because ___ the rain.", hint: 'giới từ', answers: ['of'], why: 'because **of** + danh từ' },
          { q: 'Coffee and tea? ___ are fine.', hint: 'cả hai', answers: ['Both', 'They both', 'Both of them', 'Either'], why: '**Both** are fine. Either cũng gặp khi nói nhanh, đúng sách thì là either **is** fine.' },
          { q: '(Ôn Ngày 14) I ___ to work on Saturdays. My boss needs me.', hint: 'phải', answers: ['have', 'need', 'had'], why: 'I **have** to…' },
          { q: "(Ôn Ngày 12) Walking isn't as fast ___ cycling.", hint: 'bằng', answers: ['as'], why: 'not as fast **as**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd18-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Mình không nghĩ vậy.', hint: 'think', answers: ["I don't think so.", "I don't think that's right.", "I don't agree."] },
          { q: 'Mình nghĩ video ngắn tốt hơn.', hint: 'short', answers: ['I think short videos are better.', 'I think that short videos are better.', 'I think shorter videos are better.', 'I think a short video is better.'] },
          { q: 'Mình cũng nghĩ thế.', hint: 'feel, same', answers: ['I feel the same way.', 'I feel the same.', 'I think so, too.', 'I think the same.', 'I agree.', 'I agree with you.', 'I think the same thing.', 'Me too.'] },
          { q: 'Bình luận cho mình biết nhé.', hint: 'tell me', answers: ['Tell me in the comments.', 'Let me know in the comments.', 'Please tell me in the comments.', 'Please let me know in the comments.', 'Leave a comment and let me know.'] },
          { q: '(Ôn Ngày 13) Bạn nên nghỉ một chút.', hint: 'should, break', answers: ['You should take a break.', 'You should have a break.', 'You should take a short break.', 'You should get some rest.', 'You should rest a little.', 'You should rest for a bit.', 'You should rest a bit.', 'You should take a little break.', 'You should take a rest.', 'You should have a rest.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd18-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Lý do', spell: "I like it because it's easy to use.", answer: "I like it because it's easy to use.", alt: ['I like it because it is easy to use.'] },
          { label: 'Đồng ý một phần', spell: "You're right about the price.", answer: "You're right about the price.", alt: ['You are right about the price.'] },
          { label: 'Không cần', spell: "I don't think you need a big camera.", answer: "I don't think you need a big camera.", alt: ['I do not think you need a big camera.'] },
          { label: 'Hỏi lại', spell: 'Which one do you like?', answer: 'Which one do you like?' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 19: **quay một video 60 giây**. Vấp thì nói lại câu đó, không quay lại từ đầu. Tối nay chọn sẵn **một ý** và sạc điện thoại.'] },
    ],
  },
];
