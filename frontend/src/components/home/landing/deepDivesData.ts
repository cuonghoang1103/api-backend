/**
 * Deep Dives — các chủ đề hướng dẫn dài trên trang chủ.
 *
 * ─── CÁCH HOẠT ĐỘNG ─────────────────────────────────────────────────────────
 * Mỗi thẻ có MỘT trong hai kiểu đích, và đó là chủ ý:
 *
 *   `article: '<slug>'`  → bài viết dài đã soạn, mở `/tech-trends/<slug>`.
 *                           Bài nằm trong hệ TechTrendArticle (bodyMdx +
 *                           bodyHtml), nên được SSR, JSON-LD, RSS và bình luận
 *                           miễn phí. KHÔNG viết trang Next riêng cho từng bài.
 *
 *   `href: '/...'`       → chủ đề này site ĐÃ dạy sâu ở nơi khác (Code Lab,
 *                           Academy, khoá học, Xưởng mô phỏng). Dẫn thẳng vào đó
 *                           thay vì viết lại — viết lại là làm hai lần một việc,
 *                           và về sau hai bản chắc chắn lệch nhau.
 *
 * ⚠️ ĐỪNG đặt `article` cho slug chưa tồn tại trong DB. Thẻ sẽ thành link chết.
 *    Soạn bài xong (seeder ở `scripts/deepdive-seed.mjs`), publish, RỒI mới đổi
 *    `href` thành `article` ở đây.
 *
 * `logo` khớp tên file trong `frontend/public/logos/<logo>.svg` — SVG tự phục
 * vụ, vì CSP của site đặt `img-src 'self' data:` nên ảnh CDN ngoài bị chặn.
 * Xem `public/logos/README.md` về giấy phép.
 */
export interface DeepDive {
  logo: string;
  title: string;
  blurb: string;
  /** Slug bài viết dài trong hệ tech-trends. Ưu tiên hơn `href`. */
  article?: string;
  /** Đích thay thế khi chủ đề đã được dạy sâu ở nơi khác trên site. */
  href?: string;
  /** Nhãn nhỏ cho biết thẻ dẫn đi đâu — để người đọc không bị bất ngờ. */
  via?: string;
}

export const DEEP_DIVES: DeepDive[] = [
  {
    logo: 'terminal',
    title: 'How to Use the Command Line in Linux and macOS',
    blurb: 'Navigate, move files, edit text and chain commands — from zero.',
    article: 'how-to-use-the-command-line-in-linux-and-macos',
  },
  {
    logo: 'javascript',
    title: 'The Event Loop, Callbacks, Promises and Async/Await',
    blurb: 'Why JavaScript never blocks, and where your await actually goes.',
    article: 'the-event-loop-callbacks-promises-and-async-await',
  },
  {
    logo: 'nodedotjs',
    title: 'Node.js From Zero to Production',
    blurb: '19 chapters: runtime, HTTP, PostgreSQL, auth, queues, observability.',
    href: '/courses/nodejs', // trỏ thẳng khoá Node.js (trước: danh sách /courses — bấm xong phải tự tìm)
    via: 'Full course · 19 chapters', // 21/12/2026: bỏ số bài cứng (112 cũ lệch 133 trên trang khoá) — số bài đã hiện ở thẻ khoá + trang khoá
  },
  {
    logo: 'graphql',
    title: 'An Introduction to GraphQL',
    blurb: 'Schemas, resolvers and why it is not a REST replacement.',
    article: 'an-introduction-to-graphql',
  },
  {
    logo: 'react',
    title: 'How to Structure and Organize a React Application',
    blurb: 'Folders, state boundaries and the seams that survive a rewrite.',
    article: 'how-to-structure-and-organize-a-react-application',
  },
  {
    logo: 'css',
    title: 'A Complete Guide to CSS Concepts and Fundamentals',
    blurb: 'The box model, cascade, specificity, flex and grid — properly.',
    article: 'a-complete-guide-to-css-concepts-and-fundamentals',
  },
  {
    logo: 'redux',
    title: 'How to Use Redux and React',
    blurb: 'Store, actions, reducers — and when you genuinely need them.',
    article: 'how-to-use-redux-and-react',
  },
  {
    logo: 'vuedotjs',
    title: 'How to Use Vue, the JavaScript Framework',
    blurb: 'Reactivity, components and the single-file component model.',
    article: 'how-to-use-vue-the-javascript-framework',
  },
  {
    logo: 'webpack',
    title: 'How to Set Up webpack From Scratch',
    blurb: 'Entry, output, loaders, plugins — a bundler you can reason about.',
    article: 'how-to-set-up-webpack-from-scratch',
  },
  {
    logo: 'gnubash',
    title: 'Shell Scripting for People Who Deploy Things',
    blurb: 'set -euo pipefail, traps, and why your script eats its own errors.',
    article: 'shell-scripting-for-people-who-deploy-things',
  },
  {
    logo: 'apple',
    title: 'How to Set up a Mac for Development',
    blurb: 'Shell, Homebrew, Node, Docker, keys — a machine ready to work.',
    article: 'how-to-set-up-a-mac-for-development',
  },
  {
    logo: 'linux',
    title: 'Reading Production: Logs, Metrics and a Calm Head',
    blurb: 'What to look at first when the thing you shipped is on fire.',
    article: 'reading-production-logs-metrics-and-a-calm-head',
  },
  // ── Hai sản phẩm chúng tôi tự dựng (13/10/2026: có bài đọc thật — dựng thế
  //    nào, mã thật, lỗi đã sửa, dòng thời gian nâng cấp, mẹo dùng; cuối bài dẫn
  //    tới chỗ tải). Bài nằm ở content/deepdives/<slug>.{md,mjs}, deploy tự seed.
  {
    logo: 'ct-work',
    title: 'Building a Jira-style Project Tool (CT Work)',
    blurb: 'How CT Work was built in 21 days: the code, the bugs we fixed, the timeline — and how to use it well.',
    article: 'xay-dung-ct-work-cong-cu-quan-ly-du-an-kieu-jira',
    via: 'Bài đọc · Tiếng Việt · tải app ở cuối bài',
  },
  {
    logo: 'ai-code',
    title: 'AI Code on the Desktop: An Agent That Codes With You',
    blurb: 'Inside the coding agent of the desktop app: the tool loop, safety, models by measured cost, bugs fixed.',
    article: 'ai-code-agent-lap-trinh-trong-app-desktop',
    via: 'Bài đọc · Tiếng Việt · tải app ở cuối bài',
  },
];
