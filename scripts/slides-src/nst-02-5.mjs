/**
 * nst-02-5 — NestJS · Chapter 2 · Lesson 2.5 "Dynamic modules: forRoot, forFeature, register and ConfigurableModuleBuilder" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.5 — A module that takes arguments).
 * Mã và output lấy nguyên từ bài web (Node 22 · Nest 12); địa chỉ email mẫu trong Thí nghiệm 2 cắt gọn bằng `…` theo ràng buộc.
 */
import { lamDeck, ts, runTs, bang, two, box, steps, icards, iconSvg, hub, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-02-5',
  code: 'NEST 2.5',
  title: 'Dynamic modules: forRoot, forFeature, register & Builder',
  sub: 'register · forRoot · forFeature · …Async · ConfigurableModuleBuilder',
};

/* SVG 1: Ví dụ đời thường — một bản vẽ StorageModule, hai tủ cấu hình khác nhau. */
const lockersSvg = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="m-lock" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="14" y="42" width="300" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="164" y="80" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">StorageModule</text>
  <text x="164" y="108" text-anchor="middle" font-size="18" fill="#555">one reusable blueprint</text>
  <rect x="42" y="128" width="244" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="164" y="153" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">knob 1: thuMuc (folder)</text>
  <rect x="42" y="178" width="244" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="164" y="203" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">knob 2: toiDaMB (cap)</text>

  <path d="M318,112 L420,70" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lock)"/>
  <text x="364" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">opts A</text>
  <path d="M318,168 L420,210" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lock)"/>
  <text x="364" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">opts B</text>

  <rect x="430" y="12" width="666" height="114" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="454" y="34" width="66" height="70" rx="8" fill="#e08a1e" fill-opacity=".2" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="487" cy="60" r="11" fill="none" stroke="#b85a2b" stroke-width="2.5"/>
  <path d="M469,92 C472,78 502,78 505,92" fill="none" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="544" y="46" font-size="22" font-weight="800" fill="#b85a2b">AvatarModule — small locker</text>
  <text x="544" y="76" font-size="17" font-family="Menlo,monospace" fill="#333">thuMuc: '/data/avatar' · toiDaMB: 2</text>
  <text x="544" y="106" font-size="17" fill="#555">1 MB avatar ✓   ·   9 MB photo ✗ (rejected)</text>

  <rect x="430" y="148" width="666" height="120" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="448" y="164" width="78" height="88" rx="8" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="464" y1="186" x2="510" y2="186" stroke="#1f6b40" stroke-width="3"/>
  <line x1="464" y1="204" x2="510" y2="204" stroke="#1f6b40" stroke-width="3"/>
  <line x1="464" y1="222" x2="498" y2="222" stroke="#1f6b40" stroke-width="3"/>
  <text x="544" y="186" font-size="22" font-weight="800" fill="#1f6b40">ReportModule — large vault</text>
  <text x="544" y="216" font-size="17" font-family="Menlo,monospace" fill="#333">thuMuc: '/data/bao-cao' · toiDaMB: 50</text>
  <text x="544" y="248" font-size="17" fill="#555">9 MB PDF report ✓   (same class, different options)</text>
</svg>`;

/* SVG 2: Static @Module({}) + DynamicModule object được Nest gộp lúc chạy. */
const mergeSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="m-mrg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="12" y="12" width="336" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="180" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Static metadata</text>
  <text x="180" y="72" text-anchor="middle" font-size="18" font-family="Menlo,monospace" fill="#333">@Module({})</text>
  <text x="180" y="96" text-anchor="middle" font-size="16" fill="#666">fixed at compile time</text>

  <rect x="12" y="126" width="336" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="180" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">DynamicModule object</text>
  <text x="30" y="186" font-size="16" font-family="Menlo,monospace" fill="#333">{ module: StorageModule,</text>
  <text x="46" y="210" font-size="16" font-family="Menlo,monospace" fill="#333">providers: [opts, Svc],</text>
  <text x="46" y="234" font-size="16" font-family="Menlo,monospace" fill="#333">exports: [Svc] }</text>

  <path d="M352,60 L422,112" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-mrg)"/>
  <path d="M352,188 L422,146" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-mrg)"/>

  <rect x="428" y="66" width="234" height="128" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="545" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Nest merges</text>
  <text x="545" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">at runtime</text>
  <text x="545" y="170" text-anchor="middle" font-size="17" fill="#555">static + dynamic</text>

  <line x1="666" y1="130" x2="734" y2="130" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-mrg)"/>

  <rect x="742" y="42" width="356" height="176" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="920" y="78" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">DI Container</text>
  <text x="764" y="114" font-size="17" font-weight="700" fill="#333">Registers providers:</text>
  <text x="764" y="142" font-size="16" font-family="Menlo,monospace" fill="#245077">• Symbol(STORAGE_OPTIONS)</text>
  <text x="764" y="168" font-size="16" font-family="Menlo,monospace" fill="#245077">• StorageService</text>
  <text x="764" y="200" font-size="17" font-weight="700" fill="#1f6b40">Exports: StorageService</text>
</svg>`;

/* SVG 3: Hai lần gọi register() tạo hai thực thể StorageService tách biệt. */
const isolationSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs><marker id="m-iso" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="375" y="6" width="360" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="37" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">AppModule</text>

  <path d="M460,52 L260,86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-iso)"/>
  <path d="M650,52 L850,86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-iso)"/>

  <rect x="12" y="92" width="470" height="214" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="247" y="124" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">AvatarModule</text>
  <rect x="30" y="138" width="434" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="247" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">StorageModule.register({ toiDaMB: 2 })</text>
  <text x="247" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">OPTIONS → '/data/avatar', 2 MB</text>
  <text x="247" y="216" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">StorageService #1</text>
  <text x="247" y="286" text-anchor="middle" font-size="19" font-weight="700" fill="#333">AvatarService receives instance #1</text>
  <line x1="247" y1="230" x2="247" y2="258" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-iso)"/>

  <rect x="628" y="92" width="470" height="214" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="863" y="124" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">ReportModule</text>
  <rect x="646" y="138" width="434" height="92" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="863" y="164" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">StorageModule.register({ toiDaMB: 50 })</text>
  <text x="863" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">OPTIONS → '/data/bao-cao', 50 MB</text>
  <text x="863" y="216" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">StorageService #2</text>
  <text x="863" y="286" text-anchor="middle" font-size="19" font-weight="700" fill="#333">ReportService receives instance #2</text>
  <line x1="863" y1="230" x2="863" y2="258" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-iso)"/>

  <rect x="491" y="172" width="128" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="196" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="800" fill="#245077">a.s !== r.s</text>
  <text x="555" y="218" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">true</text>
</svg>`;

/* SVG 4: Cây quyết định chọn mẫu register / forRoot / forFeature. */
const choosePatternSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs><marker id="m-pick" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="102" width="256" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="138" y="142" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">How is the module</text>
  <text x="138" y="170" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">configured?</text>

  <path d="M266,128 L334,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pick)"/>
  <path d="M266,150 L334,150" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pick)"/>
  <path d="M266,172 L334,252" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-pick)"/>

  <rect x="340" y="10" width="350" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="515" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">register(options)</text>
  <text x="515" y="68" text-anchor="middle" font-size="17" fill="#555">fresh config on every import</text>

  <rect x="340" y="112" width="350" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="515" y="144" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">forRoot(options)</text>
  <text x="515" y="170" text-anchor="middle" font-size="17" fill="#555">configured once at AppModule</text>

  <rect x="340" y="214" width="350" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="515" y="246" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">forRoot + forFeature</text>
  <text x="515" y="272" text-anchor="middle" font-size="17" fill="#555">shared root + per-feature slices</text>

  <g font-size="19">
    <text x="716" y="40" font-weight="800" fill="#245077">HttpModule, StorageModule</text>
    <text x="716" y="68" fill="#555">different limits or timeouts per caller</text>
    <text x="716" y="142" font-weight="800" fill="#1f6b40">ConfigModule, MailModule</text>
    <text x="716" y="170" fill="#555">often global: true — shared app-wide</text>
    <text x="716" y="244" font-weight="800" fill="#b85a2b">TypeOrmModule, BullModule</text>
    <text x="716" y="272" fill="#555">1 connection + 1 token per entity/queue</text>
  </g>
</svg>`;

/* SVG 5: Luồng khởi động của forRootAsync + fail-fast khi thiếu biến môi trường. */
const asyncFlowSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="m-asy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-err" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="18" width="232" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">imports: [EnvModule]</text>
  <text x="126" y="84" text-anchor="middle" font-size="16" fill="#555">brings EnvService</text>
  <text x="126" y="106" text-anchor="middle" font-size="16" fill="#555">into factory scope</text>

  <line x1="244" y1="71" x2="286" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-asy)"/>

  <rect x="292" y="18" width="256" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="420" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">useFactory(env)</text>
  <text x="420" y="82" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">inject: [EnvService]</text>
  <text x="420" y="106" text-anchor="middle" font-size="16" fill="#555">reads &amp; checks SMTP env</text>

  <line x1="550" y1="71" x2="594" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-asy)"/>
  <text x="572" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ok</text>

  <rect x="600" y="18" width="228" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="714" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">OPTIONS_TOKEN</text>
  <text x="714" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{ host, port, from }</text>
  <text x="714" y="106" text-anchor="middle" font-size="16" fill="#555">provided into DI</text>

  <line x1="830" y1="71" x2="870" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-asy)"/>

  <rect x="876" y="18" width="224" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="988" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">MailService</text>
  <text x="988" y="84" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">isGlobal: true</text>
  <text x="988" y="106" text-anchor="middle" font-size="16" fill="#555">→ SignupService</text>

  <line x1="420" y1="126" x2="420" y2="184" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-err)"/>
  <text x="434" y="162" font-size="17" font-weight="800" fill="#c0392b">missing host/port → throw Error</text>

  <rect x="190" y="192" width="730" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="228" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Application refuses to start — caught at deploy time</text>
  <text x="555" y="262" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">✗ thiếu SMTP_HOST/SMTP_PORT — từ chối khởi động</text>
</svg>`;

/* SVG 6: Cặp forRoot (toàn cục) + forFeature (theo tính năng) trong bài thực hành. */
const forRootFeatureSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="m-frf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="145" y="8" width="820" height="94" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">AppModule → StorageModule.forRoot({ goc: '/data', toiDaMB: 20 })</text>
  <text x="555" y="76" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">global: true  ·  exports: [ Symbol(STORAGE_GOC) ]</text>

  <path d="M400,104 L285,150" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-frf)"/>
  <text x="235" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">inject: [GOC]</text>
  <path d="M710,104 L825,150" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-frf)"/>
  <text x="875" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">inject: [GOC]</text>

  <rect x="20" y="156" width="510" height="114" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="275" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">AvatarModule</text>
  <text x="275" y="216" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">StorageModule.forFeature('avatar')</text>
  <text x="275" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">'KHO_avatar' → Kho('/data/avatar', 20)</text>

  <rect x="580" y="156" width="510" height="114" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">ReportModule</text>
  <text x="835" y="216" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">StorageModule.forFeature('bao-cao')</text>
  <text x="835" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">'KHO_bao-cao' → Kho('/data/bao-cao', 20)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 2 — Modules and the DI', bai: '2.5' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Dynamic modules:<br>forRoot, forFeature,<br>register &amp; Builder',
    sub: 'A module that takes arguments —<br>build one by hand, then let Nest generate it.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${steps([
      `Demystify ${c('forRoot()')} and ${c('registerAsync()')} — static methods returning plain objects`,
      `Build ${c('StorageModule.register(opts)')} by hand: two configs → two instances`,
      `Read any library via <b>register / forRoot / forFeature / …Async</b>`,
      `Generate boilerplate with ${c('ConfigurableModuleBuilder')} &amp; fail-fast ${c('forRootAsync')}`,
      `Combine <b>forRoot + forFeature</b> — the exact shape behind ${c('TypeOrmModule')}`,
    ])}
${two(
  box('🔁 Coming from Spring Boot?', `${c('@ConfigurationProperties')} ≈ the typed options object passed to ${c('forRoot(options)')}. Both keep config strongly typed and validated at startup.`, 'lam'),
  box('🧭 How this lesson flows', `Build ${c('register()')} by hand first to see the plain object, decode ecosystem names, then switch to ${c('ConfigurableModuleBuilder')} &amp; ${c('forRoot + forFeature')}.`, 'xanh'),
)}`,
  },

  /* 3 · Everyday analogy */
  {
    t: 'Everyday example first: one blueprint, two setups',
    body: `${lockersSvg()}
<p style="font-size:22px;margin:0">A static ${c('@Module({...})')} wires fixed providers once. A <b>dynamic module</b> accepts arguments so the same blueprint produces customized setups for each feature.</p>
${two(
  box('You have seen them already', `${c('ConfigModule.forRoot()')}, ${c('TypeOrmModule.forFeature([Room])')}, ${c('JwtModule.registerAsync({…})')}.`, 'lam'),
  box('No magic inside', 'Each is just a <b>static method</b> that takes your options and returns a plain JS object.', 'xanh'),
)}`,
  },

  /* 4 · Core mental model */
  {
    t: 'The secret: a DynamicModule is a plain object',
    body: `${mergeSvg()}
<ul style="font-size:22px">
<li>A ${c('DynamicModule')} has the <b>exact same fields</b> as ${c('@Module')}: ${c('module')}, ${c('providers')}, ${c('exports')}, ${c('imports')}, plus optional ${c('global')}.</li>
<li>Options travel into DI as a ${c('useValue')} provider under a ${c('Symbol')} token — lesson 2.2’s recipe ②/③.</li>
<li>Nest merges the returned object with the static ${c('@Module({})')} decorator before resolving dependencies.</li>
</ul>`,
  },

  /* 5 · Experiment 1 (1/2) — register() by hand */
  {
    t: 'Experiment 1 (1/2): register() by hand',
    body: `${ts(`export interface StorageOptions { thuMuc: string; toiDaMB: number }
const STORAGE_OPTIONS = Symbol('STORAGE_OPTIONS');
@Injectable() export class StorageService {
  constructor(@Inject(STORAGE_OPTIONS) private readonly o: StorageOptions) {}
  luu(ten: string, mb: number) {
    return mb > this.o.toiDaMB ? \`✗ \${ten}: \${mb} MB > \${this.o.toiDaMB} MB\` : \`✓ \${this.o.thuMuc}/\${ten}\`;
  }
}
@Module({}) export class StorageModule {
  static register(o: StorageOptions): DynamicModule {
    return { module: StorageModule, exports: [StorageService],
      providers: [{ provide: STORAGE_OPTIONS, useValue: o }, StorageService] };
  }
}`, { sm: true, hl: [2, 10, 11, 12] })}
${two(
  box('Options via Symbol token', `${c('STORAGE_OPTIONS')} avoids string collisions and lets ${c('useValue')} deliver the options object to ${c('StorageService')}.`, 'lam'),
  box('Plain DynamicModule return', `${c('module')} names the owning class; ${c('providers')} wires options + service; ${c('exports')} exposes the service to callers.`, 'xanh'),
)}`,
  },

  /* 6 · Experiment 1 (2/2) — two configs, two instances + real output */
  {
    t: 'Experiment 1 (2/2): two configs, two instances',
    body: `${runTs(`@Injectable() class AvatarService { constructor(readonly s: StorageService) {} }
@Module({ imports: [StorageModule.register({ thuMuc: '/data/avatar', toiDaMB: 2 })],
  providers: [AvatarService] }) class AvatarModule {}
@Injectable() class ReportService { constructor(readonly s: StorageService) {} }
@Module({ imports: [StorageModule.register({ thuMuc: '/data/bao-cao', toiDaMB: 50 })],
  providers: [ReportService] }) class ReportModule {}
@Module({ imports: [AvatarModule, ReportModule] }) class AppModule {}
const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
const a = app.get(AvatarService), r = app.get(ReportService);
console.log(a.s.luu('cuong.png', 1), '|', a.s.luu('cuong-4k.png', 9)); // … + r.s.luu, a.s !== r.s`, `✓ /data/avatar/cuong.png | ✗ cuong-4k.png: 9 MB > 2 MB
✓ /data/bao-cao/hk6.pdf
hai StorageService khác nhau: true
DynamicModule chỉ là object: {"module":"StorageModule",
  "providers":["Symbol(STORAGE_OPTIONS)","StorageService"],"exports":["StorageService"]}`, { sm: true, hl: [2, 5], hlOut: [1, 3] })}
${box('Proof from real output', `${c('a.s !== r.s')} is <b>true</b>: 9 MB fails in Avatar (2 MB cap) but succeeds in Report (50 MB cap).`, 'xanh')}`,
  },

  /* 7 · Isolation diagram */
  {
    t: 'How Nest isolates two register() calls',
    body: `${isolationSvg()}
${box('Same class, separate DI scopes', `Because ${c('AvatarModule')} and ${c('ReportModule')} call ${c('register()')} with different options, Nest registers two distinct dynamic modules and builds two independent ${c('StorageService')} instances.`, 'xanh')}`,
  },

  /* 8 · Naming conventions table */
  {
    t: 'Naming conventions: read any NestJS library',
    body: `${bang(
      ['Method', 'Intent', 'Scope', 'Real-world examples'],
      [
        [c('register(o)'), 'Fresh config on every import', 'Local to importing module', `${c('HttpModule.register({ timeout })')}`],
        [c('forRoot(o)'), 'Configure once at the app root', `Often ${c('global: true')}`, `${c('ConfigModule.forRoot()')}, ${c('TypeOrmModule.forRoot()')}`],
        [c('forFeature(x)'), 'Feature asks for its own slice', 'Local to feature module', `${c('TypeOrmModule.forFeature([Room])')}, ${c('BullModule.registerQueue')}`],
        [c('…Async(o)'), 'Compute options from another provider', `Uses ${c('useFactory')} + ${c('inject')}`, `${c('JwtModule.registerAsync({ useFactory, inject, imports })')}`],
      ],
      { crit: true, co: 20 },
    )}
${two(
  box('Conventions, not syntax', `Nest does <b>not</b> special-case these names — any static method returning a ${c('DynamicModule')} works. Names tell humans how to use it.`, 'lam'),
  box('Async pairs with all three', `${c('registerAsync')}, ${c('forRootAsync')}, and ${c('forFeatureAsync')} all pull settings from providers like ${c('ConfigService')}.`, 'xanh'),
)}`,
  },

  /* 9 · Decision tree */
  {
    t: 'Choosing the right pattern',
    body: `${choosePatternSvg()}
${box('Need env vars or ConfigService?', `Add the <b>…Async</b> variant (${c('forRootAsync')} / ${c('registerAsync')}) whenever options come from another provider or async I/O instead of a hardcoded object.`, 'lam')}`,
  },

  /* 10 · ConfigurableModuleBuilder hub */
  {
    t: 'Let ConfigurableModuleBuilder write it for you',
    body: `${hub(['Module', 'Builder'], [
      { t: 'forRoot(opts)', s: 'named via setClassMethodName', mau: '#336791' },
      { t: 'forRootAsync(opts)', s: 'useFactory, inject, imports', mau: '#2f7d4f' },
      { t: 'MODULE_OPTIONS_TOKEN', s: 'auto-generated injection token', mau: '#e08a1e' },
      { t: 'OPTIONS_TYPE', s: 'typed sync & async options', mau: '#336791' },
      { t: 'setExtras({ isGlobal })', s: 'extra flags for DynamicModule', mau: '#b85a2b' },
    ], { w: 1110, h: 388, bw: 316, bh: 72, fs: 20 })}
${box('Why use the builder?', 'Hand-writing sync + async methods, factory typing, and tokens is repetitive boilerplate. The builder generates all of it in 5 lines.', 'xanh')}`,
  },

  /* 11 · Experiment 2 (1/2) — MailModule with builder */
  {
    t: 'Experiment 2 (1/2): MailModule with the builder',
    body: `${ts(`export interface MailOptions { host: string; port: number; from: string }
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<MailOptions>()
    .setClassMethodName('forRoot')
    .setExtras({ isGlobal: false }, (def, extras) => ({ ...def, global: extras.isGlobal }))
    .build();

@Injectable() export class MailService {
  constructor(@Inject(MODULE_OPTIONS_TOKEN) private readonly o: MailOptions) {}
  gui(to: string) { return \`gửi \${to} qua \${this.o.host}:\${this.o.port} từ \${this.o.from}\`; }
}
@Module({ providers: [MailService], exports: [MailService] })
export class MailModule extends ConfigurableModuleClass {}`, { sm: true, hl: [4, 5, 13] })}
${two(
  box('Zero static methods written', `Extending ${c('ConfigurableModuleClass')} gives ${c('forRoot')} &amp; ${c('forRootAsync')}; ${c('.build()')} also exports ${c('OPTIONS_TYPE')} &amp; ${c('ASYNC_OPTIONS_TYPE')}.`, 'xanh'),
  box('What setExtras() does', `Adds ${c('isGlobal')} outside ${c('MailOptions')} and applies it directly to the module definition’s ${c('global')} flag.`, 'lam'),
)}`,
  },

  /* 12 · Experiment 2 (2/2) — forRootAsync + real output */
  {
    t: 'Experiment 2 (2/2): forRootAsync & fail-fast boot',
    body: `${runTs(`@Module({ providers: [SignupService] }) class SignupModule {} // no MailModule import!
@Module({ imports: [MailModule.forRootAsync({
  isGlobal: true, imports: [EnvModule], inject: [EnvService],
  useFactory: async (env: EnvService) => {
    const port = Number(env.get('SMTP_PORT'));
    if (!env.get('SMTP_HOST') || !port)
      throw new Error('thiếu SMTP_HOST/SMTP_PORT — từ chối khởi động');
    return { host: env.get('SMTP_HOST')!, port, from: 'no-reply@…' };
  },
}), SignupModule] }) class AppModule {}`, `# Both SMTP_HOST and SMTP_PORT set:
gửi sv@… qua mail.lab:2525 từ no-reply@…
các phương thức tĩnh được sinh: [ 'forRoot', 'forRootAsync' ]
# Missing env vars:
✗ thiếu SMTP_HOST/SMTP_PORT — từ chối khởi động`, { sm: true, hl: [3, 6, 7], hlOut: [2, 5] })}
${box('Global + fail-fast in action', `${c('SignupModule')} never imported ${c('MailModule')} (thanks to ${c('isGlobal: true')}); missing env vars abort boot immediately.`, 'xanh')}`,
  },

  /* 13 · How forRootAsync wires dependencies at boot */
  {
    t: 'How forRootAsync wires options at boot',
    body: `${asyncFlowSvg()}
${two(
  box('Fail fast at deploy time', 'A boot failure on missing SMTP config beats a “password reset email never arrives” ticket two days later. (Chapter 5 adds schema validation.)', 'do2'),
  box('Same shape as useFactory', `${c('forRootAsync')} takes lesson 2.2’s ${c('useFactory')} + ${c('inject')}, plus ${c('imports')} — the modules exporting what the factory injects.`, 'lam'),
)}`,
  },

  /* 14 · Common traps (vsd) */
  {
    t: 'Common traps with dynamic modules',
    body: `${vsd(
      `${ts(`MailModule.forRootAsync({
  // 1. Missing imports: [EnvModule]!
  inject: [EnvService],
  useFactory: (env: EnvService) => ({
    // 2. Hiding missing config!
    host: env.get('SMTP_HOST') ?? '',
    port: Number(env.get('SMTP_PORT')) || 0,
    from: 'no-reply@…',
  }),
})`, { sm: true, hl: [2, 6] })}<p style="font-size:18px;margin:8px 0 0">DI fails to resolve ${c('EnvService')}; fallback empty strings let a broken app boot silently.</p>`,
      `${ts(`MailModule.forRootAsync({
  isGlobal: true,
  imports: [EnvModule],
  inject: [EnvService],
  useFactory: (env: EnvService) => {
    const host = env.get('SMTP_HOST');
    const port = Number(env.get('SMTP_PORT'));
    if (!host || !port) throw new Error('...');
    return { host, port, from: 'no-reply@…' };
  },
})`, { sm: true, hl: [3, 8] })}<p style="font-size:18px;margin:8px 0 0">${c('imports')} exposes ${c('EnvService')}; throwing stops a bad deploy before traffic arrives.</p>`,
      '✗ Two classic traps',
      '✓ Import dependencies & fail fast',
    )}
${box('Hand-written DynamicModule checklist', `Never omit ${c('module')} (the owning class), put options + service in ${c('providers')}, and list public tokens in ${c('exports')}.`, 'lam')}`,
  },

  /* 15 · Practice brief + diagram */
  {
    t: 'Practice: forRoot + forFeature on StorageModule',
    body: `<p style="font-size:21px;margin:0">Give ${c('StorageModule')} a pair: ${c("forRoot({ goc: '/data', toiDaMB: 20 })")} once in ${c('AppModule')} (global), and ${c("forFeature('avatar')")} in a feature module providing a ${c('Kho')} at ${c('/data/avatar')} under its own token.</p>
${forRootFeatureSvg()}
${box('Recognize this architecture?', `This is the exact shape of <b>${c('TypeOrmModule')}</b>: ${c('forRoot')} registers one global connection; each ${c('forFeature([Entity])')} creates a scoped repository token.`, 'lam')}`,
  },

  /* 16 · Practice solution + real output */
  {
    t: 'Practice solution & real output',
    body: `${runTs(`const GOC = Symbol('STORAGE_GOC');
export const tokenKho = (ten: string) => \`KHO_\${ten}\`;
class Kho { constructor(readonly duong: string, readonly toiDaMB: number) {} }
@Module({}) export class StorageModule {
  static forRoot(o: { goc: string; toiDaMB: number }): DynamicModule {
    return { module: StorageModule, global: true,
      providers: [{ provide: GOC, useValue: o }], exports: [GOC] };
  }
  static forFeature(ten: string): DynamicModule {
    const p = { provide: tokenKho(ten), inject: [GOC],
      useFactory: (g: { goc: string; toiDaMB: number }) => new Kho(\`\${g.goc}/\${ten}\`, g.toiDaMB) };
    return { module: StorageModule, providers: [p], exports: [p] };
  }
}`, `avatar  → Kho { duong: '/data/avatar', toiDaMB: 20 }
bao-cao → Kho { duong: '/data/bao-cao', toiDaMB: 20 }`, { sm: true, hl: [6, 10, 11], hlOut: [1, 2] })}
${box('', `<b>Key idea:</b> ${c('forRoot')} exports only ${c('GOC')} globally; each ${c('forFeature')} derives a provider via ${c('useFactory')} + ${c('tokenKho(ten)')}.`, 'xanh')}`,
  },

  /* 17 · Key terms + On the job */
  {
    t: 'Key terms & on the job',
    body: `${icards([
      [
        iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#336791'),
        'DynamicModule',
        `Plain object ${c('{ module, providers, exports, imports, global }')} returned by a static method.`,
      ],
      [
        iconSvg('<circle cx="12" cy="5" r="3"/><path d="M12 8v5"/><path d="M12 13L5 19"/><path d="M12 13l7 6"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>', '#2f7d4f'),
        'forRoot / forFeature',
        'Configure shared setup once at the root / request a feature’s own scoped slice.',
      ],
      [
        iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e'),
        '…Async',
        `Options computed by a factory (${c('useFactory')}) that injects other providers like ${c('ConfigService')}.`,
      ],
      [
        iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5L18 10"/>', '#b85a2b'),
        'MODULE_OPTIONS_TOKEN',
        `Injection token generated by ${c('ConfigurableModuleBuilder')} for the options object.`,
      ],
    ], 2, { fs: 19 })}
${box('💼 On the job', `At a company, home-made dynamic modules are usually the team’s <b>shared monorepo library</b> (internal HTTP client, mail module, S3 storage — Chapter 5). The author needs this whole lesson; consumers only need to read ${c('forRootAsync')} in ${c('AppModule')} and trace startup errors back to the factory.`, 'lam')}`,
  },

  /* 18 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did calling ${c('StorageModule.register()')} in ${c('AvatarModule')} and ${c('ReportModule')} produce <b>two different</b> ${c('StorageService')} instances?</li>
<li>What is the difference between ${c('register')}, ${c('forRoot')}, and ${c('forFeature')} — and when do you need ${c('…Async')}?</li>
<li>Why should a ${c('forRootAsync')} factory <b>throw</b> on missing env vars instead of falling back to empty defaults?</li>
</ol>
${box('Answers', `1) Different options create distinct dynamic modules, each with its own ${c('useValue')} token and service instance. 2) ${c('register')} = per-import config; ${c('forRoot')} = once at root (often global); ${c('forFeature')} = feature slice; ${c('…Async')} = inject another provider like ${c('ConfigService')}. 3) Failing fast catches misconfiguration at deploy time instead of breaking silently in production.`, 'xanh')}`,
  },

  /* 19 · Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>A <b>dynamic module</b> is a static method returning the same fields as ${c('@Module')}</li>
<li>${c('register')}: per-import config · ${c('forRoot')}: once, often global · ${c('forFeature')}: a feature’s slice</li>
<li>${c('ConfigurableModuleBuilder')} generates sync/async methods, ${c('MODULE_OPTIONS_TOKEN')}, and ${c('setExtras')}</li>
<li><b>Throw inside the options factory</b> to refuse to start on missing or invalid config</li>
<li>Next: finish Chapter 2 DI fundamentals — and see schema-validated ${c('ConfigModule.forRoot()')} in <b>Chapter 5</b></li>
</ul>
${box('Official docs', 'NestJS Dynamic Modules — <b>docs.nestjs.com/fundamentals/dynamic-modules</b> · Configuration — <b>docs.nestjs.com/techniques/configuration</b>', 'lam')}`,
  },
]);
