// chay/1-quet-tu-dong-en.mjs — Run 5 static checks on a 12-defect checkout sample (English)
const html = `
<main>
  <section class="checkout-card">
    <h1>Complete your enrolment</h1>
    <h2>Order summary</h2>
    <img src="course-thumb.jpg">
    <img src="instructor.jpg" alt="IMG_4029.jpg">
    <form>
      <input id="email" type="email" class="err-only">
      <div class="promo-btn" onclick="applyPromo()">Apply code</div>
      <div class="header-actions">
        <button aria-label="Help">?</button>
        <button class="icon-close"><svg viewBox="0 0 16 16"></svg></button>
      </div>
      <p class="muted-note">By paying, you agree to our <a href="/terms" tabindex="5">Terms</a>.</p>
      <button type="submit" class="pay-btn">Pay now</button>
    </form>
  </section>
</main>
`;

const styles = {
  mutedNote: { fg: '#8a9490', bg: '#ffffff', sizePx: 14, bold: false },
  bodyFixed: { fg: '#4b5551', bg: '#ffffff', sizePx: 16, bold: false },
  inputBorderBad: { fg: '#b5beb9', bg: '#ffffff', role: 'ui' },
  inputBorderGood: { fg: '#6d7772', bg: '#ffffff', role: 'ui' },
  focusRing: { fg: '#0f6e56', bg: '#ffffff', role: 'ui' },
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// 5 static rules in this script (subset of axe / Lighthouse checks)
const autoHits = [];

for (const m of html.matchAll(/<img\b([^>]*)>/g)) {
  if (!/\balt\s*=/.test(m[1])) {
    autoHits.push('1.1.1 A   <img> missing alt attribute');
  }
}

for (const m of html.matchAll(/<input\b([^>]*)>/g)) {
  const idMatch = m[1].match(/\bid="([^"]+)"/);
  const hasLabel = idMatch && new RegExp(`<label[^>]*for="${idMatch[1]}"`).test(html);
  const hasAria = /\baria-label(ledby)?=/.test(m[1]);
  const hasPlaceholder = /\bplaceholder=/.test(m[1]);
  if (!hasLabel && !hasAria && !hasPlaceholder) {
    autoHits.push('1.3.1 A   <input id="email"> has no <label> or aria-label');
  }
}

for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
  const text = m[2].replace(/<[^>]+>/g, '').trim();
  const hasAria = /\baria-label(ledby)?=/.test(m[1]);
  if (!text && !hasAria) {
    autoHits.push('4.1.2 A   <button class="icon-close"> has no accessible name');
  }
}

const mutedRatio = contrastRatio(styles.mutedNote.fg, styles.mutedNote.bg);
if (mutedRatio < 4.5) {
  autoHits.push(
    `1.4.3 AA  .muted-note contrast ${mutedRatio.toFixed(2)}:1, below 4.50:1 (${styles.mutedNote.fg} on ${styles.mutedNote.bg})`
  );
}

for (const m of html.matchAll(/\btabindex="([1-9]\d*)"/g)) {
  autoHits.push(`2.4.3 A   tabindex="${m[1]}" breaks natural keyboard order (axe tabindex best-practice)`);
}

// Pre-listed remaining defects (not detected by this static script)
const notCaughtByScript = [
  '[Browser] 2.5.8 AA  .icon-close is 18x18 px, 2px from Help (caught by Lighthouse / axe WCAG 2.2 target-size)',
  '[Manual]  1.1.1 A   alt="IMG_4029.jpg" is non-empty, so scanner passes it',
  '[Manual]  2.1.1 A   <div class="promo-btn" onclick> unreachable by Tab/Enter',
  '[Manual]  2.4.7 AA  button:focus { outline: none } hides focus ring',
  '[Manual]  1.4.1 A   .err-only marks invalid field with red border only',
  '[Manual]  1.4.10 AA 720px fixed container forces horizontal scroll at 320px',
  '[Manual]  2.4.3 A   confirm modal lets focus leak behind dialog (and ignores Escape per ARIA APG)',
];

const total = autoHits.length + notCaughtByScript.length;
console.log(`Sample page audit (${total} planted WCAG 2.2 AA defects, 5-rule static script):`);
console.log(`Caught by static script: ${autoHits.length} / ${total}`);
for (const line of autoHits) console.log('  [Auto]    ' + line);
console.log(`Not caught by script (listed from audit): ${notCaughtByScript.length} / ${total}`);
for (const line of notCaughtByScript) console.log('  ' + line);
