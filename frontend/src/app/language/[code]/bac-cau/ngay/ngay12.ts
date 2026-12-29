/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 12: so sánh hai thứ rồi chọn một.
 * Giao tiếp Ngày 5 lướt qua so sánh hơn khi mua quần áo; ngày này luyện kỹ để nói thành bài ngắn "hai cái micro", kèm not as … as.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd12-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_12: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd12-nghe',
    kind: 'listening',
    title: 'Nghe: hai cái micro',
    goal: 'Nghe hai người so hai món đồ, ghi được điểm mạnh của từng món và lý do chọn.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: cầm một món đồ, nói bốn câu của Ngày 11: **món gì, mua ở đâu, bao nhiêu tiền, có tốt không**.',
          'Hôm nay bạn đặt **hai món cạnh nhau**, nói món nào hơn ở điểm gì, rồi chọn một.',
          'Đây cũng là khung của một video nhận xét đồ, và của câu trả lời ở chỗ làm khi có người hỏi "Which one?".',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['studio-microphone', 'balance-scale', 'video-camera', 'hammer-and-wrench'],
        caption: 'Micro cũ của **Vy** hỏng hẳn rồi. Ở tiệm, **Quân** đặt lên bàn hai cái: một cái to để bàn, một cái nhỏ kẹp áo.',
      },
      { t: 'p', text: 'Kẻ hai cột: **big** và **small**. **Lượt 1**: **0.75×**, ghi điểm tốt vào từng cột. **Lượt 2**: **1×**, nghe xem Vy hay quay ở đâu. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd12-nghe-canh',
        title: 'The big one or the small one?',
        note: 'Cái to hơn ở điểm gì? Cái nhỏ hơn ở điểm gì? Cuối cùng Vy lấy cái nào?',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: 'So my old mic is dead. What do you have?', vi: 'Vậy là micro cũ của mình hỏng hẳn. Bạn có cái nào?' },
          { who: 'Quân', voice: 'us-nam', text: "These two. Let's compare them. The small one is cheaper than the big one.", vi: 'Hai cái này. Mình so thử nhé. Cái nhỏ rẻ hơn cái to.' },
          { who: 'Vy', voice: 'us-nu', text: 'And the sound?', vi: 'Còn âm thanh?' },
          { who: 'Quân', voice: 'us-nam', text: 'The big one sounds better. In a quiet room, it sounds a lot better.', vi: 'Cái to nghe hay hơn. Trong phòng yên tĩnh thì hay hơn nhiều.' },
          { who: 'Vy', voice: 'us-nu', text: 'Hmm. But I usually film outside.', vi: 'Hừm. Nhưng mình hay quay ngoài trời.' },
          { who: 'Quân', voice: 'us-nam', text: 'Then the small one is easier to use. It goes on your shirt.', vi: 'Vậy thì cái nhỏ dễ dùng hơn. Nó kẹp lên áo.' },
          { who: 'Vy', voice: 'us-nu', text: 'Is the big one more difficult to carry?', vi: 'Cái to khó mang theo hơn à?' },
          { who: 'Quân', voice: 'us-nam', text: "Yes. It's heavier, and you need a table. But the small one is not as strong. Don't drop it.", vi: 'Ừ. Nó nặng hơn, và phải có bàn. Nhưng cái nhỏ không bền bằng. Đừng làm rơi nhé.' },
          { who: 'Vy', voice: 'us-nu', text: 'Which one would you pick?', vi: 'Là bạn thì bạn chọn cái nào?' },
          { who: 'Quân', voice: 'us-nam', text: 'For my desk, the big one. For you, the small one. The best mic is the one you really use.', vi: 'Để bàn mình thì cái to. Cho bạn thì cái nhỏ. Micro tốt nhất là cái mình thật sự dùng.' },
          { who: 'Vy', voice: 'us-nu', text: "Good point. OK, I'll go with the small one.", vi: 'Có lý. Vậy mình chọn cái nhỏ.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd12-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Cái nào rẻ hơn?', options: ['Cái to', 'Hai cái bằng nhau', 'Cái nhỏ', 'Không nói tới giá'], correct: 2, why: '"The small one is **cheaper than** the big one."' },
          { q: 'Cái to hơn ở điểm gì?', options: ['Âm thanh', 'Dễ mang', 'Giá', 'Dễ dùng'], correct: 0, why: '"The big one **sounds better**."' },
          { q: 'Vy thường quay ở đâu?', options: ['Trong bếp', 'Trong phòng yên tĩnh', 'Ở tiệm của Quân', 'Ngoài trời'], correct: 3, why: '"I usually film **outside**." Đây là lý do quyết định.' },
          { q: 'Cái nhỏ kém ở điểm gì?', options: ['Nặng hơn', 'Phải có bàn', 'Đắt hơn', 'Không bền bằng'], correct: 3, why: '"The small one is **not as strong**." = không bền bằng cái to.' },
          { q: 'Vì sao Vy chọn cái nhỏ?', options: ['Vì âm thanh hay hơn', 'Vì hợp chỗ cô hay quay', 'Vì Quân chỉ còn một cái', 'Vì nó đẹp hơn'], correct: 1, why: 'Quay ngoài trời thì cái kẹp áo **dễ dùng hơn**. Tốt nhất là cái mình thật sự dùng.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['cheaper **than** the', '/ˈtʃiːpər ðən ðə/', 'than hầu như luôn đọc nhẹ /ðən/. Sức nặng rơi vào **cheaper**.'],
          ['bett**er**', '/ˈbetər/', 'Người Mỹ đọc âm t giữa rất nhanh, nghe gần như d.'],
          ['**as** strong **as**', '/əz ˈstrɔːŋ əz/', 'Hai chữ as đọc nhẹ. Nghe thấy **not** ở trước thì hiểu là "không bằng".'],
          ['which one **would you** pick', '/wʊdʒə ˈpɪk/', 'Âm d và y nhập lại, giống could you ở Ngày 8.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd12-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Rẻ hơn', spell: 'The small one is cheaper than the big one.', answer: 'The small one is cheaper than the big one.' },
          { label: 'Nghe hay hơn', spell: 'It sounds a lot better.', answer: 'It sounds a lot better.' },
          { label: 'Dễ dùng hơn', spell: 'This one is easier to use.', answer: 'This one is easier to use.' },
          { label: 'Hỏi ý', spell: 'Which one would you pick?', answer: 'Which one would you pick?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd12-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: hơn, nhất, không bằng',
    goal: 'Nói trôi 12 cụm câu so sánh, chọn đúng giữa -er và more, và nói được lý do mình chọn.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nói theo và **dồn sức vào từ so sánh**: CHEAPer than, EASier to use.', 'Đặt hai món thật trước mặt. Vừa chỉ vừa nói.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "Let's compare them.", pos: 'câu', ipa: '/ˌlets kəmˈper ðəm/', vi: 'Mình so thử nhé.', ex: "I have two photos here. Let's compare them.", exVi: 'Mình có hai tấm ảnh đây. Mình so thử nhé.' },
          { w: 'cheaper than', pos: 'cụm', ipa: '/ˈtʃiːpər ðən/', vi: 'rẻ hơn', ex: 'This one is cheaper than that one.', exVi: 'Cái này rẻ hơn cái kia.', more: 'Từ ngắn: thêm **-er**: small → smaller, old → older. Một nguyên âm + một phụ âm cuối thì thường gấp đôi phụ âm: big → bi**gg**er, hot → ho**tt**er.' },
          { w: 'more expensive than', pos: 'cụm', ipa: '/ˌmɔːr ɪkˈspensɪv ðən/', vi: 'đắt hơn', ex: 'The new phone is more expensive than the old one.', exVi: 'Cái điện thoại mới đắt hơn cái cũ.', more: 'Từ dài: **more** đứng trước: more expensive, more difficult, more useful.' },
          { w: 'easier to use', pos: 'cụm', ipa: '/ˈiːziər tə ˌjuːz/', vi: 'dễ dùng hơn', ex: 'The new app is easier to use.', exVi: 'Ứng dụng mới dễ dùng hơn.', more: 'Tận cùng -y đổi thành **-ier**: easy → easier, heavy → heavier.' },
          { w: 'a lot better', pos: 'cụm', ipa: '/ə ˌlɑːt ˈbetər/', vi: 'tốt hơn nhiều', ex: 'My English is a lot better now.', exVi: 'Tiếng Anh của mình giờ tốt hơn nhiều.', more: 'good → **better**, bad → **worse**. Hơn một chút: **a little better**. Không nói ~~more better~~.' },
          { w: 'not as … as', pos: 'mẫu', ipa: '/nɑːt əz … əz/', vi: 'không … bằng', ex: "It's not as heavy as my old laptop.", exVi: 'Nó không nặng bằng cái máy tính cũ của mình.', more: 'Giữa hai chữ as là tính từ **thường**, không thêm -er.' },
          { w: 'the best one', pos: 'cụm', ipa: '/ðə ˈbest ˌwʌn/', vi: 'cái tốt nhất', ex: 'I tried three apps. This is the best one.', exVi: 'Mình thử ba ứng dụng. Đây là cái tốt nhất.', more: 'Từ ba thứ trở lên: **the cheapest**, **the most useful**. Có đúng hai thứ thì better chuẩn hơn, dù nói chuyện thường ngày vẫn nghe the best.' },
          { w: 'Which one would you pick?', pos: 'câu', ipa: '/ˌwɪtʃ wʌn wəd jə ˈpɪk/', vi: 'Là bạn thì bạn chọn cái nào?', ex: "They're both nice. Which one would you pick?", exVi: 'Cả hai đều đẹp. Là bạn thì bạn chọn cái nào?', more: 'Học cả câu. would ở đây = "nếu là bạn".' },
          { w: 'It depends on the price.', pos: 'câu', ipa: '/ɪt dɪˌpendz ɑːn ðə ˈpraɪs/', vi: 'Còn tuỳ vào giá.', ex: 'Which one is better? It depends on the price.', exVi: 'Cái nào tốt hơn? Còn tuỳ vào giá.', more: 'Đáp gọn thì chỉ nói **It depends.** = Còn tuỳ.' },
          { w: "That's a good point.", pos: 'câu', ipa: '/ˌðæts ə ˌɡʊd ˈpɔɪnt/', vi: 'Có lý đấy.', ex: "That's a good point. I need a table for the big one.", exVi: 'Có lý đấy. Cái to thì mình phải có bàn.', more: 'Nói gọn: **Good point.**' },
          { w: "I'll go with the small one.", pos: 'câu', ipa: '/aɪl ˌɡoʊ wɪð ðə ˈsmɔːl ˌwʌn/', vi: 'Mình chọn cái nhỏ.', ex: "OK, I'll go with the small one.", exVi: 'Rồi, mình chọn cái nhỏ.', more: '**go with** = chọn, không phải "đi cùng" trong câu này.' },
          { w: 'The main difference is …', pos: 'mẫu', ipa: '/ðə ˌmeɪn ˈdɪfrəns ɪz/', vi: 'Khác nhau chính là…', ex: 'The main difference is the price.', exVi: 'Khác nhau chính là giá.', more: 'Rất tiện khi giảng hoặc trình bày: người nghe biết ngay điều cần nhớ.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd12-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **than** đọc nhẹ /ðən/, và âm cuối trong **sounds, depends**.',
        items: [
          { text: "It's cheaper than the big one.", ipa: 'ɪts tʃiːpər ðən ðə bɪɡ wʌn', vi: 'than lướt nhẹ, sức vào cheaper' },
          { text: 'This one is easier to use.', ipa: 'ðɪs wʌn ɪz iːziər tə juːz', vi: 'use là động từ: /z/ ở cuối' },
          { text: 'The big one sounds better.', ipa: 'ðə bɪɡ wʌn saʊndz betər', vi: 'sounds có /ndz/ cuối' },
          { text: "It's not as strong as the old one.", ipa: 'ɪts nɑːt əz strɔːŋ əz ði oʊld wʌn', vi: 'the trước old đọc /ði/; strong: /str/ liền nhau' },
          { text: 'It depends on the price.', ipa: 'ɪt dɪpendz ɑːn ðə praɪs', vi: 'depends có /z/, nối sang on' },
          { text: "I'll go with the small one.", ipa: 'aɪl ɡoʊ wɪð ðə smɔːl wʌn', vi: 'with the: đặt lưỡi giữa răng một lần cho cả hai từ' },
        ],
      },
      { t: 'h', text: '2. -er hay more?' },
      {
        t: 'table',
        head: ['Loại từ', 'Cách làm', 'Ví dụ'],
        rows: [
          ['Một âm tiết', '+ -er', 'cheap → cheaper, fast → faster, big → bigger'],
          ['Hai âm tiết, tận cùng -y', '-y thành -ier', 'easy → easier, noisy → noisier'],
          ['Từ dài hơn', 'more + từ', 'more expensive, more comfortable'],
          ['Đặc biệt', 'học thuộc', 'good → better, bad → worse, far → farther / further'],
        ],
        caption: 'Có ngoại lệ. fun một âm tiết nhưng thường nói **more fun**. Vài từ hai âm tiết dùng được cả hai cách: quieter / more quiet, simpler / more simple. Chỉ cần tránh dùng cả -er lẫn more cùng lúc.',
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'A is + tính từ hơn + than B.',
            vi: 'Muốn nói mức hơn thì chen a lot / a little vào trước.',
            examples: [
              { en: 'The bus is slower than the train.', vi: 'Xe buýt chậm hơn tàu.' },
              { en: 'My new job is more interesting than my old one.', vi: 'Việc mới của mình thú vị hơn việc cũ.' },
              { en: 'This room is a little quieter than that one.', vi: 'Phòng này yên hơn phòng kia một chút.' },
            ],
          },
          {
            formula: 'A is not as + tính từ + as B.',
            vi: 'Cách chê nhẹ: "không bằng" nghe dễ chịu hơn "tệ hơn".',
            examples: [
              { en: 'My phone is not as good as yours.', vi: 'Điện thoại của mình không tốt bằng của bạn.' },
              { en: "Today isn't as hot as yesterday.", vi: 'Hôm nay không nóng bằng hôm qua.' },
              { en: "The second video isn't as long as the first one.", vi: 'Video thứ hai không dài bằng video đầu.' },
            ],
          },
          {
            formula: "I'll go with …, because it's …",
            vi: 'Chọn và nói một lý do.',
            examples: [
              { en: "I'll go with this one, because it's lighter.", vi: 'Mình chọn cái này, vì nó nhẹ hơn.' },
              { en: "Let's go with the blue one. It's easier to see.", vi: 'Mình chọn cái màu xanh đi. Dễ nhìn hơn.' },
              { en: "We're going with the cheaper plan.", vi: 'Bọn mình chọn gói rẻ hơn.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd12-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "… -er than / more … than · not as … as · I'll go with …",
        items: [
          { q: 'Cái này rẻ hơn cái kia.', hint: 'cheap', answers: ['This one is cheaper than that one.', 'This is cheaper than that one.', 'This is cheaper than that.', 'This one is cheaper than that.', 'This one is cheaper than the other one.', "This one's cheaper than that one."], why: 'cheap → **cheaper than**' },
          { q: 'Tiếng Anh khó hơn tiếng Việt.', hint: 'difficult', answers: ['English is more difficult than Vietnamese.', 'English is harder than Vietnamese.'], why: 'Từ dài: **more** difficult. hard thì harder.' },
          { q: 'Ứng dụng này dễ dùng hơn.', hint: 'easy, use', answers: ['This app is easier to use.', "This app's easier to use.", 'This application is easier to use.', 'The app is easier to use.'], why: 'easy → **easier** + to use' },
          { q: 'Hôm nay không lạnh bằng hôm qua.', hint: 'as … as', answers: ["Today isn't as cold as yesterday.", "Today's not as cold as yesterday.", 'Today is not as cold as yesterday.', "It's not as cold today as yesterday.", "It isn't as cold today as yesterday.", "It's not as cold as yesterday.", "It isn't as cold as yesterday.", "It's not as cold today as it was yesterday.", "Today isn't so cold as yesterday."], why: 'as + **cold** + as, không thêm -er.' },
          { q: 'Khác nhau chính là giá.', hint: 'main', answers: ['The main difference is the price.', 'The main difference is price.', 'The biggest difference is the price.', 'The big difference is the price.', 'The biggest difference is price.'], why: 'The main **difference** is…' },
          { q: 'Mình chọn cái to, vì nó tốt hơn.', hint: 'go with, because', answers: ["I'll go with the big one, because it's better.", "I'm going with the big one, because it's better.", "I'll take the big one, because it's better.", "I'll choose the big one, because it's better.", "I'll pick the big one, because it's better.", "I choose the big one, because it's better.", "I'm going to go with the big one, because it's better.", "I'll go with the bigger one, because it's better."], why: 'good → **better**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~more cheaper~~, ~~more better~~ → **cheaper, better.** Một dấu hiệu "hơn" là đủ.',
          '~~This one is cheap than that one.~~ → **cheaper than.** Tiếng Việt chỉ thêm "hơn", tiếng Anh phải đổi cả tính từ.',
          '~~It\'s cheaper then that one.~~ → viết **than**. then = rồi, sau đó.',
          '~~My phone is not as better as yours.~~ → **not as good as yours.**',
          'So sánh **người với người** (gầy hơn, già hơn, giỏi hơn) rất dễ chạm tự ái. Lúc mới học, cứ so đồ vật và việc của chính mình.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd12-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & chọn một trong hai',
    goal: 'Đáp ngay 5 câu hỏi "cái nào hơn", rồi so hai món đồ trong 45 tới 60 giây và chốt một món.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chưa biết chọn gì thì mua thời gian bằng **"It depends."** rồi nói tuỳ vào đâu.', 'So **hai hoặc ba điểm** là đủ. Kể hết mọi điểm thì người nghe quên.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp: **chọn + một lý do**.' },
      {
        t: 'listen',
        id: 'bcd12-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Mỗi câu đáp trong khoảng năm giây.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'Which is faster in your town, the bus or a motorbike?', vi: 'Ở chỗ bạn cái nào nhanh hơn, xe buýt hay xe máy?' },
          { who: '2', voice: 'us-nam', text: 'Which do you like better, calling or texting?', vi: 'Bạn thích cái nào hơn, gọi hay nhắn tin?' },
          { who: '3', voice: 'uk-nam', text: 'Is this year better than last year for you?', vi: 'Với bạn năm nay có tốt hơn năm ngoái không?' },
          { who: '4', voice: 'us-nam', text: 'What is the best app on your phone?', vi: 'Ứng dụng tốt nhất trên điện thoại của bạn là gì?' },
          { who: '5', voice: 'uk-nu', text: 'I can buy a new phone or fix my old one. What do you think?', vi: 'Mình có thể mua điện thoại mới hoặc sửa cái cũ. Bạn nghĩ sao?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd12-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['A motorbike. The bus stops a lot.', 'A motorbike. I bought it on Friday.', 'Yes, the town is very fast.'], correct: 0, why: 'Chọn một, rồi nói **vì sao**.' },
          { q: 'Câu hỏi số 2', options: ['I texted you this morning.', 'Yes, I like them a lot.', "Texting. It's quicker."], correct: 2, why: 'Hỏi thích cái nào **hơn**, nên phải chọn một.' },
          { q: 'Câu hỏi số 3', options: ['Last year was in summer.', "Yes. I'm busier, but happier.", 'Yes, this year is after last year.'], correct: 1, why: '**busier, happier**: bận hơn, vui hơn.' },
          { q: 'Câu hỏi số 4', options: ['My phone is better than yours.', 'I like phones and apps.', 'The map. I use it every day.'], correct: 2, why: 'the best → nêu **một** thứ và lý do.' },
          { q: 'Câu hỏi số 5', options: ['It depends. How old is it?', 'It depends. I am twenty.', 'I think you are a phone.'], correct: 0, why: '**It depends** + hỏi thêm một điều. Người bản ngữ rất hay đáp kiểu này.' },
        ],
      },
      { t: 'h', text: '2. So hai món, 45 tới 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm chặng',
        steps: [
          { label: 'Hai món gì', sub: 'I have two … here.' },
          { label: 'Khác nhau chính', sub: 'The main difference is …' },
          { label: 'Món A hơn ở', sub: 'This one is … than …' },
          { label: 'Món B hơn ở', sub: 'But that one is …' },
          { label: 'Chốt cho ai', sub: "If you …, go with … I'll go with …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy thử nói trước máy quay',
        lines: [
          { who: 'Vy', role: 'a', text: "Hi everyone! I have two mics here, a big one and a small one. Let's compare them.", vi: 'Chào mọi người! Mình có hai cái micro đây, một to một nhỏ. Mình so thử nhé.' },
          { who: 'Vy', role: 'a', text: 'The main difference is the sound. The big one sounds better, but only in a quiet room.', vi: 'Khác nhau chính là âm thanh. Cái to nghe hay hơn, nhưng chỉ trong phòng yên tĩnh.' },
          { who: 'Vy', role: 'a', text: "The small one is cheaper, and it's easier to use. It's not as strong as the big one, so be careful.", vi: 'Cái nhỏ rẻ hơn và dễ dùng hơn. Nó không bền bằng cái to, nên nhớ cẩn thận.' },
          { who: 'Vy', role: 'a', text: "If you film at your desk, go with the big one. I usually film outside, so I'll go with the small one.", vi: 'Nếu bạn quay ở bàn thì chọn cái to. Mình hay quay ngoài trời nên mình chọn cái nhỏ.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd12-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Compare two things you have, for example two phones, two bags or two apps. Which one is better for you, and why?',
          'Which is better for you, working at home or working in an office?',
          'Compare your life now and your life five years ago.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: bảo máy sửa cho "hơn"' },
      { t: 'p', text: 'Khi nhờ trợ lý AI viết hay sửa bài, bạn sẽ cần từ so sánh rất thường xuyên.' },
      {
        t: 'examples',
        items: [
          { en: 'Make it shorter.', vi: 'Làm cho nó ngắn hơn.' },
          { en: 'Use simpler words.', vi: 'Dùng từ đơn giản hơn.' },
          { en: 'Give me a better title.', vi: 'Cho mình một cái tên hay hơn.' },
          { en: 'Compare these two files. What is the main difference?', vi: 'So hai tệp này. Khác nhau chính là gì?' },
          { en: "The first one was better. Let's go back to it.", vi: 'Bản đầu tốt hơn. Quay lại bản đó đi.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd12-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 12',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 7 tới Ngày 11.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd12-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Máy A 5 triệu, máy B 9 triệu:', options: ['A is more cheap than B.', 'A is more cheaper than B.', 'A is cheaper than B.'], correct: 2, why: 'cheap → **cheaper than**.' },
          { q: 'Bài này khó hơn bài trước:', options: ['This lesson is more difficult than the last one.', 'This lesson is more difficulter than the last one.', 'This lesson is difficult than the last one.'], correct: 0, why: 'Từ dài: **more** difficult.' },
          { q: '"My room isn\'t as big as yours." Phòng ai to hơn?', options: ['Phòng của mình', 'Phòng của bạn', 'Hai phòng bằng nhau'], correct: 1, why: 'Phòng mình **không to bằng** phòng bạn.' },
          { q: 'Bạn thấy lời người kia có lý:', options: ['Good point.', 'Good dot.', 'Good place.'], correct: 0, why: '**Good point** = có lý đấy.' },
          { q: '(Ôn Ngày 11) Cái áo rộng quá, hỏi cái nhỏ hơn:', options: ['Do you have a small than?', 'Do you have a smaller one?', 'Do you have smaller a one?'], correct: 1, why: 'a smaller **one**' },
          { q: '(Ôn Ngày 7) Chốt giờ với đồng nghiệp:', options: ["Let's saying two thirty on Monday.", "Let's say on Monday in two thirty.", "Let's say two thirty on Monday."], correct: 2, why: "**Let's say** + giờ + **on** + thứ." },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd12-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'The train is faster ___ the bus.', hint: 'hơn … so với', answers: ['than'], why: 'faster **than**' },
          { q: 'My new laptop is ___ than my old one.', hint: 'good', answers: ['better', 'a lot better', 'much better', 'a little better'], why: 'good → **better**' },
          { q: 'Coffee here is not ___ expensive as in London.', hint: 'không … bằng', answers: ['as', 'so'], why: 'not **as** … as. Sau not, so … as cũng đúng.' },
          { q: 'Phone or laptop? It ___ on the job.', hint: 'còn tuỳ', answers: ['depends', 'all depends', 'really depends'], why: 'It **depends** on…' },
          { q: "(Ôn Ngày 11) It's ___ heavy. I can't carry it.", hint: 'quá', answers: ['too', 'very', 'so', 'really'], why: '**too** heavy: nặng quá mức. very, so cũng hiểu được.' },
          { q: '(Ôn Ngày 8) Can you give me a ___? This box is heavy.', hint: 'giúp một tay', answers: ['hand'], why: 'give me a **hand**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd12-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Cái nào tốt hơn?', hint: 'which', answers: ['Which one is better?', 'Which is better?', "Which one's better?"] },
          { q: 'Làm cho nó ngắn hơn. (lệnh cho máy)', hint: 'make, short', answers: ['Make it shorter.', 'Make this shorter.', 'Make that shorter.'] },
          { q: 'Còn tuỳ vào giá.', hint: 'depend', answers: ['It depends on the price.', 'That depends on the price.', 'It all depends on the price.', 'It depends on the cost.'] },
          { q: 'Tiếng Anh của mình giờ tốt hơn nhiều.', hint: 'a lot', answers: ['My English is a lot better now.', 'My English is much better now.', 'Now my English is a lot better.', 'Now my English is much better.', 'My English is now a lot better.', 'My English is now much better.', 'My English is far better now.', 'My English is way better now.', 'My English is so much better now.'] },
          { q: '(Ôn Ngày 9) Nó ở bên kia đường.', hint: 'other side', answers: ["It's on the other side of the street.", "It's on the other side of the road.", "It's across the street.", "It's across the road.", "It's over the road."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd12-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Nặng hơn', spell: 'My bag is heavier than yours.', answer: 'My bag is heavier than yours.' },
          { label: 'Không bằng', spell: "It's not as good as the old one.", answer: "It's not as good as the old one.", alt: ['It is not as good as the old one.'] },
          { label: 'Khác nhau', spell: 'The main difference is the price.', answer: 'The main difference is the price.' },
          { label: 'Chọn', spell: "I'll go with the blue one.", answer: "I'll go with the blue one.", alt: ['I will go with the blue one.'] },
        ],
      },
      {
        t: 'note',
        title: 'Hết phần đã có',
        items: [
          'Bạn vừa đi hết 12 ngày đã soạn. **Ngày 13 trở đi đang soạn.**',
          'Trong lúc chờ: mỗi ngày nói một đoạn 45 giây so hai món đồ bất kỳ. Muốn nghe câu dài hơn thì thử **Giao tiếp Ngày 1**; thấy quá sức thì quay lại bài nói của Ngày 10.',
        ],
      },
    ],
  },
];
