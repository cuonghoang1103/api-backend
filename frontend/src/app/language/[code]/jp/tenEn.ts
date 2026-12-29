/** Tên bằng tiếng Anh của khoá JP (tiếng Nhật từ 0 tới N1) cho giao diện EN. Nội dung bài vẫn ở data.ts + bai/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Tên bài theo số bài (0 → 24); chữ Nhật là mẫu câu của bài. */
const BAI = [
  'Kana: hiragana, katakana, voiced and combined sounds, long vowels, っ', 'N5 · Greetings and introductions — N は N です', 'N5 · Things around us — これ・それ・あれ, この N, の', 'N5 · Where is it? How much? — ここ・そこ・あそこ, どこ, いくら',
  'N5 · Times and dates — 〜時〜分, 曜日, から・まで', 'N5 · Going places: where, how, who with — 行きます・来ます・帰ります, へ, で, と', 'N5 · Eating and daily life — を, で (place), 〜ませんか, 〜ましょう', 'N5 · Giving and receiving — あげます・もらいます, に, もう〜ました',
  'N5 · い and な adjectives — describing people, things and places', 'N5 · Liking, being good at, understanding — 〜が好き・上手・わかります, から (reason)', 'N5 · Where things are — あります・います, 上・下・中・となり', 'N5 · Counting — つ, 人, 枚, 台, 本, 〜だけ',
  'N5 · Past and comparison — 〜かったです, より, いちばん', 'N5 · Wanting — 〜がほしい, 〜たい, 〜に行きます (going to do something)', 'N5 · て form ① — requests 〜てください, in progress 〜ています', 'N5 · て form ② — permission 〜てもいい, prohibition 〜てはいけません',
  'N5 · Joining actions — 〜て、〜て, 〜てから, linking adjectives', 'N5 · ない form — 〜ないでください, 〜なければなりません', 'N5 · Dictionary form — 〜ことができます, 趣味は〜こと, 〜まえに', 'N5 · た form — 〜たことがあります, 〜たり〜たり, 〜たあとで',
  'N5 · Plain style — casual talk with friends', 'N5 · Thinking and saying — 〜と思います, 〜と言いました', 'N5 · Clauses that describe a noun — 私が住んでいる町', 'N5 · When, if, while — 〜とき, 〜と, 〜ながら', 'N5 · Review and N5 mock test',
];
/** Bài đã soạn: khoá = mã bài. */
const TEN: Record<string, string> = {
  'b0-hiragana': 'Hiragana ① — the 46 basic kana (清音 せいおん)', 'b0-dakuon': 'Hiragana ② — voiced が ざ だ ば and semi-voiced ぱ (濁音・半濁音)', 'b0-youon': 'Hiragana ③ — combined kana きゃ しゅ ちょ… (拗音 ようおん)', 'b0-katakana': 'Katakana — loanwords and foreign names',
  'b0-am-dac-biet': 'Small っ, long vowels, ん and the particles は・へ・を', 'b0-chao-hoi': 'Everyday greetings, classroom phrases and numbers 0–10', 'b0-bai-tap': 'Lesson 0 exercises — kana check',
  'b1-hoi-thoai': 'Dialogue: はじめまして — meeting for the first time', 'b1-tu-vung': 'Lesson 1 vocabulary — people, jobs, countries, ages, introductions', 'b1-ngu-phap': 'Lesson 1 grammar — N は N です, じゃありません, ですか, も, question words', 'b1-kanji': 'Lesson 1 kanji — 人 日 本 学 生 先 名 国',
  'b1-nghe': 'Lesson 1 listening — JLPT N5 style', 'b1-noi': 'Lesson 1 speaking — introduce yourself and ask someone new', 'b1-bai-tap': 'Lesson 1 homework',
  'b2-hoi-thoai': 'Dialogue: これは何ですか — asking about things and owners', 'b2-tu-vung': 'Vocabulary: things around us, “what?”, “whose?”', 'b2-ngu-phap': 'Grammar: これ・それ・あれ, この N, N の N, だれの', 'b2-kanji': 'Kanji: 何・本・車・電・話・語・友・気',
  'b2-nghe': 'Listening: what is it and whose is it?', 'b2-noi': 'Speaking: point, ask and say whose it is', 'b2-bai-tap': 'Lesson 2 exercises — translation, particles, sentence building, reading',
  'b3-hoi-thoai': 'Dialogue: トイレはどこですか・これはいくらですか', 'b3-tu-vung': 'Vocabulary: places, buildings, shopping, prices', 'b3-ngu-phap': 'Grammar: ここ・そこ・あそこ, どこ, こちら, どこの N, numbers, いくら', 'b3-kanji': 'Kanji: 円・百・千・万・店・入・出・口・国',
  'b3-nghe': 'Listening: where, which floor, how much?', 'b3-noi': 'Speaking: asking the way, the floor and the price', 'b3-bai-tap': 'Lesson 3 exercises — translation, word choice, sentence building, reading',
  'b4-hoi-thoai': 'Dialogue: いま なんじですか・なんじから なんじまでですか', 'b4-tu-vung': 'Vocabulary: hours, parts of the day, weekdays, dates, daily schedule', 'b4-ngu-phap': 'Grammar: ～時～分, 半, 午前・午後, 曜日, ～月～日, から・まで', 'b4-kanji': 'Kanji: 時・分・半・午・前・後・月・火・水・木・金・土',
  'b4-nghe': 'Listening: what time, which day, what date?', 'b4-noi': 'Speaking: the time, your timetable, your birthday', 'b4-bai-tap': 'Lesson 4 exercises — translation, word choice, sentence building, reading',
  'b5-hoi-thoai': 'Dialogue: どこへ 行きましたか・なんで 行きますか・いつ かえりますか', 'b5-tu-vung': 'Vocabulary: movement verbs, transport, destinations, weeks, months and years', 'b5-ngu-phap': 'Grammar: ます form (4 forms), N へ 行きます・来ます・かえります, で, と, いつ', 'b5-kanji': 'Kanji: 行・来・今・先・年・週・毎・休',
  'b5-nghe': 'Listening: where, how, who with, when?', 'b5-noi': 'Speaking: talk about a trip — where, how, who with, when', 'b5-bai-tap': 'Lesson 5 exercises — translation, particles, sentence building, reading', 'b5-kiem-tra': 'Checkpoint test 1 (Lessons 0–5) — JLPT N5 style',
  'b6-hoi-thoai': 'Dialogue: いっしょに 食べませんか・しゅうまつに 何を しましたか', 'b6-tu-vung': 'Vocabulary: eating and drinking, studying, daily routine, invitations', 'b6-ngu-phap': 'Grammar: N を V ます, 何を・何も, N で (place), いつも・よく・ときどき, 〜ませんか, 〜ましょう', 'b6-kanji': 'Kanji: 食・飲・見・聞・読・書・買・魚',
  'b6-nghe': 'Listening: what, where, and will you come along?', 'b6-noi': 'Speaking: your daily routine and inviting a friend', 'b6-bai-tap': 'Lesson 6 exercises — translation, particles, sentence building, reading',
  'b7-hoi-thoai': 'Dialogue: だれに もらいましたか・もう 出しましたか', 'b7-tu-vung': 'Vocabulary: giving and receiving, family, gifts, もう・まだ', 'b7-ngu-phap': 'Grammar: あげます, もらいます, くれます, 人に V ます, もう 〜ました, まだです', 'b7-kanji': 'Kanji: 父・母・子・男・女・会・社・花',
  'b7-nghe': 'Listening: who gave what to whom, and is it done yet?', 'b7-noi': 'Speaking: talk about presents and what you have already done', 'b7-bai-tap': 'Lesson 7 exercises — translation, choosing the right verb, sentence building, reading',
  'b8-hoi-thoai': 'Dialogue: 日本の せいかつは どうですか・どんな まちですか', 'b8-tu-vung': 'Vocabulary: い adjectives, な adjectives, scenery and degree words', 'b8-ngu-phap': 'Grammar: い and な adjectives, 〜くないです・〜じゃありません, before a noun, とても・あまり, どう・どんな, そして・〜が', 'b8-kanji': 'Kanji: 大・小・高・安・新・古・長・山・川・天',
  'b8-nghe': 'Listening: what is it like?', 'b8-noi': 'Speaking: describe your home town, your room and your friends', 'b8-bai-tap': 'Lesson 8 exercises — translation, adjective forms, sentence building, reading',
  'b9-hoi-thoai': 'Dialogue: どんな スポーツが すきですか・どうしてですか', 'b9-tu-vung': 'Vocabulary: likes and dislikes, hobbies, language study, the body, reasons', 'b9-ngu-phap': 'Grammar: N が すき・きらい・上手・下手, 分かります, どんな N が, N1 は N2 が, 〜から, どうして', 'b9-kanji': 'Kanji: 上・下・手・目・耳・足・多・少・雨・分',
  'b9-nghe': 'Listening: what do they like, what are they good at, and why?', 'b9-noi': 'Speaking: your hobbies and your reasons', 'b9-bai-tap': 'Lesson 9 exercises — translation, choosing the particle, sentence building, reading',
  'b10-hoi-thoai': 'Dialogue: どこに ありますか・時間が ありますか', 'b10-tu-vung': 'Vocabulary: there is and there are, positions, furniture, around the station', 'b10-ngu-phap': 'Grammar: [place] に N が あります・います, N は [place] に, の 上・下・中・となり, 何も・だれも, や, に and で', 'b10-kanji': 'Kanji: 中・外・右・左・後・間・東・西・南・北',
  'b10-nghe': 'Listening: where is it, what is there, who is there?', 'b10-noi': 'Speaking: your room and your neighbourhood', 'b10-bai-tap': 'Lesson 10 exercises — translation, choosing the verb and particle, sentence building, reading', 'b10-kiem-tra': 'Checkpoint test 2 (Lessons 6–10) — JLPT N5 style',
  'b11-hoi-thoai': 'Dialogue: きってを 五まい ください・ごかぞくは 何人ですか', 'b11-tu-vung': 'Vocabulary: counters, food and things to count, lengths of time', 'b11-ngu-phap': 'Grammar: 〜つ, 〜人, 〜まい・〜だい・〜本, N を [number] V, lengths of time, 一日に 〜かい, 〜だけ', 'b11-kanji': 'Kanji: 一・二・三・四・五・六・七・八・九・十',
  'b11-nghe': 'Listening: how many, how many people, how long?', 'b11-noi': 'Speaking: shopping by quantity, your family and your time', 'b11-bai-tap': 'Lesson 11 exercises — translation, choosing the counter, sentence building, reading',
  'b12-hoi-thoai': 'Dialogue: りょこうは どうでしたか・どちらが はやいですか・いつが いちばん すきですか', 'b12-tu-vung': 'Vocabulary: seasons and weather, new adjectives, trips, food, comparing words', 'b12-ngu-phap': 'Grammar: 〜でした, 〜かったです, どうでしたか, A は B より, どちらが, 〜のほうが, いちばん', 'b12-kanji': 'Kanji: 空・白・気・元・天・雨・週',
  'b12-nghe': 'Listening: how was it, which one, which is the best?', 'b12-noi': 'Speaking: a past trip, comparing two places, your favourites', 'b12-bai-tap': 'Lesson 12 exercises — translation, past forms, comparing, reading',
  'b13-hoi-thoai': 'Dialogue: 何が ほしいですか・何か 飲みたいです・ゆきを 見に 行きます', 'b13-tu-vung': 'Vocabulary: things you want, things you want to do, going to do something, ordering, 何か・どこか', 'b13-ngu-phap': 'Grammar: 〜がほしい, 〜たい, 〜たくない, 〜に行きます (going to do something), 何か・どこか', 'b13-kanji': 'Kanji: 校・名・店・入・出・後・物',
  'b13-nghe': 'Listening: what do they want, and what are they going there to do?', 'b13-noi': 'Speaking: your wishes, holiday plans and dreams', 'b13-bai-tap': 'Lesson 13 exercises — translation, ほしい or たい, sentence building, reading',
  'b14-hoi-thoai': 'Dialogue: 右へ まがって ください・今 何を して いますか・どこに すんで いますか', 'b14-tu-vung': 'Vocabulary: asking for help, on and off, open and close, states, directions, classroom and phone', 'b14-ngu-phap': 'Grammar: verb groups, て form, 〜てください, 〜てくださいませんか, 〜ています, まだ〜ていません', 'b14-kanji': 'Kanji: 言・話・立・駅・道・電',
  'b14-nghe': 'Listening: what to do, what they are doing, is it done yet?', 'b14-noi': 'Speaking: asking for help, giving directions, where you live and work', 'b14-bai-tap': 'Lesson 14 exercises — translation, て form, sentence building, reading',
  'b15-hoi-thoai': 'Dialogue: つかっても いいですか・しゃしんを とっては いけません・今から テストです', 'b15-tu-vung': 'Vocabulary: things you ask permission for, in a dormitory, signs in public places, tests, allowed or not', 'b15-ngu-phap': 'Grammar: 〜てもいいです, 〜てもいいですか, 〜てはいけません, だめです, N でもいいです, 〜く・〜に + verb', 'b15-kanji': 'Kanji compounds: 飲食・外出・休日・入学・書店・大人',
  'b15-nghe': 'Listening: is it allowed, where, and until when?', 'b15-noi': 'Speaking: asking permission, saying no politely, house rules', 'b15-bai-tap': 'Lesson 15 exercises — translation, allowed or forbidden, sentence building, reading', 'b15-kiem-tra': 'Checkpoint test 3 (Lessons 11–15) — JLPT N5 style',
  'b16-hoi-thoai': 'Dialogue: どうやって 行きますか・カードを 入れて ください・せが 高くて、かみが 長いです', 'b16-tu-vung': 'Vocabulary: daily actions, trains and changing lines, describing people, qualities, step by step', 'b16-ngu-phap': 'Grammar: V て, V て, V てから, A くて, A(な) or N で, V て (how), どうやって, まず・つぎに・さいごに', 'b16-kanji': 'Kanji compounds: 食後・午前中・一日中・小学生・中学生・高校生・人気・花火',
  'b16-nghe': 'Listening: what comes first, how to get there, who is in the photo?', 'b16-noi': 'Speaking: your day, giving directions, describing a person', 'b16-bai-tap': 'Lesson 16 exercises — translation, joining sentences, sentence building, reading',
  'b17-hoi-thoai': 'Dialogue: むりを しないで ください・くつを ぬがなければ なりません・来なくても いいです', 'b17-tu-vung': 'Vocabulary: at the clinic, documents and duties, things not to do, in a Japanese house, deadlines', 'b17-ngu-phap': 'Grammar: ない form, 〜ないでください, 〜なければなりません, 〜なくてもいいです, 〜までに, moving the object with は', 'b17-kanji': 'Kanji compounds: 食前・手足・空気・水分・前日・年上・年下・入国',
  'b17-nghe': 'Listening: what you must do, must not do, or need not do', 'b17-noi': 'Speaking: symptoms, advice, what you have to do this week', 'b17-bai-tap': 'Lesson 17 exercises — translation, ない form, sentence building, reading',
  'b18-hoi-thoai': 'Dialogue: しゅみは えを かく ことです・カードで はらう ことが できますか・ねる まえに', 'b18-tu-vung': 'Vocabulary: hobbies and skills, at a service desk, preparing and milestones, nature, degree words', 'b18-ngu-phap': 'Grammar: dictionary form, N が できます, 〜ことが できます, しゅみは 〜こと です, 〜まえに', 'b18-kanji': 'Kanji compounds: 読書・書道・花見・会話・名人・入会・来日・母国語',
  'b18-nghe': 'Listening: what can you do, what is your hobby, what comes first?', 'b18-noi': 'Speaking: hobbies, what you can do, what you do before bed', 'b18-bai-tap': 'Lesson 18 exercises — translation, dictionary form, sentence building, reading',
  'b19-hoi-thoai': 'Dialogue: ふじ山に のぼった ことが ありますか・えいがを 見たり、本を 読んだり します・はやく ねた ほうが いいです', 'b19-tu-vung': 'Vocabulary: experiences in Japan, days off, health and advice, change, how often and when', 'b19-ngu-phap': 'Grammar: た form, 〜た ことが あります, 〜たり 〜たり します, 〜た あとで, 〜た ほうが いい, 〜く・に なります', 'b19-kanji': 'Kanji compounds: 見学・新年・火山・金魚・古本・先日・半年・気分',
  'b19-nghe': 'Listening: have you ever, what do you do on days off, what should you do?', 'b19-noi': 'Speaking: experiences, days off, giving advice', 'b19-bai-tap': 'Lesson 19 exercises — translation, た form, sentence building, reading',
  'b20-hoi-thoai': 'Dialogue: もう 食べた？・えいが、見に 行かない？・先生には「です・ます」で', 'b20-tu-vung': 'Vocabulary: casual ways to address people, quick replies, making plans, feelings and winning or losing, linking words', 'b20-ngu-phap': 'Grammar: plain form of verbs, adjectives and nouns; casual questions, 〜て・〜ない？, 〜から・〜けど, which style to use', 'b20-kanji': 'Kanji compounds: 長男・長女・男女・人間・半分・今後・外車・水中',
  'b20-nghe': 'Listening: friends talking — going or not, who is talking to whom?', 'b20-noi': 'Speaking: talk to a friend, then say it again politely', 'b20-bai-tap': 'Lesson 20 exercises — translation, switching styles, sentence building, reading', 'b20-kiem-tra': 'Checkpoint test 4 (Lessons 16–20) — JLPT N5 style',
  'b21-hoi-thoai': 'Dialogue: どう おもいますか・今日は 来ないと 言って いました・あした、雨が ふると おもいますか', 'b21-tu-vung': 'Vocabulary: opinions, passing on messages, news and weather, technology and daily life, how certain you are', 'b21-ngu-phap': 'Grammar: 〜と おもいます, 〜ないと おもいます, たぶん・きっと, 「〜」と 言いました, 〜と 言って いました, 〜でしょう', 'b21-kanji': 'Kanji compounds: 本人・本名・本気・本日・一言・新人・大会・国外',
  'b21-nghe': 'Listening: who thinks what, what was the message, what will the weather be?', 'b21-noi': 'Speaking: give an opinion, pass on a message, guess the weather', 'b21-bai-tap': 'Lesson 21 exercises — translation, reporting speech, sentence building, reading',
  'b22-hoi-thoai': 'Dialogue: わたしが すんで いる まち・あの めがねを かけて いる 人・きのう 買った かさ', 'b22-tu-vung': 'Vocabulary: where you live, clothes and spotting people, objects and memories, time and plans, describing verbs', 'b22-ngu-phap': 'Grammar: noun-modifying clauses — plain-form V + N, 〜が〜N, 〜て いる N, 〜の, V る 時間・やくそく', 'b22-kanji': 'Kanji compounds: 店長・校長・社長・駅前・山道・水道・国道・生年月日',
  'b22-nghe': 'Listening: which person, which one, which town?', 'b22-noi': 'Speaking: describe where you live, a person, an object', 'b22-bai-tap': 'Lesson 22 exercises — translation, joining sentences, sentence building, reading',
};

export const JP_EN: KhoaEn = {
  title: 'JP · Japanese from zero, N5',
  giaSu: 'Japanese tutor',
  ngay: (d) => BAI[d.n - 1],
  bai: (l) => {
    if (l.id === 'bat-dau') return { title: 'Start here: what to study, in what order', goal: 'See what the course teaches, the path from N5 to N1, and how to study each day so you can speak, not only read.' };
    // Bài chưa soạn mang tên của cả buổi.
    const t = TEN[l.id] ?? BAI[Number(/^b(\d+)-1$/.exec(l.id)?.[1] ?? -1)];
    return t ? { title: t } : undefined;
  },
  chuoi: { '🏫 Bài giảng trên lớp (Dekiru)': '🏫 Class lectures (Dekiru)' },
};
