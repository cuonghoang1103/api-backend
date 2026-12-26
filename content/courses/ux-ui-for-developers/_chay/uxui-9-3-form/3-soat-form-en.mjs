// Static audit for before/after form HTML — English version.
const brokenForm = `
<form>
  <input type="text" name="email" placeholder="Email">
  <input type="text" name="phone" placeholder="Phone">
  <input type="number" name="otp" placeholder="6-digit code">
  <button type="submit">Continue</button>
</form>
`;

const fixedForm = `
<form novalidate>
  <label for="f-email">Email</label>
  <input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" aria-describedby="e-email">
  <p id="e-email" class="err" aria-live="polite"></p>
  <label for="f-phone">Phone</label>
  <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" aria-describedby="e-phone">
  <p id="e-phone" class="err" aria-live="polite"></p>
  <label for="f-otp">6-digit code</label>
  <input id="f-otp" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="e-otp">
  <p id="e-otp" class="err" aria-live="polite"></p>
  <button type="submit">Continue</button>
</form>
`;

const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i')) || [])[1] || null;

function audit(html) {
  const labels = new Set([...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map((m) => m[1]));
  const inputs = [...html.matchAll(/<input\b[^>]*>/gi)].map((m) => m[0]);
  let matched = 0, phOnly = 0, kb = 0, ac = 0, err = 0;

  for (const tag of inputs) {
    const id = attr(tag, 'id'), name = attr(tag, 'name'), type = attr(tag, 'type') || 'text';
    const im = attr(tag, 'inputmode'), auto = attr(tag, 'autocomplete'), ph = attr(tag, 'placeholder'), db = attr(tag, 'aria-describedby');
    const hasLabel = Boolean(id && labels.has(id));
    if (hasLabel) matched++;
    if (!hasLabel && ph) phOnly++;
    if ((name === 'email' && type === 'email') || (name === 'phone' && (type === 'tel' || im === 'tel')) || (name === 'otp' && type === 'text' && im === 'numeric')) kb++;
    if (auto) ac++;
    if (db && html.includes(`id="${db}"`)) err++;
  }
  const n = inputs.length;
  const issues = (n - matched) + phOnly + (n - kb) + (n - ac) + (n - err);
  return { n, matched, phOnly, kb, ac, err, issues };
}

for (const [label, html] of [['Before', brokenForm], ['After ', fixedForm]]) {
  const r = audit(html);
  console.log(`${label} | labels: ${r.matched}/${r.n} | placeholder-only: ${r.phOnly} | keyboard: ${r.kb}/${r.n} | autocomplete: ${r.ac}/${r.n} | linked errors: ${r.err}/${r.n} | total issues: ${r.issues}`);
}
