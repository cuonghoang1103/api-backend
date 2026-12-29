/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 4: tả nơi chốn trước máy quay, và kiểm tra chặng 1 (Ngày 1–4).
 * Bắc cầu Ngày 9 chỉ đường, Giao tiếp Ngày 8 xem nhà; ngày này dẫn người xem đi một vòng bằng mắt, tai và mũi.
 * Khuôn: listening · conversation · speaking · review. Mọi id bắt đầu `vld4-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_4: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld4-nghe',
    kind: 'listening',
    title: 'Nghe: góc làm việc của Trinh',
    goal: 'Nghe một người dẫn đi xem phòng và hình dung được cái gì ở đâu, chỗ đó cho cảm giác gì.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: quay một đoạn 15 giây kiểu Ngày 3: mấy giờ, bạn đang làm gì, đã xong gì.',
          'Hôm nay bạn dẫn người xem **đi một vòng** nơi quen của bạn trong 60 giây.',
          'Tả hay không cần nhiều tính từ. Cần **một thứ nhìn thấy, một thứ nghe hoặc ngửi thấy, một câu chuyện nhỏ**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['potted-plant', 'window', 'desktop-computer', 'sunset'],
        caption: '**Trinh** gọi video cho **Oscar**, đầu bếp ở Cardiff đang học làm web. Anh muốn xem nơi cô quay video.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, **vẽ nhanh** căn phòng ra giấy. **Lượt 2**: **1×**, thêm vào hình những gì còn thiếu. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld4-nghe-canh',
        title: 'Welcome to my office',
        note: 'Trinh thích điều gì nhất ở căn phòng?',
        lines: [
          { who: 'Oscar', voice: 'uk-nam', text: 'So this is where you make your videos?', vi: 'Vậy đây là nơi bạn làm video à?' },
          { who: 'Trinh', voice: 'us-nu', text: "This is it! It's actually a corner of my bedroom.", vi: 'Đúng rồi! Thật ra nó là một góc phòng ngủ của mình.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'It looks really cozy.', vi: 'Trông ấm cúng ghê.' },
          { who: 'Trinh', voice: 'us-nu', text: "Thanks! It used to be a mess. Here's my desk, and right above it, there's a shelf full of plants.", vi: 'Cảm ơn! Trước nó bừa lắm. Đây là bàn của mình, và ngay phía trên là một cái kệ đầy cây.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'Are they all real?', vi: 'Cây thật hết à?' },
          { who: 'Trinh', voice: 'us-nu', text: "Most of them. This one is plastic, because I kept killing the real one.", vi: 'Phần lớn thôi. Cây này bằng nhựa, vì mình cứ làm chết cây thật hoài.' },
          { who: 'Trinh', voice: 'us-nu', text: "Over here, there's a window. You can't see the sea, but you can smell it.", vi: 'Đằng này có một cửa sổ. Không nhìn thấy biển, nhưng ngửi thấy được.' },
          { who: 'Oscar', voice: 'uk-nam', text: "What's that sound?", vi: 'Tiếng gì thế?' },
          { who: 'Trinh', voice: 'us-nu', text: "That's my neighbor. There's always someone singing around here.", vi: 'Hàng xóm của mình đấy. Quanh đây lúc nào cũng có người hát.' },
          { who: 'Trinh', voice: 'us-nu', text: 'What I love about this room is the light. Around five, everything turns gold.', vi: 'Điều mình yêu ở căn phòng này là ánh sáng. Khoảng năm giờ, mọi thứ chuyển sang màu vàng óng.' },
          { who: 'Oscar', voice: 'uk-nam', text: "Lucky you. I'm in a kitchen with no windows, and it smells like onions.", vi: 'Sướng nhỉ. Mình đang ở trong một căn bếp không cửa sổ, và nó có mùi hành.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld4-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Trinh làm video ở đâu?', options: ['Một studio thuê', 'Văn phòng công ty', 'Một góc phòng ngủ', 'Quán cà phê gần biển'], correct: 2, why: '"It\'s actually **a corner of my bedroom**."' },
          { q: 'Kệ cây nằm ở đâu?', options: ['Ngay phía trên bàn', 'Sát bên cạnh giường', 'Ở ngoài cửa sổ', 'Ở dưới gầm bàn'], correct: 0, why: '"**Right above it**, there\'s a shelf full of plants."' },
          { q: 'Vì sao có một cây nhựa?', options: ['Cây thật mua quá đắt', 'Cây thật bị chết hoài', 'Hàng xóm tặng', 'Để quay cho đẹp'], correct: 1, why: '"I **kept killing** the real one."' },
          { q: 'Từ cửa sổ phòng Trinh, bạn có thể:', options: ['nhìn thấy biển', 'nghe tiếng tàu', 'nhìn xuống cả thành phố', 'ngửi thấy mùi biển'], correct: 3, why: '"You can\'t see the sea, but you can **smell** it."' },
          { q: 'Chỗ Oscar đang đứng thế nào?', options: ['Không cửa sổ, có mùi hành', 'Rất sáng và rộng', 'Yên tĩnh, đầy cây', 'Ấm cúng như một phòng ngủ'], correct: 0, why: '"a kitchen with **no windows**, and it **smells like onions**"' },
        ],
      },
      { t: 'h', text: '2. Năm giác quan' },
      {
        t: 'table',
        head: ['Giác quan', '+ tính từ', '+ like + danh từ'],
        rows: [
          ['look (trông)', 'It looks cozy.', 'It looks like a small shop.'],
          ['sound (nghe)', 'It sounds busy.', 'It sounds like rain.'],
          ['smell (ngửi)', 'It smells good.', 'It smells like onions.'],
          ['feel (cảm giác)', 'It feels warm.', 'It feels like home.'],
        ],
        caption: 'Có tính từ thì **không thêm like**: It looks nice. Có danh từ thì **cần like**: It looks like a garden.',
      },
      {
        t: 'dictation',
        id: 'vld4-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Nơi làm việc', spell: 'This is where I make my videos.', answer: 'This is where I make my videos.' },
          { label: 'Trên bàn', spell: "Right above it, there's a shelf full of plants.", answer: "Right above it, there's a shelf full of plants.", alt: ['Right above it, there is a shelf full of plants.'] },
          { label: 'Trước kia', spell: 'It used to be a mess.', answer: 'It used to be a mess.' },
          { label: 'Mùi', spell: 'It smells like onions.', answer: 'It smells like onions.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld4-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: ở đâu, có gì, cảm giác gì',
    goal: 'Nói trôi 12 cụm câu dẫn người xem đi một vòng, dùng đúng where, there is … V-ing và like.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Vừa nói vừa **quay điện thoại chậm** theo hướng bạn chỉ. Nói trước, xoay máy sau.', 'Dừng ở mỗi thứ khoảng ba giây. Lia nhanh thì người xem không kịp nhìn.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'This is where I work.', pos: 'câu', ipa: '/ˌðɪs ɪz ˌwer aɪ ˈwɝːk/', vi: 'Đây là nơi mình làm việc.', ex: "This is where I work. It's small, but it's mine.", exVi: 'Đây là nơi mình làm việc. Nhỏ, nhưng là của mình.', more: 'Sau where là câu thường: where **I work**, không nói where do I work.' },
          { w: 'It looks really cozy.', pos: 'câu', ipa: '/ɪt ˌlʊks ˌrɪli ˈkoʊzi/', vi: 'Trông ấm cúng ghê.', ex: 'I love your room. It looks really cozy.', exVi: 'Mình thích phòng bạn. Trông ấm cúng ghê.', more: 'Anh viết cosy, Mỹ viết cozy, đọc như nhau.' },
          { w: 'It used to be a mess.', pos: 'câu', ipa: '/ɪt ˌjuːstə bi ə ˈmes/', vi: 'Trước nó bừa lắm.', ex: 'It used to be a mess, but I cleaned it for you.', exVi: 'Trước nó bừa lắm, nhưng mình dọn vì bạn đấy.' },
          { w: 'right above it', pos: 'cụm', ipa: '/ˌraɪt əˈbʌv ɪt/', vi: 'ngay phía trên nó', ex: "That's my desk, and right above it is a clock.", exVi: 'Kia là bàn của mình, và ngay phía trên là đồng hồ.', more: 'right = ngay. **right next to, right behind** cũng vậy.' },
          { w: 'a shelf full of plants', pos: 'cụm', ipa: '/ə ˌʃelf ˌfʊl əv ˈplænts/', vi: 'một cái kệ đầy cây', ex: "There's a shelf full of plants by the door.", exVi: 'Cạnh cửa có một cái kệ đầy cây.', more: 'full **of**, không nói full with.' },
          { w: "Over here, there's …", pos: 'mẫu', ipa: '/ˌoʊvər ˈhɪr ðerz/', vi: 'Đằng này có…', ex: "Over here, there's a coffee machine.", exVi: 'Đằng này có một cái máy pha cà phê.', more: 'Xa hơn: **over there**.' },
          { w: "There's always someone singing.", pos: 'câu', ipa: '/ðerz ˌɔːlweɪz ˌsʌmwʌn ˈsɪŋɪŋ/', vi: 'Lúc nào cũng có người hát.', ex: "In my street, there's always someone singing.", exVi: 'Ở phố mình, lúc nào cũng có người hát.', more: 'There is + ai / cái gì + V-ing: làm cảnh có chuyển động.' },
          { w: 'It smells like …', pos: 'mẫu', ipa: '/ɪt ˈsmelz laɪk/', vi: 'Nó có mùi…', ex: 'It smells like fresh bread in here.', exVi: 'Trong này có mùi bánh mì mới.' },
          { w: 'What I love about this place is …', pos: 'mẫu', ipa: '/ˌwʌt aɪ ˈlʌv əˌbaʊt ðɪs ˌpleɪs ɪz/', vi: 'Điều mình yêu ở nơi này là…', ex: 'What I love about this place is the people.', exVi: 'Điều mình yêu ở nơi này là con người.' },
          { w: 'It gets really busy.', pos: 'câu', ipa: '/ɪt ˌɡets ˌrɪli ˈbɪzi/', vi: 'Chỗ này lúc đó đông lắm.', ex: 'It gets really busy at lunchtime.', exVi: 'Giờ ăn trưa chỗ này đông lắm.', more: 'get + tính từ = trở nên. get dark, get cold, get noisy.' },
          { w: "It's bigger than it looks.", pos: 'câu', ipa: '/ɪts ˈbɪɡər ðən ɪt ˌlʊks/', vi: 'Nó to hơn vẻ ngoài.', ex: "Come in. It's bigger than it looks.", exVi: 'Vào đi. Nó to hơn vẻ ngoài đấy.' },
          { w: "Let's go inside.", pos: 'câu', ipa: '/lets ˌɡoʊ ɪnˈsaɪd/', vi: 'Mình vào trong nhé.', ex: "It's hot out here. Let's go inside.", exVi: 'Ngoài này nóng quá. Mình vào trong nhé.' },
        ],
      },
      { t: 'h', text: '2. Đi từ xa tới gần' },
      {
        t: 'examples',
        items: [
          { en: 'This is my favorite café.', vi: 'Đây là quán cà phê mình thích nhất.' },
          { en: "It's in a quiet street, right next to a school.", vi: 'Quán nằm trong một con phố yên tĩnh, ngay cạnh một trường học.' },
          { en: "Inside, it smells like coffee, and there's always someone reading.", vi: 'Bên trong thơm mùi cà phê, và lúc nào cũng có người đọc sách.' },
          { en: 'What I love about it is the old wooden table in the corner.', vi: 'Điều mình yêu là cái bàn gỗ cũ ở góc.' },
        ],
      },
      {
        t: 'phatam',
        id: 'vld4-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Trọng tâm: **there's, this, that** với /ð/, và phụ âm cuối dày trong **shelf, smells, plants**.",
        items: [
          { text: 'This is where I work.', ipa: 'ðɪs ɪz wer aɪ wɝːk', vi: 'this‿is nối liền; sức vào work' },
          { text: "There's a shelf full of books.", ipa: 'ðerz ə ʃelf fʊl əv bʊks', vi: 'shelf có /lf/; full ngắn, khác fool' },
          { text: 'It smells like fresh bread.', ipa: 'ɪt smelz laɪk freʃ bred', vi: 'smells có /lz/; fresh có /ʃ/ cuối' },
          { text: "There's always someone singing.", ipa: 'ðerz ɔːlweɪz sʌmwʌn sɪŋɪŋ', vi: 'singing: /ŋ/ hai lần, không thêm /g/' },
          { text: 'It gets busy at night.', ipa: 'ɪt ɡets bɪzi ət naɪt', vi: 'gets có /ts/; busy đọc /ˈbɪzi/' },
          { text: "Let's go inside.", ipa: 'lets ɡoʊ ɪnsaɪd', vi: 'inside nhấn âm sau' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'This is where + câu.',
            vi: 'Gắn nơi chốn với việc bạn làm ở đó.',
            examples: [
              { en: 'This is where I drink my coffee every morning.', vi: 'Đây là nơi sáng nào mình cũng uống cà phê.' },
              { en: 'This is where we had our first class.', vi: 'Đây là nơi bọn mình học buổi đầu tiên.' },
              { en: 'This is where my grandfather used to fish.', vi: 'Đây là chỗ ông mình ngày trước hay câu cá.' },
            ],
          },
          {
            formula: "There's + ai / cái gì + V-ing …",
            vi: 'Cho cảnh sống: có người, có vật đang làm gì.',
            examples: [
              { en: "There's a cat sleeping on my keyboard.", vi: 'Có con mèo đang ngủ trên bàn phím của mình.' },
              { en: 'There are some kids playing football outside.', vi: 'Có mấy đứa nhỏ đang đá bóng ngoài kia.' },
              { en: "There's a woman selling flowers at the corner.", vi: 'Có một cô bán hoa ở góc đường.' },
            ],
          },
          {
            formula: 'It looks / smells / sounds / feels (like) …',
            vi: 'Tính từ thì không like; danh từ thì có like.',
            examples: [
              { en: 'From the outside, it looks like a normal house.', vi: 'Nhìn từ ngoài, nó giống một ngôi nhà bình thường.' },
              { en: 'It feels quiet, even at noon.', vi: 'Cảm giác rất yên, kể cả lúc giữa trưa.' },
              { en: "That sounds like my neighbor's motorbike.", vi: 'Nghe như xe máy của hàng xóm mình.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld4-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'This is where … · There\'s … V-ing · smell / look / feel (like)',
        items: [
          { q: 'Đây là nơi mình quay video.', hint: 'where, make', answers: ['This is where I make my videos.', 'This is where I make videos.', 'This is where I film my videos.', 'This is where I film.', 'This is where I film videos.', 'This is where I record my videos.', 'This is where I record videos.', 'This is where I shoot my videos.', 'This is the place where I make my videos.', 'This is where I make my video.'], why: 'where **I make**, trật tự câu thường' },
          { q: 'Có một con chó đang ngủ dưới bàn.', hint: "there's, sleep", answers: ["There's a dog sleeping under the table.", "There's a dog sleeping under the desk.", 'A dog is sleeping under the table.', "There's a dog that is sleeping under the table."], why: "There's a dog **sleeping**" },
          { q: 'Trong này thơm mùi cà phê.', hint: 'smell, in here', answers: ['It smells like coffee in here.', 'It smells of coffee in here.', 'In here, it smells like coffee.', 'It smells like coffee.'], why: 'smells **like** + danh từ. smells of coffee cũng đúng.' },
          { q: 'Trông rất đẹp.', hint: 'look', answers: ['It looks beautiful.', 'It looks very beautiful.', 'It looks really beautiful.', 'It looks great.', 'It looks so beautiful.', 'It looks very nice.', 'It looks really nice.', 'It looks lovely.', 'It looks amazing.', 'It looks so nice.'], why: 'look + tính từ, **không có like**' },
          { q: 'Buổi tối chỗ này đông lắm.', hint: 'get, busy', answers: ['It gets really busy in the evening.', 'It gets very busy in the evening.', 'It gets really busy at night.', 'It gets very busy at night.', 'It gets so busy in the evening.', 'It gets really crowded in the evening.', 'It gets very crowded in the evening.', 'It gets busy in the evening.', 'This place gets really busy in the evening.', 'This place gets very busy in the evening.', 'It gets really busy in the evenings.'], why: 'get + **busy** = trở nên đông' },
          { q: 'Điều mình yêu ở nơi này là ánh sáng.', hint: 'what I love', answers: ['What I love about this place is the light.', 'What I love here is the light.', 'The thing I love about this place is the light.', 'What I like about this place is the light.', 'What I love most about this place is the light.'], why: 'love **about** this place' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~This is where do I work.~~ → **This is where I work.**',
          '~~It looks like beautiful.~~ → **It looks beautiful.**',
          '~~Full with books~~ → **full of books**',
          '~~There has a window.~~ → **There\'s a window.**',
          'Chuỗi "very nice, very beautiful, very good" không cho người xem hình ảnh nào. Đổi một tính từ thành **một chi tiết**: "It smells like rain."',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld4-tu-noi',
    kind: 'speaking',
    title: 'Trả lời khách tham quan & dẫn đi một vòng 60 giây',
    goal: 'Đáp ngay 5 câu của người đang xem, rồi quay một vòng nơi quen của bạn trong 60 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **video dẫn đi một vòng 60 giây**. Góc làm việc, quán quen, hay ban công đều được.', 'Trước khi quay, nhìn lại xem trong khung hình có lộ **địa chỉ, giấy tờ, màn hình riêng** không.'] },
      { t: 'h', text: '1. Năm câu của khách tham quan' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp và **thêm một chi tiết**.' },
      {
        t: 'listen',
        id: 'vld4-hoi-bat-ngo',
        title: 'Five visitors',
        note: 'Trả lời về nơi bạn đã chọn.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'So, where are we right now?', vi: 'Vậy bọn mình đang ở đâu đây?' },
          { who: '2', voice: 'us-nam', text: "What's that behind you?", vi: 'Cái gì phía sau bạn thế?' },
          { who: '3', voice: 'uk-nam', text: 'What does it smell like in there?', vi: 'Trong đó có mùi gì?' },
          { who: '4', voice: 'us-nu', text: 'Is it always this quiet?', vi: 'Lúc nào cũng yên thế này à?' },
          { who: '5', voice: 'uk-nu', text: 'What do you love about this place?', vi: 'Bạn yêu điều gì ở nơi này?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld4-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['We are right about that, I think.', 'This is where I have lunch.', 'I was at work this morning.'], correct: 1, why: 'Giới thiệu nơi bằng việc bạn làm ở đó: **This is where…**' },
          { q: 'Câu số 2', options: ["Oh, that's my old guitar.", "I'm standing behind the door.", 'Yes, it is behind me.'], correct: 0, why: 'Hỏi **cái gì**: gọi tên nó, thêm một chi tiết.' },
          { q: 'Câu số 3', options: ['It is a small room.', 'I like the smell, thanks.', 'Like wood and old books.'], correct: 2, why: '"What does it smell **like**?" đáp **Like …**' },
          { q: 'Câu số 4', options: ['No, it gets busy after five.', 'Yes, please be quiet.', 'Yes, it is quite a big place.'], correct: 0, why: 'quiet = yên. quite = khá. Hai từ hay nghe nhầm.' },
          { q: 'Câu số 5', options: ['Yes, I love it a lot.', 'The place is on the left, over there.', 'The people. Everyone says hello.'], correct: 2, why: 'Hỏi **điều gì**: nêu một thứ, thêm một ví dụ.' },
        ],
      },
      { t: 'h', text: '2. Một vòng, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm chặng đi',
        steps: [
          { label: 'Ngoài', sub: "This is … It's right next to …" },
          { label: 'Vào', sub: "Let's go inside. It's bigger than it looks." },
          { label: 'Hai góc', sub: "Over here, there's … Right above it, …" },
          { label: 'Âm thanh, mùi', sub: "It smells like … There's someone …ing." },
          { label: 'Vì sao yêu', sub: 'What I love about this place is …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Ivy dẫn đi xem quán của mình',
        lines: [
          { who: 'Ivy', role: 'c', text: "This is where I do my best thinking. It's a little café in Bristol, right next to the river.", vi: 'Đây là nơi mình nghĩ được nhiều nhất. Một quán cà phê nhỏ ở Bristol, ngay cạnh sông.' },
          { who: 'Ivy', role: 'c', text: "From the outside, it looks like somebody's house. Let's go inside. It's bigger than it looks.", vi: 'Nhìn từ ngoài, nó giống nhà của ai đó. Mình vào trong nhé. Nó to hơn vẻ ngoài.' },
          { who: 'Ivy', role: 'c', text: "Over here, there's a wall full of drawings. The customers made them. That bad one is mine.", vi: 'Đằng này có một bức tường đầy tranh vẽ. Khách vẽ đấy. Bức xấu kia là của mình.' },
          { who: 'Ivy', role: 'c', text: "It smells like toast, and there's always someone laughing at the big table.", vi: 'Quán có mùi bánh mì nướng, và ở cái bàn lớn lúc nào cũng có người cười.' },
          { who: 'Ivy', role: 'c', text: "What I love about this place is that nobody is in a hurry. It used to be a post office, and I think it still feels like one: slow and friendly.", vi: 'Điều mình yêu ở nơi này là chẳng ai vội. Ngày trước nó là bưu điện, và mình thấy nó vẫn giống bưu điện: chậm và thân thiện.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld4-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Show your viewers a place you know well. Start outside, go inside, and finish with what you love about it.',
          'Describe your desk without using the word nice. What can you see, hear and smell?',
          'Tell me about a place that has changed. What did it use to be like?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: chữ ghi dưới video' },
      {
        t: 'examples',
        items: [
          { en: 'My tiny office, one plastic plant, and a neighbor who sings.', vi: 'Văn phòng tí hon, một cây nhựa, và một người hàng xóm hay hát.' },
          { en: "Where do you work? Show me your desk in the comments.", vi: 'Bạn làm việc ở đâu? Khoe bàn của bạn ở phần bình luận nhé.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'vld4-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 1 (Ngày 1–4)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên thì học tiếp.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần quay không có điểm ở đây. Bạn tự kiểm: chặng này có đủ **bốn đoạn quay** chưa?',
        ],
      },
      {
        t: 'mcq',
        id: 'vld4-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 1) Mở video dạy sửa xe đạp:', options: ['Have you ever broken a bike chain?', 'Have you ever break a bike chain?', 'Did you ever broken a bike chain?'], correct: 0, why: 'break → broke → **broken**' },
          { q: '(Ngày 1) Lời hứa hợp cho video năm phút:', options: ["You'll know everything about cooking.", "You'll be able to cook one easy dish.", 'You will can cook everything.'], correct: 1, why: 'Hứa **một việc làm được**, đúng ngữ pháp.' },
          { q: '(Ngày 2) Anh ấy lái xe tải mười năm rồi và vẫn lái:', options: ['He drives a truck since ten years.', 'He drove a truck ten years ago.', "He's been driving a truck for ten years."], correct: 2, why: '**has been driving** … **for** ten years' },
          { q: '(Ngày 2) "I used to live in Hue." nghĩa là:', options: ['Mình đang quen dần với việc sống ở Huế', 'Trước mình sống ở Huế, giờ không', 'Mình sắp chuyển tới Huế'], correct: 1, why: '**used to** = trước đây, giờ không còn.' },
          { q: '(Ngày 2) Kênh cho người ghét nấu ăn:', options: ['for people who hate cooking', 'for people who hates cooking', 'for people hate cooking'], correct: 0, why: 'people **who hate**' },
          { q: '(Ngày 3) Bạn định học nhưng lại xem phim:', options: ['I was planning to study, but I ended up to watch a film.', 'I was planning study, but I ended up watched a film.', 'I was planning to study, but I ended up watching a film.'], correct: 2, why: 'ended up + **V-ing**' },
          { q: '(Ngày 3) Còn rất ít người ở văn phòng:', options: ["There's hardly anyone in the office.", "There's hard anyone in the office.", "There isn't hardly anyone in the office."], correct: 0, why: '**hardly anyone**, không thêm not' },
          { q: '(Ngày 4) Giới thiệu chỗ bạn hay đọc sách:', options: ['This is where do I read.', 'This is where I read.', 'This is the where I read.'], correct: 1, why: 'where + **I read**' },
          { q: '(Ngày 4) Căn phòng trông giống thư viện:', options: ['The room looks a library.', 'The room is look like a library.', 'The room looks like a library.'], correct: 2, why: 'looks **like** + danh từ' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld4-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: '(Ngày 1) Have you ever ___ why cats sleep so much?', hint: 'tự hỏi', answers: ['wondered', 'asked yourself'], why: 'ever + V3: **wondered**' },
          { q: '(Ngày 1) Subscribe ___ my channel.', hint: 'giới từ', answers: ['to'], why: 'subscribe **to**' },
          { q: "(Ngày 2) I've been making videos ___ last summer.", hint: 'từ', answers: ['since'], why: '**since** + mốc' },
          { q: '(Ngày 2) It ___ be ready next week. I just need two more days.', hint: 'chắc là', answers: ['should', 'will', 'might', 'could'], why: '**should** = dự đoán khá chắc. will chắc hơn, might và could kém chắc hơn.' },
          { q: '(Ngày 3) Two hours ___, we were still in the car.', hint: 'sau', answers: ['later'], why: 'two hours **later**' },
          { q: "(Ngày 3) I ___ got home. Let me take off my shoes.", hint: 'vừa', answers: ['just', 'have just', 'only just'], why: 'I **just** got home.' },
          { q: "(Ngày 4) There's a box full ___ old photos.", hint: 'giới từ', answers: ['of'], why: 'full **of**' },
          { q: "(Ngày 4) There's a man ___ the guitar outside.", hint: 'play', answers: ['playing'], why: "There's a man **playing**" },
          { q: '(Ngày 4) It ___ dark at five in winter.', hint: 'trở nên', answers: ['gets', 'is', 'becomes', 'goes'], why: '**gets** dark' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld4-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 1) Bạn sẽ làm được một bức ảnh đẹp hơn.', hint: 'able, take a photo', answers: ["You'll be able to take a better photo.", "You'll be able to take better photos.", "You'll be able to take a better picture.", "You'll be able to take better pictures."] },
          { q: '(Ngày 1) Mình sẽ vào thẳng ý chính.', hint: 'straight', answers: ["I'll get straight to the point.", "I'll go straight to the point.", "I'm going to get straight to the point.", "I'll come straight to the point.", "I'll get right to the point."] },
          { q: '(Ngày 2) Mình học tiếng Anh được hai năm rồi.', hint: 'learn, for', answers: ["I've been learning English for two years.", "I've been learning English for 2 years.", "I've been studying English for two years.", "I've been studying English for 2 years.", "I've learned English for two years.", "I've studied English for two years."] },
          { q: '(Ngày 2) Trước đây mình sợ máy quay.', hint: 'used to, afraid', answers: ['I used to be afraid of the camera.', 'I used to be afraid of cameras.', 'I used to be scared of the camera.', 'I used to be scared of cameras.', 'I used to be afraid of the cameras.'] },
          { q: '(Ngày 3) Mình uống ba ly cà phê rồi.', hint: 'already', answers: ["I've already had three coffees.", "I've already had three cups of coffee.", "I've already drunk three cups of coffee.", "I've had three coffees already.", "I've already drunk three coffees.", "I already had three coffees.", "I've had three cups of coffee already."] },
          { q: '(Ngày 4) Đây là nơi mình học mỗi tối.', hint: 'where', answers: ['This is where I study every evening.', 'This is where I study every night.', 'This is where I learn every evening.', 'This is where I learn every night.', 'This is the place where I study every evening.', 'This is where I study in the evening.'] },
          { q: '(Ngày 4) Nó có mùi như nhà bà mình.', hint: "grandmother's house", answers: ["It smells like my grandmother's house.", "It smells like my grandma's house.", "It smells like my grandmother's home.", "It smells like my grandma's place.", "It smells like my granny's house."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld4-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 1', spell: 'Stick around until the end.', answer: 'Stick around until the end.' },
          { label: 'Ngày 2', spell: 'I started it because people kept asking me.', answer: 'I started it because people kept asking me.' },
          { label: 'Ngày 3', spell: "I'm working from home for the rest of the day.", answer: "I'm working from home for the rest of the day.", alt: ['I am working from home for the rest of the day.'] },
          { label: 'Ngày 4', spell: "From the outside, it looks like a normal house.", answer: "From the outside, it looks like a normal house." },
          { label: 'Ngày 4', spell: 'What I love about this place is the people.', answer: 'What I love about this place is the people.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 1',
        items: [
          'Bạn đã có bốn thứ quay được: mở và kết, giới thiệu kênh, một ngày, một nơi. Ghép lại là một vlog hai tới ba phút.',
          '**Ngày 5** sang chặng 2: **bài dạy**. Bắt đầu bằng cách nói với máy quay từ vài từ khoá, không đọc giấy.',
        ],
      },
    ],
  },
];
