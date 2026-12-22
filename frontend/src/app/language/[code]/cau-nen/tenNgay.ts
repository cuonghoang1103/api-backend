/** Tên và khung câu tiếng Anh của 30 ngày (mục lục gốc `muc-luc.ts` dùng chung với app nên giữ nguyên). `null` = khung gốc đã là tiếng Anh. */
export const TEN_NGAY_EN: readonly (readonly [ten: string, khung: string | null])[] = [
  ['be + noun / adjective', null], ['this / that / these / those + my / your…', null], ['there is / there are', null],
  ['Present simple: positive (-s ending)', null], ['REVIEW 1–4 · Introducing yourself', 'be + this/my + there is + present simple'],
  ['Negatives & questions with do / does', null], ['Wh- questions', null], ['can / can\'t', null], ['like / want / need + to V / V-ing', null],
  ['REVIEW 6–9 · Getting to know people', 'questions + can + want/like'], ['Present continuous', null], ['Prepositions of time & place', null],
  ['Past of be: was / were', null], ['Past simple', null], ['REVIEW 11–14 · Talking about your day', 'What you’re doing today · what you did yesterday'],
  ['Future: will / be going to', null], ['have to / should', null], ['Comparisons', null], ['Quantity words: some / any / much / many', null],
  ['REVIEW 16–19 · Ordering food, shopping', null], ['Instructions & polite requests', null], ['Present perfect basics', null],
  ['Linking ideas: because / so / but / when / if', null], ['Tag questions & short answers', null], ['REVIEW 21–24 · At school: directions, appointments', null],
  ['IT internship (1): meetings & daily standup', null], ['IT internship (2): reporting bugs & asking for help', null], ['Short work emails & chat', null],
  ['FULL REVIEW 1–28', 'Every frame, longer sentences'], ['FINAL CHECK · A day in English', 'Morning to night: school, work, friends'],
];
export const tenNgay = (lg: 'vi' | 'en', m: { n: number; ten: string }) => (lg === 'en' ? TEN_NGAY_EN[m.n - 1]?.[0] ?? m.ten : m.ten);
export const khungNgay = (lg: 'vi' | 'en', m: { n: number; khung: string }) => (lg === 'en' ? TEN_NGAY_EN[m.n - 1]?.[1] ?? m.khung : m.khung);
