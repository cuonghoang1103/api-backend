/**
 * sb-05-5 — Spring Boot · Chapter 5 · Lesson 5.5 "Chapter 5 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2 + PostgreSQL 16 · lab/c5/lab5 · starter 0/8, trap 7/8, solution 8/8).
 */
import { lamDeck, sql, java, term, bang, two, cot, box, icards, iconSvg, layers, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-05-5',
  code: 'SB 5.5',
  title: 'Chapter 5 lab + interview questions',
  sub: 'Bean Validation · RFC 9457 · GlobalErrors · 5 interview questions',
};

/* SVG 1 — Analogy: gate (DTO) → desk (App + DB) → error desk (Advice). */
const analogySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="sbA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="10" y="18" width="320" height="218" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="170" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">1. Gate (DTO @Valid)</text>
    <text x="170" y="84" text-anchor="middle" font-size="17" fill="#555">Is the form shaped right?</text>
    <text x="170" y="118" text-anchor="middle" font-size="16" fill="#333">ID: 2 caps + 6 digits</text>
    <text x="170" y="144" text-anchor="middle" font-size="16" fill="#333">07:00–21:00 · max 240 min</text>
    <rect x="52" y="174" width="236" height="40" rx="9" fill="#e08a1e"/>
    <text x="170" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Reject early → 400</text>
  </g>
  <line x1="334" y1="127" x2="390" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbA1)"/>
  <text x="362" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">valid</text>
  <g>
    <rect x="395" y="18" width="320" height="218" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="555" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">2. Desk (App + DB)</text>
    <text x="555" y="84" text-anchor="middle" font-size="17" fill="#555">Check live room state</text>
    <text x="555" y="118" text-anchor="middle" font-size="16" fill="#333">Does labId exist in labs?</text>
    <text x="555" y="144" text-anchor="middle" font-size="16" fill="#333">Does slot overlap another?</text>
    <rect x="435" y="174" width="240" height="40" rx="9" fill="#336791"/>
    <text x="555" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Missing 404 · Clash 409</text>
  </g>
  <line x1="719" y1="127" x2="775" y2="127" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sbA1)"/>
  <text x="747" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">fails</text>
  <g>
    <rect x="780" y="18" width="320" height="218" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="940" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3. Error Desk (Advice)</text>
    <text x="940" y="84" text-anchor="middle" font-size="17" fill="#555">One predictable slip</text>
    <text x="940" y="118" text-anchor="middle" font-size="16" fill="#333">application/problem+json</text>
    <text x="940" y="144" text-anchor="middle" font-size="16" fill="#333">500 → errorId, never SQL</text>
    <rect x="820" y="174" width="240" height="40" rx="9" fill="#2f7d4f"/>
    <text x="940" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">RFC 9457 · No Leaks</text>
  </g>
  <text x="555" y="268" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Each station checks only what it knows — and every rejection leaves through one door.</text>
</svg>`;

/* SVG 3 — 10-point rubric stacked bar. */
const rubricBarSvg = () => `<svg viewBox="0 0 1110 88" width="1110" height="88" font-family="Arial">
  <rect x="10" y="10" width="650" height="46" rx="8" fill="#2f7d4f"/>
  <text x="335" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Correctness — 6 pts (60%)</text>
  <rect x="666" y="10" width="212" height="46" rx="8" fill="#336791"/>
  <text x="772" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Layer — 2 pts</text>
  <rect x="884" y="10" width="104" height="46" rx="8" fill="#e08a1e"/>
  <text x="936" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Shape 1</text>
  <rect x="994" y="10" width="106" height="46" rx="8" fill="#b85a2b"/>
  <text x="1047" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">No echo 1</text>
  <text x="555" y="79" text-anchor="middle" font-size="16" fill="#555">Passing cham.sh (8/8) earns 6/10 — right layers, one ProblemDetail shape, and zero echoed input earn the rest.</text>
</svg>`;

/* SVG 4 — Half-open intervals [start, end): adjacent vs overlap. */
const intervalSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <line x1="130" y1="150" x2="738" y2="150" stroke="#bfbfbf" stroke-width="2.5"/>
  <line x1="130" y1="8" x2="130" y2="154" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="282" y1="8" x2="282" y2="154" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="434" y1="8" x2="434" y2="154" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="586" y1="8" x2="586" y2="154" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="738" y1="8" x2="738" y2="154" stroke="#e5e5e5" stroke-width="1.5"/>
  <g font-size="16" fill="#555" font-family="Menlo,monospace" text-anchor="middle">
    <text x="130" y="171">08:00</text><text x="282" y="171">09:00</text>
    <text x="434" y="171">10:00</text><text x="586" y="171">11:00</text><text x="738" y="171">12:00</text>
  </g>
  <text x="10" y="37" font-size="17" font-weight="800" fill="#245077">Existing #1</text>
  <rect x="130" y="14" width="304" height="34" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="282" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">[08:00, 10:00)</text>
  <text x="760" y="37" font-size="16" fill="#245077">Seed row in bookings (id = 1)</text>

  <text x="10" y="83" font-size="17" font-weight="800" fill="#1f6b40">Adjacent</text>
  <rect x="434" y="60" width="152" height="34" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="510" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">[10:00, 11:00)</text>
  <text x="760" y="83" font-size="16" font-weight="700" fill="#1f6b40">✓ 201 OK — 10:00 &lt; 10:00 is false</text>

  <text x="10" y="129" font-size="17" font-weight="800" fill="#a52a1d">Overlap</text>
  <rect x="282" y="106" width="304" height="34" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="282" y="106" width="152" height="34" rx="7" fill="#c0392b" opacity=".2"/>
  <text x="434" y="129" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">[09:00, 11:00)</text>
  <text x="760" y="129" font-size="16" font-weight="700" fill="#a52a1d">✗ 409 — a &lt; d AND c &lt; b is true</text>
</svg>`;

/* SVG 5 — Interview Q1: invalid JSON request lifecycle in Spring MVC. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs>
    <marker id="sbP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="18" width="156" height="86" rx="12" fill="#f7f7f7" stroke="#666" stroke-width="2.5"/>
  <text x="88" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#333">HTTP POST</text>
  <text x="88" y="82" text-anchor="middle" font-size="16" fill="#555">/bookings JSON</text>
  <line x1="170" y1="61" x2="214" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbP)"/>

  <rect x="220" y="18" width="250" height="86" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="345" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">1. Jackson</text>
  <text x="345" y="82" text-anchor="middle" font-size="16" fill="#555">builds DTO record</text>
  <line x1="474" y1="61" x2="584" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbP)"/>
  <text x="529" y="47" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">DTO built</text>

  <rect x="590" y="18" width="250" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="715" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. @Valid</text>
  <text x="715" y="82" text-anchor="middle" font-size="16" fill="#555">Hibernate Validator</text>
  <line x1="844" y1="61" x2="888" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbP)"/>

  <rect x="894" y="18" width="206" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="997" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Controller</text>
  <text x="997" y="82" text-anchor="middle" font-size="16" fill="#555">skipped on error</text>

  <line x1="345" y1="106" x2="345" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#sbR)"/>
  <rect x="170" y="158" width="350" height="60" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="345" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">HttpMessageNotReadableException</text>
  <text x="345" y="207" text-anchor="middle" font-size="16" fill="#555">syntax / type mismatch → 400</text>

  <line x1="715" y1="106" x2="715" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#sbR)"/>
  <rect x="540" y="158" width="350" height="60" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="715" y="183" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">MethodArgumentNotValidException</text>
  <text x="715" y="207" text-anchor="middle" font-size="16" fill="#555">constraint failure → 400 + errors[]</text>

  <line x1="345" y1="220" x2="345" y2="246" stroke="#c0392b" stroke-width="3" marker-end="url(#sbR)"/>
  <line x1="715" y1="220" x2="715" y2="246" stroke="#c0392b" stroke-width="3" marker-end="url(#sbR)"/>
  <rect x="60" y="250" width="990" height="50" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="281" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">GlobalErrors (extends ResponseEntityExceptionHandler) → 400 application/problem+json</text>
</svg>`;

/* Crisp thin-stroke SVG icons for icards. */
const icShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#336791');
const icFile   = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', '#e08a1e');
const icMic    = iconSvg('<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/>', '#b85a2b');
const icCheck  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#2f7d4f');
const icLock   = iconSvg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#b85a2b');
const icDb     = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791');
const icSplit  = iconSvg('<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — Validation and error…', bai: '5.5' }, [
  {
    cover: true,
    t: 'Chapter 5 lab +<br>interview questions',
    sub: 'Harden LabFlow from 0/8 to 8/8 with RFC 9457 —<br>plus the five questions interviewers ask.',
  },

  {
    t: 'What you will build and prove',
    giua: true,
    body: `
${icards([
  [icShield, 'Validation at the edge', `Field, composed (${c('@StudentId')}), and cross-field (${c('@BookingWindow')}) rules on ${c('BookingRequest')} (5.1, 5.3).`],
  [icLayers, 'Business rules in DB code', 'Missing lab → <b>404</b> and overlapping slot → <b>409</b> using PostgreSQL queries, never inside a validator (5.2, 4.5).'],
  [icFile, 'One RFC 9457 error shape', `Every error returns ${c('application/problem+json')}: ${c('errors[]')} on 400, ${c('errorId')} on 500, zero leaks (5.2).`],
  [icMic, 'Five interview questions', 'Request lifecycle, layer boundaries, error contracts, create vs update DTOs, and real validation CVEs.'],
], 2, { fs: 20 })}
${box('Starting point → Finish line', 'The LabFlow starter works only for honest clients and scores <b>0/8</b> against the automated grader (Spring Boot 4.1.2 + PostgreSQL 16). Your target: <b>8/8</b> three consecutive runs.', 'lam')}`,
  },

  {
    t: 'Everyday example first: gate, desk, and error slip',
    body: `
${analogySvg()}
${two(
  box('What breaks in the starter', 'Blank names, reversed times, missing labs (raw 500 from PostgreSQL), double-booked hours, and a different error shape on every failure.', 'do2'),
  box('What Chapter 5 fixes', 'Bad input stops at the gate (<b>400</b>), live conflicts stop at the desk (<b>404 / 409</b>), and unexpected bugs leave with only an <b>errorId</b>.', 'xanh'),
)}`,
  },

  {
    t: 'The LabFlow contract (POST /bookings)',
    body: `
${bang(['Requirement', 'Contract rule'], [
  ['Fields', `${c('labId')} (&gt; 0), ${c('studentId')} (2 capitals + 6 digits, e.g. ${c('SE180123')}), ${c('studentName')} (required, ≤ 80), ${c('email')}, ${c('startAt')}, ${c('endAt')}`],
  ['Time window', `Ends after start · lasts at most <b>240 minutes</b> · within <b>07:00–21:00</b> of one day · in the future`],
  ['Business rules', `Lab must exist → <b>404</b> (${c('…/lab-not-found')}, ${c('labId')}) · no overlap → <b>409</b> (${c('conflictingBookingId')}); touching slots (${c('10:00–11:00')} after ${c('08:00–10:00')}) are OK`],
  ['Error shape', `Every error is ${c('application/problem+json')}: validation carries ${c('errors[]')} (${c('field')}, ${c('message')}); unexpected 500 carries only ${c('errorId')} (matched in logs)`],
  ['ReportController', `Owned by another team and <b>broken on purpose</b> — <b>do not fix it</b>; make its 500 failure safe`],
], { co: 18, crit: true })}
${box('Real-world constraint', `In production you cannot always fix another team’s controller before shipping — your ${c('@RestControllerAdvice')} must still prevent SQL and stack traces from leaking.`, 'do2')}`,
  },

  {
    t: 'Setup: PostgreSQL schema and starter code',
    body: `
${two(
  cot(
    sql(`CREATE TABLE labs(
  id   bigserial PRIMARY KEY,
  code varchar(10) NOT NULL UNIQUE,
  name text NOT NULL);
CREATE TABLE bookings(
  id           bigserial PRIMARY KEY,
  lab_id       bigint NOT NULL REFERENCES labs,
  student_id   varchar(8) NOT NULL,
  student_name varchar(80) NOT NULL,
  email        text NOT NULL,
  start_at     timestamp NOT NULL,
  end_at       timestamp NOT NULL);
-- seed: 2 labs (IOT-01, NET-02)
-- + 1 booking: 2030-01-15 08:00..10:00`, { sm: true }),
  ),
  cot(
    java(`// Starter DTO — no constraints yet
public record BookingRequest(
    Long labId, String studentId,
    String studentName, String email,
    LocalDateTime startAt,
    LocalDateTime endAt) {}`, { sm: true }),
    java(`// ReportController — DO NOT FIX
@GetMapping("/labs/{id}/report")
public Map<String, Object> report(
    @PathVariable long id) {
  return db.sql("SELECT ... FROM bookings"
    + " WHERE lab_id = ? AND stauts = 'DONE'")
    .param(id).query().singleRow();
}`, { sm: true, hl: [6] }),
  ),
)}
${box('Why the starter fails every check', `${c('BookingController.create')} omits ${c('@Valid')}, skips lab/overlap checks, and has no ${c('@RestControllerAdvice')} — bad rows get inserted or explode into raw 500s.`, 'lam')}`,
  },

  {
    t: 'Running the starter: real 0/8 grader output',
    body: `
${sql(`bash lab/c5/run.sh net                             # PostgreSQL sb-c5-pg + port 41870
bash lab/c5/lab5/chay.sh $PWD/lab/c5/lab5/starter  # reload schema, build, run Lab5App
bash lab/c5/lab5/cham.sh                           # run 8 checks`, { lang: 'bash', sm: true })}
${term(`FAIL 1 dữ liệu sai ⇒ 400 problem+json, errors có labId/studentName/email — nhận 500 …
FAIL 2 mã sinh viên sai dạng ⇒ 400, errors có studentId — nhận 201, errors=[]
FAIL 3 endAt trước startAt ⇒ 400, lỗi ở endAt — nhận 201, errors=[]
FAIL 4 quá 240 phút / ngoài 07:00–21:00 ⇒ 400 — nhận 201 và 201
FAIL 5 lab không tồn tại ⇒ 404, type lab-not-found, labId — nhận 500 application/json …
FAIL 6 sát giờ ⇒ 201, trùng giờ ⇒ 409 + conflictingBookingId — liền kề ⇒ 201, trùng ⇒ 201 …
FAIL 7 JSON hỏng ⇒ 400 problem+json … — nhận 400 application/json: {"timestamp":…,"status":400,…}
FAIL 8 lỗi bất ngờ ⇒ 500 problem+json … — nhận 500 application/json: {"timestamp":…,"status":500,…}
== 0/8 ==`, { sm: true, hl: [1, 5, 7, 8, 9], title: 'cham.sh · starter (Spring Boot 4.1.2 · PostgreSQL 16)' })}
${box('Repeatable runs', `Re-run after every edit: ${c('chay.sh')} reloads ${c('schema.sql')} each time so all 8 checks always start from identical seed data.`, 'lam')}`,
  },

  {
    t: 'The eight checks mapped to Chapter 5',
    body: `
${bang(['Check', 'Input tested', 'Expected response', 'Lesson'], [
  ['1 · Basic', 'Blank name, bad email, negative labId', `${c('400 problem+json')}, ${c('errors[]')} for all 3`, '5.1, 5.2'],
  ['2 · Custom', `${c('studentId: "se18012"')}`, `${c('400')}, error on ${c('studentId')}`, '5.3'],
  ['3 · Cross-field', `${c('endAt')} before ${c('startAt')}`, `${c('400')}, error on ${c('endAt')}`, '5.3'],
  ['4 · Window', `5 hours, or ${c('05:00–06:00')}`, `${c('400 problem+json')}`, '5.3'],
  ['5 · Business 404', `${c('labId: 99')} (not in DB)`, `${c('404')}, ${c('type: …/lab-not-found')}, ${c('labId: 99')}`, '5.2'],
  ['6 · Business 409', 'Adjacent slot · overlapping slot', `Adjacent → ${c('201')}; overlap → ${c('409')}, ${c('conflictingBookingId: 1')}`, '5.2, 4.5'],
  ['7 · Broken JSON', 'Malformed JSON body', `${c('400 problem+json')}, no Jackson / parse error text`, '5.2'],
  ['8 · Unexpected', `Broken ${c('/labs/1/report')}`, `${c('500 problem+json')} + ${c('errorId')}, no SQL, no stack`, '5.2'],
], { co: 16, crit: true })}
${box('Done when', `${c('cham.sh')} prints <b>== 8/8 ==</b> three runs in a row, and the 500 ${c('errorId')} appears in ${c('docker logs sb-c5-app')} next to the real SQL error.`, 'xanh')}`,
  },

  {
    t: 'Architecture: putting every rule in the right layer',
    body: `
${layers([
  { t: '1. HTTP & Jackson', s: 'JSON → DTO', mau: '#b85a2b', ben: 'Broken JSON → 400 ProblemDetail' },
  { t: '2. Bean Validation', s: '@Valid · @BookingWindow', mau: '#e08a1e', ben: 'Request-local only → 400 + errors[]' },
  { t: '3. Controller & DB', s: 'lab exists · overlap SQL', mau: '#336791', ben: 'Shared state → 404 / 409 exceptions' },
  { t: '4. GlobalErrors', s: '@RestControllerAdvice', mau: '#2f7d4f', ben: 'One RFC 9457 shape · 500 + errorId' },
], { bh: 68, gap: 26, fs: 20, mui: ['deserializes', 'validates', 'throws on error'] })}
${box('Why never query the DB in ConstraintValidator?', 'Validators run before your transaction and cannot hold locks — checking lab existence or overlaps there blurs layers and loses to concurrent requests (Lesson 5.3).', 'do2')}`,
  },

  {
    t: 'Rubric: how the 10 points are graded',
    body: `
${rubricBarSvg()}
${icards([
  [icCheck, 'Correctness — 6 pts', `<b>8/8</b> three times in a row = 6 pts · 7/8 = 4 · 6/8 = 3 · fewer = 1 pt per two PASS.`],
  [icLayers, 'Right layer — 2 pts', `Format &amp; cross-field constraints on the DTO; lab existence &amp; overlap in DB code; zero DB inside ${c('ConstraintValidator')}.`],
  [icFile, 'One error shape — 1 pt', `Single ${c('@RestControllerAdvice')}; business exceptions free of HTTP; never return a library’s ${c('ex.getMessage()')}.`],
  [icLock, 'No input echo — 1 pt', 'Field errors omit rejected values; never concatenate user input into a constraint message template.'],
], 2, { fs: 19 })}
${box('Design over hacks', 'Passing 8/8 with DB calls inside a validator or raw library messages still loses 4/10 points — the rubric tests production architecture and safety.', 'xanh')}`,
  },

  {
    t: 'Solution (1/4): DTO constraints & @StudentId',
    body: `
${java(`@BookingWindow
public record BookingRequest(
    @NotNull @Positive Long labId,
    @NotBlank @StudentId String studentId,
    @NotBlank @Size(max = 80) String studentName,
    @NotBlank @Email String email,
    @NotNull @Future LocalDateTime startAt,
    @NotNull LocalDateTime endAt) { }`, { sm: true, hl: [1, 4] })}
${java(`@Pattern(regexp = "[A-Z]{2}\\\\d{6}") @ReportAsSingleViolation
@Target({ElementType.FIELD, ElementType.RECORD_COMPONENT, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME) @Constraint(validatedBy = {})
public @interface StudentId {
  String message() default "mã sinh viên gồm 2 chữ in hoa + 6 chữ số (vd SE180123)";
  Class<?>[] groups() default {};
  Class<? extends Payload>[] payload() default {};
}`, { sm: true, hl: [1, 3] })}
${box('Why a composed constraint?', `${c('@Pattern')} + ${c('@ReportAsSingleViolation')} + ${c('validatedBy = {}')} → one clean message, <b>no validator class</b>.`, 'xanh')}`,
  },

  {
    t: 'Solution (2/4): cross-field @BookingWindow validator',
    body: `
${java(`public boolean isValid(BookingRequest b, ConstraintValidatorContext ctx) {
  if (b == null || b.startAt() == null || b.endAt() == null) return true;
  ctx.disableDefaultConstraintViolation();
  if (!b.endAt().isAfter(b.startAt())) return fail(ctx, "endAt", "phải sau startAt");
  if (Duration.between(b.startAt(), b.endAt()).toMinutes() > 240)
    return fail(ctx, "endAt", "tối đa 240 phút");
  boolean inHours = !b.startAt().toLocalTime().isBefore(LocalTime.of(7, 0))
    && b.endAt().toLocalDate().equals(b.startAt().toLocalDate())
    && !b.endAt().toLocalTime().isAfter(LocalTime.of(21, 0));
  return inHours || fail(ctx, "startAt", "lab mở 07:00–21:00 trong một ngày");
}
private static boolean fail(ConstraintValidatorContext ctx, String field, String msg) {
  ctx.buildConstraintViolationWithTemplate(msg).addPropertyNode(field).addConstraintViolation();
  return false; }`, { sm: true, hl: [2, 3, 4, 13] })}
${two(
  box('Return true on nulls', `Let field-level ${c('@NotNull')} report missing dates — avoids null-pointer bugs and duplicate errors.`, 'lam'),
  box('Pin to a field name', `${c('addPropertyNode("endAt")')} moves a class-level violation onto a specific field inside ${c('errors[]')}.`, 'xanh'),
)}`,
  },

  {
    t: 'Solution (3/4): half-open overlap & controller',
    body: `
${intervalSvg()}
${java(`@PostMapping("/bookings")
public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody BookingRequest r) {
  Long labs = db.sql("SELECT count(*) FROM labs WHERE id = ?").param(r.labId()).query(Long.class).single();
  if (labs == 0) throw new Problems.LabNotFound(r.labId());
  db.sql("SELECT id FROM bookings WHERE lab_id = ? AND start_at < ? AND ? < end_at ORDER BY id LIMIT 1")
      .params(r.labId(), r.endAt(), r.startAt()).query(Long.class).optional()
      .ifPresent(id -> { throw new Problems.Conflict(id); });
  long id = db.sql("INSERT INTO bookings(…) VALUES (?,?,?,?,?,?) RETURNING id") … .single();
  return ResponseEntity.created(location).body(Map.of("id", id));
}`, { sm: true, hl: [2, 4, 5, 7] })}
<p class="nho" style="margin:0"><b>Why <code class="i">ORDER BY id LIMIT 1</code>?</b> It makes <code class="i">conflictingBookingId</code> deterministic whenever multiple bookings overlap.</p>`,
  },

  {
    t: 'Solution (4/4): GlobalErrors (@RestControllerAdvice)',
    body: `
${java(`@RestControllerAdvice
public class GlobalErrors extends ResponseEntityExceptionHandler {
  record FieldProblem(String field, String message) { }
  @Override protected ResponseEntity<Object> handleMethodArgumentNotValid(…) {
    ProblemDetail pd = ex.getBody(); pd.setType(URI.create(BASE + "validation"));
    pd.setProperty("errors", ex.getBindingResult().getFieldErrors().stream()
      .map(fe -> new FieldProblem(fe.getField(), fe.getDefaultMessage()))
      .sorted(Comparator.comparing(FieldProblem::field).thenComparing(FieldProblem::message)).toList());
    return handleExceptionInternal(ex, pd, headers, status, request);
  }
  @ExceptionHandler(Exception.class) ProblemDetail unexpected(Exception ex) {
    String errorId = UUID.randomUUID().toString().substring(0, 8);
    log.error("errorId={}", errorId, ex);  // return 500 ProblemDetail with errorId only
  } }`, { sm: true, hl: [2, 5, 12, 13] })}
${two(
  box('Domain handlers (404 / 409)', `${c('LabNotFound')} → 404 + ${c('labId')}<br>${c('Conflict')} → 409 + ${c('conflictingBookingId')}<br>${c('EmptyResultDataAccessException')} → 404`, 'lam'),
  box('Safe catch-all (500)', `Logs the real exception beside an 8-char ${c('errorId')}; sends only ${c('errorId')} to the client — zero SQL leaked.`, 'xanh'),
)}`,
  },

  {
    t: 'Verified result: 8/8 three runs in a row',
    body: `
${term(`PASS 1 dữ liệu sai ⇒ 400 problem+json, errors có labId/studentName/email
PASS 2 mã sinh viên sai dạng ⇒ 400, errors có studentId
PASS 3 endAt trước startAt ⇒ 400, lỗi ở endAt
PASS 4 quá 240 phút / ngoài 07:00–21:00 ⇒ 400
PASS 5 lab không tồn tại ⇒ 404, type lab-not-found, labId
PASS 6 sát giờ ⇒ 201, trùng giờ ⇒ 409 + conflictingBookingId
PASS 7 JSON hỏng ⇒ 400 problem+json, không lộ Jackson
PASS 8 lỗi bất ngờ ⇒ 500 problem+json có errorId, không lộ SQL
== 8/8 ==`, { hl: [9], title: 'cham.sh · solution (8/8 × 3 consecutive runs)' })}
${two(
  box('Verify log correlation (Check 8)', `Inspect ${c('docker logs sb-c5-app')} and search for the returned 8-char ${c('errorId')} — the real PostgreSQL error (${c('stauts')}) sits right beside it.`, 'xanh'),
  box('Deterministic responses', `Sorting ${c('errors[]')} by ${c('(field, message)')} and querying overlaps with ${c('ORDER BY id LIMIT 1')} keeps every run repeatable.`, 'lam'),
)}`,
  },

  {
    t: 'Trap #1: forgetting extends ResponseEntityExceptionHandler',
    body: `
${vsd(
  `<p style="margin:0;font-size:19px"><b>Plain @RestControllerAdvice + catch-all Exception</b></p>
<p style="margin:6px 0 0;font-size:18px">Passes 1–6 and 8 (<b>7/8</b>), but ${c('HttpMessageNotReadableException')} (broken JSON) and wrong HTTP methods (${c('DELETE')}) fall into ${c('Exception.class')} → <b>500</b>!</p>`,
  `<p style="margin:0;font-size:19px"><b>extends ResponseEntityExceptionHandler</b></p>
<p style="margin:6px 0 0;font-size:18px">Spring’s base handler maps broken JSON (<b>400</b>), wrong method (<b>405</b>), and bad media type (<b>415</b>) to ${c('ProblemDetail')} — your catch-all stays for real bugs.</p>`,
  '✗ Client mistakes trigger 500 alarms',
  '✓ Spring handles MVC 4xx automatically',
)}
${term(`FAIL 7 JSON hỏng ⇒ 400 problem+json … — nhận 500 problem+json: {"detail":"Có lỗi phía máy chủ.",…}
$ curl -i -X DELETE localhost:41870/bookings/1
HTTP/1.1 500
Content-Type: application/problem+json
{"detail":"Có lỗi phía máy chủ.","instance":"/bookings/1","status":500,…,"errorId":"3077346d"}`, { sm: true, hl: [1, 3, 5], title: 'trap run · 7/8 — DELETE /bookings/1 became a 500' })}
${box('Lesson', 'Without a catch-all, Spring maps 400 and 405 automatically. Once you add a catch-all, extend <code class="i">ResponseEntityExceptionHandler</code> or list every Spring exception yourself.', 'do2')}`,
  },

  {
    t: 'Three more traps — and optional stretch goals',
    body: `
${bang(['Trap', 'What goes wrong', 'Fix'], [
  [`${c('<=')} instead of ${c('<')}`, `Adjacent slot ${c('10:00–11:00')} after ${c('08:00–10:00')} turns into <b>409</b>`, `Use half-open ${c('[start, end)')}: ${c('start_at < ? AND ? < end_at')}`],
  ['DB inside validator', `Passes ${c('cham.sh')} but loses rubric points — and races (5.3)`, 'Keep DB queries in controller/service + DB constraints'],
  [`${c('@Future')} &amp; time zones`, 'Container runs in <b>UTC</b>; grader uses 2030, Vietnam users are <b>UTC+7</b>', 'Mind server vs user zone (Lesson 4.3)'],
], { co: 18, crit: true })}
${two(
  box('Stretch 1 — Race-proof overlap in PostgreSQL', `Two requests at the same millisecond can both pass ${c('SELECT')}. Add ${c('CREATE EXTENSION btree_gist;')} + ${c('EXCLUDE USING gist (lab_id WITH =, tsrange(start_at, end_at) WITH &&)')} and map the failure to <b>409</b> (Ch 7).`, 'lam'),
  box('Stretch 2 — Localized ProblemDetail', `Return Vietnamese ${c('title')} and ${c('detail')} when the client sends ${c('Accept-Language: vi')}, while keeping stable machine-readable ${c('type')} URIs.`, 'xanh'),
)}`,
  },

  {
    t: 'Interview Q1: invalid JSON hitting a Spring controller',
    body: `
<p style="margin:0;font-size:21px"><b>“Walk me through what happens when a request with invalid JSON fields hits a Spring controller.”</b></p>
${pipelineSvg()}
${box('Key detail interviewers listen for', `The controller method <b>never runs</b>. Jackson fails first on syntax/type errors (${c('HttpMessageNotReadableException')}, 400); ${c('@Valid')} runs Hibernate Validator second (${c('MethodArgumentNotValidException')}, 400 + ${c('errors[]')}).`, 'xanh')}`,
  },

  {
    t: 'Interview Q2–Q4: layers, error shape & DTOs',
    giua: true,
    body: `
<p style="margin:0;font-size:21px"><b>Three rapid-fire architecture questions interviewers ask right after Q1:</b></p>
${icards([
  [icDb, 'Q2 · Layer boundary', `<i>“Where does ‘room must be free’ go?”</i><br>Put it in the <b>service with a DB query</b>, and ultimately in a <b>DB constraint</b> — only the database sees concurrent requests. Map failure to <b>409</b>; keep validators request-local.`],
  [icFile, 'Q3 · Error contract', `<i>“How should an API report errors?”</i><br>One format: <b>RFC 9457</b> (${c('application/problem+json')}), right 4xx/5xx status, stable ${c('type')} codes, field-level errors, <b>no internals</b>, and an ${c('errorId')} tied to logs.`],
  [icSplit, 'Q4 · Create vs update', `<i>“Create vs update DTOs — same?”</i><br><b>Separate DTOs by default.</b> Use validation groups only for tiny tweaks (extending ${c('Default')}). ${c('PATCH')} needs three-state fields (absent / null / value).`],
], 3, { fs: 19 })}
${two(
  box('One mental model for all three', 'Keep HTTP contracts explicit: separate input DTOs, validate shape at the edge, enforce shared state in PostgreSQL, and report every failure in one RFC 9457 schema.', 'lam'),
  box('Common interview traps', `Querying the DB inside ${c('ConstraintValidator')} (races), reusing one DTO across ${c('POST')}/${c('PATCH')}, or forgetting ${c('extends Default')} on validation groups.`, 'do2'),
)}`,
  },

  {
    t: 'Interview Q5: validation & error-handling vulnerabilities',
    body: `
${bang(['Vulnerability / Incident', 'How it happens', 'Defense'], [
  ['ReDoS / no length limits', 'Unbounded regex or huge payloads exhaust CPU / memory', `Always pair ${c('@Pattern')} with <span style="white-space:nowrap">${c('@Size(max = …)')}</span>`],
  ['Stack-trace leakage', 'Raw exceptions expose SQL, tables, and library versions', `Generic 500 + ${c('errorId')}; log details server-side`],
  ['EL injection (CVE-2020-9296)', 'User input concatenated into Hibernate Validator message is evaluated as EL', 'Never echo user input in constraint message templates'],
  ['OGNL in errors (Equifax · CVE-2017-5638)', 'Crafted header triggered OGNL evaluation inside error messages', 'Static error messages; never evaluate untrusted text'],
  ['Object-graph binding (Spring4Shell)', 'Binding request params straight onto internal/domain objects', 'Bind only to narrow, immutable <b>DTO records</b>'],
], { co: 17, crit: true })}
${box('Notice the pattern', `Every defensive rule in our Lab 5 rubric — ${c('@Size')}, no input echo, narrow DTO records, safe 500 ${c('errorId')} — closes one of these real exploit classes.`, 'do2')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Your ${c('@RestControllerAdvice')} has ${c('@ExceptionHandler(Exception.class)')} but does <b>not</b> extend ${c('ResponseEntityExceptionHandler')}. What status does broken JSON or ${c('DELETE /bookings/1')} return — and why?</li>
<li>Why does ${c('start_at <= ? AND ? <= end_at')} fail Check 6, and what is the right overlap condition?</li>
<li>Why must lab existence and overlap checks live in DB code (and DB constraints), not inside a ${c('ConstraintValidator')}?</li>
</ol>
${box('Answers', `1) <b>500 Internal Server Error</b> — ${c('HttpMessageNotReadableException')} and wrong-method errors fall into the catch-all instead of Spring’s 400/405 handlers. 2) It rejects touching slots like 10:00–11:00 after 08:00–10:00; intervals are half-open ${c('[start, end)')}, so use strict ${c('<')}. 3) Validators run outside DB transactions and cannot prevent race conditions across concurrent requests.`, 'xanh')}`,
  },

  {
    t: 'Summary & what comes next',
    body: `
${flow([
  { t: '1. DTO + @Valid', s: 'shape & window → 400', mau: '#e08a1e' },
  { t: '2. App + SQL', s: 'lab 404 · overlap 409', mau: '#336791' },
  { t: '3. PostgreSQL', s: 'constraints & EXCLUDE', mau: '#2f7d4f' },
  { t: '4. GlobalErrors', s: 'RFC 9457 + errorId', mau: '#b85a2b' },
], { h: 132, fs: 21 })}
<ul style="font-size:22px">
<li><b>Starter 0/8 → Solution 8/8 ×3</b>: every bad request returns the right status and ${c('application/problem+json')}</li>
<li>Extend ${c('ResponseEntityExceptionHandler')} whenever you define a catch-all ${c('@ExceptionHandler(Exception.class)')}</li>
<li>Use half-open ${c('[start, end)')} with ${c('ORDER BY id LIMIT 1')}, composed ${c('@StudentId')}, and property-bound ${c('@BookingWindow')}</li>
<li>Never echo rejected user input in messages, and never leak SQL or stack traces from unexpected 500s</li>
</ul>
${box('Next up', 'Chapter 7 revisits concurrent double-booking properly with database <b>transactions</b> and PostgreSQL exclusion constraints. Practice on <b>cuongthai.com/courses/spring-boot</b>.', 'lam')}`,
  },
]);
