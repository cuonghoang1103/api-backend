// Analyze 120 simulated checkout sessions: funnel drop-off, dead clicks, rage clicks, median step time.
const sessions = [];
for (let i = 0; i < 120; i++) {
  const step1 = true;
  const step2 = i < 108;
  const deadClicks = step2 ? (i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0) : 0;
  const rageClicks = step2 && i < 31 ? 1 : 0;
  const step3 = step2 && i < 72;
  const step4 = step3 && i < 65;
  const step2Sec = step2 ? 18 + ((i * 11) % 35) + deadClicks * 6 + rageClicks * 9 : null;
  sessions.push({ step1, step2, step3, step4, deadClicks, rageClicks, step2Sec });
}

const pct = (n, d) => ((n / d) * 100).toFixed(1) + '%';
const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const s1 = sessions.filter((x) => x.step1).length;
const s2 = sessions.filter((x) => x.step2).length;
const s3 = sessions.filter((x) => x.step3).length;
const s4 = sessions.filter((x) => x.step4).length;
const deadTotal = sessions.reduce((a, x) => a + x.deadClicks, 0);
const deadSessions = sessions.filter((x) => x.deadClicks > 0).length;
const rageSessions = sessions.filter((x) => x.rageClicks > 0).length;
const medStep2 = median(sessions.filter((x) => x.step2Sec !== null).map((x) => x.step2Sec));

console.log(`Simulated funnel (${s1} sessions):`);
console.log(`  Step 1 Course list     : ${String(s1).padStart(3)} (100.0%)`);
console.log(`  Step 2 Details & promo : ${String(s2).padStart(3)} (${pct(s2, s1).padStart(5)})  drop from prev: ${pct(s1 - s2, s1)}`);
console.log(`  Step 3 Payment info    : ${String(s3).padStart(3)} (${pct(s3, s1).padStart(5)})  drop from prev: ${pct(s2 - s3, s2)}`);
console.log(`  Step 4 Confirmed       : ${String(s4).padStart(3)} (${pct(s4, s1).padStart(5)})  drop from prev: ${pct(s3 - s4, s3)}`);
console.log(`Step 2 friction signals:`);
console.log(`  dead clicks (.promo-pill)  : ${deadTotal} clicks across ${deadSessions}/${s2} sessions (${pct(deadSessions, s2)})`);
console.log(`  rage clicks (#apply-coupon): ${rageSessions}/${s2} sessions (${pct(rageSessions, s2)})`);
console.log(`  median time on Step 2      : ${medStep2.toFixed(1)} s`);
