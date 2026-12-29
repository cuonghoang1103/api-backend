/**
 * My Language · EN — Bài nghe (Listening) cho người mất gốc.
 *
 * QUY TRÌNH 2 PHA (giống thẻ feed):
 *   1. scripts/en-listening-audio.mjs  (LOCAL) — sinh MP3 từ `transcript` bằng
 *      TTS (Google en-US) rồi upload R2 tại key `audio/my-language/en/<slug>.mp3`.
 *   2. scripts/my-language-en-seed.mjs (deploy) — tạo LangListeningItem trỏ tới
 *      URL R2 đó (sourceType UPLOAD). KHÔNG sinh audio ở pha này.
 *
 * ⚠ `transcript` = ĐÚNG văn bản đưa vào TTS → audio khớp transcript 100%. Dùng
 * dạng độc thoại (không nhãn "A:"/"B:") để giọng đọc tự nhiên, không đọc nhãn.
 *
 * Mỗi item:
 *   slug         khoá file audio (ổn định, không đổi để né tạo lại/cache)
 *   level        'A1' | 'A2' | …
 *   title        tiêu đề (khoá nhận diện idempotent)
 *   transcript   văn bản tiếng Anh (dùng cho cả TTS lẫn hiển thị)
 *   translation  bản dịch tiếng Việt
 *   questions    [{ question, answer, options?, correctIndex?, explanation? }]
 *                Có options thì trang Nghe cho chọn đáp án rồi hiện lời giải tiếng Việt;
 *                không có (video YouTube) thì chỉ chạm để hiện gợi ý. Khoá bằng en-listening.test.ts.
 */
export default [
  {
    slug: 'en-a1-introducing-myself',
    level: 'A1',
    title: 'Introducing Myself',
    transcript: `Hi! My name is Mai. I am from Vietnam. I live in Hanoi. I am a student. I am twelve years old. I have one younger brother. His name is Nam. I like reading books and playing badminton. My favorite subject is English. On weekends, I help my mother and play with my dog. Nice to meet you!`,
    translation: `Chào! Tên tôi là Mai. Tôi đến từ Việt Nam. Tôi sống ở Hà Nội. Tôi là học sinh. Tôi mười hai tuổi. Tôi có một em trai. Tên nó là Nam. Tôi thích đọc sách và chơi cầu lông. Môn học tôi thích nhất là tiếng Anh. Vào cuối tuần, tôi giúp mẹ và chơi với chú chó của mình. Rất vui được gặp bạn!`,
    questions: [
      { question: 'Where is Mai from?', answer: 'She is from Vietnam. (Cô ấy đến từ Việt Nam.)',
        options: ['Laos', 'Vietnam', 'Thailand', 'China'], correctIndex: 1,
        explanation: 'Mai nói "I am from Vietnam". Hà Nội là nơi bạn ấy đang sống.' },
      { question: 'How old is Mai?', answer: 'She is twelve years old. (Cô ấy mười hai tuổi.)',
        options: ['Ten', 'Eleven', 'Twelve', 'Twenty'], correctIndex: 2,
        explanation: 'Nghe câu "I am twelve years old". Twelve là 12, twenty là 20, hai từ này dễ lẫn khi nghe.' },
      { question: 'What does Mai like doing?', answer: 'She likes reading books and playing badminton.',
        options: ['Reading books and playing badminton', 'Watching TV and cooking', 'Playing football with her brother and her friends', 'Drawing animals'], correctIndex: 0,
        explanation: 'Mai nói "I like reading books and playing badminton". Em trai Nam có được nhắc tới, nhưng không có chuyện đá bóng.' },
      { question: 'What is Mai’s favorite subject?', answer: 'English. (Tiếng Anh.)',
        options: ['Math', 'Science', 'History', 'English'], correctIndex: 3,
        explanation: '"My favorite subject is English": favorite subject là môn học thích nhất.' },
    ],
  },
  {
    slug: 'en-a1-my-daily-routine',
    level: 'A1',
    title: 'My Daily Routine',
    transcript: `I get up at six o’clock every morning. First, I brush my teeth and wash my face. Then I have breakfast with my family. I usually eat bread and drink milk. I go to school at seven o’clock. I study many subjects, like math, English, and science. After school, I do my homework and help my mother. In the evening, I watch TV or read a book. I go to bed at ten o’clock. I sleep well every night.`,
    translation: `Tôi thức dậy lúc sáu giờ mỗi sáng. Đầu tiên, tôi đánh răng và rửa mặt. Sau đó, tôi ăn sáng cùng gia đình. Tôi thường ăn bánh mì và uống sữa. Tôi đi học lúc bảy giờ. Tôi học nhiều môn, như toán, tiếng Anh và khoa học. Sau giờ học, tôi làm bài tập và giúp mẹ. Buổi tối, tôi xem tivi hoặc đọc sách. Tôi đi ngủ lúc mười giờ. Đêm nào tôi cũng ngủ ngon.`,
    questions: [
      { question: 'What time does the speaker get up?', answer: 'At six o’clock. (Lúc sáu giờ.)',
        options: ['At five o’clock', 'At seven o’clock', 'At six o’clock', 'At ten o’clock'], correctIndex: 2,
        explanation: '"I get up at six o’clock". Bảy giờ là giờ đi học, mười giờ là giờ đi ngủ.' },
      { question: 'What does the speaker eat for breakfast?', answer: 'Bread, and drinks milk. (Bánh mì và sữa.)',
        options: ['Rice and eggs', 'Bread', 'Noodles and tea', 'Fruit only'], correctIndex: 1,
        explanation: '"I usually eat bread and drink milk": ăn bánh mì, uống sữa.' },
      { question: 'What does the speaker do after school?', answer: 'Homework, and helps their mother.',
        options: ['Homework, then helps their mother', 'Goes to the park with friends', 'Watches TV before doing any homework', 'Sleeps'], correctIndex: 0,
        explanation: '"After school, I do my homework and help my mother". Xem tivi là việc của buổi tối.' },
      { question: 'What time does the speaker go to bed?', answer: 'At ten o’clock. (Lúc mười giờ.)',
        options: ['At nine o’clock', 'At half past nine', 'At eleven o’clock', 'At ten o’clock'], correctIndex: 3,
        explanation: '"I go to bed at ten o’clock" ở gần cuối bài.' },
    ],
  },
  {
    slug: 'en-a2-a-trip-to-the-market',
    level: 'A2',
    title: 'A Trip to the Market',
    transcript: `Every Sunday morning, I go to the local market with my mother. The market is always busy and full of colors. We buy fresh vegetables, fruit, and fish. My mother likes to talk to the sellers and ask about the prices. Sometimes she asks for a lower price, and the seller agrees with a smile. I usually carry the heavy bags. My favorite part is buying fruit, because we can taste it first. After shopping, we stop at a small shop and eat a bowl of noodles. I really enjoy these Sunday mornings with my mother.`,
    translation: `Mỗi sáng Chủ nhật, tôi đi chợ gần nhà cùng mẹ. Chợ lúc nào cũng đông và đầy màu sắc. Chúng tôi mua rau tươi, trái cây và cá. Mẹ tôi thích trò chuyện với người bán và hỏi giá. Thỉnh thoảng mẹ trả giá thấp hơn, và người bán vui vẻ đồng ý. Tôi thường là người xách mấy túi nặng. Phần tôi thích nhất là mua trái cây, vì được nếm thử trước. Sau khi mua sắm, chúng tôi ghé một quán nhỏ ăn một tô mì. Tôi thật sự thích những sáng Chủ nhật như thế bên mẹ.`,
    questions: [
      { question: 'When does the speaker go to the market?', answer: 'Every Sunday morning. (Mỗi sáng Chủ nhật.)',
        options: ['Every Saturday evening', 'Every Sunday morning', 'Every day after school', 'On the first Sunday of each month'], correctIndex: 1,
        explanation: 'Câu đầu tiên: "Every Sunday morning, I go to the local market".' },
      { question: 'Who does the speaker go with?', answer: 'Their mother. (Với mẹ.)',
        options: ['A friend', 'A seller they know', 'Their mother', 'Their sister'], correctIndex: 2,
        explanation: '"with my mother". Người bán hàng là người mẹ trò chuyện cùng, không phải người đi cùng.' },
      { question: 'What is the speaker’s favorite part?', answer: 'Buying fruit, because they can taste it first.',
        options: ['Talking to the sellers', 'Carrying the heavy bags for their mother', 'Asking for a lower price', 'Buying fruit'], correctIndex: 3,
        explanation: '"My favorite part is buying fruit, because we can taste it first". Nói chuyện và trả giá là việc của mẹ.' },
      { question: 'What do they do after shopping?', answer: 'They eat a bowl of noodles at a small shop.',
        options: ['They eat noodles at a small shop', 'They go straight home to cook lunch', 'They visit a friend', 'They buy more fish'], correctIndex: 0,
        explanation: '"After shopping, we stop at a small shop and eat a bowl of noodles": mua xong thì ghé quán nhỏ ăn mì.' },
    ],
  },
  {
    slug: 'en-b1-how-i-learn-english',
    level: 'B1',
    title: 'How I Learn English',
    transcript: `People often ask me how I learn English, so let me share a few things that work for me. First, I listen every day, even for just ten minutes. I listen to podcasts and songs, and I try to repeat what I hear out loud. Second, I don't try to be perfect. I make many mistakes, but mistakes help me learn faster. Third, I learn new words in real sentences, not alone, because it is easier to remember them that way. Finally, I use English in my daily life. I changed my phone to English, I write short notes, and sometimes I talk to myself in the mirror. Learning a language takes time, but if you practice a little every day, you will improve. So be patient, and don't give up.`,
    translation: `Mọi người hay hỏi tôi học tiếng Anh thế nào, nên tôi xin chia sẻ vài điều hiệu quả với tôi. Thứ nhất, tôi nghe mỗi ngày, dù chỉ mười phút. Tôi nghe podcast và bài hát, rồi cố nói to lặp lại những gì nghe được. Thứ hai, tôi không cố hoàn hảo. Tôi mắc nhiều lỗi, nhưng lỗi giúp tôi học nhanh hơn. Thứ ba, tôi học từ mới trong câu thật, không học từ lẻ, vì như vậy dễ nhớ hơn. Cuối cùng, tôi dùng tiếng Anh trong đời sống hằng ngày. Tôi đổi điện thoại sang tiếng Anh, viết những ghi chú ngắn, và thỉnh thoảng tự nói chuyện trước gương. Học một ngôn ngữ cần thời gian, nhưng nếu bạn luyện một chút mỗi ngày, bạn sẽ tiến bộ. Vậy nên hãy kiên nhẫn, và đừng bỏ cuộc.`,
    questions: [
      { question: 'How much does the speaker listen each day?', answer: 'At least ten minutes every day. (Ít nhất mười phút mỗi ngày.)',
        options: ['One hour', 'Only at weekends', 'At least ten minutes', 'Exactly thirty minutes before going to bed'], correctIndex: 2,
        explanation: '"I listen every day, even for just ten minutes": có hôm chỉ mười phút, nhưng ngày nào cũng nghe.' },
      { question: 'Why does the speaker not try to be perfect?', answer: 'Because mistakes help them learn faster.',
        options: ['Mistakes help them learn faster', 'Nobody ever notices their mistakes', 'They have no time to study properly every day', 'Perfect English is not useful'], correctIndex: 0,
        explanation: '"I make many mistakes, but mistakes help me learn faster": người nói xem lỗi là cách để tiến bộ.' },
      { question: 'How does the speaker learn new words?', answer: 'In real sentences, not alone.',
        options: ['From long word lists', 'By translating each word twice', 'With a teacher', 'In real sentences'], correctIndex: 3,
        explanation: '"I learn new words in real sentences, not alone": học trong câu thật, không học từ lẻ.' },
      { question: 'Name one way the speaker uses English daily.', answer: 'Changing the phone to English / writing short notes / talking to themselves in the mirror.',
        options: ['Teaching English to a younger brother', 'Using a phone set to English', 'Writing long emails to friends in other countries', 'Reading a newspaper'], correctIndex: 1,
        explanation: '"I changed my phone to English". Hai cách khác trong bài: viết ghi chú ngắn, tự nói trước gương.' },
    ],
  },
  {
    slug: 'en-a1-my-best-friend',
    level: 'A1',
    title: 'My Best Friend',
    transcript: `I want to tell you about my best friend. His name is Long. We have been friends since we were children. Long is tall and funny. He always makes me laugh. He likes playing games and eating pizza, just like me. We go to school together every day. When I have a problem, Long always helps me. He is kind and honest. I am very lucky to have a friend like him. A good friend is a real treasure.`,
    translation: `Tôi muốn kể cho bạn về người bạn thân nhất của tôi. Tên cậu ấy là Long. Chúng tôi làm bạn từ khi còn nhỏ. Long cao và vui tính. Cậu ấy luôn làm tôi cười. Cậu ấy thích chơi game và ăn pizza, giống hệt tôi. Ngày nào chúng tôi cũng đi học cùng nhau. Khi tôi gặp chuyện, Long luôn giúp tôi. Cậu ấy tốt bụng và trung thực. Tôi rất may mắn khi có một người bạn như vậy. Một người bạn tốt là một kho báu thật sự.`,
    questions: [
      { question: 'What is the name of the speaker’s best friend?', answer: 'Long.',
        options: ['Nam', 'Lan', 'Long', 'Linh'], correctIndex: 2,
        explanation: '"His name is Long". Nghe thêm "his" để biết đó là bạn nam.' },
      { question: 'How long have they been friends?', answer: 'Since they were children. (Từ khi còn nhỏ.)',
        options: ['Since last year', 'Since they were children', 'For two years', 'Since they started high school together'], correctIndex: 1,
        explanation: '"We have been friends since we were children": since đi với mốc thời gian bắt đầu.' },
      { question: 'What do they both like?', answer: 'Playing games and eating pizza.',
        options: ['Playing games and eating pizza', 'Playing football and swimming', 'Watching films together at the weekend', 'Reading books'], correctIndex: 0,
        explanation: '"He likes playing games and eating pizza, just like me": just like me nghĩa là giống hệt tôi.' },
      { question: 'Why does the speaker feel lucky?', answer: 'Because Long is kind, honest, and always helps.',
        options: ['Long lives next door', 'Long is good at every subject at school', 'Long buys the pizza', 'Long is kind, honest and helpful'], correctIndex: 3,
        explanation: 'Người nói kể Long luôn giúp mình, tốt bụng và trung thực, rồi mới nói "I am very lucky". Bài không nhắc nhà gần hay học giỏi.' },
    ],
  },
  {
    slug: 'en-a2-ordering-food',
    level: 'A2',
    title: 'Ordering Food at a Restaurant',
    transcript: `Yesterday evening, I went to a small restaurant with my sister. A waiter gave us the menu, and we looked at it for a few minutes. I was very hungry, so I ordered fried chicken with rice and a glass of orange juice. My sister chose a bowl of noodle soup. The food came quickly, and it was delicious. The chicken was hot and crispy. After we finished, I asked the waiter for the bill. It was two hundred thousand dong for both of us. We paid, said thank you, and went home happy.`,
    translation: `Tối hôm qua, tôi đi một nhà hàng nhỏ cùng em gái. Một người phục vụ đưa chúng tôi thực đơn, và chúng tôi xem trong vài phút. Tôi rất đói, nên gọi gà rán với cơm và một ly nước cam. Em gái tôi chọn một tô phở. Đồ ăn ra nhanh, và rất ngon. Gà nóng và giòn. Sau khi ăn xong, tôi xin người phục vụ tính tiền. Hết hai trăm nghìn đồng cho cả hai. Chúng tôi trả tiền, cảm ơn, và về nhà vui vẻ.`,
    questions: [
      { question: 'Who did the speaker go with?', answer: 'Their sister. (Với em gái.)',
        options: ['Their mother', 'Their sister', 'A friend from work', 'Nobody'], correctIndex: 1,
        explanation: '"I went to a small restaurant with my sister": đi cùng em gái.' },
      { question: 'What did the speaker order?', answer: 'Fried chicken with rice and a glass of orange juice.',
        options: ['Noodle soup', 'A pizza and a glass of milk', 'Fried chicken with rice', 'Fish with rice and some orange juice'], correctIndex: 2,
        explanation: '"I ordered fried chicken with rice and a glass of orange juice". Món mì nước là của em gái.' },
      { question: 'How was the food?', answer: 'Delicious — the chicken was hot and crispy.',
        options: ['Cold but cheap', 'A little too salty for them', 'Slow to arrive', 'Delicious'], correctIndex: 3,
        explanation: '"The food came quickly, and it was delicious": món ra nhanh và ngon, nên "slow to arrive" sai.' },
      { question: 'How much was the bill?', answer: 'Two hundred thousand dong. (200,000 đồng.)',
        options: ['200,000 dong', '100,000 dong', '120,000 dong', '2,000,000 dong'], correctIndex: 0,
        explanation: '"two hundred thousand dong for both of us": hai trăm nghìn cho cả hai người.' },
    ],
  },
  {
    slug: 'en-b1-a-day-as-a-developer',
    level: 'B1',
    title: 'A Day as a Developer',
    transcript: `People often ask me what a software developer does all day, so let me describe a typical day. I usually start work at nine in the morning. First, my team has a short meeting where everyone says what they did yesterday and what they will do today. After the meeting, I check my messages and plan my tasks. Most of my day is spent writing and testing code. When I find a bug, I have to read the error carefully and think about why it happens. Sometimes I get stuck for hours, but solving a hard problem feels great. In the afternoon, I often review my teammates' code and help the junior members. Before I finish, I write a short note about what I will do tomorrow. It is not always easy, but I really enjoy my job.`,
    translation: `Mọi người hay hỏi tôi một lập trình viên làm gì cả ngày, nên để tôi mô tả một ngày điển hình. Tôi thường bắt đầu làm việc lúc chín giờ sáng. Đầu tiên, nhóm tôi họp ngắn, mỗi người nói hôm qua đã làm gì và hôm nay sẽ làm gì. Sau buổi họp, tôi kiểm tra tin nhắn và lên kế hoạch công việc. Phần lớn thời gian trong ngày tôi viết và kiểm thử mã. Khi gặp lỗi, tôi phải đọc kỹ thông báo lỗi và nghĩ xem vì sao nó xảy ra. Đôi khi tôi bí hàng giờ, nhưng giải được một vấn đề khó thì cảm giác tuyệt lắm. Buổi chiều, tôi hay xem lại mã của đồng đội và giúp các bạn mới. Trước khi xong, tôi viết một ghi chú ngắn về việc sẽ làm ngày mai. Không phải lúc nào cũng dễ, nhưng tôi thật sự thích công việc của mình.`,
    questions: [
      { question: 'What time does the speaker start work?', answer: 'At nine in the morning. (Chín giờ sáng.)',
        options: ['At eight', 'At nine', 'At ten', 'At half past nine'], correctIndex: 1,
        explanation: '"I usually start work at nine in the morning": thường bắt đầu lúc chín giờ sáng.' },
      { question: 'What happens in the morning meeting?', answer: 'Everyone says what they did yesterday and will do today.',
        options: ['The team fixes bugs together', 'A manager gives each person a new task', 'Everyone shares yesterday’s work and today’s plan', 'They eat breakfast'], correctIndex: 2,
        explanation: '"everyone says what they did yesterday and what they will do today": ai cũng kể việc hôm qua và việc hôm nay.' },
      { question: 'What does the speaker do when they find a bug?', answer: 'Read the error carefully and think about why it happens.',
        options: ['Reads the error carefully', 'Asks a junior member to fix it for them', 'Starts the program again', 'Goes home'], correctIndex: 0,
        explanation: '"I have to read the error carefully and think about why it happens": đọc kỹ lỗi rồi nghĩ xem vì sao.' },
      { question: 'What does the speaker do in the afternoon?', answer: 'Review teammates’ code and help the junior members.',
        options: ['Writes code alone until the evening', 'Has a second team meeting', 'Plans the next day’s tasks', 'Reviews teammates’ code'], correctIndex: 3,
        explanation: '"In the afternoon, I often review my teammates’ code and help the junior members". Ghi chú cho ngày mai được viết trước khi nghỉ.' },
    ],
  },

  // ─── Nghe B1+ giọng thật (YouTube tuyển, đã kiểm oEmbed = BBC Learning English) ───
  // KHÔNG bịa transcript video thật (để null như item Podcast). Câu hỏi là gợi ý
  // NGHE CHỦ ĐỘNG, dùng được cho mọi tập 6 Minute English.
  {
    youtubeUrl: 'https://www.youtube.com/watch?v=fcN0BXzK8bg',
    level: 'B1-B2',
    title: 'BBC 6 Minute English — All About Language',
    transcript: null,
    translation: null,
    questions: [
      { question: 'What is the main topic the hosts introduce at the beginning?', answer: 'Listen for the topic in the first minute. (Nghe chủ đề trong phút đầu.)' },
      { question: 'The hosts ask a quiz question near the start — what is your guess?', answer: 'Guess first, then check the answer near the end. (Đoán trước, kiểm lại ở cuối.)' },
      { question: 'Write down 3 new words or phrases you hear, with meanings.', answer: 'No fixed answer — the goal is to collect new vocabulary. (Không có đáp án cố định — gom từ mới.)' },
      { question: 'Summarize the episode in 2–3 sentences in your own words.', answer: 'Say the main idea in your own words. (Tự tóm tắt ý chính.)' },
    ],
  },
  {
    youtubeUrl: 'https://www.youtube.com/watch?v=gEdPVA-6rVs',
    level: 'B1-B2',
    title: 'BBC 6 Minute English — Food & Drink',
    transcript: null,
    translation: null,
    questions: [
      { question: 'What is the main topic the hosts introduce at the beginning?', answer: 'Listen for the topic in the first minute. (Nghe chủ đề trong phút đầu.)' },
      { question: 'The hosts ask a quiz question near the start — what is your guess?', answer: 'Guess first, then check the answer near the end. (Đoán trước, kiểm lại ở cuối.)' },
      { question: 'Write down 3 food-related words or phrases you hear, with meanings.', answer: 'No fixed answer — collect the new vocabulary. (Gom từ mới về đồ ăn.)' },
      { question: 'Summarize the episode in 2–3 sentences in your own words.', answer: 'Say the main idea in your own words. (Tự tóm tắt ý chính.)' },
    ],
  },
  {
    youtubeUrl: 'https://www.youtube.com/watch?v=xnnTR_T7SQ4',
    level: 'B1-B2',
    title: 'BBC 6 Minute English — Psychology',
    transcript: null,
    translation: null,
    questions: [
      { question: 'What is the main topic the hosts introduce at the beginning?', answer: 'Listen for the topic in the first minute. (Nghe chủ đề trong phút đầu.)' },
      { question: 'The hosts ask a quiz question near the start — what is your guess?', answer: 'Guess first, then check the answer near the end. (Đoán trước, kiểm lại ở cuối.)' },
      { question: 'Write down 3 new words or phrases you hear, with meanings.', answer: 'No fixed answer — collect the new vocabulary. (Gom từ mới.)' },
      { question: 'Summarize the episode in 2–3 sentences in your own words.', answer: 'Say the main idea in your own words. (Tự tóm tắt ý chính.)' },
    ],
  },
];
