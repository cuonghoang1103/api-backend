// chay/3.mjs — Validate a one-page usability test report in Markdown (length, clip evidence, owners).
const md = `# Checkout Usability Test: 1-Page Report
Context: 5 moderated sessions, 20 min each, staging build v1.4.
Worked well: 5/5 picked a course plan in under 25 s; 5/5 understood total price.

## Top P0/P1 fixes for this 2.0d sprint (82.5% pain cleared)
- [P0] F1 (4/5, Sev 4, 0.50d): Greyed-out Submit button looks frozen; no error hint | Clip: P2 04:12-04:39 (27s) | Fix: Keep Submit enabled, show inline error, focus first invalid input. | Owner: FE (Minh)
- [P1] F2 (3/5, Sev 3, 0.50d): Discount code link blends into body text | Clip: P3 06:05-06:34 (29s) | Fix: Replace grey link with bordered "Add coupon" button above total. | Owner: FE (Minh)
- [P1] F3 (4/5, Sev 2, 1.00d): Confirmation screen hides order code below fold | Clip: P1 09:18-09:41 (23s) | Fix: Place order ID and receipt summary in the top 240px. | Owner: FE (Lan)

Backlog (P2/P3): F4, F5.
Next test: Re-test 3 new users on Friday after F1-F3 ship.`;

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
