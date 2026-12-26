// chay/1-kiem-html-heuristic-en.mjs — Static heuristic & contrast check on Before vs After HTML
const beforeHtml = `
<form class="enroll">
  <input placeholder="Email">
  <button>Submit</button>
  <button class="del">X</button>
  <div class="err">ERR_422_INVALID_PAYLOAD</div>
</form>
`;

const afterHtml = `
<form class="enroll" novalidate>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required aria-describedby="email-hint">
  <p id="email-hint" class="after-hint">Use the email you log in with (name@domain.com).</p>
  <button type="submit" class="after-btn" data-pending-label="Saving..." aria-busy="false">Save email</button>
  <button type="button" class="after-btn del" data-undo-seconds="8">Remove note</button>
  <button type="button" class="after-btn undo" hidden>Undo</button>
  <p role="status" aria-live="polite" class="status"></p>
  <p role="alert" class="err"></p>
</form>
`;

function relLum(hex) {
  const n = hex.replace('#', '');
  const ch = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = ch.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fg, bg) {
  const l1 = relLum(fg), l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function audit(name, html, helperColor, bgColor) {
  const checks = [
    ['H1 status live region markup', /role="status"/.test(html) && /aria-busy=/.test(html)],
    ['H2/H9 alert region (no ERR_ code)', /role="alert"/.test(html) && !/ERR_\d+/.test(html)],
    ['H3 undo hook (data-undo-seconds)', /data-undo-seconds=/.test(html)],
    ['H5 label + input type', /<label\b/.test(html) && /type="email"/.test(html)],
    ['H8/AA helper contrast', contrastRatio(helperColor, bgColor) >= 4.5],
  ];
  const passed = checks.filter(([, ok]) => ok).length;
  const ratio = contrastRatio(helperColor, bgColor).toFixed(2);
  console.log(`${name} (${passed}/${checks.length} checks met, helper contrast ${ratio}:1 on ${bgColor})`);
  for (const [label, ok] of checks) {
    console.log(`  [${ok ? 'ok' : 'miss'}] ${label}`);
  }
}

audit('Before fix', beforeHtml, '#999999', '#ffffff');
audit('After fix', afterHtml, '#59625d', '#ffffff');
