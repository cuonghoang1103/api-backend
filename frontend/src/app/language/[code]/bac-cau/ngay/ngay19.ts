/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 19: quay một video 60 giây. Mở bằng câu hỏi, một ý, kết; vấp thì nói lại câu đó rồi đi tiếp.
 * Ghép Ngày 1 (chào kênh), Ngày 6 (hôm nay làm gì), Ngày 16 (các bước) và Ngày 18 (lý do, hỏi người xem).
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd19-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_19: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd19-nghe',
    kind: 'listening',
    title: 'Nghe: Quân quay video đầu tiên',
    goal: 'Nghe một buổi quay có vấp, có sửa, và nhận ra người ta nói lại một câu thế nào.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói ý kiến của Ngày 18 trong **30 giây**, có một lý do và một ví dụ.',
          'Cuối bài hôm nay bạn có **một video 60 giây**. Không cần đăng. Quay cho mình xem là đủ.',
          'Kỹ năng chính không phải là nói không vấp. Kỹ năng chính là **vấp xong vẫn nói tiếp được**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['video-camera', 'desktop-computer', 'clapper-board', 'light-bulb'],
        caption: 'Tối thứ Năm ở tiệm sửa máy tính. **Quân** muốn làm một video về cách giữ tệp cho khỏi mất. **Vy** cầm máy quay.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm số lần Quân phải nói lại. **Lượt 2**: **1×**, chú ý lời nhắc của Vy. **Lượt 3**: mở lời thoại, đọc theo phần của Quân.' },
      {
        t: 'listen',
        id: 'bcd19-nghe-canh',
        title: "Quân's first video",
        note: 'Vy khuyên Quân làm gì khi nói vấp?',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: 'Ready? Look at the camera, not at your notes.', vi: 'Sẵn sàng chưa? Nhìn vào máy quay nhé, đừng nhìn giấy.' },
          { who: 'Quân', voice: 'us-nam', text: 'OK. Are we recording?', vi: 'Được. Đang quay chưa?' },
          { who: 'Vy', voice: 'us-nu', text: 'Yes. Three, two, one, go!', vi: 'Rồi. Ba, hai, một, bắt đầu!' },
          { who: 'Quân', voice: 'us-nam', text: 'Did you know you can lose all your photos in one second? Hi, I\'m Quân, and I fix phones. No, sorry, computers! Let me start over.', vi: 'Bạn có biết mình có thể mất hết ảnh trong một giây không? Chào bạn, mình là Quân, mình sửa điện thoại. À không, xin lỗi, máy tính! Để mình làm lại từ đầu.' },
          { who: 'Vy', voice: 'us-nu', text: "No, no, keep going! Just say that sentence again. We can cut that part later.", vi: 'Không không, nói tiếp đi! Chỉ cần nói lại câu đó thôi. Đoạn kia lát mình cắt.' },
          { who: 'Quân', voice: 'us-nam', text: "OK. Hi, I'm Quân, and I fix computers. Today, one simple tip: save your files in two places.", vi: 'Được. Chào bạn, mình là Quân, mình sửa máy tính. Hôm nay có một mẹo đơn giản: lưu tệp ở hai nơi.' },
          { who: 'Vy', voice: 'us-nu', text: "Good, but you're speaking too fast. Slow down a little.", vi: 'Tốt, nhưng bạn nói nhanh quá. Chậm lại chút.' },
          { who: 'Quân', voice: 'us-nam', text: "First, copy your files to a small drive. Next, put them online, too. That's all!", vi: 'Đầu tiên, chép tệp vào một ổ nhỏ. Tiếp theo, để chúng lên mạng nữa. Xong rồi!' },
          { who: 'Quân', voice: 'us-nam', text: 'If this helped, share it with a friend. Thanks for watching!', vi: 'Nếu thấy có ích thì gửi cho một người bạn nhé. Cảm ơn đã xem!' },
          { who: 'Quân', voice: 'us-nam', text: 'So, how was that?', vi: 'Sao, được không?' },
          { who: 'Vy', voice: 'us-nu', text: "Really good! Let's do one more take, and this time, smile!", vi: 'Tốt lắm! Quay thêm một lần nữa nhé, và lần này thì cười lên!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd19-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vy nhắc Quân nhìn vào đâu?', options: ['Vào giấy ghi chú', 'Vào máy quay', 'Vào màn hình máy tính', 'Vào Vy'], correct: 1, why: '"**Look at the camera**, not at your notes."' },
          { q: 'Quân mở video bằng gì?', options: ['Một câu hỏi cho người xem', 'Một bài hát ngắn vui tai', 'Tên và địa chỉ cửa tiệm', 'Lời cảm ơn khách quen'], correct: 0, why: '"**Did you know** you can lose all your photos…?"' },
          { q: 'Khi Quân nói vấp, Vy khuyên gì?', options: ['Nghỉ mười phút', 'Quay lại hôm khác', 'Đọc từ giấy ra', 'Chỉ nói lại câu đó'], correct: 3, why: '"Just **say that sentence again**. We can cut that part later."' },
          { q: 'Mẹo của Quân là gì?', options: ['Mua máy mới', 'Xoá bớt ảnh cũ', 'Lưu tệp ở hai nơi', 'Tắt máy mỗi tối'], correct: 2, why: '"**Save your files in two places**."' },
          { q: 'Lần quay sau Quân cần làm gì?', options: ['Cười lên', 'Nói to hơn', 'Đổi áo khác', 'Nói dài hơn'], correct: 0, why: '"This time, **smile**!"' },
        ],
      },
      { t: 'h', text: '2. Nghe chỗ sửa lời' },
      {
        t: 'table',
        head: ['Lúc vấp', 'Nói', 'Rồi làm gì'],
        rows: [
          ['Sai một từ', 'Sorry, …', 'Nói lại đúng **từ đó**, đi tiếp luôn.'],
          ['Hỏng cả câu', 'Let me say that again.', '**Nghỉ hai giây**, nói lại từ đầu câu. Khoảng nghỉ giúp bạn cắt dễ.'],
          ['Quên ý', 'So, …', 'Nhìn từ khoá, thở, nói câu tiếp theo.'],
          ['Hỏng từ đầu', 'Let me start over.', 'Để dành cho lúc thật cần. Quay lại hoài thì mệt và càng run.'],
        ],
      },
      {
        t: 'dictation',
        id: 'bcd19-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đang quay chưa', spell: 'Are we recording?', answer: 'Are we recording?' },
          { label: 'Nói lại', spell: 'Just say that sentence again.', answer: 'Just say that sentence again.' },
          { label: 'Chậm lại', spell: 'Slow down a little.', answer: 'Slow down a little.' },
          { label: 'Lời kết', spell: 'If this helped, share it with a friend.', answer: 'If this helped, share it with a friend.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd19-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: mở, vấp, đi tiếp, kết',
    goal: 'Nói trôi 12 cụm câu khi quay: gây chú ý lúc mở, sửa lời giữa chừng và kết trong một câu.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Đứng lên khi tập bài này. Giọng sẽ rõ hơn lúc ngồi.', 'Nói câu nào thì **nhìn vào ống kính** câu đó. Dán một mẩu giấy có mũi tên cạnh ống kính cho dễ nhớ.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Did you know …?', pos: 'mẫu', ipa: '/ˌdɪd jə ˈnoʊ/', vi: 'Bạn có biết là…?', ex: 'Did you know you can type with your voice?', exVi: 'Bạn có biết là mình gõ chữ bằng giọng nói được không?', more: 'Câu mở gây chú ý. Sau know là một câu thường, không đảo.' },
          { w: 'Are we recording?', pos: 'câu', ipa: '/ər ˌwiː rɪˈkɔːrdɪŋ/', vi: 'Đang quay chưa?', ex: 'Wait, are we recording?', exVi: 'Khoan, đang quay chưa?', more: 'Tự quay một mình: **Am I recording?**' },
          { w: 'Look at the camera.', pos: 'câu', ipa: '/ˌlʊk ət ðə ˈkæmrə/', vi: 'Nhìn vào máy quay.', ex: 'Look at the camera and smile.', exVi: 'Nhìn vào máy quay và cười lên.' },
          { w: 'Let me say that again.', pos: 'câu', ipa: '/ˌlet mi ˈseɪ ˌðæt əˌɡen/', vi: 'Để mình nói lại câu đó.', ex: 'Sorry, let me say that again.', exVi: 'Xin lỗi, để mình nói lại câu đó.', more: 'Dùng cả lúc họp hay dạy học, không riêng khi quay.' },
          { w: 'Let me start over.', pos: 'câu', ipa: '/ˌlet mi ˌstɑːrt ˈoʊvər/', vi: 'Để mình làm lại từ đầu.', ex: "That wasn't clear. Let me start over.", exVi: 'Câu đó chưa rõ. Để mình làm lại từ đầu.', more: 'Người Anh thường nói **start again**.' },
          { w: 'Keep going.', pos: 'câu', ipa: '/ˌkiːp ˈɡoʊɪŋ/', vi: 'Cứ tiếp tục đi.', ex: "You're doing great. Keep going.", exVi: 'Bạn làm tốt lắm. Cứ tiếp tục đi.' },
          { w: "You're speaking too fast.", pos: 'câu', ipa: '/jər ˌspiːkɪŋ ˌtuː ˈfæst/', vi: 'Bạn nói nhanh quá.', ex: "Sorry, you're speaking too fast for me.", exVi: 'Xin lỗi, bạn nói nhanh quá, mình không theo kịp.', more: 'Thêm **for me** thì nhẹ hơn: lỗi ở tai mình, không ở bạn.' },
          { w: 'Slow down a little.', pos: 'câu', ipa: '/ˌsloʊ ˈdaʊn ə ˌlɪtl/', vi: 'Chậm lại chút.', ex: 'Slow down a little at the end.', exVi: 'Tới đoạn cuối thì chậm lại chút.' },
          { w: 'We can cut that part.', pos: 'câu', ipa: '/wi kən ˈkʌt ˌðæt ˌpɑːrt/', vi: 'Mình cắt đoạn đó được.', ex: "Don't worry. We can cut that part.", exVi: 'Đừng lo. Mình cắt đoạn đó được.' },
          { w: 'one more take', pos: 'cụm', ipa: '/ˌwʌn ˌmɔːr ˈteɪk/', vi: 'thêm một lần quay nữa', ex: "Let's do one more take.", exVi: 'Mình quay thêm một lần nữa nhé.', more: 'take ở đây là danh từ: một lần quay.' },
          { w: 'If this helped, …', pos: 'mẫu', ipa: '/ɪf ˌðɪs ˈhelpt/', vi: 'Nếu thấy có ích thì…', ex: 'If this helped, share it with a friend.', exVi: 'Nếu thấy có ích thì gửi cho một người bạn nhé.', more: 'Chỉ xin người xem **một việc**. Xin ba việc thì họ không làm việc nào.' },
          { w: 'How was that?', pos: 'câu', ipa: '/ˌhaʊ wəz ˈðæt/', vi: 'Vừa rồi được không?', ex: 'OK, how was that? Was I clear?', exVi: 'Rồi, vừa rồi được không? Mình nói rõ chứ?' },
        ],
      },
      { t: 'h', text: '2. Chỗ nghỉ trong một câu' },
      { t: 'p', text: 'Dấu **/** là chỗ nghỉ ngắn. Nghỉ theo cụm nghĩa, đừng nghỉ giữa **the** và danh từ. Từ in đậm nói rõ hơn.' },
      {
        t: 'examples',
        items: [
          { en: 'Did you **know** / you can lose all your **photos** / in **one second**?', vi: 'Bạn có biết / mình có thể mất hết ảnh / trong một giây không?' },
          { en: 'Today, / one simple **tip**: / save your files / in **two** places.', vi: 'Hôm nay, / một mẹo đơn giản: / lưu tệp / ở hai nơi.' },
          { en: 'If this **helped**, / share it with a **friend**.', vi: 'Nếu thấy có ích, / gửi cho một người bạn nhé.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd19-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **nối âm** trong câu ngắn và phụ âm cuối: **take, helped, cut**.',
        items: [
          { text: 'Are we recording?', ipa: 'ər wi rɪkɔːrdɪŋ', vi: 'động từ record nhấn âm sau; giọng lên ở cuối' },
          { text: 'Let me say that again.', ipa: 'let mi seɪ ðæt əɡen', vi: 'that‿again nối liền' },
          { text: 'We can cut that part.', ipa: 'wi kən kʌt ðæt pɑːrt', vi: 'can đọc nhẹ /kən/; sức vào cut' },
          { text: "Let's do one more take.", ipa: 'lets du wʌn mɔːr teɪk', vi: 'take có /k/ cuối' },
          { text: 'If this helped, share it.', ipa: 'ɪf ðɪs helpt ʃer ɪt', vi: 'helped: /pt/ ở cuối, một âm tiết' },
          { text: 'How was that?', ipa: 'haʊ wəz ðæt', vi: 'was lướt nhẹ, sức vào that' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Did you know + câu? (câu mở 5 giây đầu)',
            vi: 'Nói một điều người xem **chưa biết** hoặc **đang sợ**.',
            examples: [
              { en: 'Did you know your phone can read to you?', vi: 'Bạn có biết điện thoại đọc cho mình nghe được không?' },
              { en: 'Did you know this fruit grows on the river bank?', vi: 'Bạn có biết loại quả này mọc ở bờ sông không?' },
              { en: 'Did you know most people forget this step?', vi: 'Bạn có biết phần lớn mọi người quên bước này không?' },
            ],
          },
          {
            formula: 'Today, one simple … : …',
            vi: 'Một video 60 giây chỉ nên có **một** ý. Nói ý đó ra sớm.',
            examples: [
              { en: 'Today, one simple tip: turn off your phone at ten.', vi: 'Hôm nay, một mẹo đơn giản: tắt điện thoại lúc mười giờ.' },
              { en: 'Today, one simple dish: egg soup.', vi: 'Hôm nay, một món đơn giản: canh trứng.' },
              { en: 'Today, one simple word: enough.', vi: 'Hôm nay, một từ đơn giản: enough.' },
            ],
          },
          {
            formula: 'If this helped, + động từ …',
            vi: 'Kết bằng một lời nhờ.',
            examples: [
              { en: 'If this helped, tell a friend.', vi: 'Nếu thấy có ích thì kể cho một người bạn nhé.' },
              { en: 'If this helped, save the video for later.', vi: 'Nếu thấy có ích thì lưu video lại để xem sau.' },
              { en: 'If you have a question, leave a comment.', vi: 'Nếu có câu hỏi thì để lại bình luận.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd19-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'Did you know …? · Let me … again. · If this helped, …',
        items: [
          { q: 'Xin lỗi, để mình nói lại câu đó.', hint: 'let me', answers: ['Sorry, let me say that again.', 'Sorry, let me repeat that.', "I'm sorry, let me say that again.", 'Sorry, let me say it again.', "Sorry, I'll say that again.", 'Sorry, let me say that sentence again.', 'Sorry. Let me say that again.'], why: 'Let me **say that again**.' },
          { q: 'Mình quay thêm một lần nữa nhé.', hint: "let's, take", answers: ["Let's do one more take.", "Let's do another take.", "Let's try one more take.", "Let's film one more time.", "Let's film it one more time.", "Let's film it again.", "Let's record it one more time.", "Let's record one more time.", "Let's shoot one more take."], why: 'one more **take**' },
          { q: 'Bạn nói nhanh quá.', hint: 'speak', answers: ["You're speaking too fast.", "You're talking too fast.", 'You speak too fast.', 'You talk too fast.', "You're speaking too quickly.", "You're talking too quickly.", "You're speaking so fast.", "You're speaking very fast."], why: '**too fast** = nhanh quá mức' },
          { q: 'Nếu thấy có ích thì gửi cho một người bạn nhé.', hint: 'help, share', answers: ['If this helped, share it with a friend.', 'If this helped you, share it with a friend.', 'If it helped, share it with a friend.', 'If this helps, share it with a friend.', 'If this helped, please share it with a friend.', 'If this was helpful, share it with a friend.', 'If this helped, send it to a friend.', 'If you found this helpful, share it with a friend.', 'If this video helped, share it with a friend.', 'If this video helped you, share it with a friend.', 'If this is useful, share it with a friend.', 'If this was useful, share it with a friend.'], why: 'share it **with** a friend' },
          { q: 'Bạn có biết điện thoại nghe được bạn nói không?', hint: 'know, hear you', answers: ['Did you know your phone can hear you?', 'Did you know that your phone can hear you?', 'Do you know your phone can hear you?', 'Do you know that your phone can hear you?', 'Did you know the phone can hear you?', 'Did you know phones can hear you?'], why: '**Did you know** + câu thường' },
          { q: 'Đừng lo, mình cắt đoạn đó được.', hint: 'cut, part', answers: ["Don't worry, we can cut that part.", "Don't worry, I can cut that part.", "Don't worry. We can cut that part.", "Don't worry. I can cut that part.", "Don't worry, we can cut that.", "Don't worry, we can cut that part out.", "Don't worry, I can cut that part out.", "No worries, we can cut that part."], why: 'cut **that part**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Did you know can you type with your voice?~~ → **Did you know you can type with your voice?**',
          '~~Look the camera.~~ → **Look at the camera.**',
          '~~Share it for your friend.~~ → **Share it with your friend.**',
          'Mở đầu bằng "Sorry, my English is bad" thì người xem chỉ còn chú ý lỗi. Bỏ câu đó, vào thẳng ý.',
          'Đọc từng chữ trong giấy làm giọng phẳng và mắt liếc. Chỉ ghi **từ khoá**, mỗi ý một từ.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — QUAY ═══════════ */
  {
    id: 'bcd19-tu-noi',
    kind: 'speaking',
    title: 'Trả lời khi máy đang chạy & quay 60 giây',
    goal: 'Đáp ngay 5 câu trong lúc quay, rồi quay một video 60 giây với một ý, vấp thì nói lại.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Chuẩn bị trong một phút: đặt điện thoại ngang tầm mắt, mặt hướng ra chỗ sáng, tắt quạt.', 'Quay **tối đa ba lần**, rồi giữ lần tốt nhất. Lần thứ mười hiếm khi hay hơn lần thứ ba.'] },
      { t: 'h', text: '1. Năm câu của người cầm máy' },
      { t: 'p', text: 'Bạn đang đứng trước máy quay, bạn của bạn cầm máy. Đừng mở lời thoại. Nghe một câu, dừng, đáp ngay.' },
      {
        t: 'listen',
        id: 'bcd19-hoi-bat-ngo',
        title: 'Behind the camera',
        note: 'Đáp ngắn thôi. Máy đang chạy.',
        lines: [
          { who: '1', voice: 'us-nu', text: 'Are you ready?', vi: 'Bạn sẵn sàng chưa?' },
          { who: '2', voice: 'uk-nam', text: "What's your video about?", vi: 'Video của bạn nói về gì?' },
          { who: '3', voice: 'us-nam', text: "Sorry, I didn't catch the last part.", vi: 'Xin lỗi, đoạn cuối mình nghe không kịp.' },
          { who: '4', voice: 'uk-nu', text: 'You were a bit too fast at the end.', vi: 'Đoạn cuối bạn nói hơi nhanh.' },
          { who: '5', voice: 'uk-nam', text: 'Who is this video for?', vi: 'Video này dành cho ai?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd19-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, I read it.', 'Almost. Give me a second.', 'I was ready last week.'], correct: 1, why: '**Almost** = gần xong. Đáp thế là đủ.' },
          { q: 'Câu số 2', options: ['How to keep your files safe.', "It's about one minute long.", 'I bought it on Monday.'], correct: 0, why: '"What … **about**?" hỏi nội dung. Câu giữa là độ dài.' },
          { q: 'Câu số 3', options: ['The last part is over there.', 'Yes, you caught it well.', 'OK, let me say that again.'], correct: 2, why: 'Người ta nghe hụt: **Let me say that again.**' },
          { q: 'Câu số 4', options: ["Thanks. I'll slow down.", 'Yes, I like fast videos.', 'No, you are fast.'], correct: 0, why: 'Nhận góp ý gọn: cảm ơn, rồi nói mình sẽ làm gì.' },
          { q: 'Câu số 5', options: ['It was made by my friend.', "It's for new students.", 'I sent it to you.'], correct: 1, why: '"Who … **for**?" hỏi người xem.' },
        ],
      },
      { t: 'h', text: '2. Video 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung 60 giây',
        steps: [
          { label: '0–5 giây: câu mở', sub: 'Did you know …?' },
          { label: '5–10 giây: mình là ai', sub: "Hi, I'm …, and I …" },
          { label: '10–15 giây: một ý', sub: 'Today, one simple …' },
          { label: '15–50 giây: làm hoặc giải thích', sub: 'First, … Next, … For example, …' },
          { label: '50–60 giây: kết', sub: 'If this helped, … See you next time!' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Video 60 giây của Vy, có một chỗ vấp',
        lines: [
          { who: 'Vy', role: 'a', text: 'Did you know you can cook good soup in ten minutes?', vi: 'Bạn có biết mình nấu được một món canh ngon trong mười phút không?' },
          { who: 'Vy', role: 'a', text: "Hi, I'm Vy, and I make short food videos in Can Tho. Today, one simple dish: egg and tomato soup.", vi: 'Chào bạn, mình là Vy, mình làm video ngắn về đồ ăn ở Cần Thơ. Hôm nay, một món đơn giản: canh cà chua trứng.' },
          { who: 'Vy', role: 'a', text: 'First, cut two tomatoes and cook them for three minutes. Next, add two… sorry, let me say that again. Next, add three cups of water.', vi: 'Đầu tiên, cắt hai quả cà chua và nấu ba phút. Tiếp theo, thêm hai… xin lỗi, để mình nói lại. Tiếp theo, thêm ba cốc nước.' },
          { who: 'Vy', role: 'a', text: "When the water is hot, add two eggs slowly. Don't walk away! I did that once, and it was a mess.", vi: 'Khi nước nóng, cho hai quả trứng vào từ từ. Đừng bỏ đi đâu nhé! Có lần mình bỏ đi và bếp thành một bãi chiến trường.' },
          { who: 'Vy', role: 'a', text: 'Last, add a little salt. That\'s it! For me, it\'s the best dish on a rainy day.', vi: 'Cuối cùng, thêm chút muối. Thế là xong! Với mình, đây là món ngon nhất cho ngày mưa.' },
          { who: 'Vy', role: 'a', text: 'If this helped, share it with a friend. See you next time!', vi: 'Nếu thấy có ích thì gửi cho một người bạn nhé. Hẹn gặp lại!' },
        ],
      },
      {
        t: 'note',
        title: 'Bốn bước quay',
        items: [
          '**Ghi năm từ khoá** ra giấy, mỗi ô trong khung trên một từ. Không viết cả câu.',
          '**Lần 1**: nói cho hết, vấp cũng đi tiếp. Mục tiêu là tới được câu kết.',
          '**Lần 2**: vấp câu nào thì nghỉ hai giây, nói lại đúng câu đó.',
          '**Xem lại một lần**, chỉ tự hỏi ba điều: nghe rõ không, có đúng một ý không, có nhìn vào ống kính không. Đạt cả ba là xong.',
        ],
      },
      {
        t: 'speak',
        id: 'bcd19-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Record a 60-second video about one simple tip. Start with a question for your viewers.',
          'You made a mistake in the middle of your video. What do you say, and what do you do next?',
          'Finish your video. Say thank you, and ask your viewers to do one thing.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ máy phụ quay' },
      { t: 'p', text: 'Mấy câu này dùng với trợ lý giọng nói trên điện thoại hoặc trợ lý AI. Tên lệnh mỗi máy có thể khác nhau chút ít.' },
      {
        t: 'examples',
        items: [
          { en: 'Set a timer for sixty seconds.', vi: 'Hẹn giờ sáu mươi giây.' },
          { en: 'Write five key words for this video, not full sentences.', vi: 'Viết năm từ khoá cho video này, không viết cả câu.' },
          { en: 'Listen to this and tell me one thing to fix.', vi: 'Nghe đoạn này rồi chỉ cho mình một chỗ cần sửa.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd19-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 19',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 1, 5, 6 và Ngày 16 tới Ngày 18.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd19-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Mở video bằng câu hỏi:', options: ['Did you know can phones hear you?', 'Did you know your phone can hear you?', 'Did you knew your phone can hear you?'], correct: 1, why: 'Did you **know** + câu thường.' },
          { q: 'Nói hỏng một câu, bạn muốn nói lại:', options: ['Let me say that again.', 'Let me to say again that.', 'Let I say that again.'], correct: 0, why: 'Let **me say**' },
          { q: 'Nhắc bạn mình nhìn vào ống kính:', options: ['Look the camera.', 'Watch to the camera.', 'Look at the camera.'], correct: 2, why: 'look **at**' },
          { q: 'Nhờ người xem một việc:', options: ['If this helped, share it for a friend.', 'If this helped, share it with a friend.', 'If this helped, share a friend with it.'], correct: 1, why: 'share it **with** someone' },
          { q: '(Ôn Ngày 18) Nói lý do bạn thích sách:', options: ['I like books because I can go slowly.', 'I like books because of I can go slowly.', 'I like books so because I can go slowly.'], correct: 0, why: '**because** + câu' },
          { q: '(Ôn Ngày 16) Báo kết quả của một bước:', options: ["Click here, and you're see a menu.", 'Click here, and you seeing a menu.', "Click here, and you'll see a menu."], correct: 2, why: "and **you'll see**" },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd19-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "Let's do one more ___.", hint: 'một lần quay', answers: ['take', 'video'], why: 'one more **take**' },
          { q: "I can't follow you. Please slow ___.", hint: 'chậm lại', answers: ['down', 'down a little', 'down a bit'], why: 'slow **down**' },
          { q: "That's good! Keep ___.", hint: 'tiếp tục, dạng -ing', answers: ['going', 'talking', 'speaking', 'recording', 'filming'], why: 'Keep **going**: sau keep là V-ing.' },
          { q: 'That sentence was bad. We can ___ it later.', hint: 'cắt', answers: ['cut', 'cut out', 'edit', 'delete', 'fix'], why: '**cut** that part' },
          { q: "(Ôn Ngày 6) Today, I'm going to show you ___ to make soup.", hint: 'cách', answers: ['how'], why: 'show you **how** to' },
          { q: '(Ôn Ngày 17) I ___ filming when my phone rang.', hint: 'be, quá khứ', answers: ['was'], why: 'I **was** filming when…' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd19-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đang quay chưa?', hint: 'record', answers: ['Are we recording?', 'Are you recording?', 'Is it recording?', 'Are we filming?', 'Are we recording now?', 'Am I recording?', 'Are you filming?', 'Are we recording yet?'] },
          { q: 'Vừa rồi được không?', hint: 'how', answers: ['How was that?', 'How was it?', 'Was that OK?', 'Was that okay?', 'Was that good?', 'How did I do?'] },
          { q: '(Ôn Ngày 1) Chào mừng bạn đến với kênh của mình.', hint: 'welcome', answers: ['Welcome to my channel.', 'Hi, welcome to my channel.', 'Hello, welcome to my channel.', 'Welcome to our channel.'] },
          { q: '(Ôn Ngày 5) Cảm ơn đã xem. Hẹn gặp lại!', hint: 'watch, next time', answers: ['Thanks for watching. See you next time!', 'Thank you for watching. See you next time!', 'Thanks for watching, see you next time!', 'Thank you for watching, see you next time!', 'Thanks for watching. See you again!', 'Thanks for watching. See you later!', 'Thanks for watching. See you soon!', 'Thanks for watching and see you next time!', 'Thank you for watching and see you next time!'] },
          { q: '(Ôn Ngày 18) Với mình thì đây là lý do chính.', hint: 'reason', answers: ['For me, this is the main reason.', 'This is the main reason for me.', "For me, that's the main reason.", "That's the main reason for me.", "For me, it's the main reason."] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd19-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Câu mở', spell: 'Did you know you can type with your voice?', answer: 'Did you know you can type with your voice?' },
          { label: 'Một ý', spell: 'Today, one simple tip.', answer: 'Today, one simple tip.' },
          { label: 'Cắt', spell: "Don't worry, we can cut that part.", answer: "Don't worry, we can cut that part.", alt: ['Do not worry, we can cut that part.'] },
          { label: 'Nhanh quá', spell: "You're speaking too fast for me.", answer: "You're speaking too fast for me.", alt: ['You are speaking too fast for me.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 20 là **buổi cuối**: sáu câu hỏi bất ngờ và bài nói 2 phút. Tối nay nghe lại bản ghi âm Ngày 1 của bạn, nếu còn giữ.'] },
    ],
  },
];
