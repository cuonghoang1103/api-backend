/**
 * Lõi mô phỏng useEffect: component Room nối vào một phòng chat. Bốn việc giống nhau (hiện A, đổi giao diện, đổi sang B, gỡ), năm cách viết effect.
 * Thuần hàm: `chayEffect(bai)` ⇒ dãy ảnh chụp. `effect.test.ts` chạy chính `src` bằng React thật trong jsdom và đòi console giống hệt.
 */
import type { Hai } from './js';

export type PhaE = 'nghi' | 'render' | 'commit' | 'paint' | 'cleanup' | 'setup';
export interface Prop { id: string; theme: string }
export interface BaiEffect { ma: string; ten: Hai; phu: 'id' | 'rong' | 'khong'; don: boolean; nghiem: boolean; src: string; chon: number[] }
export interface SoPhu { cu: string | null; moi: string; chay: boolean }
export interface AnhE { ln: number | null; pha: PhaE; viec: number; prop: Prop | null; so: SoPhu | null; man: Prop | null; mo: string[]; noi: number; out: string[]; ev: Hai }

/** Bốn việc cha làm với Room; null = gỡ. */
export const VIEC: readonly { p: Prop | null; ten: Hai }[] = [
  { p: { id: 'A', theme: 'light' }, ten: ['Show room A', 'Hiện phòng A'] },
  { p: { id: 'A', theme: 'dark' }, ten: ['Change the theme', 'Đổi giao diện'] },
  { p: { id: 'B', theme: 'dark' }, ten: ['Switch to room B', 'Sang phòng B'] },
  { p: null, ten: ['Close the chat', 'Đóng khung chat'] },
];
const MANG = { id: '[id]', rong: '[]', khong: '' } as const;
export const dongCua = (b: BaiEffect) => { const l = b.src.split('\n'); const tim = (r: RegExp) => l.findIndex((x) => r.test(x)) + 1; return { log: tim(/'render'/), noi: tim(/'connect'/), don: tim(/'disconnect'/), phu: tim(/^ {2}\}(?:, \[.*\])?\);$/), tra: tim(/return </) }; };

export function chayEffect(b: BaiEffect): AnhE[] {
  const D = dongCua(b); const anh: AnhE[] = []; const out: string[] = []; let viec = 0; let pha: PhaE = 'nghi'; let prop: Prop | null = null; let so: SoPhu | null = null; let man: Prop | null = null; let mo: string[] = []; let noi = 0;
  let phuCu: string | null = null; let donCu: string | null = null; // id mà cleanup đang giữ đã "chụp" lại
  const chup = (ln: number | null, en: string, vi: string) => { anh.push({ ln, pha, viec, prop, so, man, mo: [...mo], noi, out: [...out], ev: [en, vi] }); };
  const mang = (p: Prop) => (b.phu === 'id' ? `['${p.id}']` : b.phu === 'rong' ? '[]' : '');
  const setup = (p: Prop, en = '', vi = '') => { pha = 'setup'; noi++; mo = [...mo, p.id]; donCu = p.id; out.push(`connect ${p.id}`); chup(D.noi, `Setup: the effect runs and connects to room ${p.id}.${en}`, `Setup: effect chạy và nối vào phòng ${p.id}.${vi}`); };
  const don = (en: string, vi: string) => { pha = 'cleanup'; const id = donCu!; mo = mo.filter((x, i) => i !== mo.lastIndexOf(id)); donCu = null; out.push(`disconnect ${id}`); chup(D.don, `Cleanup: ${en} It was made when id was ${id}, so it disconnects ${id}.`, `Cleanup: ${vi} Hàm này sinh ra lúc id là ${id} nên nó ngắt phòng ${id}.`); };

  chup(null, 'Room is not on the page yet. The box “Open connections” is the world outside React.', 'Room chưa có trên trang. Ô “Kết nối đang mở” là thế giới bên ngoài React.');
  VIEC.forEach((v, k) => {
    viec = k; const dau = k === 0; so = null;
    if (!v.p) {
      pha = 'commit'; const cu = man!; man = null; prop = null; chup(null, `The parent removes Room. React takes <p>${cu.id}</p> out of the DOM.`, `Component cha gỡ Room. React bỏ <p>${cu.id}</p> khỏi DOM.`);
      if (b.don) don('the component is gone, so React calls the last cleanup.', 'component đã bị gỡ nên React gọi hàm cleanup cuối cùng.');
      pha = 'nghi';
      const con = mo.join(', ');
      if (con) chup(null, `Room is gone but ${mo.length === 1 ? 'a connection is' : `${mo.length} connections are`} still open: ${con}. This is a leak. The effect needs to return a cleanup function.`, `Room đã gỡ mà vẫn còn ${mo.length} kết nối mở: ${con}. Đây là rò rỉ. Effect phải trả về một hàm cleanup.`);
      else chup(null, `Done. connect ran ${noi} time${noi === 1 ? '' : 's'} and nothing is left open.`, `Xong. connect chạy ${noi} lần và không còn kết nối nào mở.`);
      return;
    }
    const p = v.p; prop = p; pha = 'render'; out.push(`render ${p.id}`);
    chup(D.log, dau ? 'React calls Room for the first time. The effect does not run during render.' : `New props, so React calls Room again: id = ${p.id}, theme = ${p.theme}.`, dau ? 'React gọi Room lần đầu. Effect không chạy trong lúc render.' : `Prop mới nên React gọi lại Room: id = ${p.id}, theme = ${p.theme}.`);
    if (b.nghiem) { out.push(`render ${p.id}`); chup(D.log, 'Strict Mode calls Room a second time on purpose, to catch components that are not pure. Only in development.', 'Strict Mode cố ý gọi Room thêm một lần để lộ component không thuần. Chỉ có lúc phát triển.'); }
    const moi = mang(p); const chay = dau || b.phu === 'khong' || (b.phu === 'id' && moi !== phuCu); so = { cu: phuCu, moi, chay };
    if (dau) chup(D.phu, 'First display: there is nothing to compare with, so this effect will run.', 'Lần hiện đầu: chưa có gì để so nên effect này sẽ chạy.');
    else if (b.phu === 'khong') chup(D.phu, 'There is no dependency array, so the effect runs after every render.', 'Không có mảng dependency nên effect chạy sau mọi lần render.');
    else if (b.phu === 'rong') chup(D.phu, 'The array is empty, so nothing in it can change. The effect is skipped.', 'Mảng rỗng nên không có gì để đổi. Effect bị bỏ qua.');
    else chup(D.phu, chay ? `React compares ${phuCu} with ${moi}. id changed, so the effect will run again.` : `React compares ${phuCu} with ${moi}. Same value, so the effect is skipped. theme is not in the list and does not matter.`, chay ? `React so ${phuCu} với ${moi}. id đã đổi nên effect sẽ chạy lại.` : `React so ${phuCu} với ${moi}. Giống nhau nên effect bị bỏ qua. theme không nằm trong mảng nên không ảnh hưởng.`);
    phuCu = moi;
    pha = 'commit'; const cu = man; man = p;
    chup(null, !cu ? `Commit: React adds <p>${p.id}</p> to the DOM.` : cu.id !== p.id ? `Commit: the text in the DOM becomes ${p.id}.` : `Commit: only the class changes, to ${p.theme}.`, !cu ? `Commit: React thêm <p>${p.id}</p> vào DOM.` : cu.id !== p.id ? `Commit: chữ trong DOM thành ${p.id}.` : `Commit: chỉ class đổi thành ${p.theme}.`);
    pha = 'paint'; chup(null, chay ? 'Paint: the user already sees the page. Effects normally run after this.' : 'Paint: the page is up to date. No effect to run this time.', chay ? 'Paint: người dùng đã thấy trang. Bình thường effect chạy sau bước này.' : 'Paint: trang đã mới. Lần này không có effect nào phải chạy.');
    if (chay) {
      if (!dau && b.don) don('before the new setup, React calls the cleanup from last time.', 'trước khi setup lại, React gọi hàm cleanup của lần trước.');
      setup(p, !dau && !b.don ? ` Nobody closed the old one, so ${mo.length + 1} are open now.` : '', !dau && !b.don ? ` Không ai đóng kết nối cũ nên giờ có ${mo.length + 1} cái đang mở.` : '');
      if (dau && b.nghiem) { don('Strict Mode checks at once that your cleanup undoes your setup.', 'Strict Mode kiểm ngay xem cleanup có trả lại đúng những gì setup đã làm.'); setup(p, ' Same result as one setup: the cleanup is correct.', ' Kết quả như chỉ setup một lần: cleanup viết đúng.'); }
    } else if (b.phu === 'rong' && mo[0] !== p.id) chup(D.phu, `The screen shows room ${p.id} but the connection is still to ${mo[0]}. The effect reads id, so id must be in the array.`, `Màn hình hiện phòng ${p.id} mà kết nối vẫn là ${mo[0]}. Effect có đọc id nên id phải nằm trong mảng.`);
    pha = 'nghi';
  });
  return anh;
}

const bai = (ma: string, ten: Hai, phu: BaiEffect['phu'], chon: number[], don = true, nghiem = false): BaiEffect => ({
  ma, ten, phu, don, nghiem, chon,
  src: ['function Room({ id, theme }) {', "  console.log('render', id);", '  useEffect(() => {', "    console.log('connect', id);", ...(don ? ["    return () => console.log('disconnect', id);"] : []), `  }${MANG[phu] ? `, ${MANG[phu]}` : ''});`, '  return <p className={theme}>{id}</p>;', '}'].join('\n'),
});
export const BAI_EFFECT: readonly BaiEffect[] = [
  bai('deps', ['[id]', '[id]'], 'id', [1, 2, 3, 4]),
  bai('empty', ['[] empty array', '[] mảng rỗng'], 'rong', [1, 2, 3, 4]),
  bai('none', ['No array', 'Không có mảng'], 'khong', [1, 2, 3, 4]),
  bai('leak', ['No cleanup', 'Quên cleanup'], 'id', [1, 2, 3, 4], false),
  bai('strict', ['Strict Mode', 'Strict Mode'], 'id', [1, 2, 3, 4], true, true),
];
