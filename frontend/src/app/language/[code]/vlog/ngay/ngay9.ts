/**
 * Quay vlog và dạy khoá bằng tiếng Anh — NGÀY 9: đọc lỗi và sửa. Đọc thành tiếng, đoán có mức độ, thử từng cách, nói đã hiểu ra gì.
 * Bắc cầu Ngày 12 báo máy hỏng cho người khác giúp; ngày này bạn là người giúp, sửa ngay trước mặt người học.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `vld9-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_9: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'vld9-nghe',
    kind: 'listening',
    title: 'Nghe: đừng sợ dòng chữ đỏ',
    goal: 'Nghe hai người đọc một thông báo lỗi, đoán, thử và sửa được nó.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: làm mẫu một bước trên màn hình trong **30 giây**, nói trước rồi mới bấm.',
          'Hôm nay bạn **đọc một lỗi thành tiếng, đoán nguyên nhân và sửa nó** trong 90 giây, trước mặt người học.',
          'Bạn đoán mà không nói chắc quá: "It might be because …", "Let\'s see if …".',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['warning', 'bug', 'magnifying-glass-tilted-left', 'laptop'],
        caption: '**Oscar** học theo bài một của Trinh và gặp lỗi. Anh gọi cho **Trinh**, giọng hơi hoảng.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm **hai lỗi** Oscar gặp. **Lượt 2**: **1×**, ghi nguyên nhân thật của mỗi lỗi. **Lượt 3**: mở lời thoại, đọc theo phần của Trinh.' },
      {
        t: 'listen',
        id: 'vld9-nghe-canh',
        title: 'Red text',
        note: 'Trinh bảo Oscar làm gì trước tiên khi thấy lỗi?',
        lines: [
          { who: 'Oscar', voice: 'uk-nam', text: "Trinh, I think I broke it. There's red text everywhere.", vi: 'Trinh ơi, chắc mình làm hỏng rồi. Chữ đỏ khắp nơi.' },
          { who: 'Trinh', voice: 'us-nu', text: "You didn't break anything. Errors are normal. Read it to me, slowly.", vi: 'Bạn không làm hỏng gì đâu. Lỗi là chuyện thường. Đọc cho mình nghe, chậm thôi.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'It says: "comit is not a git command".', vi: 'Nó ghi: "comit không phải là lệnh của git".' },
          { who: 'Trinh', voice: 'us-nu', text: 'OK, so Git doesn\'t know that word. It might be a typo. Can you double-check the spelling?', vi: 'Rồi, vậy là Git không biết từ đó. Có thể là gõ nhầm. Bạn kiểm lại chính tả được không?' },
          { who: 'Oscar', voice: 'uk-nam', text: 'C, O, M, I, T. Oh. Two Ms.', vi: 'C, O, M, I, T. À. Hai chữ M.' },
          { who: 'Trinh', voice: 'us-nu', text: "There you go. Fix it and run it again. Let's see if that helps.", vi: 'Đấy. Sửa rồi chạy lại đi. Xem có ăn thua không nhé.' },
          { who: 'Oscar', voice: 'uk-nam', text: 'Now I get a different error. "Not a git repository".', vi: 'Giờ mình gặp lỗi khác. "Không phải kho git".' },
          { who: 'Trinh', voice: 'us-nu', text: "A different error is good news. It means we fixed the first one. You're probably in the wrong folder.", vi: 'Lỗi khác là tin tốt. Nghĩa là mình sửa được lỗi đầu rồi. Chắc bạn đang ở nhầm thư mục.' },
          { who: 'Oscar', voice: 'uk-nam', text: "You're right! I'm in Downloads. Let me go to the notes folder. It worked!", vi: 'Đúng rồi! Mình đang ở Downloads. Để mình sang thư mục notes. Được rồi!' },
          { who: 'Trinh', voice: 'us-nu', text: 'So what did we learn? Read the message first, and change one thing at a time.', vi: 'Vậy mình học được gì? Đọc thông báo trước, và mỗi lần chỉ đổi một thứ.' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld9-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Việc đầu tiên Trinh bảo Oscar làm là gì?', options: ['Khởi động lại máy tính ngay', 'Đọc thông báo thật chậm', 'Cài lại Git', 'Gửi ảnh chụp màn hình'], correct: 1, why: '"**Read it to me**, slowly."' },
          { q: 'Lỗi thứ nhất do đâu?', options: ['Máy quá cũ', 'Mạng bị chậm', 'Trinh dạy thiếu một bước', 'Gõ thiếu một chữ m'], correct: 3, why: '"C, O, M, I, T. Oh. **Two Ms**."' },
          { q: 'Vì sao lỗi thứ hai là tin tốt?', options: ['Vì nó dễ đọc hơn hẳn lỗi đầu', 'Vì nó không có màu đỏ', 'Vì lỗi đầu đã được sửa', 'Vì máy sẽ tự sửa nó'], correct: 2, why: '"It means **we fixed the first one**."' },
          { q: 'Lỗi thứ hai do đâu?', options: ['Oscar ở nhầm thư mục', 'Oscar xoá mất tệp notes', 'Git chưa được cài', 'Lệnh sai chính tả'], correct: 0, why: '"You\'re **probably in the wrong folder**."' },
          { q: 'Bài học cuối cùng là gì?', options: ['Đừng bao giờ gõ nhanh', 'Đổi mỗi lần một thứ', 'Gọi cho người khác ngay', 'Đổi hết rồi thử một lượt'], correct: 1, why: '"**Change one thing at a time**." Đổi nhiều thứ một lúc thì không biết cái nào có tác dụng.' },
        ],
      },
      { t: 'h', text: '2. Chắc tới đâu thì nói tới đó' },
      {
        t: 'table',
        head: ['Độ chắc', 'Nói', 'Ví dụ'],
        rows: [
          ['Thấy tận mắt', 'It says … / It is …', 'It says "file not found".'],
          ['Khá chắc', "It's probably … / You're probably …", "You're probably in the wrong folder."],
          ['Có thể', 'It might be … / It could be …', 'It might be a typo.'],
          ['Chưa biết', "I'm not sure yet. Let's check.", "I'm not sure yet. Let's check the name."],
        ],
        caption: 'Đoán sai không sao, miễn bạn nói đó là đoán. Người học tin người nói "might" rồi kiểm, hơn là người nói chắc rồi sai.',
      },
      {
        t: 'dictation',
        id: 'vld9-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đoán', spell: 'It might be a typo.', answer: 'It might be a typo.' },
          { label: 'Kiểm lại', spell: 'Can you double-check the spelling?', answer: 'Can you double-check the spelling?', alt: ['Can you double check the spelling?'] },
          { label: 'Khá chắc', spell: "You're probably in the wrong folder.", answer: "You're probably in the wrong folder.", alt: ['You are probably in the wrong folder.'] },
          { label: 'Bài học', spell: 'Change one thing at a time.', answer: 'Change one thing at a time.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'vld9-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: đọc, đoán, thử, sửa',
    goal: 'Nói trôi 12 cụm câu sửa lỗi, dùng đúng might, probably và if.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Giọng khi sửa lỗi cần **bình thản**. Người học nghe giọng bạn để biết có nên lo không.', 'Để lại một lỗi thật trong video rồi sửa nó thường có ích hơn là cắt hết đi.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'It says …', pos: 'mẫu', ipa: '/ɪt ˈsez/', vi: 'Nó ghi là…', ex: 'It says the file is too big.', exVi: 'Nó ghi là tệp quá lớn.', more: 'says đọc /sez/, không phải /seɪz/. Dùng say cho chữ trên màn hình, không dùng write.' },
          { w: 'It might be because …', pos: 'mẫu', ipa: '/ɪt ˈmaɪt bi bɪˌkɔːz/', vi: 'Có thể là vì…', ex: "It might be because the internet is slow.", exVi: 'Có thể là vì mạng chậm.', more: 'might + **nguyên mẫu**: might be, không nói ~~might is~~.' },
          { w: "Let's see if that helps.", pos: 'câu', ipa: '/lets ˌsiː ɪf ˌðæt ˈhelps/', vi: 'Xem có ăn thua không nhé.', ex: "I'll restart it. Let's see if that helps.", exVi: 'Mình khởi động lại. Xem có ăn thua không nhé.', more: 'if ở đây nghĩa là "có… không".' },
          { w: 'Double-check the spelling.', pos: 'câu', ipa: '/ˌdʌbl ˈtʃek ðə ˌspelɪŋ/', vi: 'Kiểm lại chính tả nhé.', ex: "It can't find the file. Double-check the spelling.", exVi: 'Nó không tìm thấy tệp. Kiểm lại chính tả nhé.' },
          { w: "You're probably in the wrong folder.", pos: 'câu', ipa: '/jər ˌprɑːbəbli ɪn ðə ˌrɔːŋ ˈfoʊldər/', vi: 'Chắc bạn đang ở nhầm thư mục.', ex: "You're probably in the wrong folder. Check the name at the top.", exVi: 'Chắc bạn đang ở nhầm thư mục. Xem tên ở trên cùng.', more: 'probably đứng **sau be**, trước động từ thường: it probably works.' },
          { w: 'I missed a step.', pos: 'câu', ipa: '/aɪ ˌmɪst ə ˈstep/', vi: 'Mình bỏ sót một bước.', ex: 'Ah, I see it now. I missed a step.', exVi: 'À, thấy rồi. Mình bỏ sót một bước.' },
          { w: 'Errors are normal.', pos: 'câu', ipa: '/ˈerərz ər ˈnɔːrml/', vi: 'Gặp lỗi là chuyện thường.', ex: "Errors are normal. I see them every day.", exVi: 'Gặp lỗi là chuyện thường. Ngày nào mình cũng gặp.' },
          { w: 'Read the message first.', pos: 'câu', ipa: '/ˌriːd ðə ˈmesɪdʒ ˌfɝːst/', vi: 'Đọc thông báo trước đã.', ex: "Don't close it. Read the message first.", exVi: 'Đừng đóng lại. Đọc thông báo trước đã.' },
          { w: 'Try running it again.', pos: 'câu', ipa: '/ˌtraɪ ˈrʌnɪŋ ɪt əˌɡen/', vi: 'Thử chạy lại xem.', ex: 'Save the file and try running it again.', exVi: 'Lưu tệp rồi thử chạy lại xem.', more: 'try + V-ing = thử xem có được không. try **to** + V = cố làm cho được.' },
          { w: "That didn't work, so …", pos: 'mẫu', ipa: '/ˌðæt ˌdɪdnt ˈwɝːk soʊ/', vi: 'Cách đó không được, nên…', ex: "That didn't work, so let's try something else.", exVi: 'Cách đó không được, nên mình thử cách khác nhé.' },
          { w: 'It was a typo.', pos: 'câu', ipa: '/ɪt wəz ə ˈtaɪpoʊ/', vi: 'Hoá ra là gõ nhầm.', ex: 'Twenty minutes later, it was a typo.', exVi: 'Hai mươi phút sau thì hoá ra là gõ nhầm.' },
          { w: 'What did we learn?', pos: 'câu', ipa: '/ˌwʌt dɪd wi ˈlɝːn/', vi: 'Vậy mình học được gì?', ex: 'It works now. So what did we learn?', exVi: 'Giờ chạy rồi. Vậy mình học được gì?', more: 'Chốt sau khi sửa: người học nhớ **cách tìm**, không chỉ nhớ đáp án.' },
        ],
      },
      { t: 'h', text: '2. Đọc một thông báo lỗi thành tiếng' },
      {
        t: 'table',
        head: ['Trên màn hình', 'Đọc thành tiếng', 'Nói lại cho dễ'],
        rows: [
          ["'comit' is not a git command", 'comit is not a git command', "Git doesn't know this word."],
          ['not a git repository', 'not a git repository', "Git isn't watching this folder."],
          ['nothing to commit', 'nothing to commit', "Nothing has changed since last time. It's not an error."],
          ['Permission denied', 'permission denied', "You're not allowed to open this."],
          ['404 Not Found', 'four oh four, not found', "The page isn't there."],
        ],
        caption: 'Công thức ba nhịp: **It says …** (đọc) → **In other words, …** (nói lại) → **It might be because …** (đoán).',
      },
      {
        t: 'phatam',
        id: 'vld9-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **says** /sez/, **might be** nối nhanh, và cụm phụ âm cuối trong helps, missed, step.',
        items: [
          { text: "It says the page isn't there.", ipa: 'ɪt sez ðə peɪdʒ ɪznt ðer', vi: 'says vần với yes' },
          { text: 'It might be a typo.', ipa: 'ɪt maɪt bi ə taɪpoʊ', vi: 'might be: âm /t/ gần như nuốt' },
          { text: "Let's see if that helps.", ipa: 'lets siː ɪf ðæt helps', vi: 'helps có /lps/ cuối' },
          { text: "You're probably right.", ipa: 'jər prɑːbəbli raɪt', vi: 'probably: ba âm tiết, nhấn đầu' },
          { text: 'I missed a step.', ipa: 'aɪ mɪst ə step', vi: 'missed: một âm tiết /mɪst/, nối sang a' },
          { text: 'Try running it again.', ipa: 'traɪ rʌnɪŋ ɪt əɡen', vi: 'running‿it‿again nối liền' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'It might be because + câu.',
            vi: 'Đoán nguyên nhân mà vẫn chừa đường lùi.',
            examples: [
              { en: 'It might be because you have an old version.', vi: 'Có thể là vì bạn dùng bản cũ.' },
              { en: "It might be because the name has a space in it.", vi: 'Có thể là vì trong tên có dấu cách.' },
              { en: 'It might be a problem with my microphone.', vi: 'Có thể là micro của mình có vấn đề.' },
            ],
          },
          {
            formula: "Let's see if + câu ở hiện tại.",
            vi: 'Thử một cách, rồi nhìn kết quả.',
            examples: [
              { en: "Let's see if it opens now.", vi: 'Xem giờ nó mở được không nhé.' },
              { en: "Let's see if anyone in the comments knows.", vi: 'Xem ở phần bình luận có ai biết không nhé.' },
              { en: "Let me check if it's plugged in.", vi: 'Để mình xem nó cắm điện chưa.' },
            ],
          },
          {
            formula: 'Try + V-ing …',
            vi: 'Gợi ý một cách để thử, không ra lệnh.',
            examples: [
              { en: 'Try closing the app and opening it again.', vi: 'Thử đóng ứng dụng rồi mở lại xem.' },
              { en: 'Try using a different browser.', vi: 'Thử dùng trình duyệt khác xem.' },
              { en: 'Try saying it more slowly.', vi: 'Thử nói chậm hơn xem.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'vld9-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "It says … · It might be … · Let's see if … · try + V-ing",
        items: [
          { q: 'Nó ghi là tệp trống.', hint: 'say, empty', answers: ['It says the file is empty.', 'It says that the file is empty.', 'It says this file is empty.', "It says the file's empty.", 'It says that this file is empty.'], why: 'It **says** …' },
          { q: 'Có thể là vì máy cũ quá.', hint: 'might, laptop', answers: ['It might be because the laptop is too old.', "It might be because the laptop's too old.", 'It might be because your laptop is too old.', 'It may be because the laptop is too old.', 'It could be because the laptop is too old.', 'It might be because the computer is too old.', 'Maybe the laptop is too old.', 'It might be because the laptop is very old.', 'It might be because my laptop is too old.'], why: 'might **be** because' },
          { q: 'Xem giờ nó chạy được không nhé.', hint: 'see if, work', answers: ["Let's see if it works now.", "Let's see if it's working now.", "Let's see if this works now.", "Now let's see if it works.", "Let's check if it works now."], why: "Let's see **if it works**" },
          { q: 'Thử khởi động lại máy xem.', hint: 'try, restart', answers: ['Try restarting your computer.', 'Try restarting the computer.', 'Try restarting your laptop.', 'Try restarting the laptop.', 'Try restarting it.', 'Try restarting your machine.', 'Try to restart your computer.', 'Try to restart the computer.'], why: 'try **restarting** = thử xem có được không' },
          { q: 'Cách đó không được, nên mình thử cách khác nhé.', hint: "didn't work, something else", answers: ["That didn't work, so let's try something else.", "That didn't work, so let's try another way.", "It didn't work, so let's try something else.", "That didn't work, so I'll try something else.", "That didn't work, so let's try something different.", "It didn't work, so let's try another way.", "This didn't work, so let's try something else.", "That didn't work, so let me try something else."], why: "That **didn't work**, so …" },
          { q: 'Mình bỏ sót một bước.', hint: 'miss', answers: ['I missed a step.', 'I missed one step.', 'I forgot a step.', "I've missed a step.", 'I skipped a step.'], why: 'miss → **missed**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~It writes that…~~ hoặc ~~It is written error~~ → **It says …**',
          '~~It might is a typo.~~ → **It might be a typo.**',
          '~~Let\'s see it work or not.~~ → **Let\'s see if it works.**',
          '~~I am wrong folder.~~ → **I\'m in the wrong folder.**',
          'Đừng nói "This is easy, why can\'t you see it?". Người đang gặp lỗi cần **bước tiếp theo**, không cần bị chấm điểm.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & QUAY ═══════════ */
  {
    id: 'vld9-tu-noi',
    kind: 'speaking',
    title: 'Gỡ rối từ xa & sửa một lỗi trong 90 giây',
    goal: 'Đáp ngay 5 người học đang gặp lỗi, rồi quay đoạn đọc, đoán, sửa một lỗi thật.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **video sửa một lỗi, 90 giây**. Tự tạo một lỗi nhỏ cũng được: viết sai tên tệp, rút dây mạng.', 'Đề tài của bạn không phải máy tính thì đổi "lỗi" thành **món hỏng**: bánh không nở, đàn lạc dây.'] },
      { t: 'h', text: '1. Năm tin nhắn cầu cứu' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng. Đáp bằng **một câu trấn an hoặc một câu hỏi**, rồi **một việc để thử**.' },
      {
        t: 'listen',
        id: 'vld9-hoi-bat-ngo',
        title: 'Five calls for help',
        note: 'Chưa đủ thông tin thì hỏi lại trước khi đoán.',
        lines: [
          { who: '1', voice: 'uk-nam', text: "It doesn't work.", vi: 'Nó không chạy.' },
          { who: '2', voice: 'us-nu', text: 'It says "file not found", but the file is right there!', vi: 'Nó ghi "không tìm thấy tệp", mà tệp nằm ngay đó!' },
          { who: '3', voice: 'uk-nu', text: "I'm so stupid. I can't even do step one.", vi: 'Mình ngốc quá. Bước một còn không làm nổi.' },
          { who: '4', voice: 'us-nam', text: 'I changed five things, and now nothing opens.', vi: 'Mình đổi năm thứ, giờ chẳng mở được gì.' },
          { who: '5', voice: 'uk-nam', text: 'It works now. What was the problem?', vi: 'Giờ chạy rồi. Lúc nãy bị gì thế?' },
        ],
      },
      {
        t: 'mcq',
        id: 'vld9-dap-nao',
        title: 'Lời đáp nào giúp được người học? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['What does it say on your screen?', 'It works very well on my laptop.', 'You did it wrong, I think.'], correct: 0, why: 'Chưa biết lỗi gì thì **hỏi chữ trên màn hình** trước.' },
          { q: 'Câu số 2', options: ['Then your computer is lying to you, I think.', 'It might be the name. Check the spelling.', 'Buy a new file.'], correct: 1, why: 'Đoán nhẹ bằng **might**, rồi một việc để kiểm.' },
          { q: 'Câu số 3', options: ['Yes, step one is easy for everyone else.', 'You can stop the course here.', "You're not. Everyone gets stuck here."], correct: 2, why: 'Bác câu tự chê, rồi cho biết **ai cũng vướng** chỗ này.' },
          { q: 'Câu số 4', options: ["Let's go back and change one at a time.", 'Change five more things, then we will see.', 'Five is a good number.'], correct: 0, why: 'Quay lại rồi đổi **từng thứ một**.' },
          { q: 'Câu số 5', options: ['There is still a problem.', 'The problem is on Monday morning.', 'It was a typo in the file name.'], correct: 2, why: 'Nói nguyên nhân bằng quá khứ: **It was …**' },
        ],
      },
      { t: 'h', text: '2. Sửa lỗi trước máy quay' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm nhịp sửa lỗi',
        steps: [
          { label: 'Đọc', sub: "OK, we've got an error. It says …" },
          { label: 'Nói lại', sub: 'In other words, …' },
          { label: 'Đoán', sub: 'It might be because …' },
          { label: 'Thử', sub: "Let's … and see if that helps." },
          { label: 'Rút ra', sub: 'It was … So what did we learn?' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Ivy sửa ảnh không hiện trên trang',
        lines: [
          { who: 'Ivy', role: 'c', text: "OK, we've got a problem. My photo should be here, but I only see a small gray box.", vi: 'Rồi, có vấn đề đây. Ảnh của mình phải ở đây, mà mình chỉ thấy một ô xám nhỏ.' },
          { who: 'Ivy', role: 'c', text: "Let's read the message first. It says four oh four, not found. In other words, the page is looking for a photo that isn't there.", vi: 'Đọc thông báo trước đã. Nó ghi 404, không tìm thấy. Nói cách khác, trang đang tìm một tấm ảnh không có ở đó.' },
          { who: 'Ivy', role: 'c', text: "It might be because I moved the file yesterday. Let me check the folder. No, it's still there.", vi: 'Có thể là vì hôm qua mình chuyển chỗ tệp. Để mình xem thư mục. Không, nó vẫn ở đó.' },
          { who: 'Ivy', role: 'c', text: "So that's not it. Let's double-check the spelling. Ah! The file is called cat with a capital C, and I typed a small c.", vi: 'Vậy không phải cái đó. Kiểm lại chính tả nhé. À! Tệp tên là Cat, chữ C hoa, mà mình gõ c thường.' },
          { who: 'Ivy', role: 'c', text: "I'll change it and reload the page. There's my cat! So what did we learn? On some computers, big and small letters matter, so use small letters for every file name.", vi: 'Mình sửa rồi tải lại trang. Mèo của mình đây rồi! Vậy mình học được gì? Trên một số máy, chữ hoa chữ thường khác nhau, nên cứ đặt tên tệp bằng chữ thường hết.' },
        ],
      },
      {
        t: 'speak',
        id: 'vld9-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Record yourself fixing one small problem. Read the message, guess, try something, and say what you learned.',
          'A student writes: It does not work. Ask three questions to find the problem.',
          'Tell me about a mistake that took you a long time to find. What was it in the end?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: hỏi về một lỗi cho người khác giúp được' },
      {
        t: 'examples',
        items: [
          { en: "I'm trying to save my file, but it says permission denied. What should I check first?", vi: 'Mình đang lưu tệp mà nó báo không có quyền. Mình nên kiểm cái gì trước?' },
          { en: "I've already tried restarting it. That didn't work.", vi: 'Mình thử khởi động lại rồi. Không ăn thua.' },
          { en: "Explain this error in simple words. Don't fix it for me yet.", vi: 'Giảng lỗi này bằng từ dễ hiểu. Khoan sửa hộ mình. (câu nhờ trợ lý AI)' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'vld9-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 9',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 5 tới Ngày 8.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'vld9-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Đọc chữ trên màn hình cho người khác:', options: ['It writes the password is wrong.', 'It says the password is wrong.', 'It speaks the password is wrong.'], correct: 1, why: 'Chữ trên màn hình, biển báo: **It says**' },
          { q: 'Bạn đoán, chưa chắc:', options: ['It might be the battery.', 'It might is the battery.', 'It mights be the battery.'], correct: 0, why: 'might + **be**' },
          { q: 'Xem đèn có sáng không:', options: ["Let's see the light turns on or no.", "Let's see that if the light on.", "Let's see if the light turns on."], correct: 2, why: "Let's see **if** + câu" },
          { q: 'Gợi ý đổi mật khẩu xem có được không:', options: ['Try changing your password.', 'Try change your password.', 'Trying change your password.'], correct: 0, why: 'try + **V-ing**' },
          { q: '(Ôn Ngày 8) Chỉ ra tên vừa đổi:', options: ['Notice that the name have changed.', 'Notice that the name has changed.', 'Notice that the name is change.'], correct: 1, why: 'the name **has changed**' },
          { q: '(Ôn Ngày 7) Nói công dụng của một ứng dụng:', options: ['It lets you to find your phone.', 'It let you finding your phone.', 'It lets you find your phone.'], correct: 2, why: 'lets you **find**' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld9-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "I can't open it. I'm probably in the ___ folder.", hint: 'nhầm', answers: ['wrong'], why: 'the **wrong** folder' },
          { q: "Let's see ___ that helps.", hint: 'có… không', answers: ['if', 'whether'], why: "Let's see **if**" },
          { q: 'Change one thing at a ___.', hint: 'mỗi lần', answers: ['time'], why: 'one thing at a **time**' },
          { q: 'That ___ work, so I tried another cable.', hint: 'không được', answers: ["didn't", 'did not'], why: "That **didn't** work" },
          { q: '(Ôn Ngày 5) Turn on the light ___ that we can see you.', hint: 'để mà', answers: ['so'], why: '**so** that' },
          { q: '(Ôn Ngày 8) The menu is ___ the left.', hint: 'giới từ', answers: ['on', 'to'], why: '**on** the left' },
        ],
      },
      {
        t: 'quiz',
        id: 'vld9-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đọc thông báo trước đã.', hint: 'message', answers: ['Read the message first.', 'First, read the message.', "Let's read the message first.", 'Read the error message first.'] },
          { q: 'Gặp lỗi là chuyện thường.', hint: 'errors', answers: ['Errors are normal.', 'Errors are common.', "It's normal to get errors.", 'Mistakes are normal.', 'Getting errors is normal.', "It's normal to have errors.", "It's normal to see errors."] },
          { q: 'Có thể là gõ nhầm.', hint: 'typo', answers: ['It might be a typo.', 'It could be a typo.', 'It may be a typo.', "Maybe it's a typo."] },
          { q: 'Vậy mình học được gì?', hint: 'learn', answers: ['So what did we learn?', 'What did we learn?', 'So what have we learned?', 'What have we learned?', 'What did I learn?', 'So what did I learn?'] },
          { q: '(Ôn Ngày 6) Tới lúc này bạn phải có ba tệp.', hint: 'by now', answers: ['By now, you should have three files.', 'You should have three files by now.', 'By now, you should have 3 files.', 'You should have 3 files by now.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'vld9-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đọc lỗi', spell: 'It says the file is too big.', answer: 'It says the file is too big.' },
          { label: 'Đoán', spell: 'It might be because you have an old version.', answer: 'It might be because you have an old version.' },
          { label: 'Thử', spell: 'Try closing the app and opening it again.', answer: 'Try closing the app and opening it again.' },
          { label: 'Đổi cách', spell: "That didn't work, so let's try something else.", answer: "That didn't work, so let's try something else.", alt: ["That did not work, so let's try something else."] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 10: **hỏi và trả lời người học**, kể cả khi bạn chưa biết câu trả lời. Tối nay viết ra ba câu bạn sợ bị hỏi nhất.'] },
    ],
  },
];
