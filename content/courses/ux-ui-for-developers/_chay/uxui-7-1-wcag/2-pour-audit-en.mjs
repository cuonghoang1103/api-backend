// chay/2-pour-audit-en.mjs — Minimal static POUR audit comparing broken vs fixed signup card

const broken = {
  name: 'Before (broken card)',
  html: `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    .card { color: #94a3b8; background: #ffffff; max-width: 320px; }
    .err  { border: 1px solid #dc2626; }
    .btn  { height: 20px; width: 90px; outline: none; }
  </style>
</head>
<body>
  <div class="card">
    <img src="lock.png">
    <input type="email" placeholder="Email" class="err">
    <div class="btn" onclick="submitForm()">Continue</div>
    <div class="toast" id="toast"></div>
  </div>
  <script>
    function submitForm() {
      document.getElementById('toast').textContent = 'Saved';
    }
  </script>
</body>
</html>`,
};

const fixed = {
  name: 'After (fixed card)',
  html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    .card { color: #1e293b; background: #ffffff; max-width: 320px; }
    .err  { border: 1px solid #b91c1c; }
    .btn  { min-height: 44px; min-width: 90px; }
    .btn:focus-visible { outline: 3px solid #0f6e56; outline-offset: 2px; }
  </style>
</head>
<body>
  <form class="card" id="signup" novalidate>
    <img src="lock.png" alt="">
    <label for="email">Work email</label>
    <input id="email" type="email" aria-describedby="email-err" aria-invalid="true" class="err">
    <p id="email-err">Error: enter a valid email address.</p>
    <button type="submit" class="btn">Continue</button>
    <p role="status" class="toast" id="toast"></p>
  </form>
  <script>
    document.getElementById('signup').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('email');
      const err = document.getElementById('email-err');
      const toast = document.getElementById('toast');
      const bad = !input.checkValidity() || !input.value.trim();
      input.setAttribute('aria-invalid', String(bad));
      input.classList.toggle('err', bad);
      err.hidden = !bad;
      toast.textContent = bad ? '' : 'Saved';
    });
  </script>
</body>
</html>`,
};

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

function audit(sample) {
  const css = sample.html.match(/<style>([\s\S]*?)<\/style>/i)?.[1] ?? '';
  const fg = css.match(/\.card\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#000000';
  const bg = css.match(/\.card\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#ffffff';
  const cr = ratio(fg, bg);
  const btnH = Number(css.match(/\.btn\s*\{[^}]*(?:min-)?height:\s*(\d+)px/i)?.[1] ?? 0);

  const checks = [
    { p: 'P', sc: '1.1.1 (A) ', ok: /<img\b[^>]*\balt=/.test(sample.html), msg: 'img has alt' },
    { p: 'P', sc: '1.4.3 (AA)', ok: cr >= 4.5, msg: `contrast ${cr.toFixed(2)}:1 (needs 4.5:1)` },
    { p: 'O', sc: '2.1.1 (A) ', ok: /<button\b/.test(sample.html), msg: 'native button (keyboard)' },
    { p: 'O', sc: '2.4.7 (AA)', ok: !/outline:\s*none/i.test(css), msg: 'focus ring kept' },
    { p: 'O', sc: '2.5.8 (AA)', ok: btnH >= 24, msg: `target height ${btnH} px (needs 24 px)` },
    { p: 'U', sc: '3.1.1 (A) ', ok: /<html\b[^>]*\blang=/.test(sample.html), msg: 'html lang set' },
    { p: 'U', sc: '3.3.2 (A) ', ok: /<label\b[^>]*\bfor=/.test(sample.html), msg: 'explicit label' },
    { p: 'R', sc: '4.1.2 (A) ', ok: !/<div\b[^>]*onclick=/.test(sample.html), msg: 'no clickable div' },
    { p: 'R', sc: '4.1.3 (AA)', ok: /role="status"|aria-live=/.test(sample.html), msg: 'live status message' },
  ];

  const passed = checks.filter((c) => c.ok).length;
  console.log(`${sample.name} | Passed ${passed}/${checks.length} sample checks`);
  for (const c of checks) {
    console.log(`[${c.ok ? 'Pass' : 'Fail'}] ${c.p} ${c.sc}  ${c.msg}`);
  }
}

audit(broken);
console.log('');
audit(fixed);
