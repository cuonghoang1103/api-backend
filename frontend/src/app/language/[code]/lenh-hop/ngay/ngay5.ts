/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 5: báo việc đã làm và đang vướng. Cập nhật 45 giây: xong gì, đang gì, vướng gì, cần ai.
 * Khoá IT chương 6 có bài mẫu standup dài kèm mã ticket; ngày này rút còn bốn câu và luyện nói có máy chấm.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd5-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_5: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd5-nghe',
    kind: 'listening',
    title: 'Nghe: họp nhanh năm phút',
    goal: 'Nghe ba người báo việc và ghi được ai xong gì, ai vướng gì, ai cần ai.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: sửa một chỗ trợ lý nghe nhầm bằng câu **I said …, not …**, trong **10 giây**.',
          'Hôm nay bạn báo việc trong **45 giây**: xong gì, đang làm gì, vướng gì, cần ai giúp.',
          'Nói được chữ **vướng** mà không thấy ngại. Báo sớm thì cả nhóm đỡ mất thời gian.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['busts-in-silhouette', 'stopwatch', 'construction', 'laptop'],
        caption: 'Họp nhanh qua video. **Hazel** (Leeds) dẫn. **Tú** và **Diễm** ở Cần Thơ, **Gavin** ở Belfast. Nhóm đang làm trang đặt bàn cho một chuỗi quán ăn.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, ghi tên người đang **vướng**. **Lượt 2**: **1×**, ghi mỗi người **đã xong** việc gì. **Lượt 3**: mở lời thoại, đọc theo phần của Tú.' },
      {
        t: 'listen',
        id: 'lhd5-nghe-canh',
        title: 'Who is stuck?',
        note: 'Sau cuộc họp, ai phải gửi cho ai cái gì?',
        lines: [
          { who: 'Hazel', voice: 'uk-nu', text: 'Morning, all. Two minutes each. Tú, would you like to start?', vi: 'Chào cả nhà. Mỗi người hai phút. Tú, bạn bắt đầu nhé?' },
          { who: 'Tú', voice: 'us-nam', text: "Sure. Yesterday I finished the booking form, and it's ready to test.", vi: 'Vâng. Hôm qua em làm xong biểu mẫu đặt bàn, sẵn sàng để thử rồi.' },
          { who: 'Tú', voice: 'us-nam', text: "Today I'm still working on the emails. I'm waiting on the final text from the client.", vi: 'Hôm nay em vẫn đang làm phần email. Em đang chờ nội dung cuối từ khách.' },
          { who: 'Hazel', voice: 'uk-nu', text: "I'll chase them after this. Diễm?", vi: 'Họp xong tôi sẽ giục họ. Diễm?' },
          { who: 'Diễm', voice: 'us-nu', text: "The menu page is done. Next up is the map, but I'm blocked. I don't have access to the map account.", vi: 'Trang thực đơn xong rồi. Tiếp theo là bản đồ, nhưng em đang bị chặn. Em không có quyền vào tài khoản bản đồ.' },
          { who: 'Gavin', voice: 'uk-nam', text: 'I have it. I can add you in five minutes.', vi: 'Tôi có. Năm phút nữa tôi thêm bạn vào.' },
          { who: 'Diễm', voice: 'us-nu', text: "Perfect. Then I'm on track to finish by Thursday.", vi: 'Tuyệt. Vậy em kịp xong trước hết thứ Năm.' },
          { who: 'Gavin', voice: 'uk-nam', text: "I tested the home page and found two small bugs. Nothing serious. I've sent them to Tú.", vi: 'Tôi đã thử trang chủ và thấy hai lỗi nhỏ. Không nghiêm trọng. Tôi gửi cho Tú rồi.' },
          { who: 'Tú', voice: 'us-nam', text: "I saw them. I'll fix them this afternoon.", vi: 'Em thấy rồi. Chiều nay em sửa.' },
          { who: 'Hazel', voice: 'uk-nu', text: "Lovely. That's four minutes. Thanks, everyone.", vi: 'Tốt lắm. Mới bốn phút. Cảm ơn mọi người.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd5-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Tú đang chờ thứ gì?', options: ['Quyền vào tài khoản', 'Kết quả thử của Gavin', 'Nội dung từ khách', 'Máy tính mới từ Hazel'], correct: 2, why: '"I\'m **waiting on the final text** from the client."' },
          { q: 'Vì sao Diễm bị chặn?', options: ['Cô không vào được tài khoản bản đồ', 'Cô chưa làm xong trang thực đơn nào', 'Bản đồ của khách bị sai địa chỉ', 'Cô bận họp với khách'], correct: 0, why: '"I **don\'t have access** to the map account."' },
          { q: 'Ai gỡ được chỗ vướng cho Diễm?', options: ['Hazel', 'Tú', 'Khách hàng', 'Gavin'], correct: 3, why: '"I have it. **I can add you** in five minutes."' },
          { q: 'Gavin nói gì về hai lỗi?', options: ['Phải sửa ngay trong sáng nay', 'Chỉ là lỗi nhỏ', 'Do Diễm làm ra', 'Anh đã tự sửa xong'], correct: 1, why: '"Two small bugs. **Nothing serious**."' },
          { q: 'Hazel sẽ làm gì sau họp?', options: ['Giục khách', 'Viết lại email', 'Thử trang chủ', 'Vẽ bản đồ cho trang'], correct: 0, why: '"I\'ll **chase them** after this." chase = giục, hỏi lại (giọng công sở).' },
        ],
      },
      { t: 'h', text: '2. Bốn phần của một lần báo việc' },
      {
        t: 'table',
        head: ['Phần', 'Mẫu', 'Ví dụ trong bài'],
        rows: [
          ['Xong', 'I finished … / … is done', 'I finished the booking form.'],
          ['Đang', "I'm still working on …", "I'm still working on the emails."],
          ['Vướng', "I'm blocked. / I'm waiting on …", "I'm waiting on the final text."],
          ['Cần', 'I need … from …', 'I need the final text from the client.'],
        ],
        caption: 'Không vướng gì thì nói một câu: **Nothing is blocking me.** Nhiều nhóm chỉ nói "No blockers."',
      },
      {
        t: 'dictation',
        id: 'lhd5-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Xong', spell: "It's ready to test.", answer: "It's ready to test.", alt: ['It is ready to test.'] },
          { label: 'Đang chờ', spell: "I'm waiting on the final text.", answer: "I'm waiting on the final text.", alt: ['I am waiting on the final text.'] },
          { label: 'Vướng', spell: "I don't have access to the account.", answer: "I don't have access to the account.", alt: ['I do not have access to the account.'] },
          { label: 'Hứa', spell: "I'll fix them this afternoon.", answer: "I'll fix them this afternoon.", alt: ['I will fix them this afternoon.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd5-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: xong, đang, vướng, cần',
    goal: 'Nói trôi 12 cụm câu báo việc, phát âm được đuôi -ed.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Nói **kết quả**, đừng kể quá trình: "The form is done" hơn "I opened the file, then I…".', 'Tránh "almost done" một mình. Nói thêm **còn thiếu gì**: Almost done. Only the photos are left.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'I finished … yesterday.', pos: 'mẫu', ipa: '/aɪ ˈfɪnɪʃt … ˈjestərdeɪ/', vi: 'Hôm qua mình làm xong…', ex: 'I finished the price page yesterday.', exVi: 'Hôm qua mình làm xong trang giá.', more: 'Có yesterday thì dùng quá khứ đơn: finished, không nói ~~have finished yesterday~~.' },
          { w: "There's one thing left.", pos: 'câu', ipa: '/ðerz ˌwʌn ˌθɪŋ ˈleft/', vi: 'Còn đúng một việc nữa.', ex: "The page is almost done. There's one thing left.", exVi: 'Trang gần xong rồi. Còn đúng một việc nữa.', more: 'left ở đây = còn lại. Nhiều việc: There **are two things** left.' },
          { w: 'Next up is …', pos: 'mẫu', ipa: '/ˌnekst ˈʌp ɪz/', vi: 'Tiếp theo là…', ex: 'Next up is the contact page.', exVi: 'Tiếp theo là trang liên hệ.', more: 'Cũng nói: Next, I\'ll work on …' },
          { w: "I'm blocked.", pos: 'câu', ipa: '/ˌaɪm ˈblɑːkt/', vi: 'Mình đang bị vướng, không làm tiếp được.', ex: "I'm blocked. The test site is down.", exVi: 'Mình đang bị vướng. Trang thử đang sập.', more: 'Nói thêm vì cái gì: blocked **by** the login problem.' },
          { w: "I'm waiting on …", pos: 'mẫu', ipa: '/aɪm ˈweɪtɪŋ ɑːn/', vi: 'Mình đang chờ… (để làm tiếp)', ex: "I'm waiting on the photos from Gavin.", exVi: 'Mình đang chờ ảnh từ Gavin.', more: 'wait **for** đúng ở mọi nơi. wait **on** hay gặp ở công sở, ngụ ý chờ xong mới làm tiếp được.' },
          { w: 'I need … from …', pos: 'mẫu', ipa: '/aɪ ˈniːd … frəm/', vi: 'Mình cần … từ …', ex: 'I need the final list from Hazel.', exVi: 'Mình cần danh sách cuối từ Hazel.', more: 'Gọi đúng tên người thì việc mới chạy. "I need some help" dễ rơi vào im lặng.' },
          { w: "I don't have access to …", pos: 'mẫu', ipa: '/aɪ ˌdoʊnt hæv ˈækses tə/', vi: 'Mình không có quyền vào…', ex: "I don't have access to the shared folder.", exVi: 'Mình không có quyền vào thư mục chung.', more: 'have access **to**. Động từ thì không cần to: I can\'t **access** the folder.' },
          { w: "I'm on track to …", pos: 'mẫu', ipa: '/aɪm ɑːn ˈtræk tə/', vi: 'Mình đang kịp tiến độ để…', ex: "I'm on track to finish by Friday.", exVi: 'Mình đang kịp tiến độ để xong trước hết thứ Sáu.' },
          { w: 'a day behind', pos: 'cụm', ipa: '/ə ˌdeɪ bɪˈhaɪnd/', vi: 'trễ một ngày', ex: "I'm a day behind, but I can catch up.", exVi: 'Mình trễ một ngày, nhưng bù được.', more: 'Ngược lại: a day **ahead**.' },
          { w: 'It took longer than I expected.', pos: 'câu', ipa: '/ɪt ˌtʊk ˈlɔːŋɡər ðən aɪ ɪkˈspektɪd/', vi: 'Việc đó lâu hơn mình tưởng.', ex: "Sorry, it's not done yet. It took longer than I expected.", exVi: 'Xin lỗi, chưa xong. Việc đó lâu hơn mình tưởng.' },
          { w: 'Nothing is blocking me.', pos: 'câu', ipa: '/ˈnʌθɪŋ ɪz ˌblɑːkɪŋ mi/', vi: 'Mình không vướng gì.', ex: "That's all from me. Nothing is blocking me.", exVi: 'Phần mình vậy thôi. Mình không vướng gì.' },
          { w: 'Can someone help me with …?', pos: 'mẫu', ipa: '/kən ˌsʌmwʌn ˈhelp mi wɪð/', vi: 'Có ai giúp mình … được không?', ex: 'Can someone help me with the login page?', exVi: 'Có ai giúp mình trang đăng nhập được không?', more: 'Không ai đáp thì gọi tên: Tú, do you have ten minutes for this?' },
        ],
      },
      { t: 'h', text: '2. Đuôi -ed đọc ba kiểu' },
      {
        t: 'table',
        head: ['Đọc', 'Khi gốc kết thúc bằng', 'Từ hay dùng khi báo việc'],
        rows: [
          ['/t/', 'âm vô thanh: p, k, f, s, ʃ, tʃ', 'finished, fixed, checked, blocked'],
          ['/d/', 'âm hữu thanh và nguyên âm', 'changed, called, moved, reviewed'],
          ['/ɪd/', 't hoặc d', 'tested, started, updated, added'],
        ],
        caption: 'Mất đuôi thì "I finished" nghe thành "I finish", người nghe tưởng chuyện hằng ngày. Bất quy tắc thì học riêng: sent, wrote, found, built.',
      },
      {
        t: 'phatam',
        id: 'lhd5-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: đuôi **-ed**. finished có /ʃt/, tested thêm hẳn một âm tiết.',
        items: [
          { text: 'I finished the form yesterday.', ipa: 'aɪ fɪnɪʃt ðə fɔːrm jestərdeɪ', vi: 'finished: /ʃt/, hai âm tiết' },
          { text: 'I tested the home page.', ipa: 'aɪ testɪd ðə hoʊm peɪdʒ', vi: 'tested: hai âm tiết, đuôi /ɪd/' },
          { text: "I'm still working on it.", ipa: 'aɪm stɪl wɝːkɪŋ ɑːn ɪt', vi: 'working‿on‿it nối liền' },
          { text: "I'm waiting on the photos.", ipa: 'aɪm weɪtɪŋ ɑːn ðə foʊtoʊz', vi: 'photos kết thúc bằng /z/' },
          { text: "I'm blocked by one bug.", ipa: 'aɪm blɑːkt baɪ wʌn bʌɡ', vi: 'blocked: /kt/; bug có /ɡ/ cuối' },
          { text: 'I need it from Hazel.', ipa: 'aɪ niːd ɪt frəm heɪzl', vi: 'need‿it nối liền, from đọc nhẹ' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "… is done, but I'm still working on …",
            vi: 'Hai trạng thái trong một câu.',
            examples: [
              { en: "The design is done, but I'm still working on the text.", vi: 'Thiết kế xong rồi, nhưng mình vẫn đang làm phần chữ.' },
              { en: "Page one is done, but I'm still working on page two.", vi: 'Trang một xong rồi, nhưng mình vẫn đang làm trang hai.' },
              { en: "The video is done, but I'm still working on the captions.", vi: 'Video xong rồi, nhưng mình vẫn đang làm phụ đề.' },
            ],
          },
          {
            formula: "I can't + V … until + câu ở hiện tại.",
            vi: 'Nói rõ cái gì chặn cái gì.',
            examples: [
              { en: "I can't start until I get the photos.", vi: 'Chưa có ảnh thì mình chưa bắt đầu được.' },
              { en: "I can't test it until the site is back up.", vi: 'Trang chưa chạy lại thì mình chưa thử được.' },
              { en: "I can't finish until Hazel picks a color.", vi: 'Hazel chưa chọn màu thì mình chưa làm xong được.' },
            ],
          },
          {
            formula: 'I need + thứ gì + from + ai + by + hạn.',
            vi: 'Xin đủ ba phần: gì, ai, bao giờ.',
            examples: [
              { en: 'I need the logo from the client by Wednesday.', vi: 'Mình cần logo từ khách trước hết thứ Tư.' },
              { en: 'I need a yes or no from Hazel by noon.', vi: 'Mình cần Hazel trả lời có hay không trước trưa.' },
              { en: 'I need the test results from Gavin by the end of the day.', vi: 'Mình cần kết quả thử từ Gavin trước cuối ngày.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd5-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I finished … · I'm still working on … · I'm waiting on … · I need … from … by …",
        items: [
          { q: 'Hôm qua mình làm xong trang giá.', hint: 'finish, price', answers: ['I finished the price page yesterday.', 'Yesterday I finished the price page.', 'Yesterday, I finished the pricing page.', 'I finished the pricing page yesterday.', 'I completed the price page yesterday.'], why: 'Có yesterday: **finished**' },
          { q: 'Mình vẫn đang làm bản đồ.', hint: 'still', answers: ["I'm still working on the map.", "I'm still doing the map.", "I'm still making the map."], why: "**I'm still working on** …" },
          { q: 'Mình đang chờ ảnh từ Gavin.', hint: 'wait', answers: ["I'm waiting on the photos from Gavin.", "I'm waiting for the photos from Gavin.", "I'm waiting on photos from Gavin.", "I'm waiting for photos from Gavin.", "I'm waiting for Gavin's photos.", "I'm waiting on Gavin's photos.", "I'm waiting for the pictures from Gavin.", "I'm waiting on the pictures from Gavin."], why: 'waiting **on / for**' },
          { q: 'Mình không có quyền vào thư mục đó.', hint: 'access', answers: ["I don't have access to that folder.", "I can't access that folder.", "I don't have access to the folder.", "I can't access the folder.", "I haven't got access to that folder.", 'I have no access to that folder.'], why: 'access **to** that folder' },
          { q: 'Chưa có danh sách thì mình chưa bắt đầu được.', hint: "can't, until", answers: ["I can't start until I get the list.", "I can't start until I have the list.", "I can't begin until I get the list.", "I can't begin until I have the list.", "I can't start without the list."], why: "can't … **until** + hiện tại" },
          { q: 'Mình đang kịp tiến độ để xong trước hết thứ Sáu.', hint: 'track, by', answers: ["I'm on track to finish by Friday.", "I'm on track to finish it by Friday.", "I'm on track to be done by Friday.", "I'm on track to get it done by Friday."], why: '**on track to** + V + **by**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Yesterday I finish the form.~~ → **Yesterday I finished the form.**',
          '~~I have finished it yesterday.~~ → **I finished it yesterday.** hoặc **I\'ve finished it.**',
          '~~I stuck.~~ → **I\'m stuck.**',
          '~~I will try my best.~~ khi được hỏi hạn → **I\'ll have it ready by Thursday.** Nói ngày thì người khác mới xếp việc được.',
          '~~I can\'t start until I will get the photos.~~ → **I can\'t start until I get the photos.**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd5-tu-noi',
    kind: 'speaking',
    title: 'Năm câu trưởng nhóm hay hỏi & cập nhật 45 giây',
    goal: 'Đáp ngay 5 câu hỏi về tiến độ, rồi nói trọn phần cập nhật của mình trong 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Sản phẩm hôm nay: **một bản cập nhật 45 giây** về việc thật của bạn, đi làm hay đi học đều được.', 'Bỏ tên khách, số tiền, mã nội bộ khi ghi âm để luyện.'] },
      { t: 'h', text: '1. Năm câu hỏi về tiến độ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp **ngắn và có thông tin**.' },
      {
        t: 'listen',
        id: 'lhd5-hoi-bat-ngo',
        title: 'Five quick questions from the team lead',
        note: 'Câu trả lời tốt có tên, có ngày hoặc có con số.',
        lines: [
          { who: '1', voice: 'uk-nu', text: 'Is the booking form finished?', vi: 'Biểu mẫu đặt bàn xong chưa?' },
          { who: '2', voice: 'uk-nu', text: "What's holding you up?", vi: 'Bạn đang vướng gì?' },
          { who: '3', voice: 'uk-nu', text: 'Who do you need it from?', vi: 'Bạn cần cái đó từ ai?' },
          { who: '4', voice: 'uk-nu', text: 'Are we still okay for Friday?', vi: 'Thứ Sáu vẫn kịp chứ?' },
          { who: '5', voice: 'uk-nu', text: 'Is there anything I can do to help?', vi: 'Tôi giúp được gì không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd5-dap-nao',
        title: 'Lời đáp nào có ích nhất? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['I am working very hard on it every day.', 'Almost. Only the email part is left.', 'The form is on the website.'], correct: 1, why: 'almost + **còn thiếu gì**.' },
          { q: 'Câu số 2', options: ["I don't have access to the server yet.", 'I am holding my phone right now.', 'Up to now, everything was very long.'], correct: 0, why: "**What's holding you up?** = cái gì làm bạn chậm lại." },
          { q: 'Câu số 3', options: ['I need it very much, really.', 'From last Monday until today, I think.', 'From Gavin. I asked him today.'], correct: 2, why: '**Who** thì đáp bằng tên người, kèm việc bạn đã làm.' },
          { q: 'Câu số 4', options: ['Friday is my favorite day.', "It's tight. Monday is safer.", 'I will try my best, I promise you.'], correct: 1, why: '**tight** = sát nút. Nói thật kèm ngày khác thì tốt hơn lời hứa chung.' },
          { q: 'Câu số 5', options: ['Yes. Could you call the client?', 'No, I can never do anything here.', 'You can do it if you believe in yourself.'], correct: 0, why: 'Được hỏi thì xin **một việc cụ thể**.' },
        ],
      },
      { t: 'h', text: '2. Cập nhật 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn câu là đủ',
        steps: [
          { label: 'Xong', sub: 'Yesterday I finished …' },
          { label: 'Đang', sub: "Today I'm still working on …" },
          { label: 'Vướng', sub: "I can't … until …" },
          { label: 'Cần', sub: 'I need … from … by …' },
        ],
      },
      {
        t: 'dialogue',
        title: 'Diễm báo việc hôm sau',
        lines: [
          { who: 'Hazel', role: 'c', text: 'Diễm, how did the map go?', vi: 'Diễm, bản đồ sao rồi?' },
          { who: 'Diễm', role: 'a', text: 'Good, thanks. Gavin gave me access, so I finished the map yesterday. It works on my phone and on my laptop.', vi: 'Tốt ạ, cảm ơn chị. Gavin cho em quyền vào nên hôm qua em làm xong bản đồ. Nó chạy được trên điện thoại và máy tính của em.' },
          { who: 'Diễm', role: 'a', text: "Today I'm working on the opening hours. I can't finish until I know the holiday times.", vi: 'Hôm nay em làm phần giờ mở cửa. Chưa biết giờ ngày lễ thì em chưa xong được.' },
          { who: 'Hazel', role: 'c', text: 'When do you need them?', vi: 'Bạn cần lúc nào?' },
          { who: 'Diễm', role: 'a', text: "I need them from the client by Wednesday. If they're late, I'll leave a space and move on to the photos.", vi: 'Em cần khách gửi trước hết thứ Tư. Nếu họ trễ thì em để trống chỗ đó rồi làm sang phần ảnh.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd5-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Give your update in about 45 seconds. What did you finish? What are you working on? What is blocking you?',
          'You are two days behind. Tell your team lead, and say what you need.',
          'Think of a time when you waited for someone at work or school. What did you need, and who did you ask?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: viết cùng nội dung vào khung chat' },
      {
        t: 'examples',
        items: [
          { en: 'Done: booking form. Today: emails. Blocked: waiting on the final text.', vi: 'Xong: biểu mẫu đặt bàn. Hôm nay: email. Vướng: chờ nội dung cuối.' },
          { en: "I'm a day behind on the map. New date: Thursday.", vi: 'Mình trễ một ngày ở phần bản đồ. Ngày mới: thứ Năm.' },
          { en: 'Nothing is blocking me today.', vi: 'Hôm nay mình không vướng gì.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd5-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 5',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn chặng 1.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd5-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hôm qua bạn làm xong trang chủ:', options: ['I have finished the home page yesterday.', 'I finished the home page yesterday.', 'I finish the home page yesterday.'], correct: 1, why: 'yesterday → quá khứ đơn' },
          { q: 'Bạn không làm tiếp được vì trang thử đang sập:', options: ["I'm blocked. The test site is down.", 'I blocked. The test site is falling.', "I'm blocking. The test site is under."], correct: 0, why: "I'**m** blocked; site is **down**" },
          { q: 'Bạn không mở được thư mục chung vì chưa được cấp quyền:', options: ["I don't have access in the shared folder.", "I don't access to the shared folder.", "I don't have access to the shared folder."], correct: 2, why: 'have access **to**' },
          { q: 'Chưa có logo thì chưa in được:', options: ["I can't print it until I get the logo.", "I can't print it until I will get the logo.", "I can print it until I don't get the logo."], correct: 0, why: '**until** + hiện tại đơn' },
          { q: '(Ôn Ngày 4) Máy nghe "sixty", bạn nói "sixteen":', options: ['I say sixteen, no sixty.', 'I meant sixty, not sixteen.', 'I said sixteen, not sixty.'], correct: 2, why: 'I **said** A, **not** B' },
          { q: '(Ôn Ngày 3) Dặn máy hỏi trước khi gửi:', options: ['Check me with before you send it.', 'Check with me before you send it.', 'Check with me before you will send it.'], correct: 1, why: 'check **with me before you send**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd5-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "I'm still working ___ the search page.", hint: 'giới từ', answers: ['on'], why: 'working **on**' },
          { q: 'Yesterday I ___ all the buttons. (test)', hint: 'quá khứ', answers: ['tested'], why: 'tested, đọc /ˈtestɪd/' },
          { q: "I'm on ___ to finish by Friday.", hint: 'kịp tiến độ', answers: ['track', 'course', 'schedule'], why: 'on **track**' },
          { q: 'I need the photos ___ Gavin by noon.', hint: 'từ', answers: ['from'], why: 'need … **from** …' },
          { q: "(Ôn Ngày 3) How far ___ are you with the report?", hint: 'tiến độ', answers: ['along'], why: 'how far **along**' },
          { q: '(Ôn Ngày 2) Change "Monday" ___ "Tuesday" in the title.', hint: 'giới từ', answers: ['to', 'into'], why: 'change A **to** B' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd5-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Mình không vướng gì.', hint: 'block', answers: ['Nothing is blocking me.', "Nothing's blocking me.", 'No blockers.', "I'm not blocked.", 'I have no blockers.', "I don't have any blockers.", "I'm not blocked by anything."] },
          { q: 'Mình trễ một ngày.', hint: 'behind', answers: ["I'm a day behind.", "I'm one day behind.", "I'm a day behind schedule.", "I'm one day behind schedule.", "I'm a day late.", "I'm one day late."] },
          { q: 'Việc đó lâu hơn mình tưởng.', hint: 'take, expect', answers: ['It took longer than I expected.', 'It took longer than expected.', 'It took longer than I thought.', 'That took longer than I expected.', 'It took more time than I expected.', 'That took longer than I thought.', 'It took me longer than I expected.', 'It took more time than I thought.'] },
          { q: 'Có ai giúp mình trang này được không?', hint: 'someone, with', answers: ['Can someone help me with this page?', 'Could someone help me with this page?', 'Can anyone help me with this page?', 'Could anyone help me with this page?', 'Can somebody help me with this page?', 'Can anybody help me with this page?'] },
          { q: '(Ôn Ngày 4) Nhắc lại cho mình nghe.', hint: 'say, back', answers: ['Say it back to me.', 'Say that back to me.', 'Repeat it back to me.', 'Repeat that back to me.', 'Repeat it to me.', 'Say it again.', 'Read it back to me.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd5-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Xong', spell: 'I tested the home page and found two small bugs.', answer: 'I tested the home page and found two small bugs.', alt: ['I tested the home page and found 2 small bugs.'] },
          { label: 'Đang', spell: "The design is done, but I'm still working on the text.", answer: "The design is done, but I'm still working on the text.", alt: ['The design is done, but I am still working on the text.'] },
          { label: 'Chặn', spell: "I can't start until I get the photos.", answer: "I can't start until I get the photos.", alt: ['I cannot start until I get the photos.'] },
          { label: 'Cần', spell: 'I need the logo from the client by Wednesday.', answer: 'I need the logo from the client by Wednesday.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 6: **hỏi lại khi chưa hiểu**. Nghe rõ từng chữ mà vẫn không hiểu ý thì hỏi thế nào cho đúng chỗ.'] },
    ],
  },
];
