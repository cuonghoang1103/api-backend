/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 4: kể cuối tuần vừa rồi.
 * A0 Ngày 15–16 đã dạy was/were, V-ed và khoảng 20 động từ bất quy tắc; ngày này không dạy lại bảng, chỉ luyện XÂU thành chuyện và hỏi tiếp.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd4-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_4: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd4-nghe',
    kind: 'listening',
    title: 'Nghe: chuyến chợ nổi và cái micro',
    goal: 'Nghe một câu chuyện cuối tuần, nắm được đi đâu, với ai, chuyện gì trục trặc.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: bạn nghe hụt giờ hẹn. Hỏi lại **bằng một câu ngắn** ngay bây giờ. (Sorry, it starts when?)',
          'Bạn đã biết went, had, watched từ khoá Nền tảng. Hôm nay bạn xâu chúng thành **một câu chuyện 45–60 giây**: đi đâu, với ai, có gì đáng nhớ, thấy thế nào.',
          'Bạn cũng học cách **hỏi tiếp** để người kia kể thêm.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['sunrise', 'canoe', 'steaming-bowl', 'studio-microphone'],
        caption: 'Sáng thứ Hai, **Quân** ghé hiệu sách. **Vy** vừa có một cuối tuần vui nhưng hơi xui.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, nghe xem ai vui, ai ở nhà. **Lượt 2**: **1×**, tìm chuyện trục trặc. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd4-nghe-canh',
        title: 'How was your weekend?',
        note: 'Nghe xem Vy quên làm gì, và cuối tuần của Quân ra sao.',
        lines: [
          { who: 'Quân', voice: 'us-nam', text: 'Hey, Vy! How was your weekend?', vi: 'Ê Vy! Cuối tuần của bạn thế nào?' },
          { who: 'Vy', voice: 'us-nu', text: "It was great, but I'm so tired today!", vi: 'Vui lắm, nhưng hôm nay mình mệt quá!' },
          { who: 'Quân', voice: 'us-nam', text: 'Why? What did you do?', vi: 'Sao thế? Bạn làm gì?' },
          { who: 'Vy', voice: 'us-nu', text: 'On Sunday, I went to the floating market with my sister. We got up at four thirty!', vi: 'Chủ nhật mình đi chợ nổi với em gái. Bọn mình dậy lúc bốn rưỡi!' },
          { who: 'Quân', voice: 'us-nam', text: 'Wow, that\'s early. How did you get there?', vi: 'Chà, sớm thế. Bạn đi tới đó bằng gì?' },
          { who: 'Vy', voice: 'us-nu', text: 'By boat. We had noodles on the boat, and I made a video.', vi: 'Bằng thuyền. Bọn mình ăn mì trên thuyền, và mình quay một video.' },
          { who: 'Quân', voice: 'us-nam', text: 'Nice! How did it go?', vi: 'Hay thế! Quay có được không?' },
          { who: 'Vy', voice: 'us-nu', text: "The noodles were great. The video wasn't. I forgot to turn on the mic!", vi: 'Mì thì ngon. Video thì không. Mình quên bật micro!' },
          { who: 'Quân', voice: 'us-nam', text: 'Oh no! So there was no sound?', vi: 'Ôi không! Vậy là không có tiếng à?' },
          { who: 'Vy', voice: 'us-nu', text: 'No sound at all. How about you?', vi: 'Không có tí tiếng nào. Còn bạn?' },
          { who: 'Quân', voice: 'us-nam', text: "I didn't do much. It rained all day, so I stayed home and watched a movie.", vi: 'Mình không làm gì nhiều. Trời mưa cả ngày nên mình ở nhà xem phim.' },
          { who: 'Vy', voice: 'us-nu', text: 'That sounds nice, too. I needed that!', vi: 'Nghe cũng thích mà. Mình cũng cần thế!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd4-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vy đi chợ nổi với ai?', options: ['Với Quân', 'Với em gái', 'Với Nora', 'Đi một mình'], correct: 1, why: '"I went to the floating market **with my sister**."' },
          { q: 'Họ dậy lúc mấy giờ?', options: ['Bốn giờ', 'Năm giờ rưỡi', 'Mười bốn giờ', 'Bốn giờ rưỡi'], correct: 3, why: '"We got up at **four thirty**!"' },
          { q: 'Video của Vy bị sao?', options: ['Không có tiếng', 'Hình bị mờ', 'Bị xoá mất rồi', 'Quay quá ngắn'], correct: 0, why: '"I forgot to turn on the mic!" **mic** là cách nói ngắn của microphone.' },
          { q: 'Vì sao Quân ở nhà?', options: ['Vì anh ốm', 'Vì phải sửa máy', 'Vì trời mưa', 'Vì hết tiền'], correct: 2, why: '"**It rained all day, so** I stayed home."' },
          { q: 'Câu cuối, Vy có ý gì?', options: ['Vy cũng muốn nghỉ ngơi như thế', 'Vy cũng muốn mua phim đó', 'Vy thấy Quân lười', 'Vy muốn Quân đi cùng'], correct: 0, why: '"I needed that!" = mình cũng cần được như thế. Vy đang mệt.' },
        ],
      },
      { t: 'h', text: '2. Chỗ tai hay nghe hụt' },
      {
        t: 'table',
        head: ['Trên giấy', 'Khi nói', 'Vì sao'],
        rows: [
          ['What **did you** do?', '/ˌwʌt dɪdʒə ˈduː/', 'Nói nhanh, /d/ và /j/ hay nhập lại thành /dʒ/.'],
          ['**went to** the market', '/ˌwent tə/', 'Hai âm /t/ gặp nhau, thường chỉ nghe một.'],
          ['I **stayed home**', '/ˌsteɪd ˈhoʊm/', 'Âm /d/ của -ed rất ngắn. Nghe không ra thì dựa vào "on Sunday", "last week".'],
          ["The video **wasn't**", '/ˈwʌznt/', 'Nhấn vào từ phủ định. Âm /t/ cuối gần như mất, nên nghe kỹ âm /n/.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd4-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Hỏi đã làm gì', spell: 'What did you do on Sunday?', answer: 'What did you do on Sunday?' },
          { label: 'Đi với ai', spell: 'I went there with my sister.', answer: 'I went there with my sister.' },
          { label: 'Chuyện xui', spell: 'I forgot to turn on the mic.', answer: 'I forgot to turn on the mic.', alt: ['I forgot to turn on the mike.'] },
          { label: 'Ở nhà', spell: 'It rained all day, so I stayed home.', answer: 'It rained all day, so I stayed home.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd4-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: kể và hỏi tiếp',
    goal: 'Nói trôi 12 cụm câu kể chuyện đã qua, rồi thay vào chuyện cuối tuần của bạn.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Kể chuyện đã qua thì động từ ở **quá khứ từ đầu tới cuối**. Lỡ nói sai một chỗ thì cứ kể tiếp.', 'Mỗi cụm: nghe, nói đè theo, nói một mình. Ba lần.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'What did you do on Sunday?', pos: 'câu', ipa: '/ˌwʌt dɪdʒə ˈduː ɑːn ˌsʌndeɪ/', vi: 'Chủ nhật bạn làm gì?', ex: 'So, what did you do on Sunday?', exVi: 'Này, Chủ nhật bạn làm gì?' },
          { w: 'went to … with …', pos: 'mẫu', ipa: '/ˈwent tə … wɪð …/', vi: 'đã đi … với …', ex: 'I went to the floating market with my sister.', exVi: 'Mình đi chợ nổi với em gái.', more: 'go → **went**. Trừ vài từ: **went home**, **went there** (không có to).' },
          { w: 'How did you get there?', pos: 'câu', ipa: '/ˌhaʊ dɪdʒə ˈɡet ðer/', vi: 'Bạn đi tới đó bằng gì?', ex: 'Nice! How did you get there?', exVi: 'Hay thế! Bạn đi tới đó bằng gì?' },
          { w: 'How did it go?', pos: 'câu', ipa: '/ˌhaʊ dɪd ɪt ˈɡoʊ/', vi: 'Chuyện đó thế nào rồi?', ex: 'You had a test yesterday. How did it go?', exVi: 'Hôm qua bạn thi mà. Thế nào rồi?', more: 'Hỏi kết quả một việc: buổi thi, buổi quay, buổi phỏng vấn.' },
          { w: 'I forgot to …', pos: 'mẫu', ipa: '/aɪ fərˈɡɑːt tə/', vi: 'Mình quên …', ex: 'I forgot to turn on the mic.', exVi: 'Mình quên bật micro.', more: 'forgot **to** + động từ nguyên mẫu.' },
          { w: 'turn on the mic', pos: 'cụm', ipa: '/ˌtɝːn ɑːn ðə ˈmaɪk/', vi: 'bật micro', ex: 'Did you turn on the mic?', exVi: 'Bạn bật micro chưa?', more: 'Tắt là **turn off**. Dùng được với đèn, máy, quạt.' },
          { w: 'no sound at all', pos: 'cụm', ipa: '/ˌnoʊ ˈsaʊnd ət ˌɔːl/', vi: 'không có tí tiếng nào', ex: 'There was no sound at all.', exVi: 'Không có tí tiếng nào.', more: '**at all** nhấn mạnh ý "không". Thường đi với câu phủ định hoặc câu hỏi.' },
          { w: "I didn't do much.", pos: 'câu', ipa: '/aɪ ˌdɪdnt duː ˈmʌtʃ/', vi: 'Mình không làm gì nhiều.', ex: "I didn't do much this weekend.", exVi: 'Cuối tuần này mình không làm gì nhiều.', more: 'Đáp án thật thà và rất tự nhiên khi cuối tuần chẳng có gì.' },
          { w: 'It rained all day.', pos: 'câu', ipa: '/ɪt ˌreɪnd ˌɔːl ˈdeɪ/', vi: 'Trời mưa cả ngày.', ex: 'It rained all day on Saturday.', exVi: 'Thứ Bảy trời mưa cả ngày.' },
          { w: 'stay home', pos: 'cụm', ipa: '/ˌsteɪ ˈhoʊm/', vi: 'ở nhà', ex: 'I stayed home and watched a movie.', exVi: 'Mình ở nhà xem phim.', more: 'Người Anh hay nói **stay at home**. Phim: Mỹ **movie**, Anh **film**.' },
          { w: 'That sounds nice.', pos: 'câu', ipa: '/ˌðæt ˌsaʊndz ˈnaɪs/', vi: 'Nghe thích đấy.', ex: 'A day by the sea? That sounds nice.', exVi: 'Một ngày ở biển à? Nghe thích đấy.', more: 'Lời đáp khi người ta kể chuyện. Đổi nice thành **fun**, **hard**, **scary** tuỳ chuyện.' },
          { w: 'Last time, I showed you …', pos: 'mẫu', ipa: '/ˌlæst ˈtaɪm aɪ ˈʃoʊd ju/', vi: 'Lần trước, mình đã cho các bạn xem…', ex: 'Last time, I showed you a small noodle shop.', exVi: 'Lần trước, mình đã cho các bạn xem một quán mì nhỏ.', more: 'Câu nối video trước với video này.' },
        ],
      },
      { t: 'h', text: '2. Dựng câu dài từ từng cụm' },
      {
        t: 'examples',
        items: [
          { en: 'I went to the market.', vi: 'Mình đi chợ.' },
          { en: 'I went to the market with my sister.', vi: 'Mình đi chợ với em gái.' },
          { en: 'On Sunday, I went to the market with my sister.', vi: 'Chủ nhật, mình đi chợ với em gái.' },
          { en: 'I stayed home.', vi: 'Mình ở nhà.' },
          { en: 'I stayed home and watched a movie.', vi: 'Mình ở nhà xem phim.' },
          { en: 'It rained all day, so I stayed home and watched a movie.', vi: 'Trời mưa cả ngày nên mình ở nhà xem phim.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd4-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: âm cuối **-ed**. Nuốt mất /t/ hoặc /d/ thì người nghe tưởng bạn kể chuyện hiện tại.',
        items: [
          { text: 'It rained all day.', ipa: 'ɪt reɪnd ɔːl deɪ', vi: 'rained‿all: nối /d/ sang all' },
          { text: 'I stayed home.', ipa: 'aɪ steɪd hoʊm', vi: 'stayed một âm tiết, kết thúc bằng /d/' },
          { text: 'I watched a movie.', ipa: 'aɪ wɑːtʃt ə muːvi', vi: 'watched kết thúc bằng /tʃt/, không đọc "guốt-chịt"' },
          { text: 'I needed a break.', ipa: 'aɪ niːdɪd ə breɪk', vi: 'needed hai âm tiết vì gốc kết thúc bằng /d/' },
          { text: 'What did you do on Sunday?', ipa: 'wʌt dɪd jə duː ɑːn sʌndeɪ', vi: 'did you nói nhanh nghe như /dɪdʒə/' },
          { text: 'I forgot to turn on the mic.', ipa: 'aɪ fərɡɑːt tə tɝːn ɑːn ðə maɪk', vi: 'turn‿on nối liền; mic đọc /maɪk/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'On + thứ, I went to + nơi + with + người.',
            vi: 'Câu mở chuyện. Một câu đủ ba ý: khi nào, ở đâu, với ai.',
            examples: [
              { en: 'On Saturday, I went to the beach with my friends.', vi: 'Thứ Bảy, mình đi biển với bạn.' },
              { en: 'On Friday night, I went to a party with my sister.', vi: 'Tối thứ Sáu, mình đi tiệc với em gái.' },
              { en: 'Last weekend, I went home.', vi: 'Cuối tuần trước mình về quê.' },
            ],
          },
          {
            formula: 'I forgot to + động từ, so + kết quả.',
            vi: 'Chuyện xui thường làm câu chuyện đáng nghe hơn.',
            examples: [
              { en: 'I forgot to charge my phone, so I had no photos.', vi: 'Mình quên sạc điện thoại nên không có ảnh.' },
              { en: 'She forgot to set an alarm, so she was late.', vi: 'Cô ấy quên đặt báo thức nên bị muộn.' },
              { en: 'We forgot to bring water, so we bought some there.', vi: 'Bọn mình quên mang nước nên mua ở đó.' },
            ],
          },
          {
            formula: 'A was great, but B wasn\'t.',
            vi: 'Khen một thứ, chê nhẹ một thứ. Danh từ số nhiều thì dùng were / weren\'t.',
            examples: [
              { en: "The food was great, but the weather wasn't.", vi: 'Đồ ăn ngon, nhưng thời tiết thì không.' },
              { en: "The beach was nice, but the hotel wasn't.", vi: 'Bãi biển đẹp, nhưng khách sạn thì không.' },
              { en: "The rooms were clean, but the beds weren't very good.", vi: 'Phòng sạch, nhưng giường không tốt lắm.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd4-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'On Sunday, I went to … with … · I forgot to … · … was great, but … wasn\'t.',
        items: [
          { q: 'Thứ Bảy, mình đi biển với bạn mình.', hint: 'beach, friends', answers: ['On Saturday, I went to the beach with my friends.', 'I went to the beach with my friends on Saturday.', 'On Saturday, I went to the beach with my friend.', 'I went to the beach with my friend on Saturday.', 'On Saturday, I went to the beach with friends.', 'On Saturday, I went to the beach with a friend.', 'I went to the beach with friends on Saturday.', 'I went to the beach with a friend on Saturday.'], why: 'go → **went**; biển nơi đi chơi là **the beach**.' },
          { q: 'Mình quên sạc điện thoại.', hint: 'charge', answers: ['I forgot to charge my phone.', 'I forgot to charge the phone.', 'I forgot to charge my mobile.'], why: 'forgot **to** + charge.' },
          { q: 'Trời mưa nên mình ở nhà.', hint: 'rain, so, stay', answers: ['It rained, so I stayed home.', 'It rained, so I stayed at home.', 'It was raining, so I stayed home.', 'It was raining, so I stayed at home.', 'It was rainy, so I stayed home.', 'It was rainy, so I stayed at home.', 'I stayed home because it rained.', 'I stayed at home because it rained.', 'I stayed home because it was raining.', 'I stayed at home because it was raining.'], why: 'Thời tiết dùng chủ ngữ **It**.' },
          { q: 'Bạn đi tới đó bằng gì?', hint: 'quá khứ, get there', answers: ['How did you get there?', 'How did you go there?', 'How did you travel there?'], why: 'get there = tới nơi đó.' },
          { q: 'Đồ ăn rất ngon, nhưng thời tiết thì không.', hint: 'great', answers: ["The food was great, but the weather wasn't.", "The food was very good, but the weather wasn't.", "The food was really good, but the weather wasn't.", "The food was delicious, but the weather wasn't good.", "The food was great, but the weather wasn't good.", "The food was great, but the weather wasn't great.", "The food was very good, but the weather wasn't good.", 'The food was great, but the weather was bad.'], why: "Vế sau chỉ cần **wasn't**, không phải nhắc lại great." },
          { q: 'Mình không làm gì nhiều.', hint: 'didn\'t', answers: ["I didn't do much.", "I didn't do a lot.", "I didn't do very much.", "I didn't do a lot of things.", "I didn't do many things."], why: "didn't + **do** (động từ chính, nghĩa là làm)." },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Yesterday I go to the market.~~ → **Yesterday, I went to the market.** Có yesterday rồi vẫn phải đổi động từ.',
          '~~I didn\'t went.~~ → **I didn\'t go.** Quá khứ nằm ở **did** rồi.',
          '~~I went to home.~~ → **I went home.**',
          '~~I went to the beach with my friend, we ate fish.~~ → **…with my friends, and we ate fish.** Hai câu cần **and** hoặc dấu chấm.',
          '~~I forgot turn on the mic.~~ → **I forgot to turn on the mic.**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd4-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & kể cuối tuần trong 1 phút',
    goal: 'Đáp ngay 5 câu hỏi về chuyện đã qua, rồi kể một câu chuyện thật 45–60 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Câu hỏi có **did** thì đáp bằng động từ quá khứ.', 'Quên từ thì nói cách khác: không nhớ "chợ nổi" thì nói **a market on the river**.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, bấm dừng, đáp to, rồi phát lại để nghe câu sau.' },
      {
        t: 'listen',
        id: 'bcd4-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Đáp bằng chuyện thật. Mỗi câu hai ý.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Did you go out last night?', vi: 'Tối qua bạn có ra ngoài không?' },
          { who: '2', voice: 'uk-nu', text: 'What did you have for lunch yesterday?', vi: 'Trưa qua bạn ăn gì?' },
          { who: '3', voice: 'us-nam', text: 'Who did you see last weekend?', vi: 'Cuối tuần trước bạn gặp ai?' },
          { who: '4', voice: 'uk-nu', text: 'Was the weather good on Sunday?', vi: 'Chủ nhật thời tiết có đẹp không?' },
          { who: '5', voice: 'us-nam', text: 'What was the best part of your week?', vi: 'Trong tuần, lúc nào vui nhất?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd4-dap-nao',
        title: 'Lời đáp nào hợp với câu hỏi vừa nghe? (5 câu)',
        items: [
          { q: 'Câu hỏi số 1', options: ['No, I was too tired.', 'No, I go out late.', "No, I'm not going."], correct: 0, why: 'Hỏi **last night** thì đáp quá khứ. "too tired" = mệt quá.' },
          { q: 'Câu hỏi số 2', options: ['At twelve thirty.', 'With my friends.', 'Rice and some fish.'], correct: 2, why: '"What did you have for lunch?" hỏi **ăn gì**, không hỏi giờ hay ăn với ai.' },
          { q: 'Câu hỏi số 3', options: ['A really good movie.', 'My cousins from Hue.', 'Every weekend.'], correct: 1, why: '"**Who**" hỏi người. cousins = anh chị em họ.' },
          { q: 'Câu hỏi số 4', options: ['Not really. It rained a lot.', 'Not really. I like the sun.', 'Not really. It is on Sunday.'], correct: 0, why: 'Hỏi **was** thì đáp chuyện hôm đó: It rained a lot.' },
          { q: 'Câu hỏi số 5', options: ['It was seven days long.', 'I do it every week.', 'Dinner with my family.'], correct: 2, why: '"the best part" = phần thích nhất. Đáp gọn bằng một danh từ cũng được.' },
        ],
      },
      { t: 'h', text: '2. Kể chuyện 45–60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn chặng của một câu chuyện',
        steps: [
          { label: 'Khi nào, ở đâu, với ai', sub: 'On Sunday, I went to … with …' },
          { label: 'Đã làm gì (2–3 việc)', sub: 'We had … Then we …' },
          { label: 'Có gì đáng nhớ', sub: 'But I forgot to …' },
          { label: 'Cảm thấy thế nào', sub: 'I was tired, but happy.' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy kể',
        lines: [
          { who: 'Vy', role: 'a', text: 'On Sunday, I went to the floating market with my sister.', vi: 'Chủ nhật, mình đi chợ nổi với em gái.' },
          { who: 'Vy', role: 'a', text: 'We got up at four thirty and went there by boat.', vi: 'Bọn mình dậy lúc bốn rưỡi và đi tới đó bằng thuyền.' },
          { who: 'Vy', role: 'a', text: 'We had noodles on the boat. Then I made a video.', vi: 'Bọn mình ăn mì trên thuyền. Rồi mình quay một video.' },
          { who: 'Vy', role: 'a', text: 'But I forgot to turn on the mic, so there was no sound!', vi: 'Nhưng mình quên bật micro nên chẳng có tiếng!' },
          { who: 'Vy', role: 'a', text: 'I was a bit sad, but it was a great day.', vi: 'Mình hơi buồn, nhưng hôm đó vẫn rất vui.' },
        ],
      },
      { t: 'p', text: 'Ghi bốn từ khoá cho chuyện của bạn, rồi nói. Cuối tuần chẳng có gì thì kể đúng như vậy: **"I didn\'t do much. I stayed home and…"**' },
      {
        t: 'speak',
        id: 'bcd4-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'What did you do last weekend? Tell me the story.',
          'Did you forget something important last week? What happened?',
          'Tell me about a trip you took. Where did you go, and who did you go with?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nối video trước với video này' },
      {
        t: 'examples',
        items: [
          { en: 'Last time, I showed you a small noodle shop.', vi: 'Lần trước, mình đã cho các bạn xem một quán mì nhỏ.' },
          { en: "Today, I'm at the floating market.", vi: 'Hôm nay, mình đang ở chợ nổi.' },
          { en: 'And yes, I turned on the mic this time!', vi: 'Và vâng, lần này mình bật micro rồi!' },
        ],
      },
      { t: 'p', text: 'Hai lệnh cho máy trước khi quay: **"Turn on the mic."** và **"Start recording."**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd4-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 4',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1 tới Ngày 3.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd4-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hỏi bạn đã làm gì hôm Chủ nhật:', options: ['What do you did on Sunday?', 'What did you did on Sunday?', 'What did you do on Sunday?'], correct: 2, why: '**did** để hỏi, **do** là động từ chính, giữ nguyên mẫu.' },
          { q: 'Bạn không ra ngoài:', options: ["I didn't go out.", "I didn't went out.", "I don't went out."], correct: 0, why: "**didn't** + nguyên mẫu." },
          { q: 'Bạn quên mang ô:', options: ['I forgot bring my umbrella.', 'I forgot to bring my umbrella.', 'I forgot to brought my umbrella.'], correct: 1, why: 'forgot **to** + bring.' },
          { q: '"You had a job interview yesterday. How did it go?" Người ta hỏi gì?', options: ['Buổi phỏng vấn thế nào', 'Bạn đi tới đó bằng gì', 'Bạn về lúc mấy giờ'], correct: 0, why: '**How did it go?** hỏi kết quả. Hỏi phương tiện là "How did you get there?".' },
          { q: '(Ôn Ngày 3) Bạn nghe hụt nơi gặp:', options: ['Sorry, we meet who?', 'Sorry, we meet when?', "Sorry, we're meeting where?"], correct: 2, why: 'Mất nơi thì hỏi **where**.' },
          { q: '(Ôn Ngày 2) Bạn mất một tiếng để nấu bữa tối:', options: ['I take one hour for cook dinner.', 'It takes me an hour to cook dinner.', 'It takes me an hour cook dinner.'], correct: 1, why: 'It takes me + thời gian + **to** + động từ.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd4-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Last Saturday, we ___ to the beach.', hint: 'go', answers: ['went'], why: 'go → **went**' },
          { q: "I ___ my phone. It's at home.", hint: 'quên', answers: ['forgot', "forgot to bring", 'left'], why: 'forget → **forgot**. "left my phone at home" cũng hay gặp.' },
          { q: 'It rained all day, ___ we stayed home.', hint: 'nên', answers: ['so', 'and so'], why: 'so = nên' },
          { q: "The food was great, but the music ___.", hint: 'not', answers: ["wasn't", 'was not', "wasn't great", "wasn't good"], why: 'music đếm như một thứ, nên **wasn\'t**.' },
          { q: '(Ôn Ngày 3) Did you ___ thirteen or thirty?', hint: 'nói', answers: ['say', 'mean'], why: 'Did you + nguyên mẫu.' },
          { q: '(Ôn Ngày 1) I started this job a year ___.', hint: 'cách đây', answers: ['ago'], why: 'a year **ago**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd4-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Cuối tuần trước, mình ở nhà.', hint: 'last weekend', answers: ['Last weekend, I stayed home.', 'Last weekend, I stayed at home.', 'I stayed home last weekend.', 'I stayed at home last weekend.', 'Last weekend, I was at home.', 'I was at home last weekend.', 'Last weekend, I was home.', 'I was home last weekend.'] },
          { q: 'Mình quên bật micro.', hint: 'turn on', answers: ['I forgot to turn on the mic.', 'I forgot to turn the mic on.', 'I forgot to turn on the microphone.', 'I forgot to turn the microphone on.', 'I forgot to turn on my mic.', 'I forgot to turn my mic on.', 'I forgot to switch on the mic.'] },
          { q: 'Nghe thích đấy!', hint: 'sound', answers: ['That sounds nice!', 'That sounds great!', 'That sounds good!', 'That sounds fun!', 'Sounds nice!', 'Sounds great!', 'Sounds good!', 'Sounds fun!', 'It sounds nice!', 'It sounds great!', 'It sounds fun!', 'That sounds lovely!'] },
          { q: 'Lần trước, mình đã cho các bạn xem chợ.', hint: 'show, market', answers: ['Last time, I showed you the market.', 'Last time, I showed you a market.', 'I showed you the market last time.', 'I showed you a market last time.'] },
          { q: '(Ôn Ngày 3) Vậy là thứ Hai lúc mười giờ.', hint: "so that's", answers: ["So that's Monday at ten.", "So that's Monday at 10.", "So that's Monday at ten o'clock.", "So it's Monday at ten.", "So it's Monday at 10.", "So that's ten o'clock on Monday.", "So that's ten on Monday."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd4-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đi biển', spell: 'We went to the beach on Saturday.', answer: 'We went to the beach on Saturday.' },
          { label: 'Không nhiều', spell: "I didn't do much last night.", answer: "I didn't do much last night.", alt: ['I did not do much last night.'] },
          { label: 'Xem phim', spell: 'We watched a movie at home.', answer: 'We watched a movie at home.' },
          { label: 'Hỏi cách đi', spell: 'How did you get there?', answer: 'How did you get there?' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 5 là ngày **ôn và nói 1 phút**: bạn là ai, ngày thường của bạn, cuối tuần vừa rồi. Tối nay nghe lại bốn đoạn hội thoại, mỗi đoạn một lượt ở 1×.'] },
    ],
  },
];
