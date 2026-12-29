/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 16: giải thích một bước trên màn hình. Dẫn người khác làm bốn bước, kiểm xem họ theo kịp không.
 * Giao tiếp Ngày 17 dạy lời nói trong cuộc họp trực tuyến; ngày này là chỉ thao tác: bấm đâu, gõ gì, sẽ thấy gì.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd16-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_16: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd16-nghe',
    kind: 'listening',
    title: 'Nghe: nút màu xanh ở đâu?',
    goal: 'Nghe một người hướng dẫn qua điện thoại và làm theo được bốn bước trên màn hình.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nói lại bài giới thiệu của Ngày 15 trong **40 giây**, chỉ giữ một điểm tốt và một điểm chưa tốt.',
          'Hôm nay bạn dẫn người khác làm **bốn bước trên màn hình** mà không cần cầm chuột hộ họ.',
          'Mỗi bước có ba phần: **nhìn vào đâu → làm gì → sẽ thấy gì**. Thiếu phần thứ ba là người nghe không biết mình làm đúng chưa.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['laptop', 'mobile-phone', 'file-folder', 'computer-mouse'],
        caption: '**Vy** muốn chia sẻ một thư mục video cho **Nora** nhưng không biết bấm đâu. Cô gọi cho **Quân**. Quân không nhìn thấy màn hình của cô.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm các bước. **Lượt 2**: **1×**, dừng sau mỗi câu của Quân và **làm động tác giả** trên bàn. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd16-nghe-canh',
        title: 'What do you see now?',
        note: 'Vy bị kẹt ở bước nào? Vì sao?',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: 'Quân, I want to share a folder with Nora. How do I do it?', vi: 'Quân ơi, mình muốn chia sẻ một thư mục cho Nora. Làm thế nào nhỉ?' },
          { who: 'Quân', voice: 'us-nam', text: "It's easy. There are only four steps. First, open the folder.", vi: 'Dễ thôi. Chỉ có bốn bước. Đầu tiên, mở thư mục ra.' },
          { who: 'Vy', voice: 'us-nu', text: "OK, it's open.", vi: 'Rồi, mở rồi.' },
          { who: 'Quân', voice: 'us-nam', text: 'Now look at the top of the screen. Click on the blue button.', vi: 'Giờ nhìn lên phía trên màn hình. Bấm vào nút màu xanh.' },
          { who: 'Vy', voice: 'us-nu', text: "Hmm, I don't see a blue button.", vi: 'Hừm, mình không thấy nút xanh nào.' },
          { who: 'Quân', voice: 'us-nam', text: 'What do you see now?', vi: 'Giờ bạn đang thấy gì?' },
          { who: 'Vy', voice: 'us-nu', text: 'Just my photos. Oh, wait. I opened the wrong folder!', vi: 'Chỉ có ảnh của mình. Ơ khoan. Mình mở nhầm thư mục rồi!' },
          { who: 'Quân', voice: 'us-nam', text: 'No problem. Go back one step, and open the video folder.', vi: 'Không sao. Quay lại một bước, rồi mở thư mục video.' },
          { who: 'Vy', voice: 'us-nu', text: 'Got it. I can see the blue button now. Then what do I do?', vi: 'Được rồi. Giờ mình thấy nút xanh rồi. Sau đó làm gì?' },
          { who: 'Quân', voice: 'us-nam', text: "Click on it, and you'll see a small box. Type Nora's email there and press Enter.", vi: 'Bấm vào đó, bạn sẽ thấy một ô nhỏ. Gõ email của Nora vào đó rồi nhấn Enter.' },
          { who: 'Vy', voice: 'us-nu', text: 'It says "Shared". Is that all?', vi: 'Nó hiện "Shared". Xong rồi à?' },
          { who: 'Quân', voice: 'us-nam', text: "That's all. You're done!", vi: 'Xong rồi. Thế là được!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd16-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vy muốn làm gì?', options: ['Chia sẻ một thư mục', 'Xoá mấy tấm ảnh', 'Gửi thư cho Quân', 'Tải một ứng dụng'], correct: 0, why: '"I want to **share a folder** with Nora."' },
          { q: 'Nút màu xanh nằm ở đâu?', options: ['Góc dưới bên phải', 'Bên trái', 'Phía trên màn hình', 'Ở giữa'], correct: 2, why: '"Look at **the top of the screen**."' },
          { q: 'Vì sao lúc đầu Vy không thấy nút đó?', options: ['Vì màn hình quá tối', 'Vì mở nhầm thư mục', 'Vì mạng bị chậm', 'Vì nút đổi sang màu đỏ'], correct: 1, why: '"I opened **the wrong folder**!"' },
          { q: 'Khi Vy bị kẹt, Quân hỏi câu nào?', options: ['Why are you so slow?', 'Did you click it?', 'Are you sure?', 'What do you see now?'], correct: 3, why: 'Không nhìn được màn hình thì hỏi **họ đang thấy gì**. Hỏi thế không ai thấy bị trách.' },
          { q: 'Bước cuối cùng là gì?', options: ['Gõ email và nhấn Enter', 'Đóng hết các cửa sổ', 'Bấm nút xanh hai lần', 'Khởi động lại máy'], correct: 0, why: '"**Type** Nora\'s email there and **press Enter**."' },
        ],
      },
      { t: 'h', text: '2. Chỉ chỗ trên màn hình' },
      {
        t: 'table',
        head: ['Chỗ', 'Nói', 'Ví dụ'],
        rows: [
          ['Phía trên', 'at the top', "The menu is at the top."],
          ['Phía dưới', 'at the bottom', 'Your name is at the bottom.'],
          ['Bên trái, bên phải', 'on the left / on the right', 'Click on the folder on the left.'],
          ['Một góc', 'in the top left corner', "It's in the top left corner."],
          ['Ở giữa', 'in the middle', "There's a big play button in the middle."],
        ],
        caption: 'Tiếng Anh nói **trên/dưới trước, trái/phải sau**: top left, bottom right. Tiếng Việt cũng quen nói "góc trên bên trái", nên cứ dịch theo thứ tự đó.',
      },
      {
        t: 'dictation',
        id: 'bcd16-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Bấm', spell: 'Click on the blue button.', answer: 'Click on the blue button.' },
          { label: 'Không thấy', spell: "I don't see a blue button.", answer: "I don't see a blue button.", alt: ['I do not see a blue button.'] },
          { label: 'Quay lại', spell: 'Go back one step.', answer: 'Go back one step.' },
          { label: 'Sẽ thấy gì', spell: "You'll see a small box.", answer: "You'll see a small box.", alt: ['You will see a small box.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd16-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: nhìn đâu, làm gì, thấy gì',
    goal: 'Nói trôi 12 cụm câu chỉ thao tác, chỉ đúng chỗ trên màn hình và gỡ được khi người nghe bị kẹt.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mở điện thoại hoặc máy tính ra. Nói câu nào thì **chỉ tay** vào đúng chỗ đó.', 'Nói xong một bước thì **nghỉ hai giây**. Người nghe cần thời gian để bấm.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'Click on the blue button.', pos: 'câu', ipa: '/ˌklɪk ɑːn ðə ˌbluː ˈbʌtn/', vi: 'Bấm vào nút màu xanh.', ex: 'Click on the blue button to start.', exVi: 'Bấm vào nút màu xanh để bắt đầu.', more: 'Dùng chuột thì **click (on)**. Trên điện thoại thì **tap**.' },
          { w: "You'll see a small box.", pos: 'câu', ipa: '/jul ˌsiː ə ˌsmɔːl ˈbɑːks/', vi: 'Bạn sẽ thấy một ô nhỏ.', ex: "Click here, and you'll see a small box.", exVi: 'Bấm vào đây, bạn sẽ thấy một ô nhỏ.', more: 'Câu báo kết quả của mỗi bước. Nói đều thì người nghe yên tâm.' },
          { w: 'at the top of the screen', pos: 'cụm', ipa: '/ət ðə ˈtɑːp əv ðə ˌskriːn/', vi: 'ở phía trên màn hình', ex: 'Look at the top of the screen.', exVi: 'Nhìn lên phía trên màn hình.', more: 'Phía dưới: **at the bottom**.' },
          { w: 'in the bottom right corner', pos: 'cụm', ipa: '/ɪn ðə ˌbɑːtəm ˌraɪt ˈkɔːrnər/', vi: 'ở góc dưới bên phải', ex: 'The save button is in the bottom right corner.', exVi: 'Nút lưu nằm ở góc dưới bên phải.' },
          { w: 'Type your name here.', pos: 'câu', ipa: '/ˌtaɪp jər ˈneɪm ˌhɪr/', vi: 'Gõ tên của bạn vào đây.', ex: 'Type your name here, and then click Next.', exVi: 'Gõ tên của bạn vào đây, rồi bấm Next.', more: 'type = gõ phím. write = viết nói chung.' },
          { w: 'Press Enter.', pos: 'câu', ipa: '/ˌpres ˈentər/', vi: 'Nhấn Enter.', ex: 'Type the word and press Enter.', exVi: 'Gõ từ đó rồi nhấn Enter.', more: '**press** đi với phím và nút thật. Giữ phím: **hold down**.' },
          { w: 'Make sure …', pos: 'mẫu', ipa: '/ˌmeɪk ˈʃʊr/', vi: 'Nhớ kiểm để chắc là…', ex: "Make sure the mic is on.", exVi: 'Nhớ kiểm xem micro đã bật chưa.', more: 'Sau make sure là cả một câu: chủ ngữ + động từ.' },
          { w: 'What do you see now?', pos: 'câu', ipa: '/ˌwʌt də jə ˈsiː ˌnaʊ/', vi: 'Giờ bạn đang thấy gì?', ex: "Don't worry. What do you see now?", exVi: 'Đừng lo. Giờ bạn đang thấy gì?' },
          { w: 'Nothing happened.', pos: 'câu', ipa: '/ˌnʌθɪŋ ˈhæpənd/', vi: 'Chẳng thấy gì xảy ra.', ex: 'I clicked on it, but nothing happened.', exVi: 'Mình bấm rồi mà chẳng thấy gì xảy ra.', more: 'nothing đã mang nghĩa "không", nên không thêm didn\'t.' },
          { w: 'Go back one step.', pos: 'câu', ipa: '/ˌɡoʊ ˈbæk ˌwʌn ˌstep/', vi: 'Quay lại một bước.', ex: "Go back one step, and let's try again.", exVi: 'Quay lại một bước, rồi mình thử lại.' },
          { w: "Here's a quick tip.", pos: 'câu', ipa: '/ˌhɪrz ə ˌkwɪk ˈtɪp/', vi: 'Có một mẹo nhỏ đây.', ex: "Here's a quick tip: save your work first.", exVi: 'Có một mẹo nhỏ đây: lưu bài lại trước đã.' },
          { w: "That's all. You're done!", pos: 'câu', ipa: '/ˌðæts ˈɔːl jər ˈdʌn/', vi: 'Xong rồi. Thế là được!', ex: "Click Send. That's all. You're done!", exVi: 'Bấm Send. Xong rồi. Thế là được!' },
        ],
      },
      { t: 'h', text: '2. Dựng một bước cho đủ ba phần' },
      {
        t: 'examples',
        items: [
          { en: 'Look at the top.', vi: 'Nhìn lên phía trên.' },
          { en: 'Look at the top. Click on the plus sign.', vi: 'Nhìn lên phía trên. Bấm vào dấu cộng.' },
          { en: "Look at the top. Click on the plus sign, and you'll see a new page.", vi: 'Nhìn lên phía trên. Bấm vào dấu cộng, bạn sẽ thấy một trang mới.' },
          { en: "If you don't see it, go back one step.", vi: 'Nếu bạn không thấy thì quay lại một bước.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd16-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **click** /klɪk/ có /k/ cuối, và cụm đầu /skr/ trong **screen, scroll**.',
        items: [
          { text: 'Click on the blue button.', ipa: 'klɪk ɑːn ðə bluː bʌtn', vi: 'click‿on nối liền; button: âm cuối gần như chỉ còn /n/' },
          { text: 'Scroll down to the bottom.', ipa: 'skroʊl daʊn tə ðə bɑːtəm', vi: 'scroll: /skr/ liền nhau, không thêm "ơ"' },
          { text: "It's at the top of the screen.", ipa: 'ɪts ət ðə tɑːp əv ðə skriːn', vi: 'top‿of nối liền' },
          { text: 'Type your name here.', ipa: 'taɪp jər neɪm hɪr', vi: 'type có /p/ cuối, name có /m/ cuối' },
          { text: 'What do you see now?', ipa: 'wʌt də jə siː naʊ', vi: 'do you đọc nhẹ; sức vào see' },
          { text: 'I clicked, but nothing happened.', ipa: 'aɪ klɪkt bʌt nʌθɪŋ hæpənd', vi: 'clicked đọc /klɪkt/, một âm tiết' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "Động từ + …, and you'll see …",
            vi: 'Một việc, một kết quả.',
            examples: [
              { en: "Open the menu, and you'll see your files.", vi: 'Mở thanh chọn ra, bạn sẽ thấy các tệp của mình.' },
              { en: "Scroll down, and you'll see a big picture.", vi: 'Cuộn xuống, bạn sẽ thấy một tấm hình to.' },
              { en: "Tap here, and you'll hear a sound.", vi: 'Chạm vào đây, bạn sẽ nghe một tiếng.' },
            ],
          },
          {
            formula: 'First, … Next, … Then, … Last, …',
            vi: 'Bốn từ là đủ cho một bài hướng dẫn. Nhiều hơn năm bước thì nên chia thành hai phần.',
            examples: [
              { en: 'First, open the app. Next, choose a photo.', vi: 'Đầu tiên, mở ứng dụng. Tiếp theo, chọn một tấm ảnh.' },
              { en: 'Then, type a short title.', vi: 'Sau đó, gõ một cái tên ngắn.' },
              { en: "Last, click Share. You're done!", vi: 'Cuối cùng, bấm Share. Xong rồi!' },
            ],
          },
          {
            formula: "Make sure + câu. / Don't + động từ + yet.",
            vi: 'Chặn lỗi trước khi nó xảy ra.',
            examples: [
              { en: "Make sure you're on the right page.", vi: 'Nhớ kiểm xem bạn đang ở đúng trang chưa.' },
              { en: "Don't click Save yet.", vi: 'Khoan bấm Save đã.' },
              { en: "Don't close this window.", vi: 'Đừng đóng cửa sổ này.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd16-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "…, and you'll see … · Make sure … · Don't … yet.",
        items: [
          { q: 'Bấm vào nút màu đỏ.', hint: 'click', answers: ['Click on the red button.', 'Click the red button.', 'Press the red button.', 'Tap the red button.', 'Tap on the red button.'], why: 'click **on** the button, hoặc click the button đều đúng.' },
          { q: 'Nó ở góc trên bên phải.', hint: 'corner', answers: ["It's in the top right corner.", "It's at the top right corner.", "It's in the upper right corner.", "It's in the top right-hand corner.", "It's on the top right corner.", "It's at the top right."], why: 'Trên dưới trước: **top right**. In là giới từ thường gặp nhất với góc màn hình.' },
          { q: 'Bấm vào đây, bạn sẽ thấy các tệp của mình.', hint: "you'll see", answers: ["Click here, and you'll see your files.", "Click here, then you'll see your files.", "Click here to see your files.", "If you click here, you'll see your files."], why: "…, **and you'll see** …" },
          { q: 'Mình bấm rồi mà chẳng thấy gì xảy ra.', hint: 'click, nothing', answers: ['I clicked on it, but nothing happened.', 'I clicked it, but nothing happened.', 'I clicked, but nothing happened.', 'I clicked on it and nothing happened.', 'I clicked it and nothing happened.'], why: 'nothing **happened**, không thêm didn\'t.' },
          { q: 'Nhớ kiểm xem micro đã bật chưa.', hint: 'make sure, on', answers: ['Make sure the mic is on.', 'Make sure your mic is on.', 'Make sure that the mic is on.', 'Make sure the microphone is on.', 'Make sure your microphone is on.', 'Make sure the mic is turned on.', 'Make sure your mic is turned on.'], why: 'Make sure + **the mic is on**.' },
          { q: 'Quay lại một bước rồi thử lại.', hint: 'go back, try', answers: ['Go back one step and try again.', 'Go back one step, then try again.', 'Go back a step and try again.', 'Go back one step and try it again.', 'Go back one step and then try again.'], why: 'go **back** one step' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Click to the button.~~ → **Click on the button** hoặc **Click the button.**',
          '~~Open the light of the mic.~~ → **Turn on the mic.** Đồ điện thì **turn on**. Tệp, trang, ứng dụng thì **open**.',
          '~~You will see it have a box.~~ → **You\'ll see a box.**',
          '~~Nothing didn\'t happen.~~ → **Nothing happened.**',
          'Tránh nói "just click here" khi chỉ gửi tiếng. Người nghe không biết "here" là đâu. Nói **tên nút, màu, chỗ nằm**.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd16-tu-noi',
    kind: 'speaking',
    title: 'Gỡ rối ngay & dẫn bốn bước',
    goal: 'Đáp ngay 5 câu của người đang bị kẹt, rồi dẫn một việc bốn bước trong 60 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Người học kêu kẹt thì hỏi trước: **"What do you see now?"** Đừng đoán.', 'Chọn việc bạn làm **mỗi ngày**: đổi tên tệp, chụp màn hình, đăng ảnh, đặt hàng.'] },
      { t: 'h', text: '1. Năm câu của người bị kẹt' },
      { t: 'p', text: 'Bạn đang dạy người ta **đăng một tấm ảnh**. Đừng mở lời thoại. Nghe một câu, dừng, gỡ cho họ.' },
      {
        t: 'listen',
        id: 'bcd16-hoi-bat-ngo',
        title: 'Five students, five problems',
        note: 'Mỗi câu gỡ bằng một hoặc hai câu ngắn.',
        lines: [
          { who: '1', voice: 'us-nam', text: "Sorry, I'm lost. Where do I click?", vi: 'Xin lỗi, mình không theo kịp. Bấm vào đâu ạ?' },
          { who: '2', voice: 'uk-nu', text: 'I clicked on it, but nothing happened.', vi: 'Mình bấm rồi mà chẳng thấy gì xảy ra.' },
          { who: '3', voice: 'uk-nam', text: 'You went too fast. What was step two?', vi: 'Bạn làm nhanh quá. Bước hai là gì ạ?' },
          { who: '4', voice: 'us-nu', text: 'Do I have to pay for this app?', vi: 'Ứng dụng này có phải trả tiền không ạ?' },
          { who: '5', voice: 'uk-nu', text: 'I see my photo now. Is that all?', vi: 'Giờ mình thấy ảnh của mình rồi. Xong rồi à?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd16-dap-nao',
        title: 'Lời đáp nào gỡ được? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ["It's here. Just click here.", 'The green button at the bottom.', 'You should listen to me more.'], correct: 1, why: 'Nói **màu và chỗ nằm**. "here" qua điện thoại không giúp được gì.' },
          { q: 'Câu số 2', options: ['OK. What do you see now?', 'No, something happened.', 'You did not click on it.'], correct: 0, why: 'Hỏi họ **đang thấy gì** rồi mới gỡ tiếp.' },
          { q: 'Câu số 3', options: ['Step two is after step one.', "I went there by motorbike.", "Sorry! Step two: choose a photo."], correct: 2, why: 'Xin lỗi một chữ, rồi **nhắc lại bước đó** cho gọn.' },
          { q: 'Câu số 4', options: ["No, you don't. It's free.", 'No, you must not pay it.', 'Yes, I paid for my lunch.'], correct: 0, why: '"Do I have to…?" đáp **No, you don\'t.** must not là cấm.' },
          { q: 'Câu số 5', options: ['Yes, all the photos are nice.', "No, that's not your photo at all.", "Yes, that's all. You're done!"], correct: 2, why: '**That\'s all. You\'re done!** = xong rồi.' },
        ],
      },
      { t: 'h', text: '2. Bốn bước, 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung bài hướng dẫn',
        steps: [
          { label: 'Mở', sub: "Today, I'm going to show you how to …" },
          { label: 'Bước 1', sub: "First, open … You'll see …" },
          { label: 'Bước 2', sub: 'Next, click on … at the top.' },
          { label: 'Bước 3', sub: 'Then, type … Make sure …' },
          { label: 'Bước 4, kết', sub: "Last, press … You're done!" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Quân dạy cách đổi tên một tệp',
        lines: [
          { who: 'Quân', role: 'b', text: "Hi everyone. Today, I'm going to show you how to rename a file. It takes ten seconds.", vi: 'Chào mọi người. Hôm nay mình sẽ chỉ cách đổi tên một tệp. Chỉ mất mười giây.' },
          { who: 'Quân', role: 'b', text: "First, find your file. Click on it once. Just once! You'll see a blue line around it.", vi: 'Đầu tiên, tìm tệp của bạn. Bấm vào nó một lần. Một lần thôi! Bạn sẽ thấy viền xanh quanh nó.' },
          { who: 'Quân', role: 'b', text: 'Next, press Return on a Mac, or F2 on Windows. Now you can change the name.', vi: 'Tiếp theo, nhấn Return trên máy Mac, hoặc F2 trên Windows. Giờ bạn đổi tên được rồi.' },
          { who: 'Quân', role: 'b', text: 'Then, type the new name. Make sure it\'s short and clear.', vi: 'Sau đó, gõ tên mới. Nhớ đặt cho ngắn và rõ.' },
          { who: 'Quân', role: 'b', text: "Last, press Enter. That's all. You're done!", vi: 'Cuối cùng, nhấn Enter (trên máy Mac là phím Return). Xong rồi. Thế là được!' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd16-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Show me how to do one simple thing on a phone or a computer. Use four steps.',
          'I am on the phone with you, and I cannot find the button. What do you ask me?',
          'What app do you use every day? Tell me how to start using it.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: lồng tiếng cho một đoạn quay màn hình' },
      { t: 'p', text: 'Quay màn hình 30 giây, tắt tiếng, rồi nói đè lên bằng mấy câu này.' },
      {
        t: 'examples',
        items: [
          { en: 'OK, so this is the home page.', vi: 'Rồi, đây là trang chủ.' },
          { en: "I'm going to click on this button at the top. Look what happens.", vi: 'Mình bấm vào nút này ở phía trên. Xem chuyện gì xảy ra nhé.' },
          { en: "Here's a quick tip: you can also use your voice.", vi: 'Có một mẹo nhỏ: bạn dùng giọng nói cũng được.' },
        ],
      },
      { t: 'p', text: 'Lệnh cho trợ lý AI: **"Show me the steps."**, **"Go back one step."**, **"Don\'t send it yet."**, **"Tell me what you changed."**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd16-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 16',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 6 tới Ngày 14.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd16-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bảo người ta gõ tên vào ô:', options: ['Type your name in the box.', 'Click your name in the box.', 'Open your name in the box.'], correct: 0, why: 'type = gõ phím.' },
          { q: 'Nút nằm ở góc dưới bên trái:', options: ["It's in the left bottom corner.", "It's in the below left corner.", "It's in the bottom left corner."], correct: 2, why: 'Trên dưới trước, trái phải sau: **bottom left**.' },
          { q: 'Bảo người ta khoan bấm Send:', options: ["Don't click Send already.", "Don't click Send yet.", "Not click Send now."], correct: 1, why: "**Don't … yet** = khoan đã." },
          { q: 'Báo kết quả của bước vừa làm:', options: ["You'll see a new page.", "You'll seeing a new page.", "You're see a new page."], correct: 0, why: "**You'll see** + thứ hiện ra." },
          { q: '(Ôn Ngày 14) Nhờ máy giải thích dễ hiểu:', options: ['Explain me this in simple words.', 'Explain this in simple words.', 'Explain this with word simple.'], correct: 1, why: 'explain **this**. Muốn thêm người nghe: explain this **to me**.' },
          { q: '(Ôn Ngày 6) Mở đầu bài hướng dẫn:', options: ["I'm going to show how you to share a file.", "I'm going to show you share a file.", "I'm going to show you how to share a file."], correct: 2, why: 'show you **how to** + động từ' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd16-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Type the word and ___ Enter.', hint: 'nhấn phím', answers: ['press', 'hit', 'push'], why: '**press** Enter. hit Enter là cách nói thân mật.' },
          { q: 'Scroll down to the ___ of the page.', hint: 'phía dưới', answers: ['bottom', 'end'], why: 'the **bottom** of the page' },
          { q: '___ sure your phone is charged.', hint: 'kiểm cho chắc', answers: ['Make', 'Be'], why: '**Make** sure + câu' },
          { q: 'I clicked, but ___ happened.', hint: 'không có gì', answers: ['nothing'], why: '**nothing** happened' },
          { q: "(Ôn Ngày 8) It's too loud. Turn it ___.", hint: 'nhỏ lại', answers: ['down', 'off'], why: 'turn it **down**. off là tắt hẳn.' },
          { q: "(Ôn Ngày 14) You don't ___ to pay. It's free.", hint: 'không cần', answers: ['have', 'need'], why: "don't **have** to" },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd16-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Giờ bạn đang thấy gì?', hint: 'see', answers: ['What do you see now?', 'What can you see now?', 'What do you see?', 'What do you see on the screen now?', 'What can you see?', 'What are you seeing now?', 'Now what do you see?'] },
          { q: 'Nhìn lên phía trên màn hình.', hint: 'top', answers: ['Look at the top of the screen.', 'Look at the top of your screen.', 'Look to the top of the screen.', 'Look at the top.'] },
          { q: 'Đầu tiên, mở ứng dụng.', hint: 'app', answers: ['First, open the app.', 'First, open your app.', 'First of all, open the app.', 'Open the app first.', 'Firstly, open the app.'] },
          { q: 'Có một mẹo nhỏ đây.', hint: 'tip', answers: ["Here's a quick tip.", "Here's a tip.", "Here's a little tip.", "Here's a small tip.", "Here's one quick tip."] },
          { q: '(Ôn Ngày 12) Cách này dễ hơn.', hint: 'way', answers: ['This way is easier.', "This way's easier.", 'This is easier.', 'It is easier this way.', 'This is an easier way.', 'This is the easier way.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd16-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Chỗ nằm', spell: "It's in the top right corner.", answer: "It's in the top right corner.", alt: ['It is in the top right corner.'] },
          { label: 'Thứ tự', spell: 'Next, choose a photo.', answer: 'Next, choose a photo.' },
          { label: 'Kiểm cho chắc', spell: "Make sure you're on the right page.", answer: "Make sure you're on the right page.", alt: ['Make sure you are on the right page.'] },
          { label: 'Kết', spell: "That's all. You're done!", answer: "That's all. You're done!", alt: ['That is all. You are done!'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 17: **kể một chuyện ngắn** có mở, có bất ngờ, có kết. Tối nay nhớ lại một lần bạn làm hỏng việc mà giờ thấy buồn cười.'] },
    ],
  },
];
