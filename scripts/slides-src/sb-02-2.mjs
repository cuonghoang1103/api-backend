/**
 * sb-02-2 — Spring Boot · Chapter 2 · Lesson 2.2 "Optional and null safety" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi mã Java và output đều lấy từ bài web (chạy thật trên Temurin 21.0.12.1,
 * Error Prone 2.42.0, NullAway 0.12.10, spring-core 7.0.10, spring-data-commons 4.1.1).
 */
import { lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-02-2',
  code: 'SB 2.2',
  title: 'Optional and null safety',
  sub: 'Optional<T> · helpful NPEs · JSpecify & NullAway',
};

/* SVG 1: Ẩn dụ đời thường — lễ tân tốt (Optional) vs hộp rỗng im lặng (null). */
const parcelSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="sbA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="8" width="536" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="274" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Good receptionist = Optional&lt;T&gt;</text>
  <rect x="26" y="60" width="236" height="150" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="114" y="78" width="60" height="46" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <line x1="144" y1="78" x2="144" y2="124" stroke="#e08a1e" stroke-width="3"/>
  <line x1="114" y1="101" x2="174" y2="101" stroke="#e08a1e" stroke-width="3"/>
  <text x="144" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Value present</text>
  <text x="144" y="186" text-anchor="middle" font-size="17" fill="#555">"Yes, here it is"</text>
  <rect x="284" y="60" width="236" height="150" rx="10" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="372" y="78" width="60" height="46" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="386" y1="101" x2="418" y2="101" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <text x="402" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Optional.empty</text>
  <text x="402" y="186" text-anchor="middle" font-size="17" fill="#555">"No, nothing today"</text>
  <text x="274" y="252" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Clear answer at the desk — caller decides right away</text>

  <rect x="568" y="8" width="536" height="274" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="836" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Bad receptionist = raw null</text>
  <rect x="590" y="60" width="204" height="150" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="662" y="78" width="60" height="46" rx="6" fill="#f3f0ea" stroke="#888" stroke-width="2.5"/>
  <line x1="662" y1="92" x2="722" y2="92" stroke="#888" stroke-width="2"/>
  <text x="692" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Silent empty box</text>
  <text x="692" y="186" text-anchor="middle" font-size="17" fill="#555">no warning given</text>
  <line x1="798" y1="135" x2="862" y2="135" stroke="#c0392b" stroke-width="3" marker-end="url(#sbA)"/>
  <text x="830" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">later</text>
  <rect x="870" y="60" width="214" height="150" rx="10" fill="#fff3c4" stroke="#c0392b" stroke-width="2.5"/>
  <path d="M950,96 L965,80 L977,94 L992,78 L1004,96 L996,120 L958,120 Z" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="977" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Opened at home</text>
  <text x="977" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">NullPointerException</text>
  <text x="836" y="252" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Explodes far from where null was born</text>
</svg>`;

/* SVG 2: Đường ống Optional — nhánh có giá trị (id=5) vs nhánh rỗng (id=99). */
const pipeSvg = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <g font-size="17" font-weight="700" fill="#666" text-anchor="middle" font-family="Menlo,monospace">
    <text x="245" y="24">findById(id)</text>
    <text x="498" y="24">.filter(APPROVED)</text>
    <text x="753" y="24">.map(Booking::student)</text>
    <text x="1002" y="24">.orElse("nobody")</text>
  </g>
  <text x="68" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">id = 5</text>
  <text x="68" y="114" text-anchor="middle" font-size="17" fill="#2f7d4f">Present</text>
  <rect x="145" y="46" width="200" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="245" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Optional[#5]</text>
  <text x="245" y="118" text-anchor="middle" font-size="16" fill="#555">status = APPROVED</text>
  <line x1="347" y1="94" x2="391" y2="94" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG)"/>
  <rect x="398" y="46" width="200" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="498" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Passes filter</text>
  <text x="498" y="118" text-anchor="middle" font-size="16" fill="#555">predicate is true</text>
  <line x1="600" y1="94" x2="646" y2="94" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG)"/>
  <rect x="653" y="46" width="200" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="753" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">Optional["dung"]</text>
  <text x="753" y="118" text-anchor="middle" font-size="16" fill="#555">extracts student</text>
  <line x1="855" y1="94" x2="898" y2="94" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mG)"/>
  <rect x="905" y="46" width="195" height="96" rx="12" fill="#2f7d4f"/>
  <text x="1002" y="92" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="Menlo,monospace">"dung"</text>
  <text x="1002" y="120" text-anchor="middle" font-size="16" fill="#d9f2e3">value unwrapped</text>

  <text x="68" y="222" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">id = 99</text>
  <text x="68" y="248" text-anchor="middle" font-size="17" fill="#b85a2b">Empty</text>
  <rect x="145" y="180" width="200" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="245" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Optional.empty</text>
  <text x="245" y="252" text-anchor="middle" font-size="16" fill="#666">not found in DB</text>
  <line x1="347" y1="228" x2="391" y2="228" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mO)"/>
  <rect x="398" y="180" width="200" height="96" rx="12" fill="#f7f7f7" stroke="#bbb" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="498" y="222" text-anchor="middle" font-size="18" font-weight="700" fill="#777">Skipped</text>
  <text x="498" y="252" text-anchor="middle" font-size="16" fill="#888">stays empty</text>
  <line x1="600" y1="228" x2="646" y2="228" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mO)"/>
  <rect x="653" y="180" width="200" height="96" rx="12" fill="#f7f7f7" stroke="#bbb" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="753" y="222" text-anchor="middle" font-size="18" font-weight="700" fill="#777">Skipped</text>
  <text x="753" y="252" text-anchor="middle" font-size="16" fill="#888">stays empty</text>
  <line x1="855" y1="228" x2="898" y2="228" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mO)"/>
  <rect x="905" y="180" width="195" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="1002" y="226" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">"nobody"</text>
  <text x="1002" y="254" text-anchor="middle" font-size="16" fill="#666">fallback returned</text>
</svg>`;

/* SVG 3: Mô hình @NullMarked của JSpecify trong Spring Framework 7. */
const jspecifySvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="mJ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="6" y="4" width="756" height="148" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">@NullMarked package org.springframework.util</text>
  <text x="744" y="34" text-anchor="end" font-size="16" font-weight="700" fill="#336791">50/50 spring-core pkgs</text>
  <rect x="24" y="48" width="344" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="196" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">String name</text>
  <text x="196" y="118" text-anchor="middle" font-size="16" fill="#404040">Non-null by default (no annotation)</text>
  <rect x="392" y="48" width="352" height="90" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="568" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@Nullable String str</text>
  <text x="568" y="118" text-anchor="middle" font-size="16" fill="#404040">Explicit opt-in (StringUtils.hasText)</text>
  <line x1="764" y1="78" x2="796" y2="78" stroke="#336791" stroke-width="3" marker-end="url(#mJ)"/>
  <rect x="802" y="4" width="302" height="148" rx="14" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="953" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Who enforces it?</text>
  <text x="822" y="70" font-size="17" font-weight="700" fill="#1f6b40">✓ IntelliJ IDEA &amp; Kotlin</text>
  <text x="822" y="100" font-size="17" font-weight="700" fill="#1f6b40">✓ NullAway (build error)</text>
  <text x="822" y="130" font-size="17" font-weight="700" fill="#c0392b">✗ Plain javac (ignores)</text>
</svg>`;

/* SVG 4: Chuỗi sự cố thật — Google Cloud 12/6/2025 (Service Control null pointer). */
const gcpSvg = () => {
  const st = [
    ['29 May 2025', 'New policy check', ['Added to Service Control', 'No missing-data handler', 'No feature flag'], '#336791', '#eef4fa'],
    ['12 Jun · 10:49 PT', 'Blank policy fields', ['Unintended blank fields', 'Replicated to every', 'region in seconds'], '#e08a1e', '#fff7ef'],
    ['Seconds later', 'Null pointer crash', ['Reads blank field → NPE', 'Binary crashes, restarts,', 'crashes globally'], '#c0392b', '#fdf0ee'],
    ['~3 hours total', 'Global 503 outage', ['Cloud & Workspace 503', 'Downstream apps down', 'Most regions back ~2h'], '#8e1b13', '#fae3e1'],
  ];
  const bw = 248, gap = 36;
  let s = `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">` +
    `<defs><marker id="mR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  st.forEach(([date, title, lines, col, bg], i) => {
    const x = 5 + i * (bw + gap);
    s += `<rect x="${x}" y="8" width="${bw}" height="198" rx="12" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 14}" y="22" width="${bw - 28}" height="32" rx="7" fill="${col}"/>`;
    s += `<text x="${x + bw / 2}" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${date}</text>`;
    s += `<text x="${x + bw / 2}" y="86" text-anchor="middle" font-size="20" font-weight="800" fill="${col}">${title}</text>`;
    lines.forEach((ln, k) => {
      s += `<text x="${x + bw / 2}" y="${120 + k * 28}" text-anchor="middle" font-size="16" fill="#404040">${ln}</text>`;
    });
    if (i < st.length - 1) {
      s += `<line x1="${x + bw + 3}" y1="107" x2="${x + bw + gap - 5}" y2="107" stroke="#b85a2b" stroke-width="3" marker-end="url(#mR)"/>`;
    }
  });
  return s + '</svg>';
};

/* Icon nét mảnh 1 màu cho icards. */
const icoBox = iconSvg('<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>', '#336791');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v3"/><path d="M11 14h.01"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>', '#2f7d4f');
const icoBan = iconSvg('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>', '#c0392b');
const icoSliders = iconSvg('<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>', '#e08a1e');
const icoList = iconSvg('<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>', '#336791');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#b85a2b');
const icoMic = iconSvg('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 2 — Modern Java (2)', bai: '2.2' }, [
  { cover: true, t: 'Optional and<br>null safety', sub: 'Optional&lt;T&gt;, helpful NullPointerExceptions,<br>JSpecify &amp; NullAway in Spring Boot 4.' },

  { t: 'What you will get from this lesson', body: `
<p style="font-size:22px;margin:0">Tony Hoare added <code class="i">null</code> to ALGOL W in 1965 and called it his <b>“billion-dollar mistake”</b> (QCon 2009). In Java, <code class="i">null</code> hides in any reference and explodes far from where it was born. You get <b>three tools</b>:</p>
${icards([
  [icoBox, 'Optional&lt;T&gt;', 'An honest return type for “maybe nothing” — <code class="i">map</code>, <code class="i">orElseGet</code>, <code class="i">orElseThrow</code>, and where <b>not</b> to put it.'],
  [icoSearch, 'Helpful NPEs', 'JEP 358 (Java 14+): when null still escapes, the JVM names the exact expression that was null.'],
  [icoShield, 'JSpecify + NullAway', 'Spring Framework 7 marks all 50 <code class="i">spring-core</code> packages <code class="i">@NullMarked</code>; NullAway catches null bugs at compile time.'],
], 3, { fs: 19 })}
${box('Plus real-world context', 'Dissect the <b>Google Cloud June 2025</b> null-pointer outage, compare with TypeScript, answer 4 interview questions, and write a null-free method.', 'lam')}` },

  { t: 'Everyday picture first: reception & the parcel', body: `
${parcelSvg()}
${two(
  box('orElse(v) = backup pizza ordered early', 'Orders a backup pizza <b>before</b> checking if the first arrived — wasted work even when present.', 'do2'),
  box('orElseGet(supplier) = backup only if missing', 'Orders the backup pizza <b>only if</b> the first never came — lazy evaluation, zero wasted calls.', 'xanh'),
)}` },

  { t: 'Three layers of null safety in Spring Boot 4', body: `
${layers([
  { t: '1. Compile time', s: 'JSpecify + NullAway', mau: '#2f7d4f', ben: 'Fails the build in PR before merge' },
  { t: '2. Return contract', s: 'Optional&lt;T&gt; on findById', mau: '#336791', ben: 'Forces callers to decide "not found"' },
  { t: '3. Runtime safety net', s: 'Helpful NPE (JEP 358)', mau: '#e08a1e', ben: 'Names the exact null call in logs' },
], { bh: 84, gap: 34, fs: 22, mui: ['when annotated & checked', 'if null still slips through'] })}
${box('Goal: shift null bugs left', 'Move null errors out of <b>3 a.m. production alerts</b> and into a <b>red build in your pull request</b> — the exact strategy Spring Framework 7 uses.', 'xanh')}` },

  { t: 'Optional&lt;T&gt;: an honest return type', body: `
<p style="font-size:21px;margin:0">Spring Data’s <code class="i">findById</code> returns <code class="i">Optional&lt;T&gt;</code>, not <code class="i">T</code> — forcing callers to decide what “not found” means:</p>
${runJava(`static Optional<Booking> findById(long id) {
    return Optional.ofNullable(DB.get(id));
}
System.out.println("findById(5)  = " + findById(5));
System.out.println("findById(99) = " + findById(99));

String who = findById(5).filter(b -> b.status().equals("APPROVED"))
    .map(Booking::student).orElse("nobody");
System.out.println("approved student of #5 = " + who);
System.out.println("student of #99 = " + findById(99).map(Booking::student).orElse("nobody"));`,
`$ java Opt.java
findById(5)  = Optional[Booking[id=5, lab=Lab IoT, student=dung, status=APPROVED, hours=4, date=2026-11-22]]
findById(99) = Optional.empty
approved student of #5 = dung
student of #99 = nobody`, { hl: [2, 7, 8], hlOut: [2, 3, 4] })}
${box('Zero if != null chains', '<code class="i">map</code> and <code class="i">filter</code> run only when a value is present; an empty <code class="i">Optional</code> passes straight through.', 'xanh')}` },

  { t: 'How an Optional pipeline flows', body: `
${pipeSvg()}
${two(
  box('ofNullable(x) vs of(x)', '<code class="i">Optional.ofNullable(null)</code> returns empty. <code class="i">Optional.of(null)</code> throws <b>NullPointerException</b> immediately — use <code class="i">of</code> only when null is a bug.', 'lam'),
  box('Clean pipelines', 'Empty travels silently through <code class="i">filter</code>, <code class="i">map</code>, and <code class="i">flatMap</code> until a terminal method unwraps a default or throws.', 'xanh'),
)}` },

  { t: 'The classic trap: orElse vs orElseGet', body: `
${runJava(`System.out.println("-- orElse with a present value:");
findById(5).orElse(defaultBooking());
System.out.println("-- orElseGet with a present value:");
findById(5).orElseGet(Opt::defaultBooking);
System.out.println("-- orElseGet with an empty value:");
findById(99).orElseGet(Opt::defaultBooking);`,
`-- orElse with a present value:
    (defaultBooking() was called)
-- orElseGet with a present value:
-- orElseGet with an empty value:
    (defaultBooking() was called)`, { hl: [2, 4, 6], hlOut: [2, 5] })}
${vsd(
  `<p style="font-size:19px;margin:0"><code class="i">findById(5).orElse(defaultBooking())</code></p><p style="font-size:18px;margin:6px 0 0">Argument is <b>always evaluated</b> — <code class="i">defaultBooking()</code> ran even though booking 5 exists! Costly if it queries a DB, creates an object, or logs.</p>`,
  `<p style="font-size:19px;margin:0"><code class="i">findById(5).orElseGet(Opt::defaultBooking)</code></p><p style="font-size:18px;margin:6px 0 0">Supplier runs <b>only when empty</b>. Use <code class="i">orElse</code> only for cheap constants like <code class="i">"nobody"</code>; use <code class="i">orElseGet</code> for everything else.</p>`,
  '✗ Eager: orElse(call())', '✓ Lazy: orElseGet(supplier)',
)}` },

  { t: 'orElseThrow, ifPresentOrElse & Optional::stream', body: `
${runJava(`// Service-layer idiom -> Chapter 5 maps it to a 404 ProblemDetail
findById(99).orElseThrow(() -> new NoSuchElementException("booking 99 not found"));

findById(2).ifPresentOrElse(
    b -> System.out.println("found #2 for " + b.student()),
    () -> System.out.println("missing"));

List<String> students = List.of(1L, 99L, 3L, 42L).stream()
    .map(Opt::findById).flatMap(Optional::stream).map(Booking::student).toList();`,
`orElseThrow -> booking 99 not found
get() on empty -> java.util.NoSuchElementException: No value present
Optional.of(null) -> NullPointerException
found #2 for binh
students of ids [1, 99, 3, 42] = [an, chi]`, { hl: [2, 9], hlOut: [1, 2, 5] })}
${box('Optional::stream & avoid get()', '<code class="i">flatMap(Optional::stream)</code> turns each Optional into 0 or 1 element, dropping missing ids 99 and 42 in one step. Avoid <code class="i">get()</code> — prefer <code class="i">orElseThrow()</code>, which states what it does.', 'lam')}` },

  { t: 'Optional API cheatsheet', body: `
${bang(['Method', 'When present', 'When empty'], [
  [c('Optional.ofNullable(x)'), 'Wraps <code class="i">x</code>', '<code class="i">Optional.empty</code> (<code class="i">of(null)</code> throws NPE!)'],
  [c('map / filter / flatMap'), 'Transforms or filters value', 'Passes <code class="i">Optional.empty</code> through untouched'],
  [c('orElse(v)'), 'Returns value (<b>still evaluates v!</b>)', 'Returns <code class="i">v</code>'],
  [c('orElseGet(supplier)'), 'Returns value (supplier skipped)', 'Calls supplier lazily'],
  [c('orElseThrow(ex)'), 'Returns value', 'Throws domain exception (service idiom)'],
  [c('get()'), 'Returns value', '<span class="do">NoSuchElementException</span> — avoid!'],
  [c('Optional::stream'), '1-element stream', '0-element stream (<code class="i">flatMap</code> drops missing)'],
], { crit: true, co: 19, hl: [2, 3, 4] })}
${box('Service-layer idiom', '<code class="i">repo.findById(id).orElseThrow(() -&gt; new BookingNotFoundException(id))</code> — Chapter 5 turns that exception into a <b>404 ProblemDetail</b>.', 'xanh')}` },

  { t: 'Where Optional does NOT belong (real crash)', body: `
${runJava(`record Student(String name, Optional<String> phone) implements Serializable {}
...
Student s = new Student("an", Optional.of("0901234567"));
try (var out = new ObjectOutputStream(new ByteArrayOutputStream())) {
    out.writeObject(s);
} catch (NotSerializableException e) {
    System.out.println("NotSerializableException: " + e.getMessage());
}
Student t = new Student("binh", null);   // Optional field can itself be null!
System.out.println("phone present? " + t.phone().isPresent());`,
`$ java OptField.java
NotSerializableException: java.util.Optional
Exception in thread "main" java.lang.NullPointerException: Cannot invoke
  "java.util.Optional.isPresent()" because the return value of "OptField$Student.phone()" is null
	at OptField.main(OptField.java:15)`, { hl: [1, 9, 10], hlOut: [2, 3, 4] })}
${box('Three states instead of two', 'An <code class="i">Optional</code> field is not <code class="i">Serializable</code>, JPA cannot map it, and it can itself be <code class="i">null</code> — throwing NPE <i>from the Optional</i>.', 'do2')}` },

  { t: 'Four places to avoid Optional', body: `
<p style="font-size:21px;margin:0">Brian Goetz (Java language architect): <code class="i">Optional</code> was designed for <b>method return types</b> only — not fields, parameters, or collections.</p>
${icards([
  [icoBan, 'Fields & JPA entities', 'Not <code class="i">Serializable</code>, JPA cannot map it, and the field itself can be <code class="i">null</code> (3 states). Return <code class="i">Optional</code> from a getter or repo method instead.'],
  [icoSliders, 'Method parameters', '<code class="i">book(Optional&lt;String&gt; note)</code> forces every caller to wrap values. Overload the method or accept <code class="i">@Nullable String note</code>.'],
  [icoList, 'Collections', 'Never <code class="i">Optional&lt;List&lt;X&gt;&gt;</code>. “No bookings” is an empty list <code class="i">List.of()</code> — not “maybe a list”.'],
  [icoBolt, 'Hot loops (performance)', 'Each <code class="i">Optional</code> allocates an object. Over millions of elements, <code class="i">OptionalInt</code> or a plain check is cheaper.'],
], 2, { fs: 19 })}
${box('Rule', 'One result may be absent → <code class="i">Optional&lt;T&gt;</code> (<code class="i">findById</code>). Many results → <code class="i">List&lt;T&gt;</code> (<code class="i">findAll</code>), empty when none.', 'xanh')}` },

  { t: 'When null escapes anyway: Helpful NPE (JEP 358)', body: `
<p style="font-size:21px;margin:0">Since <b>Java 14</b> (JEP 358, enabled by default from <b>Java 15</b>), the JVM names <i>which</i> expression was null — not just the line:</p>
${runJava(`record Building(String name) {}
record Lab(String name, Building building) {}
record Booking(long id, Lab lab) {}

Booking b = new Booking(7, new Lab("Lab Mạng", null));
String where = b.lab().building().name().toUpperCase();  // line 8: 4 calls`,
`$ java Npe.java
Exception in thread "main" java.lang.NullPointerException: Cannot invoke
  "Npe$Building.name()" because the return value of "Npe$Lab.building()" is null
	at Npe.main(Npe.java:8)`, { hl: [5, 6], hlOut: [2, 3] })}
${vsd(
  `<p style="font-size:19px;margin:0"><code class="i">java.lang.NullPointerException</code><br><code class="i">at Npe.main(Npe.java:8)</code></p><p style="font-size:18px;margin:6px 0 0">Line 8 has 4 calls — you had to guess which one returned null.</p>`,
  `<p style="font-size:19px;margin:0">Names the exact culprit: <code class="i">Lab.building()</code> was null.</p><p style="font-size:18px;margin:6px 0 0">In production logs (Chapter 15), this sentence is usually enough without a debugger.</p>`,
  'Before Java 14', 'Java 15+ (JEP 358)',
)}` },

  { t: 'Spring Framework 7: JSpecify on the whole API', body: `
<p style="font-size:20px;margin:0">Spring Boot 4 runs on Spring Framework 7, replacing its own <code class="i">@Nullable</code> with cross-vendor <b>JSpecify</b>:</p>
${jspecifySvg()}
${term(`$ javap -cp spring-data-commons-4.1.1.jar org.springframework.data.repository.CrudRepository | grep findById
  public abstract java.util.Optional<T> findById(ID);
$ javap -v -cp spring-core-7.0.10.jar org.springframework.util.package-info | grep NullMarked
    org.jspecify.annotations.NullMarked
$ javap -v -cp spring-core-7.0.10.jar org.springframework.util.StringUtils    # method hasText(String)
  public static boolean hasText(java.lang.String);
    RuntimeVisibleTypeAnnotations:
      0: #487(): METHOD_FORMAL_PARAMETER, param_index=0
        org.jspecify.annotations.Nullable
$ jar tf spring-core-7.0.10.jar | grep -c package-info.class
50`, { sm: true, title: 'inspecting real Spring Boot 4 / Spring Framework 7 jars', hl: [2, 4, 9, 11] })}` },

  { t: 'Annotating your own package with @NullMarked', body: `
<p style="font-size:21px;margin:0">Mark the package <code class="i">@NullMarked</code> once, annotate nullable returns <code class="i">@Nullable</code> — two bugs planted below:</p>
${two(
  cot(
    java(`@NullMarked
package labflow;

import org.jspecify.annotations
    .NullMarked;`, { sm: true, hl: [1] }) + cap('src/main/java/labflow/package-info.java'),
    box('Two planted bugs', '<b>Line 17:</b> calls <code class="i">name.length()</code> on <code class="i">@Nullable</code>.<br><b>Line 25:</b> passes <code class="i">null</code> to non-null <code class="i">greet()</code>.', 'do2'),
  ),
  java(`public class LabService {
    private final Map<Long, String> names = new HashMap<>();

    public @Nullable String findName(long id) { return names.get(id); }

    public int nameLength(long id) {
        String name = findName(id);
        return name.length();              // Bug 1: forgot null check
    }
    public String greet(String name) {     // non-null by default
        return "Hello " + name.trim();
    }
    public String caller() { return greet(null); } // Bug 2: null arg
}`, { sm: true, hl: [4, 8, 13] }),
  'r37',
)}
${box('Why @NullMarked on the package?', 'Annotate once in <code class="i">package-info.java</code> instead of writing <code class="i">@NonNull</code> on every parameter and return type.', 'lam')}` },

  { t: 'Plain javac vs NullAway (compile-time proof)', body: `
${flow([
  { t: 'LabService.java', s: '@NullMarked + @Nullable', mau: '#336791' },
  { t: 'Error Prone', s: 'javac plugin (2.42.0)', mau: '#e08a1e' },
  { t: 'NullAway', s: 'checks nullness (0.12.10)', mau: '#b85a2b' },
  { t: 'BUILD FAILURE', s: 'caught in PR, not 3 a.m.', mau: '#c0392b' },
], { h: 112, fs: 21 })}
${term(`$ javac -cp jspecify-1.0.0.jar -d out src/main/java/labflow/*.java && echo "plain javac: OK"
plain javac: OK`, { sm: true, title: 'plain javac ignores JSpecify annotations', hl: [2] })}
${term(`$ mvn -q compile        # Error Prone 2.42.0 + NullAway 0.12.10
[ERROR] src/main/java/labflow/LabService.java:[17,20] [NullAway]
    dereferenced expression name is @Nullable  (see http://t.uber.com/nullaway )
[ERROR] src/main/java/labflow/LabService.java:[25,22] [NullAway]
    passing @Nullable parameter 'null' where @NonNull is required
[ERROR] BUILD FAILURE`, { sm: true, title: 'Maven + Error Prone + NullAway — fails at exact columns', hl: [2, 4, 6] })}
${box('Used by Spring itself', 'The Spring team compiles <b>Spring Framework 7 with NullAway</b> — moving null bugs from 3 a.m. alerts to red PR builds.', 'xanh')}` },

  { t: 'Real incident: Google Cloud outage (12 June 2025)', body: `
${gcpSvg()}
${steps([
  '<b>Validate external data at the boundary:</b> config, database rows, and JSON can always be blank — validate (Ch 5) and model absence in types (<code class="i">Optional</code>, <code class="i">@Nullable</code>).',
  '<b>Fail one request, never the process:</b> handle the exception where data is read so one bad record cannot crash the entire service.',
  '<b>Ship behind feature flags &amp; roll out gradually:</b> never push an unguarded new code path to every region at once (Google’s own report lists these exact three lessons).',
])}` },

  { t: 'Compared with Node.js / TypeScript', body: `
<p style="font-size:21px;margin:0">TypeScript builds null safety into the language; Java achieves the same guarantee by opting into <b>Optional</b> and <b>JSpecify + NullAway</b>.</p>
${bang(['Aspect', 'TypeScript (strictNullChecks)', 'Java 21 + Spring Boot 4'], [
  ['Type model', '<code class="i">string | null</code> must be narrowed before use', '<code class="i">Optional&lt;T&gt;</code> return + JSpecify <code class="i">@NullMarked</code> / <code class="i">@Nullable</code>'],
  ['Safe chaining', '<code class="i">a?.b?.c ?? "default"</code> (built-in syntax)', '<code class="i">opt.map(…).orElse("default")</code> (no <code class="i">?.</code> operator)'],
  ['Compile check', 'Built into <code class="i">tsc</code> with <code class="i">strictNullChecks</code>', 'Opt-in: add <b>NullAway</b> (Error Prone) to the build'],
  ['Runtime clue', 'Generic <code class="i">TypeError</code> on null property', 'Helpful NPE (JEP 358) names the exact null call'],
], { crit: true, co: 19 })}
${box('How to say it in an interview', '<i>“TypeScript makes null part of the type by default; in Java I use <b>Optional</b> for return values and <b>JSpecify with NullAway</b> in the build, which is what Spring 7 itself does.”</i>', 'lam')}` },

  { t: 'What the interviewer will ask', body: `
<p style="font-size:21px;margin:0">Four recurring Java &amp; Spring Boot interview questions — aim for a crisp <b>20-second answer</b> to each:</p>
${icards([
  [icoMic, '1. “orElse vs orElseGet?”', '<code class="i">orElse</code> <b>always</b> evaluates its argument; <code class="i">orElseGet</code> invokes the supplier only when empty. Expensive default ⇒ <code class="i">orElseGet</code>.'],
  [icoMic, '2. “Optional on a JPA entity field?”', '<b>No:</b> not <code class="i">Serializable</code>, not mappable by JPA, and the field itself can be <code class="i">null</code>. Return <code class="i">Optional</code> from a getter or repo method instead.'],
  [icoMic, '3. “Optional for findById, List for findAll?”', 'One result may be absent; many results are naturally zero-or-more, so an empty <code class="i">List</code> already says “nothing”.'],
  [icoMic, '4. “Prevent NPE in a large codebase?”', '<code class="i">Optional</code> returns, validation at boundaries, JSpecify <code class="i">@NullMarked</code>/<code class="i">@Nullable</code> checked by <b>NullAway</b> in CI, and helpful NPE logs.'],
], 2, { fs: 20 })}
${box('What makes an answer stand out', 'Name the <b>exact mechanism</b> (<code class="i">orElse</code> eager vs <code class="i">orElseGet</code> lazy; <code class="i">Optional</code> not <code class="i">Serializable</code>) and cite <b>Spring Framework 7’s JSpecify + NullAway</b> build checks — it signals real production habits.', 'xanh')}` },

  { t: 'Practice (20 min) & solution', body: `
<ol style="font-size:20px">
<li>Write <code class="i">Optional&lt;Booking&gt; latestApprovedOf(String student)</code> (latest = greatest date): <code class="i">"chi"</code> → booking 7; <code class="i">"binh"</code> → empty.</li>
<li>Print the lab name or <code class="i">"no approved booking"</code> — <b>no <code class="i">if</code>, no <code class="i">get()</code></b>.</li>
<li>In a <code class="i">@NullMarked</code> package, add <code class="i">@Nullable String noteOf(long id)</code> and call <code class="i">.length()</code>. Confirm <code class="i">javac</code> passes; state what NullAway reports.</li>
</ol>
${java(`static Optional<Booking> latestApprovedOf(String student) {
    return Data.BOOKINGS.stream()
        .filter(b -> b.student().equals(student) && b.status().equals("APPROVED"))
        .max(Comparator.comparing(Booking::date));
}
System.out.println(latestApprovedOf("chi").map(Booking::lab).orElse("no approved booking"));
System.out.println(latestApprovedOf("binh").map(Booking::lab).orElse("no approved booking"));`, { sm: true, hl: [4, 6, 7] })}
${box('Done when & NullAway answer', 'Prints <code class="i">Lab Mạng</code> for chi and <code class="i">no approved booking</code> for binh (<code class="i">max()</code> already returns <code class="i">Optional</code>). NullAway reports: <i>“dereferenced expression … is @Nullable”</i>.', 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why does <code class="i">findById(5).orElse(defaultBooking())</code> still call <code class="i">defaultBooking()</code> — and how do you fix it?</li>
<li>Why should you never put <code class="i">Optional&lt;String&gt;</code> as a field in a record or JPA entity?</li>
<li>Plain <code class="i">javac</code> accepted <code class="i">LabService.java</code> even with <code class="i">@NullMarked</code>. What tool enforces JSpecify at compile time?</li>
</ol>
${box('Answers', '1) <code class="i">orElse</code> eagerly evaluates its argument before checking presence — use <code class="i">orElseGet(Opt::defaultBooking)</code>. 2) Not <code class="i">Serializable</code>, JPA cannot map it, and the field itself can be <code class="i">null</code> (3 states). 3) <b>NullAway</b> (an Error Prone compiler plugin), which fails the build at the exact column.', 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li><b>Optional&lt;T&gt;</b> for absent returns — use <code class="i">orElseGet</code> / <code class="i">orElseThrow</code>, avoid <code class="i">get()</code></li>
<li><b>No Optional</b> in fields, parameters, or around collections (<code class="i">List.of()</code>)</li>
<li><b>Helpful NPEs</b> (JEP 358) name the exact null expression in logs</li>
<li>Spring 7 is <code class="i">@NullMarked</code>; <b>JSpecify + NullAway</b> catch null at compile time</li>
<li>External data can be blank: validate at boundaries (Google Cloud, June 2025)</li>
</ul>
${box('Go deeper & next', 'Docs: <b>jspecify.dev/docs/user-guide</b> · <b>Spring Framework Null-safety</b> · Continue Chapter 2 — Modern Java (2) on <b>cuongthai.com/courses/spring-boot</b>.', 'lam')}` },
]);
