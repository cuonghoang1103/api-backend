/**
 * Lõi mô phỏng TTL của Redis: khoá có hạn, hết hạn khác với bị xoá, SET làm mất hạn, giẫm đạp lúc hết hạn, và giá cũ lọt vào cache.
 * Các câu trả lời do lõi tự tính. `ttl.test.ts` so chúng với ttl-that.json, ghi từ Redis thật bằng scripts/lab-ttl-that.mts.
 */
import type { Hai } from './js';

export interface Khoa { k: string; v: string; het: number | null; goc: number | null }
export interface DongT { ai: string; chu: string; ra: string; loai: 'redis' | 'db' | 'gio' }
export interface AnhT { gio: number; dong: DongT[]; khoa: Khoa[]; db: { gia: string; dem: number } | null; cham: string | null; ev: Hai }
type Lenh = { k: 'set'; key: string; v: string; ex?: number; nx?: boolean; giu?: boolean } | { k: 'get' | 'ttl' | 'del'; key: string } | { k: 'dbsize' } | { k: 'append'; key: string; v: string };
export type BuocT = ({ ai?: string; ev: Hai }) & ({ lenh: Lenh } | { db: string; ra: string; gia?: string } | { cho: number; chu: Hai } | { don: Hai });
export interface BaiT { ma: string; ten: Hai; hoi: Hai; dap: Hai[]; dung: number; db?: string; mo: Hai; san?: Khoa[]; buoc: BuocT[]; ket: Hai; tot?: boolean }

const chuoi = (v: string) => `"${v}"`;
/** Câu lệnh đúng như gõ trong redis-cli. */
export function cauLenh(l: Lenh): string {
  if (l.k === 'dbsize') return 'DBSIZE'; if (l.k === 'append') return `APPEND ${l.key} ${chuoi(l.v)}`; if (l.k !== 'set') return `${l.k.toUpperCase()} ${l.key}`;
  return `SET ${l.key} ${chuoi(l.v)}${l.nx ? ' NX' : ''}${l.ex ? ` EX ${l.ex}` : ''}${l.giu ? ' KEEPTTL' : ''}`;
}
export function chayTtl(b: BaiT): AnhT[] {
  const anh: AnhT[] = []; const dong: DongT[] = []; let gio = 0; const kho = new Map<string, Khoa>((b.san ?? []).map((x) => [x.k, { ...x }])); const db = b.db ? { gia: b.db, dem: 0 } : null;
  const het = (x: Khoa) => x.het !== null && x.het <= gio;
  /** Mọi lệnh đụng tới khoá đều xem hạn trước: quá hạn thì xoá luôn rồi coi như không có. */
  const lay = (k: string) => { const x = kho.get(k); if (x && het(x)) { kho.delete(k); return undefined; } return x; };
  const lam = (l: Lenh): string => {
    if (l.k === 'dbsize') return `(integer) ${kho.size}`; const x = lay(l.key);
    if (l.k === 'get') return x ? chuoi(x.v) : '(nil)'; if (l.k === 'ttl') return `(integer) ${!x ? -2 : x.het === null ? -1 : Math.round(x.het - gio)}`; if (l.k === 'del') { kho.delete(l.key); return `(integer) ${x ? 1 : 0}`; }
    if (l.k === 'append') { const v = (x?.v ?? '') + l.v; kho.set(l.key, { k: l.key, v, het: x?.het ?? null, goc: x?.goc ?? null }); return `(integer) ${v.length}`; }
    if (l.k !== 'set') return ''; if (l.nx && x) return '(nil)';
    kho.delete(l.key); kho.set(l.key, { k: l.key, v: l.v, het: l.ex ? gio + l.ex : l.giu ? x?.het ?? null : null, goc: l.ex ?? (l.giu ? x?.goc ?? null : null) }); return 'OK';
  };
  const chup = (ev: Hai, cham: string | null = null) => anh.push({ gio, dong: dong.map((x) => ({ ...x })), khoa: [...kho.values()].map((x) => ({ ...x })), db: db && { ...db }, cham, ev });
  chup(b.mo);
  for (const x of b.buoc) {
    if ('cho' in x) { gio += x.cho; dong.push({ ai: '', chu: `${x.chu[0]}|||${x.chu[1]}`, ra: '', loai: 'gio' }); chup(x.ev); continue; }
    if ('don' in x) { for (const [k, v] of [...kho]) if (het(v)) kho.delete(k); dong.push({ ai: '', chu: `${x.don[0]}|||${x.don[1]}`, ra: '', loai: 'gio' }); chup(x.ev); continue; }
    if ('db' in x) { if (x.gia) db!.gia = x.gia; else db!.dem += 1; dong.push({ ai: x.ai ?? '', chu: x.db, ra: x.ra, loai: 'db' }); chup(x.ev); continue; }
    const ra = lam(x.lenh); dong.push({ ai: x.ai ?? '', chu: cauLenh(x.lenh), ra, loai: 'redis' }); chup(x.ev, 'key' in x.lenh ? x.lenh.key : null);
  }
  anh.push({ ...anh[anh.length - 1], cham: null, ev: b.ket }); return anh;
}

const HOI_DB = 'SELECT … FROM posts'; const trang = (v: string, ai: string, ev: Hai): BuocT => ({ ai, lenh: { k: 'set', key: 'home', v, ex: 5 }, ev });
const CACHE_SAN: Khoa[] = [{ k: 'home', v: 'page v1', het: 5, goc: 5 }];
const HET_HAN: BuocT = { cho: 5, chu: ['5 seconds later', '5 giây sau'], ev: ['The time of the key is up. In this very moment three requests are on their way.', 'Khoá hết hạn. Đúng lúc này có ba request đang tới.'] };
const TRUOT = (ai: string, ev: Hai): BuocT => ({ ai, lenh: { k: 'get', key: 'home' }, ev });
export const BAI_TTL: readonly BaiT[] = [
  {
    ma: 'expire', ten: ['Expired is not deleted', 'Hết hạn chưa phải là bị xoá'], hoi: ['Two of three keys were given 5 seconds. The 5 seconds are over, and nobody has asked for them since. What does DBSIZE say?', 'Trong ba khoá có hai khoá chỉ được sống 5 giây. Đã hết 5 giây, từ đó chưa ai hỏi tới chúng. DBSIZE trả lời bao nhiêu?'], dap: [['1', '1'], ['3', '3']], dung: 1,
    mo: ['Picture these three keys among 200,000 others. Redis has a cleaner that runs ten times a second, but each time it only takes a small sample.', 'Hãy hình dung ba khoá này nằm giữa 200.000 khoá khác. Redis có người dọn chạy mười lần mỗi giây, nhưng mỗi lần chỉ bốc một nhúm nhỏ.'],
    buoc: [
      { lenh: { k: 'set', key: 'cart:1', v: 'book', ex: 5 }, ev: ['EX 5: this key may live for five seconds.', 'EX 5: khoá này được sống năm giây.'] },
      { lenh: { k: 'set', key: 'cart:2', v: 'pen', ex: 5 }, ev: ['A second one with the same time.', 'Thêm một khoá nữa, cùng thời hạn.'] },
      { lenh: { k: 'set', key: 'user:7', v: 'Lan' }, ev: ['No EX here, so this key stays until somebody deletes it.', 'Không có EX, nên khoá này ở lại tới khi có người xoá.'] },
      { cho: 5, chu: ['5 seconds later', '5 giây sau'], ev: ['The time is up. No bell rings: Redis has only written down when each key ends.', 'Hết giờ. Không có chuông nào reo cả: Redis chỉ ghi lại giờ hết hạn của từng khoá.'] },
      { lenh: { k: 'dbsize' }, ev: ['3. Both carts are expired, but they still take up memory.', '3. Hai giỏ hàng đã hết hạn, nhưng vẫn đang chiếm bộ nhớ.'] },
      { lenh: { k: 'get', key: 'cart:1' }, ev: ['Now somebody asks. Redis looks at the clock first, deletes the key, and answers: nothing here. You never get an expired value.', 'Giờ có người hỏi tới. Redis xem đồng hồ trước, xoá khoá đi, rồi trả lời: không có gì. Bạn không bao giờ nhận được giá trị đã hết hạn.'] },
      { lenh: { k: 'dbsize' }, ev: ['One less. cart:2 is still lying there, because nobody asked for it.', 'Bớt một. cart:2 vẫn nằm đó, vì chưa ai hỏi tới nó.'] },
      { don: ['the cleaner finds cart:2', 'người dọn bốc trúng cart:2'], ev: ['Some time later the cleaner draws cart:2 and removes it.', 'Một lúc sau, người dọn bốc trúng cart:2 và bỏ nó đi.'] },
      { lenh: { k: 'dbsize' }, ev: ['Only user:7 is left.', 'Chỉ còn user:7.'] },
    ],
    ket: ['A key ends in two steps: at its time it can no longer be read, and some time after that its memory is free. So a memory graph that stays flat for some seconds after many keys expired is nothing to worry about.', 'Một khoá kết thúc qua hai bước: tới giờ thì không đọc được nữa, và một lúc sau bộ nhớ mới được trả lại. Vì vậy biểu đồ bộ nhớ đứng yên vài giây sau khi hàng loạt khoá hết hạn thì không có gì đáng lo.'],
  },
  {
    ma: 'keep', ten: ['SET takes the time away', 'SET làm mất thời hạn'], hoi: ['A session has 30 minutes to live. The program saves it again with a plain SET. What does TTL answer after that?', 'Một phiên đăng nhập được sống 30 phút. Chương trình lưu lại nó bằng một lệnh SET trơn. Sau đó TTL trả lời gì?'], dap: [['1800, it starts again', '1800, đếm lại từ đầu'], ['1798, it goes on', '1798, đếm tiếp'], ['-1, no limit', '-1, không còn hạn']], dung: 2,
    mo: ['Lan logs in. Her session should disappear after 30 minutes.', 'Lan đăng nhập. Phiên của Lan phải tự mất sau 30 phút.'],
    buoc: [
      { lenh: { k: 'set', key: 'session:lan', v: 'cart=0', ex: 1800 }, ev: ['Saved with 1800 seconds.', 'Lưu kèm 1800 giây.'] },
      { lenh: { k: 'ttl', key: 'session:lan' }, ev: ['TTL tells how many seconds are left.', 'TTL cho biết còn bao nhiêu giây.'] },
      { cho: 2, chu: ['2 seconds later', '2 giây sau'], ev: ['Lan puts something into the cart.', 'Lan bỏ một món vào giỏ.'] },
      { lenh: { k: 'set', key: 'session:lan', v: 'cart=1' }, ev: ['A plain SET builds a new key in place of the old one. The value is right, but the time limit is gone.', 'SET trơn dựng một khoá mới vào chỗ khoá cũ. Giá trị thì đúng, nhưng thời hạn đã mất.'] },
      { lenh: { k: 'ttl', key: 'session:lan' }, ev: ['−1 means: this key lives for ever. Do this for every visitor and the memory fills up, without any error.', '−1 nghĩa là: khoá này sống mãi. Cứ làm vậy với mọi người ghé trang thì bộ nhớ đầy dần, mà không có lỗi nào.'] },
      { lenh: { k: 'set', key: 'session:lan', v: 'cart=1', ex: 1800 }, ev: ['First cure: say the time again. That also starts it from the beginning, which is what you want for a session in use.', 'Cách chữa thứ nhất: ghi lại thời hạn. Như vậy cũng là đếm lại từ đầu, đúng thứ bạn cần cho một phiên đang được dùng.'] },
      { cho: 2, chu: ['2 seconds later', '2 giây sau'], ev: ['Two more seconds pass.', 'Thêm hai giây trôi qua.'] },
      { lenh: { k: 'set', key: 'session:lan', v: 'cart=2', giu: true }, ev: ['Second cure: KEEPTTL. New value, old time limit.', 'Cách chữa thứ hai: KEEPTTL. Giá trị mới, thời hạn cũ.'] },
      { lenh: { k: 'ttl', key: 'session:lan' }, ev: ['1798: the clock simply went on.', '1798: đồng hồ cứ thế chạy tiếp.'] },
      { lenh: { k: 'append', key: 'session:lan', v: ';gift' }, ev: ['APPEND changes the key where it stands. Commands like this one (INCR, HSET, LPUSH…) do not touch the time.', 'APPEND sửa ngay trên khoá đang có. Những lệnh như vậy (INCR, HSET, LPUSH…) không đụng tới thời hạn.'] },
      { lenh: { k: 'ttl', key: 'session:lan' }, ev: ['Still 1798.', 'Vẫn là 1798.'] },
    ],
    ket: ['Remember it like this: whoever replaces the key throws the time away, whoever changes it keeps the time. After every SET ask yourself whether EX or KEEPTTL belongs there.', 'Nhớ thế này: thay cả khoá thì mất thời hạn, sửa trên khoá thì giữ. Sau mỗi lệnh SET, hãy tự hỏi ở đó có cần EX hay KEEPTTL không.'],
  },
  {
    ma: 'stampede', ten: ['Everybody misses at once', 'Cùng trượt một lúc'], db: 'page v2', san: CACHE_SAN, hoi: ['The home page is cached for 5 seconds. It expires, and in that moment three requests arrive. How often is the database asked?', 'Trang chủ được cache 5 giây. Nó hết hạn, và đúng lúc đó có ba request tới. Cơ sở dữ liệu bị hỏi mấy lần?'], dap: [['once', 'một lần'], ['three times', 'ba lần']], dung: 1,
    mo: ['The usual pattern: look into the cache, and if nothing is there, ask the database and fill the cache.', 'Cách làm quen thuộc: xem trong cache trước, không có thì hỏi cơ sở dữ liệu rồi ghi vào cache.'],
    buoc: [
      TRUOT('R1', ['While the key lives, the cache answers. The database has nothing to do.', 'Khoá còn sống thì cache trả lời. Cơ sở dữ liệu không phải làm gì.']), HET_HAN,
      TRUOT('R1', ['R1 finds nothing and decides to ask the database.', 'R1 không thấy gì, quyết định hỏi cơ sở dữ liệu.']), TRUOT('R2', ['R2 comes a millisecond later. The cache is still empty, because R1 has no answer yet.', 'R2 tới sau một phần nghìn giây. Cache vẫn trống, vì R1 chưa có câu trả lời.']), TRUOT('R3', ['The same for R3.', 'R3 cũng vậy.']),
      { ai: 'R1', db: HOI_DB, ra: 'page v2', ev: ['R1 asks the database. This query is slow, that is why it was cached in the first place.', 'R1 hỏi cơ sở dữ liệu. Truy vấn này chậm, nên ngay từ đầu người ta mới cache nó.'] },
      { ai: 'R2', db: HOI_DB, ra: 'page v2', ev: ['R2 asks the same question again.', 'R2 hỏi lại đúng câu đó.'] }, { ai: 'R3', db: HOI_DB, ra: 'page v2', ev: ['And R3 too. Three times the work for one and the same answer.', 'R3 cũng hỏi. Làm ba lần cho cùng một câu trả lời.'] },
      trang('page v2', 'R1', ['R1 fills the cache.', 'R1 ghi vào cache.']), trang('page v2', 'R2', ['R2 writes the same again.', 'R2 ghi lại y như vậy.']), trang('page v2', 'R3', ['And so does R3.', 'R3 cũng thế.']),
    ],
    ket: ['With three requests you do not notice it. With 40,000 a second the database gets all of them at once, and in the next five seconds it is quiet again. The next tab lets only one through.', 'Ba request thì bạn chẳng thấy gì. Với 40.000 request mỗi giây, cơ sở dữ liệu nhận tất cả cùng một lúc, rồi năm giây sau lại im lặng. Thẻ kế tiếp chỉ cho một người đi qua.'],
  },
  {
    ma: 'lock', ten: ['One goes, the others wait', 'Một người đi, người khác chờ'], db: 'page v2', san: CACHE_SAN, tot: true, hoi: ['The same three requests, but whoever finds nothing first tries SET … NX. How often is the database asked now?', 'Vẫn ba request đó, nhưng ai không thấy gì thì thử SET … NX trước. Giờ cơ sở dữ liệu bị hỏi mấy lần?'], dap: [['once', 'một lần'], ['three times', 'ba lần']], dung: 0,
    mo: ['NX means: only if this key does not exist yet. So of many who try, exactly one gets OK.', 'NX nghĩa là: chỉ ghi khi khoá này chưa có. Vì vậy trong nhiều người cùng thử, đúng một người nhận được OK.'],
    buoc: [
      HET_HAN, TRUOT('R1', ['R1 finds nothing.', 'R1 không thấy gì.']), TRUOT('R2', ['R2 finds nothing.', 'R2 không thấy gì.']), TRUOT('R3', ['R3 finds nothing.', 'R3 không thấy gì.']),
      { ai: 'R1', lenh: { k: 'set', key: 'lock:home', v: 'R1', nx: true, ex: 10 }, ev: ['R1 is first and gets OK. The lock has a time limit too: should R1 crash, it opens by itself after 10 seconds.', 'R1 tới trước nên nhận được OK. Cái khoá cửa này cũng có thời hạn: lỡ R1 chết giữa chừng thì sau 10 giây nó tự mở.'] },
      { ai: 'R2', lenh: { k: 'set', key: 'lock:home', v: 'R2', nx: true, ex: 10 }, ev: ['R2 gets nil: somebody is already on the way. It waits a moment instead of asking the database.', 'R2 nhận nil: đã có người đi rồi. Nó chờ một chút, không hỏi cơ sở dữ liệu.'] },
      { ai: 'R3', lenh: { k: 'set', key: 'lock:home', v: 'R3', nx: true, ex: 10 }, ev: ['R3 waits as well.', 'R3 cũng chờ.'] },
      { ai: 'R1', db: HOI_DB, ra: 'page v2', ev: ['One single query.', 'Đúng một truy vấn.'] }, trang('page v2', 'R1', ['R1 fills the cache …', 'R1 ghi vào cache …']),
      { ai: 'R1', lenh: { k: 'del', key: 'lock:home' }, ev: ['… and opens the lock. In real code R1 first checks that the lock is still its own.', '… rồi mở khoá cửa. Trong mã thật, R1 phải xem khoá đó có còn là của mình không rồi mới xoá.'] },
      TRUOT('R2', ['R2 looks again: the page is there.', 'R2 xem lại: trang đã có.']), TRUOT('R3', ['And R3 too.', 'R3 cũng vậy.']),
    ],
    ket: ['One query instead of three. The price: R2 and R3 had to wait. If even that is too long, let them have the old page while one request fetches the new one.', 'Một truy vấn thay vì ba. Cái giá: R2 và R3 phải chờ. Nếu chừng đó vẫn quá lâu, hãy đưa trang cũ cho họ trong lúc một request đi lấy trang mới.'],
  },
  {
    ma: 'race', ten: ['The old price comes back', 'Giá cũ quay lại'], db: '129', hoi: ['The price drops from 129 to 99. The program updates the database first and then deletes the cache, the right order. A slow reader is on its way at the same time. What do the next customers see?', 'Giá giảm từ 129 xuống 99. Chương trình sửa cơ sở dữ liệu trước rồi mới xoá cache, đúng thứ tự. Cùng lúc đó có một người đọc chậm đang trên đường. Khách kế tiếp thấy giá nào?'], dap: [['99', '99'], ['129', '129']], dung: 1,
    mo: ['R wants to read the price, W is about to change it. The cache is empty at the moment.', 'R muốn đọc giá, W sắp đổi giá. Lúc này cache đang trống.'],
    buoc: [
      { ai: 'R', lenh: { k: 'get', key: 'price:42' }, ev: ['Nothing in the cache.', 'Trong cache không có gì.'] },
      { ai: 'R', db: 'SELECT price … id = 42', ra: '129', ev: ['R reads 129. That is correct at this moment. Then R gets stuck for a while: a slow network, a busy machine.', 'R đọc được 129. Ngay lúc này thì đúng. Rồi R bị kẹt lại một lúc: mạng chậm, máy đang bận.'] },
      { ai: 'W', db: 'UPDATE … SET price = 99', ra: 'UPDATE 1', gia: '99', ev: ['W changes the price in the database.', 'W đổi giá trong cơ sở dữ liệu.'] },
      { ai: 'W', lenh: { k: 'del', key: 'price:42' }, ev: ['W deletes the cache. The answer is 0: there was nothing to delete. W did everything right.', 'W xoá cache. Trả lời là 0: chẳng có gì để xoá. W đã làm đúng hết.'] },
      { ai: 'R', lenh: { k: 'set', key: 'price:42', v: '129', ex: 300 }, ev: ['Only now does R go on and write what it had read long ago: 129.', 'Tới giờ R mới chạy tiếp, và ghi thứ nó đọc được từ lâu: 129.'] },
      { ai: 'S', lenh: { k: 'get', key: 'price:42' }, ev: ['The next customer S gets the old price from the cache. The database has said 99 for a while.', 'Khách kế tiếp S nhận giá cũ từ cache. Còn cơ sở dữ liệu thì đã ghi 99 từ lúc nãy.'] },
    ],
    ket: ['This is rare, but it happens. EX 300 saves you: after five minutes at the latest, the wrong price is gone. That is why a cache always gets a time limit, even if you delete it yourself.', 'Chuyện này hiếm, nhưng có xảy ra. EX 300 cứu bạn: chậm nhất sau năm phút, giá sai sẽ mất. Vì vậy cache lúc nào cũng nên có thời hạn, kể cả khi bạn tự tay xoá nó.'],
  },
];
