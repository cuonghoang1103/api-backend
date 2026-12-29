/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 12: tổng kết và kêu gọi, bài dạy mini 3 phút, và kiểm tra cả khoá (Ngày 9–12, có ôn 1–8).
 * Bắc cầu Ngày 20 nhìn lại chặng học của mình; ngày này gói một bài dạy cho người khác.
 * Khuôn: listening · conversation · speaking · review. Mọi id bắt đầu `vld12-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_12: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld12-nghe',
    kind: 'listening',
    title: 'Nghe: phút cuối của khoá học',
    goal: 'Nghe lời kết một khoá học, ghi được một điều cần nhớ và một việc người dạy nhờ.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: giao một bài tập nhỏ trong **30 giây**, có "If you get stuck, …".',
          'Hôm nay bạn **tổng kết trong 40 giây** và kêu gọi **một việc**, không kêu gọi năm việc.',
          'Rồi bạn quay **bài dạy mini 3 phút**: mở, giảng, làm mẫu, giao bài, kết. Đó là cả khoá này.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['graduation-cap', 'clapper-board', 'party-popper', 'laptop'],
        caption: '**Trinh** quay đoạn cuối của khoá miễn phí. **Kiệt** vẫn cầm máy, và vẫn góp ý thẳng.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm **một điều cần nhớ**. **Lượt 2**: **1×**, đếm số việc Trinh nhờ người xem ở bản đầu và bản sau. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'vld12-nghe-canh',
        title: 'The last lesson',
        note: 'Vì sao Kiệt bảo cô quay lại đoạn kết?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "And that's the end of the course! Let's go over what we've covered.", vi: 'Và thế là hết khoá! Mình điểm lại những gì đã học nhé.' },
          { who: 'Trinh', voice: 'us-nu', text: 'You can save a version, go back to an old one, and try new ideas safely. Four weeks ago, you had five files called final.', vi: 'Bạn lưu được một phiên bản, quay về bản cũ, và thử ý mới an toàn. Bốn tuần trước, bạn có năm tệp tên là final.' },
          { who: 'Trinh', voice: 'us-nu', text: "If you only remember one thing, remember this: save small changes, and save often.", vi: 'Nếu chỉ nhớ một điều thì nhớ điều này: lưu những thay đổi nhỏ, và lưu thường xuyên.' },
          { who: 'Trinh', voice: 'us-nu', text: 'So please like, subscribe, share, comment, join my group, and follow me everywhere!', vi: 'Vậy nên hãy thích, đăng ký, chia sẻ, bình luận, vào nhóm và theo dõi mình khắp nơi nhé!' },
          { who: 'Kiệt', voice: 'us-nam', text: "Stop. That's six things. I'd do none of them.", vi: 'Dừng. Sáu việc lận. Mình thì chẳng làm việc nào.' },
          { who: 'Trinh', voice: 'us-nu', text: 'OK, just one, then. What matters most?', vi: 'Rồi, vậy một việc thôi. Việc nào quan trọng nhất?' },
          { who: 'Kiệt', voice: 'us-nam', text: "You always say you want people to actually use it.", vi: 'Bạn hay nói là muốn người ta dùng nó thật mà.' },
          { who: 'Trinh', voice: 'us-nu', text: "You're right. Take two. Before you go, do one thing for me: choose a real project, and save your first version tonight.", vi: 'Đúng rồi. Quay lần hai. Trước khi đi, làm giúp mình một việc: chọn một dự án thật, và lưu phiên bản đầu tiên ngay tối nay.' },
          { who: 'Trinh', voice: 'us-nu', text: "Then tell me what it is. I read every comment. It's been a pleasure teaching you.", vi: 'Rồi kể mình nghe đó là gì. Bình luận nào mình cũng đọc. Được dạy bạn là niềm vui của mình.' },
          { who: 'Kiệt', voice: 'us-nam', text: "Now I want to do it. And I hold the camera.", vi: 'Giờ mình cũng muốn làm. Mà mình là người cầm máy đấy.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld12-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Điều Trinh muốn người học nhớ nhất là gì?', options: ['Đặt tên tệp là final', 'Lưu thay đổi nhỏ, lưu thường xuyên', 'Học bốn tuần liên tục, không nghỉ hôm nào', 'Chia sẻ khoá học'], correct: 1, why: '"**Save small changes, and save often**."' },
          { q: 'Vì sao Kiệt bảo dừng?', options: ['Kêu gọi quá nhiều việc', 'Micro bị tắt mất', 'Trinh nói sai tên khoá', 'Trời bắt đầu mưa'], correct: 0, why: '"That\'s **six things**. I\'d do none of them."' },
          { q: 'Bản sau Trinh nhờ người học làm gì?', options: ['Đăng ký và chia sẻ', 'Vào nhóm học chung', 'Viết một bài đánh giá thật dài', 'Lưu bản đầu của một dự án thật'], correct: 3, why: '"Choose **a real project**, and **save your first version** tonight."' },
          { q: 'Trinh hứa gì về bình luận?', options: ['Trả lời trong một giờ', 'Chọn ra bình luận hay nhất', 'Cô đọc hết', 'Kiệt sẽ trả lời'], correct: 2, why: '"**I read every comment**."' },
          { q: 'Câu cuối của Kiệt cho thấy gì?', options: ['Anh muốn làm thử', 'Anh muốn nghỉ làm', 'Anh thấy khoá học quá dài', 'Anh không hiểu bài'], correct: 0, why: '"**Now I want to do it**." Lời kêu gọi mới có tác dụng ngay với người cầm máy.' },
        ],
      },
      { t: 'h', text: '2. Từ sáu lời nhờ còn một' },
      {
        t: 'table',
        head: ['Bạn muốn gì nhất?', 'Lời kêu gọi'],
        rows: [
          ['Họ dùng thật', 'Choose a real project, and start tonight.'],
          ['Họ hỏi, họ kể', "Tell me what you're working on."],
          ['Họ xem bài sau', 'The next lesson is right here.'],
          ['Họ giới thiệu bạn bè', 'Send this to a friend who needs it.'],
          ['Họ mua khoá đầy đủ', "If you want to go further, there's a full course below."],
        ],
        caption: 'Mỗi video chọn **một dòng**. Lời kêu gọi mua cần nói đúng sự thật: có gì trong khoá, giá bao nhiêu, dành cho ai.',
      },
      {
        t: 'dictation',
        id: 'vld12-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Điểm lại', spell: "Let's go over what we've covered.", answer: "Let's go over what we've covered.", alt: ["Let's go over what we have covered."] },
          { label: 'Một điều', spell: 'If you only remember one thing, remember this.', answer: 'If you only remember one thing, remember this.' },
          { label: 'Một việc', spell: 'Before you go, do one thing for me.', answer: 'Before you go, do one thing for me.' },
          { label: 'Bình luận', spell: 'I read every comment.', answer: 'I read every comment.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld12-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: điểm lại, một điều, một việc',
    goal: 'Nói trôi 12 cụm câu tổng kết và kêu gọi, ghép được với các mẫu của 11 ngày trước.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Đoạn kết nói **chậm lại**. Đây là câu người xem mang theo.', 'Tập xong bài này, mở mục **Tra cứu cụm câu** và đánh dấu 10 cụm bạn sẽ dùng thật.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "Let's go over what we've covered.", pos: 'câu', ipa: '/lets ˌɡoʊ ˈoʊvər wʌt wiv ˈkʌvərd/', vi: 'Mình điểm lại những gì đã học nhé.', ex: "Before the test, let's go over what we've covered.", exVi: 'Trước bài kiểm tra, mình điểm lại những gì đã học nhé.', more: 'go over = xem lại, điểm lại.' },
          { w: 'If you only remember one thing, …', pos: 'mẫu', ipa: '/ɪf jə ˌoʊnli rɪˈmembər ˌwʌn ˈθɪŋ/', vi: 'Nếu chỉ nhớ một điều thì…', ex: 'If you only remember one thing, remember to breathe.', exVi: 'Nếu chỉ nhớ một điều thì hãy nhớ hít thở.' },
          { w: 'Before you go, …', pos: 'mẫu', ipa: '/bɪˈfɔːr jə ˌɡoʊ/', vi: 'Trước khi bạn đi,…', ex: 'Before you go, tell me one thing you learned.', exVi: 'Trước khi bạn đi, kể mình nghe một điều bạn học được.' },
          { w: "You've come a long way.", pos: 'câu', ipa: '/juv ˌkʌm ə ˌlɔːŋ ˈweɪ/', vi: 'Bạn đã đi được một chặng dài.', ex: 'Look at your first video. You have come a long way.', exVi: 'Xem lại video đầu của bạn đi. Bạn đã đi được một chặng dài.', more: 'Nghĩa bóng: tiến bộ nhiều so với lúc đầu.' },
          { w: 'If you want to go further, …', pos: 'mẫu', ipa: '/ɪf jə ˌwɑːnt tə ɡoʊ ˈfɝːðər/', vi: 'Nếu bạn muốn học sâu hơn,…', ex: "If you want to go further, there's a full course below.", exVi: 'Nếu bạn muốn học sâu hơn, bên dưới có khoá đầy đủ.' },
          { w: 'the link is in the description', pos: 'cụm', ipa: '/ðə ˈlɪŋk ɪz ɪn ðə dɪˌskrɪpʃn/', vi: 'đường dẫn ở phần mô tả', ex: 'All my notes are free. The link is in the description.', exVi: 'Mọi ghi chú của mình đều miễn phí. Đường dẫn ở phần mô tả.' },
          { w: 'Send this to a friend who …', pos: 'mẫu', ipa: '/ˌsend ˈðɪs tə ə ˌfrend hu/', vi: 'Gửi video này cho một người bạn…', ex: 'Send this to a friend who always loses files.', exVi: 'Gửi video này cho một người bạn hay làm mất tệp.' },
          { w: "It's been a pleasure teaching you.", pos: 'câu', ipa: '/ɪts bɪn ə ˈpleʒər ˌtiːtʃɪŋ ju/', vi: 'Được dạy bạn là niềm vui của mình.', ex: "That's the last lesson. It's been a pleasure teaching you.", exVi: 'Đó là bài cuối. Được dạy bạn là niềm vui của mình.', more: 'pleasure có /ʒ/, giống giữa chữ vision.' },
          { w: "I can't wait to see what you make.", pos: 'câu', ipa: '/aɪ ˌkænt ˈweɪt tə ˌsiː wʌt jə ˈmeɪk/', vi: 'Mình nóng lòng xem bạn làm ra gì.', ex: "Good luck! I can't wait to see what you make.", exVi: 'Chúc may mắn! Mình nóng lòng xem bạn làm ra gì.', more: "can't wait to = rất mong, không phải \"không đợi được nữa\" theo nghĩa bực." },
          { w: "What's next?", pos: 'câu', ipa: '/ˌwʌts ˈnekst/', vi: 'Tiếp theo là gì?', ex: "So, what's next? In lesson two, we'll work as a team.", exVi: 'Vậy tiếp theo là gì? Ở bài hai, mình sẽ làm việc theo nhóm.' },
          { w: 'You did the hard part.', pos: 'câu', ipa: '/ju ˌdɪd ðə ˈhɑːrd ˌpɑːrt/', vi: 'Phần khó bạn đã làm rồi.', ex: 'You did the hard part. The rest is practice.', exVi: 'Phần khó bạn đã làm rồi. Còn lại là luyện tập.' },
          { w: 'from start to finish', pos: 'cụm', ipa: '/frəm ˌstɑːrt tə ˈfɪnɪʃ/', vi: 'từ đầu tới cuối', ex: 'You can now teach a short lesson from start to finish.', exVi: 'Giờ bạn dạy được một bài ngắn từ đầu tới cuối.' },
        ],
      },
      { t: 'h', text: '2. Ghép cả khoá thành một bài' },
      {
        t: 'table',
        head: ['Phút', 'Phần', 'Mẫu của ngày'],
        rows: [
          ['0:00', 'Móc và hứa', 'Have you ever …? By the end of this video, … (Ngày 1)'],
          ['0:20', 'Mở bài', "We're going to cover … You don't need … (Ngày 6)"],
          ['0:40', 'Giảng', "It's a … that … Think of it as … (Ngày 7)"],
          ['1:20', 'Làm mẫu', 'Watch what happens when … Notice that … (Ngày 8)'],
          ['2:10', 'Lỗi hay gặp', 'If it says …, it might be because … (Ngày 9)'],
          ['2:30', 'Giao bài', "Now it's your turn. If you get stuck, … (Ngày 11)"],
          ['2:45', 'Kết', 'If you only remember one thing, … (hôm nay)'],
        ],
        caption: 'Không cần đủ bảy phần. Bí thì giữ bốn: **hứa, giảng, làm mẫu, kết**.',
      },
      {
        t: 'phatam',
        id: 'vld12-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **we\'ve covered** /wiv ˈkʌvərd/, và /ʒ/ trong **pleasure**.',
        items: [
          { text: "Let's go over it again.", ipa: 'lets ɡoʊ oʊvər ɪt əɡen', vi: 'go‿over nối bằng một âm /w/ rất nhẹ' },
          { text: "We've covered three things.", ipa: 'wiv kʌvərd θriː θɪŋz', vi: 'covered: hai âm tiết, có /d/ cuối' },
          { text: 'Remember one thing.', ipa: 'rɪmembər wʌn θɪŋ', vi: 'remember nhấn âm giữa' },
          { text: "It's been a pleasure.", ipa: 'ɪts bɪn ə pleʒər', vi: 'pleasure: /ʒ/ rung, đừng đọc thành /z/' },
          { text: 'The link is in the description.', ipa: 'ðə lɪŋk ɪz ɪn ðə dɪskrɪpʃn', vi: 'description: /skr/ liền, nhấn âm giữa' },
          { text: "I can't wait to see it.", ipa: 'aɪ kænt weɪt tə siː ɪt', vi: "can't có nguyên âm rõ, nhấn cả can't và wait" },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'If you only remember one thing, remember …',
            vi: 'Gói cả bài trong một câu người ta chép lại được.',
            examples: [
              { en: 'If you only remember one thing, remember this: read the error first.', vi: 'Nếu chỉ nhớ một điều thì nhớ: đọc lỗi trước đã.' },
              { en: 'If you only remember one word from today, make it "backup".', vi: 'Nếu chỉ nhớ một từ hôm nay thì nhớ chữ "backup".' },
              { en: "If you only have ten minutes, do the first part.", vi: 'Nếu chỉ có mười phút thì làm phần đầu.' },
            ],
          },
          {
            formula: 'Before you go, + V …',
            vi: 'Một lời kêu gọi, một động từ.',
            examples: [
              { en: 'Before you go, write down your next step.', vi: 'Trước khi đi, viết ra bước tiếp theo của bạn.' },
              { en: "Before you go, tell me what you're going to build.", vi: 'Trước khi đi, kể mình nghe bạn sắp làm gì.' },
              { en: 'Before you go, save this video for later.', vi: 'Trước khi đi, lưu video này để xem lại.' },
            ],
          },
          {
            formula: "If you want to …, + V hoặc + there's ….",
            vi: 'Mời đúng người cần, không ép ai.',
            examples: [
              { en: 'If you want to practice with other people, come to our Friday call.', vi: 'Nếu muốn tập cùng người khác thì vào buổi gọi thứ Sáu của bọn mình.' },
              { en: "If you want to learn more, there's a list of books below.", vi: 'Nếu muốn học thêm, bên dưới có danh sách sách.' },
              { en: "If this isn't for you, that's fine, too.", vi: 'Nếu không hợp với bạn thì cũng không sao.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld12-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "go over · If you only remember one thing, … · Before you go, …",
        items: [
          { q: 'Mình điểm lại những gì đã học nhé.', hint: 'go over, cover', answers: ["Let's go over what we've covered.", "Let's go over what we've learned.", "Let's go over what we learned.", "Let's go over what we covered.", "Let's review what we've covered.", "Let's review what we've learned.", "Let's review what we learned.", "Let's go over what we've learnt."], why: "go over **what we've** covered" },
          { q: 'Trước khi đi, viết ra một ý.', hint: 'write down, idea', answers: ['Before you go, write down one idea.', 'Before you go, write one idea down.', 'Before you go, write down an idea.', 'Write down one idea before you go.', 'Before you leave, write down one idea.'], why: 'Before **you go**, + động từ' },
          { q: 'Nếu bạn muốn học thêm, đường dẫn ở phần mô tả.', hint: 'learn more, description', answers: ['If you want to learn more, the link is in the description.', "If you want to learn more, the link's in the description.", "If you'd like to learn more, the link is in the description.", "If you want to learn more, there's a link in the description.", "If you'd like to learn more, there's a link in the description."], why: '**in** the description' },
          { q: 'Gửi video này cho một người bạn mới bắt đầu.', hint: 'send, just starting out', answers: ['Send this to a friend who is just starting out.', 'Send this video to a friend who is just starting out.', 'Send this to a friend who is just starting.', 'Send this video to a friend who is just starting.', 'Send this to a friend who is a beginner.', 'Send this to a friend who just started.', 'Share this with a friend who is just starting out.', 'Share this video with a friend who is just starting out.'], why: 'a friend **who is**: số ít' },
          { q: 'Mình nóng lòng xem video của bạn.', hint: "can't wait", answers: ["I can't wait to see your video.", "I can't wait to see your videos.", "I can't wait to watch your video.", "I can't wait to watch your videos."], why: "can't wait **to see**" },
          { q: 'Phần khó bạn đã làm rồi.', hint: 'hard part', answers: ['You did the hard part.', "You've done the hard part.", "You've already done the hard part.", 'You already did the hard part.', "You've finished the hard part."], why: 'the **hard part**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Let\'s go over again what did we learn.~~ → **Let\'s go over what we learned.**',
          '~~Send this for a friend.~~ → **Send this to a friend.**',
          '~~The link in the description.~~ → **The link is in the description.** Đừng bỏ is.',
          '~~I very can\'t wait.~~ → **I really can\'t wait.**',
          'Kết bằng "OK, vậy thôi, à mà…" rồi nói thêm hai phút là mất người xem. Nói lời kết xong thì **dừng thật**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld12-tu-noi',
    kind: 'speaking',
    title: 'Câu hỏi sau bài dạy & bài dạy mini 3 phút',
    goal: 'Đáp ngay 5 câu người ta hay hỏi sau một bài dạy, rồi quay bài dạy mini 3 phút.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm cuối khoá: **bài dạy mini 3 phút**, một đề tài, một việc người xem làm được.', 'Quay hai lần thôi: lần một để biết chỗ vấp, lần hai để giữ. Giữ cả hai để so.'] },
      { t: 'h', text: '1. Sau bài dạy' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp. Mỗi câu gọi lại mẫu của một ngày trước.' },
      {
        t: 'listen',
        id: 'vld12-hoi-bat-ngo',
        title: 'Five questions after class',
        note: 'Cả năm câu đều dùng lại được mẫu bạn đã học.',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'That was great. What should I remember?', vi: 'Hay lắm. Tôi nên nhớ gì?' },
          { who: '2', voice: 'us-nu', text: 'What should I do next?', vi: 'Tiếp theo tôi nên làm gì?' },
          { who: '3', voice: 'uk-nu', text: 'How long have you been teaching?', vi: 'Bạn dạy được bao lâu rồi?' },
          { who: '4', voice: 'us-nam', text: 'I missed the beginning. What is this for?', vi: 'Tôi lỡ đoạn đầu. Cái này để làm gì?' },
          { who: '5', voice: 'uk-nam', text: 'Can I ask you something hard?', vi: 'Tôi hỏi câu khó được không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld12-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Everything I said in the last thirty minutes.', 'Just one thing: save often.', 'I remember you, too.'], correct: 1, why: 'Gói lại còn **một điều**.' },
          { q: 'Câu số 2', options: ['Choose a small project and start tonight.', 'Nothing. The whole course is finished now.', 'The next one is mine.'], correct: 0, why: 'Một việc nhỏ, có **lúc làm**.' },
          { q: 'Câu số 3', options: ['The class is about thirty minutes long.', 'I taught it yesterday.', 'For about a year. I used to be a cook.'], correct: 2, why: 'How long have you been …? → **For …** (Ngày 2)' },
          { q: 'Câu số 4', options: ['It lets you go back to old versions.', 'It is for you, my friend, of course.', 'It began at two.'], correct: 0, why: 'Nói công dụng bằng **It lets you …** (Ngày 7)' },
          { q: 'Câu số 5', options: ['No, hard questions are for the teacher only.', "Sure. If I don't know, I'll look it up.", 'Yes, it is hard.'], correct: 1, why: 'Nhận lời, và báo trước mình có thể chưa biết. (Ngày 10)' },
        ],
      },
      { t: 'h', text: '2. Bài dạy mini 3 phút' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn khối của ba phút',
        steps: [
          { label: 'Mở (30 giây)', sub: "Have you ever …? You'll be able to …" },
          { label: 'Giảng (45 giây)', sub: "It's a … that … Think of it as …" },
          { label: 'Làm mẫu (75 giây)', sub: "I'm going to … Notice that …" },
          { label: 'Kết (30 giây)', sub: "Now it's your turn. If you only remember one thing, …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Bài mẫu của Ivy: phím tắt tìm chữ',
        lines: [
          { who: 'Ivy', role: 'c', text: "Have you ever read a whole page just to find one word? By the end of this video, you'll be able to find any word in two seconds. You don't need any experience. Just open a web page.", vi: 'Có bao giờ bạn đọc cả trang chỉ để tìm một từ chưa? Hết video này, bạn sẽ tìm được bất kỳ từ nào trong hai giây. Bạn không cần kinh nghiệm gì. Chỉ cần mở một trang web.' },
          { who: 'Ivy', role: 'c', text: "The trick is called Find. It's a small box that searches the page for you. Think of it as a friend who reads very fast and points at the right line.", vi: 'Mẹo này tên là Find. Nó là một ô nhỏ tìm trên trang giúp bạn. Cứ coi nó như một người bạn đọc rất nhanh và chỉ đúng dòng.' },
          { who: 'Ivy', role: 'c', text: "This is a long recipe. I want to know how much salt I need. I hold down Control, or Command on a Mac, and press F. Notice that a small box has appeared at the top.", vi: 'Đây là một công thức dài. Mình muốn biết cần bao nhiêu muối. Mình giữ Control, hoặc Command trên máy Mac, rồi nhấn F. Để ý là một ô nhỏ đã hiện ra ở trên cùng.' },
          { who: 'Ivy', role: 'c', text: "I type salt. As you can see, the word lights up. One small spoon. If it says zero results, it might be a typo, so double-check the spelling.", vi: 'Mình gõ salt. Như bạn thấy, chữ đó sáng lên. Một muỗng nhỏ. Nếu nó ghi không có kết quả thì có thể là gõ nhầm, nên kiểm lại chính tả.' },
          { who: 'Ivy', role: 'c', text: "Now it's your turn. Open a long page and find one word you need. If you only remember one thing, remember the letter F, for find. That's it for today. I can't wait to hear what you found.", vi: 'Giờ tới lượt bạn. Mở một trang dài và tìm một từ bạn cần. Nếu chỉ nhớ một điều thì nhớ chữ F, trong find. Hôm nay vậy thôi. Mình nóng lòng nghe bạn tìm thấy gì.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld12-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Teach one small thing in three minutes. Open, explain, show, and close with one task.',
          'Close your lesson in 40 seconds. Go over the main points and ask your viewers to do one thing.',
          'What will your next video be about? Who is it for, and when will you post it?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: tự chấm bài dạy của bạn' },
      { t: 'p', text: 'Xem lại bản quay, đánh dấu từng dòng. Thiếu dòng nào thì về đúng ngày đó.' },
      {
        t: 'examples',
        items: [
          { en: 'I said what viewers will be able to do in the first 20 seconds.', vi: 'Trong 20 giây đầu, mình nói người xem sẽ làm được gì. (Ngày 1, 6)' },
          { en: 'I explained the hard word with something everybody knows.', vi: 'Mình giảng từ khó bằng một thứ ai cũng biết. (Ngày 7)' },
          { en: 'I spoke before I clicked.', vi: 'Mình nói trước khi bấm. (Ngày 8)' },
          { en: 'I asked for one thing, not six.', vi: 'Mình nhờ một việc, không nhờ sáu việc. (Ngày 12)' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CẢ KHOÁ ═══════════ */
  {
    id: 'vld12-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra cuối khoá (Ngày 9–12, có ôn 1–8)',
    goal: 'Làm 30 câu trong khoảng 15 phút: 20 câu chặng 3, 10 câu ôn hai chặng đầu. Đúng từ 21 câu trở lên là đạt.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Mỗi câu đều ghi số ngày để bạn biết cần xem lại chỗ nào.',
          'Điểm ở đây chỉ kiểm câu chữ. Thước đo thật là **bài dạy 3 phút** bạn vừa quay.',
        ],
      },
      {
        t: 'mcq',
        id: 'vld12-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 9) Đọc thông báo cho người học nghe:', options: ['It says the page is missing.', 'It writes the page is missing.', 'It tells the page is missing.'], correct: 0, why: 'Chữ trên màn hình: **It says**' },
          { q: '(Ngày 9) Đoán nguyên nhân, chưa chắc:', options: ['It might because the name is long.', 'It might be because the name is long.', 'It might is because the name is long.'], correct: 1, why: 'might **be** because' },
          { q: '(Ngày 10) Câu hỏi của người học quá rộng:', options: ['Your question is not good enough for me.', 'I am not mean that one.', 'Do you mean the app or the website?'], correct: 2, why: 'Đưa hai khả năng để họ chọn.' },
          { q: '(Ngày 10) Bạn chưa biết câu trả lời:', options: ['Let me get back to you on that.', 'Let me get you back for that later.', 'Let me back to you that.'], correct: 0, why: 'get back **to you on** that' },
          { q: '(Ngày 11) Hạn nộp là tối mai:', options: ['Send it to me until tomorrow night.', 'Send it to me by tomorrow night.', 'Send it for me in tomorrow night.'], correct: 1, why: '**by** + hạn chót' },
          { q: '(Ngày 11) Góp ý cho video có tiếng nhỏ:', options: ['You are very bad at sound.', 'The sound must be much better than this.', 'Next time, try to sit closer to the mic.'], correct: 2, why: 'Một **việc làm được** cho lần sau.' },
          { q: '(Ngày 12) Tóm lại một điều:', options: ['If you only remember one thing, remember this.', 'If you only remembering one thing, remember this.', 'If only you will remember one thing, it is this.'], correct: 0, why: 'If you only **remember** …' },
          { q: '(Ôn Ngày 2) Bạn quay video từ năm ngoái tới giờ:', options: ['I make videos since last year.', "I've been making videos since last year.", "I'm making videos from the last year ago."], correct: 1, why: '**have been** V-ing + since' },
          { q: '(Ôn Ngày 6) Nói sẽ học cách nó chạy:', options: ["We'll learn how does it work.", "We'll learn how it is work.", "We'll learn how it works."], correct: 2, why: 'how **it works**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld12-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: "(Ngày 9) Let's see ___ it works now.", hint: 'có… không', answers: ['if', 'whether', 'how'], why: "Let's see **if**" },
          { q: '(Ngày 9) Try ___ a different cable. (use)', hint: 'thử xem', answers: ['using', 'to use'], why: 'try **using** = thử xem có được không' },
          { q: '(Ngày 10) It depends ___ the size of the file.', hint: 'giới từ', answers: ['on'], why: 'depends **on**' },
          { q: '(Ngày 10) Does that ___ your question?', hint: 'trả lời', answers: ['answer'], why: '**answer** your question' },
          { q: "(Ngày 11) Now it's your ___.", hint: 'lượt', answers: ['turn', 'chance'], why: 'your **turn**' },
          { q: "(Ngày 11) You don't ___ to finish it today.", hint: 'không cần phải', answers: ['have', 'need'], why: "don't **have** to" },
          { q: "(Ngày 12) Let's go ___ the three steps again.", hint: 'điểm lại', answers: ['over', 'through'], why: 'go **over**' },
          { q: '(Ôn Ngày 3) I was planning to rest, but I ended up ___. (work)', hint: 'chia động từ', answers: ['working'], why: 'ended up **working**' },
          { q: '(Ôn Ngày 4) This is ___ I record my lessons.', hint: 'nơi mà', answers: ['where', 'how'], why: 'This is **where** I …' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld12-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 9) Kiểm lại chính tả nhé.', hint: 'double-check', answers: ['Double-check the spelling.', 'Double check the spelling.', 'Double-check your spelling.', 'Double check your spelling.', 'Check the spelling again.', 'Please double-check the spelling.', "Let's double-check the spelling."] },
          { q: '(Ngày 10) Tới giờ có ai hỏi gì không?', hint: 'so far', answers: ['Any questions so far?', 'Are there any questions so far?', 'Do you have any questions so far?', 'Does anyone have any questions so far?', 'Does anyone have a question so far?', 'Any question so far?'] },
          { q: '(Ngày 11) Nếu bị kẹt thì xem lại bài một.', hint: 'stuck, again', answers: ['If you get stuck, watch lesson one again.', 'If you get stuck, watch lesson 1 again.', 'If you get stuck, go back to lesson one.', 'If you get stuck, go back to lesson 1.', "If you're stuck, watch lesson one again.", "If you're stuck, go back to lesson one.", 'If you get stuck, look at lesson one again.', 'Watch lesson one again if you get stuck.', 'If you get stuck, review lesson one.'] },
          { q: '(Ngày 11) Điểm bạn làm tốt là cái ví dụ.', hint: 'what you did well', answers: ['What you did well is the example.', 'What you did well was the example.', 'What you did well is your example.', 'What you did well was your example.', 'The thing you did well is the example.'] },
          { q: '(Ngày 12) Trước khi đi, kể mình nghe ý của bạn.', hint: 'before, idea', answers: ['Before you go, tell me your idea.', 'Before you go, tell me about your idea.', 'Before you go, tell me your ideas.', 'Tell me your idea before you go.', 'Before you leave, tell me your idea.', 'Tell me about your idea before you go.'] },
          { q: '(Ôn Ngày 5) Mình nói chậm để ai cũng theo kịp.', hint: 'so that, follow', answers: ['I speak slowly so that everyone can follow.', 'I speak slowly so everyone can follow.', 'I speak slowly so that everybody can follow.', 'I speak slowly so everybody can follow.', "I'm speaking slowly so that everyone can follow.", 'I talk slowly so that everyone can follow.', 'I talk slowly so everyone can follow.', "I'm speaking slowly so everyone can follow.", 'I speak slowly so that everyone can follow me.'] },
          { q: '(Ôn Ngày 7) Nó cho bạn học mà không cần mạng.', hint: 'let, without', answers: ['It lets you learn without the internet.', 'It lets you study without the internet.', 'It lets you learn without internet.', 'It lets you study without internet.', 'It allows you to learn without the internet.', 'It allows you to study without the internet.', 'It lets you learn offline.', 'It lets you study offline.', 'It lets you learn without an internet connection.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld12-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 9', spell: 'Read the message first, and change one thing at a time.', answer: 'Read the message first, and change one thing at a time.' },
          { label: 'Ngày 10', spell: "I don't know yet, but I'll look it up tonight.", answer: "I don't know yet, but I'll look it up tonight.", alt: ['I do not know yet, but I will look it up tonight.'] },
          { label: 'Ngày 11', spell: "Just finish it. It doesn't have to be perfect.", answer: "Just finish it. It doesn't have to be perfect.", alt: ['Just finish it. It does not have to be perfect.'] },
          { label: 'Ngày 12', spell: 'You can now teach a short lesson from start to finish.', answer: 'You can now teach a short lesson from start to finish.' },
          { label: 'Ôn Ngày 8', spell: 'Notice that a small box has appeared at the top.', answer: 'Notice that a small box has appeared at the top.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong cả khoá',
        items: [
          'Bạn có **12 đoạn quay** và một bài dạy 3 phút. Mở lại đoạn Ngày 1 rồi xem đoạn hôm nay.',
          'Giữ nhịp: mỗi tuần **một bài dạy mini**, đổi đề tài, giữ nguyên khung bốn khối.',
          'Muốn nói chuyện thoải mái hơn ngoài lúc quay thì học tiếp **Tiếng Anh giao tiếp 30 ngày**.',
        ],
      },
    ],
  },
];
