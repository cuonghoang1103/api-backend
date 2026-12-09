/**
 * jgc-07-2 — Jenkins & GitLab CI · Chapter 7 · Lesson 7.2 "cache vs artifacts, and why builds are slow"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s07-gitlab-ci-in-depth.mjs › jgc-7-2-cache-artifacts.
 * YAML / lệnh chép nguyên. Output (chạy thật các lệnh của file CI, 01-khoa, 02-kho, 03-npm-cache, 04-junit, 05-do-job) in TIẾNG VIỆT
 * ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng/số, ghi "Vietnamese output translated"; dòng XML JUnit (tiếng Anh) giữ nguyên.
 * Lệnh lên GitLab bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, vsd, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-07-2', code: 'JGC 7.2', title: 'cache vs artifacts, and why builds are slow', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* Câu hỏi tự kiểm: xoá sạch thì chỉ chậm (cache) hay hỏng (artifact)? */
const quyetDinh = () => {
  const W = 1110, H = 140;
  const MK = `<marker id="qd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, w, m, t, s1, s2, i) => `<rect x="${x}" y="8" width="${w}" height="124" rx="14" fill="${hx(m)}12" stroke="${m}" stroke-width="2.4"/>` +
    `<circle cx="${x + 40}" cy="54" r="24" fill="#fff" stroke="${m}" stroke-width="1.8"/>` +
    `<g transform="translate(${x + 25},39) scale(1.25)" fill="none" stroke="${m}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${i}</g>` +
    `<text x="${x + 76}" y="50" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 76}" y="76" font-size="15.5" fill="#333">${s1}</text><text x="${x + 22}" y="112" font-size="14.5" fill="#555">${s2}</text>`;
  const CUP = '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16M12 3v18"/>';
  const BOX = '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>';
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += `<path d="M555,24 L700,75 L555,126 L410,75 Z" fill="#fff7ef" stroke="${O}" stroke-width="2.4"/>`;
  s += `<text x="555" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">Delete it completely —</text>`;
  s += `<text x="555" y="92" text-anchor="middle" font-size="15.5" fill="#333">only slower, or broken?</text>`;
  s += bx(0, 360, B, 'cache', 'a shared tool cupboard', 'empty? buy again — you only lose time', CUP);
  s += bx(750, 360, G, 'artifacts', 'a crate for the next shift', 'slip: who packed it, when, how long to keep', BOX);
  s += `<path d="M410,75 H366" stroke="${N}" stroke-width="2.6" marker-end="url(#qd)"/><text x="388" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">slower</text>`;
  s += `<path d="M700,75 H744" stroke="${N}" stroke-width="2.6" marker-end="url(#qd)"/><text x="722" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">broken</text>`;
  return s + '</svg>';
};

/* Thanh ngang (có thể chồng): rows [{ t, v: [[giá trị, màu, nhãn?]] }] */
function hbar(rows, { max, w = 600, rh = 40, lw = 150, leg = [], unit = '' } = {}) {
  const top = leg.length ? 30 : 6, H = top + rows.length * rh + 6, sx = (w - lw - 70) / max;
  let s = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="Arial">`;
  leg.forEach(([m, t], i) => { s += `<rect x="${lw + i * 170}" y="4" width="20" height="14" rx="3" fill="${m}"/><text x="${lw + 28 + i * 170}" y="16" font-size="15" fill="#333">${t}</text>`; });
  rows.forEach((r, i) => {
    const y = top + i * rh;
    s += `<text x="${lw - 10}" y="${y + rh / 2 + 5}" text-anchor="end" font-size="15.5" font-weight="700" fill="#333">${r.t}</text>`;
    let x = lw, tot = 0;
    for (const [v, m, lab] of r.v) {
      const ww = v * sx;
      if (ww > 0) s += `<rect x="${x}" y="${y + 6}" width="${ww}" height="${rh - 12}" rx="3" fill="${m}"/>`;
      if (lab && ww > 30) s += `<text x="${x + ww / 2}" y="${y + rh / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${lab}</text>`;
      x += ww; tot += v;
    }
    if (r.e !== undefined) s += `<text x="${x + 8}" y="${y + rh / 2 + 5}" font-size="15" font-weight="700" fill="#333">${r.e}${unit}</text>`;
  });
  return s + '</svg>';
}

/* Hai runner + máy chủ GitLab. */
const haiKho = () => {
  const W = 470, H = 400;
  const bx = (x, y, w, h, m, t, s1, s2, s3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 14}" y="${y + 27}" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    [s1, s2, s3].map((t, k) => t ? `<text x="${x + 14}" y="${y + 52 + k * 21}" font-size="14.5" fill="#333">${t}</text>` : '').join('');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += bx(0, 0, 225, 118, B, 'runner-A', 'cache cupboard (volume)', 'test writes here', 'later job hits only on A');
  s += bx(245, 0, 225, 118, O, 'runner-B', 'its own cupboard', 'build lands here: miss', 'still correct, only slower');
  s += bx(0, 150, 470, 104, G, 'GitLab server — artifacts', 'any runner can download them…', '…until they expire (expire_in)');
  s += `<path d="M112,118 V146" stroke="${G}" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M357,118 V146" stroke="${G}" stroke-width="2.4" stroke-dasharray="5 4"/>`;
  s += `<rect x="0" y="282" width="470" height="110" rx="12" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>`;
  s += `<text x="14" y="309" font-size="17" font-weight="800" fill="${R}">No distributed cache</text>`;
  s += `<text x="14" y="334" font-size="14.5" fill="#333">docker executor: cache = a Docker volume on that machine.</text>`;
  s += `<text x="14" y="355" font-size="14.5" fill="#333">Two runners = two separate cupboards — the cache</text>`;
  s += `<text x="14" y="376" font-size="14.5" fill="#333">“vanishes” although nobody deleted it.</text>`;
  return s + '</svg>';
};

const CI1 = `stages: [test, build, smoke]

default:
  image: node:22
  tags: [jgc-lab]
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    paths: [.npm/]
    policy: pull
  before_script:
    - npm ci --cache .npm --prefer-offline

test:
  stage: test
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    paths: [.npm/]
    policy: pull-push
  script:
    - mkdir -p bao-cao
    - node --test --test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml
  artifacts:
    when: always
    paths: [bao-cao/]
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week`;

export const slides = lamDeck({ chuong: 'Chapter 7 — GitLab CI in depth', bai: '7.2' }, [
  { cover: true, t: 'cache vs artifacts,<br>and why builds are slow', sub: 'Cache saves you from redoing work, artifacts give the next job<br>something to use — mix them up and the build is both slow and wrong.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Which files belong in <b>cache</b> and which in <b>artifacts</b> (saved output files)</li>
<li>A cache keyed on the <b>lockfile</b>, artifacts with an <b>expiry</b>, a <b>test report</b> in the UI</li>
<li><b>Measure</b> every job to find where a build is slow</li>
</ul>
${two(box('First week of an internship', '“Every job downloads the libraries again, please add a cache.” A few lines, the pipeline turns green. A week later the deploy job reports a <b>missing dist folder</b> — because you put the build output in the cache.', 'do2'),
    box('↪ GitHub Actions 5.1, 5.2, 5.4', 'A cache is only for speed, its key decides when you hit, an artifact is output you must keep.', 'lam'))}
${icards([
    ['server', 'Cache on the runner', 'By default the cache lives on the machine running the job.', B],
    ['sync', 'Auto download', 'Jobs in later stages download artifacts without a line.', G],
    ['check', 'Reports built in', 'Test reports are a key in the YAML.', O],
  ], 3)}` },

  { t: 'A shared cupboard, a crate for the next shift', body: `
${quyetDinh()}
${cmp(['Question', 'cache', 'artifacts'], [
    ['Used for', 'Libraries downloaded from the internet', 'Build output, reports, files to view or download later'],
    ['Where it lives', 'On the runner machine; in S3 storage if distributed cache is enabled', 'On the GitLab server, downloadable'],
    ['Is it sure to be there', red('Not guaranteed'), 'Until it expires or is deleted'],
    ['How a later job gets it', 'Any job declaring the same key tries to fetch it', 'All artifacts of earlier stages; with needs, only those of the listed jobs (needs: [] ⇒ none)'],
    ['Across pipelines', 'Yes — the main purpose', 'By default within one pipeline'],
  ], { fs: 17.5, kw: 230, km: '#404040', hm: ['#404040', B, G] })}
` },

  { t: 'The path of one job: what arrives first', body: two(
    layers([
      { t: '1 · start', s: 'wait for a runner, pull the image, fetch code — none of your script has run, time is already spent', i: 'clock', mau: '#777' },
      { t: '2 · cache', s: 'look up the key, unpack into the project folder', i: 'server', mau: B },
      { t: '3 · artifacts', s: 'downloaded AFTER the cache — on the same path the artifact overwrites the cache', i: 'box', mau: G },
      { t: '4 · your script', s: 'before_script, script, after_script', i: 'term', mau: O },
      { t: '5 · save', s: 'save the cache, upload artifacts — files made in after_script count too', i: 'cloud', mau: P },
    ], { kw: 150, thut: 0 }),
    box('Consequence of step 3', 'Do not put the <b>same path</b> in both cache and artifacts. You will not know which copy you are reading.', 'do2') +
    box('↩ needs (7.1)', 'A job with needs downloads artifacts only from the jobs listed in needs, not from all earlier stages; <code>needs: []</code> downloads nothing.', 'lam') +
    box('GitLab docs', 'Caching is an optimisation, not guaranteed to always work — a job must be able to <b>regenerate the files</b> when the cache is empty.', 'xanh'), 'r64') },

  { t: 'Why builds are slow: split the time first', body: `
${box('“Getting to class takes too long”', 'Waiting for the bus, stuck in traffic, or the walk from the gate to the room? Each cause has a different fix.', 'lam')}
${cmp(['Where time goes', 'Sign', 'Cache helps?', 'Direction of the fix'], [
    ['Waiting for a runner', 'Job sits in pending', red('No'), 'Add runners or raise concurrent, drop useless jobs'],
    ['Pulling the image', 'Log stalls while downloading the image', red('No'), 'Smaller image, runner keeps images'],
    ['Installing libraries', 'npm ci is long in every job', grn('Yes'), 'Cache npm’s download folder'],
    ['Test, build', 'The script part takes most of it', 'Little', 'Split tests, DAG (7.1)'],
    ['Packing and uploading', 'The end of the log drags on', red('It can make it worse'), 'Narrow the paths of cache and artifacts'],
  ], { fs: 18, kw: 230, km: '#404040', hm: ['#404040', B, O, G] })}
${box('Read the last row', 'A cache must also be compressed, downloaded, unpacked and uploaded. Caching a big folder that is rarely useful makes the job <b>slower than no cache</b>. Only measuring tells you.', 'do2')}` },

  { t: 'This lesson’s CI file (1/2): default and test', body: two(
    yml(CI1.split('\n\ntest:')[0], { fs: 13, hl: [6, 7, 8, 9, 10, 11] }) + `<p class="cap" style="margin:0">jgc-lab/b72/labflow.gitlab-ci.yml — lines 1–13 …</p>` +
    `<ul style="font-size:18.5px;gap:5px">
<li><b>default.cache</b>: every job, key from <b>package-lock.json</b> (exact version of each library), folder <code>.npm/</code>, <code>policy: pull</code> = read only</li>
<li><b>test owns the cache</b> (<code>pull-push</code>). A job-level cache <b>replaces the whole block</b> from default — key and paths written again</li>
<li><b>JUnit report</b> (XML test results many tools read), kept <b>1 week</b></li>
</ul>`,
    yml('test:' + CI1.split('\n\ntest:')[1], { fs: 13, hl: [8] }).replace('style="font-size:13px', 'style="white-space:pre-wrap;font-size:13px') + `<p class="cap" style="margin:0">… lines 15–31 (the long node --test line wraps on screen).</p>`) },

  { t: 'The CI file (2/2): build, smoke, a real run', body: two(
    yml(`build:
  stage: build
  script:
    - mkdir -p dist/ci
    - cp -r src package.json package-lock.json dist/
    - cp ci/smoke.sh dist/ci/
  artifacts:
    paths: [dist/]
    expire_in: 1 day

smoke:
  stage: smoke
  dependencies: [build]
  cache: []
  before_script: []
  script:
    - bash dist/ci/smoke.sh`, { fs: 13, hl: [8, 9, 13, 14, 15] }) +
    box('build · smoke', 'build packs <code>dist/</code> as an artifact, kept one day. smoke takes only build’s artifact (<code>dependencies</code>), turns the cache off with <code>cache: []</code> and skips npm ci.', 'lam'),
    cmp(['job', 'exit code', 'output'], [
      ['test', grn('0'), 'ℹ tests 2 · ℹ pass 2 · ℹ fail 0<br>bao-cao/junit.xml exists: true'],
      ['build', grn('0'), '—'],
      ['smoke', grn('0'), '200 /health<br>200 /api/phong<br>200 /api/trung?phong=A1&amp;tu=8&amp;den=10<br><b>SMOKE OK</b>'],
    ], { fs: 18, kw: 80, km: '#404040', hm: ['#404040', G, B] }) +
    `<p class="cap" style="margin:0">No GitLab on the authoring machine — but the file’s commands were really run on clean copies of LabFlow, artifacts copied by hand between jobs. ${TR} (“mã thoát” = exit code).</p>`, 'r46') },

  { t: 'A cache keyed on the lockfile', body: `
${icards([
    ['key', 'cache:key:files', 'Key = a hash (SHA) of the <b>content</b> of the listed files. Up to 10.', B],
    ['tag', 'cache:key:prefix', 'Text before the hash, such as <code>npm</code>.', O],
    ['x', 'No file exists', 'Key falls back to default (<code>npm-default</code>).', R],
    ['folder', 'cache:paths', 'Inside the project folder only — cannot point outside.', G],
  ], 4)}
${two(cmp(['01-khoa.mjs · commit', 'key', 'result'], [
      ['c1 first commit', 'npm-2083576c5af8', red('MISS')],
      ['c2 only edits src/', 'npm-2083576c5af8', grn('HIT')],
      ['c3 adds a package (lockfile changes)', 'npm-ee39de828e9f', red('MISS')],
      ['c4 removes it (lockfile as before)', 'npm-2083576c5af8', grn('HIT')],
      ['c5 forgot to commit the lockfile', 'npm-default', red('MISS')],
    ], { fs: 16.5, kw: 300, km: '#404040', hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">SIMULATION, not GitLab — sha256 is the program’s choice, GitLab’s real string differs. ${TR}. c4: the old cache hits again; c5: npm ci also refuses to run without a lockfile.</p>`,
    box('~/.npm is outside the project', 'Point npm inside, the docs’ way: <code>npm ci --cache .npm --prefer-offline</code> — use what is there, download only what is missing.', 'lam') +
    box('key: $CI_COMMIT_REF_SLUG instead?', 'Branch main → key “main”: a lockfile change does <b>NOT</b> change the key.', 'do2'), 'r64')}` },

  { t: 'Run 1: what caching .npm really saves', body: two(
    cmp(['run', 'situation (REAL npm 11.19.0)', 'tarballs', 'pkgs', 'ms'], [
      ['A', 'new container, no .npm', '3', '3', '552'],
      ['B', 'new container, .npm restored', grn('0'), '3', '222'],
      ['C', 'node_modules left over (sot-lai.txt still there: <b>false</b>)', '0', '3', '215'],
      ['D', '+1 package, reuse old .npm', '1', '4', '568'],
      ['E', '+1 package, complete miss', red('4'), '4', '569'],
    ], { fs: 16, kw: 40, km: '#404040', hm: ['#404040', '#404040', B, G, O] }) +
    `<p class="cap" style="margin:0">Fake registry on 127.0.0.1:20400, each request delayed 300 ms; metadata requests = 0 in every run; one run, macOS arm64, Node 26.8.1 — your ms differ. ${TR}.</p>`,
    hbar([
      { t: 'A', v: [[3, B]], e: 3 }, { t: 'B', v: [[0, B]], e: 0 }, { t: 'C', v: [[0, B]], e: 0 }, { t: 'D', v: [[1, O]], e: 1 }, { t: 'E', v: [[4, R]], e: 4 },
    ], { max: 4, w: 520, rh: 40, lw: 50, leg: [[B, 'tarballs downloaded']] }) +
    `<ul style="font-size:18.5px;gap:3px">
<li><b>B</b>: nothing to download — but npm ci still unpacks and builds node_modules</li>
<li><b>C</b>: npm ci <b>deletes</b> node_modules first ⇒ caching node_modules is wasted</li>
<li><b>D vs E</b>: one file vs all four. ms are close (parallel downloads) — trust the <b>file count</b></li>
</ul>`, 'r46') },

  { t: 'Way 1: keep the lockfile key, add fallback_keys', body: `
${two(yml(`test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    fallback_keys:
      - npm-chung
    paths: [.npm/]`, { fs: 14, hl: [9, 10] }),
    yml(`nap-cache-chung:
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - npm ci --cache .npm --prefer-offline
  cache:
    key: npm-chung
    paths: [.npm/]`, { fs: 14, hl: [7] }) + `<p class="cap" style="margin:0">nap-cache-chung = “fill the shared cache” (npm-chung). A changed lockfile = a new empty key = situation E; to get something like D, restore an old cache. Up to <b>five</b> spare keys, tried in order, first hit wins.</p>`)}
${two(stp(['<b>main fills the shared cache</b> — nap-cache-chung writes packages to npm-chung',
      '<b>the lockfile changes</b> — key npm-&lt;new hash&gt; has no cache yet',
      '<b>try the fallback key</b> — test restores npm-chung; npm downloads only what is missing',
      '<b>save under the new key</b> — npm-&lt;new hash&gt;, not npm-chung'], 17.5),
    box('Condition', 'GitLab puts nothing into a fallback key by itself — some job must really write it. Merged into the lesson’s file, test still needs <code>policy: pull-push</code>.', 'do2'), 'r64')}` },

  { t: 'Way 2: a per-branch key, and cache:policy', body: two(
    yml(`test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    - key: npm-$CI_COMMIT_REF_SLUG
      fallback_keys:
        - npm-$CI_DEFAULT_BRANCH
      paths: [.npm/]
      when: always`, { fs: 14.5, hl: [6, 7, 8, 10] }) +
    box('Which one?', 'Lockfile key by default. Per-branch key when you want the old cache as the lockfile changes — and accept that <code>.npm/</code> keeps growing.', 'lam') +
    box('when: always', 'Saves the cache even when the job is red (default: on success).', ''),
    box('Protected vs ordinary branches', 'GitLab adds <code>-protected</code> / <code>-non_protected</code> to the key — fallback keys too. main protected, feature branch not ⇒ <code>npm-$CI_DEFAULT_BRANCH</code> does <b>not</b> fetch main’s cache. Same for npm-chung.', 'do2') +
    cmp(['cache:policy', 'Start', 'End', 'Use when'], [
      ['pull-push (default)', 'Download', 'Write back', 'One “owner” job fills the cache'],
      ['pull', 'Download', 'No write', 'Jobs that only consume; saves compress + upload time'],
      ['push', 'No download', 'Write', 'A job that rebuilds the cache from scratch'],
    ], { fs: 16.5, kw: 170, km: '#404040', hm: ['#404040', B, G, O] }) +
    `<p class="cap" style="margin:0">At most <b>four</b> caches per job (e.g. npm and Maven).</p>`, 'r46') },

  { t: 'Two runners: a cache that “vanishes”', body: two(
    cmp(['02-kho.mjs · job (pipeline, runner)', 'what happens'], [
      ['test (101, runner-A)', 'cache ' + red('MISS') + ', download again from the registry · pull-push: writes cache to runner-A’s disk'],
      ['build (101, runner-B)', 'cache ' + red('MISS') + ' · artifact of test: downloaded (bao-cao/) · pull: read only'],
      ['smoke (101, runner-A)', 'cache off (cache: []) · artifact of build: downloaded (dist/) · dist/src/server.mjs present: true'],
      ['<i>next pipeline, same lockfile</i><br>test (102, runner-A)', 'cache ' + grn('HIT') + ' · pull-push: writes to runner-A'],
      ['<i>3 days later, rerun smoke</i><br>smoke (101, runner-B)', 'cache off · artifact of build: ' + red('expired (1 day) → JOB FAILS')],
    ], { fs: 16, kw: 230, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">SIMULATION — files really copied between temp folders. ${TR}.</p>` +
    box('Also in the output', 'build downloads test’s report it does not need — the “everything from earlier stages” default.', ''),
    haiKho() + box('Broken cache?', 'Pipelines → More actions → <b>Clear runner caches</b> (Developer+): a new cache name; old files stay on disk.', 'lam'), 'r64') },

  { t: 'Artifacts: who gets what, and the keys', body: two(
    cmp(['The smoke job says', 'Downloads artifacts of'], [
      ['No needs, no dependencies', 'test and build'],
      ['<code>needs: [build]</code>', 'Only build'],
      ['<code>needs: []</code>', red('No job at all — no dist/ folder')],
    ], { fs: 19, kw: 240, km: '#404040', hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">Pipeline: test (stage 1), build (stage 2), smoke (stage 3).</p>` +
    box('Do not mix', 'The docs advise against <code>dependencies</code> and <code>needs</code> in the same job. With needs, control downloads with <code>needs:artifacts</code>.', 'do2'),
    cmp(['Key', 'Meaning'], [
      ['artifacts:paths', 'Files to save, relative to the project folder'],
      ['artifacts:exclude', 'Leave out matches; no subfolder search by itself — write <code>dist/**/*.map</code>'],
      ['artifacts:when', 'on_success (default), on_failure, always'],
      ['artifacts:expire_in', '<code>42</code> (seconds), <code>2h20min</code>, <code>1 week</code>, <code>never</code>; absent ⇒ server setting'],
      ['dependencies', 'Only from the named jobs (earlier stages); <code>[]</code> downloads nothing'],
      ['needs:artifacts', 'For jobs using needs: true (default) or false'],
    ], { fs: 18, kw: 175, km: '#404040', hm: ['#404040', B] }), 'r46') },

  { t: 'Expiry, rollback, and the classic trap', to: true, giua: true, body: `
${icards([
    ['history', 'Kept past expire_in', 'By default the artifacts of the latest completed pipeline and the latest successful one per branch/tag (can be turned off), plus the job page’s <b>Keep</b> button.', B],
    ['box', 'Size', 'Max artifact size per job on GitLab.com: <b>1 GB</b> (compressed) — not a total for the project.', O],
    ['x', 'Monday rollback', 'Rerun an old deploy job whose artifact expired ⇒ it <b>fails</b>. Keep rollback copies that outlive artifacts: a Docker image in a registry (8.1).', R],
  ], 3)}
${vsd('<p style="margin:0;font-size:19px">Build output in the <b>cache</b> “because it is handy”. Works for weeks on one runner. Add a second runner or clear the cache ⇒ the deploy gets an <b>empty folder</b> — or worse, an <b>OLD build</b> still in the cupboard.</p>',
    '<p style="margin:0;font-size:19px">What a later job <b>must have</b> goes in <b>artifacts</b>, with an expire_in. The cache only holds what can be downloaded again.</p>',
    '✗ Trap', '✓ Avoid it')}` },

  { t: 'Test reports: artifacts:reports:junit', body: `
${two(cmp(['04-junit.mjs (REAL node --test)', 'exit code', 'in junit.xml'], [
      ['A. every test correct', grn('0'), '2 testcase, 0 failure'],
      ['B. one wrong test added', red('1'), '3 testcase, 1 failure'],
      ['C. wrong test + suffix “|| true”', red('0'), '3 testcase, <b>1 failure</b>'],
    ], { fs: 17.5, kw: 260, km: '#404040', hm: ['#404040', R, B] }) + `<p class="cap" style="margin:0">On a temporary copy of LabFlow. ${TR}; XML below verbatim.</p>`,
    box('What it gives you', 'A <b>Tests</b> tab in the pipeline and a test summary in the MR — no log scrolling.', 'lam') +
    box('Limits', 'File &lt; 30 MB, job &lt; 100 MB; duplicate names: first wins. Also <code>coverage_report</code>, <code>dotenv</code>.', ''), 'r64')}
${sh(`<testcase name="khac phong thi khong trung (co tinh viet sai)" classname="test" failure="Expected values to be
<failure type="testCodeFailure" message="Expected values to be strictly equal:&#10;&#10;false !== true">
[Error [ERR_TEST_FAILURE]: Expected values to be strictly equal:`, { title: 'first three lines of the failed testcase in junit.xml (run B)', fs: 12.5 })}
${two(box('Run C is the disaster', 'A failed test in the report, exit code 0 ⇒ the job is <b>green</b>, the deploy runs. (Jenkins’ junit step can set UNSTABLE, 2.5.)', 'do2'),
    box('Trap — “|| true to still get the report”', 'Not needed: reports upload whether the job passes or fails. To browse the XML: <code>paths</code> + <code>when: always</code>.', 'do2'))}` },

  { t: 'Measuring the time of each job', body: `
${two(icards([
      ['chart', 'Whole project', 'CI/CD analytics: pipeline duration and success rate trend.', B],
      ['list', 'One pipeline', 'Jobs API: <code>duration</code> (running) and <code>queued_duration</code> (queueing) per job.', G],
      ['clock', 'One job', 'Log timestamp per line — GitLab Runner 18.7+, switched with <code>FF_TIMESTAMPS</code>.', O],
    ], 1),
    hbar([
      { t: 'test', v: [[4, '#b0b0b0'], [95, B, '95']], e: '' },
      { t: 'build', v: [[118, '#b0b0b0', '118 waited'], [41, B, '41']], e: '' },
      { t: 'lint', v: [[96, '#b0b0b0', '96 waited'], [38, B, '38']], e: '' },
      { t: 'smoke', v: [[3, '#b0b0b0'], [12, B]], e: '' },
    ], { max: 160, w: 640, rh: 40, lw: 70, leg: [['#b0b0b0', 'waited (s)'], [B, 'ran (s)']] }) +
    `<p class="cap" style="margin:0">do-job.mjs against a FAKE server on 127.0.0.1:20401 — ASSUMED numbers, not a real pipeline. Sum: waited 221 s, ran 186 s (parallel jobs ⇒ NOT the pipeline time). ${TR}.</p>` +
    box('Reading it', 'test runs longest — cache and test splitting can help. build waited <b>118 s</b>, ran 41: a cache cures nothing, you need <b>more capacity</b>.', 'lam'), 'r46')}
${sh(`read -rs GITLAB_TOKEN && export GITLAB_TOKEN   # paste the token: not shown on screen, not in shell history
node do-job.mjs PROJECT_ID PIPELINE_ID
unset GITLAB_TOKEN`, { title: 'reference — your real pipeline: a read_api token with a short life; 401 = wrong token, 404 = wrong ID or no access', fs: 13 })}` },

  { t: 'The attacker’s angle: caches are doors too', body: two(
    box('Cache poisoning', 'A cache is something one job writes and another trusts. Whoever runs code in a job that may write it can plant a malicious file and wait.', 'do2') +
    box('Real case — Ultralytics on PyPI, December 2024', 'Per PyPI’s analysis the attacker compromised the GitHub Actions workflow; the attack targeted the Actions cache used in the build phase. Versions <b>8.3.41, 8.3.42, 8.3.45, 8.3.46</b> affected and removed. Advice: avoid shared caches in build and release.', 'lam') +
    box('artifacts:access defaults to all', 'For public pipelines anyone can download them: an .env slipping into dist/ leaks secrets.', 'do2'),
    yml(`dong-goi-phat-hanh:
  script:
    - mkdir -p dist/ci
    - cp -r src package.json package-lock.json dist/
    - cp ci/smoke.sh dist/ci/
  cache: []
  artifacts:
    paths: [dist/]
    exclude: ["dist/**/*.map"]
    access: developer
    expire_in: 1 day`, { fs: 14, hl: [6, 10] }) + `<p class="cap" style="margin:0">A release (phát hành) packing job, written carefully.</p>` +
    `<ul style="font-size:18.5px;gap:4px">
<li><code>cache: []</code> — does not trust the shared cupboard: packages fresh from the registry. Slower, worth it.</li>
<li><code>access: developer</code> — Developer+ only (also <code>maintainer</code>, <code>none</code>); closes UI/API routes, job tokens may still fetch.</li>
<li><code>exclude</code> trims the package, it does not hide secrets — they never belong in it (7.4). Keep the protected cache split.</li>
</ul>`) },

  { t: 'The three platforms side by side', body: `
${cmp(['Task', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Speed up library installs', 'actions/cache or the cache of setup-node', 'Keep a cache folder on the agent, mount it into the container (3.1)', '<code>cache</code>'],
    ['Move files to a step on another machine', 'upload-artifact + download-artifact', 'stash + unstash', '<code>artifacts</code> (auto download)'],
    ['Keep a product for people to download', 'upload-artifact', 'archiveArtifacts', '<code>artifacts</code> + <code>expire_in</code>'],
    ['Test reports', 'Usually through an action or annotations', 'junit', '<code>artifacts:reports:junit</code>'],
  ], { fs: 19, kw: 260, km: '#404040', hm: ['#404040', '#24292f', '#d33833', P] })}
${icards([
    ['branch', 'GitHub Actions 4.4', 'Cache keys inside the setup-* actions.', B],
    ['gear', 'Jenkins 2.5', 'The junit step can lower a build to UNSTABLE.', R],
    ['box', 'Next: 8.1', 'The registry — where a rollback copy should live.', G],
  ], 3)}` },

  { t: 'Run 2: put it on real GitLab', body: two(
    sh(`git switch -c thu-7-2
npm install ms@2.1.3                     # creates package-lock.json
printf '.npm/\\nbao-cao/\\ndist/\\n' >> .gitignore
cp ../b72/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml .gitignore package.json package-lock.json
git commit -m "ci: thu cache va artifacts"
git push -u origin thu-7-2`, { title: 'reference — from jgc-lab/labflow (not run: no GitLab Runner)', fs: 14 }) +
    box('Why a package?', 'LabFlow has no libraries yet — nothing to cache. One tiny package gives a lockfile. Then press <b>Run pipeline</b> once more on the same branch.', 'lam'),
    `<p style="margin:0;font-weight:700">You should see:</p>` +
    stp(['1st run: the test log says there is <b>no cache yet</b> and creates one at the end',
      '2nd run: the cache is <b>restored</b> at the start — npm ci still runs',
      'a <b>Tests</b> tab with 2 tests; build has an artifact <b>download</b> button',
      'the smoke job prints <b>SMOKE OK</b>'], 20) +
    box('Done when', 'All four are true. Then run <code>git switch -</code>; do not merge the ms package into main.', 'xanh'), 'r64') },

  { t: 'cuongthai.com, and how it is done at a company', body: two(
    box('cuongthai.com', 'Builds Docker images on a home machine; the VPS only pulls and swaps. The build cache once swelled to <b>7.6 GB</b> on the very disk holding PostgreSQL. The real “artifact” is the image in the registry, the “cache” the build layers at home. GitHub Actions only runs lint and typecheck.', 'lam') +
    box('Every cache takes up somebody’s disk', 'With a self-hosted runner that somebody is you. Pays off when 2+ jobs need the same output or several people wait on pipelines. Image layer cache: Docker 5.4.', 'do2'),
    icards([
      ['key', 'Lockfile key', 'One job fills the cache, the others pull.', B],
      ['cloud', 'Distributed cache', 'Many runners ⇒ S3-style storage; ask “do our runners have one?”.', P],
      ['clock', 'Always expire_in', 'A self-hosted GitLab disk is not endless.', O],
      ['check', 'Reports on MRs', 'Reviewers see which tests newly failed.', G],
      ['lock', 'Release jobs', 'No shared cache, artifacts not public.', R],
      ['user', 'Intern tasks', '“add a cache and measure before/after” · “show results on the MR” · “set an expiry”.', N],
    ], 2), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Cache vs artifacts?', 'Cache: speed, not guaranteed, downloaded libraries. Artifacts: job output on GitLab, for later jobs, with an expiry.', 'Why not dist/ in the cache? → may miss or be old', '“cache is within one pipeline, artifacts across” — the reverse'],
    ['Intern / fresher', 'We cache, why is npm ci slow?', 'Only the download is gone; npm ci still deletes node_modules. Or the cache misses: key, runner, protected split.', 'How to check? → cache restore part of the log, key, runner', 'Switching to npm install — it can modify the lockfile'],
    ['1–2 yrs', 'Report shows a failure, job green?', 'JUnit does not change status; the exit code was swallowed (|| true, a wrapper returning 0).', 'allow_failure? → job failed with a warning, does not block', 'Editing the XML instead of fixing the exit code'],
    ['3+ yrs', 'Slow pipeline: first step, cache risks?', 'Measure queued_duration and duration, find the longest chain, then pick. Risks: poisoning, stale content.', 'Release jobs and cache? → no shared cache, lockfile pins', 'Cache everything without measuring'],
  ], { fs: 17.5, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Deleting it only slows you ⇒ <b>cache</b>; it breaks things ⇒ <b>artifacts</b></li>
<li>Node: cache <b>.npm/</b> keyed on package-lock.json; npm ci always deletes node_modules</li>
<li>Cache lives on the <b>runner</b> (another runner may miss); artifacts on GitLab but <b>expire</b></li>
<li>A JUnit report only displays; the <b>exit code</b> decides green or red</li>
<li><b>Measure</b> queueing and running time before choosing a fix</li>
<li>Release jobs do not trust a shared cache; secrets never reach an artifact</li>
</ul>
${box('Next', '<b>7.3 — include, extends, anchors, templates</b> and CI/CD components.', 'lam')}` },
]);
