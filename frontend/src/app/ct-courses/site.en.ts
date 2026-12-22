/** English copy of the CT Courses app site — keep in step with site.vi.ts (site.test.ts compares the two). */
import type { AppSite } from '@/components/appsite/types';
import { CTCOURSES_VI as VI } from './site.vi';

const A = '/images/ct-courses/app';

export const CTCOURSES_EN: AppSite = {
  ...VI,
  nn: 'en',
  phuDe: 'Learn IT from zero to your first job',
  tieuDeLon: 'Learn to code, from your first line to your first interview',
  moTa:
    'An app for IT students and self-learners: subjects by term, courses from zero, a Code Lab with auto-graded problems, timed exam rooms, AI mock interviews and an Apple Pencil notebook. It syncs with cuongthai.com — start on the web and pick up on iPhone or iPad where you left off.',
  nenTang: 'iPhone & iPad · free, with optional Pro',
  nutPhu: [
    { href: '/courses', nhan: 'Learn on the web' },
    { href: '/code-lab', nhan: 'Code Lab on the web' },
  ],
  diemNoi: [
    { emoji: '🧭', ten: 'A path, not random videos', moTa: 'Academy by term, courses from zero and career roadmaps for Frontend, Backend, Fullstack and AI — know what to study today and what comes next.' },
    { emoji: '⌨️', ten: 'Learning means doing', moTa: 'Write code right on your iPhone or iPad; auto-graded problems run every test case and report back at once.' },
    { emoji: '🤖', ten: 'CuongMini at your side', moTa: 'Select a passage or a piece of code in a lesson and ask; attach images or PDFs, or ask by voice.' },
    { emoji: '🔄', ten: 'One account with the web', moTa: 'Progress, notes and Pro are shared with cuongthai.com and the other CuongThai apps.' },
  ],
  tinhNang: [
    {
      id: 'academy', emoji: '🏛️', ten: 'Academy — study by term',
      ngan: 'Pick a major and see each term’s subjects; every subject has slides, videos, readings and documents.',
      chiTiet: ['Choose a major and a specialisation, and the app lays out the subjects term by term', 'Slides, lecture videos, readings, documents and chapter practice for each subject', 'Track progress per subject and resume the lesson you left'],
      anh: `${A}/iphone-02-academy.webp`, anhIpad: `${A}/ipad-02-academy.webp`,
    },
    {
      id: 'khoa-hoc', emoji: '🎬', ten: 'Courses from zero',
      ngan: 'Web, React, Node.js, Java, SQL, Docker, Linux… from the basics to in-depth, with videos, slides and readings.',
      chiTiet: ['Multi-track videos, slides, readings, assignments and end-of-chapter questions', 'Table of contents beside the lesson on iPad, plus a focus mode', 'Ask CuongMini inside the lesson: select text or code to ask about it', 'Write notes directly on the lesson'],
      anh: `${A}/iphone-03-bai-hoc.webp`, anhIpad: `${A}/ipad-03-bai-hoc.webp`,
    },
    {
      id: 'lo-trinh', emoji: '🗺️', ten: 'Career roadmaps',
      ngan: 'Frontend, Backend, Fullstack, AI… stage by stage; each step has a reading, a lesson in the app and selected resources.',
      chiTiet: ['Roadmaps split into stages, with steps you can tick off', 'Each step links straight to a lesson and its resources', 'Roadmap progress syncs with the web'],
    },
    {
      id: 'code-lab', emoji: '⌨️', ten: 'Code Lab — write code, get graded',
      ngan: 'Problems by subject and by course; on auto-graded ones you can run, submit and see the result of every test case.',
      chiTiet: ['A code editor with highlighting, a symbol bar and external keyboard shortcuts', 'Results for each test case; hidden cases never reveal the answer', 'Step-by-step hints, and a solution when you are stuck', 'Split view on iPad: problem and code side by side'],
      anh: `${A}/iphone-04-code-lab.webp`, anhIpad: `${A}/ipad-04-code-lab.webp`,
    },
    {
      id: 'phong-thi', emoji: '⏱️', ten: 'Exam room',
      ngan: 'Practice papers by subject — multiple choice, practical, writing, speaking — with a timer, like the real thing.',
      chiTiet: ['A question board, flags for answers you are unsure of, and autosave', 'Review every question and its solution, and discuss with other learners', 'Untimed revision with CuongMini', 'Pro: AI grades practical papers and explains each question'],
      anh: `${A}/iphone-05-phong-thi.webp`, anhIpad: `${A}/ipad-05-phong-thi.webp`,
    },
    {
      id: 'phong-van', emoji: '🎤', ten: 'AI mock interviews',
      ngan: 'Choose a role, a level and a company style; answer in text or by voice and get feedback on each criterion.',
      chiTiet: ['A model answer for every question', 'An end-of-session report: strengths, what to improve and what to practise next', 'Session history, so you can see yourself improve', 'Pro: unlimited mock interviews with detailed reports'],
      anh: `${A}/iphone-06-phong-van.webp`, anhIpad: `${A}/ipad-06-phong-van.webp`,
    },
    {
      id: 'cuongmini', emoji: '✨', ten: 'CuongMini — your AI study assistant',
      ngan: 'Ask about a lesson, have code explained, fix bugs or plan your revision — like chatting with a tutor.',
      chiTiet: ['Attach images and PDFs, or ask by voice', 'Answers with tables, highlighted code and formulas', 'Saved history, folders and pinned chats', 'Pro: more questions and stronger models'],
      anh: `${A}/iphone-07-cuongmini.webp`, anhIpad: `${A}/ipad-07-cuongmini.webp`,
    },
    {
      id: 'vo', emoji: '✏️', ten: 'Handwritten notebooks & notes',
      ngan: 'Apple Pencil notebooks with lined, grid or dotted paper; paste images, record a class; notes sync with the web.',
      chiTiet: ['Notebooks by subject, with several paper styles and sizes', 'Two pages side by side when iPad is in landscape', 'Notes sync with Notes on the web', 'Pro: AI rewrites a page, makes flashcards and draws diagrams for you'],
      anh: `${A}/iphone-08-vo.webp`, anhIpad: `${A}/ipad-08-vo.webp`,
    },
    {
      id: 'them-nua', emoji: '🧰', ten: 'Projects, snippets, simulations, CV',
      ngan: 'Guided sample projects, one-tap snippets, step-by-step algorithm simulations, a library, and CV writing with AI feedback.',
      chiTiet: ['Guided projects for your portfolio', 'Snippets: find common code fast and copy it with one tap', 'Simulations and algorithms that run step by step', 'Write a CV with AI feedback on each section'],
    },
    {
      id: 'ipad', emoji: '📱', ten: 'Made for iPad',
      ngan: 'An iPadOS sidebar, multi-column layouts, external keyboards and Apple Pencil — study as you would on a computer.',
      chiTiet: ['Lesson beside its contents or CuongMini', 'Code Lab splits the problem and your code', 'Light and dark mode'],
      anhIpad: `${A}/ipad-01-trang-chu.webp`,
    },
  ],
  anhChay: VI.anhChay.map((a, i) => ({ ...a, nhan: ['Continue learning', 'Academy by term', 'Inside a lesson', 'Code Lab', 'Exam room', 'Mock interview', 'CuongMini', 'Handwritten notebook'][i] ?? a.nhan })),
  anhIpad: VI.anhIpad?.map((a, i) => ({ ...a, nhan: ['On iPad', 'Multi-column lesson', 'Split-view Code Lab', 'Exam room', 'CuongMini', 'Apple Pencil notebook'][i] ?? a.nhan })),
  huongDan: [
    {
      id: 'bat-dau', emoji: '🚀', tieuDe: 'Start in one minute',
      buoc: [
        { ten: 'Get the app for free', moTa: 'Open the App Store on your iPhone or iPad and search for “CT Courses”, or scan the QR code on this page.', chuaCo: { ten: 'Start on the web', moTa: 'The app is not on the App Store yet. Until then, open cuongthai.com/courses and learn right in your browser.' } },
        { ten: 'Log in', moTa: 'Use your cuongthai.com account. Your web progress shows up in the app right away.', meo: 'Learning on the web and in the app counts towards the same progress.' },
        { ten: 'Continue from Home', moTa: 'Home shows the subjects you are working on and a quick question box for CuongMini; Explore leads to Academy, courses, roadmaps, Code Lab, the exam room and more.', anh: `${A}/iphone-01-trang-chu.webp` },
      ],
    },
    {
      id: 'academy', emoji: '🏛️', tieuDe: 'Study by term with Academy',
      buoc: [
        { ten: 'Choose a major', moTa: 'Open Academy and pick a field, a major and a specialisation. The app arranges the subjects term by term.', anh: `${A}/iphone-02-academy.webp` },
        { ten: 'Open a subject', moTa: 'Each subject has slides, lecture videos, readings, documents and chapter practice.' },
        { ten: 'Take a lesson', moTa: 'Watch, read, and open the contents to switch lessons; select a passage to ask CuongMini.', anh: `${A}/iphone-03-bai-hoc.webp` },
      ],
    },
    {
      id: 'code-lab', emoji: '⌨️', tieuDe: 'Solve a Code Lab problem',
      buoc: [
        { ten: 'Pick a problem', moTa: 'Open Code Lab and choose a set by subject or course, or search by name.' },
        { ten: 'Write your code', moTa: 'The editor has highlighting and a symbol bar; on iPad you can use an external keyboard and shortcuts.' },
        { ten: 'Run, then submit', moTa: 'Run to see each test case; submit to check the hidden ones too.', anh: `${A}/iphone-04-code-lab.webp`, meo: 'Stuck? Open the hints one by one before looking at the solution.' },
      ],
    },
    {
      id: 'phong-thi', emoji: '⏱️', tieuDe: 'Practise in the exam room',
      buoc: [
        { ten: 'Choose a subject and a paper', moTa: 'Open the exam room, pick a subject, then a paper: multiple choice, practical, writing or speaking.' },
        { ten: 'Work against the clock', moTa: 'The timer runs as in a real exam; the question board shows what you have answered and flagged. Your work saves itself.', anh: `${A}/iphone-05-phong-thi.webp` },
        { ten: 'Review', moTa: 'Go through each question, its solution and the discussion, or switch to untimed revision with CuongMini.' },
      ],
    },
    {
      id: 'phong-van', emoji: '🎤', tieuDe: 'Try an AI mock interview',
      buoc: [
        { ten: 'Choose a role and level', moTa: 'For example Node.js Backend · Junior, then a company style (startup, product, big tech…).' },
        { ten: 'Answer each question', moTa: 'Type or speak; feedback on each criterion and a model answer appear as soon as you submit.', anh: `${A}/iphone-06-phong-van.webp` },
        { ten: 'Read the report', moTa: 'The session ends with a report: strengths, what to improve and what to practise next.' },
      ],
    },
    {
      id: 'cuongmini-vo', emoji: '✨', tieuDe: 'CuongMini & notebooks',
      buoc: [
        { ten: 'Ask CuongMini', moTa: 'Open the CuongMini tab and ask by text or voice, with images or PDFs attached.', anh: `${A}/iphone-07-cuongmini.webp` },
        { ten: 'Write with Apple Pencil', moTa: 'Open the Notebook tab, create a subject and a notebook, choose a paper style and start writing.', anh: `${A}/iphone-08-vo.webp` },
        { ten: 'Notes that sync', moTa: 'Notes written in the app appear in Notes on cuongthai.com, and the other way round.' },
      ],
    },
    {
      id: 'tai-khoan', emoji: '👤', tieuDe: 'Account & Pro',
      buoc: [
        { ten: 'Subscribe to Pro', moTa: 'In the app, open the Pro screen and choose a monthly or yearly plan. New members get a 7-day trial.' },
        { ten: 'Cancel or change plan', moTa: 'Settings › Apple ID › Subscriptions › CT Courses. Turn it off at least 24 hours before the period ends to avoid renewal.' },
        { ten: 'Restore purchases', moTa: 'New device? Open the Pro screen and choose Restore purchases with the same Apple ID.' },
      ],
    },
  ],
  pro: {
    ten: 'CT Courses Pro',
    haiGia: true,
    moTa: 'Courses are free with an account — Pro raises the AI limits and opens the in-depth AI features',
    gia: '49.000 ₫/month or 399.000 ₫/year in Vietnam (the exact price for your region is shown in the app). New members get a 7-day trial.',
    ghiChu:
      'Auto-renewing subscription through Apple. Payment is charged to your Apple account on confirmation and renews automatically unless turned off at least 24 hours before the period ends. Manage or cancel in Settings › Apple ID › Subscriptions. One Pro plan is shared across cuongthai.com and the CuongThai apps. AI features have fair-use limits to prevent abuse.',
    bang: [
      { muc: 'Academy, courses, roadmaps (with an account)', free: '✓', pro: '✓' },
      { muc: 'Code Lab: run, submit, results per test case', free: '✓', pro: '✓' },
      { muc: 'Ask CuongMini', free: 'Limited', pro: 'More questions, stronger models, image/file attachments' },
      { muc: 'AI grading for practical papers and Code Lab, explanations for each question', free: '—', pro: '✓' },
      { muc: 'AI mock interviews', free: 'Limited', pro: 'Unlimited, with detailed reports' },
      { muc: 'Notebook: AI rewrites pages, makes flashcards, draws diagrams', free: '—', pro: '✓' },
      { muc: 'Shared with cuongthai.com and the CuongThai apps', free: '—', pro: '✓' },
    ],
  },
  congDong: {
    moTa: 'In the app, every paper in the exam room has a discussion where you can ask and compare solutions. On the web there is a shared forum, and you can send suggestions for each course.',
    lienKet: [
      { href: '/forum', nhan: '🗣️ CuongThai forum', moTa: 'Programming questions, study and exam experience' },
      { href: '/courses', nhan: '📚 Curriculum', moTa: 'Courses arranged by term — continue on the web' },
      { href: '/academy', nhan: '🏛️ Academy', moTa: 'Subjects by term, slides, videos, documents' },
      { href: '/code-lab', nhan: '⌨️ Code Lab', moTa: 'Coding problems, with the same progress as the app' },
      { href: '/gop-y', nhan: '💌 Feedback', moTa: 'Report a bug or suggest a feature' },
    ],
    quyTac: [
      'Respect everyone: no insults, no harassment',
      'Ask clearly, with the code or a screenshot of the error if you have one',
      'No advertising and no scam links',
      'Do not post material that infringes copyright',
      'See something bad? Tap Report — a moderator will look at it',
    ],
  },
  capNhat: [
    {
      phienBan: '1.0', ngay: '11/2026', tieuDe: 'First version',
      muc: [
        'Academy by term, courses from zero, career roadmaps',
        'Code Lab with a grader and results per test case',
        'Timed exam room, review, discussion, revision with CuongMini',
        'AI mock interviews with an end-of-session report',
        'CuongMini chat: images, PDFs, voice, folders, pins',
        'Apple Pencil notebooks, and notes synced with the web',
        'A dedicated iPad interface, light and dark mode',
      ],
    },
  ],
  hoiDap: [
    { nhom: 'General', hoi: 'Is CT Courses free?', dap: 'Yes. Download it and take Academy, courses, roadmaps and Code Lab for free with an account. Pro raises the AI limits and opens the in-depth AI features.', dapChuaCo: 'Once released, the app is free to download; Academy, courses, roadmaps and Code Lab are free with an account; Pro raises the AI limits and opens the in-depth AI features. You can already learn on cuongthai.com today.' },
    { nhom: 'General', hoi: 'Is progress shared between the web and the app?', dap: 'Yes. Log in with the same cuongthai.com account: progress, notes and Pro are shared.' },
    { nhom: 'General', hoi: 'Is there an Android version?', dap: 'It is only on iPhone and iPad for now. On other devices, use cuongthai.com with the same account.', dapChuaCo: 'The first version is for iPhone and iPad only. On other devices, use cuongthai.com with the same account.' },
    { nhom: 'Learning', hoi: 'I am new to programming. Where do I start?', dap: 'Open the Curriculum and follow it from term 1, or choose a career roadmap (Frontend, Backend…) and go stage by stage.' },
    { nhom: 'Learning', hoi: 'How does Code Lab grade my work?', dap: 'Auto-graded problems come with test cases. Run to see the result of each one; submitting also checks hidden cases, without revealing the answers. Hints and solutions open when you need them. For problems without a grader, compare your work with the solution.' },
    { nhom: 'Learning', hoi: 'What papers are in the exam room?', dap: 'Practice papers by subject, written to the structure of the exam: multiple choice, practical, writing, speaking. They are timed, and you can review solutions and discuss after submitting.' },
    { nhom: 'CuongMini', hoi: 'What is CuongMini?', dap: 'The app’s AI study assistant: it explains lessons, reads code, fixes bugs, plans revision, and reads the images and PDFs you send. AI answers can be wrong — double-check when it matters.' },
    { nhom: 'Pro & payment', hoi: 'How much is Pro?', dap: 'Price in the app (Vietnam): 49.000 ₫/month or 399.000 ₫/year; the exact price for your region is shown in the app, and new members get a 7-day trial. Price on the web: see cuongthai.com/pro. You pay the price of the place you buy from; Pro access is shared.' },
    { nhom: 'Pro & payment', hoi: 'I have Pro on the web. Do I have it in the app?', dap: 'Yes. Pro is one plan shared by cuongthai.com and the CuongThai apps — just log in with the same account.' },
    { nhom: 'Pro & payment', hoi: 'How do I cancel Pro?', dap: 'Settings › Apple ID › Subscriptions › CT Courses › Cancel. Turn it off at least 24 hours before the period ends to avoid renewal.' },
    { nhom: 'Pro & payment', hoi: 'Do I lose Pro if I change devices?', dap: 'No. Open the Pro screen and choose Restore purchases with the same Apple ID.' },
    { nhom: 'Account & privacy', hoi: 'What data does the app collect?', dap: 'See the Privacy policy: learning data, what you send to the AI, the notes and notebooks you sync, and how to delete them.' },
  ],
  gioiThieu: {
    doan: [
      'CT Courses began with a very real need: to study IT with a clear path, a place to write code straight away, papers to practise on, and someone to explain things when they do not make sense.',
      'The app brings together Academy by term, courses from zero, career roadmaps, Code Lab, the exam room, mock interviews and handwritten notebooks. CuongMini — CuongThai’s AI assistant — is always there to explain lessons, read code and plan revision.',
      'CT Courses is part of CuongThai (cuongthai.com), sharing one account, progress and Pro plan with the web and the other apps.',
    ],
    giaTri: [
      { emoji: '🇻🇳', ten: 'Written for Vietnamese learners', moTa: 'Explanations in Vietnamese, familiar examples, from zero.' },
      { emoji: '🛠️', ten: 'Learn to be able to do', moTa: 'Labs that really run, sample projects, mock interviews.' },
      { emoji: '🔒', ten: 'Respect for privacy', moTa: 'No ads, no selling data.' },
    ],
    nguoiLam: 'Made by CuongThai — Hoàng Nghĩa Cường, Vietnam.',
  },
  lienHe: {
    ...VI.lienHe,
    kenh: [
      { href: '/gop-y', nhan: 'Feedback / report a bug' },
      { href: '/about', nhan: 'About CuongThai' },
    ],
  },
  chinhSach: [
    { href: '/chinh-sach-bao-mat', nhan: 'Privacy policy' },
    { href: '/dieu-khoan-su-dung', nhan: 'Terms of use' },
  ],
  loiChao: 'Hi! Let’s code together ⌨️',
};
