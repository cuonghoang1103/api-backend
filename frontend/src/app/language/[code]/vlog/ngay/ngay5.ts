/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 5: nói với máy quay cho tự nhiên. Nói từ năm từ khoá, giữ mạch, nói lại ý cho dễ hiểu.
 * Bắc cầu Ngày 19 dạy vấp thì nói lại câu; ngày này dạy báo chỗ quan trọng, quay lại ý bỏ sót và diễn lại bằng từ dễ hơn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld5-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_5: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld5-nghe',
    kind: 'listening',
    title: 'Nghe: bỏ tờ giấy xuống',
    goal: 'Nghe một người chuyển từ đọc giấy sang nói từ từ khoá, và nhận ra các câu giữ mạch.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: dẫn người xem qua một góc phòng trong **20 giây** như Ngày 4.',
          'Hôm nay bạn nói **75 giây từ năm từ khoá**, không đọc giấy.',
          'Bạn biết báo "chỗ này quan trọng", quay lại ý bỏ sót, và **nói lại một ý bằng từ dễ hơn**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['memo', 'video-camera', 'speaking-head', 'light-bulb'],
        caption: '**Trinh** viết sẵn cả bài rồi đọc trước máy. **Kiệt** nghe hết và bảo cô… lật tờ giấy lại.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm lời khuyên của Kiệt. **Lượt 2**: **1×**, đếm số lần Trinh giải thích lại một ý. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'vld5-nghe-canh',
        title: 'Put the paper down',
        note: 'Trinh nói lại chữ "backup" bằng cách nào?',
        lines: [
          { who: 'Kiệt', voice: 'us-nam', text: 'Can I be honest? You sound like you are reading the news.', vi: 'Mình nói thật nhé? Nghe như bạn đang đọc bản tin.' },
          { who: 'Trinh', voice: 'us-nu', text: "I am reading. The thing is, I'm afraid I'll forget something.", vi: 'Mình đang đọc mà. Vấn đề là mình sợ quên mất gì đó.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'Turn the paper over. Write five words, not five sentences.', vi: 'Lật tờ giấy lại. Viết năm từ thôi, đừng viết năm câu.' },
          { who: 'Trinh', voice: 'us-nu', text: 'Five words. OK. Lost, backup, where, how often, today.', vi: 'Năm từ. Được. Mất, sao lưu, ở đâu, bao lâu một lần, hôm nay.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'Now tell me, not the camera.', vi: 'Giờ nói với mình đây, đừng nói với máy quay.' },
          { who: 'Trinh', voice: 'us-nu', text: "Last year, I lost a week of work. So now I keep a backup. In other words, I keep a second copy somewhere safe.", vi: 'Năm ngoái, mình mất một tuần làm việc. Nên giờ mình giữ một bản sao lưu. Nói cách khác, mình giữ một bản thứ hai ở chỗ an toàn.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'Good. I like how you explained the hard word.', vi: 'Tốt. Mình thích cách bạn giải thích từ khó.' },
          { who: 'Trinh', voice: 'us-nu', text: "This part is really important: don't keep both copies on the same laptop. Oh, and I almost forgot. Do it every Friday, so that you never lose more than a week.", vi: 'Chỗ này rất quan trọng: đừng để cả hai bản trên cùng một máy. À, suýt quên. Thứ Sáu nào cũng làm, để không bao giờ mất quá một tuần.' },
          { who: 'Kiệt', voice: 'us-nam', text: 'See? You looked at me the whole time.', vi: 'Thấy chưa? Bạn nhìn mình suốt luôn.' },
          { who: 'Trinh', voice: 'us-nu', text: 'But I made two mistakes!', vi: 'Nhưng mình nói sai hai chỗ!' },
          { who: 'Kiệt', voice: 'us-nam', text: "Did you? I didn't notice.", vi: 'Thế à? Mình có thấy đâu.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld5-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao Trinh đọc từ giấy?', options: ['Vì sợ quên mất gì đó', 'Vì Kiệt bảo cô phải đọc', 'Vì bài nói dài quá', 'Vì cô bị đau họng'], correct: 0, why: '"The thing is, **I\'m afraid I\'ll forget** something."' },
          { q: 'Kiệt bảo cô viết gì ra giấy?', options: ['Năm câu thật ngắn', 'Cả bài, chữ to hơn', 'Năm từ', 'Tên người xem'], correct: 2, why: '"Write **five words**, not five sentences."' },
          { q: 'Trinh giải thích "backup" thế nào?', options: ['Một ổ cứng mới và to hơn nhiều', 'Bản thứ hai ở chỗ an toàn', 'Một tệp đã xoá', 'Một tuần làm việc'], correct: 1, why: '"**In other words**, I keep a second copy somewhere safe."' },
          { q: 'Chỗ "rất quan trọng" là gì?', options: ['Phải mua máy mới', 'Phải làm mỗi sáng', 'Đừng cho người khác xem bản sao', 'Đừng để hai bản cùng một máy'], correct: 3, why: '"**Don\'t keep both copies** on the same laptop."' },
          { q: 'Kiệt nói gì về hai lỗi của Trinh?', options: ['Phải quay lại từ đầu', 'Lỗi thứ hai nghe rất nặng', 'Anh không nhận ra', 'Anh sẽ cắt chúng đi'], correct: 2, why: '"I **didn\'t notice**." Người nghe theo ý, ít ai đếm lỗi.' },
        ],
      },
      { t: 'h', text: '2. Câu báo đường cho người nghe' },
      {
        t: 'table',
        head: ['Bạn sắp', 'Nói', 'Người nghe biết'],
        rows: [
          ['nói lý do thật', 'The thing is, …', 'Đây là vấn đề chính'],
          ['nói lại cho dễ', 'In other words, …', 'Không hiểu câu trước cũng không sao'],
          ['nhấn một chỗ', 'This part is really important.', 'Nghe kỹ câu tiếp theo'],
          ['thêm ý bỏ sót', 'Oh, I almost forgot.', 'Có thêm một điều nhỏ'],
          ['quay về mạch chính', 'Anyway, back to …', 'Hết phần lạc đề'],
        ],
      },
      {
        t: 'dictation',
        id: 'vld5-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Vấn đề là', spell: "The thing is, I'm afraid I'll forget something.", answer: "The thing is, I'm afraid I'll forget something.", alt: ['The thing is, I am afraid I will forget something.', "The thing is, I am afraid I'll forget something."] },
          { label: 'Nói cách khác', spell: 'In other words, I keep a second copy.', answer: 'In other words, I keep a second copy.' },
          { label: 'Quan trọng', spell: 'This part is really important.', answer: 'This part is really important.' },
          { label: 'Không nhận ra', spell: "I didn't notice.", answer: "I didn't notice.", alt: ['I did not notice.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld5-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: giữ mạch, nói lại cho dễ',
    goal: 'Nói trôi 12 cụm câu giữ mạch, dùng so that để nói mục đích và nghỉ đúng chỗ.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mấy cụm hôm nay là **biển chỉ đường**. Nói chậm hơn câu thường một chút, rồi nghỉ một nhịp.', 'Thay vì "ờ, à", hãy **im một giây**. Người nghe thấy bạn đang nghĩ, không thấy bạn bí.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'The thing is, …', pos: 'mẫu', ipa: '/ðə ˈθɪŋ ɪz/', vi: 'Vấn đề là…', ex: 'I want to post every day. The thing is, I have a job.', exVi: 'Mình muốn ngày nào cũng đăng. Vấn đề là mình còn đi làm.', more: 'Kiểu nói miệng. Báo trước lý do thật.' },
          { w: 'In other words, …', pos: 'mẫu', ipa: '/ɪn ˈʌðər ˌwɝːdz/', vi: 'Nói cách khác,…', ex: "It's free for ten days. In other words, you pay later.", exVi: 'Miễn phí mười ngày. Nói cách khác, sau đó bạn trả tiền.', more: 'Câu sau phải **dễ hơn** câu trước.' },
          { w: 'This part is really important.', pos: 'câu', ipa: '/ˌðɪs pɑːrt ɪz ˌrɪli ɪmˈpɔːrtnt/', vi: 'Chỗ này rất quan trọng.', ex: "Listen carefully. This part is really important.", exVi: 'Nghe kỹ nhé. Chỗ này rất quan trọng.', more: 'Dùng một hai lần mỗi video. Chỗ nào cũng quan trọng thì không chỗ nào quan trọng.' },
          { w: 'I almost forgot.', pos: 'câu', ipa: '/aɪ ˌɔːlmoʊst fərˈɡɑːt/', vi: 'Suýt nữa thì quên.', ex: "Oh, I almost forgot. You'll need a pen.", exVi: 'À, suýt nữa thì quên. Bạn cần một cây bút.' },
          { w: 'Let me put it simply.', pos: 'câu', ipa: '/ˌlet mi ˌpʊt ɪt ˈsɪmpli/', vi: 'Để mình nói cho đơn giản.', ex: 'Let me put it simply: small steps, every day.', exVi: 'Để mình nói cho đơn giản: từng bước nhỏ, mỗi ngày.' },
          { w: 'Anyway, back to …', pos: 'mẫu', ipa: '/ˈeniweɪ ˌbæk tə/', vi: 'Thôi, quay lại chuyện…', ex: 'Anyway, back to our list.', exVi: 'Thôi, quay lại danh sách của mình.', more: 'Thú nhận mình lạc đề rồi về bài. Nghe rất tự nhiên.' },
          { w: 'so that you never …', pos: 'mẫu', ipa: '/soʊ ðət jə ˈnevər/', vi: 'để bạn không bao giờ…', ex: 'Write it down so that you never forget it.', exVi: 'Viết ra để bạn không bao giờ quên.', more: 'so that + câu = để mà. Nói nhanh hay bỏ that.' },
          { w: 'What does that mean?', pos: 'câu', ipa: '/ˌwʌt dəz ˌðæt ˈmiːn/', vi: 'Thế nghĩa là sao?', ex: "It's open source. What does that mean? Anyone can read the code.", exVi: 'Nó là mã nguồn mở. Thế nghĩa là sao? Ai cũng đọc được mã.', more: 'Tự hỏi rồi tự trả lời: cách nhấn hay khi giảng.' },
          { w: 'Let me back up a little.', pos: 'câu', ipa: '/ˌlet mi ˌbæk ˈʌp ə ˌlɪtl/', vi: 'Để mình quay lại một chút.', ex: "Wait, let me back up a little. What is a server?", exVi: 'Khoan, để mình quay lại một chút. Máy chủ là gì?', more: 'back up (động từ) = lùi lại. a backup (danh từ) = bản sao lưu.' },
          { w: 'as simple as that', pos: 'cụm', ipa: '/əz ˌsɪmpl əz ˈðæt/', vi: 'chỉ đơn giản vậy thôi', ex: "Click Save. It's as simple as that.", exVi: 'Bấm Save. Chỉ đơn giản vậy thôi.' },
          { w: 'You know what I mean?', pos: 'câu', ipa: '/jə ˌnoʊ wʌt aɪ ˈmiːn/', vi: 'Bạn hiểu ý mình chứ?', ex: "It feels heavy. You know what I mean?", exVi: 'Nó cứ nặng nề sao ấy. Bạn hiểu ý mình chứ?', more: 'Thân mật. Trong bài dạy chỉ dùng thưa thôi.' },
          { w: 'the whole time', pos: 'cụm', ipa: '/ðə ˌhoʊl ˈtaɪm/', vi: 'suốt từ đầu tới cuối', ex: 'He smiled the whole time.', exVi: 'Anh ấy cười suốt từ đầu tới cuối.' },
        ],
      },
      { t: 'h', text: '2. Ngắt cụm, không ngắt từng chữ' },
      { t: 'p', text: 'Dấu **/** là chỗ nghỉ. Mỗi cụm nói liền một hơi. Từ in đậm nói rõ hơn.' },
      {
        t: 'examples',
        items: [
          { en: 'The **thing** is, / I was reading / the **whole** time.', vi: 'Vấn đề là / mình cứ đọc / suốt.' },
          { en: 'I keep a **backup**. / In **other** words, / a **second** copy.', vi: 'Mình giữ bản sao lưu. / Nói cách khác, / một bản thứ hai.' },
          { en: 'Do it every **Friday** / so that you never lose / more than a **week**.', vi: 'Thứ Sáu nào cũng làm / để không bao giờ mất / quá một tuần.' },
        ],
      },
      {
        t: 'phatam',
        id: 'vld5-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: /ð/ và /θ/ đứng gần nhau trong **the thing, other**, và giữ hơi hết một cụm.',
        items: [
          { text: 'The thing is, I forgot.', ipa: 'ðə θɪŋ ɪz aɪ fərɡɑːt', vi: 'the có /ð/ rung, thing có /θ/ không rung' },
          { text: "In other words, it's free.", ipa: 'ɪn ʌðər wɝːdz ɪts friː', vi: 'words có /dz/ cuối' },
          { text: 'This part is important.', ipa: 'ðɪs pɑːrt ɪz ɪmpɔːrtnt', vi: 'important nhấn âm giữa' },
          { text: 'Let me put it simply.', ipa: 'let mi pʊt ɪt sɪmpli', vi: 'put‿it nối liền' },
          { text: 'What does that mean?', ipa: 'wʌt dəz ðæt miːn', vi: 'does đọc nhẹ /dəz/' },
          { text: "It's as simple as that.", ipa: 'ɪts əz sɪmpl əz ðæt', vi: 'hai chữ as đều nhẹ /əz/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Từ khó. In other words, + câu dễ.',
            vi: 'Cứ sau mỗi từ khó là một câu dễ.',
            examples: [
              { en: "The app crashed. In other words, it closed by itself.", vi: 'Ứng dụng bị sập. Nói cách khác, nó tự đóng.' },
              { en: "It's in beta. In other words, it isn't finished yet.", vi: 'Nó đang thử nghiệm. Nói cách khác, chưa xong.' },
              { en: 'The class is online. In other words, you can stay home.', vi: 'Lớp học trên mạng. Nói cách khác, bạn ở nhà cũng được.' },
            ],
          },
          {
            formula: 'V + … + so that + chủ ngữ + can / never …',
            vi: 'Nói việc cần làm kèm mục đích.',
            examples: [
              { en: 'Use big letters so that everyone can read them.', vi: 'Dùng chữ to để ai cũng đọc được.' },
              { en: 'I speak slowly so that beginners can follow.', vi: 'Mình nói chậm để người mới theo kịp.' },
              { en: 'Turn off your phone so that nobody calls you.', vi: 'Tắt điện thoại đi để không ai gọi.' },
            ],
          },
          {
            formula: 'The thing is, + câu.',
            vi: 'Nói ra điều làm mình vướng.',
            examples: [
              { en: "The thing is, I don't like my voice.", vi: 'Vấn đề là mình không thích giọng mình.' },
              { en: 'The thing is, most people never start.', vi: 'Vấn đề là phần lớn mọi người chẳng bao giờ bắt đầu.' },
              { en: "It's a great tool. The thing is, it's not free.", vi: 'Công cụ hay lắm. Vấn đề là nó không miễn phí.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld5-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'The thing is, … · In other words, … · … so that …',
        items: [
          { q: 'Vấn đề là mình không có thời gian.', hint: 'the thing', answers: ["The thing is, I don't have time.", "The thing is, I don't have any time.", 'The thing is, I have no time.', "The thing is that I don't have time.", "The thing is, I don't have the time.", "The problem is, I don't have time.", "The problem is that I don't have time."], why: '**The thing is**, + câu' },
          { q: 'Mình nói chậm để bạn theo kịp.', hint: 'so that, follow', answers: ['I speak slowly so that you can follow.', 'I speak slowly so you can follow.', "I'm speaking slowly so that you can follow.", "I'm speaking slowly so you can follow.", 'I speak slowly so that you can follow me.', 'I speak slowly so you can follow me.', 'I talk slowly so that you can follow.', 'I talk slowly so you can follow.'], why: '**so that** you can follow' },
          { q: 'Nói cách khác, nó miễn phí.', hint: 'other words', answers: ["In other words, it's free."], why: 'in other **words**, số nhiều' },
          { q: 'Suýt nữa thì quên.', hint: 'almost', answers: ['I almost forgot.', 'I nearly forgot.', 'Oh, I almost forgot.', 'I almost forgot it.'], why: 'almost + **V2**' },
          { q: 'Thôi, quay lại câu hỏi đầu tiên.', hint: 'anyway', answers: ['Anyway, back to the first question.', "Anyway, let's go back to the first question.", "Anyway, let's get back to the first question.", 'Anyway, back to question one.', 'Anyway, back to our first question.'], why: 'back **to**' },
          { q: 'Để mình nói cho đơn giản.', hint: 'put it', answers: ['Let me put it simply.', 'Let me put this simply.', "I'll put it simply.", 'Let me say it simply.', 'Let me make it simple.', 'Let me keep it simple.'], why: 'put it **simply**: trạng từ, có -ly' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~In the other word,…~~ → **In other words, …**',
          '~~I speak slowly for you can follow.~~ → **I speak slowly so that you can follow.**',
          '~~I almost forget.~~ khi vừa nhớ ra → **I almost forgot.**',
          '~~This part is importance.~~ → **This part is important.**',
          'Học thuộc cả bài rồi trả bài trước máy thường nghe cứng hơn là nói từ năm từ khoá, vì quên một chữ là đứng luôn.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld5-tu-noi',
    kind: 'speaking',
    title: 'Nói lại cho dễ & quay 75 giây từ năm từ khoá',
    goal: 'Nói lại ngay 5 ý khi người nghe chưa hiểu, rồi quay 75 giây chỉ nhìn năm từ khoá.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **một đoạn 75 giây không đọc giấy**.', 'Dán năm từ khoá ngay cạnh ống kính, chữ to, mỗi dòng một từ.'] },
      { t: 'h', text: '1. Người nghe chưa hiểu' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp bằng từ **dễ hơn** hoặc một ví dụ.' },
      {
        t: 'listen',
        id: 'vld5-hoi-bat-ngo',
        title: 'Five confused faces',
        note: 'Đừng lặp lại câu cũ to hơn. Hãy đổi cách nói.',
        lines: [
          { who: '1', voice: 'uk-nu', text: "Sorry, what's a backup?", vi: 'Xin lỗi, sao lưu là gì ạ?' },
          { who: '2', voice: 'us-nam', text: 'Why do I need two copies?', vi: 'Sao tôi cần tới hai bản?' },
          { who: '3', voice: 'uk-nam', text: "You're talking about your cat now. What about the files?", vi: 'Bạn đang nói sang con mèo rồi. Còn chuyện tệp thì sao?' },
          { who: '4', voice: 'us-nu', text: "That was a lot. What's the main point?", vi: 'Nhiều quá. Ý chính là gì?' },
          { who: '5', voice: 'uk-nu', text: 'Do you read from a script?', vi: 'Bạn có đọc kịch bản không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld5-dap-nao',
        title: 'Lời đáp nào giúp người nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['A backup is when you do a backup.', "It's a second copy, just in case.", 'You should know this word already.'], correct: 1, why: 'Nói bằng từ dễ. **just in case** = phòng khi cần.' },
          { q: 'Câu số 2', options: ['So that you never lose your work.', 'Because two is more than one copy.', 'Yes, you need two.'], correct: 0, why: 'Hỏi vì sao cần: nói **mục đích** bằng so that.' },
          { q: 'Câu số 3', options: ['My cat is three years old now, actually.', 'I have no files.', "You're right. Anyway, back to the files."], correct: 2, why: 'Nhận lạc đề, rồi **Anyway, back to …**' },
          { q: 'Câu số 4', options: ['The main point was at the start of the video.', 'Let me put it simply: keep two copies.', 'It was not a lot.'], correct: 1, why: 'Gói lại trong **một câu ngắn**.' },
          { q: 'Câu số 5', options: ['No, just a few key words.', 'Yes, I like to read books at night.', 'I read it last week.'], correct: 0, why: 'key words = từ khoá.' },
        ],
      },
      { t: 'h', text: '2. Năm từ khoá, 75 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung nói từ khoá',
        steps: [
          { label: 'Chuyện', sub: 'Last year, I …' },
          { label: 'Vấn đề', sub: 'The thing is, …' },
          { label: 'Ý chính', sub: '… In other words, …' },
          { label: 'Chỗ cần nhớ', sub: 'This part is really important: …' },
          { label: 'Làm ngay', sub: "Do it today, so that … It's as simple as that." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Ivy nói từ năm từ: bag, heavy, list, evening, light',
        lines: [
          { who: 'Ivy', role: 'c', text: 'I used to carry a huge bag to work every day. Laptop, books, two water bottles, an umbrella. I looked like I was moving house.', vi: 'Trước đây ngày nào mình cũng vác một cái túi khổng lồ đi làm. Máy tính, sách, hai chai nước, ô. Trông như đang chuyển nhà.' },
          { who: 'Ivy', role: 'c', text: "The thing is, I only used three things. The rest was just in case. My back hurt the whole time.", vi: 'Vấn đề là mình chỉ dùng ba thứ. Phần còn lại là để phòng hờ. Lưng mình đau suốt.' },
          { who: 'Ivy', role: 'c', text: "So I started a list. In other words, I wrote down what I really used, every day, for one week.", vi: 'Nên mình bắt đầu ghi danh sách. Nói cách khác, mình viết ra những thứ thật sự dùng, mỗi ngày, trong một tuần.' },
          { who: 'Ivy', role: 'c', text: "This part is really important: pack your bag in the evening, not in the morning. In the morning, you're in a hurry, and you put in everything.", vi: 'Chỗ này rất quan trọng: soạn túi buổi tối, đừng soạn buổi sáng. Buổi sáng bạn vội, và cái gì cũng nhét vào.' },
          { who: 'Ivy', role: 'c', text: "Try it tonight. Your bag will be lighter, and so will you. It's as simple as that.", vi: 'Tối nay thử nhé. Túi sẽ nhẹ hơn, mà bạn cũng nhẹ người hơn. Chỉ đơn giản vậy thôi.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld5-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Write down five key words about something you do every day. Then talk about it for 75 seconds without reading.',
          'Explain one difficult word from your job. Then say it again in simpler words.',
          'What do you do when you forget what you wanted to say?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ trợ lý AI rút bài viết thành từ khoá' },
      {
        t: 'examples',
        items: [
          { en: 'Turn this text into five key words. No sentences.', vi: 'Rút đoạn này thành năm từ khoá. Không viết câu.' },
          { en: 'Which words here are too difficult for a beginner?', vi: 'Từ nào ở đây quá khó với người mới?' },
          { en: 'Say this in simpler words, in one short sentence.', vi: 'Nói lại ý này bằng từ dễ hơn, trong một câu ngắn.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld5-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 5',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 2 tới Ngày 4.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld5-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn nói to để người ngồi cuối nghe được:', options: ['I speak loudly so that people at the back can hear.', 'I speak loudly for that people at the back can hear me.', 'I speak loudly so people at the back to hear.'], correct: 0, why: '**so that** + chủ ngữ + can' },
          { q: 'Nói lại một ý cho dễ:', options: ['In other word, it is slow.', 'In others words, it is slow.', 'In other words, it is slow.'], correct: 2, why: '**In other words**' },
          { q: 'Bạn vừa nhớ ra một điều:', options: ['Oh, I almost forget it now.', 'Oh, I almost forgot.', 'Oh, I almost forgetting.'], correct: 1, why: 'almost **forgot**' },
          { q: 'Bạn lạc đề và muốn quay về bài:', options: ['Anyway, back to the lesson.', 'Anyway, back in lesson again.', 'Anyway, I back the lesson.'], correct: 0, why: '**back to**' },
          { q: '(Ôn Ngày 4) Giới thiệu bếp nhà bạn:', options: ['This is where do I cook dinner.', 'This is where I cook dinner.', 'This is I where cook dinner.'], correct: 1, why: 'where **I cook**' },
          { q: '(Ôn Ngày 3) Bạn vừa ăn xong:', options: ['I just finish my lunch now.', 'I am just finished to eat.', "I've just finished lunch."], correct: 2, why: '**have just** + V3' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld5-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'The ___ is, I hate my own voice.', hint: 'vấn đề', answers: ['thing', 'problem', 'truth'], why: 'The **thing** is, …' },
          { q: 'Write it down ___ that you remember it.', hint: 'để mà', answers: ['so'], why: '**so** that' },
          { q: 'Let me put it ___: practice every day.', hint: 'simple, trạng từ', answers: ['simply'], why: 'put it **simply**' },
          { q: 'She was on her phone the whole ___.', hint: 'suốt', answers: ['time', 'day', 'evening', 'morning', 'night', 'way', 'week'], why: 'the whole **time**' },
          { q: "(Ôn Ngày 2) I've been cooking ___ I was ten.", hint: 'từ khi', answers: ['since'], why: '**since** I was ten' },
          { q: '(Ôn Ngày 4) It smells ___ rain.', hint: 'có mùi như', answers: ['like', 'of'], why: 'smells **like** rain' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld5-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Chỗ này rất quan trọng.', hint: 'part', answers: ['This part is really important.', 'This part is very important.', 'This part is so important.', 'This bit is really important.', 'This is really important.', 'This is very important.', 'This is a very important part.'] },
          { q: 'Thế nghĩa là sao?', hint: 'mean', answers: ['What does that mean?', 'What does it mean?', 'What does this mean?', 'So what does that mean?'] },
          { q: 'Bấm vào đây. Chỉ đơn giản vậy thôi.', hint: 'as simple as', answers: ["Click here. It's as simple as that.", "Click here, it's as simple as that.", "Tap here. It's as simple as that.", "Click here. It's that simple.", "Tap here. It's that simple.", "Click on this. It's as simple as that."] },
          { q: 'Để mình quay lại một chút.', hint: 'back up', answers: ['Let me back up a little.', 'Let me back up a bit.', 'Let me go back a little.', 'Let me go back a bit.', 'Let me back up for a second.'] },
          { q: '(Ôn Ngày 3) Mình định đọc sách, nhưng rốt cuộc lại ngủ.', hint: 'plan, end up', answers: ['I was planning to read, but I ended up sleeping.', 'I was planning to read a book, but I ended up sleeping.', 'I planned to read, but I ended up sleeping.', 'I was going to read, but I ended up sleeping.', 'I planned to read a book, but I ended up sleeping.', 'I was going to read a book, but I ended up sleeping.', 'I was planning to read, but ended up sleeping.', 'I was planning to read books, but I ended up sleeping.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld5-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Mục đích', spell: 'Use big letters so that everyone can read them.', answer: 'Use big letters so that everyone can read them.' },
          { label: 'Vấn đề', spell: "It's a great tool. The thing is, it's not free.", answer: "It's a great tool. The thing is, it's not free.", alt: ["It is a great tool. The thing is, it is not free."] },
          { label: 'Nói lại', spell: "In other words, it isn't finished yet.", answer: "In other words, it isn't finished yet.", alt: ['In other words, it is not finished yet.', "In other words, it's not finished yet."] },
          { label: 'Về bài', spell: 'Anyway, back to our list.', answer: 'Anyway, back to our list.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 6: **mở một bài dạy**: học gì, cần gì, đi qua mấy phần. Tối nay chọn đề tài bạn sẽ dạy suốt chặng này.'] },
    ],
  },
];
