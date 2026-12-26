const issues = [
  { id: 'F1', sev: 4, freq: 4, eff: 1, src: 'S2+Int(4/5)+H9', title: 'Continue button disabled, no reason' },
  { id: 'F2', sev: 4, freq: 3, eff: 1, src: 'S3+Int(3/5)+H1', title: 'Hidden VAT/fee appears at Step 3' },
  { id: 'F3', sev: 2, freq: 4, eff: 1, src: 'S2+Int(4/5)+H8', title: 'Promo box looks required on Step 2' },
  { id: 'F4', sev: 2, freq: 3, eff: 1, src: 'Heuristic+1.4.3', title: 'Low-contrast helper and 30px inputs' },
  { id: 'F5', sev: 3, freq: 3, eff: 2, src: 'Int(3/5)+H3', title: 'Back button wipes Step 2 fields' },
  { id: 'F6', sev: 1, freq: 1, eff: 2, src: 'Opinion only', title: 'Swap hero font to rounded sans' },
];
const tier = (s) => (s >= 10 ? 'P0   ' : s >= 6 ? 'P1   ' : s >= 3 ? 'P2   ' : 'Defer');
const ranked = issues
  .map((x) => ({ ...x, score: (x.sev * x.freq) / x.eff }))
  .sort((a, b) => b.score - a.score || b.sev - a.sev);
console.log('Rank Tier  Score ID S*F/E Sources         Issue');
ranked.forEach((x, i) => {
  const f = `${x.sev}*${x.freq}/${x.eff}`;
  console.log(`${String(i + 1).padStart(4)} ${tier(x.score)} ${x.score.toFixed(1).padStart(5)} ${x.id} ${f} ${x.src.padEnd(15)} ${x.title}`);
});
