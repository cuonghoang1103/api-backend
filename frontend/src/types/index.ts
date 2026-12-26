import type { CoMuc } from '@/components/nguoi-dung/muc';
// ─── App types ────────────────────────────────────────────────────────────────

/** Một trang web AI đã dùng làm nguồn cho câu trả lời. */
export interface NguonWeb {
  tieuDe: string;
  url: string;
  mien: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  code?: string;
  /** Cổng AI đang hỏng: `message` là câu viết sẵn cho người đọc, hiện nguyên văn được. */
  aiBan?: boolean;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface User {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  /**
   * User-facing display name shown in the UI (header, dropdown, post
   * card, etc). Backend falls back to fullName → username when not set,
   * so this is always a non-empty string once the profile is loaded.
   */
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  // Extended profile fields (Phase 1)
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  birthYear?: number | null;
  phone?: string | null;
  socialLinks?: Record<string, string> | null;
  roles: string[];
  enabled: boolean;
  accountNonLocked: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token?: string;
  userId: number;
  username: string;
  email: string;
  role: string;
  roles: string[];
  success?: boolean;
  message?: string;
  fullName?: string;
  /** Avatar URL returned by the login response and profile endpoint. */
  avatarUrl?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  fullName?: string;
}

export interface NextAuthUser {
  id: string;
  name: string | null;
  email: string | null;
  username: string | null;
  image: string | null;
  role: string;
  createdAt: string;
  provider: string;
  isSocialUser: boolean;
  accounts: Array<{ provider: string }>;
}

// Skill & Project types
export interface Skill {
  id: number;
  name: string;
  slug: string;
  category: string;
  proficiency: number;
  description?: string;
  yearsExperience?: number;
  isFeatured: boolean;
  displayOrder: number;
}

export interface Project {
 id: number;
 title: string;
 slug: string;
 description?: string;
 content?: string;
 thumbnailUrl?: string;
 projectUrl?: string;
 githubUrl?: string;
 videoUrl?: string;
 technologies?: string[];
 images?: string[];
 role?: string;
 duration?: string;
 status: string;
 featured: boolean;
 /** Ghim lên đầu /projects — null/undefined = không ghim, số nhỏ đứng trước. */
 pinOrder?: number | null;
 startDate?: string;
 endDate?: string;
 skillNames?: string[];
 viewCount?: number;
 createdAt: string;
 updatedAt?: string;
 // Case-study fields (Phase 2)
 category?: string;
 // EXPERT covers roadmap levels 4–5 (distributed systems, world-class
 // infrastructure) — a genuinely different tier from ADVANCED.
 difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
 bodyMdx?: string;
 bodyHtml?: string;
 schemaCode?: string;
 schemaLang?: string;
 likeCount?: number;
 isPublished?: boolean;
 // English translation (Phase 3). Every field is optional:
 // the API sends both languages in one payload so the VI/EN
 // switch flips without a refetch, and anything missing falls
 // back to the Vietnamese field via pickLang() in
 // lib/projectI18n.ts. bodyMdxEn is never sent to the client
 // (same as bodyMdx) — bodyHtmlEn is what gets rendered.
 titleEn?: string | null;
 descriptionEn?: string | null;
 roleEn?: string | null;
 durationEn?: string | null;
 bodyHtmlEn?: string | null;
 schemaCodeEn?: string | null;
 // Child relations — populated by the public detail route
 // when the project is loaded. Components should treat all
 // of these as optional and gracefully degrade to empty
 // arrays / fallback rendering.
 milestones?: ProjectMilestone[];
 features?: ProjectFeature[];
 resources?: ProjectResource[];
 listItems?: ProjectListItem[];
}

export interface ProjectMilestone {
 id: number;
 projectId?: number;
 phase: string;
 title: string;
 description?: string;
 date?: string;
 imageUrl?: string;
 // Optional code-review snippet stored verbatim (plain text);
 // the public page renders it with syntax highlighting based
 // on codeLang. Free-form string for codeLang mirrors the
 // backend's schemaLang VARCHAR(40) so the editor dropdown can
 // reuse the same set of supported languages.
 codeBlock?: string;
 codeLang?: string;
 // EN siblings — code itself is language-neutral and shared.
 titleEn?: string | null;
 descriptionEn?: string | null;
 order?: number;
 createdAt?: string;
}

export type ProjectFeatureStatus = 'DONE' | 'IN_PROGRESS' | 'PLANNED';

export interface ProjectFeature {
 id: number;
 projectId?: number;
 title: string;
 description?: string;
 status: ProjectFeatureStatus;
 titleEn?: string | null;
 descriptionEn?: string | null;
 order?: number;
 createdAt?: string;
}

export type ProjectResourceType = 'PDF' | 'DOC' | 'REPO' | 'LINK' | 'OTHER';

export interface ProjectSearchHit {
 id: number;
 slug: string;
 title: string;
 description: string | null;
 thumbnailUrl: string | null;
 category: string | null;
 difficulty: string | null;
 viewCount: number;
 likeCount: number;
 rank: number;
 snippet: string | null;
}

export interface ProjectSearchResponse {
 results: ProjectSearchHit[];
 total: number;
 query: string;
}

export interface ProjectResource {
 id: number;
 projectId?: number;
 title: string;
 url: string;
 type: ProjectResourceType;
 fileSize?: number;
 description?: string;
 // EN siblings — `url` is shared.
 titleEn?: string | null;
 descriptionEn?: string | null;
 order?: number;
 createdAt?: string;
}

// ─────────────────────────────────────────────────────────────────
// ProjectListItem — single shape for the three "list of strings"
// sections (Core Knowledge / Portfolio Bonus / Completion
// Outcomes). The server stores all three in the same table
// (project_list_items) with a `kind` discriminator. The editor
// renders one section per kind, the public page renders three
// sections filtering by kind client-side. One interface, one
// API method set, three UI surfaces.
// ─────────────────────────────────────────────────────────────────
export type ProjectListKind = 'CORE_KNOWLEDGE' | 'PORTFOLIO_BONUS' | 'COMPLETION_OUTCOME';

export interface ProjectListItem {
 id: number;
 projectId?: number;
 kind: ProjectListKind;
 content: string;
 contentEn?: string | null;
 order?: number;
 createdAt?: string;
}

// Blog types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
  postCount?: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  thumbnailUrl?: string;
  status: string;
  viewCount: number;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  categoryId?: number;
  categoryName?: string;
  categorySlug?: string;
  authorId?: number;
  authorName?: string;
  tagNames?: string[];
  // Dev Sharing & Source Code Hub
  sourceUrl?: string;
  downloadCount?: number;
  commentCount?: number;
  // Populated by getPostBySlug / getPostById (includes latest comments).
  comments?: BlogComment[];
}

export interface BlogComment {
  id: number;
  userName: string;
  userAvatar?: string;
  commentText: string;
  createdAt: string;
}

// PostCard type for listing (no content)
export interface PostCard {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  thumbnailUrl?: string;
  categoryName?: string;
  categorySlug?: string;
  authorName?: string;
  viewCount: number;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  tagNames?: string[];
  sourceUrl?: string;
  downloadCount?: number;
  commentCount?: number;
}

// AI Chat types
export interface ChatMessage {
  id: number;
  /** Real DB id of the saved assistant message (from the SSE done frame) — for feedback. */
  dbId?: number;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  /** Attached images (data URLs), user turns only. Not persisted server-side. */
  images?: string[];
  /** Names of attached PDFs, user turns only (shown as chips; not persisted). */
  documentNames?: string[];
  /**
   * Các bước suy luận của model, nối liền theo thứ tự chảy về (lượt assistant).
   * Chỉ sống trong phiên đang mở — backend không lưu xuống DB, nên mở lại
   * đoạn chat cũ sẽ không có. Cố ý: đây là thứ xem lúc chờ, không phải nội
   * dung câu trả lời.
   */
  reasoning?: string;
  /**
   * Trang web đã dùng để trả lời lượt này.
   *
   * Gắn vào TIN NHẮN chứ không vào màn hình: cuộn lên xem câu cũ vẫn phải
   * thấy nó đã dựa vào đâu, và mở lại phiên hôm sau cũng vậy.
   */
  nguon?: NguonWeb[];
  tokenCount?: number;
  createdAt: string;
}

export interface ChatSession {
  id: number;
  sessionId: string;
  userId?: number;
  title?: string;
  createdAt: string;
  updatedAt?: string;
  /** Thư mục đang chứa cuộc này. `null`/thiếu = chưa phân loại. */
  folderId?: string | null;
  folder?: ChatFolder | null;
}

/** Thư mục gom các cuộc trò chuyện. Xoá thư mục KHÔNG xoá cuộc bên trong. */
export interface ChatFolder {
  id: string;
  ten: string;
  mau?: string | null;
  /** Chỉ có ở danh sách thư mục, không có ở `session.folder`. */
  _count?: { sessions: number };
}

export interface ChatRequest {
  message: string;
  sessionId?: string;
  documentType?: string;
  topK?: number;
}

export interface ChatResponse {
  answer: string;
  sessionId: string;
  sources?: string[];
  tokenUsage?: number;
}

export interface FeedbackRequest {
  messageId: number;
  rating: number;
  feedbackType: 'helpful' | 'not_helpful' | 'accurate' | 'inaccurate';
  comment?: string;
}

// Admin types
export interface CreateUserRequest {
  username: string;
  password: string;
  email: string;
  fullName?: string;
  roleName: string;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  fullName?: string;
  password?: string;
  enabled?: boolean;
  accountNonLocked?: boolean;
  roleName?: string;
}

// AI Admin types
export interface DocumentChunk {
  id: number;
  content: string;
  metadata?: string;
  documentId: string;
  documentType: string;
  chunkIndex: number;
  createdAt: string;
}

export interface IndexingResult {
  postsIndexed: number;
  profilesIndexed: number;
  skillsIndexed: number;
  projectsIndexed: number;
  errors: number;
}

export interface IndexStats {
  totalChunks: number;
  postsCount: number;
  profileCount: number;
  skillsCount: number;
  projectsCount: number;
}

// File upload
export interface FileUploadResponse {
  id: number;
  originalName: string;
  storedName: string;
  contentType: string;
  fileSize: number;
  /** Backend returns `url`, not `downloadUrl` */
  url: string;
  uploadedAt: string;
}

// === COURSE TYPES ===

export interface CourseCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  courseCount?: number;
  isActive?: boolean;
}

export interface Semester {
  id: number;
  name: string;
  code: string;
  ordinal: number;
  description?: string;
  isActive?: boolean;
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  userId?: number;
  submissionUrl: string;
  notes?: string;
  status: string;
  grade?: number;
  feedback?: string;
  submittedAt?: string;
  updatedAt?: string;
}

export interface SubmissionWithUser {
  id: number;
  assignmentId: number;
  studentName?: string;
  studentEmail?: string;
  user?: {
    id: number;
    username?: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
  };
  submissionUrl: string;
  notes?: string;
  status: string;
  grade?: number;
  feedback?: string;
  submittedAt?: string;
  updatedAt?: string;
}

export interface Assignment {
  id?: number;
  lessonId?: number;
  title: string;
  instructions?: string;
  deadline?: string;
  sortOrder: number;
  isPublished: boolean;
  maxScore?: number;
  mySubmission?: AssignmentSubmission;
}

/** Which recording of a lesson is playing: the instructor's Vietnamese
 *  version, the English one, or the curated third-party YouTube lecture. */
export type VideoTrackKey = 'VI' | 'EN' | 'YT';

export interface LessonVideoTrack {
  track: VideoTrackKey;
  /** null when the track exists but its URL was withheld (private R2) — the
   *  single-lesson endpoint returns a signed URL at play time. */
  url: string | null;
  videoPlatform?: string;
  platform: 'EMBED' | 'YOUTUBE_TAB' | 'DIRECT' | string;
  /** "Channel — Video title" for a borrowed YouTube lecture. */
  credit?: string | null;
  locked?: boolean;
}

export interface LessonDetail {
  id: number;
  lessonId?: number;
  videoPlatform?: 'EMBED' | 'YOUTUBE_TAB' | 'DIRECT' | string;
  videoUrl?: string;
  videoUrlVi?: string | null;
  videoPlatformVi?: string | null;
  videoUrlEn?: string | null;
  videoPlatformEn?: string | null;
  videoUrlYt?: string | null;
  videoYtCredit?: string | null;
  defaultVideoTrack?: VideoTrackKey | string;
  sourceCodeUrl?: string;
  teachingNotes?: string;
}

export interface LessonDto {
  id: number;
  sectionId?: number;
  title: string;
  slug?: string;
  description?: string;
  /** undefined = thân bài chưa tải về (danh sách bài không kèm); null = bài không có chữ. */
  content?: string | null;
  /** Chỉ ở client: tải thân bài hỏng. */
  taiLoi?: boolean;
  lessonType: string;
  videoUrl?: string;
  videoDurationSeconds: number;
  /** Bài có video (đọc từ liên kết, không từ thời lượng — thời lượng 0 nghĩa là chưa biết). */
  coVideo?: boolean;
  /** Phần video tiếng Anh tự quay nằm trong `videoDurationSeconds` (vắng = 0). */
  giayTiengAnh?: number;
  /** Bài chỉ có video YouTube tham khảo — không vào tổng giờ của khoá. */
  chiThamKhao?: boolean;
  thumbnailUrl?: string;
  isFreePreview: boolean;
  isPublished: boolean;
  sortOrder: number;
  videoPlatform?: 'EMBED' | 'YOUTUBE_TAB' | 'DIRECT' | string;
  /** VN / EN / YT recordings of this lesson. Empty when the lesson has none.
   *  `videoUrl` above stays in sync with whichever track is the default. */
  videoTracks?: LessonVideoTrack[];
  defaultVideoTrack?: VideoTrackKey | null;
  /** Video giảng của bài này là của một bài đứng trước trong khoá. */
  videoChungVoi?: { id: number; title: string } | null;
  sourceCodeUrl?: string;
  teachingNotes?: string;
  detail?: LessonDetail;
  details?: LessonDetail;
  documents?: CourseDocument[];
  assignments?: Assignment[];
}

export interface CourseDocument {
  id: number;
  lessonId?: number;
  title: string;
  fileUrl: string;
  fileSizeBytes: number;
  fileType?: string;
  downloadCount: number;
  createdAt?: string;
}

/** Giờ video MÌNH LÀM (Việt + tiếng Anh tự quay), phần đã đo. Backend `services/course/thoiLuongVideo.ts`. */
export interface TongThoiLuong {
  giay: number;
  giayVi: number;
  giayEn: number;
  soVideo: number;
  soDaDo: number;
}

export interface CourseSection {
  id: number;
  title: string;
  description?: string;
  sortOrder: number;
  isLocked: boolean;
  lessonCount: number;
  totalDurationSeconds: number;
  lessons?: LessonDto[];
}

export interface Course {
  id: number;
  title: string;
  courseCode?: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  thumbnailUrl?: string;
  previewVideoUrl?: string;
  price: number;
  discountPrice?: number;
  discountExpiresAt?: string;
  level: string;
  language: string;
  academyType?: string;
  /** Chế độ ĐANG HIỆU LỰC: FREE | PRO | PAID | CODE. */
  accessType?: string;
  /** ISO — đang miễn phí có hạn tới lúc này. */
  mienPhiToi?: string | null;
  /** Khoá "Sắp ra mắt" — chỉ có khung, chưa học được. */
  comingSoon?: boolean;
  isFree: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  publishedAt?: string;
  totalDurationSeconds: number;
  /** Danh sách khoá: còn video chưa đo ⇒ ghi "hơn …". */
  thoiLuongThieu?: boolean;
  /** Trang khoá: tổng ghi tách Việt / Anh. Máy chủ cũ không có ⇒ undefined. */
  thoiLuong?: TongThoiLuong;
  totalLessons: number;
  totalStudents: number;
  totalReviews: number;
  avgRating: number;
  requirements?: string;
  whatYouLearn?: string;
  documentsNote?: string;
  startDate?: string;
  endDate?: string;
  status: 'DRAFT' | 'PUBLISHED' | string;
  createdAt: string;
  categoryId?: number;
  categoryName?: string;
  categorySlug?: string;
  instructorId?: number;
  instructorName?: string;
  instructorAvatar?: string;
  semesterId?: number;
  semesterName?: string;
  semesterCode?: string;
  semesterOrdinal?: number;
  /** Chương trình đào tạo /courses: kỳ 1–15 và thứ tự trong kỳ (null = chưa xếp). */
  loTrinhKy?: number | null;
  loTrinhThuTu?: number | null;
  semester?: Semester;
  sections?: CourseSection[];
  tags?: string[];
  isEnrolled?: boolean;
  isAdmin?: boolean;
  hasPaidAccess?: boolean;
  enrollmentProgress?: number;
  enrollmentSource?: string;
  enrollmentExpiresAt?: string;
  enrollmentDurationDays?: number;
  /** Chỉ `GET /courses/:slug?gon=1` (01/11/2026): khoá gồm những gì + cờ đang soạn. Máy chủ cũ không có ⇒ undefined. */
  baoGom?: BaoGomKhoa | null;
}

/** "Khoá học này gồm" — backend `src/services/khoaDaSoan.ts › tinhBaoGom`. */
export interface BaoGomKhoa {
  soChuong: number;
  soBai: number;
  soBaiDaSoan: number;
  /** Khoá mới có khung: dưới 20% bài đã soạn nội dung thật. */
  dangSoan: boolean;
  soQuiz: number;
  soBaiVideo: number;
  giayVideo: number;
  soBaiSlide: number;
  soBaiCodeLab: number;
  soDeFE: number;
  soDePE: number;
}

export interface Enrollment {
  id: number;
  userId?: number;
  courseId: number;
  courseTitle: string;
  courseSlug: string;
  courseThumbnail?: string;
  courseCode?: string;
  semesterName?: string;
  enrolledAt: string;
  expiresAt?: string;
  status: string;
  progressPercent: number;
  lastLessonId?: number;
  lastLessonSlug?: string | null;
  /** Song ngữ `EN|||VI` — in qua `pickLang`. */
  lastLessonTitle?: string;
  /** Giây đang dừng ở bài mở gần nhất (bài chưa xong). */
  lastPositionSeconds?: number;
  lastAccessedAt?: string;
  certificateId?: number;
  certificateNumber?: string;
}

export interface Certificate {
  id: number;
  certificateNumber: string;
  userId?: number;
  userName?: string;
  userEmail?: string;
  courseId: number;
  courseTitle: string;
  courseCode?: string;
  semesterName?: string;
  issuedAt?: string;
  createdAt?: string;
}

export interface CourseReview extends CoMuc {
  id: number;
  courseId?: number;
  userId?: number;
  userFullName: string;
  userAvatar?: string;
  rating: number;
  title?: string;
  content?: string;
  createdAt: string;
}

export interface LessonProgress {
  lessonId: number;
  isCompleted: boolean;
  watchTimeSeconds: number;
  lastPositionSeconds: number;
}

// === SHOP + E-COMMERCE TYPES ===

export type ProductCategory = 'Web Template' | 'Tools' | 'Software' | 'Accounts' | 'Ebook';

export type PriceRange = 'all' | 'under200' | '200to500' | 'above500';

export type SortOption = 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'popular';

export type ItemType = 'shop' | 'academy';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  thumbnail: string;
  /** Extra gallery images (URLs) beyond the thumbnail. */
  images?: string[];
  // Category NAME (dynamic — admin-managed shop categories). Kept as a free
  // string so newly-added categories (Sách, Tài liệu, …) flow through the
  // grid/filters instead of being coerced into a fixed enum.
  category: string;
  /** PHYSICAL | DIGITAL — drives shipping vs instant delivery. */
  productType?: string;
  /** Manual display order (admin-sortable; lower = first). */
  sortOrder?: number;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  /** Category-specific structured key-value pairs (e.g. Warranty Period, OS, Voltage) */
  specs?: ProductSpec[];
  /** Deployment / warranty instructions shown in Tab 3 */
  guidance?: string;
  isHot?: boolean;
  isNew?: boolean;
  stock: number;
  isFeatured?: boolean;
  soldCount?: number;
  createdAt?: string;
  tags?: string[];
  /** URL of the downloadable digital file (e.g. ebook, software zip) */
  fileUrl?: string;
  /** Digital deliverable text (account/key/guide) — admin views only. */
  digitalContent?: string;
}

// Unified cart item — works for both Shop products and Academy courses
export interface CartItem {
  id: string;           // unique cart item id (uuid)
  itemType: ItemType;   // 'shop' | 'academy'
  product: Product;     // used for shop items
  course?: Course;      // used for academy items
  quantity: number;
}

// Discount / Coupon code
export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT';
export type DiscountStatus = 'ACTIVE' | 'EXPIRED' | 'DEPLETED' | 'INACTIVE';

export interface DiscountCode {
  id: string;
  code: string;                  // e.g. "SUMMER20"
  description?: string;
  discountType: DiscountType;   // 'PERCENTAGE' | 'FIXED_AMOUNT'
  discountValue: number;         // e.g. 20 (=20%) or 50000 (=50,000 VND)
  maxUses: number;               // total uses allowed (e.g. 1 = one-time use)
  currentUses: number;           // how many times used so far
  minOrderValue?: number;        // minimum cart value to apply code
  maxDiscountAmount?: number;    // cap for percentage discounts (e.g. 100000 VND max)
  expiresAt?: string;            // ISO date string
  isActive: boolean;
  createdAt: string;
}

// User's record of having used a discount code
export interface DiscountUsage {
  discountCodeId: string;
  usedAt: string;
  orderId?: string;
}

// Order status
export type OrderStatus = 'Pending' | 'Completed' | 'Failed' | 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;             // unique order item id
  itemType: ItemType;     // 'shop' | 'academy'
  productId?: string;     // for shop items
  courseId?: number;      // for academy items
  name: string;
  thumbnail: string;
  price: number;          // price at time of purchase (after any product discount)
  quantity: number;       // always 1 for academy items
  category: string;       // category name or course category
}

export interface Order {
  id: string;                   // backend numeric ID for status updates
  orderCode?: string;           // display code (ORD-xxxxxx)
  items: OrderItem[];
  subtotal: number;              // before discount
  discountAmount: number;       // amount deducted by discount code
  discountCode?: string;        // code used
  total: number;                // final amount paid
  status: OrderStatus;
  buyerInfo: BuyerInfo;
  createdAt: string;            // ISO date
  completedAt?: string;         // ISO date when payment completed
}

export interface BuyerInfo {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
}

// === MUSIC TYPES ===

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  durationSeconds?: number;
  audioUrl: string;
  coverImage: string;
  localPath?: string;
  fileSize?: number;
  active?: boolean;
  createdAt?: string;
  /** Content bucket: 'NORMAL' (regular library) or 'REMIX' (DJ deck). */
  category?: string;
  /** Link YouTube gốc của bài đã rút về R2 — để nhận ra link dán vào ô tìm đã có trong thư viện. */
  publicId?: string;
  /** Người ĐANG XEM nghe bài này bằng gì — máy chủ quyết: tệp · trình phát YouTube · chưa có mã, phải tìm. */
  cachNghe?: 'tep' | 'youtube' | 'can-tim';
  /** Độ to và đỉnh đã đo, để đều âm lượng giữa các bài. */
  lufs?: number;
  dinhDb?: number;
  /** Nhạc giấy phép mở: hiện dòng ghi công ở trình phát. */
  giayPhep?: string;
  linkGiayPhep?: string;
  linkNguon?: string;
  /** Các khoá tâm trạng, cách nhau dấu phẩy. */
  tamTrang?: string;
  /** Ngôn ngữ bài hát chủ trang gán: vi, en, zh. */
  language?: string;
  /** Chỉ quản trị nhận ba trường này. */
  coQuyenPhat?: boolean;
  nguonQuyen?: string;
  hocBai?: boolean;
}

export interface Playlist {
  id: number;
  name: string;
  description?: string;
  coverUrl?: string;
  userId?: number;
  isPublic: boolean;
  user?: {
    id: number;
    username: string;
    avatarUrl?: string;
  };
  trackCount: number;
  tracks?: Array<{
    id: number;
    title: string;
    artist: string;
    audioUrl?: string | null;
    coverImage?: string | null;
    durationSeconds?: number | null;
    localPath?: string | null;
    createdAt?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistSummary {
  id: number;
  name: string;
  description?: string;
  coverUrl?: string;
  userId?: number;
  isPublic: boolean;
  user?: {
    id: number;
    username: string;
    avatarUrl?: string;
  };
  trackCount: number;
  tracks?: Array<{
    id: number;
    title: string;
    artist: string;
    coverImage?: string | null;
    durationSeconds?: number | null;
  }>;
  createdAt: string;
}

// === CONTENT CREATOR TYPES ===
// Phase 2 — content routes mounted at /api/v1/admin/content.
// These mirror the Prisma enums (see prisma/schema.prisma
// "Content creator" block) and shape the editor's save
// payload. Kept inline here rather than split into a
// separate module because the editor will touch them from
// many call sites — a one-stop import is easier to keep
// consistent.

// Mirrors the Prisma `content_type` enum exactly. The teaching
// formats exist because the studio's day job is recording Academy
// material — each one carries its own script template and
// checklist preset, so they are enum values, not tags.
export type ContentType =
 | 'VLOG'
 | 'AFFILIATE'
 | 'CODE_REVIEW'
 | 'REVIEW'
 | 'IDEA'
 | 'LECTURE'
 | 'EXAM_SOLVING'
 | 'EXERCISE'
 | 'PROJECT_BUILD'
 | 'TUTORIAL'
 | 'SHORTS'
 | 'LIVESTREAM'
 | 'OTHER';

/** Language a video is RECORDED in. Independent of the studio's
 *  interface language — an English lecture can be scripted while
 *  reading a Vietnamese UI. */
export type ScriptLang = 'VI' | 'EN';

/** How a script snapshot came to exist. See
 *  src/services/content.script.service.ts. */
export type ScriptVersionOrigin = 'MANUAL' | 'TEMPLATE' | 'RESTORE' | 'AUTO' | 'AI';

/** History row. `script` is absent from list responses (the
 *  sidebar only needs metadata) and present when a single version
 *  is fetched for preview or restore. */
export interface ContentScriptVersion {
 id: number;
 version: number;
 label: string | null;
 wordCount: number;
 origin: ScriptVersionOrigin;
 createdAt: string;
 script?: string;
}

/** A reusable script skeleton the user saved from their own work.
 *  Built-in templates are NOT of this shape — they live in
 *  lib/studio-templates.ts and carry no id. */
export interface ScriptTemplate {
 id: number;
 name: string;
 nameEn: string | null;
 description: string | null;
 descriptionEn: string | null;
 body: string;
 bodyEn: string | null;
 contentType: ContentType | null;
 tags: string[];
 useCount: number;
 order: number;
 createdAt: string;
 updatedAt: string;
}

/** Picker source for the "what is this video about?" panel. */
export interface AcademyCourseRef {
 id: number;
 slug: string;
 title: string;
 courseCode: string | null;
 academyType: string;
 semesterId: number | null;
}

export interface AcademyExamRef {
 id: number;
 courseId: number;
 kind: string;
 peType: string | null;
 code: string | null;
 titleEn: string;
 titleVi: string;
}

export interface AcademyRefs {
 courses: AcademyCourseRef[];
 exams: AcademyExamRef[];
}

/** One row of a source's outline — a course lesson or a project
 *  milestone, normalised to the same shape so the series generator
 *  does not branch on source type. */
export interface OutlineItem {
 key: string;
 /** Chapter title (course) or phase (project). */
 groupEn: string;
 groupVi: string;
 titleEn: string;
 titleVi: string;
 /** 1-based position across the WHOLE outline — becomes the
  *  episode number, so it is continuous across groups. */
 ordinal: number;
 /** VIDEO / QUIZ / MILESTONE — the picker hides quizzes by default. */
 kind: string;
}

export interface Outline {
 sourceType: 'course' | 'project';
 sourceSlug: string;
 sourceTitleEn: string;
 sourceTitleVi: string;
 suggestedSeries: string;
 items: OutlineItem[];
}

export interface BulkCreateResult {
 created: Array<{ id: number; title: string; episodeNumber: number | null }>;
 /** Titles left alone because they already exist in this series —
  *  re-running the generator to pick up newly added lessons is a
  *  normal thing to do, so it reports rather than fails. */
 skipped: string[];
}

export type ContentStatus =
 | 'IDEA'
 | 'SCRIPTING'
 | 'FILMING'
 | 'EDITING'
 | 'SCHEDULED'
 | 'PUBLISHED';

export type SceneType =
 | 'OPENING'
 | 'HOOK'
 | 'INTRO'
 | 'BODY'
 | 'BROLL'
 | 'CTA'
 | 'OUTRO';

export type ShotType = 'CLOSEUP' | 'MEDIUM' | 'WIDE' | 'POV' | 'OVERHEAD';

export type ContentPlatform = 'TIKTOK' | 'YOUTUBE' | 'FACEBOOK' | 'INSTAGRAM';

export type ChecklistPhase = 'PRE' | 'PRODUCTION' | 'POST' | 'PUBLISH';

/** Single checklist row under a content project. */
export interface ContentChecklistItem {
 id?: number;
 phase: ChecklistPhase;
 label: string;
 done: boolean;
 order: number;
}

/** Single platform post slot (caption, schedule, URL). */
export interface ContentPlatformPost {
 id?: number;
 platform: ContentPlatform;
 caption: string | null;
 hashtags: string[];
 scheduledTime: string | null;
 postUrl: string | null;
 isPublished: boolean;
 order: number;
}

/** Single affiliate / product placement row. */
export interface ContentAffiliateProduct {
 id?: number;
 name: string;
 url: string | null;
 discountCode: string | null;
 commissionPercent: number | null;
 revenue: number | null;
 notes: string | null;
 order: number;
}

 /** Single scene within a production day. */
export interface ContentScene {
 id?: number;
 sceneNumber: number;
 sceneType: SceneType;
 dialogue: string | null;
 voiceover: string | null;
 action: string | null;
 cameraAngle: string | null;
 shotType: ShotType | null;
 // Server schema: VarChar(300) — a single string. We
 // accept either a list (chip-style input) or a string
 // (free-form text) on the client; the API normalises.
 props: string | null;
 brollNotes: string | null;
 editingNotes: string | null;
 durationSeconds: number | null;
 storyboardImageUrl: string | null;
 order: number;
}

/** A production day = 1 filming session with N scenes. */
export interface ContentProductionDay {
 id?: number;
 dayNumber: number;
 date: string | null;
 location: string | null;
 notes: string | null;
 order: number;
 scenes: ContentScene[];
}

/** Post-publish metrics (1:1 with the project, optional). */
export interface ContentPerformance {
 id: number;
 contentProjectId: number;
 /** Free-form per-platform breakdown kept as JsonB on the server. */
 platformMetrics: Record<string, unknown> | null;
 /** Aggregated totals. Server uses `views/likes/comments/shares`
 * as flat columns on `content_performance`; we expose them
 * as `totalViews/totalLikes/...` on the client so the
 * editor speaks in "total" semantics. */
 totalViews: number;
 totalLikes: number;
 totalComments: number;
 totalShares: number;
 /** Click-through rate as a fraction (0..1) — render as %. */
 ctr: number | null;
 /** Average watch time in seconds. */
 watchTimeSec: number | null;
 /** Free-form "what worked / what didn't" notes. */
 lessonsLearned: string | null;
 createdAt: string;
 updatedAt: string;
}

/** Reference link attached to a content project (saved as JsonB). */
export interface ContentReferenceLink {
 label: string;
 url: string;
}

/**
 * What an Academy-bound video is *about*, plus how it is paced.
 *
 * Shared by the full project, the list summary and the create
 * payload so the three can never disagree about the field names —
 * the create modal writes exactly what the list renders.
 *
 * These are plain scalars server-side, not foreign keys: deleting
 * a course must not delete the video that teaches it. The `*Title`
 * fields are denormalised snapshots so a card stays readable
 * without a JOIN, and after the source row is renamed or removed.
 */
export interface ContentAcademyBinding {
 courseSlug: string | null;
 courseTitle: string | null;
 examId: number | null;
 examTitle: string | null;
 /** Free-form "which part" — "Chương 3 · Bài 2", "Lab 4", "Slot 7". */
 lessonRef: string | null;
 /** Slug of a /projects case study this video builds. */
 projectSlug: string | null;
 seriesName: string | null;
 episodeNumber: number | null;
 /** Planned runtime in seconds — drives the script word budget. */
 targetDurationSec: number | null;
 scriptLang: ScriptLang;
}

 /** Full project shape returned by GET /admin/content/projects/:id. */
export interface ContentProject extends ContentAcademyBinding {
 id: number;
 slug: string;
 title: string;
 concept: string | null;
 /** Phase 7: long-form script body (markdown-ish). */
 script: string | null;
 mainHook: string | null;
 thumbnailUrl: string | null;
 type: ContentType;
 status: ContentStatus;
 ideaDate: string | null;
 filmDate: string | null;
 publishDate: string | null;
 tags: string[];
 referenceLinks: ContentReferenceLink[] | null;
 days: ContentProductionDay[];
 // Note: the Prisma relation is named `affiliateProducts`
 // (so the JSON we get from the API uses that key) but
 // the data model is still "a list of products to plug /
 // review". We use the same field name on the wire.
 affiliateProducts: ContentAffiliateProduct[];
 platformPosts: ContentPlatformPost[];
 checklistItems: ContentChecklistItem[];
 performance: ContentPerformance | null;
 createdAt: string;
 updatedAt: string;
}

/** Light list-row shape returned by GET /admin/content/projects. */
export interface ContentProjectSummary extends ContentAcademyBinding {
 id: number;
 slug: string;
 title: string;
 type: ContentType;
 status: ContentStatus;
 thumbnailUrl: string | null;
 ideaDate: string | null;
 filmDate: string | null;
 publishDate: string | null;
 tags: string[];
 updatedAt: string;
 _count?: {
 days: number;
 affiliateProducts: number;
 platformPosts: number;
 checklistItems: number;
 };
}

/** Payload shape for POST /admin/content/projects.
 *  The Academy binding is Partial: the create modal sets whatever
 *  the user picked and omits the rest, and the server treats an
 *  absent key as "leave alone". */
export interface ContentProjectCreate extends Partial<ContentAcademyBinding> {
 title: string;
 type?: ContentType;
 status?: ContentStatus;
 concept?: string | null;
 script?: string | null;
 mainHook?: string | null;
 thumbnailUrl?: string | null;
 ideaDate?: string | null;
 filmDate?: string | null;
 publishDate?: string | null;
 tags?: string[];
 referenceLinks?: ContentReferenceLink[];
}

/** Payload shape for PUT /admin/content/projects/:id.
 * Every child list is the *full desired state* — the server
 * diffs against the DB and inserts/updates/deletes as
 * needed. The editor only needs to call this on every save.
 */
export interface ContentProjectUpdate extends Partial<ContentProjectCreate> {
 days?: ContentProductionDay[];
 affiliateProducts?: ContentAffiliateProduct[];
 platformPosts?: ContentPlatformPost[];
 checklistItems?: ContentChecklistItem[];
 // Phase 7: full performance payload (server upserts).
 performance?: ContentPerformance | null;
}

// === IDEA BANK TYPES (Phase 5) ===
// Lightweight capture model that lives separately from
// ContentProject so the /creator/ideas page can stay fast
// (no JOINs) and show a card-grid UX instead of the
// editor-shape.
export type IdeaStatus =
 | 'CAPTURED'
 | 'REFINED'
 | 'PROMOTED'
 | 'ARCHIVED';

export interface ContentIdea {
 id: number;
 title: string;
 hook: string | null;
 notes: string | null;
 /** 1-5 personal score. Null = unrated. */
 score: number | null;
 suggestedType: ContentType | null;
 status: IdeaStatus;
 /** When the idea was promoted, points back at the
 * resulting ContentProject (null until then). */
 promotedToProjectId: number | null;
 promotedAt: string | null;
 tags: string[];
 createdAt: string;
 updatedAt: string;
}

/** Query params for GET /admin/content/ideas. */
export interface IdeaListParams {
 status?: IdeaStatus;
 search?: string;
 tag?: string;
 take?: number;
 skip?: number;
}

/** Payload for POST /admin/content/ideas. */
export interface ContentIdeaCreate {
 title: string;
 hook?: string | null;
 notes?: string | null;
 score?: number | null;
 suggestedType?: ContentType | null;
 tags?: string[];
}

/** Payload for PATCH /admin/content/ideas/:id. Every
 * field optional. status transitions are server-
 * validated (e.g. you can't PROMOTE via this endpoint,
 * use POST /ideas/:id/promote). */
export interface ContentIdeaUpdate extends Partial<ContentIdeaCreate> {
 status?: IdeaStatus;
}

// === SOCIAL TYPES ===
export * from './social';

// ════════════════════════════════════════════════════════════
// NOTES — personal study notebooks (per-user)
// ════════════════════════════════════════════════════════════
export type NoteLinkType = 'WEB' | 'YOUTUBE' | 'OTHER';

export interface NoteSummary {
  id: number;
  title: string;
  sortOrder: number;
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  needsReview: boolean;
  deletedAt?: string | null;
  updatedAt: string;
  /** > 0 ⇒ trang Vở viết tay (iPad) đã có nét trên máy chủ. Backend cũ không gửi. */
  inkVersion?: number;
}

export interface NoteChapterTree {
  id: number;
  title: string;
  sortOrder: number;
  isPinned: boolean;
  notes: NoteSummary[];
}

export interface NoteSubjectTree {
  id: number;
  name: string;
  color: string | null;
  emoji: string | null;
  description: string | null;
  sortOrder: number;
  isPinned: boolean;
  chapters: NoteChapterTree[];
  notes: NoteSummary[]; // notes directly under the subject (no chapter)
}

export interface NoteRecent {
  id: number;
  title: string;
  subjectId: number;
  chapterId: number | null;
  updatedAt: string;
  isPinned: boolean;
}

export interface NotesTreeResponse {
  tree: NoteSubjectTree[];
  recent: NoteRecent[];
}

export interface NoteAttachment {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string | null;
  fileSizeBytes: number | null;
  sortOrder: number;
}

export interface NoteLink {
  id: number;
  label: string;
  url: string;
  type: NoteLinkType;
  thumbnailUrl: string | null;
  sortOrder: number;
}

export interface NoteVocabEntry {
  id: number;
  term: string;
  reading: string | null;
  meaning: string | null;
  example: string | null;
  sortOrder: number;
  // Phase 3b: review state. Older rows fetched from a pre-3b backend
  // may omit these — callers should treat them as unknown until they
  // appear (default to false/0/null).
  isKnown?: boolean;
  reviewCount?: number;
  knownStreak?: number;
  lastReviewedAt?: string | null;
}

/** One card in a flashcard deck (same shape as a vocab entry). */
export type Flashcard = NoteVocabEntry;

/** Compact deck summary shown above the review UI. */
export interface FlashcardDeckSummary {
  total: number;
  known: number;
  reviewed: number;
}

export interface FlashcardDeck {
  cards: Flashcard[];
  summary: FlashcardDeckSummary;
}

export interface NoteFull {
  id: number;
  subjectId: number;
  chapterId: number | null;
  title: string;
  contentJson: Record<string, unknown> | null;
  contentHtml: string | null;
  tags: string[];
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  needsReview: boolean;
  reviewDate: string | null;
  deletedAt: string | null;
  version: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  attachments: NoteAttachment[];
  links: NoteLink[];
  vocabEntries: NoteVocabEntry[];
  /** Trang Vở viết tay (iPad). `inkPreviewUrl` do máy chủ dựng sẵn (CDN). */
  inkVersion?: number;
  inkUpdatedAt?: string | null;
  inkPreviewUrl?: string | null;
  /** Chữ iPad đọc được trên trang (Vision) — chỉ để tìm kiếm. */
  inkText?: string | null;
  /** Token link chỉ-xem (`/vo/xem/<token>`), `null` = chưa chia sẻ. */
  inkShareToken?: string | null;
}

export type NoteVersionOrigin = 'INITIAL' | 'AUTO_SAVE' | 'MANUAL' | 'BEFORE_RESTORE' | 'RESTORE';

/** Who wrote the snapshot — on a shared page this may be a collaborator. */
export interface NoteVersionAuthor {
  id: number;
  username: string;
  displayName: string | null;
  fullName: string | null;
  avatarUrl: string | null;
}

export interface NoteVersionSummary {
  id: number;
  version: number;
  title: string;
  origin: NoteVersionOrigin;
  createdAt: string;
  user: NoteVersionAuthor;
}

export interface NoteVersionFull extends NoteVersionSummary {
  noteId: number;
  userId: number;
  contentJson: Record<string, unknown> | null;
  contentHtml: string | null;
  tags: string[];
}

// Phase 2 — subject detail + search
export interface NoteSubjectFull {
  id: number;
  name: string;
  color: string | null;
  emoji: string | null;
  description: string | null;
  sortOrder: number;
  isPinned: boolean;
  attachments: NoteAttachment[];
  links: NoteLink[];
}

export interface NoteSearchResult {
  id: number;
  title: string;
  subjectId: number;
  chapterId: number | null;
  tags: string[];
  updatedAt: string;
  snippet: string;
}

// ─── Notes Tab System (Phase 5) ──────────────────────────────────
// Tab types for the Notion-style multi-tab interface
export type NoteTabType = 'note' | 'subject';

export interface NoteTab {
  id: string; // unique tab identifier (e.g., "note-123" or "subject-456")
  type: NoteTabType;
  entityId: number; // note id or subject id
  title: string;
  emoji?: string | null;
  color?: string | null;
}

// ─── Chương trình đào tạo /courses (GET /courses/chuong-trinh) ─────────────
/** Một khoá trong chương trình — bản gọn (không có `sections`). Tên/mô tả có thể dạng "EN|||VI" ⇒ dùng pickLang. */
export interface MonChuongTrinh {
  id: number;
  slug: string;
  title: string;
  courseCode: string | null;
  shortDescription: string | null;
  thumbnailUrl: string | null;
  price: number;
  discountPrice: number | null;
  isFree: boolean;
  level: string;
  language: string;
  totalLessons: number;
  totalDurationSeconds: number;
  /** Còn video chưa đo ⇒ thẻ ghi "hơn …". */
  thoiLuongThieu?: boolean;
  totalStudents: number;
  avgRating: number;
  totalReviews: number;
  categoryName: string | null;
  categorySlug: string | null;
  loTrinhKy: number | null;
  loTrinhThuTu: number | null;
  isEnrolled: boolean;
  /** % bài đã xong — chỉ có khi đăng nhập và đã ghi danh, còn lại null. */
  progress: number | null;
  /** Khoá "Sắp ra mắt" (status COMING_SOON): chỉ có khung, chưa học/mua được. */
  sapRaMat?: boolean;
  /** Khoá học được nhưng mới có khung (dưới 20% bài đã soạn) — nhãn "Đang soạn". Máy chủ cũ không có ⇒ undefined. */
  dangSoan?: boolean;
  /** Chỉ khoá sắp ra mắt: số phần (chương, gồm Mục 0) và số bài trong khung. */
  soChuongDuKien?: number;
  soBaiDuKien?: number;
}

/** Một nhóm môn tự chọn sắp ra mắt (Mobile · Kiến trúc & Backend · AI · Nghề nghiệp · Môn khác). */
export interface NhomSapRaMat {
  ma: string;
  ten: string;
  tenEn: string;
  mon: MonChuongTrinh[];
}

export interface KyChuongTrinh {
  so: number;
  nam: number;
  ten: string;
  tenEn: string;
  moTa: string;
  moTaEn: string;
  mon: MonChuongTrinh[];
}

export interface NamChuongTrinh {
  so: number;
  ten: string;
  tenEn: string;
  moTa: string;
  moTaEn: string;
  ky: KyChuongTrinh[];
}

export interface ChuongTrinhDaoTao {
  nam: NamChuongTrinh[];
  /** Khoá xuất bản chưa gán kỳ — mục "Khoá mới". */
  chuaXep: MonChuongTrinh[];
  /** Môn tự chọn sắp ra mắt, theo nhóm. Máy chủ cũ không có trường này ⇒ coi như rỗng. */
  sapRaMat?: NhomSapRaMat[];
  tong: { khoa: number; bai: number; gio: number; sapRaMat?: number };
}
