import type { BoDe } from './khung';

/** Tên tiếng Anh của các bộ từ theo mã (tên gốc đi từ máy chủ bằng tiếng Việt). Mã lạ ⇒ giữ tên gốc. */
const EN: Record<string, string> = {
  'chao-hoi': 'Greetings & small talk', 'gia-dinh': 'Family', 'nha-cua': 'Home', 'do-dung': 'Everyday items', 'nau-an': 'Kitchen & cooking',
  'an-uong': 'Food', 'do-uong': 'Drinks', 'mua-sam': 'Shopping', 'quan-ao': 'Clothes & accessories', 'mau-sac': 'Colours & shapes',
  'co-the': 'The body', 'suc-khoe': 'Health & hospital', 'the-thao': 'Sports', 'so-thich': 'Hobbies', 'am-nhac-phim': 'Music & film',
  'cong-so': 'At the office', 'phong-van': 'Interviews & job hunting', 'ngan-hang': 'Banking & money', 'buu-dien': 'Post & delivery', 'phap-luat': 'Police & law',
  'xa-hoi': 'Politics & society', 'mang-xa-hoi': 'Social media', 'cong-nghe': 'Phones & internet', 'an-toan': 'Safety & emergencies', 'truong-hoc': 'School',
  'thi-cu': 'Exams & university', 'lap-trinh': 'IT & programming', 'khoa-hoc': 'Science', 'toan-so-dem': 'Maths, numbers & units', 'du-lich': 'Travel & sightseeing',
  'san-bay': 'Airport & flights', 'khach-san': 'Hotels', 'nha-hang': 'Restaurants & ordering', 'hoi-duong': 'Asking for directions', 'giao-thong': 'Transport',
  'quoc-gia': 'Countries & places', 'thoi-gian': 'Telling the time', 'ngay-thang': 'Dates & calendar', 'thoi-tiet': 'Weather & seasons', 'thien-nhien': 'Nature & environment',
  'dong-vat': 'Animals', 'thuc-vat': 'Plants & flowers', 'cam-xuc': 'Feelings', 'tinh-cach': 'Personality', 'ngoai-hinh': 'Appearance', 'quan-he': 'Friends & relationships',
  'nghe-nghiep': 'Jobs', 'le-hoi': 'Festivals & customs', 'am-thuc-dac-trung': 'Local cuisine',
  // Bộ bổ sung
  'bs-hsk5-bo-sung-1': 'HSK5 extra 1: academic & work verbs', 'bs-hsk5-bo-sung-2': 'HSK5 extra 2: descriptive & evaluative adjectives',
  'bs-hsk5-bo-sung-4': 'HSK5 extra 4: abstract nouns & set phrases',
  'bs-cot-loi-a1-1': 'A1 function words', 'bs-cot-loi-a1-2': 'A1 core verbs', 'bs-cot-loi-a1-3': 'A1 common adjectives', 'bs-cot-loi-a1-4': 'A1 core nouns',
  'bs-cot-loi-a2-1': 'A2 function words & adverbs', 'bs-cot-loi-a2-2': 'A2 common verbs', 'bs-cot-loi-a2-3': 'A2 common adjectives', 'bs-cot-loi-a2-4': 'A2 common nouns',
  'bs-cot-loi-a2-5': 'Common phrasal verbs 1 (A2)', 'bs-cot-loi-a2-6': 'A2 set phrases & everyday lines',
  'bs-cot-loi-b1-2': 'B1 common verbs', 'bs-cot-loi-b1-3': 'B1 common adjectives', 'bs-cot-loi-b1-4': 'B1 common nouns', 'bs-cot-loi-b1-5': 'Common phrasal verbs 2 (B1)',
  'bs-cot-loi-b1-6': 'B1 verb + noun & preposition phrases', 'bs-cot-loi-b1-7': 'B1 work, email & computers',
  'bs-it-1-nut-hop-thoai': 'IT English · Buttons & dialogs', 'bs-it-2-tai-khoan-bao-mat': 'IT English · Accounts & security', 'bs-it-3-cai-dat-giao-dien': 'IT English · Settings & interface',
  'bs-it-4-cloud-thanh-toan': 'IT English · Cloud, console & billing', 'bs-it-5-github-code-ci': 'IT English · GitHub, code & CI', 'bs-it-6-loi-trang-thai': 'IT English · Error messages & status',
  'bs-it-7-email-chat-cong-viec': 'IT English · Work email & chat', 'bs-it-8-hop-quy-trinh': 'IT English · Meetings & workflow', 'bs-it-9-hoi-dap-di-lam': 'IT English · Workplace Q&A & interviews',
  'bs-ielts-bieu-do': 'IELTS · Describing charts (Writing Task 1)', 'bs-ielts-chu-de-cong-nghe': 'IELTS topic: Technology', 'bs-ielts-chu-de-du-lich-van-hoa': 'IELTS topic: Travel & culture',
  'bs-ielts-chu-de-moi-truong': 'IELTS topic: Environment', 'bs-ielts-chu-de-suc-khoe': 'IELTS topic: Health', 'bs-ielts-chu-de-xa-hoi-gia-dinh': 'IELTS topic: Society & family',
  'bs-ielts-chu-de-do-thi-hoa-giao-thong': 'IELTS topic: Urbanisation & transport', 'bs-ielts-chu-de-truyen-thong-quang-cao': 'IELTS topic: Media & advertising',
  'bs-ielts-hoc-thuat-1': 'Core academic words 1', 'bs-ielts-tinh-tu-trang-tu-1': 'IELTS · Evaluative & descriptive adjectives (1)', 'bs-ielts-tinh-tu-trang-tu-2': 'IELTS · Adjectives (2) & evaluative adverbs',
};
/** Bộ đánh số theo tập hoặc theo danh sách chuẩn: đổi theo mẫu tên. */
const MAU: [RegExp, string][] = [
  [/^Bù (\S+) · từ chuẩn (.+?) còn thiếu/, '$1 gap-filler · missing $2 words'],
  [/^Từ của IELTS Tập (\d+)/, 'IELTS Book $1 words'],
];
export const MA_CO_TEN_EN = Object.keys(EN);

export function tenBo(lg: 'vi' | 'en', b: Pick<BoDe, 'ma' | 'ten' | 'nhom'>): string {
  if (lg === 'vi') return b.ten;
  if (b.nhom === 'dekiru') return b.ten.replace(/^Bài /, 'Lesson ');
  return EN[b.ma] ?? MAU.reduce((ten, [tim, thay]) => ten.replace(tim, thay), b.ten);
}
