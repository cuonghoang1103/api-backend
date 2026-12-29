/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 7: hẹn giờ. Rủ, đổi giờ, chốt, báo muộn.
 * Giao tiếp Ngày 10 dạy mời và từ chối khéo ở mức cao hơn; ngày này chỉ luyện thương lượng GIỜ và CHỖ bằng câu ngắn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd7-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_7: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd7-nghe',
    kind: 'listening',
    title: 'Nghe: tìm giờ cho cả hai',
    goal: 'Nghe hai người bận rộn tìm được một giờ hẹn, và một tin nhắn báo tới muộn.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói **ba việc** bạn sẽ làm trong tuần này, một việc đã hẹn, một việc định làm, một việc chưa chắc.',
          'Hẹn giờ có bốn bước: **hỏi rảnh không → đề nghị giờ → đổi nếu bận → chốt lại**. Hôm nay bạn làm trọn bốn bước.',
          'Thêm hai việc hay gặp khi đi làm: **dời cuộc họp** và **báo tới muộn**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['studio-microphone', 'mobile-phone', 'mantelpiece-clock', 'laptop'],
        caption: 'Micro của **Vy** bị rè. Cô gọi cho **Quân** để hẹn mang qua tiệm sửa.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, nghe xem cuối cùng họ hẹn **thứ mấy, mấy giờ, ở đâu**. **Lượt 2**: **1×**, ghi lại các giờ bị loại. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd7-nghe-canh',
        title: 'What time works for you?',
        note: 'Trong bài có ba giờ được nhắc tới. Chỉ một giờ được chọn.',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: 'Hi Quân! My mic is making a funny noise. Can you look at it?', vi: 'Chào Quân! Micro của mình kêu lạ lắm. Bạn xem giúp mình được không?' },
          { who: 'Quân', voice: 'us-nam', text: 'Sure. Are you free on Wednesday?', vi: 'Được chứ. Thứ Tư bạn rảnh không?' },
          { who: 'Vy', voice: 'us-nu', text: 'Yes, after work. What time works for you?', vi: 'Có, sau giờ làm. Mấy giờ thì tiện cho bạn?' },
          { who: 'Quân', voice: 'us-nam', text: 'How about five thirty?', vi: 'Năm rưỡi nhé?' },
          { who: 'Vy', voice: 'us-nu', text: "Sorry, I can't do five thirty. I finish at six.", vi: 'Tiếc quá, năm rưỡi thì mình không được. Sáu giờ mình mới xong việc.' },
          { who: 'Quân', voice: 'us-nam', text: "OK, let's say six thirty. Where should we meet?", vi: 'Ừ, vậy sáu rưỡi nhé. Mình gặp ở đâu?' },
          { who: 'Vy', voice: 'us-nu', text: "Let's meet at your shop. Will it take long?", vi: 'Gặp ở tiệm bạn đi. Có lâu không?' },
          { who: 'Quân', voice: 'us-nam', text: "No, it won't take long. Fifteen minutes, maybe.", vi: 'Không, không lâu đâu. Có lẽ mười lăm phút.' },
          { who: 'Vy', voice: 'us-nu', text: "Great. So that's Wednesday, six thirty, at your shop.", vi: 'Tuyệt. Vậy là thứ Tư, sáu rưỡi, ở tiệm bạn.' },
          { who: 'Quân', voice: 'us-nam', text: 'Perfect. And bring the cable, too!', vi: 'Chuẩn. Nhớ mang cả dây nữa nhé!' },
        ],
      },
      {
        t: 'listen',
        id: 'bcd7-tin-nhan',
        title: 'Wednesday: a voice message from Vy',
        note: 'Nghe xem Vy muộn bao nhiêu phút và vì sao.',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: "Hi Quân, it's me. I'm running late. The traffic is terrible.", vi: 'Quân ơi, mình đây. Mình đang bị muộn. Đường kẹt xe kinh khủng.' },
          { who: 'Vy', voice: 'us-nu', text: "I'll be there in ten minutes. Sorry!", vi: 'Mười phút nữa mình tới. Xin lỗi nhé!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd7-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Họ chốt giờ nào?', options: ['Thứ Tư, 5 giờ 30', 'Thứ Tư, 6 giờ', 'Thứ Tư, 6 giờ 30', 'Thứ Ba, 6 giờ 30'], correct: 2, why: '"**Let\'s say six thirty**." Năm rưỡi Vy bận, sáu giờ là lúc Vy tan làm.' },
          { q: 'Vì sao năm rưỡi không được?', options: ['Vì Vy chưa xong việc', 'Vì Quân đóng tiệm', 'Vì Vy đi học', 'Vì kẹt xe'], correct: 0, why: '"I can\'t do five thirty. **I finish at six.**"' },
          { q: 'Sửa micro mất bao lâu?', options: ['Khoảng 5 phút', 'Khoảng 50 phút', 'Một tiếng', 'Khoảng 15 phút'], correct: 3, why: '"**Fifteen** minutes, maybe." Người nói nhấn âm cuối: fif-TEEN.' },
          { q: 'Vy cần mang gì ngoài micro?', options: ['Máy tính', 'Dây cáp', 'Hoá đơn', 'Tai nghe'], correct: 1, why: '"And bring **the cable**, too!"' },
          { q: 'Hôm thứ Tư, Vy báo gì?', options: ['Không tới được nữa', 'Muốn đổi sang hôm khác', 'Đã tới sớm 10 phút', 'Sẽ tới muộn một chút'], correct: 3, why: '"I\'m running late… I\'ll be there **in ten minutes**."' },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd7-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Hỏi rảnh', spell: 'Are you free on Wednesday?', answer: 'Are you free on Wednesday?' },
          { label: 'Hỏi giờ tiện', spell: 'What time works for you?', answer: 'What time works for you?' },
          { label: 'Giờ đó bận', spell: "I can't do five thirty.", answer: "I can't do five thirty.", alt: ['I cannot do five thirty.', "I can't do 5:30."] },
          { label: 'Báo muộn', spell: "I'll be there in ten minutes.", answer: "I'll be there in ten minutes.", alt: ['I will be there in ten minutes.', "I'll be there in 10 minutes."] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd7-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đề nghị, đổi, chốt',
    goal: 'Nói trôi 12 cụm câu hẹn giờ, đổi được giờ mà không phải xin lỗi dài dòng.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Bận thì chỉ cần: **"Sorry, I can\'t do five."** rồi đưa ngay giờ khác. Không cần kể lý do dài.', 'Hẹn xong luôn nói lại **ngày, giờ, chỗ**. Đây là mẫu "So that\'s…" của Ngày 3.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Are you free on Wednesday?', pos: 'câu', ipa: '/ər jə ˈfriː ɑːn ˌwenzdeɪ/', vi: 'Thứ Tư bạn rảnh không?', ex: 'Are you free on Wednesday after work?', exVi: 'Thứ Tư sau giờ làm bạn rảnh không?', more: 'Wednesday đọc hai âm tiết, chữ d đầu câm.' },
          { w: 'What time works for you?', pos: 'câu', ipa: '/ˌwʌt ˈtaɪm ˌwɝːks fər ju/', vi: 'Mấy giờ thì tiện cho bạn?', ex: "I'm free all morning. What time works for you?", exVi: 'Mình rảnh cả sáng. Mấy giờ thì tiện cho bạn?', more: '**works for me** = tiện cho mình: "Six works for me."' },
          { w: 'How about six?', pos: 'câu', ipa: '/ˌhaʊ əbaʊt ˈsɪks/', vi: 'Sáu giờ nhé?', ex: "I'm busy at five. How about six?", exVi: 'Năm giờ mình bận. Sáu giờ nhé?', more: 'How about + giờ, thứ, nơi, hoặc V-ing: **How about meeting online?**' },
          { w: "I can't do six.", pos: 'câu', ipa: '/aɪ ˌkænt duː ˈsɪks/', vi: 'Sáu giờ thì mình không được.', ex: "Sorry, I can't do six. Is seven OK?", exVi: 'Tiếc quá, sáu giờ thì mình không được. Bảy giờ được không?', more: '**do** ở đây = nhận được giờ đó. Rất hay gặp khi hẹn.' },
          { w: "Let's say six thirty.", pos: 'câu', ipa: '/ˌlets seɪ ˌsɪks ˈθɝːti/', vi: 'Vậy sáu rưỡi nhé.', ex: "OK, let's say six thirty.", exVi: 'Ừ, vậy sáu rưỡi nhé.', more: 'Câu chốt, nói khi hai bên đã gần thống nhất.' },
          { w: 'Where should we meet?', pos: 'câu', ipa: '/ˈwer ʃəd wi ˌmiːt/', vi: 'Mình gặp ở đâu nhỉ?', ex: 'Where should we meet, at the café or at your shop?', exVi: 'Mình gặp ở đâu nhỉ, quán cà phê hay tiệm bạn?', more: '**should we** = mình nên. Dùng khi hỏi ý người kia.' },
          { w: "It won't take long.", pos: 'câu', ipa: '/ɪt ˌwoʊnt teɪk ˈlɔːŋ/', vi: 'Không lâu đâu.', ex: "Can we talk now? It won't take long.", exVi: 'Mình nói chuyện bây giờ được không? Không lâu đâu.', more: "**won't** = will not. Đọc /woʊnt/, khác **want** /wɑːnt/." },
          { w: "I'm running ten minutes late.", pos: 'câu', ipa: '/aɪm ˌrʌnɪŋ ˌten mɪnɪts ˈleɪt/', vi: 'Mình bị muộn mười phút.', ex: "Sorry, I'm running ten minutes late. Start without me.", exVi: 'Xin lỗi, mình bị muộn mười phút. Mọi người cứ bắt đầu trước đi.', more: 'Không rõ bao lâu thì chỉ nói **I\'m running late.** Câu này nói khi **chưa tới nơi**, không liên quan tới chạy bộ. Tới nơi rồi thì nói **Sorry I\'m late.**' },
          { w: "I'll be there in ten minutes.", pos: 'câu', ipa: '/aɪl bi ˌðer ɪn ˌten ˈmɪnɪts/', vi: 'Mười phút nữa mình tới.', ex: "I'm on the bus. I'll be there in ten minutes.", exVi: 'Mình đang trên xe buýt. Mười phút nữa mình tới.', more: '**in** ten minutes = mười phút **nữa**, không phải "trong vòng".' },
          { w: 'a quick call', pos: 'cụm', ipa: '/ə ˌkwɪk ˈkɔːl/', vi: 'một cuộc gọi ngắn', ex: 'Can we have a quick call at three?', exVi: 'Ba giờ mình gọi nhanh được không?', more: 'Câu hay gặp ở chỗ làm. Tương tự: **a quick question**.' },
          { w: 'Move my meeting to Thursday.', pos: 'câu', ipa: '/ˈmuːv maɪ ˌmiːtɪŋ tə ˈθɝːzdeɪ/', vi: 'Dời cuộc họp của mình sang thứ Năm.', ex: 'Move my meeting to Thursday at two.', exVi: 'Dời cuộc họp của mình sang hai giờ thứ Năm.', more: 'Lệnh cho máy. Nhờ người thì nói **Can we move the meeting to Thursday?**' },
          { w: 'Add … to my calendar.', pos: 'mẫu', ipa: '/ˈæd … tə maɪ ˈkælɪndər/', vi: 'Thêm … vào lịch của mình.', ex: 'Add lunch with Nora to my calendar.', exVi: 'Thêm bữa trưa với Nora vào lịch của mình.' },
        ],
      },
      { t: 'h', text: '2. Dựng câu dài từ từng cụm' },
      {
        t: 'examples',
        items: [
          { en: 'Are you free?', vi: 'Bạn rảnh không?' },
          { en: 'Are you free on Friday?', vi: 'Thứ Sáu bạn rảnh không?' },
          { en: 'Are you free for a quick call on Friday?', vi: 'Thứ Sáu bạn rảnh để gọi nhanh một lát không?' },
          { en: "I can't do Friday.", vi: 'Thứ Sáu thì mình không được.' },
          { en: "Sorry, I can't do Friday. How about Monday?", vi: 'Tiếc quá, thứ Sáu thì mình không được. Thứ Hai nhé?' },
          { en: "Monday works. Let's say ten o'clock, online.", vi: 'Thứ Hai được đấy. Vậy mười giờ, gặp trên mạng nhé.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd7-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Trọng tâm: phân biệt **won't** /woʊnt/ với **want** /wɑːnt/, và âm /z/ trong **Wednesday, Thursday**.",
        items: [
          { text: 'Are you free on Wednesday?', ipa: 'ər jə friː ɑːn wenzdeɪ', vi: 'Wednesday: wenz-day, hai âm tiết' },
          { text: "It won't take long.", ipa: 'ɪt woʊnt teɪk lɔːŋ', vi: "won't tròn môi rồi khép dần" },
          { text: 'I want to meet on Thursday.', ipa: 'aɪ wɑːnt tə miːt ɑːn θɝːzdeɪ', vi: 'want mở miệng rộng; Thursday bắt đầu bằng /θ/' },
          { text: 'What time works for you?', ipa: 'wʌt taɪm wɝːks fər ju', vi: 'works có đủ /ks/' },
          { text: 'Where should we meet?', ipa: 'wer ʃəd wi miːt', vi: 'should đọc nhẹ, chữ l câm' },
          { text: "I'm running late.", ipa: 'aɪm rʌnɪŋ leɪt', vi: 'late có /t/ cuối, đừng nói thành "lây"' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "Sorry, I can't do + giờ / thứ. How about + giờ / thứ khác?",
            vi: 'Từ chối giờ cũ và đưa giờ mới trong một hơi. Chỉ từ chối mà không đưa giờ khác thì người kia dễ nghĩ bạn không muốn gặp.',
            examples: [
              { en: "Sorry, I can't do Tuesday. How about Thursday?", vi: 'Tiếc quá, thứ Ba thì mình không được. Thứ Năm nhé?' },
              { en: "I can't do this week. How about next week?", vi: 'Tuần này thì mình không được. Tuần sau nhé?' },
              { en: "We can't do nine. How about nine thirty?", vi: 'Chín giờ thì bọn mình không được. Chín rưỡi nhé?' },
            ],
          },
          {
            formula: "Let's + động từ. / Let's not + động từ.",
            vi: "Đề nghị cùng làm. Let's = let us.",
            examples: [
              { en: "Let's meet at the station.", vi: 'Mình gặp ở ga nhé.' },
              { en: "Let's start at eight.", vi: 'Mình bắt đầu lúc tám giờ nhé.' },
              { en: "Let's not talk about work today.", vi: 'Hôm nay mình đừng nói chuyện công việc nhé.' },
            ],
          },
          {
            formula: "I'll be there + in … minutes / by …",
            vi: 'in = bao lâu nữa. by = muộn nhất là lúc đó.',
            examples: [
              { en: "I'll be there in five minutes.", vi: 'Năm phút nữa mình tới.' },
              { en: "I'll be there by seven.", vi: 'Muộn nhất bảy giờ mình có mặt.' },
              { en: "She'll be here in an hour.", vi: 'Một tiếng nữa cô ấy tới đây.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd7-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I can't do … · How about …? · Let's … · I'll be there in …",
        items: [
          { q: 'Tiếc quá, thứ Hai thì mình không được.', hint: "sorry, can't do", answers: ["Sorry, I can't do Monday.", "Sorry, I can't make it on Monday.", "Sorry, I'm not free on Monday.", "Sorry, I'm busy on Monday.", "Sorry, Monday doesn't work for me.", "Sorry, I can't on Monday.", "I'm sorry, I can't do Monday.", "Sorry, I can't make Monday."], why: '**can\'t do** + thứ hoặc giờ, không cần on.' },
          { q: 'Thứ Ba nhé?', hint: 'how about', answers: ['How about Tuesday?', 'What about Tuesday?', 'How about on Tuesday?', 'Is Tuesday OK?', 'Is Tuesday okay?', 'Does Tuesday work?', 'Does Tuesday work for you?'], why: '**How about** + danh từ.' },
          { q: 'Mình gặp ở quán cà phê nhé.', hint: "let's", answers: ["Let's meet at the café.", "Let's meet at a café.", "Let's meet at the coffee shop.", "Let's meet at a coffee shop.", "Let's meet in the café.", "Let's meet up at the café."], why: "**Let's** + động từ nguyên mẫu." },
          { q: 'Năm phút nữa mình tới.', hint: "I'll be", answers: ["I'll be there in five minutes.", "I'll be there in 5 minutes.", "I'll arrive in five minutes.", "I'll get there in five minutes.", "I'm coming in five minutes."], why: '**in** five minutes = năm phút nữa.' },
          { q: 'Không lâu đâu.', hint: "won't", answers: ["It won't take long.", "It won't be long.", "It doesn't take long.", "It won't take too long.", "This won't take long."], why: "**won't take** + long." },
          { q: 'Mấy giờ thì tiện cho bạn?', hint: 'work', answers: ['What time works for you?', 'What time works best for you?', 'What time is good for you?', 'What time is OK for you?', 'What time is best for you?', 'What time does it work for you?', 'When works for you?', 'What time suits you?', 'What time would work for you?'], why: '**What time** là chủ ngữ, nên động từ có -s: works.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Do you free on Friday?~~ → **Are you free on Friday?** free là tính từ nên đi với are.',
          '~~I\'ll be there after ten minutes.~~ → **in ten minutes.** Tính từ bây giờ thì dùng in.',
          '~~I busy at five.~~ → **I\'m busy at five.**',
          '~~See you at Friday.~~ → **See you on Friday.** Thứ đi với **on**, giờ đi với **at**.',
          'Hẹn với người nước ngoài thì tới muộn năm, mười phút cũng nên nhắn trước. Một câu "I\'m running late" là đủ.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd7-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & chốt một cuộc hẹn',
    goal: 'Đáp ngay 5 câu rủ hẹn, tự nói trọn một cuộc hẹn 45 giây và ra lệnh lịch cho máy.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Bận thì: **Sorry + giờ khác**. Rảnh thì: **Sure + nói lại giờ**.', 'Đừng chỉ nói "OK". Nói lại giờ để chắc cả hai cùng hiểu một kiểu.'] },
      { t: 'h', text: '1. Năm lời rủ bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Câu **lẻ**: bạn bận, hãy đổi giờ. Câu **chẵn**: bạn rảnh, hãy nhận và nói lại giờ.' },
      {
        t: 'listen',
        id: 'bcd7-hoi-bat-ngo',
        title: 'Five quick invitations',
        note: 'Câu 1, 3, 5 bạn bận. Câu 2, 4 bạn rảnh.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Are you free for lunch today?', vi: 'Hôm nay bạn rảnh đi ăn trưa không?' },
          { who: '2', voice: 'uk-nu', text: "Let's have a quick call at three.", vi: 'Ba giờ mình gọi nhanh nhé.' },
          { who: '3', voice: 'us-nam', text: 'Can we meet on Saturday morning?', vi: 'Sáng thứ Bảy mình gặp được không?' },
          { who: '4', voice: 'uk-nu', text: 'How about seven at the café?', vi: 'Bảy giờ ở quán cà phê nhé?' },
          { who: '5', voice: 'us-nam', text: 'Can you come to the shop right now?', vi: 'Bạn qua tiệm ngay bây giờ được không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd7-dap-nao',
        title: 'Lời đáp nào hợp nhất? (5 câu)',
        items: [
          { q: 'Câu số 1, bạn bận', options: ["Sorry, no. I don't really like lunch.", "Sorry, I can't today. How about tomorrow?", 'Sorry, I had lunch with him yesterday.'], correct: 1, why: 'Từ chối nhẹ rồi **đưa ngày khác**.' },
          { q: 'Câu số 2, bạn rảnh', options: ['Sure. Talk to you at three.', 'Sure. I call three people.', 'Sure. I have three calls.'], correct: 0, why: 'Nhận lời và **nói lại giờ**.' },
          { q: 'Câu số 3, bạn bận', options: ["I can't do it. It's too hard for me.", 'Saturday is the day after Friday.', "I can't do Saturday. Is Sunday OK?"], correct: 2, why: "**can't do Saturday** = thứ Bảy không được." },
          { q: 'Câu số 4, bạn rảnh', options: ['Seven works for me. See you there!', 'Seven people? See you there!', "It's seven now. See you!"], correct: 0, why: '**works for me** = tiện cho mình.' },
          { q: 'Câu số 5, bạn đang dở việc', options: ["Not right now. I was there last week.", 'Yes, I came to the shop this morning.', "Not right now. I'll be there at five."], correct: 2, why: 'Không tới ngay được thì nói **khi nào tới được**.' },
        ],
      },
      { t: 'h', text: '2. Trọn một cuộc hẹn, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn bước',
        steps: [
          { label: 'Hỏi rảnh, nêu việc', sub: 'Are you free on …? I want to …' },
          { label: 'Đề nghị giờ', sub: 'How about …?' },
          { label: 'Chỗ gặp, mất bao lâu', sub: "Let's meet at … It won't take long." },
          { label: 'Chốt', sub: "So that's … See you then!" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy để lại lời nhắn cho Nora',
        lines: [
          { who: 'Vy', role: 'a', text: "Hi Nora, it's Vy. Are you free on Friday? I need some help with my English.", vi: 'Chào Nora, Vy đây. Thứ Sáu bạn rảnh không? Mình cần giúp chút tiếng Anh.' },
          { who: 'Vy', role: 'a', text: "I'm making a video, and I want to check three sentences.", vi: 'Mình đang làm video và muốn kiểm ba câu.' },
          { who: 'Vy', role: 'a', text: "How about five o'clock at the library? It won't take long.", vi: 'Năm giờ ở thư viện nhé? Không lâu đâu.' },
          { who: 'Vy', role: 'a', text: "If you can't do Friday, Monday works for me, too. Talk to you soon!", vi: 'Nếu thứ Sáu bạn không được thì thứ Hai cũng tiện cho mình. Nói chuyện sau nhé!' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd7-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Leave a voice message for a friend. Ask to meet this week. Give a day, a time and a place.',
          'Your friend says: "Let\'s meet at five." You are busy at five. What do you say?',
          'You are running late for work. Call your boss. Say why, and when you will be there.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: lịch trên máy' },
      { t: 'p', text: 'Một câu lệnh lịch cần đủ **việc gì, ngày nào, mấy giờ**. Thiếu một thứ là máy phải hỏi lại. Tuỳ trợ lý, bạn có thể phải đổi vài từ.' },
      {
        t: 'examples',
        items: [
          { en: 'Add lunch with Nora on Friday at twelve to my calendar.', vi: 'Thêm bữa trưa với Nora vào mười hai giờ thứ Sáu trong lịch của mình.' },
          { en: 'Move my meeting to Thursday at two.', vi: 'Dời cuộc họp của mình sang hai giờ thứ Năm.' },
          { en: 'Am I free tomorrow morning?', vi: 'Sáng mai mình có rảnh không?' },
          { en: 'Cancel my five o\'clock meeting.', vi: 'Huỷ cuộc họp năm giờ của mình.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd7-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 7',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 3 tới Ngày 6.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd7-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hỏi bạn có rảnh thứ Sáu không:', options: ['Do you free on Friday?', 'Are you free on Friday?', 'Are you free at Friday?'], correct: 1, why: '**Are you free** + **on** + thứ.' },
          { q: 'Bạn đang trên đường và sẽ tới muộn:', options: ["I'm running late.", "I'm running fast.", 'I was too late.'], correct: 0, why: "**I'm running late** = mình đang bị muộn." },
          { q: '"I\'ll be there in ten minutes." nghĩa là:', options: ['Mình ở đó được mười phút', 'Mình tới lúc mười giờ', 'Mười phút nữa mình tới'], correct: 2, why: '**in** + khoảng thời gian = bao lâu nữa.' },
          { q: 'Chốt giờ sau khi hai bên bàn xong:', options: ["OK, let's say four thirty.", 'OK, say me four thirty.', 'OK, we say to four thirty.'], correct: 0, why: "**Let's say** + giờ." },
          { q: '(Ôn Ngày 6) Bạn chưa chắc có đi:', options: ["I'm not sure yet. I might go.", "I'm not sure yet. I'm going.", "I'm sure yet. I might go."], correct: 0, why: '**not sure yet** đi với **might**.' },
          { q: '(Ôn Ngày 3) Gom lại giờ hẹn:', options: ['So what is Friday at six?', 'So Friday is at six today?', "So that's Friday at six."], correct: 2, why: "**So that's** + thông tin." },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd7-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: '___ about Thursday at two?', hint: 'đề nghị', answers: ['How', 'What'], why: '**How about** hoặc **What about** đều được.' },
          { q: "Sorry, I can't ___ six. Is seven OK?", hint: 'nhận giờ đó', answers: ['do', 'make', 'come at', 'meet at'], why: "**can't do** six. can't make six cũng hay gặp." },
          { q: 'Six thirty ___ for me.', hint: 'tiện', answers: ['works', 'is good', 'is fine', 'is OK', 'is okay', 'is great', 'is perfect'], why: 'Six thirty là một giờ, nên **works** có -s.' },
          { q: "I'll be there ___ five minutes.", hint: 'năm phút nữa', answers: ['in'], why: '**in** five minutes' },
          { q: "(Ôn Ngày 6) We're going to the park if it ___ rain.", hint: 'not', answers: ["doesn't", 'does not'], why: "if it **doesn't** rain" },
          { q: '(Ôn Ngày 4) How ___ you get there?', hint: 'quá khứ', answers: ['did'], why: 'Chuyện đã qua: **did**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd7-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Mình gặp ở đâu nhỉ?', hint: 'should', answers: ['Where should we meet?', 'Where shall we meet?', 'Where do we meet?', 'Where are we meeting?', 'Where will we meet?', 'Where can we meet?', 'Where do you want to meet?'] },
          { q: 'Mình đang bị muộn.', hint: 'running', answers: ["I'm running late.", "I'm late.", "I'm going to be late.", "I'll be late.", "I'm running a bit late.", "I'm running a little late."] },
          { q: 'Ba giờ mình gọi nhanh được không?', hint: 'quick call', answers: ['Can we have a quick call at three?', 'Can we have a quick call at 3?', 'Can we do a quick call at three?', 'Could we have a quick call at three?', 'Can I give you a quick call at three?', 'Can we have a quick call at three o\'clock?', 'Can we do a quick call at 3?', 'Can we hop on a quick call at three?'] },
          { q: 'Dời cuộc họp của mình sang thứ Sáu.', hint: 'lệnh cho máy', answers: ['Move my meeting to Friday.', 'Move the meeting to Friday.', 'Change my meeting to Friday.', 'Reschedule my meeting to Friday.', 'Reschedule my meeting for Friday.'] },
          { q: '(Ôn Ngày 6) Tối nay mình làm muộn.', hint: 'work late', answers: ["I'm working late tonight.", "Tonight, I'm working late.", "I'm going to work late tonight.", "Tonight, I'm going to work late.", 'I have to work late tonight.', "I'll work late tonight."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd7-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Rủ', spell: 'Are you free after work?', answer: 'Are you free after work?' },
          { label: 'Đổi giờ', spell: "I can't do Tuesday. How about Thursday?", answer: "I can't do Tuesday. How about Thursday?", alt: ['I cannot do Tuesday. How about Thursday?'] },
          { label: 'Chỗ gặp', spell: "Let's meet at your shop.", answer: "Let's meet at your shop." },
          { label: 'Không lâu', spell: "It won't take long.", answer: "It won't take long.", alt: ['It will not take long.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 8: **nhờ vả và ra lệnh ngắn cho máy**. Cùng một việc, nhờ người thì nói khác, ra lệnh cho máy thì nói khác.'] },
    ],
  },
];
