/**
 * Gợi ý khi gõ cho ô soạn Code Lab (21/12/2026, mục 65). KHÔNG phải trình phân tích ngôn ngữ (không có LSP/TypeScript
 * worker — nặng vài MB): bảng từ khoá + API hay dùng theo ngôn ngữ, thành viên sau dấu `.` cho các đối tượng quen
 * (console., Math., System.out., list.append…), đoạn mẫu (snippet) và các tên đã có trong chính tệp. Không chứa gì
 * của lời giải — chỉ là từ vựng chung của ngôn ngữ.
 *
 * `$0` trong `chen` = vị trí con trỏ sau khi chèn. Kiểm: `npx tsx --test frontend/src/components/code-lab/editor/soanLogic.test.ts`.
 */
import type { Ho } from './soanLogic';
import { dich } from '../../../lib/dich';

export type LoaiGoiY = 'tu-khoa' | 'ham' | 'thanh-vien' | 'doan-mau' | 'trong-tep';

export interface MucGoiY {
  nhan: string;
  chen: string;
  loai: LoaiGoiY;
  chiTiet?: string;
}

export interface KetQuaGoiY {
  /** Vị trí bắt đầu của tiền tố sẽ bị thay. */
  tu: number;
  tienTo: string;
  muc: MucGoiY[];
}

const tk = (ds: string) => ds.split(/\s+/).filter(Boolean).map((t): MucGoiY => ({ nhan: t, chen: t, loai: 'tu-khoa' }));
const hm = (ds: string, ngoac = true) => ds.split(/\s+/).filter(Boolean).map((t): MucGoiY => (
  t.endsWith('*') ? { nhan: t.slice(0, -1), chen: t.slice(0, -1), loai: 'ham' } : { nhan: t, chen: ngoac ? `${t}($0)` : t, loai: 'ham' }
));
const tv = (ds: string) => ds.split(/\s+/).filter(Boolean).map((t): MucGoiY => (
  t.endsWith('*') ? { nhan: t.slice(0, -1), chen: t.slice(0, -1), loai: 'thanh-vien' } : { nhan: t, chen: `${t}($0)`, loai: 'thanh-vien' }
));
/** `en` có ⇒ mô tả hai thứ tiếng, đọc lúc vẽ. */
const dm = (nhan: string, chen: string, chiTiet: string, en = chiTiet): MucGoiY => ({ nhan, chen, loai: 'doan-mau', get chiTiet() { return dich(chiTiet, en); } });

// ─── JavaScript / React ─────────────────────────────────────────────────────────────────────────
const JS_TU = tk('const let var function return if else for while do switch case break continue default class extends new this super try catch finally throw async await import export from typeof instanceof null undefined true false of in delete void yield');
const JS_HAM = [
  ...hm('console* Math* JSON* Object* Array* String* Number* Boolean* Promise* Map* Set* Date* RegExp* Error* Symbol* document* window* localStorage* sessionStorage* navigator*'),
  ...hm('parseInt parseFloat isNaN setTimeout setInterval clearTimeout clearInterval fetch structuredClone queueMicrotask encodeURIComponent decodeURIComponent'),
];
const REACT_HAM = hm('useState useEffect useMemo useCallback useRef useContext useReducer useId useLayoutEffect');
const JS_DOAN = [
  dm('log', 'console.log($0);', 'console.log(…)'),
  dm('fori', 'for (let i = 0; i < $0; i++) {\n  \n}', 'vòng for chỉ số', 'index for loop'),
  dm('forof', 'for (const $0 of ) {\n  \n}', 'for…of'),
  dm('func', 'function $0() {\n  \n}', 'khai báo hàm', 'function declaration'),
  dm('arrow', 'const $0 = () => {\n  \n};', 'hàm mũi tên', 'arrow function'),
  dm('ifelse', 'if ($0) {\n  \n} else {\n  \n}', 'if … else'),
  dm('trycatch', 'try {\n  $0\n} catch (err) {\n  \n}', 'try … catch'),
  dm('asyncfn', 'async function $0() {\n  \n}', 'hàm async', 'async function'),
];
const REACT_DOAN = [
  dm('usestate', 'const [$0, set] = useState();', 'const [x, setX] = useState()'),
  dm('useeffect', 'useEffect(() => {\n  $0\n}, []);', 'useEffect(…, [])'),
  dm('component', 'function $0() {\n  return (\n    <div></div>\n  );\n}', 'component hàm', 'function component'),
];
const JS_TV: Record<string, MucGoiY[]> = {
  console: tv('log error warn info table debug group groupEnd time timeEnd'),
  Math: [...tv('max min floor ceil round abs sqrt pow random trunc sign hypot log log2 log10'), ...tv('PI* E*')],
  JSON: tv('stringify parse'),
  Object: tv('keys values entries assign freeze fromEntries create hasOwn defineProperty'),
  Array: tv('isArray from of'),
  Number: [...tv('isInteger isFinite isNaN parseInt parseFloat isSafeInteger'), ...tv('MAX_SAFE_INTEGER* MIN_SAFE_INTEGER* EPSILON*')],
  Promise: tv('all allSettled race any resolve reject'),
  String: tv('fromCharCode raw'),
  document: [...tv('querySelector querySelectorAll getElementById createElement addEventListener removeEventListener'), ...tv('body* title* documentElement*')],
  localStorage: tv('getItem setItem removeItem clear'),
  sessionStorage: tv('getItem setItem removeItem clear'),
  window: [...tv('addEventListener removeEventListener alert confirm prompt setTimeout'), ...tv('location* innerWidth* innerHeight* localStorage*')],
};
/** Sau `.` của một biến bất kỳ: phương thức mảng/chuỗi/Promise/Map/Set hay dùng (JS không biết kiểu ⇒ liệt kê chung). */
const JS_TV_CHUNG = [
  ...tv('map filter reduce forEach find findIndex findLast some every includes indexOf lastIndexOf push pop shift unshift slice splice sort toSorted reverse join concat flat flatMap fill at'),
  ...tv('toUpperCase toLowerCase trim trimStart trimEnd split replace replaceAll startsWith endsWith padStart padEnd charAt charCodeAt substring repeat localeCompare toFixed toString'),
  ...tv('then catch finally get set has delete add clear entries keys values'),
  ...tv('length* size*'),
  ...tv('preventDefault stopPropagation addEventListener appendChild remove setAttribute getAttribute closest'),
  ...tv('target* value* checked* textContent* innerHTML* classList* style* dataset*'),
];

// ─── Python ─────────────────────────────────────────────────────────────────────────────────────
const PY_TU = tk('def return if elif else for while in not and or is None True False class import from as try except finally raise with lambda pass break continue yield global nonlocal assert del async await');
const PY_HAM = hm('print len range enumerate zip sorted reversed sum min max abs map filter list dict set tuple str int float bool isinstance input open any all round divmod ord chr type hash iter next');
const PY_DOAN = [
  dm('def', 'def $0():\n    pass', 'khai báo hàm', 'function declaration'),
  dm('forr', 'for i in range($0):\n    pass', 'for i in range(…)'),
  dm('fore', 'for i, x in enumerate($0):\n    pass', 'for … enumerate'),
  dm('ifmain', "if __name__ == '__main__':\n    $0", "if __name__ == '__main__'"),
  dm('class', 'class $0:\n    def __init__(self):\n        pass', 'class + __init__'),
];
const PY_TV: Record<string, MucGoiY[]> = {
  math: [...tv('sqrt floor ceil gcd lcm isqrt log log2 pow factorial comb perm'), ...tv('inf* pi* e*')],
  collections: tv('Counter defaultdict deque OrderedDict namedtuple'),
  heapq: tv('heappush heappop heapify heappushpop nlargest nsmallest'),
  itertools: tv('permutations combinations product accumulate groupby chain count'),
  bisect: tv('bisect_left bisect_right insort'),
  functools: tv('lru_cache cache reduce cmp_to_key'),
  sys: [...tv('exit setrecursionlimit'), ...tv('maxsize* argv* stdin*')],
};
const PY_TV_CHUNG = [
  ...tv('append extend insert pop remove index count sort reverse copy clear'),
  ...tv('keys values items get update setdefault popitem'),
  ...tv('add discard union intersection difference issubset'),
  ...tv('split join strip lstrip rstrip lower upper replace startswith endswith find format isdigit isalpha isalnum zfill'),
  ...tv('appendleft popleft most_common'),
];

// ─── Java ───────────────────────────────────────────────────────────────────────────────────────
const JAVA_TU = tk('public private protected static final abstract class interface enum record extends implements new return if else for while do switch case break continue default try catch finally throw throws void int long double float boolean char byte short null true false this super import package var instanceof');
const JAVA_HAM = hm('String* System* Math* Arrays* Collections* List* ArrayList* LinkedList* Map* HashMap* TreeMap* Set* HashSet* TreeSet* Deque* ArrayDeque* PriorityQueue* Queue* Stack* Integer* Long* Double* Character* Boolean* StringBuilder* Scanner* Optional* Objects* Comparator*', false);
const JAVA_DOAN = [
  dm('sout', 'System.out.println($0);', 'System.out.println(…)'),
  dm('psvm', 'public static void main(String[] args) {\n    $0\n}', 'main'),
  dm('fori', 'for (int i = 0; i < $0; i++) {\n    \n}', 'vòng for chỉ số', 'index for loop'),
  dm('foreach', 'for ($0 x : ) {\n    \n}', 'for-each'),
  dm('trycatch', 'try {\n    $0\n} catch (Exception e) {\n    \n}', 'try … catch'),
];
const JAVA_TV: Record<string, MucGoiY[]> = {
  System: [...tv('currentTimeMillis nanoTime exit arraycopy lineSeparator'), ...tv('out* in* err*')],
  'System.out': tv('println print printf'),
  Math: [...tv('max min abs pow sqrt floor ceil round floorMod floorDiv random hypot'), ...tv('PI* E*')],
  Arrays: tv('sort fill asList toString stream copyOf copyOfRange equals binarySearch deepToString'),
  Collections: tv('sort reverse max min swap shuffle unmodifiableList emptyList frequency'),
  Integer: [...tv('parseInt valueOf toString compare toBinaryString bitCount'), ...tv('MAX_VALUE* MIN_VALUE*')],
  Long: [...tv('parseLong valueOf toString compare'), ...tv('MAX_VALUE* MIN_VALUE*')],
  Character: tv('isDigit isLetter isLetterOrDigit isUpperCase isLowerCase toUpperCase toLowerCase getNumericValue'),
  String: tv('valueOf format join'),
  List: tv('of copyOf'),
  Map: tv('of entry copyOf'),
  Objects: tv('equals hash requireNonNull isNull nonNull toString'),
};
const JAVA_TV_CHUNG = [
  ...tv('length charAt substring equals equalsIgnoreCase isEmpty isBlank toCharArray split trim strip contains indexOf startsWith endsWith toUpperCase toLowerCase compareTo replace chars'),
  ...tv('add get set remove size clear contains isEmpty indexOf addAll sort forEach stream iterator'),
  ...tv('put getOrDefault containsKey containsValue keySet values entrySet putIfAbsent merge computeIfAbsent getKey getValue'),
  ...tv('offer poll peek push pop addFirst addLast pollFirst pollLast peekFirst peekLast'),
  ...tv('append insert reverse deleteCharAt setCharAt toString hashCode'),
  ...tv('map filter collect toList sum count sorted distinct mapToInt boxed'),
];

// ─── SQL ────────────────────────────────────────────────────────────────────────────────────────
const SQL_TU = tk('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING LIMIT OFFSET JOIN INNER LEFT RIGHT FULL OUTER ON AS DISTINCT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT CHECK INDEX VIEW ALTER DROP UNION ALL EXISTS CASE WHEN THEN ELSE END ASC DESC WITH');
const SQL_HAM = hm('COUNT SUM AVG MIN MAX COALESCE ROUND UPPER LOWER LENGTH SUBSTRING CAST CONCAT ROW_NUMBER RANK DENSE_RANK');

interface BoTu { tu: MucGoiY[]; ham: MucGoiY[]; doan: MucGoiY[]; tv: Record<string, MucGoiY[]>; tvChung: MucGoiY[] }

function boTu(ho: Ho): BoTu {
  switch (ho) {
    case 'js': return { tu: JS_TU, ham: JS_HAM, doan: JS_DOAN, tv: JS_TV, tvChung: JS_TV_CHUNG };
    case 'jsx': return { tu: JS_TU, ham: [...JS_HAM, ...REACT_HAM], doan: [...JS_DOAN, ...REACT_DOAN], tv: JS_TV, tvChung: JS_TV_CHUNG };
    case 'python': return { tu: PY_TU, ham: PY_HAM, doan: PY_DOAN, tv: PY_TV, tvChung: PY_TV_CHUNG };
    case 'java': return { tu: JAVA_TU, ham: JAVA_HAM, doan: JAVA_DOAN, tv: JAVA_TV, tvChung: JAVA_TV_CHUNG };
    case 'sql': return { tu: SQL_TU, ham: SQL_HAM, doan: [], tv: {}, tvChung: [] };
    default: return { tu: [], ham: [], doan: [], tv: {}, tvChung: [] };
  }
}

const TU_ID = /[\p{L}\p{N}_$]/u;

/** Các tên ≥ 3 ký tự có trong tệp (bỏ từ đang gõ ở con trỏ), xếp theo số lần xuất hiện. */
function tenTrongTep(text: string, boQua: [number, number]): Map<string, number> {
  const dem = new Map<string, number>();
  for (const m of text.matchAll(/[\p{L}_$][\p{L}\p{N}_$]{2,}/gu)) {
    const i = m.index ?? 0;
    if (i === boQua[0] && i + m[0].length === boQua[1]) continue;
    dem.set(m[0], (dem.get(m[0]) ?? 0) + 1);
  }
  return dem;
}

/**
 * Gợi ý tại vị trí `pos`. `tuGoi` = người dùng bấm phím gọi (Ctrl+Space) — hiện cả khi tiền tố rỗng; gõ tự nhiên thì chỉ
 * gợi ý sau `.` hoặc khi đã gõ ≥ 2 ký tự. Không có gì đáng gợi ý ⇒ null.
 */
export function layGoiY(text: string, pos: number, ho: Ho, tuGoi = false, toiDa = 12): KetQuaGoiY | null {
  let tu = pos;
  while (tu > 0 && TU_ID.test(text[tu - 1])) tu--;
  const tienTo = text.slice(tu, pos);
  const dong = text.slice(text.lastIndexOf('\n', pos - 1) + 1, pos);
  // trong chú thích / chuỗi (ước lượng theo dòng) ⇒ không gợi ý tự động
  if (!tuGoi && (/(^|\s)(\/\/|#|--)/.test(dong.replace(/(['"`]).*?\1/g, '')) || (dong.split(/['"`]/).length - 1) % 2 === 1)) return null;
  const b = boTu(ho);
  const sauCham = text[tu - 1] === '.';
  if (!tuGoi && !sauCham && tienTo.length < 2) return null;
  if (/^\d/.test(tienTo)) return null;

  let nguon: MucGoiY[];
  if (sauCham) {
    // tên đối tượng trước dấu chấm (cho phép một tầng: System.out.)
    const truoc = /([\p{L}_$][\p{L}\p{N}_$]*(?:\.[\p{L}_$][\p{L}\p{N}_$]*)?)\.$/u.exec(text.slice(0, tu))?.[1] ?? '';
    const rieng = b.tv[truoc] ?? b.tv[truoc.split('.').pop() ?? ''];
    const daDung = [...text.matchAll(/\.([\p{L}_$][\p{L}\p{N}_$]{1,})/gu)].map((m) => m[1]).filter((t, i, a) => a.indexOf(t) === i && t !== tienTo)
      .map((t): MucGoiY => ({ nhan: t, chen: t, loai: 'trong-tep' }));
    nguon = rieng ? rieng : [...b.tvChung, ...daDung];
  } else {
    const trongTep = [...tenTrongTep(text, [tu, pos]).entries()].sort((a, c) => c[1] - a[1]).map(([t]): MucGoiY => ({ nhan: t, chen: t, loai: 'trong-tep' }));
    nguon = [...b.doan, ...b.ham, ...b.tu, ...trongTep];
  }

  const thap = tienTo.toLowerCase();
  const thay = new Set<string>();
  const dauKhop: MucGoiY[] = [];
  const giuaKhop: MucGoiY[] = [];
  for (const m of nguon) {
    const k = `${m.loai === 'doan-mau' ? 'd:' : ''}${m.nhan}`;
    if (thay.has(k)) continue;
    const n = m.nhan.toLowerCase();
    if (!thap || n.startsWith(thap)) {
      if (m.nhan === tienTo && m.loai !== 'doan-mau') continue; // đã gõ đủ
      thay.add(k); dauKhop.push(m);
    } else if (thap.length >= 3 && n.includes(thap)) {
      thay.add(k); giuaKhop.push(m);
    }
  }
  // khớp đúng hoa thường lên trước, rồi theo thứ tự nguồn (đoạn mẫu → hàm → từ khoá → trong tệp)
  const dung = (m: MucGoiY) => (m.nhan.startsWith(tienTo) ? 0 : 1);
  const muc = [...dauKhop.sort((a, c) => dung(a) - dung(c)), ...giuaKhop].slice(0, toiDa);
  if (!muc.length) return null;
  return { tu, tienTo, muc };
}

/** Văn bản chèn + vị trí con trỏ (bỏ dấu `$0`), thụt lề các dòng sau theo dòng hiện tại. */
export function moRongDoanMau(chen: string, thutLeDong: string): { chen: string; conTro: number } {
  const coThut = chen.split('\n').map((d, i) => (i === 0 ? d : thutLeDong + d)).join('\n');
  const k = coThut.indexOf('$0');
  if (k < 0) return { chen: coThut, conTro: coThut.length };
  return { chen: coThut.slice(0, k) + coThut.slice(k + 2), conTro: k };
}
