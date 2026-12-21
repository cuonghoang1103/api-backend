/**
 * OOP · CSD201 — ArrayList so với LinkedList.
 *
 * Sách giáo khoa tóm tắt bằng bảng độ phức tạp: truy cập theo chỉ số ArrayList
 * O(1) còn LinkedList O(n); chèn giữa thì ngược lại. Bảng đó đúng, nhưng nó
 * giấu mất hai điều quan trọng hơn trong thực tế:
 *
 * 1. DUYỆT TỪ ĐẦU TỚI CUỐI, cả hai đều O(n) — mà ArrayList vẫn nhanh hơn nhiều
 *    lần. Lý do không nằm trong bảng: các phần tử của ArrayList nằm LIỀN NHAU
 *    trong bộ nhớ nên cache nạp một dòng 64 byte là được luôn 16 phần tử; các
 *    node của LinkedList rải rác khắp heap nên gần như phần tử nào cũng trượt
 *    cache.
 * 2. LinkedList chỉ thật sự thắng khi bạn ĐANG ĐỨNG SẴN ở chỗ cần chèn. Nếu
 *    phải `get(i)` để tới đó trước thì lợi thế O(1) biến mất, vì bước đi tới
 *    đã tốn O(n) rồi.
 *
 * Kết luận thực dụng mà bài này hướng tới: mặc định dùng ArrayList; chỉ đổi
 * sang LinkedList khi có lý do đo được, chứ không phải vì bảng độ phức tạp.
 *
 * Rà soát 21/12/2026: bản cũ dùng `for (i…) list.get(i)` cho cả hai rồi nói
 * LinkedList "không đi lại từ đầu" — sai: get(i) của Java LinkedList đi từ đầu
 * hoặc cuối gần hơn MỖI lần ⇒ O(n²); chỉ Iterator/for-each mới O(n). Các số
 * "đo thật" 4ms/61ms, 1,8ms/2,4ms, "15 lần", "hơn 90%" không có mã/môi trường
 * đo ⇒ đã gỡ, chỉ giữ nhận định định tính. Nguồn: Javadoc LinkedList,
 * ArrayList (Java SE 17).
 */

import { Layers } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const ACCESS_CODE = [
  '// (a) theo chỉ số: LinkedList thành O(n²)!',
  'for (int i = 0; i < list.size(); i++)',
  '    sum += list.get(i);',
  '// (b) for-each / Iterator: cả hai O(n)',
  'for (int v : list) sum += v;',
  '// (b): ArrayList thường nhanh hơn — cache',
];

const INSERT_CODE = [
  '// Chèn vào GIỮA danh sách 1 triệu phần tử',
  'list.add(500_000, x);',
  '',
  '// ArrayList : dịch 500.000 tham chiếu sang phải',
  '// LinkedList: nối lại vài tham chiếu  ← nhưng…',
  '//   phải đi ~500.000 bước mới TỚI được chỗ đó',
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: opts.view === 'insert' ? { vi: 'Chèn vào giữa', en: 'Insert in the middle' } : { vi: 'Duyệt hết danh sách', en: 'Walk the whole list' },
    file: 'List.java',
    x: 0,
    y: 0,
    w: 486,
    h: 220,
    lines: opts.view === 'insert' ? INSERT_CODE : ACCESS_CODE,
  },
  {
    id: 'arr',
    kind: 'table',
    title: { vi: 'ArrayList — một khối liền nhau', en: 'ArrayList — one contiguous block' },
    hint: { vi: 'địa chỉ tăng đều, cache nạp cả cụm', en: 'addresses step evenly, the cache loads a whole run' },
    x: 0,
    y: 232,
    w: 486,
    h: 328,
    accent: '#34d399',
    columns: [
      { key: 'a', label: 'địa chỉ', flex: 1 },
      { key: 'v', label: 'phần tử', flex: 1 },
    ],
  },
  {
    id: 'link',
    kind: 'lanes',
    title: { vi: 'LinkedList — node rải rác khắp heap', en: 'LinkedList — nodes scattered across the heap' },
    hint: { vi: 'mỗi node phải hỏi node trước mới biết đi đâu', en: 'each node must ask the previous one where to go' },
    x: 498,
    y: 0,
    w: 502,
    h: 316,
    accent: '#f59e0b',
    layout: 'rows',
    lanes: [
      { id: 'n', label: 'node', sub: { vi: 'dữ liệu + con trỏ', en: 'data + pointer' }, accent: '#f59e0b' },
      { id: 'jump', label: 'bước nhảy', sub: { vi: 'đi tới node kế', en: 'hop to the next' }, accent: '#a78bfa' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả (định tính, không phải số đo)', en: 'Result (qualitative, not measured)' },
    file: 'benchmark',
    x: 498,
    y: 328,
    w: 502,
    h: 232,
    accent: '#38bdf8',
    maxLines: 6,
  },
];

type Tone = 'ok' | 'warn' | 'err' | 'muted' | 'info' | 'active';
const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: Tone = 'muted'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const cell = (id: string, a: string, v: string, tone: Tone): PanelOp => ({
  p: 'arr',
  op: 'push',
  item: { id, label: a, cells: [a, v], tone },
});
const recolor = (id: string, tone: Tone, badge?: string): PanelOp => ({ p: 'arr', op: 'tone', key: id, tone, badge });
const wipeArr = (): PanelOp => ({ p: 'arr', op: 'clear' });
const nd = (lane: string, id: string, label: string, sub: string, tone: Tone): PanelOp => ({
  p: 'link',
  op: 'push',
  lane,
  item: { id, label, sub, tone },
});
const wipeLink = (lane: string): PanelOp => ({ p: 'link', op: 'clear', lane });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ── A — TRUY CẬP VÀ DUYỆT ───────────────────────────────────── */

function buildAccess(): SimStep[] {
  const { steps, push } = collector();

  push(
    'layout',
    { vi: 'Khác biệt gốc rễ: cách nằm trong bộ nhớ', en: 'The root difference: how they sit in memory' },
    {
      vi: 'ArrayList bên trong là một MẢNG các THAM CHIẾU (reference — “địa chỉ” trỏ tới đối tượng), nằm liền khối. Ô thứ i ở `base + i × 4` nếu mỗi tham chiếu 4 byte (JVM 64-bit có nén con trỏ; không nén là 8 byte) — một phép nhân là ra. Lưu ý: liền nhau là các THAM CHIẾU; bản thân các đối tượng Integer có thể nằm chỗ khác trên heap. LinkedList giữ các NODE riêng lẻ — mỗi node gồm dữ liệu + tham chiếu tới node trước và node sau (Java dùng danh sách liên kết ĐÔI). Node cấp phát riêng nên thường rải rác, và muốn tới node kế phải đọc tham chiếu trong node hiện tại. Hình là mô hình minh hoạ, không phải bố trí bộ nhớ cố định của mọi JVM.',
      en: 'Inside, an ArrayList is an ARRAY of REFERENCES (an “address” pointing to an object), stored contiguously. Slot i sits at `base + i × 4` if each reference is 4 bytes (64-bit JVM with compressed oops; 8 bytes without) — one multiply. Note: the REFERENCES are contiguous; the Integer objects themselves may live elsewhere on the heap. A LinkedList holds separate NODES — each with data plus references to the previous and next node (Java uses a DOUBLY linked list). Nodes are allocated separately and are often scattered, and reaching the next one means reading the reference in the current one. The picture is an illustrative model, not a fixed layout of every JVM.',
    },
    2900,
    [
      lines([1, 2, 3]),
      cell('c0', '0x1000', 'A[0] = 7', 'ok'),
      cell('c1', '0x1004', 'A[1] = 3', 'ok'),
      cell('c2', '0x1008', 'A[2] = 9', 'ok'),
      cell('c3', '0x100C', 'A[3] = 1', 'ok'),
      nd('n', 'l0', 'node · 7', '0x8A20 → 0x3F10', 'info'),
      nd('n', 'l1', 'node · 3', '0x3F10 → 0xC402', 'info'),
      nd('n', 'l2', 'node · 9', '0xC402 → 0x1D88', 'info'),
      out('ArrayList: liền khối · LinkedList: rải rác', 'muted'),
    ],
    { sfx: 'click' }
  );

  push(
    'random',
    { vi: 'get(500_000): ArrayList tính một phép nhân là xong', en: 'get(500_000): ArrayList needs one multiplication' },
    {
      vi: '`get(i)` = lấy phần tử ở vị trí (index) i. Ô cần đọc = `base + 500000 × 4`: một phép nhân, một phép cộng, một lần đọc tham chiếu. Không phụ thuộc i lớn hay nhỏ — đó là ý nghĩa của O(1) (“hằng số”, không lớn lên theo n = số phần tử). Con số ~1ns trong khung kết quả là bậc độ lớn minh hoạ, không phải số đo.',
      en: '`get(i)` fetches the element at index i. The slot to read = `base + 500000 × 4`: one multiply, one add, one reference read. It does not depend on how large i is — that is O(1) (“constant”, not growing with n = element count). The ~1ns in the result box is an illustrative order of magnitude, not a measurement.',
    },
    2800,
    [recolor('c0', 'active', 'base'), out('ArrayList.get(500000) → 1 phép nhân · ~1ns', 'ok')],
    { sfx: 'ping' }
  );

  push(
    'walk',
    { vi: 'LinkedList phải đi bộ 500.000 bước', en: 'LinkedList must walk 500,000 steps' },
    {
      vi: 'Không có công thức tính ra địa chỉ node thứ 500.000. Java `LinkedList.get(i)` bắt đầu từ ĐẦU hoặc CUỐI — đầu nào gần i hơn — rồi lần theo tham chiếu từng bước (Javadoc: “Operations that index into the list will traverse the list from the beginning or the end, whichever is closer”). Với i = 500.000 trong 1.000.000 phần tử, hai đầu cách đều nên vẫn ~500.000 bước. Độ phức tạp O(n): số bước tăng tuyến tính theo n.',
      en: 'No formula yields the address of node 500,000. Java `LinkedList.get(i)` starts from the HEAD or the TAIL — whichever is closer to i — and follows references step by step (Javadoc: “Operations that index into the list will traverse the list from the beginning or the end, whichever is closer”). With i = 500,000 out of 1,000,000 both ends are equally far, so still ~500,000 steps. O(n): the step count grows linearly with n.',
    },
    2900,
    [
      nd('jump', 'j1', 'bước 1 → 2', 'đọc con trỏ', 'warn'),
      nd('jump', 'j2', 'bước 2 → 3', 'đọc con trỏ', 'warn'),
      nd('jump', 'j3', '… 500.000 bước', '', 'err'),
      out('LinkedList.get(500000) → ~500.000 bước (từ đầu gần hơn)', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'sequential',
    { vi: 'Duyệt hết bằng for-each: cả hai O(n) — mà vẫn chênh nhiều lần', en: 'Walking the whole list with for-each: O(n) for both — yet still far apart' },
    {
      vi: 'CẢNH BÁO về vòng lặp (a) trong khung mã: `for (i…) list.get(i)` trên LinkedList là O(n²) — mỗi `get(i)` lại đi từ đầu/cuối, tổng cỡ n²/4 bước. Muốn duyệt O(n) phải dùng Iterator hoặc for-each (b), giữ vị trí hiện tại và chỉ bước sang node kế. Với (b), cả hai cấu trúc đều n bước — vậy mà ArrayList vẫn thường nhanh hơn nhiều lần. Đây là nhận định định tính; khung kết quả KHÔNG đưa số đo, muốn có số hãy tự đo bằng JMH trên máy bạn.',
      en: 'WARNING about loop (a) in the code box: `for (i…) list.get(i)` on a LinkedList is O(n²) — every `get(i)` walks from the head/tail again, ~n²/4 steps in total. An O(n) walk needs an Iterator or for-each (b), which keeps its position and steps to the next node. With (b) both structures take n steps — yet ArrayList is still usually several times faster. This is a qualitative claim; the result box gives NO measured numbers — benchmark with JMH on your machine if you want them.',
    },
    3100,
    [
      lines([1, 2, 3, 4, 5, 6]),
      out('for-each: cả hai n bước · get(i) trên LinkedList: ~n²/4 bước', 'info'),
      out('ArrayList thường nhanh hơn nhiều lần  ← vì sao?', 'warn'),
    ],
    {
      sfx: 'blip',
      teachingNote: {
        vi: 'Dừng ở đây: cùng số bước (for-each), vẫn chênh nhiều lần. Cho lớp đoán trước khi sang bước sau.',
        en: 'Pause here: same step count (for-each), still far apart. Let the class guess before the next step.',
      },
    }
  );

  push(
    'cache',
    { vi: 'Câu trả lời nằm ở cache: 64 byte một lần nạp', en: 'The answer is the cache: 64 bytes per fetch' },
    {
      vi: 'CACHE là bộ nhớ nhỏ, rất nhanh sát CPU. Nó nạp theo DÒNG (cache line) — trên phần lớn CPU x86-64 và ARM hiện nay là 64 byte. Với mảng tham chiếu 4 byte, một dòng chứa 16 tham chiếu kế nhau, và bộ nạp trước (prefetcher) của CPU còn đoán được truy cập tuần tự. Với LinkedList, node kế THƯỜNG nằm ở chỗ khác nên dòng vừa nạp ít khi chứa nó — dễ trượt cache hơn nhiều. Mức độ thật tuỳ phần cứng, cách JVM cấp phát (node tạo liên tiếp có thể nằm gần nhau) và trạng thái cache.',
      en: 'The CACHE is a small, very fast memory next to the CPU. It loads by LINE — 64 bytes on most current x86-64 and ARM CPUs. With 4-byte references, one line holds 16 consecutive references, and the CPU prefetcher also predicts sequential access. With a LinkedList the next node is OFTEN elsewhere, so the line just loaded rarely contains it — many more misses. The real effect depends on hardware, how the JVM allocates (nodes created back to back may sit close together) and cache state.',
    },
    3200,
    [
      wipeArr(),
      cell('d0', '0x1000–0x103F', '16 phần tử · 1 lần nạp', 'ok'),
      wipeLink('jump'),
      nd('jump', 'k1', '0x8A20', 'trượt cache', 'err'),
      nd('jump', 'k2', '0x3F10', 'trượt cache', 'err'),
      nd('jump', 'k3', '0xC402', 'trượt cache', 'err'),
      out('ArrayList: ~1 lần trượt / 16 tham chiếu (dòng 64 byte)', 'ok'),
      out('LinkedList: thường trượt nhiều hơn hẳn (tuỳ máy)', 'err'),
    ],
    { sfx: 'stream' }
  );

  push(
    'lesson',
    { vi: 'Bài học: độ phức tạp đếm số phép, cache quyết định giá mỗi phép', en: 'The lesson: complexity counts operations, the cache prices them' },
    {
      vi: 'Hai cấu trúc cùng O(n) có thể chênh nhau nhiều lần chỉ vì cách chúng nằm trong bộ nhớ. Vì vậy mảng thường thắng trong thực tế dù lý thuyết nói hoà — và đo (đúng phương pháp: JMH, có khởi động/warm-up, nhiều lần lặp, cùng máy) đáng tin hơn suy luận từ bảng. Xem thêm kịch bản “Bộ nhớ và cache”.',
      en: 'Two O(n) structures can differ several-fold purely because of how they sit in memory. That is why arrays usually win in practice when theory calls it a tie — and why a proper measurement (JMH, warm-up, many iterations, same machine) beats reasoning from a table. See also the “Memory and cache” scenario.',
    },
    3000,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── B — CHÈN VÀ XOÁ ─────────────────────────────────────────── */

function buildInsert(): SimStep[] {
  const { steps, push } = collector();

  push(
    'shift',
    { vi: 'ArrayList chèn giữa: phải dịch nửa mảng sang phải', en: 'ArrayList insert: shift half the array right' },
    {
      vi: 'Các ô của mảng phải liền nhau, nên muốn chèn ở giữa thì mọi ô phía sau lùi một chỗ. Với 1.000.000 phần tử, chèn ở vị trí 500.000 là dịch 500.000 THAM CHIẾU (`System.arraycopy`), các đối tượng không di chuyển. Nếu mảng đã đầy còn phải cấp mảng lớn hơn và chép toàn bộ trước. `add(index, x)` chèn giữa là O(n); khác với `add(x)` thêm vào CUỐI là O(1) khấu hao.',
      en: 'Array slots must stay contiguous, so inserting in the middle shifts every later slot by one. With 1,000,000 elements, inserting at 500,000 shifts 500,000 REFERENCES (`System.arraycopy`); the objects themselves do not move. If the array is full it must first allocate a bigger one and copy everything. `add(index, x)` in the middle is O(n); unlike `add(x)` at the END, which is amortised O(1).',
    },
    2900,
    [
      lines([1, 2, 4]),
      cell('s0', '[0]', '7', 'muted'),
      cell('s1', '[1]', '3', 'muted'),
      cell('s2', '[2]', '9  → dịch sang [3]', 'warn'),
      cell('s3', '[3]', '1  → dịch sang [4]', 'warn'),
      out('ArrayList.add(giữa) → dịch 500.000 tham chiếu', 'warn'),
    ],
    { sfx: 'stream' }
  );

  push(
    'relink',
    { vi: 'LinkedList chèn: chỉ nối lại hai con trỏ', en: 'LinkedList insert: just relink two pointers' },
    {
      vi: 'Không phần tử nào phải dịch. Khi ĐÃ có sẵn node đứng trước/sau chỗ chèn: tạo node mới, gán prev/next của nó, rồi sửa next của node trước và prev của node sau — với danh sách liên kết ĐÔI như Java là khoảng bốn phép gán (hình vẽ kiểu đơn cho gọn). Số phép không phụ thuộc độ dài danh sách: O(1) — NẾU đã đứng đúng chỗ.',
      en: 'Nothing shifts. Given the nodes before/after the insertion point: create the node, set its prev/next, then fix the previous node’s next and the following node’s prev — about four assignments for a DOUBLY linked list like Java’s (the picture is drawn singly for brevity). The count does not depend on list length: O(1) — IF you are already in place.',
    },
    2900,
    [
      lines([5]),
      nd('n', 'm1', 'node A', '→ node MỚI', 'ok'),
      nd('n', 'm2', 'node MỚI', '→ node B', 'ok'),
      nd('n', 'm3', 'node B', 'không đổi', 'muted'),
      out('LinkedList: vài phép gán · không phụ thuộc n (khi đã đứng sẵn)', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'catch',
    { vi: 'Nhưng đó là khi bạn ĐÃ ĐỨNG SẴN ở chỗ cần chèn', en: 'But that assumes you are ALREADY standing there' },
    {
      vi: 'Đây là chỗ bảng độ phức tạp đánh lừa nhiều người nhất. `list.add(500000, x)` phải ĐI TỚI vị trí đó trước — Java đi từ đầu hoặc cuối gần hơn, ở giữa thì ~500.000 bước. Cộng lại vẫn là O(n). Và thường còn chậm hơn ArrayList, vì lần theo tham chiếu dễ trượt cache còn ArrayList dịch một khối liền nhau rất nhanh — nhận định định tính, không phải số đo.',
      en: 'This is where the complexity table misleads people most. `list.add(500000, x)` must first REACH that position — Java walks from the closer end, ~500,000 steps in the middle. Together still O(n). And often slower than ArrayList, because following references misses the cache easily while ArrayList shifts one contiguous block very fast — a qualitative claim, not a measurement.',
    },
    3200,
    [
      lines([6]),
      nd('jump', 'w1', '500.000 bước để TỚI chỗ chèn', 'mỗi bước 1 lần trượt cache', 'err'),
      out('LinkedList.add(500000, x) → đi ~500.000 bước rồi nối', 'err'),
      out('ArrayList.add(500000, x) → dịch 1 khối liền  ← thường nhanh hơn', 'ok'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Hỏi lớp: vậy khi nào LinkedList mới thật sự thắng? Khi đã có iterator đứng đúng chỗ.',
        en: 'Ask the class: when does LinkedList actually win? When an iterator is already at the position.',
      },
    }
  );

  push(
    'iterator',
    { vi: 'Khi nào LinkedList thắng thật: đã có con trỏ đứng đúng chỗ', en: 'When LinkedList truly wins: an iterator already in place' },
    {
      vi: 'ITERATOR là con trỏ duyệt giữ vị trí hiện tại. Đang duyệt và xoá dần các phần tử thoả điều kiện: với LinkedList bạn đã đứng tại node, `it.remove()` là O(1). Với ArrayList, mỗi `it.remove()` dịch phần đuôi phía sau ⇒ xoá nhiều phần tử rải khắp danh sách có thể thành O(n²). Nhưng ArrayList có cách tốt hơn: `list.removeIf(điều kiện)` xoá hàng loạt trong MỘT lượt O(n). Nên so sánh công bằng là LinkedList + iterator với ArrayList.removeIf — và thường ArrayList vẫn không thua.',
      en: 'An ITERATOR is a cursor that remembers its position. Walking and removing matches: on a LinkedList you are at the node, so `it.remove()` is O(1). On an ArrayList each `it.remove()` shifts the tail ⇒ removing many elements spread through the list can become O(n²). But ArrayList has a better tool: `list.removeIf(condition)` removes in ONE O(n) pass. The fair comparison is LinkedList + iterator vs ArrayList.removeIf — and ArrayList often does not lose.',
    },
    3100,
    [
      nd('jump', 'w2', 'iterator đã ở đúng node', 'remove() = 2 phép gán', 'ok'),
      out('xoá nhiều phần tử khi duyệt:', 'info'),
      out('LinkedList+iterator O(n) · ArrayList it.remove() có thể O(n²) · removeIf O(n)', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'grow',
    { vi: 'Và chuyện ArrayList phải lớn lên', en: 'And the matter of ArrayList growing' },
    {
      vi: 'CAPACITY (sức chứa) là độ dài mảng bên trong, khác size (số phần tử đang có). Mảng không giãn được, nên khi đầy ArrayList cấp mảng lớn hơn rồi chép sang. OpenJDK hiện tăng khoảng 1,5 lần — đây là chi tiết cài đặt; Javadoc chỉ hứa “adding an element has constant amortized time cost”. Nhờ tăng theo cấp số nhân, `add(x)` vào cuối là O(1) KHẤU HAO (chia đều chi phí chép thỉnh thoảng cho mọi lần add). `new ArrayList<>(n)` hoặc `ensureCapacity(n)` tránh cấp phát lại khi thêm tới n phần tử — nhưng không tránh việc dịch khi chèn giữa.',
      en: 'CAPACITY is the length of the internal array, distinct from size (elements present). Arrays cannot grow, so when full an ArrayList allocates a bigger array and copies over. Current OpenJDK grows by about 1.5× — an implementation detail; the Javadoc only promises “adding an element has constant amortized time cost”. Thanks to geometric growth, `add(x)` at the end is AMORTISED O(1) (the occasional copy spread over all adds). `new ArrayList<>(n)` or `ensureCapacity(n)` avoids reallocations up to n elements — but not the shifting of a middle insert.',
    },
    3100,
    [
      wipeArr(),
      cell('g0', 'cũ · sức chứa 10', 'đầy', 'warn'),
      cell('g1', 'mới · sức chứa 15', 'chép 10 phần tử sang', 'ok'),
      out('OpenJDK: ~1,5× mỗi lần đầy (chi tiết cài đặt) → add cuối khấu hao O(1)', 'ok'),
      out('biết trước n → new ArrayList<>(n) → không cấp phát lại tới n', 'ok'),
    ],
    { sfx: 'blip' }
  );

  push(
    'verdict',
    { vi: 'Luật thực dụng: mặc định ArrayList', en: 'The practical rule: default to ArrayList' },
    {
      vi: 'Trong nhiều chương trình, thao tác chính là duyệt và truy cập theo chỉ số — ArrayList mạnh ở cả hai. Hãy chọn theo cách dùng thật (workload): cần thêm/bớt ở HAI ĐẦU thì `ArrayDeque` thường tốt hơn LinkedList; cần chèn/xoá nhiều ở giữa khi đang đứng sẵn bằng iterator thì LinkedList có lý do. Mỗi node LinkedList còn tốn thêm bộ nhớ cho phần đầu đối tượng và hai tham chiếu — cỡ vài chục byte, tuỳ JVM, nén con trỏ và căn lề.',
      en: 'In many programs the dominant operations are iteration and indexed access — ArrayList is strong at both. Choose by the real workload: adding/removing at BOTH ENDS usually suits `ArrayDeque` better than LinkedList; heavy middle insert/remove while already positioned with an iterator is a reason for LinkedList. Each LinkedList node also costs extra memory for the object header and two references — a few dozen bytes, depending on JVM, compressed oops and alignment.',
    },
    3100,
    [lines([]), out('mặc định ArrayList · đổi khi ĐO được lý do', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

export const listVsLinkedScenario: Scenario = {
  id: 'list-vs-linked',
  name: { vi: 'ArrayList so với LinkedList — trong bộ nhớ', en: 'ArrayList vs LinkedList — in memory' },
  tagline: {
    vi: 'Duyệt hết bằng for-each thì cả hai đều O(n), vậy mà ArrayList thường nhanh hơn nhiều lần; còn duyệt LinkedList bằng get(i) là O(n²). Bảng độ phức tạp đếm số phép, không tính giá mỗi phép.',
    en: 'With for-each, walking the whole list is O(n) for both, yet ArrayList is usually several times faster; walking a LinkedList with get(i) is O(n²). The complexity table counts operations without pricing them.',
  },
  icon: Layers,
  accent: '#34d399',
  group: 'oop',
  keywords: ['arraylist', 'linkedlist', 'list', 'danh sach', 'mang', 'array', 'iterator', 'cache', 'big o', 'do phuc tap'],
  lesson: {
    course: 'data-structures-and-algorithms',
    subject: 'CSD201',
    code: '1.2',
    slug: 'csd201-linked-list',
    title: { vi: 'Danh sách liên kết đơn, vòng & đôi', en: 'Singly, circular & doubly linked lists' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'view',
      label: { vi: 'Thao tác', en: 'Operation' },
      defaultValue: 'access',
      choices: [
        {
          value: 'access',
          label: 'Truy cập & duyệt',
          fullLabel: 'Cùng O(n) mà chênh nhiều lần',
          color: '#34d399',
          hint: { vi: 'cache nạp 64 byte một lần', en: 'the cache fetches 64 bytes at a time' },
        },
        {
          value: 'insert',
          label: 'Chèn & xoá',
          fullLabel: 'Khi nào LinkedList mới thật sự thắng',
          color: '#f59e0b',
          hint: { vi: 'phải đứng sẵn ở chỗ cần chèn', en: 'only with an iterator already there' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'insert' ? buildInsert() : buildAccess()),
};
