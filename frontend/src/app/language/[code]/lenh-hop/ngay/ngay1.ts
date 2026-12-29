/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 1: mở, tìm, đọc. Một lệnh đủ ba phần: việc, thứ nào, ở đâu.
 * Bắc cầu Ngày 8 và 16 nhờ người mở tệp, bấm nút; ngày này nói với máy, không thấy tay mình, nên phải gọi đủ tên.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd1-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_1: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd1-nghe',
    kind: 'listening',
    title: 'Nghe: hai tay dính bột',
    goal: 'Nghe một người điều khiển máy tính bằng giọng nói và nhận ra vì sao máy mở đúng thứ cô cần.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: trong **30 giây**, nói ba việc bạn làm trên máy tính mỗi sáng.',
          'Hôm nay bạn ra được lệnh **mở, tìm, đọc** mà không chạm chuột.',
          'Lệnh tốt có ba phần: **làm gì + thứ nào + ở đâu**. "Open it" thiếu hai phần.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['laptop', 'studio-microphone', 'bread', 'stopwatch'],
        caption: '**Diễm** là lập trình viên web ở Cần Thơ, làm việc ở nhà. Sáng nay cô vừa nhào bột bánh mì vừa ra lệnh cho **trợ lý** trên máy tính.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm xem Diễm ra **mấy lệnh**. **Lượt 2**: **1×**, ghi cách cô tả "thứ nào". **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd1-nghe-canh',
        title: 'My hands are covered in flour',
        note: 'Máy phải hỏi lại Diễm mấy lần?',
        lines: [
          { who: 'Diễm', voice: 'us-nu', text: 'Good morning. Pull up my notes from yesterday.', vi: 'Chào buổi sáng. Mở ghi chú hôm qua của mình lên.' },
          { who: 'Assistant', voice: 'us-nam', text: 'I found three files from yesterday. Which one would you like?', vi: 'Tôi tìm thấy ba tệp của hôm qua. Bạn muốn tệp nào?' },
          { who: 'Diễm', voice: 'us-nu', text: 'The one with "menu" in the name.', vi: 'Cái có chữ "menu" trong tên.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Opening "menu ideas". It is on your screen now.', vi: 'Đang mở "menu ideas". Nó hiện trên màn hình rồi.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Great. Read me the last paragraph.', vi: 'Tốt. Đọc cho mình đoạn cuối.' },
          { who: 'Assistant', voice: 'us-nam', text: 'It says: ask Hazel about the photos, and choose three by Friday.', vi: 'Nó ghi: hỏi Hazel về mấy tấm ảnh, và chọn ba tấm trước thứ Sáu.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Right, the photos. Find the photos I downloaded on Monday.', vi: 'Đúng rồi, ảnh. Tìm mấy tấm ảnh mình tải về hôm thứ Hai.' },
          { who: 'Assistant', voice: 'us-nam', text: 'There are twelve. Should I open all of them?', vi: 'Có mười hai tấm. Tôi mở hết nhé?' },
          { who: 'Diễm', voice: 'us-nu', text: 'No, just the first three. Put them on the left side of the screen.', vi: 'Không, ba tấm đầu thôi. Để chúng ở bên trái màn hình.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Done. Is there anything else?', vi: 'Xong. Còn gì nữa không?' },
          { who: 'Diễm', voice: 'us-nu', text: "Yes. Set a timer for twenty minutes. My hands are covered in flour, and I can't touch my phone.", vi: 'Có. Hẹn giờ hai mươi phút. Tay mình dính đầy bột, không chạm vào điện thoại được.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd1-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao máy hỏi "Which one"?', options: ['Vì Diễm nói quá nhỏ', 'Vì có ba tệp của hôm qua', 'Vì tệp đã bị xoá mất rồi', 'Vì máy chưa bật micro'], correct: 1, why: '"I found **three files** from yesterday." Lệnh đầu tả chưa đủ hẹp.' },
          { q: 'Diễm chỉ đúng tệp bằng cách nào?', options: ['Nói giờ lưu tệp', 'Đọc tên đầy đủ của nó', 'Nói một chữ trong tên', 'Nói nó nằm ở thư mục nào'], correct: 2, why: '"The one **with \'menu\' in the name**."' },
          { q: 'Đoạn cuối của ghi chú nhắc việc gì?', options: ['Gọi điện cho khách', 'Gửi thực đơn mới', 'Mua thêm bột làm bánh', 'Chọn ba tấm ảnh'], correct: 3, why: '"**Choose three** by Friday." Ba tấm trong số ảnh đã tải.' },
          { q: 'Diễm muốn mở những ảnh nào?', options: ['Ba tấm đầu', 'Cả mười hai tấm', 'Ba tấm cuối cùng', 'Ảnh của hôm qua'], correct: 0, why: '"No, **just the first three**."' },
          { q: 'Vì sao cô không tự hẹn giờ trên điện thoại?', options: ['Điện thoại hết pin', 'Tay cô dính bột', 'Cô để quên ở chỗ làm', 'Điện thoại đang hỏng'], correct: 1, why: '"**My hands are covered in flour**."' },
        ],
      },
      { t: 'h', text: '2. Ba phần của một lệnh' },
      {
        t: 'table',
        head: ['Làm gì', 'Thứ nào', 'Ở đâu, bao nhiêu'],
        rows: [
          ['Pull up', 'my notes from yesterday', ''],
          ['Read me', 'the last paragraph', ''],
          ['Find', 'the photos I downloaded on Monday', 'in Downloads'],
          ['Put', 'the first three', 'on the left side of the screen'],
          ['Set', 'a timer', 'for twenty minutes'],
        ],
        caption: 'Phần "thứ nào" hay thiếu nhất. Tả bằng **thời gian** (from yesterday), **đặc điểm** (with "menu" in the name) hoặc **việc bạn đã làm với nó** (I downloaded on Monday). Mỗi máy hiểu một kiểu, câu này không được thì tả cách khác.',
      },
      {
        t: 'dictation',
        id: 'lhd1-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Mở', spell: 'Pull up my notes from yesterday.', answer: 'Pull up my notes from yesterday.' },
          { label: 'Đọc', spell: 'Read me the last paragraph.', answer: 'Read me the last paragraph.' },
          { label: 'Tìm', spell: 'Find the photos I downloaded on Monday.', answer: 'Find the photos I downloaded on Monday.' },
          { label: 'Đặt', spell: 'Set a timer for twenty minutes.', answer: 'Set a timer for twenty minutes.', alt: ['Set a timer for 20 minutes.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd1-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: gọi đúng thứ mình cần',
    goal: 'Nói trôi 12 cụm lệnh mở, tìm, đọc, và tả được "thứ nào" bằng ba cách.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nói **động từ trước**: Open, Find, Read. Đừng mở bằng "Um, I want you to…".', 'Với máy thì "please" không bắt buộc. Với người thì đổi sang **Could you …?**'] },
      { t: 'h', text: '1. Mười hai cụm lệnh' },
      {
        t: 'vocab',
        items: [
          { w: 'Pull up …', pos: 'mẫu', ipa: '/ˌpʊl ˈʌp/', vi: 'Mở … lên (cho xem)', ex: 'Pull up the report from last week.', exVi: 'Mở báo cáo tuần trước lên.', more: 'Dùng cho thứ hiện lên màn hình: trang, ảnh, tệp, bản đồ.' },
          { w: 'Find the file I saved yesterday.', pos: 'câu', ipa: '/ˌfaɪnd ðə ˈfaɪl aɪ ˌseɪvd ˈjestərdeɪ/', vi: 'Tìm tệp mình lưu hôm qua.', ex: 'Find the file I saved yesterday and open it.', exVi: 'Tìm tệp mình lưu hôm qua rồi mở ra.', more: 'the file **I saved**: câu nhỏ đứng ngay sau danh từ, bỏ that được.' },
          { w: 'the one with … in the name', pos: 'cụm', ipa: '/ðə ˌwʌn wɪð … ɪn ðə ˈneɪm/', vi: 'cái có chữ … trong tên', ex: 'Not that. The one with "final" in the name.', exVi: 'Không phải cái đó. Cái có chữ "final" trong tên.' },
          { w: 'Read me the first line.', pos: 'câu', ipa: '/ˌriːd mi ðə ˌfɝːst ˈlaɪn/', vi: 'Đọc cho mình dòng đầu.', ex: "Read me the first line. I'll know if it's the right one.", exVi: 'Đọc cho mình dòng đầu. Nghe là mình biết đúng cái cần chưa.', more: 'read **me** something = đọc cho tôi nghe.' },
          { w: 'Show me only …', pos: 'mẫu', ipa: '/ˌʃoʊ mi ˈoʊnli/', vi: 'Chỉ cho mình xem…', ex: 'Show me only the emails from Hazel.', exVi: 'Chỉ cho mình xem email của Hazel.' },
          { w: 'Go to the next one.', pos: 'câu', ipa: '/ˌɡoʊ tə ðə ˈnekst ˌwʌn/', vi: 'Sang cái tiếp theo.', ex: "I don't like this photo. Go to the next one.", exVi: 'Mình không thích ảnh này. Sang tấm tiếp theo.', more: 'Ngược lại: Go **back** to the last one.' },
          { w: 'Open it in a new tab.', pos: 'câu', ipa: '/ˌoʊpən ɪt ɪn ə ˌnuː ˈtæb/', vi: 'Mở nó ở thẻ mới.', ex: 'Find the train times and open it in a new tab.', exVi: 'Tìm giờ tàu rồi mở ở thẻ mới.' },
          { w: 'Put it on the left side.', pos: 'câu', ipa: '/ˌpʊt ɪt ɑːn ðə ˈleft ˌsaɪd/', vi: 'Để nó ở bên trái.', ex: 'Open my notes and put them on the left side.', exVi: 'Mở ghi chú của mình rồi để ở bên trái.', more: 'Một thứ: put **it**. Nhiều thứ: put **them**.' },
          { w: 'Set a timer for …', pos: 'mẫu', ipa: '/ˌset ə ˈtaɪmər fər/', vi: 'Hẹn giờ …', ex: 'Set a timer for ten minutes.', exVi: 'Hẹn giờ mười phút.', more: 'timer **for** ten minutes (đếm ngược). alarm **for** six (báo lúc sáu giờ).' },
          { w: 'Scroll down a bit.', pos: 'câu', ipa: '/ˌskroʊl ˈdaʊn ə ˌbɪt/', vi: 'Kéo xuống một chút.', ex: "Scroll down a bit. Stop. That's the part I need.", exVi: 'Kéo xuống một chút. Dừng. Đó là phần mình cần.', more: 'Kéo lên: scroll **up**. Kéo tới hết trang: scroll to the **bottom**.' },
          { w: "What's on my calendar today?", pos: 'câu', ipa: '/ˌwʌts ɑːn maɪ ˈkælɪndər təˌdeɪ/', vi: 'Hôm nay lịch mình có gì?', ex: "Good morning. What's on my calendar today?", exVi: 'Chào buổi sáng. Hôm nay lịch mình có gì?' },
          { w: 'sorted by date', pos: 'cụm', ipa: '/ˌsɔːrtɪd baɪ ˈdeɪt/', vi: 'xếp theo ngày', ex: 'Show me my downloads, sorted by date.', exVi: 'Cho mình xem các tệp đã tải, xếp theo ngày.', more: 'by date, by name, by size.' },
        ],
      },
      { t: 'h', text: '2. Ba cách tả "thứ nào"' },
      {
        t: 'table',
        head: ['Cách', 'Khuôn', 'Ví dụ'],
        rows: [
          ['Có gì', 'the one with + danh từ', 'the email with the blue logo'],
          ['Từ đâu, từ khi nào', 'the one from + nơi, lúc', 'the message from Gavin, from last Tuesday'],
          ['Mình đã làm gì với nó', 'the + danh từ + I + V2', 'the page I opened this morning'],
        ],
        caption: 'Tiếng Việt để phần tả ở sau như tiếng Anh, nên dễ chuyển: "tệp mình lưu hôm qua" → the file I saved yesterday. Chỉ nhớ **không lặp it**: ~~the file I saved it yesterday~~.',
      },
      {
        t: 'phatam',
        id: 'lhd1-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **phụ âm cuối** của động từ. Máy nghe find thành fine, read thành ray là mở nhầm ngay.',
        items: [
          { text: 'Find the file I saved.', ipa: 'faɪnd ðə faɪl aɪ seɪvd', vi: 'find có /nd/, file có /l/ cuối' },
          { text: 'Read me the first line.', ipa: 'riːd mi ðə fɝːst laɪn', vi: 'read có /d/, first có /st/' },
          { text: 'Pull up my notes.', ipa: 'pʊl ʌp maɪ noʊts', vi: 'pull‿up nối liền; notes có /ts/' },
          { text: 'Put it on the left.', ipa: 'pʊt ɪt ɑːn ðə left', vi: 'put‿it‿on nối; left có /ft/' },
          { text: 'Set a timer for ten.', ipa: 'set ə taɪmər fər ten', vi: 'set‿a nối liền, for đọc nhẹ' },
          { text: 'Open it in a new tab.', ipa: 'oʊpən ɪt ɪn ə nuː tæb', vi: 'tab: /æ/ mở miệng, có /b/ cuối' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Find the + danh từ + I + V2 + lúc nào.',
            vi: 'Tả bằng việc bạn đã làm với nó.',
            examples: [
              { en: 'Find the video I watched last night.', vi: 'Tìm video mình xem tối qua.' },
              { en: 'Find the message I sent to Gavin this morning.', vi: 'Tìm tin nhắn mình gửi Gavin sáng nay.' },
              { en: 'Open the page I closed five minutes ago.', vi: 'Mở trang mình đóng năm phút trước.' },
            ],
          },
          {
            formula: 'Show me only + danh từ + from / with …',
            vi: 'Lọc bớt cho khỏi rối.',
            examples: [
              { en: 'Show me only the photos from my trip.', vi: 'Chỉ cho mình xem ảnh chuyến đi.' },
              { en: 'Show me only the emails with a file attached.', vi: 'Chỉ cho mình xem email có tệp đính kèm.' },
              { en: "Show me only today's messages.", vi: 'Chỉ cho mình xem tin nhắn hôm nay.' },
            ],
          },
          {
            formula: 'Remind me to + V + when / at …',
            vi: 'Mẫu của Bắc cầu Ngày 2, giờ thêm mốc giờ.',
            examples: [
              { en: 'Remind me to drink some water at three.', vi: 'Nhắc mình uống nước lúc ba giờ.' },
              { en: 'Remind me to save my work before lunch.', vi: 'Nhắc mình lưu bài trước bữa trưa.' },
              { en: 'Remind me to turn off the oven in half an hour.', vi: 'Nửa tiếng nữa nhắc mình tắt lò.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd1-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'Find the file I saved … · the one with … · Remind me to …',
        items: [
          { q: 'Tìm tệp mình mở sáng nay.', hint: 'open, this morning', answers: ['Find the file I opened this morning.', 'Find the file that I opened this morning.', 'Find me the file I opened this morning.', 'Look for the file I opened this morning.', 'Search for the file I opened this morning.'], why: 'the file **I opened**, không thêm it' },
          { q: 'Đọc cho mình dòng cuối.', hint: 'read, last', answers: ['Read me the last line.', 'Read the last line to me.', 'Read the last line.', 'Read the last line for me.'], why: 'Read **me** the last line' },
          { q: 'Hẹn giờ mười lăm phút.', hint: 'timer', answers: ['Set a timer for fifteen minutes.', 'Set a timer for 15 minutes.', 'Set a fifteen-minute timer.', 'Set a 15-minute timer.', 'Set the timer for fifteen minutes.', 'Set the timer for 15 minutes.', 'Start a timer for fifteen minutes.'], why: 'timer **for** fifteen minutes' },
          { q: 'Nhắc mình gửi email lúc năm giờ.', hint: 'remind, send', answers: ['Remind me to send the email at five.', 'Remind me to send an email at five.', "Remind me to send the email at five o'clock.", "Remind me to send an email at five o'clock.", 'Remind me at five to send the email.', 'Remind me at five to send an email.', 'Remind me to send the email at 5.', 'Remind me to send an email at 5.'], why: 'remind me **to send**' },
          { q: 'Chỉ cho mình xem ảnh của tháng Năm.', hint: 'only, from', answers: ['Show me only the photos from May.', 'Only show me the photos from May.', 'Show me only photos from May.', 'Show me only the pictures from May.', 'Only show me photos from May.', 'Just show me the photos from May.', 'Show me just the photos from May.', 'Only show me the pictures from May.'], why: 'the photos **from** May' },
          { q: 'Mở cái có chữ "test" trong tên.', hint: 'the one with, name', answers: ['Open the one with test in the name.', 'Open the one with test in its name.', 'Open the one that has test in the name.', 'Open the file with test in the name.', 'Open the one with the word test in the name.', 'Pull up the one with test in the name.'], why: 'the one **with** … in the name' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Find the file I saved it yesterday.~~ → **Find the file I saved yesterday.**',
          '~~Read for me the first line.~~ → **Read me the first line.**',
          '~~Remind me call Hazel.~~ → **Remind me to call Hazel.**',
          '~~Open the light.~~ → **Turn on the light.** Mở tệp, mở trang thì open; bật đèn, bật nhạc thì turn on, play.',
          'Nói cả đoạn dài một hơi thì máy dễ bỏ sót. Mỗi câu một lệnh, xong rồi nói lệnh tiếp.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd1-tu-noi',
    kind: 'speaking',
    title: 'Trả lời khi máy hỏi lại & buổi sáng không chạm chuột',
    goal: 'Đáp ngay 5 câu máy hay hỏi lại, rồi nói liền một chuỗi lệnh khoảng 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Việc hôm nay: nói **sáu lệnh liền nhau** cho buổi sáng của bạn, như thể máy đang nghe.', 'Máy bạn có trợ lý giọng nói thì thử thật. Không có thì ghi âm rồi nghe lại xem lệnh đã đủ ba phần chưa.'] },
      { t: 'h', text: '1. Năm câu máy hỏi lại' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **ngắn mà đủ hẹp**.' },
      {
        t: 'listen',
        id: 'lhd1-hoi-bat-ngo',
        title: 'Five short questions from your assistant',
        note: 'Máy hỏi lại nghĩa là lệnh của bạn còn rộng. Thu hẹp nó.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'I found four files. Which one do you want?', vi: 'Tôi tìm thấy bốn tệp. Bạn muốn tệp nào?' },
          { who: '2', voice: 'us-nam', text: 'What time should I remind you?', vi: 'Tôi nên nhắc bạn lúc mấy giờ?' },
          { who: '3', voice: 'us-nam', text: 'Do you want me to read all of it?', vi: 'Bạn muốn tôi đọc hết không?' },
          { who: '4', voice: 'us-nam', text: 'I could not find a file with that name.', vi: 'Tôi không tìm thấy tệp nào có tên đó.' },
          { who: '5', voice: 'us-nam', text: 'Is there anything else?', vi: 'Còn gì nữa không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd1-dap-nao',
        title: 'Lời đáp nào giúp máy làm đúng? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['The good one, please, you know it.', 'The one from this morning.', 'Yes, I want.'], correct: 1, why: 'Thu hẹp bằng **thời gian**. "The good one" thì máy không biết.' },
          { q: 'Câu số 2', options: ['At half past four.', 'For about two hours, I think.', 'It is ten now.'], correct: 0, why: '**What time** hỏi mốc giờ: **At** …' },
          { q: 'Câu số 3', options: ['All of them are here.', 'I have read it, thank you.', 'No, just the last part.'], correct: 2, why: '**just** + phần bạn cần.' },
          { q: 'Câu số 4', options: ['Then try "menu", without the S.', 'That is my name, not a file name.', 'No, it is there.'], correct: 0, why: 'Cho máy **một từ khoá khác** để tìm lại.' },
          { q: 'Câu số 5', options: ['Something else is anything.', "No, that's all for now.", 'Yes, there is no more thing.'], correct: 1, why: "**That's all for now.** Gọn và rõ là đã xong." },
        ],
      },
      { t: 'h', text: '2. Buổi sáng không chạm chuột' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Sáu lệnh, 45 giây',
        steps: [
          { label: 'Hỏi lịch', sub: "What's on my calendar today?" },
          { label: 'Mở', sub: 'Pull up …' },
          { label: 'Thu hẹp', sub: 'The one from … / with …' },
          { label: 'Đọc', sub: 'Read me the …' },
          { label: 'Sắp chỗ', sub: 'Put it on the …' },
          { label: 'Nhắc', sub: 'Remind me to … at …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Buổi sáng của Diễm',
        lines: [
          { who: 'Diễm', role: 'a', text: 'What meetings do I have today?', vi: 'Hôm nay mình có cuộc họp nào?' },
          { who: 'Assistant', role: 'b', text: 'You have one meeting, at four in the afternoon, with Hazel and Gavin.', vi: 'Bạn có một cuộc họp lúc bốn giờ chiều, với Hazel và Gavin.' },
          { who: 'Diễm', role: 'a', text: 'Pull up the list I wrote for that meeting. Then show me only the emails from Gavin, sorted by date.', vi: 'Mở danh sách mình viết cho cuộc họp đó. Rồi chỉ cho mình xem email của Gavin, xếp theo ngày.' },
          { who: 'Assistant', role: 'b', text: 'The list is open. There are two emails from Gavin.', vi: 'Danh sách đã mở. Có hai email của Gavin.' },
          { who: 'Diễm', role: 'a', text: 'Read me the newest one. And remind me to test the page at half past three.', vi: 'Đọc cho mình cái mới nhất. Và nhắc mình thử trang lúc ba rưỡi.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd1-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Give your assistant six commands to start your morning. Say what to do, which thing, and where.',
          'You need a photo, but there are hundreds on your computer. How do you describe the right one?',
          'What would you ask a voice assistant to do while you are cooking?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: cùng ý đó, nói với người' },
      { t: 'p', text: 'Câu lệnh nói với máy thì bình thường, nói với đồng nghiệp thì hơi cộc. Thêm **Could you** ở đầu là đủ.' },
      {
        t: 'examples',
        items: [
          { en: 'Could you pull up the report from last week?', vi: 'Bạn mở báo cáo tuần trước lên được không?' },
          { en: 'Could you read me the first line?', vi: 'Bạn đọc cho mình dòng đầu được không?' },
          { en: 'Could you go to the next one, please?', vi: 'Bạn sang cái tiếp theo giúp mình nhé?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd1-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 1',
    goal: 'Làm 21 câu ngắn, có vài câu ôn nền từ A2.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd1-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Tìm bức ảnh bạn chụp hôm Chủ Nhật:', options: ['Find the photo I took it on Sunday.', 'Find the photo I took on Sunday.', 'Find the photo what I took on Sunday.'], correct: 1, why: 'the photo **I took**: không lặp it, không dùng what' },
          { q: 'Bảo máy nhắc bạn uống thuốc:', options: ['Remind me to take my medicine.', 'Remind me take my medicine.', 'Remember me to take my medicine.'], correct: 0, why: '**remind** + người + **to** + V' },
          { q: 'Lệnh nào đủ rõ nhất?', options: ['Open the thing I need now.', 'Open that file from before.', 'Open the budget from last Friday.'], correct: 2, why: 'Có **tên** và có **thời gian**.' },
          { q: 'Hẹn giờ luộc trứng:', options: ['Set a timer in eight minutes long.', 'Set a timer for eight minutes.', 'Set a timer at the eight minutes.'], correct: 1, why: 'timer **for** + khoảng thời gian' },
          { q: 'Bảo máy bật nhạc:', options: ['Play some music.', 'Open some musics.', 'Turn the music in.'], correct: 0, why: '**play** music; music không đếm được' },
          { q: 'Bạn mở hai tệp và muốn chúng nằm bên phải:', options: ['Put it on the right side.', 'Put on the right side.', 'Put them on the right side.'], correct: 2, why: 'Hai tệp: **them**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd1-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Pull ___ the map of the office.', hint: 'mở lên', answers: ['up'], why: 'pull **up**' },
          { q: 'Open the one ___ "draft" in the name.', hint: 'có', answers: ['with'], why: 'the one **with**' },
          { q: 'Show me my files, sorted ___ size.', hint: 'giới từ', answers: ['by'], why: 'sorted **by**' },
          { q: 'Read ___ the last message. My hands are wet.', hint: 'cho mình', answers: ['me', 'out', 'me out'], why: 'read **me** something' },
          { q: "What's ___ my calendar tomorrow?", hint: 'giới từ', answers: ['on', 'in'], why: '**on** my calendar' },
          { q: 'Set an alarm ___ six thirty.', hint: 'giới từ', answers: ['for', 'at'], why: 'an alarm **for** six thirty' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd1-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Sang cái tiếp theo.', hint: 'next', answers: ['Go to the next one.', 'Next one.', 'Go to the next.', 'Move to the next one.', 'Move on to the next one.'] },
          { q: 'Hôm nay lịch mình có gì?', hint: 'calendar', answers: ["What's on my calendar today?", "What's on my schedule today?", "What's in my calendar today?", 'What do I have on my calendar today?', 'What do I have today?'] },
          { q: 'Mở nó ở thẻ mới.', hint: 'tab', answers: ['Open it in a new tab.', 'Open that in a new tab.', 'Open this in a new tab.'] },
          { q: 'Tìm email Hazel gửi hôm qua.', hint: 'send', answers: ['Find the email Hazel sent yesterday.', 'Find the email that Hazel sent yesterday.', 'Find the email from Hazel from yesterday.', 'Find the email Hazel sent me yesterday.', "Find yesterday's email from Hazel.", 'Find the email that Hazel sent me yesterday.'] },
          { q: 'Chỉ cho mình xem ba cái đầu.', hint: 'only, first', answers: ['Show me only the first three.', 'Only show me the first three.', 'Just show me the first three.', 'Show me just the first three.', 'Show me only the first 3.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd1-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Tìm', spell: 'Find the message I sent this morning.', answer: 'Find the message I sent this morning.' },
          { label: 'Lọc', spell: 'Show me only the emails with a file attached.', answer: 'Show me only the emails with a file attached.' },
          { label: 'Nhắc', spell: 'Remind me to save my work before lunch.', answer: 'Remind me to save my work before lunch.' },
          { label: 'Để chỗ', spell: 'Put them on the left side of the screen.', answer: 'Put them on the left side of the screen.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 2: **sửa đúng chỗ**. Đọc cho máy viết một email, rồi bảo nó đổi một chữ mà không đụng phần còn lại.'] },
    ],
  },
];
