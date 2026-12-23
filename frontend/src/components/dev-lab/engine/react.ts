/**
 * Lõi mô phỏng một vòng cập nhật của React: bấm nút ⇒ handler chạy tới hết ⇒ React gọi lại component (render), tính state từ hàng đợi ⇒ commit ⇒ trình duyệt vẽ.
 * Thuần hàm: `chayReact(bai)` ⇒ dãy ảnh chụp. `react.test.ts` chạy chính `src` bằng React thật trong jsdom và đòi console + chữ trên nút giống hệt.
 */
import type { Hai } from './js';

export type Dat = { ln: number; chu: string; f: (cu: number) => number; laHam: boolean };
type Phep = { k: 'dat'; d: (count: number) => Dat } | { k: 'log'; ln: number; nhan: string } | { k: 'hen'; ln: number; than: { ln: number; nhan: string } };
export interface BaiReact { ma: string; ten: Hai; src: string; dongState: number; dongLog: number; dongHandler: number; dongTra: number; phep: Phep[]; chon: number[] }
export interface ViecHang { chu: string; laHam: boolean; vao: number | null; ra: number | null }
export type PhaR = 'nghi' | 'handler' | 'render' | 'commit' | 'paint';
export interface AnhR { ln: number | null; pha: PhaR; lan: number; anhChup: { lan: number; count: number; cu: boolean }[]; hang: ViecHang[]; dang: number; jsx: number | null; cay: number | null; man: number | null; dom: number; out: string[]; ev: Hai }

export function chayReact(bai: BaiReact): AnhR[] {
  const anh: AnhR[] = []; const out: string[] = []; let hang: ViecHang[] = []; let lan = 0; let pha: PhaR = 'nghi'; let dang = -1; let jsx: number | null = null; let cay: number | null = null; let man: number | null = null; let dom = 0; const chupState: AnhR['anhChup'] = [];
  const chup = (ln: number | null, en: string, vi: string) => { anh.push({ ln, pha, lan, anhChup: chupState.map((x) => ({ ...x })), hang: hang.map((x) => ({ ...x })), dang, jsx, cay, man, dom, out: [...out], ev: [en, vi] }); };
  const render = (count: number, dau: boolean) => {
    out.push(`render ${count}`); chup(bai.dongLog, `Render ${lan}: this call of Counter has its own constant, count = ${count}. It will not change until the function is called again.`, `Lần render ${lan}: lượt gọi Counter này có hằng số riêng, count = ${count}. Nó không đổi cho tới lần gọi sau.`);
    jsx = count; chup(bai.dongTra, `Render ${lan} returns JSX with ${count} inside. This is only a description, the screen has not changed yet.`, `Lần render ${lan} trả về JSX có số ${count}. Đây mới là bản mô tả, màn hình chưa đổi.`);
    pha = 'commit'; const cu = cay; const khac = cu !== count; if (khac) dom++; cay = count;
    chup(null, dau ? 'Commit: React creates the button in the DOM.' : khac ? `Commit: React compares the new JSX with the old one. Only the text differs, so only that text node changes: ${cu} → ${count}.` : 'Commit: the new JSX is the same as the old one, so the DOM is not touched.', dau ? 'Commit: React tạo nút bấm trong DOM.' : khac ? `Commit: React so JSX mới với JSX cũ. Chỉ phần chữ khác nên chỉ nút chữ đó bị sửa: ${cu} → ${count}.` : 'Commit: JSX mới giống hệt JSX cũ nên DOM không bị đụng tới.');
    pha = 'paint'; man = count; chup(null, `Paint: the browser draws the page. The button now shows ${count}.`, `Paint: trình duyệt vẽ lại trang. Nút giờ hiện số ${count}.`);
  };

  lan = 1; pha = 'render'; chupState.push({ lan: 1, count: 0, cu: false });
  chup(bai.dongState, 'First display. React calls Counter for the first time and useState gives back the initial value 0.', 'Hiển thị lần đầu. React gọi Counter lần thứ nhất, useState trả về giá trị khởi tạo 0.');
  render(0, true); pha = 'nghi';
  chup(null, 'Nothing runs now. React waits for an event.', 'Giờ không có gì chạy. React chờ một sự kiện.');

  const count = 0; pha = 'handler';
  chup(bai.dongHandler, 'Click. The browser runs the handleClick made in render 1, so count in here is the count of render 1: 0.', 'Bấm nút. Trình duyệt chạy đúng hàm handleClick sinh ra ở render 1, nên count trong này là count của render 1: 0.');
  const hen: Extract<Phep, { k: 'hen' }>[] = [];
  for (const p of bai.phep) {
    if (p.k === 'dat') {
      const x = p.d(count); hang = [...hang, { chu: x.chu, laHam: x.laHam, vao: null, ra: null }];
      if (x.laHam) chup(x.ln, `Line ${x.ln}: React puts the function ${x.chu} in the queue. It does not call it yet, and count is still 0.`, `Dòng ${x.ln}: React cho hàm ${x.chu} vào hàng đợi. Nó chưa gọi hàm này, và count vẫn là 0.`);
      else chup(x.ln, `Line ${x.ln}: count is 0 here, so this line really says setCount(${x.chu}). React queues “replace with ${x.chu}”. count does not change.`, `Dòng ${x.ln}: ở đây count là 0 nên dòng này thực ra là setCount(${x.chu}). React xếp hàng việc “thay bằng ${x.chu}”. count không đổi.`);
    } else if (p.k === 'log') {
      out.push(`${p.nhan} ${count}`); chup(p.ln, `Line ${p.ln}: prints ${count}. The handler still holds the snapshot of render 1.`, `Dòng ${p.ln}: in ra ${count}. Handler vẫn đang giữ ảnh chụp của render 1.`);
    } else {
      hen.push(p); chup(p.ln, `Line ${p.ln}: the timer keeps a function that was created in render 1. It will see count of render 1, whenever it runs.`, `Dòng ${p.ln}: bộ hẹn giờ giữ một hàm sinh ra ở render 1. Chạy lúc nào thì nó cũng thấy count của render 1.`);
    }
  }
  const n = hang.length;
  chup(null, n > 1 ? `The handler has finished. React now renders once for all ${n} updates. This is called batching.` : 'The handler has finished, so React starts the next render.', n > 1 ? `Handler đã chạy xong. Giờ React mới render, một lần cho cả ${n} cập nhật. Đây gọi là batching (gộp).` : 'Handler đã chạy xong nên React bắt đầu lần render kế tiếp.');

  lan = 2; pha = 'render'; jsx = null; let gt = 0; const ds = bai.phep.filter((p): p is Extract<Phep, { k: 'dat' }> => p.k === 'dat').map((p) => p.d(count));
  ds.forEach((x, i) => {
    dang = i; const vao = gt; gt = x.f(gt); hang = hang.map((v, j) => (j === i ? { ...v, vao, ra: gt } : v));
    if (x.laHam) chup(bai.dongState, `React calls Counter again. useState works through the queue: ${x.chu} gets ${vao} and gives ${gt}.`, `React gọi lại Counter. useState xử lý hàng đợi: ${x.chu} nhận ${vao}, cho ra ${gt}.`);
    else chup(bai.dongState, `React calls Counter again. useState works through the queue: replace ${vao} with ${gt}.`, `React gọi lại Counter. useState xử lý hàng đợi: thay ${vao} bằng ${gt}.`);
  });
  dang = -1; chupState.forEach((x) => { x.cu = true; }); chupState.push({ lan: 2, count: gt, cu: false }); hang = [];
  render(gt, false);
  for (const h of hen) {
    pha = 'handler'; out.push(`${h.than.nhan} ${count}`);
    chup(h.than.ln, `The timer fires. Its function belongs to render 1, so it prints ${count}, although the screen shows ${gt}. This is a stale closure.`, `Hết giờ. Hàm này thuộc render 1 nên nó in ra ${count}, dù màn hình đang hiện ${gt}. Đây gọi là stale closure (closure cũ).`);
  }
  pha = 'nghi';
  chup(null, `Done: one click, one new render, ${dom - 1} DOM change. The button shows ${gt}.`, `Xong: một lần bấm, một lần render mới, ${dom - 1} chỗ đổi trong DOM. Nút hiện số ${gt}.`);
  return anh;
}

const khung = (than: string[]) => ['function Counter() {', '  const [count, setCount] = useState(0);', "  console.log('render', count);", '  function handleClick() {', ...than.map((x) => `    ${x}`), '  }', '  return <button onClick={handleClick}>{count}</button>;', '}'].join('\n');
const bai = (ma: string, ten: Hai, than: string[], phep: Phep[], chon: number[]): BaiReact => ({ ma, ten, src: khung(than), dongState: 2, dongLog: 3, dongHandler: 4, dongTra: 6 + than.length, phep, chon });
const gia = (ln: number, f: (c: number) => number): Phep => ({ k: 'dat', d: (c) => ({ ln, chu: String(f(c)), f: () => f(c), laHam: false }) });
const ham = (ln: number, chu: string, f: (c: number) => number): Phep => ({ k: 'dat', d: () => ({ ln, chu, f, laHam: true }) });
const IN = "console.log('handler', count);";

export const BAI_REACT: readonly BaiReact[] = [
  bai('snapshot', ['Set a value three times', 'Đặt giá trị ba lần'], ['setCount(count + 1);', 'setCount(count + 1);', 'setCount(count + 1);', IN], [gia(5, (c) => c + 1), gia(6, (c) => c + 1), gia(7, (c) => c + 1), { k: 'log', ln: 8, nhan: 'handler' }], [0, 1, 2, 3]),
  bai('updater', ['Pass a function three times', 'Truyền hàm ba lần'], ['setCount(c => c + 1);', 'setCount(c => c + 1);', 'setCount(c => c + 1);', IN], [ham(5, 'c => c + 1', (c) => c + 1), ham(6, 'c => c + 1', (c) => c + 1), ham(7, 'c => c + 1', (c) => c + 1), { k: 'log', ln: 8, nhan: 'handler' }], [0, 1, 2, 3]),
  bai('mixed', ['Mix values and functions', 'Trộn giá trị và hàm'], ['setCount(count + 5);', 'setCount(c => c * 2);', 'setCount(count + 1);', 'setCount(c => c + 10);'], [gia(5, (c) => c + 5), ham(6, 'c => c * 2', (c) => c * 2), gia(7, (c) => c + 1), ham(8, 'c => c + 10', (c) => c + 10)], [1, 10, 11, 21]),
  bai('timer', ['Read count in a timer', 'Đọc count trong hẹn giờ'], ['setCount(count + 1);', 'setTimeout(() => {', "  console.log('timer', count);", '}, 1000);'], [gia(5, (c) => c + 1), { k: 'hen', ln: 6, than: { ln: 7, nhan: 'timer' } }], [0, 1]),
];
