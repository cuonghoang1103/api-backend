/**
 * Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh — NGÀY 8: chốt việc và hạn, và kiểm tra chặng 2 (Ngày 5–8).
 * Giao tiếp Ngày 17 kết thúc cuộc gọi; ngày này chốt nội dung: quyết gì, ai làm, bao giờ xong.
 * Khuôn: listening · conversation · speaking · review. Mọi id bắt đầu `lhd8-`. IPA giọng Mỹ, cùng cách ghi với khoá Bắc cầu và Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_8: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'lhd8-nghe',
    kind: 'listening',
    title: 'Nghe: ai làm, bao giờ xong?',
    goal: 'Nghe ba phút cuối cuộc họp và ghi được đủ việc, người, hạn.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: từ chối một việc không kịp, kèm một phương án khác, trong **20 giây**.',
          'Hôm nay bạn **chốt cuộc họp**: quyết gì, **ai** làm, **bao giờ** xong.',
          'Việc không có tên người thì thường chẳng ai làm. Việc không có hạn thì thường để đó.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['clipboard', 'spiral-calendar', 'check-mark-button', 'busts-in-silhouette'],
        caption: 'Thứ Năm, còn ba phút là hết giờ họp. **Hazel** nhờ **Diễm** chốt việc cho cả nhóm trước ngày ra mắt thử.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, kẻ ba cột **việc, người, hạn** rồi điền. **Lượt 2**: **1×**, điền nốt. **Lượt 3**: mở lời thoại, đọc theo phần của Diễm.' },
      {
        t: 'listen',
        id: 'lhd8-nghe-canh',
        title: 'Who does what by when?',
        note: 'Một hạn bị đổi giữa chừng. Đổi từ lúc nào sang lúc nào?',
        lines: [
          { who: 'Hazel', voice: 'uk-nu', text: "We're nearly out of time. Diễm, could you sum up for us?", vi: 'Gần hết giờ rồi. Diễm, bạn tóm lại giúp cả nhóm nhé?' },
          { who: 'Diễm', voice: 'us-nu', text: "Sure. So we've agreed to launch on Monday with one restaurant.", vi: 'Vâng. Vậy mình đã thống nhất ra mắt vào thứ Hai với một quán.' },
          { who: 'Diễm', voice: 'us-nu', text: "I'll hide the other nine by the end of today. Who's going to test the form?", vi: 'Em sẽ ẩn chín quán kia trước cuối ngày hôm nay. Ai sẽ thử biểu mẫu?' },
          { who: 'Gavin', voice: 'uk-nam', text: "I'll take that one. When do you need it by?", vi: 'Việc đó để tôi. Bạn cần trước lúc nào?' },
          { who: 'Diễm', voice: 'us-nu', text: 'Could you do it by ten tomorrow morning?', vi: 'Trước mười giờ sáng mai được không ạ?' },
          { who: 'Gavin', voice: 'uk-nam', text: 'Ten is tight. How about noon?', vi: 'Mười giờ thì sát quá. Trưa nhé?' },
          { who: 'Diễm', voice: 'us-nu', text: 'Noon is fine. UK time, right? And Tú will fix anything you find.', vi: 'Trưa được ạ. Giờ Anh đúng không? Còn Tú sẽ sửa những gì anh tìm thấy.' },
          { who: 'Tú', voice: 'us-nam', text: "Yes, I'll keep Friday evening free.", vi: 'Ừ, tối thứ Sáu mình để trống.' },
          { who: 'Diễm', voice: 'us-nu', text: 'Thanks. Payment is on hold until after the launch. Did I miss anything?', vi: 'Cảm ơn. Phần thanh toán tạm gác tới sau khi ra mắt. Em có sót gì không?' },
          { who: 'Hazel', voice: 'uk-nu', text: "I'll tell the client, that's mine. Could you put all that in the chat?", vi: 'Tôi sẽ báo khách, việc đó của tôi. Bạn ghi hết vào khung chat nhé?' },
          { who: 'Diễm', voice: 'us-nu', text: 'Will do.', vi: 'Vâng, em làm ngay.' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd8-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Nhóm đã thống nhất điều gì?', options: ['Ra mắt thứ Hai với một quán', 'Ra mắt thứ Sáu với chín quán', 'Dời ra mắt sang tuần sau nữa', 'Làm thanh toán trước đã'], correct: 0, why: '"We\'ve agreed to **launch on Monday with one restaurant**."' },
          { q: 'Ai thử biểu mẫu?', options: ['Tú', 'Diễm', 'Gavin', 'Hazel'], correct: 2, why: 'Gavin: "**I\'ll take that one**."' },
          { q: 'Hạn thử cuối cùng là khi nào?', options: ['Mười giờ sáng mai', 'Cuối ngày hôm nay', 'Tối thứ Sáu', 'Trưa mai'], correct: 3, why: 'Mười giờ thì **tight**, nên đổi: "How about **noon**?" "Noon is fine."' },
          { q: 'Phần thanh toán thế nào?', options: ['Đã làm xong', 'Tạm gác lại', 'Giao cho Tú làm', 'Khách không cần nữa'], correct: 1, why: '"Payment is **on hold** until after the launch."' },
          { q: 'Vì sao Diễm hỏi "UK time, right?"', options: ['Vì hai nơi khác múi giờ', 'Vì đồng hồ cô bị sai', 'Vì Gavin hay trễ hẹn', 'Vì cô sắp sang Anh'], correct: 0, why: 'Người ở Cần Thơ, người ở Belfast: nói giờ thì nói kèm **giờ của nơi nào**.' },
        ],
      },
      { t: 'h', text: '2. Hạn: by, until, on' },
      {
        t: 'table',
        head: ['Từ', 'Nghĩa', 'Ví dụ'],
        rows: [
          ['by', 'trước hoặc đúng lúc đó, sớm hơn càng tốt', "I'll send it by Friday."],
          ['until', 'kéo dài tới lúc đó', "I'm working on it until Friday."],
          ['on', 'đúng ngày đó', 'We launch on Friday.'],
          ['in', 'sau một khoảng', "I'll send it in two hours."],
        ],
        caption: 'Tiếng Việt nói "tới thứ Sáu" cho cả by lẫn until. Thử thay bằng "**muộn nhất là**": hợp thì dùng **by**.',
      },
      {
        t: 'dictation',
        id: 'lhd8-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Thống nhất', spell: "So we've agreed to launch on Monday.", answer: "So we've agreed to launch on Monday.", alt: ['So we have agreed to launch on Monday.'] },
          { label: 'Hỏi người', spell: "Who's going to test the form?", answer: "Who's going to test the form?", alt: ['Who is going to test the form?'] },
          { label: 'Nhận việc', spell: "I'll take that one.", answer: "I'll take that one.", alt: ['I will take that one.'] },
          { label: 'Kiểm sót', spell: 'Did I miss anything?', answer: 'Did I miss anything?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'lhd8-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: quyết gì, ai làm, bao giờ',
    goal: 'Nói trôi 12 cụm câu chốt việc, nói đúng by và until.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Mỗi việc một câu, đủ ba phần: **người + việc + hạn**. Gavin will test the form by noon.', 'Giao việc cho đồng nghiệp thì **hỏi**, đừng ra lệnh như với máy: Could you …?'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "So we've agreed to …", pos: 'mẫu', ipa: '/soʊ wiv əˈɡriːd tə/', vi: 'Vậy mình đã thống nhất…', ex: "So we've agreed to start on Monday.", exVi: 'Vậy mình đã thống nhất bắt đầu vào thứ Hai.', more: 'agree **to do** something; agree **on** a date.' },
          { w: "Who's going to …?", pos: 'mẫu', ipa: '/ˌhuːz ˈɡoʊɪŋ tə/', vi: 'Ai sẽ…?', ex: "Who's going to write the email?", exVi: 'Ai sẽ viết email?', more: 'Mềm hơn: Who can take this?' },
          { w: "I'll take that one.", pos: 'câu', ipa: '/aɪl ˌteɪk ˈðæt ˌwʌn/', vi: 'Việc đó để mình.', ex: "The photos? I'll take that one.", exVi: 'Ảnh hả? Việc đó để mình.' },
          { w: 'by the end of the day', pos: 'cụm', ipa: '/baɪ ði ˌend əv ðə ˈdeɪ/', vi: 'trước cuối ngày', ex: "You'll have it by the end of the day.", exVi: 'Cuối ngày là bạn có.', more: 'Viết tắt trong chat: **EOD**. Khác múi giờ thì nói luôn mấy giờ, ở đâu.' },
          { w: "It's due on …", pos: 'mẫu', ipa: '/ɪts ˈduː ɑːn/', vi: 'Hạn là…', ex: "It's due on the twelfth.", exVi: 'Hạn là ngày mười hai.', more: 'Hỏi: When is it due? Trễ hạn: It\'s **overdue**.' },
          { w: 'Did I miss anything?', pos: 'câu', ipa: '/ˌdɪd aɪ ˈmɪs ˌeniθɪŋ/', vi: 'Mình có sót gì không?', ex: "That's my list. Did I miss anything?", exVi: 'Danh sách của mình vậy đó. Mình có sót gì không?', more: 'Hỏi xong thì chờ hai, ba giây. Người khác cần thời gian nghĩ.' },
          { w: 'on hold', pos: 'cụm', ipa: '/ˌɑːn ˈhoʊld/', vi: 'tạm gác lại', ex: 'The second page is on hold until June.', exVi: 'Trang thứ hai tạm gác lại tới tháng Sáu.', more: 'put something on hold = tạm gác việc gì. Khác **hold off** (khoan làm) ở Ngày 3 về cấu trúc, gần nhau về ý.' },
          { w: "Let's make a decision.", pos: 'câu', ipa: '/ˌlets ˌmeɪk ə dɪˈsɪʒn/', vi: 'Mình quyết đi.', ex: "We have two minutes left. Let's make a decision.", exVi: 'Còn hai phút. Mình quyết đi.', more: '**make** a decision, không nói ~~do a decision~~.' },
          { w: 'I can have it ready by …', pos: 'mẫu', ipa: '/aɪ kən ˌhæv ɪt ˈredi baɪ/', vi: 'Mình làm xong được trước…', ex: 'I can have it ready by Wednesday morning.', exVi: 'Mình làm xong được trước sáng thứ Tư.' },
          { w: "I'll send a summary.", pos: 'câu', ipa: '/aɪl ˌsend ə ˈsʌməri/', vi: 'Mình sẽ gửi bản tóm tắt.', ex: "Thanks, everyone. I'll send a summary in ten minutes.", exVi: 'Cảm ơn mọi người. Mười phút nữa mình gửi bản tóm tắt.' },
          { w: 'Is everyone okay with that?', pos: 'câu', ipa: '/ɪz ˌevriwʌn oʊˈkeɪ wɪð ˌðæt/', vi: 'Mọi người thấy vậy được chưa?', ex: 'We launch on Monday. Is everyone okay with that?', exVi: 'Mình ra mắt thứ Hai. Mọi người thấy vậy được chưa?' },
          { w: 'Will do.', pos: 'câu', ipa: '/ˌwɪl ˈduː/', vi: 'Được, mình làm.', ex: '"Could you put it in the chat?" "Will do."', exVi: '"Bạn ghi vào khung chat nhé?" "Được, mình làm."', more: 'Đáp nhanh, thân mật. Nói với một lời nhờ về việc sắp làm.' },
        ],
      },
      { t: 'h', text: '2. Đọc ngày và giờ' },
      {
        t: 'table',
        head: ['Viết', 'Đọc kiểu Mỹ', 'Dễ sai'],
        rows: [
          ['June 5', 'June fifth', 'có /fθ/ cuối'],
          ['June 12', 'June twelfth', 'twelfth /twelfθ/'],
          ['June 20', 'June twentieth', 'ba âm tiết /ˈtwentiəθ/'],
          ['3:30', 'three thirty', 'half past three cũng được'],
        ],
        caption: '**05/06** là ngày 5 tháng 6 ở Anh và Việt Nam, nhưng ở Mỹ là ngày 6 tháng 5. Viết hạn thì viết chữ tháng: **5 June** hoặc **June 5**.',
      },
      {
        t: 'phatam',
        id: 'lhd8-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **we\'ve** /wiv/ và **I\'ll** /aɪl/ nhẹ nhưng vẫn phải nghe ra; đuôi số thứ tự /θ/.',
        items: [
          { text: "So we've agreed to start.", ipa: 'soʊ wiv əɡriːd tə stɑːrt', vi: 'giữ /v/ trong we\'ve' },
          { text: "I'll take that one.", ipa: 'aɪl teɪk ðæt wʌn', vi: 'giữ /l/ trong I\'ll' },
          { text: 'When do you need it by?', ipa: 'wen də jə niːd ɪt baɪ', vi: 'by ở cuối đọc rõ' },
          { text: "It's due on June twelfth.", ipa: 'ɪts duː ɑːn dʒuːn twelfθ', vi: 'due = đến hạn; twelfth có /lfθ/' },
          { text: 'Did I miss anything?', ipa: 'dɪd aɪ mɪs eniθɪŋ', vi: 'miss‿anything nối liền' },
          { text: 'Is everyone okay with that?', ipa: 'ɪz evriwʌn oʊkeɪ wɪð ðæt', vi: 'lên giọng cuối câu' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Người + will + việc + by + hạn.',
            vi: 'Một việc, một câu, ba phần.',
            examples: [
              { en: 'Tú will fix the button by tomorrow morning.', vi: 'Tú sẽ sửa cái nút trước sáng mai.' },
              { en: "I'll call the restaurant by four.", vi: 'Mình sẽ gọi cho quán trước bốn giờ.' },
              { en: 'Hazel will talk to the client by the end of the week.', vi: 'Hazel sẽ nói chuyện với khách trước cuối tuần.' },
            ],
          },
          {
            formula: 'Could you + V + by + hạn?',
            vi: 'Giao việc bằng câu hỏi, để người kia thương lượng được.',
            examples: [
              { en: 'Could you check the prices by Thursday?', vi: 'Bạn kiểm lại giá trước hết thứ Năm được không?' },
              { en: 'Could you send me the list by lunchtime?', vi: 'Bạn gửi mình danh sách trước giờ trưa được không?' },
              { en: 'Could you write the first draft by the tenth?', vi: 'Bạn viết bản nháp đầu trước mùng mười được không?' },
            ],
          },
          {
            formula: '… is on hold until …',
            vi: 'Nói rõ việc nào chưa làm, để không ai chờ.',
            examples: [
              { en: 'The app is on hold until next month.', vi: 'Ứng dụng tạm gác tới tháng sau.' },
              { en: 'The new logo is on hold until the client decides.', vi: 'Logo mới tạm gác tới khi khách quyết.' },
              { en: 'The trip is on hold until we know the cost.', vi: 'Chuyến đi tạm gác tới khi mình biết chi phí.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd8-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "So we've agreed to … · Who's going to …? · Could you … by …? · on hold until …",
        items: [
          { q: 'Vậy mình đã thống nhất dời ngày.', hint: 'agree, move', answers: ["So we've agreed to move the date.", 'So we agreed to move the date.', "So we've agreed to change the date.", 'So we agreed to change the date.', "We've agreed to move the date."], why: 'agreed **to** + V' },
          { q: 'Ai sẽ gọi cho khách?', hint: 'going to', answers: ["Who's going to call the client?", 'Who will call the client?', "Who'll call the client?", 'Who can call the client?', 'Who is calling the client?'], why: "**Who's going to** …" },
          { q: 'Bạn gửi mình ảnh trước trưa được không?', hint: 'could, noon', answers: ['Could you send me the photos by noon?', 'Can you send me the photos by noon?', 'Could you send me the pictures by noon?', 'Can you send me the pictures by noon?', 'Could you send me the photo by noon?', 'Could you send the photos to me by noon?', 'Could you send me the photos before noon?', 'Can you send me the photos before noon?'], why: '**by** noon = muộn nhất là trưa' },
          { q: 'Việc đó để mình.', hint: 'take', answers: ["I'll take that one.", "I'll take that.", "I'll take it.", "I'll take care of that.", "I'll take care of it.", "I'll do that one.", "I'll do that.", "I'll do it."], why: "**I'll take** that one" },
          { q: 'Trang mới tạm gác tới tháng Năm.', hint: 'hold, until', answers: ['The new page is on hold until May.', 'The new page is on hold till May.', 'The new site is on hold until May.'], why: 'on hold **until** …' },
          { q: 'Bạn cần muộn nhất là lúc nào?', hint: 'need, by', answers: ['When do you need it by?', 'By when do you need it?', 'When do you need this by?', 'When do you need that by?', 'What time do you need it by?', "What's the deadline?"], why: 'giữ **by** ở cuối' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I\'ll send it until Friday.~~ → **I\'ll send it by Friday.**',
          '~~We agreed launching on Monday.~~ → **We agreed to launch on Monday.**',
          '~~Gavin, you must test the form.~~ → **Gavin, could you test the form?** must nghe như ra lệnh.',
          '~~Let\'s do a decision.~~ → **Let\'s make a decision.**',
          '~~Someone will do it.~~ → **Who\'s going to do it?** rồi chờ một cái tên.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'lhd8-tu-noi',
    kind: 'speaking',
    title: 'Năm câu phút cuối & chốt họp 60 giây',
    goal: 'Đáp ngay 5 câu hay gặp ở phút cuối, rồi tự chốt một cuộc họp trong 60 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Việc cuối khoá: **chốt một cuộc họp trong 60 giây**, đủ quyết định, việc, người, hạn.', 'Chưa có cuộc họp thật thì chốt kế hoạch cuối tuần với gia đình. Khung y hệt.'] },
      { t: 'h', text: '1. Năm câu ở phút cuối' },
      { t: 'p', text: 'Đừng mở lời thoại. Nghe một câu, dừng, đáp sao cho **việc có người và có hạn**.' },
      {
        t: 'listen',
        id: 'lhd8-hoi-bat-ngo',
        title: 'Five things people say at the end',
        note: 'Nhận được thì nhận kèm ngày. Không nhận được thì nói ngày khác.',
        lines: [
          { who: '1', voice: 'uk-nam', text: 'Could you write the help page?', vi: 'Bạn viết trang trợ giúp nhé?' },
          { who: '2', voice: 'uk-nu', text: 'Can you have it ready by tomorrow?', vi: 'Mai bạn làm xong kịp không?' },
          { who: '3', voice: 'uk-nam', text: 'So who is doing the photos?', vi: 'Vậy ai lo phần ảnh?' },
          { who: '4', voice: 'uk-nu', text: 'What did we decide about the logo?', vi: 'Mình quyết sao về cái logo rồi nhỉ?' },
          { who: '5', voice: 'uk-nam', text: 'Did we miss anything?', vi: 'Mình có sót gì không?' },
        ],
      },
      {
        t: 'mcq',
        id: 'lhd8-dap-nao',
        title: 'Lời đáp nào làm việc chạy tiếp? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, someone can write it, maybe.', 'I like helping people a lot.', 'Sure. When do you need it by?'], correct: 2, why: 'Nhận việc và hỏi luôn **hạn**.' },
          { q: 'Câu số 2', options: ['Tomorrow is tight. Friday at noon?', 'Yes, tomorrow is the day after today.', 'I was ready yesterday, thank you.'], correct: 0, why: 'Nói thật là sát và **đưa hạn khác**.' },
          { q: 'Câu số 3', options: ['Photos are important for us.', "I'll take that one.", 'Someone will do that later, I guess.'], correct: 1, why: 'Hỏi **who** thì cần một người nhận.' },
          { q: 'Câu số 4', options: ["It's on hold until the client decides.", 'The logo is blue, white and round.', 'We talked about it for a very long time.'], correct: 0, why: 'Nói **trạng thái** và **đợi tới khi nào**.' },
          { q: 'Câu số 5', options: ['No, I never miss a meeting, thanks.', 'I miss my old team sometimes.', "One thing. Who's telling the client?"], correct: 2, why: 'Thêm việc còn sót dưới dạng câu hỏi **ai làm**.' },
        ],
      },
      { t: 'h', text: '2. Chốt họp trong 60 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Khung chốt',
        steps: [
          { label: 'Quyết gì', sub: "So we've agreed to …" },
          { label: 'Ai, việc, hạn', sub: '… will … by …' },
          { label: 'Tạm gác', sub: '… is on hold until …' },
          { label: 'Kiểm', sub: 'Did I miss anything?' },
          { label: 'Gửi lại', sub: "I'll send a summary." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Bản chốt của Diễm trong khung chat, đọc to',
        lines: [
          { who: 'Diễm', role: 'a', text: "Here's what we agreed today. We launch on Monday with one restaurant.", vi: 'Hôm nay mình thống nhất thế này. Thứ Hai mình ra mắt với một quán.' },
          { who: 'Diễm', role: 'a', text: "I'll hide the other nine today. Gavin will test the form by noon tomorrow, UK time. Tú will fix any bugs on Friday evening.", vi: 'Hôm nay mình ẩn chín quán kia. Gavin thử biểu mẫu trước trưa mai, giờ Anh. Tú sửa lỗi nếu có vào tối thứ Sáu.' },
          { who: 'Diễm', role: 'a', text: "Hazel will tell the client. Online payment is on hold until after the launch. Is everyone okay with that?", vi: 'Hazel báo khách. Thanh toán trực tuyến tạm gác tới sau khi ra mắt. Mọi người thấy vậy được chưa?' },
          { who: 'Gavin', role: 'examiner', text: 'Looks good to me. One small thing: I need the test link today.', vi: 'Tôi thấy ổn. Một chuyện nhỏ: hôm nay tôi cần đường dẫn trang thử.' },
          { who: 'Diễm', role: 'a', text: "You'll have it in five minutes.", vi: 'Năm phút nữa anh có.' },
        ],
      },
      {
        t: 'speak',
        id: 'lhd8-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Close a short meeting in about one minute. Say what you decided, who does what, and by when.',
          'Plan a team lunch. Give three people one job each, with a deadline.',
          'Think about your last meeting or group project. What was not clear at the end? What would you say now?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: nhờ trợ lý ghi lại' },
      { t: 'p', text: 'Hai nửa khoá gặp nhau ở đây: họp xong, ra lệnh cho **trợ lý** soạn bản tóm tắt, rồi tự kiểm trước khi gửi.' },
      {
        t: 'examples',
        items: [
          { en: 'Write a short summary of my notes. Put the names and dates in a list.', vi: 'Viết tóm tắt ngắn từ ghi chú của mình. Để tên và ngày thành danh sách.' },
          { en: "Read it back to me. No, I said three o'clock, not two.", vi: 'Đọc lại cho mình nghe. Không, mình nói ba giờ, không phải hai giờ.' },
          { en: "Good. Leave the rest as it is, and don't send it yet.", vi: 'Tốt. Giữ nguyên phần còn lại, và khoan gửi.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM TRA CHẶNG ═══════════ */
  {
    id: 'lhd8-kiem-tra',
    kind: 'review',
    title: 'Kiểm tra chặng 2 (Ngày 5–8)',
    goal: 'Làm 30 câu trong khoảng 15 phút. Đúng từ 21 câu trở lên là xong khoá.',
    minutes: 15,
    blocks: [
      {
        t: 'recap',
        items: [
          'Làm một mạch, không tra bài. Dưới 21 câu thì học lại đúng ngày bạn sai nhiều: mỗi câu đều ghi số ngày.',
          'Phần nói không có điểm ở đây. Bạn tự kiểm: chốt được một cuộc họp 60 giây có đủ người và hạn chưa?',
        ],
      },
      {
        t: 'mcq',
        id: 'lhd8-kt-chon',
        title: 'Phần 1. Chọn câu hợp nhất (9 câu)',
        items: [
          { q: '(Ngày 5) Báo việc đã xong hôm qua:', options: ['I finished the emails yesterday.', 'I have finished the emails yesterday.', 'I finish the emails yesterday.'], correct: 0, why: 'yesterday → quá khứ đơn' },
          { q: '(Ngày 5) Nói rõ mình bị chặn và cần gì:', options: ['I have some problems with some things right now.', "I'm blocked. I need the link from Gavin.", 'I am working very hard on this problem.'], correct: 1, why: 'Vướng + **cần gì, từ ai**' },
          { q: '(Ngày 6) Tới giữa chừng thì không theo được:', options: ['You lost me at the second step.', 'You lose me in the second step.', 'I lost you at the second step me.'], correct: 0, why: 'You **lost me at** …' },
          { q: '(Ngày 6) Kiểm lại ý người nói:', options: ['What you are say is, we wait?', 'So your say is that we wait, yes?', "So what you're saying is, we wait?"], correct: 2, why: "So what you're **saying is**, …?" },
          { q: '(Ngày 6) Hỏi mềm địa điểm họp:', options: ['Do you know where is the meeting?', 'Do you know where the meeting is?', 'Do you know where does the meeting?'], correct: 1, why: 'Trật tự câu kể' },
          { q: '(Ngày 7) Từ chối hạn thứ Tư, đề nghị thứ Sáu:', options: ["Wednesday won't work, but we can do Friday.", 'Wednesday is a bit difficult, maybe, sorry.', 'We want to do Wednesday, but we can Friday.'], correct: 0, why: 'Nói không cho rõ, rồi đưa **ngày khác**.' },
          { q: '(Ngày 7) Đề xuất gọi cho khách:', options: ["I'd suggest to call the client.", "I'd suggest call to the client.", "I'd suggest calling the client."], correct: 2, why: 'suggest + **V-ing**' },
          { q: '(Ngày 8) Muộn nhất thứ Sáu là gửi:', options: ["I'll send it until Friday.", "I'll send it by Friday.", "I'll send it to Friday."], correct: 1, why: '**by** = muộn nhất là' },
          { q: '(Ngày 8) Câu nào chốt việc đủ nhất?', options: ['We should fix the form some day soon.', 'The form needs to be fixed by someone.', 'Tú will fix the form by Friday noon.'], correct: 2, why: 'Có **người, việc, hạn**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd8-kt-dien',
        title: 'Phần 2. Điền một từ hoặc một cụm (9 câu)',
        kind: 'fill',
        items: [
          { q: "(Ngày 5) I'm waiting ___ the test results.", hint: 'giới từ', answers: ['on', 'for'], why: 'waiting **on / for**' },
          { q: "(Ngày 5) I don't have access ___ the account.", hint: 'giới từ', answers: ['to'], why: 'access **to**' },
          { q: "(Ngày 5) I can't start ___ I get the photos.", hint: 'cho tới khi', answers: ['until', 'till', 'before', 'unless'], why: "can't … **until** …" },
          { q: '(Ngày 6) Could you walk me ___ it?', hint: 'từng bước', answers: ['through'], why: 'walk me **through**' },
          { q: '(Ngày 6) Is that the same ___ last time?', hint: 'giống', answers: ['as'], why: 'the same **as**' },
          { q: '(Ngày 7) My ___ is the cost.', hint: 'điều lo ngại', answers: ['concern', 'worry', 'main concern', 'only concern', 'biggest concern'], why: 'my **concern** is' },
          { q: "(Ngày 7) I'd ___ wait than get it wrong.", hint: 'thà', answers: ['rather', 'sooner'], why: "I'd **rather** … than …" },
          { q: "(Ngày 8) Let's ___ a decision.", hint: 'động từ', answers: ['make', 'take', 'reach'], why: '**make** a decision. take a decision cũng gặp ở Anh.' },
          { q: '(Ngày 8) The app is on ___ until March.', hint: 'tạm gác', answers: ['hold', 'pause', 'ice'], why: 'on **hold**' },
        ],
      },
      {
        t: 'quiz',
        id: 'lhd8-kt-dich',
        title: 'Phần 3. Nói rồi gõ bằng tiếng Anh (7 câu)',
        kind: 'translate',
        items: [
          { q: '(Ngày 5) Mình vẫn đang làm trang chủ.', hint: 'still', answers: ["I'm still working on the home page.", "I'm still working on the homepage.", "I'm still doing the home page."] },
          { q: '(Ngày 5) Mình không vướng gì.', hint: 'block', answers: ['Nothing is blocking me.', "Nothing's blocking me.", 'No blockers.', "I'm not blocked.", 'I have no blockers.', "I don't have any blockers."] },
          { q: '(Ngày 6) Bạn cần phần nào ở mình?', hint: 'which part', answers: ['Which part do you need from me?', 'What part do you need from me?', 'What do you need from me?', 'Which part do you need me to do?'] },
          { q: '(Ngày 7) Để tới tuần sau được không?', hint: 'wait', answers: ['Can it wait until next week?', 'Could it wait until next week?', 'Can this wait until next week?', 'Can it wait till next week?', 'Can we wait until next week?', 'Could this wait until next week?', 'Can that wait until next week?'] },
          { q: '(Ngày 7) Mình cần ít nhất hai ngày.', hint: 'least', answers: ['I need at least two days.', "I'd need at least two days.", "I'll need at least two days.", 'I need at least 2 days.', "I'd need at least 2 days.", "I'll need at least 2 days."] },
          { q: '(Ngày 8) Mình có sót gì không?', hint: 'miss', answers: ['Did I miss anything?', 'Have I missed anything?', 'Am I missing anything?', 'Did I miss something?', 'Did we miss anything?', 'Have we missed anything?', 'Am I missing something?'] },
          { q: '(Ngày 8) Bạn gửi mình danh sách trước thứ Ba được không?', hint: 'could, list, by', answers: ['Could you send me the list by Tuesday?', 'Can you send me the list by Tuesday?', 'Could you send me the list before Tuesday?', 'Can you send me the list before Tuesday?', 'Could you send the list to me by Tuesday?', 'Could you please send me the list by Tuesday?', 'Can you send the list to me by Tuesday?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'lhd8-kt-chep',
        title: 'Phần 4. Nghe và gõ lại (5 câu)',
        items: [
          { label: 'Ngày 5', spell: "I'm on track to finish by Thursday.", answer: "I'm on track to finish by Thursday.", alt: ['I am on track to finish by Thursday.'] },
          { label: 'Ngày 6', spell: 'Could you tell me when the meeting starts?', answer: 'Could you tell me when the meeting starts?' },
          { label: 'Ngày 7', spell: 'What we can do is send you the first part today.', answer: 'What we can do is send you the first part today.' },
          { label: 'Ngày 8', spell: 'Hazel will talk to the client by the end of the week.', answer: 'Hazel will talk to the client by the end of the week.' },
          { label: 'Ngày 8', spell: 'When do you need it by?', answer: 'When do you need it by?' },
        ],
      },
      {
        t: 'note',
        title: 'Xong khoá',
        items: [
          'Bạn ra được lệnh rõ cho trợ lý và đi hết một cuộc họp ngắn: báo việc, hỏi lại, từ chối, chốt.',
          'Tuần tới, mỗi ngày làm **một việc thật**: một lệnh dài cho trợ lý, hoặc một bản chốt ba câu gửi nhóm.',
          'Muốn đi tiếp phần việc: khoá **Technical English at Work** có ticket, email, họp khách. Muốn quay và dạy: khoá **Quay vlog và dạy khoá**.',
        ],
      },
    ],
  },
];
