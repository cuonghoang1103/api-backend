/**
 * Lõi mô phỏng Redux Toolkit đi một vòng: dispatch ⇒ middleware ⇒ reducer ⇒ store ⇒ useSelector ⇒ render.
 * Thuần hàm: `chayRedux(bai)` ⇒ dãy ảnh chụp. State ở đây là object JavaScript thật, "object mới / object cũ" so bằng === chứ không gõ tay.
 * `redux.test.ts` đòi console và chữ trên màn hình giống bản ghi chạy bằng Redux Toolkit + react-redux thật.
 */
import type { Hai } from './js';

export interface Tep { ten: string; src: string }
export type PhaX = 'nghi' | 'dispatch' | 'middleware' | 'reducer' | 'store' | 'selector' | 'render';
type State = { cart: { items: string[]; status?: string }; ui: { dark: boolean } };
export interface ChonX { ten: 'Badge' | 'Theme'; cu: string; moi: string | null; doi: boolean | null }
export interface AnhX { tep: string | null; ln: number | null; pha: PhaX; action: string | null; state: { cart: string; ui: string }; moi: { cart: boolean | null; ui: boolean | null }; chon: ChonX[]; man: { Badge: string; Theme: string }; out: string[]; ev: Hai }
export interface BaiRedux { ma: string; ten: Hai; hoi: Hai; dap: Hai[]; dung: number; tep: Tep[]; bam: 'Badge' | 'Theme' }

const CART: Tep = { ten: 'cartSlice.js', src: `const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    add(state, action) {
      state.items.push(action.payload);
    },
  },
});` };
const CART_TAI: Tep = { ten: 'cartSlice.js', src: `const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], status: 'idle' },
  reducers: {
    loading(state) { state.status = 'loading'; },
    loaded(state, action) {
      state.status = 'done';
      state.items = action.payload;
    },
  },
});` };
const UI: Tep = { ten: 'uiSlice.js', src: `const uiSlice = createSlice({
  name: 'ui',
  initialState: { dark: false },
  reducers: {
    toggle(state) { state.dark = !state.dark; },
  },
});` };
const STORE: Tep = { ten: 'store.js', src: `const store = configureStore({
  reducer: {
    cart: cartSlice.reducer,
    ui: uiSlice.reducer,
  },
});` };
const THEME: Tep = { ten: 'Theme.js', src: `function Theme() {
  const dark = useSelector(s => s.ui.dark);
  const dispatch = useDispatch();
  console.log('render Theme', dark);
  const toggle = () => dispatch(uiSlice.actions.toggle());
  return (
    <button onClick={toggle}>{dark ? 'dark' : 'light'}</button>
  );
}` };
const badge = (chon: string, n: string): Tep => ({ ten: 'Badge.js', src: `function Badge() {
  const ${chon};
  const dispatch = useDispatch();
  console.log('render Badge', ${n});
  const add = () => dispatch(cartSlice.actions.add('pen'));
  return <button onClick={add}>{${n}}</button>;
}` });
const BADGE_TAI: Tep = { ten: 'Badge.js', src: `function Badge() {
  const { status, items } = useSelector(s => s.cart);
  const dispatch = useDispatch();
  console.log('render Badge', status, items.length);
  const click = () => dispatch(load());
  return <button onClick={click}>{status} {items.length}</button>;
}` };
const THUNK: Tep = { ten: 'load.js', src: `const load = () => async (dispatch) => {
  dispatch(cartSlice.actions.loading());
  const items = await fakeApi();
  dispatch(cartSlice.actions.loaded(items));
};` };
const COMP: Hai[] = [['Only Badge', 'Chỉ Badge'], ['Only Theme', 'Chỉ Theme'], ['Both', 'Cả hai'], ['Neither', 'Không cái nào']];
export const BAI_REDUX: readonly BaiRedux[] = [
  { ma: 'loop', ten: ['One full loop', 'Đi trọn một vòng'], hoi: ['You click the Badge button once. Which component renders again?', 'Bấm nút Badge một lần. Component nào render lại?'], dap: COMP, dung: 0, bam: 'Badge', tep: [CART, UI, STORE, badge('n = useSelector(s => s.cart.items.length)', 'n'), THEME] },
  { ma: 'selector', ten: ['A selector that makes a new array', 'Selector tạo mảng mới'], hoi: ['You click the Theme button. The cart does not change. Which component renders again?', 'Bấm nút Theme. Giỏ hàng không đổi. Component nào render lại?'], dap: COMP, dung: 2, bam: 'Theme', tep: [CART, UI, STORE, badge("pens = useSelector(s => s.cart.items.filter(x => x === 'pen'))", 'pens.length'), THEME] },
  { ma: 'thunk', ten: ['Load data with a thunk', 'Tải dữ liệu bằng thunk'], hoi: ['You click the Badge button once to load data. How many times does Badge render again?', 'Bấm nút Badge một lần để tải dữ liệu. Badge render lại mấy lần?'], dap: [['0', '0'], ['1', '1'], ['2', '2'], ['3', '3']], dung: 2, bam: 'Badge', tep: [CART_TAI, UI, STORE, THUNK, BADGE_TAI, THEME] },
];

export function chayRedux(b: BaiRedux): AnhX[] {
  const anh: AnhX[] = []; const out: string[] = []; const tai = b.ma === 'thunk'; const loc = b.ma === 'selector';
  let S: State = { cart: tai ? { items: [], status: 'idle' } : { items: [] }, ui: { dark: false } };
  const chonB = (s: State): unknown => (tai ? s.cart : loc ? s.cart.items.filter((x) => x === 'pen') : s.cart.items.length);
  const chuB = (v: unknown) => (typeof v === 'number' ? String(v) : JSON.stringify(v).replace(/"/g, "'").replace(/'(\w+)':/g, '$1: ').replace(/,/g, ', '));
  const chuBadge = (s: State) => (tai ? `${s.cart.status} ${s.cart.items.length}` : String(s.cart.items.length));
  const chuC = (v: unknown) => (tai ? `{status: '${(v as State['cart']).status}', …}` : chuB(v));
  let giuB = chonB(S); let giuT = S.ui.dark;
  let pha: PhaX = 'nghi'; let action: string | null = null; let moi: AnhX['moi'] = { cart: null, ui: null }; const man = { Badge: chuBadge(S), Theme: 'light' };
  let chon: ChonX[] = []; const chon0 = () => { chon = [{ ten: 'Badge', cu: chuC(giuB), moi: null, doi: null }, { ten: 'Theme', cu: String(giuT), moi: null, doi: null }]; }; chon0();
  const dong = (tep: string, r: RegExp) => { const t = b.tep.find((x) => x.ten === tep)!; const i = t.src.split('\n').findIndex((x) => r.test(x)); if (i < 0) throw new Error(`${tep} ${r}`); return i + 1; };
  const chup = (tep: string | null, r: RegExp | null, en: string, vi: string) => { anh.push({ tep, ln: tep && r ? dong(tep, r) : null, pha, action, state: { cart: chuB(S.cart), ui: chuB(S.ui) }, moi: { ...moi }, chon: chon.map((x) => ({ ...x })), man: { ...man }, out: [...out], ev: [en, vi] }); };
  out.push(tai ? 'render Badge idle 0' : 'render Badge 0', 'render Theme false');

  /** Một action thường đi hết phần còn lại của vòng. */
  const di = (loai: string, payload: unknown, slice: 'cart' | 'ui', f: (s: State) => State, reLn: RegExp, enR: string, viR: string) => {
    const gon = payload === undefined ? `{ type: '${loai}' }` : `{ type: '${loai}', payload: ${chuB(payload)} }`;
    action = gon; pha = 'middleware'; moi = { cart: null, ui: null }; chon0();
    chup('store.js', /configureStore/, `The action goes through the middleware first. This one is a plain object, so thunk lets it pass.`, 'Action đi qua middleware trước. Đây là object thường nên thunk cho đi tiếp.');
    pha = 'reducer'; const cu = S; const S2 = f(S);
    const lam = (k: 'cart' | 'ui') => { const doi = S2[k] !== cu[k]; if (doi) S = { ...S, [k]: S2[k] }; moi = { ...moi, [k]: doi }; if (k === slice) chup(`${k}Slice.js`, reLn, enR, viR); else chup('store.js', new RegExp(`${k}: `), `The ${k} reducer gets the same action. It has no case for '${loai}', so it returns the same object as before.`, `Reducer ${k} cũng nhận action đó. Nó không có nhánh cho '${loai}' nên trả lại đúng object cũ.`); };
    lam('cart'); lam('ui');
    pha = 'store'; chup('store.js', /configureStore/, `The store keeps the new state and tells every component that uses useSelector: something changed.`, 'Store giữ state mới và báo cho mọi component có dùng useSelector: có thay đổi.');
    pha = 'selector'; const b2 = chonB(S); const doiB = !Object.is(b2, giuB); chon[0] = { ...chon[0], moi: chuC(b2), doi: doiB };
    chup('Badge.js', /useSelector/, doiB ? (loc ? `Badge runs its selector again. filter() always builds a new array. [] === [] is false, so React-Redux thinks the data changed.` : `Badge runs its selector again: ${chuC(giuB)} → ${chuC(b2)}. ${tai ? 'It is a new object' : 'Different'}, so Badge must render.`) : `Badge runs its selector again: ${chuC(b2)}, same as before. Badge is skipped.`,
      doiB ? (loc ? 'Badge chạy lại selector. filter() lúc nào cũng tạo mảng mới. [] === [] là false nên React-Redux tưởng dữ liệu đã đổi.' : `Badge chạy lại selector: ${chuC(giuB)} → ${chuC(b2)}. ${tai ? 'Đây là object mới' : 'Khác nhau'} nên Badge phải render.`) : `Badge chạy lại selector: ${chuC(b2)}, y như cũ. Badge được bỏ qua.`);
    const t2 = S.ui.dark; const doiT = t2 !== giuT; chon[1] = { ...chon[1], moi: String(t2), doi: doiT };
    chup('Theme.js', /useSelector/, doiT ? `Theme runs its selector: ${giuT} → ${t2}. Different, so Theme must render.` : `Theme runs its selector: ${t2}, same as before. Theme does not render.`, doiT ? `Theme chạy selector: ${giuT} → ${t2}. Khác nhau nên Theme phải render.` : `Theme chạy selector: ${t2}, y như cũ. Theme không render.`);
    giuB = b2; giuT = t2; pha = 'render';
    if (doiB) { const truoc = man.Badge; man.Badge = chuBadge(S); out.push(tai ? `render Badge ${S.cart.status} ${S.cart.items.length}` : `render Badge ${S.cart.items.length}`); chup('Badge.js', /console/, truoc === man.Badge ? 'Badge renders again and shows exactly the same thing. This render was wasted.' : `Badge renders again and shows ${man.Badge}.`, truoc === man.Badge ? 'Badge render lại và hiện đúng thứ cũ. Lần render này là thừa.' : `Badge render lại và hiện ${man.Badge}.`); }
    if (doiT) { man.Theme = t2 ? 'dark' : 'light'; out.push(`render Theme ${t2}`); chup('Theme.js', /console/, `Theme renders again and shows ${man.Theme}.`, `Theme render lại và hiện ${man.Theme}.`); }
  };

  chup(null, null, 'The store holds one state with two parts, cart and ui. Both components have rendered once.', 'Store giữ một state gồm hai phần cart và ui. Cả hai component đã render một lần.');
  pha = 'dispatch';
  if (b.ma === 'loop') {
    chup('Badge.js', /const add/, 'Click on Badge. The component cannot change the store itself. It can only dispatch an action.', 'Bấm Badge. Component không tự sửa store được. Nó chỉ gửi (dispatch) một action.');
    action = "{ type: 'cart/add', payload: 'pen' }"; chup('Badge.js', /const add/, "add('pen') builds a plain object. The type is the slice name plus the reducer name: cart/add.", "add('pen') tạo ra một object thường. type là tên slice cộng tên reducer: cart/add.");
    di('cart/add', 'pen', 'cart', (s) => ({ ...s, cart: { ...s.cart, items: [...s.cart.items, 'pen'] } }), /push/, 'The cart reducer runs. push looks like a mutation, but state is an Immer draft: the old cart stays as it was and a new cart object comes out.', 'Reducer cart chạy. push trông như sửa thẳng, nhưng state là bản nháp của Immer: cart cũ giữ nguyên và một object cart mới được tạo ra.');
  } else if (loc) {
    action = "{ type: 'ui/toggle' }"; chup('Theme.js', /const toggle/, 'Click on Theme. toggle() builds an action with no payload.', 'Bấm Theme. toggle() tạo một action không có payload.');
    di('ui/toggle', undefined, 'ui', (s) => ({ ...s, ui: { dark: !s.ui.dark } }), /toggle\(state\)/, 'The ui reducer flips dark. A new ui object comes out.', 'Reducer ui đảo giá trị dark. Một object ui mới được tạo ra.');
  } else {
    action = 'async (dispatch) => { … }'; chup('Badge.js', /const click/, 'Click on Badge. load() does not return an object. It returns a function, and that function is dispatched.', 'Bấm Badge. load() không trả về object. Nó trả về một hàm, và hàm đó được dispatch.');
    pha = 'middleware'; chup('load.js', /async/, 'The thunk middleware sees a function. It calls the function instead of passing it to the reducers.', 'Middleware thunk thấy đây là hàm. Nó gọi hàm đó chứ không chuyển xuống reducer.');
    pha = 'dispatch'; action = "{ type: 'cart/loading' }"; chup('load.js', /loading\(\)/, 'Inside the thunk: dispatch a normal action to say that loading has started.', 'Bên trong thunk: dispatch một action thường để báo đã bắt đầu tải.');
    di('cart/loading', undefined, 'cart', (s) => ({ ...s, cart: { ...s.cart, status: 'loading' } }), /loading\(state\)/, 'The cart reducer sets status. A new cart object comes out.', 'Reducer cart đặt status. Một object cart mới được tạo ra.');
    pha = 'nghi'; action = null; chup('load.js', /await/, 'The thunk waits for the server. The store is not blocked: the user can still click Theme.', 'Thunk chờ máy chủ. Store không bị chặn: người dùng vẫn bấm Theme được.');
    pha = 'dispatch'; action = "{ type: 'cart/loaded', payload: ['pen', 'book'] }"; chup('load.js', /loaded\(items\)/, 'The data has arrived. The thunk dispatches a second normal action with the data as payload.', 'Dữ liệu đã về. Thunk dispatch action thường thứ hai, mang dữ liệu trong payload.');
    di('cart/loaded', ['pen', 'book'], 'cart', (s) => ({ ...s, cart: { ...s.cart, status: 'done', items: ['pen', 'book'] } }), /state\.items = /, 'The cart reducer stores the items and sets status to done.', 'Reducer cart cất items và đặt status thành done.');
  }
  pha = 'nghi';
  const k = out.length - 2;
  chup(null, null, tai ? `Done. One click, two actions, Badge rendered ${k} more times. Theme did not render.` : loc ? 'Done. To fix it, select a value that compares equal, such as s.cart.items.length, or keep the array with createSelector.' : 'Done: one loop, always in this direction. Theme did not render, because its data did not change.',
    tai ? `Xong. Một lần bấm, hai action, Badge render thêm ${k} lần. Theme không render.` : loc ? 'Xong. Cách sửa: chọn giá trị so sánh được, như s.cart.items.length, hoặc giữ mảng bằng createSelector.' : 'Xong một vòng, luôn đi theo một chiều này. Theme không render vì dữ liệu của nó không đổi.');
  return anh;
}
