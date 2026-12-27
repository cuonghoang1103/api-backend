/**
 * nst-03-7 — NestJS · Chapter 3 · Lesson 3.7 "Lab: An audit trail — request id, timing, role check, unified errors"
 * Nguồn: ngu-canh/bai-web.html (3.7 — Lab: every action leaves a trace).
 * Mã và output chạy thật lấy nguyên từ bài web (Vitest v4.1.12, curl, stdout server).
 */
import { lamDeck, ts, term, bang, two, cot, box, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-7',
  code: 'NEST 3.7',
  title: 'Lab: An audit trail',
  sub: 'request id · timing · role check · unified errors',
};

/* SVG 1 — Ẩn dụ toà nhà phòng lab: 5 chốt kiểm soát. */
const buildingSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="ab1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="9" y="10" width="196" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="107" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Front Desk</text>
    <text x="107" y="74" text-anchor="middle" font-size="16" fill="#444">Stamp visitor #</text>
    <rect x="33" y="96" width="148" height="32" rx="7" fill="#336791"/>
    <text x="107" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Middleware</text>
  </g>
  <g>
    <rect x="233" y="10" width="196" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="331" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Badge Gate</text>
    <text x="331" y="74" text-anchor="middle" font-size="16" fill="#444">Valid key &amp; role?</text>
    <rect x="257" y="96" width="148" height="32" rx="7" fill="#e08a1e"/>
    <text x="331" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Guard</text>
  </g>
  <g>
    <rect x="457" y="10" width="196" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="555" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3. Timer Desk</text>
    <text x="555" y="74" text-anchor="middle" font-size="16" fill="#444">Log entry &amp; exit</text>
    <rect x="481" y="96" width="148" height="32" rx="7" fill="#2f7d4f"/>
    <text x="555" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Interceptor</text>
  </g>
  <g>
    <rect x="681" y="10" width="196" height="132" rx="12" fill="#f5f0ff" stroke="#7c4dff" stroke-width="2.5"/>
    <text x="779" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#5e35b1">4. Form Check</text>
    <text x="779" y="74" text-anchor="middle" font-size="16" fill="#444">Parse room #</text>
    <rect x="705" y="96" width="148" height="32" rx="7" fill="#7c4dff"/>
    <text x="779" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Pipe</text>
  </g>
  <g>
    <rect x="905" y="10" width="196" height="132" rx="12" fill="#f4f4f4" stroke="#404040" stroke-width="2.5"/>
    <text x="1003" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">5. Lab Room</text>
    <text x="1003" y="74" text-anchor="middle" font-size="16" fill="#444">Run the action</text>
    <rect x="929" y="96" width="148" height="32" rx="7" fill="#404040"/>
    <text x="1003" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Controller</text>
  </g>
  <line x1="205" y1="76" x2="230" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <line x1="429" y1="76" x2="454" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <line x1="653" y1="76" x2="678" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <line x1="877" y1="76" x2="902" y2="76" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab1)"/>
  <line x1="331" y1="142" x2="331" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar1)"/>
  <text x="342" y="172" font-size="16" font-weight="700" fill="#c0392b">denied</text>
  <line x1="779" y1="142" x2="779" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar1)"/>
  <text x="790" y="172" font-size="16" font-weight="700" fill="#c0392b">bad #</text>
  <line x1="1003" y1="142" x2="1003" y2="188" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar1)"/>
  <text x="1014" y="172" font-size="16" font-weight="700" fill="#c0392b">crash</text>
  <rect x="233" y="191" width="868" height="70" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="667" y="220" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Incident Desk — Exception Filter</text>
  <text x="667" y="248" text-anchor="middle" font-size="16" fill="#555">Turns any refusal or crash into one safe report — quoting the Front Desk badge #</text>
</svg>`;

/* SVG 2 — Bản đồ 5 lớp NestJS gán YC1–YC4. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs>
    <marker id="ab2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <g>
    <rect x="4" y="10" width="162" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="85" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Middleware</text>
    <text x="85" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">YC1 · req.id</text>
    <text x="85" y="92" text-anchor="middle" font-size="16" fill="#555">for '{*path}'</text>
  </g>
  <g>
    <rect x="192" y="10" width="162" height="96" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="273" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">APP_GUARD</text>
    <text x="273" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#e08a1e">YC3 · Auth</text>
    <text x="273" y="92" text-anchor="middle" font-size="16" fill="#555">@Public/@Roles</text>
  </g>
  <g>
    <rect x="380" y="10" width="162" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="461" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Interceptor</text>
    <text x="461" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">YC2 · start t0</text>
    <text x="461" y="92" text-anchor="middle" font-size="16" fill="#555">before handler</text>
  </g>
  <g>
    <rect x="568" y="10" width="162" height="96" rx="10" fill="#f5f0ff" stroke="#7c4dff" stroke-width="2.5"/>
    <text x="649" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#5e35b1">Pipe</text>
    <text x="649" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#7c4dff">ParseIntPipe</text>
    <text x="649" y="92" text-anchor="middle" font-size="16" fill="#555">:id → number</text>
  </g>
  <g>
    <rect x="756" y="10" width="162" height="96" rx="10" fill="#f4f4f4" stroke="#404040" stroke-width="2.5"/>
    <text x="837" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Controller</text>
    <text x="837" y="68" text-anchor="middle" font-size="16" fill="#555">Rooms routes</text>
    <text x="837" y="92" text-anchor="middle" font-size="16" fill="#555">list · one · …</text>
  </g>
  <g>
    <rect x="944" y="10" width="162" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="1025" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Interceptor</text>
    <text x="1025" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">YC2 · log ms</text>
    <text x="1025" y="92" text-anchor="middle" font-size="16" fill="#555">tap(next/error)</text>
  </g>
  <line x1="166" y1="58" x2="189" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab2)"/>
  <line x1="354" y1="58" x2="377" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab2)"/>
  <line x1="542" y1="58" x2="565" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab2)"/>
  <line x1="730" y1="58" x2="753" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab2)"/>
  <line x1="918" y1="58" x2="941" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab2)"/>
  <line x1="273" y1="106" x2="273" y2="152" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar2)"/>
  <text x="283" y="136" font-size="16" font-weight="700" fill="#c0392b">401/403</text>
  <line x1="649" y1="106" x2="649" y2="152" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar2)"/>
  <text x="659" y="136" font-size="16" font-weight="700" fill="#c0392b">400</text>
  <line x1="837" y1="106" x2="837" y2="152" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#ar2)"/>
  <text x="847" y="136" font-size="16" font-weight="700" fill="#c0392b">404/500</text>
  <rect x="192" y="155" width="914" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="649" y="184" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">APP_FILTER · ProblemFilter (YC4) — @Catch() catches every error</text>
  <text x="649" y="210" text-anchor="middle" font-size="16" fill="#555">application/problem+json with requestId · hides 5xx stack &amp; DB host</text>
</svg>`;

/* SVG 3 — Ba đường chạy chứng minh thứ tự tầng trong test. */
const orderTracesSvg = () => {
  const pill = (x, y, txt, fill, stroke, tc, dash = false) =>
    `<rect x="${x}" y="${y}" width="108" height="44" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ''}/>` +
    `<text x="${x + 54}" y="${y + 28}" text-anchor="middle" font-size="16" font-weight="700" fill="${tc}">${txt}</text>`;
  const arr = (x, y, col) => `<line x1="${x}" y1="${y + 22}" x2="${x + 14}" y2="${y + 22}" stroke="${col}" stroke-width="2.5"/>`;
  const row = (y, route, sub, rc, stages, outTxt, outBg, outBd, outTc) => {
    let s = `<rect x="4" y="${y}" width="234" height="56" rx="8" fill="#fff" stroke="${rc}" stroke-width="2"/>` +
      `<text x="16" y="${y + 24}" font-size="16" font-weight="800" fill="${rc}" font-family="Menlo,monospace">${route}</text>` +
      `<text x="16" y="${y + 46}" font-size="16" fill="#555">${sub}</text>`;
    stages.forEach(([t, fl, st, tc, d], i) => {
      const px = 254 + i * 124;
      s += pill(px, y + 6, t, fl, st, tc, d);
      if (i < 4) s += arr(px + 108, y + 6, d ? '#ccc' : '#888');
    });
    s += `<rect x="880" y="${y + 6}" width="224" height="44" rx="8" fill="${outBg}" stroke="${outBd}" stroke-width="2.5"/>` +
      `<text x="992" y="${y + 34}" text-anchor="middle" font-size="17" font-weight="800" fill="${outTc}">${outTxt}</text>`;
    return s;
  };
  return `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">` +
    row(6, 'GET /rooms/1', 'student · 200 OK', '#1f6b40', [
      ['MW ✓', '#eef4fa', '#336791', '#245077', false],
      ['Guard ✓', '#f1f9f4', '#2f7d4f', '#1f6b40', false],
      ['Intercept', '#f1f9f4', '#2f7d4f', '#1f6b40', false],
      ['Pipe ✓', '#f1f9f4', '#2f7d4f', '#1f6b40', false],
      ['Handler', '#f1f9f4', '#2f7d4f', '#1f6b40', false],
    ], 'Audit ✓ · 200', '#f1f9f4', '#2f7d4f', '#1f6b40') +
    row(76, '/rooms/1/nhat-ky', 'student · 403 denied', '#c0392b', [
      ['MW ✓', '#eef4fa', '#336791', '#245077', false],
      ['Guard ✗', '#fdf0ee', '#c0392b', '#a52a1d', false],
      ['skipped', '#f7f7f7', '#bbb', '#999', true],
      ['skipped', '#f7f7f7', '#bbb', '#999', true],
      ['skipped', '#f7f7f7', '#bbb', '#999', true],
    ], 'NO audit line!', '#fdf0ee', '#c0392b', '#a52a1d') +
    row(146, 'GET /rooms/abc', 'student · 400 bad id', '#b85a2b', [
      ['MW ✓', '#eef4fa', '#336791', '#245077', false],
      ['Guard ✓', '#f1f9f4', '#2f7d4f', '#1f6b40', false],
      ['Intercept', '#fff7ef', '#e08a1e', '#b85a2b', false],
      ['Pipe ✗', '#fdf0ee', '#c0392b', '#a52a1d', false],
      ['skipped', '#f7f7f7', '#bbb', '#999', true],
    ], 'Audit ✓ · 400', '#fff7ef', '#e08a1e', '#b85a2b') +
    `</svg>`;
};

/* SVG 4 — Sự cố Equifax 2017: 19 tháng mù giám sát + OWASP A09. */
const equifaxSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <rect x="14" y="8" width="1082" height="114" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Equifax outgoing traffic monitor — 19-month visibility gap</text>
  <rect x="64" y="48" width="690" height="36" rx="8" fill="#c0392b"/>
  <text x="409" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">19 MONTHS — expired cert · NO visibility on exfiltration</text>
  <rect x="754" y="48" width="290" height="36" rx="8" fill="#2f7d4f"/>
  <text x="899" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Cert renewed → breach seen</text>
  <circle cx="64" cy="66" r="10" fill="#fff" stroke="#c0392b" stroke-width="4"/>
  <circle cx="754" cy="66" r="10" fill="#fff" stroke="#2f7d4f" stroke-width="4"/>
  <text x="64" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">expired</text>
  <text x="754" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">2017</text>

  <rect x="14" y="136" width="344" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="186" y="178" text-anchor="middle" font-size="32" font-weight="800" fill="#a52a1d">19 months</text>
  <text x="186" y="212" text-anchor="middle" font-size="16" fill="#555">expired cert on outgoing monitor</text>

  <rect x="383" y="136" width="344" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="178" text-anchor="middle" font-size="32" font-weight="800" fill="#b85a2b">300+ certs</text>
  <text x="555" y="212" text-anchor="middle" font-size="16" fill="#555">79 on business-critical domains</text>

  <rect x="752" y="136" width="344" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="924" y="178" text-anchor="middle" font-size="32" font-weight="800" fill="#245077">OWASP A09</text>
  <text x="924" y="212" text-anchor="middle" font-size="16" fill="#555">Logging &amp; Monitoring Failures</text>
</svg>`;

/* SVG 5 — ArgumentsHost (Filter) vs ExecutionContext (Guard). */
const hostVsCtxSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <rect x="8" y="8" width="524" height="212" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="270" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">ProblemFilter → ArgumentsHost</text>
  <rect x="30" y="54" width="480" height="68" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="270" y="82" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">switchToHttp() → req, res</text>
  <text x="270" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">getClass() ✗&#160;&#160;·&#160;&#160;getHandler() ✗</text>
  <rect x="30" y="136" width="480" height="68" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="270" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">"hanhDong": "undefined.undefined"</text>
  <text x="270" y="191" text-anchor="middle" font-size="16" fill="#555">Filter does not know which action was tried</text>

  <text x="555" y="122" text-anchor="middle" font-size="22" font-weight="800" fill="#666">vs</text>

  <rect x="578" y="8" width="524" height="212" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">AuthGuard → ExecutionContext</text>
  <rect x="600" y="54" width="480" height="68" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="840" y="82" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">extends ArgumentsHost +</text>
  <text x="840" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">getClass() ✓&#160;&#160;·&#160;&#160;getHandler() ✓</text>
  <rect x="600" y="136" width="480" height="68" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="840" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">"hanhDong": "RoomsController.nhatKy"</text>
  <text x="840" y="191" text-anchor="middle" font-size="16" fill="#555">Knows BOTH the handler AND the 401/403 reason</text>
</svg>`;

/* SVG 6 — Cây quyết định chọn tầng cho yêu cầu mới. */
const decisionTreeSvg = () => {
  const rows = [
    ['Must run for 404s & before logs?', 'Middleware', 'req.id · CORS · helmet', '#336791', '#eef4fa'],
    ['Allow or deny via route metadata?', 'Guard (APP_GUARD)', 'auth · @Roles · @Public', '#e08a1e', '#fff7ef'],
    ['Wrap handler (timing / result)?', 'Interceptor', 'audit · cache · envelope', '#2f7d4f', '#f1f9f4'],
    ['Transform or validate arguments?', 'Pipe', 'ParseIntPipe · DTO checks', '#7c4dff', '#f5f0ff'],
    ['Turn any error into one response?', 'Filter (APP_FILTER)', 'problem+json · safe 5xx', '#c0392b', '#fdf0ee'],
  ];
  let s = `<svg viewBox="0 0 1110 386" width="1110" height="386" font-family="Arial">` +
    `<defs><marker id="ad6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>` +
    `<rect x="6" y="140" width="214" height="106" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>` +
    `<text x="113" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Where does</text>` +
    `<text x="113" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">this job go?</text>`;
  rows.forEach(([q, layer, ex, col, bg], i) => {
    const y = 8 + i * 76, cy = y + 31;
    s += `<path d="M220,193 L266,${cy}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ad6)"/>`;
    s += `<rect x="270" y="${y}" width="404" height="62" rx="10" fill="#fff" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="472" y="${y + 37}" text-anchor="middle" font-size="18" font-weight="700" fill="#333">${q}</text>`;
    s += `<line x1="674" y1="${cy}" x2="712" y2="${cy}" stroke="${col}" stroke-width="3" marker-end="url(#ad6)"/>`;
    s += `<rect x="716" y="${y}" width="388" height="62" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="910" y="${y + 27}" text-anchor="middle" font-size="19" font-weight="800" fill="${col}">${layer}</text>`;
    s += `<text x="910" y="${y + 50}" text-anchor="middle" font-size="16" fill="#555">${ex}</text>`;
  });
  return s + `</svg>`;
};

/* SVG 7 — Bẫy timeout interceptor: 408 trả về nhưng Promise vẫn chạy. */
const timeoutTrapSvg = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs>
    <marker id="ao7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="22" width="136" height="130" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="74" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">POST</text>
  <text x="74" y="106" text-anchor="middle" font-size="16" fill="#555">/bookings</text>

  <line x1="142" y1="49" x2="159" y2="49" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ao7)"/>
  <line x1="142" y1="125" x2="159" y2="125" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ao7)"/>

  <rect x="162" y="22" width="322" height="54" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="323" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">RxJS timeout() waiting…</text>

  <rect x="162" y="98" width="322" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="323" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Handler Promise starts I/O…</text>

  <text x="502" y="15" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">timeout!</text>
  <line x1="502" y1="21" x2="502" y2="158" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <line x1="484" y1="125" x2="517" y2="125" stroke="#e08a1e" stroke-width="3" marker-end="url(#ao7)"/>

  <rect x="520" y="22" width="302" height="54" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="671" y="55" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">408 returned to client</text>

  <rect x="520" y="98" width="302" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="671" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Keeps running — NOT cancelled!</text>

  <line x1="822" y1="49" x2="839" y2="49" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar7)"/>
  <line x1="822" y1="125" x2="839" y2="125" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar7)"/>

  <rect x="842" y="22" width="262" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="973" y="55" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Client retries → duplicate?</text>

  <rect x="842" y="98" width="262" height="54" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="973" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">DB write still commits!</text>
</svg>`;

/* Bộ icon nét mảnh cho icards. */
const icoTag = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="1"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.7' }, [
  /* 1 — Bìa */
  {
    cover: true,
    t: 'Lab: An audit trail —<br>every action leaves a trace',
    sub: 'Request id · timing · role check · unified errors.<br>Putting each requirement in the right NestJS layer.',
  },

  /* 2 — Mục tiêu bài */
  {
    t: 'What you will build in this lab',
    body: `
<p style="margin:0">A university needs an <b>audit trail</b> for its lab-booking API: who did what, when, with what result, and a way to link any complaint to one exact log line.</p>
${icards([
  [icoTag, 'YC1 · Request ID', 'Accept a valid upstream <b>x-request-id</b> or generate a UUID; echo it back on every response.'],
  [icoClock, 'YC2 · Audit & timing', 'Write one line per handler call: <b>reqId</b>, user, <b>Class.method</b>, status code, duration in ms.'],
  [icoShield, 'YC3 · Deny by default', 'Every route requires an API key unless marked <b>@Public()</b>; method <b>@Roles</b> overrides class.'],
  [icoAlert, 'YC4 · Unified errors', 'Return <b>problem+json</b> with <b>requestId</b> on every failure; hide stack &amp; DB host on 5xx.'],
], 2, { fs: 20 })}
${box('Main skill being tested', 'Not just writing NestJS classes — <b>choosing which of the five Chapter 3 layers owns each job</b>, and proving the order with tests.', 'lam')}`,
  },

  /* 3 — Ví dụ đời thường trước */
  {
    t: 'Everyday example first: a secure lab building',
    body: `
${buildingSvg()}
<p style="font-size:22px;margin:0">Each desk sits at a specific door for a reason: the <b>Front Desk</b> stamps everyone first, the <b>Badge Gate</b> stops intruders before the <b>Timer Desk</b> logs room use, and the <b>Incident Desk</b> handles every failure consistently.</p>
${two(
  box('Why not one giant desk?', 'Mixing badge checks, timing, and error reports into every controller duplicates code and leaves new routes unprotected.', 'do2'),
  box('Why order matters', 'Because the Badge Gate runs <b>before</b> the Timer Desk, refused visitors never enter the room — and never trigger the room timer.', 'xanh'),
)}`,
  },

  /* 4 — Đề bài 4 yêu cầu */
  {
    t: 'The brief (90 min): four requirements',
    body: `
${bang(['#', 'Requirement', 'Pass when'], [
  ['YC1', `Every request has an id; accept valid upstream ${c('x-request-id')}, else generate UUID; return it in the header.`, `${c('gw-123')} is kept; ${c('<script>')} is replaced.`],
  ['YC2', `One audit line per handler call: ${c('reqId')}, user, action as ${c('Class.method')}, result status, duration.`, `Line's ${c('reqId')} matches response header; 404 and 400 calls are logged too.`],
  ['YC3', `Deny by default: every route needs an API key unless ${c('@Public()')}; method ${c('@Roles')} overrides class.`, `401 without key, 403 for student on teacher-only route, ${c('GET /rooms')} open.`],
  ['YC4', `Every error is ${c('problem+json')} with ${c('requestId')}; 5xx reveals nothing about infrastructure.`, `500 body has no IP, no ${c('ECONNREFUSED')}, no stack.`],
], { crit: true, co: 19 })}
${box('Before writing a single line of code', 'Write one line per requirement: <b>"YC1 ⇒ layer …, because …"</b> — then check your choices against the pipeline map.', 'lam')}`,
  },

  /* 5 — Điểm xuất phát: RoomsController */
  {
    t: 'Starting point: RoomsController & API keys',
    body: `
${ts(`@Controller('rooms')
@Roles(['sv', 'gv'])
export class RoomsController {
  @Get() @Public() list() { return [{ id: 1, ten: 'Lab 401' }]; }
  @Get(':id') one(@Param('id', ParseIntPipe) id: number) {
    if (id !== 1) throw new NotFoundException(\`Không có phòng \${id}\`, { errorCode: 'ROOM_NOT_FOUND' });
    return { id, ten: 'Lab 401' };
  }
  @Get(':id/nhat-ky') @Roles(['gv'])
  nhatKy(@Param('id', ParseIntPipe) id: number) { return { id, nhatKy: [] }; }
  @Get(':id/hong') hong() { throw new Error('connect ECONNREFUSED 10.0.3.15:5432'); }
}`, { sm: true, hl: [2, 4, 9, 11] })}
${bang(['Route', 'Access', 'Behavior & lab API keys'], [
  [`${c('GET /rooms')}`, `${c('@Public()')}`, 'Open without API key'],
  [`${c('GET /rooms/:id')}`, `${c('sv')} or ${c('gv')}`, `200 for id 1 · 404 (${c('ROOM_NOT_FOUND')}) · 400 via ${c('ParseIntPipe')}`],
  [`${c('GET /rooms/:id/nhat-ky')}`, `${c('@Roles([\'gv\'])')}`, `Overrides class → student ${c('k-sv-0001')} (${c('an')}) gets 403`],
  [`${c('GET /rooms/:id/hong')}`, `${c('sv')} or ${c('gv')}`, `Throws DB IP (${c('10.0.3.15:5432')}); teacher key ${c('k-gv-0002')} (${c('binh')})`],
], { crit: true, co: 17 })}`,
  },

  /* 6 — Chọn lớp + Sơ đồ 5 tầng */
  {
    t: 'Layer choices: mapping YC1–YC4 onto the pipeline',
    body: `
${pipelineSvg()}
${bang(['Req.', 'Layer', 'Why not another layer?'], [
  ['YC1', 'Middleware', 'Must exist even for 404s and rejected requests, and before anything logs.'],
  ['YC2', 'Interceptor', `Needs ${c('Class.method')} (middleware cannot know it) and the result or error.`],
  ['YC3', `Global guard (${c('APP_GUARD')})`, 'Needs route metadata; global so new controllers are closed by default.'],
  ['YC4', `Global filter (${c('APP_FILTER')})`, 'The only layer that sees every error, including those from guards and pipes.'],
], { crit: true, co: 18 })}`,
  },

  /* 7 — YC1: RequestIdMiddleware */
  {
    t: 'YC1 — RequestIdMiddleware: clean id on every request',
    body: `
${ts(`import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const goi = req.header('x-request-id');
    const id = goi && /^[\\w-]{1,64}$/.test(goi) ? goi : randomUUID();
    (req as any).id = id;
    res.setHeader('x-request-id', id);
    next();
  }
}`, { sm: true, hl: [7, 8, 10] })}
${vsd(
  `<p style="font-size:19px;margin:0">Trusting ${c('x-request-id')} blindly</p><p style="font-size:18px;margin:6px 0 0">Header ${c('<script>')} or newline ${c('\\n')} goes straight into headers and JSON logs — log forging &amp; header injection.</p>`,
  `<p style="font-size:19px;margin:0">Allow-list ${c('/^[\\w-]{1,64}$/')}</p><p style="font-size:18px;margin:6px 0 0">Valid upstream id (${c('gw-123')}) is preserved for tracing; dirty input is replaced with a fresh ${c('randomUUID()')}.</p>`,
  '✗ Blindly copy header',
  '✓ Validate or replace',
)}`,
  },

  /* 8 — YC3: AuthGuard */
  {
    t: 'YC3 — AuthGuard: deny by default & role override',
    body: `
${ts(`@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const dich = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride(Public, dich)) return true;
    const req = ctx.switchToHttp().getRequest();
    const ai = Object.entries(KHOA).find(([k]) => bang(k, req.header('x-api-key') ?? ''))?.[1];
    if (!ai) throw new UnauthorizedException('Thiếu hoặc sai x-api-key');
    req.user = ai;
    const can = this.reflector.getAllAndOverride(Roles, dich);
    return !can || can.some((v) => ai.vaiTro.includes(v));
  }
}`, { sm: true, hl: [5, 6, 8, 11] })}
${two(
  box('Typed decorators & override', `${c('Reflector.createDecorator')} creates ${c('@Public()')} &amp; ${c('@Roles()')}. Passing ${c('[handler, class]')} lets method ${c('@Roles')} override class.`, 'lam'),
  box('Constant-time key check', `${c('bang(a, b)')} checks length then runs ${c('timingSafeEqual')} — blocking timing leaks on <span style="white-space:nowrap">${c('x-api-key')}</span>.`, 'xanh'),
)}`,
  },

  /* 9 — YC2: AuditSink & AuditInterceptor */
  {
    t: 'YC2 — AuditInterceptor: timing & Class.method',
    body: `
${ts(`@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly sink: AuditSink) {}
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest(), t0 = performance.now();
    const dong = (ketQua: number) => this.sink.ghi({ reqId: req.id, nguoiDung: req.user?.ten ?? null,
      hanhDong: \`\${ctx.getClass().name}.\${ctx.getHandler().name}\`, ketQua,
      ms: Math.round(performance.now() - t0) });
    return next.handle().pipe(tap({
      next: () => dong(ctx.switchToHttp().getResponse().statusCode),
      error: (e) => dong(e instanceof HttpException ? e.getStatus() : 500),
    }));
  }
}`, { sm: true, hl: [7, 10, 11] })}
${two(
  box('AuditSink (DongKiemToan)', `In the lab: pushes to ${c('dong[]')} and prints JSON when ${c('IN_LOG')} is set. In production: writes to an ${c('audit_log')} table or log service.`, 'lam'),
  box('Both next & error tapped', `${c('tap({ next, error })')} logs successes (200) <b>and</b> handler/pipe errors (400, 404, 500) without swallowing the exception.`, 'xanh'),
)}`,
  },

  /* 10 — YC4: ProblemFilter */
  {
    t: 'YC4 — ProblemFilter: unified problem+json & safe 5xx',
    body: `
${ts(`catch(err: unknown, host: ArgumentsHost) {
  const ctx = host.switchToHttp(), req = ctx.getRequest(), res = ctx.getResponse();
  const http = err instanceof HttpException, body = http ? err.getResponse() : undefined;
  const status = http ? err.getStatus() : (err as any)?.status ?? 500;
  const detail = status >= 500 ? 'Lỗi phía máy chủ — đã ghi log.'
    : typeof body === 'string' ? body : (body as any)?.message ?? (err as any)?.message;
  if (status >= 500) this.log.error(\`[\${req.id}] \${(err as Error)?.stack ?? err}\`);
  this.host.httpAdapter.setHeader(res, 'content-type', 'application/problem+json');
  this.host.httpAdapter.reply(res, {
    type: \`https://lab-booking.example/errors/\${(http && err.errorCode) || status}\`,
    title: http ? err.name : 'Internal Server Error', status, detail,
    instance: req.originalUrl, requestId: req.id,
  }, status);
}`, { sm: true, hl: [5, 7, 8, 12] })}
${two(
  box('@Catch() + HttpAdapterHost', 'Catches <b>every</b> error (guard, pipe, handler, unknown). 5xx returns a generic detail — zero DB host or stack leak.', 'xanh'),
  box('Server log keeps the full error', `${c('this.log.error(`[${req.id}] ...`)')} links the user's support ticket straight to the stack trace.`, 'lam'),
)}`,
  },

  /* 11 — AppModule & APP_* vs useGlobal* */
  {
    t: 'Wiring globally: AppModule via APP_* tokens',
    body: `
${ts(`@Module({
  controllers: [RoomsController],
  providers: [
    AuditSink,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule implements NestModule {
  configure(c: MiddlewareConsumer) { c.apply(RequestIdMiddleware).forRoutes('{*path}'); }
}`, { sm: true, hl: [5, 6, 7, 11] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('app.useGlobalGuards(new AuthGuard())')} in ${c('main.ts')}</p><ul style="font-size:18px;margin-top:6px"><li>Lives <b>outside DI</b> — cannot inject ${c('Reflector')} or ${c('AuditSink')}</li><li>Missing when ${c('Test.createTestingModule')} compiles ${c('AppModule')}</li></ul>`,
  `<p style="font-size:19px;margin:0">${c('{ provide: APP_GUARD, useClass: AuthGuard }')} in ${c('AppModule')}</p><ul style="font-size:18px;margin-top:6px"><li>Managed by DI — injects ${c('Reflector')}, ${c('AuditSink')}, ${c('HttpAdapterHost')}</li><li>Included in test modules &amp; replaceable via ${c('overrideProvider')}</li></ul>`,
  '✗ Manual in main.ts',
  '✓ APP_* tokens in module',
)}`,
  },

  /* 12 — Chứng minh: test ghim thứ tự */
  {
    t: 'Prove it: tests that pin pipeline order',
    body: `
${orderTracesSvg()}
${term(` RUN  v4.1.12 ~/nst-lab
 ✓ audit.spec.ts > thành công: ghi đủ trường, id trả về khớp id trong log 24ms
 ✓ audit.spec.ts > nhận id từ phía trước nếu hợp lệ, thay nếu bẩn 7ms
 ✓ audit.spec.ts > lỗi 404 do service: interceptor vẫn ghi, filter trả problem+json 4ms
 ✓ audit.spec.ts > THỨ TỰ: guard chặn (401/403) ⇒ interceptor CHƯA chạy ⇒ không log 6ms
 ✓ audit.spec.ts > THỨ TỰ: pipe chạy SAU interceptor ⇒ id sai (400) vẫn có log 2ms
 ✓ audit.spec.ts > 500: không lộ IP/cổng DB ra client 3ms
 Test Files  1 passed (1) · Tests  6 passed (6) · Duration  663ms`, { sm: true, hl: [5, 6], title: 'vitest · src/lab37/audit.spec.ts' })}
<p style="font-size:20px;margin:0">Two tests pin <b>execution order</b>, not just features: if anyone moves audit logging to middleware or changes guard wiring, these two tests fail immediately.</p>`,
  },

  /* 13 — Chạy như production (curl + stdout + điểm mù 403) */
  {
    t: 'Run it like production — and spot what is missing',
    body: `
${term(`$ curl localhost:3000/rooms/1 -H 'x-api-key: k-sv-0001' -H 'x-request-id: gw-7f3a'
{"id":1,"ten":"Lab 401"}   | x-request-id: gw-7f3a
$ curl localhost:3000/rooms/1/nhat-ky -H 'x-api-key: k-sv-0001'
{"type":"…/errors/403","status":403,"detail":"Forbidden resource","requestId":"3ae968ab-…"}
$ curl localhost:3000/rooms/1/hong -H 'x-api-key: k-gv-0002'
{"type":"…/errors/500","status":500,"detail":"Lỗi phía máy chủ — đã ghi log.","requestId":"03b09156-…-cf29"}`, { sm: true, hl: [4, 6], title: 'client · curl responses' })}
${term(`## server stdout (audit log + error log)
{"reqId":"gw-7f3a","nguoiDung":"an","hanhDong":"RoomsController.one","ketQua":200,"ms":0}
{"reqId":"03b09156-…-cf29","nguoiDung":"binh","hanhDong":"RoomsController.hong","ketQua":500,"ms":0}
[Nest] ERROR [Loi] [03b09156-…-cf29] Error: connect ECONNREFUSED 10.0.3.15:5432`, { sm: true, hl: [3, 4], title: 'server · stdout' })}
${box('Spot the blind spot!', 'The 500 correlates cleanly via <b>03b09156-…-cf29</b> while hiding <b>10.0.3.15:5432</b> from the client. <b>What is missing?</b> The <b>403</b> — the student who probed the teacher-only route left <b>zero trace</b>!', 'do2')}`,
  },

  /* 14 — Sự cố thật: Equifax 2017 & OWASP A09 */
  {
    t: 'Real incident: Equifax (2017) & OWASP A09',
    body: `
${equifaxSvg()}
${two(
  box('US House Oversight Report (Dec 2018)', 'The digital certificate on Equifax’s outgoing traffic inspection device had expired for <b>19 months</b> — leaving <i>"no visibility on the exfiltration of data during the time of the cyberattack"</i>. Over 300 certificates had expired, 79 on business-critical domains.', 'lam'),
  box('Lesson for our audit trail', 'Refused attempts (401/403) are often the <b>first sign of an attack</b>. An audit trail that only records successes is blind at the exact moment someone probes your system.', 'do2'),
)}`,
  },

  /* 15 — Bài tập thêm: vì sao Filter hỏng & Guard đúng */
  {
    t: 'Extra exercise: why logging 403 in the Filter fails',
    body: `
<p style="font-size:21px;margin:0"><b>Task (30 min):</b> Record denied attempts (401/403) in the audit trail too, with the exact ${c('Class.method')}.</p>
${hostVsCtxSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Natural first idea: log 401/403 inside ${c('ProblemFilter')}, since every error arrives there.</p><p style="font-size:18px;margin:6px 0 0">Test fails: ${c('"hanhDong": "undefined.undefined"')} — ${c('ArgumentsHost')} carries no handler metadata.</p>`,
  `<p style="font-size:19px;margin:0">Inject ${c('AuditSink')} into ${c('AuthGuard')} and log before throwing ${c('401')}/${c('403')}.</p><p style="font-size:18px;margin:6px 0 0">The guard is the <b>only layer</b> that knows both ${c('Class.method')} and the refusal reason.</p>`,
  '✗ Attempt 1: ProblemFilter',
  '✓ Fix: AuthGuard',
)}`,
  },

  /* 16 — Lời giải bài tập thêm + test xanh */
  {
    t: 'Exercise solution: logging denials in AuthGuard',
    body: `
${ts(`constructor(private readonly reflector: Reflector, private readonly sink: AuditSink) {}
canActivate(ctx: ExecutionContext) {
  // … @Public() check & lookup user 'ai' from x-api-key …
  const tuChoi = (ketQua: number, nguoiDung: string | null) => this.sink.ghi({
    reqId: req.id, nguoiDung, hanhDong: \`\${ctx.getClass().name}.\${ctx.getHandler().name}\`, ketQua, ms: 0 });
  if (!ai) { tuChoi(401, null); throw new UnauthorizedException('Thiếu hoặc sai x-api-key'); }
  req.user = ai; const can = this.reflector.getAllAndOverride(Roles, dich);
  if (can && !can.some((v) => ai.vaiTro.includes(v))) {
    tuChoi(403, ai.ten); throw new ForbiddenException();
  }
  return true;
}`, { sm: true, hl: [1, 4, 6, 9] })}
${term(` RUN  v4.1.12 ~/nst-lab
 ✓ src/lab37z/audit.spec.ts > BÀI TẬP: lần bị từ chối (401/403) cũng được ghi, đúng hành động 5ms
 Test Files  1 passed (1) · Tests  6 passed (6) · Duration  626ms`, { sm: true, hl: [2], title: 'vitest · src/lab37z/audit.spec.ts' })}
${box('Updated assertion in audit.spec.ts', `Expects ${c('sink.dong')} to record both <b>401</b> (${c('null')}, ${c('RoomsController.one')}) and <b>403</b> (${c("'an'")}, ${c('RoomsController.nhatKy')}).`, 'xanh')}`,
  },

  /* 17 — Cây quyết định chọn tầng */
  {
    t: 'Decision rule: which layer owns a new requirement?',
    body: `
${decisionTreeSvg()}
${box('Three questions to decide in 5 seconds', '1) <b>Must it run for 404s?</b> → Middleware · 2) <b>Does it need the handler?</b> → Guard / Interceptor / Pipe · 3) <b>Does it need the result or error?</b> → Interceptor / Filter.', 'xanh')}`,
  },

  /* 18 — Phỏng vấn (1/2) */
  {
    t: 'Interview prep (1/2): pipeline, DI & private-by-default',
    body: `
${bang(['Interview question', 'Strong, concise answer'], [
  ['1. Middleware, guard, interceptor, pipe, filter — what goes where?', 'Middleware: every HTTP request, no handler (request id, CORS, helmet). Guard: allow/deny (auth, roles). Interceptor: wrap handler (timing, envelope, cache, timeout). Pipe: transform/validate args. Filter: errors → responses. Always add one order consequence: <b>guard rejects ⇒ interceptor never runs</b>.'],
  [`2. Why ${c('APP_GUARD')} instead of ${c('app.useGlobalGuards()')}?`, `<b>DI</b> (injects ${c('Reflector')}, config, services like ${c('AuditSink')}) and <b>testability</b> (included in testing modules; ${c('overrideProvider')} swaps it). ${c('new X()')} in ${c('main.ts')} lives outside the container.`],
  ['3. How do you make routes private by default?', `Global ${c('APP_GUARD')} + ${c('@Public()')} via ${c('Reflector.createDecorator')}, read with ${c('getAllAndOverride([handler, class])')}. Every guard in the chain must honour ${c('@Public()')}, backed by a test calling new routes anonymously.`],
], { crit: true, co: 18 })}
${two(
  box('How to stand out on Q1', 'Never stop at definitions — state the <b>exact order</b> (Middleware → Guard → Interceptor → Pipe → Handler → Interceptor → Filter) and one consequence.', 'lam'),
  box('How to stand out on Q2 & Q3', `Tie both answers to <b>testing</b>: ${c('APP_GUARD')} supports ${c('overrideProvider')}, and private-by-default is enforced by an anonymous-call test.`, 'xanh'),
)}`,
  },

  /* 19 — Phỏng vấn (2/2) + Đi làm thật */
  {
    t: 'Interview prep (2/2): safe 500s, 408 trap & on the job',
    body: `
${timeoutTrapSvg()}
${two(
  cot(
    box('4. What should a 500 response contain?', `Stable ${c('problem+json')} shape, ${c('requestId')}, and one generic sentence. Never return ${c('err.message')} or stack of unknown errors — they leak hosts, users, and paths (<b>CWE-209</b>). Log full details under the same id.`, 'lam'),
    box('5. Timeout returns 408 — is work cancelled?', `<b>No!</b> RxJS ${c('timeout')} only stops waiting. Real cancellation requires passing an ${c('AbortSignal')} to I/O, plus <b>idempotent</b> operations so client retries are safe.`, 'do2'),
  ),
  box('💼 On the job: outsourcing & OJT reviews', `<p style="margin:0;font-size:20px">Audit trails are contractual in <b>banking, insurance, and healthcare</b> projects:</p><ul style="margin-top:8px;font-size:19px"><li><i>"Log every access to customer data, including failed ones, retain for 5 years."</i></li><li>Engineering work = this lab + shipping logs to an <b>append-only store</b> the app cannot alter.</li><li>Explaining <b>why 403 is logged in the guard, not the filter</b> gets noticed in OJT reviews.</li></ul>`, 'xanh'),
)}`,
  },

  /* 20 — Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('GET /rooms/abc')} (400) produce an audit line while ${c('GET /rooms/1/nhat-ky')} as a student (403) did not — before the exercise fix?</li>
<li>Why does logging 401/403 inside ${c('ProblemFilter')} fail to record ${c('Class.method')}?</li>
<li>Why must ${c('RequestIdMiddleware')} validate ${c('x-request-id')} instead of copying any string sent by the client?</li>
</ol>
${box('Answers', `<p style="margin:0;font-size:20px"><b>1)</b> Pipeline order: <b>Guard → Interceptor → Pipe</b>. A 403 stops before the interceptor starts; a 400 from ${c('ParseIntPipe')} fails <i>inside</i> it, so ${c('tap({ error })')} logs it.</p><p style="margin:6px 0 0;font-size:20px"><b>2)</b> Filters receive ${c('ArgumentsHost')} (no ${c('getClass()')}/${c('getHandler()')}); only ${c('ExecutionContext')} in the guard knows the handler.</p><p style="margin:6px 0 0;font-size:20px"><b>3)</b> Raw headers like ${c('<script>')} or newlines enable header/log injection; allow-listing ${c('/^[\\w-]{1,64}$/')} keeps valid IDs and replaces dirty ones with a UUID.</p>`, 'xanh')}`,
  },

  /* 21 — Tóm tắt & bước tiếp theo */
  {
    t: 'Summary & where to go next',
    to: true,
    giua: true,
    body: `
<ul>
<li>Map every requirement by asking: <b>needs handler? needs result? must run for 404s?</b></li>
<li>Register global guard, interceptor, and filter via <b>${c('APP_*')}</b>; middleware via <b>${c('configure()')}</b></li>
<li>Write tests that <b>pin layer order</b>, not only happy-path features</li>
<li><b>Log denials too (OWASP A09)</b> — in the guard, where the handler is known</li>
</ul>
${two(
  box('Go deeper on cuongthai.com', `<b>Node.js 15.2</b> — pass ${c('requestId')} down to services/repos with ${c('AsyncLocalStorage')} · <b>Testing &amp; Chapter 8</b> — testing NestJS in depth.`, 'lam'),
  box('Security references', '<b>OWASP Top 10 2021 — A09</b> (Security Logging &amp; Monitoring Failures) · <b>US House Oversight Report</b> on Equifax (Dec 2018).', ''),
)}`,
  },
]);
