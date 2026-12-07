// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-llm-apps). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-the-llm-app-landscape.mjs';
import c1 from './s01-calling-the-api-correctly.mjs';
import c2 from './s02-prompting-fundamentals.mjs';
import c3 from './s03-streaming-responses.mjs';
import c4 from './s04-structured-output.mjs';
import c5 from './s05-tool-calling.mjs';
import c6 from './s06-tokens-cost-and-rate-limits.mjs';
import c7 from './s07-safety-prompt-injection-and-guardrails.mjs';
import c8 from './s08-wiring-into-node-react.mjs';
import c9 from './s09-wiring-into-python-fastapi.mjs';
import c10 from './s10-capstone-a-complete-ai-feature.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
