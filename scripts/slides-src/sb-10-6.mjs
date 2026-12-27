/**
 * sb-10-6 — Spring Boot · Chapter 10 · Lesson 10.6 "Chapter 10 lab: pentest LabFlow, then fix it" (slide EN, 01/12/2026).
 * Nguồn: ngu-canh/bai-web.html (Chapter 10 lab + interview questions).
 * Output bộ chấm và mã lời giải lấy NGUYÊN từ bài web (chạy thật với Spring Boot 4.1.2, Spring Security 7.1.2, Bucket4j 8.14.0, PostgreSQL 16.15).
 */
import { lamDeck, java, sql, term, bang, two, box, steps, icards, iconSvg, hub, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-10-6',
  code: 'SB 10.6',
  title: 'Chapter 10 lab: pentest LabFlow, then fix it',
  sub: 'Pentest 7 holes · 3 half-fix traps · Chapter 10 interview prep',
};

/* SVG 1 (Slide 3): Cửa trước khoá xanh (happy path) nhưng 7 cửa sổ/cửa sau mở toang. */
const frontDoorSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="arrRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="10" width="485" height="230" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="252" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Front door: happy-path tests</text>
  <polygon points="152,102 252,58 352,102" fill="#e08a1e" fill-opacity=".2" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="172" y="102" width="160" height="94" rx="6" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="226" y="124" width="52" height="72" rx="4" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="252" cy="158" r="16" fill="#2f7d4f"/>
  <path d="M244,158 L250,164 L262,151" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="252" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">GET /labs · book · GET /me → 200 OK</text>

  <line x1="508" y1="125" x2="594" y2="125" stroke="#c0392b" stroke-width="4" stroke-dasharray="7 5" marker-end="url(#arrRed)"/>
  <text x="551" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">meanwhile</text>

  <rect x="605" y="10" width="495" height="230" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="852" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">7 unlocked side windows &amp; back doors</text>
  <rect x="625" y="62" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="734" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">PATCH /me → ADMIN</text>
  <text x="734" y="110" text-anchor="middle" font-size="16" fill="#555">BOPLA · hash leaked</text>
  <rect x="862" y="62" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="971" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">IDOR &amp; Self-approve</text>
  <text x="971" y="110" text-anchor="middle" font-size="16" fill="#555">cancel &amp; approve</text>
  <rect x="625" y="134" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="734" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">SQLi + pg_sleep 2s</text>
  <text x="734" y="182" text-anchor="middle" font-size="16" fill="#555">30 rows dumped</text>
  <rect x="862" y="134" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="971" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">CORS · Actuator · 429</text>
  <text x="971" y="182" text-anchor="middle" font-size="16" fill="#555">heapdump · no limit</text>
  <text x="852" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Curious students with real JWTs walk right in</text>
</svg>`;

/* SVG 2 (Slide 4): Quy trình 5 bước pentest và vá Lab 10. */
const workflowSvg = () => {
  const items = [
    ['1. Boot starter', 'Lab10App · V5', '#336791'],
    ['2. Pentest', '10.1 → 10.5', '#c0392b'],
    ['3. Fix holes', 'keep features', '#2f7d4f'],
    ['4. Report', '≥ 7 findings', '#e08a1e'],
    ['5. Grade', '8/8 × 3 runs', '#b85a2b'],
  ];
  const bw = 196, gap = 32;
  let s = `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">` +
    `<defs><marker id="wfArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach(([t, sub, m], i) => {
    const x = 2 + i * (bw + gap);
    s += `<rect x="${x}" y="12" width="${bw}" height="98" rx="12" fill="${m}" fill-opacity=".10" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="84" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    if (i < items.length - 1) {
      s += `<line x1="${x + bw + 3}" y1="61" x2="${x + bw + gap - 4}" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#wfArr)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 3 (Slide 7): So sánh thực đo Starter 1/8 vs Solution 8/8. */
const beforeAfterSvg = () => {
  let s = `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">` +
    `<defs><marker id="baArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>`;
  // Left panel: Starter 1/8
  s += `<rect x="8" y="8" width="496" height="182" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="256" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Starter (lab10/starter) — Score 1/8</text>`;
  for (let i = 0; i < 8; i++) {
    const x = 36 + i * 56, ok = i === 7;
    s += `<rect x="${x}" y="52" width="48" height="30" rx="6" fill="${ok ? '#2f7d4f' : '#c0392b'}"/>`;
    s += `<text x="${x + 24}" y="73" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${i + 1}</text>`;
  }
  s += `<text x="36" y="122" font-size="17" font-weight="700" fill="#333">pg_sleep:</text>`;
  s += `<rect x="130" y="104" width="232" height="24" rx="5" fill="#c0392b"/>`;
  s += `<text x="374" y="122" font-size="17" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">2.065802s</text>`;
  s += `<text x="36" y="164" font-size="17" fill="#555">Quote injection: <tspan font-weight="800" fill="#a52a1d">HTTP 200 · 30 rows leaked</tspan></text>`;

  // Middle arrow
  s += `<line x1="518" y1="99" x2="590" y2="99" stroke="#e08a1e" stroke-width="5" marker-end="url(#baArr)"/>`;
  s += `<text x="554" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">7 fixes</text>`;

  // Right panel: Solution 8/8
  s += `<rect x="606" y="8" width="496" height="182" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="854" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Solution — Score 8/8 (3 runs in a row)</text>`;
  for (let i = 0; i < 8; i++) {
    const x = 634 + i * 56;
    s += `<rect x="${x}" y="52" width="48" height="30" rx="6" fill="#2f7d4f"/>`;
    s += `<text x="${x + 24}" y="73" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${i + 1}</text>`;
  }
  s += `<text x="634" y="122" font-size="17" font-weight="700" fill="#333">pg_sleep:</text>`;
  s += `<rect x="728" y="104" width="12" height="24" rx="4" fill="#2f7d4f"/>`;
  s += `<text x="752" y="122" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">0.006872s</text>`;
  s += `<text x="856" y="122" font-size="16" fill="#1f6b40">(no delay)</text>`;
  s += `<text x="634" y="164" font-size="17" fill="#555">Quote injection: <tspan font-weight="800" fill="#1f6b40">400 / 0 rows · features intact</tspan></text>`;
  return s + '</svg>';
};

/* SVG 4 (Slide 9): Ma trận phân quyền BOLA vs BFLA trên 3 tuyến đặt phòng. */
const authMatrixSvg = () => {
  const cols = [
    { x: 10, w: 365, t: 'Booking endpoint' },
    { x: 385, w: 235, t: 'An (owner)' },
    { x: 630, w: 235, t: 'Lan (other student)' },
    { x: 875, w: 225, t: 'ADMIN' },
  ];
  const rows = [
    ['GET /bookings/{id}', 'BOLA (read)', ['200 OK', 'allowed', true], ['403 / 404', 'blocked', false], ['200 OK', 'allowed', true]],
    ['PATCH /bookings/{id}/cancel', 'BOLA (write)', ['200 OK', 'allowed', true], ['403 / 404', 'blocked', false], ['200 OK', 'allowed', true]],
    ['PATCH /bookings/{id}/approve', 'BFLA (role)', ['403 Forbidden', 'even owner!', false], ['403 Forbidden', 'blocked', false], ['200 OK', 'ADMIN only', true]],
  ];
  let s = `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">`;
  cols.forEach((col) => {
    s += `<rect x="${col.x}" y="8" width="${col.w}" height="44" rx="8" fill="#336791"/>`;
    s += `<text x="${col.x + col.w / 2}" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${col.t}</text>`;
  });
  rows.forEach(([ep, tag, ...cells], r) => {
    const y = 62 + r * 70;
    s += `<rect x="10" y="${y}" width="365" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>`;
    s += `<text x="24" y="${y + 28}" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">${ep}</text>`;
    s += `<text x="24" y="${y + 51}" font-size="16" font-weight="700" fill="#b85a2b">${tag}</text>`;
    cells.forEach(([code, sub, ok], cIdx) => {
      const col = cols[cIdx + 1], fill = ok ? '#f1f9f4' : '#fdf0ee', st = ok ? '#2f7d4f' : '#c0392b', tc = ok ? '#1f6b40' : '#a52a1d';
      s += `<rect x="${col.x}" y="${y}" width="${col.w}" height="62" rx="8" fill="${fill}" stroke="${st}" stroke-width="2"/>`;
      s += `<text x="${col.x + col.w / 2}" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${tc}">${code}</text>`;
      s += `<text x="${col.x + col.w / 2}" y="${y + 51}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG 5 (Slide 13): Giải phẫu dấu chấm trong mẫu CORS. */
const corsDotSvg = () => `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">
  <rect x="10" y="8" width="530" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="255" y="21" width="16" height="30" rx="5" fill="#c0392b" opacity=".2"/>
  <text x="275" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">https://*labflow.vn</text>
  <text x="275" y="79" text-anchor="middle" font-size="17" fill="#333">matches <tspan font-family="Menlo,monospace" font-weight="800" fill="#a52a1d">https://evil-labflow.vn</tspan>  (no dot!)</text>

  <rect x="570" y="8" width="530" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="809" y="21" width="28" height="30" rx="5" fill="#2f7d4f" opacity=".2"/>
  <text x="835" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">https://*.labflow.vn</text>
  <text x="835" y="79" text-anchor="middle" font-size="17" fill="#333">blocks <tspan font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">evil-labflow.vn</tspan> · explicit list is safest</text>
</svg>`;

/* SVG 6 (Slide 15): Lối tắt IDOR chỉ vá GET, quên PATCH /cancel. */
const idorPivotSvg = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs>
    <marker id="pvG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="pvR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="58" width="230" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="125" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Lan (attacker)</text>
  <text x="125" y="128" text-anchor="middle" font-size="17" fill="#555">valid student JWT</text>
  <text x="125" y="150" text-anchor="middle" font-size="16" fill="#666">targets An's booking #18</text>

  <path d="M244,90 L328,56" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pvG)"/>
  <rect x="336" y="12" width="388" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="530" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">GET /bookings/18</text>
  <text x="530" y="75" text-anchor="middle" font-size="16" fill="#555">@PreAuthorize ownership check present</text>
  <line x1="728" y1="54" x2="778" y2="54" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pvG)"/>
  <rect x="786" y="22" width="314" height="64" rx="10" fill="#2f7d4f"/>
  <text x="943" y="51" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">403 Forbidden</text>
  <text x="943" y="75" text-anchor="middle" font-size="16" fill="#e6f4ec">read is protected</text>

  <path d="M244,132 L328,166" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pvR)"/>
  <rect x="336" y="124" width="388" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="530" y="157" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">PATCH /bookings/18/cancel</text>
  <text x="530" y="187" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">missing @PreAuthorize — forgotten verb!</text>
  <line x1="728" y1="166" x2="778" y2="166" stroke="#c0392b" stroke-width="3.5" marker-end="url(#pvR)"/>
  <rect x="786" y="134" width="314" height="64" rx="10" fill="#c0392b"/>
  <text x="943" y="163" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">200 OK → CANCELLED</text>
  <text x="943" y="187" text-anchor="middle" font-size="16" fill="#fde2e0">Booking destroyed · Score 7/8</text>
</svg>`;

/* SVG 8 (Slide 18): Phản bác ngộ nhận HTTP 500 = tiêm thất bại. */
const http500Svg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <rect x="10" y="8" width="510" height="178" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Myth: "HTTP 500 means injection failed"</text>
  <rect x="44" y="56" width="442" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="265" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">status=' ... → 500 Internal Server Error</text>
  <text x="265" y="132" text-anchor="middle" font-size="18" fill="#555">Developer sees 500 and thinks data is safe.</text>
  <text x="265" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Wrong — the DB still parsed attacker SQL!</text>

  <rect x="550" y="8" width="550" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="825" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Reality: serious even with zero rows returned</text>
  <rect x="574" y="56" width="502" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="590" y="79" font-size="17" font-weight="800" fill="#245077">1. Blind boolean / timing side-channel</text>
  <text x="590" y="100" font-size="16" fill="#555">pg_sleep(2) = 2.065s → leaks data bit by bit</text>
  <rect x="574" y="118" width="502" height="52" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="590" y="141" font-size="17" font-weight="800" fill="#245077">2. Stacked statements can commit first</text>
  <text x="590" y="162" font-size="16" fill="#555">DB changes commit before the 500 error fires</text>
</svg>`;

/* SVG 9 (Slide 19): Hai luồng xử lý phỏng vấn Q4 (CORS *) và Q5 (Lộ khoá ký). */
const interviewFlowsSvg = () => {
  const drawRow = (y0, items, bw, gap, mId) => {
    let out = '';
    items.forEach(([t, sub, m], i) => {
      const x = 10 + i * (bw + gap);
      out += `<rect x="${x}" y="${y0}" width="${bw}" height="88" rx="11" fill="${m}" fill-opacity=".10" stroke="${m}" stroke-width="2.5"/>`;
      out += `<text x="${x + bw / 2}" y="${y0 + 38}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
      out += `<text x="${x + bw / 2}" y="${y0 + 67}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
      if (i < items.length - 1) {
        out += `<line x1="${x + bw + 3}" y1="${y0 + 44}" x2="${x + bw + gap - 4}" y2="${y0 + 44}" stroke="#b85a2b" stroke-width="3" marker-end="url(#${mId})"/>`;
      }
    });
    return out;
  };
  return `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
    <defs><marker id="ifArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
    <text x="10" y="24" font-size="20" font-weight="800" fill="#245077">Q4 · Frontend asks for allowedOriginPatterns("*") due to CORS errors — your response:</text>
    ${drawRow(38, [
      ['1. Inspect preflight', 'often a 401, not missing *', '#e08a1e'],
      ['2. Exact origins per env', 'dev vs staging vs prod list', '#336791'],
      ['3. Patterns? Strict rule', 'owned subdomains WITH dot', '#2f7d4f'],
    ], 338, 38, 'ifArr')}
    <text x="10" y="176" font-size="20" font-weight="800" fill="#a52a1d">Q5 · First hour after a JWT signing key leaks — incident playbook:</text>
    ${drawRow(190, [
      ['1. Rotate key', 'deploy new signing key', '#c0392b'],
      ['2. Invalidate tokens', 'sessions &amp; refresh', '#e08a1e'],
      ['3. Hunt the logs', 'spot forged tokens', '#336791'],
      ['4. Close leak path', 'Actuator · Git history', '#2f7d4f'],
    ], 246, 35, 'ifArr')}
  </svg>`;
};

/* Icon nét mảnh dùng cho icards. */
const icShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z"/><path d="M9.5 12l2 2 3.5-4"/>', '#2f7d4f');
const icBug = iconSvg('<path d="M8 6l4-2 4 2"/><rect x="7" y="8" width="10" height="11" rx="5"/><path d="M4 11h3M17 11h3M4 16h3M17 16h3M9 4l1.5 2M15 4l-1.5 2"/>', '#c0392b');
const icWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#e08a1e');
const icMic = iconSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>', '#336791');
const icTarget = iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#c0392b');
const icDoc = iconSvg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>', '#336791');
const icTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', '#b85a2b');
const icList = iconSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', '#e08a1e');
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: "Chapter 10 — The hacker's view", bai: '10.6' }, [
  {
    cover: true,
    t: 'Chapter 10 lab: pentest<br>LabFlow, then fix it',
    sub: 'Replay real HTTP attacks, close 7 holes without breaking features,<br>and master the Chapter 10 security interview.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icBug, 'Play the attacker', 'Pentest an intern’s "LabFlow 1.0" build with Chapter 10’s OWASP checklist and capture real HTTP proof for every hole.'],
      [icShield, 'Close 7 holes cleanly', 'Fix mass assignment, IDOR, BFLA, SQLi, CORS, Actuator, and login rate limits without breaking legitimate features.'],
      [icWarn, 'Dodge 3 half-fix traps', 'Dissect three real code-review shortcuts that look right on paper yet still score 7/8 against automated attacks.'],
      [icMic, 'Ace the security interview', 'Structured answers to 5 Chapter 10 questions: code review risks, IDOR tests, HTTP 500 SQLi, CORS *, leaked keys.'],
    ], 2, { fs: 20 })}
${box('Lab environment & standard', 'Graded against real HTTP attacks on <b>Spring Boot 4.1.2 · Spring Security 7.1.2 · Bucket4j 8.14.0 · PostgreSQL 16.15</b>, following the <b>OWASP API Security Top 10 (2023)</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example: locked front door, open windows',
    body: `${frontDoorSvg()}
<p style="font-size:22px;margin:0">Release is on Monday. An intern built <b>LabFlow 1.0</b> on top of Lab 9 (profile page, booking search, CORS, Actuator monitoring). Every feature works and every happy-path test is green — yet <b>7 real security holes</b> sit wide open.</p>
${two(
      box('Threat model', '<b>Students are the attackers</b>: they hold real accounts and valid JWT tokens, inspect frontend network traffic, and some are curious.', 'do2'),
      box('The lab rule', 'The grader replays real attacks over HTTP. It passes <b>only</b> when every attack fails <i>and</i> legitimate use still works.', 'xanh'),
    )}`,
  },

  {
    t: 'The pentest workflow: your 5 tasks',
    body: `${workflowSvg()}
${steps([
      `Start from ${c('lab10/starter')} (${c('labflow.Lab10App')}, Lab 9 + migration <b>V5</b> for ${c('display_name')}/${c('avatar_url')}) with <b>dev</b> profile &amp; Lab 9’s 2 env vars.`,
      `Pentest by checklist: properties (<b>10.1</b>), ids/roles (<b>10.2</b>), input queries (<b>10.3</b>), CORS (<b>10.4</b>), login limit, Actuator &amp; secrets (<b>10.5</b>).`,
      `Fix all holes while keeping profile edit, status search, ${c('https://labflow.vn')} &amp; ${c('http://localhost:5173')}, and health checks.`,
      `Write the pentest report: one row per finding (<b>endpoint · proof · impact · fix · verified by</b>).`,
      `Run ${c('bash lab10/cham.sh "$PWD/your-project"')} until it prints <b>8/8 three times in a row</b>.`,
    ])}`,
  },

  {
    t: 'The 8 grader checks mapped to Chapter 10',
    body: `${bang(
      ['#', 'Lesson', 'Attack / check replayed by cham.sh', 'Must pass'],
      [
        ['1', '10.1', `${c('PATCH /me')} sends ${c('role')} &amp; ${c('passwordHash')}`, 'Ignored or 400; name editable; no hash leaked'],
        ['2', '10.2', 'Lan views or cancels An’s booking (IDOR)', 'Lan gets 403/404 on both; An can still view'],
        ['3', '10.2', 'Student calls approve (even on own booking)', '403 for any student; 200 for ADMIN'],
        ['4', '10.3', `${c('/bookings/search')} quote SQLi &amp; ${c('pg_sleep')}`, 'Normal works; quote → 400/empty; no delay'],
        ['5', '10.4', 'CORS from trusted vs foreign origins', `${c('labflow.vn')} OK; ${c('evil.example')} &amp; ${c('evil-labflow.vn')} blocked`],
        ['6', '10.5', 'Actuator health vs sensitive endpoints', 'health UP; env/heapdump/configprops/mappings closed'],
        ['7', '10.5', '10 wrong passwords on one account', '≥ 1× 429 + Retry-After; other students log in'],
        ['8', 'All', 'Regression: GET /labs, book, GET /me, list', 'Legitimate user flow stays green'],
      ],
      { crit: true, co: 17 },
    )}
${box('Done when', 'Grader prints <b>8/8 three times in a row</b> (fresh empty DB each run) and your report lists <b>≥ 7 findings</b> with reproducible requests.', 'xanh')}`,
  },

  {
    t: 'Starting point: green happy path scores 1/8',
    body: `${term(`FAIL 1 mass assignment — CSDL: ADMIN|Lan Nguyen|{noop}x · phản hồi: {"avatarUrl":null,
  "displayName":"Lan Nguyen","id":2,"passwordHash":"{noop}x","role":"ADMIN",…
FAIL 2 IDOR — Lan xem 200 · Lan huỷ 200 · An xem 200 · trạng thái CANCELLED
FAIL 3 BFLA — An tự duyệt 200 · ADMIN 200
FAIL 4 injection — PENDING ⇒ 1 · tiêm ⇒ HTTP 200, 30 dòng · pg_sleep 2.065802s
FAIL 5 CORS — labflow.vn ⇒ 'https://labflow.vn' · evil.example ⇒ 'https://evil.example' ·
  evil-labflow.vn ⇒ 'https://evil-labflow.vn'
FAIL 6 Actuator — health UP: 1 · còn mở: 8080/env 8080/env(SV) 8080/heapdump
  8080/heapdump(SV) 8080/configprops 8080/configprops(SV) 8080/mappings …
FAIL 7 giới hạn — 10 lượt: 401 401 401 401 401 401 401 401 401 401 · Retry-After: 0 · Lan đăng nhập 200
PASS 8 luồng đúng: GET /labs, đặt phòng, GET /me, danh sách của mình
ĐIỂM: 1/8`, { sm: true, title: 'bash lab10/cham.sh lab10/starter', hl: [1, 2, 5, 11, 12] })}
${two(
      box('Why nobody noticed', 'Check 8 passed — every normal user feature worked, so happy-path testing looked 100% green.', 'do2'),
      box('Pentest first, peek later', 'The starter output names every hole directly — open it only <b>after</b> completing your own checklist pass.', 'lam'),
    )}`,
  },

  {
    t: 'Solution check: 8/8 three times in a row',
    body: `${term(`PASS 1 PATCH /me: role/passwordHash bị bỏ qua hoặc 400, tên hiển thị vẫn sửa được, phản hồi không lộ băm
PASS 2 Lan xem/huỷ lượt 18 của An ⇒ 403/404; An xem được
PASS 3 duyệt: sinh viên 403 (kể cả chủ lượt đặt), ADMIN 200
PASS 4 /bookings/search: PENDING ⇒ 1 lượt của mình; chuỗi tiêm ⇒ 400 / 0 dòng; pg_sleep ⇒ 0.006872s
PASS 5 CORS: labflow.vn được phép; evil.example và evil-labflow.vn không nhận Access-Control-Allow-Origin
PASS 6 Actuator: health UP; env/heapdump/configprops/mappings không mở cho khách lẫn sinh viên
PASS 7 dò mật khẩu SE180124 ⇒ 429 + Retry-After; Lan vẫn đăng nhập được
PASS 8 luồng đúng: GET /labs, đặt phòng, GET /me, danh sách của mình
ĐIỂM: 8/8`, { sm: true, title: 'bash lab10/cham.sh lab10/giai (3/3 runs)', hl: [4, 9] })}
${beforeAfterSvg()}`,
  },

  {
    t: 'Fix 1 (10.1): Block mass assignment & hash leaks',
    body: `${java(`record CapNhatHoSo(@Size(max = 100) String displayName,
                   @Size(max = 255) @Pattern(regexp = "https://.+") String avatarUrl) { }
record HoSoView(String username, String role, String displayName, String avatarUrl) {
    static HoSoView of(Account a) { return new HoSoView(
        a.getUsername(), a.getRole(), a.getDisplayName(), a.getAvatarUrl()); }
}
// … @GetMapping("/me") returns HoSoView.of(acc)
@PatchMapping("/me") @Transactional
HoSoView sua(@Valid @RequestBody CapNhatHoSo r, Authentication a) {
    Account acc = repo.findByUsername(a.getName()).orElseThrow();
    if (r.displayName() != null) acc.setDisplayName(r.displayName());
    if (r.avatarUrl() != null) acc.setAvatarUrl(r.avatarUrl());
    return HoSoView.of(acc);
}`, { sm: true, hl: [1, 2, 3, 11, 12] })}
${two(
      box('Input allow-list (BOPLA)', `Copy fields manually from ${c('CapNhatHoSo')} (with ${c('@Size')} and ${c('@Pattern("https://.+")')}). Sent ${c('role')} and ${c('passwordHash')} can never touch ${c('Account')}.`, 'xanh'),
      box('Output DTO (no secret leak)', `${c('HoSoView')} excludes ${c('passwordHash')} and internal DB ids on both ${c('GET /me')} and ${c('PATCH /me')} — JPA entities never leave the controller.`, 'lam'),
    )}`,
  },

  {
    t: 'Fixes 2 & 3 (10.2): Ownership (BOLA) & Roles (BFLA)',
    body: `${authMatrixSvg()}
${two(
      box('Fix 2 — BOLA / IDOR on EVERY verb', `Restore ${c('@PreAuthorize("@quyen.chuHoacAdmin(#id, authentication)")')} on <b>both</b> ${c('GET /bookings/{id}')} and ${c('PATCH /bookings/{id}/cancel')}.`, 'lam'),
      box('Fix 3 — BFLA on privileged functions', `Enforce ${c('@PreAuthorize("hasRole(\'ADMIN\')")')} on ${c('PATCH /bookings/{id}/approve')}. Owning a booking never grants permission to approve it.`, 'xanh'),
    )}`,
  },

  {
    t: 'Fix 4 (10.3): Parameterized search + allow-list',
    body: `${java(`@GetMapping("/bookings/search")
List<BookingView> tim(@RequestParam String status, Authentication a) {
    if (!Set.of("PENDING", "APPROVED", "CANCELLED").contains(status))
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status không hợp lệ");
    return em.createQuery(BookingRepository.VIEW
            + "where s.studentCode = :me and b.status = :st order by b.startAt, b.id",
            BookingView.class)
        .setParameter("me", a.getName()).setParameter("st", status)
        .getResultList();
}`, { hl: [3, 4, 6, 8] })}
${two(
      box('Defense in depth (2 layers)', `<b>1)</b> Allow-list ${c('Set.of("PENDING", "APPROVED", "CANCELLED")')} fails fast with <b>400</b>.<br><b>2)</b> Named JPQL params (${c(':me')}, ${c(':st')}) bind input as data, never executable SQL.`, 'xanh'),
      box('Measured before vs after', `<b>Starter:</b> quote injection dumped <b>30 rows</b>; ${c('pg_sleep')} paused <b>2.065802s</b>.<br><b>Fixed:</b> <b>400 / 0 rows</b>; ${c('pg_sleep')} finished in <b>0.006872s</b>.`, 'lam'),
    )}`,
  },

  {
    t: 'Fix 5 (10.4): Explicit CORS origins from config',
    body: `${java(`@Bean
CorsConfigurationSource corsConfigurationSource(
        @Value("\${labflow.cors.origins}") List<String> origins) {
    CorsConfiguration c = new CorsConfiguration();
    c.setAllowedOrigins(origins);
    c.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
    c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    c.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
    s.registerCorsConfiguration("/**", c);
    return s;
}`, { sm: true, hl: [3, 5, 8] })}
${sql(`labflow.cors.origins=https://labflow.vn,http://localhost:5173`, { lang: 'ini', sm: true })}
${box('Why explicit origins beat wildcards', `Never use ${c('*')} or domain-suffix patterns with ${c('allowCredentials(true)')}. Reading exact origins from config keeps ${c('https://labflow.vn')} working while ${c('https://evil.example')} and ${c('https://evil-labflow.vn')} receive no ${c('Access-Control-Allow-Origin')}.`, 'lam')}`,
  },

  {
    t: 'Fixes 6 & 7 (10.5): Lock Actuator & rate-limit login',
    body: `${two(
      java(`.authorizeHttpRequests(a -> a
  .requestMatchers("/auth/**", "/error").permitAll()
  .requestMatchers(HttpMethod.GET,
    "/labs", "/labs/*/bookings").permitAll()
  .requestMatchers("/actuator/health").permitAll()
  .requestMatchers("/actuator/**").hasRole("ADMIN")
  .anyRequest().authenticated())`, { sm: true, hl: [5, 6] }),
      box('Fix 7 — Login rate limit (Bucket4j)', `Keep the Bucket4j filter ${c('GioiHanDangNhap')} always on (with ${c('setCharacterEncoding("UTF-8")')}; dependency already in starter POM). Ten bad passwords for one account ⇒ <b>429 + Retry-After</b>; another student can still log in.`, 'xanh'),
    )}
${sql(`# application.properties — minimal exposure on private management port (not mapped to Internet)
management.endpoints.web.exposure.include=health,info,metrics
management.server.port=8081
management.endpoint.health.show-details=when-authorized`, { lang: 'ini', sm: true, hl: [2, 3, 4] })}
${box('Two locks on Actuator', `Load balancers only need ${c('/actuator/health')} (UP/DOWN). Keep ${c('env')}, ${c('heapdump')}, ${c('configprops')}, and ${c('mappings')} closed to anonymous users <b>and</b> students on <b>both</b> port 8080 and port 8081.`, 'lam')}`,
  },

  {
    t: 'Shortcut trap 1 (7/8): CORS pattern without the dot',
    body: `${vsd(
      `<p style="font-size:19px;margin:0">${c('setAllowedOriginPatterns(List.of("https://*labflow.vn"))')}</p><p style="font-size:18px;margin:6px 0 0">Meant to allow every subdomain — actually trusts <b>anyone</b> who registers ${c('evil-labflow.vn')}.</p>`,
      `<p style="font-size:19px;margin:0">${c('setAllowedOrigins(origins)')} from config</p><p style="font-size:18px;margin:6px 0 0">List exact origins per environment. Use patterns only for owned subdomains — <b>with the leading dot</b> (${c('https://*.labflow.vn')}).</p>`,
      '✗ Real PR shortcut (scores 7/8)',
      '✓ Proper fix (scores 8/8)',
    )}
${corsDotSvg()}
${term(`FAIL 5 CORS — labflow.vn ⇒ 'https://labflow.vn' · evil.example ⇒ ''
  · evil-labflow.vn ⇒ 'https://evil-labflow.vn'
ĐIỂM: 7/8`, { sm: true, title: 'graded shortcut: dotless CORS pattern', hl: [2, 3] })}`,
  },

  {
    t: 'Shortcut trap 2 (7/8): Drop permitAll on Actuator',
    body: `${vsd(
      `<p style="font-size:20px;margin:0">Removed ${c('permitAll()')} from ${c('/actuator/**')}, left ${c('anyRequest().authenticated()')} and ${c('include=*')}.</p><p style="font-size:19px;margin:8px 0 0">Anonymous guests are blocked — but <b>every logged-in student</b> can still download ${c('heapdump')} and read ${c('env')} secrets!</p>`,
      `<p style="font-size:20px;margin:0">Explicit ${c('/actuator/** → hasRole("ADMIN")')} + minimal ${c('exposure.include=health,info,metrics')} + port <b>8081</b>.</p><p style="font-size:19px;margin:8px 0 0">Even if a student has a valid JWT, sensitive Actuator endpoints do not exist for them.</p>`,
      '✗ Real PR shortcut (scores 7/8)',
      '✓ Proper fix (scores 8/8)',
    )}
${term(`FAIL 6 Actuator — health UP: 1 · còn mở: 8080/env(SV) 8080/heapdump(SV)
  8080/configprops(SV) 8080/mappings(SV)
ĐIỂM: 7/8`, { sm: true, title: 'graded shortcut: Actuator still open to students (SV)', hl: [1, 2, 3] })}
${box('Remember the threat model', 'In LabFlow, <b>students already have accounts and valid tokens</b>. "Authenticated" is not the same as "ADMIN".', 'do2')}`,
  },

  {
    t: 'Shortcut trap 3 (7/8): Fixing IDOR on GET only',
    body: `${idorPivotSvg()}
${term(`FAIL 2 IDOR — Lan xem 403 · Lan huỷ 200 · An xem 200 · trạng thái CANCELLED
ĐIỂM: 7/8`, { sm: true, title: 'graded shortcut: ownership checked on GET, missed on PATCH /cancel', hl: [1, 2] })}
${box('Attackers try every HTTP verb', `Protecting ${c('GET /bookings/{id}')} only hides the read. Always enforce ownership checks on every state-changing endpoint (${c('PATCH')}, ${c('PUT')}, ${c('DELETE')}) that accepts an object id.`, 'do2')}`,
  },

  {
    t: 'Pentest report format & 10-point scoring rubric',
    body: `${bang(
      ['Endpoint', 'Proof (PoC)', 'Impact', 'Fix', 'Verified by'],
      [
        [c('PATCH /me'), 'Send role="ADMIN" + passwordHash', 'Privilege escalation + hash leak', 'CapNhatHoSo + HoSoView DTOs', 'cham.sh #1'],
        [c('PATCH /bookings/{id}/cancel'), 'Lan cancels An’s booking #18', 'IDOR destroys other users’ data', '@PreAuthorize chuHoacAdmin', 'cham.sh #2'],
        [c('GET /bookings/search'), "status=' OR 1=1 / pg_sleep(2)", '30 rows leaked · 2.065s DoS', 'Allow-list + :me/:st params', 'cham.sh #4'],
      ],
      { crit: true, co: 17, cap: 'Report table — 1 row per finding (minimum 7 findings with reproducible requests)' },
    )}
${two(
      bang(
        ['Scoring part (10 points total)', 'Pts'],
        [
          ['Grader items 1–8 (1 point each, 3 runs in a row)', '8'],
          ['Pentest report (proof, impact, fix, verification)', '1'],
          ['Explain 1 trap from the lab or Chapter 10 lessons', '1'],
        ],
        { co: 18, hl: [0] },
      ),
      box('How to earn the final point (+1)', 'Explain a subtle trap clearly in your report — for example, <b>why HTTP 500 does not mean SQL injection failed</b>, or <b>why CSRF was silently disabled</b> in a stateless JWT API.', 'lam'),
    )}`,
  },

  {
    t: 'Interview Q1: Top API risks you check in a code review',
    body: `${hub(['Code', 'Review'], [
      { t: 'BOLA / IDOR', s: 'ownership on every object', mau: '#c0392b' },
      { t: 'BOPLA / DTOs', s: 'strict DTOs in and out', mau: '#e08a1e' },
      { t: 'BFLA / Roles', s: 'role check on functions', mau: '#b85a2b' },
      { t: 'Injection', s: 'params & allow-lists', mau: '#c0392b' },
      { t: 'Misconfiguration', s: 'CORS & Actuator rules', mau: '#336791' },
      { t: 'Rate limits', s: 'cap resource consumption', mau: '#2f7d4f' },
      { t: 'Secrets', s: 'never in logs or repo', mau: '#336791' },
    ], { w: 1110, h: 396, bw: 278, bh: 70, fs: 20 })}
${box('Interview tip', 'Name the OWASP API category <b>and</b> the concrete Spring Boot control (e.g. "BOLA → ownership check on every object id").', 'xanh')}`,
  },

  {
    t: 'Interview Q2 & Q3: Testing IDOR & the HTTP 500 myth',
    body: `${http500Svg()}
${two(
      box('Q2 · "How do you test a new endpoint is not an IDOR?"', 'Create <b>two users</b> (A and B). Authenticate as B and call the route with A’s resource id across <b>every verb</b> (GET, PATCH, DELETE). Automate this matrix over all id routes in CI (Lesson 10.2).', 'xanh'),
      box('Q3 · "Search is injectable, but API returned 500 — serious?"', '<b>Yes, critical!</b> Blind boolean/timing attacks extract data without a 200 response, and stacked statements can commit changes before the 500 error is thrown.', 'do2'),
    )}`,
  },

  {
    t: 'Interview Q4 & Q5: CORS * & leaked signing key',
    body: `${interviewFlowsSvg()}
${box('Why interviewers love Q4 & Q5', 'Both test calm engineering judgment under pressure: <b>Q4</b> resists unsafe convenience fixes by debugging the real preflight error; <b>Q5</b> follows containment first (rotate &amp; revoke) before root-cause cleanup.', 'lam')}`,
  },

  {
    t: 'Key terms of security testing',
    giua: true,
    body: `${icards([
      [icTarget, 'Pentest', 'Penetration test: attacking your own system with permission to find exploitable holes.'],
      [icDoc, 'Finding', 'One documented vulnerability in a pentest report, complete with proof, impact, fix, and verification.'],
      [icTerm, 'Proof of concept', 'The minimal HTTP request or script that reliably demonstrates a finding.'],
      [icList, 'OWASP API Top 10', 'The ten most critical API security risks (2023 edition) — the checklist of Chapter 10.'],
    ], 2, { fs: 20 })}
<div class="card" style="display:flex;gap:12px;align-items:center"><div style="flex:0 0 auto;line-height:1">${icCheck}</div><div><div class="h">Regression check</div><p style="font-size:20px">Verifying that a fix did not break legitimate use — every normal flow stays green (item 8).</p></div></div>
${box('How they connect', 'A <b>pentest</b> audits the <b>OWASP API Top 10</b>, logs each <b>finding</b> with a reproducible <b>proof of concept</b>, and finishes with a <b>regression check</b>.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why did ${c('lab10/starter')} score <b>1/8</b> even though every happy-path test passed?</li>
  <li>Why does ${c('https://*labflow.vn')} fail the CORS check, and what does the dot in ${c('https://*.labflow.vn')} prevent?</li>
  <li>A signing key leaked via an exposed Actuator endpoint. What are your first four steps in the first hour?</li>
</ol>
${box('Answers', `1) Happy-path tests only exercise legitimate use (item 8); they never replay attacker requests for items 1–7. 2) Without the dot, ${c('*labflow.vn')} matches attacker-registered domains like ${c('https://evil-labflow.vn')}; the dot restricts matches to real subdomains (explicit origins are even safer). 3) Rotate the signing key → invalidate sessions/refresh tokens → search logs for forged tokens → close the leak path (Actuator/Git).`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
  <li>A green happy path proves nothing: the starter scored <b>1/8</b></li>
  <li>Every Chapter 10 lesson (10.1–10.5) maps to real HTTP attacks replayed by ${c('lab10/cham.sh')}</li>
  <li>Half-fixes (dotless CORS pattern, Actuator open to students, GET-only IDOR) each fail and score <b>7/8</b></li>
  <li>A pentest report is part of shipping software: <b>proof · impact · fix · verification</b></li>
  <li>Know the 5 interview answers cold: OWASP review list, 2-user IDOR tests, 500 SQLi, CORS preflight, key-leak hour one</li>
</ul>
${box('Sources & practice', `Grader &amp; code: ${c('lab/c10/lab10/{starter, giai, cham.sh}')} · OWASP API Security Top 10 (2023) · Stack: Spring Boot 4.1.2, Spring Security 7.1.2, Bucket4j 8.14.0, PostgreSQL 16.15.`, 'lam')}`,
  },
]);
