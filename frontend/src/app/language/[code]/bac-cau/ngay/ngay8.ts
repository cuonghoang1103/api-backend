/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 8: nhờ người và ra lệnh cho máy.
 * Giao tiếp Ngày 15 dạy các bậc lịch sự cao hơn (would you mind…); ngày này chỉ dùng can / could và cách nhận lời, từ chối ngắn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd8-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_8: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd8-nghe',
    kind: 'listening',
    title: 'Nghe: chuẩn bị buổi góc tiếng Anh',
    goal: 'Nghe ba lời nhờ khác nhau trong một căn phòng bận rộn và biết ai nhận, ai từ chối.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: hẹn một người bạn bằng bốn câu. **Rảnh không, giờ nào, ở đâu, chốt lại.**',
          'Bạn đã biết "Can I have…?" khi gọi món. Hôm nay bạn nhờ người khác **làm một việc**, nhận lời, và từ chối mà không gượng.',
          'Nửa sau của ngày: **ra lệnh cho máy**. Mở, đóng, lưu, tìm, bật, tắt. Câu ngắn, bắt đầu bằng động từ.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['chair', 'laptop', 'speaker-high-volume', 'books'],
        caption: 'Thứ Bảy, 20 phút trước giờ bắt đầu. **Nora** chuẩn bị phòng ở thư viện. **Vy** và **Quân** tới sớm.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm xem Nora nhờ **mấy việc**. **Lượt 2**: **1×**, ghi việc nào ai làm. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd8-nghe-canh',
        title: 'Can you give me a hand?',
        note: 'Đếm số việc Nora nhờ, và xem Quân chưa làm được việc nào ngay.',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: 'Oh, good, you two are early! Can you give me a hand?', vi: 'Ôi may quá, hai bạn tới sớm! Giúp mình một tay được không?' },
          { who: 'Vy', voice: 'us-nu', text: 'Of course. What do you need?', vi: 'Dĩ nhiên rồi. Bạn cần gì?' },
          { who: 'Nora', voice: 'uk-nu', text: 'Could you move those chairs, please? We need a big circle.', vi: 'Bạn chuyển mấy cái ghế kia giúp mình nhé? Mình cần xếp thành vòng tròn to.' },
          { who: 'Vy', voice: 'us-nu', text: 'Sure, no problem. How many people are coming?', vi: 'Được, không sao. Có bao nhiêu người tới?' },
          { who: 'Nora', voice: 'uk-nu', text: 'About twelve. Quân, can you do me a favor?', vi: 'Khoảng mười hai. Quân ơi, giúp mình một việc được không?' },
          { who: 'Quân', voice: 'us-nam', text: 'Yeah, what is it?', vi: 'Ừ, việc gì thế?' },
          { who: 'Nora', voice: 'uk-nu', text: 'The speaker is too quiet. Can you turn it up a little?', vi: 'Cái loa nhỏ tiếng quá. Bạn vặn to lên một chút được không?' },
          { who: 'Quân', voice: 'us-nam', text: "Sorry, I can't right now. I need to plug in the laptop first. The battery is low.", vi: 'Xin lỗi, giờ mình chưa làm được. Mình phải cắm máy tính trước đã. Pin sắp hết rồi.' },
          { who: 'Nora', voice: 'uk-nu', text: "Oh, right. Take your time.", vi: 'À, phải rồi. Bạn cứ từ từ.' },
          { who: 'Quân', voice: 'us-nam', text: 'OK, done. Now the speaker. Is this better?', vi: 'Xong rồi. Giờ tới cái loa. Thế này được hơn chưa?' },
          { who: 'Nora', voice: 'uk-nu', text: "That's perfect, thanks. You two are the best!", vi: 'Tuyệt rồi, cảm ơn nhé. Hai bạn là nhất!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd8-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Nora nhờ Vy làm gì?', options: ['Mua thêm ghế', 'Chuyển ghế', 'Dọn sách', 'Đếm người'], correct: 1, why: '"Could you **move those chairs**, please?"' },
          { q: 'Khoảng bao nhiêu người sẽ tới?', options: ['Hai', 'Hai mươi', 'Mười', 'Mười hai'], correct: 3, why: '"About **twelve**." Đừng nhầm với twenty.' },
          { q: 'Cái loa bị sao?', options: ['Tiếng nhỏ quá', 'Tiếng to quá', 'Hết pin', 'Bị hỏng'], correct: 0, why: '"The speaker is **too quiet**." Hết pin là máy tính.' },
          { q: 'Vì sao Quân chưa chỉnh loa ngay?', options: ['Vì anh không biết chỉnh', 'Vì anh sắp phải về', 'Vì anh phải cắm máy trước', 'Vì anh thấy loa đã đủ to'], correct: 2, why: '"**I need to plug in the laptop first.**" Từ chối kèm một lý do ngắn.' },
          { q: '"Take your time" nghĩa là gì?', options: ['Bạn cứ từ từ', 'Bạn lấy đồng hồ đi', 'Bạn tới đúng giờ nhé', 'Bạn nhanh lên'], correct: 0, why: '**Take your time** = cứ từ từ, không cần vội.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['**Could you** move', '/kʊdʒə ˈmuːv/', 'Âm /d/ và /j/ hay nhập thành /dʒ/. Chữ l trong could câm.'],
          ['give me **a hand**', '/ˌɡɪv mi ə ˈhænd/', 'Nghe cả cụm: giúp một tay. Không phải đưa bàn tay.'],
          ['**turn it up**', '/ˌtɝːn ɪt ˈʌp/', 'Ba từ dính liền. Nhấn vào up: chỉnh to lên.'],
          ['I **need to** plug', '/ˈniːd tə/', 'Âm /d/ rất ngắn, to đọc nhẹ.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd8-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Nhờ giúp', spell: 'Can you give me a hand?', answer: 'Can you give me a hand?' },
          { label: 'Nhờ lịch sự', spell: 'Could you move those chairs, please?', answer: 'Could you move those chairs, please?' },
          { label: 'Chưa làm được', spell: "Sorry, I can't right now.", answer: "Sorry, I can't right now.", alt: ['Sorry, I cannot right now.'] },
          { label: 'Chỉnh to lên', spell: 'Can you turn it up a little?', answer: 'Can you turn it up a little?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd8-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: nhờ, nhận lời, từ chối',
    goal: 'Nói trôi 12 cụm câu nhờ vả và ra lệnh, đổi được một câu lệnh cho máy thành lời nhờ người.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Giọng nói quan trọng không kém từ ngữ: nhờ thì **lên giọng** ở cuối.', 'Nhận lời hoặc từ chối đều ngắn. Từ chối thì thêm **một** lý do.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Can you give me a hand?', pos: 'câu', ipa: '/kən jə ˌɡɪv mi ə ˈhænd/', vi: 'Giúp mình một tay được không?', ex: 'This box is heavy. Can you give me a hand?', exVi: 'Cái hộp này nặng quá. Giúp mình một tay được không?', more: 'Nói rõ việc gì: **give me a hand with the chairs**.' },
          { w: 'What do you need?', pos: 'câu', ipa: '/ˌwʌt də jə ˈniːd/', vi: 'Bạn cần gì?', ex: "I'm free now. What do you need?", exVi: 'Giờ mình rảnh. Bạn cần gì?' },
          { w: 'Can you do me a favor?', pos: 'câu', ipa: '/kən jə ˌduː mi ə ˈfeɪvər/', vi: 'Giúp mình một việc được không?', ex: 'Can you do me a favor? I need a photo of this page.', exVi: 'Giúp mình một việc được không? Mình cần tấm ảnh chụp trang này.', more: 'Hỏi trước, rồi mới nói việc gì. Anh viết **favour**.' },
          { w: 'Sure, no problem.', pos: 'câu', ipa: '/ˈʃʊr ˌnoʊ ˈprɑːbləm/', vi: 'Được, không sao.', ex: 'Can you wait five minutes? Sure, no problem.', exVi: 'Bạn chờ năm phút được không? Được, không sao.' },
          { w: "Sorry, I can't right now.", pos: 'câu', ipa: '/ˈsɑːri aɪ ˈkænt raɪt ˌnaʊ/', vi: 'Xin lỗi, giờ mình chưa làm được.', ex: "Sorry, I can't right now. I'm on a call.", exVi: 'Xin lỗi, giờ mình chưa làm được. Mình đang có cuộc gọi.', more: '**right now** cho thấy lát nữa thì được.' },
          { w: 'I need to …', pos: 'mẫu', ipa: '/aɪ ˈniːd tə/', vi: 'Mình cần (phải)…', ex: 'I need to finish this first.', exVi: 'Mình cần làm xong cái này trước.' },
          { w: 'Take your time.', pos: 'câu', ipa: '/ˌteɪk jər ˈtaɪm/', vi: 'Cứ từ từ.', ex: "Take your time. We're not in a hurry.", exVi: 'Cứ từ từ. Bọn mình không vội.' },
          { w: 'turn it up', pos: 'cụm', ipa: '/ˌtɝːn ɪt ˈʌp/', vi: 'vặn to lên', ex: "I can't hear the music. Can you turn it up?", exVi: 'Mình không nghe thấy nhạc. Bạn vặn to lên được không?', more: 'Vặn nhỏ là **turn it down**. it luôn đứng **giữa**: không nói ~~turn up it~~.' },
          { w: 'plug in the laptop', pos: 'cụm', ipa: '/ˌplʌɡ ˈɪn ðə ˌlæptɑːp/', vi: 'cắm điện máy tính', ex: 'Could you plug in the laptop, please?', exVi: 'Bạn cắm điện máy tính giúp mình nhé?', more: 'Rút ra là **unplug**.' },
          { w: 'Open the last file.', pos: 'câu', ipa: '/ˌoʊpən ðə ˌlæst ˈfaɪl/', vi: 'Mở tệp gần nhất.', ex: 'Open the last file and make the text bigger.', exVi: 'Mở tệp gần nhất và cho chữ to lên.', more: 'Lệnh cho máy. Đóng là **Close**.' },
          { w: 'Save this as …', pos: 'mẫu', ipa: '/ˌseɪv ˈðɪs əz/', vi: 'Lưu cái này với tên…', ex: 'Save this as "Day one".', exVi: 'Lưu cái này với tên "Day one".', more: 'Chỉ lưu thôi thì nói **Save this.**' },
          { w: 'Search for …', pos: 'mẫu', ipa: '/ˈsɝːtʃ fər/', vi: 'Tìm…', ex: 'Search for coffee shops near me.', exVi: 'Tìm quán cà phê gần đây.', more: 'Có **for** trước thứ cần tìm. Không nói ~~search coffee shops~~ khi muốn nói "tìm quán".' },
        ],
      },
      { t: 'h', text: '2. Một việc, hai cách nói' },
      {
        t: 'table',
        head: ['Ra lệnh cho máy', 'Nhờ bạn bè', 'Nhờ người mới gặp, khách, sếp'],
        rows: [
          ['Open the window.', 'Can you open the window?', 'Could you open the window, please?'],
          ['Send this to Nora.', 'Can you send this to Nora?', 'Could you send this to Nora, please?'],
          ['Turn it down.', 'Can you turn it down a little?', 'Could you turn it down a little, please?'],
          ['Read it again.', 'Can you read it again?', 'Could you read it again, please?'],
        ],
        caption: 'Với bạn thân, câu ở cột giữa đã đủ lịch sự. Cột đầu nói với người thì dễ nghe như sai khiến, trừ khi đang hướng dẫn từng bước hoặc có việc gấp.',
      },
      {
        t: 'phatam',
        id: 'bcd8-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **can you**, **could you** đọc nhẹ và nhanh, dồn sức vào động từ phía sau.',
        items: [
          { text: 'Can you give me a hand?', ipa: 'kən jə ɡɪv mi ə hænd', vi: 'give có /v/ cuối; hand có /nd/ cuối' },
          { text: 'Could you move those chairs?', ipa: 'kʊd jə muːv ðoʊz tʃerz', vi: 'could: chữ l câm; those bắt đầu bằng /ð/' },
          { text: 'Can you turn it up?', ipa: 'kən jə tɝːn ɪt ʌp', vi: 'turn‿it‿up nối liền' },
          { text: "Sorry, I can't right now.", ipa: 'sɑːri aɪ kænt raɪt naʊ', vi: "can't: /æ/ rõ" },
          { text: 'I need to save this file.', ipa: 'aɪ niːd tə seɪv ðɪs faɪl', vi: 'save có /v/, file có /l/ cuối' },
          { text: 'Search for coffee shops.', ipa: 'sɝːtʃ fər kɔːfi ʃɑːps', vi: 'search kết thúc bằng /tʃ/; shops có /ps/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Can / Could you + động từ + …?',
            vi: 'could nhẹ hơn can một chút. Sau you là động từ nguyên mẫu.',
            examples: [
              { en: 'Can you hold this for a second?', vi: 'Bạn cầm cái này một lát được không?' },
              { en: 'Could you send me the file by Friday?', vi: 'Muộn nhất thứ Sáu bạn gửi mình tệp được không?' },
              { en: 'Could you help me with this page?', vi: 'Bạn giúp mình trang này được không?' },
            ],
          },
          {
            formula: "Sorry, I can't right now. + lý do / giờ khác",
            vi: 'Một lý do ngắn là đủ. Thêm khi nào giúp được thì càng tốt.',
            examples: [
              { en: "Sorry, I can't right now. I'm in a meeting.", vi: 'Xin lỗi, giờ mình chưa làm được. Mình đang họp.' },
              { en: "Sorry, I can't right now. Can I do it after lunch?", vi: 'Xin lỗi, giờ mình chưa làm được. Sau bữa trưa mình làm nhé?' },
              { en: "Sorry, I can't today. How about tomorrow?", vi: 'Xin lỗi, hôm nay mình không được. Mai nhé?' },
            ],
          },
          {
            formula: 'turn it up / down / on / off',
            vi: 'it đứng giữa. Nói tên đồ vật thì đặt trước hay sau đều được.',
            examples: [
              { en: 'Turn the light on. / Turn on the light.', vi: 'Bật đèn lên.' },
              { en: "It's too loud. Turn it down, please.", vi: 'To quá. Vặn nhỏ lại giúp mình.' },
              { en: "Don't turn it off.", vi: 'Đừng tắt nó.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd8-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "Can / Could you + động từ? · Sorry, I can't right now. · turn it up / down",
        items: [
          { q: 'Bạn mở cửa sổ giúp mình được không?', hint: 'open, window', answers: ['Can you open the window?', 'Could you open the window?', 'Can you open the window, please?', 'Could you open the window, please?', 'Can you please open the window?', 'Could you please open the window?', 'Can you open the window for me?', 'Could you open the window for me?', 'Can you open the window for me, please?'], why: 'Can / Could you + **open**.' },
          { q: 'Giúp mình một tay được không?', hint: 'hand', answers: ['Can you give me a hand?', 'Could you give me a hand?', 'Can you give me a hand, please?', 'Could you give me a hand, please?', 'Can you help me?', 'Could you help me?', 'Can you help me out?'], why: 'give me **a** hand.' },
          { q: 'Xin lỗi, giờ mình chưa làm được. Mình đang họp.', hint: "right now, in a meeting", answers: ["Sorry, I can't right now. I'm in a meeting.", "Sorry, I can't right now, I'm in a meeting.", "I'm sorry, I can't right now. I'm in a meeting.", "Sorry, I can't do it right now. I'm in a meeting.", "Sorry, not right now. I'm in a meeting.", "Sorry, I can't now. I'm in a meeting.", "Sorry, I can't right now because I'm in a meeting.", "Sorry, I can't at the moment. I'm in a meeting."], why: '**in a meeting** = đang họp.' },
          { q: 'To quá. Vặn nhỏ lại giúp mình.', hint: 'loud, turn, please', answers: ["It's too loud. Turn it down, please.", "It's too loud, turn it down, please.", "It's so loud. Turn it down, please.", "It's too loud. Please turn it down.", "It's too loud. Can you turn it down?", "It's too loud. Could you turn it down?", "It's too loud. Can you turn it down, please?", "It's too loud. Could you turn it down, please?"], why: 'turn **it** down: it ở giữa.' },
          { q: 'Mình cần làm xong cái này trước.', hint: 'need to, first', answers: ['I need to finish this first.', 'I have to finish this first.', 'I need to finish it first.', 'I need to finish this one first.', 'First, I need to finish this.', 'I need to get this done first.'], why: 'need **to** + động từ.' },
          { q: 'Tìm quán cà phê gần đây. (lệnh cho máy)', hint: 'search for', answers: ['Search for coffee shops near me.', 'Search for cafés near me.', 'Search for coffee shops nearby.', 'Search for cafés nearby.', 'Find coffee shops near me.', 'Find cafés near me.', 'Find coffee shops nearby.', 'Search for coffee shops near here.', 'Search for a coffee shop near me.', 'Search for a café near me.', 'Find a coffee shop near me.', 'Find a café near me.'], why: 'search **for** + thứ cần tìm. Find thì không cần for.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '**Can you help me open the door?** không sai, nhưng người nghe hiểu là **hai người cùng mở**. Nhờ họ mở hộ thì nói **Can you open the door for me?**',
          '~~Could you to send me the file?~~ → **Could you send me the file?**',
          '~~Turn up it.~~ → **Turn it up.**',
          '~~Open the light.~~ → **Turn on the light.** Đèn, quạt, máy thì **turn on / turn off**. Cửa, tệp, ứng dụng thì **open / close**.',
          'Chỉ đáp "No." khi được nhờ thì nghe rất cứng. Dùng **"Sorry, I can\'t right now."**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd8-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & điều khiển máy bằng giọng nói',
    goal: 'Nhận lời hoặc từ chối ngay 5 lời nhờ, tự nhờ người khác giúp trọn một việc, và nói một chuỗi lệnh cho máy.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Nhận lời: **Sure, no problem.** Từ chối: **Sorry, I can\'t right now** + lý do.', 'Chưa hiểu người ta nhờ gì thì hỏi lại đúng chỗ: **Sorry, move what?**'] },
      { t: 'h', text: '1. Năm lời nhờ bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Câu nào bạn giúp được ngoài đời thì nhận, câu nào không thì từ chối kèm lý do thật.' },
      {
        t: 'listen',
        id: 'bcd8-hoi-bat-ngo',
        title: 'Five quick requests',
        note: 'Đáp trong vòng hai giây.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'Could you hold this for a second?', vi: 'Bạn cầm cái này một lát được không?' },
          { who: '2', voice: 'us-nam', text: 'Can you turn that music down?', vi: 'Bạn vặn nhỏ nhạc lại được không?' },
          { who: '3', voice: 'uk-nu', text: 'Can you do me a favor? I need a ride home.', vi: 'Giúp mình một việc được không? Mình cần đi nhờ xe về nhà.' },
          { who: '4', voice: 'us-nam', text: 'Could you send me the photos tonight?', vi: 'Tối nay bạn gửi mình ảnh được không?' },
          { who: '5', voice: 'uk-nu', text: 'Can you help me with my computer? It is so slow.', vi: 'Bạn xem giúp mình cái máy tính được không? Nó chậm quá.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd8-dap-nao',
        title: 'Lời đáp nào hợp với lời nhờ vừa nghe? (5 câu)',
        items: [
          { q: 'Lời nhờ số 1', options: ['Sure. Is it heavy?', 'Yes, I have a second.', "It's one second long."], correct: 0, why: '"for a second" = một lát. Nhận lời rồi hỏi thêm một câu.' },
          { q: 'Lời nhờ số 2', options: ["Sorry, I don't like music.", 'Sure, I play music.', 'Oh, sorry! Is this OK?'], correct: 2, why: 'Người ta thấy ồn. Xin lỗi, chỉnh, rồi hỏi được chưa.' },
          { q: 'Lời nhờ số 3', options: ['Sorry, my ride was good.', "Sorry, I can't. I came by bus.", 'Sorry, I like your home.'], correct: 1, why: '**a ride home** = cho đi nhờ xe về. Lý do hợp: mình đi xe buýt.' },
          { q: 'Lời nhờ số 4', options: ["Sure. I'll do it after dinner.", 'Sure. I sent them last year.', 'Sure. You are in the photo.'], correct: 0, why: 'Nhận lời kèm **giờ sẽ làm**.' },
          { q: 'Lời nhờ số 5', options: ['Computers are expensive.', 'Yes, I am very slow.', 'Let me have a look.'], correct: 2, why: '**Let me have a look** = để mình xem thử.' },
        ],
      },
      { t: 'h', text: '2. Nhờ trọn một việc, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn bước nhờ',
        steps: [
          { label: 'Mở lời', sub: 'Hi … Are you busy?' },
          { label: 'Nhờ', sub: 'Could you …, please?' },
          { label: 'Vì sao, khi nào', sub: 'I need it by … because …' },
          { label: 'Cảm ơn', sub: 'Thanks. Take your time.' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Quân nhắn đồng nghiệp ở tiệm',
        lines: [
          { who: 'Quân', role: 'b', text: 'Hi Khang, are you busy? Can you do me a favor?', vi: 'Khang ơi, bạn bận không? Giúp mình một việc được không?' },
          { who: 'Quân', role: 'b', text: 'Could you call the customer with the black laptop, please?', vi: 'Bạn gọi cho khách có cái máy tính đen giúp mình nhé?' },
          { who: 'Quân', role: 'b', text: "I can't call right now, because I'm fixing her screen.", vi: 'Giờ mình chưa gọi được, vì mình đang sửa màn hình cho cô ấy.' },
          { who: 'Quân', role: 'b', text: 'I need to know one thing: can she come before five? Thanks a lot!', vi: 'Mình cần biết một điều: cô ấy tới trước năm giờ được không? Cảm ơn nhiều!' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd8-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Ask a colleague or a classmate for help. Say what you need, why, and when you need it.',
          'Your friend asks: "Can you help me on Saturday?" You are busy. What do you say?',
          'Tell your computer to do five things. Use short sentences.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: một chuỗi lệnh cho máy' },
      { t: 'p', text: 'Đọc cả chuỗi, nghỉ một nhịp sau mỗi câu. Với trợ lý trên máy, **một câu một việc** thì ít bị hiểu nhầm hơn một câu dài nhiều việc.' },
      {
        t: 'examples',
        items: [
          { en: 'Open the last file.', vi: 'Mở tệp gần nhất.' },
          { en: 'Make the text bigger.', vi: 'Cho chữ to lên.' },
          { en: 'Scroll down.', vi: 'Cuộn xuống.' },
          { en: 'Copy this and paste it here.', vi: 'Sao chép cái này và dán vào đây.' },
          { en: 'Save this as "Day one".', vi: 'Lưu cái này với tên "Day one".' },
          { en: 'Close everything.', vi: 'Đóng hết lại.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd8-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 8',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 4 tới Ngày 7.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd8-kt-chon',
        title: 'Chọn câu hợp nhất (6 câu)',
        items: [
          { q: 'Nhờ khách gửi lại địa chỉ:', options: ['Send me your address again.', 'Could you send me your address again, please?', 'Could you to send your address again, please?'], correct: 1, why: 'Với khách thì dùng **Could you…, please?**' },
          { q: 'Bảo máy vặn nhỏ nhạc:', options: ['Turn down it.', 'Down the music.', 'Turn the music down.'], correct: 2, why: 'Turn the music down hoặc turn down the music. Với it thì phải là turn it down.' },
          { q: 'Bạn được nhờ nhưng đang bận:', options: ["Sorry, I can't right now. I'm on a call.", "Sorry, I don't can now. I'm calling.", "Sorry, I'm not right now. I'm busy call."], correct: 0, why: "**I can't right now** + lý do." },
          { q: '"Take your time." nói khi nào?', options: ['Khi muốn người kia nhanh lên', 'Khi muốn mượn đồng hồ', 'Khi không cần vội'], correct: 2, why: 'Cứ từ từ, không vội.' },
          { q: '(Ôn Ngày 7) Đề nghị giờ khác:', options: ['How about eight?', 'How eight is?', 'How about at eight is?'], correct: 0, why: '**How about** + giờ.' },
          { q: '(Ôn Ngày 4) Kể chuyện hôm qua:', options: ["I didn't saw the message.", "I didn't see the message.", "I don't saw the message."], correct: 1, why: "didn't + **see**." },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd8-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Can you give me a ___ with this table?', hint: 'giúp một tay', answers: ['hand'], why: 'give me a **hand**' },
          { q: "I can't hear it. Can you turn it ___?", hint: 'to lên', answers: ['up'], why: 'to lên: turn it **up**' },
          { q: 'I need ___ finish this first.', hint: 'một từ nhỏ', answers: ['to'], why: 'need **to** + động từ' },
          { q: 'Search ___ noodle shops near me.', hint: 'giới từ', answers: ['for'], why: 'search **for**' },
          { q: "(Ôn Ngày 7) It ___ take long.", hint: 'sẽ không', answers: ["won't", 'will not', "doesn't", 'does not', "shouldn't"], why: "will not = **won't**." },
          { q: '(Ôn Ngày 6) I ___ go, but I\'m not sure.', hint: 'có thể', answers: ['might', 'may', 'can', 'could'], why: '**might** hợp nhất với "not sure".' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd8-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Giúp mình một việc được không?', hint: 'favor', answers: ['Can you do me a favor?', 'Could you do me a favor?', 'Can you do me a favour?', 'Could you do me a favour?', 'Can you do me a favor, please?', 'Could you do me a favor, please?', 'Can I ask you a favor?', 'Can I ask you for a favor?'] },
          { q: 'Bạn bật đèn giúp mình được không?', hint: 'turn on, light', answers: ['Can you turn on the light?', 'Can you turn the light on?', 'Could you turn on the light?', 'Could you turn the light on?', 'Can you turn on the light, please?', 'Can you turn the light on, please?', 'Could you turn on the light, please?', 'Could you turn the light on, please?', 'Can you turn on the lights?', 'Could you turn on the lights?', 'Can you turn on the light for me?', 'Could you turn on the light for me?'] },
          { q: 'Mở tệp gần nhất. (lệnh cho máy)', hint: 'last file', answers: ['Open the last file.', 'Open my last file.', 'Open the latest file.', 'Open the most recent file.', 'Open the last document.'] },
          { q: 'Bạn cần gì?', hint: 'need', answers: ['What do you need?', 'What do you want?', 'What can I do for you?', 'What can I do?'] },
          { q: '(Ôn Ngày 7) Mười phút nữa mình tới.', hint: "I'll be", answers: ["I'll be there in ten minutes.", "I'll be there in 10 minutes.", "I'll arrive in ten minutes.", "I'll get there in ten minutes."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd8-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Nhờ gửi tệp', spell: 'Could you send me the file, please?', answer: 'Could you send me the file, please?' },
          { label: 'Cần làm trước', spell: 'I need to plug in my phone first.', answer: 'I need to plug in my phone first.' },
          { label: 'Lệnh cho máy', spell: 'Make the text bigger.', answer: 'Make the text bigger.' },
          { label: 'Nhận lời', spell: 'Sure, no problem.', answer: 'Sure, no problem.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 9: **hỏi đường ngoài phố**, và nói lại chỉ dẫn để chắc mình hiểu đúng. Tối nay thử ra năm lệnh tiếng Anh cho điện thoại, xem nó hiểu mấy lệnh.'] },
    ],
  },
];
