/**
 * nst-04-3 — NestJS · Chapter 4 · Lesson 4.3 "Mapped types and response serialization: PartialType, @Exclude, response DTOs".
 * Source: ngu-canh/bai-web.html (EN/VI). All code & outputs taken from the real lesson experiment.
 */
import { lamDeck, ts, term, runTs, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-3',
  code: 'NEST 4.3',
  title: 'Mapped types & response serialization',
  sub: 'PartialType · PickType · OmitType · @Exclude · response DTOs',
};

/* SVG 1: Medical record (deny-list) vs sick-leave note (allow-list). */
const medicalAnalogy = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="8" y="8" width="512" height="256" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="264" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Medical Record — Deny-list (@Exclude)</text>
  <rect x="30" y="54" width="468" height="194" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="50" y="84" font-size="17" fill="#333" font-weight="700">Name: An   ·   Dates: May 1 – May 3</text>
  <rect x="50" y="98" width="210" height="22" rx="4" fill="#262626"/>
  <text x="274" y="115" font-size="16" fill="#666">Diagnosis (blacked out)</text>
  <rect x="50" y="132" width="210" height="22" rx="4" fill="#262626"/>
  <text x="274" y="149" font-size="16" fill="#666">Lab results (blacked out)</text>
  <rect x="46" y="166" width="436" height="36" rx="7" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="60" y="190" font-size="16" font-weight="700" fill="#b0281a">Private note: ...   ← FORGOT TO BLACK OUT!</text>
  <text x="264" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Fail open: any new line leaks until blacked out</text>

  <circle cx="555" cy="136" r="24" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="143" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="590" y="8" width="512" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="846" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Sick-Leave Note — Allow-list (DTO)</text>
  <rect x="636" y="64" width="420" height="128" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="662" y="100" font-size="19" font-weight="700" fill="#1f6b40">✓  Dates: May 1 – May 3</text>
  <text x="662" y="134" font-size="19" font-weight="700" fill="#1f6b40">✓  Signature: Dr. Lin</text>
  <text x="662" y="170" font-size="16" fill="#555">Only listed fields leave the clinic</text>
  <rect x="626" y="210" width="440" height="36" rx="8" fill="#2f7d4f"/>
  <text x="846" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Fail closed: new record lines stay private</text>
</svg>`;

/* SVG 2: Mapped types derivation from CreateUserDto. */
const mappedTree = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="16" width="368" height="186" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="8" y="16" width="368" height="42" rx="10" fill="#336791"/>
  <text x="192" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">CreateUserDto (one source)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="26" y="84">name     @Length(2, 50)</text>
    <text x="26" y="114">email    @IsEmail()</text>
    <text x="26" y="144">password @MinLength(12)</text>
    <text x="26" y="174">role     @IsEnum(…)</text>
  </g>

  <line x1="378" y1="64" x2="668" y2="55" stroke="#e08a1e" stroke-width="3" marker-end="url(#arrO)"/>
  <text x="524" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">PartialType(OmitType(…))</text>
  <text x="524" y="88" text-anchor="middle" font-size="16" fill="#666">drop password, role · all optional</text>

  <line x1="378" y1="154" x2="668" y2="163" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <text x="524" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">PickType(['email','password'])</text>
  <text x="524" y="190" text-anchor="middle" font-size="16" fill="#666">keep only 2 required fields</text>

  <rect x="676" y="8" width="426" height="94" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="696" y="34" font-size="19" font-weight="800" fill="#b85a2b">UpdateUserDto</text>
  <text x="696" y="62" font-family="Menlo,monospace" font-size="16" fill="#333">name?: string  (@Length(2, 50))</text>
  <text x="696" y="86" font-family="Menlo,monospace" font-size="16" fill="#333">email?: string (@IsEmail())</text>

  <rect x="676" y="116" width="426" height="94" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="696" y="142" font-size="19" font-weight="800" fill="#1f6b40">LoginDto</text>
  <text x="696" y="170" font-family="Menlo,monospace" font-size="16" fill="#333">email: string    (@IsEmail())</text>
  <text x="696" y="194" font-family="Menlo,monospace" font-size="16" fill="#333">password: string (@MinLength(12))</text>
</svg>`;

/* SVG 3: Anatomy of a DB row — safe vs secret vs nested leak. */
const rowZones = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <rect x="8" y="8" width="340" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="178" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Safe for client</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="28" y="74">id: 7</text>
    <text x="28" y="102">name: 'An'</text>
    <text x="28" y="130">email: 'an@edu.vn'</text>
  </g>
  <text x="178" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ Allow in UserResponse</text>

  <rect x="372" y="8" width="366" height="178" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">Secrets — NEVER send</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="392" y="76">passwordHash: '$argon2id$…'</text>
    <text x="392" y="108">resetToken: 'f3a9c1…'</text>
  </g>
  <rect x="392" y="134" width="326" height="34" rx="7" fill="#c0392b"/>
  <text x="555" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">resetToken = account takeover!</text>

  <rect x="762" y="8" width="340" height="178" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="932" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Internal &amp; nested leaks</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="782" y="74">role: 'STUDENT'</text>
    <text x="782" y="102">lop: { id: 2, ten: 'SE1801',</text>
    <text x="782" y="128">  giangVienEmail: 'gv@fe…' }</text>
  </g>
  <text x="932" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Plain object inside plain object</text>
</svg>`;

/* SVG 4: Why `as UserEntity` leaks at runtime. */
const castErased = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs><marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="16" width="224" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="120" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">rowDb()</text>
  <text x="120" y="78" text-anchor="middle" font-size="16" fill="#444">plain JS object</text>
  <text x="120" y="104" text-anchor="middle" font-size="16" fill="#666">(ORM / JSON.parse)</text>

  <line x1="234" y1="70" x2="280" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrR)"/>

  <rect x="284" y="16" width="244" height="108" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="406" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">as UserEntity</text>
  <text x="406" y="78" text-anchor="middle" font-size="16" fill="#444">TS type cast ONLY</text>
  <text x="406" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">erased at compile time</text>

  <line x1="530" y1="70" x2="576" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrR)"/>

  <rect x="580" y="16" width="256" height="108" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="708" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">ClassSerializer</text>
  <text x="708" y="78" text-anchor="middle" font-size="16" fill="#444">runs instanceToPlain()</text>
  <text x="708" y="104" text-anchor="middle" font-size="16" fill="#666">needs class instance</text>

  <line x1="838" y1="70" x2="884" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrR)"/>

  <rect x="888" y="16" width="214" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="995" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">No instance!</text>
  <text x="995" y="78" text-anchor="middle" font-size="16" fill="#444">@Exclude skipped</text>
  <text x="995" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">ALL fields leaked</text>

  <text x="555" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">instanceToPlain() only reads @Exclude() metadata on real class instances — never on plain objects.</text>
</svg>`;

/* SVG 4b: Three outcomes inside new UserEntity(rowDb()). */
const entityLeakSvg = () => `<svg viewBox="0 0 1110 102" width="1110" height="102" font-family="Arial">
  <rect x="8" y="6" width="346" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="181" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Top-level @Exclude()</text>
  <text x="181" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">passwordHash &amp; resetToken hidden ✓</text>

  <rect x="382" y="6" width="346" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Nested plain object</text>
  <text x="555" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">lop.giangVienEmail still leaks ✗</text>

  <rect x="756" y="6" width="346" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="929" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">Future DB columns</text>
  <text x="929" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">phone / dateOfBirth public ✗</text>
</svg>`;

/* SVG 5: Peloton API incident (May 2021). */
const pelotonSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs><marker id="arrP" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="14" width="332" height="172" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="174" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1 · Mobile App UI</text>
  <text x="174" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">User sets profile = Private</text>
  <text x="174" y="110" text-anchor="middle" font-size="16" fill="#555">App hides age, gender, city,</text>
  <text x="174" y="134" text-anchor="middle" font-size="16" fill="#555">weight &amp; workout stats</text>
  <text x="174" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Screen looks protected</text>

  <line x1="342" y1="100" x2="384" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrP)"/>

  <rect x="389" y="14" width="332" height="172" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2 · Backend API</text>
  <text x="555" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">API ignores privacy flag</text>
  <text x="555" y="110" text-anchor="middle" font-size="16" fill="#555">Endpoints still return every</text>
  <text x="555" y="134" text-anchor="middle" font-size="16" fill="#555">field — without authentication</text>
  <text x="555" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Server never filtered output</text>

  <line x1="723" y1="100" x2="765" y2="100" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arrP)"/>

  <rect x="770" y="14" width="332" height="172" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="936" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">3 · Impact (May 2021)</text>
  <text x="936" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Anyone grabs rider data</text>
  <text x="936" y="110" text-anchor="middle" font-size="16" fill="#555">Found by Jan Masters</text>
  <text x="936" y="134" text-anchor="middle" font-size="16" fill="#555">(Pen Test Partners · TechCrunch)</text>
  <text x="936" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">Fixed after disclosure</text>

  <text x="555" y="212" text-anchor="middle" font-size="16" fill="#555">Reported 5 May 2021 · Reports did not confirm abuse · Classic OWASP API3:2023 failure</text>
</svg>`;

/* Clean line icons for icards. */
const icoCopy = iconSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>', '#336791');
const icoAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5"/><circle cx="12" cy="17" r="1"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoLayers = iconSvg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.3' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Mapped types &amp;<br>response serialization',
    sub: 'One source for inputs (PartialType, PickType, OmitType),<br>an allow-list for outputs — and why @Exclude() on entities fails.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoCopy, 'One source for input DTOs', `Derive ${c('UpdateUserDto')} and ${c('LoginDto')} from ${c('CreateUserDto')} — keeping every validation rule without copy-pasting.`],
      [icoAlert, 'Why @Exclude() fails', `Reproduce why ${c('@Exclude()')} on an entity leaks secrets when an ORM returns plain JS objects — even with ${c('as UserEntity')}.`],
      [icoShield, 'Allow-list response DTOs', `Lock down outputs with class-level ${c('@Exclude()')}, per-field ${c('@Expose()')}, and ${c('@SerializeOptions({ type })')}.`],
      [icoLayers, 'Nesting, roles & API3', `Filter nested objects with ${c('@Type()')}, separate views with ${c('groups')}, and prevent OWASP API3:2023 leaks.`],
    ], 2, { fs: 20 }) +
    box('Two problems, one lesson', 'Mapped types eliminate duplicated <b>input</b> rules; allow-list response DTOs prevent accidental <b>output</b> leaks.', 'lam'),
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday analogy: medical record vs sick-leave note',
    body: `${medicalAnalogy()}
<p style="font-size:22px;margin:0">When your employer needs proof of illness, the clinic never hands over your full chart with blacked-out lines — someone might miss a line. It writes a separate note with <b>only dates and a signature</b>.</p>
${two(
  box('Blacking out = deny-list', `${c('@Exclude()')} on an entity tries to hide bad fields one by one — every new column leaks until someone remembers.`, 'do2'),
  box('Separate note = allow-list', `A <b>response DTO</b> starts empty and exposes only approved fields — new columns stay private by default.`, 'xanh')
)}`,
  },

  /* 4 — Mapped types concept + code */
  {
    t: 'Input DTOs: one source of truth with mapped types',
    body: `${mappedTree()}
${ts(`import { OmitType, PartialType, PickType } from '@nestjs/mapped-types';

class CreateUserDto {
  @IsString() @Length(2, 50) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(12) password: string;
  @IsEnum(['STUDENT', 'LECTURER']) role: 'STUDENT' | 'LECTURER';
}
class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['password', 'role'] as const)) {}
class LoginDto extends PickType(CreateUserDto, ['email', 'password'] as const) {}`, { sm: true, hl: [9, 10] })}`,
  },

  /* 5 — Mapped types comparison table */
  {
    t: 'The four NestJS mapped-type helpers',
    giua: true,
    body: bang(
      ['Helper', 'What it builds', 'Validation rules', 'Typical use'],
      [
        [c('PartialType(Base)'), 'All fields become optional', 'Kept on every field', 'PATCH update DTO'],
        [c('PickType(Base, keys)'), 'Only the listed fields', 'Kept on picked fields', 'LoginDto, email-only DTO'],
        [c('OmitType(Base, keys)'), 'All fields except listed ones', 'Kept on remaining fields', 'Remove password / role'],
        [c('IntersectionType(A, B)'), 'Combines fields of A and B', 'Kept from both classes', 'Merge base + extra fields'],
      ],
      { crit: true, co: 20 }
    ) +
    ts(`// Lesson 4.4 (OpenAPI): swap ONE import path so Swagger copies docs too
import { IntersectionType, OmitType, PartialType, PickType } from '@nestjs/swagger';
class AdminUpdateDto extends IntersectionType(UpdateUserDto, ExtraFieldsDto) {}`, { sm: true, hl: [2] }) +
    two(
      box('Compose them freely', `Wrap ${c('OmitType')} inside ${c('PartialType')} to drop sensitive fields and make the rest optional. Add ${c('as const')} on key arrays so TS tracks exact names.`, 'xanh'),
      box('Adding Swagger? (Lesson 4.4)', `Import these four helpers from ${c('@nestjs/swagger')} instead of ${c('@nestjs/mapped-types')} — the swagger versions copy OpenAPI schema docs too.`, 'lam')
    ),
  },

  /* 6 — Mapped types experiment: code + real output */
  {
    t: 'Mapped types keep every validation rule',
    body: runTs(
`@Patch('7')
u(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) d: UpdateUserDto) {
  return d;
}
@Patch('login')
l(@Body(new ValidationPipe()) d: LoginDto) { return { ok: true }; }`,
`PATCH /users/7       {"name":"Bình"}
  → 200 {"name":"Bình"}
PATCH /users/7       {"name":"B"}
  → 400 {"message":["name must be longer than or equal to 2 characters"],"statusCode":400}
PATCH /users/7       {"role":"LECTURER"}
  → 400 {"message":["property role should not exist"],"statusCode":400}
PATCH /users/login   {"email":"an@edu.vn"}
  → 400 {"message":["password must be longer than or equal to 12 characters",
         "password must be a string"],"error":"Bad Request","statusCode":400}`,
      { hl: [2, 6], hlOut: [4, 6, 8] }
    ) +
    box('One source of truth', `${c('"B"')} still hits ${c('@Length(2, 50)')}, ${c('role')} is rejected by ${c('forbidNonWhitelisted')}, and ${c('LoginDto')} enforces the 12-char password rule. Change a rule once.`, 'xanh'),
  },

  /* 7 — Output side: what a DB row actually holds */
  {
    t: 'Output problem: what a database row really holds',
    body: ts(
`// ORMs like Prisma return a PLAIN JS object — not a class instance
const rowDb = () => ({
  id: 7, name: 'An', email: 'an@edu.vn',
  passwordHash: '$argon2id$v=19$m=65536…', role: 'STUDENT',
  resetToken: 'f3a9c1…',
  lop: { id: 2, ten: 'SE1801', giangVienEmail: 'gv@fe.edu.vn' },
});`, { sm: true, hl: [4, 5, 6] }) +
    rowZones() +
    box('Why ORMs surprise you', `Prisma, the MongoDB driver, ${c('JSON.parse')} and most query builders return <b>plain objects</b> — no class prototype, no decorator metadata.`, 'lam'),
  },

  /* 8 — Experiment setup: five ways to return a user */
  {
    t: 'Experiment: five ways to return the same row',
    giua: true,
    body: two(
      ts(`class UserEntity {
  id: number; name: string; email: string;
  role: string; lop: object;
  @Exclude() passwordHash: string;
  @Exclude() resetToken: string;
  constructor(p: Partial<UserEntity>) {
    Object.assign(this, p);
  }
}
@Exclude() class UserResponse {
  @Expose() id: number;
  @Expose() name: string;
  @Expose() email: string;
}`, { sm: true, hl: [4, 5, 10] }),
      ts(`@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
class C {
  @Get('thang')  thang() { return rowDb(); }
  @Get('entity-thuong')
  eThuong() { return rowDb() as unknown as UserEntity; }
  @Get('entity') e() { return new UserEntity(rowDb()); }
  @Get('response')
  r() { return plainToInstance(UserResponse, rowDb()); }
  @Get('serialize-type')
  @SerializeOptions({ type: UserResponse })
  s() { return rowDb(); }
}`, { sm: true, hl: [2, 6, 11] }),
      'r46'
    ) +
    box('One controller, five strategies', `All five routes return the exact same ${c('rowDb()')} through ${c('ClassSerializerInterceptor')}. Let’s inspect every response.`, 'lam'),
  },

  /* 9 — Leak 1 & 2: raw row and `as UserEntity` cast */
  {
    t: 'Why @Exclude() on an entity fails on plain objects',
    body: term(
`GET /users/thang
  → 200 {"id":7,"name":"An","email":"an@edu.vn","passwordHash":"$argon2id$v=19$m=65536…",
    "role":"STUDENT","resetToken":"f3a9c1…","lop":{"id":2,"ten":"SE1801","giangVienEmail":"gv@fe.edu.vn"}}
GET /users/entity-thuong
  → 200 {"id":7,"name":"An","email":"an@edu.vn","passwordHash":"$argon2id$v=19$m=65536…",
    "role":"STUDENT","resetToken":"f3a9c1…","lop":{"id":2,"ten":"SE1801","giangVienEmail":"gv@fe.edu.vn"}}`,
      { sm: true, hl: [2, 3, 5, 6] }
    ) +
    castErased() +
    box('Account takeover in one response', `Both routes leak ${c('passwordHash')}, ${c('resetToken')} and ${c('giangVienEmail')}. Whoever reads a ${c('resetToken')} can set a new password.`, 'do2'),
  },

  /* 10 — Leak 3: new UserEntity(row) still leaks nested & future fields */
  {
    t: 'Even new UserEntity(row) still leaks the third field',
    giua: true,
    body: runTs(
`@Get('entity')
e() { return new UserEntity(rowDb()); }   // real instance ⇒ top-level @Exclude runs`,
`GET /users/entity
  → 200 {"id":7,"name":"An","email":"an@edu.vn","role":"STUDENT",
         "lop":{"id":2,"ten":"SE1801","giangVienEmail":"gv@fe.edu.vn"}}`,
      { hl: [2], hlOut: [3] }
    ) +
    entityLeakSvg() +
    two(
      box('What changed', `Because ${c('new UserEntity(rowDb())')} creates a real class instance, top-level ${c('@Exclude()')} finally runs — ${c('passwordHash')} and ${c('resetToken')} are stripped.`, 'xanh'),
      box('Why deny-lists fail open', `<b>1) Nested leak:</b> ${c('lop')} is still a plain object, so ${c('giangVienEmail')} leaks.<br><b>2) Future columns:</b> adding ${c('phone')} or ${c('dateOfBirth')} makes them public by default.`, 'do2')
    ),
  },

  /* 11 — Fix: Allow-list Response DTO */
  {
    t: 'The fix: allow-list response DTO + @SerializeOptions',
    body: flow([
      { t: 'ORM / Prisma', s: 'plain JS object', mau: '#336791' },
      { t: '@SerializeOptions', s: '{ type: UserResponse }', mau: '#e08a1e' },
      { t: 'ClassSerializer', s: '@Exclude + @Expose', mau: '#b85a2b' },
      { t: 'Safe JSON', s: '{ id, name, email }', mau: '#2f7d4f' },
    ], { h: 104, fs: 21 }) +
    runTs(
`@Exclude() class UserResponse {
  @Expose() id: number;  @Expose() name: string;  @Expose() email: string;
}
@Get('response')       r() { return plainToInstance(UserResponse, rowDb()); }
@Get('serialize-type') @SerializeOptions({ type: UserResponse }) s() { return rowDb(); }`,
`GET /users/response
  → 200 {"id":7,"name":"An","email":"an@edu.vn"}
GET /users/serialize-type
  → 200 {"id":7,"name":"An","email":"an@edu.vn"}`,
      { hl: [1, 5], hlOut: [2, 4] }
    ) +
    box('Fail closed by default', `Every new DB column stays private automatically. The DTO class also documents the contract for OpenAPI (Lesson 4.4).`, 'xanh'),
  },

  /* 12 — Comparison of all 5 routes */
  {
    t: 'Five ways to return a user — compared',
    giua: true,
    body: `<p style="font-size:21px;margin:0">All five routes return the exact same ${c('rowDb()')} through ${c('ClassSerializerInterceptor')} — only allow-list DTOs stay safe as the schema grows:</p>` +
    bang(
      ['Route', 'What it returns', 'passwordHash & token', 'lop.giangVienEmail', 'New DB columns'],
      [
        [c('/thang'), c('rowDb()'), '<span class="do">Leaked</span>', '<span class="do">Leaked</span>', '<span class="do">Leaked</span>'],
        [c('/entity-thuong'), c('rowDb() as UserEntity'), '<span class="do">Leaked</span>', '<span class="do">Leaked</span>', '<span class="do">Leaked</span>'],
        [c('/entity'), c('new UserEntity(rowDb())'), '<span class="xanh">Hidden</span>', '<span class="do">Leaked</span>', '<span class="do">Leaked (fail open)</span>'],
        [c('/response'), c('plainToInstance(…)'), '<span class="xanh">Hidden</span>', '<span class="xanh">Hidden</span>', '<span class="xanh">Hidden (fail closed)</span>'],
        [c('/serialize-type'), c('@SerializeOptions({ type })'), '<span class="xanh">Hidden</span>', '<span class="xanh">Hidden</span>', '<span class="xanh">Hidden (fail closed)</span>'],
      ],
      { crit: true, co: 18, hl: [4] }
    ) +
    two(
      box('Recommended default', `Use ${c('@SerializeOptions({ type: UserResponse })')} on controller routes with an allow-list DTO — zero manual mapping in the handler body.`, 'xanh'),
      box('Outside HTTP routes?', `Call ${c('plainToInstance(UserResponse, row)')} directly in services, queues, or WebSockets where ${c('ClassSerializerInterceptor')} does not run.`, 'lam')
    ),
  },

  /* 13 — Common traps: Wrong vs Right */
  {
    t: 'Common serialization traps',
    giua: true,
    body: vsd(
      `<ul style="font-size:20px;margin:0">
        <li><b>Casting plain rows:</b> ${c('return row as UserEntity;')} — erased by TypeScript, hides nothing</li>
        <li><b>Deny-list on entity:</b> forgetting one new column or nested relation leaks it immediately</li>
        <li><b>Un-typed nested field:</b> ${c('@Expose() lop: LopResponse;')} without ${c('@Type()')} lets the entire raw ${c('lop')} object pass through</li>
      </ul>`,
      `<ul style="font-size:20px;margin:0">
        <li><b>Class-level ${c('@Exclude()')}:</b> opt in to every safe field with ${c('@Expose()')}</li>
        <li><b>Convert plain rows:</b> ${c('@SerializeOptions({ type: UserResponse })')} or ${c('plainToInstance(…)')}</li>
        <li><b>Type nested DTOs:</b> add ${c('@Expose() @Type(() => LopResponse)')} so nested objects are allow-listed too</li>
      </ul>`
    ) +
    box('One rule to remember', `If a property is not explicitly marked ${c('@Expose()')} — and every nested object marked ${c('@Type()')} — it must never leave the server.`, 'lam'),
  },

  /* 14 — Real incident: Peloton May 2021 */
  {
    t: 'Real incident: Peloton API leak (May 2021)',
    giua: true,
    body: pelotonSvg() +
    two(
      box('OWASP API3:2023 — BOPLA', `<b>Broken Object Property Level Authorization</b>: returning properties the caller may not read, or accepting properties they may not write.`, 'do2'),
      box('The NestJS takeaway', `<b>Hiding a field in the UI is not access control.</b> The server decides per field — build one response DTO per audience (student, lecturer, admin).`, 'xanh')
    ),
  },

  /* 15 — Exercise prompt */
  {
    t: 'Exercise (20 min): detail response with nesting &amp; roles',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Build ${c('UserDetailResponse')} for two routes: ${c('GET /users/7')} (regular user) and ${c('GET /users/7/admin')} (admin).</p>` +
    two(
      steps([
        `Expose only ${c('id')} and ${c('name')} at top level (hide ${c('email')}, ${c('passwordHash')}).`,
        `Expose nested ${c('lop.ten')} <b>only</b> — never ${c('giangVienEmail')}.`,
        `Add a computed label ${c('nhan')}: ${c('"An (SE1801)"')}.`,
        `Show ${c('role')} <b>only</b> to the ${c("'admin'")} group.`,
      ]),
      cot(
        ts(`// Input returned by rowDb()
{
  id: 7, name: 'An', email: 'an@edu.vn',
  passwordHash: '$argon2id$…',
  role: 'STUDENT',
  lop: { id: 2, ten: 'SE1801',
         giangVienEmail: 'gv@fe.edu.vn' }
}`, { sm: true }),
        box('Hints', `• Nested class: ${c('@Type(() => LopResponse)')}<br>• Role view: ${c("@Expose({ groups: ['admin'] })")}<br>• Computed: ${c('@Expose() get nhan() { … }')}`, 'lam')
      )
    ) +
    box('Goal', `Both routes call ${c('return rowDb();')} with ${c('@SerializeOptions')}; only the admin route includes ${c('"role":"STUDENT"')}.`, 'xanh'),
  },

  /* 16 — Exercise solution + real output */
  {
    t: 'Solution: nested @Type, groups & computed getter',
    body: runTs(
`@Exclude() class LopResponse { @Expose() ten: string; }
@Exclude() class UserDetailResponse {
  @Expose() id: number;
  @Expose() name: string;
  @Expose() @Type(() => LopResponse) lop: LopResponse;    // nested allow-list!
  @Expose({ groups: ['admin'] }) role: string;            // admin group only
  @Expose() get nhan() { return \`\${this.name} (\${this.lop?.ten})\`; }
}
@Get('7')       @SerializeOptions({ type: UserDetailResponse }) a() { return rowDb(); }
@Get('7/admin') @SerializeOptions({ type: UserDetailResponse, groups: ['admin'] }) b() { return rowDb(); }`,
`GET /users/7
  → 200 {"id":7,"name":"An","lop":{"ten":"SE1801"},"nhan":"An (SE1801)"}
GET /users/7/admin
  → 200 {"id":7,"name":"An","lop":{"ten":"SE1801"},"role":"STUDENT","nhan":"An (SE1801)"}`,
      { hl: [5, 6, 7], hlOut: [2, 4] }
    ) +
    box('When to split DTOs', `Missing ${c('@Type(() => LopResponse)')} leaks all of ${c('lop')}. ${c('groups')} fits 1–2 extra fields; if audiences differ a lot, separate DTOs are clearer.`, 'xanh'),
  },

  /* 17 — On the job */
  {
    t: 'On the job: three layers that stop response leaks',
    giua: true,
    body: `<p style="font-size:22px;margin:0">Treat response shapes as a <b>security boundary</b> enforced at code review, runtime, and CI:</p>` +
    layers([
      { t: '1. Code review', s: 'no raw ORM returns', mau: '#336791', ben: 'Flag controllers returning raw repo rows' },
      { t: '2. Response DTO', s: 'allow-list per audience', mau: '#e08a1e', ben: '@SerializeOptions({ type }) — fail closed' },
      { t: '3. E2E key-list test', s: 'exact Object.keys()', mau: '#2f7d4f', ben: 'Catches new DB columns leaking (Lab 4.5)' },
    ], { bh: 72, gap: 26, fs: 22, mui: ['enforced by', 'verified by'] }) +
    box('First place testers look', `Security testers at acceptance and bug-bounty hunters open the browser’s <b>Network tab</b> first: <i>“What does the API return that the screen hides?”</i>`, 'do2'),
  },

  /* 18 — Key terms */
  {
    t: 'Key terms',
    giua: true,
    body: bang(
      ['Term', 'Meaning'],
      [
        [kw('PartialType / PickType / OmitType'), 'Derive input DTOs from one source class while keeping validation rules (and OpenAPI docs in the swagger package).'],
        [kw('ClassSerializerInterceptor'), `Runs ${c('instanceToPlain')} on handler responses; only applies decorators to real class instances.`],
        [kw('@Exclude / @Expose'), `Hide or show a property; ${c('@Exclude()')} on the class + ${c('@Expose()')} per field creates an allow-list.`],
        [kw('@SerializeOptions({ type })'), 'Converts plain return objects into the given response DTO class before serializing.'],
        [kw('OWASP API3:2023'), 'Broken Object Property Level Authorization — exposing or accepting fields the caller may not see or set.'],
      ],
      { crit: true, co: 20 }
    ) +
    box('Chapter 4 arc', '4.1–4.2 validated inputs · <b>4.3 derives DTOs &amp; locks outputs</b> · 4.4 generates OpenAPI · 4.5 tests exact response keys.', 'lam'),
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why does returning ${c('rowDb() as UserEntity')} still leak ${c('passwordHash')} even with ${c('@Exclude()')} and ${c('ClassSerializerInterceptor')}?</li>
  <li>What happens if you write ${c('@Expose() lop: LopResponse')} without ${c('@Type(() => LopResponse)')}?</li>
  <li>Why is a response DTO (allow-list) safer than ${c('@Exclude()')} on an entity (deny-list)?</li>
</ol>
${box('Answers', `<b>1)</b> TypeScript casts are erased at compile time; the ORM row stays a plain object, so ${c('instanceToPlain')} ignores ${c('@Exclude()')}. <b>2)</b> ${c('lop')} stays a plain object and leaks every nested field (like ${c('giangVienEmail')}). <b>3)</b> Allow-lists fail closed: any new DB column stays private until explicitly ${c('@Expose()')}d.`, 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary &amp; next lesson',
    to: true,
    giua: true,
    body: `<ul>
  <li>Write ${c('CreateUserDto')} once; derive update &amp; login DTOs with <b>mapped types</b>.</li>
  <li>${c('@Exclude()')} on an entity does <b>nothing</b> on plain ORM objects — casts don’t help.</li>
  <li>Deny-lists fail open on new columns &amp; nested objects; use an <b>allow-list response DTO</b>.</li>
  <li>Use ${c('@SerializeOptions({ type })')} + ${c('@Type()')} for nested objects; one DTO per audience.</li>
  <li><b>Hidden in the UI ≠ protected</b>: the server decides per field (Peloton 2021 · API3:2023).</li>
</ul>
${box('Next up', '<b>Lesson 4.4 — OpenAPI / Swagger</b>: switch mapped types to <code class="i">@nestjs/swagger</code> and turn your response DTOs into live API docs. (See also: API Design 6.3 — OWASP API Top 10 &amp; TypeScript 13.3 — Zod schemas.)', 'lam')}`,
  },
]);
