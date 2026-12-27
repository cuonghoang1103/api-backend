/**
 * sb-03-6 — Spring Boot · Chapter 3 · Lesson 3.6 "Auto-configuration from the inside".
 * Source: Spring Boot course · Chapter 3 · Lesson 3.6 (Spring Boot 4.1.2, Java 21).
 * All code and terminal outputs come directly from the real runs in the lesson.
 */
import { lamDeck, java, term, runJava, bang, two, box, cards, icards, iconSvg, steps, vsd, flow, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-6',
  code: 'SB 3.6',
  title: 'Auto-configuration from the inside',
  sub: '@EnableAutoConfiguration · conditions · --debug · custom starter · CVE-2021-42392',
};

/* Inline SVG 1: Smart-home hub analogy (default vs back-off). */
const smartHomeSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="sb36o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sb36g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="534" height="274" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Default: plug in a smart bulb</text>
  <rect x="34" y="76" width="180" height="114" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="124" cy="112" r="18" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <circle cx="124" cy="112" r="7" fill="#e08a1e"/>
  <text x="124" y="154" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Smart-home hub</text>
  <text x="124" y="177" text-anchor="middle" font-size="16" fill="#555">sensible defaults</text>
  <line x1="218" y1="133" x2="322" y2="133" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#sb36o)"/>
  <text x="270" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">auto-wires</text>
  <rect x="330" y="76" width="186" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="423" cy="110" r="18" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="416" y1="132" x2="430" y2="132" stroke="#b85a2b" stroke-width="3"/>
  <text x="423" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Smart bulb</text>
  <text x="423" y="179" text-anchor="middle" font-size="16" fill="#555">works immediately</text>
  <text x="275" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Spring Boot: add a starter → default beans appear</text>
  <text x="275" y="258" text-anchor="middle" font-size="16" fill="#555">e.g. DataSource, JdbcTemplate, SmsSender</text>

  <rect x="568" y="8" width="534" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">2. Override: plug in your controller</text>
  <rect x="594" y="66" width="164" height="72" rx="10" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="676" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#777">Smart hub</text>
  <text x="676" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">backs off</text>
  <line x1="762" y1="102" x2="884" y2="112" stroke="#bbb" stroke-width="2.5" stroke-dasharray="6 5"/>
  <text x="822" y="113" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <rect x="594" y="154" width="184" height="60" rx="10" fill="#2f7d4f"/>
  <text x="686" y="190" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Your controller</text>
  <line x1="782" y1="184" x2="884" y2="152" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#sb36g)"/>
  <rect x="892" y="80" width="186" height="114" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="985" cy="114" r="18" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="158" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Smart bulb</text>
  <text x="985" y="181" text-anchor="middle" font-size="16" fill="#555">under your rules</text>
  <text x="835" y="242" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Spring Boot: define your @Bean → default backs off</text>
  <text x="835" y="266" text-anchor="middle" font-size="16" fill="#555">your bean wins cleanly — no conflict</text>
</svg>`;

/* Inline SVG 2: @SpringBootApplication = 3 annotations + evaluation order. */
const threeAnnotationsSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <defs>
    <marker id="sb36t" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="330" y="6" width="450" height="58" rx="12" fill="#e08a1e"/>
  <text x="555" y="43" text-anchor="middle" font-size="23" font-weight="800" fill="#fff" font-family="Menlo,monospace">@SpringBootApplication</text>

  <line x1="430" y1="64" x2="182" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb36t)"/>
  <line x1="555" y1="64" x2="555" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb36t)"/>
  <line x1="680" y1="64" x2="928" y2="104" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb36t)"/>

  <rect x="8" y="108" width="346" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="181" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">@SpringBootConfiguration</text>
  <text x="181" y="172" text-anchor="middle" font-size="17" fill="#404040">Marks this main class as a</text>
  <text x="181" y="196" text-anchor="middle" font-size="17" fill="#404040">@Configuration bean source</text>

  <rect x="382" y="108" width="346" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@ComponentScan</text>
  <text x="555" y="172" text-anchor="middle" font-size="17" fill="#404040">Scans this package and below</text>
  <text x="555" y="196" text-anchor="middle" font-size="17" fill="#404040">for your components (lesson 3.3)</text>

  <rect x="756" y="108" width="346" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="929" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@EnableAutoConfiguration</text>
  <text x="929" y="172" text-anchor="middle" font-size="17" fill="#404040">Loads AutoConfiguration.imports</text>
  <text x="929" y="196" text-anchor="middle" font-size="17" fill="#404040">from every JAR on the classpath</text>

  <text x="555" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Startup evaluation order (why your beans always win):</text>

  <rect x="8" y="260" width="330" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="173" y="294" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Read YOUR config first</text>
  <text x="173" y="324" text-anchor="middle" font-size="16" fill="#555">@ComponentScan + your @Bean methods</text>

  <line x1="342" y1="303" x2="386" y2="303" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb36t)"/>

  <rect x="392" y="260" width="326" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="294" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Load .imports from JARs</text>
  <text x="555" y="324" text-anchor="middle" font-size="16" fill="#555">every starter’s candidate classes</text>

  <line x1="722" y1="303" x2="766" y2="303" stroke="#b85a2b" stroke-width="3" marker-end="url(#sb36t)"/>

  <rect x="772" y="260" width="330" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="937" y="294" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Evaluate conditions AFTER</text>
  <text x="937" y="324" text-anchor="middle" font-size="16" fill="#555">defaults back off if yours exists</text>
</svg>`;

/* Inline SVG 3: Proportional stacked bar of Boot 4's 44 auto-configurations across 10 jars. */
const boot4SplitSvg = () => {
  const segs = [
    { n: 12, t: 'autoconfigure (12)', m: '#336791' },
    { n: 9, t: 'jdbc (9)', m: '#e08a1e' },
    { n: 6, t: 'webmvc (6)', m: '#2f7d4f' },
    { n: 5, t: 'tomcat (5)', m: '#b85a2b' },
    { n: 5, t: 'servlet (5)', m: '#5b6d8a' },
    { n: 3, t: 'tx 3', m: '#8c6d1f' },
    { n: 4, t: '4 × 1', m: '#7f8c8d' },
  ];
  const W = 1094, total = 44;
  let x = 8, rects = '';
  for (const s of segs) {
    const w = Math.round((s.n / total) * W);
    rects += `<rect x="${x}" y="28" width="${w - 3}" height="46" rx="6" fill="${s.m}"/>`;
    rects += `<text x="${x + (w - 3) / 2}" y="57" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${s.t}</text>`;
    x += w;
  }
  return `<svg viewBox="0 0 1110 106" width="1110" height="106" font-family="Arial">
    <text x="8" y="20" font-size="17" font-weight="800" fill="#404040">44 auto-configuration candidates split across 10 Spring Boot 4.1.2 jars:</text>
    ${rects}
    <text x="8" y="98" font-size="16" fill="#555">4 × 1 = validation (1) · persistence (1) · jackson (1) · http-converter (1)</text>
  </svg>`;
};

/* Inline SVG 4: 3 files of labflow-sms-spring-boot-starter connecting to Spring Boot App. */
const starterArchSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="sb36s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="8" width="606" height="294" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>
  <text x="28" y="39" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">labflow-sms-spring-boot-starter.jar</text>

  <rect x="28" y="56" width="566" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="46" y="84" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">1. SmsProperties.java</text>
  <text x="46" y="110" font-size="16" fill="#404040">Typed record for labflow.sms.* (default: "LabFlow")</text>

  <rect x="28" y="136" width="566" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="46" y="164" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2. SmsAutoConfiguration.java</text>
  <text x="46" y="190" font-size="16" fill="#404040">@AutoConfiguration + OnMissingBean + OnProperty</text>

  <rect x="28" y="216" width="566" height="68" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="46" y="244" font-size="17" font-weight="800" fill="#9a4a12" font-family="Menlo,monospace">3. META-INF/spring/…AutoConfiguration.imports</text>
  <text x="46" y="270" font-size="16" fill="#404040" font-family="Menlo,monospace">com.cuongthai.sms.SmsAutoConfiguration</text>

  <rect x="738" y="34" width="364" height="242" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="920" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Your Spring Boot App</text>

  <rect x="760" y="88" width="320" height="66" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="920" y="116" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">@ComponentScan</text>
  <text x="920" y="142" text-anchor="middle" font-size="16" fill="#555">scans app package — skips JARs</text>

  <rect x="760" y="172" width="320" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="920" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">@EnableAutoConfiguration</text>
  <text x="920" y="226" text-anchor="middle" font-size="16" fill="#404040">reads .imports from every JAR</text>
  <text x="920" y="248" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">→ registers SmsSender bean</text>

  <path d="M594,250 L752,218" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#sb36s)"/>
  <text x="676" y="208" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">discovered</text>
</svg>`;

/* Inline SVG 5: ApplicationContext beans across the 3 runs of AutoApp. */
const containerStatesSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <rect x="6" y="6" width="346" height="170" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="179" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Run 1 · Default</text>
  <rect x="24" y="52" width="310" height="46" rx="8" fill="#2f7d4f"/>
  <text x="179" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Menlo,monospace">smsSender ("LabFlow")</text>
  <rect x="24" y="110" width="310" height="46" rx="8" fill="#fff" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="179" y="139" text-anchor="middle" font-size="16" fill="#777">smsAudit — not created</text>

  <rect x="382" y="6" width="346" height="170" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Run 2 · With properties</text>
  <rect x="400" y="52" width="310" height="46" rx="8" fill="#2f7d4f"/>
  <text x="555" y="81" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Menlo,monospace">smsSender ("FPTU-Lab")</text>
  <rect x="400" y="110" width="310" height="46" rx="8" fill="#e08a1e"/>
  <text x="555" y="139" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Menlo,monospace">smsAudit (audit=true)</text>

  <rect x="758" y="6" width="346" height="170" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="931" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Run 3 · Profile "zalo"</text>
  <rect x="776" y="52" width="310" height="46" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="931" y="81" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" text-decoration="line-through">smsSender (backed off)</text>
  <rect x="776" y="110" width="310" height="46" rx="8" fill="#1f6b40"/>
  <text x="931" y="139" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Menlo,monospace">zaloSender (our bean)</text>
</svg>`;

/* Inline SVG 6: H2 console CVE-2021-42392 attack chain. */
const h2AttackSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="sb36r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="555" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">JFrog · 6 Jan 2022 · Same JNDI technique as Log4Shell · Fixed in H2 2.0.206</text>

  <rect x="6" y="40" width="240" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="126" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">1. Auto-configured</text>
  <text x="126" y="102" text-anchor="middle" font-size="16" fill="#404040">H2 jar on classpath +</text>
  <text x="126" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">h2.console.enabled=true</text>

  <line x1="250" y1="101" x2="290" y2="101" stroke="#c0392b" stroke-width="3" marker-end="url(#sb36r)"/>

  <rect x="294" y="40" width="240" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="414" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Console exposed</text>
  <text x="414" y="102" text-anchor="middle" font-size="16" fill="#404040">Non-default config:</text>
  <text x="414" y="128" text-anchor="middle" font-size="16" fill="#404040">reachable from network</text>

  <line x1="538" y1="101" x2="578" y2="101" stroke="#c0392b" stroke-width="3" marker-end="url(#sb36r)"/>

  <rect x="582" y="40" width="240" height="122" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="702" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Crafted login form</text>
  <text x="702" y="102" text-anchor="middle" font-size="16" fill="#404040">Attacker sends driver</text>
  <text x="702" y="128" text-anchor="middle" font-size="16" fill="#404040">class + JNDI URL</text>

  <line x1="826" y1="101" x2="866" y2="101" stroke="#c0392b" stroke-width="3" marker-end="url(#sb36r)"/>

  <rect x="870" y="40" width="234" height="122" rx="12" fill="#c0392b"/>
  <text x="987" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">4. Unauth RCE!</text>
  <text x="987" y="104" text-anchor="middle" font-size="16" fill="#fde2e0">JNDI lookup runs</text>
  <text x="987" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">BEFORE password check</text>
</svg>`;

/* Clean thin-stroke 24x24 icons for icards. */
const icoLayers = (m) => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m);
const icoFilter = (m) => iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', m);
const icoBox = (m) => iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>', m);
const icoShield = (m) => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', m);
const icoDb = (m) => iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', m);
const icoSliders = (m) => iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', m);
const icoFile = (m) => iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', m);
const icoSearch = (m) => iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', m);
const icoCheck = (m) => iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', m);

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Auto-configuration<br>from the inside',
    sub: 'How 118 of 122 beans appear automatically —<br>conditions, --debug, custom starters, and security.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoLayers('#336791'), 'Inside @SpringBootApplication', `How ${c('@EnableAutoConfiguration')} loads ${c('AutoConfiguration.imports')} across Spring Boot 4’s modular jars.`],
      [icoFilter('#e08a1e'), 'Conditions & --debug', 'Read Spring Boot’s own Conditions Evaluation Report to see why every bean matched or backed off.'],
      [icoBox('#2f7d4f'), 'Write a custom starter', `Build ${c('labflow-sms-spring-boot-starter')} in 3 small files — on by default, configurable, and overridable.`],
      [icoShield('#c0392b'), 'Traps & real security', 'Fix workplace surprises (unexpected DB URL, ignored ObjectMapper) and prevent H2 console RCE (CVE-2021-42392).'],
    ], 2, { fs: 20 })}
${box('Remember lesson 3.1?', `You added ${c('spring-boot-starter-jdbc')} and a database URL, and a connection pool, ${c('JdbcTemplate')}, and transaction manager appeared — <b>118 of the 122 beans</b> were not yours. They are ordinary ${c('@Configuration')} classes shipped inside Spring Boot’s jars, each guarded by conditions.`, 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: a smart-home hub',
    body: `${smartHomeSvg()}
<p style="font-size:23px;margin:0">Auto-configuration is <b>not magic</b>: it is a set of ordinary ${c('@Configuration')} classes shipped inside libraries, each checking conditions before registering a bean.</p>
${two(
      box('Sensible default', 'Plug in a starter JAR and get working beans immediately — zero boilerplate wiring.', 'lam'),
      box('Clean back-off', 'Define your own bean of the same type and Spring Boot’s default quietly steps aside.', 'xanh'),
    )}`,
  },

  /* 4. Three annotations in one */
  {
    t: 'Three annotations in one',
    body: `${threeAnnotationsSvg()}
${box('Registration path', `Every JAR lists its auto-configuration classes in:<br>${c('META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports')}<br>Spring Boot evaluates their conditions <b>after</b> your own configuration has been read.`, 'lam')}`,
  },

  /* 5. Boot 4 modular jars + real classpath count */
  {
    t: 'Boot 4: 44 auto-configurations in 10 jars',
    body: `${term(`$ for j in target/dep/*.jar; do unzip -p $j META-INF/spring/…AutoConfiguration.imports | grep -vc "^#"; done
12 spring-boot-autoconfigure-4.1.2.jar
9 spring-boot-jdbc-4.1.2.jar
6 spring-boot-webmvc-4.1.2.jar
5 spring-boot-tomcat-4.1.2.jar
5 spring-boot-servlet-4.1.2.jar
3 spring-boot-transaction-4.1.2.jar
1 spring-boot-validation-4.1.2.jar
1 spring-boot-persistence-4.1.2.jar
1 spring-boot-jackson-4.1.2.jar
1 spring-boot-http-converter-4.1.2.jar
TOTAL 44 auto-configuration classes in 10 jars`, { sm: true, hl: [2, 3, 4, 12] })}
${boot4SplitSvg()}
${box('Spring Boot 4 modular split', `JDBC lives in ${c('spring-boot-jdbc')}, MVC in ${c('spring-boot-webmvc')};<br>the old central ${c('spring-boot-autoconfigure')} jar now holds only <b>12</b> general ones. Any starter you do not add brings <b>zero</b>.`, 'xanh')}`,
  },

  /* 6. Conditions decide */
  {
    t: 'Conditions decide what gets created',
    body: `${flow([
      { t: '1. Candidate', s: 'from .imports', mau: '#336791' },
      { t: '2. Classpath', s: 'OnClass?', mau: '#e08a1e' },
      { t: '3. Bean check', s: 'OnMissingBean?', mau: '#2f7d4f' },
      { t: '4. Property', s: 'OnProperty?', mau: '#b85a2b' },
      { t: '5. Register', s: '@Bean created', mau: '#336791' },
    ], { h: 120, fs: 21 })}
${bang(
      ['Condition annotation', 'Matches when…', 'Examples'],
      [
        [`${c('@ConditionalOnClass')}<br>${c('@ConditionalOnMissingClass')}`, 'A class is (or is not) on the classpath — this is why adding a dependency changes behaviour.', `${c('javax.sql.DataSource')}, AspectJ, ${c('org.crac.Resource')}`],
        [c('@ConditionalOnMissingBean'), 'The app has not defined a bean of this type — <b>the back-off rule</b> that lets you override any default.', `${c('SmsSender')}, ${c('DataSource')}, ${c('ObjectMapper')}`],
        [`${c('@ConditionalOnProperty')}<br>${c('@ConditionalOnBooleanProperty')}`, 'A configuration property has the required value.', `${c('spring.aop.proxy-target-class=false')}, ${c('labflow.sms.audit=true')}`],
        [`${c('@ConditionalOnWebApplication')}<br>${c('OnSingleCandidate')}, ${c('OnResource')}…`, 'App is web/non-web, exactly one candidate bean exists, or a file resource exists.', 'Servlet web stack, single DataSource'],
      ],
      { co: 18, crit: true },
    )}`,
  },

  /* 7. Reading --debug report */
  {
    t: 'Reading the conditions report (--debug)',
    body: `${term(`$ java … IocApp --debug
CONDITIONS EVALUATION REPORT
Positive matches:
   DataSourceAutoConfiguration matched:
      - @ConditionalOnClass found required classes 'javax.sql.DataSource',
        'org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType' (OnClassCondition)
      - @ConditionalOnMissingBean (types: io.r2dbc.spi.ConnectionFactory; SearchStrategy: all)
        did not find any beans (OnBeanCondition)
Negative matches:
   AopAutoConfiguration…JdkDynamicAutoProxyConfiguration:
      Did not match: - @ConditionalOnBooleanProperty (spring.aop.proxy-target-class=false) did not find…
   DataSourceCheckpointRestoreConfiguration:
      Did not match: - @ConditionalOnClass did not find required class 'org.crac.Resource'`, { sm: true, hl: [4, 10, 12] })}
<ul style="font-size:19px;gap:4px">
  <li>${c('DataSourceAutoConfiguration')} applied: ${c('javax.sql.DataSource')} is on the classpath and no R2DBC ${c('ConnectionFactory')} exists.</li>
  <li>JDK proxy skipped: ${c('spring.aop.proxy-target-class=false')} is not set (lesson 3.5). CRaC skipped: no ${c('org.crac.Resource')}.</li>
</ul>
${box('Also in the report', '<b>Exclusions</b> (excluded by hand) and <b>Unconditional classes</b>. When a bean you expected is missing — or an unexpected one is present — this report is the first place to look.', 'lam')}`,
  },

  /* 8. Writing a starter — overview SVG */
  {
    t: 'Writing a starter: 3 small files',
    body: `<p style="font-size:22px;margin:0">Goal: any LabFlow service adding ${c('labflow-sms-spring-boot-starter')} gets an ${c('SmsSender')} bean for free — configurable via ${c('labflow.sms.*')} and replaceable by its own bean.</p>
${starterArchSvg()}
${box('Why file 3 is mandatory', `Without ${c('AutoConfiguration.imports')}, Spring Boot never looks at your class — ${c('@ComponentScan')} does not reach into library packages.`, 'do2')}`,
  },

  /* 9. Starter files 1 & 3 */
  {
    t: 'Starter files 1 & 3: properties & imports',
    body: `<p style="font-size:21px;margin:0"><b>1. Typed properties</b> — ${c('SmsProperties.java')} (lesson 3.7 goes deeper):</p>
${java(`/** labflow.sms.sender-name, labflow.sms.audit — with defaults. */
@ConfigurationProperties("labflow.sms")
public record SmsProperties(String senderName, boolean audit) {
    public SmsProperties {
        if (senderName == null) senderName = "LabFlow";
    }
}`, { hl: [2, 5] })}
<p style="font-size:21px;margin:2px 0 0"><b>3. Registration file</b> — plain text inside ${c('src/main/resources/')}:</p>
${term(`$ cat src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
com.cuongthai.sms.SmsAutoConfiguration`, { sm: true, hl: [2] })}
${two(
      box('Defaults in the record', `If ${c('labflow.sms.sender-name')} is omitted, the compact constructor sets ${c('"LabFlow"')}; ${c('audit')} defaults to ${c('false')}.`, 'lam'),
      box('One class per line', 'Spring Boot scans this exact resource path in every JAR on the classpath at startup.', 'xanh'),
    )}`,
  },

  /* 10. Starter file 2 */
  {
    t: 'Starter file 2: SmsAutoConfiguration',
    body: `${java(`@AutoConfiguration
@EnableConfigurationProperties(SmsProperties.class)
public class SmsAutoConfiguration {
    @Bean @ConditionalOnMissingBean // back off if app defines its own SmsSender
    public SmsSender smsSender(SmsProperties props) {
        return (phone, text) -> "[" + props.senderName() + " -> " + phone
            + "] " + text + "  (default console sender)";
    }
    @Bean @ConditionalOnProperty(prefix = "labflow.sms", name = "audit", havingValue = "true")
    public SmsAudit smsAudit() { return new SmsAudit(); }
    public static class SmsAudit {
        public SmsAudit() { System.out.println("SmsAudit created (labflow.sms.audit=true)"); }
    }
}`, { sm: true, hl: [1, 4, 9] })}
${two(
      box('@ConditionalOnMissingBean', `Creates the default console ${c('SmsSender')} <b>only if</b> the application did not define its own bean of that type.`, 'xanh'),
      box('@ConditionalOnProperty', `Opt-in bean: ${c('SmsAudit')} is created <b>only when</b> ${c('labflow.sms.audit=true')} is set.`, 'lam'),
    )}`,
  },

  /* 11. Consumer app AutoApp */
  {
    t: 'The consumer app: AutoApp',
    body: `${java(`@SpringBootApplication
public class AutoApp {
    public static void main(String[] args) {
        var ctx = SpringApplication.run(AutoApp.class, args);
        System.out.println(ctx.getBean(SmsSender.class).send("0901234567", "Booking #42 approved"));
        System.out.println("SmsSender beans: " +
            String.join(", ", ctx.getBeanNamesForType(SmsSender.class)));
        ctx.close();
    }
    @Bean @Profile("zalo")   // our own bean: the starter's default backs off
    SmsSender zaloSender() {
        return (phone, text) -> "[Zalo OA -> " + phone + "] " + text + "  (our bean)";
    }
}`, { sm: true, hl: [5, 10, 11] })}
${cards([
      ['Run 1 · Default', `App just depends on the starter JAR and asks for ${c('SmsSender')} — zero config.`],
      ['Run 2 · Configured', `Pass ${c('--labflow.sms.sender-name')} and ${c('--labflow.sms.audit=true')} on startup.`],
      ['Run 3 · Profile "zalo"', `Activates ${c('zaloSender')}. Starter’s default ${c('smsSender')} must disappear.`],
    ], 3)}`,
  },

  /* 12. 3 real runs + container state SVG */
  {
    t: 'Running AutoApp: default → configured → backed off',
    body: `${term(`$ java … AutoApp
[LabFlow -> 0901234567] Booking #42 approved  (default console sender)
SmsSender beans: smsSender

$ java … AutoApp --labflow.sms.sender-name=FPTU-Lab --labflow.sms.audit=true
SmsAudit created (labflow.sms.audit=true)
[FPTU-Lab -> 0901234567] Booking #42 approved  (default console sender)
SmsSender beans: smsSender

$ java … AutoApp --spring.profiles.active=zalo
[Zalo OA -> 0901234567] Booking #42 approved  (our bean)
SmsSender beans: zaloSender`, { sm: true, hl: [3, 6, 7, 12] })}
${containerStatesSvg()}`,
  },

  /* 13. Proof in --debug report */
  {
    t: 'Proof in the --debug report',
    body: `${term(`$ java … AutoApp --debug
   SmsAutoConfiguration#smsSender matched:
      - @ConditionalOnMissingBean (types: com.cuongthai.sms.SmsSender; SearchStrategy: all)
        did not find any beans (OnBeanCondition)
   SmsAutoConfiguration#smsAudit:
      Did not match:
         - @ConditionalOnProperty (labflow.sms.audit=true) did not find property 'audit'

$ java … AutoApp --debug --spring.profiles.active=zalo
   SmsAutoConfiguration#smsSender:
      Did not match:
         - @ConditionalOnMissingBean (types: com.cuongthai.sms.SmsSender; SearchStrategy: all)
           found beans of type 'com.cuongthai.sms.SmsSender' zaloSender (OnBeanCondition)`, { sm: true, hl: [2, 7, 11, 13] })}
${box('The Spring Boot contract', `<b>“Sensible default, override by defining your own bean.”</b> Only ${c('zaloSender')} exists in Run 3 — the starter’s default backed off cleanly. Official auto-configurations for ${c('DataSource')}, ${c('ObjectMapper')}, and ${c('SecurityFilterChain')} work in the exact same way.`, 'xanh')}`,
  },

  /* 14. Turning things off & starter naming */
  {
    t: 'Overriding, excluding & naming starters',
    body: `${vsd(
      `<p style="font-size:20px;margin:0">Using ${c('exclude = …')} just to swap an implementation.</p>
<p style="font-size:19px;margin:8px 0 0">Excluding disables the <b>entire</b> auto-configuration class. Reserve it for turning a whole subsystem off — e.g. ${c('@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)')} (lesson 3.7’s DB-free demo) or ${c('spring.autoconfigure.exclude=…')}.</p>`,
      `<p style="font-size:20px;margin:0">Defining your own ${c('@Bean')} of that type.</p>
<p style="font-size:19px;margin:8px 0 0">${c('@ConditionalOnMissingBean')} backs off <b>only</b> the default bean you replaced, keeping all other defaults and helpers in that auto-configuration working.</p>`,
      '✗ Exclude to swap one bean',
      '✓ Define your own @Bean',
    )}
${bang(
      ['Who wrote the starter?', 'Required naming pattern', 'Examples'],
      [
        ['Official Spring Boot', c('spring-boot-starter-*'), `${c('spring-boot-starter-jdbc')}, ${c('spring-boot-starter-webmvc')}`],
        ['Third-party / your team', c('*-spring-boot-starter'), c('labflow-sms-spring-boot-starter')],
      ],
      { co: 20, crit: true, cap: 'Starter naming convention' },
    )}`,
  },

  /* 15. Classic traps at work */
  {
    t: 'Classic auto-configuration traps at work',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Three bugs show up repeatedly on real teams — all stem from classpath-driven auto-configuration:</p>
${icards([
      [icoDb('#c0392b'), '“App suddenly wants a DB URL!”', `A library pulled in JDBC transitively → ${c('DataSourceAutoConfiguration')} woke up.<br><b>Fix:</b> check dependencies or exclude it.`],
      [icoSliders('#e08a1e'), '“ObjectMapper settings ignored!”', `You created a second ${c('ObjectMapper')} instead of customising the auto-configured one.<br><b>Fix:</b> customise the existing bean.`],
      [icoFile('#336791'), '“My starter isn’t loaded at all!”', `You wrote ${c('@AutoConfiguration')} but forgot ${c('AutoConfiguration.imports')}.<br><b>Fix:</b> register it under ${c('META-INF/spring/')}.`],
    ], 3, { fs: 19 })}
${two(
      box('First step: read the report', `Run locally with ${c('--debug')} or inspect ${c('/actuator/conditions')} (internal only) to see every positive and negative match.`, 'xanh'),
      box('Why it beats guessing', 'The conditions evaluation report names the exact auto-configuration class, condition, and winning bean in seconds.', 'lam'),
    )}`,
  },

  /* 16. Real incident: H2 console CVE-2021-42392 */
  {
    t: 'Real incident: H2 console (CVE-2021-42392)',
    body: `${h2AttackSvg()}
${two(
      box('The hidden risk of auto-configuration', `Features appear just because a JAR and one tutorial line (${c('spring.h2.console.enabled=true')}) are present. JFrog credited a researcher who showed Spring Boot apps were exploitable when the console was exposed to other hosts.`, 'do2'),
      box('How to prevent it', `<ul style="margin:4px 0 0;font-size:19px;gap:5px">
  <li>Gate dev tools (H2 console, DevTools, Actuator ${c('heapdump')} — Cariad case, lesson 2.6) strictly in a <b>dev profile</b> (lesson 3.7)</li>
  <li>Before every release, check ${c('--debug')} or ${c('/actuator/conditions')} internally</li>
  <li>Keep ${c('spring.h2.console.settings.web-allow-others=false')} &amp; update dependencies</li>
</ul>`, 'xanh'),
    )}`,
  },

  /* 17. Compared with Node.js */
  {
    t: 'Compared with Node.js (Express & NestJS)',
    body: `${bang(
      ['Criterion', 'Express', 'NestJS', 'Spring Boot'],
      [
        ['Wiring model', 'Manual — no auto-configuration', 'Explicit module imports', '<b>Convention over configuration</b> driven by classpath'],
        ['Adding a DB driver', `Installing ${c('pg')} does nothing until you write pool code`, `Closest analogue, but you still import ${c('TypeOrmModule.forRoot(…)')}`, `Adding ${c('spring-boot-starter-jdbc')} + URL wires pool &amp; ${c('JdbcTemplate')}`],
        ['How to inspect', 'Read your own setup files', `Read ${c('@Module(imports: […])')}`, `Run ${c('--debug')} or ${c('/actuator/conditions')}`],
        ['Trade-off', 'Explicit, more boilerplate', 'Explicit boundaries', 'Fast defaults — must know how to ask what it wired'],
      ],
      { co: 19, crit: true },
    )}
${box('Interview contrast', `Spring Boot is <b>“convention over configuration”</b> driven by the classpath; Node favours explicit wiring. Both are solid choices — in Spring you must know how to ask the framework what it did (${c('--debug')}).`, 'lam')}`,
  },

  /* 18. Practice brief */
  {
    t: 'Practice (20 min): add a master switch',
    body: `${steps([
      `Add a master switch to ${c('SmsAutoConfiguration')}: when ${c('labflow.sms.enabled=false')}, the starter must create <b>nothing at all</b>; when the property is absent, it must behave as before.`,
      `Run ${c('AutoApp')} with the switch off — both <b>without</b> and <b>with</b> the ${c('zalo')} profile — and explain both outputs.`,
    ])}
${bang(
      ['Test case', 'Expected behaviour (“Done when”)'],
      [
        ['Property absent', `Output unchanged — default console ${c('SmsSender')} is created`],
        [c('--labflow.sms.enabled=false'), `No ${c('SmsSender')} bean exists (startup / ${c('getBean')} fails)`],
        [`${c('--labflow.sms.enabled=false')}<br>${c('--spring.profiles.active=zalo')}`, `App’s own ${c('zaloSender')} bean is used normally`],
      ],
      { co: 19, crit: true, cap: 'Acceptance criteria' },
    )}
${box('Hint', `Put ${c('@ConditionalOnProperty')} at the <b>class level</b> on ${c('SmsAutoConfiguration')} and use ${c('matchIfMissing = true')}.`, 'lam')}`,
  },

  /* 19. Practice solution */
  {
    t: 'Practice solution: matchIfMissing = true',
    body: `${runJava(`@AutoConfiguration
@ConditionalOnProperty(prefix = "labflow.sms", name = "enabled",
    havingValue = "true", matchIfMissing = true)
@EnableConfigurationProperties(SmsProperties.class)
public class SmsAutoConfiguration { /* … unchanged … */ }`, `$ java … AutoApp --labflow.sms.enabled=false
Exception in thread "main" org.springframework.beans.factory.NoSuchBeanDefinitionException:
  No qualifying bean of type 'com.cuongthai.sms.SmsSender' available
	at com.cuongthai.app.AutoApp.main(AutoApp.java:13)

$ java … AutoApp --labflow.sms.enabled=false --spring.profiles.active=zalo
[Zalo OA -> 0901234567] Booking #42 approved  (our bean)
SmsSender beans: zaloSender`, { hl: [2, 3], hlOut: [2, 7, 8] })}
${box('Why failing fast is the right design', `${c('matchIfMissing = true')} keeps the starter <b>on by default</b>. With ${c('enabled=false')}, the whole class is skipped, so ${c('getBean(SmsSender.class)')} fails immediately — in a real service that is a startup error at the injection point: disabling SMS must be a conscious decision paired with a replacement bean.`, 'xanh')}`,
  },

  /* 20. Interview questions & check yourself */
  {
    t: 'Interview questions & check yourself',
    body: `<ol style="font-size:21px;gap:6px">
  <li><b>“How does Spring Boot auto-configuration work?”</b></li>
  <li><b>“How do you override an auto-configured bean?”</b></li>
  <li><b>“How do you find out why a bean was or was not created?”</b></li>
  <li><b>“How would you write — and name — your own starter?”</b></li>
</ol>
${box('Answers', `<ol style="margin:4px 0 0;font-size:19px;gap:5px">
  <li>${c('@EnableAutoConfiguration')} loads classes listed in ${c('AutoConfiguration.imports')}; each is a ${c('@Configuration')} guarded by ${c('@Conditional…')} annotations evaluated <b>after</b> user configuration.</li>
  <li>Define your own bean of that type (${c('@ConditionalOnMissingBean')} makes the default back off), or exclude the auto-configuration.</li>
  <li>Run with ${c('--debug')} (conditions evaluation report) or inspect the Actuator ${c('conditions')} endpoint.</li>
  <li>Create an ${c('@AutoConfiguration')} class with conditions, a ${c('@ConfigurationProperties')} class, and the ${c('.imports')} file; name it ${c('xxx-spring-boot-starter')}.</li>
</ol>`, 'xanh')}`,
  },

  /* 21. Key terms & Summary */
  {
    t: 'Key terms & summary',
    giua: true,
    body: `${icards([
      [icoLayers('#336791'), 'Auto-configuration', `A conditional ${c('@Configuration')} shipped in a library jar and listed in ${c('AutoConfiguration.imports')}; Boot 4 splits them per technology.`],
      [icoCheck('#2f7d4f'), '@ConditionalOnMissingBean', 'Create the default bean only if the application did not define one — the back-off rule.'],
      [icoSearch('#e08a1e'), 'Conditions evaluation report', `The ${c('--debug')} output listing positive matches, negative matches, and exact reasons.`],
      [icoBox('#b85a2b'), 'Starter', 'A dependency bringing libraries plus their auto-configuration — just 3 small files when you write your own.'],
    ], 2, { fs: 19 })}
${two(
      box('Security takeaway', 'Auto-configured dev tools are an attack surface (H2 console <b>CVE-2021-42392</b>): gate them by profile and audit with <b>--debug</b>.', 'do2'),
      box('Next & go deeper', `Next: <b>Lesson 3.7</b> — Externalised config, ${c('@ConfigurationProperties')} &amp; profiles.<br>Docs: Spring Boot <i>Creating Your Own Auto-configuration</i> · JFrog CVE-2021-42392 write-up.`, 'lam'),
    )}`,
  },
]);
