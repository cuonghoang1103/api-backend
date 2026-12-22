/** Interview Simulator — shared frontend types (STATIC phase). */

export type InterviewLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD' | 'PRINCIPAL';
export type InterviewQuestionType = 'CONCEPTUAL' | 'CODING' | 'SYSTEM_DESIGN' | 'BEHAVIORAL' | 'SCENARIO' | 'MCQ';
export type InterviewLanguage = 'VI' | 'EN';

export const LEVELS: InterviewLevel[] = ['INTERN', 'FRESHER', 'JUNIOR', 'MID', 'SENIOR', 'LEAD', 'PRINCIPAL'];

export interface RubricCriterion {
  id: string;
  criterion: string;
  weight: number;
}

export interface TaxonomyTopic {
  id: number;
  slug: string;
  name: string;
  nameVi?: string | null;
  weight: number;
  /** PUBLISHED questions in this topic (for deep-dive selection). */
  questionCount?: number;
}
export interface TaxonomyTrack {
  id: number;
  slug: string;
  name: string;
  nameVi?: string | null;
  topics: TaxonomyTopic[];
  /** PUBLISHED questions backing this track (0 = admin must AI-generate first). */
  questionCount?: number;
}
export interface TaxonomyDomain {
  id: number;
  slug: string;
  name: string;
  nameVi?: string | null;
  tracks: TaxonomyTrack[];
}
export interface CompanyProfile {
  id: number;
  slug: string;
  name: string;
  styleDescriptor: string;
  rigor: number;
}
export interface TaxonomyResponse {
  domains: TaxonomyDomain[];
  companyProfiles: CompanyProfile[];
  aiAvailable?: boolean; // Phase 4: backend has an LLM key + kill switch off
  aiAllowed?: boolean; // Pro gating: THIS user may use AI grading (Pro/admin)
}

export type EngineMode = 'STATIC' | 'HYBRID' | 'FULL_AI';

export interface AiCriterion {
  id: string;
  score: number; // 0-4
  evidence: string | null;
  whatWasMissing?: string;
}
export interface AiEvaluation {
  criteria: AiCriterion[];
  injectionAttempted: boolean;
  summary: string;
  aiScore: number;
  finalScore: number;
  letterGrade: string;
  disagreement: number;
  needsReview: boolean;
}

export interface PublicTurn {
  order: number;
  questionText: string;
  type: InterviewQuestionType;
  /** Phase 8 project interview: 1 = knowledge/theory round, 2 = coding/project round. */
  round?: 1 | 2;
  mcqOptions?: { id: string; text: string }[];
  answered: boolean;
  userAnswer: string | null;
  referenceAnswer: string | null;
  rubric: RubricCriterion[] | null;
}

export interface SessionCreateResponse {
  id: number;
  trackName: string;
  level: InterviewLevel;
  language: InterviewLanguage;
  engineMode: string;
  total: number;
  generating?: boolean;
  turns: PublicTurn[];
}

export interface SessionState {
  id: number;
  status: string;
  trackName: string;
  level: InterviewLevel;
  language: InterviewLanguage;
  engineMode: string;
  focusedMode: boolean;
  companyStyle: string | null;
  total: number;
  hasReport: boolean;
  sttProvider?: 'browser' | 'groq';
  /** Whether AI is usable right now (key + kill-switch + circuit breaker). */
  aiAvailable?: boolean;
  /** Phase 8/3: AI questions are still generating in the background (poll). */
  generating?: boolean;
  /** Background generation failed. */
  genError?: boolean;
  turns: PublicTurn[];
}

export interface DeterministicResult {
  mustHit: string[];
  mustMiss: string[];
  shouldHit: string[];
  shouldMiss: string[];
  redFlagsHit: string[];
  /** null khi câu chỉ được dò từ (không phải điểm). */
  score: number | null;
  grade: string | null;
  injectionAttempted: boolean;
  // False when the keyword pass can't be trusted for this answer's language
  // (e.g. an English answer against a question that only has Vietnamese keys).
  // The UI hides the misleading objective score and defers to the AI grade.
  reliable?: boolean;
  /** Gần như chỉ liệt kê từ khoá ⇒ điểm bị chặn ở 40. */
  keywordList?: boolean;
}

export interface SubmitAnswerResponse {
  order: number;
  type: string;
  referenceAnswer: string | null;
  rubric?: RubricCriterion[];
  deterministic?: DeterministicResult;
  injectionAttempted?: boolean;
  autoAdvance: boolean;
  // MCQ
  correct?: boolean;
  correctOptionId?: string | null;
  score?: number;
  // Phase 4 (HYBRID/FULL_AI)
  aiEvaluation?: AiEvaluation | null;
  downgraded?: boolean;
}

export interface SelfAssessResponse {
  order: number;
  self: { score: number; grade: string };
  deterministic: number | null;
  next: number | null;
}

export interface TopicBreakdown {
  topicId: number;
  topic: string;
  avgScore: number;
  questions: number;
  redFlags: number;
}
export interface ScoreBreakdown {
  byTopic: TopicBreakdown[];
  self: number | null;
  deterministic: number;
  divergence: number | null;
  redFlagTotal: number;
  answered: number;
  total: number;
}
export interface KnowledgeSource {
  documentId: number;
  title: string;
  headingPath: string | null;
  sourceUrl?: string | null;
}
export interface SuggestedResource {
  topicId: number;
  topic: string;
  note: string;
  sources?: KnowledgeSource[]; // Phase 6: KB docs covering this topic (source-traceable)
}

export interface InterviewReport {
  id: number;
  sessionId: number;
  overallScore: number | null;
  letterGrade: string | null;
  scoreBreakdown: ScoreBreakdown;
  strengths: string[];
  weaknesses: string[];
  actionableAdvice: string | null;
  suggestedResources: SuggestedResource[] | null;
  hireRecommendation: string | null;
}

export interface StoredTurnScore {
  deterministic: number | null;
  self: number | null;
  divergence: number | null;
  grade: string;
  final?: number | null; // AI combined score (HYBRID/FULL_AI turns)
  // Chi tiết AI chấm — chỉ hiện ở báo cáo (WEB-28), backend lưu sẵn trong turnScore.
  summary?: string;
  criteria?: AiCriterion[];
}
export interface StoredSelfScore {
  ratings?: Record<string, number>;
  score: number;
  grade: string;
}

export interface ReportTurn {
  order: number;
  topic: string | null;
  questionText: string;
  userAnswer: string | null;
  /** Trắc nghiệm: chọn đúng không + nội dung phương án đúng (chỉ có trong báo cáo). */
  mcq?: { correct: boolean; correctText: string | null } | null;
  referenceAnswer: string | null;
  rubric: RubricCriterion[];
  deterministicScore: DeterministicResult | null;
  selfScore: StoredSelfScore | null;
  turnScore: StoredTurnScore | null;
  needsReview: boolean;
  injectionAttempted: boolean;
}
export interface ReportResponse {
  kieuDiem?: 'CHAM' | 'PHU_Y';
  /** Trung bình câu người học tự chấm; null = chưa tự chấm câu nào. */
  diemTuCham?: number | null;
  report: InterviewReport;
  turns: ReportTurn[];
  language?: InterviewLanguage;
}

export interface HistoryItem {
  id: number;
  track: string;
  level: string;
  status: string;
  engineMode: string;
  createdAt: string;
  overallScore: number | null;
  letterGrade: string | null;
  /** PHU_Y: AI không chấm, máy chỉ dò từ ⇒ không có điểm của máy. */
  kieuDiem?: 'CHAM' | 'PHU_Y';
  diemTuCham?: number | null;
}

// ── Phase 3: spaced-repetition drill ──
export type MasteryLevel = 'UNSEEN' | 'SHAKY' | 'LEARNING' | 'SOLID' | 'MASTERED';

export interface DrillCard {
  cardId: number;
  concept: string | null;
  topic: string | null;
  masteryLevel: MasteryLevel;
  variantGap: boolean;
  question: {
    id: number;
    type: InterviewQuestionType;
    body: string;
    referenceAnswer: string | null;
    rubric: RubricCriterion[];
  };
}
export interface DrillResponse {
  totalDue: number;
  cards: DrillCard[];
}
export interface GradeCardResponse {
  cardId: number;
  quality: number;
  deterministic: DeterministicResult | null;
  dueAt: string;
  intervalDays: number;
  masteryLevel: MasteryLevel;
  remaining: number;
}
export interface MasteryTopic {
  topicId: number;
  topic: string;
  total: number;
  due: number;
  byMastery: Record<MasteryLevel, number>;
}
export interface MasteryResponse {
  totalCards: number;
  totalDue: number;
  topics: MasteryTopic[];
}

export interface CreateSessionBody {
  trackId: number;
  level: InterviewLevel;
  companyProfileId?: number | null;
  language?: InterviewLanguage;
  numQuestions?: number;
  focusedMode?: boolean;
  engineMode?: EngineMode;
  /** Phase 3: paste a CV and/or JD → AI generates personalized questions (Pro). */
  cv?: string;
  jd?: string;
  /** Multi-select: combine several positions into one session. */
  trackIds?: number[];
  /** Phase F: deep-dive on specific topics only (e.g. just OOP). Empty = all. */
  topicIds?: number[];
  /** Phase 8: a project .md → AI generates a 2-round project interview (Opus, Pro). */
  projectMd?: string;
}

/** Client-collected integrity signals (non-invasive, informational). */
export interface IntegritySignals {
  pastes?: number;
  pastedChars?: number;
  tabBlurMs?: number;
  typedChars?: number;
  elapsedMs?: number;
}
