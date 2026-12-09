/**
 * jgc-02-6 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.6 "The Groovy underneath: script blocks, the sandbox and script approval"
 * (slide EN, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-6-groovy (bản EN: slide-jgc/src/jgc-2-6-groovy.txt).
 * Mã/lệnh chép nguyên từ bài (TuanTu.java chỉ trích đoạn, ghi rõ "excerpt"). Output TIẾNG VIỆT của 03-duyet / 02-tuan-tu /
 * 01-ke-hoach / 04-soi-script ⇒ vẽ lại tiếng Anh, đúng từng dòng/số. Dòng RejectedAccessException là "illustration" như bài ghi.
 */
import { lamDeck, jf, yml, sh, two, three, box, c, ic, icards, cmp, layers, flow, timeline, steps, vsd, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-6', code: 'JGC 2.6', title: 'The Groovy underneath: script, sandbox, approval', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Văn phòng điều phối (controller) nghĩ, tài xế (agent) làm. */
const deskFig = () => {
  const W = 1110, H = 230;
  const bx = (x, y, w, t, s, m, i) => `<rect x="${x}" y="${y}" width="${w}" height="76" rx="11" fill="#fff" stroke="${m}" stroke-width="2.2"/>` + ic(i, { x: x + 12, y: y + 12, s: 26, m }) +
    `<text x="${x + 46}" y="${y + 31}" font-size="17" font-weight="800" fill="${m}">${t}</text><text x="${x + 14}" y="${y + 58}" font-size="13.5" fill="#444">${xe(s)}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('dk')}</defs>`;
  s += bx(0, 76, 190, 'Jenkinsfile', 'text in the repo', '#404040', 'file');
  s += `<rect x="226" y="2" width="610" height="226" rx="14" fill="${hx(B)}0d" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="244" y="28" font-size="16" font-weight="800" fill="${B}">CONTROLLER — the dispatcher’s desk, where the company keys are</text>`;
  s += bx(244, 76, 180, 'CPS interpreter', 'runs Groovy, saves state', B, 'sync');
  s += bx(446, 76, 180, 'Sandbox', 'checks every call', R, 'shield');
  s += bx(648, 76, 170, 'Step', 'sh, junit, readJSON…', O, 'play');
  s += `<text x="244" y="190" font-size="14" fill="#555">not on the allow list ⇒ stop · must resume after a power cut ⇒ CPS</text>`;
  s += bx(880, 76, 230, 'Agent', 'real shell: npm ci, node …', G, 'server');
  s += `<path d="M192,114 H240" stroke="${N}" stroke-width="2.4" marker-end="url(#dk)"/><path d="M426,114 H442" stroke="${N}" stroke-width="2.4" marker-end="url(#dk)"/><path d="M628,114 H644" stroke="${N}" stroke-width="2.4" marker-end="url(#dk)"/><path d="M820,114 H876" stroke="${N}" stroke-width="2.4" marker-end="url(#dk)"/>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.6' }, [
  { cover: true, t: 'The Groovy underneath', sub: 'script blocks, the sandbox and script approval —<br>a Groovy program running on the controller.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Know when you really need a <b>script { }</b> block</li>
<li>Read “<b>not permitted</b> to call a method” — and why you should not just click <b>Approve</b></li>
<li>Know where <b>NotSerializableException</b> comes from</li>
<li>Move logic out so the Jenkinsfile stays <b>short, safe and testable</b></li>
</ul>
${box('First week of the internship', '“Fix the red pipeline.” No test failed. The log mentions <code>RejectedAccessException</code> (“Scripts not permitted to use …”) or <code>java.io.NotSerializableException</code>. Neither is an app bug: both come from <b>how Jenkins runs a Jenkinsfile</b>.', 'lam')}
${box('The bridge', '2.1: the skeleton rejects a bare def or if in steps. 1.2: pipeline Groovy runs on the <b>controller</b>. Read <code>def x = …</code> like JavaScript’s <code>let x = …</code>. Lab 0.1, Node 22+, JDK 17+.', '')}` },

  { t: 'A dispatcher that thinks, drivers that do', body: `
${deskFig()}
${two(box('Picture it', 'A Jenkinsfile is a printed itinerary. The <b>dispatch office</b> (controller) reads it line by line, works out “if this then that”, and only then sends a <b>driver</b> (agent) to do real work such as sh. Your Groovy computing happens at the dispatcher’s own desk.', 'lam'),
      icards([
        ['shield', 'So: a sandbox', 'The office limits what you may do at that desk.', R],
        ['sync', 'So: CPS', 'The office keeps notes to resume after a power cut.', B],
      ], 1))}` },

  { t: 'When you need script { }', body: `
${cmp(['You want to', 'Use the built-in', 'Need script only when'], [
    ['Run a stage per branch or tag', '<code>when</code> (2.2)', 'Almost never'],
    ['Run several versions in parallel', '<code>matrix</code> (2.3)', 'The list is only known at run time'],
    ['Act on failure', '<code>post</code> (2.5)', 'You must catch midway and go on (try catchError first)'],
    ['Put a command’s output in a variable', 'none', '<code>sh(returnStdout: true, …)</code>'],
    ['Get the exit code and decide yourself', 'none', '<code>sh(returnStatus: true, …)</code>'],
  ], { fs: 17.5, kw: 330, hm: ['#404040', B, O] })}
${three(box('An escape hatch', 'Pipeline Syntax: most declarative pipelines should not need it; a large or complex script block belongs in a shared library (5.1).', 'lam'),
    box('returnStatus / returnStdout', 'returnStatus: the code is returned instead of thrown — <b>check it</b>. returnStdout: call <code>.trim()</code> to drop the trailing newline.', ''),
    box('Scope', 'A def lives only in its script block. For a later stage use <code>env.NAME</code> — always a string: assign 3, read back "3".', ''))}` },

  { t: 'A script block you will meet in projects', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = readFile('package.json')
          def m = (chu =~ /version.: .([0-9.]+)/)
          def phienBan = m[0][1]
          sh 'npm ci'
          def moiTruong = 'khong-deploy'
          if (env.BRANCH_NAME == 'main') {
            moiTruong = 'production'
          } else if (env.BRANCH_NAME.startsWith('release/')) {
            moiTruong = 'staging'
          }
          env.IMAGE_TAG = "\${phienBan}-\${env.BUILD_NUMBER}"
          env.MOI_TRUONG = moiTruong
          echo "tag=\${env.IMAGE_TAG} moi truong=\${env.MOI_TRUONG}"
        }
      }
    }
  }
}`, { fs: 11.5, hl: [8, 10, 14] }) + `<p class="cap" style="margin:0"><b>b26/Jenkinsfile.truoc</b> (“truoc” = before; moiTruong = environment). Not run (no Jenkins).</p>`,
    icards([
      ['bug', '1 · A Matcher crosses a step', '<code>=~</code> creates a Matcher, still alive at <code>sh \'npm ci\'</code>.', R],
      ['file', '2 · The rule lives in the Jenkinsfile', 'Testing it means running the whole pipeline.', O],
      ['x', '3 · null in a plain job', 'No multibranch ⇒ <code>BRANCH_NAME</code> unset ⇒ <code>.startsWith</code> on null fails.', P],
    ], 1) +
    box('Trap — a whole stage in script', 'if replaces when, try replaces post: structure, linter, skipped-stage display lost. Write <b>one sentence</b> on what declarative lacks — no answer, no block.', 'do2'), 'hai') },

  { t: 'The sandbox: a list of what may be called', body: `
${flow([
    { t: '1 · The script calls', s: 'e.g. fetching the Jenkins root', mau: B },
    { t: '2 · On the list?', s: 'yes: it runs, you notice nothing', mau: G },
    { t: '3 · No: halt at once', s: 'build red, signature queued', mau: R },
    { t: '4 · An admin reviews', s: 'In-process Script Approval', mau: P },
  ], { h: 104, fs: 18 })}
${two(jf(`script {
  def j = jenkins.model.Jenkins.instance
  echo "so job: \${j.items.size()}"
}`, { fs: 17, hl: [2] }) + `<p class="cap" style="margin:0">Blocked: reaches into internal APIs. Not run (needs Jenkins). “so job” = number of jobs.</p>`,
    box('Script Security plugin', 'Two systems: <b>script approval</b> and <b>Groovy sandboxing</b>; Pipeline enables the sandbox by default. Every method call, object construction and field access is checked against a whitelist of <b>signatures</b> (kind, class, method, parameter types).', 'lam') +
    box('Best Practices page', 'Using <code>Jenkins.instance</code> in a pipeline indicates misuse. For job information, look for an existing step or ask your administrator.', 'do2'), 'r46')}` },

  { t: 'Where the blocked signature appears', body: `
${sh(`org.jenkinsci.plugins.scriptsecurity.sandbox.RejectedAccessException: Scripts not permitted to use staticMethod jenkins.model.Jenkins getInstance`, { title: 'Console Output — an illustration of the shape, not output from the authoring machine', fs: 11.5 })}
<p class="cap" style="margin:0">Search the red build’s log for <b>RejectedAccessException</b> or <b>Scripts not permitted</b>; scroll sideways — everything after “to use” is the signature.</p>
${cmp(['Piece', 'What it is', 'Meaning in this example'], [
    ['<code>staticMethod</code>', 'Kind of call', 'Called on the class, no object needed. Others: <code>method</code> (of an object), <code>new</code> (construction), <code>field</code> (field access).'],
    ['<code>jenkins.model.Jenkins</code>', 'Class', 'The Jenkins root class.'],
    ['<code>getInstance</code>', 'Method name', 'Your code says <code>.instance</code>; Groovy turns it into a call to getInstance().'],
  ], { fs: 17, kw: 230, hm: ['#404040', B, O] })}
${box('Find the calling line', 'Parameter types follow the method name; with <code>new</code> they follow the class. The wording may not match your code (instance vs getInstance) — search your Jenkinsfile by <b>class name and property name</b>.', 'lam')}` },

  { t: 'Three things newcomers get wrong', body: `
${icards([
    ['user', 'Admins are sandboxed too', 'Pipelines written by an administrator are restricted just the same. The sandbox does not ask who wrote the file.', B],
    ['lock', 'Sandbox off is no quick unlock', 'An unsandboxed script needs an administrator to approve the <b>entire script</b> — and it can call internal APIs directly.', R],
    ['layers', 'Approval is not per job', 'An approved signature applies <b>wherever</b> Jenkins uses that sandbox — not just your job.', O],
  ], 3)}
${cmp(['03-duyet.mjs', 'What happened'], [
    ['1 · nothing extra approved yet', 'web/main: <span class="do">HALTED</span> at “staticMethod jenkins.model.Jenkins getInstance”'],
    ['2 · admin approves the pending signature, rerun', 'web/main: <span class="do">HALTED</span> at “method hudson.model.ItemGroup getItems”'],
    ['3 · approve the new one too', 'web/main: <span class="xanh">ran all 3 calls</span>'],
    ['4 · ANOTHER team’s job, nobody approved anything for it', 'thanh-toan/pr-12: <span class="do">ran all 2 calls</span>'],
  ], { fs: 16, kw: 390, hm: ['#404040', R] })}
<p class="cap" style="margin:0">Try it 1 — SIMULATION · ${TR}. Keeps: an unknown signature halts; it runs after approval; the approved list is <b>shared</b>, not per job. Ignores the real (far longer) list, user permissions and exact signature naming.</p>` },

  { t: 'Why you do not approve blindly', body: two(
    box('One Approve reveals the next', 'Step 2: people keep clicking Approve until green. Step 4: the <b>payments team</b> asked for nothing, yet their pull request can now call those methods.', 'do2') +
    cmp(['Choice on the page', 'Effect'], [
      ['Approve', 'Allows the signature everywhere.'],
      ['Deny', 'Keeps it blocked.'],
      ['Approve + permission check', '“Approve assuming permissions check”. Documented example <code>getItems()</code>: allowed only when the user running the script holds the matching permission — approving outright may show jobs they cannot see.'],
    ], { fs: 15.5, kw: 150, hm: ['#404040', B] }),
    cmp(['Pending signature involves', 'Risk', 'What to do'], [
      ['<code>jenkins.model.Jenkins</code>', 'The door to the whole system', 'Deny, find a step instead'],
      ['<code>java.io.File</code>', 'Reads/writes the controller’s disk, where JENKINS_HOME is', 'Deny, use <code>readFile</code> (a workspace file)'],
      ['<code>"cmd".execute()</code>', 'Starts a process on the controller, not the agent', 'Deny, use <code>sh</code>'],
      ['Pure string or list handling', 'Usually low — still read the class name', 'Can a step or external script do it?'],
    ], { fs: 15, kw: 170, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">The lesson’s review aid, not an official Jenkins classification.</p>` +
    box('You are not the one who clicks Approve', 'Change the code so none is needed — or tell the admin which method, what for, and why there is no other way.', 'lam'), 'hai') },

  { t: 'The sandbox has been bypassed before', body: `
${timeline([
    ['08/01/2019', 'Security advisory', ['SECURITY-1266', 'CVE-2019-1003000/1/2']],
    ['compilation', 'Bypassed via @Grab', ['annotations at the', 'compilation phase']],
    ['fixed in', 'Script Security 1.50', ['Pipeline: Groovy 2.61.1', 'Declarative 1.3.4.1']],
    ['… 2026', 'More bypass fixes', ['listed on the Script', 'Security plugin page']],
  ], { h: 222 })}
${two(box('Who could exploit it', 'Users with <b>Overall/Read</b>, or anyone able to control a Jenkinsfile or a sandboxed shared library, could execute <b>arbitrary code on the controller</b>. A sandbox is one barrier, not an absolute wall.', 'do2'),
      cmp(['Defence', ''], [
        ['Update plugins', 'Follow the security advisories (lesson 5.3).'],
        ['Editing = running code', 'Strangers’ PRs never build on a Jenkins with real secrets (3.3).'],
        ['Trusted library', 'Runs outside the sandbox: whoever can push gets unlimited access.'],
      ], { fs: 16, kw: 180, hm: ['#404040', '#404040'] }))}` },

  { t: 'CPS: Jenkins must “save the game” midway', body: `
${flow([
    { t: '1 · Groovy runs', s: 'assigns variables, branches', mau: B },
    { t: '2 · An asynchronous step', s: 'e.g. sh: wait for the agent', mau: O },
    { t: '3 · Save program.dat', s: 'every live variable must serialize', mau: R },
    { t: '4 · Controller restarts', s: 'reads program.dat, continues', mau: G },
  ], { h: 110, fs: 18 })}
${two(box('Why', 'A build can last hours — e.g. waiting for someone to approve a deploy. If the controller restarts, Jenkins wants to <b>resume, not start over</b>. So it applies a <b>CPS</b> (continuation-passing style) transform: “the rest of the work” is held as data, and the state — local variables included — is saved to <code>program.dat</code> in the build directory.', 'lam'),
      box('A game with a save button', 'To save, every item in your bag must be writable as data. <b>One unwritable item and saving fails.</b> Writing an object as bytes so it can be rebuilt later is called <b>serialization</b>. Step 3 failing = <code>NotSerializableException</code>.', ''))}` },

  { t: 'Try it 2: what can be written, what cannot', body: two(
    jf(`      case "matcher", "chuoi" -> {
        Matcher m = Pattern.compile("\\"version\\": \\"([^\\"]+)\\"").matcher(chu);
        if (!m.find()) throw new IllegalStateException("không thấy version");
        bien.put("chu", chu);
        if (args[0].equals("matcher")) bien.put("m", m);        // keep the whole match object
        else bien.put("phienBan", m.group(1));                  // keep only the extracted string
        try {
          ghi(bien);
          System.out.println("ghi được, các biến: " + bien.keySet());
        } catch (NotSerializableException e) {
          System.out.println("KHÔNG ghi được: " + e);
        }
      }`, { fs: 11, lang: 'java', hl: [5, 6] }) + `<p class="cap" style="margin:0"><b>TuanTu.java</b>, excerpt (modes luu = save, tiep = resume, matcher, chuoi = string). Plain Java, NOT Jenkins.</p>` +
    jf(`#!/usr/bin/env bash
# Each java command is a separate process, like the controller before and after a restart.
set -euo pipefail
cd "$(dirname "$0")"
JAVA="\${JAVA:-java}"
trap 'rm -f program.dat' EXIT
for viec in luu tiep matcher chuoi; do
  "$JAVA" TuanTu.java "$viec"
done`, { fs: 11, lang: 'bash' }) + `<p class="cap" style="margin:0"><b>02-tuan-tu.sh</b></p>`,
    cmp(['./02-tuan-tu.sh, JDK 21', 'Printed'], [
      ['luu (save)', 'wrote {buocDaXong=1, phienBan=1.4.0}, then the process EXITED'],
      ['tiep (resume)', 'a NEW process read back {buocDaXong=1, phienBan=1.4.0} · continues from step 2'],
      ['matcher', '<span class="do">could NOT write: java.io.NotSerializableException: java.util.regex.Matcher</span>'],
      ['chuoi', '<span class="xanh">written, variables: [chu, phienBan]</span>'],
    ], { fs: 14.5, kw: 110, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Each run first prints “SIMULATION (not real Jenkins): Java serialization — &lt;mode&gt;” · ${TR}.</p>` +
    box('What carries over', 'The real Jenkins message is longer — but the class after <b>NotSerializableException</b> names the unwritable object.', 'lam'), 'r64') },

  { t: 'Fixing NotSerializableException', body: two(
    icards([
      ['term', '1 · Do not process data in Groovy', 'Let a script on the agent do it, or a step such as readJSON. Groovy only receives strings.', G],
      ['box', '2 · Wrap it in a @NonCPS method', 'The awkward object is born and dies inside the method, which returns a string.', B],
      ['warn', '3 · Drop the reference', 'After taking the value, set <code>m = null</code>. Works, but the next editor can easily break it.', O],
    ], 1) + `<p class="cap" style="margin:0">In order of preference.</p>`,
    jf(`@NonCPS
String docPhienBan(String chu) {
  def m = (chu =~ /version.: .([0-9.]+)/)
  return m ? m[0][1] : null
}`, { fs: 16, hl: [1] }) + `<p class="cap" style="margin:0">Outside the pipeline { } block; call it inside script: <code>def phienBan = docPhienBan(readFile('package.json'))</code>. Not run (needs Jenkins). @NonCPS = run straight through like ordinary Groovy.</p>` +
    cmp(['@NonCPS: hard rules', ''], [
      ['No steps inside', 'sh, node, sleep… or other CPS methods'],
      ['Serializable in/out', 'parameters and return values; awkward objects stay local'],
      ['Still sandboxed', 'calls inside are still checked'],
    ], { fs: 16, kw: 190, hm: ['#404040', '#404040'] }), 'r46') },

  { t: 'When @NonCPS rules are broken', body: `
${sh(`expected to call WorkflowScript.compileOnPlatforms but wound up catching node`, { title: 'copied from the CPS Method Mismatches page — not output from the authoring machine', fs: 16 })}
${two(box('The method only does part of the work', 'Call a step from inside a @NonCPS method and it “runs” but stops short. The log warning starts <b>expected to call … but wound up catching …</b>.', 'do2') +
      box('Two more stumbles (same page)', 'Calling a step in a <b>constructor</b>; passing a <b>closure</b> (a { … } block used as a value) to a library method that is not CPS-transformed, such as <code>toSorted</code>.', 'lam'),
    vsd('<p style="margin:0;font-size:19px">Answer NotSerializableException by <b>saving less</b>: the durability level <code>PERFORMANCE_OPTIMIZED</code> (how often Jenkins writes to disk).</p>',
      '<p style="margin:0;font-size:19px">Fix the code that holds the unwritable object. The documentation advises against using durability to dodge serialization problems.</p>', '✗ Trap', '✓ Right') +
    box('Interview note', 'Why no sh inside @NonCPS? Non-CPS code may not call CPS code: <b>it cannot pause</b>. Putting @NonCPS everywhere is the common mistake.', ''))}` },

  { t: 'Keep logic out of the Jenkinsfile', body: `
${box('Pipeline Best Practices, in one idea', 'Use Groovy to <b>connect actions</b>, not as the main functionality of the pipeline. Groovy always runs on the controller, spending memory and CPU on the machine the whole company shares. Avoid <b>JsonSlurper</b> (call <code>jq</code> in sh); no HTTP requests from Groovy (use <code>curl</code> on an agent).', 'lam')}
${cmp(['Kind of work', 'Where it goes', 'Testable without Jenkins?'], [
    ['Stage order, conditions, cleanup', 'Declarative blocks in the Jenkinsfile', '<span class="do">No</span>'],
    ['Build and deploy command sequences', 'Scripts in <code>ci/*.sh</code>', '<span class="xanh">Yes</span>'],
    ['Branching rules, JSON reading', 'A Node or Java file with tests', '<span class="xanh">Yes</span>'],
    ['Glue repeated across repos', 'Shared library (lesson 5.1)', 'Needs extra setup'],
  ], { fs: 18, kw: 380, hm: ['#404040', B, G] })}
${box('Seen before', '“Logic is code, the CI file just calls it”: GitHub Actions 12.3 (JavaScript and Docker actions); when bash stops being the right tool: Linux &amp; Bash 7.5.', '')}` },

  { t: 'Try it 3: move the rule to Node', body: `
${jf(`// Rule for the image tag and deploy environment. Pure function: no file reading, knows nothing about Jenkins.
export function lapKeHoach({ phienBan, nhanh, soBuild }) {
  if (!/^\\d+\\.\\d+\\.\\d+$/.test(phienBan)) throw new Error(\`phiên bản lạ: \${phienBan}\`);
  let moiTruong = 'khong-deploy';
  if (nhanh === 'main') moiTruong = 'production';
  else if (nhanh.startsWith('release/')) moiTruong = 'staging';
  return { tag: \`\${phienBan}-\${soBuild}\`, moiTruong };
}`, { fs: 13, lang: 'javascript' })}
<p class="cap" style="margin:0"><b>ci/luat.mjs</b> — the rule (“luat”), a pure function: same input, same output, no file reading (“phiên bản lạ” = odd version).</p>
${yml(`{ "name": "labflow", "version": "1.4.0", "private": true, "type": "module" }`, { fs: 13, lang: 'json' })}
<p class="cap" style="margin:0"><b>b26/package.json</b>; also create folders ci and test.</p>
${two(jf(`// The wiring: read package.json + environment variables, print the plan as JSON.
import fs from 'node:fs';
import { lapKeHoach } from './luat.mjs';

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
console.log(JSON.stringify(lapKeHoach({
  phienBan: version,
  nhanh: process.env.BRANCH_NAME ?? '',
  soBuild: process.env.BUILD_NUMBER ?? 'local',
})));`, { fs: 11.5, lang: 'javascript' }) + `<p class="cap" style="margin:0"><b>ci/ke-hoach.mjs</b> — the wiring (“plan”).</p>`,
    box('Why split it', 'The rule is testable with plain <code>node --test</code>; the wiring only reads package.json and BRANCH_NAME / BUILD_NUMBER.', 'lam'), 'r64')}` },

  { t: 'The tests for the rule', body: `
${jf(`import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lapKeHoach } from '../ci/luat.mjs';

const goc = { phienBan: '1.4.0', soBuild: '37' };

test('main thì lên production', () => {
  assert.deepEqual(lapKeHoach({ ...goc, nhanh: 'main' }), { tag: '1.4.0-37', moiTruong: 'production' });
});

test('release/* thì lên staging', () => {
  assert.equal(lapKeHoach({ ...goc, nhanh: 'release/1.4' }).moiTruong, 'staging');
});

test('nhánh khác, kể cả tên giống main, thì không deploy', () => {
  for (const nhanh of ['feat/main', 'main-cu', '']) {
    assert.equal(lapKeHoach({ ...goc, nhanh }).moiTruong, 'khong-deploy');
  }
});

test('phiên bản có ký tự lạ bị từ chối', () => {
  assert.throws(() => lapKeHoach({ ...goc, nhanh: 'main', phienBan: '1.0.0; id' }), /phiên bản lạ/);
});`, { fs: 12, lang: 'javascript', hl: [16, 22] })}
<p class="cap" style="margin:0"><b>test/ke-hoach.test.mjs</b> — test names: main goes to production · release/* goes to staging · other branches, even names like main, do not deploy · a version with odd characters is rejected.</p>` },

  { t: 'Running the pipeline logic on your machine', body: `
${jf(`#!/usr/bin/env bash
# Run the pipeline logic ON YOUR OWN MACHINE, no Jenkins needed.
set -euo pipefail
cd "$(dirname "$0")"
for nhanh in main release/1.4 feat/dat-phong; do
  printf '%-16s ' "$nhanh"
  BRANCH_NAME="$nhanh" BUILD_NUMBER=37 node ci/ke-hoach.mjs
done
echo '--- test'
node --test --test-reporter=tap test/ke-hoach.test.mjs | grep -E '^(ok|not ok|# pass|# fail)'`, { fs: 12.5, lang: 'bash' })}
${two(sh(`main             {"tag":"1.4.0-37","moiTruong":"production"}
release/1.4      {"tag":"1.4.0-37","moiTruong":"staging"}
feat/dat-phong   {"tag":"1.4.0-37","moiTruong":"khong-deploy"}
--- test`, { title: './01-ke-hoach.sh — real run, macOS arm64, Node 26.8.1', fs: 12.5 }) +
    box('Three deploy paths, one command, no push', 'Test 3 catches <code>feat/main</code> mistaken for main; test 4 rejects an odd version before it becomes a tag name.', 'lam'),
    cmp(['Test (name translated)', 'TAP'], [
      ['main goes to production', '<span class="xanh">ok 1</span>'],
      ['release/* goes to staging', '<span class="xanh">ok 2</span>'],
      ['other branches, even names like main, do not deploy', '<span class="xanh">ok 3</span>'],
      ['a version with odd characters is rejected', '<span class="xanh">ok 4</span>'],
    ], { fs: 15, hm: ['#404040', G] }) + `<p class="cap" style="margin:0"># pass 4 · # fail 0 · ${TR}. moiTruong = environment, khong-deploy = no deploy.</p>`)}` },

  { t: 'Now the Jenkinsfile only calls and receives', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Cai dat') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = sh(returnStdout: true, script: 'node ci/ke-hoach.mjs').trim()
          def keHoach = readJSON(text: chu, returnPojo: true)
          env.IMAGE_TAG = keHoach.tag
          env.MOI_TRUONG = keHoach.moiTruong
        }
        echo "tag=\${env.IMAGE_TAG} moi truong=\${env.MOI_TRUONG}"
      }
    }
  }
}`, { fs: 12.5, hl: [12, 13] }) + `<p class="cap" style="margin:0"><b>b26/Jenkinsfile</b> (“Cai dat” = install). Not run (needs Jenkins).</p>`,
    icards([
      ['puzzle', 'readJSON', 'Pipeline Utility Steps plugin (must be installed). <code>returnPojo: true</code> ⇒ a Java LinkedHashMap / ArrayList; default is a json-lib object.', B],
      ['shield', 'Single-quoted sh', 'The script reads BRANCH_NAME from the environment: the branch name (chosen by whoever pushed) is never pasted into shell code (4.3).', G],
      ['check', 'Fails towards safety', 'Non-multibranch job ⇒ BRANCH_NAME empty ⇒ the script returns <b>khong-deploy</b> (no deploy).', O],
    ], 1), 'r64') },

  { t: 'Scanning a Jenkinsfile you are handed', body: `
${jf(`const DAU_HIEU = [
  [/=~/, 'toán tử =~ tạo Matcher (không tuần tự hoá được)'],
  [/JsonSlurper/, 'JsonSlurper chạy trên controller'],
  [/Jenkins\\.(instance|getInstance)/, 'chạm API nội bộ của Jenkins'],
  [/new\\s+(java\\.io\\.)?File\\b/, 'new File đọc đĩa của controller'],
  [/^(if|else|for|while)\\b|^\\}\\s*else/, 'rẽ nhánh / vòng lặp: nên là mã có test'],
];`, { fs: 14 })}
<p class="cap" style="margin:0"><b>04-soi-script.mjs</b>, excerpt — the warning signs (it reuses doc-jf.mjs from b21 to find script { } blocks): =~ creates a Matcher (not serializable) · JsonSlurper runs on the controller · touches Jenkins’ internal API · new File reads the controller’s disk · branching / loops: should be tested code.</p>
${two(cmp(['node 04-soi-script.mjs', 'Found'], [
      ['Jenkinsfile.truoc', '1 script block, 12 statements/blocks inside<br>– =~ creates a Matcher (not serializable) <b>(1)</b><br>– branching / loops: should be tested code <b>(2)</b>'],
      ['Jenkinsfile', '1 script block, 4 statements/blocks inside — no warning'],
    ], { fs: 16, kw: 170, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">“TEXT SCAN (not a Groovy compiler)” · ${TR}.</p>`,
    box('Where to read carefully — not a verdict', 'It only matches text: it does not know what the sandbox will block or which variables survive a step.', 'do2'), 'r64')}` },

  { t: 'Try it on your own Jenkins', body: two(
    steps([
      'Install the <b>Pipeline Utility Steps</b> plugin',
      'On a trial branch of labflow: copy ci/, test/ and the new Jenkinsfile from b26; keep labflow’s own package.json and lock file',
      'Commit, push, point a trial job at that branch, run it',
      'Add a stage with <code>sh \'sleep 90\'</code>, run it, and restart the controller midway',
    ]) +
    sh(`docker compose restart jenkins
docker compose logs --tail=50 jenkins`, { title: 'reference — in jgc-lab/lab (not run in the lesson)', fs: 15 }),
    box('You should see', 'The release stage prints <code>tag=…</code> and <code>moi truong=…</code>. After the restart the unfinished build <b>reappears and continues</b> instead of starting at the first stage. A version that is not three dot-separated numbers fails the stage on purpose.', 'lam') +
    box('Done when', 'Console Output shows the build continuing after the controller came back — and you did not have to approve any signature.', 'xanh') +
    box('No Jenkins on the authoring machine', 'This part was not run in the lesson; it does not use Docker either.', ''), 'r46') },

  { t: 'What if…', to: true, body: `
${icards([
    ['history', 'Replay green, main red?', 'Same Jenkins ⇒ different inputs. Replay runs the text you edited (not committed), maybe on an older commit. Compare the Jenkinsfile text, the checked-out commit, and variables such as BRANCH_NAME. If the Replay edit is the fix, copy it back and commit.', B],
    ['server', 'Green on test Jenkins, red on the real one?', 'Two servers: each has its own approved signatures, plugin versions may differ. RejectedAccessException ⇒ compare the signature on both approval pages; otherwise compare plugin versions.', O],
    ['sync', 'Jenkins rebuilt from scratch?', 'Hand-clicked approvals may be gone. A pipeline that needs none is ready immediately.', R],
    ['user', 'SWP391 team uses Jenkins?', 'Keep the Jenkinsfile as a few stages calling scripts: teammates run ci/*.sh on their machines without learning Groovy.', G],
  ], 2)}` },

  { t: 'Three platforms, and cuongthai.com', body: `
${cmp(['', 'Jenkins', 'GitHub Actions', 'GitLab CI'], [
    ['Logic written in the CI file', 'Groovy (script blocks, scripted)', 'Short <code>${{ }}</code> expressions and shell', 'YAML, rules and shell'],
    ['Where your code runs', 'Groovy on the <b>controller</b>, sh on the agent', 'Steps run on the runner', 'script runs on the runner'],
    ['As logic grows', 'External scripts, shared library', 'External scripts, actions', 'External scripts, include'],
  ], { fs: 17, kw: 250, hm: ['#404040', O, '#404040', P] })}
<p class="cap" style="margin:0"><b>ci/ke-hoach.mjs runs on all three</b>; only the names of the branch and build-number variables change — pays off in chapter 9 (porting the pipeline).</p>
${two(box('cuongthai.com', 'Deployment is a script run by hand on the home machine; GitHub Actions runs lint and typecheck. No Jenkins ⇒ no sandbox or CPS to worry about; a controller just to run that script adds a machine to patch and back up.', 'lam'),
      box('The habit worth carrying over', 'Logic lives in a script you can try. The <b>23/09/2026</b> lesson — the script pushed HEAD as of push time instead of the deployed commit — is the kind of rule that deserves its own check.', 'xanh'))}` },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['eye', 'Jenkinsfile via PRs', 'Reviewers question long script blocks.', B],
      ['key', 'Approval = admins', 'A record of signature, who asked, why; prune unused ones.', R],
      ['book', 'Versioned shared library', 'Push access to a trusted library locked like admin access.', P],
      ['bug', 'Intern tasks', 'NotSerializableException · JSON parsing → script · remove Jenkins.instance.', O],
    ], 4)}
${cmp(['Level', 'Question → core answer', 'Common mistake'], [
    ['Intern', 'script block for? → a Groovy region for what declarative lacks (command output, dynamic loops); keep it short. Not the whole pipeline: structure lost, Groovy on the controller.', '“it runs on the agent”'],
    ['Fresher', '“Scripts not permitted to use…”? → read the signature, find the line, replace with a step or agent-side script; else ask an admin with reasons. Approved ⇒ applies broadly.', '“turn the sandbox off”'],
    ['1–2 yrs', 'NotSerializableException? → CPS saves state; variables alive across a step must serialize. Drop the object or @NonCPS (which cannot call steps: it cannot pause).', '@NonCPS everywhere'],
    ['3+ yrs', 'Govern approval and libraries? → sandbox on, approve sparingly, privileged work in a small reviewed trusted library, locked push, follow advisories.', 'sandbox seen as enough'],
  ], { fs: 15.5, kw: 80, hm: ['#404040', O, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>script { }</b> is an escape hatch: open it only when declarative truly lacks something</li>
<li>Pipeline Groovy runs on the <b>controller</b>, in a <b>sandbox</b> that checks every call</li>
<li>An approved signature applies <b>broadly</b>: change the code first, ask for approval last</li>
<li>The sandbox has been bypassed (08/01/2019 and later): <b>update plugins</b>, control who edits Jenkinsfiles</li>
<li>Variables alive across a step must <b>serialize</b>; @NonCPS only for pure computation</li>
<li>Logic in <b>tested scripts</b>; the Jenkinsfile only connects steps</li>
</ul>
${box('Next', '<b>Chapter 3 · 3.1 — agent { docker } and dockerfile agents</b>: run every stage inside a container image you choose.', 'lam')}` },
]);
