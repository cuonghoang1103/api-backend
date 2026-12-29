/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 11: giao bài và góp ý. Giao một việc rõ, bị kẹt thì làm gì, khen cụ thể rồi mới góp.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld11-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_11: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld11-nghe',
    kind: 'listening',
    title: 'Nghe: bài tập và lời góp ý',
    goal: 'Nghe lời giao bài và một buổi góp ý, ghi được việc cần làm, hạn nộp và điều cần sửa.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: trả lời một câu hỏi về đề tài của bạn trong **30 giây**, kết bằng "Does that make sense?".',
          'Hôm nay bạn **giao một bài tập trong 60 giây**: làm gì, tới khi nào, kẹt thì sao, thế nào là xong.',
          'Bạn cũng **góp ý trong 45 giây** mà người nghe vẫn muốn làm tiếp.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['clipboard', 'check-mark-button', 'open-file-folder', 'thumbs-up'],
        caption: '**Trinh** giao bài cuối bài một. Hai ngày sau, **Ivy** nộp bài và hai người gọi cho nhau.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, ghi **việc cần làm** và **hạn**. **Lượt 2**: **1×**, ghi một điều được khen và một điều cần sửa. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld11-nghe-canh',
        title: 'Now it\'s your turn',
        note: 'Trinh khen trước hay góp trước?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "Now it's your turn. Make a new folder, add one text file, and save three versions of it.", vi: 'Giờ tới lượt bạn. Tạo một thư mục mới, thêm một tệp chữ, và lưu ba phiên bản của nó.' },
          { who: 'Trinh', voice: 'us-nu', text: "It should take about fifteen minutes. Try to do it without watching the video again. If you get stuck, go back to minute four.", vi: 'Chắc mất khoảng mười lăm phút. Cố làm mà không xem lại video. Nếu bị kẹt thì quay lại phút thứ tư.' },
          { who: 'Trinh', voice: 'us-nu', text: "When you're done, type git log. You should see three notes. Send me a picture by Sunday.", vi: 'Làm xong thì gõ git log. Bạn phải thấy ba ghi chú. Gửi mình một tấm ảnh trước hết Chủ Nhật.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Hi Trinh! Did you get my picture? Be honest.', vi: 'Chào Trinh! Bạn nhận được ảnh của mình chưa? Cứ nói thật nhé.' },
          { who: 'Trinh', voice: 'us-nu', text: 'I did, and well done! What you did well is the order. You saved after every small change.', vi: 'Nhận rồi, làm tốt lắm! Điểm bạn làm tốt là thứ tự. Bạn lưu sau mỗi thay đổi nhỏ.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Oh good. And what can I do better?', vi: 'May quá. Thế mình làm gì cho tốt hơn được?' },
          { who: 'Trinh', voice: 'us-nu', text: 'Just one thing. Your notes say "one", "two" and "three". Next time, try to say what changed.', vi: 'Một điều thôi. Ghi chú của bạn ghi "một", "hai" và "ba". Lần sau cố ghi là đã đổi cái gì.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Like "add title" or "fix date"?', vi: 'Kiểu như "thêm tiêu đề" hay "sửa ngày" à?' },
          { who: 'Trinh', voice: 'us-nu', text: "Exactly like that. You're ready for lesson two.", vi: 'Đúng y như vậy. Bạn sẵn sàng cho bài hai rồi.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld11-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Bài tập yêu cầu làm gì?', options: ['Viết ba tệp khác nhau', 'Xem lại cả video ba lần liền', 'Quay một video ngắn', 'Lưu ba phiên bản của một tệp'], correct: 3, why: '"Add **one text file**, and **save three versions** of it."' },
          { q: 'Bị kẹt thì làm gì?', options: ['Xem lại từ phút thứ tư', 'Gọi cho Trinh hỏi ngay lúc đó', 'Bỏ qua bài tập', 'Chờ tới Chủ Nhật'], correct: 0, why: '"If you get stuck, **go back to minute four**."' },
          { q: 'Làm sao biết đã làm đúng?', options: ['Tệp tự chuyển sang màu đỏ', 'Gõ git log thấy ba ghi chú', 'Máy phát tiếng chuông', 'Trinh gửi điểm'], correct: 1, why: '"Type git log. **You should see three notes**." Có dấu hiệu xong thì người học tự kiểm được.' },
          { q: 'Trinh khen Ivy điều gì?', options: ['Ảnh chụp rất đẹp', 'Nộp bài sớm nhất cả lớp học', 'Lưu sau mỗi thay đổi nhỏ', 'Ghi chú rất rõ ràng'], correct: 2, why: '"**You saved after every small change**." Khen một việc cụ thể.' },
          { q: 'Lần sau Ivy nên làm gì?', options: ['Ghi rõ đã đổi cái gì', 'Lưu ít phiên bản hơn', 'Gửi tệp thay vì gửi ảnh', 'Đánh số ghi chú'], correct: 0, why: '"Next time, try to **say what changed**."' },
        ],
      },
      { t: 'h', text: '2. Một bài giao rõ có năm phần' },
      {
        t: 'table',
        head: ['Phần', 'Mẫu', 'Thiếu thì sao'],
        rows: [
          ['Việc', "Now it's your turn. Make … and add …", 'Không biết bắt đầu từ đâu'],
          ['Thời lượng', 'It should take about …', 'Sợ quá dài, để đó'],
          ['Khi kẹt', 'If you get stuck, …', 'Bỏ luôn ở chỗ kẹt'],
          ['Thế nào là xong', 'You should see …', 'Không biết mình đúng hay sai'],
          ['Hạn, chỗ nộp', 'Send it to me by Sunday.', 'Quên'],
        ],
        caption: '**by** Sunday = chậm nhất là Chủ Nhật. **until** Sunday = kéo dài liên tục tới Chủ Nhật. Giao hạn thì dùng **by**.',
      },
      {
        t: 'dictation',
        id: 'vld11-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Tới lượt', spell: "Now it's your turn.", answer: "Now it's your turn.", alt: ['Now it is your turn.'] },
          { label: 'Khi kẹt', spell: 'If you get stuck, go back to minute four.', answer: 'If you get stuck, go back to minute four.', alt: ['If you get stuck, go back to minute 4.'] },
          { label: 'Hạn', spell: 'Send me a picture by Sunday.', answer: 'Send me a picture by Sunday.' },
          { label: 'Lần sau', spell: 'Next time, try to say what changed.', answer: 'Next time, try to say what changed.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld11-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: giao việc, khen, góp',
    goal: 'Nói trôi 12 cụm câu giao bài và góp ý, dùng đúng try to, by và What you did well is ….',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mỗi bài học chỉ giao **một việc**. Ba việc thì người ta chọn không làm việc nào.', 'Góp ý về **bài làm**, không về con người: "The title is long", không nói "You write too much".'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "Now it's your turn.", pos: 'câu', ipa: '/ˌnaʊ ɪts ˈjʊr ˌtɝːn/', vi: 'Giờ tới lượt bạn.', ex: "I've shown you three examples. Now it's your turn.", exVi: 'Mình cho bạn xem ba ví dụ rồi. Giờ tới lượt bạn.' },
          { w: 'Try to do it without …', pos: 'mẫu', ipa: '/ˌtraɪ tə ˈduː ɪt wɪˌðaʊt/', vi: 'Cố làm mà không…', ex: 'Try to do it without looking at your notes.', exVi: 'Cố làm mà không nhìn ghi chú.', more: 'try **to** + V = cố làm. Khác **try + V-ing** (thử xem) ở Ngày 9.' },
          { w: 'If you get stuck, …', pos: 'mẫu', ipa: '/ɪf jə ˌɡet ˈstʌk/', vi: 'Nếu bị kẹt thì…', ex: 'If you get stuck, take a break and try again.', exVi: 'Nếu bị kẹt thì nghỉ một lát rồi thử lại.' },
          { w: "When you're done, …", pos: 'mẫu', ipa: '/wen jər ˈdʌn/', vi: 'Khi nào xong thì…', ex: "When you're done, compare it with mine.", exVi: 'Khi nào xong thì so với bài của mình.', more: 'Không nói ~~When you will be done~~.' },
          { w: 'by Sunday', pos: 'cụm', ipa: '/baɪ ˈsʌndeɪ/', vi: 'chậm nhất là Chủ Nhật', ex: 'Please send it to me by Sunday.', exVi: 'Gửi cho mình chậm nhất là Chủ Nhật nhé.' },
          { w: 'What you did well is …', pos: 'mẫu', ipa: '/ˌwʌt jə dɪd ˈwel ɪz/', vi: 'Điểm bạn làm tốt là…', ex: 'What you did well is the opening. I wanted to hear more.', exVi: 'Điểm bạn làm tốt là đoạn mở. Mình muốn nghe tiếp.', more: 'well là trạng từ: did **well**, không nói did good trong bài góp ý.' },
          { w: 'Next time, try to …', pos: 'mẫu', ipa: '/ˈnekst ˌtaɪm ˌtraɪ tə/', vi: 'Lần sau cố…', ex: 'Next time, try to speak a little louder.', exVi: 'Lần sau cố nói to hơn một chút.', more: 'Nhìn về phía trước, nghe nhẹ hơn "You should have …".' },
          { w: "You're on the right track.", pos: 'câu', ipa: '/jər ɑːn ðə ˌraɪt ˈtræk/', vi: 'Bạn đi đúng hướng rồi đấy.', ex: "It isn't finished, but you're on the right track.", exVi: 'Chưa xong, nhưng bạn đi đúng hướng rồi đấy.' },
          { w: "There's just one thing to fix.", pos: 'câu', ipa: '/ðerz ˌdʒʌst ˌwʌn θɪŋ tə ˈfɪks/', vi: 'Chỉ có một chỗ cần sửa.', ex: "It's great. There's just one thing to fix.", exVi: 'Hay lắm. Chỉ có một chỗ cần sửa.', more: 'Có năm lỗi thì vẫn nên chọn một hai lỗi quan trọng nhất.' },
          { w: "It doesn't have to be perfect.", pos: 'câu', ipa: '/ɪt ˌdʌznt ˌhæf tə bi ˈpɝːfɪkt/', vi: 'Không cần phải hoàn hảo đâu.', ex: "Just finish it. It doesn't have to be perfect.", exVi: 'Cứ làm cho xong. Không cần phải hoàn hảo đâu.', more: "**don't have to** = không cần. **mustn't** = không được." },
          { w: 'I noticed that …', pos: 'mẫu', ipa: '/aɪ ˈnoʊtɪst ðət/', vi: 'Mình để ý thấy…', ex: 'I noticed that you used very short sentences. I like that.', exVi: 'Mình để ý thấy bạn dùng câu rất ngắn. Mình thích thế.', more: 'Nêu điều thấy được trước, nhận xét sau.' },
          { w: 'keep doing that', pos: 'cụm', ipa: '/ˌkiːp ˈduːɪŋ ˌðæt/', vi: 'cứ làm vậy tiếp nhé', ex: 'You asked your viewers a question. Keep doing that.', exVi: 'Bạn có hỏi người xem một câu. Cứ làm vậy tiếp nhé.' },
        ],
      },
      { t: 'h', text: '2. Khen cho cụ thể, góp cho làm được' },
      {
        t: 'table',
        head: ['Chung chung', 'Cụ thể'],
        rows: [
          ['Good job!', 'Good job! Your first sentence made me curious.'],
          ['It is not good.', "I couldn't hear you in the second part."],
          ['You must practice more.', 'Next time, try to pause after each step.'],
          ['Too long.', "It's four minutes. Can you cut it to three?"],
        ],
        caption: 'Thứ tự dễ nghe: **điều tốt có thật → một chỗ cần sửa → cách sửa**. Khen cho có rồi "but …" thì người nghe chỉ nhớ phần sau but.',
      },
      {
        t: 'phatam',
        id: 'vld11-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: "Trọng tâm: cụm phụ âm cuối **stuck, track, next, perfect**, và chữ **to** đọc nhẹ.",
        items: [
          { text: "Now it's your turn.", ipa: 'naʊ ɪts jʊr tɝːn', vi: 'sức vào your: tới lượt BẠN' },
          { text: 'If you get stuck, ask me.', ipa: 'ɪf jə ɡet stʌk æsk mi', vi: 'stuck /ʌ/ ngắn, khác stock' },
          { text: 'What you did well is the ending.', ipa: 'wʌt jə dɪd wel ɪz ði endɪŋ', vi: 'the trước nguyên âm đọc /ði/' },
          { text: "You're on the right track.", ipa: 'jər ɑːn ðə raɪt træk', vi: 'right track: hai chữ t liền nhau, chỉ bật một lần' },
          { text: "It doesn't have to be perfect.", ipa: 'ɪt dʌznt hæf tə bi pɝːfɪkt', vi: 'have to đọc /hæf tə/' },
          { text: 'Send it to me by Sunday.', ipa: 'send ɪt tə mi baɪ sʌndeɪ', vi: 'send‿it nối liền' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Try to + V + without + V-ing.',
            vi: 'Bài tập có thêm một thử thách nhỏ.',
            examples: [
              { en: 'Try to speak for one minute without stopping.', vi: 'Cố nói một phút không dừng.' },
              { en: 'Try to draw it without looking at mine.', vi: 'Cố vẽ mà không nhìn bài của mình.' },
              { en: 'Try to write the code without copying it.', vi: 'Cố viết mã mà không chép lại.' },
            ],
          },
          {
            formula: 'When you\'re done, … by + mốc.',
            vi: 'Xong thì làm gì, chậm nhất khi nào.',
            examples: [
              { en: "When you're done, send it to me by Friday.", vi: 'Xong thì gửi mình chậm nhất là thứ Sáu.' },
              { en: "When you're done, check the list at the end.", vi: 'Xong thì xem lại danh sách ở cuối.' },
              { en: 'Please finish lesson two by next week.', vi: 'Học xong bài hai trước tuần sau nhé.' },
            ],
          },
          {
            formula: 'What you did well is …. Next time, try to ….',
            vi: 'Một điều tốt, một việc cho lần sau.',
            examples: [
              { en: 'What you did well is the example. Next time, try to start with it.', vi: 'Điểm tốt là cái ví dụ. Lần sau cố mở đầu bằng nó.' },
              { en: 'What you did well is your voice: calm and clear.', vi: 'Điểm tốt là giọng bạn: bình tĩnh và rõ.' },
              { en: 'Next time, try to look at the camera more.', vi: 'Lần sau cố nhìn vào máy quay nhiều hơn.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld11-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "try to + V · If you get stuck, … · by + mốc · What you did well is …",
        items: [
          { q: 'Giờ tới lượt bạn.', hint: 'turn', answers: ["Now it's your turn.", "It's your turn now.", "It's your turn.", 'Now, your turn.', 'Your turn now.'], why: "it's **your turn**" },
          { q: 'Nếu bị kẹt thì hỏi mình.', hint: 'stuck', answers: ['If you get stuck, ask me.', "If you're stuck, ask me.", 'Ask me if you get stuck.', "Ask me if you're stuck.", 'If you get stuck, just ask me.', 'If you get stuck, you can ask me.'], why: '**get stuck** = bị kẹt' },
          { q: 'Gửi cho mình chậm nhất là thứ Sáu.', hint: 'by', answers: ['Send it to me by Friday.', 'Please send it to me by Friday.', 'Send me it by Friday.', 'Send it to me by Friday at the latest.'], why: '**by** Friday, không dùng until' },
          { q: 'Lần sau cố nói chậm hơn.', hint: 'try to', answers: ['Next time, try to speak more slowly.', 'Next time, try to speak slower.', 'Next time, try to talk more slowly.', 'Next time, try to talk slower.', 'Try to speak more slowly next time.', 'Try to speak slower next time.', 'Next time, try speaking more slowly.', 'Next time, try to speak a little slower.'], why: '**try to** speak more slowly' },
          { q: 'Không cần phải hoàn hảo đâu.', hint: 'have to', answers: ["It doesn't have to be perfect.", "It doesn't need to be perfect.", "It needn't be perfect."], why: "**doesn't have to** = không cần" },
          { q: 'Bạn đi đúng hướng rồi đấy.', hint: 'track', answers: ["You're on the right track.", "You are on the right track now.", "You're going in the right direction."], why: '**on** the right track' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~When you will finish, send me.~~ → **When you\'re done, send it to me.** send cần có **it**.',
          '~~Send it until Friday.~~ → **Send it by Friday.**',
          '~~You did very good.~~ khi góp ý bằng văn viết → **You did very well.** Nói miệng vẫn nghe "You did good" ở Mỹ.',
          '~~You mustn\'t be perfect.~~ khi muốn nói không cần → **You don\'t have to be perfect.**',
          'Dịch thẳng "Bạn phải cố gắng hơn" thành "You must try harder" nghe như trách. Nói **việc cụ thể** cho lần sau.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld11-tu-noi',
    kind: 'speaking',
    title: 'Trả lời người nộp bài & giao bài, góp ý',
    goal: 'Đáp ngay 5 người học về bài tập, rồi quay lời giao bài 60 giây và lời góp ý 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **lời giao bài 60 giây** và **lời góp ý 45 giây**.', 'Muốn tập góp ý mà chưa có học viên thì góp ý cho **chính video Ngày 6 của bạn**.'] },
      { t: 'h', text: '1. Năm người nộp bài' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp sao cho họ **làm bước tiếp theo**.' },
      {
        t: 'listen',
        id: 'vld11-hoi-bat-ngo',
        title: 'Five homework messages',
        note: 'Có người trễ, có người nản, có người làm xong sớm.',
        lines: [
          { who: '1', voice: 'uk-nam', text: "Sorry, I didn't have time to finish the homework.", vi: 'Xin lỗi, tôi không kịp làm xong bài.' },
          { who: '2', voice: 'us-nu', text: 'How do I know if I did it right?', vi: 'Làm sao biết tôi làm đúng?' },
          { who: '3', voice: 'uk-nu', text: "Mine isn't as good as the others.", vi: 'Bài của tôi không bằng bài người khác.' },
          { who: '4', voice: 'us-nam', text: 'I finished in five minutes. What now?', vi: 'Tôi làm xong trong năm phút. Giờ sao?' },
          { who: '5', voice: 'uk-nam', text: 'What did you think of my video?', vi: 'Bạn thấy video của tôi thế nào?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld11-dap-nao',
        title: 'Lời đáp nào giúp người ta làm tiếp? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["That's OK. Can you do the first part by Friday?", 'You had two whole days to finish it, remember?', 'Homework is homework.'], correct: 0, why: 'Chia nhỏ việc và cho **hạn mới**.' },
          { q: 'Câu số 2', options: ['You will know it when you are really ready.', 'Type git log. You should see three notes.', 'It is on the right.'], correct: 1, why: 'Đưa **dấu hiệu nhìn thấy được**. right ở câu hỏi là "đúng", không phải bên phải.' },
          { q: 'Câu số 3', options: ['The others started much earlier than you did.', 'Yes, I saw that, too.', "It doesn't have to be. Look at your first one!"], correct: 2, why: 'So với **chính họ lúc đầu**, không so với người khác.' },
          { q: 'Câu số 4', options: ['Great! Try to do it without your notes.', 'You were too fast, so please do nothing.', 'Now is five minutes.'], correct: 0, why: 'Thêm một thử thách nhỏ.' },
          { q: 'Câu số 5', options: ['I think it is a short video about your topic.', 'I liked your example. The sound is a bit low.', 'It was OK, I think.'], correct: 1, why: 'Một điều tốt **có thật**, một chỗ sửa được.' },
        ],
      },
      { t: 'h', text: '2. Giao bài 60 giây, góp ý 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Hai khung',
        steps: [
          { label: 'Giao: việc', sub: "Now it's your turn. Try to …" },
          { label: 'Giao: kẹt, xong', sub: "If you get stuck, … When you're done, you should see …" },
          { label: 'Giao: hạn', sub: "Send it to me by … It doesn't have to be perfect." },
          { label: 'Góp: tốt', sub: 'What you did well is …' },
          { label: 'Góp: lần sau', sub: 'Next time, try to …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Hai bản mẫu',
        lines: [
          { who: 'Oscar', role: 'examiner', text: "Now it's your turn. Tonight, boil two eggs: one for six minutes and one for ten. Cut them open and take a photo.", vi: 'Giờ tới lượt bạn. Tối nay luộc hai quả trứng: một quả sáu phút, một quả mười phút. Cắt đôi ra rồi chụp ảnh.' },
          { who: 'Oscar', role: 'examiner', text: "You should see a soft yellow middle in the first one. If it's still too soft, give it one more minute next time. Post your photo by Saturday. It doesn't have to be pretty. Mine never are.", vi: 'Quả đầu bạn phải thấy lòng đỏ mềm ở giữa. Nếu vẫn sống quá thì lần sau thêm một phút. Đăng ảnh chậm nhất thứ Bảy. Không cần đẹp đâu. Của mình có bao giờ đẹp.' },
          { who: 'Ivy', role: 'c', text: "Hi Oscar, I watched your website video. What you did well is the beginning. You showed the old page first, so I understood the problem right away.", vi: 'Chào Oscar, mình xem video làm web của bạn rồi. Điểm bạn làm tốt là đoạn đầu. Bạn cho xem trang cũ trước, nên mình hiểu ngay vấn đề.' },
          { who: 'Ivy', role: 'c', text: "There's just one thing to fix. The text on your screen is very small. Next time, try to zoom in before you start. You're on the right track. Keep doing that.", vi: 'Chỉ có một chỗ cần sửa. Chữ trên màn hình bạn rất nhỏ. Lần sau cố phóng to trước khi bắt đầu. Bạn đi đúng hướng rồi. Cứ làm vậy tiếp nhé.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld11-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Give your students one small task in 60 seconds. Say what to do, how long it takes, and what to do if they get stuck.',
          'Watch your own video from Day 6. Give yourself feedback in 45 seconds: one good thing and one thing to change.',
          'A student did not do the homework for the third time. What do you say?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: xin góp ý cho đúng' },
      {
        t: 'examples',
        items: [
          { en: 'Tell me one thing I did well and one thing I should change.', vi: 'Cho mình biết một điều mình làm tốt và một điều nên đổi.' },
          { en: 'Where did you stop watching, and why?', vi: 'Bạn dừng xem ở đoạn nào, vì sao?' },
          { en: 'Check my homework task. Is anything unclear for a beginner?', vi: 'Xem giúp bài tập mình giao. Có gì chưa rõ với người mới không? (câu nhờ trợ lý AI)' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld11-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 11',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 7 tới Ngày 10.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld11-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hạn chót là thứ Hai:', options: ['Finish it until Monday.', 'Finish it by Monday.', 'Finish it to Monday.'], correct: 1, why: 'Hạn chót: **by**' },
          { q: 'Xong thì tắt máy:', options: ["When you're done, turn it off.", "When you'll be done, turn it off.", 'When you done, turn it off.'], correct: 0, why: 'Sau when dùng hiện tại: **you\'re done**' },
          { q: 'Bảo người học cố nhớ:', options: ['Try remember these five new words.', 'Try to remembering these words.', 'Try to remember these five words.'], correct: 2, why: 'try **to remember** = cố nhớ' },
          { q: 'Không bắt buộc phải bật máy quay:', options: ["You mustn't turn on your camera.", "You don't have to turn on your camera.", "You haven't to turning on your camera."], correct: 1, why: "**don't have to** = không bắt buộc; mustn't = cấm" },
          { q: '(Ôn Ngày 10) Hỏi lại cho rõ:', options: ['Do you mean this one or that one?', 'Are you mean this one or that one?', 'Do you meaning this one or that?'], correct: 0, why: '**Do you mean** … or …?' },
          { q: '(Ôn Ngày 9) Gợi ý tắt đi bật lại xem:', options: ['Try to turning it off and on again.', 'Try turn it off and on again.', 'Try turning it off and on again.'], correct: 2, why: 'Thử xem có được không: try + **V-ing**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld11-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'If you get ___, watch the last part again.', hint: 'bị kẹt', answers: ['stuck', 'lost', 'confused'], why: 'get **stuck**' },
          { q: 'What you did ___ is the ending.', hint: 'tốt, trạng từ', answers: ['well', 'best', 'really well'], why: 'did **well**' },
          { q: "You're ___ the right track.", hint: 'giới từ', answers: ['on'], why: '**on** the right track' },
          { q: "Relax. It doesn't ___ to be perfect.", hint: 'không cần phải', answers: ['have', 'need'], why: "doesn't **have** to" },
          { q: "(Ôn Ngày 10) Good question. I'll look it ___ tonight.", hint: 'tra', answers: ['up'], why: 'look it **up**' },
          { q: '(Ôn Ngày 7) You can edit the photo without ___ the original. (lose)', hint: 'chia động từ', answers: ['losing'], why: 'without + **losing**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld11-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Cố làm mà không nhìn ghi chú.', hint: 'without, notes', answers: ['Try to do it without looking at your notes.', 'Try to do it without your notes.', 'Try to do it without looking at the notes.', 'Try to do this without looking at your notes.', 'Try doing it without looking at your notes.', 'Try to do it without notes.', 'Try to do it without looking at notes.'] },
          { q: 'Chỉ có một chỗ cần sửa.', hint: 'just, fix', answers: ["There's just one thing to fix.", "There's only one thing to fix.", "There's just one thing you need to fix.", "There's only one thing you need to fix.", 'Just one thing to fix.', "There's just one thing to change."] },
          { q: 'Khi nào xong thì gửi cho mình một tấm ảnh.', hint: 'done, picture', answers: ["When you're done, send me a picture.", "When you're done, send me a photo.", "When you're finished, send me a picture.", "When you're finished, send me a photo.", 'When you finish, send me a picture.', 'When you finish, send me a photo.', "Send me a picture when you're done.", "Send me a photo when you're done."] },
          { q: 'Cứ làm vậy tiếp nhé.', hint: 'keep', answers: ['Keep doing that.', 'Keep doing it.', 'Keep doing this.', 'Keep it up.', 'Keep doing it like that.'] },
          { q: '(Ôn Ngày 10) Như vậy có dễ hiểu không?', hint: 'sense', answers: ['Does that make sense?', 'Does it make sense?', 'Does this make sense?', 'Is that clear?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld11-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Giao bài', spell: 'Try to speak for one minute without stopping.', answer: 'Try to speak for one minute without stopping.' },
          { label: 'Khen', spell: 'What you did well is the opening.', answer: 'What you did well is the opening.' },
          { label: 'Để ý', spell: 'I noticed that you used very short sentences.', answer: 'I noticed that you used very short sentences.' },
          { label: 'Hạn', spell: 'Please finish lesson two by next week.', answer: 'Please finish lesson two by next week.', alt: ['Please finish lesson 2 by next week.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 12, ngày cuối: **tổng kết, kêu gọi, và bài dạy mini 3 phút**. Tối nay xếp lại các đoạn đã quay ở Ngày 6, 7, 8 và 11 theo thứ tự.'] },
    ],
  },
];
