/**
 * Lõi mô phỏng SQL: JOIN và GROUP BY từng dòng, và cách tìm một dòng bằng Seq Scan hay Index Scan. Thuần hàm.
 *
 * Kết quả JOIN/GROUP BY và các bản EXPLAIN bên dưới là output THẬT của PostgreSQL 14.19 (23/12/2026, cụm tạm trên máy, bảng `orders`
 * 1.000.000 dòng, không chạy song song); `sql.test.ts` đòi mô phỏng ra đúng các kết quả đó. Cách ghép từng cặp ở đây là cách HIỂU phép
 * nối; máy chủ thật có thể dùng hash join hoặc merge join và cho cùng kết quả.
 */
export type Hai = readonly [en: string, vi: string];
export type O = string | number | null;
export interface Bang { ten: string; cot: string[]; dong: O[][] }

export const KHACH: Bang = { ten: 'customers', cot: ['id', 'name'], dong: [[1, 'An'], [2, 'Bình'], [3, 'Chi']] };
export const DON: Bang = { ten: 'orders', cot: ['id', 'customer_id', 'total'], dong: [[101, 1, 300], [102, 1, 500], [103, 2, 200], [104, null, 150]] };
export const TRA: Bang = { ten: 'payments', cot: ['id', 'order_id', 'amount'], dong: [[9001, 101, 100], [9002, 101, 200], [9003, 102, 500]] };

export type KieuNoi = 'inner' | 'left';
export type CapBang = 'khach-don' | 'don-tra';
export interface BaiNoi { trai: Bang; phai: Bang; khoaTrai: number; khoaPhai: number; cotRa: string[]; ra: (t: O[], p: O[] | null) => O[]; sql: (k: KieuNoi) => string }
export const BAI_NOI: Record<CapBang, BaiNoi> = {
  'khach-don': {
    trai: KHACH, phai: DON, khoaTrai: 0, khoaPhai: 1, cotRa: ['name', 'order id', 'total'], ra: (t, p) => [t[1], p ? p[0] : null, p ? p[2] : null],
    sql: (k) => `SELECT c.name, o.id, o.total\nFROM customers c\n${k === 'left' ? 'LEFT JOIN' : 'JOIN'} orders o\n  ON o.customer_id = c.id;`,
  },
  'don-tra': {
    trai: { ten: 'orders', cot: ['id', 'total'], dong: DON.dong.slice(0, 2).map((r) => [r[0], r[2]]) }, phai: TRA, khoaTrai: 0, khoaPhai: 1, cotRa: ['order id', 'total', 'amount'], ra: (t, p) => [t[0], t[1], p ? p[2] : null],
    sql: (k) => `SELECT o.id, o.total, p.amount\nFROM orders o\n${k === 'left' ? 'LEFT JOIN' : 'JOIN'} payments p\n  ON p.order_id = o.id\nWHERE o.customer_id = 1;`,
  },
};

export interface AnhNoi { t: number | null; p: number | null; khop: 'co' | 'khong' | 'null' | null; ra: O[][]; tu: Array<[number, number | null]>; ev: Hai; het: boolean }
export function ghep(b: BaiNoi, kieu: KieuNoi): AnhNoi[] {
  const anh: AnhNoi[] = []; const ra: O[][] = []; const tu: AnhNoi['tu'] = [];
  const chup = (t: number | null, p: number | null, khop: AnhNoi['khop'], en: string, vi: string, het = false) => anh.push({ t, p, khop, ra: ra.map((r) => [...r]), tu: [...tu], ev: [en, vi], het });
  const kp = b.phai.cot[b.khoaPhai];
  chup(null, null, null, `Take each row of ${b.trai.ten} and compare it with every row of ${b.phai.ten}.`, `Lấy từng dòng của ${b.trai.ten} rồi so với mọi dòng của ${b.phai.ten}.`);
  b.trai.dong.forEach((t, i) => {
    let so = 0; const v = t[b.khoaTrai];
    b.phai.dong.forEach((p, j) => {
      const w = p[b.khoaPhai];
      if (w === null) { chup(i, j, 'null', `NULL = ${v} is not true (it is NULL), so this pair is dropped. An order without a customer never matches anyone.`, `NULL = ${v} không phải là đúng (kết quả là NULL) nên cặp này bị bỏ. Đơn không có khách thì không bao giờ khớp ai.`); return; }
      if (w !== v) { chup(i, j, 'khong', `${kp} = ${w}, not ${v}. No match.`, `${kp} = ${w}, khác ${v}. Không khớp.`); return; }
      so++; ra.push(b.ra(t, p)); tu.push([i, j]);
      chup(i, j, 'co', so === 1 ? `${w} = ${v}: match. One combined row goes to the result.` : `Another match for the same left row, so it is copied again. That is match number ${so}.`, so === 1 ? `${w} = ${v}: khớp. Một dòng ghép đi vào kết quả.` : `Lại khớp với cùng dòng bên trái nên dòng đó được chép thêm lần nữa. Đây là lần khớp thứ ${so}.`);
    });
    if (!so) {
      if (kieu === 'left') { ra.push(b.ra(t, null)); tu.push([i, null]); chup(i, null, null, 'No match at all. LEFT JOIN keeps the left row and fills the right side with NULL.', 'Không khớp dòng nào. LEFT JOIN vẫn giữ dòng bên trái và điền NULL cho phần bên phải.'); } else chup(i, null, null, 'No match at all. INNER JOIN drops this row from the result.', 'Không khớp dòng nào. INNER JOIN bỏ dòng này khỏi kết quả.');
    }
  });
  const nhan = b.phai === TRA;
  const tong = nhan ? ra.reduce((s, r) => s + Number(r[1]), 0) : 0; const that = nhan ? b.trai.dong.reduce((s, r) => s + Number(r[1]), 0) : 0;
  chup(null, null, null, nhan ? `Order 101 appears twice because it has two payments. SUM(o.total) over this result gives ${tong}, but the orders are worth ${that}.` : `Done: ${ra.length} rows. An has two orders, so An appears twice.`,
    nhan ? `Đơn 101 xuất hiện hai lần vì có hai lần trả tiền. SUM(o.total) trên kết quả này ra ${tong}, trong khi các đơn chỉ trị giá ${that}.` : `Xong: ${ra.length} dòng. An có hai đơn nên An xuất hiện hai lần.`, true);
  return anh;
}

export interface Nhom { ten: string; dong: O[][]; dem: number; demId: number; tong: number | null }
export interface AnhNhom { i: number | null; nhom: Nhom[]; ev: Hai; het: boolean }
export const SQL_NHOM = 'SELECT c.name, count(*), count(o.id), sum(o.total)\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name;';
/** GROUP BY trên kết quả LEFT JOIN ở trên. */
export function gom(): { vao: O[][]; anh: AnhNhom[] } {
  const a = ghep(BAI_NOI['khach-don'], 'left'); const vao = a[a.length - 1].ra; const nhom: Nhom[] = []; const anh: AnhNhom[] = [];
  const chup = (i: number | null, en: string, vi: string, het = false) => anh.push({ i, nhom: nhom.map((n) => ({ ...n, dong: [...n.dong] })), ev: [en, vi], het });
  chup(null, 'GROUP BY reads the joined rows one by one and puts each into the box of its customer.', 'GROUP BY đọc từng dòng đã ghép và bỏ vào ngăn của khách hàng đó.');
  vao.forEach((d, i) => {
    let n = nhom.find((x) => x.ten === d[0]); const moi = !n;
    if (!n) { n = { ten: String(d[0]), dong: [], dem: 0, demId: 0, tong: null }; nhom.push(n); }
    n.dong.push(d); n.dem++; if (d[1] !== null) n.demId++; if (d[2] !== null) n.tong = (n.tong ?? 0) + Number(d[2]);
    if (d[1] === null) chup(i, `${n.ten} has only the NULL row from LEFT JOIN. count(*) counts the row: 1. count(o.id) skips NULL: 0. The sum of nothing is NULL.`, `${n.ten} chỉ có dòng NULL do LEFT JOIN thêm vào. count(*) vẫn đếm dòng đó: 1. count(o.id) bỏ qua NULL: 0. sum không có gì để cộng nên là NULL.`);
    else chup(i, moi ? `First row for ${n.ten}: open a new group.` : `${n.ten} already has a group: the count goes up and ${d[2]} is added to the sum.`, moi ? `Dòng đầu tiên của ${n.ten}: mở một nhóm mới.` : `${n.ten} đã có nhóm: số đếm tăng, cộng thêm ${d[2]} vào tổng.`);
  });
  chup(null, `Each group becomes ONE row: ${vao.length} rows in, ${nhom.length} rows out.`, `Mỗi nhóm thành MỘT dòng: vào ${vao.length} dòng, ra ${nhom.length} dòng.`, true);
  return { vao, anh };
}

// ─── Seq Scan và Index Scan ──────────────────────────────────────
export type KieuQuet = 'seq' | 'limit' | 'index' | 'rong';
export const DONG_MOI_TRANG = 4; export const SO_TRANG = 12; export const TIM = 42;
/** 48 mã đơn nằm rải trong 12 trang theo một thứ tự cố định: bản thân bảng không xếp theo id, nên quét tuần tự không biết dừng ở đâu. */
export const TRANG: number[][] = (() => { const n = DONG_MOI_TRANG * SO_TRANG; const ds = Array.from({ length: n }, (_, i) => ((i * 29 + 6) % n) + 1); return Array.from({ length: SO_TRANG }, (_, t) => ds.slice(t * DONG_MOI_TRANG, (t + 1) * DONG_MOI_TRANG)); })();
/** Cây B-tree ba tầng thu nhỏ: gốc 3 nhánh, mỗi nút giữa 4 lá, mỗi lá 4 khoá xếp tăng dần kèm địa chỉ (trang, vị trí). */
export interface La { khoa: number[]; tro: Array<[number, number]> }
export const CAY: { nhanh: { tu: number; la: La[] }[] } = (() => {
  const cho = new Map<number, [number, number]>(); TRANG.forEach((t, i) => t.forEach((id, j) => cho.set(id, [i, j])));
  return { nhanh: [0, 1, 2].map((n) => ({ tu: n * 16 + 1, la: [0, 1, 2, 3].map((l) => { const khoa = [1, 2, 3, 4].map((k) => n * 16 + l * 4 + k); return { khoa, tro: khoa.map((k) => cho.get(k)!) }; }) })) };
})();

export interface AnhQuet { doc: number[]; trang: number | null; thay: Array<[number, number]>; cay: 'goc' | 'nhanh' | 'la' | null; nhanh: number | null; la: number | null; daDoc: number; ev: Hai; het: boolean }
export function quet(kieu: KieuQuet): AnhQuet[] {
  const anh: AnhQuet[] = []; const doc: number[] = []; const thay: Array<[number, number]> = []; let cay: AnhQuet['cay'] = null; let nhanh: number | null = null; let la: number | null = null; let trangCay = 0;
  const chup = (trang: number | null, en: string, vi: string, het = false) => anh.push({ doc: [...doc], trang, thay: thay.map((x) => [...x] as [number, number]), cay, nhanh, la, daDoc: doc.length + trangCay, ev: [en, vi], het });
  if (kieu === 'index') {
    chup(null, `The index is a B-tree sorted by id. Start at the root and look for ${TIM}.`, `Chỉ mục là một cây B-tree xếp theo id. Bắt đầu từ gốc và tìm ${TIM}.`);
    const n = CAY.nhanh.findIndex((x, i) => TIM >= x.tu && (i === 2 || TIM < CAY.nhanh[i + 1].tu)); const l = CAY.nhanh[n].la.findIndex((x) => x.khoa.includes(TIM)); const vt = CAY.nhanh[n].la[l].khoa.indexOf(TIM); const [t, o] = CAY.nhanh[n].la[l].tro[vt];
    cay = 'goc'; trangCay = 1; chup(null, `Root page: ${TIM} is at least ${CAY.nhanh[n].tu}, so follow branch ${n + 1}.`, `Trang gốc: ${TIM} không nhỏ hơn ${CAY.nhanh[n].tu} nên đi theo nhánh ${n + 1}.`);
    cay = 'nhanh'; nhanh = n; trangCay = 2; chup(null, `Inner page: ${TIM} falls between ${CAY.nhanh[n].la[l].khoa[0]} and ${CAY.nhanh[n].la[l].khoa[3]}. Go to that leaf.`, `Trang giữa: ${TIM} nằm giữa ${CAY.nhanh[n].la[l].khoa[0]} và ${CAY.nhanh[n].la[l].khoa[3]}. Đi tới lá đó.`);
    cay = 'la'; la = l; trangCay = 3; chup(null, `Leaf page: key ${TIM} points to table page ${t}, row ${o + 1}.`, `Trang lá: khoá ${TIM} trỏ tới trang ${t} của bảng, dòng ${o + 1}.`);
    doc.push(t); thay.push([t, o]); chup(t, 'Read only that table page and take the row. 4 pages in total.', 'Chỉ đọc đúng trang đó của bảng rồi lấy dòng. Tổng cộng 4 trang.', true);
    return anh;
  }
  const hop = kieu === 'rong' ? (id: number) => id > 5 : (id: number) => id === TIM;
  chup(null, kieu === 'rong' ? 'The index on id exists, but this query wants most of the table. PostgreSQL chooses to read the table straight through.' : 'No index is used: read the table page by page and test every row.', kieu === 'rong' ? 'Chỉ mục trên id có sẵn, nhưng truy vấn này cần phần lớn bảng. PostgreSQL chọn đọc thẳng cả bảng.' : 'Không dùng chỉ mục: đọc bảng từng trang và thử từng dòng.');
  for (let t = 0; t < SO_TRANG; t++) {
    doc.push(t); const o = TRANG[t].map((id, j) => (hop(id) ? j : -1)).filter((j) => j >= 0); o.forEach((j) => thay.push([t, j]));
    if (kieu === 'limit' && o.length) { chup(t, `Page ${t}: found ${TIM}. LIMIT 1 is satisfied, so the scan stops here.`, `Trang ${t}: thấy ${TIM}. Đã đủ LIMIT 1 nên dừng quét tại đây.`, true); return anh; }
    if (kieu === 'rong') chup(t, `Page ${t}: ${o.length} of 4 rows match.`, `Trang ${t}: ${o.length} trên 4 dòng khớp.`);
    else if (o.length) chup(t, `Page ${t}: found ${TIM}. But a scan cannot know there is no other match, so it must go on to the end.`, `Trang ${t}: thấy ${TIM}. Nhưng lượt quét không biết còn dòng nào khớp nữa hay không, nên vẫn phải đọc tới hết.`);
    else chup(t, thay.length ? `Page ${t}: no match. The row was already found, yet every page still has to be read.` : `Page ${t}: no match, keep going.`, thay.length ? `Trang ${t}: không khớp. Đã thấy dòng cần tìm từ trước mà vẫn phải đọc mọi trang.` : `Trang ${t}: không khớp, đọc tiếp.`);
  }
  chup(null, `All ${SO_TRANG} pages were read.`, `Đã đọc cả ${SO_TRANG} trang.`, true);
  return anh;
}

/** Output thật, chép nguyên. `nhin` = chữ nên nhìn. */
export const EXPLAIN: Record<KieuQuet, { sql: string; ra: string; nhin: string[]; y: Hai }> = {
  seq: {
    sql: 'SELECT * FROM orders WHERE id = 424242;', nhin: ['Rows Removed by Filter', 'Buffers', 'Execution Time'],
    ra: 'Seq Scan on orders  (cost=0.00..22810.00 rows=1 width=53) (actual time=13.787..32.668 rows=1 loops=1)\n  Filter: (id = 424242)\n  Rows Removed by Filter: 999999\n  Buffers: shared hit=10310\nPlanning Time: 0.030 ms\nExecution Time: 32.678 ms',
    y: ['The row was found after 13.8 ms, but the scan ran on to 32.7 ms: it read all 10,310 pages and threw away 999,999 rows.', 'Dòng cần tìm được thấy sau 13,8 ms nhưng lượt quét chạy tới 32,7 ms: đọc đủ 10.310 trang và bỏ đi 999.999 dòng.'],
  },
  limit: {
    sql: 'SELECT * FROM orders WHERE id = 424242 LIMIT 1;', nhin: ['Rows Removed by Filter', 'Buffers', 'Execution Time'],
    ra: 'Limit  (cost=0.00..22810.00 rows=1 width=53) (actual time=13.868..13.869 rows=1 loops=1)\n  Buffers: shared hit=4374\n  ->  Seq Scan on orders  (cost=0.00..22810.00 rows=1 width=53) (actual time=13.867..13.867 rows=1 loops=1)\n        Filter: (id = 424242)\n        Rows Removed by Filter: 424241\n        Buffers: shared hit=4374\nPlanning Time: 0.032 ms\nExecution Time: 13.875 ms',
    y: ['LIMIT 1 lets the scan stop at the first match: 4,374 pages instead of 10,310. A row near the end would still cost almost the whole table.', 'LIMIT 1 cho phép dừng ở dòng khớp đầu tiên: 4.374 trang thay vì 10.310. Dòng nằm gần cuối thì vẫn tốn gần cả bảng.'],
  },
  index: {
    sql: 'CREATE INDEX orders_id_idx ON orders (id);\nSELECT * FROM orders WHERE id = 424242;', nhin: ['Index Scan', 'Buffers', 'Execution Time'],
    ra: 'Index Scan using orders_id_idx on orders  (cost=0.42..8.44 rows=1 width=53) (actual time=0.002..0.003 rows=1 loops=1)\n  Index Cond: (id = 424242)\n  Buffers: shared hit=4\nPlanning Time: 0.012 ms\nExecution Time: 0.006 ms',
    y: ['4 pages: root, inner, leaf, then the table page. A tree over a million rows is still only three levels deep.', '4 trang: gốc, giữa, lá, rồi trang của bảng. Cây trên một triệu dòng vẫn chỉ cao ba tầng.'],
  },
  rong: {
    sql: 'SELECT * FROM orders WHERE id > 100000;', nhin: ['Seq Scan', 'rows=900000', 'Buffers'],
    ra: 'Seq Scan on orders  (cost=0.00..22810.00 rows=900091 width=53) (actual time=0.012..45.549 rows=900000 loops=1)\n  Filter: (id > 100000)\n  Rows Removed by Filter: 100000\n  Buffers: shared hit=10310\nPlanning Time: 0.040 ms\nExecution Time: 64.149 ms',
    y: ['The index exists, yet the planner picks Seq Scan: 90% of the rows are needed, so going through the index would only add work.', 'Chỉ mục có sẵn mà bộ lập kế hoạch vẫn chọn Seq Scan: cần tới 90% số dòng nên đi qua chỉ mục chỉ thêm việc.'],
  },
};
