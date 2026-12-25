#!/usr/bin/env node
/**
 * Bảng thử độ mượt trước mỗi lượt lên web. Giả các loại máy của người dùng, cuộn thật, đếm khung dài hơn 25 ms. Chỉ đọc trang, không đăng nhập.
 *
 *   node scripts/do-muot.mjs                          (https://cuongthai.com, bản nhanh: 4 loại máy, chừng 6 phút)
 *   node scripts/do-muot.mjs http://127.0.0.1:3000 --du            (đủ 8 loại máy)
 *   thêm --may=thuong,mem   --trang=/,/courses   --so=1 (đo cả lúc tắt hiệu ứng để biết lỗi do trang hay do hiệu ứng)   --lan=2   --hien (mở cửa sổ Chrome thật; mặc định chạy ẩn)
 *
 * Mốc của chủ web 25/12/2026: cuộn dưới 1% khung trên 25 ms ở máy thường, dưới 5% ở máy yếu. Lượt đầu là lúc bộ điều tiết (cuongmini/mucMay.ts) còn đang dò;
 * phép đo tính từ lượt cuộn thứ ba trở đi, và ghi nấc nó dừng lại. Mức nào cũng phải còn thấy CuongMini; mùa đông phải còn thấy tuyết.
 * Máy đang chạy bảng này mà bận việc khác thì số xấu đi: cột "tắt" (--so=1) xấu theo là do máy. Thoát 1 nếu có dòng không đạt.
 */
import { createRequire } from 'node:module';
import path from 'node:path';

const co = process.argv.slice(2); const goc = co.find((x) => /^https?:/.test(x)) ?? 'https://cuongthai.com';
const lay = (k, md) => co.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3) ?? md;
const { chromium } = createRequire(path.resolve(lay('playwright', process.cwd()), 'package.json'))('playwright');
const MEM = ['--use-gl=angle', '--use-angle=swiftshader', '--disable-gpu-rasterization', '--enable-unsafe-swiftshader'];
/** w, h, dpr, CPU chậm mấy lần, vẽ bằng phần mềm, số luồng tải giả chạy nền, mốc %. */
const MAY = {
  thuong: { ten: 'máy thường, DPR 2', w: 1440, h: 860, d: 2, moc: 1 }, cham4: { ten: 'CPU chậm 4 lần', w: 1440, h: 860, d: 1, cham: 4, moc: 5 }, mem: { ten: 'không card đồ hoạ, DPR 1', w: 1366, h: 700, d: 1, mem: true, moc: 5 }, dt4: { ten: 'điện thoại 390, CPU chậm 4 lần', w: 390, h: 780, d: 3, dt: true, cham: 4, moc: 5 },
  dpr1: { ten: 'máy thường, DPR 1', w: 1366, h: 700, d: 1, moc: 1 }, cham6: { ten: 'CPU chậm 6 lần', w: 1440, h: 860, d: 1, cham: 6, moc: 5 }, dt: { ten: 'điện thoại 390, DPR 3', w: 390, h: 780, d: 3, dt: true, moc: 1 }, ban: { ten: 'máy đang bận việc khác', w: 1440, h: 860, d: 2, tai: 6, moc: 5 },
};
const NHANH = ['thuong', 'cham4', 'mem', 'dt4']; const chonMay = lay('may', '') ? lay('may', '').split(',') : co.includes('--du') ? Object.keys(MAY) : NHANH;
const TRANG = lay('trang', '/,/courses,/courses/linux-bash/learn,/language,/music').split(','); const LAN = Number(lay('lan', '1')); const SO = lay('so', '0') === '1'; const n1 = (x) => x.toFixed(2).replace('.', ',');

async function do1(b, m, trang, bat) {
  const c = await b.newContext({ viewport: { width: m.w, height: m.h }, deviceScaleFactor: m.d, isMobile: !!m.dt, hasTouch: !!m.dt }); const p = await c.newPage();
  try {
    await p.addInitScript((bat2) => { localStorage.setItem('cm.daChao', '1'); localStorage.setItem('cm.nhacKhuya', String(Date.now())); if (!bat2) { localStorage.setItem('chuDeMua', 'macDinh'); localStorage.setItem('chuDeMua.dong', '0'); } }, bat);
    await p.goto(goc + trang, { waitUntil: 'load', timeout: 90_000 }); await p.waitForTimeout(6000); const s = await c.newCDPSession(p); if (m.cham) await s.send('Emulation.setCPUThrottlingRate', { rate: m.cham });
    if (m.tai) await p.evaluate((n) => { const u = URL.createObjectURL(new Blob(['for(;;){let x=0;for(let i=0;i<1e8;i++)x+=Math.sqrt(i)}'])); window.__tai = Array.from({ length: n }, () => new Worker(u)); }, m.tai);
    await p.evaluate(() => { window.__k = []; let t = performance.now(); const f = (n) => { window.__k.push(n - t); t = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
    /* Cuộn trong chính luồng hợp thành như ngón tay và con lăn: mỗi lượt 1,6 giây rồi nghỉ, đổi chiều ở cuối. */
    const luot = async (giay, chieu) => { await s.send('Input.synthesizeScrollGesture', { x: Math.round(m.w / 2), y: Math.round(m.h / 2), yDistance: -chieu * Math.round(900 * giay), speed: 900, gestureSourceType: m.dt ? 'touch' : 'mouse', preventFling: true }); };
    const dem = async (so) => { const ds = []; let chieu = 1; for (let i = 0; i < so; i += 1) { await p.evaluate(() => { window.__k.length = 0; }); await luot(1.6, chieu); ds.push(...(await p.evaluate(() => window.__k.slice()))); await p.waitForTimeout(400); if (i % 3 === 2) chieu = -chieu; } return ds; };
    await dem(3); const k = await dem(6); const thay = await p.evaluate(() => { const hien = (e) => { const r = e.getBoundingClientRect(), g = getComputedStyle(e); return r.width > 8 && g.display !== 'none' && g.visibility !== 'hidden'; }; const h = document.documentElement.dataset; return { mini: [...document.querySelectorAll('.cmr')].some(hien), tuyet: !!document.querySelector('[data-lop-mua] canvas, [data-bong-cuon]'), dong: h.mua === 'dong' && !('muaYen' in h), nac: h.nac ?? h.mucMay ?? '?', boVe: (() => { try { const g = document.createElement('canvas').getContext('webgl'), x = g?.getExtension('WEBGL_debug_renderer_info'); return x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : 'không có WebGL'; } catch { return '?'; } })() }; });
    return { pt: (k.filter((x) => x > 25).length / Math.max(1, k.length)) * 100, max: Math.max(...k), fps: k.length ? 1000 / (k.reduce((a, x) => a + x, 0) / k.length) : 0, ...thay };
  } finally { await c.close(); }
}
let hong = 0; for (const km of chonMay) {
  const m = MAY[km]; const b = await chromium.launch({ headless: !co.includes('--hien'), ...(m.mem ? { args: MEM } : { executablePath: lay('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') }) });
  let daIn = false; for (const t of TRANG) for (let i = 0; i < LAN; i += 1) {
    const a = await do1(b, m, t, true).catch((e) => ({ loi: e.message.split('\n')[0] })); if (a.loi) { hong += 1; console.log(`${m.ten} | ${t} | LỖI ${a.loi}`); continue; } const z = SO ? await do1(b, m, t, false).catch(() => null) : null;
    if (!daIn) { daIn = true; const pm = /swiftshader|llvmpipe|software/i.test(a.boVe); console.log(`# ${m.ten}: bộ vẽ ${a.boVe}${pm !== !!m.mem ? '  (KHÔNG đúng loại máy muốn thử, số dưới đây chỉ để tham khảo)' : ''}`); }
    const thieu = !a.mini && !/learn|music/.test(t) ? 'mất CuongMini' : a.dong && !a.tuyet ? 'mất tuyết' : ''; const dat = a.pt < m.moc && !thieu; if (!dat) hong += 1;
    console.log(`${m.ten} | ${t} | ${n1(a.pt)}% (mốc ${m.moc}%), dài nhất ${Math.round(a.max)} ms, ${Math.round(a.fps)} khung/giây${z ? ` | tắt hiệu ứng ${n1(z.pt)}%, dài nhất ${Math.round(z.max)} ms` : ''} | nấc ${a.nac}${thieu ? ` | ${thieu}` : ''} | ${dat ? 'đạt' : 'HỎNG'}`);
  }
  await b.close();
}
console.log(hong ? `${hong} dòng không đạt` : 'Đạt hết'); process.exit(hong ? 1 : 0);
