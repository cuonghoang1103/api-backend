/** Tên bằng tiếng Anh của khoá Tiếng Anh giao tiếp cho giao diện EN. Nội dung bài vẫn ở data.ts + ngay/. Test: chu/khoaAnh.test.ts. */
import type { KhoaEn } from '@/components/sach-hoc/chu/khoa';

/** Khoá = mã bài bỏ "gtd": "<ngày>-<phần>". Bài tập cuối ngày theo một khuôn. */
const TEN: Record<string, string> = {
  '1-nghe': 'First meetings: hello, introductions, how are you', '1-noi': 'Introduce yourself in 30 seconds and ask back', '1-doc': 'Profiles, name tags and greetings by text',
  '2-nghe': 'When you miss something: asking again, spelling, numbers', '2-noi': 'Rescue phrases: say that again, slow down, let me check', '2-viet': 'Texting to confirm a name, a phone number and a time',
  '3-nghe': 'Small talk: weather, weekends, hobbies', '3-noi': 'Keeping a chat going: follow-up questions, details, reactions', '3-doc': 'Social media posts and comments',
  '4-nghe': 'Cafés and restaurants: ordering, allergies, the bill', '4-noi': 'Ordering, changing your order, complaining gently', '4-viet': 'Booking a table, inviting friends out, reviewing a place',
  '5-nghe': 'Shopping and services: prices, returns, the bank', '5-noi': 'Asking, haggling and returning things politely', '5-doc': 'Receipts, return policies, special offers',
  '6-nghe': 'Getting around: directions, taxis, airports, hotels', '6-noi': 'Asking for and giving directions', '6-viet': 'Texting a driver, checking in, asking reception', '6-kiem-tra': 'Checkpoint test 1 (Days 1–6)',
  '7-nghe': 'Pharmacy and doctor: describing symptoms', '7-noi': 'Talking about your health and booking an appointment', '7-doc': 'Prescriptions, medicine labels, insurance',
  '8-nghe': 'Renting: viewings, contracts, reporting repairs', '8-noi': 'Talking to your landlord and neighbours', '8-viet': 'Texting about a repair, emailing about a room',
  '9-nghe': 'Phone calls: appointments, messages, voicemail', '9-noi': 'Starting a call, passing it on, ending it', '9-doc': 'Transcribed voicemails and appointment notices',
  '10-nghe': 'Inviting, accepting, declining, rescheduling', '10-noi': 'Saying no without hurting anyone', '10-viet': 'Invitations, polite refusals, changing a date',
  '11-nghe': 'Telling what happened: order of events and listener reactions', '11-noi': 'Tell a 1-minute story (past tenses and time linkers)', '11-doc': 'Short everyday stories and story-telling texts',
  '12-nghe': 'Feelings: compliments, thanks, apologies, sympathy, congratulations', '12-noi': 'Saying what you feel, in the right measure', '12-viet': 'Congratulation cards, apologies and thank-you notes', '12-kiem-tra': 'Checkpoint test 2 (Days 7–12)',
  '13-nghe': 'First day at work: meeting the team', '13-noi': 'Introducing yourself to colleagues and remembering names', '13-doc': 'Welcome emails, office maps, house rules',
  '14-nghe': 'Office small talk: lunch, the pantry, after meetings', '14-noi': 'Safe topics and topics to avoid', '14-viet': 'Group chat messages: lunch plans, a colleague’s birthday',
  '15-nghe': 'Asking for help, offering help, asking for advice', '15-noi': 'Levels of politeness: can you → could you → would you mind', '15-doc': 'Request messages: reading the tone',
  '16-nghe': 'Time off, sick days, running late, leaving early', '16-noi': 'Talking to your manager: asking and explaining', '16-viet': 'Messages and emails about leave and lateness',
  '17-nghe': 'Video calls: connection, mic, screen sharing, talking over each other', '17-noi': 'Phrases for video calls', '17-doc': 'Call invitations, in-call chat, follow-up notes',
  '18-nghe': 'Giving opinions, agreeing and disagreeing in conversation', '18-noi': 'Disagreeing politely, at three levels', '18-viet': 'Replying to feedback in a group chat', '18-kiem-tra': 'Checkpoint test 3 (Days 13–18)',
  '19-nghe': 'Making friends and networking: meetups and conferences', '19-noi': 'Opening, keeping it going, swapping contacts, leaving', '19-doc': 'LinkedIn profiles and connection requests',
  '20-nghe': 'Hosting visitors: introducing Vietnam', '20-noi': 'Explaining dishes, customs and a little history', '20-viet': 'An itinerary for a guest and helpful messages',
  '21-nghe': 'Complaints and solutions: hotels, deliveries, services', '21-noi': 'Complaining firmly but politely, and handling complaints', '21-doc': 'Complaint emails and company replies',
  '22-nghe': 'Everyday persuasion and negotiation', '22-noi': 'Making an offer, giving ground, closing', '22-viet': 'Messages that win over a group, proposing a plan',
  '23-nghe': 'In the news: retelling a story and commenting', '23-noi': 'Sounding fairly sure: I think, it seems, apparently', '23-doc': 'Short news items and how to read headlines',
  '24-nghe': 'Cultural differences: direct or indirect, jokes, sensitive topics', '24-noi': 'When you say the wrong thing: recovering and changing the subject', '24-viet': 'A tactful reply to a difficult message', '24-kiem-tra': 'Checkpoint test 4 (Days 19–24)',
  '25-nghe': 'Fast native speech: linking, gonna, wanna', '25-noi': 'Sounding natural: contractions, fillers, rhythm', '25-doc': 'Common slang and idioms in context',
  '26-nghe': 'Long conversations: staying on track, changing topic, ending well', '26-noi': 'Speak for 3 minutes without stopping: moving on and coming back', '26-viet': 'A long email or message to a friend abroad',
  '27-nghe': 'Telling a good story and joking lightly', '27-noi': 'Building to a punchline; getting jokes and answering them', '27-doc': 'Short jokes and puns, and why they are funny',
  '28-nghe': 'Talking about yourself, your goals and your work with a new boss or a recruiter', '28-noi': 'Your story in 2 minutes', '28-viet': 'A short bio and a thank-you message after a meeting',
  '29-nghe': 'Difficult moments: interruptions, misunderstandings, emergencies', '29-noi': 'Holding your turn, clearing things up, calling for help', '29-doc': 'Signs, emergency instructions, incident notices',
  '30-nghe': 'A day in English: six scenes in a row', '30-noi': 'A 15-minute role play with the AI tutor', '30-viet': 'A day’s diary in English, and score yourself', '30-kiem-tra': 'Checkpoint test 5 (Days 25–30) and course wrap-up',
};

export const GIAO_TIEP_EN: KhoaEn = {
  title: 'Everyday English',
  giaSu: 'Conversation tutor',
  bai: (l) => {
    if (l.id === 'gt-bat-dau' || l.kind === 'intro') return { title: 'Start here: speaking English in 30 days', goal: 'See what the course teaches, how it differs from IELTS, how each day works and what you can do by the end.' };
    if (l.id === 'gt-tra-tu-vung') return { title: 'Reference: phrases and vocabulary', goal: 'Find any phrase you have learned (type English or Vietnamese), filter by day and hide the meanings to test yourself.' };
    const m = /^gtd(\d+)-(.+)$/.exec(l.id), t = m && (TEN[`${m[1]}-${m[2]}`] ?? (m[2] === 'bai-tap' ? `Day ${m[1]} exercises` : undefined));
    return t ? { title: t } : undefined;
  },
  chuoi: {
    '🌉 Nghe nói còn chậm? Học Bắc cầu nghe nói A1 → A2 trước (đang có Ngày 1–15)': '🌉 Listening and speaking still slow? Take the A1 → A2 bridge first (Days 1–15 ready)',
    '🌱 Chưa đọc được câu đơn giản? Học Tiếng Anh từ số 0 (Nền tảng A0) trước': '🌱 Can’t read a simple sentence yet? Start with English from zero (A0)', '🎭 Nhập vai với AI — luyện cảnh vừa học': '🎭 Role play with AI: practise today’s scene',
    '💬 Trò chuyện tự do với AI': '💬 Free chat with AI', '📊 Nhận xét tuần của CuongMini — số liệu, điểm yếu, kế hoạch tuần sau': '📊 Weekly review by CuongMini: your numbers, weak spots and a plan for next week',
    '📘 IELTS Tập 1–5 (mất gốc → band 8.0)': '📘 IELTS Books 1–5 (beginner → band 8.0)', '💼 Technical English at Work — tiếng Anh kỹ thuật khi đi làm': '💼 Technical English at Work',
  },
};
