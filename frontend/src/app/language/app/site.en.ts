/**
 * Bản tiếng Anh của trang app CT Language. Ảnh, đường dẫn, giá, con số lấy từ CTLANGUAGE_SITE (site.ts); tệp này chỉ thay CHỮ, theo
 * đúng thứ tự mục của bản tiếng Việt. Thêm mục ở site.ts mà quên ở đây thì site.test.ts đỏ.
 */
import type { AppSite } from '@/components/appsite/types';
import { CTLANGUAGE_SITE as VI } from './site';

type Chu2 = [ten: string, moTa: string];
const TINH_NANG: Record<string, { ten: string; ngan: string; chiTiet: string[] }> = {
  'lo-trinh': { ten: 'From zero, with a path', ngan: 'Japanese from hiragana to JLPT, Chinese from pinyin to HSK, English from the 44 IPA sounds to IELTS.', chiTiet: ['Japanese: hiragana, katakana, then 16 beginner lessons on the JLPT path', 'Chinese: pinyin and tones, then a course from zero by HSK level', 'English: the 44 IPA sounds, then two IELTS books (foundation and four skills)', '“Today, 15 minutes”: due words, listening, speaking and your next lesson', 'A test at the end of every lesson'] },
  cuongmini: { ten: 'CuongMini, your AI assistant', ngan: 'Ask anything about words, grammar or your lesson; answers come in Vietnamese, with tables and self-check questions.', chiTiet: ['Send up to 3 photos per question: book pages, signs, exercises', '8 personalities: study buddy, patient teacher, coach, exam trainer, storyteller…', 'The Bear button on every screen: ask about what you are looking at', '8 questions a day for free, 80 a day with Pro'] },
  'goi-thoai': { ten: 'Voice calls for speaking', ngan: 'Talk to CuongMini by topic, like a phone call, and get corrected as you go.', chiTiet: ['Pick conversation topics for your level', 'Corrections during the call', 'Pro: a score for the whole session', '10 speaking turns a day for free'] },
  'hoc-tu-vung': { ten: 'New words every day', ngan: 'Set a daily goal, study cards, then take a quiz that mixes 6 question types. Words you know don’t come back.', chiTiet: ['English on the IELTS path, Japanese by Dekiru lesson, Chinese by HSK level', 'Cards → mixed quiz (choose, listen, match, type…) → grammar → summary', 'Hearts like a game, missed words again, hard words, “My words”', 'After 4 days the app asks “Do you still remember…”, just before you forget'] },
  'hoc-qua-video': { ten: 'Learn from videos', ngan: 'Paste a YouTube or TikTok link and study with bilingual subtitles, furigana and pinyin.', chiTiet: ['Tap a word in the subtitles to look it up and save it', 'Loop a line or an A–B section, listen first, take dictation, shadow and compare recordings', 'Ask CuongMini about a line, a section or the whole video, and get vocabulary and grammar cards for your collection', 'Pick up where you stopped; videos play in the platform’s own player'] },
  podcast: { ten: 'Podcasts by level', ngan: '124 episodes by level, with each line highlighted as it plays. Tap a word to look it up.', chiTiet: ['Bilingual, or listen first and read later', 'Slow down, loop a line, speak along; other ways to say it and the grammar of each line', 'Tap a name (person, country, city) for its reading and a short introduction', 'Comprehension questions at the end'] },
  'tu-dien': { ten: 'Dictionary with Vietnamese meanings', ngan: 'Japanese, Chinese and English, with Sino-Vietnamese readings, on/kun, pinyin and examples. Search by typing, handwriting, voice or camera.', chiTiet: ['Animated stroke order and all 214 radicals', 'Word lists for HSK 1–6, JLPT N5–N1 and CEFR A1–C2', 'Handwriting with Apple Pencil on iPad', 'Choose the voice and a speed from 0.5× to 1.5×'] },
  dich: { ten: 'Translation and reading', ngan: 'Translate text, PDFs, photos, the camera view and two-way conversations, right on your iPhone and offline too.', chiTiet: ['Works offline once you download a language pack', 'Paste an article link: pinyin or furigana is added, and words are coloured by HSK/JLPT/CEFR level', 'Tap a word to look it up and save it', 'AI corrects your writing, shows the mistakes and a more natural version'] },
  'luyen-thi': { ten: 'Exam practice', ngan: 'Mock papers in the JLPT N5–N3, HSK 1–4 and IELTS formats, with a timer, a score sheet and answer review.', chiTiet: ['Speaking tests with an AI examiner: IELTS Speaking Parts 1–3, HSKK beginner', 'A 12-minute vocabulary test', 'Pronunciation scored by word and by sound, with Chinese tones', 'Pro: unlimited tests, full explanations, progress charts'] },
  'tro-choi': { ten: '5 word games', ngan: 'Sky Guard, Brush Master, Word Fishing, Busy Bear Kitchen and Sentence Run.', chiTiet: ['Every game has Stages, 60 seconds, and Challenge a friend with a code', 'Leaderboards', 'A wardrobe for Bear, paid with coins you earn by studying; coins are never sold', 'Write with Apple Pencil in Brush Master'] },
  'ngu-phap': { ten: 'Grammar library', ngan: '1,071 grammar points for N5–N1, HSK 1–6 and A1–C1, with examples, comparisons and exercises.', chiTiet: ['Grammar paths by level', 'Examples with readings and meanings', 'Ask CuongMini from any grammar point'] },
  'so-tay': { ten: 'Review notebook and widgets', ngan: 'Spaced review, several notebooks, synced with your account; flip cards right on the widget.', chiTiet: ['Work vocabulary: IT, travel, restaurants and hotels, factories, offices, health care…', 'Save words from other apps with the Share button', '5 widgets for the Home and Lock screens', '200 words for free, unlimited with Pro'] },
  'cong-dong': { ten: 'Community and messages', ngan: 'Ask and answer by language, post photos, message classmates. Moderated.', chiTiet: ['A leaderboard of helpers', 'Messages from strangers go to Requests', 'Bad-word filter, reporting and blocking'] },
  'vong-quay': { ten: 'Streaks and the daily spin', ngan: 'Study every day to keep your streak, and get one free spin a day for in-app gifts.', chiTiet: ['+1 spin when you reach your daily goal, +1 at a 7-day streak', 'Gifts are only coins and decorations inside the app; the odds are listed in the Rules', 'Spins are not for sale'] },
  ipad: { ten: 'iPad and Apple Pencil', ngan: 'A true two-column layout on iPad, with Apple Pencil for looking up characters and playing games.', chiTiet: ['iPadOS sidebar and keyboard shortcuts', 'Two-column dictionary and lessons', 'Works in landscape'] },
  'ca-nhan': { ten: 'Make it yours', ngan: 'A pixel Bear with 7 companions, 3 colour themes and 14 wallpapers.', chiTiet: ['Study reminders at your time', 'Streaks and milestones to celebrate', 'Sign in with Apple, Google or GitHub to sync'] },
};
const ANH_CHAY = ['Three languages, one app', 'Ask CuongMini', 'Voice calls', 'Vietnamese dictionary', 'Translate and read', '5 games', 'Mock tests', 'Grammar path', 'Review notebook', 'Community'];
const ANH_IPAD = ['On iPad', 'Look up by handwriting', 'Games with Apple Pencil', 'Two-column dictionary', 'Two-column lessons', 'CuongMini'];
const HUONG_DAN: Record<string, { tieuDe: string; buoc: (Chu2 | [...Chu2, meo: string])[] }> = {
  'bat-dau': { tieuDe: 'Start in 1 minute', buoc: [['Get the app for free', 'Open the App Store on your iPhone or iPad and search for “CT Language”, or scan the QR code on this page.'], ['Choose a language and level', 'Pick Japanese, Chinese or English, then “beginner” or your current level. You can study without an account.'], ['Do “Today, 15 minutes”', 'The home screen lines up your day: due words, listening, speaking and the next lesson. Finish it to keep your streak.'], ['Sign in to sync (optional)', 'Sign in with Apple, Google or GitHub to keep your words, progress and streak when you change devices, and share them with the web.', 'The account is shared with cuongthai.com, so progress counts wherever you study.']] },
  'hoc-tu-vung': { tieuDe: 'Learn words every day', buoc: [['Set a daily goal', 'Open Vocabulary and choose how many new words a day fit your time.'], ['Study the cards', 'See the word, hear it, read an example and look at the picture. Mark “I know this” to skip words you already know.'], ['Take the mixed quiz', 'Choose the meaning, listen and pick, match, type… A mistake costs a heart, and you get a summary at the end.'], ['Review at the right time', 'Missed words go to a retry list. After 4 days the app asks “Do you still remember…” before you forget.']] },
  cuongmini: { tieuDe: 'Ask CuongMini and make calls', buoc: [['Tap the Bear button', 'On any screen, tap Bear to ask about what you are looking at.'], ['Send photos', 'Take a photo of a book page, a sign or an exercise, up to 3 per question. CuongMini reads and explains it.'], ['Choose a personality', 'Switch between 8 personalities: study buddy, patient teacher, coach, exam trainer…'], ['Practise speaking by voice call', 'Pick a topic and talk as if you were on the phone. CuongMini corrects you during the call.', 'Free: 8 questions and 10 speaking turns a day. Pro gives you more.']] },
  'hoc-qua-video': { tieuDe: 'Learn from videos', buoc: [['Paste a video link', 'Open Learn from videos and paste a YouTube or TikTok link that has subtitles, or choose a video from the library.'], ['Watch with bilingual subtitles', 'Subtitles have furigana or pinyin; tap a word to look it up and save it.'], ['Practise line by line', 'Loop a line or an A–B section, take dictation, or shadow and record yourself to compare.'], ['Turn it into cards with CuongMini', 'Ask about a line, a section or the whole video to get vocabulary and grammar cards, then save them to a collection.']] },
  'tu-dien-dich': { tieuDe: 'Dictionary and translation', buoc: [['Search your way', 'Type, write by hand, speak, or point the camera at the text.'], ['See strokes and radicals', 'Every character has animated stroke order, its Sino-Vietnamese reading and its radical.'], ['Translate without a connection', 'Download a language pack once, then translate text, photos, PDFs and conversations on your device.'], ['Read articles with help', 'Paste a link: the app adds pinyin or furigana and colours words by level. Tap a word to look it up.']] },
  'luyen-thi': { tieuDe: 'Practise for JLPT, HSK and IELTS', buoc: [['Choose a paper', 'Open Mock tests and pick an exam and level. Papers follow the real structure of each section.'], ['Work against the clock', 'Each section has its own timer, as in the exam room.'], ['Read your score sheet', 'A score for each section, with explanations for the questions you missed.'], ['Speak with an AI examiner', 'IELTS Speaking Parts 1–3 or HSKK beginner: answer aloud and get detailed feedback.']] },
  'so-tay': { tieuDe: 'Notebook, widgets and games', buoc: [['Save words as you study', 'Tap save on any word and it joins your spaced review.'], ['Save from other apps', 'Select text in Safari or another app → Share → CT Language.'], ['Add a widget', 'Hold the Home screen → + → CT Language → choose the card widget to review right there.'], ['Play to remember', 'Open Games and pick one of 5; earn coins to dress Bear.']] },
  'tai-khoan': { tieuDe: 'Account and Pro', buoc: [['Subscribe to Pro', 'In the app, open the Pro screen and choose monthly or yearly. New users get a 7-day trial.'], ['Cancel or change plan', 'Settings › Apple ID › Subscriptions › CT Language. Turn it off at least 24 hours before the period ends to avoid renewal.'], ['Restore purchases', 'New device? Open the Pro screen and choose Restore purchases with the same Apple ID.'], ['Delete your account', 'Tap your picture › Delete account. Deletion finishes after 72 hours and can be cancelled until then.', 'Deleting the account does not cancel your Apple subscription. Cancel it in Settings.']] },
};
const BANG = [['Lessons, dictionary, translation, podcasts, games', '✓', '✓'], ['No ads', '✓', '✓'], ['Ask CuongMini', '8 questions a day', '80 questions a day'], ['Voice calls', '10 speaking turns a day', 'As much as you like, with a session score'], ['AI writing correction, AI lessons, pronunciation scoring', 'Limited', 'More'], ['Mock tests and speaking tests with an AI examiner', 'Limited', 'Unlimited'], ['Full explanations and progress charts', '—', '✓'], ['Review notebook', '200 words', 'Unlimited'], ['Download whole courses and dictionaries for offline use', '—', '✓'], ['Also works on cuongthai.com', '—', '✓']];
const LIEN_KET: Chu2[] = [['🇯🇵 Japanese Q&A', 'Grammar, kanji, JLPT: ask and answer on the web'], ['🇨🇳 Chinese Q&A', 'Pinyin, tones, HSK'], ['🇬🇧 English Q&A', 'IELTS, pronunciation, vocabulary'], ['🗣️ CuongThai forum', 'General discussion and study tips'], ['💌 App feedback', 'Report a bug or suggest a feature'], ['💻 Keep studying on the web', 'Same account, same progress as the app']];
const HOI_DAP: [nhom: string, hoi: string, dap: string][] = [
  ['General', 'Is CT Language free?', 'Yes. Lessons, the dictionary, translation, podcasts and games are free, with no ads. Pro only raises the limits on AI features, mock tests and the notebook.'],
  ['General', 'Do I need an account?', 'Not to start. Sign in with Apple, Google or GitHub when you want to sync progress between devices and the web.'],
  ['General', 'Is there an Android app?', 'For now the app is only on iPhone and iPad. On other devices you can study at cuongthai.com/language with the same account.'],
  ['General', 'Do the web and the app share progress?', 'Yes, when you sign in with the same account: your words, progress and Pro plan are shared.'],
  ['Studying', 'I’m a beginner. Where do I start?', 'Choose a language and do “Today, 15 minutes”. Japanese starts with hiragana, Chinese with pinyin and tones, English with the 44 IPA sounds.'],
  ['Studying', 'How far can the app take me in exams?', 'Japanese follows JLPT, Chinese follows HSK and English follows IELTS. Mock papers cover JLPT N5–N3, HSK 1–4 and IELTS; the grammar library covers N5–N1, HSK 1–6 and A1–C1.'],
  ['Studying', 'Will I see words I already know again?', 'No. Words marked “I know this” or already learned do not return in new lessons; missed words are reviewed separately.'],
  ['Studying', 'Can I use the app offline?', 'Translation works offline after you download a language pack. Pro can download whole courses and dictionaries. AI features need a connection.'],
  ['CuongMini', 'What is CuongMini?', 'The app’s AI assistant. It answers in Vietnamese about words, grammar and your lesson, reads photos you send and makes practice calls. AI answers can be wrong, so check when it matters.'],
  ['CuongMini', 'How many questions can I ask a day?', 'Free: 8 questions and 10 speaking turns a day. Pro: 80 questions a day and voice calls as you like. The count resets every day.'],
  ['Pro and payment', 'How much is Pro?', 'In Vietnam, 49,000 ₫ a month or 399,000 ₫ a year. The exact price for your region is shown in the app. New users get a 7-day trial.'],
  ['Pro and payment', 'How do I cancel Pro?', 'Settings › Apple ID › Subscriptions › CT Language › Cancel. Turn it off at least 24 hours before the period ends to avoid renewal.'],
  ['Pro and payment', 'Will I lose Pro if I change devices?', 'No. Open the Pro screen and choose Restore purchases with the same Apple ID.'],
  ['Pro and payment', 'Is the daily spin gambling?', 'No. Spins are not sold; gifts are only coins and decorations for use in the app and have no cash value. The odds are listed in the Rules.'],
  ['Account and privacy', 'Where do I delete my account?', 'Tap your picture › Delete account. Deletion finishes after 72 hours and can be cancelled until then. Cancel your Apple subscription separately.'],
  ['Account and privacy', 'What data does the app collect?', 'See section 14 of the Privacy Policy: study data, what you send to AI, speaking recordings (only when you tap record)… and how to delete them.'],
  ['Account and privacy', 'A stranger keeps messaging me. What can I do?', 'Messages from people you don’t follow go to Requests. You can block or report someone from the conversation.'],
];

export const CTLANGUAGE_SITE_EN: AppSite = {
  ...VI,
  nn: 'en',
  phuDe: 'Japanese, Chinese and English with AI',
  tieuDeLon: 'Learn Japanese, Chinese and English from zero with Bear and CuongMini',
  moTa: 'A language app made for Vietnamese learners: a path from the alphabet to JLPT, HSK and IELTS, explained in Vietnamese. Dictionary, translation, podcasts, learning from videos and 5 games. Free, no ads, no account needed to start.',
  nenTang: 'iPhone and iPad · free, with an optional Pro plan',
  nutPhu: VI.nutPhu.map((x) => ({ ...x, nhan: 'Study on the web' })),
  conSo: VI.conSo.map((x, i) => ({ so: x.so.replace('.', ','), nhan: ['languages in one app', 'grammar points, N5–N1 · HSK 1–6 · A1–C1', 'podcast episodes by level', 'radicals with stroke order', 'word games'][i] })),
  diemNoi: VI.diemNoi.map((x, i) => {
    const [ten, moTa] = ([['Explained in Vietnamese', 'Sino-Vietnamese readings, Vietnamese meanings and memory tips written for Vietnamese learners, not machine-translated from a foreign app.'], ['Bear studies with you', 'Tap Bear on any screen to ask CuongMini about what you are looking at, or send a photo of a page.'], ['A path, not random study', '“Today, 15 minutes” is ready for you: due words, listening, speaking and your unfinished lesson.'], ['No ads', 'Lessons, the dictionary, translation and games are free. Pro only raises limits; it never locks the basics.']] as Chu2[])[i];
    return { ...x, ten, moTa };
  }),
  tinhNang: VI.tinhNang.map((x) => ({ ...x, ...TINH_NANG[x.id], ...(x.nhan ? { nhan: 'NEW' } : {}) })),
  anhChay: VI.anhChay.map((x, i) => ({ ...x, nhan: ANH_CHAY[i] })),
  anhIpad: VI.anhIpad?.map((x, i) => ({ ...x, nhan: ANH_IPAD[i] })),
  huongDan: VI.huongDan.map((n) => ({ ...n, tieuDe: HUONG_DAN[n.id].tieuDe, buoc: n.buoc.map((b, i) => { const [ten, moTa, meo] = HUONG_DAN[n.id].buoc[i]; return { ...b, ten, moTa, ...(b.meo ? { meo } : {}) }; }) })),
  pro: VI.pro && {
    ...VI.pro,
    moTa: 'The free version is enough for daily study. Pro raises the limits.',
    gia: '49,000 ₫ a month or 399,000 ₫ a year in Vietnam (the exact price for your region is shown in the app). New users get a 7-day trial.',
    ghiChu: 'Subscriptions renew automatically through Apple. Your Apple account is charged when you confirm the purchase, and again each period unless you turn renewal off at least 24 hours before it ends. Manage or cancel in Settings › Apple ID › Subscriptions. One Pro plan works on cuongthai.com and all CuongThai apps. AI features have fair-use limits to prevent abuse.',
    bang: BANG.map(([muc, free, pro]) => ({ muc, free, pro })),
  },
  congDong: {
    moTa: 'The app has a Community for questions by language and messages between classmates. On the web, ask on each course’s Q&A page or in the general forum.',
    lienKet: VI.congDong.lienKet.map((x, i) => ({ ...x, nhan: LIEN_KET[i][0], moTa: LIEN_KET[i][1] })),
    quyTac: ['Respect everyone: no insults, no harassment', 'Ask clearly, with a photo or the original sentence if you have one', 'No advertising and no scam links', 'No copyrighted material (exam papers, scanned books)', 'See something bad? Tap Report or Block. A moderator will look at it'],
  },
  capNhat: VI.capNhat.map((x) => ({
    ...x, tieuDe: 'Launched on the App Store 🎉',
    muc: ['New words every day: daily goal, a quiz mixing 6 types, hearts, a summary, a reminder after 4 days', 'Learn from YouTube and TikTok videos: bilingual subtitles, A–B loops, dictation, shadowing, cards from CuongMini', '124 podcast episodes by level; tap a name for its reading and an introduction', 'A new home screen, streaks and a daily spin', 'Sign in with Google and GitHub (as well as Apple)', 'Choose a voice for each language and a speed from 0.5× to 1.5×; a new voice for CuongMini', 'Real iPad support: two columns, a sidebar, Apple Pencil'],
  })),
  hoiDap: HOI_DAP.map(([nhom, hoi, dap]) => ({ nhom, hoi, dap })),
  gioiThieu: {
    doan: [
      'CT Language started from a real need: learning Japanese, Chinese and English at the same time without three apps, and having someone explain things in Vietnamese when they don’t make sense.',
      'The app brings courses from zero, a Vietnamese dictionary, translation, podcasts, learning from videos, exam practice and games into one place. CuongMini, an AI assistant in the shape of a pixel bear, is always there to answer questions, read photos of exercises and practise speaking with you.',
      'CT Language is part of CuongThai (cuongthai.com) and shares one account and one Pro plan with the web and the other apps.',
    ],
    giaTri: VI.gioiThieu.giaTri.map((x, i) => {
      const [ten, moTa] = ([['Written for Vietnamese learners', 'Sino-Vietnamese readings, familiar examples, plain explanations.'], ['Respect for privacy', 'No ads, no selling data; delete your account inside the app.'], ['Fun and regular', 'Bear, streaks and games, so you open the app a little every day.']] as Chu2[])[i];
      return { ...x, ten, moTa };
    }),
    nguoiLam: 'Made by CuongThai — Hoàng Nghĩa Cường, Vietnam.',
  },
  lienHe: { ...VI.lienHe, kenh: VI.lienHe.kenh.map((x, i) => ({ ...x, nhan: ['Feedback and bug reports', 'About CuongThai'][i] })) },
  chinhSach: VI.chinhSach.map((x, i) => ({ ...x, nhan: ['Privacy Policy', 'Terms of Use'][i] })),
  loiChao: 'Hi! Get the app and study with Bear ✨',
};
