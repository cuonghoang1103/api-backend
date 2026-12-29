/** Tên bằng tiếng Anh của khoá Tiếng Anh từ số 0 cho giao diện EN. Nội dung bài vẫn ở data.ts + ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "a0d": "<ngày>-<phần>". Bài tập cuối ngày theo một khuôn. */
const TEN: Record<string, string> = {
  '1-am-tu': 'Sounds and words: the English alphabet', '1-mau-cau': 'Phrases and dialogue: greetings and names', '1-noi': 'Speaking: say hello, introduce yourself, spell your name',
  '2-am-tu': 'Sounds and words: numbers and final sounds', '2-mau-cau': 'Phrases and dialogue: asking age and phone number', '2-noi': 'Speaking: your age and phone number with confidence',
  '3-am-tu': 'Sounds and words: the two TH sounds /θ/ and /ð/', '3-mau-cau': 'Phrases and dialogue: the verb to be and where you are from', '3-noi': 'Speaking: your name, age and hometown',
  '4-am-tu': 'Sounds and words: /s/ and /ʃ/', '4-mau-cau': 'Phrases and dialogue: jobs, a / an', '4-noi': 'Speaking: introduce yourself in 6 sentences',
  '5-am-tu': 'Sounds and words: short /ɪ/ and long /iː/', '5-mau-cau': 'Phrases and dialogue: introducing your family', '5-noi': 'Speaking: your family',
  '6-am-tu': 'Sounds and words: /r/ and /l/, plural -s', '6-mau-cau': 'Phrases and dialogue: I like / I don’t like and Do you…?', '6-noi': 'Speaking: 3 things you like and why, and 1 you don’t',
  '7-on-am': 'Stage 1 review: sounds and words', '7-mau-cau': 'Put together a 30-second introduction', '7-noi': 'Introduce yourself: 30 seconds', '7-kiem-tra': 'Checkpoint test 1 (Days 1–6)',
  '8-am-tu': 'Sounds and words: numbers to 100, thirteen or thirty?', '8-mau-cau': 'Phrases and dialogue: the time, days and meetings', '8-noi': 'Speaking: this week’s classes and meetings',
  '9-am-tu': 'Sounds and words: verb endings -s / -es', '9-mau-cau': 'Phrases and dialogue: my day and someone else’s', '9-noi': 'Speaking: my day in 45 seconds',
  '10-am-tu': 'Sounds and words: question intonation', '10-mau-cau': 'Phrases and dialogue: asking and answering with do / does', '10-noi': 'Speaking: answer, then ask back',
  '11-am-tu': 'Sounds and words: /æ/ and /e/', '11-mau-cau': 'Phrases and dialogue: the office', '11-noi': 'Speaking: describe your desk and your office',
  '12-am-tu': 'Sounds and words: /v/, /w/ and /f/', '12-mau-cau': 'Phrases and dialogue: where things are and directions', '12-noi': 'Speaking: directions inside an office building',
  '13-am-tu': 'Sounds and words: linking consonants to vowels', '13-mau-cau': 'Phrases and dialogue: ordering and asking prices', '13-noi': 'Speaking: order, ask the price, ask for the bill',
  '14-on-am': 'Stage 2 review: sounds and words', '14-mau-cau': 'Put together “My day” in 1 minute', '14-noi': 'My day: 1 minute', '14-kiem-tra': 'Checkpoint test 2 (Days 8–13)',
  '15-am-tu': 'Sounds and words: /ɜː/', '15-mau-cau': 'Phrases and dialogue: was / were', '15-noi': 'Speaking: yesterday and last weekend',
  '16-am-tu': 'Sounds and words: -ed as /t/, /d/, /ɪd/', '16-mau-cau': 'Phrases and dialogue: past simple of regular verbs', '16-noi': 'Speaking: retell a day',
  '17-am-tu': 'Sounds and words: the weak sound /ə/ (schwa)', '17-mau-cau': 'Phrases and dialogue: plans and wishes', '17-noi': 'Speaking: next term and the future',
  '18-am-tu': 'Sounds and words: stress in IT words', '18-mau-cau': 'Phrases and dialogue: skills with can / can’t', '18-noi': 'Speaking: your IT skills',
  '19-am-tu': 'Sounds and words: stress in long words, personality', '19-mau-cau': 'Phrases and dialogue: linking ideas, strengths and weaknesses', '19-noi': 'Speaking: a strength, an example and a weakness',
  '20-am-tu': 'Sounds and words: polite intonation', '20-mau-cau': 'Phrases and dialogue: 10 survival phrases when you don’t understand', '20-noi': 'Speaking: asking again and confirming without thinking',
  '21-on-am': 'Stage 3 review: sounds and words', '21-mau-cau': 'Put together “My IT studies” in 1.5 minutes', '21-noi': 'My IT studies: 1.5 minutes', '21-kiem-tra': 'Checkpoint test 3 (Days 15–20)',
  '22-am-tu': 'Sounds and words: chunking and stressing keywords', '22-mau-cau': 'Phrases and dialogue: a 4-part answer to “Tell me about yourself”', '22-noi': 'Speaking: a 60–90 second interview introduction',
  '23-am-tu': 'Sounds and words: -ed endings and IT stress review', '23-mau-cau': 'Phrases and dialogue: describing a project with STAR', '23-noi': 'Speaking: one course project (60–90 seconds)',
  '24-am-tu': 'Sounds and words: falling intonation ↘ at the end of an answer', '24-mau-cau': 'Phrases and dialogue: 6 common interview questions', '24-noi': 'Speaking: answer 5 interview questions with confidence',
  '25-am-tu': 'Sounds and words: polite questions', '25-mau-cau': 'Phrases and dialogue: asking HR questions and short emails', '25-noi': 'Speaking: ask the recruiter something and close the interview',
  '26-am-tu': 'Sounds and words: linking and short forms in fast speech', '26-mau-cau': 'Phrases and dialogue: a 30-second daily stand-up', '26-noi': 'Speaking: your stand-up in 30 seconds',
  '27-am-tu': 'Sounds and words: attitude in your voice', '27-mau-cau': 'Phrases and dialogue: meetings and work messages', '27-noi': 'Speaking: asking for clarity and disagreeing softly',
  '28-on-am': 'Full review of 18 sound groups', '28-mau-cau': 'Put together a complete interview', '28-noi': 'A 5-minute mock interview', '28-kiem-tra': 'Final test (Days 1–27)',
};

export const NEN_TANG_EN: KhoaEn = {
  title: 'English from zero · A0 basics',
  giaSu: 'English tutor',
  bai: (l) => {
    if (l.kind === 'intro' && !/^a0d/.test(l.id)) return { title: 'Start here: English from zero', goal: 'See who the course is for, what each day covers, how to study so you dare to speak, and which course comes next.' };
    if (l.id === 'a0-tra-tu-vung') return { title: 'Reference: vocabulary and pronunciation', goal: 'Find any word you have learned (type English or Vietnamese), filter by day, hide the meanings to test yourself, and tap 🔊 to hear it again.' };
    const m = /^a0d(\d+)-(.+)$/.exec(l.id), t = m && (TEN[`${m[1]}-${m[2]}`] ?? (m[2] === 'bai-tap' ? `Day ${m[1]} exercises` : undefined));
    return t ? { title: t } : undefined;
  },
  chuoi: {
    '🌉 Học tiếp: Bắc cầu nghe nói A1 → A2 (đang có Ngày 1–15, soạn tiếp) →': '🌉 Next: Listening and speaking bridge, A1 → A2 (Days 1–15 ready, more on the way) →',
    '📘 Học xong: IELTS Tập 1 (mất gốc → band 4.0) →': '📘 Next: IELTS Book 1 (beginner → band 4.0) →', '💬 Học xong: Tiếng Anh giao tiếp 30 ngày (A2 → B2) →': '💬 Next: Everyday English, 30 days (A2 → B2) →',
    '🔁 1000 câu nền — dịch 2 chiều, ôn lặp': '🔁 1,000 core sentences: translate both ways, spaced review', '📊 Nhận xét tuần của CuongMini': '📊 Weekly review by CuongMini',
    '💼 Technical English at Work — tiếng Anh khi đi làm IT': '💼 Technical English at Work',
  },
};
