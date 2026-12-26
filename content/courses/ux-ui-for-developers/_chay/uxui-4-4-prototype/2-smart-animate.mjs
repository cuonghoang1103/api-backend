// Simulates Figma Smart Animate layer matching between two frames.
function matchLayers(frameA, frameB) {
  const mapA = new Map(frameA.map((l) => [l.path, l]));
  return frameB.map((b) => {
    const a = mapA.get(b.path);
    if (!a) return { path: b.path, result: 'dissolve (no exact path match)' };
    const changed = [];
    if (a.x !== b.x || a.y !== b.y) changed.push(`pos (${a.x},${a.y})->(${b.x},${b.y})`);
    if (a.w !== b.w || a.h !== b.h) changed.push(`size ${a.w}x${a.h}->${b.w}x${b.h}`);
    if (a.opacity !== b.opacity) changed.push(`opacity ${a.opacity}->${b.opacity}`);
    if (a.radius !== b.radius) changed.push(`radius ${a.radius}->${b.radius}`);
    return { path: b.path, result: `smart-animate [${changed.join(', ') || 'unchanged'}]` };
  });
}

const roomsFrame = [
  { path: 'Header/Title', x: 16, y: 16, w: 180, h: 28, opacity: 1, radius: 0 },
  { path: 'RoomCard/Cover', x: 16, y: 72, w: 328, h: 120, opacity: 1, radius: 12 },
  { path: 'RoomCard/Badge', x: 28, y: 84, w: 72, h: 24, opacity: 1, radius: 99 },
];

const brokenDetail = [
  { path: 'Header/Title', x: 16, y: 16, w: 180, h: 28, opacity: 1, radius: 0 },
  { path: 'RoomCard_copy/Cover', x: 0, y: 0, w: 360, h: 210, opacity: 1, radius: 0 },
  { path: 'Badge', x: 16, y: 170, w: 72, h: 24, opacity: 1, radius: 99 },
];

const fixedDetail = [
  { path: 'Header/Title', x: 16, y: 16, w: 180, h: 28, opacity: 1, radius: 0 },
  { path: 'RoomCard/Cover', x: 0, y: 0, w: 360, h: 210, opacity: 1, radius: 0 },
  { path: 'RoomCard/Badge', x: 16, y: 170, w: 72, h: 24, opacity: 1, radius: 99 },
];

console.log('Rooms -> Detail (broken layer names):');
for (const r of matchLayers(roomsFrame, brokenDetail)) console.log(`  ${r.path.padEnd(21)} => ${r.result}`);
console.log('Rooms -> Detail (matching layer names):');
for (const r of matchLayers(roomsFrame, fixedDetail)) console.log(`  ${r.path.padEnd(21)} => ${r.result}`);
