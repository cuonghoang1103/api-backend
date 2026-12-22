/**
 * Dấu nhắc của các vỏ lệnh có trong kho bài (đếm 23/12/2026, chỉ khối dán từ terminal): shell `$` ~36.500 dòng, mongosh ~5.700,
 * PowerShell ~540, psql/sqlite/sqlcmd ~250, redis-cli ~70, trình gỡ lỗi Node ~80. Không có phiên node/python nào nhưng vẫn nhận.
 * Chữ đứng trước dấu `>` rất dễ nhầm với kết quả (`push -> pull`, `> api@1.0.0 dev`, `>>> exit=0`) ⇒ phải soi cả câu lệnh theo sau.
 */
export type TenVo = 'terminal' | 'mongosh' | 'psql' | 'sql' | 'redis' | 'python' | 'node' | 'powershell' | 'jshell';
/** `ma` = ngôn ngữ Shiki của câu lệnh; null = bộ tô lệnh shell; 'redis' tô riêng. */
export const VO: Record<TenVo, { nhan: string; ma: string | null }> = {
  terminal: { nhan: 'Terminal', ma: null }, mongosh: { nhan: 'mongosh', ma: 'javascript' }, psql: { nhan: 'psql', ma: 'sql' }, sql: { nhan: 'SQL', ma: 'sql' },
  redis: { nhan: 'redis-cli', ma: 'redis' }, python: { nhan: 'Python', ma: 'python' }, node: { nhan: 'Node.js', ma: 'javascript' }, powershell: { nhan: 'PowerShell', ma: 'powershell' }, jshell: { nhan: 'JShell', ma: 'java' },
};

/** Dấu nhắc shell ở đầu dòng: `$ `, `an@lab7:~$ `, `C5 (main)$ `, `root@w1:/# `, `[an@lab ~]$ `. Nhóm 1 = cả dấu nhắc. */
export const DAU_NHAC = /^((?:\[?[\w.-]+@[\w.-]+(?::[^\s$#]*| [^\s\]]*\])?[$#]|(?:[\w./~-]+ ?)?(?:\([^)\n]{1,60}\))?\$) )(?=\S)/;
export const dauNhac = (dong: string): string | null => DAU_NHAC.exec(dong)?.[1] ?? null;

const LA_SQL = /^(?:select|insert|update|delete|create|alter|drop|begin|commit|rollback|with|explain|show|set|reset|truncate|grant|revoke|analyze|vacuum|pragma|listen|notify|copy|lock|savepoint|table|values|use|go|call|merge|reindex|refresh|declare|exec|describe|desc)\b|^\\[a-z?!]|^\.(?:schema|tables|mode|headers?|open|quit|exit|import|dump|read|indexes|timer|databases)\b/i;
const LA_JS = /^(?:db\b|rs\.|sh\.|use \w|show (?:dbs|databases|collections|tables|users|roles|profile|logs?)\b|(?:const|let|var|function|async|await|class|throw|return|new|typeof) |for ?\(|while ?\(|try ?\{|if ?\(|it$|\.?(?:exit|help|editor)\b|quit|[({[`'"]|print(?:json)?\(|[A-Za-z_$][\w$]*(?:\.[\w$]+|\[[^\]]*\])*(?:\(|\s*(?:[-+*/%]?=(?![=>])|[-+*/%<>?&|]|===?)|$|;)|\d|\/\/)/;
const LA_PY = /^(?:import |from \w|print\(|def |class |for |if |with |help\(|[\w.]+\(|[\w.]+ ?= ?(?!\d+$)|[\w.\[\]]+$|["'\d([{])/;

export interface Nhac { dau: string; vo: TenVo }
/** Dấu nhắc ở đầu dòng này là của vỏ nào; null = dòng thường. */
export function nhacVo(d: string): Nhac | null {
  const sh = dauNhac(d);
  if (sh) return { dau: sh, vo: 'terminal' };
  let m = /^(PS(?: [^>\n]{1,60})?> )(?=\S)/.exec(d);
  if (m) return { dau: m[1]!, vo: 'powershell' };
  m = /^((?:(?:\d{1,3}\.){3}\d{1,3}:\d+|localhost:\d+|redis(?:[\w.-]*:\d+)?)(?:\[\d+\])?(?:\(TX\))?> )(?=\S)/.exec(d);
  if (m) return { dau: m[1]!, vo: 'redis' };
  m = /^(>>> )(?=\S)/.exec(d);
  if (m) return LA_PY.test(d.slice(4)) && !/^exit=|<<<$/.test(d.slice(4)) ? { dau: m[1]!, vo: 'python' } : null;
  m = /^([\w-]{1,30}(?:=[*!]?[#>]) )(?=\S)/.exec(d);
  if (m) return LA_SQL.test(d.slice(m[1]!.length)) || /;\s*(?:--.*)?$/.test(d) ? { dau: m[1]!, vo: 'psql' } : null;
  m = /^(jshell> |debug> )(?=\S)/.exec(d);
  if (m) return { dau: m[1]!, vo: m[1]!.startsWith('j') ? 'jshell' : 'node' };
  m = /^((?:\[ ?\+ ?[\d.]+s\] )?(?:MariaDB \[[^\]\n]*\]|(?:[\w-]+ \[[^\]\n]+\] )?[\w-]{1,30})> )(?=\S)/.exec(d);
  if (!m || /-> $/.test(m[1]!)) return null;
  const sau = d.slice(m[1]!.length);
  const ten = m[1]!.trim();
  // `use`, `show` có ở cả SQL lẫn mongosh: tên vỏ quyết, không rõ thì là mongosh (kho có 5.700 dòng mongosh, 250 dòng SQL).
  if (/^(?:mysql|MariaDB|sqlite|sql)\b/i.test(ten)) return { dau: m[1]!, vo: 'sql' };
  if (ten.includes(' [') && !/^MariaDB/.test(ten) && !ten.startsWith('[')) return { dau: m[1]!, vo: 'mongosh' }; // rs0 [direct: primary] test>
  if (LA_SQL.test(sau) && !/^(?:use|show)\b/i.test(sau) && !/^[a-z]+\(/.test(sau)) return { dau: m[1]!, vo: 'sql' };
  return !/^\d+>$/.test(ten) && LA_JS.test(sau) ? { dau: m[1]!, vo: 'mongosh' } : null;
}

/** Dòng nối của lệnh nhiều dòng ở vỏ này: `... ` (mongosh, python, node), `db-# ` / `db(# ` (psql), `>> ` (PowerShell), `  -> ` (mysql). */
const NOI: Record<TenVo, RegExp | null> = {
  terminal: null, redis: null, mongosh: /^(\.{3} ?)/, node: /^(\.{3} ?)/, python: /^(\.{3} ?)/, jshell: /^(\s*\.{3}> )/, powershell: /^(>> ?)/,
  psql: /^([\w-]{1,30}[-('"*$][*!]?[#>] ?)/, sql: /^(\s*(?:\.{3}|-|')> ?)/,
};
/** Ngoặc còn mở (bỏ qua chuỗi và chú thích) ⇒ lệnh JS còn kéo xuống. */
export function conMoNgoac(s: string): boolean {
  let sau = 0;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i]!;
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < s.length && s[j] !== c) { if (s[j] === '\\') j += 1; else if (s[j] === '\n' && c !== '`') break; j += 1; } if (j >= s.length && c === '`') return true; i = j; continue; }
    if (c === '/' && s[i + 1] === '/') { const x = s.indexOf('\n', i); if (x < 0) break; i = x; continue; }
    if ('([{'.includes(c)) sau += 1; else if (')]}'.includes(c)) sau -= 1;
  }
  return sau > 0;
}

export interface DongLenh { nhac: string; than: string }
/** Gom các dòng của một lệnh bắt đầu ở `i`. */
export function gomLenh(dong: readonly string[], i: number, n: Nhac): DongLenh[] {
  const ra: DongLenh[] = [{ nhac: n.dau, than: dong[i]!.slice(n.dau.length) }];
  const noi = NOI[n.vo];
  const js = n.vo === 'mongosh' || n.vo === 'node';
  for (let j = i + 1; noi && j < dong.length && j - i < 80; j += 1) {
    const m = noi.exec(dong[j]!);
    if (!m) break;
    ra.push({ nhac: m[1]!, than: dong[j]!.slice(m[1]!.length) });
  }
  // Có bài dán lệnh nhiều dòng mà không kèm dấu nối: chỉ gom khi ngoặc chắc chắn đóng lại trước dấu nhắc kế.
  if (js && ra.length === 1 && conMoNgoac(ra[0]!.than)) {
    let gom = ra[0]!.than;
    const them: DongLenh[] = [];
    for (let j = i + 1; j < dong.length && j - i < 60 && !nhacVo(dong[j]!); j += 1) {
      gom += `\n${dong[j]}`;
      them.push({ nhac: '', than: dong[j]! });
      if (!conMoNgoac(gom)) return [...ra, ...them];
    }
  }
  return ra;
}

/**
 * Chỗ xuống dòng KHI HIỂN THỊ của lệnh một dòng quá dài: sau `;`, trước `&&` `||` `|` ở tầng ngoài cùng (ngoài nháy và ngoặc).
 * Không thêm ký tự nào vào lệnh ⇒ chép ra vẫn đúng một dòng.
 */
export function choNgat(lenh: string, js = false): number[] {
  if (lenh.length < 96 || lenh.includes('\n')) return [];
  const ra: number[] = [];
  let sau = 0; let nhay = ''; let cuoi = 0;
  for (let i = 0; i < lenh.length; i += 1) {
    const c = lenh[i]!;
    if (c === '\\' && nhay !== "'") { i += 1; continue; }
    if (nhay) { if (c === nhay) nhay = ''; continue; }
    if (c === '"' || c === "'" || c === '`') { nhay = c; continue; }
    if (!js && c === '#' && /\s/.test(lenh[i - 1] ?? ' ')) break;
    if ('({'.includes(c) || (js && c === '[')) { sau += 1; continue; }
    if (')}'.includes(c) || (js && c === ']')) { sau -= 1; continue; }
    if (sau) continue;
    let cho = -1;
    if (c === ';' && lenh[i + 1] === ' ' && lenh[i - 1] !== ';') cho = i + 2;
    else if (!js && (c === '|' || c === '&') && lenh[i - 1] === ' ' && /^(?:&&|\|\||\|) /.test(lenh.slice(i, i + 3))) { cho = i; if (lenh[i + 1] === c) i += 1; }
    if (cho > 0 && cho < lenh.length && (cho - cuoi >= (c === ';' ? 8 : 26) || /^done\b/.test(lenh.slice(cuoi)))) { ra.push(cho); cuoi = cho; }
  }
  return nhay ? [] : ra;
}
