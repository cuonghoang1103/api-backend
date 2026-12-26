// Mô phỏng 3 chiến lược kiểm tra dữ liệu — bản tiếng Việt.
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

console.log('Tình huống 1: gõ đúng "linh@gmail.com" (14 phím rồi rời ô)');
for (const [label, mode] of [
  ['Mỗi phím gõ', 'onInput'],
  ['Rời ô và xoá khi sửa', 'onBlurThenInput'],
  ['Chỉ kiểm khi gửi', 'onSubmit'],
]) {
  const r = simulate(mode, traceValid);
  console.log(`  ${label.padEnd(23)} báo lỗi oan: ${String(r.prematureFlashes).padStart(2)} lần`);
}

console.log('Tình huống 2: gõ "linh@gmail", rời ô, rồi gõ thêm ".com"');
for (const [label, mode] of [
  ['Mỗi phím gõ', 'onInput'],
  ['Rời ô và xoá khi sửa', 'onBlurThenInput'],
  ['Chỉ kiểm khi gửi', 'onSubmit'],
]) {
  const r = simulate(mode, traceTypoThenFix);
  const bat = r.caughtAtBlur ? 'có   ' : 'không';
  const xoa = r.clearedImmediatelyOnValid ? 'có' : 'không';
  console.log(
    `  ${label.padEnd(23)} báo oan: ${String(r.prematureFlashes).padStart(2)} | bắt khi rời ô: ${bat} | xoá lúc sửa: ${xoa}`
  );
}
