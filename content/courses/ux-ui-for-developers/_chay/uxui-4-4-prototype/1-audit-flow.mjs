// Audits a Figma prototype flow graph for unreachable screens, dead ends, and missing return paths.
function auditFlow(name, start, goal, screens) {
  const dist = new Map([[start, 0]]), q = [start];
  while (q.length) {
    const cur = q.shift();
    for (const e of screens[cur] ?? [])
      if (!dist.has(e.to)) { dist.set(e.to, dist.get(cur) + 1); q.push(e.to); }
  }
  const all = Object.keys(screens);
  const unreachable = all.filter((s) => !dist.has(s));
  const deadEnds = all.filter((s) => dist.has(s) && !(screens[s] ?? []).length);
  const noReturn = all.filter((s) => s !== start && dist.has(s) && (screens[s] ?? []).length &&
    !(screens[s] ?? []).some((e) => dist.get(e.to) < dist.get(s)));
  console.log(`${name}\n  screens: ${all.length} | reachable: ${dist.size}/${all.length} | min clicks to ${goal}: ${dist.get(goal) ?? 'unreachable'}`
    + `\n  unreachable: ${unreachable.join(', ') || 'none'}`
    + `\n  dead ends:   ${deadEnds.join(', ') || 'none'}`
    + `\n  no return:   ${noReturn.join(', ') || 'none'}`);
}

const broken = {
  Rooms: [{ to: 'Detail' }], Detail: [{ to: 'ConfirmOverlay' }],
  ConfirmOverlay: [{ to: 'Done' }], Done: [], ErrorSlotTaken: [{ to: 'Detail' }],
};
const fixed = {
  Rooms: [{ to: 'Detail' }],
  Detail: [{ to: 'Rooms' }, { to: 'ConfirmOverlay' }, { to: 'ErrorSlotTaken' }],
  ConfirmOverlay: [{ to: 'Detail' }, { to: 'Done' }],
  Done: [{ to: 'Rooms' }], ErrorSlotTaken: [{ to: 'Detail' }],
};

auditFlow('BROKEN prototype (happy path only)', 'Rooms', 'Done', broken);
auditFlow('FIXED prototype (back, dismiss, error recovery)', 'Rooms', 'Done', fixed);
