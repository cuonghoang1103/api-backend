const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const h = (en, vi) => [en, vi].map(s => `<h3>${s}</h3>`);
export const p = (en, vi) => [en, vi].map(s => `<p>${s}</p>`);
export const loi = (en, vi) => [en, vi].map((s, i) =>
  `<div class="callout warn"><p><strong>${i ? 'Lỗi hay gặp' : 'Common mistake'}</strong> ${s}</p></div>`);

export function bang(dau, ...dong) {
  const hang = (cells, tag, i) => '<tr>' + cells.map(c =>
    `<${tag}>${Array.isArray(c) ? c[i] : c}</${tag}>`).join('') + '</tr>';
  return [0, 1].map(i => `<table><thead>${hang(dau, 'th', i)}</thead><tbody>
${dong.map(d => hang(d, 'td', i)).join('\n')}
</tbody></table>`);
}

export function chay(code, output, language = 'js') {
  const html = `<pre><code class="language-${language}">${esc(code)}</code></pre>
<div class="out">${esc(output)}</div>`;
  return [html, html];
}

export function mau(loai, en, vi = en) {
  return [en, vi].map(s => `<pre><code class="language-${loai}">${esc(s)}</code></pre>`);
}

export function link(khoa, slug, en, vi) {
  if (Array.isArray(en)) [en, vi] = en; // nhận cả cặp ['EN', 'VI']
  return [en, vi].map(s => `<a href="/courses/${khoa}/learn?lessonSlug=${slug}">${s}</a>`);
}

export function soDo(en, vi) {
  return mau('mermaid', ...[en, vi].map(s => `graph TD
  ${s}`));
}

export function bai({ lead, noiDung, phut, viec, giai, tuKiem, phongVan, tiep, lien, may, duAn }) {
  return (lesson) => {
    const [, chuong, so] = lesson.slug.match(/-(\d+)-(\d+)-/);
    const mot = (i) => {
      const muc = chuong === '0' ? (i ? 'Mục 0' : 'Section 0') : (i ? 'Chương ' : 'Chapter ') + chuong;
      const thucHanh = may ? (i ? 'Thực hành trên máy' : 'Hands-on exercise') : (i ? 'Thực hành trên giấy' : 'Paper exercise');
      const khoi = ds => ds.map(d => d[i]).join('\n');
      const hoi = ds => ds.map(([q, a]) =>
        `<details><summary>${q[i]}</summary><p>${a[i]}</p></details>`).join('\n');
      const nhan = duAn
        ? (i ? 'Gợi ý và tiêu chí tự chấm' : 'Hints and grading criteria')
        : (i ? 'Mở lời giải và đối chiếu kết quả mẫu' : 'Compare your work with a sample solution');
      return `<div class="ml-${i ? 'vi' : 'en'}">
<span class="eyebrow">${muc} · ${i ? 'Bài' : 'Lesson'} ${chuong}.${so}</span>
<h2>${lesson.title.split('|||')[i]}</h2>
<p class="lead">${lead[i]}</p>
${khoi(noiDung)}
<h3>${thucHanh} · ${phut} ${i ? 'phút' : 'minutes'}</h3>
<ol>${viec.map(v => `<li>${v[i]}</li>`).join('\n')}</ol>
<details><summary>${nhan}</summary>
${khoi(giai)}
</details>
<h3>${i ? 'Tự kiểm tra' : 'Check your understanding'}</h3>
${hoi(tuKiem)}
<h3>${i ? 'Phỏng vấn' : 'Interview practice'}</h3>
${hoi(phongVan)}
<p><strong>${tiep ? (i ? 'Bài kế tiếp' : 'Up next') : (i ? 'Kết thúc khoá' : 'Course complete')}</strong> ${tiep ? tiep[i] : ''}</p>
<p><strong>${i ? 'Học sâu hơn' : 'Further reading'}</strong> ${lien.map(l => l[i]).join(' · ')}</p>
</div>`;
    };
    return { ...lesson, content: [mot(0), mot(1)].join('\n') };
  };
}
