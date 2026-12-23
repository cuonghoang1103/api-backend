/**
 * Lõi mô phỏng JavaScript: call stack, console, hàng microtask, hàng task. Thuần hàm: `chayJs(bai)` ⇒ dãy ảnh chụp trạng thái.
 *
 * Mỗi đoạn mã được viết kèm một bản "phép tính" (`Op`) để biết dòng nào đang chạy. `js.test.ts` chạy chính `src` bằng Node và đòi hai bên
 * in ra giống hệt nhau, nên bản phép tính không thể lệch với mã người học đang đọc.
 *
 * Luật: script chạy hết trước; call stack rỗng thì xả HẾT hàng microtask (kể cả cái mới sinh ra trong lúc xả), rồi lấy MỘT task; lặp lại.
 */
export type Hai = readonly [en: string, vi: string];
type Bien = Record<string, number | string>;
export type Op =
  | { k: 'log'; ln: number; v: string | ((b: Bien) => string) }
  | { k: 'goi'; ln: number; ham: string; doi: (b: Bien) => (number | string)[]; vao?: string }
  | { k: 'tra'; ln: number; v: (b: Bien) => number | string; chu: string }
  | { k: 'hen'; ln: number; ten: string; than: Op[] }
  | { k: 'then'; ln: number; ten: string; than: Op[]; ke?: { ln: number; ten: string; than: Op[] } }
  | { k: 'cho'; ln: number };
export interface BaiJs { ma: string; ten: Hai; src: string; ham: Record<string, { ts: string[]; than: Op[]; batDongBo?: boolean }>; chinh: Op[] }

export interface Khung { ten: string; ln: number; bien: Bien }
export interface Viec { ten: string; than: Op[]; bien: Bien; ln: number; ke?: { ln: number; ten: string; than: Op[] }; khung?: string }
export interface AnhJs { ln: number | null; stack: Khung[]; micro: string[]; task: string[]; out: string[]; pha: 'script' | 'micro' | 'task' | 'nghi'; ev: Hai }

export function chayJs(bai: BaiJs): AnhJs[] {
  const anh: AnhJs[] = []; const stack: Khung[] = []; const micro: Viec[] = []; const task: Viec[] = []; const out: string[] = []; let pha: AnhJs['pha'] = 'script';
  const chup = (ln: number | null, en: string, vi: string) => { anh.push({ ln, stack: stack.map((k) => ({ ...k, bien: { ...k.bien } })), micro: micro.map((v) => v.ten), task: task.map((v) => v.ten), out: [...out], pha, ev: [en, vi] }); };
  const dinh = () => stack[stack.length - 1];

  /** Chạy một dãy phép trong khung trên cùng. Gặp `await` thì phần còn lại thành một microtask và khung rời stack. */
  const chay = (ops: Op[], bien: Bien): number | string | undefined => {
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i]; if (dinh()) dinh().ln = o.ln;
      if (o.k === 'log') {
        const v = typeof o.v === 'string' ? o.v : o.v(bien);
        stack.push({ ten: 'console.log', ln: o.ln, bien: {} }); out.push(v);
        chup(o.ln, `Line ${o.ln}: console.log prints "${v}". It is a call too, so it sits on top of the stack while it runs.`, `Dòng ${o.ln}: console.log in ra "${v}". Đây cũng là một lời gọi hàm nên nó nằm trên đỉnh stack trong lúc chạy.`);
        stack.pop();
      } else if (o.k === 'goi') {
        const h = bai.ham[o.ham]; const doi = o.doi(bien); const b: Bien = Object.fromEntries(h.ts.map((t, k) => [t, doi[k]])); const goi = `${o.ham}(${doi.join(', ')})`;
        chup(o.ln, `Line ${o.ln}: about to call ${goi}. The current function pauses here.`, `Dòng ${o.ln}: sắp gọi ${goi}. Hàm hiện tại dừng lại ở đây.`);
        stack.push({ ten: goi, ln: h.than[0].ln, bien: b });
        chup(h.than[0].ln, `${goi} is pushed onto the stack. Only the function on top is running.`, `${goi} được đặt lên đỉnh stack. Chỉ hàm trên đỉnh mới đang chạy.`);
        const kq = chay(h.than, b); if (dinh()?.bien === b) stack.pop();
        if (o.vao !== undefined && kq !== undefined) { bien[o.vao] = kq; if (dinh()) dinh().bien = bien; }
        const con = dinh(); if (con) con.ln = o.ln;
        chup(o.ln, `Back on line ${o.ln}${o.vao && kq !== undefined ? `: ${o.vao} = ${kq}` : ''}. ${goi} has left the stack.`, `Trở lại dòng ${o.ln}${o.vao && kq !== undefined ? `: ${o.vao} = ${kq}` : ''}. ${goi} đã rời stack.`);
      } else if (o.k === 'tra') {
        const v = o.v(bien); chup(o.ln, `Line ${o.ln}: returns ${o.chu} = ${v}.`, `Dòng ${o.ln}: trả về ${o.chu} = ${v}.`); return v;
      } else if (o.k === 'hen') {
        task.push({ ten: o.ten, than: o.than, bien, ln: o.ln });
        chup(o.ln, `Line ${o.ln}: setTimeout only registers the callback. With 0 ms it is due almost at once, but it waits in the task queue.`, `Dòng ${o.ln}: setTimeout chỉ đăng ký callback. Hẹn 0 ms thì gần như tới hạn ngay, nhưng nó vẫn phải đợi trong hàng task.`);
      } else if (o.k === 'then') {
        micro.push({ ten: o.ten, than: o.than, bien, ln: o.ln, ke: o.ke });
        chup(o.ln, `Line ${o.ln}: the promise is already resolved, so its .then callback goes to the microtask queue. It does not run yet.`, `Dòng ${o.ln}: promise đã xong sẵn nên callback của .then vào hàng microtask. Nó chưa chạy ngay.`);
      } else {
        const k = dinh(); micro.push({ ten: `${k.ten}: ${'await'} …`, than: ops.slice(i + 1), bien, ln: o.ln, khung: k.ten });
        chup(o.ln, `Line ${o.ln}: await pauses ${k.ten}. Everything after it becomes a microtask, and the function leaves the stack.`, `Dòng ${o.ln}: await tạm dừng ${k.ten}. Phần phía sau trở thành một microtask, còn hàm rời stack.`);
        stack.pop(); return undefined;
      }
    }
    return undefined;
  };

  const lay = (v: Viec, loai: 'micro' | 'task') => {
    pha = loai; stack.push({ ten: v.khung ?? v.ten, ln: v.than[0]?.ln ?? v.ln, bien: v.bien });
    const ln = v.than[0]?.ln ?? v.ln;
    if (loai === 'micro') chup(ln, `The stack was empty, so the event loop takes the next microtask: ${v.ten}.`, `Stack đã rỗng nên event loop lấy microtask kế tiếp: ${v.ten}.`);
    else chup(ln, `No microtask is left, so the event loop takes ONE task: ${v.ten}.`, `Không còn microtask nào nên event loop lấy MỘT task: ${v.ten}.`);
    chay(v.than, v.bien); if (stack.length) stack.pop();
    if (v.ke) {
      micro.push({ ...v.ke, bien: v.bien });
      chup(v.ke.ln, `${v.ten} finished, so the next .then in the chain is queued as a new microtask.`, `${v.ten} xong nên .then kế tiếp trong chuỗi được xếp vào thành một microtask mới.`);
    }
  };

  stack.push({ ten: '(script)', ln: 1, bien: {} });
  chup(null, 'The whole script is the first job. Its frame is on the stack.', 'Cả đoạn script là công việc đầu tiên. Khung của nó đang nằm trên stack.');
  chay(bai.chinh, stack[0].bien); stack.pop();
  chup(null, micro.length || task.length ? 'The script has finished and the stack is empty. Now the event loop looks at the queues, microtasks first.' : 'The script has finished and the stack is empty.', micro.length || task.length ? 'Script đã chạy xong, stack rỗng. Giờ event loop nhìn tới các hàng đợi, microtask trước.' : 'Script đã chạy xong, stack rỗng.');
  for (let an = 0; (micro.length || task.length) && an < 200; an++) if (micro.length) lay(micro.shift()!, 'micro'); else lay(task.shift()!, 'task');
  pha = 'nghi';
  if (bai.chinh.some((o) => o.k === 'hen' || o.k === 'then') || Object.values(bai.ham).some((h) => h.batDongBo)) chup(null, 'Both queues are empty. The event loop waits for the next event.', 'Cả hai hàng đợi đều rỗng. Event loop chờ sự kiện kế tiếp.');
  return anh;
}

const log = (ln: number, v: Extract<Op, { k: 'log' }>['v']): Op => ({ k: 'log', ln, v });
export const BAI_JS: readonly BaiJs[] = [
  {
    ma: 'callstack', ten: ['Call stack', 'Call stack'],
    src: `function square(n) {\n  return n * n;\n}\nfunction sum(a, b) {\n  const x = square(a);\n  const y = square(b);\n  return x + y;\n}\nconsole.log('start');\nconst total = sum(2, 3);\nconsole.log(total);\nconsole.log('end');`,
    ham: {
      square: { ts: ['n'], than: [{ k: 'tra', ln: 2, v: (b) => Number(b.n) * Number(b.n), chu: 'n * n' }] },
      sum: { ts: ['a', 'b'], than: [{ k: 'goi', ln: 5, ham: 'square', doi: (b) => [b.a], vao: 'x' }, { k: 'goi', ln: 6, ham: 'square', doi: (b) => [b.b], vao: 'y' }, { k: 'tra', ln: 7, v: (b) => Number(b.x) + Number(b.y), chu: 'x + y' }] },
    },
    chinh: [log(9, 'start'), { k: 'goi', ln: 10, ham: 'sum', doi: () => [2, 3], vao: 'total' }, log(11, (b) => String(b.total)), log(12, 'end')],
  },
  {
    ma: 'loop', ten: ['setTimeout and Promise', 'setTimeout và Promise'],
    src: `console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');`,
    ham: {}, chinh: [log(1, 'A'), { k: 'hen', ln: 2, ten: 'timer: log B', than: [log(2, 'B')] }, { k: 'then', ln: 3, ten: 'then: log C', than: [log(3, 'C')] }, log(4, 'D')],
  },
  {
    ma: 'chain', ten: ['Microtasks between timers', 'Microtask chen giữa hai timer'],
    src: `setTimeout(() => {\n  console.log('timer 1');\n  Promise.resolve().then(() => console.log('micro'));\n}, 0);\nsetTimeout(() => console.log('timer 2'), 0);\nPromise.resolve()\n  .then(() => console.log('then 1'))\n  .then(() => console.log('then 2'));\nconsole.log('sync');`,
    ham: {}, chinh: [
      { k: 'hen', ln: 1, ten: 'timer 1', than: [log(2, 'timer 1'), { k: 'then', ln: 3, ten: 'then: log micro', than: [log(3, 'micro')] }] },
      { k: 'hen', ln: 5, ten: 'timer 2', than: [log(5, 'timer 2')] },
      { k: 'then', ln: 7, ten: 'then 1', than: [log(7, 'then 1')], ke: { ln: 8, ten: 'then 2', than: [log(8, 'then 2')] } },
      log(9, 'sync'),
    ],
  },
  {
    ma: 'async', ten: ['async / await', 'async / await'],
    src: `async function load() {\n  console.log('1');\n  await null;\n  console.log('2');\n}\nconsole.log('3');\nload();\nconsole.log('4');\nPromise.resolve().then(() => console.log('5'));`,
    ham: { load: { ts: [], batDongBo: true, than: [log(2, '1'), { k: 'cho', ln: 3 }, log(4, '2')] } },
    chinh: [log(6, '3'), { k: 'goi', ln: 7, ham: 'load', doi: () => [] }, log(8, '4'), { k: 'then', ln: 9, ten: 'then: log 5', than: [log(9, '5')] }],
  },
];

/** Các dòng in ra, xáo theo thứ tự cố định để câu đoán không lộ đáp án. */
export function xaoDoan(out: string[]): string[] {
  const s = [...out].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return s.join('|') === out.join('|') ? s.reverse() : s;
}
