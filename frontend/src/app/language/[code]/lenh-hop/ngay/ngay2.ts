/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 2: sửa đúng chỗ. Đổi A thành B, thêm, bỏ, chuyển, giữ nguyên phần còn lại.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd2-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_2: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd2-nghe',
    kind: 'listening',
    title: 'Nghe: đừng gửi vội',
    goal: 'Nghe một người sửa email bằng giọng nói và theo được từng chỗ đã đổi.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: ra ba lệnh **mở, tìm, đọc** trong **15 giây**, lệnh nào cũng đủ "thứ nào".',
          'Hôm nay bạn bảo máy **sửa một chỗ** trong bài viết: đổi, thêm, bỏ, chuyển.',
          'Quan trọng không kém: bạn biết bảo **giữ nguyên phần còn lại**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['envelope', 'pencil', 'laptop', 'warning'],
        caption: '**Diễm** nhờ **trợ lý** sửa email gửi **Hazel**, trưởng nhóm của cô ở Leeds. Trợ lý hơi nhiệt tình quá mức.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm số chỗ Diễm muốn sửa. **Lượt 2**: **1×**, tìm việc trợ lý làm mà **không ai bảo**. **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd2-nghe-canh',
        title: "Don't send it yet",
        note: 'Cuối cùng email được gửi chưa?',
        lines: [
          { who: 'Diễm', voice: 'us-nu', text: 'Open my email to Hazel and read it back to me.', vi: 'Mở email mình viết cho Hazel rồi đọc lại cho mình nghe.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Hi Hazel, the new page is ready. I will send it on Thursday. It is very, very, very nice.', vi: 'Chào Hazel, trang mới xong rồi. Tôi sẽ gửi vào thứ Năm. Nó rất, rất, rất đẹp.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Change Thursday to Friday.', vi: 'Đổi thứ Năm thành thứ Sáu.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Done. It now says Friday.', vi: 'Xong. Giờ nó ghi thứ Sáu.' },
          { who: 'Diễm', voice: 'us-nu', text: 'And take out the last sentence. It sounds silly.', vi: 'Bỏ câu cuối đi. Nghe ngớ ngẩn quá.' },
          { who: 'Assistant', voice: 'us-nam', text: 'I took it out. I also changed "Hi" to "Dear Madam".', vi: 'Tôi bỏ rồi. Tôi cũng đổi "Hi" thành "Dear Madam".' },
          { who: 'Diễm', voice: 'us-nu', text: 'No! Leave the rest as it is. I only asked for two changes.', vi: 'Không! Giữ nguyên phần còn lại. Mình chỉ bảo sửa hai chỗ thôi.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Sorry. It says "Hi Hazel" again.', vi: 'Xin lỗi. Giờ lại là "Hi Hazel".' },
          { who: 'Diễm', voice: 'us-nu', text: "Good. Add one line at the end: let me know what you think. And don't send it yet.", vi: 'Tốt. Thêm một dòng ở cuối: cho mình biết ý kiến nhé. Và khoan gửi.' },
          { who: 'Assistant', voice: 'us-nam', text: 'I saved it as a draft.', vi: 'Tôi đã lưu thành bản nháp.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd2-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Ngày gửi trang được đổi thế nào?', options: ['Từ thứ Sáu sang thứ Năm', 'Từ thứ Năm sang thứ Sáu', 'Từ thứ Năm sang tuần sau', 'Bỏ hẳn, không ghi ngày nào'], correct: 1, why: '"Change **Thursday to Friday**." Cái cũ trước, cái mới sau.' },
          { q: 'Câu nào bị bỏ đi?', options: ['Câu khen trang rất đẹp', 'Câu nói trang đã xong', 'Câu chào đầu thư', 'Câu hỏi ý kiến Hazel'], correct: 0, why: '"**Take out the last sentence**." Câu cuối lúc đó là "It is very, very, very nice."' },
          { q: 'Trợ lý tự làm thêm việc gì?', options: ['Gửi email đi luôn', 'Viết thêm một đoạn dài', 'Dịch sang tiếng Việt', 'Đổi lời chào'], correct: 3, why: '"I **also changed** \'Hi\' to \'Dear Madam\'."' },
          { q: 'Diễm bảo thêm gì ở cuối?', options: ['Số điện thoại của cô', 'Tên đầy đủ của cô', 'Lời hỏi ý kiến', 'Một tấm ảnh trang mới'], correct: 2, why: '"Add one line at the end: **let me know what you think**."' },
          { q: 'Email bây giờ ở đâu?', options: ['Trong thư nháp', 'Đã tới hộp thư của Hazel', 'Trong thùng rác', 'Đang chờ gửi lúc thứ Sáu'], correct: 0, why: '"I saved it as **a draft**."' },
        ],
      },
      { t: 'h', text: '2. Bốn kiểu sửa, một câu giữ' },
      {
        t: 'table',
        head: ['Muốn', 'Mẫu', 'Ví dụ'],
        rows: [
          ['Đổi', 'Change A to B', 'Change ten to twelve.'],
          ['Thêm', 'Add … at the end / after …', 'Add my name at the end.'],
          ['Bỏ', 'Take out …', 'Take out the second line.'],
          ['Chuyển', 'Move … to …', 'Move the date to the top.'],
          ['Giữ', 'Leave … as it is', 'Leave the title as it is.'],
        ],
        caption: 'Change A **to** B: cũ trước, mới sau. Replace A **with** B: cùng nghĩa, khác giới từ. Lẫn hai giới từ này là lỗi hay gặp nhất.',
      },
      {
        t: 'dictation',
        id: 'lhd2-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đổi', spell: 'Change Thursday to Friday.', answer: 'Change Thursday to Friday.' },
          { label: 'Bỏ', spell: 'Take out the last sentence.', answer: 'Take out the last sentence.' },
          { label: 'Giữ', spell: 'Leave the rest as it is.', answer: 'Leave the rest as it is.' },
          { label: 'Khoan', spell: "Don't send it yet.", answer: "Don't send it yet.", alt: ['Do not send it yet.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd2-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đổi, thêm, bỏ, giữ',
    goal: 'Nói trôi 12 cụm lệnh sửa, nhấn đúng từ cần đổi.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nhấn vào **hai từ đang đổi chỗ cho nhau**: Change **ten** to **twelve**. Các từ khác lướt.', 'Nói **một chỗ sửa một câu**. Ba chỗ trong một câu thì cả người lẫn máy đều dễ sót.'] },
      { t: 'h', text: '1. Mười hai cụm lệnh' },
      {
        t: 'vocab',
        items: [
          { w: 'Change … to …', pos: 'mẫu', ipa: '/ˈtʃeɪndʒ … tə/', vi: 'Đổi … thành …', ex: 'Change "boss" to "team lead".', exVi: 'Đổi "boss" thành "team lead".' },
          { w: 'Replace … with …', pos: 'mẫu', ipa: '/rɪˈpleɪs … wɪð/', vi: 'Thay … bằng …', ex: 'Replace the first photo with this one.', exVi: 'Thay tấm ảnh đầu bằng tấm này.', more: 'replace old **with** new; change old **to** new.' },
          { w: 'Take out the last sentence.', pos: 'câu', ipa: '/ˌteɪk ˌaʊt ðə ˌlæst ˈsentəns/', vi: 'Bỏ câu cuối đi.', ex: "It's too long. Take out the last sentence.", exVi: 'Dài quá. Bỏ câu cuối đi.', more: 'Nói trang trọng hơn: remove. Với tệp thì **delete**, vì take out dễ mơ hồ.' },
          { w: 'Leave the rest as it is.', pos: 'câu', ipa: '/ˌliːv ðə ˈrest əz ɪt ˌɪz/', vi: 'Giữ nguyên phần còn lại.', ex: 'Fix the date and leave the rest as it is.', exVi: 'Sửa ngày và giữ nguyên phần còn lại.', more: 'as it is /əz ɪt ˈɪz/: is ở cuối câu đọc rõ, không rút gọn.' },
          { w: 'Add … at the end.', pos: 'mẫu', ipa: '/ˈæd … ət ði ˈend/', vi: 'Thêm … ở cuối.', ex: 'Add a thank-you line at the end.', exVi: 'Thêm một dòng cảm ơn ở cuối.' },
          { w: 'Move it to the top.', pos: 'câu', ipa: '/ˌmuːv ɪt tə ðə ˈtɑːp/', vi: 'Chuyển nó lên đầu.', ex: 'The date is important. Move it to the top.', exVi: 'Ngày rất quan trọng. Chuyển nó lên đầu.' },
          { w: 'Make it shorter.', pos: 'câu', ipa: '/ˌmeɪk ɪt ˈʃɔːrtər/', vi: 'Viết ngắn lại.', ex: 'Make it shorter, but keep both numbers.', exVi: 'Viết ngắn lại, nhưng giữ cả hai con số.', more: 'make + thứ gì + tính từ so sánh: make it **bigger, simpler, less formal**.' },
          { w: "Don't touch the title.", pos: 'câu', ipa: '/ˌdoʊnt ˈtʌtʃ ðə ˌtaɪtl/', vi: 'Đừng đụng vào tiêu đề.', ex: "Fix the spelling, but don't touch the title.", exVi: 'Sửa chính tả, nhưng đừng đụng vào tiêu đề.' },
          { w: "Don't send it yet.", pos: 'câu', ipa: '/ˌdoʊnt ˈsend ɪt ˌjet/', vi: 'Khoan gửi.', ex: "I'm not finished. Don't send it yet.", exVi: 'Mình chưa xong. Khoan gửi.' },
          { w: 'Read it back to me.', pos: 'câu', ipa: '/ˌriːd ɪt ˈbæk tə ˌmiː/', vi: 'Đọc lại cho mình nghe.', ex: 'OK, now read it back to me.', exVi: 'Rồi, giờ đọc lại cho mình nghe.', more: 'Nghe lại một lượt trước khi gửi. Tai bắt lỗi tốt hơn mắt đang mỏi.' },
          { w: 'new line', pos: 'cụm', ipa: '/ˌnuː ˈlaɪn/', vi: 'xuống dòng', ex: 'Hi Hazel, comma, new line.', exVi: 'Hi Hazel, dấu phẩy, xuống dòng.', more: 'Đọc dấu khi cho máy chép: **comma** (,), **period** (.) giọng Mỹ hoặc **full stop** giọng Anh, **question mark** (?).' },
          { w: 'Save it as a draft.', pos: 'câu', ipa: '/ˌseɪv ɪt əz ə ˈdræft/', vi: 'Lưu thành bản nháp.', ex: "I'll finish it tomorrow. Save it as a draft.", exVi: 'Mai mình viết nốt. Lưu thành bản nháp.' },
        ],
      },
      { t: 'h', text: '2. Chỉ đúng chỗ cần sửa' },
      {
        t: 'examples',
        items: [
          { en: 'In the second paragraph, change "may" to "will".', vi: 'Ở đoạn hai, đổi "may" thành "will".' },
          { en: 'After the word "ready", add a comma.', vi: 'Sau chữ "ready", thêm một dấu phẩy.' },
          { en: 'Take out everything after the third line.', vi: 'Bỏ hết phần sau dòng thứ ba.' },
          { en: 'Every time you see "users", change it to "students".', vi: 'Chỗ nào có chữ "users" thì đổi thành "students".' },
        ],
      },
      {
        t: 'phatam',
        id: 'lhd2-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **change** /tʃeɪndʒ/ có âm cuối, và **leave** /iː/ dài khác **live** /ɪ/ ngắn.',
        items: [
          { text: 'Change ten to twelve.', ipa: 'tʃeɪndʒ ten tə twelv', vi: 'change có /ndʒ/; twelve có /lv/' },
          { text: 'Leave the rest as it is.', ipa: 'liːv ðə rest əz ɪt ɪz', vi: 'leave dài; as‿it‿is nối liền' },
          { text: 'Take out the last line.', ipa: 'teɪk aʊt ðə læst laɪn', vi: 'take‿out nối liền' },
          { text: 'Replace it with this one.', ipa: 'rɪpleɪs ɪt wɪð ðɪs wʌn', vi: 'replace có /s/ cuối, nối sang it' },
          { text: 'Move it to the top.', ipa: 'muːv ɪt tə ðə tɑːp', vi: 'move có /v/, nối sang it' },
          { text: 'Read it back to me.', ipa: 'riːd ɪt bæk tə mi', vi: 'sức vào back' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'In + chỗ nào, change A to B.',
            vi: 'Chỉ chỗ trước cho khỏi sửa nhầm.',
            examples: [
              { en: 'In the title, change "2025" to "2026".', vi: 'Ở tiêu đề, đổi "2025" thành "2026".' },
              { en: 'In the first line, change "I" to "we".', vi: 'Ở dòng đầu, đổi "I" thành "we".' },
              { en: 'In the price list, change dollars to pounds.', vi: 'Ở bảng giá, đổi đô la thành bảng Anh.' },
            ],
          },
          {
            formula: "Make it + tính từ so sánh, but keep / don't touch …",
            vi: 'Cho sửa rộng tay, nhưng rào lại một phần.',
            examples: [
              { en: 'Make it more friendly, but keep it short.', vi: 'Viết thân thiện hơn, nhưng vẫn ngắn.' },
              { en: "Make the text bigger, but don't touch the photos.", vi: 'Cho chữ to hơn, nhưng đừng đụng vào ảnh.' },
              { en: 'Make it simpler, but keep the example.', vi: 'Viết đơn giản hơn, nhưng giữ ví dụ.' },
            ],
          },
          {
            formula: "Don't + V + yet. + việc cần làm trước.",
            vi: 'Chặn lại trước khi quá muộn.',
            examples: [
              { en: "Don't close it yet. Save it first.", vi: 'Khoan đóng. Lưu trước đã.' },
              { en: "Don't print it yet. I want to check page two.", vi: 'Khoan in. Mình muốn xem lại trang hai.' },
              { en: "Don't delete anything yet. Show me the list first.", vi: 'Khoan xoá gì hết. Cho mình xem danh sách trước.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd2-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "change A to B · replace A with B · make it + so sánh · Don't … yet",
        items: [
          { q: 'Đổi thứ Hai thành thứ Tư.', hint: 'change', answers: ['Change Monday to Wednesday.', 'Replace Monday with Wednesday.', 'Change it from Monday to Wednesday.', 'Change Monday into Wednesday.'], why: 'change A **to** B' },
          { q: 'Thay tấm ảnh này bằng tấm mới.', hint: 'replace', answers: ['Replace this photo with the new one.', 'Replace this photo with a new one.', 'Replace this picture with the new one.', 'Replace this picture with a new one.', 'Replace this image with the new one.', 'Change this photo to the new one.'], why: 'replace A **with** B' },
          { q: 'Viết ngắn lại, nhưng giữ ngày.', hint: 'make, keep', answers: ['Make it shorter, but keep the date.', 'Make it shorter, but keep the dates.', 'Make this shorter, but keep the date.', "Make it shorter, but don't touch the date.", 'Make it short, but keep the date.'], why: 'make it **shorter**' },
          { q: 'Khoan xoá. Cho mình xem trước.', hint: 'delete, first', answers: ["Don't delete it yet. Show me first.", "Don't delete it yet. Let me see it first.", "Don't delete it yet, show me first.", "Don't delete it yet, let me see it first.", "Don't delete it yet. Show it to me first.", "Don't delete anything yet. Show me first.", "Don't delete it yet. Let me look first."], why: "**Don't** … **yet**" },
          { q: 'Giữ nguyên tiêu đề.', hint: 'leave, title', answers: ['Leave the title as it is.', "Don't touch the title.", 'Keep the title as it is.', "Don't change the title.", 'Leave the title alone.', 'Keep the title the same.', 'Keep the title.'], why: '**leave** … **as it is**' },
          { q: 'Chuyển đoạn cuối lên đầu.', hint: 'move, paragraph', answers: ['Move the last paragraph to the top.', 'Move the last paragraph to the beginning.', 'Move the last paragraph to the start.', 'Move the final paragraph to the top.', 'Put the last paragraph at the top.'], why: 'move … **to** the top' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Change A by B.~~ → **Change A to B.** hoặc **Replace A with B.**',
          '~~Make it more short.~~ → **Make it shorter.**',
          '~~Keep the rest like that.~~ → **Leave the rest as it is.**',
          '~~Not send yet.~~ → **Don\'t send it yet.**',
          'Chỉ nói "Fix it" thì máy sẽ sửa theo ý nó. Nói rõ **sửa gì** và **giữ gì**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd2-tu-noi',
    kind: 'speaking',
    title: 'Chặn đúng lúc & sửa một email bằng miệng',
    goal: 'Đáp ngay 5 câu của trợ lý đang sửa bài, rồi sửa trọn một email chỉ bằng lời.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Việc hôm nay: lấy **một email thật đã gửi**, nói to bốn chỗ bạn muốn sửa.', 'Che số điện thoại, địa chỉ, tên khách trước khi đưa bài viết cho bất kỳ trợ lý nào.'] },
      { t: 'h', text: '1. Năm câu của một trợ lý nhiệt tình' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, quyết định: **cho, chặn, hay chỉ rõ hơn**.' },
      {
        t: 'listen',
        id: 'lhd2-hoi-bat-ngo',
        title: 'Five offers',
        note: 'Đồng ý hết là mất quyền kiểm soát. Chỉ cho làm thứ bạn cần.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Your email is ready. Should I send it now?', vi: 'Email của bạn xong rồi. Tôi gửi luôn nhé?' },
          { who: '2', voice: 'us-nam', text: 'I can rewrite the whole thing for you.', vi: 'Tôi viết lại toàn bộ cho bạn được đấy.' },
          { who: '3', voice: 'us-nam', text: 'There are two people called Alex. Which name should I change?', vi: 'Có hai người tên Alex. Tôi nên đổi tên nào?' },
          { who: '4', voice: 'us-nam', text: 'Where should I put the new line?', vi: 'Tôi nên đặt dòng mới ở đâu?' },
          { who: '5', voice: 'us-nam', text: 'How is it now?', vi: 'Giờ thấy thế nào?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd2-dap-nao',
        title: 'Lời đáp nào giữ được quyền quyết định? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, I was ready yesterday.', 'Not yet. Read it back to me first.', 'It was sent by email last week.'], correct: 1, why: 'Nghe lại một lượt rồi mới gửi.' },
          { q: 'Câu số 2', options: ['No, just fix the spelling.', 'The whole thing is in the bag.', 'Yes, I can write, too.'], correct: 0, why: '**just** + đúng việc bạn cần.' },
          { q: 'Câu số 3', options: ['My name is not Alex, sorry.', 'Alex is a very common name.', 'The one in the first line.'], correct: 2, why: 'Chỉ **vị trí**: the one in the first line.' },
          { q: 'Câu số 4', options: ['Right after the date.', 'I put it there, I think.', 'The line is new and long.'], correct: 0, why: '**right after** = ngay sau. Hỏi Where thì đáp bằng chỗ.' },
          { q: 'Câu số 5', options: ['It is half past nine now.', 'I am very well, thank you.', 'Better. Now make it a bit shorter.'], correct: 2, why: 'Nhận xét rồi ra **lệnh tiếp**.' },
        ],
      },
      { t: 'h', text: '2. Sửa trọn một email bằng miệng' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Nghe lại', sub: 'Read it back to me.' },
          { label: 'Đổi', sub: 'In the …, change … to …' },
          { label: 'Bỏ, thêm', sub: 'Take out … Add … at the end.' },
          { label: 'Giữ', sub: 'Leave the rest as it is.' },
          { label: 'Chốt', sub: "Don't send it yet. / Save it as a draft." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Diễm đọc cho máy viết',
        lines: [
          { who: 'Diễm', role: 'a', text: 'Write a new email to Gavin. Hi Gavin, comma, new line. Thanks for testing the page, period. I fixed the button, period.', vi: 'Viết email mới cho Gavin. Hi Gavin, phẩy, xuống dòng. Thanks for testing the page, chấm. I fixed the button, chấm.' },
          { who: 'Assistant', role: 'b', text: 'OK. Would you like to add anything?', vi: 'Rồi. Bạn muốn thêm gì không?' },
          { who: 'Diễm', role: 'a', text: 'In the last sentence, change "the button" to "both buttons". Then add a question at the end: could you check it again, question mark.', vi: 'Ở câu cuối, đổi "the button" thành "both buttons". Rồi thêm một câu hỏi ở cuối: could you check it again, chấm hỏi.' },
          { who: 'Assistant', role: 'b', text: 'Done. I can make it more formal, if you like.', vi: 'Xong. Tôi viết trang trọng hơn cũng được, nếu bạn thích.' },
          { who: 'Diễm', role: 'a', text: 'No, thanks. Leave it as it is. Read it back to me, and then send it.', vi: 'Không, cảm ơn. Cứ để vậy. Đọc lại cho mình nghe rồi gửi đi.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd2-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Say a short email out loud, with the commas and periods. Then make three changes to it.',
          'Your assistant wants to rewrite your whole message. Tell it what to change and what to leave.',
          'What kind of writing would you never let an assistant send without checking? Why?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ người sửa bài' },
      {
        t: 'examples',
        items: [
          { en: 'Could you change the date in the title? The rest is fine.', vi: 'Bạn đổi ngày ở tiêu đề giúp mình nhé? Phần còn lại ổn rồi.' },
          { en: 'Could you make the text a little bigger?', vi: 'Bạn cho chữ to hơn một chút được không?' },
          { en: "Please don't publish it yet. I'd like to read it once more.", vi: 'Khoan đăng nhé. Mình muốn đọc thêm một lần nữa.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd2-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 2',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd2-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Chữ "red" phải thành "blue":', options: ['Change blue to red.', 'Change red to blue.', 'Change red with blue.'], correct: 1, why: 'Cũ trước, mới sau, nối bằng **to**' },
          { q: 'Cho đoạn văn ngắn hơn:', options: ['Make it shorter.', 'Make it more short.', 'Make it to shorter.'], correct: 0, why: 'short → **shorter**' },
          { q: 'Chỉ sửa ngày, không sửa gì khác:', options: ['Change the date and let the rest.', 'Change the date and leave the rest is.', 'Change the date and leave the rest as it is.'], correct: 2, why: '**leave the rest as it is**' },
          { q: 'Email chưa xong, chặn lại:', options: ["Don't send it yet.", "Don't yet to send it.", 'Not send it yet now.'], correct: 0, why: "**Don't** + V + **yet**" },
          { q: '(Ôn Ngày 1) Mở trang bạn xem tối qua:', options: ['Open the page I read it last night.', 'Open the page I read last night.', 'Open the page who I read last night.'], correct: 1, why: 'the page **I read**, không lặp it' },
          { q: '(Ôn Ngày 1) Nhờ máy nhắc bạn mua sữa:', options: ['Remind me buying some milk.', 'Remind to me buy some milk.', 'Remind me to buy some milk.'], correct: 2, why: 'remind me **to buy**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd2-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Replace the old logo ___ the new one.', hint: 'giới từ', answers: ['with', 'by'], why: 'replace … **with**. replace … by cũng gặp, nhưng with tự nhiên hơn khi ra lệnh.' },
          { q: 'Take ___ the last two lines.', hint: 'bỏ đi', answers: ['out', 'away', 'off'], why: 'take **out**' },
          { q: 'Move the photo ___ the left.', hint: 'giới từ', answers: ['to'], why: 'move … **to**' },
          { q: "Fix the spelling, but don't ___ the numbers.", hint: 'đụng vào', answers: ['touch', 'change', 'edit', 'move', 'remove', 'delete'], why: "don't **touch**" },
          { q: '(Ôn Ngày 1) Show me only the messages ___ Hazel.', hint: 'của, từ', answers: ['from', 'by'], why: 'messages **from** Hazel' },
          { q: '(Ôn Ngày 1) Set a timer ___ five minutes.', hint: 'giới từ', answers: ['for'], why: 'timer **for**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd2-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đọc lại cho mình nghe.', hint: 'read, back', answers: ['Read it back to me.', 'Read that back to me.', 'Read it to me again.', 'Read it again.', 'Read this back to me.', 'Read it back.'] },
          { q: 'Lưu thành bản nháp.', hint: 'draft', answers: ['Save it as a draft.', 'Save as a draft.', 'Save this as a draft.', 'Save it as draft.', 'Save that as a draft.'] },
          { q: 'Thêm tên mình ở cuối.', hint: 'add', answers: ['Add my name at the end.', 'Add my name to the end.', 'Put my name at the end.', 'Add my name at the bottom.', 'Put my name at the bottom.'] },
          { q: 'Ở dòng đầu, đổi "I" thành "we".', hint: 'in, line', answers: ['In the first line, change I to we.', 'Change I to we in the first line.', 'In the first line, replace I with we.', 'On the first line, change I to we.', 'Replace I with we in the first line.', 'Change I to we on the first line.'] },
          { q: '(Ôn Ngày 1) Mở ghi chú hôm qua của mình lên.', hint: 'pull up', answers: ['Pull up my notes from yesterday.', "Pull up yesterday's notes.", 'Open my notes from yesterday.', "Open yesterday's notes.", "Pull up my note from yesterday."] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd2-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đoạn hai', spell: 'In the second paragraph, change may to will.', answer: 'In the second paragraph, change may to will.' },
          { label: 'Rào lại', spell: 'Make it simpler, but keep the example.', answer: 'Make it simpler, but keep the example.' },
          { label: 'Chặn', spell: "Don't close it yet. Save it first.", answer: "Don't close it yet. Save it first.", alt: ['Do not close it yet. Save it first.'] },
          { label: 'Bỏ', spell: 'Take out everything after the third line.', answer: 'Take out everything after the third line.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 3: **dừng, làm lại, hỏi tiến độ**. Khi máy đang chạy sai thì câu ngắn nhất là câu tốt nhất.'] },
    ],
  },
];
