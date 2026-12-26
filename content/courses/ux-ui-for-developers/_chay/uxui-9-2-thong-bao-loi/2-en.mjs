// chay/2-en.mjs — Classify confirmation friction by reversibility and blast radius, and audit button pairs.
const actions = [
  { name: 'Archive 1 note', reversible: true, blast: 'single', badButtons: ['Cancel', 'OK'], goodButtons: ['Undo (5 s toast)'] },
  { name: 'Delete 1 draft', reversible: true, blast: 'single', badButtons: ['No', 'Yes'], goodButtons: ['Undo (5 s toast)'] },
  { name: 'Revoke API key', reversible: false, blast: 'single', badButtons: ['Cancel', 'Confirm'], goodButtons: ['Keep key', 'Revoke key'] },
  { name: 'Cancel Pro plan', reversible: false, blast: 'account', badButtons: ['Cancel', 'Cancel'], goodButtons: ['Keep Pro plan', 'Cancel plan'] },
  { name: 'Delete workspace (14 members)', reversible: false, blast: 'multi', badButtons: ['Cancel', 'OK'], goodButtons: ['Keep workspace', 'Type name and Delete'] },
];

const pickPattern = ({ reversible, blast }) => {
  if (reversible) return 'Instant action with Undo toast (5 to 8 s)';
  if (blast === 'multi') return 'Typed-name confirmation modal';
  return 'Specific confirmation modal';
};

const GENERIC = /^(ok|yes|no|confirm|submit|cancel)$/i;

console.log('Confirmation pattern matrix:');
for (const a of actions) {
  const pattern = pickPattern(a);
  const badAmbiguous = a.badButtons.some((b) => GENERIC.test(b));
  const goodAmbiguous = a.goodButtons.some((b) => GENERIC.test(b));
  const badPair = a.badButtons.join(' / ');
  const goodPair = a.goodButtons.join(' / ');
  console.log(`  ${a.name.padEnd(29)} | rev: ${a.reversible ? 'yes' : 'no '} | ${pattern}`);
  console.log(`    old: ${badPair} (${badAmbiguous ? 'vague' : 'clear'}) | new: ${goodPair} (${goodAmbiguous ? 'vague' : 'clear'})`);
}
