/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 4: nói lại khi máy hiểu sai, và kiểm tra chặng 1 (Ngày 1–4).
 * Giao tiếp Ngày 2 đánh vần tên cho người, Ngày 29 gỡ hiểu lầm; ngày này sửa một từ sai thật nhanh bằng trọng âm tương phản.
 * Khuôn: listening · conversation · speaking · review. Mọi id bắt đầu `lhd4-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_4: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd4-nghe',
    kind: 'listening',
    title: 'Nghe: mười lăm, không phải năm mươi',
    goal: 'Nghe một người sửa ba chỗ máy hiểu sai và nhận ra từ nào được nhấn.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: dừng, hoàn tác, rồi giao lại một việc trong **20 giây**.',
          'Hôm nay bạn sửa được chỗ máy **nghe sai** hoặc **hiểu sai** bằng một câu ngắn.',
          'Nói to hơn thường không giúp được gì. **Nói khác đi** hoặc **nhấn đúng từ sai** thì được.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['robot', 'calendar', 'alarm-clock', 'thinking-face'],
        caption: '**Diễm** nhờ **trợ lý** đặt một cuộc gọi với Hazel. Quán cà phê hơi ồn, và trợ lý nghe nhầm mấy chỗ.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm số lần Diễm phải sửa. **Lượt 2**: **1×**, nghe từ nào cô **nhấn mạnh**. **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd4-nghe-canh',
        title: 'I said fifteen',
        note: 'Cuộc gọi cuối cùng được đặt lúc mấy giờ, với ai, bao lâu?',
        lines: [
          { who: 'Diễm', voice: 'us-nu', text: 'Set up a call with Hazel on Tuesday at four fifteen.', vi: 'Đặt một cuộc gọi với Hazel thứ Ba lúc bốn giờ mười lăm.' },
          { who: 'Assistant', voice: 'us-nam', text: 'A call with Hazel on Tuesday at four fifty. Is that right?', vi: 'Cuộc gọi với Hazel thứ Ba lúc bốn giờ năm mươi. Đúng chưa?' },
          { who: 'Diễm', voice: 'us-nu', text: 'No, I said fifteen, not fifty. One five.', vi: 'Không, mình nói mười lăm, không phải năm mươi. Một, năm.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Four fifteen. How long is the call?', vi: 'Bốn giờ mười lăm. Cuộc gọi dài bao lâu?' },
          { who: 'Diễm', voice: 'us-nu', text: 'Half an hour. And add Gavin.', vi: 'Nửa tiếng. Và thêm Gavin.' },
          { who: 'Assistant', voice: 'us-nam', text: 'I added Kevin Brown.', vi: 'Tôi đã thêm Kevin Brown.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Not Kevin. Gavin, with a G. G as in green.', vi: 'Không phải Kevin. Gavin, chữ G. G trong green.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Gavin, with a G. I am sending the invitation to the whole team.', vi: 'Gavin, chữ G. Tôi đang gửi lời mời cho cả nhóm.' },
          { who: 'Diễm', voice: 'us-nu', text: "Stop! That's not what I asked for. Only Hazel and Gavin, nobody else. Say it back to me.", vi: 'Dừng! Mình đâu có bảo vậy. Chỉ Hazel và Gavin thôi, không ai khác. Nhắc lại cho mình nghe.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Tuesday, four fifteen, thirty minutes, with Hazel and Gavin only.', vi: 'Thứ Ba, bốn giờ mười lăm, ba mươi phút, chỉ với Hazel và Gavin.' },
          { who: 'Diễm', voice: 'us-nu', text: "Yes, that's it. Go ahead.", vi: 'Ừ, đúng rồi đấy. Làm đi.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd4-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Cuộc gọi bắt đầu lúc mấy giờ?', options: ['Bốn giờ', 'Bốn giờ mười lăm', 'Bốn giờ rưỡi', 'Bốn giờ năm mươi'], correct: 1, why: '"I said **fifteen**, not fifty. One five."' },
          { q: 'Diễm sửa tên Kevin bằng cách nào?', options: ['Nói tên thật to', 'Đọc cả họ và tên', 'Đọc email của Gavin', 'Nói chữ cái đầu'], correct: 3, why: '"Gavin, **with a G**. G as in green."' },
          { q: 'Vì sao cô bảo dừng?', options: ['Máy định mời cả nhóm', 'Máy định xoá lịch', 'Máy đặt nhầm ngày', 'Máy gọi cho Hazel ngay'], correct: 0, why: '"I am sending the invitation to **the whole team**."' },
          { q: 'Trước khi đồng ý, cô bắt máy làm gì?', options: ['Gửi thử cho cô', 'Viết ra giấy', 'Nhắc lại tất cả', 'Hỏi Hazel trước'], correct: 2, why: '"**Say it back to me**."' },
          { q: 'Cuộc gọi dài bao lâu?', options: ['Ba mươi phút', 'Mười lăm phút', 'Một tiếng', 'Mười ba phút'], correct: 0, why: '"**Half an hour**" = thirty minutes.' },
        ],
      },
      { t: 'h', text: '2. Nhấn đúng từ sai' },
      {
        t: 'table',
        head: ['Máy hiểu', 'Bạn nói (in đậm = nhấn)', 'Vì sao'],
        rows: [
          ['fifty', 'I said fif**TEEN**, not **FIF**ty.', '-teen nhấn sau, -ty nhấn trước'],
          ['Kevin', '**G**avin, not **K**evin.', 'Nhấn đúng âm khác nhau'],
          ['cả nhóm', '**Only** Hazel and Gavin.', 'Nhấn từ giới hạn'],
          ['tệp cũ', 'The **new** one, not the **old** one.', 'Nhấn hai từ đối nhau'],
        ],
        caption: 'Số vẫn nhầm thì đọc từng chữ số: fifteen = **one five**, fifty = **five zero**. Cách này dùng được cả khi gọi điện.',
      },
      {
        t: 'dictation',
        id: 'lhd4-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Số', spell: 'I said fifteen, not fifty.', answer: 'I said fifteen, not fifty.', alt: ['I said 15, not 50.'] },
          { label: 'Không phải vậy', spell: "That's not what I asked for.", answer: "That's not what I asked for.", alt: ['That is not what I asked for.'] },
          { label: 'Chỉ', spell: 'Only Hazel and Gavin, nobody else.', answer: 'Only Hazel and Gavin, nobody else.' },
          { label: 'Nhắc lại', spell: 'Say it back to me.', answer: 'Say it back to me.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd4-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: A, không phải B',
    goal: 'Nói trôi 12 cụm câu sửa hiểu lầm, nhấn đúng từ đối nhau.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Thử theo thứ tự: **nói lại chậm → đổi từ khác → đánh vần hoặc đọc từng số**. Ba lần không được thì gõ tay.', 'Giữ giọng bình thường. Gào lên làm âm méo đi, máy càng khó nhận.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'I said …, not …', pos: 'mẫu', ipa: '/aɪ ˈsed … ˈnɑːt/', vi: 'Mình nói …, không phải …', ex: 'I said Tuesday, not Thursday.', exVi: 'Mình nói thứ Ba, không phải thứ Năm.', more: 'Nhấn hai từ đối nhau. Với người thì mềm hơn: Sorry, I meant Tuesday.' },
          { w: 'I meant the other one.', pos: 'câu', ipa: '/aɪ ˌment ði ˈʌðər ˌwʌn/', vi: 'Ý mình là cái kia.', ex: 'No, I meant the other one, on the right.', exVi: 'Không, ý mình là cái kia, bên phải.', more: 'mean → **meant** /ment/, nguyên âm ngắn lại.' },
          { w: "That's not what I asked for.", pos: 'câu', ipa: '/ˌðæts ˈnɑːt wʌt aɪ ˈæskt fɔːr/', vi: 'Mình đâu có bảo vậy.', ex: "That's not what I asked for. I need the short version.", exVi: 'Mình đâu có bảo vậy. Mình cần bản ngắn.', more: 'Nói với máy thì được. Với người nghe hơi gắt, nên đổi thành "I think I wasn\'t clear."' },
          { w: 'Say it back to me.', pos: 'câu', ipa: '/ˌseɪ ɪt ˈbæk tə ˌmiː/', vi: 'Nhắc lại cho mình nghe.', ex: 'Say it back to me before you start.', exVi: 'Nhắc lại cho mình nghe trước khi bắt đầu.' },
          { w: 'with a G, not a K', pos: 'cụm', ipa: '/wɪð ə ˈdʒiː ˌnɑːt ə ˈkeɪ/', vi: 'chữ G, không phải chữ K', ex: "It's Gavin, with a G, not a K.", exVi: 'Là Gavin, chữ G, không phải chữ K.', more: 'Chữ cái đọc bắt đầu bằng nguyên âm thì dùng **an**: with an S, an F, an M.' },
          { w: 'G as in green', pos: 'cụm', ipa: '/ˈdʒiː əz ɪn ˌɡriːn/', vi: 'G trong green', ex: 'G as in green, B as in blue.', exVi: 'G trong green, B trong blue.', more: 'Chọn từ quen, bắt đầu rõ bằng chữ đó.' },
          { w: 'Only this one, nothing else.', pos: 'câu', ipa: '/ˌoʊnli ˈðɪs ˌwʌn ˌnʌθɪŋ ˈels/', vi: 'Chỉ cái này thôi, không gì khác.', ex: 'Delete only this one, nothing else.', exVi: 'Chỉ xoá cái này thôi, không gì khác.', more: 'Người thì **nobody else**, chỗ thì **nowhere else**.' },
          { w: 'Forget the last part.', pos: 'câu', ipa: '/fərˌɡet ðə ˈlæst ˌpɑːrt/', vi: 'Bỏ phần vừa rồi đi.', ex: 'Forget the last part. Just send the first photo.', exVi: 'Bỏ phần vừa rồi đi. Chỉ gửi tấm đầu.' },
          { w: 'Close, but not quite.', pos: 'câu', ipa: '/ˈkloʊs bət ˌnɑːt ˈkwaɪt/', vi: 'Gần đúng, nhưng chưa hẳn.', ex: 'Close, but not quite. The date is still wrong.', exVi: 'Gần đúng, nhưng chưa hẳn. Ngày vẫn sai.', more: 'close (gần) đọc /kloʊs/; close (đóng) đọc /kloʊz/.' },
          { w: "Yes, that's the one.", pos: 'câu', ipa: '/ˈjes ˌðæts ðə ˈwʌn/', vi: 'Ừ, đúng cái đó.', ex: "Yes, that's the one. Open it.", exVi: 'Ừ, đúng cái đó. Mở ra đi.' },
          { w: 'Let me say that differently.', pos: 'câu', ipa: '/ˌlet mi ˌseɪ ðæt ˈdɪfrəntli/', vi: 'Để mình nói cách khác.', ex: 'Let me say that differently. Show me the newest file.', exVi: 'Để mình nói cách khác. Cho mình xem tệp mới nhất.' },
          { w: 'You got the name wrong.', pos: 'câu', ipa: '/jə ˌɡɑːt ðə ˈneɪm ˌrɔːŋ/', vi: 'Bạn ghi sai tên rồi.', ex: 'You got the name wrong. It has two Ns.', exVi: 'Bạn ghi sai tên rồi. Có hai chữ N.', more: 'get something **wrong / right**. Dùng được cho số, ngày, địa chỉ.' },
        ],
      },
      { t: 'h', text: '2. Cặp dễ nhầm và cách gỡ' },
      {
        t: 'table',
        head: ['Dễ nhầm', 'Gỡ bằng'],
        rows: [
          ['thirteen / thirty', 'one three / three zero'],
          ['Tuesday / Thursday', 'the day after Monday / the day before Friday'],
          ['can / can\'t', 'I **can** do it. / I **cannot** do it.'],
          ['B / P / D / V', 'B as in boy, P as in paper, D as in day, V as in video'],
          ['last / next', 'nói ngày cụ thể: the ninth of June'],
        ],
        caption: 'Mẹo chung: **đừng lặp y nguyên**, thêm một thông tin thứ hai để máy (hoặc người) tự đối chiếu.',
      },
      {
        t: 'phatam',
        id: 'lhd4-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **-teen** dài và nhấn, **-ty** ngắn và lướt; **meant** /ment/, **asked** /æskt/.',
        items: [
          { text: 'I said fifteen, not fifty.', ipa: 'aɪ sed fɪftiːn nɑːt fɪfti', vi: 'fifteen kéo dài âm sau, có /n/ cuối' },
          { text: 'I meant the other one.', ipa: 'aɪ ment ði ʌðər wʌn', vi: 'meant vần với went' },
          { text: "That's not what I asked for.", ipa: 'ðæts nɑːt wʌt aɪ æskt fɔːr', vi: 'asked: /skt/, nhiều người Mỹ nói gọn /æst/' },
          { text: 'Only this one, nothing else.', ipa: 'oʊnli ðɪs wʌn nʌθɪŋ els', vi: 'nothing có /θ/; else có /ls/' },
          { text: 'Close, but not quite.', ipa: 'kloʊs bət nɑːt kwaɪt', vi: 'close kết thúc bằng /s/; quite khác quiet' },
          { text: 'Say it back to me.', ipa: 'seɪ ɪt bæk tə mi', vi: 'say‿it nối liền' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'I said A, not B. + một thông tin thêm.',
            vi: 'Sửa nghe nhầm.',
            examples: [
              { en: 'I said thirty, not thirteen. Three zero.', vi: 'Mình nói ba mươi, không phải mười ba. Ba, không.' },
              { en: 'I said "copy", not "coffee". Copy the file.', vi: 'Mình nói "copy", không phải "coffee". Chép tệp ấy.' },
              { en: 'I said tomorrow, not today.', vi: 'Mình nói ngày mai, không phải hôm nay.' },
            ],
          },
          {
            formula: 'I meant + thứ đúng.',
            vi: 'Sửa hiểu nhầm, kể cả khi chính mình nói sai.',
            examples: [
              { en: 'Sorry, I meant the photo, not the video.', vi: 'Xin lỗi, ý mình là ảnh, không phải video.' },
              { en: 'I meant next Monday, the twelfth.', vi: 'Ý mình là thứ Hai tuần sau, ngày mười hai.' },
              { en: 'I meant the file on my desktop.', vi: 'Ý mình là tệp trên màn hình chính.' },
            ],
          },
          {
            formula: 'Only …, nothing / nobody else.',
            vi: 'Khoanh phạm vi cho khỏi làm quá.',
            examples: [
              { en: 'Change only the price, nothing else.', vi: 'Chỉ đổi giá, không gì khác.' },
              { en: 'Send it only to Gavin, nobody else.', vi: 'Chỉ gửi cho Gavin, không ai khác.' },
              { en: 'Look only in this folder, nowhere else.', vi: 'Chỉ tìm trong thư mục này, không chỗ nào khác.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd4-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'I said A, not B · I meant … · only …, nothing else',
        items: [
          { q: 'Mình nói bốn mươi, không phải mười bốn.', hint: 'say', answers: ['I said forty, not fourteen.', 'I said 40, not 14.'], why: 'I **said** A, **not** B' },
          { q: 'Ý mình là cái màu xanh dương.', hint: 'mean, blue', answers: ['I meant the blue one.', 'I mean the blue one.', 'What I meant was the blue one.'], why: 'mean → **meant**' },
          { q: 'Chỉ đổi ngày thôi, không gì khác.', hint: 'only, else', answers: ['Change only the date, nothing else.', 'Only change the date, nothing else.', 'Just change the date, nothing else.', 'Change the date only, nothing else.', 'Change just the date, nothing else.'], why: '**only** … nothing **else**' },
          { q: 'Bạn ghi sai ngày rồi.', hint: 'get, wrong', answers: ['You got the date wrong.', 'The date is wrong.', 'You have the wrong date.', 'You wrote the wrong date.', "You've got the date wrong.", 'You got the wrong date.', 'You wrote the date wrong.'], why: '**get** the date **wrong**' },
          { q: 'Nhắc lại cho mình nghe trước khi gửi.', hint: 'say back', answers: ['Say it back to me before you send it.', 'Say it back to me before sending it.', 'Say it back to me before you send.', 'Repeat it back to me before you send it.', 'Repeat it to me before you send it.', 'Read it back to me before you send it.', 'Before you send it, say it back to me.'], why: '**say** it **back** to me' },
          { q: 'Tên cô ấy là Dana, chữ D.', hint: 'with', answers: ['Her name is Dana, with a D.', 'Her name is Dana, D as in day.'], why: '**with a** D' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I mean fifteen no fifty.~~ → **I said fifteen, not fifty.**',
          '~~It\'s not what I asked.~~ khi nói về thứ nhận được → **That\'s not what I asked for.** ask for = xin, yêu cầu.',
          '~~Just only this one.~~ → **Only this one.** hoặc **Just this one.** Chọn một.',
          '~~You write wrong my name.~~ → **You got my name wrong.**',
          'Không đọc **mật khẩu, mã xác nhận, số thẻ** thành tiếng cho trợ lý, nhất là ở chỗ đông người. Mấy thứ đó tự gõ.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd4-tu-noi',
    kind: 'speaking',
    title: 'Bắt lỗi hiểu sai & giao trọn một việc bằng lời',
    goal: 'Sửa ngay 5 chỗ máy hiểu sai, rồi giao trọn một việc 60 giây có sửa, có chốt.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Việc cuối chặng: **đặt một cuộc hẹn chỉ bằng lời**, từ đầu tới lúc máy nhắc lại đúng hết.', 'Không có trợ lý thì nhờ một người bạn đóng vai, dặn họ cố tình nghe sai hai chỗ.'] },
      { t: 'h', text: '1. Năm chỗ hiểu sai' },
      { t: 'p', text: 'Bạn muốn: **gửi ba tấm ảnh cho Hazel, chiều thứ Sáu**. Đừng mở lời thoại. Nghe máy nhắc lại sai, dừng, sửa **đúng một chỗ sai**.' },
      {
        t: 'listen',
        id: 'lhd4-hoi-bat-ngo',
        title: 'Five things it got wrong',
        note: 'Việc đúng là: three photos, to Hazel, on Friday afternoon.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'I will send thirty photos to Hazel on Friday afternoon.', vi: 'Tôi sẽ gửi ba mươi tấm ảnh cho Hazel chiều thứ Sáu.' },
          { who: '2', voice: 'us-nam', text: 'I will send three photos to Helen on Friday afternoon.', vi: 'Tôi sẽ gửi ba tấm ảnh cho Helen chiều thứ Sáu.' },
          { who: '3', voice: 'us-nam', text: 'I am sending three photos to Hazel now.', vi: 'Tôi đang gửi ba tấm ảnh cho Hazel ngay bây giờ.' },
          { who: '4', voice: 'us-nam', text: 'I will send three photos to Hazel and post them online.', vi: 'Tôi sẽ gửi ba tấm ảnh cho Hazel và đăng chúng lên mạng.' },
          { who: '5', voice: 'us-nam', text: 'Three photos, to Hazel, on Friday afternoon. Is that right?', vi: 'Ba tấm ảnh, cho Hazel, chiều thứ Sáu. Đúng chưa?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd4-dap-nao',
        title: 'Câu nào sửa đúng chỗ? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['I said photos, not videos.', 'I said three, not thirty.', 'I said Friday, not Thursday.'], correct: 1, why: 'Máy sai **con số**. Các phần khác đúng rồi, đừng nhắc lại.' },
          { q: 'Câu số 2', options: ['Not Helen. Hazel, with a Z.', 'Not three. Thirteen photos.', 'Hello, this is Helen speaking.'], correct: 0, why: 'Hai tên cùng bắt đầu bằng H, nên chỉ vào **chữ khác nhau**: Z.' },
          { q: 'Câu số 3', options: ['Yes, and send them again later.', 'Now is a very good time for me.', "Stop! Don't send them yet. I said Friday."], correct: 2, why: 'Dừng trước, rồi nhắc lại **thời điểm**.' },
          { q: 'Câu số 4', options: ['Only send them. Nothing else.', 'Post them to all my friends, too.', 'Hazel is online this afternoon.'], correct: 0, why: 'Máy làm **thừa**: khoanh lại bằng only … nothing else.' },
          { q: 'Câu số 5', options: ['That is the left, not the right.', 'Close, but it is not a photo.', "Yes, that's right. Go ahead."], correct: 2, why: 'Đúng hết rồi: xác nhận và cho làm.' },
        ],
      },
      { t: 'h', text: '2. Giao trọn một việc, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung cả chặng',
        steps: [
          { label: 'Lệnh đủ ba phần', sub: 'Find the … I … and …' },
          { label: 'Sửa', sub: 'Change … to … Leave the rest as it is.' },
          { label: 'Gỡ hiểu sai', sub: 'I said …, not …' },
          { label: 'Rào', sub: 'Check with me before you …' },
          { label: 'Chốt', sub: "Say it back to me. Yes, that's it. Go ahead." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Diễm giao trọn một việc',
        lines: [
          { who: 'Diễm', role: 'a', text: 'Find the photo I took on Sunday, the one with the boat, and make it smaller.', vi: 'Tìm tấm ảnh mình chụp hôm Chủ Nhật, tấm có con thuyền, rồi thu nhỏ lại.' },
          { who: 'Assistant', role: 'b', text: 'I found a photo with a goat. I will make it smaller.', vi: 'Tôi tìm thấy một tấm có con dê. Tôi sẽ thu nhỏ nó.' },
          { who: 'Diễm', role: 'a', text: 'I said boat, not goat. B as in boy. It has a river in it.', vi: 'Mình nói thuyền, không phải dê. B trong boy. Trong ảnh có con sông.' },
          { who: 'Assistant', role: 'b', text: 'Is it this one, from Sunday at five in the afternoon?', vi: 'Có phải tấm này không, chụp Chủ Nhật lúc năm giờ chiều?' },
          { who: 'Diễm', role: 'a', text: "Yes, that's the one. Save the small version as a new file. Don't touch the original. Now say it back to me.", vi: 'Ừ, đúng tấm đó. Lưu bản nhỏ thành tệp mới. Đừng đụng vào bản gốc. Giờ nhắc lại cho mình nghe.' },
          { who: 'Assistant', role: 'b', text: 'Make a small copy of the boat photo and keep the original.', vi: 'Tạo một bản sao nhỏ của ảnh con thuyền và giữ bản gốc.' },
          { who: 'Diễm', role: 'a', text: 'Perfect. Go ahead.', vi: 'Chuẩn. Làm đi.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd4-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Set up a meeting using only your voice. Say the day, the time and the people. Then correct two mistakes your assistant makes.',
          'Your assistant heard thirty, but you said thirteen. Fix it in three different ways.',
          'Tell me about a time when someone, or a machine, heard you wrong. What happened?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: sửa nhẹ khi là người' },
      {
        t: 'examples',
        items: [
          { en: 'Sorry, I meant fifteen. One five.', vi: 'Xin lỗi, ý mình là mười lăm. Một, năm.' },
          { en: "I think I wasn't clear. I only need the first page.", vi: 'Chắc mình nói chưa rõ. Mình chỉ cần trang đầu.' },
          { en: 'Almost! The day is right, but the time is four fifteen.', vi: 'Gần đúng rồi! Ngày đúng, còn giờ là bốn giờ mười lăm.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'lhd4-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 1 (Ngày 1–4)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên thì học tiếp.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần nói không có điểm ở đây. Bạn tự kiểm: đã giao trọn được một việc mà không chạm chuột chưa?',
        ],
      },
      {
        t: 'mcq',
        id: 'lhd4-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 1) Mở tệp bạn tải về hôm thứ Hai:', options: ['Open the file I downloaded on Monday.', 'Open the file I downloaded it on Monday.', 'Open the file what I downloaded Monday.'], correct: 0, why: 'the file **I downloaded**' },
          { q: '(Ngày 1) Chỉ đúng một ảnh trong hàng trăm tấm:', options: ['The nice one from some time ago.', 'The one with the red car, from May.', 'The photo that is a photo of mine.'], correct: 1, why: 'Có **đặc điểm** và có **thời gian**.' },
          { q: '(Ngày 2) Giá từ 10 phải thành 12:', options: ['Change twelve to ten.', 'Change ten by twelve.', 'Change ten to twelve.'], correct: 2, why: 'cũ **to** mới' },
          { q: '(Ngày 2) Chỉ sửa chính tả, không sửa gì khác:', options: ['Fix the spelling and leave the rest as it is.', 'Fix the spelling and leave the rest like is.', 'Fix the spelling and let the rest as it.'], correct: 0, why: 'leave … **as it is**' },
          { q: '(Ngày 3) Hỏi còn bao lâu nữa:', options: ['How long more will it take?', 'How much longer will it take?', 'How many longer will it take?'], correct: 1, why: 'how **much longer**' },
          { q: '(Ngày 3) Bảo máy hỏi trước khi trả tiền:', options: ['Check me before you pay anything.', 'Check to me before paying anything.', 'Check with me before you pay for anything.'], correct: 2, why: 'check **with** me; pay **for**' },
          { q: '(Ngày 3) Máy đang xoá nhầm thư mục:', options: ['Stop! Undo that.', 'Skip it! Go ahead.', 'Good. Keep going.'], correct: 0, why: 'Dừng, rồi hoàn tác.' },
          { q: '(Ngày 4) Máy nghe "thirty", bạn nói "thirteen":', options: ['I said thirteen, no thirty. Three one.', 'I said thirteen, not thirty. One three.', 'I say thirteen, not thirty. One zero.'], correct: 1, why: 'thirteen = **one three**' },
          { q: '(Ngày 4) Máy làm nhiều hơn điều bạn nhờ:', options: ['Yes, that is what I asked for.', 'Just only the first one, please.', 'Only the first one, nothing else.'], correct: 2, why: '**Only** …, nothing else. Không ghép just only.' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd4-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: '(Ngày 1) Remind me ___ charge my phone.', hint: 'giới từ', answers: ['to'], why: 'remind me **to**' },
          { q: '(Ngày 1) Pull ___ the photos from Sunday.', hint: 'mở lên', answers: ['up'], why: 'pull **up**' },
          { q: '(Ngày 2) Replace "guys" ___ "everyone".', hint: 'giới từ', answers: ['with', 'by'], why: 'replace … **with**' },
          { q: '(Ngày 2) Make the title ___. I can hardly read it. (big)', hint: 'so sánh', answers: ['bigger', 'a bit bigger', 'much bigger'], why: 'make it **bigger**' },
          { q: '(Ngày 3) How far ___ are you?', hint: 'tiến độ', answers: ['along'], why: 'how far **along**' },
          { q: '(Ngày 3) Let me know ___ anything goes wrong.', hint: 'nếu', answers: ['if', 'when'], why: 'Chưa chắc xảy ra: **if**' },
          { q: '(Ngày 3) Pick up ___ you left off.', hint: 'chỗ mà', answers: ['where', 'from where'], why: '**where** you left off' },
          { q: "(Ngày 4) That's not what I asked ___.", hint: 'giới từ', answers: ['for'], why: 'ask **for** something' },
          { q: '(Ngày 4) No, I ___ the green one. (mean)', hint: 'quá khứ', answers: ['meant'], why: 'mean → **meant**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd4-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 1) Đọc cho mình dòng đầu.', hint: 'read', answers: ['Read me the first line.', 'Read the first line to me.', 'Read the first line.', 'Read the first line for me.'] },
          { q: '(Ngày 1) Hẹn giờ ba mươi phút.', hint: 'timer', answers: ['Set a timer for thirty minutes.', 'Set a timer for 30 minutes.', 'Set a timer for half an hour.', 'Set a thirty-minute timer.', 'Set a 30-minute timer.', 'Set the timer for thirty minutes.', 'Set the timer for 30 minutes.'] },
          { q: '(Ngày 2) Bỏ dòng thứ hai đi.', hint: 'take out', answers: ['Take out the second line.', 'Remove the second line.', 'Delete the second line.', 'Take the second line out.'] },
          { q: '(Ngày 2) Khoan đóng. Lưu trước đã.', hint: 'yet, first', answers: ["Don't close it yet. Save it first.", "Don't close it yet, save it first.", "Don't close it yet. Save first.", "Don't close yet. Save it first.", "Don't close yet. Save first."] },
          { q: '(Ngày 3) Xong thì báo mình.', hint: 'let me know', answers: ["Let me know when you're done.", "Let me know when it's done.", 'Let me know when you finish.', "Let me know when you're finished.", "Tell me when you're done.", "Let me know when it's finished.", "Tell me when it's done."] },
          { q: '(Ngày 4) Mình nói thứ Ba, không phải thứ Năm.', hint: 'say', answers: ['I said Tuesday, not Thursday.'] },
          { q: '(Ngày 4) Nhắc lại cho mình nghe.', hint: 'back', answers: ['Say it back to me.', 'Say that back to me.', 'Repeat it back to me.', 'Repeat it to me.', 'Repeat that back to me.', 'Read it back to me.', 'Say it again.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd4-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 1', spell: 'Open the page I closed five minutes ago.', answer: 'Open the page I closed five minutes ago.', alt: ['Open the page I closed 5 minutes ago.'] },
          { label: 'Ngày 2', spell: 'Every time you see users, change it to students.', answer: 'Every time you see users, change it to students.' },
          { label: 'Ngày 3', spell: "Don't delete them. Move them to a new folder.", answer: "Don't delete them. Move them to a new folder.", alt: ['Do not delete them. Move them to a new folder.'] },
          { label: 'Ngày 4', spell: 'I said thirty, not thirteen.', answer: 'I said thirty, not thirteen.', alt: ['I said 30, not 13.'] },
          { label: 'Ngày 4', spell: 'Change only the price, nothing else.', answer: 'Change only the price, nothing else.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 1',
        items: [
          'Bạn điều khiển được một việc từ đầu tới cuối bằng lời: tìm, sửa, dừng, gỡ hiểu sai, chốt.',
          '**Ngày 5** sang chặng 2: **họp ngắn với người thật**. Vẫn cần rõ như với máy, nhưng thêm lịch sự.',
        ],
      },
    ],
  },
];
