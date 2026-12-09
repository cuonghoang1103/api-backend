/**
 * jgc-05-4 — Jenkins & GitLab CI · Chapter 5 · Lesson 5.4 "Notifications, the UI and its successors"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s05-jenkins-at-team-scale.mjs › jgc-5-4-thong-bao-giao-dien.
 * Jenkinsfile / YAML / JS chép nguyên (cú pháp ${…} thật của Groovy viết \${…}). Output 01-trang-thai, 02-gui-thu, 03-xu-huong,
 * 04-restart, 05-doc-yaml in TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh, ghi "Vietnamese output translated" (HỎNG = BROKEN, ĐÃ SỬA =
 * FIXED, CÓ TEST HỎNG = FAILING TESTS). Jenkins: bài ghi "Not run" ⇒ "reference" + câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, three, box, c, icards, cmp, layers, flow, steps, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-05-4', code: 'JGC 5.4', title: 'Notifications, the UI and its successors', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const run = '<span class="xanh">RUNS</span>', dot = '<span style="color:#aaa">·</span>';

/* Dải 10 build #31–#40: màu kết quả + tin nhắn của script. */
const strip = () => {
  const W = 1110, H = 150, res = ['S', 'S', 'F', 'F', 'A', 'S', 'U', 'F', 'S', 'S'], msg = ['', '', 'BROKEN', '', '', 'FIXED', 'FAILING TESTS', 'BROKEN', 'FIXED', ''];
  const M = { S: ['#e3f4e9', G, 'SUCCESS'], F: ['#fbe1de', R, 'FAILURE'], A: ['#eeeeee', '#888', 'ABORTED'], U: ['#fff3c4', '#b08a00', 'UNSTABLE'] };
  const bw = 104;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  res.forEach((r, i) => {
    const x = i * (bw + 7.3), [f, m, t] = M[r];
    s += `<rect x="${x}" y="4" width="${bw}" height="62" rx="9" fill="${f}" stroke="${m}" stroke-width="2"/>` +
      `<text x="${x + bw / 2}" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">#${31 + i}</text>` +
      `<text x="${x + bw / 2}" y="52" text-anchor="middle" font-size="13" font-weight="700" fill="${m}">${t}</text>`;
    if (msg[i]) {
      const mm = msg[i] === 'FIXED' ? G : msg[i] === 'BROKEN' ? R : '#b08a00';
      s += `<path d="M${x + bw / 2},70 V92" stroke="${mm}" stroke-width="2.2"/>` +
        `<rect x="${x + 4}" y="94" width="${bw - 8}" height="${msg[i].length > 8 ? 46 : 30}" rx="15" fill="#fff" stroke="${mm}" stroke-width="2"/>`;
      const words = msg[i].split(' ');
      if (words.length > 1) s += `<text x="${x + bw / 2}" y="113" text-anchor="middle" font-size="12.5" font-weight="800" fill="${mm}">${words[0]}</text><text x="${x + bw / 2}" y="130" text-anchor="middle" font-size="12.5" font-weight="800" fill="${mm}">${words.slice(1).join(' ')}</text>`;
      else s += `<text x="${x + bw / 2}" y="114" text-anchor="middle" font-size="13" font-weight="800" fill="${mm}">${msg[i]}</text>`;
    }
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Jenkins at team scale', bai: '5.4' }, [
  { cover: true, t: 'Notifications, the UI<br>and its successors', sub: 'Email/chat notifications, build history, Blue Ocean,<br>Replay and Restart from Stage.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>Tell the team about a broken build <b>without flooding</b> them — notify only on status change</li>
<li>Read build history and test trends; know Blue Ocean’s status</li>
<li>Pick the right rerun: <b>Replay</b> vs <b>Restart from Stage</b></li>
</ul>
${two(box('First week of an internship', 'The chat channel holds hundreds of “build SUCCESS” messages nobody reads. Wednesday morning: main has been red since the evening before and nobody knows. Mentor: “Fix the notifications, and find out why it went red”.', 'do2'),
    box('Analogy: a fire alarm', 'Ringing every hour “still no fire” ⇒ people remove the battery within a week. A good alarm rings when smoke starts, and gives a <b>different sound</b> when it is safe again.', 'lam'))}
<p class="cap" style="margin:0">↪ GitHub Actions 15.4: read a red run from the outside in, measure flaky tests. Lesson 2.5 taught post, junit and ci/test-bao-cao.sh, ci/dong-goi.sh — here: what changed/fixed compare against, where to send, what the UI lets you do after red.</p>` },

  { t: 'changed, fixed, regression: compared with what?', body: `
${cmp(['Condition', 'What the plugin source checks', 'Very first run'], [
    ['<code>changed</code>', 'this result differs from the result of the <b>last completed run</b>', 'runs'],
    ['<code>fixed</code>', 'this run is SUCCESS and the previous was FAILURE or UNSTABLE', 'does not run'],
    ['<code>regression</code>', 'this run is worse than the previous one', 'does not run'],
  ], { fs: 19, kw: 160, km: '#404040', hm: ['#404040', B, G] })}
${two(box('Where people trip', 'The “last completed run” may be <b>ABORTED</b>. An aborted run says nothing about the code — neither passed nor failed — but for these three conditions it is still “the previous run”.', 'do2'),
    box('Docs vs source', 'Pipeline Syntax: regression = red, yellow or aborted after green. The source on master (read 8 Dec 2026) only checks “worse than the previous run”, so yellow → red counts too. Try it on your version before relying on it.', 'lam'))}
${flow([
    { t: '1 · Says anything?', s: 'aborted ⇒ silence', mau: '#777' },
    { t: '2 · Last meaningful?', s: 'step back over aborted runs', mau: B },
    { t: '3 · Different?', s: 'same ⇒ silence', mau: O },
    { t: '4 · Which way?', s: 'broken / fixed', mau: G },
  ], { h: 100, fs: 18 })}` },

  { t: 'Program 01: ten builds, how many messages?', body: `
${strip()}
${cmp(['build', '#31', '#32', '#33', '#34', '#35', '#36', '#37', '#38', '#39', '#40'], [
    ['changed', run, dot, run, dot, run, run, run, run, run, dot],
    ['fixed', dot, dot, dot, dot, dot, '<span class="do">·</span>', dot, dot, run, dot],
    ['regression', dot, dot, run, dot, run, dot, run, run, dot, dot],
  ], { fs: 15, kw: 110, km: '#404040', hm: ['#404040', '#404040', '#404040', '#404040', '#404040', '#404040', '#404040', '#404040', '#404040', '#404040', '#404040'] })}
${two(box('Messages if sent in…', '<code>always</code> = 10 · <code>failure</code> = 3 · <code>changed</code> = 7 · <b>ci/thong-bao.mjs = 5</b> (the strip above).', 'xanh'),
    box('Simulation', 'lich-su.json is INVENTED history; rules from Changed/Fixed/Regression.groovy; #31 = first run of the job. ' + TR + '.', ''))}` },

  { t: 'Trap: “fixed” means “no longer red”?', body: two(
    stageView(['#33', '#34', '#35', '#36'], [
      { n: 'result', st: ['fail', 'fail', 'skip', 'ok'], t: ['FAILURE', 'FAILURE', 'ABORTED', 'SUCCESS'] },
      { n: 'fixed', st: ['wait', 'wait', 'wait', 'fail'], t: ['', '', '', 'does not run'] },
      { n: 'script', st: ['fail', 'wait', 'wait', 'ok'], t: ['BROKEN', '', '', 'FIXED'] },
    ], { w: 620, nw: 100, rh: 50, fs: 17 }) +
    box('Read #35 and #36', 'Red, somebody aborts #35, #36 is green: <b>fixed does not run</b> — the run before it is ABORTED. The team got “broken” and never gets “fixed”. changed fires even on the aborted run. The script steps back over the abort.', 'do2'),
    box('regression has the same problem', 'green → ABORTED → FAILURE: it does not run on the FAILURE (not worse than ABORTED — <code>getPreviousCompletedBuild()</code> + <code>isWorseThan</code>); it already ran on the abort.', 'do2') +
    box('Avoid it', 'Aborts happen: a manual stop, a timeout, cancelling older runs on a new commit. For certainty, step back over aborted runs yourself with <code>currentBuild.previousBuild</code>.', 'xanh'), 'r64') },

  { t: 'One shared sender: ci/thong-bao.mjs', body: `
${sh(`const CO_NGHIA = ['SUCCESS', 'UNSTABLE', 'FAILURE'];

export function quyetDinh(truoc, nay) {
  if (!CO_NGHIA.includes(nay)) return null;                       // aborted: says nothing about the code
  if (nay === 'SUCCESS') return truoc && truoc !== 'SUCCESS' ? 'ĐÃ SỬA' : null;
  if (nay === truoc) return null;                                 // still broken the same way: stay silent
  return nay === 'FAILURE' ? 'HỎNG' : 'CÓ TEST HỎNG';
}

// Outside text (branch or job names) must not turn into a channel-wide ping
const sach = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');`, { title: 'ci/thong-bao.mjs (excerpt) — ĐÃ SỬA = FIXED, HỎNG = BROKEN, CÓ TEST HỎNG = FAILING TESTS', fs: 13 })}
<p class="cap" style="margin:0">The rest reads KET_QUA, KET_QUA_TRUOC, job name, build number, link and WEBHOOK_URL from the environment, POSTs <code>{"text": …}</code> with a 5-second timeout.</p>
${icards([
      ['sync', 'Both CIs call it', 'Jenkins and GitLab run the same Node script — testable without any CI server.', B],
      ['check', 'Exit code stays 0', 'A failed message must not change the build result.', G],
      ['key', 'Never print the URL', 'The webhook URL is a secret: on error, only the error name.', R],
    ], 3)}` },

  { t: 'Program 02: against a fake chat channel', body: `
${cmp(['02-gui-thu.mjs (fake channel on 127.0.0.1:20420)', 'Channel received', 'Script printed'], [
    ['1) green, then broken', '[HỎNG] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/', 'sent: BROKEN'],
    ['2) still broken the same way', '—', '<b>nothing sent</b> (before: FAILURE, now: FAILURE)'],
    ['3) green again', '[ĐÃ SỬA] labflow/main #38 — …/38/', 'sent: FIXED'],
    ['4) branch name tries to ping everyone', '[HỎNG] labflow/<b>&amp;lt;!channel&amp;gt;</b> #38 — …', 'sent: BROKEN'],
    ['5) the channel returns 500', '[HỎNG] labflow/main #38 — …', '<span class="do">WARNING: chat channel returned HTTP 500</span>'],
    ['6) nobody listens at the address', '—', '<span class="do">WARNING: could not send (TypeError)</span>'],
  ], { fs: 14.5, kw: 300, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">Really runs ci/thong-bao.mjs; channel text keeps the script’s Vietnamese tags. ${TR}.</p>
${three(box('Case 2', 'A repeated red creates <b>no extra message</b>.', 'xanh'),
    box('Case 4', '<code>&lt;!channel&gt;</code> (Slack ping-everyone) arrives as <code>&amp;lt; &amp;gt;</code> ⇒ plain text. Outsiders choose branch names.', 'do2'),
    box('Cases 5–6', 'The script warns and stops; the build keeps its colour; the URL is never printed.', 'lam'))}` },

  { t: 'Where to send from Jenkins', body: `
${cmp(['Way', 'Comes from', 'Good when'], [
      ['<code>mail</code>', 'Pipeline step; needs an SMTP server set in Manage Jenkins', 'a simple plain-text mail'],
      ['<code>emailext</code>', 'Email Extension plugin', 'recipients by role: developers(), requestor(), culprits()'],
      ['<code>step([$class: \'Mailer\', …])</code>', 'Mailer plugin, the old freestyle way', 'reading old pipelines — reports every red run, and the return to normal'],
      ['<code>slackSend</code>', 'Slack Notification plugin', 'the company uses Slack; the token sits in a Secret text credential'],
      ['own script POSTing a webhook', 'code in the repo', 'no suitable plugin, or you want fewer plugins (5.3)'],
    ], { fs: 16, kw: 300, km: '#404040', hm: ['#404040', B, G] })}
${two(yml(`credentials:
  system:
    domainCredentials:
      - credentials:
          - string:
              scope: GLOBAL
              id: slack-token
              secret: '\${SLACK_TOKEN}'
unclassified:
  slackNotifier:
    teamDomain: 'ten-khong-gian-cua-ban'
    tokenCredentialId: slack-token
    botUser: true`, { fs: 11 }),
    box('casc/slack.yaml', 'The Slack plugin’s global settings in JCasC (5.2), following the example on the plugin page. <code>SLACK_TOKEN</code> is supplied from outside and never written in the file.', 'lam'))}` },

  { t: 'post blocks you will recognise', body: two(
    jf(`post {
  fixed {
    mail to: 'doi-labflow@example.com',
         subject: "Green again: \${env.JOB_NAME} #\${env.BUILD_NUMBER}",
         body: "See \${env.BUILD_URL}"
  }
  regression {
    emailext subject: "Broken: \${env.JOB_NAME} #\${env.BUILD_NUMBER}",
             body: "See \${env.BUILD_URL}",
             recipientProviders: [developers(), requestor()]
  }
  failure {
    slackSend channel: '#labflow-ci', color: 'danger',
              message: "Red: \${env.JOB_NAME} #\${env.BUILD_NUMBER} \${env.BUILD_URL}"
  }
}`, { fs: 12.5 }) + `<p class="cap" style="margin:0">Not run (no Jenkins); parameter names from the Pipeline Steps Reference.</p>`,
    icards([
      ['check', 'fixed → mail', 'Green again after FAILURE/UNSTABLE — but blind after an aborted run.', G],
      ['warn', 'regression → emailext', 'To developers() and requestor() — docs and source disagree on its meaning.', O],
      ['bell', 'failure → slackSend', 'Every red run: the noisy channel of the opening scene.', R],
    ], 1), 'r64') },

  { t: 'This lesson’s Jenkinsfile: step back, then send', body: `
${jf(`post {
  always {
    script {
      // step back over aborted or still-running builds
      def truoc = currentBuild.previousBuild
      while (truoc != null && !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
        truoc = truoc.previousBuild
      }
      withEnv(["KET_QUA=\${currentBuild.currentResult}", "KET_QUA_TRUOC=\${truoc?.result ?: ''}"]) {
        withCredentials([string(credentialsId: 'webhook-chat', variable: 'WEBHOOK_URL')]) {
          sh 'node ci/thong-bao.mjs'
        }
      }
    }
  }
}`, { fs: 13, hl: [5, 6, 11] })}
<p class="cap" style="margin:0">Jenkinsfile (excerpt) — also stages Test (junit), Dong goi (stash 'goi'), Thu goi (unstash), options timeout 15 min, buildDiscarder 30, <code>preserveStashes(buildCount: 5)</code>.</p>
${two(box('Two safety details', '<code>sh</code> in single quotes; the URL travels through withCredentials (4.3).', 'xanh'),
    box('Nothing glued into a command', 'JOB_NAME, BUILD_NUMBER, BUILD_URL are set by Jenkins; the script reads them from the environment.', 'lam'))}` },

  { t: 'GitLab and GitHub Actions', body: two(
    yml(`bao-loi:
  stage: .post
  variables:
    KET_QUA: FAILURE
    TEN_JOB: $CI_PROJECT_PATH
    SO_BUILD: $CI_PIPELINE_IID
    LINK_BUILD: $CI_PIPELINE_URL
  script: node ci/thong-bao.mjs
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: on_failure`, { fs: 13.5, hl: [2, 11] }) + `<p class="cap" style="margin:0">gitlab-ci.yml (excerpt; also test with a junit report, dong-goi). bao-loi = “report failure”; .post always runs last.</p>` +
    cmp(['05-doc-yaml.mjs', 'bao-loi'], [
      ['default branch, all jobs green', 'skipped'],
      ['default branch, test failed', '<span class="xanh">RUNS</span>'],
      ['feature branch, test failed', 'not in the pipeline'],
    ], { fs: 14.5, kw: 260, km: '#404040', hm: ['#404040', B] }),
    box('Built into GitLab', 'Personal email by notification level (“Fixed pipeline” at Custom) · Pipeline status emails and the GitLab for Slack app, with <b>“Notify only broken pipelines”</b> and <b>“Notify only when pipeline status changes”</b> boxes. The older “Slack notifications” integration is deprecated.', 'lam') +
    box('A limit', 'No predefined variable for the previous pipeline’s result ⇒ KET_QUA_TRUOC is empty and every red pipeline is reported. For “only on change”, use an integration’s box. WEBHOOK_URL = a masked, protected variable.', 'do2') +
    cmp(['Task', 'Jenkins', 'GitLab CI', 'GitHub Actions'], [
      ['only on failure', 'post { failure }', 'when: on_failure', 'if: failure()'],
      ['only on change', 'changed / fixed / compare', 'the status-change box', 'compare via the API'],
      ['rerun', 'Rebuild, Replay, Restart from Stage', 'Retry job / failed jobs', 'Re-run job / failed jobs'],
    ], { fs: 13, kw: 100, km: '#404040', hm: ['#404040', R, O, B] }), 'r46') },

  { t: 'Red since when? Read history first', body: `
${two(steps([
      '<b>Job page: build history</b> — the last green run, the first red one after it',
      '<b>First red run: list of changes</b> — commits, who triggered it, parameters',
      '<b>Test result + trend graph</b> — which test fails, since when, did the total drop?',
      '<b>Stage View / stage graph</b> — which stage is red, which is getting slower',
      '<b>Console Output</b> — last, already knowing what you are looking for',
    ]),
    box('History is not kept forever', '<code>buildDiscarder(logRotator(…))</code> with <code>numToKeepStr: \'30\'</code> (2.2) keeps the disk tidy — keep too little and the last green run is gone when you need it.', 'do2') +
    box('GitLab', 'JUnit results in the MR “Test summary” and the pipeline “Tests” tab; a test that failed on the default branch in the last 14 days is annotated with how many times.', 'lam'), 'r64')}
${jf(`script {
  def kq = junit 'bao-cao/junit.xml'
  currentBuild.description = "tests: \${kq.passCount}/\${kq.totalCount}, failed \${kq.failCount}"
}`, { fs: 14 })}
<p class="cap" style="margin:0">junit also returns a summary — totalCount, passCount, failCount, skipCount (not run in the lesson).</p>` },

  { t: 'Program 03: a trend from real JUnit reports', body: two(
    cmp(['build', 'commit', 'total', 'pass', 'fail'], [
      ['#31', 'a1f', '3', '3', '0'], ['#32', 'a1f', '3', '2', '1'], ['#33', 'a1f', '3', '3', '0'],
      ['#34', 'c07', '3', '2', '1'], ['#35', 'c07', '3', '2', '1'], ['#36', 'd92', '3', '1', '<span class="do">2</span>'],
    ], { fs: 16, kw: 70, km: '#404040', hm: ['#404040', B, B, G, R] }),
    cmp(['test', '31 → 36', 'conclusion'], [
      ['trung-lich', '<span class="xanh">✓✓✓✓✓✓</span>', 'fine'],
      ['muon-thiet-bi', '<span class="xanh">✓✓✓</span><span class="do">✗✗✗</span>', 'failing since <b>#34 (commit c07)</b>'],
      ['doc-cam-bien', '<span class="xanh">✓</span><span class="do">✗</span><span class="xanh">✓✓✓</span><span class="do">✗</span>', 'failing since #36 (d92) · changed result on the <b>SAME</b> commit: suspect flaky'],
    ], { fs: 16, kw: 140, km: '#404040', hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">Node’s test runner writes six real JUnit reports; failures injected on purpose via HONG. ${TR}.</p>` +
    box('Read it', 'muon-thiet-bi: go and read commit <b>c07</b>. doc-cam-bien went red then green on the same commit a1f — do not blame d92 yet. Total drops while failures are 0? Someone may have removed tests.', 'lam'), 'r37') },

  { t: 'Blue Ocean is deprecated: what instead', body: two(
    layers([
      { t: 'Classic UI', s: 'built in: build history, Console Output, Replay, Restart from Stage', i: 'list', mau: B },
      { t: 'Pipeline Graph View / Stage View', s: 'plugins adding stage drawings to the classic UI', i: 'chart', mau: G },
      { t: 'Blue Ocean', s: 'separate UI, deprecated: no new installs, plan its removal', i: 'x', mau: R },
      { t: 'Jenkinsfile in Git', s: 'what actually defines the pipeline — changing the UI does not lose it', i: 'git', mau: O },
    ], { kw: 0, doc: true }),
    box('Status read on 8 December 2026', 'The documentation page: deprecated since <b>July 2026</b>, no further security fixes or functionality updates. The same page and the plugin page also say “selective updates for significant security issues”. The sentences disagree — <b>do not expect patches</b>.', 'do2') +
    box('Replacements', '<b>Pipeline Graph View</b> (actively maintained, graph + per-stage logs) and <b>Pipeline: Stage View</b> — “not complete replacements”.', 'xanh') +
    box('Version trap', 'The newest Pipeline Graph View requires Jenkins <b>2.589</b>, above the lab’s LTS 2.580.3. Check your controller first (5.3).', 'lam'), 'r46') },

  { t: 'Replay: try a fix without a commit', body: `
${flow([
    { t: '1 · Open an old run', s: 'left menu → Replay', mau: B },
    { t: '2 · Edit in the box', s: 'library code too', mau: O },
    { t: '3 · Run', s: 'a new run, new number', mau: G },
    { t: '4 · Copy back to Git', s: 'commit + MR, or it is lost', mau: R },
  ], { h: 110, fs: 19 })}
${two(icards([
    ['history', 'Several times, even while running', 'As long as the Groovy is syntactically correct and the run started.', B],
    ['x', 'Syntax error ⇒ no Replay', 'A run that failed on a syntax error cannot be replayed, and your pasted code cannot be retrieved — keep it on your machine.', R],
  ], 1),
    icards([
      ['lock', 'Run / Replay permission', 'Implied by Job / Configure. With only Job / Build the label becomes “Rebuild”.', O],
      ['warn', 'May behave differently', 'E.g. commit information for non-multibranch pipelines. Lint first (2.1).', P],
    ], 1))}
<p class="cap" style="margin:0">Pencilling a draft onto a printed schedule: you can try it out, the original in Git does not change. Per the Pipeline Development page.</p>` },

  { t: 'Restart from Stage: the old inputs, from the middle', body: two(
    cmp(['Way to rerun', 'Pipeline code', 'Commit', 'Stages that run'], [
      ['Build Now', 'current configuration', 'latest on the branch', 'all'],
      ['Rebuild', 'same as the old run', 'usually the old one', 'all'],
      ['Replay', '<b>edited by you</b>', 'usually the old one', 'all (per edited code)'],
      ['Restart from Stage', 'same as the old run', '<b>same as the old run</b>', 'from the chosen stage on'],
    ], { fs: 15.5, kw: 170, km: '#404040', hm: ['#404040', B, O, G] }) +
    box('“Usually”', 'Non-multibranch pipelines may get different commit information on Replay / Rebuild — read the checkout line in the new run’s log, do not guess.', 'lam'),
    box('The rules (Running Pipelines page)', 'Declarative only, after the run has finished. Only <b>top-level</b> stages; not the parent of a parallel group or nested stages; not a stage skipped because an earlier one failed — but a stage skipped by <code>when</code>, yes.', '') +
    box('The price of skipping', 'Files earlier stages produced are not magically there. A stash is deleted by default when a run ends; <code>preserveStashes(buildCount: 5)</code> keeps those of the most recent completed runs (1–50).', 'do2'), 'r64') },

  { t: 'Program 04: selectable stages, surviving stash', body: two(
    cmp(['Run #41, commit c07', 'Result', 'Restart from here?'], [
      ['Test', 'green', 'selectable'],
      ['Dong goi (stash goi)', 'green', 'selectable'],
      ['Quet', 'skipped by when', 'selectable'],
      ['Kiem tra (parallel lint, kieu)', 'green', '<span class="do">NO: parent of a parallel group</span>'],
      ['Deploy (unstash goi)', '<span class="do">red</span>', 'selectable'],
      ['Smoke', 'skipped, earlier failed', '<span class="do">NO: skipped because an earlier stage failed</span>'],
    ], { fs: 13.5, kw: 200, km: '#404040', hm: ['#404040', B, G] }) +
    cmp(['Restart Deploy · preserveStashes · newest completed run', 'unstash goi'], [
      ['not set · #42', '<span class="do">GONE — stage fails at once</span>'],
      ['5 · #42', '<span class="xanh">still there</span>'],
      ['5 · #47', '<span class="do">GONE</span>'],
    ], { fs: 14.5, kw: 330, km: '#404040', hm: ['#404040', O] }) + `<p class="cap" style="margin:0">SIMULATION — skips Test…Kiem tra; code is still commit c07, parameters as #41. ${TR}.</p>`,
    box('Restarting an old Deploy ships old code', 'Deliberate rollback? Fine. Not deliberate? You just overwrote the new version with the old one. Read the run’s commit and compare with what is running.', 'do2') +
    box('cuongthai.com, 23 September 2026', 'The deploy script pushed HEAD at push time, not the deployed commit — <b>26 undeployed commits</b> slipped through. Fix: pin the SHA at the start.', 'lam') +
    box('Elsewhere', 'GitHub Actions: same commit and ref, within 30 days, max 50 times. GitLab Retry: new job ID, same variables.', ''), 'r64') },

  { t: 'Do it on your lab Jenkins', body: `
${sh(`cd jgc-lab/b54 && node nghe.mjs                  # keep this window open
# another window: put the script into the sample repo, on its own branch
cd jgc-lab/labflow
git switch -c b54
cp ../b54/ci/thong-bao.mjs ci/
cp ../b25/ci/test-bao-cao.sh ../b25/ci/dong-goi.sh ci/      # the two scripts from lesson 2.5
chmod +x ci/*.sh
cp ../b54/Jenkinsfile Jenkinsfile
git add ci Jenkinsfile
git commit -m "ci: thong bao khi trang thai doi"
git push -u origin b54`, { title: 'reference — nghe.mjs = a fake chat channel that stops after 15 minutes', fs: 12 })}
${two(stageView(['1 · green', '2 · failing test', '3 · no change', '4 · test deleted'], [
      { n: 'result', st: ['ok', 'fail', 'fail', 'ok'], t: ['', '', '', ''] },
      { n: 'message', st: ['wait', 'fail', 'wait', 'ok'], t: ['none', 'HỎNG', 'none', 'ĐÃ SỬA'] },
    ], { w: 560, nw: 96, rh: 44, fs: 14 }) +
    `<p class="cap" style="margin:0">Credential <b>webhook-chat</b> = <code>http://host.docker.internal:20420/hook-gia</code> (a container calling your machine on Docker Desktop).</p>`,
    box('You should see (not run here)', 'Run 1 “nothing sent”; run 2 one [HỎNG]; run 3 nothing; run 4 “ĐÃ SỬA”. Replay run 4 adding <code>sh \'echo thu-replay\'</code> — Git unchanged.', 'xanh') +
    box('Message lost?', 'Restart nghe.mjs, <b>delete</b> the run that lost it, then Build Now.', 'do2'))}` },

  { t: 'What if… and the attacker’s angle', body: `<div class="tcap">What if…</div>` + icards([
      ['x', 'Checkout fails, or no Node?', 'The send step fails too — silence exactly when you need it. Keep a second path: a <code>mail</code> step in post { failure }.', R],
      ['server', 'The controller is down?', 'No pipeline sends anything — you need monitoring from outside.', O],
      ['history', 'Restart an old green run, main red?', 'Highest number ⇒ “fixed” may be announced. Read the commit.', B],
      ['clock', 'Remind while red?', 'Not “every run” — a scheduled job reminding once each morning.', G],
    ], 4) + `<div class="tcap">The attacker’s angle</div>` + icards([
      ['key', 'The webhook URL is a secret', 'Whoever has it posts into the channel (“build broken, sign in again here”). Credential / masked variable; leaked ⇒ revoke.', R],
      ['eye', 'Replay = unreviewed code', 'It can use the job’s credentials; masking will not stop it (4.3). Configure implies Replay.', P],
      ['mail', 'attachLog', 'Takes the log out of Jenkins — send a link, not the log.', O],
      ['plug', 'Still a plugin', 'Email Extension: an arbitrary file read advisory, 27 May 2026, older versions. Update it.', B],
    ], 4) },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com', 'Deploys with a script run by hand — the person who pressed it is watching; a red smoke test is seen at once. “Notify only on change” is not needed yet. Scheduled work (the weekly disk cleanup job) fails silently — <b>one message on failure</b> is worth it there.', 'lam') +
    box('Worth it when…', 'pipelines run with nobody waiting, or several people push to one branch.', 'xanh'),
    icards([
      ['puzzle', 'Sender in a shared library', 'Each repo calls one step and names its channel (5.1).', B],
      ['chat', 'A separate CI channel', 'Main and production deploys loud; feature branches tell only whoever pushed.', G],
      ['lock', 'Replay for test jobs', 'Production jobs do not grant Configure/Replay to everyone.', R],
      ['search', 'Intern tasks', '“The channel is too noisy”, “since when is this red”, “add junit”. Blue Ocean: technical debt, try Graph View.', O],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Messages only on status change?', 'post { changed } or fixed / regression; GitLab’s “only when status changes” box.', 'Aborted run in between? → both fooled: step back to a meaningful run', 'Using always'],
    ['Fresher', 'Replay vs Restart from Stage?', 'Replay edits pipeline code without Git; Restart keeps code + inputs, skips earlier stages.', 'unstash fails after restart? → preserveStashes', 'Replay saved the Jenkinsfile'],
    ['1–2 yrs', 'Main red for a while — investigate?', 'Last green + first red, changes between, test page (steady vs flaky), then logs.', 'Why not the log first? → the first red run points to the root cause', 'Rerun until green'],
    ['3+ yrs', 'Replay risk on a shared controller?', 'Unreviewed code with the job’s credentials: team folders, restrict Configure/Replay on prod, audit, MRs.', 'Masking enough? → code can transform a value first', '“Only admins access Jenkins”'],
  ], { fs: 18.5, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Notify only on <b>change</b> — “still fine” messages get the channel muted</li>
<li><b>changed, fixed, regression</b> compare with the last completed run, <b>aborted ones included</b></li>
<li>A failed message must not change the build; the webhook URL is guarded like a password</li>
<li>Investigate from the <b>first red run</b> and the test page; read logs last</li>
<li><b>Replay</b> edits code (copy it back to Git); <b>Restart from Stage</b> reruns old inputs — check the commit</li>
</ul>
${box('Next', '<b>5.5 — Authentication and authorization</b>: matrix security, folders, SSO.', 'lam')}` },
]);
