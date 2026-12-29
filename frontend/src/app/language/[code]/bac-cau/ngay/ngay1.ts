/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 1: giới thiệu mình, nói thêm được hai câu.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd1-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 * Vai nữ = a / c, vai nam = b / examiner (khung gán giọng theo vai). Mọi hội thoại, câu ví dụ đều tự soạn.
 */
import type { Lesson } from '../data';

export const NGAY_1: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd1-nghe',
    kind: 'listening',
    title: 'Nghe: lần đầu tới góc tiếng Anh',
    goal: 'Nghe chậm rồi nghe tốc độ thường một cuộc làm quen, nắm được người ta sống ở đâu, làm gì và vì sao tới đây.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Bạn đã biết nói tên, quê, nghề bằng từng câu rời. Hôm nay bạn ghép chúng lại thành **30 giây** liền mạch và biết hỏi lại người kia.',
          'Cách làm cho cả khoá: **Đáp → Thêm một câu → Hỏi lại**. Đáp một chữ rồi im thì cuộc nói chuyện dừng ở đó.',
          'Khoá này theo chân **Vy**, làm ở một hiệu sách tại Cần Thơ. Cuối tuần Vy quay video về món ăn, và cô muốn nói tiếng Anh trong video của mình.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['books', 'woman-raising-hand', 'waving-hand', 'speech-balloon'],
        caption: 'Sáng thứ Bảy, góc tiếng Anh miễn phí ở thư viện. **Vy** ngồi xuống một bàn trống. **Nora**, người Anh, tới bắt chuyện.',
      },
      {
        t: 'p',
        text: 'Đầu trang có các nút tốc độ 0.75×, 1×, 1.25×. **Lượt 1**: chọn **0.75×**, chưa mở lời thoại, chỉ cần nắm ý chính. **Lượt 2**: chọn **1×**, vẫn chưa mở lời thoại. **Lượt 3**: mở lời thoại, vừa nghe vừa đọc nhỏ theo.',
      },
      {
        t: 'listen',
        id: 'bcd1-nghe-canh',
        title: 'At the English corner',
        note: 'Nghe xem Vy sống ở đâu, làm gì và vì sao tới đây.',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: 'Hi there! Is this your first time here?', vi: 'Chào bạn! Đây là lần đầu bạn tới đây à?' },
          { who: 'Vy', voice: 'us-nu', text: "Yes, it is. I'm Vy.", vi: 'Vâng, đúng rồi. Mình là Vy.' },
          { who: 'Nora', voice: 'uk-nu', text: "Lovely to meet you, Vy. I'm Nora. I help here on Saturdays.", vi: 'Rất vui được gặp bạn, Vy. Mình là Nora. Thứ Bảy nào mình cũng phụ giúp ở đây.' },
          { who: 'Vy', voice: 'us-nu', text: 'Nice to meet you, too. Where are you from, Nora?', vi: 'Mình cũng rất vui được gặp bạn. Bạn đến từ đâu vậy, Nora?' },
          { who: 'Nora', voice: 'uk-nu', text: "I'm from Leeds. It's a city in the north of England. How about you?", vi: 'Mình đến từ Leeds. Đó là một thành phố ở miền bắc nước Anh. Còn bạn?' },
          { who: 'Vy', voice: 'us-nu', text: "I'm from Ca Mau, but I live in Can Tho now. I moved here two years ago.", vi: 'Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ. Mình chuyển tới đây hai năm trước.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Oh, nice. And what do you do?', vi: 'Ồ, hay nhỉ. Thế bạn làm nghề gì?' },
          { who: 'Vy', voice: 'us-nu', text: 'I work at a bookshop near the river. On weekends, I make short videos.', vi: 'Mình làm ở một hiệu sách gần sông. Cuối tuần mình quay video ngắn.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Really? What kind of videos?', vi: 'Thật à? Video loại gì vậy?' },
          { who: 'Vy', voice: 'us-nu', text: 'Food videos. I visit small places and talk about the food.', vi: 'Video về đồ ăn. Mình ghé các quán nhỏ rồi nói về món ăn ở đó.' },
          { who: 'Nora', voice: 'uk-nu', text: 'That sounds fun! Do you speak English in your videos?', vi: 'Nghe vui quá! Bạn có nói tiếng Anh trong video không?' },
          { who: 'Vy', voice: 'us-nu', text: "Not yet. That's why I'm here!", vi: 'Chưa. Vì thế mình mới tới đây!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd1-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Bây giờ Vy sống ở đâu?', options: ['Cà Mau', 'Leeds', 'Cần Thơ', 'Một nơi gần biển'], correct: 2, why: '"I\'m from Ca Mau, **but I live in Can Tho now**." Cà Mau là quê, Cần Thơ là nơi đang sống.' },
          { q: 'Vy làm việc ở đâu?', options: ['Ở một hiệu sách', 'Ở thư viện', 'Ở một quán ăn nhỏ', 'Ở một trường học'], correct: 0, why: '"**I work at a bookshop** near the river." Quán ăn nhỏ là nơi Vy ghé để quay video.' },
          { q: 'Nora tới đây giúp vào ngày nào?', options: ['Mỗi ngày', 'Thứ Bảy', 'Chủ nhật', 'Thứ Hai'], correct: 1, why: '"I help here **on Saturdays**." Thêm **-s** vào tên thứ nghĩa là tuần nào cũng vậy.' },
          { q: 'Video của Vy nói về gì?', options: ['Sách mới', 'Dòng sông', 'Nước Anh', 'Đồ ăn'], correct: 3, why: '"**Food videos.** I visit small places and talk about the food."' },
          { q: 'Nora hỏi Vy có nói tiếng Anh trong video không. Vy đáp thế nào?', options: ['Có, luôn luôn', 'Không, Vy không thích', 'Chưa, nên Vy mới tới đây', 'Có, nhưng hiếm khi'], correct: 2, why: '"**Not yet.** That\'s why I\'m here!" **Not yet** = hiện giờ chưa, sau này có thể có.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['your **first time**', '/jər ˌfɝːs ˈtaɪm/', 'Hai âm /t/ đứng cạnh nhau, người nói thường chỉ bật một lần.'],
          ['I **live in** Can Tho', '/aɪ ˈlɪv ɪn/', 'Âm /v/ dính sang "in", nghe như "li-vin".'],
          ['What **kind of** videos', '/ˈkaɪnd əv/', '"of" rất nhẹ, khi nói nhanh có người bỏ luôn âm /v/.'],
          ['**Not yet**', '/ˌnɑːt ˈjet/', 'Âm /t/ cuối thường chỉ chặn hơi lại, không bật rõ.'],
        ],
        caption: 'Đây là cách nói thường gặp, không phải luật. Người nói chậm hoặc nói rõ vẫn có thể bật đủ từng âm.',
      },
      {
        t: 'dictation',
        id: 'bcd1-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Câu hỏi khi thấy người mới', spell: 'Is this your first time here?', answer: 'Is this your first time here?' },
          { label: 'Chuyển tới từ khi nào', spell: 'I moved here two years ago.', answer: 'I moved here two years ago.', alt: ['I moved here 2 years ago.'] },
          { label: 'Hỏi loại nào', spell: 'What kind of videos?', answer: 'What kind of videos?' },
          { label: 'Nói lý do', spell: "That's why I'm here.", answer: "That's why I'm here.", alt: ['That is why I am here.', "That is why I'm here.", "That's why I am here."] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd1-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: quê, nơi ở, việc làm',
    goal: 'Nói trôi 12 cụm câu của hôm nay, rồi thay từ để thành câu về chính bạn.',
    minutes: 16,
    blocks: [
      {
        t: 'recap',
        items: [
          'Bấm loa, nghe, rồi **nói đè theo** ngay khi tiếng còn đang phát. Mỗi cụm làm ba lần.',
          'Sau đó dựng câu dài từ từng cụm nhỏ, và thay từ của mình vào.',
        ],
      },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Is this your first time here?', pos: 'câu', ipa: '/ɪz ˌðɪs jər ˌfɝːst ˈtaɪm hɪr/', vi: 'Đây là lần đầu bạn tới đây à?', ex: 'Hi! Is this your first time here?', exVi: 'Chào bạn! Đây là lần đầu bạn tới đây à?', more: 'Câu bắt chuyện dễ dùng ở lớp học, câu lạc bộ, sự kiện.' },
          { w: 'but I live in … now', pos: 'mẫu', ipa: '/bət aɪ ˈlɪv ɪn … naʊ/', vi: 'nhưng giờ mình sống ở…', ex: "I'm from Ca Mau, but I live in Can Tho now.", exVi: 'Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ.' },
          { w: 'I moved here two years ago.', pos: 'câu', ipa: '/aɪ ˈmuːvd hɪr ˌtuː ˈjɪrz əˌɡoʊ/', vi: 'Mình chuyển tới đây hai năm trước.', ex: 'I moved here two years ago for work.', exVi: 'Mình chuyển tới đây hai năm trước để đi làm.', more: 'Mới chuyển thì nói **last month**, **last year** (không kèm ago).' },
          { w: 'I work at a bookshop.', pos: 'câu', ipa: '/aɪ ˈwɝːk ət ə ˈbʊkʃɑːp/', vi: 'Mình làm ở một hiệu sách.', ex: 'I work at a bookshop near the river.', exVi: 'Mình làm ở một hiệu sách gần sông.', more: 'Người Mỹ hay nói **bookstore** hơn. Cả hai đều hiểu được.' },
          { w: 'near the river', pos: 'cụm', ipa: '/ˌnɪr ðə ˈrɪvər/', vi: 'gần sông', ex: 'Our house is near the river.', exVi: 'Nhà mình gần sông.', more: 'Không có "to": near the river, không phải ~~near to the river~~ trong câu nói thường ngày.' },
          { w: 'on weekends', pos: 'cụm', ipa: '/ɑːn ˈwiːkendz/', vi: 'vào các ngày cuối tuần', ex: "I don't work on weekends.", exVi: 'Cuối tuần mình không đi làm.', more: 'Mỹ: **on weekends / on the weekend**. Anh: **at weekends / at the weekend** (A0 dạy cách này).' },
          { w: 'make short videos', pos: 'cụm', ipa: '/ˌmeɪk ˌʃɔːrt ˈvɪdioʊz/', vi: 'làm video ngắn', ex: 'I make short videos about food.', exVi: 'Mình làm video ngắn về đồ ăn.' },
          { w: 'What kind of …?' , pos: 'mẫu', ipa: '/ˈwʌt ˌkaɪnd əv/', vi: '… loại gì?', ex: 'What kind of music do you like?', exVi: 'Bạn thích loại nhạc nào?' },
          { w: 'Not yet.', pos: 'câu', ipa: '/ˌnɑːt ˈjet/', vi: 'Chưa.', ex: 'Do you speak English at work? — Not yet.', exVi: 'Bạn có nói tiếng Anh ở chỗ làm không? — Chưa.' },
          { w: "That's why I'm here.", pos: 'câu', ipa: '/ˌðæts ˈwaɪ aɪm ˌhɪr/', vi: 'Vì thế mình mới tới đây.', ex: "I want to speak better. That's why I'm here.", exVi: 'Mình muốn nói tốt hơn. Vì thế mình mới tới đây.', more: 'Nói lý do trước, rồi mới nói **That\'s why…**' },
          { w: 'Welcome to my channel.', pos: 'câu', ipa: '/ˈwelkəm tə maɪ ˈtʃænl/', vi: 'Chào mừng bạn tới kênh của mình.', ex: "Hi everyone, I'm Vy. Welcome to my channel.", exVi: 'Chào mọi người, mình là Vy. Chào mừng tới kênh của mình.', more: 'Chào mừng **tới** đâu thì dùng **to**, không dùng ~~in~~.' },
          { w: 'in this video', pos: 'cụm', ipa: '/ɪn ˌðɪs ˈvɪdioʊ/', vi: 'trong video này', ex: "In this video, I'm at a small noodle shop.", exVi: 'Trong video này, mình đang ở một quán mì nhỏ.' },
        ],
      },
      { t: 'h', text: '2. Dựng câu dài từ từng cụm' },
      { t: 'p', text: 'Nói dòng đầu cho trôi rồi mới sang dòng sau. Dòng sau **giữ nguyên** phần cũ và nối thêm một cụm.' },
      {
        t: 'examples',
        items: [
          { en: 'I work at a bookshop.', vi: 'Mình làm ở một hiệu sách.' },
          { en: 'I work at a bookshop near the river.', vi: 'Mình làm ở một hiệu sách gần sông.' },
          { en: 'I live in Can Tho now.', vi: 'Giờ mình sống ở Cần Thơ.' },
          { en: "I'm from Ca Mau, but I live in Can Tho now.", vi: 'Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ.' },
          { en: 'I make short videos.', vi: 'Mình làm video ngắn.' },
          { en: 'On weekends, I make short videos about food.', vi: 'Cuối tuần, mình làm video ngắn về đồ ăn.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd1-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: âm cuối của **live** /v/, **work** /k/, **moved** /vd/. Người Việt hay nuốt mất các âm này.',
        items: [
          { text: 'I live near the river.', ipa: 'aɪ lɪv nɪr ðə rɪvər', vi: 'live có /v/ cuối: răng trên chạm môi dưới, có tiếng rung' },
          { text: 'I work at a bookshop.', ipa: 'aɪ wɝːk ət ə bʊkʃɑːp', vi: 'nối /k/ của work sang at, đọc liền một hơi' },
          { text: 'I moved here two years ago.', ipa: 'aɪ muːvd hɪr tuː jɪrz əɡoʊ', vi: 'moved kết thúc bằng /vd/, không thêm âm tiết' },
          { text: 'What kind of videos?', ipa: 'wʌt kaɪnd əv vɪdioʊz', vi: 'of đọc nhẹ /əv/' },
          { text: "That's why I'm here.", ipa: 'ðæts waɪ aɪm hɪr', vi: 'nhấn vào why' },
          { text: 'Welcome to my channel.', ipa: 'welkəm tə maɪ tʃænl', vi: 'to đọc nhẹ /tə/, nhấn CHAN-' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "I'm from + quê, but I live in + nơi ở + now.",
            vi: 'Quê một nơi, sống một nơi. Vẫn ở quê thì nói: I was born here, and I still live here.',
            examples: [
              { en: "I'm from Hue, but I live in Da Nang now.", vi: 'Mình quê Huế, nhưng giờ mình sống ở Đà Nẵng.' },
              { en: "She's from Leeds, but she lives in Can Tho now.", vi: 'Cô ấy quê ở Leeds, nhưng giờ sống ở Cần Thơ.' },
              { en: 'I was born here, and I still live here.', vi: 'Mình sinh ra ở đây và vẫn sống ở đây.' },
            ],
          },
          {
            formula: 'S + V2 + … + khoảng thời gian + ago.',
            vi: 'Việc xảy ra cách đây bao lâu. Động từ ở quá khứ, ago đứng sau khoảng thời gian.',
            examples: [
              { en: 'I moved here three months ago.', vi: 'Mình chuyển tới đây ba tháng trước.' },
              { en: 'I started this job a year ago.', vi: 'Mình bắt đầu công việc này một năm trước.' },
              { en: 'We met two weeks ago.', vi: 'Bọn mình gặp nhau hai tuần trước.' },
            ],
          },
          {
            formula: 'I work at / for + nơi làm. · I study at + trường.',
            vi: 'at = làm ở chỗ đó, for = làm cho công ty đó. Phần lớn nơi làm cần a/an hoặc the.',
            examples: [
              { en: 'I work at a small hotel.', vi: 'Mình làm ở một khách sạn nhỏ.' },
              { en: 'I work for a phone company.', vi: 'Mình làm cho một công ty điện thoại.' },
              { en: 'I work from home.', vi: 'Mình làm việc ở nhà.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd1-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I'm from …, but I live in … now. · … ago. · I work at a …",
        items: [
          { q: 'Mình quê Huế, nhưng giờ mình sống ở Đà Nẵng.', hint: 'but, live, now', answers: ["I'm from Hue, but I live in Da Nang now.", "I'm from Hue, but now I live in Da Nang.", "I'm from Hue, but I now live in Da Nang.", 'I come from Hue, but I live in Da Nang now.', 'I come from Hue, but now I live in Da Nang.', "I'm from Hue, but I'm living in Da Nang now.", "I'm from Hue, but now I'm living in Da Nang."], why: 'Chuyện đang đúng thì dùng hiện tại: **live**. Để **now** ở cuối là gọn nhất.' },
          { q: 'Mình chuyển tới đây ba năm trước.', hint: 'move, here', answers: ['I moved here three years ago.', 'I moved here 3 years ago.', 'Three years ago, I moved here.', 'I came here three years ago.', 'I came here 3 years ago.'], why: '**move → moved** vì có **ago**.' },
          { q: 'Anh ấy làm ở một quán cà phê.', hint: 'work, café', answers: ['He works at a café.', 'He works in a café.', 'He works at a coffee shop.', 'He works in a coffee shop.'], why: 'Chủ ngữ **He** nên động từ thêm **-s**: works.' },
          { q: 'Cuối tuần, mình làm video ngắn.', hint: 'weekend, make, short', answers: ['On weekends, I make short videos.', 'I make short videos on weekends.', 'At weekends, I make short videos.', 'I make short videos at weekends.', 'At the weekend, I make short videos.', 'I make short videos at the weekend.', 'On the weekend, I make short videos.', 'I make short videos on the weekend.'], why: 'on weekends (Mỹ) và at weekends (Anh) đều đúng.' },
          { q: 'Bạn thích loại nhạc nào?', hint: 'kind, music', answers: ['What kind of music do you like?', 'What type of music do you like?', 'What sort of music do you like?', 'What music do you like?'], why: 'What kind of + danh từ + do you like?' },
          { q: 'Vì thế mình học tiếng Anh.', hint: "that's why, learn", answers: ["That's why I learn English.", "That's why I'm learning English.", "That's why I study English.", "That's why I'm studying English."], why: 'Sau **That\'s why** là một câu bình thường: chủ ngữ + động từ.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I from Ca Mau.~~ → **I\'m from Ca Mau.** Tiếng Việt không cần "là" ở đây, tiếng Anh cần **am**.',
          '~~I live here two years ago.~~ → **I moved here two years ago.** "ago" chỉ thời điểm một việc xảy ra, không chỉ việc kéo dài.',
          '~~I work at bookshop.~~ → **I work at a bookshop.** Có vài cụm không dùng a/the: **at home**, **at work**, **at school**.',
          '~~What kind of video you make?~~ → **What kind of videos do you make?** Câu hỏi cần **do**.',
          'Được hỏi "Where are you from?" mà chỉ đáp "Hue." thì không sai, nhưng người kia phải tự nghĩ câu tiếp. Thêm một câu: **It\'s a quiet city.**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd1-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & tự giới thiệu 30 giây',
    goal: 'Đáp ngay 5 câu hỏi không báo trước, rồi tự nói 30 giây về mình mà không đọc giấy.',
    minutes: 14,
    blocks: [
      {
        t: 'recap',
        items: [
          'Khi bị hỏi bất ngờ, đáp **ngắn trước**, thêm một câu sau. Im ba giây để nghĩ là bình thường.',
          'Cần thêm thời gian thì nói **Um, let me think.** rồi đáp.',
        ],
      },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      {
        t: 'p',
        text: 'Bấm nghe, **đừng mở lời thoại**. Nghe hết một câu hỏi thì bấm dừng, đáp to thành tiếng, rồi phát lại để nghe câu tiếp theo. Làm xong mới mở lời thoại kiểm tra.',
      },
      {
        t: 'listen',
        id: 'bcd1-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Đáp to từng câu. Mỗi câu đáp hai ý: ý chính và một ý thêm.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'So, what do you do?', vi: 'Thế bạn làm nghề gì?' },
          { who: '2', voice: 'us-nam', text: 'Do you live near here?', vi: 'Bạn sống gần đây không?' },
          { who: '3', voice: 'uk-nu', text: 'When did you move here?', vi: 'Bạn chuyển tới đây khi nào?' },
          { who: '4', voice: 'us-nam', text: 'What do you do on weekends?', vi: 'Cuối tuần bạn làm gì?' },
          { who: '5', voice: 'uk-nu', text: 'Why do you want to learn English?', vi: 'Vì sao bạn muốn học tiếng Anh?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd1-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ["I'm fine, thanks.", 'I work at a hotel.', "I'm doing it now."], correct: 1, why: '"What do you do?" hỏi **nghề**, không hỏi đang làm gì hay có khoẻ không.' },
          { q: 'Câu hỏi số 2', options: ['Yes, five minutes away.', "Yes, I'm from Hue, too.", 'Yes, I like it here a lot.'], correct: 0, why: '"Do you live near here?" hỏi **gần hay xa**. "five minutes away" = cách đây năm phút.' },
          { q: 'Câu hỏi số 3', options: ['By bus.', 'Every year.', 'Last year.'], correct: 2, why: '"When did you…?" hỏi **thời điểm** trong quá khứ. "Every year" là thói quen, "By bus" là phương tiện.' },
          { q: 'Câu hỏi số 4', options: ['I play badminton.', "It's on Sunday.", 'Two days a week.'], correct: 0, why: 'Hỏi **làm gì** thì đáp bằng một việc.' },
          { q: 'Câu hỏi số 5', options: ['Twice a week.', 'At the library.', 'For my job, mostly.'], correct: 2, why: '"Why" hỏi **lý do**. "For my job, mostly" = chủ yếu là vì công việc.' },
        ],
      },
      { t: 'h', text: '2. Tự giới thiệu 30 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm chặng của 30 giây',
        steps: [
          { label: 'Chào, tên', sub: "Hi, I'm Vy." },
          { label: 'Quê, nơi ở', sub: "I'm from …, but I live in … now." },
          { label: 'Việc đang làm', sub: 'I work at / study at …' },
          { label: 'Cuối tuần', sub: 'On weekends, I …' },
          { label: 'Lý do, hỏi lại', sub: "That's why I'm here. How about you?" },
        ],
      },
      { t: 'p', text: 'Nghe bài của Vy một lượt. Sau đó viết ra giấy **năm từ khoá** của bạn, mỗi chặng một từ, không viết cả câu. Nói theo năm từ đó.' },
      {
        t: 'examples',
        items: [
          { en: "Hi, I'm Vy.", vi: 'Chào bạn, mình là Vy.' },
          { en: "I'm from Ca Mau, but I live in Can Tho now. I moved here two years ago.", vi: 'Mình quê Cà Mau, nhưng giờ mình sống ở Cần Thơ. Mình chuyển tới đây hai năm trước.' },
          { en: 'I work at a bookshop near the river.', vi: 'Mình làm ở một hiệu sách gần sông.' },
          { en: 'On weekends, I make short videos about food.', vi: 'Cuối tuần, mình làm video ngắn về đồ ăn.' },
          { en: "I want to speak English in my videos. That's why I'm here. How about you?", vi: 'Mình muốn nói tiếng Anh trong video. Vì thế mình mới tới đây. Còn bạn thì sao?' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd1-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me about yourself. Where are you from, and where do you live now?',
          'What do you do, and what do you do on weekends?',
          'Why are you learning English?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: ba câu mở đầu video' },
      { t: 'p', text: 'Mở máy quay điện thoại và nói ba câu này. Chỉ cần đổi tên và chỗ đang đứng.' },
      {
        t: 'examples',
        items: [
          { en: "Hi everyone, I'm Vy. Welcome to my channel.", vi: 'Chào mọi người, mình là Vy. Chào mừng tới kênh của mình.' },
          { en: "In this video, I'm at a small noodle shop in Can Tho.", vi: 'Trong video này, mình đang ở một quán mì nhỏ ở Cần Thơ.' },
          { en: "Let's go inside!", vi: 'Mình cùng vào trong nhé!' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd1-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 1',
    goal: 'Làm 21 câu ngắn để biết cụm nào đã nhớ, cụm nào cần nói lại.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch, đừng tra lại bài. Sai câu nào thì về Bài 2, **nói to** cụm đó ba lần.', 'Có vài câu ôn khoá Nền tảng A0.'] },
      {
        t: 'mcq',
        id: 'bcd1-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Người ta hỏi "Where are you from?". Bạn đáp:', options: ["I'm live in Hue. And you?", 'I from Hue. And you?', "I'm from Hue. And you?"], correct: 2, why: '**I\'m from** + quê. "I\'m live" sai vì có hai động từ.' },
          { q: 'Bạn chuyển nhà cách đây một năm:', options: ['I moved here a year ago.', 'I move here a year ago.', 'I moved here last year ago.'], correct: 0, why: 'Có **ago** thì động từ ở quá khứ. Dùng **last year** thì bỏ ago.' },
          { q: 'A hỏi: "Do you drive?" B đáp: "Not yet." B muốn nói gì?', options: ['Không bao giờ lái', 'Hiện chưa lái', 'Đã thôi lái'], correct: 1, why: '**Not yet** = tới giờ thì chưa.' },
          { q: 'Câu mở đầu video:', options: ['Welcome in my channel.', 'Welcome to my channel.', 'Welcome my channel.'], correct: 1, why: '**Welcome to** + nơi.' },
          { q: 'Bạn muốn biết người kia xem phim thể loại nào:', options: ['What kind of films do you like?', 'What kind of films you like?', 'What films kind do you like?'], correct: 0, why: 'What kind of + danh từ + **do you** + động từ?' },
          { q: '(Ôn A0) Chị mình … ở một trường học.', options: ['My sister work at a school.', 'My sister working at a school.', 'My sister works at a school.'], correct: 2, why: 'My sister = she, nên **works**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd1-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "I'm from Hue, ___ I live in Da Nang now.", hint: 'nhưng', answers: ['but'], why: 'but nối hai ý trái chiều: quê ở một nơi, sống ở nơi khác.' },
          { q: 'We moved here three years ___.', hint: 'trước, cách đây', answers: ['ago'], why: 'khoảng thời gian + **ago**' },
          { q: 'I work ___ a small hotel.', hint: 'giới từ', answers: ['at', 'in', 'for'], why: 'at / in = làm ở chỗ đó, for = làm cho khách sạn đó. Cả ba đều được.' },
          { q: "I want to speak better. That's ___ I'm here.", hint: 'lý do', answers: ['why'], why: "That's **why** + câu." },
          { q: 'What kind ___ music do you like?', hint: 'giới từ', answers: ['of'], why: 'kind **of**' },
          { q: '(Ôn A0) He ___ coffee.', hint: 'not / like', answers: ["doesn't like", 'does not like'], why: 'He → **doesn\'t** + động từ nguyên mẫu.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd1-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đây là lần đầu bạn tới đây à?', hint: 'first time', answers: ['Is this your first time here?', 'Is it your first time here?', 'Is this the first time you have been here?'] },
          { q: 'Mình sống gần chợ.', hint: 'near, market', answers: ['I live near the market.', 'I live near a market.', 'I live close to the market.', 'I live close to a market.', 'I live by the market.'] },
          { q: 'Chào mọi người, mình là Vy.', hint: 'everyone', answers: ["Hi everyone, I'm Vy.", "Hello everyone, I'm Vy.", 'Hi everyone, my name is Vy.', 'Hello everyone, my name is Vy.', "Hi everyone, my name's Vy.", "Hello everyone, my name's Vy.", "Hey everyone, I'm Vy.", "Hi everybody, I'm Vy.", "Hello everybody, I'm Vy.", "Hi all, I'm Vy.", "Hi guys, I'm Vy."] },
          { q: 'Trong video này, mình ở một quán mì nhỏ.', hint: 'video, noodle shop', answers: ["In this video, I'm at a small noodle shop.", "In this video, I'm in a small noodle shop.", "In this video, I'm at a small noodle place.", "In this video, I'm at a small noodle restaurant.", "In this video, I'm in a small noodle restaurant.", "I'm at a small noodle shop in this video."] },
          { q: 'Còn bạn thì sao?', hint: 'about', answers: ['How about you?', 'What about you?', 'And you?', 'How about yourself?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd1-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Nơi ở', spell: 'I live near the river now.', answer: 'I live near the river now.' },
          { label: 'Hỏi thời điểm', spell: 'When did you move here?', answer: 'When did you move here?' },
          { label: 'Hỏi cuối tuần', spell: 'What do you do on weekends?', answer: 'What do you do on weekends?' },
          { label: 'Lịch làm', spell: 'I usually work on Saturdays.', answer: 'I usually work on Saturdays.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 2: kể **một ngày bình thường** trong 45 giây, và nói mất bao lâu để đi làm. Trước khi ngủ, nói lại 30 giây giới thiệu một lần nữa.'] },
    ],
  },
];
