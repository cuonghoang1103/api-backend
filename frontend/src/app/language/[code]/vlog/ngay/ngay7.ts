/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 7: giảng một khái niệm. Định nghĩa một câu, một phép ví von, một ví dụ, một câu so sánh.
 * Giao tiếp có It's a bit like, It's a kind of để tả vật quên tên; ngày này dùng a tool that…, Think of it as…, It lets you… để dạy.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld7-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_7: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld7-nghe',
    kind: 'listening',
    title: 'Nghe: Git giống cái gì?',
    goal: 'Nghe một người giảng một từ khó hai lần và nhận ra vì sao lần sau dễ hiểu hơn.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: mở bài dạy của bạn trong **30 giây**: mấy phần, cần gì, không cần gì.',
          'Hôm nay bạn giảng **một khái niệm trong 60 giây** cho người chưa biết gì.',
          'Công thức: **định nghĩa một câu → ví von một thứ quen → ví dụ thật → vì sao đáng dùng**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['light-bulb', 'video-game', 'floppy-disk', 'thinking-face'],
        caption: '**Trinh** thử giảng "commit" cho **Oscar**, đầu bếp mới học làm web. Lần đầu anh chẳng hiểu gì.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm **hai thứ** Trinh đem ra ví. **Lượt 2**: **1×**, tìm chỗ Oscar bắt đầu hiểu. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld7-nghe-canh',
        title: 'What is a commit?',
        note: 'Oscar tự ví commit với cái gì?',
        lines: [
          { who: 'Oscar', voice: 'uk-nam', text: 'So what exactly is a commit?', vi: 'Vậy chính xác thì commit là gì?' },
          { who: 'Trinh', voice: 'us-nu', text: "It's a snapshot of the files in your repository.", vi: 'Nó là một bản chụp các tệp trong kho của bạn.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'I understood "files". That was all.', vi: 'Mình hiểu chữ "tệp". Hết.' },
          { who: 'Trinh', voice: 'us-nu', text: 'Fair enough. Do you play video games?', vi: 'Cũng phải. Bạn có chơi điện tử không?' },
          { who: 'Oscar', voice: 'uk-nam', text: 'A little.', vi: 'Chút chút.' },
          { who: 'Trinh', voice: 'us-nu', text: "Then think of it as a save point. Before a hard level, you save the game. If you lose, you don't start from zero. You go back to the save point.", vi: 'Vậy cứ coi nó như điểm lưu. Trước màn khó, bạn lưu lại. Nếu thua, bạn không phải chơi lại từ đầu. Bạn quay về điểm lưu.' },
          { who: 'Oscar', voice: 'uk-nam', text: "Ah! So a commit lets me go back if I break something.", vi: 'À! Vậy commit cho mình quay lại nếu mình làm hỏng gì đó.' },
          { who: 'Trinh', voice: 'us-nu', text: "Exactly. And you add a short note each time, like \"new menu page\". That way, you know what changed.", vi: 'Chính xác. Và mỗi lần bạn thêm một ghi chú ngắn, như "trang thực đơn mới". Nhờ vậy bạn biết đã đổi cái gì.' },
          { who: 'Oscar', voice: 'uk-nam', text: "It's like the labels in my fridge! Tomato soup, Monday. Without a label, nobody knows what's inside.", vi: 'Giống nhãn dán trong tủ lạnh của mình! Súp cà chua, thứ Hai. Không có nhãn thì chẳng ai biết bên trong là gì.' },
          { who: 'Trinh', voice: 'us-nu', text: "That's better than my example. Can I use it?", vi: 'Hay hơn ví dụ của mình. Mình dùng được không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld7-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao lần giảng đầu không hiệu quả?', options: ['Trinh nói quá nhỏ', 'Oscar không chú ý nghe', 'Có quá nhiều từ lạ', 'Câu trả lời sai'], correct: 2, why: '"I understood \'files\'. **That was all**." snapshot và repository đều lạ với anh.' },
          { q: 'Trinh ví commit với gì?', options: ['Điểm lưu trong trò chơi', 'Một tấm ảnh gia đình', 'Một cuốn sổ ghi món ăn', 'Một cái tủ lạnh'], correct: 0, why: '"Think of it as **a save point**."' },
          { q: 'Commit giúp Oscar làm gì?', options: ['Chơi điện tử giỏi hơn', 'Viết trang nhanh hơn', 'Gửi tệp cho khách hàng', 'Quay lại khi làm hỏng'], correct: 3, why: '"It **lets me go back** if I break something."' },
          { q: 'Vì sao nên thêm ghi chú mỗi lần?', options: ['Để tệp nhẹ hơn', 'Để biết đã đổi cái gì', 'Vì khách hàng yêu cầu', 'Để người khác không xem được'], correct: 1, why: '"**That way**, you know what changed."' },
          { q: 'Ví dụ của Oscar lấy từ đâu?', options: ['Trò chơi anh hay chơi', 'Sách dạy lập trình', 'Tủ lạnh ở chỗ làm bếp', 'Video trước của Trinh'], correct: 2, why: '"It\'s like **the labels in my fridge**!" Người học tự ví được là đã hiểu.' },
        ],
      },
      { t: 'h', text: '2. Bốn tầng giảng một khái niệm' },
      {
        t: 'table',
        head: ['Tầng', 'Mẫu', 'Với chữ "commit"'],
        rows: [
          ['Định nghĩa', "It's a … that …", "It's a saved version that you can go back to."],
          ['Ví von', 'Think of it as …', 'Think of it as a save point in a game.'],
          ['Ví dụ thật', 'Say you …', 'Say you delete a page by mistake. You just go back.'],
          ['Vì sao đáng', 'It lets you … without + V-ing', 'It lets you try new things without losing the old ones.'],
        ],
        caption: 'Phép ví von nào cũng chỉ đúng một phần. Ví xong nên nói thêm chỗ khác nhau nếu nó dễ gây hiểu lầm: "But unlike a game, you can go back to any point."',
      },
      {
        t: 'dictation',
        id: 'vld7-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Ví von', spell: 'Think of it as a save point.', answer: 'Think of it as a save point.' },
          { label: 'Công dụng', spell: 'It lets me go back if I break something.', answer: 'It lets me go back if I break something.' },
          { label: 'Nhờ vậy', spell: 'That way, you know what changed.', answer: 'That way, you know what changed.' },
          { label: 'Từ đầu', spell: "You don't start from zero.", answer: "You don't start from zero.", alt: ['You do not start from zero.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld7-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: định nghĩa, ví von, công dụng',
    goal: 'Nói trôi 12 cụm câu giảng khái niệm, dùng đúng that, let và without.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Chọn **một từ khó** trong đề tài của bạn. Mười hai cụm dưới đây đều áp vào từ đó.', 'Thử luật ba giây: người nghe chưa hình dung ra gì sau câu định nghĩa thì ví von ngay.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "It's a tool that …", pos: 'mẫu', ipa: '/ɪts ə ˈtuːl ðət/', vi: 'Nó là một công cụ (dùng để)…', ex: "It's a tool that saves every version of your work.", exVi: 'Nó là một công cụ lưu mọi phiên bản của bài bạn làm.', more: 'tool số ít nên động từ sau that có -s: a tool that **saves**.' },
          { w: 'Think of it as …', pos: 'mẫu', ipa: '/ˈθɪŋk əv ɪt əz/', vi: 'Cứ coi nó như…', ex: 'Think of it as a diary for your code.', exVi: 'Cứ coi nó như nhật ký cho mã của bạn.', more: 'think of A **as** B, không phải like.' },
          { w: 'a save point in a game', pos: 'cụm', ipa: '/ə ˈseɪv ˌpɔɪnt ɪn ə ˈɡeɪm/', vi: 'điểm lưu trong trò chơi', ex: "It works like a save point in a game.", exVi: 'Nó hoạt động như điểm lưu trong trò chơi.' },
          { w: 'It lets you …', pos: 'mẫu', ipa: '/ɪt ˈlets jə/', vi: 'Nó cho bạn… được', ex: 'It lets you work with ten people on one file.', exVi: 'Nó cho bạn làm việc với mười người trên một tệp.', more: 'let + người + **nguyên mẫu, không to**.' },
          { w: "That's why it's called …", pos: 'mẫu', ipa: '/ˌðæts ˈwaɪ ɪts ˌkɔːld/', vi: 'Vì thế nó mới có tên là…', ex: "It grows like a tree. That's why it's called a branch.", exVi: 'Nó mọc ra như cây. Vì thế nó mới có tên là nhánh.' },
          { w: 'Say you …', pos: 'mẫu', ipa: '/ˈseɪ jə/', vi: 'Ví dụ như bạn…', ex: 'Say you want to change the color of a button.', exVi: 'Ví dụ như bạn muốn đổi màu một cái nút.', more: 'Kiểu nói miệng của "Imagine you…". Sau đó là câu thường ở hiện tại.' },
          { w: 'That way, …', pos: 'mẫu', ipa: '/ˈðæt ˌweɪ/', vi: 'Nhờ vậy,…', ex: 'Add a note. That way, you can find it later.', exVi: 'Thêm ghi chú. Nhờ vậy sau này bạn tìm được.' },
          { w: 'without losing anything', pos: 'cụm', ipa: '/wɪˌðaʊt ˈluːzɪŋ ˌeniθɪŋ/', vi: 'mà không mất gì', ex: 'You can try new ideas without losing anything.', exVi: 'Bạn thử ý mới được mà không mất gì.', more: 'without + **V-ing**. lose /luːz/ khác loose /luːs/ (lỏng).' },
          { w: 'The difference between A and B is …', pos: 'mẫu', ipa: '/ðə ˈdɪfrəns bɪˌtwiːn ˌeɪ ən ˈbiː ɪz/', vi: 'Điểm khác giữa A và B là…', ex: 'The difference between save and commit is the note.', exVi: 'Điểm khác giữa save và commit là ghi chú.' },
          { w: "What's the point?", pos: 'câu', ipa: '/ˌwʌts ðə ˈpɔɪnt/', vi: 'Thế thì để làm gì?', ex: "You may ask, what's the point? Time. It saves time.", exVi: 'Bạn có thể hỏi, thế thì để làm gì? Thời gian. Nó tiết kiệm thời gian.', more: 'Tự hỏi mình khi giảng thì hay. Hỏi người khác thì nghe hơi gắt.' },
          { w: 'It keeps track of …', pos: 'mẫu', ipa: '/ɪt ˌkiːps ˈtræk əv/', vi: 'Nó theo dõi, ghi lại…', ex: 'It keeps track of every change you make.', exVi: 'Nó ghi lại mọi thay đổi bạn làm.' },
          { w: 'instead of starting again', pos: 'cụm', ipa: '/ɪnˌsted əv ˌstɑːrtɪŋ əˈɡen/', vi: 'thay vì làm lại từ đầu', ex: 'You go back one step instead of starting again.', exVi: 'Bạn lùi một bước thay vì làm lại từ đầu.', more: 'instead of + **V-ing** hoặc danh từ.' },
        ],
      },
      { t: 'h', text: '2. Nói bằng thứ người nghe đã biết' },
      {
        t: 'table',
        head: ['Từ khó', 'Ví với', 'Câu giảng'],
        rows: [
          ['cache', 'đồ ăn vặt để sẵn trên bàn', 'Think of it as snacks on your desk. You don\'t walk to the kitchen every time.'],
          ['password manager', 'hộp chìa khoá có ổ khoá', "It's one strong key that opens a box with all your other keys."],
          ['API', 'người phục vụ trong quán', 'You tell the waiter what you want, and the kitchen makes it.'],
          ['branch', 'bản nháp', "Think of it as a draft. You can change anything, and the real page stays the same."],
        ],
        caption: 'Chọn vật **người nghe** quen, không phải vật bạn quen. Giảng cho đầu bếp thì ví với bếp.',
      },
      {
        t: 'phatam',
        id: 'vld7-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: các từ nối nhẹ **of it as, that, lets you**, và /z/ trong **lose, saves**.',
        items: [
          { text: 'Think of it as a diary.', ipa: 'θɪŋk əv ɪt əz ə daɪəri', vi: 'of‿it‿as‿a nối thành một chuỗi nhẹ' },
          { text: "It's a tool that saves time.", ipa: 'ɪts ə tuːl ðət seɪvz taɪm', vi: 'saves có /vz/; that đọc nhẹ' },
          { text: 'It lets you go back.', ipa: 'ɪt lets jə ɡoʊ bæk', vi: 'lets có /ts/; back nhấn' },
          { text: 'You never lose your work.', ipa: 'ju nevər luːz jər wɝːk', vi: 'lose có /z/, đừng đọc thành loose' },
          { text: "That's why it's called a branch.", ipa: 'ðæts waɪ ɪts kɔːld ə bræntʃ', vi: 'called‿a nối liền; branch có /ntʃ/' },
          { text: 'It keeps track of changes.', ipa: 'ɪt kiːps træk əv tʃeɪndʒɪz', vi: 'changes: hai âm tiết, /dʒɪz/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "It's a + loại + that + động từ (có -s).",
            vi: 'Nói nó thuộc loại gì, rồi nó làm gì.',
            examples: [
              { en: "A browser is a program that opens web pages.", vi: 'Trình duyệt là chương trình mở trang web.' },
              { en: 'A deadline is a date that you should not miss.', vi: 'Hạn chót là ngày bạn không nên để lỡ.' },
              { en: "It's an app that reads text out loud.", vi: 'Nó là ứng dụng đọc chữ thành tiếng.' },
            ],
          },
          {
            formula: 'It lets you + V + without + V-ing.',
            vi: 'Được cái gì mà khỏi phải chịu cái gì.',
            examples: [
              { en: 'It lets you pay without opening your wallet.', vi: 'Nó cho bạn trả tiền mà khỏi mở ví.' },
              { en: 'It lets you share a file without sending it.', vi: 'Nó cho bạn chia sẻ tệp mà khỏi gửi đi.' },
              { en: 'It lets me teach without leaving home.', vi: 'Nó cho mình dạy mà khỏi ra khỏi nhà.' },
            ],
          },
          {
            formula: 'The difference between A and B is …',
            vi: 'Hai thứ dễ lẫn: nói đúng một điểm khác.',
            examples: [
              { en: 'The difference between a tab and a window is simple.', vi: 'Điểm khác giữa thẻ và cửa sổ rất đơn giản.' },
              { en: 'The difference between Git and GitHub is this: one is the tool, the other is a website.', vi: 'Điểm khác giữa Git và GitHub là: một cái là công cụ, cái kia là trang web.' },
              { en: 'What is the difference between copy and cut?', vi: 'Sao chép và cắt khác nhau thế nào?' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld7-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "a tool that + V-s · think of it as · let + người + V · without + V-ing",
        items: [
          { q: 'Nó là một ứng dụng dịch ảnh.', hint: 'app, translate photos', answers: ["It's an app that translates photos.", "It's an app that translates pictures.", "It's an app that translates images.", "It's an application that translates photos.", "It's an app which translates photos."], why: 'an app **that translates**: có -s' },
          { q: 'Cứ coi nó như một cuốn sổ.', hint: 'think of', answers: ['Think of it as a notebook.', 'Just think of it as a notebook.', 'Think of it like a notebook.', 'You can think of it as a notebook.', 'Think of it as a diary.'], why: 'think of it **as**. Nói miệng cũng nghe thấy like.' },
          { q: 'Nó cho bạn làm việc mà không cần mạng.', hint: 'let, without the internet', answers: ['It lets you work without the internet.', 'It lets you work without internet.', 'It allows you to work without the internet.', 'It lets you work without an internet connection.', 'It lets you work offline.', 'It allows you to work offline.', 'It allows you to work without internet.'], why: 'let you **work**; allow you **to work**' },
          { q: 'Bạn thử được mà không mất gì.', hint: 'without', answers: ['You can try without losing anything.', 'You can try it without losing anything.', 'You can try things without losing anything.'], why: 'without **losing**' },
          { q: 'Thêm một ghi chú. Nhờ vậy bạn nhớ được.', hint: 'that way', answers: ["Add a note. That way, you'll remember.", 'Add a note. That way, you can remember.', "Add a note. That way, you'll remember it.", 'Add a note. That way, you can remember it.', 'Add a note. That way, you remember.', "Add a note, that way you'll remember.", 'Add a note. That way, you remember it.'], why: '**That way,** + kết quả' },
          { q: 'Điểm khác giữa hai thứ này là giá tiền.', hint: 'difference, price', answers: ['The difference between the two is the price.', 'The difference between these two is the price.', 'The difference between these two things is the price.', 'The difference between these is the price.', 'The difference between the two is price.', 'The difference between them is the price.', 'The difference between these two is price.'], why: 'difference **between**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~It\'s a tool that save your work.~~ → **It\'s a tool that saves your work.**',
          '~~It lets you to go back.~~ → **It lets you go back.** Nhưng: allows you **to** go back.',
          '~~without lose anything~~ → **without losing anything**',
          '~~The different between A and B…~~ → **The difference between A and B…**',
          'Giảng một từ khó bằng hai từ khó hơn. Trước khi nói, tự hỏi: người nghe đã biết từng từ trong câu này chưa?',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld7-tu-noi',
    kind: 'speaking',
    title: 'Giảng nhanh theo câu hỏi & một khái niệm trong 60 giây',
    goal: 'Đáp ngay 5 câu "là gì, để làm gì", rồi quay đoạn giảng 60 giây đủ bốn tầng.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **một khái niệm, 60 giây**. Đây là phần giữa của bài dạy mini Ngày 12.', 'Quay xong, cho một người ngoài nghề xem rồi hỏi: "Nó là gì?". Họ nói lại được là bạn giảng đạt.'] },
      { t: 'h', text: '1. Năm câu hỏi của người mới' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp trong **một hai câu**, không dùng từ khó.' },
      {
        t: 'listen',
        id: 'vld7-hoi-bat-ngo',
        title: 'Five simple questions',
        note: 'Câu đơn giản lại hay khó đáp nhất. Cứ dùng mẫu a … that ….',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'What is a browser?', vi: 'Trình duyệt là gì?' },
          { who: '2', voice: 'uk-nu', text: "Why can't I just save the file normally?", vi: 'Sao tôi không lưu tệp như bình thường?' },
          { who: '3', voice: 'us-nam', text: 'Is Git the same as GitHub?', vi: 'Git với GitHub là một à?' },
          { who: '4', voice: 'us-nu', text: "I don't get it. What is it like?", vi: 'Tôi chưa hiểu. Nó giống cái gì?' },
          { who: '5', voice: 'uk-nam', text: "OK, but what's the point of adding a note?", vi: 'Được, nhưng thêm ghi chú để làm gì?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld7-dap-nao',
        title: 'Lời đáp nào dễ hiểu nhất với người mới? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["It's a program that opens web pages.", 'It renders HTML from remote servers.', "It's a browser, like Chrome."], correct: 0, why: 'Loại gì + làm gì, toàn từ quen.' },
          { q: 'Câu số 2', options: ['You must never save your files the normal way.', 'You can, but then you only keep the last version.', 'Because Git is better.'], correct: 1, why: 'Thừa nhận cách cũ dùng được, rồi nói **nó thiếu gì**.' },
          { q: 'Câu số 3', options: ['Yes, they are the same thing, more or less.', 'I use both every day.', "No. One is a tool, the other is a website."], correct: 2, why: '**One is …, the other is …**: gọn cho hai thứ dễ lẫn.' },
          { q: 'Câu số 4', options: ['Think of it as a save point in a game.', 'I like it very much, and you will like it too.', 'It is what I said.'], correct: 0, why: '"What is it like?" hỏi **giống cái gì**, không hỏi thích hay không.' },
          { q: 'Câu số 5', options: ['The point is on the left of the screen.', "That way, you know what changed.", 'You add it at the end.'], correct: 1, why: "**What's the point of …?** = để làm gì. Đáp bằng lợi ích." },
        ],
      },
      { t: 'h', text: '2. Một khái niệm, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn tầng, thêm một câu chốt',
        steps: [
          { label: 'Định nghĩa', sub: "A … is a … that …" },
          { label: 'Ví von', sub: 'Think of it as …' },
          { label: 'Ví dụ', sub: 'Say you …' },
          { label: 'Để làm gì', sub: 'It lets you … without …' },
          { label: 'Chốt', sub: "That's why it's called … / That way, …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Trinh giảng "branch" trong một phút',
        lines: [
          { who: 'Trinh', role: 'a', text: "So, what is a branch? It's a copy of your project that you can change safely.", vi: 'Vậy branch là gì? Nó là một bản sao của dự án mà bạn sửa thoải mái.' },
          { who: 'Trinh', role: 'a', text: "Think of it as a draft. When you write an important email, you don't type it straight into the box and press send. You write a draft first.", vi: 'Cứ coi nó như bản nháp. Khi viết một email quan trọng, bạn đâu gõ thẳng vào ô rồi bấm gửi. Bạn viết nháp trước.' },
          { who: 'Trinh', role: 'a', text: 'Say you want to try a dark menu on your website. You make a branch, and you play with it there. Your visitors still see the old menu.', vi: 'Ví dụ như bạn muốn thử thực đơn màu tối trên trang. Bạn tạo một nhánh và nghịch ở đó. Khách vẫn thấy thực đơn cũ.' },
          { who: 'Trinh', role: 'a', text: 'If you like it, you add it to the real site. If you hate it, you delete the branch. It lets you try things without breaking anything.', vi: 'Thích thì bạn đưa vào trang thật. Ghét thì xoá nhánh đi. Nó cho bạn thử mà không làm hỏng gì.' },
          { who: 'Trinh', role: 'a', text: "Your project grows in two directions, like a tree. That's why it's called a branch.", vi: 'Dự án của bạn mọc theo hai hướng, như một cái cây. Vì thế nó mới có tên là nhánh.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld7-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Explain one difficult word from your topic in 60 seconds. Use a definition, a comparison and an example.',
          'What is the internet? Explain it to a ten-year-old child.',
          'Choose two things people often mix up. What is the difference between them?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ trợ lý AI tìm phép ví von' },
      {
        t: 'examples',
        items: [
          { en: 'Explain a server to someone who works in a kitchen.', vi: 'Giảng máy chủ cho một người làm bếp.' },
          { en: 'Give me three everyday comparisons for a password.', vi: 'Cho mình ba phép ví von đời thường cho mật khẩu.' },
          { en: 'Where does this comparison stop working?', vi: 'Phép ví von này sai ở chỗ nào?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld7-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 7',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 4 tới Ngày 6.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld7-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Tả một ứng dụng nhắc uống nước:', options: ["It's an app that remind you to drink.", "It's an app that reminds you to drink.", "It's an app who is reminding you to drink."], correct: 1, why: 'an app **that reminds**: vật dùng that, động từ có -s' },
          { q: 'Công cụ này cho bạn vẽ trên ảnh:', options: ['It lets you draw on photos.', 'It lets you to draw on photos.', 'It lets you drawing on photos.'], correct: 0, why: 'let + người + **nguyên mẫu**' },
          { q: 'Lùi một bước, khỏi xoá hết:', options: ['Go back instead of delete it all.', 'Go back and instead of delete it all.', 'Go back instead of deleting it all.'], correct: 2, why: 'instead of + **V-ing**' },
          { q: 'Hỏi điểm khác giữa hai gói:', options: ["What's the different between the two plans?", "What's the difference between the two plans?", "What's the difference of between the two plans?"], correct: 1, why: 'the **difference between**' },
          { q: '(Ôn Ngày 6) Báo phần hai của bài:', options: ["Second, we'll see why does it break.", "Second, we'll see why is it break.", "Second, we'll see why it breaks."], correct: 2, why: 'why **it breaks**' },
          { q: '(Ôn Ngày 4) Có người đang gõ cửa:', options: ["There's someone knocking on the door.", "There's someone knock on the door.", 'There has someone who knocking on the door.'], correct: 0, why: "There's someone **knocking**" },
        ],
      },
      {
        t: 'quiz',
        id: 'vld7-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Think of it ___ a big box of photos.', hint: 'như là', answers: ['as', 'like'], why: 'think of it **as**. Nói miệng cũng nghe thấy like.' },
          { q: 'You can test the page ___ breaking the site.', hint: 'mà không', answers: ['without'], why: '**without** + V-ing' },
          { q: 'The app keeps ___ of how much you spend.', hint: 'theo dõi', answers: ['track'], why: 'keep **track** of' },
          { q: "It has eight legs. That's ___ it's called an octopus.", hint: 'vì thế', answers: ['why'], why: "That's **why**" },
          { q: '(Ôn Ngày 5) The ___ is, nobody reads long emails.', hint: 'vấn đề', answers: ['thing', 'problem', 'truth'], why: 'The **thing** is, …' },
          { q: '(Ôn Ngày 6) Feel ___ to ask questions.', hint: 'tự nhiên', answers: ['free'], why: 'Feel **free** to' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld7-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Thế thì để làm gì?', hint: 'point', answers: ["What's the point?", "So what's the point?", "What's the point of it?", "What's the point of that?"] },
          { q: 'Nó ghi lại mọi thay đổi.', hint: 'keep track', answers: ['It keeps track of every change.', 'It keeps track of all changes.', 'It keeps track of all the changes.', 'It keeps track of everything that changes.'] },
          { q: 'Ví dụ như bạn muốn đổi ảnh.', hint: 'say', answers: ['Say you want to change the photo.', 'Say you want to change a photo.', 'Say you want to change the picture.', 'Say you want to change your photo.', "Let's say you want to change the photo.", 'Say you want to change a picture.', "Let's say you want to change a photo.", 'Say you want to change the image.', "Let's say you want to change your photo."] },
          { q: 'Git là một công cụ lưu các phiên bản của tệp.', hint: 'tool, versions', answers: ['Git is a tool that saves versions of your files.', 'Git is a tool that saves versions of files.', 'Git is a tool that saves the versions of a file.', 'Git is a tool that saves versions of a file.', 'Git is a tool that saves the versions of your files.', 'Git is a tool that saves different versions of your files.', 'Git is a tool that saves file versions.', 'Git is a tool that keeps versions of your files.', 'Git is a tool that saves versions of your file.'] },
          { q: '(Ôn Ngày 6) Trước khi bắt đầu, mở máy tính ra.', hint: 'before, laptop', answers: ['Before we start, open your laptop.', 'Before starting, open your laptop.', 'Before you start, open your laptop.', 'Open your laptop before we start.', 'Open your laptop before you start.', 'Before we begin, open your laptop.', 'Before we start, open your computer.', 'Before starting, open your computer.', 'Before you start, open your computer.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld7-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Định nghĩa', spell: "It's an app that reads text out loud.", answer: "It's an app that reads text out loud.", alt: ['It is an app that reads text out loud.'] },
          { label: 'Công dụng', spell: 'It lets you share a file without sending it.', answer: 'It lets you share a file without sending it.' },
          { label: 'Thay vì', spell: 'You go back one step instead of starting again.', answer: 'You go back one step instead of starting again.' },
          { label: 'So sánh', spell: 'One is the tool, the other is a website.', answer: 'One is the tool, the other is a website.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 8: **làm mẫu trên màn hình** và kiểm tra chặng 2. Tối nay thử quay màn hình 10 giây để biết máy bạn quay thế nào.'] },
    ],
  },
];
