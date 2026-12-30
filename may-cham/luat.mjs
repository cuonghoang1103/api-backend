/**
 * LUẬT MÃ NGUỒN của đề Java "đọc bàn phím, so chữ in ra" (30/12/2026): phải có / không được có một mẫu mã, tệp cho sẵn phải giữ nguyên,
 * đệ quy hay không đệ quy, bảy luật LAB211. Chép y phần "source rules" của `cham.mjs` mà người học chạy trên máy
 * (content/codelab/{pro192,csd201}-practice/nguon/_cham-mau.mjs) để web và máy người học cho CÙNG một kết quả; test
 * `luat.test.mjs` chạy song song hai bên. Chỉ ĐỌC chữ, không chạy code người học.
 */
import crypto from 'node:crypto';

function strip(src, keep = false) {
  let o = '', i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') { o += ' '; i++; } continue; }
    if (c === '/' && d === '*') { o += '  '; i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { o += src[i] === '\n' ? '\n' : ' '; i++; } o += '  '; i += 2; continue; }
    if (c === '"' && src.startsWith('"""', i)) { o += '""'; i += 3; while (i < n && !src.startsWith('"""', i)) { o += src[i] === '\n' || keep ? src[i] : ''; i++; } i += 3; continue; }
    if (c === '"' || c === "'") { o += c; i++; while (i < n && src[i] !== c && src[i] !== '\n') { const k = src[i] === '\\' ? 2 : 1; if (keep) o += src.slice(i, i + k); i += k; } o += c; i++; continue; }
    o += c; i++;
  }
  return o;
}
const lineOf = (code, idx) => code.slice(0, idx).split('\n').length;
const fingerprint = (t) => crypto.createHash('sha1').update(String(t).replace(/\s+/g, '')).digest('hex').slice(0, 12);

/**
 * @param {Record<string, string>} tep  tệp .java của người học, tên tính từ src/ (vd "Main.java", "bank/Account.java")
 * @param {object} luat                 một luật của đề, hoặc { lab211: 'L1' }
 * @returns {string[]} chỗ vi phạm; rỗng = đạt
 */
export function chamLuat(tep, luat) {
  const files = Object.entries(tep).map(([name, raw]) => ({ name, raw, code: strip(raw), chuoi: strip(raw, true) }));
  function regexRule(r) {
    const re = new RegExp(r.re, r.flags || 'gm');
    const scope = files.filter((f) => (!r.file || new RegExp(r.file).test(f.name)) && (!r.scanner || /\bScanner\b/.test(f.code)));
    const hits = [];
    for (const f of scope) { const t = r.raw ? f.raw : r.chuoi ? f.chuoi : f.code; for (const m of t.matchAll(re)) hits.push(`${f.name}:${lineOf(t, m.index)}`); }
    if (r.need) return hits.length ? [] : [r.file ? `not found in ${r.file}` : 'not found'];
    return hits;
  }

  function sameRule(r) {
    const hits = [];
    for (const [name, want] of Object.entries(r.same)) {
      const f = files.find((x) => x.name === name);
      if (!f) hits.push(`${name} missing`);
      else if (fingerprint(f.raw) !== want) hits.push(`${name} changed`);
    }
    return hits;
  }

  const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'synchronized', 'return', 'new', 'else', 'do', 'try']);
  function methods(code) {
    const out = [];
    const re = /\b(\w+)\s*\(([^;{}()]|\([^()]*\))*\)\s*(throws\s+[\w.,\s]+)?\{/g;
    for (const m of code.matchAll(re)) {
      if (KEYWORDS.has(m[1])) continue;
      const before = code.slice(Math.max(0, m.index - 40), m.index);
      if (/(\bnew\s+|\.)\s*$/.test(before)) continue; // new Foo(...) { … } or a call
      let depth = 0, k = m.index + m[0].length - 1;
      for (; k < code.length; k++) { if (code[k] === '{') depth++; else if (code[k] === '}' && --depth === 0) break; }
      out.push({ name: m[1], body: code.slice(m.index + m[0].length, k), at: m.index });
    }
    return out;
  }
  function recRule(r) {
    const hits = [];
    for (const f of files.filter((x) => !r.file || new RegExp(r.file).test(x.name))) {
      for (const m of methods(f.code)) {
        const self = new RegExp(`(^|[^.\\w])${m.name}\\s*\\(`).test(m.body);
        if (r.rec === 'no' && self) hits.push(`${f.name}:${lineOf(f.code, m.at)} ${m.name}() calls itself`);
        if (r.rec === 'yes' && m.name === r.fn && !self) hits.push(`${f.name}:${lineOf(f.code, m.at)} ${m.name}() is not recursive`);
      }
    }
    if (r.rec === 'yes' && !files.some((x) => (!r.file || new RegExp(r.file).test(x.name)) && methods(x.code).some((m) => m.name === r.fn))) hits.push(`${r.fn}() not found`);
    return hits;
  }

  function LAB211() {
    return [
      { id: 'L1', en: 'no System.exit — leave the menu loop with a flag or return', vi: 'không System.exit — thoát vòng menu bằng cờ hoặc return', re: String.raw`\bSystem\s*\.\s*exit\s*\(` },
      // only files that use a Scanner: Random.nextInt() is not keyboard input
      { id: 'L2', en: 'read input only with nextLine(), then parse (no nextInt/next/nextDouble)', vi: 'chỉ đọc bằng nextLine() rồi parse (không nextInt/next/nextDouble)', re: String.raw`\.\s*(nextInt|nextDouble|nextFloat|nextLong|nextBoolean|nextShort|nextByte|next)\s*\(`, scanner: true },
      { id: 'L3', en: 'declare collections by interface (List/Map/Set); only "new ArrayList<>()" names the class', vi: 'khai báo collection bằng interface (List/Map/Set); chỉ "new ArrayList<>()" mới dùng lớp cụ thể', re: String.raw`(?<!\bnew\s+(?:java\.util\.)?)(?<!\bextends\s+)\b(ArrayList|LinkedList|HashMap|LinkedHashMap|TreeMap|HashSet|LinkedHashSet|TreeSet)\s*<` },
      { id: 'L4', en: 'no empty catch block — an exception is never swallowed silently', vi: 'không catch rỗng — không nuốt ngoại lệ im lặng', re: String.raw`catch\s*\([^)]*\)\s*\{\s*\}` },
      { id: 'L5', en: 'fields are private (constants may be public static final)', vi: 'trường phải private (hằng public static final thì được)', fn: fieldsPrivate },
      { id: 'L6', en: 'every switch has a default branch', vi: 'mọi switch có nhánh default', fn: switchDefault },
      { id: 'L7', en: '@Override on toString/equals/hashCode/compareTo/compare', vi: '@Override trên toString/equals/hashCode/compareTo/compare', fn: overrides },
    ];
  }
  function fieldsPrivate() {
    const hits = [];
    for (const f of files) {
      if (/\binterface\s+\w+/.test(f.code) && !/\bclass\s+\w+/.test(f.code)) continue;
      let depth = 0;
      f.code.split('\n').forEach((line, i) => {
        const s = line.trim();
        if (depth === 1 && /;\s*$/.test(s) && !/[()]/.test(s.split('=')[0]) && !/^(return|throw|package|import)\b/.test(s)
          && /^((public|protected|private|static|final|transient|volatile)\s+)*[\w<>[\],.? ]+\s+\w+\s*(=.*)?;$/.test(s)) {
          const mods = s.match(/^((public|protected|private|static|final|transient|volatile)\s+)*/)[0];
          if (!/\bprivate\b/.test(mods) && !(/\bstatic\b/.test(mods) && /\bfinal\b/.test(mods))) hits.push(`${f.name}:${i + 1}`);
        }
        depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      });
    }
    return hits;
  }
  function switchDefault() {
    const hits = [];
    for (const f of files) {
      for (const m of f.code.matchAll(/\bswitch\s*\(/g)) {
        let i = f.code.indexOf('{', m.index), depth = 0, j = i;
        for (; j < f.code.length; j++) { if (f.code[j] === '{') depth++; else if (f.code[j] === '}' && --depth === 0) break; }
        if (!/\bdefault\b/.test(f.code.slice(i, j))) hits.push(`${f.name}:${lineOf(f.code, m.index)}`);
      }
    }
    return hits;
  }
  function overrides() {
    const hits = [];
    for (const f of files) {
      for (const m of f.code.matchAll(/^[ \t]*public\s+[\w<>[\]]+\s+(toString|equals|hashCode|compareTo|compare)\s*\(/gm)) {
        const before = f.code.slice(0, m.index).replace(/\s+$/, '');
        if (!/@Override$/.test(before)) hits.push(`${f.name}:${lineOf(f.code, m.index)} ${m[1]}()`);
      }
    }
    return hits;
  }

  const r = luat.lab211 ? LAB211().find((x) => x.id === luat.lab211) : luat;
  if (!r) throw new Error(`luật lạ: ${luat.lab211}`);
  return r.rec ? recRule(r) : typeof r.fn === 'function' ? r.fn() : r.same ? sameRule(r) : regexRule(r);
}
/** Tên bảy luật LAB211 (để dựng đề). */
export const LAB211_TEN = [
  { id: 'L1', en: 'no System.exit — leave the menu loop with a flag or return', vi: 'không System.exit — thoát vòng menu bằng cờ hoặc return' },
  { id: 'L2', en: 'read input only with nextLine(), then parse (no nextInt/next/nextDouble)', vi: 'chỉ đọc bằng nextLine() rồi parse (không nextInt/next/nextDouble)' },
  { id: 'L3', en: 'declare collections by interface (List/Map/Set); only "new ArrayList<>()" names the class', vi: 'khai báo collection bằng interface (List/Map/Set); chỉ "new ArrayList<>()" mới dùng lớp cụ thể' },
  { id: 'L4', en: 'no empty catch block — an exception is never swallowed silently', vi: 'không catch rỗng — không nuốt ngoại lệ im lặng' },
  { id: 'L5', en: 'fields are private (constants may be public static final)', vi: 'trường phải private (hằng public static final thì được)' },
  { id: 'L6', en: 'every switch has a default branch', vi: 'mọi switch có nhánh default' },
  { id: 'L7', en: '@Override on toString/equals/hashCode/compareTo/compare', vi: '@Override trên toString/equals/hashCode/compareTo/compare' },
];
