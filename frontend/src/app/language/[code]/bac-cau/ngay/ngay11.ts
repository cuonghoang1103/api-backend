/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 11: mua đồ. Nói món cần, hỏi kiểu khác, nghe đúng giá tiền Việt bằng tiếng Anh, mua hoặc thôi.
 * Giao tiếp Ngày 5 dạy mua quần áo và đổi trả; ngày này là đồ điện tử nhỏ, tập trung one / ones, too + tính từ và đọc số tiền lớn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd11-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_11: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd11-nghe',
    kind: 'listening',
    title: 'Nghe: tai nghe cho chuyến bay',
    goal: 'Nghe một lần mua hàng trọn vẹn, bắt đúng giá tiền dù hai con số nghe rất giống nhau.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói lại kế hoạch của Ngày 10 trong **30 giây**, chỉ giữ giờ, chỗ gặp và một lời dặn.',
          'Bạn đã biết "How much is it?" từ khoá Nền tảng. Hôm nay bạn đi hết một lần mua: **nói món cần → hỏi kiểu khác → hỏi giá → mua hoặc thôi**.',
          'Thêm một việc rất hay dùng khi tiếp khách nước ngoài: đọc **giá tiền Việt** bằng tiếng Anh cho trôi.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['headphone', 'convenience-store', 'money-with-wings', 'airplane-departure'],
        caption: 'Chiều thứ Hai. Mai **Felix** bay về nước. Hôm qua anh làm rơi tai nghe xuống sông. **Linh** đang trông cửa hàng điện tử.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, nghe xem Felix có mua không. **Lượt 2**: **1×**, ghi lại **hai cái giá**. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd11-nghe-canh',
        title: 'Do you have any cheaper ones?',
        note: 'Nghe kỹ hai cái giá. Felix cũng phải hỏi lại một lần.',
        lines: [
          { who: 'Linh', voice: 'us-nu', text: 'Hi there! Can I help you find something?', vi: 'Chào anh! Anh cần tìm gì ạ?' },
          { who: 'Felix', voice: 'uk-nam', text: 'Yes, please. I need some headphones. I lost mine yesterday.', vi: 'Vâng. Tôi cần một cái tai nghe. Hôm qua tôi làm mất cái của tôi rồi.' },
          { who: 'Linh', voice: 'us-nu', text: 'Oh no! Big ones or small ones?', vi: 'Ôi tiếc quá! Loại to hay loại nhỏ ạ?' },
          { who: 'Felix', voice: 'uk-nam', text: "Small ones, please. They're for the plane.", vi: 'Loại nhỏ ạ. Để dùng trên máy bay.' },
          { who: 'Linh', voice: 'us-nu', text: "How about these? They're four hundred thousand dong.", vi: 'Cái này thì sao ạ? Bốn trăm nghìn đồng.' },
          { who: 'Felix', voice: 'uk-nam', text: "Hmm, that's a bit too expensive for me. Do you have any cheaper ones?", vi: 'Hừm, hơi đắt so với tôi. Có cái nào rẻ hơn không?' },
          { who: 'Linh', voice: 'us-nu', text: 'Sure. The white ones are a hundred and fifty thousand.', vi: 'Có ạ. Cái màu trắng giá một trăm năm mươi nghìn.' },
          { who: 'Felix', voice: 'uk-nam', text: 'Did you say fifteen or fifty?', vi: 'Chị nói mười lăm hay năm mươi ạ?' },
          { who: 'Linh', voice: 'us-nu', text: 'Fifty. One, five, zero.', vi: 'Năm mươi. Một, năm, không.' },
          { who: 'Felix', voice: 'uk-nam', text: 'OK. Do they come in black?', vi: 'Vâng. Có màu đen không ạ?' },
          { who: 'Linh', voice: 'us-nu', text: "Sorry, only white. But they're really good for the price.", vi: 'Xin lỗi, chỉ có màu trắng. Nhưng với giá này thì tốt lắm ạ.' },
          { who: 'Felix', voice: 'uk-nam', text: "White is fine. I'll take them. No bag, thanks.", vi: 'Trắng cũng được. Tôi lấy cái này. Không cần túi đâu ạ.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd11-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Felix cần loại tai nghe nào?', options: ['Loại nhỏ', 'Loại to', 'Loại màu đen', 'Loại đắt nhất'], correct: 0, why: '"**Small ones**, please." ones = tai nghe, khỏi nhắc lại headphones.' },
          { q: 'Cái đầu tiên giá bao nhiêu?', options: ['40.000 đồng', '140.000 đồng', '400.000 đồng', '4.000.000 đồng'], correct: 2, why: '"**four hundred thousand** dong"' },
          { q: 'Felix trả bao nhiêu?', options: ['115.000 đồng', '150.000 đồng', '105.000 đồng', '50.000 đồng'], correct: 1, why: '"a hundred and **fifty** thousand… **One, five, zero**." Đọc từng số là cách chắc nhất.' },
          { q: 'Vì sao Felix không lấy màu đen?', options: ['Vì màu đen đắt hơn', 'Vì anh thích màu trắng', 'Vì màu đen bị hỏng', 'Vì chỉ có màu trắng'], correct: 3, why: '"Sorry, **only white**."' },
          { q: 'Linh nói gì về cái tai nghe trắng?', options: ['Tốt nhất cửa hàng', 'Tốt so với giá tiền', 'Dùng được một năm', 'Sắp giảm giá'], correct: 1, why: '"**good for the price**" = với giá đó thì tốt.' },
        ],
      },
      { t: 'h', text: '2. Đọc giá tiền Việt bằng tiếng Anh' },
      {
        t: 'table',
        head: ['Giá', 'Đọc', 'Để ý'],
        rows: [
          ['50.000đ', 'fifty thousand dong', 'Nhấn đầu: FIF-ty'],
          ['15.000đ', 'fifteen thousand dong', 'Đọc rõ âm cuối: fif-TEEN'],
          ['250.000đ', 'two hundred (and) fifty thousand dong', 'Người Mỹ hay bỏ and, người Anh thường giữ'],
          ['1.200.000đ', 'one point two million dong', 'Hoặc: one million two hundred thousand'],
          ['20.000.000đ', 'twenty million dong', 'million không thêm -s khi có số cụ thể phía trước'],
        ],
        caption: 'Khi có số cụ thể: two hundred, five thousand, three million, không thêm -s. Còn "hundreds of people" (hàng trăm người) thì có -s. Chữ dong thường để nguyên, không thêm -s.',
      },
      {
        t: 'dictation',
        id: 'bcd11-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Cần món gì', spell: 'I need some headphones.', answer: 'I need some headphones.', alt: ['I need some head phones.'] },
          { label: 'Hơi đắt', spell: "That's a bit too expensive for me.", answer: "That's a bit too expensive for me.", alt: ['That is a bit too expensive for me.'] },
          { label: 'Cái rẻ hơn', spell: 'Do you have any cheaper ones?', answer: 'Do you have any cheaper ones?' },
          { label: 'Màu khác', spell: 'Do they come in black?', answer: 'Do they come in black?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd11-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: cái này, cái kia, cái khác',
    goal: 'Nói trôi 12 cụm câu mua đồ, dùng one và ones để khỏi lặp tên món hàng.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Chỉ vào đồ thật quanh bạn khi nói: this one, that one, the blue one.', 'Không mua cũng không sao: **"I\'ll think about it. Thanks."** là đủ lịch sự.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Can I help you find something?', pos: 'câu', ipa: '/kən aɪ ˌhelp jə ˌfaɪnd ˈsʌmθɪŋ/', vi: 'Anh/chị cần tìm gì ạ?', ex: 'Hello! Can I help you find something?', exVi: 'Xin chào! Anh/chị cần tìm gì ạ?', more: 'Lời của người bán. Cũng dùng khi bạn trông gian hàng của mình.' },
          { w: 'Do you have any …?', pos: 'mẫu', ipa: '/də jə ˈhæv ˌeni/', vi: 'Có … không ạ?', ex: 'Do you have any notebooks?', exVi: 'Có sổ tay không ạ?', more: 'any + danh từ **số nhiều** hoặc không đếm được: any notebooks, any paper.' },
          { w: 'Big ones or small ones?', pos: 'câu', ipa: '/ˈbɪɡ wʌnz ər ˈsmɔːl wʌnz/', vi: 'Loại to hay loại nhỏ?', ex: 'We have two kinds of cups. Big ones or small ones?', exVi: 'Cửa hàng có hai loại cốc. Loại to hay loại nhỏ ạ?', more: 'Một cái: **one**. Từ hai cái trở lên, hoặc đồ đi đôi như headphones: **ones**.' },
          { w: 'too expensive for me', pos: 'cụm', ipa: '/ˌtuː ɪkˈspensɪv fər ˌmiː/', vi: 'đắt quá so với mình', ex: "It's nice, but it's a bit too expensive for me.", exVi: 'Đẹp đấy, nhưng hơi đắt so với mình.', more: '**too** = quá mức mình cần. Khen thì dùng **very / really**.' },
          { w: 'Do you have any cheaper ones?', pos: 'câu', ipa: '/də jə ˌhæv eni ˈtʃiːpər wʌnz/', vi: 'Có cái nào rẻ hơn không?', ex: 'These are nice. Do you have any cheaper ones?', exVi: 'Mấy cái này đẹp. Có cái nào rẻ hơn không?', more: 'Hỏi một cái: **Do you have a cheaper one?**' },
          { w: 'Does it come in black?', pos: 'câu', ipa: '/dəz ɪt ˌkʌm ɪn ˈblæk/', vi: 'Cái này có màu đen không?', ex: 'I like this bag. Does it come in black?', exVi: 'Mình thích cái túi này. Có màu đen không?', more: 'come in + màu / cỡ. Không phải "đi vào".' },
          { w: 'Is it any good?', pos: 'câu', ipa: '/ɪz ɪt ˌeni ˈɡʊd/', vi: 'Dùng có tốt không?', ex: 'I saw this app online. Is it any good?', exVi: 'Mình thấy ứng dụng này trên mạng. Dùng có tốt không?', more: 'Hỏi thân mật để nghe ý kiến thật. Hỏi thẳng người bán thì hơi suồng sã.' },
          { w: 'good for the price', pos: 'cụm', ipa: '/ˈɡʊd fər ðə ˌpraɪs/', vi: 'tốt so với giá tiền', ex: "It's not the best one, but it's good for the price.", exVi: 'Không phải cái tốt nhất, nhưng với giá đó thì tốt.', more: 'Rất hay gặp trong video nhận xét đồ.' },
          { w: "I'll think about it.", pos: 'câu', ipa: '/aɪl ˈθɪŋk əˌbaʊt ɪt/', vi: 'Để mình nghĩ thêm.', ex: "Thanks for your help. I'll think about it.", exVi: 'Cảm ơn đã giúp. Để mình nghĩ thêm.', more: 'Lời chào ra về mà không mua.' },
          { w: 'No bag, thanks.', pos: 'câu', ipa: '/ˌnoʊ ˈbæɡ ˌθæŋks/', vi: 'Không cần túi đâu ạ.', ex: 'No bag, thanks. I have one.', exVi: 'Không cần túi đâu ạ. Tôi có rồi.' },
          { w: 'It costs about …', pos: 'mẫu', ipa: '/ɪt ˈkɔːsts əˌbaʊt/', vi: 'Nó giá khoảng…', ex: 'It costs about two hundred thousand dong.', exVi: 'Nó giá khoảng hai trăm nghìn đồng.', more: 'Đã mua rồi: **It cost me** two hundred thousand. cost ở quá khứ vẫn là cost.' },
          { w: 'I bought it online.', pos: 'câu', ipa: '/aɪ ˌbɔːt ɪt ˈɑːnlaɪn/', vi: 'Mình mua trên mạng.', ex: 'I bought it online last month.', exVi: 'Mình mua trên mạng tháng trước.', more: 'buy → **bought**. Đừng nhầm với **brought** (mang).' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd11-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **fifteen** với **fifty**, và âm cuối trong **costs, ones, price**.',
        items: [
          { text: "It's fifty thousand dong.", ipa: 'ɪts fɪfti θaʊznd dɔːŋ', vi: 'fifty nhấn âm đầu; thousand bắt đầu bằng /θ/' },
          { text: "It's fifteen thousand dong.", ipa: 'ɪts fɪftiːn θaʊznd dɔːŋ', vi: 'fifteen kéo dài âm cuối /iːn/' },
          { text: 'Do you have any cheaper ones?', ipa: 'də jə hæv eni tʃiːpər wʌnz', vi: 'cheaper: /tʃ/; ones có /z/ cuối' },
          { text: 'It costs too much.', ipa: 'ɪt kɔːsts tuː mʌtʃ', vi: 'costs có /sts/ cuối, nói chậm lại một chút' },
          { text: "It's good for the price.", ipa: 'ɪts ɡʊd fər ðə praɪs', vi: 'price kết thúc bằng /s/' },
          { text: "I'll think about it.", ipa: 'aɪl θɪŋk əbaʊt ɪt', vi: 'think: /θ/ đầu, /ŋk/ cuối; about‿it nối liền' },
        ],
      },
      { t: 'h', text: '2. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'the + màu / cỡ + one(s)',
            vi: 'Thay cho tên món hàng cả hai người đều đã biết.',
            examples: [
              { en: 'I like the blue one.', vi: 'Mình thích cái màu xanh.' },
              { en: 'Can I see the small ones?', vi: 'Cho tôi xem mấy cái nhỏ được không?' },
              { en: 'Not this one. That one.', vi: 'Không phải cái này. Cái kia cơ.' },
            ],
          },
          {
            formula: "It's (a bit) too + tính từ (+ for me / to + động từ)",
            vi: 'Nói cái không hợp. Thêm "a bit" cho nhẹ.',
            examples: [
              { en: "It's a bit too big for my bag.", vi: 'Nó hơi to so với túi của mình.' },
              { en: "It's too dark to film in here.", vi: 'Trong này tối quá, không quay được.' },
              { en: "They're too heavy to carry.", vi: 'Chúng nặng quá, không mang nổi.' },
            ],
          },
          {
            formula: 'Do you have a / any + … + one(s)?',
            vi: 'Hỏi kiểu khác.',
            examples: [
              { en: 'Do you have a bigger one?', vi: 'Có cái nào to hơn không?' },
              { en: 'Do you have any red ones?', vi: 'Có mấy cái màu đỏ không?' },
              { en: 'Do you have another one?', vi: 'Còn cái nữa không?' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd11-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "the … one(s) · It's too … · Do you have a / any … one(s)?",
        items: [
          { q: 'Có cái nào nhỏ hơn không? (hỏi một cái)', hint: 'small → smaller', answers: ['Do you have a smaller one?', 'Have you got a smaller one?', 'Do you have one smaller?', 'Is there a smaller one?', 'Do you have a smaller one, please?', 'Do you have any smaller ones?'], why: 'a smaller **one**' },
          { q: 'Mình thích cái màu đỏ.', hint: 'one', answers: ['I like the red one.', 'I prefer the red one.', 'I love the red one.'], why: 'the red **one**' },
          { q: 'Nó hơi nặng so với mình.', hint: 'a bit too', answers: ["It's a bit too heavy for me.", "It's a little too heavy for me.", "It's a bit heavy for me.", "It's a little heavy for me.", "It's too heavy for me.", "It's a little bit too heavy for me."], why: '**too** + tính từ + **for me**' },
          { q: 'Cái túi này có màu xanh lá không?', hint: 'come in', answers: ['Does this bag come in green?', 'Does the bag come in green?', 'Do you have this bag in green?', 'Is this bag available in green?'], why: 'Có does rồi thì **come** không thêm -s.' },
          { q: 'Mình mua trên mạng tuần trước.', hint: 'buy, online', answers: ['I bought it online last week.', 'I bought it on the internet last week.', 'Last week, I bought it online.', 'I bought this online last week.', 'I got it online last week.'], why: 'buy → **bought**' },
          { q: 'Nó giá khoảng năm mươi nghìn đồng.', hint: 'cost', answers: ['It costs about fifty thousand dong.', 'It costs around fifty thousand dong.', 'It costs about 50,000 dong.', 'It costs around 50,000 dong.', 'It costs about 50.000 dong.', 'It costs about 50000 dong.', "It's about fifty thousand dong.", "It's around fifty thousand dong.", "It's about 50,000 dong.", "It's around 50,000 dong."], why: 'It **costs** + số tiền. Không cần is.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~It\'s cost fifty thousand.~~ → **It costs fifty thousand** hoặc **It\'s fifty thousand.**',
          '~~I want a cheaper.~~ → **I want a cheaper one.**',
          '~~The price is expensive.~~ → **It\'s expensive** hoặc **The price is high.**',
          'Khen cà phê ngon thì nói **This coffee is so good!** Có người nói "too good" để khen, nhưng so và really thì chắc chắn không bị hiểu nhầm.',
          'Giá bằng tiền đồng là số rất lớn với khách nước ngoài. Nói thêm quy đổi thì dễ hình dung: **"That\'s about six dollars."** Tỷ giá đổi theo ngày, nhớ tra trước khi nói trong video.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd11-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & món đồ mình vừa mua',
    goal: 'Đáp ngay 5 câu của người bán, rồi kể 45 giây về một món đồ mình đã mua, đủ giá và nhận xét.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Người bán hỏi thì đáp ngắn: loại nào, màu nào, để làm gì.', 'Chưa muốn mua: **"I\'ll think about it. Thanks."**'] },
      { t: 'h', text: '1. Năm câu của người bán' },
      { t: 'p', text: 'Bạn đang mua **một cái ba lô**. Đừng mở lời thoại. Nghe một câu, dừng, đáp to.' },
      {
        t: 'listen',
        id: 'bcd11-hoi-bat-ngo',
        title: 'In a bag shop',
        note: 'Đáp theo ý thật của bạn: màu, cỡ, giá.',
        lines: [
          { who: '1', voice: 'us-nu', text: 'Hi! What are you looking for?', vi: 'Chào anh/chị! Anh/chị tìm gì ạ?' },
          { who: '2', voice: 'uk-nam', text: 'What do you need it for?', vi: 'Anh/chị dùng để làm gì ạ?' },
          { who: '3', voice: 'us-nu', text: 'Do you want a big one or a small one?', vi: 'Anh/chị muốn cái to hay cái nhỏ?' },
          { who: '4', voice: 'uk-nam', text: 'This one is nine hundred thousand. Is that OK?', vi: 'Cái này chín trăm nghìn. Được không ạ?' },
          { who: '5', voice: 'us-nu', text: 'So, would you like to take it?', vi: 'Vậy anh/chị lấy nhé?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd11-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["I'm looking at you.", 'A backpack, please.', 'Yes, I can help you.'], correct: 1, why: 'Nói luôn món bạn cần.' },
          { q: 'Câu số 2', options: ["It's for my laptop.", "It's for sale here.", "It's four, please."], correct: 0, why: '"What … **for**?" = để làm gì. Đáp: **It\'s for** + việc hoặc đồ.' },
          { q: 'Câu số 3', options: ['Yes, I do, please.', 'I am small, thanks.', 'A small one, please.'], correct: 2, why: 'Câu hỏi có **or** thì chọn một, không đáp Yes.' },
          { q: 'Câu số 4, bạn thấy đắt', options: ["It's a bit too expensive for me.", "It's a bit too cheap for me.", "It's OK, I'm not hungry."], correct: 0, why: 'Nói thẳng mà nhẹ: **a bit too expensive for me**.' },
          { q: 'Câu số 5, bạn chưa muốn mua', options: ["No, I don't like you.", "I'll take you there.", "I'll think about it."], correct: 2, why: 'Ra về lịch sự.' },
        ],
      },
      { t: 'h', text: '2. Món đồ mình vừa mua, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm ý',
        steps: [
          { label: 'Món gì', sub: 'This is my new …' },
          { label: 'Mua ở đâu, khi nào', sub: 'I bought it … last …' },
          { label: 'Giá', sub: 'It cost about …' },
          { label: 'Dùng để làm gì', sub: "It's for … / I use it to …" },
          { label: 'Nhận xét', sub: "It's good for the price, but …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Quân nói về cái đèn bàn',
        lines: [
          { who: 'Quân', role: 'b', text: 'This is my new desk lamp. I bought it online last week.', vi: 'Đây là đèn bàn mới của mình. Mình mua trên mạng tuần trước.' },
          { who: 'Quân', role: 'b', text: 'It cost about two hundred and fifty thousand dong.', vi: 'Nó giá khoảng hai trăm năm mươi nghìn đồng.' },
          { who: 'Quân', role: 'b', text: 'I use it to fix small things at night. The light is really bright.', vi: 'Mình dùng nó để sửa mấy thứ nhỏ vào buổi tối. Đèn rất sáng.' },
          { who: 'Quân', role: 'b', text: "It's a bit too tall for my desk, but it's good for the price. I like it.", vi: 'Nó hơi cao so với bàn của mình, nhưng với giá đó thì tốt. Mình thích nó.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd11-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me about something you bought. Where did you buy it, how much was it, and is it any good?',
          'You want to buy a phone case. The first one is too expensive. What do you say?',
          'Do you like shopping online or in a shop? Why?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: giới thiệu một món đồ trong video' },
      {
        t: 'examples',
        items: [
          { en: "This is the camera I use. It's small, and it's good for the price.", vi: 'Đây là máy quay mình dùng. Nó nhỏ, và với giá đó thì tốt.' },
          { en: 'It costs about two million dong. The link is below.', vi: 'Nó giá khoảng hai triệu đồng. Liên kết ở bên dưới.' },
          { en: "You don't need an expensive one. Your phone is fine.", vi: 'Bạn không cần cái đắt tiền đâu. Điện thoại của bạn là được rồi.' },
        ],
      },
      { t: 'p', text: 'Lệnh cho máy: **"Search for small microphones."**, **"Add milk to my shopping list."**, **"How much is fifty dollars in dong?"**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd11-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 11',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 6 tới Ngày 9.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd11-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn thích đôi giày màu đen:', options: ['I like the black one.', 'I like the black ones.', 'I like the blacks one.'], correct: 1, why: 'Giày đi đôi (shoes, số nhiều) nên dùng **ones**.' },
          { q: '650.000đ đọc là:', options: ['six hundred fifty thousand', 'sixty-five hundred million', 'six hundreds fifty thousands'], correct: 0, why: 'six **hundred** (and) fifty **thousand**, không có -s.' },
          { q: 'Hỏi cái áo có màu trắng không:', options: ['Does it come on white?', 'Is it coming to white?', 'Does it come in white?'], correct: 2, why: '**come in** + màu.' },
          { q: 'Cái bàn to quá, không vừa phòng:', options: ["It's too big for my room.", "It's too much big for my room.", "It's too bigger for my room."], correct: 0, why: '**too** + tính từ thường.' },
          { q: '(Ôn Ngày 9) Hỏi gần đây có hiệu sách không:', options: ['Is a bookshop there near here?', 'Do you have near here a bookshop?', 'Is there a bookshop near here?'], correct: 2, why: '**Is there a** … near here?' },
          { q: '(Ôn Ngày 8) Nhờ bạn cầm hộ cái túi:', options: ['Can you holding my bag?', 'Can you hold my bag?', 'Can you to hold my bag?'], correct: 1, why: 'Can you + **hold**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd11-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'This cup is too small. Do you have a bigger ___?', hint: 'thay cho cup', answers: ['one', 'cup'], why: 'một cái: **one**' },
          { q: 'Do you have ___ green pens?', hint: 'hỏi có không', answers: ['any', 'some'], why: 'Câu hỏi thường dùng **any**. some dùng được khi bạn mong câu trả lời là có.' },
          { q: 'I ___ it online last year.', hint: 'buy, quá khứ', answers: ['bought'], why: 'buy → **bought**' },
          { q: "It's not perfect, but it's good for the ___.", hint: 'giá', answers: ['price', 'money'], why: 'good for the **price**' },
          { q: "(Ôn Ngày 7) Sorry, I can't ___ Friday.", hint: 'nhận ngày đó', answers: ['do', 'make', 'come on', 'meet on'], why: "can't **do** Friday" },
          { q: '(Ôn Ngày 9) Walk along the river until you ___ a green door.', hint: 'thấy', answers: ['see', 'find', 'reach', 'get to'], why: 'until you **see**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd11-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Để mình nghĩ thêm.', hint: 'think', answers: ["I'll think about it.", 'Let me think about it.', 'I need to think about it.', "I'm going to think about it.", 'I want to think about it.'] },
          { q: 'Có sổ tay không ạ?', hint: 'any, notebook', answers: ['Do you have any notebooks?', 'Do you have notebooks?', 'Have you got any notebooks?', 'Do you sell notebooks?', 'Do you have any notebooks, please?', 'Do you have a notebook?'] },
          { q: 'Hơi đắt so với mình.', hint: 'a bit too', answers: ["It's a bit too expensive for me.", "That's a bit too expensive for me.", "It's a little too expensive for me.", "That's a little too expensive for me.", "It's a bit expensive for me.", "That's a bit expensive for me.", "It's too expensive for me.", "That's too expensive for me."] },
          { q: 'Dùng có tốt không?', hint: 'any good', answers: ['Is it any good?', 'Is it good?', 'Is this any good?', 'Does it work well?', 'Are they any good?', 'Is that any good?'] },
          { q: '(Ôn Ngày 6) Chủ nhật có thể mình ở nhà.', hint: 'might', answers: ['I might stay home on Sunday.', 'On Sunday, I might stay home.', 'I might stay at home on Sunday.', 'On Sunday, I might stay at home.', 'I might be at home on Sunday.', 'I may stay home on Sunday.', 'I may stay at home on Sunday.', "Maybe I'll stay home on Sunday."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd11-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Cái màu xanh', spell: 'Can I see the blue one?', answer: 'Can I see the blue one?' },
          { label: 'Giá', spell: 'It costs thirty thousand dong.', answer: 'It costs thirty thousand dong.', alt: ['It costs 30,000 dong.', 'It costs 30.000 dong.', 'It costs 30000 dong.'] },
          { label: 'Để làm gì', spell: "They're for the plane.", answer: "They're for the plane.", alt: ['They are for the plane.'] },
          { label: 'Mua khi nào', spell: 'I bought it last month.', answer: 'I bought it last month.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 12: **so sánh hai thứ** rồi chọn một, nói rõ vì sao. Tối nay chọn sẵn hai món cùng loại ở nhà bạn: hai cái điện thoại, hai đôi giày, hai ứng dụng.'] },
    ],
  },
];
