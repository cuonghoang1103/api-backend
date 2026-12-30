import { readFileSync } from 'node:fs';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function bai({ slug, title, description, output, en, vi }) {
  const file = slug.split('-').slice(3).join('-') + '.py';
  const script = readFileSync(new URL('./lab/' + file, import.meta.url), 'utf8').trimEnd();
  const lab = `<pre><code class="language-bash">python3 ${file}</code></pre>
<pre><code class="language-python">${escape(script)}</code></pre>
<div class="out">${escape(output.trim())}</div>`;
  const render = (lang, body, heading) => `<div class="ml-${lang}">
<h2>${heading}</h2>
${body.trim().replace('<!-- lab -->', () => lab)}
</div>`;
  const [english, vietnamese] = title.split('|||');
  return {
    slug, title, description, type: 'LESSON', isFreePreview: true,
    content: render('en', en, english) + '\n' + render('vi', vi, vietnamese),
  };
}
