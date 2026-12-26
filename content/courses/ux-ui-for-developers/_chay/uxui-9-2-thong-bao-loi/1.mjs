// chay/1.mjs — Compute WCAG 2.x contrast ratios for error styles and audit before/after error copy.
const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (fg, bg) => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pairs = [
  ['Light fail  (#ef4444 on #ffffff)', '#ef4444', '#ffffff'],
  ['Light pass  (#b42318 on #ffffff)', '#b42318', '#ffffff'],
  ['Light tint  (#a33b1f on #fbe9e2)', '#a33b1f', '#fbe9e2'],
  ['Dark fail   (#b42318 on #1c2225)', '#b42318', '#1c2225'],
  ['Dark pass   (#f2a08a on #1c2225)', '#f2a08a', '#1c2225'],
  ['Dark tint   (#f2a08a on #40241c)', '#f2a08a', '#40241c'],
];

console.log('WCAG 1.4.3 AA contrast check (normal text needs >= 4.5:1):');
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const verdict = r >= 4.5 ? 'PASS AA' : 'FAIL AA';
  console.log(`  ${label}  ->  ${r.toFixed(2)}:1  [${verdict}]`);
}

const JARGON = /\b(4\d\d|5\d\d|ERR_[A-Z0-9_]+|null|exception|invalid input|validation failed)\b/i;
const BLAME = /\b(you forgot|you entered an? invalid|you failed|wrong password|your fault)\b/i;
const ACTION = /\b(try|use|add|enter|check|contact|choose|sign in|reset|shorten)\b/i;

const cases = [
  ['Before 1', 'Error 422: Invalid input.'],
  ['After  1', 'Enter an email with @, like name@example.com.'],
  ['Before 2', 'You entered an invalid password.'],
  ['After  2', 'Password needs at least 8 characters. Add 3 more.'],
  ['Before 3', 'ERR_UPLOAD_413: File upload exception.'],
  ['After  3', 'This photo is 12 MB. Choose a JPG or PNG under 5 MB.'],
];

console.log('');
console.log('Error message audit (target: <= 75 chars, no jargon, no blame, has next step):');
for (const [tag, msg] of cases) {
  const len = msg.length;
  const words = msg.trim().split(/\s+/).length;
  const jargon = JARGON.test(msg);
  const blame = BLAME.test(msg);
  const action = ACTION.test(msg);
  const pass = len <= 75 && !jargon && !blame && action;
  console.log(
    `  ${tag} | ${String(words).padStart(2)} words | ${String(len).padStart(2)} ch | jargon:${jargon ? 'yes' : 'no '} | blame:${blame ? 'yes' : 'no '} | next:${action ? 'yes' : 'no '} -> ${pass ? 'OK' : 'FIX'}`
  );
}
