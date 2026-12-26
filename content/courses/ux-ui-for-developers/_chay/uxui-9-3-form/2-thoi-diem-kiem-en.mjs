// Simulate 3 validation timing strategies — English version.
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function simulate(mode, events) {
  let value = '';
  let hasError = false;
  let prematureFlashes = 0;
  let caughtAtBlur = false;
  let clearedImmediatelyOnValid = false;

  for (const ev of events) {
    if (ev.type === 'char') {
      value += ev.ch;
      const valid = isEmail(value);
      if (mode === 'onInput') {
        hasError = !valid;
        if (hasError && !ev.afterFirstBlur) prematureFlashes++;
        if (ev.afterFirstBlur && valid && !clearedImmediatelyOnValid) {
          clearedImmediatelyOnValid = true;
        }
      } else if (mode === 'onBlurThenInput') {
        if (hasError) {
          hasError = !valid;
          if (valid) clearedImmediatelyOnValid = true;
        }
      }
    } else if (ev.type === 'blur') {
      const valid = isEmail(value);
      if (mode === 'onInput' || mode === 'onBlurThenInput') {
        hasError = !valid;
        if (!ev.afterFirstBlur && hasError) caughtAtBlur = true;
      }
    } else if (ev.type === 'submit') {
      hasError = !isEmail(value);
    }
  }
  return { prematureFlashes, caughtAtBlur, clearedImmediatelyOnValid, finalError: hasError };
}

const traceValid = [
  ...[...'linh@gmail.com'].map((ch) => ({ type: 'char', ch, afterFirstBlur: false })),
  { type: 'blur', afterFirstBlur: false },
  { type: 'submit' },
];

const traceTypoThenFix = [
  ...[...'linh@gmail'].map((ch) => ({ type: 'char', ch, afterFirstBlur: false })),
  { type: 'blur', afterFirstBlur: false },
  ...[...'.com'].map((ch) => ({ type: 'char', ch, afterFirstBlur: true })),
  { type: 'blur', afterFirstBlur: true },
  { type: 'submit' },
];

console.log('Case 1: typing "linh@gmail.com" cleanly (14 keystrokes, then blur)');
for (const [label, mode] of [
  ['Every keystroke', 'onInput'],
  ['On blur + clear on fix', 'onBlurThenInput'],
  ['On submit only', 'onSubmit'],
]) {
  const r = simulate(mode, traceValid);
  console.log(`  ${label.padEnd(24)} premature errors: ${String(r.prematureFlashes).padStart(2)}`);
}

console.log('Case 2: typing "linh@gmail", blurring, then adding ".com"');
for (const [label, mode] of [
  ['Every keystroke', 'onInput'],
  ['On blur + clear on fix', 'onBlurThenInput'],
  ['On submit only', 'onSubmit'],
]) {
  const r = simulate(mode, traceTypoThenFix);
  const caught = r.caughtAtBlur ? 'yes' : 'no ';
  const cleared = r.clearedImmediatelyOnValid ? 'yes' : 'no';
  console.log(
    `  ${label.padEnd(24)} premature: ${String(r.prematureFlashes).padStart(2)} | caught on blur: ${caught} | clears on fix: ${cleared}`
  );
}
