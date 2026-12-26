// chay/1-ma-tran-bien-the.mjs
// Compare boolean-flag props vs semantic enum variants on a Button component.

const boolFlags = ['isPrimary', 'isSecondary', 'isDanger', 'isOutline', 'isSmall'];
const totalBoolStates = 1 << boolFlags.length;

let validBool = 0;
let conflictingTone = 0;
let missingTone = 0;
let redundantOutline = 0;

for (let mask = 0; mask < totalBoolStates; mask++) {
  const on = (name) => Boolean(mask & (1 << boolFlags.indexOf(name)));
  const tones = [on('isPrimary'), on('isSecondary'), on('isDanger')].filter(Boolean).length;
  const outline = on('isOutline');

  if (tones > 1) {
    conflictingTone++;
  } else if (tones === 0 && !outline) {
    missingTone++;
  } else if (tones === 1 && outline && on('isPrimary')) {
    // Primary filled + outline at the same time is ambiguous
    redundantOutline++;
  } else {
    validBool++;
  }
}

const variants = ['primary', 'secondary', 'destructive', 'ghost'];
const sizes = ['sm', 'md', 'lg'];
const totalEnumStates = variants.length * sizes.length;

const pctBroken = (((totalBoolStates - validBool) / totalBoolStates) * 100).toFixed(1);

console.log('Boolean props (5 flags: isPrimary, isSecondary, isDanger, isOutline, isSmall)');
console.log(`  total combinations:   ${totalBoolStates}`);
console.log(`  conflicting tones:    ${conflictingTone}  (e.g. isPrimary + isDanger)`);
console.log(`  missing tone:         ${missingTone}   (none selected)`);
console.log(`  ambiguous outline:    ${redundantOutline}   (isPrimary + isOutline)`);
console.log(`  sensible states:      ${validBool}  (${pctBroken}% of combinations are invalid or ambiguous)`);
console.log('');
console.log('Enum matrix (variant: 4 roles x size: 3 steps)');
console.log(`  total combinations:   ${totalEnumStates}  (${variants.join(', ')} x ${sizes.join(', ')})`);
console.log(`  invalid combinations: 0   (0.0% broken by type design)`);
