// chay/1-en.mjs — Audit Tab order, positive tabindex, unreachable click handlers, and CSS visual order mismatch.
const broken = [
  { id: 'logo', tag: 'a', label: 'Home', focusable: true, tabindex: 0, visualOrder: 1 },
  { id: 'nav-courses', tag: 'a', label: 'Courses', focusable: true, tabindex: 0, visualOrder: 2 },
  { id: 'nav-blog', tag: 'a', label: 'Blog', focusable: true, tabindex: 0, visualOrder: 3 },
  { id: 'search-btn', tag: 'button', label: 'Search', focusable: true, tabindex: 2, visualOrder: 4 },
  { id: 'filter-chip', tag: 'div', label: 'Free courses (onclick)', focusable: false, tabindex: null, visualOrder: 5 },
  { id: 'card-enroll', tag: 'button', label: 'Enroll', focusable: true, tabindex: 0, visualOrder: 7 },
  { id: 'card-save', tag: 'button', label: 'Save (CSS order: -1)', focusable: true, tabindex: 0, visualOrder: 6 },
];

const fixed = [
  { id: 'skip-link', tag: 'a', label: 'Skip to main content', focusable: true, tabindex: 0, visualOrder: 0 },
  { id: 'logo', tag: 'a', label: 'Home', focusable: true, tabindex: 0, visualOrder: 1 },
  { id: 'nav-courses', tag: 'a', label: 'Courses', focusable: true, tabindex: 0, visualOrder: 2 },
  { id: 'nav-blog', tag: 'a', label: 'Blog', focusable: true, tabindex: 0, visualOrder: 3 },
  { id: 'search-btn', tag: 'button', label: 'Search', focusable: true, tabindex: 0, visualOrder: 4 },
  { id: 'filter-chip', tag: 'button', label: 'Free courses', focusable: true, tabindex: 0, visualOrder: 5 },
  { id: 'card-save', tag: 'button', label: 'Save', focusable: true, tabindex: 0, visualOrder: 6 },
  { id: 'card-enroll', tag: 'button', label: 'Enroll', focusable: true, tabindex: 0, visualOrder: 7 },
];

function auditTabOrder(name, items) {
  const reachable = items.filter((x) => x.focusable);
  const positive = reachable
    .filter((x) => x.tabindex > 0)
    .sort((a, b) => a.tabindex - b.tabindex);
  const natural = reachable.filter((x) => x.tabindex === 0);
  const tabSeq = [...positive, ...natural];

  let inversions = 0;
  for (let i = 1; i < tabSeq.length; i++) {
    if (tabSeq[i].visualOrder < tabSeq[i - 1].visualOrder) inversions++;
  }
  const unreachable = items.filter((x) => !x.focusable).length;
  const posCount = positive.length;
  const route = tabSeq.map((x) => x.id).join(' → ');

  return [
    `[${name}]`,
    `  controls: ${reachable.length}/${items.length} reachable | unreachable: ${unreachable} | tabindex>0: ${posCount} | backward jumps: ${inversions}`,
    `  Tab sequence: ${route}`,
  ].join('\n');
}

console.log(auditTabOrder('Before', broken));
console.log(auditTabOrder('After', fixed));
