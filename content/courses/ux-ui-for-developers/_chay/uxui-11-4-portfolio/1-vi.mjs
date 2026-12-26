const drafts = [
  {
    name: 'Bản nháp A (đoạn khoe ảnh)',
    sections: { problem: false, research: false, options: false, result: false },
    metrics: [{ label: 'UX', before: null, after: '+80%', n: null }],
    paragraphs: [
      'I built a modern full-stack clinic booking web app using React, TypeScript, Tailwind CSS, Node.js, Express, and PostgreSQL with responsive design and dark mode so students can book appointments online much faster and enjoy a clean user interface that improves overall UX by 80 percent compared to the old site and looks great on every device.',
    ],
  },
  {
    name: 'Bản nháp B (trích đoạn 4 phần)',
    sections: { problem: true, research: true, options: true, result: true },
    metrics: [
      { label: 'Hoàn thành', before: '3/5', after: '5/5', n: 5 },
      { label: 'Trung vị thời gian', before: '74 giây', after: '34 giây', n: '3->5' },
      { label: 'Tương phản nút chính', before: '2,47:1', after: '6,20:1', n: 'WCAG' },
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
    ? 'đạt mức xuất bản'
    : ok
      ? 'bản rút gọn (bài đăng cần 450 đến 600 từ)'
      : 'chưa đạt cấu trúc';
  console.log(`${d.name}: ${cov}/4 phần | ${words} từ (khoảng ${sec} giây đọc) | đoạn dài nhất ${maxP} từ | ${met} cặp số liệu đủ mốc | ${verdict}`);
}
