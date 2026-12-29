/**
 * Tiêu đề tab bằng tiếng Anh theo địa chỉ, cho người dùng giao diện EN. `metadata` của các trang này dựng tĩnh bằng tiếng Việt; đọc cookie
 * ở máy chủ thì trang thành động, nên chỉ đổi `document.title` ở trình duyệt (TieuDeTab.tsx). Mô tả SEO giữ tiếng Việt: máy tìm kiếm đọc
 * HTML gửi đi, đổi ở trình duyệt không có tác dụng. Test chu/noiDung.test.ts: thư mục trang mới mà quên đặt tên là đỏ.
 */
const TIENG: Record<string, string> = { en: 'English', ja: 'Japanese', zh: 'Chinese' };
/** Trang luyện dùng chung cho mọi ngôn ngữ: "Vocabulary · Japanese". */
const MUC: Record<string, string> = {
  alphabet: 'Alphabet and sounds', conversation: 'Conversation', grammar: 'Grammar', 'grammar-check': 'Grammar check', 'han-viet': 'Sino-Vietnamese bridge', hanzi: 'Characters', 'hoc-tu-vung': 'Learn words', listening: 'Listening',
  'nhan-xet-tuan': 'Weekly review', podcast: 'Podcasts', practice: 'Practice', qna: 'Q&A', reading: 'Reading', roadmap: 'Roadmap', roleplay: 'Role play', 'so-chuyen-nganh': 'Work vocabulary', stats: 'Statistics', translate: 'Translate',
  'de-thi': 'Mock tests',
  'tro-choi': 'Word games', 'viet-chu': 'Handwriting', vocab: 'Vocabulary', writing: 'Writing',
};
/** Khoá học và trang riêng: tên đầy đủ, so theo địa chỉ dài nhất. */
const RIENG: Record<string, string> = {
  '/language': 'Languages', '/language/notebook': 'Notebook', '/language/linh-vat': 'CT Bear, the CT Language mascot',
  '/language/app': 'CT Language app: Japanese, Chinese and English with AI', '/language/app/tinh-nang': 'Features · CT Language app', '/language/app/huong-dan': 'Guide · CT Language app', '/language/app/pro': 'CT Language Pro',
  '/language/app/cong-dong': 'Community · CT Language app', '/language/app/cap-nhat': 'What’s new · CT Language app', '/language/app/tro-giup': 'Help · CT Language app', '/language/app/gioi-thieu': 'About · CT Language app',
  '/language/en/bac-cau': 'Listening and speaking bridge: A1 to A2', '/language/en/vlog': 'Vlogging and teaching in English: A2 to B1',
  '/language/en/lenh-hop': 'Voice commands and meetings in English: A2 to B1', '/language/en/kiem-tra-noi': 'English speaking checks: A2, B1, B2',
  '/language/en/cau-nen': '1,000 core English sentences in 30 days', '/language/en/giao-tiep': 'Everyday English: A2 to B2 in 30 days', '/language/en/nen-tang': 'English from zero (A0, 28 days)',
  '/language/en/ielts': 'IELTS Book 1 (0 → 4.0)', '/language/en/ielts/tap-2': 'IELTS Book 2 (4.0 → 5.0)', '/language/en/ielts/tap-3': 'IELTS Book 3 (5.0 → 6.0)', '/language/en/ielts/tap-4': 'IELTS Book 4 (6.0 → 7.0)', '/language/en/ielts/tap-5': 'IELTS Book 5 (7.0 → 8.0)',
  '/language/en/ielts/kho-de': 'IELTS Speaking and Writing question bank', '/language/en/ielts/thi-may': 'IELTS online test', '/language/en/ielts/tai-lieu-rieng': 'Private IELTS materials', '/language/en/ielts/the-tu': 'IELTS flashcards', '/language/en/ielts/so-loi': 'IELTS mistake log',
  '/language/en/ielts/phong-thi': 'IELTS mock exam room', '/language/en/ielts/luyen-them': 'Extra IELTS practice by stage',
  '/language/ja/dekiru': 'Japanese できる日本語, Lessons 0–15', '/language/ja/dekiru/sach-goc': 'できる日本語 textbook', '/language/ja/jp': 'Japanese from zero, N5', '/language/zh/ch': 'Chinese from zero to HSK 6',
};

export function tieuDeTabEn(duongDan: string): string | undefined {
  const p = duongDan.replace(/\/+$/, '');
  for (let q = p; q.length > 1; q = q.slice(0, q.lastIndexOf('/'))) {
    if (RIENG[q] && (q !== '/language' || p === q)) return RIENG[q];
  }
  const m = /^\/language\/([a-z]{2})(?:\/([^/]+))?/.exec(p), tieng = m && TIENG[m[1]];
  if (!tieng) return undefined;
  return m[2] ? MUC[m[2]] && `${MUC[m[2]]} · ${tieng}` : `Learn ${tieng}`;
}
