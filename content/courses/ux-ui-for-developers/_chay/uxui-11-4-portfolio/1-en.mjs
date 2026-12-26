const drafts = [
  {
    name: 'Draft A (gallery blurb)',
    sections: { problem: false, research: false, options: false, result: false },
    metrics: [{ label: 'UX', before: null, after: '+80%', n: null }],
    paragraphs: [
      'I built a modern full-stack clinic booking web app using React, TypeScript, Tailwind CSS, Node.js, Express, and PostgreSQL with responsive design and dark mode so students can book appointments online much faster and enjoy a clean user interface that improves overall UX by 80 percent compared to the old site and looks great on every device.',
    ],
  },
  {
    name: 'Draft B (4-part excerpt)',
    sections: { problem: true, research: true, options: true, result: true },
    metrics: [
      { label: 'Completion', before: '3/5', after: '5/5', n: 5 },
      { label: 'Median time', before: '74 s', after: '34 s', n: '3->5' },
      { label: 'CTA contrast', before: '2.47:1', after: '6.20:1', n: 'WCAG' },
    ],
    paragraphs: [
      'Students quit the clinic form because errors appeared only after submit and empty slots had no hint.',
      'In an n=5 classmate test, 2/5 quit after slot errors. Median completion time (3 finishers) was 74 s.',
      'I chose a two-step picker over one long form (mobile hid errors below the fold); trade-off: one extra tap.',
      'With 6.20:1 CTA contrast, 5/5 new testers finished in a median of 34 s with zero blocking errors.',
    ],
  },
];

for (const d of drafts) {
  const words = d.paragraphs.join(' ').trim().split(/\s+/).length;
  const sec = Math.round((words / 200) * 60);
  const cov = Object.values(d.sections).filter(Boolean).length;
  const met = d.metrics.filter((m) => m.before && m.after && m.n).length;
  const maxP = Math.max(...d.paragraphs.map((p) => p.trim().split(/\s+/).length));
  const ok = cov === 4 && met >= 2 && maxP <= 55;
  const verdict = ok && words >= 450 && words <= 600
    ? 'ready to publish'
    : ok
      ? 'excerpt (publish at 450 to 600 words)'
      : 'incomplete structure';
  console.log(`${d.name}: ${cov}/4 sections | ${words} words (~${sec} s read) | longest paragraph ${maxP} words | ${met} complete metric pairs | ${verdict}`);
}
