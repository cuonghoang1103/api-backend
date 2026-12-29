/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 3: dừng, làm lại, hỏi tiến độ. Điều khiển một việc đang chạy.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd3-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_3: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd3-nghe',
    kind: 'listening',
    title: 'Nghe: nhầm thư mục rồi!',
    goal: 'Nghe một việc đang chạy sai, biết nó dừng ở đâu, lùi lại thế nào và chạy tiếp ra sao.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: bảo máy sửa hai chỗ trong một email và giữ nguyên phần còn lại, trong **20 giây**.',
          'Hôm nay bạn **dừng ngay, lùi lại, hỏi tới đâu rồi** và cho chạy tiếp.',
          'Bạn cũng dặn trước được: **hỏi mình rồi hãy làm**.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['file-folder', 'stop-sign', 'counterclockwise-arrows-button', 'hourglass-not-done'],
        caption: '**Diễm** nhờ **trợ lý** đổi tên hơn một trăm tấm ảnh rồi đi pha trà. Vài phút sau cô nhìn lại màn hình.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, tìm **ba con số**. **Lượt 2**: **1×**, kể lại: sai ở đâu, sửa thế nào. **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd3-nghe-canh',
        title: 'Stop right there',
        note: 'Diễm dặn trợ lý điều gì trước khi chạy lại?',
        lines: [
          { who: 'Diễm', voice: 'us-nu', text: 'How far along are you?', vi: 'Tới đâu rồi?' },
          { who: 'Assistant', voice: 'us-nam', text: 'About half done. I have changed sixty of one hundred and twenty names.', vi: 'Khoảng một nửa. Tôi đã đổi sáu mươi trong một trăm hai mươi tên.' },
          { who: 'Diễm', voice: 'us-nu', text: "Wait. Stop right there! That's the wrong folder.", vi: 'Khoan. Dừng ngay! Nhầm thư mục rồi.' },
          { who: 'Assistant', voice: 'us-nam', text: 'I have stopped. The other sixty files are the same as before.', vi: 'Tôi đã dừng. Sáu mươi tệp còn lại vẫn như cũ.' },
          { who: 'Diễm', voice: 'us-nu', text: 'OK. Undo that, please. Put the old names back.', vi: 'Được. Hoàn tác đi. Trả lại tên cũ.' },
          { who: 'Assistant', voice: 'us-nam', text: 'Done. All the old names are back.', vi: 'Xong. Mọi tên cũ đã trở lại.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Phew. Now do the same thing in the folder called "website". But check with me before you change anything.', vi: 'Hú vía. Giờ làm y như vậy ở thư mục tên là "website". Nhưng hỏi mình trước khi đổi bất cứ thứ gì.' },
          { who: 'Assistant', voice: 'us-nam', text: 'There are forty photos in "website". Should I start?', vi: 'Trong "website" có bốn mươi tấm ảnh. Tôi bắt đầu nhé?' },
          { who: 'Diễm', voice: 'us-nu', text: 'Yes, go ahead. How long will it take?', vi: 'Ừ, làm đi. Mất bao lâu?' },
          { who: 'Assistant', voice: 'us-nam', text: 'About a minute.', vi: 'Khoảng một phút.' },
          { who: 'Diễm', voice: 'us-nu', text: "Good. Let me know when you're done. I'm staying right here this time.", vi: 'Tốt. Xong thì báo mình. Lần này mình ngồi đây luôn.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd3-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Khi Diễm hỏi, việc đã làm được bao nhiêu?', options: ['Chưa bắt đầu', 'Khoảng một nửa', 'Gần xong hết rồi', 'Mới được vài tệp'], correct: 1, why: '"**About half done**." Sáu mươi trên một trăm hai mươi.' },
          { q: 'Vì sao cô bảo dừng?', options: ['Đang đổi nhầm thư mục', 'Máy chạy chậm quá', 'Tên mới quá dài', 'Cô phải ra ngoài gấp'], correct: 0, why: '"That\'s **the wrong folder**."' },
          { q: 'Sau khi dừng, cô yêu cầu gì?', options: ['Xoá hết ảnh', 'Chạy nốt phần còn lại', 'Tắt máy đi', 'Trả lại tên cũ'], correct: 3, why: '"**Undo that**, please. **Put the old names back**."' },
          { q: 'Cô dặn gì trước khi chạy lần hai?', options: ['Làm thật nhanh', 'Đừng nói gì cả', 'Hỏi cô trước khi đổi', 'Đổi cả hai thư mục'], correct: 2, why: '"**Check with me before** you change anything."' },
          { q: 'Thư mục đúng có bao nhiêu ảnh?', options: ['Bốn mươi', 'Mười bốn', 'Sáu mươi', 'Một trăm hai mươi'], correct: 0, why: '"There are **forty** photos." forty nhấn âm đầu, fourteen nhấn âm sau.' },
        ],
      },
      { t: 'h', text: '2. Ba nút bằng lời' },
      {
        t: 'table',
        head: ['Bạn cần', 'Nói', 'Khác nhau chỗ nào'],
        rows: [
          ['Dừng ngay', 'Stop. / Stop right there.', 'Ngắn, to, nói đầu tiên'],
          ['Tạm dừng', 'Pause that. / Hold off for now.', 'Còn làm tiếp sau'],
          ['Bỏ hẳn', 'Cancel that.', 'Không làm việc này nữa'],
          ['Lùi lại', 'Undo that.', 'Trả về như trước khi làm'],
          ['Chạy tiếp', 'Pick up where you left off.', 'Từ chỗ đang dở, không từ đầu'],
        ],
        caption: 'Không phải việc nào cũng hoàn tác được: đã gửi, đã trả tiền, đã xoá hẳn thì thường không lùi lại được. Những việc đó nên dặn **hỏi trước**.',
      },
      {
        t: 'dictation',
        id: 'lhd3-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Tiến độ', spell: 'How far along are you?', answer: 'How far along are you?' },
          { label: 'Dừng', spell: "Stop right there! That's the wrong folder.", answer: "Stop right there! That's the wrong folder.", alt: ["Stop right there. That's the wrong folder.", 'Stop right there. That is the wrong folder.'] },
          { label: 'Hỏi trước', spell: 'Check with me before you change anything.', answer: 'Check with me before you change anything.' },
          { label: 'Báo xong', spell: "Let me know when you're done.", answer: "Let me know when you're done.", alt: ['Let me know when you are done.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd3-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: dừng, lùi, chạy tiếp',
    goal: 'Nói trôi 12 cụm điều khiển, bật ra được câu dừng không cần nghĩ.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Câu dừng phải **bật ra ngay**. Nói "Stop!" trước, giải thích sau.', 'Mấy câu này cũng dùng với người đang chia sẻ màn hình, chỉ cần nói nhẹ giọng hơn.'] },
      { t: 'h', text: '1. Mười hai cụm điều khiển' },
      {
        t: 'vocab',
        items: [
          { w: 'Stop right there.', pos: 'câu', ipa: '/ˌstɑːp ˌraɪt ˈðer/', vi: 'Dừng ngay ở đó.', ex: 'Stop right there. Go back to the second photo.', exVi: 'Dừng ngay ở đó. Quay lại tấm thứ hai.', more: 'Với người thì thêm sorry: Sorry, could you stop there for a second?' },
          { w: 'Undo that.', pos: 'câu', ipa: '/ˌʌnˈduː ˌðæt/', vi: 'Hoàn tác đi.', ex: "Oops, that's wrong. Undo that.", exVi: 'Ối, sai rồi. Hoàn tác đi.', more: 'undo, undid, undone. Trái nghĩa: redo.' },
          { w: 'Put it back the way it was.', pos: 'câu', ipa: '/ˌpʊt ɪt ˌbæk ðə ˈweɪ ɪt ˌwʌz/', vi: 'Trả lại như cũ.', ex: 'I liked the old color. Put it back the way it was.', exVi: 'Mình thích màu cũ. Trả lại như cũ đi.' },
          { w: 'How far along are you?', pos: 'câu', ipa: '/haʊ ˌfɑːr əˌlɔːŋ ˈɑːr ju/', vi: 'Tới đâu rồi?', ex: 'How far along are you? I have a call in ten minutes.', exVi: 'Tới đâu rồi? Mười phút nữa mình có cuộc gọi.', more: 'Hỏi người thì thêm việc: How far along are you **with the report**? Đứng một mình, câu này cũng dùng để hỏi thai được mấy tháng.' },
          { w: 'How much longer will it take?', pos: 'câu', ipa: '/haʊ mʌtʃ ˈlɔːŋɡər wɪl ɪt ˌteɪk/', vi: 'Còn bao lâu nữa?', ex: "It's been five minutes. How much longer will it take?", exVi: 'Năm phút rồi. Còn bao lâu nữa?', more: 'How long = mất bao lâu tất cả. How much **longer** = còn bao lâu nữa.' },
          { w: "Let me know when you're done.", pos: 'câu', ipa: '/ˌlet mi ˈnoʊ wen jər ˌdʌn/', vi: 'Xong thì báo mình.', ex: "Start the download, and let me know when you're done.", exVi: 'Bắt đầu tải đi, xong thì báo mình.', more: "when **you're** done, không nói ~~when you will be done~~." },
          { w: 'Check with me before you …', pos: 'mẫu', ipa: '/ˈtʃek wɪð ˌmiː bɪˌfɔːr jə/', vi: 'Hỏi mình trước khi bạn…', ex: 'Check with me before you delete anything.', exVi: 'Hỏi mình trước khi bạn xoá bất cứ thứ gì.', more: 'check **with** someone = hỏi ý ai. check something = kiểm tra thứ gì.' },
          { w: 'Pick up where you left off.', pos: 'câu', ipa: '/ˌpɪk ˈʌp wer jə ˌleft ˈɔːf/', vi: 'Làm tiếp từ chỗ đang dở.', ex: "I'm back. Pick up where you left off.", exVi: 'Mình quay lại rồi. Làm tiếp từ chỗ đang dở.' },
          { w: 'Skip that one.', pos: 'câu', ipa: '/ˌskɪp ˈðæt ˌwʌn/', vi: 'Bỏ qua cái đó.', ex: "Skip that one. It's too dark.", exVi: 'Bỏ qua tấm đó. Tối quá.' },
          { w: 'Hold off for now.', pos: 'câu', ipa: '/ˌhoʊld ˈɔːf fər ˌnaʊ/', vi: 'Tạm khoan đã.', ex: 'Hold off for now. I need to ask Hazel first.', exVi: 'Tạm khoan đã. Mình cần hỏi Hazel trước.', more: 'hold off **on** something: hold off on the update.' },
          { w: 'Never mind.', pos: 'câu', ipa: '/ˌnevər ˈmaɪnd/', vi: 'Thôi, khỏi.', ex: "Never mind. I'll do it myself.", exVi: 'Thôi, khỏi. Mình tự làm.', more: 'Với người thì nói nhẹ giọng, kẻo nghe như dỗi.' },
          { w: 'Do the same thing for …', pos: 'mẫu', ipa: '/ˌduː ðə ˌseɪm ˈθɪŋ fər/', vi: 'Làm y như vậy với…', ex: 'Perfect. Do the same thing for the other two pages.', exVi: 'Chuẩn rồi. Làm y như vậy với hai trang kia.', more: 'the **same**: luôn có the.' },
        ],
      },
      { t: 'h', text: '2. Hỏi tiến độ, nghe câu trả lời' },
      {
        t: 'table',
        head: ['Bạn hỏi', 'Bạn có thể nghe', 'Nghĩa là'],
        rows: [
          ['How far along are you?', "I'm about halfway through.", 'khoảng một nửa'],
          ['How much longer?', 'Two more minutes.', 'hai phút nữa'],
          ['How many are left?', 'There are ten left.', 'còn mười cái'],
          ['Is it done yet?', 'Almost. / Not quite.', 'gần xong / chưa hẳn'],
          ['Did it work?', 'Two of them failed.', 'hai cái không được'],
        ],
        caption: 'Câu cuối đáng hỏi nhất. "Done" chỉ nói là đã chạy xong, chưa chắc đã đúng.',
      },
      {
        t: 'phatam',
        id: 'lhd3-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: câu dừng ngắn và chắc; câu hỏi có từ để hỏi thì **xuống giọng** ở cuối.',
        items: [
          { text: 'Stop right there.', ipa: 'stɑːp raɪt ðer', vi: 'stop: /st/ liền, đừng thêm "ờ" ở đầu' },
          { text: 'How far along are you?', ipa: 'haʊ fɑːr əlɔːŋ ɑːr ju', vi: 'far‿along nối liền' },
          { text: "Let me know when you're done.", ipa: 'let mi noʊ wen jər dʌn', vi: "you're đọc nhẹ /jər/" },
          { text: 'Check with me before you start.', ipa: 'tʃek wɪð mi bɪfɔːr jə stɑːrt', vi: 'sức vào check và start' },
          { text: 'Pick up where you left off.', ipa: 'pɪk ʌp wer jə left ɔːf', vi: 'pick‿up, left‿off đều nối liền' },
          { text: 'Skip that one.', ipa: 'skɪp ðæt wʌn', vi: 'skip: /sk/ liền, môi khép ở /p/' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Check with me before you + V …',
            vi: 'Đặt rào trước việc khó lùi lại.',
            examples: [
              { en: 'Check with me before you send it.', vi: 'Hỏi mình trước khi gửi.' },
              { en: 'Check with me before you pay for anything.', vi: 'Hỏi mình trước khi trả tiền bất cứ thứ gì.' },
              { en: 'Check with me before you restart the computer.', vi: 'Hỏi mình trước khi khởi động lại máy.' },
            ],
          },
          {
            formula: 'Let me know when / if + câu ở hiện tại.',
            vi: 'when = chắc sẽ xảy ra; if = có thể xảy ra.',
            examples: [
              { en: 'Let me know when the file is ready.', vi: 'Tệp xong thì báo mình.' },
              { en: 'Let me know if anything goes wrong.', vi: 'Có gì trục trặc thì báo mình.' },
              { en: 'Let me know if Hazel calls.', vi: 'Hazel có gọi thì báo mình.' },
            ],
          },
          {
            formula: 'Do the same thing for + danh từ, but …',
            vi: 'Lặp lại việc cũ, chỉ nói chỗ khác.',
            examples: [
              { en: 'Do the same thing for page three, but use the blue one.', vi: 'Làm y như vậy với trang ba, nhưng dùng cái màu xanh.' },
              { en: 'Do the same thing for the other folder.', vi: 'Làm y như vậy với thư mục kia.' },
              { en: 'Do the same thing for all of them, but skip the first one.', vi: 'Làm y như vậy với tất cả, nhưng bỏ qua cái đầu.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd3-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "Check with me before you … · Let me know when / if … · Do the same thing for …",
        items: [
          { q: 'Hỏi mình trước khi xoá.', hint: 'check with', answers: ['Check with me before you delete it.', 'Check with me before you delete anything.', 'Check with me before deleting it.', 'Check with me before deleting anything.', 'Ask me before you delete it.', 'Ask me before you delete anything.', 'Check with me before you delete.', 'Ask me before deleting it.', 'Ask me before deleting anything.'], why: 'check **with** me **before you** + V' },
          { q: 'Còn bao lâu nữa?', hint: 'longer', answers: ['How much longer will it take?', 'How much longer?', 'How much longer is it going to take?', 'How much more time will it take?', 'How much longer does it take?', 'How much more time do you need?'], why: 'how much **longer**' },
          { q: 'Có lỗi thì báo mình.', hint: 'if, error', answers: ["Let me know if there's an error.", 'Let me know if there are any errors.', "Let me know if there's a problem.", 'Let me know if there is any error.', 'Let me know if you get an error.', 'Tell me if there is an error.', 'Let me know if you see an error.', "Let me know if there's any problem.", "Tell me if there's a problem."], why: 'Lỗi chưa chắc có: **if**' },
          { q: 'Làm y như vậy với tệp này.', hint: 'same', answers: ['Do the same thing for this file.', 'Do the same for this file.', 'Do the same thing with this file.', 'Do the same with this file.', 'Do the same thing to this file.'], why: '**the** same thing' },
          { q: 'Trả lại như cũ.', hint: 'way', answers: ['Put it back the way it was.', 'Put it back.', 'Put it back like it was.', 'Put it back how it was.', 'Put that back the way it was.', 'Change it back.', 'Change it back to the way it was.'], why: 'the way it **was**' },
          { q: 'Mình quay lại rồi. Làm tiếp từ chỗ đang dở.', hint: 'pick up', answers: ["I'm back. Pick up where you left off.", "I'm back, pick up where you left off.", "I'm back. Continue where you left off.", "I'm back. Continue from where you left off.", "I'm back. Pick up from where you left off."], why: 'where you **left off**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~How far are you?~~ khi hỏi tiến độ → **How far along are you?** Câu kia hỏi khoảng cách.',
          '~~Do same thing for this.~~ → **Do the same thing for this.**',
          '~~Tell me when you will finish.~~ khi dặn báo lại → **Let me know when you\'re done.** Câu kia nghĩa là "nói tôi biết bao giờ bạn xong".',
          '~~Check me before you send.~~ → **Check with me before you send it.**',
          'Nghe "Done" xong đừng tin ngay. Mở ra xem một hai cái đã.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd3-tu-noi',
    kind: 'speaking',
    title: 'Phản xạ dừng & giao một việc dài',
    goal: 'Phản ứng ngay với 5 báo cáo của trợ lý, rồi giao một việc dài có rào chắn trong 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Việc hôm nay: **giao một việc dài** (đổi tên ảnh, dọn thư mục, tải tài liệu) mà vẫn kiểm soát được.', 'Lần đầu giao thì cho làm thử **một cái**, xem đúng rồi mới cho làm hết.'] },
      { t: 'h', text: '1. Năm báo cáo' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, phản ứng **trong hai giây**.' },
      {
        t: 'listen',
        id: 'lhd3-hoi-bat-ngo',
        title: 'Five updates from your assistant',
        note: 'Có câu phải chặn ngay.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'I am deleting the folder called "client photos".', vi: 'Tôi đang xoá thư mục tên là "client photos".' },
          { who: '2', voice: 'us-nam', text: 'I am halfway through. Would you like me to continue?', vi: 'Tôi làm được một nửa rồi. Bạn muốn tôi làm tiếp không?' },
          { who: '3', voice: 'us-nam', text: 'I finished, but three files did not open.', vi: 'Tôi làm xong rồi, nhưng có ba tệp không mở được.' },
          { who: '4', voice: 'us-nam', text: 'This will cost twelve dollars. Should I pay now?', vi: 'Cái này mất mười hai đô. Tôi trả tiền luôn nhé?' },
          { who: '5', voice: 'us-nam', text: 'The first page is done. What about the others?', vi: 'Trang đầu xong rồi. Còn mấy trang kia?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd3-dap-nao',
        title: 'Phản ứng nào đúng lúc? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Let me know when you are done.', "Stop! Don't delete that.", 'Which photos do you like best?'], correct: 1, why: 'Việc khó lùi lại: **Stop!** trước, nói lý do sau.' },
          { q: 'Câu số 2', options: ['Yes, keep going.', 'Yes, I am halfway, too.', 'No, I would like some tea.'], correct: 0, why: 'keep going = cứ làm tiếp.' },
          { q: 'Câu số 3', options: ['Great, close everything and stop now.', 'Three is a lucky number for me.', 'Which ones? Read me their names.'], correct: 2, why: 'Hỏi **cái nào** để còn xử lý.' },
          { q: 'Câu số 4', options: ["Hold off for now. I'll check the price.", 'Twelve dollars is about a pizza.', 'You paid for it last month, right?'], correct: 0, why: 'Việc có tiền thì tạm dừng, tự xem lại.' },
          { q: 'Câu số 5', options: ['The others are at home today.', 'What about it? I do not know.', 'Do the same thing for the rest.'], correct: 2, why: '**the rest** = phần còn lại.' },
        ],
      },
      { t: 'h', text: '2. Giao một việc dài' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm câu',
        steps: [
          { label: 'Việc', sub: 'Rename all the photos in …' },
          { label: 'Làm thử', sub: 'Do the first one and show me.' },
          { label: 'Rào', sub: 'Check with me before you …' },
          { label: 'Cho chạy', sub: 'Good. Do the same thing for the rest.' },
          { label: 'Báo lại', sub: "Let me know when you're done, or if …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Diễm dọn thư mục tải về',
        lines: [
          { who: 'Diễm', role: 'a', text: 'My downloads folder is a mess. Find all the files I have not opened since January.', vi: 'Thư mục tải về của mình bừa quá. Tìm hết các tệp mình chưa mở từ tháng Một tới giờ.' },
          { who: 'Assistant', role: 'b', text: 'I found eighty-four files.', vi: 'Tôi tìm thấy tám mươi tư tệp.' },
          { who: 'Diễm', role: 'a', text: "Don't delete them. Move them to a new folder called \"old\". Do the first five and stop there.", vi: 'Đừng xoá. Chuyển chúng vào một thư mục mới tên là "old". Làm năm cái đầu rồi dừng.' },
          { who: 'Assistant', role: 'b', text: 'Done. Five files are in "old".', vi: 'Xong. Có năm tệp trong "old".' },
          { who: 'Diễm', role: 'a', text: "Let me look. Yes, that's right. Do the same thing for the rest, but skip anything with \"tax\" in the name. Let me know if anything goes wrong.", vi: 'Để mình xem. Ừ, đúng rồi. Làm y như vậy với phần còn lại, nhưng bỏ qua cái nào có chữ "tax" trong tên. Có gì trục trặc thì báo mình.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd3-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Give your assistant a long job, like cleaning up a folder. Ask it to try one first, and to check with you before it deletes anything.',
          'Your assistant is doing the wrong thing. Stop it, undo it, and say what you want instead.',
          'What jobs would you never give to an assistant without checking? Why?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: cùng ý đó, nói với đồng nghiệp' },
      {
        t: 'examples',
        items: [
          { en: 'Sorry, could you stop there for a second?', vi: 'Xin lỗi, bạn dừng ở đó một chút được không?' },
          { en: 'How far along are you with the test page?', vi: 'Trang thử bạn làm tới đâu rồi?' },
          { en: 'Could you check with me before you publish it?', vi: 'Bạn hỏi mình trước khi đăng nhé?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd3-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 3',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1 và Ngày 2.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd3-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hỏi máy làm tới đâu rồi:', options: ['How far along are you?', 'How long along are you?', 'How far away are you now?'], correct: 0, why: 'How **far along** = tiến độ' },
          { q: 'Dặn báo lại lúc xong:', options: ["Let me know when you'll be done.", 'Let me to know when you done.', "Let me know when you're done."], correct: 2, why: "when **you're done**: hiện tại" },
          { q: 'Bạn vừa lỡ tay xoá một dòng:', options: ['Skip that one.', 'Undo that.', 'Go ahead.'], correct: 1, why: '**Undo** = hoàn tác' },
          { q: 'Bạn chưa quyết, muốn tạm dừng:', options: ['Hold off for now.', 'Hold on it forever.', 'Hold up the now.'], correct: 0, why: 'hold **off** = khoan làm' },
          { q: '(Ôn Ngày 2) Chữ "cheap" phải thành "low-cost":', options: ['Replace low-cost with cheap.', 'Replace cheap to low-cost.', 'Replace cheap with low-cost.'], correct: 2, why: 'replace cũ **with** mới' },
          { q: '(Ôn Ngày 1) Mở bức ảnh Gavin gửi:', options: ['Open the photo Gavin sent it.', 'Open the photo Gavin sent.', 'Open the photo sent Gavin.'], correct: 1, why: 'the photo **Gavin sent**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd3-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'Do ___ same thing for page four.', hint: 'mạo từ', answers: ['the'], why: '**the** same' },
          { q: 'Check ___ me before you buy it.', hint: 'giới từ', answers: ['with'], why: 'check **with** someone' },
          { q: 'How ___ longer will it take?', hint: 'còn bao lâu nữa', answers: ['much'], why: 'how **much** longer' },
          { q: 'Pick up where you left ___.', hint: 'chỗ đang dở', answers: ['off'], why: 'left **off**' },
          { q: '(Ôn Ngày 2) Fix the title, but leave the rest ___ it is.', hint: 'nguyên như', answers: ['as', 'how', 'the way'], why: '**as** it is' },
          { q: "(Ôn Ngày 2) Don't send it ___. I need to add a photo.", hint: 'khoan', answers: ['yet', 'now', 'right now'], why: "Don't … **yet**" },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd3-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Bỏ qua cái đó.', hint: 'skip', answers: ['Skip that one.', 'Skip that.', 'Skip it.', 'Skip this one.'] },
          { q: 'Dừng ngay ở đó.', hint: 'right', answers: ['Stop right there.', 'Stop there.', 'Stop right now.', 'Stop there right now.'] },
          { q: 'Hỏi mình trước khi gửi.', hint: 'check with', answers: ['Check with me before you send it.', 'Check with me before sending it.', 'Ask me before you send it.', 'Ask me before sending it.', 'Check with me before you send anything.', 'Check with me before you send.', 'Ask me before you send anything.'] },
          { q: 'Tệp xong thì báo mình.', hint: 'let me know, ready', answers: ['Let me know when the file is ready.', "Let me know when the file's ready.", 'Let me know when the file is done.', 'Tell me when the file is ready.', 'Let me know when the file is finished.', "Tell me when the file's ready."] },
          { q: '(Ôn Ngày 1) Nhắc mình thử trang lúc ba giờ.', hint: 'remind, test', answers: ['Remind me to test the page at three.', "Remind me to test the page at three o'clock.", 'Remind me at three to test the page.', 'Remind me to test the page at 3.', "Remind me to test the page at 3 o'clock."] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd3-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Rào', spell: 'Check with me before you pay for anything.', answer: 'Check with me before you pay for anything.' },
          { label: 'Báo', spell: 'Let me know if anything goes wrong.', answer: 'Let me know if anything goes wrong.' },
          { label: 'Lặp', spell: 'Do the same thing for the rest.', answer: 'Do the same thing for the rest.' },
          { label: 'Như cũ', spell: 'Put it back the way it was.', answer: 'Put it back the way it was.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 4: **nói lại khi máy hiểu sai**, rồi kiểm tra chặng 1. Tối nay đọc to năm cặp số dễ nhầm: 13–30, 14–40, 15–50, 16–60, 18–80.'] },
    ],
  },
];
