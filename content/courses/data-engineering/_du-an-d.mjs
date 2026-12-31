// Bài dự án dùng cùng định dạng song ngữ, chỉ mở phần gợi ý và thang điểm.
export function duAn({ lead, noiDung, phut, viec, giai, tiep, lien }) {
  return (lesson) => {
    const render = (i) => {
      const khoi = (ds) => ds.map(d => d[i]).join('\n');
      const nhan = (en, vi) => i ? vi : en;
      const so = lesson.slug.split('-')[2];
      return `<div class="ml-${nhan('en', 'vi')}">
<span class="eyebrow">${nhan('Chapter 12 · Lesson', 'Chương 12 · Bài')} 12.${so}</span>
<h2>${lesson.title.split('|||')[i]}</h2>
<p class="lead">${lead[i]}</p>
${khoi(noiDung)}
<h3>${nhan('Project tasks', 'Yêu cầu dự án')} · ${phut} ${nhan('minutes', 'phút')}</h3>
<ol>${viec.map(v => `<li>${v[i]}</li>`).join('\n')}</ol>
<details><summary>${nhan('Hints and self-assessment out of 20', 'Gợi ý và tiêu chí tự chấm 20 điểm')}</summary>
${khoi(giai)}
</details>
${tiep ? `<p><strong>${nhan('Up next', 'Bài kế tiếp')}</strong> ${tiep[i]}</p>` : ''}
<p><strong>${nhan('Further reading', 'Học sâu hơn')}</strong> ${lien.map(l => l[i]).join(' · ')}</p>
</div>`;
    };
    return { ...lesson, content: [render(0), render(1)].join('\n') };
  };
}
