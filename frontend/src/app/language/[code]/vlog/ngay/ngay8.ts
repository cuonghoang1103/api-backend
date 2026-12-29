/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 8: làm mẫu trên màn hình, và kiểm tra chặng 2 (Ngày 5–8).
 * Bắc cầu Ngày 16 dạy bảo người khác bấm; ngày này vừa làm vừa nói, chỉ người xem cần nhìn cái gì và vì sao.
 * Khuôn: listening · conversation · speaking · review. Mọi id bắt đầu `vld8-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_8: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld8-nghe',
    kind: 'listening',
    title: 'Nghe: vừa gõ vừa nói',
    goal: 'Nghe một đoạn làm mẫu trên màn hình và biết ở mỗi bước cần nhìn vào đâu.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: giảng lại khái niệm Ngày 7 trong **40 giây**, có một câu "Think of it as …".',
          'Hôm nay bạn quay màn hình **90 giây**: nói trước khi bấm, bấm xong chỉ ra cái vừa đổi.',
          'Người xem không thấy tay bạn. Bạn phải **nói thay cho tay**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['desktop-computer', 'keyboard', 'computer-mouse', 'eyes'],
        caption: '**Trinh** quay phần làm mẫu của bài một: lưu phiên bản đầu tiên bằng Git. **Ivy** làm theo ở nhà và nói ngay khi bị lạc.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm Trinh gõ **mấy lệnh**. **Lượt 2**: **1×**, tìm chỗ Ivy bị lạc và vì sao. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld8-nghe-canh',
        title: 'Watch what happens',
        note: 'Trinh sửa cách nói thế nào sau khi Ivy ngắt lời?',
        lines: [
          { who: 'Trinh', voice: 'us-nu', text: "OK, this is my screen. I've already opened a folder called notes, and there's one file in it.", vi: 'Rồi, đây là màn hình của mình. Mình đã mở sẵn một thư mục tên là notes, trong đó có một tệp.' },
          { who: 'Trinh', voice: 'us-nu', text: "I'm going to type git init, and press Enter. Watch what happens.", vi: 'Mình sẽ gõ git init rồi nhấn Enter. Xem chuyện gì xảy ra nhé.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Hold on. I was looking at the wrong window. Where did you type that?', vi: 'Khoan. Mình đang nhìn nhầm cửa sổ. Bạn gõ ở đâu thế?' },
          { who: 'Trinh', voice: 'us-nu', text: "Good catch. In the terminal, the black window at the bottom. Let me zoom in so that you can see.", vi: 'May mà bạn nói. Trong cửa sổ lệnh, cái cửa sổ đen ở dưới cùng. Để mình phóng to cho bạn thấy.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Much better. It says "initialized". Is that good?', vi: 'Rõ hơn nhiều. Nó ghi "initialized". Thế là tốt à?' },
          { who: 'Trinh', voice: 'us-nu', text: "Yes! Git is now watching this folder. Next, I'll type git status. As you can see, it says: untracked files. And there's my file.", vi: 'Đúng! Giờ Git đang theo dõi thư mục này. Tiếp theo mình gõ git status. Như bạn thấy, nó ghi: untracked files. Và tệp của mình ở đó.' },
          { who: 'Trinh', voice: 'us-nu', text: "Untracked means Git isn't saving it yet. So I type git add, a space, and a dot. The dot means everything in this folder.", vi: 'Untracked nghĩa là Git chưa lưu tệp đó. Nên mình gõ git add, cách ra, rồi dấu chấm. Dấu chấm nghĩa là mọi thứ trong thư mục này.' },
          { who: 'Trinh', voice: 'us-nu', text: 'I run git status again. Notice that the words have changed. Now it says: new file.', vi: 'Mình chạy lại git status. Để ý là chữ đã đổi. Giờ nó ghi: new file.' },
          { who: 'Ivy', voice: 'uk-nu', text: 'Mine says new file, too! What do I do now?', vi: 'Của mình cũng ghi new file rồi! Giờ làm gì?' },
          { who: 'Trinh', voice: 'us-nu', text: "Now pause here, and look at your screen. If you see the words new file, you're ready for the last step.", vi: 'Giờ dừng ở đây và nhìn màn hình của bạn. Nếu thấy chữ new file thì bạn sẵn sàng cho bước cuối.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld8-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Trước khi quay, Trinh đã làm sẵn gì?', options: ['Cài một chương trình mới', 'Mở thư mục có một tệp', 'Xoá hết tệp cũ', 'Phóng to màn hình'], correct: 1, why: '"**I\'ve already opened** a folder called notes, and there\'s one file in it."' },
          { q: 'Vì sao Ivy bị lạc?', options: ['Cô nhìn nhầm cửa sổ', 'Máy cô bị treo giữa bài', 'Trinh gõ sai lệnh', 'Cô chưa cài Git'], correct: 0, why: '"I was looking at **the wrong window**."' },
          { q: 'Trinh giúp Ivy thấy rõ bằng cách nào?', options: ['Gõ lại thật chậm', 'Gửi cho cô một tấm ảnh', 'Đổi sang cửa sổ khác', 'Phóng to màn hình'], correct: 3, why: '"Let me **zoom in** so that you can see."' },
          { q: 'Chữ "untracked" cho biết gì về tệp?', options: ['Tệp đã bị hỏng khá nặng', 'Tệp đã bị xoá', 'Git chưa lưu tệp đó', 'Tệp đã được lưu xong'], correct: 2, why: '"Untracked means Git **isn\'t saving it yet**."' },
          { q: 'Dấu chấm trong lệnh git add nghĩa là gì?', options: ['Mọi thứ trong thư mục này', 'Hết câu lệnh', 'Chỉ tệp đầu tiên trong đó thôi', 'Bỏ qua lỗi'], correct: 0, why: '"The dot means **everything in this folder**."' },
        ],
      },
      { t: 'h', text: '2. Nói trước, bấm sau, chỉ kết quả' },
      {
        t: 'table',
        head: ['Nhịp', 'Nói', 'Vì sao cần'],
        rows: [
          ['Đang ở đâu', 'In the terminal, at the bottom …', 'Người xem tìm đúng chỗ trước đã'],
          ['Sắp làm gì', "I'm going to type …", 'Họ kịp nhìn vào đó'],
          ['Vừa đổi gì', 'Notice that … / As you can see, …', 'Họ biết mình làm đúng'],
          ['Nghĩa là gì', 'Untracked means …', 'Họ hiểu, không chỉ bắt chước'],
          ['Dừng lại', 'Pause here and try it yourself.', 'Họ kịp làm theo'],
        ],
        caption: 'Đọc ký hiệu: **.** dot · **-** dash · **/** slash · **_** underscore · **" "** quotes · dấu cách: space. Chỉ kết quả bằng **chữ trên màn hình**, đừng chỉ bằng màu, vì màu tuỳ máy. Lần sau bạn sửa tệp cũ thì chữ ở đó là **modified**, không phải new file.',
      },
      {
        t: 'dictation',
        id: 'vld8-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Xem này', spell: 'Watch what happens.', answer: 'Watch what happens.' },
          { label: 'Để ý', spell: 'Notice that the words have changed.', answer: 'Notice that the words have changed.' },
          { label: 'Phóng to', spell: 'Let me zoom in so that you can see.', answer: 'Let me zoom in so that you can see.' },
          { label: 'Nghĩa là', spell: 'The dot means everything in this folder.', answer: 'The dot means everything in this folder.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld8-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: chỉ chỗ, chỉ thay đổi',
    goal: 'Nói trôi 12 cụm câu làm mẫu, nối được việc làm với kết quả bằng when và Notice that.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Tập mà **không chạm chuột**: chỉ dùng lời để dẫn một người bấm đúng chỗ.', 'Khi quay thật, cỡ chữ trên màn hình to hơn bình thường khoảng gấp rưỡi. Nhiều người xem bằng điện thoại.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Watch what happens when I …', pos: 'mẫu', ipa: '/ˌwɑːtʃ wʌt ˈhæpənz wen aɪ/', vi: 'Xem chuyện gì xảy ra khi mình…', ex: 'Watch what happens when I press this key.', exVi: 'Xem chuyện gì xảy ra khi mình nhấn phím này.', more: 'Hai động từ đều ở hiện tại: happens, press.' },
          { w: 'Notice that …', pos: 'mẫu', ipa: '/ˈnoʊtɪs ðət/', vi: 'Để ý là…', ex: 'Notice that the name has changed.', exVi: 'Để ý là cái tên đã đổi.' },
          { w: 'As you can see, …', pos: 'mẫu', ipa: '/əz jə kən ˈsiː/', vi: 'Như bạn thấy,…', ex: 'As you can see, there are two files now.', exVi: 'Như bạn thấy, giờ có hai tệp.', more: 'Chỉ nói khi màn hình **đang hiện** đúng thứ đó.' },
          { w: 'at the bottom of the screen', pos: 'cụm', ipa: '/ət ðə ˌbɑːtəm əv ðə ˈskriːn/', vi: 'ở cuối màn hình', ex: "It's at the bottom of the screen, on the right.", exVi: 'Nó ở cuối màn hình, bên phải.', more: '**at the top / bottom**, **on the left / right**, **in the corner / middle**.' },
          { w: "I've already opened it.", pos: 'câu', ipa: '/aɪv ɔːlˌredi ˈoʊpənd ɪt/', vi: 'Mình đã mở sẵn rồi.', ex: "This is the file. I've already opened it for us.", exVi: 'Đây là tệp đó. Mình đã mở sẵn rồi.' },
          { w: 'Pause here and try it yourself.', pos: 'câu', ipa: '/ˌpɔːz ˈhɪr ən ˌtraɪ ɪt jərˈself/', vi: 'Dừng ở đây và tự làm thử nhé.', ex: 'Pause here and try it yourself. I can wait.', exVi: 'Dừng ở đây và tự làm thử nhé. Mình chờ được mà.', more: 'Nói với một người: **yourself**. Với cả lớp: **yourselves**.' },
          { w: 'It turned green.', pos: 'câu', ipa: '/ɪt ˌtɝːnd ˈɡriːn/', vi: 'Nó chuyển sang màu xanh.', ex: 'I clicked Save, and it turned green.', exVi: 'Mình bấm Save, và nó chuyển sang màu xanh.', more: 'turn + màu. Màu cũng nên kèm chữ, vì có người khó phân biệt đỏ và xanh.' },
          { w: 'Green means …', pos: 'mẫu', ipa: '/ˈɡriːn ˌmiːnz/', vi: 'Màu xanh nghĩa là…', ex: "Green means it's ready.", exVi: 'Màu xanh nghĩa là nó sẵn sàng.', more: 'Động từ mean, không thêm is: ~~Green is mean~~.' },
          { w: "Don't worry if yours looks different.", pos: 'câu', ipa: '/ˌdoʊnt ˈwɝːri ɪf ˌjʊrz ˌlʊks ˈdɪfrənt/', vi: 'Của bạn trông khác thì đừng lo.', ex: "Don't worry if yours looks different. The words are the same.", exVi: 'Của bạn trông khác thì đừng lo. Chữ vẫn giống nhau.', more: 'yours = your screen. Máy mỗi người mỗi khác, câu này đỡ nhiều câu hỏi.' },
          { w: "I'll do it one more time.", pos: 'câu', ipa: '/aɪl ˌduː ɪt ˌwʌn mɔːr ˈtaɪm/', vi: 'Mình làm lại một lần nữa.', ex: "That was fast. I'll do it one more time.", exVi: 'Hơi nhanh. Mình làm lại một lần nữa.' },
          { w: 'What just happened?', pos: 'câu', ipa: '/ˌwʌt dʒʌst ˈhæpənd/', vi: 'Vừa có chuyện gì?', ex: 'So what just happened? We saved our first version.', exVi: 'Vậy vừa có chuyện gì? Mình vừa lưu phiên bản đầu tiên.', more: 'Câu tự hỏi rất hay để tóm lại sau một bước.' },
          { w: 'right where the arrow is', pos: 'cụm', ipa: '/ˌraɪt wer ði ˈeroʊ ɪz/', vi: 'ngay chỗ mũi tên', ex: 'Look here, right where the arrow is.', exVi: 'Nhìn đây, ngay chỗ mũi tên.', more: 'Con trỏ chuột gọi là **cursor** hoặc **pointer**, nhiều người nói arrow cho dễ hiểu.' },
        ],
      },
      { t: 'h', text: '2. Đừng chỉ nói "here" và "this"' },
      {
        t: 'table',
        head: ['Nghe mà không biết ở đâu', 'Nghe là tìm ra'],
        rows: [
          ['Click here.', 'Click **Settings**, at the top right.'],
          ['Then you do this.', 'Then you **drag the file** into the folder.'],
          ['See? It changed.', 'Notice that **the number went from one to two**.'],
          ['Type this thing.', 'Type **git status**. That\'s two words.'],
        ],
        caption: 'Người xem có thể đang nhìn máy của họ, không nhìn máy bạn. Nói đủ tên và vị trí thì họ vẫn theo được.',
      },
      {
        t: 'phatam',
        id: 'vld8-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **-s** cuối động từ (happens, means, looks) và **-ed** trong opened, turned, happened.',
        items: [
          { text: 'Watch what happens.', ipa: 'wɑːtʃ wʌt hæpənz', vi: 'happens có /nz/ cuối' },
          { text: "I've already opened it.", ipa: 'aɪv ɔːlredi oʊpənd ɪt', vi: 'opened‿it nối: nghe như "open-dit"' },
          { text: 'It turned green.', ipa: 'ɪt tɝːnd ɡriːn', vi: 'turned: một âm tiết, có /nd/' },
          { text: 'Notice that the name changed.', ipa: 'noʊtɪs ðət ðə neɪm tʃeɪndʒd', vi: 'changed: /dʒd/, đừng thêm âm tiết' },
          { text: "Green means it's ready.", ipa: 'ɡriːn miːnz ɪts redi', vi: 'means có /nz/' },
          { text: 'Pause here and try it.', ipa: 'pɔːz hɪr ən traɪ ɪt', vi: 'and rút còn /ən/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Watch what happens when I + V.',
            vi: 'Gọi sự chú ý trước khi làm.',
            examples: [
              { en: 'Watch what happens when I drag it to the left.', vi: 'Xem chuyện gì xảy ra khi mình kéo nó sang trái.' },
              { en: 'Watch what happens when I add more water.', vi: 'Xem chuyện gì xảy ra khi mình thêm nước.' },
              { en: 'Watch what happens if I spell it wrong.', vi: 'Xem chuyện gì xảy ra nếu mình viết sai chính tả.' },
            ],
          },
          {
            formula: 'Notice that + chủ ngữ + has + V3.',
            vi: 'Chỉ ra thứ vừa đổi, giờ vẫn còn trên màn hình.',
            examples: [
              { en: 'Notice that a new folder has appeared.', vi: 'Để ý là một thư mục mới đã hiện ra.' },
              { en: 'Notice that the time has changed.', vi: 'Để ý là giờ đã đổi.' },
              { en: "Notice that nothing has moved.", vi: 'Để ý là chẳng có gì di chuyển.' },
            ],
          },
          {
            formula: "It's + at / on / in + chỗ trên màn hình.",
            vi: 'at the top, at the bottom · on the left, on the right · in the corner, in the middle.',
            examples: [
              { en: "It's at the top, next to the clock.", vi: 'Nó ở trên cùng, cạnh đồng hồ.' },
              { en: 'The menu is on the left.', vi: 'Danh mục ở bên trái.' },
              { en: "There's a small icon in the corner.", vi: 'Có một biểu tượng nhỏ ở góc.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld8-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'Watch what happens when … · Notice that … · at the top / on the left / in the corner',
        items: [
          { q: 'Xem chuyện gì xảy ra khi mình bấm nút này.', hint: 'watch, click', answers: ['Watch what happens when I click this button.', 'Watch what happens when I press this button.', 'Watch what happens when I click on this button.', 'See what happens when I click this button.', 'See what happens when I press this button.', 'Watch what happens when I tap this button.', 'Look what happens when I click this button.'], why: 'what **happens** when I **click**' },
          { q: 'Để ý là màu đã đổi.', hint: 'notice, color', answers: ['Notice that the color has changed.', 'Notice that the color changed.', 'Notice the color has changed.', 'Notice how the color has changed.', 'Notice that the colour has changed.', "Notice that the color's changed.", 'Notice that the colour changed.'], why: 'Notice that … **has changed**' },
          { q: 'Nó ở góc trên bên phải.', hint: 'top right corner', answers: ["It's in the top right corner.", "It's at the top right corner.", "It's at the top right.", "It's in the top right-hand corner.", "It's in the upper right corner.", "It's in the top right."], why: '**in** the top right **corner**' },
          { q: 'Màu đỏ nghĩa là có lỗi.', hint: 'mean, error', answers: ["Red means there's an error.", 'Red means there is a mistake.', 'Red means an error.', "Red means there's a problem.", "Red means that there's an error.", 'Red means it has an error.', 'Red means there are errors.'], why: 'Red **means**, không nói is mean' },
          { q: 'Dừng ở đây và tự làm thử nhé.', hint: 'pause, yourself', answers: ['Pause here and try it yourself.', 'Stop here and try it yourself.', 'Pause here, and try it for yourself.', 'Pause the video here and try it yourself.', 'Pause here and try yourself.', 'Pause here and do it yourself.'], why: 'try it **yourself**' },
          { q: 'Mình đã mở sẵn cửa sổ lệnh rồi.', hint: 'already, terminal', answers: ["I've already opened the terminal.", 'I already opened the terminal.', "I've opened the terminal already.", "I've already got the terminal open.", 'I already have the terminal open.', "I've already opened a terminal."], why: "I've **already opened**" },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Watch what happen when I click.~~ → **Watch what happens when I click.**',
          '~~As you see can, …~~ hoặc ~~As you can saw~~ → **As you can see, …**',
          '~~in the top of the screen~~ → **at the top of the screen**',
          '~~Red is mean error.~~ → **Red means there\'s an error.**',
          'Bấm trước rồi mới nói thì người xem lỡ mất chỗ hay. Tập **nói xong mới bấm**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld8-tu-noi',
    kind: 'speaking',
    title: 'Dẫn người bị lạc & làm mẫu 90 giây',
    goal: 'Kéo 5 người học bị lạc về đúng chỗ, rồi quay màn hình làm mẫu 90 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **video màn hình 90 giây**, một việc, tối đa bốn bước.', 'Trước khi quay: đóng tin nhắn, tắt thông báo, dùng tài khoản thử. Tuyệt đối không để lộ mật khẩu hay khoá bí mật.'] },
      { t: 'h', text: '1. Năm người học bị lạc' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, chỉ đường cho họ bằng **tên và vị trí**.' },
      {
        t: 'listen',
        id: 'vld8-hoi-bat-ngo',
        title: 'Five lost students',
        note: 'Họ không thấy tay bạn. Chỉ có lời của bạn thôi.',
        lines: [
          { who: '1', voice: 'uk-nu', text: "I can't find the button you clicked.", vi: 'Tôi không tìm thấy cái nút bạn bấm.' },
          { who: '2', voice: 'us-nam', text: 'That was too fast for me.', vi: 'Nhanh quá, tôi không kịp.' },
          { who: '3', voice: 'uk-nam', text: 'My screen is white, and yours is black. Is that a problem?', vi: 'Màn hình tôi màu trắng, của bạn màu đen. Có sao không?' },
          { who: '4', voice: 'us-nu', text: 'I pressed Enter, but what does all this text mean?', vi: 'Tôi nhấn Enter rồi, nhưng đống chữ này nghĩa là gì?' },
          { who: '5', voice: 'uk-nu', text: 'Wait, which key did you press?', vi: 'Khoan, bạn nhấn phím nào thế?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld8-dap-nao',
        title: 'Lời đáp nào kéo được người học về? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["It's here, right here, can you see it now?", "It's at the top right, next to the clock.", 'I clicked it already.'], correct: 1, why: 'Vị trí cộng **một mốc bên cạnh**.' },
          { q: 'Câu số 2', options: ["No problem. I'll do it one more time.", 'You need to be faster than that, sorry.', 'It was only ten seconds.'], correct: 0, why: 'Làm lại, chậm hơn. Đừng để người học thấy có lỗi.' },
          { q: 'Câu số 3', options: ['Yes, please buy the same laptop as mine.', 'White is on the left.', "Not at all. The words are the same."], correct: 2, why: '"Is that a problem?" cần câu trấn an và **điểm chung**.' },
          { q: 'Câu số 4', options: ['Look at the last line. It says "done".', 'It is a lot of text, as you can see.', 'Press Enter again.'], correct: 0, why: 'Chỉ đúng **một dòng** cần nhìn, bỏ qua phần còn lại.' },
          { q: 'Câu số 5', options: ['The keys are in my bag, next to the door.', 'Yes, I pressed it.', "The Tab key, on the left, above Caps Lock."], correct: 2, why: 'key = phím. Nói **tên phím và chỗ của nó**.' },
        ],
      },
      { t: 'h', text: '2. Làm mẫu 90 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung làm mẫu',
        steps: [
          { label: 'Đang có gì', sub: "This is my screen. I've already …" },
          { label: 'Sắp làm', sub: "I'm going to … Watch what happens when I …" },
          { label: 'Kết quả', sub: 'Notice that … It says … That means …' },
          { label: 'Cho làm theo', sub: "Pause here and try it yourself. Don't worry if …" },
          { label: 'Tóm lại', sub: 'So what just happened? We …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Trinh làm nốt bước cuối',
        lines: [
          { who: 'Trinh', role: 'a', text: "Welcome back. My screen says new file, so it's ready. I'm still in the same window, at the bottom of the screen.", vi: 'Mừng bạn quay lại. Màn hình của mình ghi new file, vậy là sẵn sàng. Mình vẫn ở cửa sổ lúc nãy, cuối màn hình.' },
          { who: 'Trinh', role: 'a', text: "I'm going to type git commit, then dash m, and then a short note in quotes. My note is: first version.", vi: 'Mình sẽ gõ git commit, rồi gạch ngang m, rồi một ghi chú ngắn trong ngoặc kép. Ghi chú của mình là: phiên bản đầu tiên.' },
          { who: 'Trinh', role: 'a', text: 'Watch what happens when I press Enter. A few lines appear. You can ignore most of them.', vi: 'Xem chuyện gì xảy ra khi mình nhấn Enter. Hiện ra vài dòng. Bạn bỏ qua phần lớn cũng được.' },
          { who: 'Trinh', role: 'a', text: 'Look for this part: one file changed. That means it worked. Pause here and try it yourself.', vi: 'Tìm chỗ này: một tệp đã đổi. Thế nghĩa là được rồi. Dừng ở đây và tự làm thử nhé.' },
          { who: 'Trinh', role: 'a', text: "So what just happened? We told Git which file to save, and we gave that version a name. Don't worry if yours looks different. The steps are the same.", vi: 'Vậy vừa có chuyện gì? Mình bảo Git lưu tệp nào, và đặt tên cho phiên bản đó. Của bạn trông khác thì đừng lo. Các bước vẫn thế.' },
        ],
      },
      {
        t: 'note',
        title: 'Nếu bạn làm theo thật',
        items: [
          'Máy mới cài Git có thể đòi khai **tên và email** trước khi commit. Gõ hai lệnh này một lần, thay bằng tên và email của bạn:',
          '**git config --global user.name "Your Name"**',
          '**git config --global user.email "you@example.com"**',
          'Tên và email này được ghi vào từng phiên bản. Dự án công khai thì ai cũng xem được, nên chọn email bạn chịu để lộ.',
        ],
      },
      {
        t: 'speak',
        id: 'vld8-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Record your screen for 90 seconds and show one small task. Speak before you click.',
          'Tell someone how to change the brightness on their phone. They cannot see your phone.',
          'A student says: Mine looks different. What do you ask, and what do you say?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: đọc lệnh thành tiếng' },
      {
        t: 'examples',
        items: [
          { en: 'git commit, dash m, open quotes, first version, close quotes.', vi: 'git commit, gạch ngang m, mở ngoặc kép, first version, đóng ngoặc kép.' },
          { en: 'example dot com, slash, about, dash, us.', vi: 'example.com/about-us' },
          { en: "It's all lowercase, with no spaces.", vi: 'Viết thường hết, không có dấu cách.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'vld8-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 2 (Ngày 5–8)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên thì học tiếp.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần quay không có điểm ở đây. Bạn tự kiểm: đã có **lời mở, một khái niệm, một đoạn làm mẫu** về cùng một đề tài chưa?',
        ],
      },
      {
        t: 'mcq',
        id: 'vld8-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 5) Nói mục đích của việc viết chữ to:', options: ['I write big so that everyone can read it.', 'I write big so that everyone to read it.', 'I write big for that everyone can read it.'], correct: 0, why: '**so that** + câu có can' },
          { q: '(Ngày 5) Bạn lạc sang chuyện khác, muốn về bài:', options: ['Anyway, back from our example.', 'Anyway, back to our example.', 'Anyway, our example is backing.'], correct: 1, why: 'back **to**' },
          { q: '(Ngày 6) Báo nội dung:', options: ["We'll learn how does a server work.", "We'll learn how a server work.", "We'll learn how a server works."], correct: 2, why: 'how **a server works**' },
          { q: '(Ngày 6) Người học sợ mình không biết gì:', options: ["You don't need any experience.", 'You need no any experience.', "You don't need some experiences."], correct: 0, why: "**don't need any** experience" },
          { q: '(Ngày 7) Giải thích máy in:', options: ["It's a machine that puts words on paper.", "It's a machine that put words on paper.", "It's a machine what puts words on paper."], correct: 0, why: 'a machine **that puts**' },
          { q: '(Ngày 7) Nói công dụng:', options: ['It lets you to talk without typing.', 'It lets you talk without typing.', 'It lets you talk without to type.'], correct: 1, why: 'lets you **talk** · without **typing**' },
          { q: '(Ngày 7) Người mới hỏi "What is it like?":', options: ['Yes, I like it.', 'It likes your computer very much.', "Think of it as a big library."], correct: 2, why: 'Hỏi nó **giống cái gì**.' },
          { q: '(Ngày 8) Nút nằm trên cùng:', options: ["It's in the top of the page.", "It's at the top of the page.", "It's on top to the page."], correct: 1, why: '**at the top** of' },
          { q: '(Ngày 8) Gọi người xem nhìn trước khi bấm:', options: ['Watch what happens when I click.', 'Watch what is happen when I click.', 'Watch what happens when I will click.'], correct: 0, why: 'Sau when dùng hiện tại, không dùng will.' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld8-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: '(Ngày 5) Oh, I almost ___. The files are below the video.', hint: 'forget', answers: ['forgot'], why: 'almost **forgot**' },
          { q: "(Ngày 5) It's in English. In other ___, my mom can't read it.", hint: 'nói cách khác', answers: ['words'], why: 'in other **words**' },
          { q: '(Ngày 6) Before ___, make sure your phone is off. (start)', hint: 'before + …', answers: ['starting', 'you start', 'we start'], why: 'before **starting** hoặc before **you start**' },
          { q: "(Ngày 6) We're going to ___ three things today.", hint: 'đi qua, nói tới', answers: ['cover', 'talk about', 'learn', 'look at', 'discuss', 'go over', 'go through'], why: '**cover** three things' },
          { q: "(Ngày 7) What's the ___ between a tab and a window?", hint: 'điểm khác', answers: ['difference'], why: 'the **difference** between' },
          { q: '(Ngày 7) Think of it ___ a map of the city.', hint: 'như là', answers: ['as', 'like'], why: 'think of it **as**' },
          { q: '(Ngày 8) As you can ___, the box is empty.', hint: 'như bạn thấy', answers: ['see', 'tell'], why: 'As you can **see**' },
          { q: '(Ngày 8) Yellow ___ you should be careful.', hint: 'nghĩa là', answers: ['means', 'means that'], why: 'Yellow **means**' },
          { q: "(Ngày 8) Notice that the light has ___ red.", hint: 'chuyển sang', answers: ['turned', 'gone', 'become', 'changed to'], why: '**turned** red' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld8-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 5) Vấn đề là mình không thích giọng mình.', hint: 'the thing', answers: ["The thing is, I don't like my voice.", "The thing is that I don't like my voice.", "The thing is, I don't like my own voice.", "The problem is, I don't like my voice.", "The problem is that I don't like my voice."] },
          { q: '(Ngày 5) Chỗ này rất quan trọng.', hint: 'part', answers: ['This part is really important.', 'This part is very important.', 'This is really important.', 'This is very important.', 'This part is so important.'] },
          { q: '(Ngày 6) Bắt đầu từ những thứ cơ bản nhé.', hint: 'basics', answers: ["Let's start with the basics.", "Let's begin with the basics.", "Let's start from the basics.", "We'll start with the basics."] },
          { q: '(Ngày 6) Mình đi từng bước một.', hint: 'step', answers: ["We'll go one step at a time.", "We'll take it one step at a time.", "Let's go one step at a time.", "Let's take it one step at a time.", "I'll go one step at a time.", "We're going to go one step at a time."] },
          { q: '(Ngày 7) Nó cho bạn vẽ mà không cần giấy.', hint: 'let, without', answers: ['It lets you draw without paper.', 'It allows you to draw without paper.', 'It lets you draw without any paper.', 'It lets you draw without using paper.', 'It lets you draw without needing paper.'] },
          { q: '(Ngày 8) Mình làm lại một lần nữa.', hint: 'one more time', answers: ["I'll do it one more time.", "Let me do it one more time.", "I'll do that one more time.", "I'll do it once more.", "I'm going to do it one more time.", "I'll do it again."] },
          { q: '(Ngày 8) Của bạn trông khác thì đừng lo.', hint: 'yours', answers: ["Don't worry if yours looks different.", "If yours looks different, don't worry.", "Don't worry if yours is different.", "If yours is different, don't worry."] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld8-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 5', spell: 'Let me put it simply: small steps, every day.', answer: 'Let me put it simply: small steps, every day.', alt: ['Let me put it simply. Small steps, every day.', 'Let me put it simply small steps every day.'] },
          { label: 'Ngày 6', spell: 'If you can save a file, you can do this.', answer: 'If you can save a file, you can do this.' },
          { label: 'Ngày 7', spell: 'Add a note. That way, you can find it later.', answer: 'Add a note. That way, you can find it later.' },
          { label: 'Ngày 8', spell: "It's at the top, next to the clock.", answer: "It's at the top, next to the clock.", alt: ['It is at the top, next to the clock.'] },
          { label: 'Ngày 8', spell: 'Pause here and try it yourself.', answer: 'Pause here and try it yourself.' },
        ],
      },
      {
        t: 'note',
        title: 'Xong chặng 2',
        items: [
          'Ghép ba đoạn quay của Ngày 6, 7, 8 lại: bạn đã có thân của một bài dạy thật.',
          '**Ngày 9** sang chặng 3: **lớp học**. Bắt đầu bằng thứ ai dạy máy tính cũng gặp: đọc lỗi trên màn hình và sửa nó.',
        ],
      },
    ],
  },
];
