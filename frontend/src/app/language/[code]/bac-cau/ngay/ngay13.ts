/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 13: sức khoẻ thường ngày. Nói mình bị gì, từ lúc nào, xin nghỉ, và hỏi thăm.
 * Giao tiếp Ngày 7 dạy đi khám và mua thuốc; ngày này chỉ là lời nói ở chỗ làm và với bạn bè, không khuyên dùng thuốc.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd13-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_13: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd13-nghe',
    kind: 'listening',
    title: 'Nghe: mất giọng đúng ngày quay',
    goal: 'Nghe một cuộc gọi xin nghỉ và một tin nhắn hỏi thăm, biết ai bị gì và mai có đi làm không.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: so hai món đồ trên bàn bằng ba câu của Ngày 12: **khác nhau chính, cái này hơn gì, mình chọn cái nào**.',
          'Hôm nay bạn nói được **mình bị gì, từ lúc nào**, rồi **xin nghỉ** hoặc **dời việc** cho gọn.',
          'Bài này dạy lời nói, không thay lời bác sĩ. Đau ngực, khó thở, ngất thì gọi **115** ngay.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['mobile-phone', 'studio-microphone', 'teacup-without-handle', 'books'],
        caption: 'Bảy giờ sáng thứ Tư. Hôm qua **Vy** quay video dưới mưa cả buổi. Cô gọi cho **anh Bình**, quản lý hiệu sách.',
      },
      { t: 'p', text: '**Lượt 1**: **0.75×**, chưa mở lời thoại, nghe xem Vy bị **mấy chỗ khó chịu**. **Lượt 2**: **1×**, nghe xem ai làm thay. **Lượt 3**: mở lời thoại, đọc theo.' },
      {
        t: 'listen',
        id: 'bcd13-nghe-canh',
        title: 'I almost lost my voice',
        note: 'Vy bị gì? Anh Bình bảo Vy làm gì? Mai Vy có đi làm không?',
        lines: [
          { who: 'Vy', voice: 'us-nu', text: "Hi, Mr. Binh. It's Vy. I don't feel great today.", vi: 'Chào anh Bình. Em Vy đây ạ. Hôm nay em thấy không khoẻ lắm.' },
          { who: 'Anh Bình', voice: 'uk-nam', text: "Oh no. You sound different. What's wrong?", vi: 'Ôi. Giọng em nghe khác hẳn. Em bị sao thế?' },
          { who: 'Vy', voice: 'us-nu', text: 'I have a sore throat, and I almost lost my voice.', vi: 'Em bị đau họng, và gần như mất giọng rồi ạ.' },
          { who: 'Anh Bình', voice: 'uk-nam', text: 'When did it start?', vi: 'Bị từ lúc nào?' },
          { who: 'Vy', voice: 'us-nu', text: 'Last night. I was out in the rain all afternoon.', vi: 'Từ tối qua ạ. Cả chiều em ở ngoài mưa.' },
          { who: 'Anh Bình', voice: 'uk-nam', text: 'Do you have a fever?', vi: 'Có sốt không?' },
          { who: 'Vy', voice: 'us-nu', text: "No, no fever. It's nothing serious, but I can't talk to customers. Can I take the day off?", vi: 'Không ạ, không sốt. Không nặng đâu, nhưng em không nói chuyện với khách được. Em xin nghỉ hôm nay được không ạ?' },
          { who: 'Anh Bình', voice: 'uk-nam', text: 'Of course. Stay home, drink something warm, and don\'t talk too much.', vi: 'Được chứ. Em ở nhà, uống gì đó ấm, và đừng nói nhiều.' },
          { who: 'Vy', voice: 'us-nu', text: "Thank you. The new books are coming at ten. Can someone help with that?", vi: 'Em cảm ơn anh. Mười giờ sách mới về. Có ai làm giúp việc đó được không ạ?' },
          { who: 'Anh Bình', voice: 'uk-nam', text: "Don't worry, I'll do it. If you're not better tomorrow, you should see a doctor.", vi: 'Đừng lo, để anh làm. Nếu mai chưa đỡ thì em nên đi khám.' },
          { who: 'Vy', voice: 'us-nu', text: "OK, I will. I'll text you tonight.", vi: 'Vâng, em sẽ đi. Tối nay em nhắn anh ạ.' },
        ],
      },
      {
        t: 'listen',
        id: 'bcd13-tin-nhan',
        title: 'A voice message from Nora',
        note: 'Nora dời việc gì, và chúc Vy câu gì?',
        lines: [
          { who: 'Nora', voice: 'uk-nu', text: "Hi Vy! Quân told me you're sick. Don't come to the library on Saturday. We can do your talk next week.", vi: 'Chào Vy! Quân bảo mình là bạn ốm. Thứ Bảy đừng tới thư viện nhé. Bài nói của bạn để tuần sau cũng được.' },
          { who: 'Nora', voice: 'uk-nu', text: 'Get some rest, and get well soon!', vi: 'Nghỉ ngơi đi, và mau khoẻ nhé!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd13-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Vy bị gì?', options: ['Đau đầu và sốt', 'Đau họng, gần mất giọng', 'Đau lưng, không đi được', 'Đau bụng từ sáng nay'], correct: 1, why: '"I have **a sore throat**, and I almost **lost my voice**."' },
          { q: 'Bị từ lúc nào?', options: ['Sáng nay', 'Hai hôm trước', 'Tối qua', 'Tuần trước'], correct: 2, why: '"When did it start?" "**Last night**."' },
          { q: 'Vì sao Vy không làm được hôm nay?', options: ['Vì không nói chuyện với khách được', 'Vì phải đi quay video tiếp', 'Vì phải tới bệnh viện lúc mười giờ', 'Vì hôm nay hiệu sách không mở'], correct: 0, why: '"It\'s nothing serious, but **I can\'t talk to customers**."' },
          { q: 'Ai lo sách mới về lúc mười giờ?', options: ['Vẫn là Vy', 'Bạn Quân', 'Bạn Nora', 'Anh Bình'], correct: 3, why: '"Don\'t worry, **I\'ll do it**."' },
          { q: 'Nora nói gì về bài nói của Vy?', options: ['Để tuần sau', 'Để Quân nói thay', 'Vẫn làm thứ Bảy', 'Làm qua điện thoại'], correct: 0, why: '"We can do your talk **next week**."' },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd13-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Không khoẻ', spell: "I don't feel great today.", answer: "I don't feel great today.", alt: ['I do not feel great today.'] },
          { label: 'Bị gì', spell: 'I have a sore throat.', answer: 'I have a sore throat.' },
          { label: 'Xin nghỉ', spell: 'Can I take the day off?', answer: 'Can I take the day off?' },
          { label: 'Từ lúc nào', spell: 'When did it start?', answer: 'When did it start?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd13-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: bị gì, xin gì, chúc gì',
    goal: 'Nói trôi 12 cụm câu về sức khoẻ thường ngày và xin nghỉ bằng ba câu ngắn.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Xin nghỉ chỉ cần ba câu: **bị gì → không làm được gì → xin gì**.', 'Khi thay từ, dùng một lần bạn bị ốm thật.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "I don't feel great today.", pos: 'câu', ipa: '/aɪ ˌdoʊnt fiːl ˈɡreɪt təˌdeɪ/', vi: 'Hôm nay mình không khoẻ lắm.', ex: "I don't feel great today. Can we talk tomorrow?", exVi: 'Hôm nay mình không khoẻ lắm. Mai mình nói chuyện được không?', more: 'Cách nói nhẹ. Dùng được cả khi mệt lẫn khi hơi ốm.' },
          { w: "What's wrong?", pos: 'câu', ipa: '/ˌwʌts ˈrɔːŋ/', vi: 'Bạn bị sao thế?', ex: "You look tired. What's wrong?", exVi: 'Trông bạn mệt quá. Bạn bị sao thế?', more: 'Hỏi nhẹ nhàng, xuống giọng. Chữ w trong wrong câm.' },
          { w: 'I have a sore throat.', pos: 'câu', ipa: '/aɪ ˌhæv ə ˌsɔːr ˈθroʊt/', vi: 'Mình bị đau họng.', ex: 'I have a sore throat, so I need some warm water.', exVi: 'Mình bị đau họng nên cần chút nước ấm.', more: 'Bệnh thường nói bằng **have a**: a headache, a cold, a fever.' },
          { w: 'I lost my voice.', pos: 'câu', ipa: '/aɪ ˌlɔːst maɪ ˈvɔɪs/', vi: 'Mình bị mất giọng.', ex: "I lost my voice, so there's no video this week.", exVi: 'Mình bị mất giọng nên tuần này không có video.', more: 'lose → **lost**. Nói được chút ít thì **almost lost**.' },
          { w: 'When did it start?', pos: 'câu', ipa: '/ˈwen dɪd ɪt ˌstɑːrt/', vi: 'Bị từ lúc nào?', ex: 'Your back hurts? When did it start?', exVi: 'Bạn đau lưng à? Bị từ lúc nào?', more: 'Đáp: **Last night. / This morning. / Two days ago.**' },
          { w: "It's nothing serious.", pos: 'câu', ipa: '/ɪts ˌnʌθɪŋ ˈsɪriəs/', vi: 'Không nặng đâu.', ex: "I have a cold, but it's nothing serious.", exVi: 'Mình bị cảm, nhưng không nặng đâu.', more: 'Nói cho người kia khỏi lo.' },
          { w: 'take the day off', pos: 'cụm', ipa: '/ˌteɪk ðə ˌdeɪ ˈɔːf/', vi: 'nghỉ làm hôm đó', ex: 'Can I take the day off tomorrow?', exVi: 'Mai em xin nghỉ được không ạ?', more: 'Nghỉ nửa ngày: **take the morning off**.' },
          { w: 'go home early', pos: 'cụm', ipa: '/ˌɡoʊ ˌhoʊm ˈɝːli/', vi: 'về sớm', ex: 'I have a bad headache. Can I go home early?', exVi: 'Em đau đầu quá. Em về sớm được không ạ?', more: 'go home, không có to.' },
          { w: 'You should see a doctor.', pos: 'câu', ipa: '/ju ʃəd ˌsiː ə ˈdɑːktər/', vi: 'Bạn nên đi khám.', ex: "It's not getting better. You should see a doctor.", exVi: 'Mãi không đỡ. Bạn nên đi khám.', more: '**see a doctor**, không nói ~~meet a doctor~~ khi đi khám.' },
          { w: "I'm feeling better now.", pos: 'câu', ipa: '/aɪm ˌfiːlɪŋ ˈbetər ˌnaʊ/', vi: 'Giờ mình đỡ rồi.', ex: "Thanks for asking. I'm feeling better now.", exVi: 'Cảm ơn bạn đã hỏi. Giờ mình đỡ rồi.', more: 'better ở đây = khoẻ hơn lúc trước, chưa chắc đã khỏi hẳn.' },
          { w: 'I need a break.', pos: 'câu', ipa: '/aɪ ˌniːd ə ˈbreɪk/', vi: 'Mình cần nghỉ một lát.', ex: 'My eyes are tired. I need a break.', exVi: 'Mắt mình mỏi rồi. Mình cần nghỉ một lát.', more: 'Hợp khi họp dài, dạy lâu, quay lâu: **Let\'s take a five-minute break.**' },
          { w: 'Get well soon!', pos: 'câu', ipa: '/ˌɡet ˌwel ˈsuːn/', vi: 'Mau khoẻ nhé!', ex: "Don't worry about work. Get well soon!", exVi: 'Đừng lo việc. Mau khoẻ nhé!' },
        ],
      },
      { t: 'h', text: '2. Ba kiểu nói "đau"' },
      {
        t: 'table',
        head: ['Kiểu', 'Dùng khi', 'Ví dụ'],
        rows: [
          ['I have a …', 'Bệnh, chỗ đau có tên gọi', 'I have a headache. / I have a cold.'],
          ['My … hurts.', 'Một chỗ trên người đang đau', 'My arm hurts. / My feet hurt.'],
          ['I feel …', 'Cảm giác chung', 'I feel tired. / I feel cold.'],
        ],
        caption: 'Người Mỹ thường nói I have a headache. Người Anh còn nói I\'ve got a headache. Hai câu như nhau. "I have a cold" là bị cảm, còn "I feel cold" là thấy lạnh.',
      },
      {
        t: 'phatam',
        id: 'bcd13-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: /θ/ trong **throat, nothing**, và /k/ cuối trong **headache, break**.',
        items: [
          { text: 'I have a sore throat.', ipa: 'aɪ hæv ə sɔːr θroʊt', vi: 'throat: đưa lưỡi ra giữa răng rồi sang /r/' },
          { text: 'I have a headache.', ipa: 'aɪ hæv ə hedeɪk', vi: 'headache kết thúc bằng /k/, đọc "hed-eik"' },
          { text: "It's nothing serious.", ipa: 'ɪts nʌθɪŋ sɪriəs', vi: 'nothing có /θ/ ở giữa' },
          { text: 'Can I take the day off?', ipa: 'kən aɪ teɪk ðə deɪ ɔːf', vi: 'off kết thúc bằng /f/' },
          { text: 'You should see a doctor.', ipa: 'ju ʃəd siː ə dɑːktər', vi: 'doctor có /k/ trước /t/' },
          { text: 'I need a break.', ipa: 'aɪ niːd ə breɪk', vi: 'need‿a nối liền; break có /k/ cuối' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: "I have a …, so I can't …",
            vi: 'Bị gì, nên không làm được gì. Hai ý này là đủ cho người quản lý.',
            examples: [
              { en: "I have a bad cold, so I can't teach today.", vi: 'Mình bị cảm nặng nên hôm nay không dạy được.' },
              { en: "I have a headache, so I can't look at a screen.", vi: 'Mình đau đầu nên không nhìn màn hình được.' },
              { en: "My hand hurts, so I can't type fast.", vi: 'Tay mình đau nên không gõ nhanh được.' },
            ],
          },
          {
            formula: 'Can I …?',
            vi: 'Xin phép. Với cấp trên, thêm please hoặc đổi thành Could I…?',
            examples: [
              { en: 'Can I work from home today?', vi: 'Hôm nay em làm ở nhà được không ạ?' },
              { en: 'Can I join the call without my camera?', vi: 'Em vào cuộc gọi mà không bật máy quay được không ạ?' },
              { en: 'Could I go home early, please?', vi: 'Em về sớm được không ạ?' },
            ],
          },
          {
            formula: "You should … / You shouldn't …",
            vi: 'Khuyên nhẹ. Sau should là động từ nguyên mẫu.',
            examples: [
              { en: 'You should get some rest.', vi: 'Bạn nên nghỉ ngơi.' },
              { en: "You shouldn't work so late.", vi: 'Bạn không nên làm muộn thế.' },
              { en: 'You should drink more water.', vi: 'Bạn nên uống thêm nước.' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd13-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: "I have a … · My … hurts. · Can I …? · You should …",
        items: [
          { q: 'Mình bị đau đầu.', hint: 'have', answers: ['I have a headache.', "I've got a headache.", 'My head hurts.', 'I have got a headache.'], why: 'have **a** headache' },
          { q: 'Chân mình đau. (một chân)', hint: 'leg, hurt', answers: ['My leg hurts.', 'My foot hurts.', 'My leg is hurting.', 'My foot is hurting.', 'I have a sore leg.', 'I have a sore foot.'], why: 'Một chân: hurt**s**. Hai chân: My legs hurt.' },
          { q: 'Mai em xin nghỉ được không ạ?', hint: 'day off', answers: ['Can I take the day off tomorrow?', 'Can I take tomorrow off?', 'Could I take the day off tomorrow?', 'Could I take tomorrow off?', 'Can I have the day off tomorrow?', 'Could I have the day off tomorrow?', 'Can I have tomorrow off?', 'Can I take a day off tomorrow?', 'May I take the day off tomorrow?', 'Can I take the day off tomorrow, please?', 'Could I take the day off tomorrow, please?'], why: 'take the day **off**' },
          { q: 'Bạn nên nghỉ ngơi.', hint: 'should', answers: ['You should get some rest.', 'You should rest.', 'You should take a rest.', 'You should have a rest.', 'You should take some rest.'], why: 'should + nguyên mẫu, không có to.' },
          { q: 'Mình bị cảm nên hôm nay không quay được.', hint: 'cold, film', answers: ["I have a cold, so I can't film today.", "I've got a cold, so I can't film today.", "I can't film today because I have a cold.", "I have a cold, so I can't make a video today.", "I can't film today because I've got a cold.", "I have a cold, so I can't record today.", "I have a cold, so I'm not filming today."], why: 'I have **a** cold, **so** I can\'t…' },
          { q: 'Giờ mình đỡ rồi, cảm ơn bạn.', hint: 'better', answers: ["I'm feeling better now, thanks.", "I'm feeling better now, thank you.", 'I feel better now, thanks.', 'I feel better now, thank you.', "I'm better now, thanks.", "I'm better now, thank you."], why: 'feeling **better**' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I\'m headache.~~ → **I have a headache.**',
          '~~I have a hurt leg.~~ khi chỉ muốn nói đang đau → **My leg hurts.**',
          '~~I should to rest.~~ → **I should rest.**',
          '~~I\'m very cold~~ khi bị cảm → **I have a bad cold.** I\'m cold là mình thấy lạnh.',
          'Xin nghỉ không cần kể hết triệu chứng. Muốn giữ riêng tư thì **"I\'m not well today."** là đủ, tuỳ quy định chỗ bạn làm.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd13-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & xin nghỉ một buổi',
    goal: 'Đáp ngay 5 câu hỏi thăm, rồi tự gọi điện xin nghỉ trong 45 giây, có nhờ người làm thay.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Được hỏi thăm thì đáp **tình trạng + cảm ơn**.', 'Xin nghỉ thì nói luôn việc nào **đang dở** và ai lo được. Người quản lý cần biết điều đó nhất.'] },
      { t: 'h', text: '1. Năm câu hỏi bất ngờ' },
      { t: 'p', text: 'Tưởng tượng bạn đang **bị cảm**. Đừng mở lời thoại. Nghe một câu, dừng, đáp to.' },
      {
        t: 'listen',
        id: 'bcd13-hoi-bat-ngo',
        title: 'Five quick questions',
        note: 'Bạn đang bị cảm nhẹ từ hôm qua.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'You look tired. Are you OK?', vi: 'Trông bạn mệt. Bạn ổn không?' },
          { who: '2', voice: 'uk-nu', text: 'When did it start?', vi: 'Bị từ lúc nào?' },
          { who: '3', voice: 'uk-nam', text: 'Do you need anything from the shop?', vi: 'Bạn cần mua gì ở cửa hàng không?' },
          { who: '4', voice: 'us-nam', text: 'Can you still come to the meeting?', vi: 'Bạn vẫn đi họp được chứ?' },
          { who: '5', voice: 'uk-nu', text: 'My eyes hurt. I looked at a screen all day.', vi: 'Mắt mình đau. Mình nhìn màn hình cả ngày.' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd13-dap-nao',
        title: 'Lời đáp nào hợp với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['Yes, I look at you.', 'I have a cold, but it\'s OK.', 'Yes, I am cold weather.'], correct: 1, why: 'Nói tình trạng và cho người ta yên tâm.' },
          { q: 'Câu số 2', options: ['Yesterday morning.', 'Tomorrow morning.', 'For the morning.'], correct: 0, why: '"**When did**" hỏi lúc đã qua.' },
          { q: 'Câu số 3', options: ['Yes, the shop is open.', 'No, I bought the shop.', 'Some oranges, please.'], correct: 2, why: 'Hỏi cần gì thì nói **món cần**.' },
          { q: 'Câu số 4, bạn chỉ nghe được thôi', options: ['Yes. Can I join online?', 'Yes, I came last week.', 'No, the meeting is sick.'], correct: 0, why: 'Đề nghị cách khác: **join online**.' },
          { q: 'Câu số 5', options: ['You should look at it more.', 'You should buy my eyes.', 'You should take a break.'], correct: 2, why: 'Khuyên nhẹ bằng **You should…**' },
        ],
      },
      { t: 'h', text: '2. Gọi xin nghỉ, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Năm ý',
        steps: [
          { label: 'Chào, nói tên', sub: "Hi …, it's …" },
          { label: 'Bị gì, từ lúc nào', sub: 'I have a … It started …' },
          { label: 'Xin gì', sub: 'Can I take the day off?' },
          { label: 'Việc dang dở', sub: 'Can someone help with …?' },
          { label: 'Hẹn báo lại', sub: "I'll text you tonight." },
        ],
      },
      {
        t: 'dialogue',
        title: 'Quân để lại lời nhắn cho chị chủ tiệm',
        lines: [
          { who: 'Quân', role: 'b', text: "Hi Mai, it's Quân. I don't feel great today. I have a bad headache.", vi: 'Chào chị Mai, em Quân đây. Hôm nay em không khoẻ lắm. Em đau đầu quá.' },
          { who: 'Quân', role: 'b', text: "It started last night, and I can't look at a screen. Can I take the morning off?", vi: 'Em bị từ tối qua, và không nhìn màn hình được. Em xin nghỉ buổi sáng được không ạ?' },
          { who: 'Quân', role: 'b', text: 'A customer is coming at nine for the black laptop. Can someone give it to her? It\'s on my desk.', vi: 'Chín giờ có khách tới lấy cái máy tính đen. Có ai đưa cho cô ấy giúp em được không? Máy ở trên bàn em.' },
          { who: 'Quân', role: 'b', text: "It's nothing serious. I might come in after lunch. I'll text you at noon. Thanks!", vi: 'Không nặng đâu ạ. Có thể sau bữa trưa em tới. Trưa em nhắn chị. Em cảm ơn!' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd13-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'You are sick today. Call your boss. Say what is wrong and ask for the day off.',
          'Your friend is sick. What do you say, and what can you do to help?',
          'What do you do when you are very tired after work?',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: báo lịch quay bị dời' },
      { t: 'p', text: 'Người theo dõi không cần biết hết chuyện. Ba câu là đủ: **bị gì, bao giờ có video, cảm ơn**.' },
      {
        t: 'examples',
        items: [
          { en: "Hi everyone. I lost my voice, so there's no new video this week.", vi: 'Chào mọi người. Mình bị mất giọng nên tuần này không có video mới.' },
          { en: "It's nothing serious. I'll be back next Friday.", vi: 'Không nặng đâu. Thứ Sáu tuần sau mình trở lại.' },
          { en: "Thanks for waiting, and take care!", vi: 'Cảm ơn mọi người đã chờ, giữ sức khoẻ nhé!' },
        ],
      },
      { t: 'p', text: 'Lệnh cho máy: **"Cancel my meetings today."**, **"Remind me to drink water every hour."**, **"Read this page to me."** khi mắt bạn đã mỏi.' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd13-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 13',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 8 tới Ngày 12.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd13-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Bạn bị đau họng:', options: ['I have a sore throat.', 'I am a sore throat.', 'My throat is have sore.'], correct: 0, why: '**have a** sore throat' },
          { q: 'Khuyên bạn đi khám:', options: ['You should to see a doctor.', 'You should seeing a doctor.', 'You should see a doctor.'], correct: 2, why: 'should + **see**' },
          { q: 'Xin về sớm:', options: ['Can I go early to home?', 'Can I go home early?', 'Can I to go home early?'], correct: 1, why: '**go home early**' },
          { q: 'Bạn mình sắp nghỉ ốm. Bạn chúc:', options: ['Get well soon!', 'Get good now!', 'Go well soon!'], correct: 0, why: '**Get well soon!**' },
          { q: '(Ôn Ngày 12) Hôm nay đỡ mệt hơn hôm qua:', options: ["I'm not as tired than yesterday.", "I'm not so tireder as yesterday.", "I'm not as tired as yesterday."], correct: 2, why: 'not **as** … **as**' },
          { q: '(Ôn Ngày 8) Nhờ người làm thay một việc:', options: ['Could you do me a favor?', 'Could you make me a favor?', 'Could you give me a favor?'], correct: 0, why: '**do** me a favor' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd13-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: 'I ___ a cold, so I need some rest.', hint: 'bị', answers: ['have', 'have got', "'ve got", 'got', 'caught'], why: 'I **have** a cold' },
          { q: 'My back ___.', hint: 'hurt', answers: ['hurts', 'is hurting', 'hurt'], why: 'Một chỗ đau, bây giờ: **hurts**. Kể chuyện đã qua thì hurt.' },
          { q: 'Can I take the day ___?', hint: 'nghỉ', answers: ['off'], why: 'take the day **off**' },
          { q: "Don't worry. It's nothing ___.", hint: 'nặng', answers: ['serious', 'bad', 'major', 'big'], why: 'nothing **serious**' },
          { q: '(Ôn Ngày 11) These pills are ___ big. I can\'t take them.', hint: 'quá', answers: ['too', 'so', 'very', 'really'], why: '**too** big = to quá mức.' },
          { q: "(Ôn Ngày 9) I'm looking ___ a pharmacy.", hint: 'giới từ', answers: ['for'], why: 'looking **for**' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd13-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Bị từ lúc nào?', hint: 'start', answers: ['When did it start?', 'When did that start?', 'When did this start?', 'When did it begin?'] },
          { q: 'Mình bị mất giọng.', hint: 'lose', answers: ['I lost my voice.', "I've lost my voice.", 'I have lost my voice.', "I'm losing my voice."] },
          { q: 'Mình cần nghỉ một lát.', hint: 'break', answers: ['I need a break.', 'I need to take a break.', 'I need a short break.', 'I need to rest for a while.', 'I need to have a break.', 'I need a little break.'] },
          { q: 'Hôm nay em làm ở nhà được không ạ?', hint: 'work from home', answers: ['Can I work from home today?', 'Could I work from home today?', 'May I work from home today?', 'Can I work at home today?', 'Can I work from home today, please?', 'Could I work from home today, please?', 'Is it OK if I work from home today?'] },
          { q: '(Ôn Ngày 12) Mình chọn cái rẻ hơn.', hint: 'go with', answers: ["I'll go with the cheaper one.", "I'm going with the cheaper one.", "I'll take the cheaper one.", "I'll choose the cheaper one.", "I'll pick the cheaper one.", 'I choose the cheaper one.'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd13-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Không nặng', spell: "It's nothing serious.", answer: "It's nothing serious.", alt: ['It is nothing serious.'] },
          { label: 'Khuyên', spell: 'You should drink more water.', answer: 'You should drink more water.' },
          { label: 'Đỡ rồi', spell: "I'm feeling better now.", answer: "I'm feeling better now.", alt: ['I am feeling better now.'] },
          { label: 'Đau đầu', spell: 'I have a headache, so I might go home.', answer: 'I have a headache, so I might go home.' },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 14: **công việc**. Tả việc mình làm trong 1 phút, việc nào phải làm, phần nào thích nhất. Tối nay ghi sẵn ba việc bạn làm nhiều nhất trong tuần.'] },
    ],
  },
];
