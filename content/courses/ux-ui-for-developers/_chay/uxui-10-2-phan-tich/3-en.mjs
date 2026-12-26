// chay/3-en.mjs — Validate the worked-example one-page report (matches lint-report.mjs in en.html).
const md = `# Checkout Usability Test: 1-Page Report
Context: 5 moderated sessions, 20 min each, build v1.4.
Worked well: 5/5 picked a plan in under 25 s and understood total price.

## Top P0/P1 fixes for this 2.0d sprint (F1 + F6 + F2 + F4, 34/44 = 77.3% pain cleared)
- [P0] F1 (4/5, Sev 4, 0.50d): Submit looks frozen | Clip: P2 04:12-04:39 (27s) | Fix: Keep Submit enabled, show inline error. | Owner: FE (Minh)
- [P0] F6 (1/5, Sev 4, 0.50d): Intl card crashes | Clip: P3 07:10-07:38 (28s) | Fix: Handle gateway error cleanly. | Owner: BE (An)
- [P1] F2 (3/5, Sev 3, 0.50d): Coupon link blends in | Clip: P3 06:05-06:34 (29s) | Fix: Add bordered coupon button. | Owner: FE (Minh)

Deferred P1: F3 (1.00d, order code below fold). Fits remaining 0.25d: F4. Backlog: F5.
Next test: Re-test 3 new users on Friday after deploy.`;

const words = md.trim().split(/\s+/).length;
const items = md.split('\n').filter((l) => /^- \[P[01]\]/.test(l.trim()));
const clipRe = /Clip:\s*P\d+\s+\d{2}:\d{2}-\d{2}:\d{2}\s+\((\d+)s\)/;
const ownerRe = /Owner:\s*\S+/;
const missingClip = items.filter((l) => !clipRe.test(l)).length;
const missingOwner = items.filter((l) => !ownerRe.test(l)).length;
const maxSec = Math.max(0, ...items.map((l) => Number(l.match(clipRe)?.[1] ?? 0)));
const ok =
  words <= 350 &&
  items.length >= 3 &&
  items.length <= 5 &&
  !missingClip &&
  !missingOwner &&
  maxSec <= 45;

console.log(`Word count:      ${words} words (limit <= 350 -> ${words <= 350 ? 'OK' : 'TOO LONG'})`);
console.log(`P0/P1 findings:  ${items.length} (target 3-5 -> ${items.length >= 3 && items.length <= 5 ? 'OK' : 'CHECK'})`);
console.log(`Missing clips:   ${missingClip} | longest clip: ${maxSec}s (limit <= 45s -> ${maxSec <= 45 ? 'OK' : 'TOO LONG'})`);
console.log(`Missing owners:  ${missingOwner}`);
console.log(`Report status:   ${ok ? 'READY FOR SPRINT PLANNING' : 'NEEDS FIXES'}`);
