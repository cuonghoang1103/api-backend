/**
 * Bộ khuôn đề thi khoá API & System Design (PT1–PT3, FE, PE) — 23/12/2026.
 * Theo khuôn testing/authentication-exam-kit; khác ở ba điểm:
 *  - `mcq(en, vi, phuongAn, giaiThich)`: viết ĐÁP ÁN ĐÚNG ĐẦU TIÊN; `xep()` xáo theo NỘI DUNG câu (tất định), cân bốn vị trí và không để
 *    một vị trí lặp quá 3 câu liền ⇒ không ai phải đếm tay, thêm/bớt câu cũng không lệch.
 *  - câu lập trình: `expectedOutput` lấy từ _lib/api-design-ket-qua.json do `node content/exams/_lib/api-design-dung.mjs` chạy LỜI GIẢI
 *    mà ghi; cùng lệnh đó chạy các bài làm SAI mẫu (`sai`) và đòi output phải khác. `scripts/exam-check.mjs` chạy lại lần nữa.
 *  - mọi con số trong đề là số đo của bài học (LabFlow API, Node 22, Express 5), không bịa thêm.
 */
import fs from 'node:fs';

export const B = (en, vi) => `${en}|||${vi}`;
export const EX = (en, vi) => `<div class="ml-en">${en}</div><div class="ml-vi">${vi}</div>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const c = (s) => `<code>${esc(s)}</code>`;
export const code = (s) => `<pre><code>${esc(s)}</code></pre>`;

/** Câu trắc nghiệm: phuongAn = [[en, vi] đúng, [en, vi] sai…]; soDung = 2 ⇒ hai phương án đầu đều đúng ("chọn HAI"). */
export const mcq = (en, vi, phuongAn, [exEn, exVi], soDung = 1) => ({
  kind: 'MCQ', points: 1, prompt: B(en, vi), options: phuongAn.map(([a, b]) => ({ text: B(a, b) })),
  correctIndexes: Array.from({ length: soDung }, (_, i) => i), explanation: EX(`<p>${exEn}</p>`, `<p>${exVi}</p>`),
});

const bam = (s) => { let h = 0x811c9dc5; for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0; return h; };
function xaoMot(q, muoi) {
  let h = bam(`${muoi}|${q.prompt}`);
  const tiep = () => { h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return h; };
  const thuTu = q.options.map((_, i) => i);
  for (let i = thuTu.length - 1; i > 0; i--) { const j = tiep() % (i + 1); [thuTu[i], thuTu[j]] = [thuTu[j], thuTu[i]]; }
  return { ...q, options: thuTu.map((i) => q.options[i]), correctIndexes: q.correctIndexes.map((k) => thuTu.indexOf(k)).sort((a, b) => a - b) };
}
/** Xáo cả đề (tất định) sao cho bốn vị trí đáp án cân nhau (chênh ≤ 2) và không vị trí nào lặp quá 3 câu liền. */
export function xep(ds) {
  for (let muoi = 0; muoi < 200000; muoi++) {
    const kq = ds.map((q) => (q.kind === 'MCQ' ? xaoMot(q, muoi) : q));
    const v = kq.filter((q) => q.kind === 'MCQ' && q.correctIndexes.length === 1).map((q) => q.correctIndexes[0]);
    const dem = [0, 1, 2, 3].map((k) => v.filter((x) => x === k).length);
    if (Math.max(...dem) - Math.min(...dem) > 2) continue;
    if (v.some((x, i) => i >= 3 && x === v[i - 1] && x === v[i - 2] && x === v[i - 3])) continue;
    return kq;
  }
  throw new Error('xep: không cân được đáp án');
}

export const DAU_CHO = '// ── ĐỀ CHO SẴN — KHÔNG SỬA ──────────────────────────────────────────────';
export const DAU_VIET = '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ─────────────────────────────────────────';
const KQ_TEP = new URL('./api-design-ket-qua.json', import.meta.url);
const KQ = fs.existsSync(KQ_TEP) ? JSON.parse(fs.readFileSync(KQ_TEP, 'utf8')) : {};
/** Danh sách câu lập trình đã khai (để api-design-dung.mjs chạy). */
export const CAU_CODE = [];
const gon = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

/** Câu lập trình: { id, points, en, vi, cho, viet, chay, giai, rubric, sai: [[tên, cũ, mới]], dung: [[tên, cũ, mới]] } (sai phải ra output KHÁC, dung = cách làm đúng khác phải ra output NHƯ lời giải) — starter = cho + viet + chay. */
export function codeQ({ id, points, en, vi, cho, viet, chay, giai, rubric, sai, dung = [] }) {
  const starterCode = [DAU_CHO, gon(cho), '', DAU_VIET, gon(viet), '', DAU_CHO, gon(chay), ''].join('\n');
  CAU_CODE.push({ id, starterCode, giai: gon(giai), sai, dung });
  return { kind: 'CODE', points, prompt: B(en, vi), language: 'javascript', starterCode, expectedOutput: KQ[id] ?? '', sampleSolution: gon(giai) + '\n', rubric };
}
export const rubric = (rows) => rows.map(([id, en, vi, maxScore]) => ({ id, criterion: B(en, vi), weight: maxScore, maxScore }));

export const RUBRIC_API = [
  { id: 'behaviour', criterion: B('Every printed line matches: the right status code, headers and body for each case, including the refusals.', 'Mọi dòng in ra đều khớp: đúng mã trạng thái, header và body cho từng ca, kể cả các ca bị từ chối.'), weight: 3, maxScore: 4 },
  { id: 'contract', criterion: B('The decisions belong to a contract, not to the sample data: codes are stable, unknown input is refused, and nothing is hard-coded to make a printed line match.', 'Quyết định thuộc về hợp đồng, không phải để khớp dữ liệu mẫu: mã lỗi ổn định, đầu vào lạ bị từ chối, không viết cứng gì chỉ để khớp dòng in.'), weight: 2, maxScore: 4 },
  { id: 'readable', criterion: B('Another developer can read it: small functions, clear names, the given blocks untouched.', 'Người khác đọc được: hàm nhỏ, tên rõ, phần đề cho sẵn giữ nguyên.'), weight: 1, maxScore: 4 },
];

export const ptInstructions = (n, en, vi) =>
  `<div class="ml-en"><p><b>Progress Test ${n}</b> covers ${en} of the API &amp; System Design course.</p><ul>`
  + '<li><b>24 multiple-choice questions</b>, graded automatically. Where a question says "choose TWO", both must be selected.</li>'
  + '<li><b>2 coding questions</b>, written in the editor of the exam room. Keep the given blocks as they are and write between them. Plain Node 22, no packages. The output must match line by line; the answer is graded against a reference solution and a rubric.</li></ul>'
  + '<p>Read status codes and headers closely: most questions turn on what a client is allowed to conclude from an answer. The test needs 5.0 out of 10 to pass. When the timer ends, your answers are submitted.</p></div>'
  + `<div class="ml-vi"><p><b>Bài kiểm tra tiến độ ${n}</b> bao phủ ${vi} của khoá API &amp; System Design.</p><ul>`
  + '<li><b>24 câu trắc nghiệm</b>, chấm tự động. Câu nào ghi "chọn HAI" thì phải chọn đủ cả hai.</li>'
  + '<li><b>2 câu lập trình</b>, viết ngay trong phòng thi. Giữ nguyên các khối cho sẵn và viết vào giữa. Chỉ Node 22, không cài gói. Output phải khớp từng dòng; bài được chấm theo đáp án mẫu và bảng tiêu chí.</li></ul>'
  + '<p>Đọc kỹ mã trạng thái và header: phần lớn câu hỏi nằm ở chỗ client được phép kết luận gì từ một câu trả lời. Đạt từ 5,0 trên 10. Hết giờ hệ thống tự nộp.</p></div>';
