import { spawnSync } from 'node:child_process';

import path from 'node:path';

const ruff = process.env.CODELAB_RUFF ??
  (process.env.CODELAB_PY ? path.join(path.dirname(process.env.CODELAB_PY), 'ruff') : 'ruff');
const cache = new Map();

function run(args, code) {
  const result = spawnSync(ruff, [...args, '--no-cache', '-'], {
    input: code,
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr || result.stdout);
  return result.stdout;
}

// Giữ cả import cần dùng ở phần viết tiếp trong mã khởi đầu.
export function format(code, starter = false, solution = "") {
  const key = starter + code + solution;
  if (cache.has(key)) return cache.get(key);
  const lines = code.split('\n');
  const atTop = line => /^(?:from |import )/.test(line);
  const imports = lines.filter(atTop).filter(line =>
    !starter || !solution || line.split('import ').at(-1).split(/, */).some(name =>
      solution.includes(name.split(' as ').at(-1))));
  const body = lines.filter(line => !atTop(line));
  const source = [...imports, '', ...body].join('\n');
  const rules = starter ? 'I' : 'I,F401';
  const fixed = run(['check', '--select', rules, '--fix-only'], source);
  const output = run(['format'],fixed);
  cache.set(key,output);
  return output;
}

export function check(modules) {
  const failures = [];
  let count = 0;
  for (const mod of modules) {
    for (const [i, de] of mod.de.entries()) {
      const solutions = [de.loiGiai, ...de.py.dung.map(b => b.tep)];
      for (const files of solutions) {
        for (const code of Object.values(files)) {
          count++;
          try {
            run(['check', '--select', 'E,F,I,B'], code);
          } catch (error) {
            failures.push(mod.slug + ' #' + (i + 1) + ' ' + error.message);
          }
        }
      }
    }
  }
  if (failures.length) throw Error(failures.join('\n'));
  console.log('Ruff E,F,I,B · '+count+' bản đạt');
}
