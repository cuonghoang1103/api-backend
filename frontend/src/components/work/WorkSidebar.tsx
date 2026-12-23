'use client';

/**
 * Sidebar CT Work: đổi không gian, "My work" luôn ở trên cùng, danh sách dự án,
 * điều hướng trong dự án chia nhóm (Planning · Work · Insights). Đọc slug/key
 * từ đường dẫn — sidebar sống ở layout nên không nhận params.
 *
 * Bản 2 (04/10/2026):
 * · Thu gọn thành thanh icon 60px (nút ở chân sidebar, nhớ lựa chọn) — class
 *   `w-rail` trên <nav>; work.css giấu mọi chữ trong hàng `.w-nav-row`, chỉ để
 *   lại icon + những gì gắn `w-keep`. Mục mới thêm sau tự thu gọn theo, không
 *   cần viết nhánh riêng.
 * · Chuông + người dùng chuyển lên thanh trên (shell/HeaderTools) ở ≥md; trong
 *   ngăn kéo điện thoại (có `onNavigate`) vẫn hiện ở đây.
 * · Điều hướng dự án là DỮ LIỆU (PROJECT_NAV, WORKSPACE_NAV): thêm Stages /
 *   Approvals / Teams sau này = thêm một dòng vào mảng, không sửa JSX.
 */

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, CalendarRange, CircleHelp, KeyRound, FlaskConical, Rocket, BarChart3, ChevronDown, Columns3, Inbox, LayoutDashboard,
  List, ListOrdered, Plus, Search, Settings, Users, LayoutGrid, Check, Sparkles, PanelLeftClose, PanelLeftOpen, Milestone, BadgeCheck, Network, FileText,
  BriefcaseBusiness, Gauge, ListTree, Shapes, BookOpenCheck,
  Handshake, PackageCheck, Activity,
  CalendarClock, GitPullRequestArrow, ShieldAlert,
  Wallet, Receipt, FileBarChart,
  Headset, Library, ExternalLink, Bot,
  FileSpreadsheet, MessagesSquare, UsersRound, ClipboardCheck, Package, Plug } from 'lucide-react';
import { cn } from '@/lib/utils';
import { workApi, type ProjectSummary, type StudioModule } from '@/lib/work-api';
import { resApi, resKeys } from '@/lib/work-resources-api';
import { useAuthStore } from '@/store/authStore';
import { wk } from './hooks';
import { Popover, ProjectMark, UserAvatar, useToggle } from './ui';
import { WorkspaceMark } from './settings/shared';
import { openHelp } from './help/store';
import { lastAiPid, openAiPanel, useAiPanel } from './ai/store';
import WorkInbox from './shell/WorkInbox';
import { WorkLanguageChip } from './i18n/LanguageSwitch';
import { useSidebarRail } from './shell/mobileNav';
import RailTooltip from './shell/RailTooltip';
import { CtWorkMark } from './brand/CtWorkMark';
import { ChatNavBadge } from './chat/ChatNotifier';
import { chatApi, chatKeys } from '@/lib/work-chat-api';
// CTW đợt 5: hub giảng viên + lớp học (link chỉ hiện với người có vai TEACHER / có lớp).
import { GraduationCap, Newspaper, School } from 'lucide-react';
import { Crosshair, Spade, MessageSquareHeart } from 'lucide-react'; // CTW đợt 7a
import { ClipboardList, Inbox as InboxIcon, FileInput, BookOpen as BookOpenKb } from 'lucide-react'; // CTW đợt 7b
import { PlugZap } from 'lucide-react'; // CTW đợt 8a
import { CalendarHeart } from 'lucide-react'; // 24/11/2026: Học tập & Lịch cá nhân
import { Download } from 'lucide-react';
import { Code2 } from 'lucide-react'; // CTW Code (18/10/2026)
import { codeApi, codeKeys } from './code/codeApi';
import { laAppCtWork, trongAppDesktop } from '@/lib/appDesktop';
import { teachingApi, teachingKeys } from './teaching/teachingApi';
import { wt } from './i18n';
// Đợt 8D (19/10/2026): thanh bên gọn — bộ cốt lõi theo loại dự án + "Thêm…" + ghim/bỏ ghim theo người dùng.
import { MoreHorizontal, Pin, PinOff, RotateCcw } from 'lucide-react';
import { coreFor, isCustomized, matchesQuery, primaryOrder, togglePin } from './shell/sidebarNav';
import { useNavPins } from './shell/navPins';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

const NOT_SLUG = new Set(['invite', 'share', 'developer', 'search', 'teaching', 'classes', 'security', 'connections', 'github-app', 'hoc-tap']); // CTW đợt 5: + teaching, classes · đợt 7c: + security (2FA) · đợt 8a: + connections · 27/10/2026: + github-app (chọn repo sau khi cài app)
const WS_PAGES = new Set(['settings', 'teams', 'portfolio', 'workload', 'agents', 'okrs', 'ai-usage', 'setup', 'feed']); // 'feed': Bảng tin nhóm (21/10/2026) // 'ai-usage': CTW đợt 8B · 'setup': Create with CuongMini

export function useWorkPath() {
  const pathname = usePathname() ?? '';
  const parts = pathname.split('/').filter(Boolean); // ['work', slug, key, view, ...]
  // Các trang tĩnh dưới /work không phải slug không gian.
  const slug = parts[1] && !NOT_SLUG.has(parts[1]) ? decodeURIComponent(parts[1]) : undefined;
  // Trang cấp không gian (/settings, /teams) không phải mã dự án — mã dự án luôn VIẾT HOA trên URL.
  const key = parts[2] && !WS_PAGES.has(parts[2]) ? decodeURIComponent(parts[2]).toUpperCase() : undefined;
  const view = parts[3];
  return { pathname, slug, key, view };
}

const ROW = 'w-nav-row relative flex h-8 items-center gap-2.5 rounded-[6px] px-2 text-[13.5px] transition-colors';
const ROW_IDLE = 'text-[var(--w-text-2)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]';
const ROW_ON = 'bg-[var(--w-active)] font-medium text-[var(--w-text)]';

function NavItem({ href, icon: Icon, label, active, indent, badge }: { href: string; icon: LucideIcon; label: string; active: boolean; indent?: boolean; badge?: React.ReactNode }) {
  return (
    <Link href={href} title={label} aria-label={label} aria-current={active ? 'page' : undefined} className={cn(ROW, indent && 'pl-3', active ? ROW_ON : ROW_IDLE)}>
      {active && <span aria-hidden="true" className="w-keep absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-[var(--w-accent)]" />}
      <Icon size={15} className={cn('shrink-0', active ? 'text-[var(--w-accent-text)]' : 'opacity-80')} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge}
    </Link>
  );
}

function GroupLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="w-rail-hide mb-1 mt-4 flex h-6 items-center justify-between px-2 first:mt-1">
      <span className="w-eyebrow">{children}</span>
      {action}
    </div>
  );
}

// ─── Điều hướng dạng dữ liệu ─────────────────────────────────────

interface NavDef {
  /** Đoạn đường dẫn sau /work/<slug>/<KEY>/ */
  path: string;
  label: string;
  icon: LucideIcon;
  /** Đang ở trang này? (view = đoạn thứ 4 của đường dẫn) */
  match: (view: string | undefined) => boolean;
  /** Lớp studio: chỉ hiện khi dự án BẬT mô-đun này (dự án cũ/School không thấy). */
  module?: StudioModule;
  /** Đợt S4: chỉ hiện với các vai này trong dự án (Finance: ADMIN thấy tiền, MEMBER ghi giờ). Server vẫn kiểm. */
  roles?: string[];
  /** CTW đợt 4b: chỉ hiện ở dự án tạo từ các mẫu này (Wiegers ⇒ SWR302 + Capstone). Trang vẫn mở được bằng đường dẫn. */
  templates?: string[];
  /** CTW Code (18/10/2026): chỉ hiện khi dự án đã nối GitHub/GitLab. Trang vẫn mở được bằng đường dẫn. */
  git?: boolean;
}

/**
 * Điều hướng trong một dự án, chia nhóm. Chỗ dành sẵn cho mục sau này:
 *   Work     → Stages (quy trình theo giai đoạn), Approvals (duyệt)
 * Thêm = một phần tử { path, label, icon, match } vào đúng nhóm.
 */
const PROJECT_NAV: { group: string; items: NavDef[] }[] = [
  {
    group: 'Planning',
    items: [
      { path: 'board', get label() { return wt('nav.n_Board'); }, icon: Columns3, match: (v) => v === 'board' || v === undefined },
      { path: 'backlog', get label() { return wt('nav.n_Backlog'); }, icon: ListOrdered, match: (v) => v === 'backlog' },
      { path: 'timeline', get label() { return wt('nav.n_Timeline'); }, icon: CalendarRange, match: (v) => v === 'timeline' },
      { path: 'releases', get label() { return wt('nav.n_Releases'); }, icon: Rocket, match: (v) => v === 'releases' },
      // CTW đợt 7a: OKR dự án, planning poker, retro — đội dự án + giảng viên (khách không thấy; server cũng chặn).
      { path: 'okrs', get label() { return wt('agile.navOkrs'); }, icon: Crosshair, match: (v) => v === 'okrs', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      { path: 'poker', get label() { return wt('agile.navPoker'); }, icon: Spade, match: (v) => v === 'poker', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      { path: 'retros', get label() { return wt('agile.navRetros'); }, icon: MessageSquareHeart, match: (v) => v === 'retros', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
    ],
  },
  {
    group: 'Work',
    items: [
      { path: 'list', get label() { return wt('nav.n_Issues'); }, icon: List, match: (v) => v === 'list' || v === 'issue' },
      // CTW K-3: kênh chat dự án (badge số chưa đọc). Khách (CLIENT) chỉ thấy kênh khách — mục riêng trong cổng khách.
      { path: 'chat', get label() { return wt('nav.n_Chat'); }, icon: MessagesSquare, match: (v) => v === 'chat', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // 21/10/2026: Bảng tin của dự án — đội dự án + giảng viên (vai CLIENT không bao giờ thấy; máy chủ cũng chặn).
      { path: 'feed', get label() { return wt('feed.nav'); }, icon: Newspaper, match: (v) => v === 'feed', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW Code (18/10/2026): hoạt động Git như GitHub (push/nhánh/PR/mã nguồn) — chỉ khi đã nối repo; khách không thấy.
      { path: 'code', get label() { return wt('code.navCode'); }, icon: Code2, match: (v) => v === 'code', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'], git: true },
      { path: 'tests', get label() { return wt('nav.n_Tests'); }, icon: FlaskConical, match: (v) => v === 'tests' },
      { path: 'docs', get label() { return wt('nav.n_Docs'); }, icon: FileText, match: (v) => v === 'docs', module: 'docs' },
      // Resources (06/10/2026): thư viện link của dự án — bật mặc định cho mọi loại dự án mới.
      { path: 'resources', get label() { return wt('nav.n_Resources'); }, icon: Library, match: (v) => v === 'resources', module: 'resources' },
      // Đợt S6: Spec quality (Spec Fidelity) — đội dự án + giảng viên; khách không thấy.
      { path: 'spec', get label() { return wt('nav.n_Specquality'); }, icon: Gauge, match: (v) => v === 'spec', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW đợt 6: phiên review/inspection (tài liệu + mã) + baseline yêu cầu — đội dự án + giảng viên.
      { path: 'reviews', get label() { return wt('q6.navReviews'); }, icon: ClipboardCheck, match: (v) => v === 'reviews', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW đợt 7c (C25): sổ tài sản & giấy phép (phần mềm, font/ảnh, tài khoản dịch vụ, thiết bị) — đội dự án + giảng viên.
      { path: 'assets', get label() { return wt('c7c.navAssets'); }, icon: Package, match: (v) => v === 'assets', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW đợt 7b: biểu mẫu → thẻ · kênh ngoài (email/Discord/Zalo) → đề xuất chờ duyệt · nhập Trello/Asana/Jira/CSV (ADMIN).
      { path: 'forms', get label() { return wt('c7b.navForms'); }, icon: ClipboardList, match: (v) => v === 'forms', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      { path: 'intake', get label() { return wt('c7b.navIntake'); }, icon: InboxIcon, match: (v) => v === 'intake', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      { path: 'import', get label() { return wt('c7b.navImport'); }, icon: FileInput, match: (v) => v === 'import', roles: ['ADMIN'] },
      // CTW đợt 8b: Notion (nhập/xuất Docs, database ⇒ thẻ) + Slack (kênh, /ctwork, unfurl) — đội dự án.
      { path: 'connect', get label() { return wt('c8b.navConnect'); }, icon: Plug, match: (v) => v === 'connect', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW đợt 4: SRS có cấu trúc (use case/actor/BR/màn/phân quyền) + RTM — đội dự án + giảng viên.
      { path: 'requirements', get label() { return wt('nav.n_Requirements'); }, icon: ListTree, match: (v) => v === 'requirements', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW Diagram: Diagram Studio (Mermaid/Excalidraw, AI vẽ từ dữ liệu dự án) — đội dự án + giảng viên.
      { path: 'diagrams', get label() { return wt('nav.n_Diagrams'); }, icon: Shapes, match: (v) => v === 'diagrams', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW đợt 4b: hồ sơ SWR302 theo Wiegers (feature FE-n, loại yêu cầu, ưu tiên, glossary, DD, sáu liên kết) — chỉ dự án mẫu SWR302.
      { path: 'wiegers', get label() { return wt('swr.navWiegers'); }, icon: BookOpenCheck, match: (v) => v === 'wiegers', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'], templates: ['SWR302', 'CAPSTONE'] },
    ],
  },
  // UX-A (09/10/2026): Insights đứng TRƯỚC nhóm studio. Dự án CLIENT bật đủ mô-đun có
  // hơn 20 mục; ở màn cao 900px Reports từng nằm dưới nếp gấp.
  {
    group: 'Insights',
    items: [
      // UX-C: tổng quan nhóm cho trưởng nhóm (ai làm gì, tải, trễ/kẹt, review, họp, hồ sơ FPT, Q&A) — đội dự án + giảng viên.
      { path: 'team', get label() { return wt('uxc.navTeam'); }, icon: UsersRound, match: (v) => v === 'team', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      // CTW cổng nộp bài: gom deliverable theo người + tải tất cả + bằng chứng đúng giờ — đội dự án + giảng viên.
      { path: 'submit', get label() { return wt('nav.n_Submit'); }, icon: PackageCheck, match: (v) => v === 'submit', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
      { path: 'reports', get label() { return wt('nav.n_Reports'); }, icon: BarChart3, match: (v) => v === 'reports' },
      { path: 'dashboards', get label() { return wt('nav.n_Dashboards'); }, icon: LayoutDashboard, match: (v) => v === 'dashboards' },
      // CTW đợt 3B: tệp Excel nộp trường (WBS, Project Tracking, Weekly Report, AI Usage) — đội dự án + giảng viên.
      { path: 'school', get label() { return wt('nav.n_FPTreports'); }, icon: FileSpreadsheet, match: (v) => v === 'school', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
    ],
  },
  // Lớp studio (S1–S5): mỗi mục chỉ hiện khi mô-đun của nó bật. Nhóm gập được.
  {
    group: 'Studio',
    items: [
      { path: 'stages', get label() { return wt('nav.n_Stages'); }, icon: Milestone, match: (v) => v === 'stages', module: 'stages' },
      { path: 'approvals', get label() { return wt('nav.n_Approvals'); }, icon: BadgeCheck, match: (v) => v === 'approvals', module: 'approvals' },
      { path: 'portal', get label() { return wt('nav.n_Clientportal'); }, icon: Handshake, match: (v) => v === 'portal', module: 'clientPortal' },
      // Đợt S3b: họp · yêu cầu thay đổi · sổ RAID.
      { path: 'meetings', get label() { return wt('nav.n_Meetings'); }, icon: CalendarClock, match: (v) => v === 'meetings', module: 'meetings' },
      { path: 'changes', get label() { return wt('nav.n_Changes'); }, icon: GitPullRequestArrow, match: (v) => v === 'changes', module: 'changeRequests' },
      { path: 'raid', get label() { return wt('nav.n_RAID'); }, icon: ShieldAlert, match: (v) => v === 'raid', module: 'raid' },
      // Đợt S4: tài chính (đơn giá/chi phí chỉ ADMIN; MEMBER chỉ timesheet của mình — server quyết).
      { path: 'finance', get label() { return wt('nav.n_Finance'); }, icon: Wallet, match: (v) => v === 'finance', module: 'finance', roles: ['ADMIN', 'MEMBER'] },
      // Đợt S5a: service desk & SLA.
      { path: 'desk', get label() { return wt('nav.n_Servicedesk'); }, icon: Headset, match: (v) => v === 'desk', module: 'serviceDesk' },
      // CTW đợt 7b: knowledge base cho desk / cổng khách (bài = trang Docs).
      { path: 'kb', get label() { return wt('c7b.navKb'); }, icon: BookOpenKb, match: (v) => v === 'kb', roles: ['ADMIN', 'MEMBER', 'TEACHER', 'VIEWER'] },
    ],
  },
];

// ─── Nhóm gập được (UX-A) ────────────────────────────────────────
// Nhớ theo tên nhóm (dùng chung mọi dự án) trong localStorage, bọc try/catch.
const GROUPS_KEY = 'ctwork.sidebar.groups';
function readGroups(): Record<string, boolean> {
  try { return JSON.parse(window.localStorage.getItem(GROUPS_KEY) ?? '{}') as Record<string, boolean>; } catch { return {}; }
}
function useCollapsedGroups() {
  const [map, setMap] = useState<Record<string, boolean>>({});
  useEffect(() => { setMap(readGroups()); }, []);
  const toggle = useCallback((g: string, now: boolean) => {
    setMap((m) => {
      const next = { ...m, [g]: !now };
      try { window.localStorage.setItem(GROUPS_KEY, JSON.stringify(next)); } catch { /* cửa sổ riêng tư */ }
      return next;
    });
  }, []);
  // `pref` = lựa chọn người dùng đã bấm (undefined = chưa bấm lần nào ⇒ trang tự chọn mặc định).
  return { collapsed: (g: string) => !!map[g], pref: (g: string): boolean | undefined => map[g], toggle };
}

/** Tên hiển thị của nhóm — khoá lưu trạng thái gập vẫn là tên tiếng Anh. */
const groupLabel = (g: string) => (g === 'Planning' ? wt('nav.g_Planning') : g === 'Work' ? wt('nav.g_Work') : g === 'Insights' ? wt('nav.g_Insights') : g === 'Studio' ? wt('nav.g_Studio') : g === 'Workspace' ? wt('nav.g_Workspace') : g);

function GroupToggle({ label, open, onToggle, count }: { label: string; open: boolean; onToggle: () => void; count: number }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="w-rail-hide group flex h-6 w-full items-center gap-1 rounded-[5px] px-2 pt-2 text-left hover:text-[var(--w-text)]"
      title={open ? wt('nav.collapseL', { l: label }) : wt('nav.expandL', { l: label, n: count })}
    >
      <span className="w-eyebrow flex-1 group-hover:text-[var(--w-text-2)]">{label}</span>
      {!open && <span className="text-[11px] tabular-nums text-[var(--w-text-3)]">{count}</span>}
      <ChevronDown size={12} aria-hidden="true" className={cn('shrink-0 text-[var(--w-text-3)] opacity-0 transition-[transform,opacity] group-hover:opacity-100 group-focus-visible:opacity-100', !open && '-rotate-90 opacity-100')} />
    </button>
  );
}

/**
 * Mục cấp không gian. `module` = chỉ hiện khi ÍT NHẤT một dự án của không gian
 * bật mô-đun đó, và người xem không phải khách (Teams — lớp studio S1).
 */
/**
 * Cổng khách (S2b): khách bị cách ly KHÔNG thấy điều hướng nội bộ — chỉ các thẻ
 * của cổng (đường dẫn /portal?tab=…). Dữ liệu, như PROJECT_NAV.
 */
const PORTAL_NAV: { tab: string; label: string; icon: LucideIcon; module?: StudioModule }[] = [
  { tab: 'overview', get label() { return wt('nav.n_Overview'); }, icon: LayoutDashboard },
  { tab: 'requests', get label() { return wt('nav.n_Requests'); }, icon: Inbox },
  { tab: 'approvals', get label() { return wt('nav.n_Approvals'); }, icon: BadgeCheck },
  { tab: 'documents', get label() { return wt('nav.n_Documents'); }, icon: FileText },
  { tab: 'deliverables', get label() { return wt('nav.n_Deliverables'); }, icon: PackageCheck },
  { tab: 'meetings', get label() { return wt('nav.n_Meetings'); }, icon: CalendarClock, module: 'meetings' },
  // Đợt S4: mốc thanh toán đã chia sẻ + lịch sử báo cáo tuần.
  { tab: 'payments', get label() { return wt('nav.n_Payments'); }, icon: Receipt, module: 'finance' },
  { tab: 'reports', get label() { return wt('nav.n_Reports'); }, icon: FileBarChart, module: 'reports' },
  // Resources (06/10/2026): link dự án đã chia sẻ với khách.
  { tab: 'resources', get label() { return wt('nav.n_Resources'); }, icon: Library, module: 'resources' },
  { tab: 'activity', get label() { return wt('nav.n_Activity'); }, icon: Activity },
];

const WORKSPACE_NAV: { path: string; label: string; icon: LucideIcon; module?: StudioModule; staffOnly?: boolean }[] = [
  { path: '', get label() { return wt('nav.n_Projects'); }, icon: LayoutGrid },
  // 21/10/2026: Bảng tin nhóm — mọi thành viên trừ khách cổng (portalOnly đã lọc ở dưới); máy chủ quyết phạm vi.
  { path: '/feed', get label() { return wt('feed.nav'); }, icon: Newspaper },
  { path: '/teams', get label() { return wt('nav.n_Teams'); }, icon: Network, module: 'teams' },
  // Đợt S3a — chỉ người trong đội (không phải khách GUEST); phạm vi dữ liệu do server quyết.
  { path: '/portfolio', get label() { return wt('nav.n_Portfolio'); }, icon: BriefcaseBusiness, staffOnly: true },
  { path: '/workload', get label() { return wt('nav.n_Workload'); }, icon: Gauge, staffOnly: true },
  // CTW đợt 7a: OKR cấp không gian (+ objective các dự án người xem thấy).
  { path: '/okrs', get label() { return wt('agile.navOkrs'); }, icon: Crosshair, staffOnly: true },
  // CTW-28 (A14): AI agent thành viên — tạo, token, webhook, hộp thư.
  { path: '/agents', get label() { return wt('nav.n_AIagents'); }, icon: Bot, staffOnly: true },
  // CTW đợt 8B (19/10/2026): AI trong không gian — ai dùng AI nối CT Work, chi phí theo nguồn, thay đổi AI đã làm.
  { path: '/ai-usage', get label() { return wt('aiu.nav'); }, icon: Sparkles, staffOnly: true },
  { path: '/settings', get label() { return wt('nav.n_Memberssettings'); }, icon: Users },
];

/**
 * Resources (06/10/2026): link ghim lên sidebar của dự án đang mở — một cú bấm mở tab mới (đếm lượt mở ở nền).
 * Không có link ghim / mô-đun tắt ⇒ không vẽ gì.
 */
function SidebarPinnedLinks({ pid }: { pid: number }) {
  const q = useQuery({ queryKey: resKeys.sidebar(pid), queryFn: () => resApi.sidebar(pid), staleTime: 60_000 });
  const items = q.data?.enabled ? q.data.items : [];
  if (!items.length) return null;
  return (
    <div data-testid="sidebar-pinned-links">
      <div className="w-eyebrow w-rail-hide px-2 pb-0.5 pt-2">{wt('nav.pinnedLinks')}</div>
      {items.map((r) => (
        <a
          key={r.id}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`${r.title} — ${r.url}`}
          aria-label={wt('nav.opensNewTab', { t: r.title })}
          onClick={() => { void resApi.open(pid, r.id).catch(() => undefined); }}
          className={cn(ROW, 'pl-3', ROW_IDLE, 'group')}
        >
          {r.faviconUrl
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={r.faviconUrl} alt="" width={15} height={15} loading="lazy" referrerPolicy="no-referrer" className="h-[15px] w-[15px] shrink-0 rounded-[3px]" />
            : <ExternalLink size={15} className="shrink-0 opacity-80" />}
          <span className="min-w-0 flex-1 truncate">{r.title}</span>
          <ExternalLink size={11} className="w-rail-hide shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
        </a>
      ))}
    </div>
  );
}

/** CTW K-3: khách cổng thấy mục "Chat" CHỈ khi đội đã mở kênh khách (máy chủ trả danh sách đã lọc). */
function PortalChatLink({ pid, href, active }: { pid: number; href: string; active: boolean }) {
  const q = useQuery({ queryKey: chatKeys.channels(pid), queryFn: () => chatApi.channels(pid), staleTime: 60_000, retry: false });
  if (!q.data?.channels.length) return null;
  return <NavItem href={href} icon={MessagesSquare} label={wt('nav.n_Chat')} active={active} indent badge={<ChatNavBadge pid={pid} />} />;
}

// ─── Đợt 8D: điều hướng dự án GỌN ──────────────────────────────────
// Nhóm chính = bộ cốt lõi theo loại dự án (shell/sidebarNav.ts) + mục người dùng ghim + mục đang mở.
// Mọi mục khác vào "Thêm…" (gập mặc định, chia nhóm, có ô tìm). Mô-đun tắt / không đủ quyền ⇒ ẩn hẳn như cũ.

type NavRow = NavDef & { group: string };

const MORE_KEY = 'ctwork.sidebar.moreOpen';
function useMoreOpen() {
  const [on, setOn] = useState(false);
  useEffect(() => { try { setOn(window.localStorage.getItem(MORE_KEY) === '1'); } catch { /* riêng tư */ } }, []);
  const set = useCallback((v: boolean) => {
    setOn(v);
    try { window.localStorage.setItem(MORE_KEY, v ? '1' : '0'); } catch { /* riêng tư */ }
  }, []);
  return [on, set] as const;
}

/** Hàng điều hướng + nút ghim/bỏ ghim hiện khi rê chuột / Tab tới (nút nằm NGOÀI thẻ <a> — không lồng phần tử bấm được). */
function PinnableItem({ n, base, view, pinned, onPin, badge }: { n: NavRow; base: string; view?: string; pinned: boolean; onPin: (on: boolean) => void; badge?: React.ReactNode }) {
  const label = pinned ? wt('g8d.unpinX', { l: n.label }) : wt('g8d.pinX', { l: n.label });
  return (
    <div className="group/row relative">
      <NavItem href={`${base}/${n.path}`} icon={n.icon} label={n.label} active={n.match(view)} indent badge={badge} />
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPin(!pinned); }}
        title={pinned ? wt('g8d.unpinTip') : wt('g8d.pinTip')}
        aria-label={label}
        data-testid={`nav-pin-${n.path}`}
        className="w-rail-hide absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-[5px] bg-[var(--w-bg)] text-[var(--w-text-3)] opacity-0 transition-opacity hover:bg-[var(--w-hover)] hover:text-[var(--w-text)] focus-visible:opacity-100 group-hover/row:opacity-100 max-md:opacity-60"
      >
        {pinned ? <PinOff size={12} /> : <Pin size={12} />}
      </button>
    </div>
  );
}

/** Ô "Thêm…": tìm + nhóm. Dùng chung cho dạng mở rộng ngay trong thanh bên và dạng bong bóng của thanh icon. */
function MorePanel({ items, base, view, onPin, autoFocus, onReset, pid }: {
  items: NavRow[]; base: string; view?: string; onPin: (path: string, on: boolean) => void; autoFocus?: boolean; onReset?: () => void; pid: number;
}) {
  const [q, setQ] = useState('');
  const shown = items.filter((n) => matchesQuery(q, n.label, n.path, n.group));
  const groupsIn = PROJECT_NAV.map((g) => ({ g: g.group, rows: shown.filter((n) => n.group === g.group) })).filter((x) => x.rows.length);
  return (
    <div data-testid="sidebar-more-panel">
      {items.length > 5 && (
        <div className="relative px-1 pb-1 pt-1">
          <Search size={12} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--w-text-3)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape' && q) { e.stopPropagation(); setQ(''); } }}
            placeholder={wt('g8d.findItem')}
            aria-label={wt('g8d.findItem')}
            autoFocus={autoFocus}
            className="w-input h-7 w-full pl-7 text-[12.5px]"
            data-testid="sidebar-more-search"
          />
        </div>
      )}
      {groupsIn.map(({ g, rows }) => (
        <div key={g} role="group" aria-label={groupLabel(g)}>
          <div className="w-eyebrow px-2 pb-0.5 pt-2">{groupLabel(g)}</div>
          {rows.map((n) => (
            <PinnableItem key={n.path} n={n} base={base} view={view} pinned={false} onPin={(on) => onPin(n.path, on)} badge={n.path === 'chat' ? <ChatNavBadge pid={pid} /> : undefined} />
          ))}
        </div>
      ))}
      {!shown.length && <p className="px-2 py-2 text-[12.5px] text-[var(--w-text-3)]">{wt('g8d.noMatch')}</p>}
      {onReset && (
        <button type="button" onClick={onReset} className="mt-1 flex h-7 w-full items-center gap-2 rounded-[5px] px-2 text-left text-[12px] text-[var(--w-text-3)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]">
          <RotateCcw size={12} /> {wt('g8d.resetPins')}
        </button>
      )}
    </div>
  );
}

function ProjectSubnav({ p, base, view, rail, git, onNavigate }: {
  p: ProjectSummary; base: string; view?: string; rail: boolean; git: boolean; onNavigate?: () => void;
}) {
  const { map, set } = useNavPins();
  const entry = map[String(p.id)];
  const [moreOpen, setMoreOpen] = useMoreOpen();
  const pop = useToggle();
  const moreRef = useRef<HTMLButtonElement>(null);

  const all: NavRow[] = PROJECT_NAV.flatMap((g) => g.items
    .filter((n) => (!n.module || p.modules?.[n.module]) && (!n.roles || n.roles.includes(String(p.role))) && (!n.templates || n.templates.includes(String(p.template))) && (!n.git || git || n.match(view)))
    .map((n): NavRow => ({ ...n, label: n.label, group: g.group })));
  const byPath = new Map(all.map((n) => [n.path, n]));
  const core = coreFor(p);
  const order = primaryOrder(core, entry).filter((x) => byPath.has(x));
  const primary = order.map((x) => byPath.get(x)!);
  // Mục đang mở luôn hiện ở nhóm chính kể cả chưa ghim (kèm nút ghim) — không phải tìm trong "Thêm…".
  const activeExtra = all.find((n) => n.match(view) && !order.includes(n.path));
  const rest = all.filter((n) => !order.includes(n.path) && n !== activeExtra);
  const pin = (path: string, on: boolean) => set(p.id, togglePin(path, on, core, entry));
  const reset = isCustomized(entry) ? () => set(p.id, null) : undefined;
  const badgeFor = (n: NavRow) => (n.path === 'chat' ? <ChatNavBadge pid={p.id} /> : undefined);

  return (
    <div className="w-subnav mb-2 ml-[18px] mt-0.5 border-l border-[var(--w-border)] pl-1.5" data-testid="project-subnav">
      <div role="group" aria-label={wt('g8d.mainNav')} className="space-y-0.5 pt-1">
        {primary.map((n) => <PinnableItem key={n.path} n={n} base={base} view={view} pinned onPin={(on) => pin(n.path, on)} badge={badgeFor(n)} />)}
        {activeExtra && <PinnableItem n={activeExtra} base={base} view={view} pinned={false} onPin={(on) => pin(activeExtra.path, on)} badge={badgeFor(activeExtra)} />}
      </div>
      {rest.length > 0 && (rail ? (
        <>
          <button
            ref={moreRef}
            type="button"
            onClick={pop.toggle}
            aria-haspopup="dialog"
            aria-expanded={pop.on}
            title={wt('g8d.moreN', { n: rest.length })}
            aria-label={wt('g8d.moreN', { n: rest.length })}
            className={cn(ROW, ROW_IDLE, 'w-full text-left')}
            data-testid="sidebar-more"
          >
            <MoreHorizontal size={15} className="shrink-0 opacity-80" />
            <span className="min-w-0 flex-1 truncate">{wt('g8d.more')}</span>
          </button>
          <Popover open={pop.on} onClose={pop.close} anchorRef={moreRef} width={264}>
            {/* Bấm một mục ⇒ đóng bong bóng (và ngăn kéo điện thoại nếu có). */}
            <div className="max-h-[min(70vh,560px)] overflow-y-auto p-1" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) { pop.close(); onNavigate?.(); } }}>
              <MorePanel items={rest} base={base} view={view} onPin={pin} autoFocus onReset={reset ? () => { reset(); } : undefined} pid={p.id} />
            </div>
          </Popover>
        </>
      ) : (
        <div className="mt-0.5">
          <button
            type="button"
            onClick={() => setMoreOpen(!moreOpen)}
            aria-expanded={moreOpen}
            className={cn(ROW, ROW_IDLE, 'w-full pl-3 text-left')}
            title={moreOpen ? wt('g8d.moreHide') : wt('g8d.moreN', { n: rest.length })}
            data-testid="sidebar-more"
          >
            <MoreHorizontal size={15} className="shrink-0 opacity-80" />
            <span className="min-w-0 flex-1 truncate">{moreOpen ? wt('g8d.moreHide') : wt('g8d.more')}</span>
            {!moreOpen && <span className="shrink-0 text-[11px] tabular-nums text-[var(--w-text-3)]">{rest.length}</span>}
            <ChevronDown size={12} aria-hidden="true" className={cn('shrink-0 text-[var(--w-text-3)] transition-transform', !moreOpen && '-rotate-90')} />
          </button>
          {moreOpen && <div className="pb-1"><MorePanel items={rest} base={base} view={view} onPin={pin} onReset={reset} pid={p.id} /></div>}
        </div>
      ))}
      {rest.length === 0 && reset && (
        <button type="button" onClick={reset} className="w-rail-hide mt-1 flex h-7 w-full items-center gap-2 rounded-[5px] px-3 text-left text-[12px] text-[var(--w-text-3)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]">
          <RotateCcw size={12} /> {wt('g8d.resetPins')}
        </button>
      )}
      {p.modules?.resources && <SidebarPinnedLinks pid={p.id} />}
      <div className="my-1.5 border-t border-[var(--w-border)]" />
      <NavItem href={`${base}/settings`} icon={Settings} label={wt('palette.projectSettings')} active={view === 'settings'} indent />
    </div>
  );
}

export default function WorkSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, slug, key, view } = useWorkPath();
  // Ngăn kéo điện thoại (có onNavigate) không bao giờ thu gọn.
  const inDrawer = !!onNavigate;
  const railOn = useSidebarRail((st) => st.collapsed);
  const toggleRail = useSidebarRail((st) => st.toggle);
  const rail = !inDrawer && railOn;
  const search = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const switcher = useToggle();
  const switcherRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const workspaces = useQuery({ queryKey: wk.workspaces, queryFn: workApi.workspaces, staleTime: 60_000 });
  const ws = useQuery({ queryKey: wk.workspace(slug ?? ''), queryFn: () => workApi.workspaceBySlug(slug!), enabled: !!slug, staleTime: 30_000 });
  const teaching = useQuery({ queryKey: teachingKeys.access, queryFn: teachingApi.access, staleTime: 5 * 60_000, retry: false }); // CTW đợt 5
  const current = workspaces.data?.find((w) => w.slug === slug);
  const currentName = current?.name ?? ws.data?.name;
  const currentLogo = current?.logoUrl ?? ws.data?.logoUrl ?? null;
  const projects = (ws.data?.projects ?? []).filter((p) => !p.archivedAt);
  const homeTab = search?.get('tab');
  const onMyWork = pathname === '/work' && homeTab !== 'workspaces';
  const onWorkspaces = pathname === '/work' && homeTab === 'workspaces';

  const groups = useCollapsedGroups();
  // CTW Code: mục "Code" chỉ hiện khi dự án ĐANG MỞ đã nối GitHub/GitLab (một truy vấn rẻ, chỉ cho dự án đang mở).
  const openPid = projects.find((p) => p.key === key && p.role !== 'CLIENT')?.id;
  const gitStatus = useQuery({ queryKey: codeKeys.status(openPid ?? 0), queryFn: () => codeApi.status(openPid!), enabled: !!openPid, staleTime: 5 * 60_000, retry: false });
  const gitOn = (pid: number) => pid === openPid && !!gitStatus.data?.connected;
  // Mở dự án ⇒ cuộn khối của nó (tên + điều hướng con) vào vùng nhìn thấy của sidebar;
  // rồi mục ĐANG CHỌN luôn nằm trọn trong khung (UX-A: Reports từng bị che nửa).
  const projectCount = projects.length;
  useEffect(() => {
    if (!key) return;
    const t = setTimeout(() => {
      const box = scrollRef.current?.querySelector<HTMLElement>('[data-open-project]');
      const sc = scrollRef.current;
      if (!box || !sc) return;
      const b = box.getBoundingClientRect();
      const c = sc.getBoundingClientRect();
      if (b.bottom > c.bottom - 8) sc.scrollTop += Math.min(b.bottom - c.bottom + 16, b.top - c.top - 8);
      else if (b.top < c.top) sc.scrollTop -= c.top - b.top + 8;
      const cur = box.querySelector<HTMLElement>('[aria-current="page"]');
      if (cur) {
        const r = cur.getBoundingClientRect();
        const c2 = sc.getBoundingClientRect();
        if (r.bottom > c2.bottom - 12) sc.scrollTop += r.bottom - c2.bottom + 24;
        else if (r.top < c2.top + 4) sc.scrollTop -= c2.top - r.top + 8;
      }
    }, 60);
    return () => clearTimeout(t);
  }, [key, projectCount, view]);

  /* AI — lối vào luôn thấy được (04/10/2026). Trước đây chỉ có nút nhỏ ở header
     của một dự án, nên người dùng kết luận "CT Work chưa có AI". Trong dự án: mở
     cho dự án đó; ngoài dự án: mở dự án dùng AI gần nhất. ⌘J bật/tắt. */
  const duAnMo = projects.find((p) => p.key === key);
  // Cổng khách (S2b): khách bị cách ly ở dự án này / ở mọi dự án của không gian.
  const isPortalClient = (p: { role?: string; modules?: { clientPortal?: boolean } }) => p.role === 'CLIENT' && !!p.modules?.clientPortal;
  const portalOnly = !!ws.data && ws.data.role === 'GUEST' && projects.length > 0 && projects.every(isPortalClient);
  const aiPid = portalOnly || (duAnMo && isPortalClient(duAnMo)) ? null : duAnMo?.id ?? lastAiPid();
  const aiOpen = useAiPanel((st) => st.open);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'j' || e.altKey || e.shiftKey) return;
      if (aiPid == null) return;
      e.preventDefault();
      if (useAiPanel.getState().open) useAiPanel.getState().closeAiPanel();
      else openAiPanel({ pid: aiPid });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aiPid]);

  return (
    <nav ref={navRef} aria-label="CT Work" data-rail={rail || undefined} className={cn('flex h-full flex-col text-[13.5px]', rail && 'w-rail')} onClick={(e) => (e.target as HTMLElement).closest('a') && onNavigate?.()}>
      {/* UX-E: thanh icon ⇒ bong bóng tên mục khi rê chuột / Tab (title của trình duyệt chậm, không hiện khi dùng phím). */}
      <RailTooltip navRef={navRef} enabled={rail} />
      {/* Đầu: đổi không gian + chuông. */}
      <div className="flex items-center gap-1 px-2 pb-1 pt-2.5">
        <button
          ref={switcherRef}
          type="button"
          onClick={switcher.toggle}
          aria-haspopup="menu"
          aria-expanded={switcher.on}
          title={currentName ?? 'CT Work'}
          className="w-nav-row ctw-mark-host flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[8px] px-2 text-left transition-colors hover:bg-[var(--w-hover)]"
        >
          {currentName ? (
            <span className="w-keep flex"><WorkspaceMark name={currentName} logoUrl={currentLogo} size={26} /></span>
          ) : (
            // Logo CT Work (chưa chọn không gian) — rê chuột vào nút thì dấu tích vẽ lại.
            <span className="w-keep flex"><CtWorkMark size={26} animate="hover" /></span>
          )}
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[14px] font-semibold">{currentName ?? 'CT Work'}</span>
            <span className="block truncate text-[12px] text-[var(--w-text-3)]">{currentName ? wt('nav.workspace') : wt('nav.chooseWs')}</span>
          </span>
          <ChevronDown size={14} className="w-rail-hide shrink-0 text-[var(--w-text-3)]" />
        </button>
        {/* ≥md chuông nằm ở thanh trên (HeaderTools); ngăn kéo điện thoại giữ ở đây. */}
        {inDrawer && <WorkInbox onNavigate={onNavigate} />}
        <Popover open={switcher.on} onClose={switcher.close} anchorRef={switcherRef} width={260}>
          <div className="p-1" role="menu">
            <div className="w-eyebrow px-2 pb-1 pt-1.5">{wt('common.workspaces')}</div>
            {workspaces.data?.map((w) => (
              <Link
                key={w.id}
                href={`/work/${w.slug}`}
                role="menuitem"
                onClick={() => { switcher.close(); onNavigate?.(); }}
                className="flex h-9 items-center gap-2.5 rounded-[6px] px-2 hover:bg-[var(--w-hover)]"
              >
                <WorkspaceMark name={w.name} logoUrl={w.logoUrl} size={22} />
                <span className="min-w-0 flex-1 truncate">{w.name}</span>
                {w.slug === slug && <Check size={14} className="text-[var(--w-accent-text)]" />}
              </Link>
            ))}
            {workspaces.data && !workspaces.data.length && <p className="px-2 py-1.5 text-[13px] text-[var(--w-text-3)]">{wt('nav.noWs')}</p>}
            <div className="my-1 border-t border-[var(--w-border)]" />
            <Link href="/work?new=1" role="menuitem" onClick={() => { switcher.close(); onNavigate?.(); }} className="flex h-9 items-center gap-2.5 rounded-[6px] px-2 text-[var(--w-text-2)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]">
              <Plus size={15} /> {wt('nav.createWs')}
            </Link>
            <Link href="/work?tab=workspaces" role="menuitem" onClick={() => { switcher.close(); onNavigate?.(); }} className="flex h-9 items-center gap-2.5 rounded-[6px] px-2 text-[var(--w-text-2)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]">
              <LayoutGrid size={15} /> {wt('nav.allWs')}
            </Link>
          </div>
        </Popover>
      </div>

      {/* Vùng cuộn RIÊNG giữa đầu và chân sidebar: min-h-0 để nó co lại thay vì đẩy chân
          xuống dưới mép; dải mờ ở đáy báo "còn nữa"; dự án đang mở tự cuộn vào tầm nhìn
          (dự án cuối danh sách từng mở ra ngay dưới chân sidebar, trông như bị che). */}
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        {/* "My work" luôn tới được, kể cả khi đang trong một dự án. */}
        <div className="mt-1 space-y-0.5">
          {!portalOnly && <NavItem href="/work?tab=my-work" icon={Inbox} label={wt('shell.myWork')} active={onMyWork} />}
          {/* Tìm thẻ mọi dự án. Không gán phím "/" toàn cục: list/board đã dùng nó — ⌘K là đủ. */}
          {!portalOnly && <NavItem href="/work/search" icon={Search} label={wt('common.search')} active={pathname.startsWith('/work/search')} />}
          {/* 24/11/2026: lịch cá nhân — lớp + tự học + việc cá nhân + hạn thẻ/họp (riêng tư, không thuộc dự án). */}
          {!portalOnly && <NavItem href="/work/hoc-tap" icon={CalendarHeart} label={wt('shell.studyPlan')} active={pathname.startsWith('/work/hoc-tap')} />}
          {!portalOnly && teaching.data?.teaching && <NavItem href="/work/teaching" icon={GraduationCap} label={wt('teacher.navTeaching')} active={pathname.startsWith('/work/teaching')} />}
          {!portalOnly && !slug && <NavItem href="/work/classes" icon={School} label={wt('classroom.navClasses')} active={pathname.startsWith('/work/classes')} />}
          {!slug && <NavItem href="/work?tab=workspaces" icon={LayoutGrid} label={wt('common.workspaces')} active={onWorkspaces} />}
          {aiPid != null && (
            <button
              type="button"
              onClick={() => (aiOpen ? useAiPanel.getState().closeAiPanel() : openAiPanel({ pid: aiPid }))}
              aria-pressed={aiOpen}
              className={cn(ROW, 'w-full text-left', aiOpen ? ROW_ON : ROW_IDLE)}
              title={duAnMo ? wt('nav.askAiAbout', { n: duAnMo.name }) : wt('nav.askAiLast')}
            >
              <CuongMiniRobot size={20} tinh className="shrink-0" />
              <span className="min-w-0 flex-1 truncate">{wt('nav.askAi')}{duAnMo ? '' : wt('nav.lastProject')}</span>
              <kbd className="w-kbd max-md:!hidden">⌘J</kbd>
            </button>
          )}
        </div>

        {slug ? (
          <>
            {(() => {
              const items = WORKSPACE_NAV.filter((n) => (!portalOnly || !n.path) && (!n.staffOnly || (!!ws.data && ws.data.role !== 'GUEST')) && (!n.module || (ws.data?.role !== 'GUEST' && projects.some((p) => p.modules?.[n.module!]))));
              const isOn = (n: (typeof items)[number]) => (n.path ? pathname.startsWith(`/work/${slug}${n.path}`) : pathname === `/work/${slug}`);
              // Đợt 8D: đang ở trong một dự án ⇒ nhóm không gian gập mặc định (8 mục từng đẩy điều hướng dự án xuống
              // dưới nếp gấp); người dùng bấm mở một lần thì nhớ lựa chọn đó.
              const wsPref = groups.pref('Workspace');
              const open = rail || items.some(isOn) || (wsPref === undefined ? !key : !wsPref);
              return (
                <div role="group" aria-label={wt('nav.g_Workspace')} className="mt-3">
                  <GroupToggle label={wt('nav.g_Workspace')} open={open} count={items.length} onToggle={() => groups.toggle('Workspace', open)} />
                  <div className="space-y-0.5">
                    {open && items.map((n) => (
                      <NavItem key={n.label} href={`/work/${slug}${n.path}`} icon={n.icon} label={n.label} active={isOn(n)} />
                    ))}
                  </div>
                </div>
              );
            })()}

            <GroupLabel
              action={ws.data && ws.data.role !== 'GUEST' ? (
                <Link href={`/work/${slug}?newProject=1`} className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[var(--w-text-3)] hover:bg-[var(--w-hover)] hover:text-[var(--w-text)]" title={wt('nav.createProject')} aria-label={wt('nav.createProject')}>
                  <Plus size={14} />
                </Link>
              ) : undefined}
            >
              {wt('nav.n_Projects')}
            </GroupLabel>
            <div className="space-y-0.5">
              {projects.map((p) => {
                const open = key === p.key;
                const base = `/work/${slug}/${p.key}`;
                return (
                  <div key={p.id} data-open-project={open || undefined}>
                    <Link
                      href={isPortalClient(p) ? `${base}/portal` : `${base}/board`}
                      title={p.name}
                      aria-label={p.name}
                      className={cn(ROW, open ? 'font-semibold text-[var(--w-text)]' : ROW_IDLE)}
                    >
                      <span className="w-keep flex"><ProjectMark k={p.key} size={20} brand={p} /></span>
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[var(--w-text-3)]">{p.key}</span>
                    </Link>
                    {open && isPortalClient(p) && (
                      <div className="w-subnav mb-2 ml-[18px] mt-0.5 border-l border-[var(--w-border)] pl-1.5">
                        <div className="w-eyebrow w-rail-hide px-2 pb-0.5 pt-2">{wt('nav.n_Clientportal')}</div>
                        {PORTAL_NAV.filter((n) => !n.module || p.modules?.[n.module]).map((n) => {
                          const cur = view === 'portal' && (search?.get('tab') ?? 'overview') === n.tab;
                          return <NavItem key={n.tab} href={`${base}/portal${n.tab === 'overview' ? '' : `?tab=${n.tab}`}`} icon={n.icon} label={n.label} active={cur} indent />;
                        })}
                        <PortalChatLink pid={p.id} href={`${base}/chat`} active={view === 'chat'} />
                      </div>
                    )}
                    {open && !isPortalClient(p) && (
                      <ProjectSubnav p={p} base={base} view={view} rail={rail} git={gitOn(p.id)} onNavigate={onNavigate} />
                    )}
                  </div>
                );
              })}
              {ws.data && !projects.length && (
                <p className="w-rail-hide px-2 py-1 text-[13px] text-[var(--w-text-3)]">{wt('nav.noProjects')}</p>
              )}
            </div>
          </>
        ) : workspaces.data?.length ? (
          <>
            <GroupLabel>{wt('nav.yourWs')}</GroupLabel>
            <div className="space-y-0.5">
              {workspaces.data.map((w) => (
                <Link key={w.id} href={`/work/${w.slug}`} title={w.name} className={cn(ROW, ROW_IDLE)}>
                  <span className="w-keep flex"><WorkspaceMark name={w.name} logoUrl={w.logoUrl} size={20} /></span>
                  <span className="min-w-0 flex-1 truncate">{w.name}</span>
                </Link>
              ))}
            </div>
          </>
        ) : null}
        <div aria-hidden="true" className="pointer-events-none sticky bottom-[-12px] -mb-3 mt-1 h-5 bg-gradient-to-t from-[var(--w-bg)] to-transparent" />
      </div>

      <div className="space-y-0.5 border-t border-[var(--w-border)] p-2">
        <button
          type="button"
          onClick={() => { onNavigate?.(); openHelp(); }}
          title={wt('nav.helpGuide')}
          className={cn(ROW, ROW_IDLE, 'w-full text-left')}
        >
          <CircleHelp size={15} className="shrink-0 opacity-80" />
          <span className="min-w-0 flex-1 truncate">{wt('nav.helpGuide')}</span>
          <kbd className="w-kbd max-md:!hidden">?</kbd>
        </button>
        <NavItem href="/work/developer" icon={KeyRound} label={wt('dev.apiTokens')} active={pathname.startsWith('/work/developer')} />
        {/* CTW đợt 8a: kết nối Microsoft 365 / Google của tôi */}
        <NavItem href="/work/connections" icon={PlugZap} label={wt('c8a.navConnections')} active={pathname.startsWith('/work/connections')} />
        {/* 17/11/2026: trỏ về trang chủ app /ct-work (App Store + app máy tính + hướng dẫn). 13/10/2026 — trên web: lối tải app CT Work riêng. Trong app desktop thì
            không cần (đã ở trong app). Trong app CT Work riêng thì giấu luôn "Về
            CuongThai": app này chỉ có CT Work, link về trang chính chỉ bật trình duyệt. */}
        {!trongAppDesktop() && (
          <NavItem href="/ct-work" icon={Download} label={wt('shell.downloadApp')} active={false} />
        )}
        {!laAppCtWork() && (
          <Link href="/" title={wt('shell.backToSite')} className={cn(ROW, ROW_IDLE)}>
            <ArrowLeft size={15} className="shrink-0 opacity-80" /> <span className="min-w-0 flex-1 truncate">{wt('shell.backToSite')}</span>
          </Link>
        )}
        {!inDrawer && (
          <button
            type="button"
            onClick={toggleRail}
            title={rail ? wt('nav.expandSb') : wt('nav.collapseSb')}
            aria-label={rail ? wt('nav.expandSbA') : wt('nav.collapseSbA')}
            aria-keyshortcuts="Meta+Backslash Control+Backslash"
            aria-expanded={!rail}
            className={cn(ROW, ROW_IDLE, 'w-full text-left')}
          >
            {rail ? <PanelLeftOpen size={15} className="shrink-0 opacity-80" /> : <PanelLeftClose size={15} className="shrink-0 opacity-80" />}
            <span className="min-w-0 flex-1 truncate">{wt('nav.collapseSbA')}</span>
            <kbd className="w-kbd max-md:!hidden">{'⌘\\'}</kbd>
          </button>
        )}
        {/* ≥md người dùng nằm ở thanh trên (HeaderTools); ngăn kéo điện thoại giữ ở đây. */}
        {user && inDrawer && (
          <div className="mt-1 flex items-center gap-2.5 rounded-[6px] px-2 py-1.5">
            <UserAvatar user={{ username: user.username, fullName: user.fullName ?? null, displayName: user.displayName ?? null, avatarUrl: user.avatarUrl ?? null }} size={24} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13px] font-medium">{user.displayName || user.fullName || user.username}</span>
              <span className="block truncate text-[12px] text-[var(--w-text-3)]">@{user.username}</span>
            </span>
          </div>
        )}
        {inDrawer && <div className="px-2 pt-1"><WorkLanguageChip /></div>}
      </div>
    </nav>
  );
}
