/**
 * sb-03-8 — Spring Boot · Chapter 3 · Lesson 3.8 "Chapter 3 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Spring Boot 4.1.2 / Temurin 21.0.12.1 / PostgreSQL 16, 18/11/2026).
 * Nội dung: Lab sửa lõi LabFlow (6 mục: DI mẫu + 5 lỗi container), output thật 1/6 → 6/6,
 * thang chấm 10 điểm, bẫy hay gặp, mở rộng, và 5 câu hỏi phỏng vấn Chương 3.
 */
import {
  lamDeck, java, yml, term, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-8',
  code: 'SB 3.8',
  title: 'Chapter 3 lab & interview questions',
  sub: 'Repair the LabFlow core · 5 container bugs · 5 interview answers',
};

/* SVG 1 (Slide 3): 1 person clicking through vs real Spring + PostgreSQL load. */
const soloVsLoad = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="462" height="260" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="239" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">1 person clicking through</text>
  <text x="32" y="84" font-size="18" fill="#333">• 1 valid batch (no blank student)</text>
  <text x="32" y="120" font-size="18" fill="#333">• 1 user at a time (no thread clash)</text>
  <text x="32" y="156" font-size="18" fill="#333">• 1 draft opened (never checks #2)</text>
  <text x="32" y="192" font-size="18" fill="#333">• Default config (max-hours = 4)</text>
  <rect x="32" y="216" width="414" height="36" rx="8" fill="#2f7d4f" fill-opacity=".14"/>
  <text x="239" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Compiles &amp; looks "working"!</text>

  <line x1="484" y1="138" x2="588" y2="138" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar3)"/>
  <text x="536" y="120" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Check.java</text>
  <text x="536" y="164" text-anchor="middle" font-size="16" fill="#666">real PG 16</text>

  <rect x="602" y="8" width="500" height="260" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="852" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Real Spring + PostgreSQL load</text>
  <text x="626" y="80" font-size="17" fill="#333">✗ Failed batch leaves 2 rows in DB</text>
  <text x="626" y="110" font-size="17" fill="#333">✗ 20 threads: 19/20 get wrong name</text>
  <text x="626" y="140" font-size="17" fill="#333">✗ newDraft() returns id 1 forever</text>
  <text x="626" y="170" font-size="17" fill="#333">✗ max-hours=12 starts with no error</text>
  <text x="626" y="200" font-size="17" fill="#333">✗ @Timed records nothing: Timings={}</text>
  <rect x="626" y="216" width="452" height="36" rx="8" fill="#c0392b" fill-opacity=".14"/>
  <text x="852" y="240" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Starter grader score: 1 / 6</text>
</svg>`;

/* SVG 3 (Slide 7): Self-invocation bypasses the Spring proxy. */
const proxyBypass = () => `<svg viewBox="0 0 430 314" width="430" height="314" font-family="Arial">
  <defs>
    <marker id="ab7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="115" y="4" width="200" height="36" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Check.main()</text>
  <line x1="215" y1="40" x2="215" y2="68" stroke="#b85a2b" stroke-width="3" marker-end="url(#ab7)"/>
  <text x="226" y="60" font-size="16" font-weight="700" fill="#b85a2b">svc.bookBatch(…)</text>

  <rect x="8" y="72" width="414" height="178" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="22" y="96" font-size="17" font-weight="800" fill="#b85a2b">BookingService Proxy</text>
  <text x="408" y="96" text-anchor="end" font-size="16" fill="#666">(no tx started)</text>

  <rect x="18" y="108" width="174" height="62" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="105" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">bookBatch()</text>
  <text x="105" y="158" text-anchor="middle" font-size="16" fill="#c0392b">no @Transactional</text>

  <line x1="192" y1="139" x2="232" y2="139" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar7)"/>

  <rect x="238" y="108" width="174" height="62" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="325" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">bookOne()</text>
  <text x="325" y="158" text-anchor="middle" font-size="16" fill="#1f6b40">@Transactional</text>

  <text x="215" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">this.bookOne() stays INSIDE target</text>
  <text x="215" y="226" text-anchor="middle" font-size="17" fill="#c0392b">→ never crosses the proxy!</text>

  <rect x="8" y="264" width="414" height="44" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="215" y="292" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">"an" ✓ · "binh" ✓ · " " ✗ → 2 rows left</text>
</svg>`;

/* SVG 4 (Slide 9): Shared singleton field on heap vs local variable on thread stacks. */
const heapVsStack = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="ar9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ag9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="4" width="538" height="160" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">BUG: shared field on the singleton (Heap)</text>
  <rect x="22" y="42" width="124" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="84" y="63" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T1: "sv0"</text>
  <rect x="22" y="81" width="124" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="84" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T2: "sv1"</text>
  <rect x="22" y="120" width="124" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="84" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T3: "sv2"</text>
  <line x1="146" y1="57" x2="206" y2="85" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar9)"/>
  <line x1="146" y1="96" x2="206" y2="96" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar9)"/>
  <line x1="146" y1="135" x2="206" y2="107" stroke="#c0392b" stroke-width="2.5" marker-end="url(#ar9)"/>
  <rect x="210" y="60" width="176" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="298" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">this.student</text>
  <text x="298" y="116" text-anchor="middle" font-size="16" fill="#666">overwritten!</text>
  <text x="464" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">19 / 20</text>
  <text x="464" y="114" text-anchor="middle" font-size="16" fill="#555">wrong name</text>

  <rect x="566" y="4" width="538" height="160" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">FIX: local variable per thread (Stacks)</text>
  <rect x="584" y="42" width="96" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="632" y="63" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T1</text>
  <rect x="584" y="81" width="96" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="632" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T2</text>
  <rect x="584" y="120" width="96" height="30" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="632" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">T3</text>
  <line x1="680" y1="57" x2="726" y2="57" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ag9)"/>
  <line x1="680" y1="96" x2="726" y2="96" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ag9)"/>
  <line x1="680" y1="135" x2="726" y2="135" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ag9)"/>
  <rect x="730" y="42" width="222" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="841" y="63" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">current = "sv0"</text>
  <rect x="730" y="81" width="222" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="841" y="102" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">current = "sv1"</text>
  <rect x="730" y="120" width="222" height="30" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="841" y="141" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">current = "sv2"</text>
  <text x="1028" y="88" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">0 / 20</text>
  <text x="1028" y="114" text-anchor="middle" font-size="16" fill="#555">~20 ms total</text>
</svg>`;

/* SVG 5 (Slide 10): Prototype injected once vs ObjectProvider per call. */
const protoVsProvider = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="ar10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ag10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="4" width="538" height="168" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">BUG: prototype injected ONCE at startup</text>
  <rect x="24" y="48" width="170" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="109" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">DraftService</text>
  <text x="109" y="99" text-anchor="middle" font-size="16" fill="#666">singleton</text>
  <line x1="194" y1="79" x2="294" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#ar10)"/>
  <text x="244" y="69" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">wired once</text>
  <rect x="298" y="48" width="224" height="62" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="410" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">BookingDraft</text>
  <text x="410" y="99" text-anchor="middle" font-size="16" fill="#666">id = 1 (reused forever)</text>
  <rect x="24" y="126" width="498" height="34" rx="8" fill="#c0392b" fill-opacity=".13"/>
  <text x="273" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">newDraft(), newDraft() → ids 1, 1  (FAIL 4)</text>

  <rect x="566" y="4" width="538" height="168" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">FIX: ObjectProvider asks container each call</text>
  <rect x="580" y="48" width="166" height="62" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="663" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">DraftService</text>
  <text x="663" y="99" text-anchor="middle" font-size="16" fill="#1f6b40">ObjectProvider</text>
  <line x1="746" y1="60" x2="862" y2="57" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ag10)"/>
  <line x1="746" y1="98" x2="862" y2="100" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#ag10)"/>
  <text x="806" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">getObject()</text>
  <rect x="866" y="40" width="218" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="975" y="63" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Call 1 → Draft #1</text>
  <rect x="866" y="82" width="218" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="975" y="105" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Call 2 → Draft #2</text>
  <rect x="580" y="126" width="504" height="34" rx="8" fill="#2f7d4f" fill-opacity=".13"/>
  <text x="832" y="149" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">newDraft(), newDraft() → ids 1, 2  (PASS 4)</text>
</svg>`;

/* Thin-stroke 24×24 SVG icons for icards. */
const IC_BUG = iconSvg('<path d="M8 6h8M9 6V4a3 3 0 0 1 6 0v2"/><rect x="7" y="6" width="10" height="14" rx="5"/><path d="M4 10h3M17 10h3M4 15h3M17 15h3"/>', '#c0392b');
const IC_CHECK = iconSvg('<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>', '#2f7d4f');
const IC_RUBRIC = iconSvg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', '#336791');
const IC_MIC = iconSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>', '#b85a2b');
const IC_LOCK = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b', 38);
const IC_CLOCK = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#c0392b', 38);
const IC_CFG = iconSvg('<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4"/>', '#c0392b', 38);

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.8' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Chapter 3 lab &amp;<br>interview questions',
    sub: 'Repair the LabFlow core: 5 hidden container bugs,<br>a live PostgreSQL grader, and 5 interview answers.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [IC_BUG, 'Fix 5 container bugs', `Self-invocation, shared singleton state, stale prototype, unvalidated config, and a missing ${c('@Timed')} aspect.`],
      [IC_CHECK, 'Run a real grader', `Start a live Spring Boot 4 context against PostgreSQL 16 and move ${c('labflow.Check')} from <b>1/6</b> to <b>6/6</b>.`],
      [IC_RUBRIC, 'Pass a 10-point rubric', `Not just green tests: proxy reasoning, lock-free statelessness, Bean Validation records, and clean ${c('try/finally')} AOP.`],
      [IC_MIC, 'Ace 5 interview questions', `Answer IoC/DI, startup order, ${c('@Transactional')} traps, thread-safety, and auto-configuration in under a minute.`],
    ], 2, { fs: 20 }) +
    box('Verified lab stack', 'Java 21 (Temurin 21.0.12.1) · Spring Boot <b>4.1.2</b> · Maven · Docker <b>postgres:16</b>. Every output in this deck is from a real run.', 'lam'),
  },

  /* 3 · Everyday example first */
  {
    t: 'Why bugs hide: solo click-through vs real load',
    body: `${soloVsLoad()}
<p style="font-size:21px;margin:0">A teammate wrote LabFlow’s booking core before studying Chapter 3. One person clicking the happy path sees zero errors — until the real container and concurrent traffic expose every flaw.</p>
${two(
  box('Why container bugs are dangerous', 'They <b>compile cleanly</b> and pass solo manual checks — then corrupt data under load or invalid config.', 'do2'),
  box('How Lab 3 tests them', `${c('labflow.Check')} boots the real Spring context against PostgreSQL 16 and probes all 6 guarantees at once.`, 'xanh'),
)}`,
  },

  /* 4 · Hub diagram of the 6 items */
  {
    t: 'The LabFlow core: 6 items mapped to Chapter 3',
    body: hub(['LabFlow', 'Core'], [
      { t: '1 · Constructor DI', s: 'final field · sample (3.2)', mau: '#2f7d4f' },
      { t: '2 · @Transactional', s: 'proxy boundary (3.5)', mau: '#c0392b' },
      { t: '3 · Stateless Bean', s: '20 threads safe (3.4)', mau: '#c0392b' },
      { t: '4 · Prototype Lookup', s: 'ObjectProvider (3.4)', mau: '#e08a1e' },
      { t: '5 · Config Validation', s: 'record + @Min/@Max (3.7)', mau: '#336791' },
      { t: '6 · @Timed Aspect', s: '@Around + finally (3.5)', mau: '#b85a2b' },
    ], { w: 1110, h: 430, bw: 306, bh: 78, fs: 20 }) +
    `<p style="font-size:20px;margin:0;text-align:center;color:#555">Item 1 is already done as the style example. Items <b>2–6</b> are yours to repair without editing ${c('Check.java')} or ${c('Support.java')}.</p>`,
  },

  /* 5 · Setup */
  {
    t: 'Lab setup: PostgreSQL 16, starters &amp; application.yml',
    body: term(`$ docker run -d --name labflow-pg -e POSTGRES_PASSWORD=sb \\
    -e POSTGRES_DB=labflow -p 5432:5432 postgres:16
$ mvn -q spring-boot:run -Dspring-boot.run.main-class=labflow.Check`, { sm: true, title: 'terminal · start PostgreSQL & run grader' }) +
    two(
      yml(`spring:
  main:
    banner-mode: "off"
  datasource:
    url: jdbc:postgresql://localhost:5432/labflow
    username: postgres
    password: \${DB_PASSWORD:sb}
logging:
  level:
    root: warn
labflow:
  booking:
    max-hours: 4`, { sm: true, hl: [11, 12, 13] }),
      cot(
        box('Maven starters (parent 4.1.2)', `<ul style="font-size:18px;gap:3px">
<li>${c('spring-boot-starter-jdbc')}</li>
<li>${c('spring-boot-starter-validation')}</li>
<li>${c('spring-boot-starter-aspectj')}</li>
<li>${c('org.postgresql:postgresql')} (runtime)</li>
<li>Plugin: ${c('spring-boot-maven-plugin')}</li>
</ul>`, 'lam'),
        box('Project conventions', `<p style="font-size:18px;margin:0">Package ${c('labflow')} under ${c('src/main/java')}. ${c('LabflowApp.start(args)')} runs with ${c('WebApplicationType.NONE')}; grader recreates table ${c('booking')} on every run.</p>`, ''),
      ),
      'r64',
    ),
  },

  /* 6 · Starter baseline output */
  {
    t: 'Baseline run: the starter scores 1/6',
    body: term(`$ mvn -q spring-boot:run -Dspring-boot.run.main-class=labflow.Check
PASS 1. BookingService: constructor injection, final fields
FAIL 2. bookBatch is all-or-nothing  -- rows left after a failed batch = 2
FAIL 3. GreetingController is safe under 20 threads  -- 19/20 got someone else's name
FAIL 4. newDraft() returns a new draft each time  -- ids 1, 1
FAIL 5. labflow.booking is @ConfigurationProperties … -- found=false, max-hours=12 starts
FAIL 6. @Timed aspect records BookingService.count()  -- Timings = {}
SCORE 1/6`, { sm: true, hl: [2, 8] }) +
    bang(['Item', 'Starter failure', 'Root cause', 'Ref'], [
      ['1 · DI', '<span class="xanh">PASS (sample)</span>', 'Constructor injection + final field', '3.2'],
      ['2 · Batch', '2 rows left after failure', 'Self-invocation bypasses tx proxy', '3.5'],
      ['3 · Threads', '19/20 got wrong name', 'Mutable field on shared singleton', '3.4'],
      ['4 · Draft', 'ids 1, 1 (same draft)', 'Prototype wired once into singleton', '3.4'],
      ['5 · Config', 'max-hours=12 starts', 'Unvalidated @Value, not registered', '3.7'],
      ['6 · Timing', 'Timings = {}', 'No @Around aspect for @Timed', '3.5'],
    ], { crit: true, co: 16 }),
  },

  /* 7 · Item 1 & Item 2 bug */
  {
    t: 'Items 1 &amp; 2: self-invocation bypasses the proxy',
    body: two(
      java(`@Service
public class BookingService {
  private final JdbcClient db; // Item 1: final + ctor DI
  public BookingService(JdbcClient db) { this.db = db; }
  public void bookBatch(List<String> students, String lab) {
    for (String s : students) bookOne(s, lab); // this.bookOne!
  }
  @Transactional
  public void bookOne(String student, String lab) {
    if (student.isBlank()) throw new IllegalArgumentException(…);
    db.sql("INSERT INTO booking(student, lab) VALUES (?, ?)")
      .params(student, lab).update();
  }
}`, { sm: true, hl: [6, 8] }),
      proxyBypass(),
      'r64',
    ) +
    box('Why 2 rows remain in PostgreSQL', `The grader calls ${c('bookBatch(["an", "binh", " "], "Lab Mạng")')}. Because ${c('bookBatch')} calls ${c('this.bookOne')}, the call never crosses the proxy — the first two inserts commit, then the third throws.`, 'do2'),
  },

  /* 8 · Item 2 fix */
  {
    t: 'Fixing Item 2: put @Transactional on the outer call',
    body: vsd(
      `<p style="font-size:19px;margin:0"><b>${c('@Transactional')} on ${c('bookOne()')}</b> (called via ${c('this')}) — or on a ${c('private')} helper.</p>
<p style="font-size:18px;margin:6px 0 0">Proxy never wraps the loop → 2 rows stay committed → <b>FAIL 2</b>.</p>`,
      `<p style="font-size:19px;margin:0"><b>${c('@Transactional')} on ${c('bookBatch()')}</b> — the public entry point called via the proxy.</p>
<p style="font-size:18px;margin:6px 0 0">One transaction wraps all 3 inserts; 3rd throws → full rollback → <b>PASS 2</b>.</p>`,
    ) +
    two(
      cot(
        java(`/** Task 2: all three bookings or none. */
@Transactional // proxy wraps the OUTER call
public void bookBatch(List<String> students, String lab) {
  for (String s : students) bookOne(s, lab);
}`, { sm: true, hl: [2] }),
        box('Equally valid alternative', 'Moving the loop into a <b>second bean</b> (lesson 3.5) also routes every call through the proxy.', 'lam'),
      ),
      cot(
        box('Rubric · Proxy reasoning (2 pts)', `Write a <b>two-sentence comment</b> above your fix explaining why the original ${c('@Transactional')} on ${c('bookOne')} did nothing for the batch.`, 'xanh'),
        box('Common trap', `Moving ${c('@Transactional')} onto a ${c('private')} helper method is silently ignored by Spring proxies → still ${c('FAIL 2')}.`, 'do2'),
      ),
      'r64',
    ),
  },

  /* 9 · Item 3 bug & fix */
  {
    t: 'Item 3: shared mutable state in a singleton bean',
    body: `${heapVsStack()}
${vsd(
  java(`@Component
public class GreetingController {
  private String student; // shared!
  public String greet(String student) … {
    this.student = student;
    Thread.sleep(20);
    return "Xin chào " + this.student;
  }
}`, { sm: true, hl: [3, 5] }),
  java(`@Component
public class GreetingController {
  public String greet(String student) … {
    String current = student; // stack
    Thread.sleep(20);
    return "Xin chào " + current;
  }
}`, { sm: true, hl: [4] }),
  '✗ Starter — 19/20 get someone else’s name',
  '✓ Fixed — stateless, 0/20 wrong',
)}
<p style="font-size:18px;margin:0"><span class="do">No synchronized!</span> Locking ${c('greet')} serialises 20 calls (<b>~400 ms</b> vs <b>~20 ms</b>) and loses the Statelessness rubric point.</p>`,
  },

  /* 10 · Item 4 bug & fix */
  {
    t: 'Item 4: injecting a prototype into a singleton',
    body: `${protoVsProvider()}
${vsd(
  java(`@Service
public class DraftService {
  private final BookingDraft draft;
  public DraftService(BookingDraft draft) {
    this.draft = draft;
  }
  public int newDraft() { return draft.id; }
}`, { sm: true, hl: [3, 7] }),
  java(`@Service
public class DraftService {
  private final ObjectProvider<BookingDraft> drafts;
  public DraftService(ObjectProvider<BookingDraft> d)
    { this.drafts = d; }
  public int newDraft()
    { return drafts.getObject().id; }
}`, { sm: true, hl: [3, 7] }),
  '✗ Starter — returns id 1 forever',
  '✓ Fixed — fresh prototype on every call',
)}
<p style="font-size:18px;margin:0">${c('BookingDraft')} already has ${c('@Scope("prototype")')} and an ${c('AtomicInteger')} counter — only ${c('DraftService')} needed ${c('ObjectProvider')}.</p>`,
  },

  /* 11 · Item 5 bug & fix */
  {
    t: 'Item 5: fail-fast validated @ConfigurationProperties',
    body: vsd(
      java(`@Component
public class BookingLimits {
  @Value("\${labflow.booking.max-hours}")
  int maxHours; // 12 starts with no error!
  public int maxHours() { return maxHours; }
}`, { sm: true, hl: [3, 4] }),
      java(`@ConfigurationProperties("labflow.booking")
@Validated
public record BookingLimits(
  @Min(1) @Max(8) int maxHours
) {}
// + @ConfigurationPropertiesScan on LabflowApp`, { sm: true, hl: [1, 2, 4] }),
      '✗ Starter — unvalidated @Value',
      '✓ Fixed — validated record + scan',
    ) +
    term(`… APPLICATION FAILED TO START …
Binding to target labflow.BookingLimits failed:
    Property: labflow.booking.maxHours
    Value: "12"
    Origin: "labflow.booking.max-hours" from property source "commandLineArgs"
    Reason: must be less than or equal to 8`, { sm: true, hl: [1, 6], title: 'LabflowApp.start("--labflow.booking.max-hours=12")' }) +
    box('Rubric · Configuration quality (1 pt)', `Use a Java ${c('record')} + Bean Validation (${c('@Min(1)')} ${c('@Max(8)')}), no manual ${c('if')} checks — and register with ${c('@ConfigurationPropertiesScan')}!`, 'xanh'),
  },

  /* 12 · Item 6 bug & fix */
  {
    t: 'Item 6: measuring @Timed with an @Around aspect',
    body: flow([
      { t: 'Proxy intercepts', s: '@Timed on count()', mau: '#e08a1e' },
      { t: 'Start timer', s: 't0 = nanoTime()', mau: '#336791' },
      { t: 'jp.proceed()', s: 'runs real count()', mau: '#2f7d4f' },
      { t: 'finally: record()', s: 'Timings.record(sig, ms)', mau: '#b85a2b' },
    ], { w: 1110, h: 118, fs: 21 }) +
    two(
      java(`@Aspect @Component
class TimedAspect {
  @Around("@annotation(labflow.Timed)")
  Object time(ProceedingJoinPoint jp) throws Throwable {
    long t0 = System.nanoTime();
    try {
      return jp.proceed();
    } finally {
      Timings.record(
        jp.getSignature().toShortString(),
        (System.nanoTime() - t0) / 1_000_000);
    }
  }
}`, { sm: true, hl: [3, 7, 8] }),
      cot(
        box('Already in starter', `<p style="font-size:18px;margin:0">${c('@Timed')} (RUNTIME, METHOD) marks ${c('BookingService.count()')}. ${c('Timings.LAST')} uses ${c('ConcurrentHashMap')}; starter ${c('spring-boot-starter-aspectj')} is ready.</p>`, 'lam'),
        box('Rubric · Aspect hygiene (1 pt)', `<p style="font-size:18px;margin:0">Wrap ${c('jp.proceed()')} in <b>${c('try/finally')}</b> so a method that throws is <b>still timed</b> and its exception still reaches the caller.</p>`, 'xanh'),
      ),
      'r64',
    ),
  },

  /* 13 · Final 6/6 run + rubric */
  {
    t: 'Target run: 6/6 PASS &amp; the 10-point rubric',
    body: term(`$ mvn -q spring-boot:run -Dspring-boot.run.main-class=labflow.Check
PASS 1. BookingService: constructor injection, final fields
PASS 2. bookBatch is all-or-nothing
PASS 3. GreetingController is safe under 20 threads
PASS 4. newDraft() returns a new draft each time
  APPLICATION FAILED TO START … Reason: must be less than or equal to 8
PASS 5. labflow.booking is @ConfigurationProperties, max-hours=12 fails at startup
PASS 6. @Timed aspect records BookingService.count()
SCORE 6/6`, { sm: true, hl: [6, 9] }) +
    two(
      bang(['Rubric (10 pts)', 'Pts', 'What earns the point'], [
        ['Correctness', '5', '1 pt per PASS (items 2–6), 3 runs'],
        ['Proxy reasoning', '2', '2-sentence comment on bookOne'],
        ['Statelessness', '1', 'No queuing (~20 ms, not 400 ms)'],
        ['Config quality', '1', 'record + Bean Validation, no if'],
        ['Aspect hygiene', '1', '@Around + try/finally rethrows'],
      ], { crit: true, co: 16 }),
      box('Done when (hard rules)', `<ul style="font-size:17px;gap:4px">
<li><b>SCORE 6/6</b> in <b>3 consecutive runs</b></li>
<li>No ${c('synchronized')}, lock, or ${c('Thread.sleep')} added</li>
<li>No non-${c('final')} field in touched singletons</li>
<li>No ${c('allow-circular-references')} or ${c('@Lazy')}</li>
</ul>`, 'do2'),
      'r64',
    ),
  },

  /* 14 · Traps & stretch */
  {
    t: 'Traps seen while testing &amp; stretch challenges',
    body: icards([
      [IC_LOCK, 'private @Transactional', `Putting ${c('@Transactional')} on a ${c('private')} helper is never intercepted by the proxy — still <b>FAIL 2</b>.`],
      [IC_CLOCK, 'synchronized greet()', `Passes Check 3, but forces 20 requests to wait in line (<b>~400 ms</b> vs <b>~20 ms</b>) — loses the Statelessness rubric point.`],
      [IC_CFG, 'Unregistered record', `Annotating ${c('BookingLimits')} without ${c('@ConfigurationPropertiesScan')} or ${c('@EnableConfigurationProperties')} → ${c('found=false')}.`],
    ], 1, { fs: 19 }) +
    box('Stretch challenges (optional)', steps([
      `Add a ${c('BeanPostProcessor')} that logs the class of every bean in package ${c('labflow')} after initialisation. Which beans are proxies after your fixes, and why exactly those?`,
      `Run with ${c('--debug')} and find the line explaining why ${c('AopAutoConfiguration')} chose <b>CGLIB</b>.`,
    ]), 'lam'),
  },

  /* 15 · Interview Q1 & Q2 */
  {
    t: 'Interview Q1 &amp; Q2: IoC vs DI &amp; Boot startup',
    body: box('Q1 · "What is the difference between IoC and DI?"', `<b>IoC</b> (Inversion of Control) is the <b>principle</b>: the framework controls creation and calls your code. <b>DI</b> (Dependency Injection) is the <b>technique</b>: dependencies are passed in (prefer constructor injection). Spring’s ${c('ApplicationContext')} is an IoC container that performs DI.`, 'lam') +
    `<p style="font-size:20px;font-weight:700;margin:0;color:#262626">Q2 · "Walk me through what happens when a Spring Boot app starts."</p>` +
    layers([
      { t: '1. Read bean definitions', s: 'scan + @Bean + auto-configs', ben: 'filtered by @Conditional…', mau: '#336791' },
      { t: '2. Post-process definitions', s: 'BeanFactoryPostProcessors', ben: 'adjust metadata early', mau: '#245077' },
      { t: '3. Create eager singletons', s: 'dependencies-first order', ben: 'constructor injection', mau: '#e08a1e' },
      { t: '4. Init &amp; BeanPostProcessors', s: 'init callbacks + proxies', ben: '@Transactional · AOP', mau: '#b85a2b' },
      { t: '5. Lifecycle &amp; Ready', s: 'start web server', ben: 'ApplicationReadyEvent', mau: '#2f7d4f' },
    ], { w: 1110, bh: 44, gap: 18, fs: 20 }),
  },

  /* 16 · Interview Q3 */
  {
    t: 'Interview Q3: why @Transactional silently fails',
    body: `<p style="font-size:21px;margin:0"><b>Q3 · "Why might ${c('@Transactional')} silently not work?"</b> — Five concrete causes:</p>` +
    bang(['Cause', 'Why no transaction runs or rolls back'], [
      ['Self-invocation', `Calling ${c('this.method()')} stays inside the target object and skips the Spring proxy`],
      ['private / final method', `A CGLIB subclass proxy cannot override ${c('private')} or ${c('final')} methods`],
      ['Not created by Spring', `Instantiated with ${c('new')} — plain Java object, never wrapped in a proxy`],
      ['Checked exception', `Rollback defaults to unchecked exceptions only — needs ${c('rollbackFor')}`],
      ['Called from @PostConstruct', `Runs during initialisation, before external proxy interception is active`],
    ], { crit: true, co: 19 }) +
    box('Tie it to what you ran', `“In our LabFlow service, ${c('bookBatch()')} called ${c('this.bookOne()')} directly — when the 3rd student failed, <b>2 rows stayed in PostgreSQL</b> until we moved ${c('@Transactional')} to the outer method.”`, 'xanh'),
  },

  /* 17 · Interview Q4 & Q5 */
  {
    t: 'Interview Q4 &amp; Q5: threads &amp; auto-configuration',
    body: two(
      cot(
        box('Q4 · "Are Spring beans thread-safe?"', '<b>Only if stateless.</b> Singletons are shared by all request threads — any mutable field is a race condition.', 'do2'),
        bang(['Per-request data', 'Thread-safe?'], [
          ['Parameters / locals', '<span class="xanh">✓ Thread stack</span>'],
          ['Request-scoped bean', '<span class="xanh">✓ Per request</span>'],
          ['Singleton field', '<span class="do">✗ Shared heap</span>'],
        ], { crit: true, co: 18 }),
        box('Your proof', `Lab 3 showed <b>19/20</b> threads getting someone else’s name from one ${c('private String student')} field.`, 'lam'),
      ),
      cot(
        box('Q5 · "How does Boot pick beans &amp; override one?"', `Auto-configuration classes guarded by ${c('@Conditional…')} decide which beans to create.`, 'lam'),
        steps([
          `Define your own ${c('@Bean')} — ${c('@ConditionalOnMissingBean')} backs off automatically`,
          'Or exclude the auto-configuration class explicitly',
          `Inspect every decision by starting with ${c('--debug')}`,
        ]),
        box('In Lab 3', `Running with ${c('--debug')} shows why ${c('AopAutoConfiguration')} picked CGLIB.`, 'xanh'),
      ),
    ),
  },

  /* 18 · Interview playbook */
  {
    t: 'Interview playbook: the under-1-minute rule',
    body: flow([
      { t: '1 · Direct answer', s: '10 sec — core rule', mau: '#336791' },
      { t: '2 · Mechanism', s: '25 sec — how Spring works', mau: '#e08a1e' },
      { t: '3 · Real proof', s: '15 sec — what you ran', mau: '#2f7d4f' },
    ], { w: 1110, h: 118, fs: 21 }) +
    vsd(
      `<p style="font-size:19px;margin:0">“Spring beans are singletons by default, so you should not put mutable state in them because multiple threads share the instance.”</p>
<p style="font-size:17px;margin:8px 0 0;color:#666">Sounds like a memorised textbook — interviewers immediately ask a harder follow-up.</p>`,
      `<p style="font-size:19px;margin:0">“Singletons are shared by all request threads, so they are safe only if stateless. <b>I measured 182 of 200 requests getting the wrong profile with a field in a controller</b> — moving it to a local variable fixed it without locking.”</p>
<p style="font-size:17px;margin:8px 0 0;color:#1f6b40">Concrete, under 60 seconds, backed by real numbers.</p>`,
      '✗ Definition only',
      '✓ Definition + real measurement',
    ) +
    box('Rehearsal tip', 'Practice all 5 Chapter 3 answers out loud with a <b>60-second timer</b>. One real measurement beats ten abstract definitions.', 'lam'),
  },

  /* 19 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: steps([
      `Why did ${c('BookingService.bookBatch()')} leave 2 rows in PostgreSQL even though ${c('bookOne()')} had ${c('@Transactional')}?`,
      `Why does making ${c('GreetingController.greet()')} ${c('synchronized')} pass Check 3 yet lose the rubric point?`,
      `You created a ${c('@Validated @ConfigurationProperties("labflow.booking")')} record, yet Check 5 prints ${c('properties bean found=false')}. What did you miss?`,
    ]) +
    box('Answers', `<b>1)</b> Self-invocation (${c('this.bookOne')}) bypassed the proxy, so no batch transaction wrapped the loop. <b>2)</b> It serialises 20 concurrent calls (~400 ms instead of ~20 ms) instead of making the bean stateless. <b>3)</b> Register it with ${c('@ConfigurationPropertiesScan')} on ${c('LabflowApp')} (or ${c('@EnableConfigurationProperties')}).`, 'xanh'),
  },

  /* 20 · Summary */
  {
    t: 'Summary — Chapter 3 complete',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Constructor DI + ${c('final')} fields</b>: immutable, testable beans (Item 1)</li>
<li><b>Proxy boundary</b>: ${c('@Transactional')} &amp; ${c('@Around')} AOP fire only through the proxy (Items 2 &amp; 6)</li>
<li><b>Stateless singletons + ${c('ObjectProvider')}</b>: thread-safe by design; fresh prototypes on demand (Items 3 &amp; 4)</li>
<li><b>Fail-fast config</b>: validated ${c('@ConfigurationProperties')} records reject bad values at startup (Item 5)</li>
<li><b>Interviews</b>: answer in under 1 minute and back every claim with something you ran</li>
</ul>
${box('Verified &amp; next', `Starter (<b>1/6</b>) and solution (<b>6/6</b> in 3 runs) verified on <b>Spring Boot 4.1.2 · Temurin 21.0.12.1 · PostgreSQL 16</b> (via Maven and ${c('java -cp')}). Ready for <b>Chapter 4</b>.`, 'lam')}`,
  },
]);
