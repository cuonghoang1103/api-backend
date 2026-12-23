/**
 * Lõi mô phỏng "tên trỏ tới đối tượng" trong Python. Mỗi bước là đúng một dòng Python vừa chạy xong; bộ nhớ là đồ thị object JavaScript thật.
 * `pyref.test.ts` chạy chính `src` bằng python3 với sys.settrace và đòi dãy trạng thái (tên nào chỉ list nào, list nào dùng chung) giống hệt.
 */
import type { Hai } from './js';

export type Gia = number | string | { r: number }; // số và chuỗi ghi thẳng giá trị; list là số hiệu đối tượng
export interface Khung { ten: string; bien: [string, Gia][] }
export interface AnhP { ln: number | null; khung: Khung[]; vat: { so: number; o: Gia[] }[]; bat: string[]; out: string[]; ev: Hai }
type May = { khung: { ten: string; bien: Map<string, Gia> }[]; vat: Map<number, Gia[]>; moi: (o: Gia[]) => { r: number }; o: (g: Gia | undefined) => Gia[]; ten: (n: string) => Gia | undefined; dat: (n: string, g: Gia) => void; in: (...x: string[]) => void };
interface Buoc { ln: number; f: (m: May) => void; ev: Hai; bat?: string[] }
export interface BaiPy { ma: string; ten: Hai; hoi: Hai; dap: string[]; dung: number; src: string; mo: Hai; buoc: Buoc[] }

export const inGia = (g: Gia | undefined, vat: (n: number) => Gia[]): string => (g === undefined ? '?' : typeof g === 'number' ? String(g) : typeof g === 'string' ? `'${g}'` : `[${vat(g.r).map((x) => inGia(x, vat)).join(', ')}]`);

export function chayPy(b: BaiPy): AnhP[] {
  const vat = new Map<number, Gia[]>(); const out: string[] = []; let so = 0; const anh: AnhP[] = [];
  const m: May = {
    khung: [{ ten: 'global', bien: new Map() }], vat, moi: (o) => { vat.set(++so, o); return { r: so }; }, o: (g) => vat.get((g as { r: number }).r)!,
    ten: (n) => m.khung.at(-1)!.bien.get(n) ?? m.khung[0].bien.get(n), dat: (n, g) => { m.khung.at(-1)!.bien.set(n, g); }, in: (...x) => { out.push(x.join(' ')); },
  };
  const chup = (ln: number | null, ev: Hai, bat: string[] = []) => anh.push({ ln, khung: m.khung.map((k) => ({ ten: k.ten, bien: [...k.bien] })), vat: [...vat].map(([s, o]) => ({ so: s, o: [...o] })), bat, out: [...out], ev });
  chup(null, b.mo);
  for (const x of b.buoc) { x.f(m); chup(x.ln, x.ev, x.bat); }
  return anh;
}
const chuCua = (m: May, n: string) => inGia(m.ten(n), (r) => m.vat.get(r)!);

export const BAI_PY: readonly BaiPy[] = [
  {
    ma: 'alias', ten: ['Two names', 'Hai cái tên'], hoi: ['What does line 4 print?', 'Dòng 4 in ra gì?'], dap: ['[1, 2]', '[1, 2, 3]', '[3]'], dung: 1,
    src: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)\nprint(a is b)', mo: ['Nothing has run yet. Names will appear on the left, objects on the right.', 'Chưa có dòng nào chạy. Tên sẽ hiện bên trái, đối tượng hiện bên phải.'],
    buoc: [
      { ln: 1, f: (m) => m.dat('a', m.moi([1, 2])), bat: ['a', '#1'], ev: ['Python builds a list, object #1. The name a points at it. a is not a box that holds the list.', 'Python tạo một list, đối tượng #1. Tên a trỏ tới nó. a không phải cái hộp chứa list.'] },
      { ln: 2, f: (m) => m.dat('b', m.ten('a')!), bat: ['b'], ev: ['b = a copies the arrow, not the list. There is still only one object.', 'b = a chép mũi tên chứ không chép list. Vẫn chỉ có một đối tượng.'] },
      { ln: 3, f: (m) => { m.o(m.ten('b')).push(3); }, bat: ['b', '#1'], ev: ['append changes object #1 itself. Everyone who points at #1 sees it.', 'append sửa thẳng đối tượng #1. Ai trỏ tới #1 cũng thấy.'] },
      { ln: 4, f: (m) => m.in(chuCua(m, 'a')), bat: ['a', '#1'], ev: ['a follows its arrow to #1 and finds three items.', 'a đi theo mũi tên tới #1 và thấy ba phần tử.'] },
      { ln: 5, f: (m) => m.in((m.ten('a') as { r: number }).r === (m.ten('b') as { r: number }).r ? 'True' : 'False'), bat: ['a', 'b'], ev: ['is asks: do both arrows end at the same object? Yes, so True.', 'is hỏi: hai mũi tên có cùng tới một đối tượng không? Có, nên là True.'] },
    ],
  },
  {
    ma: 'rebind', ten: ['b = b + [3] or b += [3]', 'b = b + [3] hay b += [3]'], hoi: ['What do the two print lines show?', 'Hai dòng print in ra gì?'], dap: ['[1, 2] / [1, 2]', '[1, 2] / [1, 2, 3]', '[1, 2, 3] / [1, 2, 3]'], dung: 1,
    src: 'a = [1, 2]\nb = a\nb = b + [3]\nprint(a)\nb = a\nb += [3]\nprint(a)', mo: ['Two lines that look the same: b = b + [3] and b += [3]. They are not the same for lists.', 'Hai dòng trông giống nhau: b = b + [3] và b += [3]. Với list thì chúng không giống.'],
    buoc: [
      { ln: 1, f: (m) => m.dat('a', m.moi([1, 2])), bat: ['a', '#1'], ev: ['A list, object #1, and the name a.', 'Một list, đối tượng #1, và tên a.'] },
      { ln: 2, f: (m) => m.dat('b', m.ten('a')!), bat: ['b'], ev: ['b points at the same object #1.', 'b trỏ tới cùng đối tượng #1.'] },
      { ln: 3, f: (m) => m.dat('b', m.moi([...m.o(m.ten('b')), 3])), bat: ['b', '#2'], ev: ['b + [3] builds a new list, #2. Then the name b is moved to #2. Object #1 was only read.', 'b + [3] tạo list mới, #2. Rồi tên b được chuyển sang #2. Đối tượng #1 chỉ bị đọc.'] },
      { ln: 4, f: (m) => m.in(chuCua(m, 'a')), bat: ['a', '#1'], ev: ['a still points at #1, and #1 did not change.', 'a vẫn trỏ tới #1, và #1 không đổi.'] },
      { ln: 5, f: (m) => m.dat('b', m.ten('a')!), bat: ['b'], ev: ['b goes back to #1. Nobody points at #2 any more, so Python may delete it.', 'b quay về #1. Không ai trỏ tới #2 nữa nên Python được phép xoá nó.'] },
      { ln: 6, f: (m) => { m.o(m.ten('b')).push(3); }, bat: ['b', '#1'], ev: ['For a list, += works like extend: it changes #1 in place. No new list.', 'Với list, += làm giống extend: sửa thẳng #1. Không có list mới.'] },
      { ln: 7, f: (m) => m.in(chuCua(m, 'a')), bat: ['a', '#1'], ev: ['a sees the change, because a and b share #1.', 'a thấy thay đổi, vì a và b dùng chung #1.'] },
    ],
  },
  {
    ma: 'function', ten: ['Pass a list to a function', 'Đưa list vào hàm'], hoi: ['What does the last line print?', 'Dòng cuối in ra gì?'], dap: ["['pen']", "['pen', 'tea']", "['cake']", "['pen', 'tea', 'cake']"], dung: 1,
    src: "def add(cart):\n    cart.append('tea')\n    cart = []\n    cart.append('cake')\n\nmine = ['pen']\nadd(mine)\nprint(mine)", mo: ['A function gets a list. It changes the list, then it gives its own name a new list.', 'Một hàm nhận một list. Nó sửa list đó, rồi cho cái tên của riêng nó trỏ sang list mới.'],
    buoc: [
      { ln: 6, f: (m) => m.dat('mine', m.moi(['pen'])), bat: ['mine', '#1'], ev: ['The list of the caller, object #1.', 'List của nơi gọi, đối tượng #1.'] },
      { ln: 7, f: (m) => { const g = m.ten('mine')!; m.khung.push({ ten: 'add', bien: new Map([['cart', g]]) }); }, bat: ['cart'], ev: ['The call makes a new name, cart, inside add. It points at the same object #1. Nothing is copied.', 'Lời gọi tạo một tên mới, cart, bên trong add. Nó trỏ tới cùng đối tượng #1. Không có gì được chép.'] },
      { ln: 2, f: (m) => { m.o(m.ten('cart')).push('tea'); }, bat: ['cart', '#1'], ev: ['append changes #1. The caller will see this.', 'append sửa #1. Nơi gọi sẽ thấy thay đổi này.'] },
      { ln: 3, f: (m) => m.dat('cart', m.moi([])), bat: ['cart', '#2'], ev: ['An assignment only moves the name cart to a new list, #2. mine does not move.', 'Phép gán chỉ chuyển tên cart sang list mới, #2. mine không hề di chuyển.'] },
      { ln: 4, f: (m) => { m.o(m.ten('cart')).push('cake'); }, bat: ['cart', '#2'], ev: ['This goes into #2. Only the function knows #2.', 'Món này vào #2. Chỉ có hàm biết #2.'] },
      { ln: 7, f: (m) => { m.khung.pop(); }, bat: ['mine'], ev: ['The function ends. Its name cart is gone, and #2 with it.', 'Hàm kết thúc. Tên cart của nó mất, và #2 mất theo.'] },
      { ln: 8, f: (m) => m.in(chuCua(m, 'mine')), bat: ['mine', '#1'], ev: ['The change to the object stayed, the assignment did not.', 'Việc sửa đối tượng còn lại, việc gán thì không.'] },
    ],
  },
  {
    ma: 'copy', ten: ['copy or deepcopy', 'copy hay deepcopy'], hoi: ['What does the last line print?', 'Dòng cuối in ra gì?'], dap: ['3 3', '99 3', '3 99', '99 99'], dung: 1,
    src: "import copy\n\nweek = [['HN', 3]]\na = week.copy()\nb = copy.deepcopy(week)\nweek[0][1] = 99\nprint(a[0][1], b[0][1])", mo: ['A list with a list inside. There are two ways to copy it.', 'Một list có list khác nằm trong. Có hai cách chép nó.'],
    buoc: [
      { ln: 3, f: (m) => { const t = m.moi(['HN', 3]); m.dat('week', m.moi([t])); }, bat: ['week', '#2'], ev: ['Two objects: the inner list #1 and the outer list #2. The outer list holds an arrow, not the inner list itself.', 'Hai đối tượng: list trong #1 và list ngoài #2. List ngoài giữ một mũi tên chứ không chứa hẳn list trong.'] },
      { ln: 4, f: (m) => m.dat('a', m.moi([...m.o(m.ten('week'))])), bat: ['a', '#3'], ev: ['copy() makes a new outer list, #3, and copies its arrows. Both outer lists share the inner list #1.', 'copy() tạo list ngoài mới, #3, rồi chép các mũi tên. Hai list ngoài dùng chung list trong #1.'] },
      { ln: 5, f: (m) => { const sau = (g: Gia): Gia => (typeof g === 'object' ? m.moi(m.o(g).map(sau)) : g); m.dat('b', sau(m.ten('week')!)); }, bat: ['b', '#4', '#5'], ev: ['deepcopy() also copies what is inside. b has its own outer list and its own inner list.', 'deepcopy() chép cả những gì nằm trong. b có list ngoài riêng và list trong riêng.'] },
      { ln: 6, f: (m) => { m.o(m.o(m.ten('week'))[0])[1] = 99; }, bat: ['week', '#1'], ev: ['The change happens in #1. Follow the arrows: who can reach #1?', 'Chỗ bị sửa là #1. Lần theo mũi tên: ai đi tới được #1?'] },
      { ln: 7, f: (m) => { const v = (n: string) => String(m.o(m.o(m.ten(n))[0])[1]); m.in(v('a'), v('b')); }, bat: ['a', 'b'], ev: ['a reaches #1 and shows 99. b has its own inner list and still shows 3.', 'a đi tới #1 nên ra 99. b có list trong riêng nên vẫn ra 3.'] },
    ],
  },
];
