/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 2: kể một ngày bình thường.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd2-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_2: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd2-nghe',
    kind: 'listening',
    title: 'Nghe: một ngày của Quân',
    goal: 'Nghe một người kể ngày thường của mình, bắt được giờ giấc, phương tiện và mất bao lâu.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Hôm qua bạn đã giới thiệu mình trong 30 giây. Khởi động: nói lại một lần, **không nhìn giấy**.',
          'Bạn đã biết "I get up at six" từ khoá Nền tảng. Hôm nay bạn xâu các việc đó thành **45 giây** kể một ngày, có trước, có sau và mất bao lâu.',
          'Gặp thêm một người mới: **Quân**, bạn của Vy, sửa máy tính.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['steaming-bowl', 'motor-scooter', 'laptop', 'soccer-ball'],
        caption: 'Vẫn ở góc tiếng Anh. **Nora** hỏi **Quân** một ngày bình thường của anh trôi qua thế nào.',
      },
      { t: 'p', text: '**Lượt 1**: tốc độ **0.75×**, chưa mở lời thoại. **Lượt 2**: **1×**, vẫn chưa mở. **Lượt 3**: mở lời thoại và đọc nhỏ theo.' },
      {
        t: 'listen',
        id: 'bcd2-nghe-canh',
        title: "Quân's normal day",
        note: 'Nghe xem Quân đi làm bằng gì, mất bao lâu và làm gì sau giờ làm.',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: "So, Quân, what's a normal day like for you?", vi: 'Quân này, một ngày bình thường của bạn thế nào?' },
          { who: 'Quân', voice: 'us-nam', text: 'Well, I get up at six thirty. I take a quick shower and get dressed.', vi: 'À, mình dậy lúc sáu rưỡi. Mình tắm nhanh rồi thay đồ.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Do you have breakfast at home?', vi: 'Bạn ăn sáng ở nhà à?' },
          { who: 'Quân', voice: 'us-nam', text: 'No, I get noodles near my house. Then I go to work by motorbike.', vi: 'Không, mình ăn mì ở gần nhà. Rồi mình đi làm bằng xe máy.' },
          { who: 'Nora', voice: 'uk-nu', text: 'How long does it take?', vi: 'Đi mất bao lâu?' },
          { who: 'Quân', voice: 'us-nam', text: 'It takes me about twenty minutes. A bit longer when it rains.', vi: 'Mình đi mất khoảng hai mươi phút. Trời mưa thì lâu hơn một chút.' },
          { who: 'Nora', voice: 'uk-nu', text: 'And what do you do at work?', vi: 'Thế ở chỗ làm bạn làm gì?' },
          { who: 'Quân', voice: 'us-nam', text: 'I fix computers. I usually finish around six.', vi: 'Mình sửa máy tính. Mình thường xong việc khoảng sáu giờ.' },
          { who: 'Nora', voice: 'uk-nu', text: 'What do you do after work?', vi: 'Sau giờ làm bạn làm gì?' },
          { who: 'Quân', voice: 'us-nam', text: 'I play football on Tuesdays and Thursdays. Other days, I just go home and cook.', vi: 'Thứ Ba và thứ Năm mình đá bóng. Những ngày khác mình chỉ về nhà nấu ăn.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Do you go to bed late?', vi: 'Bạn có đi ngủ muộn không?' },
          { who: 'Quân', voice: 'us-nam', text: 'I try to go to bed before eleven. But I watch videos in bed, so… you know!', vi: 'Mình cố đi ngủ trước mười một giờ. Nhưng mình hay nằm xem video, nên… bạn biết rồi đấy!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd2-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Quân ăn sáng ở đâu?', options: ['Ở nhà, trước khi tắm', 'Ở chỗ làm', 'Ở một chỗ gần nhà', 'Quân không ăn sáng'], correct: 2, why: '"I get noodles **near my house**." Ở đây **get** nghĩa là mua, lấy.' },
          { q: 'Quân đi làm mất bao lâu?', options: ['Khoảng 12 phút', 'Khoảng 20 phút', 'Khoảng 30 phút', 'Khoảng 1 tiếng'], correct: 1, why: '"It takes me about **twenty** minutes." Nghe kỹ để không nhầm với **twelve**.' },
          { q: 'Khi trời mưa thì sao?', options: ['Đi lâu hơn một chút', 'Quân đi xe buýt', 'Quân nghỉ ở nhà', 'Quân đi sớm hơn'], correct: 0, why: '"**A bit longer** when it rains." A bit longer = lâu hơn một chút.' },
          { q: 'Quân đá bóng vào những ngày nào?', options: ['Thứ Hai, thứ Tư', 'Thứ Bảy, Chủ nhật', 'Tối nào cũng đá', 'Thứ Ba, thứ Năm'], correct: 3, why: '"on **Tuesdays** and **Thursdays**".' },
          { q: 'Vì sao Quân hay ngủ muộn?', options: ['Vì làm về muộn', 'Vì nằm xem video', 'Vì đá bóng về khuya', 'Vì nấu ăn lâu'], correct: 1, why: '"But I **watch videos in bed**, so… you know!" Người nói bỏ lửng, người nghe tự hiểu.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['**get up at** six', '/ˌɡet ˈʌp ət/', 'Ba từ dính liền. Người Mỹ thường đọc /t/ giữa hai nguyên âm gần như /d/ rất nhanh.'],
          ['How long **does it** take', '/dəz ɪt/', '"does" không nhấn nên rất ngắn.'],
          ['go **to** work', '/ˌɡoʊ tə ˈwɝːk/', '"to" đọc nhẹ /tə/. Nghe ra go… work là được.'],
          ['around **six**, before **eleven**', 'nhấn ở con số', 'Số là phần mang thông tin, nên tai chờ ở cuối câu.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd2-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Hỏi mất bao lâu', spell: 'How long does it take?', answer: 'How long does it take?' },
          { label: 'Đáp mất bao lâu', spell: 'It takes me about twenty minutes.', answer: 'It takes me about twenty minutes.', alt: ['It takes me about 20 minutes.'] },
          { label: 'Giờ xong việc', spell: 'I usually finish around six.', answer: 'I usually finish around six.', alt: ['I usually finish around 6.'] },
          { label: 'Ngày trong tuần', spell: 'I play football on Tuesdays and Thursdays.', answer: 'I play football on Tuesdays and Thursdays.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd2-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: trước, sau, mất bao lâu',
    goal: 'Nói trôi 12 cụm câu về một ngày, rồi thay giờ giấc và phương tiện của chính bạn vào.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mỗi cụm: nghe, nói đè theo, rồi nói một mình. Ba lần.', 'Khi thay từ, dùng **giờ thật và xe thật của bạn**. Câu đúng với đời mình thì nhớ lâu hơn.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "What's a normal day like for you?", pos: 'câu', ipa: '/ˌwʌts ə ˌnɔːrml ˈdeɪ laɪk fər ˌjuː/', vi: 'Một ngày bình thường của bạn thế nào?', ex: "So, what's a normal day like for you?", exVi: 'Này, một ngày bình thường của bạn thế nào?', more: 'Hỏi **What is … like?** là hỏi "thế nào", không phải hỏi thích hay không.' },
          { w: 'take a quick shower', pos: 'cụm', ipa: '/ˌteɪk ə ˌkwɪk ˈʃaʊər/', vi: 'tắm nhanh', ex: 'I take a quick shower before work.', exVi: 'Mình tắm nhanh trước khi đi làm.', more: 'Người Anh hay nói **have a shower**.' },
          { w: 'get dressed', pos: 'cụm', ipa: '/ˌɡet ˈdrest/', vi: 'mặc đồ, thay đồ', ex: 'I get dressed and leave the house at seven.', exVi: 'Mình thay đồ rồi ra khỏi nhà lúc bảy giờ.' },
          { w: 'go to work by motorbike', pos: 'cụm', ipa: '/ˌɡoʊ tə ˈwɝːk baɪ ˈmoʊtərbaɪk/', vi: 'đi làm bằng xe máy', ex: 'I go to work by motorbike.', exVi: 'Mình đi làm bằng xe máy.', more: '**by** + xe, không có a/the: by bus, by car. Đi bộ thì nói gọn: **I walk to work.**' },
          { w: 'How long does it take?', pos: 'câu', ipa: '/ˌhaʊ ˈlɔːŋ dəz ɪt ˌteɪk/', vi: 'Mất bao lâu?', ex: 'How long does it take by bus?', exVi: 'Đi xe buýt mất bao lâu?' },
          { w: 'It takes me about …', pos: 'mẫu', ipa: '/ɪt ˈteɪks mi əˌbaʊt/', vi: 'Mình mất khoảng…', ex: 'It takes me about twenty minutes.', exVi: 'Mình mất khoảng hai mươi phút.', more: 'Nói chung cho mọi người thì bỏ me: **It takes about twenty minutes.**' },
          { w: 'a bit longer', pos: 'cụm', ipa: '/ə ˌbɪt ˈlɔːŋɡər/', vi: 'lâu hơn một chút', ex: 'It takes a bit longer on Mondays.', exVi: 'Thứ Hai thì lâu hơn một chút.' },
          { w: 'when it rains', pos: 'cụm', ipa: '/wen ɪt ˈreɪnz/', vi: 'khi trời mưa', ex: 'I take the bus when it rains.', exVi: 'Trời mưa thì mình đi xe buýt.' },
          { w: 'around six', pos: 'cụm', ipa: '/əˌraʊnd ˈsɪks/', vi: 'khoảng sáu giờ', ex: 'I usually finish around six.', exVi: 'Mình thường xong việc khoảng sáu giờ.', more: 'Không cần thêm at: **around six** hoặc **at around six** đều được.' },
          { w: 'after work', pos: 'cụm', ipa: '/ˌæftər ˈwɝːk/', vi: 'sau giờ làm', ex: 'What do you do after work?', exVi: 'Sau giờ làm bạn làm gì?', more: 'Còn đi học thì nói **after class**, **after school**.' },
          { w: 'I try to …', pos: 'mẫu', ipa: '/aɪ ˈtraɪ tə/', vi: 'Mình cố gắng…', ex: 'I try to go to bed before eleven.', exVi: 'Mình cố đi ngủ trước mười một giờ.' },
          { w: 'Remind me to …', pos: 'mẫu', ipa: '/rɪˈmaɪnd mi tə/', vi: 'Nhắc mình … nhé.', ex: 'Remind me to call Nora at five.', exVi: 'Nhắc mình gọi cho Nora lúc năm giờ nhé.', more: 'Dùng được với người và với máy. Nhờ người thì thêm **please**.' },
        ],
      },
      { t: 'h', text: '2. Dựng câu dài từ từng cụm' },
      {
        t: 'examples',
        items: [
          { en: 'I go to work.', vi: 'Mình đi làm.' },
          { en: 'I go to work by motorbike.', vi: 'Mình đi làm bằng xe máy.' },
          { en: 'It takes me about twenty minutes.', vi: 'Mình mất khoảng hai mươi phút.' },
          { en: 'It takes me about twenty minutes to get to work.', vi: 'Mình mất khoảng hai mươi phút để tới chỗ làm.' },
          { en: 'I take a quick shower.', vi: 'Mình tắm nhanh.' },
          { en: 'I take a quick shower before breakfast.', vi: 'Mình tắm nhanh trước bữa sáng.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd2-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: đọc **nối** và đọc **nhẹ** các từ nhỏ (to, at, does). Câu nghe trôi hơn hẳn khi từ nhỏ ngắn lại.',
        items: [
          { text: 'I get up at six.', ipa: 'aɪ ɡet ʌp ət sɪks', vi: 'get‿up‿at đọc liền; six có đủ /ks/ cuối' },
          { text: 'How long does it take?', ipa: 'haʊ lɔːŋ dəz ɪt teɪk', vi: 'nhấn long, does rất nhẹ' },
          { text: 'It takes me about twenty minutes.', ipa: 'ɪt teɪks mi əbaʊt twenti mɪnɪts', vi: 'takes có /ks/, minutes có /ts/' },
          { text: 'I take a quick shower.', ipa: 'aɪ teɪk ə kwɪk ʃaʊər', vi: 'take‿a nối; shower bắt đầu bằng /ʃ/, không phải /s/' },
          { text: 'I usually finish around six.', ipa: 'aɪ juːʒuəli fɪnɪʃ əraʊnd sɪks', vi: 'finish kết thúc bằng /ʃ/' },
          { text: 'What do you do after work?', ipa: 'wʌt də jə duː æftər wɝːk', vi: 'do đầu tiên nhẹ, do thứ hai nhấn' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'It takes (me) + thời gian + to + động từ.',
            vi: 'Ai đó mất bao lâu để làm gì. Chủ ngữ là It, không phải I.',
            examples: [
              { en: 'It takes me ten minutes to get dressed.', vi: 'Mình mất mười phút để thay đồ.' },
              { en: 'It takes her an hour to get to work.', vi: 'Cô ấy mất một tiếng để tới chỗ làm.' },
              { en: 'It takes about five minutes to walk there.', vi: 'Đi bộ tới đó mất khoảng năm phút.' },
            ],
          },
          {
            formula: 'việc A + before / after + danh từ',
            vi: 'before = trước, after = sau. Có thể đặt cụm này lên đầu câu.',
            examples: [
              { en: 'I check my phone before breakfast.', vi: 'Mình xem điện thoại trước bữa sáng.' },
              { en: 'After lunch, I have a coffee.', vi: 'Sau bữa trưa, mình uống một ly cà phê.' },
              { en: 'She studies English after dinner.', vi: 'Sau bữa tối cô ấy học tiếng Anh.' },
            ],
          },
          {
            formula: 'I go to … by + xe. · I walk to …',
            vi: 'Cũng nói được bằng động từ: I take the bus. / I drive. / I ride my bike.',
            examples: [
              { en: 'I go to school by bus.', vi: 'Mình đi học bằng xe buýt.' },
              { en: 'I walk to work.', vi: 'Mình đi bộ đi làm.' },
              { en: 'I take the bus on rainy days.', vi: 'Ngày mưa mình đi xe buýt.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd2-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'It takes me … to … · before / after + danh từ · by + xe',
        items: [
          { q: 'Mình mất mười lăm phút để tới chỗ làm.', hint: 'It takes…', answers: ['It takes me fifteen minutes to get to work.', 'It takes me 15 minutes to get to work.', 'It takes me fifteen minutes to go to work.', 'It takes me 15 minutes to go to work.', 'It takes fifteen minutes to get to work.', 'It takes 15 minutes to get to work.', 'It takes me fifteen minutes to get to my workplace.', 'It takes me fifteen minutes to get to the office.'], why: '**get to work** là tới nơi. "go to work" trong mẫu này cũng có người nói.' },
          { q: 'Mình đi học bằng xe buýt.', hint: 'by', answers: ['I go to school by bus.', 'I go to school on the bus.', 'I take the bus to school.', 'I take a bus to school.', 'I get the bus to school.', 'I catch the bus to school.', 'I go to class by bus.', 'I take the bus to class.'], why: 'by + xe, không có the: **by bus**.' },
          { q: 'Sau giờ làm bạn làm gì?', hint: 'after', answers: ['What do you do after work?', 'What do you usually do after work?', 'After work, what do you do?'], why: 'Hai chữ do: một để hỏi, một nghĩa là "làm".' },
          { q: 'Mình học tiếng Anh trước bữa sáng.', hint: 'before', answers: ['I study English before breakfast.', 'I learn English before breakfast.', 'Before breakfast, I study English.', 'Before breakfast, I learn English.'], why: 'before + tên bữa ăn, thường không có the khi nói về thói quen.' },
          { q: 'Mình cố dậy lúc sáu giờ.', hint: 'try to', answers: ['I try to get up at six.', 'I try to get up at 6.', "I try to get up at six o'clock.", 'I try to wake up at six.', 'I try to wake up at 6.', "I'm trying to get up at six."], why: 'try **to** + động từ. wake up = tỉnh giấc, get up = ra khỏi giường.' },
          { q: 'Mình thường ăn tối khoảng bảy giờ.', hint: 'usually, around', answers: ['I usually have dinner around seven.', 'I usually have dinner at around seven.', 'I usually have dinner at about seven.', 'I usually have dinner about seven.', 'I usually eat dinner around seven.', 'I usually eat dinner at around seven.', 'I usually have dinner around 7.', 'I usually eat dinner around 7.', "I usually have dinner around seven o'clock.", 'I often have dinner around seven.'], why: '**usually** đứng trước động từ thường.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I take 20 minutes go to work.~~ → **It takes me 20 minutes to get to work.**',
          '~~I go to work by my motorbike.~~ → **by motorbike** hoặc **on my motorbike**. Có my thì đổi sang on.',
          '~~I very like football.~~ → **I really like football.** "very" không đứng trước động từ.',
          '~~After work, I go home cook.~~ → **After work, I go home and cook.** Hai việc nối bằng **and**.',
          '**I sleep at eleven** dễ bị hiểu là "lúc mười một giờ thì mình đang ngủ". Nói giờ lên giường thì dùng **I go to bed at eleven.**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd2-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & kể một ngày trong 45 giây',
    goal: 'Đáp ngay 5 câu hỏi về giờ giấc, kể một ngày của bạn, và nói vài lệnh ngắn cho máy.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Bị hỏi giờ mà chưa chắc thì nói **around** hoặc **about**. Không cần đúng từng phút.', 'Vẫn theo nhịp: **đáp → thêm một câu**.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, bấm dừng, đáp to, rồi phát lại để nghe câu sau.' },
      {
        t: 'listen',
        id: 'bcd2-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Đáp bằng chuyện thật của bạn. Mỗi câu hai ý.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'What time do you usually get up?', vi: 'Bạn thường dậy lúc mấy giờ?' },
          { who: '2', voice: 'uk-nu', text: 'How do you get to work or school?', vi: 'Bạn đi làm hay đi học bằng gì?' },
          { who: '3', voice: 'us-nam', text: 'How long does it take?', vi: 'Mất bao lâu?' },
          { who: '4', voice: 'uk-nu', text: 'Do you cook dinner?', vi: 'Bạn có nấu bữa tối không?' },
          { who: '5', voice: 'us-nam', text: 'What do you do before bed?', vi: 'Trước khi đi ngủ bạn làm gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd2-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['Around six thirty.', 'About six hours.', 'Six days a week.'], correct: 0, why: '"What time…?" hỏi **giờ**. "six hours" là độ dài.' },
          { q: 'Câu hỏi số 2', options: ['It starts at eight.', 'Very well, thanks.', "I walk. It's not far."], correct: 2, why: '"How do you get to…?" hỏi **đi bằng cách nào**.' },
          { q: 'Câu hỏi số 3', options: ['At ten past seven.', 'About ten minutes.', 'Ten times a week.'], correct: 1, why: '"How long…?" hỏi **bao lâu**.' },
          { q: 'Câu hỏi số 4', options: ['Sometimes. I make easy things.', 'Yes, I had dinner yesterday.', "It's rice and fish tonight."], correct: 0, why: 'Hỏi thói quen, nên đáp bằng **mức thường xuyên**, rồi thêm một ý.' },
          { q: 'Câu hỏi số 5', options: ['My bed is small.', 'Before eleven.', 'I read a little.'], correct: 2, why: 'Hỏi **làm gì**, không hỏi mấy giờ. "I read a little" = mình đọc sách một chút.' },
        ],
      },
      { t: 'h', text: '2. Kể một ngày trong 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm mốc trong ngày của Quân',
        steps: [
          { label: '6:30', sub: 'get up, quick shower' },
          { label: '7:15', sub: 'breakfast, go to work' },
          { label: '6 p.m.', sub: 'finish work' },
          { label: 'After work', sub: 'football or cooking' },
          { label: '11 p.m.', sub: 'go to bed' },
        ],
      },
      { t: 'p', text: 'Ghi **năm mốc** của bạn ra giấy, mỗi mốc vài chữ. Nghe Quân kể, rồi kể ngày của bạn. Không cần kể hết mọi việc, năm việc là đủ.' },
      {
        t: 'dialogue',
        title: 'Quân kể',
        lines: [
          { who: 'Quân', role: 'b', text: 'On a normal day, I get up at six thirty and take a quick shower.', vi: 'Ngày thường, mình dậy lúc sáu rưỡi và tắm nhanh.' },
          { who: 'Quân', role: 'b', text: 'After breakfast, I go to work by motorbike. It takes me about twenty minutes.', vi: 'Sau bữa sáng, mình đi làm bằng xe máy. Mình mất khoảng hai mươi phút.' },
          { who: 'Quân', role: 'b', text: 'I fix computers all day, and I finish around six.', vi: 'Mình sửa máy tính cả ngày và xong việc khoảng sáu giờ.' },
          { who: 'Quân', role: 'b', text: 'After work, I play football or go home and cook.', vi: 'Sau giờ làm, mình đá bóng hoặc về nhà nấu ăn.' },
          { who: 'Quân', role: 'b', text: 'I try to go to bed before eleven. How about you?', vi: 'Mình cố đi ngủ trước mười một giờ. Còn bạn thì sao?' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd2-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me about a normal day. What do you do in the morning?',
          'How do you get to work or school, and how long does it take?',
          'What do you do in the evening?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: ra lệnh ngắn cho máy' },
      { t: 'p', text: 'Ra lệnh cho máy thì thường mở đầu bằng **động từ**, câu ngắn và rõ. Không cần "please". Mỗi trợ lý hỗ trợ lệnh khác nhau, nên có thể bạn phải thử cách nói khác.' },
      {
        t: 'examples',
        items: [
          { en: 'Open the calendar.', vi: 'Mở lịch.' },
          { en: 'Set an alarm for six thirty.', vi: 'Đặt báo thức lúc sáu rưỡi.' },
          { en: 'Remind me to call Nora at five.', vi: 'Nhắc mình gọi cho Nora lúc năm giờ.' },
          { en: "What's on my calendar today?", vi: 'Hôm nay lịch của mình có gì?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd2-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 2',
    goal: 'Làm 21 câu ngắn, trong đó có vài câu ôn Ngày 1.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd2-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn muốn hỏi đi mất bao lâu:', options: ['How long does it take?', 'How long do you take it?', 'How long is it takes?'], correct: 0, why: 'Chủ ngữ **it** nên dùng **does**, động từ giữ nguyên: take.' },
          { q: 'Bạn mất nửa tiếng để tới chỗ làm:', options: ['I take me half an hour to get to work.', 'It takes me half an hour to get to work.', 'It takes me half an hour get to the work.'], correct: 1, why: 'It takes + người + thời gian + **to** + động từ.' },
          { q: 'Bạn đi làm bằng xe máy:', options: ['I go to work with motorbike.', 'I go to work by the motorbike.', 'I go to work by motorbike.'], correct: 2, why: '**by** + tên xe, không có a/the/my.' },
          { q: '"What\'s your office like?" hỏi gì?', options: ['Bạn có thích văn phòng không', 'Văn phòng của bạn thế nào', 'Văn phòng của bạn ở đâu'], correct: 1, why: '**What\'s … like?** = thế nào.' },
          { q: 'Ra lệnh cho điện thoại:', options: ['Set an alarm for seven.', 'You set an alarm seven.', 'Setting an alarm for seven.'], correct: 0, why: 'Câu lệnh mở đầu bằng động từ nguyên mẫu.' },
          { q: '(Ôn Ngày 1) Bạn chuyển tới đây hai năm trước:', options: ['I move here two years ago.', "I'm here two years ago.", 'I moved here two years ago.'], correct: 2, why: 'Có **ago** thì động từ ở quá khứ: moved.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd2-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: '___ takes me ten minutes to get dressed.', hint: 'chủ ngữ', answers: ['It'], why: 'Mẫu này mở bằng **It**.' },
          { q: 'I go to school ___ bus.', hint: 'giới từ', answers: ['by'], why: '**by** bus' },
          { q: 'I try ___ go to bed early.', hint: 'một từ nhỏ', answers: ['to'], why: 'try **to** + động từ' },
          { q: 'I take the bus ___ it rains.', hint: 'khi', answers: ['when', 'if', 'whenever'], why: 'when = khi, if = nếu. Cả hai đều hợp nghĩa.' },
          { q: 'I play football ___ Tuesdays.', hint: 'giới từ', answers: ['on'], why: 'on + thứ. Người Mỹ nói nhanh có khi bỏ on, nhưng khi học nên nói đủ.' },
          { q: '(Ôn Ngày 1) What kind of videos ___ you make?', hint: 'trợ động từ', answers: ['do', 'did', 'can'], why: 'Hỏi thói quen thì dùng **do**. "did" hỏi quá khứ, "can" hỏi khả năng, câu vẫn đúng.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd2-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Mất bao lâu?', hint: 'how long', answers: ['How long does it take?', 'How long will it take?'] },
          { q: 'Mình xong việc khoảng năm giờ.', hint: 'finish, around', answers: ['I finish work around five.', 'I finish work at around five.', 'I finish work at about five.', 'I finish work about five.', 'I finish around five.', 'I finish at around five.', 'I finish at about five.', 'I finish work around 5.', 'I finish around 5.', "I finish work around five o'clock.", 'I get off work around five.', 'I get off work at around five.'] },
          { q: 'Sau bữa tối, mình xem video.', hint: 'after, watch', answers: ['After dinner, I watch videos.', 'I watch videos after dinner.', 'After dinner, I watch a video.', 'I watch a video after dinner.'] },
          { q: 'Nhắc mình gọi cho mẹ lúc tám giờ.', hint: 'remind', answers: ['Remind me to call my mom at eight.', 'Remind me to call my mother at eight.', 'Remind me to call my mum at eight.', 'Remind me to call mom at eight.', 'Remind me to call mum at eight.', 'Remind me to call my mom at 8.', 'Remind me to call my mother at 8.', 'Remind me to call my mum at 8.', "Remind me to call my mom at eight o'clock.", "Remind me to call my mother at eight o'clock.", 'Please remind me to call my mom at eight.', 'Please remind me to call my mother at eight.', 'At eight, remind me to call my mom.'] },
          { q: '(Ôn Ngày 1) Vì thế mình mới tới đây.', hint: "that's why", answers: ["That's why I'm here.", "That's why I came here.", "So that's why I'm here."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd2-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Cách đi', spell: 'I go to work by motorbike.', answer: 'I go to work by motorbike.' },
          { label: 'Khi trời mưa', spell: 'It takes a bit longer when it rains.', answer: 'It takes a bit longer when it rains.' },
          { label: 'Giờ đi ngủ', spell: 'I try to go to bed before eleven.', answer: 'I try to go to bed before eleven.', alt: ['I try to go to bed before 11.'] },
          { label: 'Lệnh cho máy', spell: 'Open the calendar.', answer: 'Open the calendar.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 3: khi nghe hụt, hỏi lại **đúng một chỗ** thay vì bắt người ta nói lại từ đầu. Tối nay, trước khi ngủ, nhẩm lại một ngày của bạn bằng năm câu.'] },
    ],
  },
];
