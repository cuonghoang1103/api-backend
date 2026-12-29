/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 3: nghe hụt thì hỏi lại đúng chỗ.
 * A0 Ngày 20 dạy xin nhắc lại CẢ câu; Giao tiếp Ngày 2 dạy xử lý cuộc gọi. Ngày này chỉ luyện hỏi lại MỘT chỗ rồi xác nhận.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd3-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_3: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd3-nghe',
    kind: 'listening',
    title: 'Nghe: cuộc gọi giữa phố ồn',
    goal: 'Nghe một người bị mất vài từ trong cuộc gọi mà vẫn lấy đủ thông tin nhờ hỏi lại từng chỗ.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: kể lại một ngày của bạn bằng **năm câu**.',
          'Bạn đã biết "Could you repeat that, please?". Câu đó bắt người ta nói lại **từ đầu**. Hôm nay bạn học hỏi lại **đúng một chỗ** bị mất.',
          'Nghe không hết là chuyện bình thường, kể cả với người giỏi. Hỏi lại gọn thì cuộc nói chuyện vẫn trôi.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['mobile-phone', 'oncoming-bus', 'ear', 'spiral-calendar'],
        caption: '**Vy** đang đứng ngoài đường thì **Nora** gọi. Tuần này góc tiếng Anh đổi chỗ. Xe cộ ồn nên Vy nghe hụt vài từ.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại. Ghi ra giấy bốn thứ: **ngày, giờ, chỗ gặp, mang gì**. **Lượt 2**: **1×**, điền chỗ còn trống. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd3-nghe-canh',
        title: 'A noisy phone call',
        note: 'Ghi lại: ngày, giờ, chỗ gặp, mang gì.',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: "Hi Vy, it's Nora. Can you hear me?", vi: 'Chào Vy, Nora đây. Bạn nghe mình không?' },
          { who: 'Vy', voice: 'us-nu', text: "Yes, but it's a bit noisy here.", vi: 'Có, nhưng ở đây hơi ồn.' },
          { who: 'Nora', voice: 'uk-nu', text: "OK, I'll be quick. The library is closed this Saturday, so we're meeting at a café.", vi: 'Ừ, mình nói nhanh thôi. Thứ Bảy này thư viện đóng cửa, nên bọn mình gặp ở quán cà phê.' },
          { who: 'Vy', voice: 'us-nu', text: "Sorry, we're meeting where?", vi: 'Xin lỗi, gặp ở đâu cơ?' },
          { who: 'Nora', voice: 'uk-nu', text: 'At a café. The small one next to the post office.', vi: 'Ở quán cà phê. Quán nhỏ cạnh bưu điện ấy.' },
          { who: 'Vy', voice: 'us-nu', text: 'Got it. What time?', vi: 'Rõ rồi. Mấy giờ?' },
          { who: 'Nora', voice: 'uk-nu', text: 'Half past two.', vi: 'Hai giờ rưỡi.' },
          { who: 'Vy', voice: 'us-nu', text: 'Did you say two or half past two?', vi: 'Bạn nói hai giờ hay hai giờ rưỡi?' },
          { who: 'Nora', voice: 'uk-nu', text: 'Half past two. Oh, and please bring a photo.', vi: 'Hai giờ rưỡi. À, nhớ mang theo một tấm ảnh nhé.' },
          { who: 'Vy', voice: 'us-nu', text: 'Bring a what?', vi: 'Mang cái gì cơ?' },
          { who: 'Nora', voice: 'uk-nu', text: 'A photo. A photo of a place you like.', vi: 'Một tấm ảnh. Ảnh một nơi bạn thích.' },
          { who: 'Vy', voice: 'us-nu', text: "OK. So that's Saturday, half past two, the café next to the post office, and I need a photo. Is that right?", vi: 'Ừ. Vậy là thứ Bảy, hai giờ rưỡi, quán cà phê cạnh bưu điện, và mình cần một tấm ảnh. Đúng không?' },
          { who: 'Nora', voice: 'uk-nu', text: 'Perfect. See you then!', vi: 'Chuẩn. Hẹn gặp bạn!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd3-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vì sao tuần này đổi chỗ?', options: ['Vì thư viện đóng cửa', 'Vì thư viện quá ồn', 'Vì Nora bận', 'Vì trời mưa'], correct: 0, why: '"**The library is closed** this Saturday, so we\'re meeting at a café." Chỗ ồn là chỗ Vy đang đứng.' },
          { q: 'Quán cà phê ở đâu?', options: ['Đối diện thư viện', 'Trong bưu điện', 'Gần nhà Vy', 'Cạnh bưu điện'], correct: 3, why: '"The small one **next to the post office**." next to = ngay cạnh.' },
          { q: 'Mấy giờ gặp?', options: ['Hai giờ', 'Hai giờ rưỡi', 'Một giờ rưỡi', 'Mười hai giờ rưỡi'], correct: 1, why: '"**Half past two**" = 2 giờ 30. Người Mỹ hay nói **two thirty**.' },
          { q: 'Vy cần mang gì?', options: ['Một quyển sách', 'Một cốc cà phê', 'Một tấm ảnh', 'Một cái máy ảnh'], correct: 2, why: '"Please bring **a photo**… of a place you like."' },
          { q: 'Cuối cuộc gọi, Vy làm gì để chắc chắn?', options: ['Bảo Nora nói lại từ đầu', 'Nói lại cả bốn thông tin', 'Nhờ Nora nhắn tin', 'Hẹn gọi lại sau'], correct: 1, why: 'Vy gom lại: "So that\'s Saturday, half past two… **Is that right?**"' },
        ],
      },
      { t: 'h', text: '2. Vy đã hỏi lại bằng ba cách' },
      {
        t: 'table',
        head: ['Bị mất gì', 'Cách hỏi', 'Câu của Vy'],
        rows: [
          ['Một chỗ trong câu', 'Nói lại phần nghe được, thay chỗ mất bằng **từ để hỏi**', "Sorry, we're meeting **where**?"],
          ['Tên một đồ vật', 'Giữ câu, thay đồ vật bằng **a what**', 'Bring **a what**?'],
          ['Không chắc giữa hai cái', 'Đưa cả hai ra để chọn', 'Did you say **two or half past two**?'],
        ],
        caption: 'Hai cách đầu rất thân mật. Với khách hàng hoặc người mới gặp, thêm Sorry và nói đủ: Sorry, where are we meeting?',
      },
      {
        t: 'dictation',
        id: 'bcd3-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Kiểm tra đường dây', spell: 'Can you hear me?', answer: 'Can you hear me?' },
          { label: 'Báo chỗ mình ồn', spell: "It's a bit noisy here.", answer: "It's a bit noisy here.", alt: ['It is a bit noisy here.'] },
          { label: 'Hỏi để chọn', spell: 'Did you say two or half past two?', answer: 'Did you say two or half past two?', alt: ['Did you say 2 or half past 2?'] },
          { label: 'Xác nhận', spell: 'Is that right?', answer: 'Is that right?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd3-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: hỏi lại một chỗ',
    goal: 'Hỏi lại đúng chỗ bị mất bằng where, when, what, who, which, rồi nói lại để xác nhận.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Bí quyết hôm nay: **nói lại phần nghe được**, rồi lên giọng ở từ để hỏi.', 'Người kia chỉ cần nói lại đúng một từ. Nhanh cho cả hai.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "It's a bit noisy here.", pos: 'câu', ipa: '/ɪts ə ˌbɪt ˈnɔɪzi hɪr/', vi: 'Chỗ mình hơi ồn.', ex: "Sorry, it's a bit noisy here.", exVi: 'Xin lỗi, chỗ mình hơi ồn.', more: 'Nói lý do trước khi hỏi lại thì người kia tự nói to hơn.' },
          { w: "Sorry, we're meeting where?", pos: 'câu', ipa: '/ˈsɑːri wɪr ˌmiːtɪŋ ˈwer/', vi: 'Xin lỗi, gặp ở đâu cơ?', ex: "Sorry, we're meeting where?", exVi: 'Xin lỗi, mình gặp nhau ở đâu cơ?', more: 'Từ để hỏi nằm **cuối câu** và lên giọng. Kiểu này chỉ dùng để hỏi lại.' },
          { w: 'Bring a what?', pos: 'câu', ipa: '/ˌbrɪŋ ə ˈwʌt/', vi: 'Mang cái gì cơ?', ex: 'Sorry, bring a what?', exVi: 'Xin lỗi, mang cái gì cơ?', more: 'Thân mật. Có **Sorry** ở đầu thì nghe nhẹ hơn.' },
          { w: 'Did you say … or …?', pos: 'mẫu', ipa: '/dɪdʒə ˌseɪ … ɔːr …/', vi: 'Bạn nói … hay …?', ex: 'Did you say Tuesday or Thursday?', exVi: 'Bạn nói thứ Ba hay thứ Năm?', more: 'Rất hợp với cặp từ dễ nhầm: thirteen/thirty, Tuesday/Thursday.' },
          { w: 'next to the post office', pos: 'cụm', ipa: '/ˌnekst tə ðə ˈpoʊst ˌɑːfɪs/', vi: 'cạnh bưu điện', ex: "It's next to the post office.", exVi: 'Nó ở cạnh bưu điện.' },
          { w: "I'll be quick.", pos: 'câu', ipa: '/aɪl bi ˈkwɪk/', vi: 'Mình nói nhanh thôi.', ex: "Do you have a minute? I'll be quick.", exVi: 'Bạn rảnh một phút không? Mình nói nhanh thôi.', more: 'Nghĩa là không mất nhiều thời gian của bạn, không phải là nói với tốc độ nhanh.' },
          { w: 'I got the time, but not the place.', pos: 'câu', ipa: '/aɪ ˌɡɑːt ðə ˈtaɪm bət ˌnɑːt ðə ˈpleɪs/', vi: 'Mình nghe được giờ, nhưng chưa nghe được chỗ.', ex: 'Sorry, I got the time, but not the place.', exVi: 'Xin lỗi, mình nghe được giờ rồi, nhưng chưa nghe được chỗ.', more: '**got** ở đây = nghe được, nắm được.' },
          { w: "So that's …", pos: 'mẫu', ipa: '/ˈsoʊ ðæts/', vi: 'Vậy là…', ex: "So that's Saturday at half past two.", exVi: 'Vậy là thứ Bảy lúc hai giờ rưỡi.', more: 'Mở đầu câu gom lại thông tin.' },
          { w: 'Is that right?', pos: 'câu', ipa: '/ɪz ˌðæt ˈraɪt/', vi: 'Đúng không?', ex: "So that's room twelve. Is that right?", exVi: 'Vậy là phòng mười hai. Đúng không?' },
          { w: 'See you then!', pos: 'câu', ipa: '/ˌsiː ju ˈðen/', vi: 'Hẹn gặp lúc đó nhé!', ex: 'Half past two is good. See you then!', exVi: 'Hai giờ rưỡi được đấy. Hẹn gặp nhé!', more: 'then = lúc đó, tức giờ vừa hẹn. Hẹn chỗ thì nói **See you there!**' },
          { w: 'No, I said …', pos: 'mẫu', ipa: '/ˈnoʊ aɪ ˌsed/', vi: 'Không, mình nói là…', ex: 'No, I said Thursday, not Tuesday.', exVi: 'Không, mình nói là thứ Năm, không phải thứ Ba.', more: 'Dùng khi người khác hoặc máy nghe nhầm. Với người thì nói nhẹ, đừng gằn giọng.' },
          { w: 'Cancel that.', pos: 'câu', ipa: '/ˈkænsl ˌðæt/', vi: 'Huỷ cái đó.', ex: 'Cancel that. Try again.', exVi: 'Huỷ cái đó. Thử lại.', more: 'Câu lệnh cho máy. Nói câu này với người khác thì nghe cộc.' },
        ],
      },
      { t: 'h', text: '2. Dựng câu hỏi lại' },
      { t: 'p', text: 'Che cột tiếng Anh. Nhìn tiếng Việt, tự nói câu hỏi lại, rồi bấm loa so.' },
      {
        t: 'examples',
        items: [
          { en: 'The bus leaves at… Sorry, the bus leaves when?', vi: 'Xe chạy lúc… Xin lỗi, xe chạy lúc nào cơ?' },
          { en: 'Ask for… Sorry, ask for who?', vi: 'Hỏi gặp… Xin lỗi, hỏi gặp ai cơ?' },
          { en: 'It costs… Sorry, it costs how much?', vi: 'Giá là… Xin lỗi, giá bao nhiêu cơ?' },
          { en: 'Take bus number… Sorry, which bus?', vi: 'Đi xe số… Xin lỗi, xe nào cơ?' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd3-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **lên giọng** ở từ để hỏi khi hỏi lại. Máy chấm được từng âm, còn giọng lên xuống thì bạn tự nghe lại và so với loa.',
        items: [
          { text: 'Can you hear me?', ipa: 'kən jə hɪr mi', vi: 'can đọc nhẹ /kən/, nhấn hear' },
          { text: "Sorry, we're meeting where?", ipa: 'sɑːri wɪr miːtɪŋ wer', vi: 'lên giọng ở where' },
          { text: 'Did you say two or half past two?', ipa: 'dɪd jə seɪ tuː ɔːr hæf pæst tuː', vi: 'did you nói nhanh nghe như /dɪdʒə/' },
          { text: "It's next to the post office.", ipa: 'ɪts nekst tə ðə poʊst ɑːfɪs', vi: 'next to: chỉ bật một âm /t/' },
          { text: 'No, I said Thursday.', ipa: 'noʊ aɪ sed θɝːzdeɪ', vi: 'Thursday: /θ/ đầu lưỡi chạm răng, không phải /t/' },
          { text: 'Is that right?', ipa: 'ɪz ðæt raɪt', vi: 'lên giọng ở right' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Sorry, + phần nghe được + từ để hỏi?',
            vi: 'Giữ nguyên thứ tự câu của người kia. Chỉ dùng khi hỏi lại điều vừa nghe.',
            examples: [
              { en: 'Sorry, you live where?', vi: 'Xin lỗi, bạn sống ở đâu cơ?' },
              { en: 'Sorry, it starts when?', vi: 'Xin lỗi, bắt đầu lúc nào cơ?' },
              { en: 'Sorry, you met who?', vi: 'Xin lỗi, bạn gặp ai cơ?' },
            ],
          },
          {
            formula: 'Did you say + A or B?',
            vi: 'Khi phân vân giữa hai từ nghe giống nhau.',
            examples: [
              { en: 'Did you say thirteen or thirty?', vi: 'Bạn nói mười ba hay ba mươi?' },
              { en: 'Did you say five or nine?', vi: 'Bạn nói năm hay chín?' },
              { en: 'Did you say left or right?', vi: 'Bạn nói trái hay phải?' },
            ],
          },
          {
            formula: "So that's + thông tin 1, thông tin 2. Is that right?",
            vi: 'Gom lại cuối cuộc nói chuyện. Sai chỗ nào người kia sẽ sửa ngay chỗ đó.',
            examples: [
              { en: "So that's Friday at nine. Is that right?", vi: 'Vậy là thứ Sáu lúc chín giờ. Đúng không?' },
              { en: "So that's two coffees and one tea. Is that right?", vi: 'Vậy là hai cà phê và một trà. Đúng không?' },
              { en: "So that's bus number eight. Is that right?", vi: 'Vậy là xe buýt số tám. Đúng không?' },
            ],
          },
        ],
      },
      {
        t: 'build',
        id: 'bcd3-xep-cau',
        title: 'Xếp câu rồi nói to (4 câu)',
        items: [
          { vi: 'Xin lỗi, xe chạy lúc nào cơ?', chips: ['Sorry,', 'the bus', 'leaves', 'when?', 'where?'], answer: ['Sorry,', 'the bus', 'leaves', 'when?'] },
          { vi: 'Bạn nói năm hay chín?', chips: ['Did', 'you', 'say', 'five', 'or', 'nine?', 'said'], answer: ['Did', 'you', 'say', 'five', 'or', 'nine?'] },
          { vi: 'Mình nghe được giờ, nhưng chưa nghe được chỗ.', chips: ['I got', 'the time,', 'but not', 'the place.', 'the day.'], answer: ['I got', 'the time,', 'but not', 'the place.'] },
          { vi: 'Không, mình nói là thứ Năm, không phải thứ Ba.', chips: ['No,', 'I said', 'Thursday,', 'not', 'Tuesday.', 'say'], answer: ['No,', 'I said', 'Thursday,', 'not', 'Tuesday.'] },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd3-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (5 câu)',
        kind: 'translate',
        grammar: "Sorry, … where / when / who? · Did you say … or …? · So that's …",
        items: [
          { q: 'Bạn nói thứ Ba hay thứ Năm?', hint: 'did you say', answers: ['Did you say Tuesday or Thursday?', 'Was that Tuesday or Thursday?', 'Is that Tuesday or Thursday?'], why: 'Sau **Did you** là động từ nguyên mẫu: say.' },
          { q: 'Xin lỗi, bạn sống ở đâu cơ?', hint: 'hỏi lại điều vừa nghe', answers: ['Sorry, you live where?', 'Sorry, where do you live?', 'Sorry, where did you say you live?'], why: 'Hỏi lại kiểu thân mật: **you live where?** Hỏi đầy đủ: **where do you live?**' },
          { q: 'Vậy là thứ Sáu lúc chín giờ.', hint: "so that's", answers: ["So that's Friday at nine.", "So that's Friday at 9.", "So that's Friday at nine o'clock.", "So it's Friday at nine.", "So it's Friday at 9.", 'So Friday at nine.', "So that's nine on Friday.", "So that's nine o'clock on Friday."], why: "**So that's** mở đầu câu gom lại." },
          { q: 'Đúng không?', hint: 'right', answers: ['Is that right?', 'Right?', 'Is that correct?', "That's right?", 'Is it right?'], why: 'Is that right? dùng để kiểm lại thông tin.' },
          { q: 'Chỗ mình hơi ồn.', hint: 'a bit, noisy', answers: ["It's a bit noisy here.", "It's a little noisy here.", "It's a bit loud here.", "It's a little loud here.", "It's kind of noisy here.", "It's quite noisy here."], why: 'Nói về một nơi thì mở bằng **It\'s**, không nói "Here is noisy".' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~Here is noisy.~~ → **It\'s noisy here.**',
          '~~What did you said?~~ → **What did you say?** Có did thì động từ về nguyên mẫu.',
          'Chỉ nói **"What?"** không sai ngữ pháp, nhưng dễ nghe cộc với người chưa thân. Thêm Sorry: **"Sorry, what?"**',
          'Gật đầu, nói "Yes, yes" khi chưa hiểu. Đây là lỗi tốn nhất: đi nhầm chỗ, làm nhầm việc. Hỏi lại một câu vẫn nhanh hơn.',
          '**half past two** = 2 giờ 30, người Mỹ hay nói **two thirty**. Người Anh còn nói gọn **half two**, cũng là 2 giờ 30, không phải 1 giờ 30.',
          'thirteen nhấn cuối, thirty nhấn đầu. Khi vẫn chưa rõ, hỏi **"One three or three zero?"**',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd3-tu-noi',
    kind: 'speaking',
    title: 'Hỏi lại ngay & kể lại một tin nhắn thoại',
    goal: 'Nghe câu nào hỏi lại được câu đó, rồi thuật lại một tin nhắn thoại trong 30 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Hôm nay không trả lời câu hỏi, mà **đặt câu hỏi lại**.', 'Hỏi trong vòng một hai giây. Câu hỏi chỉ cần ba bốn từ.'] },
      { t: 'h', text: '1. Năm câu nói bất ngờ' },
      { t: 'p', text: 'Giả vờ bạn **nghe hụt con số hoặc cái tên** trong mỗi câu. Nghe một câu, bấm dừng, hỏi lại đúng chỗ đó, rồi mới nghe câu tiếp.' },
      {
        t: 'listen',
        id: 'bcd3-hoi-bat-ngo',
        title: 'Five quick messages',
        note: 'Đừng mở lời thoại. Hỏi lại: xe nào, mấy giờ, ai, ở đâu, bao nhiêu.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Take bus number fifteen.', vi: 'Đi xe buýt số mười lăm nhé.' },
          { who: '2', voice: 'uk-nu', text: 'The class starts at ten past eight.', vi: 'Lớp bắt đầu lúc tám giờ mười.' },
          { who: '3', voice: 'us-nam', text: 'You can ask Mr. Omar about it.', vi: 'Bạn hỏi chú Omar chuyện đó nhé.' },
          { who: '4', voice: 'uk-nu', text: 'Leave your bag in room nine.', vi: 'Để túi ở phòng số chín nhé.' },
          { who: '5', voice: 'us-nam', text: "It's forty thousand dong.", vi: 'Bốn mươi nghìn đồng.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd3-dap-nao',
        title: 'Câu hỏi lại nào đúng chỗ? (5 câu)',
        items: [
          { q: 'Câu số 1, bạn mất **số xe**.', options: ['Sorry, take what?', 'Sorry, which bus?', 'Sorry, whose bus?'], correct: 1, why: '**which bus** hỏi xe nào trong nhiều xe. "take what?" làm người ta tưởng bạn mất cả chữ bus.' },
          { q: 'Câu số 2, bạn mất **giờ**.', options: ['Sorry, it starts where?', 'Sorry, who starts it?', 'Sorry, it starts when?'], correct: 2, why: 'Mất giờ thì hỏi **when** hoặc **what time**.' },
          { q: 'Câu số 3, bạn mất **tên người**.', options: ['Sorry, ask who?', 'Sorry, ask what?', 'Sorry, ask when?'], correct: 0, why: 'Mất người thì hỏi **who**.' },
          { q: 'Câu số 4, bạn không chắc **năm hay chín**.', options: ['Did you say room five or nine?', 'Did you say my room or yours?', 'Did you say a big room or not?'], correct: 0, why: 'five và nine cùng nguyên âm /aɪ/ nên dễ nhầm. Đưa cả hai ra để người kia chọn.' },
          { q: 'Câu số 5, bạn mất **giá tiền**.', options: ['Sorry, how many?', 'Sorry, how much?', 'Sorry, how long?'], correct: 1, why: 'Giá tiền thì hỏi **how much**. how many hỏi số lượng đồ vật.' },
        ],
      },
      { t: 'h', text: '2. Nghe tin nhắn thoại rồi kể lại' },
      { t: 'p', text: 'Quân để lại tin nhắn cho Vy. Nghe hai lượt, ghi **ba ý**: cái gì xong, đến lấy khi nào, mang gì.' },
      {
        t: 'listen',
        id: 'bcd3-tin-nhan',
        title: 'A voice message from Quân',
        note: 'Ghi ba ý trước khi mở lời thoại.',
        lines: [
          { who: 'Quân', voice: 'us-nam', text: "Hi Vy, it's Quân. Good news! Your laptop is ready.", vi: 'Chào Vy, Quân đây. Tin vui! Máy của bạn sửa xong rồi.' },
          { who: 'Quân', voice: 'us-nam', text: 'You can come and get it on Thursday, after four.', vi: 'Bạn qua lấy vào thứ Năm, sau bốn giờ nhé.' },
          { who: 'Quân', voice: 'us-nam', text: 'And please bring your charger. I want to check it, too. Bye!', vi: 'Nhớ mang theo sạc nhé. Mình muốn kiểm tra cả sạc nữa. Chào bạn!' },
        ],
      },
      { t: 'p', text: 'Kể lại cho người khác thì đổi **your** thành **my**, **you** thành **I**. Đây là một cách kể:' },
      {
        t: 'examples',
        items: [
          { en: 'Quân called. My laptop is ready.', vi: 'Quân gọi. Máy của mình sửa xong rồi.' },
          { en: 'I can get it on Thursday, after four.', vi: 'Mình qua lấy được vào thứ Năm, sau bốn giờ.' },
          { en: 'I need to bring my charger, too.', vi: 'Mình cần mang theo cả sạc nữa.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd3-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'You are Vy. What did Quân say in his message? Tell me everything.',
          'Tell me your plan for one day this week. Say the day, the time and the place.',
          'You are on the phone and it is noisy. You miss the time. What do you say?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: khi máy nghe nhầm' },
      { t: 'p', text: 'Trợ lý trên máy cũng nghe hụt. Nói chậm lại một chút, nhấn vào **từ bị nhầm**, đừng nói lại cả đoạn dài.' },
      {
        t: 'examples',
        items: [
          { en: 'No, I said Thursday, not Tuesday.', vi: 'Không, mình nói là thứ Năm, không phải thứ Ba.' },
          { en: 'Cancel that.', vi: 'Huỷ cái đó.' },
          { en: 'Go back.', vi: 'Quay lại.' },
          { en: 'Try again.', vi: 'Thử lại.' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd3-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 3',
    goal: 'Làm 21 câu ngắn, khoảng một phần ba là ôn Ngày 1 và Ngày 2.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd3-kt-chon',
        title: 'Chọn câu hợp nhất (6 câu)',
        items: [
          { q: '"The shop is on ### Street." Bạn mất tên đường:', options: ['Sorry, which street?', 'Sorry, which shop?', 'Sorry, what time?'], correct: 0, why: 'Mất tên đường thì hỏi **which street**.' },
          { q: '"Please buy a ###." Bạn mất tên món đồ:', options: ['Sorry, buy when?', 'Sorry, who buys?', 'Sorry, buy a what?'], correct: 2, why: 'Giữ phần nghe được: buy **a what?**' },
          { q: 'Phân vân 13 hay 30:', options: ['Do you said thirteen or thirty?', 'Did you say thirteen or thirty?', 'Did you said thirteen or thirty?'], correct: 1, why: 'Did you + **say**.' },
          { q: 'Gom lại thông tin cuối cuộc gọi:', options: ["So that's Monday at ten. Is that right?", 'So what is Monday at ten? Is it right?', 'So Monday is ten. Are you right?'], correct: 0, why: "**So that's** + thông tin. **Is that right?**" },
          { q: '(Ôn Ngày 2) Đi xe buýt mất bao lâu?', options: ['How long you take by bus?', 'How long does it take by bus?', 'How long time is by bus?'], correct: 1, why: 'How long **does it take**…?' },
          { q: '(Ôn Ngày 1) "Do you speak Japanese?" Bạn định học nhưng giờ chưa biết:', options: ['Not now on.', 'No yet.', 'Not yet.'], correct: 2, why: '**Not yet** = tới giờ thì chưa.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd3-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'A: "Meet me at the ###." B: "Sorry, meet you ___?"', hint: 'mất địa điểm', answers: ['where', 'at where'], why: 'Mất chỗ thì hỏi **where**.' },
          { q: 'Did you ___ Tuesday or Thursday?', hint: 'nói', answers: ['say', 'mean'], why: 'Did you + nguyên mẫu. "Did you mean" = ý bạn là, cũng hợp.' },
          { q: "The café is next ___ the post office.", hint: 'giới từ', answers: ['to'], why: 'next **to**' },
          { q: 'I got the time, ___ not the place.', hint: 'nhưng', answers: ['but'], why: 'got the time, **but not** the place' },
          { q: '(Ôn Ngày 2) It ___ me about ten minutes.', hint: 'mất (thời gian)', answers: ['takes', 'took'], why: 'It **takes** me… Nói chuyện hôm qua thì **took**.' },
          { q: "(Ôn Ngày 1) I'm from Hue, but I ___ in Da Nang now.", hint: 'sống', answers: ['live', 'am living', "'m living"], why: 'Đang đúng ở hiện tại: **live**.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd3-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Bạn nghe mình không?', hint: 'hear', answers: ['Can you hear me?', 'Do you hear me?', 'Can you hear me now?', 'Can you hear me OK?', 'Can you hear me okay?'] },
          { q: 'Xin lỗi, xe buýt nào cơ?', hint: 'which', answers: ['Sorry, which bus?', 'Sorry, which bus is it?', 'Sorry, what bus?', 'Sorry, which one?', 'Sorry, which bus was that?'] },
          { q: 'Không, mình nói là thứ Năm.', hint: 'said', answers: ['No, I said Thursday.', "No, I said it's Thursday.", "No, it's Thursday."] },
          { q: 'Hẹn gặp lúc đó nhé!', hint: 'then', answers: ['See you then!', "I'll see you then."] },
          { q: '(Ôn Ngày 2) Mình đi làm bằng xe máy.', hint: 'by', answers: ['I go to work by motorbike.', 'I go to work on my motorbike.', 'I go to work by motorcycle.', 'I ride my motorbike to work.', 'I ride a motorbike to work.', 'I go to work on a motorbike.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd3-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Chỗ', spell: "It's next to the post office.", answer: "It's next to the post office.", alt: ['It is next to the post office.'] },
          { label: 'Giờ', spell: 'The class starts at half past two.', answer: 'The class starts at half past two.' },
          { label: 'Thứ', spell: 'I said Thursday, not Tuesday.', answer: 'I said Thursday, not Tuesday.' },
          { label: 'Mang theo', spell: 'Please bring a photo.', answer: 'Please bring a photo.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 4: kể **cuối tuần vừa rồi** cho bạn nghe, kể cả chuyện không như ý. Tối nay nhớ lại một việc bạn làm cuối tuần trước.'] },
    ],
  },
];
