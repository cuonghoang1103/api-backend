import { readFileSync } from 'node:fs';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const source = (file) => readFileSync(new URL('./lab/' + file, import.meta.url), 'utf8').trimEnd();
export const code = (lang, script) => `<pre><code class="language-${lang}">${escape(script)}</code></pre>`;

function example(file, output) {
  const node = file.endsWith('.mjs');
  const shell = file.endsWith('.sh');
  const command = file === 'nang-cap-pg.sh' ? 'OLD_BIN=/opt/homebrew/opt/postgresql@14/bin NEW_BIN=/opt/homebrew/opt/postgresql@18/bin sh ' + file
    : file === 'vong-doi.py' ? 'python3 vong-doi.py 2026-12-31'
    : file === 'truy-cap.sh' ? 'sh ' + file : shell
    ? 'docker run --rm --user postgres -v "$PWD:/lab:ro" -w /tmp postgres:17-alpine sh /lab/' + file
    : (node ? 'node' : 'python3') + ' ' + file;
  const script = source(file).replace("import { exercise } from './http.mjs';", () => source('http.mjs'));
  return `<pre><code class="language-bash">${command}</code></pre>
${code(shell ? 'bash' : node ? 'javascript' : 'python', script)}
<div class="out">${escape(output.trim())}</div>`;
}

export function bai({ slug, title, description, output, en, vi, file, real }) {
  const lab = example(file ?? slug.split('-').slice(3).join('-') + '.py', output);
  const render = (lang, body, heading) => `<div class="ml-${lang}">
<h2>${heading}</h2>
${body.trim().replace('<!-- lab -->', () => lab).replace('<!-- real -->', () =>
    real.file ? example(real.file, real.output) : real[lang])}
</div>`;
  const [english, vietnamese] = title.split('|||');
  return {
    slug, title, description, type: 'LESSON', isFreePreview: true,
    content: render('en', en, english) + '\n' + render('vi', vi, vietnamese),
  };
}
