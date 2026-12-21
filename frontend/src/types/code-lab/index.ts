/**
 * Code Lab — TypeScript types (shared by the public hub + admin console).
 * All content is authored in English.
 */
import type { DocBlock } from '@/types/exp-hub';

export type CodeLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type CodeDifficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
export type CodeStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type CodeProgressStatus = 'IN_PROGRESS' | 'SOLVED';

export interface CodeBlock {
  name: string;
  language: string;
  code: string;
}
export interface ExampleIO {
  input: string;
  output: string;
  explanation: string;
}
export interface ImageItem {
  url: string;
  caption?: string;
}

export interface CodeGroup {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  tracks?: CodeTrack[];
}

export interface CodeTrack {
  id: number;
  groupId: number;
  name: string;
  slug: string;
  language: string;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  coverImageUrl?: string | null;
  docsUrl?: string | null;
  level: CodeLevel;
  sortOrder: number;
  status: CodeStatus;
  createdAt: string;
  updatedAt: string;
  exerciseCount?: number;
  moduleCount?: number;
  group?: { id: number; name: string; slug: string };
  modules?: CodeModule[];
}

export interface CodeModule {
  id: number;
  trackId: number;
  name: string;
  slug: string;
  description?: string | null;
  level: CodeLevel;
  sortOrder: number;
  exercises?: CodeExerciseListItem[];
  // NTU-style lesson: the block array isn't shipped in the roadmap tree — only
  // this flag. Fetch the full lesson on demand via codeLabApi.getLesson.
  hasLesson?: boolean;
}

// A module's NTU-style lesson reuses the SAME DocBlock system as Exp Hub docs.
export interface CodeLesson {
  id: number;
  name: string;
  blocks: DocBlock[];
  lessonGeneratedAt?: string | null;
}

export interface CodeExerciseListItem {
  id: number;
  moduleId: number;
  trackId: number;
  title: string;
  slug: string;
  difficulty: CodeDifficulty;
  sortOrder: number;
  status: CodeStatus;
  language: string;
  points: number;
  estimatedMinutes?: number | null;
  viewCount: number;
  solveCount: number;
  tags?: string[] | null;
  track?: { slug: string };
  /** Dạng bài trên lộ trình chương (đợt Academy 28/10/2026). */
  kind?: CodeExerciseKind | null;
  /** Loại chấm: dom/js/console/module/react/choice/order/table/… — null = tự đánh dấu. */
  gradeKind?: string | null;
}

export type CodeExerciseKind = 'practice' | 'lab' | 'deep-lab' | 'pe' | 'project';

/** "Lỗi hay gặp" của một đề. */
export interface CodeMistake { loi: string; viDu?: string; cachSua?: string }
/** Thuật ngữ EN → VI. */
export interface CodeGlossaryItem { en: string; vi: string; giaiThich?: string }

export interface CodeExercise extends CodeExerciseListItem {
  problemHtml?: string | null;
  problemHtmlVi?: string | null;
  concepts?: string[] | null;
  prerequisites?: string[] | null;
  inputSpec?: string | null;
  outputSpec?: string | null;
  constraints?: string | null;
  examplesJson?: ExampleIO[] | null;
  hintsJson?: string[] | null;
  starterCodeJson?: CodeBlock[] | null;
  solutionCodeJson?: CodeBlock[] | null;
  solutionExplanationHtml?: string | null;
  solutionExplanationHtmlVi?: string | null;
  diagramImageUrl?: string | null;
  briefPdfUrl?: string | null;
  briefFileUrl?: string | null;
  githubUrl?: string | null;
  sourceUrl?: string | null;
  diagramMermaid?: string | null;
  imagesJson?: ImageItem[] | null;
  youtubeUrl?: string | null;
  referenceUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  module?: { id: number; name: string; slug: string };
  track?: { id: number; name: string; slug: string; language: string; color?: string | null; groupId: number };
  author?: { id: number; username: string; fullName?: string | null; avatarUrl?: string | null } | null;
  // ─── máy chấm + bộ luyện (đợt Academy 28/10/2026) ───
  /** Bộ kiểm CÔNG KHAI: chỉ kiểm mẫu (Chạy thử) + soKiem/soAn; đáp án tĩnh chỉ là băm. */
  testsJson?: import('@/components/code-lab/cham/kieu').TestsJson | null;
  mistakesJson?: CodeMistake[] | null;
  glossaryJson?: CodeGlossaryItem[] | null;
  videoRef?: { courseSlug: string; lessonSlug: string; giay?: number } | null;
  hasDemo?: boolean;
}

/** Một lượt Nộp đã lưu. */
export interface CodeSubmission {
  id: number;
  mode: string;
  gradeKind: string | null;
  passed: number;
  total: number;
  score: number | null;
  maxScore: number | null;
  accepted: boolean;
  ms: number | null;
  createdAt: string;
  results: Array<{ i: number; dat: boolean; an?: boolean; nhom?: string | null; moTa?: string; thay?: string; ms?: number }> | null;
  code: unknown;
}

/** Một lối vào trang chủ Code Lab (Academy / Courses). */
export interface CodeCatalogEntry {
  loai: 'academy' | 'course';
  ma: string | null;
  ten: string;
  courseSlug: string;
  trackSlug: string;
  track: null | {
    id: number; name: string; slug: string; color: string | null; language: string; description: string | null;
    moduleCount: number; exerciseCount: number; byKind: Record<string, number>; byDifficulty: Record<string, number>; graded: number;
  };
}

// ─── Luyện phỏng vấn kiểu LeetCode (07/12/2026) — GET /code-lab/phong-van ───
export interface PvDe {
  id: number;
  slug: string;
  title: string;
  trackSlug: string;
  moduleId: number;
  difficulty: CodeDifficulty;
  minutes: number | null;
  points: number;
  kind: string;
  /** Có máy chấm trên web; false = tự chấm trên máy (manual). */
  graded: boolean;
  solveCount: number;
  /** % lượt nộp đạt (mọi người); chưa ai nộp ⇒ null. */
  acceptance: number | null;
  submissions: number;
}
export interface PvCuaToi {
  status: Record<number, { s: 'SOLVED' | 'IN_PROGRESS'; n: number; solvedAt: string | null }>;
  streak: { hienTai: number; daiNhat: number; homNayXong: boolean };
  hoatDong: Record<string, { nop: number; dat: number }>;
  tuNgay: string;
  tongNop: number;
}
export interface PvGoi {
  homNay: string;
  tracks: Array<{ id: number; slug: string; name: string; color: string | null; language: string }>;
  patterns: Array<{ id: number; trackSlug: string; slug: string; name: string; sortOrder: number }>;
  problems: PvDe[];
  daily: number | null;
  me: PvCuaToi | null;
}

export interface CodeProgress {
  id: number;
  userId: number;
  exerciseId: number;
  status: CodeProgressStatus;
  savedCode?: CodeBlock[] | null;
  solvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MyProgressItem {
  exerciseId: number;
  status: CodeProgressStatus;
  solvedAt?: string | null;
  savedCode?: CodeBlock[] | null;
}

export interface CodeStats {
  groups: number;
  tracks: number;
  modules: number;
  exercises: number;
  /** Đề có máy chấm chạy được (22/12/2026). Backend cũ chưa trả ⇒ undefined ⇒ giao diện bỏ ô này. */
  graded?: number;
  solved: number;
  byDifficulty: Array<{ difficulty: CodeDifficulty; _count: number }>;
}

// ─── AI proposals ───────────────────────────────────────────────
export interface RoadmapModuleProposal {
  name: string;
  description: string;
  level: CodeLevel;
  exerciseTitles: string[];
}
export interface ExerciseProposal {
  title: string;
  difficulty: CodeDifficulty;
  estimatedMinutes: number;
  points: number;
  concepts: string[];
  prerequisites: string[];
  problemHtml: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string;
  examples: ExampleIO[];
  hints: string[];
  starterCode: CodeBlock[];
  solutionCode: CodeBlock[];
  solutionExplanationHtml: string;
  tags: string[];
}


// ─── Practice coach (Pro) ───────────────────────────────────────
export type VivaMode = 'explain' | 'change';

export interface VivaQuestion {
  question: string; questionVi: string; hint: string; hintVi: string;
  focus: string; mode: VivaMode;
}

export interface VivaGrade {
  score: number; verdict: string; verdictVi: string;
  good: string[]; goodVi: string[]; missing: string[]; missingVi: string[];
  modelAnswer: string; modelAnswerVi: string;
}

export interface SpecCheckItem {
  requirement: string; requirementVi: string;
  status: 'met' | 'partial' | 'missing';
  evidence: string; evidenceVi: string; fix: string; fixVi: string;
}

export interface SpecCheck {
  summary: string; summaryVi: string; met: number; total: number;
  items: SpecCheckItem[]; risks: string[]; risksVi: string[];
}

/** One required class/package from the brief's project tree, located (or not). */
export interface ProjectStructureItem {
  expected: string; expectedVi: string;
  status: 'ok' | 'misplaced' | 'missing';
  actual: string; actualVi: string;
}
/** A whole-project review: the checklist, plus what only a project can show. */
export interface ProjectCheck extends SpecCheck {
  structure: ProjectStructureItem[];
  vivaQuestions: string[]; vivaQuestionsVi: string[];
  files: { included: number; skipped: number; truncated: boolean; tree: string[] };
}

export interface SkillCoverageItem { skill: string; total: number; solved: number; inProgress: number }
export interface SkillCoverageResponse {
  track: { id: number; name: string; slug: string };
  skills: SkillCoverageItem[];
  totalExercises: number;
  solvedExercises: number;
}

// ─── Phòng Lab ──────────────────────────────────────────────────
// Chọn một nhóm bài trong track, đặt mục tiêu LOC, làm từng bài có gia sư AI
// kèm và một vòng nộp .zip cho AI chấm thay thầy.

export type LabRoomItemStatus = 'PENDING' | 'IN_PROGRESS' | 'PASSED';

export interface LabRoomItem {
  id: number;
  exerciseId: number;
  slug: string;
  title: string;
  difficulty: CodeDifficulty;
  estimatedMinutes: number | null;
  /** LOC chốt lúc chọn — cố ý KHÔNG đọc lại từ đề, xem chú thích ở service. */
  loc: number;
  status: LabRoomItemStatus;
  passedAt: string | null;
  coGioiThieu: boolean;
  coKetQuaCham: boolean;
  coHuongDanReview: boolean;
}

export interface LabRoom {
  id: number;
  name: string;
  locGoal: number;
  /** Cộng dồn LOC của những bài ĐÃ ĐẠT. */
  locDaDat: number;
  /** Cộng dồn LOC của mọi bài đã chọn vào phòng. */
  locDaChon: number;
  soBai: number;
  soBaiDat: number;
  activeItemId: number | null;
  track: { id: number; slug: string; name: string; color: string | null };
  createdAt: string;
  updatedAt: string;
  items: LabRoomItem[];
}

export type LabRoomSummary = Omit<LabRoom, 'items' | 'activeItemId' | 'createdAt'>;

export interface LabRoomIntro {
  tongQuan: string;
  yeuCauBatBuoc: string[];
  kienTruc: {
    tang: Array<{ goi: string; file: string; viec: string }>;
    viSao: string;
  };
  /** Nguồn mermaid cho sơ đồ luồng của riêng đề này; null khi vẽ ra không thêm gì. */
  soDo?: string | null;
  /** Diễn tiến thuật toán trên một ví dụ nhỏ — chỉ có ở đề mà lõi là thuật toán. */
  dienTien?: {
    co: boolean;
    viDu: string;
    buoc: Array<{ vong: string; trangThai: string; giaiThich: string }>;
  } | null;
  cacBuoc: string[];
  /** Bộ phím người chấm sẽ gõ, và thứ console phải trả lại. */
  boTest?: Array<{ go: string; cho: string; viSao: string }>;
  /** Khuôn mẫu thầy quen thấy: hợp đồng Validator, try-with-resources, vòng menu… */
  khuonMau?: Array<{ ten: string; vietSao: string; khiNao: string }>;
  bayCanTranh: string[];
  cauHoiVanDap: string[];
  /** Mục của tờ checklist giấy mà riêng đề này dễ trượt nhất. */
  checklistChuY?: Array<{ stt: string; viSao: string }>;
  locUocTinh: number;
  /** Bản lưu soạn theo luật CŨ (trước tờ checklist giấy) và chưa soạn lại được. */
  _cuLuat?: boolean;
}

/** Một mục của tờ "Coding check sheet" giấy thầy phát (21/09/2026). */
export interface ChecklistThayMuc {
  stt: string;
  nhom: 'Common' | 'Coding Convention' | 'Performance';
  ngan: string;
  nguyenVan: string;
  cachDung: string;
  cham: 'may' | 'ai' | 'ca-hai';
}

export type KetChecklist = 'dat' | 'truot' | 'ruiRo';

/** Một dòng của tờ checklist sau khi chấm bài nộp: máy đo + AI phán, đã ghép. */
export interface LabRoomChecklistRow {
  stt: string;
  nhom: ChecklistThayMuc['nhom'];
  ngan: string;
  ket: KetChecklist;
  may: KetChecklist | null;
  ai: KetChecklist | null;
  chiTiet: string;
  file: string | null;
  dong: number | null;
  bangChung: Array<{ file: string; dong: number | null; ghiChu: string; ket: 'truot' | 'ruiRo' }>;
}

export interface LabRoomReview {
  dat: boolean;
  diem: number | null;
  chay: {
    bienDichDuoc: boolean | null;
    lyDo?: string | null;
    khopManHinh: 'khop' | 'lech' | 'khong-chac';
    lechChoNao?: string[];
  };
  /** Chỉ có ở kết quả chấm theo luật cũ — bản mới dùng `checklist`. */
  theoQuyTac?: Array<{ muc: string; ket: 'dat' | 'thieu' | 'sai'; chiTiet: string; file?: string | null; dong?: number | null }>;
  /** 25 dòng của tờ checklist giấy, đúng thứ tự tờ giấy. */
  checklist?: LabRoomChecklistRow[];
  soTruot?: number;
  /** Luồng chạy của chính chương trình nộp lên, từng tầng. */
  luongChay?: Array<{ tang: string; buoc: string }>;
  danhGiaThietKe?: string;
  may?: { soFileJava: number; goi: string[]; coRepository: boolean } | null;
  thieuSoVoiDe: string[];
  hieuBaiKhong: Array<{ hoi: string; viSao: string; traLoiTot: string }>;
  phaiSuaTruocKhiNop: string[];
  diemManh: string[];
  nhanXet: string;
  chamLuc: string;
  /** Chấm theo luật cũ — chưa có tờ checklist 25 mục, cần nộp lại. */
  _cuLuat?: boolean;
}

export interface LabRoomGuide {
  moDau: string;
  thuTuTrinhBay: Array<{ buoc: string; noiGi: string; moFileNao: string; viSao: string }>;
  chiVaoDau: Array<{ khiThayHoi: string; moFileNao: string; noiGi: string }>;
  cauHoiChacChanBiHoi: Array<{ hoi: string; traLoiNgan: string }>;
  dungLam: string[];
  chotHa: string;
  _cuLuat?: boolean;
}

export interface LabRoomChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

// ─── Sự cố & Lỗi (03/11/2026) ────────────────────────────────────
export interface IncidentAuthor {
  id: number;
  username: string;
  fullName: string | null;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface IncidentTrackRef {
  id: number;
  slug: string;
  name: string;
  color: string | null;
}

export interface IncidentComment {
  id: number;
  body: string;
  author: IncidentAuthor;
  createdAt: string;
}

export interface IncidentListItem {
  id: number;
  title: string;
  context: string;
  errorText: string | null;
  solution: string | null;
  tags: string[];
  status: 'OPEN' | 'RESOLVED';
  viewCount: number;
  commentCount: number;
  imageCount: number;
  coverUrl: string | null;
  track: IncidentTrackRef | null;
  author: IncidentAuthor;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentDetail {
  id: number;
  title: string;
  context: string;
  errorText: string | null;
  solution: string | null;
  tags: string[];
  status: 'OPEN' | 'RESOLVED';
  viewCount: number;
  images: string[];
  track: IncidentTrackRef | null;
  author: IncidentAuthor;
  createdAt: string;
  updatedAt: string;
  comments: IncidentComment[];
}

export interface IncidentListResponse {
  items: IncidentListItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
