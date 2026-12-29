/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 10: hỏi và trả lời người học. Kiểm người ta hiểu chưa, hỏi lại cho rõ, nói thật khi chưa biết.
 * Bắc cầu Ngày 18 trả lời "nói rõ hơn đi" ngoài đời; ngày này xử lý câu hỏi trong lớp và ở phần bình luận.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld10-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_10: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld10-nghe',
    kind: 'listening',
    title: 'Nghe: buổi hỏi đáp đầu tiên',
    goal: 'Nghe một buổi hỏi đáp trực tuyến và nhận ra ba cách đáp: biết, chưa rõ câu hỏi, chưa biết.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: kể lại một lỗi bạn đã sửa trong **30 giây**: nó ghi gì, bạn thử gì, rốt cuộc là gì.',
          'Hôm nay bạn trả lời **sáu câu hỏi của người học**, kể cả câu nghe chưa rõ và câu bạn chưa biết.',
          'Không biết hết là bình thường. Cần nói được "Let me get back to you on that" rồi **quay lại thật**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['woman-teacher', 'raised-hand', 'speech-balloon', 'red-question-mark'],
        caption: '**Trinh** mở buổi hỏi đáp trực tuyến đầu tiên. **Ivy** và **Oscar** đều có mặt.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm có **mấy câu hỏi**. **Lượt 2**: **1×**, tìm câu Trinh phải hỏi lại và câu cô chưa biết. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld10-nghe-canh',
        title: 'Any questions so far?',
        note: 'Trinh làm gì với câu cô chưa biết?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "OK, any questions so far? There are no silly questions here.", vi: 'Rồi, tới giờ có ai hỏi gì không? Ở đây không có câu hỏi nào là ngớ ngẩn.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Yes, I have one. How often should I save?', vi: 'Có, mình có một câu. Mình nên lưu bao lâu một lần?' },
          { who: 'Trinh', voice: 'us-nu', text: 'Do you mean save the file, or make a commit?', vi: 'Ý bạn là lưu tệp, hay tạo commit?' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Make a commit.', vi: 'Tạo commit.' },
          { who: 'Trinh', voice: 'us-nu', text: "Ah, OK. It depends, but I do it every time I finish something small. Maybe five times a day. Does that answer your question?", vi: 'À, được. Còn tuỳ, nhưng mình làm mỗi khi xong một việc nhỏ. Chắc khoảng năm lần một ngày. Vậy đã đúng câu bạn hỏi chưa?' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Yes, thanks. That clears it up.', vi: 'Rồi, cảm ơn. Vậy là rõ rồi.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'I have a hard one. Can Git save very big videos?', vi: 'Mình có một câu khó. Git lưu được video rất lớn không?' },
          { who: 'Trinh', voice: 'us-nu', text: "That's a great one, and I'm not sure. I know it isn't made for big files, but I've never tried. Let me get back to you on that.", vi: 'Câu này hay, mà mình không chắc. Mình biết nó không làm ra cho tệp lớn, nhưng mình chưa thử bao giờ. Để mình xem rồi trả lời bạn sau.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'No problem. Thanks for being honest.', vi: 'Không sao. Cảm ơn bạn đã nói thật.' },
          { who: 'Trinh', voice: 'us-nu', text: "I'll look it up tonight and post the answer under the video. OK, we have time for one more.", vi: 'Tối nay mình sẽ tra rồi đăng câu trả lời dưới video. Rồi, còn thời gian cho một câu nữa.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld10-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao Trinh hỏi lại Ivy?', options: ['Vì mạng bị ngắt quãng', 'Vì Ivy nói quá nhỏ', 'Vì "save" có hai nghĩa ở đây', 'Vì cô không thích câu hỏi đó'], correct: 2, why: '"**Do you mean** save the file, **or** make a commit?"' },
          { q: 'Trinh tạo commit khi nào?', options: ['Khi xong một việc nhỏ', 'Mỗi tối trước khi ngủ', 'Khi có người nhắc', 'Đúng năm phút một lần'], correct: 0, why: '"**every time I finish something small**"' },
          { q: 'Oscar hỏi về cái gì?', options: ['Giá của khoá học', 'Số bài trong khoá', 'Cách quay video đẹp hơn', 'Lưu video rất lớn'], correct: 3, why: '"Can Git save **very big videos**?"' },
          { q: 'Trinh trả lời Oscar thế nào?', options: ['Nói bừa một con số', 'Nói chưa chắc, sẽ tra lại', 'Bảo anh tự đi tìm trên mạng', 'Bỏ qua câu hỏi'], correct: 1, why: '"**I\'m not sure** … Let me **get back to you** on that."' },
          { q: 'Câu trả lời cho Oscar sẽ ở đâu?', options: ['Dưới video', 'Trong email riêng', 'Ở buổi học sau', 'Trong một video mới'], correct: 0, why: '"I\'ll look it up tonight and **post the answer under the video**."' },
        ],
      },
      { t: 'h', text: '2. Ba loại câu hỏi, ba cách đáp' },
      {
        t: 'table',
        head: ['Tình huống', 'Câu dùng', 'Rồi làm gì'],
        rows: [
          ['Biết', 'It depends, but usually … / Yes, because …', 'Hỏi lại: Does that answer your question?'],
          ['Chưa rõ câu hỏi', 'Do you mean … or …?', 'Chờ họ chọn rồi mới trả lời'],
          ['Biết một phần', "I know …, but I'm not sure about …", 'Nói rõ phần nào chắc, phần nào không'],
          ['Chưa biết', 'Let me get back to you on that.', 'Hẹn lúc nào, ở đâu, và làm thật'],
          ['Ngoài bài', "That's a big topic. We'll cover it in lesson five.", 'Chỉ nói vậy nếu bài đó có thật'],
        ],
      },
      {
        t: 'dictation',
        id: 'vld10-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Mời hỏi', spell: 'Any questions so far?', answer: 'Any questions so far?' },
          { label: 'Hỏi lại', spell: 'Do you mean save the file, or make a commit?', answer: 'Do you mean save the file, or make a commit?' },
          { label: 'Kiểm', spell: 'Does that answer your question?', answer: 'Does that answer your question?' },
          { label: 'Hẹn trả lời', spell: 'Let me get back to you on that.', answer: 'Let me get back to you on that.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld10-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: mời hỏi, hỏi lại, hẹn trả lời',
    goal: 'Nói trôi 12 cụm câu hỏi đáp, trả lời thật mà vẫn vững.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Hỏi xong thì **chờ năm giây**. Người học cần thời gian nghĩ ra câu hỏi bằng tiếng Anh.', 'Nhắc lại câu hỏi trước khi trả lời: cả lớp cùng nghe, mà bạn có thêm vài giây nghĩ.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Any questions so far?', pos: 'câu', ipa: '/ˌeni ˈkwestʃənz soʊ ˌfɑːr/', vi: 'Tới giờ có ai hỏi gì không?', ex: "That's part one. Any questions so far?", exVi: 'Đó là phần một. Tới giờ có ai hỏi gì không?', more: 'so far = tính tới lúc này.' },
          { w: 'Does that make sense?', pos: 'câu', ipa: '/dəz ˌðæt meɪk ˈsens/', vi: 'Như vậy có dễ hiểu không?', ex: "So the dot means everything. Does that make sense?", exVi: 'Vậy dấu chấm nghĩa là mọi thứ. Như vậy có dễ hiểu không?', more: 'Lịch sự hơn "Do you understand?": lỗi nếu có là ở **lời giảng**, không ở người nghe.' },
          { w: 'Do you mean … or …?', pos: 'mẫu', ipa: '/də jə ˈmiːn … ɔːr/', vi: 'Ý bạn là… hay…?', ex: 'Do you mean the first video or the second one?', exVi: 'Ý bạn là video đầu hay video thứ hai?' },
          { w: "There's no single right way.", pos: 'câu', ipa: '/ðerz ˌnoʊ ˌsɪŋɡl ˌraɪt ˈweɪ/', vi: 'Không có một cách đúng duy nhất.', ex: "There's no single right way. It depends on what you need.", exVi: 'Không có một cách đúng duy nhất. Còn tuỳ vào bạn cần gì.', more: 'Nói tuỳ thì nên kể tiếp tuỳ vào cái gì: It depends **on** …' },
          { w: 'Does that answer your question?', pos: 'câu', ipa: '/dəz ˌðæt ˈænsər jər ˌkwestʃən/', vi: 'Vậy đã đúng câu bạn hỏi chưa?', ex: 'About five a day. Does that answer your question?', exVi: 'Khoảng năm lần một ngày. Vậy đã đúng câu bạn hỏi chưa?' },
          { w: "I'm not sure, but …", pos: 'mẫu', ipa: '/aɪm ˌnɑːt ˈʃʊr bət/', vi: 'Mình không chắc, nhưng…', ex: "I'm not sure, but I can show you how to check.", exVi: 'Mình không chắc, nhưng mình chỉ bạn cách kiểm được.' },
          { w: 'Let me get back to you on that.', pos: 'câu', ipa: '/ˌlet mi ɡet ˈbæk tə jə ɑːn ˌðæt/', vi: 'Để mình xem rồi trả lời bạn sau.', ex: "I've never tried it. Let me get back to you on that.", exVi: 'Mình chưa thử bao giờ. Để mình xem rồi trả lời bạn sau.', more: 'get back to **someone** on **something**.' },
          { w: "I'll look it up.", pos: 'câu', ipa: '/aɪl ˌlʊk ɪt ˈʌp/', vi: 'Mình sẽ tra xem.', ex: "I don't remember the number. I'll look it up.", exVi: 'Mình không nhớ con số. Mình sẽ tra xem.', more: 'look **it** up, không nói look up it.' },
          { w: 'Thanks for asking that.', pos: 'câu', ipa: '/ˌθæŋks fər ˈæskɪŋ ˌðæt/', vi: 'Cảm ơn bạn đã hỏi câu đó.', ex: 'Thanks for asking that. A lot of people wonder.', exVi: 'Cảm ơn bạn đã hỏi câu đó. Nhiều người cũng thắc mắc.' },
          { w: "We'll get to that later.", pos: 'câu', ipa: '/wil ˈɡet tə ðæt ˌleɪtər/', vi: 'Phần đó mình sẽ nói sau.', ex: "Good eye! We'll get to that later in this lesson.", exVi: 'Tinh mắt đấy! Phần đó mình sẽ nói sau trong bài này.' },
          { w: "Who wants to go first?", pos: 'câu', ipa: '/ˌhuː ˌwɑːnts tə ɡoʊ ˈfɝːst/', vi: 'Ai muốn nói trước nào?', ex: "Let's share our answers. Who wants to go first?", exVi: 'Chia sẻ câu trả lời nhé. Ai muốn nói trước nào?', more: 'Who làm chủ ngữ: động từ có -s, không thêm does.' },
          { w: 'We have time for one more.', pos: 'câu', ipa: '/wi hæv ˈtaɪm fər ˌwʌn ˈmɔːr/', vi: 'Còn thời gian cho một câu nữa.', ex: 'We have time for one more. Yes, Ivy?', exVi: 'Còn thời gian cho một câu nữa. Mời Ivy?' },
        ],
      },
      { t: 'h', text: '2. Câu hỏi kiểm hiểu thật' },
      {
        t: 'table',
        head: ['Hỏi vậy ai cũng "yes"', 'Hỏi vậy mới biết họ hiểu tới đâu'],
        rows: [
          ['Do you understand?', 'Can you tell me what the dot means?'],
          ['Is it clear?', 'What do you type first?'],
          ['OK?', 'What happens if I skip this step?'],
          ['Everybody good?', 'Say it in your own words.'],
        ],
        caption: 'Hỏi kiểu bên phải thì đừng gọi đích danh ngay. Cho cả lớp nghĩ vài giây rồi mới mời một người.',
      },
      {
        t: 'phatam',
        id: 'vld10-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **questions** /ˈkwestʃənz/, và chuỗi nhẹ **get back to you on that**.',
        items: [
          { text: 'Any questions so far?', ipa: 'eni kwestʃənz soʊ fɑːr', vi: 'questions: /kw/ đầu, /tʃ/ giữa, /nz/ cuối' },
          { text: 'Does that make sense?', ipa: 'dəz ðæt meɪk sens', vi: 'sense kết thúc bằng /s/, khác send' },
          { text: 'It depends on the size.', ipa: 'ɪt dɪpendz ɑːn ðə saɪz', vi: 'depends‿on nối liền' },
          { text: "I'll look it up.", ipa: 'aɪl lʊk ɪt ʌp', vi: 'look‿it‿up nối thành một chuỗi' },
          { text: 'Let me get back to you.', ipa: 'let mi ɡet bæk tə jə', vi: 'sức vào back; to you rất nhẹ' },
          { text: 'Who wants to go first?', ipa: 'huː wɑːnts tə ɡoʊ fɝːst', vi: 'first có /st/ cuối' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Do you mean A or B?',
            vi: 'Đưa hai khả năng cho người ta chọn, đỡ phải hỏi lại từ đầu.',
            examples: [
              { en: 'Do you mean on a phone or on a laptop?', vi: 'Ý bạn là trên điện thoại hay trên máy tính?' },
              { en: 'Do you mean today or in general?', vi: 'Ý bạn là hôm nay hay nói chung?' },
              { en: "Sorry, do you mean the red one?", vi: 'Xin lỗi, ý bạn là cái màu đỏ à?' },
            ],
          },
          {
            formula: 'It depends on + danh từ / how, what, where + câu.',
            vi: 'Trả lời "tuỳ" rồi nói tuỳ vào gì.',
            examples: [
              { en: 'It depends on your budget.', vi: 'Tuỳ vào ngân sách của bạn.' },
              { en: 'It depends on what you want to do with it.', vi: 'Tuỳ vào bạn muốn dùng nó làm gì.' },
              { en: 'It depends on how fast you type.', vi: 'Tuỳ vào bạn gõ nhanh cỡ nào.' },
            ],
          },
          {
            formula: "I'm not sure, but I'll + V … by …",
            vi: 'Chưa biết, nhưng hẹn rõ việc và hạn.',
            examples: [
              { en: "I'm not sure, but I'll find out by Friday.", vi: 'Mình không chắc, nhưng trước thứ Sáu mình sẽ tìm ra.' },
              { en: "I don't know yet. I'll ask a friend and tell you tomorrow.", vi: 'Mình chưa biết. Mình sẽ hỏi bạn rồi mai nói bạn nghe.' },
              { en: "I'm not sure about the price, but I'll check tonight.", vi: 'Mình không chắc về giá, nhưng tối nay mình sẽ xem.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld10-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "Do you mean … or …? · It depends on … · look it up · get back to you on that",
        items: [
          { q: 'Ý bạn là bài một hay bài hai?', hint: 'mean', answers: ['Do you mean lesson one or lesson two?', 'Do you mean lesson 1 or lesson 2?', 'Do you mean the first lesson or the second lesson?', 'Do you mean the first or the second lesson?', 'Do you mean the first lesson or the second one?', 'Do you mean lesson one or two?', 'You mean lesson one or lesson two?', 'Did you mean lesson one or lesson two?'], why: '**Do you mean** A or B?' },
          { q: 'Còn tuỳ vào thời tiết.', hint: 'depend', answers: ['It depends on the weather.', 'That depends on the weather.', 'Depends on the weather.'], why: 'depends **on**' },
          { q: 'Mình không chắc, nhưng mình sẽ tra xem.', hint: 'look up', answers: ["I'm not sure, but I'll look it up.", "I'm not sure, but I can look it up.", "I'm not sure, but I'll check.", "I'm not sure, but let me look it up.", "I'm not sure, but I'm going to look it up.", "I'm not certain, but I'll look it up."], why: 'look **it** up' },
          { q: 'Như vậy có dễ hiểu không?', hint: 'sense', answers: ['Does that make sense?', 'Does it make sense?', 'Does this make sense?', 'Is that clear?'], why: 'Does that **make** sense?' },
          { q: 'Phần đó mình sẽ nói sau.', hint: 'get to', answers: ["We'll get to that later.", "I'll get to that later.", "We'll talk about that later.", "I'll talk about that later.", "We'll come to that later.", "We'll cover that later.", "We're going to get to that later.", "We'll get to that part later."], why: 'get **to** that later' },
          { q: 'Để mình xem rồi trả lời bạn sau.', hint: 'get back', answers: ['Let me get back to you on that.', "I'll get back to you on that.", 'Let me get back to you.', "I'll get back to you.", 'Let me get back to you about that.', "I'll get back to you about that.", 'Let me check and get back to you.', "I'll check and get back to you.", 'Let me get back to you later.', "Let me get back to you on this."], why: 'get back **to you on** that' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Is there anyone have question?~~ → **Any questions?** hoặc **Does anyone have a question?**',
          '~~It depends the size.~~ → **It depends on the size.**',
          '~~I will look up it.~~ → **I\'ll look it up.**',
          '~~Who want to go first?~~ → **Who wants to go first?**',
          'Trả lời bừa một câu để khỏi mất mặt thì lần sau người học hết tin. "I\'m not sure yet" kèm một lời hẹn rõ ràng nghe chuyên nghiệp hơn.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld10-tu-noi',
    kind: 'speaking',
    title: 'Sáu câu hỏi của người học & quay hỏi đáp',
    goal: 'Đáp ngay 6 câu hỏi đủ kiểu, rồi quay một video hỏi đáp 90 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **video hỏi đáp 90 giây** với ba câu hỏi. Lấy câu hỏi thật của bạn bè nếu có.', 'Trong ba câu, cố ý chọn **một câu bạn chưa biết** để tập nói thật.'] },
      { t: 'h', text: '1. Sáu câu hỏi' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, quyết định: **biết, cần hỏi lại, hay chưa biết**. Rồi nói.' },
      {
        t: 'listen',
        id: 'vld10-hoi-bat-ngo',
        title: 'Six questions from students',
        note: 'Câu nào mơ hồ thì hỏi lại bằng Do you mean … or …?',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'How long does it take to learn this?', vi: 'Học cái này mất bao lâu?' },
          { who: '2', voice: 'us-nam', text: 'Is it safe?', vi: 'Nó có an toàn không?' },
          { who: '3', voice: 'uk-nam', text: 'Does this work on a ten-year-old laptop?', vi: 'Máy tính mười năm tuổi chạy được không?' },
          { who: '4', voice: 'us-nu', text: 'Sorry, I still don\'t understand the last part.', vi: 'Xin lỗi, phần cuối tôi vẫn chưa hiểu.' },
          { who: '5', voice: 'uk-nu', text: 'Are we going to learn about branches?', vi: 'Mình có học về nhánh không?' },
          { who: '6', voice: 'us-nam', text: 'Why do you do it that way? My friend does it differently.', vi: 'Sao bạn làm kiểu đó? Bạn tôi làm khác.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld10-dap-nao',
        title: 'Lời đáp nào vừa thật vừa giúp được? (6 câu)',
        items: [
          { q: 'Câu số 1', options: ['It depends on your time. About a week for the basics.', 'You will learn everything in only ten minutes, I promise.', 'I learned it very fast.'], correct: 0, why: '**It depends on …**, rồi vẫn cho một con số để hình dung.' },
          { q: 'Câu số 2', options: ['Yes, everything on the internet is always very safe.', 'Do you mean for your files, or for your account?', 'Safe is an adjective.'], correct: 1, why: 'Câu hỏi quá rộng: **hỏi lại** cho rõ.' },
          { q: 'Câu số 3', options: ['Buy a new laptop first, then come back here.', 'My laptop is two years old.', "I haven't tried. Let me get back to you."], correct: 2, why: 'Chưa thử thì nói **chưa thử**, rồi hẹn trả lời.' },
          { q: 'Câu số 4', options: ['Thanks for telling me. Which word was hard?', 'Please watch the whole video again, slowly.', 'But I explained it.'], correct: 0, why: 'Tìm đúng **chỗ vướng** rồi mới giảng lại.' },
          { q: 'Câu số 5', options: ['There are many trees with branches in the park.', "Yes, we'll get to that in lesson four.", 'No question, please.'], correct: 1, why: 'Hẹn đúng chỗ sẽ học.' },
          { q: 'Câu số 6', options: ["Your friend is wrong, and I'm right.", 'I always do it that way, every day of the week.', 'Both work. I find this one easier to read.'], correct: 2, why: 'Công nhận cách kia, rồi nói **lý do của mình**.' },
        ],
      },
      { t: 'h', text: '2. Video hỏi đáp 90 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Mỗi câu hỏi, bốn nhịp',
        steps: [
          { label: 'Đọc câu hỏi', sub: '… asks: How do I …?' },
          { label: 'Trả lời ngay', sub: 'Yes. / No. / It depends on …' },
          { label: 'Một lý do hoặc ví dụ', sub: 'Say you … / I do it this way because …' },
          { label: 'Kiểm và chuyển', sub: 'Does that make sense? OK, next one.' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Trinh trả lời ba câu ở phần bình luận',
        lines: [
          { who: 'Trinh', role: 'a', text: "I got a lot of questions this week, so let's answer three. First one: do I need to pay for Git? No. It's free, and it has always been free.", vi: 'Tuần này mình nhận nhiều câu hỏi lắm, nên trả lời ba câu nhé. Câu đầu: dùng Git có phải trả tiền không? Không. Nó miễn phí, xưa nay vẫn vậy.' },
          { who: 'Trinh', role: 'a', text: "Next: how many files can I add at once? As many as you like, but it depends on what you're doing. I add files that belong together. That way, my notes make sense later.", vi: 'Tiếp: mỗi lần thêm được mấy tệp? Bao nhiêu cũng được, nhưng còn tuỳ bạn đang làm gì. Mình thêm những tệp liên quan với nhau. Nhờ vậy sau này đọc ghi chú mới hiểu.' },
          { who: 'Trinh', role: 'a', text: 'The last one is hard: is Git good for music files? I know some people use it for music, but I never have, so I don\'t want to guess.', vi: 'Câu cuối khó: Git có hợp với tệp nhạc không? Mình biết có người dùng cho nhạc, nhưng mình thì chưa, nên không muốn đoán bừa.' },
          { who: 'Trinh', role: 'a', text: "If you've tried it, please tell us below. I'll look it up, too, and get back to you next Friday.", vi: 'Bạn nào thử rồi thì kể ở bên dưới nhé. Mình cũng sẽ tra, và thứ Sáu tuần sau trả lời bạn.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld10-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Record a 90-second question and answer video. Answer three questions about your topic. One of them should be difficult.',
          'A student asks something you do not know. What do you say, and what do you do next?',
          'You have just explained something. Ask two questions to check that your students really understand.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: trả lời bình luận' },
      {
        t: 'examples',
        items: [
          { en: 'Thanks for asking! Yes, it works on Windows, too.', vi: 'Cảm ơn bạn đã hỏi! Có, trên Windows cũng chạy.' },
          { en: "You're right, I made a mistake at 2:15. I'll add a note.", vi: 'Bạn nói đúng, mình sai ở phút 2:15. Mình sẽ thêm ghi chú.' },
          { en: "I'm not sure I understand. Do you mean the first step or the last one?", vi: 'Mình chưa chắc là hiểu đúng ý. Ý bạn là bước đầu hay bước cuối?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld10-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 10',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 6 tới Ngày 9.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld10-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Mời cả lớp đặt câu hỏi:', options: ['Does anyone have a question?', 'Is anyone have a question?', 'Does anyone has a question?'], correct: 0, why: '**Does** anyone **have** …?' },
          { q: 'Giá tuỳ vào cỡ:', options: ['It depends of the size.', 'It is depend on the size.', 'It depends on the size.'], correct: 2, why: '**depends on**' },
          { q: 'Bạn sẽ tra một từ:', options: ["I'll look up it after class.", "I'll look it up after class.", "I'll look after it up in class."], correct: 1, why: 'look **it** up. look after = chăm sóc.' },
          { q: 'Hỏi ai muốn thử:', options: ['Who wants to try?', 'Who want to try?', 'Who does want try?'], correct: 0, why: 'Who + **wants**' },
          { q: '(Ôn Ngày 9) Bạn đoán lỗi do mạng:', options: ['It might be the internet.', 'It might the internet.', 'It is might the internet.'], correct: 0, why: 'might **be**' },
          { q: '(Ôn Ngày 6) Nói trong bài sẽ học vì sao máy nóng:', options: ["We'll learn why does it get hot.", "We'll learn why gets it hot.", "We'll learn why it gets hot."], correct: 2, why: 'why **it gets** hot' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld10-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Any questions so ___?', hint: 'tới giờ', answers: ['far'], why: 'so **far**' },
          { q: 'Does that make ___?', hint: 'dễ hiểu', answers: ['sense'], why: 'make **sense**' },
          { q: "Let me get ___ to you tomorrow.", hint: 'trả lời sau', answers: ['back'], why: 'get **back** to you' },
          { q: 'Do you ___ the blue one or the green one?', hint: 'ý bạn là', answers: ['mean', 'want', 'like', 'need', 'prefer'], why: 'Do you **mean** … or …?' },
          { q: '(Ôn Ngày 9) It ___ "wrong password". I typed it twice.', hint: 'nó ghi', answers: ['says', 'said'], why: 'It **says**' },
          { q: "(Ôn Ngày 7) It's an app that ___ you learn words. (help)", hint: 'chia động từ', answers: ['helps'], why: 'an app that **helps**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld10-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Vậy đã đúng câu bạn hỏi chưa?', hint: 'answer', answers: ['Does that answer your question?', 'Did that answer your question?', 'Does this answer your question?', 'Have I answered your question?', 'Did I answer your question?'] },
          { q: 'Còn thời gian cho một câu nữa.', hint: 'time, one more', answers: ['We have time for one more.', 'We have time for one more question.', "There's time for one more.", "There's time for one more question.", "We've got time for one more question.", "We've got time for one more."] },
          { q: 'Cảm ơn bạn đã hỏi câu đó.', hint: 'thanks for', answers: ['Thanks for asking that.', 'Thank you for asking that.', 'Thanks for asking that question.', 'Thank you for asking that question.', 'Thanks for asking.', 'Thank you for asking.', 'Thanks for that question.'] },
          { q: 'Còn tuỳ vào bạn muốn làm gì.', hint: 'depend, what', answers: ['It depends on what you want to do.', 'That depends on what you want to do.', 'Depends on what you want to do.', 'It depends on what you want to make.', 'It depends what you want to do.'] },
          { q: '(Ôn Ngày 8) Để ý là con số đã đổi.', hint: 'notice, number', answers: ['Notice that the number has changed.', 'Notice that the number changed.', 'Notice the number has changed.', 'Notice how the number has changed.', "Notice that the number's changed."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld10-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Hỏi lại', spell: 'Do you mean on a phone or on a laptop?', answer: 'Do you mean on a phone or on a laptop?' },
          { label: 'Hẹn', spell: "I'm not sure, but I'll find out by Friday.", answer: "I'm not sure, but I'll find out by Friday.", alt: ['I am not sure, but I will find out by Friday.'] },
          { label: 'Kiểm hiểu', spell: 'What happens if I skip this step?', answer: 'What happens if I skip this step?' },
          { label: 'Tuỳ', spell: 'It depends on how fast you type.', answer: 'It depends on how fast you type.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 11: **giao bài và góp ý** cho người học. Tối nay nghĩ một bài tập nhỏ mà người học làm xong trong 15 phút.'] },
    ],
  },
];
