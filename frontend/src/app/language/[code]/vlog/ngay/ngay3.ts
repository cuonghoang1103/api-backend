/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 3: kể một ngày kiểu vlog. Nói cái đang diễn ra trước máy, nhảy thời gian, việc không như dự định.
 * Bắc cầu Ngày 2 kể thói quen (I get up at six); ngày này kể tại chỗ (I'm just heading out).
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld3-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_3: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld3-nghe',
    kind: 'listening',
    title: 'Nghe: một ngày không như dự định',
    goal: 'Nghe một vlog một ngày, theo kịp các mốc giờ và biết chuyện gì đã đổi so với dự định.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: giới thiệu mình và kênh trong **30 giây**, có một câu "I\'ve been …ing for …".',
          'Hôm nay bạn quay **một ngày** bằng nhiều đoạn rất ngắn, mỗi đoạn chỉ một hai câu.',
          'Bạn nói được việc **đang làm**, việc **vừa xong**, và việc **rốt cuộc lại thành ra khác**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['sunrise', 'desktop-computer', 'cloud-with-rain', 'hot-beverage'],
        caption: '**Trinh** quay "một ngày của mình" ở Quy Nhơn. Ở chỗ làm có **Kiệt**, người không thích lên hình lắm.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, ghi bốn **mốc giờ**. **Lượt 2**: **1×**, tìm việc cô định làm và việc cô làm thật. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'vld3-nghe-canh',
        title: 'A day with Trinh',
        note: 'Trinh có làm xong việc cô định làm không?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "Good morning! It's five thirty, and I'm just heading out for a run on the beach.", vi: 'Chào buổi sáng! Năm rưỡi rồi, và mình đang chuẩn bị ra biển chạy bộ.' },
          { who: 'Trinh', voice: 'us-nu', text: "The sun's coming up, and there's hardly anyone here. I love this time of day.", vi: 'Mặt trời đang lên, và gần như chẳng có ai ở đây. Mình thích lúc này lắm.' },
          { who: 'Trinh', voice: 'us-nu', text: "OK, it's nine now. I just got to the office, and I've already had two coffees. Kiệt, say hi to the camera!", vi: 'Rồi, giờ là chín giờ. Mình vừa tới văn phòng, và đã uống hai ly cà phê rồi. Kiệt, chào máy quay đi!' },
          { who: 'Kiệt', voice: 'us-nam', text: "Hi. Please tell them I'm working.", vi: 'Chào. Làm ơn nói với họ là mình đang làm việc nhé.' },
          { who: 'Trinh', voice: 'us-nu', text: "He isn't. He's been looking at lunch menus for ten minutes.", vi: 'Không phải đâu. Anh ấy xem thực đơn bữa trưa mười phút nay rồi.' },
          { who: 'Trinh', voice: 'us-nu', text: "A few hours later. It's three p.m. I was planning to finish one page today, but I ended up fixing an old bug.", vi: 'Vài tiếng sau. Ba giờ chiều. Mình định làm xong một trang hôm nay, nhưng rốt cuộc lại ngồi sửa một lỗi cũ.' },
          { who: 'Trinh', voice: 'us-nu', text: "Quick update: the bug is gone, but now it's pouring, and I didn't bring a raincoat.", vi: 'Cập nhật nhanh: lỗi hết rồi, nhưng giờ mưa như trút, mà mình không mang áo mưa.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'I have two. You can have one for the price of a coffee.', vi: 'Mình có hai cái. Đổi một ly cà phê lấy một cái.' },
          { who: 'Trinh', voice: 'us-nu', text: "It's nine p.m., and I'm finally home. It wasn't the day I planned, but it was a good one.", vi: 'Chín giờ tối, và cuối cùng mình cũng về tới nhà. Không giống ngày mình dự định, nhưng là một ngày vui.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld3-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Năm rưỡi sáng, bãi biển thế nào?', options: ['Rất đông', 'Gần như không có ai', 'Đang mưa to', 'Chưa có nắng nhưng ồn'], correct: 1, why: '"There\'s **hardly anyone** here." hardly = gần như không.' },
          { q: 'Chín giờ, Kiệt đang làm gì thật?', options: ['Xem thực đơn bữa trưa', 'Sửa một lỗi đã cũ', 'Pha cà phê cho Trinh', 'Quay video cùng với Trinh'], correct: 0, why: '"He\'s been **looking at lunch menus** for ten minutes."' },
          { q: 'Trinh định làm gì hôm nay?', options: ['Sửa một lỗi cũ', 'Mua một cái áo mưa', 'Nghỉ làm từ sớm', 'Làm xong một trang'], correct: 3, why: '"I **was planning to** finish one page today."' },
          { q: 'Rốt cuộc chiều đó cô làm gì?', options: ['Đi chạy bộ', 'Đi ăn trưa muộn', 'Sửa một lỗi cũ', 'Viết trang mới'], correct: 2, why: '"I **ended up fixing** an old bug." Khác với dự định.' },
          { q: 'Kiệt đổi áo mưa lấy gì?', options: ['Một ly cà phê', 'Một bữa trưa', 'Một lần lên hình', 'Không lấy gì'], correct: 0, why: '"for **the price of a coffee**"' },
        ],
      },
      { t: 'h', text: '2. Ba lớp thời gian trong vlog' },
      {
        t: 'table',
        head: ['Lúc nào', 'Dạng', 'Ví dụ'],
        rows: [
          ['Đang diễn ra trước máy', 'am / is / are + V-ing', "I'm walking to work."],
          ['Vừa xong', 'just + V2 hoặc have just + V3', "I just got home. / I've just got home."],
          ['Đã có từ trước, tính tới giờ', 'have already + V3', "I've already had two coffees."],
          ['Định nhưng không thành', 'was planning to + V, but …', 'I was planning to cook, but I was too tired.'],
        ],
        caption: 'Người Mỹ hay nói **I just got home**, người Anh hay nói **I\'ve just got home**. Cả hai đều đúng, nghe quen cả hai là được.',
      },
      {
        t: 'dictation',
        id: 'vld3-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đang', spell: "I'm just heading out for a run.", answer: "I'm just heading out for a run.", alt: ['I am just heading out for a run.'] },
          { label: 'Vừa', spell: 'I just got to the office.', answer: 'I just got to the office.' },
          { label: 'Rốt cuộc', spell: 'I ended up fixing an old bug.', answer: 'I ended up fixing an old bug.' },
          { label: 'Khác dự định', spell: "It wasn't the day I planned.", answer: "It wasn't the day I planned.", alt: ['It was not the day I planned.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld3-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đang, vừa, rốt cuộc',
    goal: 'Nói trôi 12 cụm câu kể ngày tại chỗ, nhảy thời gian gọn và kể được việc đổi so với dự định.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mỗi đoạn vlog chỉ cần: **mấy giờ, đang ở đâu, đang làm gì**, cộng một cảm nhận.', 'Tập bài này lúc đang làm việc nhà. Làm gì thì nói đó.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "I'm just heading out.", pos: 'câu', ipa: '/aɪm ˌdʒʌst ˌhedɪŋ ˈaʊt/', vi: 'Mình đang chuẩn bị ra ngoài.', ex: "I'm just heading out to buy some breakfast.", exVi: 'Mình đang chuẩn bị ra ngoài mua đồ ăn sáng.', more: 'head **to** work, head **home**: đi về phía đó.' },
          { w: 'I just got to the office.', pos: 'câu', ipa: '/aɪ ˌdʒʌst ˌɡɑːt tə ði ˈɔːfɪs/', vi: 'Mình vừa tới văn phòng.', ex: 'I just got to the office, and nobody is here.', exVi: 'Mình vừa tới văn phòng, mà chưa có ai.', more: 'get **to** + nơi. Về nhà thì bỏ to: I just got **home**.' },
          { w: "there's hardly anyone here", pos: 'cụm', ipa: '/ðerz ˌhɑːrdli ˈeniwʌn ˌhɪr/', vi: 'ở đây gần như chẳng có ai', ex: "It's early, so there's hardly anyone here.", exVi: 'Còn sớm nên ở đây gần như chẳng có ai.', more: 'hardly đã mang nghĩa "không". Đừng nhầm với hard = chăm, cứng.' },
          { w: 'Say hi to the camera.', pos: 'câu', ipa: '/ˌseɪ ˈhaɪ tə ðə ˌkæmrə/', vi: 'Chào máy quay đi.', ex: "This is my dog. Say hi to the camera!", exVi: 'Đây là con chó của mình. Chào máy quay đi!', more: 'Quay người khác thì hỏi trước: **Is it OK if I film you?**' },
          { w: 'A few hours later, …', pos: 'mẫu', ipa: '/ə ˌfjuː ˈaʊərz ˌleɪtər/', vi: 'Vài tiếng sau,…', ex: "A few hours later, I'm still at my desk.", exVi: 'Vài tiếng sau, mình vẫn ngồi ở bàn.', more: 'later đứng **sau** khoảng thời gian, không nói ~~after a few hours later~~.' },
          { w: 'I was planning to …, but …', pos: 'mẫu', ipa: '/aɪ wəz ˈplænɪŋ tə … bət/', vi: 'Mình định…, nhưng…', ex: 'I was planning to cook, but the shop was closed.', exVi: 'Mình định nấu ăn, nhưng cửa hàng đóng cửa.' },
          { w: 'I ended up fixing a bug.', pos: 'câu', ipa: '/aɪ ˌendɪd ˈʌp ˌfɪksɪŋ ə ˈbʌɡ/', vi: 'Rốt cuộc mình lại ngồi sửa lỗi.', ex: 'I ended up fixing a bug until ten.', exVi: 'Rốt cuộc mình ngồi sửa lỗi tới mười giờ.', more: 'end up + **V-ing**: kết quả ngoài dự định.' },
          { w: 'Quick update: …', pos: 'mẫu', ipa: '/ˌkwɪk ˈʌpdeɪt/', vi: 'Cập nhật nhanh:…', ex: 'Quick update: the rain has stopped.', exVi: 'Cập nhật nhanh: mưa tạnh rồi.', more: 'Danh từ nhấn âm đầu: **up**date.' },
          { w: 'Come along with me.', pos: 'câu', ipa: '/ˌkʌm əˈlɔːŋ wɪð ˌmiː/', vi: 'Đi cùng mình nhé.', ex: "I'm going to the market. Come along with me.", exVi: 'Mình ra chợ đây. Đi cùng mình nhé.' },
          { w: "I'm finally home.", pos: 'câu', ipa: '/aɪm ˌfaɪnəli ˈhoʊm/', vi: 'Cuối cùng cũng về tới nhà.', ex: "It's ten at night, and I'm finally home.", exVi: 'Mười giờ đêm, và cuối cùng mình cũng về tới nhà.' },
          { w: 'for the rest of the day', pos: 'cụm', ipa: '/fər ðə ˌrest əv ðə ˈdeɪ/', vi: 'cả phần còn lại của ngày', ex: "I'm working from home for the rest of the day.", exVi: 'Từ giờ tới hết ngày mình làm ở nhà.' },
          { w: 'It was a good one.', pos: 'câu', ipa: '/ɪt wəz ə ˈɡʊd ˌwʌn/', vi: 'Một ngày vui.', ex: 'It was a long day, but it was a good one.', exVi: 'Ngày dài, nhưng là một ngày vui.', more: 'one thay cho day, tránh lặp.' },
        ],
      },
      { t: 'h', text: '2. Một ngày, bốn đoạn' },
      {
        t: 'examples',
        items: [
          { en: "It's seven a.m. I'm making coffee, and I'm half asleep.", vi: 'Bảy giờ sáng. Mình đang pha cà phê, và còn nửa tỉnh nửa mơ.' },
          { en: "It's noon. I've just finished my first meeting.", vi: 'Giữa trưa. Mình vừa họp xong cuộc đầu tiên.' },
          { en: 'A few hours later. I was planning to study, but I ended up helping a friend.', vi: 'Vài tiếng sau. Mình định học, nhưng rốt cuộc lại đi giúp bạn.' },
          { en: "It's ten p.m., and I'm finally in bed. Good night!", vi: 'Mười giờ tối, và cuối cùng cũng lên giường. Chúc ngủ ngon!' },
        ],
      },
      {
        t: 'phatam',
        id: 'vld3-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **just** thường mất âm /t/ khi đứng trước phụ âm, và nối âm trong **heading out, ended up**.',
        items: [
          { text: "I'm just heading out.", ipa: 'aɪm dʒʌst hedɪŋ aʊt', vi: 'heading‿out nối liền' },
          { text: 'I just got home.', ipa: 'aɪ dʒʌst ɡɑːt hoʊm', vi: 'just got: âm /t/ của just gần như mất' },
          { text: "There's hardly anyone here.", ipa: 'ðerz hɑːrdli eniwʌn hɪr', vi: 'hardly‿anyone nối liền' },
          { text: 'I ended up staying late.', ipa: 'aɪ endɪd ʌp steɪɪŋ leɪt', vi: 'ended: hai âm tiết; ended‿up nối' },
          { text: 'I was planning to cook.', ipa: 'aɪ wəz plænɪŋ tə kʊk', vi: 'was và to đọc nhẹ' },
          { text: 'It was a good one.', ipa: 'ɪt wəz ə ɡʊd wʌn', vi: 'sức vào good, one lướt' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "It's + giờ, and I'm + V-ing.",
            vi: 'Câu mở của gần như mọi đoạn vlog.',
            examples: [
              { en: "It's eight, and I'm waiting for the bus.", vi: 'Tám giờ, mình đang chờ xe buýt.' },
              { en: "It's lunchtime, and I'm trying a new place.", vi: 'Giờ ăn trưa, mình đang thử một quán mới.' },
              { en: "It's midnight, and I'm still editing.", vi: 'Nửa đêm, mình vẫn đang dựng video.' },
            ],
          },
          {
            formula: 'I was planning to + V, but I ended up + V-ing.',
            vi: 'Chuyện không như dự định thường là đoạn hay nhất.',
            examples: [
              { en: 'I was planning to rest, but I ended up cleaning the whole house.', vi: 'Mình định nghỉ, rốt cuộc lại dọn cả nhà.' },
              { en: 'We were planning to go to the beach, but we ended up staying home.', vi: 'Bọn mình định ra biển, rốt cuộc lại ở nhà.' },
              { en: 'I was planning to buy one book, but I ended up buying five.', vi: 'Mình định mua một quyển, rốt cuộc mua năm.' },
            ],
          },
          {
            formula: "I've already + V3 … / I haven't + V3 … yet.",
            vi: 'Tới lúc này đã xong gì, chưa xong gì.',
            examples: [
              { en: "I've already answered ten emails.", vi: 'Mình trả lời mười email rồi.' },
              { en: "I haven't had lunch yet.", vi: 'Mình chưa ăn trưa.' },
              { en: "It's only nine, and I've already lost my keys.", vi: 'Mới chín giờ mà mình đã làm mất chìa khoá.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld3-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'just · already / yet · was planning to …, but … · end up + V-ing',
        items: [
          { q: 'Mình vừa về tới nhà.', hint: 'just, get', answers: ['I just got home.', "I've just got home.", "I've just gotten home.", "I just arrived home.", "I've just arrived home.", "I just came home.", "I've just come home."], why: 'get **home**, không có to' },
          { q: 'Mình định ngủ, nhưng rốt cuộc lại làm việc.', hint: 'plan, end up', answers: ['I was planning to sleep, but I ended up working.', 'I was planning to sleep, but ended up working.', 'I planned to sleep, but I ended up working.', 'I was going to sleep, but I ended up working.', 'I planned to sleep, but ended up working.'], why: 'ended up **working**' },
          { q: 'Mình chưa ăn sáng.', hint: 'yet', answers: ["I haven't had breakfast yet.", "I haven't eaten breakfast yet.", "I haven't had breakfast.", "I didn't have breakfast yet.", "I haven't eaten breakfast."], why: "haven't had … **yet**" },
          { q: 'Vài phút sau, mưa tạnh.', hint: 'a few, stop', answers: ['A few minutes later, the rain stopped.', 'A few minutes later, it stopped raining.', 'A few minutes later, the rain has stopped.', 'The rain stopped a few minutes later.', 'It stopped raining a few minutes later.'], why: 'a few minutes **later**' },
          { q: 'Mười giờ rồi, mình vẫn đang học.', hint: 'still', answers: ["It's ten, and I'm still studying.", "It's ten o'clock, and I'm still studying.", "It's 10, and I'm still studying.", "It's ten, and I'm still learning.", "It's already ten, and I'm still studying.", "It's ten and I'm still studying now.", "It's 10 o'clock, and I'm still studying."], why: "I'm **still** studying: still đứng sau am" },
          { q: 'Ở đây gần như chẳng có ai.', hint: 'hardly', answers: ["There's hardly anyone here.", "There's hardly anybody here.", "There's almost nobody here.", "There's almost no one here.", 'Hardly anyone is here.', "There are hardly any people here."], why: 'hardly **anyone**, không nói hardly no one' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I just go to office.~~ → **I just got to the office.**',
          '~~I ended up to work late.~~ → **I ended up working late.**',
          '~~There isn\'t hardly anyone.~~ → **There\'s hardly anyone.**',
          '~~I\'m go to the market now.~~ → **I\'m going to the market now.**',
          'Kể vlog bằng hiện tại đơn suốt ("I go to office, I eat lunch") nghe như đọc thời khoá biểu. Đang làm thì dùng **V-ing**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld3-tu-noi',
    kind: 'speaking',
    title: 'Nói ngay việc đang làm & vlog 60 giây',
    goal: 'Đáp ngay 5 câu hỏi giữa ngày, rồi quay vlog 60 giây gồm bốn đoạn ngắn.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **vlog 60 giây**, bốn đoạn, mỗi đoạn khoảng 15 giây.', 'Không ra ngoài được thì quay bốn góc trong nhà: bếp, bàn làm việc, cửa sổ, giường.'] },
      { t: 'h', text: '1. Năm câu hỏi giữa ngày' },
      { t: 'p', text: 'Bạn đang quay thì bạn bè gọi. Đừng mở lời thoại. Nghe một câu, dừng, đáp ngay.' },
      {
        t: 'listen',
        id: 'vld3-hoi-bat-ngo',
        title: 'Five quick calls',
        note: 'Nghe xem câu hỏi về lúc này, lúc nãy hay cả ngày.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Hey, where are you heading?', vi: 'Này, bạn đang đi đâu đấy?' },
          { who: '2', voice: 'uk-nu', text: 'Have you had lunch yet?', vi: 'Bạn ăn trưa chưa?' },
          { who: '3', voice: 'uk-nam', text: 'Is it OK if you film me? I look terrible today.', vi: 'Bạn quay mình có được không nhỉ? Hôm nay trông mình tệ lắm.' },
          { who: '4', voice: 'us-nu', text: 'Did you finish the page you were working on?', vi: 'Trang bạn đang làm xong chưa?' },
          { who: '5', voice: 'uk-nam', text: 'So, how was your day in the end?', vi: 'Rốt cuộc ngày của bạn thế nào?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld3-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['To the market. Come along!', 'My head hurts a bit.', 'I went there yesterday morning.'], correct: 0, why: '"Where are you **heading**?" = đang đi đâu. Không liên quan tới đau đầu.' },
          { q: 'Câu số 2', options: ['I usually have lunch at twelve.', "Not yet. I'm still working.", 'Yes, I had breakfast.'], correct: 1, why: 'Have you … **yet**? đáp Not yet, rồi thêm lý do.' },
          { q: 'Câu số 3', options: ['Yes, you really look terrible today.', 'The film starts at eight in the evening.', "You look fine, but it's up to you."], correct: 2, why: 'Người ta ngại thì trấn an và **cho họ chọn**.' },
          { q: 'Câu số 4', options: ['No, I ended up fixing a bug.', 'Yes, I am finishing soon it.', 'The page is on the table.'], correct: 0, why: 'Chưa xong vì rẽ sang việc khác: **ended up**.' },
          { q: 'Câu số 5', options: ['It is Tuesday today.', 'Long, but it was a good one.', 'It is at the end of the street.'], correct: 1, why: '**How was …?** hỏi cảm nhận.' },
        ],
      },
      { t: 'h', text: '2. Vlog 60 giây, bốn đoạn' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn đoạn',
        steps: [
          { label: 'Sáng', sub: "It's …, and I'm just …ing. Come along with me." },
          { label: 'Giữa ngày', sub: "I just got to … I've already …" },
          { label: 'Chuyện đổi', sub: 'I was planning to …, but I ended up …' },
          { label: 'Tối', sub: "I'm finally home. It wasn't …, but it was …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vlog của Oscar',
        lines: [
          { who: 'Oscar', role: 'examiner', text: "It's ten a.m., and I'm just heading to the kitchen. No, not my kitchen. The restaurant's. Come along with me.", vi: 'Mười giờ sáng, mình đang đi tới bếp. Không, không phải bếp nhà. Bếp nhà hàng. Đi cùng mình nhé.' },
          { who: 'Oscar', role: 'examiner', text: "It's one, and it's really busy. I've already made forty bowls of soup, and I haven't sat down yet.", vi: 'Một giờ, đông lắm. Mình nấu bốn mươi tô súp rồi mà chưa được ngồi.' },
          { who: 'Oscar', role: 'examiner', text: 'A few hours later. I was planning to study on my break, but I ended up helping a new cook. He put salt in the coffee.', vi: 'Vài tiếng sau. Mình định học lúc nghỉ, rốt cuộc lại giúp một bạn bếp mới. Bạn ấy bỏ muối vào cà phê.' },
          { who: 'Oscar', role: 'examiner', text: "Quick update: we fixed the coffee. It's midnight, and I'm finally home. My feet hurt, but it was a good one.", vi: 'Cập nhật nhanh: cà phê ổn rồi. Nửa đêm, và cuối cùng mình cũng về nhà. Chân đau, nhưng là một ngày vui.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld3-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Film your day in four short parts: morning, midday, afternoon and evening. Say the time and what you are doing.',
          'Tell me about a day that did not go as planned. What were you planning to do, and what did you end up doing?',
          'Look around you right now. Where are you, what are you doing, and what have you already done today?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: xin phép khi quay' },
      { t: 'p', text: 'Quay nơi công cộng thì tránh quay rõ mặt người lạ. Cần quay ai thì xin phép một câu.' },
      {
        t: 'examples',
        items: [
          { en: 'Excuse me, is it OK if I film here?', vi: 'Xin lỗi, mình quay ở đây được không ạ?' },
          { en: "I'm making a short video. I won't show your face.", vi: 'Mình đang làm một video ngắn. Mình không quay mặt bạn đâu.' },
          { en: 'Can I use this part? You look great in it.', vi: 'Mình dùng đoạn này được không? Trông bạn ổn lắm.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld3-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 3',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1 và Ngày 2.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld3-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn vừa tới sân bay:', options: ['I just got the airport.', 'I just got to the airport.', 'I just get to the airport.'], correct: 1, why: 'got **to** the airport' },
          { q: 'Bạn định đi bơi nhưng lại ngủ quên:', options: ['I was planning to swim, but I ended up sleeping.', 'I was planning swim, but I ended up to sleep.', 'I plan to swim, but I end up slept.'], correct: 0, why: 'planning **to** swim, ended up **sleeping**' },
          { q: '"There\'s hardly any milk." nghĩa là:', options: ['Có rất nhiều sữa', 'Sữa bị cứng', 'Gần như hết sữa'], correct: 2, why: 'hardly any = gần như không còn.' },
          { q: 'Mười phút sau:', options: ['After ten minutes later,', 'Ten minutes later,', 'Later ten minutes,'], correct: 1, why: '**Ten minutes later,**' },
          { q: '(Ôn Ngày 2) Bạn học vẽ từ tháng Năm và vẫn đang học:', options: ["I've been learning to draw since May.", "I've been learning to draw for May.", 'I am learning to draw since May.'], correct: 0, why: 'have been V-ing + **since** May' },
          { q: '(Ôn Ngày 1) Kết video:', options: ["That's it to today.", 'It is that for today.', "That's it for today."], correct: 2, why: "**That's it for today.**" },
        ],
      },
      {
        t: 'quiz',
        id: 'vld3-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "It's only eight, and I've ___ had two meetings.", hint: 'rồi', answers: ['already', 'just'], why: "I've **already** had" },
          { q: "I haven't opened it ___.", hint: 'chưa', answers: ['yet', 'so far'], why: "haven't … **yet**" },
          { q: 'We ended ___ walking home.', hint: 'rốt cuộc', answers: ['up'], why: 'end **up** + V-ing' },
          { q: "I'm just ___ out. Talk later!", hint: 'đi ra ngoài', answers: ['heading', 'going', 'stepping', 'on my way'], why: '**heading** out' },
          { q: '(Ôn Ngày 2) This video is for people ___ live alone.', hint: 'những người mà', answers: ['who', 'that'], why: 'people **who** live alone' },
          { q: "(Ôn Ngày 1) You'll be able ___ do it yourself.", hint: 'giới từ', answers: ['to'], why: 'able **to**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld3-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đi cùng mình nhé.', hint: 'come', answers: ['Come along with me.', 'Come with me.', 'Come along.', "Come and join me."] },
          { q: 'Cuối cùng mình cũng về tới nhà.', hint: 'finally', answers: ["I'm finally home.", 'I finally got home.', "I've finally got home.", 'I am home, finally.', "Finally, I'm home.", "I'm finally at home."] },
          { q: 'Mình quay ở đây được không ạ?', hint: 'OK if, film', answers: ['Is it OK if I film here?', 'Is it okay if I film here?', 'Can I film here?', 'Could I film here?', 'Can I film here, please?', 'May I film here?', 'Is it all right if I film here?'] },
          { q: 'Ngày dài, nhưng là một ngày vui.', hint: 'one', answers: ['It was a long day, but it was a good one.', 'It was a long day, but a good one.', 'It was a long day, but it was a good day.', "It's been a long day, but it was a good one.", "It's been a long day, but a good one."] },
          { q: '(Ôn Ngày 2) Mình có kênh được sáu tháng rồi.', hint: 'have', answers: ["I've had my channel for six months.", "I've had my channel for 6 months.", "I've had the channel for six months.", "I've had a channel for six months.", "I've had this channel for six months.", "I've been running my channel for six months."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld3-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Mốc giờ', spell: "It's noon, and I've just finished my first meeting.", answer: "It's noon, and I've just finished my first meeting.", alt: ['It is noon, and I have just finished my first meeting.', "It's noon, and I have just finished my first meeting.", "It is noon, and I've just finished my first meeting."] },
          { label: 'Không như dự định', spell: 'I was planning to rest, but I ended up cleaning.', answer: 'I was planning to rest, but I ended up cleaning.' },
          { label: 'Cập nhật', spell: 'Quick update: the rain has stopped.', answer: 'Quick update: the rain has stopped.', alt: ['Quick update the rain has stopped.', 'Quick update. The rain has stopped.'] },
          { label: 'Chưa', spell: "I haven't had lunch yet.", answer: "I haven't had lunch yet.", alt: ['I have not had lunch yet.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 4: **tả một nơi** trước máy quay, rồi kiểm tra chặng 1. Tối nay chọn nơi bạn sẽ dẫn người xem đi: góc làm việc, quán quen, hay ban công.'] },
    ],
  },
];
