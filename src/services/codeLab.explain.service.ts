/**
 * ============================================================
 * Code Lab — AI explanation of a single exercise (Pro only)
 * ============================================================
 *
 * Two operations:
 *   explainExercise() — a structured walkthrough of ONE exercise: what it is
 *     really asking, how to approach it, which APIs it needs, and the traps.
 *     The result is cached ON THE EXERCISE, not per user: the explanation is a
 *     property of the assignment, so the second reader gets it instantly and
 *     free. `force` regenerates it.
 *   askFollowUp() — the learner did not understand part of that explanation and
 *     asks about it. The cached explanation is passed as context so the answer
 *     continues the same lesson instead of starting a new one. Not cached; a
 *     conversation is per-person and per-moment.
 *
 * Both are Pro-gated at the route. The service still re-checks, because a
 * service that trusts its caller for entitlement is one refactor away from
 * being free for everyone.
 */
import { motThucThe, RE_THUC_THE } from '../utils/boTheHtml.js';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../middleware/errorHandler.js';
import { llmComplete, checkTokenQuota, isAiAvailable, aiOffReason, circuitReopensInMs } from './interview/llm/index.js';
import { isProEffective } from './pro.service.js';
import { normalizeBlocks, type DocBlock } from './snippets.aiDoc.service.js';
// LAB211 được chấm bằng một bộ luật riêng của thầy. Prompt ở file này phục vụ
// MỌI track của Code Lab, nên luật chỉ được nhét vào khi bài đúng là LAB211 —
// áp luật chín gói Java lên một bài Python thì là bịa.
import { luatKemKhung } from './labRoom/quyTacThay.js';
import { khungChoPrompt, laBaiLab211, type BaiCoKhung } from './labRoom/khungDuAn.js';
import { coDaNgon } from './codeLab.mayChu.js';
import { hoiVeHangKhac } from './cuongMini/hangKhac.js';

const MAX_QUESTION = 1200;
const MAX_HISTORY = 12;

async function assertPro(userId: number | null | undefined) {
  if (!(await isProEffective(userId))) {
    throw new ForbiddenError('AI explanation is a Pro feature.');
  }
  // Ask about THIS feature's breaker. Asking the global one used to mean a
  // background bulk-generation job could answer for us: its failures opened
  // the shared breaker and this button then reported "not configured" without
  // ever calling the gateway.
  if (!isAiAvailable('codelab')) {
    const reason = aiOffReason('codelab');
    throw new BadRequestError(
      reason === 'circuit'
        ? `The AI is resting after repeated gateway errors — it reopens in about ${Math.ceil(circuitReopensInMs('codelab') / 1000)}s. Please try again then.`
        : reason === 'static'
          ? 'The AI is switched off on this server (FORCE_STATIC_MODE).'
          : 'The AI service is not configured on this server.',
    );
  }
  if (userId && !(await checkTokenQuota(userId))) {
    throw new BadRequestError('You have reached today’s AI usage limit.');
  }
}

async function loadExercise(id: number) {
  const ex = await prisma.codeExercise.findUnique({
    where: { id },
    select: {
      id: true, title: true, language: true, difficulty: true,
      problemHtml: true, inputSpec: true, outputSpec: true, constraints: true,
      concepts: true, starterCodeJson: true, solutionCodeJson: true, testsJson: true,
      aiExplanationJson: true, aiExplainedAt: true,
      module: { select: { name: true } },
      track: { select: { name: true } },
    },
  });
  if (!ex) throw new NotFoundError('Exercise not found.');
  return ex;
}

/** Strip tags so the model reads the brief as prose, not as markup. */
function plain(html: string | null | undefined, cap = 16000): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h[1-6]|tr|pre)>/gi, '\n')
    .replace(/<[^<>]+>/g, ' ')
    .replace(RE_THUC_THE, motThucThe)
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, cap);
}

/**
 * Ngôn ngữ làm được của đề (21/12/2026, mục 66). Đề đa ngôn ngữ (`testsJson.daNgon`) có `language = 'javascript'` nhưng
 * người học chọn được Java 21 / Python 3 ở trang bài — bài giảng AI cache THEO ĐỀ (không theo ngôn ngữ), nên phải viết
 * trung lập ngôn ngữ chứ không mặc định "JavaScript/Node.js".
 */
export function ngonLamDuoc(ex: { language: string; testsJson?: unknown }): string[] {
  const khac = [coDaNgon(ex.testsJson, 'java') ? 'Java 21' : null, coDaNgon(ex.testsJson, 'python') ? 'Python 3' : null].filter(Boolean) as string[];
  return khac.length ? ['JavaScript', ...khac] : [ex.language];
}

function briefFor(ex: Awaited<ReturnType<typeof loadExercise>>): string {
  const ngon = ngonLamDuoc(ex);
  const parts = [
    `Track: ${ex.track?.name ?? ''}`,
    `Module: ${ex.module?.name ?? ''}`,
    `Exercise: ${ex.title}`,
    ngon.length > 1
      ? `Language: MULTI-LANGUAGE — the student may solve it in ${ngon.join(', ')} (they pick one on the page; the starter below is the JavaScript one)`
      : `Language: ${ex.language}`,
    `Difficulty: ${ex.difficulty}`,
    '',
    'BRIEF:',
    plain(ex.problemHtml),
  ];
  if (ex.inputSpec) parts.push('', 'INPUT:', plain(ex.inputSpec, 1000));
  if (ex.outputSpec) parts.push('', 'OUTPUT:', plain(ex.outputSpec, 1000));
  if (ex.constraints) parts.push('', 'CONSTRAINTS:', plain(ex.constraints, 1000));
  const starter = Array.isArray(ex.starterCodeJson) ? (ex.starterCodeJson as Array<{ name?: string; code?: string }>) : [];
  for (const b of starter.slice(0, 2)) {
    if (b?.code) parts.push('', `STARTER (${b.name ?? 'code'}):`, String(b.code).slice(0, 3000));
  }
  return parts.join('\n');
}

const EXPLAIN_SYSTEM = `You are a patient university lab tutor explaining ONE programming assignment to a
student who is about to attempt it. The student is Vietnamese and studying in English.

Return ONLY a JSON array of blocks, no prose around it. Each block is one of:
  {"type":"heading","text":"…","textVi":"…"}
  {"type":"prose","html":"<p>…</p>","htmlVi":"<p>…</p>"}
  {"type":"code","language":"java","title":"…","titleVi":"…","code":"…"}
  {"type":"mermaid","code":"flowchart LR\n  A[main] --> B[controller]"}

Rules:
- Every heading and prose block MUST carry both the English field and its Vietnamese
  companion. Code is written once; its comments stay in English.
- 16 to 26 blocks. Depth is the point: this student is preparing to be questioned
  on the work face to face, so a thin summary is a failure. Cover, IN THIS ORDER:

  1. What the brief is really asking, in one paragraph, in plain words.
  2. THE PROJECT STRUCTURE — a "code" block with language "text" drawing the
     NetBeans project as a directory tree: the project folder, src/, every
     package, every class inside it, and the data files at the project root.
     Put a short "<- what it does" comment beside each entry. This block is
     MANDATORY and must come early.
     If the user message contains a section headed "THE PACKAGE LAYOUT OF THE
     ACCEPTED SOLUTION", that tree is the answer: reproduce it, adding the
     project folder, build.xml, the data files and build/ around it. It was read
     from the solution this course actually accepts — do NOT invent a different
     layout, do NOT rename or merge its packages, and do NOT drop one because
     the program looks small.
  3. A prose block right after it justifying that layout for THIS brief: what
     each package is responsible for, and why the conditional ones (repository,
     service, exceptions) are present or absent HERE. Say which class each
     method named in the brief's Guidelines belongs in. Never argue that a
     package is unnecessary because the assignment is short — the layout does
     not depend on size.
  4. The data you must model — the fields, their types, and why those types.
  5. The steps to build it, in the order you would actually write them.
  6. The specific Java APIs needed and why each one (name the exact methods).
  7. Every validation rule and the EXACT message the brief prints for it.
  8. The three or four mistakes that lose marks on THIS assignment.
  9. How an examiner would test it, and the questions they are likely to ask
     at the oral defence, with the short answer to each.
- If the brief contradicts itself (the expected-screen picture disagrees with the
  Guidelines section, or a sample output is mathematically wrong), SAY SO in its
  own block: state which one to follow — the Guidelines are the contract — and
  note that pointing this out earns credit.
- DO NOT give the finished solution. Give the structure, the decisions and the
  traps. Short illustrative snippets of one technique are fine; a complete
  working program is not.
- prose html may use only <p> <ul> <ol> <li> <code> <strong> <em> <pre> <table>.
- INSIDE prose html, write Java generics with entities: &lt;code&gt;ArrayList&amp;lt;Doctor&amp;gt;&lt;/code&gt;.
  A raw "<" glued to a letter is read as an HTML tag and the reader loses the type:
  "List<Asset>" arrives on screen as "List". (Inside a "code" block, write it
  normally — that path is not HTML.)
- Exactly ONE "mermaid" block, placed after the structure tree: a flowchart of one
  feature travelling through the layers, e.g.
  flowchart LR\n  M[main: reads the line] --> C[controller]\n  C --> S[service: the rule]\n  S --> R[repository]\n  C --> V[view: prints]
  Keep node labels short and in English; it is a diagram, not a paragraph.
- Be concrete about THIS assignment. Quote the brief's own wording, its own
  message strings and its own numbers. Generic advice that would fit any
  exercise is worthless here.`;

/**
 * Bản cho MỌI bài KHÔNG phải Java/LAB211 (21/12/2026, mục 66). EXPLAIN_SYSTEM ở trên viết cho dự án NetBeans của LAB211
 * (cây package, "The specific Java APIs") nhưng trước đây được dùng cho CẢ bài JS/React/Python/SQL — model buộc phải vẽ
 * "dự án NetBeans" cho một hàm JS rồi ghi kiểu "Specific Java APIs needed (adapted for JavaScript)" và bịa cây
 * package/test/README không có thật. Bản này giữ chiều sâu và thứ tự, chỉ bỏ phần riêng của Java/NetBeans.
 */
const EXPLAIN_SYSTEM_CHUNG = `You are a patient university lab tutor explaining ONE programming exercise to a
student who is about to attempt it. The student is Vietnamese and studying in English.

Return ONLY a JSON array of blocks, no prose around it. Each block is one of:
  {"type":"heading","text":"…","textVi":"…"}
  {"type":"prose","html":"<p>…</p>","htmlVi":"<p>…</p>"}
  {"type":"code","language":"javascript","title":"…","titleVi":"…","code":"…"}
  {"type":"mermaid","code":"flowchart LR\n  A[input] --> B[step]"}

Rules:
- Every heading and prose block MUST carry both the English field and its Vietnamese
  companion. Code is written once; its comments stay in English.
- A "code" block's "language" is the REAL language of that snippet (javascript, jsx,
  python, java, sql, bash, text…). Never label one language's code as another's.
- 12 to 22 blocks. Cover, IN THIS ORDER:

  1. What the exercise is really asking, in one paragraph, in plain words.
  2. The files involved — ONLY if the STARTER section shows more than one file: a
     "code" block with language "text" listing exactly those files, each with a short
     "<- what it is for" comment. Do NOT invent folders, packages, test files, README,
     build files or a project layout that the brief and the starter do not show. For a
     single function or a single file, skip this block.
  3. The data: inputs, outputs and the shapes/types involved, and why.
  4. The approach, step by step, in the order you would actually write it, with the
     time/space cost when it matters.
  5. The language features and library APIs needed and why each one (name the exact
     methods). If the header says MULTI-LANGUAGE, explain the algorithm language-neutrally
     and give the equivalent API in EACH listed language, labelled per language (e.g.
     "JavaScript: Map · Java: HashMap · Python: dict"). Never write "X API (adapted for Y)".
  6. Every edge case and rule the brief or its examples imply (empty input, duplicates,
     bounds, exact output format/messages).
  7. The three or four mistakes students make on THIS exercise.
  8. How the grader or an examiner would test it, and two or three questions they might
     ask, with the short answer to each.
- When you are not sure how the grader or the runtime behaves, say it is an assumption;
  do not present a guess as a fact about this platform.
- If the brief contradicts itself (an example disagrees with the rules), SAY SO in its own
  block and state which one to follow.
- DO NOT give the finished solution. Short illustrative snippets of one technique are
  fine; a complete working program is not.
- prose html may use only <p> <ul> <ol> <li> <code> <strong> <em> <pre> <table>.
- INSIDE prose html, escape "<" as &lt; (e.g. &lt;code&gt;Map&amp;lt;string, number&amp;gt;&lt;/code&gt;);
  a raw "<" glued to a letter is read as an HTML tag and disappears. Inside a "code"
  block, write it normally.
- At most ONE "mermaid" block: a small flowchart of the algorithm or of the data flow.
  Keep node labels short and in English.
- Be concrete about THIS exercise: quote its wording, its examples and its numbers.
  Generic advice that would fit any exercise is worthless here.`;

/**
 * System prompt của phần GIẢNG BÀI, có luật thầy khi bài thuộc LAB211.
 *
 * Dùng `luatKemKhung` chứ không `heThong`: `heThong` kèm `GIONG_NOI` ("reply in
 * VIETNAMESE"), mà prompt này lại bắt trả JSON SONG NGỮ. Hai mệnh lệnh chọi
 * nhau thì thứ rụng là nửa tiếng Anh của bài giảng.
 *
 * Luật đặt TRƯỚC, nhiệm vụ đặt SAU: nhiệm vụ là thứ model phải làm ngay, và
 * đoạn cuối prompt là đoạn nó bám chắc nhất.
 */
export function heThongGiang(ex: BaiCoKhung & { language?: string | null; testsJson?: unknown }): string {
  if (laBaiLab211(ex)) return luatKemKhung(khungChoPrompt(ex), EXPLAIN_SYSTEM);
  // Bài Java một ngôn ngữ giữ bản NetBeans như trước; mọi bài khác (kể cả đề đa ngôn ngữ JS/Java/Python) dùng bản chung.
  const java = (ex.language || '').toLowerCase() === 'java' && ngonLamDuoc({ language: 'java', testsJson: ex.testsJson }).length === 1;
  return java ? EXPLAIN_SYSTEM : EXPLAIN_SYSTEM_CHUNG;
}

/** The cached explanation, if one exists. Free to read — generating cost the
 *  tokens, and hiding the result from non-Pro readers would waste them. */
export async function readExplanation(exerciseId: number): Promise<{
  blocks: DocBlock[]; cached: boolean; generatedAt: Date | null;
}> {
  const ex = await loadExercise(exerciseId);
  const blocks = Array.isArray(ex.aiExplanationJson) ? (ex.aiExplanationJson as unknown as DocBlock[]) : [];
  return { blocks, cached: blocks.length > 0, generatedAt: ex.aiExplainedAt };
}

/** Generate (or return the cached) structured explanation for one exercise. */
export async function explainExercise(
  exerciseId: number,
  opts: { userId: number; force?: boolean },
): Promise<{ blocks: DocBlock[]; cached: boolean; generatedAt: Date | null }> {
  const ex = await loadExercise(exerciseId);

  const cached = Array.isArray(ex.aiExplanationJson) ? (ex.aiExplanationJson as unknown as DocBlock[]) : null;
  if (cached?.length && !opts.force) {
    return { blocks: cached, cached: true, generatedAt: ex.aiExplainedAt };
  }

  await assertPro(opts.userId);

  const res = await llmComplete({
    step: 'generation',
    feature: 'codelab',
    // Bản GIẢNG dài (16000 token) KHÔNG chạy Opus: cổng modelapi.vn rate-limit
    // kênh Claude (đo 27/08: opus 12k→429, 16k→502), sinh lớn/hàng loạt là nghẽn.
    // Giữ codelab_bulk (nhanh, kênh GPT/máy nhà) như trước — 54 bản cache hiện tại
    // sinh kiểu này vẫn tốt. CHAT hỏi-tiếp + coach (nhỏ ≤8k) mới chạy Opus 4.8.
    system: heThongGiang(ex),
    messages: [{ role: 'user', content: briefFor(ex) }],
    // 16-26 blocks, every one of them bilingual, plus a structure tree:
    // 3500 truncated the JSON mid-array and parseBlocks then returned
    // nothing, which surfaced as "the AI returned nothing usable".
    maxTokens: 16000,
    // One measured run took 343 seconds. A 300s per-attempt ceiling aborted the
    // FIRST attempt just before it finished and then paid for a second one.
    // 420s clears the measurement with room to spare, and one retry keeps the
    // worst case (840s) under the proxy's 900s.
    maxRetries: 1,
    timeoutMs: 420_000,
    userId: opts.userId,
  });

  const boc = parseBlocks(res.text);
  const blocks = normalizeBlocks(boc.blocks);
  if (!blocks.length) throw new BadRequestError('The AI returned nothing usable. Please try again.');

  /* Bài giảng bị cắt: giữ phần đã có (vẫn dùng được) nhưng NÓI RA cả hai phía.
     Im lặng ở đây chính là thứ làm người dùng thấy bài giảng dừng ở một tiêu
     đề trống mà không hiểu vì sao — xem chú thích ở `parseBlocks`. */
  if (boc.daCuuVan) {
    console.warn(
      `[codelab] bài giảng BỊ CẮT giữa mảng JSON · exerciseId=${exerciseId} `
      + `· cứu được ${blocks.length} khối · model trả ${res.outputTokens} token`,
    );
    blocks.push({
      type: 'paragraph',
      text: '⚠️ This explanation was cut off — the model stopped partway through. '
        + 'Press "Regenerate" to get the missing part.',
      textVi: '⚠️ Bài giảng này bị cắt giữa chừng — model dừng khi chưa viết xong. '
        + 'Bấm "Tạo lại" để lấy phần còn thiếu.',
    } as never);
  }

  await prisma.codeExercise.update({
    where: { id: exerciseId },
    data: {
      aiExplanationJson: blocks as unknown as Prisma.InputJsonValue,
      aiExplainedAt: new Date(),
    },
  });
  return { blocks, cached: false, generatedAt: new Date() };
}

/** Pull the JSON array out of a reply that may be fenced or padded with prose. */
/**
 * Kết quả bóc khối. `daCuuVan` = mảng JSON bị cắt giữa chừng và ta chỉ giữ
 * được phần đầu.
 *
 * ⚠️ VÌ SAO PHẢI CÓ CỜ NÀY (07/09/2026). Đường cứu vãn bên dưới im lặng, nên
 * "26 khối, đủ cả" và "9 khối, mất 17" trả về hình dạng y hệt nhau. Người dùng
 * báo bài giảng Code Lab "bị ngắt"; đo trong DB thì bài
 * `lab211-j1-s-p0080-shapes` lưu đúng 9 khối và khối CUỐI là một TIÊU ĐỀ
 * TRỐNG — phần thân của nó nằm trong đoạn bị bỏ. Trang hiện trung thực thứ đã
 * lưu; chỗ mất nằm ở đây, trước lúc lưu, và không ai được báo.
 *
 * Không phải do `max_tokens`: đo thật trên production cùng ngày, CẢ HAI cổng
 * đều BỎ QUA nó (modelapi xin 12 trả 2.213 token; rambo xin 12 trả 10.657, cả
 * hai vẫn báo dừng bình thường). Nên đây là mô hình tự dừng hoặc mạng đứt —
 * và cách duy nhất để biết là ghi lại lúc nó xảy ra.
 */
interface KetQuaBoc {
  blocks: unknown;
  daCuuVan: boolean;
}

/** Xuất ra để kiểm được — xem `codeLabExplain.parse.test.ts`. */
export function parseBlocks(raw: string): KetQuaBoc {
  const text = (raw || '').trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf('[');
  if (start < 0) return { blocks: [], daCuuVan: false };

  const end = body.lastIndexOf(']');
  if (end > start) {
    try {
      return { blocks: JSON.parse(body.slice(start, end + 1)), daCuuVan: false };
    } catch {
      /* fall through to the salvage below */
    }
  }

  // The reply was cut off mid-array — the model hit its output ceiling partway
  // through block 19 of 26. Everything BEFORE the break is still perfectly good
  // teaching material, and throwing it away is how the longest exercises ended
  // as "the AI returned nothing usable" after a five-minute wait.
  //
  // So walk the text and keep every top-level object that closed properly.
  return { blocks: salvageObjects(body.slice(start + 1)), daCuuVan: true };
}

/** Every complete top-level {...} in a possibly truncated array body. */
function salvageObjects(text: string): unknown[] {
  const out: unknown[] = [];
  let depth = 0, objStart = -1, inString = false, escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') { inString = true; continue; }
    if (ch === '{') { if (depth === 0) objStart = i; depth++; continue; }
    if (ch === '}') {
      depth--;
      if (depth === 0 && objStart >= 0) {
        try {
          out.push(JSON.parse(text.slice(objStart, i + 1)));
        } catch {
          /* a block we cannot read is one block lost, not the whole lesson */
        }
        objStart = -1;
      }
    }
  }
  return out;
}

const CHAT_SYSTEM = `You are the same lab tutor, now answering a follow-up question about an
explanation the student has just read. Answer in BOTH languages: first English, then the
same answer in Vietnamese under a line that reads "Tiếng Việt:".

Keep it short and concrete — a few sentences, plus a small code snippet only when it
genuinely clarifies. Refer back to the explanation the student is looking at. Never hand
over a complete solution to the assignment; guide instead. If the question is not about
this assignment or about programming, say so briefly and steer back.

When the student asks WHERE something goes ("where do I put this method?"), answer with
the package and the class from the layout above, never with a vague "in a helper class".
Label every fence: \`\`\`java for code, \`\`\`text for a tree or a console transcript — an
unlabelled fence is rendered inline and a tree collapses into one run-on line.`;

/** Hỏi-tiếp cho bài KHÔNG phải Java/LAB211 (21/12/2026): không nói "package/class", nhãn fence theo đúng ngôn ngữ. */
const CHAT_SYSTEM_CHUNG = `You are the same lab tutor, now answering a follow-up question about an
explanation the student has just read. Answer in BOTH languages: first English, then the
same answer in Vietnamese under a line that reads "Tiếng Việt:".

Keep it short and concrete — a few sentences, plus a small code snippet only when it
genuinely clarifies. Refer back to the explanation the student is looking at. Never hand
over a complete solution to the exercise; guide instead. If the question is not about
this exercise or about programming, say so briefly and steer back.

Write snippets in the language the student asks about; if the exercise is MULTI-LANGUAGE
and the question does not say which, ask or show the idea language-neutrally. Do not
invent files or project structure the exercise does not have. Label every fence with its
real language (\`\`\`javascript, \`\`\`python, \`\`\`java, \`\`\`text for a console transcript).`;

export interface FollowUpMessage { role: 'user' | 'assistant'; content: string }

/** Answer a follow-up about the cached explanation. Not stored. */
export async function askFollowUp(
  exerciseId: number,
  opts: { userId: number; question: string; history?: FollowUpMessage[] },
): Promise<{ answer: string }> {
  const question = (opts.question || '').trim();
  if (!question) throw new BadRequestError('Please type a question.');
  if (question.length > MAX_QUESTION) throw new BadRequestError('That question is too long.');

  await assertPro(opts.userId);
  const ex = await loadExercise(exerciseId);

  const explanation = Array.isArray(ex.aiExplanationJson)
    ? (ex.aiExplanationJson as unknown as DocBlock[])
    : [];
  const explanationText = explanation
    .map((b) => (b.type === 'heading' ? `## ${b.text}` : b.type === 'prose' ? plain(b.html, 1500) : b.type === 'code' ? b.code.slice(0, 800) : ''))
    .filter(Boolean)
    .join('\n')
    .slice(0, 8000);

  const messages: FollowUpMessage[] = [
    {
      role: 'user',
      content:
        `THE ASSIGNMENT\n${briefFor(ex).slice(0, 4000)}\n\n` +
        `THE EXPLANATION THE STUDENT IS READING\n${explanationText || '(not generated yet)'}`,
    },
    { role: 'assistant', content: 'Understood. I have the assignment and the explanation in front of me.' },
    ...(opts.history || []).slice(-MAX_HISTORY),
    { role: 'user', content: question },
  ];

  const res = await llmComplete({
    step: 'generation',
    feature: 'codelab',
    purpose: 'codelab_coach', // gia sư tương tác → Opus 4.8 (không phải codelab_bulk rẻ)
    system: laBaiLab211(ex)
      ? luatKemKhung(khungChoPrompt(ex), CHAT_SYSTEM)
      : heThongGiang(ex) === EXPLAIN_SYSTEM ? CHAT_SYSTEM : CHAT_SYSTEM_CHUNG,
    messages,
    tranhGwai: hoiVeHangKhac(question, opts.history),
    maxTokens: 4000,
    maxRetries: 2,
    timeoutMs: 180_000,
    userId: opts.userId,
  });

  /* Cắt giữa chừng thì PHẢI NÓI RA — xem `LLMResult.biCat`. */
  const answer = ((res.text || '').trim() + (res.biCat ? '\n\n> ⚠️ *Câu trả lời chạm trần độ dài nên bị cắt ở đây. Hỏi tiếp “nói tiếp phần còn lại” để nghe nốt.*' : '')).trim();
  if (!answer) throw new BadRequestError('The AI returned nothing. Please try again.');
  return { answer };
}
