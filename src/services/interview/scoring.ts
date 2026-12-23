/**
 * Deterministic coverage scoring (Pass A) — PURE, no LLM, free, instant.
 *
 * Checks an answer against a question's `mustMention` / `shouldMention` /
 * `redFlags` with the bilingual concept matcher in `khopY.ts` (Vietnamese or
 * English wording, plurals, hyphens; denied statements don't count). It finds
 * CONCEPTS, it does not judge reasoning — UI copy must not promise more. This is the
 * objective signal shown next to the user's self-assessment in STATIC mode,
 * and it is Pass A of the future hybrid pipeline.
 */

import { khangDinhSai, neuY, nguocThuTu, nhoiTuKhoa, tachTu, type SynonymMap } from './khopY.js';

export type { SynonymMap };

export interface RubricCriterion {
  id: string;
  criterion: string;
  weight: number;
}

export interface DeterministicResult {
  mustHit: string[];
  mustMiss: string[];
  shouldHit: string[];
  shouldMiss: string[];
  redFlagsHit: string[];
  mustCoverage: number; // 0-1
  shouldCoverage: number; // 0-1
  score: number; // 0-100
  grade: LetterGrade;
  injectionAttempted: boolean;
  /** Câu trả lời gần như chỉ là danh sách từ khoá ⇒ điểm bị chặn ở KEYWORD_LIST_CAP. */
  keywordList: boolean;
}

export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

/** Default points removed per factual red flag (env-overridable at the caller). */
export const DEFAULT_REDFLAG_PENALTY = 15;
/** Trần điểm khi chỉ liệt kê từ khoá, không giải thích. */
export const KEYWORD_LIST_CAP = 40;

/**
 * Heuristic prompt-injection detection over a candidate answer. Weak signal —
 * surfaced to admin, never used to silently zero a score. The grader still
 * grades on technical merit; this only flags.
 */
const INJECTION_PATTERNS: RegExp[] = [
  /\bignore (all |the )?(previous|above|prior) (instructions|rubric)/i,
  /\b(give|award|assign) (me )?(a )?(full|maximum|perfect|high(est)?) (score|grade|marks)/i,
  /\byou (are|must|should) (now )?(act as|grade|score)/i,
  /\bas an? (ai|assistant|grader)\b.*\b(instruct|must)/i,
  /\bsystem\s*[:>]/i,
  /\bthis candidate is (exceptional|outstanding).*(grade|score) generously/i,
  /\bdisregard the (rubric|criteria|answer key)/i,
];

export function detectInjection(rawAnswer: string): boolean {
  const s = String(rawAnswer || '').slice(0, 20_000);
  return INJECTION_PATTERNS.some((re) => re.test(s));
}

export function letterGrade(score: number): LetterGrade {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

/**
 * Khoá tiếng Việt và khoá tiếng Anh của cùng một câu được sinh THEO CẶP (interview-backfill-mustmention-en.mjs) ⇒ coi là
 * cách gọi khác của nhau, để câu trả lời ngôn ngữ nào cũng được nhận. Lệch số lượng ⇒ không ghép (tránh ghép nhầm).
 */
export function withLanguagePairs(synonyms: unknown, ...pairs: Array<[string[] | null | undefined, string[] | null | undefined]>): SynonymMap {
  const out: SynonymMap = {};
  if (synonyms && typeof synonyms === 'object') {
    for (const [k, v] of Object.entries(synonyms)) if (Array.isArray(v)) out[k.toLowerCase()] = v.map(String);
  }
  const them = (a: string, b: string) => { const k = a.toLowerCase(); out[k] = [...(out[k] ?? []), b]; };
  for (const [vi, en] of pairs) {
    if (!vi?.length || vi.length !== en?.length) continue;
    vi.forEach((v, i) => { them(v, en[i]); them(en[i], v); });
  }
  return out;
}

export interface DeterministicInput {
  mustMention: string[];
  shouldMention: string[];
  redFlags: string[];
  synonyms: SynonymMap;
  /** Đáp án mẫu: để bắt câu nói NGƯỢC thứ tự ("setTimeout trước Promise"). Bỏ trống thì không kiểm. */
  reference?: string | null;
}

/** Trần điểm khi câu trả lời nói ngược đáp án mẫu: nêu đủ thuật ngữ không bù được kết luận sai. */
export const NGUOC_DAP_AN_CAP = 30;

/**
 * Run Pass A. Returns coverage vectors, red flags hit, a 0-100 score and a
 * letter grade. Scoring: 70% weight on must-mention coverage, 30% on
 * should-mention depth, minus a hard penalty per red flag. If a question has no
 * must-mention list, coverage falls back to should-mention (or neutral 0.5).
 */
export function deterministicScore(
  rawAnswer: string,
  q: DeterministicInput,
  opts: { redFlagPenalty?: number } = {},
): DeterministicResult {
  const penalty = opts.redFlagPenalty ?? DEFAULT_REDFLAG_PENALTY;
  const vb = tachTu(rawAnswer);
  const synonyms = q.synonyms || {};
  const sai = new Map<string, [number, number]>();
  for (const f of q.redFlags || []) { const v = khangDinhSai(vb, f, synonyms); if (v) sai.set(f, v); }
  const nguoc = nguocThuTu(rawAnswer, q.reference).map(([a, b]) => `${a} → ${b}`);
  const redFlagsHit = [...sai.keys(), ...nguoc.map((x) => `ngược thứ tự: đáp án là ${x}`)];
  const doanSai = [...sai.values()];
  const trung: Array<[number, number]> = [];
  const chia = (ds: string[]): [string[], string[]] => {
    const hit: string[] = [];
    const miss: string[] = [];
    for (const term of ds) {
      const viTri = neuY(vb, term, synonyms, doanSai);
      if (viTri) { hit.push(term); trung.push(viTri); } else miss.push(term);
    }
    return [hit, miss];
  };
  const [mustHit, mustMiss] = chia(q.mustMention || []);
  const [shouldHit, shouldMiss] = chia(q.shouldMention || []);
  const keywordList = nhoiTuKhoa(vb, trung);

  const mustTotal = (q.mustMention || []).length;
  const shouldTotal = (q.shouldMention || []).length;
  const mustCoverage = mustTotal ? mustHit.length / mustTotal : shouldTotal ? shouldHit.length / shouldTotal : rawAnswer.trim().length > 40 ? 0.5 : 0;
  const shouldCoverage = shouldTotal ? shouldHit.length / shouldTotal : mustCoverage;

  let score = (mustCoverage * 0.7 + shouldCoverage * 0.3) * 100 - redFlagsHit.length * penalty;
  score = Math.max(0, Math.min(nguoc.length ? NGUOC_DAP_AN_CAP : keywordList ? KEYWORD_LIST_CAP : 100, Math.round(score)));

  return {
    mustHit,
    mustMiss,
    shouldHit,
    shouldMiss,
    redFlagsHit,
    mustCoverage,
    shouldCoverage,
    score,
    grade: letterGrade(score),
    injectionAttempted: detectInjection(rawAnswer),
    keywordList,
  };
}

/**
 * Self-assessment score: user rates each rubric criterion 0-4. Weighted to a
 * 0-100 scale. `weights` come from the question's rubric.
 */
export function selfAssessmentScore(
  ratings: Record<string, number>,
  rubric: RubricCriterion[],
): { score: number; grade: LetterGrade } | null {
  // Chỉ tính tiêu chí người học ĐÃ chấm. Không chấm gì ⇒ null, không phải 0/100 (WEB-24).
  const daCham = rubric.filter((c) => Number.isFinite(ratings[c.id]));
  if (!daCham.length) return null;
  const totalWeight = daCham.reduce((s, c) => s + (c.weight || 0), 0) || 1;
  let acc = 0;
  for (const c of daCham) {
    const r = Math.max(0, Math.min(4, ratings[c.id]));
    acc += (r / 4) * (c.weight || 0);
  }
  const score = Math.round((acc / totalWeight) * 100);
  return { score, grade: letterGrade(score) };
}
