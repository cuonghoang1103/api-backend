// Audits two sitemap trees with the exact same 14 destinations (before vs after IA redesign).
const VAGUE = new Set([
  'Entities', 'Misc', 'More', 'System', 'Parameters', 'Legacy', 'CSV Dump'
]);

const before = {
  primary: [
    { label: 'Home' },
    { label: 'Modules', children: [{ label: 'Catalog' }, { label: 'Enrollments' }] },
    { label: 'Entities', children: [{ label: 'Students' }, { label: 'Instructors' }] },
    {
      label: 'Transactions',
      children: [
        { label: 'Ledger', children: [{ label: 'Legacy', children: [{ label: 'Export PDF Invoice' }] }] }
      ]
    },
    {
      label: 'System',
      children: [
        { label: 'Parameters', children: [{ label: 'Security', children: [{ label: 'API Keys' }] }] },
        { label: 'Preferences', children: [{ label: 'Email Alerts' }] }
      ]
    },
    { label: 'Misc', children: [{ label: 'Certificates' }, { label: 'Help Desk' }] },
    { label: 'Reports' },
    { label: 'Tools', children: [{ label: 'CSV Dump' }] },
    { label: 'More', children: [{ label: 'Team Roles' }, { label: 'Account Profile' }] }
  ],
  utility: []
};

const after = {
  primary: [
    { label: 'Dashboard' },
    { label: 'Courses', children: [{ label: 'Catalog' }, { label: 'Enrollments' }, { label: 'Certificates' }] },
    { label: 'People', children: [{ label: 'Students' }, { label: 'Instructors' }, { label: 'Team Roles' }] },
    { label: 'Billing', children: [{ label: 'Invoices' }, { label: 'Reports' }] },
    { label: 'Developers', children: [{ label: 'API Keys' }, { label: 'CSV Export' }] }
  ],
  utility: [
    { label: 'Account', children: [{ label: 'Profile' }, { label: 'Notifications' }] },
    { label: 'Help' }
  ]
};

function audit(name, tree) {
  const leafDepths = [];
  let vagueCount = 0;

  function walk(nodes, depth) {
    for (const node of nodes) {
      if (VAGUE.has(node.label)) vagueCount++;
      if (!node.children || node.children.length === 0) {
        leafDepths.push(depth);
      } else {
        walk(node.children, depth + 1);
      }
    }
  }

  walk(tree.primary, 1);
  walk(tree.utility, 1);

  const primaryCount = tree.primary.length;
  const utilityCount = tree.utility.length;
  const maxDepth = Math.max(...leafDepths);
  const avgDepth = leafDepths.reduce((a, b) => a + b, 0) / leafDepths.length;
  const buried = leafDepths.filter((d) => d >= 3).length;
  const hickBits = Math.log2(primaryCount + 1);

  console.log(
    `${name.padEnd(6)} | ${leafDepths.length} tasks | ${primaryCount} primary (${utilityCount} utility) | ` +
    `max depth: ${maxDepth} | avg depth: ${avgDepth.toFixed(2)} | ` +
    `depth 3+: ${buried} | vague labels: ${vagueCount} | Hick index: ${hickBits.toFixed(2)}`
  );
}

audit('Before', before);
audit('After', after);
