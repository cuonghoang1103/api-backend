/**
 * jenkins-gitlab-ci — Chapter 11 — Interviews / Chương 11 — Phỏng vấn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T03:21. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 11 — Interviews|||Chương 11 — Phỏng vấn",
  description: "Chuẩn bị cho vị trí Intern/Junior DevOps.",
  lessons: [
    {
      title: "11.1 — Jenkins interview questions|||11.1 — Câu hỏi phỏng vấn Jenkins",
      slug: "jgc-11-1-cau-hoi-jenkins",
      type: "LESSON",
      isFreePreview: true,
      description: "Trả lời câu hỏi Jenkins kèm câu đào sâu: declarative/scripted, controller/agent, credential và shared library, và kể một lần pipeline đỏ bằng một ca tự tái hiện.",
      content: `${SL('jgc-11-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Jenkins interviews</span>
<h2>A good Jenkins answer has four parts: say it right, say why, show evidence and state the limit</h2>
<p class="lead">This lesson collects four common question groups: declarative and scripted, controller and agent, credentials and shared libraries, and "tell me about a red pipeline". You will be able to handle the follow-ups, and you will have a red pipeline that you reproduced yourself to talk about.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">github-actions 15.4</a>: reading a red CI run from the outside in. In <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">interview-prep 2.3</a>: telling an incident without blaming. In <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">interview-prep 5.3</a>: general CI/CD questions. This lesson does not repeat them; it covers the Jenkins-specific part.</p></div>

<h3>What the interviewer is measuring</h3>
<p>Think of a driving test. Knowing the road signs is necessary, but the examiner also watches what you do when someone steps onto the road. Interviews work the same way: the definition only opens the door, while "why" and "what if it breaks" separate candidates.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Say it right</span><span class="lz-v">One or two sentences of definition, no detours.</span></div>
<div class="lz-layer"><span class="lz-k">2. Say why</span><span class="lz-v">What the difference means for a team: safety, speed, reviewability.</span></div>
<div class="lz-layer"><span class="lz-k">3. Show evidence</span><span class="lz-v">Something you did yourself: a lab, a school project, a personal project.</span></div>
<div class="lz-layer"><span class="lz-k">4. State the limit</span><span class="lz-v">What this approach does not solve, and how far you have actually gone.</span></div>
</div>
<p>A DevOps intern in the first week usually meets exactly these four groups: an existing Jenkinsfile to read, a red job to look at, a shared library they may not change on their own. That is why interviewers ask about them.</p>

<h3>Group 1: declarative and scripted</h3>
<p><strong>Declarative</strong> is like a form with fixed boxes. <strong>Scripted</strong> (Groovy code) is like a blank sheet. The definitions and skeleton are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>. In an interview you must compare the same job written both ways. The job here: run the tests, and clean up even when they fail.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    always {
      sh './ci/don-dep.sh'
    }
  }
}</code></pre>
<pre><code class="language-text">node('linux') {
  checkout scm
  try {
    stage('Test') {
      sh './ci/test.sh'
    }
  } finally {
    sh './ci/don-dep.sh'
  }
}</code></pre>
<p>(These two files are not run in the lesson because the authoring machine has no Jenkins. <code>ci/don-dep.sh</code> is an assumed cleanup script name.)</p>
<table>
<thead><tr><th>Follow-up</th><th>Declarative</th><th>Scripted</th></tr></thead>
<tbody>
<tr><td>How does it start?</td><td><code>pipeline { }</code> with <code>agent</code>, <code>stages</code></td><td>Usually <code>node { }</code></td></tr>
<tr><td>Cleanup on failure</td><td>The <code>post</code> block</td><td>Groovy <code>try / finally</code></td></tr>
<tr><td>Free loops and branches</td><td>Needs <code>script { }</code>, or use <code>when</code>, <code>matrix</code></td><td>Written directly</td></tr>
<tr><td>Restart from a stage (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a>)</td><td>Restart from Stage is available</td><td>This feature is not available</td></tr>
</tbody>
</table>
<p>A common follow-up: "In scripted, you <code>catch</code> the error. What colour is the build?" Many people answer "red" and are wrong. If you catch an error and do not rethrow it, Jenkins treats it as handled. The simulation below shows that rule in JavaScript, because <code>try/catch/finally</code> behaves the same way on both sides in this respect.</p>
<pre><code class="language-javascript">// SIMULATES a scripted pipeline's try/catch/finally with JavaScript's try/catch/finally.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/ (Flow control)');

const sh = (cmd, log) =&gt; {
  log.push(cmd);
  if (cmd === './ci/test.sh') throw new Error('script returned exit code 1'); // the test fails
};

const cach = {
  'catch, khong nem lai': (log) =&gt; {
    try { sh('./ci/test.sh', log); } catch (e) { log.push('echo loi'); }
  },
  'catch roi throw lai': (log) =&gt; {
    try { sh('./ci/test.sh', log); } catch (e) { log.push('echo loi'); throw e; }
  },
  'try/finally': (log) =&gt; {
    try { sh('./ci/test.sh', log); } finally { sh('./ci/don-dep.sh', log); }
  },
};

for (const [ten, chay] of Object.entries(cach)) {
  const log = [];
  let ketQua = 'SUCCESS';
  try { chay(log); } catch { ketQua = 'FAILURE'; }
  console.log(&#96;&#36;{ten.padEnd(22)} -&gt; &#36;{ketQua.padEnd(7)} | &#36;{log.join(' ; ')}&#96;);
}</code></pre>
<p>Run <code>node 01-nuot-loi.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/ (Flow control)
catch, khong nem lai   -&gt; SUCCESS | ./ci/test.sh ; echo loi
catch roi throw lai    -&gt; FAILURE | ./ci/test.sh ; echo loi
try/finally            -&gt; FAILURE | ./ci/test.sh ; ./ci/don-dep.sh</div>
<p>The simulation keeps only one rule: does the exception escape or not. It ignores agents, plugins, <code>catchError</code> and setting <code>currentBuild.result</code> by hand. The first result line is the trap: the test failed and the result is still SUCCESS.</p>
<p><strong>90-second sample answer:</strong> "Both run on the same Pipeline system. Declarative has a fixed structure, is easy to review and has its structure validated before running. Scripted is more flexible because it is Groovy. I default to declarative, and move complex work into scripts in the repo or into a shared library instead of stuffing Groovy into the Jenkinsfile. In an old project that uses scripted, I keep it and do not rewrite it on my own."</p>
<p>The next question might be: "Does declarative protect you from <code>NotSerializableException</code> (Jenkins cannot save an object you are holding)?" Not really: inside <code>script { }</code> you still write Groovy, so you can still hit it. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>.</p>

<h3>Group 2: controller and agent</h3>
<p>The controller is like a taxi dispatch office. Agents are the drivers, and executors are how many jobs each can take at once. The basics are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>. Practise telling the path of one build, because if you can tell the path you can answer every "where is it stuck" question.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A signal arrives</span><span class="lz-d">Webhook, schedule or a click. Stuck here: no build appears at all.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The controller schedules</span><span class="lz-d">Reads the pipeline, finds a machine matching the label. Stuck here: the build sits in the queue.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">An agent takes it</span><span class="lz-d">An executor checks the code out into a workspace. Stuck here: agent offline, checkout error.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Steps run</span><span class="lz-d"><code>sh</code> commands run on the agent and logs go back to the controller. Stuck here: a red stage.</span></div>
</div>
<p>Three new follow-ups, beyond "why not build on the controller":</p>
<ul>
<li><strong>"On a fresh Jenkins, where do builds run?"</strong> The Controller Isolation page says that out of the box Jenkins runs builds on the built-in node (which is the controller itself). The advice is not to run builds there, and to set its executors to 0.</li>
<li><strong>"Is <code>agent any</code> safe?"</strong> It means any free machine will do. If the built-in node still has executors, it is one of them. Name a label explicitly.</li>
<li><strong>"What if the controller restarts during a build?"</strong> The documentation says Pipelines are designed to survive restarts, including unplanned ones. Do not over-promise: whether a particular step resumes depends on the step and its plugin, and meanwhile nobody can click or schedule new work.</li>
</ul>
<p><strong>Sample answer to the last one:</strong> "Pipeline saves its state to disk so it can resume, unlike freestyle. I still would not restart casually: I announce it, wait for important builds to finish, and check unfinished jobs afterwards."</p>

<h3>Group 3: credentials and shared libraries</h3>
<p>These two are often merged into one question: "Ten repositories deploy with one token. How would you design it?" The basics are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>. The key idea when combining them: the library receives the credential <em>ID</em> (its name), not the value. It is like saying "take the key from drawer 3" instead of sending a copy of the key in a chat message.</p>
<pre><code class="language-text">// vars/labflowDeploy.groovy: takes the credential ID, not the value
def call(Map config) {
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh './ci/deploy.sh'
  }
}</code></pre>
<p>(Not run in the lesson: the authoring machine has no Jenkins or Groovy. A Jenkinsfile calls this step as <code>labflowDeploy credentialsId: 'deploy-token'</code>.)</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The folder credential store</div><div class="lz-nsub">Follow-up: who administers it, can other teams see it?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The library asks by ID</div><div class="lz-nsub">Follow-up: which library version is pinned, who can push to it?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">withCredentials opens a block</div><div class="lz-nsub">Follow-up: which other commands in the block can read the variable?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The script reads the environment variable</div><div class="lz-nsub">Follow-up: does it print it, write it to a file, or put it on a command line?</div></div></div>
</div>
<p>Two documentation sentences worth remembering. On interpolation (pasting a value into a string), the "Using a Jenkinsfile" page says <em>"Groovy string interpolation should never be used with credentials"</em>. On trusted libraries (which run outside the sandbox), the Shared Libraries page warns that anyone able to push commits to that repository could obtain unlimited access to Jenkins. Folder-level libraries are always untrusted.</p>
<p><strong>The attacker's view:</strong> someone after the token does not need to break any encryption. They only need to change a Jenkinsfile, the library, <em>or a script that these call</em>, and make it send the variable away. The defences are mandatory review, protected branches and tags, credentials split by folder, and a token with just enough rights for one job. If asked "which Jenkins security incident do you know?", a checkable answer is CVE-2024-23897 (advisory of 24/01/2024): the built-in CLI (command-line interface) allowed reading arbitrary files on the controller. The lesson is to update according to advisories, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>.</p>

<h4>An easy gap to miss: the deploy script lives in the calling repository</h4>
<p>The library above runs <code>./ci/deploy.sh</code> from the workspace, which is a file of <em>the repository calling it</em>, with <code>TOKEN</code> in the environment. However tightly the library is locked down, whoever can change that script in <em>any one of the ten repositories</em> can still take the shared token. It is like a safe with a good lock, opened by someone following an instruction sheet that any of ten offices can rewrite.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Change one repo</span><span class="lz-d">Add a line to <code>ci/deploy.sh</code> in repo number 7 that sends <code>TOKEN</code> away.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The library runs it</span><span class="lz-d">The library is unchanged; it opens <code>withCredentials</code> and calls the script.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">All ten are exposed</span><span class="lz-d">There is only one token, so the thief reaches the deploy target of every repo.</span></div>
</div>
<p>One mitigation is to move the script into the library itself, under <code>resources/</code>, and load it with <code>libraryResource</code> (not run in the lesson):</p>
<pre><code class="language-text">// vars/labflowDeploy.groovy: the deploy script lives in the library (resources/labflow/deploy.sh)
def call(Map config) {
  writeFile file: '.labflow-deploy.sh', text: libraryResource('labflow/deploy.sh')
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh 'bash .labflow-deploy.sh'
  }
}</code></pre>
<ul>
<li><strong>Script in the library:</strong> the calling repo no longer decides which commands hold the token. That script must also not call the repo's files, <code>source</code> its configuration or run its <code>npm run</code> targets.</li>
<li><strong>A separate token per repository or folder:</strong> one leak only loses that part.</li>
<li><strong>Deploy only from a protected branch:</strong> keep the deploy credential where only that branch's job can use it. A <code>when { branch 'main' }</code> line alone is not enough, because someone editing the Jenkinsfile on another branch can delete it.</li>
<li><strong>Mandatory review of the <code>ci/</code> folder</strong> and the Jenkinsfile, for example with CODEOWNERS (a file naming the reviewers) plus branch protection.</li>
</ul>
<p>The limit: <code>libraryResource</code> does not stop a Jenkinsfile from writing its own <code>withCredentials</code> with the same ID. The file copied into the workspace can also be altered by another process in that workspace before it runs, so deploy on a clean agent and workspace.</p>
<h4>A sample answer of about 90 seconds to "ten repos, one token"</h4>
<blockquote><p>"First I would ask whether one shared token is really required. If not, I split tokens per repository or per group, because one leaked token affects all ten.</p>
<p>If it must be shared, I store it as a credential of the folder that holds exactly those deploy jobs, not system-wide. The deploy logic sits in a shared library pinned to a tag; the Jenkinsfile only passes the credential ID, and the library opens <code>withCredentials</code> around the one command that needs it. The deploy script lives in the library, not in the calling repo.</p>
<p>The token can deploy and nothing else. As for who can change what: few people administer the folder; few can push to the library, and its tags are protected; the Jenkinsfile and the <code>ci/</code> folder need review; only a protected branch deploys.</p>
<p>The remaining limit: anyone who can run an arbitrary pipeline in that folder can still use the token, and log masking does not stop a deliberate person. So I need a way to revoke and rotate the token and to check who deployed."</p></blockquote>
<p>This is a proposed design. If you have not built it, add: "I have not operated this for ten real repositories".</p>
<p><strong>A common follow-up: "Jenkins masks it as <code>****</code> in the log, so is the token safe?"</strong> No. The masker only matches strings on their way into the log: it looks for the secret value, plus some transformed forms the plugin knows in advance, and replaces them with <code>****</code>. The current Credentials Binding plugin source also handles some base64 forms, but do not rely on that. A value encoded in a way it does not know, cut into pieces or reversed gets through. A value written to a file (then archived as an artifact) or sent over the network does not pass through the log, so the masker never sees it. In short: "Masking protects against accidental exposure, not against someone who can change pipeline code." Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p>

<h3>An on-the-spot task: "review this Jenkinsfile"</h3>
<p>One practical format: you get a file and the question "what is wrong with it?" Save the file below as <code>Jenkinsfile.de-review</code>, cover what follows it and look for five minutes on your own.</p>
<pre><code class="language-text">@Library('labflow-lib@main') _

pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test || true'
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh "./ci/deploy.sh &#36;{TOKEN}"
        }
      }
    }
  }
}</code></pre>
<p>After your own attempt, compare with a fixed version (save it as <code>Jenkinsfile.da-sua</code>):</p>
<pre><code class="language-text">@Library('labflow-lib@v1.2.0') _

pipeline {
  agent none
  options {
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }
    stage('Deploy') {
      when {
        beforeInput true
        branch 'main'
      }
      input {
        message 'Deploy production?'
      }
      agent { label 'deploy' }
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(These Jenkinsfiles are not run in the lesson. <code>branch 'main'</code> needs a multibranch pipeline, a job type created per branch. <code>ci/deploy.sh</code> is an assumed script that reads the <code>TOKEN</code> variable itself and must not put it on another program's command line.)</p>
<p>The small program <code>03-soi-de.mjs</code> below matches text in the file so you can check your answers. It does not understand Groovy, so "0 points" (<code>0 diem can sua</code>) only means no pattern matched, not that the file is safe. Its messages are in unaccented Vietnamese, in order: library pinned to a branch; <code>agent any</code> names no machine; <code>|| true</code> keeps a failed command green; double quotes paste the secret into the command; the secret is an argument visible in the process list; no timeout; two builds may deploy over each other; deploy is not limited to main.</p>
<pre><code class="language-javascript">// Matches TEXT for common "review this Jenkinsfile" faults. Does not understand Groovy. Run: node 03-soi-de.mjs &lt;file&gt;
import fs from 'node:fs';

const tep = process.argv[2];
const dong = fs.readFileSync(tep, 'utf8').split('&#92;n');
const luat = [
  [/@Library&#92;('[^']+@(main|master)'&#92;)/, 'thu vien ghim vao nhanh: noi dung tu doi'],
  [/^&#92;s*agent any&#92;b/, 'agent any: khong noi may nao duoc chay'],
  [/&#92;|&#92;|&#92;s*true/, '|| true: lenh hong ma build van xanh'],
  [/sh&#92;s+".*&#92;$&#92;{?TOKEN/, 'nhay kep + bi mat: Groovy dan gia tri vao lenh'],
  [/sh&#92;s.*&#92;.sh&#92;s+["']?&#92;$&#92;{?TOKEN/, 'bi mat lam doi so: lo ra danh sach tien trinh'],
];
let so = 0;
dong.forEach((d, i) =&gt; {
  for (const [re, loi] of luat) if (re.test(d)) { so++; console.log(&#96;dong &#36;{i + 1}: &#36;{loi}&#96;); }
});
const ca = dong.join('&#92;n');
for (const [re, loi] of [
  [/timeout&#92;(/, 'khong co timeout: build treo giu executor'],
  [/disableConcurrentBuilds/, 'hai build co the deploy chong nhau'],
  [/&#92;bbranch&#92;s+'main'/, 'deploy khong gioi han nhanh main'],
]) if (!re.test(ca)) { so++; console.log(&#96;ca tep : &#36;{loi}&#96;); }
console.log(&#96;&#36;{tep}: &#36;{so} diem can sua&#96;);</code></pre>
<div class="out">$ node 03-soi-de.mjs Jenkinsfile.de-review
dong 1: thu vien ghim vao nhanh: noi dung tu doi
dong 4: agent any: khong noi may nao duoc chay
dong 9: || true: lenh hong ma build van xanh
dong 15: nhay kep + bi mat: Groovy dan gia tri vao lenh
dong 15: bi mat lam doi so: lo ra danh sach tien trinh
ca tep : khong co timeout: build treo giu executor
ca tep : hai build co the deploy chong nhau
ca tep : deploy khong gioi han nhanh main
Jenkinsfile.de-review: 8 diem can sua
$ node 03-soi-de.mjs Jenkinsfile.da-sua
Jenkinsfile.da-sua: 0 diem can sua</div>
<p>Present findings by danger, not from line 1: secrets first, then swallowed errors (<code>|| true</code>), then a deploy with no gate, and tidiness last. A common follow-up: "what still worries you about the fix?" There is something: a pipeline-wide <code>timeout</code> also counts the time spent waiting for approval; and with <code>disableConcurrentBuilds</code>, a run waiting for approval keeps later runs waiting. Knowing the weak point of your own solution earns credit.</p>

<h3>Group 4: tell me about a red pipeline</h3>
<p>This question is like a doctor taking a history: order matters more than jargon. Tell it in six stages.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Symptom</span><span class="lz-d">Which stage is red, the first error line, since which commit.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Narrow down</span><span class="lz-d">Code, pipeline or machine? Compare with the last green run.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Hypothesis</span><span class="lz-d">One sentence: "I think it is X, because I saw Y".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Evidence</span><span class="lz-d">The command that confirms or rejects the hypothesis.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Fix</span><span class="lz-d">The smallest change, then a rerun that turns green.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Prevent</span><span class="lz-d">A guard so this kind of fault does not come back.</span></div>
</div>
<p>If you have no case worth telling yet, create one in a lab and say honestly that it is a lab. The case below: a teammate writes a script on Windows, the file is saved with CRLF line endings (two characters, <code>CR</code> + <code>LF</code>) and committed like that, while a Linux agent expects only <code>LF</code>. CRLF only gets into the repository when Git does <em>not</em> convert it: <code>core.autocrlf</code> is <code>false</code> and no <code>.gitattributes</code> rule covers the file. With <code>core.autocrlf=true</code> (usually the Git for Windows default) or <code>input</code>, Git turns CRLF into LF when the file enters the index, so this case does not happen.</p>
<h4>Try it step by step</h4>
<p>Save the following as <code>02-pipeline-do.sh</code> in an empty folder, then run <code>bash 02-pipeline-do.sh</code>. You need Git, Node and ShellCheck (a shell script checker, installed as described on shellcheck.net). Run it on macOS or Linux; on Windows use WSL. The script only creates and deletes a temporary folder that it generated itself, and it ignores your machine's Git configuration so that it behaves the same everywhere.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Reproduce a red pipeline: a script with Windows (CRLF) line endings. Works in a temp folder.
set -euo pipefail
D="$(mktemp -d "$PWD/pv-lab.XXXXXX")"
trap 'rm -rf "$D"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
git init -q -b main "$D/repo"
cd "$D/repo"
git config user.name lab
git config user.email lab@example.invalid
mkdir ci src
echo 'export const ok = true;' &gt; src/dat-phong.mjs
printf '%s&#92;r&#92;n' '#!/usr/bin/env bash' 'set -euo pipefail' &#92;
  'node --check src/dat-phong.mjs' 'echo "lint OK"' &gt; ci/lint.sh
chmod +x ci/lint.sh
git add .
git commit -qm 'them ci/lint.sh'

chay_nhu_agent() {   # clean clone, then the same command as in the Jenkinsfile
  git clone -q "$D/repo" "$D/$1"
  local ma=0
  (cd "$D/$1" &amp;&amp; ./ci/lint.sh) &gt; "$D/log" 2&gt;&amp;1 || ma=$?
  cat -v "$D/log"
  echo "exit=$ma"
}

echo '--- 1. build do'
chay_nhu_agent ws1
echo '--- 2. bang chung'
git ls-files --eol ci/lint.sh
shellcheck -f gcc ci/lint.sh | head -n 2 || true
echo '--- 3. sua'
echo '*.sh text eol=lf' &gt; .gitattributes
git add .gitattributes
git add --renormalize .
git commit -qm 'ep *.sh dung LF'
git ls-files --eol ci/lint.sh
echo '--- 4. build lai tren clone moi'
chay_nhu_agent ws2
echo '--- 5. rao chan: them ci/kiem-crlf.sh vao repo'
cat &gt; ci/kiem-crlf.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
ds="$(git ls-files --eol -- '*.sh')"
if grep -E '^i/(crlf|mixed)' &lt;&lt;&lt;"$ds"; then
  echo 'CHAN: con tep .sh CRLF trong Git'
  exit 1
fi
echo 'OK: khong co tep .sh CRLF trong Git'
HET
git add ci/kiem-crlf.sh
git commit -qm 'them rao chan CRLF'
git clone -q "$D/repo" "$D/ws3"
for ws in ws1 ws3; do   # ws1: old copy, still CRLF; ws3: fixed copy
  ma=0
  (cd "$D/$ws" &amp;&amp; bash "$D/repo/ci/kiem-crlf.sh") || ma=$?
  echo "$ws: exit=$ma"
done</code></pre>
<p>Real output from the authoring machine (macOS arm64). The <code>chay_nhu_agent</code> function is only a clean clone on the same machine, not a real Jenkins agent:</p>
<div class="out">--- 1. build do
env: bash&#92;r: No such file or directory
exit=127
--- 2. bang chung
i/crlf  w/crlf  attr/                 	ci/lint.sh
ci/lint.sh:1:20: error: Literal carriage return. Run script through tr -d '&#92;r' . [SC1017]
ci/lint.sh:2:18: error: Literal carriage return. Run script through tr -d '&#92;r' . [SC1017]
--- 3. sua
i/lf    w/crlf  attr/text eol=lf      	ci/lint.sh
--- 4. build lai tren clone moi
lint OK
exit=0
--- 5. rao chan: them ci/kiem-crlf.sh vao repo
i/crlf  w/crlf  attr/                 	ci/lint.sh
CHAN: con tep .sh CRLF trong Git
ws1: exit=1
OK: khong co tep .sh CRLF trong Git
ws3: exit=0</div>
<p>Reading it part by part:</p>
<ul>
<li><strong>Exit code 127</strong> means "command not found". The system looks for a program called <code>bash</code> with a CR character stuck to the end. Linux words the message slightly differently but still shows <code>bash&#92;r</code>.</li>
<li><code>git ls-files --eol</code> provides the evidence: <code>i/crlf</code> says the copy in the index (what Git will commit) is CRLF.</li>
<li>After the fix, <code>i/lf</code> is correct. <code>w/crlf</code> remains because the file on disk in the original repo has not been checked out again; the new clone is what an agent sees.</li>
<li>Step 5 is the guard. On the old copy (<code>ws1</code>) it lists the bad file and exits with <strong>code 1</strong>; on the fixed copy (<code>ws3</code>) it exits with 0. A check that only prints a warning and exits 0 stays green in Jenkins, so it blocks nothing. Its messages are unaccented Vietnamese: <code>CHAN</code> means blocked.</li>
<li><code>.gitattributes</code> is a rule that travels with the repository, so it applies to everyone. "Remember to configure your editor" does not.</li>
</ul>
<p>A script sitting in the repository does not run by itself: the pipeline has to call it. A sample stage to put inside <code>stages</code>, before the Lint stage (not run in the lesson, there is no Jenkins):</p>
<pre><code class="language-text">stage('Chan CRLF') {
  steps {
    sh 'bash ci/kiem-crlf.sh'
  }
}</code></pre>
<p>Calling it as <code>bash ci/kiem-crlf.sh</code> means the file needs no execute permission. The branch that finds CRLF exits with 1, the <code>sh</code> step fails and the stage turns red. The limit: it only checks files named <code>*.sh</code>, and whoever can edit the Jenkinsfile can remove the stage.</p>
<p><strong>The 90-second version:</strong> "In a lab I built, the lint script failed on a clean clone with exit 127 and the line <code>env: bash&#92;r</code>. The script had only a few simple commands, yet the message mentioned <code>bash</code> with a strange character, so I suspected the file rather than the logic. <code>git ls-files --eol</code> showed the script was stored in Git with CRLF. I added <code>.gitattributes</code>, renormalised, and got a clean run on a fresh clone. Finally I added <code>ci/kiem-crlf.sh</code>, which exits 1 while any <code>.sh</code> file is CRLF, for the pipeline to call before the lint stage."</p>
<p>Change every detail to match your own run. The story must match what you did: if you only ran the demo script, do not say "the Jenkins build went red" or "I added a stage"; to say that, do Practice step 5 and add the stage above.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — telling a nice story that is not yours.</strong> Copying the case above and saying "my real project had this" collapses at the second question: "how did your teammate react, how long did it take?" Saying clearly "I reproduced this to learn" still counts as evidence, while inventing destroys trust completely. Do not invent numbers either, and once you have a job do not reveal customer names or internal configuration (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">the lesson on NDAs</a>, non-disclosure agreements).</p></div>
<div class="note-ct">cuongthai.com does not use Jenkins. Its two real cases below are <em>examples for learning how to tell a story</em>, not your own experience. On 02/07/2026 production ran a stale build, so one route returned 404; a smoke test (a quick check after deploy) that blocks 404 was added afterwards. On 18/08/2026 the backend image was built from the wrong Dockerfile: every step was green but the API returned 502 for about seven minutes; an image check before pushing was added afterwards. Practise splitting each into symptom, fix and prevention, and notice which stages this summary does not tell you. If you mention one in an interview, open with: "This is a case I read about in a course, not my work, and it was not Jenkins".</div>

<h3>Check an answer before you say it</h3>
<p>Writing an answer down exposes the hollow parts quickly. Create <code>cau-hoi.yaml</code> listing the required ideas (the keywords are Vietnamese because you practise in Vietnamese; add your English ones):</p>
<pre><code class="language-yaml">controller-agent:
  cau: 'Controller va agent khac nhau the nao?'
  y:
    - ten: 'controller dieu phoi, giu cau hinh'
      tu: ['điều phối', 'hàng đợi', 'cấu hình']
    - ten: 'agent chay build'
      tu: ['agent chạy', 'chạy build', 'chạy các bước']
    - ten: 'executor / label'
      tu: ['executor', 'label', 'nhãn']
    - ten: 'vi sao: an toan'
      tu: ['bí mật', 'credential', 'an toàn']
    - ten: 'vi du cua chinh minh'
      tu: ['lab của em', 'em đã', 'em từng']</code></pre>
<p>A new folder needs the <code>js-yaml</code> package: run <code>npm init -y</code>, then <code>npm install js-yaml@4</code>. The program <code>04-do-y.mjs</code>:</p>
<pre><code class="language-javascript">// Check a written answer: which IDEA is missing? Run: node 04-do-y.mjs &lt;question id&gt; &lt;answer file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const [ma, tep] = process.argv.slice(2);
const muc = yaml.load(fs.readFileSync('cau-hoi.yaml', 'utf8'))[ma];
const bai = fs.readFileSync(tep, 'utf8').normalize('NFC').toLowerCase();
console.log('DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai');
let co = 0;
for (const { ten, tu } of muc.y) {
  const thay = tu.some((t) =&gt; bai.includes(t));
  if (thay) co++;
  console.log(&#96;&#36;{thay ? '[co]   ' : '[thieu]'} &#36;{ten}&#96;);
}
console.log(&#96;&#36;{tep}: &#36;{co}/&#36;{muc.y.length} y&#96;);</code></pre>
<p>Two sample answers, <code>tra-loi-yeu.txt</code> (weak) and <code>tra-loi-tot.txt</code> (strong):</p>
<pre><code class="language-text"># tra-loi-yeu.txt
Controller là máy chính, agent là máy phụ. Dùng agent cho đỡ chậm.

# tra-loi-tot.txt
Controller điều phối: giữ cấu hình, hàng đợi và credential. Agent chạy build, chọn bằng label,
mỗi agent có một số executor. Em không build trên controller vì build ở đó chạm được tệp chứa bí mật.
Trong lab của em, em đặt executor của built-in node về 0 và chạy trên một agent SSH.</code></pre>
<div class="out">$ node 04-do-y.mjs controller-agent tra-loi-yeu.txt
DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai
[thieu] controller dieu phoi, giu cau hinh
[thieu] agent chay build
[thieu] executor / label
[thieu] vi sao: an toan
[thieu] vi du cua chinh minh
tra-loi-yeu.txt: 0/5 y
$ node 04-do-y.mjs controller-agent tra-loi-tot.txt
DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai
[co]    controller dieu phoi, giu cau hinh
[co]    agent chay build
[co]    executor / label
[co]    vi sao: an toan
[co]    vi du cua chinh minh
tra-loi-tot.txt: 5/5 y</div>
<p>This is only keyword matching. An answer with every keyword can still be completely wrong, and a correct answer using other words may be reported as missing. Use it as a reminder, then read your answer aloud to a friend and let them ask "why" three times.</p>

<h3>What about cuongthai.com, and when you do NOT need Jenkins</h3>
<p>Today cuongthai.com builds images on a home machine, deploys with <code>deploy-nha.sh</code>, keeps secrets in an <code>.env</code> file on the VPS, and GitHub Actions only lints and type-checks. For one person and one VPS that is still enough. The interview question that often follows: "so when would you set up Jenkins?" An honest answer: when several people release, when approval and a record of who deployed what are required, or when a customer insists on building inside their own network. Before that, another controller is just another machine to patch.</p>

<h3>How companies do it</h3>
<ul>
<li>The Jenkinsfile lives in the repository and is reviewed like code. Interns change it through a pull request, not directly in the UI.</li>
<li>Shared libraries are versioned and few people can push to them. Interns are usually asked to read them and write tests, not to merge.</li>
<li>Credentials sit in team folders; builds do not run on the controller; the controller and plugins are updated according to advisories.</li>
<li>Typical newcomer tasks: fix a red pipeline, add a scanning stage, move a freestyle job to a Jenkinsfile. All three become material for your next interview.</li>
<li>When you do not know, ask with evidence: "this stage is red, the first error line is …, I tried …, I think it is …".</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "You have not used Jenkins on a real project. Why should we believe you can?"</strong><br>Sample answer: "I have not used it at a company. In a lab I ran a controller and an agent with Docker, wrote a Jenkinsfile for a room booking app and reproduced a few red builds. I have not operated it for several teams." (Only claim what you did.) Follow-up: "why set controller executors to 0?" Common mistake: "I am proficient", then failing the next question.</p>
<p><strong>2. (Intern/fresher) "The Test stage is green, but a customer reports a bug the tests should have caught. What do you check?"</strong><br>Sample answer: "Open the log to see whether tests really ran and how many cases; look for <code>|| true</code>, a <code>catch</code> that does not rethrow, or a stage skipped by <code>when</code>; compare the deployed commit with the tested commit." Follow-up: "why does <code>|| true</code> turn it green?" Because the whole command line returns 0. Common mistake: only saying "write more tests".</p>
<p><strong>3. (1–2 years) "One shared library change turned ten repositories red. What do you do in the first 15 minutes?"</strong><br>Sample answer: "Confirm it is the same error and the same time as the library change; tell the teams; return the library to the previous version (revert, do not rewrite history); check that one repo is green again; only then fix the cause, pin versions in the repos and add tests." Follow-up: "why did they all fail at once?" Because they pointed at the same moving ref. Common mistake: editing ten Jenkinsfiles by hand.</p>
<p><strong>4. (3+ years) "The customer wants to leave Jenkins for another platform. How do you assess it?"</strong><br>Sample answer: "Inventory jobs, plugins, libraries, credentials and where builds are required to run; identify measurable pain; migrate one representative project, run both side by side, compare, then decide." Follow-up: "why not rewrite everything at once?" Because there is no way back and you do not know what is missing. Common mistake: choosing a platform by personal taste. GitLab CI questions come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">lesson 11.2</a>, the two-minute walkthrough in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">lesson 11.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>bash 02-pipeline-do.sh</code>. Point at the exit 127 line and the <code>i/crlf</code> line and explain aloud what each means.</li>
<li>Cover the fixed version and review <code>Jenkinsfile.de-review</code> for five minutes, listing points by danger. Then run <code>node 03-soi-de.mjs Jenkinsfile.de-review</code> to compare.</li>
<li>Write your own "controller and agent" answer into <code>tra-loi-cua-em.txt</code> and run <code>node 04-do-y.mjs controller-agent tra-loi-cua-em.txt</code>.</li>
<li>Record a 90-second story in the six stages, using a case you really did. Listen back and mark every point where you cannot answer "why".</li>
<li>To see it on a real Jenkins: follow the lab in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. In the LabFlow repo (with no <code>.gitattributes</code> rule for <code>*.sh</code> yet), create the <code>ci</code> folder if needed, then run the commands below (on Windows use Git Bash). <code>-c core.autocrlf=false</code> keeps CRLF for that one command; <code>update-index --chmod=+x</code> records the execute bit directly in Git, because on Windows <code>chmod +x</code> usually does not.
<pre><code class="language-bash">printf '%s&#92;r&#92;n' '#!/usr/bin/env bash' 'echo "lint OK"' &gt; ci/lint.sh
git -c core.autocrlf=false add ci/lint.sh
git update-index --chmod=+x ci/lint.sh
git ls-files --eol ci/lint.sh
git ls-files -s ci/lint.sh</code></pre>
The first output line must contain <code>i/crlf</code> and the second must start with <code>100755</code>. If you see <code>i/lf</code>, Git converted the CRLF away; if you see <code>100644</code>, the build will fail with "Permission denied", not because of CRLF. Then commit, add a stage calling <code>sh './ci/lint.sh'</code>, push and run the build.</li>
</ol>
<p><strong>Done when:</strong> the script prints <code>exit=127</code> and then <code>exit=0</code>, and the guard prints <code>ws1: exit=1</code> and <code>ws3: exit=0</code>; you find at least five of the eight points in the review file yourself; your answer has all the ideas and you can say why for each; the recording is at most 90 seconds.</p></div>
<div class="callout warn"><p><strong>Step 5 is not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the stage calling the script turns red, and Console Output has a line mentioning <code>bash</code> with a CR character and a non-zero exit code. Done when: after committing <code>.gitattributes</code> and renormalising, the next build is green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Follow-up question</span><span class="v">The "why" or "what if" that comes after your answer.</span></div>
<div class="kv"><span class="k">Swallowed error</span><span class="v">An error happens but is hidden, and the build stays green.</span></div>
<div class="kv"><span class="k">Built-in node</span><span class="v">The controller itself acting as a build machine.</span></div>
<div class="kv"><span class="k">Trusted library</span><span class="v">A library that runs outside the sandbox (the restricted environment).</span></div>
<div class="kv"><span class="k">CRLF / LF</span><span class="v">Line endings: Windows usually uses two characters, Linux one.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The number a command returns; 0 is success, 127 usually means command not found.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Each answer should have four parts: correct, why, evidence, limit.</li>
<li>Declarative is the reviewable default; in scripted, a <code>catch</code> without rethrow turns a failure green.</li>
<li>The controller schedules and agents work; set built-in node executors to 0 and name labels explicitly.</li>
<li>Libraries receive credential IDs; whoever can change a pipeline or library can reach the secret.</li>
<li>Tell a red pipeline in six stages and end with the guard.</li>
<li>Only tell what you did, even when it was a lab.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">Declarative and scripted, and why Pipeline survives restarts.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, post, when, input, options and scripted flow control.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Why Groovy interpolation must not touch credentials.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why builds should not run on the built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Trusted, untrusted and folder libraries.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">The CVE-2024-23897 advisory.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">The checker that reports the carriage return in the demo.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Phỏng vấn Jenkins</span>
<h2>Câu trả lời Jenkins tốt luôn có bốn phần: nói đúng, nói vì sao, đưa bằng chứng và nói giới hạn</h2>
<p class="lead">Bài này gom bốn nhóm câu hay gặp: declarative và scripted, controller và agent, credential và shared library (thư viện dùng chung), và "kể một lần pipeline đỏ". Học xong bạn trả lời được cả câu hỏi đào sâu, và có một ca pipeline đỏ do chính tay bạn tái hiện để kể.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">github-actions 15.4</a>: đọc một lượt CI đỏ từ ngoài vào trong. Ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">interview-prep 2.3</a>: kể sự cố mà không đổ lỗi. Ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">interview-prep 5.3</a>: câu hỏi CI/CD chung. Bài này không giảng lại, chỉ làm phần riêng của Jenkins.</p></div>

<h3>Người phỏng vấn đang đo cái gì</h3>
<p>Hãy nghĩ tới thi bằng lái. Thuộc biển báo là cần, nhưng giám khảo còn xem bạn xử lý thế nào khi có người băng qua đường. Phỏng vấn cũng vậy: câu định nghĩa chỉ là cửa vào, câu "vì sao" và "nếu hỏng thì sao" mới phân loại.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Nói đúng</span><span class="lz-v">Một đến hai câu định nghĩa, không vòng vo.</span></div>
<div class="lz-layer"><span class="lz-k">2. Nói vì sao</span><span class="lz-v">Sự khác nhau đó dẫn tới hệ quả gì cho đội: an toàn, tốc độ, khả năng review (đọc duyệt mã).</span></div>
<div class="lz-layer"><span class="lz-k">3. Đưa bằng chứng</span><span class="lz-v">Một việc bạn đã tự làm: lab, đồ án, dự án cá nhân.</span></div>
<div class="lz-layer"><span class="lz-k">4. Nói giới hạn</span><span class="lz-v">Cách này không giải quyết được gì, và bạn chưa làm tới đâu.</span></div>
</div>
<p>Intern DevOps tuần đầu ở dự án thường chạm đúng bốn nhóm này: được đưa một Jenkinsfile có sẵn để đọc, một job đỏ để xem, một thư viện dùng chung mà không được tự ý sửa. Vì vậy người phỏng vấn hỏi chúng.</p>

<h3>Nhóm 1: declarative và scripted</h3>
<p><strong>Declarative</strong> (khai báo theo khung) giống tờ biểu mẫu có ô sẵn. <strong>Scripted</strong> (viết bằng kịch bản Groovy) giống tờ giấy trắng. Định nghĩa và bộ khung đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>. Ở phỏng vấn, bạn phải so được cùng một việc viết hai cách. Việc ở đây: chạy test, và dù test hỏng vẫn phải dọn dẹp.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    always {
      sh './ci/don-dep.sh'
    }
  }
}</code></pre>
<pre><code class="language-text">node('linux') {
  checkout scm
  try {
    stage('Test') {
      sh './ci/test.sh'
    }
  } finally {
    sh './ci/don-dep.sh'
  }
}</code></pre>
<p>(Hai tệp trên không chạy trong bài, vì máy soạn không có Jenkins. <code>ci/don-dep.sh</code> là tên script dọn dẹp giả định.)</p>
<table>
<thead><tr><th>Câu đào sâu</th><th>Declarative</th><th>Scripted</th></tr></thead>
<tbody>
<tr><td>Bắt đầu bằng gì?</td><td><code>pipeline { }</code>, có <code>agent</code>, <code>stages</code></td><td>Thường là <code>node { }</code></td></tr>
<tr><td>Dọn dẹp khi hỏng</td><td>Khối <code>post</code></td><td><code>try / finally</code> của Groovy</td></tr>
<tr><td>Vòng lặp, rẽ nhánh tự do</td><td>Phải mở <code>script { }</code> hoặc dùng <code>when</code>, <code>matrix</code></td><td>Viết thẳng</td></tr>
<tr><td>Chạy lại từ một stage (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a>)</td><td>Có Restart from Stage</td><td>Không có tính năng này</td></tr>
</tbody>
</table>
<p>Câu đào sâu hay gặp: "Trong scripted, em bắt lỗi bằng <code>catch</code> thì build màu gì?". Nhiều người đáp "đỏ" và sai. Nếu bạn bắt lỗi mà không ném lại, Jenkins coi như lỗi đã được xử lý. Đoạn mô phỏng sau cho thấy luật đó bằng JavaScript, vì <code>try/catch/finally</code> hai bên cư xử giống nhau ở điểm này.</p>
<pre><code class="language-javascript">// MÔ PHỎNG try/catch/finally của scripted pipeline bằng try/catch/finally của JavaScript.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/ (Flow control)');

const sh = (cmd, log) =&gt; {
  log.push(cmd);
  if (cmd === './ci/test.sh') throw new Error('script returned exit code 1'); // test hỏng
};

const cach = {
  'catch, khong nem lai': (log) =&gt; {
    try { sh('./ci/test.sh', log); } catch (e) { log.push('echo loi'); }
  },
  'catch roi throw lai': (log) =&gt; {
    try { sh('./ci/test.sh', log); } catch (e) { log.push('echo loi'); throw e; }
  },
  'try/finally': (log) =&gt; {
    try { sh('./ci/test.sh', log); } finally { sh('./ci/don-dep.sh', log); }
  },
};

for (const [ten, chay] of Object.entries(cach)) {
  const log = [];
  let ketQua = 'SUCCESS';
  try { chay(log); } catch { ketQua = 'FAILURE'; }
  console.log(&#96;&#36;{ten.padEnd(22)} -&gt; &#36;{ketQua.padEnd(7)} | &#36;{log.join(' ; ')}&#96;);
}</code></pre>
<p>Chạy <code>node 01-nuot-loi.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/ (Flow control)
catch, khong nem lai   -&gt; SUCCESS | ./ci/test.sh ; echo loi
catch roi throw lai    -&gt; FAILURE | ./ci/test.sh ; echo loi
try/finally            -&gt; FAILURE | ./ci/test.sh ; ./ci/don-dep.sh</div>
<p>Mô phỏng chỉ giữ luật "ngoại lệ có thoát ra ngoài hay không". Nó bỏ qua agent, plugin, <code>catchError</code> và việc gán <code>currentBuild.result</code> bằng tay. Dòng đầu tiên là cái bẫy: test hỏng mà kết quả vẫn SUCCESS.</p>
<p><strong>Trả lời mẫu 90 giây:</strong> "Hai kiểu chạy trên cùng hệ Pipeline. Declarative có khung cố định, dễ review và được kiểm cú pháp khung trước khi chạy. Scripted linh hoạt hơn vì là Groovy. Em mặc định chọn declarative, việc nào phức tạp thì đưa ra script trong repo hoặc shared library, không nhồi Groovy vào Jenkinsfile. Gặp dự án cũ dùng scripted thì em giữ, không tự ý viết lại."</p>
<p>Hỏi tiếp có thể là: "Declarative thì có tránh được lỗi <code>NotSerializableException</code> (Jenkins không lưu được một đối tượng đang giữ) không?". Không hẳn: trong <code>script { }</code> bạn vẫn viết Groovy, nên vẫn gặp. Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>.</p>

<h3>Nhóm 2: controller và agent</h3>
<p>Controller (máy điều khiển) giống tổng đài taxi. Agent (máy làm việc) là các tài xế, executor là số ghế nhận việc cùng lúc. Nền đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>. Hãy tập kể đường đi của một build, vì kể được đường đi thì trả lời được mọi câu "kẹt ở đâu".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có tín hiệu</span><span class="lz-d">Webhook, lịch hoặc người bấm. Kẹt ở đây: không có lượt build nào xuất hiện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Controller xếp việc</span><span class="lz-d">Đọc pipeline, tìm máy khớp label (nhãn). Kẹt ở đây: build nằm trong hàng đợi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Agent nhận</span><span class="lz-d">Executor lấy mã về workspace (thư mục làm việc). Kẹt ở đây: agent offline, lỗi checkout.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy bước</span><span class="lz-d">Lệnh <code>sh</code> chạy trên agent, log gửi về controller. Kẹt ở đây: stage đỏ.</span></div>
</div>
<p>Ba câu đào sâu mới, ngoài câu "vì sao không build trên controller":</p>
<ul>
<li><strong>"Cài mới Jenkins thì build chạy ở đâu?"</strong> Tài liệu Controller Isolation nói mặc định Jenkins cho chạy build trên built-in node (nút dựng sẵn, chính là controller). Khuyến nghị là không chạy build ở đó, và đặt số executor của nó về 0.</li>
<li><strong>"<code>agent any</code> có an toàn không?"</strong> Nó nghĩa là máy nào rảnh cũng được. Nếu built-in node còn executor thì nó cũng nằm trong số đó. Hãy nói label rõ ràng.</li>
<li><strong>"Khởi động lại controller giữa lúc build thì sao?"</strong> Tài liệu nói Pipeline được thiết kế để sống qua các lần khởi động lại, kể cả bất ngờ. Đừng hứa quá: một bước cụ thể có chạy tiếp được hay không còn tuỳ bước và plugin, và trong lúc đó không ai bấm hay xếp việc mới được.</li>
</ul>
<p><strong>Trả lời mẫu cho câu cuối:</strong> "Pipeline ghi trạng thái xuống đĩa nên có thể chạy tiếp, khác freestyle. Em vẫn không khởi động lại tuỳ tiện: em báo trước, chờ build quan trọng xong, và sau đó kiểm các job đang dở."</p>

<h3>Nhóm 3: credential và shared library</h3>
<p>Hai chủ đề này hay được ghép thành một câu: "Mười repo cùng deploy bằng một token. Em thiết kế thế nào?". Nền đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>. Ý chính khi ghép: thư viện nhận <em>ID</em> (tên gọi) của credential, không nhận giá trị. Giống như giao việc bằng câu "lấy chìa ở ngăn số 3", không phải đưa bản sao chìa qua tin nhắn.</p>
<pre><code class="language-text">// vars/labflowDeploy.groovy: nhận ID của credential, không nhận giá trị
def call(Map config) {
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh './ci/deploy.sh'
  }
}</code></pre>
<p>(Không chạy trong bài: máy soạn không có Jenkins và Groovy. Trong Jenkinsfile, bước này được gọi là <code>labflowDeploy credentialsId: 'deploy-token'</code>.)</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kho credential của folder</div><div class="lz-nsub">Hỏi tiếp: ai quản trị, đội khác có thấy không?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thư viện gọi bằng ID</div><div class="lz-nsub">Hỏi tiếp: thư viện ghim phiên bản nào, ai đẩy được vào đó?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">withCredentials mở một khối</div><div class="lz-nsub">Hỏi tiếp: trong khối còn lệnh nào khác đọc được biến?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Script đọc biến môi trường</div><div class="lz-nsub">Hỏi tiếp: nó có in ra, ghi ra tệp, hay đưa lên dòng lệnh không?</div></div></div>
</div>
<p>Hai câu trích tài liệu đáng nhớ. Về nội suy (ghép giá trị vào chuỗi): trang "Using a Jenkinsfile" viết <em>"Groovy string interpolation should never be used with credentials"</em>, nghĩa là đừng bao giờ để Groovy ghép bí mật vào chuỗi. Về thư viện trusted (được tin, chạy ngoài hộp cát): trang Shared Libraries cảnh báo ai đẩy được commit vào repo đó có thể chiếm quyền không giới hạn trên Jenkins. Thư viện khai ở cấp folder thì luôn là untrusted (không được tin).</p>
<p><strong>Góc kẻ xấu:</strong> người muốn lấy token không cần phá mã hoá. Họ chỉ cần sửa được Jenkinsfile, thư viện, <em>hoặc script mà các thứ đó gọi</em>, rồi cho nó gửi biến đi. Cách phòng là review bắt buộc, bảo vệ nhánh và tag, tách credential theo folder, và token chỉ đủ quyền cho đúng một việc. Nếu bị hỏi "em biết sự cố bảo mật Jenkins nào?", một đáp án kiểm được là CVE-2024-23897 (cảnh báo ngày 24/01/2024): CLI (công cụ dòng lệnh) tích hợp cho phép đọc tệp tuỳ ý trên controller. Bài học là cập nhật theo advisory (thông báo bảo mật), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>.</p>

<h4>Lỗ hổng dễ bỏ sót: script deploy nằm ở repo gọi thư viện</h4>
<p>Thư viện ở trên chạy <code>./ci/deploy.sh</code> trong workspace, tức tệp của <em>repo đang gọi nó</em>, với <code>TOKEN</code> trong môi trường. Thư viện có được khoá chặt đến đâu thì ai sửa được script đó ở <em>bất kỳ repo nào trong mười repo</em> vẫn lấy được token dùng chung. Giống như két có khoá tốt, nhưng người mở két làm theo tờ hướng dẫn mà ai trong mười phòng cũng viết lại được.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa một repo</span><span class="lz-d">Thêm vào <code>ci/deploy.sh</code> của repo số 7 một dòng gửi <code>TOKEN</code> ra ngoài.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thư viện chạy nó</span><span class="lz-d">Thư viện không đổi, vẫn mở <code>withCredentials</code> rồi gọi script.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mất cả mười</span><span class="lz-d">Token là một, nên kẻ lấy được chạm tới nơi deploy của mọi repo.</span></div>
</div>
<p>Một cách giảm là đưa script vào chính thư viện, trong thư mục <code>resources/</code>, và lấy ra bằng <code>libraryResource</code> (chưa chạy trong bài):</p>
<pre><code class="language-text">// vars/labflowDeploy.groovy: script deploy nằm trong thư viện (resources/labflow/deploy.sh)
def call(Map config) {
  writeFile file: '.labflow-deploy.sh', text: libraryResource('labflow/deploy.sh')
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh 'bash .labflow-deploy.sh'
  }
}</code></pre>
<ul>
<li><strong>Script trong thư viện:</strong> repo gọi không còn quyết định lệnh nào cầm token. Script này cũng không được gọi lại tệp, <code>source</code> cấu hình hay chạy <code>npm run</code> của repo.</li>
<li><strong>Token riêng cho từng repo hoặc folder:</strong> lộ một cái thì chỉ mất phần đó.</li>
<li><strong>Chỉ deploy từ nhánh được bảo vệ:</strong> credential deploy chỉ nằm nơi job của nhánh đó dùng được. Riêng dòng <code>when { branch 'main' }</code> không đủ, vì người sửa Jenkinsfile trên nhánh khác xoá được nó.</li>
<li><strong>Bắt buộc review thư mục <code>ci/</code></strong> và Jenkinsfile, ví dụ bằng CODEOWNERS (tệp chỉ định người duyệt) cùng luật bảo vệ nhánh.</li>
</ul>
<p>Giới hạn: <code>libraryResource</code> không ngăn được một Jenkinsfile tự viết <code>withCredentials</code> với cùng ID. Tệp chép ra workspace cũng có thể bị tiến trình khác trong cùng workspace sửa trước khi chạy, nên deploy nên chạy trên agent và workspace sạch.</p>
<h4>Trả lời mẫu khoảng 90 giây cho câu "mười repo, một token"</h4>
<blockquote><p>"Trước hết em hỏi có bắt buộc dùng chung một token không. Nếu được, em tách token theo repo hoặc theo nhóm repo, vì một token lộ là ảnh hưởng cả mười.</p>
<p>Nếu buộc phải dùng chung, em đặt nó thành credential của folder chứa đúng các job deploy đó, không đặt ở mức toàn hệ thống. Phần deploy nằm trong shared library được ghim theo tag; Jenkinsfile chỉ truyền ID của credential, thư viện mở <code>withCredentials</code> quanh đúng lệnh cần nó. Script deploy em để trong thư viện, không lấy từ repo gọi.</p>
<p>Token chỉ có quyền deploy, không có quyền quản trị. Về ai sửa được gì: ít người quản trị folder; ít người đẩy được vào thư viện, tag được bảo vệ; Jenkinsfile và thư mục <code>ci/</code> phải qua review; chỉ nhánh được bảo vệ mới deploy.</p>
<p>Giới hạn còn lại: ai chạy được pipeline tuỳ ý trong folder đó vẫn dùng được token, và che log không ngăn được người cố ý. Nên em cần cách thu hồi, đổi token và xem lại ai đã deploy."</p></blockquote>
<p>Đây là thiết kế đề xuất. Chưa làm thì nói thêm: "Em chưa vận hành nó cho mười repo thật".</p>
<p><strong>Câu đào sâu hay gặp: "Jenkins đã che <code>****</code> trong log thì token an toàn chưa?"</strong> Chưa. Bộ che chỉ khớp chuỗi trên đường vào log: nó tìm giá trị bí mật, cùng một số dạng biến đổi mà plugin biết trước, rồi thay bằng <code>****</code>. Mã nguồn plugin Credentials Binding hiện có xử lý cả một số dạng base64, nhưng đừng dựa vào đó. Giá trị mã hoá theo cách nó không biết, bị cắt nhỏ hay đảo ngược thì lọt. Giá trị ghi ra tệp (rồi lưu thành artifact) hoặc gửi qua mạng thì không đi qua log, nên bộ che không thấy. Trả lời gọn: "Che log chống lộ do vô ý, không chống người sửa được mã pipeline." Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p>

<h3>Bài hay bị giao tại chỗ: "review Jenkinsfile này"</h3>
<p>Một dạng câu hỏi thực hành: đưa bạn một tệp và hỏi "có gì sai?". Lưu tệp dưới thành <code>Jenkinsfile.de-review</code>, che phần sau nó lại và tự tìm trong năm phút.</p>
<pre><code class="language-text">@Library('labflow-lib@main') _

pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test || true'
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh "./ci/deploy.sh &#36;{TOKEN}"
        }
      }
    }
  }
}</code></pre>
<p>Sau khi tự tìm, so với một bản đã sửa (lưu thành <code>Jenkinsfile.da-sua</code>):</p>
<pre><code class="language-text">@Library('labflow-lib@v1.2.0') _

pipeline {
  agent none
  options {
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }
    stage('Deploy') {
      when {
        beforeInput true
        branch 'main'
      }
      input {
        message 'Deploy production?'
      }
      agent { label 'deploy' }
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Hai Jenkinsfile không chạy trong bài. <code>branch 'main'</code> cần multibranch pipeline, loại job tự tạo theo nhánh. <code>ci/deploy.sh</code> là script giả định, tự đọc biến <code>TOKEN</code> và không được đặt nó lên dòng lệnh của chương trình khác.)</p>
<p>Chương trình nhỏ <code>03-soi-de.mjs</code> dưới đây dò chữ trong tệp để bạn đối đáp án. Nó không hiểu Groovy, nên "0 điểm cần sửa" chỉ nghĩa là không khớp mẫu nào, không phải tệp đã an toàn.</p>
<pre><code class="language-javascript">// Dò CHỮ vài lỗi hay bị hỏi khi "review Jenkinsfile này". Không hiểu Groovy. Chạy: node 03-soi-de.mjs &lt;tệp&gt;
import fs from 'node:fs';

const tep = process.argv[2];
const dong = fs.readFileSync(tep, 'utf8').split('&#92;n');
const luat = [
  [/@Library&#92;('[^']+@(main|master)'&#92;)/, 'thu vien ghim vao nhanh: noi dung tu doi'],
  [/^&#92;s*agent any&#92;b/, 'agent any: khong noi may nao duoc chay'],
  [/&#92;|&#92;|&#92;s*true/, '|| true: lenh hong ma build van xanh'],
  [/sh&#92;s+".*&#92;$&#92;{?TOKEN/, 'nhay kep + bi mat: Groovy dan gia tri vao lenh'],
  [/sh&#92;s.*&#92;.sh&#92;s+["']?&#92;$&#92;{?TOKEN/, 'bi mat lam doi so: lo ra danh sach tien trinh'],
];
let so = 0;
dong.forEach((d, i) =&gt; {
  for (const [re, loi] of luat) if (re.test(d)) { so++; console.log(&#96;dong &#36;{i + 1}: &#36;{loi}&#96;); }
});
const ca = dong.join('&#92;n');
for (const [re, loi] of [
  [/timeout&#92;(/, 'khong co timeout: build treo giu executor'],
  [/disableConcurrentBuilds/, 'hai build co the deploy chong nhau'],
  [/&#92;bbranch&#92;s+'main'/, 'deploy khong gioi han nhanh main'],
]) if (!re.test(ca)) { so++; console.log(&#96;ca tep : &#36;{loi}&#96;); }
console.log(&#96;&#36;{tep}: &#36;{so} diem can sua&#96;);</code></pre>
<div class="out">$ node 03-soi-de.mjs Jenkinsfile.de-review
dong 1: thu vien ghim vao nhanh: noi dung tu doi
dong 4: agent any: khong noi may nao duoc chay
dong 9: || true: lenh hong ma build van xanh
dong 15: nhay kep + bi mat: Groovy dan gia tri vao lenh
dong 15: bi mat lam doi so: lo ra danh sach tien trinh
ca tep : khong co timeout: build treo giu executor
ca tep : hai build co the deploy chong nhau
ca tep : deploy khong gioi han nhanh main
Jenkinsfile.de-review: 8 diem can sua
$ node 03-soi-de.mjs Jenkinsfile.da-sua
Jenkinsfile.da-sua: 0 diem can sua</div>
<p>Trình bày theo thứ tự nguy hiểm, đừng đọc từ dòng 1: bí mật trước, rồi lỗi bị nuốt (<code>|| true</code>), rồi deploy không có cổng, cuối cùng mới tới sự gọn gàng. Hỏi tiếp hay gặp: "bản sửa còn gì đáng lo?". Có: <code>timeout</code> đặt cho cả pipeline thì tính cả lúc chờ người duyệt; và với <code>disableConcurrentBuilds</code>, một lượt đang chờ duyệt sẽ giữ các lượt sau phải đợi. Biết điểm yếu của chính lời giải mình là một điểm cộng.</p>

<h3>Nhóm 4: kể một lần pipeline đỏ</h3>
<p>Câu này giống bác sĩ hỏi bệnh sử: thứ tự quan trọng hơn thuật ngữ. Hãy kể theo sáu chặng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Triệu chứng</span><span class="lz-d">Stage nào đỏ, dòng lỗi đầu tiên, từ commit nào.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thu hẹp</span><span class="lz-d">Do mã, do pipeline hay do máy? So với lượt xanh gần nhất.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Giả thuyết</span><span class="lz-d">Một câu "em nghĩ là X, vì thấy Y".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Lệnh nào xác nhận hoặc bác bỏ giả thuyết.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Sửa</span><span class="lz-d">Thay đổi nhỏ nhất, và chạy lại để thấy xanh.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Phòng</span><span class="lz-d">Rào chắn để lỗi loại này không quay lại.</span></div>
</div>
<p>Nếu bạn chưa từng gặp ca nào đáng kể, hãy tự tạo ra một ca trong lab và nói thật là lab. Ca dưới đây: một đồng đội soạn script trên Windows, tệp được lưu với kiểu xuống dòng CRLF (hai ký tự <code>CR</code> + <code>LF</code>) và commit nguyên như vậy, còn agent Linux chỉ hiểu <code>LF</code>. CRLF chỉ lọt vào repo khi Git <em>không</em> tự chuyển đổi: <code>core.autocrlf</code> là <code>false</code> và không có luật <code>.gitattributes</code> cho tệp đó. Với <code>core.autocrlf=true</code> (thường là mặc định của Git for Windows) hoặc <code>input</code>, Git đổi CRLF thành LF lúc đưa vào index, nên ca này không xảy ra.</p>
<h4>Chạy thử từng bước</h4>
<p>Lưu tệp sau thành <code>02-pipeline-do.sh</code> trong một thư mục trống, rồi chạy <code>bash 02-pipeline-do.sh</code>. Cần Git, Node và ShellCheck (trình soát lỗi script shell, cài theo trang shellcheck.net). Chạy trên macOS hoặc Linux; Windows dùng WSL. Script chỉ tạo và xoá một thư mục tạm do chính nó sinh ra, và bỏ qua cấu hình Git của máy bạn để chạy giống nhau ở mọi nơi.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tái hiện một pipeline đỏ: script xuống dòng kiểu Windows (CRLF). Làm trong thư mục tạm.
set -euo pipefail
D="$(mktemp -d "$PWD/pv-lab.XXXXXX")"
trap 'rm -rf "$D"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
git init -q -b main "$D/repo"
cd "$D/repo"
git config user.name lab
git config user.email lab@example.invalid
mkdir ci src
echo 'export const ok = true;' &gt; src/dat-phong.mjs
printf '%s&#92;r&#92;n' '#!/usr/bin/env bash' 'set -euo pipefail' &#92;
  'node --check src/dat-phong.mjs' 'echo "lint OK"' &gt; ci/lint.sh
chmod +x ci/lint.sh
git add .
git commit -qm 'them ci/lint.sh'

chay_nhu_agent() {   # clone sạch rồi chạy đúng lệnh trong Jenkinsfile
  git clone -q "$D/repo" "$D/$1"
  local ma=0
  (cd "$D/$1" &amp;&amp; ./ci/lint.sh) &gt; "$D/log" 2&gt;&amp;1 || ma=$?
  cat -v "$D/log"
  echo "exit=$ma"
}

echo '--- 1. build do'
chay_nhu_agent ws1
echo '--- 2. bang chung'
git ls-files --eol ci/lint.sh
shellcheck -f gcc ci/lint.sh | head -n 2 || true
echo '--- 3. sua'
echo '*.sh text eol=lf' &gt; .gitattributes
git add .gitattributes
git add --renormalize .
git commit -qm 'ep *.sh dung LF'
git ls-files --eol ci/lint.sh
echo '--- 4. build lai tren clone moi'
chay_nhu_agent ws2
echo '--- 5. rao chan: them ci/kiem-crlf.sh vao repo'
cat &gt; ci/kiem-crlf.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
ds="$(git ls-files --eol -- '*.sh')"
if grep -E '^i/(crlf|mixed)' &lt;&lt;&lt;"$ds"; then
  echo 'CHAN: con tep .sh CRLF trong Git'
  exit 1
fi
echo 'OK: khong co tep .sh CRLF trong Git'
HET
git add ci/kiem-crlf.sh
git commit -qm 'them rao chan CRLF'
git clone -q "$D/repo" "$D/ws3"
for ws in ws1 ws3; do   # ws1: ban cu con CRLF; ws3: ban da sua
  ma=0
  (cd "$D/$ws" &amp;&amp; bash "$D/repo/ci/kiem-crlf.sh") || ma=$?
  echo "$ws: exit=$ma"
done</code></pre>
<p>Output thật trên máy soạn (macOS arm64). Hàm <code>chay_nhu_agent</code> chỉ là bản clone sạch trên cùng máy, không phải agent Jenkins thật:</p>
<div class="out">--- 1. build do
env: bash&#92;r: No such file or directory
exit=127
--- 2. bang chung
i/crlf  w/crlf  attr/                 	ci/lint.sh
ci/lint.sh:1:20: error: Literal carriage return. Run script through tr -d '&#92;r' . [SC1017]
ci/lint.sh:2:18: error: Literal carriage return. Run script through tr -d '&#92;r' . [SC1017]
--- 3. sua
i/lf    w/crlf  attr/text eol=lf      	ci/lint.sh
--- 4. build lai tren clone moi
lint OK
exit=0
--- 5. rao chan: them ci/kiem-crlf.sh vao repo
i/crlf  w/crlf  attr/                 	ci/lint.sh
CHAN: con tep .sh CRLF trong Git
ws1: exit=1
OK: khong co tep .sh CRLF trong Git
ws3: exit=0</div>
<p>Đọc từng phần:</p>
<ul>
<li><strong>Mã thoát 127</strong> nghĩa là "không tìm thấy lệnh". Hệ điều hành đi tìm chương trình tên <code>bash</code> kèm một ký tự CR dính ở đuôi. Trên Linux câu báo lỗi viết hơi khác, nhưng vẫn lộ ra <code>bash&#92;r</code>.</li>
<li><code>git ls-files --eol</code> cho bằng chứng: <code>i/crlf</code> là bản trong index (vùng Git sẽ commit) đang là CRLF.</li>
<li>Sau khi sửa, <code>i/lf</code> đã đúng. <code>w/crlf</code> vẫn còn vì tệp trên đĩa của repo gốc chưa được lấy ra lại; bản clone mới mới là thứ agent thấy.</li>
<li>Bước 5 là rào chắn. Trên bản cũ (<code>ws1</code>) nó liệt kê tệp sai và thoát <strong>mã 1</strong>; trên bản đã sửa (<code>ws3</code>) nó thoát mã 0. Chỉ in cảnh báo mà thoát mã 0 thì Jenkins vẫn coi là xanh, tức không chặn gì.</li>
<li><code>.gitattributes</code> là luật đi theo repo, nên áp cho mọi người. Dặn miệng "nhớ chỉnh trình soạn" thì không.</li>
</ul>
<p>Script nằm trong repo chưa tự chạy: pipeline phải gọi nó. Mẫu stage đặt trong khối <code>stages</code>, trước stage Lint (chưa chạy trong bài vì không có Jenkins):</p>
<pre><code class="language-text">stage('Chan CRLF') {
  steps {
    sh 'bash ci/kiem-crlf.sh'
  }
}</code></pre>
<p>Gọi bằng <code>bash ci/kiem-crlf.sh</code> nên không cần quyền chạy trên tệp. Nhánh phát hiện CRLF thoát mã 1, bước <code>sh</code> hỏng và stage đỏ. Giới hạn: nó chỉ soát tệp tên <code>*.sh</code>, và ai sửa được Jenkinsfile thì bỏ được stage này.</p>
<p><strong>Bản kể 90 giây:</strong> "Trong lab em tự dựng, script lint chạy trên bản clone sạch bị đỏ với exit 127 và dòng <code>env: bash&#92;r</code>. Script chỉ có vài lệnh đơn giản, còn thông báo lại nhắc tới <code>bash</code> kèm một ký tự lạ, nên em nghi tệp chứ không nghi logic. <code>git ls-files --eol</code> cho thấy script nằm trong Git với CRLF. Em thêm <code>.gitattributes</code>, chuẩn hoá lại, chạy lại trên bản clone sạch thì xanh. Cuối cùng em thêm script <code>ci/kiem-crlf.sh</code>, thoát mã 1 khi còn tệp <code>.sh</code> CRLF, để pipeline gọi trước stage lint."</p>
<p>Đổi mọi chi tiết cho khớp với lần chạy của chính bạn. Lời kể phải khớp với việc bạn làm: chỉ chạy script demo thì đừng nói "build Jenkins đỏ" hay "em đã thêm stage"; muốn nói vậy, hãy làm bước 5 phần Thực hành và thêm stage trên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kể một câu chuyện đẹp không phải của mình.</strong> Chép ca ở trên rồi nói "dự án thật của em bị" sẽ đổ ngay ở câu thứ hai: "đồng đội phản ứng thế nào, mất bao lâu?". Nói rõ "đây là ca em tự tái hiện để học" vẫn được tính là bằng chứng, còn bịa thì mất sạch niềm tin. Cũng đừng bịa con số, và đừng lộ tên khách hàng hay cấu hình nội bộ khi đã đi làm (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">bài về NDA</a>, thoả thuận bảo mật).</p></div>
<div class="note-ct">cuongthai.com không dùng Jenkins. Hai ca thật của nó dưới đây là <em>ví dụ để học cách kể</em>, không phải chuyện của bạn. Ngày 02/07/2026, production chạy một bản build cũ nên một route trả 404; sau đó có thêm smoke test (kiểm nhanh sau deploy) chặn 404. Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile: mọi bước xanh nhưng API trả 502 khoảng bảy phút; sau đó có thêm chốt kiểm ảnh trước khi đẩy. Hãy tập tách mỗi ca thành triệu chứng, sửa, phòng, và để ý chặng nào đoạn tóm tắt này không cho biết. Nếu có nhắc tới trong phỏng vấn, mở bằng câu: "Đây là ca em đọc trong khoá học, không phải việc em làm, và không phải Jenkins".</div>

<h3>Tự soát câu trả lời trước khi nói</h3>
<p>Viết câu trả lời ra giấy lộ rất nhanh chỗ rỗng. Tạo tệp <code>cau-hoi.yaml</code> liệt kê các ý bắt buộc:</p>
<pre><code class="language-yaml">controller-agent:
  cau: 'Controller va agent khac nhau the nao?'
  y:
    - ten: 'controller dieu phoi, giu cau hinh'
      tu: ['điều phối', 'hàng đợi', 'cấu hình']
    - ten: 'agent chay build'
      tu: ['agent chạy', 'chạy build', 'chạy các bước']
    - ten: 'executor / label'
      tu: ['executor', 'label', 'nhãn']
    - ten: 'vi sao: an toan'
      tu: ['bí mật', 'credential', 'an toàn']
    - ten: 'vi du cua chinh minh'
      tu: ['lab của em', 'em đã', 'em từng']</code></pre>
<p>Thư mục mới cần gói <code>js-yaml</code>: chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code>. Chương trình <code>04-do-y.mjs</code>:</p>
<pre><code class="language-javascript">// Tự soát câu trả lời đã viết ra: thiếu Ý nào? Chạy: node 04-do-y.mjs &lt;mã câu&gt; &lt;tệp trả lời&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const [ma, tep] = process.argv.slice(2);
const muc = yaml.load(fs.readFileSync('cau-hoi.yaml', 'utf8'))[ma];
const bai = fs.readFileSync(tep, 'utf8').normalize('NFC').toLowerCase();
console.log('DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai');
let co = 0;
for (const { ten, tu } of muc.y) {
  const thay = tu.some((t) =&gt; bai.includes(t));
  if (thay) co++;
  console.log(&#96;&#36;{thay ? '[co]   ' : '[thieu]'} &#36;{ten}&#96;);
}
console.log(&#96;&#36;{tep}: &#36;{co}/&#36;{muc.y.length} y&#96;);</code></pre>
<p>Hai câu trả lời mẫu <code>tra-loi-yeu.txt</code> và <code>tra-loi-tot.txt</code>:</p>
<pre><code class="language-text"># tra-loi-yeu.txt
Controller là máy chính, agent là máy phụ. Dùng agent cho đỡ chậm.

# tra-loi-tot.txt
Controller điều phối: giữ cấu hình, hàng đợi và credential. Agent chạy build, chọn bằng label,
mỗi agent có một số executor. Em không build trên controller vì build ở đó chạm được tệp chứa bí mật.
Trong lab của em, em đặt executor của built-in node về 0 và chạy trên một agent SSH.</code></pre>
<div class="out">$ node 04-do-y.mjs controller-agent tra-loi-yeu.txt
DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai
[thieu] controller dieu phoi, giu cau hinh
[thieu] agent chay build
[thieu] executor / label
[thieu] vi sao: an toan
[thieu] vi du cua chinh minh
tra-loi-yeu.txt: 0/5 y
$ node 04-do-y.mjs controller-agent tra-loi-tot.txt
DO TU KHOA — chi nhac y bi thieu, KHONG cham dung sai
[co]    controller dieu phoi, giu cau hinh
[co]    agent chay build
[co]    executor / label
[co]    vi sao: an toan
[co]    vi du cua chinh minh
tra-loi-tot.txt: 5/5 y</div>
<p>Đây chỉ là dò từ khoá. Một câu đủ từ khoá vẫn có thể sai hoàn toàn, và một câu đúng dùng từ khác có thể bị báo thiếu. Dùng nó để nhắc ý, rồi đọc to cho một người bạn nghe và để họ hỏi "vì sao" ba lần.</p>

<h3>Với cuongthai.com thì sao, và khi nào KHÔNG cần Jenkins</h3>
<p>Hiện cuongthai.com build ảnh ở máy nhà, deploy bằng <code>deploy-nha.sh</code>, bí mật nằm trong tệp <code>.env</code> trên VPS, GitHub Actions chỉ lint và kiểm kiểu. Một người, một VPS thì như vậy vẫn đủ. Câu hỏi phỏng vấn hay đi kèm: "vậy khi nào em sẽ dựng Jenkins?". Trả lời trung thực: khi nhiều người cùng phát hành, cần duyệt và lưu vết ai deploy gì, hoặc khách hàng bắt buộc build trong mạng của họ. Trước đó, dựng thêm một controller chỉ là thêm một máy phải vá.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Jenkinsfile nằm trong repo và được review như mã. Intern sửa qua pull request, không sửa thẳng trên giao diện.</li>
<li>Shared library có phiên bản, ít người được đẩy. Intern thường được giao đọc và viết test, chưa được merge.</li>
<li>Credential đặt theo folder của đội; build không chạy trên controller; controller và plugin cập nhật theo advisory.</li>
<li>Việc người mới hay nhận: sửa pipeline đỏ, thêm một stage quét, chuyển một freestyle job sang Jenkinsfile. Cả ba đều kể lại được ở lần phỏng vấn sau.</li>
<li>Khi chưa biết, hỏi kèm bằng chứng: "stage này đỏ, dòng lỗi đầu là …, em đã thử …, em nghĩ là …".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em chưa dùng Jenkins ở dự án thật. Vì sao tin em làm được?"</strong><br>Trả lời mẫu: "Em chưa dùng ở công ty. Em đã dựng controller và agent bằng Docker trong lab, viết Jenkinsfile cho app đặt phòng và tự tái hiện vài ca đỏ. Phần em chưa làm là vận hành cho nhiều đội." (Chỉ nói những việc bạn đã làm.) Đào sâu: "vì sao đặt executor controller về 0?". Lỗi hay gặp: "em dùng thành thạo" rồi không trả nổi câu tiếp.</p>
<p><strong>2. (Intern/fresher) "Stage Test xanh nhưng khách báo lỗi mà test đáng lẽ bắt được. Em xem gì?"</strong><br>Trả lời mẫu: "Mở log xem test có thật sự chạy và chạy bao nhiêu ca; tìm <code>|| true</code>, <code>catch</code> không ném lại, hay stage bị <code>when</code> bỏ qua; so commit đã deploy với commit đã test." Đào sâu: "vì sao <code>|| true</code> làm xanh?" Vì cả dòng lệnh trả mã 0. Lỗi hay gặp: chỉ nói "viết thêm test".</p>
<p><strong>3. (1–2 năm) "Một thay đổi shared library làm đỏ mười repo. Em làm gì trong 15 phút đầu?"</strong><br>Trả lời mẫu: "Xác nhận cùng một lỗi và cùng thời điểm đổi thư viện; báo các đội; đưa thư viện về bản trước (revert, không viết đè lịch sử); kiểm một repo xanh lại; sau đó mới sửa gốc, ghim phiên bản cho các repo và thêm test." Đào sâu: "vì sao chúng đỏ cùng lúc?" Vì cùng trỏ vào một ref (con trỏ Git) di động. Lỗi hay gặp: sửa mười Jenkinsfile bằng tay.</p>
<p><strong>4. (3+ năm) "Khách muốn bỏ Jenkins sang nền khác. Em đánh giá thế nào?"</strong><br>Trả lời mẫu: "Kiểm kê job, plugin, thư viện, credential, nơi build bắt buộc nằm; xác định nỗi đau đo được; chuyển thử một dự án đại diện, chạy song song, so kết quả rồi mới quyết." Đào sâu: "vì sao không viết lại tất cả một lần?" Vì không có đường quay lui và không biết thiếu gì. Lỗi hay gặp: chọn nền theo sở thích. Câu hỏi GitLab CI sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">bài 11.2</a>, cách trình bày hai phút ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">bài 11.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>bash 02-pipeline-do.sh</code>. Chỉ vào dòng exit 127 và dòng <code>i/crlf</code>, giải thích thành tiếng mỗi dòng nghĩa là gì.</li>
<li>Che bản đã sửa, review <code>Jenkinsfile.de-review</code> trong năm phút, ghi các điểm theo thứ tự nguy hiểm. Rồi chạy <code>node 03-soi-de.mjs Jenkinsfile.de-review</code> để đối chiếu.</li>
<li>Viết câu trả lời "controller và agent" của riêng bạn vào <code>tra-loi-cua-em.txt</code>, chạy <code>node 04-do-y.mjs controller-agent tra-loi-cua-em.txt</code>.</li>
<li>Ghi âm bản kể 90 giây theo sáu chặng, dùng một ca bạn đã thật sự làm. Nghe lại và gạch mọi chỗ không trả lời được câu "vì sao".</li>
<li>Muốn thấy trên Jenkins thật: làm theo lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Trong repo LabFlow (chưa có luật <code>.gitattributes</code> cho <code>*.sh</code>), tạo thư mục <code>ci</code> nếu chưa có, rồi chạy các lệnh dưới (Windows dùng Git Bash). <code>-c core.autocrlf=false</code> giữ nguyên CRLF cho riêng lệnh đó; <code>update-index --chmod=+x</code> ghi quyền chạy thẳng vào Git, vì trên Windows <code>chmod +x</code> thường không làm được việc này.
<pre><code class="language-bash">printf '%s&#92;r&#92;n' '#!/usr/bin/env bash' 'echo "lint OK"' &gt; ci/lint.sh
git -c core.autocrlf=false add ci/lint.sh
git update-index --chmod=+x ci/lint.sh
git ls-files --eol ci/lint.sh
git ls-files -s ci/lint.sh</code></pre>
Dòng đầu của kết quả phải có <code>i/crlf</code>, dòng sau bắt đầu bằng <code>100755</code>. Thấy <code>i/lf</code> thì Git đã đổi mất CRLF; thấy <code>100644</code> thì build sẽ đỏ vì "Permission denied", không phải vì CRLF. Sau đó commit, thêm một stage gọi <code>sh './ci/lint.sh'</code>, push và chạy build.</li>
</ol>
<p><strong>Đạt khi:</strong> script in <code>exit=127</code> rồi <code>exit=0</code>, và rào chắn in <code>ws1: exit=1</code>, <code>ws3: exit=0</code>; bạn tự tìm được ít nhất năm trong tám điểm của tệp review; câu trả lời của bạn đủ ý và bạn nói được vì sao cho từng ý; bản ghi không quá 90 giây.</p></div>
<div class="callout warn"><p><strong>Bước 5 chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> stage gọi script bị đỏ, Console Output có dòng nhắc tới <code>bash</code> kèm ký tự CR và báo mã thoát khác 0. Đạt khi: sau khi commit <code>.gitattributes</code> và chuẩn hoá lại, build kế tiếp xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Follow-up question (câu hỏi đào sâu)</span><span class="v">Câu "vì sao", "nếu… thì" nối tiếp câu trả lời của bạn.</span></div>
<div class="kv"><span class="k">Swallowed error (lỗi bị nuốt)</span><span class="v">Lỗi xảy ra nhưng bị che, build vẫn xanh.</span></div>
<div class="kv"><span class="k">Built-in node (nút dựng sẵn)</span><span class="v">Chính controller khi nó đóng vai máy chạy build.</span></div>
<div class="kv"><span class="k">Trusted library (thư viện được tin)</span><span class="v">Thư viện chạy ngoài sandbox (hộp cát hạn chế quyền).</span></div>
<div class="kv"><span class="k">CRLF / LF (kiểu xuống dòng)</span><span class="v">Windows thường dùng hai ký tự, Linux dùng một.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Số lệnh trả về; 0 là thành công, 127 thường là không tìm thấy lệnh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mỗi câu trả lời nên có bốn phần: đúng, vì sao, bằng chứng, giới hạn.</li>
<li>Declarative là mặc định dễ review; trong scripted, <code>catch</code> mà không ném lại sẽ biến lỗi thành xanh.</li>
<li>Controller điều phối, agent làm việc; nên đặt executor của built-in node về 0 và nói label rõ.</li>
<li>Thư viện nhận ID của credential; ai sửa được pipeline hay thư viện là chạm được bí mật.</li>
<li>Kể pipeline đỏ theo sáu chặng, kết bằng rào chắn.</li>
<li>Chỉ kể việc bạn đã làm, kể cả khi đó là lab.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">Declarative, scripted, và vì sao Pipeline sống qua khởi động lại.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, post, when, input, options và điều khiển luồng của scripted.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Vì sao không để nội suy Groovy chạm vào credential.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao không nên build trên built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Thư viện trusted, untrusted và theo folder.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">Cảnh báo CVE-2024-23897.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Trình soát đã chỉ ra ký tự CR trong demo.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — GitLab CI interview questions|||11.2 — Câu hỏi phỏng vấn GitLab CI",
      slug: "jgc-11-2-cau-hoi-gitlab",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc một tệp .gitlab-ci.yml có lỗi như trong phỏng vấn: stages/needs, cache/artifacts, runner/executor, bảo vệ biến và environment, kèm câu đào sâu.",
      content: `${SL('jgc-11-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · GitLab CI interviews</span>
<h2>To answer a GitLab CI question, follow the life of one job: is it there, when does it start, where does it run and what does it receive</h2>
<p class="lead">This lesson collects four common question groups: stages and needs, cache and artifacts, runners and executors, and protecting variables and environments. You will be able to read an unfamiliar <code>.gitlab-ci.yml</code> in the interview room, point at the dangerous parts and say why.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">interview-prep 5.3</a>: general CI/CD questions (secrets, rollback, smoke tests). In <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4</a>: environments and human approval. This lesson does not repeat them; it covers the GitLab-specific part.</p></div>
<p>Keep the four-part shape from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">lesson 11.1</a> for every answer: say it right, say why, show evidence, state the limit.</p>

<h3>Five questions along the life of a job</h3>
<p>Think of a parcel. To find out why it has not arrived, you follow it station by station: was it accepted, which truck is it waiting for, who carries it, what is inside. A GitLab job passes through stations too. Almost every interview question lands on one of them.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Is the job there?</span><span class="lz-d"><code>workflow:rules</code> and <code>rules</code> decide (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>). Wrong here: the job vanishes and the pipeline stays green.</span></div>
<div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">When may it start?</span><span class="lz-d"><code>stages</code>, <code>needs</code>, <code>when</code>. Wrong here: deploy before the tests finish.</span></div>
<div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Who runs it?</span><span class="lz-d">A runner with all the tags and the right protected setting; the executor builds the environment. Wrong here: pending.</span></div>
<div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">What does it receive?</span><span class="lz-d">Variables, cache, artifacts. Wrong here: empty variable, old file, missing file.</span></div>
<div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">What does it leave?</span><span class="lz-d">Log, artifacts, deployment record. Wrong here: leaked secret, no way back.</span></div>
</div>
<p>A DevOps intern in the first week often gets exactly this kind of task: "why is this job stuck pending", "why does deploy not see the variable", "the pipeline takes too long". When a question is new to you, say aloud: "First I will find which station it is stuck at".</p>

<h3>Read-the-file exercise: a pipeline with planted mistakes</h3>
<p>A realistic interview format: you are handed a CI file and asked "what do you see?". Here is <code>de-phong-van.gitlab-ci.yml</code> (the interview file) for LabFlow, the lab-room booking app used across the course. The token value is fake. <strong>Read for five minutes and write your notes before scrolling on.</strong> <code>deploy.sh</code> is an assumed deploy script name.</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  DEPLOY_TOKEN: gia-tri-gia-de-hoc

lint:
  stage: test
  script:
    - node --check src/server.mjs

test-api:
  stage: test
  script:
    - ./ci/test.sh

test-web:
  stage: test
  script:
    - echo "test web"

build:
  stage: build
  needs: [lint, test-api]
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" &gt; dist/version.txt

deploy-prod:
  stage: deploy
  needs: [build]
  environment: production
  when: manual
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
    policy: pull
  script:
    - ./deploy.sh dist</code></pre>
<p>One hint: the file is valid YAML (the configuration format). Every mistake is a mistake of thinking, so a syntax checker will not save you.</p>

<h3>Group 1: stages and needs</h3>
<p>stages are like shifts in a day: the next shift waits for the whole previous one. needs is like saying "as soon as dish A is done, start B". The full rules and the timing are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>. Interviews often go past speed: <strong>"One job fails; which jobs still run?"</strong></p>
<p>Try it before answering. Create <code>jgc-lab/b112</code> (the <code>jgc-lab</code> folder already has js-yaml from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>) and save there the file above and the fixed file (in the "Fix the file" section). Add the shared reader <code>doc-ci.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const KHOA_CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];

export function docCI(tep) {
  const y = yaml.load(fs.readFileSync(tep, 'utf8'));
  const jobs = Object.entries(y).filter(([k]) =&gt; !KHOA_CHUNG.includes(k) &amp;&amp; !k.startsWith('.'));
  return { ...y, jobs: Object.fromEntries(jobs) };
}</code></pre>
<p>Then <code>01-do-dau.mjs</code>:</p>
<pre><code class="language-javascript">import { docCI } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)');

function chay(ci, { dungNeeds, hong }) {
  const kq = {};
  const bac = (t) =&gt; ci.stages.indexOf(ci.jobs[t].stage);
  const ten = Object.keys(ci.jobs).sort((a, b) =&gt; bac(a) - bac(b));
  for (const t of ten) {
    const job = ci.jobs[t];
    const cho = dungNeeds &amp;&amp; job.needs ? job.needs : ten.filter((x) =&gt; bac(x) &lt; bac(t));
    if (cho.some((x) =&gt; kq[x] !== 'xanh')) kq[t] = 'bo qua';
    else if (job.when === 'manual' || job.rules?.some((r) =&gt; r.when === 'manual')) kq[t] = 'CHO BAM';
    else kq[t] = hong.includes(t) ? 'DO' : 'xanh';
  }
  return kq;
}

const HONG = 'test-web';
const de = docCI('de-phong-van.gitlab-ci.yml');
const sua = docCI('da-sua.gitlab-ci.yml');
const cot = {
  'chi stages': chay(de, { dungNeeds: false, hong: [HONG] }),
  'needs cua de': chay(de, { dungNeeds: true, hong: [HONG] }),
  'needs da sua': chay(sua, { dungNeeds: true, hong: [HONG] }),
};
console.log(&#96;Gia su: &#36;{HONG} DO&#96;);
console.log('job'.padEnd(13) + Object.keys(cot).map((c) =&gt; c.padEnd(15)).join(''));
for (const t of Object.keys(de.jobs)) {
  console.log(t.padEnd(13) + Object.values(cot).map((k) =&gt; k[t].padEnd(15)).join(''));
}</code></pre>
<p>Run <code>node 01-do-dau.mjs</code>. Output on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Gia su: test-web DO
job          chi stages     needs cua de   needs da sua   
lint         xanh           xanh           xanh           
test-api     xanh           xanh           xanh           
test-web     DO             DO             DO             
build        bo qua         xanh           bo qua         
deploy-prod  bo qua         CHO BAM        bo qua         </div>
<p>The labels are unaccented Vietnamese: <code>xanh</code> means passed, <code>DO</code> failed, <code>bo qua</code> skipped, <code>CHO BAM</code> waiting for a manual click; <code>Gia su</code> means "assume". The columns are "stages only", "the needs in the interview file" and "the fixed needs". Read the middle one: test-web fails, yet build still runs and the production deploy button is still available. The pipeline as a whole still counts as failed, but the button is already there.</p>
<p>The simulation keeps one rule: without <code>needs</code>, wait for every earlier stage to succeed; with <code>needs</code>, wait only for the named jobs. It ignores <code>allow_failure</code>, <code>when: always</code>, branch <code>rules</code> and runner scheduling.</p>
<p><strong>Sample answer:</strong> "stages put a barrier between phases. needs replaces that barrier with a list I write myself, so jobs start earlier. The price is that any name I forget is a check I lose. When I review a deploy job, I walk the arrows backwards and make sure every mandatory check is on the path."</p>
<table>
<thead><tr><th>Follow-up</th><th>Points to include</th></tr></thead>
<tbody>
<tr><td>What does <code>needs: []</code> mean?</td><td>Waits for nobody, starts when the pipeline is created; also downloads nobody's artifacts.</td></tr>
<tr><td>Whose artifacts does a <code>needs</code> job get?</td><td>Only those of the jobs listed in <code>needs</code>; they are not passed on transitively.</td></tr>
<tr><td>The needed job is excluded by <code>rules</code>?</td><td>The pipeline cannot be created unless you set <code>optional: true</code>. Never use that on a mandatory check.</td></tr>
<tr><td>Added <code>needs</code> but no faster?</td><td>No free slot, or the job you unblocked is not on the longest chain.</td></tr>
</tbody>
</table>

<h3>Group 2: cache and artifacts</h3>
<p>cache is the shared tool cupboard: lose it and you buy the tools again. artifacts are the crate handed to the next shift: lose it and the next shift cannot work. Cache keys are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>, and its self-check still holds: "if I wipe this, is the pipeline only slower, or broken?".</p>
<p>The usual follow-up: "You put <code>dist/</code> in the cache and the pipeline has been green for weeks. What is the harm?". "A file may be missing" is only half an answer. The worse case is <strong>the file is there, but it is old</strong>. <code>02-cache-cu.mjs</code> (stale cache) uses two folders as two runners, a real "server" on port 20440, and deploys two commits:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching');

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const p = (...x) =&gt; path.join(goc, ...x);
const chep = (tu, den) =&gt; fs.existsSync(tu) &amp;&amp; fs.cpSync(tu, den, { recursive: true });

const app = http.createServer((req, res) =&gt; {
  const tep = p('may-chu', 'version.txt');
  if (req.url === '/health') return res.end('ok');
  res.end(fs.readFileSync(tep, 'utf8'));
});

function build(commit, runner, cach) {
  const ws = p(&#96;build-&#36;{cach}-&#36;{commit}&#96;);
  fs.mkdirSync(path.join(ws, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(ws, 'dist', 'version.txt'), commit);
  const kho = cach === 'cache' ? p('runner', runner) : p('gitlab', commit);
  chep(path.join(ws, 'dist'), path.join(kho, 'dist'));
}

function deploy(commit, runner, cach) {
  const kho = cach === 'cache' ? p('runner', runner) : p('gitlab', commit);
  chep(path.join(kho, 'dist'), p('may-chu'));
}

try {
  await new Promise((ok, loi) =&gt; app.once('error', loi).listen(20440, '127.0.0.1', ok));
  const goi = async (u) =&gt; (await fetch(&#96;http://127.0.0.1:20440&#36;{u}&#96;)).text();
  for (const cach of ['cache', 'artifacts']) {
    fs.rmSync(p('runner'), { recursive: true, force: true });
    console.log(&#96;--- dist/ di bang &#36;{cach}&#96;);
    for (const [commit, mayBuild, mayDeploy] of [['c1', 'A', 'A'], ['c2', 'B', 'A']]) {
      build(commit, mayBuild, cach);
      deploy(commit, mayDeploy, cach);
      const song = await goi('/health');
      const dangChay = await goi('/version');
      const dung = dangChay === commit ? 'DUNG BAN' : 'SAI BAN';
      console.log(&#96;&#36;{commit}: build@&#36;{mayBuild} deploy@&#36;{mayDeploy} | health=&#36;{song} version=&#36;{dangChay} -&gt; &#36;{dung}&#96;);
    }
  }
} finally {
  app.closeAllConnections();
  app.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-cache-cu.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching
--- dist/ di bang cache
c1: build@A deploy@A | health=ok version=c1 -&gt; DUNG BAN
c2: build@B deploy@A | health=ok version=c1 -&gt; SAI BAN
--- dist/ di bang artifacts
c1: build@A deploy@A | health=ok version=c1 -&gt; DUNG BAN
c2: build@B deploy@A | health=ok version=c2 -&gt; DUNG BAN</div>
<p><code>DUNG BAN</code> means right version, <code>SAI BAN</code> wrong version, <code>di bang</code> "travels by". The second line is the point. Commit <code>c2</code> was built on runner B, but the deploy job landed on runner A. A's cupboard still held the <code>dist/</code> of <code>c1</code>. The deploy job raised no error, <code>/health</code> returned <code>ok</code>, and users were on the old version. With artifacts, GitLab keeps the result of that exact pipeline and any runner can fetch it.</p>
<p>The simulation keeps: cache is local to each runner (when distributed cache, a shared cache, is not enabled), artifacts follow the pipeline. It ignores containers, compression, expiry and the cache key suffix for protected branches.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing "health returns 200, so the deploy is right".</strong> The old version is healthy too. A smoke test (quick check after deploy) should compare the running version with the commit just deployed, for example a route returning <code>$CI_COMMIT_SHORT_SHA</code>, and exit non-zero on a mismatch.</p></div>
<div class="note-ct"><p>cuongthai.com has two lessons of the same family. On 02/07/2026 production ran a half-built version whose <code>/api/v1/gifs</code> route returned 404; a smoke test blocking 404 followed. On 23/09/2026 the deploy script pushed <code>HEAD</code> as it was at push time instead of the deployed commit, so 26 undeployed commits reached GitHub. The fix: pin the commit SHA at the very start. A good interview answer does the same: always say exactly which version.</p></div>
<p><strong>Sample answer:</strong> "Cache saves repeated work and is not guaranteed to be there or to be fresh, so the job must be able to rebuild it. Artifacts are the output of this exact pipeline, with an expiry. npm's download folder goes into cache; <code>dist/</code> goes into artifacts."</p>

<h3>Group 3: runners and executors</h3>
<p>A runner is like a casual worker who walks up to the job board and asks for work. The executor is where that person works: on the shared bench, or in a fresh room per ticket. Details are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>. Be able to draw these four layers on paper:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitLab server</span><span class="lz-v">Holds pipelines, variables, artifacts. Does not call into the runner machine.</span></div>
<div class="lz-layer"><span class="lz-k">GitLab Runner process</span><span class="lz-v">Calls out to ask for jobs. <code>concurrent</code> in <code>config.toml</code> caps jobs at one time.</span></div>
<div class="lz-layer"><span class="lz-k">Executor</span><span class="lz-v"><code>shell</code> runs directly on the machine; <code>docker</code> one container per job; <code>kubernetes</code> one pod per job.</span></div>
<div class="lz-layer"><span class="lz-k">Job environment</span><span class="lz-v">Fetch code, restore cache and artifacts, run <code>script</code>.</span></div>
</div>
<p><strong>Runner scope</strong> (a very common question, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a> again): an <strong>instance runner</strong> serves every project on that GitLab installation, a <strong>group runner</strong> serves the projects in one group and its subgroups, a <strong>project runner</strong> serves only the projects it is attached to. A production deploy runner should be a dedicated project or group runner, marked protected, not a shared instance runner.</p>
<p><strong>Tell the two illnesses apart.</strong> Newcomers mix these up most.</p>
<table>
<thead><tr><th>Symptom</th><th>Meaning</th><th>Where to look</th></tr></thead>
<tbody>
<tr><td>pending, no log yet</td><td>No runner has taken it</td><td>On the Settings → CI/CD → Runners page: online, all tags, accepts untagged jobs, protected, paused. For a free slot, check <code>concurrent</code>/<code>limit</code> in <code>config.toml</code> on the runner machine and the jobs now running</td></tr>
<tr><td>failed, log shows your commands</td><td>A command in the job returned non-zero</td><td>Read the first error line in the job log</td></tr>
<tr><td>failed before reaching <code>script</code></td><td>Preparing the environment broke: image pull, code fetch</td><td>Top of the log, then the executor configuration</td></tr>
</tbody>
</table>
<p><strong>Sample answer:</strong> "The runner asks for work, so it can sit behind a firewall as long as it can reach GitLab. A runner takes a job only if it has all of the job's tags; it must also be online, not paused and have a free slot, and if it is a protected runner the job must belong to a protected branch or tag. The executor sets the level of isolation; I would pick docker for one container per job, but I do not call that absolute isolation: <code>privileged</code> (almost host-level rights), a mounted <code>docker.sock</code> or shared volumes all punch holes in it."</p>
<p>Follow-up: "Is the shell executor still usable?". According to GitLab's Executors page (read while writing lesson 6.3), it is in maintenance mode. You may still meet it in older projects, and you should not swap it on your own.</p>

<h3>Group 4: protecting variables and environments</h3>
<p>A protected variable is a key handed only to the production shift. The classic question: "A developer without production rights wants the deploy token. What stops them?". Do not answer with the single word "Protected". Name each door:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Protected branch</div><div class="lz-nsub">Limits who can push and merge into <code>main</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Protected variable + environment scope</div><div class="lz-nsub">Only pipelines on protected branches/tags receive it, and only jobs declaring the matching environment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Protected runner</div><div class="lz-nsub">The deploy machine refuses jobs from ordinary branches.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Protected environment</div><div class="lz-nsub">The list of who may deploy. Premium and Ultimate tiers only.</div></div></div>
</div>
<div class="callout warn"><p><strong>The biggest limit, say it yourself:</strong> code already merged into <code>main</code> runs with the real token and can send it elsewhere, and anyone with the Maintainer role or higher can manage variables in Settings. So the doors above only work if every change to <code>.gitlab-ci.yml</code> and the deploy script reaches <code>main</code> through a merge request reviewed by someone else, and few people hold the Maintainer role (unless a variable is "hidden", they can view its value).</p>
<p>Note: GitLab can only enforce approval (required approvals) on the Premium and Ultimate tiers. On Free, approval is optional, so "reviewed by someone else" is a convention the team has to keep itself.</p></div>
<p>Write the assumed settings into <code>cai-dat.yml</code> (settings). This format belongs to the simulation, it is not GitLab configuration:</p>
<pre><code class="language-yaml">nhanh_bao_ve: [main]
bien:
  DEPLOY_TOKEN: { protected: true, scope: production }
runner:
  jgc-lab-mac: { tags: [jgc-lab], protected: false }
  may-prod: { tags: [jgc-prod], protected: true }</code></pre>
<p>Then <code>03-ai-nhan.mjs</code> (who receives):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables và /ci/runners');
const cd = yaml.load(fs.readFileSync('cai-dat.yml', 'utf8'));

function xet(nhanh, job, bien = cd.bien.DEPLOY_TOKEN) {
  const baoVe = cd.nhanh_bao_ve.includes(nhanh);
  const runner = Object.entries(cd.runner).find(
    ([, r]) =&gt; job.tags.every((t) =&gt; r.tags.includes(t)) &amp;&amp; (!r.protected || baoVe),
  );
  if (!runner) return 'PENDING, khong runner nao nhan';
  const nhan = (!bien.protected || baoVe) &amp;&amp; bien.scope === job.environment;
  return &#96;chay tren &#36;{runner[0]}, DEPLOY_TOKEN: &#36;{nhan ? 'CO' : 'rong'}&#96;;
}

const job = (tag, environment) =&gt; ({ tags: [tag], environment });
const ca = [
  ['main, job deploy dung', 'main', job('jgc-prod', 'production')],
  ['nhanh la, goi runner prod', 'thu-trom', job('jgc-prod', 'production')],
  ['nhanh la, doi sang tag lab', 'thu-trom', job('jgc-lab', 'production')],
  ['main, quen environment', 'main', job('jgc-prod', undefined)],
];
for (const [ten, nhanh, j] of ca) console.log(&#96;&#36;{ten.padEnd(28)} -&gt; &#36;{xet(nhanh, j)}&#96;);
console.log('--- neu ai do TAT Protected cua bien');
const ho = { protected: false, scope: 'production' };
console.log(&#96;&#36;{ca[2][0].padEnd(28)} -&gt; &#36;{xet('thu-trom', ca[2][2], ho)}&#96;);</code></pre>
<p>Run <code>node 03-ai-nhan.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables và /ci/runners
main, job deploy dung        -&gt; chay tren may-prod, DEPLOY_TOKEN: CO
nhanh la, goi runner prod    -&gt; PENDING, khong runner nao nhan
nhanh la, doi sang tag lab   -&gt; chay tren jgc-lab-mac, DEPLOY_TOKEN: rong
main, quen environment       -&gt; chay tren may-prod, DEPLOY_TOKEN: rong
--- neu ai do TAT Protected cua bien
nhanh la, doi sang tag lab   -&gt; chay tren jgc-lab-mac, DEPLOY_TOKEN: CO</div>
<p>Read from the top. The Vietnamese labels, in order: correct deploy job on main; unknown branch asking for the production runner; unknown branch switching to the lab tag; on main but environment forgotten. <code>chay tren</code> means "runs on", <code>CO</code> "present", <code>rong</code> "empty".</p>
<ul>
<li>On <code>main</code>, the correct job gets the token and runs on the production machine.</li>
<li>On an unknown branch, asking for the production tag leaves the job pending: the protected runner refuses.</li>
<li>Switching to the lab tag lets the job run, because <strong>whoever can edit the CI file can choose the tag</strong>. The remaining door is the protected variable: the token is empty.</li>
<li>Forget <code>environment</code> and the variable scoped to <code>production</code> never reaches the job, even on <code>main</code>.</li>
<li>Last line: someone unticked Protected "to fix the empty variable". The unknown branch gets the token at once.</li>
</ul>
<p>The simulation keeps: all tags must match, protected runners, filtering by Protected and exact-name scope. It ignores user permissions, merge request pipelines, wildcard scopes and protected environments.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — saying "it is Masked, so it is safe".</strong> Masking only replaces the exact stored string when it is printed to the log. The job still receives the real value and can send it anywhere. Masking is neither encryption nor access control. Masking rules and leak paths are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</p></div>
<p><strong>A real attacker story:</strong> in 2021 Codecov announced that its Bash Uploader script had been modified to send CI environment variables out, and customers had to rotate (replace) every secret in CI. The lesson for your answer: everything that runs in a job can see the job's variables. So a job should receive only the secrets it needs, and a downloaded script should be pinned and checked before it runs.</p>

<h3>Fix the file: grade your own answer</h3>
<p>Here is the fixed version, <code>da-sua.gitlab-ci.yml</code>. The <code>DEPLOY_TOKEN</code> variable leaves Git and lives in Settings → CI/CD → Variables, marked Protected and Masked, with scope <code>production</code>.</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

default:
  image: node:22
  tags: [jgc-lab]

lint:
  stage: test
  script:
    - node --check src/server.mjs

test-api:
  stage: test
  script:
    - ./ci/test.sh

test-web:
  stage: test
  script:
    - echo "test web"

build:
  stage: build
  needs: [lint, test-api, test-web]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" &gt; dist/version.txt
  artifacts:
    paths: [dist/]
    expire_in: 1 week

deploy-prod:
  stage: deploy
  tags: [jgc-prod]
  needs: [build]
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - 'test -n "$DEPLOY_TOKEN" || { echo "thieu DEPLOY_TOKEN"; exit 1; }'
    - ./deploy.sh dist</code></pre>
<p><code>04-soi-de.mjs</code> (inspect the file) turns the things you should spot into rules:</p>
<pre><code class="language-javascript">import { docCI } from './doc-ci.mjs';

const tep = process.argv[2] ?? 'de-phong-van.gitlab-ci.yml';
const ci = docCI(tep);
const loi = [];

function truocDo(ten, thay = new Set()) {
  for (const n of ci.jobs[ten].needs ?? []) {
    if (!thay.has(n)) { thay.add(n); truocDo(n, thay); }
  }
  return thay;
}

for (const [k, v] of Object.entries(ci.variables ?? {})) {
  if (/TOKEN|PASSWORD|SECRET|KEY/.test(k) &amp;&amp; v) loi.push(&#96;variables: &#36;{k} nam trong Git&#96;);
}
for (const [ten, j] of Object.entries(ci.jobs)) {
  if (j.cache?.paths?.includes('dist/')) loi.push(&#96;&#36;{ten}: dist/ di bang cache&#96;);
  const env = j.environment?.name ?? j.environment;
  if (env !== 'production') continue;
  const thieu = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].stage === 'test' &amp;&amp; !truocDo(ten).has(t));
  if (thieu.length) loi.push(&#96;&#36;{ten}: khong cho &#36;{thieu.join(', ')}&#96;);
  const tags = j.tags ?? ci.default?.tags ?? [];
  if (!tags.includes('jgc-prod')) loi.push(&#96;&#36;{ten}: chung runner voi job thuong (&#36;{tags.join(', ')})&#96;);
  const bam = j.rules?.some((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false);
  if (!bam) loi.push(&#96;&#36;{ten}: thieu cong bam tay CHAN pipeline&#96;);
  if (!j.rules?.some((r) =&gt; r.if?.includes('$CI_DEFAULT_BRANCH'))) loi.push(&#96;&#36;{ten}: khong gioi han nhanh&#96;);
  if (!j.resource_group) loi.push(&#96;&#36;{ten}: thieu resource_group&#96;);
}

console.log(&#96;== &#36;{tep}: &#36;{loi.length} diem&#96;);
loi.forEach((l, i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{l}&#96;));</code></pre>
<p>Run <code>node 04-soi-de.mjs</code>, then <code>node 04-soi-de.mjs da-sua.gitlab-ci.yml</code>:</p>
<div class="out">== de-phong-van.gitlab-ci.yml: 8 diem
1. variables: DEPLOY_TOKEN nam trong Git
2. build: dist/ di bang cache
3. deploy-prod: dist/ di bang cache
4. deploy-prod: khong cho test-web
5. deploy-prod: chung runner voi job thuong (jgc-lab)
6. deploy-prod: thieu cong bam tay CHAN pipeline
7. deploy-prod: khong gioi han nhanh
8. deploy-prod: thieu resource_group
== da-sua.gitlab-ci.yml: 0 diem</div>
<table>
<thead><tr><th>Finding</th><th>Station</th><th>What to tell the interviewer</th></tr></thead>
<tbody>
<tr><td>1. Token in Git</td><td>4</td><td>Anyone who reads the repo sees it. Rotate the token first, then clean the file.</td></tr>
<tr><td>2, 3. <code>dist/</code> in cache</td><td>4</td><td>An old version can be deployed with a green job.</td></tr>
<tr><td>4. Does not wait for test-web</td><td>2</td><td>A test fails and the deploy button is still there.</td></tr>
<tr><td>5. Shared runner</td><td>3</td><td>The production job runs next to jobs from every branch.</td></tr>
<tr><td>6. Job-level <code>when: manual</code></td><td>2</td><td>Defaults to <code>allow_failure: true</code>: the pipeline can be green with nothing deployed.</td></tr>
<tr><td>7. No branch limit</td><td>1</td><td>Every branch gets a production deploy button.</td></tr>
<tr><td>8. No <code>resource_group</code></td><td>2</td><td>Two pipelines can deploy on top of each other.</td></tr>
</tbody>
</table>
<p>This checker only knows the rules I wrote for this file. "0 diem" (zero findings) does not mean the file is safe: it does not look at Settings permissions or inside <code>deploy.sh</code>, and cannot know whether the <code>jgc-prod</code> runner is really protected. Saying this limit out loud in an interview counts in your favour.</p>

<h3>The bridge question: you already know GitHub Actions</h3>
<p>If your CV is strong on GitHub Actions, prepare for "how do the two differ". Do not recite features; name where people stumble.</p>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Job order</td><td>Parallel, add <code>needs</code> to wait</td><td>By <code>stages</code>, add <code>needs</code> to wait less</td></tr>
<tr><td>Choosing a machine</td><td><code>runs-on</code></td><td><code>tags</code></td></tr>
<tr><td>Passing files between jobs</td><td>Upload then download with the artifact actions</td><td>The <code>artifacts</code> keyword; later jobs download automatically</td></tr>
<tr><td>Queuing deploys</td><td><code>concurrency</code></td><td><code>resource_group</code></td></tr>
</tbody>
</table>
<p>The two queuing keywords do not treat waiting jobs identically; if pressed, say you would check the documentation rather than guess. The full three-platform table is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">lesson 9.4</a>.</p>

<h3>Try it on your own GitLab</h3>
<p>You need the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from lesson 0.1. Work on a throwaway branch, not on <code>main</code>.</p>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list

cd ../labflow
git switch -c thu-11-2
cp ../b112/de-phong-van.gitlab-ci.yml .gitlab-ci.yml
<span class="tok-comment"># edit the test-web job: replace the echo line with: - exit 1</span>
git commit -am "thu de phong van: test-web do"
git push -u origin thu-11-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner, and the lesson does not use Docker) — on your machine you should see:</strong> the runner reported as still valid and present in the list. In the <code>thu-11-2</code> pipeline, test-web fails but build still runs, and deploy-prod has a manual button. <strong>Do not press it</strong>. Then swap in <code>da-sua.gitlab-ci.yml</code> (keep test-web failing) and push again: build does not run, and this branch has no deploy-prod job. Done when: you can point at the pipeline graph and explain both runs.</p></div>
<p>Before pushing you can also paste the file into the pipeline editor (the web CI editor) to catch syntax errors. It will not report the eight findings above.</p>

<h3>cuongthai.com: when you do not need all this yet</h3>
<p>cuongthai.com currently builds images on a home machine, the VPS only pulls and swaps, deploys go through one hand-run script, secrets sit in a <code>.env</code> file on the VPS, and GitHub Actions only lints and type-checks. For one person and one VPS that is enough: no production runner, no protected environment. The worthwhile parts are already there: a single deploy path (after two deploy workflows raced each other on 03/07 and 06/07/2026) and a smoke test. Once several people push code, you need to know who deployed what, or a client requires self-hosted GitLab, the doors above become worth the effort.</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> lives in the repository and is reviewed through merge requests like code.</li>
<li>Shared templates are pulled in with <code>include</code> and pinned to a version (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>).</li>
<li>The production deploy runner is separate and protected; production variables are scoped and Protected.</li>
<li>Production deploys need a click or an approval, one job at a time.</li>
<li>Interns are typically asked to fix a red pipeline, shorten one job, or add a scan stage. They usually cannot change production variables, and that is normal.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "You push a commit. What happens until you see a log?"</strong><br>Sample answer: "GitLab reads the CI file and evaluates <code>rules</code> to create the pipeline and jobs; an eligible job waits; a matching runner asks for it; the executor sets up the environment, fetches code and runs the script; the log streams back." Follow-up: "why does the runner have to ask?" So the runner machine needs no inbound port. Common mistake: "GitLab SSHes into the runner".</p>
<p><strong>2. (Intern/fresher) "The pipeline is green but the client says the feature is not live. What do you check?"</strong><br>Sample answer: "Whether the deploy job exists and actually ran or is still waiting for a click; which commit the Environments page records; whether the image or files deployed belong to that commit." Follow-up: "why can a green job leave the app unchanged?" GitLab only records the script's exit code. Common mistake: telling the client to clear the browser cache before checking the version.</p>
<p><strong>3. (1–2 years) "Two people merge a minute apart and production ends up on the older version. Why, and how do you fix it?"</strong><br>Sample answer: "The older pipeline can deploy after the newer one. I add <code>resource_group</code> so they do not overlap, enable Prevent outdated deployment jobs so the older job is blocked, and check the version after deploy." Follow-up: "why is <code>resource_group</code> not enough?" It queues jobs but does not guarantee order by default. Common mistake: "ask people not to merge at the same time".</p>
<p><strong>4. (3+ years) "A production token may have leaked in a job log. What do you do in the first hour?"</strong><br>Sample answer: "Revoke and reissue the token first; erase that job log; check where the token has been used; find the leak path (unprotected variable, a command printing it, an external script); add a guard and write up what happened." Follow-up: "why is erasing the log not enough?" The value may already have been read or copied; only revoking makes it useless. Common mistake: turning on Masked and calling it done. Presenting a whole pipeline in two minutes comes in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">lesson 11.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Cover the rest, read <code>de-phong-van.gitlab-ci.yml</code> for five minutes and list findings by danger. Run <code>node 04-soi-de.mjs</code> to compare.</li>
<li>In <code>01-do-dau.mjs</code>, change the <code>HONG</code> constant (the failing job) from <code>test-web</code> to <code>lint</code>. Predict the table first, then run.</li>
<li>In <code>02-cache-cu.mjs</code>, build and deploy <code>c2</code> on runner A. Predict the result line, then explain why this luck is dangerous.</li>
<li>Record a 90-second answer to "a developer wants the deploy token", naming all four doors and which tiers have the fourth.</li>
</ol>
<p><strong>Done when:</strong> you find at least five of the seven groups of mistakes in the table (findings 2 and 3 count as one); in step 2 the "needs cua de" column shows build as <code>bo qua</code> because build does need lint; in step 3 the cache line for <code>c2</code> becomes <code>DUNG BAN</code> and you can say why that is only luck; the recording is at most 90 seconds.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">needs / DAG</span><span class="v">A job waits only for the jobs it names.</span></div>
<div class="kv"><span class="k">cache</span><span class="v">Kept to avoid repeating work; not guaranteed present or fresh.</span></div>
<div class="kv"><span class="k">artifacts</span><span class="v">A job's output, stored in GitLab, with an expiry.</span></div>
<div class="kv"><span class="k">executor</span><span class="v">How the runner creates the place where a job runs.</span></div>
<div class="kv"><span class="k">environment scope</span><span class="v">A variable reaches only jobs whose environment matches.</span></div>
<div class="kv"><span class="k">resource_group</span><span class="v">Only one job of the same group runs at a time.</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A few quick checks after deploy to catch major breakage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>For a new question, follow five stations: present, when, who, receives, leaves.</li>
<li><code>needs</code> starts jobs earlier, but the barrier before deploy becomes your responsibility.</li>
<li>Cache is for speed, artifacts are for correctness; <code>dist/</code> in cache can ship an old version while green.</li>
<li>pending means nobody took it; failed means it ran, or broke while being set up.</li>
<li>Production secrets need several doors: protected branch, scoped protected variable, separate runner, and a protected environment if your tier has it.</li>
<li>State the limit of your answer, and only tell what you have done.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, rules, cache, artifacts, environment, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching</span><span class="lc-sub">How cache differs from artifacts, and where cache lives.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/executors/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Executors</span><span class="lc-sub">Compare shell, docker, kubernetes and their isolation.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected, masked, precedence and security warnings.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Deployments, environment protection and rollback.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">The official notice about the CI script that sent variables out.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Phỏng vấn GitLab CI</span>
<h2>Muốn trả lời câu hỏi GitLab CI, hãy đi theo đời của một job: nó có mặt không, khi nào chạy, chạy ở đâu và nhận được gì</h2>
<p class="lead">Bài này gom bốn nhóm câu hay gặp: stages và needs, cache và artifacts, runner và executor (cách runner chạy job), bảo vệ biến và environment (môi trường triển khai). Học xong bạn đọc được một tệp <code>.gitlab-ci.yml</code> lạ ngay trong phòng phỏng vấn, chỉ ra chỗ nguy hiểm và nói được vì sao.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">interview-prep 5.3</a>: câu hỏi CI/CD chung (bí mật, quay lui, smoke test). Ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4</a>: environment và người duyệt. Bài này không giảng lại, chỉ làm phần riêng của GitLab.</p></div>
<p>Mỗi câu trả lời nên giữ khung bốn phần của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">bài 11.1</a>: nói đúng, nói vì sao, đưa bằng chứng, nói giới hạn.</p>

<h3>Năm câu hỏi đi theo đời một job</h3>
<p>Hãy nghĩ tới một kiện hàng. Muốn biết vì sao nó chưa tới, bạn lần theo từng trạm: có được nhận gửi không, đang chờ chuyến nào, ai chở, trong thùng có gì. Job của GitLab cũng đi qua các trạm như vậy. Gần như mọi câu phỏng vấn rơi vào một trạm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Job có mặt không?</span><span class="lz-d"><code>workflow:rules</code> và <code>rules</code> quyết định (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>). Sai ở đây: job biến mất, pipeline vẫn xanh.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Khi nào được chạy?</span><span class="lz-d"><code>stages</code>, <code>needs</code>, <code>when</code>. Sai ở đây: deploy trước khi test xong.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Ai chạy?</span><span class="lz-d">Runner đủ tag, đúng quyền protected; executor tạo môi trường. Sai ở đây: job pending.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Nhận được gì?</span><span class="lz-d">Biến, cache, artifacts. Sai ở đây: biến rỗng, tệp cũ, thiếu tệp.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Để lại gì?</span><span class="lz-d">Log, artifacts, bản ghi deployment. Sai ở đây: lộ bí mật, không lùi được.</span></div>
</div>
<p>Intern DevOps tuần đầu hay nhận đúng loại việc này: "job này sao cứ pending", "sao deploy không thấy biến", "pipeline lâu quá". Gặp câu lạ, bạn nói thành tiếng: "Em xem nó kẹt ở trạm nào trước".</p>

<h3>Đề đọc tệp: một pipeline có lỗi cố ý</h3>
<p>Một kiểu đề thực tế: người phỏng vấn đưa tệp CI và hỏi "em thấy gì?". Đây là <code>de-phong-van.gitlab-ci.yml</code> của LabFlow (app đặt phòng lab dùng suốt khoá). Giá trị token là chữ giả. <strong>Đọc năm phút, ghi ra giấy trước khi kéo xuống.</strong> <code>deploy.sh</code> là tên script deploy giả định.</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  DEPLOY_TOKEN: gia-tri-gia-de-hoc

lint:
  stage: test
  script:
    - node --check src/server.mjs

test-api:
  stage: test
  script:
    - ./ci/test.sh

test-web:
  stage: test
  script:
    - echo "test web"

build:
  stage: build
  needs: [lint, test-api]
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" &gt; dist/version.txt

deploy-prod:
  stage: deploy
  needs: [build]
  environment: production
  when: manual
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
    policy: pull
  script:
    - ./deploy.sh dist</code></pre>
<p>Gợi ý duy nhất: tệp này đúng cú pháp YAML (định dạng tệp cấu hình). Mọi lỗi đều là lỗi suy nghĩ, nên công cụ kiểm cú pháp sẽ không cứu bạn.</p>

<h3>Nhóm 1: stages và needs</h3>
<p>stages (chặng) giống các ca làm trong ngày: ca sau chờ ca trước xong hết. needs (cần) giống câu "làm xong món A thì làm B ngay". Luật đầy đủ và cách tính giờ đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>. Câu phỏng vấn hay đi xa hơn tốc độ: <strong>"Một job đỏ thì job nào còn chạy?"</strong></p>
<p>Chạy thử trước khi trả lời. Tạo thư mục <code>jgc-lab/b112</code> (thư mục <code>jgc-lab</code> đã cài js-yaml từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>), lưu tệp đề ở trên và tệp đã sửa (ở mục "Sửa đề") vào đó. Thêm tệp đọc chung <code>doc-ci.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const KHOA_CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];

export function docCI(tep) {
  const y = yaml.load(fs.readFileSync(tep, 'utf8'));
  const jobs = Object.entries(y).filter(([k]) =&gt; !KHOA_CHUNG.includes(k) &amp;&amp; !k.startsWith('.'));
  return { ...y, jobs: Object.fromEntries(jobs) };
}</code></pre>
<p>Rồi <code>01-do-dau.mjs</code>:</p>
<pre><code class="language-javascript">import { docCI } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)');

function chay(ci, { dungNeeds, hong }) {
  const kq = {};
  const bac = (t) =&gt; ci.stages.indexOf(ci.jobs[t].stage);
  const ten = Object.keys(ci.jobs).sort((a, b) =&gt; bac(a) - bac(b));
  for (const t of ten) {
    const job = ci.jobs[t];
    const cho = dungNeeds &amp;&amp; job.needs ? job.needs : ten.filter((x) =&gt; bac(x) &lt; bac(t));
    if (cho.some((x) =&gt; kq[x] !== 'xanh')) kq[t] = 'bo qua';
    else if (job.when === 'manual' || job.rules?.some((r) =&gt; r.when === 'manual')) kq[t] = 'CHO BAM';
    else kq[t] = hong.includes(t) ? 'DO' : 'xanh';
  }
  return kq;
}

const HONG = 'test-web';
const de = docCI('de-phong-van.gitlab-ci.yml');
const sua = docCI('da-sua.gitlab-ci.yml');
const cot = {
  'chi stages': chay(de, { dungNeeds: false, hong: [HONG] }),
  'needs cua de': chay(de, { dungNeeds: true, hong: [HONG] }),
  'needs da sua': chay(sua, { dungNeeds: true, hong: [HONG] }),
};
console.log(&#96;Gia su: &#36;{HONG} DO&#96;);
console.log('job'.padEnd(13) + Object.keys(cot).map((c) =&gt; c.padEnd(15)).join(''));
for (const t of Object.keys(de.jobs)) {
  console.log(t.padEnd(13) + Object.values(cot).map((k) =&gt; k[t].padEnd(15)).join(''));
}</code></pre>
<p>Chạy <code>node 01-do-dau.mjs</code>. Output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Gia su: test-web DO
job          chi stages     needs cua de   needs da sua   
lint         xanh           xanh           xanh           
test-api     xanh           xanh           xanh           
test-web     DO             DO             DO             
build        bo qua         xanh           bo qua         
deploy-prod  bo qua         CHO BAM        bo qua         </div>
<p>Chữ trong bảng viết không dấu: <code>xanh</code> là thành công, <code>DO</code> là hỏng, <code>bo qua</code> là không chạy (skipped), <code>CHO BAM</code> là có nút bấm tay. Đọc cột giữa: test-web đỏ, vậy mà build vẫn chạy và nút deploy production vẫn sáng. Pipeline cuối cùng vẫn bị tính là hỏng, nhưng nút bấm thì đã ở đó.</p>
<p>Mô phỏng chỉ giữ một luật: không có <code>needs</code> thì chờ mọi chặng trước thành công, có <code>needs</code> thì chỉ chờ job được kể tên. Nó bỏ qua <code>allow_failure</code>, <code>when: always</code>, <code>rules</code> theo nhánh và việc xếp runner.</p>
<p><strong>Trả lời mẫu:</strong> "stages tạo hàng rào theo chặng. needs thay hàng rào đó bằng danh sách em tự kể, nên job bắt đầu sớm hơn. Đổi lại, em quên tên nào là mất lớp kiểm đó. Khi review job deploy, em lần ngược mũi tên xem mọi phép kiểm bắt buộc có nằm trên đường không."</p>
<table>
<thead><tr><th>Câu đào sâu</th><th>Ý phải có</th></tr></thead>
<tbody>
<tr><td><code>needs: []</code> nghĩa là gì?</td><td>Không chờ ai, chạy ngay khi pipeline được tạo; cũng không tải artifacts của ai.</td></tr>
<tr><td>Job có <code>needs</code> nhận artifacts của ai?</td><td>Chỉ của job kể trong <code>needs</code>, không đi bắc cầu.</td></tr>
<tr><td>Job được cần bị <code>rules</code> loại?</td><td>Pipeline không tạo được, trừ khi khai <code>optional: true</code>. Đừng dùng cho phép kiểm bắt buộc.</td></tr>
<tr><td>Thêm <code>needs</code> mà không nhanh hơn?</td><td>Hết chỗ chạy, hoặc job vừa gỡ chờ không nằm trên chuỗi dài nhất.</td></tr>
</tbody>
</table>

<h3>Nhóm 2: cache và artifacts</h3>
<p>cache (bộ đệm) là tủ đồ dùng chung: mất thì đi mua lại. artifacts (tệp kết quả) là thùng hàng giao cho ca sau: mất thì ca sau không làm được. Cách đặt khoá cache đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>. Câu tự kiểm của bài đó vẫn đúng: "xoá sạch thứ này thì chỉ chậm, hay hỏng?".</p>
<p>Người phỏng vấn thường hỏi tiếp: "Em để <code>dist/</code> vào cache, pipeline xanh suốt. Vậy hại gì?". Đáp "có thể thiếu tệp" mới đúng một nửa. Trường hợp tệ hơn là <strong>có tệp, nhưng là tệp cũ</strong>. Chương trình <code>02-cache-cu.mjs</code> dựng hai "runner" (máy chạy job) bằng hai thư mục, một "máy chủ" thật ở cổng 20440, rồi deploy hai commit:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching');

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const p = (...x) =&gt; path.join(goc, ...x);
const chep = (tu, den) =&gt; fs.existsSync(tu) &amp;&amp; fs.cpSync(tu, den, { recursive: true });

const app = http.createServer((req, res) =&gt; {
  const tep = p('may-chu', 'version.txt');
  if (req.url === '/health') return res.end('ok');
  res.end(fs.readFileSync(tep, 'utf8'));
});

function build(commit, runner, cach) {
  const ws = p(&#96;build-&#36;{cach}-&#36;{commit}&#96;);
  fs.mkdirSync(path.join(ws, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(ws, 'dist', 'version.txt'), commit);
  const kho = cach === 'cache' ? p('runner', runner) : p('gitlab', commit);
  chep(path.join(ws, 'dist'), path.join(kho, 'dist'));
}

function deploy(commit, runner, cach) {
  const kho = cach === 'cache' ? p('runner', runner) : p('gitlab', commit);
  chep(path.join(kho, 'dist'), p('may-chu'));
}

try {
  await new Promise((ok, loi) =&gt; app.once('error', loi).listen(20440, '127.0.0.1', ok));
  const goi = async (u) =&gt; (await fetch(&#96;http://127.0.0.1:20440&#36;{u}&#96;)).text();
  for (const cach of ['cache', 'artifacts']) {
    fs.rmSync(p('runner'), { recursive: true, force: true });
    console.log(&#96;--- dist/ di bang &#36;{cach}&#96;);
    for (const [commit, mayBuild, mayDeploy] of [['c1', 'A', 'A'], ['c2', 'B', 'A']]) {
      build(commit, mayBuild, cach);
      deploy(commit, mayDeploy, cach);
      const song = await goi('/health');
      const dangChay = await goi('/version');
      const dung = dangChay === commit ? 'DUNG BAN' : 'SAI BAN';
      console.log(&#96;&#36;{commit}: build@&#36;{mayBuild} deploy@&#36;{mayDeploy} | health=&#36;{song} version=&#36;{dangChay} -&gt; &#36;{dung}&#96;);
    }
  }
} finally {
  app.closeAllConnections();
  app.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-cache-cu.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/caching
--- dist/ di bang cache
c1: build@A deploy@A | health=ok version=c1 -&gt; DUNG BAN
c2: build@B deploy@A | health=ok version=c1 -&gt; SAI BAN
--- dist/ di bang artifacts
c1: build@A deploy@A | health=ok version=c1 -&gt; DUNG BAN
c2: build@B deploy@A | health=ok version=c2 -&gt; DUNG BAN</div>
<p>Dòng thứ hai là điểm cần nhớ. Commit <code>c2</code> được build trên runner B, nhưng job deploy rơi vào runner A. Tủ của A còn <code>dist/</code> của <code>c1</code>. Job deploy không lỗi, <code>/health</code> trả <code>ok</code>, còn người dùng đang chạy bản cũ. Với artifacts, GitLab giữ kết quả của đúng pipeline đó, runner nào cũng lấy được.</p>
<p>Mô phỏng giữ: cache nằm riêng từng runner (khi không bật distributed cache, tức cache dùng chung), artifacts đi theo pipeline. Nó bỏ qua container, nén tệp, hạn giữ và đuôi khoá theo nhánh được bảo vệ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin "health trả 200 là deploy đúng".</strong> Bản cũ cũng khoẻ. Smoke test (kiểm nhanh sau deploy) nên so phiên bản đang chạy với commit vừa deploy, ví dụ một route trả <code>$CI_COMMIT_SHORT_SHA</code>, và thoát khác 0 khi lệch.</p></div>
<div class="note-ct"><p>cuongthai.com có hai bài học cùng họ. Ngày 02/07/2026 production chạy một bản dựng dở, route <code>/api/v1/gifs</code> trả 404, từ đó có smoke test chặn 404. Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub. Cách sửa: chốt mã commit (SHA) ngay lúc bắt đầu. Câu trả lời phỏng vấn tốt cũng vậy: luôn nói rõ "đúng bản nào".</p></div>
<p><strong>Trả lời mẫu:</strong> "cache để đỡ làm lại, không bảo đảm còn hay mới, nên job phải tự tạo lại được. artifacts là kết quả của đúng pipeline này, có hạn giữ. Thư mục tải của npm em cho vào cache; <code>dist/</code> em cho vào artifacts."</p>

<h3>Nhóm 3: runner và executor</h3>
<p>Runner giống công nhân thời vụ tự tới bảng phân công xin việc. Executor là chỗ người đó làm: ngay trên bàn chung của xưởng, hay mỗi phiếu một phòng mới. Chi tiết đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>. Hãy vẽ được bốn tầng này trên giấy:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy chủ GitLab</span><span class="lz-v">Giữ pipeline, biến, artifacts. Không tự gọi vào máy runner.</span></div>
<div class="lz-layer"><span class="lz-k">Tiến trình GitLab Runner</span><span class="lz-v">Gọi đi xin job. <code>concurrent</code> trong <code>config.toml</code> giới hạn số job cùng lúc.</span></div>
<div class="lz-layer"><span class="lz-k">Executor</span><span class="lz-v"><code>shell</code> chạy thẳng trên máy; <code>docker</code> mỗi job một container; <code>kubernetes</code> mỗi job một pod.</span></div>
<div class="lz-layer"><span class="lz-k">Môi trường của job</span><span class="lz-v">Lấy mã, khôi phục cache và artifacts, chạy <code>script</code>.</span></div>
</div>
<p><strong>Phạm vi runner</strong> (câu rất hay hỏi, xem lại <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>): <strong>instance runner</strong> phục vụ mọi project trên bản GitLab đó, <strong>group runner</strong> phục vụ các project trong một group và subgroup, <strong>project runner</strong> chỉ phục vụ project được gắn. Runner deploy production nên là runner riêng của project hoặc group, bật protected, không dùng instance runner chung.</p>
<p><strong>Phân biệt hai bệnh.</strong> Đây là chỗ người mới hay lẫn nhất.</p>
<table>
<thead><tr><th>Triệu chứng</th><th>Nghĩa</th><th>Xem ở đâu</th></tr></thead>
<tbody>
<tr><td>pending (đang chờ), chưa có log</td><td>Chưa runner nào nhận</td><td>Trên trang Settings → CI/CD → Runners: online, đủ tag, có nhận job không tag, protected, paused. Còn chỗ hay không thì xem <code>concurrent</code>/<code>limit</code> trong <code>config.toml</code> trên máy runner và các job đang chạy</td></tr>
<tr><td>failed, log có lệnh của bạn</td><td>Lệnh trong job trả mã khác 0</td><td>Đọc dòng lỗi đầu tiên trong log job</td></tr>
<tr><td>failed trước khi tới <code>script</code></td><td>Chuẩn bị môi trường hỏng: kéo ảnh, lấy mã</td><td>Phần đầu log, rồi cấu hình executor</td></tr>
</tbody>
</table>
<p><strong>Trả lời mẫu:</strong> "Runner tự đi xin việc nên đặt sau tường lửa vẫn chạy được, miễn ra tới GitLab. Runner chỉ nhận job khi có đủ mọi tag của job; ngoài ra còn phải online, không paused, còn chỗ, và nếu là runner protected thì job phải thuộc nhánh/tag được bảo vệ. Executor quyết định mức cô lập; em chọn docker vì mỗi job một container, nhưng em không coi đó là cô lập tuyệt đối: <code>privileged</code> (quyền gần như máy chủ), gắn <code>docker.sock</code> hay volume dùng chung đều khoét lỗ."</p>
<p>Câu đào sâu: "Shell executor còn dùng được không?". Theo trang Executors của GitLab (đã đọc khi soạn bài 6.3), nó đang ở maintenance mode (chế độ bảo trì). Bạn vẫn có thể gặp nó ở dự án cũ, và đừng tự ý đổi.</p>

<h3>Nhóm 4: bảo vệ biến và environment</h3>
<p>protected variable (biến được bảo vệ) là chìa khoá chỉ đưa cho ca trực production. Câu phỏng vấn kinh điển: "Một lập trình viên không có quyền production muốn lấy token deploy. Cái gì chặn họ?". Đừng trả lời bằng một chữ "Protected". Hãy kể từng cánh cửa:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Protected branch (nhánh được bảo vệ)</div><div class="lz-nsub">Giới hạn ai đẩy và gộp mã vào <code>main</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Biến Protected + environment scope</div><div class="lz-nsub">Chỉ pipeline của nhánh/tag được bảo vệ nhận, và chỉ job khai đúng environment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Protected runner</div><div class="lz-nsub">Máy deploy từ chối job của nhánh thường.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Protected environment</div><div class="lz-nsub">Danh sách người được deploy. Chỉ có ở gói Premium và Ultimate.</div></div></div>
</div>
<div class="callout warn"><p><strong>Giới hạn lớn nhất, hãy tự nói ra:</strong> mã đã gộp vào <code>main</code> chạy với token thật và có thể gửi token đi nơi khác, còn người có quyền Maintainer trở lên thì quản lý được biến trong Settings. Vì vậy các cửa trên chỉ có tác dụng khi mọi thay đổi <code>.gitlab-ci.yml</code> và script deploy vào <code>main</code> phải qua merge request có người khác review, và số người có quyền Maintainer được giữ ít (biến không bật "hidden" thì họ xem được giá trị).</p>
<p>Lưu ý: GitLab chỉ bắt buộc được việc phê duyệt (required approvals) ở gói Premium và Ultimate. Ở gói Free, phê duyệt là tuỳ chọn, nên "có người khác review" là quy ước nhóm phải tự giữ.</p></div>
<p>Ghi các cài đặt giả định vào <code>cai-dat.yml</code> (đây là định dạng riêng của mô phỏng, không phải cấu hình GitLab):</p>
<pre><code class="language-yaml">nhanh_bao_ve: [main]
bien:
  DEPLOY_TOKEN: { protected: true, scope: production }
runner:
  jgc-lab-mac: { tags: [jgc-lab], protected: false }
  may-prod: { tags: [jgc-prod], protected: true }</code></pre>
<p>Rồi <code>03-ai-nhan.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables và /ci/runners');
const cd = yaml.load(fs.readFileSync('cai-dat.yml', 'utf8'));

function xet(nhanh, job, bien = cd.bien.DEPLOY_TOKEN) {
  const baoVe = cd.nhanh_bao_ve.includes(nhanh);
  const runner = Object.entries(cd.runner).find(
    ([, r]) =&gt; job.tags.every((t) =&gt; r.tags.includes(t)) &amp;&amp; (!r.protected || baoVe),
  );
  if (!runner) return 'PENDING, khong runner nao nhan';
  const nhan = (!bien.protected || baoVe) &amp;&amp; bien.scope === job.environment;
  return &#96;chay tren &#36;{runner[0]}, DEPLOY_TOKEN: &#36;{nhan ? 'CO' : 'rong'}&#96;;
}

const job = (tag, environment) =&gt; ({ tags: [tag], environment });
const ca = [
  ['main, job deploy dung', 'main', job('jgc-prod', 'production')],
  ['nhanh la, goi runner prod', 'thu-trom', job('jgc-prod', 'production')],
  ['nhanh la, doi sang tag lab', 'thu-trom', job('jgc-lab', 'production')],
  ['main, quen environment', 'main', job('jgc-prod', undefined)],
];
for (const [ten, nhanh, j] of ca) console.log(&#96;&#36;{ten.padEnd(28)} -&gt; &#36;{xet(nhanh, j)}&#96;);
console.log('--- neu ai do TAT Protected cua bien');
const ho = { protected: false, scope: 'production' };
console.log(&#96;&#36;{ca[2][0].padEnd(28)} -&gt; &#36;{xet('thu-trom', ca[2][2], ho)}&#96;);</code></pre>
<p>Chạy <code>node 03-ai-nhan.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables và /ci/runners
main, job deploy dung        -&gt; chay tren may-prod, DEPLOY_TOKEN: CO
nhanh la, goi runner prod    -&gt; PENDING, khong runner nao nhan
nhanh la, doi sang tag lab   -&gt; chay tren jgc-lab-mac, DEPLOY_TOKEN: rong
main, quen environment       -&gt; chay tren may-prod, DEPLOY_TOKEN: rong
--- neu ai do TAT Protected cua bien
nhanh la, doi sang tag lab   -&gt; chay tren jgc-lab-mac, DEPLOY_TOKEN: CO</div>
<p>Đọc từ trên xuống (<code>rong</code> là rỗng):</p>
<ul>
<li>Trên <code>main</code>, job đúng nhận token và chạy trên máy production.</li>
<li>Trên nhánh lạ, gọi tag production thì job đứng pending: runner protected từ chối.</li>
<li>Đổi sang tag lab thì job chạy được, vì <strong>người sửa được tệp CI chọn được tag</strong>. Cửa còn lại là biến Protected: token rỗng.</li>
<li>Quên khai <code>environment</code> thì biến có scope <code>production</code> không tới job, dù đang ở <code>main</code>.</li>
<li>Dòng cuối: ai đó tắt ô Protected "cho hết lỗi biến rỗng". Nhánh lạ lấy được token ngay.</li>
</ul>
<p>Mô phỏng giữ: ghép đủ tag, runner protected, lọc biến theo Protected và scope đúng tên. Nó bỏ qua quyền người dùng, merge request pipeline, scope có ký tự đại diện và protected environment.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nói "Masked nên an toàn".</strong> Masked (che trong log) chỉ thay đúng chuỗi đã lưu khi in ra log. Job vẫn nhận giá trị thật và gửi đi đâu cũng được. Masked không phải mã hoá, cũng không phải phân quyền. Luật che và các đường rò nằm ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</p></div>
<p><strong>Góc kẻ xấu có thật:</strong> năm 2021, Codecov công bố script Bash Uploader của họ bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay (đổi mới) toàn bộ bí mật trong CI. Bài học cho câu trả lời: mọi thứ chạy trong job đều thấy biến của job. Vì vậy job chỉ nên nhận đúng bí mật nó cần, và script tải từ ngoài phải được ghim, kiểm trước khi chạy.</p>

<h3>Sửa đề: tự chấm bài của bạn</h3>
<p>Đây là bản đã sửa, <code>da-sua.gitlab-ci.yml</code>. Biến <code>DEPLOY_TOKEN</code> rời khỏi Git và nằm ở Settings → CI/CD → Variables, bật Protected, Masked, scope <code>production</code>.</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

default:
  image: node:22
  tags: [jgc-lab]

lint:
  stage: test
  script:
    - node --check src/server.mjs

test-api:
  stage: test
  script:
    - ./ci/test.sh

test-web:
  stage: test
  script:
    - echo "test web"

build:
  stage: build
  needs: [lint, test-api, test-web]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" &gt; dist/version.txt
  artifacts:
    paths: [dist/]
    expire_in: 1 week

deploy-prod:
  stage: deploy
  tags: [jgc-prod]
  needs: [build]
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - 'test -n "$DEPLOY_TOKEN" || { echo "thieu DEPLOY_TOKEN"; exit 1; }'
    - ./deploy.sh dist</code></pre>
<p>Chương trình <code>04-soi-de.mjs</code> mã hoá các điểm cần thấy thành luật:</p>
<pre><code class="language-javascript">import { docCI } from './doc-ci.mjs';

const tep = process.argv[2] ?? 'de-phong-van.gitlab-ci.yml';
const ci = docCI(tep);
const loi = [];

function truocDo(ten, thay = new Set()) {
  for (const n of ci.jobs[ten].needs ?? []) {
    if (!thay.has(n)) { thay.add(n); truocDo(n, thay); }
  }
  return thay;
}

for (const [k, v] of Object.entries(ci.variables ?? {})) {
  if (/TOKEN|PASSWORD|SECRET|KEY/.test(k) &amp;&amp; v) loi.push(&#96;variables: &#36;{k} nam trong Git&#96;);
}
for (const [ten, j] of Object.entries(ci.jobs)) {
  if (j.cache?.paths?.includes('dist/')) loi.push(&#96;&#36;{ten}: dist/ di bang cache&#96;);
  const env = j.environment?.name ?? j.environment;
  if (env !== 'production') continue;
  const thieu = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].stage === 'test' &amp;&amp; !truocDo(ten).has(t));
  if (thieu.length) loi.push(&#96;&#36;{ten}: khong cho &#36;{thieu.join(', ')}&#96;);
  const tags = j.tags ?? ci.default?.tags ?? [];
  if (!tags.includes('jgc-prod')) loi.push(&#96;&#36;{ten}: chung runner voi job thuong (&#36;{tags.join(', ')})&#96;);
  const bam = j.rules?.some((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false);
  if (!bam) loi.push(&#96;&#36;{ten}: thieu cong bam tay CHAN pipeline&#96;);
  if (!j.rules?.some((r) =&gt; r.if?.includes('$CI_DEFAULT_BRANCH'))) loi.push(&#96;&#36;{ten}: khong gioi han nhanh&#96;);
  if (!j.resource_group) loi.push(&#96;&#36;{ten}: thieu resource_group&#96;);
}

console.log(&#96;== &#36;{tep}: &#36;{loi.length} diem&#96;);
loi.forEach((l, i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{l}&#96;));</code></pre>
<p>Chạy <code>node 04-soi-de.mjs</code>, rồi <code>node 04-soi-de.mjs da-sua.gitlab-ci.yml</code>:</p>
<div class="out">== de-phong-van.gitlab-ci.yml: 8 diem
1. variables: DEPLOY_TOKEN nam trong Git
2. build: dist/ di bang cache
3. deploy-prod: dist/ di bang cache
4. deploy-prod: khong cho test-web
5. deploy-prod: chung runner voi job thuong (jgc-lab)
6. deploy-prod: thieu cong bam tay CHAN pipeline
7. deploy-prod: khong gioi han nhanh
8. deploy-prod: thieu resource_group
== da-sua.gitlab-ci.yml: 0 diem</div>
<table>
<thead><tr><th>Điểm</th><th>Trạm</th><th>Câu nói với người phỏng vấn</th></tr></thead>
<tbody>
<tr><td>1. Token trong Git</td><td>4</td><td>Ai đọc repo là thấy. Xoay token trước, rồi mới dọn tệp.</td></tr>
<tr><td>2, 3. <code>dist/</code> trong cache</td><td>4</td><td>Có thể deploy bản cũ mà vẫn xanh.</td></tr>
<tr><td>4. Không chờ test-web</td><td>2</td><td>Test đỏ mà nút deploy vẫn sáng.</td></tr>
<tr><td>5. Chung runner</td><td>3</td><td>Job production chạy cạnh job của mọi nhánh.</td></tr>
<tr><td>6. <code>when: manual</code> cấp job</td><td>2</td><td>Mặc định <code>allow_failure: true</code>: pipeline có thể xanh dù chưa deploy.</td></tr>
<tr><td>7. Không giới hạn nhánh</td><td>1</td><td>Nhánh nào cũng có nút deploy production.</td></tr>
<tr><td>8. Thiếu <code>resource_group</code></td><td>2</td><td>Hai pipeline có thể deploy chồng nhau.</td></tr>
</tbody>
</table>
<p>Máy soi này chỉ biết những luật tôi viết cho đúng đề này. "0 diem" (0 điểm lỗi) không có nghĩa tệp an toàn: nó không xem quyền trong Settings, không xem nội dung <code>deploy.sh</code>, không biết runner <code>jgc-prod</code> có thật được bật protected hay không. Khi phỏng vấn, nói ra giới hạn này là một điểm cộng.</p>

<h3>Câu nối: bạn đã biết GitHub Actions</h3>
<p>Nếu CV của bạn mạnh về GitHub Actions, hãy chuẩn bị câu "hai bên khác gì". Đừng đọc danh sách tính năng; hãy nói chỗ dễ vấp.</p>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Thứ tự job</td><td>Song song, thêm <code>needs</code> để chờ</td><td>Theo <code>stages</code>, thêm <code>needs</code> để bớt chờ</td></tr>
<tr><td>Chọn máy</td><td><code>runs-on</code></td><td><code>tags</code></td></tr>
<tr><td>Chuyển tệp giữa job</td><td>Tải lên rồi tải xuống bằng action artifact</td><td>Khoá <code>artifacts</code>, job sau tự tải</td></tr>
<tr><td>Xếp hàng deploy</td><td><code>concurrency</code></td><td><code>resource_group</code></td></tr>
</tbody>
</table>
<p>Hai khoá xếp hàng này không giống hệt nhau về cách xử lý job đang chờ; nếu bị hỏi sâu, nói bạn sẽ kiểm tài liệu thay vì đoán. Bảng đầy đủ ba nền ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">bài 9.4</a>.</p>

<h3>Chạy thử trên GitLab của bạn</h3>
<p>Cần project <code>labflow</code> và runner tag <code>jgc-lab</code> từ bài 0.1. Làm trên nhánh thử, không làm trên <code>main</code>.</p>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list

cd ../labflow
git switch -c thu-11-2
cp ../b112/de-phong-van.gitlab-ci.yml .gitlab-ci.yml
<span class="tok-comment"># sửa job test-web: đổi dòng echo thành: - exit 1</span>
git commit -am "thu de phong van: test-web do"
git push -u origin thu-11-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, và bài không dùng Docker) — trên máy bạn, cần thấy:</strong> runner được báo còn hợp lệ và có tên trong danh sách. Trong pipeline của nhánh <code>thu-11-2</code>, test-web đỏ nhưng build vẫn chạy, và deploy-prod có nút bấm tay. <strong>Đừng bấm</strong>. Sau đó thay bằng <code>da-sua.gitlab-ci.yml</code> (vẫn để test-web hỏng) và push lại: build không chạy, và nhánh này không có job deploy-prod. Đạt khi: bạn chỉ vào đồ thị pipeline và giải thích được cả hai lần.</p></div>
<p>Trước khi push, bạn cũng có thể dán tệp vào pipeline editor (trình sửa CI trên web) để nó báo lỗi cú pháp. Nó không báo tám điểm ở trên.</p>

<h3>cuongthai.com: khi nào chưa cần tới mức này</h3>
<p>cuongthai.com hiện build ảnh ở máy nhà, VPS chỉ kéo về và tráo, deploy bằng một script chạy tay, bí mật nằm ở tệp <code>.env</code> trên VPS, GitHub Actions chỉ lo lint và kiểm kiểu. Một người làm, một VPS thì cách đó đủ dùng: không cần runner production, không cần protected environment. Việc đáng làm đã có: một đường deploy duy nhất (sau hai lần hai quy trình deploy đua nhau, 03/07 và 06/07/2026) và smoke test. Khi có nhiều người cùng đẩy mã, cần biết ai deploy gì, hoặc khách hàng bắt dùng GitLab tự host, thì các cánh cửa ở trên mới đáng công.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> nằm trong repo và được review qua merge request (yêu cầu gộp nhánh) như mã.</li>
<li>Template dùng chung được <code>include</code> và ghim phiên bản (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>).</li>
<li>Runner deploy production tách riêng, bật protected; biến production có scope và Protected.</li>
<li>Deploy production có người bấm hoặc duyệt, và mỗi lần chỉ một job.</li>
<li>Intern thường được giao: sửa pipeline đỏ, rút thời gian một job, thêm một stage quét. Họ thường không được đổi biến production, và đó là điều bình thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em push một commit. Kể từ lúc đó tới lúc thấy log, chuyện gì xảy ra?"</strong><br>Trả lời mẫu: "GitLab đọc tệp CI, xét <code>rules</code> để tạo pipeline và job; job đủ điều kiện thì chờ; runner phù hợp tới xin; executor dựng môi trường, lấy mã, chạy script; log gửi dần về." Đào sâu: "vì sao runner phải tự xin?" Để máy runner không cần mở cổng vào. Lỗi hay gặp: nói "GitLab SSH vào runner".</p>
<p><strong>2. (Intern/fresher) "Pipeline xanh, khách bảo tính năng chưa lên. Em xem gì?"</strong><br>Trả lời mẫu: "Job deploy có mặt không và đã chạy chưa, hay còn chờ bấm; trang Environments ghi commit nào; ảnh hoặc tệp được deploy có phải của commit đó không." Đào sâu: "vì sao job xanh chưa chắc app đã đổi?" Vì GitLab chỉ ghi theo mã thoát của script. Lỗi hay gặp: bảo khách xoá cache trình duyệt trước khi kiểm phiên bản.</p>
<p><strong>3. (1–2 năm) "Hai người gộp mã cách nhau một phút, production cuối cùng chạy bản cũ. Vì sao, sửa thế nào?"</strong><br>Trả lời mẫu: "Pipeline cũ có thể deploy sau pipeline mới. Em thêm <code>resource_group</code> để không chạy chồng, bật Prevent outdated deployment jobs để job cũ bị chặn, và kiểm phiên bản sau deploy." Đào sâu: "vì sao <code>resource_group</code> chưa đủ?" Nó xếp hàng nhưng mặc định không bảo đảm thứ tự. Lỗi hay gặp: "dặn mọi người đừng gộp cùng lúc".</p>
<p><strong>4. (3+ năm) "Token production có thể đã lộ trong log một job. Một giờ đầu em làm gì?"</strong><br>Trả lời mẫu: "Thu hồi và cấp token mới trước; xoá log job đó; xem token đã được dùng vào đâu; tìm đường rò (biến không Protected, lệnh in biến, script ngoài); thêm rào chắn rồi viết lại sự việc." Đào sâu: "vì sao xoá log chưa đủ?" Vì giá trị có thể đã bị đọc hoặc sao chép; chỉ thu hồi mới làm nó vô dụng. Lỗi hay gặp: bật Masked rồi coi như xong. Cách trình bày cả pipeline trong hai phút sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">bài 11.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Che phần dưới, đọc <code>de-phong-van.gitlab-ci.yml</code> năm phút, ghi các điểm theo thứ tự nguy hiểm. Chạy <code>node 04-soi-de.mjs</code> để đối chiếu.</li>
<li>Trong <code>01-do-dau.mjs</code>, đổi hằng <code>HONG</code> (job bị hỏng) từ <code>test-web</code> sang <code>lint</code>. Đoán bảng trước, rồi chạy.</li>
<li>Trong <code>02-cache-cu.mjs</code>, cho <code>c2</code> build và deploy cùng runner A. Đoán dòng kết quả, rồi giải thích vì sao may mắn này nguy hiểm.</li>
<li>Ghi âm câu trả lời "một lập trình viên muốn lấy token deploy" trong 90 giây, kể đủ bốn cánh cửa và nói gói nào có cửa thứ tư.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tự tìm được ít nhất năm trong bảy nhóm lỗi của bảng (điểm 2 và 3 tính là một); ở bước 2, cột "needs cua de" cho build là <code>bo qua</code> vì build có cần lint; ở bước 3, dòng <code>c2</code> phần cache đổi thành <code>DUNG BAN</code> và bạn nói được vì sao đó chỉ là may; bản ghi âm không quá 90 giây.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">needs / DAG (đồ thị phụ thuộc)</span><span class="v">Job chỉ chờ những job nó kể tên.</span></div>
<div class="kv"><span class="k">cache (bộ đệm)</span><span class="v">Giữ lại để khỏi làm lại; không bảo đảm còn hay mới.</span></div>
<div class="kv"><span class="k">artifacts (tệp kết quả)</span><span class="v">Kết quả của job, lưu trên GitLab, có hạn giữ.</span></div>
<div class="kv"><span class="k">executor (bộ thực thi)</span><span class="v">Cách runner tạo chỗ chạy cho job.</span></div>
<div class="kv"><span class="k">environment scope (phạm vi môi trường)</span><span class="v">Biến chỉ tới job khai environment khớp.</span></div>
<div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Mỗi lúc chỉ một job cùng nhóm được chạy.</span></div>
<div class="kv"><span class="k">smoke test (kiểm khói)</span><span class="v">Vài phép kiểm nhanh sau deploy để bắt hỏng lớn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gặp câu lạ, lần theo năm trạm: có mặt, khi nào chạy, ai chạy, nhận gì, để lại gì.</li>
<li><code>needs</code> giúp bắt đầu sớm hơn nhưng bạn tự chịu trách nhiệm về hàng rào trước deploy.</li>
<li>cache để nhanh, artifacts để đúng; <code>dist/</code> trong cache có thể deploy bản cũ mà vẫn xanh.</li>
<li>pending là chưa ai nhận, failed là đã chạy hoặc đang dựng thì hỏng.</li>
<li>Bí mật production cần nhiều cửa: nhánh bảo vệ, biến Protected có scope, runner riêng, và protected environment nếu gói có.</li>
<li>Luôn nói giới hạn của câu trả lời và chỉ kể việc bạn đã làm.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, rules, cache, artifacts, environment, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching</span><span class="lc-sub">cache khác artifacts ra sao, cache nằm ở đâu.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/executors/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Executors</span><span class="lc-sub">So sánh shell, docker, kubernetes và mức cô lập.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected, Masked, thứ tự ưu tiên và cảnh báo bảo mật.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Deployment, bảo vệ môi trường và lùi bản.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">Thông báo chính thức về vụ script trong CI gửi biến ra ngoài.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Telling your pipeline story: a portfolio repo and a two-minute walkthrough|||11.3 — Kể câu chuyện pipeline của bạn: repo hồ sơ và phần trình bày hai phút",
      slug: "jgc-11-3-cau-chuyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Gộp ba bản port thành repo hồ sơ công khai an toàn, vẽ sơ đồ một trang, đo thời gian trước/sau một cách trung thực và tập phần trình bày hai phút.",
      content: `${SL('jgc-11-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Portfolio and walkthrough</span>
<h2>A repository that runs, one diagram and one number with evidence speak for you better than "knows CI/CD" on a CV</h2>
<p class="lead">You have ported the LabFlow pipeline to three platforms. This lesson turns that work into something others can check: a public repository, a one-page diagram, honest before/after numbers and a two-minute walkthrough. You finish with a draft of all four.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">interview-prep 1.3</a>: pinned repositories, README and commit history backing your CV. In <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">interview-prep 2.2</a>: STAR stories (Situation, Task, Action, Result). In <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">github-actions 7.3</a>: the same workflow takes a different time on every run. This lesson does not repeat them; it covers what is specific to a pipeline portfolio.</p></div>

<h3>Analogy: a show flat, not a brochure</h3>
<p>Anyone can print a leaflet saying "bright and airy home". In a show flat the visitor can turn on the tap and the lights. "Proficient in Jenkins and GitLab CI" on a CV is the leaflet. A repository where people can open it, read the pipeline and see proof that it ran is the show flat.</p>
<p>An internship interviewer has no time to read all your code. So the portfolio must answer four questions quickly, in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What does it do?</span><span class="lz-d">First three lines of the README: which app, which steps the pipeline goes through.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">What does it look like?</span><span class="lz-d">A one-page diagram where the stop before deploy is visible at a glance.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Did it really run?</span><span class="lz-d">A status table per platform, with links to runs or saved logs.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">What did you improve?</span><span class="lz-d">One before/after number, with the method and raw data.</span></div>
</div>
<p>A DevOps intern does these same four things in the first week, only on someone else's pipeline: read it, draw it, ask whether it is green or red, then report whether their change was worth it.</p>

<h3>The public repository: one app, three shells, one set of scripts</h3>
<p>The portfolio repository should <strong>not</strong> be three folders copied three times. In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">lesson 9.4</a> you saw that the four scripts in <code>ci/</code> are byte-for-byte identical on all three platforms. Keep it that way: each platform has a "shell" (its pipeline file). Test, smoke, scan and deploy live in the shared <code>ci/*.sh</code>. Image build/push (the <code>docker login/build/push</code> commands), triggers, approval, the no-overlap lock and SSH key preparation are still written separately in each file: changing platform means rewriting those.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitHub Actions reads</span><span class="lz-v"><code>.github/workflows/release.yml</code></span></div>
<div class="lz-layer"><span class="lz-k">GitLab CI reads</span><span class="lz-v"><code>.gitlab-ci.yml</code> at the repository root</span></div>
<div class="lz-layer"><span class="lz-k">Jenkins reads</span><span class="lz-v"><code>Jenkinsfile</code> and <code>Jenkinsfile.deploy</code> (path set in the job configuration)</span></div>
<div class="lz-layer"><span class="lz-k">Each shell writes its own</span><span class="lz-v">triggers, image build/push, approval or manual click, lock (<code>concurrency</code>, <code>resource_group</code>, <code>lock</code>), secret injection</span></div>
<div class="lz-layer"><span class="lz-k">All three call</span><span class="lz-v"><code>ci/*.sh</code>: test, smoke (hit a few core routes to see they are alive), scan, deploy</span></div>
<div class="lz-layer"><span class="lz-k">Application</span><span class="lz-v"><code>src/</code>, <code>test/</code>, <code>Dockerfile</code>, <code>package.json</code></span></div>
</div>
<h4>Step by step 1: merge the three ports into one folder</h4>
<p>You need <code>jgc-lab</code> with <code>labflow</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>) and <code>b91</code>, <code>b92</code>, <code>b93</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">9.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a>). Create <code>jgc-lab/b113</code>, install <code>js-yaml</code>, then save <code>gop-ho-so.sh</code> ("assemble portfolio"):</p>
<pre><code class="language-bash">cd jgc-lab
mkdir b113
cd b113
npm init -y
npm install js-yaml@4</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./gop-ho-so.sh &lt;jgc-lab-folder&gt; &lt;new-portfolio-folder&gt;
set -euo pipefail
lab="&#36;{1:?thieu thu muc jgc-lab}"
ho_so="&#36;{2:?thieu thu muc ho so}"
if [ -e "$ho_so" ]; then
  echo "DUNG: $ho_so da ton tai" &gt;&amp;2
  exit 1
fi
mkdir -p "$ho_so/.github/workflows" "$ho_so/ci" "$ho_so/docs"

# Application: copy only what is needed, never the whole folder
cp -R "$lab/labflow/src" "$lab/labflow/test" "$ho_so/"
cp "$lab/labflow/Dockerfile" "$lab/labflow/package.json" &#92;
  "$lab/labflow/.gitignore" "$lab/labflow/.dockerignore" "$ho_so/"

# The three pipeline shells
cp "$lab/b91/release.yml" "$ho_so/.github/workflows/release.yml"
cp "$lab/b92/Jenkinsfile" "$lab/b92/Jenkinsfile.deploy" "$ho_so/"
cp "$lab/b93/.gitlab-ci.yml" "$ho_so/"

# One shared set of scripts: stop if same name but different content
for tep in "$lab"/b91/ci/*.sh "$lab"/b92/ci/*.sh "$lab"/b93/ci/*.sh; do
  dich="$ho_so/ci/$(basename "$tep")"
  if [ -e "$dich" ] &amp;&amp; ! cmp -s "$tep" "$dich"; then
    echo "DUNG: $(basename "$tep") khac nhau giua hai ban port" &gt;&amp;2
    exit 1
  fi
  cp "$tep" "$dich"
done
chmod +x "$ho_so"/ci/*.sh
echo "Da gop ho so:"
(cd "$ho_so" &amp;&amp; find . -type f | sed 's|^&#92;./||' | LC_ALL=C sort)</code></pre>
<p>The script copies <strong>only what it names</strong>, never a whole folder. So a <code>.env</code> file, a practice SSH key or an old <code>.git</code> folder do not travel with it. It also stops if two ports have scripts with the same name and different content.</p>
<pre><code class="language-bash">chmod +x gop-ho-so.sh
./gop-ho-so.sh .. ../labflow-ci</code></pre>
<p>Result on the authoring machine (macOS arm64, Node 26.8.1; inputs are the files from the course lessons). The first line means "portfolio assembled":</p>
<div class="out">Da gop ho so:
.dockerignore
.github/workflows/release.yml
.gitignore
.gitlab-ci.yml
Dockerfile
Jenkinsfile
Jenkinsfile.deploy
ci/deploy.sh
ci/gop-thu.sh
ci/kiem-sha.sh
ci/scan.sh
ci/smoke.sh
ci/test.sh
package.json
src/dat-phong.mjs
src/server.mjs
test/dat-phong.test.mjs</div>
<p>First thing to do with a new repository: run it like a stranger would. Inside <code>labflow-ci</code>, type <code>./ci/test.sh</code> then <code>./ci/smoke.sh</code>. On the authoring machine (with <code>PORT=20441</code>, from the port range reserved for this course):</p>
<div class="out">== test LabFlow @ local ==
..
== xong ==
curl: (7) Failed to connect to 127.0.0.1 port 20441 after 0 ms: Couldn't connect to server
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK</div>
<p>The <code>curl: (7)</code> line is not a failure: <code>smoke.sh</code> asked before the app had opened its port, and <code>--retry</code> asked again. If an interviewer spots it, being able to explain it is enough.</p>

<h3>Push to two places, but only one platform holds the deploy key</h3>
<p>One Git repository can push to several remotes (addresses of repositories elsewhere). The simple way: one GitHub remote, one GitLab.com remote, the same commit pushed to both.</p>
<p><strong>Read these two paragraphs before typing the push commands.</strong> One push will wake <strong>two</strong> platforms. If both hold an SSH key to the same server, two deployments can race: GitHub's <code>concurrency</code> and GitLab's <code>resource_group</code> each queue only inside their own platform. cuongthai.com had a related problem: on 3 July 2026 two push-triggered deploy processes raced and the feed returned error 500. For a portfolio, let <strong>one</strong> platform hold the key (or none), and say so in the README.</p>
<p>An easy thing to forget on GitHub: if a workflow names an environment <code>production</code> that does not exist, GitHub creates it automatically, <strong>with no reviewer at all</strong> (<a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4</a>).</p>
<div class="callout danger"><p><strong>A private repository usually cannot have required reviewers.</strong> According to GitHub's documentation, on the Free, Pro and Team plans <em>Required reviewers</em> is available only for <strong>public</strong> repositories. So keep this order: (1) pass the four checks below and make the repository public; (2) create the <code>production</code> environment and add a reviewer; (3) rerun the workflow and see the <code>deploy</code> job <strong>really stop and wait</strong> (click Reject); (4) only then put the deploy key in. Until you have seen it stop, add no key. If the only reviewer is yourself, it is a self-confirmation step; do not describe it as a second person approving.</p></div>
<pre><code class="language-bash">cd ../labflow-ci
git init -b main
git add .
git status          <span class="tok-comment"># read every line before committing</span>
git commit -m "LabFlow: một pipeline trên ba nền"
git remote add github git@github.com:&lt;ten-ban&gt;/labflow-ci.git
git remote add gitlab git@gitlab.com:&lt;ten-ban&gt;/labflow-ci.git
git push github main
git push gitlab main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine pushes to no account) — on your machine you should see:</strong> two repositories with the same first commit; GitHub lists the <code>release</code> workflow under the Actions tab; GitLab creates a pipeline under Build, and jobs stay waiting if no runner with the required tag is running. <strong>Done when:</strong> <code>git ls-remote github main</code> and <code>git ls-remote gitlab main</code> print the same commit hash. Create both repositories as private first and make them public only after the checks below.</p></div>
<div class="callout warn"><p><strong>Know this in advance:</strong> the first push to <code>main</code> on GitHub runs more than tests. <code>release.yml</code> goes on to <code>build</code> (it <strong>pushes a real image to ghcr.io</strong>), <code>scan</code>, then <code>deploy</code>. With no environment, variables or key yet, <code>deploy</code> turning <strong>red because <code>DEPLOY_HOST</code>/the key is missing is expected</strong>; it does not mean you merged wrongly. Open the log to confirm that is the reason, then record exactly that in the <code>Status</code> table, for example under "Run green": "test, build, scan; deploy red, not configured". A job that is red elsewhere or for another reason needs investigating.</p></div>

<h3>Before you click "Public": four checks</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Git history</div><div class="lz-nsub">A secret deleted from the files is still in old commits.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Infrastructure details</div><div class="lz-nsub">Server IPs, emails, internal names: secret scanners usually do not treat them as secrets.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Logs and artifacts</div><div class="lz-nsub">With a public repository, outsiders may be able to read CI logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Other people's rights</div><div class="lz-nsub">Company code, client code, team code: not yours alone.</div></div></div>
</div>
<h4>Step by step 2: "deleted" is not gone</h4>
<p>Save the code below as <code>02-lich-su.mjs</code> ("history") in <code>b113</code>. It builds a temporary repository, commits a <strong>fake</strong> token by mistake (generated by code at run time), deletes it in the next commit, then scans with gitleaks in two ways:</p>
<pre><code class="language-javascript">// Temporary git repo: commit a FAKE token (generated at run time), delete it next commit, then scan two ways with the REAL gitleaks
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = 'tmp/jgc113/kho-lo';
fs.rmSync(kho, { recursive: true, force: true });
fs.mkdirSync(kho, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=hoc', '-c', 'user.email=hoc@example.com', ...a], { env, stdio: 'pipe' });

const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = 'gh' + 'p_' + Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('');
git('init', '-q', '-b', 'main');
fs.writeFileSync(&#96;&#36;{kho}/deploy.env&#96;, &#96;TOKEN=&#36;{gia}&#92;n&#96;);
git('add', '.'); git('commit', '-qm', 'them cau hinh deploy');
git('rm', '-q', 'deploy.env'); fs.writeFileSync(&#96;&#36;{kho}/README.md&#96;, '# demo&#92;n');
git('add', '.'); git('commit', '-qm', 'xoa token');

for (const kieu of ['dir', 'git']) {
  const r = spawnSync('gitleaks', [kieu, kho, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '--verbose'], { encoding: 'utf8', env, timeout: 15000 });
  console.log(&#96;$ gitleaks &#36;{kieu}  -&gt;  mã thoát &#36;{r.status}&#96;);
  for (const d of (r.stdout + r.stderr).split('&#92;n'))
    if (/^(RuleID|File|Line):|INF|WRN/.test(d)) console.log(d.replace(/^&#92;S+ (INF|WRN) /, '$1 ').replace(kho + '/', ''));
}</code></pre>
<p>Run <code>node 02-lich-su.mjs</code> (needs gitleaks and git; change <code>tmp/jgc113/kho-lo</code> to a temporary folder of yours if you like). One run on the authoring machine, gitleaks 8.30.1 (<code>mã thoát</code> means exit code):</p>
<div class="out">$ gitleaks dir  -&gt;  mã thoát 0
INF scanned ~7 bytes (7 bytes) in 2.1ms
INF no leaks found
$ gitleaks git  -&gt;  mã thoát 3
RuleID:      github-pat
File:        deploy.env
Line:        1
INF 2 commits scanned.
INF scanned ~54 bytes (54 bytes) in 32.5ms
WRN leaks found: 1</div>
<p><code>gitleaks dir</code> looks only at the files present now, so it reports clean. <code>gitleaks git</code> reads the history, so it still finds the token. For a portfolio repository, run the <code>git</code> form. If you find a real secret: <strong>revoke and reissue it first</strong>, clean the history afterwards (<a href="/courses/interview-prep/learn?lessonSlug=pv-5-1-git">interview-prep 5.1</a>).</p>
<h4>Step by step 3: a machine gate for the whole repository</h4>
<p>Save <code>kiem-ho-so.mjs</code> ("check portfolio") in <code>b113</code>. The rules inside are <strong>rules made up for this portfolio</strong>, not a standard of any platform:</p>
<pre><code class="language-javascript">// Usage: node kiem-ho-so.mjs &lt;portfolio-folder&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? '.';
const co = (t) =&gt; fs.existsSync(path.join(goc, t));
const doc = (t) =&gt; fs.readFileSync(path.join(goc, t), 'utf8');
let hong = 0;
const kiem = (dat, ten, chiTiet = '') =&gt; {
  if (!dat) hong++;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{ten}&#36;{dat || !chiTiet ? '' : ': ' + chiTiet}&#96;);
};

const ongDan = ['.github/workflows/release.yml', '.gitlab-ci.yml', 'Jenkinsfile', 'Jenkinsfile.deploy'];
for (const t of ongDan) kiem(co(t), &#96;có &#36;{t}&#96;);
for (const t of ongDan.slice(0, 2)) {
  if (!co(t)) continue;
  try { yaml.load(doc(t)); kiem(true, &#96;&#36;{t} đọc được bằng js-yaml&#96;); }
  catch (e) { kiem(false, &#96;&#36;{t} đọc được bằng js-yaml&#96;, e.reason); }
}

// Every script the pipelines call must exist in the repo
const goi = new Set(ongDan.filter(co).flatMap((t) =&gt; doc(t).match(/ci&#92;/[&#92;w-]+&#92;.sh/g) ?? []));
const thieu = [...goi].filter((t) =&gt; !co(t));
kiem(thieu.length === 0, &#96;&#36;{goi.size} script được pipeline gọi đều có trong repo&#96;, thieu.join(', '));

const readme = co('README.md') ? doc('README.md') : '';
for (const muc of ['Pipeline', 'Status', 'Measurements', 'How to run', 'Not done'])
  kiem(readme.includes(&#96;## &#36;{muc}&#96;), &#96;README có mục "## &#36;{muc}"&#96;);
kiem(co('docs/do.json'), 'có số đo thô docs/do.json');

// Information leaks: gitleaks will not look for IPs and emails for you
const lo = [];
for (const t of fs.readdirSync(goc, { recursive: true })) {
  const p = path.join(goc, t);
  if (t.split(path.sep).includes('.git') || !fs.statSync(p).isFile()) continue;
  fs.readFileSync(p, 'utf8').split('&#92;n').forEach((dong, i) =&gt; {
    const ip = (dong.match(/&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/g) ?? []).filter((x) =&gt; x !== '127.0.0.1' &amp;&amp; x !== '0.0.0.0');
    const thu = (dong.match(/[&#92;w.+-]+@[&#92;w-]+&#92;.[a-z]{2,}/gi) ?? []).filter((x) =&gt; !/@example&#92;.(com|org)$/.test(x));
    if (ip.length || thu.length) lo.push(&#96;&#36;{t}:&#36;{i + 1}&#96;);
  });
}
kiem(lo.length === 0, 'không thấy IP hay email lạ', lo.join(', '));
console.log(hong ? &#96;KẾT LUẬN: còn &#36;{hong} chỗ hỏng, chưa công khai&#96; : 'KẾT LUẬN: qua cửa máy, giờ tự đọc lại bằng mắt');
process.exit(hong ? 1 : 0);</code></pre>
<pre><code class="language-bash">node kiem-ho-so.mjs ../labflow-ci</code></pre>
<p>On the authoring machine, <code>01-kiem.mjs</code> ran the gate three times: right after merging, after adding a README plus a draft note containing an IP address, and after deleting the note. Only failing lines and the verdict are printed. <code>HỎNG</code> means failed; the three headings are "just merged", "README added, draft note still there" and "draft note deleted"; the verdicts read "N problems left, do not publish" and "passed the machine gate, now reread with your own eyes".</p>
<div class="out">--- vừa gộp xong (mã thoát 1) ---
HỎNG README có mục "## Pipeline"
HỎNG README có mục "## Status"
HỎNG README có mục "## Measurements"
HỎNG README có mục "## How to run"
HỎNG README có mục "## Not done"
HỎNG có số đo thô docs/do.json
KẾT LUẬN: còn 6 chỗ hỏng, chưa công khai
--- thêm README, còn ghi chú nháp (mã thoát 1) ---
HỎNG không thấy IP hay email lạ: docs/ghi-chu.md:1
KẾT LUẬN: còn 1 chỗ hỏng, chưa công khai
--- đã xoá ghi chú nháp (mã thoát 0) ---
KẾT LUẬN: qua cửa máy, giờ tự đọc lại bằng mắt</div>
<p>The demo address belongs to a range reserved for documentation and plays the role of a server IP pasted by mistake. This gate only catches the shapes it has rules for (IPv4, email). Internal domain names, client names and screenshots with information are caught by <strong>your eyes only</strong>.</p>
<h4>Public logs, and your own machine</h4>
<table>
<thead><tr><th>Place</th><th>What outsiders see once public</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>GitHub</td><td>Anyone logged in to GitHub with read access to the repository can read run logs.</td><td>Treat logs as public. Redaction is not guaranteed.</td></tr>
<tr><td>GitLab.com</td><td>With <em>Project-based pipeline visibility</em> selected, pipelines, job logs and artifacts are open to everyone; cleared, only members (Reporter or higher).</td><td>Open Settings &gt; CI/CD &gt; General pipelines and decide.</td></tr>
<tr><td>Jenkins on your computer</td><td>Nothing, and keep it that way.</td><td>Do not expose Jenkins to the internet to show off. Save logs as files in <code>docs/</code> and reread them before committing.</td></tr>
</tbody>
</table>
<p>A self-hosted runner is your real machine. GitHub's security documentation says self-hosted runners should almost never be used for public repositories, because strangers can open pull requests. On GitLab, a merge request pipeline from a fork (someone else's copy of the repository) runs in their project by default; but a member of your project can start it in the parent project, and then unknown code runs with your resources. Do not click before reading, and pause the <code>jgc-lab</code> runner when you are not using it.</p>
<div class="callout danger"><p><strong>Internship at an outsourcing company:</strong> a pipeline you fixed for a client must <strong>not</strong> go into your portfolio, even with variables renamed. Ask your mentor before you tell any detail (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">agile-teamwork 10.1 on NDAs</a>, non-disclosure agreements). Same for an SWP391 team project: ask the whole team, and state which part is yours.</p></div>

<h3>README: claim exactly what you did</h3>
<p>The template below has the five sections the gate demands. The most important are <code>## Status</code> and <code>## Not done</code>.</p>
<pre><code class="language-text"># LabFlow CI: one pipeline on three platforms

Lab-room booking (Node.js). One flow: test, build image, scan for secrets, wait for a person before deploy.
GitHub: required reviewers (you must configure them). Jenkins: input with submitter. GitLab: manual click, not an approval.

## Pipeline

(paste the Mermaid diagram here)

## Status

| Platform | Files | Written | Run green | Broken on purpose |
|---|---|---|---|---|
| GitHub Actions | .github/workflows/release.yml | yes | no | no |
| Jenkins | Jenkinsfile, Jenkinsfile.deploy | yes | no | no |
| GitLab CI | .gitlab-ci.yml | yes | no | no |

## Measurements

Raw numbers: docs/do.json. State: what was measured, which machine, how many runs, how many tests.

## How to run

./ci/test.sh then ./ci/smoke.sh (needs Node 22 or newer, and curl).

## Not done

No dependency vulnerability scan. Deploy: never run (update once tried, with evidence); no real users.</code></pre>
<p>The three status columns are three different levels of evidence. A port with correct syntax is not yet a port that has run.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Written</span><span class="v">The file exists. You may only say "I ported it", plus "not run yet".</span></div>
<div class="kv"><span class="k">Run green</span><span class="v">There is a link to the run, or a log in <code>docs/</code> with the commit hash.</span></div>
<div class="kv"><span class="k">Broken on purpose</span><span class="v">You broke a test or removed a variable and saw the pipeline block in the right place. This is the strongest evidence.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the green badge at the top of the README.</strong> A badge only says the latest run on one platform was green. It does not say which jobs ran: a job excluded by <code>rules</code> or <code>when</code> does not turn the pipeline red. Avoid it: record in the status table which run went through test, build, scan and deploy, and which platform has only gone part of the way.</p></div>

<h3>The one-page diagram</h3>
<p>One page means it fits a screen without scrolling. Like a bus route map: stops and direction, not every paving stone. A pipeline diagram needs exactly five kinds of information:</p>
<ul>
<li><strong>What starts it:</strong> pull request/merge request, push to <code>main</code>.</li>
<li><strong>Steps and dependency arrows:</strong> what must finish before the next one starts.</li>
<li><strong>Gates:</strong> where a red test stops everything, where it waits for a person (an approval, or just a manual click).</li>
<li><strong>Where secrets enter:</strong> only the kind ("registry token", "SSH key"), never a value.</li>
<li><strong>What comes out:</strong> an image tagged with the commit hash, and where it runs.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trigger</span><span class="lz-t">PR/MR or push to main</span><span class="lz-d">PR/MR runs tests only. A push to main goes on.</span></div>
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">test on Node 22 and 24</span><span class="lz-d">Red means no image is built. No secret of your own needed yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">build + push image</span><span class="lz-d">Needs a registry (image store) token. Tag = commit hash.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">scan the image for secrets</span><span class="lz-d">A found secret stops the run.</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">wait for a person, then deploy</span><span class="lz-d">How strong depends on the platform, see the table. Needs the SSH key. A failed smoke test rolls back.</span></div>
</div>
<p>"Gate 3" is not the same in the three files, so do not call them all "approved":</p>
<table>
<thead><tr><th>Platform</th><th>What stops before deploy</th><th>What you may say</th></tr></thead>
<tbody>
<tr><td>GitHub</td><td><em>Required reviewers</em> on the <code>production</code> environment. <strong>You must configure it</strong>; the YAML file creates no reviewer.</td><td>"Waits for approval", only once configured and once you have seen the job stop.</td></tr>
<tr><td>Jenkins</td><td><code>input</code> with <code>submitter</code> in <code>Jenkinsfile.deploy</code>.</td><td>"Waits for someone in the named group to click", after you have tried it.</td></tr>
<tr><td>GitLab (the file used here)</td><td><code>when: manual</code>: a button. Deployment approvals need protected environments, a Premium/Ultimate feature.</td><td>"Manual click". <strong>Not an approval</strong>: it does not require another person.</td></tr>
</tbody>
</table>
<h4>Step by step 4: generate the diagram from the CI file itself</h4>
<p>Hand-drawn diagrams go stale: you add a job and forget to draw it. <code>so-do.mjs</code> ("diagram") reads <code>needs</code> in <code>.gitlab-ci.yml</code> and prints Mermaid (a text language for diagrams). Both GitHub and GitLab render a <code>mermaid</code> block in Markdown files.</p>
<pre><code class="language-javascript">// Usage: node so-do.mjs &lt;.gitlab-ci.yml file&gt; — prints a Mermaid block from the needs in the file
import fs from 'node:fs';
import yaml from 'js-yaml';

const ci = yaml.load(fs.readFileSync(process.argv[2] ?? '.gitlab-ci.yml', 'utf8'));
const chung = ['stages', 'default', 'variables', 'workflow', 'include'];
const jobs = Object.entries(ci).filter(([k]) =&gt; !chung.includes(k) &amp;&amp; !k.startsWith('.'));

console.log('flowchart LR');
for (const [ten, job] of jobs) {
  const tay = job.when === 'manual' || job.rules?.some((r) =&gt; r.when === 'manual');
  const matrix = job.parallel?.matrix?.map((m) =&gt; Object.values(m).flat().join(', ')).join('; ');
  const nhan = [ten, matrix &amp;&amp; &#96;Node &#36;{matrix}&#96;, tay &amp;&amp; 'bấm tay'].filter(Boolean).join(' / ');
  console.log(&#96;  &#36;{ten}["&#36;{nhan}"]&#96;);
  if (job.needs) for (const n of job.needs) console.log(&#96;  &#36;{n.job ?? n} --&gt; &#36;{ten}&#96;);
  else if (ci.stages.indexOf(job.stage) &gt; 0) console.log(&#96;  %% &#36;{ten}: không có needs, chờ cả stage trước&#96;);
}</code></pre>
<pre><code class="language-bash">node so-do.mjs ../labflow-ci/.gitlab-ci.yml</code></pre>
<p>On the authoring machine, with the file from lesson 9.3 (<code>bấm tay</code> means manual click):</p>
<div class="out">flowchart LR
  test["test / Node 22, 24"]
  build["build"]
  test --&gt; build
  scan["scan"]
  build --&gt; scan
  deploy["deploy / bấm tay"]
  scan --&gt; deploy</div>
<p>Paste it into the <code>## Pipeline</code> section of the README, wrapped like this:</p>
<pre><code class="language-text">&#96;&#96;&#96;mermaid
flowchart LR
  test --&gt; build --&gt; scan --&gt; deploy
&#96;&#96;&#96;</code></pre>
<p>The program knows only <code>needs</code>, the matrix and <code>when: manual</code>. It does not understand <code>include</code>, <code>extends</code> or trigger conditions. So add triggers and secrets by hand, then compare with the pipeline graph GitLab draws after a real run.</p>

<h3>The measurable number: build time before and after</h3>
<p>"I made the pipeline much faster" cannot be checked. A checkable sentence has all of: <strong>what was measured, which single thing changed, how many runs, on which machine, and that the work stayed the same</strong>. Like boasting you run faster: it must be the same distance.</p>
<p>First pick the right kind of time. Time <em>waiting</em> in the queue, <em>running</em> time of each job and time of the <em>whole pipeline</em> are three different numbers; how to fetch them is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>.</p>
<h4>Step by step 5: measure one real change on your own machine</h4>
<p>The change measured: running four test files <em>one after another</em> versus <em>at the same time</em> (<code>--test-concurrency</code>). The tests use <code>scrypt</code> (a password hash that costs CPU on purpose), so there is real work to do. A third configuration named <code>gian-lan</code> ("cheating") is also fast, but runs only one file. <code>truoc</code> means before, <code>sau</code> means after.</p>
<pre><code class="language-javascript">// Before/after measurement: 8 tests with real CPU work (scrypt), files one by one versus 4 files at once
// Usage: node do.mjs  -&gt;  prints a table and writes do.json
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'do-'));
for (const i of [1, 2, 3, 4]) {
  fs.writeFileSync(path.join(goc, &#96;mat-khau-&#36;{i}.test.mjs&#96;), &#96;
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scryptSync } from 'node:crypto';
for (const ten of ['bam', 'so-khop']) test(ten, () =&gt; {
  for (let k = 0; k &lt; 3; k++) assert.equal(scryptSync('mat-khau', 'muoi', 32, { N: 2 ** 14 }).length, 32);
});
&#96;);
}
const tep = [1, 2, 3, 4].map((i) =&gt; &#96;mat-khau-&#36;{i}.test.mjs&#96;);
const CAU_HINH = {
  truoc: ['--test-concurrency=1', ...tep],
  sau: ['--test-concurrency=4', ...tep],
  'gian-lan': ['--test-concurrency=4', tep[0]],
};
const SO_LAN = 7;
const ketQua = Object.fromEntries(Object.keys(CAU_HINH).map((k) =&gt; [k, { ms: [], test: 0 }]));
try {
  for (let lan = 0; lan &lt; SO_LAN; lan++) {
    // interleave the configurations in each round, so a busy moment hits all three
    for (const [ten, doiSo] of Object.entries(CAU_HINH)) {
      const t0 = performance.now();
      const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...doiSo], { cwd: goc, encoding: 'utf8', timeout: 20000 });
      if (r.status !== 0) throw new Error(&#96;&#36;{ten} hỏng:&#92;n&#36;{r.stdout}&#36;{r.stderr}&#96;);
      ketQua[ten].ms.push(Math.round(performance.now() - t0));
      ketQua[ten].test = Number(r.stdout.match(/^# pass (&#92;d+)$/m)[1]);
    }
  }
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}
const may = { he: &#96;&#36;{process.platform} &#36;{process.arch}&#96;, node: process.version, soNhan: os.availableParallelism() };
fs.writeFileSync(new URL('./do.json', import.meta.url), JSON.stringify({ may, ketQua }, null, 1) + '&#92;n');
console.log(&#96;máy: &#36;{may.he}, Node &#36;{may.node}, &#36;{may.soNhan} nhân&#96;);
for (const [ten, { ms, test }] of Object.entries(ketQua))
  console.log(&#96;&#36;{ten.padEnd(9)} test đạt: &#36;{test}  từng lần (ms): &#36;{ms.join(' ')}&#96;);</code></pre>
<pre><code class="language-bash">node do.mjs</code></pre>
<p>One run, measured on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ. The line labels read "machine … cores", then "tests passed" and "each run (ms)":</p>
<div class="out">máy: darwin arm64, Node v26.8.1, 10 nhân
truoc     test đạt: 8  từng lần (ms): 1138 1126 1138 1132 1134 1114 1099
sau       test đạt: 8  từng lần (ms): 354 322 331 328 320 321 324
gian-lan  test đạt: 2  từng lần (ms): 327 324 325 320 309 309 307</div>
<p>Now let the machine decide what you are allowed to say. The three conditions in <code>so-sanh.mjs</code> ("compare") are <strong>self-imposed, not a statistical test</strong>: same number of passing tests, at least 5 runs per side, and the slowest "after" run still faster than the fastest "before" run.</p>
<pre><code class="language-javascript">// Usage: node so-sanh.mjs — reads do.json, allows "faster" only when three conditions hold
import fs from 'node:fs';

const { may, ketQua } = JSON.parse(fs.readFileSync(new URL('./do.json', import.meta.url), 'utf8'));
const giua = (a) =&gt; {
  const s = [...a].sort((x, y) =&gt; x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const giay = (ms) =&gt; (ms / 1000).toFixed(2) + ' s';
const truoc = ketQua.truoc;
for (const ten of Object.keys(ketQua).filter((k) =&gt; k !== 'truoc')) {
  const sau = ketQua[ten];
  const lyDo = [];
  if (truoc.test !== sau.test) lyDo.push(&#96;số test khác nhau (&#36;{truoc.test} và &#36;{sau.test})&#96;);
  if (Math.min(truoc.ms.length, sau.ms.length) &lt; 5) lyDo.push('ít hơn 5 lần đo mỗi bên');
  if (Math.max(...sau.ms) &gt;= Math.min(...truoc.ms)) lyDo.push('hai khoảng đo chồng lên nhau');
  console.log(&#96;[truoc -&gt; &#36;{ten}]&#96;);
  for (const [n, k] of [['truoc', truoc], [ten, sau]])
    console.log(&#96;  &#36;{n.padEnd(9)} trung vị &#36;{giay(giua(k.ms))} (thấp nhất &#36;{giay(Math.min(...k.ms))}, cao nhất &#36;{giay(Math.max(...k.ms))})&#96;);
  if (lyDo.length) console.log(&#96;  KHÔNG ĐƯỢC NÓI "nhanh hơn": &#36;{lyDo.join('; ')}&#96;);
  else console.log(&#96;  Câu được phép nói: "&#36;{sau.test} test: trung vị từ &#36;{giay(giua(truoc.ms))} xuống &#36;{giay(giua(sau.ms))}, &#36;{sau.ms.length} lần mỗi bên, một máy &#36;{may.soNhan} nhân"&#96;);
}</code></pre>
<pre><code class="language-bash">node so-sanh.mjs</code></pre>
<p><code>trung vị</code> is the median; <code>thấp nhất</code> and <code>cao nhất</code> are lowest and highest. The last line of the first block is the sentence you may say; the second block refuses "faster" because the test counts differ.</p>
<div class="out">[truoc -&gt; sau]
  truoc     trung vị 1.13 s (thấp nhất 1.10 s, cao nhất 1.14 s)
  sau       trung vị 0.32 s (thấp nhất 0.32 s, cao nhất 0.35 s)
  Câu được phép nói: "8 test: trung vị từ 1.13 s xuống 0.32 s, 7 lần mỗi bên, một máy 10 nhân"
[truoc -&gt; gian-lan]
  truoc     trung vị 1.13 s (thấp nhất 1.10 s, cao nhất 1.14 s)
  gian-lan  trung vị 0.32 s (thấp nhất 0.31 s, cao nhất 0.33 s)
  KHÔNG ĐƯỢC NÓI "nhanh hơn": số test khác nhau (8 và 2)</div>
<p>The two later configurations take about the same time. The clock alone cannot tell them apart; only the <strong>test count</strong> reveals that <code>gian-lan</code> is fast because it skips work.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a pipeline that is faster because it checks less.</strong> Dropping a scan step, narrowing <code>rules</code>, switching off one matrix branch: the clock improves every time. Avoid it: next to every time figure write a work figure (tests passed, jobs run), and say plainly if you removed work on purpose.</p></div>
<p><strong>Apply it to your pipeline:</strong> the numbers above are only tests on one machine, <strong>not</strong> CI time. For portfolio numbers, run the pipeline at least 5 times before the change and 5 times after, changing one thing only (for example add a lockfile-keyed cache), then copy the durations from the CI platform into a JSON file.</p>
<p><code>so-sanh.mjs</code> <strong>takes no path</strong>: it always reads the <code>do.json</code> next to it, that is <code>b113/do.json</code>. If you put the CI numbers somewhere else and run it, it still prints the local test timings written by <code>do.mjs</code>, and you can easily mistake them for CI numbers. The minimum shape of the file:</p>
<pre><code class="language-text">{
  "may": { "soNhan": 2 },
  "ketQua": {
    "truoc": { "ms": […], "test": 8 },
    "sau":   { "ms": […], "test": 8 }
  }
}</code></pre>
<ul>
<li><code>…</code> is where your real numbers go: each <code>ms</code> is an <strong>array</strong> of at least 5 numbers, each one the duration of one run in milliseconds (1 minute 30 seconds is <code>90000</code>). A file that still contains <code>…</code> is not JSON yet, and the script will fail.</li>
<li>Spell the two names <code>truoc</code> ("before") and <code>sau</code> ("after") exactly. The script requires <code>truoc</code> as its baseline.</li>
<li><code>test</code> is the number of passing tests on that side; <code>soNhan</code> is the core count of the machine that ran the job. <code>2</code> and <code>8</code> are only examples; use yours.</li>
</ul>
<p>Do this in <code>b113</code>, in this order:</p>
<pre><code class="language-bash">cp do.json do.may.json        <span class="tok-comment"># back up the local measurements</span>
<span class="tok-comment"># open do.json, replace ALL of it with the CI numbers in the shape above, save</span>
node so-sanh.mjs
cp do.json ../labflow-ci/docs/do.json   <span class="tok-comment"># copy only after reading the result</span></code></pre>
<p>Do not rerun <code>do.mjs</code> in between, because it overwrites <code>do.json</code>. The printed sentence says "one N-core machine" in Vietnamese; when you tell it, add which runner it was and whether you timed a job or the whole pipeline. If the result is "may not say faster", write exactly that. "I measured and found caching does not help a small project" is still a good story.</p>

<h3>The two-minute walkthrough</h3>
<p>Two minutes is like a long lift ride: you cannot tell everything, so choose one path. The outline below is a suggestion; time yourself with your phone and adjust.</p>
<table>
<thead><tr><th>Time</th><th>Say</th><th>Point at</th></tr></thead>
<tbody>
<tr><td>0:00–0:15</td><td>The problem: one app, the same release process on three platforms.</td><td>First three README lines</td></tr>
<tr><td>0:15–0:50</td><td>The path of one commit through the gates.</td><td>The diagram</td></tr>
<tr><td>0:50–1:20</td><td>One decision and its trade-off.</td><td>A piece of the pipeline file</td></tr>
<tr><td>1:20–1:45</td><td>One failure, how you found it, how you fixed it.</td><td>A log or a commit</td></tr>
<tr><td>1:45–2:00</td><td>The number, the limits, what comes next.</td><td>Measurements and Not done</td></tr>
</tbody>
</table>
<p>A sample talk. You <strong>must</strong> replace the square brackets with your own true story; if you have not done it, drop the sentence. The first paragraph describes the run: if you have not run all of it, change "every commit is" to "the pipeline is written so that every commit is".</p>
<blockquote><p>"This is LabFlow, a lab-room booking app in Node.js. I used it to build the same release process on GitHub Actions, Jenkins and GitLab CI. Every commit to main is tested on Node 22 and 24, built into an image tagged with the commit hash, scanned for secrets, and then stops before deploying. The Jenkins version waits at an input step for someone in the named group; the GitHub version waits for required reviewers [say this only if you configured them]; the GitLab version here is just a manual click, not an approval.</p>
<p>The decision I want to mention is putting test, smoke, scan and deploy into scripts in the ci folder that all three platforms call. Image build and push, triggers, approval and locking are still written per platform, so changing platform still means rewriting those. The trade-off is that the log has fewer, bigger steps, so it is harder to see where time goes.</p>
<p>I learned most when [which step] failed because of [cause]. I looked at [which log], fixed it in [which commit], and added [which guard] so it does not happen again.</p>
<p>I measured [what] [how many] times on each side: the median went from [before] to [after], with the same number of tests. The [which platform] part I have written but not run. Next I would [one thing]."</p></blockquote>
<p>Do not bet on a live demo: the interview room network, your runner at home or Jenkins on your laptop may refuse at the worst moment. Open the run page in advance and keep screenshots as a backup. "Tell me about yourself" is a separate exercise, see <a href="/courses/interview-prep/learn?lessonSlug=pv-2-1-gioi-thieu">interview-prep 2.1</a>.</p>

<h3>The attacker's view: a portfolio is also a map</h3>
<p>A public repository that recruiters can read is readable by others too: secret variable names, server paths, SSH user, tool versions. None of them is a key, but together they make directions. Use fake values (<code>vps.example.com</code>) in the repository and keep real values in the platform's secret store.</p>
<p>A real case: in March 2025 the popular action <code>tj-actions/changed-files</code> had code injected into it that exposed secrets in CI logs (CVE-2025-30066). The lesson for your portfolio: pin actions to a full commit SHA, as <code>release.yml</code> from lesson 9.1 does, and remember that once a secret is printed to a log you must treat it as leaked.</p>

<h3>What if…?</h3>
<table>
<thead><tr><th>Situation</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>You never ran Jenkins, only wrote the file</td><td>Write "written, not run". Explaining why each part is there beats a false claim followed by "show me the log".</td></tr>
<tr><td>Your free CI minutes are gone</td><td>Use the logs saved in <code>docs/</code>, with date and commit hash.</td></tr>
<tr><td>The interviewer only uses Azure DevOps</td><td>Talk about what carries over: scripts in the repo, approval gates, secret handling, before/after measurement. Do not claim a tool you have not used.</td></tr>
<tr><td>You are asked about a line you do not understand</td><td>"I took this line from the documentation, I understand it does X, I have not checked case Y."</td></tr>
<tr><td>You used AI to write the pipeline</td><td>Say so, then show how you verified it (<a href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc">interview-prep 3.3</a>).</td></tr>
</tbody>
</table>

<h3>How companies do it</h3>
<p>The company equivalent of a portfolio is the pipeline handover document. <code>Jenkinsfile</code> and <code>.gitlab-ci.yml</code> live in the repository and are reviewed like code. Shared logic sits in a versioned shared library or template. The README says who approves deploys, which store holds the secrets (never their values) and how to roll back.</p>
<p>A speed-up proposal usually has to come with numbers: duration before and after over several runs, with the same tests. Newcomers are often given exactly this kind of small task: fix a red pipeline, add a scan stage, port a freestyle job to a Jenkinsfile. Each can go into a private notebook as "before, what I did, after" — without copying client code.</p>

<h3>And cuongthai.com?</h3>
<p>cuongthai.com runs on one VPS, Docker Compose and scripts: images are built on a home machine, the VPS only pulls and swaps them, and GitHub Actions does not deploy; it handles lint, typecheck and a scheduled disk cleanup job. That is <strong>still enough</strong> for one person running one site; adding Jenkins just to put a word on a CV adds a machine to patch and back up. So the portfolio should be a <strong>separate</strong> repository, not the real one opened up.</p>
<p>Its true stories, though, are excellent material in the shape "constraint, decision, guard": building on the VPS once got killed by the operating system for running out of RAM (exit 137), so builds moved home; on 18 August 2026 the backend image was built from the wrong Dockerfile, the build was green and the API returned 502 for about seven minutes, after which a pre-push check was added. Explaining "a green build does not mean the image runs" with your own story beats any definition. When you tell it, leave out IPs, machine names and configuration values.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "Walk me through the pipeline in this repository in two minutes."</strong><br>Sample: follow one commit: trigger, test, build, scan, the wait before deploy (which platform approves, which only has a manual click), deploy, rollback; say at once which platform has run and which is only written.<br><em>Follow-up:</em> "Why scan after the build and not only the source?" — here the scan checks what is inside the image, the thing that will actually run; scanning source is a different question.<br><em>Common mistake:</em> reciting a list of tools instead of telling the path.</p>
<p><strong>2. (Fresher) "You say the pipeline got faster. How did you measure?"</strong><br>Sample: give what was measured, the single change, number of runs, median and range, unchanged test count, which machine/runner.<br><em>Follow-up:</em> "Why not take the fastest run?" — one lucky run is not representative; still, a few runs are not certainty, so I report the range too.<br><em>Common mistake:</em> quoting a percentage with no raw data, or comparing a cold-cache run with a warm one and claiming credit without having changed anything.</p>
<p><strong>3. (1–2 years) "Three pipeline files for one app: how do you stop them drifting apart?"</strong><br>Sample: test, smoke, scan and deploy in shared scripts; build/push, triggers, approval and locks are written separately, so a change there must be checked against all three files; the same acceptance criteria for all three; changing a script means rerunning all three; accept that the shells differ.<br><em>Follow-up:</em> "Why would a real project not keep all three?" — each copy is more maintenance and one more place holding secrets; three exist here only for learning and comparison.<br><em>Common mistake:</em> presenting three platforms as a production strength.</p>
<p><strong>4. (3+ years) "If a team used this repository as the template for 20 services, what would you change?"</strong><br>Sample: move shared parts into a version-pinned shared library or template; dedicated production runners; secrets per folder/group; measure duration and failure rate before optimising; provide an upgrade path for the template.<br><em>Follow-up:</em> "Why pin versions instead of always taking the latest?" — one bug in the template would turn every service red at once; pinning lets teams upgrade one by one.<br><em>Common mistake:</em> proposing a new tool before asking about constraints.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Merge <code>b91</code>, <code>b92</code>, <code>b93</code> into <code>labflow-ci</code> with <code>gop-ho-so.sh</code>, then run <code>./ci/test.sh</code> and <code>./ci/smoke.sh</code> inside it.</li>
<li>Write <code>README.md</code> from the template and fill the <code>Status</code> table with what you have <strong>actually</strong> done.</li>
<li>Run <code>so-do.mjs</code>, paste the diagram into the <code>Pipeline</code> section and add triggers and secrets by hand.</li>
<li>Run <code>do.mjs</code> and <code>so-sanh.mjs</code> to practise reading numbers, copy <code>do.json</code> into <code>docs/</code> and state in the README that these are local test timings, not CI timings.</li>
<li><code>git init</code>, commit, run <code>gitleaks git .</code> and <code>kiem-ho-so.mjs</code>, then record a two-minute talk and listen to it.</li>
</ol><p><strong>Done when:</strong> <code>kiem-ho-so.mjs</code> prints the "passed the machine gate" verdict; gitleaks reports <code>no leaks found</code>; the recording is no longer than 2 minutes 15 seconds and claims nothing you have not done.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio repository</span><span class="v">A public repository that is the evidence for what your CV says.</span></div>
<div class="kv"><span class="k">Walkthrough</span><span class="v">Leading a listener along one path through a system, with a time limit.</span></div>
<div class="kv"><span class="k">Median</span><span class="v">The middle value of sorted runs, little affected by one odd run.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">The "before" measurement; without it you cannot say "faster".</span></div>
<div class="kv"><span class="k">Badge</span><span class="v">A small image showing pipeline status, silent about what was checked.</span></div>
<div class="kv"><span class="k">NDA</span><span class="v">A promise not to take company or client information outside.</span></div>
<div class="kv"><span class="k">Mermaid</span><span class="v">Diagram syntax inside Markdown, reviewable like code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A portfolio answers four questions: what it does, what it looks like, whether it ran, what you improved.</li>
<li>One app, one set of scripts for test/smoke/scan/deploy, one shell per platform with its own build, triggers, approval and locks; only one platform holds the deploy key.</li>
<li>Before publishing: scan the whole Git history, check IPs and emails by machine and eye, see who can read logs, take no client code.</li>
<li>The status table separates "written", "run green" and "broken on purpose".</li>
<li>A number counts only with raw data, several runs and the same amount of work.</li>
<li>Two minutes is one path: problem, diagram, one decision, one failure, the number and the limits.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">The official mapping, for "how do the two differ?".</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — Secure use</span><span class="lc-sub">Self-hosted runners and public repositories, secret redaction in logs.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Gitleaks</span><span class="lc-sub">How to scan a folder and how to scan Git history.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions/changed-files)</span><span class="lc-sub">The official advisory about secrets exposed in CI logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Hồ sơ và trình bày</span>
<h2>Một repo chạy được, một sơ đồ và một con số có bằng chứng nói thay bạn tốt hơn một dòng "biết CI/CD" trong CV</h2>
<p class="lead">Bạn đã port pipeline LabFlow qua ba nền. Bài này biến công việc đó thành thứ người khác kiểm được: một repo công khai, một sơ đồ một trang, số đo "trước/sau" trung thực và phần trình bày hai phút. Học xong bạn có bản nháp của cả bốn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">interview-prep 1.3</a>: kho ghim, README và lịch sử commit làm chỗ dựa cho CV. Ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">interview-prep 2.2</a>: kể chuyện theo STAR (Tình huống, Nhiệm vụ, Hành động, Kết quả). Ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-3-phuong-sai">github-actions 7.3</a>: cùng một workflow mà mỗi lần chạy một thời lượng khác. Bài này không giảng lại, chỉ làm phần riêng của một hồ sơ pipeline.</p></div>

<h3>Liên tưởng: căn nhà mẫu, không phải bản quảng cáo</h3>
<p>Tờ rơi ghi "nhà đẹp, thoáng mát" thì ai in cũng được. Nhà mẫu thì khách mở được vòi nước, bật được đèn. CV ghi "thành thạo Jenkins, GitLab CI" là tờ rơi. Repo mà người ta mở ra, đọc được pipeline và thấy bằng chứng đã chạy là nhà mẫu.</p>
<p>Ở buổi phỏng vấn thực tập, người hỏi không có thời gian đọc hết mã. Vì vậy hồ sơ phải trả lời nhanh bốn câu, theo đúng thứ tự này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Nó làm gì?</span><span class="lz-d">Ba dòng đầu README: ứng dụng gì, pipeline đi qua những bước nào.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Trông thế nào?</span><span class="lz-d">Sơ đồ một trang, nhìn là thấy chỗ dừng trước deploy nằm đâu.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chạy thật chưa?</span><span class="lz-d">Bảng trạng thái từng nền, kèm đường dẫn tới lượt chạy hoặc log.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Bạn cải thiện gì?</span><span class="lz-d">Một con số trước/sau, kèm cách đo và số thô.</span></div>
</div>
<p>Intern DevOps tuần đầu ở dự án cũng làm đúng bốn việc này, chỉ khác là cho pipeline của người khác: đọc nó, vẽ lại, hỏi nó đang xanh hay đỏ, rồi báo cáo thay đổi của mình có đáng không.</p>

<h3>Repo công khai: một ứng dụng, ba lớp vỏ, một bộ script</h3>
<p>Repo (kho mã) của hồ sơ <strong>không</strong> nên là ba thư mục chép lại ba lần. Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">bài 9.4</a> bạn đã thấy bốn script trong <code>ci/</code> giống nhau từng byte ở cả ba nền. Giữ đúng điều đó: mỗi nền có một "lớp vỏ" (tệp pipeline). Test, smoke, quét và deploy nằm trong <code>ci/*.sh</code> dùng chung. Còn build/push ảnh (các lệnh <code>docker login/build/push</code>), kích hoạt, duyệt, khoá chống chạy chồng và chuẩn bị khoá SSH vẫn viết riêng trong từng tệp: đổi nền thì phải viết lại phần đó.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitHub Actions đọc</span><span class="lz-v"><code>.github/workflows/release.yml</code></span></div>
<div class="lz-layer"><span class="lz-k">GitLab CI đọc</span><span class="lz-v"><code>.gitlab-ci.yml</code> ở gốc repo</span></div>
<div class="lz-layer"><span class="lz-k">Jenkins đọc</span><span class="lz-v"><code>Jenkinsfile</code> và <code>Jenkinsfile.deploy</code> (đường dẫn khai trong cấu hình job)</span></div>
<div class="lz-layer"><span class="lz-k">Mỗi vỏ tự viết</span><span class="lz-v">kích hoạt, build/push ảnh, duyệt hoặc bấm tay, khoá (<code>concurrency</code>, <code>resource_group</code>, <code>lock</code>), đưa bí mật vào</span></div>
<div class="lz-layer"><span class="lz-k">Cả ba cùng gọi</span><span class="lz-v"><code>ci/*.sh</code>: test, smoke (kiểm khói — gọi vài đường dẫn cốt lõi xem còn sống), quét, deploy</span></div>
<div class="lz-layer"><span class="lz-k">Ứng dụng</span><span class="lz-v"><code>src/</code>, <code>test/</code>, <code>Dockerfile</code>, <code>package.json</code></span></div>
</div>
<h4>Chạy thử từng bước 1: gộp ba bản port thành một thư mục</h4>
<p>Cần <code>jgc-lab</code> với <code>labflow</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>) và <code>b91</code>, <code>b92</code>, <code>b93</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">9.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a>). Tạo <code>jgc-lab/b113</code>, cài <code>js-yaml</code> rồi lưu <code>gop-ho-so.sh</code>:</p>
<pre><code class="language-bash">cd jgc-lab
mkdir b113
cd b113
npm init -y
npm install js-yaml@4</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./gop-ho-so.sh &lt;thư-mục-jgc-lab&gt; &lt;thư-mục-hồ-sơ-mới&gt;
set -euo pipefail
lab="&#36;{1:?thieu thu muc jgc-lab}"
ho_so="&#36;{2:?thieu thu muc ho so}"
if [ -e "$ho_so" ]; then
  echo "DUNG: $ho_so da ton tai" &gt;&amp;2
  exit 1
fi
mkdir -p "$ho_so/.github/workflows" "$ho_so/ci" "$ho_so/docs"

# Ứng dụng: chỉ chép đúng những thứ cần, không chép cả thư mục
cp -R "$lab/labflow/src" "$lab/labflow/test" "$ho_so/"
cp "$lab/labflow/Dockerfile" "$lab/labflow/package.json" &#92;
  "$lab/labflow/.gitignore" "$lab/labflow/.dockerignore" "$ho_so/"

# Ba lớp vỏ pipeline
cp "$lab/b91/release.yml" "$ho_so/.github/workflows/release.yml"
cp "$lab/b92/Jenkinsfile" "$lab/b92/Jenkinsfile.deploy" "$ho_so/"
cp "$lab/b93/.gitlab-ci.yml" "$ho_so/"

# Một bộ script dùng chung: trùng tên mà khác nội dung thì dừng
for tep in "$lab"/b91/ci/*.sh "$lab"/b92/ci/*.sh "$lab"/b93/ci/*.sh; do
  dich="$ho_so/ci/$(basename "$tep")"
  if [ -e "$dich" ] &amp;&amp; ! cmp -s "$tep" "$dich"; then
    echo "DUNG: $(basename "$tep") khac nhau giua hai ban port" &gt;&amp;2
    exit 1
  fi
  cp "$tep" "$dich"
done
chmod +x "$ho_so"/ci/*.sh
echo "Da gop ho so:"
(cd "$ho_so" &amp;&amp; find . -type f | sed 's|^&#92;./||' | LC_ALL=C sort)</code></pre>
<p>Script chép <strong>từng thứ được kể tên</strong>, không chép cả thư mục. Nhờ vậy tệp <code>.env</code>, khoá SSH tập hay thư mục <code>.git</code> cũ không đi theo. Nó cũng dừng nếu hai bản port có script trùng tên mà khác nội dung.</p>
<pre><code class="language-bash">chmod +x gop-ho-so.sh
./gop-ho-so.sh .. ../labflow-ci</code></pre>
<p>Kết quả trên máy soạn (macOS arm64, Node 26.8.1; đầu vào là tệp của các bài trong khoá):</p>
<div class="out">Da gop ho so:
.dockerignore
.github/workflows/release.yml
.gitignore
.gitlab-ci.yml
Dockerfile
Jenkinsfile
Jenkinsfile.deploy
ci/deploy.sh
ci/gop-thu.sh
ci/kiem-sha.sh
ci/scan.sh
ci/smoke.sh
ci/test.sh
package.json
src/dat-phong.mjs
src/server.mjs
test/dat-phong.test.mjs</div>
<p>Việc đầu tiên với repo mới: chạy nó như một người lạ. Trong <code>labflow-ci</code>, gõ <code>./ci/test.sh</code> rồi <code>./ci/smoke.sh</code>. Trên máy soạn (đặt <code>PORT=20441</code> vì dải cổng riêng của khoá):</p>
<div class="out">== test LabFlow @ local ==
..
== xong ==
curl: (7) Failed to connect to 127.0.0.1 port 20441 after 0 ms: Couldn't connect to server
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK</div>
<p>Dòng <code>curl: (7)</code> không phải lỗi hỏng: <code>smoke.sh</code> hỏi sớm khi ứng dụng chưa kịp mở cổng, rồi <code>--retry</code> hỏi lại. Nếu người phỏng vấn thấy dòng này, bạn giải thích được là đủ.</p>

<h3>Đẩy lên hai nơi, nhưng chỉ một nền được cầm khoá deploy</h3>
<p>Một kho Git đẩy được tới nhiều remote (địa chỉ kho ở xa). Cách đơn giản: một remote GitHub, một remote GitLab.com, đẩy cùng một commit.</p>
<p><strong>Đọc hai đoạn này trước khi gõ lệnh push.</strong> Một lần đẩy sẽ đánh thức <strong>hai</strong> nền. Nếu cả hai cùng có khoá SSH tới một máy chủ thì hai lượt deploy có thể đua nhau: <code>concurrency</code> của GitHub và <code>resource_group</code> của GitLab đều chỉ xếp hàng trong nền của mình. cuongthai.com từng có chuyện cùng họ: ngày 03/07/2026 hai quy trình deploy tự chạy khi push đua nhau và feed trả lỗi 500. Với repo hồ sơ, chọn <strong>một</strong> nền cầm khoá (hoặc không nền nào), và ghi rõ trong README.</p>
<p>Một chỗ dễ quên trên GitHub: workflow nhắc tới environment <code>production</code> chưa tồn tại thì GitHub tự tạo nó, <strong>chưa có người duyệt nào</strong> (<a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">github-actions 9.4</a>).</p>
<div class="callout danger"><p><strong>Repo private thường không đặt được người duyệt.</strong> Theo tài liệu GitHub, với gói Free, Pro hay Team, luật <em>Required reviewers</em> chỉ có ở repo <strong>công khai</strong>. Vì vậy làm đúng thứ tự: (1) qua bốn cửa kiểm bên dưới và đổi repo sang public; (2) tạo environment <code>production</code>, thêm người duyệt; (3) chạy lại workflow và thấy job <code>deploy</code> <strong>thật sự dừng chờ</strong> (bấm Reject); (4) lúc đó mới bỏ khoá deploy vào. Chưa thấy nó dừng thì chưa bỏ khoá. Nếu người duyệt duy nhất là chính bạn thì đó là bước tự xác nhận, đừng kể là có người thứ hai duyệt.</p></div>
<pre><code class="language-bash">cd ../labflow-ci
git init -b main
git add .
git status          <span class="tok-comment"># đọc từng dòng trước khi commit</span>
git commit -m "LabFlow: một pipeline trên ba nền"
git remote add github git@github.com:&lt;ten-ban&gt;/labflow-ci.git
git remote add gitlab git@gitlab.com:&lt;ten-ban&gt;/labflow-ci.git
git push github main
git push gitlab main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đẩy lên tài khoản nào) — trên máy bạn, cần thấy:</strong> hai repo có cùng commit đầu; GitHub liệt kê workflow <code>release</code> ở tab Actions; GitLab tạo một pipeline ở mục Build, và job đứng chờ nếu runner gắn tag mà tệp yêu cầu chưa chạy. <strong>Đạt khi:</strong> <code>git ls-remote github main</code> và <code>git ls-remote gitlab main</code> in cùng một mã commit. Hãy tạo repo ở chế độ riêng (private) trước, đổi sang công khai sau khi qua mục kiểm bên dưới.</p></div>
<div class="callout warn"><p><strong>Biết trước để khỏi hoảng:</strong> lần push đầu lên GitHub vào <code>main</code> không chỉ chạy test. <code>release.yml</code> chạy tiếp <code>build</code> (<strong>đẩy một ảnh thật lên ghcr.io</strong>), <code>scan</code>, rồi <code>deploy</code>. Chưa có environment, biến và khoá thì <code>deploy</code> <strong>đỏ vì thiếu <code>DEPLOY_HOST</code>/khoá: điều dự kiến</strong>, không phải bạn gộp sai. Mở log để chắc đúng lý do đó, rồi ghi đúng như vậy vào bảng <code>Status</code>, ví dụ ô "Đã chạy xanh": "test, build, quét; deploy đỏ vì chưa cấu hình". Job đỏ ở chỗ khác hoặc vì lý do khác thì phải tìm nguyên nhân.</p></div>

<h3>Trước khi bấm "Public": bốn cửa kiểm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lịch sử Git</div><div class="lz-nsub">Bí mật đã xoá khỏi tệp vẫn nằm trong commit cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thông tin hạ tầng</div><div class="lz-nsub">IP máy chủ, email, tên nội bộ: máy quét bí mật thường không coi là bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Log và artifact</div><div class="lz-nsub">Repo công khai thì người ngoài có thể đọc được log CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quyền của người khác</div><div class="lz-nsub">Mã công ty, mã khách hàng, mã chung của nhóm: không phải của riêng bạn.</div></div></div>
</div>
<h4>Chạy thử từng bước 2: "xoá rồi" chưa phải là mất</h4>
<p>Lưu đoạn dưới thành <code>02-lich-su.mjs</code> trong <code>b113</code>. Nó dựng một kho tạm, commit nhầm một token <strong>giả</strong> (sinh bằng code lúc chạy), xoá nó ở commit sau, rồi quét bằng gitleaks theo hai kiểu:</p>
<pre><code class="language-javascript">// Kho git tạm: commit nhầm một token GIẢ (sinh lúc chạy), xoá ở commit sau, rồi quét hai kiểu bằng gitleaks THẬT
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = 'tmp/jgc113/kho-lo';
fs.rmSync(kho, { recursive: true, force: true });
fs.mkdirSync(kho, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=hoc', '-c', 'user.email=hoc@example.com', ...a], { env, stdio: 'pipe' });

const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = 'gh' + 'p_' + Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('');
git('init', '-q', '-b', 'main');
fs.writeFileSync(&#96;&#36;{kho}/deploy.env&#96;, &#96;TOKEN=&#36;{gia}&#92;n&#96;);
git('add', '.'); git('commit', '-qm', 'them cau hinh deploy');
git('rm', '-q', 'deploy.env'); fs.writeFileSync(&#96;&#36;{kho}/README.md&#96;, '# demo&#92;n');
git('add', '.'); git('commit', '-qm', 'xoa token');

for (const kieu of ['dir', 'git']) {
  const r = spawnSync('gitleaks', [kieu, kho, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '--verbose'], { encoding: 'utf8', env, timeout: 15000 });
  console.log(&#96;$ gitleaks &#36;{kieu}  -&gt;  mã thoát &#36;{r.status}&#96;);
  for (const d of (r.stdout + r.stderr).split('&#92;n'))
    if (/^(RuleID|File|Line):|INF|WRN/.test(d)) console.log(d.replace(/^&#92;S+ (INF|WRN) /, '$1 ').replace(kho + '/', ''));
}</code></pre>
<p>Chạy <code>node 02-lich-su.mjs</code> (cần gitleaks và git; đổi <code>tmp/jgc113/kho-lo</code> thành thư mục tạm của bạn nếu muốn). Một lần chạy trên máy soạn, gitleaks 8.30.1:</p>
<div class="out">$ gitleaks dir  -&gt;  mã thoát 0
INF scanned ~7 bytes (7 bytes) in 2.1ms
INF no leaks found
$ gitleaks git  -&gt;  mã thoát 3
RuleID:      github-pat
File:        deploy.env
Line:        1
INF 2 commits scanned.
INF scanned ~54 bytes (54 bytes) in 32.5ms
WRN leaks found: 1</div>
<p><code>gitleaks dir</code> chỉ nhìn các tệp đang có, nên báo sạch. <code>gitleaks git</code> đọc lịch sử nên vẫn thấy. Với repo hồ sơ, hãy chạy kiểu <code>git</code>. Nếu thấy bí mật thật: <strong>thu hồi và cấp lại trước</strong>, dọn lịch sử sau (<a href="/courses/interview-prep/learn?lessonSlug=pv-5-1-git">interview-prep 5.1</a>).</p>
<h4>Chạy thử từng bước 3: cửa máy cho cả repo</h4>
<p>Lưu <code>kiem-ho-so.mjs</code> vào <code>b113</code>. Luật trong tệp là <strong>luật tự đặt cho hồ sơ này</strong>, không phải chuẩn của nền nào:</p>
<pre><code class="language-javascript">// Dùng: node kiem-ho-so.mjs &lt;thư-mục-hồ-sơ&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? '.';
const co = (t) =&gt; fs.existsSync(path.join(goc, t));
const doc = (t) =&gt; fs.readFileSync(path.join(goc, t), 'utf8');
let hong = 0;
const kiem = (dat, ten, chiTiet = '') =&gt; {
  if (!dat) hong++;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{ten}&#36;{dat || !chiTiet ? '' : ': ' + chiTiet}&#96;);
};

const ongDan = ['.github/workflows/release.yml', '.gitlab-ci.yml', 'Jenkinsfile', 'Jenkinsfile.deploy'];
for (const t of ongDan) kiem(co(t), &#96;có &#36;{t}&#96;);
for (const t of ongDan.slice(0, 2)) {
  if (!co(t)) continue;
  try { yaml.load(doc(t)); kiem(true, &#96;&#36;{t} đọc được bằng js-yaml&#96;); }
  catch (e) { kiem(false, &#96;&#36;{t} đọc được bằng js-yaml&#96;, e.reason); }
}

// Script mà pipeline gọi phải có thật trong repo
const goi = new Set(ongDan.filter(co).flatMap((t) =&gt; doc(t).match(/ci&#92;/[&#92;w-]+&#92;.sh/g) ?? []));
const thieu = [...goi].filter((t) =&gt; !co(t));
kiem(thieu.length === 0, &#96;&#36;{goi.size} script được pipeline gọi đều có trong repo&#96;, thieu.join(', '));

const readme = co('README.md') ? doc('README.md') : '';
for (const muc of ['Pipeline', 'Status', 'Measurements', 'How to run', 'Not done'])
  kiem(readme.includes(&#96;## &#36;{muc}&#96;), &#96;README có mục "## &#36;{muc}"&#96;);
kiem(co('docs/do.json'), 'có số đo thô docs/do.json');

// Lộ thông tin: gitleaks không tìm IP và email hộ bạn
const lo = [];
for (const t of fs.readdirSync(goc, { recursive: true })) {
  const p = path.join(goc, t);
  if (t.split(path.sep).includes('.git') || !fs.statSync(p).isFile()) continue;
  fs.readFileSync(p, 'utf8').split('&#92;n').forEach((dong, i) =&gt; {
    const ip = (dong.match(/&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/g) ?? []).filter((x) =&gt; x !== '127.0.0.1' &amp;&amp; x !== '0.0.0.0');
    const thu = (dong.match(/[&#92;w.+-]+@[&#92;w-]+&#92;.[a-z]{2,}/gi) ?? []).filter((x) =&gt; !/@example&#92;.(com|org)$/.test(x));
    if (ip.length || thu.length) lo.push(&#96;&#36;{t}:&#36;{i + 1}&#96;);
  });
}
kiem(lo.length === 0, 'không thấy IP hay email lạ', lo.join(', '));
console.log(hong ? &#96;KẾT LUẬN: còn &#36;{hong} chỗ hỏng, chưa công khai&#96; : 'KẾT LUẬN: qua cửa máy, giờ tự đọc lại bằng mắt');
process.exit(hong ? 1 : 0);</code></pre>
<pre><code class="language-bash">node kiem-ho-so.mjs ../labflow-ci</code></pre>
<p>Trên máy soạn, chương trình <code>01-kiem.mjs</code> chạy cửa kiểm ba lần: ngay sau khi gộp, sau khi thêm README cùng một ghi chú nháp có địa chỉ IP, và sau khi xoá ghi chú. Chỉ in dòng hỏng và dòng kết luận:</p>
<div class="out">--- vừa gộp xong (mã thoát 1) ---
HỎNG README có mục "## Pipeline"
HỎNG README có mục "## Status"
HỎNG README có mục "## Measurements"
HỎNG README có mục "## How to run"
HỎNG README có mục "## Not done"
HỎNG có số đo thô docs/do.json
KẾT LUẬN: còn 6 chỗ hỏng, chưa công khai
--- thêm README, còn ghi chú nháp (mã thoát 1) ---
HỎNG không thấy IP hay email lạ: docs/ghi-chu.md:1
KẾT LUẬN: còn 1 chỗ hỏng, chưa công khai
--- đã xoá ghi chú nháp (mã thoát 0) ---
KẾT LUẬN: qua cửa máy, giờ tự đọc lại bằng mắt</div>
<p>Địa chỉ trong demo thuộc dải dành riêng cho tài liệu, đóng vai IP máy chủ lỡ tay dán vào. Cửa này chỉ bắt được dạng đã viết luật (IPv4, email). Tên miền nội bộ, tên khách hàng, ảnh chụp màn hình có thông tin thì <strong>chỉ mắt bạn</strong> bắt được.</p>
<h4>Log công khai, và máy của bạn</h4>
<table>
<thead><tr><th>Nơi</th><th>Người ngoài thấy gì khi công khai</th><th>Việc cần làm</th></tr></thead>
<tbody>
<tr><td>GitHub</td><td>Ai đăng nhập GitHub và đọc được repo thì đọc được log lượt chạy.</td><td>Coi log là công khai. Che log không được bảo đảm tuyệt đối.</td></tr>
<tr><td>GitLab.com</td><td>Ô <em>Project-based pipeline visibility</em> đang bật thì pipeline, log job, artifact mở cho mọi người; tắt thì chỉ thành viên (từ vai Reporter).</td><td>Vào Settings &gt; CI/CD &gt; General pipelines, tự quyết bật hay tắt.</td></tr>
<tr><td>Jenkins ở máy bạn</td><td>Không thấy gì, và nên giữ như vậy.</td><td>Đừng mở cổng Jenkins ra internet để "khoe". Lưu log thành tệp trong <code>docs/</code>, đọc lại trước khi commit.</td></tr>
</tbody>
</table>
<p>Runner tự host là máy thật của bạn. Tài liệu bảo mật của GitHub viết runner tự host gần như không bao giờ nên dùng cho repo công khai, vì người lạ mở pull request được. Với GitLab, pipeline của merge request từ fork (bản sao repo của người khác) mặc định chạy trong project của họ; nhưng thành viên project của bạn bấm chạy nó trong project gốc được, và lúc đó mã lạ chạy với tài nguyên của bạn. Đừng bấm khi chưa đọc, và tạm dừng runner <code>jgc-lab</code> khi không dùng.</p>
<div class="callout danger"><p><strong>OJT ở công ty outsourcing:</strong> pipeline bạn sửa cho khách hàng <strong>không</strong> được đưa vào hồ sơ, kể cả đã đổi tên biến. Hỏi người hướng dẫn trước khi kể bất cứ chi tiết nào (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">agile-teamwork 10.1 về NDA</a>, thoả thuận không tiết lộ). Đồ án nhóm SWP391 cũng vậy: hỏi cả nhóm, và ghi rõ phần nào bạn làm.</p></div>

<h3>README: nói đúng mức đã làm</h3>
<p>README mẫu dưới đây có năm mục mà cửa kiểm đòi. Mục quan trọng nhất là <code>## Status</code> (trạng thái) và <code>## Not done</code> (chưa làm).</p>
<pre><code class="language-text"># LabFlow CI: một pipeline trên ba nền

Đặt phòng lab (Node.js). Cùng một luồng: test, build ảnh, quét bí mật, dừng chờ người trước deploy.
GitHub: required reviewers (phải tự cấu hình). Jenkins: input với submitter. GitLab: bấm tay, không phải duyệt.

## Pipeline

(dán sơ đồ Mermaid vào đây)

## Status

| Nền | Tệp | Đã viết | Đã chạy xanh | Đã cố ý làm đỏ |
|---|---|---|---|---|
| GitHub Actions | .github/workflows/release.yml | có | chưa | chưa |
| Jenkins | Jenkinsfile, Jenkinsfile.deploy | có | chưa | chưa |
| GitLab CI | .gitlab-ci.yml | có | chưa | chưa |

## Measurements

Số thô: docs/do.json. Ghi rõ: đo cái gì, máy nào, mấy lần, bao nhiêu test.

## How to run

./ci/test.sh rồi ./ci/smoke.sh (cần Node 22 trở lên và curl).

## Not done

Chưa quét lỗ hổng phụ thuộc. Deploy: chưa chạy lần nào (sửa lại khi đã thử, kèm bằng chứng); chưa có người dùng thật.</code></pre>
<p>Ba cột trạng thái là ba mức bằng chứng khác nhau. Một bản port đọc đúng cú pháp chưa phải là bản đã chạy.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Đã viết</span><span class="v">Có tệp. Chỉ được nói "em đã port", kèm "chưa chạy".</span></div>
<div class="kv"><span class="k">Đã chạy xanh</span><span class="v">Có đường dẫn tới lượt chạy, hoặc log lưu trong <code>docs/</code> ghi mã commit.</span></div>
<div class="kv"><span class="k">Đã cố ý làm đỏ</span><span class="v">Bạn phá một test hay bỏ một biến, thấy pipeline chặn đúng chỗ. Đây là bằng chứng mạnh nhất.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — huy hiệu xanh ở đầu README.</strong> Huy hiệu (badge) chỉ nói lượt gần nhất của một nền đã xanh. Nó không nói những job nào đã chạy: job bị <code>rules</code> hay <code>when</code> loại ra không làm pipeline đỏ. Cách tránh: ghi trong bảng trạng thái lượt chạy nào đã đi qua đủ test, build, quét, deploy, và nền nào mới đi một phần.</p></div>

<h3>Sơ đồ một trang</h3>
<p>Một trang nghĩa là nhìn được trên một màn hình mà không cuộn. Giống sơ đồ tuyến xe buýt: có trạm, có hướng, không vẽ từng viên gạch lề đường. Sơ đồ pipeline cần đúng năm loại thông tin:</p>
<ul>
<li><strong>Cái gì khởi động nó:</strong> pull request/merge request, push vào <code>main</code>.</li>
<li><strong>Các bước và mũi tên phụ thuộc:</strong> bước nào phải xong thì bước sau mới chạy.</li>
<li><strong>Cửa chặn:</strong> chỗ test đỏ thì dừng, chỗ phải chờ người (duyệt, hay chỉ bấm tay).</li>
<li><strong>Bí mật đi vào đâu:</strong> chỉ ghi tên loại ("token registry", "khoá SSH"), không ghi giá trị.</li>
<li><strong>Thứ gì đi ra:</strong> ảnh gắn tag theo mã commit, nơi nó được chạy.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Kích hoạt</span><span class="lz-t">PR/MR hoặc push main</span><span class="lz-d">PR/MR chỉ chạy test. Push main đi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">test Node 22 và 24</span><span class="lz-d">Đỏ thì không dựng ảnh. Chưa cần bí mật nào do bạn tạo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">build + push ảnh</span><span class="lz-d">Cần token registry (kho chứa ảnh). Tag = mã commit.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">quét bí mật trong ảnh</span><span class="lz-d">Thấy bí mật thì dừng.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">chờ người, rồi deploy</span><span class="lz-d">Mạnh yếu tuỳ nền, xem bảng dưới. Cần khoá SSH. Smoke hỏng thì quay lui.</span></div>
</div>
<p>"Cửa 3" không giống nhau ở ba tệp, đừng gọi chung là "có duyệt":</p>
<table>
<thead><tr><th>Nền</th><th>Cái chặn trước deploy</th><th>Được phép nói</th></tr></thead>
<tbody>
<tr><td>GitHub</td><td><em>Required reviewers</em> của environment <code>production</code>. <strong>Phải tự cấu hình</strong>; tệp YAML không tạo ra người duyệt.</td><td>"Chờ duyệt", chỉ khi đã cấu hình và đã thấy job dừng.</td></tr>
<tr><td>Jenkins</td><td><code>input</code> với <code>submitter</code> trong <code>Jenkinsfile.deploy</code>.</td><td>"Chờ người trong nhóm được chỉ định bấm", sau khi đã chạy thử.</td></tr>
<tr><td>GitLab (tệp ở bài này)</td><td><code>when: manual</code>: một nút bấm tay. Phê duyệt deployment cần protected environment, gói Premium/Ultimate.</td><td>"Bấm tay". <strong>Không phải duyệt</strong>: không bắt buộc một người khác.</td></tr>
</tbody>
</table>
<h4>Chạy thử từng bước 4: sinh sơ đồ từ chính tệp CI</h4>
<p>Sơ đồ vẽ tay hay bị cũ: bạn thêm job mà quên vẽ. <code>so-do.mjs</code> đọc <code>needs</code> trong <code>.gitlab-ci.yml</code> và in ra Mermaid (ngôn ngữ vẽ sơ đồ bằng chữ). GitHub và GitLab đều vẽ được khối <code>mermaid</code> trong tệp Markdown.</p>
<pre><code class="language-javascript">// Dùng: node so-do.mjs &lt;tệp .gitlab-ci.yml&gt; — in khối Mermaid từ chính needs trong tệp
import fs from 'node:fs';
import yaml from 'js-yaml';

const ci = yaml.load(fs.readFileSync(process.argv[2] ?? '.gitlab-ci.yml', 'utf8'));
const chung = ['stages', 'default', 'variables', 'workflow', 'include'];
const jobs = Object.entries(ci).filter(([k]) =&gt; !chung.includes(k) &amp;&amp; !k.startsWith('.'));

console.log('flowchart LR');
for (const [ten, job] of jobs) {
  const tay = job.when === 'manual' || job.rules?.some((r) =&gt; r.when === 'manual');
  const matrix = job.parallel?.matrix?.map((m) =&gt; Object.values(m).flat().join(', ')).join('; ');
  const nhan = [ten, matrix &amp;&amp; &#96;Node &#36;{matrix}&#96;, tay &amp;&amp; 'bấm tay'].filter(Boolean).join(' / ');
  console.log(&#96;  &#36;{ten}["&#36;{nhan}"]&#96;);
  if (job.needs) for (const n of job.needs) console.log(&#96;  &#36;{n.job ?? n} --&gt; &#36;{ten}&#96;);
  else if (ci.stages.indexOf(job.stage) &gt; 0) console.log(&#96;  %% &#36;{ten}: không có needs, chờ cả stage trước&#96;);
}</code></pre>
<pre><code class="language-bash">node so-do.mjs ../labflow-ci/.gitlab-ci.yml</code></pre>
<p>Trên máy soạn, với tệp của bài 9.3:</p>
<div class="out">flowchart LR
  test["test / Node 22, 24"]
  build["build"]
  test --&gt; build
  scan["scan"]
  build --&gt; scan
  deploy["deploy / bấm tay"]
  scan --&gt; deploy</div>
<p>Dán vào mục <code>## Pipeline</code> của README, bọc trong khối như sau:</p>
<pre><code class="language-text">&#96;&#96;&#96;mermaid
flowchart LR
  test --&gt; build --&gt; scan --&gt; deploy
&#96;&#96;&#96;</code></pre>
<p>Chương trình chỉ biết <code>needs</code>, ma trận và <code>when: manual</code>. Nó không hiểu <code>include</code>, <code>extends</code> hay điều kiện kích hoạt. Vì vậy bạn thêm tay phần kích hoạt và bí mật, rồi đối chiếu với đồ thị pipeline mà GitLab vẽ sau một lượt chạy thật.</p>

<h3>Con số đo được: thời gian build trước và sau</h3>
<p>"Em tối ưu pipeline nhanh hơn nhiều" không kiểm được. Câu kiểm được có đủ: <strong>đo cái gì, đổi đúng một thứ gì, mấy lần, máy nào, và việc làm vẫn y nguyên</strong>. Giống chuyện khoe chạy bộ nhanh hơn: phải cùng quãng đường.</p>
<p>Trước hết chọn đúng loại thời gian. Thời gian <em>chờ</em> trong hàng đợi, thời gian <em>chạy</em> của từng job và thời gian <em>cả pipeline</em> là ba số khác nhau; cách lấy chúng đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>.</p>
<h4>Chạy thử từng bước 5: đo một thay đổi thật trên máy mình</h4>
<p>Thay đổi được đo: chạy bốn tệp test <em>lần lượt</em> so với <em>cùng lúc</em> (<code>--test-concurrency</code>). Test dùng <code>scrypt</code> (hàm băm mật khẩu cố ý tốn CPU) nên có việc thật để làm. Có thêm cấu hình thứ ba tên <code>gian-lan</code>: cũng nhanh, nhưng chỉ chạy một tệp.</p>
<pre><code class="language-javascript">// Đo "trước / sau": 8 test tốn CPU thật (scrypt), chạy lần lượt từng tệp so với 4 tệp cùng lúc
// Dùng: node do.mjs  -&gt;  in bảng và ghi do.json
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'do-'));
for (const i of [1, 2, 3, 4]) {
  fs.writeFileSync(path.join(goc, &#96;mat-khau-&#36;{i}.test.mjs&#96;), &#96;
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scryptSync } from 'node:crypto';
for (const ten of ['bam', 'so-khop']) test(ten, () =&gt; {
  for (let k = 0; k &lt; 3; k++) assert.equal(scryptSync('mat-khau', 'muoi', 32, { N: 2 ** 14 }).length, 32);
});
&#96;);
}
const tep = [1, 2, 3, 4].map((i) =&gt; &#96;mat-khau-&#36;{i}.test.mjs&#96;);
const CAU_HINH = {
  truoc: ['--test-concurrency=1', ...tep],
  sau: ['--test-concurrency=4', ...tep],
  'gian-lan': ['--test-concurrency=4', tep[0]],
};
const SO_LAN = 7;
const ketQua = Object.fromEntries(Object.keys(CAU_HINH).map((k) =&gt; [k, { ms: [], test: 0 }]));
try {
  for (let lan = 0; lan &lt; SO_LAN; lan++) {
    // xen kẽ các cấu hình trong mỗi vòng, để máy bận lúc nào thì cả ba cùng chịu
    for (const [ten, doiSo] of Object.entries(CAU_HINH)) {
      const t0 = performance.now();
      const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...doiSo], { cwd: goc, encoding: 'utf8', timeout: 20000 });
      if (r.status !== 0) throw new Error(&#96;&#36;{ten} hỏng:&#92;n&#36;{r.stdout}&#36;{r.stderr}&#96;);
      ketQua[ten].ms.push(Math.round(performance.now() - t0));
      ketQua[ten].test = Number(r.stdout.match(/^# pass (&#92;d+)$/m)[1]);
    }
  }
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}
const may = { he: &#96;&#36;{process.platform} &#36;{process.arch}&#96;, node: process.version, soNhan: os.availableParallelism() };
fs.writeFileSync(new URL('./do.json', import.meta.url), JSON.stringify({ may, ketQua }, null, 1) + '&#92;n');
console.log(&#96;máy: &#36;{may.he}, Node &#36;{may.node}, &#36;{may.soNhan} nhân&#96;);
for (const [ten, { ms, test }] of Object.entries(ketQua))
  console.log(&#96;&#36;{ten.padEnd(9)} test đạt: &#36;{test}  từng lần (ms): &#36;{ms.join(' ')}&#96;);</code></pre>
<pre><code class="language-bash">node do.mjs</code></pre>
<p>Một lần chạy, đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác:</p>
<div class="out">máy: darwin arm64, Node v26.8.1, 10 nhân
truoc     test đạt: 8  từng lần (ms): 1138 1126 1138 1132 1134 1114 1099
sau       test đạt: 8  từng lần (ms): 354 322 331 328 320 321 324
gian-lan  test đạt: 2  từng lần (ms): 327 324 325 320 309 309 307</div>
<p>Giờ để máy quyết định bạn được phép nói gì. Ba điều kiện trong <code>so-sanh.mjs</code> (<strong>tự đặt, không phải phép kiểm thống kê</strong>): cùng số test đạt, ít nhất 5 lần mỗi bên, và lần chậm nhất của "sau" vẫn nhanh hơn lần nhanh nhất của "trước".</p>
<pre><code class="language-javascript">// Dùng: node so-sanh.mjs — đọc do.json, chỉ cho phép nói "nhanh hơn" khi đủ ba điều kiện
import fs from 'node:fs';

const { may, ketQua } = JSON.parse(fs.readFileSync(new URL('./do.json', import.meta.url), 'utf8'));
const giua = (a) =&gt; {
  const s = [...a].sort((x, y) =&gt; x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const giay = (ms) =&gt; (ms / 1000).toFixed(2) + ' s';
const truoc = ketQua.truoc;
for (const ten of Object.keys(ketQua).filter((k) =&gt; k !== 'truoc')) {
  const sau = ketQua[ten];
  const lyDo = [];
  if (truoc.test !== sau.test) lyDo.push(&#96;số test khác nhau (&#36;{truoc.test} và &#36;{sau.test})&#96;);
  if (Math.min(truoc.ms.length, sau.ms.length) &lt; 5) lyDo.push('ít hơn 5 lần đo mỗi bên');
  if (Math.max(...sau.ms) &gt;= Math.min(...truoc.ms)) lyDo.push('hai khoảng đo chồng lên nhau');
  console.log(&#96;[truoc -&gt; &#36;{ten}]&#96;);
  for (const [n, k] of [['truoc', truoc], [ten, sau]])
    console.log(&#96;  &#36;{n.padEnd(9)} trung vị &#36;{giay(giua(k.ms))} (thấp nhất &#36;{giay(Math.min(...k.ms))}, cao nhất &#36;{giay(Math.max(...k.ms))})&#96;);
  if (lyDo.length) console.log(&#96;  KHÔNG ĐƯỢC NÓI "nhanh hơn": &#36;{lyDo.join('; ')}&#96;);
  else console.log(&#96;  Câu được phép nói: "&#36;{sau.test} test: trung vị từ &#36;{giay(giua(truoc.ms))} xuống &#36;{giay(giua(sau.ms))}, &#36;{sau.ms.length} lần mỗi bên, một máy &#36;{may.soNhan} nhân"&#96;);
}</code></pre>
<pre><code class="language-bash">node so-sanh.mjs</code></pre>
<div class="out">[truoc -&gt; sau]
  truoc     trung vị 1.13 s (thấp nhất 1.10 s, cao nhất 1.14 s)
  sau       trung vị 0.32 s (thấp nhất 0.32 s, cao nhất 0.35 s)
  Câu được phép nói: "8 test: trung vị từ 1.13 s xuống 0.32 s, 7 lần mỗi bên, một máy 10 nhân"
[truoc -&gt; gian-lan]
  truoc     trung vị 1.13 s (thấp nhất 1.10 s, cao nhất 1.14 s)
  gian-lan  trung vị 0.32 s (thấp nhất 0.31 s, cao nhất 0.33 s)
  KHÔNG ĐƯỢC NÓI "nhanh hơn": số test khác nhau (8 và 2)</div>
<p>Hai cấu hình sau có thời gian gần bằng nhau. Chỉ nhìn đồng hồ thì không phân biệt được; chỉ <strong>số test</strong> mới lộ ra rằng <code>gian-lan</code> nhanh vì bỏ việc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline nhanh hơn vì kiểm ít hơn.</strong> Bỏ một bước quét, thu hẹp <code>rules</code>, tắt một nhánh của ma trận: đồng hồ đều đẹp lên. Cách tránh: ghi cạnh mỗi con số thời gian một con số công việc (số test đạt, số job đã chạy), và nói thẳng nếu bạn cố ý bỏ việc nào.</p></div>
<p><strong>Áp vào pipeline của bạn:</strong> con số ở trên chỉ là test chạy trên một máy, <strong>không phải</strong> thời gian CI. Để có số cho hồ sơ, chạy pipeline ít nhất 5 lần trước thay đổi và 5 lần sau, chỉ đổi một thứ (ví dụ thêm cache theo lockfile), rồi chép thời lượng từ nền CI vào một tệp JSON.</p>
<p><code>so-sanh.mjs</code> <strong>không nhận đường dẫn</strong>: nó luôn đọc <code>do.json</code> nằm cạnh nó, tức <code>b113/do.json</code>. Nếu bạn để số CI ở chỗ khác rồi chạy, máy vẫn in số test cục bộ do <code>do.mjs</code> ghi, và bạn rất dễ đem nhầm làm số CI. Khuôn tệp tối thiểu:</p>
<pre><code class="language-text">{
  "may": { "soNhan": 2 },
  "ketQua": {
    "truoc": { "ms": […], "test": 8 },
    "sau":   { "ms": […], "test": 8 }
  }
}</code></pre>
<ul>
<li><code>…</code> là chỗ bạn điền số thật: mỗi <code>ms</code> là một <strong>mảng</strong> ít nhất 5 số, mỗi số là thời lượng một lượt tính bằng mili giây (1 phút 30 giây ghi là <code>90000</code>). Tệp còn dấu <code>…</code> thì chưa phải JSON, script sẽ báo lỗi.</li>
<li>Hai tên <code>truoc</code> và <code>sau</code> viết đúng như vậy. <code>truoc</code> là tên script bắt buộc phải có để làm mốc.</li>
<li><code>test</code> là số test đạt của bên đó; <code>soNhan</code> là số nhân của máy chạy job. Số <code>2</code> và <code>8</code> chỉ là ví dụ, thay bằng số của bạn.</li>
</ul>
<p>Làm đúng thứ tự này trong <code>b113</code>:</p>
<pre><code class="language-bash">cp do.json do.may.json        <span class="tok-comment"># sao lưu số đo cục bộ</span>
<span class="tok-comment"># mở do.json, thay TOÀN BỘ nội dung bằng số CI theo khuôn trên, lưu lại</span>
node so-sanh.mjs
cp do.json ../labflow-ci/docs/do.json   <span class="tok-comment"># chỉ chép sau khi đã đọc kết quả</span></code></pre>
<p>Đừng chạy lại <code>do.mjs</code> giữa chừng, vì nó ghi đè <code>do.json</code>. Câu máy in ra nói "một máy … nhân"; khi kể, ghi thêm đó là runner nào và đo thời lượng của job hay cả pipeline. Nếu kết quả là "không được nói nhanh hơn" thì viết đúng như vậy. "Em đo và thấy cache không giúp gì với dự án nhỏ" vẫn là một câu chuyện tốt.</p>

<h3>Phần trình bày hai phút</h3>
<p>Hai phút giống một chuyến thang máy dài: không kể hết được, nên chọn một đường đi. Dàn dưới đây là gợi ý, bạn bấm giờ bằng điện thoại rồi chỉnh.</p>
<table>
<thead><tr><th>Mốc</th><th>Nói gì</th><th>Chỉ vào đâu</th></tr></thead>
<tbody>
<tr><td>0:00–0:15</td><td>Vấn đề: một ứng dụng, cùng một quy trình phát hành trên ba nền.</td><td>Ba dòng đầu README</td></tr>
<tr><td>0:15–0:50</td><td>Đường đi của một commit qua các cửa.</td><td>Sơ đồ</td></tr>
<tr><td>0:50–1:20</td><td>Một quyết định và đánh đổi của nó.</td><td>Một đoạn trong tệp pipeline</td></tr>
<tr><td>1:20–1:45</td><td>Một lần hỏng, bạn tìm ra thế nào, sửa ra sao.</td><td>Log hoặc commit</td></tr>
<tr><td>1:45–2:00</td><td>Con số, giới hạn, việc sẽ làm tiếp.</td><td>Measurements và Not done</td></tr>
</tbody>
</table>
<p>Bài nói mẫu. Chỗ trong ngoặc vuông bạn <strong>phải</strong> thay bằng chuyện thật của mình; chưa làm thì bỏ câu đó. Đoạn đầu tả luồng chạy: nếu bạn chưa chạy đủ, đổi "mỗi commit đi qua" thành "pipeline được viết để".</p>
<blockquote><p>"Đây là LabFlow, ứng dụng đặt phòng lab bằng Node.js. Em dùng nó để làm cùng một quy trình phát hành trên GitHub Actions, Jenkins và GitLab CI. Mỗi commit vào main đi qua test trên Node 22 và 24, dựng ảnh gắn tag theo mã commit, quét bí mật, rồi dừng lại trước deploy. Bản Jenkins chờ người trong nhóm được chỉ định bấm qua input; bản GitHub chờ required reviewers [chỉ nói khi em đã cấu hình]; bản GitLab ở đây chỉ là bấm tay, chưa phải duyệt.</p>
<p>Quyết định em muốn nói là đưa test, smoke, quét và deploy vào script trong thư mục ci, để ba nền cùng gọi. Phần build và đẩy ảnh, kích hoạt, duyệt và khoá vẫn viết riêng cho từng nền, nên đổi nền vẫn phải viết lại phần đó. Đánh đổi là log gom thành ít bước hơn, khó thấy chậm ở đâu.</p>
<p>Lần em học được nhiều nhất là khi [bước nào] đỏ vì [nguyên nhân]. Em nhìn [log nào], sửa bằng [commit nào], và thêm [chốt nào] để không lặp lại.</p>
<p>Em đo [cái gì] [số lần] lần mỗi bên: trung vị từ [trước] xuống [sau], số test không đổi. Phần [nền nào] em mới viết, chưa chạy. Nếu làm tiếp, em sẽ [một việc]."</p></blockquote>
<p>Đừng đặt cược vào demo trực tiếp: mạng phòng phỏng vấn, runner ở nhà, Jenkins trên laptop đều có thể không chịu chạy đúng lúc. Mở sẵn trang lượt chạy và có ảnh chụp dự phòng. Phần "giới thiệu bản thân" là bài khác, xem <a href="/courses/interview-prep/learn?lessonSlug=pv-2-1-gioi-thieu">interview-prep 2.1</a>.</p>

<h3>Góc kẻ xấu: hồ sơ cũng là bản đồ</h3>
<p>Repo công khai cho người tuyển dụng đọc thì người khác cũng đọc: tên biến bí mật, đường dẫn trên máy chủ, người dùng SSH, phiên bản công cụ. Không thứ nào là chìa khoá, nhưng ghép lại thì thành bản chỉ đường. Dùng giá trị giả (<code>vps.example.com</code>) trong repo, giá trị thật nằm ở kho bí mật của nền.</p>
<p>Chuyện thật: tháng 03/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066). Bài học cho hồ sơ của bạn: ghim action theo mã SHA đầy đủ như <code>release.yml</code> của bài 9.1, và nhớ rằng log đã in ra thì phải coi bí mật đó là đã lộ.</p>

<h3>Nếu… thì sao?</h3>
<table>
<thead><tr><th>Tình huống</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td>Chưa kịp chạy Jenkins, chỉ có tệp</td><td>Ghi "đã viết, chưa chạy". Nói được vì sao từng đoạn có ở đó vẫn tốt hơn khai man rồi bị hỏi log.</td></tr>
<tr><td>Hết phút CI miễn phí</td><td>Dùng log đã lưu trong <code>docs/</code>, ghi ngày và mã commit.</td></tr>
<tr><td>Người hỏi chỉ dùng Azure DevOps</td><td>Nói phần mang theo được: script trong repo, cửa duyệt, quản bí mật, đo trước/sau. Đừng nhận là đã biết công cụ chưa dùng.</td></tr>
<tr><td>Bị hỏi một dòng bạn không hiểu</td><td>"Em lấy dòng này từ tài liệu, em hiểu nó để làm X, em chưa kiểm trường hợp Y."</td></tr>
<tr><td>Dùng AI để viết pipeline</td><td>Nói thật, rồi chỉ ra bạn đã kiểm bằng gì (<a href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc">interview-prep 3.3</a>).</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<p>Thứ tương đương "hồ sơ" trong công ty là tài liệu bàn giao pipeline. <code>Jenkinsfile</code> và <code>.gitlab-ci.yml</code> nằm trong repo, được review (đọc duyệt) như mã. Logic dùng chung nằm ở shared library hoặc template có phiên bản. README ghi ai duyệt deploy, bí mật nằm ở kho nào (không ghi giá trị), quay lui ra sao.</p>
<p>Đề xuất tăng tốc thường phải kèm số: thời lượng trước và sau trên nhiều lượt, cùng bộ test. Người mới hay được giao đúng loại việc nhỏ kiểu này: sửa một pipeline đỏ, thêm một stage quét, port một job freestyle sang Jenkinsfile. Mỗi việc đều có thể ghi vào sổ riêng theo khuôn "trước, làm gì, sau" — không chép mã khách hàng.</p>

<h3>Với cuongthai.com thì sao?</h3>
<p>cuongthai.com đang chạy theo kiểu một VPS, Docker Compose và script: ảnh dựng ở máy nhà, VPS chỉ kéo về và tráo; GitHub Actions không làm việc deploy mà lo lint, typecheck và job dọn đĩa theo lịch. Cách đó <strong>vẫn đủ</strong> cho một người vận hành một web; dựng thêm Jenkins chỉ để có chữ trong CV là thêm một máy phải vá và sao lưu. Vì vậy repo hồ sơ nên là repo <strong>riêng</strong>, không phải repo thật được mở ra.</p>
<p>Nhưng chuyện thật của nó là nguyên liệu kể rất tốt, đúng khuôn "ràng buộc, quyết định, chốt kiểm": build trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) nên chuyển build về máy nhà; ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile, build xanh mà API chết 502 khoảng bảy phút, từ đó thêm chốt kiểm trước khi đẩy. Kể được "build xanh không có nghĩa là ảnh chạy được" bằng chuyện của chính mình thì hơn mọi định nghĩa. Khi kể, bỏ IP, tên máy và mọi giá trị cấu hình.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Giới thiệu pipeline trong repo này trong hai phút."</strong><br>Mẫu: đi theo đường của một commit: kích hoạt, test, build, quét, chờ trước deploy (nền nào là duyệt, nền nào chỉ bấm tay), deploy, quay lui; nói ngay nền nào đã chạy, nền nào mới viết.<br><em>Đào sâu:</em> "Vì sao quét sau build chứ không chỉ quét mã nguồn?" — vì ở đây quét thứ nằm trong ảnh, tức thứ sẽ thật sự chạy; quét mã nguồn là câu hỏi khác.<br><em>Lỗi hay gặp:</em> đọc danh sách công cụ thay vì kể đường đi.</p>
<p><strong>2. (Fresher) "Em bảo pipeline nhanh hơn. Đo thế nào?"</strong><br>Mẫu: nói đủ đo cái gì, đổi một thứ, số lần, trung vị và khoảng, số test không đổi, máy/runner nào.<br><em>Đào sâu:</em> "Vì sao không lấy lần nhanh nhất?" — vì một lần may mắn không đại diện; đổi lại, vài lần đo cũng chưa chắc chắn, nên em ghi cả khoảng.<br><em>Lỗi hay gặp:</em> nêu phần trăm mà không có số thô, hoặc so lượt không cache với lượt có cache rồi gọi đó là công của mình dù chưa đổi gì.</p>
<p><strong>3. (1–2 năm) "Ba tệp pipeline cho một ứng dụng, em giữ chúng không lệch nhau bằng cách nào?"</strong><br>Mẫu: test, smoke, quét, deploy trong script chung; build/push, kích hoạt, duyệt và khoá viết riêng nên sửa phần này phải đối chiếu cả ba tệp; tiêu chí nghiệm thu giống nhau cho ba nền; đổi script thì chạy lại cả ba; chấp nhận vỏ khác nhau.<br><em>Đào sâu:</em> "Vì sao dự án thật không giữ cả ba?" — mỗi bản là thêm bảo trì và thêm một nơi cầm bí mật; ở đây có ba bản chỉ để học và so sánh.<br><em>Lỗi hay gặp:</em> khoe ba nền như một ưu điểm cho production.</p>
<p><strong>4. (3+ năm) "Nếu đội dùng repo này làm mẫu cho 20 dịch vụ, em đổi gì?"</strong><br>Mẫu: tách phần chung thành shared library hoặc template ghim phiên bản; runner riêng cho production; bí mật theo folder/nhóm; đo thời lượng và tỉ lệ hỏng trước khi tối ưu; có đường nâng cấp mẫu.<br><em>Đào sâu:</em> "Vì sao ghim phiên bản mà không luôn lấy bản mới nhất?" — một lỗi trong mẫu sẽ làm đỏ mọi dịch vụ cùng lúc; ghim cho phép nâng từng đội.<br><em>Lỗi hay gặp:</em> đề xuất đổi công cụ trước khi hỏi ràng buộc.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gộp <code>b91</code>, <code>b92</code>, <code>b93</code> thành <code>labflow-ci</code> bằng <code>gop-ho-so.sh</code>, chạy <code>./ci/test.sh</code> và <code>./ci/smoke.sh</code> trong đó.</li>
<li>Viết <code>README.md</code> theo mẫu, điền bảng <code>Status</code> đúng với việc bạn <strong>đã</strong> làm.</li>
<li>Chạy <code>so-do.mjs</code>, dán sơ đồ vào mục <code>Pipeline</code>, thêm tay phần kích hoạt và bí mật.</li>
<li>Chạy <code>do.mjs</code> và <code>so-sanh.mjs</code> để tập cách đọc số, chép <code>do.json</code> vào <code>docs/</code> và ghi rõ trong README đây là số đo test trên máy, chưa phải số CI.</li>
<li><code>git init</code>, commit, chạy <code>gitleaks git .</code> và <code>kiem-ho-so.mjs</code>, rồi bấm giờ nói thử hai phút và nghe lại.</li>
</ol><p><strong>Đạt khi:</strong> <code>kiem-ho-so.mjs</code> in "qua cửa máy"; gitleaks báo <code>no leaks found</code>; bản ghi âm không quá 2 phút 15 giây và không có câu nào khẳng định việc bạn chưa làm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio repo (kho hồ sơ)</span><span class="v">Repo công khai làm bằng chứng cho điều bạn viết trong CV.</span></div>
<div class="kv"><span class="k">Walkthrough (trình bày đi qua)</span><span class="v">Dẫn người nghe đi theo một đường qua hệ thống, có giới hạn giờ.</span></div>
<div class="kv"><span class="k">Median (trung vị)</span><span class="v">Số đứng giữa khi xếp các lần đo, ít bị một lần bất thường kéo lệch.</span></div>
<div class="kv"><span class="k">Baseline (mốc "trước")</span><span class="v">Số đo trước khi đổi; không có nó thì không nói được "nhanh hơn".</span></div>
<div class="kv"><span class="k">Badge (huy hiệu trạng thái)</span><span class="v">Ảnh nhỏ báo xanh/đỏ của pipeline, không nói pipeline kiểm gì.</span></div>
<div class="kv"><span class="k">NDA (thoả thuận không tiết lộ)</span><span class="v">Cam kết không đưa thông tin công ty/khách hàng ra ngoài.</span></div>
<div class="kv"><span class="k">Mermaid (sơ đồ bằng chữ)</span><span class="v">Cú pháp vẽ sơ đồ nằm trong Markdown, review được như mã.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hồ sơ trả lời bốn câu: làm gì, trông thế nào, chạy chưa, cải thiện gì.</li>
<li>Một ứng dụng, một bộ script cho test/smoke/quét/deploy, mỗi nền một lớp vỏ viết riêng build, kích hoạt, duyệt và khoá; chỉ một nền được cầm khoá deploy.</li>
<li>Trước khi công khai: quét cả lịch sử Git, soát IP/email bằng mắt và máy, xem ai đọc được log, không mang mã của khách.</li>
<li>Bảng trạng thái phân biệt "đã viết", "đã chạy xanh" và "đã cố ý làm đỏ".</li>
<li>Con số chỉ có giá trị khi có số thô, nhiều lần đo, cùng khối lượng việc.</li>
<li>Hai phút là một đường đi: vấn đề, sơ đồ, một quyết định, một lần hỏng, con số và giới hạn.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Đối chiếu chính thức để trả lời câu "hai bên khác nhau chỗ nào".</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — Secure use</span><span class="lc-sub">Runner tự host và repo công khai, che bí mật trong log.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Gitleaks</span><span class="lc-sub">Cách quét thư mục và quét lịch sử Git.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions/changed-files)</span><span class="lc-sub">Cảnh báo chính thức về bí mật lộ trong log CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — 🧪 Lab 11: fix an interview package from 0/10 to 10/10 + Project milestone 11|||11.4 — 🧪 Lab 11: sửa hồ sơ phỏng vấn từ 0/10 lên 10/10 + Mốc dự án 11",
      slug: "jgc-11-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa hai tệp pipeline, tự tái hiện một ca đỏ trên bản clone sạch, viết chốt, câu trả lời, câu con số và bài nói hai phút có bằng chứng; chấm bằng máy và nộp hồ sơ cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Lab and Project milestone 11</span>
<h2>An interview package stands up only when every sentence in it has something to open and check: a file, a log, a measurement and a limit</h2>
<p class="lead">Your DevOps internship interview is in three days. You reopen the "interview preparation" folder you wrote in a hurry: two pipeline files, a few answers, an incident story, a talk. The grader gives it 0/10. In this lab you fix it to 10/10, then reuse the same shape for your own project.</p>
<p><strong>You need:</strong> Node 22 or newer, <code>git</code>, <code>bash</code>, <code>shellcheck</code> (finds mistakes in shell scripts). On Windows, work inside WSL (Linux running inside Windows). Grading needs neither Jenkins nor GitLab. The last part needs the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. The programs print Vietnamese; the key words are <code>ĐẠT</code> = passed, <code>CHƯA</code> = not yet, <code>TỔNG</code> = total, <code>bo qua</code> = skipped, <code>canh bao</code> = warning, <code>DO</code> = red, <code>xanh</code> = green, <code>CHO BAM</code> = waiting for a click, <code>CHAN</code> = blocked.</p>
<div class="callout ok"><p>↪ Learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">interview-prep 2.3 — Talking about failures and incidents</a> and <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5 — .gitignore</a>: telling an incident means owning your part, fixing and preventing; <code>.gitignore</code> lists what Git deliberately does not track. This lab does not teach them again. It makes you turn both ideas into a red case you reproduce yourself and a check that actually runs.</p></div>

<h3>Context: a mock exam before the real one</h3>
<p><strong>Picture it:</strong> a fire drill. Everyone "knows" where the emergency exit is until the alarm rings and the door is locked. Interview answers are the same: they look fine when read silently; only "show me" reveals which door is locked.</p>
<p>A hypothetical situation: you apply for an internship at an outsourcing company (software built for clients). The invitation says the interview has three parts: read an unfamiliar pipeline file, tell one failure, and present your portfolio in two minutes. The first week on the job brings exactly those three tasks: read someone else's pipeline, explain why it is red, report back to your mentor.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">See it</span><span class="lz-d">Run three small programs: deploy while the test is red, a red case on a clean machine, one measured number.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix the package</span><span class="lz-d">Five files in the folder <code>cua-toi/</code> ("mine").</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Machine grading</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Mock interview</span><span class="lz-d">Someone asks "why", you open a file and answer.</span></div></div>

<h3>Chapter 11 map: what you are pulling together</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">11.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">Jenkins questions</a></div><div class="lz-nsub">Four-part answers: correct, why, evidence, limit. A red pipeline told in six stages.</div></div></div><div class="lz-node"><span class="lz-badge">11.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">GitLab CI questions</a></div><div class="lz-nsub">Follow the life of a job: is it there, when does it run, who runs it, what it receives, what it leaves.</div></div></div><div class="lz-node"><span class="lz-badge">11.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">Telling your pipeline story</a></div><div class="lz-nsub">Portfolio repo, honest status, a number with raw data, the two-minute talk.</div></div></div></div>
<p>The package in this lab has four layers. Each upper layer stands only because of the one below:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">spoken words (two-minute talk, four answers)</span><span class="lz-v">Must not promise more than the layers below hold.</span></div><div class="lz-layer"><span class="lz-k">claims (status of three platforms, the number sentence)</span><span class="lz-v">Every "it ran" and "faster" must point to a file.</span></div><div class="lz-layer"><span class="lz-k">evidence (log of the red case, raw measurements)</span><span class="lz-v">Produced by commands really run on your machine.</span></div><div class="lz-layer"><span class="lz-k">code (Jenkinsfile, gitlab-ci.yml, the check)</span><span class="lz-v">What the interviewer opens and reads line by line.</span></div></div>

<h3>The task and requirements</h3>
<p>Fix five files in <code>cua-toi/</code>. Keep the file names, the stage names <code>Test</code> and <code>Deploy</code>, the credential ID <code>deploy-token</code> and the YAML key names, because the grader looks them up by name.</p>
<ol><li><code>Jenkinsfile</code>: no more <code>agent any</code>; a failing test must turn the build red.</li><li>Also in <code>Jenkinsfile</code>: only stage <code>Deploy</code> receives <code>deploy-token</code>; Groovy must not paste the value into the command line; use the stage-level <code>input</code> directive (pause for human approval), and ask only on branch <code>main</code>.</li><li><code>gitlab-ci.yml</code>: if the test job fails, the deploy job neither runs nor shows a button.</li><li>The deploy job exists only on the default branch, is a manual button that <em>blocks</em> the pipeline, has <code>resource_group</code> (one deploy at a time), cannot be cancelled midway; Docker images carry a specific tag.</li><li><code>phong-van.yaml</code>, part <code>su_co</code> (incident): tell the red case you reproduced, all six stages; <code>dong_loi</code> (error line) must really be in the log file.</li><li><code>kiem-bo-quen.sh</code>: a check (a blocking script) that catches source files swallowed by <code>.gitignore</code>, and does not block a correctly fixed repository.</li><li><code>phong-van.yaml</code>, part <code>tra_loi</code> (answers): four questions, each with <code>dung</code> (the correct statement), <code>vi_sao</code> (why), <code>bang_chung</code> (the name of a file in the package), <code>gioi_han</code> (the limit).</li><li><code>ho-so.yaml</code>, key <code>cau_noi_so</code>: the sentence about the number must match <code>bang-chung/do.json</code>.</li><li><code>ho-so.yaml</code>, key <code>trang_thai</code> (status): claiming "ran green" requires a log with a commit ID; no IP address or email anywhere in the package.</li><li><code>ho-so.yaml</code>, key <code>bai_noi</code> (the talk): five parts in order, 120 seconds at most, and any platform that has not run is stated as "chưa chạy" (not run yet).</li></ol>

<h3>Starter code</h3>
<p>Create the folder <code>jgc-lab/b114</code> with a subfolder <code>ban-giao/</code> ("the draft"), then save the files below under these exact names.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b114/ban-giao
cd jgc-lab/b114
npm init -y
npm install js-yaml@4
# copy the files of this section and the next four into place, then:
chmod +x tao-ca.sh
cp -R ban-giao cua-toi
./tao-ca.sh cua-toi      # writes cua-toi/bang-chung/build-do.log
node do.mjs cua-toi      # writes cua-toi/bang-chung/do.json
node cham.mjs cua-toi</code></pre>
<div class="callout warn"><p><strong>The block above is for you to type; <code>npm init</code> and <code>npm install</code> were not run in this lesson (the authoring machine installs no packages) — on your machine you should see:</strong> a <code>node_modules</code> folder, two files created in <code>cua-toi/bang-chung/</code>, and a first grade of zero. <strong>Done when:</strong> the last line is <code>TỔNG 0/10</code>.</p></div>
<p>File <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = credentials('deploy-token')
  }
  stages {
    stage('Test') {
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE') {
          sh './ci/test.sh'
        }
      }
    }
    stage('Deploy') {
      steps {
        input message: 'Deploy?'
        sh "./ci/deploy.sh &#36;{DEPLOY_TOKEN}"
      }
    }
  }
}</code></pre>
<p>File <code>ban-giao/gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]
default:
  image: node:latest
unit:
  stage: test
  allow_failure: true
  script:
    - ./ci/test.sh
build:
  stage: build
  script:
    - ./ci/build.sh
  artifacts:
    paths: [dist/]
deploy-prod:
  stage: deploy
  environment: production
  interruptible: true
  script:
    - ./ci/deploy.sh</code></pre>
<p>File <code>ban-giao/kiem-bo-quen.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Check before push: was any file left behind?
set -euo pipefail
if [ -n "$(git status --porcelain)" ]; then
  echo "CHAN: con tep chua commit"
  exit 1
fi
echo "OK: git status sach"</code></pre>
<p>File <code>ban-giao/phong-van.yaml</code> (the values are Vietnamese sentences; write yours in the language of your interview, but keep the keys):</p>
<pre><code class="language-yaml">su_co:
  nguon: du-an-that
  trieu_chung: "Pipeline bị đỏ."
  thu_hep: ""
  gia_thuyet: "Chắc do Jenkins."
  bang_chung: ""
  sua: "Chạy lại là xanh."
  phong: ""
  tep_log: bang-chung/build-do.log
  dong_loi: "lỗi gì đó"
tra_loi:
  controller_agent:
    dung: "Controller là máy chính, agent là máy phụ."
  stages_needs:
    dung: "needs làm cho nhanh hơn."
  cache_artifacts:
    dung: "Hai cái đều để lưu tệp."
  bi_mat_jenkins:
    dung: "Jenkins che bằng dấu sao nên an toàn."</code></pre>
<p>File <code>ban-giao/ho-so.yaml</code> (the IP address in it belongs to a range reserved for documentation and plays the part of a server IP pasted by accident):</p>
<pre><code class="language-yaml">ghi_chu: "Máy deploy thử: 203.0.113.10"
trang_thai:
  GitHub Actions: { chay_xanh: true }
  Jenkins: { chay_xanh: true }
  GitLab CI: { chay_xanh: true }
cau_noi_so: "Em tối ưu pipeline nhanh hơn 3 lần."
bai_noi:
  - { phan: van_de, giay: 60, loi: "Em biết CI/CD, Jenkins, GitLab CI, Docker và Linux." }
  - { phan: duong_di, giay: 90, loi: "Cả ba nền đều chạy ổn và đều có duyệt trước khi deploy." }</code></pre>
<p>(The Jenkinsfile and <code>.gitlab-ci.yml</code> were not run in this lesson, because the authoring machine has no Jenkins and no GitLab Runner. The YAML files were parsed with js-yaml. <code>ci/test.sh</code>, <code>ci/build.sh</code>, <code>ci/deploy.sh</code> are assumed script names.)</p>

<h3>See it 1: the test fails and the deploy still runs</h3>
<p>Save <code>mo-phong.mjs</code> next to the <code>ban-giao/</code> folder. It reads your own YAML file and answers one question: what if the first test job fails?</p>
<pre><code class="language-javascript">// "If the test is red, which jobs still run?" Usage: node mo-phong.mjs &lt;gitlab-ci.yml file&gt;
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];
export function docCI(tep) {
  const ci = yaml.load(fs.readFileSync(tep, 'utf8'));
  const jobs = Object.entries(ci).filter(([k]) =&gt; !CHUNG.includes(k) &amp;&amp; !k.startsWith('.'));
  return { ...ci, jobs: Object.fromEntries(jobs) };
}
export function chayKhiDo(ci, hong) {
  const bac = (t) =&gt; ci.stages.indexOf(ci.jobs[t].stage);
  const ten = Object.keys(ci.jobs).sort((a, b) =&gt; bac(a) - bac(b));
  const kq = {};
  for (const t of ten) {
    const j = ci.jobs[t];
    const cho = j.needs ? j.needs.map((n) =&gt; n.job ?? n) : ten.filter((x) =&gt; bac(x) &lt; bac(t));
    const luonChay = j.when === 'always' || j.rules?.some((r) =&gt; r.when === 'always');
    const tay = j.when === 'manual' || j.rules?.some((r) =&gt; r.when === 'manual');
    if (!luonChay &amp;&amp; cho.some((x) =&gt; !['xanh', 'canh bao', 'CHO BAM'].includes(kq[x]))) kq[t] = 'bo qua';
    else if (tay) kq[t] = 'CHO BAM';
    else if (t === hong) kq[t] = j.allow_failure === true ? 'canh bao' : 'DO';
    else kq[t] = j.environment ? 'CHAY (deploy)' : 'xanh';
  }
  return kq;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)');
  const ci = docCI(process.argv[2]);
  const hong = Object.keys(ci.jobs).find((t) =&gt; ci.jobs[t].stage === 'test');
  console.log(&#96;Giả sử job "&#36;{hong}" hỏng:&#96;);
  for (const [t, v] of Object.entries(chayKhiDo(ci, hong))) console.log(&#96;  &#36;{t.padEnd(12)} &#36;{v}&#96;);
}</code></pre>
<p>Run <code>node mo-phong.mjs ban-giao/gitlab-ci.yml</code>. Output on the authoring machine (macOS arm64, Node 26.8.1); the first line says it is a SIMULATION, not real GitLab:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)
Giả sử job "unit" hỏng:
  unit         canh bao
  build        xanh
  deploy-prod  CHAY (deploy)</div>
<p>Read the table: <code>unit</code> fails but only becomes a "warning" (<code>canh bao</code>) because of <code>allow_failure: true</code>. So <code>build</code> runs, and <code>deploy-prod</code> runs too, with nobody clicking anything. The simulation keeps only the rules of <code>stages</code>, <code>needs</code>, <code>allow_failure</code> and <code>when</code>. It ignores the <code>if</code> conditions in <code>rules</code>, runners and <code>include</code>.</p>

<h3>See it 2: green on this machine, red on a clean one</h3>
<p>A red case you will meet often at work: it is green for the author and red on the agent (the machine that runs the build). Save <code>tao-ca.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Builds the case "green here, red on a clean machine". Usage: ./tao-ca.sh &lt;package-dir&gt;
set -euo pipefail
ho_so="&#36;{1:?thieu thu muc ho so}"
if [ -e ca ]; then
  echo "DUNG: thu muc ca da ton tai (tu xoa roi chay lai)" &gt;&amp;2
  exit 1
fi
mkdir -p "$ho_so/bang-chung"
log="$(cd "$ho_so/bang-chung" &amp;&amp; pwd)/build-do.log"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
git init -q -b main ca/repo
cd ca/repo
mkdir -p ci src/data
printf '%s&#92;n' '# du lieu sinh ra khi chay' 'data/' 'node_modules/' &gt; .gitignore
echo '["A1","A2","B1"]' &gt; src/data/phong.json
cat &gt; ci/test.mjs &lt;&lt;'HET'
import fs from 'node:fs';
try {
  const ds = JSON.parse(fs.readFileSync('src/data/phong.json', 'utf8'));
  console.log(&#96;test OK: &#36;{ds.length} phong&#96;);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
HET
git add .
git -c user.name=lab -c user.email=lab@example.invalid commit -qm 'them danh sach phong'
echo '== may cua nguoi viet'
node ci/test.mjs
echo "git status: $(git status --porcelain | wc -l | tr -d ' ') dong"
git clone -q . ../ws
cd ../ws
echo '== ban clone sach (dong vai agent)'
ma=0
node ci/test.mjs &gt; ../ra.txt 2&gt;&amp;1 || ma=$?
{
  echo "commit $(git rev-parse --short HEAD)"
  cat ../ra.txt
  echo "exit=$ma"
} | tee "$log"</code></pre>
<p>The command <code>./tao-ca.sh cua-toi</code> <strong>already ran in the setup step</strong>, so do not call it again: the <code>ca</code> folder and the log are there (read it with <code>cat cua-toi/bang-chung/build-do.log</code>). A second call prints <code>DUNG: thu muc ca da ton tai</code> (stop: the case folder already exists) and exits with code 1. To rebuild, delete the <code>ca</code> folder first: <code>rm -rf ca</code>, then <code>./tao-ca.sh cua-toi</code> (everything you changed in <code>ca/repo</code> is lost). Output of one run on the authoring machine (your commit ID will differ):</p>
<div class="out">== may cua nguoi viet
test OK: 3 phong
git status: 0 dong
== ban clone sach (dong vai agent)
commit f1bfac2
ENOENT: no such file or directory, open 'src/data/phong.json'
exit=1</div>
<p><code>git status</code> prints 0 lines, so Git says "clean". Yet a fresh clone (a copy taken from Git) is missing a file. <code>ENOENT</code> means "no such file or directory". Your job: find out why, fix it in <code>ca/repo</code>, then write the check. Do not read the solution yet.</p>
<p>The clone on the same machine only plays the part of an agent. It is not a real Jenkins agent or GitLab runner.</p>

<h3>See it 3: measure first, talk second</h3>
<p>Save <code>do.mjs</code>. It starts a fake server on <code>127.0.0.1</code>, where every path is delayed 60 milliseconds on purpose, then measures two ways of smoke testing (calling a few core paths to see they are alive): one by one and all at once.</p>
<pre><code class="language-javascript">// Real measurement: smoke-check 4 paths one by one versus all at once.
// FAKE server, every path is delayed 60 ms on purpose. Usage: node do.mjs &lt;package-dir&gt;
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const noi = path.join(process.argv[2] ?? '.', 'bang-chung');
const PORT = Number(process.env.PORT ?? 20443);
const DUONG = ['/health', '/api/phong', '/api/thiet-bi', '/api/lich'];
const app = http.createServer((req, res) =&gt; setTimeout(() =&gt; res.end('ok'), 60));
const goi = async (u) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{u}&#96;)).status === 200;
const CACH = {
  truoc: async () =&gt; {
    const kq = [];
    for (const u of DUONG) kq.push(await goi(u));
    return kq;
  },
  sau: () =&gt; Promise.all(DUONG.map(goi)),
};
const so = { truoc: { ms: [], kiem: 0 }, sau: { ms: [], kiem: 0 } };
try {
  await new Promise((ok, loi) =&gt; app.once('error', loi).listen(PORT, '127.0.0.1', ok));
  await CACH.truoc(); // warm-up round, not counted
  for (let lan = 0; lan &lt; 7; lan++) {
    for (const [ten, chay] of Object.entries(CACH)) {
      const t0 = performance.now();
      const kq = await chay();
      so[ten].ms.push(Math.round(performance.now() - t0));
      so[ten].kiem = kq.filter(Boolean).length;
    }
  }
} finally {
  app.closeAllConnections();
  app.close();
}
fs.mkdirSync(noi, { recursive: true });
fs.writeFileSync(path.join(noi, 'do.json'), JSON.stringify(so) + '&#92;n');
for (const [ten, { ms, kiem }] of Object.entries(so)) {
  const giua = [...ms].sort((a, b) =&gt; a - b)[3];
  console.log(&#96;&#36;{ten.padEnd(5)} phép kiểm đạt: &#36;{kiem} | từng lần (ms): &#36;{ms.join(' ')} | trung vị: &#36;{giua} ms&#96;);
}</code></pre>
<p>Run <code>node do.mjs cua-toi</code>. One run, measured on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ:</p>
<div class="out">truoc phép kiểm đạt: 4 | từng lần (ms): 256 255 263 264 274 255 253 | trung vị: 256 ms
sau   phép kiểm đạt: 4 | từng lần (ms): 64 65 63 69 67 63 64 | trung vị: 64 ms</div>
<p>This number is only about <em>a fake server whose delay we set ourselves</em>. It is for practising how to state a number. It is not your pipeline's duration, and the sentence you write must say so.</p>
<p>If port 20443 is busy, choose another one: <code>PORT=20444 node do.mjs cua-toi</code>.</p>

<h3>Grading the draft</h3>
<p>Save <code>cham.mjs</code> next to <code>mo-phong.mjs</code>. The grader reads the text of the Jenkinsfile (it does not understand Groovy), parses the YAML, and <em>really runs</em> your check on two temporary Git repositories.</p>
<pre><code class="language-javascript">// Chapter 11 lab grader. Usage: node cham.mjs &lt;package-dir&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { docCI, chayKhiDo } from './mo-phong.mjs';

const goc = path.resolve(process.argv[2] ?? 'cua-toi');
const co = (t) =&gt; Boolean(t) &amp;&amp; fs.existsSync(path.join(goc, t)) &amp;&amp; fs.statSync(path.join(goc, t)).isFile();
const doc = (t) =&gt; fs.readFileSync(path.join(goc, t), 'utf8').normalize('NFC');
const dai = (s, n) =&gt; typeof s === 'string' &amp;&amp; s.trim().length &gt;= n;
let diem = 0;
function cham(ma, ten, kiem) {
  let loi;
  try { loi = kiem(); } catch (e) { loi = &#96;không đọc được (&#36;{e.code ?? e.name})&#96;; }
  if (!loi) diem++;
  console.log(&#96;&#36;{loi ? 'CHƯA' : 'ĐẠT '} &#36;{ma} &#36;{ten}&#36;{loi ? ' — ' + loi : ''}&#96;);
}

// Cuts the { … } block that follows the opening string (counts braces, does not understand Groovy)
function khoi(s, mo) {
  const i = s.indexOf(mo);
  if (i &lt; 0) return '';
  let sau = 0;
  for (let k = s.indexOf('{', i); k &gt;= 0 &amp;&amp; k &lt; s.length; k++) {
    if (s[k] === '{') sau++;
    if (s[k] === '}' &amp;&amp; --sau === 0) return s.slice(i, k + 1);
  }
  return '';
}
const jf = () =&gt; doc('Jenkinsfile').replace(/^&#92;s*&#92;/&#92;/.*$/gm, '');

cham('A1', 'Jenkins: test hỏng thì build đỏ, không dùng agent any', () =&gt; {
  const s = jf();
  if (/&#92;bagent&#92;s+any&#92;b/.test(s)) return 'còn agent any';
  if (/buildResult:&#92;s*'SUCCESS'|&#92;|&#92;|&#92;s*true|returnStatus:&#92;s*true/.test(s)) return 'lỗi của test đang bị nuốt';
  if (!khoi(s, "stage('Test')").includes('ci/test.sh')) return "stage Test không chạy ci/test.sh";
});
cham('A2', 'Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ', () =&gt; {
  const s = jf();
  const deploy = khoi(s, "stage('Deploy')");
  if (!deploy) return "không thấy stage('Deploy')";
  if (s.replace(deploy, '').includes('deploy-token')) return 'token lộ ra ngoài stage Deploy';
  if (!deploy.includes('deploy-token')) return 'stage Deploy không lấy token';
  if (/sh&#92;s+"[^"]*&#92;$&#92;{?&#92;w*(TOKEN|KEY|PASS)/.test(deploy)) return 'Groovy nội suy bí mật vào lệnh (nháy kép)';
  if (!/&#92;binput&#92;s*&#92;{/.test(deploy)) return 'chưa dùng chỉ thị input ở cấp stage';
  if (!/beforeInput&#92;s+true/.test(deploy) || !/branch&#92;s+'main'/.test(deploy)) return 'chưa lọc nhánh main trước khi hỏi duyệt';
});
cham('B1', 'GitLab: test hỏng thì deploy không chạy (mô phỏng)', () =&gt; {
  const ci = docCI(path.join(goc, 'gitlab-ci.yml'));
  const test = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].stage === 'test');
  const dep = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].environment);
  if (!test.length || !dep.length) return 'cần ít nhất một job test và một job có environment';
  for (const t of test) for (const d of dep) {
    const kq = chayKhiDo(ci, t)[d];
    if (kq !== 'bo qua') return &#96;&#36;{t} hỏng mà &#36;{d} vẫn: &#36;{kq}&#96;;
  }
});
cham('B2', 'GitLab: cổng deploy và ảnh ghim phiên bản', () =&gt; {
  const ci = docCI(path.join(goc, 'gitlab-ci.yml'));
  const anh = [ci.default?.image, ...Object.values(ci.jobs).map((j) =&gt; j.image)].filter(Boolean);
  if (anh.some((a) =&gt; /:latest$|^[^:@]+$/.test(a.name ?? a))) return 'còn ảnh latest hoặc không ghi thẻ';
  for (const [t, j] of Object.entries(ci.jobs).filter(([, j]) =&gt; j.environment)) {
    const luat = (j.rules ?? []).filter((r) =&gt; r.when !== 'never');
    if (!luat.length || !luat.every((r) =&gt; /&#92;$CI_DEFAULT_BRANCH|"main"/.test(r.if ?? ''))) return &#96;&#36;{t}: chưa giới hạn nhánh chính&#96;;
    if (!luat.every((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false)) return &#96;&#36;{t}: chưa có nút bấm CHẶN pipeline&#96;;
    if (!j.resource_group) return &#96;&#36;{t}: thiếu resource_group&#96;;
    if (j.interruptible === true) return &#96;&#36;{t}: deploy đang cho huỷ ngang&#96;;
  }
});

const pv = () =&gt; yaml.load(doc('phong-van.yaml'));
cham('C1', 'Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log', () =&gt; {
  const s = pv().su_co;
  const thieu = ['trieu_chung', 'thu_hep', 'gia_thuyet', 'bang_chung', 'sua', 'phong'].filter((k) =&gt; !dai(s[k], 30));
  if (thieu.length) return &#96;chặng còn trống hoặc quá sơ sài: &#36;{thieu.join(', ')}&#96;;
  if (!['lab', 'du-an-that'].includes(s.nguon)) return 'ghi nguon: lab hoặc du-an-that';
  if (!co(s.tep_log)) return &#96;không có tệp log &#36;{s.tep_log}&#96;;
  if (!dai(s.dong_loi, 15) || !doc(s.tep_log).includes(s.dong_loi)) return 'dong_loi không nằm trong log';
});
cham('C2', 'Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa', () =&gt; {
  const chot = path.join(goc, 'kiem-bo-quen.sh');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'cham-'));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  const thu = (luat) =&gt; {
    const kho = fs.mkdtempSync(path.join(tam, 'kho-'));
    const ghi = (t, nd) =&gt; {
      fs.mkdirSync(path.dirname(path.join(kho, t)), { recursive: true });
      fs.writeFileSync(path.join(kho, t), nd);
    };
    const git = (...a) =&gt; spawnSync('git', ['-c', 'user.name=cham', '-c', 'user.email=cham@example.invalid', ...a], { cwd: kho, env });
    ghi('.gitignore', luat);
    ghi('src/data/phong.json', '[]');
    ghi('data/tam.db', 'du lieu chay');
    git('init', '-q');
    git('add', '.');
    git('commit', '-qm', 'x');
    return spawnSync('bash', [chot], { cwd: kho, env, timeout: 5000 }).status;
  };
  try {
    if (!fs.existsSync(chot)) return 'thiếu kiem-bo-quen.sh';
    if (thu('data/&#92;n') === 0) return 'tệp trong src/ bị nuốt mà chốt vẫn cho qua';
    if (thu('/data/&#92;n') !== 0) return 'kho đã đúng mà chốt vẫn chặn';
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
});

cham('D1', 'Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật', () =&gt; {
  const ds = pv().tra_loi;
  for (const cau of ['controller_agent', 'stages_needs', 'cache_artifacts', 'bi_mat_jenkins']) {
    const a = ds[cau] ?? {};
    const thieu = ['dung', 'vi_sao', 'gioi_han'].filter((k) =&gt; !dai(a[k], 30));
    if (thieu.length) return &#96;&#36;{cau}: thiếu &#36;{thieu.join(', ')}&#96;;
    if (!co(a.bang_chung)) return &#96;&#36;{cau}: bang_chung phải là một tệp trong hồ sơ&#96;;
  }
});
const hs = () =&gt; yaml.load(doc('ho-so.yaml'));
cham('D2', 'Câu nói con số khớp số đo thô', () =&gt; {
  const { truoc, sau } = JSON.parse(doc('bang-chung/do.json'));
  const cau = hs().cau_noi_so.normalize('NFC');
  const giua = (a) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.floor(a.length / 2)];
  const duocNoi = truoc.kiem === sau.kiem &amp;&amp; Math.min(truoc.ms.length, sau.ms.length) &gt;= 5
    &amp;&amp; Math.max(...sau.ms) &lt; Math.min(...truoc.ms);
  if (!duocNoi) return /chưa kết luận/.test(cau) &amp;&amp; !/nhanh hơn/.test(cau) ? undefined : 'số đo chưa đủ để kết luận, câu phải nói "chưa kết luận"';
  for (const [can, ten] of [[&#96;&#36;{giua(truoc.ms)} ms&#96;, 'trung vị "trước"'], [&#96;&#36;{giua(sau.ms)} ms&#96;, 'trung vị "sau"'],
    [&#96;&#36;{sau.ms.length} lần&#96;, 'số lần đo'], [&#96;&#36;{sau.kiem} phép kiểm&#96;, 'số phép kiểm']])
    if (!cau.includes(can)) return &#96;câu thiếu &#36;{ten} lấy từ do.json&#96;;
});
cham('E1', 'Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email', () =&gt; {
  for (const [ten, t] of Object.entries(hs().trang_thai)) {
    if (t.chay_xanh &amp;&amp; !(co(t.bang_chung) &amp;&amp; /commit [0-9a-f]{7,}/.test(doc(t.bang_chung))))
      return &#96;&#36;{ten}: ghi đã chạy mà không có log kèm mã commit&#96;;
  }
  for (const t of fs.readdirSync(goc, { recursive: true }).filter(co)) {
    const s = doc(t);
    const ip = (s.match(/&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/g) ?? []).filter((x) =&gt; x !== '127.0.0.1');
    if (ip.length || /[&#92;w.+-]+@[&#92;w-]+&#92;.(com|vn|net|org|edu)&#92;b/i.test(s)) return &#96;&#36;{t}: có địa chỉ IP hoặc email&#96;;
  }
});
cham('E2', 'Bài nói: năm phần, tối đa 120 giây, trung thực', () =&gt; {
  const { bai_noi: bai, trang_thai } = hs();
  const dung = ['van_de', 'duong_di', 'quyet_dinh', 'lan_hong', 'so_va_gioi_han'];
  if (bai.map((p) =&gt; p.phan).join() !== dung.join()) return &#96;cần đúng năm phần theo thứ tự: &#36;{dung.join(', ')}&#96;;
  const tong = bai.reduce((s, p) =&gt; s + p.giay, 0);
  if (!(tong &lt;= 120)) return &#96;tổng &#36;{tong} giây&#96;;
  const voi = bai.find((p) =&gt; p.loi.trim().split(/&#92;s+/).length &gt; p.giay * 3);
  if (voi) return &#96;phần &#36;{voi.phan}: quá 3 tiếng mỗi giây&#96;;
  const cau = bai.map((p) =&gt; p.loi).join(' ').normalize('NFC').split(/[.!?]&#92;s+|[.!?]$/);
  for (const [ten, t] of Object.entries(trang_thai))
    if (!t.chay_xanh &amp;&amp; !cau.some((c) =&gt; c.includes(ten) &amp;&amp; c.includes('chưa chạy')))
      return &#96;&#36;{ten} chưa chạy xanh mà bài nói không nói rõ&#96;;
});
console.log(&#96;TỔNG &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Run <code>node cham.mjs cua-toi</code> before changing anything. Output on the authoring machine:</p>
<div class="out">CHƯA A1 Jenkins: test hỏng thì build đỏ, không dùng agent any — còn agent any
CHƯA A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ — token lộ ra ngoài stage Deploy
CHƯA B1 GitLab: test hỏng thì deploy không chạy (mô phỏng) — unit hỏng mà deploy-prod vẫn: CHAY (deploy)
CHƯA B2 GitLab: cổng deploy và ảnh ghim phiên bản — còn ảnh latest hoặc không ghi thẻ
CHƯA C1 Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log — chặng còn trống hoặc quá sơ sài: trieu_chung, thu_hep, gia_thuyet, bang_chung, sua, phong
CHƯA C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa — tệp trong src/ bị nuốt mà chốt vẫn cho qua
CHƯA D1 Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật — controller_agent: thiếu vi_sao, gioi_han
CHƯA D2 Câu nói con số khớp số đo thô — câu thiếu trung vị "trước" lấy từ do.json
CHƯA E1 Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email — GitHub Actions: ghi đã chạy mà không có log kèm mã commit
CHƯA E2 Bài nói: năm phần, tối đa 120 giây, trung thực — cần đúng năm phần theo thứ tự: van_de, duong_di, quyet_dinh, lan_hong, so_va_gioi_han
TỔNG 0/10</div>
<p>Each criterion prints only the first problem it meets. After you fix one, the same line may show the next.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "git status is clean" means every file is in Git.</strong> By default <code>git status</code> does not list files that <code>.gitignore</code> skips, so it stays silent exactly where the danger is. The check in <code>ban-giao</code> relies on it and lets the broken repository through. Avoid it: ask Git directly what it is <em>ignoring</em> inside your source folders, and always try a clean clone before you believe it.</p></div>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Code</th><th>Criterion</th><th>Points</th><th>Source lesson</th></tr></thead><tbody><tr><td>A1</td><td>Jenkins: failing test turns the build red, no <code>agent any</code></td><td>1</td><td>11.1</td></tr><tr><td>A2</td><td>Jenkins: token in the right place, approval in the right place</td><td>1</td><td>11.1</td></tr><tr><td>B1</td><td>GitLab: failing test means no deploy</td><td>1</td><td>11.2</td></tr><tr><td>B2</td><td>GitLab: deploy gate, tagged images</td><td>1</td><td>11.2</td></tr><tr><td>C1</td><td>Red story has six stages and matches the log</td><td>1</td><td>11.1</td></tr><tr><td>C2</td><td>The check blocks and passes correctly</td><td>1</td><td>11.1</td></tr><tr><td>D1</td><td>Four answers with all four parts</td><td>1</td><td>11.1, 11.2</td></tr><tr><td>D2</td><td>Number sentence matches raw data</td><td>1</td><td>11.3</td></tr><tr><td>E1</td><td>Status has evidence, no IP or email</td><td>1</td><td>11.3</td></tr><tr><td>E2</td><td>Two-minute talk complete and honest</td><td>1</td><td>11.3</td></tr></tbody></table>
<p>From 8 points the package is usable for practice. But A2, B1 and E1 should pass at all costs: they touch secrets, production and honesty.</p>

<h3>Hints in three levels</h3>
<p>Read only the row where you are stuck, and finish level 1 before level 2.</p>
<table><thead><tr><th>Part</th><th>Level 1: direction</th><th>Level 2: tool</th><th>Level 3: nearly the answer</th></tr></thead><tbody><tr><td>A</td><td>Where does the test's exit code go? Who holds the token, from when?</td><td><code>agent none</code> at the top, one <code>label</code> per stage; <code>environment</code> and <code>input</code> can sit at stage level.</td><td>Per the documentation, <code>input</code> is asked <em>before</em> <code>when</code> is evaluated, unless you set <code>beforeInput true</code>.</td></tr><tr><td>B</td><td>Walk the arrows back from deploy: do you reach the test?</td><td><code>needs</code> links deploy → build → test; remove <code>allow_failure</code> from the test.</td><td><code>rules</code> with <code>$CI_DEFAULT_BRANCH</code>, <code>when: manual</code>, <code>allow_failure: false</code>.</td></tr><tr><td>C</td><td>What is on disk but not in Git?</td><td><code>git check-ignore -v &lt;file&gt;</code> shows which rule line swallows the file.</td><td><code>git ls-files --others --ignored --exclude-standard</code>, looking only at source folders.</td></tr><tr><td>D</td><td>When asked "show me", which file do you open?</td><td>Read the grader's reason; copy numbers from <em>your</em> <code>do.json</code>.</td><td>The sentence holds: median before, median after (written "N ms"), "N lần" (runs), "N phép kiểm" (checks).</td></tr><tr><td>E</td><td>Which words in the package can you not prove?</td><td>Set <code>chay_xanh</code> to <code>false</code> when there is no log.</td><td>Every platform that has not run needs one sentence containing its exact name and the words "chưa chạy".</td></tr></tbody></table>
<p><strong>YAML key meanings:</strong> <code>su_co</code> (incident), <code>trieu_chung</code> (symptom), <code>thu_hep</code> (narrowing down), <code>gia_thuyet</code> (hypothesis), <code>sua</code> (fix), <code>phong</code> (prevention), <code>nguon</code> (source: <code>lab</code> or <code>du-an-that</code>, a real project), <code>giay</code> (seconds), <code>loi</code> (spoken words), <code>phan</code> (part). The talk's parts are <code>van_de</code> (problem), <code>duong_di</code> (path), <code>quyet_dinh</code> (decision), <code>lan_hong</code> (a failure), <code>so_va_gioi_han</code> (number and limits).</p>

<h3>What the grader cannot see</h3>
<table><thead><tr><th>Blind spot</th><th>Why</th><th>Check it yourself by</th></tr></thead><tbody><tr><td>Whether an answer is right</td><td>The machine only counts length and looks for the file.</td><td>Let a classmate read it and ask "why" three times.</td></tr><tr><td>Whether the log is genuine</td><td>A hand-typed file containing <code>commit</code> also passes.</td><td>Keep only logs produced by commands; be able to open the original run.</td></tr><tr><td>Whether the Jenkinsfile runs</td><td>The grader only matches text.</td><td>Run it on the lab's Jenkins.</td></tr><tr><td>A hanging build holding a machine</td><td>No criterion demands <code>timeout</code>.</td><td>Add <code>timeout</code> yourself and explain whether it includes waiting for approval.</td></tr><tr><td>A check that over-blocks</td><td>Only two repositories are tried. A junk file such as <code>.DS_Store</code> in <code>src/</code> is also blocked by the reference check if you told Git to ignore it.</td><td>Run the check on your real repository a few times.</td></tr><tr><td>Your real speaking speed</td><td>The rule "at most 3 syllables per second" is this exercise's own.</td><td>Time yourself with a phone.</td></tr></tbody></table>

<h3>A 20-minute mock interview</h3>
<p>After the machine comes a human. Ask a teammate from your SWP391 (university software project) group to interview you. Split the time like this (a suggestion, not any company's standard):</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2 minutes</span><span class="lz-t">The talk</span><span class="lz-d">Deliver <code>bai_noi</code> without looking at the file. Your partner keeps time.</span></div><div class="lz-step"><span class="lz-k">6 minutes</span><span class="lz-t">Read an unfamiliar file</span><span class="lz-d">Your partner hands you <code>ban-giao/Jenkinsfile</code>; you name each problem aloud, most dangerous first. The answer key is in the Reference solution.</span></div><div class="lz-step"><span class="lz-k">6 minutes</span><span class="lz-t">The red story</span><span class="lz-d">Tell the six stages. Your partner interrupts with "how do you know?".</span></div><div class="lz-step"><span class="lz-k">6 minutes</span><span class="lz-t">Drill down</span><span class="lz-d">"Show me" on every answer. Write down the ones for which you cannot open any file.</span></div></div>
<p>If you do not know, say "I have not done this part; I would check it by…". Behavioural mock interviews are covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-3-5-lab-mock-hanh-vi">interview-prep 3.5</a>.</p>

<h3>Take it to your Jenkins and GitLab</h3>
<p>A simulation is not evidence for "it has run". Work on a throwaway branch, <code>thu-11-4</code>, in the <code>labflow</code> repository of lesson 0.1. The solution files call <code>ci/build.sh</code> and <code>ci/deploy.sh</code>, which the sample repository does not have, so create two fake scripts. You must push <strong>both</strong> pipeline files: if you copy only <code>.gitlab-ci.yml</code>, the new branch still carries the <code>Jenkinsfile</code> of lab 0.1 (stages <code>Test</code> and <code>Smoke</code>). That old file also prints "co y lam do" (failed on purpose) and also ends in FAILURE, so you may think you passed while your own file never ran.</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-11-4
printf '#!/usr/bin/env bash&#92;nmkdir -p dist&#92;necho "build gia" &gt; dist/ghi-chu.txt&#92;n' &gt; ci/build.sh
printf '#!/usr/bin/env bash&#92;necho "deploy gia, khong dung may nao"&#92;n' &gt; ci/deploy.sh
printf '#!/usr/bin/env bash&#92;necho "co y lam do"&#92;nexit 1&#92;n' &gt; ci/test.sh
cp ../b114/cua-toi/gitlab-ci.yml .gitlab-ci.yml
# open .gitlab-ci.yml and add this line under default:  tags: [jgc-lab]
# The new Jenkinsfile: without this cp, Jenkins still runs the one from lab 0.1
cp ../b114/cua-toi/Jenkinsfile Jenkinsfile
git add ci .gitlab-ci.yml
git add Jenkinsfile
git update-index --chmod=+x ci/build.sh ci/deploy.sh ci/test.sh
git commit -m "thu 11.4: co y lam test do"
git push -u origin thu-11-4</code></pre>
<p>The authoring machine ran this block with an empty Git repository on disk as the "remote" (skipping the manual <code>tags</code> edit). That run checks only the Git part, not Jenkins or GitLab:</p>
<div class="out">== chay lenh-that.sh voi remote la kho bare cuc bo (khong co Jenkins, GitLab)
exit=0
== tep trong commit vua day
.gitlab-ci.yml
Jenkinsfile
ci/build.sh
ci/deploy.sh
ci/test.sh
so dong stage('Smoke') trong Jenkinsfile tren nhanh: 0</div>

<h4>Before reading any log: what this test can prove</h4>
<p>Branch <code>thu-11-4</code> is not <code>main</code>. So the deploy <em>never</em> runs here, whether the test is green or red:</p>
<table><thead><tr><th>On branch <code>thu-11-4</code></th><th>If the test is green</th><th>If the test is red</th></tr></thead><tbody><tr><td>GitLab <code>unit</code></td><td>green</td><td><strong>red</strong></td></tr><tr><td>GitLab <code>build</code></td><td>runs</td><td><strong>does not run</strong></td></tr><tr><td>GitLab <code>deploy-prod</code></td><td>does not exist (<code>rules</code>)</td><td>does not exist (<code>rules</code>)</td></tr><tr><td>Jenkins build result</td><td>SUCCESS</td><td><strong>FAILURE</strong></td></tr><tr><td>Jenkins stage <code>Deploy</code></td><td>skipped (<code>when branch 'main'</code>)</td><td>skipped</td></tr></tbody></table>
<p>A test tells you something only where the two columns differ. Both deploy rows are the same in both columns, so this test <strong>proves only</strong> that a red test turns the job and the build red, and that on GitLab the <code>build</code> job does not run. You <strong>must not</strong> use this log as evidence that "the deploy gate blocked". The Jenkins console may give an earlier failure as the reason for skipping, but on this branch <code>Deploy</code> would not have run anyway. It is like testing a lock by pushing a door that has a brick wall behind it: you cannot get in, and you learn nothing about the lock.</p>
<p>To test the deploy gate itself you need a separate scratch project, where <code>main</code> is the branch under test and <code>deploy.sh</code> is fake, and you compare two runs: green test (GitLab must show the play button, Jenkins must ask for approval) and red test (neither). This lesson does not run that test; the runner and the job must also be configured for the scratch project.</p>

<div class="callout warn"><p><strong>GitLab — not run in this lesson (the authoring machine has no GitLab Runner); on your machine you should see:</strong> the pipeline of branch <code>thu-11-4</code> has a red <code>unit</code> job whose log prints "co y lam do"; <code>build</code> does not run; there is no <code>deploy-prod</code> because this is not the default branch. <strong>Done when:</strong> you save the <code>unit</code> job log with the commit ID into <code>cua-toi/bang-chung/</code> and can say that <code>build</code> did not run because the test was red, while <code>deploy-prod</code> is absent because of the branch name.</p></div>

<h4>Jenkins: create a Multibranch Pipeline job</h4>
<p>The <code>branch 'main'</code> condition works only in a <strong>Multibranch Pipeline</strong> job (Jenkins scans the repository and creates one child job per branch). A plain Pipeline job such as <code>labflow-test</code> from lesson 0.1 has no branch name to compare, so <code>Deploy</code> would never match, not even on <code>main</code>. Steps:</p>
<ol><li><strong>New Item</strong> → name it <code>labflow-mb</code> → choose <strong>Multibranch Pipeline</strong> → OK.</li><li><strong>Branch Sources</strong> → Add source → <strong>Git</strong>.</li><li>Project Repository: <code>https://gitlab.com/TEN_CUA_BAN/labflow.git</code> (replace <code>TEN_CUA_BAN</code> with your namespace). Credentials: <code>gitlab-labflow-read</code>, created in lesson 0.1.</li><li>Leave Build Configuration at its default: "by Jenkinsfile", Script Path <code>Jenkinsfile</code>. Click Save.</li><li>Click <strong>Scan Multibranch Pipeline Now</strong> (if saving did not start a scan), then open branch <code>thu-11-4</code> and read the Console Output of its first build. If there is no build yet, click Build Now.</li></ol>
<p>The scan also finds <code>main</code> and builds it with the old <code>Jenkinsfile</code> of lab 0.1; that is not the result you are examining. The agent of lab 0.1 carries the label <code>linux</code>, which is enough for this test. The label <code>deploy</code> and the credential <code>deploy-token</code> (kind Secret text, fake value) are needed only when stage <code>Deploy</code> really runs on <code>main</code>.</p>
<div class="callout warn"><p><strong>Jenkins — not run in this lesson (the authoring machine has no Jenkins); on your machine you should see:</strong> stage <code>Test</code> red, the whole build red, stage <code>Deploy</code> skipped, and <em>no</em> stage <code>Smoke</code>. <strong>Done when:</strong> the Console Output of branch <code>thu-11-4</code> shows "co y lam do", shows stage <code>Deploy</code> skipped, has no <code>Smoke</code> stage at all (a <code>Smoke</code> stage means Jenkins is running the old file), and the result is FAILURE. This is evidence that "a red test turns the build red", not that "the deploy gate blocked". Then delete the throwaway branch.</p></div>

<h3>What if…? And the attacker's view</h3>
<ul><li><strong>What if the interviewer uses another platform (Azure DevOps)?</strong> Talk about what travels with you: gates, secrets in the right place, testing on a clean machine. Do not claim a tool you have not used.</li><li><strong>What if you have not run a real Jenkins yet?</strong> Keep <code>chay_xanh: false</code>. An honest 10/10 package with three platforms "not run" beats three "it ran" claims with no log to open.</li><li><strong>What if the take-home test is a repository sent by a stranger?</strong> Read <code>package.json</code> and every script before running anything, run it in a disposable virtual machine or container, and keep your SSH keys and tokens out of it. A scammer can borrow the shape of a "hiring test" to get you to run their code yourself.</li><li><strong>What if a bad actor reads your own package?</strong> Server IPs, emails and host names are a map. Use fake values (<code>vps.example.com</code>).</li><li><strong>What if someone edits the Jenkinsfile to take the token?</strong> Putting the token in one stage narrows accidental exposure, but whoever can edit the file can still take it. The real barriers are mandatory review, branch protection and a least-privilege token.</li></ul>

<h3>cuongthai.com: does it need all ten points?</h3>
<p>cuongthai.com uses neither Jenkins nor GitLab CI: images are built on a home machine, the VPS only pulls and swaps, deployment is a script run by hand, secrets sit in a <code>.env</code> file on the VPS, GitHub Actions handles lint and type checks. For one person and one VPS that is enough; no <code>input</code> or <code>resource_group</code> needed.</p>
<p>Two ideas with the same root as this lab apply right away, though. One is that a green build does not mean it runs, so try that very image before pushing it: on 18/08/2026 the backend image was built from the wrong Dockerfile, the build was green while the API returned 502 for about seven minutes, and a check before pushing was added. The other is checking after deployment: on 02/07/2026 a half-built version made a route return 404, and a smoke test was added. When you tell these, say which is a project you operate yourself and which is a lab case. Once several people release, or a client demands Jenkins or GitLab, the gates in this lab become worth building.</p>

<h3>How companies do it</h3>
<ul><li>The Jenkinsfile and <code>.gitlab-ci.yml</code> live in the repository and change through pull or merge requests with a reviewer.</li><li>Gates are tested by breaking things on purpose on a trial branch, not by reading the file and trusting it.</li><li>Shared parts (shared library, templates) are versioned; newcomers usually cannot merge into them yet.</li><li>The runner or agent that deploys to production is separate; credentials are scoped per folder or group.</li><li>Interns are often given: fix a red pipeline, add a scan stage, turn a freestyle job into a Jenkinsfile. Record each in six stages, without copying the client's code or names.</li></ul>

<h3>What the interviewer asks</h3>
<p><strong>1. (Intern/fresher)</strong> "It works on your machine, CI says a file is not found. What do you do?"<br>Sample answer: "I reproduce it on a clean clone, check whether the file is in Git with <code>git ls-files</code>, and if it is ignored, <code>git check-ignore -v</code> shows the rule; I also check letter case, because the two file systems may differ." Follow-up: "why does re-running the pipeline not help?" The fault is in the commit's content, and a re-run is the same commit. Common mistake: blaming "the network" before reading the error line.</p>
<p><strong>2. (Fresher)</strong> "When is it acceptable to use <code>catchError</code> so the build stays green?"<br>Sample answer: "Only for side work that must not block, such as uploading an advisory report, and I still mark that stage as failed so people see it. Never for tests or scans that act as a gate." Follow-up: "why is marking only the stage not enough?" Deployment and people usually look at the build result. Common mistake: "so the pipeline is red less often".</p>
<p><strong>3. (1–2 years)</strong> "The client requires that a deployment be approved by <em>someone else</em>. What do you do on Jenkins and GitLab?"<br>Sample answer: "Jenkins: <code>input</code> with <code>submitter</code> limited to an approver group, and I check whether the person who triggered it can approve themselves. GitLab: <code>when: manual</code> is only a button; deployment approvals need a protected environment, which is a Premium/Ultimate feature. I confirm the client's plan before promising." Follow-up: "why is a manual click not an approval?" It does not force a second person. Common mistake: calling every button an "approval".</p>
<p><strong>4. (3+ years)</strong> "How do you know the gates of twenty projects still block?"<br>Sample answer: "The gate lives in a versioned template or library; CI files require review; we periodically break a trial branch on purpose and confirm deployment is blocked; we track which projects have not moved to the new version." Follow-up: "why test a pipeline at all?" One hurried <code>allow_failure</code> line opens the gate while everything stays green. Common mistake: trusting the process document without trying.</p>

<h3>🚀 Extra challenges</h3>
<ol><li>Add criterion A3 to <code>cham.mjs</code>: the Jenkinsfile must have a <code>timeout</code>. Write an "almost right" version to prove the criterion catches it.</li><li>Install <code>kiem-bo-quen.sh</code> as a <code>pre-push</code> hook (a script Git runs by itself before pushing) and make it block on purpose. Explain why a local hook can be skipped and so is not yet a mandatory gate.</li><li>Make <code>mo-phong.mjs</code> try <em>every</em> test job instead of the first, then add a <code>lint</code> job and "forget" to put it in <code>needs</code>.</li><li>Give the two-minute talk in English, with only three sentences per part.</li></ol>

<h3>🛠 Project milestone 11: an interview package for your project</h3>
<p>Use the topic you registered in Section 0. In the portfolio repository of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">lesson 11.3</a>, hand in a folder <code>docs/phong-van/</code> containing: <code>Jenkinsfile</code>, <code>gitlab-ci.yml</code> (a copy of <code>.gitlab-ci.yml</code>), <code>kiem-bo-quen.sh</code>, <code>phong-van.yaml</code> (one red case <em>from your project</em>, four answers), <code>ho-so.yaml</code> (true status, number sentence, talk), <code>bang-chung/</code> (real logs and measurements), and a two-minute voice recording (keep it out of a public repository if you prefer).</p>
<p>Grade it with <code>node cham.mjs &lt;path&gt;/docs/phong-van</code>. The grader still looks for the lab's names (<code>Test</code>, <code>Deploy</code>, <code>ci/test.sh</code>, <code>deploy-token</code>, the four keys under <code>tra_loi</code>). Write your measurements to <code>bang-chung/do.json</code> in exactly the shape <code>do.mjs</code> produces: <code>truoc</code> (before) and <code>sau</code> (after), each with <code>ms</code> (the runs) and <code>kiem</code> (the number of checks).</p>
<table><thead><tr><th>Topic</th><th>The extra question you will surely get</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma)</td><td>In which step does the migration (database structure change) run, and how do you roll back?</td></tr><tr><td>SDN302 course API</td><td>Where is the test database secret, and can a teammate's branch get it?</td></tr><tr><td>Spring Boot service</td><td>Which JDK does the build machine use, and is the image tag pinned?</td></tr><tr><td>Next.js website</td><td>Which variables are baked into the browser bundle at build time?</td></tr><tr><td>React Native app (MMA301)</td><td>Where is the signing key of the installable build, and who can download the artifact?</td></tr><tr><td>Your own topic</td><td>One of your gates, and how you prove it really blocks.</td></tr></tbody></table>
<div class="callout ok"><p><strong>Done when:</strong> the grader gives your folder at least 8/10 with A2, B1 and E1 all passed; every piece of evidence comes from your project, not copied from the lab; a classmate points at any three sentences and you open the matching file.</p></div>
<p>Chapter 12 reuses these two pipeline files when building the full release flow, starting at <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">lesson 12.1</a>.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>Jenkinsfile</code> (not run in this lesson):</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        beforeInput true
        branch 'main'
      }
      input {
        message 'Deploy production?'
      }
      agent { label 'deploy' }
      environment {
        DEPLOY_TOKEN = credentials('deploy-token')
      }
      steps {
        sh './ci/deploy.sh'
      }
    }
  }
}</code></pre>
<p><code>gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]
default:
  image: node:22
unit:
  stage: test
  script:
    - ./ci/test.sh
build:
  stage: build
  needs: [unit]
  script:
    - ./ci/build.sh
  artifacts:
    paths: [dist/]
    expire_in: 1 week
deploy-prod:
  stage: deploy
  needs: [build]
  environment: production
  resource_group: production
  interruptible: false
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - ./ci/deploy.sh</code></pre>
<h4>Reading the unfamiliar file: what is wrong in the draft Jenkinsfile (most dangerous first)</h4>
<p>This is also the answer key for "Read an unfamiliar file" in the mock interview. The order is this lesson's own ranking (production first, then secrets, then operations), not a general standard; a different order with a good reason is fine.</p>
<table><thead><tr><th>#</th><th>Mistake in the draft</th><th>Why it is dangerous</th><th>Fix</th></tr></thead><tbody><tr><td>1</td><td><code>catchError(buildResult: 'SUCCESS', …)</code> around the test</td><td>Stage <code>Test</code> is red but the build still counts as SUCCESS, so the pipeline goes on to <code>Deploy</code>: broken code can reach production.</td><td>Remove <code>catchError</code>. When <code>sh</code> returns non-zero, stage and build turn red by themselves and later stages are skipped.</td></tr><tr><td>2</td><td><code>Deploy</code> has no <code>when</code></td><td>Any branch can be deployed with a single click.</td><td><code>when { branch 'main' }</code> in a multibranch job, with <code>beforeInput true</code> so other branches are never asked for approval.</td></tr><tr><td>3</td><td><code>environment</code> with the token at <code>pipeline</code> level</td><td>Every stage holds the token, including <code>Test</code>, which runs test code and downloaded libraries.</td><td>Move <code>environment</code> inside stage <code>Deploy</code>.</td></tr><tr><td>4</td><td><code>sh "… &#36;{DEPLOY_TOKEN}"</code> (double quotes)</td><td>Groovy pastes the value into the command before the shell runs it: the token can show up in the process list, and special characters in it are read by the shell as commands.</td><td><code>sh './ci/deploy.sh'</code>, single quotes, no token argument.</td></tr><tr><td>5</td><td><code>agent any</code></td><td>The build can land on any machine, including the controller if it has executors; test and deploy share one kind of machine.</td><td><code>agent none</code> at the top, each stage declares its own <code>agent { label … }</code>.</td></tr><tr><td>6</td><td><code>input</code> written as a step inside <code>steps</code></td><td>While waiting for a person to click, the agent and its executor (a run slot) stay occupied.</td><td>Use the stage-level <code>input</code> directive: it is asked before the stage gets its agent. Add a <code>timeout</code> too, which even the solution does not have yet.</td></tr></tbody></table>
<p><strong>Why <code>agent none</code>?</strong> It means "the pipeline holds no shared machine". Each stage asks for the kind of machine it needs: <code>Test</code> asks for <code>linux</code>, <code>Deploy</code> for <code>deploy</code>. A stage that forgets its <code>agent</code> has nowhere to run <code>sh</code>.</p>
<p><strong>How does the token reach <code>deploy.sh</code> if it is no longer an argument?</strong> Through an <em>environment variable</em>. A child process inherits the environment of its parent, so the script reads <code>&#36;DEPLOY_TOKEN</code> directly:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Credentials store</span><span class="lz-d">Entry <code>deploy-token</code>, kind Secret text.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Stage environment</span><span class="lz-d"><code>DEPLOY_TOKEN = credentials('deploy-token')</code> sets the variable, only inside stage <code>Deploy</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">sh './ci/deploy.sh'</span><span class="lz-d">The command line holds no value.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">deploy.sh</span><span class="lz-d">Reads <code>&#36;DEPLOY_TOKEN</code> from its environment.</span></div></div>
<p>A minimal <code>deploy.sh</code> written that way (sample script <code>deploy-mau.sh</code>, it deploys nowhere). The <code>:</code> line stops at once if the variable is empty:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The token is not an argument: it is read from the environment variable DEPLOY_TOKEN
set -euo pipefail
: "&#36;{DEPLOY_TOKEN:?thieu DEPLOY_TOKEN}"
echo "da nhan DEPLOY_TOKEN (khong in gia tri)"</code></pre>
<p>Run on the authoring machine, first without the variable, then with a fake value:</p>
<div class="out">$ ./deploy-mau.sh
./deploy-mau.sh: line 4: DEPLOY_TOKEN: thieu DEPLOY_TOKEN
exit=1
$ DEPLOY_TOKEN=gia-tri-gia ./deploy-mau.sh
da nhan DEPLOY_TOKEN (khong in gia tri)
exit=0</div>
<p>On GitLab the solution file does not mention the token. You declare the variable <code>DEPLOY_TOKEN</code> under Settings → CI/CD → Variables (Masked, Protected, scoped to the <code>production</code> environment); the job also receives it as an environment variable, so the same <code>deploy.sh</code> works. A Protected variable exists only on protected branches or tags.</p>
<h4>What is wrong in the draft gitlab-ci.yml</h4>
<table><thead><tr><th>#</th><th>Mistake in the draft</th><th>Why it is dangerous</th><th>Fix</th></tr></thead><tbody><tr><td>1</td><td><code>allow_failure: true</code> on <code>unit</code></td><td>A red test is only a warning; <code>build</code> and the deploy still run.</td><td>Delete the line.</td></tr><tr><td>2</td><td><code>deploy-prod</code> has no <code>rules</code></td><td>Every branch deploys to production by itself, nobody clicks.</td><td><code>rules</code> for the default branch only, <code>when: manual</code>, <code>allow_failure: false</code> (the pipeline stops there until clicked).</td></tr><tr><td>3</td><td><code>interruptible: true</code> on the deploy</td><td>With auto-cancel of old pipelines on, a new push can cut a deploy off halfway.</td><td><code>interruptible: false</code>.</td></tr><tr><td>4</td><td>No <code>resource_group</code></td><td>Two deploys can run on top of each other.</td><td><code>resource_group: production</code>.</td></tr><tr><td>5</td><td><code>image: node:latest</code></td><td>The same commit may run on a different Node version another day.</td><td><code>image: node:22</code>.</td></tr></tbody></table>
<p>The two remaining changes are for clarity, not bug fixes: <code>needs</code> spells out the path deploy → build → unit (once <code>allow_failure</code> is gone, the order of <code>stages</code> already blocks), and <code>expire_in</code> keeps artifacts from staying forever.</p>
<p>Running <code>node mo-phong.mjs</code> on the fixed file:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)
Giả sử job "unit" hỏng:
  unit         DO
  build        bo qua
  deploy-prod  bo qua</div>
<p><code>kiem-bo-quen.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Check before push (runs on the AUTHOR'S MACHINE, not on the agent)
set -euo pipefail
bo_quen="$(git ls-files --others --ignored --exclude-standard -- ci src test)"
if [ -n "$bo_quen" ]; then
  echo "CHAN: .gitignore dang nuot tep trong ci/ src/ test/:"
  echo "$bo_quen"
  exit 1
fi
echo "OK: khong tep nao trong ci/ src/ test/ bi bo qua"</code></pre>
<p>Investigating and fixing the red case, packed into <code>sua-ca.sh</code>. The script needs a <code>ca</code> folder that <strong>still has the bug</strong>. If you already fixed and committed inside <code>ca/repo</code>, the script's <code>git commit</code> has nothing left to commit, it stops halfway and does not print what is shown below. So rebuild first (this deletes your own fix):</p>
<pre><code class="language-bash"># from jgc-lab/b114
rm -rf ca
./tao-ca.sh cua-toi
chmod +x sua-ca.sh
./sua-ca.sh cua-toi</code></pre>
<p>The script calls the check <code>cua-toi/kiem-bo-quen.sh</code>. Save the solution version above there if you want to see exactly these <code>CHAN</code> (blocked) and <code>OK</code> lines.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Investigate and fix the case. Needs a freshly built, untouched ca folder: ./sua-ca.sh &lt;package-dir&gt;
set -euo pipefail
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
chot="$PWD/&#36;{1:-cua-toi}/kiem-bo-quen.sh"
cd ca/repo
echo '== bang chung'
git check-ignore -v src/data/phong.json
echo '== chot chay TRUOC khi sua'
bash "$chot" || echo "exit=$?"
sed 's|^data/$|/data/|' .gitignore &gt; .gitignore.moi
mv .gitignore.moi .gitignore
git add .gitignore src/data/phong.json
git -c user.name=lab -c user.email=lab@example.invalid commit -qm 'chi bo qua data/ o goc kho'
echo '== chot chay SAU khi sua'
bash "$chot"
git clone -q . ../ws2
cd ../ws2
echo '== ban clone sach moi'
node ci/test.mjs</code></pre>
<div class="out">== bang chung
.gitignore:2:data/	src/data/phong.json
== chot chay TRUOC khi sua
CHAN: .gitignore dang nuot tep trong ci/ src/ test/:
src/data/phong.json
exit=1
== chot chay SAU khi sua
OK: khong tep nao trong ci/ src/ test/ bi bo qua
== ban clone sach moi
test OK: 3 phong</div>
<p>Cause: the rule <code>data/</code> has no leading slash, so it matches every folder named <code>data</code>, including <code>src/data/</code>. Written as <code>/data/</code> it matches only the folder at the repository root. This check must run on <strong>the author's machine</strong>: on the agent the forgotten file does not exist, so there is nothing to list. There the test itself is what blocks.</p>
<p><code>phong-van.yaml</code>:</p>
<pre><code class="language-yaml">su_co:
  nguon: lab
  trieu_chung: "Test xanh ở máy người viết, đỏ trên bản clone sạch với lỗi ENOENT."
  thu_hep: "Cùng commit, cùng lệnh, chỉ khác thư mục làm việc: nghi tệp, không nghi logic."
  gia_thuyet: "Tệp src/data/phong.json nằm trên đĩa nhưng không nằm trong Git."
  bang_chung: "git check-ignore -v chỉ ra dòng data/ trong .gitignore đang bỏ qua nó."
  sua: "Đổi data/ thành /data/, commit tệp, chạy lại trên bản clone sạch thì xanh."
  phong: "Thêm kiem-bo-quen.sh chạy trước khi push; nó không chạy được trên agent."
  tep_log: bang-chung/build-do.log
  dong_loi: "ENOENT: no such file or directory, open 'src/data/phong.json'"
tra_loi:
  controller_agent:
    dung: "Controller điều phối và giữ cấu hình; agent chạy các bước, chọn bằng label."
    vi_sao: "Build trên controller thì mã trong pipeline chạm được dữ liệu của Jenkins."
    bang_chung: Jenkinsfile
    gioi_han: "Em mới viết Jenkinsfile, chưa vận hành controller cho nhiều đội."
  stages_needs:
    dung: "stages là hàng rào theo chặng; needs chỉ chờ những job được kể tên."
    vi_sao: "Quên một job trong needs là mất một lớp chặn trước deploy."
    bang_chung: gitlab-ci.yml
    gioi_han: "Bằng chứng của em là mô phỏng, chưa phải một pipeline trên GitLab."
  cache_artifacts:
    dung: "cache để đỡ làm lại; artifacts là kết quả của đúng pipeline đó."
    vi_sao: "Để dist/ trong cache thì job deploy có thể lấy bản cũ mà vẫn xanh."
    bang_chung: gitlab-ci.yml
    gioi_han: "Em chưa thử cache dùng chung giữa nhiều runner."
  bi_mat_jenkins:
    dung: "Lưu trong kho credentials, chỉ đưa vào đúng stage cần, sh dùng nháy đơn."
    vi_sao: "Che log không ngăn được người sửa được mã pipeline gửi giá trị đi."
    bang_chung: Jenkinsfile
    gioi_han: "Em chưa tách credential theo folder trên một Jenkins thật."</code></pre>
<p><code>ho-so.yaml</code> — the two numbers in it come from the run on the authoring machine. Replace them with the numbers in your own <code>do.json</code>, or D2 will fail:</p>
<pre><code class="language-yaml">ghi_chu: "Máy chủ trong tài liệu chỉ ghi là vps.example.com"
trang_thai:
  GitHub Actions: { chay_xanh: false }
  Jenkins: { chay_xanh: false }
  GitLab CI: { chay_xanh: false }
cau_noi_so: "Với máy chủ giả trên máy em, 4 phép kiểm: trung vị từ 256 ms xuống 64 ms, 7 lần mỗi bên."
bai_noi:
  - phan: van_de
    giay: 15
    loi: "Đây là LabFlow, ứng dụng đặt phòng lab. Em dùng nó để tập một quy trình phát hành trên ba nền."
  - phan: duong_di
    giay: 35
    loi: "Pipeline được viết để test trước, rồi build, rồi dừng lại trước deploy. Test hỏng thì không có gì đi tiếp."
  - phan: quyet_dinh
    giay: 25
    loi: "Em chỉ đưa token vào đúng stage deploy. Đổi lại, stage khác muốn dùng thì phải khai lại."
  - phan: lan_hong
    giay: 25
    loi: "Trong lab, test đỏ trên bản clone sạch vì gitignore nuốt một tệp dữ liệu. Em sửa luật và thêm chốt trước khi push."
  - phan: so_va_gioi_han
    giay: 20
    loi: "Em đo kiểm khói gọi cùng lúc trên máy chủ giả: từ 256 ms xuống 64 ms. GitHub Actions chưa chạy. Jenkins chưa chạy. GitLab CI chưa chạy."</code></pre>
<p>Grading the solution set (with the authoring machine's log and measurements):</p>
<div class="out">ĐẠT  A1 Jenkins: test hỏng thì build đỏ, không dùng agent any
ĐẠT  A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ
ĐẠT  B1 GitLab: test hỏng thì deploy không chạy (mô phỏng)
ĐẠT  B2 GitLab: cổng deploy và ảnh ghim phiên bản
ĐẠT  C1 Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log
ĐẠT  C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa
ĐẠT  D1 Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật
ĐẠT  D2 Câu nói con số khớp số đo thô
ĐẠT  E1 Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email
ĐẠT  E2 Bài nói: năm phần, tối đa 120 giây, trung thực
TỔNG 10/10</div>
<p>Does the grader catch "almost right" versions? <code>06-gan-dung</code> takes the solution, breaks exactly one thing each time and grades again:</p>
<div class="out">== needs: [] cho job build
CHƯA B1 GitLab: test hỏng thì deploy không chạy (mô phỏng) — unit hỏng mà deploy-prod vẫn: CHO BAM
TỔNG 9/10
== quên beforeInput
CHƯA A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ — chưa lọc nhánh main trước khi hỏi duyệt
TỔNG 9/10
== chốt chặn mọi tệp bị bỏ qua
CHƯA C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa — kho đã đúng mà chốt vẫn chặn
TỔNG 9/10
== câu số chỉ nói "gấp 4"
CHƯA D2 Câu nói con số khớp số đo thô — câu thiếu trung vị "trước" lấy từ do.json
TỔNG 9/10
== bài nói bỏ "Jenkins chưa chạy"
CHƯA E2 Bài nói: năm phần, tối đa 120 giây, trung thực — Jenkins chưa chạy xanh mà bài nói không nói rõ
TỔNG 9/10</div>
<p>Five small mistakes, each losing exactly one point. The first line is the one to remember: <code>needs: []</code> makes the build job wait for nobody, and the deploy button lights up again although the test is red.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>node mo-phong.mjs ban-giao/gitlab-ci.yml</code>; guess the table before looking.</li><li>The <code>ca</code> folder was built in the setup step (<code>./tao-ca.sh</code> has already run; to rebuild, <code>rm -rf ca</code> first). In <code>ca/repo</code>, find the rule line that swallowed the file and fix it. Then commit and clone again:
<pre><code class="language-bash"># from jgc-lab/b114, AFTER you have made your fix inside ca/repo
cd ca/repo
git add .gitignore src/data/phong.json
git -c user.name=lab -c user.email=lab@example.invalid commit -m "sua luat gitignore"
git clone . ../ws3
cd ../ws3
node ci/test.mjs
cd ../..</code></pre>
<p>If <code>git add</code> says "paths are ignored", the rule still swallows the file: keep fixing. If <code>ws3</code> is left over from an earlier try, delete <code>ca/ws3</code>. Output on the authoring machine after a correct fix:</p>
<div class="out">[main 93c2885] sua luat gitignore
 2 files changed, 2 insertions(+), 1 deletion(-)
 create mode 100644 src/data/phong.json
Cloning into '../ws3'...
done.
test OK: 3 phong</div></li><li>Write your own <code>kiem-bo-quen.sh</code> and run <code>shellcheck</code> on it.</li><li>Run <code>node do.mjs cua-toi</code>, then write <code>cau_noi_so</code> from your own numbers.</li><li>Grade with <code>node cham.mjs cua-toi</code>; fix until nothing fails, then say the two-minute talk aloud once.</li></ol><p><strong>Done when:</strong> the last line is <code>TỔNG 10/10</code>, a new clone prints <code>test OK: 3 phong</code>, and you can say why the check is useless when run on the agent. 15–20 minutes covers a first pass; writing the package for your own project takes longer.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Mock interview</span><span class="v">Practice in the real format, with an asker and a clock.</span></div><div class="kv"><span class="k">Quality gate</span><span class="v">The point where a pipeline stops if a condition is not met.</span></div><div class="kv"><span class="k">Clean clone</span><span class="v">A fresh copy from Git, holding only what was committed.</span></div><div class="kv"><span class="k">Ignored file</span><span class="v">A file matching a .gitignore rule, so Git does not track it unless you force-add it.</span></div><div class="kv"><span class="k">Evidence</span><span class="v">Logs, raw numbers and files others can open and check.</span></div><div class="kv"><span class="k">Median</span><span class="v">The middle number when the measurements are sorted.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">The list of grading criteria and the points for each.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>An interview package has four layers: code, evidence, claims, spoken words; an upper layer must not exceed the one below.</li><li>A gate must be tested with a failure: <code>allow_failure: true</code> or <code>needs: []</code> opens it very quietly.</li><li>In Jenkins, give the token to one stage only, do not let Groovy paste it into a command, and ask for approval after filtering the branch.</li><li>A clean <code>git status</code> does not mean all files are there; a clean clone is what the agent sees.</li><li>A number may be stated only with raw data, several runs, the same number of checks, and a clear statement of what was measured.</li><li>Write "not run" for what you have not done; the grader cannot tell that you invented something, but an interviewer's questions can.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, environment, input, when and beforeInput exactly as documented.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, rules, allow_failure, resource_group, interruptible.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Git — gitignore</span><span class="lc-sub">Pattern rules: what a leading slash changes.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-check-ignore" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Git — check-ignore</span><span class="lc-sub">Ask Git which rule line is ignoring a file.</span></span>
</a>
<a class="link-card" href="/roadmap/devops">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">The DevOps roadmap on this site</span><span class="lc-sub">See where this package sits on your learning path.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Lab và Mốc dự án 11</span>
<h2>Một hồ sơ phỏng vấn chỉ đứng vững khi từng câu trong đó có thứ để mở ra kiểm: tệp, log, số đo và giới hạn</h2>
<p class="lead">Ba ngày nữa phỏng vấn Intern DevOps. Bạn mở lại thư mục "chuẩn bị phỏng vấn" viết vội hôm trước: hai tệp pipeline, vài câu trả lời, một chuyện sự cố, một bài nói. Bộ chấm cho nó 0/10. Trong lab này bạn sửa nó lên 10/10, rồi dùng khuôn đó cho đề tài của chính mình.</p>
<p><strong>Cần có:</strong> Node 22 trở lên, <code>git</code>, <code>bash</code>, <code>shellcheck</code> (công cụ soát lỗi script shell). Windows thì làm trong WSL (Linux chạy bên trong Windows). Chấm điểm không cần Jenkins hay GitLab. Phần cuối cần lab đã dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">interview-prep 2.3 — Kể về thất bại và sự cố</a> và <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5 — .gitignore</a>: kể sự cố là nhận phần mình, sửa và phòng lại; <code>.gitignore</code> là danh sách thứ Git cố ý không theo dõi. Lab này không giảng lại. Nó bắt bạn biến hai ý đó thành một ca đỏ tự tái hiện và một chốt chạy được.</p></div>

<h3>Bối cảnh: thi thử trước ngày thi thật</h3>
<p><strong>Liên tưởng:</strong> diễn tập chữa cháy. Ai cũng "biết" lối thoát hiểm ở đâu cho tới khi chuông kêu và cửa bị khoá. Câu trả lời phỏng vấn cũng vậy: đọc thầm thì thấy ổn, bị hỏi "cho anh xem" mới biết cửa nào khoá.</p>
<p>Tình huống giả định: bạn nộp đơn thực tập ở một công ty outsourcing (làm phần mềm thuê cho khách). Thư mời ghi buổi phỏng vấn có ba phần: đọc một tệp pipeline lạ, kể một lần hỏng, và trình bày hồ sơ trong hai phút. Tuần đầu đi làm cũng gặp đúng ba việc đó: đọc pipeline của người khác, giải thích vì sao nó đỏ, báo lại cho người hướng dẫn.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhìn tận mắt</span><span class="lz-d">Chạy ba chương trình nhỏ: deploy khi test đỏ, ca đỏ trên máy sạch, đo một con số.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa hồ sơ</span><span class="lz-d">Năm tệp trong thư mục <code>cua-toi/</code>.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chấm bằng máy</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phỏng vấn thử</span><span class="lz-d">Một người hỏi "vì sao", bạn mở tệp ra trả lời.</span></div></div>

<h3>Bản đồ chương 11: bạn đang gom cái gì</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">11.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">Câu hỏi Jenkins</a></div><div class="lz-nsub">Câu trả lời bốn phần: đúng, vì sao, bằng chứng, giới hạn. Kể pipeline đỏ theo sáu chặng.</div></div></div><div class="lz-node"><span class="lz-badge">11.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">Câu hỏi GitLab CI</a></div><div class="lz-nsub">Lần theo đời một job: có mặt không, khi nào chạy, ai chạy, nhận gì, để lại gì.</div></div></div><div class="lz-node"><span class="lz-badge">11.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">Kể câu chuyện pipeline</a></div><div class="lz-nsub">Repo hồ sơ, trạng thái đúng mức, con số có số thô, phần nói hai phút.</div></div></div></div>
<p>Hồ sơ trong lab xếp thành bốn tầng. Tầng trên đứng được là nhờ tầng dưới:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">lời nói (bài hai phút, bốn câu trả lời)</span><span class="lz-v">Không được hứa nhiều hơn tầng dưới có.</span></div><div class="lz-layer"><span class="lz-k">khẳng định (trạng thái ba nền, câu con số)</span><span class="lz-v">Mỗi chữ "đã chạy", "nhanh hơn" phải trỏ tới một tệp.</span></div><div class="lz-layer"><span class="lz-k">bằng chứng (log ca đỏ, số đo thô)</span><span class="lz-v">Sinh ra từ lệnh chạy thật trên máy bạn.</span></div><div class="lz-layer"><span class="lz-k">mã (Jenkinsfile, gitlab-ci.yml, chốt)</span><span class="lz-v">Chỗ người phỏng vấn mở ra đọc từng dòng.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa năm tệp trong <code>cua-toi/</code>. Giữ nguyên tên tệp, tên stage <code>Test</code>, <code>Deploy</code>, tên ID credential <code>deploy-token</code> và tên các khoá trong YAML, vì bộ chấm tìm theo tên.</p>
<ol><li><code>Jenkinsfile</code>: không còn <code>agent any</code>; test hỏng thì build phải đỏ.</li><li>Cũng trong <code>Jenkinsfile</code>: chỉ stage <code>Deploy</code> nhận <code>deploy-token</code>; giá trị không được Groovy ghép vào dòng lệnh; dùng chỉ thị <code>input</code> (dừng chờ người duyệt) ở cấp stage, và chỉ hỏi duyệt khi đang ở nhánh <code>main</code>.</li><li><code>gitlab-ci.yml</code>: job test hỏng thì job deploy không chạy, cũng không hiện nút bấm.</li><li>Job deploy chỉ có trên nhánh mặc định, là nút bấm tay <em>chặn</em> pipeline, có <code>resource_group</code> (mỗi lúc một lượt deploy), không cho huỷ ngang; ảnh Docker ghi thẻ cụ thể.</li><li><code>phong-van.yaml</code>, phần <code>su_co</code>: kể ca đỏ do bạn tái hiện, đủ sáu chặng; <code>dong_loi</code> phải có thật trong tệp log.</li><li><code>kiem-bo-quen.sh</code>: chốt (script chặn) bắt được tệp mã bị <code>.gitignore</code> nuốt, và không chặn nhầm kho đã sửa đúng.</li><li><code>phong-van.yaml</code>, phần <code>tra_loi</code>: bốn câu, mỗi câu đủ <code>dung</code> (nói đúng), <code>vi_sao</code>, <code>bang_chung</code> (tên một tệp trong hồ sơ), <code>gioi_han</code>.</li><li><code>ho-so.yaml</code>, khoá <code>cau_noi_so</code>: câu về con số phải khớp <code>bang-chung/do.json</code>.</li><li><code>ho-so.yaml</code>, khoá <code>trang_thai</code>: ghi "đã chạy xanh" thì phải có log kèm mã commit; cả hồ sơ không có địa chỉ IP hay email.</li><li><code>ho-so.yaml</code>, khoá <code>bai_noi</code>: năm phần theo thứ tự, tổng không quá 120 giây, nền nào chưa chạy thì nói rõ "chưa chạy".</li></ol>

<h3>Mã khởi đầu</h3>
<p>Tạo thư mục <code>jgc-lab/b114</code>, thư mục con <code>ban-giao/</code>, rồi lưu các tệp dưới đây đúng tên.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b114/ban-giao
cd jgc-lab/b114
npm init -y
npm install js-yaml@4
# chép các tệp của mục này và bốn mục sau vào đúng chỗ, rồi:
chmod +x tao-ca.sh
cp -R ban-giao cua-toi
./tao-ca.sh cua-toi      # sinh cua-toi/bang-chung/build-do.log
node do.mjs cua-toi      # sinh cua-toi/bang-chung/do.json
node cham.mjs cua-toi</code></pre>
<div class="callout warn"><p><strong>Chuỗi trên là để bạn gõ; <code>npm init</code>, <code>npm install</code> không chạy trong bài (máy soạn không cài gói) — trên máy bạn, cần thấy:</strong> thư mục <code>node_modules</code> xuất hiện, hai tệp trong <code>cua-toi/bang-chung/</code> được tạo, và lần chấm đầu được 0 điểm. <strong>Đạt khi:</strong> dòng cuối là <code>TỔNG 0/10</code>.</p></div>
<p>Tệp <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = credentials('deploy-token')
  }
  stages {
    stage('Test') {
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE') {
          sh './ci/test.sh'
        }
      }
    }
    stage('Deploy') {
      steps {
        input message: 'Deploy?'
        sh "./ci/deploy.sh &#36;{DEPLOY_TOKEN}"
      }
    }
  }
}</code></pre>
<p>Tệp <code>ban-giao/gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]
default:
  image: node:latest
unit:
  stage: test
  allow_failure: true
  script:
    - ./ci/test.sh
build:
  stage: build
  script:
    - ./ci/build.sh
  artifacts:
    paths: [dist/]
deploy-prod:
  stage: deploy
  environment: production
  interruptible: true
  script:
    - ./ci/deploy.sh</code></pre>
<p>Tệp <code>ban-giao/kiem-bo-quen.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chốt trước khi push: có tệp nào bị bỏ quên không?
set -euo pipefail
if [ -n "$(git status --porcelain)" ]; then
  echo "CHAN: con tep chua commit"
  exit 1
fi
echo "OK: git status sach"</code></pre>
<p>Tệp <code>ban-giao/phong-van.yaml</code>:</p>
<pre><code class="language-yaml">su_co:
  nguon: du-an-that
  trieu_chung: "Pipeline bị đỏ."
  thu_hep: ""
  gia_thuyet: "Chắc do Jenkins."
  bang_chung: ""
  sua: "Chạy lại là xanh."
  phong: ""
  tep_log: bang-chung/build-do.log
  dong_loi: "lỗi gì đó"
tra_loi:
  controller_agent:
    dung: "Controller là máy chính, agent là máy phụ."
  stages_needs:
    dung: "needs làm cho nhanh hơn."
  cache_artifacts:
    dung: "Hai cái đều để lưu tệp."
  bi_mat_jenkins:
    dung: "Jenkins che bằng dấu sao nên an toàn."</code></pre>
<p>Tệp <code>ban-giao/ho-so.yaml</code> (địa chỉ IP trong đó thuộc dải dành riêng cho tài liệu, đóng vai IP máy chủ lỡ tay dán vào):</p>
<pre><code class="language-yaml">ghi_chu: "Máy deploy thử: 203.0.113.10"
trang_thai:
  GitHub Actions: { chay_xanh: true }
  Jenkins: { chay_xanh: true }
  GitLab CI: { chay_xanh: true }
cau_noi_so: "Em tối ưu pipeline nhanh hơn 3 lần."
bai_noi:
  - { phan: van_de, giay: 60, loi: "Em biết CI/CD, Jenkins, GitLab CI, Docker và Linux." }
  - { phan: duong_di, giay: 90, loi: "Cả ba nền đều chạy ổn và đều có duyệt trước khi deploy." }</code></pre>
<p>(Jenkinsfile và <code>.gitlab-ci.yml</code> không chạy trong bài, vì máy soạn không có Jenkins và GitLab Runner. Hai tệp YAML đã được đọc lại bằng js-yaml. <code>ci/test.sh</code>, <code>ci/build.sh</code>, <code>ci/deploy.sh</code> là tên script giả định.)</p>

<h3>Nhìn tận mắt 1: test hỏng mà deploy vẫn chạy</h3>
<p>Lưu <code>mo-phong.mjs</code> cạnh thư mục <code>ban-giao/</code>. Nó đọc chính tệp YAML của bạn và trả lời một câu: nếu job test đầu tiên hỏng thì sao?</p>
<pre><code class="language-javascript">// "Test đỏ thì job nào còn chạy?" Dùng: node mo-phong.mjs &lt;tệp gitlab-ci.yml&gt;
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const CHUNG = ['stages', 'default', 'variables', 'workflow', 'include'];
export function docCI(tep) {
  const ci = yaml.load(fs.readFileSync(tep, 'utf8'));
  const jobs = Object.entries(ci).filter(([k]) =&gt; !CHUNG.includes(k) &amp;&amp; !k.startsWith('.'));
  return { ...ci, jobs: Object.fromEntries(jobs) };
}
export function chayKhiDo(ci, hong) {
  const bac = (t) =&gt; ci.stages.indexOf(ci.jobs[t].stage);
  const ten = Object.keys(ci.jobs).sort((a, b) =&gt; bac(a) - bac(b));
  const kq = {};
  for (const t of ten) {
    const j = ci.jobs[t];
    const cho = j.needs ? j.needs.map((n) =&gt; n.job ?? n) : ten.filter((x) =&gt; bac(x) &lt; bac(t));
    const luonChay = j.when === 'always' || j.rules?.some((r) =&gt; r.when === 'always');
    const tay = j.when === 'manual' || j.rules?.some((r) =&gt; r.when === 'manual');
    if (!luonChay &amp;&amp; cho.some((x) =&gt; !['xanh', 'canh bao', 'CHO BAM'].includes(kq[x]))) kq[t] = 'bo qua';
    else if (tay) kq[t] = 'CHO BAM';
    else if (t === hong) kq[t] = j.allow_failure === true ? 'canh bao' : 'DO';
    else kq[t] = j.environment ? 'CHAY (deploy)' : 'xanh';
  }
  return kq;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)');
  const ci = docCI(process.argv[2]);
  const hong = Object.keys(ci.jobs).find((t) =&gt; ci.jobs[t].stage === 'test');
  console.log(&#96;Giả sử job "&#36;{hong}" hỏng:&#96;);
  for (const [t, v] of Object.entries(chayKhiDo(ci, hong))) console.log(&#96;  &#36;{t.padEnd(12)} &#36;{v}&#96;);
}</code></pre>
<p>Chạy <code>node mo-phong.mjs ban-giao/gitlab-ci.yml</code>. Output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)
Giả sử job "unit" hỏng:
  unit         canh bao
  build        xanh
  deploy-prod  CHAY (deploy)</div>
<p>Đọc bảng: <code>unit</code> hỏng nhưng chỉ thành "cảnh báo" (<code>canh bao</code>) vì có <code>allow_failure: true</code> (cho phép hỏng). Thế là <code>build</code> chạy, và <code>deploy-prod</code> chạy luôn, không ai bấm gì. Mô phỏng chỉ giữ luật <code>stages</code>, <code>needs</code>, <code>allow_failure</code>, <code>when</code>. Nó bỏ qua điều kiện <code>if</code> trong <code>rules</code>, runner và <code>include</code>.</p>

<h3>Nhìn tận mắt 2: xanh ở máy này, đỏ ở máy sạch</h3>
<p>Một ca đỏ rất hay gặp khi đi làm: người viết chạy thì xanh, agent (máy chạy build) thì đỏ. Lưu <code>tao-ca.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng ca "xanh ở máy này, đỏ ở máy sạch". Dùng: ./tao-ca.sh &lt;thư-mục-hồ-sơ&gt;
set -euo pipefail
ho_so="&#36;{1:?thieu thu muc ho so}"
if [ -e ca ]; then
  echo "DUNG: thu muc ca da ton tai (tu xoa roi chay lai)" &gt;&amp;2
  exit 1
fi
mkdir -p "$ho_so/bang-chung"
log="$(cd "$ho_so/bang-chung" &amp;&amp; pwd)/build-do.log"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
git init -q -b main ca/repo
cd ca/repo
mkdir -p ci src/data
printf '%s&#92;n' '# du lieu sinh ra khi chay' 'data/' 'node_modules/' &gt; .gitignore
echo '["A1","A2","B1"]' &gt; src/data/phong.json
cat &gt; ci/test.mjs &lt;&lt;'HET'
import fs from 'node:fs';
try {
  const ds = JSON.parse(fs.readFileSync('src/data/phong.json', 'utf8'));
  console.log(&#96;test OK: &#36;{ds.length} phong&#96;);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
HET
git add .
git -c user.name=lab -c user.email=lab@example.invalid commit -qm 'them danh sach phong'
echo '== may cua nguoi viet'
node ci/test.mjs
echo "git status: $(git status --porcelain | wc -l | tr -d ' ') dong"
git clone -q . ../ws
cd ../ws
echo '== ban clone sach (dong vai agent)'
ma=0
node ci/test.mjs &gt; ../ra.txt 2&gt;&amp;1 || ma=$?
{
  echo "commit $(git rev-parse --short HEAD)"
  cat ../ra.txt
  echo "exit=$ma"
} | tee "$log"</code></pre>
<p>Lệnh <code>./tao-ca.sh cua-toi</code> <strong>đã chạy ở bước chuẩn bị</strong>, nên không cần gọi lại: thư mục <code>ca</code> và tệp log đã có sẵn (xem lại bằng <code>cat cua-toi/bang-chung/build-do.log</code>). Gọi lần nữa sẽ nhận <code>DUNG: thu muc ca da ton tai</code> và mã thoát 1. Muốn dựng lại thì xoá thư mục <code>ca</code> trước: <code>rm -rf ca</code> rồi <code>./tao-ca.sh cua-toi</code> (mọi thứ bạn đã sửa trong <code>ca/repo</code> sẽ mất). Output một lần chạy trên máy soạn (mã commit của bạn sẽ khác):</p>
<div class="out">== may cua nguoi viet
test OK: 3 phong
git status: 0 dong
== ban clone sach (dong vai agent)
commit f1bfac2
ENOENT: no such file or directory, open 'src/data/phong.json'
exit=1</div>
<p><code>git status</code> in 0 dòng, tức Git báo "sạch". Vậy mà bản clone mới (bản sao lấy từ Git) thiếu một tệp. <code>ENOENT</code> nghĩa là "không có tệp hay thư mục đó". Việc của bạn: tìm ra vì sao, sửa trong <code>ca/repo</code>, rồi viết chốt. Đừng đọc lời giải vội.</p>
<p>Bản clone trên cùng máy chỉ đóng vai agent. Nó không phải agent Jenkins hay runner GitLab thật.</p>

<h3>Nhìn tận mắt 3: đo trước, nói sau</h3>
<p>Lưu <code>do.mjs</code>. Nó bật một máy chủ giả trên <code>127.0.0.1</code>, mỗi đường dẫn cố ý trễ 60 mili giây, rồi đo hai cách kiểm khói (smoke test: gọi vài đường dẫn cốt lõi xem còn sống): lần lượt và cùng lúc.</p>
<pre><code class="language-javascript">// Đo thật: kiểm khói 4 đường dẫn lần lượt so với cùng lúc.
// Máy chủ GIẢ, mỗi đường dẫn cố ý trễ 60 ms. Dùng: node do.mjs &lt;thư-mục-hồ-sơ&gt;
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const noi = path.join(process.argv[2] ?? '.', 'bang-chung');
const PORT = Number(process.env.PORT ?? 20443);
const DUONG = ['/health', '/api/phong', '/api/thiet-bi', '/api/lich'];
const app = http.createServer((req, res) =&gt; setTimeout(() =&gt; res.end('ok'), 60));
const goi = async (u) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{u}&#96;)).status === 200;
const CACH = {
  truoc: async () =&gt; {
    const kq = [];
    for (const u of DUONG) kq.push(await goi(u));
    return kq;
  },
  sau: () =&gt; Promise.all(DUONG.map(goi)),
};
const so = { truoc: { ms: [], kiem: 0 }, sau: { ms: [], kiem: 0 } };
try {
  await new Promise((ok, loi) =&gt; app.once('error', loi).listen(PORT, '127.0.0.1', ok));
  await CACH.truoc(); // lượt làm nóng, không tính
  for (let lan = 0; lan &lt; 7; lan++) {
    for (const [ten, chay] of Object.entries(CACH)) {
      const t0 = performance.now();
      const kq = await chay();
      so[ten].ms.push(Math.round(performance.now() - t0));
      so[ten].kiem = kq.filter(Boolean).length;
    }
  }
} finally {
  app.closeAllConnections();
  app.close();
}
fs.mkdirSync(noi, { recursive: true });
fs.writeFileSync(path.join(noi, 'do.json'), JSON.stringify(so) + '&#92;n');
for (const [ten, { ms, kiem }] of Object.entries(so)) {
  const giua = [...ms].sort((a, b) =&gt; a - b)[3];
  console.log(&#96;&#36;{ten.padEnd(5)} phép kiểm đạt: &#36;{kiem} | từng lần (ms): &#36;{ms.join(' ')} | trung vị: &#36;{giua} ms&#96;);
}</code></pre>
<p>Chạy <code>node do.mjs cua-toi</code>. Một lần chạy, đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác:</p>
<div class="out">truoc phép kiểm đạt: 4 | từng lần (ms): 256 255 263 264 274 255 253 | trung vị: 256 ms
sau   phép kiểm đạt: 4 | từng lần (ms): 64 65 63 69 67 63 64 | trung vị: 64 ms</div>
<p>Con số này chỉ nói về <em>máy chủ giả có độ trễ do chính ta đặt</em>. Nó dùng để tập cách nói một con số. Nó không phải thời gian pipeline của bạn, và câu bạn viết phải nói rõ điều đó.</p>
<p>Nếu cổng 20443 đang bận, đặt cổng khác: <code>PORT=20444 node do.mjs cua-toi</code>.</p>

<h3>Chấm điểm bản nháp</h3>
<p>Lưu <code>cham.mjs</code> cạnh <code>mo-phong.mjs</code>. Bộ chấm đọc chữ trong Jenkinsfile (nó không hiểu Groovy), đọc YAML, và <em>chạy thật</em> chốt của bạn trên hai kho Git tạm.</p>
<pre><code class="language-javascript">// Bộ chấm lab chương 11. Dùng: node cham.mjs &lt;thư-mục-hồ-sơ&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { docCI, chayKhiDo } from './mo-phong.mjs';

const goc = path.resolve(process.argv[2] ?? 'cua-toi');
const co = (t) =&gt; Boolean(t) &amp;&amp; fs.existsSync(path.join(goc, t)) &amp;&amp; fs.statSync(path.join(goc, t)).isFile();
const doc = (t) =&gt; fs.readFileSync(path.join(goc, t), 'utf8').normalize('NFC');
const dai = (s, n) =&gt; typeof s === 'string' &amp;&amp; s.trim().length &gt;= n;
let diem = 0;
function cham(ma, ten, kiem) {
  let loi;
  try { loi = kiem(); } catch (e) { loi = &#96;không đọc được (&#36;{e.code ?? e.name})&#96;; }
  if (!loi) diem++;
  console.log(&#96;&#36;{loi ? 'CHƯA' : 'ĐẠT '} &#36;{ma} &#36;{ten}&#36;{loi ? ' — ' + loi : ''}&#96;);
}

// Cắt khối { … } bắt đầu ngay sau chuỗi mở đầu (đếm ngoặc, không hiểu Groovy)
function khoi(s, mo) {
  const i = s.indexOf(mo);
  if (i &lt; 0) return '';
  let sau = 0;
  for (let k = s.indexOf('{', i); k &gt;= 0 &amp;&amp; k &lt; s.length; k++) {
    if (s[k] === '{') sau++;
    if (s[k] === '}' &amp;&amp; --sau === 0) return s.slice(i, k + 1);
  }
  return '';
}
const jf = () =&gt; doc('Jenkinsfile').replace(/^&#92;s*&#92;/&#92;/.*$/gm, '');

cham('A1', 'Jenkins: test hỏng thì build đỏ, không dùng agent any', () =&gt; {
  const s = jf();
  if (/&#92;bagent&#92;s+any&#92;b/.test(s)) return 'còn agent any';
  if (/buildResult:&#92;s*'SUCCESS'|&#92;|&#92;|&#92;s*true|returnStatus:&#92;s*true/.test(s)) return 'lỗi của test đang bị nuốt';
  if (!khoi(s, "stage('Test')").includes('ci/test.sh')) return "stage Test không chạy ci/test.sh";
});
cham('A2', 'Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ', () =&gt; {
  const s = jf();
  const deploy = khoi(s, "stage('Deploy')");
  if (!deploy) return "không thấy stage('Deploy')";
  if (s.replace(deploy, '').includes('deploy-token')) return 'token lộ ra ngoài stage Deploy';
  if (!deploy.includes('deploy-token')) return 'stage Deploy không lấy token';
  if (/sh&#92;s+"[^"]*&#92;$&#92;{?&#92;w*(TOKEN|KEY|PASS)/.test(deploy)) return 'Groovy nội suy bí mật vào lệnh (nháy kép)';
  if (!/&#92;binput&#92;s*&#92;{/.test(deploy)) return 'chưa dùng chỉ thị input ở cấp stage';
  if (!/beforeInput&#92;s+true/.test(deploy) || !/branch&#92;s+'main'/.test(deploy)) return 'chưa lọc nhánh main trước khi hỏi duyệt';
});
cham('B1', 'GitLab: test hỏng thì deploy không chạy (mô phỏng)', () =&gt; {
  const ci = docCI(path.join(goc, 'gitlab-ci.yml'));
  const test = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].stage === 'test');
  const dep = Object.keys(ci.jobs).filter((t) =&gt; ci.jobs[t].environment);
  if (!test.length || !dep.length) return 'cần ít nhất một job test và một job có environment';
  for (const t of test) for (const d of dep) {
    const kq = chayKhiDo(ci, t)[d];
    if (kq !== 'bo qua') return &#96;&#36;{t} hỏng mà &#36;{d} vẫn: &#36;{kq}&#96;;
  }
});
cham('B2', 'GitLab: cổng deploy và ảnh ghim phiên bản', () =&gt; {
  const ci = docCI(path.join(goc, 'gitlab-ci.yml'));
  const anh = [ci.default?.image, ...Object.values(ci.jobs).map((j) =&gt; j.image)].filter(Boolean);
  if (anh.some((a) =&gt; /:latest$|^[^:@]+$/.test(a.name ?? a))) return 'còn ảnh latest hoặc không ghi thẻ';
  for (const [t, j] of Object.entries(ci.jobs).filter(([, j]) =&gt; j.environment)) {
    const luat = (j.rules ?? []).filter((r) =&gt; r.when !== 'never');
    if (!luat.length || !luat.every((r) =&gt; /&#92;$CI_DEFAULT_BRANCH|"main"/.test(r.if ?? ''))) return &#96;&#36;{t}: chưa giới hạn nhánh chính&#96;;
    if (!luat.every((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false)) return &#96;&#36;{t}: chưa có nút bấm CHẶN pipeline&#96;;
    if (!j.resource_group) return &#96;&#36;{t}: thiếu resource_group&#96;;
    if (j.interruptible === true) return &#96;&#36;{t}: deploy đang cho huỷ ngang&#96;;
  }
});

const pv = () =&gt; yaml.load(doc('phong-van.yaml'));
cham('C1', 'Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log', () =&gt; {
  const s = pv().su_co;
  const thieu = ['trieu_chung', 'thu_hep', 'gia_thuyet', 'bang_chung', 'sua', 'phong'].filter((k) =&gt; !dai(s[k], 30));
  if (thieu.length) return &#96;chặng còn trống hoặc quá sơ sài: &#36;{thieu.join(', ')}&#96;;
  if (!['lab', 'du-an-that'].includes(s.nguon)) return 'ghi nguon: lab hoặc du-an-that';
  if (!co(s.tep_log)) return &#96;không có tệp log &#36;{s.tep_log}&#96;;
  if (!dai(s.dong_loi, 15) || !doc(s.tep_log).includes(s.dong_loi)) return 'dong_loi không nằm trong log';
});
cham('C2', 'Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa', () =&gt; {
  const chot = path.join(goc, 'kiem-bo-quen.sh');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'cham-'));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  const thu = (luat) =&gt; {
    const kho = fs.mkdtempSync(path.join(tam, 'kho-'));
    const ghi = (t, nd) =&gt; {
      fs.mkdirSync(path.dirname(path.join(kho, t)), { recursive: true });
      fs.writeFileSync(path.join(kho, t), nd);
    };
    const git = (...a) =&gt; spawnSync('git', ['-c', 'user.name=cham', '-c', 'user.email=cham@example.invalid', ...a], { cwd: kho, env });
    ghi('.gitignore', luat);
    ghi('src/data/phong.json', '[]');
    ghi('data/tam.db', 'du lieu chay');
    git('init', '-q');
    git('add', '.');
    git('commit', '-qm', 'x');
    return spawnSync('bash', [chot], { cwd: kho, env, timeout: 5000 }).status;
  };
  try {
    if (!fs.existsSync(chot)) return 'thiếu kiem-bo-quen.sh';
    if (thu('data/&#92;n') === 0) return 'tệp trong src/ bị nuốt mà chốt vẫn cho qua';
    if (thu('/data/&#92;n') !== 0) return 'kho đã đúng mà chốt vẫn chặn';
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
});

cham('D1', 'Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật', () =&gt; {
  const ds = pv().tra_loi;
  for (const cau of ['controller_agent', 'stages_needs', 'cache_artifacts', 'bi_mat_jenkins']) {
    const a = ds[cau] ?? {};
    const thieu = ['dung', 'vi_sao', 'gioi_han'].filter((k) =&gt; !dai(a[k], 30));
    if (thieu.length) return &#96;&#36;{cau}: thiếu &#36;{thieu.join(', ')}&#96;;
    if (!co(a.bang_chung)) return &#96;&#36;{cau}: bang_chung phải là một tệp trong hồ sơ&#96;;
  }
});
const hs = () =&gt; yaml.load(doc('ho-so.yaml'));
cham('D2', 'Câu nói con số khớp số đo thô', () =&gt; {
  const { truoc, sau } = JSON.parse(doc('bang-chung/do.json'));
  const cau = hs().cau_noi_so.normalize('NFC');
  const giua = (a) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.floor(a.length / 2)];
  const duocNoi = truoc.kiem === sau.kiem &amp;&amp; Math.min(truoc.ms.length, sau.ms.length) &gt;= 5
    &amp;&amp; Math.max(...sau.ms) &lt; Math.min(...truoc.ms);
  if (!duocNoi) return /chưa kết luận/.test(cau) &amp;&amp; !/nhanh hơn/.test(cau) ? undefined : 'số đo chưa đủ để kết luận, câu phải nói "chưa kết luận"';
  for (const [can, ten] of [[&#96;&#36;{giua(truoc.ms)} ms&#96;, 'trung vị "trước"'], [&#96;&#36;{giua(sau.ms)} ms&#96;, 'trung vị "sau"'],
    [&#96;&#36;{sau.ms.length} lần&#96;, 'số lần đo'], [&#96;&#36;{sau.kiem} phép kiểm&#96;, 'số phép kiểm']])
    if (!cau.includes(can)) return &#96;câu thiếu &#36;{ten} lấy từ do.json&#96;;
});
cham('E1', 'Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email', () =&gt; {
  for (const [ten, t] of Object.entries(hs().trang_thai)) {
    if (t.chay_xanh &amp;&amp; !(co(t.bang_chung) &amp;&amp; /commit [0-9a-f]{7,}/.test(doc(t.bang_chung))))
      return &#96;&#36;{ten}: ghi đã chạy mà không có log kèm mã commit&#96;;
  }
  for (const t of fs.readdirSync(goc, { recursive: true }).filter(co)) {
    const s = doc(t);
    const ip = (s.match(/&#92;b(?:&#92;d{1,3}&#92;.){3}&#92;d{1,3}&#92;b/g) ?? []).filter((x) =&gt; x !== '127.0.0.1');
    if (ip.length || /[&#92;w.+-]+@[&#92;w-]+&#92;.(com|vn|net|org|edu)&#92;b/i.test(s)) return &#96;&#36;{t}: có địa chỉ IP hoặc email&#96;;
  }
});
cham('E2', 'Bài nói: năm phần, tối đa 120 giây, trung thực', () =&gt; {
  const { bai_noi: bai, trang_thai } = hs();
  const dung = ['van_de', 'duong_di', 'quyet_dinh', 'lan_hong', 'so_va_gioi_han'];
  if (bai.map((p) =&gt; p.phan).join() !== dung.join()) return &#96;cần đúng năm phần theo thứ tự: &#36;{dung.join(', ')}&#96;;
  const tong = bai.reduce((s, p) =&gt; s + p.giay, 0);
  if (!(tong &lt;= 120)) return &#96;tổng &#36;{tong} giây&#96;;
  const voi = bai.find((p) =&gt; p.loi.trim().split(/&#92;s+/).length &gt; p.giay * 3);
  if (voi) return &#96;phần &#36;{voi.phan}: quá 3 tiếng mỗi giây&#96;;
  const cau = bai.map((p) =&gt; p.loi).join(' ').normalize('NFC').split(/[.!?]&#92;s+|[.!?]$/);
  for (const [ten, t] of Object.entries(trang_thai))
    if (!t.chay_xanh &amp;&amp; !cau.some((c) =&gt; c.includes(ten) &amp;&amp; c.includes('chưa chạy')))
      return &#96;&#36;{ten} chưa chạy xanh mà bài nói không nói rõ&#96;;
});
console.log(&#96;TỔNG &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Chạy <code>node cham.mjs cua-toi</code> khi chưa sửa gì. Output trên máy soạn:</p>
<div class="out">CHƯA A1 Jenkins: test hỏng thì build đỏ, không dùng agent any — còn agent any
CHƯA A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ — token lộ ra ngoài stage Deploy
CHƯA B1 GitLab: test hỏng thì deploy không chạy (mô phỏng) — unit hỏng mà deploy-prod vẫn: CHAY (deploy)
CHƯA B2 GitLab: cổng deploy và ảnh ghim phiên bản — còn ảnh latest hoặc không ghi thẻ
CHƯA C1 Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log — chặng còn trống hoặc quá sơ sài: trieu_chung, thu_hep, gia_thuyet, bang_chung, sua, phong
CHƯA C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa — tệp trong src/ bị nuốt mà chốt vẫn cho qua
CHƯA D1 Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật — controller_agent: thiếu vi_sao, gioi_han
CHƯA D2 Câu nói con số khớp số đo thô — câu thiếu trung vị "trước" lấy từ do.json
CHƯA E1 Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email — GitHub Actions: ghi đã chạy mà không có log kèm mã commit
CHƯA E2 Bài nói: năm phần, tối đa 120 giây, trung thực — cần đúng năm phần theo thứ tự: van_de, duong_di, quyet_dinh, lan_hong, so_va_gioi_han
TỔNG 0/10</div>
<p>Mỗi tiêu chí chỉ in lý do đầu tiên nó gặp. Sửa xong một lỗi, dòng đó có thể hiện lỗi kế tiếp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "git status sạch" nghĩa là mọi tệp đã vào Git.</strong> <code>git status</code> mặc định không liệt kê tệp bị <code>.gitignore</code> bỏ qua, nên nó im lặng đúng ở chỗ nguy hiểm. Chốt trong <code>ban-giao</code> dựa vào nó và cho kho hỏng đi qua. Cách tránh: hỏi thẳng Git xem nó đang <em>bỏ qua</em> gì trong các thư mục mã, và luôn thử trên một bản clone sạch trước khi tin.</p></div>

<h3>Rubric chấm (tổng 10)</h3>
<table><thead><tr><th>Mã</th><th>Tiêu chí</th><th>Điểm</th><th>Bài gốc</th></tr></thead><tbody><tr><td>A1</td><td>Jenkins: test hỏng thì build đỏ, không <code>agent any</code></td><td>1</td><td>11.1</td></tr><tr><td>A2</td><td>Jenkins: token đúng chỗ, duyệt đúng chỗ</td><td>1</td><td>11.1</td></tr><tr><td>B1</td><td>GitLab: test hỏng thì không deploy</td><td>1</td><td>11.2</td></tr><tr><td>B2</td><td>GitLab: cổng deploy, ảnh ghim thẻ</td><td>1</td><td>11.2</td></tr><tr><td>C1</td><td>Chuyện đỏ đủ sáu chặng, khớp log</td><td>1</td><td>11.1</td></tr><tr><td>C2</td><td>Chốt chặn đúng, cho qua đúng</td><td>1</td><td>11.1</td></tr><tr><td>D1</td><td>Bốn câu trả lời đủ bốn phần</td><td>1</td><td>11.1, 11.2</td></tr><tr><td>D2</td><td>Câu con số khớp số thô</td><td>1</td><td>11.3</td></tr><tr><td>E1</td><td>Trạng thái có bằng chứng, không lộ IP/email</td><td>1</td><td>11.3</td></tr><tr><td>E2</td><td>Bài hai phút đủ phần và trung thực</td><td>1</td><td>11.3</td></tr></tbody></table>
<p>Từ 8 điểm là hồ sơ dùng được để tập. Nhưng ba tiêu chí A2, B1 và E1 nên đạt bằng mọi giá: đó là chỗ liên quan tới bí mật, production và sự trung thực.</p>

<h3>Gợi ý theo ba bậc</h3>
<p>Kẹt ở đâu đọc đúng dòng đó, hết bậc 1 mới sang bậc 2.</p>
<table><thead><tr><th>Phần</th><th>Bậc 1: hướng nghĩ</th><th>Bậc 2: công cụ</th><th>Bậc 3: gần lời giải</th></tr></thead><tbody><tr><td>A</td><td>Mã thoát của test đi đâu? Ai cầm token, từ lúc nào?</td><td><code>agent none</code> ở đầu, mỗi stage một <code>label</code>; <code>environment</code> và <code>input</code> đặt được ở cấp stage.</td><td>Theo tài liệu, <code>input</code> được hỏi <em>trước</em> khi xét <code>when</code>, trừ khi có <code>beforeInput true</code>.</td></tr><tr><td>B</td><td>Từ deploy lần ngược mũi tên: có gặp test không?</td><td><code>needs</code> nối deploy → build → test; bỏ <code>allow_failure</code> ở test.</td><td><code>rules</code> với <code>$CI_DEFAULT_BRANCH</code>, <code>when: manual</code>, <code>allow_failure: false</code>.</td></tr><tr><td>C</td><td>Cái gì có trên đĩa mà không có trong Git?</td><td><code>git check-ignore -v &lt;tệp&gt;</code> chỉ ra dòng luật nào nuốt tệp.</td><td><code>git ls-files --others --ignored --exclude-standard</code>, chỉ nhìn các thư mục mã.</td></tr><tr><td>D</td><td>"Cho anh xem" thì bạn mở tệp nào?</td><td>Đọc lý do bộ chấm in ra; chép số từ <code>do.json</code> của <em>bạn</em>.</td><td>Câu số có: trung vị trước, trung vị sau (viết dạng "N ms"), "N lần", "N phép kiểm".</td></tr><tr><td>E</td><td>Chữ nào trong hồ sơ bạn không chứng minh được?</td><td>Đổi <code>chay_xanh</code> thành <code>false</code> nếu chưa có log.</td><td>Mỗi nền chưa chạy cần một câu chứa đúng tên nền và hai chữ "chưa chạy".</td></tr></tbody></table>
<p><strong>Nghĩa các khoá YAML:</strong> <code>su_co</code> (sự cố), <code>trieu_chung</code> (triệu chứng), <code>thu_hep</code> (thu hẹp), <code>gia_thuyet</code> (giả thuyết), <code>sua</code> (sửa), <code>phong</code> (phòng tái phát), <code>nguon</code> (nguồn: <code>lab</code> hoặc <code>du-an-that</code>, tức dự án thật), <code>giay</code> (giây), <code>loi</code> (lời nói), <code>phan</code> (phần).</p>

<h3>Những gì bộ chấm không nhìn thấy</h3>
<table><thead><tr><th>Điểm mù</th><th>Vì sao</th><th>Tự kiểm bằng cách</th></tr></thead><tbody><tr><td>Câu trả lời đúng hay sai</td><td>Máy chỉ đếm độ dài và xem tệp có tồn tại.</td><td>Đưa bạn học đọc và hỏi "vì sao" ba lần.</td></tr><tr><td>Log bằng chứng là thật</td><td>Một tệp gõ tay có chữ <code>commit</code> cũng qua.</td><td>Chỉ lưu log do lệnh sinh ra; mở được lượt chạy gốc.</td></tr><tr><td>Jenkinsfile chạy được</td><td>Bộ chấm chỉ dò chữ.</td><td>Chạy trên Jenkins của lab.</td></tr><tr><td>Build treo giữ máy</td><td>Không tiêu chí nào đòi <code>timeout</code>.</td><td>Tự thêm <code>timeout</code> và giải thích nó tính cả lúc chờ duyệt hay không.</td></tr><tr><td>Chốt chặn nhầm</td><td>Chỉ thử hai kho. Tệp rác như <code>.DS_Store</code> trong <code>src/</code> cũng bị chốt lời giải chặn nếu bạn đã cho Git bỏ qua nó.</td><td>Chạy chốt trên repo thật của bạn vài lần.</td></tr><tr><td>Tốc độ nói thật</td><td>Luật "tối đa 3 tiếng mỗi giây" là bài tự đặt.</td><td>Bấm giờ bằng điện thoại.</td></tr></tbody></table>

<h3>Phỏng vấn thử 20 phút</h3>
<p>Máy chấm xong thì tới người chấm. Rủ một bạn cùng nhóm SWP391 làm người phỏng vấn. Chia giờ như sau (gợi ý, không phải chuẩn của công ty nào):</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2 phút</span><span class="lz-t">Bài nói</span><span class="lz-d">Đọc phần <code>bai_noi</code> mà không nhìn tệp. Bạn kia bấm giờ.</span></div><div class="lz-step"><span class="lz-k">6 phút</span><span class="lz-t">Đọc tệp lạ</span><span class="lz-d">Bạn kia đưa <code>ban-giao/Jenkinsfile</code>, bạn nói to từng điểm theo thứ tự nguy hiểm. Đáp án đối chiếu nằm ở mục Lời giải.</span></div><div class="lz-step"><span class="lz-k">6 phút</span><span class="lz-t">Chuyện đỏ</span><span class="lz-d">Kể sáu chặng. Bạn kia ngắt lời hỏi "sao em biết?".</span></div><div class="lz-step"><span class="lz-k">6 phút</span><span class="lz-t">Hỏi xoáy</span><span class="lz-d">"Cho anh xem" ở mỗi câu. Ghi lại câu bạn không mở được tệp nào.</span></div></div>
<p>Nếu không biết, hãy nói "em chưa làm phần này, em sẽ kiểm bằng cách…". Phỏng vấn thử phần hành vi đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-3-5-lab-mock-hanh-vi">interview-prep 3.5</a>.</p>

<h3>Đưa lên Jenkins và GitLab của bạn</h3>
<p>Mô phỏng chưa phải bằng chứng cho câu "đã chạy". Làm trên nhánh thử <code>thu-11-4</code> trong repo <code>labflow</code> của bài 0.1. Hai tệp lời giải gọi <code>ci/build.sh</code> và <code>ci/deploy.sh</code> chưa có trong repo mẫu, nên tạo hai script giả. Phải đưa lên <strong>cả hai</strong> tệp pipeline: nếu chỉ chép <code>.gitlab-ci.yml</code>, nhánh mới vẫn mang <code>Jenkinsfile</code> của lab 0.1 (stage <code>Test</code> và <code>Smoke</code>). Bản cũ đó cũng in "co y lam do" và cũng FAILURE, nên bạn dễ tưởng đã đạt trong khi tệp của mình chưa hề chạy.</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-11-4
printf '#!/usr/bin/env bash&#92;nmkdir -p dist&#92;necho "build gia" &gt; dist/ghi-chu.txt&#92;n' &gt; ci/build.sh
printf '#!/usr/bin/env bash&#92;necho "deploy gia, khong dung may nao"&#92;n' &gt; ci/deploy.sh
printf '#!/usr/bin/env bash&#92;necho "co y lam do"&#92;nexit 1&#92;n' &gt; ci/test.sh
cp ../b114/cua-toi/gitlab-ci.yml .gitlab-ci.yml
# mở .gitlab-ci.yml, thêm vào mục default dòng:  tags: [jgc-lab]
# Jenkinsfile mới: thiếu dòng cp này thì Jenkins vẫn chạy bản của lab 0.1
cp ../b114/cua-toi/Jenkinsfile Jenkinsfile
git add ci .gitlab-ci.yml
git add Jenkinsfile
git update-index --chmod=+x ci/build.sh ci/deploy.sh ci/test.sh
git commit -m "thu 11.4: co y lam test do"
git push -u origin thu-11-4</code></pre>
<p>Máy soạn đã chạy khối lệnh này với "remote" là một kho Git trống ngay trên đĩa (bỏ qua bước sửa tay dòng <code>tags</code>). Phép chạy đó chỉ kiểm phần Git, không kiểm Jenkins hay GitLab:</p>
<div class="out">== chay lenh-that.sh voi remote la kho bare cuc bo (khong co Jenkins, GitLab)
exit=0
== tep trong commit vua day
.gitlab-ci.yml
Jenkinsfile
ci/build.sh
ci/deploy.sh
ci/test.sh
so dong stage('Smoke') trong Jenkinsfile tren nhanh: 0</div>

<h4>Trước khi nhìn log: phép thử này chứng minh được gì</h4>
<p>Nhánh <code>thu-11-4</code> không phải <code>main</code>. Vì vậy deploy <em>không bao giờ</em> chạy ở đây, dù test xanh hay đỏ:</p>
<table><thead><tr><th>Trên nhánh <code>thu-11-4</code></th><th>Nếu test xanh</th><th>Nếu test đỏ</th></tr></thead><tbody><tr><td>GitLab <code>unit</code></td><td>xanh</td><td><strong>đỏ</strong></td></tr><tr><td>GitLab <code>build</code></td><td>chạy</td><td><strong>không chạy</strong></td></tr><tr><td>GitLab <code>deploy-prod</code></td><td>không tồn tại (<code>rules</code>)</td><td>không tồn tại (<code>rules</code>)</td></tr><tr><td>Jenkins kết quả build</td><td>SUCCESS</td><td><strong>FAILURE</strong></td></tr><tr><td>Jenkins stage <code>Deploy</code></td><td>bị bỏ qua (<code>when branch 'main'</code>)</td><td>bị bỏ qua</td></tr></tbody></table>
<p>Cột nào khác nhau thì phép thử mới nói được điều gì. Hai dòng deploy giống nhau ở cả hai cột, nên phép thử này <strong>chỉ chứng minh</strong>: test đỏ làm job và build đỏ, và trên GitLab job <code>build</code> không chạy. <strong>Không được</strong> dùng log này làm bằng chứng rằng "cổng deploy đã chặn". Console của Jenkins có thể ghi lý do bỏ qua là có lỗi trước đó, nhưng trên nhánh này <code>Deploy</code> đằng nào cũng không chạy. Giống như thử khoá cửa bằng cách đẩy một cánh cửa đã bị xây tường phía sau: không vào được, mà chẳng biết khoá có tốt không.</p>
<p>Muốn thử chính cổng deploy thì cần một project nháp riêng, nơi <code>main</code> là nhánh được thử và <code>deploy.sh</code> là script giả, rồi so hai lượt: test xanh (GitLab phải hiện nút bấm, Jenkins phải hỏi duyệt) và test đỏ (không có cả hai). Bài không chạy phép thử này; runner và job cũng phải được cấu hình cho project nháp đó.</p>

<div class="callout warn"><p><strong>GitLab — chưa chạy trong bài (máy soạn không có GitLab Runner); trên máy bạn, cần thấy:</strong> pipeline của nhánh <code>thu-11-4</code> có job <code>unit</code> đỏ, log in "co y lam do"; <code>build</code> không chạy; không có <code>deploy-prod</code> vì đây không phải nhánh mặc định. <strong>Đạt khi:</strong> bạn lưu log job <code>unit</code> kèm mã commit vào <code>cua-toi/bang-chung/</code> và nói được: <code>build</code> không chạy vì test đỏ, còn <code>deploy-prod</code> vắng mặt vì tên nhánh.</p></div>

<h4>Jenkins: tạo một job Multibranch Pipeline</h4>
<p>Điều kiện <code>branch 'main'</code> chỉ có tác dụng trong job <strong>Multibranch Pipeline</strong> (Jenkins quét repo và tự tạo một job con cho mỗi nhánh). Job Pipeline thường như <code>labflow-test</code> của bài 0.1 không có tên nhánh để so, nên <code>Deploy</code> sẽ không bao giờ thoả, kể cả trên <code>main</code>. Các bước:</p>
<ol><li><strong>New Item</strong> → đặt tên <code>labflow-mb</code> → chọn <strong>Multibranch Pipeline</strong> → OK.</li><li><strong>Branch Sources</strong> → Add source → <strong>Git</strong>.</li><li>Project Repository: <code>https://gitlab.com/TEN_CUA_BAN/labflow.git</code> (thay bằng namespace của bạn). Credentials: <code>gitlab-labflow-read</code>, đã tạo ở bài 0.1.</li><li>Build Configuration để mặc định: "by Jenkinsfile", Script Path <code>Jenkinsfile</code>. Bấm Save.</li><li>Bấm <strong>Scan Multibranch Pipeline Now</strong> (nếu lưu xong Jenkins chưa tự quét), rồi mở nhánh <code>thu-11-4</code> và xem Console Output của build đầu. Chưa có build thì bấm Build Now.</li></ol>
<p>Lần quét cũng thấy <code>main</code> và build nó bằng <code>Jenkinsfile</code> cũ của lab 0.1; đó không phải kết quả bạn đang xét. Agent của lab 0.1 mang label <code>linux</code>, đủ cho phép thử này. Label <code>deploy</code> và credential <code>deploy-token</code> (loại Secret text, giá trị giả) chỉ cần khi stage <code>Deploy</code> thật sự chạy trên <code>main</code>.</p>
<div class="callout warn"><p><strong>Jenkins — chưa chạy trong bài (máy soạn không có Jenkins); trên máy bạn, cần thấy:</strong> stage <code>Test</code> đỏ, cả build đỏ, stage <code>Deploy</code> bị bỏ qua, và <em>không có</em> stage <code>Smoke</code>. <strong>Đạt khi:</strong> Console Output của nhánh <code>thu-11-4</code> có dòng "co y lam do", cho thấy stage <code>Deploy</code> bị bỏ qua, không có stage <code>Smoke</code> nào (có <code>Smoke</code> tức là Jenkins đang chạy tệp cũ), và kết quả là FAILURE. Đây là bằng chứng "test đỏ làm build đỏ", không phải bằng chứng "cổng deploy đã chặn". Xong thì xoá nhánh thử.</p></div>

<h3>Nếu… thì sao? Và góc kẻ xấu</h3>
<ul><li><strong>Nếu người phỏng vấn dùng nền khác (Azure DevOps)?</strong> Nói phần mang theo được: cổng chặn, bí mật đúng chỗ, thử trên máy sạch. Không nhận là đã dùng công cụ chưa dùng.</li><li><strong>Nếu bạn chưa kịp chạy Jenkins thật?</strong> Giữ <code>chay_xanh: false</code>. Hồ sơ trung thực 10/10 với ba nền "chưa chạy" vẫn hơn ba chữ "đã chạy" không mở được log.</li><li><strong>Nếu bài tập tại nhà là một repo người lạ gửi?</strong> Đọc <code>package.json</code> và mọi script trước khi chạy, chạy trong máy ảo hoặc container dùng một lần, không để trong đó khoá SSH hay token của bạn. Kẻ lừa đảo có thể mượn vỏ "bài test tuyển dụng" để khiến bạn tự chạy mã của họ.</li><li><strong>Nếu chính hồ sơ của bạn bị kẻ xấu đọc?</strong> IP máy chủ, email, tên máy là bản chỉ đường. Dùng giá trị giả (<code>vps.example.com</code>).</li><li><strong>Nếu ai đó sửa Jenkinsfile để lấy token?</strong> Đặt token đúng stage làm hẹp chỗ lộ do vô ý, nhưng người sửa được tệp vẫn lấy được. Lớp chặn thật là review bắt buộc, bảo vệ nhánh và token ít quyền.</li></ul>

<h3>cuongthai.com: có cần cả mười điểm không?</h3>
<p>cuongthai.com không dùng Jenkins hay GitLab CI: ảnh build ở máy nhà, VPS chỉ kéo về và tráo, deploy bằng script chạy tay, bí mật ở tệp <code>.env</code> trên VPS, GitHub Actions lo lint và kiểm kiểu. Một người, một VPS thì cách đó đủ; không cần <code>input</code> hay <code>resource_group</code>.</p>
<p>Nhưng hai ý cùng gốc với lab thì áp được ngay. Một là build xanh chưa chắc chạy được, phải chạy thử đúng ảnh đó trước khi đẩy: ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile, build xanh mà API chết 502 khoảng bảy phút, từ đó có chốt kiểm trước khi đẩy. Hai là kiểm sau deploy: ngày 02/07/2026 một bản dựng dở làm route trả 404, từ đó có smoke test. Khi kể, nói rõ đâu là chuyện của dự án bạn tự vận hành, đâu là ca lab. Khi có nhiều người cùng phát hành hoặc khách hàng bắt dùng Jenkins, GitLab, thì các cổng trong lab mới đáng công dựng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Jenkinsfile và <code>.gitlab-ci.yml</code> nằm trong repo, sửa qua pull request hoặc merge request, có người đọc duyệt.</li><li>Cổng chặn được thử bằng cách cố ý làm đỏ trên nhánh thử, không chỉ đọc tệp rồi tin.</li><li>Phần dùng chung (shared library, template) có phiên bản; người mới thường chưa được merge vào đó.</li><li>Runner hoặc agent deploy production tách riêng; credential theo folder hoặc nhóm.</li><li>Intern hay được giao: sửa một pipeline đỏ, thêm một stage quét, chuyển một job freestyle sang Jenkinsfile. Mỗi việc ghi lại theo sáu chặng, không chép mã hay tên của khách hàng.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher)</strong> "Máy em chạy được, CI báo không tìm thấy tệp. Em làm gì?"<br>Trả lời mẫu: "Em chạy lại trên một bản clone sạch để tái hiện, kiểm tệp có trong Git không bằng <code>git ls-files</code>, nếu bị bỏ qua thì <code>git check-ignore -v</code> chỉ ra luật; kiểm thêm chữ hoa chữ thường vì hệ tệp hai máy có thể khác." Đào sâu: "vì sao chạy lại pipeline không giúp?" Vì lỗi nằm trong nội dung commit, chạy lại vẫn là commit đó. Lỗi hay gặp: đổ cho "mạng" khi chưa đọc dòng lỗi.</p>
<p><strong>2. (Fresher)</strong> "Khi nào được dùng <code>catchError</code> để build vẫn xanh?"<br>Trả lời mẫu: "Chỉ cho việc phụ không được phép chặn, ví dụ đẩy một báo cáo tham khảo, và em vẫn đánh dấu stage đó hỏng để người ta thấy. Không dùng cho test hay quét đang đóng vai cổng." Đào sâu: "vì sao đánh dấu stage thôi chưa đủ?" Vì deploy và người xem thường nhìn kết quả build. Lỗi hay gặp: "để pipeline đỡ đỏ".</p>
<p><strong>3. (1–2 năm)</strong> "Khách đòi người deploy phải được người <em>khác</em> duyệt. Em làm gì trên Jenkins và GitLab?"<br>Trả lời mẫu: "Jenkins: <code>input</code> có <code>submitter</code> giới hạn nhóm duyệt, và kiểm xem người kích hoạt có tự duyệt được không. GitLab: <code>when: manual</code> chỉ là nút bấm; phê duyệt deployment cần protected environment, thuộc gói Premium/Ultimate. Em xác nhận gói của khách trước khi hứa." Đào sâu: "vì sao bấm tay không phải là duyệt?" Vì không bắt buộc người thứ hai. Lỗi hay gặp: gọi mọi nút bấm là "approval" (phê duyệt).</p>
<p><strong>4. (3+ năm)</strong> "Làm sao biết cổng chặn của hai mươi dự án vẫn còn chặn?"<br>Trả lời mẫu: "Phần cổng nằm trong template hoặc thư viện có phiên bản; tệp CI thuộc diện bắt buộc review; định kỳ cố ý làm đỏ trên một nhánh thử và xem deploy có bị chặn; theo dõi dự án nào chưa dùng bản mới." Đào sâu: "vì sao test cho pipeline lại cần?" Vì một dòng <code>allow_failure</code> thêm vội làm cổng mở mà mọi thứ vẫn xanh. Lỗi hay gặp: tin vào tài liệu quy trình mà không thử.</p>

<h3>🚀 Thử thách thêm</h3>
<ol><li>Thêm tiêu chí A3 vào <code>cham.mjs</code>: Jenkinsfile phải có <code>timeout</code>. Viết một bản "gần đúng" để chứng minh tiêu chí bắt được.</li><li>Gắn <code>kiem-bo-quen.sh</code> thành hook <code>pre-push</code> (script Git tự chạy trước khi push) và cố ý làm nó chặn. Nói được vì sao hook cục bộ bỏ qua được, nên chưa phải là cổng bắt buộc.</li><li>Cho <code>mo-phong.mjs</code> thử lần lượt <em>mọi</em> job test thay vì job đầu, rồi thêm job <code>lint</code> mà "quên" đưa vào <code>needs</code>.</li><li>Nói lại bài hai phút bằng tiếng Anh, chỉ giữ ba câu mỗi phần.</li></ol>

<h3>🛠 Mốc dự án 11: hồ sơ phỏng vấn cho đề tài của bạn</h3>
<p>Dùng đúng đề tài đã đăng ký ở Mục 0. Trong repo hồ sơ của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">bài 11.3</a>, nộp thư mục <code>docs/phong-van/</code> gồm: <code>Jenkinsfile</code>, <code>gitlab-ci.yml</code> (bản chép của <code>.gitlab-ci.yml</code>), <code>kiem-bo-quen.sh</code>, <code>phong-van.yaml</code> (một ca đỏ <em>của đề tài bạn</em>, bốn câu trả lời), <code>ho-so.yaml</code> (trạng thái thật, câu số, bài nói), <code>bang-chung/</code> (log và số đo thật), và một bản ghi âm hai phút (không đưa lên repo công khai nếu bạn không muốn).</p>
<p>Chấm bằng <code>node cham.mjs &lt;đường-dẫn&gt;/docs/phong-van</code>. Bộ chấm vẫn tìm đúng các tên của lab (<code>Test</code>, <code>Deploy</code>, <code>ci/test.sh</code>, <code>deploy-token</code>, bốn khoá trong <code>tra_loi</code>). Số đo của bạn ghi vào <code>bang-chung/do.json</code> theo đúng dạng <code>do.mjs</code> sinh ra: <code>truoc</code> và <code>sau</code>, mỗi bên có <code>ms</code> (các lần đo) và <code>kiem</code> (số phép kiểm).</p>
<table><thead><tr><th>Đề tài</th><th>Câu chắc chắn bị hỏi thêm</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma)</td><td>Migration (thay đổi cấu trúc cơ sở dữ liệu) chạy ở bước nào, quay lui ra sao?</td></tr><tr><td>API đồ án SDN302</td><td>Bí mật cơ sở dữ liệu thử nằm đâu, nhánh của bạn cùng nhóm có lấy được không?</td></tr><tr><td>Dịch vụ Spring Boot</td><td>Máy build dùng JDK nào, ảnh có ghim thẻ không?</td></tr><tr><td>Web Next.js</td><td>Biến nào bị đóng vào gói chạy ở trình duyệt ngay lúc build?</td></tr><tr><td>Ứng dụng React Native (MMA301)</td><td>Khoá ký bản cài cất ở đâu, ai tải được artifact?</td></tr><tr><td>Đề tài tự chọn</td><td>Một cổng chặn của bạn, và cách bạn chứng minh nó chặn thật.</td></tr></tbody></table>
<div class="callout ok"><p><strong>Đạt khi:</strong> bộ chấm cho thư mục của bạn từ 8/10 với A2, B1, E1 đều đạt; mỗi bằng chứng sinh từ đề tài của bạn chứ không chép của lab; một bạn học chỉ vào ba câu bất kỳ và bạn mở được tệp tương ứng.</p></div>
<p>Chương 12 sẽ dùng lại chính hai tệp pipeline này khi dựng bản phát hành đầy đủ, bắt đầu ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">bài 12.1</a>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>Jenkinsfile</code> (không chạy trong bài):</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        beforeInput true
        branch 'main'
      }
      input {
        message 'Deploy production?'
      }
      agent { label 'deploy' }
      environment {
        DEPLOY_TOKEN = credentials('deploy-token')
      }
      steps {
        sh './ci/deploy.sh'
      }
    }
  }
}</code></pre>
<p><code>gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]
default:
  image: node:22
unit:
  stage: test
  script:
    - ./ci/test.sh
build:
  stage: build
  needs: [unit]
  script:
    - ./ci/build.sh
  artifacts:
    paths: [dist/]
    expire_in: 1 week
deploy-prod:
  stage: deploy
  needs: [build]
  environment: production
  resource_group: production
  interruptible: false
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - ./ci/deploy.sh</code></pre>
<h4>Đọc tệp lạ: Jenkinsfile nháp sai ở đâu (nguy hiểm nhất đứng trước)</h4>
<p>Đây cũng là đáp án cho phần "Đọc tệp lạ" của phỏng vấn thử. Thứ tự là cách xếp của bài (ưu tiên production, rồi tới bí mật, rồi tới vận hành), không phải một chuẩn chung; bạn xếp khác mà nói được lý do thì vẫn ổn.</p>
<table><thead><tr><th>#</th><th>Lỗi trong bản nháp</th><th>Vì sao nguy hiểm</th><th>Cách sửa</th></tr></thead><tbody><tr><td>1</td><td><code>catchError(buildResult: 'SUCCESS', …)</code> bọc test</td><td>Stage <code>Test</code> đỏ nhưng build vẫn tính là SUCCESS, nên pipeline đi tiếp tới <code>Deploy</code>: mã hỏng có thể lên production.</td><td>Bỏ <code>catchError</code>. <code>sh</code> trả mã khác 0 thì stage và build tự đỏ, các stage sau bị bỏ qua.</td></tr><tr><td>2</td><td><code>Deploy</code> không có <code>when</code></td><td>Nhánh nào cũng deploy được, chỉ cần một lần bấm.</td><td><code>when { branch 'main' }</code> trong job multibranch, kèm <code>beforeInput true</code> để nhánh khác không bị hỏi duyệt.</td></tr><tr><td>3</td><td><code>environment</code> có token đặt ở cấp <code>pipeline</code></td><td>Mọi stage đều cầm token, kể cả <code>Test</code>, nơi chạy mã test và thư viện tải về.</td><td>Chuyển <code>environment</code> vào trong stage <code>Deploy</code>.</td></tr><tr><td>4</td><td><code>sh "… &#36;{DEPLOY_TOKEN}"</code> (nháy kép)</td><td>Groovy ghép giá trị vào câu lệnh trước khi shell chạy: token có thể lộ qua danh sách tiến trình, và ký tự đặc biệt trong đó bị shell hiểu như lệnh.</td><td><code>sh './ci/deploy.sh'</code>, nháy đơn, không truyền token làm tham số.</td></tr><tr><td>5</td><td><code>agent any</code></td><td>Build có thể rơi vào bất kỳ máy nào, kể cả controller nếu nó có executor; test và deploy chung một loại máy.</td><td><code>agent none</code> ở đầu, mỗi stage khai <code>agent { label … }</code> riêng.</td></tr><tr><td>6</td><td><code>input</code> viết thành bước trong <code>steps</code></td><td>Trong lúc chờ người bấm, agent và executor (chỗ chạy) vẫn bị giữ.</td><td>Dùng chỉ thị <code>input</code> ở cấp stage: được hỏi trước khi cấp agent cho stage. Nên thêm <code>timeout</code>, thứ cả bản lời giải cũng chưa có.</td></tr></tbody></table>
<p><strong>Vì sao <code>agent none</code>?</strong> Nó nghĩa là "pipeline không giữ máy chung nào". Mỗi stage tự xin đúng loại máy: <code>Test</code> xin <code>linux</code>, <code>Deploy</code> xin <code>deploy</code>. Stage nào quên khai <code>agent</code> thì không có chỗ chạy <code>sh</code>.</p>
<p><strong>Token tới <code>deploy.sh</code> bằng đường nào khi không còn là tham số?</strong> Qua <em>biến môi trường</em>. Tiến trình con thừa hưởng biến môi trường của tiến trình cha, nên script đọc thẳng <code>&#36;DEPLOY_TOKEN</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kho credentials</span><span class="lz-d">Mục <code>deploy-token</code>, loại Secret text.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">environment của stage</span><span class="lz-d"><code>DEPLOY_TOKEN = credentials('deploy-token')</code> đặt biến, chỉ trong stage <code>Deploy</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">sh './ci/deploy.sh'</span><span class="lz-d">Dòng lệnh không chứa giá trị nào.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">deploy.sh</span><span class="lz-d">Đọc <code>&#36;DEPLOY_TOKEN</code> từ môi trường.</span></div></div>
<p>Một <code>deploy.sh</code> tối thiểu theo cách đó (script mẫu <code>deploy-mau.sh</code>, không deploy đi đâu). Dòng <code>:</code> dừng ngay nếu biến trống:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Token không đi qua tham số: đọc từ biến môi trường DEPLOY_TOKEN
set -euo pipefail
: "&#36;{DEPLOY_TOKEN:?thieu DEPLOY_TOKEN}"
echo "da nhan DEPLOY_TOKEN (khong in gia tri)"</code></pre>
<p>Chạy trên máy soạn, lần đầu không có biến, lần sau với giá trị giả:</p>
<div class="out">$ ./deploy-mau.sh
./deploy-mau.sh: line 4: DEPLOY_TOKEN: thieu DEPLOY_TOKEN
exit=1
$ DEPLOY_TOKEN=gia-tri-gia ./deploy-mau.sh
da nhan DEPLOY_TOKEN (khong in gia tri)
exit=0</div>
<p>Trên GitLab, tệp lời giải không nhắc token. Bạn khai biến <code>DEPLOY_TOKEN</code> ở Settings → CI/CD → Variables (Masked, Protected, giới hạn cho environment <code>production</code>); job nhận nó cũng dưới dạng biến môi trường, nên cùng một <code>deploy.sh</code> dùng được. Biến Protected chỉ có trên nhánh hoặc thẻ được bảo vệ.</p>
<h4>gitlab-ci.yml nháp sai ở đâu</h4>
<table><thead><tr><th>#</th><th>Lỗi trong bản nháp</th><th>Vì sao nguy hiểm</th><th>Cách sửa</th></tr></thead><tbody><tr><td>1</td><td><code>allow_failure: true</code> ở <code>unit</code></td><td>Test đỏ chỉ thành cảnh báo, <code>build</code> và deploy vẫn chạy.</td><td>Xoá dòng đó.</td></tr><tr><td>2</td><td><code>deploy-prod</code> không có <code>rules</code></td><td>Nhánh nào cũng tự deploy production, không ai bấm.</td><td><code>rules</code> chỉ cho nhánh mặc định, <code>when: manual</code>, <code>allow_failure: false</code> (pipeline dừng ở đó chờ bấm).</td></tr><tr><td>3</td><td><code>interruptible: true</code> ở deploy</td><td>Nếu bật tự huỷ pipeline cũ, một push mới có thể cắt ngang lượt deploy đang dở.</td><td><code>interruptible: false</code>.</td></tr><tr><td>4</td><td>Không có <code>resource_group</code></td><td>Hai lượt deploy có thể chạy chồng lên nhau.</td><td><code>resource_group: production</code>.</td></tr><tr><td>5</td><td><code>image: node:latest</code></td><td>Cùng một commit, hôm khác có thể chạy trên phiên bản Node khác.</td><td><code>image: node:22</code>.</td></tr></tbody></table>
<p>Hai thay đổi còn lại là làm rõ, không phải vá lỗi: <code>needs</code> viết hẳn đường deploy → build → unit (bỏ <code>allow_failure</code> rồi thì thứ tự <code>stages</code> đã chặn được), và <code>expire_in</code> để artifact không nằm mãi.</p>
<p>Chạy <code>node mo-phong.mjs</code> trên tệp đã sửa:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, allow_failure)
Giả sử job "unit" hỏng:
  unit         DO
  build        bo qua
  deploy-prod  bo qua</div>
<p><code>kiem-bo-quen.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chốt trước khi push (chạy trên MÁY NGƯỜI VIẾT, không phải trên agent)
set -euo pipefail
bo_quen="$(git ls-files --others --ignored --exclude-standard -- ci src test)"
if [ -n "$bo_quen" ]; then
  echo "CHAN: .gitignore dang nuot tep trong ci/ src/ test/:"
  echo "$bo_quen"
  exit 1
fi
echo "OK: khong tep nao trong ci/ src/ test/ bi bo qua"</code></pre>
<p>Điều tra và sửa ca đỏ, gói trong <code>sua-ca.sh</code>. Script cần một thư mục <code>ca</code> <strong>còn nguyên lỗi</strong>. Nếu bạn đã tự sửa và commit trong <code>ca/repo</code>, <code>git commit</code> của script không còn gì để commit, script dừng giữa chừng và không in như dưới đây. Vì vậy dựng lại trước (việc này xoá phần bạn đã sửa):</p>
<pre><code class="language-bash"># đứng ở jgc-lab/b114
rm -rf ca
./tao-ca.sh cua-toi
chmod +x sua-ca.sh
./sua-ca.sh cua-toi</code></pre>
<p>Script gọi chốt <code>cua-toi/kiem-bo-quen.sh</code>. Hãy lưu bản lời giải ở trên vào đó nếu muốn thấy đúng các dòng <code>CHAN</code>, <code>OK</code> này.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Điều tra và sửa ca. Cần thư mục ca vừa dựng, chưa sửa gì: ./sua-ca.sh &lt;thư-mục-hồ-sơ&gt;
set -euo pipefail
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
chot="$PWD/&#36;{1:-cua-toi}/kiem-bo-quen.sh"
cd ca/repo
echo '== bang chung'
git check-ignore -v src/data/phong.json
echo '== chot chay TRUOC khi sua'
bash "$chot" || echo "exit=$?"
sed 's|^data/$|/data/|' .gitignore &gt; .gitignore.moi
mv .gitignore.moi .gitignore
git add .gitignore src/data/phong.json
git -c user.name=lab -c user.email=lab@example.invalid commit -qm 'chi bo qua data/ o goc kho'
echo '== chot chay SAU khi sua'
bash "$chot"
git clone -q . ../ws2
cd ../ws2
echo '== ban clone sach moi'
node ci/test.mjs</code></pre>
<div class="out">== bang chung
.gitignore:2:data/	src/data/phong.json
== chot chay TRUOC khi sua
CHAN: .gitignore dang nuot tep trong ci/ src/ test/:
src/data/phong.json
exit=1
== chot chay SAU khi sua
OK: khong tep nao trong ci/ src/ test/ bi bo qua
== ban clone sach moi
test OK: 3 phong</div>
<p>Nguyên nhân: luật <code>data/</code> không có dấu gạch ở đầu nên khớp mọi thư mục tên <code>data</code>, kể cả <code>src/data/</code>. Viết <code>/data/</code> thì chỉ khớp thư mục ở gốc kho. Chốt này phải chạy ở <strong>máy người viết</strong>: trên agent, tệp bị bỏ quên không tồn tại nên không có gì để liệt kê. Ở đó chính bài test là cái chặn.</p>
<p><code>phong-van.yaml</code>:</p>
<pre><code class="language-yaml">su_co:
  nguon: lab
  trieu_chung: "Test xanh ở máy người viết, đỏ trên bản clone sạch với lỗi ENOENT."
  thu_hep: "Cùng commit, cùng lệnh, chỉ khác thư mục làm việc: nghi tệp, không nghi logic."
  gia_thuyet: "Tệp src/data/phong.json nằm trên đĩa nhưng không nằm trong Git."
  bang_chung: "git check-ignore -v chỉ ra dòng data/ trong .gitignore đang bỏ qua nó."
  sua: "Đổi data/ thành /data/, commit tệp, chạy lại trên bản clone sạch thì xanh."
  phong: "Thêm kiem-bo-quen.sh chạy trước khi push; nó không chạy được trên agent."
  tep_log: bang-chung/build-do.log
  dong_loi: "ENOENT: no such file or directory, open 'src/data/phong.json'"
tra_loi:
  controller_agent:
    dung: "Controller điều phối và giữ cấu hình; agent chạy các bước, chọn bằng label."
    vi_sao: "Build trên controller thì mã trong pipeline chạm được dữ liệu của Jenkins."
    bang_chung: Jenkinsfile
    gioi_han: "Em mới viết Jenkinsfile, chưa vận hành controller cho nhiều đội."
  stages_needs:
    dung: "stages là hàng rào theo chặng; needs chỉ chờ những job được kể tên."
    vi_sao: "Quên một job trong needs là mất một lớp chặn trước deploy."
    bang_chung: gitlab-ci.yml
    gioi_han: "Bằng chứng của em là mô phỏng, chưa phải một pipeline trên GitLab."
  cache_artifacts:
    dung: "cache để đỡ làm lại; artifacts là kết quả của đúng pipeline đó."
    vi_sao: "Để dist/ trong cache thì job deploy có thể lấy bản cũ mà vẫn xanh."
    bang_chung: gitlab-ci.yml
    gioi_han: "Em chưa thử cache dùng chung giữa nhiều runner."
  bi_mat_jenkins:
    dung: "Lưu trong kho credentials, chỉ đưa vào đúng stage cần, sh dùng nháy đơn."
    vi_sao: "Che log không ngăn được người sửa được mã pipeline gửi giá trị đi."
    bang_chung: Jenkinsfile
    gioi_han: "Em chưa tách credential theo folder trên một Jenkins thật."</code></pre>
<p><code>ho-so.yaml</code> — hai con số trong đó là của lần đo trên máy soạn. Bạn phải thay bằng số trong <code>do.json</code> của mình, nếu không D2 sẽ báo chưa đạt:</p>
<pre><code class="language-yaml">ghi_chu: "Máy chủ trong tài liệu chỉ ghi là vps.example.com"
trang_thai:
  GitHub Actions: { chay_xanh: false }
  Jenkins: { chay_xanh: false }
  GitLab CI: { chay_xanh: false }
cau_noi_so: "Với máy chủ giả trên máy em, 4 phép kiểm: trung vị từ 256 ms xuống 64 ms, 7 lần mỗi bên."
bai_noi:
  - phan: van_de
    giay: 15
    loi: "Đây là LabFlow, ứng dụng đặt phòng lab. Em dùng nó để tập một quy trình phát hành trên ba nền."
  - phan: duong_di
    giay: 35
    loi: "Pipeline được viết để test trước, rồi build, rồi dừng lại trước deploy. Test hỏng thì không có gì đi tiếp."
  - phan: quyet_dinh
    giay: 25
    loi: "Em chỉ đưa token vào đúng stage deploy. Đổi lại, stage khác muốn dùng thì phải khai lại."
  - phan: lan_hong
    giay: 25
    loi: "Trong lab, test đỏ trên bản clone sạch vì gitignore nuốt một tệp dữ liệu. Em sửa luật và thêm chốt trước khi push."
  - phan: so_va_gioi_han
    giay: 20
    loi: "Em đo kiểm khói gọi cùng lúc trên máy chủ giả: từ 256 ms xuống 64 ms. GitHub Actions chưa chạy. Jenkins chưa chạy. GitLab CI chưa chạy."</code></pre>
<p>Chấm bộ lời giải (với log và số đo của máy soạn):</p>
<div class="out">ĐẠT  A1 Jenkins: test hỏng thì build đỏ, không dùng agent any
ĐẠT  A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ
ĐẠT  B1 GitLab: test hỏng thì deploy không chạy (mô phỏng)
ĐẠT  B2 GitLab: cổng deploy và ảnh ghim phiên bản
ĐẠT  C1 Chuyện pipeline đỏ: đủ sáu chặng, dòng lỗi có thật trong log
ĐẠT  C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa
ĐẠT  D1 Bốn câu trả lời đủ bốn phần, bằng chứng là tệp có thật
ĐẠT  D2 Câu nói con số khớp số đo thô
ĐẠT  E1 Hồ sơ: "đã chạy" phải có bằng chứng; không lộ IP, email
ĐẠT  E2 Bài nói: năm phần, tối đa 120 giây, trung thực
TỔNG 10/10</div>
<p>Bộ chấm có bắt được bản "gần đúng" không? <code>06-gan-dung</code> lấy lời giải, làm hỏng đúng một chỗ mỗi lần rồi chấm lại:</p>
<div class="out">== needs: [] cho job build
CHƯA B1 GitLab: test hỏng thì deploy không chạy (mô phỏng) — unit hỏng mà deploy-prod vẫn: CHO BAM
TỔNG 9/10
== quên beforeInput
CHƯA A2 Jenkins: token chỉ ở stage Deploy, có cửa duyệt đúng chỗ — chưa lọc nhánh main trước khi hỏi duyệt
TỔNG 9/10
== chốt chặn mọi tệp bị bỏ qua
CHƯA C2 Chốt chạy thật: chặn kho hỏng, cho qua kho đã sửa — kho đã đúng mà chốt vẫn chặn
TỔNG 9/10
== câu số chỉ nói "gấp 4"
CHƯA D2 Câu nói con số khớp số đo thô — câu thiếu trung vị "trước" lấy từ do.json
TỔNG 9/10
== bài nói bỏ "Jenkins chưa chạy"
CHƯA E2 Bài nói: năm phần, tối đa 120 giây, trung thực — Jenkins chưa chạy xanh mà bài nói không nói rõ
TỔNG 9/10</div>
<p>Năm lỗi nhỏ, mỗi lỗi mất đúng một điểm. Đáng nhớ nhất là dòng đầu: <code>needs: []</code> làm job build không chờ ai, và nút deploy lại sáng dù test đỏ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>node mo-phong.mjs ban-giao/gitlab-ci.yml</code>, đoán bảng trước khi nhìn.</li><li>Thư mục <code>ca</code> đã được dựng ở bước chuẩn bị (<code>./tao-ca.sh</code> đã chạy; muốn dựng lại thì <code>rm -rf ca</code> trước). Trong <code>ca/repo</code>, tìm dòng luật đã nuốt tệp và sửa nó. Rồi commit và clone lại:
<pre><code class="language-bash"># đứng ở jgc-lab/b114, SAU KHI bạn đã sửa tệp trong ca/repo
cd ca/repo
git add .gitignore src/data/phong.json
git -c user.name=lab -c user.email=lab@example.invalid commit -m "sua luat gitignore"
git clone . ../ws3
cd ../ws3
node ci/test.mjs
cd ../..</code></pre>
<p>Nếu <code>git add</code> báo "paths are ignored" thì luật vẫn còn nuốt tệp: sửa tiếp. Nếu <code>ws3</code> đã tồn tại từ lần trước thì xoá <code>ca/ws3</code>. Output trên máy soạn khi đã sửa đúng:</p>
<div class="out">[main 93c2885] sua luat gitignore
 2 files changed, 2 insertions(+), 1 deletion(-)
 create mode 100644 src/data/phong.json
Cloning into '../ws3'...
done.
test OK: 3 phong</div></li><li>Viết <code>kiem-bo-quen.sh</code> của bạn, chạy <code>shellcheck</code> trên nó.</li><li>Chạy <code>node do.mjs cua-toi</code> rồi viết <code>cau_noi_so</code> từ số của chính bạn.</li><li>Chấm bằng <code>node cham.mjs cua-toi</code>; sửa tới khi hết lỗi, rồi nói to bài hai phút một lần.</li></ol><p><strong>Đạt khi:</strong> dòng cuối là <code>TỔNG 10/10</code>, bản clone mới in <code>test OK: 3 phong</code>, và bạn nói được vì sao chốt không có ích khi chạy trên agent. Thời gian 15–20 phút đủ cho một vòng đầu; viết hồ sơ cho đề tài riêng sẽ lâu hơn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Mock interview (phỏng vấn thử)</span><span class="v">Tập đúng hình thức thật, có người hỏi và có giờ.</span></div><div class="kv"><span class="k">Quality gate (cổng chặn)</span><span class="v">Chỗ pipeline dừng nếu điều kiện không đạt.</span></div><div class="kv"><span class="k">Clean clone (bản clone sạch)</span><span class="v">Bản lấy mới từ Git, chỉ có thứ đã commit.</span></div><div class="kv"><span class="k">Ignored file (tệp bị bỏ qua)</span><span class="v">Tệp khớp luật .gitignore nên Git không theo dõi nếu bạn không ép thêm.</span></div><div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Log, số thô, tệp mà người khác mở ra kiểm được.</span></div><div class="kv"><span class="k">Median (trung vị)</span><span class="v">Số đứng giữa khi xếp các lần đo.</span></div><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách tiêu chí và điểm của từng tiêu chí.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hồ sơ phỏng vấn có bốn tầng: mã, bằng chứng, khẳng định, lời nói; tầng trên không được vượt tầng dưới.</li><li>Cổng chặn phải được thử bằng một lần hỏng: <code>allow_failure: true</code> hay <code>needs: []</code> mở cổng rất êm.</li><li>Trong Jenkins, đưa token vào đúng stage, đừng để Groovy ghép nó vào lệnh, và hỏi duyệt sau khi đã lọc nhánh.</li><li><code>git status</code> sạch không có nghĩa là đủ tệp; bản clone sạch mới là điều agent nhìn thấy.</li><li>Con số chỉ nói được khi có số thô, nhiều lần đo, cùng số phép kiểm, và nói rõ đo cái gì.</li><li>Chỗ chưa làm thì ghi "chưa chạy"; bộ chấm không biết bạn bịa, người phỏng vấn thì hỏi ra.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, environment, input, when và beforeInput đúng như tài liệu.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, rules, allow_failure, resource_group, interruptible.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Git — gitignore</span><span class="lc-sub">Luật khớp mẫu: có và không có dấu gạch chéo ở đầu khác nhau thế nào.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-check-ignore" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Git — check-ignore</span><span class="lc-sub">Hỏi Git dòng luật nào đang bỏ qua một tệp.</span></span>
</a>
<a class="link-card" href="/roadmap/devops">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Lộ trình DevOps trên web</span><span class="lc-sub">Xem hồ sơ này nằm đâu trên đường học.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — Chapter 11 quiz|||11.5 — Kiểm tra Chương 11",
      slug: "jgc-11-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống phỏng vấn: lỗi bị nuốt, token trong shared library, ca đỏ CRLF, needs trước deploy, cache và artifacts, biến Protected, lịch sử Git và con số đo trung thực.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz 11.5 · Interviews</span>
<h2>An interview answer holds when you can say why, show the evidence and name the limit</h2>
<p class="lead">Eight situations from Chapter 11, in lesson order: Jenkins questions (11.1), GitLab CI questions (11.2), then your pipeline story (11.3). Each one reads like a follow-up question for a DevOps intern (trainee).</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Before you click, say the reason out loud in one sentence, as you would to an interviewer. Afterwards read every explanation, including the ones you got right, because each says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say when an error caught in a scripted pipeline (written as a Groovy script) leaves the build green, and when it turns red.</li>
<li>I can explain controller against agent, and runner against executor, and why a job stays pending.</li>
<li>I can follow a secret from the credential store to the line that uses it, and name who could change that line.</li>
<li>I can tell a red pipeline as six steps (symptom, narrow down, hypothesis, evidence, fix, prevention), and trace the needs arrows back from a deploy job to find missing tests.</li>
<li>I can explain cache against artifacts, and Protected against Masked variables, each with a way it goes wrong.</li>
<li>I can say what to check before a repository goes public, and when I am allowed to say "faster".</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Jenkins questions</span><span class="lz-d">Declarative and scripted, controller and agent, credentials and shared library, one red pipeline. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">Lesson 11.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">GitLab CI questions</span><span class="lz-d">The life of a job: does it exist, when does it run, who runs it, what does it receive, what does it leave behind. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">Lesson 11.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Your pipeline story</span><span class="lz-d">A portfolio repository, an honest status table, a measured number, two minutes of talking. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">Lesson 11.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Repair an interview package until every claim has a file behind it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-4-lab">Lab 11</a>.</span></div>
</div>
<p>Think of a driving test. Knowing the road signs gets you in; the examiner then watches what you do when someone steps into the road. For each question, go through these four layers.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · what is true</span><span class="lz-v">Which rule of Jenkins, GitLab or Git decides this case?</span></div>
<div class="lz-layer"><span class="lz-k">2 · why it matters</span><span class="lz-v">What can go wrong: wrong version deployed, secret leaked, test skipped?</span></div>
<div class="lz-layer"><span class="lz-k">3 · evidence</span><span class="lz-v">Which log line, command or file would show it?</span></div>
<div class="lz-layer"><span class="lz-k">4 · limit</span><span class="lz-v">What does your fix still not cover?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is green, masked or clean, so it is safe".</strong> This is the idea most likely to cost you points here. A green job can hide a caught error or an old version. A masked value is still in the hands of the job. A clean scan of the current files says nothing about old commits. For every reassuring sign, say what was really checked.</p></div>
<p>In your first week on a project you may be asked to read someone else's pipeline and explain why it is red. Bring the first error line, what you tried and what you suspect. Do not change production variables or press a deploy button on a client system unless you have been asked to.</p>
<p>cuongthai.com uses neither Jenkins nor GitLab CI: images are built at home, the VPS (rented virtual server) only pulls and swaps them with a script. GitHub Actions does not deploy the site; it handles lint, type-check and a weekly scheduled disk cleanup. That is enough for one person and one server. More gates become worth their cost when several people release, someone has to know who deployed what, or a client requires the platform. In an interview, say exactly that, and tell only what you have really done.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">After questions 1 and 2: handling failure in a pipeline, and how credentials reach a step.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">After questions 4 and 5: the exact rules of needs, cache and artifacts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra 11.5 · Phỏng vấn</span>
<h2>Câu trả lời phỏng vấn đứng được khi bạn nói được vì sao, đưa được bằng chứng và chỉ ra giới hạn</h2>
<p class="lead">Tám tình huống của Chương 11, theo thứ tự bài: câu hỏi Jenkins (11.1), câu hỏi GitLab CI (11.2), rồi câu chuyện pipeline của bạn (11.3). Câu nào cũng giống một câu hỏi đào sâu dành cho intern (thực tập sinh) DevOps.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trước khi bấm, nói thành tiếng lý do trong một câu, như đang nói với người phỏng vấn. Làm xong đọc hết phần giải thích, kể cả câu đã đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được khi nào lỗi bị bắt trong scripted pipeline (pipeline viết bằng kịch bản Groovy) làm build vẫn xanh, và khi nào thì đỏ.</li>
<li>Tôi giải thích được controller khác agent, runner khác executor, và vì sao một job cứ pending.</li>
<li>Tôi lần được đường đi của một bí mật, từ kho credential (thông tin đăng nhập đã cất) tới dòng lệnh dùng nó, và chỉ ra ai sửa được dòng đó.</li>
<li>Tôi kể được một pipeline đỏ theo sáu chặng (triệu chứng, thu hẹp, giả thuyết, bằng chứng, sửa, phòng), và lần ngược mũi tên needs từ job deploy để tìm test bị bỏ sót.</li>
<li>Tôi giải thích được cache (bộ đệm) khác artifacts (tệp kết quả), biến Protected khác Masked, mỗi thứ kèm một cách nó gây hỏng.</li>
<li>Tôi nói được cần soát gì trước khi công khai repo, và khi nào mới được nói "nhanh hơn".</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Câu hỏi Jenkins</span><span class="lz-d">Declarative và scripted, controller và agent, credential và shared library (thư viện dùng chung), một lần pipeline đỏ. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-1-cau-hoi-jenkins">Bài 11.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">Câu hỏi GitLab CI</span><span class="lz-d">Đời của một job: có mặt không, khi nào chạy, ai chạy, nhận gì, để lại gì. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-2-cau-hoi-gitlab">Bài 11.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Câu chuyện pipeline</span><span class="lz-d">Repo hồ sơ, bảng trạng thái trung thực, một con số đo được, hai phút trình bày. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">Bài 11.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Sửa một hồ sơ phỏng vấn tới khi câu khẳng định nào cũng có tệp đứng sau. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-4-lab">Lab 11</a>.</span></div>
</div>
<p>Hãy nghĩ tới thi bằng lái. Thuộc biển báo giúp bạn vào được phòng thi; giám khảo còn xem bạn làm gì khi có người bước xuống đường. Với mỗi câu, hãy đi qua bốn tầng sau.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · điều đúng</span><span class="lz-v">Luật nào của Jenkins, GitLab hay Git quyết định ca này?</span></div>
<div class="lz-layer"><span class="lz-k">2 · vì sao quan trọng</span><span class="lz-v">Hỏng được gì: deploy sai bản, lộ bí mật, bỏ sót test?</span></div>
<div class="lz-layer"><span class="lz-k">3 · bằng chứng</span><span class="lz-v">Dòng log, lệnh hay tệp nào cho thấy điều đó?</span></div>
<div class="lz-layer"><span class="lz-k">4 · giới hạn</span><span class="lz-v">Cách chữa của bạn còn chưa che được gì?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh rồi, che rồi, quét sạch rồi thì an toàn".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Job xanh vẫn có thể giấu một lỗi đã bị bắt hoặc một bản cũ. Giá trị đã Masked (che trong log) vẫn nằm trong tay job. Quét sạch các tệp hiện tại không nói gì về commit cũ. Gặp dấu hiệu nào khiến bạn yên tâm, hãy nói rõ cái gì thật sự đã được kiểm.</p></div>
<p>Tuần đầu ở dự án, bạn có thể được nhờ đọc pipeline của người khác và giải thích vì sao nó đỏ. Hãy mang theo dòng lỗi đầu tiên, việc đã thử và điều bạn đang nghi. Đừng đổi biến production (môi trường chạy thật) hay bấm nút deploy trên hệ thống của khách khi chưa được giao.</p>
<p>cuongthai.com không dùng Jenkins hay GitLab CI: ảnh được build ở máy nhà, VPS (máy chủ ảo thuê) chỉ kéo về và tráo bằng một script. GitHub Actions không làm việc deploy web, mà lo lint, kiểm kiểu và job dọn đĩa theo lịch hằng tuần. Một người, một máy chủ thì vậy là đủ. Thêm các cửa kiểm mới đáng công khi nhiều người cùng phát hành, cần biết ai đã deploy gì, hoặc khách hàng bắt dùng nền đó. Đi phỏng vấn, hãy nói đúng như vậy, và chỉ kể việc bạn đã thật sự làm.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Sau câu 1 và 2: xử lý lỗi trong pipeline, và credential tới một bước bằng đường nào.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Tra cứu cú pháp CI/CD YAML</span><span class="lc-sub">Sau câu 4 và 5: luật chính xác của needs, cache và artifacts.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "An interviewer shows a scripted pipeline: try { sh \"./ci/test.sh\" } catch (e) { echo \"test failed\" }, followed by a Deploy stage. The tests fail, and nothing else sets the build result. What happens?|||Người phỏng vấn đưa một scripted pipeline (pipeline viết bằng kịch bản Groovy): try { sh \"./ci/test.sh\" } catch (e) { echo \"test failed\" }, sau đó là stage Deploy. Test hỏng, và không chỗ nào khác đặt kết quả build. Chuyện gì xảy ra?",
            "options": [
              "The build turns red at once, and the Deploy stage is skipped entirely|||Build chuyển đỏ ngay lập tức, và stage Deploy bị bỏ qua hoàn toàn",
              "The error counts as handled, so Deploy runs and the build can end green|||Lỗi coi như đã xử lý, nên Deploy chạy và build có thể kết thúc xanh",
              "Deploy runs, but Jenkins still marks the finished build red because of the log|||Deploy vẫn chạy, nhưng Jenkins vẫn đánh dấu build đỏ vì log có lỗi khi kết thúc",
              "The build waits at Deploy until a person confirms the failure|||Build dừng ở Deploy chờ một người xác nhận lỗi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "catch takes the exception and does not throw it again, so from the outside nothing failed: the next stage runs and, with nothing else changing the result, the build ends as SUCCESS. Rethrow the error, or use try/finally when you only need cleanup. \"Deploy runs but the build is still red\" is tempting because the log shows the failing command, but a red line in a log does not set the build result.|||catch đã giữ ngoại lệ lại và không ném tiếp, nên nhìn từ ngoài không có gì hỏng: stage sau chạy, và nếu không gì khác đổi kết quả thì build kết thúc SUCCESS. Hãy ném lại lỗi, hoặc dùng try/finally khi chỉ cần dọn dẹp. \"Deploy chạy nhưng build vẫn đỏ\" dễ chọn vì log có in lệnh hỏng, nhưng một dòng lỗi trong log không tự đặt kết quả build."
          },
          {
            "question": "Ten repositories use one deploy token. A shared library pinned to a protected tag opens withCredentials and then runs sh './ci/deploy.sh' from the calling repository. A reviewer says the token is still exposed. Which change closes this particular path?|||Mười repo dùng chung một token deploy. Một shared library (thư viện dùng chung) ghim vào tag được bảo vệ mở withCredentials rồi chạy sh './ci/deploy.sh' lấy từ repo đang gọi nó. Người review nói token vẫn hở. Thay đổi nào bịt đúng đường này?",
            "options": [
              "Keep the script inside the library and load it with libraryResource|||Để script ngay trong thư viện và lấy ra bằng libraryResource",
              "Pass the token to that script as an argument instead of as a variable|||Truyền token cho script đó bằng tham số thay vì bằng biến môi trường",
              "Pin the library to its main branch so that fixes arrive sooner|||Ghim thư viện vào nhánh main để bản sửa tới sớm hơn",
              "Rely on log masking, because the value is printed as ****|||Dựa vào che log, vì giá trị được in thành ****"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The library is locked down, but the commands that hold the token come from any of ten repositories. Whoever can edit that script can send the token away. Shipping the script in the library means those repositories no longer decide what the script says. The copied file can still be altered by another process in the same workspace, so deploy on a clean agent and workspace. It is not the whole answer: a Jenkinsfile that may use the same credential ID can still open it, so you also need folder-scoped or per-repository tokens, protected branches and review. Log masking is the tempting one, but it only rewrites text on its way into the log; a value sent over the network never passes there.|||Thư viện được khoá chặt, nhưng lệnh cầm token lại đến từ bất kỳ repo nào trong mười repo. Ai sửa được script đó thì gửi được token đi. Đặt script trong thư viện thì các repo đó không còn quyết định nội dung script. Tệp chép ra vẫn có thể bị tiến trình khác trong cùng workspace sửa, nên deploy trên agent và workspace sạch. Nó chưa phải toàn bộ lời giải: một Jenkinsfile được phép dùng cùng ID credential vẫn tự mở ra được, nên còn cần token theo folder hoặc theo repo, nhánh bảo vệ và review. \"Che log\" dễ chọn nhất, nhưng nó chỉ thay chữ trên đường vào log; giá trị gửi qua mạng không đi qua đó."
          },
          {
            "question": "A new script ci/lint.sh works for its author on Windows but fails on a Linux agent with exit code 127 and a message mentioning bash\\r. You want evidence before changing anything. Which step fits?|||Script mới ci/lint.sh chạy được trên máy Windows của người viết, nhưng trên agent Linux thì hỏng với mã thoát 127 và thông báo nhắc tới bash\\r. Bạn muốn có bằng chứng trước khi sửa. Bước nào đúng?",
            "options": [
              "Run the build again a few times to see whether it stays red|||Chạy lại build vài lần xem nó có còn đỏ không",
              "Reinstall bash on the agent, because 127 means bash is broken|||Cài lại bash trên agent, vì 127 nghĩa là bash bị hỏng",
              "Add || true to the lint step so that later stages can run|||Thêm || true vào bước lint để các stage sau chạy được",
              "Run git ls-files --eol ci/lint.sh and look for i/crlf|||Chạy git ls-files --eol ci/lint.sh và tìm i/crlf"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The message shows that the system looked for a program named bash with a carriage return stuck to it. git ls-files --eol shows how the file is stored in the index (what Git commits): i/crlf confirms the guess. Then add a .gitattributes rule (*.sh text eol=lf), renormalize, run on a clean clone, and add a CI check that fails (non-zero exit) if any .sh file shows i/crlf, for example: if git ls-files --eol \"*.sh\" | grep i/crlf; then exit 1; fi. Reinstalling bash is tempting because 127 means \"command not found\", but the name being searched for is wrong, not the program on the agent.|||Thông báo cho thấy hệ điều hành đi tìm chương trình tên bash còn dính ký tự CR (xuống dòng kiểu Windows) ở đuôi. git ls-files --eol cho biết tệp được lưu thế nào trong index (vùng Git sẽ commit): thấy i/crlf là giả thuyết được xác nhận. Sau đó thêm luật .gitattributes (*.sh text eol=lf), chuẩn hoá lại, chạy trên bản clone sạch, và thêm một bước kiểm trong CI, thoát mã khác 0 nếu có tệp .sh nào hiện i/crlf, ví dụ: if git ls-files --eol \"*.sh\" | grep i/crlf; then exit 1; fi. \"Cài lại bash\" dễ chọn vì 127 là \"không tìm thấy lệnh\", nhưng cái sai là tên đang được tìm, không phải chương trình trên agent."
          },
          {
            "question": "stages: [test, build, deploy]. The test stage has lint, unit and e2e. build declares needs: [lint, unit]; deploy declares needs: [build] and when: manual. No other rules or allow_failure settings exist. e2e fails. What do you see?|||stages: [test, build, deploy]. Stage test có lint, unit và e2e. build khai needs: [lint, unit]; deploy khai needs: [build] và when: manual. Không có rules hay allow_failure nào khác. e2e hỏng. Bạn thấy gì?",
            "options": [
              "build and deploy are skipped because a job in an earlier stage failed|||build và deploy bị bỏ qua vì một job ở stage trước đã hỏng",
              "build waits for e2e to be retried and to succeed|||build chờ e2e được chạy lại và thành công",
              "build still runs, and the manual deploy button becomes available|||build vẫn chạy, và nút deploy bấm tay vẫn hiện ra để bấm",
              "deploy starts by itself, because needs overrides when: manual|||deploy tự chạy, vì needs đè lên when: manual"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "With needs, a job waits only for the jobs it names, not for the whole earlier stage. e2e is not on the path build → deploy, so both can go on even though the pipeline as a whole counts as failed. Add e2e to the needs of build, and when reviewing a deploy job, follow the arrows backwards to check every required test. \"build is skipped\" is what plain stages would do, which is why it is so tempting.|||Khi có needs, job chỉ chờ những job nó kể tên, không chờ cả stage trước. e2e không nằm trên đường build → deploy, nên hai job này vẫn đi tiếp dù cả pipeline bị tính là hỏng. Hãy thêm e2e vào needs của build, và khi review job deploy thì lần ngược mũi tên xem mọi phép kiểm bắt buộc có mặt chưa. \"build bị bỏ qua\" là điều sẽ xảy ra nếu chỉ dùng stages, nên rất dễ chọn nhầm."
          },
          {
            "question": "build puts dist/ in cache:, and deploy reads dist/ from the same cache key. There are two runners without a distributed cache. The pipeline is green and /health answers 200, but users still see the previous version. Which fix matches the cause?|||build cất dist/ vào cache:, và deploy đọc dist/ từ cùng cache key đó. Có hai runner, chưa có distributed cache (cache dùng chung giữa các máy). Pipeline xanh, /health trả 200, nhưng người dùng vẫn thấy bản cũ. Cách sửa nào đúng nguyên nhân?",
            "options": [
              "Retry the /health check several more times before the deploy job may turn green|||Gọi /health thêm nhiều lần nữa rồi mới cho job deploy được chuyển sang xanh",
              "Pass dist/ as artifacts, and compare the running version with the commit|||Chuyển dist/ bằng artifacts, và so phiên bản đang chạy với commit",
              "Add policy: pull to the cache of deploy so it cannot change it|||Thêm policy: pull cho cache của deploy để nó không sửa được",
              "Put both jobs in the same stage so they land on one runner|||Đặt hai job vào cùng một stage để chúng rơi vào một runner"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Each runner keeps its own cache, so deploy can pick up an older dist/ left on its machine. artifacts belong to this pipeline and can be fetched by any runner. A smoke test (quick check after deploy) that compares the running version with the commit catches the mistake even when health is fine. policy: pull is tempting because it sounds protective, but it only stops the job from uploading the cache; the old files are still downloaded.|||Mỗi runner giữ cache riêng, nên deploy có thể lấy phải dist/ cũ còn nằm trên máy của nó. artifacts thuộc về đúng pipeline này và runner nào cũng tải được. Một smoke test (kiểm nhanh sau deploy) so phiên bản đang chạy với commit sẽ bắt được lỗi ngay cả khi health vẫn ổn. \"policy: pull\" dễ chọn vì nghe có vẻ an toàn, nhưng nó chỉ ngăn job tải cache LÊN; tệp cũ vẫn được tải về."
          },
          {
            "question": "DEPLOY_TOKEN is Protected and scoped to production. A teammate pushes an unprotected branch with a job that declares environment: production and the tag of an ordinary lab runner. The token arrives empty, and they ask you to untick Protected. What is the right answer?|||DEPLOY_TOKEN bật Protected và có scope (phạm vi) production. Một đồng đội push một nhánh không được bảo vệ, có job khai environment: production và tag của runner lab thường. Token tới nơi bị rỗng, bạn ấy nhờ bạn bỏ tích Protected. Trả lời thế nào cho đúng?",
            "options": [
              "Refuse: unticking it would hand the real token to jobs on that branch|||Từ chối: bỏ tích là trao token thật cho job trên nhánh đó",
              "Agree, because Masked still keeps the token safe from that branch|||Đồng ý, vì Masked vẫn giữ token an toàn trước nhánh đó",
              "Agree, because the environment scope alone blocks other branches|||Đồng ý, vì chỉ riêng environment scope đã chặn nhánh khác",
              "Move the token into variables: in .gitlab-ci.yml for that branch|||Chuyển token vào variables: trong .gitlab-ci.yml cho nhánh đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The empty value is the protection working. The scope matches any job that declares environment: production, and the author of the branch writes that line themselves; Protected is what keeps the variable away from an unprotected branch. Masked only replaces the text in the log, while the job holds the real value and can send it anywhere. \"The scope is enough\" is the tempting option: a scope filters by environment name, not by who wrote the job. To deploy properly: get the change reviewed and merged into a protected branch, and deploy from that pipeline; test the branch with a separate non-production token if needed.|||Giá trị rỗng chính là lớp bảo vệ đang làm việc. Scope khớp với mọi job khai environment: production, mà người viết nhánh tự gõ được dòng đó; Protected mới là thứ giữ biến khỏi nhánh không được bảo vệ. Masked chỉ thay chữ trong log, còn job vẫn cầm giá trị thật và gửi đi đâu cũng được. \"Scope là đủ\" dễ chọn nhất: scope lọc theo tên environment, không theo ai viết job. Muốn deploy đúng cách: đưa thay đổi qua review, merge vào nhánh được bảo vệ rồi deploy từ pipeline đó; cần thử trên nhánh thì dùng token riêng, không phải token production."
          },
          {
            "question": "Before making your portfolio repository public you run gitleaks dir and it reports no leaks. Last week you committed a real token by mistake and removed the file in the next commit. What should you do?|||Trước khi cho repo hồ sơ thành công khai, bạn chạy gitleaks dir và nó báo không thấy gì. Tuần trước bạn lỡ commit một token thật rồi xoá tệp ở commit kế tiếp. Nên làm gì?",
            "options": [
              "Publish it: the file is gone, and the scan has just confirmed that|||Công khai: tệp đã mất, và lần quét vừa xác nhận điều đó",
              "Add the file name to .gitignore, run the dir scan again, then publish|||Thêm tên tệp vào .gitignore, quét dir lại, rồi công khai",
              "Revoke the token first, then scan the history with gitleaks git|||Thu hồi token trước, rồi quét lịch sử bằng gitleaks git",
              "Delete the token again in a new commit with a clearer message|||Xoá token thêm một lần ở commit mới với thông điệp rõ hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "gitleaks dir looks only at the files that exist now. The old commit still holds the value, and gitleaks git reads that history. A real secret must be revoked and reissued first; cleaning the history comes after, because you cannot know who has already copied it. .gitignore is tempting but it only affects files that are not tracked yet; it removes nothing from past commits.|||gitleaks dir chỉ nhìn các tệp đang có. Commit cũ vẫn giữ giá trị đó, và gitleaks git mới đọc lịch sử. Bí mật thật thì phải thu hồi và cấp lại trước; dọn lịch sử làm sau, vì bạn không biết ai đã kịp chép. \".gitignore\" nghe hợp lý nhưng nó chỉ tác động tới tệp chưa được theo dõi; nó không gỡ gì khỏi các commit đã có."
          },
          {
            "question": "You want to tell the interviewer \"my pipeline got faster\". Before: 5 runs, all slower than 4 minutes, 48 tests passed. After: 5 runs, all faster than 2 minutes, 31 tests passed, and you changed both the cache and the test rules. What can you honestly say?|||Bạn muốn nói với người phỏng vấn \"pipeline của em nhanh hơn\". Trước: 5 lượt, lượt nào cũng lâu hơn 4 phút, 48 test đạt. Sau: 5 lượt, lượt nào cũng dưới 2 phút, 31 test đạt, và bạn đã đổi cả cache lẫn luật chạy test. Nói thế nào cho trung thực?",
            "options": [
              "It was more than halved, because the two ranges of five runs do not overlap at all|||Đã giảm hơn một nửa, vì hai khoảng đo của năm lượt hoàn toàn không chồng lên nhau",
              "The cache more than halved it, since caching was the main change|||Cache làm nó giảm hơn một nửa, vì cache là thay đổi chính",
              "Quote only the fastest run after the change as the new duration|||Chỉ nêu lượt nhanh nhất sau khi đổi làm thời lượng mới",
              "No speed-up claim yet: the work differs, so measure again like for like|||Chưa được nói nhanh hơn: khối việc đã khác, phải đo lại cùng việc"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The test count fell from 48 to 31, so part of the time saved may simply be work that was skipped. Two changes at once also hide which one did what. Restore the same set of tests, change one thing, measure several times on each side and keep the raw numbers. \"The ranges do not overlap\" is tempting and is a useful condition, but it is not enough when the two sides did different work.|||Số test tụt từ 48 xuống 31, nên một phần thời gian bớt đi có thể chỉ là việc bị bỏ. Đổi hai thứ cùng lúc còn che mất cái nào gây ra gì. Hãy khôi phục đúng bộ test đó, đổi một thứ, đo nhiều lần mỗi bên và giữ số thô. \"Hai khoảng không chồng nhau\" dễ chọn và đúng là một điều kiện cần, nhưng chưa đủ khi hai bên làm khối việc khác nhau."
          }
        ]
      },
    },
  ],
};
