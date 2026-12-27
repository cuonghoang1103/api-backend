/**
 * sb-09-7 — Spring Boot · Chapter 9 · Lesson 9.7 "Chapter 9 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Lab 9: register, log in and authorize LabFlow + 5 interview questions).
 * Mã và output chấm `cham.sh` lấy trực tiếp từ bài web (Spring Boot 4.1.2, Spring Security 7.1.2, Flyway 12.4.0, PostgreSQL 16.15).
 */
import { lamDeck, sql, java, term, bang, two, cot, box, steps, icards, iconSvg, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-09-7',
  code: 'SB 9.7',
  title: 'Chapter 9 lab + interview questions',
  sub: 'Register, log in & authorize LabFlow · 10-check grader · 5 interview Qs',
};

/* Icon SVG nét mảnh 1 màu nhấn (24×24). */
const icKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', '#336791');
const icRefresh = iconSvg('<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');
const icCheck = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9h8M8 13h5M8 17h6"/>', '#336791');
const icUser = iconSvg('<circle cx="12" cy="8" r="4"/><path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6"/>', '#336791');
const icCrown = iconSvg('<path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z"/>', '#b85a2b');
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icTerm = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2.5L7 15M12 15h5"/>', '#336791');
const icAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>', '#c0392b');
const icRepeat = iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#e08a1e');
const icFilter = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>', '#b85a2b');

/* SVG 1 (Slide 3): Ẩn dụ đời thường — toà nhà mở cửa (Lab 8) vs cổng thẻ từ (Lab 9). */
const campusGate = () => `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="484" height="242" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="248" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Lab 8 — Unlocked building (0/10)</text>
  <rect x="28" y="60" width="440" height="48" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="248" y="90" text-anchor="middle" font-size="17" fill="#333">Anyone walks in → POST /bookings returns 201</text>
  <rect x="28" y="120" width="440" height="48" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="248" y="150" text-anchor="middle" font-size="17" fill="#333">Write another name → books as SE180124</text>
  <rect x="28" y="180" width="440" height="48" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="248" y="210" text-anchor="middle" font-size="17" fill="#333">Walk to desk → approve or cancel any booking</text>

  <line x1="504" y1="130" x2="572" y2="130" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar1)"/>
  <text x="538" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Lab 9</text>

  <rect x="586" y="8" width="518" height="242" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="845" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Lab 9 — Reception &amp; keycards (10/10)</text>
  <rect x="608" y="60" width="474" height="48" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="845" y="90" text-anchor="middle" font-size="17" fill="#333">Front desk → BCrypt account + 15-min HS256 JWT</text>
  <rect x="608" y="120" width="474" height="48" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="845" y="150" text-anchor="middle" font-size="17" fill="#333">Student badge → book, view &amp; cancel OWN only</text>
  <rect x="608" y="180" width="474" height="48" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="845" y="210" text-anchor="middle" font-size="17" fill="#333">Master key → ADMIN approves · rotating rt cookie</text>
</svg>`;

/* SVG 2 (Slide 7): Lược đồ ER cho migration V4 (students ↔ accounts ↔ refresh_tokens). */
const schemaV4 = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <rect x="6" y="8" width="256" height="184" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="6" y="8" width="256" height="40" rx="10" fill="#336791"/>
  <rect x="6" y="38" width="256" height="10" fill="#336791"/>
  <text x="134" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">students</text>
  <text x="20" y="76" font-size="16" fill="#222" font-family="Menlo,monospace">id           PK</text>
  <text x="20" y="102" font-size="16" fill="#222" font-family="Menlo,monospace">student_code UQ</text>
  <text x="20" y="128" font-size="16" fill="#555" font-family="Menlo,monospace">full_name ...</text>
  <text x="20" y="172" font-size="16" fill="#336791" font-weight="700">domain record (Lab 8)</text>

  <line x1="264" y1="98" x2="368" y2="98" stroke="#b85a2b" stroke-width="3"/>
  <text x="316" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">1 : 1</text>
  <text x="316" y="122" text-anchor="middle" font-size="16" fill="#555">student_id</text>

  <rect x="370" y="8" width="300" height="184" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="370" y="8" width="300" height="40" rx="10" fill="#e08a1e"/>
  <rect x="370" y="38" width="300" height="10" fill="#e08a1e"/>
  <text x="520" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">accounts</text>
  <text x="384" y="74" font-size="16" fill="#222" font-family="Menlo,monospace">id            PK</text>
  <text x="384" y="100" font-size="16" fill="#222" font-family="Menlo,monospace">username      UQ</text>
  <text x="384" y="126" font-size="16" fill="#222" font-family="Menlo,monospace">password_hash</text>
  <text x="384" y="152" font-size="16" fill="#b85a2b" font-weight="700" font-family="Menlo,monospace">role  STUDENT|ADMIN</text>
  <text x="384" y="178" font-size="16" fill="#222" font-family="Menlo,monospace">student_id    FK UQ</text>

  <line x1="672" y1="98" x2="776" y2="98" stroke="#b85a2b" stroke-width="3"/>
  <text x="724" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">1 : N</text>
  <text x="724" y="122" text-anchor="middle" font-size="16" fill="#555">account_id</text>

  <rect x="778" y="8" width="326" height="184" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="778" y="8" width="326" height="40" rx="10" fill="#2f7d4f"/>
  <rect x="778" y="38" width="326" height="10" fill="#2f7d4f"/>
  <text x="941" y="35" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">refresh_tokens</text>
  <text x="792" y="74" font-size="16" fill="#222" font-family="Menlo,monospace">id · account_id FK</text>
  <text x="792" y="100" font-size="16" fill="#222" font-family="Menlo,monospace">token_hash char(64) UQ</text>
  <text x="792" y="126" font-size="16" fill="#1f6b40" font-weight="700" font-family="Menlo,monospace">family uuid  [INDEX]</text>
  <text x="792" y="152" font-size="16" fill="#222" font-family="Menlo,monospace">expires_at timestamptz</text>
  <text x="792" y="178" font-size="16" fill="#222" font-family="Menlo,monospace">used_at · revoked_at</text>
</svg>`;

/* SVG 3 (Slide 8): Đường đi request qua SecurityFilterChain (đặt bên phải trong two(..., 'r64')). */
const filterPipe = () => {
  const rows = [
    ['HTTP Request', 'Authorization: Bearer &lt;jwt&gt;', '#e08a1e'],
    ['BearerTokenAuthFilter', 'extracts Bearer token', '#336791'],
    ['JwtDecoder (HS256)', 'verifies sig, exp, iss=labflow', '#336791'],
    ['JwtAuthConverter', 'roles: ["ADMIN"] → ROLE_ADMIN', '#b85a2b'],
    ['@PreAuthorize', 'hasRole / @quyen ownership', '#2f7d4f'],
  ];
  let s = `<svg viewBox="0 0 426 406" width="426" height="406" font-family="Arial">` +
    `<defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  rows.forEach(([t, sub, m], i) => {
    const y = 6 + i * 84;
    s += `<rect x="6" y="${y}" width="414" height="56" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="213" y="${y + 24}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="213" y="${y + 45}" text-anchor="middle" font-size="16" fill="#444">${sub}</text>`;
    if (i < rows.length - 1) {
      s += `<line x1="213" y1="${y + 58}" x2="213" y2="${y + 81}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar3)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 4 (Slide 11): Xoay vòng refresh token — nhánh bình thường vs nhánh bị đánh cắp dùng lại. */
const rotationSvg = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs>
    <marker id="ar4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="10" width="204" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="108" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Cookie rt₁</text>
  <text x="108" y="64" text-anchor="middle" font-size="16" fill="#555">used_at = NULL</text>
  <line x1="212" y1="46" x2="274" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4g)"/>
  <text x="243" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">valid</text>

  <rect x="278" y="10" width="276" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="416" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">SELECT ... FOR UPDATE</text>
  <text x="416" y="64" text-anchor="middle" font-size="16" fill="#555">mark rt₁ used_at = now()</text>
  <line x1="556" y1="46" x2="604" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4g)"/>

  <rect x="608" y="10" width="268" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="742" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Issue rt₂ (same family)</text>
  <text x="742" y="64" text-anchor="middle" font-size="16" fill="#555">new JWT + Set-Cookie</text>
  <line x1="878" y1="46" x2="922" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ar4g)"/>
  <rect x="926" y="18" width="178" height="56" rx="10" fill="#2f7d4f"/>
  <text x="1015" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">200 OK</text>

  <rect x="6" y="110" width="204" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="108" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Replayed rt₁</text>
  <text x="108" y="164" text-anchor="middle" font-size="16" fill="#a52a1d">used_at != NULL!</text>
  <line x1="212" y1="146" x2="274" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#ar4r)"/>
  <text x="243" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">reuse!</text>

  <rect x="278" y="110" width="276" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="416" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Revoke whole family</text>
  <text x="416" y="164" text-anchor="middle" font-size="16" fill="#555">SET revoked_at = now()</text>
  <line x1="556" y1="146" x2="604" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#ar4r)"/>

  <rect x="608" y="110" width="268" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="742" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Return KetQua(false)</text>
  <text x="742" y="164" text-anchor="middle" font-size="16" fill="#555">commit tx (NO throw!)</text>
  <line x1="878" y1="146" x2="922" y2="146" stroke="#c0392b" stroke-width="3" marker-end="url(#ar4r)"/>
  <rect x="926" y="118" width="178" height="56" rx="10" fill="#c0392b"/>
  <text x="1015" y="153" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">401 · rt₂ dead</text>
</svg>`;

/* SVG 5 (Slide 13): Biểu đồ thanh điểm đo thật từ cham.sh. */
const shortcutChart = () => {
  const rows = [
    ['Reference solution (×3)', 10, '#2f7d4f', 'all 10 checks pass'],
    ['Default JWT converter', 9, '#e08a1e', 'FAIL 6 (ADMIN 403)'],
    ['No refresh rotation', 9, '#e08a1e', 'FAIL 9 (replay 200)'],
    ['Trust body studentCode', 8, '#d35400', 'FAIL 4 &amp; FAIL 5'],
    ['Lab 8 starter (open API)', 0, '#c0392b', 'FAIL 1–10'],
  ];
  let s = `<svg viewBox="0 0 1110 248" width="1110" height="248" font-family="Arial">`;
  rows.forEach(([label, score, col, note], i) => {
    const y = 10 + i * 47;
    const bw = score === 0 ? 14 : score * 44;
    s += `<text x="310" y="${y + 26}" text-anchor="end" font-size="19" font-weight="700" fill="#333">${label}</text>`;
    s += `<rect x="330" y="${y + 4}" width="440" height="32" rx="6" fill="#f3f0ea"/>`;
    s += `<rect x="330" y="${y + 4}" width="${bw}" height="32" rx="6" fill="${col}"/>`;
    s += `<text x="786" y="${y + 27}" font-size="20" font-weight="800" fill="${col}">${score}/10</text>`;
    s += `<text x="868" y="${y + 26}" font-size="18" fill="#555">${note}</text>`;
  });
  return s + '</svg>';
};

/* SVG 6 (Slide 15): Phỏng vấn Q1 — luồng đăng nhập + luồng gọi API qua Spring Security. */
const interviewFlow = () => {
  const drawRow = (y, title, titleColor, arrowId, items) => {
    const bw = 236, gap = 52;
    let r = `<text x="8" y="${y - 10}" font-size="18" font-weight="800" fill="${titleColor}">${title}</text>`;
    items.forEach(([t, sub, m], i) => {
      const x = 6 + i * (bw + gap);
      r += `<rect x="${x}" y="${y}" width="${bw}" height="80" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
      r += `<text x="${x + bw / 2}" y="${y + 33}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
      r += `<text x="${x + bw / 2}" y="${y + 60}" text-anchor="middle" font-size="16" fill="#444">${sub}</text>`;
      if (i < items.length - 1) {
        r += `<line x1="${x + bw + 3}" y1="${y + 40}" x2="${x + bw + gap - 5}" y2="${y + 40}" stroke="${titleColor}" stroke-width="3" marker-end="url(#${arrowId})"/>`;
      }
    });
    return r;
  };
  return `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
    <defs>
      <marker id="ar6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
      <marker id="ar6b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    </defs>
    ${drawRow(32, '1. Login (once per session)', '#336791', 'ar6a', [
      ['POST /auth/login', 'username + password', '#e08a1e'],
      ['AuthenticationManager', 'delegates to provider', '#336791'],
      ['DaoAuthProvider', 'UserDetails + BCrypt', '#336791'],
      ['Issue Tokens', '15m JWT + rt cookie', '#2f7d4f'],
    ])}
    ${drawRow(184, '2. Every protected API call', '#b85a2b', 'ar6b', [
      ['BearerTokenFilter', 'reads Bearer header', '#e08a1e'],
      ['JwtDecoder', 'checks sig, exp, iss', '#336791'],
      ['JwtAuthConverter', 'roles → ROLE_* list', '#b85a2b'],
      ['@PreAuthorize', 'role + @quyen owner', '#2f7d4f'],
    ])}
  </svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 9 — Spring Security + JWT', bai: '9.7' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Chapter 9 Lab &amp;<br>Interview Questions',
    sub: 'Register, log in &amp; authorize LabFlow —<br>10-check black-box grader, 3 shortcuts &amp; 5 interview Qs.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will build &amp; prove in Lab 9',
    body: icards([
      [icKey, 'Accounts &amp; BCrypt', 'Add an <code class="i">accounts</code> table linked to <code class="i">students</code>, hash passwords with <code class="i">DelegatingPasswordEncoder</code>, bootstrap one ADMIN.'],
      [icRefresh, 'JWT + Refresh Rotation', 'Issue 15-min HS256 JWTs and an <code class="i">HttpOnly</code> <code class="i">rt</code> cookie; rotate on refresh and revoke the whole family on reuse.'],
      [icShield, 'Roles &amp; Ownership', 'Force STUDENT owner from the JWT <code class="i">sub</code>; guard view/cancel/list by owner-or-ADMIN and approve by ADMIN only.'],
      [icCheck, '10/10 Grader &amp; Interview', 'Score 10/10 three times in a row on <code class="i">cham.sh</code>, commit zero secrets, and answer 5 Chapter 9 interview questions.'],
    ], 2, { fs: 19 }) +
    box('Done when', '<code class="i">cham.sh</code> prints <b>ĐIỂM: 10/10</b> on three consecutive runs, <code class="i">git grep</code> finds no secret or password in the repository, and you can explain every check in one sentence.', 'xanh'),
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday analogy: locking the campus lab',
    body: `${campusGate()}
<p style="margin:0;font-size:22px">After Lab 8, LabFlow has a clean Flyway history — but <b>no doors or badges</b>. Anyone on the network can call ${c('PATCH /bookings/{id}/approve')} or book under another student’s code.</p>
${two(
  box('The situation (next week)', 'Every student in <code class="i">students</code> creates an account with their student code. Students book, view and cancel <b>only for themselves</b>.', 'lam'),
  box('ADMIN &amp; security rules', 'The lab manager (<b>ADMIN</b>) approves bookings and books on behalf of anyone. Short-lived tokens, revocable sessions, <b>no secrets in Git</b>.', 'xanh'),
)}`,
  },

  /* 4. Starting point & endpoint access matrix */
  {
    t: 'Lab 9 scope &amp; endpoint access matrix',
    body: `<p style="margin:0;font-size:21px">Start from ${c('lab9/starter')} (${c('labflow.Lab9App')}). Add ${c('spring-boot-starter-security')} and ${c('spring-boot-starter-security-oauth2-resource-server')}.</p>
${bang(['Endpoint', 'Who may call', 'Required behavior'], [
  [`${c('GET /labs')}, ${c('GET /labs/{code}/bookings')}`, 'Public', '200 without a token'],
  [`${c('/auth/**')}, ${c('/error')}`, 'Public', 'Register, login, refresh, logout; <code class="i">/error</code> avoids 500→401'],
  [`${c('POST /bookings')}, ${c('/bookings/batch')}`, 'Authenticated', 'STUDENT owner forced from JWT; ADMIN may book for anyone'],
  [`${c('GET /bookings/{id}')}, ${c('.../cancel')}`, 'Owner or ADMIN', 'Non-owner ⇒ <b>403</b> (incl. student list); owner cancel ⇒ 200'],
  [`${c('PATCH /bookings/{id}/approve')}`, 'ADMIN only', 'STUDENT ⇒ <b>403</b>; ADMIN ⇒ 200'],
  ['Any other route (no valid token)', 'Rejected', '<b>401</b> with <code class="i">WWW-Authenticate: Bearer</code>'],
], { co: 18, crit: true })}
${box('Auth contract (/auth/**)', '<b>Register</b> always sets <code class="i">STUDENT</code> + BCrypt · <b>Login</b> issues HS256 JWT (<code class="i">iss=labflow</code>, <code class="i">sub</code>, <code class="i">roles</code>, <code class="i">exp</code>) + <code class="i">HttpOnly; SameSite=Strict</code> <code class="i">rt</code> cookie.', 'lam')}`,
  },

  /* 5. The 10-check rubric + scoring */
  {
    t: 'The 10-check black-box rubric (cham.sh)',
    body: two(
      bang(['#', 'Checks 1–5'], [
        ['1', '<code class="i">GET /labs</code> 200; <code class="i">POST /bookings</code> no token ⇒ 401 + Bearer'],
        ['2', 'Register with <code class="i">"role":"ADMIN"</code> ⇒ 201 STUDENT; dup 409; unknown 4xx; <code class="i">{bcrypt}</code>'],
        ['3', 'Login fail ⇒ identical 401 body; ok ⇒ 3-part JWT + <code class="i">HttpOnly rt</code>; ADMIN ok'],
        ['4', 'Book with another <code class="i">studentCode</code> ⇒ saved under token’s student'],
        ['5', 'Other student view/cancel/list ⇒ 403; owner cancel ⇒ 200'],
      ], { co: 17, crit: true }),
      bang(['#', 'Checks 6–10'], [
        ['6', 'Approve: STUDENT ⇒ <b>403</b>, ADMIN ⇒ <b>200</b>'],
        ['7', 'Edited payload (<code class="i">roles</code>→ADMIN) ⇒ 401; <code class="i">alg: none</code> ⇒ 401'],
        ['8', '<code class="i">access-ttl=PT2S</code>, <code class="i">clock-skew=PT0S</code>: immediate 200, after 3s ⇒ 401'],
        ['9', 'Refresh rotates; replay old token ⇒ 401 &amp; new token revoked ⇒ 401'],
        ['10', 'After <code class="i">/auth/logout</code>, refresh with that token ⇒ 401'],
      ], { co: 17, crit: true }),
    ) +
    box('Scoring &amp; deductions (out of 10)', '1 point per check. <b>−2</b> if any secret, admin password or JWT key is committed (even <code class="i">application-dev.properties</code>) · <b>−1</b> if login logs request body or full token · <b>−1</b> if a 500 in <code class="i">/auth/**</code> reaches the client as 401.', 'do2'),
  },

  /* 6. Real grader runs: starter 0/10 vs solution 10/10 */
  {
    t: 'Measured grader output: starter 0/10 vs solution 10/10',
    body: term(`$ bash ~/vbg-dp/scratchpad/sb/lab/c9/run.sh net   # PostgreSQL sb-c9-pg, port 41920
$ bash lab9/chay.sh $PWD/lab9/starter             # build
$ bash lab9/cham.sh $PWD/lab9/starter             # grade (db lf9, profile dev)`, { sm: true, title: 'lab9 commands' }) +
    term(`FAIL 1 công khai / cần đăng nhập — GET /labs 200 · POST không token 201 · header Bearer: 0
FAIL 4 chủ lượt đặt lấy từ token — HTTP 201 · studentCode ghi: SE180124
FAIL 5 phân quyền theo chủ — xem 200 · huỷ 200 · liệt kê 200 · chủ huỷ 200
FAIL 6 duyệt theo vai trò — STUDENT 200 · ADMIN 409   …   (FAIL 2, 3, 7, 8, 9, 10)
ĐIỂM: 0/10`, { sm: true, hl: [2, 5], title: 'cham.sh — Lab 8 starter (trimmed)' }) +
    term(`PASS 1 GET /labs công khai 200; POST /bookings không token ⇒ 401 + WWW-Authenticate: Bearer
PASS 4 sinh viên đặt phòng: chủ lượt đặt lấy từ token (gửi SE180124 ⇒ ghi SE180123)
PASS 6 duyệt: STUDENT ⇒ 403, ADMIN ⇒ 200   …   (PASS 2, 3, 5, 7, 8)
PASS 9 refresh xoay vòng: token mới khác cũ; dùng lại cũ ⇒ 401 và thu hồi luôn token mới
ĐIỂM: 10/10   (3 identical runs in a row)`, { sm: true, hl: [5], title: 'cham.sh — Reference solution (trimmed)' }),
  },

  /* 7. V4 Schema & env config */
  {
    t: 'Migration V4 &amp; environment-only configuration',
    body: `${schemaV4()}
${two(
  sql(`create table accounts (
  id            bigint generated by default
                as identity primary key,
  username      varchar(50)  not null unique,
  password_hash varchar(255) not null,
  role varchar(20) not null default 'STUDENT'
       check (role in ('STUDENT', 'ADMIN')),
  student_id    bigint unique references students
);
create index refresh_tokens_family
  on refresh_tokens (family);`, { sm: true, hl: [6, 8, 10] }),
  cot(
    sql(`labflow.jwt.secret=\${LABFLOW_JWT_SECRET}
labflow.jwt.access-ttl=PT15M
labflow.jwt.clock-skew=PT60S
labflow.jwt.refresh-ttl=P7D
labflow.admin.password=\${LABFLOW_ADMIN_PASSWORD:}`, { lang: 'properties', sm: true, hl: [1, 5] }),
    box('Zero secrets in Git', 'Both <code class="i">LABFLOW_JWT_SECRET</code> and <code class="i">LABFLOW_ADMIN_PASSWORD</code> come only from env vars — startup refuses secrets under 32 bytes.', 'lam'),
  ),
)}`,
  },

  /* 8. SecurityFilterChain & JwtAuthenticationConverter */
  {
    t: 'SecurityFilterChain &amp; JWT role converter',
    body: two(
      cot(
        java(`@Configuration @EnableMethodSecurity
class BaoMat {
  @Bean SecurityFilterChain chain(HttpSecurity http,
      JwtAuthenticationConverter conv) throws Exception {
    http.csrf(c -> c.disable())
      .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
      .authorizeHttpRequests(a -> a
        .requestMatchers("/auth/**", "/error").permitAll()
        .requestMatchers(GET, "/labs", "/labs/*/bookings")
        .permitAll().anyRequest().authenticated())
      .oauth2ResourceServer(o -> o.jwt(
        j -> j.jwtAuthenticationConverter(conv)));
    return http.build();
  }`, { sm: true, hl: [1, 8, 12] }),
        box('Why CSRF disabled + Converter required', 'API uses Bearer headers (and <code class="i">rt</code> is <code class="i">SameSite=Strict; Path=/auth</code>). Map claim <code class="i">"roles"</code> with prefix <code class="i">"ROLE_"</code> so <code class="i">hasRole("ADMIN")</code> works.', 'lam'),
      ),
      filterPipe(),
      'r64',
    ),
  },

  /* 9. Keys, PasswordEncoder & Bootstrap ADMIN */
  {
    t: 'JWT keys, PasswordEncoder &amp; bootstrap ADMIN',
    body: two(
      java(`@Bean SecretKey jwtKey(
    @Value("\${labflow.jwt.secret}") String s) {
  byte[] b = s.getBytes(UTF_8);
  if (b.length < 32)
    throw new IllegalStateException("secret < 32B");
  return new SecretKeySpec(b, "HmacSHA256");
}
@Bean JwtDecoder jwtDecoder(SecretKey k,
    @Value("\${labflow.jwt.clock-skew}") Duration sk) {
  var d = NimbusJwtDecoder.withSecretKey(k).build();
  var v = new DelegatingOAuth2TokenValidator<>(
    new JwtTimestampValidator(sk),
    new JwtIssuerValidator("labflow"));
  d.setJwtValidator(v); return d; }`, { sm: true, hl: [4, 12, 13] }),
      java(`@Bean PasswordEncoder passwordEncoder() {
  return PasswordEncoderFactories
    .createDelegatingPasswordEncoder();
}
@Bean AuthenticationManager authManager(
    UserDetailsService uds, PasswordEncoder pe) {
  var p = new DaoAuthenticationProvider(uds);
  p.setPasswordEncoder(pe);
  return new ProviderManager(p);
}
@Bean CommandLineRunner adminDauTien(JdbcClient db,
    PasswordEncoder pe, @Value("...") String pw) {
  // insert 'admin' if pw non-blank & no ADMIN yet
}`, { sm: true, hl: [2, 7, 13] }),
    ) +
    two(
      box('Fail fast &amp; strict validation', 'Refuse weak secrets (&lt; 32 bytes) at boot. Validate both <code class="i">exp</code> (with configurable clock skew) and <code class="i">iss = "labflow"</code>.', 'lam'),
      box('Spring Security 7 constructor', 'Note <code class="i">new DaoAuthenticationProvider(uds)</code> — taking <code class="i">UserDetailsService</code> in the constructor, not a setter.', 'xanh'),
    ),
  },

  /* 10. AuthController: register & login */
  {
    t: 'AuthController: register &amp; login hardening',
    body: two(
      java(`record DangKy(String studentCode, String password){}
@PostMapping("/register")
ResponseEntity<?> dangKy(@RequestBody DangKy r) {
  if (r.studentCode()==null || r.password()==null
      || r.password().length() < 10)
    return loi(BAD_REQUEST, "code & pw >= 10");
  Long sid = findStudentId(r.studentCode());
  if (sid == null) return loi(NOT_FOUND, "unknown");
  try { /* INSERT role='STUDENT', pe.encode(pw) */ }
  catch (DuplicateKeyException e) {
    return loi(CONFLICT, "already registered");
  }
  return status(201).body(Map.of("role","STUDENT"));
}`, { sm: true, hl: [1, 9] }),
      java(`@PostMapping("/login")
ResponseEntity<?> dangNhap(@RequestBody DangNhap r){
  var a = am.authenticate(
    unauthenticated(r.username(), r.password()));
  String role = extractRole(a);
  return token(a.getName(), role,
    rts.cap(a.getName(), UUID.randomUUID()));
}
@ExceptionHandler(AuthenticationException.class)
ResponseEntity<?> saiMatKhau() {
  return loi(UNAUTHORIZED, "wrong user/password");
}
// cookie: ResponseCookie.from("rt", v).httpOnly(true)
//   .secure(true).sameSite("Strict").path("/auth")`, { sm: true, hl: [9, 11, 13] }),
    ) +
    two(
      box('Blocks privilege escalation', '<code class="i">DangKy</code> has no <code class="i">role</code> field and SQL hardcodes <code class="i">\'STUDENT\'</code> — sending <code class="i">"role":"ADMIN"</code> in JSON has zero effect.', 'xanh'),
      box('Blocks user enumeration', 'Wrong password and unknown username both throw <code class="i">AuthenticationException</code> ⇒ identical 401 <code class="i">ProblemDetail</code> body.', 'lam'),
    ),
  },

  /* 11. Refresh rotation & reuse detection */
  {
    t: 'Refresh rotation &amp; the @Transactional rollback trap',
    body: `${rotationSvg()}
${two(
  java(`@Transactional
KetQua xoay(String t) {
  var d = db.sql("select ... from refresh_tokens r " +
    "join accounts a ... where r.token_hash = ? " +
    "for update of r").param(sha256(t))...optional();
  if (d.isEmpty() || revokedOrExpired(d.get()))
    return KetQua.fail();
  if (d.get().daDung() != null) {
    revokeFamily(d.get().family()); // UPDATE revoked_at
    return KetQua.fail();           // DO NOT throw!
  }
  markUsed(d.get().id());
  return KetQua.ok(cap(d.get().username(), d.get().family()));
}`, { sm: true, hl: [1, 5, 9, 10] }),
  cot(
    box('Why NO exception here?', 'Throwing an unchecked exception inside <code class="i">@Transactional</code> <b>rolls back</b> the transaction — wiping out the <code class="i">revoked_at = now()</code> UPDATE!', 'do2'),
    box('Logout endpoint', '<code class="i">POST /auth/logout</code> revokes the token family in PostgreSQL and sends <code class="i">Set-Cookie: rt=; Max-Age=0</code> (204 No Content).', 'lam'),
  ),
  'r64',
)}`,
  },

  /* 12. Ownership bean & controller enforcement */
  {
    t: 'Ownership enforcement: creation &amp; per-object checks',
    body: two(
      java(`@Component("quyen")
class Quyen {
  static boolean laAdmin(Authentication a) {
    return a.getAuthorities().stream().anyMatch(
      g -> g.getAuthority().equals("ROLE_ADMIN")); }
  public boolean chuHoacAdmin(
      long id, Authentication a) {
    if (laAdmin(a)) return true;
    return db.sql("select s.student_code from "
      + "bookings b join students s ... where b.id=?")
      .param(id).query(String.class).optional()
      .map(a.getName()::equals).orElse(false);
  }
}`, { sm: true, hl: [1, 6, 12] }),
      java(`static BookingRequest choChinhMinh(
    BookingRequest r, Authentication a) {
  return Quyen.laAdmin(a) ? r
    : new BookingRequest(r.labCode(), a.getName(),
                         r.startAt(), r.endAt());
}
@PostMapping("/bookings")
BookingView dat(@RequestBody BookingRequest r,
                Authentication a) {
  return svc.dat(choChinhMinh(r, a));
}
@PatchMapping("/bookings/{id}/cancel")
@PreAuthorize("@quyen.chuHoacAdmin(#id,authentication)")
BookingView huy(@PathVariable Long id) { ... }`, { sm: true, hl: [4, 10, 13] }),
    ) +
    two(
      box('No ID existence oracle', 'If <code class="i">bookingId</code> does not exist, <code class="i">.orElse(false)</code> returns <b>403</b> — callers cannot probe which booking IDs exist.', 'lam'),
      box('Remember /bookings/batch too', 'Apply <code class="i">choChinhMinh</code> to <b>every</b> booking creation path, including batch creation — never leave a second door open.', 'xanh'),
    ),
  },

  /* 13. Three tempting shortcuts (measured score chart) */
  {
    t: 'Three tempting shortcuts we graded',
    body: `${shortcutChart()}
${two(
  box('Why these bugs survive code review', 'In shortcuts 2 and 3, the normal happy path still works — a student logs in, books a room, and sees 403 on approve. Only an adversarial test catches the hole.', 'do2'),
  box('Measured lesson', 'Every shortcut lost <b>1–2 grader checks</b>. One single line of trust (shortcut 1) broke <b>two</b> separate features at once.', 'lam'),
)}`,
  },

  /* 14. Dissecting the 3 shortcuts with real grader output */
  {
    t: 'Dissecting the 3 shortcuts (real cham.sh failures)',
    body: term(`# Shortcut 1 — Trust studentCode in body (ĐIỂM: 8/10)
FAIL 4 chủ lượt đặt lấy từ token — HTTP 201 · studentCode ghi: SE180124
FAIL 5 phân quyền theo chủ — xem 200 · huỷ 200 · liệt kê 403 · chủ huỷ 403 · CANCELLED
# Shortcut 2 — No refresh rotation (ĐIỂM: 9/10)
FAIL 9 refresh xoay vòng — token mới: có (TRÙNG token cũ) · dùng lại cũ 200 · mới 200
# Shortcut 3 — Default JWT converter (ĐIỂM: 9/10)
FAIL 6 duyệt theo vai trò — STUDENT 403 · ADMIN 403`, { sm: true, hl: [2, 3, 5, 7], title: 'cham.sh — real shortcut failures' }) +
    icards([
      [icAlert, '1 · Body trust (8/10)', 'Booking is saved under <b>SE180124</b>, so the other student becomes the owner — and the real booker gets 403 when cancelling!'],
      [icRepeat, '2 · No rotation (9/10)', 'Everything works for a normal user. An attacker who steals <code class="i">rt</code> replays it endlessly to mint fresh access tokens.'],
      [icFilter, '3 · Default converter (9/10)', 'Forgot <code class="i">roles → ROLE_</code>. Students get 403 so it <i>looks</i> safe, but ADMIN gets 403 too! Check 5 still passes (uses <code class="i">sub</code>).'],
    ], 3, { fs: 17 }) +
    box('How to catch all 3 before merging', 'Test with <b>two students + one ADMIN</b>: assert saved <code class="i">studentCode</code> ignores body, verify ADMIN approve returns 200, and replay an old <code class="i">rt</code> cookie.', 'xanh'),
  },

  /* 15. Interview Q1: Login + API call end-to-end */
  {
    t: 'Interview Q1: login &amp; API call walkthrough',
    body: box('🎤 Interviewer asks', '“Walk me through what happens when a user logs in and calls an API with your setup.”', 'lam') +
      interviewFlow() +
      `<p style="margin:0;font-size:21px"><b>Key classes to name in order:</b> ${c('AuthenticationManager')} → ${c('DaoAuthenticationProvider')} + BCrypt → HS256 JWT (15m) + ${c('rt')} cookie; then on every call: ${c('BearerTokenAuthenticationFilter')} → ${c('JwtDecoder')} → authorities → ${c('@PreAuthorize')}.</p>`,
  },

  /* 16. Interview Q2 & Q3: Ownership & Stateless Logout */
  {
    t: 'Interview Q2 &amp; Q3: ownership &amp; stateless logout',
    giua: true,
    body: two(
      box('🎤 Q2: “Prevent cancelling another’s booking?”', steps([
        'Derive owner from the <b>JWT subject</b> at creation (ignore body <code class="i">studentCode</code>)',
        'Run an <b>ownership check</b> on every object action (<code class="i">@PreAuthorize</code>)',
        'Return <b>403</b> for non-owners (and missing IDs)',
        'Verify with an automated <b>two-user test</b>',
      ]), 'lam'),
      box('🎤 Q3: “How to log out if JWTs are stateless?”', steps([
        '<b>Revoke the refresh family</b> in DB &amp; clear <code class="i">rt</code>',
        'Keep <b>access token short-lived</b> (e.g. 15 min)',
        '<b>Immediate kill:</b> Redis denylist or <code class="i">valid_after</code>',
        '<b>Rotate <code class="i">rt</code></b> so replay revokes the whole family',
      ]), 'xanh'),
    ) +
    box('Key trade-offs interviewers listen for', '<b>Q2 (IDOR/BOLA):</b> Auth proves <i>who</i> is calling, never <i>which</i> record they own — enforce on every action.<br><b>Q3 (Stateless):</b> Pure JWTs cannot be killed instantly without state, so short TTL + revocable refresh is default.', ''),
  },

  /* 17. Interview Q4 & Q5: Secrets & Spring Security 5 → 7 */
  {
    t: 'Interview Q4 &amp; Q5: JWT secrets &amp; Security 5 → 7',
    body: box('🎤 Q4: “Where do you keep the JWT secret?”', 'Environment variable or secret manager · <b>≥ 256 bits</b> (32 bytes) · fail-fast check at startup · rotate with a planned cutover (users re-login) or move to <b>RS256 with key IDs (<code class="i">kid</code>)</b> for zero-downtime rotation.', 'lam') +
    bang(['🎤 Q5 area', 'Old tutorials (Security 5)', 'Modern Spring Security 7 (7.1.2)'], [
      ['Config style', '<code class="i">WebSecurityConfigurerAdapter</code>', '<b>Removed</b> — define a <code class="i">@Bean SecurityFilterChain</code>'],
      ['DSL &amp; matchers', 'Chained <code class="i">.and()</code> + <code class="i">antMatchers</code>', 'Lambda DSL + <code class="i">requestMatchers</code>'],
      ['Method security', '<code class="i">@EnableGlobalMethodSecurity</code>', '<code class="i">@EnableMethodSecurity</code> (old one deprecated — avoid)'],
      ['DAO provider', 'No-arg constructor + setter', '<code class="i">new DaoAuthenticationProvider(uds)</code> constructor'],
      ['Auth factors', 'Single granted authority list', 'Factor authorities like <code class="i">FACTOR_PASSWORD</code> in Security 7'],
    ], { co: 18, crit: true }) +
    box('Interview takeaway (Q4 &amp; Q5)', 'For <b>Q4</b>, contrast HS256 planned cutover with <b>RS256 + <code class="i">kid</code></b> for zero-downtime rotation. For <b>Q5</b>, note <code class="i">@EnableGlobalMethodSecurity</code> still exists in 7.1.2 only as deprecated.', 'xanh'),
  },

  /* 18. Key terms */
  {
    t: 'Key terms from Chapter 9 lab',
    body: icards([
      [icUser, 'Account vs student', 'The login identity (<code class="i">accounts</code>) is kept separate from the domain record (<code class="i">students</code>) and linked by <code class="i">student_id</code>.'],
      [icCrown, 'Bootstrap admin', 'The first <code class="i">ADMIN</code> created from an environment variable at startup — and only if no <code class="i">ADMIN</code> exists yet.'],
      [icLock, 'Ownership check', 'Verifying on every per-object endpoint that the resource ID in the URL belongs to the authenticated caller.'],
      [icTerm, 'Grader (cham.sh)', 'A black-box script that tests the running API over HTTP — checking behavior the way a reviewer or attacker does.'],
    ], 2, { fs: 19 }) +
    box('Verified stack for Lab 9', 'Spring Boot <b>4.1.2</b> · Spring Security <b>7.1.2</b> · Flyway <b>12.4.0</b> · PostgreSQL <b>16.15</b>.', 'lam'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: steps([
      'Why must <code class="i">xoay()</code> (refresh rotation) <b>never</b> throw an unchecked exception after revoking a reused token family?',
      'Why did forgetting <code class="i">JwtAuthenticationConverter</code> still pass Check 5 (ownership) while failing Check 6 (ADMIN approve)?',
      'Why must <code class="i">/error</code> be included in <code class="i">permitAll()</code> inside <code class="i">SecurityFilterChain</code>?',
    ]) +
    box('Answers', '1) An unchecked exception rolls back the <code class="i">@Transactional</code> method, undoing the <code class="i">revoked_at = now()</code> UPDATE. 2) Check 5 compares JWT <code class="i">sub</code> (<code class="i">a.getName()</code>), not a role; Check 6 uses <code class="i">hasRole("ADMIN")</code> which needs <code class="i">ROLE_ADMIN</code>. 3) Without permitting <code class="i">/error</code>, Spring’s error dispatch is blocked and a 500 inside <code class="i">/auth/**</code> reaches the client as a misleading 401.', 'xanh'),
  },

  /* 20. Summary */
  {
    t: 'Summary &amp; next step',
    to: true,
    giua: true,
    body: `
<ul>
<li>Lab 9 turns the open Lab 8 API into one with <b>BCrypt accounts, HS256 JWT, refresh rotation, roles, and ownership</b></li>
<li>Measured: <b>starter 0/10</b> · <b>solution 10/10 ×3</b> · <b>trust body 8/10</b> · <b>no rotation 9/10</b> · <b>default converter 9/10</b></li>
<li><b>The bugs that survive</b> are the ones where everything still “works” for the normal user</li>
<li>You can now answer all <b>5 Chapter 9 interview questions</b> with concrete Spring Security 7 classes and trade-offs</li>
</ul>
${box('Before moving to Chapter 10', 'Run <code class="i">cham.sh</code> until you see <b>ĐIỂM: 10/10</b> three times in a row, confirm <code class="i">git grep</code> finds zero secrets, and rehearse explaining each check in one sentence.', 'lam')}`,
  },
]);
