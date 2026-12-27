/**
 * nst-08-4 — NestJS · Chapter 8 · Lesson 8.4 "Jest on a running Nest 10/11 project, and moving between Jest and Vitest".
 * Nguồn: ngu-canh/bai-web.html. Mọi mã nguồn, phiên bản và output đều lấy từ lần chạy thật trong bài web.
 */
import { lamDeck, ts, json, term, runTs, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c, cap } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-08-4',
  code: 'NEST 8.4',
  title: 'Jest on Nest 10/11 & moving to Vitest',
  sub: 'CommonJS · ts-jest · @swc/jest · Vitest migration',
};

const T_N12 = 'terminal · Node 22 · Nest 12 + Jest 30';
const T_N11 = 'terminal · Node 22 · Nest 11 + Jest 30';
const T_VIT = 'terminal · Node 22 · Nest 11 + Vitest 4';

/* SVG 1 — Manual vs Automatic car analogy */
const manualCar = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="470" height="172" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="245" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Automatic — Nest 12 + Vitest</text>
  <text x="34" y="80" font-size="18" fill="#333">• ESM by default (runs CommonJS too)</text>
  <text x="34" y="112" font-size="18" fill="#333">• Handles metadata &amp; interop automatically</text>
  <text x="34" y="144" font-size="18" fill="#333">• Exits fast — can hide leaks or (done) tests</text>
  <rect x="502" y="64" width="106" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Runner</text>
  <text x="555" y="112" text-anchor="middle" font-size="16" fill="#666">changes</text>
  <rect x="630" y="8" width="470" height="172" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="865" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Manual — Nest 10/11 + Jest</text>
  <text x="654" y="80" font-size="18" fill="#333">• CommonJS + ts-jest (type-checks tests)</text>
  <text x="654" y="112" font-size="18" fill="#333">• Clutch: esModuleInterop, .swcrc, hoisting</text>
  <text x="654" y="144" font-size="18" fill="#333">• Hangs until every open handle closes</text>
  <line x1="245" y1="180" x2="245" y2="205" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>
  <line x1="865" y1="180" x2="865" y2="205" stroke="#b85a2b" stroke-width="3" marker-end="url(#mc)"/>
  <rect x="10" y="210" width="1090" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="241" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Same road rules: @nestjs/testing · Test.createTestingModule · overrideProvider · supertest e2e</text>
</svg>`;

/* SVG 2 — Event loop open handle lifecycle (fits right column of r46 = 655px) */
const openHandle = () => `<svg viewBox="0 0 640 218" width="630" height="215" font-family="Arial">
  <defs>
    <marker id="oh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="oh-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="oh-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="16" width="150" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="81" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">app.init()</text>
  <text x="81" y="72" text-anchor="middle" font-size="16" fill="#555">starts interval</text>
  <line x1="156" y1="52" x2="188" y2="52" stroke="#b85a2b" stroke-width="3" marker-end="url(#oh)"/>
  <rect x="192" y="16" width="144" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="264" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Tests run</text>
  <text x="264" y="72" text-anchor="middle" font-size="16" fill="#555">2 passed</text>
  <path d="M336,40 L382,40" stroke="#c0392b" stroke-width="3" marker-end="url(#oh-r)"/>
  <rect x="386" y="6" width="248" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="510" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">No app.close()</text>
  <text x="510" y="58" text-anchor="middle" font-size="16" fill="#333">Event loop waits forever</text>
  <text x="510" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">CI timeout (exit 124)</text>
  <path d="M336,68 L360,68 L360,156 L382,156" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#oh-g)"/>
  <rect x="386" y="114" width="248" height="92" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="510" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">afterAll(() =&gt; app.close())</text>
  <text x="510" y="167" text-anchor="middle" font-size="16" fill="#333">onModuleDestroy() runs</text>
  <text x="510" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">clearInterval → exit 0</text>
  <rect x="6" y="122" width="330" height="84" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="171" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Active open handle</text>
  <text x="171" y="176" text-anchor="middle" font-size="16" fill="#555">setInterval · DB pool · Redis</text>
  <text x="171" y="196" text-anchor="middle" font-size="16" fill="#555">or queue worker keeps Node alive</text>
</svg>`;

/* SVG 3 — jest.mock hoisting vs TDZ */
const hoistDiag = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="hd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="494" height="216" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="255" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. What you wrote (hoist.spec.ts)</text>
  <text x="26" y="76" font-size="16" font-family="Menlo,monospace" fill="#333">2 | import { RoomsService } from './rooms...';</text>
  <rect x="20" y="92" width="470" height="34" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="26" y="114" font-size="16" font-family="Menlo,monospace" fill="#9a4a12">4 | const guiGia = jest.fn()...;</text>
  <rect x="20" y="136" width="470" height="72" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="26" y="162" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">5 | jest.mock('./thong-bao',</text>
  <text x="58" y="190" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">() =&gt; ({ guiThongBao: guiGia }));</text>
  <line x1="506" y1="116" x2="588" y2="116" stroke="#b85a2b" stroke-width="4" marker-end="url(#hd)"/>
  <text x="547" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ts-jest</text>
  <text x="547" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">hoists</text>
  <rect x="598" y="8" width="504" height="216" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="850" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2. Execution order at runtime</text>
  <rect x="614" y="54" width="472" height="36" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="624" y="78" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">① jest.mock('./thong-bao', factory)  ← TOP!</text>
  <text x="624" y="118" font-size="16" font-family="Menlo,monospace" fill="#333">② import RoomsService → loads ./thong-bao</text>
  <text x="624" y="150" font-size="16" font-weight="800" fill="#c0392b">   → factory reads guiGia in TDZ → CRASH!</text>
  <text x="624" y="196" font-size="16" font-family="Menlo,monospace" fill="#888">③ const guiGia = jest.fn()  // never reached</text>
</svg>`;

/* SVG 4 — Scaled bar chart of real measured --no-cache timings */
const benchChart = () => {
  const rows = [
    ['ts-jest · run 1', 4026, '#e08a1e'],
    ['ts-jest · run 2', 3455, '#e08a1e'],
    ['ts-jest · run 3', 4026, '#e08a1e'],
    ['@swc/jest · run 1', 1905, '#2f7d4f'],
    ['@swc/jest · run 2', 1626, '#2f7d4f'],
    ['@swc/jest · run 3', 2287, '#2f7d4f'],
  ];
  const x0 = 195, scale = 720 / 4500;
  let s = `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">`;
  [0, 1000, 2000, 3000, 4000].forEach((ms) => {
    const x = x0 + ms * scale;
    s += `<line x1="${x}" y1="12" x2="${x}" y2="212" stroke="#e5e5e5" stroke-width="1.5"/>`;
    s += `<text x="${x}" y="236" text-anchor="middle" font-size="16" fill="#666">${ms} ms</text>`;
  });
  rows.forEach(([lbl, ms, m], i) => {
    const y = 16 + i * 32 + (i >= 3 ? 8 : 0), bw = Math.round(ms * scale);
    s += `<text x="182" y="${y + 20}" text-anchor="end" font-size="17" font-weight="700" fill="${m === '#e08a1e' ? '#9a4a12' : '#1f6b40'}">${lbl}</text>`;
    s += `<rect x="${x0}" y="${y}" width="${bw}" height="24" rx="5" fill="${m}"/>`;
    s += `<text x="${x0 + bw + 10}" y="${y + 19}" font-size="17" font-weight="700" fill="#333">${ms} ms</text>`;
  });
  s += `<rect x="740" y="128" width="355" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="917" y="160" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">~2× faster with @swc/jest</text>`;
  s += `<text x="917" y="188" text-anchor="middle" font-size="16" fill="#555">4 tests · --no-cache · exit 0 on all runs</text>`;
  return s + '</svg>';
};

/* SVG 5 — (done) callback timeline: Jest (red) vs Vitest (silent green) */
const doneTimeline = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="dt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="6" y="6" width="1098" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="64" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Jest</text>
  <rect x="130" y="20" width="245" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="252" y="44" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">t = 0 ms: it((done) =&gt; …)</text>
  <text x="252" y="64" text-anchor="middle" font-size="16" fill="#555">waits for done() callback</text>
  <line x1="378" y1="46" x2="486" y2="46" stroke="#404040" stroke-width="3" marker-end="url(#dt)"/>
  <text x="432" y="36" text-anchor="middle" font-size="16" fill="#555">10 ms</text>
  <rect x="492" y="20" width="295" height="52" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="639" y="44" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">expect(1).toBe(2)</text>
  <text x="639" y="64" text-anchor="middle" font-size="16" fill="#555">runs inside test lifecycle</text>
  <line x1="790" y1="46" x2="836" y2="46" stroke="#404040" stroke-width="3" marker-end="url(#dt)"/>
  <rect x="842" y="20" width="246" height="52" rx="8" fill="#c0392b"/>
  <text x="965" y="53" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">FAIL (red) — caught!</text>

  <rect x="6" y="98" width="1098" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="64" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Vitest</text>
  <rect x="130" y="112" width="245" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="252" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">t = 0 ms: 1st arg = ctx</text>
  <text x="252" y="156" text-anchor="middle" font-size="16" fill="#a52a1d">returns immediately!</text>
  <line x1="378" y1="138" x2="430" y2="138" stroke="#404040" stroke-width="3" marker-end="url(#dt)"/>
  <rect x="436" y="112" width="224" height="52" rx="8" fill="#2f7d4f" stroke="#c0392b" stroke-width="3"/>
  <text x="548" y="145" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">PASS in 2 ms (green!)</text>
  <line x1="664" y1="138" x2="722" y2="138" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#dt)"/>
  <rect x="728" y="112" width="360" height="52" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="908" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">t = 10 ms: expect(1).toBe(2)</text>
  <text x="908" y="156" text-anchor="middle" font-size="16" fill="#555">fires AFTER test already finished</text>
</svg>`;

/* SVG 6 — Safe 2-PR migration pipeline */
const twoPrFlow = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs><marker id="pr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="326" height="184" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="171" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">PR 1 · Clean up on Jest</text>
  <text x="28" y="84" font-size="18" fill="#333">• Grep &amp; rewrite all (done) tests</text>
  <text x="28" y="118" font-size="18" fill="#333">• Remove --forceExit, add close()</text>
  <text x="28" y="152" font-size="18" font-weight="700" fill="#245077">• Must pass &amp; exit cleanly</text>
  <line x1="338" y1="102" x2="384" y2="102" stroke="#b85a2b" stroke-width="4" marker-end="url(#pr)"/>
  <rect x="392" y="10" width="326" height="184" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">PR 2 · Switch to Vitest</text>
  <text x="412" y="84" font-size="18" fill="#333">• Add vitest + vitest.config.ts</text>
  <text x="412" y="118" font-size="18" fill="#333">• Rename jest.* → vi.*</text>
  <text x="412" y="152" font-size="18" font-weight="700" fill="#b85a2b">• Add tsc --noEmit to CI</text>
  <line x1="722" y1="102" x2="768" y2="102" stroke="#b85a2b" stroke-width="4" marker-end="url(#pr)"/>
  <rect x="776" y="10" width="326" height="184" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="939" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Verification gate</text>
  <text x="796" y="84" font-size="18" fill="#333">• Paste before/after test counts</text>
  <text x="796" y="118" font-size="18" fill="#333">• Plant 1 deliberate failure</text>
  <text x="796" y="152" font-size="18" font-weight="700" fill="#1f6b40">• Confirm suite still turns RED</text>
</svg>`;

const icShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#336791');
const icWrench = iconSvg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.5-2.5 1.8-2.8z"/>', '#b85a2b');
const icWarn = iconSvg('<path d="M12 3L2 20h20L12 3z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17.2" r=".8" fill="#c0392b"/>', '#c0392b');
const icSwap = iconSvg('<path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#b85a2b');
const icCode = iconSvg('<polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 8 — Testing Nest apps', bai: '8.4' }, [
  {
    cover: true,
    t: 'Jest on Nest 10/11 &<br>moving to Vitest',
    sub: 'Inheriting a real CommonJS + Jest project,<br>surviving its traps, and migrating safely to Vitest.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${icards([
  [icShield, 'Nest 12 vs Nest 10/11', 'Why Jest 30 breaks on Nest 12 ESM under Node 22, when Node 24.9+ works, and what companies run.'],
  [icWrench, 'Real Nest 11 + Jest setup', 'CommonJS, ts-jest, legacy module functions mocked via <b>jest.mock</b>, and supertest e2e suites.'],
  [icWarn, 'Four reproduced traps', '<b>esModuleInterop</b>, hanging open handles, hoisted mocks (TDZ), and <b>@swc/jest</b> trade-offs.'],
  [icSwap, 'Safe Jest ⇄ Vitest move', 'Switching to Vitest 4, avoiding the silent <b>(done)</b> green trap, and a clean 2-PR plan.'],
], 2, { fs: 20 })}
${two(
  box('What stays identical', 'Both worlds share ' + c('@nestjs/testing') + '. Lessons <b>8.1–8.3</b> (testing module, overrides, e2e) stay unchanged — only the <b>runner</b> differs.', 'lam'),
  box('Verified stack in this lesson', 'All outputs were run on Node 22 with Nest ' + c('11.1.6') + ', Jest ' + c('30.1.3') + ', ' + c('ts-jest') + ', ' + c('@swc/jest') + ', and Vitest ' + c('4.1.12') + ' (plus Node ' + c('24.22') + ').', 'xanh')
)}`,
  },

  {
    t: 'Everyday analogy: driving a manual car',
    body: `
${manualCar()}
<p style="font-size:22px;margin:0">You learned on an automatic (Nest 12 + Vitest); the company car is a manual (Nest 8–11 + Jest). The road rules are identical — what you must learn is the <b>clutch</b>.</p>
${two(
  box('What Jest asks of you', 'Configure ' + c('esModuleInterop') + ', close handles cleanly, respect hoisting, and add ' + c('.swcrc') + ' for SWC.', ''),
  box('What Vitest hides', 'It exits even with open handles, skips type checks, and treats ' + c('(done)') + ' as a test context object.', 'do2')
)}`,
  },

  {
    t: 'Why not just run Jest on Nest 12?',
    body: `
${term(`FAIL src/app.controller.spec.ts
  ● Test suite failed to run
    Must use import to load ES Module: .../node_modules/@nestjs/testing/index.js
    The file contains ESM syntax (import/export) that could not be executed as CommonJS. Either:
      - Configure a transform (e.g. babel-jest) ...
      - Use Node v24.9+ where Jest supports require(esm) natively
    > 1 | import { Test, TestingModule } from '@nestjs/testing';`, { sm: true, hl: [3, 6], title: T_N12 })}
${bang(['Setup', 'Result', 'Why'], [
  ['Nest 12 + Jest 30 · Node 22', '<span class="do">FAIL</span>', 'Nest 12 packages are ESM-only; Node 22 cannot ' + c('require(esm)') + ' in Jest'],
  ['Nest 12 + Jest 30 · Node 24.9+', '<span class="xanh">PASS (with flag)</span>', 'Needs ' + c('NODE_OPTIONS=--experimental-vm-modules') + ' (Node 24.22: 4/4 pass)'],
  ['Nest 11 + Jest OR Nest 12 + Vitest', '<span class="xanh">PASS on Node 22</span>', 'Nest 11 ships CJS; Vitest handles ESM &amp; CJS natively'],
], { co: 19, crit: true })}
${box('Real surprise with the CLI', c('npx @nestjs/cli@11 new') + ' still creates a Nest 12 ESM + Vitest project (it pulls latest schematics). The Nest 11 app here was built from the Nest 11 starter layout.', 'lam')}`,
  },

  {
    t: 'The Jest project you will inherit',
    body: `
${two(
  json(`{
  "scripts": { "test": "jest",
    "test:e2e": "jest --config ./test/jest-e2e.json" },
  "dependencies": { "@nestjs/core": "11.1.6" },
  "devDependencies": {
    "jest": "^30.1.3", "ts-jest": "^29.4.1",
    "@nestjs/testing": "11.1.6", "typescript": "^5.9.2"
  },
  "jest": { "rootDir": "src",
    "testRegex": ".*\\\\.spec\\\\.ts$",
    "transform": { "^.+\\\\.(t|j)s$": "ts-jest" },
    "testEnvironment": "node"
  }
}`, { sm: true, hl: [4, 6, 11] }),
  cot(
    ts(`// thong-bao.ts — module function, NOT a provider
export async function guiThongBao(noiDung: string) {
  const r = await fetch(WEBHOOK_URL, { method: 'POST' });
  if (!r.ok) throw new Error(\`webhook \${r.status}\`);
}`, { sm: true, hl: [2] }),
    ts(`@Injectable() export class RoomsService {
  private readonly rooms: Room[] = [];
  async create(dto: CreateRoomDto): Promise<Room> {
    if (this.rooms.some((r) => r.code === dto.code))
      throw new ConflictException(\`...\`);
    const room = { id: this.rooms.length + 1, ...dto };
    this.rooms.push(room);
    if (dto.capacity > 100) await guiThongBao(\`...\`);
    return room;
  }
}`, { sm: true, hl: [8] })
  )
)}
${box('Legacy habit kept on purpose', c('guiThongBao') + ' is a bare module function, not a provider — ' + c('overrideProvider') + ' cannot replace it; only ' + c('jest.mock') + ' can.', '')}`,
  },

  {
    t: 'Unit and e2e tests in Nest 11',
    body: `
${two(
  ts(`// src/rooms/rooms.service.spec.ts
import { Test } from '@nestjs/testing';
import { RoomsService } from './rooms.service';
import { guiThongBao } from './thong-bao';
jest.mock('./thong-bao');  // hoisted to top!
const gui = jest.mocked(guiThongBao);

describe('RoomsService', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    const m = await Test.createTestingModule(
      { providers: [RoomsService] }).compile();
    svc = m.get(RoomsService);
  }); // + 3 unit tests`, { sm: true, hl: [5, 6] }),
  ts(`// test/rooms.e2e-spec.ts
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
describe('Rooms (e2e)', () => {
  beforeAll(async () => {
    const m = await Test.createTestingModule(
      { imports: [AppModule] }).compile();
    app = m.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({...}));
    await app.init();
  });
  afterAll(() => app.close()); // + 2 e2e tests`, { sm: true, hl: [4, 11, 14] })
)}
${box('Watch the highlighted lines', 'Inside ' + c('Test.createTestingModule') + ', nothing changed from lessons 8.1–8.3. The traps hide in ' + c('jest.mock') + ', ' + c("import request from 'supertest'") + ', and ' + c('app.close()') + '.', 'lam')}`,
  },

  {
    t: 'Trap 1: supertest "is not a function"',
    body: `
${term(`$ npm run test:e2e
FAIL test/rooms.e2e-spec.ts
  ● Rooms (e2e) › POST /rooms hợp lệ ⇒ 201
    TypeError: (0 , supertest_1.default) is not a function
    > 15 |   it('POST /rooms hợp lệ ⇒ 201', () => request(app.getHttpServer())...
Tests:       2 failed, 2 total`, { sm: true, hl: [4], title: T_N11 })}
${vsd(
  `<p style="font-size:19px;margin:0">Copied Nest 10 ${c('tsconfig.json')} (no ${c('esModuleInterop')})</p>
<p style="font-size:18px;margin:6px 0 0">${c("import request from 'supertest'")} compiles in CommonJS to ${c('supertest_1.default(...)')}, which is <b>undefined</b>.</p>`,
  `<p style="font-size:19px;margin:0">Add ${c('"esModuleInterop": true')} (Nest 11 starter)</p>
<p style="font-size:18px;margin:6px 0 0">Or use the Nest 10 syntax: ${c("import * as request from 'supertest'")}. Pick one style consistently.</p>`,
  '✗ Mismatched tsconfig + import',
  '✓ Fixed with esModuleInterop'
)}
${term(`$ npx jest           → Test Suites: 1 passed · Tests: 3 passed, 3 total · Time: 2.057 s
$ npm run test:e2e   → Test Suites: 1 passed · Tests: 2 passed, 2 total · Time: 1.913 s`, { sm: true, hl: [1, 2], title: 'after adding "esModuleInterop": true' })}`,
  },

  {
    t: 'Trap 2: Jest does not exit',
    body: `
${two(
  ts(`@Injectable()
export class DonDepService implements
  OnModuleInit, OnModuleDestroy {
  private t?: NodeJS.Timeout;
  onModuleInit() {
    this.t = setInterval(() => {}, 60_000);
  }
  onModuleDestroy() {
    clearInterval(this.t);
  }
}`, { sm: true, hl: [6, 9] }),
  openHandle(),
  'r46'
)}
${term(`$ npx jest -c test/jest-e2e.json quen
Test Suites: 1 passed, 1 total   |   Tests: 2 passed, 2 total   |   Time: 2.597 s
Jest did not exit one second after the test run has completed.
'This usually means that there are asynchronous operations that weren't stopped in your tests.
Consider running Jest with \`--detectOpenHandles\` to troubleshoot this issue.`, { sm: true, hl: [3], title: T_N11 })}
${cap('Removing afterAll(() => app.close()) leaves DonDepService’s setInterval alive — after 15 s the runner was killed by timeout (exit 124).')}`,
  },

  {
    t: 'Why open-handle flags mislead you',
    body: `
${bang(['Command on quen.e2e-spec.ts', 'Measured result', 'What actually happened'], [
  [c('jest -c test/jest-e2e.json quen'), '<span class="do">Hangs 15 s<br>→ exit 124</span>', 'Tests pass, but Node event loop never empties; CI hits job timeout'],
  ['Same + ' + c('--detectOpenHandles'), '<span class="do">Hangs 40 s<br>→ exit 124</span>', 'Printed <b>zero</b> handles: timer started in Nest bootstrap is outside Jest tracking'],
  ['Same + ' + c('--forceExit'), '<span class="lam">1.773 s → exit 0</span>', 'Forces green CI and <b>hides the resource leak</b>'],
], { co: 19, crit: true })}
${term(`$ npx jest -c test/jest-e2e.json quen --forceExit
Test Suites: 1 passed, 1 total · Tests: 2 passed, 2 total · Time: 1.773 s
Force exiting Jest: Have you considered using \`--detectOpenHandles\` to detect async
operations that kept running after all tests finished?`, { sm: true, hl: [3], title: T_N11 })}
${box('Treat --forceExit as a code smell', 'Many legacy ' + c('package.json') + ' scripts ship ' + c('--forceExit') + '. Do not copy it — find the missing ' + c('app.close()') + ', DB pool, Redis client, or timer.', 'do2')}`,
  },

  {
    t: 'Trap 3: jest.mock is hoisted above variables',
    body: `
${hoistDiag()}
${term(`$ npx jest hoist
FAIL src/rooms/hoist.spec.ts
  ● Test suite failed to run
    ReferenceError: Cannot access 'guiGia' before initialization
      4 | const guiGia = jest.fn().mockResolvedValue(undefined);
    > 5 | jest.mock('./thong-bao', () => ({ guiThongBao: guiGia }));
        |                                                ^
      at rooms/hoist.spec.ts:5:48
Test Suites: 1 failed, 1 total · Tests: 0 total · Time: 1.502 s`, { sm: true, hl: [4, 6], title: T_N11 })}`,
  },

  {
    t: 'Two ways to fix hoisting in Jest',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0"><b>Direct variable inside factory</b></p>
<p style="font-size:18px;margin:6px 0 0">${c('jest.mock(...)')} runs before ${c('const guiGia')}, hitting the Temporal Dead Zone (TDZ) and crashing the whole suite.</p>`,
  `<p style="font-size:19px;margin:0"><b>1)</b> Auto-mock + ${c('jest.mocked(guiThongBao)')} after import (slide 6)</p>
<p style="font-size:18px;margin:6px 0 0"><b>2)</b> Or wrap in a <b>lazy arrow function</b> so ${c('guiGia')} is read only when the test calls it.</p>`
)}
${runTs(`// hoist.spec.ts — lazy wrapper: guiGia exists when the test invokes it
import { RoomsService } from './rooms.service';
const guiGia = jest.fn().mockResolvedValue(undefined);
jest.mock('./thong-bao', () => ({ guiThongBao: (...a: unknown[]) => guiGia(...a) }));

it('phòng 120 chỗ gọi guiGia', async () => {
  await new RoomsService().create({ code: 'HA-101', capacity: 120 });
  expect(guiGia).toHaveBeenCalledTimes(1);
});`, `$ npx jest hoist
Test Suites: 1 passed, 1 total · Tests: 1 passed, 1 total · Time: 1.535 s`, { sm: true, hl: [4], hlOut: [2], title: T_N11 })}`,
  },

  {
    t: 'Speed: ts-jest vs @swc/jest',
    body: `
${benchChart()}
${two(
  box('Benchmark trap we actually hit', 'Without ' + c('.swcrc') + ', SWC fails to parse decorators. Our first benchmark measured <b>failing runs</b> — numbers were meaningless. Always check the exit code and the ' + c('Tests:') + ' line.', 'do2'),
  box('Why @swc/jest is 2× faster', 'SWC is written in Rust and <b>strips TypeScript types without checking them</b> — the exact same trade-off as ' + c('nest build -b swc') + ' (lesson 1.2).', 'lam')
)}`,
  },

  {
    t: 'The @swc/jest trade-off: types and .swcrc',
    body: `
${term(`$ npx jest kieu   # transform: ts-jest   (test passes capacity: '30' — string instead of number)
FAIL src/rooms/kieu.spec.ts
  src/rooms/kieu.spec.ts:4:63 - error TS2322: Type 'string' is not assignable to type 'number'.

$ npx jest kieu   # transform: @swc/jest, NO .swcrc
FAIL src/rooms/kieu.spec.ts
  x Expression expected  ,-[src/rooms/rooms.service.ts:7:1]   7 | @Injectable()

$ npx jest kieu   # transform: @swc/jest + .swcrc
Test Suites: 1 passed, 1 total · Tests: 1 passed, 1 total · Time: 0.384 s`, { sm: true, hl: [3, 7, 10], title: T_N11 })}
${json(`{ "jsc": { "parser": { "syntax": "typescript", "decorators": true },
           "transform": { "legacyDecorator": true, "decoratorMetadata": true },
           "target": "es2022" }, "module": { "type": "commonjs" } }`, { sm: true, hl: [1, 2] })}
${cap('.swcrc — required so SWC parses Nest decorators and emits DI metadata.')}
${box('CI rule if you adopt @swc/jest', 'With ' + c('.swcrc') + ', the broken test passes in 0.384 s. Always pair SWC with ' + c('tsc --noEmit') + ' in CI so type errors still block merges.', 'xanh')}`,
  },

  {
    t: 'Moving the Nest 11 project to Vitest',
    body: `
${ts(`// vitest.config.ts — add vitest, one config file, rename jest.* → vi.*
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { globals: true, include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
          exclude: ['test/quen.e2e-spec.ts'] },
});`, { sm: true, hl: [4, 5] })}
${term(`$ npx vitest run
 RUN  v4.1.12 /home/sv/app
 ✓ src/rooms/rooms.service.spec.ts > RoomsService > phòng ≤ 100 chỗ: không báo admin 10ms
 ✓ src/rooms/hoist.spec.ts > phòng 120 chỗ gọi guiGia 3ms
 ✓ test/rooms.e2e-spec.ts > Rooms (e2e) > POST /rooms hợp lệ ⇒ 201 42ms
 … (3 more passing tests)
 Test Files  3 passed (3)  |  Tests  6 passed (6)  |  Duration  856ms`, { sm: true, hl: [7], title: T_VIT })}
${two(
  box('CommonJS + DI worked unchanged', 'Vitest 4 ran the CommonJS Nest 11 app as-is: its transformer honours ' + c('emitDecoratorMetadata') + ' from ' + c('tsconfig.json') + '.', 'xanh'),
  box('Clearer hoisting + vi.hoisted', 'Vitest explains the hoisted ' + c('vi.mock') + ' error directly and provides ' + c('vi.hoisted(...)') + ' so shared fakes work cleanly (1/1 passed).', 'lam')
)}`,
  },

  {
    t: 'Migration trap: (done) turns red into green',
    body: `
${doneTimeline()}
${two(
  term(`$ npx vitest run done
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  08:09:26
   Duration  203ms (tests 2ms)`, { sm: true, hl: [3], title: T_VIT }),
  term(`$ npx jest done
FAIL src/rooms/done.spec.ts (6.085 s)
  Expected: 2   |   Received: 1
  1 | it('...done callback...', (done) => {
> 2 |   setTimeout(() => { expect(1).toBe(2); done(); }, 10);`, { sm: true, hl: [2, 3], title: T_N11 }),
  'r46'
)}
${box('Before migrating: grep for (done)', 'Vitest passes a <b>test context</b> object as the 1st argument, not a ' + c('done') + ' callback. Rewrite every ' + c('(done)') + ' test with ' + c('async/await') + ' or a Promise first — a "green" migration can silently disable tests.', 'do2')}`,
  },

  {
    t: 'Jest ⇄ Vitest cheat sheet',
    body: `
${bang(['Topic', 'Jest', 'Vitest', 'Verified note'], [
  ['Mocks', c('jest.fn / mock / mocked'), c('vi.fn / mock / mocked'), 'Both hoist ' + c('mock') + '; use ' + c('vi.hoisted') + ' for shared fakes'],
  ['Globals', 'On by default', c('test.globals: true'), 'Or import ' + c('describe / it / expect') + ' from vitest'],
  ['Async callback', c("it('…', (done) => …)"), '<span class="do">Not supported</span> (context)', 'Rewrite with ' + c('async/await') + ' BEFORE migrating'],
  ['Type checking', c('ts-jest') + ' type-checks', '<span class="do">No type check</span>', 'Add ' + c('tsc --noEmit') + ' to CI (same for ' + c('@swc/jest') + ')'],
  ['Open handles', 'Hangs until closed', 'Exits (hides leak)', 'Always call ' + c('app.close()') + ' in both runners'],
], { co: 19, crit: true, hl: [2, 4] })}
${two(
  box('Silent false-pass trap', 'Legacy ' + c('(done)') + ' tests and missing type checks turn red failures into green passes if you skip prep.', 'do2'),
  box('Silent leak trap', 'Vitest exits fast even when ' + c('app.close()') + ' is missing — do not mistake fast exit for clean teardown.', 'lam')
)}`,
  },

  {
    t: 'On the job: safe 2-PR migration plan',
    body: `
<p style="font-size:21px;margin:0">Your OJT lead says: <i>“We are upgrading to Nest 12, please move the tests to Vitest.”</i> Never mix test fixes and runner changes in one giant PR — split into <b>two PRs</b>:</p>
${twoPrFlow()}
${two(
  box('Why two separate PRs?', 'If something breaks in PR 1, you know it is a test bug, not Vitest. Once PR 1 passes and exits cleanly on Jest without ' + c('--forceExit') + ', PR 2 becomes a mechanical runner swap.', 'lam'),
  box('Proof of a real migration', 'Paste before/after test counts in the PR description. If the count drops — or a test you <b>deliberately broke</b> stays green — the migration is <b>not done</b>.', 'do2')
)}`,
  },

  {
    t: 'Exercise: inject a provider, drop jest.mock',
    body: `
${box('Task (15 min)', 'Wrap ' + c('guiThongBao') + ' in an injectable ' + c('ThongBaoService') + ', inject it into ' + c('RoomsService') + ', and rewrite the unit test without ' + c('jest.mock') + ' (use a provider value/override). Which trap disappears?', 'lam')}
${two(
  ts(`// thong-bao.service.ts — wrap legacy helper as provider
@Injectable()
export class ThongBaoService {
  gui(noiDung: string) { return guiThongBao(noiDung); } }
// rooms.service.spec.ts — zero jest.mock, zero hoisting!
const thongBao = { gui: jest.fn() };
beforeEach(async () => {
  thongBao.gui.mockReset();
  const m = await Test.createTestingModule({ providers: [
    RoomsService,
    { provide: ThongBaoService, useValue: thongBao },
  ] }).compile();
  svc = m.get(RoomsService);
});`, { sm: true, hl: [2, 11] }),
  cot(
    term(`$ npx jest
Test Suites: 1 passed, 1 total
Tests:       2 passed, 2 total
Time:        2.527 s

$ npx vitest run  # only jest.fn → vi.fn
 Test Files  1 passed (1)
      Tests  2 passed (2)`, { sm: true, hl: [3, 8], title: 'both runners pass' }),
    box('Why Nest injects small helpers', 'No module mocking, no TDZ hoisting bugs, and the exact same test runs on Vitest by changing only ' + c('jest.fn') + ' ⇒ ' + c('vi.fn') + '.', 'xanh')
  ),
  'r64'
)}`,
  },

  {
    t: 'Interview questions and key terms',
    body: `
${icards([
  [icShield, 'Jest or Vitest for Nest?', 'Nest ≤ 11 CJS: Jest is fine. Nest 12 ESM on Node 22: Vitest (Jest needs Node 24.9+ &amp; ' + c('--experimental-vm-modules') + ').'],
  [icClock, '“Jest did not exit” — fix?', 'Find the unclosed resource (' + c('app.close()') + ', DB pool, Redis, timer) — never slap on ' + c('--forceExit') + '.'],
  [icCode, 'Why jest.mock TDZ error?', 'Calls are hoisted above ' + c('const') + '. Use ' + c('jest.mocked') + ', a lazy wrapper, or ' + c('vi.hoisted') + ' in Vitest.'],
  [icWarn, 'Risks moving to Vitest?', c('(done)') + ' tests turn silently green; type checks vanish; mock nuances. Grep, rewrite, and plant a failure to verify.'],
], 2, { fs: 18 })}
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:2px">
  ${kw('ts-jest / @swc/jest', 'type-checking vs fast strip-only')}
  ${kw('esModuleInterop', 'CJS default import for supertest')}
  ${kw('Hoisting', 'mock() moved above imports &amp; const')}
  ${kw('vi.hoisted', 'declare fakes for hoisted vi.mock')}
  ${kw('Open handle', 'timer/socket keeping Jest alive')}
  ${kw('Test context', 'Vitest 1st arg replacing done')}
</div>`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  'Why did Jest 30 fail on a Nest 12 project under Node 22 — and what two conditions make it pass?',
  'Your e2e suite passes, then hangs in CI even with ' + c('--detectOpenHandles') + '. What is the real fix, and why avoid ' + c('--forceExit') + '?',
  'A test with ' + c('setTimeout(() => { expect(1).toBe(2); done(); }, 10)') + ' passes in 2 ms after moving to Vitest. Why?',
])}
${box('Answers', '<b>1)</b> Nest 12 is ESM-only; Jest 30 needs Node 24.9+ <b>and</b> ' + c('NODE_OPTIONS=--experimental-vm-modules') + ' (or switch to Vitest on Node 22). <b>2)</b> Call ' + c('app.close()') + ' in ' + c('afterAll') + ' so ' + c('onModuleDestroy') + ' clears timers/pools; ' + c('--forceExit') + ' only masks the leak. <b>3)</b> Vitest passes a test context object instead of ' + c('done') + ', so the test returns immediately before the timeout fires.', 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Nest 12 + Jest needs <b>Node 24.9+</b> + ${c('--experimental-vm-modules')}; on Node 22 use <b>Nest 11 + Jest</b> or <b>Vitest</b>. ${c('@nestjs/testing')} is identical in both</li>
<li>Four legacy Jest traps reproduced: missing ${c('esModuleInterop')}, missing ${c('app.close()')} (hang), hoisted ${c('jest.mock')} (TDZ), and SWC without ${c('.swcrc')} or type checking</li>
<li>Vitest 4 runs CJS Nest apps via ${c('jest.*')} → ${c('vi.*')} (add ${c('tsc --noEmit')} in CI)</li>
<li>Rewrite ${c('(done)')} callback tests <b>before</b> migrating — or broken tests silently turn green</li>
<li>Inject small helpers as providers to drop module mocking in both runners</li>
</ul>
${box('Go deeper', 'Testing 3.2 (Mock module &amp; ' + c('vi.hoisted') + ') · Testing 8.4 (Suite speed) · NestJS 1.2 (SWC &amp; types) · Docs: <b>jestjs.io/docs/ecmascript-modules</b> · <b>vitest.dev/guide/migration</b>', 'lam')}`,
  },
]);
