/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 6: hỏi lại khi chưa hiểu. Ngắt nhẹ, chỉ đúng chỗ vướng, nói lại theo ý mình.
 * Giao tiếp Ngày 2 xử lý lúc không nghe kịp âm; ngày này là lúc nghe được chữ mà chưa hiểu ý, giữa cuộc họp.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `lhd6-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_6: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd6-nghe',
    kind: 'listening',
    title: 'Nghe: "soft launch" là gì?',
    goal: 'Nghe một người hỏi lại ba lần giữa cuộc họp và nhận ra mỗi lần hỏi chỗ nào.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: báo việc bốn câu trong **30 giây**: xong, đang, vướng, cần.',
          'Hôm nay bạn **ngắt nhẹ và hỏi đúng chỗ** mình chưa hiểu, rồi **nói lại theo ý mình** để kiểm.',
          'Gật đầu cho qua thì sau đó làm sai. Một câu hỏi lại tốn mười giây.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['raised-hand', 'thinking-face', 'speech-balloon', 'light-bulb'],
        caption: '**Hazel** nói về kế hoạch ra mắt trang đặt bàn. **Diễm** nghe rõ từng chữ mà vẫn chưa hiểu phải làm gì.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, đếm số câu hỏi của Diễm. **Lượt 2**: **1×**, ghi "soft launch" nghĩa là gì trong nhóm này. **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd6-nghe-canh',
        title: 'You lost me at "soft launch"',
        note: 'Cuối cùng, trước thứ Hai Diễm phải làm mấy việc?',
        lines: [
          { who: 'Hazel', voice: 'uk-nu', text: "So on Monday we'll do a soft launch, and the week after we'll roll it out to everyone.", vi: 'Vậy thứ Hai mình ra mắt thử, rồi tuần sau đó mở cho tất cả mọi người.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Sorry, Hazel, you lost me at "soft launch". What do you mean by that?', vi: 'Xin lỗi Hazel, tới chỗ "soft launch" thì em không theo được. Ý chị là gì ạ?' },
          { who: 'Hazel', voice: 'uk-nu', text: 'Good point. We open it for one restaurant first, and we watch what happens.', vi: 'Hỏi đúng lắm. Mình mở cho một quán trước, rồi xem thế nào.' },
          { who: 'Diễm', voice: 'us-nu', text: "So what you're saying is, only one restaurant can use it on Monday?", vi: 'Vậy ý chị là thứ Hai chỉ một quán dùng được thôi?' },
          { who: 'Hazel', voice: 'uk-nu', text: 'Exactly. The other nine come later, if all goes well.', vi: 'Đúng thế. Chín quán kia để sau, nếu mọi thứ ổn.' },
          { who: 'Diễm', voice: 'us-nu', text: 'And which part do you need from me?', vi: 'Thế chị cần phần nào ở em?' },
          { who: 'Hazel', voice: 'uk-nu', text: 'Two things. Hide the other nine on the list, and put a "new" sign on the home page.', vi: 'Hai việc. Ẩn chín quán kia khỏi danh sách, và gắn chữ "new" lên trang chủ.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Could you walk me through the first one? Do I delete them or just hide them?', vi: 'Chị nói kỹ hơn việc đầu được không? Em xoá hay chỉ ẩn thôi?' },
          { who: 'Hazel', voice: 'uk-nu', text: "Just hide them. We'll need them the week after.", vi: 'Chỉ ẩn thôi. Tuần sau đó mình cần tới.' },
          { who: 'Diễm', voice: 'us-nu', text: "Now I'm with you. Hide nine, add the sign, both before Monday.", vi: 'Giờ thì em hiểu rồi. Ẩn chín quán, gắn chữ, cả hai trước thứ Hai.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd6-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Trong nhóm này, "soft launch" là gì?', options: ['Mở cho mọi quán cùng lúc', 'Ăn trưa nhẹ với khách', 'Mở thử cho một quán', 'Dời ngày ra mắt lại'], correct: 2, why: '"We open it for **one restaurant first**."' },
          { q: 'Còn bao nhiêu quán mở sau?', options: ['Chín', 'Một', 'Mười', 'Năm'], correct: 0, why: '"**The other nine** come later." Tất cả là mười quán.' },
          { q: 'Diễm phải làm gì với chín quán kia?', options: ['Xoá hẳn đi', 'Gọi điện cho họ', 'Viết lại thực đơn của họ', 'Ẩn khỏi danh sách'], correct: 3, why: '"**Just hide them**. We\'ll need them the week after."' },
          { q: 'Vì sao Diễm hỏi "delete or hide"?', options: ['Cô nghe không rõ giọng Hazel', 'Hai cách ra kết quả khác nhau', 'Cô không muốn nhận thêm việc đó', 'Cô muốn nghỉ sớm'], correct: 1, why: 'Xoá thì tuần sau phải làm lại. Hỏi một câu là tránh được.' },
          { q: 'Câu cuối của Diễm có tác dụng gì?', options: ['Chốt lại cách cô hiểu', 'Xin thêm thời gian', 'Từ chối việc thứ hai', 'Chuyển sang chuyện khác'], correct: 0, why: 'Cô **nhắc lại việc và hạn**: hide nine, add the sign, before Monday.' },
        ],
      },
      { t: 'h', text: '2. Chưa hiểu cái gì thì hỏi câu đó' },
      {
        t: 'table',
        head: ['Bạn chưa hiểu', 'Hỏi', 'Đừng hỏi'],
        rows: [
          ['một từ', 'What do you mean by "soft launch"?', 'What?'],
          ['cả đoạn từ chỗ nào đó', 'You lost me at the second step.', "I don't understand anything."],
          ['cách làm', 'Could you walk me through it?', 'How?'],
          ['việc của mình', 'Which part do you need from me?', 'What should I do now?'],
          ['nhiều khả năng quá', 'Do I delete them or just hide them?', 'Is it okay?'],
        ],
        caption: 'Hỏi **A hay B** là cách nhanh nhất: người kia chỉ cần chọn, mà bạn cũng cho thấy mình đã nghĩ.',
      },
      {
        t: 'dictation',
        id: 'lhd6-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Hỏi nghĩa', spell: 'What do you mean by that?', answer: 'What do you mean by that?' },
          { label: 'Việc của mình', spell: 'Which part do you need from me?', answer: 'Which part do you need from me?' },
          { label: 'A hay B', spell: 'Do I delete them or just hide them?', answer: 'Do I delete them or just hide them?' },
          { label: 'Hiểu rồi', spell: "Now I'm with you.", answer: "Now I'm with you.", alt: ['Now I am with you.'] },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd6-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: hỏi đúng chỗ vướng',
    goal: 'Nói trôi 12 cụm câu hỏi lại, và nói lại được ý người khác bằng lời của mình.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mở bằng **Sorry** hoặc **tên người đó**, rồi hỏi luôn. Không cần xin lỗi dài.', 'Hỏi xong nhớ **nói lại theo ý mình**. Đó là chỗ phát hiện hiểu nhầm.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: 'You lost me at …', pos: 'mẫu', ipa: '/jə ˈlɔːst mi ət/', vi: 'Tới chỗ … thì mình không theo được.', ex: 'You lost me at step three.', exVi: 'Tới bước ba thì mình không theo được.', more: 'Thân mật, hợp với nhóm quen. Với khách thì dùng: Could you go back to step three, please?' },
          { w: 'What do you mean by …?', pos: 'mẫu', ipa: '/ˌwʌt də jə ˈmiːn baɪ/', vi: 'Bạn nói … nghĩa là sao?', ex: 'What do you mean by "ready"? Ready to test, or ready to publish?', exVi: 'Bạn nói "ready" nghĩa là sao? Sẵn sàng để thử hay để đăng?', more: 'Giọng xuống nhẹ, mềm. Nhấn mạnh YOU thì nghe như cãi.' },
          { w: "So what you're saying is …", pos: 'mẫu', ipa: '/soʊ wʌt jər ˈseɪɪŋ ɪz/', vi: 'Vậy ý bạn là…', ex: "So what you're saying is, we need one more week?", exVi: 'Vậy ý bạn là mình cần thêm một tuần?', more: 'Lên giọng cuối câu để thành câu hỏi, chừa chỗ cho người kia sửa.' },
          { w: 'Could you walk me through it?', pos: 'câu', ipa: '/kʊd jə ˈwɔːk mi ˌθruː ɪt/', vi: 'Bạn chỉ mình từng bước được không?', ex: "I've never used this tool. Could you walk me through it?", exVi: 'Mình chưa dùng công cụ này bao giờ. Bạn chỉ mình từng bước được không?' },
          { w: 'Which part do you need from me?', pos: 'câu', ipa: '/wɪtʃ ˈpɑːrt də jə ˌniːd frəm ˈmiː/', vi: 'Bạn cần phần nào ở mình?', ex: 'It sounds great. Which part do you need from me?', exVi: 'Nghe hay đấy. Bạn cần phần nào ở mình?' },
          { w: "Now I'm with you.", pos: 'câu', ipa: '/ˈnaʊ aɪm ˌwɪð jə/', vi: 'Giờ thì mình hiểu rồi.', ex: "Ah, only the first page. Now I'm with you.", exVi: 'À, chỉ trang đầu thôi. Giờ thì mình hiểu rồi.', more: 'be with someone = theo kịp ý. Hỏi người nghe: Are you with me?' },
          { w: "I'm not following.", pos: 'câu', ipa: '/aɪm ˌnɑːt ˈfɑːloʊɪŋ/', vi: 'Mình chưa theo được ý.', ex: "Sorry, I'm not following. Why do we need two lists?", exVi: 'Xin lỗi, mình chưa theo được ý. Sao mình cần hai danh sách?', more: 'Nói kèm câu hỏi cụ thể ngay sau đó.' },
          { w: 'Can we go back to …?', pos: 'mẫu', ipa: '/kən wi ˌɡoʊ ˈbæk tə/', vi: 'Mình quay lại chỗ … được không?', ex: 'Can we go back to the second slide?', exVi: 'Mình quay lại trang chiếu thứ hai được không?' },
          { w: 'Do you have an example?', pos: 'câu', ipa: '/də jə ˌhæv ən ɪɡˈzæmpl/', vi: 'Bạn có ví dụ nào không?', ex: 'I think I get it. Do you have an example?', exVi: 'Chắc mình hiểu rồi. Bạn có ví dụ nào không?' },
          { w: 'What does … stand for?', pos: 'mẫu', ipa: '/ˌwʌt dəz … ˈstænd fɔːr/', vi: '… là viết tắt của gì?', ex: 'What does ETA stand for?', exVi: 'ETA là viết tắt của gì?', more: 'ETA = estimated time of arrival. Mỗi công ty có chữ tắt riêng, cứ hỏi.' },
          { w: 'Is that the same as …?', pos: 'mẫu', ipa: '/ɪz ðæt ðə ˈseɪm əz/', vi: 'Cái đó có giống … không?', ex: 'Is that the same as the old form?', exVi: 'Cái đó có giống biểu mẫu cũ không?', more: 'the same **as**, không nói ~~the same with~~.' },
          { w: "I'd like to check one thing.", pos: 'câu', ipa: '/aɪd ˌlaɪk tə ˌtʃek ˈwʌn ˌθɪŋ/', vi: 'Mình muốn hỏi lại một chỗ.', ex: "Before we move on, I'd like to check one thing.", exVi: 'Trước khi sang phần khác, mình muốn hỏi lại một chỗ.', more: 'Câu mở lịch sự, dùng được cả với khách.' },
        ],
      },
      { t: 'h', text: '2. Hỏi gián tiếp cho mềm hơn' },
      {
        t: 'table',
        head: ['Hỏi thẳng', 'Hỏi mềm', 'Đổi gì'],
        rows: [
          ['What does it mean?', 'Could you tell me what it means?', 'bỏ does, thêm -s'],
          ['When is the launch?', 'Do you know when the launch is?', 'is ra sau chủ ngữ'],
          ['Why did we change it?', 'Can I ask why we changed it?', 'bỏ did, về quá khứ'],
          ['Who is the contact?', 'Could you remind me who the contact is?', 'is xuống cuối'],
        ],
        caption: 'Sau phần mở mềm, câu hỏi trở lại trật tự **câu kể**: chủ ngữ trước, động từ sau.',
      },
      {
        t: 'phatam',
        id: 'lhd6-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **through** /θruː/ và **walk** /wɔːk/ (chữ l câm, khác work /wɝːk/).',
        items: [
          { text: 'You lost me at step three.', ipa: 'jə lɔːst mi ət step θriː', vi: 'lost có /st/; three có /θr/' },
          { text: 'What do you mean by that?', ipa: 'wʌt də jə miːn baɪ ðæt', vi: 'do you đọc nhẹ /də jə/' },
          { text: 'Could you walk me through it?', ipa: 'kʊd jə wɔːk mi θruː ɪt', vi: 'walk không đọc chữ l' },
          { text: 'Which part do you need?', ipa: 'wɪtʃ pɑːrt də jə niːd', vi: 'which có /tʃ/, need có /d/' },
          { text: "I'm not following.", ipa: 'aɪm nɑːt fɑːloʊɪŋ', vi: 'nhấn âm đầu: FOL-low-ing' },
          { text: "Now I'm with you.", ipa: 'naʊ aɪm wɪð jə', vi: 'sức vào now' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'What do you mean by "…"? + A or B?',
            vi: 'Hỏi nghĩa rồi đưa hai khả năng.',
            examples: [
              { en: 'What do you mean by "soon"? This week or next week?', vi: 'Bạn nói "soon" là sao? Tuần này hay tuần sau?' },
              { en: 'What do you mean by "simple"? Fewer words or fewer pages?', vi: 'Bạn nói "simple" là sao? Ít chữ hơn hay ít trang hơn?' },
              { en: 'What do you mean by "everyone"? The team or all the users?', vi: 'Bạn nói "everyone" là ai? Cả nhóm hay toàn bộ người dùng?' },
            ],
          },
          {
            formula: "So what you're saying is, + câu theo ý mình?",
            vi: 'Nói lại để kiểm, không phải để cãi.',
            examples: [
              { en: "So what you're saying is, the date can change?", vi: 'Vậy ý bạn là ngày có thể đổi?' },
              { en: "So what you're saying is, I should wait for the client?", vi: 'Vậy ý bạn là mình nên chờ khách?' },
              { en: "So what you're saying is, we test it on phones first?", vi: 'Vậy ý bạn là mình thử trên điện thoại trước?' },
            ],
          },
          {
            formula: 'Could you tell me + what / when / why + chủ ngữ + V?',
            vi: 'Hỏi gián tiếp, trật tự câu kể.',
            examples: [
              { en: 'Could you tell me when the meeting starts?', vi: 'Bạn cho mình biết khi nào họp bắt đầu được không?' },
              { en: 'Could you tell me why the price changed?', vi: 'Bạn cho mình biết sao giá đổi được không?' },
              { en: 'Could you tell me what this button does?', vi: 'Bạn cho mình biết nút này để làm gì được không?' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd6-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "What do you mean by …? · So what you're saying is, … · Could you tell me when …",
        items: [
          { q: 'Bạn nói "sớm" nghĩa là sao?', hint: 'mean, early', answers: ['What do you mean by early?', 'What do you mean by soon?', 'What do you mean when you say early?', 'What do you mean when you say soon?'], why: 'mean **by** …' },
          { q: 'Vậy ý bạn là mình cần thêm thời gian?', hint: 'saying, more time', answers: ["So what you're saying is, we need more time?", "So you're saying we need more time?", "So what you're saying is that we need more time?", "So you're saying that we need more time?", "So what you're saying is, I need more time?", "So you're saying I need more time?", "So what you're saying is that I need more time?"], why: "So what you're saying **is**, …" },
          { q: 'Bạn cho mình biết khi nào khách đến được không?', hint: 'could, when, client', answers: ['Could you tell me when the client arrives?', 'Could you tell me when the client is coming?', 'Could you tell me when the client will arrive?', 'Could you tell me when the client comes?', 'Can you tell me when the client arrives?', 'Can you tell me when the client is coming?', 'Could you tell me when the clients arrive?', 'Can you tell me when the client will arrive?', 'Could you tell me when the clients are coming?', 'Could you tell me when the client will come?'], why: 'when **the client arrives**: trật tự câu kể' },
          { q: 'Mình quay lại trang chiếu đầu được không?', hint: 'back, slide', answers: ['Can we go back to the first slide?', 'Could we go back to the first slide?', 'Can you go back to the first slide?', 'Could you go back to the first slide?', 'Can we return to the first slide?', 'Can I go back to the first slide?'], why: 'go back **to**' },
          { q: 'Tới bước hai thì mình không theo được.', hint: 'lose, step', answers: ['You lost me at step two.', 'You lost me at the second step.', 'I got lost at step two.', 'I got lost at the second step.', 'You lost me at step 2.'], why: 'lose → **lost** me **at**' },
          { q: 'Cái đó có giống tệp cũ không?', hint: 'same', answers: ['Is that the same as the old file?', 'Is it the same as the old file?', 'Is this the same as the old file?', 'Is that the same as the old one?'], why: 'the same **as**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Can you explain me this part?~~ → **Can you explain this part to me?**',
          '~~Could you tell me when is the meeting?~~ → **Could you tell me when the meeting is?**',
          '~~What is the meaning of soft launch mean?~~ → **What does "soft launch" mean?**',
          '~~I don\'t understand.~~ rồi im lặng → thêm chỗ vướng: **I don\'t understand the second step.**',
          '~~Yes, yes, I understand.~~ khi chưa hiểu. Câu này tốn nhiều thời gian nhất.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd6-tu-noi',
    kind: 'speaking',
    title: 'Năm câu mơ hồ & hỏi tới khi rõ',
    goal: 'Hỏi lại ngay trước 5 câu mơ hồ, rồi tự nói một đoạn hỏi, kiểm, chốt khoảng 45 giây.',
    minutes: 15,
    blocks: [
      { t: 'recap', items: ['Việc hôm nay: chọn **một yêu cầu mơ hồ** bạn từng nhận, hỏi lại ba câu cho rõ.', 'Mục tiêu là rõ **việc gì, của ai, bao giờ**, không phải hỏi cho nhiều.'] },
      { t: 'h', text: '1. Năm câu mơ hồ' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, tự hỏi: **thiếu thông tin gì?** Rồi hỏi to đúng chỗ đó.' },
      {
        t: 'listen',
        id: 'lhd6-hoi-bat-ngo',
        title: 'Five things that are not clear',
        note: 'Có câu thiếu ngày, có câu thiếu người, có câu thiếu nghĩa.',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'We need this soon.', vi: 'Mình cần cái này sớm.' },
          { who: '2', voice: 'uk-nu', text: 'Someone should call the client.', vi: 'Ai đó nên gọi cho khách.' },
          { who: '3', voice: 'uk-nam', text: 'Can you make the page better?', vi: 'Bạn làm trang này tốt hơn được không?' },
          { who: '4', voice: 'uk-nu', text: 'Please send me the numbers before the QBR.', vi: 'Gửi cho tôi số liệu trước buổi QBR nhé.' },
          { who: '5', voice: 'uk-nam', text: "It's like the old version, but different.", vi: 'Nó giống bản cũ, nhưng khác.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd6-dap-nao',
        title: 'Câu hỏi lại nào trúng chỗ thiếu? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['What do you mean by "need"?', 'By Friday, or earlier?', 'Yes, soon is a good word.'], correct: 1, why: 'Thiếu **hạn**. Đưa ra một ngày để người kia chọn.' },
          { q: 'Câu số 2', options: ['Would you like me to do it?', 'What is the client like?', 'Yes, somebody really should do that.'], correct: 0, why: 'Thiếu **người**. Hỏi thẳng việc đó có phải của mình không.' },
          { q: 'Câu số 3', options: ['Yes, I can make many pages.', 'I think the page is very good already.', 'Better how? Faster, or easier to read?'], correct: 2, why: 'Thiếu **tiêu chí**. Better **how**? ngắn mà đúng.' },
          { q: 'Câu số 4', options: ['Which numbers are you, please?', 'What does QBR stand for?', 'Is it before or after the numbers?'], correct: 1, why: 'Chữ tắt lạ thì hỏi. (QBR = quarterly business review, họp tổng kết quý.)' },
          { q: 'Câu số 5', options: ['Which part is different?', 'Old versions are usually old.', 'So is it the same, the same, or not?'], correct: 0, why: 'Khoanh **chỗ khác** là đủ để bắt tay làm.' },
        ],
      },
      { t: 'h', text: '2. Hỏi, kiểm, chốt' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn nhịp hỏi lại',
        steps: [
          { label: 'Ngắt nhẹ', sub: "Sorry, … / I'd like to check one thing." },
          { label: 'Hỏi đúng chỗ', sub: 'What do you mean by …? A or B?' },
          { label: 'Nói lại', sub: "So what you're saying is, …?" },
          { label: 'Chốt', sub: "Now I'm with you. I'll … by …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Tú hỏi Gavin về một lỗi',
        lines: [
          { who: 'Gavin', role: 'examiner', text: 'The form breaks when you use a long name.', vi: 'Biểu mẫu hỏng khi nhập tên dài.' },
          { who: 'Tú', role: 'b', text: 'What do you mean by "breaks"? Do you get an error, or does it just look bad?', vi: 'Anh nói "breaks" nghĩa là sao? Nó báo lỗi, hay chỉ xấu đi thôi?' },
          { who: 'Gavin', role: 'examiner', text: "It looks bad. The name runs over the button, so you can't press it.", vi: 'Nó xấu đi. Tên tràn lên nút nên không bấm được.' },
          { who: 'Tú', role: 'b', text: 'How long is "long"? Do you have an example?', vi: 'Dài là dài bao nhiêu? Anh có ví dụ nào không?' },
          { who: 'Gavin', role: 'examiner', text: 'Anything over thirty letters. I can send you a picture.', vi: 'Hơn ba mươi chữ cái là bị. Tôi gửi ảnh cho bạn được.' },
          { who: 'Tú', role: 'b', text: "So what you're saying is, short names are fine, and only the button is a problem? Now I'm with you. I'll fix it today.", vi: 'Vậy ý anh là tên ngắn thì ổn, chỉ vướng cái nút thôi? Giờ thì em hiểu rồi. Hôm nay em sửa.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd6-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Your team lead says, "Please make it more modern." Ask three questions, then say what you will do.',
          'Someone uses a word you do not know in a meeting. Stop them politely, ask, and check that you understood.',
          'Is it easy for you to say "I don\'t understand" at work or in class? Why or why not?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: hỏi lại sau cuộc họp' },
      { t: 'p', text: 'Lỡ không hỏi được trong họp thì nhắn ngay sau đó, vẫn kịp.' },
      {
        t: 'examples',
        items: [
          { en: "Hi Hazel, I'd like to check one thing from the meeting.", vi: 'Chào Hazel, em muốn hỏi lại một chỗ trong cuộc họp.' },
          { en: 'When you said "everyone", did you mean all ten restaurants?', vi: 'Lúc chị nói "everyone", ý chị là cả mười quán ạ?' },
          { en: "If I don't hear back, I'll start with the first one.", vi: 'Nếu chưa thấy chị trả lời, em làm cái đầu trước.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'lhd6-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 6',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn các ngày trước.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'lhd6-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Nhờ giải thích phần này:', options: ['Could you explain me this part?', 'Could you explain this part to me?', 'Could you explain to me about this part?'], correct: 1, why: 'explain something **to** someone' },
          { q: 'Hỏi mềm giờ họp bắt đầu:', options: ['Could you tell me when does the meeting start?', 'Could you tell me when starts the meeting?', 'Could you tell me when the meeting starts?'], correct: 2, why: 'Trật tự câu kể sau **Could you tell me**' },
          { q: 'Bạn chưa hiểu từ "draft" ở đây:', options: ['What do you mean by "draft"?', 'What do you mean with "draft"?', 'What are you meaning "draft"?'], correct: 0, why: 'mean **by**' },
          { q: 'Bạn muốn được chỉ từng bước:', options: ['Could you walk with me through?', 'Could you walk me through it?', 'Could you work me through it?'], correct: 1, why: '**walk** me through it' },
          { q: '(Ôn Ngày 5) Trang thực đơn đã xong hôm qua:', options: ['I finished the menu page yesterday.', "I've finished the menu page yesterday.", 'I was finish the menu page yesterday.'], correct: 0, why: 'yesterday → **finished**' },
          { q: '(Ôn Ngày 5) Bạn cần logo của khách trước trưa:', options: ['I need the logo of the client until noon.', 'I need from the client the logo in noon.', 'I need the logo from the client by noon.'], correct: 2, why: 'need … **from** … **by** …' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd6-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'You ___ me at step four. (lose)', hint: 'quá khứ', answers: ['lost'], why: 'lose → **lost**' },
          { q: 'What does "FAQ" stand ___?', hint: 'viết tắt của', answers: ['for'], why: 'stand **for** (frequently asked questions)' },
          { q: 'Is that the same ___ the old plan?', hint: 'giống', answers: ['as'], why: 'the same **as**' },
          { q: 'Can we go ___ to the first point?', hint: 'quay lại', answers: ['back'], why: 'go **back** to' },
          { q: "(Ôn Ngày 5) I can't test it ___ the site is back up.", hint: 'cho tới khi', answers: ['until', 'till', 'before', 'unless'], why: "can't … **until** …" },
          { q: "(Ôn Ngày 4) I'd like the red one, ___ the blue one.", hint: 'không phải', answers: ['not', 'and not'], why: 'A, **not** B' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd6-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Bạn cần phần nào ở mình?', hint: 'which part', answers: ['Which part do you need from me?', 'What part do you need from me?', 'Which part do you need me to do?', 'What do you need from me?'] },
          { q: 'Bạn có ví dụ nào không?', hint: 'have', answers: ['Do you have an example?', 'Do you have any examples?', 'Could you give me an example?', 'Can you give me an example?', 'Have you got an example?'] },
          { q: 'Mình chưa theo được ý.', hint: 'follow', answers: ["I'm not following.", "I'm not following you.", "I don't follow.", "Sorry, I'm not following.", "I don't follow you.", "Sorry, I don't follow."] },
          { q: 'Mình muốn hỏi lại một chỗ.', hint: "I'd like, check", answers: ["I'd like to check one thing.", 'I want to check one thing.', "I'd like to check something.", 'I want to check something.', 'I just want to check one thing.', "I'd just like to check one thing.", 'Let me check one thing.'] },
          { q: '(Ôn Ngày 3) Làm y như vậy với trang kia.', hint: 'same', answers: ['Do the same thing for the other page.', 'Do the same for the other page.', 'Do the same thing with the other page.', 'Do the same with the other page.', 'Do the same thing to the other page.', 'Do the same thing for that page.', 'Do the same for that page.', 'Do the same thing on the other page.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd6-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Kiểm ý', spell: "So what you're saying is, the date can change?", answer: "So what you're saying is, the date can change?", alt: ['So what you are saying is, the date can change?'] },
          { label: 'Hỏi mềm', spell: 'Could you tell me what this button does?', answer: 'Could you tell me what this button does?' },
          { label: 'Từng bước', spell: 'Could you walk me through it?', answer: 'Could you walk me through it?' },
          { label: 'Khoanh chỗ', spell: 'Which part is different?', answer: 'Which part is different?' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 7: **nêu ý kiến và từ chối lịch sự**. Nói không mà người nghe vẫn có đường đi tiếp.'] },
    ],
  },
];
