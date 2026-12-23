/**
 * Lõi mô phỏng MVCC và khoá dòng của PostgreSQL. Hai phiên A và B gõ lệnh vào cùng một bảng; lõi giữ từng PHIÊN BẢN của dòng (ctid, xmin, xmax),
 * tính ai thấy bản nào từ ảnh chụp của giao dịch, ai phải chờ ai, và phát hiện vòng chờ. `mvcc.test.ts` chạy đúng những lệnh này trên PostgreSQL thật
 * (nếu máy có) và so kết quả, ctid, xmin, xmax sau từng lệnh.
 */
import type { Hai } from './js';

export type Phien = 'A' | 'B';
/** khoa: xmax chỉ là dấu giữ khoá (FOR UPDATE), chưa phải dấu "đã bị thay". */
export interface Ban { o: number; id: string; so: number; xmin: number; xmax: number; khoa: boolean }
export interface Dong { p: Phien; sql: string; ra: string[]; loai: 'ok' | 'cho' | 'loi' }
export interface AnhM {
  p: Phien; dong: Dong[]; ban: Ban[]; bat: number[]; thay: Record<Phien, number[]>; cho: { p: Phien; doi: Phien; id: string }[]; chay: Record<Phien, boolean>; giaoDich: Record<Phien, number | null>;
  ket: Record<number, 'chay' | 'xong' | 'huy'>; ev: Hai; het: number;
}
type Muc = 'rc' | 'rr';
type Viec = { k: 'mo'; muc: Muc } | { k: 'doc'; id: string } | { k: 'khoa'; id: string } | { k: 'sua'; id: string; f: (cu: number) => number } | { k: 'xong' } | { k: 'don' };
export interface Buoc { p: Phien; sql: string; viec: Viec; ev: Hai; /** Lời khi lệnh phải chờ, và khi được đi tiếp. */ choEv?: Hai; tiepEv?: Hai }
export interface BaiM { ma: string; ten: Hai; hoi: Hai; dap: Hai[]; dung: number; dau: [string, number][]; mo: Hai; buoc: Buoc[]; ket: Hai; tot?: boolean }

export const XID0 = 740;
interface Gd { xid: number | null; mo: boolean; muc: Muc; anh: Set<number> | null; huy: boolean }
type Cho = { viec: Viec; xid: number; dong: Dong; b: Buoc };

export function chayMvcc(bai: BaiM): AnhM[] {
  const anh: AnhM[] = []; const dong: Dong[] = []; let xidSau = XID0 + 1; let het = 0;
  let ban: Ban[] = bai.dau.map(([id, so], i) => ({ o: i + 1, id, so, xmin: XID0, xmax: 0, khoa: false }));
  const so = new Map<number, 'chay' | 'xong' | 'huy'>([[XID0, 'xong']]); const trong: Gd = { xid: null, mo: false, muc: 'rc', anh: null, huy: false };
  const gd: Record<Phien, Gd> = { A: { ...trong }, B: { ...trong } }; const cho = new Map<Phien, Cho>();
  const kia = (p: Phien): Phien => (p === 'A' ? 'B' : 'A'); const xongHet = () => new Set([...so].filter(([, v]) => v === 'xong').map(([x]) => x));
  const chu = (xid: number): Phien | null => (['A', 'B'] as const).find((p) => gd[p].xid === xid) ?? null;
  const layXid = (p: Phien) => { if (gd[p].xid === null) { gd[p].xid = xidSau++; so.set(gd[p].xid!, 'chay'); } return gd[p].xid!; };
  /** READ COMMITTED: ảnh mới cho mỗi lệnh. REPEATABLE READ: một ảnh, chụp ở lệnh đầu tiên. */
  const anhCua = (p: Phien) => { const g = gd[p]; if (g.mo && g.muc === 'rr') return (g.anh ??= xongHet()); return xongHet(); };
  const thayDuoc = (b: Ban, p: Phien, a: Set<number>) => { const toi = gd[p].xid; const co = (x: number) => x === toi || a.has(x); return co(b.xmin) && !(b.xmax && !b.khoa && co(b.xmax)); };
  const nhin = (p: Phien) => { const g = gd[p]; if (g.huy) return []; const a = g.mo && g.muc === 'rr' && g.anh ? g.anh : xongHet(); return ban.filter((b) => thayDuoc(b, p, a)).map((b) => b.o); };
  const chup = (p: Phien, ev: Hai, bat: number[] = []) => anh.push({
    p, dong: dong.map((x) => ({ ...x, ra: [...x.ra] })), ban: ban.map((b) => ({ ...b })), bat, thay: { A: nhin('A'), B: nhin('B') }, het,
    cho: [...cho].filter(([, c]) => so.get(c.xid) === 'chay').map(([q, c]) => ({ p: q, doi: chu(c.xid)!, id: (c.viec as { id: string }).id })), chay: { A: gd.A.mo, B: gd.B.mo }, giaoDich: { A: gd.A.xid, B: gd.B.xid }, ket: Object.fromEntries(so), ev,
  });
  const ketThuc = (p: Phien, r: 'xong' | 'huy') => { const g = gd[p]; if (g.xid !== null) so.set(g.xid, r); gd[p] = { ...trong }; };

  /** Trả về null nếu phải chờ (đã ghi vào `cho`), ngược lại các ô vừa đụng tới. */
  const lam = (p: Phien, viec: Viec, d: Dong, b: Buoc, docLai = false): number[] | null => {
    const g = gd[p];
    if (viec.k === 'mo') { gd[p] = { ...trong, mo: true, muc: viec.muc }; d.ra = ['BEGIN']; return []; }
    if (viec.k === 'xong') { const hong = g.huy; ketThuc(p, hong ? 'huy' : 'xong'); d.ra = [hong ? 'ROLLBACK' : 'COMMIT']; if (hong) d.loai = 'loi'; return []; }
    if (viec.k === 'don') {
      const giu = (['A', 'B'] as const).map((q) => gd[q]).filter((x) => x.mo && x.anh).map((x) => x.anh!); const chet = ban.filter((x) => x.xmax && !x.khoa && so.get(x.xmax) === 'xong');
      const bo = chet.filter((x) => giu.every((a) => a.has(x.xmax))); ban = ban.filter((x) => !bo.includes(x)); het += bo.length;
      d.ra = [`tuples: ${bo.length} removed, ${ban.length} remain, ${chet.length - bo.length} are dead but not yet removable`]; return [];
    }
    if (viec.k === 'doc') { const a = anhCua(p); const r = ban.find((x) => x.id === viec.id && thayDuoc(x, p, a))!; d.ra = [String(r.so)]; return [r.o]; }
    // Sửa hoặc khoá: tìm bản mà ảnh chụp thấy, rồi đi theo dây tới bản mới nhất.
    const a = anhCua(p); if (viec.k === 'sua') layXid(p);
    const r = [...ban].reverse().find((x) => x.id === viec.id && so.get(x.xmin) !== 'huy' && (thayDuoc(x, p, a) || so.get(x.xmin) === 'xong'))!;
    if (r.xmax && r.xmax !== g.xid && so.get(r.xmax) === 'chay') { cho.set(p, { viec, xid: r.xmax, dong: d, b }); d.loai = 'cho'; return null; }
    const toi = layXid(p); d.loai = 'ok';
    if (viec.k === 'khoa') { r.xmax = toi; r.khoa = true; d.ra = [String(r.so)]; return [r.o]; }
    const minhKhoa = docLai || (r.khoa && r.xmax === toi); // sau khi chờ, PostgreSQL khoá bản mới nhất rồi mới sửa ⇒ bản mới mang dấu khoá của chính nó
    r.xmax = toi; r.khoa = false;
    const moi: Ban = { o: Math.max(...ban.map((x) => x.o), 0) + 1, id: r.id, so: viec.f(r.so), xmin: toi, xmax: minhKhoa ? toi : 0, khoa: minhKhoa };
    ban = [...ban, moi]; d.ra = ['UPDATE 1']; return [r.o, moi.o];
  };
  const thaRa = (xid: number) => { for (const [p, c] of [...cho]) if (c.xid === xid) { cho.delete(p); const o = lam(p, c.viec, c.dong, c.b, so.get(xid) === 'xong'); if (o) { if (!gd[p].mo) ketThuc(p, 'xong'); chup(p, c.b.tiepEv ?? c.b.ev, o); } } };

  chup('A', bai.mo);
  for (const b of bai.buoc) {
    const { p } = b; const d: Dong = { p, sql: b.sql, ra: [], loai: 'ok' }; dong.push(d); const xidCu = gd[p].xid; const o = lam(p, b.viec, d, b);
    if (o === null) {
      chup(p, b.choEv ?? b.ev);
      const doi = cho.get(kia(p));
      if (doi && doi.xid === gd[p].xid) { // vòng chờ: bên xếp hàng trước hết một giây trước, nó phát hiện và bị huỷ
        const nan = kia(p); const x = gd[nan].xid!; doi.dong.loai = 'loi'; doi.dong.ra = ['ERROR:  deadlock detected']; cho.delete(nan); so.set(x, 'huy'); gd[nan].huy = true;
        chup(nan, doi.b.tiepEv!); thaRa(x);
      }
      continue;
    }
    if (!gd[p].mo && b.viec.k !== 'xong') ketThuc(p, 'xong');
    chup(p, b.ev, o); if (b.viec.k === 'xong' && xidCu !== null) thaRa(xidCu);
  }
  const cuoi = anh[anh.length - 1]; anh.push({ ...cuoi, bat: [], ev: bai.ket }); return anh;
}

const SUA = (id: string, chu: string) => `UPDATE accounts SET balance = ${chu} WHERE id = '${id}';`; const DOC = (id = 'Lan') => `SELECT balance FROM accounts WHERE id = '${id}';`; const KHOA = "SELECT balance FROM accounts WHERE id = 'Lan' FOR UPDATE;";
const tru = (n: number) => (cu: number) => cu - n; const dat = (n: number) => () => n; const xong = { k: 'xong' } as const; const mo = { k: 'mo', muc: 'rc' } as const;
export const BAI_MVCC: readonly BaiM[] = [
  {
    ma: 'read', ten: ['One writes, one reads', 'Người ghi, người đọc'], dau: [['Lan', 100]], tot: true,
    hoi: ['Lan’s account has 100. Session A takes 10 away but has not committed yet. Session B reads the balance now. What happens?', 'Tài khoản của Lan có 100. Phiên A trừ 10 nhưng chưa commit. Đúng lúc đó phiên B đọc số dư. Chuyện gì xảy ra?'], dap: [['B reads 90', 'B đọc được 90'], ['B reads 100', 'B đọc được 100'], ['B has to wait', 'B phải chờ']], dung: 1,
    mo: ['One row, one version. xmin says which transaction wrote it. The letters on the right show who can see it.', 'Một dòng, một phiên bản. xmin cho biết giao dịch nào đã ghi nó. Hai chữ cái bên phải cho biết ai nhìn thấy nó.'],
    buoc: [
      { p: 'A', sql: 'BEGIN;', viec: mo, ev: ['Session A opens a transaction. Nothing has changed yet.', 'Phiên A mở giao dịch. Chưa có gì thay đổi.'] },
      { p: 'A', sql: SUA('Lan', 'balance - 10'), viec: { k: 'sua', id: 'Lan', f: tru(10) }, ev: ['PostgreSQL does not overwrite the row. It writes a second version, and puts a mark on the first one: replaced by 741. A sees the new one, B still sees the old one.', 'PostgreSQL không ghi đè lên dòng cũ. Nó viết thêm một phiên bản nữa, rồi đánh dấu lên bản đầu: bị 741 thay. A thấy bản mới, B vẫn thấy bản cũ.'] },
      { p: 'B', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['B gets 100 at once. It does not wait, and it does not see unfinished work.', 'B nhận ngay 100. Nó không phải chờ, và cũng không thấy việc đang làm dở.'] },
      { p: 'A', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['A reads its own change: 90. The same question, at the same moment, two correct answers.', 'A đọc được thay đổi của chính mình: 90. Cùng một câu hỏi, cùng một lúc, hai câu trả lời đều đúng.'] },
      { p: 'A', sql: 'COMMIT;', viec: xong, ev: ['Commit writes no row. Transaction 741 is simply marked as finished, and in that moment everyone may see its version.', 'Commit không ghi thêm dòng nào. Giao dịch 741 chỉ được đánh dấu là xong, và từ lúc đó ai cũng được thấy phiên bản của nó.'] },
      { p: 'B', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['Now B reads 90.', 'Giờ B đọc được 90.'] },
    ],
    ket: ['Readers and writers do not stand in each other’s way. The price: the old version is still on the disk, and nobody can see it. That is a dead tuple.', 'Người đọc và người ghi không cản đường nhau. Cái giá: phiên bản cũ vẫn nằm trên đĩa mà không ai thấy nữa. Đó là dead tuple.'],
  },
  {
    ma: 'snapshot', ten: ['A snapshot that stays', 'Ảnh chụp giữ nguyên'], dau: [['Lan', 100]],
    hoi: ['B works in REPEATABLE READ and has read 100. Then A changes the balance to 90 and commits. B reads again, in the same transaction. What does it get?', 'B chạy ở mức REPEATABLE READ và đã đọc được 100. Sau đó A đổi số dư thành 90 rồi commit. B đọc lại, vẫn trong giao dịch đó. Nó nhận được gì?'], dap: [['90', '90'], ['100', '100'], ['an error', 'một lỗi']], dung: 1,
    mo: ['The same table. This time B is a long report that needs numbers which do not move.', 'Vẫn bảng đó. Lần này B là một báo cáo chạy lâu, cần những con số đứng yên.'],
    buoc: [
      { p: 'B', sql: 'BEGIN ISOLATION LEVEL REPEATABLE READ;', viec: { k: 'mo', muc: 'rr' }, ev: ['B asks for one snapshot for the whole transaction. It is taken at the first query, not here.', 'B xin một ảnh chụp dùng cho cả giao dịch. Ảnh được chụp ở truy vấn đầu tiên, chưa phải ở đây.'] },
      { p: 'B', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['The snapshot is taken now. B reads 100.', 'Ảnh được chụp lúc này. B đọc được 100.'] },
      { p: 'A', sql: SUA('Lan', 'balance - 10'), viec: { k: 'sua', id: 'Lan', f: tru(10) }, ev: ['A changes the row. Without BEGIN, every command commits by itself. For A the balance is 90.', 'A sửa dòng đó. Không có BEGIN thì mỗi lệnh tự commit. Với A, số dư đã là 90.'] },
      { p: 'B', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['B still reads 100. In its snapshot, 741 had not finished yet.', 'B vẫn đọc được 100. Trong ảnh chụp của nó, 741 chưa làm xong.'] },
      { p: 'A', sql: 'VACUUM VERBOSE accounts;', viec: { k: 'don' }, ev: ['A cleans up, but the old version has to stay: B may still ask for it. One open transaction stops the cleaning.', 'A dọn rác, nhưng bản cũ phải ở lại: B còn có thể hỏi tới. Một giao dịch mở lâu làm việc dọn dẹp dừng lại.'] },
      { p: 'B', sql: 'COMMIT;', viec: xong, ev: ['The report is done. B lets go of its snapshot and sees the present again.', 'Báo cáo xong. B buông ảnh chụp ra và lại thấy hiện tại.'] },
      { p: 'A', sql: 'VACUUM VERBOSE accounts;', viec: { k: 'don' }, ev: ['Now nobody needs the old version. VACUUM removes it, and its place can be used again.', 'Giờ không ai cần bản cũ nữa. VACUUM bỏ nó đi, chỗ trống dùng lại được.'] },
    ],
    ket: ['REPEATABLE READ gives a report one steady picture. Keep such transactions short: as long as one is open, dead versions pile up behind it.', 'REPEATABLE READ cho báo cáo một bức ảnh đứng yên. Hãy giữ những giao dịch như vậy thật ngắn: nó còn mở thì bản chết còn chất đống phía sau.'],
  },
  {
    ma: 'lost', ten: ['A lost update', 'Mất một lần ghi'], dau: [['Lan', 100]],
    hoi: ['Two requests read 100. One takes 10 away, the other 20, and each program works out the new number itself. What is left at the end?', 'Hai request cùng đọc được 100. Một bên trừ 10, một bên trừ 20, và chương trình của mỗi bên tự tính ra số mới. Cuối cùng còn bao nhiêu?'], dap: [['70', '70'], ['80', '80'], ['90', '90']], dung: 1,
    mo: ['100 − 10 − 20 should leave 70. Watch where the numbers come from.', '100 − 10 − 20 phải còn 70. Hãy để ý xem các con số lấy từ đâu ra.'],
    buoc: [
      { p: 'A', sql: 'BEGIN;', viec: mo, ev: ['Request A starts.', 'Request A bắt đầu.'] },
      { p: 'B', sql: 'BEGIN;', viec: mo, ev: ['Request B starts at almost the same time.', 'Request B bắt đầu gần như cùng lúc.'] },
      { p: 'A', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['A reads 100 and keeps this number in its own program.', 'A đọc được 100 và giữ con số này trong chương trình của mình.'] },
      { p: 'B', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['B reads 100 too. Until here, all is well.', 'B cũng đọc được 100. Tới đây vẫn ổn.'] },
      { p: 'A', sql: SUA('Lan', '100 - 10'), viec: { k: 'sua', id: 'Lan', f: dat(90) }, ev: ['A writes 90. The mark 741 on the old version is also a lock: whoever wants to change this row has to wait for 741.', 'A ghi 90. Dấu 741 trên bản cũ cũng là cái khoá: ai muốn sửa dòng này đều phải chờ 741.'] },
      { p: 'B', sql: SUA('Lan', '100 - 20'), viec: { k: 'sua', id: 'Lan', f: dat(80) }, ev: ['', ''], choEv: ['B wants to change the same row and has to wait. A writer does block a writer. Note the number in B’s command: it is already fixed, 100 − 20.', 'B muốn sửa đúng dòng đó nên phải chờ. Người ghi thì có chặn người ghi. Để ý con số trong lệnh của B: nó đã cố định rồi, 100 − 20.'], tiepEv: ['B may go on. It writes 80, worked out from the old 100. The 90 of A is replaced, and nobody says a word.', 'B được đi tiếp. Nó ghi 80, tính từ con số 100 cũ. Số 90 của A bị thay mất, mà không ai báo gì.'] },
      { p: 'A', sql: 'COMMIT;', viec: xong, ev: ['A commits: 90. For a short moment everything is right.', 'A commit: 90. Trong chốc lát, mọi thứ đều đúng.'] },
      { p: 'B', sql: 'COMMIT;', viec: xong, ev: ['B commits. Both programs report success.', 'B commit. Cả hai chương trình đều báo thành công.'] },
      { p: 'A', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['80 instead of 70. The 10 of A never happened.', '80 chứ không phải 70. Lần trừ 10 của A coi như chưa từng có.'] },
    ],
    ket: ['The lock worked. What went wrong is the number: it was read before the lock. If balance = balance - 20 stood in the command, the database would work it out from the newest version, and 70 would be left.', 'Khoá vẫn làm đúng việc của nó. Sai là ở con số: nó được đọc trước khi có khoá. Nếu trong lệnh ghi balance = balance - 20 thì cơ sở dữ liệu tính từ bản mới nhất, và còn đúng 70.'],
  },
  {
    ma: 'lock', ten: ['Lock first: FOR UPDATE', 'Khoá trước: FOR UPDATE'], dau: [['Lan', 100]], tot: true,
    hoi: ['The same two requests, but both read with FOR UPDATE. B has to wait. What does B read when it finally gets its turn?', 'Vẫn hai request đó, nhưng cả hai đọc bằng FOR UPDATE. B phải chờ. Khi tới lượt, B đọc được gì?'], dap: [['100', '100'], ['90', '90']], dung: 1,
    mo: ['Sometimes your program has to look at the number before it decides. Then take the lock while reading.', 'Có lúc chương trình phải xem con số rồi mới quyết định được. Khi đó hãy lấy khoá ngay lúc đọc.'],
    buoc: [
      { p: 'A', sql: 'BEGIN;', viec: mo, ev: ['Request A starts.', 'Request A bắt đầu.'] },
      { p: 'B', sql: 'BEGIN;', viec: mo, ev: ['Request B starts.', 'Request B bắt đầu.'] },
      { p: 'A', sql: KHOA, viec: { k: 'khoa', id: 'Lan' }, ev: ['A reads 100 and puts its lock on the row. No new version: xmax only says who holds the lock. B may still read this row the normal way.', 'A đọc được 100 và đặt khoá lên dòng. Không có bản mới nào: xmax chỉ cho biết ai đang giữ khoá. B vẫn đọc dòng này theo cách thường được.'] },
      { p: 'B', sql: KHOA, viec: { k: 'khoa', id: 'Lan' }, ev: ['', ''], choEv: ['B wants the same lock, so it waits here, before it has seen any number.', 'B muốn đúng cái khoá đó nên phải chờ ở đây, trước khi thấy con số nào.'], tiepEv: ['Now the lock belongs to B. PostgreSQL looks at the row again and hands B the newest version: 90, not 100.', 'Giờ khoá thuộc về B. PostgreSQL nhìn lại dòng đó và đưa cho B bản mới nhất: 90, không phải 100.'] },
      { p: 'A', sql: SUA('Lan', '100 - 10'), viec: { k: 'sua', id: 'Lan', f: dat(90) }, ev: ['A works out 90 and writes it.', 'A tính ra 90 rồi ghi.'] },
      { p: 'A', sql: 'COMMIT;', viec: xong, ev: ['A commits, and with that the lock is free.', 'A commit, và khoá được thả ra.'] },
      { p: 'B', sql: SUA('Lan', '90 - 20'), viec: { k: 'sua', id: 'Lan', f: dat(70) }, ev: ['B works out 90 − 20 from a fresh number.', 'B tính 90 − 20 từ con số mới.'] },
      { p: 'B', sql: 'COMMIT;', viec: xong, ev: ['B commits.', 'B commit.'] },
      { p: 'A', sql: DOC(), viec: { k: 'doc', id: 'Lan' }, ev: ['70. Nothing is lost.', '70. Không mất gì cả.'] },
    ],
    ket: ['The whole difference is the moment of waiting: before reading, not after. Keep the time between FOR UPDATE and COMMIT short, because everybody who wants this row waits that long.', 'Khác nhau chỉ ở lúc chờ: chờ trước khi đọc, không phải sau khi đọc. Hãy để khoảng từ FOR UPDATE tới COMMIT thật ngắn, vì ai cần dòng này cũng phải chờ chừng đó.'],
  },
  {
    ma: 'deadlock', ten: ['Deadlock', 'Deadlock'], dau: [['Lan', 100], ['Minh', 100]],
    hoi: ['Session A has locked Lan’s row and wants Minh’s. Session B has locked Minh’s row and wants Lan’s. How does it end?', 'Phiên A giữ khoá dòng Lan và muốn dòng Minh. Phiên B giữ khoá dòng Minh và muốn dòng Lan. Chuyện này kết thúc thế nào?'], dap: [['Both wait for ever', 'Cả hai chờ mãi'], ['One of them gets an error', 'Một bên nhận lỗi'], ['Both get an error', 'Cả hai nhận lỗi']], dung: 1,
    mo: ['Two rows this time: Lan and Minh, 100 each.', 'Lần này có hai dòng: Lan và Minh, mỗi người 100.'],
    buoc: [
      { p: 'A', sql: 'BEGIN;', viec: mo, ev: ['Session A starts a transfer from Lan to Minh.', 'Phiên A bắt đầu chuyển tiền từ Lan sang Minh.'] },
      { p: 'B', sql: 'BEGIN;', viec: mo, ev: ['Session B starts a transfer the other way round.', 'Phiên B bắt đầu chuyển theo chiều ngược lại.'] },
      { p: 'A', sql: SUA('Lan', 'balance - 10'), viec: { k: 'sua', id: 'Lan', f: tru(10) }, ev: ['A changes Lan’s row and now holds its lock.', 'A sửa dòng Lan và giờ giữ khoá của dòng đó.'] },
      { p: 'B', sql: SUA('Minh', 'balance - 20'), viec: { k: 'sua', id: 'Minh', f: tru(20) }, ev: ['B changes Minh’s row and holds that lock. So far nobody has waited.', 'B sửa dòng Minh và giữ khoá đó. Tới đây chưa ai phải chờ.'] },
      { p: 'A', sql: SUA('Minh', 'balance + 10'), viec: { k: 'sua', id: 'Minh', f: tru(-10) }, ev: ['', ''], choEv: ['A wants Minh’s row and waits for session B. That alone is normal.', 'A muốn dòng Minh nên chờ phiên B. Chỉ vậy thôi thì vẫn bình thường.'], tiepEv: ['Whoever has waited for one second checks whether the waiting goes round in a circle. A was first in the queue, so A finds the circle, and A is the one that is stopped.', 'Ai chờ đủ một giây thì tự kiểm tra xem việc chờ có đi thành vòng không. A xếp hàng trước nên A tìm ra vòng chờ, và chính A bị dừng lại.'] },
      { p: 'B', sql: SUA('Lan', 'balance + 20'), viec: { k: 'sua', id: 'Lan', f: tru(-20) }, ev: ['', ''], choEv: ['A moment later B wants Lan’s row and waits for session A. Now the circle is closed: neither of them can ever go on.', 'Ngay sau đó B muốn dòng Lan nên chờ phiên A. Vòng đã khép kín: không bên nào đi tiếp được nữa.'], tiepEv: ['The changes of A are thrown away, its lock is free, and B goes on: 100 + 20.', 'Các thay đổi của A bị bỏ, khoá của nó được thả, và B đi tiếp: 100 + 20.'] },
      { p: 'A', sql: 'COMMIT;', viec: xong, ev: ['A tries to commit, but the answer is ROLLBACK. Its transaction is gone as a whole, the first UPDATE too.', 'A thử commit, nhưng câu trả lời là ROLLBACK. Cả giao dịch của nó mất, kể cả lệnh UPDATE đầu tiên.'] },
      { p: 'B', sql: 'COMMIT;', viec: xong, ev: ['B commits. Lan has 120, Minh has 80. The program behind A has to try again.', 'B commit. Lan có 120, Minh có 80. Chương trình của A phải thử lại.'] },
    ],
    ket: ['The cure is an order: when everybody locks the smaller id first, B would have waited at its first command and no circle could close. Keep a retry as a second safety net.', 'Cách chữa là thứ tự: nếu ai cũng khoá id nhỏ trước thì B đã chờ ngay ở lệnh đầu tiên và không vòng nào khép lại được. Vẫn nên có bước thử lại làm lưới đỡ thứ hai.'],
  },
];
