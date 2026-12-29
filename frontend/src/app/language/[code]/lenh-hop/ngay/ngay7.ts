/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 7: nêu ý kiến và từ chối lịch sự. Đề xuất, nêu lo ngại, nói không kèm phương án khác.
 * Giao tiếp Ngày 18 đồng ý và không đồng ý khi trò chuyện, Ngày 22 mặc cả đời thường; ngày này nói về ngày công, phạm vi và hạn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd7-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_7: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd7-nghe',
    kind: 'listening',
    title: 'Nghe: thêm một việc nữa trước thứ Hai?',
    goal: 'Nghe một lời từ chối lịch sự và nhận ra phương án thay thế.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: hỏi lại một câu mơ hồ rồi nói lại theo ý mình, trong **15 giây**.',
          'Hôm nay bạn **đề xuất**, **nêu lo ngại** và **nói không** mà không làm cuộc họp nguội đi.',
          'Công thức: **lý do thật + không được cái này + được cái kia**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['balance-scale', 'calendar', 'speech-balloon', 'handshake'],
        caption: 'Còn ba ngày làm việc là tới ngày ra mắt thử. **Hazel** chuyển lời khách xin thêm tính năng. **Tú** và **Gavin** thấy không kịp.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm **khách xin gì**. **Lượt 2**: **1×**, ghi lý do Tú nêu và cách Tú gỡ. **Lượt 3**: mở lời thoại, đọc theo phần của Tú.' },
      {
        t: 'listen',
        id: 'lhd7-nghe-canh',
        title: 'One more feature?',
        note: 'Thứ Hai khách nhận được gì, và cái gì để sau?',
        lines: [
          { who: 'Hazel', voice: 'uk-nu', text: 'The client has a new request. They want online payment by Monday.', vi: 'Khách có yêu cầu mới. Họ muốn có thanh toán trực tuyến trước thứ Hai.' },
          { who: 'Tú', voice: 'us-nam', text: 'Hmm. I understand why they want it, but my concern is time. We only have three working days.', vi: 'Hừm. Em hiểu vì sao họ muốn, nhưng em lo về thời gian. Mình chỉ có ba ngày làm việc.' },
          { who: 'Gavin', voice: 'uk-nam', text: "Same here. I'd need at least two days just to test it.", vi: 'Tôi cũng vậy. Riêng thử thôi tôi đã cần ít nhất hai ngày.' },
          { who: 'Hazel', voice: 'uk-nu', text: "So it's a no?", vi: 'Vậy là không?' },
          { who: 'Tú', voice: 'us-nam', text: "We won't be able to do payment by Monday. But we can add a phone number, so people can still pay a deposit by phone.", vi: 'Mình không làm kịp thanh toán trước thứ Hai được. Nhưng mình thêm số điện thoại được, để khách vẫn đặt cọc qua điện thoại.' },
          { who: 'Hazel', voice: 'uk-nu', text: 'And the real thing?', vi: 'Còn bản thật thì sao?' },
          { who: 'Tú', voice: 'us-nam', text: "I'd suggest two weeks after the launch. That gives us time to do it right.", vi: 'Em đề xuất hai tuần sau khi ra mắt. Như vậy mình đủ thời gian làm cho tử tế.' },
          { who: 'Gavin', voice: 'uk-nam', text: "I'm happy with that. I'd rather be late than lose someone's money.", vi: 'Tôi thấy ổn. Tôi thà trễ còn hơn làm mất tiền của người ta.' },
          { who: 'Hazel', voice: 'uk-nu', text: "Ha! I'll use that line. All right, I'll talk to them today.", vi: 'Ha! Tôi sẽ dùng câu đó. Được rồi, hôm nay tôi nói với họ.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd7-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Khách muốn thêm gì trước thứ Hai?', options: ['Một số điện thoại mới', 'Thêm chín quán nữa', 'Thanh toán trực tuyến', 'Một trang thực đơn khác'], correct: 2, why: '"They want **online payment** by Monday."' },
          { q: 'Tú lo điều gì?', options: ['Không đủ thời gian', 'Khách không trả tiền', 'Gavin nghỉ phép', 'Trang chạy quá chậm'], correct: 0, why: '"**My concern is time**. We only have three working days."' },
          { q: 'Tú đề nghị làm gì thay thế cho thứ Hai?', options: ['Dời ngày ra mắt', 'Thêm số điện thoại', 'Thuê thêm người làm', 'Bỏ phần đặt cọc luôn'], correct: 1, why: '"But we **can add a phone number**."' },
          { q: 'Khi nào làm thanh toán thật?', options: ['Đúng thứ Hai tới', 'Trong ba ngày nữa', 'Khi khách trả thêm tiền', 'Hai tuần sau ra mắt'], correct: 3, why: '"**Two weeks after the launch**."' },
          { q: 'Gavin thà chọn điều gì?', options: ['Trễ mà an toàn', 'Nhanh mà rẻ', 'Bỏ hẳn việc này', 'Để khách tự thử'], correct: 0, why: '"**I\'d rather be late than** lose someone\'s money."' },
        ],
      },
      { t: 'h', text: '2. Nói không mà vẫn mở đường' },
      {
        t: 'table',
        head: ['Nhịp', 'Mẫu', 'Ví dụ'],
        rows: [
          ['Hiểu', 'I understand why …, but …', 'I understand why they want it, but …'],
          ['Lý do', 'My concern is …', 'My concern is time.'],
          ['Không', "We won't be able to … by …", "We won't be able to do it by Monday."],
          ['Đường khác', 'But we can …', 'But we can add a phone number.'],
        ],
        caption: '"We can\'t" không sai, chỉ cụt. **We won\'t be able to … by Monday** cho thấy vướng ở **hạn**, không phải không muốn làm.',
      },
      {
        t: 'dictation',
        id: 'lhd7-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Lo ngại', spell: 'My concern is time.', answer: 'My concern is time.' },
          { label: 'Từ chối', spell: "We won't be able to do it by Monday.", answer: "We won't be able to do it by Monday.", alt: ['We will not be able to do it by Monday.'] },
          { label: 'Đường khác', spell: 'But we can add a phone number.', answer: 'But we can add a phone number.' },
          { label: 'Đề xuất', spell: "I'd suggest two weeks after the launch.", answer: "I'd suggest two weeks after the launch.", alt: ['I would suggest two weeks after the launch.', "I'd suggest 2 weeks after the launch."] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd7-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đề xuất, lo ngại, nói không',
    goal: 'Nói trôi 12 cụm câu nêu ý và từ chối, phân biệt được can và can\'t khi nói nhanh.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nói **we** khi nói thay cả nhóm, **I** khi là ý riêng của mình.', 'Đừng để chữ "không" ở cuối. Kết bằng điều **làm được**.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'My concern is …', pos: 'mẫu', ipa: '/maɪ kənˈsɝːn ɪz/', vi: 'Điều mình lo là…', ex: 'I like the idea. My concern is the cost.', exVi: 'Mình thích ý này. Điều mình lo là chi phí.', more: 'concern /kənˈsɝːn/, nhấn âm sau. Nhẹ hơn "The problem is".' },
          { w: "We won't be able to … by …", pos: 'mẫu', ipa: '/wi ˌwoʊnt bi ˈeɪbl tə … baɪ/', vi: 'Tụi mình không kịp … trước …', ex: "We won't be able to finish it by Tuesday.", exVi: 'Tụi mình không làm xong kịp trước hết thứ Ba.', more: "won't /woʊnt/ khác want /wɑːnt/. Lẫn hai từ này là đổi hẳn nghĩa." },
          { w: 'What we can do is …', pos: 'mẫu', ipa: '/wʌt wi ˈkæn ˌduː ɪz/', vi: 'Điều tụi mình làm được là…', ex: 'What we can do is send you the first part today.', exVi: 'Điều tụi mình làm được là gửi bạn phần đầu trong hôm nay.', more: 'Ở đây can được nhấn nên đọc rõ /kæn/.' },
          { w: 'at least two days', pos: 'cụm', ipa: '/ət ˌliːst ˈtuː ˌdeɪz/', vi: 'ít nhất hai ngày', ex: "I'd need at least two days to test it.", exVi: 'Mình cần ít nhất hai ngày để thử.' },
          { w: "I'd rather … than …", pos: 'mẫu', ipa: '/aɪd ˈræðər … ðən/', vi: 'Mình thà … còn hơn …', ex: "I'd rather fix it now than explain it later.", exVi: 'Mình thà sửa bây giờ còn hơn giải thích sau.', more: 'would rather + nguyên mẫu **không to**.' },
          { w: "It's not a no.", pos: 'câu', ipa: '/ɪts ˌnɑːt ə ˈnoʊ/', vi: 'Không phải là từ chối đâu.', ex: "It's not a no. It's a not yet.", exVi: 'Không phải là từ chối đâu. Là chưa phải lúc này.' },
          { w: 'Is there room to …?', pos: 'mẫu', ipa: '/ɪz ðer ˈruːm tə/', vi: 'Có thể … được không? (còn xoay xở được không)', ex: 'Is there room to move the date?', exVi: 'Có dời ngày được không?' },
          { w: 'We have too much on this week.', pos: 'câu', ipa: '/wi hæv ˌtuː mʌtʃ ˈɑːn ðɪs ˌwiːk/', vi: 'Tuần này tụi mình nhiều việc quá rồi.', ex: 'We have too much on this week. Can it wait until Monday?', exVi: 'Tuần này tụi mình nhiều việc quá rồi. Để tới thứ Hai được không?', more: 'have a lot **on** = nhiều việc: thường gặp ở Anh. Ở Mỹ hay nói have a lot **going on**, have a lot **on my plate**.' },
          { w: 'If we add this, what do we drop?', pos: 'câu', ipa: '/ɪf wi ˈæd ˌðɪs ˌwʌt də wi ˈdrɑːp/', vi: 'Nếu thêm cái này thì mình bỏ cái gì?', ex: "I'm open to it. If we add this, what do we drop?", exVi: 'Mình sẵn sàng bàn. Nếu thêm cái này thì mình bỏ cái gì?', more: 'Đưa người xin vào thế cùng chọn, không phải mình từ chối.' },
          { w: 'It might be better to …', pos: 'mẫu', ipa: '/ɪt ˌmaɪt bi ˈbetər tə/', vi: 'Có lẽ nên … thì hơn.', ex: 'It might be better to ask the client first.', exVi: 'Có lẽ nên hỏi khách trước thì hơn.', more: 'might làm câu mềm đi. Với người mới quen thì nên dùng.' },
          { w: 'Can it wait until …?', pos: 'mẫu', ipa: '/ˌkæn ɪt ˈweɪt ənˌtɪl/', vi: 'Để tới … được không?', ex: 'Can it wait until next week?', exVi: 'Để tới tuần sau được không?' },
          { w: "I'm open to other ideas.", pos: 'câu', ipa: '/aɪm ˌoʊpən tə ˈʌðər aɪˌdiːəz/', vi: 'Ai có ý khác mình cũng sẵn sàng nghe.', ex: "That's what I'd do, but I'm open to other ideas.", exVi: 'Mình thì làm vậy, nhưng ai có ý khác mình cũng sẵn sàng nghe.' },
        ],
      },
      { t: 'h', text: '2. Mạnh, vừa, nhẹ' },
      {
        t: 'table',
        head: ['Mạnh', 'Vừa', 'Nhẹ'],
        rows: [
          ["That won't work.", "I don't think that will work.", "I'm not sure that will work for us."],
          ['We need more time.', "I'd suggest one more week.", 'Is there room to move the date?'],
          ['Do it like this.', 'We could do it like this.', 'It might be better to do it like this.'],
        ],
        caption: 'Bạn bè thân, việc gấp thì cột đầu là bình thường. Với khách hoặc người mới gặp thì hai cột sau an toàn hơn. Văn hoá mỗi nhóm mỗi khác, nghe người khác nói rồi chỉnh theo.',
      },
      {
        t: 'phatam',
        id: 'lhd7-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Trọng tâm: **can** nhẹ /kən/, **can't** đọc rõ /kænt/; **won't** /woʊnt/ có âm oʊ.",
        items: [
          { text: 'We can add a number.', ipa: 'wi kən æd ə nʌmbər', vi: 'can lướt nhẹ, sức vào add và number' },
          { text: "We can't do it by Monday.", ipa: 'wi kænt duː ɪt baɪ mʌndeɪ', vi: "can't có /æ/ rõ" },
          { text: "We won't be able to.", ipa: 'wi woʊnt bi eɪbl tə', vi: "won't khác want" },
          { text: 'My concern is time.', ipa: 'maɪ kənsɝːn ɪz taɪm', vi: 'nhấn âm sau: con-CERN' },
          { text: "I'd suggest two weeks.", ipa: 'aɪd səɡdʒest tuː wiːks', vi: 'suggest: người Mỹ đọc cả /ɡ/ và /dʒ/' },
          { text: 'Can it wait until Friday?', ipa: 'kæn ɪt weɪt əntɪl fraɪdeɪ', vi: 'wait‿until nối liền' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'I like …, but my concern is …',
            vi: 'Khen phần đáng khen rồi nêu chỗ lo.',
            examples: [
              { en: 'I like the design, but my concern is the size of the text.', vi: 'Mình thích thiết kế này, nhưng điều mình lo là cỡ chữ.' },
              { en: 'I like the plan, but my concern is testing.', vi: 'Mình thích kế hoạch này, nhưng điều mình lo là khâu thử.' },
              { en: 'I like the name, but my concern is the spelling.', vi: 'Mình thích cái tên, nhưng điều mình lo là chính tả.' },
            ],
          },
          {
            formula: "We won't be able to … by …, but we can …",
            vi: 'Không cái này, được cái kia.',
            examples: [
              { en: "We won't be able to send it all by Friday, but we can send half.", vi: 'Tụi mình không gửi hết trước thứ Sáu được, nhưng gửi một nửa thì được.' },
              { en: "We won't be able to meet by noon, but we can talk at three.", vi: 'Trước trưa tụi mình không gặp được, nhưng ba giờ thì nói chuyện được.' },
              { en: "We won't be able to change it by tomorrow, but we can put up a note.", vi: 'Trước ngày mai tụi mình không đổi kịp, nhưng gắn một lời nhắn thì được.' },
            ],
          },
          {
            formula: "I'd suggest + danh từ / V-ing.",
            vi: 'Đề xuất lịch sự. Sau suggest không dùng to V.',
            examples: [
              { en: "I'd suggest a short call with the client.", vi: 'Mình đề xuất gọi nhanh cho khách.' },
              { en: "I'd suggest starting with one restaurant.", vi: 'Mình đề xuất bắt đầu với một quán.' },
              { en: "I'd suggest testing it on an old phone, too.", vi: 'Mình đề xuất thử cả trên một chiếc điện thoại cũ.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd7-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "My concern is … · We won't be able to … by … · I'd suggest + V-ing · I'd rather … than …",
        items: [
          { q: 'Mình thích ý này, nhưng điều mình lo là thời gian.', hint: 'like, concern', answers: ['I like the idea, but my concern is time.', 'I like this idea, but my concern is time.', 'I like the idea, but my concern is the time.', 'I like that idea, but my concern is time.', "I like the idea, but I'm concerned about time.", "I like the idea, but I'm worried about time.", "I like this idea, but I'm concerned about time.", "I like this idea, but I'm worried about time."], why: 'my **concern is** …' },
          { q: 'Tụi mình không làm xong kịp trước hết thứ Năm.', hint: 'able, finish', answers: ["We won't be able to finish it by Thursday.", "We won't be able to finish by Thursday.", "We can't finish it by Thursday.", "We can't finish by Thursday.", "We aren't able to finish it by Thursday."], why: "won't be able **to** … **by** …" },
          { q: 'Mình đề xuất hỏi khách trước.', hint: 'suggest, ask', answers: ["I'd suggest asking the client first.", 'I suggest asking the client first.', "I'd suggest we ask the client first.", 'I suggest we ask the client first.', "I'd suggest that we ask the client first."], why: 'suggest + **V-ing**' },
          { q: 'Để tới thứ Hai được không?', hint: 'wait', answers: ['Can it wait until Monday?', 'Could it wait until Monday?', 'Can this wait until Monday?', 'Can it wait till Monday?', 'Can we wait until Monday?', 'Could this wait until Monday?', 'Can that wait until Monday?'], why: 'wait **until**' },
          { q: 'Mình thà làm chậm còn hơn làm sai.', hint: 'rather, slow, wrong', answers: ["I'd rather be slow than wrong.", "I'd rather do it slowly than do it wrong.", "I'd rather do it slowly than get it wrong.", "I'd rather be slow than be wrong.", "I'd rather go slowly than get it wrong.", "I'd rather work slowly than get it wrong.", "I'd rather do it slow than do it wrong.", "I'd rather do it slowly than wrong."], why: "I'd rather + V + **than** + V" },
          { q: 'Mình cần ít nhất ba ngày.', hint: 'least', answers: ['I need at least three days.', "I'd need at least three days.", 'I need at least 3 days.', "I'll need at least three days.", "I'd need at least 3 days.", "I'll need at least 3 days."], why: '**at least**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I suggest to wait.~~ → **I suggest waiting.** hoặc **I suggest we wait.**',
          '~~I\'d rather to wait.~~ → **I\'d rather wait.**',
          '~~We don\'t able to finish.~~ → **We won\'t be able to finish.**',
          '~~Yes, but it\'s a little difficult.~~ khi ý là không → **We won\'t be able to do that.** Nói vòng quá thì người nghe tưởng bạn đồng ý.',
          '~~Sorry, sorry, so sorry.~~ → một lần là đủ, rồi sang phương án khác.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd7-tu-noi',
    kind: 'speaking',
    title: 'Năm lời đề nghị khó & từ chối kèm đường khác',
    goal: 'Đáp ngay 5 lời đề nghị khó chiều, rồi nói trọn một lời từ chối có phương án khác trong 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Việc hôm nay: chọn **một việc bạn từng nhận dù không kịp**. Hôm nay từ chối lại cho đúng.', 'Lý do phải là lý do **thật**. Một lý do là đủ, ba lý do nghe như viện cớ.'] },
      { t: 'h', text: '1. Năm lời đề nghị khó' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp theo nhịp: **hiểu → lo ngại → làm được gì**.' },
      {
        t: 'listen',
        id: 'lhd7-hoi-bat-ngo',
        title: 'Five difficult requests',
        note: 'Bạn đang kín việc tới hết thứ Sáu.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'Can you finish the whole thing by tomorrow?', vi: 'Mai bạn làm xong hết được không?' },
          { who: '2', voice: 'uk-nam', text: "Let's skip the testing this time.", vi: 'Lần này mình bỏ khâu thử đi.' },
          { who: '3', voice: 'uk-nu', text: 'Could you join a call at ten tonight, your time?', vi: 'Mười giờ tối nay giờ của bạn, bạn vào họp được không?' },
          { who: '4', voice: 'uk-nam', text: 'I think we should change the whole design.', vi: 'Tôi nghĩ mình nên đổi toàn bộ thiết kế.' },
          { who: '5', voice: 'uk-nu', text: 'So, are you saying no?', vi: 'Vậy là bạn từ chối à?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd7-dap-nao',
        title: 'Lời đáp nào vừa thật vừa mở đường? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, no problem, I will do my best for you.', 'Not all of it. I can send the first half.', 'Tomorrow is a very busy day.'], correct: 1, why: 'Nói rõ phần **làm được**.' },
          { q: 'Câu số 2', options: ["I'm worried about bugs. Can we test one page?", 'Okay, I hate testing, too.', 'No. That is a really bad idea, and you know it.'], correct: 0, why: 'Nêu lo ngại rồi đề nghị **mức nhỏ hơn**.' },
          { q: 'Câu số 3', options: ['I am not a night person at all, sorry.', 'Ten is a number after nine.', "I can't tonight, but I'm free at four."], correct: 2, why: 'Từ chối kèm **giờ khác**.' },
          { q: 'Câu số 4', options: ['If we do that, what do we drop?', 'You always want to change things.', 'Yes, everything should be blue.'], correct: 0, why: 'Hỏi về **cái phải bỏ**, để cả nhóm cùng cân.' },
          { q: 'Câu số 5', options: ['Yes. No. I mean, yes, maybe no.', "It's not a no. We just need more time.", 'I never say no to anyone.'], correct: 1, why: 'Làm rõ: vướng ở **thời gian**.' },
        ],
      },
      { t: 'h', text: '2. Từ chối trong 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp',
        steps: [
          { label: 'Hiểu', sub: 'I understand why you want …' },
          { label: 'Lo ngại', sub: 'My concern is …' },
          { label: 'Không', sub: "We won't be able to … by …" },
          { label: 'Đường khác', sub: 'What we can do is …' },
          { label: 'Mở', sub: 'Would that help?' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Diễm nói về ảnh động',
        lines: [
          { who: 'Hazel', role: 'c', text: 'The client would love some moving pictures on the home page. What do you think?', vi: 'Khách rất muốn có ảnh động ở trang chủ. Bạn nghĩ sao?' },
          { who: 'Diễm', role: 'a', text: 'I like the idea, but my concern is speed. The page would be slow on older phones.', vi: 'Em thích ý đó, nhưng em lo về tốc độ. Trang sẽ chậm trên điện thoại cũ.' },
          { who: 'Hazel', role: 'c', text: 'Is there a way to keep them happy?', vi: 'Có cách nào để họ vẫn vui không?' },
          { who: 'Diễm', role: 'a', text: "What we can do is use one short video, and only on the first screen. I'd suggest trying that on Monday and checking the speed.", vi: 'Điều mình làm được là dùng một video ngắn, và chỉ ở màn hình đầu. Em đề xuất thứ Hai thử cách đó rồi đo tốc độ.' },
          { who: 'Hazel', role: 'c', text: 'And if it is still slow?', vi: 'Nếu vẫn chậm thì sao?' },
          { who: 'Diễm', role: 'a', text: "Then I'd rather go back to a photo than lose visitors. But I'm open to other ideas.", vi: 'Thì em thà quay lại dùng ảnh còn hơn mất khách xem. Nhưng ai có ý khác em cũng sẵn sàng nghe.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd7-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Your client wants a new feature by tomorrow. Say no politely, give one reason, and offer something else.',
          'Your team wants to skip testing to save time. Give your opinion and make a suggestion.',
          'Tell me about a time when you said yes, but you wanted to say no. What would you say now?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: từ chối ngắn trong khung chat' },
      {
        t: 'examples',
        items: [
          { en: "I can't take this on today. Would tomorrow morning work?", vi: 'Hôm nay mình không nhận thêm được. Sáng mai được không?' },
          { en: "I'm not the best person for this. Try Gavin.", vi: 'Việc này mình không rành nhất. Bạn thử hỏi Gavin xem.' },
          { en: "Thanks for asking me. I'll have to pass this time.", vi: 'Cảm ơn đã hỏi mình. Lần này mình xin phép không tham gia.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd7-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 7',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 5 và Ngày 6.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd7-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Đề xuất chờ thêm một ngày:', options: ["I'd suggest to wait one more day.", "I'd suggest you to wait one more day.", "I'd suggest waiting one more day."], correct: 2, why: 'suggest + **V-ing**' },
          { q: 'Thà gọi điện còn hơn viết email:', options: ["I'd rather call than write an email.", "I'd rather to call than to write an email.", "I'd rather calling than writing an email."], correct: 0, why: "I'd rather + nguyên mẫu không to" },
          { q: 'Câu nào từ chối rõ mà vẫn mở đường?', options: ['It is a little difficult, maybe, I think.', "We can't do Friday, but we can do Monday.", 'No, sorry, sorry, impossible, very sorry.'], correct: 1, why: 'Không cái này, **được cái kia**.' },
          { q: 'Nêu điều bạn lo:', options: ['My concern is the price.', 'I am concern the price.', 'My concern for is the price.'], correct: 0, why: '**My concern is** …' },
          { q: '(Ôn Ngày 6) Hỏi mềm vì sao ngày bị đổi:', options: ['Could you tell me why did the date change?', 'Could you tell me why the date changed?', 'Could you tell me why changed the date?'], correct: 1, why: 'why **the date changed**' },
          { q: '(Ôn Ngày 5) Bạn đang chờ khách trả lời mới làm tiếp được:', options: ["I'm waiting the client.", "I'm waiting to the client.", "I'm waiting on the client."], correct: 2, why: 'waiting **on / for**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd7-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "We won't be ___ to finish by Tuesday.", hint: 'có thể', answers: ['able'], why: 'be **able** to' },
          { q: "I'd rather walk ___ wait for the bus.", hint: 'còn hơn', answers: ['than'], why: 'rather … **than** …' },
          { q: 'I need at ___ two more days.', hint: 'ít nhất', answers: ['least'], why: 'at **least**' },
          { q: "I'd suggest ___ with one page. (start)", hint: 'dạng đúng', answers: ['starting', 'we start', 'you start', 'that we start'], why: 'suggest **starting**' },
          { q: '(Ôn Ngày 6) What do you mean ___ "later"?', hint: 'giới từ', answers: ['by'], why: 'mean **by**' },
          { q: '(Ôn Ngày 5) I ___ the last bug yesterday. (fix)', hint: 'quá khứ', answers: ['fixed'], why: 'fixed /fɪkst/' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd7-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Nếu thêm cái này thì mình bỏ cái gì?', hint: 'add, drop', answers: ['If we add this, what do we drop?', 'If we add this, what will we drop?', 'If we add this, what should we drop?', 'What do we drop if we add this?', 'If we add this, what can we drop?', 'If we add it, what do we drop?'] },
          { q: 'Điều tụi mình làm được là gửi một nửa.', hint: 'what we can do', answers: ['What we can do is send half.', 'What we can do is send half of it.', 'What we can do is to send half.', 'What we can do is send one half.', 'What we can do is send you half.'] },
          { q: 'Có dời ngày được không?', hint: 'room, move', answers: ['Is there room to move the date?', 'Can we move the date?', 'Could we move the date?', 'Is there any room to move the date?', 'Is it possible to move the date?', 'Can we change the date?', 'Could we change the date?', 'Is there room to change the date?'] },
          { q: 'Có lẽ nên hỏi khách trước thì hơn.', hint: 'might, better', answers: ['It might be better to ask the client first.', 'It may be better to ask the client first.', 'Maybe we should ask the client first.', 'It would be better to ask the client first.', 'It might be better if we ask the client first.', 'It might be better if we asked the client first.'] },
          { q: '(Ôn Ngày 6) Bạn chỉ mình từng bước được không?', hint: 'walk', answers: ['Could you walk me through it?', 'Can you walk me through it?', 'Could you walk me through this?', 'Can you walk me through this?', 'Could you show me step by step?', 'Can you show me step by step?', 'Could you walk me through the steps?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd7-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đường khác', spell: "We won't be able to send it all by Friday, but we can send half.", answer: "We won't be able to send it all by Friday, but we can send half.", alt: ['We will not be able to send it all by Friday, but we can send half.'] },
          { label: 'Lo ngại', spell: 'I like the plan, but my concern is testing.', answer: 'I like the plan, but my concern is testing.' },
          { label: 'Đề xuất', spell: "I'd suggest starting with one restaurant.", answer: "I'd suggest starting with one restaurant.", alt: ['I would suggest starting with one restaurant.'] },
          { label: 'Mở', spell: "I'm open to other ideas.", answer: "I'm open to other ideas.", alt: ['I am open to other ideas.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 8, ngày cuối: **chốt việc và hạn**, rồi kiểm tra chặng 2. Tối nay đọc to năm ngày: the first, the second, the third, the twelfth, the twentieth.'] },
    ],
  },
];
