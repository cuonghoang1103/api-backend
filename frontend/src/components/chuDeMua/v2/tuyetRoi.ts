/**
 * Tuyết rơi. Đường chính: một luồng phụ vẽ vào canvas riêng của nó rồi gửi từng tấm ảnh xong về, trang chỉ việc treo lên (bitmaprenderer).
 * KHÔNG giao hẳn canvas của trang cho luồng phụ (transferControlToOffscreen): chỉ cần có một canvas như vậy là trang rớt khung lúc cuộn, kể cả khi
 * luồng phụ đang nghỉ và canvas đang giấu. Đo 29/12/2026 trên web thật, máy thường: / từ 1,6% còn 0,1% khung chậm, /language từ 2,2% còn 0,2%.
 * Trình duyệt không có OffscreenCanvas thì lùi về bản dưới: mỗi lớp là MỘT canvas vẽ đúng một lần, lặp kín theo véc-tơ (lệch, cao), rồi trôi bằng hoạt ảnh
 * `transform` của trình duyệt (chạy trên luồng hợp thành, bước 20 lần/giây). Không có vòng lặp JavaScript nào.
 */
import type { HinhBong } from './bongCuon';
import { NHIP_NAC, TUYET_NAC, type Nac } from '../../cuongmini/luatMuot';
import { ngau, TAU } from './tuyetDong';

/** [số bông, cỡ nhỏ nhất, thêm, độ đậm, tốc độ px/giây, lệch ngang mỗi vòng, tỉ lệ canvas] — tổng dưới 50 bông mỗi màn. */
export const LOP_ROI = [{ so: 40, co: 1.1, them: 1.7, dam: 0.54, toc: 30, lech: 46, ti: 1 }, { so: 10, co: 1.7, them: 1.5, dam: 0.62, toc: 44, lech: -64, ti: 1 }] as const;
/** Số bước mỗi giây. Hai lớp bước cùng lúc nên trình duyệt chỉ dựng khung 20 lần/giây; đo 24/12/2026: chạy mượt liên tục tốn gấp đôi luồng hợp thành. */
const NHIP = 20;
export const soBong = (w: number, lop: number) => Math.max(5, Math.round(LOP_ROI[lop].so * Math.min(1, Math.max(0.36, w / 1440))));

export function veLopRoi(cv: HTMLCanvasElement, w: number, h: number, lop: number, toi: boolean) {
  const L = LOP_ROI[lop], le = Math.abs(L.lech), W = w + le, H = h * 2; cv.width = Math.round(W * L.ti); cv.height = Math.round(H * L.ti); cv.style.width = `${W}px`; cv.style.height = `${H}px`; cv.style.left = L.lech > 0 ? `${-le}px` : '0';
  const c = cv.getContext('2d'); if (!c) return; c.setTransform(L.ti, 0, 0, L.ti, 0, 0); const n = soBong(w, lop);
  for (let i = 0; i < n; i++) {
    const x0 = ngau(i, 41 + lop) * W, y0 = ((i + ngau(i, 43 + lop)) / n) * h, r = L.co + ngau(i, 45) * L.them, sao = i % (lop === 1 ? 4 : 9) === 0;
    c.globalAlpha = L.dam * (0.55 + 0.45 * ngau(i, 47)); c.fillStyle = c.strokeStyle = toi ? '#e6eefc' : '#7f9fd8';
    for (const m of [0, 1]) for (const k of [-1, 0, 1]) { const x = x0 + m * L.lech + k * W, y = y0 + m * h; if (x < -9 || x > W + 9) continue; if (!sao) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); continue; } c.lineWidth = 1; c.beginPath(); for (let a = 0; a < 6; a++) { const q = (a * TAU) / 6 + i, cx = Math.cos(q), sy = Math.sin(q), R = 5 + r; c.moveTo(x, y); c.lineTo(x + cx * R, y + sy * R); for (const s of [-0.7, 0.7]) { c.moveTo(x + cx * R * 0.55, y + sy * R * 0.55); c.lineTo(x + cx * R * 0.55 + Math.cos(q + s) * R * 0.3, y + sy * R * 0.55 + Math.sin(q + s) * R * 0.3); } } c.stroke(); }
  }
}
/** Hoạt ảnh của một lớp: đi đúng một véc-tơ lặp nên nối vòng không giật. Trả hàm huỷ. */
export function chayLopRoi(cv: HTMLCanvasElement, h: number, lop: number, cham: number): () => void {
  const L = LOP_ROI[lop], buoc = Math.max(40, Math.round((h / L.toc) * cham * NHIP)), giay = buoc / NHIP, a = cv.animate([{ transform: `translate3d(0, ${-h}px, 0)` }, { transform: `translate3d(${L.lech}px, 0, 0)` }], { duration: giay * 1000, iterations: Infinity, easing: `steps(${buoc})` }); return () => a.cancel();
}

/** Mã của luồng phụ. Trang treo xong mỗi tấm thì báo lại; còn hai tấm chưa treo thì nghỉ một nhịp, trang bận không bị dồn ảnh. Viết thành chuỗi để chạy từ blob: (CSP của web và của app đều cho worker-src blob:), không cần thêm tệp nào phải tải. */
export const MA_THO = `let c,W=0,H=0,ds=[],mau='#fff',hen=0,truoc=0,T=0,nghi=false,cham=1,nhip=42,treo=0;const N=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const dat=(o)=>{W=o.w;H=o.h;c.canvas.width=Math.max(1,W);c.canvas.height=Math.max(1,H);mau=o.mau;cham=o.cham;nhip=o.nhip||42;const cu=ds;ds=Array.from({length:o.so},(_,i)=>{const to=i%5===4;return cu[i]||{x:N(i,41)*W,y:N(i,43)*H,r:(to?1.7:1.1)+N(i,45)*(to?1.5:1.7),v:(to?44:30)*(.8+.4*N(i,49)),l:12+N(i,51)*16,p:N(i,53)*6.28,a:.3+.27*N(i,47),s:i%9===0,k:to?1:0}});postMessage({hinh:ds.map(f=>[f.r,f.a,f.s?1:0,f.p,f.k])})};
const ve=()=>{hen=0;if(treo>1){lap();return}const t=performance.now(),dt=Math.min(.2,truoc?(t-truoc)/1000:.04)/cham;truoc=t;T+=dt*1000;c.fillStyle=c.strokeStyle=mau;for(const f of ds){f.y+=f.v*dt;if(f.y>H+10){f.y=-10;f.x=Math.random()*W}f.X=f.x+Math.sin(T/2600+f.p)*f.l;f.Y=f.y;c.globalAlpha=f.a;c.beginPath();if(!f.s){c.arc(f.X,f.Y,f.r,0,6.2832);c.fill();continue}for(let k=0;k<6;k++){const q=k*1.0472+f.p,R=5+f.r;c.moveTo(f.X,f.Y);c.lineTo(f.X+Math.cos(q)*R,f.Y+Math.sin(q)*R)}c.stroke()}const b=c.canvas.transferToImageBitmap();treo++;postMessage({anh:b},[b]);lap()};
const trao=()=>postMessage({cho:ds.map(f=>[f.X??f.x,f.Y??f.y])});const lap=()=>{if(!hen&&!nghi)hen=setTimeout(ve,nhip)};onmessage=(e)=>{const o=e.data;if(o.xong){treo--;return}if(!c)c=new OffscreenCanvas(1,1).getContext('2d');if(o.w)dat(o);if('nghi'in o){nghi=o.nghi;truoc=0;if(nghi){clearTimeout(hen);hen=0;if(o.trao)trao()}else if(o.roi){const V=H+20;for(const f of ds)f.y=((f.y+10+o.roi[f.k])%V+V)%V-10;clearTimeout(hen);ve();postMessage({san:1});return}}lap()}`;
export interface RoiTho { co: (w: number, h: number) => void; nghi: (v: boolean) => void; /** bộ điều tiết đổi nấc: bớt bông, thưa nhịp */ nac: (n: Nac) => void; /** bắt đầu cuộn: đứng vẽ và gửi vị trí từng bông */ trao: () => void; /** ngừng cuộn: nhận lại, mỗi nhóm đã rơi thêm bao nhiêu */ nhan: (roi: [number, number]) => void; huy: () => void }
export interface TinTho { anh?: ImageBitmap; hinh?: HinhBong[]; cho?: Array<[number, number]>; san?: 1 }
/** null = trình duyệt không làm được, dùng bản hoạt ảnh. Canvas đã treo ảnh thì không vẽ kiểu khác được nữa, nên mỗi lần gọi cần một canvas mới. */
export function chayRoiTho(cv: HTMLCanvasElement, w: number, h: number, toi: boolean, cham: number, nghe?: (t: TinTho) => void): RoiTho | null {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof OffscreenCanvas.prototype.transferToImageBitmap !== 'function') return null;
  let tho: Worker; const u = URL.createObjectURL(new Blob([MA_THO], { type: 'text/javascript' }));
  try { tho = new Worker(u); } catch { URL.revokeObjectURL(u); return null; }
  const treo = cv.getContext('bitmaprenderer'); if (!treo) { tho.terminate(); URL.revokeObjectURL(u); return null; }
  let n: Nac = 0, cu: [number, number] = [w, h]; const goi = (rong: number, cao: number) => ({ w: rong, h: cao, so: Math.max(4, Math.round(soBong(rong, 0) * TUYET_NAC[n])), nhip: Math.round(42 * NHIP_NAC[n]), mau: toi ? '#e6eefc' : '#7f9fd8', cham });
  tho.onmessage = (e: MessageEvent<TinTho>) => {
    const { anh } = e.data; if (!anh) { nghe?.(e.data); return; }
    if (cv.width !== anh.width || cv.height !== anh.height) { cv.width = anh.width; cv.height = anh.height; } treo.transferFromImageBitmap(anh); tho.postMessage({ xong: 1 });
  };
  tho.postMessage(goi(w, h));
  return { co: (a, b) => { cu = [a, b]; tho.postMessage(goi(a, b)); }, nac: (x) => { if (x === n) return; n = x; tho.postMessage(goi(...cu)); }, nghi: (v) => tho.postMessage({ nghi: v }), trao: () => tho.postMessage({ nghi: true, trao: 1 }), nhan: (roi) => tho.postMessage({ nghi: false, roi }), huy: () => { tho.terminate(); URL.revokeObjectURL(u); } };
}
