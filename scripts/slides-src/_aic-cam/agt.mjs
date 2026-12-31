// agt.mjs — đồ dùng riêng khoá AI Agents (31/12/2026): chương, vài cụm sơ đồ hay lặp lại. Xuất lại cả bo.mjs.
export * from './bo.mjs'; import { T, M, bt } from './bo.mjs';
export const CH = [
  { so: 0, slug: '00-agent-la-gi', ten: 'Mục 0 — Agent thực chất là gì', en: 'What an agent actually is' },
  { so: 1, slug: '01-vong-lap-bang-ma', ten: 'Chương 1 — Vòng lặp agent bằng code', en: 'The agent loop in code' },
  { so: 2, slug: '02-thiet-ke-tool', ten: 'Chương 2 — Thiết kế tool cho agent', en: 'Designing tools for agents' },
  { so: 3, slug: '03-mcp', ten: 'Chương 3 — Model Context Protocol (MCP)', en: 'Model Context Protocol' },
  { so: 4, slug: '04-bo-nho', ten: 'Chương 4 — Bộ nhớ', en: 'Memory' },
  { so: 5, slug: '05-nhieu-agent', ten: 'Chương 5 — Hệ thống đa agent', en: 'Multi-agent systems' },
  { so: 6, slug: '06-guardrail', ten: 'Chương 6 — Guardrail', en: 'Guardrails' },
  { so: 7, slug: '07-bo-eval', ten: 'Chương 7 — Đánh giá: xây bộ eval', en: 'Evaluation: building an eval set' },
  { so: 8, slug: '08-judge-va-quan-sat', ten: 'Chương 8 — LLM-as-judge và quan sát hệ thống', en: 'LLM-as-judge and observability' },
  { so: 9, slug: '09-chi-phi-do-tre', ten: 'Chương 9 — Chi phí và độ trễ trong vòng lặp', en: 'Cost and latency in the loop' },
  { so: 10, slug: '10-du-an-cuoi-khoa', ten: 'Chương 10 — Dự án cuối khoá: một agent nhỏ làm việc thật', en: 'Capstone: a small agent' },
  { so: 11, slug: '11-agent-chay-lau', ten: 'Chương 11 — Agent chạy nhiều giờ', en: 'Agents that run for hours' },
  { so: 12, slug: '12-phong-van-va-ket', ten: 'Chương 12 — Phỏng vấn, đề thi và ngăn kéo cuối', en: 'Interview and the last drawer' },
];
export const hangT = (y, t, mm = M.xam, c = 44) => T(90, y, t, { c, a: 'start', m: mm, giua: true });
/** hình câu đoán: icon lớn trên đầu cau3 */
export const hoiH = (ic) => bt(ic, 960, 325, 200, M.cam);
/** VÒNG LẶP CỦA KHOÁ (dùng lại suốt khoá): mô hình bên trái, chương trình bên phải, kho dữ liệu; gọi vlap(S) rồi nối dây tuỳ bài */
export const vlap = (S, { y = 520, o = {} } = {}) => S.nut('u', 230, y, 'The job', { loai: 'user', ic: 'message-square', w: 270, h: 190, c: 46, ...o.u }) + S.nut('m', 760, y, 'Model', { loai: 'ai', ic: 'brain', w: 320, h: 210, c: 54, p: 'chooses', ...o.m }) + S.nut('p', 1380, y, 'Your program', { loai: 'app', ic: 'terminal', w: 380, h: 210, c: 50, p: 'runs it', ...o.p });
