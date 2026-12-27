/**
 * sb-04-2 — Spring Boot · Chapter 4 · Lesson 4.2 "DTOs: why not expose entities directly".
 * Nguồn: bài web 4.2 (Spring Boot 4.1.2, Jackson 3.1.7, MapStruct 1.6.3, Java 21; Express 5.3.0 / Node 22.22.2).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, kw, vsd } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-04-2',
  code: 'SB 4.2',
  title: 'DTOs: why not expose entities directly',
  sub: 'Four real bugs on Spring Boot 4.1.2 · record DTOs · MapStruct',
};

/* SVG #1 — Đời thường: Hồ sơ nhân sự (Entity) vs Thẻ ra vào (DTO). */
const badgeFileSvg = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="mOut" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="mIn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <rect x="10" y="10" width="486" height="264" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <!-- Folder graphic -->
  <path d="M36,72 L36,56 Q36,48 44,48 L92,48 L104,62 L144,62 Q152,62 152,70 L152,212 Q152,220 144,220 L44,220 Q36,220 36,212 Z" fill="#336791" stroke="#245077" stroke-width="2.5"/>
  <rect x="46" y="74" width="96" height="16" rx="3" fill="#fff7ef" opacity=".9"/>
  <rect x="46" y="96" width="96" height="10" rx="2" fill="#e08a1e" opacity=".75"/>
  <!-- Padlock on folder -->
  <path d="M80,148 L80,136 A14,14 0 0 1 108,136 L108,148" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <rect x="72" y="148" width="44" height="36" rx="6" fill="#c0392b" stroke="#fff" stroke-width="2.5"/>
  <circle cx="94" cy="164" r="4" fill="#fff"/>
  <line x1="94" y1="168" x2="94" y2="176" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <!-- Left panel text -->
  <text x="172" y="54" font-size="22" font-weight="800" fill="#a52a1d">Personnel file = Entity</text>
  <text x="172" y="92" font-size="18" fill="#333">• Salary &amp; bank details</text>
  <text x="172" y="122" font-size="18" fill="#333">• National ID &amp; home address</text>
  <text x="172" y="152" font-size="18" fill="#333">• Performance notes</text>
  <text x="172" y="182" font-size="18" fill="#333">• Shaped like the DB row</text>
  <text x="172" y="232" font-size="17" font-weight="800" fill="#c0392b">Internal — never handed out</text>

  <!-- Center arrows -->
  <line x1="506" y1="112" x2="598" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mOut)"/>
  <text x="555" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Response</text>
  <text x="555" y="137" text-anchor="middle" font-size="16" fill="#555">goes out</text>
  <line x1="604" y1="196" x2="512" y2="196" stroke="#336791" stroke-width="3" marker-end="url(#mIn)"/>
  <text x="555" y="177" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Request</text>
  <text x="555" y="221" text-anchor="middle" font-size="16" fill="#555">allowed in</text>

  <rect x="614" y="10" width="486" height="264" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <!-- Lanyard & Badge graphic -->
  <path d="M674,24 L696,62 L718,24" fill="none" stroke="#e08a1e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="684" y="58" width="24" height="12" rx="3" fill="#b85a2b"/>
  <rect x="646" y="70" width="100" height="150" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="646" y="70" width="100" height="28" rx="8" fill="#2f7d4f"/>
  <circle cx="696" cy="128" r="18" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <circle cx="696" cy="123" r="6" fill="#336791"/>
  <path d="M684,142 Q696,132 708,142" fill="#336791"/>
  <rect x="664" y="162" width="64" height="9" rx="4" fill="#2f7d4f" opacity=".7"/>
  <rect x="672" y="180" width="48" height="8" rx="4" fill="#bfbfbf"/>
  <rect x="676" y="196" width="40" height="8" rx="4" fill="#e08a1e" opacity=".7"/>
  <!-- Right panel text -->
  <text x="768" y="54" font-size="22" font-weight="800" fill="#1f6b40">Door badge = DTO</text>
  <text x="768" y="92" font-size="18" fill="#333">• Name &amp; photo</text>
  <text x="768" y="122" font-size="18" fill="#333">• Department only</text>
  <text x="768" y="152" font-size="18" fill="#333">• Shaped for one API call</text>
  <text x="768" y="182" font-size="18" fill="#333">• Safe to show at the door</text>
  <text x="768" y="232" font-size="17" font-weight="800" fill="#1f6b40">Explicit contract — in &amp; out</text>
</svg>`;

/* SVG #2 — Bug 1: vòng lặp Student ↔ Booking và 200 OK đã commit. */
const cycleSvg = () => `<svg viewBox="0 0 1110 155" width="1110" height="155" font-family="Arial">
  <defs>
    <marker id="mCyc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mCycO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="10" y="24" width="155" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="87" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Student</text>
  <text x="87" y="76" text-anchor="middle" font-size="16" fill="#555">id, email, …</text>
  <line x1="168" y1="48" x2="294" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#mCyc)"/>
  <text x="231" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">bookings</text>
  <rect x="300" y="24" width="155" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="377" y="53" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Booking</text>
  <text x="377" y="76" text-anchor="middle" font-size="16" fill="#555">id, labCode</text>
  <path d="M377,92 L377,124 L87,124 L87,96" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mCyc)"/>
  <text x="232" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">student (back-reference)</text>
  <line x1="462" y1="57" x2="544" y2="57" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mCycO)"/>
  <text x="503" y="45" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">×166</text>
  <rect x="552" y="8" width="548" height="139" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="572" y="38" font-size="19" font-weight="800" fill="#c0392b">Jackson 3 hits nesting depth 501 (limit: 500)</text>
  <text x="572" y="69" font-size="17" fill="#333">HTTP 200 status already sent ("response committed")</text>
  <text x="572" y="99" font-size="17" fill="#333">Client gets 8,813 bytes of valid JSON — silently cut off</text>
  <text x="572" y="129" font-size="16" fill="#666">No client error; innermost student has no email at all</text>
</svg>`;

/* SVG #3 — Bug 3: Mass assignment (JSON → Jackson setters → Student). */
const massSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="mMass" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="10" y="10" width="340" height="152" rx="12" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Attacker PUT /bad/me</text>
  <text x="26" y="72" font-size="16" font-family="Menlo,monospace" fill="#333">{"fullName":"Nguyễn Văn An",</text>
  <text x="26" y="104" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b"> "role":"ADMIN",</text>
  <text x="26" y="136" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b"> "passwordHash":"$2a$10$…"}</text>
  <line x1="354" y1="86" x2="442" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#mMass)"/>
  <text x="398" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Jackson</text>
  <text x="398" y="110" text-anchor="middle" font-size="16" fill="#555">setters</text>
  <rect x="448" y="10" width="254" height="152" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="575" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Student entity</text>
  <text x="466" y="72" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">setFullName(…)    ✓</text>
  <text x="466" y="104" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">setRole("ADMIN")  ✗</text>
  <text x="466" y="136" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">setPasswordHash() ✗</text>
  <line x1="706" y1="86" x2="774" y2="86" stroke="#c0392b" stroke-width="3" marker-end="url(#mMass)"/>
  <text x="740" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">saved</text>
  <rect x="780" y="10" width="320" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="940" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Account hijacked!</text>
  <text x="800" y="75" font-size="17" fill="#333">• Role elevated to ADMIN</text>
  <text x="800" y="106" font-size="17" fill="#333">• Attacker knows password</text>
  <text x="800" y="137" font-size="17" fill="#555">• UI form only had fullName</text>
</svg>`;

/* SVG #4 — Sự cố thật GitHub 04/03/2012 (64 phút). */
const githubSvg = () => {
  const ev = [
    ['8:49 am PT', 'Mass-assignment exploit', 'SSH key added to rails org', '&amp; file pushed to repo', '#c0392b'],
    ['Containment', 'Key removed', 'GitHub removes the key', '&amp; suspends the user', '#e08a1e'],
    ['9:53 am PT', 'Fix shipped (64 min)', 'Explicit allow-list of', 'incoming form fields', '#2f7d4f'],
    ['Same day', 'Audit &amp; post-mortem', 'Full codebase audited;', 'incident post published', '#336791'],
  ];
  const xs = [135, 415, 695, 975];
  let s = `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">`;
  s += `<line x1="65" y1="68" x2="1045" y2="68" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  ev.forEach(([top, title, l1, l2, m], i) => {
    const x = xs[i];
    s += `<circle cx="${x}" cy="68" r="14" fill="#fff" stroke="${m}" stroke-width="5"/>`;
    s += `<text x="${x}" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${top}</text>`;
    s += `<text x="${x}" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">${title}</text>`;
    s += `<text x="${x}" y="136" text-anchor="middle" font-size="16" fill="#555">${l1}</text>`;
    s += `<text x="${x}" y="159" text-anchor="middle" font-size="16" fill="#555">${l2}</text>`;
  });
  return s + '</svg>';
};

/* SVG #5 — Bug 4: Entity gắn chặt API vs DTO giữ hợp đồng ổn định. */
const couplingSvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs>
    <marker id="mBad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="mOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="4" width="1098" height="122" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="24" y="30" font-size="17" font-weight="800" fill="#b0281a">WITHOUT DTO — database column name IS the JSON key</text>
  <rect x="24" y="44" width="270" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="159" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Student entity</text>
  <text x="159" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">fullName → name</text>
  <line x1="298" y1="78" x2="372" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#mBad)"/>
  <rect x="378" y="44" width="250" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="503" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">JSON response</text>
  <text x="503" y="98" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#c0392b">{"name": "An"}</text>
  <line x1="632" y1="78" x2="706" y2="78" stroke="#c0392b" stroke-width="3" marker-end="url(#mBad)"/>
  <rect x="712" y="44" width="372" height="68" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="898" y="72" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Mobile &amp; Web clients</text>
  <text x="898" y="98" text-anchor="middle" font-size="16" fill="#555">Both compile — breaks silently!</text>

  <rect x="6" y="144" width="1098" height="126" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="24" y="170" font-size="17" font-weight="800" fill="#1f6b40">WITH DTO — entity refactors freely behind a stable contract</text>
  <rect x="24" y="186" width="225" height="68" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="136" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Student entity</text>
  <text x="136" y="240" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">fullName → name</text>
  <line x1="253" y1="220" x2="309" y2="220" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mOk)"/>
  <rect x="315" y="186" width="240" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="435" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Mapper (1 spot)</text>
  <text x="435" y="240" text-anchor="middle" font-size="16" fill="#555">compiler forces update</text>
  <line x1="559" y1="220" x2="615" y2="220" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mOk)"/>
  <rect x="621" y="186" width="225" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="733" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">StudentResponse</text>
  <text x="733" y="240" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">fullName intact</text>
  <line x1="850" y1="220" x2="904" y2="220" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mOk)"/>
  <rect x="910" y="186" width="174" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="997" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">All clients</text>
  <text x="997" y="240" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">keep working ✓</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — REST controllers', bai: '4.2' }, [
  {
    cover: true,
    t: 'DTOs: why not expose<br>entities directly',
    sub: 'Four real bugs on Spring Boot 4.1.2 —<br>and how record DTOs + MapStruct fix them.',
  },

  {
    t: 'What you will get from this lesson',
    body: steps([
      'Why returning a database <b>entity</b> directly hides <b>four concrete bugs</b> (loop, leak, mass assignment, schema lock-in)',
      'How an <b>OWASP API3:2023</b> mass-assignment attack works — and the <b>GitHub 2012</b> incident',
      'How Java <b>record DTOs</b> act as an explicit API contract (request in, response out)',
      '<b>Hand mapping vs MapStruct</b> — including a silent compiler-warning bug and how to fail the build',
      'Why the exact same rule applies in <b>Node.js / Express</b>, code reviews, and backend interviews',
    ]) + flow([
      { t: '1 · Break it', s: '4 entity bugs', mau: '#c0392b' },
      { t: '2 · Fix it', s: 'record DTOs', mau: '#2f7d4f' },
      { t: '3 · Scale it', s: 'MapStruct + ERROR', mau: '#e08a1e' },
      { t: '4 · Transfer it', s: 'Node.js &amp; reviews', mau: '#336791' },
    ], { h: 104, fs: 21 }) + box('Verified on real servers', 'Every output in this lesson ran for real on <b>Spring Boot 4.1.2</b> (Jackson 3.1.7, MapStruct 1.6.3, Java 21) and <b>Express 5.3.0</b> (Node 22.22.2).', 'lam'),
  },

  {
    t: 'Everyday example first: file vs badge',
    body: badgeFileSvg() +
      `<p style="font-size:21px;margin:0">Nobody hands the personnel file to the security guard — and nobody lets an employee fill in their own personnel file.</p>` +
      two(
        box('Response DTO (goes out)', 'Decides <b>exactly which fields</b> leave the server for this endpoint — nothing internal leaks.', 'xanh'),
        box('Request DTO (comes in)', 'Decides <b>exactly which fields</b> a client is allowed to send — nothing sensitive can be overwritten.', 'lam'),
      ),
  },

  {
    t: 'The "entity" and the shortest controller',
    body: two(
      java(`public class Student { // @Entity in Ch 6
  private long id;
  private String email, fullName, passwordHash;
  private String role = "STUDENT";
  private int failedLogins;
  private List<Booking> bookings = new ArrayList<>();
}

public class Booking { // bidirectional JPA
  private long id;
  private String labCode;
  private Student student;
}`, { sm: true, hl: [3, 4, 6, 12] }),
      java(`@RestController @RequestMapping("/bad")
public class BadController {
  @GetMapping("/me")
  public Student me() { return store.an; }
  @PutMapping("/me")
  public String update(@RequestBody Student body) {
    store.an.setFullName(body.getFullName());
    if (body.getRole() != null)
      store.an.setRole(body.getRole());
    if (body.getPasswordHash() != null)
      store.an.setPasswordHash(body.getPasswordHash());
    return "role=" + store.an.getRole() + " …";
  }
}`, { sm: true, hl: [4, 6, 9, 11] }),
    ) + box('Compiles and works on demo day', 'Returning and accepting <code class="i">Student</code> directly is the shortest code you can write — and carries <b>four bugs</b> that surface later.', 'do2'),
  },

  {
    t: 'Four bugs hidden in that controller',
    body: hub(['Exposing', 'an Entity'], [
      { t: '1 · Infinite JSON loop', s: 'HTTP 200 · cut off at depth 500', mau: '#c0392b' },
      { t: '2 · Secret fields leaked', s: 'passwordHash &amp; failedLogins out', mau: '#e08a1e' },
      { t: '3 · Mass assignment', s: 'extra JSON field → role = ADMIN', mau: '#b85a2b' },
      { t: '4 · Coupled DB schema', s: 'rename column → break clients', mau: '#336791' },
    ], { w: 1110, h: 410, bw: 330, bh: 84, fs: 20 }) +
      `<p style="font-size:21px;margin:0;text-align:center">Let us trigger <b>all four bugs</b> against <code class="i">BadController</code> — then fix every single one with DTOs.</p>`,
  },

  {
    t: 'Bug 1 — A response that never ends',
    body: cycleSvg() +
      term(`$ curl -s -o body.json -w "HTTP %{http_code} · %{size_download} byte\\n" localhost:8080/bad/me
HTTP 200 · 8813 byte
$ tail -c 60 body.json
}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}}]}
$ python3 check.py body.json
valid JSON · depth 166 student->bookings · keys at top: ['bookings'] · last level: {"bookings": []}
WARN … DefaultHandlerExceptionResolver : Ignoring exception, response committed already:
  Could not write JSON: Document nesting depth (501) exceeds the maximum allowed (500)`, { sm: true, hl: [2, 7, 8] }) +
      `<p style="font-size:19px;margin:0">Status <code class="i">200</code> was committed before Jackson 3 hit its default depth limit of 500. (Older Jackson 2 failed with <code class="i">Infinite recursion (StackOverflowError)</code>.)</p>`,
  },

  {
    t: 'Bug 2 — The StackOverflow fix leaks the hash',
    body: java(`public class Booking {
  private long id;  private String labCode;  private Student student;
  @JsonIgnore  // top-voted StackOverflow "fix": cuts the cycle
  public Student getStudent() { return student; }
}`, { sm: true, hl: [3] }) +
      term(`$ curl localhost:8080/bad/me
{"bookings":[{"id":42,"labCode":"AI-01"}],"email":"an@fpt.edu.vn","failedLogins":2,
 "fullName":"Nguyễn Văn An","id":1,
 "passwordHash":"$2a$10$ATyFwKzoo7da3jVdmzU1ZOCdd7RirbDozAZlAmkiXZbq9LdxSPUxi","role":"STUDENT"}`, { sm: true, hl: [2, 4] }) +
      two(
        box('Why @JsonIgnore is a trap', 'It is a <b>deny-list</b> on a growing class: the next dev adds <code class="i">nationalId</code> and forgets it. A bcrypt hash can be attacked offline on GPUs; <code class="i">failedLogins</code> reveals lockout proximity.', 'do2'),
        box('Notice the key order (Lesson 4.3)', '<code class="i">bookings → email → failedLogins → …</code> — Jackson 3 writes JavaBean properties <b>alphabetically</b> by default (<code class="i">SORT_PROPERTIES_ALPHABETICALLY</code>).', 'lam'),
      ),
  },

  {
    t: 'Bug 3 — Mass assignment (OWASP API3:2023)',
    body: massSvg() +
      term(`$ curl -X PUT localhost:8080/bad/me -H 'Content-Type: application/json' \\
  -d '{"fullName":"Nguyễn Văn An","role":"ADMIN","passwordHash":"$2a$10$attackerControlledHash"}'
role=ADMIN passwordHash=$2a$10$attackerControlledHash`, { sm: true, hl: [3] }) +
      box('OWASP API Security Top 10 (2023) — API3', '<b>Broken Object Property Level Authorization (BOPLA)</b> groups <b>excessive data exposure</b> (Bug 2) and <b>mass assignment</b> (Bug 3) together as a top-3 API risk.', 'do2'),
  },

  {
    t: 'Real incident: GitHub, 4 March 2012',
    body: githubSvg() +
      two(
        box('What went wrong (hacker angle)', 'GitHub’s public-key update form had <i>"a failure to properly check incoming form parameters"</i>. Rails allowed mass assignment by default at the time — one extra parameter attached an attacker’s SSH key to the <code class="i">rails</code> organisation.', 'do2'),
        box('How to prevent it in Spring', `<ul style="margin:4px 0 0;font-size:19px;gap:4px">
<li>Never bind <code class="i">@RequestBody</code> to an entity</li>
<li>One request DTO per use case (editable fields only)</li>
<li>Server sets <code class="i">role</code>, <code class="i">id</code>, <code class="i">status</code>, <code class="i">ownerId</code></li>
<li>Test sending a forbidden field → assert ignored (Lab 4)</li>
</ul>`, 'xanh'),
      ),
  },

  {
    t: 'Bug 4 — Your database schema becomes your API',
    body: couplingSvg() +
      box('Plus JPA lazy-loading traps (Chapter 7)', 'Adding a relation bloats every response. Worse, serializing a JPA entity after the transaction closes can fire hidden extra SQL queries or throw <code class="i">LazyInitializationException</code>.', 'lam'),
  },

  {
    t: 'The fix: record DTOs',
    body: two(
      java(`public final class Dtos {
  private Dtos() {}

  public record StudentResponse(
      long id, String email,
      String fullName, int bookingCount) {
    static StudentResponse from(Student s) {
      return new StudentResponse(
          s.getId(), s.getEmail(),
          s.getFullName(), s.getBookings().size());
    }
  }
  public record UpdateProfileRequest(String fullName) {}
}`, { sm: true, hl: [4, 7, 13] }),
      cot(
        box('Response DTO', 'Exact fields the client should see plus computed <code class="i">bookingCount</code>. No cycle, no hash.', 'xanh'),
        box('Request DTO', 'Only <code class="i">fullName</code> exists — no <code class="i">role</code>, no <code class="i">passwordHash</code> for an attacker to bind.', 'xanh'),
        box('Why Java record?', 'Immutable, <code class="i">equals</code>/<code class="i">toString</code> free, and Jackson 3 reads them via the canonical constructor.', 'lam'),
      ),
      'r64',
    ),
  },

  {
    t: 'GoodController in action',
    body: java(`@RestController @RequestMapping("/v2")
public class GoodController { // injects Store + StudentMapper
  @GetMapping("/me") public StudentResponse me() { return StudentResponse.from(store.an); }
  @GetMapping("/me-mapstruct") public StudentResponse meMapstruct() { return mapper.toResponse(store.an); }
  @PutMapping("/me")
  public StudentResponse update(@RequestBody UpdateProfileRequest req) {
    store.an.setFullName(req.fullName()); // only allowed field
    return StudentResponse.from(store.an);
  }
}`, { sm: true, hl: [3, 4, 6, 7] }) +
      term(`$ curl localhost:8080/v2/me
{"id":1,"email":"an@fpt.edu.vn","fullName":"Nguyễn Văn An","bookingCount":1}
$ curl localhost:8080/v2/me-mapstruct
{"id":1,"email":"an@fpt.edu.vn","fullName":"Nguyễn Văn An","bookingCount":0}
$ curl -X PUT localhost:8080/v2/me -H 'Content-Type: application/json' \\
  -d '{"fullName":"Nguyễn Văn An","role":"ADMIN"}'
{"id":1,"email":"an@fpt.edu.vn","fullName":"Nguyễn Văn An","bookingCount":1}`, { sm: true, hl: [2, 4, 7] }),
  },

  {
    t: 'Unknown fields: lenient vs strict mode',
    body: term(`# run with --spring.jackson.deserialization.fail-on-unknown-properties=true
$ curl -i -X PUT localhost:8080/v2/me -H 'Content-Type: application/json' \\
  -d '{"fullName":"Nguyễn Văn An","role":"ADMIN"}'
HTTP/1.1 400
{"timestamp":"2026-11-18T17:42:22.176Z","status":400,"error":"Bad Request","path":"/v2/me"}
WARN … JSON parse error: Unrecognized property "role"
  (class com.cuongthai.c4.dto.Dtos$UpdateProfileRequest), not marked as ignorable`, { sm: true, hl: [4, 6] }) +
      bang(['FAIL_ON_UNKNOWN_PROPERTIES', 'Extra field ("role")', 'Strength', 'Trade-off'], [
        ['false (Spring Boot default)', 'Dropped safely by DTO', 'Forward-compatible: old server accepts newer client', 'Client typos ("fulName") are silently ignored'],
        ['true (strict mode)', 'HTTP 400 Bad Request', 'Catches typos & abuse early (great for internal APIs)', 'Breaks older servers when new clients add a field'],
      ], { crit: true, co: 19 }) +
      `<p style="font-size:20px;margin:0">Most <b>public APIs</b> keep the lenient default and rely on the <b>request DTO</b> so unknown fields have nowhere to go.</p>`,
  },

  {
    t: 'Mapping with MapStruct — and a silent bug',
    body: two(
      cot(
        java(`@Mapper(componentModel = "spring")
public interface StudentMapper {
  Dtos.StudentResponse toResponse(Student s);
}`, { sm: true, hl: [1, 3] }),
        term(`$ mvn compile
[WARNING] …/StudentMapper.java:[8,26]
  Unmapped target property: "bookingCount".
[INFO] BUILD SUCCESS`, { sm: true, hl: [2, 3, 4] }),
        box('Worse than an exception', 'Build said <b>SUCCESS</b> — only a warning line. <code class="i">/v2/me-mapstruct</code> returned <code class="i">bookingCount: 0</code> for a student with 1 booking.', 'do2'),
      ),
      java(`// target/generated-sources/…/StudentMapperImpl.java
@Component
public class StudentMapperImpl implements StudentMapper {
  @Override
  public Dtos.StudentResponse toResponse(Student s) {
    if ( s == null ) return null;
    long id = s.getId();
    String email = s.getEmail();
    String fullName = s.getFullName();
    int bookingCount = 0; // <-- silent default!
    return new Dtos.StudentResponse(
        id, email, fullName, bookingCount );
  }
}`, { sm: true, hl: [10] }),
      'r46',
    ),
  },

  {
    t: 'By hand vs MapStruct vs ModelMapper',
    body: bang(['Approach', 'How it works', 'Strengths', 'Risk / Caveat'], [
      ['By hand', 'Static factory <code class="i">.from(s)</code>', 'Zero magic, explicit, easy to debug; best for few DTOs or custom logic', 'Repetitive at 30 DTOs × 15 fields; catch missed fields with tests'],
      ['MapStruct', 'Generates plain Java at <b>compile time</b>', 'As fast as hand-written; readable in <code class="i">target/generated-sources</code>', 'Silent 0/null defaults unless <code class="i">unmappedTargetPolicy = ERROR</code>'],
      ['ModelMapper &amp; friends', 'Reflection at <b>runtime</b>, guesses by name', 'Minimal upfront code', 'Slower; errors appear only when code runs — <b>avoid for new projects</b>'],
    ], { crit: true, co: 19, hl: [1] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><code class="i">ModelMapper</code> / <code class="i">BeanUtils.copyProperties</code></p><p style="font-size:18px;margin:6px 0 0">Runtime reflection hides field mismatches and can silently copy restricted fields.</p>`,
        `<p style="font-size:19px;margin:0"><code class="i">StudentResponse.from(s)</code> or <code class="i">MapStruct</code> + <code class="i">ERROR</code></p><p style="font-size:18px;margin:6px 0 0">Plain compiled Java, fast, explicit, and broken mappings fail at build time.</p>`,
      ),
  },

  {
    t: 'Where to map — and multiple views per role',
    body: layers([
      { t: 'Controller', s: 'HTTP in · JSON out', mau: '#336791', ben: 'Speaks ONLY DTOs (API contract)' },
      { t: 'Mapping edge', s: 'DTO ↔ Entity', mau: '#e08a1e', ben: 'Inside @Transactional for JPA (Ch 7)' },
      { t: 'Service / Domain', s: 'Business rules', mau: '#2f7d4f', ben: 'Works with entities &amp; domain objects' },
      { t: 'Repository / DB', s: 'Tables &amp; SQL', mau: '#b85a2b', ben: 'Schema refactors without breaking API' },
    ], { bh: 54, gap: 22, fs: 20, mui: ['request / response DTO', 'mapped entity / DTO', 'queries & saves'] }) +
      two(
        box('Student view → DeviceResponse', 'Shows device name, lab room, status — hides internal purchase cost.', 'lam'),
        box('Manager view → DeviceAdminResponse', 'Same <code class="i">Device</code> entity, second DTO — adds purchase price (<b>Lab 4</b>).', 'xanh'),
      ),
  },

  {
    t: 'Same two bugs in Node.js (Express)',
    body: two(
      js(`// mass.mjs — Express 5.3.0 (Node 22.22.2)
const an = { id: 1, email: 'an@fpt.edu.vn',
  fullName: 'Nguyễn Văn An', role: 'STUDENT',
  passwordHash: '$2a$10$ATyFwKzoo7da3jVdmz…' };

app.get('/me', (req, res) => res.json(an)); // leaks hash
app.put('/me', (req, res) => {
  Object.assign(an, req.body);              // mass assign!
  res.json({ role: an.role });
});
app.put('/v2/me', (req, res) => {           // explicit ✓
  const { fullName } = req.body; an.fullName = fullName;
  res.json({ id: an.id, email: an.email, fullName });
});`, { sm: true, hl: [6, 8, 12] }),
      cot(
        term(`$ curl localhost:3000/me
{"id":1,…,"passwordHash":"$2a$10$ATyF…"}
$ curl -X PUT localhost:3000/me \\
  -d '{"role":"ADMIN"}'
{"role":"ADMIN"}
$ curl -X PUT localhost:3000/v2/me …
{"id":1,"email":"an@fpt.edu.vn",
 "fullName":"Nguyễn Văn An"}`, { sm: true, hl: [2, 5], title: 'terminal · Node 22 · Express 5' }),
        box('Interview line', '"DTOs are not a Java ceremony — they are the <b>API contract</b>; in Node you write the same thing as a <b>Zod schema</b> or Prisma <code class="i">select</code>/<code class="i">omit</code>."', 'lam'),
      ),
      'r64',
    ) + `<p style="font-size:19px;margin:0">Different language, identical bugs: <code class="i">res.json(an)</code> = excessive exposure · <code class="i">Object.assign(an, req.body)</code> = 1-line mass assignment.</p>`,
  },

  {
    t: 'Code review red flags & at work',
    body: icards([
      [iconSvg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b'),
        '@Entity in a controller',
        'A controller returning or accepting a class annotated with <code class="i">@Entity</code> breaks encapsulation immediately.'],
      [iconSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>', '#e08a1e'),
        'BeanUtils.copyProperties',
        'Copies every matching field from request to entity — a silent mass-assignment hole waiting to be exploited.'],
      [iconSvg('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9"/><path d="M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2"/><line x1="2" y1="2" x2="22" y2="22"/>', '#b85a2b'),
        '@JsonIgnore on password',
        'A sure sign that an entity is being serialized straight to JSON somewhere in the codebase.'],
    ], 3) + two(
      box('Team projects (SWP391)', 'Front-end asks for "one more field" every week. With DTOs you add it to the response record without touching the DB table; without DTOs you get tempted to add a column.', 'xanh'),
      box('Coming in Chapter 10', 'With JPA, <code class="i">save(entity)</code> makes mass assignment even worse — writing attacker-supplied fields straight to PostgreSQL. Always write a test sending a forbidden field.', 'lam'),
    ) + box('Before you hit Approve on a PR', 'Check two things on every new endpoint: <b>(1)</b> the controller returns and accepts dedicated DTO records, never entities; <b>(2)</b> a test sends a forbidden field like <code class="i">"role":"ADMIN"</code> and asserts it is ignored (<b>Lab 4</b>).'),
  },

  {
    t: 'Practice: fix MapStruct & fail on unmapped',
    body: steps([
      'Make <code class="i">StudentMapper</code> fill <code class="i">bookingCount</code> accurately (<code class="i">s.getBookings().size()</code>).',
      'Make <code class="i">mvn compile</code> <b>fail</b> whenever any target DTO property is left unmapped.',
    ]) + two(
      java(`@Mapper(componentModel = "spring",
      unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface StudentMapper {
  @Mapping(target = "bookingCount",
      expression = "java(s.getBookings().size())")
  Dtos.StudentResponse toResponse(Student s);
}`, { sm: true, hl: [2, 4, 5] }),
      term(`# without @Mapping → build stops:
$ mvn compile
[ERROR] …/StudentMapper.java:[9,26]
  Unmapped target property: "bookingCount".
[INFO] BUILD FAILURE
# with @Mapping → matches /v2/me:
$ curl localhost:8080/v2/me-mapstruct
{"id":1,"email":"an@fpt.edu.vn",…,"bookingCount":1}`, { sm: true, hl: [5, 8] }),
    ) + box('Project-wide compiler flag', 'Set once for every mapper via <code class="i">-Amapstruct.unmappedTargetPolicy=ERROR</code> so silent default values can never sneak back in.', 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is putting <code class="i">@JsonIgnore</code> on <code class="i">Booking.getStudent()</code> and <code class="i">passwordHash</code> still the wrong fix?</li>
<li>What is <b>mass assignment</b> (OWASP API3:2023), and how do you prevent it in Spring Boot?</li>
<li>Why prefer <b>MapStruct</b> over <b>ModelMapper</b> — and which setting prevents silent zero/null bugs?</li>
</ol>
${box('Answers', '1) It is a fragile deny-list (new sensitive columns leak by default) and still couples your DB schema and JPA lazy loading to the API. 2) Binding request input to fields the client must not control (<code class="i">role</code>, <code class="i">id</code>, <code class="i">passwordHash</code>); prevent with per-use-case request DTOs and server-set fields. 3) Compile-time generated plain Java vs runtime reflection; set <code class="i">unmappedTargetPolicy = ReportingPolicy.ERROR</code>.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul>
<li>Returning entities caused a <b>200 OK</b> truncated at depth 500 — and <code class="i">@JsonIgnore</code> leaked <code class="i">passwordHash</code></li>
<li>Accepting entities let one extra JSON field grant <b>ADMIN</b> — OWASP API3:2023 (GitHub 2012 breach)</li>
<li><b>Record DTOs</b> per use case fix all four bugs; unknown fields are dropped (or HTTP 400 in strict mode)</li>
<li><b>MapStruct</b> removes mapping boilerplate at compile time — always fail the build on unmapped targets</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:18px">${kw('Entity', 'DB row')} ${kw('DTO', 'API contract')} ${kw('Mass assignment', 'OWASP API3')} ${kw('Excessive data exposure', 'leaking extra fields')} ${kw('MapStruct', 'compile-time mapper')} ${kw('FAIL_ON_UNKNOWN_PROPERTIES', 'lenient vs strict')}</div>
${two(
  box('Go deeper', '<b>OWASP API3:2023</b> (Broken Object Property Level Authorization) &amp; <b>MapStruct Reference Guide</b> (expressions, <code class="i">unmappedTargetPolicy</code>).', 'xanh'),
  box('Next &amp; Practice', 'Next: <b>Lesson 4.3 — Jackson 3 &amp; JSON serialization</b>.<br>Practise DTOs and mass-assignment tests in <b>Lab 4</b>.', 'lam'),
)}`,
  },
]);
