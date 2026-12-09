/**
 * k8s-08-4 — Kubernetes · Chapter 8 · Lesson 8.4 "Image security and admission" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s08-security.mjs › k8s-8-4-chuoi-cung-ung.
 * Output 01-sinh (kubectl --dry-run=client thật) chép nguyên (rút gọn phần đầu, có ghi "shortened"). Chương trình 02–06 in
 * TIẾNG VIỆT (ĐẠT/HỎNG/CHẶN/bỏ qua, HỢP LỆ/SAI, TỪ CHỐI/nhận, lọt…) ⇒ vẽ lại thành bảng tiếng Anh đúng từng dòng; các câu
 * lỗi tiếng Anh của chính sách (messageExpression) giữ nguyên chữ. Dữ liệu quét DEMO-… là dữ liệu GIẢ của bài. Lệnh trivy /
 * cosign / kind bài ghi "not run" ⇒ terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-08-4', code: 'K8S 8.4', title: 'Image security and admission', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const ref = 'reference — not run in the lesson';
const REF = (t) => `<span class="do">REFUSED</span>${t ? ` <span class="nho">${t}</span>` : ''}`;

/* Tag có thể bị trỏ sang ảnh khác; digest thì không. */
const tagDigest = () => {
  const W = 540, H = 236;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="td" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  const img = (x, y, t, m) => `<rect x="${x}" y="${y}" width="150" height="46" rx="9" fill="${m}14" stroke="${m}" stroke-width="2"/>` + ic('box', { x: x + 8, y: y + 11, s: 24, m }) + `<text x="${x + 40}" y="${y + 29}" font-size="16" font-weight="700" fill="${m}">${t}</text>`;
  s += `<rect x="0" y="8" width="170" height="44" rx="22" fill="#fff7ef" stroke="${O}" stroke-width="2"/><text x="85" y="36" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${N}">:1.0 (tag)</text>`;
  s += img(370, 0, 'build #1', G) + img(370, 62, 'build #2', R);
  s += `<path d="M172,26 C260,20 300,18 366,22" fill="none" stroke="${N}" stroke-width="2.4" stroke-dasharray="6 5" marker-end="url(#td)"/><text x="270" y="16" text-anchor="middle" font-size="13" fill="#777">yesterday</text>`;
  s += `<path d="M172,36 C260,50 300,80 366,84" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#td)"/><text x="250" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="${R}">today — moved</text>`;
  s += `<rect x="0" y="140" width="250" height="44" rx="10" fill="#eef4fa" stroke="${B}" stroke-width="2"/><text x="125" y="168" text-anchor="middle" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${B}">@sha256:1ff6c18f…</text>`;
  s += img(370, 139, 'one build', B) + `<path d="M252,162 H366" stroke="${B}" stroke-width="2.8" marker-end="url(#td)"/>`;
  s += `<text x="270" y="216" text-anchor="middle" font-size="15" fill="#444">a hash of the content — cannot point anywhere else</text>`;
  return s + '</svg>';
};

/* Khoá riêng ký digest; khoá công khai kiểm. */
const signDia = () => {
  const W = 1110, H = 132;
  const bx = (x, w, m, t, s2, i) => `<rect x="${x}" y="10" width="${w}" height="96" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    ic(i, { x: x + 14, y: 38, s: 34, m }) + `<text x="${x + 60}" y="52" font-size="19" font-weight="800" fill="${m}">${t}</text><text x="${x + 60}" y="78" font-size="15" fill="#444">${s2}</text>`;
  const ar = (x1, x2, t) => `<line x1="${x1}" y1="58" x2="${x2}" y2="58" stroke="${N}" stroke-width="2.8" marker-end="url(#sg)"/><text x="${(x1 + x2) / 2}" y="${48}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${N}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="sg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += bx(0, 250, B, 'image digest', 'sha256:… of the content', 'box') + ar(252, 328, 'sign') + bx(330, 250, R, 'private key', 'only the signer holds it', 'key');
  s += ar(582, 658, 'stored') + bx(660, 200, O, 'signature', 'in the registry', 'file') + ar(862, 908, 'verify') + bx(910, 200, G, 'public key', 'anyone may see it', 'check');
  s += `<text x="${W / 2}" y="128" text-anchor="middle" font-size="15.5" fill="#555">Signing an image = signing its <tspan font-weight="700">digest</tspan>. Change one byte ⇒ the old signature no longer fits.</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 8 — Security', bai: '8.4' }, [
  { cover: true, t: 'Image security<br>and admission', sub: 'A cluster should run exactly the image you checked —<br>and its admission gate should refuse any other.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>What image <b>scanning</b> can — and cannot — tell you</li>
<li><b>Pin</b> images by digest, and make the cluster <b>demand</b> it</li>
<li><b>Sign</b> and verify images with cosign (own key or keyless)</li>
<li>Write a <b>ValidatingAdmissionPolicy</b> so the API server refuses foreign images</li>
<li>Know the traps: a missing <code>/</code>, forgotten init containers, a dead webhook</li>
</ul>
${box('Already covered', 'Docker 6.5 (scanning, SBOM), Docker 3.2 (tags move, digests do not), GitHub Actions 14.2 (supply-chain security). This lesson stands on the <b>cluster side</b>: how to make the cluster refuse an image that does not pass.', 'lam')}` },

  { t: 'Three questions about an image', body: `
${cmp(['Question', 'In real life', 'Tool', 'Cannot answer'], [
    ['Anything known to be dangerous inside?', 'Checking the recall list', 'Vulnerability scan, SBOM', 'Dangers nobody knows yet'],
    ['Is it exactly that box?', 'The box’s own seal number', 'Digest', 'Whether the box is good'],
    ['Who sealed it?', 'The central kitchen’s stamp', 'Signature', 'Whether the kitchen cooked it right'],
  ], { fs: 18, kw: 290, hm: ['#404040', O, B, R] })}
${flow([
    { t: '1 · code + deps', s: 'bad package gets in here', mau: N },
    { t: '2 · CI build + scan', s: 'only a pass moves on', mau: O },
    { t: '3 · push + sign', s: 'by digest, in the registry', mau: B },
    { t: '4 · manifest in Git', s: 'the signed digest (7.3)', mau: P },
    { t: '5 · admission gate', s: 'wrong ⇒ no Pod', mau: G },
  ], { h: 112, fs: 18 })}
${box('Only step 5 lives in the cluster', 'Steps 2–3 run in CI — an attacker can go around them: push by hand, edit the Deployment. Every Pod creation through the API server must pass step 5. (A static Pod read by the kubelet from a file on the node does not.)', 'do2')}` },

  { t: 'Where the gate is: admission', body: two(
    layers([
      { t: 'Authentication', s: 'who are you?', i: 'user', mau: '#777' },
      { t: 'Authorization (RBAC)', s: 'may you create Pods?', i: 'key', mau: B },
      { t: 'Mutating admission', s: 'may add or change fields — runs first', i: 'gear', mau: O },
      { t: 'Schema validation', s: 'does it match the API shape?', i: 'list', mau: '#777' },
      { t: 'Validating admission', s: 'Pod Security, VAP, webhooks — one “no” fails all', i: 'shield', mau: R },
      { t: 'etcd', s: 'stores only what passed every gate', i: 'db', mau: G },
    ]),
    box('RBAC cannot do this job', 'RBAC looks at <b>who</b> and <b>what kind of action</b>. It never reads the image name inside your manifest. Judging content is the job of <b>admission</b>.', 'lam') +
    box('You already met one', 'Pod Security Admission (8.3) is a validating admission checkpoint.', 'xanh'), 'r64') },

  { t: 'Pin by digest — and make it a rule', body: two(
    tagDigest() + box('Trap: api:1.4@sha256:…', 'Edit the tag to 1.5 but keep the digest ⇒ the cluster still pulls the <b>old</b> build. With both, only the digest is used for pulling. Upgrading = changing the digest; let CI change both.', 'do2'),
    sh(`$ kubectl create deployment labflow-api \\
    --image=ghcr.io/your-name/labflow-api:1.0 \\
    --dry-run=client -o yaml
…
    spec:
      containers:
      - image: ghcr.io/your-name/labflow-api:1.0
        name: labflow-api
        resources: {}
status: {}`, { title: 'real kubectl (program 01) — output shortened', sm: true, hl: [7] }) +
    `<p style="margin:0;font-size:20px">The usual generator writes a <b>tag only</b>, and nothing stops anyone from applying it. Pinning in CI is a <b>habit</b>; to make it a rule, the <b>gate</b> must demand <code>name@sha256:…</code>.</p>` +
    sh(`$ docker buildx imagetools inspect \\
    ghcr.io/your-name/labflow-api:1.0`, { title: ref + ' — read the Digest line', sm: true })) },

  { t: 'Scanning: a gate, not a one-time check-up', body: `
${flow([
    { t: 'list packages', s: 'the SBOM = that list as a file', mau: B },
    { t: 'compare', s: 'with published vulnerabilities (CVE)', mau: O },
    { t: 'apply team rules', s: 'pass or fail ⇒ exit code', mau: G },
  ], { h: 104, fs: 19 })}
${cmp(['Invented data', 'Version', 'Vulnerability', 'Severity', 'Fixed in', 'Published'], [
    ['demo-openssl', '3.0.1', 'DEMO-0001', '<span class="do">HIGH</span>', '3.0.9', '2026-11-02'],
    ['demo-zlib', '1.2.0', 'DEMO-0002', 'LOW', '1.2.5', '2026-11-05'],
    ['demo-image-lib', '2.4.0', 'DEMO-0003', '<span class="do">CRITICAL</span>', '<i>none yet</i>', '2026-11-20'],
    ['demo-yaml', '4.1.0', 'DEMO-0004', '<span class="do">CRITICAL</span>', '4.1.1', '2026-12-10'],
  ], { fs: 17.5, kw: 170, hm: ['#404040', B, B, R, G, '#777'] })}
${two(box('Accepted risk (.trivyignore)', '<code>DEMO-0001 exp:2026-12-15</code> — accepted until that date: the vulnerable function is not called.', 'lam'),
      box('The gate’s rules', 'Block only <b>HIGH</b> and <b>CRITICAL</b> · skip vulnerabilities with <b>no fix</b> · honour accepted risks that have <b>not expired</b>.', ''))}` },

  { t: 'Same image, two dates, two verdicts', body: `
${cmp(['Program 02 · same image, not rebuilt', 'scan 2026-12-01', 'scan 2026-12-20'], [
    ['DEMO-0001 HIGH · demo-openssl 3.0.1', 'skipped: accepted until 2026-12-15', '<span class="do">BLOCK</span> (acceptance expired)'],
    ['DEMO-0002 LOW · demo-zlib 1.2.0', 'skipped: low severity', 'skipped: low severity'],
    ['DEMO-0003 CRITICAL · demo-image-lib 2.4.0', 'skipped: no fix yet (ignore-unfixed)', 'skipped: no fix yet (ignore-unfixed)'],
    ['DEMO-0004 CRITICAL · demo-yaml 4.1.0', '— (not published yet)', '<span class="do">BLOCK</span>'],
    ['<b>result</b>', '<span class="xanh">PASS</span> (exit code 0)', '<span class="do">FAIL</span> — 2 blocking (exit code 1)'],
  ], { fs: 17, kw: 330, hm: ['#404040', G, R] })}
<p class="cap" style="margin:0">Simulation with invented data, not Trivy — ${TR}. Both scans run in one program, so its real exit code is 1 (<code>echo $?</code>); CI stops on that number.</p>
${two(sh(`$ trivy image --severity HIGH,CRITICAL --ignore-unfixed \\
    --exit-code 1 ghcr.io/your-name/labflow-api:1.0
$ trivy image --format cyclonedx --output sbom.cdx.json \\
    ghcr.io/your-name/labflow-api:1.0`, { title: ref, sm: true }),
    box('Not one byte changed', 'A new vulnerability was published and an acceptance expired ⇒ <b>rescan running images on a schedule</b>, not only at build time.', 'do2'))}` },

  { t: 'The attacker’s angle: two real cases', body: two(
    timeline([
      ['19 Mar', 'Trivy v0.69.4', 'malicious release'],
      ['19 Mar', 'trivy-action', ['76 of 77 tags', 'force-pushed']],
      ['22 Mar', 'Docker Hub', ['v0.69.5, v0.69.6', 'malicious images']],
    ], { w: 540, h: 236, hl: [] }) +
    box('The scanner itself was poisoned (2026)', 'GHSA-69fq-xp46-6x23 / CVE-2026-33634 — compromised credentials. Advice: rotate every secret affected pipelines could reach; pin GitHub Actions to <b>full commit SHAs</b>.', 'do2'),
    icards([
      ['warn', 'xz-utils · CVE-2024-3094', 'Malicious code in the upstream release tarballs, from 5.6.0 (published 29 Mar 2024).', R],
      ['search', 'A scanner had nothing to match', 'Before disclosure the list of known issues is empty — and the image is still built and <b>signed correctly</b>.', O],
      ['shield', 'What helps', 'Several layers + an SBOM to answer fast: “which of our images contain this package?” Give the scan step as few secrets as possible.', G],
    ], 1), 'r46') },

  { t: 'Signing: who sealed the image', body: `
${signDia()}
${two(cmp(['Program 03 (real openssl, not cosign’s format)', 'Result'], [
    ['1 · image A, the team’s signature', '<span class="xanh">VALID</span> (exit 0)'],
    ['2 · image B (code injected), reusing A’s signature', '<span class="do">INVALID</span> (exit 1)'],
    ['3 · image B, attacker signs with his own key', '<span class="do">INVALID</span> (exit 1)'],
    ['4 · broken image C, built and signed by the team', '<span class="xanh">VALID</span> (exit 0)'],
  ], { fs: 17, kw: 380, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}. Cases 2–3 are what you buy; case 4 is what you do not.</p>`,
    box('Trap: “signed, so it is safe”', 'A signature only says <b>the holder of this key signed exactly this content</b>. Nothing about vulnerabilities or whether it starts. A compromised build machine signs the malicious code too.', 'do2'), 'r64')}` },

  { t: 'cosign: your own key, or keyless', body: two(
    sh(`$ cosign generate-key-pair
$ cosign sign --key cosign.key \\
    ghcr.io/your-name/labflow-api@sha256:<digest>
$ cosign verify --key cosign.pub \\
    ghcr.io/your-name/labflow-api@sha256:<digest>`, { title: ref, sm: true }) +
    box('Own key ≠ private signing', '<code>cosign.key</code> is a secret — never commit it. By default cosign still writes an entry to the <b>public transparency log</b>; read your version’s docs first.', 'do2') +
    yml(`permissions:
  contents: read
  packages: write
  id-token: write`, { sm: true, hl: [4] }) + `<p class="cap" style="margin:0">Keyless: the job must be allowed to request an OIDC token and push to GHCR.</p>`,
    flow([
      { t: '1 · token', s: 'GitHub issues OIDC', mau: P },
      { t: '2 · certificate', s: 'Sigstore, short-lived', mau: B },
      { t: '3 · sign + log', s: 'registry + public log', mau: O },
    ], { w: 560, h: 104, fs: 17 }) +
    sh(`$ cosign verify \\
    ghcr.io/your-name/labflow-api@sha256:<digest> \\
    --certificate-identity=https://github.com/your-name/\\
labflow/.github/workflows/build.yml@refs/heads/main \\
    --certificate-oidc-issuer=\\
https://token.actions.githubusercontent.com`, { title: ref + ' (identity URL wrapped)', sm: true }) +
    box('Those two flags matter most', '“Some valid signature exists” is meaningless — anyone can sign. It must be <b>this workflow, on this branch</b>. <code>cosign sign --yes</code> must run inside that workflow; on a laptop it carries your name.', 'lam')) },

  { t: 'ValidatingAdmissionPolicy: the gate’s rule', body: `
${yml(`variables:
  - name: images
    expression: >-
      object.spec.containers.map(c, c.image)
      + (has(object.spec.initContainers) ? object.spec.initContainers.map(c, c.image) : [])
      + (has(object.spec.ephemeralContainers) ? object.spec.ephemeralContainers.map(c, c.image) : [])
  - name: foreign
    expression: >-
      variables.images.filter(i, !(i.startsWith('ghcr.io/your-name/') || i.startsWith('registry.k8s.io/')))
  - name: unpinned
    expression: >-
      variables.images.filter(i, !i.matches('@sha256:[a-f0-9]{64}$'))`, { sm: true, hl: [9] })}
<p class="cap" style="margin:0">chinh-sach.yaml — the <code>spec.variables</code> part. Validations: <code>size(variables.foreign) == 0</code> and <code>size(variables.unpinned) == 0</code>; <code>failurePolicy: Fail</code>; matches Pod CREATE/UPDATE incl. <code>pods/ephemeralcontainers</code>.</p>
${icards([
    ['book', 'ValidatingAdmissionPolicy', 'The rule book: what is examined, what must be true. Built in, <b>stable since 1.30</b>, CEL.', B],
    ['link', '…PolicyBinding', 'Where it hangs, what a violation does: <code>[Deny]</code> (or Warn, Audit).', O],
    ['tag', 'Opt-in by namespace label', '<code>labflow.dev/image-policy: enforce</code>. Unlabelled ⇒ unchecked; guard labels with RBAC.', N],
  ], 3)}` },

  { t: 'Reading the CEL for one nginx:1.27 Pod', body: `
${flow([
    { t: 'images', s: '["nginx:1.27"] + [] + []', mau: B },
    { t: 'foreign', s: 'no allowed prefix ⇒ kept', mau: R },
    { t: 'unpinned', s: 'no @sha256 ⇒ kept', mau: R },
    { t: 'validations', s: 'size(…) == 0 false ⇒ refused', mau: N },
  ], { h: 110, fs: 19 })}
${cmp(['Syntax', 'Meaning', 'In → out'], [
    ['has(x)', 'Is this field present?', 'no init container: <code>has(object.spec.initContainers)</code> → false'],
    ['a ? b : c', 'If a, take b, otherwise c', '<code>false ? [\'busybox\'] : []</code> → []'],
    ['list.map(c, c.image)', 'Turn each element into something else', '<code>[{name:\'web\', image:\'nginx:1.27\'}]</code> → [\'nginx:1.27\']'],
    ['list.filter(i, …)', 'Keep elements where the condition is true', '<code>[\'a:1\', \'b:2\'].filter(i, i.startsWith(\'a\'))</code> → [\'a:1\']'],
    ['s.matches(\'re\')', 'Part of the string matches the regex', '<code>\'nginx:1.27\'.matches(\'@sha256:[a-f0-9]{64}$\')</code> → false'],
    ['size(list) == 0', '“there is none”', '<code>size([])</code> → 0'],
  ], { fs: 16.5, kw: 190, hm: ['#404040', B, G] })}` },

  { t: 'The gate at work — and two holes', body: `
${cmp(['Pod (program 04)', 'Verdict — ns bai-8-4, binding selects, action [Deny]'], [
    ['tag-only', REF('image not pinned by digest: ghcr.io/your-name/labflow-api:1.0')],
    ['other-registry', REF('image from a registry that is not allowed: nginx:1.27 · image not pinned by digest: nginx:1.27')],
    ['look-alike', REF('image from a registry that is not allowed: ghcr.io/your-name-evil/labflow-api@sha256:abab…')],
    ['bad-init', REF('image from a registry that is not allowed: busybox:1.36 · image not pinned by digest: busybox:1.36')],
    ['good-pod', '<span class="xanh">admitted</span> <span class="nho">registry.k8s.io/pause:3.5@sha256:1ff6c18f…</span>'],
  ], { fs: 15.5, kw: 150, hm: ['#404040', R] })}
<p class="cap" style="margin:0">A tiny translator for just this CEL, not Kubernetes’ engine — ${TR}; the policy messages are original.</p>
${two(cmp(['Program 05 · policy changed in memory', 'Gets through'], [
    ['correct version', 'good-pod'],
    ['forgot the <b>/</b> after your-name', '<span class="do">look-alike</span>, good-pod'],
    ['only containers, forgot init', '<span class="do">bad-init</span>, good-pod'],
  ], { fs: 16.5, kw: 250, hm: ['#404040', R] }),
    box('Trap: prefix without the /', '<code>startsWith(\'ghcr.io/your-name\')</code> is also true for <code>ghcr.io/your-name-evil/…</code> — an account anyone can register. Always end with <code>/</code>. An init container runs first and can read the same Secrets.', 'do2'))}` },

  { t: 'Turning on Deny does not clean up what runs', body: `
${timeline([
    ['Monday', 'Deny on', ['every old Pod still Running', 'nothing seems to happen']],
    ['Thursday', 'node drained', ['Pods evicted, ReplicaSet', 'asks for new ones']],
    ['Thursday', 'gate refuses', ['replicas drop,', 'service may go down']],
  ], { hl: [0], h: 230 })}
${two(sh(`$ kubectl get pods -A -o jsonpath='{..image}' \\
    | tr ' ' '\\n' | sort -u`, { title: ref + ' — review running images first' }) +
    `<p style="margin:0;font-size:18.5px">Not everything: CronJobs not yet due, Deployments at 0, rollback versions are absent — read the manifests in Git too.</p>`,
    box('Then [Warn, Audit] for a while', 'Warn goes only to whoever sent the request — for ReplicaSet Pods that is the controller, not you. Audit needs audit logging enabled. <b>Silence does not mean clean.</b> A container restarted in place by the kubelet is not checked.', 'lam'))}` },

  { t: 'Verifying signatures at admission', body: two(
    flow([
      { t: 'API server', s: 'calls the webhook', mau: B },
      { t: 'webhook', s: 'checks signature', mau: O },
      { t: 'answer', s: 'no ⇒ error', mau: G },
    ], { w: 430, h: 96, fs: 16 }) +
    icards([
      ['shield', 'Kyverno · Sigstore policy-controller', 'CEL cannot fetch from a registry ⇒ an admission <b>webhook</b> you install. Kyverno’s current type: <b>ImageValidatingPolicy</b> (ClusterPolicy deprecated in v1.19).', P],
      ['warn', 'The sample’s three limits', 'Paste a real public key · it covers only <code>ghcr.io/your-name/*</code> (keep the VAP) · checks only <code>images.containers</code>.', R],
    ], 1),
    cmp(['Program 06 · timeoutSeconds 15', 'failurePolicy Fail', 'failurePolicy Ignore'], [
      ['signed, answer after 1 s', '<span class="xanh">admitted</span> (webhook: yes)', '<span class="xanh">admitted</span> (webhook: yes)'],
      ['unsigned, answer after 1 s', REF('(webhook: no)'), REF('(webhook: no)')],
      ['registry slow, 20 s', REF('(call failed)'), '<span class="do">ADMITTED, NOTHING checked</span>'],
      ['webhook dead', REF('(call failed)'), '<span class="do">ADMITTED, NOTHING checked</span>'],
    ], { fs: 16, kw: 160, hm: ['#404040', G, R] }) + `<p class="cap" style="margin:0">${TR}; durations are assumptions.</p>` +
    box('For a security gate', '<b>Fail</b> (default; timeout default 10 s, 1–30 allowed), several webhook replicas, not on its own namespace, an emergency procedure to remove the policy.', 'xanh'), 'r46') },

  { t: 'Hands on kind (≥ 1.30) — and when it fails', body: `
${sh(`$ kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/ns.yaml
$ kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/chinh-sach.yaml
$ kubectl run xau --image=nginx:1.27 -n bai-8-4
$ kubectl run chi-co-tag --image=registry.k8s.io/pause:3.5 -n bai-8-4
$ kubectl run tot -n bai-8-4 --image=registry.k8s.io/pause:3.5@sha256:1ff6c18f…
$ kubectl create deployment web --image=nginx:1.27 -n bai-8-4`, { title: ref + ' (digest shortened)', sm: true })}
${two(cmp(['Command', 'You should see'], [
    ['xau', 'refused — names the policy + registry'],
    ['chi-co-tag', 'refused — no digest'],
    ['tot', 'created, Running'],
    ['web', 'Deployment, no Pod — see ReplicaSet events'],
  ], { fs: 16.5, kw: 110, hm: ['#404040', G] }),
    cmp(['You see', 'Do'], [
      ['error naming a policy', 'fix the image — not the policy'],
      ['Deployment, no Pod', '<code>kubectl describe replicaset</code>'],
      ['ImagePullBackOff', 'past the gate; wrong digest / no access (9.1)'],
      ['webhook errors, every Pod fails', 'restore via the runbook'],
    ], { fs: 16.5, kw: 200, hm: ['#404040', O] }))}` },

  { t: 'At work — and in the interview', body: `
${icards([
      ['git', 'Only CI pushes to prod', 'Scan, SBOM, sign by digest, update the digest in GitOps by PR.', G],
      ['clock', 'Rescan on a schedule', 'Every blocking finding has an owner and a deadline; accepted risks in Git with expiry.', O],
      ['layers', '[Warn, Audit] before Deny', 'Move to Deny once every violation is <b>fixed</b> — not when warnings stop.', B],
      ['box', 'cuongthai.com (one VPS)', 'No admission gate: scan before push, Compose <code>image: name@sha256:…</code>, pull-only registry key.', N],
    ], 2)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Tag vs digest? → a tag can move, a digest is a content hash; production pins digests.'],
      ['1–2 yrs', 'CRITICAL with no fix? → is it reached, reduce privileges/network, accept with expiry, watch for the patch.'],
      ['1–2 yrs', 'Only company images? → admission (VAP: prefix + digest, all 3 container kinds); RBAC does not read content.'],
      ['3+ yrs', 'Signed — what risk remains? → compromised build/key, malicious dep, a missed container kind, webhook on Ignore.'],
    ], { fs: 18, kw: 100, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Three questions: known dangers (<b>scan</b>), exact box (<b>digest</b>), who sealed it (<b>signature</b>)</li>
<li>Only the <b>admission gate</b> lives in the cluster — CI checks can be bypassed</li>
<li><b>Rescan</b> running images: same bytes, new verdict</li>
<li>A signature is not a safety certificate — verify <b>identity + issuer</b></li>
<li>VAP: end prefixes with <b>/</b>, cover <b>init + ephemeral</b>, use <b>Fail</b></li>
<li>Deny does not clean up running Pods — review first, Warn/Audit, then Deny</li>
</ul>
${box('Next', '<b>8.5 — Lab 8</b>: lock LabFlow with RBAC, NetworkPolicy, Pod Security and an image gate — all four together.', 'lam')}` },
]);
