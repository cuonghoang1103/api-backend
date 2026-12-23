/** Hình pixel tự vẽ từ lưới chữ: gấu tuyết đội mũ Noel, xe tuần lộc. Mỗi màu một <path>, cạnh vuông ở mọi cỡ. */
type Mau = Record<string, string>;
function duong(rows: readonly string[]): Map<string, string> {
  const m = new Map<string, string>();
  rows.forEach((r, y) => { for (let x = 0; x < r.length;) { const k = r[x]; let n = 1; while (r[x + n] === k) n++; if (k !== '.') m.set(k, `${m.get(k) ?? ''}M${x} ${y}h${n}v1h-${n}z`); x += n; } });
  return m;
}
function Pixel({ rows, mau, className }: { rows: readonly string[]; mau: Mau; className?: string }) {
  const w = Math.max(...rows.map((r) => r.length));
  return <svg viewBox={`0 0 ${w} ${rows.length}`} className={className} shapeRendering="crispEdges" aria-hidden="true">{[...duong(rows)].map(([k, d]) => <path key={k} d={d} fill={mau[k]} />)}</svg>;
}

const MAU_GAU: Mau = { O: '#2a3354', R: '#e23b43', r: '#b3242f', W: '#ffffff', w: '#d8e4f7', B: '#f7fbff', b: '#cfdef5', K: '#1d2440', P: '#ffb3bd', G: '#2f9e62', g: '#1f7346', Y: '#ffcf4d' };
const DAU_NOEL = [
  '............WWw...',
  '.......OOOOOWWw...',
  '......ORRRRRO.....',
  '.....ORRRRRRRO....',
  '....OrRRRRRRRRO...',
  '...OWWWWWWWWWWwO..',
  '.OOOWWWWWWWWWWwOO.',
];
const DAU_LEN = [
  '........YY........',
  '.....OOOYYOOO.....',
  '....OGGGGGGGGO....',
  '...OGgGGgGGgGGO...',
  '...OGgGGgGGgGGO...',
  '...OWwWwWwWwWwO...',
  '.OOOWwWwWwWwWwOOO.',
];
const THAN = [
  'OBBOBBBBBBBBBBOBBO',
  'OBbBBBBBBBBBBBBbBO',
  '.OBBBKKBBBBKKBBBO.',
  '.OBBBKKBBBBKKBBBO.',
  '.OBPPBBBKKBBBPPBO.',
  '.OBPPBBKKKKBBPPBO.',
  '..OBBBBBKKBBBBBO..',
  '...OGGGGGGGGGGO...',
  '..OBGgGGGGGGgGBO..',
  '.OBBBBBBBBGGGBBBO.',
  '.OBbBBBBBBGgGBbBO.',
  '.OBbBBBBBBGGOBbBO.',
  '..OOBBBBBBBBBBOO..',
  '...OBBOOOOOOBBO...',
  '...OOO......OOO...',
];
export function GauTuyet({ noel, className }: { noel: boolean; className?: string }) {
  return <Pixel rows={[...(noel ? DAU_NOEL : DAU_LEN), ...THAN]} mau={noel ? { ...MAU_GAU, G: '#2f9e62', g: '#1f7346' } : { ...MAU_GAU, G: '#6d5bf5', g: '#4c3bd0' }} className={className} />;
}

const MAU_XE: Mau = { D: '#8a5a34', d: '#6b4426', A: '#c79a63', N: '#ff4d57', R: '#e23b43', r: '#b3242f', W: '#ffffff', P: '#ffd2b8', Y: '#ffcf4d', K: '#2a2036', Q: '#2f9e62' };
const XE = [
  '.......WRR..............................................',
  '......RRRRR.....................A.A..............A.A....',
  '......WWWWW.....................AAA..............AAA....',
  '..QQ..PPKP.......................DDD..............DDD...',
  '.QYYQ.WWWWW....................DDDDDN..............DDDDN.',
  '.QQQQRRWWWRR.........D........DDDD.....D........DDDD....',
  'YQQQQRRRYRRRKKKKKKKKKKDDDDDDDDDDDKKKKKKKDDDDDDDDDDD.....',
  'YrrrrrrrrrrrrrY.......DDDDDDDDDDD.......DDDDDDDDDDD.....',
  '.rRRRRRRRRRRRr........DDD....DDD........DDD....DDD......',
  '..rrrrrrrrrrr........dd.dd..dd.dd......dd.dd..dd.dd.....',
  '...Y.....Y..Y...........................................',
  '.YYYYYYYYYYYY...........................................',
];
export const XeTuanLoc = ({ className }: { className?: string }) => <Pixel rows={XE} mau={MAU_XE} className={className} />;
