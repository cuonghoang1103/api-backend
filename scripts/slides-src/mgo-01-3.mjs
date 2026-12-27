/**
 * mgo-01-3 — MongoDB · Chapter 1 · Lesson 1.3 "Flexible schema is not no schema: $jsonSchema validation".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real outputs).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-01-3',
  code: 'MGO 1.3',
  title: 'Flexible schema is not no schema: $jsonSchema validation',
  sub: '$jsonSchema rules, safe rollouts, traps & zero-downtime evolution',
};

/* SVG 1 — Everyday metaphor: ward office counter clerk checking a paper form. */
const counterSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="mgoA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mgoA1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Incoming form -->
  <rect x="10" y="42" width="230" height="186" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="125" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Paper form</text>
  <text x="125" y="102" text-anchor="middle" font-size="17" fill="#555">= one document</text>
  <rect x="46" y="120" width="158" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <line x1="62" y1="142" x2="184" y2="142" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
  <line x1="62" y1="163" x2="162" y2="163" stroke="#8aa8c4" stroke-width="3" stroke-linecap="round"/>
  <line x1="62" y1="184" x2="174" y2="184" stroke="#8aa8c4" stroke-width="3" stroke-linecap="round"/>

  <!-- Arrow in -->
  <line x1="244" y1="135" x2="328" y2="135" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA1)"/>
  <text x="286" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">write</text>

  <!-- Clerk at counter -->
  <rect x="336" y="16" width="376" height="240" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="524" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Clerk at counter (Validator)</text>
  <text x="524" y="80" text-anchor="middle" font-size="17" fill="#666">checks this single document only</text>
  <rect x="362" y="98" width="324" height="40" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="380" y="124" font-size="18" font-weight="700" fill="#1f6b40">✓ Required boxes filled</text>
  <rect x="362" y="148" width="324" height="40" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="380" y="174" font-size="18" font-weight="700" fill="#1f6b40">✓ Date in the right format</text>
  <rect x="362" y="198" width="324" height="40" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="380" y="224" font-size="18" font-weight="700" fill="#1f6b40">✓ Status in 4 allowed choices</text>

  <!-- Pass arrow to collection -->
  <line x1="716" y1="78" x2="830" y2="78" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mgoA1g)"/>
  <text x="773" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">passes</text>
  <rect x="838" y="22" width="262" height="106" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="969" y="66" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Filed in collection</text>
  <text x="969" y="96" text-anchor="middle" font-size="17" fill="#555">valid shape accepted</text>

  <!-- No-call line to other collections -->
  <line x1="716" y1="196" x2="834" y2="196" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 6"/>
  <circle cx="775" cy="196" r="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="775" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗</text>
  <text x="775" y="232" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">never phones</text>
  <rect x="838" y="146" width="262" height="106" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="969" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Hospital / other</text>
  <text x="969" y="218" text-anchor="middle" font-size="16" fill="#666">e.g. customers collection</text>
</svg>`;

/* SVG 2 — 4-step safe rollout pipeline on live collections. */
const rolloutSvg = () => {
  const cols = [
    { n: '1 · MEASURE', m: '#336791', cmd: 'find({ $nor: [...] })', lines: ['Count existing docs', 'that fail the rules.', 'Fix schema if wrong.'] },
    { n: '2 · WARN', m: '#e08a1e', cmd: "action: 'warn'", lines: ['Writes still succeed,', 'failures go to log.', 'Find buggy writers.'] },
    { n: '3 · CLEAN', m: '#b85a2b', cmd: 'fix writers & data', lines: ['Patch code paths from', 'log, then migrate or', 'delete offenders.'] },
    { n: '4 · ENFORCE', m: '#2f7d4f', cmd: "action: 'error'", lines: ['Bad writes fail with', 'exact errInfo.', 'Keep schema in Git.'] },
  ];
  const bw = 248, gap = 30, x0 = 14;
  let s = `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">` +
    `<defs><marker id="mgoA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="mgoA2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>`;
  cols.forEach((it, i) => {
    const x = x0 + i * (bw + gap);
    s += `<rect x="${x}" y="12" width="${bw}" height="214" rx="14" fill="${it.m}12" stroke="${it.m}" stroke-width="3"/>`;
    s += `<rect x="${x}" y="12" width="${bw}" height="44" rx="14" fill="${it.m}"/>`;
    s += `<rect x="${x}" y="38" width="${bw}" height="18" fill="${it.m}"/>`;
    s += `<text x="${x + bw / 2}" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${it.n}</text>`;
    s += `<rect x="${x + 12}" y="70" width="${bw - 24}" height="34" rx="7" fill="#fff" stroke="${it.m}" stroke-width="1.5"/>`;
    s += `<text x="${x + bw / 2}" y="93" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">${it.cmd}</text>`;
    it.lines.forEach((ln, k) => {
      s += `<text x="${x + bw / 2}" y="${138 + k * 27}" text-anchor="middle" font-size="18" fill="#404040">${ln}</text>`;
    });
    if (i < cols.length - 1) {
      s += `<line x1="${x + bw + 3}" y1="119" x2="${x + bw + gap - 4}" y2="119" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA2)"/>`;
    }
  });
  // Feedback loop from Step 2 back to Step 1
  s += `<path d="M416,228 L416,264 L138,264 L138,234" fill="none" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#mgoA2b)"/>`;
  s += `<rect x="160" y="249" width="236" height="28" rx="6" fill="#fff"/>`;
  s += `<text x="278" y="269" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">adjust schema if needed</text>`;
  return s + '</svg>';
};

/* SVG 3 — validationLevel behavior matrix (strict vs moderate vs off). */
const levelMatrixSvg = () => {
  const rows = [
    { lv: 'strict', sub: '(default)', m: '#336791', cells: [['CHECKED', '#f1f9f4', '#2f7d4f', '#1f6b40'], ['CHECKED', '#f1f9f4', '#2f7d4f', '#1f6b40'], ['CHECKED', '#f1f9f4', '#2f7d4f', '#1f6b40']] },
    { lv: 'moderate', sub: '(legacy)', m: '#e08a1e', cells: [['CHECKED', '#f1f9f4', '#2f7d4f', '#1f6b40'], ['CHECKED', '#f1f9f4', '#2f7d4f', '#1f6b40'], ['SKIPPED · editable', '#fff3c4', '#e08a1e', '#9a4a12']] },
    { lv: 'off', sub: '(disabled)', m: '#777777', cells: [['SKIPPED', '#f4f4f4', '#bfbfbf', '#666'], ['SKIPPED', '#f4f4f4', '#bfbfbf', '#666'], ['SKIPPED', '#f4f4f4', '#bfbfbf', '#666']] },
  ];
  const cx = [250, 535, 820], cw = 268;
  let s = `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">`;
  s += `<text x="120" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">validationLevel</text>`;
  ['New insert', 'Update VALID doc', 'Update INVALID doc'].forEach((h, i) => {
    s += `<text x="${cx[i] + cw / 2}" y="28" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">${h}</text>`;
  });
  s += `<line x1="10" y1="40" x2="1100" y2="40" stroke="#bfbfbf" stroke-width="2"/>`;
  rows.forEach((r, ri) => {
    const y = 52 + ri * 56;
    s += `<rect x="10" y="${y}" width="222" height="46" rx="8" fill="${r.m}16" stroke="${r.m}" stroke-width="2"/>`;
    s += `<text x="24" y="${y + 29}" font-size="19" font-weight="800" fill="${r.m}" font-family="Menlo,monospace">${r.lv}</text>`;
    s += `<text x="220" y="${y + 28}" text-anchor="end" font-size="16" fill="#555">${r.sub}</text>`;
    r.cells.forEach(([txt, bg, bd, fg], ci) => {
      s += `<rect x="${cx[ci]}" y="${y}" width="${cw}" height="46" rx="8" fill="${bg}" stroke="${bd}" stroke-width="2"/>`;
      s += `<text x="${cx[ci] + cw / 2}" y="${y + 30}" text-anchor="middle" font-size="18" font-weight="700" fill="${fg}">${txt}</text>`;
    });
  });
  return s + '</svg>';
};

/* SVG 4 — What the validator catches vs two blind spots. */
const blindSpotsSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <rect x="6" y="6" width="350" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="181" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Checked on every write</text>
  <text x="181" y="76" text-anchor="middle" font-size="18" fill="#333">9006 valid order → accepted</text>
  <text x="181" y="104" text-anchor="middle" font-size="18" fill="#333">update status: 'Paid' → rejected</text>
  <text x="181" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">shape, types, enum, required</text>

  <rect x="380" y="6" width="350" height="146" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="555" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Blind spot 1: Orphans</text>
  <text x="555" y="76" text-anchor="middle" font-size="18" fill="#333">9001 (customerId: 'KH9999')</text>
  <text x="555" y="104" text-anchor="middle" font-size="18" fill="#333">still sits in orders untouched</text>
  <text x="555" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">never checks other collections</text>

  <rect x="754" y="6" width="350" height="146" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="929" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">✗ Blind spot 2: Extra typos</text>
  <text x="929" y="76" text-anchor="middle" font-size="18" fill="#333">9007 (stats: 'ghi chú gõ sai')</text>
  <text x="929" y="104" text-anchor="middle" font-size="18" fill="#333">was ACCEPTED silently</text>
  <text x="929" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">open schema allows unknown keys</text>
</svg>`;

/* SVG 5 — Security boundary: bypassDocumentValidation & collMod privileges. */
const securitySvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <rect x="10" y="8" width="525" height="196" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="272" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ App user with dbAdmin / extra roles</text>
  <rect x="34" y="62" width="477" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="50" y="90" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">bypassDocumentValidation: true</text>
  <text x="496" y="90" text-anchor="end" font-size="16" font-weight="700" fill="#555">skips rules</text>
  <rect x="34" y="116" width="477" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="50" y="144" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">collMod → validationLevel: 'off'</text>
  <text x="496" y="144" text-anchor="end" font-size="16" font-weight="700" fill="#555">turns it off</text>
  <text x="272" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Any compromised service or bug can bypass the gate</text>

  <rect x="575" y="8" width="525" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="837" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Least-privilege app role (Ch 9)</text>
  <rect x="599" y="62" width="477" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="615" y="90" font-size="18" font-weight="700" fill="#1f6b40">Normal read / write only</text>
  <text x="1061" y="90" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">validator runs</text>
  <rect x="599" y="116" width="477" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="615" y="144" font-size="18" font-weight="700" fill="#1f6b40">No bypass · No collMod</text>
  <text x="1061" y="144" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">UNAUTHORIZED</text>
  <text x="837" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Reserve bypass only for one-time admin migrations</text>
</svg>`;

/* SVG 6 — Five write paths: app validation only protects one; DB validator guards all. */
const defenseSvg = () => {
  const writers = [
    ['Node.js API (Mongoose)', '#336791', true],
    ['Second microservice (Go)', '#e08a1e', false],
    ['Data migration script', '#e08a1e', false],
    ['Admin fixing in Compass', '#e08a1e', false],
    ['2 a.m. updateMany / CLI', '#c0392b', false],
  ];
  let s = `<svg viewBox="0 0 1110 266" width="1110" height="266" font-family="Arial">` +
    `<defs><marker id="mgoA6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>` +
    `<marker id="mgoA6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  // App validator box (only on row 0) + bypass zone backdrop
  s += `<rect x="378" y="8" width="218" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="487" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Mongoose / DTO</text>`;
  s += `<rect x="378" y="66" width="218" height="190" rx="10" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2" stroke-dasharray="6 5"/>`;

  writers.forEach(([label, col, viaApp], i) => {
    const y = 8 + i * 52, cy = y + 22;
    s += `<rect x="8" y="${y}" width="316" height="44" rx="9" fill="${col}14" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="166" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="${col}">${label}</text>`;
    if (viaApp) {
      s += `<line x1="326" y1="${cy}" x2="372" y2="${cy}" stroke="#336791" stroke-width="3" marker-end="url(#mgoA6)"/>`;
      s += `<line x1="598" y1="${cy}" x2="672" y2="${cy}" stroke="#336791" stroke-width="3" marker-end="url(#mgoA6)"/>`;
    } else {
      s += `<line x1="326" y1="${cy}" x2="672" y2="${cy}" stroke="${col}" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#mgoA6)"/>`;
    }
  });

  // Clean label badge sitting on top of the dashed bypass arrows
  s += `<rect x="392" y="114" width="190" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>`;
  s += `<text x="487" y="144" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">App validator</text>`;
  s += `<text x="487" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BYPASSED</text>`;
  s += `<text x="487" y="196" text-anchor="middle" font-size="16" fill="#666">(4 of 5 write paths)</text>`;

  // MongoDB $jsonSchema gate
  s += `<rect x="680" y="8" width="212" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>`;
  s += `<text x="786" y="100" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">MongoDB</text>`;
  s += `<text x="786" y="132" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">$jsonSchema</text>`;
  s += `<text x="786" y="166" text-anchor="middle" font-size="17" fill="#555">guards EVERY write</text>`;
  s += `<text x="786" y="192" text-anchor="middle" font-size="17" fill="#555">from EVERY client</text>`;

  // Arrow to collection
  s += `<line x1="896" y1="132" x2="948" y2="132" stroke="#2f7d4f" stroke-width="4" marker-end="url(#mgoA6g)"/>`;
  s += `<rect x="956" y="76" width="144" height="112" rx="14" fill="#336791"/>`;
  s += `<text x="1028" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Menlo,monospace">orders</text>`;
  s += `<text x="1028" y="156" text-anchor="middle" font-size="17" fill="#dbe7f3">clean data</text>`;
  return s + '</svg>';
};

/* SVG 7 — Zero-downtime schema evolution: Expand → Backfill → Tighten. */
const evolveSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="mgoA7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="336" height="160" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="176" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1 · Expand (optional)</text>
  <text x="176" y="76" text-anchor="middle" font-size="18" fill="#333">Add channel enum to properties</text>
  <text x="176" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">NOT in required yet</text>
  <text x="176" y="138" text-anchor="middle" font-size="17" fill="#555">Deploy app code that writes it</text>

  <line x1="348" y1="88" x2="382" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA7)"/>

  <rect x="388" y="8" width="336" height="160" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="556" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">2 · Backfill old docs</text>
  <text x="556" y="76" text-anchor="middle" font-size="18" fill="#333">Run updateMany in batches</text>
  <text x="556" y="104" text-anchor="middle" font-size="18" fill="#333">for docs missing channel</text>
  <text x="556" y="138" text-anchor="middle" font-size="17" fill="#555">Zero locks · app stays online</text>

  <line x1="728" y1="88" x2="762" y2="88" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mgoA7)"/>

  <rect x="768" y="8" width="334" height="160" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="935" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">3 · Tighten (required)</text>
  <text x="935" y="76" text-anchor="middle" font-size="18" fill="#333">Confirm missing count === 0</text>
  <text x="935" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Add 'channel' to required</text>
  <text x="935" y="138" text-anchor="middle" font-size="17" fill="#555">Commit schema migration in Git</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — The document model and…', bai: '1.3' }, [
  /* 1 — Cover */
  { cover: true, t: 'Flexible schema is not<br>no schema: $jsonSchema', sub: 'Make MongoDB 8.0 reject bad documents —<br>and roll validation out safely on live legacy data.' },

  /* 2 — Learning goals */
  { t: 'What you will get from this lesson', giua: true, body: `
${icards([
  [iconSvg('<path d="M12 2L4 5v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V5l-8-3z"/><path d="M9 12l2 2 4-4"/>', '#336791'),
    'Write $jsonSchema rules', 'Enforce required fields, BSON types, enums, regex patterns, numeric bounds and nested arrays inside MongoDB.'],
  [iconSvg('<path d="M3 12h4l3-7 4 14 3-7h4"/>', '#e08a1e'),
    'Roll out safely on live data', 'Measure offenders with <b>$nor</b>, deploy in <b>warn</b> mode, clean writers & data, then switch to <b>error</b>.'],
  [iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b'),
    'Avoid the 3 classic traps', 'Cross-collection blind spots, the <b>_id</b> trap with <b>additionalProperties</b>, and <b>bypassDocumentValidation</b>.'],
  [iconSvg('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>', '#2f7d4f'),
    'Evolve without downtime', 'Add new required fields in 3 safe steps and version every schema change in Git alongside application code.'],
], 2, { fs: 19 })}
${box('Remember Lesson 0.1', 'MongoDB happily accepted an order with <code class="i">stauts</code> instead of <code class="i">status</code>, and the paid-order count quietly went wrong. Every app has a schema — put it in <b>one place the database enforces</b>, not scattered across every writer.', 'lam')}` },

  /* 3 — Everyday metaphor */
  { t: 'Everyday example: the form at the counter', body: `
${counterSvg()}
<p style="font-size:22px;margin:0">At a ward office counter, the clerk inspects your form before filing it: required boxes filled, date formatted right, marital status one of four allowed answers. A MongoDB validator is that clerk.</p>
${two(
  box('What a validator checks', 'The <b>shape of each single document</b> at write time — required fields, BSON types, enums, patterns and ranges.', 'xanh'),
  box('What it NEVER checks', 'It does <b>not</b> phone the hospital to verify your birth certificate exists — it <b>never looks at other collections</b>.', 'do2')
)}` },

  /* 4 — Step 1: dirty data */
  { t: 'Step 1 — the dirty data we start with', body: `
${runMongo(`db.orders.insertMany([
  { _id: 9001, customerId: 'KH9999', status: 'PAID',
    items: [{ productId: 'SP001', price: Decimal128('120000'), qty: 1 }],
    total: Decimal128('120000'), createdAt: new Date('2026-11-24T01:00:00Z') },
  { _id: 9002, customerId: 'KH0001', stauts: 'PAID', items: [/* same */],
    total: 120000, createdAt: new Date('2026-11-24T01:00:00Z') },
  { _id: 9003, customerId: 'KH0002', status: 'paid', items: [],
    total: Decimal128('-5'), createdAt: '2026-11-24' } ])`,
`{ acknowledged: true, insertedIds: { '0': 9001, '1': 9002, '2': 9003 } }`, { sm: true, hl: [2, 5, 6, 7, 8] })}
${bang(['_id', 'What is wrong in the document', 'Validator catch?'], [
  ['9001', `Customer ${c('KH9999')} does not exist in ${c('customers')}`, '<span class="do">No — valid shape</span>'],
  ['9002', `Typo field ${c('stauts')} + plain-number int ${c('total: 120000')}`, '<span class="xanh">Yes — 2 rules fail</span>'],
  ['9003', `Lowercase ${c("'paid'")}, empty ${c('items: []')}, ${c('total: -5')}, string date`, '<span class="xanh">Yes — 4 rules fail</span>'],
], { co: 19, crit: true })}` },

  /* 5 — Writing $jsonSchema */
  { t: 'Writing the contract: $jsonSchema', body: `
${mongosh(`schemaDon = { $jsonSchema: {
  bsonType: 'object',
  required: ['customerId', 'status', 'items', 'total', 'createdAt'],
  properties: {
    customerId: { bsonType: 'string', pattern: '^KH[0-9]{4}$' },
    status: { enum: ['PENDING', 'PAID', 'SHIPPED', 'CANCELLED'] },
    items: { bsonType: 'array', minItems: 1, items: {
      bsonType: 'object', required: ['productId', 'price', 'qty'],
      properties: { price: { bsonType: 'decimal' }, qty: { bsonType: 'int', minimum: 1 } }
    } },
    total: { bsonType: 'decimal', minimum: 0 },
    createdAt: { bsonType: 'date' },
  },
} };`, { sm: true, hl: [3, 5, 6, 7, 11] })}
${two(
  box('Top-level rules', 'Document must be an <b>object</b> with 5 required keys: regex <code class="i">KH</code> + 4 digits, 4-value status enum, decimal total ≥ 0, real BSON Date.', 'lam'),
  box('Nested array rules', '<code class="i">items</code> must have <code class="i">minItems: 1</code>, each element requiring <code class="i">productId</code>, decimal <code class="i">price</code>, and integer <code class="i">qty ≥ 1</code>.', 'xanh')
)}` },

  /* 6 — Most-used keywords */
  { t: '$jsonSchema keywords you will use most', body: `
${bang(['Keyword', 'What it enforces', 'Example'], [
  [c('bsonType'), 'Exact BSON type (int ≠ decimal ≠ double)', `${c("'decimal'")}, ${c("'date'")}, ${c("'objectId'")}`],
  [`${c('required')} / ${c('properties')}`, 'Mandatory keys and per-field sub-schemas', `${c("required: ['customerId', 'status', …]")}`],
  [c('enum'), 'Exact whitelist of allowed values (case-sensitive)', `${c("['PENDING','PAID','SHIPPED','CANCELLED']")}`],
  [`${c('pattern')} / ${c('minLength')}`, 'Regex format & string length limits (also maxLength)', `${c("'^KH[0-9]{4}$'")}, ${c('minLength: 2')}`],
  [`${c('minimum')} / ${c('maximum')}`, 'Numeric lower and upper bounds', `${c("qty: { bsonType: 'int', minimum: 1 }")}`],
  [`${c('items')} / ${c('minItems')}`, 'Element schema and minimum array size', `${c('minItems: 1')}, nested item object`],
  [`${c('additionalProperties')} / ${c('oneOf')}`, 'Forbid unlisted fields / match exactly one sub-schema', `${c('additionalProperties: false')}`],
], { co: 18, crit: true })}
${box('Dialect note', '<code class="i">$jsonSchema</code> is <b>JSON Schema Draft 4</b> extended with <code class="i">bsonType</code> so MongoDB can distinguish native BSON types like <code class="i">decimal</code>, <code class="i">int</code>, <code class="i">date</code>, and <code class="i">objectId</code>.', 'lam')}` },

  /* 7 — Step 2: measure with $nor */
  { t: 'Step 2 — measure offenders before enforcing', body: `
<p style="font-size:21px;margin:0">A ${c('$jsonSchema')} is also a <b>query operator</b>. ${c('$nor: [schema]')} finds every existing document that violates it:</p>
${runMongo(`load('/demo/schema-don.js');
db.orders.find({ $nor: [schemaDon] },
  { _id: 1, status: 1, stauts: 1, total: 1, createdAt: 1 }).toArray()`,
`[
  { _id: 9002, stauts: 'PAID', total: 120000,
    createdAt: ISODate('2026-11-24T01:00:00.000Z') },
  { _id: 9003, status: 'paid', total: Decimal128('-5'),
    createdAt: '2026-11-24' }
]`, { sm: true, hl: [2], hlOut: [2, 4] })}
${two(
  box('2 offenders out of 2,003', '<b>9002</b> (typo <code class="i">stauts</code>, int total) and <b>9003</b> (4 errors) are caught before changing any collection setting.', 'xanh'),
  box('Notice who is NOT here: 9001', '<code class="i">KH9999</code> matches <code class="i">^KH[0-9]{4}$</code>! Checking existence in <code class="i">customers</code> stays the app’s job (or periodic orphan checks, Ch 5).', 'do2')
)}` },

  /* 8 — 4-step safe rollout */
  { t: 'Safe 4-step rollout on live collections', body: `
${rolloutSvg()}
${two(
  box('Never jump straight to error', 'If a legacy service writes a slightly different shape, enabling <code class="i">error</code> on day one breaks production traffic immediately.', 'do2'),
  box('Fix the schema too — not only data', 'If <code class="i">$nor</code> flags thousands of valid legacy docs, your draft schema may be wrong. Keep the final schema in <b>Git</b> beside code.', 'lam')
)}` },

  /* 9 — validationLevel & validationAction */
  { t: 'validationLevel & validationAction', body: `
${levelMatrixSvg()}
${bang(['validationAction', 'Behavior on invalid write'], [
  [`${c('error')} (default)`, 'Rejects the write and returns a detailed <b>Document failed validation</b> error (<code class="i">errInfo</code>).'],
  [c('warn'), 'Accepts the write and records a warning with <code class="i">failingDocumentId</code> and violated rules in the server log.'],
], { co: 19, crit: true })}
${box('MongoDB 8.0 check', 'MongoDB 8.0 supports <b>only</b> <code class="i">error</code> and <code class="i">warn</code> — we verified that <code class="i">errorAndLog</code> is rejected on 8.0 as <i>"not a valid value"</i>.', 'lam')}` },

  /* 10 — Step 3: warn mode */
  { t: 'Step 3 — attach the validator in "warn" mode', body: `
${runMongo(`load('/demo/schema-don.js');
db.runCommand({ collMod: 'orders', validator: schemaDon,
  validationLevel: 'moderate', validationAction: 'warn' }).ok
db.orders.insertOne({ _id: 9004, customerId: 'KH0003', stauts: 'PAID',
  items: [], total: Decimal128('1'), createdAt: new Date() }).acknowledged`,
`1
true`, { sm: true, hl: [3, 4] })}
${term(`$ docker logs mgo-lab 2>&1 | grep 'Document would fail validation' | tail -1
"failingDocumentId":9004,"details":{"operatorName":"$jsonSchema",
"schemaRulesNotSatisfied":[{"operatorName":"properties","propertiesNotSatisfied":[
{"propertyName":"items","details":[{"operatorName":"minItems","specifiedAs":{"minItems"…`, { sm: true, title: 'terminal · docker logs mgo-lab', hl: [2, 4] })}
${box('Discover buggy writers safely', 'Write <b>9004</b> succeeded with zero downtime, while the log pinpointed <code class="i">failingDocumentId: 9004</code> and <code class="i">items</code> → <code class="i">minItems</code>. Leave <code class="i">warn</code> on for a few days to collect every buggy code path.', 'xanh')}` },

  /* 11 — Step 4: clean, enforce & errInfo */
  { t: 'Step 4 — clean up, enforce & read errInfo', body: two(
  cot(
    mongosh(`// 1. Delete dirty docs & enforce
db.orders.deleteMany(
  { _id: { $in: [9002, 9003, 9004] } }
).deletedCount  // → 3

db.runCommand({
  collMod: 'orders',
  validationAction: 'error'
}).ok           // → 1`, { sm: true, hl: [8] }),
    mongosh(`// 2. Retry the Lesson 0.1 bad insert
try {
  db.orders.insertOne({
    _id: 9005, customerId: 'KH0001',
    stauts: 'PAID', total: 120000, /*…*/
  })
} catch (e) {
  print(e.message);
  printjson(e.errInfo.details
    .schemaRulesNotSatisfied);
}`, { sm: true, hl: [5] })
  ),
  cot(
    term(`Document failed validation
[ { operatorName: 'properties',
    propertiesNotSatisfied: [{
      propertyName: 'total',
      details: [{ operatorName: 'bsonType',
        specifiedAs: { bsonType: 'decimal' },
        reason: 'type did not match',
        consideredValue: 120000,
        consideredType: 'int' }] }] },
  { operatorName: 'required',
    specifiedAs: { required: ['customerId','status',…] },
    missingProperties: [ 'status' ] } ]`, { sm: true, hl: [1, 4, 9, 12] }),
    box('Log errInfo in your API', 'MongoDB 8.0 explains <b>every</b> broken rule in one error: <code class="i">total</code> was <code class="i">int</code> (not <code class="i">decimal</code>) AND <code class="i">status</code> was missing. Logging <code class="i">errInfo</code> cuts debugging to seconds.', 'xanh')
  ), 'r46') },

  /* 12 — Valid writes, updates & 2 blind spots */
  { t: 'What passes — and two blind spots', body: `
${runMongo(`db.orders.insertOne({ _id: 9006, customerId: 'KH0001', status: 'PAID', /* valid */ })
db.orders.updateOne({ _id: 1 }, { $set: { status: 'Paid' } })
db.orders.findOne({ _id: 9001 }, { customerId: 1 })
db.orders.insertOne({ _id: 9007, customerId: 'KH0001', status: 'PAID',
  items: [/*…*/], total: Decimal128('1'), createdAt: new Date(), stats: 'ghi chú gõ sai' }).acknowledged
db.getCollectionInfos({ name: 'orders' })[0].options // validationLevel / validationAction`,
`{ acknowledged: true, insertedId: 9006 }
MongoServerError: Document failed validation
{ _id: 9001, customerId: 'KH9999' }
true
moderate / error`, { sm: true, hl: [2, 5], hlOut: [2, 3, 4] })}
${blindSpotsSvg()}` },

  /* 13 — Trap 1: additionalProperties & _id */
  { t: 'Trap 1: additionalProperties & the _id gotcha', body: `
${runMongo(`db.createCollection('sp', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  properties: { name: { bsonType: 'string' } } } } }).ok
try { db.sp.insertOne({ name: 'Áo thun' }) }
catch (e) { print(e.message); printjson(e.errInfo.details.schemaRulesNotSatisfied[0].additionalProperties) }`,
`1
Document failed validation
[ '_id' ]`, { sm: true, hl: [2, 3], hlOut: [2, 3] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c("properties: { name: { bsonType: 'string' } }")}</p><p style="font-size:18px;margin:6px 0 0">The driver auto-adds <b>_id</b> — it is not listed, so <b>every insert fails</b>.</p>`,
  `<p style="font-size:19px;margin:0">${c("properties: { _id: { bsonType: 'objectId' }, … }")}</p><p style="font-size:18px;margin:6px 0 0">Always list <b>_id</b> in strict schemas. Typos like ${c('stats')} now fail cleanly.</p>`,
  '✗ Missing _id in properties', '✓ List _id explicitly'
)}
${box('Common middle ground', 'Use <code class="i">additionalProperties: false</code> on core collections where typos cost money (<b>orders, payments</b>); keep open schemas for flexible ones (<b>product attributes, event payloads</b>).', 'lam')}` },

  /* 14 — Back door & security */
  { t: 'The back door: bypassDocumentValidation', body: `
${runMongo(`db.sp.insertOne({ name: 'Áo thun', ghiChu: 'bỏ qua kiểm' },
  { bypassDocumentValidation: true }).acknowledged`,
`true`, { sm: true, hl: [2], hlOut: [1] })}
${securitySvg()}
${box('Least-privilege rule', 'Your application’s database user must <b>not</b> hold <code class="i">bypassDocumentValidation</code>, <code class="i">collMod</code>, or <code class="i">dbAdmin</code> — whoever can run <code class="i">collMod</code> can silently switch the validator off.', 'do2')}` },

  /* 15 — Trap 2: App-only validation */
  { t: 'Trap 2: "We already validate in Mongoose / DTO"', body: `
${defenseSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>App validation alone</b> guards only one code path. Go services, scripts, Compass edits and 2 a.m. ${c('updateMany')} bypass it — and Mongoose’s ${c('updateOne')} skips validators unless ${c('runValidators: true')}.</p>`,
  `<p style="font-size:19px;margin:0"><b>Defense in depth:</b> validate in the <b>app / DTO</b> for friendly user-facing error messages, and validate in <b>MongoDB ($jsonSchema)</b> as the unbypassable last line of defense.</p>`,
  '✗ App-only validation', '✓ Validate in both layers'
)}` },

  /* 16 — Evolving schema without downtime */
  { t: 'Evolving the schema without downtime', body: `
<p style="font-size:21px;margin:0">CT Shop adds ${c("channel: 'web' | 'app' | 'store'")} to every order. Follow the 3-phase sequence:</p>
${evolveSvg()}
${mongosh(`// Phase 2: backfill legacy documents in batches
db.orders.updateMany({ channel: { $exists: false } }, { $set: { channel: 'web' } })
// Phase 3: verify 0 missing before adding 'channel' to required
db.orders.countDocuments({ channel: { $exists: false } })   // must be 0`, { sm: true, hl: [2, 4] })}
${box('Git migrations & schemaVersion', 'Keep every schema version in <b>Git</b> as a migration file (like <code class="i">schema-don.js</code>) and apply in CI — same discipline as SQL migrations. For major reshapes, add <code class="i">schemaVersion</code> so old and new shapes coexist (Lesson 3.4).', 'lam')}` },

  /* 17 — At work & interviews */
  { t: 'At work & in interviews', body: two(
  cot(
    box('💼 OJT task: 3-year-old orders', 'Ticket: <i>"add validation to orders, we keep getting junk."</i><br><br><b>Never</b> run <code class="i">collMod</code> with <code class="i">validationAction: \'error\'</code> on Friday afternoon — legacy writers will break live traffic.', 'do2'),
    box('Put this 4-step plan in your ticket', '1) Measure offenders with <code class="i">$nor</code><br>2) Deploy <code class="i">warn</code> &amp; read logs for a week<br>3) Fix writers + clean bad docs<br>4) Switch to <code class="i">error</code> + <code class="i">moderate</code><br><span class="nho">Reviewers look for exactly this sequence.</span>', 'xanh')
  ),
  bang(['🎤 Interview question', 'Strong answer'], [
    ['"MongoDB is schemaless — how to keep data clean?"', `Flexible, not schemaless: ${c('$jsonSchema')} enforces required fields, types, enums & patterns in DB + app validation.`],
    ['"strict vs moderate?"', `${c('strict')} checks all writes; ${c('moderate')} skips updates to already-invalid legacy docs so they stay editable.`],
    ['"Add validation to a live prod collection?"', `Find violators with ${c('$nor')} → deploy ${c('warn')} → fix writers & data → switch to ${c('error')}.`],
    ['"Can it enforce customerId exists?"', 'No — validators inspect one document only. Use app checks, transactions, or periodic orphan detection.'],
  ], { co: 17, crit: true }), 'r46') },

  /* 18 — Practice */
  { t: 'Practice: build & test ch1.customers', body: `
${steps([
  `Create ${c('ch1.customers')}: required ${c('_id')} (${c('^KH[0-9]{4}$')}), ${c('name')} (2–100 chars), ${c('email')} (pattern), optional ${c('phone')} (${c('^0[0-9]{9}$')}). Insert 1 valid + 3 invalid docs; read ${c('errInfo')}.`,
  `Run your schema with ${c('$nor')} on ${c('ctshop.customers')} (200 seed docs). How many fail, and why?`,
  `Make an optional-field typo (${c('phnoe')}) fail too. What else must you list in ${c('properties')}?`,
])}
${mongosh(`db.createCollection('customers', { validator: { $jsonSchema: {
  bsonType: 'object', required: ['_id', 'name', 'email'],
  properties: {
    _id:   { bsonType: 'string', pattern: '^KH[0-9]{4}$' },
    name:  { bsonType: 'string', minLength: 2, maxLength: 100 },
    email: { bsonType: 'string', pattern: '^[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+$' },
    phone: { bsonType: 'string', pattern: '^0[0-9]{9}$' } } } } })`, { sm: true })}
${box('Answers (2 & 3) · Done when…', '<b>2)</b> 0 fail if open — but <b>all 200 fail</b> if <code class="i">additionalProperties: false</code> omits <code class="i">city</code> &amp; <code class="i">createdAt</code>. <b>3)</b> Add <code class="i">additionalProperties: false</code> + list every real field. <b>Done when:</b> you can explain why 9001 passed and 9007 was accepted.', 'xanh')}` },

  /* 19 — Check yourself */
  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why did order <b>9001</b> (${c('KH9999')}) pass the validator, and why was order <b>9007</b> (${c('stats')} typo) accepted too?</li>
<li>What happens when you enable ${c('additionalProperties: false')} without listing ${c('_id')} — and why?</li>
<li>Why start with ${c("validationAction: 'warn'")} and ${c("validationLevel: 'moderate'")} on a live collection?</li>
</ol>
${box('Answers', '<b>1)</b> Validators inspect one document’s shape only (never other collections), and open schemas allow unlisted extra fields. <b>2)</b> Every insert fails on <code class="i">["_id"]</code> because the driver adds <code class="i">_id</code> automatically. <b>3)</b> <code class="i">warn</code> reveals buggy writers in logs without outages; <code class="i">moderate</code> lets legacy invalid docs stay editable.', 'xanh')}` },

  /* 20 — Summary & key terms */
  { t: 'Summary & key terms', giua: true, body: `
${bang(['Key term', 'Meaning'], [
  [c('Validator'), `Query (usually ${c('$jsonSchema')}) every write must satisfy; set via ${c('createCollection')} or ${c('collMod')}.`],
  [c('$jsonSchema'), `JSON Schema Draft 4 dialect extended with ${c('bsonType')} for BSON types.`],
  [c('validationAction'), `${c('error')} rejects invalid writes; ${c('warn')} accepts and logs them (no ${c('errorAndLog')} in 8.0).`],
  [c('validationLevel'), `${c('strict')} checks all writes; ${c('moderate')} skips updates to already-invalid docs; ${c('off')} disables.`],
  [c('additionalProperties'), `${c('false')} rejects unlisted fields — always list ${c('_id')} in ${c('properties')}.`],
  [c('bypassDocumentValidation'), `Write option skipping validation; never grant this privilege (or ${c('collMod')}) to the app user.`],
], { co: 18, crit: true })}
${two(
  box('Takeaway', 'Log MongoDB 8.0 <code class="i">errInfo</code> · Roll out safely: <code class="i">$nor</code> → <code class="i">warn</code> → clean → <code class="i">error</code> · App = friendly errors, DB = last line of defense.', 'xanh'),
  box('Keep going', 'Complete the <code class="i">ch1.customers</code> lab in mongosh, and review <b>SDN302 3.2 (Mongoose)</b> to see how the app layer pairs with <code class="i">$jsonSchema</code>.', 'lam')
)}` },
]);
