/**
 * nst-04-4 — NestJS · Chapter 4 · Lesson 4.4 "OpenAPI with @nestjs/swagger: CLI plugin, decorators, auth, versioning" (slide EN).
 * Nguồn: ngu-canh/bai-web.html (Nest 12 + @nestjs/swagger 12.1.2 + openapi-typescript 7.13.0).
 */
import { lamDeck, ts, json, term, bang, two, cot, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-04-4',
  code: 'NEST 4.4',
  title: 'OpenAPI with @nestjs/swagger',
  sub: 'CLI plugin · decorators · auth · versioning',
};

/* Icon SVG nét mảnh dùng cho icards */
const icTag = (m = '#336791') => iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>', m, 36);
const icDoc = (m = '#e08a1e') => iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', m, 36);
const icVer = (m = '#2f7d4f') => iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6"/><path d="M18 9a9 9 0 0 1-9 9"/>', m, 36);
const icGlobe = (m = '#336791') => iconSvg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', m, 36);
const icCode = (m = '#e08a1e') => iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', m, 36);
const icFile = (m = '#2f7d4f') => iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/>', m, 36);
const icHash = (m = '#c0392b') => iconSvg('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', m, 36);
const icClock = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', m, 36);
const icLayers = (m = '#2f7d4f') => iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', m, 36);
const icShield = (m = '#2f7d4f') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', m, 36);
const icEyeOff = (m = '#e08a1e') => iconSvg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>', m, 36);
const icList = (m = '#336791') => iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>', m, 36);

/* SVG #1 — Slide 3: Thực đơn viết tay vs thực đơn in từ hệ thống công thức của bếp */
const menuAnalogy = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="mMenu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="8" y="8" width="474" height="274" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="245" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Hand-written Menu (= Word Doc)</text>
  <rect x="38" y="60" width="414" height="142" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="58" y="96" font-size="18" fill="#555" font-family="Menlo,monospace">Spring rolls .... 30k</text>
  <line x1="250" y1="90" x2="288" y2="90" stroke="#c0392b" stroke-width="3"/>
  <text x="300" y="96" font-size="17" font-weight="800" fill="#c0392b">now 35k!</text>
  <text x="58" y="134" font-size="17" fill="#a52a1d">Allergens: not listed</text>
  <text x="58" y="172" font-size="17" fill="#a52a1d">Delivery app: typed by hand</text>
  <text x="245" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Kitchen changes → menu lies tomorrow</text>
  <text x="245" y="264" text-anchor="middle" font-size="16" fill="#777">Manual docs drift the day after they are written</text>

  <circle cx="518" cy="145" r="24" fill="#e08a1e"/>
  <text x="518" y="151" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">VS</text>

  <rect x="554" y="8" width="548" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="828" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Printed from Recipe System (= OpenAPI)</text>
  <rect x="594" y="60" width="468" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="828" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Kitchen Recipes (= DTOs + Controllers)</text>
  <text x="828" y="114" text-anchor="middle" font-size="16" fill="#555">prices · rules · allergens (= class-validator + JSDoc)</text>
  <line x1="698" y1="126" x2="698" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mMenu)"/>
  <line x1="958" y1="126" x2="958" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mMenu)"/>
  <rect x="580" y="168" width="236" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="698" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Printed Menu</text>
  <text x="698" y="224" text-anchor="middle" font-size="16" fill="#555">interactive /docs UI</text>
  <rect x="840" y="168" width="236" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="958" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Delivery App</text>
  <text x="958" y="224" text-anchor="middle" font-size="16" fill="#555">typed client (api.d.ts)</text>
  <text x="828" y="268" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">One source of truth — always in sync</text>
</svg>`;

/* SVG #3 — Slide 9: Bộ biến đổi AST khi chạy nest build */
const astTransform = () => `<svg viewBox="0 0 540 316" width="540" height="316" font-family="Arial">
  <defs><marker id="mAst" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="524" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">src/*.dto.ts + *.controller.ts</text>
  <text x="270" y="64" text-anchor="middle" font-size="16" fill="#555">TS types · ? optional · class-validator · JSDoc</text>
  <line x1="270" y1="84" x2="270" y2="114" stroke="#b85a2b" stroke-width="3" marker-end="url(#mAst)"/>
  <rect x="8" y="119" width="524" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="270" y="149" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">nest build (TS AST Transformer)</text>
  <text x="270" y="177" text-anchor="middle" font-size="16" fill="#555">introspectComments + classValidatorShim</text>
  <line x1="270" y1="197" x2="270" y2="227" stroke="#b85a2b" stroke-width="3" marker-end="url(#mAst)"/>
  <rect x="8" y="232" width="524" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="270" y="262" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">dist/*.js with Swagger Metadata</text>
  <text x="270" y="290" text-anchor="middle" font-size="16" fill="#555">Injected @ApiProperty &amp; return schemas</text>
</svg>`;

/* SVG #4 — Slide 13: Sơ đồ URI versioning v1 & v2 */
const versionMap = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs><marker id="mVer" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="73" width="318" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="165" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">app.enableVersioning({</text>
  <text x="165" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">type: VersioningType.URI })</text>

  <path d="M324,104 L382,62" stroke="#b85a2b" stroke-width="3" marker-end="url(#mVer)"/>
  <path d="M324,138 L382,180" stroke="#b85a2b" stroke-width="3" marker-end="url(#mVer)"/>

  <rect x="388" y="10" width="336" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="556" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">@Controller({ path:'bookings',</text>
  <text x="556" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">version: '1' })</text>
  <text x="556" y="94" text-anchor="middle" font-size="16" fill="#555">default for all routes in class</text>

  <rect x="388" y="134" width="336" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="556" y="166" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@Version('2') @Get(':id')</text>
  <text x="556" y="194" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">oneV2() — method override</text>
  <text x="556" y="218" text-anchor="middle" font-size="16" fill="#555">only this route moves to v2</text>

  <line x1="724" y1="59" x2="778" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#mVer)"/>
  <line x1="724" y1="183" x2="778" y2="183" stroke="#b85a2b" stroke-width="3" marker-end="url(#mVer)"/>

  <rect x="784" y="10" width="320" height="98" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="804" y="40" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">POST</text>
  <text x="874" y="40" font-size="16" fill="#333" font-family="Menlo,monospace">/v1/bookings</text>
  <text x="804" y="66" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">GET</text>
  <text x="874" y="66" font-size="16" fill="#333" font-family="Menlo,monospace">/v1/bookings/{id}</text>
  <text x="804" y="92" font-size="16" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">PATCH</text>
  <text x="874" y="92" font-size="16" fill="#333" font-family="Menlo,monospace">/v1/bookings/{id}</text>

  <rect x="784" y="134" width="320" height="98" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="804" y="174" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">GET</text>
  <text x="874" y="174" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">/v2/bookings/{id}</text>
  <text x="804" y="208" font-size="16" fill="#555">v1 routes stay untouched</text>
</svg>`;

/* SVG #6 — Slide 16: Góc hacker vs bảo vệ thật (OWASP API9:2023) */
const secDiagram = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <rect x="8" y="8" width="532" height="204" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Myth: “Hide /docs = Secure API”</text>
  <rect x="30" y="56" width="488" height="58" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="274" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Endpoints are still live on the server</text>
  <text x="274" y="104" text-anchor="middle" font-size="16" fill="#555">Attackers read paths from the frontend JS bundle</text>
  <rect x="30" y="126" width="488" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="274" y="154" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">OWASP API9:2023 — Improper Inventory</text>
  <text x="274" y="182" text-anchor="middle" font-size="16" fill="#555">Forgotten old versions &amp; debug routes stay exposed</text>

  <rect x="570" y="8" width="532" height="204" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Reality: 3 Controls That Matter</text>
  <rect x="592" y="56" width="488" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="610" y="83" font-size="17" font-weight="700" fill="#1f6b40">1. Guards enforce auth on every route</text>
  <rect x="592" y="106" width="488" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="610" y="133" font-size="17" font-weight="700" fill="#1f6b40">2. @ApiExcludeController() for admin/internal</text>
  <rect x="592" y="156" width="488" height="42" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="610" y="183" font-size="17" font-weight="700" fill="#1f6b40">3. Own the inventory: SSO docs or ship JSON</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — DTOs', bai: '4.4' }, [
  {
    cover: true,
    t: 'OpenAPI with<br>@nestjs/swagger',
    sub: 'CLI plugin, decorators, auth &amp; versioning —<br>documentation that cannot drift from the code.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `<p style="font-size:23px;margin:0;color:#555">Turn existing NestJS DTOs and controllers into a live API contract that never drifts:</p>` +
      steps([
        `Generate an <b>OpenAPI</b> contract &amp; live ${c('/docs')} UI from DTOs`,
        `Enable the <b>CLI plugin</b> in ${c('nest-cli.json')} to fill empty schemas`,
        `Use Swagger decorators (${c('@ApiBearerAuth')}, ${c('@ApiHideProperty')}) &amp; mapped types`,
        `Add <b>URI versioning</b> (${c('/v1/')}, ${c('/v2/')}) &amp; generate frontend types`,
        `Apply production security: why hiding ${c('/docs')} fails (<b>OWASP API9</b>)`,
      ]) +
      two(
        box(
          'Built on Lessons 4.1–4.3',
          `Your ${c('class-validator')} rules, JSDoc comments, and ${c('PartialType')} DTOs become the live OpenAPI spec automatically.`,
          'lam',
        ),
        box(
          'Verified stack',
          `Every command and JSON snippet runs on <b>Nest 12</b>, ${c('@nestjs/swagger')} <b>12.1.2</b>, and ${c('openapi-typescript')} <b>7.13.0</b>.`,
          'xanh',
        ),
      ),
  },

  {
    t: 'Everyday analogy: a kitchen-printed menu',
    body: menuAnalogy() +
      `<p style="font-size:22px;margin:0">A hand-written menu still says “spring rolls, 30k” long after the price changed. Print the menu every morning from the kitchen’s recipe system and it is always right — <b>OpenAPI generated from DTOs</b> is that printed menu.</p>` +
      two(
        box('Why it stays accurate', 'Allergens and prices live in one place — updating a DTO updates <b>validation</b> and <b>docs</b> together.', 'xanh'),
        box('Machine-readable', 'Just as a delivery app imports the menu automatically, your frontend imports <b>openapi.json</b>.', 'lam'),
      ),
  },

  {
    t: 'The OpenAPI pipeline in NestJS',
    body: flow([
      { t: 'DTOs & Routes', s: 'validators + JSDoc', mau: '#336791' },
      { t: 'nest build', s: 'CLI plugin metadata', mau: '#e08a1e' },
      { t: 'SwaggerModule', s: '/docs & /docs-json', mau: '#2f7d4f' },
      { t: 'Typed Client', s: 'openapi-typescript', mau: '#b85a2b' },
    ], { h: 140, fs: 21 }) +
      bang(['Building block', 'Role in the pipeline'], [
        ['OpenAPI', 'Machine-readable JSON/YAML contract describing paths, params, schemas &amp; auth'],
        ['CLI plugin', `TypeScript transformer in ${c('nest build')} that extracts schema rules from DTOs &amp; JSDoc`],
        ['DocumentBuilder / SwaggerModule', `Builds the document at startup; serves ${c('/docs')} (UI) and ${c('/docs-json')}`],
        ['openapi-typescript', `Turns ${c('openapi.json')} into ${c('api.d.ts')} so frontend catches mismatches at compile time`],
      ], { co: 19, crit: true }) +
      box('One package to install', `Install ${c('@nestjs/swagger')} (<b>12.1.2</b>, peer of Nest 12) — it provides decorators, Swagger UI, JSON export, and Swagger-aware mapped types.`, 'lam'),
  },

  {
    t: 'Setup (1/3): DTOs with validators & JSDoc',
    body: two(
      ts(`export enum Loai { hoc = 'hoc', thi = 'thi', clb = 'clb' }
export class CreateBookingDto {
  /** Mã phòng lab, ví dụ 1 = Lab 401 */
  @IsInt() @Min(1) roomId: number;
  /** Mã số sinh viên */
  @Matches(/^SE\\d{6}$/) studentId: string;
  /** Giờ bắt đầu, ISO 8601 có múi giờ */
  @IsISO8601({ strict: true }) start: string;
  @IsISO8601({ strict: true }) end: string;
  @IsInt() @Min(1) @Max(40) attendees: number;
  @IsEnum(Loai) loai: Loai;
  @IsOptional() @IsString() @Length(0, 200)
  note?: string;
}`, { sm: true, hl: [3, 5, 7, 13] }),
      ts(`import { ApiHideProperty, ApiProperty,
  PartialType } from '@nestjs/swagger';

export class UpdateBookingDto
  extends PartialType(CreateBookingDto) {}

export class BookingResponse {
  id: string; roomId: number;
  start: string; end: string;
  @ApiProperty({ enum: ['PENDING',
    'APPROVED', 'REJECTED'] }) status: string;
  @ApiHideProperty() internalNote?: string;
}`, { sm: true, hl: [2, 5, 10, 12] }),
      'r64',
    ) +
      box('Important shift from Lesson 4.3', `Import ${c('PartialType')} from ${c('@nestjs/swagger')} (not ${c('@nestjs/mapped-types')}) so derived DTOs keep OpenAPI metadata. Use ${c('@ApiHideProperty()')} to exclude internal fields like ${c('internalNote')}.`, 'xanh'),
  },

  {
    t: 'Setup (2/3): Controller, auth & versions',
    body: ts(`@ApiTags('bookings')
@ApiBearerAuth()
@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  /** Đặt một khung giờ phòng lab (chờ duyệt) */
  @Post() create(@Body() dto: CreateBookingDto): BookingResponse { … }
  @ApiOperation({ summary: 'Xem một lượt đặt' })
  @ApiNotFoundResponse({ description: 'Không có lượt đặt này' })
  @Get(':id') one(@Param('id', ParseUUIDPipe) id: string): BookingResponse { … }
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBookingDto): BookingResponse { … }
  /** Bản 2: trả thêm số người */
  @Version('2') @Get(':id') oneV2(@Param('id', ParseUUIDPipe) id: string): BookingResponse { … }
}`, { sm: true, hl: [1, 2, 3, 7, 8, 13] }) +
      icards([
        [icTag('#336791'), 'Tags &amp; Bearer Auth', `${c('@ApiTags')} groups routes in Swagger UI; ${c('@ApiBearerAuth()')} attaches the bearer lock to every handler.`],
        [icDoc('#e08a1e'), 'Summary &amp; Errors', `JSDoc or ${c('@ApiOperation')} sets the summary; ${c('@ApiNotFoundResponse')} documents the 404 case.`],
        [icVer('#2f7d4f'), 'Controller &amp; Route Version', `${c("version: '1'")} gives ${c('/v1/bookings')}; ${c("@Version('2')")} adds ${c('/v2/bookings/{id}')} for one route.`],
      ], 3, { fs: 18 }),
  },

  {
    t: 'Setup (3/3): Wire up SwaggerModule',
    body: ts(`import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'node:fs';

const app = await NestFactory.create(AppModule, { logger: false });
app.enableVersioning({ type: VersioningType.URI });              // /v1/…, /v2/…
app.useGlobalPipes(new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true, transform: true }));
if (process.env.NODE_ENV !== 'production') {
  const config = new DocumentBuilder()
    .setTitle('Lab Booking API').setVersion('1.0').addBearerAuth().build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, doc);                         // /docs + /docs-json
  writeFileSync('openapi.json', JSON.stringify(doc, null, 2));
}`, { sm: true, hl: [5, 8, 10, 12, 13] }) +
      icards([
        [icGlobe('#336791'), 'GET /docs', 'Interactive Swagger UI served outside production so developers can inspect and try endpoints live.'],
        [icCode('#e08a1e'), 'GET /docs-json', `Raw OpenAPI JSON served automatically alongside ${c('/docs')} — inspectable with ${c('curl | jq')}.`],
        [icFile('#2f7d4f'), 'openapi.json', `Written to disk at startup so CI and ${c('openapi-typescript')} can consume the contract.`],
      ], 3, { fs: 18 }),
  },

  {
    t: 'Without the CLI plugin: empty schemas',
    body: term(`$ nest build && node dist/main.js   # nest-cli.json has no plugin yet
$ curl -s localhost:3000/docs -o /dev/null -w '%{http_code} %{content_type}\\n'
200 text/html; charset=utf-8
$ curl -s localhost:3000/docs-json | jq -c ".paths | keys"
["/v1/bookings","/v1/bookings/{id}","/v2/bookings/{id}"]
$ curl -s localhost:3000/docs-json | jq -c ".components.schemas.CreateBookingDto"
{"type":"object","properties":{}}
$ curl -s localhost:3000/docs-json | jq -c '.paths["/v1/bookings"].post | {summary,requestBody,responses,security}'
{"summary":null,"requestBody":{…},"responses":{"201":{"description":""}},"security":[{"bearer":[]}]}`, { sm: true, hl: [7, 9] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>What just went wrong?</b></p>
<p style="font-size:18px;margin:6px 0 0">Paths, versions, and the bearer lock work — but ${c('CreateBookingDto')} is <b>empty</b> (${c('properties: {}')}), ${c('summary')} is ${c('null')}, and ${c('201')} has no response schema. TypeScript types vanish at runtime.</p>`,
        `<p style="font-size:19px;margin:0"><b>Do not write @ApiProperty() on every field</b></p>
<p style="font-size:18px;margin:6px 0 0">Writing decorators per field duplicates ${c('class-validator')} rules and drifts. Turn on the <b>CLI plugin</b> once so ${c('nest build')} reads your DTOs for you.</p>`,
        '✗ Without the CLI plugin',
        '✓ Why the plugin exists',
      ),
  },

  {
    t: 'Turning on the CLI plugin in nest-cli.json',
    body: two(
      json(`{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "plugins": [{
      "name": "@nestjs/swagger",
      "options": {
        "introspectComments": true,
        "classValidatorShim": true
      } }]
  }
}`, { sm: true, hl: [7, 8, 10, 11] }),
      astTransform(),
    ) +
      box('Watch out: nest build only!', `The plugin runs <b>only</b> through the Nest CLI build. Plain ${c('tsc')}, ${c('ts-node')}, or a default test runner skip it — tests inspecting ${c('/docs-json')} must configure the same plugin or test the built app.`, 'do2'),
  },

  {
    t: 'With the CLI plugin: real /docs-json',
    body: term(`$ nest build && node dist/main.js
$ curl -s localhost:3000/docs-json | jq ".components.schemas.CreateBookingDto"
{ "type": "object",
  "properties": {
    "roomId":    { "type": "number", "description": "Mã phòng lab, ví dụ 1 = Lab 401", "minimum": 1 },
    "studentId": { "type": "string", "description": "Mã số sinh viên", "pattern": "^SE\\\\d{6}$" },
    "start":     { "type": "string", "description": "Giờ bắt đầu, ISO 8601 có múi giờ" },
    "attendees": { "type": "number", "minimum": 1, "maximum": 40 },
    "loai":      { "type": "string", "enum": ["hoc", "thi", "clb"] },
    "note":      { "type": "string", "minLength": 0, "maxLength": 200 }   // … + end
  },
  "required": ["roomId", "studentId", "start", "end", "attendees", "loai"] }
$ curl -s localhost:3000/docs-json | jq -c '.paths["/v1/bookings"].post | {summary,responses}'
{"summary":"Đặt một khung giờ phòng lab (chờ duyệt)",
 "responses":{"201":{…,"content":{"application/json":{"schema":{"$ref":"#/…/BookingResponse"}}}}}}`, { sm: true, hl: [5, 6, 9, 12, 14] }) +
      `<ul style="font-size:20px;gap:5px">
<li><b>Optionality</b>: ${c('note?')} is omitted from ${c('required')} automatically.</li>
<li><b>Validators → JSON Schema</b>: ${c('@Min')} → ${c('minimum')}, ${c('@Matches')} → ${c('pattern')}, ${c('@IsEnum')} → ${c('enum')}, ${c('@Length')} → ${c('min/maxLength')}.</li>
<li><b>JSDoc &amp; return type</b>: method comment fills ${c('summary')}; ${c(': BookingResponse')} populates the ${c('201')} schema ${c('$ref')}.</li>
</ul>`,
  },

  {
    t: 'What the plugin infers — and 2 gaps to fill',
    body: bang(['What you write in TS', 'OpenAPI schema output', 'Handled by'], [
      [`${c('roomId: number')}, ${c('note?: string')}`, `${c('type')} &amp; ${c('required[]')}`, '<span class="xanh">CLI plugin (auto)</span>'],
      [`${c('@Min(1)')}, ${c('@Matches')}, ${c('@IsEnum')}`, `${c('minimum')}, ${c('pattern')}, ${c('enum')}`, '<span class="xanh">classValidatorShim</span>'],
      [`${c('/** comment */')} on field / method`, `${c('description')} &amp; ${c('summary')}`, '<span class="xanh">introspectComments</span>'],
      [`${c('@IsInt()')} on a ${c('number')}`, `Still emits ${c('"type": "number"')}`, '<span class="do">Add @ApiProperty</span>'],
      [`${c('@IsISO8601()')} on a ${c('string')}`, `No ${c('format')} or ${c('example')}`, '<span class="do">Add @ApiProperty</span>'],
    ], { co: 19, crit: true }) +
      icards([
        [icHash('#c0392b'), 'Integer vs Number', `${c('@IsInt()')} still outputs ${c('"number"')}. If Java/C# codegen needs ${c('int')} vs ${c('double')}, add ${c("@ApiProperty({ type: 'integer' })")}.`],
        [icClock('#e08a1e'), 'Date-Time Format', `Custom or ISO rules emit no ${c('format')}. Add ${c("@ApiProperty({ format: 'date-time', example: '…' })")} where format matters.`],
        [icLayers('#2f7d4f'), 'Merge, Don’t Repeat', `${c('@ApiProperty()')} <b>merges</b> with plugin metadata — write only the missing keys; JSDoc and validators stay intact.`],
      ], 3, { fs: 18 }),
  },

  {
    t: 'Hiding fields, PartialType & validation',
    body: term(`$ curl -s localhost:3000/docs-json | jq -c ".components.schemas.BookingResponse"
{"type":"object","properties":{"status":{"type":"string","enum":["PENDING","APPROVED","REJECTED"]},
 "id":{"type":"string"},"roomId":{"type":"number"},"start":{"type":"string"},"end":{"type":"string"}},
 "required":["status","id","roomId","start","end"]}        # internalNote removed!
$ curl -s localhost:3000/docs-json | jq -c ".components.schemas.UpdateBookingDto.required"
null                                                       # PartialType made all fields optional
$ curl -s -XPOST localhost:3000/v1/bookings -H 'content-type: application/json' -d '{"roomId":1}'
{"message":["studentId must match /^SE\\\\d{6}$/ …","start must be a valid ISO 8601 …",
 "attendees must not be greater than 40",…],"error":"Bad Request","statusCode":400}
$ NODE_ENV=production node dist/main.js   # then: curl -s localhost:3000/docs -w '%{http_code}'
404`, { sm: true, hl: [4, 6, 9, 11] }) +
      vsd(
        `<p style="font-size:19px;margin:0"><b>Importing PartialType from @nestjs/mapped-types</b></p>
<p style="font-size:18px;margin:6px 0 0">Validation works at runtime, but Swagger metadata is lost on ${c('UpdateBookingDto')} — docs and validator silently disagree.</p>`,
        `<p style="font-size:19px;margin:0"><b>Importing PartialType from @nestjs/swagger</b></p>
<p style="font-size:18px;margin:6px 0 0">${c('required: null')} + all rules preserved. ${c('@ApiHideProperty()')} hides ${c('internalNote')}, and 400 errors match ${c('/docs-json')} exactly.</p>`,
        '✗ Mapped types from mapped-types',
        '✓ Mapped types from swagger',
      ),
  },

  {
    t: 'URI versioning without breaking clients',
    body: versionMap() +
      two(
        bang(['Strategy', 'Looks like', 'Trade-off'], [
          ['URI (used here)', c('/v1/bookings'), 'Easiest to see in logs &amp; docs'],
          ['Header', c('X-API-Version: 1'), 'Clean URLs, hidden in browser'],
          ['Media type', c('Accept: …;v=1'), 'RESTful, harder to test manually'],
        ], { co: 18, crit: true }),
        box(
          'When to bump a version?',
          `<ul style="margin:6px 0 0;font-size:19px;gap:8px">
<li><b class="do">Breaking change</b> (rename a field, change a type) → <b>new version</b></li>
<li><b class="xanh">Additive change</b> (add an optional field) → <b>no new version needed</b></li>
</ul>`,
          'xanh',
        ),
        'r64',
      ),
  },

  {
    t: 'Frontend: generating types from OpenAPI',
    body: term(`$ npx -y openapi-typescript@7 openapi.json -o api.d.ts
✨ openapi-typescript 7.13.0
🚀 openapi.json → api.d.ts [33.6ms]`, { sm: true, hl: [3] }) +
      ts(`CreateBookingDto: {
  /** @description Mã phòng lab, ví dụ 1 = Lab 401 */
  roomId: number;
  /** @description Mã số sinh viên */
  studentId: string;
  /** @description Giờ bắt đầu, ISO 8601 có múi giờ */
  start: string;  end: string;  attendees: number;
  /** @enum {string} */
  loai: "hoc" | "thi" | "clb";
  note?: string;
};`, { sm: true, hl: [9, 10] }) +
      box('Real snag: Nest 12 + TypeScript 6 peer conflict', `Running ${c('npm install -D openapi-typescript')} in Nest 12 fails (${c('ERESOLVE peer typescript@"^5.x"')}, Nest 12 uses TS 6). Use ${c('npx')} in a separate folder or the frontend repo.`, 'do2'),
  },

  {
    t: 'Compile-time safety before fetch()',
    body: two(
      ts(`import type { components } from './api.js';
type CreateBooking = components['schemas']['CreateBookingDto'];

export async function datPhong(b: CreateBooking) {
  const r = await fetch('/v1/bookings', { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(b) });
  return (await r.json()) as
    components['schemas']['BookingResponse'];
}
// Frontend typos — caught BEFORE any request:
datPhong({ roomId: 1, …, loai: 'tiec' });   // bad enum
datPhong({ roomId: '1', …, loai: 'hoc' });  // string id`, { sm: true, hl: [12, 13] }),
      cot(
        term(`$ tsc -p .
dat.ts(9,131): error TS2322:
Type '"tiec"' is not assignable to
  type '"hoc" | "thi" | "clb"'.
dat.ts(10,12): error TS2322:
Type 'string' is not assignable to
  type 'number'.`, { sm: true, hl: [3, 6] }),
        box('Zero runtime surprise', `Wrong enum value or wrong type fails ${c('tsc')} before a single HTTP call runs.`, 'xanh'),
      ),
      'r64',
    ) +
      flow([
        { t: 'Edit DTO', s: 'in backend PR', mau: '#336791' },
        { t: 'Regenerate', s: 'openapi.json → api.d.ts', mau: '#e08a1e' },
        { t: 'CI Diff Check', s: 'vs committed file', mau: '#b85a2b' },
        { t: 'PR Gate', s: 'contract break visible!', mau: '#2f7d4f' },
      ], { h: 135, fs: 21 }),
  },

  {
    t: 'Should /docs be off? OWASP API9:2023',
    body: secDiagram() +
      icards([
        [icShield('#2f7d4f'), 'Guards First', `Disabling ${c('/docs')} in prod (404) is fine for internal APIs, but <b>not</b> a security control — guards protect every route.`],
        [icEyeOff('#e08a1e'), 'Exclude Internal Routes', `Do not list internal/admin routes in a public spec: use ${c('@ApiExcludeController()')} or build a separate Swagger document.`],
        [icList('#336791'), 'Own the Inventory', `<b>OWASP API9:2023</b> flags undocumented/forgotten endpoints as a top risk — publish behind SSO or ship JSON with frontend.`],
      ], 3, { fs: 18 }),
  },

  {
    t: 'On the job: OpenAPI as a team deliverable',
    body: hub(['openapi', '.json'], [
      { t: 'NestJS Backend', s: 'DTOs + CLI plugin', mau: '#336791' },
      { t: 'Frontend / Mobile', s: 'openapi-typescript', mau: '#2f7d4f' },
      { t: 'Customer / Vendor', s: 'outsourcing deliverable', mau: '#e08a1e' },
      { t: 'QA Acceptance', s: 'tests built from spec', mau: '#b85a2b' },
      { t: 'CI Diff Gate', s: 'catches breaking PRs', mau: '#c0392b' },
      { t: 'API Inventory', s: 'prevents OWASP API9', mau: '#336791' },
    ], { h: 378, bw: 295, bh: 68, fs: 20 }) +
      box('In outsourcing &amp; real teams', `The OpenAPI spec is often a formal <b>deliverable</b> for external vendors and QA acceptance tests. An always-current ${c('/docs-json')} plus a CI diff check eliminates <i>“the API does not match the doc”</i> meetings.`, 'lam'),
  },

  {
    t: 'Exercise (15 min): refine schema & responses',
    body: box(
      'Your task',
      `<ol style="margin:4px 0 0;font-size:19px;gap:4px">
<li>Add ${c("@ApiProperty({ format: 'date-time', example: '2027-01-05T07:30:00+07:00' })")} on ${c('start')} &amp; ${c('end')}.</li>
<li>Add ${c("@ApiProperty({ type: 'integer' })")} on ${c('attendees')} and ${c("@ApiConflictResponse({ description: 'Trùng lịch' })")} on ${c('create')}.</li>
<li>Rebuild (${c('nest build')}) and check the output with ${c('curl | jq')}.</li>
</ol>`,
      '',
    ) +
      term(`$ curl -s localhost:3000/docs-json | jq -c '.components.schemas.CreateBookingDto.properties | {start,attendees}'
{"start":{"type":"string","description":"Giờ bắt đầu, ISO 8601 có múi giờ",
          "format":"date-time","example":"2027-01-05T07:30:00+07:00"},
 "attendees":{"type":"integer","minimum":1,"maximum":40}}
$ curl -s localhost:3000/docs-json | jq -c '.paths["/v1/bookings"].post.responses | keys'
["201","409"]`, { sm: true, hl: [3, 4, 6] }) +
      box('Solution takeaway', `JSDoc ${c('description')} and ${c('minimum/maximum')} <b>survived</b>: ${c('@ApiProperty()')} merges with plugin inference. ${c('@ApiConflictResponse')} adds the <b>409</b> entry.`, 'xanh'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is ${c('CreateBookingDto')} empty (${c('{"properties":{}}')}) without the CLI plugin — and why doesn’t plain ${c('tsc')} fix it?</li>
<li>Why use ${c('PartialType')} from ${c('@nestjs/swagger')}, not ${c('@nestjs/mapped-types')}?</li>
<li>Does turning off ${c('/docs')} in prod secure your API? Name two real controls.</li>
</ol>` +
      box(
        'Answers',
        `<ol style="margin:6px 0 0;gap:5px">
<li>TypeScript types vanish at runtime; the CLI plugin runs only in ${c('nest build')}, not plain ${c('tsc')}.</li>
<li>Swagger’s ${c('PartialType')} preserves OpenAPI metadata (${c('required: null')} + validation rules).</li>
<li>No — routes stay callable &amp; visible in JS bundles. Use <b>guards</b>, ${c('@ApiExcludeController()')}, and an endpoint inventory (<b>OWASP API9:2023</b>).</li>
</ol>`,
        'xanh',
      ),
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Enable the ${c('@nestjs/swagger')} <b>CLI plugin</b> — or DTO schemas stay empty</li>
<li>Plugin reads types, ${c('class-validator')} &amp; JSDoc; ${c('@ApiProperty')} adds extras</li>
<li>Import ${c('PartialType')} from ${c('@nestjs/swagger')} to keep docs in sync</li>
<li>Use <b>URI versioning</b> (${c('/v1/')}, ${c('/v2/')}) only for breaking changes</li>
<li>Generate frontend types; <b>guards &amp; inventory</b> beat hiding ${c('/docs')}</li>
</ul>` +
      box('Next &amp; Go deeper', 'Next: <b>Lesson 4.5 — Chapter 4 Lab</b> (validation, transforms &amp; OpenAPI). Design-first OpenAPI 3.1: <b>API Design 7.1 &amp; 7.3</b> on <b>cuongthai.com</b>.', 'lam'),
  },
]);
