/**
 * BẢN VẼ CHO MÁY DIỄN. Dựng một `<svg>` một lần rồi mỗi hình chỉ ghi vài thuộc tính vị trí, xoay, co giãn. Không dùng React nên web, trang xem thử, video và
 * khung web trong app dùng chung được. Thân, đầu, mặt giữ đúng từng nét của RobotKhop.tsx và hinhRobot.tsx (có test so từng con số).
 */
import { DAY_TAY, SO, gioLap, duongHinh, duongTay, giuNet, khopTay, loXo, nguc, veHinh, veTay, MIENG, type KhopTay } from './mayDien';
import { Dat, NenVe, type M6 } from './nenVe';
import type { DongTac, HatDien, TenHat, TenNguc, TenVat } from './kieu';

const M = 'var(--cmr-eye)'; const SANG = 'var(--cmr-body-light)'; const NET = `stroke="${M}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const n = (v: number) => Math.round(v * 100) / 100; const rad = Math.PI / 180;

const NGUC: Record<TenNguc, string> = {
  dau: `<path d="M71 116.4 l5.2 4.6 l-5.2 4.6" ${NET} stroke-width="3.4"/><rect x="81.5" y="123.2" width="14.5" height="3.4" rx="1.7" fill="${M}"/>`,
  hoi: `<path d="M79.4 117.6 a4.6 4.6 0 1 1 6.6 4.1 q-2.2 1 -2.2 2.4" ${NET} stroke-width="3.3"/><circle cx="83.8" cy="128.3" r="1.9" fill="${M}"/>`,
  than: `<path d="M84 114.6 v7.6" ${NET} stroke-width="4"/><circle cx="84" cy="127.6" r="2.3" fill="${M}"/>`,
  dung: `<path d="M75.6 121.4 l5.6 5.4 l11 -11" ${NET} stroke-width="4"/>`,
  tim: `<path d="M84 129 C73.4 121.6 76 113.6 80.8 114.2 q2.3 .3 3.2 2.7 q.9 -2.4 3.2 -2.7 C92 113.6 94.6 121.6 84 129 z" fill="#ff9db5"/>`,
  song: [70, 77, 84, 91, 98].map((x) => `<rect data-song x="${x - 1.7}" y="118" width="3.4" height="6.6" rx="1.7" fill="${M}"/>`).join(''),
  cham: [70, 80, 90].map((x) => `<circle data-cham cx="${x}" cy="121.3" r="3" fill="${M}"/>`).join(''),
  loi: `<path d="M73 116 l4.6 4.6 m0 -4.6 l-4.6 4.6 M90.4 116 l4.6 4.6 m0 -4.6 l-4.6 4.6 M77 127.6 q3.5 -3.4 7 0 q3.5 3.4 7 0" stroke="#ff8f86" stroke-linecap="round" fill="none" stroke-width="2.8"/>`,
  trang: `<path d="M88.6 115.4 a7 7 0 1 0 3.4 9.4 a5.6 5.6 0 0 1 -3.4 -9.4 z" fill="${M}" opacity=".6"/>`,
  pin: `<rect x="70" y="115" width="24" height="13" rx="3.4" ${NET} stroke-width="2.6"/><path d="M97.6 119.4 v4.2" ${NET} stroke-width="3.2"/><rect x="73.2" y="118.2" width="4.6" height="6.6" rx="1.2" fill="#ff8f86"/>`,
  sao: `<path d="M84 112.6 l2.7 5.8 l6.3 .8 l-4.6 4.4 l1.2 6.3 l-5.6 -3.1 l-5.6 3.1 l1.2 -6.3 l-4.6 -4.4 l6.3 -.8 z" fill="#ffd257" stroke="#ffd257" stroke-width="1.6" stroke-linejoin="round"/><circle cx="68.5" cy="117" r="1.8" fill="#ffd257"/><circle cx="99.5" cy="126" r="1.8" fill="#ffd257"/>`,
  mua: `<path d="M76.5 121.4 a4 4 0 0 1 .4 -8 a5.6 5.6 0 0 1 10.6 -.6 a4.4 4.4 0 0 1 3.4 8.6 z" fill="#8fa3d8"/><path d="M79 124.4 l-1.2 3.6 M84.6 124.4 l-1.2 3.6 M90.2 124.4 l-1.2 3.6" stroke="#8cc6f5" stroke-width="2.4" stroke-linecap="round"/>`,
  lan: `<path d="M68 121.3 q4 -6.4 8 0 t8 0 t8 0 t8 0" ${NET} stroke-width="3.2"/>`,
  tat: `<rect x="77" y="120.4" width="14" height="2.2" rx="1.1" fill="${M}" opacity=".35"/>`,
};
/** Đồ vật. Gốc là chỗ bàn tay cầm. */
const VAT: Record<TenVat, string> = {
  bang: `<g transform="rotate(-7)"><rect x="-23" y="-19" width="46" height="37" rx="6.5" fill="#4a59cf"/><rect x="-19" y="-15" width="38" height="29" rx="3.6" fill="#1b2145"/><path data-viet="0" pathLength="1" d="M-13 -8.6 l3.6 3 l-3.6 3" ${NET} stroke-width="2.5"/><path data-viet="1" pathLength="1" d="M-4.6 -5.6 q3 -3 6 0 t6 0 h4.6" ${NET} stroke-width="2.4"/><path data-viet="2" pathLength="1" d="M-13 2 h10 q3 -3 6 0 h7" stroke="#ffb64a" stroke-linecap="round" fill="none" stroke-width="2.4"/><path data-viet="3" pathLength="1" d="M-13 8.6 h15" ${NET} stroke-width="2.4"/></g>`,
  but: `<g transform="rotate(38)"><rect x="-4" y="-19" width="8" height="26" rx="3.4" fill="#ffb64a"/><rect x="-4" y="-19" width="8" height="7" rx="3.2" fill="#f2904a"/><path d="M-3.4 6 h6.8 l-1.5 5.4 h-3.8 z" fill="#f0c98f"/><path d="M-1.9 11.2 h3.8 l-1 3.8 h-1.8 z" fill="#3d3560"/></g>`,
  coLe: `<g><rect x="-3.9" y="-26" width="7.8" height="36" rx="3.9" fill="#aab6e6"/><path d="M-4.2 -39.4 V-31.6 a4.2 4.2 0 0 0 8.4 0 V-39.4 A10 10 0 1 1 -4.2 -39.4 z" fill="#d3dcfb" stroke="#8f9de0" stroke-width="1.4" stroke-linejoin="round"/></g>`,
  denPin: `<g><path data-den d="M21 -6 L112 -34 V38 L21 6 z" fill="url(#UDEN)"/><rect x="-9" y="-5.4" width="24" height="10.8" rx="4.4" fill="#ffb64a"/><path d="M13 -5.4 L22 -8.6 a2 2 0 0 1 2.4 2 V6.6 a2 2 0 0 1 -2.4 2 L13 5.4 z" fill="#f2904a"/><rect x="0" y="-7.2" width="7" height="3.6" rx="1.8" fill="#3d3560"/></g>`,
  coc: `<path d="M16 -5 h3 a6.6 6.6 0 0 1 0 13.2 h-4.4" stroke="#ef6070" stroke-width="4.4" fill="none"/><path d="M-17 -11 h34 v16 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10 -10 z" fill="#ef6070"/><path d="M-17 -11 h8.6 v26 a10 10 0 0 1 -8.6 -10 z" fill="#ff8590"/><ellipse cy="-11" rx="17" ry="4.2" fill="#7a4632"/><circle cx="-5" cy="-12" r="3.1" fill="#fff4e6"/><circle cx="4.4" cy="-11" r="2.6" fill="#fff4e6"/>`,
  sach: `<path d="M0 -6 Q-15 -14 -33 -10 V15 Q-15 11 0 19 Q15 11 33 15 V-10 Q15 -14 0 -6 z" fill="#ff9f5a"/><path d="M0 -3 Q-14 -10.6 -30 -7.4 V11.8 Q-14 8.4 0 15.6 z M0 -3 Q14 -10.6 30 -7.4 V11.8 Q14 8.4 0 15.6 z" fill="#fff7ea"/><path d="M-25 -2 l17 3.4 M-25 3.4 l17 3.4 M8 1.4 l17 -3.4 M8 6.8 l17 -3.4" stroke="#c7b7d8" stroke-width="2" stroke-linecap="round" fill="none"/><g data-lat><path d="M0 -3 Q14 -12 29 -9 V10.4 Q14 7 0 15.6 z" fill="#ffeccd" stroke="#e2c193" stroke-width="1"/></g>`,
  vo: `<path d="M-39 -12 L0 -7.4 L39 -12 L43 8 L0 13.6 L-43 8 z" fill="#5a68d8"/><path d="M-36 -13 Q-17 -15.6 0 -9 Q17 -15.6 36 -13 L39.6 4.6 Q18 2 0 9 Q-18 2 -39.6 4.6 z" fill="#fffaf0"/><path d="M0 -9 V9" stroke="#d9cfe6" stroke-width="2"/><path d="M-29 -8.4 l19 2.4 M-30 -3.4 l20 2.4 M-31 1.4 l21 2.6" stroke="#b9b2dd" stroke-width="2" stroke-linecap="round" fill="none"/><path data-viet="0" pathLength="1" d="M8 -6 l19 -2.6" stroke="#5a68d8" stroke-width="2.2" stroke-linecap="round" fill="none"/><path data-viet="1" pathLength="1" d="M8.6 -1 l20 -2.6" stroke="#5a68d8" stroke-width="2.2" stroke-linecap="round" fill="none"/><path data-viet="2" pathLength="1" d="M9 4 l14 -1.8" stroke="#f2904a" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
  taiNghe: `<path d="M-56 12 C-58 -34 -28 -50.5 0 -50.5 C28 -50.5 58 -34 56 12" stroke="#ffb64a" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="-66" y="1" width="15" height="30" rx="7.5" fill="#f2904a"/><rect x="51" y="1" width="15" height="30" rx="7.5" fill="#f2904a"/><rect x="-62.4" y="6" width="4.4" height="15" rx="2.2" fill="#ffd9a8"/>`,
  baLo: `<rect x="-15" y="-24" width="44" height="44" rx="13" fill="#f2904a"/><rect x="-11" y="-2" width="26" height="17" rx="6" fill="#ffb64a"/><path d="M-4 4 h12" stroke="#f2904a" stroke-width="2.6" stroke-linecap="round"/><path d="M-2 -24 q0 -7 7 -7 t7 7" stroke="#d9752f" stroke-width="3.4" fill="none"/>`,
  quai: `<path d="M-20 -14 Q-22 1 -19 16" stroke="#ffb64a" stroke-width="6.4" stroke-linecap="round" fill="none"/><path d="M31 -14 Q32.6 1 31 16" stroke="#ffb64a" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  bongDen: `<circle cy="-15" r="15" fill="#ffd76a" opacity=".24"/><path d="M-4 -4.6 C-4 -8 -9.6 -10 -9.6 -16 a9.6 9.6 0 0 1 19.2 0 C9.6 -10 4 -8 4 -4.6 z" fill="#ffd257" stroke="#f2a23c" stroke-width="1.4" stroke-linejoin="round"/><path d="M-3 -10 L-1.4 -14.4 L1.4 -14.4 L3 -10" stroke="#f2904a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="-4.2" y="-4.8" width="8.4" height="5.4" rx="2" fill="#8f9de0"/>`,
  ngon: `<path d="M5 0 H19" stroke="${SANG}" stroke-width="7.4" stroke-linecap="round"/>`,
};
/** Phần tay NẮM vẽ đè lên đồ: lòng bàn tay ở sau, đồ ở giữa, ngón ở trước. Không có phần này thì đồ như dán vào bàn tay. */
const NGON = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}"/>`; const VIEN = 'stroke="#7687f0" stroke-width="1"'; const NAM_TAY = [-8.2, -2.7, 2.8].map((y) => NGON(-8, y, 16, 5.8)).join('');
const NAM: Partial<Record<TenVat, string>> = {
  but: `<g transform="rotate(38) scale(.86)" fill="${SANG}" ${VIEN}>${NAM_TAY}</g>`, coLe: `<g fill="${SANG}" ${VIEN}>${NAM_TAY}</g>`, denPin: `<g transform="rotate(90)" fill="${SANG}" ${VIEN}>${NAM_TAY}</g>`,
  coc: `<g fill="${SANG}" ${VIEN}>${[-8.6, -2.9, 2.8].map((x) => NGON(x, -9.5, 5.8, 13)).join('')}</g>`, bang: `<path d="M-5.5 5.5 Q-3 -1.5 5.5 -3" stroke="#7687f0" stroke-width="8.4" stroke-linecap="round" fill="none"/><path d="M-5.5 5.5 Q-3 -1.5 5.5 -3" stroke="${SANG}" stroke-width="6.6" stroke-linecap="round" fill="none"/>`,
};
/** Đồ hai tay cùng giữ: lòng bàn tay ở sau đồ, ngón ở trước. [tay trái, tay phải], gốc là bàn tay. */
const cai = (g: number) => `<g transform="rotate(${g})" fill="${SANG}" ${VIEN}><rect x="-3.4" y="-8.5" width="6.8" height="15" rx="3.4"/></g>`; const om = (s: 1 | -1) => `<g transform="scale(${s} 1)" fill="${SANG}" ${VIEN}>${[-7.6, -2.3, 3].map((y) => NGON(-5.5, y, 13.5, 5.6)).join('')}</g>`;
const KEP: Partial<Record<TenVat, readonly [string, string]>> = { sach: [cai(38), cai(-38)], coc: [om(1), om(-1)], quai: [om(1), om(-1)] };
const MAU = ['#7fd3bd', '#ffb64a', '#ff9db5', '#9fb0ff']; const NGOI = 'M0 -6.4 Q1 -1 6.4 0 Q1 1 0 6.4 Q-1 1 -6.4 0 Q-1 -1 0 -6.4 z';
const HAT: Record<TenHat, (i: number) => string> = { pixel: (i) => `<rect x="-3" y="-3" width="6" height="6" rx="1.7" fill="${MAU[i % 4]}"/>`, sao: (i) => `<path d="${NGOI}" fill="${MAU[(i * 3 + 1) % 4]}"/>`, tia: () => `<path d="M0 0 H7" stroke="#ffb64a" stroke-width="3.4" stroke-linecap="round"/>`, hoi: () => `<path d="M0 5 q-3.4 -4 0 -7 q3.4 -3 0 -7" stroke="#cdd6ff" stroke-width="2.6" stroke-linecap="round" fill="none"/>` };
/** Ba ngón tay lúc xoè. */
const XOE = 'M-5.4 -5 L-8.4 -13 M0 -6 V-15.4 M5.4 -5 L8.2 -12.6';
const ngau = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

let dem = 0;
export class HinhDien {
  readonly svg: SVGSVGElement; private o: Record<string, Element[]> = {}; private cu = new Map<string | Element, M6>(); private so1 = new Map<string | Element, number>(); private hinhCu = new Map<string, Float64Array>(); private dt: DongTac | null = null; private vat: Array<{ e: SVGGElement; v: NonNullable<DongTac['vat']>[number] }> = []; private hat: Array<{ e: SVGGElement; h: HatDien; i: number }> = [];
  private xa = { T: false, P: false }; private chanTruoc: 'T' | 'P' = 'P';
  private ngucNay: TenNguc | '' = '';
  /** đồ vật của động tác trước: không biến mất cái phụt mà thu nhỏ trong tay */ private dangCat: Array<{ e: SVGGElement; v: NonNullable<DongTac['vat']>[number]; k: number }> = []; private kVat = new Map<Element, number>();
  /** Có `size` thì tô lên canvas (web, app): cây SVG nằm ngoài trang. Không có thì để nguyên SVG trong trang (công cụ quay phim, soi hình). */ private nen: NenVe | null = null;
  constructor(noi: Element, size = 0) {
    const u = `cmd${(dem += 1)}`; const tay = (b: 'T' | 'P') => `<g data-o="ca${b}"><path data-o="t${b}" stroke="url(#${u}v${b})" stroke-width="${DAY_TAY + 2.6}" stroke-linecap="round" fill="none"/><path data-o="t${b}" stroke="url(#${u}t${b})" stroke-width="${DAY_TAY}" stroke-linecap="round" fill="none"/><g data-o="h${b}"><g><path data-o="xoe${b}" d="${XOE}" stroke="${SANG}" stroke-width="6.4" stroke-linecap="round"/><circle r="9" fill="${SANG}"/></g><g data-o="v${b}"></g><g data-o="tr${b}"></g></g></g>`; /* màu đi từ màu thân ở vai tới màu bàn tay; viền tan dần về phía vai: vai liền một khối với thân */ const chuyen = (b: 'T' | 'P', m: string) => `<linearGradient id="${u}t${b}" data-o="gt${b}" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${m}"/><stop offset=".5" stop-color="#8494f4"/><stop offset="1" stop-color="#94a3fa"/></linearGradient><linearGradient id="${u}v${b}" data-o="gt${b}" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="#3d489f" stop-opacity="0"/><stop offset=".75" stop-color="#3d489f" stop-opacity=".42"/></linearGradient>`; const chan = (b: 'T' | 'P') => `<g data-o="nc${b}"><path data-o="o${b}" stroke="var(--cmr-tay)" stroke-width="16" stroke-linecap="round"/><g data-o="c${b}"><rect x="-10" y="-8" width="20" height="19" rx="9" fill="${SANG}"/><rect data-o="toi${b}" x="-10" y="-8" width="20" height="19" rx="9" fill="#5a6ae4" opacity="0"/></g></g>`; /* ngồi bệt: lòng bàn chân chìa ra trước, vẽ đè lên thân */ const banChan = (b: 'T' | 'P') => `<g data-o="bc${b}"><ellipse cx="${b === 'T' ? -11 : 11}" cy="6" rx="14" ry="9.6" fill="${SANG}"/><ellipse cx="${b === 'T' ? -11 : 11}" cy="6.6" rx="7" ry="4.4" fill="#c3cdff"/></g>`;
    const mat = (b: 'T' | 'P', x: number) => `<g transform="translate(${x} 80)"><g data-o="may${b}"><rect data-o="oMay" x="-9" y="-1.8" width="18" height="3.6" rx="1.8" fill="${M}"/></g><g data-o="xoay${b}"><path data-o="mat${b}" fill="${M}"/><g data-o="lap" opacity="0"><circle cx="-4.6" cy="1.4" r="3" fill="#f4fffb"/><circle cx="3.6" cy="7.6" r="1.6" fill="#f4fffb"/></g></g></g>`;
    const khung = document.createElement('div');
    khung.innerHTML = `<svg viewBox="0 0 168 165" focusable="false" aria-hidden="true" style="overflow:visible;display:block;width:100%;height:100%"><defs><linearGradient id="${u}may" x1="60" y1="8" x2="104" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b6c2ff"/><stop offset=".5" stop-color="#8f9ff7"/><stop offset="1" stop-color="#7384ef"/></linearGradient><linearGradient id="${u}man" x1="60" y1="47" x2="100" y2="104" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#262f5e"/><stop offset="1" stop-color="#141937"/></linearGradient><linearGradient id="${u}than" x1="70" y1="100" x2="98" y2="142" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7c8cf6"/><stop offset="1" stop-color="#5a6ae4"/></linearGradient><clipPath id="${u}vien"><circle cx="50" cy="55" r="25"/><circle cx="84" cy="39" r="31"/><circle cx="118" cy="55" r="25"/><rect x="25" y="46" width="118" height="65" rx="31"/></clipPath>${chuyen('T', '#7a8af5')}${chuyen('P', '#6676ea')}<linearGradient id="${u}den" x1="20" y1="0" x2="112" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
<g data-o="hatSau"></g><g data-o="than"><g data-o="sauLung"></g><g data-o="deoLung"></g></g><ellipse data-o="bong" rx="33" ry="4.6" fill="var(--cmr-outline)"/><g data-o="chan">${chan('T')}${chan('P')}</g>
<g data-o="than"><rect x="50.5" y="95" width="67" height="22" rx="6" fill="#7787f3"/><rect x="50" y="101" width="68" height="42" rx="19" fill="url(#${u}than)"/><g data-o="nguc"><rect x="61.5" y="110.5" width="45" height="21.5" rx="8.6" fill="#161b3a"/><g data-o="hinhNguc"></g></g></g>${banChan('T')}${banChan('P')}
<g data-o="than"><g data-o="dau"><g fill="url(#${u}may)"><circle cx="50" cy="55" r="25"/><circle cx="84" cy="39" r="31"/><circle cx="118" cy="55" r="25"/><rect x="25" y="46" width="118" height="65" rx="31"/></g><path d="M34 50 Q38 37 51 35.4 Q55 24 66 18.6" stroke="#dfe5ff" stroke-width="5.4" stroke-linecap="round" fill="none" opacity=".75" clip-path="url(#${u}vien)"/>
<g data-o="man"><rect x="35.5" y="46.5" width="97" height="58" rx="25" fill="url(#${u}man)" stroke="var(--cmr-outline)" stroke-width="3"/><g data-o="ma" fill="#ff9db5"><ellipse cx="48.5" cy="90.5" rx="6.4" ry="3.8"/><ellipse cx="119.5" cy="90.5" rx="6.4" ry="3.8"/></g><g data-o="nhin">${mat('T', 65)}${mat('P', 103)}</g><g data-o="mieng"><g data-o="xoayMieng"><path data-o="hinhMieng" fill="${M}"/></g></g></g><g data-o="do"></g></g></g>
<g data-o="san"></g><g data-o="than"><g data-o="giua"></g><g data-o="truocNguc">${tay('T')}${tay('P')}</g><g data-o="deoNguc"></g><g data-o="giua"></g><g data-o="hT"></g><g data-o="hP"></g></g><g data-o="hatTruoc"></g></svg>`;
    this.svg = khung.firstElementChild as SVGSVGElement; this.u = u; if (size) this.nen = new NenVe(this.svg, noi, size); else noi.appendChild(this.svg); this.svg.querySelectorAll('[data-o]').forEach((e) => { const k = e.getAttribute('data-o')!; (this.o[k] ??= []).push(e); });
  }
  private u: string;
  private cac(o: string | Element): Element[] { return typeof o === 'string' ? this.o[o] : [o]; }
  /** Đặt chỗ. Không đổi thì thôi. */
  private dat(o: string | Element, d: Dat) { const c = this.cu.get(o); if (c && Math.abs(c[0] - d.a) < 1e-5 && Math.abs(c[1] - d.b) < 1e-5 && Math.abs(c[2] - d.c) < 1e-5 && Math.abs(c[3] - d.d) < 1e-5 && Math.abs(c[4] - d.e) < 1e-3 && Math.abs(c[5] - d.f) < 1e-3) return; const m = d.ra(); this.cu.set(o, m); for (const e of this.cac(o)) if (this.nen) this.nen.dat(e, m); else e.setAttribute(e.tagName === 'linearGradient' ? 'gradientTransform' : 'transform', `matrix(${m.map((v) => Math.round(v * 1e5) / 1e5).join(' ')})`); }
  /** Một con số chưa đổi thì trả false. */
  private moi(o: string | Element, v: number) { const x = Math.round(v * 200) / 200; if (this.so1.get(o) === x) return false; this.so1.set(o, x); return true; }
  private mo(o: string, v: number) { if (this.moi(`${o}/mo`, v)) for (const e of this.o[o]) this.moE(e, v); }
  private moE(e: Element, v: number) { if (this.nen) this.nen.mo(e, v); else e.setAttribute('opacity', `${n(v)}`); }
  private an(o: string | Element, v: boolean) { if (this.moi(typeof o === 'string' ? `${o}/an` : o, v ? 1 : 0)) for (const e of this.cac(o)) if (this.nen) this.nen.an(e, v); else (e as SVGElement).style.display = v ? 'none' : ''; }
  private thuoc(e: Element, k: string, v: number) { if (this.nen) this.nen.thuoc(e, k, v); else e.setAttribute(k, `${n(v)}`); }
  /** Đường mười số (mắt, miệng). */
  private hinh10(o: string, v: Float64Array, tu: number) { let c = this.hinhCu.get(o); if (!c) this.hinhCu.set(o, (c = new Float64Array(9).fill(NaN))); let doi = false; for (let i = 0; i < 9; i += 1) if (!(Math.abs(c[i] - v[tu + i]) < 0.004)) doi = true; if (!doi) return; for (let i = 0; i < 9; i += 1) c[i] = v[tu + i]; for (const e of this.o[o]) if (this.nen) { const p = new Path2D(); veHinh(p, v, tu); this.nen.duong(e, p); } else e.setAttribute('d', duongHinh(v, tu)); }
  private ong(b: 'T' | 'P', K: KhopTay) { if (this.nen) { const p = new Path2D(); veTay(p, K); for (const e of this.o[`t${b}`]) this.nen.duong(e, p); } else for (const e of this.o[`t${b}`]) e.setAttribute('d', duongTay(K)); }
  private D = new Dat();
  /** Dựng sẵn đồ vật, hạt của một động tác. */
  private nap(d: DongTac | null) {
    if (d === this.dt) return; this.dt = d; for (const x of this.dangCat) x.e.remove(); this.dangCat = this.vat.filter(({ e }) => (this.kVat.get(e) ?? 0) > 0.05).map(({ e, v }) => ({ e, v, k: this.kVat.get(e)! })); const giu = new Set<Element>(this.dangCat.map((x) => x.e)); for (const { e } of this.vat) if (!giu.has(e)) e.remove(); for (const { e } of this.hat) e.remove(); this.kVat.clear(); this.vat = []; this.hat = []; this.nen?.doiCay(); if (!d) return; this.nen?.datLe(this.le(d)); const g = (cha: Element, trong: string) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = trong; e.style.display = 'none'; cha.appendChild(e); return e; };
    for (const v of d.vat ?? []) this.vat.push({ v, e: g(this.o[v.tay === 'giua' ? 'giua' : v.tay === 'dau' ? 'do' : v.tay === 'san' ? 'san' : v.tay === 'lung' ? 'deoLung' : v.tay === 'nguc' ? 'deoNguc' : `${v.truoc ? 'tr' : 'v'}${v.tay}`][v.tay === 'giua' && v.truoc ? 1 : 0], VAT[v.ten].replace('#UDEN', `#${this.u}den`)) }); /* ngón nắm: cùng nhịp hiện ra với đồ, nằm đúng gốc bàn tay */ for (const v of d.vat ?? []) if (NAM[v.ten] && (v.tay === 'T' || v.tay === 'P')) this.vat.push({ v: { ...v, x: 0, y: 0, r: 0 }, e: g(this.o[`tr${v.tay}`][0], NAM[v.ten]!) });
    for (const v of d.vat ?? []) if (((v.tay === 'giua' && v.truoc) || v.tay === 'nguc') && KEP[v.ten]) (['T', 'P'] as const).forEach((b, i) => this.vat.push({ v: { ...v, x: 0, y: 0, r: 0 }, e: g(this.o[`h${b}`][1], KEP[v.ten]![i]) }));
    for (const h of d.hat ?? []) for (let i = 0; i < h.so; i += 1) this.hat.push({ h, i, e: g(this.o[h.ten === 'pixel' ? 'hatSau' : 'hatTruoc'][0], HAT[h.ten](i)) });
  }
  /** Lề của tấm vẽ: động tác có đèn pin hay hạt giấy thì rộng ra, còn lại ôm sát. */
  private le(d: DongTac): [number, number, number, number] { const den = d.vat?.some((v) => v.ten === 'denPin'); let tren = d.vat?.some((v) => v.tay === 'dau') ? 48 : 30; for (const h of d.hat ?? []) tren = Math.max(tren, (h.xa ?? 34) * 1.2 + 10 - h.y); for (const x of d.nhay ?? []) tren = Math.max(tren, x.cao + 12); return [36, Math.ceil(tren), den ? 122 : 48, den ? 74 : 10]; }
  /** Ngoài tư thế ra còn gì đang động: 0 = đồ, hạt, hình ngực đang vào ra (vẽ từng hình); 1 = sóng, ba chấm, hơi nóng (vẽ thưa là đủ); 2 = không có gì. */
  phu(d: DongTac | null, t: number, song: number): number {
    if (d !== this.dt || this.dangCat.length) return 0; if (!d) return 2; let ra = 2; const tl = gioLap(d, t); for (const h of d.hat ?? []) if (tl >= h.t && tl < h.t + 0.12 + (h.dai ?? 0.9)) { if (h.ten !== 'hoi') return 0; ra = 1; } for (const v of d.vat ?? []) if ((t >= v.vao && t < v.vao + 0.6) || (v.ra !== undefined && t >= v.ra && t < v.ra + 0.5)) return 0; const [ten, da] = nguc(d, t); if (da < 0.5 || ten !== this.ngucNay) return 0; if (ten === 'cham' || (ten === 'song' && (song > 0.02 || this.songTruoc > 0.02))) return 1; return ra;
  }
  private songTruoc = 0;
  /** Vẽ tư thế `v`; `t` là giây trong động tác `d`, `song` là độ lớn tiếng 0..1 cho màn hình ngực. */
  ve(v: Float64Array, d: DongTac | null, t: number, song = 0, ngucNet?: TenNguc): void {
    this.nap(d); this.songTruoc = song; giuNet(v); const c = (k: keyof typeof SO) => v[SO[k]]; const q = Math.max(-1, Math.min(1, c('q'))); const s = c('s'); const sx = 1 + (1 - s) * 0.62; const y = c('y') + c('by'); const x = c('x'); const r = c('r'); const cao = Math.max(0, -c('by'));
    const D = this.D; this.dat('bong', D.dau(84 + x * 0.6, 158.5).gian((1 - cao * 0.013) * (1 + (1 - s) * 0.5), 1)); /* bay thì rời đất hẳn: bóng tan đi, đáp xuống mới hiện lại */ this.mo('bong', 0.24 * Math.max(0.35, 1 - cao * 0.02) * (1 - Math.max(0, Math.min(1, c('cung') / 34))));
    this.dat('than', D.dau(x, y).xoay(r, 84, 150).doi(84, 150).gian(sx, s).doi(-84, -150)); this.dat('nguc', D.dau(84 + q * 13, 0).gian(1 - Math.abs(q) * 0.09, 1).doi(-84, 0));
    const hs = c('hs'); this.dat('dau', D.dau(c('hx'), c('hy')).xoay(c('hr'), 84, 104).doi(84, 106).gian(1 + (1 - hs) * 0.6, hs).doi(-84, -106));
    this.dat('man', D.dau(84 + q * 13, 0).gian(1 - Math.abs(q) * 0.15, 1).doi(-84, 0)); this.dat('nhin', D.dau(q * 8 + c('lx'), c('ly'))); this.dat('do', D.dau(q * 3, 0));
    for (const b of ['T', 'P'] as const) { const o = SO[`m${b}0`]; this.hinh10(`mat${b}`, v, o); this.dat(`xoay${b}`, D.dau().xoay(v[o + 9], 0, 4)); }
    const lm = Math.max(0, Math.min(1, c('may'))); this.an('mayT', lm < 0.03); this.an('mayP', lm < 0.03); if (lm >= 0.03) { this.mo('oMay', lm * 0.85); this.dat('mayT', D.dau(0, -15.5 + c('mayY')).xoay(-c('mayR'))); this.dat('mayP', D.dau(0, -15.5 + c('mayY')).xoay(c('mayR'))); }
    this.mo('lap', Math.max(0, Math.min(1, c('lap')))); const ma = Math.max(0, c('ma')); this.mo('ma', 0.3 + ma * 0.55);
    const hien = Math.max(0, Math.min(1.35, c('hien'))); const oM = SO.mi0; this.an('mieng', hien < 0.04); if (hien >= 0.04) { this.hinh10('hinhMieng', v, oM); this.dat('xoayMieng', D.dau().xoay(v[oM + 9])); this.dat('mieng', D.dau(84 + q * 7 + c('lx') * 0.4, 94.8).gian(hien)); }
    /* chân: đứng yên trên đất khi thân nghiêng, chỉ rời đất khi cả người bật lên */
    const co = Math.cos(r * rad); const si = Math.sin(r * rad); const yy = 150 + (136 - 150) * s; let ax = 0; let ay = 0;
    for (const b of ['T', 'P'] as const) {
      const hx = 84 + (b === 'T' ? -12 : 12) * (1 - Math.abs(q) * 0.35); const dx = (hx - 84) * sx; const wx = 84 + dx * co - (yy - 150) * si + x; const wy = 150 + dx * si + (yy - 150) * co + y; const fx = c(`c${b}x`); const fy = c(`c${b}y`) + c('by');
      /* ống chân: đoạn thẳng từ hông tới bàn chân */ for (const e of this.o[`o${b}`]) if (this.nen) { const p = new Path2D(); p.moveTo(wx, wy); p.lineTo(fx, fy); this.nen.duong(e, p); } else e.setAttribute('d', `M${n(wx)} ${n(wy)} L${n(fx)} ${n(fy)}`);
      const ng = Math.max(0, Math.min(1.15, c('ngoi'))); this.dat(`c${b}`, D.dau(fx, fy).xoay(c(`c${b}r`))); this.an(`bc${b}`, ng < 0.05); if (ng >= 0.05) this.dat(`bc${b}`, D.dau(fx, fy + 6).xoay(c(`c${b}r`)).gian(ng).doi(0, -6)); this.an(`nc${b}`, ng > 0.92); this.mo(`toi${b}`, Math.max(0, Math.min(0.34, ((b === 'T' ? -q : q) - 0.25) * 1.1)));
      const K = khopTay(v, b, this.xa[b], d?.tayXa === b, !!d?.tayXa); this.ong(b, K);
      /* chuyển màu theo hướng cánh tay; tay gập thì theo khuỷu, dài tối thiểu 30 để màu không gãy thành vệt */ let tx = (K.tay[0] + K.khuyu[0]) / 2 - K.vai[0]; let ty = (K.tay[1] + K.khuyu[1]) / 2 - K.vai[1]; const l = Math.hypot(tx, ty) || 1; const dl = Math.max(30, l * 1.25) / l; tx *= dl; ty *= dl; this.dat(`gt${b}`, D.dau().nhan(tx, ty, -ty, tx, K.vai[0], K.vai[1])); this.dat(`h${b}`, D.dau(K.tay[0], K.tay[1]).xoay(c(`w${b}`)));
      if (K.xa !== this.xa[b]) { this.xa[b] = K.xa; const e = this.o[`ca${b}`][0]; if (K.xa) this.o.sauLung[0].appendChild(e); else if (b === 'T') this.o.truocNguc[0].prepend(e); else this.o.truocNguc[0].appendChild(e); this.nen?.doiCay(); }
      const xoe = Math.max(0, Math.min(1.1, c(`mo${b}`))); this.an(`xoe${b}`, xoe < 0.05); if (xoe >= 0.05) this.dat(`xoe${b}`, D.dau().gian(0.3 + xoe * 0.7)); if (b === 'T') [ax, ay] = K.tay; else { const theo = d?.vat?.find((z) => z.tay === 'giua')?.theo; if (theo) this.dat('giua', D.dau(theo === 'T' ? ax : K.tay[0], theo === 'T' ? ay : K.tay[1])); else this.dat('giua', D.dau((ax + K.tay[0]) / 2, (ay + K.tay[1]) / 2)); }
    }
    for (const { e, v: p } of this.vat) {
      const k = loXo(t - p.vao, 0.3, 0.32) - (p.ra === undefined ? 0 : loXo(t - p.ra, 0.2)); const an = k < 0.02; this.kVat.set(e, an ? 0 : k); this.an(e, an); if (an) continue; this.datVat(e, p, k);
      if (p.ten === 'bang' || p.ten === 'vo') e.querySelectorAll<SVGPathElement>('[data-viet]').forEach((l, i) => { const w = Math.max(0, Math.min(1, c('viet') * (p.ten === 'vo' ? 3 : 4) - i)); if (!this.moi(l, w)) return; if (this.nen) this.nen.net(l, w); else l.setAttribute('stroke-dasharray', `${n(w)} 1.2`); this.moE(l, w > 0.01 ? 1 : 0); }); else if (p.ten === 'denPin') { const tia = e.querySelector('[data-den]'); if (tia && this.moi(tia, c('den'))) this.moE(tia, Math.max(0, c('den'))); }
    }
    /* trang sách lật: từ phải qua trái quanh gáy, giữa chừng nhấc lên */ const lat = Math.max(0, Math.min(1, c('lat'))); for (const { e, v: p } of this.vat) if (p.ten === 'sach') { const l = e.querySelector('[data-lat]'); if (l) { this.an(l, lat < 0.01 || lat > 0.99); this.dat(l, D.dau(0, -7 * Math.sin(lat * Math.PI)).gian(Math.cos(lat * Math.PI) || 0.01, 1)); } }
    /* chân gần đi qua trước chân xa */ const truoc = q > 0.3 ? 'T' : 'P'; if (truoc !== this.chanTruoc) { this.chanTruoc = truoc; this.o.chan[0].appendChild(this.o[`nc${truoc}`][0]); this.nen?.doiCay(); }
    if (this.dangCat.length) { const k = 1 - loXo(t, 0.2); if (k < 0.03 || t > 0.4) { for (const x of this.dangCat) x.e.remove(); this.dangCat = []; this.nen?.doiCay(); } else for (const { e, v: p, k: k0 } of this.dangCat) this.datVat(e, p, k0 * k); }
    /* hạt trong đoạn lặp thì hiện lại mỗi vòng */ this.veHat(d ? gioLap(d, t) : t); this.veNguc(d, t, song, ngucNet); this.nen?.to();
  }
  /** Đồ hiện ra: lớn dần trong tay. Riêng tai nghe trùm từ trên đầu xuống, tháo ra thì nhấc lên, không mọc giữa mặt. */
  private datVat(e: SVGGElement, p: NonNullable<DongTac['vat']>[number], k: number) { const x = p.x ?? 0; const y = p.y ?? 0; if (p.ten !== 'taiNghe') { this.dat(e, this.D.dau(x, y).xoay(p.r ?? 0).gian(k)); return; } this.dat(e, this.D.dau(x, y - 40 * (1 - k)).gian(0.9 + 0.1 * Math.min(1, k))); this.moE(e, Math.min(1, k * 2.4)); }
  private veHat(t: number) {
    for (const { e, h, i } of this.hat) {
      const dai = h.dai ?? 0.9; const p = (t - h.t - ngau(i, 3) * 0.06) / dai; if (p <= 0 || p >= 1) { this.an(e, true); continue; } this.an(e, false); const ra = 1 - (1 - p) ** 2.6; const xa = (h.xa ?? 34) * (0.7 + 0.5 * ngau(i, 1)); let X = h.x; let Y = h.y; let g = 0; let k = 1; let o = p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1;
      if (h.ten === 'hoi') { X += Math.sin(p * 5 + i * 2) * 3 + (i - (h.so - 1) / 2) * 9; Y -= xa * p; o = Math.sin(p * Math.PI) * 0.85; k = (0.7 + p * 0.5) * Math.min(1, (h.xa ?? 34) / 20); } else { const a = -Math.PI / 2 + ((i + 0.5) / h.so - 0.5) * (h.ten === 'tia' ? 1.9 : 2.9) + (ngau(i, 2) - 0.5) * 0.24; const tam = xa * (h.ten === 'tia' ? 0.6 + 0.4 * ra : ra); X += Math.cos(a) * tam; Y += Math.sin(a) * tam + (h.ten === 'pixel' ? 46 * p * p : 0); g = h.ten === 'tia' ? (a * 180) / Math.PI : (ngau(i, 5) - 0.5) * 320 * p; k = h.ten === 'sao' ? Math.sin(Math.min(1, p * 1.25) * Math.PI) * 1.1 : h.ten === 'tia' ? 1 - p * 0.5 : 1 - p * 0.35; }
      this.dat(e, this.D.dau(X, Y).xoay(g).gian(Math.max(0.01, k))); this.moE(e, o);
    }
  }
  private veNguc(d: DongTac | null, t: number, song: number, ngucNet?: TenNguc) {
    let [ten, da] = d ? nguc(d, t) : (['dau', 9] as [TenNguc, number]); if (ten === 'dau' && ngucNet) { ten = ngucNet; da = 9; } const g = this.o.hinhNguc[0]; if (ten !== this.ngucNay) { this.ngucNay = ten; g.innerHTML = NGUC[ten]; this.nen?.doiCay(); }
    const k = loXo(da, 0.26, 0.4); this.dat('hinhNguc', this.D.dau(84, 121.3).gian(0.4 + 0.6 * k, Math.max(0.05, k)).doi(-84, -121.3));
    if (ten === 'song') g.querySelectorAll('[data-song]').forEach((e, i) => { const cao = 3.4 + song * [7, 11, 14, 10, 6][i] * (0.55 + 0.45 * Math.sin(t * 17 + i * 1.9)); this.thuoc(e, 'height', cao); this.thuoc(e, 'y', 121.3 - cao / 2); });
    if (ten === 'cham') g.querySelectorAll('[data-cham]').forEach((e, i) => { const p = ((t * 1.25 - i * 0.18) % 1 + 1) % 1; const h = p < 0.4 ? Math.sin((p / 0.4) * Math.PI) : 0; this.thuoc(e, 'cy', 121.3 - h * 4); this.moE(e, 0.45 + h * 0.55); });
  }
  go() { this.svg.remove(); this.nen?.canvas.remove(); }
}
/** Miệng theo tiếng: `mo` mở to bao nhiêu, `tron` tròn môi (o, u), `be` bè ngang (i, e). Chỉ đè lên miệng, không đụng dáng. */
export function nhepMieng(v: Float64Array, mo: number, tron = 0, be = 0): void {
  const o = SO.mi0; const m = Math.max(0, Math.min(1, mo)); for (let i = 0; i < 10; i += 1) { let x = MIENG.m[i] + (MIENG.a[i] - MIENG.m[i]) * m; x += (MIENG.o[i] * (0.62 + 0.38 * m) - x) * tron * Math.min(1, m * 1.8); x += (MIENG.e[i] - x) * be * Math.min(1, m * 1.8); v[o + i] = x; } v[SO.hien] = 1 + 0.3 * m;
}
