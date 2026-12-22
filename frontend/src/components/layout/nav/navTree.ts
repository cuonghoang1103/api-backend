/**
 * The site-wide menu tree — ONE source for the desktop mega-menu, the mobile
 * sheet and the ⌘K palette (02/11/2026, replaces the ☰ NavigationDock).
 *
 * Every destination the old dock and the old icon bar reached lives here or in
 * `ACCOUNT_LINKS` (the avatar menu). Removing an entry removes the only way to
 * reach that page from the chrome — check the page has another entry point first.
 *
 * ⚠️ This module pulls in ~60 Phosphor icons and every description in two
 * languages. It is imported ONLY by lazily loaded chunks (MegaPanel, MobileSheet,
 * CommandPalette, the About page). The always-on bar (`SiteNav.tsx`) must keep
 * importing `navLabels.ts` instead, or every page pays for the whole tree.
 *
 * ⚠️ `desktop/src/renderer/routes.test.ts` reads THIS file with the regex
 * `{ href: '…'` and asserts the only /academy entry is `/academy` itself (the
 * Academy's sub-pages are steps inside it, never siblings in a menu). Keep the
 * `{ href: '…'` literal shape, and do not add /academy/* entries.
 */
import type { Icon as PhIcon } from '@phosphor-icons/react/dist/lib/types';
// Phosphor (21/12/2026) thay lucide-trong-ô-tím: menu/danh mục vẽ weight "duotone", màu theo NHÓM (`tone` của
// section) — kiểu menu "Menu" của Facebook. Nút/điều khiển ở thanh trên dùng weight "regular"/"bold".
import { GraduationCap } from '@phosphor-icons/react/dist/csr/GraduationCap';
import { BookBookmark } from '@phosphor-icons/react/dist/csr/BookBookmark';
import { Target } from '@phosphor-icons/react/dist/csr/Target';
import { MapTrifold } from '@phosphor-icons/react/dist/csr/MapTrifold';
import { PlayCircle } from '@phosphor-icons/react/dist/csr/PlayCircle';
import { Exam } from '@phosphor-icons/react/dist/csr/Exam';
import { Wrench } from '@phosphor-icons/react/dist/csr/Wrench';
import { Timer } from '@phosphor-icons/react/dist/csr/Timer';
import { Books } from '@phosphor-icons/react/dist/csr/Books';
import { Certificate } from '@phosphor-icons/react/dist/csr/Certificate';
import { Code } from '@phosphor-icons/react/dist/csr/Code';
import { Binary } from '@phosphor-icons/react/dist/csr/Binary';
import { FlowArrow } from '@phosphor-icons/react/dist/csr/FlowArrow';
import { Circuitry } from '@phosphor-icons/react/dist/csr/Circuitry';
import { Briefcase } from '@phosphor-icons/react/dist/csr/Briefcase';
import { FileText } from '@phosphor-icons/react/dist/csr/FileText';
import { Translate } from '@phosphor-icons/react/dist/csr/Translate';
import { Sparkle } from '@phosphor-icons/react/dist/csr/Sparkle';
import { Waveform } from '@phosphor-icons/react/dist/csr/Waveform';
import { Cube } from '@phosphor-icons/react/dist/csr/Cube';
import { PuzzlePiece } from '@phosphor-icons/react/dist/csr/PuzzlePiece';
import { TerminalWindow } from '@phosphor-icons/react/dist/csr/TerminalWindow';
import { Key } from '@phosphor-icons/react/dist/csr/Key';
import { Gauge } from '@phosphor-icons/react/dist/csr/Gauge';
import { Kanban } from '@phosphor-icons/react/dist/csr/Kanban';
import { NotePencil } from '@phosphor-icons/react/dist/csr/NotePencil';
import { Wallet } from '@phosphor-icons/react/dist/csr/Wallet';
import { MusicNotes } from '@phosphor-icons/react/dist/csr/MusicNotes';
import { GameController } from '@phosphor-icons/react/dist/csr/GameController';
import { WifiHigh } from '@phosphor-icons/react/dist/csr/WifiHigh';
import { Crown } from '@phosphor-icons/react/dist/csr/Crown';
import { ShoppingBag } from '@phosphor-icons/react/dist/csr/ShoppingBag';
import { Newspaper } from '@phosphor-icons/react/dist/csr/Newspaper';
import { BookOpenText } from '@phosphor-icons/react/dist/csr/BookOpenText';
import { Megaphone } from '@phosphor-icons/react/dist/csr/Megaphone';
import { UsersThree } from '@phosphor-icons/react/dist/csr/UsersThree';
import { ChatsCircle } from '@phosphor-icons/react/dist/csr/ChatsCircle';
import { ChatTeardropText } from '@phosphor-icons/react/dist/csr/ChatTeardropText';
import { FolderOpen } from '@phosphor-icons/react/dist/csr/FolderOpen';
import { GithubLogo } from '@phosphor-icons/react/dist/csr/GithubLogo';
import { FileCode } from '@phosphor-icons/react/dist/csr/FileCode';
import { BookmarkSimple } from '@phosphor-icons/react/dist/csr/BookmarkSimple';
import { UserCircle } from '@phosphor-icons/react/dist/csr/UserCircle';
import { Storefront } from '@phosphor-icons/react/dist/csr/Storefront';
import { PaperPlaneTilt } from '@phosphor-icons/react/dist/csr/PaperPlaneTilt';
import { Path } from '@phosphor-icons/react/dist/csr/Path';
import { ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { DownloadSimple } from '@phosphor-icons/react/dist/csr/DownloadSimple';
import { SquaresFour } from '@phosphor-icons/react/dist/csr/SquaresFour';
import { GearSix } from '@phosphor-icons/react/dist/csr/GearSix';
import { Receipt } from '@phosphor-icons/react/dist/csr/Receipt';
import { Ticket } from '@phosphor-icons/react/dist/csr/Ticket';
import { Shield } from '@phosphor-icons/react/dist/csr/Shield';
import { DeviceMobile } from '@phosphor-icons/react/dist/csr/DeviceMobile';
import { Terminal } from '@phosphor-icons/react/dist/csr/Terminal';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { CalendarCheck } from '@phosphor-icons/react/dist/csr/CalendarCheck';
import type { MenuId } from './navLabels';
import { CART_ENABLED, SHOP_ENABLED, INTERVIEW_ENABLED, CV_BUILDER_ENABLED } from '@/lib/featureFlags';

export type Bi = { en: string; vi: string };

/** Who may see an entry. Evaluated by `isVisible` with the viewer's state. */
export type Gate = 'auth' | 'admin' | 'music' | 'shop' | 'cart' | 'interview' | 'cv';

export interface NavItem {
  href: string;
  icon: PhIcon;
  /** Màu icon riêng cho mục này (mặc định: `tone` của section). */
  tone?: string;
  title: Bi;
  desc: Bi;
  gate?: Gate;
  /** Extra words the ⌘K palette matches on (old labels, Vietnamese names…). */
  keywords?: string;
}

export interface NavSection {
  id: string;
  heading: Bi;
  items: NavItem[];
  /** Màu icon của cả nhóm (xem `TONE`). Thiếu ⇒ màu nhóm menu (`MENU_HUE`). */
  tone?: string;
}

/**
 * Bảng màu icon theo nhóm (21/12/2026). Màu nền icon duotone là chính màu này ở 20% — không còn "ô vuông tím mờ".
 * Mỗi màu đạt ≥ 3:1 (WCAG 1.4.11, đồ hoạ) trên nền trắng; theme tối được nâng sáng bằng `color-mix` trong CSS.
 */
export const TONE = {
  blue: '#2563EB',
  violet: '#6D4AFF',
  green: '#15803D',
  orange: '#C2410C',
  pink: '#DB2777',
  teal: '#0F766E',
  sky: '#0369A1',
  amber: '#B45309',
  slate: '#52525B',
} as const;

/** Màu của một mục trong menu: riêng mục ⇒ của nhóm ⇒ dự phòng. */
export function toneOf(item: NavItem, section?: { tone?: string }, fallback: string = TONE.slate): string {
  return item.tone ?? section?.tone ?? fallback;
}

export interface NavFooter {
  text: Bi;
  cta: { href: string; label: Bi };
}

export interface NavMenu {
  id: MenuId;
  sections: NavSection[];
  /** Desktop panel column count for the section grid. */
  columns: 2 | 3;
  footer: NavFooter;
}

export const NAV_TREE: NavMenu[] = [
  {
    id: 'about',
    columns: 2,
    sections: [
      {
        id: 'site',
        tone: TONE.blue,
        heading: { en: 'CuongThai', vi: 'CuongThai' },
        items: [
          { href: '/about', icon: UserCircle,
            title: { en: 'About this site & me', vi: 'Về trang này & về mình' },
            desc: { en: 'What CuongThai is, what you can do here, and who builds it.', vi: 'CuongThai là gì, làm được gì ở đây, và ai đang làm nó.' },
            keywords: 'gioi thieu about me' },
          { href: '/about/bao-mat', icon: ShieldCheck,
            title: { en: 'Security & privacy', vi: 'Bảo mật & quyền riêng tư' },
            desc: { en: 'How your data is stored and protected.', vi: 'Dữ liệu của bạn được lưu và bảo vệ thế nào.' },
            keywords: 'bao mat' },
        ],
      },
      {
        id: 'hire',
        tone: TONE.teal,
        heading: { en: 'Work with me', vi: 'Hợp tác' },
        items: [
          { href: '/about/studio', icon: Storefront,
            title: { en: 'Studio', vi: 'Studio' },
            desc: { en: 'What the studio builds, with case studies.', vi: 'Studio làm gì, kèm các dự án mẫu.' } },
          { href: '/about/nhan-du-an', icon: PaperPlaneTilt,
            title: { en: 'Start a project', vi: 'Gửi yêu cầu dự án' },
            desc: { en: 'Pick a package and send a request.', vi: 'Chọn gói và gửi yêu cầu.' },
            keywords: 'nhan du an' },
          { href: '/about/quy-trinh', icon: Path,
            title: { en: 'How projects run', vi: 'Quy trình làm dự án' },
            desc: { en: 'Every stage from intake to maintenance.', vi: 'Từng giai đoạn từ tiếp nhận tới bảo trì.' },
            keywords: 'quy trinh' },
        ],
      },
    ],
    footer: {
      text: { en: 'Prefer to talk first? Message me directly.', vi: 'Muốn trao đổi trước? Nhắn trực tiếp cho mình.' },
      cta: { href: '/about#contact', label: { en: 'Contact', vi: 'Liên hệ' } },
    },
  },
  {
    id: 'learn',
    columns: 2,
    sections: [
      {
        id: 'paths',
        tone: TONE.violet,
        heading: { en: 'Study paths', vi: 'Lộ trình học' },
        items: [
          { href: '/academy', icon: GraduationCap,
            title: { en: 'Academy', vi: 'Academy' },
            desc: { en: 'FPT University curriculum by major and term — slides, notes and exam practice.', vi: 'Chương trình FPT University theo ngành và kỳ — slide, ghi chú và luyện đề.' },
            keywords: 'fptu fpt hoc vien' },
          { href: '/courses', icon: BookBookmark,
            title: { en: 'Courses', vi: 'Khoá học' },
            desc: { en: 'Fifteen terms of self-paced courses, from your first terminal to production.', vi: 'Mười lăm kỳ khoá học tự học, từ dòng lệnh đầu tiên tới hệ thống thật.' },
            keywords: 'khoa hoc curriculum' },
          { href: '/roadmap', icon: MapTrifold,
            title: { en: 'Roadmap', vi: 'Lộ trình nghề' },
            desc: { en: 'Step-by-step paths by role and skill: frontend, backend, DevOps, data.', vi: 'Lộ trình từng bước theo vai trò và kỹ năng: frontend, backend, DevOps, dữ liệu.' } },
          { href: '/bang-hoc', icon: CalendarCheck, gate: 'admin',
            title: { en: 'Study board', vi: 'Bảng học' },
            desc: { en: 'What to study today, your path by track, Academy major and English plan.', vi: 'Hôm nay học gì, lộ trình theo nhánh, Academy chuyên ngành và tiếng Anh.' },
            keywords: 'bang hoc lo trinh tien do hom nay' },
          { href: '/hoc-tap', icon: Target,
            title: { en: 'Semester coach', vi: 'Huấn luyện học kỳ' },
            desc: { en: 'An AI plans each subject, checks the evidence you hand in and flags fail risk.', vi: 'AI lập kế hoạch từng môn, chấm bằng chứng bạn nộp và báo động nguy cơ trượt.' },
            keywords: 'hoc ky hoc tap semester' },
        ],
      },
      {
        id: 'exams',
        tone: TONE.orange,
        heading: { en: 'Exams & reading', vi: 'Thi & đọc' },
        items: [
          { href: '/exam', icon: Exam,
            title: { en: 'Exam Room', vi: 'Phòng thi' },
            desc: { en: 'Real past FE and PE papers, graded automatically and by AI.', vi: 'Đề FE và PE thật, chấm tự động và bằng AI.' },
            keywords: 'phong thi de thi' },
          { href: '/books', icon: Books,
            title: { en: 'Library', vi: 'Thư viện sách' },
            desc: { en: 'Practical books on technology, thinking and people skills.', vi: 'Sách thực hành về công nghệ, tư duy và kỹ năng làm việc.' },
            keywords: 'sach books' },
          { href: '/bo-cong-cu', icon: Wrench,
            title: { en: 'Toolkit', vi: 'Bộ công cụ' },
            desc: { en: 'What to install for each path, with official download links and setup commands.', vi: 'Mỗi hướng học cần cài gì, link tải chính thức và lệnh cài.' },
            keywords: 'bo cong cu toolkit cai dat install tai download vscode docker intellij dbeaver compass postman' },
          { href: '/tu-dien-lenh', icon: Terminal,
            title: { en: 'Command dictionary', vi: 'Từ điển lệnh' },
            desc: { en: '700 everyday terminal commands — Linux, macOS, Windows, git, docker, cloud — with copyable examples.', vi: '700 lệnh terminal hằng ngày — Linux, macOS, Windows, git, docker, cloud — có ví dụ bấm là chép.' },
            keywords: 'tu dien lenh command dictionary cheat sheet linux bash git docker kubectl terminal' },
          { href: '/kham-pha', icon: Compass,
            title: { en: 'Explore with CuongMini', vi: 'Khám phá cùng CuongMini' },
            desc: { en: '10–15 minute videos on how computers, the Internet, AI, space and the oceans really work.', vi: 'Video 10–15 phút: máy tính, Internet, AI, vũ trụ, đại dương thật ra hoạt động thế nào.' },
            keywords: 'kham pha explore video kham pha cuongmini may tinh internet cap bien chip ai vu tru dai duong lich su cong nghe' },
        ],
      },
      {
        id: 'mine',
        tone: TONE.green,
        heading: { en: 'Your learning', vi: 'Việc học của bạn' },
        items: [
          { href: '/my-courses', icon: PlayCircle,
            title: { en: 'My courses', vi: 'Khoá học của tôi' },
            desc: { en: 'Pick up where you left off.', vi: 'Học tiếp từ chỗ bạn dừng.' } },
          { href: '/certificates/my', icon: Certificate,
            title: { en: 'Certificates', vi: 'Chứng nhận' },
            desc: { en: 'Certificates you earned by finishing courses.', vi: 'Chứng nhận bạn nhận được khi học xong khoá.' },
            gate: 'auth', keywords: 'chung chi' },
        ],
      },
    ],
    footer: {
      text: { en: 'New here? A roadmap shows what to learn first.', vi: 'Mới bắt đầu? Lộ trình chỉ bạn nên học gì trước.' },
      cta: { href: '/roadmap', label: { en: 'Choose a path', vi: 'Chọn lộ trình' } },
    },
  },
  {
    id: 'practice',
    columns: 2,
    sections: [
      {
        id: 'code',
        tone: TONE.blue,
        heading: { en: 'Write code', vi: 'Viết code' },
        items: [
          { href: '/code-lab', icon: Code,
            title: { en: 'Code Lab', vi: 'Code Lab' },
            desc: { en: 'Coding exercises lesson by lesson, many graded in the browser.', vi: 'Bài tập theo từng bài học, nhiều bài chấm ngay trong trình duyệt.' },
            keywords: 'bai tap exercises' },
          { href: '/exam/mo-phong', icon: Timer,
            title: { en: 'PEA + EOS', vi: 'PEA + EOS' },
            desc: { en: 'FE · PE practice by course.', vi: 'Thi thử FE · PE theo môn.' },
            keywords: 'pea eos phong thi mo phong mock exam fe pe luyen thi' },
          { href: '/algorithms', icon: Binary,
            title: { en: 'Algorithms', vi: 'Thuật toán' },
            desc: { en: 'Watch sorting and searching run step by step, then edit the code.', vi: 'Xem sắp xếp, tìm kiếm chạy từng bước rồi tự sửa code.' } },
          { href: '/simulation', icon: FlowArrow,
            title: { en: 'Simulation studio', vi: 'Xưởng mô phỏng' },
            desc: { en: 'Animated REST, caching, JWT, WebSocket, Git and Docker internals.', vi: 'Hoạt hình REST, bộ đệm, JWT, WebSocket, Git và Docker bên trong.' } },
          { href: '/maker-lab', icon: Circuitry,
            title: { en: 'IoT Odin', vi: 'IoT Odin' },
            desc: { en: 'A home-built AI robot: parts, wiring, firmware and a live dashboard.', vi: 'Robot AI tự làm: linh kiện, nối dây, firmware và bảng điều khiển trực tiếp.' },
            keywords: 'maker lab robot esp32' },
        ],
      },
      {
        id: 'career',
        tone: TONE.pink,
        heading: { en: 'Career', vi: 'Nghề nghiệp' },
        items: [
          { href: '/interview', icon: Briefcase, gate: 'interview',
            title: { en: 'Interview practice', vi: 'Luyện phỏng vấn' },
            desc: { en: 'Technical questions with model answers, rubrics and AI grading.', vi: 'Câu hỏi kỹ thuật có đáp án mẫu, rubric và AI chấm.' },
            keywords: 'phong van' },
          { href: '/cv', icon: FileText, gate: 'cv',
            title: { en: 'CV Builder', vi: 'Tạo CV' },
            desc: { en: 'An honest CV for IT jobs — it asks what you really did.', vi: 'CV trung thực cho ngành IT — hỏi ra điều bạn thực sự đã làm.' } },
          { href: '/language', icon: Translate,
            title: { en: 'My Language', vi: 'Ngoại ngữ' },
            desc: { en: 'English, Japanese and Chinese with flashcards, quizzes and an AI tutor.', vi: 'Tiếng Anh, Nhật, Trung với flashcard, quiz và gia sư AI.' },
            keywords: 'ngoai ngu tieng anh japanese ielts' },
        ],
      },
    ],
    footer: {
      text: { en: 'Pro adds AI grading and AI coaching to your practice.', vi: 'Pro mở thêm AI chấm và AI kèm khi luyện tập.' },
      cta: { href: '/pro', label: { en: 'See Pro', vi: 'Xem gói Pro' } },
    },
  },
  {
    id: 'tools',
    columns: 3,
    sections: [
      {
        id: 'ai',
        tone: TONE.violet,
        heading: { en: 'AI assistants', vi: 'Trợ lý AI' },
        items: [
          { href: '/chat', icon: Sparkle,
            title: { en: 'AI Chat', vi: 'AI Chat' },
            desc: { en: 'Talk to CuongMini, the site’s AI assistant.', vi: 'Trò chuyện với CuongMini, trợ lý AI của trang.' } },
          { href: '/voice-mini', icon: Waveform,
            title: { en: 'Voice CuongMini', vi: 'Voice CuongMini' },
            desc: { en: 'Paste text, pick a voice, listen right away.', vi: 'Dán văn bản, chọn giọng, nghe ngay.' },
            keywords: 'text to speech giong noi' },
          { href: '/ai-templates', icon: Cube,
            title: { en: 'AI Templates', vi: 'Mẫu AI' },
            desc: { en: 'Ready-made skills, agents and MCP configs for Claude Code.', vi: 'Skill, agent và cấu hình MCP dựng sẵn cho Claude Code.' } },
        ],
      },
      {
        id: 'dev',
        tone: TONE.sky,
        heading: { en: 'For developers', vi: 'Cho lập trình viên' },
        items: [
          { href: '/ai-code', icon: PuzzlePiece,
            title: { en: 'AI Code for VS Code', vi: 'AI Code cho VS Code' },
            desc: { en: 'An AI that reads and edits code in VS Code or Cursor.', vi: 'AI đọc và sửa code ngay trong VS Code, Cursor.' },
            keywords: 'cuongmini code extension' },
          { href: '/cli', icon: TerminalWindow,
            title: { en: 'CuongMini CLI', vi: 'CuongMini CLI' },
            desc: { en: 'The same AI in your terminal, on any OS.', vi: 'Cũng AI đó, chạy trong terminal mọi hệ điều hành.' } },
          { href: '/llm-key', icon: Key,
            title: { en: 'Key terminal', vi: 'Key terminal' },
            desc: { en: 'Get an API key for the CLI.', vi: 'Lấy key dùng cho CLI.' } },
          { href: '/kiem-tra-key', icon: Gauge,
            title: { en: 'Key usage check', vi: 'Kiểm tra hạn mức key' },
            desc: { en: 'Paste a key to see how much is left.', vi: 'Dán key để xem còn bao nhiêu.' },
            keywords: 'kiem tra key quota' },
        ],
      },
      {
        id: 'work',
        tone: TONE.teal,
        heading: { en: 'Productivity', vi: 'Làm việc' },
        items: [
          { href: '/work', icon: Kanban,
            title: { en: 'CT Work', vi: 'CT Work' },
            desc: { en: 'Projects, sprints, docs and tests for teams.', vi: 'Dự án, sprint, tài liệu và kiểm thử cho nhóm.' },
            keywords: 'jira project quan ly du an' },
          { href: '/notes', icon: NotePencil,
            title: { en: 'Notes', vi: 'Ghi chú' },
            desc: { en: 'Rich notes by subject, shareable with friends.', vi: 'Ghi chú theo môn, chia sẻ được với bạn bè.' },
            keywords: 'ghi chu' },
          { href: '/finance', icon: Wallet,
            title: { en: 'MoneyFlow', vi: 'MoneyFlow' },
            desc: { en: 'Track income, spending and debts.', vi: 'Theo dõi thu chi và khoản nợ.' },
            keywords: 'tai chinh finance' },
        ],
      },
      {
        id: 'fun',
        tone: TONE.pink,
        heading: { en: 'Downtime', vi: 'Giải trí' },
        items: [
          { href: '/music', icon: MusicNotes, gate: 'music',
            title: { en: 'Music', vi: 'Nhạc' },
            desc: { en: 'Playlists, and listening together.', vi: 'Danh sách nhạc và nghe cùng nhau.' } },
          { href: '/games', icon: GameController,
            title: { en: 'Games', vi: 'Trò chơi' },
            desc: { en: 'Browser games built from scratch.', vi: 'Trò chơi trình duyệt tự viết.' } },
          { href: '/toc-do-mang', icon: WifiHigh,
            title: { en: 'Speed test', vi: 'Tốc độ mạng' },
            desc: { en: 'Measure your connection.', vi: 'Đo tốc độ đường truyền.' },
            keywords: 'toc do mang speedtest' },
        ],
      },
      {
        id: 'store',
        tone: TONE.amber,
        heading: { en: 'Plans & store', vi: 'Gói & cửa hàng' },
        items: [
          { href: '/pro', icon: Crown,
            title: { en: 'CuongThai Pro', vi: 'CuongThai Pro' },
            desc: { en: 'Every Academy course, AI tutors and higher AI limits.', vi: 'Mở mọi khoá Academy, gia sư AI và hạn mức AI cao hơn.' },
            keywords: 'update pro nang cap' },
          { href: '/shop', icon: ShoppingBag, gate: 'shop',
            title: { en: 'Shop', vi: 'Cửa hàng' },
            desc: { en: 'AI tools and keys.', vi: 'Công cụ AI và key.' } },
          { href: '/download', icon: DownloadSimple,
            title: { en: 'Desktop app', vi: 'App máy tính' },
            desc: { en: 'CuongThai for macOS, Windows and Linux.', vi: 'CuongThai cho macOS, Windows và Linux.' },
            keywords: 'get app tai app' },
          // 17/11/2026: trang chủ của từng app (giới thiệu, hướng dẫn, nút App Store).
          { href: '/language/app', icon: DeviceMobile,
            title: { en: 'CT Language app', vi: 'App CT Language' },
            desc: { en: 'Japanese, Chinese and English on iPhone & iPad.', vi: 'Học Nhật, Trung, Anh trên iPhone & iPad.' },
            keywords: 'app store ios iphone ipad tai app ngoai ngu' },
          { href: '/ct-work', icon: Kanban,
            title: { en: 'CT Work app', vi: 'App CT Work' },
            desc: { en: 'Projects and student teams on iPhone, iPad and desktop.', vi: 'Dự án, đồ án nhóm trên iPhone, iPad và máy tính.' },
            keywords: 'app store ios iphone ipad tai app jira' },
          { href: '/ct-courses', icon: DeviceMobile,
            title: { en: 'CT Courses app', vi: 'App CT Courses' },
            desc: { en: 'Courses, Code Lab, exams and mock interviews on iPhone & iPad.', vi: 'Khoá học, Code Lab, phòng thi, phỏng vấn thử trên iPhone & iPad.' },
            keywords: 'app store ios iphone ipad tai app hoc lap trinh khoa hoc code lab' },
        ],
      },
    ],
    footer: {
      text: { en: 'CuongThai also comes as a desktop app.', vi: 'CuongThai cũng có app máy tính.' },
      cta: { href: '/download', label: { en: 'Get the app', vi: 'Tải app' } },
    },
  },
  {
    id: 'community',
    columns: 2,
    sections: [
      {
        id: 'read',
        tone: TONE.orange,
        heading: { en: 'Read & follow', vi: 'Đọc & theo dõi' },
        items: [
          { href: '/feed', icon: Newspaper,
            title: { en: 'Feed', vi: 'Bảng tin' },
            desc: { en: 'Posts, videos and music from the community.', vi: 'Bài viết, video và nhạc của cộng đồng.' } },
          { href: '/tech-trends', icon: BookOpenText,
            title: { en: 'Blog', vi: 'Blog' },
            desc: { en: 'Real production incidents, deep dives and exam tips.', vi: 'Sự cố production thật, bài chuyên sâu và mẹo ôn thi.' },
            keywords: 'tech trends bai viet' },
          { href: '/forum', icon: Megaphone,
            title: { en: 'Forum', vi: 'Diễn đàn' },
            desc: { en: 'Announcements from the site.', vi: 'Thông báo từ trang.' },
            keywords: 'dien dan' },
        ],
      },
      {
        id: 'people',
        tone: TONE.blue,
        heading: { en: 'People', vi: 'Mọi người' },
        items: [
          { href: '/friends', icon: UsersThree,
            title: { en: 'Friends', vi: 'Bạn bè' },
            desc: { en: 'Find people and manage friend requests.', vi: 'Tìm người và quản lý lời mời kết bạn.' },
            keywords: 'ban be tim nguoi search people' },
          { href: '/messages', icon: ChatsCircle, gate: 'auth',
            title: { en: 'Messenger', vi: 'Tin nhắn' },
            desc: { en: 'Direct messages and support chat.', vi: 'Nhắn tin riêng và hỗ trợ.' },
            keywords: 'tin nhan chat' },
          { href: '/gop-y', icon: ChatTeardropText,
            title: { en: 'Feedback & bugs', vi: 'Góp ý & báo lỗi' },
            desc: { en: 'Report a bug, suggest a feature, tell us what to improve.', vi: 'Báo lỗi, đề xuất tính năng, góp ý cho web tốt hơn.' },
            keywords: 'gop y bao loi feedback bug de xuat danh gia' },
        ],
      },
      {
        id: 'build',
        tone: TONE.green,
        heading: { en: 'Built here', vi: 'Dự án & tài nguyên' },
        items: [
          { href: '/projects', icon: FolderOpen,
            title: { en: 'Projects', vi: 'Dự án' },
            desc: { en: 'Case studies of things built on this site.', vi: 'Các dự án đã làm, kể lại chi tiết.' } },
          { href: '/repos', icon: GithubLogo,
            title: { en: 'GitHub repos', vi: 'Kho GitHub' },
            desc: { en: 'Curated repositories with reviews and lessons.', vi: 'Kho mã chọn lọc kèm nhận xét và bài học.' } },
          { href: '/exp-hub', icon: FileCode,
            title: { en: 'Exp Hub', vi: 'Exp Hub' },
            desc: { en: 'Engineering notes and experience write-ups.', vi: 'Ghi chép kỹ thuật và kinh nghiệm.' } },
          { href: '/hub', icon: BookmarkSimple,
            title: { en: 'Hub', vi: 'Hub' },
            desc: { en: 'Your bookmarks for links, articles and tools.', vi: 'Nơi lưu liên kết, bài viết và công cụ.' },
            keywords: 'bookmark' },
        ],
      },
    ],
    footer: {
      text: { en: 'Looking for someone? Search by name.', vi: 'Đang tìm ai đó? Tìm theo tên.' },
      cta: { href: '/friends', label: { en: 'Find people', vi: 'Tìm người' } },
    },
  },
];

/** Avatar-menu destinations (also searchable in ⌘K). Order = menu order. */
export const ACCOUNT_LINKS: NavItem[] = [
  { href: '/dashboard', icon: SquaresFour, gate: 'auth',
    title: { en: 'Dashboard', vi: 'Bảng điều khiển' }, desc: { en: 'Your overview.', vi: 'Tổng quan của bạn.' } },
  { href: '/profile', icon: UserCircle, gate: 'auth',
    title: { en: 'Profile', vi: 'Trang cá nhân' }, desc: { en: 'Your public profile.', vi: 'Trang cá nhân công khai.' } },
  { href: '/bang-hoc', icon: CalendarCheck, gate: 'admin',
    title: { en: 'Study board', vi: 'Bảng học' }, desc: { en: 'What to study today.', vi: 'Hôm nay học gì.' } },
  { href: '/my-courses', icon: PlayCircle, gate: 'auth',
    title: { en: 'My courses', vi: 'Khoá học của tôi' }, desc: { en: 'Courses you are taking.', vi: 'Khoá bạn đang học.' } },
  { href: '/certificates/my', icon: Certificate, gate: 'auth',
    title: { en: 'Certificates', vi: 'Chứng nhận' }, desc: { en: 'Certificates you earned.', vi: 'Chứng nhận bạn đã nhận.' } },
  { href: '/my-orders', icon: Receipt, gate: 'cart',
    title: { en: 'Orders', vi: 'Lịch sử mua hàng' }, desc: { en: 'Your purchases.', vi: 'Các đơn bạn đã mua.' } },
  { href: '/wallet', icon: Wallet, gate: 'cart',
    title: { en: 'Points wallet', vi: 'Ví điểm' }, desc: { en: 'Points balance and history.', vi: 'Số dư điểm và lịch sử.' },
    keywords: 'vi diem' },
  { href: '/my-codes', icon: Ticket, gate: 'auth',
    title: { en: 'My codes', vi: 'Mã của tôi' }, desc: { en: 'Codes and keys you own.', vi: 'Mã và key bạn sở hữu.' } },
  { href: '/settings', icon: GearSix, gate: 'auth',
    title: { en: 'Settings', vi: 'Cài đặt' }, desc: { en: 'Account, appearance and notifications.', vi: 'Tài khoản, giao diện và thông báo.' },
    keywords: 'cai dat' },
  { href: '/gop-y', icon: ChatTeardropText,
    title: { en: 'Send feedback', vi: 'Góp ý & báo lỗi' }, desc: { en: 'Report a bug or suggest an improvement.', vi: 'Báo lỗi hoặc góp ý cho web.' },
    keywords: 'gop y bao loi feedback' },
  { href: '/admin', icon: Shield, gate: 'admin',
    title: { en: 'Admin dashboard', vi: 'Trang quản trị' }, desc: { en: 'Site administration.', vi: 'Quản trị trang.' } },
];

export interface Viewer {
  isAuthenticated: boolean;
  isAdmin: boolean;
  hasMusicAccess: boolean;
}

export function isVisible(item: NavItem, v: Viewer): boolean {
  switch (item.gate) {
    case undefined: return true;
    case 'auth': return v.isAuthenticated;
    case 'admin': return v.isAdmin;
    case 'music': return v.hasMusicAccess;
    case 'shop': return SHOP_ENABLED;
    case 'cart': return CART_ENABLED && v.isAuthenticated;
    case 'interview': return INTERVIEW_ENABLED;
    case 'cv': return CV_BUILDER_ENABLED;
  }
}

/** Menu with gated items removed and empty sections dropped. */
export function visibleMenu(menu: NavMenu, v: Viewer): NavMenu {
  return {
    ...menu,
    sections: menu.sections
      .map((s) => ({ ...s, items: s.items.filter((it) => isVisible(it, v)) }))
      .filter((s) => s.items.length > 0),
  };
}

export function menuById(id: MenuId): NavMenu {
  return NAV_TREE.find((m) => m.id === id)!;
}

/** Accent-insensitive fold so "hoc ky" matches "Học kỳ". */
export function foldText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/** True when `pathname` is inside `href` (exact for "/"). */
export function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  const base = href.split('#')[0];
  if (base === '/') return pathname === '/';
  return pathname === base || pathname.startsWith(`${base}/`);
}
