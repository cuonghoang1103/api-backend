/**
 * jgc-07-3 — Jenkins & GitLab CI · Chapter 7 · Lesson 7.3 "include, extends, anchors, templates and CI/CD components"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s07-gitlab-ci-in-depth.mjs › jgc-7-3-tai-su-dung.
 * YAML / lệnh chép nguyên. Output mô phỏng (01-anchor-extends, 02-qua-tep, 03-gop, 05-soi, 06-component) và git thật (04-ghim)
 * in TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated"; lỗi js-yaml, SHA, hash giữ nguyên.
 * Lệnh lên GitLab bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-07-3', code: 'JGC 7.3', title: 'include, extends, anchors, templates and CI/CD components', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* Dòng thời gian git: A (tag v1.0.0) → B (main); tag bị dời. */
const tagFig = () => {
  const W = 430, H = 230;
  const MK = `<marker id="tg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${R}"/></marker>`;
  const dot = (x, t, sha) => `<circle cx="${x}" cy="120" r="26" fill="#fff" stroke="${B}" stroke-width="3"/><text x="${x}" y="128" text-anchor="middle" font-size="22" font-weight="800" fill="${B}">${t}</text>` +
    `<text x="${x}" y="170" text-anchor="middle" font-size="14" font-family="Menlo,monospace" fill="#444">${sha}</text>`;
  const lab = (x, y, w, m, t) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="30" rx="8" fill="${hx(m)}18" stroke="${m}" stroke-width="2"/><text x="${x}" y="${y + 20}" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += `<line x1="30" y1="120" x2="410" y2="120" stroke="#999" stroke-width="3"/>`;
  s += dot(90, 'A', '1194d7a7') + dot(350, 'B', '041d837a');
  s += lab(90, 40, 130, G, 'tag v1.0.0') + lab(350, 40, 120, O, 'main');
  s += lab(90, 186, 150, B, 'pinned SHA = A');
  s += `<path d="M160,52 C230,18 270,18 282,46" fill="none" stroke="${R}" stroke-width="2.4" stroke-dasharray="6 5" marker-end="url(#tg)"/>`;
  s += `<text x="220" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">git tag -f v1.0.0 (moves it)</text>`;
  s += `<text x="350" y="205" text-anchor="middle" font-size="14" fill="#555">B runs npm run test:moi</text>`;
  return s + '</svg>';
};

/* 05-soi: khoá nào đến từ tệp nào, qua đường nào. */
const soiFig = () => {
  const W = 620, H = 380, K = [
    ['variables.NODE_ENV', 0, 'extends .node'], ['before_script', 0, 'extends .node'], ['stage', 0, 'direct'], ['script', 0, 'direct'],
    ['rules', 1, 'direct'], ['variables.TZ', 1, 'direct'], ['image', 0, 'default'], ['tags', 0, 'default']];
  const M = { 'extends .node': P, direct: B, default: '#888' };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const fy = [70, 250];
  K.forEach(([k, f, r], i) => {
    const y = 14 + i * 44;
    s += `<path d="M215,${y + 16} C300,${y + 16} 300,${fy[f] + 30} 380,${fy[f] + 30}" fill="none" stroke="${M[r]}" stroke-width="2.4"${r === 'default' ? ' stroke-dasharray="6 5"' : ''}/>`;
    s += `<rect x="0" y="${y}" width="215" height="32" rx="16" fill="#fff" stroke="${M[r]}" stroke-width="2"/><text x="107" y="${y + 21}" text-anchor="middle" font-size="14.5" font-weight="700" font-family="Menlo,monospace" fill="#333">${k}</text>`;
  });
  s += `<rect x="380" y="${fy[0] - 10}" width="240" height="80" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="2.2"/><text x="500" y="${fy[0] + 26}" text-anchor="middle" font-size="18" font-weight="800" fill="${B}">mau-node.yml</text><text x="500" y="${fy[0] + 50}" text-anchor="middle" font-size="14" fill="#555">the template (6 keys)</text>`;
  s += `<rect x="380" y="${fy[1] - 10}" width="240" height="80" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/><text x="500" y="${fy[1] + 26}" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">chinh.gitlab-ci.yml</text><text x="500" y="${fy[1] + 50}" text-anchor="middle" font-size="14" fill="#555">the main file (2 keys)</text>`;
  [['direct', B, 'written directly'], ['extends .node', P, 'via extends'], ['default', '#888', 'via default']].forEach(([, m, t], i) => {
    s += `<line x1="${392 + 0}" y1="${172 + i * 20}" x2="${420}" y2="${172 + i * 20}" stroke="${m}" stroke-width="3"${m === '#888' ? ' stroke-dasharray="5 4"' : ''}/><text x="428" y="${177 + i * 20}" font-size="14" fill="#333">${t}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 7 — GitLab CI in depth', bai: '7.3' }, [
  { cover: true, t: 'include, extends, anchors,<br>templates and components', sub: 'Write it once for many projects — but know where<br>each job comes from and which version you are running.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Stop hand-copying one <b>.gitlab-ci.yml</b> block across ten repositories</li>
<li>Pick <b>anchors, extends, !reference, include</b> or a <b>component</b> — and <b>pin versions</b></li>
<li>Read a pipeline pulled from several places: say <b>where every line comes from</b></li>
</ul>
${two(box('First week of an internship', 'The test job is red. .gitlab-ci.yml has ten lines and <b>no job called test</b>: it lives in another team’s repository, pulled in with include. Without knowing the mechanism you do not know which file to open.', 'do2'),
    box('↪ GitHub Actions 12.1, 12.4', 'A called reusable workflow is a <b>separate job</b>. GitLab instead <b>merges configuration text</b> into one pipeline, then runs it. GitHub rejects the YAML merge key <code>&lt;&lt;</code>; GitLab accepts it — a trap.', 'lam'))}
${flow([
    { t: 'many repositories', s: 'same block copied by hand', mau: R },
    { t: 'one shared source', s: 'template / component', mau: B },
    { t: 'pinned version', s: 'SHA or protected tag', mau: G },
  ], { h: 104, fs: 20 })}
<p class="cap" style="margin:0">Illustration — the lesson’s goal in one line.</p>` },

  { t: 'The company’s shared procedure handbook', body: `
${icards([
    ['tag', 'Anchor', 'A YAML bookmark: “copy the passage above here” — same sheet of paper only.', O],
    ['layers', 'extends', 'Inheritance: “follow template A, except these items”.', B],
    ['link', '!reference', '“Take exactly item 3 of template A, paste it into my list.”', P],
    ['file', 'include', 'Clip pages of the company handbook onto your own plan.', G],
    ['puzzle', 'Component', 'A versioned form with blanks you must fill in.', N],
  ], 5)}
<p style="margin:0;font-weight:700">How GitLab assembles one pipeline:</p>
${layers([
    { t: '1 · parse each file', s: 'anchors and aliases resolved here — within a single file', i: 'file', mau: O },
    { t: '2 · merge includes', s: 'included files in declared order; the main file merges last', i: 'layers', mau: G },
    { t: '3 · extends, !reference', s: 'all files are together now, so cross-file pointers work', i: 'link', mau: B },
    { t: '4 · snapshot', s: 'GitLab stores the merged result when the pipeline is created', i: 'history', mau: P },
    { t: '5 · runner takes the job', s: 'it sees only the finished job, not which file it came from', i: 'server', mau: '#777' },
  ], { kw: 270, thut: 0 })}` },

  { t: 'extends vs anchors: alike, merged differently', body: two(
    yml(`.chung: &chung
  image: node:22
  variables:
    NODE_ENV: test
    TZ: Asia/Ho_Chi_Minh
  before_script:
    - npm ci

test-neo:
  <<: *chung
  variables:
    DB_HOST: postgres
  script:
    - npm test`, { fs: 14, hl: [10] }) + `<p class="cap" style="margin:0">neo.gitlab-ci.yml (neo = anchor), lines 1–14 …</p>` +
    box('Three symbols', '<code>&amp;chung</code> labels a block · <code>*chung</code> calls it back · <code>&lt;&lt;:</code> mixes its keys into this map. <b>.chung</b> (dot) = a <b>hidden job</b>: never runs, only a mould (chung = shared).', 'lam'),
    yml(`test-extends:
  extends: .chung
  variables:
    DB_HOST: postgres
  script:
    - npm test

lint-thieu:
  extends: .chung
  before_script:
    - node --version
  script:
    - node --check src/server.mjs`, { fs: 14, hl: [2] }) + `<p class="cap" style="margin:0">… lines 16–28 (thiếu = incomplete) …</p>` +
    yml(`lint-du:
  extends: .chung
  before_script:
    - !reference [.chung, before_script]
    - node --version
  script:
    - node --check src/server.mjs`, { fs: 14, hl: [4] }) + `<p class="cap" style="margin:0">… lines 29–35 (đủ = complete).</p>`) },

  { t: 'Program 01: what is left after merging', body: `
${cmp(['job', 'variables', 'before_script'], [
    ['test-neo  (<code>&lt;&lt;: *chung</code>)', red('DB_HOST'), 'npm ci'],
    ['test-extends', grn('NODE_ENV, TZ, DB_HOST'), 'npm ci'],
    ['lint-thieu  (thiếu = incomplete)', 'NODE_ENV, TZ', red('node --version')],
    ['lint-du  (đủ = complete)', 'NODE_ENV, TZ', grn('npm ci ; node --version')],
  ], { fs: 20, kw: 380, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">node 01-anchor-extends.mjs — SIMULATION: js-yaml + the documented merge rules (mo-phong.mjs). ${TR}.</p>
${icards([
    ['x', 'test-neo loses NODE_ENV, TZ', '<code>&lt;&lt;</code> mixes <b>one level</b>: redeclare variables ⇒ the old map is replaced.', R],
    ['check', 'test-extends keeps all three', 'extends does a <b>deep merge</b>: maps nested in maps merge key by key.', G],
    ['warn', 'lint-thieu loses npm ci', 'Arrays (script, before_script, rules) are never joined, only <b>replaced</b>.', O],
    ['link', 'lint-du', '<code>!reference</code> inserts the mould’s list into the middle of its own.', P],
  ], 2)}` },

  { t: 'Three tools compared, and across files', body: `
${cmp(['Question', 'anchor + &lt;&lt;', 'extends', '!reference'], [
    ['Who understands it', 'The YAML parser', 'GitLab', 'GitLab (a custom tag)'],
    ['Nested maps', red('Whole map replaced'), grn('Deep merge'), 'Takes exactly the part pointed at'],
    ['Arrays', 'Replaced; a whole block can be inserted with *name', 'Replaced', 'Inserted into the middle of a list'],
    ['Across included files', red('No'), grn('Yes'), grn('Yes')],
  ], { fs: 18.5, kw: 230, km: '#404040', hm: ['#404040', O, B, P] })}
${two(cmp(['02-qua-tep.mjs: anchor in a template file, used from another', 'Result'], [
      ['real js-yaml, <code>&lt;&lt;: *chung</code>', red('unidentified alias "chung"')],
      ['SIMULATION: include + extends', '<code>{ before_script: [ \'npm ci\' ], script: [ \'npm test\' ] }</code>'],
    ], { fs: 16.5, kw: 200, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Labels ${TR}; the js-yaml error and the object verbatim. Docs: anchors are valid only in the file that defines them.</p>`,
    box('extends, more', '<code>extends: [.node, .with-postgres]</code> — later mould wins, your job beats them all. Drop an inherited key: assign <code>null</code> (<code>variables: {}</code> keeps the mould’s). Up to <b>11</b> levels; docs advise <b>≤ 3</b>.', 'lam'), 'r64')}` },

  { t: 'include: one CI file shared by many projects', body: `
${cmp(['Kind', 'Where it comes from', 'Pinned by'], [
    ['<code>include:local</code>', 'A file in the same repository and branch', 'Follows your commit'],
    ['<code>include:project</code> + <code>file</code>', 'Another project on the same GitLab', '<code>ref:</code> SHA, tag or branch'],
    ['<code>include:remote</code>', 'A public URL', '<code>integrity</code> (content hash)'],
    ['<code>include:template</code>', 'Templates shipped with GitLab', 'No ref; follows the running GitLab version'],
    ['<code>include:component</code>', 'A component project', '<code>@version</code> in the address'],
  ], { fs: 18.5, kw: 300, km: '#404040', hm: ['#404040', B, G] })}
${flow([
    { t: 'ci-templates', s: 'mau-node.yml · tag v1.0.0', mau: B },
    { t: 'labflow · build.yml', s: 'own part, include:local', mau: O },
    { t: 'labflow · .gitlab-ci.yml', s: 'pulls both, overrides; last', mau: N },
    { t: 'labflow pipeline', s: 'labflow’s runner + variables', mau: G },
  ], { h: 112, fs: 18 })}
<p class="cap" style="margin:0">The shared part is owned by a person or team and released by tag; the application merges it with its own part.</p>` },

  { t: 'The template and the application’s own part', body: two(
    yml(`stages: [test, build]
default:
  image: node:22
  tags: [jgc-lab]
.node:
  variables:
    NODE_ENV: test
  before_script:
    - npm ci
test:
  extends: .node
  stage: test
  script:
    - npm test
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`, { fs: 13.5, hl: [16, 17] }) + `<p class="cap" style="margin:0">mau-node.yml (“node template”), blank lines dropped — on real GitLab it lives in ci-templates.</p>`,
    yml(`build:
  extends: .node
  stage: build
  script:
    - mkdir -p dist
    - cp -r src package.json package-lock.json dist/
  artifacts:
    paths: [dist/]
    expire_in: 1 day`, { fs: 12.5 }) + `<p class="cap" style="margin:0">build.yml — kept inside the application repository.</p>` +
    box('Note what is in the template', 'A global <code>default</code> (image, runner tag), a hidden mould <code>.node</code>, and a full <code>test</code> job with <b>two rules</b> — one of them for merge requests.', 'lam') +
    box('build can extends: .node', 'Although .node is in another file: merging happens before resolving.', 'xanh'), 'r64') },

  { t: 'The main file, and what GitLab builds', body: two(
    yml(`include:
  - project: nhom-cua-ban/ci-templates
    ref: v1.0.0
    file: /mau-node.yml
  - local: /build.yml
test:
  variables:
    TZ: Asia/Ho_Chi_Minh
  rules:
    - if: $CI_COMMIT_BRANCH
lint:
  extends: .node
  stage: test
  before_script:
    - !reference [.node, before_script]
    - node --version
  script:
    - node --check src/server.mjs`, { fs: 13.5, hl: [6, 7, 8, 9, 10] }) + `<p class="cap" style="margin:0">chinh.gitlab-ci.yml (“main”; on GitLab: .gitlab-ci.yml), blank lines dropped. Replace nhom-cua-ban with your group.</p>`,
    box('Same name = merged into one', 'test is declared again with only two keys. It is <b>not a second job</b>.', 'lam') +
    cmp(['test after merging', 'value'], [
      ['variables', 'NODE_ENV: test · <b>TZ: Asia/Ho_Chi_Minh</b>'],
      ['before_script', 'npm ci'],
      ['stage · script', 'test · npm test'],
      ['rules', red('only') + ' <code>if: $CI_COMMIT_BRANCH</code>'],
      ['image · tags', 'node:22 · jgc-lab'],
    ], { fs: 16.5, kw: 150, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">node 03-gop.mjs — SIMULATION. Jobs: test, build, lint · lint.before_script = ["npm ci","node --version"] · build.before_script = ["npm ci"]. JSON redrawn as a table; ${TR}.</p>`, 'r46') },

  { t: 'Trap: “I only added one rule”', body: `
${box('rules was replaced entirely', 'The template’s two rules are gone — including the one for <b>merge requests</b>. Declaring rules (or script) on a same-named job replaces the whole array, and <b>no error tells you</b>.', 'do2')}
${yml(`# in the template file: the rules live in a hidden job (the template test job points here too)
.luat-test:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

test:
  rules:
    - !reference [.luat-test, rules]   # in .gitlab-ci.yml: insert the two template rules
    - if: $CI_COMMIT_BRANCH            # then add your own rule`, { fs: 13, hl: [9, 10] })}
<p class="cap" style="margin:0">The fix the lesson suggests (luat = rules) — needs GitLab, not real run output.</p>
${icards([
    ['check', 'Avoid it', 'Copy every rule you need, or combine a hidden rules job with <code>!reference</code>; read the merged config before merging.', G],
    ['list', 'After assembly', 'test has <b>three</b> rules: two from the template, then yours — first match wins.', B],
    ['warn', 'Side effect', 'A <code>$CI_COMMIT_BRANCH</code> rule next to an MR rule can run test in <b>both</b> pipelines while the branch has an open MR.', R],
  ], 3)}` },

  { t: 'Who wins, limits, and include:rules', body: two(
    layers([
      { t: '1 · strongest', s: 'a key written on the job in .gitlab-ci.yml', i: 'flag', mau: R },
      { t: '2', s: 'the same job in an include declared LATER', i: 'file', mau: O },
      { t: '3', s: 'the same job in an include declared EARLIER', i: 'file', mau: N },
      { t: '4', s: 'moulds pulled through extends (a later mould beats an earlier one)', i: 'layers', mau: P },
      { t: '5 · weakest', s: 'default: only fills keys the job does not have', i: 'gear', mau: '#777' },
    ], { kw: 150 }) +
    box('The include line’s position changes nothing', 'Included files are always read first; the main file merges after them.', 'lam'),
    yml(`include:
  - local: /deploy.yml
    rules:
      - if: $CI_COMMIT_BRANCH == "main"`, { fs: 15 }) + `<p class="cap" style="margin:0">Not run — deploy.yml is hypothetical. False ⇒ as if the entry were not there. rules:if / exists / changes, with only some variables.</p>` +
    icards([
      ['list', 'Limits', 'By default ≤ <b>150</b> includes per pipeline (nested counted), ≤ <b>30 s</b> to resolve; no variables from the file’s or a job’s <code>variables</code>.', B],
      ['lock', 'not found / access denied?', 'Private templates are read with the permissions of the user running the pipeline: <b>Reporter</b>+ in the template project. Request access — do not copy.', R],
    ], 1), 'r46') },

  { t: 'Pinning: a tag can move, a SHA cannot', body: two(
    cmp(['04-ghim.mjs (REAL git)', 'after B is pushed to main', 'after git tag -f v1.0.0 (tag moved to B)'], [
      ['ref: main', 'npm run test:moi', 'npm run test:moi'],
      ['ref: v1.0.0', grn('npm test'), red('npm run test:moi')],
      ['ref: &lt;SHA&gt;', grn('npm test'), grn('npm test')],
    ], { fs: 17, kw: 190, km: '#404040', hm: ['#404040', B, R] }) +
    cmp(['SIMULATED · ref: main', 'runs'], [
      ['retry ONE JOB of pipeline #1', 'npm test (old snapshot)'],
      ['create a NEW pipeline', 'npm run test:moi'],
    ], { fs: 17, kw: 320, km: '#404040', hm: ['#404040', P] }) +
    cmp(['integrity of', 'sha256 (base64)'], [
      ['version A', '<code style="font-size:14px">sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY=</code>'],
      ['version B', '<code style="font-size:14px">sha256-S7Qbdq0Lgi4PHMBXNzgEC4qh9N+hUcEvshQyPH4afsU=</code>'],
      ['match?', red('false')],
    ], { fs: 15, kw: 120, km: '#404040', hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">Real git, temp repository; pipeline part simulated; your SHAs differ. ${TR}.</p>`,
    tagFig() + `<p class="cap" style="margin:0;text-align:center">Illustration of the run.</p>` +
    box('Without ref', 'GitLab takes the template’s <b>HEAD</b>: the template team edits one line and your pipeline changes with no commit of yours.', 'do2'), 'r64') },

  { t: 'Choosing how to pin', body: `
${cmp(['Pinning style', 'Gain', 'Cost'], [
    ['40-character SHA', grn('Most stable'), 'Hard to read; you open upgrade merge requests yourself'],
    ['Protected tag, written fully as <code>refs/tags/v1.0.0</code>', 'Readable at a glance', 'Safe only if the template project blocks moving or deleting tags'],
    ['Branch main', 'Fixes arrive automatically', red('So do breakages')],
  ], { fs: 18, kw: 400, km: '#404040', hm: ['#404040', G, R] })}
${two(yml(`include:
  - project: nhom-cua-ban/ci-templates
    ref: refs/tags/v1.0.0
    file: /mau-node.yml
  - remote: https://ci.example.com/mau-node.yml
    integrity: "sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY="`, { fs: 13.5, hl: [3, 6] }) +
    `<p class="cap" style="margin:0">Not run — fake address, the hash only shows the format. Yours: <code>openssl dgst -sha256 -binary tep.yml | openssl base64</code>, prefix <code>sha256-</code>.</p>`,
    box('Short v1.0.0 is ambiguous', 'Branch and tag can share it — GitLab takes the tag. Write <code>refs/heads/…</code> or <code>refs/tags/…</code>.', 'lam') +
    box('include:remote + integrity', 'Content ≠ hash ⇒ the pipeline <b>fails</b> instead of running unknown content.', 'xanh'), 'r64')}` },

  { t: 'CI/CD components: a versioned form', body: two(
    yml(`spec:
  inputs:
    stage:
      default: test
    node:
      options: ["22", "24"]
      default: "22"
    lenh:
      description: Lệnh chạy test
---
"test-node-$[[ inputs.node ]]":
  stage: $[[ inputs.stage ]]
  image: node:$[[ inputs.node ]]
  script:
    - npm ci
    - $[[ inputs.lenh ]]`, { fs: 14, hl: [10] }) + `<p class="cap" style="margin:0">node-test.yml — on GitLab: templates/node-test.yml (lenh = command). Above <code>---</code>: the declaration (spec).</p>`,
    yml(`include:
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      lenh: npm test
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      node: "24"
      lenh: npm test`, { fs: 12 }) + `<p class="cap" style="margin:0">The consumer side. <code>$CI_SERVER_FQDN</code> = the GitLab host — components only from the same instance.</p>` +
    box('Inputs vs variables', '<code>$[[ inputs.node ]]</code> is substituted while GitLab <b>assembles</b> the configuration; <code>$NAME</code> in script is expanded by the shell while the job <b>runs</b>. No default ⇒ mandatory; <code>options</code> restricts values. The job name carries the Node version, so including twice does not overwrite.', 'lam'), 'r46') },

  { t: 'Program 06: inputs fail before any job runs', body: `
${cmp(['inputs passed', 'result'], [
    ['<code>{"lenh":"npm test"}</code>', 'job <b>test-node-22</b>: image=node:22 script=npm ci ; npm test'],
    ['<code>{"node":"24","lenh":"npm test"}</code>', 'job <b>test-node-24</b>: image=node:24 script=npm ci ; npm test'],
    ['<code>{"node":"18","lenh":"npm test"}</code>', red('ERROR: input "node" = "18" is not in options')],
    ['<code>{}</code>', red('ERROR: mandatory input "lenh" missing')],
  ], { fs: 18, kw: 380, km: '#404040', hm: ['#404040', B] })}
<p class="cap" style="margin:0">node 06-component.mjs — SIMULATION, not GitLab. ${TR} (LỖI = error). The error appears at <b>pipeline creation</b> — with environment variables a typo shows up only once the job runs.</p>
${icards([
    ['tag', 'After @', 'A SHA, a tag, a branch — or <code>~latest</code> / partial <code>1</code>, <code>1.2</code> (Catalog only). Docs: pin a SHA or release tag, avoid ~latest.', B],
    ['book', 'Publish to the Catalog', 'Enable “CI/CD Catalog project”, a description + README, then a semver tag (major.minor.patch) for a job using <code>release</code>.', G],
    ['check', 'Self-test', 'The component project includes itself at <code>@$CI_COMMIT_SHA</code>; its release job uses <code>$RELEASE_CLI_IMAGE</code> (a pinned glab image).', P],
  ], 3)}` },

  { t: 'Avoiding unreadable “magic”', body: two(
    soiFig() + `<p class="cap" style="margin:0">node 05-soi.mjs test — SIMULATION: “where does each key come from”. Same 8 lines redrawn; ${TR} (qua = via).</p>`,
    box('8 keys, 2 files, 3 routes', '…for a job that runs <b>npm test</b>. First tool: the editor’s <b>Full configuration</b> tab.', 'lam') +
    `<ul style="font-size:18.5px;gap:4px">
<li>Name hidden jobs by what they do: <code>.node</code>, not <code>.base2</code></li>
<li>1–2 levels of extends; past three, flatten</li>
<li>Template header: jobs provided, keys you may override</li>
<li>An included <b>default</b> applies to all jobs</li>
<li>Three repeated lines may stay repeated</li>
</ul>` +
    box('Same name as a template job?', 'It <b>merges</b>, no clash reported. Prefix new jobs: <code>labflow-deploy</code>.', 'do2'), 'r64') },

  { t: 'The attacker’s view: you pull code that runs', body: `
${two(box('Included jobs run with your secrets', 'On your runner, with your CI/CD variables. Whoever edits the template runs commands in every project using it — the docs: like a <b>third-party dependency</b>.', 'do2'),
    box('Real case — Codecov, 2021', 'Its “Bash Uploader” script, downloaded and run in customers’ CI, was modified to send environment variables — secrets included — elsewhere: <b>rotate all CI secrets</b>. Content fetched at run time from a place you do not control is your supply chain.', 'lam'))}
${flow([
    { t: 'template edited', s: 'by whoever can push to it', mau: R },
    { t: 'every consumer’s pipeline', s: 'merged at the next creation', mau: O },
    { t: 'your runner + secrets', s: 'CI/CD variables of each project', mau: N },
  ], { h: 98, fs: 19 })}
<p class="cap" style="margin:0">Illustration — why a template is a dependency. Defences:</p>
${icards([
    ['lock', 'Pin a SHA', 'The content behind it cannot change.', G],
    ['search', 'Read the diff', 'Before upgrading.', B],
    ['shield', 'Protect it', 'Protected branches and tags, review required.', P],
    ['link', 'Limit remote', 'include:remote only with integrity.', O],
    ['key', 'No secrets', 'Never in template files.', R],
  ], 5)}` },

  { t: 'Three platforms, and cuongthai.com', body: `
${cmp(['Task', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Sharing across repositories', 'reusable workflow, action', 'shared library (5.1)', 'include, component'],
    ['What it really is', 'Calling a job or a step', 'Calling Groovy code', grn('Merging YAML')],
    ['Parameters', '<code>with:</code>', 'Function arguments', '<code>inputs:</code>'],
    ['Pinning', '<code>@SHA</code>, <code>@tag</code>', '<code>@Library(\'name@v1\')</code>', '<code>ref:</code>, <code>@version</code>'],
  ], { fs: 20, kw: 300, km: '#404040', hm: ['#404040', '#24292f', '#d33833', P] })}
${two(box('cuongthai.com: not needed yet', 'One VPS; GitHub Actions runs lint and typecheck; the web app is deployed by one script run by hand. One repository, one consumer: a single file is enough. <code>deploy-nha.sh</code> is already reuse at its simplest — written once, called many times.', 'lam'),
    box('Worth extracting when…', '…two or three repositories build the same way (say several Node services of a SWP391 project) <b>and someone owns the template</b>. Without an owner each repository ends up pinned to a different old version.', 'do2'))}` },

  { t: 'Step 2: on your GitLab.com', body: two(
    sh(`cd ~/jgc-lab/ci-templates
cp ../b73/mau-node.yml .
git add mau-node.yml && git commit -m "mau node 1.0.0"
git tag v1.0.0 && git push origin HEAD v1.0.0

cd ../labflow
git switch -c thu-include
cp ../b73/chinh.gitlab-ci.yml .gitlab-ci.yml
cp ../b73/build.yml build.yml
# fix nhom-cua-ban and ref, then:
git add .gitlab-ci.yml build.yml && git commit -m "ci: dung template chung"
git push -u origin thu-include`, { title: 'reference — not run (no GitLab on the authoring machine)', fs: 13 }) +
    `<p class="cap" style="margin:0">First create an empty project ci-templates on GitLab.com; ci-templates and labflow are cloned next to b73.</p>`,
    `<p style="margin:0;font-weight:700">You should see:</p>` +
    stp(['branch thu-include runs <b>test, lint, build</b> although the main file does not spell them all out',
      '<b>Full configuration</b>: test has only the <code>$CI_COMMIT_BRANCH</code> rule, and both NODE_ENV and TZ',
      'npm test or cp red? Check labflow really has src/, package.json, package-lock.json'], 19) +
    box('Done when', 'A ref to a tag that does not exist ⇒ <b>no job runs</b>, GitLab reports a configuration error about the include; change it back ⇒ green.', 'xanh'), 'r64') },

  { t: 'How companies do it', body: `
${icards([
    ['folder', 'A dedicated group', 'Holds templates/components; changed through reviewed MRs, released by tag with a changelog.', B],
    ['lock', 'Applications pin', 'An upgrade is its own MR with a readable diff — reverted if it breaks.', G],
    ['check', 'Self-testing template', 'The template project has a pipeline that tests itself before releasing.', O],
    ['user', 'Intern tasks', '“Add a scan stage” (usually one include line) · “red after the platform team changed the template” · “remove copied YAML with extends”.', P],
  ], 2)}
${box('The first step, always', 'Open the <b>merged configuration</b> and note the <b>template version</b> in use.', 'lam')}
${box('🛠 Chapter 7 milestone, your project topic', 'Write down which part of the pipeline will become a template, what consumers may change, and how it is pinned.', 'xanh')}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'extends vs YAML anchor?', 'Anchors: YAML parser, one file, one level. extends: GitLab, deep merge, across included files.', 'Why can anchors not cross include? → each file is parsed alone first', '“extends appends to script” — arrays are replaced'],
    ['Intern / fresher', 'A job is not in .gitlab-ci.yml. Where?', 'Check include, open Full configuration, open that project at the pinned ref.', 'Why the exact ref? → template main may differ', 'Searching runner settings'],
    ['1–2 yrs', 'Red this morning, no new commit?', 'An include follows a branch or ~latest, or a tag moved; or an unpinned image, runner, dependency.', 'Retry passes, new pipeline fails? → old snapshot vs re-fetch', 'Retrying without comparing configs'],
    ['3+ yrs', 'Shared CI for several teams?', 'Small components, clear inputs, semver, self-testing, consumers pin, announce and retire versions.', 'Security fix everywhere now? → bulk upgrade MRs, track who is old', 'One giant template driven by dozens of variables'],
  ], { fs: 17.5, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Anchors live in <b>one file</b> and merge one level; extends <b>deep merges</b> and crosses includes</li>
<li>Arrays are never joined automatically — use <b>!reference</b> to insert</li>
<li>The main file beats included files; <b>same-named jobs merge</b> without any error</li>
<li>Pin a <b>SHA or protected tag</b>; following a branch lets others change your pipeline</li>
<li>Components: a clear interface through <b>inputs</b>; mistakes fail at pipeline creation</li>
<li>Before editing: “<b>where does this key come from?</b>”</li>
</ul>
${box('Next', '<b>7.4 — CI/CD variables</b>: protected, masked, file type, and where they leak.', 'lam')}` },
]);
