/**
 * OOP · CSD201 — HashMap hoạt động thế nào.
 *
 * Câu hỏi mở đầu nên là câu gây khó chịu: làm sao tìm được một khoá trong một
 * triệu khoá mà KHÔNG phải duyệt qua chúng? Mảng thì phải dò từng ô, cây tìm
 * kiếm thì log n. HashMap hứa hẹn O(1) — tức là tìm trong một triệu phần tử
 * nhanh y như tìm trong mười.
 *
 * Mẹo nằm ở chỗ: đừng TÌM, hãy TÍNH RA chỗ cần đến.
 *
 *   hàm băm biến khoá thành một số  →  chia lấy dư ra chỉ số ô  →  nhảy thẳng
 *
 * Ba chuyện đi kèm mà bài này phải nói rõ, vì thiếu chúng thì lời hứa O(1) sụp:
 *   - Va chạm là ĐIỀU CHẮC CHẮN XẢY RA, không phải trường hợp hiếm.
 *   - Bảng đầy dần thì va chạm tăng, nên phải nở ra và băm lại toàn bộ.
 *   - `equals` và `hashCode` phải nhất quán, nếu không đối tượng "biến mất"
 *     khỏi map dù nó vẫn nằm nguyên trong đó.
 *
 * ĐÍNH CHÍNH 21/12/2026 (kiểm bằng `node -e` theo công thức String.hashCode
 * s[0]·31^(n−1) + … + s[n−1], số nguyên 32 bit): bản cũ ghi "Nam".hashCode()
 * = 2420395 (sai — đúng là 78074) và cho "Lan" cùng ô 11 (sai — "Lan" = 76153,
 * về ô 8 theo HashMap, ô 9 theo % 16). Nay dùng cặp va chạm THẬT "Nam"/"Hoa":
 *   "Nam" = 78074 → HashMap.hash() = 78074 ^ (78074 >>> 16) = 78075 → & 15 = 11
 *   "Hoa" = 72730 → 72730 ^ 1 = 72731 → & 15 = 11
 * (chia dư thuần % 16 thì cả hai cùng ra 10 — vẫn va chạm.) Nguồn: Javadoc
 * String.hashCode, mã nguồn java.util.HashMap (JDK 8–21: hash(), TREEIFY_THRESHOLD
 * = 8, MIN_TREEIFY_CAPACITY = 64, resize() tách ô theo (hash & oldCap) chứ
 * không gọi lại hashCode()).
 */

import { Grid3x3 } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const LOOKUP_CODE = [
  'map.put("Nam", 25);',
  '',
  '// 1. băm khoá thành số (String.hashCode)',
  '   "Nam".hashCode()          →  78074',
  '   trộn bit: 78074 ^ (78074 >>> 16) → 78075',
  '// 2. ép về chỉ số ô (16 ô: & 15 giống % 16)',
  '   78075 & 15                →  ô số 11',
  '',
  '// 3. tới ô 11 — so khoá trong ô bằng equals()',
];

const COLLIDE_CODE = [
  'map.put("Nam", 25); // 78074 → ô 11',
  'map.put("Hoa", 30); // 72730 → ô 11 ❗ trùng',
  '',
  '// Hai khoá khác nhau, cùng một ô.',
  '// Không phải lỗi — chuyện phải lường trước.',
  '',
  '// map.get("Hoa"):',
  '//   tới ô 11 → so hash rồi so khoá trong ô bằng equals()',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'collide' ? { vi: 'Khi hai khoá trùng ô', en: 'When two keys share a bucket' } : { vi: 'Từ khoá tới chỗ ngồi', en: 'From key to slot' },
    file: 'HashMap.java',
    x: 0,
    y: 0,
    w: 486,
    h: 268,
    lines: opts.view === 'collide' ? COLLIDE_CODE : LOOKUP_CODE,
  },
  {
    id: 'steps',
    kind: 'lanes',
    title: { vi: 'Ba bước của một lần tra', en: 'The three steps of a lookup' },
    x: 0,
    y: 280,
    w: 486,
    h: 280,
    accent: '#a78bfa',
    layout: 'rows',
    lanes: [
      { id: 'hash', label: 'băm', sub: { vi: 'khoá → số', en: 'key → number' }, accent: '#f472b6' },
      { id: 'index', label: 'chia dư', sub: { vi: 'số → chỉ số ô', en: 'number → slot' }, accent: '#a78bfa' },
      { id: 'probe', label: 'trong ô', sub: { vi: 'so khoá bằng equals', en: 'compare keys with equals' }, accent: '#34d399' },
    ],
  },
  {
    id: 'table',
    kind: 'table',
    title: { vi: 'Bảng băm — 16 ô', en: 'The hash table — 16 buckets' },
    hint: { vi: 'ô trống vẫn chiếm chỗ, đó là cái giá của tốc độ', en: 'empty slots still cost memory — the price of speed' },
    x: 498,
    y: 0,
    w: 502,
    h: 340,
    accent: '#38bdf8',
    columns: [
      { key: 'i', label: 'ô', flex: 0.4 },
      { key: 'v', label: 'đang chứa', flex: 1.6 },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả', en: 'Result' },
    file: 'java',
    x: 498,
    y: 352,
    w: 502,
    h: 208,
    accent: '#34d399',
    maxLines: 5,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const slot = (id: string, i: string, v: string, tone: Tone): PanelOp => ({
  p: 'table',
  op: 'push',
  item: { id, label: i, cells: [i, v], tone },
});
const restain = (id: string, tone: Tone, badge?: string): PanelOp => ({ p: 'table', op: 'tone', key: id, tone, badge });
const wipe = (): PanelOp => ({ p: 'table', op: 'clear' });
const stepIn = (lane: string, label: string, sub: string, tone: Tone = 'info'): PanelOp[] => [
  { p: 'steps', op: 'clear', lane },
  { p: 'steps', op: 'push', lane, item: { label, sub, tone } },
];

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — TỪ KHOÁ TỚI CHỖ NGỒI ────────────────────────────────── */

function buildLookup(): SimStep[] {
  const { steps, push } = collector();

  push(
    'problem',
    { vi: 'Bài toán: tìm trong một triệu khoá mà không duyệt', en: 'The problem: find among a million keys without searching' },
    {
      vi: 'Với mảng chưa sắp xếp, tìm một khoá phải dò trung bình nửa triệu ô. Với cây tìm kiếm cân bằng thì khoảng hai mươi lần so sánh. HashMap hứa hẹn một con số không đổi — và cách nó làm được không phải tìm nhanh hơn, mà là KHÔNG TÌM.',
      en: 'In an unsorted array, finding a key means probing half a million cells on average. In a balanced search tree, about twenty comparisons. A HashMap promises a constant — and it achieves that not by searching faster, but by NOT SEARCHING.',
    },
    2700,
    [
      lines([1]),
      slot('s0', '0', '(trống)', 'muted'),
      slot('s1', '…', '', 'muted'),
      slot('s2', '11', '(trống)', 'muted'),
      out('cần: tìm "Nam" trong 1.000.000 khoá', 'info'),
    ],
    { sfx: 'click' }
  );

  push(
    'hash',
    { vi: 'Bước 1 — hàm băm biến khoá thành một con số', en: 'Step 1 — the hash function turns the key into a number' },
    {
      vi: 'KHOÁ (key) là thứ bạn dùng để tra, ở đây là chuỗi "Nam". `String.hashCode()` tính s[0]·31² + s[1]·31 + s[2] = 78·961 + 97·31 + 109 = 78074. Hàm này phải NHẤT QUÁN — cùng chuỗi luôn cho cùng số trong một lần chạy chương trình — nếu không lần sau bạn sẽ đi tìm ở chỗ khác chỗ đã cất. Tốt nhất là trải đều, nhưng không bắt buộc mọi khoá khác nhau phải ra số khác nhau. HashMap (Java 8+) còn trộn thêm 16 bit cao: 78074 ^ (78074 >>> 16) = 78075.',
      en: 'The KEY is what you look up by — here the string "Nam". `String.hashCode()` computes s[0]·31² + s[1]·31 + s[2] = 78·961 + 97·31 + 109 = 78074. It must be CONSISTENT — the same string always gives the same number within a run — otherwise you would look somewhere other than where you stored it. Spreading well is desirable, but distinct keys are not required to get distinct numbers. HashMap (Java 8+) also mixes in the high 16 bits: 78074 ^ (78074 >>> 16) = 78075.',
    },
    3000,
    [
      lines([3, 4, 5]),
      ...stepIn('hash', '"Nam" → 78074 → 78075', 'hashCode rồi trộn bit cao', 'ok'),
      out('hashCode("Nam") = 78074 · hash() = 78075', 'info'),
    ],
    { sfx: 'blip' }
  );

  push(
    'index',
    { vi: 'Bước 2 — ép con số đó về một trong 16 ô', en: 'Step 2 — fold that number into one of 16 slots' },
    {
      vi: 'BUCKET (ô) là một ngăn của mảng bên trong HashMap. Bảng ví dụ có 16 ô (đúng sức chứa mặc định), còn số băm có thể tới hàng tỉ. Phép chia lấy dư kéo nó về 0–15; vì 16 là luỹ thừa của 2 nên Java dùng phép AND bit cho nhanh: `78075 & 15 = 11` (bằng 78075 % 16). Một phép tính, và bạn biết phải tới ô nào mà không cần nhìn các ô khác.',
      en: 'A BUCKET is one cell of the array inside a HashMap. The example table has 16 buckets (the default capacity), while hashes can reach billions. A modulo folds the number into 0–15; since 16 is a power of two Java uses a bitwise AND: `78075 & 15 = 11` (the same as 78075 % 16). One calculation, and you know which bucket to visit without looking at any other.',
    },
    2900,
    [
      lines([6, 7]),
      ...stepIn('index', '78075 & 15 = 11', 'ra ngay chỉ số ô', 'ok'),
      restain('s2', 'active', 'đích'),
      out('→ ô số 11', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'store',
    { vi: 'Bước 3 — cất vào ô 11, và tra cũng đi đúng đường đó', en: 'Step 3 — store in slot 11, and lookups take the same road' },
    {
      vi: 'Cặp `("Nam", 25)` nằm ở ô 11. Khi gọi `map.get("Nam")`, ba bước trên lặp lại y hệt và cho ra đúng ô 11; ô này đang chỉ có một khoá nên so `equals` một lần là xong. Nếu hàm băm trải đều và bảng đủ thưa, mỗi ô trung bình chỉ có vài khoá dù map có mười hay một triệu phần tử — đó là ý nghĩa của O(1) TRUNG BÌNH. (Bảng 16 ô ở đây là hình minh hoạ; map một triệu khoá sẽ có khoảng 2^21 ô sau nhiều lần nở.)',
      en: 'The pair `("Nam", 25)` sits in bucket 11. When you call `map.get("Nam")` the same three steps repeat and land on bucket 11; it holds a single key, so one `equals` check finishes the job. With a well-spread hash and a sparse table, each bucket holds only a few keys on average whether the map has ten entries or a million — that is what AVERAGE O(1) means. (The 16-bucket table is an illustration; a million-key map has about 2^21 buckets after several resizes.)',
    },
    3000,
    [
      lines([9]),
      restain('s2', 'ok', ''),
      wipe(),
      slot('t0', '0', '(trống)', 'muted'),
      slot('t11', '11', '"Nam" → 25', 'ok'),
      slot('t15', '15', '(trống)', 'muted'),
      ...stepIn('probe', 'ô 11', 'lấy ra ngay', 'ok'),
      out('map.get("Nam") → 25 · không dò ô nào khác', 'ok'),
    ],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'Nhấn: O(1) không có nghĩa là "nhanh", mà là "không phụ thuộc số phần tử".',
        en: 'Stress: O(1) does not mean "fast", it means "independent of how many elements".',
      },
    }
  );

  push(
    'cost',
    { vi: 'Cái giá: ô trống vẫn tốn bộ nhớ, và mất thứ tự', en: 'The price: empty slots still cost memory, and order is lost' },
    {
      vi: 'Bảng phải rộng hơn số phần tử thì mới thưa, mà thưa thì mới ít va chạm — nên luôn có những ô trống nằm đó tốn chỗ. Ngoài ra thứ tự duyệt HashMap là thứ tự các ô, không phải thứ tự bạn thêm vào; muốn giữ thứ tự thêm thì dùng `LinkedHashMap`, muốn sắp theo khoá thì `TreeMap` (đổi lại O(log n)).',
      en: 'The table must be wider than the number of entries to stay sparse, and sparse is what keeps collisions rare — so empty slots always sit there consuming memory. Also, iteration order is slot order, not insertion order; use `LinkedHashMap` to keep insertion order, or `TreeMap` for sorted keys (at O(log n)).',
    },
    3100,
    [out('16 ô cho 1 phần tử · 15 ô trống vẫn tốn RAM', 'warn'), out('thứ tự duyệt = thứ tự ô, KHÔNG phải thứ tự thêm', 'warn')],
    { sfx: 'blip' }
  );

  push(
    'next',
    { vi: 'Nhưng 16 ô mà thêm khoá thứ hai thì sao?', en: 'But what happens when a second key wants slot 11?' },
    {
      vi: 'Với 16 ô, chỉ cần vài khoá là đã dễ có hai cái rơi vào cùng một ô. Đó không phải xui hiếm gặp — mọi HashMap đều phải có sẵn cách xử lý. Bấm nhánh "Va chạm & nở bảng" trong thanh "Nhánh" ngay dưới khung mô phỏng để xem.',
      en: 'With 16 buckets, a handful of keys easily puts two in the same bucket. This is not rare bad luck — every HashMap must have an answer ready. Click the "Collisions & resizing" branch in the "Branch" bar right under the stage to see it.',
    },
    2800,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — VA CHẠM VÀ NỞ BẢNG ──────────────────────────────────── */

function buildCollide(): SimStep[] {
  const { steps, push } = collector();

  push(
    'two',
    { vi: 'Hai khoá khác nhau rơi vào cùng một ô', en: 'Two different keys land in the same slot' },
    {
      vi: 'VA CHẠM (collision) = hai khoá KHÁC nhau cùng rơi vào một ô. "Nam" (78074 → ô 11) và "Hoa" (72730 → 72731 & 15 → ô 11). Chuyện này không hiếm: GIẢ SỬ mỗi khoá rơi vào 16 ô đều nhau và độc lập, thì với 5 khoá xác suất có ít nhất một va chạm ≈ 1 − (16·15·14·13·12)/16⁵ ≈ 50% — cùng nguyên lý nghịch lý ngày sinh. Bảng càng chật so với số khoá thì va chạm càng dày.',
      en: 'A COLLISION is two DIFFERENT keys landing in the same bucket. "Nam" (78074 → bucket 11) and "Hoa" (72730 → 72731 & 15 → bucket 11). It is not rare: ASSUMING keys fall into the 16 buckets uniformly and independently, 5 keys give ≈ 1 − (16·15·14·13·12)/16⁵ ≈ 50% chance of at least one collision — the birthday paradox. The fuller the table, the denser the collisions.',
    },
    2900,
    [
      lines([1, 2]),
      slot('c11', '11', '"Nam" → 25', 'ok'),
      slot('c12', '11', '"Hoa" → 30  ❗ cùng ô', 'warn'),
      out('"Nam" 78075 & 15 = 11 · "Hoa" 72731 & 15 = 11', 'warn'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: với 16 ô, cần bao nhiêu khoá để CHẮC CHẮN có va chạm? 17 (nguyên lý chuồng bồ câu). Nhưng ~50% (giả định phân bố đều) chỉ cần 5.',
        en: 'Ask: with 16 buckets, how many keys guarantee a collision? 17 (pigeonhole). But ~50% odds (assuming a uniform spread) need only 5.',
      },
    }
  );

  push(
    'chain',
    { vi: 'Cách xử lý: xâu chúng lại trong cùng một ô', en: 'The fix: chain them inside the same slot' },
    {
      vi: 'Trước: ô 11 có một cặp. Sau: ô 11 giữ một danh sách nối hai cặp. Không mất dữ liệu, không ghi đè. Đây là mô hình "xâu" (chaining) mà Java HashMap dùng; từ Java 8, khi một ô có từ 8 phần tử và bảng đã ≥ 64 ô, danh sách được đổi thành cây đỏ-đen để tra trong ô còn O(log k).',
      en: 'Before: bucket 11 holds one pair. After: it holds a linked list of two. Nothing is lost or overwritten. This is the "chaining" model Java HashMap uses; since Java 8, when a bucket reaches 8 entries and the table has ≥ 64 buckets, the list becomes a red-black tree so lookups inside it stay O(log k).',
    },
    2800,
    [
      wipe(),
      slot('d10', '10', '(trống)', 'muted'),
      slot('d11', '11', '"Nam"→25  →  "Hoa"→30', 'warn'),
      slot('d12', '12', '(trống)', 'muted'),
      out('ô 11 giữ danh sách 2 phần tử', 'info'),
    ],
    { sfx: 'stream' }
  );

  push(
    'equals',
    { vi: 'Và đây là lúc equals() vào cuộc', en: 'And this is where equals() enters' },
    {
      vi: '`map.get("Hoa")` tới được ô 11 nhờ băm, nhưng trong ô có hai khoá. Java so số hash đã lưu trước (rẻ), khớp thì mới gọi `equals` để chắc đúng khoá. Băm đưa bạn tới ĐÚNG Ô, `equals` xác định ĐÚNG KHOÁ — nên hai hàm phải nhất quán với nhau.',
      en: 'A `map.get("Hoa")` reaches bucket 11 via the hash, but the bucket holds two keys. Java first compares the stored hash numbers (cheap) and only calls `equals` on a match to confirm the key. The hash gets you to the right BUCKET; `equals` identifies the right KEY — so the two must agree.',
    },
    3100,
    [
      lines([7, 8]),
      restain('d11', 'active', 'so 2 khoá'),
      out('tới ô 11 → hash khớp? "Nam" không · "Hoa" có → equals → đúng', 'ok'),
      out('map.get("Hoa") → 30', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'contract',
    { vi: 'Hợp đồng bị phá: đối tượng "biến mất" khỏi map', en: 'Breaking the contract: an object "vanishes" from the map' },
    {
      vi: 'Ví dụ: `class User { int id; equals so id; }` nhưng KHÔNG ghi đè `hashCode` ⇒ dùng hashCode mặc định của Object, thường khác nhau cho hai đối tượng khác nhau. `u1 = new User(7)` được `put`; `u2 = new User(7)` bằng `u1` theo `equals` nhưng có hash khác ⇒ thường tới ô khác (và kể cả trùng ô, so hash cũng không khớp) ⇒ `map.get(u2)` trả `null` dù dữ liệu vẫn nằm trong map. Không phải lần nào cũng hỏng (hai hash có thể tình cờ trùng), chính vì vậy lỗi khó tìm. Hợp đồng ở Javadoc Object: equals true ⇒ hashCode phải bằng nhau.',
      en: 'Example: `class User { int id; equals compares id; }` but WITHOUT a `hashCode` override ⇒ Object’s default hashCode, usually different for distinct objects. `u1 = new User(7)` is `put`; `u2 = new User(7)` equals `u1` but has a different hash ⇒ usually a different bucket (and even in the same bucket the hash check fails) ⇒ `map.get(u2)` returns `null` though the data is still in the map. It does not fail every time (two hashes can coincide), which is exactly why the bug is hard to find. Object’s Javadoc contract: equals true ⇒ equal hashCodes.',
    },
    3200,
    [
      wipe(),
      slot('e3', '3', 'User(id=7)  ← đã put ở đây', 'ok'),
      slot('e9', '9', '(tìm ở đây)', 'err'),
      out('u1.equals(u2) = true · nhưng hashCode khác nhau', 'err'),
      out('map.get(u2) → null  (thường gặp; dữ liệu vẫn nằm ở ô 3)', 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'resize',
    { vi: 'Bảng đầy dần → nở gấp đôi và băm lại toàn bộ', en: 'The table fills → double it and rehash everything' },
    {
      vi: 'Va chạm có thể xảy ra từ rất sớm (bước 1 đã thấy với 2 khoá). Hệ số tải (load factor, mặc định 0,75, chỉnh được qua constructor) chỉ quyết định LÚC NỞ: số phần tử vượt sức chứa × 0,75 (16 ô ⇒ quá 12) thì HashMap cấp bảng gấp đôi và chia lại các phần tử. Java 8+ KHÔNG gọi lại `hashCode()` của từng khoá: nó dùng số hash đã lưu, mỗi phần tử hoặc giữ chỉ số cũ hoặc sang (cũ + 16), tuỳ một bit (hash & 16). Lần nở tốn O(n), gấp đôi mỗi lần nên khấu hao vẫn O(1) — với giả định hàm băm trải đều.',
      en: 'Collisions can happen very early (step 1 showed one with two keys). The load factor (default 0.75, configurable via the constructor) only decides WHEN to grow: once entries exceed capacity × 0.75 (16 buckets ⇒ more than 12), HashMap allocates a table twice the size and redistributes. Java 8+ does NOT call `hashCode()` again: it uses the stored hash, and each entry either keeps its index or moves to (old + 16), depending on one bit (hash & 16). A resize costs O(n); doubling keeps the amortised cost O(1) — assuming a well-spread hash.',
    },
    3200,
    [
      wipe(),
      slot('f1', '16 ô', 'phần tử thứ 13 > 16 × 0,75', 'warn'),
      slot('f2', '32 ô', 'chia lại: giữ ô i hoặc sang i+16', 'ok'),
      out('& 15 → & 31 · dùng hash đã lưu, không gọi lại hashCode()', 'warn'),
      out('biết trước n → new HashMap<>((int) (n / 0.75f) + 1) → khỏi nở', 'ok'),
    ],
    { sfx: 'stream' }
  );

  push(
    'rules',
    { vi: 'Ba điều gói lại', en: 'Three things to take away' },
    {
      vi: 'Một: O(1) của HashMap là O(1) TRUNG BÌNH, với điều kiện hàm băm trải đều và bảng đủ thưa; băm dở thì nhiều khoá dồn vào một ô (Java 8+ đổi ô dài thành cây nên còn O(log n), bản cũ là O(n)). Hai: ghi đè `equals` thì phải ghi đè `hashCode` sao cho hai đối tượng equals luôn có hashCode bằng nhau — cách dễ nhất là tính hashCode từ chính các trường equals dùng (hoặc một phần của chúng). Ba: cẩn thận với khoá khả biến — sửa một trường mà equals/hashCode dùng sau khi `put` có thể khiến tra không thấy nữa; sửa trường không liên quan thì không sao.',
      en: 'One: a HashMap’s O(1) is an AVERAGE, conditional on a well-spread hash and a sparse table; a poor hash piles keys into one bucket (Java 8+ turns long buckets into trees, so O(log n); older versions O(n)). Two: override `equals` ⇒ override `hashCode` so that equal objects always have equal hash codes — easiest is to compute it from the fields equals uses (or a subset). Three: be careful with mutable keys — changing a field used by equals/hashCode after `put` can make the key unfindable; changing unrelated fields is harmless.',
    },
    3200,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

export const hashMapScenario: Scenario = {
  id: 'hash-map',
  name: { vi: 'HashMap — tìm trong một triệu khoá mà không duyệt', en: 'HashMap — finding among a million keys without searching' },
  tagline: {
    vi: 'Mẹo không phải tìm nhanh hơn, mà là TÍNH RA chỗ cần đến: băm khoá thành số, chia lấy dư ra chỉ số ô, nhảy thẳng. Va chạm thì chắc chắn xảy ra — và đó là lúc equals() vào cuộc.',
    en: 'The trick is not searching faster but COMPUTING where to go: hash the key to a number, fold it to a slot index, jump straight there. Collisions are a certainty — and that is where equals() comes in.',
  },
  icon: Grid3x3,
  accent: '#a78bfa',
  group: 'oop',
  references: [
    { title: 'Java SE 21 — Object.hashCode() / equals() (hợp đồng)', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()', kind: 'official' },
    { title: 'Java SE 21 — HashMap (load factor, resize, containsKey vs get null)', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html', kind: 'official' },
  ],
  keywords: ['hashmap', 'hash', 'bam', 'bang bam', 'hashcode', 'equals', 'bucket', 'collision', 'va cham', 'map', 'dictionary'],
  lesson: {
    course: 'data-structures-and-algorithms',
    subject: 'CSD201',
    code: '7.1',
    slug: 'csd201-bam',
    title: { vi: 'Bảng băm & va chạm', en: 'Hash tables & collisions' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Phần nào', en: 'Which part' },
      defaultValue: 'lookup',
      choices: [
        {
          value: 'lookup',
          label: 'Từ khoá tới ô',
          fullLabel: 'Ba bước của một lần tra',
          color: '#a78bfa',
          hint: { vi: 'vì sao không phụ thuộc số phần tử', en: 'why size does not matter' },
        },
        {
          value: 'collide',
          label: 'Va chạm & nở bảng',
          fullLabel: 'equals/hashCode và rehash',
          color: '#f43f5e',
          hint: { vi: 'đối tượng "biến mất" khỏi map', en: 'objects that "vanish" from the map' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'collide' ? buildCollide() : buildLookup()),
};
