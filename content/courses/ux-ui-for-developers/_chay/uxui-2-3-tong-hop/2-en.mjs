// chay/2-en.mjs — Persona evidence linter & Job Story (JTBD) validator
const personas = [
  {
    name: 'Persona A (fabricated)',
    traits: [
      { label: 'Age 21, loves iced milk coffee & lo-fi beats', participants: [] },
      { label: 'Uses MacBook Air and follows tech TikTokers', participants: [] },
      { label: 'Wants a sleek, modern productivity app', participants: ['P2'] },
      { label: 'Dreams of working at a big tech company', participants: [] }
    ]
  },
  {
    name: 'Persona B (evidence-based)',
    traits: [
      { label: 'Juggles 4-5 courses across LMS, Zalo, and email', participants: ['P1', 'P3', 'P4', 'P5'] },
      { label: 'Uses manual deadline workarounds (copying dates or pinning screenshots)', participants: ['P1', 'P4'] },
      { label: 'Checks schedule one-handed on phone before class', participants: ['P3', 'P4', 'P5'] },
      { label: 'Needs rubric weights visible before final upload', participants: ['P1', 'P5'] }
    ]
  }
];

console.log('PERSONA EVIDENCE AUDIT (rule: >= 2 distinct participants per trait):');
for (const p of personas) {
  const backed = p.traits.filter((t) => new Set(t.participants).size >= 2).length;
  const pct = p.traits.length ? Math.round((backed / p.traits.length) * 100) : 0;
  const verdict = p.traits.length > 0 && backed === p.traits.length ? 'PASS' : 'FAIL (unbacked traits)';
  console.log(`  ${p.name.padEnd(28)} backed=${backed}/${p.traits.length} (${String(pct).padStart(3)}%) -> ${verdict}`);
}

const uiLeakWords = /(?<![\p{L}\p{N}])(button|dropdown|modal|sidebar|tab|dark mode|widget|calendar grid|filter bar|icon|nút|thanh bên|hộp thoại|lưới lịch|bộ lọc|chế độ tối)(?![\p{L}\p{N}])/iu;
const vagueOutcome = /(?<![\p{L}\p{N}])(enjoy|be happy|feel good|nice ui|better experience|thấy thích|đẹp hơn|đẹp mắt|hài lòng|trải nghiệm tốt hơn)(?![\p{L}\p{N}])/iu;

function lintJobStory(job) {
  const issues = [];
  if (!/^(When|Khi)\s+.{10,}/i.test(job.when)) issues.push('missing concrete situation');
  if (!/^(I want to|tôi muốn)\s+.{8,}/i.test(job.want)) issues.push('missing motivation');
  if (uiLeakWords.test(job.want)) issues.push('solution leak in motivation');
  if (!/^(so I can|để)\s+.{8,}/i.test(job.so)) issues.push('missing outcome');
  else if (vagueOutcome.test(job.so)) issues.push('vague unmeasurable outcome');
  return issues;
}

const jobs = [
  {
    label: 'Job Story 1 (weak)',
    when: 'When I open the app',
    want: 'I want to click a calendar grid tab with a dark mode sidebar',
    so: 'so I can enjoy the UI'
  },
  {
    label: 'Job Story 2 (strong)',
    when: 'When a lecturer posts a new quiz across LMS or group chat',
    want: 'I want to see what is due in the next 72 hours, soonest first',
    so: 'so I can submit on time without checking three apps every night'
  }
];

console.log('');
console.log('JOB STORY LINT (When / I want to / so I can):');
for (const j of jobs) {
  const issues = lintJobStory(j);
  const status = issues.length === 0 ? 'PASS' : `FAIL (${issues.join('; ')})`;
  console.log(`  ${j.label.padEnd(22)} -> ${status}`);
}
