/**
 * Bắc cầu nghe–nói A1 → A2 — NGÀY 9: hỏi đường và chỉ đường ngoài phố.
 * A0 Ngày 12 chỉ đường trong toà nhà; Giao tiếp Ngày 6 có tàu xe, khách sạn. Ngày này: đi bộ, dùng mốc (cầu, chợ), nói lại chỉ dẫn.
 * Khuôn: listening · conversation · speaking · homework. Mọi id bắt đầu `bcd9-`. IPA giọng Mỹ, cùng cách ghi với khoá Giao tiếp.
 */
import type { Lesson } from '../data';

export const NGAY_9: Lesson[] = [
  /* ═══════════ BÀI 1 — NGHE ═══════════ */
  {
    id: 'bcd9-nghe',
    kind: 'listening',
    title: 'Nghe: người khách lạc đường',
    goal: 'Nghe một lời chỉ đường có ba chặng và vẽ lại được đường đi.',
    minutes: 13,
    blocks: [
      {
        t: 'recap',
        title: 'Hôm nay bạn nói được gì',
        items: [
          'Khởi động: nhờ ai đó **mở cửa**, **vặn nhỏ nhạc**, **gửi một tấm ảnh**. Ba câu, ba lần lên giọng.',
          'Bạn đã biết turn left, turn right, near, far. Hôm nay bạn chỉ đường **ngoài phố** bằng các mốc dễ thấy: cây cầu, khu chợ, bưu điện.',
          'Mẹo của cả ngày: nghe chỉ đường xong thì **nói lại**. Sai chỗ nào người ta sửa ngay chỗ đó.',
        ],
      },
      { t: 'h', text: '1. Nghe trước, đọc sau' },
      {
        t: 'canh',
        anh: ['round-pushpin', 'bridge-at-night', 'convenience-store', 'man-walking'],
        caption: '**Felix**, em trai của Nora, vừa từ Anh sang. Anh đang tìm hiệu sách của Vy thì gặp **Quân** ngoài đường. Hai người chưa biết nhau.',
      },
      { t: 'p', text: 'Lấy giấy bút. **Lượt 1**: **0.75×**, chưa mở lời thoại, vẽ đường đi bằng mũi tên. **Lượt 2**: **1×**, sửa lại hình. **Lượt 3**: mở lời thoại, dò từng chặng.' },
      {
        t: 'listen',
        id: 'bcd9-nghe-canh',
        title: 'Is there a bookshop near here?',
        note: 'Vẽ ba chặng đường và ghi mất bao lâu.',
        lines: [
          { who: 'Felix', voice: 'uk-nam', text: "Excuse me. I'm looking for a bookshop. Is there one near here?", vi: 'Xin lỗi, mình đang tìm một hiệu sách. Gần đây có không ạ?' },
          { who: 'Quân', voice: 'us-nam', text: "Yes, there's one by the river. Go along this street until you see a bridge.", vi: 'Có, có một hiệu ở bờ sông. Bạn đi dọc phố này tới khi thấy một cây cầu.' },
          { who: 'Felix', voice: 'uk-nam', text: 'Along this street, to the bridge. OK.', vi: 'Dọc phố này, tới cây cầu. Vâng.' },
          { who: 'Quân', voice: 'us-nam', text: "Don't go over the bridge. Turn right and walk by the river.", vi: 'Đừng qua cầu. Bạn rẽ phải rồi đi dọc bờ sông.' },
          { who: 'Felix', voice: 'uk-nam', text: 'Sorry, turn left or right?', vi: 'Xin lỗi, rẽ trái hay phải ạ?' },
          { who: 'Quân', voice: 'us-nam', text: 'Right. The bookshop is on the other side of the market. It has a green door.', vi: 'Phải. Hiệu sách ở phía bên kia khu chợ. Cửa màu xanh lá.' },
          { who: 'Felix', voice: 'uk-nam', text: 'So I go along this street, turn right at the bridge, and it\'s after the market.', vi: 'Vậy là mình đi dọc phố này, tới cầu thì rẽ phải, và nó ở sau khu chợ.' },
          { who: 'Quân', voice: 'us-nam', text: "That's it!", vi: 'Đúng thế!' },
          { who: 'Felix', voice: 'uk-nam', text: 'How far is it? Is it too far to walk?', vi: 'Có xa không ạ? Đi bộ có xa quá không?' },
          { who: 'Quân', voice: 'us-nam', text: "No, it's about ten minutes. Say hi to Vy for me. She works there!", vi: 'Không, khoảng mười phút thôi. Cho mình gửi lời chào Vy nhé. Cô ấy làm ở đó!' },
          { who: 'Felix', voice: 'uk-nam', text: "You know Vy? She's my sister's friend!", vi: 'Bạn biết Vy à? Cô ấy là bạn của chị mình!' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd9-nghe-hieu',
        title: 'Bạn nghe được gì? (5 câu)',
        items: [
          { q: 'Tới cây cầu thì Felix phải làm gì?', options: ['Đi qua cầu', 'Rẽ trái', 'Quay lại', 'Rẽ phải'], correct: 3, why: '"**Don\'t go over** the bridge. **Turn right**…"' },
          { q: 'Hiệu sách ở đâu?', options: ['Trong khu chợ', 'Qua khỏi khu chợ', 'Trên cầu', 'Cạnh bưu điện'], correct: 1, why: '"on **the other side of the market**", Felix nói lại là "**after** the market".' },
          { q: 'Làm sao nhận ra hiệu sách?', options: ['Có cửa màu xanh lá', 'Có biển to', 'Có xe trước cửa', 'Có cây cao'], correct: 0, why: '"It has **a green door**."' },
          { q: 'Đi bộ mất bao lâu?', options: ['Khoảng 2 phút', 'Khoảng 20 phút', 'Khoảng 10 phút', 'Khoảng nửa tiếng'], correct: 2, why: '"It\'s about **ten minutes**."' },
          { q: 'Felix làm gì để chắc mình hiểu đúng?', options: ['Nói lại cả đường đi', 'Nhờ Quân dẫn đi', 'Mở bản đồ', 'Ghi ra giấy'], correct: 0, why: '"**So I** go along this street, turn right at the bridge…" Đây là cách của Ngày 3.' },
        ],
      },
      { t: 'h', text: '2. Ba từ chỉ đường dễ lẫn' },
      {
        t: 'table',
        head: ['Từ', 'Nghĩa', 'Ví dụ'],
        rows: [
          ['**along**', 'đi dọc theo', 'Go along the river.'],
          ['**over**', 'đi qua phía trên, sang bên kia', 'Go over the bridge.'],
          ['**past**', 'đi qua khỏi, không dừng', 'Go past the school.'],
        ],
        caption: 'Tiếng Việt đều có thể nói "đi qua". Nghe nhầm over với past là rẽ sai chỗ.',
      },
      {
        t: 'dictation',
        id: 'bcd9-nghe-chep',
        title: 'Nghe và gõ lại 4 câu',
        items: [
          { label: 'Đang tìm gì', spell: "I'm looking for a bookshop.", answer: "I'm looking for a bookshop.", alt: ['I am looking for a bookshop.', "I'm looking for a book shop."] },
          { label: 'Đi dọc phố', spell: 'Go along this street.', answer: 'Go along this street.' },
          { label: 'Tới cầu', spell: 'Turn right at the bridge.', answer: 'Turn right at the bridge.' },
          { label: 'Có xa không', spell: 'Is it too far to walk?', answer: 'Is it too far to walk?' },
        ],
      },
    ],
  },

  /* ═══════════ BÀI 2 — NÓI THEO & THAY TỪ ═══════════ */
  {
    id: 'bcd9-noi-theo',
    kind: 'conversation',
    title: 'Nói theo & thay từ: tìm, đi, tới nơi',
    goal: 'Nói trôi 12 cụm câu hỏi và chỉ đường, chỉ được đường từ nhà bạn tới một chỗ quen.',
    minutes: 16,
    blocks: [
      { t: 'recap', items: ['Chỉ đường thì mỗi chặng **một câu ngắn**, bắt đầu bằng động từ. Giống ra lệnh cho máy ở Ngày 8, và ở đây nói với người như vậy là bình thường.', 'Luôn thêm **một mốc nhìn thấy được**: cầu, chợ, biển hiệu, màu cửa.'] },
      { t: 'h', text: '1. Mười hai cụm câu' },
      {
        t: 'vocab',
        items: [
          { w: "I'm looking for …", pos: 'mẫu', ipa: '/aɪm ˈlʊkɪŋ fər/', vi: 'Mình đang tìm…', ex: "Excuse me. I'm looking for a bank.", exVi: 'Xin lỗi, mình đang tìm một ngân hàng.', more: 'Dùng cho cả tìm chỗ, tìm đồ, tìm việc.' },
          { w: 'Is there a … near here?', pos: 'mẫu', ipa: '/ɪz ðer ə … ˌnɪr ˈhɪr/', vi: 'Gần đây có … không?', ex: 'Is there a pharmacy near here?', exVi: 'Gần đây có hiệu thuốc không?', more: 'Đáp: **Yes, there\'s one…** one = một cái như thế.' },
          { w: 'Go along this street.', pos: 'câu', ipa: '/ˌɡoʊ əˌlɔːŋ ðɪs ˈstriːt/', vi: 'Đi dọc phố này.', ex: 'Go along this street for five minutes.', exVi: 'Đi dọc phố này năm phút.' },
          { w: 'until you see …', pos: 'mẫu', ipa: '/ənˌtɪl jə ˈsiː/', vi: 'tới khi bạn thấy…', ex: 'Walk by the river until you see a green door.', exVi: 'Đi dọc bờ sông tới khi bạn thấy một cái cửa màu xanh lá.' },
          { w: 'Go over the bridge.', pos: 'câu', ipa: '/ˌɡoʊ ˌoʊvər ðə ˈbrɪdʒ/', vi: 'Đi qua cầu.', ex: "Don't go over the bridge.", exVi: 'Đừng đi qua cầu.' },
          { w: 'on the other side of …', pos: 'mẫu', ipa: '/ɑːn ði ˌʌðər ˈsaɪd əv/', vi: 'ở phía bên kia…', ex: "It's on the other side of the street.", exVi: 'Nó ở bên kia đường.' },
          { w: 'How far is it?', pos: 'câu', ipa: '/ˌhaʊ ˈfɑːr ɪz ɪt/', vi: 'Cách đây bao xa?', ex: 'How far is it from here?', exVi: 'Từ đây tới đó bao xa?', more: 'Người bản ngữ hay đáp bằng **thời gian**: about ten minutes on foot.' },
          { w: 'Is it too far to walk?', pos: 'câu', ipa: '/ɪz ɪt ˌtuː ˈfɑːr tə ˌwɔːk/', vi: 'Đi bộ có xa quá không?', ex: 'The market is in Ninh Kieu. Is it too far to walk?', exVi: 'Chợ ở Ninh Kiều. Đi bộ có xa quá không?' },
          { w: "That's it!", pos: 'câu', ipa: '/ˌðæts ˈɪt/', vi: 'Đúng thế!', ex: 'So I turn right at the bridge? That\'s it!', exVi: 'Vậy là tới cầu thì mình rẽ phải à? Đúng thế!', more: 'Tuỳ cảnh, còn có nghĩa "hết rồi, chỉ vậy thôi".' },
          { w: "I'm not from around here.", pos: 'câu', ipa: '/aɪm nɑːt frəm əˌraʊnd ˈhɪr/', vi: 'Mình không phải người ở đây.', ex: "Sorry, I don't know. I'm not from around here.", exVi: 'Xin lỗi, mình không biết. Mình không phải người ở đây.', more: 'Câu đáp khi bị hỏi đường mà bạn cũng chịu.' },
          { w: 'in front of the market', pos: 'cụm', ipa: '/ɪn ˈfrʌnt əv ðə ˌmɑːrkɪt/', vi: 'trước khu chợ', ex: "We're standing in front of the market.", exVi: 'Bọn mình đang đứng trước khu chợ.', more: 'Dùng nhiều khi quay video ngoài trời.' },
          { w: 'Let me show you around.', pos: 'câu', ipa: '/ˌlet mi ˈʃoʊ ju əˌraʊnd/', vi: 'Để mình dẫn các bạn đi xem một vòng.', ex: 'This is our shop. Let me show you around.', exVi: 'Đây là tiệm của bọn mình. Để mình dẫn các bạn đi xem một vòng.' },
        ],
      },
      { t: 'h', text: '2. Dựng chỉ dẫn từ từng chặng' },
      {
        t: 'examples',
        items: [
          { en: 'Go along this street.', vi: 'Đi dọc phố này.' },
          { en: 'Go along this street until you see a school.', vi: 'Đi dọc phố này tới khi bạn thấy một ngôi trường.' },
          { en: 'Turn left at the school.', vi: 'Tới trường thì rẽ trái.' },
          { en: "Turn left at the school, and it's on your right.", vi: 'Tới trường thì rẽ trái, nó ở bên phải bạn.' },
          { en: "It's on the other side of the street, next to a small café.", vi: 'Nó ở bên kia đường, cạnh một quán cà phê nhỏ.' },
        ],
      },
      {
        t: 'phatam',
        id: 'bcd9-phat-am',
        title: 'Đọc 6 câu cho máy chấm',
        note: 'Trọng tâm: **right** và **left** phải thật rõ âm đầu và âm cuối. Hai từ này sai là người ta đi lạc.',
        items: [
          { text: 'Turn right at the bridge.', ipa: 'tɝːn raɪt ət ðə brɪdʒ', vi: 'right: cong lưỡi ở /r/, có /t/ cuối; bridge kết thúc /dʒ/' },
          { text: 'Turn left at the market.', ipa: 'tɝːn left ət ðə mɑːrkɪt', vi: 'left kết thúc bằng /ft/' },
          { text: 'Go along this street.', ipa: 'ɡoʊ əlɔːŋ ðɪs striːt', vi: 'street: /str/ liền nhau, không thêm "ơ"' },
          { text: "I'm looking for a bank.", ipa: 'aɪm lʊkɪŋ fər ə bæŋk', vi: 'for đọc nhẹ /fər/' },
          { text: 'How far is it?', ipa: 'haʊ fɑːr ɪz ɪt', vi: 'far‿is‿it nối liền' },
          { text: "It's on the other side.", ipa: 'ɪts ɑːn ði ʌðər saɪd', vi: 'the trước nguyên âm đọc /ði/; side có /d/ cuối' },
        ],
      },
      { t: 'h', text: '3. Thay từ trong mẫu' },
      {
        t: 'patterns',
        rows: [
          {
            formula: 'Is there a + nơi + near here?',
            vi: 'Hỏi có hay không. Đã biết tên chỗ đó rồi thì hỏi Where is…?',
            examples: [
              { en: 'Is there a supermarket near here?', vi: 'Gần đây có siêu thị không?' },
              { en: "Yes, there's one next to the school.", vi: 'Có, có một cái cạnh trường học.' },
              { en: "No, there isn't. The nearest one is in town.", vi: 'Không có. Cái gần nhất ở trong trung tâm.' },
            ],
          },
          {
            formula: 'Go + along / over / past + mốc + until you see …',
            vi: 'Một chặng, một câu. Nói mốc cuối bằng until.',
            examples: [
              { en: 'Go past the bank until you see a big tree.', vi: 'Đi qua ngân hàng tới khi bạn thấy một cái cây to.' },
              { en: 'Go over the bridge and turn left.', vi: 'Qua cầu rồi rẽ trái.' },
              { en: 'Go along the river for about ten minutes.', vi: 'Đi dọc bờ sông khoảng mười phút.' },
            ],
          },
          {
            formula: 'So I + chặng 1, + chặng 2, and + chặng 3?',
            vi: 'Nói lại chỉ dẫn. Người kia sẽ đáp "That\'s it!" hoặc sửa cho bạn.',
            examples: [
              { en: 'So I go over the bridge, turn left, and walk for five minutes?', vi: 'Vậy là mình qua cầu, rẽ trái, rồi đi bộ năm phút?' },
              { en: 'So I turn right at the bank?', vi: 'Vậy là tới ngân hàng thì mình rẽ phải?' },
              { en: "So it's on the left, after the school?", vi: 'Vậy là nó ở bên trái, sau trường học?' },
            ],
          },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd9-thay-tu',
        title: 'Nói rồi gõ: thay từ trong mẫu (6 câu)',
        kind: 'translate',
        grammar: 'Is there a … near here? · Go along / over / past … · until you see …',
        items: [
          { q: 'Gần đây có siêu thị không?', hint: 'supermarket', answers: ['Is there a supermarket near here?', 'Is there a supermarket nearby?', 'Is there a supermarket around here?', 'Is there any supermarket near here?', 'Is there a supermarket close to here?', 'Are there any supermarkets near here?', 'Are there any supermarkets around here?'], why: 'Is there **a** + nơi chốn số ít.' },
          { q: 'Mình đang tìm bưu điện.', hint: 'look for', answers: ["I'm looking for the post office.", "I'm looking for a post office.", 'I am trying to find the post office.', "I'm trying to find a post office."], why: 'look **for** = tìm. look at = nhìn vào.' },
          { q: 'Đi qua cầu rồi rẽ trái.', hint: 'over, turn', answers: ['Go over the bridge and turn left.', 'Go over the bridge, then turn left.', 'Go over the bridge and then turn left.', 'Cross the bridge and turn left.', 'Cross the bridge, then turn left.', 'Cross the bridge and then turn left.', 'Go across the bridge and turn left.', 'Go across the bridge, then turn left.', 'Go across the bridge and then turn left.', 'Walk over the bridge and turn left.'], why: 'over the bridge hoặc **cross** the bridge.' },
          { q: 'Nó ở bên kia đường.', hint: 'other side', answers: ["It's on the other side of the street.", "It's on the other side of the road.", "It's across the street.", "It's across the road.", "It's over the road."], why: '**on** the other side of…' },
          { q: 'Từ đây tới đó bao xa?', hint: 'far, from here', answers: ['How far is it from here?', 'How far is it?', 'How far is that from here?', 'How far away is it?', 'How far is it from here to there?'], why: 'How far **is it**, không cần do.' },
          { q: 'Vậy là tới chợ thì mình rẽ phải?', hint: 'so, at', answers: ['So I turn right at the market?', 'So, at the market, I turn right?', 'So I turn right at the market, right?', 'So do I turn right at the market?', 'So I go right at the market?', 'So I take a right at the market?'], why: 'turn right **at** + mốc.' },
        ],
      },
      {
        t: 'note',
        title: 'Người Việt hay nói sai',
        items: [
          '~~I\'m finding a bank.~~ → **I\'m looking for a bank.** find là đã tìm thấy.',
          '~~Turn to left.~~ → **Turn left.**',
          '~~Go straight this street.~~ → **Go straight along this street** hoặc **Go along this street.**',
          '~~How long is it?~~ khi muốn hỏi xa gần → **How far is it?** Hỏi mất bao lâu thì **How long does it take?**',
          'Không biết đường thì cứ nói thật: **"Sorry, I\'m not sure. I\'m not from around here."** Chỉ bừa khiến người ta mất công hơn.',
        ],
      },
    ],
  },

  /* ═══════════ BÀI 3 — TRẢ LỜI & TỰ NÓI ═══════════ */
  {
    id: 'bcd9-tu-noi',
    kind: 'speaking',
    title: 'Trả lời bất ngờ & chỉ đường gần nhà',
    goal: 'Nghe chỉ dẫn và nói lại ngay, rồi chỉ đường từ nhà bạn tới một quán quen trong 45 giây.',
    minutes: 14,
    blocks: [
      { t: 'recap', items: ['Nghe chỉ dẫn: nói lại bằng **"So I…?"**', 'Chỉ đường: ba chặng là vừa. Đường dài hơn thì bảo người ta tới một mốc, rồi hỏi tiếp ở đó.'] },
      { t: 'h', text: '1. Năm câu ngoài phố' },
      { t: 'p', text: 'Đừng mở lời thoại. Câu **1, 2, 3** là chỉ dẫn: nói lại bằng "So I…?". Câu **4, 5** là câu hỏi: đáp theo khu bạn đang ở.' },
      {
        t: 'listen',
        id: 'bcd9-hoi-bat-ngo',
        title: 'Five things you hear on the street',
        note: 'Câu 1 đến 3: nói lại. Câu 4, 5: trả lời.',
        lines: [
          { who: '1', voice: 'us-nam', text: 'Go over the bridge and turn left.', vi: 'Qua cầu rồi rẽ trái.' },
          { who: '2', voice: 'uk-nu', text: "Walk along the river until you see a red boat.", vi: 'Đi dọc bờ sông tới khi thấy một chiếc thuyền đỏ.' },
          { who: '3', voice: 'uk-nam', text: "It's on the other side of the park, next to a bank.", vi: 'Nó ở phía bên kia công viên, cạnh một ngân hàng.' },
          { who: '4', voice: 'us-nu', text: 'Is there a good place to eat around here?', vi: 'Quanh đây có chỗ nào ăn ngon không?' },
          { who: '5', voice: 'uk-nam', text: 'How far is the nearest supermarket?', vi: 'Siêu thị gần nhất cách đây bao xa?' },
        ],
      },
      {
        t: 'mcq',
        id: 'bcd9-dap-nao',
        title: 'Lời đáp nào đúng với câu vừa nghe? (5 câu)',
        items: [
          { q: 'Câu số 1', options: ['So I go over the bridge and turn left?', 'So I go under the bridge and turn left?', 'So I turn left and go over the bridge?'], correct: 0, why: 'Đúng thứ tự: qua cầu **trước**, rẽ trái **sau**.' },
          { q: 'Câu số 2', options: ['So I look for a red bus?', 'So I look for a green boat?', 'So I look for a red boat?'], correct: 2, why: 'Mốc cuối là **a red boat**.' },
          { q: 'Câu số 3', options: ["So it's in the park?", "So it's next to a bank?", "So it's in front of a bank?"], correct: 1, why: '"**next to** a bank" = cạnh ngân hàng, ở bên kia công viên.' },
          { q: 'Câu số 4', options: ['Yes, I ate noodles at home this morning.', 'No, thanks. I am not very hungry today.', "Yes, there's a noodle shop on this street."], correct: 2, why: 'Hỏi **chỗ ăn** thì đáp một chỗ và vị trí của nó.' },
          { q: 'Câu số 5', options: ['About five minutes on foot.', 'About five years ago.', 'About five dollars.'], correct: 0, why: 'How far: hay đáp bằng thời gian đi. **on foot** = đi bộ.' },
        ],
      },
      { t: 'h', text: '2. Chỉ đường gần nhà, 45 giây' },
      {
        t: 'sodo',
        kind: 'flow',
        title: 'Bốn chặng',
        steps: [
          { label: 'Xuất phát', sub: 'From my house, …' },
          { label: 'Chặng 1 và mốc', sub: 'go along … until you see …' },
          { label: 'Rẽ', sub: 'Turn left at …' },
          { label: 'Tới nơi', sub: "It's on your right. It has a …" },
        ],
      },
      {
        t: 'dialogue',
        title: 'Vy chỉ đường tới quán mì quen',
        lines: [
          { who: 'Vy', role: 'a', text: 'My favorite noodle shop is near my house.', vi: 'Quán mì mình thích nhất ở gần nhà mình.' },
          { who: 'Vy', role: 'a', text: 'From my house, go along the street until you see a school.', vi: 'Từ nhà mình, đi dọc phố tới khi thấy một ngôi trường.' },
          { who: 'Vy', role: 'a', text: "Turn left at the school and go past a small bank. The shop is on your right.", vi: 'Tới trường thì rẽ trái và đi qua một ngân hàng nhỏ. Quán ở bên phải.' },
          { who: 'Vy', role: 'a', text: 'It has yellow chairs. It takes about five minutes on foot.', vi: 'Quán có ghế màu vàng. Đi bộ mất khoảng năm phút.' },
        ],
      },
      {
        t: 'speak',
        id: 'bcd9-noi',
        part: '1',
        muc: 'a0',
        questions: [
          'Tell me the way from your home to a place you like. What can I see on the way?',
          'Someone asks you: "Is there a pharmacy near here?" What do you say?',
          'You are looking for a hotel. Stop someone on the street and ask the way.',
        ],
      },
      { t: 'h', text: '3. Dùng ngay: quay ngoài trời' },
      { t: 'p', text: 'Ba câu này cho người xem biết bạn đang ở đâu và sắp đi đâu.' },
      {
        t: 'examples',
        items: [
          { en: "Hi everyone! We're standing in front of the old market.", vi: 'Chào mọi người! Bọn mình đang đứng trước khu chợ cũ.' },
          { en: "There's a great coffee shop on the other side of the street.", vi: 'Có một quán cà phê rất hay ở bên kia đường.' },
          { en: "Come with me. Let me show you around.", vi: 'Đi với mình nhé. Để mình dẫn các bạn đi xem một vòng.' },
        ],
      },
      { t: 'p', text: 'Lệnh cho bản đồ trên điện thoại: **"Take me home."**, **"Find a bank near me."**, **"How long does it take to walk there?"**' },
    ],
  },

  /* ═══════════ BÀI 4 — KIỂM NHANH ═══════════ */
  {
    id: 'bcd9-kiem-nhanh',
    kind: 'homework',
    title: 'Kiểm nhanh Ngày 9',
    goal: 'Làm 21 câu ngắn, có ôn Ngày 6 tới Ngày 8.',
    minutes: 10,
    blocks: [
      { t: 'recap', items: ['Làm một mạch. Sai câu nào thì về Bài 2 nói to cụm đó ba lần.'] },
      {
        t: 'mcq',
        id: 'bcd9-kt-chon',
        title: 'Chọn câu đúng (6 câu)',
        items: [
          { q: 'Hỏi gần đây có ngân hàng không:', options: ['Is there a bank near here?', 'Is it a bank near here?', 'Has a bank near here?'], correct: 0, why: 'Hỏi có hay không: **Is there**…?' },
          { q: 'Bạn đang tìm chìa khoá:', options: ["I'm looking at my keys.", "I'm looking my keys.", "I'm looking for my keys."], correct: 2, why: 'look **for** = tìm.' },
          { q: 'Chỉ người ta đi sang bên kia sông:', options: ['Go past the bridge.', 'Go over the bridge.', 'Go along the bridge river.'], correct: 1, why: '**over** the bridge = qua cầu. past the bridge = đi qua khỏi chỗ có cầu.' },
          { q: 'Người ta hỏi đường mà bạn không biết:', options: ["Sorry, I'm not from around here.", "Sorry, I don't come here now.", 'Sorry, you are not near here.'], correct: 0, why: 'Câu đáp thật thà và lịch sự.' },
          { q: '(Ôn Ngày 8) Nhờ người lạ chụp ảnh giúp:', options: ['Take a photo of us.', 'Could you take a photo of us, please?', 'Could you taking a photo of us, please?'], correct: 1, why: '**Could you** + nguyên mẫu, thêm please.' },
          { q: '(Ôn Ngày 7) Báo mười phút nữa tới:', options: ["I'll be there ten minutes ago.", "I'll be there after ten minute.", "I'll be there in ten minutes."], correct: 2, why: '**in** ten minutes.' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd9-kt-dien',
        title: 'Điền một từ hoặc một cụm (6 câu)',
        kind: 'fill',
        items: [
          { q: "I'm looking ___ the station.", hint: 'giới từ', answers: ['for'], why: 'looking **for**' },
          { q: 'Go along this street ___ you see a school.', hint: 'tới khi', answers: ['until', 'till'], why: '**until** you see…' },
          { q: "It's on the ___ side of the street.", hint: 'bên kia', answers: ['other', 'opposite', 'far'], why: 'the **other** side' },
          { q: 'Turn right ___ the bank.', hint: 'giới từ, tới ngân hàng thì rẽ', answers: ['at', 'after', 'before', 'by', 'near'], why: '**at** the bank = tới đó thì rẽ. after, before cũng đúng ngữ pháp nhưng chỉ chỗ khác.' },
          { q: '(Ôn Ngày 8) Can you turn it ___? It\'s too loud.', hint: 'nhỏ lại', answers: ['down', 'off'], why: 'nhỏ lại: turn it **down**. off là tắt hẳn.' },
          { q: "(Ôn Ngày 6) I'm going to show you ___ to make tea.", hint: 'cách', answers: ['how'], why: '**how** to make' },
        ],
      },
      {
        t: 'quiz',
        id: 'bcd9-kt-dich',
        title: 'Nói rồi gõ bằng tiếng Anh (5 câu)',
        kind: 'translate',
        items: [
          { q: 'Đi bộ có xa quá không?', hint: 'too far', answers: ['Is it too far to walk?', 'Is that too far to walk?', 'Is it too far to go on foot?', 'Is it too far to walk there?', 'Is it too far on foot?'] },
          { q: 'Tới chợ thì rẽ trái.', hint: 'turn, market', answers: ['Turn left at the market.', 'At the market, turn left.', 'Go left at the market.', 'Take a left at the market.', 'When you get to the market, turn left.', 'When you see the market, turn left.'] },
          { q: 'Bọn mình đang đứng trước nhà mình.', hint: 'standing, front', answers: ["We're standing in front of my house.", "We're in front of my house.", "We're standing in front of my home.", "We're standing in front of our house."] },
          { q: 'Đừng qua cầu.', hint: "don't", answers: ["Don't go over the bridge.", "Don't cross the bridge.", "Don't go across the bridge.", "Don't walk over the bridge."] },
          { q: '(Ôn Ngày 8) Giúp mình một tay được không?', hint: 'hand', answers: ['Can you give me a hand?', 'Could you give me a hand?', 'Can you give me a hand, please?', 'Could you give me a hand, please?', 'Can you help me?', 'Could you help me?'] },
        ],
      },
      {
        t: 'dictation',
        id: 'bcd9-kt-chep',
        title: 'Nghe và gõ lại (4 câu)',
        items: [
          { label: 'Đi qua', spell: 'Go past the school and turn right.', answer: 'Go past the school and turn right.' },
          { label: 'Vị trí', spell: "It's on the other side of the market.", answer: "It's on the other side of the market.", alt: ['It is on the other side of the market.'] },
          { label: 'Gần đây', spell: 'Is there a café near here?', answer: 'Is there a café near here?', alt: ['Is there a cafe near here?'] },
          { label: 'Thời gian', spell: 'It takes ten minutes to walk there.', answer: 'It takes ten minutes to walk there.', alt: ['It takes 10 minutes to walk there.'] },
        ],
      },
      { t: 'note', title: 'Mai học gì', items: ['Ngày 10 là ngày **ôn và nói**: trình bày kế hoạch một buổi đi chơi hoặc một buổi quay. Tối nay chọn sẵn một nơi bạn muốn rủ người khác tới.'] },
    ],
  },
];
