/**
 * jgc-10-5 — Jenkins & GitLab CI · Chapter 10 · Lesson 10.5 "Artifact repositories: Nexus, Artifactory and the GitLab package registry"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s10-operating-ci-platforms.mjs
 * › jgc-10-5-kho-artifact. Cấu hình (.npmrc, pip.conf, pom.xml, settings, compose, .gitlab-ci.yml, Jenkinsfile, JSON) và lệnh chép
 * nguyên (\${…} cho cú pháp thật). Output 01-proxy-cache, 02-nham-lan-phu-thuoc, 04-lockfile, 03-quyen-day, 06-soat-cau-hinh,
 * 05-don-ban-cu in TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Nexus/GitLab/Jenkins
 * thật: bài ghi "Not run" ⇒ terminal "reference". Token chỉ là chuỗi giả của bài.
 */
import { lamDeck, sql, jf, yml, sh, two, three, box, icards, cmp, layers, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-10-5', code: 'JGC 10.5', title: 'Artifact repositories: Nexus, Artifactory and the GitLab package registry', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const js = (src, o = {}) => sql(src, { lang: 'javascript', ...o });
const xml = (src, o = {}) => sql(src, { lang: 'xml', ...o });
const ini = (src, o = {}) => sql(src, { lang: 'ini', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;

function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15, id = 'b105' } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 14 + nd * (dfs + 5) + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK(id)}`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 - 4}" text-anchor="middle" font-size="${fs - 4}" font-weight="700" fill="#777">${it.n}</text>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 + 20}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 26 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${bh / 2 + 2}" x2="${x + bw + gap - 3}" y2="${bh / 2 + 2}" stroke="${N}" stroke-width="3" marker-end="url(#${id})"/>`;
  });
  return s + '</svg>';
}

/* Kho phân phối: máy build → group → hosted / proxy → bên ngoài. */
function warehouse() {
  const W = 1110, H = 254;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('w105')}`;
  const bx = (x, y, w, h, m, t, s1, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${hx(m)}14" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 54}" text-anchor="middle" font-size="15" fill="#333">${s1}</text>` +
    (s2 ? `<text x="${x + w / 2}" y="${y + 74}" text-anchor="middle" font-size="15" fill="#333">${s2}</text>` : '');
  s += bx(0, 85, 210, 90, B, 'Build machine', 'asks ONE address', 'npm · Maven · pip');
  s += bx(270, 85, 220, 90, P, 'group', 'the counter — stores', 'nothing, searches members');
  s += bx(560, 8, 250, 92, G, 'hosted', 'home-made goods: internal', 'libraries, your releases');
  s += bx(560, 160, 250, 92, O, 'proxy', 'imports on first demand,', 'then serves the kept copy');
  s += bx(870, 160, 240, 92, '#666', 'Outside', 'npmjs, Maven Central,', 'PyPI, Docker Hub');
  s += `<line x1="212" y1="130" x2="266" y2="130" stroke="${N}" stroke-width="3" marker-end="url(#w105)"/>`;
  s += `<path d="M492,115 C525,115 525,54 556,54" fill="none" stroke="${N}" stroke-width="3" marker-end="url(#w105)"/>`;
  s += `<path d="M492,145 C525,145 525,206 556,206" fill="none" stroke="${N}" stroke-width="3" marker-end="url(#w105)"/>`;
  s += `<line x1="812" y1="206" x2="866" y2="206" stroke="${N}" stroke-width="3" marker-end="url(#w105)"/>`;
  s += `<text x="990" y="140" text-anchor="middle" font-size="14" font-weight="700" fill="#666">only the proxy talks to them</text>`;
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 10 — Operating CI platforms', bai: '10.5' }, [
  { cover: true, t: 'Artifact repositories:<br>Nexus, Artifactory,<br>GitLab package registry', sub: 'One door for libraries coming in and your products going out:<br>it keeps what you used, only the pipeline writes, cleanup follows rules.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:24px">
<li>Where packages and images live, why build machines should not download straight from the internet, <b>who may push</b>, <b>when to delete</b></li>
<li>Read npm, Maven, PyPI and Docker settings; try proxying, push permission, lockfiles and cleanup on your machine</li>
</ul>
${two(box('Artifact vs artifact repository', 'An <b>artifact</b>: an npm .tgz, a Maven .jar, a Python .whl, a Docker image. An <b>artifact repository</b> stores them by name and version, long term, for many projects. Not the <code>artifacts:</code> of .gitlab-ci.yml (7.2) — a parcel between jobs, usually expiring.', 'lam'),
    box('First-week situation', '<code>npm ci</code> on a company laptop gives a 401, or Maven cannot find a library that exists nowhere on the internet. Mentor: “point it at the project’s Nexus”. This lesson is what that sentence means.', 'do2'))}
${box('↪ Docker 3.3 · Legacy Code 1.3 · Node 4.2 · GitHub Actions 14.3 · this course 8.1, 8.5', 'Registries, internal Maven repos, semver and lockfiles, publishing from CI, first npm package on GitLab — here the operating side: proxying, grouping, push permission, retention, cleanup. b105: Node 22+, npm, shellcheck, js-yaml@4.', '')}` },

  { t: 'A supermarket chain’s distribution warehouse', body: `
${box('Analogy', 'Shops order from the warehouse, not the market: an area for goods the company makes, an area importing and keeping outside goods, and <b>one counter</b> in front of both.', 'lam')}
${warehouse()}
${box('One address to remember', 'npm, Maven and pip only know the URL of the counter (group); the outside world is reached through the proxy alone. (Illustration of the lesson’s five roles.)', 'xanh')}` },

  { t: 'Same three ideas, different names', to: true, body: `
${tt(['Job', 'Sonatype Nexus Repository', 'JFrog Artifactory', 'GitLab'], [
    ['Store your own', 'hosted', 'local', 'project package registry and container registry'],
    ['Keep outside things', 'proxy', 'remote (a caching proxy)', 'dependency proxy for images (group level); dependency proxy for packages and virtual registry (Premium/Ultimate, still beta)'],
    ['One combined address', 'group', 'virtual', 'group or instance endpoints, virtual registry (beta)'],
  ], { fs: 19, w: [200, 200, 220] })}
${two(box('Nexus: order matters', 'Members of a group are searched in <b>list order</b> (Nexus docs).', 'lam'),
    box('Artifactory: fixed order', 'A virtual repository searches <b>local</b> repositories first, then remote caches, then the remotes themselves.', ''))}` },

  { t: 'Which one: bigger is not automatically better', to: true, body: `
${icards([
    ['layers', 'GitLab package registry', 'Already there if you use GitLab. npm, Maven, PyPI, NuGet, Helm, generic are GA; some formats beta or experimental. Permissions follow the project.', P],
    ['box', 'Nexus Repository', 'Self-hosted, many formats, all three of hosted/proxy/group. The free Community Edition has usage limits.', G],
    ['db', 'Artifactory', 'JFrog’s product, local/remote/virtual. Formats and features depend on the edition — check before promising.', B],
  ], 3)}
${two(box('Community Edition limits (read 9 Dec 2026)', 'Up to <b>40,000 components</b> and <b>100,000 requests per day</b>; beyond that, adding new components is paused. Numbers may change — check them.', 'do2'),
    box('At an outsourcing company', 'You usually do not choose: the client already has a repository, and your job is to <b>point at it correctly</b>.', 'xanh'))}` },

  { t: 'One entrance per format', body: tw(
    ini(`# npm — the .npmrc file at the project root
registry=http://localhost:8081/repository/npm-group/
@labflow:registry=http://localhost:8081/repository/npm-hosted/
//localhost:8081/repository/npm-hosted/:_authToken=\${NPM_TOKEN}

# pip — the pip.conf file
[global]
index-url = http://localhost:8081/repository/pypi-group/simple`, { fs: 12.5, hl: [3] }) +
    box('Scope', 'The <code>@name/</code> prefix of an npm package sends one family of packages to a different repository. Addresses assume a local Nexus; names are examples.', 'lam') +
    xml(`<!-- pom.xml -->
<distributionManagement>
  <repository>
    <id>gitlab-maven</id>
    <url>\${CI_API_V4_URL}/projects/\${CI_PROJECT_ID}/packages/maven</url>
  </repository>
</distributionManagement>`, { fs: 12 }),
    xml(`<settings>
  <servers>
    <server>
      <id>gitlab-maven</id>
      <configuration>
        <httpHeaders>
          <property>
            <name>Job-Token</name>
            <value>\${CI_JOB_TOKEN}</value>
          </property>
        </httpHeaders>
      </configuration>
    </server>
  </servers>
</settings>`, { fs: 13, hl: [4] }) +
    `<p class="cap" style="margin:0">ci-settings.xml — Maven needs two files: pom.xml says where to deploy, the settings file how to authenticate; a shared <b>id</b> joins them (GitLab form, from GitLab’s Maven docs).</p>`, '1fr 1fr') },

  { t: 'Docker images on Nexus: connector ports', body: tw(
    yml(`# add to the nexus service
    ports:
      - "127.0.0.1:8081:8081"
      - "127.0.0.1:8082:8082"   # docker-group: pull
      - "127.0.0.1:8083:8083"   # docker-hosted: push`, { fs: 13 }) +
    sh(`# pull node:22 through the group (Nexus fetches it from Docker Hub)
docker login localhost:8082
docker pull localhost:8082/library/node:22
# push your team's image to hosted (the image labflow-api:1.0.0 must already exist)
docker login localhost:8083
docker tag labflow-api:1.0.0 localhost:8083/labflow/api:1.0.0
docker push localhost:8083/labflow/api:1.0.0
# another machine (not localhost) must use HTTPS`, { title: 'reference — not run (no Nexus, GitLab or Maven on the authoring machine)', fs: 12.5 }),
    box('Why separate ports', 'An image name starts with host:port only — no /repository/… path. Each Docker repository gets a <b>connector</b> port (routing options depend on edition).', 'lam') +
    box('8082 pull · 8083 push', 'Pushing to a group is Pro; never to a proxy. Enable the Docker Bearer Token Realm.', 'do2') +
    box('GitLab', 'Image dependency proxy at <b>group</b> level: a prefix on the image name.', ''), '1fr 400px') },

  { t: 'Experiment 1: what a keeping proxy buys', body: `
${js(`const dongKho = await mo(20421, async (req, res) => {
  const { name, tep } = tachDuong(req.url);
  try {
    let ban = hosted.filter((g) => g.name === name);      // 1. our own repository (hosted)
    if (!ban.length) ban = await layTuNgoai(name);        // 2. the proxy repository
    if (!ban.length) return traJson(res, 404, { error: 'not found' });
    if (!tep) return traJson(res, 200, phieu(name, ban, NHOM));
    res.end(ban.find((g) => tenTep(name, g.version) === tep).tgz);
  } catch {
    traJson(res, 502, { error: 'upstream down' });
  }
});`, { fs: 12.5, hl: [4, 5] })}
<p class="cap" style="margin:0">01-proxy-cache.mjs (excerpt): fake public repo on 20420, counter on 20421, <b>real npm client</b> (kho-mini.mjs is not Nexus); each machine has a brand-new npm cache.</p>
${tt(['node 01-proxy-cache.mjs', 'npm install @labflow/slots gio-vn', 'requests to the public repo'], [
    ['Build machine 1 (repository still empty)', '<span class="xanh">installs</span> @labflow/slots@1.0.0, gio-vn@2.1.0', '2 (sheet gio-vn; tgz gio-vn)'],
    ['Build machine 2 (repository has kept it)', '<span class="xanh">installs</span> both', '<b>0</b>'],
    ['— public repo switched off —', '', ''],
    ['Build machine 3 (package requested before)', '<span class="xanh">installs</span> both', '0'],
    ['Build machine 4 (chua-ai-xin, never asked)', '<span class="do">FAILS, npm error code E502</span>', '0'],
  ], { fs: 15.5, w: [360] })}
<p class="cap" style="margin:0">SIMULATION, not Nexus/Artifactory/GitLab. ${TR}.</p>` },

  { t: 'A proxy is not a mirror', body: `
${boxRow([
    { n: 'Pay-off 1', t: 'Less dependence', d: ['Builds no longer depend', 'entirely on the public', 'repository.'], m: G },
    { n: 'Pay-off 2', t: 'No re-downloads', d: ['The same file is not', 'downloaded again', 'and again.'], m: B },
    { n: 'Pay-off 3', t: 'One place to watch', d: ['Record, block or scan', 'what comes in', '(scanners: DevSecOps).'], m: P },
  ], { fs: 22, dfs: 18, bh: 116, gap: 50 }).replace(/<line[^>]*marker-end[^>]*\/>/g, '')}
${two(box('Machine 4 failed', 'A proxy only keeps what somebody has <b>asked for</b>. It is not a copy of the whole public repository.', 'do2'),
    box('Simpler than reality', 'The simulation fetches every version at once and keeps the description sheet forever. A real repository downloads files when needed, and the sheet <b>expires</b> so new versions become visible.', 'lam'))}` },

  { t: 'The attacker’s view: same name, bigger version', body: `
${js(`const chan = cheDo === 'chan' && (name.startsWith('labflow-') || name.startsWith('@labflow/'));`, { fs: 13.5 })}
<p class="cap" style="margin:0">02-nham-lan-phu-thuoc.mjs (excerpt): internal 1.0.0 vs harmless foreign 99.0.0; chan = block.</p>
${tw(box('Dependency confusion', 'An attacker publishes the internal package name X publicly. A tool that looks in both places and picks the “newer” one puts foreign code on the build machine — <b>where the secrets are</b>.', 'do2') + box('PyTorch, 25–30 December 2022', 'Nightly installs via pip pulled a malicious <b>torchtriton</b> from PyPI (PyPI took precedence); it sent data out via DNS. Renamed + placeholder registered. pip docs: <code>--extra-index-url</code> for private packages is unsafe.', ''),
    tt(['node 02-nham-lan-phu-thuoc.mjs', 'receives', 'asks outside'], [
      ['<b>Rule A</b> — merge hosted + proxy versions', '', ''],
      ['bare name labflow-utils', '<span class="do">labflow-utils@99.0.0</span>', 'YES'],
      ['scoped @labflow/utils', '<span class="do">@labflow/utils@99.0.0</span>', 'YES'],
      ['<b>Rule B</b> — proxy BLOCKS labflow-* and @labflow/*', '', ''],
      ['bare name labflow-utils', '<span class="xanh">labflow-utils@1.0.0</span>', 'no'],
      ['scoped @labflow/utils', '<span class="xanh">@labflow/utils@1.0.0</span>', 'no'],
    ], { fs: 15, w: [240] }) + `<p class="cap" style="margin:0">SIMULATION, real npm client. ${TR}.</p>`, '1fr 1.2fr')}` },

  { t: 'Trap: “our package has a scope, so we are safe”', body: two(
    box('Why not', 'A scope points a whole family of names at one repository. If that repository also merges the public one, rule A happens and the foreign version gets in.', 'do2') +
    box('On the real npmjs', 'Only the owner of a scope can publish under it — so the company has to <b>own its scope there</b>.', 'lam'),
    icards([
      ['key', 'Own the scope', 'and point it at the hosted repository', G],
      ['shield', 'Block internal names at the proxy', 'Nexus: a BLOCK-mode routing rule; Artifactory: exclude patterns + Priority Resolution', B],
      ['warn', 'GitLab forwards', 'an npm request for a missing package goes to npmjs.com — an admin or group Owner can turn that off', R],
    ], 1)) },

  { t: 'Experiment 2: the lockfile remembers the address', body: `
${tt(['node 04-lockfile.mjs (old repo 20425, new repo 20426)', 'result', 'old repo requests', 'new repo requests'], [
    ['npm install gio-vn (old repository)', 'ok', '2', '0'],
    ['npm ci, .npmrc now points to the new repository', 'ok', '<span class="do">1</span>', '<span class="do">0</span>'],
    ['npm ci --replace-registry-host=always', 'ok', '0', '<span class="xanh">1</span>'],
  ], { fs: 18, w: [460] })}
${sh(`lockfile records resolved = http://127.0.0.1:20425/gio-vn/-/gio-vn-2.1.0.tgz`, { title: 'the line printed after the first install', fs: 15 })}
<p class="cap" style="margin:0">SIMULATION of two repositories, real npm client. ${TR}.</p>
${two(box('Why', 'npm ci follows the lockfile’s <b>resolved</b> field. Per the npm docs, replace-registry-host defaults to <code>npmjs</code>: only the public registry’s address is swapped; with <code>always</code>, every address is.', 'lam'),
    box('Trap — lockfile made at home, build at the company', 'A lockfile generated through an internal repository carries its address: outside that network, npm ci hangs or fails. Do not delete the lockfile — agree on one address, or set replace-registry-host on purpose.', 'do2'))}` },

  { t: 'Push permission belongs to the pipeline only', body: `
${boxRow([
    { n: 'Rule 1', t: 'People read only', d: ['Developers pull', 'packages, not push.'], m: B },
    { n: 'Rule 2', t: 'Pipeline account', d: ['A service account writes', 'only to this project’s', 'hosted repository.'], m: G },
    { n: 'Rule 3', t: 'Protected sources', d: ['Release job on protected', 'tags; the repository itself', 'refuses the unauthorised.'], m: P },
    { n: 'Rule 4', t: 'No overwriting', d: ['One version = one content.', 'Not every repository', 'enforces it by default.'], m: R },
  ], { fs: 22, dfs: 18, bh: 120, id: 'p105' })}
${js(`const QUYEN = { 'token-gia-cua-dev': ['doc'], 'token-gia-cua-pipeline': ['doc', 'ghi'] };
    if (!quyen.includes('ghi')) return tra(403, 'không có quyền ghi');
    if (daCo.has(\`\${name}@\${v}\`)) return tra(409, 'phiên bản đã tồn tại, không ghi đè');`, { fs: 15.5 })}
<p class="cap" style="margin:0">03-quyen-day.mjs (excerpt): read token for people (doc = read), write token for the pipeline (ghi = write), no overwriting; made-up token strings.</p>
${box('Why', 'If anyone can push from a laptop, nobody knows which commit 1.2.0 was built from — and one leaked personal token lets an attacker write into the repository.', 'do2')}` },

  { t: 'Read the error codes like road signs', body: tw(
    tt(['node 03-quyen-day.mjs — real npm publish', 'result', 'repository saw'], [
      ['Machine with no token, v1.0.0', '<span class="do">ENEEDAUTH</span>', '(no push request)'],
      ['Dev with read-only token, v1.0.0', '<span class="do">E403</span>', 'PUT @labflow/slots@1.0.0 → 403 no write permission'],
      ['Pipeline with write token, v1.0.0', '<span class="xanh">SUCCESS</span>', 'PUT … → 201 received'],
      ['Pipeline rerun (same number)', '<span class="do">E409</span>', 'PUT … → 409 version exists, no overwrite'],
      ['Pipeline after bumping, v1.0.1', '<span class="xanh">SUCCESS</span>', 'PUT @labflow/slots@1.0.1 → 201 received'],
    ], { fs: 15, w: [230, 100] }) + `<p class="cap" style="margin:0">SIMULATION, not Nexus/Artifactory/GitLab. ${TR}.</p>` +
    box('Read them', '<b>ENEEDAUTH</b>: nothing to log in with, nothing sent. <b>E403</b>: known and refused. <b>E409</b>: the version exists. Real repositories differ — GitLab’s PyPI registry answers 400 Bad Request.', 'lam'),
    icards([
      ['lock', 'Nexus deployment policy', 'per hosted repository: “Disable redeploy” (default, no overwriting), “Allow redeploy”, “Read-only”', G],
      ['warn', 'GitLab Maven allows duplicates', 'by default: same version again adds files. Owner: group → Settings → Packages and registries → Duplicate packages → turn off Allow duplicates (Maven row). npm, PyPI refuse.', R],
      ['tag', 'Public npm registry', 'never lets a name + version be reused, even after unpublishing', B],
    ], 1), '1fr 380px') },

  { t: 'Permissions on each platform', body: `
${tt(['Platform', 'How', 'Easy to misread'], [
    ['Nexus', 'people: a role with only browse, read; the pipeline account adds add (and edit if needed), per repository: nx-repository-view-npm-npm-hosted-…', '<code>nx-repository-view-*-*</code> is everything on every repository'],
    ['GitLab', 'push with CI_JOB_TOKEN; a <b>package protection rule</b> sets the minimum role to push (GA since 17.6; Maven since 17.11); deploy tokens cannot push protected packages', '<span class="do">the job token has the access of the user who triggered the pipeline</span>'],
    ['Jenkins', 'repository token in the credentials of the project’s folder (4.2)', 'whoever can edit a Jenkinsfile in that folder can use the token'],
  ], { fs: 18, w: [100, 0, 330] })}
${boxRow([
    { n: 'Step 1', t: 'A Developer branches', d: ['No tag, nobody’s', 'approval needed.'], m: B },
    { n: 'Step 2', t: 'Adds a job', d: ['npm publish with', 'CI_JOB_TOKEN.'], m: O },
    { n: 'No protection rule', t: 'Registry accepts', d: ['Developer access may', 'push packages.'], m: R },
    { n: 'Rule = Maintainer', t: 'Registry refuses', d: ['A Developer-triggered', 'job lacks the role.'], m: G },
  ], { fs: 19, dfs: 16, bh: 90, id: 'j105' })}` },

  { t: 'Two locks, and their limit', body: two(
    icards([
      ['shield', 'Lock 1 · package protection rule (the real barrier)', 'project → Settings → Packages and registries → Package registry → Protected packages → Add protection rule: name pattern + type, <b>Minimum access level for push = Maintainer</b>. One rule per type; non-matching packages are unprotected.', G],
      ['tag', 'Lock 2 · protected release tags', 'Settings → Repository → Protected tags, only Maintainers “Allowed to create” — the legitimate release pipeline is triggered by a Maintainer and passes lock 1.', B],
    ], 1),
    box('Why tags alone are not enough', 'Tag rules and protected tags do not stop a push made with <b>CI_JOB_TOKEN</b>: every job gets it — it is not a secret exposed only to protected refs.', 'do2') +
    box('The rule checks a role, not “pipeline or person”', 'A Maintainer can still push from a laptop, and a pipeline a Maintainer starts on an unreviewed branch also carries Maintainer access. Keep Maintainers few, read the CI file before running someone else’s branch, no broad personal tokens.', 'lam')) },

  { t: 'The lesson’s .gitlab-ci.yml (1/2)', body: tw(
    yml(`stages: [test, publish]
variables:
  NPM_PATH: \${CI_SERVER_HOST}/api/v4/projects/\${CI_PROJECT_ID}/packages/npm/
test:
  stage: test
  image: \${CI_DEPENDENCY_PROXY_GROUP_IMAGE_PREFIX}/node:22
  script:
    - npm ci
    - npm test`, { fs: 12.5, hl: [6] }) +
    yml(`.chi-tag:
  stage: publish
  rules:
    - if: $CI_COMMIT_TAG && $CI_COMMIT_REF_PROTECTED == "true"
publish-npm:
  extends: .chi-tag
  image: node:22
  script:
    - echo "@labflow:registry=https://\${NPM_PATH}" > .npmrc
    - echo "//\${NPM_PATH}:_authToken=\${CI_JOB_TOKEN}" >> .npmrc
    - npm publish`, { fs: 12.5, hl: [4] }),
    box('CI_COMMIT_REF_PROTECTED', 'tells whether the ref (branch or tag) is protected; .chi-tag = “tags only”.', 'lam') +
    box('Dependency proxy prefix', 'the test job pulls node:22 through the group’s dependency proxy — the project must belong to a group.', '') +
    tt(['node 06-soat-cau-hinh.mjs', 'shellcheck', 'runs when'], [
      ['test', 'ok', 'every pipeline'],
      ['publish-npm', 'ok', 'protected tag'],
      ['publish-maven', 'ok', 'protected tag'],
      ['publish-pypi', 'ok', 'protected tag'],
    ], { fs: 14.5 }) +
    `<p class="cap" style="margin:0">js-yaml + shellcheck per script block (SC2154 ignored: GitLab provides the variables). ${TR}. YAML parses ≠ GitLab accepts: use CI Lint.</p>`, '650px 1fr') },

  { t: 'The lesson’s .gitlab-ci.yml (2/2)', body: `
${yml(`publish-maven:
  extends: .chi-tag
  image: maven:3.9-eclipse-temurin-21
  script:
    - mvn -s ci-settings.xml -B deploy

publish-pypi:
  extends: .chi-tag
  image: python:3.13
  variables:
    TWINE_USERNAME: gitlab-ci-token
    TWINE_PASSWORD: \${CI_JOB_TOKEN}
  script:
    - python3 -m pip install build twine
    - python3 -m build
    - python3 -m twine upload --repository-url "\${CI_API_V4_URL}/projects/\${CI_PROJECT_ID}/packages/pypi" dist/*`, { fs: 12.5 })}
${three(box('Three templates', 'Keep only the publish-* job that fits the project (needs package.json, pom.xml or pyproject.toml). Pin build and twine in a real project.', 'lam'),
    box('Expected (not run)', 'An ordinary commit creates no publish job; a protected tag runs it and the package appears; the log never prints the token.', ''),
    box('Done when', 'Rerunning the same tag is refused (npm, PyPI; Maven only after “Allow duplicates” is off), and a Developer-triggered publish is refused.', 'xanh'))}` },

  { t: 'The same job in Jenkins', body: tw(
    jf(`pipeline {
  agent { docker { image 'node:22' } }
  stages {
    stage('Publish') {
      when { buildingTag() }
      environment {
        NPM_TOKEN = credentials('labflow-npm-publish')
        npm_config_cache = "\${WORKSPACE}/.npm-cache"
      }`, { fs: 12.5, hl: [8] }) +
    jf(`      steps {
        sh '''
          echo 'registry=http://nexus:8081/repository/npm-group/' > .npmrc
          echo '@labflow:registry=http://nexus:8081/repository/npm-hosted/' >> .npmrc
          echo '//nexus:8081/repository/npm-hosted/:_authToken=\${NPM_TOKEN}' >> .npmrc
          npm ci
          rm -rf .npm-cache   # keep the cache out of the package
          npm_config_cache=/tmp/npm-cache npm publish
        '''
      }
    }
  }
}`, { fs: 12.5, hl: [7, 8] }),
    box('Single quotes', 'Groovy does not interpolate the secret (4.3).', 'lam') +
    box('Why npm_config_cache?', 'The Jenkins UID has no home in node:22 ⇒ <code>EACCES … /.npm</code>. A workspace cache would be packed by npm publish (npm pack --dry-run, npm 11.19.0) — remove it, publish with /tmp.', 'do2') +
    box('Network (not run)', 'Join Nexus’s network: <code>docker network ls</code>, then <code>args \'--network b105_default\'</code>; same Docker daemon only.', ''), '1fr 420px') },

  { t: 'Retention: a repository that only grows', body: tw(
    yml(`{
  "tuoiToiThieuNgay": 30,
  "khongAiTaiNgay": 60,
  "chiBanThuNghiem": true,
  "giuMoiNhat": 2
}`, { fs: 14 }) +
    `<p class="cap" style="margin:0">chinh-sach.json (“policy”): minimum age 30 days · nobody downloaded for 60 days · pre-releases only · keep the 2 newest.</p>` +
    box('Estimate first', 'Assumptions: 200 MB of non-duplicated data per build, 20 builds a day ⇒ <b>4 GB a day</b>, about <b>120 GB</b> for 30 days.', 'lam') +
    box('Tools', 'Nexus cleanup policies: age, days since last use, release type, versions kept, file pattern — with a <b>preview</b>. GitLab: “Number of duplicate assets to keep”; whole versions via UI or the delete API.', ''),
    tt(['kho-goi.json — version', 'age (days)', 'last download (days)', 'MB'], [
      ['1.0.0', '210', '120', '40'],
      ['1.1.0 <span class="do">(dangChay: running)</span>', '150', '95', '40'],
      ['1.2.0-rc.1', '100', '99', '40'],
      ['1.2.0-rc.2', '90', '4', '40'],
      ['1.2.0', '80', '2', '40'],
      ['1.3.0-snap.7', '45', 'null', '40'],
      ['1.3.0-snap.8', '12', '1', '40'],
      ['1.3.0-snap.9', '3', '1', '40'],
    ], { fs: 15.5, w: [230] }) +
    `<p class="cap" style="margin:0">A fake repository drawn as a table. dangChay is our own note: a repository does not know what production runs.</p>`, '1fr 1fr') },

  { t: '05-don-ban-cu.mjs: which rule deletes production?', body: `
${tt(['Simulated cleanup rule', 'marked for deletion', 'running production version'], [
    ['A. age &gt; 30 days only', '1.0.0, 1.1.0, 1.2.0-rc.1, 1.2.0-rc.2, 1.2.0, 1.3.0-snap.7', '<span class="do">DELETED (1.1.0)</span>'],
    ['B. plus “nobody downloaded for 60 days”', '1.0.0, 1.1.0, 1.2.0-rc.1', '<span class="do">DELETED (1.1.0)</span>'],
    ['C. the policy in chinh-sach.json', '1.2.0-rc.1', '<span class="xanh">kept</span>'],
  ], { fs: 17, w: [330, 0, 230] })}
${tw(tt(['Disk under policy C (“soft delete, then compact”)', 'MB'], [
      ['before cleanup', '320'],
      ['after the cleanup policy, NOT compacted', '320 (only marked)'],
      ['after the compact task', '<b>280</b>'],
    ], { fs: 15.5 }) + `<p class="cap" style="margin:0">SIMULATION, not Nexus — a version is marked only when it meets EVERY enabled criterion. ${TR}.</p>`,
    box('Trap — “nobody downloaded it for a long time, so nobody uses it”', 'Production pulls once at deploy time, then runs for months. The day you rebuild or roll back, the file is gone. Mark the running and rollback versions so cleanup skips them; always preview. Nexus: run “Admin - Compact blob store” to get disk back; back up before the first cleanup.', 'do2'), '1fr 1fr')}` },

  { t: 'Try a Nexus on your own machine (optional)', body: tw(
    yml(`services:
  nexus:
    image: sonatype/nexus3:3.98.4
    ports:
      - "127.0.0.1:8081:8081"
    volumes:
      - nexus-data:/nexus-data
volumes:
  nexus-data:`, { fs: 14 }) +
    `<p class="cap" style="margin:0">compose.nexus.yml — port for your machine only; tag 3.98.4 existed when written, look for the newest. Nexus runs on Java and needs much more memory than the demos.</p>`,
    sh(`docker compose -f compose.nexus.yml up -d
docker compose -f compose.nexus.yml logs -f nexus
docker compose -f compose.nexus.yml exec nexus cat /nexus-data/admin.password
# open http://localhost:8081, log in as admin, change the password
# create: npm (proxy) to https://registry.npmjs.org, npm (hosted), npm (group) containing both
# enable "npm Bearer Token Realm" under Realms, then get a token:
npm login --auth-type=legacy --registry=http://localhost:8081/repository/npm-hosted/
docker compose -f compose.nexus.yml down`, { title: 'reference — not run (excerpt: trailing comments dropped; down -v also deletes data)', fs: 13 }) +
    box('You should see', 'A login page on port 8081; after creating the three repositories, a public package installed through npm-group appears when you browse the proxy repository; installing again with a fresh npm cache still works.', 'lam') +
    box('Done when', 'You can point at the repository holding the package you just installed.', 'xanh'), '320px 1fr') },

  { t: 'What if…? And cuongthai.com', body: two(
    tt(['What if…', 'Then'], [
      ['The repository dies in work hours', 'Every build pointing at it stops: a new single point of failure — monitor its disk, back up config and files, write a runbook card (10.4).'],
      ['A 401 although it worked yesterday', 'Suspect an expired token before the code.'],
      ['You released a broken version', 'Release a new number. Machines that downloaded the old one keep the old content under the same name.'],
      ['You pushed a package with a secret', 'Deleting it is not enough: revoke and replace the secret, treat it as leaked.'],
    ], { fs: 16, w: [180] }),
    box('cuongthai.com', 'Images built at home, pushed to <b>GHCR</b>, the VPS pulls and swaps — that registry already is its artifact repository. Its own Nexus = one more Java server to back up and patch on a 6 GB VPS running the site and the database.', 'lam') +
    box('Worth doing there', 'Tag images by commit SHA, keep the previous version for rollback, a cleanup rule that never touches it.', 'xanh') +
    box('Worth a repository when', 'several teams share internal libraries, or build machines may not reach the internet.', '')) },

  { t: 'How it is done at a company', giua: true, body: `
${icards([
    ['net', 'One combined address', 'Build machines and laptops point at it; a sample config in the repo — the tokens are not.', B],
    ['layers', 'Releases apart from snapshots', 'Separate repositories, because their retention differs.', O],
    ['user', 'One pipeline account per project', 'Narrow permissions, an expiry date, a named owner.', P],
    ['rocket', 'Publish once', 'Every environment reuses that exact version; no rebuild for production.', G],
  ], 2)}
${box('Typical intern tasks', 'Fix a job failing with 401/404 while downloading packages, add a publish-on-tag job, find which repository eats the disk and propose a cleanup rule — run the preview, do not press delete yourself.', 'lam')}` },

  { t: 'What an interviewer may ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'hosted, proxy, group?', 'hosted stores ours; proxy fetches and keeps; group = one address.', 'Proxy when the internet is down? → only what was requested', 'A proxy = full npm copy'],
    ['Intern / Fresher', 'CI artifacts vs repository?', 'One passes files between jobs and expires; the other stores named, versioned releases.', 'Release jar in artifacts? → expires, tools cannot resolve from it', 'The same thing'],
    ['1–2 yrs', 'Only the pipeline pushes?', 'Read for people, pipeline account writes, no overwrite; GitLab: protection rule = Maintainer + Maintainer-only tags.', 'Tags enough? → no: CI_JOB_TOKEN is in every job', 'Job token only on protected refs'],
    ['3+ yrs', 'Stop dependency confusion?', 'One entry address, own the scope, block internal names at the proxy, no forwarding, lockfiles, monitor.', 'Lockfile alone? → adding or upgrading resolves again', '“Use a private repository”'],
  ], { fs: 17.5, kw: 100, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Three roles: <b>store your own</b>, <b>keep outside things</b>, <b>one address</b> in front</li>
<li>A proxy only saves you for what was <b>requested before</b></li>
<li>Block internal names on the road to public repos — a <b>scope alone</b> is not enough</li>
<li>Lockfiles record download addresses: mind <b>resolved</b> when moving</li>
<li>People read, the <b>pipeline writes</b>, versions never overwritten; cleanup spares what runs</li>
</ul>
${box('Next', '<b>10.6 — Lab 10: five operations scripts that look fine</b>.', 'lam')}` },
]);
