/**
 * nst-05-1 — NestJS · Chapter 5 · Lesson 5.1 "Configuration lives outside the code"
 * Nguồn: ngu-canh/bai-web.html (Experiments 1–5, real Node 22 / Nest 12 / Zod outputs, exercise & interview Q&A).
 */
import {
  lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c,
} from './_nst-chung.mjs';

export const deck = {
  key: 'nst-05-1',
  code: 'NEST 5.1',
  title: 'Configuration lives outside the code',
  sub: '@nestjs/config · env precedence · Zod Standard Schema · registerAs',
};

/* SVG 1: Everyday analogy — one recipe book, per-branch kitchen sheets, pre-open check. */
const recipeAnalogySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="cfgAr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="16" width="282" height="240" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="151" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">One Recipe Book</text>
  <text x="151" y="78" text-anchor="middle" font-size="16" fill="#555">same build everywhere</text>
  <rect x="28" y="98" width="246" height="38" rx="8" fill="#fff" stroke="#9ec0de" stroke-width="1.5"/>
  <text x="151" y="123" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">dist/main.js</text>
  <rect x="28" y="146" width="246" height="38" rx="8" fill="#fff" stroke="#9ec0de" stroke-width="1.5"/>
  <text x="151" y="171" text-anchor="middle" font-size="16" fill="#245077" font-family="Menlo,monospace">controllers &amp; services</text>
  <rect x="28" y="194" width="246" height="42" rx="8" fill="#e0ecf7" stroke="#336791" stroke-width="1.5"/>
  <text x="151" y="221" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">never edited per branch</text>

  <line x1="294" y1="136" x2="358" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>
  <line x1="294" y1="136" x2="358" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>
  <line x1="294" y1="136" x2="358" y2="220" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>

  <rect x="364" y="16" width="346" height="70" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="382" y="45" font-size="18" font-weight="800" fill="#b85a2b">Branch 1: Dev Laptop</text>
  <text x="382" y="71" font-size="16" fill="#444" font-family="Menlo,monospace">PORT=3100 · .env.local</text>

  <rect x="364" y="101" width="346" height="70" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="382" y="130" font-size="18" font-weight="800" fill="#245077">Branch 2: CI Pipeline</text>
  <text x="382" y="156" font-size="16" fill="#444" font-family="Menlo,monospace">NODE_ENV=test · env vars</text>

  <rect x="364" y="186" width="346" height="70" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="382" y="215" font-size="18" font-weight="800" fill="#1f6b40">Branch 3: Production</text>
  <text x="382" y="241" font-size="16" fill="#444" font-family="Menlo,monospace">Docker / K8s real env</text>

  <line x1="712" y1="52" x2="772" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>
  <line x1="712" y1="136" x2="772" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>
  <line x1="712" y1="220" x2="772" y2="136" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr1)"/>

  <rect x="778" y="16" width="322" height="240" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="939" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Check Before Opening</text>
  <text x="939" y="78" text-anchor="middle" font-size="16" fill="#555">validate sheet at startup</text>
  <rect x="796" y="98" width="286" height="62" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="939" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">All keys valid → serve</text>
  <text x="939" y="148" text-anchor="middle" font-size="16" fill="#555">typed config injected via DI</text>
  <rect x="796" y="174" width="286" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="939" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Missing / bad → exit 1</text>
  <text x="939" y="224" text-anchor="middle" font-size="16" fill="#555">never fail on 1st customer</text>
</svg>`;

/* SVG 2: Precedence order — process env > .env.local > .env */
const precedenceSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <rect x="10" y="24" width="328" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="54" y="8" width="240" height="30" rx="15" fill="#2f7d4f"/>
  <text x="174" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1ST PRIORITY · WINS</text>
  <text x="174" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Process Env</text>
  <text x="174" y="102" text-anchor="middle" font-size="16" fill="#555">Docker · K8s · CI · shell</text>
  <rect x="34" y="118" width="280" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="174" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">PORT=8080</text>
  <text x="174" y="196" text-anchor="middle" font-size="16" fill="#555">never overwritten by files</text>

  <text x="364" y="134" text-anchor="middle" font-size="38" font-weight="800" fill="#b85a2b">&gt;</text>

  <rect x="391" y="24" width="328" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="435" y="8" width="240" height="30" rx="15" fill="#e08a1e"/>
  <text x="555" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2ND · FIRST FILE</text>
  <text x="555" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">.env.local</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#555">1st entry in envFilePath</text>
  <rect x="415" y="118" width="280" height="44" rx="8" fill="#fff" stroke="#e8c391" stroke-width="2"/>
  <text x="555" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">PORT=3100</text>
  <text x="555" y="196" text-anchor="middle" font-size="16" fill="#555">local developer overrides</text>

  <text x="745" y="134" text-anchor="middle" font-size="38" font-weight="800" fill="#b85a2b">&gt;</text>

  <rect x="772" y="24" width="328" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="816" y="8" width="240" height="30" rx="15" fill="#336791"/>
  <text x="936" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3RD · BASE FILE</text>
  <text x="936" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">.env</text>
  <text x="936" y="102" text-anchor="middle" font-size="16" fill="#555">2nd entry in envFilePath</text>
  <rect x="796" y="118" width="280" height="44" rx="8" fill="#fff" stroke="#9ec0de" stroke-width="2"/>
  <text x="936" y="146" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">PORT=3000</text>
  <text x="936" y="196" text-anchor="middle" font-size="16" fill="#555">dev defaults (not for prod)</text>
</svg>`;

/* SVG 3: Host env leak vs skipProcessEnv: true */
const skipProcessEnvSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="cfgArRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cfgArGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="10" y="6" width="535" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Default: ConfigService exposes host env</text>

  <rect x="24" y="54" width="246" height="192" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="147" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#555">process.env (host + .env)</text>
  <rect x="34" y="94" width="226" height="36" rx="6" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="147" y="118" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">PORT=3000</text>
  <rect x="34" y="138" width="226" height="36" rx="6" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="147" y="162" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">HOME=/tmp</text>
  <rect x="34" y="182" width="226" height="36" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="147" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">AWS_SECRET_ACCESS_KEY</text>

  <line x1="274" y1="150" x2="314" y2="150" stroke="#c0392b" stroke-width="3.5" marker-end="url(#cfgArRed)"/>

  <rect x="320" y="54" width="211" height="192" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="425" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">ConfigService</text>
  <text x="425" y="120" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">get("PORT")</text>
  <text x="425" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">→ "3000"</text>
  <text x="425" y="178" text-anchor="middle" font-size="16" fill="#c0392b" font-family="Menlo,monospace">get("HOME")</text>
  <text x="425" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">→ /tmp ✗</text>
  <text x="425" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">host secrets leak!</text>

  <rect x="565" y="6" width="535" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ skipProcessEnv: true + Schema</text>

  <rect x="579" y="54" width="246" height="192" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="702" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#555">process.env (host + .env)</text>
  <rect x="589" y="94" width="226" height="36" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="702" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">PORT=3000</text>
  <rect x="589" y="138" width="226" height="36" rx="6" fill="#f5f5f5" stroke="#ccc" stroke-width="1.5"/>
  <text x="702" y="162" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">HOME=/tmp</text>
  <rect x="589" y="182" width="226" height="36" rx="6" fill="#f5f5f5" stroke="#ccc" stroke-width="1.5"/>
  <text x="702" y="206" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">AWS_SECRET_ACCESS_KEY</text>

  <rect x="836" y="72" width="8" height="160" rx="4" fill="#2f7d4f"/>
  <line x1="846" y1="112" x2="870" y2="112" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#cfgArGrn)"/>

  <rect x="875" y="54" width="211" height="192" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="980" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">ConfigService</text>
  <text x="980" y="120" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">get("PORT")</text>
  <text x="980" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">→ 3000 (number)</text>
  <text x="980" y="178" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">get("HOME")</text>
  <text x="980" y="200" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">→ undefined ✓</text>
  <text x="980" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">schema keys only</text>
</svg>`;

/* SVG 4: ESM import order vs ConfigModule.forRoot() vs DI provider creation */
const esmTimelineSvg = () => `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">
  <defs><marker id="cfgAr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <circle cx="136" cy="24" r="18" fill="#c0392b"/><text x="136" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1</text>
  <rect x="10" y="50" width="252" height="206" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="136" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">ESM loads imports</text>
  <text x="136" y="114" text-anchor="middle" font-size="16" fill="#444">mail.module.ts runs</text>
  <text x="136" y="138" text-anchor="middle" font-size="16" fill="#444">top-level code FIRST</text>
  <text x="136" y="172" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">process.env.SMTP_HOST</text>
  <rect x="26" y="194" width="220" height="44" rx="8" fill="#c0392b"/>
  <text x="136" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">undefined ✗</text>

  <line x1="264" y1="153" x2="286" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr2)"/>

  <circle cx="416" cy="24" r="18" fill="#e08a1e"/><text x="416" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">2</text>
  <rect x="290" y="50" width="252" height="206" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="416" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">@Module() runs</text>
  <text x="416" y="114" text-anchor="middle" font-size="16" fill="#444">AppModule decorator</text>
  <text x="416" y="138" text-anchor="middle" font-size="16" fill="#444">loads .env into process</text>
  <text x="416" y="172" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">ConfigModule.forRoot()</text>
  <rect x="306" y="194" width="220" height="44" rx="8" fill="#e08a1e"/>
  <text x="416" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">.env now loaded</text>

  <line x1="544" y1="153" x2="566" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr2)"/>

  <circle cx="696" cy="24" r="18" fill="#336791"/><text x="696" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">3</text>
  <rect x="570" y="50" width="252" height="206" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="696" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">DI builds provider</text>
  <text x="696" y="114" text-anchor="middle" font-size="16" fill="#444">MailService constructor</text>
  <text x="696" y="138" text-anchor="middle" font-size="16" fill="#444">injects ConfigService</text>
  <text x="696" y="172" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">c.getOrThrow('SMTP…')</text>
  <rect x="586" y="194" width="220" height="44" rx="8" fill="#336791"/>
  <text x="696" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">smtp.fpt.test ✓</text>

  <line x1="824" y1="153" x2="846" y2="153" stroke="#b85a2b" stroke-width="3" marker-end="url(#cfgAr2)"/>

  <circle cx="976" cy="24" r="18" fill="#2f7d4f"/><text x="976" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4</text>
  <rect x="850" y="50" width="252" height="206" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="976" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Method call time</text>
  <text x="976" y="114" text-anchor="middle" font-size="16" fill="#444">hostLucGoi() executes</text>
  <text x="976" y="138" text-anchor="middle" font-size="16" fill="#444">after app bootstrap</text>
  <text x="976" y="172" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">process.env.SMTP_HOST</text>
  <rect x="866" y="194" width="220" height="44" rx="8" fill="#2f7d4f"/>
  <text x="976" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">smtp.fpt.test ✓</text>
</svg>`;

/* SVG 5: Double forRoot() mutation leak vs single global forRoot() + forFeature() */
const oneForRootSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="cfgAr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="cfgAr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="10" y="6" width="535" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Two forRoot() calls in one process</text>

  <rect x="34" y="54" width="487" height="48" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="277" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1. Module A loads .env.local (PORT=3100)</text>

  <line x1="277" y1="104" x2="277" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#cfgAr3)"/>
  <text x="292" y="122" font-size="16" font-weight="700" fill="#a52a1d">copies into process.env</text>

  <rect x="34" y="132" width="487" height="48" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="277" y="162" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">2. Module B loads .env (PORT=3000) → ignored</text>

  <rect x="34" y="196" width="487" height="48" rx="10" fill="#c0392b"/>
  <text x="277" y="226" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Module B sees PORT = 3100 (leaked from A!)</text>

  <rect x="565" y="6" width="535" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ One global forRoot() + forFeature()</text>

  <rect x="589" y="54" width="487" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">AppModule (root — called ONCE)</text>
  <text x="832" y="110" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">ConfigModule.forRoot({ isGlobal: true })</text>

  <line x1="706" y1="128" x2="706" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cfgAr4)"/>
  <line x1="959" y1="128" x2="959" y2="156" stroke="#2f7d4f" stroke-width="3" marker-end="url(#cfgAr4)"/>

  <rect x="589" y="162" width="234" height="82" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="706" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">DbModule</text>
  <text x="706" y="224" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">forFeature(dbConfig)</text>

  <rect x="842" y="162" width="234" height="82" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="959" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">MailModule</text>
  <text x="959" y="224" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">inject ConfigService</text>
</svg>`;

const icoBook = iconSvg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', '#336791');
const icoCheck = iconSvg('<circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/>', '#e08a1e');
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/>', '#b85a2b');
const icoType = iconSvg('<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>', '#c0392b');
const icoWarn = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#e08a1e');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#2f7d4f');
const icoEye = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 5 — Configuration', bai: '5.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Configuration lives<br>outside the code',
    sub: '@nestjs/config · env precedence · Zod Standard Schema · registerAs',
  },

  /* 2. Learning Goals */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icoBook, 'Twelve-Factor Config', `One build runs on laptop, CI, and production — port, DB URL, keys, and log level stay in <b>environment variables</b>.`],
      [icoLayers, 'Precedence & Leak Guard', `Know why <b>process env beats files</b>, first file beats later files, and ${c('skipProcessEnv')} hides host secrets.`],
      [icoCheck, 'Fail-Fast Startup Schema', `Validate &amp; coerce env vars at boot with <b>Zod (Standard Schema)</b> in Nest 12 + typed ${c('ConfigService<Env, true>')}.`],
      [icoPlug, 'Safe DI & Namespaces', `Kill top-level ${c('process.env')} timing bugs with DI / ${c('…Async')} registration and group slices via ${c('registerAs')}.`],
    ], 2, { fs: 19 })}
${box('Four production-only mistakes this lesson proves with real runs', `1) Treating env strings as numbers or booleans · 2) Reading ${c('process.env')} at module load time · 3) Exposing host variables (${c('HOME')}, ${c('AWS_*')}) · 4) Double ${c('forRoot()')} or ${c('z.coerce.boolean()')}.`, 'lam')}`,
  },

  /* 3. Everyday Analogy */
  {
    t: 'Analogy: the recipe book &amp; the branch sheet',
    body: `${recipeAnalogySvg()}
<p style="font-size:22px;margin:0">A restaurant chain uses <b>one recipe book</b> in every branch. Each kitchen manager writes a short branch sheet — supplier, oven temperature, portion count — and checks it <b>before opening</b>, never when the first customer orders.</p>
${two(
  box('Code = recipe book', 'Compile once, ship the exact same artifact everywhere — never edit source code per environment.', 'lam'),
  box('Env vars = kitchen sheet', `Environment variables supply what changes per deployment; ${c('@nestjs/config')} loads, validates, and injects them via DI.`, 'xanh'),
)}`,
  },

  /* 4. Experiment 1: Code + Real Output */
  {
    t: 'Experiment 1: what ConfigService really returns',
    body: `${two(
      ts(`// 1–3: no schema yet
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.local', '.env'],
    }),
    MailModule,
  ],
})
class M1 {}`, { sm: true, hl: [4, 5] }),
      term(`$ cat .env
APP_NAME=lab-booking
PORT=3000
SMTP_HOST=smtp.fpt.test
DATABASE_URL=postgres://app:s3cret-pw@db:5432/lab
JWT_SECRET=doi-toi-ngay-khi-len-production-0123456789
DB_POOL_MAX=20
$ cat .env.local
PORT=3100`, { sm: true, hl: [3, 9], title: 'terminal · .env and .env.local' }),
      'r46',
    )}
${term(`## 1. ConfigModule.forRoot({ envFilePath: [".env.local", ".env"] })
get("PORT")        = "3100" string
get("APP_NAME")    = lab-booking
get("KHONG_CO")    = undefined
get("KHONG_CO", 5) = 5
getOrThrow        ⇒ TypeError: Configuration key "KHONG_CO" does not exist
get("HOME")        = /tmp  ← biến của cả tiến trình cũng đọc được`, { sm: true, hl: [2, 6, 7], title: 'terminal · Experiment 1 real output (separate Node process)' })}
<p class="nho" style="margin:0">Each experiment runs in a separate Node process (one ${c('forRoot')} per process — see Slide 15).</p>`,
  },

  /* 5. Four Lessons from Experiment 1 */
  {
    t: 'Four surprises hidden in Experiment 1',
    body: `${icards([
      [icoType, '1. Every value is a string', `${c("get('PORT')")} returned ${c('"3100"')} (string). ${c('port + 1')} gives ${c('"31001"')}, and ${c('if (process.env.DEBUG)')} is <b>true</b> even for ${c('DEBUG=false')}.`],
      [icoWarn, '2. Missing keys &amp; getOrThrow', `Missing keys return ${c('undefined')}; ${c('get(k, fallback)')} adds a default; ${c('getOrThrow')} throws ${c('TypeError')}. Prefer a schema so boot fails immediately.`],
      [icoLayers, '3. Precedence rules', `${c('.env.local')} (3100) beat ${c('.env')} (3000). A variable already set in the process beats <b>every</b> file unless ${c('override: true')}.`],
      [icoEye, '4. HOME leaked through', `${c("get('HOME')")} returned ${c('/tmp')}: without ${c('skipProcessEnv: true')}, ${c('ConfigService')} reads every variable of the host process.`],
    ], 2, { fs: 19 })}
${box('Key takeaway', 'Raw environment variables are untyped strings mixed with host machine state. Treat them as an untrusted boundary — validate and coerce once at startup.', 'lam')}`,
  },

  /* 6. Precedence Order + Experiment 1b */
  {
    t: 'Precedence: process beats file, first file wins',
    body: `${precedenceSvg()}
${term(`## 1b. Biến đặt sẵn ở tiến trình thắng tệp .env
$ PORT=8080 node dist/b51/cfg1.js
get("PORT")        = "8080" string`, { sm: true, hl: [2, 3], title: 'terminal · Experiment 1b real output' })}
${box('Why this order is exactly what you want', `Docker, Kubernetes, and CI inject real process variables; ${c('.env')} files are only a local dev convenience and never overwrite ops variables (unless you opt into ${c('override: true')}).`, 'xanh')}`,
  },

  /* 7. Security Leak: HOME & skipProcessEnv */
  {
    t: 'Why HOME leaked &amp; how skipProcessEnv stops it',
    body: `${skipProcessEnvSvg()}
${two(
  box('How secrets leak in production', `Without a schema wall, a diagnostic or config-dump endpoint reading ${c('ConfigService')} can print host variables like ${c('AWS_SECRET_ACCESS_KEY')} that your app never meant to touch.`, 'do2'),
  box('The one-line defense', `Pass ${c('skipProcessEnv: true')} with ${c('validationSchema')}: ${c('ConfigService')} serves <b>only</b> declared keys, so ${c("get('HOME')")} becomes ${c('undefined')}.`, 'xanh'),
)}`,
  },

  /* 8. Experiment 2: Reading process.env Too Early */
  {
    t: 'Experiment 2: reading process.env too early',
    body: `${ts(`// mail.module.ts — reads process.env AT FILE LOAD (common bug)
import { Injectable, Module } from '@nestjs/common';
const SMTP_HOST = process.env.SMTP_HOST;          // runs on import — before forRoot()
@Injectable()
export class MailService {
  hostLucNap = SMTP_HOST;                         // captured as undefined!
  hostLucGoi() { return process.env.SMTP_HOST; }  // read at call time — .env loaded
}
@Module({ providers: [MailService], exports: [MailService] })
export class MailModule {}`, { sm: true, hl: [3, 6, 7] })}
${term(`## 2. Đọc process.env lúc nạp tệp
SMTP_HOST đọc lúc nạp tệp : undefined
SMTP_HOST đọc lúc gọi     : smtp.fpt.test`, { sm: true, hl: [2, 3], title: 'terminal · Experiment 2 real output (before fix)' })}
${box('Why this bug hides until production (or breaks every laptop)', `In production Docker sets env vars before Node starts, so top-level reads seem to work there — then fail on every developer laptop loading ${c('.env')} (or the other way round).`, 'do2')}`,
  },

  /* 9. ESM Import Order vs DI Creation Timeline */
  {
    t: 'Why it happened: ESM import order vs DI',
    body: `${esmTimelineSvg()}
${box('The hidden twin trap in third-party modules', `${c('JwtModule.register({ secret: process.env.JWT_SECRET })')} in a feature module hits the exact same ESM timing bug: ${c('secret')} is ${c('undefined')}, and the failure only appears when the first token is signed — or never in production.`, 'do2')}
<p style="font-size:21px;margin:0"><b>Rule:</b> ES modules evaluate every ${c('import')} before running ${c('@Module({ imports: [ConfigModule.forRoot()] })')}. Never read ${c('process.env')} at top-level file scope.</p>`,
  },

  /* 10. Fixing Experiment 2: DI & Async Registration */
  {
    t: 'The fix: inject ConfigService &amp; use …Async',
    body: `${vsd(
      ts(`// Top-level read runs BEFORE forRoot()
const SMTP_HOST = process.env.SMTP_HOST;

@Injectable()
export class MailService {
  hostLucNap = SMTP_HOST; // undefined!
}`, { sm: true, hl: [2, 6] }),
      ts(`@Injectable()
class MailService {
  readonly host: string;
  constructor(c: ConfigService) {
    this.host = c.getOrThrow<string>('SMTP_HOST');
  } // runs when container creates provider
}`, { sm: true, hl: [4, 5] }),
      '✗ Wrong — read at module load',
      '✓ Right — inject ConfigService via DI',
    )}
${term(`-- sửa: tiêm ConfigService
SMTP_HOST qua ConfigService: smtp.fpt.test`, { sm: true, hl: [2], title: 'terminal · Experiment 2 output after DI fix' })}
${box('Third-party modules: forRootAsync / registerAsync', `Use ${c('forRootAsync')} or ${c('registerAsync')} with ${c('inject: [ConfigService]')} (Lesson 2.5) so options are built after ${c('.env')} is loaded — Lesson 5.3 does this for the logger.`, 'xanh')}`,
  },

  /* 11. Experiment 3: Node 22 --env-file vs @nestjs/config */
  {
    t: 'Experiment 3: Node 22 --env-file vs @nestjs/config',
    body: `${term(`## 3. Node 22 tự đọc .env (không cần thư viện)
$ node --env-file=.env -p process.env.APP_NAME
lab-booking`, { sm: true, hl: [2, 3], title: 'terminal · Experiment 3 real output (Node 20.6+ / Node 22)' })}
${bang(['Capability', 'node --env-file', '@nestjs/config'], [
  ['External package needed', 'None (built into Node 20.6+)', `Installs ${c('@nestjs/config')}`],
  ['Multiple files &amp; precedence', 'One file per flag', `${c("envFilePath: ['.env.local', '.env']")}`],
  ['Variable expansion', 'Plain key=value only', `Supports ${c('${VAR}')} expansion`],
  ['Startup schema &amp; coercion', 'All values stay strings', `Standard Schema (${c('validationSchema')})`],
  ['Typed slices &amp; DI', `Global ${c('process.env')} only`, `${c('registerAs')} + ${c('ConfigService')} via DI`],
], { crit: true, co: 19 })}
${box('When to use which', `For standalone scripts or small CLI tools, ${c('node --env-file=.env')} is enough. For a NestJS service, ${c('@nestjs/config')} adds precedence, validation, namespaces, and DI.`, 'lam')}`,
  },

  /* 12. Experiment 4: Zod Standard Schema + Typed ConfigService */
  {
    t: 'Experiment 4: fail fast with Zod Standard Schema',
    body: `${ts(`const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z.string().min(32),
});
type Env = z.infer<typeof Env>;
@Module({ imports: [ConfigModule.forRoot({
  envFilePath: process.env.ENVF ?? '.env', validationSchema: Env, skipProcessEnv: true,
})] }) class M4 {}`, { sm: true, hl: [2, 3, 4, 5, 9] })}
${two(
  cot(
    ts(`const c: ConfigService<Env, true> = app.get(ConfigService);
const port = c.get('PORT', { infer: true }); // number!
// c.get('PROT', { infer: true }) ⇒ compile error`, { sm: true, hl: [1, 2] }),
    term(`## 4. Schema Zod — .env đủ
PORT = 3000 number | NODE_ENV = development
get("HOME") = undefined  ← skipProcessEnv`, { sm: true, hl: [2, 3], title: 'terminal · Experiment 4 (.env valid)' }),
  ),
  box('Nest 12 detail', `${c('validationSchema')} accepts any <b>Standard Schema</b> (Zod, Valibot, ArkType — not Joi). ${c('forRoot()')} is now ${c('async')} (${c('imports')} accepts the promise). Prefer class-validator? Pass a custom ${c('validate')} function calling ${c('validateSync')}.`, 'lam'),
  'r64',
)}`,
  },

  /* 13. Experiment 4b: Real Failure Output & Safe Deploys */
  {
    t: 'Experiment 4b: bad config stops startup at once',
    body: `${two(
      term(`$ cat .env.sai
PORT=80800
DATABASE_URL=mysql://app@db/lab
JWT_SECRET=123456
NODE_ENV=prod`, { sm: true, hl: [2, 3, 4, 5], title: '.env.sai (4 broken vars)' }),
      box('All 4 problems in one boot log', 'Wrong enum, port above 65535, MySQL URL instead of Postgres, and a 6-char JWT secret — all printed together before listening on any port.', 'do2'),
      'r46',
    )}
${term(`[Nest] ERROR [ExceptionHandler] Error: Config validation error:
  NODE_ENV: Invalid option: expected one of "development"|"test"|"production"
  PORT: Too big: expected number to be <=65535
  DATABASE_URL: Invalid URL
  JWT_SECRET: Too small: expected string to have >=32 characters
    at ConfigModule.loadEnv (…/@nestjs/config/dist/config.module.js:140:23)
exit=1`, { sm: true, hl: [1, 2, 3, 4, 5, 7], title: 'terminal · Experiment 4b real output (refuses to start)' })}
${flow([
  { t: 'Bad env', s: 'PORT=80800 · short key', mau: '#c0392b' },
  { t: 'Schema fails', s: 'exit=1 before listen', mau: '#e08a1e' },
  { t: 'Pod unhealthy', s: 'no traffic shifted', mau: '#336791' },
  { t: 'Old stays live', s: 'log names exact keys', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}`,
  },

  /* 14. Experiment 5: Namespaces with registerAs */
  {
    t: 'Experiment 5: typed namespaces with registerAs',
    body: `${ts(`const dbConfig = registerAs('db', () => ({
  url: process.env.DATABASE_URL!,
  poolMax: Number(process.env.DB_POOL_MAX ?? 10),
}));
@Injectable() class Repo {
  constructor(@Inject(dbConfig.KEY) private db: ConfigType<typeof dbConfig>) {}
  moTa() { return \`pool \${this.db.poolMax} → \${this.db.url.replace(/:[^:@]+@/, ':***@')}\`; }
}
@Module({ imports: [ConfigModule.forRoot({ envFilePath: '.env', load: [dbConfig] })],
  providers: [Repo] }) class M5 {}`, { sm: true, hl: [1, 6, 9] })}
${two(
  term(`## 5. registerAs("db") + @Inject(dbConfig.KEY)
pool 20 → postgres://app:***@db:5432/lab
get("db.poolMax") = 20`, { sm: true, hl: [2, 3], title: 'terminal · Experiment 5 real output' }),
  box('Clean DI &amp; zero-env unit tests', `${c('Repo')} depends only on its ${c('db')} slice: unit tests pass ${c("{ url: '…', poolMax: 1 }")} directly — no env vars needed.`, 'xanh'),
)}
${box('Why reading process.env inside registerAs is safe', `Unlike Experiment 2, the ${c('registerAs')} factory runs when the DI container builds the provider — <b>after</b> ${c('.env')} files are already loaded.`, 'lam')}`,
  },

  /* 15. Warning: One forRoot, Early */
  {
    t: 'Warning: call ConfigModule.forRoot() once, early',
    body: `${oneForRootSvg()}
${two(
  box('Real snag while writing this lesson', `Putting two modules with two ${c('forRoot()')} calls in one file made the second module read ${c('PORT = 3100')} from the first module’s ${c('.env.local')} — because ${c('forRoot()')} copies loaded keys into ${c('process.env')}.`, 'do2'),
  box('Production pattern', `Call ${c('ConfigModule.forRoot({ isGlobal: true })')} <b>once</b> in ${c('AppModule')}. Feature modules register slices via ${c('ConfigModule.forFeature(ns)')} or inject ${c('ConfigService')}.`, 'xanh'),
)}`,
  },

  /* 16. Exercise & Solution: CORS_ORIGINS & SWAGGER Trap */
  {
    t: 'Exercise (20 min): lists &amp; the boolean trap',
    body: `${ts(`const coDung = z.enum(['true', 'false', '1', '0']).transform((v) => v === 'true' || v === '1');
const Env = z.object({
  CORS_ORIGINS: z.string().transform((s) => s.split(',').map((x) => x.trim()).filter(Boolean))
    .pipe(z.array(z.url()).min(1)),
  SWAGGER_SAI: z.coerce.boolean(),   // WRONG: Boolean("false") === true!
  SWAGGER: coDung.default(false),    // RIGHT: accept only true/false/1/0
});`, { sm: true, hl: [1, 3, 5, 6] })}
${term(`$ CORS_ORIGINS="https://lab.fpt.test, http://localhost:5173" SWAGGER_SAI=false SWAGGER=false …
CORS_ORIGINS = ["https://lab.fpt.test","http://localhost:5173"]
SWAGGER_SAI  = true
SWAGGER      = false
$ ... SWAGGER=no
[Nest] ERROR [ExceptionHandler] Error: Config validation error:
  SWAGGER: Invalid option: expected one of "0"|"1"|"true"|"false"`, { sm: true, hl: [3, 4, 6, 7], title: 'terminal · Exercise solution real output' })}
${box('Same trap as Lesson 4.2 (enableImplicitConversion)', `${c('z.coerce.boolean()')} runs ${c('Boolean("false") === true')}. Use an explicit enum; per-item ${c('z.url()')} catches ${c('lab.fpt.test')} (no scheme) at boot.`, 'do2')}`,
  },

  /* 17. On the Job: Hand-Over & CI Boot Check */
  {
    t: 'On the job: handing off builds to customer ops',
    body: `<p style="margin:0;font-size:22px">On outsourcing teams, customer ops deploys your build into environments you never see. Their first question: <b>"Which variables does it need?"</b></p>
${steps([
  `Pair your <b>Zod schema</b> with an up-to-date ${c('.env.example')} listing every required variable and expected format.`,
  `Keep real secrets out of git — ops supplies them via Docker, Kubernetes, or CI environment variables.`,
  `If ops forgets a variable during deploy, the <b>startup error names every missing or invalid key</b> at once and exits 1.`,
  `Add a <b>CI boot check</b> that starts the app with production-like variables and verifies it logs <b>"successfully started"</b> (Lesson 5.5).`,
])}
${two(
  box('Related course foundations', '<b>Docker 4.4</b> (ARG vs ENV: build time vs run time) and <b>TypeScript 13.1</b> (Boundary &amp; Zod: schema, coerce, transform).', 'lam'),
  box('Repeatable hand-overs', 'A strict startup schema turns vague setup docs into an automated contract checked on every deploy.', 'xanh'),
)}`,
  },

  /* 18. Key Terms Reference */
  {
    t: 'Key terms in @nestjs/config',
    body: `${bang(['Term', 'What it does in NestJS 12'], [
      [c('ConfigModule.forRoot'), `Loads ${c('.env')} files into ${c('process.env')}, validates, registers ${c('ConfigService')}. Call once in root module.`],
      [c('envFilePath'), 'One or more files; first file that defines a key wins; process variables beat all files.'],
      [c('validationSchema'), `Nest 12: accepts any <b>Standard Schema</b> (Zod…). Invalid ⇒ ${c('Config validation error')} listing every key, exit 1.`],
      [c('skipProcessEnv'), `${c('ConfigService')} serves only declared/loaded keys — not every variable of the host machine.`],
      [`${c('registerAs')} / ${c('ConfigType')}`, `A named, typed slice of configuration injected cleanly via ${c('@Inject(x.KEY)')}.`],
      [c('getOrThrow'), `Throws ${c('TypeError')} if a key does not exist instead of silently returning ${c('undefined')}.`],
    ], { crit: true, co: 19, cap: 'Six configuration primitives to know by heart' })}
${box('Official specs &amp; docs', `NestJS Configuration docs · Twelve-Factor App III (Config) · Node.js ${c('--env-file')} · ${c('standardschema.dev')}`, 'lam')}`,
  },

  /* 19. Check Yourself (Interview Questions) */
  {
    t: 'Check yourself — interviewers will ask',
    giua: true,
    body: `<ol style="font-size:23px;gap:10px">
<li><b>Where should configuration live, and why?</b></li>
<li><b>What happens if a required variable is missing — with vs without a schema?</b></li>
<li><b>Why is ${c('process.env.X')} at the top of a module file a bug?</b></li>
<li><b>How do you make configuration type-safe in NestJS 12?</b></li>
</ol>
${box('Answers', `<b>1)</b> In environment variables outside the build (Twelve-Factor III): one artifact runs everywhere, secrets stay out of git, ops changes values without rebuilding.<br><b>2)</b> With a schema: the app refuses to start and lists every error. Without one: it boots and fails hours later on the first request that needs the key.<br><b>3)</b> ESM evaluates imports first, before ${c('ConfigModule.forRoot()')} loads ${c('.env')}. Inject ${c('ConfigService')} or use ${c('forRootAsync')}.<br><b>4)</b> Coerce &amp; validate via Zod/Standard Schema, use ${c('ConfigService<Env, true>')} with ${c('{ infer: true }')}, or ${c('registerAs')} + ${c('ConfigType')}.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    body: `${flow([
      { t: 'Env Outside', s: 'Twelve-Factor III', mau: '#336791' },
      { t: 'Validate Boot', s: 'Zod + skipProcessEnv', mau: '#e08a1e' },
      { t: 'Inject via DI', s: 'ConfigService / Async', mau: '#2f7d4f' },
      { t: 'Typed Slices', s: 'registerAs + KEY', mau: '#b85a2b' },
    ], { h: 120, fs: 21 })}
<ul style="font-size:21px">
<li>Environment values are <b>strings</b>; coerce and validate them with a Standard Schema at startup (never ${c('z.coerce.boolean()')}).</li>
<li><b>Process variables beat ${c('.env')} files</b>; the first listed file wins — files are for development only.</li>
<li>Never read ${c('process.env')} at the top of a module file; inject ${c('ConfigService')} or use ${c('…Async')} registration.</li>
<li>${c('skipProcessEnv: true')} stops ${c('ConfigService')} from exposing every variable of the host machine.</li>
<li>Call ${c('ConfigModule.forRoot({ isGlobal: true })')} <b>once</b>; use ${c('registerAs')} + ${c('ConfigType')} for typed slices.</li>
</ul>
${box('Next up', `<b>5.2 — Secrets</b>: managing credentials safely across dev, CI, and production · then <b>5.3 — Logger</b> (wired with ${c('forRootAsync')}).`, 'lam')}`,
  },
]);
