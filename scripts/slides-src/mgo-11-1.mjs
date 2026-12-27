/**
 * mgo-11-1 — MongoDB · Chapter 11 · Lesson 11.1 "Final project brief and rubric" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 11 · Lesson 11.1). Mọi mã và output mongosh/terminal chép nguyên từ bài web.
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-11-1',
  code: 'MGO 11.1',
  title: 'Final project brief and rubric',
  sub: 'Repository contract · SO-DO.md · kiem-du-an.js · 100-point rubric',
};

/* SVG 1: Ẩn dụ xin giấy phép xây nhà vs nộp hồ sơ bảo vệ dự án. */
const permitSvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="mPerm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mPermB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <!-- Hàng trên: Building permit -->
  <rect x="6" y="8" width="546" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#b85a2b">BUILDING PERMIT — inspector reads the folder first</text>
  <rect x="24" y="48" width="160" height="72" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="104" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Drawings</text>
  <text x="104" y="104" text-anchor="middle" font-size="16" fill="#666">structure plan</text>
  <rect x="199" y="48" width="160" height="72" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="279" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Load tests</text>
  <text x="279" y="104" text-anchor="middle" font-size="16" fill="#666">measured limits</text>
  <rect x="374" y="48" width="160" height="72" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="454" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Sign-off</text>
  <text x="454" y="104" text-anchor="middle" font-size="16" fill="#666">electrician OK</text>

  <line x1="556" y1="71" x2="612" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#mPerm)"/>
  <rect x="618" y="24" width="224" height="94" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="730" y="61" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Gate check</text>
  <text x="730" y="88" text-anchor="middle" font-size="16" fill="#555">missing 1 doc =</text>
  <text x="730" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no site visit</text>

  <line x1="846" y1="71" x2="902" y2="71" stroke="#b85a2b" stroke-width="3" marker-end="url(#mPerm)"/>
  <rect x="908" y="24" width="194" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1005" y="65" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Site walk</text>
  <text x="1005" y="92" text-anchor="middle" font-size="16" fill="#555">inspect the house</text>

  <!-- Đường nối đối chiếu -->
  <line x1="279" y1="136" x2="279" y2="162" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="730" y1="120" x2="730" y2="174" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="1005" y1="120" x2="1005" y2="174" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="5 4"/>

  <!-- Hàng dưới: Your MongoDB project -->
  <rect x="6" y="166" width="546" height="126" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="192" font-size="18" font-weight="800" fill="#245077">YOUR REPOSITORY — committee reads files in order</text>
  <rect x="24" y="206" width="160" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="104" y="237" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">README.md</text>
  <text x="104" y="262" text-anchor="middle" font-size="16" fill="#666">clone &amp; run</text>
  <rect x="199" y="206" width="160" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="279" y="237" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">THIET-KE.md</text>
  <text x="279" y="262" text-anchor="middle" font-size="16" fill="#666">query → schema</text>
  <rect x="374" y="206" width="160" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="454" y="237" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">SO-DO.md</text>
  <text x="454" y="262" text-anchor="middle" font-size="16" fill="#666">real numbers</text>

  <line x1="556" y1="229" x2="612" y2="229" stroke="#336791" stroke-width="3" marker-end="url(#mPermB)"/>
  <rect x="618" y="182" width="224" height="94" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="730" y="219" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Self-check</text>
  <text x="730" y="246" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">kiem-du-an.js</text>
  <text x="730" y="267" text-anchor="middle" font-size="16" fill="#555">finds ✘ early</text>

  <line x1="846" y1="229" x2="902" y2="229" stroke="#336791" stroke-width="3" marker-end="url(#mPermB)"/>
  <rect x="908" y="182" width="194" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1005" y="223" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Defence Q&amp;A</text>
  <text x="1005" y="250" text-anchor="middle" font-size="16" fill="#555">open code &amp; defend</text>
</svg>`;

/* SVG 2: Cấu trúc thư mục hợp đồng của du-an-mongodb/. */
const repoSvg = () => {
  const col = (x, w, hTitle, mau, bg, items) => {
    let s = `<rect x="${x}" y="68" width="${w}" height="316" rx="12" fill="${bg}" stroke="${mau}" stroke-width="2.5"/>` +
      `<rect x="${x}" y="68" width="${w}" height="40" rx="10" fill="${mau}"/>` +
      `<text x="${x + 14}" y="95" font-size="18" font-weight="800" fill="#fff">${hTitle}</text>`;
    items.forEach(([f, d], i) => {
      const y = 132 + i * 52;
      const head = f.startsWith('(')
        ? `<text x="${x + 12}" y="${y}" font-size="16" font-style="italic" fill="#555">${f}</text>`
        : `<text x="${x + 12}" y="${y}" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">${f}</text>`;
      s += head + `<text x="${x + 12}" y="${y + 20}" font-size="16" fill="#555">${d}</text>`;
    });
    return s;
  };
  return `<svg viewBox="0 0 1110 390" width="1110" height="390" font-family="Arial">
    <rect x="330" y="4" width="450" height="44" rx="10" fill="#404040"/>
    <text x="555" y="33" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Menlo,monospace">du-an-mongodb/</text>
    <line x1="555" y1="48" x2="555" y2="58" stroke="#8a8a8a" stroke-width="2.5"/>
    <line x1="142" y1="58" x2="972" y2="58" stroke="#8a8a8a" stroke-width="2.5"/>
    <line x1="142" y1="58" x2="142" y2="68" stroke="#e08a1e" stroke-width="2.5"/>
    <line x1="422" y1="58" x2="422" y2="68" stroke="#336791" stroke-width="2.5"/>
    <line x1="692" y1="58" x2="692" y2="68" stroke="#2f7d4f" stroke-width="2.5"/>
    <line x1="972" y1="58" x2="972" y2="68" stroke="#b85a2b" stroke-width="2.5"/>
    ${col(4, 276, 'Root docs &amp; infra', '#e08a1e', '#fffaf5', [
      ['README.md', 'clean clone + every command'],
      ['THIET-KE.md', 'queries → schema &amp; growth'],
      ['SO-DO.md', 'all measured numbers'],
      ['compose.yaml', '3-node RS, 127.0.0.1, mem'],
      ['.env.example', 'var names only, no secrets'],
    ])}
    ${col(294, 256, 'db/ — schema &amp; scripts', '#336791', '#f6fafe', [
      ['01-validator.js', '$jsonSchema every coll'],
      ['02-index.js', 'comment: which query'],
      ['03-nguoi-dung.js', 'least-priv user via env'],
      ['nap-du-lieu.js', 'deterministic seed data'],
      ['truy-van-chinh.js', 'TRUY_VAN for self-check'],
    ])}
    ${col(564, 256, 'app/ &amp; test/', '#2f7d4f', '#f4fbf6', [
      ['app/', 'Express+Mongoose or'],
      ['(API backend)', 'Spring Boot + Spring Data'],
      ['test/dong-thoi.*', 'concurrent critical op'],
      ['test/chen-toan-tu.*', '$ne, $regex on all inputs'],
    ])}
    ${col(834, 272, 'van-hanh/ — ops &amp; drills', '#b85a2b', '#fdf7f3', [
      ['sao-luu.sh', 'nightly backup script'],
      ['kiem-khoi-phuc.sh', 'auto restore + counts'],
      ['hon-loan.sh', 'kill-primary failover'],
      ['do-tai.mjs', 'open-model load test'],
      ['postmortem-dien-tap.md', 'PITR drill write-up'],
    ])}
  </svg>`;
};

/* SVG 3: Bản đồ 6 mục của tệp số đo SO-DO.md. */
const sodoSvg = () => {
  const tiles = [
    ['1. Main queries', 'explain before/after · plan &amp; ms', '#336791'],
    ['2. Concurrency', 'invariant · N×M procs · 0 fails', '#e08a1e'],
    ['3. Failover drill', 'election s · API err s · 0 lost', '#c0392b'],
    ['4. Recovery', 'backup · exit 0 · PITR RPO/RTO', '#2f7d4f'],
    ['5. Load test (open)', 'rate · p50/p95/p99 · bottleneck', '#245077'],
    ['6. Known limits', 'honest gaps — committee asks', '#b85a2b'],
  ];
  let s = `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">` +
    `<rect x="4" y="4" width="1102" height="42" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>` +
    `<text x="20" y="31" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">SO-DO.md</text>` +
    `<text x="132" y="31" font-size="17" fill="#404040">— project &lt;name&gt; · machine: &lt;CPU, RAM, container mem_limit&gt; · date: …</text>`;
  tiles.forEach(([t, d, m], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 4 + col * 372, y = 60 + row * 92;
    s += `<rect x="${x}" y="${y}" width="358" height="80" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
      `<rect x="${x}" y="${y}" width="10" height="80" rx="4" fill="${m}"/>` +
      `<text x="${x + 22}" y="${y + 32}" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
      `<text x="${x + 22}" y="${y + 60}" font-size="16" fill="#555">${d}</text>`;
  });
  return s + '</svg>';
};

/* SVG 4: Thanh phân bổ 100 điểm rubric (7 tiêu chí). */
const rubricBar = () => {
  const segs = [
    ['Schema', '20', 222, '#336791'],
    ['Indexes', '20', 222, '#245077'],
    ['Concurrency', '15', 166, '#e08a1e'],
    ['Availability', '15', 166, '#2f7d4f'],
    ['Reports', '10', 111, '#b85a2b'],
    ['Security', '10', 111, '#c0392b'],
    ['Explain', '10', 112, '#6b4c9a'],
  ];
  let x = 0, s = `<svg viewBox="0 0 1110 92" width="1110" height="92" font-family="Arial">`;
  segs.forEach(([t, pts, w, m], i) => {
    const rx = i === 0 || i === segs.length - 1 ? 6 : 0;
    s += `<rect x="${x}" y="4" width="${w - 2}" height="54" rx="${rx}" fill="${m}"/>` +
      `<text x="${x + w / 2 - 1}" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${t}</text>` +
      `<text x="${x + w / 2 - 1}" y="49" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" opacity=".92">${pts} pts</text>`;
    x += w;
  });
  return s + `<text x="555" y="83" text-anchor="middle" font-size="16" fill="#666">Total = 100 pts (÷ 10 = 10-point defence rubric) · This slide covers the first 55 points</text></svg>`;
};

/* SVG 5: Kế hoạch hoàn thiện hai tuần (14 ngày, kiểu Gantt). */
const twoWeekSvg = () => {
  const rows = [
    ['Days 1–2', 'Clean clone', 1, 2, '#336791', 'right', 'delete all, follow README in a new folder'],
    ['Days 3–5', 'Design &amp; check', 3, 5, '#245077', 'right', 'THIET-KE.md (M1–3); fix all ✘ in script §1–3'],
    ['Days 6–8', 'Core drills', 6, 8, '#e08a1e', 'right', 'concurrency, failover, restore → §2–4'],
    ['Days 9–10', 'Security', 9, 10, '#c0392b', 'left', 'auth + app user + injection + secret scan'],
    ['Days 11–12', 'Load test', 11, 12, '#2f7d4f', 'left', 'open-model do-tai.mjs → SO-DO.md §5–6'],
    ['Days 13–14', 'Rehearse', 13, 14, '#b85a2b', 'left', '18 questions out loud + AI defence room'],
  ];
  const x0 = 240, dw = 860 / 14;
  let s = `<svg viewBox="0 0 1110 368" width="1110" height="368" font-family="Arial">` +
    `<rect x="${x0}" y="4" width="430" height="30" rx="6" fill="#eef4fa"/><text x="${x0 + 215}" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">WEEK 1 (Days 1–7)</text>` +
    `<rect x="${x0 + 430}" y="4" width="430" height="30" rx="6" fill="#fff7ef"/><text x="${x0 + 645}" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">WEEK 2 (Days 8–14)</text>`;
  for (let d = 0; d <= 14; d++) {
    const gx = x0 + d * dw;
    s += `<line x1="${gx}" y1="38" x2="${gx}" y2="360" stroke="${d === 7 ? '#e08a1e' : '#e5e5e5'}" stroke-width="${d === 7 ? 2 : 1}"${d === 7 ? ' stroke-dasharray="6 4" opacity="0.6"' : ''}/>`;
    if (d < 14) s += `<text x="${gx + dw / 2}" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#777">${d + 1}</text>`;
  }
  rows.forEach(([day, title, a, b, m, side, desc], i) => {
    const y = 66 + i * 48;
    const bx = x0 + (a - 1) * dw + 2, bw = (b - a + 1) * dw - 4;
    const plainLen = desc.replace(/&amp;/g, '&').length;
    const pillW = Math.round(plainLen * 8.1) + 14;
    s += `<text x="6" y="${y + 22}" font-size="17" font-weight="800" fill="${m}">${day}</text>` +
      `<text x="104" y="${y + 22}" font-size="17" font-weight="700" fill="#333">${title}</text>` +
      `<rect x="${bx}" y="${y}" width="${bw}" height="34" rx="8" fill="${m}"/>` +
      `<text x="${bx + bw / 2}" y="${y + 23}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${a}–${b}</text>`;
    if (side === 'right') {
      s += `<rect x="${bx + bw + 6}" y="${y + 5}" width="${pillW}" height="24" rx="4" fill="#fff" fill-opacity="0.94"/>` +
        `<text x="${bx + bw + 12}" y="${y + 23}" font-size="16" fill="#404040" paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round">${desc}</text>`;
    } else {
      s += `<rect x="${bx - 6 - pillW}" y="${y + 5}" width="${pillW}" height="24" rx="4" fill="#fff" fill-opacity="0.94"/>` +
        `<text x="${bx - 12}" y="${y + 23}" text-anchor="end" font-size="16" fill="#404040" paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round">${desc}</text>`;
    }
  });
  return s + '</svg>';
};

/* SVG 6: Sự cố lộ khoá Uber 2016 (nguồn FTC 12/04/2018). */
const uberSvg = () => {
  const stepsU = [
    ['1. Key posted', ['Engineer uploads an', 'access key to a', 'code-sharing site'], '#e08a1e', '#fff7ef'],
    ['2. Cloud breach', ['Intruders reach Uber', 'cloud storage &amp; pull', 'unencrypted files'], '#c0392b', '#fdf0ee'],
    ['3. Data exposed', ['25M names + emails', '22M phone numbers', '600k driver licences'], '#a52a1d', '#fdf0ee'],
    ['4. Cover-up', ['Paid $100k bounty', '(Nov 2016); disclosed', 'only in Nov 2017'], '#6b4c9a', '#f5f1fa'],
  ];
  let s = `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">` +
    `<defs><marker id="mUb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  stepsU.forEach(([h, lines, m, bg], i) => {
    const x = 4 + i * 282;
    s += `<rect x="${x}" y="8" width="252" height="162" rx="12" fill="${bg}" stroke="${m}" stroke-width="2.5"/>` +
      `<text x="${x + 126}" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${h}</text>`;
    lines.forEach((l, k) => {
      s += `<text x="${x + 126}" y="${78 + k * 28}" text-anchor="middle" font-size="17" fill="#333">${l}</text>`;
    });
    if (i < 3) s += `<line x1="${x + 256}" y1="89" x2="${x + 278}" y2="89" stroke="#b85a2b" stroke-width="3" marker-end="url(#mUb)"/>`;
  });
  return s + `<text x="555" y="198" text-anchor="middle" font-size="16" fill="#666">Source: US Federal Trade Commission (FTC), expanded settlement press release (12 Apr 2018)</text></svg>`;
};

/* Icon nét mảnh 1 màu nhấn cho thẻ yêu cầu chức năng. */
const icoApi = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M8 15h3M14 15h2"/>', '#336791');
const icoChart = iconSvg('<path d="M3 20h18M7 16v-5M12 16V7M17 16v-8"/>', '#e08a1e');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 11 — Final project and…', bai: '11.1' }, [
  {
    cover: true,
    t: 'Final project brief<br>and rubric',
    sub: 'Turn ten milestones into one runnable repository —<br>measured numbers, self-check script, and 100-point rubric.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>The exact <b>repository contract</b> (<code class="i">du-an-mongodb/</code>) that a stranger can clone and run</li>
<li><b>Functional</b> and <b>numeric non-functional</b> requirements — every claim paired with proof</li>
<li>How to build <code class="i">SO-DO.md</code> and run the read-only self-check <code class="i">kiem-du-an.js</code></li>
<li>The <b>100-point rubric</b> (7 criteria) and the 5 real reasons projects lose points</li>
<li>A <b>two-week finishing plan</b> and why a leaked key in git history is already public (Uber, 2016)</li>
</ul>
${box('How this connects', 'The topics, ten milestones, 18 committee questions, and AI defence room live in the project lessons. This lesson defines <b>the exact file package you hand in</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example: a building permit',
    body: `
${permitSvg()}
<p style="font-size:23px;margin:0">An inspector does not start by walking through the house — they read the <b>folder</b> first. Missing one document means no visit. A defence committee reads your repository the exact same way.</p>
${two(
  box('What ten milestones gave you', 'Schema, indexes, reports, concurrency, failover, backups, auth, and load testing — built piece by piece.', 'lam'),
  box('What Chapter 11 turns them into', 'One self-contained repository where <b>README → Design → Numbers</b> hold up before a single question is asked.', 'xanh'),
)}`,
  },

  {
    t: 'What you hand in: the repository contract',
    body: `
${repoSvg()}
${box('Contract, not a suggestion', 'Both the committee and <code class="i">kiem-du-an.js</code> look for these files by name. A stranger must be able to clone the repo, run <code class="i">docker compose up</code> + <b>1 seed command</b>, and reproduce every claim.', 'xanh')}`,
  },

  {
    t: 'Functional requirements (every topic)',
    giua: true,
    body: `
${icards([
  [icoApi, 'Main API flows (M2 & M8)', 'Create, list with filters, detail, update, and cancel / soft delete — exposed <b>through the API</b>, not only in <code class="i">mongosh</code>.'],
  [icoChart, '3+ aggregation reports (M5)', 'At least three reports written as aggregation pipelines — including <b>one by day or month in Vietnam time</b>.'],
  [icoLock, '1 critical concurrent op (M6)', 'An operation where <b>money, stock, or a seat</b> is at stake, proven correct under parallel load.'],
  [icoShield, 'Hardened login & search (M9)', 'Login and search endpoints — and every input route — resist <b>operator injection</b> (<code class="i">$ne</code>, <code class="i">$regex</code>).'],
], 2, { fs: 20 })}
${box('Every topic shares this bar', 'Whether your project is a shop, clinic, cinema, or ticketing system, all four functional pillars must work end-to-end through your backend API.', 'lam')}`,
  },

  {
    t: 'Non-functional requirements — with numbers',
    body: `
${bang(['Area', 'Requirement', 'Proof'], [
  ['Queries', 'No <code class="i">COLLSCAN</code> on a main screen; keys &amp; docs examined ≤ 3× returned', '<code class="i">kiem-du-an.js</code> §3, <code class="i">explain</code> in <code class="i">SO-DO.md</code>'],
  ['Documents', 'Largest doc &lt; 1 MB today; estimated &lt; 4 MB after 1 year of growth', 'Script §2 + estimate in <code class="i">THIET-KE.md</code>'],
  ['Durability', '<code class="i">w: "majority"</code>; killing primary during writes loses 0 acked writes', '<code class="i">hon-loan.sh</code> output (Lesson 7.2)'],
  ['Recovery', 'Nightly backup auto-restored (exit code + counts); PITR drill', '<code class="i">kiem-khoi-phuc.sh</code> (10.1), drill postmortem'],
  ['Security', 'Auth on; least-privilege app user; no secret in any commit', 'Script §5, <code class="i">03-nguoi-dung.js</code>, gitleaks scan'],
  ['Performance', '<code class="i">p99</code> under your target at your stated rate (open-model test)', '<code class="i">do-tai.mjs</code> output (Lesson 10.4)'],
], { crit: true, co: 18 })}
${box('Every claim needs evidence', '“Fast” and “reliable” earn zero points without measurements. Each row pairs a hard threshold with the exact artefact that proves it.', 'xanh')}`,
  },

  {
    t: 'The numbers file: SO-DO.md',
    body: `
${sodoSvg()}
${bang(['Screen / endpoint', 'Index', 'Before: plan · exam/ret · ms', 'After: plan · exam/ret · ms'], [
  ['đơn của tôi', '<code class="i">{khach, tao:-1}</code>', '<span class="do">SORT←COLLSCAN · 2000/13 · 1</span>', '<span class="xanh">LIMIT←FETCH←IXSCAN · 13/13 · 1</span>'],
], { cap: 'Example measured row from SO-DO.md §1 (fill every section from real runs)', co: 18 })}
${box('Why state machine & command?', 'A number nobody can re-run looks invented. Always record your CPU, RAM, container <code class="i">mem_limit</code>, date, and exact replay command.', 'lam')}`,
  },

  {
    t: 'Self-check script: kiem-du-an.js',
    body: `
${layers([
  { t: '1. Schema validation', s: 'Chapter 1', mau: '#336791', ben: 'Checks $jsonSchema, action/level on every coll' },
  { t: '2. Doc shapes &amp; size', s: 'Chapters 1, 3', mau: '#245077', ben: '$sample 1000 docs; flags &gt; 3 shapes or &gt; 1 MB' },
  { t: '3. Indexes &amp; explain', s: 'Chapter 4', mau: '#e08a1e', ben: '$indexStats + explain on your TRUY_VAN list' },
  { t: '4. Availability', s: 'Chapters 6, 7', mau: '#2f7d4f', ben: '3 data-bearing members + default w=majority' },
  { t: '5. Security', s: 'Chapter 9', mau: '#c0392b', ben: 'Auth enabled, bindIp scope, TLS mode' },
], { bh: 46, gap: 10, fs: 20 })}
${mongosh(`// db/truy-van-chinh.js — read-only check: ✔ pass · ⚠ inspect · ✘ loses points
const TRUY_VAN = [
  { ten: 'đơn của tôi', coll: 'orders', loc: { customerId: 'KH0042' }, sapXep: { createdAt: -1 } },
  { ten: 'đơn chờ giao ở Huế', coll: 'orders',
    loc: { status: 'PAID', 'shipTo.city': 'Huế' }, sapXep: { createdAt: 1 } },
  { ten: 'sách theo giá', coll: 'products',
    loc: { category: 'book', price: { $lte: NumberDecimal('300000') } }, sapXep: { price: 1 } },
];`, { sm: true })}`,
  },

  {
    t: 'Before: kiem-du-an.js on raw CT Shop',
    body: `
${term(`$ docker exec mgo-lab mongosh --quiet /demo/ctshop-seed.js
ctshop: customers=200 products=60 orders=2000
$ docker exec mgo-lab mongosh --quiet ctshop --eval "var TV=\\"/demo/truy-van-ctshop.js\\"" /demo/kiem-du-an.js
== ctshop: 3 collection ==
-- 1. Schema có kiểm hợp lệ (Chương 1) --
✘ orders: không có validator — gõ sai tên trường vẫn được ghi
…
-- 3. Index (Chương 4) --
✘ truy vấn "đơn của tôi": SORT ← COLLSCAN · trả 13 · quét 0 khoá / 2000 tài liệu · 1 ms
✘ truy vấn "đơn chờ giao ở Huế": SORT ← COLLSCAN · trả 20 · quét 0 khoá / 2000 tài liệu · 1 ms
✘ truy vấn "sách theo giá": SORT ← COLLSCAN · trả 5 · quét 0 khoá / 60 tài liệu · 0 ms
✘ replica set rs0: 1 thành viên mang dữ liệu — cần 3 để mất một máy vẫn ghi majority
✘ xác thực: TẮT — ai tới được cổng là đọc/xoá được hết (làn sóng tống tiền 2017)
== TỔNG: 6 ✔ · 3 ⚠ · 8 ✘ ==`, { sm: true, hl: [6, 9, 10, 11, 14] })}
${box('Baseline diagnosis: 8 ✘', 'Freshly loaded CT Shop (as in Section 0) fails on <b>3 missing validators</b> (orders, customers, products), <b>3 SORT ← COLLSCAN queries</b>, a <b>1-node replica set</b>, and <b>disabled auth</b>.', 'do2')}`,
  },

  {
    t: 'Fix queries & validation in 4 commands',
    body: `
${flow([
  { t: '8 ✘ (Before)', s: 'no validators · 3 COLLSCAN', mau: '#c0392b' },
  { t: 'Fix (4 commands)', s: '3 ESR indexes + 1 validator', mau: '#e08a1e' },
  { t: '4 ✘ (After)', s: 'IXSCAN 13/13 · 20/20 · 5/5', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
${mongosh(`db.orders.createIndex({ customerId: 1, createdAt: -1 })
db.orders.createIndex({ status: 1, "shipTo.city": 1, createdAt: 1 })
db.products.createIndex({ category: 1, price: 1 })
db.runCommand({ collMod: "orders", validator: { $jsonSchema: { bsonType: "object",
  required: ["customerId", "status", "items", "total", "createdAt"],
  properties: {
    status: { enum: ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] },
    total: { bsonType: "decimal" },
    items: { bsonType: "array", minItems: 1, maxItems: 50 }
} } } })`, { sm: true, hl: [1, 2, 3, 4] })}
${box('ESR + strict schema', 'Each compound index puts <b>Equality</b> first, then <b>Sort / Range</b> (Chapter 4). The <code class="i">$jsonSchema</code> validator locks down required fields, enum status, Decimal128 totals, and max 50 items.', 'xanh')}`,
  },

  {
    t: 'After: re-running kiem-du-an.js',
    body: `
${term(`$ docker exec mgo-lab mongosh --quiet ctshop --eval "var TV=\\"/demo/truy-van-ctshop.js\\"" /demo/kiem-du-an.js
== ctshop: 3 collection ==
-- 1. Schema có kiểm hợp lệ (Chương 1) --
✔ orders: validator $jsonSchema · error/strict
✘ customers: không có validator — gõ sai tên trường vẫn được ghi
…
-- 3. Index (Chương 4) --
⚠ orders: 2 index ngoài _id · chưa được dùng từ lúc khởi động: status_1_shipTo.city_1_createdAt_1, …
✔ truy vấn "đơn của tôi": LIMIT ← FETCH ← IXSCAN · trả 13 · quét 13 khoá / 13 tài liệu · 0 ms
✔ truy vấn "đơn chờ giao ở Huế": LIMIT ← FETCH ← IXSCAN · trả 20 · quét 20 khoá / 20 tài liệu · 1 ms
✔ truy vấn "sách theo giá": LIMIT ← FETCH ← IXSCAN · trả 5 · quét 5 khoá / 5 tài liệu · 0 ms
✘ replica set rs0: 1 thành viên mang dữ liệu — cần 3 để mất một máy vẫn ghi majority
✘ xác thực: TẮT — ai tới được cổng là đọc/xoá được hết (làn sóng tống tiền 2017)
== TỔNG: 8 ✔ · 5 ⚠ · 4 ✘ ==`, { sm: true, hl: [4, 8, 9, 10, 11, 14] })}
${two(
  box('All 3 main queries now ✔', 'Every query flipped from <code class="i">SORT ← COLLSCAN</code> to <code class="i">IXSCAN</code> reading exact counts: <b>13/13</b>, <b>20/20</b>, and <b>5/5</b>.', 'xanh'),
  box('Why 4 ✘ remain in this demo', 'The Lesson 0.2 lab is intentionally 1 node + auth off. Your project uses a <b>3-node set + auth</b> (Labs 7.1, 9.5) + validators on all collections.', 'lam'),
)}`,
  },

  {
    t: 'Trap: $indexStats says 0 — do not drop',
    body: `
${runMongo(`db.orders.find({ customerId: "KH0042" }).sort({ createdAt: -1 }).toArray().length
db.orders.aggregate([{ $indexStats: {} }])
  .toArray().map((x) => x.name + ": " + x.accesses.ops)`, `13
[
  'customerId_1_createdAt_-1: 1',
  'status_1_shipTo.city_1_createdAt_1: 0',
  '_id_: 0'
]`, { sm: true, hlOut: [3, 4] })}
${vsd(
  `<p style="margin:0;font-size:20px"><b>Drop immediately when <code class="i">ops === 0</code></b></p>
<ul style="font-size:19px;margin-top:6px">
<li>The counter <b>resets to 0</b> on every node restart.</li>
<li><code class="i">explain()</code> is <b>not counted</b> — only real queries increment it.</li>
<li>A monthly-report index looks unused for <b>29 days</b>!</li>
</ul>`,
  `<p style="margin:0;font-size:20px"><b>Hide first, observe a full cycle, then drop</b></p>
<ul style="font-size:19px;margin-top:6px">
<li>Check <code class="i">$indexStats</code> on <b>every replica set member</b>.</li>
<li>Call <code class="i">hideIndex()</code> (Lesson 4.4) and watch slow-query logs.</li>
<li>Wait one <b>full business cycle</b> before dropping for good.</li>
</ul>`,
)}`,
  },

  {
    t: 'Rubric (1/2): schema, indexes & concurrency',
    body: `
${rubricBar()}
${bang(['Criterion (defence)', 'Excellent (100%)', 'Pass (~60%)', 'Loses the points'], [
  ['Schema from queries<br>(20 → 2)', 'Every embed/ref traced to a query in <code class="i">THIET-KE.md</code>; 1-yr largest-doc estimate; ≥1 pattern on purpose', 'Design doc exists; choices mostly justified', 'Copied from ER diagram; unbounded array; “it was easier”'],
  ['Indexes &amp; evidence<br>(20 → 2)', 'All main queries ✔ in script; before/after <code class="i">explain</code> in <code class="i">SO-DO.md</code>; ESR; 1 index <i>not</i> created + why', 'Main queries use an index, some <code class="i">SORT</code> left', '<code class="i">COLLSCAN</code> on a main screen; 1 index per field “just in case”'],
  ['Correct under concurrency<br>(15 → 1.5)', 'Invariant named; atomic op or transaction; N-process parallel test, 0 violations, re-runnable', 'Correct code, tested only sequentially', 'Check-then-act; no concurrent test'],
], { crit: true, co: 17 })}
${box('What earns Excellent on these 55 pts', 'Trace every schema choice to a query, pair before/after <code class="i">explain</code> with one index you deliberately skipped, and prove your concurrency invariant with a re-runnable parallel run.', 'xanh')}`,
  },

  {
    t: 'Rubric (2/2): reports, resilience & security',
    body: `
${bang(['Criterion (defence)', 'Excellent (100%)', 'Pass (~60%)', 'Loses the points'], [
  ['Reports<br>(10 → 1)', 'Verified by independent count; Vietnam time zone; first stage uses an index', 'Correct numbers', 'UTC month boundaries; <code class="i">double</code> for money'],
  ['Availability &amp; recovery<br>(15 → 1.5)', '3-node RS; kill primary during writes → 0 acked lost; auto restore check; PITR drill documented', 'Replica set + backup restored once', 'Single node; backup never restored'],
  ['Security<br>(10 → 1)', 'Auth on; least-privilege app user; injection tests on every input route; no secret in git history', 'Auth on, one app user', 'Auth off; root user in app; key in a commit'],
  ['Explaining<br>(10 → 1)', 'Answers with code open; names trade-offs and known limits honestly', 'Explains what the code does', 'Cannot explain own code'],
], { crit: true, co: 17 })}
${box('Scoring rule', 'Each criterion is graded out of 10× its defence weight (total 100), then divided back by 10. <b>Excellent</b> = full share · <b>Pass</b> ≈ 60% · right column loses the criterion.', 'lam')}`,
  },

  {
    t: 'Where projects really lose points',
    giua: true,
    body: `
${vsd(
  `<ul style="font-size:19px">
<li><b>Author-only README:</b> missing seed step, hard-coded path, or port clash</li>
<li><b>Unreproducible <code class="i">SO-DO.md</code>:</b> numbers with no command or machine specs</li>
<li><b>Sequential “concurrency” test:</b> processes started one after another</li>
<li><b>Mixed money types:</b> <code class="i">double</code> in one collection, <code class="i">Decimal128</code> in another</li>
<li><b>Real secret in git:</b> password in <code class="i">compose.yaml</code> or a deleted file’s history</li>
</ul>`,
  `<ul style="font-size:19px">
<li><b>Clean-clone tested:</b> fresh folder, follow <code class="i">README.md</code> word for word</li>
<li><b>Full provenance:</b> exact command + CPU, RAM, container <code class="i">mem_limit</code></li>
<li><b>True parallel launch:</b> N processes hit the critical operation simultaneously</li>
<li><b>Decimal128 everywhere:</b> enforced by <code class="i">$jsonSchema</code> on all money fields</li>
<li><b>Zero secrets in history:</b> <code class="i">.env.example</code> placeholders + history scan + rotation</li>
</ul>`,
  '✗ Five real point-killers',
  '✓ How to pass cleanly',
)}
${box('Pre-submission veto', 'Any single mistake on the left can cost an entire rubric row — verify all five before you share your repository link.', 'do2')}`,
  },

  {
    t: 'A two-week finishing plan',
    body: `
${twoWeekSvg()}
${box('Start with the clean-clone test on Days 1–2', 'Do not wait until Day 14 to test setup on a fresh folder — missing seeds, <code class="i">chmod +x</code>, and port conflicts always hide on the author’s machine.', 'xanh')}`,
  },

  {
    t: "Hacker's corner: leaked key (Uber, 2016)",
    body: `
${uberSvg()}
${two(
  cot(
    box('Deleting a file does not erase git history', 'A secret in <b>any commit</b> is public the instant the repository is shared. Removing the file later changes nothing — <b>rotating the credential</b> is the only real fix.', 'do2'),
    `<p style="font-size:18px;margin:0">Keep only ${c('.env.example')} with placeholders (like ${c('$MK')}); read real passwords from env in ${c('db/03-nguoi-dung.js')}.</p>`,
  ),
  cot(
    term(`$ gitleaks detect
$ git log -p | grep -i -E "password|secret|key"`, { title: 'scan full git history before sharing', sm: true }),
    box('If a real secret leaked', '1) <b>Rotate it immediately</b> · 2) check access/audit logs · 3) optionally rewrite history &amp; add a pre-commit scanner.', 'xanh'),
  ),
)}`,
  },

  {
    t: 'On the job & pre-hand-in practice',
    body: `
${two(
  cot(
    box('On the job: deliverables package', 'At the end of an outsourcing contract you hand over source code, a deployment guide, a test report, and known issues. Client engineers run your guide during <b>UAT</b> — if step 3 fails, the payment milestone moves.', 'lam'),
    box('Why practise this now?', 'Your <code class="i">README.md</code>, <code class="i">SO-DO.md</code>, and <b>Known limits</b> section are a miniature version of a real production handover.', 'xanh'),
  ),
  cot(
    `<div style="font-weight:800;font-size:21px;color:#b85a2b">Practice — verify before submitting</div>` +
    `<div style="font-size:19px">${steps([
      'Write <code class="i">db/truy-van-chinh.js</code> and run <code class="i">kiem-du-an.js</code> → <b>0 ✘</b> in §1–3 (<code class="i">IXSCAN</code>, examined ≈ returned), 3 data nodes + <code class="i">w=majority</code>, auth on.',
      '<b>Clean-clone test:</b> clone into a fresh folder, follow only <code class="i">README.md</code> → <b>0 failed steps</b> (watch seed assumptions, <code class="i">chmod +x</code>, port clashes).',
      '<b>Scan git history:</b> count password-like commits → <b>0 real secrets</b>; placeholders are fine, <b>rotate</b> anything real.',
    ])}</div>`,
    box('Lab note on TLS', 'A <code class="i">⚠</code> for TLS in §5 is acceptable on a local lab as long as you state it clearly in <b>Known limits</b>.'),
  ),
  'r46',
)}`,
  },

  {
    t: 'Check yourself: 3 interview questions',
    giua: true,
    body: `
${steps([
  '“Walk me through how you would hand this database over to an operations team.”',
  '“How do you know an index is unused?”',
  '“Someone committed a database password six months ago and deleted it the next day. Are we safe?”',
])}
${box('Model answers', `
<p style="margin:0 0 8px;font-size:20px;line-height:1.42"><b>1)</b> Put a runbook in the repo: start, seed, backup &amp; auto-restore check, alert owners (4 metric groups, Lesson 10.2), failover drill results, users/roles, and known limits — numbers from <code class="i">SO-DO.md</code>, never memory.</p>
<p style="margin:0 0 8px;font-size:20px;line-height:1.42"><b>2)</b> Check <code class="i">$indexStats</code> over a full business cycle on <b>every member</b> (per-node, resets on restart, ignores <code class="i">explain</code>), then <code class="i">hideIndex()</code> and watch slow-query logs before dropping.</p>
<p style="margin:0;font-size:20px;line-height:1.42"><b>3)</b> <b>No.</b> It remains in git history and every clone/fork. <b>Rotate it now</b>, inspect audit/access logs, then clean history if needed and add a pre-commit secret scanner.</p>`, 'xanh')}
${box('How to rehearse', 'Say all three answers out loud before reading the green box — at defence, the committee asks follow-ups with your repo and <code class="i">SO-DO.md</code> open.', 'lam')}`,
  },

  {
    t: 'Summary & key terms',
    giua: true,
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
${kw('Deliverables package', 'source · guide · report · limits')}
${kw('Clean-clone test', 'fresh clone + README only')}
${kw('SO-DO.md', 'reproducible numbers')}
${kw('$indexStats', 'ops since start, no explain')}
${kw('Secret rotation', 'fix leaked credentials')}
</div>
<ul style="font-size:22px">
<li>The hand-in is a repository a stranger can run: <code class="i">README.md</code>, <code class="i">THIET-KE.md</code>, <code class="i">SO-DO.md</code>, named scripts.</li>
<li>Non-functional requirements have <b>numbers</b>, and every number has a command that reproduces it.</li>
<li><code class="i">kiem-du-an.js</code> catches missing validators, <code class="i">COLLSCAN</code>, weak durability, and disabled auth early.</li>
<li><b>100-point rubric:</b> Schema 20 · Indexes 20 · Concurrency 15 · Availability 15 · Reports 10 · Security 10 · Explaining 10.</li>
<li>A secret in git history is a leaked secret: <b>scan, rotate, use placeholders</b>.</li>
</ul>
${box('Next & references', 'Rehearse with the <b>18 committee questions &amp; AI defence room</b> (<i>Finish &amp; defend your course project</i>) · Revisit <b>7.2</b> (failover) and <b>10.1</b> (backup &amp; PITR).', 'lam')}`,
  },
]);
