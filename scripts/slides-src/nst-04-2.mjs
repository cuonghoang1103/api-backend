/**
 * nst-04-2 — NestJS · Chapter 4 · Lesson 4.2 "What actually reaches your handler" (slide EN, 29/11/2026).
 * Source: ngu-canh/bai-web.html (NestJS 4.2 — whitelist, forbidNonWhitelisted, transform, nested objects & arrays).
 */
import { lamDeck, ts, term, bang, two, cot, box, icards, iconSvg, hub, layers, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-2',
  code: 'NEST 4.2',
  title: 'What actually reaches your handler',
  sub: 'whitelist · forbidNonWhitelisted · transform · nested objects & arrays',
};

/* SVG 1 (Slide 3): Everyday analogy — bank teller & the withdrawal slip. */
const bankSlip = () => `<svg viewBox="0 0 1110 322" width="1110" height="322" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arY" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Withdrawal slip card -->
  <rect x="10" y="8" width="430" height="306" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <rect x="10" y="8" width="430" height="44" rx="10" fill="#b85a2b"/>
  <text x="225" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">BANK WITHDRAWAL SLIP</text>
  <text x="28" y="87" font-size="17" font-weight="700" fill="#404040">Name:</text>
  <rect x="122" y="64" width="298" height="34" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="136" y="87" font-size="17" font-weight="700" fill="#1f6b40">Bình</text>
  <text x="28" y="133" font-size="17" font-weight="700" fill="#404040">Amount:</text>
  <rect x="122" y="110" width="298" height="34" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="136" y="133" font-size="17" font-weight="700" fill="#1f6b40">500,000</text>
  <rect x="28" y="158" width="392" height="76" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="42" y="185" font-size="16" font-weight="800" fill="#c0392b">EXTRA LINE WRITTEN BY CUSTOMER:</text>
  <text x="42" y="216" font-size="18" font-weight="700" fill="#a52a1d">“also make me branch manager”</text>
  <text x="28" y="273" font-size="17" font-weight="700" fill="#404040">Address:</text>
  <rect x="122" y="248" width="298" height="38" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="136" y="273" font-size="16" fill="#9a4a12" font-style="italic">(left blank — omitted)</text>
  <!-- Non-crossing color-matched arrows from each slip field to its outcome -->
  <path d="M444,178 C482,178 482,55 518,55" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <path d="M444,210 C482,210 482,161 518,161" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <path d="M444,267 L518,267" fill="none" stroke="#e08a1e" stroke-width="3" marker-end="url(#arY)"/>
  <!-- Outcome 1 -->
  <rect x="526" y="12" width="574" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="548" y="44" font-size="20" font-weight="800" fill="#a52a1d">1. Careless teller (no whitelist)</text>
  <text x="548" y="76" font-size="17" fill="#404040">Processes the whole slip → customer becomes manager!</text>
  <!-- Outcome 2 -->
  <rect x="526" y="118" width="574" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="548" y="150" font-size="20" font-weight="800" fill="#1f6b40">2. Careful teller (whitelist / forbid)</text>
  <text x="548" y="182" font-size="17" fill="#404040">Crosses out extra line — or hands slip back (400).</text>
  <!-- Outcome 3 -->
  <rect x="526" y="224" width="574" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="548" y="256" font-size="20" font-weight="800" fill="#9a4a12">3. Over-copying teller (the PATCH trap)</text>
  <text x="548" y="288" font-size="17" fill="#404040">Writes “blank” over empty boxes → erases your address!</text>
</svg>`;

/* SVG 2 (Slide 6): Why ES2022 class fields cause Object.assign to erase email. */
const patchErase = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="arP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Step 1 -->
  <rect x="6" y="24" width="286" height="162" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="149" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Client JSON body</text>
  <text x="149" y="98" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#262626">{ "name": "Bình" }</text>
  <text x="149" y="138" text-anchor="middle" font-size="17" fill="#555">Only 1 field sent</text>
  <text x="149" y="164" text-anchor="middle" font-size="16" fill="#555">email is omitted</text>
  <!-- Arrow 1 -->
  <line x1="296" y1="105" x2="354" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>
  <text x="325" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pipe</text>
  <!-- Step 2 -->
  <rect x="362" y="10" width="366" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="545" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">2. new UpdateMeDto() (ES2022)</text>
  <text x="545" y="78" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#262626">name:  "Bình"</text>
  <rect x="394" y="92" width="302" height="34" rx="6" fill="#fde2e0"/>
  <text x="545" y="115" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">email: undefined</text>
  <text x="545" y="152" text-anchor="middle" font-size="16" fill="#555">useDefineForClassFields emits</text>
  <text x="545" y="176" text-anchor="middle" font-size="16" fill="#555">declared fields as own properties</text>
  <!-- Arrow 2 -->
  <line x1="732" y1="105" x2="790" y2="105" stroke="#b85a2b" stroke-width="3" marker-end="url(#arP)"/>
  <text x="761" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">assign</text>
  <!-- Step 3 -->
  <rect x="798" y="24" width="306" height="162" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="951" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Object.assign(user, dto)</text>
  <text x="951" y="94" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#262626">name:  "Bình"</text>
  <text x="951" y="124" text-anchor="middle" font-size="18" font-weight="700" font-family="Menlo,monospace" fill="#c0392b">email: undefined</text>
  <text x="951" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Stored email is erased!</text>
</svg>`;

/* SVG 3 (Slide 8): Three states of a PATCH field (omitted vs null vs value). */
const threeStates = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <rect x="4" y="6" width="346" height="154" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Omitted (undefined)</text>
  <text x="177" y="72" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">{"name":"Bình"}</text>
  <text x="177" y="106" text-anchor="middle" font-size="17" fill="#555">@IsOptional() skips check</text>
  <text x="177" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">→ Keep saved DB value</text>

  <rect x="382" y="6" width="346" height="154" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2. Explicit null</text>
  <text x="555" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{"name":"Bình","email":null}</text>
  <text x="555" y="106" text-anchor="middle" font-size="17" fill="#555">@IsOptional() STILL skips!</text>
  <text x="555" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">→ Stores null (bug or clear?)</text>

  <rect x="760" y="6" width="346" height="154" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="933" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3. Value provided</text>
  <text x="933" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{"email":"an@example.edu"}</text>
  <text x="933" y="106" text-anchor="middle" font-size="17" fill="#555">@IsEmail() runs normally</text>
  <text x="933" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">→ Validates &amp; updates</text>
</svg>`;

/* SVG 4 (Slide 9): Two-step failure when @Type() is missing on a nested DTO. */
const nestedFail = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <defs>
    <marker id="arN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arNR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="16" width="246" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Plain JS object</text>
  <text x="127" y="86" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">ten:"", soLuong:999</text>
  <text x="127" y="122" text-anchor="middle" font-size="16" fill="#555">No @Type() →</text>
  <text x="127" y="146" text-anchor="middle" font-size="16" fill="#555">not a ThietBiDto</text>

  <line x1="254" y1="91" x2="284" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="292" y="16" width="246" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">2. @ValidateNested</text>
  <text x="415" y="88" text-anchor="middle" font-size="17" fill="#404040">Sees plain object</text>
  <text x="415" y="116" text-anchor="middle" font-size="17" fill="#404040">with no class rules</text>
  <text x="415" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">→ 0 checks run!</text>

  <line x1="542" y1="91" x2="572" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#arN)"/>

  <rect x="580" y="16" width="246" height="150" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="703" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. whitelist: true</text>
  <text x="703" y="88" text-anchor="middle" font-size="17" fill="#404040">Sees 0 declared</text>
  <text x="703" y="116" text-anchor="middle" font-size="17" fill="#404040">properties on it</text>
  <text x="703" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">→ Strips ALL keys!</text>

  <line x1="830" y1="91" x2="860" y2="91" stroke="#c0392b" stroke-width="3" marker-end="url(#arNR)"/>

  <rect x="868" y="16" width="238" height="150" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="987" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">201 [{}]</text>
  <text x="987" y="90" text-anchor="middle" font-size="17" fill="#a52a1d">Invalid data accepted</text>
  <text x="987" y="118" text-anchor="middle" font-size="17" fill="#a52a1d">&amp; valid data lost</text>
  <text x="987" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#555">with ZERO errors</text>
</svg>`;

/* Thin single-color icons for icards. */
const icoShield = (m) => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', m, 36);
const icoAlert  = (m) => iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m, 36);
const icoFilter = (m) => iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', m, 36);
const icoLayers = (m) => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m, 36);
const icoBox    = (m) => iconSvg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>', m, 36);
const icoSlider = (m) => iconSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>', m, 36);
const icoCheck  = (m) => iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', m, 36);

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.2' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What actually reaches<br>your handler',
    sub: 'whitelist · forbidNonWhitelisted · transform ·<br>nested objects, arrays &amp; query strings',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `${icards([
      [icoShield('#c0392b'), 'Stop mass assignment', `Block undeclared fields like ${c('role: "ADMIN"')} with ${c('whitelist')} + ${c('forbidNonWhitelisted')}.`],
      [icoAlert('#e08a1e'), 'Avoid the PATCH trap', `Why omitted fields become ${c('undefined')} on a DTO and erase data in ${c('Object.assign')}.`],
      [icoFilter('#336791'), 'Control null vs undefined', `${c('@IsOptional()')} skips ${c('null')} too — use ${c('@ValidateIf')} when ${c('null')} is not allowed.`],
      [icoLayers('#2f7d4f'), 'Validate nested DTOs', `Why ${c('@ValidateNested')} needs ${c('@Type()')} and ${c('forbidUnknownValues: true')}.`],
      [icoBox('#7d3c98'), 'Bound arrays & body size', `${c('@ArrayMaxSize')} (400) and Express body parser limits (413) protect your CPU.`],
      [icoSlider('#b85a2b'), 'Convert query strings', `Why ${c('enableImplicitConversion')} turns ${c('"false"')} into ${c('true')} — and the explicit fix.`],
    ], 2, { fs: 18 })}
    ${box('Where this fits', 'Lesson 4.1 checked the fields you declared. Lesson 4.2 controls <b>everything else</b>: extra fields, omitted fields, <code class="i">null</code>, nested arrays, payload size, and query parameters.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the bank teller & the extra line',
    body: `${bankSlip()}
    <p style="font-size:22px;margin:0">Every option on <code class="i">ValidationPipe</code> decides how strict your “teller” is — and each one has a real trap when a client sends a partial update or nested form.</p>
    ${box('Mental model', 'Security blocks the <b>extra line</b>. Correctness protects the <b>empty boxes</b> so a partial update never erases saved data.', 'xanh')}`,
  },

  /* 4. Experiment setup */
  {
    t: 'The experiment: 18 requests, one option at a time',
    body: `${flow([
      { t: 'HTTP Request', s: 'JSON body or query', mau: '#e08a1e' },
      { t: 'Body Parser', s: '100 KB Express limit', mau: '#b85a2b' },
      { t: 'ValidationPipe', s: 'whitelist · transform', mau: '#336791' },
      { t: 'Handler', s: 'Object.assign(user, dto)', mau: '#2f7d4f' },
    ], { h: 130, fs: 21 })}
    ${two(
      ts(`class UpdateMeDto {
  @IsOptional() @IsString() @Length(2, 50) name?: string;
  @IsOptional() @IsEmail() email?: string;
}
const goc = () => ({
  id: 7, name: 'An', email: 'an@example.edu', role: 'STUDENT',
});
const sua = (dto: object) => {
  const user = goc(); Object.assign(user, dto);
  return { keys: Object.keys(dto), user };
};
const vp = (o: object = {}) => new ValidationPipe(o);`, { sm: true, hl: [9, 10] }),
      cot(
        box('Why log Object.keys(dto)?', 'JSON serialization hides properties whose value is <code class="i">undefined</code>. Logging <code class="i">keys</code> exposes what the handler truly received.', 'lam'),
        box('A common shortcut', '<code class="i">Object.assign(user, dto)</code> is the “quick update” pattern seen in tutorials and real codebases — we will test it against every pipe option.', ''),
      ),
      'r64',
    )}`,
  },

  /* 5. Trap 1: Mass assignment */
  {
    t: 'Trap 1: No whitelist = Mass Assignment',
    body: `${ts(`@Patch('khong')     a(@Body(vp()) d: UpdateMeDto) { return sua(d); }
@Patch('whitelist') b(@Body(vp({ whitelist: true })) d: UpdateMeDto) { return sua(d); }
@Patch('forbid')    c(@Body(vp({ whitelist: true, forbidNonWhitelisted: true })) d: UpdateMeDto)
                      { return sua(d); }`, { sm: true, hl: [1, 3] })}
    ${term(`PATCH /khong      {"name":"Bình","role":"ADMIN"}
  → 200 {"keys":["name","role"],"user":{"id":7,"name":"Bình","email":"an@example.edu","role":"ADMIN"}}
PATCH /whitelist  {"name":"Bình","role":"ADMIN"}
  → 200 {"keys":["name","email"],"user":{"id":7,"name":"Bình","role":"STUDENT"}}
PATCH /forbid     {"name":"Bình","role":"ADMIN"}
  → 400 {"message":["property role should not exist"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [2, 6] })}
    ${two(
      box('Real incident · GitHub (4 Mar 2012)', 'Mass assignment let a user modify undeclared fields — now part of <b>OWASP API3:2023</b> (Broken Object Property Level Authorization).', 'do2'),
      box('Prefer rejecting over stripping', '<code class="i">forbidNonWhitelisted: true</code> tells clients they sent a wrong field, and an attacker’s probe leaves a <b>400</b> in your logs.', 'xanh'),
    )}`,
  },

  /* 6. Trap 2: PATCH erases data */
  {
    t: 'Trap 2: whitelist & transform erase data on PATCH',
    body: `${term(`PATCH /whitelist  {"name":"Bình"}
  → 200 {"keys":["name","email"],"user":{"id":7,"name":"Bình","role":"STUDENT"}}
PATCH /transform  {"name":"Bình"}
  → 200 {"keys":["name","email"],"user":{"id":7,"name":"Bình","role":"STUDENT"}}`, { sm: true, hl: [2, 4] })}
    ${patchErase()}
    ${box('Why it happens under ES2022+', 'With TypeScript target <b>ES2022+</b> (<code class="i">useDefineForClassFields</code>), declared class fields exist on every fresh DTO instance as <code class="i">email: undefined</code>. <code class="i">Object.assign</code> copies that <code class="i">undefined</code> over saved data.', 'do2')}`,
  },

  /* 7. exposeUnsetFields vs transform + real fix */
  {
    t: 'exposeUnsetFields: false — why it fails with transform',
    body: `${bang(
      ['Approach', 'Pipe returns', 'Object.keys(dto)', 'Saved email'],
      [
        [`${c('/wl-expose')} (${c('whitelist')} + ${c('exposeUnsetFields: false')})`, `${c('classToPlain(instance)')}`, `${c('["name"]')}`, '<span class="xanh">Kept</span>'],
        [`${c('/tf-expose')} (same + ${c('transform: true')})`, `${c('UpdateMeDto')} instance`, `${c('["name","email"]')}`, '<span class="do">Erased!</span>'],
        [`${c('/map')} (${c('boUndefined(d)')} filters ${c('undefined')})`, 'sent-only plain object', `${c('["name"]')}`, '<span class="xanh">Kept</span>'],
        [`${c('prisma.user.update({ data: dto })')}`, 'Prisma ignores undefined', '<i>handled by ORM</i>', '<span class="xanh">Kept</span>'],
      ],
      { crit: true, co: 18, hl: [1] },
    )}
    ${ts(`// Keep only fields the client ACTUALLY sent (undefined = omitted; null = intentional clear)
const boUndefined = <T extends object>(d: T) =>
  Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)) as Partial<T>;`, { sm: true, hl: [3] })}
    ${box('The reliable fix', 'Almost every project turns on <code class="i">transform: true</code>, where the handler gets the instance directly. Do not rely on pipe flags — <b>copy only sent fields</b>, or map fields one by one in the service (Milestone 4).', 'xanh')}`,
  },

  /* 8. Trap 3: null passes @IsOptional */
  {
    t: 'Trap 3: null slips past @IsOptional()',
    body: `${threeStates()}
    ${term(`PATCH /map  {"name":"Bình"}
  → 200 {"keys":["name"],"user":{"id":7,"name":"Bình","email":"an@example.edu","role":"STUDENT"}}
PATCH /map  {"name":"Bình","email":null}
  → 200 {"keys":["name","email"],"user":{"id":7,"name":"Bình","email":null,"role":"STUDENT"}}`, { sm: true, hl: [4] })}
    ${vsd(
      `<p style="font-size:19px;margin:0">${c('@IsOptional() @IsEmail() email?: string;')}</p><p style="font-size:18px;margin:6px 0 0">Skips validation for <b>both</b> ${c('undefined')} and ${c('null')} — a bug for non-nullable columns.</p>`,
      `<p style="font-size:19px;margin:0">${c('@ValidateIf((_o, v) => v !== undefined)')}</p><p style="font-size:18px;margin:6px 0 0">Skips <b>only</b> when absent; ${c('null')} still runs ${c('@IsEmail()')} → <b>400</b>.</p>`,
    )}`,
  },

  /* 9. Trap 4: Nested objects without @Type */
  {
    t: 'Trap 4: Nested objects without @Type() fail silently',
    body: `${two(
      ts(`class ThietBiDto {
  @IsString() @Length(1, 30) ten: string;
  @IsInt() @Min(1) @Max(5) soLuong: number;
}
class DatKhongTypeDto {
  @IsInt() roomId: number;
  @ValidateNested({ each: true })
  thietBi: ThietBiDto[]; // missing @Type!
}`, { sm: true, hl: [7, 8] }),
      term(`POST /dat-khong-type
{"roomId":1,"thietBi":[
  {"ten":"","soLuong":999,"admin":true}
]}

→ 201 {"roomId":1,"thietBi":[{}]}`, { sm: true, hl: [6] }),
    )}
    ${nestedFail()}
    <p style="font-size:21px;margin:0">Without <code class="i">@Type(() =&gt; ThietBiDto)</code>, inner items stay plain objects: <code class="i">@ValidateNested</code> checks nothing and <code class="i">whitelist</code> strips every field.</p>`,
  },

  /* 10. Fixing nested DTOs */
  {
    t: 'Fixing nested DTOs: @Type() + forbidUnknownValues',
    body: `${ts(`class DatCoTypeDto {
  @IsInt() roomId: number;
  @ValidateNested({ each: true })
  @Type(() => ThietBiDto)
  @ArrayMaxSize(5)
  thietBi: ThietBiDto[];
}`, { sm: true, hl: [4, 5] })}
    ${term(`POST /dat-co-type  {"roomId":1,"thietBi":[{"ten":"","soLuong":999,"admin":true}]}
  → 400 {"message":["thietBi.0.ten must be longer than or equal to 1 characters",
         "thietBi.0.soLuong must not be greater than 5"],"error":"Bad Request","statusCode":400}
POST /dat-co-type  {"roomId":1,"thietBi":[{"ten":"Arduino","soLuong":2,"admin":true}]}
  → 201 {"roomId":1,"thietBi":[{"ten":"Arduino","soLuong":2}]}`, { sm: true, hl: [2, 3, 5] })}
    ${two(
      box('With @Type(() => ThietBiDto)', 'Nested rules run with exact paths (<code class="i">thietBi.0.soLuong</code>) and undeclared <code class="i">admin</code> is stripped cleanly.', 'xanh'),
      box('Safety net: forbidUnknownValues: true', 'Nest leaves it <b>off</b> by default. Turn it <b>on</b> so a forgotten <code class="i">@Type()</code> fails loudly instead of passing silently (Lab 4.5).', 'lam'),
    )}`,
  },

  /* 11. Trap 5: Size limits */
  {
    t: 'Trap 5: Size limits — arrays and request body',
    body: `${layers([
      { t: '1. Express JSON Parser', s: 'default 100 KB', mau: '#c0392b', ben: '10,000 items → 413 before DTO runs' },
      { t: '2. @ArrayMaxSize(5)', s: 'ValidationPipe', mau: '#e08a1e', ben: '6 items → 400 clear error message' },
      { t: '3. Controller Handler', s: 'small valid array', mau: '#2f7d4f', ben: 'CPU protected from 10 MB array DoS' },
    ], { bh: 64, gap: 26, fs: 21, mui: ['under 100 KB', '≤ 5 elements'] })}
    ${term(`POST /dat-co-type  {"roomId":1,"thietBi":[ …10,000 items {"ten":"Arduino","soLuong":1} … ]}
  → 413 {"statusCode":413,"message":"request entity too large"}
POST /dat-co-type  {"roomId":1,"thietBi":[ …6 items … ]}
  → 400 {"message":["thietBi must contain no more than 5 elements"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [2, 4] })}
    ${box('Both layers matter', 'Validating a 10 MB array burns CPU before rejecting it. Tighten the JSON parser to fit your form: <code class="i">app.useBodyParser(\'json\', { limit: \'16kb\' })</code> (Lab 4.5).', 'xanh')}`,
  },

  /* 12. Trap 6: Query strings & implicit conversion */
  {
    t: 'Trap 6: Query strings & Boolean("false") === true',
    body: `${ts(`class TimDto {
  @IsOptional() @IsInt() @Min(1) page?: number;
  @IsOptional() @IsBoolean() conTrong?: boolean;
}
@Get('tim-tho')  i(@Query(vp({ transform: true })) q: TimDto) { return q; }
@Get('tim-ngam')
j(@Query(vp({ transform: true, transformOptions: { enableImplicitConversion: true } })) q: TimDto)
  { return { q, kieu: typeof q.page }; }`, { sm: true, hl: [7] })}
    ${term(`GET /tim-tho?page=2&conTrong=true
  → 400 {"message":["page must not be less than 1","page must be an integer number",
         "conTrong must be a boolean value"],"error":"Bad Request","statusCode":400}
GET /tim-ngam?page=2&conTrong=true   → 200 {"q":{"page":2,"conTrong":true},"kieu":"number"}
GET /tim-ngam?page=2&conTrong=false  → 200 {"q":{"page":2,"conTrong":true},"kieu":"number"}`, { sm: true, hl: [2, 5] })}
    ${box('The silent boolean inversion', 'URL query values are always <b>strings</b>. <code class="i">enableImplicitConversion: true</code> calls <code class="i">Boolean("false")</code> — which evaluates to <span class="do">true</span>! A filter “free rooms = false” silently flips meaning.', 'do2')}`,
  },

  /* 13. Safe query conversion */
  {
    t: 'Safe query conversion: explicit @Type & @Transform',
    body: `${ts(`class TimDto {
  @IsOptional() @Type(() => Number) @Max(100) @Min(1) @IsInt()
  page?: number;
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  conTrong?: boolean;
}`, { sm: true, hl: [2, 5] })}
    ${term(`GET /tim?page=2&conTrong=false  → 200 {"page":2,"conTrong":false}
GET /tim?page=2&conTrong=true   → 200 {"page":2,"conTrong":true}
GET /tim?conTrong=0
  → 400 {"message":["conTrong must be a boolean value"],"error":"Bad Request","statusCode":400}
GET /tim?page=abc
  → 400 {"message":["page must be an integer number","page must not be less than 1",
         "page must not be greater than 100"],"error":"Bad Request","statusCode":400}`, { sm: true, hl: [1, 4] })}
    ${box('Rule for query DTOs', 'Keep <code class="i">enableImplicitConversion</code> <b>off</b>. Convert numbers with <code class="i">@Type(() =&gt; Number)</code> and booleans with an explicit <code class="i">@Transform</code> that lets invalid strings fall through to <code class="i">@IsBoolean()</code>.', 'xanh')}`,
  },

  /* 14. Hub diagram of ValidationPipe options */
  {
    t: 'Inside ValidationPipe: six decisions at the boundary',
    body: `${hub(['Validation', 'Pipe'], [
      { t: 'whitelist: true', s: 'strips undeclared fields', mau: '#336791' },
      { t: 'forbidNonWhitelisted', s: '400 on any extra field', mau: '#c0392b' },
      { t: 'transform: true', s: 'DTO instance + @Type', mau: '#2f7d4f' },
      { t: 'forbidUnknownValues', s: 'catches missing @Type', mau: '#e08a1e' },
      { t: 'validationError', s: 'hides target & value', mau: '#7d3c98' },
      { t: 'No implicit conv.', s: 'avoids Boolean("false")', mau: '#b85a2b' },
    ], { w: 1110, h: 430, bw: 290, bh: 80, fs: 20 })}
    <p style="font-size:21px;margin:0;text-align:center">Each setting closes one specific hole — configure all of them from day one in <code class="i">APP_PIPE</code>.</p>`,
  },

  /* 15. Starter configuration */
  {
    t: 'The configuration to start every project with',
    body: `${ts(`{
  provide: APP_PIPE,
  useFactory: () => new ValidationPipe({
    whitelist: true, forbidNonWhitelisted: true,       // reject extra fields
    transform: true,                                   // DTO instance + @Type/@Transform
    forbidUnknownValues: true,                         // missing @Type fails loudly
    validationError: { target: false, value: false },  // do not echo raw input in errors
  }),
}
// + never Object.assign(entity, dto) — copy only fields the client sent`, { hl: [4, 5, 6, 7] })}
    ${two(
      box('Why hide target & value?', '<code class="i">validationError: { target: false, value: false }</code> stops 400 error responses from echoing raw submitted values (such as passwords or PII) back to callers.', 'lam'),
      box('Pipe config is not enough alone', 'Even with this global pipe, a DTO instance still has <code class="i">undefined</code> for omitted fields — always map fields explicitly in the service.', 'xanh'),
    )}`,
  },

  /* 16. All six traps cheat sheet */
  {
    t: 'Six traps vs safe patterns at a glance',
    body: `${bang(
      ['Trap', 'What goes wrong', 'Safe pattern'],
      [
        ['No whitelist', `Client sends ${c('"role":"ADMIN"')} → <b>200</b>`, `${c('whitelist: true')} + ${c('forbidNonWhitelisted: true')}`],
        [`${c('Object.assign(user, dto)')}`, `Omitted ${c('email: undefined')} erases saved data`, `Filter ${c('v !== undefined')} or map fields explicitly`],
        [`${c('exposeUnsetFields')} + ${c('transform')}`, 'Handler gets DTO instance → email still erased', 'Do not rely on pipe flags; copy sent fields only'],
        [`${c('@IsOptional()')} + ${c('null')}`, `${c('"email": null')} slips past ${c('@IsEmail()')}`, `${c('@ValidateIf((_o, v) => v !== undefined)')}`],
        [`Nested DTO missing ${c('@Type')}`, `${c('201 [{}]')} — invalid accepted, valid stripped`, `${c('@ValidateNested')} + ${c('@Type()')} + ${c('forbidUnknownValues')}`],
        [`${c('enableImplicitConversion')}`, `${c('?conTrong=false')} → ${c('Boolean("false") === true')}`, `Explicit ${c('@Type(() => Number)')} &amp; ${c('@Transform')}`],
      ],
      { crit: true, co: 18 },
    )}
    ${box('DTO review checklist', 'Before merging any DTO, check six things: <b>extra fields · omitted fields · null · nested @Type · size limits · query types</b>.', 'lam')}`,
  },

  /* 17. On the job & security */
  {
    t: 'On the job & security: attacker vs defender',
    body: `${two(
      box('Attacker angle — what gets probed', `<ul style="font-size:19px;margin:4px 0 0">
        <li><b>Mass assignment</b> (GitHub, 4 Mar 2012 · OWASP API3:2023): adds ${c('role')}, ${c('status')}, or ${c('price')} to requests.</li>
        <li><b>Oversized arrays</b>: posts 10,000 nested items to exhaust validation CPU.</li>
        <li><b>Edge values</b>: sends ${c('null')} or ${c('?flag=false')} to corrupt state or flip filters.</li>
      </ul>`, 'do2'),
      box('Real ticket & two review rules', `<p style="font-size:19px;margin:4px 0 6px"><i>“After editing my phone number, my email disappeared”</i> — hits teams weeks after release when data is already lost.</p>
      <ul style="font-size:19px;margin:0">
        <li><b>Rule 1:</b> Ban ${c('Object.assign(entity, dto)')} and ${c('{ ...entity, ...dto }')}.</li>
        <li><b>Rule 2:</b> Every ${c('PATCH')} has a test sending 1 field and asserting other fields stay unchanged (Milestone 4).</li>
      </ul>`, 'xanh'),
    )}
    ${icards([
      [icoShield('#c0392b'), 'OWASP API3:2023', 'Reject undeclared properties with 400 and disable raw value echoes in errors.'],
      [icoBox('#e08a1e'), '16 KB body limit', 'Stop giant payloads at Express (413) before class-validator spends CPU.'],
      [icoCheck('#2f7d4f'), 'PATCH regression test', 'Send one field in CI; verify untouched columns still hold their original data.'],
    ], 3, { fs: 18 })}`,
  },

  /* 18. Exercise + solution */
  {
    t: 'Exercise (15 min): “optional” but never null',
    body: `<p style="font-size:20px;margin:0"><b>Task:</b> In <code class="i">UpdateMeDto</code>, <code class="i">email</code> may be omitted but <b>must not</b> be <code class="i">null</code>; <code class="i">bio</code> may be set to <code class="i">null</code> on purpose (to clear it). Return only sent fields.</p>
    ${ts(`class UpdateMeDto {
  @IsOptional() @IsString() @Length(2, 50) name?: string;            // omitted or null skipped
  @ValidateIf((_o, v) => v !== undefined) @IsEmail() email?: string; // null → checked → 400
  @IsOptional() @IsString() @Length(0, 200) bio?: string | null;     // null = clear bio
}
@Patch('me') me(@Body(vp({ whitelist: true, forbidNonWhitelisted: true, transform: true })) d: UpdateMeDto) {
  return Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined));
}`, { sm: true, hl: [3, 7] })}
    ${term(`PATCH /me  {"name":"Bình"}                         → 200 {"name":"Bình"}
PATCH /me  {"email":null}
  → 400 {"message":["email must be an email"],"error":"Bad Request","statusCode":400}
PATCH /me  {"email":"binh@example.edu","bio":null} → 200 {"email":"binh@example.edu","bio":null}`, { sm: true, hl: [3] })}
    ${box('API design decision', 'Deciding what <code class="i">null</code> means per field is part of API design: here “clear” for <code class="i">bio</code>, “not allowed” for <code class="i">email</code>.', 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why does <code class="i">exposeUnsetFields: false</code> stop protecting <code class="i">Object.assign(user, dto)</code> once <code class="i">transform: true</code> is enabled?</li>
      <li>What happens when a nested DTO has <code class="i">@ValidateNested({ each: true })</code> and <code class="i">whitelist: true</code> without <code class="i">@Type()</code> — and which option catches it?</li>
      <li>Why did <code class="i">?page=2&amp;conTrong=false</code> return <code class="i">conTrong: true</code> under <code class="i">enableImplicitConversion: true</code>, and how do you fix it?</li>
    </ol>
    ${box('Answers', '1) With <code class="i">transform: true</code>, the handler receives the DTO instance (not <code class="i">classToPlain</code>), which has own <code class="i">undefined</code> properties under ES2022 — copy only sent fields instead. 2) Inner items remain plain objects → 0 rules run and <code class="i">whitelist</code> strips every field (<code class="i">201 [{}]</code>); turn on <code class="i">forbidUnknownValues: true</code>. 3) Implicit conversion runs <code class="i">Boolean("false") === true</code>; use an explicit <code class="i">@Transform</code> checking <code class="i">\'true\'</code>/<code class="i">\'false\'</code> + <code class="i">@IsBoolean()</code>.', 'xanh')}`,
  },

  /* 20. Key terms & Summary */
  {
    t: 'Key terms & Summary',
    body: `${bang(
      ['Term', 'What to remember'],
      [
        ['Mass assignment', `Client sets forbidden fields (${c('role')}, ${c('status')}, ${c('price')}) because input is copied wholesale.`],
        [`${c('whitelist')} / ${c('forbidNonWhitelisted')}`, 'Strip undeclared fields / reject the request with 400 if any exist.'],
        [`${c('transform')}`, `Handler receives a DTO instance (with ${c('@Type')}/${c('@Transform')} applied) instead of a raw object.`],
        [`${c('@Type')}`, `Tells ${c('class-transformer')} the class of nested objects; without it nested rules do not run.`],
        [`${c('enableImplicitConversion')}`, `Converts by declared type — ${c('Boolean("false")')} is ${c('true')}; prefer explicit ${c('@Type')}/${c('@Transform')}.`],
      ],
      { crit: true, co: 19 },
    )}
    ${box('Takeaway & Next', 'Use <b>whitelist + forbidNonWhitelisted + transform + forbidUnknownValues</b>, copy only sent fields, bound arrays &amp; body size, and convert query strings explicitly. <b>Up next in Chapter 4:</b> Lab 4.5 (16 KB body limit &amp; <code class="i">forbidUnknownValues</code>) and Milestone 4.', 'xanh')}`,
  },
]);
