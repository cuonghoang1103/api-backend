/**
 * Exam Room — PE (Practical Exam) grading.
 *
 * Three graders, all going through ONE door — `exam/aiChamCong.ts › goiChamThi`
 * (24/10/2026: always graded by Claude — rambo Opus 5 → official Anthropic
 * Sonnet 5.5 → modelapi gpt-6-sol, auto-switching within the same call):
 *   • gradeCode    — student uploads a .zip of source files → AI grades against
 *                    the author's reference solution + expected output + rubric.
 *   • gradeWrite   — English essay graded by rubric.
 *   • gradeSpeaking— audio → Groq Whisper transcript → AI grades content +
 *                    pronunciation (STT-aware, like My Language but exam-scoped).
 *
 * Feedback strings come back bilingual as "EN|||VI" so the client's EN/VN
 * toggle works everywhere. Every grader degrades to a graceful error (never a
 * hang) when AI is off, and returns a normalized 0..points score.
 */
import { RE_THE_HTML } from '../utils/boTheHtml.js';
import AdmZip from 'adm-zip';
import { isAiAvailable, aiOffReason, extractJson, checkTokenQuota } from './interview/llm/index.js';
import { goiChamThi } from './exam/aiChamCong.js';
import { transcribeWithGroq } from './interview/voice/stt.js';
import { AppError } from '../middleware/errorHandler.js';

function ensureAi() {
  if (!isAiAvailable('interview')) {
    const reason = aiOffReason('interview');
    throw new AppError(
      reason === 'circuit'
        ? 'AI đang tạm nghỉ sau lỗi cổng; thử lại sau ít phút.'
        : reason === 'static'
          ? 'AI đang tắt trên máy chủ này.'
          : 'AI chưa được cấu hình trên máy chủ này.',
      503,
    );
  }
}

export interface PeGradeResult {
  score: number;          // 0..question.points
  maxScore: number;       // question.points
  percent: number;        // 0..100
  verdict: 'excellent' | 'good' | 'pass' | 'weak' | 'fail';
  summary: string;        // "EN|||VI"
  criteria: Array<{ id: string; name: string; score: number; maxScore: number; comment: string }>;
  suggestions: string[];  // each "EN|||VI"
  // Extras
  transcript?: string;    // speaking
}

// ── Shared JSON grade schema parsing ──────────────────────────────────
interface RawGrade {
  score?: number; // 0..100
  verdict?: string;
  summary?: string;
  criteria?: Array<{ id?: string; name?: string; score?: number; maxScore?: number; comment?: string }>;
  suggestions?: string[];
}

const GRADE_JSON_SPEC =
  'Return ONLY a minified JSON object (no prose, no code fences): ' +
  '{"score": number (0-100), "verdict": "excellent"|"good"|"pass"|"weak"|"fail", ' +
  '"summary": string, "criteria": [{"id": string, "name": string, "score": number, "maxScore": number, "comment": string}], ' +
  '"suggestions": [string]}. ' +
  'EVERY human-readable string ("summary", each "name"/"comment", each suggestion) MUST be bilingual in the exact form "English text|||Tiếng Việt" — English first, then three pipes, then Vietnamese. Keep each concise but concrete.';

function verdictFromPercent(p: number): PeGradeResult['verdict'] {
  if (p >= 90) return 'excellent';
  if (p >= 75) return 'good';
  if (p >= 50) return 'pass';
  if (p >= 30) return 'weak';
  return 'fail';
}

function normalizeGrade(raw: RawGrade, points: number): Omit<PeGradeResult, 'transcript'> {
  const pct = Math.max(0, Math.min(100, Number(raw.score) || 0));
  const score = Math.round((pct / 100) * points * 100) / 100;
  const criteria = Array.isArray(raw.criteria)
    ? raw.criteria.slice(0, 12).map((c, i) => ({
        id: String(c.id ?? `c${i + 1}`),
        name: String(c.name ?? `Criterion ${i + 1}`),
        score: Math.max(0, Number(c.score) || 0),
        maxScore: Math.max(1, Number(c.maxScore) || 4),
        comment: String(c.comment ?? ''),
      }))
    : [];
  const suggestions = Array.isArray(raw.suggestions) ? raw.suggestions.slice(0, 8).map(String) : [];
  const verdict = (['excellent', 'good', 'pass', 'weak', 'fail'] as const).includes(raw.verdict as never)
    ? (raw.verdict as PeGradeResult['verdict'])
    : verdictFromPercent(pct);
  return { score, maxScore: points, percent: pct, verdict, summary: String(raw.summary ?? ''), criteria, suggestions };
}

async function callGrader(userId: number, system: string, user: string): Promise<RawGrade> {
  const first = await goiChamThi({
    system,
    messages: [{ role: 'user', content: user }],
    maxTokens: 2200, userId, maxRetries: 1, timeoutMs: 45_000,
  });
  try {
    return extractJson<RawGrade>(first.text);
  } catch {
    const retry = await goiChamThi({
      system,
      messages: [
        { role: 'user', content: user },
        { role: 'assistant', content: first.text },
        { role: 'user', content: 'Your previous output was not valid JSON. Return ONLY the JSON object — no prose, no code fences.' },
      ],
      maxTokens: 2200, userId, maxRetries: 0, timeoutMs: 30_000,
    });
    return extractJson<RawGrade>(retry.text);
  }
}

// Diagram (Context/Use-Case/ERD) grading needs a model that actually SEES the
// image. Every bậc of `goiChamThi` does: Claude on rambo and on the official
// Anthropic gateway natively, and the last fallback is forced to `gpt-6-sol`
// (the only modelapi GPT measured to really see images) whenever the turn
// carries an image. The door still goes through the same budget / quota /
// cost-log gates (`checkBudget()` + `InterviewLLMCallLog`), and never routes
// to the home machine (text-only Qwen would hallucinate the diagram).
async function callGraderVision(
  userId: number, system: string, userText: string, image: { data: string; mediaType: string },
): Promise<RawGrade> {
  const imageBlock = { type: 'image' as const, source: { type: 'base64' as const, media_type: image.mediaType, data: image.data } };
  const first = await goiChamThi({
    system,
    // images before text — Anthropic's (and this gateway's) recommended order
    messages: [{ role: 'user', content: [imageBlock, { type: 'text', text: userText }] }],
    maxTokens: 2200, userId, maxRetries: 1, timeoutMs: 60_000,
  });
  try {
    return extractJson<RawGrade>(first.text);
  } catch {
    const retry = await goiChamThi({
      system,
      messages: [
        { role: 'user', content: [imageBlock, { type: 'text', text: userText }] },
        { role: 'assistant', content: first.text },
        { role: 'user', content: 'Your previous output was not valid JSON. Return ONLY the JSON object — no prose, no code fences.' },
      ],
      maxTokens: 2200, userId, maxRetries: 0, timeoutMs: 45_000,
    });
    return extractJson<RawGrade>(retry.text);
  }
}

// ── 1) CODE — unzip + grade ───────────────────────────────────────────
/** Extract text source files from an uploaded zip (skips binaries, caps size). */
export function extractCodeFromZip(buffer: Buffer): { files: Array<{ name: string; content: string }>; combined: string } {
  let zip: AdmZip;
  try {
    zip = new AdmZip(buffer);
  } catch {
    throw new AppError('File .zip không đọc được. Hãy nén lại và thử lần nữa.', 400);
  }
  const TEXT_EXT = /\.(c|h|cpp|cc|hpp|cs|java|py|js|jsx|ts|tsx|go|rb|php|sql|txt|md|html|css|kt|swift|rs|dart|m|scala)$/i;
  const files: Array<{ name: string; content: string }> = [];
  let total = 0;
  const MAX_TOTAL = 60_000; // chars — keeps the prompt bounded
  for (const entry of zip.getEntries()) {
    if (entry.isDirectory) continue;
    const name = entry.entryName;
    if (/(^|\/)(__MACOSX|\.git)\//.test(name) || /(^|\/)\._/.test(name)) continue;
    if (!TEXT_EXT.test(name)) continue;
    if (total >= MAX_TOTAL) break;
    let content = '';
    try {
      content = entry.getData().toString('utf8');
    } catch {
      continue;
    }
    if (content.length > 20_000) content = content.slice(0, 20_000) + '\n/* …truncated… */';
    total += content.length;
    files.push({ name, content });
  }
  if (!files.length) throw new AppError('Không tìm thấy file mã nguồn trong .zip (chỉ nhận .c/.java/.py/.js…).', 400);
  const combined = files.map((f) => `===== FILE: ${f.name} =====\n${f.content}`).join('\n\n');
  return { files, combined };
}

export async function gradeCode(params: {
  userId: number;
  points: number;
  prompt: string;
  language: string | null;
  expectedOutput: string | null;
  sampleSolution: string | null;
  rubric: unknown;
  submittedCode: string;
}): Promise<PeGradeResult> {
  ensureAi();
  if (!(await checkTokenQuota(params.userId))) throw new AppError('Bạn đã đạt giới hạn AI trong ngày. Thử lại vào ngày mai nhé.', 429);
  const system =
    'You are a strict but fair FPTU practical-exam (PE) code grader. You are given a programming problem, an optional reference solution, the expected console I/O, an optional rubric, and the student\'s submitted source code. ' +
    'Judge CORRECTNESS first (does it solve the problem and match the expected output/behaviour?), then code quality, edge cases, and adherence to the requirements. Be concrete: cite what works and what fails. ' +
    GRADE_JSON_SPEC;
  const rubricText = Array.isArray(params.rubric) && params.rubric.length
    ? `\n\nRUBRIC:\n${(params.rubric as Array<{ id?: string; criterion?: string; weight?: number }>).map((c) => `- ${c.id ?? ''} (weight ${c.weight ?? 1}): ${c.criterion ?? ''}`).join('\n')}`
    : '';
  const user = [
    `LANGUAGE: ${params.language || 'unspecified'}`,
    `PROBLEM:\n${params.prompt}`,
    params.expectedOutput ? `EXPECTED OUTPUT / EXAMPLE I/O:\n${params.expectedOutput}` : '',
    params.sampleSolution ? `REFERENCE SOLUTION (author):\n${params.sampleSolution}` : '',
    rubricText,
    `STUDENT SUBMISSION:\n${params.submittedCode}`,
    'Grade now.',
  ].filter(Boolean).join('\n\n');
  const raw = await callGrader(params.userId, system, user);
  return normalizeGrade(raw, params.points);
}

// ── 2) WRITE — English essay, optionally with a hand-drawn diagram ────
export async function gradeWrite(params: {
  userId: number;
  points: number;
  prompt: string;
  rubric: unknown;
  essay: string;
  /** Context/Use-Case/ERD diagram screenshot for SRS-style PE questions. */
  image?: { data: string; mediaType: string };
}): Promise<PeGradeResult> {
  ensureAi();
  if (!(await checkTokenQuota(params.userId))) throw new AppError('Bạn đã đạt giới hạn AI trong ngày. Thử lại vào ngày mai nhé.', 429);
  // A diagram answer can legitimately have little or no prose (the image IS
  // the answer) — only enforce the length floor when there's no image.
  if (!params.image && params.essay.trim().length < 20) throw new AppError('Bài viết quá ngắn để chấm.', 400);
  const rubricText = Array.isArray(params.rubric) && params.rubric.length
    ? `\n\nRUBRIC:\n${(params.rubric as Array<{ id?: string; criterion?: string; weight?: number }>).map((c) => `- ${c.id ?? ''} (weight ${c.weight ?? 1}): ${c.criterion ?? ''}`).join('\n')}`
    : '';
  if (params.image) {
    const system =
      'You are an FPTU practical-exam (PE) grader for a Software Requirements diagram question (Context Diagram / Use Case Diagram / Conceptual ERD). ' +
      'The student has UPLOADED AN IMAGE of their hand-drawn or tool-drawn diagram — look at it carefully and grade what it actually shows: correct notation, all required actors/entities/use-cases present, relationships and data flows labelled and consistent with the system description in the prompt. ' +
      'Any text the student typed alongside the image is a supplementary description, not a substitute for the diagram itself. Be encouraging but honest. ' +
      GRADE_JSON_SPEC;
    const essayText = params.essay.trim() ? `\n\nSTUDENT'S WRITTEN DESCRIPTION (supplementary, the image is the real answer):\n${params.essay}` : '';
    const user = [`PROMPT:\n${params.prompt}`, rubricText, essayText, 'Grade the uploaded diagram now.'].filter(Boolean).join('\n\n');
    const raw = await callGraderVision(params.userId, system, user, params.image);
    return normalizeGrade(raw, params.points);
  }
  const system =
    'You are an FPTU practical-exam (PE) writing grader for an English academic-writing task. Grade the student\'s English essay against the prompt for: task response/relevance, organization & coherence, grammar & mechanics, vocabulary & style, and (if applicable) academic conventions. Be encouraging but honest. ' +
    GRADE_JSON_SPEC;
  const user = [`PROMPT:\n${params.prompt}`, rubricText, `STUDENT ESSAY (English):\n${params.essay}`, 'Grade now.'].filter(Boolean).join('\n\n');
  const raw = await callGrader(params.userId, system, user);
  return normalizeGrade(raw, params.points);
}

// ── 3) SPEAK — transcribe + grade content & pronunciation ─────────────
export async function transcribeExamAudio(audio: Buffer, filename: string, mimetype: string, language: string = 'en'): Promise<string> {
  if (!audio?.length) throw new AppError('Không nhận được audio', 400);
  const r = await transcribeWithGroq(audio, filename, mimetype, { language });
  return (r?.text || '').trim();
}

export async function gradeSpeaking(params: {
  userId: number;
  points: number;
  prompt: string;
  speakingPrompts: Array<{ text: string }>;
  transcripts: string[]; // one per speaking sub-prompt (already transcribed)
  rubric: unknown;
  language?: string; // ISO-639-1 the student answered in, e.g. 'ja' — defaults to English
}): Promise<PeGradeResult> {
  ensureAi();
  if (!(await checkTokenQuota(params.userId))) throw new AppError('Bạn đã đạt giới hạn AI trong ngày. Thử lại vào ngày mai nhé.', 429);
  const joined = params.transcripts.map((t) => t.trim()).join(' ');
  if (joined.length < 3) throw new AppError('Không nghe rõ phần trả lời. Hãy thu âm ở nơi yên tĩnh và nói to, rõ hơn.', 400);
  const isJa = params.language === 'ja';
  const system = isJa
    ? 'You are a supportive Japanese (JLPT A1.1 / FPTU JPD113) speaking-exam grader. The student answered speaking questions in Japanese (mix of hiragana/katakana/kanji, romanized filler words possible); you are given the auto-transcribed text (via Japanese speech-to-text, so tolerate STT noise — missing particles, wrong kanji homophones, romaji leaking through). Grade: content correctness (right grammar pattern for the question — は/です/の/も/か, これ/それ/あれ vs この/その/あの, を/に/で/へ, ます/ません), whether the answer matches the fact asked (name/country/job/age/birthday/price/floor/day/time), and natural word order. Be lenient on STT artifacts, but flag real grammar mistakes (wrong particle, wrong demonstrative form, missing です/ます) as concrete tips in Vietnamese. ' +
        GRADE_JSON_SPEC
    : 'You are a supportive FPTU speaking-exam grader. The student answered speaking questions in English; you are given the auto-transcribed text (via speech-to-text, so tolerate minor STT noise). Grade: content & relevance to the questions, fluency & coherence, grammar, and vocabulary. Give pronunciation-oriented tips where the transcript hints at issues, but be fair about STT limits. ' +
        GRADE_JSON_SPEC;
  const qa = params.speakingPrompts.map((p, i) => `Q${i + 1}: ${p.text}\nA${i + 1} (transcribed): ${params.transcripts[i] || '(no answer)'}`).join('\n\n');
  const rubricText = Array.isArray(params.rubric) && params.rubric.length
    ? `\n\nRUBRIC / MODEL ANSWERS (use to check factual correctness, not as the only acceptable wording):\n${(params.rubric as Array<{ id?: string; criterion?: string; weight?: number }>).map((c) => `- ${c.id ?? ''} (weight ${c.weight ?? 1}): ${c.criterion ?? ''}`).join('\n')}`
    : '';
  const user = [`TASK / PROBLEM:\n${params.prompt}`, `QUESTIONS & TRANSCRIBED ANSWERS:\n${qa}`, rubricText, 'Grade now.'].filter(Boolean).join('\n\n');
  const raw = await callGrader(params.userId, system, user);
  const g = normalizeGrade(raw, params.points);
  return { ...g, transcript: joined };
}

// ── Speaking question auto-generation (when the paper has none) ────────
/** Generate exam speaking sub-questions derived from a problem/topic. */
export async function generateSpeakingQuestions(userId: number, prompt: string, count = 4): Promise<Array<{ text: string }>> {
  ensureAi();
  const system =
    'You generate speaking-exam questions for an English oral test. Given a topic/problem, produce natural, escalating questions (warm-up → opinion → deeper follow-up) a student answers aloud in English. ' +
    'Return ONLY a JSON array of objects: [{"text": "English question|||Câu hỏi tiếng Việt"}]. Each "text" MUST be bilingual "English|||Tiếng Việt".';
  const user = `TOPIC / PROBLEM:\n${prompt}\n\nGenerate exactly ${count} questions.`;
  const res = await goiChamThi({ system, messages: [{ role: 'user', content: user }], maxTokens: 900, userId, maxRetries: 1, timeoutMs: 30_000 });
  try {
    const arr = extractJson<Array<{ text?: string }>>(res.text);
    return (Array.isArray(arr) ? arr : []).slice(0, count).map((q) => ({ text: String(q.text ?? '') })).filter((q) => q.text);
  } catch {
    return [];
  }
}

// ── 4) PE mô phỏng — AI NHẬN XÉT TĨNH (22/11/2026) ─────────────────────
// Đọc mã nộp, KHÔNG chạy gì cả (không có sandbox chạy code lạ trên máy chủ — xem
// codeLab.cham.ts). Một lời gọi cho cả đề (chung phần mã ⇒ rẻ hơn gọi từng câu).
// Đầu ra là ƯỚC LƯỢNG để ôn tập, không phải điểm; giao diện ghi rõ như vậy.
export type MucTieuChiAi = 'dat' | 'mot_phan' | 'chua' | 'khong_ro';
export interface NhanXetTinhPe {
  tomTat: string;
  ruiRo: string[];
  diemUoc: number;
  theoCau: Array<{
    questionId: number; diemUoc: number; toiDa: number; tomTat: string;
    tieuChi: Array<{ id: string; muc: MucTieuChiAi; nhanXet: string }>;
  }>;
}

/** Trần ký tự mã gửi AI (≈ 10–12k token) — giữ chi phí một lượt dưới ~0,08 USD ở giá Sonnet. */
export const NHAN_XET_TINH_TRAN_MA = 40_000;

export function chuanHoaNhanXetTinh(
  raw: unknown,
  cau: Array<{ id: number; points: number; rubric: Array<{ id: string; maxScore: number }> }>,
  thangDiem: number,
): NhanXetTinhPe {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const ds = Array.isArray(r.questions) ? (r.questions as Array<Record<string, unknown>>) : [];
  const MUC: Record<string, MucTieuChiAi> = { yes: 'dat', met: 'dat', partial: 'mot_phan', no: 'chua', unmet: 'chua', unclear: 'khong_ro' };
  const HE_SO: Record<MucTieuChiAi, number> = { dat: 1, mot_phan: 0.5, chua: 0, khong_ro: 0 };
  let raw2 = 0; let max = 0;
  const theoCau = cau.map((q, i) => {
    const g = ds.find((x) => Number(x.id) === q.id) ?? ds[i] ?? {};
    const tc = Array.isArray(g.criteria) ? (g.criteria as Array<Record<string, unknown>>) : [];
    const rubric = q.rubric.length ? q.rubric : [{ id: 'all', maxScore: q.points }];
    const tongTc = rubric.reduce((s, x) => s + x.maxScore, 0) || 1;
    let dat = 0;
    const tieuChi = rubric.map((rb, j) => {
      const m = tc.find((x) => String(x.id) === rb.id) ?? tc[j] ?? {};
      const muc = MUC[String(m.status ?? '').toLowerCase()] ?? 'khong_ro';
      dat += HE_SO[muc] * rb.maxScore;
      return { id: rb.id, muc, nhanXet: String(m.comment ?? '').slice(0, 600) };
    });
    const diemUoc = Math.round((dat / tongTc) * q.points * 100) / 100;
    raw2 += diemUoc; max += q.points;
    return { questionId: q.id, diemUoc, toiDa: q.points, tomTat: String(g.summary ?? '').slice(0, 800), tieuChi };
  });
  return {
    tomTat: String(r.summary ?? '').slice(0, 1200),
    ruiRo: (Array.isArray(r.risks) ? r.risks : []).slice(0, 8).map((x) => String(x).slice(0, 400)),
    diemUoc: Math.round((raw2 / (max || 1)) * thangDiem * 100) / 100,
    theoCau,
  };
}

export async function nhanXetTinhPe(params: {
  userId: number;
  title: string;
  cau: Array<{ id: number; points: number; prompt: string; rubric: Array<{ id: string; criterion: string; maxScore: number }> }>;
  thangDiem: number;
  ma: string;
}): Promise<NhanXetTinhPe & { model: string; inputTokens: number; outputTokens: number }> {
  ensureAi();
  if (!(await checkTokenQuota(params.userId))) throw new AppError('Bạn đã đạt giới hạn AI trong ngày. Thử lại vào ngày mai nhé.', 429);
  const strip = (s: string) => s.replace(RE_THE_HTML, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const system =
    'You review a student\'s React practical-exam project by READING the source code only. You cannot run it, so never claim something "works" — say what the code appears to do and what is missing or risky. ' +
    'For every question, judge each rubric criterion as "yes" (clearly implemented), "partial", "no" (missing/wrong) or "unclear" (cannot tell from the code). ' +
    'Watch for typical point-killers: wrong route path, json-server URL/port not 9999, state not updated after PATCH/POST, filters computed wrongly, missing required fields. ' +
    'Return ONLY minified JSON: {"summary": string, "risks": [string], "questions": [{"id": number, "summary": string, "criteria": [{"id": string, "status": "yes"|"partial"|"no"|"unclear", "comment": string}]}]}. ' +
    'EVERY human-readable string MUST be bilingual "English|||Tiếng Việt". Be concrete: name the file and the component/function.';
  const deBai = params.cau.map((q, i) => [
    `QUESTION id=${q.id} (#${i + 1}, ${q.points} points):`,
    strip(q.prompt).slice(0, 4000),
    q.rubric.length ? `RUBRIC:\n${q.rubric.map((r) => `- ${r.id} (max ${r.maxScore}): ${strip(r.criterion)}`).join('\n')}` : '',
  ].filter(Boolean).join('\n')).join('\n\n');
  const user = `PAPER: ${strip(params.title)}\n\n${deBai}\n\nSTUDENT PROJECT SOURCE (read-only, may be truncated):\n${params.ma.slice(0, NHAN_XET_TINH_TRAN_MA)}\n\nReview now.`;
  const res = await goiChamThi({ system, messages: [{ role: 'user', content: user }], maxTokens: 2600, userId: params.userId, maxRetries: 1, timeoutMs: 60_000 });
  let raw: unknown;
  try { raw = extractJson(res.text); } catch { throw new AppError('AI trả kết quả không đọc được — thử lại sau ít phút.', 502); }
  return { ...chuanHoaNhanXetTinh(raw, params.cau, params.thangDiem), model: res.model, inputTokens: res.inputTokens, outputTokens: res.outputTokens };
}
